const recDot = document.getElementById('recDot');
const recTimer = document.getElementById('recTimer');
const btnPause = document.getElementById('btnPause');
const btnMic = document.getElementById('btnMic');
const btnLayout = document.getElementById('btnLayout');
const btnZoom = document.getElementById('btnZoom');
const btnDraw = document.getElementById('btnDraw');
const btnChapter = document.getElementById('btnChapter');
const btnSnap = document.getElementById('btnSnap');
const btnBubble = document.getElementById('btnBubble');
const btnStudio = document.getElementById('btnStudio');
const btnStop = document.getElementById('btnStop');

const ICON_PAUSE = '<svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
const ICON_PLAY = '<svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
const ICON_MIC_ON = '<svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>';
const ICON_MIC_OFF = '<svg class="ico ico-sm" viewBox="0 0 24 24"><line x1="2" y1="2" x2="22" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 11"/><path d="M5 11a7 7 0 0 0 11.95 4.95"/><path d="M12 18v3"/><path d="M9 9v2a3 3 0 0 0 5.12 2.12"/><path d="M15 9.34V6a3 3 0 0 0-5.94-.6"/></svg>';

function applyTheme(t) {
  if (t) document.documentElement.dataset.theme = t;
}
if (window.recorderAPI?.getTheme) {
  window.recorderAPI.getTheme().then(applyTheme).catch(() => {});
  window.recorderAPI.onThemeChanged(applyTheme);
}

window.recorderAPI.onRecordingStateSync((state) => {
  recTimer.textContent = state.timerText || '00:00';

  recDot.classList.toggle('paused', Boolean(state.isPaused));
  btnPause.innerHTML = state.isPaused ? ICON_PLAY : ICON_PAUSE;
  btnPause.title = state.isPaused ? 'Resume' : 'Pause';

  btnMic.classList.toggle('muted', Boolean(state.micMuted));
  btnMic.innerHTML = state.micMuted ? ICON_MIC_OFF : ICON_MIC_ON;

  btnBubble.classList.toggle('active', Boolean(state.bubbleOpen));
  btnZoom.classList.toggle('active', Boolean(state.zoomActive));
  btnDraw.classList.toggle('active', Boolean(state.annotateOpen));
});

btnPause.addEventListener('click', () => window.recorderAPI.sendControlAction('toggle-pause'));
btnMic.addEventListener('click', () => window.recorderAPI.sendControlAction('toggle-mic'));
btnLayout.addEventListener('click', () => window.recorderAPI.sendControlAction('cycle-layout'));
btnZoom.addEventListener('click', () => window.recorderAPI.sendControlAction('toggle-zoom'));
btnDraw.addEventListener('click', () => window.recorderAPI.sendControlAction('toggle-annotate'));
btnChapter.addEventListener('click', () => window.recorderAPI.sendControlAction('add-chapter'));
btnSnap.addEventListener('click', () => window.recorderAPI.sendControlAction('take-screenshot'));
btnBubble.addEventListener('click', () => window.recorderAPI.sendControlAction('toggle-bubble'));
btnStudio.addEventListener('click', () => window.recorderAPI.sendControlAction('restore'));
btnStop.addEventListener('click', () => window.recorderAPI.sendControlAction('stop'));
