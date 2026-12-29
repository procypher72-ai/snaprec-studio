/**
 * SnapRec Studio — Webcam FX & Background Engine
 * Supports 100% offline real-time color grading (brightness/contrast/saturation/warmth),
 * Portrait Depth Blur (soft studio halo blur), and Chroma Key Green/Blue Screen replacement.
 */
class WebcamFxEngine {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 640;
    this.canvas.height = 480;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });

    this.blurCanvas = document.createElement('canvas');
    this.blurCanvas.width = 320;
    this.blurCanvas.height = 240;
    this.blurCtx = this.blurCanvas.getContext('2d');

    this.fgCanvas = document.createElement('canvas');
    this.fgCanvas.width = 640;
    this.fgCanvas.height = 480;
    this.fgCtx = this.fgCanvas.getContext('2d', { willReadFrequently: true });

    this.settings = {
      brightness: 100, // 60..150
      contrast: 100,   // 60..150
      saturation: 100, // 0..180
      bgMode: 'none',  // 'none' | 'portrait-blur' | 'green-screen' | 'studio-vignette'
      bgStyle: 'blur', // 'blur' | 'indigo' | 'dark' | 'sunset'
      chromaSensitivity: 42
    };
  }

  updateSettings(partial) {
    Object.assign(this.settings, partial);
  }

  hasActiveFx() {
    const s = this.settings;
    return (
      s.brightness !== 100 ||
      s.contrast !== 100 ||
      s.saturation !== 100 ||
      s.bgMode !== 'none'
    );
  }

  getFilterString() {
    const s = this.settings;
    return `brightness(${s.brightness}%) contrast(${s.contrast}%) saturate(${s.saturation}%)`;
  }

  /**
   * Returns a drawable CanvasImageSource (either raw video when no FX active,
   * or processed offscreen canvas).
   */
  processFrame(videoEl) {
    if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth) return videoEl;
    if (!this.hasActiveFx()) return videoEl;

    const vw = Math.min(960, videoEl.videoWidth);
    const vh = Math.round((vw / videoEl.videoWidth) * videoEl.videoHeight);
    if (this.canvas.width !== vw || this.canvas.height !== vh) {
      this.canvas.width = vw;
      this.canvas.height = vh;
      this.fgCanvas.width = vw;
      this.fgCanvas.height = vh;
      this.blurCanvas.width = Math.max(160, Math.round(vw / 2));
      this.blurCanvas.height = Math.max(120, Math.round(vh / 2));
    }

    const ctx = this.ctx;
    const mode = this.settings.bgMode;
    const filter = this.getFilterString();

    if (mode === 'none') {
      ctx.save();
      ctx.filter = filter;
      ctx.drawImage(videoEl, 0, 0, vw, vh);
      ctx.restore();
      return this.canvas;
    }

    if (mode === 'portrait-blur') {
      // 1. Draw soft blurred full frame as background
      this.blurCtx.save();
      this.blurCtx.filter = `${filter} blur(8px)`;
      this.blurCtx.drawImage(videoEl, 0, 0, this.blurCanvas.width, this.blurCanvas.height);
      this.blurCtx.restore();

      ctx.clearRect(0, 0, vw, vh);
      ctx.drawImage(this.blurCanvas, 0, 0, vw, vh);

      // 2. Draw crisp center subject with feathered portrait mask (head + shoulders silhouette)
      this.fgCtx.clearRect(0, 0, vw, vh);
      this.fgCtx.save();
      this.fgCtx.filter = filter;
      this.fgCtx.drawImage(videoEl, 0, 0, vw, vh);
      this.fgCtx.restore();

      this.fgCtx.save();
      this.fgCtx.globalCompositeOperation = 'destination-in';
      const grad = this.fgCtx.createRadialGradient(
        vw * 0.5, vh * 0.52, Math.min(vw, vh) * 0.22,
        vw * 0.5, vh * 0.52, Math.min(vw, vh) * 0.52
      );
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(0.68, 'rgba(0,0,0,0.95)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      this.fgCtx.fillStyle = grad;
      this.fgCtx.fillRect(0, 0, vw, vh);
      this.fgCtx.restore();

      ctx.drawImage(this.fgCanvas, 0, 0);
      return this.canvas;
    }

    if (mode === 'studio-vignette') {
      ctx.save();
      ctx.filter = filter;
      ctx.drawImage(videoEl, 0, 0, vw, vh);
      ctx.restore();

      const vig = ctx.createRadialGradient(
        vw * 0.5, vh * 0.45, Math.min(vw, vh) * 0.25,
        vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.65
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(8,12,24,0.62)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, vw, vh);
      return this.canvas;
    }

    if (mode === 'green-screen') {
      // Draw backdrop first
      this._drawVirtualBackdrop(ctx, vw, vh, videoEl);

      // Extract foreground removing green pixels
      this.fgCtx.save();
      this.fgCtx.filter = filter;
      this.fgCtx.drawImage(videoEl, 0, 0, vw, vh);
      this.fgCtx.restore();

      const img = this.fgCtx.getImageData(0, 0, vw, vh);
      const d = img.data;
      const thresh = this.settings.chromaSensitivity;

      for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const maxRB = r > b ? r : b;
        const greenDiff = g - maxRB;
        if (g > 70 && greenDiff > thresh) {
          d[i + 3] = 0;
        } else if (g > 60 && greenDiff > thresh - 16) {
          const alpha = Math.max(0, Math.min(255, Math.round((1 - (greenDiff - (thresh - 16)) / 16) * 255)));
          d[i + 3] = alpha;
          // Mild spill suppression
          d[i + 1] = Math.min(g, maxRB + 10);
        }
      }
      this.fgCtx.putImageData(img, 0, 0);
      ctx.drawImage(this.fgCanvas, 0, 0);
      return this.canvas;
    }

    return videoEl;
  }

  _drawVirtualBackdrop(ctx, vw, vh, videoEl) {
    const style = this.settings.bgStyle;
    if (style === 'blur') {
      this.blurCtx.save();
      this.blurCtx.filter = 'blur(10px) brightness(80%)';
      this.blurCtx.drawImage(videoEl, 0, 0, this.blurCanvas.width, this.blurCanvas.height);
      this.blurCtx.restore();
      ctx.drawImage(this.blurCanvas, 0, 0, vw, vh);
      return;
    }
    const grad = ctx.createLinearGradient(0, 0, vw, vh);
    if (style === 'sunset') {
      grad.addColorStop(0, '#312e81');
      grad.addColorStop(0.5, '#7e22ce');
      grad.addColorStop(1, '#db2777');
    } else if (style === 'dark') {
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#1e293b');
    } else {
      // indigo studio
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(0.5, '#312e81');
      grad.addColorStop(1, '#0f172a');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, vw, vh);
  }
}

window.WebcamFxEngine = WebcamFxEngine;
