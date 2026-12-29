// ================= ENGINE INSTANCES =================
const audioEngine = new window.StudioAudioEngine();
const webcamFx = new window.WebcamFxEngine();

// ================= DOM ELEMENTS =================
const previewCanvas = document.getElementById('previewCanvas');
const ctx = previewCanvas.getContext('2d', { alpha: false });
const screenVideo = document.getElementById('screenVideo');
const camVideo = document.getElementById('camVideo');

const saveDirText = document.getElementById('saveDirText');
const recCountBadge = document.getElementById('recCountBadge');
const diskSpacePill = document.getElementById('diskSpacePill');
const diskSpaceText = document.getElementById('diskSpaceText');
const liveSpecPill = document.getElementById('liveSpecPill');
const themeSwitcher = document.getElementById('themeSwitcher');
const statusMessage = document.getElementById('statusMessage');
const stageHint = document.getElementById('stageHint');
const liveBadge = document.getElementById('liveBadge');
const liveBadgeText = document.getElementById('liveBadgeText');
const countdownOverlay = document.getElementById('countdownOverlay');
const countdownNumber = document.getElementById('countdownNumber');

const globalProgressBar = document.getElementById('globalProgressBar');
const globalProgressLabel = document.getElementById('globalProgressLabel');
const globalProgressPct = document.getElementById('globalProgressPct');
const globalProgressFill = document.getElementById('globalProgressFill');

const btnRecord = document.getElementById('btnRecord');
const btnRecordLabel = document.getElementById('btnRecordLabel');
const btnPause = document.getElementById('btnPause');
const timerBox = document.getElementById('timerBox');
const timerText = document.getElementById('timerText');
const sizeText = document.getElementById('sizeText');
const btnFloatBubble = document.getElementById('btnFloatBubble');
const btnBubbleLabel = document.getElementById('btnBubbleLabel');
const btnQuickZoom = document.getElementById('btnQuickZoom');
const btnQuickDraw = document.getElementById('btnQuickDraw');
const btnQuickPrompter = document.getElementById('btnQuickPrompter');
const btnQuickChapter = document.getElementById('btnQuickChapter');
const chapterCountEl = document.getElementById('chapterCount');
const btnQuickShot = document.getElementById('btnQuickShot');

// Scene Tab
const presetSelect = document.getElementById('presetSelect');
const layoutGrid = document.getElementById('layoutGrid');
const splitOptions = document.getElementById('splitOptions');
const pipOptions = document.getElementById('pipOptions');
const chkSwapSplit = document.getElementById('chkSwapSplit');
const selectedSourceThumb = document.getElementById('selectedSourceThumb');
const selectedSourceName = document.getElementById('selectedSourceName');
const selectedSourceType = document.getElementById('selectedSourceType');
const regionBadgeRow = document.getElementById('regionBadgeRow');
const regionBadgeText = document.getElementById('regionBadgeText');
const backdropGrid = document.getElementById('backdropGrid');
const rngPadding = document.getElementById('rngPadding');
const padVal = document.getElementById('padVal');
const rngRadius = document.getElementById('rngRadius');
const radVal = document.getElementById('radVal');
const chkZoomActive = document.getElementById('chkZoomActive');
const rngZoomFactor = document.getElementById('rngZoomFactor');
const zoomFactorVal = document.getElementById('zoomFactorVal');
const chkSpotlight = document.getElementById('chkSpotlight');
const chkKeyHud = document.getElementById('chkKeyHud');

// Cam & FX Tab
const chkCameraOn = document.getElementById('chkCameraOn');
const cameraSelect = document.getElementById('cameraSelect');
const pipSizeRange = document.getElementById('pipSizeRange');
const pipSizeValue = document.getElementById('pipSizeValue');
const rngCamZoom = document.getElementById('rngCamZoom');
const camZoomVal = document.getElementById('camZoomVal');
const btnCamZoomOut = document.getElementById('btnCamZoomOut');
const btnCamZoomReset = document.getElementById('btnCamZoomReset');
const btnCamZoomIn = document.getElementById('btnCamZoomIn');
const borderSwatches = document.getElementById('borderSwatches');
const chkMirrorCam = document.getElementById('chkMirrorCam');
const chkSyncBubble = document.getElementById('chkSyncBubble');
const camBgMode = document.getElementById('camBgMode');
const camBgStyle = document.getElementById('camBgStyle');
const rngCamBright = document.getElementById('rngCamBright');
const camBrightVal = document.getElementById('camBrightVal');
const rngCamContrast = document.getElementById('rngCamContrast');
const camContrastVal = document.getElementById('camContrastVal');
const rngCamSat = document.getElementById('rngCamSat');
const camSatVal = document.getElementById('camSatVal');
const chkLowerThird = document.getElementById('chkLowerThird');
const txtLowerTitle = document.getElementById('txtLowerTitle');
const txtLowerSub = document.getElementById('txtLowerSub');
const logoFileName = document.getElementById('logoFileName');
const btnClearLogo = document.getElementById('btnClearLogo');

// Audio Tab
const chkMicOn = document.getElementById('chkMicOn');
const micSelect = document.getElementById('micSelect');
const rngMicVol = document.getElementById('rngMicVol');
const micVolVal = document.getElementById('micVolVal');
const micMeterFill = document.getElementById('micMeterFill');
const chkSystemAudio = document.getElementById('chkSystemAudio');
const rngSysVol = document.getElementById('rngSysVol');
const sysVolVal = document.getElementById('sysVolVal');
const sysMeterFill = document.getElementById('sysMeterFill');
const voicePresetSelect = document.getElementById('voicePresetSelect');
const chkNoiseGate = document.getElementById('chkNoiseGate');
const chkCompressor = document.getElementById('chkCompressor');
const chkAutoDuck = document.getElementById('chkAutoDuck');

// Pro Tab
const resSelect = document.getElementById('resSelect');
const fpsSelect = document.getElementById('fpsSelect');
const countdownSelect = document.getElementById('countdownSelect');
const autoStopSelect = document.getElementById('autoStopSelect');
const formatSelect = document.getElementById('formatSelect');
const chkAutoMp4 = document.getElementById('chkAutoMp4');
const chkAutoMinimize = document.getElementById('chkAutoMinimize');
const chkMinTray = document.getElementById('chkMinTray');

const hkInputs = {
  record: document.getElementById('hkRecord'),
  pause: document.getElementById('hkPause'),
  bubble: document.getElementById('hkBubble'),
  mic: document.getElementById('hkMic'),
  zoom: document.getElementById('hkZoom'),
  annotate: document.getElementById('hkAnnotate'),
  chapter: document.getElementById('hkChapter'),
  screenshot: document.getElementById('hkShot')
};

// Modals
const sourceModal = document.getElementById('sourceModal');
const screensGrid = document.getElementById('screensGrid');
const windowsGrid = document.getElementById('windowsGrid');

const libraryModal = document.getElementById('libraryModal');
const librarySearch = document.getElementById('librarySearch');
const recordingsList = document.getElementById('recordingsList');
const libraryPlayer = document.getElementById('libraryPlayer');
const libraryPlayerEmpty = document.getElementById('libraryPlayerEmpty');
const editorToolbar = document.getElementById('editorToolbar');
const trimModeSelect = document.getElementById('trimModeSelect');
const rngTrimStart = document.getElementById('rngTrimStart');
const rngTrimEnd = document.getElementById('rngTrimEnd');
const trimStartText = document.getElementById('trimStartText');
const trimEndText = document.getElementById('trimEndText');
const trimTrackHighlight = document.getElementById('trimTrackHighlight');
const trimPlayhead = document.getElementById('trimPlayhead');
const trimDurationText = document.getElementById('trimDurationText');
const libraryCuePreview = document.getElementById('libraryCuePreview');
const libraryCaptionPreview = document.getElementById('libraryCaptionPreview');
const editorModeTabs = document.getElementById('editorModeTabs');
const chkAeSilence = document.getElementById('chkAeSilence');
const aeSilenceBadge = document.getElementById('aeSilenceBadge');
const aeSilenceMapWrap = document.getElementById('aeSilenceMapWrap');
const aeSilenceMap = document.getElementById('aeSilenceMap');
const btnScanSilence = document.getElementById('btnScanSilence');
const rngAeNoise = document.getElementById('rngAeNoise');
const aeNoiseVal = document.getElementById('aeNoiseVal');
const rngAeMinSil = document.getElementById('rngAeMinSil');
const aeMinSilVal = document.getElementById('aeMinSilVal');
const rngAePad = document.getElementById('rngAePad');
const aePadVal = document.getElementById('aePadVal');
const txtGeminiKey = document.getElementById('txtGeminiKey');
const aeAiStatus = document.getElementById('aeAiStatus');
const btnAiAnalyze = document.getElementById('btnAiAnalyze');
const btnAddManualCue = document.getElementById('btnAddManualCue');
const chkAeBurnCaptions = document.getElementById('chkAeBurnCaptions');
const chkAeExportSrt = document.getElementById('chkAeExportSrt');
const aeCaptionsCount = document.getElementById('aeCaptionsCount');
const autoCuesList = document.getElementById('autoCuesList');
const chkAeSfx = document.getElementById('chkAeSfx');
const aeBgmSelect = document.getElementById('aeBgmSelect');
const btnPreviewBgm = document.getElementById('btnPreviewBgm');
const btnPickBgm = document.getElementById('btnPickBgm');
const aeBgmFileName = document.getElementById('aeBgmFileName');
const rngAeBgmVol = document.getElementById('rngAeBgmVol');
const aeBgmVolVal = document.getElementById('aeBgmVolVal');
const chkAeAutoDuck = document.getElementById('chkAeAutoDuck');
const btnRenderAutoEdit = document.getElementById('btnRenderAutoEdit');
const libProgressBox = document.getElementById('libProgressBox');
const libProgressTask = document.getElementById('libProgressTask');
const libProgressPct = document.getElementById('libProgressPct');
const libProgressFill = document.getElementById('libProgressFill');

// ================= APP STATE =================
const LAYOUT_ORDER = ['pip-circle', 'pip-rect', 'split', 'screen-only', 'camera-only'];

const state = {
  layout: 'pip-circle',
  swapSplit: false,
  selectedSource: null,
  cropRegion: null, // { normX, normY, normW, normH, pxW, pxH }
  backdrop: 'none', // 'none' | 'aurora' | 'sunset' | 'emerald' | 'midnight' | 'cyber'
  framePadding: 0,  // 0..12 %
  frameRadius: 16,  // 0..36 px

  // Zoom & Spotlight
  zoomActive: false,
  zoomFactor: 1.8,
  spotlight: false,
  keyHud: true,
  targetCursorX: 0.5,
  targetCursorY: 0.5,
  smoothCursorX: 0.5,
  smoothCursorY: 0.5,
  currentZoom: 1.0,
  hudToastText: '',
  hudToastUntil: 0,

  // Camera & Branding
  cameraOn: true,
  mirrorCam: true,
  syncBubble: true,
  borderColor: '#ff5500',
  theme: 'obsidian',
  pipX: 0.11,
  pipY: 0.80,
  pipSizeRatio: 0.26,
  camZoom: 1.0,
  lowerThirdOn: false,
  lowerTitle: '',
  lowerSub: '',
  watermarkDataUrl: '',
  watermarkName: '',

  // Audio
  micOn: true,
  systemAudio: true,

  // Video & Recording
  canvasW: 1920,
  canvasH: 1080,
  fps: 30,
  autoStopMins: 0,
  autoMp4: false,
  autoMinimize: true,
  minimizeToTray: false,

  // Live Runtime State
  isRecording: false,
  isPaused: false,
  isCountingDown: false,
  bubbleOpen: false,
  annotateOpen: false,
  prompterOpen: false,
  bytesWritten: 0,
  elapsedMs: 0,
  lastTickMs: 0,
  chapters: [],
  customPresets: {}
};

let screenStream = null;
let camStream = null;
let micStream = null;
let watermarkImg = null;

let mediaRecorder = null;
let writeQueue = Promise.resolve();
let drawTimer = null;
let uiTimerInterval = null;
let bubblePC = null;
let saveDebounce = null;

// Canvas drag state
let isDraggingPip = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

// Library state
let allRecordings = [];
let selectedRec = null;
let selectedRecDuration = 0;
let selectedRecMeta = { width: 1920, height: 1080 };

// Auto-Edit state (Silence Cut + AI Visuals + Captions + SFX/BGM)
const autoEditState = {
  silenceAnalysis: null,
  cues: [],
  captions: [],
  selectedCueId: null,
  bgmCustomPath: '',
  bgmCustomName: '',
  sfxUrls: null
};
let previewAudioEl = null;
let bgmPreviewPlaying = false;

const THEME_CANVAS_COLORS = {
  obsidian: { accent: '#ff5500', panel: 'rgba(18, 18, 16, 0.90)', sub: '#ffb38a', bg: '#111110', muted: '#8b877e' },
  paper: { accent: '#146c43', panel: 'rgba(26, 25, 23, 0.90)', sub: '#86efac', bg: '#1a1917', muted: '#9c968b' },
  brass: { accent: '#e2be78', panel: 'rgba(15, 21, 18, 0.92)', sub: '#edd095', bg: '#0d1210', muted: '#7f8c84' },
  lime: { accent: '#c9f658', panel: 'rgba(19, 19, 22, 0.92)', sub: '#d8fa7c', bg: '#121214', muted: '#8a8a94' }
};

function applyTheme(themeName) {
  const safe = THEME_CANVAS_COLORS[themeName] ? themeName : 'obsidian';
  state.theme = safe;
  document.documentElement.classList.add('theme-switching');
  document.documentElement.dataset.theme = safe;
  if (themeSwitcher) {
    themeSwitcher.querySelectorAll('.theme-dot').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themePick === safe);
    });
  }
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.documentElement.classList.remove('theme-switching');
    });
  });
}

function updateLiveSpecPill() {
  if (!liveSpecPill) return;
  let resTag = `${state.canvasH}P`;
  if (state.canvasW === 3840) resTag = '4K';
  else if (state.canvasW === 2560) resTag = '1440P';
  else if (state.canvasW === 1080 && state.canvasH === 1920) resTag = '9:16';
  liveSpecPill.textContent = `${resTag} · ${state.fps} FPS`;
}

// ================= INITIALIZATION =================
async function init() {
  const initialTheme = await window.recorderAPI.getTheme().catch(() => 'obsidian');
  applyTheme(initialTheme);
  populateSupportedFormats();
  await loadSavedPreferences();
  await refreshSaveDirAndCount();
  await updateDiskSpace();
  await loadDevices();
  await loadInitialScreenSource();

  if (state.cameraOn) await startCameraStream();
  if (state.micOn) await startMicStream();

  audioEngine.setupPreviewMeters(micStream, screenStream);
  startCanvasLoop();
  startMeterLoop();
  bindEvents();
  bindElectronEvents();

  // Crash recovery check
  const recov = await window.recorderAPI.checkCrashRecovery();
  if (recov && recov.recoveredPath) {
    setStatus(`Recovered previous unfinished recording: ${recov.recoveredPath}`);
    await refreshSaveDirAndCount();
  } else {
    setStatus('Ready — pick a preset or screen, then click Start Recording.');
  }

  // Refresh disk space every 30s
  setInterval(updateDiskSpace, 30000);
}

function setStatus(text) {
  statusMessage.textContent = text;
}

function showHudToast(text) {
  if (!state.keyHud) return;
  state.hudToastText = text;
  state.hudToastUntil = performance.now() + 1800;
}

function scheduleSavePrefs() {
  clearTimeout(saveDebounce);
  saveDebounce = setTimeout(() => {
    window.recorderAPI.saveSettings({
      prefs: {
        layout: state.layout,
        swapSplit: state.swapSplit,
        backdrop: state.backdrop,
        framePadding: state.framePadding,
        frameRadius: state.frameRadius,
        zoomFactor: state.zoomFactor,
        spotlight: state.spotlight,
        keyHud: state.keyHud,
        cameraOn: state.cameraOn,
        mirrorCam: state.mirrorCam,
        syncBubble: state.syncBubble,
        borderColor: state.borderColor,
        pipX: state.pipX,
        pipY: state.pipY,
        pipSizeRatio: state.pipSizeRatio,
        camZoom: state.camZoom,
        lowerThirdOn: state.lowerThirdOn,
        lowerTitle: state.lowerTitle,
        lowerSub: state.lowerSub,
        watermarkDataUrl: state.watermarkDataUrl,
        watermarkName: state.watermarkName,
        camFx: webcamFx.settings,
        micOn: state.micOn,
        systemAudio: state.systemAudio,
        audioDsp: audioEngine.settings,
        canvasW: state.canvasW,
        canvasH: state.canvasH,
        fps: state.fps,
        countdown: Number(countdownSelect.value) || 0,
        autoStopMins: state.autoStopMins,
        autoMp4: state.autoMp4,
        autoMinimize: state.autoMinimize
      },
      minimizeToTray: state.minimizeToTray,
      customPresets: state.customPresets
    });
  }, 350);
}

async function loadSavedPreferences() {
  const cfg = await window.recorderAPI.loadSettings();
  if (!cfg) return;

  if (cfg.hotkeys) {
    Object.keys(hkInputs).forEach((k) => {
      if (cfg.hotkeys[k] && hkInputs[k]) hkInputs[k].value = cfg.hotkeys[k];
    });
  }

  state.minimizeToTray = Boolean(cfg.minimizeToTray);
  chkMinTray.checked = state.minimizeToTray;

  if (cfg.customPresets) {
    state.customPresets = cfg.customPresets;
    refreshCustomPresetOptions();
  }

  if (cfg.geminiApiKey && txtGeminiKey) {
    txtGeminiKey.value = cfg.geminiApiKey;
  }

  const p = cfg.prefs;
  if (!p) return;

  if (p.layout) state.layout = p.layout;
  state.swapSplit = Boolean(p.swapSplit);
  if (p.backdrop) state.backdrop = p.backdrop;
  if (typeof p.framePadding === 'number') state.framePadding = p.framePadding;
  if (typeof p.frameRadius === 'number') state.frameRadius = p.frameRadius;
  if (typeof p.zoomFactor === 'number') state.zoomFactor = p.zoomFactor;
  state.spotlight = Boolean(p.spotlight);
  if (typeof p.keyHud === 'boolean') state.keyHud = p.keyHud;

  if (typeof p.cameraOn === 'boolean') state.cameraOn = p.cameraOn;
  if (typeof p.mirrorCam === 'boolean') state.mirrorCam = p.mirrorCam;
  if (typeof p.syncBubble === 'boolean') state.syncBubble = p.syncBubble;
  if (p.borderColor) state.borderColor = p.borderColor;
  if (typeof p.pipX === 'number') state.pipX = p.pipX;
  if (typeof p.pipY === 'number') state.pipY = p.pipY;
  if (typeof p.pipSizeRatio === 'number') state.pipSizeRatio = p.pipSizeRatio;
  if (typeof p.camZoom === 'number') state.camZoom = Math.max(1.0, Math.min(2.5, p.camZoom));

  state.lowerThirdOn = Boolean(p.lowerThirdOn);
  state.lowerTitle = p.lowerTitle || '';
  state.lowerSub = p.lowerSub || '';
  if (p.watermarkDataUrl) {
    loadWatermarkImage(p.watermarkDataUrl, p.watermarkName || 'Logo.png');
  }

  if (p.camFx) webcamFx.updateSettings(p.camFx);
  if (typeof p.micOn === 'boolean') state.micOn = p.micOn;
  if (typeof p.systemAudio === 'boolean') state.systemAudio = p.systemAudio;
  if (p.audioDsp) audioEngine.updateSettings(p.audioDsp);

  if (p.canvasW && p.canvasH) {
    state.canvasW = p.canvasW;
    state.canvasH = p.canvasH;
  }
  if (p.fps) state.fps = p.fps;
  if (typeof p.countdown === 'number') countdownSelect.value = String(p.countdown);
  if (typeof p.autoStopMins === 'number') state.autoStopMins = p.autoStopMins;
  state.autoMp4 = Boolean(p.autoMp4);
  if (typeof p.autoMinimize === 'boolean') state.autoMinimize = p.autoMinimize;

  syncUIFromState();
}

function syncUIFromState() {
  // Layout
  layoutGrid.querySelectorAll('.layout-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.layout === state.layout);
  });
  splitOptions.classList.toggle('hidden', state.layout !== 'split');
  pipOptions.classList.toggle('hidden', state.layout !== 'pip-circle' && state.layout !== 'pip-rect');
  chkSwapSplit.checked = state.swapSplit;

  // Backdrop
  backdropGrid.querySelectorAll('.bg-chip').forEach((c) => {
    c.classList.toggle('active', c.dataset.bg === state.backdrop);
  });
  rngPadding.value = String(state.framePadding);
  padVal.textContent = `${state.framePadding}%`;
  rngRadius.value = String(state.frameRadius);
  radVal.textContent = `${state.frameRadius}px`;

  // Zoom
  chkZoomActive.checked = state.zoomActive;
  btnQuickZoom.classList.toggle('active', state.zoomActive);
  rngZoomFactor.value = String(Math.round(state.zoomFactor * 10));
  zoomFactorVal.textContent = `${state.zoomFactor.toFixed(1)}×`;
  chkSpotlight.checked = state.spotlight;
  chkKeyHud.checked = state.keyHud;
  updateCursorTrackingState();

  // Camera
  chkCameraOn.checked = state.cameraOn;
  chkMirrorCam.checked = state.mirrorCam;
  chkSyncBubble.checked = state.syncBubble;
  const pct = Math.round(state.pipSizeRatio * 100);
  pipSizeRange.value = String(pct);
  pipSizeValue.textContent = `${pct}%`;
  if (rngCamZoom) {
    rngCamZoom.value = String(Math.round(state.camZoom * 10));
    camZoomVal.textContent = `${state.camZoom.toFixed(1)}×`;
  }
  borderSwatches.querySelectorAll('.swatch').forEach((s) => {
    s.classList.toggle('active', s.dataset.color === state.borderColor);
  });

  camBgMode.value = webcamFx.settings.bgMode;
  camBgStyle.value = webcamFx.settings.bgStyle;
  rngCamBright.value = String(webcamFx.settings.brightness);
  camBrightVal.textContent = `${webcamFx.settings.brightness}%`;
  rngCamContrast.value = String(webcamFx.settings.contrast);
  camContrastVal.textContent = `${webcamFx.settings.contrast}%`;
  rngCamSat.value = String(webcamFx.settings.saturation);
  camSatVal.textContent = `${webcamFx.settings.saturation}%`;

  chkLowerThird.checked = state.lowerThirdOn;
  txtLowerTitle.value = state.lowerTitle;
  txtLowerSub.value = state.lowerSub;

  // Audio
  chkMicOn.checked = state.micOn;
  chkSystemAudio.checked = state.systemAudio;
  const mPct = Math.round(audioEngine.settings.micVolume * 100);
  rngMicVol.value = String(mPct);
  micVolVal.textContent = `${mPct}%`;
  const sPct = Math.round(audioEngine.settings.sysVolume * 100);
  rngSysVol.value = String(sPct);
  sysVolVal.textContent = `${sPct}%`;
  voicePresetSelect.value = audioEngine.settings.voicePreset;
  chkNoiseGate.checked = audioEngine.settings.noiseGate;
  chkCompressor.checked = audioEngine.settings.compressorOn;
  chkAutoDuck.checked = audioEngine.settings.autoDucking;

  // Pro
  const resVal = `${state.canvasW}x${state.canvasH}`;
  if ([...resSelect.options].some((o) => o.value === resVal)) resSelect.value = resVal;
  fpsSelect.value = String(state.fps);
  autoStopSelect.value = String(state.autoStopMins);
  chkAutoMp4.checked = state.autoMp4;
  chkAutoMinimize.checked = state.autoMinimize;
  chkMinTray.checked = state.minimizeToTray;

  previewCanvas.style.aspectRatio = `${state.canvasW} / ${state.canvasH}`;
  updateLiveSpecPill();
}

function updateCursorTrackingState() {
  window.recorderAPI.setCursorTracking(state.zoomActive || state.spotlight);
}

function loadWatermarkImage(dataUrl, name) {
  state.watermarkDataUrl = dataUrl;
  state.watermarkName = name;
  const img = new Image();
  img.onload = () => { watermarkImg = img; };
  img.src = dataUrl;
  logoFileName.textContent = `✓ ${name}`;
  btnClearLogo.classList.remove('hidden');
}

function populateSupportedFormats() {
  const candidates = [
    { label: 'WebM (VP9 + Opus — Crisp & Fast)', mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { label: 'MP4 (H.264 + Opus)', mime: 'video/mp4;codecs=avc1.42E01E,opus', ext: 'mp4' },
    { label: 'MP4 (VP9 + Opus)', mime: 'video/mp4;codecs=vp9,opus', ext: 'mp4' },
    { label: 'WebM (VP8 + Opus — Light CPU)', mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { label: 'WebM (Default)', mime: 'video/webm', ext: 'webm' }
  ];

  formatSelect.innerHTML = '';
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mime)) {
      const opt = document.createElement('option');
      opt.value = JSON.stringify({ mime: c.mime, ext: c.ext });
      opt.textContent = c.label;
      formatSelect.appendChild(opt);
    }
  }
}

async function refreshSaveDirAndCount() {
  const dir = await window.recorderAPI.getSaveDir();
  saveDirText.textContent = dir;
  saveDirText.title = dir;
  const recs = await window.recorderAPI.listRecordings();
  recCountBadge.textContent = String(recs.length);
}

async function updateDiskSpace() {
  const info = await window.recorderAPI.getDiskSpace();
  if (info && info.freeGB !== null) {
    if (diskSpaceText) diskSpaceText.textContent = `${info.freeGB} GB`;
    diskSpacePill.classList.toggle('low', info.freeGB < 2);
  }
}

async function loadDevices() {
  try {
    const temp = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    temp.getTracks().forEach((t) => t.stop());
  } catch {}

  const devices = await navigator.mediaDevices.enumerateDevices();
  const cams = devices.filter((d) => d.kind === 'videoinput');
  const mics = devices.filter((d) => d.kind === 'audioinput');

  cameraSelect.innerHTML = '';
  if (cams.length === 0) {
    cameraSelect.innerHTML = '<option value="">No camera detected</option>';
    state.cameraOn = false;
    chkCameraOn.checked = false;
  } else {
    cams.forEach((c, i) => {
      const opt = document.createElement('option');
      opt.value = c.deviceId;
      opt.textContent = c.label || `Camera ${i + 1}`;
      cameraSelect.appendChild(opt);
    });
  }

  micSelect.innerHTML = '';
  if (mics.length === 0) {
    micSelect.innerHTML = '<option value="">No microphone detected</option>';
    state.micOn = false;
    chkMicOn.checked = false;
  } else {
    mics.forEach((m, i) => {
      const opt = document.createElement('option');
      opt.value = m.deviceId;
      opt.textContent = m.label || `Microphone ${i + 1}`;
      micSelect.appendChild(opt);
    });
  }
}

async function loadInitialScreenSource() {
  const sources = await window.recorderAPI.getSources();
  const primary = sources.find((s) => s.isScreen) || sources[0];
  if (primary) await selectScreenSource(primary);
}

async function selectScreenSource(source) {
  state.selectedSource = source;
  selectedSourceThumb.src = source.thumbnail || '';
  selectedSourceName.textContent = source.name;
  selectedSourceType.textContent = source.isScreen ? 'Entire Screen' : 'Application Window';
  await startScreenStream();
}

async function startScreenStream() {
  if (screenStream) {
    screenStream.getTracks().forEach((t) => t.stop());
    screenStream = null;
  }
  if (!state.selectedSource) return;

  await window.recorderAPI.setCaptureSource(state.selectedSource.id, state.systemAudio);

  try {
    screenStream = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: { ideal: state.fps, max: state.fps } },
      audio: state.systemAudio
    });
  } catch (err) {
    try {
      await window.recorderAPI.setCaptureSource(state.selectedSource.id, false);
      screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: state.fps, max: state.fps } },
        audio: false
      });
      setStatus('Screen captured (system audio unavailable for this source).');
    } catch {
      setStatus('Could not capture screen source. Try selecting another screen/window.');
      return;
    }
  }

  screenVideo.srcObject = screenStream;
  await screenVideo.play().catch(() => {});
  audioEngine.setupPreviewMeters(micStream, screenStream);
}

async function startCameraStream() {
  stopCameraStream();
  if (!state.cameraOn || !cameraSelect.value) {
    if (state.bubbleOpen) window.recorderAPI.sendWebRTCSignal('bubble', { type: 'no-camera' });
    return;
  }
  try {
    camStream = await navigator.mediaDevices.getUserMedia({
      video: {
        deviceId: { exact: cameraSelect.value },
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 30 }
      },
      audio: false
    });
    camVideo.srcObject = camStream;
    await camVideo.play().catch(() => {});
    if (state.bubbleOpen) connectCameraToBubble();
  } catch {
    setStatus('Webcam could not start (make sure no other app is locking it).');
  }
}

function stopCameraStream() {
  if (camStream) {
    camStream.getTracks().forEach((t) => t.stop());
    camStream = null;
  }
  camVideo.srcObject = null;
}

async function startMicStream() {
  stopMicStream();
  if (!state.micOn || !micSelect.value) return;
  try {
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: { exact: micSelect.value },
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      },
      video: false
    });
    audioEngine.setupPreviewMeters(micStream, screenStream);
  } catch {
    setStatus('Microphone could not start.');
  }
}

function stopMicStream() {
  if (micStream) {
    micStream.getTracks().forEach((t) => t.stop());
    micStream = null;
  }
  audioEngine.setupPreviewMeters(null, screenStream);
}

function startMeterLoop() {
  function tick() {
    const levels = audioEngine.getLevels(state.micOn, state.systemAudio);
    micMeterFill.style.width = `${levels.micPct}%`;
    sysMeterFill.style.width = `${levels.sysPct}%`;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ================= LOCAL WEBRTC TO FLOATING BUBBLE =================
async function connectCameraToBubble() {
  if (bubblePC) {
    try { bubblePC.close(); } catch {}
    bubblePC = null;
  }
  if (!camStream) {
    window.recorderAPI.sendWebRTCSignal('bubble', { type: 'no-camera' });
    return;
  }

  bubblePC = new RTCPeerConnection({ iceServers: [] });
  camStream.getVideoTracks().forEach((track) => bubblePC.addTrack(track, camStream));

  bubblePC.onicecandidate = (event) => {
    if (event.candidate) {
      window.recorderAPI.sendWebRTCSignal('bubble', {
        type: 'candidate',
        candidate: event.candidate.toJSON()
      });
    }
  };

  const offer = await bubblePC.createOffer();
  await bubblePC.setLocalDescription(offer);
  window.recorderAPI.sendWebRTCSignal('bubble', {
    type: 'offer',
    sdp: bubblePC.localDescription.toJSON()
  });
}

function pushBubbleOptions() {
  const themeColors = THEME_CANVAS_COLORS[state.theme] || THEME_CANVAS_COLORS.obsidian;
  window.recorderAPI.setBubbleOptions({
    shape: state.layout === 'pip-rect' ? 'rect' : 'circle',
    mirror: state.mirrorCam,
    zoom: state.camZoom,
    borderColor: state.borderColor === 'gradient' ? themeColors.accent : state.borderColor,
    borderWidth: 4,
    hideFromCapture: true
  });
}

// ================= CANVAS COMPOSITOR (SCREEN STUDIO ENGINE) =================
function startCanvasLoop() {
  if (drawTimer) clearInterval(drawTimer);
  previewCanvas.width = state.canvasW;
  previewCanvas.height = state.canvasH;
  previewCanvas.style.aspectRatio = `${state.canvasW} / ${state.canvasH}`;
  const intervalMs = Math.max(15, Math.round(1000 / state.fps));
  drawTimer = setInterval(drawFrame, intervalMs);
}

function drawRoundedRectPath(context, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + w, y, x + w, y + h, radius);
  context.arcTo(x + w, y + h, x, y + h, radius);
  context.arcTo(x, y + h, x, y, radius);
  context.arcTo(x, y, x + w, y, radius);
  context.closePath();
}

function drawBackdrop(W, H, style) {
  if (!style || style === 'none') {
    ctx.fillStyle = '#0c0c0b';
    ctx.fillRect(0, 0, W, H);
    return;
  }
  const grad = ctx.createLinearGradient(0, 0, W, H);
  if (style === 'clay' || style === 'aurora') {
    grad.addColorStop(0, '#2b1c17');
    grad.addColorStop(0.5, '#9a3412');
    grad.addColorStop(1, '#d97706');
  } else if (style === 'sunset') {
    grad.addColorStop(0, '#3b1219');
    grad.addColorStop(0.5, '#b91c1c');
    grad.addColorStop(1, '#f59e0b');
  } else if (style === 'sage' || style === 'emerald') {
    grad.addColorStop(0, '#0d1f18');
    grad.addColorStop(0.5, '#1f513f');
    grad.addColorStop(1, '#5e9e82');
  } else if (style === 'ocean' || style === 'cyber') {
    grad.addColorStop(0, '#0c1b29');
    grad.addColorStop(0.5, '#155e75');
    grad.addColorStop(1, '#38bdf8');
  } else {
    grad.addColorStop(0, '#141413');
    grad.addColorStop(0.5, '#272623');
    grad.addColorStop(1, '#46443e');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

function drawScreenIntoRect(dx, dy, dw, dh) {
  if (!screenVideo || screenVideo.readyState < 2 || !screenVideo.videoWidth) {
    drawPlaceholder(dx, dy, dw, dh, 'Select a screen or window to preview');
    return;
  }

  const fullW = screenVideo.videoWidth;
  const fullH = screenVideo.videoHeight;

  // 1. Apply custom region crop if active
  let baseSx = 0, baseSy = 0, baseSw = fullW, baseSh = fullH;
  if (state.cropRegion) {
    baseSx = state.cropRegion.normX * fullW;
    baseSy = state.cropRegion.normY * fullH;
    baseSw = Math.max(32, state.cropRegion.normW * fullW);
    baseSh = Math.max(32, state.cropRegion.normH * fullH);
  }

  // 2. Smooth Zoom Interpolation
  const targetZ = state.zoomActive ? state.zoomFactor : 1.0;
  state.currentZoom += (targetZ - state.currentZoom) * 0.14;
  state.smoothCursorX += (state.targetCursorX - state.smoothCursorX) * 0.16;
  state.smoothCursorY += (state.targetCursorY - state.smoothCursorY) * 0.16;

  let sx = baseSx, sy = baseSy, sw = baseSw, sh = baseSh;
  if (state.currentZoom > 1.01) {
    sw = baseSw / state.currentZoom;
    sh = baseSh / state.currentZoom;
    const focusX = state.smoothCursorX * fullW;
    const focusY = state.smoothCursorY * fullH;
    sx = Math.max(baseSx, Math.min(baseSx + baseSw - sw, focusX - sw / 2));
    sy = Math.max(baseSy, Math.min(baseSy + baseSh - sh, focusY - sh / 2));
  }

  // 3. Contain inside destination rect
  const scale = Math.min(dw / sw, dh / sh);
  const rw = sw * scale;
  const rh = sh * scale;
  const rx = dx + (dw - rw) / 2;
  const ry = dy + (dh - rh) / 2;

  ctx.drawImage(screenVideo, sx, sy, sw, sh, rx, ry, rw, rh);

  // 4. Optional Cursor Spotlight Ring mapped into drawn rect
  if (state.spotlight) {
    const curFullX = state.smoothCursorX * fullW;
    const curFullY = state.smoothCursorY * fullH;
    if (curFullX >= sx && curFullX <= sx + sw && curFullY >= sy && curFullY <= sy + sh) {
      const px = rx + ((curFullX - sx) / sw) * rw;
      const py = ry + ((curFullY - sy) / sh) * rh;
      const ringR = Math.max(20, Math.round(Math.min(dw, dh) * 0.032));

      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, ringR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.20)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawSourceCover(source, dx, dy, dw, dh, mirror = false, zoom = 1.0) {
  const vw = source.videoWidth || source.width;
  const vh = source.videoHeight || source.height;
  if (!vw || !vh) return;

  const targetRatio = dw / dh;
  const videoRatio = vw / vh;
  let sx = 0, sy = 0, sw = vw, sh = vh;
  if (videoRatio > targetRatio) {
    sw = vh * targetRatio;
    sx = (vw - sw) / 2;
  } else {
    sh = vw / targetRatio;
    sy = (vh - sh) / 2;
  }

  const z = Math.max(1.0, Math.min(2.5, Number(zoom) || 1.0));
  if (z > 1.001) {
    const newSw = sw / z;
    const newSh = sh / z;
    sx += (sw - newSw) / 2;
    sy += (sh - newSh) / 2;
    sw = newSw;
    sh = newSh;
  }

  ctx.save();
  if (mirror) {
    ctx.translate(dx + dw, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, dw, dh);
  } else {
    ctx.drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh);
  }
  ctx.restore();
}

function getBorderStrokeStyle(x, y, w, h) {
  if (state.borderColor === 'gradient') {
    const angle = (performance.now() / 1200) % (Math.PI * 2);
    const cx = x + w / 2;
    const cy = y + h / 2;
    const r = Math.max(w, h) / 2;
    const grad = ctx.createLinearGradient(
      cx + Math.cos(angle) * r,
      cy + Math.sin(angle) * r,
      cx - Math.cos(angle) * r,
      cy - Math.sin(angle) * r
    );
    grad.addColorStop(0, '#ff5500');
    grad.addColorStop(0.35, '#e2be78');
    grad.addColorStop(0.7, '#2dd4a0');
    grad.addColorStop(1, '#ef3e36');
    return grad;
  }
  return state.borderColor;
}

function getPipGeometry() {
  const W = state.canvasW;
  const H = state.canvasH;
  const minDim = Math.min(W, H);
  const isCircle = state.layout === 'pip-circle';

  const pipH = Math.round(minDim * state.pipSizeRatio);
  const pipW = isCircle ? pipH : Math.round(pipH * (16 / 10));

  const margin = Math.round(minDim * 0.025);
  const cx = Math.max(pipW / 2 + margin, Math.min(W - pipW / 2 - margin, state.pipX * W));
  const cy = Math.max(pipH / 2 + margin, Math.min(H - pipH / 2 - margin, state.pipY * H));

  return { cx, cy, x: cx - pipW / 2, y: cy - pipH / 2, w: pipW, h: pipH, r: pipH / 2 };
}

function drawOverlays(W, H) {
  // 1. Watermark Logo (Top-Right)
  if (watermarkImg && watermarkImg.complete && watermarkImg.naturalWidth > 0) {
    const maxW = Math.round(Math.min(W, H) * 0.14);
    const scale = Math.min(maxW / watermarkImg.naturalWidth, maxW / watermarkImg.naturalHeight);
    const lw = Math.round(watermarkImg.naturalWidth * scale);
    const lh = Math.round(watermarkImg.naturalHeight * scale);
    const pad = Math.round(Math.min(W, H) * 0.025);
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.drawImage(watermarkImg, W - lw - pad, pad, lw, lh);
    ctx.restore();
  }

  // 2. Lower-Third Speaker Banner
  if (state.lowerThirdOn && (state.lowerTitle.trim() || state.lowerSub.trim())) {
    const pad = Math.round(Math.min(W, H) * 0.035);
    const boxH = Math.round(Math.min(W, H) * 0.095);
    const titleSize = Math.round(boxH * 0.40);
    const subSize = Math.round(boxH * 0.27);
    const bx = state.pipX < 0.35 && state.pipY > 0.65 ? Math.round(W * 0.28) : pad;
    const by = H - boxH - pad;

    ctx.save();
    ctx.font = `700 ${titleSize}px "Segoe UI", sans-serif`;
    const tW = ctx.measureText(state.lowerTitle || 'Presenter').width;
    ctx.font = `500 ${subSize}px "Segoe UI", sans-serif`;
    const sW = ctx.measureText(state.lowerSub || '').width;
    const boxW = Math.max(220, Math.round(Math.max(tW, sW) + boxH * 0.9));

    const tc = THEME_CANVAS_COLORS[state.theme] || THEME_CANVAS_COLORS.obsidian;
    drawRoundedRectPath(ctx, bx, by, boxW, boxH, Math.round(boxH * 0.16));
    ctx.fillStyle = tc.panel;
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 241, 234, 0.18)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Accent bar
    drawRoundedRectPath(ctx, bx + 10, by + 12, 5, boxH - 24, 2.5);
    ctx.fillStyle = tc.accent;
    ctx.fill();

    ctx.fillStyle = '#f4f1ea';
    ctx.font = `700 ${titleSize}px "Segoe UI Variable", "Segoe UI", sans-serif`;
    ctx.textBaseline = 'top';
    ctx.fillText(state.lowerTitle || 'Presenter', bx + 28, by + Math.round(boxH * 0.14));

    if (state.lowerSub.trim()) {
      ctx.fillStyle = tc.sub;
      ctx.font = `500 ${subSize}px "Segoe UI Variable", "Segoe UI", sans-serif`;
      ctx.fillText(state.lowerSub, bx + 28, by + Math.round(boxH * 0.56));
    }
    ctx.restore();
  }

  // 3. Keystroke / Action HUD Toast
  if (state.keyHud && state.hudToastText && performance.now() < state.hudToastUntil) {
    const remaining = (state.hudToastUntil - performance.now()) / 1800;
    const alpha = Math.min(1, remaining * 3);
    const fontSize = Math.round(Math.min(W, H) * 0.028);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `700 ${fontSize}px "Segoe UI", sans-serif`;
    const tw = ctx.measureText(state.hudToastText).width;
    const pw = tw + 40;
    const ph = fontSize + 24;
    const px = Math.round((W - pw) / 2);
    const py = Math.round(H * 0.05);

    const tc = THEME_CANVAS_COLORS[state.theme] || THEME_CANVAS_COLORS.obsidian;
    drawRoundedRectPath(ctx, px, py, pw, ph, ph / 2);
    ctx.fillStyle = tc.panel;
    ctx.fill();
    ctx.strokeStyle = tc.accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#f4f1ea';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.hudToastText, px + pw / 2, py + ph / 2 + 1);
    ctx.restore();
  }
}

function drawFrame() {
  const W = state.canvasW;
  const H = state.canvasH;
  const hasCam = state.cameraOn && camVideo.readyState >= 2 && camVideo.videoWidth > 0;
  const camSource = hasCam ? webcamFx.processFrame(camVideo) : null;

  drawBackdrop(W, H, state.backdrop);

  if (state.layout === 'camera-only') {
    if (camSource) {
      drawSourceCover(camSource, 0, 0, W, H, state.mirrorCam, state.camZoom);
    } else {
      drawPlaceholder(0, 0, W, H, 'Camera is turned off');
    }
    drawOverlays(W, H);
    return;
  }

  if (state.layout === 'split') {
    if (state.backdrop === 'none') drawBackdrop(W, H, 'midnight');
    const pad = Math.round(Math.min(W, H) * 0.032);
    const gap = Math.round(Math.min(W, H) * 0.024);
    const cardH = H - pad * 2;
    const camW = Math.round((W - pad * 2 - gap) * 0.34);
    const scrW = W - pad * 2 - gap - camW;

    const camX = state.swapSplit ? pad + scrW + gap : pad;
    const scrX = state.swapSplit ? pad : pad + camW + gap;
    const radius = Math.max(12, state.frameRadius);

    // Screen Card
    ctx.save();
    drawRoundedRectPath(ctx, scrX, pad, scrW, cardH, radius);
    ctx.fillStyle = '#020617';
    ctx.fill();
    ctx.clip();
    drawScreenIntoRect(scrX, pad, scrW, cardH);
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, scrX, pad, scrW, cardH, radius);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Camera Card
    ctx.save();
    drawRoundedRectPath(ctx, camX, pad, camW, cardH, radius);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.clip();
    if (camSource) drawSourceCover(camSource, camX, pad, camW, cardH, state.mirrorCam, state.camZoom);
    else drawPlaceholder(camX, pad, camW, cardH, 'Camera Off');
    ctx.restore();

    if (state.borderColor && state.borderColor !== 'none') {
      ctx.save();
      drawRoundedRectPath(ctx, camX, pad, camW, cardH, radius);
      ctx.strokeStyle = getBorderStrokeStyle(camX, pad, camW, cardH);
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }
    drawOverlays(W, H);
    return;
  }

  // Screen (with optional Screen Studio Backdrop Padding + Rounded Frame)
  const padPx = state.backdrop !== 'none' || state.framePadding > 0
    ? Math.round(Math.min(W, H) * (state.framePadding / 100))
    : 0;
  const scrX = padPx;
  const scrY = padPx;
  const scrW = W - padPx * 2;
  const scrH = H - padPx * 2;
  const useFrame = padPx > 0;

  if (useFrame) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = Math.round(Math.min(W, H) * 0.04);
    ctx.shadowOffsetY = Math.round(Math.min(W, H) * 0.015);
    drawRoundedRectPath(ctx, scrX, scrY, scrW, scrH, state.frameRadius);
    ctx.fillStyle = '#020617';
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, scrX, scrY, scrW, scrH, state.frameRadius);
    ctx.clip();
    drawScreenIntoRect(scrX, scrY, scrW, scrH);
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, scrX, scrY, scrW, scrH, state.frameRadius);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  } else {
    drawScreenIntoRect(0, 0, W, H);
  }

  // PiP Webcam Overlay
  if (state.layout !== 'screen-only' && camSource) {
    const geom = getPipGeometry();
    const isCircle = state.layout === 'pip-circle';
    const borderW = state.borderColor && state.borderColor !== 'none'
      ? Math.max(4, Math.round(Math.min(W, H) * 0.006))
      : 0;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = Math.round(Math.min(W, H) * 0.03);
    ctx.shadowOffsetY = Math.round(Math.min(W, H) * 0.01);
    ctx.fillStyle = '#0f172a';
    if (isCircle) {
      ctx.beginPath();
      ctx.arc(geom.cx, geom.cy, geom.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawRoundedRectPath(ctx, geom.x, geom.y, geom.w, geom.h, Math.round(geom.h * 0.14));
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    if (isCircle) {
      ctx.beginPath();
      ctx.arc(geom.cx, geom.cy, geom.r, 0, Math.PI * 2);
      ctx.closePath();
    } else {
      drawRoundedRectPath(ctx, geom.x, geom.y, geom.w, geom.h, Math.round(geom.h * 0.14));
    }
    ctx.clip();
    drawSourceCover(camSource, geom.x, geom.y, geom.w, geom.h, state.mirrorCam, state.camZoom);
    ctx.restore();

    if (borderW > 0) {
      ctx.save();
      if (isCircle) {
        ctx.beginPath();
        ctx.arc(geom.cx, geom.cy, geom.r, 0, Math.PI * 2);
      } else {
        drawRoundedRectPath(ctx, geom.x, geom.y, geom.w, geom.h, Math.round(geom.h * 0.14));
      }
      ctx.strokeStyle = getBorderStrokeStyle(geom.x, geom.y, geom.w, geom.h);
      ctx.lineWidth = borderW;
      ctx.stroke();
      ctx.restore();
    }
  }

  drawOverlays(W, H);
}

function drawPlaceholder(x, y, w, h, text) {
  const tc = THEME_CANVAS_COLORS[state.theme] || THEME_CANVAS_COLORS.obsidian;
  ctx.save();
  ctx.fillStyle = tc.bg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = tc.muted;
  ctx.font = `600 ${Math.round(Math.min(w, h) * 0.036)}px "Segoe UI Variable", "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2);
  ctx.restore();
}

// ================= RECORDING ENGINE =================
async function runCountdown(seconds) {
  if (seconds <= 0) return true;
  state.isCountingDown = true;
  countdownOverlay.classList.remove('hidden');

  for (let s = seconds; s >= 1; s--) {
    countdownNumber.textContent = String(s);
    await new Promise((r) => setTimeout(r, 1000));
    if (!state.isCountingDown) {
      countdownOverlay.classList.add('hidden');
      return false;
    }
  }

  countdownOverlay.classList.add('hidden');
  state.isCountingDown = false;
  return true;
}

async function startRecording() {
  if (state.isRecording || state.isCountingDown) return;

  const disk = await window.recorderAPI.getDiskSpace();
  if (disk && disk.freeGB !== null && disk.freeGB < 0.5) {
    alert(`Low disk space (${disk.freeGB} GB free). Please free up space or choose another save folder.`);
    return;
  }

  const countdownSecs = Number(countdownSelect.value) || 0;
  const proceed = await runCountdown(countdownSecs);
  if (!proceed) return;

  try {
    const selectedFormat = JSON.parse(formatSelect.value);
    const { filePath } = await window.recorderAPI.startRecordingFile(selectedFormat.ext);

    const canvasStream = previewCanvas.captureStream(state.fps);
    const audioTracks = audioEngine.buildRecordingMix({
      micStream,
      screenStream,
      micOn: state.micOn,
      sysOn: state.systemAudio
    });

    const finalStream = new MediaStream([...canvasStream.getVideoTracks(), ...audioTracks]);

    const maxDim = Math.max(state.canvasW, state.canvasH);
    const videoBitsPerSecond =
      maxDim >= 3840 ? 20_000_000 : maxDim >= 2560 ? 12_000_000 : maxDim >= 1920 ? 8_500_000 : 5_000_000;

    mediaRecorder = new MediaRecorder(finalStream, {
      mimeType: selectedFormat.mime,
      videoBitsPerSecond,
      audioBitsPerSecond: 192_000
    });

    state.bytesWritten = 0;
    state.chapters = [];
    chapterCountEl.textContent = '0';
    writeQueue = Promise.resolve();

    mediaRecorder.ondataavailable = (event) => {
      if (!event.data || event.data.size === 0) return;
      const chunkBlob = event.data;
      writeQueue = writeQueue.then(async () => {
        const buffer = await chunkBlob.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        await window.recorderAPI.writeRecordingChunk(bytes);
        state.bytesWritten += bytes.byteLength;
        sizeText.textContent = formatBytes(state.bytesWritten);
      });
    };

    mediaRecorder.onstop = async () => {
      try {
        await writeQueue;
        audioEngine.stopRecordingMix();
        if (state.autoMp4) {
          showGlobalProgress('Converting to Universal MP4...', 5);
        } else {
          setStatus('Finalizing & fixing seek metadata...');
        }
        const result = await window.recorderAPI.finishRecordingFile({
          autoRemux: true,
          autoMp4: state.autoMp4,
          chapters: state.chapters
        });
        hideGlobalProgress();
        await refreshSaveDirAndCount();
        await updateDiskSpace();
        const chMsg = state.chapters.length > 0 ? ` (+ ${state.chapters.length} chapters)` : '';
        setStatus(`Saved recording (${formatBytes(result.size)})${chMsg}: ${result.filePath}`);
      } catch (err) {
        hideGlobalProgress();
        setStatus(`Recording stopped with warning: ${err.message}`);
      }
    };

    mediaRecorder.start(1000);

    state.isRecording = true;
    state.isPaused = false;
    state.elapsedMs = 0;
    state.lastTickMs = Date.now();

    updateRecordingUI();
    await window.recorderAPI.showFloatingControls(true);
    syncControlsPill();

    if (state.autoMinimize) window.recorderAPI.minimizeMain();

    const maxAutoStopMs = state.autoStopMins > 0 ? state.autoStopMins * 60 * 1000 : 0;

    uiTimerInterval = setInterval(() => {
      if (!state.isRecording) return;
      if (!state.isPaused) {
        const now = Date.now();
        state.elapsedMs += now - state.lastTickMs;
        state.lastTickMs = now;
      }
      timerText.textContent = formatDuration(state.elapsedMs);
      syncControlsPill();

      if (maxAutoStopMs > 0 && state.elapsedMs >= maxAutoStopMs) {
        stopRecording();
      }
    }, 250);

    setStatus(`Recording directly to disk: ${filePath}`);
  } catch (err) {
    setStatus(`Failed to start recording: ${err.message}`);
  }
}

function togglePauseRecording() {
  if (!state.isRecording || !mediaRecorder) return;
  if (state.isPaused) {
    mediaRecorder.resume();
    state.isPaused = false;
    state.lastTickMs = Date.now();
    showHudToast('RESUMED');
    setStatus('Recording resumed.');
  } else {
    mediaRecorder.pause();
    state.isPaused = true;
    showHudToast('PAUSED');
    setStatus('Recording paused.');
  }
  updateRecordingUI();
  syncControlsPill();
}

async function stopRecording() {
  if (state.isCountingDown) {
    state.isCountingDown = false;
    return;
  }
  if (!state.isRecording) return;

  state.isRecording = false;
  state.isPaused = false;
  if (uiTimerInterval) {
    clearInterval(uiTimerInterval);
    uiTimerInterval = null;
  }
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
  updateRecordingUI();
  await window.recorderAPI.showFloatingControls(false);
  window.recorderAPI.restoreMain();
}

function addChapterBookmark() {
  if (!state.isRecording) return;
  const num = state.chapters.length + 1;
  state.chapters.push({ ms: state.elapsedMs, label: `Chapter ${num}` });
  chapterCountEl.textContent = String(num);
  showHudToast(`Chapter ${num} · ${formatDuration(state.elapsedMs)}`);
  setStatus(`Chapter ${num} marked at ${formatDuration(state.elapsedMs)}`);
}

async function takeInstantScreenshot() {
  try {
    const dataUrl = previewCanvas.toDataURL('image/png');
    const res = await window.recorderAPI.saveScreenshot(dataUrl);
    showHudToast('Screenshot Saved');
    setStatus(`HD Screenshot saved: ${res.filePath}`);
  } catch (err) {
    setStatus(`Screenshot failed: ${err.message}`);
  }
}

function setLayoutLive(newLayout) {
  if (!LAYOUT_ORDER.includes(newLayout)) return;
  state.layout = newLayout;
  syncUIFromState();
  pushBubbleOptions();
  scheduleSavePrefs();
  const names = {
    'pip-circle': 'Circle Corner',
    'pip-rect': 'Rounded PiP',
    'split': 'Side-by-Side',
    'screen-only': 'Screen Only',
    'camera-only': 'Camera Only'
  };
  showHudToast(`Layout · ${names[newLayout]}`);
}

function toggleZoomLive() {
  state.zoomActive = !state.zoomActive;
  chkZoomActive.checked = state.zoomActive;
  btnQuickZoom.classList.toggle('active', state.zoomActive);
  updateCursorTrackingState();
  syncControlsPill();
  showHudToast(state.zoomActive ? `Zoom ${state.zoomFactor.toFixed(1)}×` : 'Zoom Reset');
}

function updateRecordingUI() {
  btnRecord.classList.toggle('recording', state.isRecording);
  btnRecordLabel.textContent = state.isRecording ? 'Stop & Save' : 'Start Recording';
  btnPause.classList.toggle('hidden', !state.isRecording);
  btnPause.innerHTML = state.isPaused
    ? '<svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg><span>Resume</span>'
    : '<svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg><span>Pause</span>';
  timerBox.classList.toggle('hidden', !state.isRecording);
  liveBadge.classList.toggle('hidden', !state.isRecording);
  btnQuickChapter.classList.toggle('hidden', !state.isRecording);
  liveBadgeText.textContent = state.isPaused ? 'PAUSED' : 'REC';
  resSelect.disabled = state.isRecording;
  fpsSelect.disabled = state.isRecording;
  formatSelect.disabled = state.isRecording;
}

function syncControlsPill() {
  window.recorderAPI.syncRecordingState({
    timerText: formatDuration(state.elapsedMs),
    isPaused: state.isPaused,
    micMuted: !state.micOn || audioEngine.settings.micMuted,
    bubbleOpen: state.bubbleOpen,
    zoomActive: state.zoomActive,
    annotateOpen: state.annotateOpen
  });
}

function showGlobalProgress(label, pct) {
  globalProgressBar.classList.remove('hidden');
  globalProgressLabel.textContent = label;
  globalProgressPct.textContent = `${pct}%`;
  globalProgressFill.style.width = `${pct}%`;
}

function hideGlobalProgress() {
  globalProgressBar.classList.add('hidden');
}

// ================= SCENE PRESETS =================
const BUILTIN_PRESETS = {
  'youtube-1080p60': {
    layout: 'pip-circle', backdrop: 'clay', framePadding: 4, frameRadius: 18,
    canvasW: 1920, canvasH: 1080, fps: 60, borderColor: '#ff5500',
    audio: { voicePreset: 'podcast', noiseGate: true, compressorOn: true, autoDucking: true }
  },
  'coding-tutorial': {
    layout: 'pip-circle', backdrop: 'midnight', framePadding: 3, frameRadius: 14,
    canvasW: 1920, canvasH: 1080, fps: 30, spotlight: true, keyHud: true,
    audio: { voicePreset: 'crisp', noiseGate: true, compressorOn: true, autoDucking: false }
  },
  'reels-916': {
    layout: 'pip-circle', backdrop: 'sunset', framePadding: 5, frameRadius: 22,
    canvasW: 1080, canvasH: 1920, fps: 30, pipX: 0.5, pipY: 0.84, pipSizeRatio: 0.30,
    audio: { voicePreset: 'podcast', noiseGate: true, compressorOn: true }
  },
  'quick-bug': {
    layout: 'screen-only', backdrop: 'none', framePadding: 0, frameRadius: 0,
    canvasW: 1280, canvasH: 720, fps: 30, spotlight: true,
    audio: { voicePreset: 'raw', noiseGate: false, compressorOn: false }
  }
};

function applyPreset(key) {
  const p = BUILTIN_PRESETS[key] || state.customPresets[key];
  if (!p) return;
  if (p.layout) state.layout = p.layout;
  if (p.backdrop !== undefined) state.backdrop = p.backdrop;
  if (p.framePadding !== undefined) state.framePadding = p.framePadding;
  if (p.frameRadius !== undefined) state.frameRadius = p.frameRadius;
  if (p.canvasW && p.canvasH && !state.isRecording) {
    state.canvasW = p.canvasW;
    state.canvasH = p.canvasH;
  }
  if (p.fps && !state.isRecording) state.fps = p.fps;
  if (p.borderColor) state.borderColor = p.borderColor;
  if (typeof p.pipX === 'number') state.pipX = p.pipX;
  if (typeof p.pipY === 'number') state.pipY = p.pipY;
  if (typeof p.pipSizeRatio === 'number') state.pipSizeRatio = p.pipSizeRatio;
  if (typeof p.camZoom === 'number') state.camZoom = Math.max(1.0, Math.min(2.5, p.camZoom));
  if (typeof p.spotlight === 'boolean') state.spotlight = p.spotlight;
  if (typeof p.keyHud === 'boolean') state.keyHud = p.keyHud;
  if (p.audio) audioEngine.updateSettings(p.audio);

  syncUIFromState();
  startCanvasLoop();
  pushBubbleOptions();
  scheduleSavePrefs();
  setStatus(`Applied preset: ${key}`);
}

function refreshCustomPresetOptions() {
  presetSelect.querySelectorAll('option[data-custom="1"]').forEach((o) => o.remove());
  Object.keys(state.customPresets || {}).forEach((name) => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.dataset.custom = '1';
    opt.textContent = `⭐ ${name}`;
    presetSelect.appendChild(opt);
  });
}

// ================= EVENTS & INTERACTIONS =================
function bindEvents() {
  // Theme Switcher
  if (themeSwitcher) {
    themeSwitcher.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-pick]');
      if (!btn) return;
      const next = btn.dataset.themePick;
      applyTheme(next);
      window.recorderAPI.setTheme(next);
      pushBubbleOptions();
    });
  }

  // Sidebar Tabs
  document.getElementById('sidebarTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === tab));
  });

  // Action Bar
  btnRecord.addEventListener('click', () => {
    if (state.isRecording || state.isCountingDown) stopRecording();
    else startRecording();
  });
  btnPause.addEventListener('click', togglePauseRecording);
  btnFloatBubble.addEventListener('click', () => window.recorderAPI.toggleBubble(!state.bubbleOpen));
  btnQuickZoom.addEventListener('click', toggleZoomLive);
  btnQuickDraw.addEventListener('click', () => window.recorderAPI.toggleAnnotations(!state.annotateOpen));
  btnQuickPrompter.addEventListener('click', () => window.recorderAPI.toggleTeleprompter(!state.prompterOpen));
  btnQuickChapter.addEventListener('click', addChapterBookmark);
  btnQuickShot.addEventListener('click', takeInstantScreenshot);

  // Folders
  document.getElementById('btnChangeDir').addEventListener('click', async () => {
    await window.recorderAPI.chooseSaveDir();
    await refreshSaveDirAndCount();
    await updateDiskSpace();
  });
  document.getElementById('btnOpenDir').addEventListener('click', () => window.recorderAPI.openSaveDir());

  // Presets
  presetSelect.addEventListener('change', () => {
    if (presetSelect.value !== 'custom') applyPreset(presetSelect.value);
  });
  document.getElementById('btnSavePreset').addEventListener('click', () => {
    const name = prompt('Enter a name for this Scene Preset (e.g. "My Coding Setup"):');
    if (!name || !name.trim()) return;
    const clean = name.trim();
    state.customPresets[clean] = {
      layout: state.layout,
      backdrop: state.backdrop,
      framePadding: state.framePadding,
      frameRadius: state.frameRadius,
      canvasW: state.canvasW,
      canvasH: state.canvasH,
      fps: state.fps,
      borderColor: state.borderColor,
      pipX: state.pipX,
      pipY: state.pipY,
      pipSizeRatio: state.pipSizeRatio,
      spotlight: state.spotlight,
      keyHud: state.keyHud,
      audio: { ...audioEngine.settings }
    };
    refreshCustomPresetOptions();
    presetSelect.value = clean;
    scheduleSavePrefs();
    setStatus(`Saved custom preset "${clean}"!`);
  });

  // Layout
  layoutGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.layout-btn');
    if (btn) setLayoutLive(btn.dataset.layout);
  });
  chkSwapSplit.addEventListener('change', () => {
    state.swapSplit = chkSwapSplit.checked;
    scheduleSavePrefs();
  });

  // Region Picker
  document.getElementById('btnPickRegion').addEventListener('click', () => {
    window.recorderAPI.openRegionPicker();
  });
  document.getElementById('btnClearRegion').addEventListener('click', () => {
    state.cropRegion = null;
    regionBadgeRow.classList.add('hidden');
    setStatus('Reset to full screen capture.');
  });

  // Backdrops
  backdropGrid.addEventListener('click', (e) => {
    const chip = e.target.closest('.bg-chip');
    if (!chip) return;
    state.backdrop = chip.dataset.bg;
    if (state.backdrop !== 'none' && state.framePadding === 0) {
      state.framePadding = 4;
    } else if (state.backdrop === 'none') {
      state.framePadding = 0;
    }
    syncUIFromState();
    scheduleSavePrefs();
  });
  rngPadding.addEventListener('input', () => {
    state.framePadding = Number(rngPadding.value);
    padVal.textContent = `${state.framePadding}%`;
    scheduleSavePrefs();
  });
  rngRadius.addEventListener('input', () => {
    state.frameRadius = Number(rngRadius.value);
    radVal.textContent = `${state.frameRadius}px`;
    scheduleSavePrefs();
  });

  // Zoom & Spotlight
  chkZoomActive.addEventListener('change', () => {
    state.zoomActive = chkZoomActive.checked;
    btnQuickZoom.classList.toggle('active', state.zoomActive);
    updateCursorTrackingState();
    syncControlsPill();
  });
  rngZoomFactor.addEventListener('input', () => {
    state.zoomFactor = Number(rngZoomFactor.value) / 10;
    zoomFactorVal.textContent = `${state.zoomFactor.toFixed(1)}×`;
    scheduleSavePrefs();
  });
  chkSpotlight.addEventListener('change', () => {
    state.spotlight = chkSpotlight.checked;
    updateCursorTrackingState();
    scheduleSavePrefs();
  });
  chkKeyHud.addEventListener('change', () => {
    state.keyHud = chkKeyHud.checked;
    scheduleSavePrefs();
  });

  // Camera & FX
  chkCameraOn.addEventListener('change', async () => {
    state.cameraOn = chkCameraOn.checked;
    if (state.cameraOn) await startCameraStream();
    else {
      stopCameraStream();
      if (state.bubbleOpen) window.recorderAPI.sendWebRTCSignal('bubble', { type: 'no-camera' });
    }
    scheduleSavePrefs();
  });
  cameraSelect.addEventListener('change', () => { if (state.cameraOn) startCameraStream(); });

  document.querySelectorAll('.corner-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.corner-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const c = btn.dataset.corner;
      if (c === 'tl') { state.pipX = 0.11; state.pipY = 0.20; }
      if (c === 'tr') { state.pipX = 0.89; state.pipY = 0.20; }
      if (c === 'bl') { state.pipX = 0.11; state.pipY = 0.80; }
      if (c === 'br') { state.pipX = 0.89; state.pipY = 0.80; }
      scheduleSavePrefs();
    });
  });

  const setPipPct = (val) => {
    const clamped = Math.max(10, Math.min(52, Math.round(val)));
    pipSizeRange.value = String(clamped);
    pipSizeValue.textContent = `${clamped}%`;
    state.pipSizeRatio = clamped / 100;
    scheduleSavePrefs();
  };

  pipSizeRange.addEventListener('input', () => setPipPct(Number(pipSizeRange.value)));

  document.querySelectorAll('[data-pip-size]').forEach((btn) => {
    btn.addEventListener('click', () => setPipPct(Number(btn.dataset.pipSize)));
  });

  const setCamZoom = (z) => {
    const clamped = Math.max(1.0, Math.min(2.5, Math.round(z * 10) / 10));
    state.camZoom = clamped;
    rngCamZoom.value = String(Math.round(clamped * 10));
    camZoomVal.textContent = `${clamped.toFixed(1)}×`;
    pushBubbleOptions();
    scheduleSavePrefs();
  };

  rngCamZoom.addEventListener('input', () => setCamZoom(Number(rngCamZoom.value) / 10));
  btnCamZoomOut.addEventListener('click', () => setCamZoom(state.camZoom - 0.1));
  btnCamZoomReset.addEventListener('click', () => setCamZoom(1.0));
  btnCamZoomIn.addEventListener('click', () => setCamZoom(state.camZoom + 0.1));

  // Mouse-wheel over webcam on preview stage: Scroll = resize bubble, Ctrl+Scroll = lens zoom
  previewCanvas.addEventListener('wheel', (e) => {
    if (!state.cameraOn) return;
    const isPip = state.layout === 'pip-circle' || state.layout === 'pip-rect';
    if (isPip) {
      const pt = canvasCoordsFromEvent(e);
      const geom = getPipGeometry();
      const inside = pt.x >= geom.x && pt.x <= geom.x + geom.w && pt.y >= geom.y && pt.y <= geom.y + geom.h;
      if (!inside) return;
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      if (e.ctrlKey) setCamZoom(state.camZoom + dir * 0.1);
      else setPipPct(Math.round(state.pipSizeRatio * 100) + dir * 2);
    } else if (state.layout === 'camera-only' || state.layout === 'split') {
      e.preventDefault();
      const dir = e.deltaY < 0 ? 1 : -1;
      setCamZoom(state.camZoom + dir * 0.1);
    }
  }, { passive: false });

  borderSwatches.addEventListener('click', (e) => {
    const sw = e.target.closest('.swatch');
    if (!sw) return;
    borderSwatches.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
    sw.classList.add('active');
    state.borderColor = sw.dataset.color;
    pushBubbleOptions();
    scheduleSavePrefs();
  });

  chkMirrorCam.addEventListener('change', () => {
    state.mirrorCam = chkMirrorCam.checked;
    pushBubbleOptions();
    scheduleSavePrefs();
  });
  chkSyncBubble.addEventListener('change', () => {
    state.syncBubble = chkSyncBubble.checked;
    scheduleSavePrefs();
  });

  camBgMode.addEventListener('change', () => {
    webcamFx.updateSettings({ bgMode: camBgMode.value });
    scheduleSavePrefs();
  });
  camBgStyle.addEventListener('change', () => {
    webcamFx.updateSettings({ bgStyle: camBgStyle.value });
    scheduleSavePrefs();
  });
  rngCamBright.addEventListener('input', () => {
    const v = Number(rngCamBright.value);
    camBrightVal.textContent = `${v}%`;
    webcamFx.updateSettings({ brightness: v });
    scheduleSavePrefs();
  });
  rngCamContrast.addEventListener('input', () => {
    const v = Number(rngCamContrast.value);
    camContrastVal.textContent = `${v}%`;
    webcamFx.updateSettings({ contrast: v });
    scheduleSavePrefs();
  });
  rngCamSat.addEventListener('input', () => {
    const v = Number(rngCamSat.value);
    camSatVal.textContent = `${v}%`;
    webcamFx.updateSettings({ saturation: v });
    scheduleSavePrefs();
  });
  document.getElementById('btnResetCamFx').addEventListener('click', () => {
    webcamFx.updateSettings({ brightness: 100, contrast: 100, saturation: 100, bgMode: 'none' });
    syncUIFromState();
    scheduleSavePrefs();
  });

  // Branding & Lower-Third
  chkLowerThird.addEventListener('change', () => {
    state.lowerThirdOn = chkLowerThird.checked;
    scheduleSavePrefs();
  });
  txtLowerTitle.addEventListener('input', () => {
    state.lowerTitle = txtLowerTitle.value;
    scheduleSavePrefs();
  });
  txtLowerSub.addEventListener('input', () => {
    state.lowerSub = txtLowerSub.value;
    scheduleSavePrefs();
  });
  document.getElementById('btnUploadLogo').addEventListener('click', async () => {
    const res = await window.recorderAPI.chooseImageFile();
    if (res && res.dataUrl) {
      loadWatermarkImage(res.dataUrl, res.name);
      scheduleSavePrefs();
    }
  });
  btnClearLogo.addEventListener('click', () => {
    watermarkImg = null;
    state.watermarkDataUrl = '';
    state.watermarkName = '';
    logoFileName.textContent = 'No logo uploaded';
    btnClearLogo.classList.add('hidden');
    scheduleSavePrefs();
  });

  // Audio DSP
  chkMicOn.addEventListener('change', async () => {
    state.micOn = chkMicOn.checked;
    audioEngine.updateSettings({ micMuted: !state.micOn });
    if (state.micOn && !micStream) await startMicStream();
    else if (!state.micOn && !state.isRecording) stopMicStream();
    syncControlsPill();
    scheduleSavePrefs();
  });
  micSelect.addEventListener('change', () => { if (state.micOn && !state.isRecording) startMicStream(); });
  rngMicVol.addEventListener('input', () => {
    const v = Number(rngMicVol.value);
    micVolVal.textContent = `${v}%`;
    audioEngine.updateSettings({ micVolume: v / 100 });
    scheduleSavePrefs();
  });
  chkSystemAudio.addEventListener('change', async () => {
    state.systemAudio = chkSystemAudio.checked;
    if (!state.isRecording && state.selectedSource) await startScreenStream();
    scheduleSavePrefs();
  });
  rngSysVol.addEventListener('input', () => {
    const v = Number(rngSysVol.value);
    sysVolVal.textContent = `${v}%`;
    audioEngine.updateSettings({ sysVolume: v / 100 });
    scheduleSavePrefs();
  });
  voicePresetSelect.addEventListener('change', () => {
    audioEngine.updateSettings({ voicePreset: voicePresetSelect.value });
    scheduleSavePrefs();
  });
  chkNoiseGate.addEventListener('change', () => {
    audioEngine.updateSettings({ noiseGate: chkNoiseGate.checked });
    scheduleSavePrefs();
  });
  chkCompressor.addEventListener('change', () => {
    audioEngine.updateSettings({ compressorOn: chkCompressor.checked });
    scheduleSavePrefs();
  });
  chkAutoDuck.addEventListener('change', () => {
    audioEngine.updateSettings({ autoDucking: chkAutoDuck.checked });
    scheduleSavePrefs();
  });

  // Pro Settings
  resSelect.addEventListener('change', () => {
    const [w, h] = resSelect.value.split('x').map(Number);
    state.canvasW = w;
    state.canvasH = h;
    updateLiveSpecPill();
    startCanvasLoop();
    scheduleSavePrefs();
  });
  fpsSelect.addEventListener('change', () => {
    state.fps = Number(fpsSelect.value) || 30;
    updateLiveSpecPill();
    startCanvasLoop();
    scheduleSavePrefs();
  });
  countdownSelect.addEventListener('change', scheduleSavePrefs);
  autoStopSelect.addEventListener('change', () => {
    state.autoStopMins = Number(autoStopSelect.value) || 0;
    scheduleSavePrefs();
  });
  chkAutoMp4.addEventListener('change', () => {
    state.autoMp4 = chkAutoMp4.checked;
    scheduleSavePrefs();
  });
  chkAutoMinimize.addEventListener('change', () => {
    state.autoMinimize = chkAutoMinimize.checked;
    scheduleSavePrefs();
  });
  chkMinTray.addEventListener('change', () => {
    state.minimizeToTray = chkMinTray.checked;
    scheduleSavePrefs();
  });

  document.getElementById('btnSaveHotkeys').addEventListener('click', async () => {
    const hotkeys = {};
    Object.keys(hkInputs).forEach((k) => { hotkeys[k] = hkInputs[k].value.trim(); });
    await window.recorderAPI.saveSettings({ hotkeys });
    setStatus('Custom global hotkeys updated & active!');
  });

  // Drag Webcam Circle on Preview
  previewCanvas.addEventListener('mousedown', (e) => {
    if (state.layout !== 'pip-circle' && state.layout !== 'pip-rect') return;
    if (!state.cameraOn) return;
    const pt = canvasCoordsFromEvent(e);
    const geom = getPipGeometry();
    if (pt.x >= geom.x && pt.x <= geom.x + geom.w && pt.y >= geom.y && pt.y <= geom.y + geom.h) {
      isDraggingPip = true;
      dragOffsetX = pt.x - geom.cx;
      dragOffsetY = pt.y - geom.cy;
      previewCanvas.style.cursor = 'grabbing';
      document.querySelectorAll('.corner-btn').forEach((b) => b.classList.remove('active'));
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDraggingPip) {
      if (e.target === previewCanvas && (state.layout === 'pip-circle' || state.layout === 'pip-rect') && state.cameraOn) {
        const pt = canvasCoordsFromEvent(e);
        const geom = getPipGeometry();
        const inside = pt.x >= geom.x && pt.x <= geom.x + geom.w && pt.y >= geom.y && pt.y <= geom.y + geom.h;
        previewCanvas.style.cursor = inside ? 'grab' : 'default';
      }
      return;
    }
    const pt = canvasCoordsFromEvent(e);
    state.pipX = Math.max(0.05, Math.min(0.95, (pt.x - dragOffsetX) / state.canvasW));
    state.pipY = Math.max(0.05, Math.min(0.95, (pt.y - dragOffsetY) / state.canvasH));
  });

  window.addEventListener('mouseup', () => {
    if (isDraggingPip) {
      isDraggingPip = false;
      previewCanvas.style.cursor = 'default';
      scheduleSavePrefs();
    }
  });

  // Source Picker Modal
  document.getElementById('btnPickSource').addEventListener('click', openSourceModal);
  document.getElementById('btnRefreshSources').addEventListener('click', populateSourceModal);
  document.getElementById('btnCloseSourceModal').addEventListener('click', () => sourceModal.classList.add('hidden'));
  document.getElementById('sourceModalBackdrop').addEventListener('click', () => sourceModal.classList.add('hidden'));

  // Library Modal & Built-in Video Editor
  document.getElementById('btnLibrary').addEventListener('click', openLibraryModal);
  document.getElementById('btnImportVideo').addEventListener('click', async () => {
    const imported = await window.recorderAPI.importVideo();
    if (!imported || !imported.filePath) return;
    setStatus(`Imported video into Library: ${imported.name}`);
    await populateLibrary();
    const match = allRecordings.find((r) => r.filePath === imported.filePath);
    if (match) {
      const idx = allRecordings.indexOf(match);
      const itemEl = recordingsList.children[idx];
      await selectLibraryRecording(match, itemEl);
    }
  });
  document.getElementById('btnLibraryOpenFolder').addEventListener('click', () => window.recorderAPI.openSaveDir());
  document.getElementById('btnCloseLibraryModal').addEventListener('click', closeLibraryModal);
  document.getElementById('libraryModalBackdrop').addEventListener('click', closeLibraryModal);
  librarySearch.addEventListener('input', () => renderRecordingsList(librarySearch.value));

  bindTrimmerEvents();
  bindAutoEditEvents();
}

function canvasCoordsFromEvent(e) {
  const rect = previewCanvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * state.canvasW,
    y: ((e.clientY - rect.top) / rect.height) * state.canvasH
  };
}

function bindElectronEvents() {
  window.recorderAPI.onThemeChanged((themeName) => {
    applyTheme(themeName);
  });

  window.recorderAPI.onBubbleStateChanged((isOpen) => {
    state.bubbleOpen = isOpen;
    btnFloatBubble.classList.toggle('active', isOpen);
    if (btnBubbleLabel) btnBubbleLabel.textContent = isOpen ? 'Hide Bubble' : 'Bubble';
    if (!isOpen && bubblePC) {
      try { bubblePC.close(); } catch {}
      bubblePC = null;
    }
    syncControlsPill();
  });

  window.recorderAPI.onAnnotateStateChanged((isOpen) => {
    state.annotateOpen = isOpen;
    btnQuickDraw.classList.toggle('active', isOpen);
    syncControlsPill();
  });

  window.recorderAPI.onTeleprompterStateChanged((isOpen) => {
    state.prompterOpen = isOpen;
    btnQuickPrompter.classList.toggle('active', isOpen);
  });

  window.recorderAPI.onRegionSelected((region) => {
    state.cropRegion = region;
    if (region) {
      regionBadgeText.textContent = `Region: ${region.pxW} × ${region.pxH} px`;
      regionBadgeRow.classList.remove('hidden');
      setStatus(`Custom region active (${region.pxW}×${region.pxH}).`);
    } else {
      regionBadgeRow.classList.add('hidden');
      setStatus('Reset to full screen capture.');
    }
  });

  window.recorderAPI.onCursorPosition(({ normX, normY }) => {
    state.targetCursorX = normX;
    state.targetCursorY = normY;
  });

  window.recorderAPI.onBubbleBoundsChanged((norm) => {
    if (!state.syncBubble) return;
    if (state.layout !== 'pip-circle' && state.layout !== 'pip-rect') return;
    state.pipX = norm.normX + norm.normW / 2;
    state.pipY = norm.normY + norm.normH / 2;
    const ratio = Math.max(0.10, Math.min(0.52, norm.normH));
    state.pipSizeRatio = ratio;
    const pct = Math.round(ratio * 100);
    pipSizeRange.value = String(pct);
    pipSizeValue.textContent = `${pct}%`;
  });

  window.recorderAPI.onWebRTCSignal(async (msg) => {
    try {
      if (msg.type === 'bubble-ready') {
        pushBubbleOptions();
        await connectCameraToBubble();
      } else if (msg.type === 'answer' && bubblePC) {
        await bubblePC.setRemoteDescription(new RTCSessionDescription(msg.sdp));
      } else if (msg.type === 'candidate' && bubblePC) {
        await bubblePC.addIceCandidate(new RTCIceCandidate(msg.candidate));
      }
    } catch {}
  });

  window.recorderAPI.onControlAction(async (action) => {
    if (action === 'toggle-pause') togglePauseRecording();
    if (action === 'stop') await stopRecording();
    if (action === 'toggle-bubble') await window.recorderAPI.toggleBubble(!state.bubbleOpen);
    if (action === 'toggle-zoom') toggleZoomLive();
    if (action === 'add-chapter') addChapterBookmark();
    if (action === 'take-screenshot') await takeInstantScreenshot();
    if (action === 'cycle-layout') {
      const idx = (LAYOUT_ORDER.indexOf(state.layout) + 1) % LAYOUT_ORDER.length;
      setLayoutLive(LAYOUT_ORDER[idx]);
    }
    if (action === 'toggle-mic') {
      const nextMuted = !audioEngine.settings.micMuted;
      audioEngine.updateSettings({ micMuted: nextMuted });
      chkMicOn.checked = !nextMuted;
      state.micOn = !nextMuted;
      showHudToast(nextMuted ? 'Mic Muted' : 'Mic Unmuted');
      syncControlsPill();
    }
  });

  window.recorderAPI.onShortcutAction(async (payload) => {
    const action = typeof payload === 'string' ? payload : payload.action;
    if (action === 'toggle-record') {
      if (state.isRecording || state.isCountingDown) await stopRecording();
      else await startRecording();
    } else if (action === 'toggle-pause') {
      togglePauseRecording();
    } else if (action === 'toggle-mic') {
      const nextMuted = !audioEngine.settings.micMuted;
      audioEngine.updateSettings({ micMuted: nextMuted });
      chkMicOn.checked = !nextMuted;
      state.micOn = !nextMuted;
      showHudToast(nextMuted ? 'Mic Muted' : 'Mic Live');
      syncControlsPill();
    } else if (action === 'toggle-zoom') {
      toggleZoomLive();
    } else if (action === 'add-chapter') {
      addChapterBookmark();
    } else if (action === 'take-screenshot') {
      await takeInstantScreenshot();
    } else if (action && action.startsWith('layout:')) {
      setLayoutLive(action.slice(7));
    }
  });

  window.recorderAPI.onFfmpegProgress(({ task, pct }) => {
    if (!libraryModal.classList.contains('hidden')) {
      libProgressBox.classList.remove('hidden');
      libProgressTask.textContent = task;
      libProgressPct.textContent = `${pct}%`;
      libProgressFill.style.width = `${pct}%`;
    } else {
      showGlobalProgress(task, pct);
    }
  });
}

// ================= MODALS & BUILT-IN VIDEO TRIMMER =================
async function openSourceModal() {
  sourceModal.classList.remove('hidden');
  await populateSourceModal();
}

async function populateSourceModal() {
  screensGrid.innerHTML = '<div style="color:#94a3b8;font-size:12px;">Loading screens...</div>';
  windowsGrid.innerHTML = '';

  const sources = await window.recorderAPI.getSources();
  const screens = sources.filter((s) => s.isScreen);
  const windows = sources.filter((s) => !s.isScreen);

  const renderCards = (container, list) => {
    container.innerHTML = '';
    if (list.length === 0) {
      container.innerHTML = '<div style="color:#64748b;font-size:12px;">None available</div>';
      return;
    }
    for (const src of list) {
      const card = document.createElement('div');
      card.className = 'source-card' + (state.selectedSource?.id === src.id ? ' selected' : '');
      card.innerHTML = `
        <img src="${src.thumbnail}" alt="" />
        <div class="source-card-title" title="${escapeHtml(src.name)}">${escapeHtml(src.name)}</div>
      `;
      card.addEventListener('click', async () => {
        sourceModal.classList.add('hidden');
        await selectScreenSource(src);
      });
      container.appendChild(card);
    }
  };

  renderCards(screensGrid, screens);
  renderCards(windowsGrid, windows);
}

async function openLibraryModal() {
  libraryModal.classList.remove('hidden');
  librarySearch.value = '';
  await populateLibrary();
}

function closeLibraryModal() {
  libraryModal.classList.add('hidden');
  libraryPlayer.pause();
  libraryPlayer.removeAttribute('src');
  libraryPlayer.style.display = 'none';
  if (libraryCuePreview) libraryCuePreview.classList.add('hidden');
  if (libraryCaptionPreview) libraryCaptionPreview.classList.add('hidden');
  stopAudioPreview();
  libraryPlayerEmpty.style.display = 'block';
  editorToolbar.classList.add('hidden');
  selectedRec = null;
  resetAutoEditState();
}

async function populateLibrary() {
  allRecordings = await window.recorderAPI.listRecordings();
  recCountBadge.textContent = String(allRecordings.length);
  renderRecordingsList(librarySearch.value);
}

function renderRecordingsList(filterText = '') {
  const q = filterText.trim().toLowerCase();
  const list = q ? allRecordings.filter((r) => r.name.toLowerCase().includes(q)) : allRecordings;
  recordingsList.innerHTML = '';

  if (list.length === 0) {
    recordingsList.innerHTML =
      '<div style="color:#64748b;font-size:13px;padding:12px;">No recordings found.</div>';
    return;
  }

  for (const rec of list) {
    const item = document.createElement('div');
    item.className = 'rec-item' + (selectedRec?.filePath === rec.filePath ? ' active' : '');
    const dateStr = new Date(rec.mtimeMs).toLocaleString();
    item.innerHTML = `
      <div class="rec-item-top">
        <img class="rec-thumb" data-thumb="1" alt="" />
        <div class="rec-info">
          <div class="rec-item-name">${escapeHtml(rec.name)}</div>
          <div class="rec-item-meta">${formatBytes(rec.size)} · <span data-dur="1">--:--</span> · ${dateStr}</div>
        </div>
      </div>
      <div class="rec-item-actions">
        <button class="btn-mini accent" data-act="play">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>
          <span>Play / Trim</span>
        </button>
        <button class="btn-mini icon-only" data-act="rename" title="Rename">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
        </button>
        <button class="btn-mini icon-only" data-act="copy" title="Copy file path">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
        </button>
        <button class="btn-mini icon-only" data-act="folder" title="Show in Explorer">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>
        </button>
        <button class="btn-mini icon-only danger-mini" data-act="delete" title="Delete">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/></svg>
        </button>
      </div>
    `;

    // Lazy-load FFmpeg thumbnail & duration
    window.recorderAPI.getVideoMeta(rec.filePath).then((meta) => {
      if (!meta) return;
      const img = item.querySelector('[data-thumb]');
      const durEl = item.querySelector('[data-dur]');
      if (img && meta.thumbnail) img.src = meta.thumbnail;
      if (durEl && meta.durationSec > 0) durEl.textContent = formatDuration(meta.durationSec * 1000);
    }).catch(() => {});

    item.addEventListener('click', async (e) => {
      const btn = e.target.closest('button');
      const act = btn ? btn.dataset.act : 'play';

      if (act === 'play') {
        selectLibraryRecording(rec, item);
      } else if (act === 'rename') {
        const nextName = prompt('Rename recording:', rec.name);
        if (nextName && nextName !== rec.name) {
          const res = await window.recorderAPI.renameRecording(rec.filePath, nextName);
          if (res && res.ok) await populateLibrary();
          else if (res && res.error) alert(res.error);
        }
      } else if (act === 'copy') {
        await window.recorderAPI.copyFilePath(rec.filePath);
        setStatus(`Copied path: ${rec.filePath}`);
      } else if (act === 'folder') {
        await window.recorderAPI.showItemInFolder(rec.filePath);
      } else if (act === 'delete') {
        if (confirm(`Delete "${rec.name}" permanently?`)) {
          if (selectedRec && selectedRec.filePath === rec.filePath) {
            libraryPlayer.pause();
            libraryPlayer.removeAttribute('src');
            libraryPlayer.style.display = 'none';
            libraryPlayerEmpty.style.display = 'block';
            editorToolbar.classList.add('hidden');
            selectedRec = null;
          }
          await window.recorderAPI.deleteRecording(rec.filePath);
          await populateLibrary();
        }
      }
    });

    recordingsList.appendChild(item);
  }
}

async function selectLibraryRecording(rec, itemEl) {
  selectedRec = rec;
  recordingsList.querySelectorAll('.rec-item').forEach((el) => el.classList.remove('active'));
  if (itemEl) itemEl.classList.add('active');

  libraryPlayerEmpty.style.display = 'none';
  libraryPlayer.style.display = 'block';

  const encodedPath = rec.filePath
    .replace(/\\/g, '/')
    .split('/')
    .map((seg, idx) => (idx === 0 && seg.endsWith(':') ? seg : encodeURIComponent(seg)))
    .join('/');
  libraryPlayer.src = 'file:///' + encodedPath;
  libraryPlayer.play().catch(() => {});

  const isVideo = /\.(webm|mp4|mkv|mov)$/i.test(rec.name);
  editorToolbar.classList.toggle('hidden', !isVideo);
  libProgressBox.classList.add('hidden');
  resetAutoEditState();

  if (isVideo) {
    const meta = await window.recorderAPI.getVideoMeta(rec.filePath);
    const dur = meta && meta.durationSec > 0 ? meta.durationSec : 10;
    selectedRecMeta = {
      width: meta?.width || 1920,
      height: meta?.height || 1080
    };
    setupTrimSliders(dur);
  }
}

function updateVisualTimeline() {
  if (!trimTrackHighlight || !selectedRecDuration) return;
  const s = Number(rngTrimStart.value) || 0;
  const e = Number(rngTrimEnd.value) || selectedRecDuration;
  const leftPct = Math.max(0, Math.min(100, (s / selectedRecDuration) * 100));
  const widthPct = Math.max(0.5, Math.min(100 - leftPct, ((e - s) / selectedRecDuration) * 100));
  trimTrackHighlight.style.left = `${leftPct}%`;
  trimTrackHighlight.style.width = `${widthPct}%`;
  trimTrackHighlight.classList.toggle('cut-mode', trimModeSelect.value === 'cut-middle');

  if (trimDurationText) {
    const outDur = trimModeSelect.value === 'cut-middle'
      ? Math.max(0, selectedRecDuration - (e - s))
      : Math.max(0, e - s);
    trimDurationText.textContent = formatDuration(outDur * 1000);
  }
}

function setupTrimSliders(durationSec) {
  selectedRecDuration = Math.max(0.5, durationSec);
  rngTrimStart.max = selectedRecDuration.toFixed(1);
  rngTrimEnd.max = selectedRecDuration.toFixed(1);
  rngTrimStart.value = '0';
  rngTrimEnd.value = selectedRecDuration.toFixed(1);
  trimStartText.textContent = formatDuration(0);
  trimEndText.textContent = formatDuration(selectedRecDuration * 1000);
  updateVisualTimeline();
}

function bindTrimmerEvents() {
  libraryPlayer.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(libraryPlayer.duration) && libraryPlayer.duration > 0) {
      setupTrimSliders(libraryPlayer.duration);
    }
  });

  libraryPlayer.addEventListener('timeupdate', () => {
    if (trimPlayhead && selectedRecDuration) {
      const pct = Math.max(0, Math.min(100, ((libraryPlayer.currentTime || 0) / selectedRecDuration) * 100));
      trimPlayhead.style.left = `${pct}%`;
    }
    updateLiveCuePreview(libraryPlayer.currentTime || 0);
  });

  trimModeSelect.addEventListener('change', updateVisualTimeline);

  rngTrimStart.addEventListener('input', () => {
    let s = Number(rngTrimStart.value);
    const e = Number(rngTrimEnd.value);
    if (s >= e - 0.2) {
      s = Math.max(0, e - 0.2);
      rngTrimStart.value = s.toFixed(1);
    }
    trimStartText.textContent = formatDuration(s * 1000);
    updateVisualTimeline();
    if (Number.isFinite(libraryPlayer.duration)) libraryPlayer.currentTime = s;
  });

  rngTrimEnd.addEventListener('input', () => {
    const s = Number(rngTrimStart.value);
    let e = Number(rngTrimEnd.value);
    if (e <= s + 0.2) {
      e = Math.min(selectedRecDuration, s + 0.2);
      rngTrimEnd.value = e.toFixed(1);
    }
    trimEndText.textContent = formatDuration(e * 1000);
    updateVisualTimeline();
    if (Number.isFinite(libraryPlayer.duration)) libraryPlayer.currentTime = e;
  });

  document.getElementById('btnSetIn').addEventListener('click', () => {
    const cur = libraryPlayer.currentTime || 0;
    rngTrimStart.value = Math.min(cur, Number(rngTrimEnd.value) - 0.2).toFixed(1);
    trimStartText.textContent = formatDuration(Number(rngTrimStart.value) * 1000);
    updateVisualTimeline();
  });

  document.getElementById('btnSetOut').addEventListener('click', () => {
    const cur = libraryPlayer.currentTime || selectedRecDuration;
    rngTrimEnd.value = Math.max(cur, Number(rngTrimStart.value) + 0.2).toFixed(1);
    trimEndText.textContent = formatDuration(Number(rngTrimEnd.value) * 1000);
    updateVisualTimeline();
  });

  async function runExport(fn, successMsg) {
    if (!selectedRec) return;
    const btns = editorToolbar.querySelectorAll('.btn-export');
    btns.forEach((b) => { b.disabled = true; });
    libProgressBox.classList.remove('hidden');
    libProgressTask.textContent = 'Starting FFmpeg...';
    libProgressPct.textContent = '0%';
    libProgressFill.style.width = '5%';

    try {
      const res = await fn();
      libProgressFill.style.width = '100%';
      libProgressPct.textContent = '100%';
      libProgressTask.textContent = `✓ ${successMsg}`;
      setStatus(`${successMsg}: ${res.outputPath}`);
      await populateLibrary();
    } catch (err) {
      libProgressTask.textContent = `✗ Error: ${err.message}`;
      alert(`Export failed: ${err.message}`);
    } finally {
      btns.forEach((b) => { b.disabled = false; });
    }
  }

  document.getElementById('btnExportTrim').addEventListener('click', () =>
    runExport(
      () => window.recorderAPI.trimVideo({
        filePath: selectedRec.filePath,
        startSec: Number(rngTrimStart.value),
        endSec: Number(rngTrimEnd.value),
        mode: trimModeSelect.value
      }),
      'Trimmed MP4 saved'
    )
  );

  document.getElementById('btnExportMp4').addEventListener('click', () =>
    runExport(() => window.recorderAPI.convertMp4(selectedRec.filePath), 'Universal MP4 exported')
  );

  document.getElementById('btnExportGif').addEventListener('click', () =>
    runExport(
      () => window.recorderAPI.exportGif({
        filePath: selectedRec.filePath,
        startSec: Number(rngTrimStart.value),
        endSec: Number(rngTrimEnd.value)
      }),
      'HD GIF exported'
    )
  );

  document.getElementById('btnExportReels').addEventListener('click', () =>
    runExport(() => window.recorderAPI.exportVertical916(selectedRec.filePath), '9:16 Reels MP4 exported')
  );

  document.getElementById('btnExportAudio').addEventListener('click', () =>
    runExport(
      () => window.recorderAPI.extractAudio({ filePath: selectedRec.filePath, format: 'mp3' }),
      'MP3 Audio extracted'
    )
  );
}

// ================= AUTO-EDIT, AI VISUALS, CAPTIONS & SFX UI =================
function stopAudioPreview() {
  if (previewAudioEl) {
    try { previewAudioEl.pause(); previewAudioEl.currentTime = 0; } catch {}
    previewAudioEl = null;
  }
  bgmPreviewPlaying = false;
  if (btnPreviewBgm) btnPreviewBgm.textContent = 'Listen';
}

async function ensureSfxUrls() {
  if (!autoEditState.sfxUrls) {
    autoEditState.sfxUrls = await window.recorderAPI.getSfxPreviewUrls();
  }
  return autoEditState.sfxUrls;
}

async function playSfxSample(sfxKey) {
  if (!sfxKey || sfxKey === 'none') return;
  stopAudioPreview();
  try {
    const urls = await ensureSfxUrls();
    const url = urls[sfxKey];
    if (!url) return;
    previewAudioEl = new Audio(url);
    previewAudioEl.volume = 0.65;
    await previewAudioEl.play();
  } catch {}
}

function filePathToUrl(p) {
  return 'file:///' + p
    .replace(/\\/g, '/')
    .split('/')
    .map((seg, idx) => (idx === 0 && seg.endsWith(':') ? seg : encodeURIComponent(seg)))
    .join('/');
}

function resetAutoEditState() {
  stopAudioPreview();
  autoEditState.silenceAnalysis = null;
  autoEditState.cues = [];
  autoEditState.captions = [];
  autoEditState.selectedCueId = null;
  if (aeSilenceBadge) aeSilenceBadge.textContent = 'Not scanned';
  if (aeSilenceMapWrap) aeSilenceMapWrap.classList.add('hidden');
  if (aeSilenceMap) aeSilenceMap.innerHTML = '';
  if (aeCaptionsCount) aeCaptionsCount.textContent = '0 captions';
  if (aeAiStatus) aeAiStatus.textContent = 'Supports Hindi, Hinglish & English';
  if (libraryCuePreview) {
    const c2d = libraryCuePreview.getContext('2d');
    c2d.clearRect(0, 0, libraryCuePreview.width, libraryCuePreview.height);
    libraryCuePreview.classList.add('hidden');
  }
  if (libraryCaptionPreview) libraryCaptionPreview.classList.add('hidden');
  renderAutoCuesList();
}

function renderSilenceMap(analysis) {
  if (!aeSilenceMap || !aeSilenceMapWrap) return;
  if (!analysis || !analysis.durationSec || !analysis.cutRanges || analysis.cutRanges.length === 0) {
    aeSilenceMapWrap.classList.add('hidden');
    return;
  }
  aeSilenceMapWrap.classList.remove('hidden');
  aeSilenceMap.innerHTML = '';
  const dur = analysis.durationSec;
  analysis.cutRanges.forEach((gap) => {
    const seg = document.createElement('div');
    seg.className = 'ae-sil-cut';
    const leftPct = Math.max(0, Math.min(100, (gap.start / dur) * 100));
    const widthPct = Math.max(0.8, Math.min(100 - leftPct, ((gap.end - gap.start) / dur) * 100));
    seg.style.left = `${leftPct}%`;
    seg.style.width = `${widthPct}%`;
    seg.title = `Cut pause: ${gap.start.toFixed(1)}s – ${gap.end.toFixed(1)}s (${(gap.end - gap.start).toFixed(1)}s)`;
    seg.addEventListener('click', () => {
      if (Number.isFinite(libraryPlayer.duration)) {
        libraryPlayer.currentTime = Math.min(libraryPlayer.duration, gap.start);
      }
    });
    aeSilenceMap.appendChild(seg);
  });
}

function updateLiveCuePreview(curSec, forcedCue = null) {
  if (libraryCuePreview && window.VisualCardRenderer) {
    const activeCue = forcedCue || autoEditState.cues.find((c) => curSec >= c.startSec && curSec <= c.endSec);
    if (!activeCue) {
      libraryCuePreview.classList.add('hidden');
    } else {
      libraryCuePreview.classList.remove('hidden');
      window.VisualCardRenderer.drawCueOnCanvas(libraryCuePreview, activeCue, state.theme);
    }
  }

  if (libraryCaptionPreview) {
    const showCap = chkAeBurnCaptions && chkAeBurnCaptions.checked && autoEditState.captions.length > 0;
    const activeCap = showCap
      ? autoEditState.captions.find((c) => curSec >= c.startSec && curSec <= c.endSec)
      : null;
    if (activeCap) {
      libraryCaptionPreview.textContent = activeCap.text;
      libraryCaptionPreview.classList.remove('hidden');
    } else {
      libraryCaptionPreview.classList.add('hidden');
    }
  }
}

function renderAutoCuesList() {
  if (!autoCuesList) return;
  if (!autoEditState.cues.length) {
    autoCuesList.innerHTML =
      '<div class="tiny-muted">No visual cards yet. Click "Analyze Audio with AI" to auto-detect examples &amp; captions, or "+ Add Card at Playhead" to build one offline.</div>';
    return;
  }

  autoCuesList.innerHTML = '';
  autoEditState.cues.forEach((cue) => {
    const row = document.createElement('div');
    row.className = 'ae-cue-item' + (autoEditState.selectedCueId === cue.id ? ' selected' : '');
    const itemsStr = (cue.items || []).join(', ');
    row.innerHTML = `
      <div class="ae-cue-top">
        <button class="btn-mini icon-only accent" data-act="seek" title="Seek video & preview card">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>
        </button>
        <div class="ae-time-pair" title="Start & End seconds">
          <input type="number" step="0.5" min="0" class="ae-time-input" data-field="startSec" value="${cue.startSec}" />
          <span class="ae-time-sep">–</span>
          <input type="number" step="0.5" min="0.5" class="ae-time-input" data-field="endSec" value="${cue.endSec}" />
          <span class="ae-time-sep">s</span>
        </div>
        <select class="mini-select" data-field="type">
          <option value="flow" ${cue.type === 'flow' ? 'selected' : ''}>Flow</option>
          <option value="compare" ${cue.type === 'compare' ? 'selected' : ''}>Compare</option>
          <option value="steps" ${cue.type === 'steps' ? 'selected' : ''}>Steps</option>
          <option value="callout" ${cue.type === 'callout' ? 'selected' : ''}>Callout</option>
          <option value="quote" ${cue.type === 'quote' ? 'selected' : ''}>Concept</option>
        </select>
        <select class="mini-select" data-field="position">
          <option value="top-right" ${cue.position === 'top-right' ? 'selected' : ''}>Top Right</option>
          <option value="top-left" ${cue.position === 'top-left' ? 'selected' : ''}>Top Left</option>
          <option value="bottom-right" ${cue.position === 'bottom-right' ? 'selected' : ''}>Bottom Right</option>
          <option value="center-top" ${cue.position === 'center-top' ? 'selected' : ''}>Center Top</option>
        </select>
        <select class="mini-select" data-field="sfx">
          <option value="whoosh" ${cue.sfx === 'whoosh' ? 'selected' : ''}>Whoosh</option>
          <option value="pop" ${cue.sfx === 'pop' ? 'selected' : ''}>Pop</option>
          <option value="ding" ${cue.sfx === 'ding' ? 'selected' : ''}>Ding</option>
          <option value="click" ${cue.sfx === 'click' ? 'selected' : ''}>Click</option>
          <option value="none" ${cue.sfx === 'none' ? 'selected' : ''}>No SFX</option>
        </select>
        <button class="btn-mini icon-only" data-act="audition" title="Preview SFX sound">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
        </button>
        <button class="btn-mini danger-mini" data-act="remove" style="margin-left:auto;" title="Remove card">Remove</button>
      </div>
      <div class="ae-cue-inputs-3">
        <input class="text-input" data-field="title" value="${escapeHtml(cue.title)}" placeholder="Card Title" />
        <input class="text-input" data-field="subtitle" value="${escapeHtml(cue.subtitle || '')}" placeholder="Subtitle (optional)" />
        <input class="text-input" data-field="items" value="${escapeHtml(itemsStr)}" placeholder="Nodes / Points (comma separated)" />
      </div>
    `;

    const focusCue = () => {
      autoEditState.selectedCueId = cue.id;
      autoCuesList.querySelectorAll('.ae-cue-item').forEach((el) => el.classList.remove('selected'));
      row.classList.add('selected');
      updateLiveCuePreview(cue.startSec, cue);
    };

    row.querySelector('[data-act="seek"]').addEventListener('click', () => {
      if (Number.isFinite(libraryPlayer.duration)) {
        libraryPlayer.currentTime = Math.min(libraryPlayer.duration, cue.startSec);
      }
      focusCue();
    });

    row.querySelector('[data-act="audition"]').addEventListener('click', () => {
      playSfxSample(cue.sfx);
    });

    row.querySelector('[data-act="remove"]').addEventListener('click', () => {
      autoEditState.cues = autoEditState.cues.filter((c) => c.id !== cue.id);
      if (autoEditState.selectedCueId === cue.id) {
        autoEditState.selectedCueId = null;
        updateLiveCuePreview(libraryPlayer.currentTime || 0);
      }
      renderAutoCuesList();
    });

    row.querySelectorAll('[data-field]').forEach((input) => {
      const syncField = () => {
        const f = input.dataset.field;
        if (f === 'items') {
          cue.items = input.value.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5);
        } else if (f === 'startSec' || f === 'endSec') {
          const val = Math.max(0, Number(input.value) || 0);
          cue[f] = Number(val.toFixed(1));
          if (cue.endSec <= cue.startSec + 0.5) cue.endSec = Number((cue.startSec + 1.5).toFixed(1));
        } else {
          cue[f] = input.value;
        }
        focusCue();
      };
      input.addEventListener('input', syncField);
      input.addEventListener('change', syncField);
    });

    autoCuesList.appendChild(row);
  });
}

function bindAutoEditEvents() {
  if (!editorModeTabs) return;

  editorModeTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-editor-mode]');
    if (!btn) return;
    const mode = btn.dataset.editorMode;
    editorModeTabs.querySelectorAll('.editor-mode-btn').forEach((b) => b.classList.toggle('active', b === btn));
    editorToolbar.querySelectorAll('.editor-mode-pane').forEach((p) => {
      p.classList.toggle('active', p.dataset.editorPane === mode);
    });
  });

  // Silence parameter sliders
  rngAeNoise.addEventListener('input', () => {
    aeNoiseVal.textContent = `${rngAeNoise.value} dB`;
    autoEditState.silenceAnalysis = null;
  });
  rngAeMinSil.addEventListener('input', () => {
    aeMinSilVal.textContent = `${(Number(rngAeMinSil.value) / 10).toFixed(1)}s`;
    autoEditState.silenceAnalysis = null;
  });
  rngAePad.addEventListener('input', () => {
    aePadVal.textContent = `${(Number(rngAePad.value) / 100).toFixed(2)}s`;
    autoEditState.silenceAnalysis = null;
  });

  // Save Gemini API Key locally
  txtGeminiKey.addEventListener('change', () => {
    window.recorderAPI.saveSettings({ geminiApiKey: txtGeminiKey.value.trim() });
  });

  // Scan Silence (100% Offline via FFmpeg)
  btnScanSilence.addEventListener('click', async () => {
    if (!selectedRec) return;
    btnScanSilence.disabled = true;
    aeSilenceBadge.textContent = 'Scanning...';
    try {
      const res = await window.recorderAPI.analyzeSilence({
        filePath: selectedRec.filePath,
        noiseDb: Number(rngAeNoise.value),
        minSilenceSec: Number(rngAeMinSil.value) / 10,
        padSec: Number(rngAePad.value) / 100
      });
      autoEditState.silenceAnalysis = res;
      if (!res.hasAudio) {
        aeSilenceBadge.textContent = 'No audio track';
      } else if (res.removedSec < 0.25) {
        aeSilenceBadge.textContent = 'Audio already tight (0s cut)';
      } else {
        aeSilenceBadge.textContent = `${res.silenceCount} gaps · ${res.removedSec.toFixed(1)}s saved`;
      }
      renderSilenceMap(res);
    } catch (err) {
      aeSilenceBadge.textContent = 'Scan failed';
      alert(`Silence scan error: ${err.message}`);
    } finally {
      btnScanSilence.disabled = false;
    }
  });

  // AI Example Detection via Gemini Audio
  btnAiAnalyze.addEventListener('click', async () => {
    if (!selectedRec) return;
    const key = txtGeminiKey.value.trim();
    if (!key) {
      alert('Paste your free Gemini API key (from aistudio.google.com) to auto-detect spoken examples, or click "+ Add Card at Playhead" to add cards manually offline.');
      txtGeminiKey.focus();
      return;
    }
    window.recorderAPI.saveSettings({ geminiApiKey: key });
    btnAiAnalyze.disabled = true;
    aeAiStatus.textContent = 'Listening to audio & detecting examples...';
    try {
      const res = await window.recorderAPI.aiAnalyzeVisuals({
        filePath: selectedRec.filePath,
        apiKey: key
      });
      autoEditState.cues = res.cues || [];
      autoEditState.captions = res.captions || [];
      if (aeCaptionsCount) aeCaptionsCount.textContent = `${autoEditState.captions.length} captions`;
      renderAutoCuesList();
      if (autoEditState.cues.length > 0 || autoEditState.captions.length > 0) {
        aeAiStatus.textContent = `${autoEditState.cues.length} cards · ${autoEditState.captions.length} captions${res.summary ? ` · ${res.summary}` : ''}`;
        if (autoEditState.cues.length > 0) {
          autoEditState.selectedCueId = autoEditState.cues[0].id;
          updateLiveCuePreview(autoEditState.cues[0].startSec, autoEditState.cues[0]);
        }
      } else {
        aeAiStatus.textContent = 'No clear example moments found — you can add cards manually.';
      }
    } catch (err) {
      aeAiStatus.textContent = 'AI analysis failed';
      alert(`AI Director error: ${err.message}`);
    } finally {
      btnAiAnalyze.disabled = false;
    }
  });

  // Add Manual Card at current playhead (100% Offline)
  btnAddManualCue.addEventListener('click', () => {
    const startSec = Number((libraryPlayer.currentTime || 0).toFixed(1));
    const endSec = Number(Math.min(selectedRecDuration || startSec + 5, startSec + 5).toFixed(1));
    const cue = {
      id: `cue_${Date.now()}`,
      startSec,
      endSec: Math.max(startSec + 1.5, endSec),
      type: 'flow',
      position: 'top-right',
      title: 'Example Flow',
      subtitle: 'Visual breakdown',
      items: ['Input', 'Process', 'Output'],
      sfx: 'whoosh'
    };
    autoEditState.cues.push(cue);
    autoEditState.cues.sort((a, b) => a.startSec - b.startSec);
    autoEditState.selectedCueId = cue.id;
    renderAutoCuesList();
    updateLiveCuePreview(startSec, cue);
  });

  chkAeBurnCaptions.addEventListener('change', () => {
    updateLiveCuePreview(libraryPlayer.currentTime || 0);
  });

  // BGM controls
  aeBgmSelect.addEventListener('change', () => {
    stopAudioPreview();
    const val = aeBgmSelect.value;
    const isCustom = val === 'custom';
    btnPickBgm.classList.toggle('hidden', !isCustom);
    btnPreviewBgm.classList.toggle('hidden', val === 'none');
    aeBgmFileName.classList.toggle('hidden', !isCustom || !autoEditState.bgmCustomName);
  });

  btnPreviewBgm.addEventListener('click', async () => {
    if (bgmPreviewPlaying) {
      stopAudioPreview();
      return;
    }
    const mode = aeBgmSelect.value;
    let url = '';
    if (mode === 'ambient') {
      const urls = await ensureSfxUrls();
      url = urls.ambient;
    } else if (mode === 'custom' && autoEditState.bgmCustomPath) {
      url = filePathToUrl(autoEditState.bgmCustomPath);
    }
    if (!url) return;
    stopAudioPreview();
    previewAudioEl = new Audio(url);
    previewAudioEl.loop = true;
    previewAudioEl.volume = Math.max(0.05, Math.min(0.8, Number(rngAeBgmVol.value) / 100));
    previewAudioEl.play().then(() => {
      bgmPreviewPlaying = true;
      btnPreviewBgm.textContent = 'Stop';
    }).catch(() => {});
  });

  btnPickBgm.addEventListener('click', async () => {
    const picked = await window.recorderAPI.chooseAudioFile();
    if (picked && picked.filePath) {
      autoEditState.bgmCustomPath = picked.filePath;
      autoEditState.bgmCustomName = picked.name;
      aeBgmFileName.textContent = picked.name;
      aeBgmFileName.classList.remove('hidden');
    }
  });

  rngAeBgmVol.addEventListener('input', () => {
    aeBgmVolVal.textContent = `${rngAeBgmVol.value}%`;
    if (bgmPreviewPlaying && previewAudioEl) {
      previewAudioEl.volume = Math.max(0.05, Math.min(0.8, Number(rngAeBgmVol.value) / 100));
    }
  });

  // Render Final Auto-Edited MP4
  btnRenderAutoEdit.addEventListener('click', async () => {
    if (!selectedRec) return;
    stopAudioPreview();
    const removeSilence = chkAeSilence.checked;
    const bgmMode = aeBgmSelect.value;
    const burnCaptions = chkAeBurnCaptions.checked && autoEditState.captions.length > 0;
    const exportSrt = chkAeExportSrt.checked && autoEditState.captions.length > 0;
    if (bgmMode === 'custom' && !autoEditState.bgmCustomPath) {
      alert('Please choose a custom MP3/WAV background music file first.');
      return;
    }
    if (!removeSilence && autoEditState.cues.length === 0 && bgmMode === 'none' && !burnCaptions && !exportSrt) {
      alert('Enable Remove Silence, add at least one Visual Card / Captions, or select Background Music before rendering.');
      return;
    }

    btnRenderAutoEdit.disabled = true;
    libProgressBox.classList.remove('hidden');
    libProgressTask.textContent = 'Preparing animated cards, captions & audio mix...';
    libProgressPct.textContent = '5%';
    libProgressFill.style.width = '5%';

    try {
      // Pre-render transparent PNG overlays at video resolution
      const overlays = autoEditState.cues.map((cue) => ({
        startSec: cue.startSec,
        endSec: cue.endSec,
        sfx: cue.sfx || 'none',
        pngDataUrl: window.VisualCardRenderer.renderCueToDataUrl(
          cue,
          state.theme,
          selectedRecMeta.width || 1920,
          selectedRecMeta.height || 1080
        )
      }));

      const res = await window.recorderAPI.renderAutoEdit({
        filePath: selectedRec.filePath,
        options: {
          removeSilence,
          keepSegments: autoEditState.silenceAnalysis?.keepSegments || null,
          noiseDb: Number(rngAeNoise.value),
          minSilenceSec: Number(rngAeMinSil.value) / 10,
          padSec: Number(rngAePad.value) / 100,
          overlays,
          captions: autoEditState.captions,
          burnCaptions,
          exportSrt,
          theme: state.theme,
          sfxEnabled: chkAeSfx.checked,
          sfxVolume: 0.45,
          bgmMode,
          bgmCustomPath: autoEditState.bgmCustomPath,
          bgmVolume: Number(rngAeBgmVol.value) / 100,
          autoDuck: chkAeAutoDuck.checked
        }
      });

      libProgressFill.style.width = '100%';
      libProgressPct.textContent = '100%';
      const srtNote = res.srtPath ? ' + .SRT saved' : '';
      libProgressTask.textContent = `Auto-Edited MP4${srtNote}!`;
      setStatus(`Auto-Edited MP4 saved${srtNote}: ${res.outputPath}`);
      await populateLibrary();
    } catch (err) {
      libProgressTask.textContent = `Error: ${err.message}`;
      alert(`Auto-Edit render failed: ${err.message}`);
    } finally {
      btnRenderAutoEdit.disabled = false;
    }
  });
}

// ================= HELPERS =================
function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function formatBytes(bytes) {
  if (!bytes) return '0.0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  return `${mb.toFixed(1)} MB`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

init();
