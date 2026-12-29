const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  clipboard,
  desktopCapturer,
  dialog,
  globalShortcut,
  ipcMain,
  nativeImage,
  screen,
  session,
  shell
} = require('electron');
const fs = require('fs');
const path = require('path');
const ffmpegService = require('./src/ffmpeg-service');
const aiDirector = require('./src/ai-director');
const { ensureSfxAssets } = require('./src/sfx-generator');

let mainWindow = null;
let bubbleWindow = null;
let controlsWindow = null;
let regionWindow = null;
let annotateWindow = null;
let teleprompterWindow = null;
let tray = null;

let activeWriteStream = null;
let activeRecordingPath = null;
let isQuitting = false;
let cursorPollTimer = null;

let captureConfig = {
  sourceId: null,
  systemAudio: true
};

let bubbleOptions = {
  shape: 'circle',
  mirror: true,
  zoom: 1.0,
  borderColor: '#ff5500',
  borderWidth: 4,
  hideFromCapture: true
};

const THEME_META = {
  obsidian: { bg: '#111110', accent: '#ff5500', surface: '#181816' },
  paper: { bg: '#f3f0e8', accent: '#146c43', surface: '#fbf9f5' },
  brass: { bg: '#0d1210', accent: '#e2be78', surface: '#131a17' },
  lime: { bg: '#121214', accent: '#c9f658', surface: '#19191c' }
};

function getActiveTheme() {
  const cfg = loadConfig();
  return THEME_META[cfg.theme] ? cfg.theme : 'obsidian';
}

function broadcastTheme(theme) {
  const safeTheme = THEME_META[theme] ? theme : 'obsidian';
  const meta = THEME_META[safeTheme];
  if (mainWindow && !mainWindow.isDestroyed()) {
    try { mainWindow.setBackgroundColor(meta.bg); } catch {}
  }
  [mainWindow, bubbleWindow, controlsWindow, regionWindow, annotateWindow, teleprompterWindow].forEach((w) => {
    if (w && !w.isDestroyed()) {
      w.webContents.send('theme-changed', safeTheme);
    }
  });
  if (tray) {
    try { tray.setImage(createTrayIcon(safeTheme)); } catch {}
  }
}

function attachThemeOnLoad(win) {
  if (!win || win.isDestroyed()) return;
  win.webContents.on('did-finish-load', () => {
    if (!win.isDestroyed()) {
      win.webContents.send('theme-changed', getActiveTheme());
    }
  });
}

const DEFAULT_HOTKEYS = {
  record: 'CommandOrControl+Shift+R',
  pause: 'CommandOrControl+Shift+P',
  bubble: 'CommandOrControl+Shift+B',
  mic: 'CommandOrControl+Shift+M',
  zoom: 'CommandOrControl+Shift+Z',
  annotate: 'CommandOrControl+Shift+D',
  chapter: 'CommandOrControl+Shift+K',
  screenshot: 'CommandOrControl+Shift+S'
};

// ================= CONFIG & PERSISTENCE =================
function getConfigPath() {
  return path.join(app.getPath('userData'), 'snaprec-config.json');
}

function getThumbCacheDir() {
  return path.join(app.getPath('userData'), 'thumb-cache');
}

function getAutoEditCacheDir() {
  return path.join(app.getPath('userData'), 'auto-edit-cache');
}

function getDefaultSaveDir() {
  return path.join(app.getPath('videos'), 'SnapRec');
}

function loadConfig() {
  try {
    const raw = fs.readFileSync(getConfigPath(), 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      saveDir: getDefaultSaveDir(),
      hotkeys: { ...DEFAULT_HOTKEYS, ...(parsed.hotkeys || {}) },
      ...parsed
    };
  } catch {
    return {
      saveDir: getDefaultSaveDir(),
      hotkeys: { ...DEFAULT_HOTKEYS }
    };
  }
}

function saveConfig(partial) {
  try {
    const current = loadConfig();
    const merged = {
      ...current,
      ...partial,
      hotkeys: {
        ...DEFAULT_HOTKEYS,
        ...(current.hotkeys || {}),
        ...(partial.hotkeys || {})
      }
    };
    fs.writeFileSync(getConfigPath(), JSON.stringify(merged, null, 2), 'utf-8');
    return merged;
  } catch (err) {
    console.error('Failed to save config:', err);
    return loadConfig();
  }
}

function ensureSaveDir() {
  const cfg = loadConfig();
  const dir = cfg.saveDir || getDefaultSaveDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

// ================= TRAY ICON =================
function createTrayIcon(themeName) {
  const meta = THEME_META[themeName] || THEME_META[getActiveTheme()] || THEME_META.obsidian;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <rect width="32" height="32" rx="8" fill="#181816"/>
    <rect x="2" y="2" width="28" height="28" rx="6.5" fill="none" stroke="${meta.accent}" stroke-width="2.5"/>
    <circle cx="16" cy="16" r="6" fill="#ef3e36"/>
    <circle cx="24" cy="8" r="2.2" fill="${meta.accent}"/>
  </svg>`;
  const img = nativeImage.createFromDataURL(
    `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
  );
  return img.resize({ width: 18, height: 18 });
}

function createTray() {
  if (tray) return;
  try {
    tray = new Tray(createTrayIcon());
    tray.setToolTip('SnapRec Studio Pro');
    const menu = Menu.buildFromTemplate([
      {
        label: 'Open SnapRec Studio',
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.show();
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
          }
        }
      },
      { type: 'separator' },
      {
        label: 'Start / Stop Recording',
        click: () => sendShortcutToMain('toggle-record')
      },
      {
        label: 'Pause / Resume',
        click: () => sendShortcutToMain('toggle-pause')
      },
      {
        label: 'Toggle Floating Webcam Bubble',
        click: () => toggleBubbleWindow()
      },
      {
        label: 'Toggle Live Drawing Annotations',
        click: () => toggleAnnotateWindow()
      },
      {
        label: 'Toggle Hidden Teleprompter',
        click: () => toggleTeleprompterWindow()
      },
      { type: 'separator' },
      {
        label: 'Open Recordings Folder',
        click: () => shell.openPath(ensureSaveDir())
      },
      {
        label: 'Quit SnapRec Studio',
        click: () => {
          isQuitting = true;
          app.quit();
        }
      }
    ]);
    tray.setContextMenu(menu);
    tray.on('double-click', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.show();
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
      }
    });
  } catch (err) {
    console.warn('Tray creation skipped:', err.message);
  }
}

// ================= WINDOWS =================
function createMainWindow() {
  const activeTheme = getActiveTheme();
  const meta = THEME_META[activeTheme];
  mainWindow = new BrowserWindow({
    width: 1340,
    height: 860,
    minWidth: 1040,
    minHeight: 700,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    backgroundColor: meta.bg,
    title: 'SnapRec Studio',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
  attachThemeOnLoad(mainWindow);

  mainWindow.on('close', (e) => {
    const cfg = loadConfig();
    if (!isQuitting && cfg.minimizeToTray && tray) {
      e.preventDefault();
      mainWindow.hide();
      return;
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    stopCursorTracking();
    [bubbleWindow, controlsWindow, regionWindow, annotateWindow, teleprompterWindow].forEach((w) => {
      if (w && !w.isDestroyed()) w.close();
    });
  });
}

function emitBubbleNormalizedBounds() {
  if (!bubbleWindow || bubbleWindow.isDestroyed() || !mainWindow || mainWindow.isDestroyed()) return;
  const bounds = bubbleWindow.getBounds();
  const display = screen.getDisplayMatching(bounds);
  const { x: dx, y: dy, width: dw, height: dh } = display.bounds;

  const normX = Math.max(0, Math.min(1, (bounds.x - dx) / dw));
  const normY = Math.max(0, Math.min(1, (bounds.y - dy) / dh));
  const normW = Math.max(0.05, Math.min(0.6, bounds.width / dw));
  const normH = Math.max(0.05, Math.min(0.6, bounds.height / dh));

  mainWindow.webContents.send('bubble-bounds-changed', { normX, normY, normW, normH });
}

function createBubbleWindow() {
  if (bubbleWindow && !bubbleWindow.isDestroyed()) {
    bubbleWindow.show();
    return;
  }

  const primary = screen.getPrimaryDisplay();
  const workArea = primary.workArea;
  const size = 230;

  bubbleWindow = new BrowserWindow({
    width: size,
    height: size,
    x: workArea.x + 28,
    y: workArea.y + workArea.height - size - 28,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });

  bubbleWindow.setAlwaysOnTop(true, 'screen-saver');
  bubbleWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  bubbleWindow.setContentProtection(Boolean(bubbleOptions.hideFromCapture));
  bubbleWindow.loadFile(path.join(__dirname, 'src', 'bubble.html'));
  attachThemeOnLoad(bubbleWindow);

  bubbleWindow.on('moved', emitBubbleNormalizedBounds);
  bubbleWindow.on('resized', emitBubbleNormalizedBounds);

  bubbleWindow.on('closed', () => {
    bubbleWindow = null;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('bubble-state-changed', false);
    }
  });

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('bubble-state-changed', true);
  }
}

function toggleBubbleWindow(forceState) {
  const isOpen = Boolean(bubbleWindow && !bubbleWindow.isDestroyed());
  const next = typeof forceState === 'boolean' ? forceState : !isOpen;
  if (next) {
    createBubbleWindow();
    return true;
  } else {
    if (bubbleWindow && !bubbleWindow.isDestroyed()) bubbleWindow.close();
    return false;
  }
}

function createControlsWindow() {
  if (controlsWindow && !controlsWindow.isDestroyed()) {
    controlsWindow.show();
    return;
  }

  const primary = screen.getPrimaryDisplay();
  const workArea = primary.workArea;
  const width = 560;
  const height = 58;

  controlsWindow = new BrowserWindow({
    width,
    height,
    x: Math.round(workArea.x + (workArea.width - width) / 2),
    y: workArea.y + workArea.height - height - 16,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  controlsWindow.setAlwaysOnTop(true, 'screen-saver');
  controlsWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  controlsWindow.setContentProtection(true);
  controlsWindow.loadFile(path.join(__dirname, 'src', 'controls.html'));
  attachThemeOnLoad(controlsWindow);

  controlsWindow.on('closed', () => {
    controlsWindow = null;
  });
}

function openRegionPickerWindow() {
  if (regionWindow && !regionWindow.isDestroyed()) {
    regionWindow.focus();
    return;
  }
  const primary = screen.getPrimaryDisplay();
  const { x, y, width, height } = primary.bounds;

  regionWindow = new BrowserWindow({
    x,
    y,
    width,
    height,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    fullscreenable: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  regionWindow.setAlwaysOnTop(true, 'screen-saver');
  regionWindow.setContentProtection(true);
  regionWindow.loadFile(path.join(__dirname, 'src', 'region.html'));
  attachThemeOnLoad(regionWindow);

  regionWindow.on('closed', () => {
    regionWindow = null;
  });
}

function toggleAnnotateWindow(forceState) {
  const isOpen = Boolean(annotateWindow && !annotateWindow.isDestroyed());
  const next = typeof forceState === 'boolean' ? forceState : !isOpen;
  if (!next) {
    if (annotateWindow && !annotateWindow.isDestroyed()) annotateWindow.close();
    return false;
  }
  if (isOpen) {
    annotateWindow.focus();
    return true;
  }

  const primary = screen.getPrimaryDisplay();
  const { x, y, width, height } = primary.bounds;

  annotateWindow = new BrowserWindow({
    x,
    y,
    width,
    height,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  annotateWindow.setAlwaysOnTop(true, 'screen-saver');
  // Intentionally NOT content-protected so drawings are captured in the screen recording!
  annotateWindow.setContentProtection(false);
  annotateWindow.loadFile(path.join(__dirname, 'src', 'annotate.html'));
  attachThemeOnLoad(annotateWindow);

  annotateWindow.on('closed', () => {
    annotateWindow = null;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('annotate-state-changed', false);
    }
  });

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('annotate-state-changed', true);
  }
  return true;
}

function toggleTeleprompterWindow(forceState) {
  const isOpen = Boolean(teleprompterWindow && !teleprompterWindow.isDestroyed());
  const next = typeof forceState === 'boolean' ? forceState : !isOpen;
  if (!next) {
    if (teleprompterWindow && !teleprompterWindow.isDestroyed()) teleprompterWindow.close();
    return false;
  }
  if (isOpen) {
    teleprompterWindow.focus();
    return true;
  }

  const primary = screen.getPrimaryDisplay();
  const workArea = primary.workArea;
  const width = 620;
  const height = 220;

  teleprompterWindow = new BrowserWindow({
    width,
    height,
    x: Math.round(workArea.x + (workArea.width - width) / 2),
    y: workArea.y + 12,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: true,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  teleprompterWindow.setAlwaysOnTop(true, 'screen-saver');
  teleprompterWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  // Always hidden from screen recording!
  teleprompterWindow.setContentProtection(true);
  teleprompterWindow.loadFile(path.join(__dirname, 'src', 'teleprompter.html'));
  attachThemeOnLoad(teleprompterWindow);

  teleprompterWindow.on('closed', () => {
    teleprompterWindow = null;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('teleprompter-state-changed', false);
    }
  });

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('teleprompter-state-changed', true);
  }
  return true;
}

// ================= CURSOR TRACKING (FOR SMOOTH ZOOM & SPOTLIGHT) =================
function startCursorTracking() {
  if (cursorPollTimer) return;
  cursorPollTimer = setInterval(() => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const pt = screen.getCursorScreenPoint();
    const display = screen.getDisplayNearestPoint(pt);
    const { x, y, width, height } = display.bounds;
    const normX = Math.max(0, Math.min(1, (pt.x - x) / width));
    const normY = Math.max(0, Math.min(1, (pt.y - y) / height));
    mainWindow.webContents.send('cursor-position', { normX, normY });
  }, 16); // ~60Hz
}

function stopCursorTracking() {
  if (cursorPollTimer) {
    clearInterval(cursorPollTimer);
    cursorPollTimer = null;
  }
}

// ================= GLOBAL SHORTCUTS =================
function sendShortcutToMain(action, label) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('shortcut-action', { action, label });
  }
}

function registerShortcuts() {
  globalShortcut.unregisterAll();
  const cfg = loadConfig();
  const hk = { ...DEFAULT_HOTKEYS, ...(cfg.hotkeys || {}) };

  const tryReg = (accel, fn) => {
    if (!accel || typeof accel !== 'string') return;
    try {
      globalShortcut.register(accel, fn);
    } catch (err) {
      console.warn(`Could not register shortcut "${accel}":`, err.message);
    }
  };

  tryReg(hk.record, () => sendShortcutToMain('toggle-record', hk.record));
  tryReg(hk.pause, () => sendShortcutToMain('toggle-pause', hk.pause));
  tryReg(hk.bubble, () => toggleBubbleWindow());
  tryReg(hk.mic, () => sendShortcutToMain('toggle-mic', hk.mic));
  tryReg(hk.zoom, () => sendShortcutToMain('toggle-zoom', hk.zoom));
  tryReg(hk.annotate, () => toggleAnnotateWindow());
  tryReg(hk.chapter, () => sendShortcutToMain('add-chapter', hk.chapter));
  tryReg(hk.screenshot, () => sendShortcutToMain('take-screenshot', hk.screenshot));

  // Live Layout Switchers (Alt+1 .. Alt+5)
  const layouts = ['pip-circle', 'pip-rect', 'split', 'screen-only', 'camera-only'];
  layouts.forEach((lay, idx) => {
    tryReg(`Alt+${idx + 1}`, () => sendShortcutToMain(`layout:${lay}`, `Alt+${idx + 1}`));
  });
}

// ================= APP LIFECYCLE =================
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    if (['media', 'display-capture', 'audioCapture'].includes(permission)) {
      callback(true);
    } else {
      callback(false);
    }
  });

  session.defaultSession.setDisplayMediaRequestHandler(
    async (_request, callback) => {
      try {
        const sources = await desktopCapturer.getSources({
          types: ['screen', 'window'],
          thumbnailSize: { width: 1, height: 1 }
        });
        let selected = sources.find((s) => s.id === captureConfig.sourceId);
        if (!selected) {
          selected = sources.find((s) => s.id.startsWith('screen:')) || sources[0];
        }
        if (!selected) {
          callback({});
          return;
        }
        const response = { video: selected };
        if (captureConfig.systemAudio && process.platform === 'win32') {
          response.audio = 'loopback';
        }
        callback(response);
      } catch (err) {
        console.error('DisplayMediaRequestHandler failed:', err);
        callback({});
      }
    },
    { useSystemPicker: false }
  );

  createMainWindow();
  createTray();
  registerShortcuts();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  stopCursorTracking();
  if (activeWriteStream) {
    try { activeWriteStream.end(); } catch {}
    activeWriteStream = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// ================= IPC HANDLERS =================
ipcMain.handle('get-sources', async () => {
  const sources = await desktopCapturer.getSources({
    types: ['screen', 'window'],
    thumbnailSize: { width: 320, height: 180 },
    fetchWindowIcons: false
  });

  const skipNames = new Set([
    'SnapRec Floating Bubble',
    'SnapRec Controls',
    'SnapRec Region Selector',
    'SnapRec Teleprompter'
  ]);

  return sources
    .filter((s) => !skipNames.has(s.name))
    .map((s) => ({
      id: s.id,
      name: s.name,
      isScreen: s.id.startsWith('screen:'),
      thumbnail: s.thumbnail.toDataURL()
    }));
});

ipcMain.handle('set-capture-source', (_event, { sourceId, systemAudio }) => {
  captureConfig = { sourceId, systemAudio: Boolean(systemAudio) };
  return true;
});

// Settings Persistence & Hotkeys
ipcMain.handle('load-settings', () => loadConfig());

ipcMain.handle('get-theme', () => getActiveTheme());
ipcMain.on('set-theme', (_event, theme) => {
  const safeTheme = THEME_META[theme] ? theme : 'obsidian';
  saveConfig({ theme: safeTheme });
  broadcastTheme(safeTheme);
});

ipcMain.handle('save-settings', (_event, partial) => {
  const updated = saveConfig(partial || {});
  if (partial && partial.hotkeys) {
    registerShortcuts();
  }
  return updated;
});

ipcMain.handle('get-disk-space', () => {
  try {
    const dir = ensureSaveDir();
    if (typeof fs.statfsSync === 'function') {
      const stat = fs.statfsSync(dir);
      const freeBytes = stat.bavail * stat.bsize;
      return { freeBytes, freeGB: Number((freeBytes / (1024 ** 3)).toFixed(2)) };
    }
  } catch {}
  return { freeBytes: null, freeGB: null };
});

// Direct-to-disk recording file stream (crash-safe tracking)
ipcMain.handle('start-recording-file', (_event, { extension }) => {
  const dir = ensureSaveDir();
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(
    now.getHours()
  )}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  const safeExt = extension === 'mp4' ? 'mp4' : 'webm';
  const filePath = path.join(dir, `SnapRec_${stamp}.${safeExt}`);

  if (activeWriteStream) {
    try { activeWriteStream.end(); } catch {}
  }

  activeRecordingPath = filePath;
  activeWriteStream = fs.createWriteStream(filePath);
  saveConfig({ incompleteRecordingPath: filePath });
  return { filePath };
});

ipcMain.handle('write-recording-chunk', (_event, uint8Array) => {
  return new Promise((resolve, reject) => {
    if (!activeWriteStream) {
      resolve(false);
      return;
    }
    const buffer = Buffer.from(uint8Array);
    const ok = activeWriteStream.write(buffer, (err) => {
      if (err) reject(err);
    });
    if (ok) resolve(true);
    else activeWriteStream.once('drain', () => resolve(true));
  });
});

ipcMain.handle('finish-recording-file', (_event, { autoRemux = true, autoMp4 = false, chapters = [] } = {}) => {
  return new Promise((resolve) => {
    const filePath = activeRecordingPath;
    if (!activeWriteStream) {
      resolve({ filePath: null, size: 0 });
      return;
    }
    const stream = activeWriteStream;
    activeWriteStream = null;
    activeRecordingPath = null;

    stream.end(async () => {
      saveConfig({ incompleteRecordingPath: null });
      let finalPath = filePath;

      try {
        if (filePath && fs.existsSync(filePath)) {
          // 1. Save YouTube chapters if any
          if (chapters && chapters.length > 0) {
            ffmpegService.saveChaptersFile(filePath, chapters);
          }

          // 2. Fix WebM seekability or auto-convert to Universal MP4
          if (autoMp4 && !filePath.toLowerCase().endsWith('.mp4')) {
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.send('ffmpeg-progress', { task: 'Converting to Universal MP4...', pct: 5 });
            }
            const res = await ffmpegService.convertToUniversalMp4(filePath, (pct) => {
              if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.webContents.send('ffmpeg-progress', { task: 'Converting to Universal MP4...', pct });
              }
            });
            finalPath = res.outputPath;
            // Remove raw webm if converted successfully
            try { fs.unlinkSync(filePath); } catch {}
            if (chapters && chapters.length > 0) {
              ffmpegService.saveChaptersFile(finalPath, chapters);
            }
          } else if (autoRemux && filePath.toLowerCase().endsWith('.webm')) {
            await ffmpegService.fixWebmSeekability(filePath);
          }
        }
      } catch (err) {
        console.error('Post-recording FFmpeg step warning:', err.message);
      }

      let size = 0;
      try {
        if (finalPath && fs.existsSync(finalPath)) {
          size = fs.statSync(finalPath).size;
        }
      } catch {}
      resolve({ filePath: finalPath, size });
    });
  });
});

ipcMain.handle('check-crash-recovery', async () => {
  const cfg = loadConfig();
  const p = cfg.incompleteRecordingPath;
  if (p && fs.existsSync(p) && fs.statSync(p).size > 0) {
    saveConfig({ incompleteRecordingPath: null });
    await ffmpegService.fixWebmSeekability(p);
    return { recoveredPath: p };
  }
  saveConfig({ incompleteRecordingPath: null });
  return { recoveredPath: null };
});

// Folder & Library
ipcMain.handle('get-save-dir', () => ensureSaveDir());

ipcMain.handle('choose-save-dir', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Folder to Save Recordings',
    defaultPath: ensureSaveDir(),
    properties: ['openDirectory', 'createDirectory']
  });
  if (result.canceled || !result.filePaths[0]) return ensureSaveDir();
  saveConfig({ saveDir: result.filePaths[0] });
  return result.filePaths[0];
});

ipcMain.handle('choose-image-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Choose Watermark Logo (PNG/JPG)',
    filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
    properties: ['openFile']
  });
  if (result.canceled || !result.filePaths[0]) return null;
  const imgPath = result.filePaths[0];
  const ext = path.extname(imgPath).slice(1).toLowerCase() || 'png';
  const buf = fs.readFileSync(imgPath);
  return {
    name: path.basename(imgPath),
    dataUrl: `data:image/${ext === 'jpg' ? 'jpeg' : ext};base64,${buf.toString('base64')}`
  };
});

ipcMain.handle('open-save-dir', async () => {
  await shell.openPath(ensureSaveDir());
  return true;
});

ipcMain.handle('list-recordings', () => {
  const dir = ensureSaveDir();
  try {
    return fs
      .readdirSync(dir)
      .filter((f) => /\.(webm|mp4|mkv|mov|gif|mp3|wav)$/i.test(f))
      .map((name) => {
        const fullPath = path.join(dir, name);
        const stat = fs.statSync(fullPath);
        return {
          name,
          filePath: fullPath,
          ext: path.extname(name).slice(1).toLowerCase(),
          size: stat.size,
          mtimeMs: stat.mtimeMs
        };
      })
      .sort((a, b) => b.mtimeMs - a.mtimeMs);
  } catch (err) {
    console.error('list-recordings error:', err);
    return [];
  }
});

ipcMain.handle('get-video-meta', async (_event, filePath) => {
  if (!filePath || !fs.existsSync(filePath)) return { thumbnail: '', durationSec: 0 };
  if (/\.(mp3|wav|gif)$/i.test(filePath)) return { thumbnail: '', durationSec: 0 };
  return ffmpegService.getVideoThumbnailAndMeta(filePath, getThumbCacheDir());
});

ipcMain.handle('rename-recording', (_event, { filePath, newName }) => {
  if (!filePath || !fs.existsSync(filePath) || !newName) return { ok: false };
  const dir = path.dirname(filePath);
  const ext = path.extname(filePath);
  const clean = newName.replace(/[<>:"/\\|?*]+/g, '').trim();
  if (!clean) return { ok: false };
  const targetName = clean.endsWith(ext) ? clean : `${clean}${ext}`;
  const targetPath = path.join(dir, targetName);
  if (fs.existsSync(targetPath)) return { ok: false, error: 'A file with that name already exists.' };
  fs.renameSync(filePath, targetPath);
  return { ok: true, filePath: targetPath, name: targetName };
});

ipcMain.handle('copy-file-path', (_event, filePath) => {
  if (filePath) clipboard.writeText(filePath);
  return true;
});

ipcMain.handle('show-item-in-folder', (_event, filePath) => {
  if (filePath && fs.existsSync(filePath)) shell.showItemInFolder(filePath);
});

ipcMain.handle('open-recording', async (_event, filePath) => {
  if (filePath && fs.existsSync(filePath)) await shell.openPath(filePath);
});

ipcMain.handle('delete-recording', (_event, filePath) => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
  } catch (err) {
    console.error('delete-recording error:', err);
  }
  return false;
});

ipcMain.handle('save-screenshot', (_event, dataUrl) => {
  const outPath = ffmpegService.saveScreenshot(dataUrl, ensureSaveDir());
  return { filePath: outPath };
});

// ================= FFMPEG EXPORT & TRIMMER IPC =================
function emitFfmpegProgress(task, pct) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('ffmpeg-progress', { task, pct });
  }
}

ipcMain.handle('ffmpeg-convert-mp4', async (_event, filePath) => {
  return ffmpegService.convertToUniversalMp4(filePath, (pct) =>
    emitFfmpegProgress('Converting to Universal MP4...', pct)
  );
});

ipcMain.handle('ffmpeg-trim', async (_event, { filePath, startSec, endSec, mode }) => {
  return ffmpegService.trimVideo(filePath, startSec, endSec, mode, (pct) =>
    emitFfmpegProgress(mode === 'cut-middle' ? 'Cutting middle section...' : 'Trimming video...', pct)
  );
});

ipcMain.handle('ffmpeg-export-gif', async (_event, { filePath, startSec, endSec }) => {
  return ffmpegService.exportGif(filePath, startSec, endSec, 15, 720, (pct) =>
    emitFfmpegProgress('Exporting HD GIF...', pct)
  );
});

ipcMain.handle('ffmpeg-extract-audio', async (_event, { filePath, format }) => {
  return ffmpegService.extractAudio(filePath, format || 'mp3', (pct) =>
    emitFfmpegProgress('Extracting audio...', pct)
  );
});

ipcMain.handle('ffmpeg-export-vertical', async (_event, filePath) => {
  return ffmpegService.exportVertical916(filePath, (pct) =>
    emitFfmpegProgress('Reframing to 9:16 Reels/Shorts...', pct)
  );
});

// ================= AI AUTO-EDIT, SILENCE CUT & SFX IPC =================
ipcMain.handle('analyze-silence', async (_event, { filePath, noiseDb, minSilenceSec, padSec }) => {
  return ffmpegService.analyzeSilence(filePath, { noiseDb, minSilenceSec, padSec });
});

ipcMain.handle('ai-analyze-visuals', async (_event, { filePath, apiKey }) => {
  const tempDir = path.join(getAutoEditCacheDir(), 'ai-tmp');
  const { audioPath, durationSec } = await ffmpegService.extractCompactAudioForAI(filePath, tempDir);
  try {
    return await aiDirector.analyzeAudioForVisuals({ audioPath, durationSec, apiKey });
  } finally {
    try { if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath); } catch {}
  }
});

ipcMain.handle('choose-audio-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Choose Background Music (MP3 / WAV)',
    filters: [{ name: 'Audio Files', extensions: ['mp3', 'wav', 'm4a', 'ogg'] }],
    properties: ['openFile']
  });
  if (result.canceled || !result.filePaths[0]) return null;
  return { filePath: result.filePaths[0], name: path.basename(result.filePaths[0]) };
});

ipcMain.handle('import-video', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Import Video into Studio Library',
    filters: [{ name: 'Video Files', extensions: ['mp4', 'webm', 'mkv', 'mov'] }],
    properties: ['openFile']
  });
  if (result.canceled || !result.filePaths[0]) return null;
  const srcPath = result.filePaths[0];
  const saveDir = ensureSaveDir();
  const ext = path.extname(srcPath);
  const base = path.basename(srcPath, ext);
  let targetPath = path.join(saveDir, `${base}${ext}`);
  let n = 1;
  while (fs.existsSync(targetPath) && path.resolve(targetPath) !== path.resolve(srcPath)) {
    targetPath = path.join(saveDir, `${base}_${n}${ext}`);
    n++;
  }
  if (path.resolve(targetPath) !== path.resolve(srcPath)) {
    fs.copyFileSync(srcPath, targetPath);
  }
  return { filePath: targetPath, name: path.basename(targetPath) };
});

ipcMain.handle('get-sfx-preview-urls', () => {
  const sfxDir = path.join(getAutoEditCacheDir(), 'sfx');
  const paths = ensureSfxAssets(sfxDir);
  const urls = {};
  for (const [k, p] of Object.entries(paths)) {
    const encoded = p
      .replace(/\\/g, '/')
      .split('/')
      .map((seg, idx) => (idx === 0 && seg.endsWith(':') ? seg : encodeURIComponent(seg)))
      .join('/');
    urls[k] = 'file:///' + encoded;
  }
  return urls;
});

ipcMain.handle('render-auto-edit', async (_event, { filePath, options }) => {
  const merged = { ...(options || {}), cacheDir: getAutoEditCacheDir() };
  return ffmpegService.renderAutoEdit(filePath, merged, (pct) =>
    emitFfmpegProgress('Rendering Auto-Edited MP4...', pct)
  );
});

// ================= OVERLAY WINDOWS IPC =================
ipcMain.handle('toggle-bubble', (_event, show) => toggleBubbleWindow(show));

ipcMain.on('bubble-options', (_event, options) => {
  bubbleOptions = { ...bubbleOptions, ...options };
  if (bubbleWindow && !bubbleWindow.isDestroyed()) {
    bubbleWindow.setContentProtection(Boolean(bubbleOptions.hideFromCapture));
    bubbleWindow.webContents.send('bubble-options-updated', bubbleOptions);
  }
});

ipcMain.on('bubble-resize', (_event, size) => {
  if (!bubbleWindow || bubbleWindow.isDestroyed()) return;
  const clamped = Math.max(110, Math.min(380, Number(size) || 230));
  const bounds = bubbleWindow.getBounds();
  const cx = bounds.x + bounds.width / 2;
  const cy = bounds.y + bounds.height / 2;
  bubbleWindow.setBounds({
    x: Math.round(cx - clamped / 2),
    y: Math.round(cy - clamped / 2),
    width: clamped,
    height: clamped
  });
  emitBubbleNormalizedBounds();
});

ipcMain.on('bubble-close', () => toggleBubbleWindow(false));

// Region Picker IPC
ipcMain.handle('open-region-picker', () => {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.minimize();
  setTimeout(() => openRegionPickerWindow(), 150);
  return true;
});

ipcMain.on('submit-region', (_event, region) => {
  if (regionWindow && !regionWindow.isDestroyed()) regionWindow.close();
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
    mainWindow.webContents.send('region-selected', region);
  }
});

ipcMain.on('cancel-region', () => {
  if (regionWindow && !regionWindow.isDestroyed()) regionWindow.close();
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

// Live Annotations IPC
ipcMain.handle('toggle-annotations', (_event, show) => toggleAnnotateWindow(show));
ipcMain.on('close-annotations', () => toggleAnnotateWindow(false));

// Teleprompter IPC
ipcMain.handle('toggle-teleprompter', (_event, show) => toggleTeleprompterWindow(show));

// Cursor Tracking IPC
ipcMain.on('set-cursor-tracking', (_event, enabled) => {
  if (enabled) startCursorTracking();
  else stopCursorTracking();
});

// Floating Controls Pill IPC
ipcMain.handle('show-floating-controls', (_event, show) => {
  if (show) {
    createControlsWindow();
    return true;
  } else {
    if (controlsWindow && !controlsWindow.isDestroyed()) controlsWindow.close();
    return false;
  }
});

ipcMain.on('sync-recording-state', (_event, state) => {
  if (controlsWindow && !controlsWindow.isDestroyed()) {
    controlsWindow.webContents.send('recording-state-sync', state);
  }
});

ipcMain.on('control-action', (_event, action) => {
  if (action === 'restore') {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
    return;
  }
  if (action === 'toggle-annotate') {
    toggleAnnotateWindow();
    return;
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('control-action', action);
  }
});

ipcMain.on('minimize-main', () => {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.minimize();
});

ipcMain.on('restore-main', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.show();
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

// Local WebRTC Signaling
ipcMain.on('webrtc-signal', (_event, { target, payload }) => {
  if (target === 'bubble' && bubbleWindow && !bubbleWindow.isDestroyed()) {
    bubbleWindow.webContents.send('webrtc-signal', payload);
  } else if (target === 'main' && mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('webrtc-signal', payload);
  }
});
