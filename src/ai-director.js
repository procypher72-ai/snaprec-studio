const fs = require('fs');

const VALID_TYPES = new Set(['flow', 'compare', 'steps', 'callout', 'quote']);
const VALID_POSITIONS = new Set(['top-right', 'bottom-right', 'top-left', 'center-top']);
const VALID_SFX = new Set(['whoosh', 'pop', 'ding', 'click', 'none']);

let cachedBestModel = null;

async function callGeminiModel({ model, apiKey, base64Audio, promptText }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = {
    contents: [
      {
        parts: [
          {
            inline_data: {
              mime_type: 'audio/mp3',
              data: base64Audio
            }
          },
          { text: promptText }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.25,
      responseMimeType: 'application/json'
    }
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    const err = new Error(`Gemini (${model}) HTTP ${res.status}: ${errText.slice(0, 260)}`);
    err.status = res.status;
    throw err;
  }

  const json = await res.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!rawText) {
    throw new Error('Gemini returned an empty response.');
  }
  return rawText;
}

function parseJsonLoose(text) {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

function sanitizeCues(rawCues, durationSec) {
  if (!Array.isArray(rawCues)) return [];
  const maxDur = Math.max(2, Number(durationSec) || 60);
  const out = [];

  for (const c of rawCues) {
    if (!c || typeof c !== 'object') continue;
    let startSec = Number(c.startSec);
    let endSec = Number(c.endSec);
    if (!Number.isFinite(startSec)) continue;
    startSec = Math.max(0, Math.min(maxDur - 1, startSec));
    if (!Number.isFinite(endSec) || endSec <= startSec + 1.2) {
      endSec = Math.min(maxDur, startSec + 5.5);
    } else {
      endSec = Math.min(maxDur, Math.max(startSec + 1.5, Math.min(startSec + 14, endSec)));
    }

    const type = VALID_TYPES.has(c.type) ? c.type : 'callout';
    const position = VALID_POSITIONS.has(c.position) ? c.position : 'top-right';
    const sfx = VALID_SFX.has(c.sfx) ? c.sfx : (type === 'flow' ? 'whoosh' : type === 'callout' ? 'ding' : 'pop');
    const title = String(c.title || 'Key Example').trim().slice(0, 48);
    const subtitle = String(c.subtitle || '').trim().slice(0, 72);
    const items = Array.isArray(c.items)
      ? c.items.map((x) => String(x || '').trim().slice(0, 44)).filter(Boolean).slice(0, 5)
      : [];

    out.push({
      id: `cue_${Date.now()}_${out.length}`,
      startSec: Number(startSec.toFixed(1)),
      endSec: Number(endSec.toFixed(1)),
      type,
      position,
      title,
      subtitle,
      items,
      sfx,
      reason: String(c.reason || '').trim().slice(0, 90)
    });
  }

  return out.sort((a, b) => a.startSec - b.startSec);
}

function sanitizeCaptions(rawCaptions, durationSec) {
  if (!Array.isArray(rawCaptions)) return [];
  const maxDur = Math.max(1, Number(durationSec) || 60);
  const out = [];
  for (const cap of rawCaptions) {
    if (!cap || typeof cap !== 'object') continue;
    let startSec = Number(cap.startSec);
    let endSec = Number(cap.endSec);
    const text = String(cap.text || '').replace(/\s+/g, ' ').trim().slice(0, 96);
    if (!text || !Number.isFinite(startSec)) continue;
    startSec = Math.max(0, Math.min(maxDur - 0.3, startSec));
    if (!Number.isFinite(endSec) || endSec <= startSec + 0.3) {
      endSec = Math.min(maxDur, startSec + 2.4);
    } else {
      endSec = Math.min(maxDur, Math.max(startSec + 0.4, endSec));
    }
    out.push({
      startSec: Number(startSec.toFixed(2)),
      endSec: Number(endSec.toFixed(2)),
      text
    });
  }
  return out.sort((a, b) => a.startSec - b.startSec);
}

async function discoverFlashModels(apiKey) {
  const preferred = ['gemini-flash-latest', 'gemini-3.8-flash', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite'];
  if (cachedBestModel) {
    return [cachedBestModel, ...preferred.filter((m) => m !== cachedBestModel)];
  }
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (!res.ok) return preferred;
    const json = await res.json();
    const excludeRe = /(tts|image|embedding|robotics|computer-use|transcribe|live|audio|veo|lyria|nano-banana|gemma)/i;
    const discovered = (json.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map((m) => String(m.name || '').replace(/^models\//, ''))
      .filter((name) => /^gemini-.*flash/i.test(name) && !excludeRe.test(name));

    // Sort newest numeric version first (e.g. 3.8 > 3.7 > 3.5 > 3 > 2.5)
    discovered.sort((a, b) => {
      if (a === 'gemini-flash-latest') return -1;
      if (b === 'gemini-flash-latest') return 1;
      const num = (s) => {
        const m = s.match(/gemini-(\d+(?:\.\d+)?)/i);
        return m ? parseFloat(m[1]) : 0;
      };
      return num(b) - num(a);
    });

    const merged = [];
    for (const m of ['gemini-flash-latest', ...discovered, ...preferred]) {
      if (m && !merged.includes(m)) merged.push(m);
    }
    return merged.slice(0, 6);
  } catch {
    return preferred;
  }
}

async function analyzeAudioForVisuals({ audioPath, durationSec, apiKey }) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('Please enter your Gemini API key first (free at aistudio.google.com).');
  }
  if (!audioPath || !fs.existsSync(audioPath)) {
    throw new Error('Audio track could not be extracted for AI analysis.');
  }

  const audioBuf = fs.readFileSync(audioPath);
  if (audioBuf.length > 18 * 1024 * 1024) {
    throw new Error('Audio file is larger than 18 MB. Trim the clip first for inline AI analysis.');
  }
  const base64Audio = audioBuf.toString('base64');

  const promptText = `You are a sharp Video Motion Graphics Director & Caption Editor for a tutorial screen recorder.
Listen carefully to the attached audio (total duration: ${durationSec.toFixed(1)} seconds). The speaker may speak in English, Hindi, or Hinglish (mixed Hindi + English).

Your job:
A) Generate accurate, crisp, readable phrase-by-phrase CAPTIONS covering the spoken dialogue (4 to 9 words per caption line, natural Hinglish/English in Latin script so it renders cleanly in subtitles).
B) Detect every moment where the speaker:
1. Gives an EXAMPLE ("for example", "maan lo", "jaise ki", "suppose", "imagine", real-world analogy)
2. Explains a FLOW / ARCHITECTURE / PROCESS ("pehle ye hota hai, fir wo...", "A sends to B")
3. Makes a COMPARISON ("X vs Y", "before vs after", "difference between")
4. Lists STEPS / POINTS ("step 1, step 2...", "teen cheezein...")
5. Highlights a KEY STAT, RULE, OR TAKEAWAY

Return ONLY valid JSON matching this exact schema:
{
  "summary": "One short sentence summarizing the video topic",
  "captions": [
    { "startSec": 0.4, "endSec": 2.9, "text": "Hello dosto, aaj hum dekhenge API kaise kaam karta hai." }
  ],
  "cues": [
    {
      "startSec": 12.5,
      "endSec": 18.5,
      "type": "flow" | "compare" | "steps" | "callout" | "quote",
      "position": "top-right" | "bottom-right" | "top-left" | "center-top",
      "title": "Short crisp English title (max 40 chars)",
      "subtitle": "Optional concise caption (max 65 chars)",
      "items": ["Short item 1", "Short item 2", "Short item 3"],
      "sfx": "whoosh" | "pop" | "ding" | "click",
      "reason": "Brief note on what example/point was spoken here"
    }
  ]
}

Rules:
- Keep cards punchy and readable on screen (2-4 short items for flow/steps/compare).
- For "compare", put 2 items formatted as "Label A: detail" and "Label B: detail".
- For "flow", put 2 to 4 sequential node labels (e.g. ["Client", "API", "Cache", "Database"]).
- Space cues cleanly so they don't overlap each other; 4 to 8 seconds per card.
- Aim for 1 to 10 high-impact visual cues depending on video length. Never hallucinate timestamps past ${durationSec.toFixed(1)}s.
- Captions MUST use clean Latin/English script (e.g. Romanized Hinglish if spoken in Hindi/Hinglish) so subtitle fonts render reliably.
- Use crisp English titles/labels on visual cards.`;

  const modelsToTry = await discoverFlashModels(apiKey.trim());
  let rawText = '';
  let lastErr = null;

  for (const model of modelsToTry) {
    try {
      rawText = await callGeminiModel({ model, apiKey: apiKey.trim(), base64Audio, promptText });
      cachedBestModel = model;
      lastErr = null;
      break;
    } catch (err) {
      lastErr = err;
      if (cachedBestModel === model) cachedBestModel = null;
      // Stop immediately only on invalid API key / auth errors
      if (err.status && [401, 403].includes(err.status)) break;
      if (err.status === 400 && /API_KEY_INVALID|API key not valid/i.test(err.message)) break;
    }
  }

  if (lastErr) throw lastErr;

  const parsed = parseJsonLoose(rawText);
  const cues = sanitizeCues(parsed.cues || [], durationSec);
  const captions = sanitizeCaptions(parsed.captions || [], durationSec);
  return {
    summary: String(parsed.summary || '').trim(),
    cues,
    captions
  };
}

module.exports = { analyzeAudioForVisuals };
