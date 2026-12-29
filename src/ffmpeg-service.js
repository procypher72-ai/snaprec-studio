const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { ensureSfxAssets } = require('./sfx-generator');

function getFfmpegPath() {
  let bin = require('ffmpeg-static');
  if (bin && bin.includes('app.asar')) {
    bin = bin.replace('app.asar', 'app.asar.unpacked');
  }
  return bin;
}

function parseTimeToSeconds(timeStr) {
  const m = /(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(timeStr);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

function runFfmpeg(args, { durationSec = 0, onProgress = null, cwd = undefined } = {}) {
  return new Promise((resolve, reject) => {
    const ffmpegBin = getFfmpegPath();
    if (!ffmpegBin || !fs.existsSync(ffmpegBin)) {
      reject(new Error('FFmpeg binary not found. Run npm install.'));
      return;
    }

    const proc = spawn(ffmpegBin, args, { windowsHide: true, cwd });
    let stderr = '';
    let detectedDuration = durationSec || 0;

    proc.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      stderr += text;

      if (!detectedDuration) {
        const durMatch = /Duration:\s*(\d+:\d+:\d+(?:\.\d+)?)/.exec(text);
        if (durMatch) {
          detectedDuration = parseTimeToSeconds(durMatch[1]);
        }
      }

      if (onProgress) {
        const timeMatch = /time=(\d+:\d+:\d+(?:\.\d+)?)/.exec(text);
        if (timeMatch) {
          const cur = parseTimeToSeconds(timeMatch[1]);
          const pct = detectedDuration > 0
            ? Math.min(99, Math.max(1, Math.round((cur / detectedDuration) * 100)))
            : 50;
          onProgress(pct);
        }
      }
    });

    proc.on('error', (err) => reject(err));
    proc.on('close', (code) => {
      if (code === 0) {
        if (onProgress) onProgress(100);
        resolve({ stderr });
      } else {
        const lines = stderr.trim().split('\n').slice(-6).join('\n');
        reject(new Error(`FFmpeg exited with code ${code}: ${lines}`));
      }
    });
  });
}

function probeMedia(inputPath) {
  return new Promise((resolve) => {
    const ffmpegBin = getFfmpegPath();
    if (!ffmpegBin || !fs.existsSync(ffmpegBin) || !fs.existsSync(inputPath)) {
      resolve({ durationSec: 0, width: 0, height: 0, hasAudio: false });
      return;
    }

    const proc = spawn(ffmpegBin, ['-i', inputPath], { windowsHide: true });
    let stderr = '';
    proc.stderr.on('data', (c) => { stderr += c.toString(); });
    proc.on('close', () => {
      const durMatch = /Duration:\s*(\d+:\d+:\d+(?:\.\d+)?)/.exec(stderr);
      const dimMatch = /Video:.*?,\s*(\d{2,5})x(\d{2,5})/.exec(stderr);
      const hasAudio = /Stream #.*Audio:/.test(stderr);
      resolve({
        durationSec: durMatch ? parseTimeToSeconds(durMatch[1]) : 0,
        width: dimMatch ? Number(dimMatch[1]) : 0,
        height: dimMatch ? Number(dimMatch[2]) : 0,
        hasAudio
      });
    });
    proc.on('error', () => {
      resolve({ durationSec: 0, width: 0, height: 0, hasAudio: false });
    });
  });
}

function uniqueOutPath(inputPath, suffix, ext) {
  const dir = path.dirname(inputPath);
  const base = path.basename(inputPath, path.extname(inputPath));
  let candidate = path.join(dir, `${base}${suffix}.${ext}`);
  let n = 1;
  while (fs.existsSync(candidate)) {
    candidate = path.join(dir, `${base}${suffix}_${n}.${ext}`);
    n++;
  }
  return candidate;
}

async function convertToUniversalMp4(inputPath, onProgress) {
  const info = await probeMedia(inputPath);
  const outputPath = uniqueOutPath(inputPath, '_MP4', 'mp4');
  const args = [
    '-y',
    '-i', inputPath,
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '20',
    '-pix_fmt', 'yuv420p',
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-movflags', '+faststart',
    outputPath
  ];
  await runFfmpeg(args, { durationSec: info.durationSec, onProgress });
  return { outputPath, size: fs.statSync(outputPath).size };
}

async function fixWebmSeekability(inputPath) {
  // Fast remux copy so WebM files always have proper duration/seek metadata
  const dir = path.dirname(inputPath);
  const ext = path.extname(inputPath);
  const base = path.basename(inputPath, ext);
  const tempPath = path.join(dir, `${base}.__remux${ext}`);
  try {
    await runFfmpeg(['-y', '-i', inputPath, '-c', 'copy', tempPath]);
    if (fs.existsSync(tempPath) && fs.statSync(tempPath).size > 0) {
      fs.unlinkSync(inputPath);
      fs.renameSync(tempPath, inputPath);
      return true;
    }
  } catch (err) {
    console.warn('Remux skipped:', err.message);
    try { if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath); } catch {}
  }
  return false;
}

async function trimVideo(inputPath, startSec, endSec, mode, onProgress) {
  const info = await probeMedia(inputPath);
  const total = info.durationSec || Math.max(endSec, 1);
  const s = Math.max(0, Number(startSec) || 0);
  const e = Math.max(s + 0.2, Number(endSec) || total);

  if (mode === 'cut-middle' && s > 0.2 && e < total - 0.2) {
    const outputPath = uniqueOutPath(inputPath, '_cut', 'mp4');
    const vf = info.hasAudio
      ? `[0:v]trim=0:${s.toFixed(3)},setpts=PTS-STARTPTS[v0];` +
        `[0:a]atrim=0:${s.toFixed(3)},asetpts=PTS-STARTPTS[a0];` +
        `[0:v]trim=${e.toFixed(3)},setpts=PTS-STARTPTS[v1];` +
        `[0:a]atrim=${e.toFixed(3)},asetpts=PTS-STARTPTS[a1];` +
        `[v0][a0][v1][a1]concat=n=2:v=1:a=1[outv][outa]`
      : `[0:v]trim=0:${s.toFixed(3)},setpts=PTS-STARTPTS[v0];` +
        `[0:v]trim=${e.toFixed(3)},setpts=PTS-STARTPTS[v1];` +
        `[v0][v1]concat=n=2:v=1:a=0[outv]`;

    const args = ['-y', '-i', inputPath, '-filter_complex', vf, '-map', '[outv]'];
    if (info.hasAudio) args.push('-map', '[outa]');
    args.push(
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '20',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-movflags', '+faststart',
      outputPath
    );
    await runFfmpeg(args, { durationSec: Math.max(0.5, total - (e - s)), onProgress });
    return { outputPath, size: fs.statSync(outputPath).size };
  }

  // Standard keep-range trim
  const outputPath = uniqueOutPath(inputPath, '_trimmed', 'mp4');
  const dur = Math.max(0.2, e - s);
  const args = [
    '-y',
    '-ss', s.toFixed(3),
    '-i', inputPath,
    '-t', dur.toFixed(3),
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '20',
    '-pix_fmt', 'yuv420p',
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-movflags', '+faststart',
    outputPath
  ];
  await runFfmpeg(args, { durationSec: dur, onProgress });
  return { outputPath, size: fs.statSync(outputPath).size };
}

async function exportGif(inputPath, startSec, endSec, fps = 15, width = 720, onProgress) {
  const info = await probeMedia(inputPath);
  const s = Math.max(0, Number(startSec) || 0);
  const rawEnd = Number(endSec) > s ? Number(endSec) : Math.min(info.durationSec || 15, s + 15);
  const dur = Math.max(0.5, Math.min(45, rawEnd - s)); // cap at 45s for reasonable GIF size
  const outputPath = uniqueOutPath(inputPath, '_clip', 'gif');

  const filter = `fps=${fps},scale=${width}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer`;
  const args = [
    '-y',
    '-ss', s.toFixed(3),
    '-t', dur.toFixed(3),
    '-i', inputPath,
    '-vf', filter,
    '-loop', '0',
    outputPath
  ];
  await runFfmpeg(args, { durationSec: dur, onProgress });
  return { outputPath, size: fs.statSync(outputPath).size };
}

async function extractAudio(inputPath, format = 'mp3', onProgress) {
  const info = await probeMedia(inputPath);
  const safeFmt = format === 'wav' ? 'wav' : 'mp3';
  const outputPath = uniqueOutPath(inputPath, '_audio', safeFmt);
  const args = ['-y', '-i', inputPath, '-vn'];
  if (safeFmt === 'mp3') {
    args.push('-c:a', 'libmp3lame', '-b:a', '192k');
  } else {
    args.push('-c:a', 'pcm_s16le');
  }
  args.push(outputPath);
  await runFfmpeg(args, { durationSec: info.durationSec, onProgress });
  return { outputPath, size: fs.statSync(outputPath).size };
}

async function exportVertical916(inputPath, onProgress) {
  const info = await probeMedia(inputPath);
  const outputPath = uniqueOutPath(inputPath, '_9x16_Reels', 'mp4');
  // Blurred full-height background + crisp centered foreground inside 1080x1920
  const filter =
    `[0:v]split[bg][fg];` +
    `[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=24:8[bgb];` +
    `[fg]scale=1080:1920:force_original_aspect_ratio=decrease[fgs];` +
    `[bgb][fgs]overlay=(W-w)/2:(H-h)/2[outv]`;

  const args = [
    '-y',
    '-i', inputPath,
    '-filter_complex', filter,
    '-map', '[outv]',
    '-map', '0:a?',
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '20',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-movflags', '+faststart',
    outputPath
  ];
  await runFfmpeg(args, { durationSec: info.durationSec, onProgress });
  return { outputPath, size: fs.statSync(outputPath).size };
}

async function getVideoThumbnailAndMeta(inputPath, cacheDir) {
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }
  const stat = fs.statSync(inputPath);
  const hash = crypto
    .createHash('md5')
    .update(`${inputPath}:${stat.size}:${stat.mtimeMs}`)
    .digest('hex');

  const thumbPath = path.join(cacheDir, `${hash}.jpg`);
  const metaPath = path.join(cacheDir, `${hash}.json`);

  let meta = null;
  if (fs.existsSync(metaPath)) {
    try {
      meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
    } catch {}
  }

  if (!meta) {
    meta = await probeMedia(inputPath);
    try {
      fs.writeFileSync(metaPath, JSON.stringify(meta));
    } catch {}
  }

  if (!fs.existsSync(thumbPath)) {
    const seekSec = meta.durationSec > 2 ? Math.min(1.5, meta.durationSec * 0.2) : 0;
    try {
      await runFfmpeg([
        '-y',
        '-ss', seekSec.toFixed(2),
        '-i', inputPath,
        '-vframes', '1',
        '-vf', 'scale=320:-1',
        '-q:v', '6',
        thumbPath
      ]);
    } catch {
      // Fallback at frame 0
      try {
        await runFfmpeg([
          '-y',
          '-i', inputPath,
          '-vframes', '1',
          '-vf', 'scale=320:-1',
          '-q:v', '6',
          thumbPath
        ]);
      } catch {}
    }
  }

  let dataUrl = '';
  if (fs.existsSync(thumbPath)) {
    const buf = fs.readFileSync(thumbPath);
    dataUrl = `data:image/jpeg;base64,${buf.toString('base64')}`;
  }

  return {
    thumbnail: dataUrl,
    durationSec: meta.durationSec || 0,
    width: meta.width || 0,
    height: meta.height || 0
  };
}

function saveScreenshot(dataUrl, saveDir) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(
    now.getHours()
  )}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  const outPath = path.join(saveDir, `SnapRec_Shot_${stamp}.png`);
  const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, '');
  fs.writeFileSync(outPath, Buffer.from(base64, 'base64'));
  return outPath;
}

function saveChaptersFile(videoPath, chapters) {
  if (!videoPath || !Array.isArray(chapters) || chapters.length === 0) return null;
  const dir = path.dirname(videoPath);
  const base = path.basename(videoPath, path.extname(videoPath));
  const outPath = path.join(dir, `${base}_chapters.txt`);

  const lines = ['00:00 Start'];
  chapters.forEach((ch, idx) => {
    const sec = Math.floor((ch.ms || 0) / 1000);
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    const ts = h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
    lines.push(`${ts} ${ch.label || `Chapter ${idx + 1}`}`);
  });

  fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf-8');
  return outPath;
}

// ================= AUTO-EDIT ENGINE: SILENCE, VISUALS, SFX & BGM =================
async function analyzeSilence(inputPath, { noiseDb = -32, minSilenceSec = 0.6, padSec = 0.15 } = {}) {
  const info = await probeMedia(inputPath);
  const durationSec = info.durationSec || 0;
  if (!info.hasAudio || durationSec <= 0.3) {
    return {
      durationSec,
      hasAudio: info.hasAudio,
      silenceCount: 0,
      removedSec: 0,
      outputDurationSec: durationSec,
      keepSegments: durationSec > 0 ? [{ start: 0, end: durationSec }] : []
    };
  }

  const noise = Math.max(-60, Math.min(-10, Number(noiseDb) || -32));
  const minDur = Math.max(0.2, Math.min(5, Number(minSilenceSec) || 0.6));
  const pad = Math.max(0, Math.min(0.5, Number(padSec) || 0.15));

  const { stderr } = await runFfmpeg([
    '-i', inputPath,
    '-af', `silencedetect=noise=${noise}dB:d=${minDur.toFixed(2)}`,
    '-f', 'null',
    '-'
  ]);

  const silences = [];
  let curStart = null;
  const regex = /silence_(start|end):\s*([0-9.]+)/g;
  let m;
  while ((m = regex.exec(stderr)) !== null) {
    const val = Number(m[2]);
    if (m[1] === 'start') {
      curStart = val;
    } else if (m[1] === 'end' && curStart !== null) {
      silences.push({ start: curStart, end: val });
      curStart = null;
    }
  }
  if (curStart !== null && curStart < durationSec) {
    silences.push({ start: curStart, end: durationSec });
  }

  // Build active speech intervals
  const rawKeep = [];
  let cursor = 0;
  for (const s of silences) {
    if (s.start > cursor) {
      rawKeep.push({ start: cursor, end: s.start });
    }
    cursor = Math.max(cursor, s.end);
  }
  if (cursor < durationSec) {
    rawKeep.push({ start: cursor, end: durationSec });
  }

  // Apply natural breathing pad & merge overlapping intervals
  const keepSegments = [];
  for (const seg of rawKeep) {
    const s = Math.max(0, seg.start - pad);
    const e = Math.min(durationSec, seg.end + pad);
    if (e - s < 0.08) continue;
    if (keepSegments.length > 0 && s <= keepSegments[keepSegments.length - 1].end + 0.05) {
      keepSegments[keepSegments.length - 1].end = Math.max(keepSegments[keepSegments.length - 1].end, e);
    } else {
      keepSegments.push({ start: Number(s.toFixed(3)), end: Number(e.toFixed(3)) });
    }
  }

  // Safety: never cut 100% of the video
  const finalKeep = keepSegments.length > 0 ? keepSegments : [{ start: 0, end: durationSec }];
  const outputDurationSec = finalKeep.reduce((acc, seg) => acc + (seg.end - seg.start), 0);
  const removedSec = Math.max(0, durationSec - outputDurationSec);

  // Compute exact cut intervals (complement of finalKeep) for visual silence map
  const cutRanges = [];
  let cutCursor = 0;
  for (const seg of finalKeep) {
    if (seg.start > cutCursor + 0.05) {
      cutRanges.push({ start: Number(cutCursor.toFixed(2)), end: Number(seg.start.toFixed(2)) });
    }
    cutCursor = seg.end;
  }
  if (cutCursor < durationSec - 0.05) {
    cutRanges.push({ start: Number(cutCursor.toFixed(2)), end: Number(durationSec.toFixed(2)) });
  }

  return {
    durationSec: Number(durationSec.toFixed(2)),
    hasAudio: true,
    silenceCount: cutRanges.length,
    removedSec: Number(removedSec.toFixed(2)),
    outputDurationSec: Number(outputDurationSec.toFixed(2)),
    keepSegments: finalKeep,
    cutRanges
  };
}

function formatSrtTime(sec) {
  const msTotal = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(msTotal / 3600000);
  const m = Math.floor((msTotal % 3600000) / 60000);
  const s = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  const p2 = (n) => String(n).padStart(2, '0');
  const p3 = (n) => String(n).padStart(3, '0');
  return `${p2(h)}:${p2(m)}:${p2(s)},${p3(ms)}`;
}

function formatAssTime(sec) {
  const csTotal = Math.max(0, Math.round(sec * 100));
  const h = Math.floor(csTotal / 360000);
  const m = Math.floor((csTotal % 360000) / 6000);
  const s = Math.floor((csTotal % 6000) / 100);
  const cs = csTotal % 100;
  const p2 = (n) => String(n).padStart(2, '0');
  return `${h}:${p2(m)}:${p2(s)}.${p2(cs)}`;
}

function writeSrtFile(videoPath, captions) {
  if (!videoPath || !Array.isArray(captions) || captions.length === 0) return null;
  const dir = path.dirname(videoPath);
  const base = path.basename(videoPath, path.extname(videoPath));
  const outPath = path.join(dir, `${base}.srt`);
  const blocks = captions.map((c, idx) =>
    `${idx + 1}\n${formatSrtTime(c.startSec)} --> ${formatSrtTime(c.endSec)}\n${c.text}\n`
  );
  fs.writeFileSync(outPath, blocks.join('\n'), 'utf-8');
  return outPath;
}

function writeAssSubtitles(assPath, captions, { width = 1920, height = 1080, theme = 'obsidian' } = {}) {
  // ASS uses &HAABBGGRR color order
  const stylesByTheme = {
    obsidian: { primary: '&H00EAF1F4', back: '&H55101111', outline: '&H00121210' },
    paper:    { primary: '&H00EAF1F4', back: '&H4417191A', outline: '&H0017191A' },
    brass:    { primary: '&H00E9EFF2', back: '&H5510120D', outline: '&H0010120D' },
    lime:     { primary: '&H0058F6C9', back: '&H55141212', outline: '&H00141212' }
  };
  const pal = stylesByTheme[theme] || stylesByTheme.obsidian;
  const isVertical = height > width;
  const fontSize = Math.round(Math.min(width, height) * (isVertical ? 0.052 : 0.044));
  const marginV = Math.round(height * (isVertical ? 0.14 : 0.065));
  const marginH = Math.round(width * 0.08);

  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: StudioCap,Segoe UI,${fontSize},${pal.primary},${pal.primary},${pal.outline},${pal.back},-1,0,0,0,100,100,0.4,0,3,6,0,2,${marginH},${marginH},${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const lines = captions.map((c) => {
    const clean = String(c.text || '')
      .replace(/\\/g, '')
      .replace(/[{}]/g, '')
      .replace(/\r?\n/g, ' ')
      .trim();
    return `Dialogue: 0,${formatAssTime(c.startSec)},${formatAssTime(c.endSec)},StudioCap,,0,0,0,,{\\fad(90,90)}${clean}`;
  });

  fs.writeFileSync(assPath, header + lines.join('\n') + '\n', 'utf-8');
  return assPath;
}

function remapTimestamp(origSec, keepSegments) {
  if (!Array.isArray(keepSegments) || keepSegments.length === 0) return origSec;
  let acc = 0;
  for (const seg of keepSegments) {
    if (origSec <= seg.start) return acc;
    if (origSec <= seg.end) return acc + (origSec - seg.start);
    acc += seg.end - seg.start;
  }
  return acc;
}

async function extractCompactAudioForAI(inputPath, tempDir) {
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
  const outPath = path.join(tempDir, `ai_audio_${Date.now()}.mp3`);
  const info = await probeMedia(inputPath);
  if (!info.hasAudio) {
    throw new Error('This recording does not have an audio track to analyze.');
  }
  await runFfmpeg([
    '-y',
    '-i', inputPath,
    '-vn',
    '-ac', '1',
    '-ar', '16000',
    '-c:a', 'libmp3lame',
    '-b:a', '48k',
    outPath
  ]);
  return { audioPath: outPath, durationSec: info.durationSec };
}

async function renderAutoEdit(inputPath, options, onProgress) {
  const {
    removeSilence = false,
    keepSegments = null,
    noiseDb = -32,
    minSilenceSec = 0.6,
    padSec = 0.15,
    overlays = [],
    captions = [],
    burnCaptions = false,
    exportSrt = false,
    theme = 'obsidian',
    sfxEnabled = true,
    sfxVolume = 0.45,
    bgmMode = 'none', // 'none' | 'ambient' | 'custom'
    bgmCustomPath = '',
    bgmVolume = 0.16,
    autoDuck = true,
    cacheDir
  } = options || {};

  const workDir = path.join(cacheDir, `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  fs.mkdirSync(workDir, { recursive: true });

  const sfxDir = path.join(cacheDir, 'sfx');
  const sfxFiles = ensureSfxAssets(sfxDir);
  const cleanupFiles = [];

  try {
    let workingVideo = inputPath;
    let info = await probeMedia(inputPath);
    let activeSegments = null;

    // 1. Optional Stage 1: Silence Removal (Jump-Cut)
    if (removeSilence && info.hasAudio) {
      let segs = keepSegments;
      if (!Array.isArray(segs) || segs.length === 0) {
        const analysis = await analyzeSilence(inputPath, { noiseDb, minSilenceSec, padSec });
        segs = analysis.keepSegments;
      }

      const keptTotal = segs.reduce((a, s) => a + (s.end - s.start), 0);
      if (segs.length > 0 && info.durationSec - keptTotal > 0.25) {
        activeSegments = segs;
        const tempCutPath = path.join(workDir, 'stage1_cut.mp4');
        const filterLines = [];
        const concatInputs = [];

        segs.forEach((seg, idx) => {
          filterLines.push(
            `[0:v]trim=start=${seg.start.toFixed(3)}:end=${seg.end.toFixed(3)},setpts=PTS-STARTPTS[v${idx}]`
          );
          filterLines.push(
            `[0:a]atrim=start=${seg.start.toFixed(3)}:end=${seg.end.toFixed(3)},asetpts=PTS-STARTPTS[a${idx}]`
          );
          concatInputs.push(`[v${idx}][a${idx}]`);
        });

        filterLines.push(`${concatInputs.join('')}concat=n=${segs.length}:v=1:a=1[outv][outa]`);
        const scriptPath = path.join(workDir, 'stage1_filter.txt');
        fs.writeFileSync(scriptPath, filterLines.join(';\n'), 'utf-8');

        const needsStage2 = overlays.length > 0 || bgmMode !== 'none' || (burnCaptions && captions.length > 0);
        const targetStage1 = needsStage2 ? tempCutPath : uniqueOutPath(inputPath, '_AutoEdited', 'mp4');

        await runFfmpeg(
          [
            '-y',
            '-i', inputPath,
            '-filter_complex_script', scriptPath,
            '-map', '[outv]',
            '-map', '[outa]',
            '-c:v', 'libx264',
            '-preset', needsStage2 ? 'ultrafast' : 'fast',
            '-crf', needsStage2 ? '17' : '20',
            '-pix_fmt', 'yuv420p',
            '-c:a', 'aac',
            '-b:a', '192k',
            '-movflags', '+faststart',
            targetStage1
          ],
          {
            durationSec: Math.max(0.5, keptTotal),
            onProgress: (p) => {
              if (!onProgress) return;
              onProgress(needsStage2 ? Math.round(p * 0.45) : p);
            }
          }
        );

        if (!needsStage2) {
          let srtPath = null;
          if (exportSrt && captions.length > 0) {
            const remappedCaps = captions
              .map((c) => ({
                startSec: remapTimestamp(c.startSec, activeSegments),
                endSec: remapTimestamp(c.endSec, activeSegments),
                text: c.text
              }))
              .filter((c) => c.endSec - c.startSec >= 0.25);
            srtPath = writeSrtFile(targetStage1, remappedCaps);
          }
          return { outputPath: targetStage1, size: fs.statSync(targetStage1).size, srtPath };
        }
        workingVideo = tempCutPath;
        info = await probeMedia(workingVideo);
      }
    }

    // Remap overlay & caption timestamps if silence was removed
    const mappedOverlays = overlays
      .map((ov) => {
        const s = activeSegments ? remapTimestamp(ov.startSec, activeSegments) : ov.startSec;
        const e = activeSegments ? remapTimestamp(ov.endSec, activeSegments) : ov.endSec;
        const dur = Math.max(1.2, e - s);
        const clampedStart = Math.max(0, Math.min(Math.max(0, info.durationSec - 0.5), s));
        const clampedEnd = Math.min(info.durationSec || (clampedStart + dur), clampedStart + dur);
        return { ...ov, startSec: clampedStart, endSec: clampedEnd };
      })
      .filter((ov) => ov.endSec - ov.startSec >= 0.4 && ov.pngDataUrl);

    const mappedCaptions = (Array.isArray(captions) ? captions : [])
      .map((c) => {
        const s = activeSegments ? remapTimestamp(c.startSec, activeSegments) : c.startSec;
        const e = activeSegments ? remapTimestamp(c.endSec, activeSegments) : c.endSec;
        const clampedStart = Math.max(0, Math.min(Math.max(0, info.durationSec - 0.2), s));
        const clampedEnd = Math.min(info.durationSec || e, Math.max(clampedStart + 0.4, e));
        return { startSec: clampedStart, endSec: clampedEnd, text: c.text };
      })
      .filter((c) => c.text && c.endSec - c.startSec >= 0.25);

    const hasBurnCaps = Boolean(burnCaptions && mappedCaptions.length > 0);
    const hasBgm =
      (bgmMode === 'ambient' && fs.existsSync(sfxFiles.ambient)) ||
      (bgmMode === 'custom' && bgmCustomPath && fs.existsSync(bgmCustomPath));

    // If nothing left for Stage 2, just produce universal MP4
    if (mappedOverlays.length === 0 && !hasBgm && !hasBurnCaps) {
      if (workingVideo !== inputPath) {
        const out = uniqueOutPath(inputPath, '_AutoEdited', 'mp4');
        fs.copyFileSync(workingVideo, out);
        const srtPath = exportSrt && mappedCaptions.length > 0 ? writeSrtFile(out, mappedCaptions) : null;
        if (onProgress) onProgress(100);
        return { outputPath: out, size: fs.statSync(out).size, srtPath };
      }
      const res = await convertToUniversalMp4(inputPath, onProgress);
      const srtPath = exportSrt && mappedCaptions.length > 0 ? writeSrtFile(res.outputPath, mappedCaptions) : null;
      return { ...res, srtPath };
    }

    // 2. Stage 2: Composite Visual Overlays + SFX + Auto-Ducked BGM
    const outputPath = uniqueOutPath(inputPath, '_AutoEdited', 'mp4');
    const args = ['-y', '-i', workingVideo];
    let nextInputIdx = 1;

    // Add PNG overlay inputs (looped single frames)
    const ovEntries = [];
    mappedOverlays.forEach((ov, i) => {
      const pngPath = path.join(workDir, `ov_${i}.png`);
      const b64 = ov.pngDataUrl.replace(/^data:image\/\w+;base64,/, '');
      fs.writeFileSync(pngPath, Buffer.from(b64, 'base64'));
      args.push('-loop', '1', '-t', (info.durationSec + 1).toFixed(2), '-i', pngPath);
      ovEntries.push({ ...ov, inputIdx: nextInputIdx++ });
    });

    // Add SFX inputs for cues that have SFX enabled
    const sfxEntries = [];
    if (sfxEnabled) {
      ovEntries.forEach((ov) => {
        if (ov.sfx && ov.sfx !== 'none' && sfxFiles[ov.sfx]) {
          args.push('-i', sfxFiles[ov.sfx]);
          sfxEntries.push({
            inputIdx: nextInputIdx++,
            delayMs: Math.max(0, Math.round(ov.startSec * 1000))
          });
        }
      });
    }

    // Add BGM input
    let bgmInputIdx = -1;
    if (hasBgm) {
      const bgmFile = bgmMode === 'custom' ? bgmCustomPath : sfxFiles.ambient;
      args.push('-stream_loop', '-1', '-i', bgmFile);
      bgmInputIdx = nextInputIdx++;
    }

    const filterLines = [];
    const targetW = info.width ? Math.floor(info.width / 2) * 2 : 1920;
    const targetH = info.height ? Math.floor(info.height / 2) * 2 : 1080;

    // Video chain with eased slide-in + fade-in/out motion overlays
    filterLines.push(`[0:v]scale=${targetW}:${targetH},format=yuv420p[vbase]`);
    let curV = 'vbase';
    const slidePx = Math.max(16, Math.round(targetH * 0.028));
    ovEntries.forEach((ov, i) => {
      const s = ov.startSec.toFixed(3);
      const e = ov.endSec.toFixed(3);
      const fadeDur = Math.min(0.28, Math.max(0.10, (ov.endSec - ov.startSec) / 4));
      const fadeOutStart = Math.max(ov.startSec, ov.endSec - fadeDur).toFixed(3);
      const ovLabel = `ovf${i}`;
      const nextV = `vcomp${i}`;
      const slideExpr = `if(lt(t-${s},${fadeDur.toFixed(3)}),round(${slidePx}*pow(1-(t-${s})/${fadeDur.toFixed(3)},2)),0)`;
      filterLines.push(
        `[${ov.inputIdx}:v]scale=${targetW}:${targetH},format=rgba,` +
        `fade=t=in:st=${s}:d=${fadeDur.toFixed(3)}:alpha=1,` +
        `fade=t=out:st=${fadeOutStart}:d=${fadeDur.toFixed(3)}:alpha=1[${ovLabel}]`
      );
      filterLines.push(
        `[${curV}][${ovLabel}]overlay=x=0:y='${slideExpr}':enable='between(t,${s},${e})'[${nextV}]`
      );
      curV = nextV;
    });

    // Optional Burn-in AI Captions via ASS subtitle file in workDir
    if (hasBurnCaps) {
      const assPath = path.join(workDir, 'captions.ass');
      writeAssSubtitles(assPath, mappedCaptions, { width: targetW, height: targetH, theme });
      const capLabel = 'vcap';
      filterLines.push(`[${curV}]ass=captions.ass[${capLabel}]`);
      curV = capLabel;
    }

    // Audio chain
    let finalAudioLabel = null;
    const mixInputs = [];

    if (info.hasAudio) {
      if (hasBgm && autoDuck) {
        filterLines.push(`[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[voice_mix][voice_sc]`);
        mixInputs.push('[voice_mix]');
      } else {
        filterLines.push(`[0:a]aformat=sample_rates=48000:channel_layouts=stereo[voice_mix]`);
        mixInputs.push('[voice_mix]');
      }
    } else if (sfxEntries.length > 0 || hasBgm) {
      filterLines.push(`anullsrc=r=48000:cl=stereo,atrim=0:${(info.durationSec || 5).toFixed(3)}[voice_mix]`);
      mixInputs.push('[voice_mix]');
    }

    if (hasBgm) {
      const vol = Math.max(0.02, Math.min(0.8, Number(bgmVolume) || 0.16)).toFixed(3);
      const durTrim = (info.durationSec || 10).toFixed(3);
      if (info.hasAudio && autoDuck) {
        filterLines.push(
          `[${bgmInputIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${durTrim},volume=${vol}[bgm_raw]`
        );
        filterLines.push(
          `[bgm_raw][voice_sc]sidechaincompress=threshold=0.025:ratio=6:attack=25:release=340:makeup=1[bgm_ducked]`
        );
        mixInputs.push('[bgm_ducked]');
      } else {
        filterLines.push(
          `[${bgmInputIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${durTrim},volume=${vol}[bgm_ducked]`
        );
        mixInputs.push('[bgm_ducked]');
      }
    }

    const sVol = Math.max(0.05, Math.min(1.0, Number(sfxVolume) || 0.45)).toFixed(3);
    sfxEntries.forEach((sx, i) => {
      const lbl = `sfx${i}`;
      filterLines.push(
        `[${sx.inputIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${sVol},adelay=${sx.delayMs}|${sx.delayMs}[${lbl}]`
      );
      mixInputs.push(`[${lbl}]`);
    });

    if (mixInputs.length === 1) {
      finalAudioLabel = mixInputs[0];
    } else if (mixInputs.length > 1) {
      filterLines.push(
        `${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=first:dropout_transition=2:normalize=0,alimiter=limit=0.95[outa]`
      );
      finalAudioLabel = '[outa]';
    }

    const script2Path = path.join(workDir, 'stage2_filter.txt');
    fs.writeFileSync(script2Path, filterLines.join(';\n'), 'utf-8');

    args.push('-filter_complex_script', script2Path, '-map', `[${curV}]`);
    if (finalAudioLabel) {
      args.push('-map', finalAudioLabel, '-c:a', 'aac', '-b:a', '192k');
    }
    args.push(
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '20',
      '-pix_fmt', 'yuv420p',
      '-shortest',
      '-movflags', '+faststart',
      outputPath
    );

    const basePct = activeSegments ? 45 : 0;
    const spanPct = activeSegments ? 55 : 100;
    await runFfmpeg(args, {
      durationSec: info.durationSec,
      cwd: workDir,
      onProgress: (p) => {
        if (onProgress) onProgress(Math.min(99, Math.round(basePct + (p * spanPct) / 100)));
      }
    });

    const srtPath = exportSrt && mappedCaptions.length > 0 ? writeSrtFile(outputPath, mappedCaptions) : null;
    if (onProgress) onProgress(100);
    return { outputPath, size: fs.statSync(outputPath).size, srtPath };
  } finally {
    cleanupFiles.forEach((f) => { try { fs.unlinkSync(f); } catch {} });
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch {}
  }
}

module.exports = {
  getFfmpegPath,
  probeMedia,
  convertToUniversalMp4,
  fixWebmSeekability,
  trimVideo,
  exportGif,
  extractAudio,
  exportVertical916,
  getVideoThumbnailAndMeta,
  saveScreenshot,
  saveChaptersFile,
  analyzeSilence,
  extractCompactAudioForAI,
  renderAutoEdit
};
