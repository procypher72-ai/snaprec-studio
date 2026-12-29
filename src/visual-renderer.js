// ================= STUDIO MOTION-CARD VISUAL RENDERER =================
// Renders crisp 1080p transparent PNG visual cards (flow, compare, steps,
// callout, quote) matching the active SnapRec Studio theme.

(function () {
  const CARD_THEMES = {
    obsidian: {
      bg: 'rgba(20, 20, 18, 0.93)',
      surface: 'rgba(34, 34, 30, 0.95)',
      border: 'rgba(244, 241, 234, 0.16)',
      accent: '#ff5500',
      accentSoft: 'rgba(255, 85, 0, 0.18)',
      accentInk: '#ffffff',
      secondary: '#2dd4a0',
      text: '#f4f1ea',
      muted: '#a8a49a'
    },
    paper: {
      bg: 'rgba(251, 249, 245, 0.96)',
      surface: 'rgba(239, 235, 226, 0.96)',
      border: 'rgba(26, 25, 23, 0.16)',
      accent: '#146c43',
      accentSoft: 'rgba(20, 108, 67, 0.14)',
      accentInk: '#ffffff',
      secondary: '#d97706',
      text: '#1a1917',
      muted: '#5f5b52'
    },
    brass: {
      bg: 'rgba(17, 23, 20, 0.94)',
      surface: 'rgba(28, 38, 34, 0.96)',
      border: 'rgba(226, 190, 120, 0.25)',
      accent: '#e2be78',
      accentSoft: 'rgba(226, 190, 120, 0.16)',
      accentInk: '#111513',
      secondary: '#6bae94',
      text: '#f2efe9',
      muted: '#99a69f'
    },
    lime: {
      bg: 'rgba(20, 20, 23, 0.94)',
      surface: 'rgba(34, 34, 39, 0.96)',
      border: 'rgba(255, 255, 255, 0.15)',
      accent: '#c9f658',
      accentSoft: 'rgba(201, 246, 88, 0.16)',
      accentInk: '#111113',
      secondary: '#38bdf8',
      text: '#f4f4f5',
      muted: '#a1a1aa'
    }
  };

  function rr(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxW, maxLines = 3) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = cur + ' ' + words[i];
      if (ctx.measureText(test).width <= maxW) {
        cur = test;
      } else {
        lines.push(cur);
        cur = words[i];
        if (lines.length >= maxLines - 1) break;
      }
    }
    lines.push(cur);
    return lines.slice(0, maxLines);
  }

  function badgeLabelForType(type) {
    if (type === 'flow') return 'EXAMPLE · FLOW';
    if (type === 'compare') return 'COMPARISON';
    if (type === 'steps') return 'STEP-BY-STEP';
    if (type === 'quote') return 'KEY CONCEPT';
    return 'EXAMPLE · HIGHLIGHT';
  }

  function drawCueOnCanvas(canvas, cue, themeName = 'obsidian') {
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    if (!cue) return;

    const pal = CARD_THEMES[themeName] || CARD_THEMES.obsidian;
    const s = Math.min(W / 1920, H / 1080); // responsive scale factor
    const padOuter = Math.round(52 * s);
    const items = Array.isArray(cue.items) ? cue.items.filter(Boolean) : [];
    const type = cue.type || 'callout';

    // Determine card dimensions by layout type
    let cardW = Math.round((type === 'flow' ? 760 : type === 'compare' ? 720 : 620) * s);
    cardW = Math.min(cardW, W - padOuter * 2);

    const innerPad = Math.round(30 * s);
    const headerH = Math.round(36 * s);
    const titleSize = Math.round(30 * s);
    const subSize = Math.round(19 * s);

    ctx.font = `700 ${titleSize}px "Segoe UI Variable", "Segoe UI", sans-serif`;
    const titleLines = wrapLines(ctx, cue.title || 'Key Example', cardW - innerPad * 2, 2);
    const titleBlockH = titleLines.length * Math.round(titleSize * 1.24);

    ctx.font = `500 ${subSize}px "Segoe UI Variable", "Segoe UI", sans-serif`;
    const subLines = cue.subtitle ? wrapLines(ctx, cue.subtitle, cardW - innerPad * 2, 2) : [];
    const subBlockH = subLines.length > 0 ? subLines.length * Math.round(subSize * 1.35) + Math.round(10 * s) : 0;

    // Estimate body height
    let bodyH = 0;
    if (type === 'flow' && items.length > 0) {
      bodyH = Math.round(104 * s);
    } else if (type === 'compare' && items.length > 0) {
      bodyH = Math.round(138 * s);
    } else if (type === 'steps' && items.length > 0) {
      bodyH = items.slice(0, 4).length * Math.round(52 * s) + Math.round(12 * s);
    } else if (items.length > 0) {
      bodyH = Math.round(54 * s);
    }

    const cardH =
      innerPad * 2 +
      headerH +
      Math.round(12 * s) +
      titleBlockH +
      subBlockH +
      (bodyH > 0 ? Math.round(18 * s) + bodyH : 0);

    // Position card cleanly
    const pos = cue.position || 'top-right';
    let cx = W - cardW - padOuter;
    let cy = padOuter;
    if (pos === 'top-left') {
      cx = padOuter;
      cy = padOuter;
    } else if (pos === 'bottom-right') {
      cx = W - cardW - padOuter;
      cy = H - cardH - padOuter;
    } else if (pos === 'center-top') {
      cx = Math.round((W - cardW) / 2);
      cy = padOuter;
    }

    // Outer drop shadow + glass hardware panel
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = Math.round(38 * s);
    ctx.shadowOffsetY = Math.round(14 * s);
    rr(ctx, cx, cy, cardW, cardH, Math.round(20 * s));
    ctx.fillStyle = pal.bg;
    ctx.fill();
    ctx.restore();

    // Crisp outer border
    ctx.save();
    rr(ctx, cx, cy, cardW, cardH, Math.round(20 * s));
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = Math.max(1.5, 2 * s);
    ctx.stroke();

    // Left vertical accent bar
    rr(ctx, cx + Math.round(10 * s), cy + Math.round(22 * s), Math.round(5 * s), cardH - Math.round(44 * s), Math.round(3 * s));
    ctx.fillStyle = pal.accent;
    ctx.fill();

    // Header badge pill
    const x0 = cx + innerPad + Math.round(6 * s);
    let y = cy + innerPad;
    const badgeText = badgeLabelForType(type);
    const badgeFont = Math.round(13.5 * s);
    ctx.font = `700 ${badgeFont}px "Cascadia Mono", Consolas, monospace`;
    const bw = ctx.measureText(badgeText).width + Math.round(22 * s);
    const bh = Math.round(28 * s);
    rr(ctx, x0, y, bw, bh, Math.round(7 * s));
    ctx.fillStyle = pal.accentSoft;
    ctx.fill();
    ctx.fillStyle = pal.accent;
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, x0 + Math.round(11 * s), y + bh / 2 + 0.5);

    // Subtle top-right timecode chip
    const durTag = `${Math.max(1, Math.round((cue.endSec || 5) - (cue.startSec || 0)))}s`;
    ctx.fillStyle = pal.muted;
    ctx.textAlign = 'right';
    ctx.fillText(durTag, cx + cardW - innerPad, y + bh / 2 + 0.5);
    ctx.textAlign = 'left';

    y += headerH + Math.round(8 * s);

    // Title
    ctx.fillStyle = pal.text;
    ctx.font = `700 ${titleSize}px "Segoe UI Variable", "Segoe UI", sans-serif`;
    ctx.textBaseline = 'top';
    titleLines.forEach((line) => {
      ctx.fillText(line, x0, y);
      y += Math.round(titleSize * 1.24);
    });

    // Subtitle
    if (subLines.length > 0) {
      y += Math.round(6 * s);
      ctx.fillStyle = pal.muted;
      ctx.font = `500 ${subSize}px "Segoe UI Variable", "Segoe UI", sans-serif`;
      subLines.forEach((line) => {
        ctx.fillText(line, x0, y);
        y += Math.round(subSize * 1.35);
      });
    }

    // Body content by type
    const bodyW = cardW - innerPad * 2 - Math.round(6 * s);
    if (bodyH > 0) {
      y += Math.round(18 * s);

      if (type === 'flow') {
        const nodes = items.slice(0, 4);
        const arrowW = Math.round(28 * s);
        const nodeW = Math.floor((bodyW - arrowW * (nodes.length - 1)) / nodes.length);
        const nodeH = Math.round(84 * s);

        nodes.forEach((label, idx) => {
          const nx = x0 + idx * (nodeW + arrowW);
          const isLast = idx === nodes.length - 1;
          rr(ctx, nx, y, nodeW, nodeH, Math.round(12 * s));
          ctx.fillStyle = isLast ? pal.accentSoft : pal.surface;
          ctx.fill();
          ctx.strokeStyle = isLast ? pal.accent : pal.border;
          ctx.lineWidth = Math.max(1.2, 1.8 * s);
          ctx.stroke();

          // Step index
          ctx.fillStyle = isLast ? pal.accent : pal.muted;
          ctx.font = `700 ${Math.round(12 * s)}px "Cascadia Mono", Consolas, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(`0${idx + 1}`, nx + nodeW / 2, y + Math.round(12 * s));

          // Node text
          ctx.fillStyle = pal.text;
          ctx.font = `700 ${Math.round(16 * s)}px "Segoe UI Variable", "Segoe UI", sans-serif`;
          const nLines = wrapLines(ctx, label, nodeW - Math.round(16 * s), 2);
          const startTy = y + Math.round(nLines.length > 1 ? 34 * s : 42 * s);
          nLines.forEach((ln, li) => {
            ctx.fillText(ln, nx + nodeW / 2, startTy + li * Math.round(19 * s));
          });
          ctx.textAlign = 'left';

          // Arrow to next node
          if (!isLast) {
            const ax1 = nx + nodeW + Math.round(5 * s);
            const ax2 = nx + nodeW + arrowW - Math.round(6 * s);
            const ay = y + nodeH / 2;
            ctx.strokeStyle = pal.accent;
            ctx.lineWidth = Math.max(2, 2.4 * s);
            ctx.beginPath();
            ctx.moveTo(ax1, ay);
            ctx.lineTo(ax2, ay);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(ax2 - Math.round(6 * s), ay - Math.round(5 * s));
            ctx.lineTo(ax2, ay);
            ctx.lineTo(ax2 - Math.round(6 * s), ay + Math.round(5 * s));
            ctx.stroke();
          }
        });
      } else if (type === 'compare') {
        const leftRaw = items[0] || 'Before: Standard';
        const rightRaw = items[1] || 'After: Optimized';
        const splitSide = (raw, fallbackHead) => {
          const idx = raw.indexOf(':');
          if (idx > 0 && idx < 22) {
            return { head: raw.slice(0, idx).trim(), body: raw.slice(idx + 1).trim() };
          }
          return { head: fallbackHead, body: raw };
        };
        const left = splitSide(leftRaw, 'OPTION A');
        const right = splitSide(rightRaw, 'OPTION B');
        const gap = Math.round(16 * s);
        const colW = Math.floor((bodyW - gap) / 2);
        const colH = Math.round(126 * s);

        [
          { data: left, x: x0, accent: pal.muted, bg: pal.surface, border: pal.border },
          { data: right, x: x0 + colW + gap, accent: pal.accent, bg: pal.accentSoft, border: pal.accent }
        ].forEach((side) => {
          rr(ctx, side.x, y, colW, colH, Math.round(12 * s));
          ctx.fillStyle = side.bg;
          ctx.fill();
          ctx.strokeStyle = side.border;
          ctx.lineWidth = Math.max(1.2, 1.8 * s);
          ctx.stroke();

          ctx.fillStyle = side.accent;
          ctx.font = `700 ${Math.round(13 * s)}px "Cascadia Mono", Consolas, monospace`;
          ctx.textBaseline = 'top';
          ctx.fillText(side.data.head.toUpperCase(), side.x + Math.round(16 * s), y + Math.round(15 * s));

          ctx.fillStyle = pal.text;
          ctx.font = `600 ${Math.round(19 * s)}px "Segoe UI Variable", "Segoe UI", sans-serif`;
          const lines = wrapLines(ctx, side.data.body, colW - Math.round(32 * s), 3);
          lines.forEach((ln, li) => {
            ctx.fillText(ln, side.x + Math.round(16 * s), y + Math.round(42 * s) + li * Math.round(24 * s));
          });
        });
      } else if (type === 'steps') {
        const list = items.slice(0, 4);
        const rowH = Math.round(44 * s);
        const gap = Math.round(8 * s);
        list.forEach((step, idx) => {
          const ry = y + idx * (rowH + gap);
          rr(ctx, x0, ry, bodyW, rowH, Math.round(10 * s));
          ctx.fillStyle = pal.surface;
          ctx.fill();
          ctx.strokeStyle = pal.border;
          ctx.lineWidth = Math.max(1, 1.2 * s);
          ctx.stroke();

          // Number badge
          const nbW = Math.round(34 * s);
          const nbH = Math.round(26 * s);
          rr(ctx, x0 + Math.round(10 * s), ry + Math.round((rowH - nbH) / 2), nbW, nbH, Math.round(6 * s));
          ctx.fillStyle = pal.accent;
          ctx.fill();
          ctx.fillStyle = pal.accentInk;
          ctx.font = `700 ${Math.round(13 * s)}px "Cascadia Mono", Consolas, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`0${idx + 1}`, x0 + Math.round(10 * s) + nbW / 2, ry + rowH / 2 + 0.5);

          ctx.textAlign = 'left';
          ctx.fillStyle = pal.text;
          ctx.font = `600 ${Math.round(18 * s)}px "Segoe UI Variable", "Segoe UI", sans-serif`;
          ctx.fillText(step, x0 + Math.round(56 * s), ry + rowH / 2 + 0.5);
        });
      } else {
        // Callout / Quote tag chips
        let chipX = x0;
        const chipH = Math.round(38 * s);
        ctx.font = `600 ${Math.round(16 * s)}px "Segoe UI Variable", "Segoe UI", sans-serif`;
        items.slice(0, 3).forEach((tag) => {
          const tw = Math.min(bodyW, ctx.measureText(tag).width + Math.round(28 * s));
          if (chipX + tw > x0 + bodyW) return;
          rr(ctx, chipX, y, tw, chipH, Math.round(10 * s));
          ctx.fillStyle = pal.surface;
          ctx.fill();
          ctx.strokeStyle = pal.border;
          ctx.lineWidth = Math.max(1, 1.4 * s);
          ctx.stroke();

          ctx.fillStyle = pal.text;
          ctx.textBaseline = 'middle';
          ctx.fillText(tag, chipX + Math.round(14 * s), y + chipH / 2 + 0.5);
          chipX += tw + Math.round(10 * s);
        });
      }
    }

    ctx.restore();
  }

  function renderCueToDataUrl(cue, themeName = 'obsidian', width = 1920, height = 1080) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(640, width || 1920);
    canvas.height = Math.max(360, height || 1080);
    drawCueOnCanvas(canvas, cue, themeName);
    return canvas.toDataURL('image/png');
  }

  window.VisualCardRenderer = {
    drawCueOnCanvas,
    renderCueToDataUrl
  };
})();
