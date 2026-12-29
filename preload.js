const { contextBridge, ipcRenderer } = require('electron');

function sub(channel, callback) {
  const listener = (_event, data) => callback(data);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('recorderAPI', {
  // Sources & Capture
  getSources: () => ipcRenderer.invoke('get-sources'),
  setCaptureSource: (sourceId, systemAudio) =>
    ipcRenderer.invoke('set-capture-source', { sourceId, systemAudio }),

  // Settings & System
  loadSettings: () => ipcRenderer.invoke('load-settings'),
  saveSettings: (partial) => ipcRenderer.invoke('save-settings', partial),
  getTheme: () => ipcRenderer.invoke('get-theme'),
  setTheme: (theme) => ipcRenderer.send('set-theme', theme),
  onThemeChanged: (cb) => sub('theme-changed', cb),
  getDiskSpace: () => ipcRenderer.invoke('get-disk-space'),
  checkCrashRecovery: () => ipcRenderer.invoke('check-crash-recovery'),
  chooseImageFile: () => ipcRenderer.invoke('choose-image-file'),

  // Direct-to-Disk Recording
  startRecordingFile: (extension) => ipcRenderer.invoke('start-recording-file', { extension }),
  writeRecordingChunk: (uint8Array) => ipcRenderer.invoke('write-recording-chunk', uint8Array),
  finishRecordingFile: (opts) => ipcRenderer.invoke('finish-recording-file', opts),

  // Library & Folder Management
  getSaveDir: () => ipcRenderer.invoke('get-save-dir'),
  chooseSaveDir: () => ipcRenderer.invoke('choose-save-dir'),
  openSaveDir: () => ipcRenderer.invoke('open-save-dir'),
  listRecordings: () => ipcRenderer.invoke('list-recordings'),
  getVideoMeta: (filePath) => ipcRenderer.invoke('get-video-meta', filePath),
  renameRecording: (filePath, newName) => ipcRenderer.invoke('rename-recording', { filePath, newName }),
  copyFilePath: (filePath) => ipcRenderer.invoke('copy-file-path', filePath),
  showItemInFolder: (filePath) => ipcRenderer.invoke('show-item-in-folder', filePath),
  openRecording: (filePath) => ipcRenderer.invoke('open-recording', filePath),
  deleteRecording: (filePath) => ipcRenderer.invoke('delete-recording', filePath),
  saveScreenshot: (dataUrl) => ipcRenderer.invoke('save-screenshot', dataUrl),

  // FFmpeg Studio Export & Trimmer
  convertMp4: (filePath) => ipcRenderer.invoke('ffmpeg-convert-mp4', filePath),
  trimVideo: (opts) => ipcRenderer.invoke('ffmpeg-trim', opts),
  exportGif: (opts) => ipcRenderer.invoke('ffmpeg-export-gif', opts),
  extractAudio: (opts) => ipcRenderer.invoke('ffmpeg-extract-audio', opts),
  exportVertical916: (filePath) => ipcRenderer.invoke('ffmpeg-export-vertical', filePath),

  // AI Auto-Edit, Silence Removal & SFX
  analyzeSilence: (opts) => ipcRenderer.invoke('analyze-silence', opts),
  aiAnalyzeVisuals: (opts) => ipcRenderer.invoke('ai-analyze-visuals', opts),
  chooseAudioFile: () => ipcRenderer.invoke('choose-audio-file'),
  importVideo: () => ipcRenderer.invoke('import-video'),
  getSfxPreviewUrls: () => ipcRenderer.invoke('get-sfx-preview-urls'),
  renderAutoEdit: (opts) => ipcRenderer.invoke('render-auto-edit', opts),

  // Floating Bubble
  toggleBubble: (show) => ipcRenderer.invoke('toggle-bubble', show),
  setBubbleOptions: (options) => ipcRenderer.send('bubble-options', options),
  resizeBubble: (size) => ipcRenderer.send('bubble-resize', size),
  closeBubble: () => ipcRenderer.send('bubble-close'),

  // Region Picker, Annotations & Teleprompter
  openRegionPicker: () => ipcRenderer.invoke('open-region-picker'),
  submitRegion: (region) => ipcRenderer.send('submit-region', region),
  cancelRegion: () => ipcRenderer.send('cancel-region'),
  toggleAnnotations: (show) => ipcRenderer.invoke('toggle-annotations', show),
  closeAnnotations: () => ipcRenderer.send('close-annotations'),
  toggleTeleprompter: (show) => ipcRenderer.invoke('toggle-teleprompter', show),
  setCursorTracking: (enabled) => ipcRenderer.send('set-cursor-tracking', enabled),

  // Floating Controls Pill
  showFloatingControls: (show) => ipcRenderer.invoke('show-floating-controls', show),
  syncRecordingState: (state) => ipcRenderer.send('sync-recording-state', state),
  sendControlAction: (action) => ipcRenderer.send('control-action', action),
  minimizeMain: () => ipcRenderer.send('minimize-main'),
  restoreMain: () => ipcRenderer.send('restore-main'),

  // Local WebRTC Signaling
  sendWebRTCSignal: (target, payload) => ipcRenderer.send('webrtc-signal', { target, payload }),
  onWebRTCSignal: (cb) => sub('webrtc-signal', cb),

  // Events from Main Process
  onBubbleStateChanged: (cb) => sub('bubble-state-changed', cb),
  onBubbleBoundsChanged: (cb) => sub('bubble-bounds-changed', cb),
  onBubbleOptionsUpdated: (cb) => sub('bubble-options-updated', cb),
  onAnnotateStateChanged: (cb) => sub('annotate-state-changed', cb),
  onTeleprompterStateChanged: (cb) => sub('teleprompter-state-changed', cb),
  onRegionSelected: (cb) => sub('region-selected', cb),
  onCursorPosition: (cb) => sub('cursor-position', cb),
  onControlAction: (cb) => sub('control-action', cb),
  onRecordingStateSync: (cb) => sub('recording-state-sync', cb),
  onShortcutAction: (cb) => sub('shortcut-action', cb),
  onFfmpegProgress: (cb) => sub('ffmpeg-progress', cb)
});
