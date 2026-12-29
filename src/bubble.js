const videoEl = document.getElementById('bubbleVideo');
const camFrame = document.getElementById('camFrame');
const placeholder = document.getElementById('placeholder');

function applyTheme(t) {
  if (t) document.documentElement.dataset.theme = t;
}
if (window.recorderAPI?.getTheme) {
  window.recorderAPI.getTheme().then(applyTheme).catch(() => {});
  window.recorderAPI.onThemeChanged(applyTheme);
}

let pc = null;

function createPeerConnection() {
  if (pc) {
    try { pc.close(); } catch {}
  }
  pc = new RTCPeerConnection({ iceServers: [] });

  pc.ontrack = (event) => {
    if (event.streams && event.streams[0]) {
      videoEl.srcObject = event.streams[0];
      videoEl.play().catch(() => {});
      placeholder.style.display = 'none';
    }
  };

  pc.onicecandidate = (event) => {
    if (event.candidate) {
      window.recorderAPI.sendWebRTCSignal('main', {
        type: 'candidate',
        candidate: event.candidate.toJSON()
      });
    }
  };
}

window.recorderAPI.onWebRTCSignal(async (msg) => {
  try {
    if (msg.type === 'offer') {
      createPeerConnection();
      await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      window.recorderAPI.sendWebRTCSignal('main', {
        type: 'answer',
        sdp: pc.localDescription.toJSON()
      });
    } else if (msg.type === 'candidate' && pc) {
      await pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
    } else if (msg.type === 'no-camera') {
      videoEl.srcObject = null;
      placeholder.textContent = 'Camera is turned off';
      placeholder.style.display = 'flex';
    }
  } catch (err) {
    console.error('Bubble WebRTC error:', err);
  }
});

window.recorderAPI.onBubbleOptionsUpdated((opts) => {
  if (opts.shape === 'rect') {
    camFrame.classList.add('rounded');
  } else {
    camFrame.classList.remove('rounded');
  }

  const z = Math.max(1.0, Math.min(2.5, Number(opts.zoom) || 1.0));
  const flip = opts.mirror ? -1 : 1;
  videoEl.style.transform = `scaleX(${flip}) scale(${z})`;

  if (!opts.borderColor || opts.borderColor === 'none') {
    camFrame.style.borderWidth = '0px';
  } else {
    camFrame.style.borderWidth = `${opts.borderWidth || 4}px`;
    camFrame.style.borderColor = opts.borderColor;
  }
});

document.getElementById('btnTiny').addEventListener('click', () => {
  window.recorderAPI.resizeBubble(125);
});

document.getElementById('btnSmall').addEventListener('click', () => {
  window.recorderAPI.resizeBubble(170);
});

document.getElementById('btnMed').addEventListener('click', () => {
  window.recorderAPI.resizeBubble(230);
});

document.getElementById('btnLarge').addEventListener('click', () => {
  window.recorderAPI.resizeBubble(310);
});

document.getElementById('btnClose').addEventListener('click', () => {
  window.recorderAPI.closeBubble();
});

// Signal main window that bubble is ready to receive WebRTC offer
window.recorderAPI.sendWebRTCSignal('main', { type: 'bubble-ready' });
