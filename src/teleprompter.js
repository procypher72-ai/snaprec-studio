const scriptArea = document.getElementById('scriptArea');
const btnPlay = document.getElementById('btnPlay');
const btnReset = document.getElementById('btnReset');
const rngSpeed = document.getElementById('rngSpeed');
const rngSize = document.getElementById('rngSize');
const btnClose = document.getElementById('btnClose');

function applyTheme(t) {
  if (t) document.documentElement.dataset.theme = t;
}
if (window.recorderAPI?.getTheme) {
  window.recorderAPI.getTheme().then(applyTheme).catch(() => {});
  window.recorderAPI.onThemeChanged(applyTheme);
}

let scrolling = false;
let lastFrame = 0;

// Load saved script from config
window.recorderAPI.loadSettings().then((cfg) => {
  if (cfg && typeof cfg.teleprompterText === 'string' && cfg.teleprompterText.trim()) {
    scriptArea.value = cfg.teleprompterText;
  }
  if (cfg && cfg.teleprompterSpeed) rngSpeed.value = String(cfg.teleprompterSpeed);
  if (cfg && cfg.teleprompterSize) {
    rngSize.value = String(cfg.teleprompterSize);
    scriptArea.style.fontSize = `${cfg.teleprompterSize}px`;
  }
}).catch(() => {});

let saveTimer = null;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    window.recorderAPI.saveSettings({
      teleprompterText: scriptArea.value,
      teleprompterSpeed: Number(rngSpeed.value),
      teleprompterSize: Number(rngSize.value)
    });
  }, 400);
}

scriptArea.addEventListener('input', scheduleSave);
rngSpeed.addEventListener('input', scheduleSave);
rngSize.addEventListener('input', () => {
  scriptArea.style.fontSize = `${rngSize.value}px`;
  scheduleSave();
});

function toggleScroll() {
  scrolling = !scrolling;
  btnPlay.classList.toggle('active', scrolling);
  btnPlay.textContent = scrolling ? 'Pause' : 'Scroll';
  lastFrame = performance.now();
}

btnPlay.addEventListener('click', toggleScroll);
btnReset.addEventListener('click', () => {
  scriptArea.scrollTop = 0;
});
btnClose.addEventListener('click', () => {
  window.recorderAPI.toggleTeleprompter(false);
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && document.activeElement !== scriptArea) {
    e.preventDefault();
    toggleScroll();
  }
});

function tick(now) {
  if (scrolling) {
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    const pxPerSec = Number(rngSpeed.value);
    scriptArea.scrollTop += pxPerSec * dt;
    if (scriptArea.scrollTop + scriptArea.clientHeight >= scriptArea.scrollHeight - 2) {
      scrolling = false;
      btnPlay.classList.remove('active');
      btnPlay.textContent = 'Scroll';
    }
  }
  lastFrame = now;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
