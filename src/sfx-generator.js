const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 48000;

function writeWavStereo(filePath, leftFloat, rightFloat) {
  const numFrames = leftFloat.length;
  const numChannels = 2;
  const bitsPerSample = 16;
  const byteRate = SAMPLE_RATE * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = numFrames * blockAlign;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20);  // PCM format
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(byteRate, 28);
  buf.writeUInt16LE(blockAlign, 32);
  buf.writeUInt16LE(bitsPerSample, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const l = Math.max(-1, Math.min(1, leftFloat[i]));
    const r = Math.max(-1, Math.min(1, rightFloat[i]));
    buf.writeInt16LE(Math.round(l * 32767), offset);
    buf.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }
  fs.writeFileSync(filePath, buf);
}

function genPop() {
  // Tactile modern bubble pop (160ms)
  const dur = 0.16;
  const n = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const u = i / n;
    const freq = 240 + 460 * Math.exp(-u * 9) + 120 * Math.sin(u * Math.PI);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.sin(Math.min(1, u / 0.08) * Math.PI * 0.5) * Math.exp(-u * 7.5);
    const s = Math.sin(phase) * env * 0.72;
    L[i] = s;
    R[i] = s;
  }
  return [L, R];
}

function genWhoosh() {
  // Smooth cinematic air-sweep whoosh (380ms)
  const dur = 0.38;
  const n = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let lpL = 0, lpR = 0, hpL = 0, hpR = 0;
  let subPhase = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const env = Math.pow(Math.sin(u * Math.PI), 1.45);
    // Sweep filter cutoff from 220Hz -> 2400Hz -> 300Hz
    const cutoff = 220 + 2200 * Math.pow(Math.sin(u * Math.PI), 1.7);
    const alpha = Math.min(0.65, (2 * Math.PI * cutoff) / SAMPLE_RATE);

    const nL = Math.random() * 2 - 1;
    const nR = Math.random() * 2 - 1;
    lpL += alpha * (nL - lpL);
    lpR += alpha * (nR - lpR);
    hpL += 0.025 * (lpL - hpL);
    hpR += 0.025 * (lpR - hpR);

    subPhase += (2 * Math.PI * (85 + 75 * Math.sin(u * Math.PI))) / SAMPLE_RATE;
    const sub = Math.sin(subPhase) * 0.18 * env;

    // Gentle stereo pan sweep left -> right
    const panL = Math.cos(u * Math.PI * 0.35);
    const panR = Math.sin(u * Math.PI * 0.35 + Math.PI * 0.15);

    L[i] = ((lpL - hpL) * 0.95 * env * panL + sub) * 0.72;
    R[i] = ((lpR - hpR) * 0.95 * env * panR + sub) * 0.72;
  }
  return [L, R];
}

function genDing() {
  // Warm studio highlight chime (580ms)
  const dur = 0.58;
  const n = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const att = Math.min(1, t / 0.008);
    const dec1 = Math.exp(-t * 5.8);
    const dec2 = Math.exp(-t * 8.5);
    const s1 = Math.sin(2 * Math.PI * 880 * t) * dec1 * 0.45;
    const s2 = Math.sin(2 * Math.PI * 1318.5 * t) * dec2 * 0.28;
    const s3 = Math.sin(2 * Math.PI * 1760 * t) * Math.exp(-t * 14) * 0.14;
    const val = (s1 + s2 + s3) * att * 0.75;
    L[i] = val;
    R[i] = val * 0.98;
  }
  return [L, R];
}

function genClick() {
  // Crisp hardware tactile tick (60ms)
  const dur = 0.06;
  const n = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 95);
    const s = (Math.sin(2 * Math.PI * 1650 * t) * 0.65 + Math.sin(2 * Math.PI * 3300 * t) * 0.35) * env * 0.65;
    L[i] = s;
    R[i] = s;
  }
  return [L, R];
}

function genAmbientBed() {
  // Seamless 16-second warm studio chord bed (Cmaj9 -> Am9 -> Fmaj7 -> G6)
  const dur = 16.0;
  const n = Math.floor(SAMPLE_RATE * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const chords = [
    [130.81, 196.00, 246.94, 293.66, 329.63], // Cmaj9
    [110.00, 164.81, 196.00, 246.94, 261.63], // Am9
    [87.31,  130.81, 164.81, 196.00, 220.00], // Fmaj9
    [98.00,  146.83, 196.00, 246.94, 293.66]  // G6/9
  ];
  const segLen = dur / chords.length;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const cIdx = Math.min(chords.length - 1, Math.floor(t / segLen));
    const localT = t - cIdx * segLen;
    const localU = localT / segLen;
    // Smooth crossfade envelope per chord (zero click at loop boundary)
    const chordEnv = Math.sin(localU * Math.PI);
    const shimmer = 0.85 + 0.15 * Math.sin(2 * Math.PI * 0.25 * t);

    let sumL = 0;
    let sumR = 0;
    const notes = chords[cIdx];
    for (let k = 0; k < notes.length; k++) {
      const f = notes[k];
      // Subtle stereo detune for lush warm width
      sumL += Math.sin(2 * Math.PI * (f * 0.9992) * t + k) * (k === 0 ? 0.26 : 0.16);
      sumR += Math.sin(2 * Math.PI * (f * 1.0008) * t + k * 1.3) * (k === 0 ? 0.26 : 0.16);
    }

    // Gentle soft pulse
    const pulse = 0.88 + 0.12 * Math.sin(2 * Math.PI * 1.0 * t);
    const gain = chordEnv * shimmer * pulse * 0.36;
    L[i] = sumL * gain;
    R[i] = sumR * gain;
  }
  return [L, R];
}

function ensureSfxAssets(cacheDir) {
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  const builders = {
    pop: genPop,
    whoosh: genWhoosh,
    ding: genDing,
    click: genClick,
    ambient: genAmbientBed
  };

  const paths = {};
  for (const [key, fn] of Object.entries(builders)) {
    const filePath = path.join(cacheDir, `studio_${key}_v1.wav`);
    if (!fs.existsSync(filePath)) {
      const [L, R] = fn();
      writeWavStereo(filePath, L, R);
    }
    paths[key] = filePath;
  }
  return paths;
}

module.exports = { ensureSfxAssets };
