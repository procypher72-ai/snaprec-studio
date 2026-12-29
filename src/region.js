const selectionBox = document.getElementById('selectionBox');
const dimLabel = document.getElementById('dimLabel');
const toolbar = document.getElementById('toolbar');
const btnConfirm = document.getElementById('btnConfirm');
const btnCancel = document.getElementById('btnCancel');

function applyTheme(t) {
  if (t) document.documentElement.dataset.theme = t;
}
if (window.recorderAPI?.getTheme) {
  window.recorderAPI.getTheme().then(applyTheme).catch(() => {});
  window.recorderAPI.onThemeChanged(applyTheme);
}

let dragging = false;
let startX = 0;
let startY = 0;
let currentRect = null;

function updateBox(x, y, w, h) {
  const rx = Math.max(0, Math.min(window.innerWidth, x));
  const ry = Math.max(0, Math.min(window.innerHeight, y));
  const rw = Math.max(40, Math.min(window.innerWidth - rx, w));
  const rh = Math.max(40, Math.min(window.innerHeight - ry, h));

  currentRect = { x: rx, y: ry, w: rw, h: rh };
  selectionBox.style.display = 'block';
  selectionBox.style.left = `${rx}px`;
  selectionBox.style.top = `${ry}px`;
  selectionBox.style.width = `${rw}px`;
  selectionBox.style.height = `${rh}px`;
  dimLabel.textContent = `${Math.round(rw * devicePixelRatio)} × ${Math.round(rh * devicePixelRatio)} px`;
  btnConfirm.style.display = 'inline-block';
}

function submitCurrentRect() {
  if (!currentRect) {
    window.recorderAPI.submitRegion(null);
    return;
  }
  window.recorderAPI.submitRegion({
    normX: currentRect.x / window.innerWidth,
    normY: currentRect.y / window.innerHeight,
    normW: currentRect.w / window.innerWidth,
    normH: currentRect.h / window.innerHeight,
    pxW: Math.round(currentRect.w * devicePixelRatio),
    pxH: Math.round(currentRect.h * devicePixelRatio)
  });
}

window.addEventListener('mousedown', (e) => {
  if (toolbar.contains(e.target)) return;
  dragging = true;
  startX = e.clientX;
  startY = e.clientY;
  updateBox(startX, startY, 40, 40);
});

window.addEventListener('mousemove', (e) => {
  if (!dragging) return;
  const x = Math.min(startX, e.clientX);
  const y = Math.min(startY, e.clientY);
  const w = Math.abs(e.clientX - startX);
  const h = Math.abs(e.clientY - startY);
  updateBox(x, y, w, h);
});

window.addEventListener('mouseup', () => {
  dragging = false;
});

toolbar.addEventListener('click', (e) => {
  const preset = e.target.dataset.preset;
  if (!preset) return;
  const W = window.innerWidth;
  const H = window.innerHeight;

  if (preset === 'full') {
    window.recorderAPI.submitRegion(null);
    return;
  }

  let rw = W * 0.7;
  let rh = H * 0.7;
  if (preset === '16:9') {
    rw = Math.min(W * 0.78, H * 0.78 * (16 / 9));
    rh = rw * (9 / 16);
  } else if (preset === '9:16') {
    rh = H * 0.82;
    rw = rh * (9 / 16);
  } else if (preset === '1:1') {
    const s = Math.min(W, H) * 0.72;
    rw = s;
    rh = s;
  }
  updateBox((W - rw) / 2, (H - rh) / 2, rw, rh);
});

btnConfirm.addEventListener('click', submitCurrentRect);
btnCancel.addEventListener('click', () => window.recorderAPI.cancelRegion());

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') window.recorderAPI.cancelRegion();
  if (e.key === 'Enter' && currentRect) submitCurrentRect();
});
