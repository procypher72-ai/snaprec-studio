const canvas = document.getElementById('drawCanvas');
const ctx = canvas.getContext('2d');
const toolbar = document.getElementById('toolbar');
const textInputBox = document.getElementById('textInputBox');

let tool = 'pen';
let color = '#ff5500';
let isDrawing = false;

function applyTheme(t) {
  if (t) document.documentElement.dataset.theme = t;
}
if (window.recorderAPI?.getTheme) {
  window.recorderAPI.getTheme().then(applyTheme).catch(() => {});
  window.recorderAPI.onThemeChanged(applyTheme);
}
let startPt = null;
let currentStroke = null;
const shapes = []; // persisted strokes/shapes
const laserPoints = []; // auto-fading trail

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function drawArrow(c, x1, y1, x2, y2, col, width) {
  const headLen = Math.max(14, width * 3.8);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  c.save();
  c.strokeStyle = col;
  c.fillStyle = col;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();

  c.beginPath();
  c.moveTo(x2, y2);
  c.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
  c.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
  c.closePath();
  c.fill();
  c.restore();
}

function drawShape(s) {
  ctx.save();
  if (s.type === 'pen' || s.type === 'highlighter') {
    if (s.points.length < 2) { ctx.restore(); return; }
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.type === 'highlighter' ? 18 : 4.5;
    ctx.globalAlpha = s.type === 'highlighter' ? 0.36 : 1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(s.points[0].x, s.points[0].y);
    for (let i = 1; i < s.points.length; i++) {
      ctx.lineTo(s.points[i].x, s.points[i].y);
    }
    ctx.stroke();
  } else if (s.type === 'arrow') {
    drawArrow(ctx, s.x1, s.y1, s.x2, s.y2, s.color, 4.5);
  } else if (s.type === 'rect') {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 4;
    ctx.strokeRect(s.x1, s.y1, s.x2 - s.x1, s.y2 - s.y1);
  } else if (s.type === 'text') {
    ctx.font = '700 24px "Segoe UI Variable", "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(18, 18, 16, 0.88)';
    const m = ctx.measureText(s.text);
    ctx.fillRect(s.x - 8, s.y - 26, m.width + 16, 36);
    ctx.fillStyle = s.color;
    ctx.fillText(s.text, s.x, s.y);
  }
  ctx.restore();
}

function renderLoop() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (const s of shapes) drawShape(s);
  if (currentStroke) drawShape(currentStroke);

  // Render auto-fading laser trail
  const now = performance.now();
  while (laserPoints.length > 0 && now - laserPoints[0].t > 1200) {
    laserPoints.shift();
  }
  if (laserPoints.length > 1) {
    for (let i = 1; i < laserPoints.length; i++) {
      const p0 = laserPoints[i - 1];
      const p1 = laserPoints[i];
      if (p1.break) continue;
      const age = (now - p1.t) / 1200;
      const alpha = Math.max(0, 1 - age);
      ctx.save();
      ctx.strokeStyle = '#ff2a55';
      ctx.shadowColor = '#ff2a55';
      ctx.shadowBlur = 14;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 6 * alpha + 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  requestAnimationFrame(renderLoop);
}
requestAnimationFrame(renderLoop);

canvas.addEventListener('mousedown', (e) => {
  if (tool === 'text') {
    textInputBox.style.left = `${e.clientX}px`;
    textInputBox.style.top = `${e.clientY - 16}px`;
    textInputBox.style.display = 'block';
    textInputBox.style.color = color;
    textInputBox.value = '';
    textInputBox.dataset.x = String(e.clientX);
    textInputBox.dataset.y = String(e.clientY + 6);
    setTimeout(() => textInputBox.focus(), 10);
    return;
  }

  isDrawing = true;
  startPt = { x: e.clientX, y: e.clientY };

  if (tool === 'laser') {
    laserPoints.push({ x: e.clientX, y: e.clientY, t: performance.now(), break: true });
    return;
  }

  if (tool === 'pen' || tool === 'highlighter') {
    currentStroke = { type: tool, color, points: [startPt] };
  } else {
    currentStroke = { type: tool, color, x1: startPt.x, y1: startPt.y, x2: startPt.x, y2: startPt.y };
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (!isDrawing) return;
  if (tool === 'laser') {
    laserPoints.push({ x: e.clientX, y: e.clientY, t: performance.now(), break: false });
    return;
  }
  if (!currentStroke) return;
  if (tool === 'pen' || tool === 'highlighter') {
    currentStroke.points.push({ x: e.clientX, y: e.clientY });
  } else {
    currentStroke.x2 = e.clientX;
    currentStroke.y2 = e.clientY;
  }
});

window.addEventListener('mouseup', () => {
  if (!isDrawing) return;
  isDrawing = false;
  if (currentStroke) {
    shapes.push(currentStroke);
    currentStroke = null;
  }
});

textInputBox.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const val = textInputBox.value.trim();
    if (val) {
      shapes.push({
        type: 'text',
        color,
        x: Number(textInputBox.dataset.x),
        y: Number(textInputBox.dataset.y),
        text: val
      });
    }
    textInputBox.style.display = 'none';
  } else if (e.key === 'Escape') {
    textInputBox.style.display = 'none';
  }
});

toolbar.addEventListener('click', (e) => {
  const tBtn = e.target.closest('[data-tool]');
  if (tBtn) {
    toolbar.querySelectorAll('[data-tool]').forEach((b) => b.classList.remove('active'));
    tBtn.classList.add('active');
    tool = tBtn.dataset.tool;
    return;
  }
  const sw = e.target.closest('[data-color]');
  if (sw) {
    toolbar.querySelectorAll('[data-color]').forEach((s) => s.classList.remove('active'));
    sw.classList.add('active');
    color = sw.dataset.color;
  }
});

document.getElementById('btnUndo').addEventListener('click', () => shapes.pop());
document.getElementById('btnClear').addEventListener('click', () => {
  shapes.length = 0;
  laserPoints.length = 0;
});
document.getElementById('btnDone').addEventListener('click', () => {
  window.recorderAPI.closeAnnotations();
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && textInputBox.style.display !== 'block') {
    window.recorderAPI.closeAnnotations();
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    shapes.pop();
  }
});
