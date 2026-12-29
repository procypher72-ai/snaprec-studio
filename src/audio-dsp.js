/**
 * SnapRec Studio — Studio Audio DSP Engine
 * Handles dual live VU meters (Mic + System), independent gain sliders,
 * Voice Enhancer EQ presets, Dynamics Compressor, Noise Gate, and Auto-Ducking.
 */
class StudioAudioEngine {
  constructor() {
    this.ctx = null;
    this.dest = null;

    // Preview analysers
    this.previewCtx = null;
    this.micAnalyser = null;
    this.sysAnalyser = null;
    this.micData = null;
    this.sysData = null;

    // Recording graph nodes
    this.micGainNode = null;
    this.micGateNode = null;
    this.sysGainNode = null;
    this.sysDuckNode = null;
    this.recMicAnalyser = null;
    this.recMicData = null;

    this.eqLow = null;
    this.eqMid = null;
    this.eqHigh = null;
    this.highPass = null;
    this.compressor = null;

    // Settings
    this.settings = {
      micVolume: 1.0,       // 0.0 .. 2.0
      sysVolume: 0.85,      // 0.0 .. 2.0
      micMuted: false,
      voicePreset: 'podcast', // 'raw' | 'podcast' | 'crisp' | 'broadcast'
      noiseGate: true,
      noiseGateThreshold: 0.018,
      compressorOn: true,
      autoDucking: false,
      duckAmount: 0.35      // target system volume multiplier when speaking
    };

    this._dspInterval = null;
    this._currentGate = 1.0;
    this._currentDuck = 1.0;
  }

  updateSettings(partial) {
    Object.assign(this.settings, partial);
    this._applyLiveParams();
  }

  _applyLiveParams() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (this.micGainNode) {
      const target = this.settings.micMuted ? 0 : this.settings.micVolume;
      this.micGainNode.gain.setTargetAtTime(target, now, 0.02);
    }

    if (this.sysGainNode) {
      this.sysGainNode.gain.setTargetAtTime(this.settings.sysVolume, now, 0.02);
    }

    this._applyEqPreset(this.settings.voicePreset);
    this._applyCompressor(this.settings.compressorOn);
  }

  _applyEqPreset(preset) {
    if (!this.ctx || !this.highPass || !this.eqLow || !this.eqMid || !this.eqHigh) return;
    const now = this.ctx.currentTime;

    if (preset === 'podcast') {
      this.highPass.frequency.setTargetAtTime(85, now, 0.03);
      this.eqLow.gain.setTargetAtTime(3.2, now, 0.03);
      this.eqMid.gain.setTargetAtTime(-1.2, now, 0.03);
      this.eqHigh.gain.setTargetAtTime(2.6, now, 0.03);
    } else if (preset === 'crisp') {
      this.highPass.frequency.setTargetAtTime(110, now, 0.03);
      this.eqLow.gain.setTargetAtTime(-0.5, now, 0.03);
      this.eqMid.gain.setTargetAtTime(1.5, now, 0.03);
      this.eqHigh.gain.setTargetAtTime(4.0, now, 0.03);
    } else if (preset === 'broadcast') {
      this.highPass.frequency.setTargetAtTime(75, now, 0.03);
      this.eqLow.gain.setTargetAtTime(4.8, now, 0.03);
      this.eqMid.gain.setTargetAtTime(-2.0, now, 0.03);
      this.eqHigh.gain.setTargetAtTime(3.5, now, 0.03);
    } else {
      // raw
      this.highPass.frequency.setTargetAtTime(20, now, 0.03);
      this.eqLow.gain.setTargetAtTime(0, now, 0.03);
      this.eqMid.gain.setTargetAtTime(0, now, 0.03);
      this.eqHigh.gain.setTargetAtTime(0, now, 0.03);
    }
  }

  _applyCompressor(enabled) {
    if (!this.ctx || !this.compressor) return;
    const now = this.ctx.currentTime;
    if (enabled) {
      this.compressor.threshold.setTargetAtTime(-22, now, 0.03);
      this.compressor.knee.setTargetAtTime(18, now, 0.03);
      this.compressor.ratio.setTargetAtTime(4.5, now, 0.03);
      this.compressor.attack.setTargetAtTime(0.005, now, 0.03);
      this.compressor.release.setTargetAtTime(0.18, now, 0.03);
    } else {
      this.compressor.threshold.setTargetAtTime(0, now, 0.03);
      this.compressor.ratio.setTargetAtTime(1, now, 0.03);
    }
  }

  setupPreviewMeters(micStream, screenStream) {
    this.teardownPreviewMeters();
    const hasMic = micStream && micStream.getAudioTracks().length > 0;
    const hasSys = screenStream && screenStream.getAudioTracks().length > 0;
    if (!hasMic && !hasSys) return;

    this.previewCtx = new AudioContext();

    if (hasMic) {
      const mSrc = this.previewCtx.createMediaStreamSource(micStream);
      this.micAnalyser = this.previewCtx.createAnalyser();
      this.micAnalyser.fftSize = 256;
      this.micData = new Uint8Array(this.micAnalyser.frequencyBinCount);
      mSrc.connect(this.micAnalyser);
    }

    if (hasSys) {
      const sysOnly = new MediaStream(screenStream.getAudioTracks());
      const sSrc = this.previewCtx.createMediaStreamSource(sysOnly);
      this.sysAnalyser = this.previewCtx.createAnalyser();
      this.sysAnalyser.fftSize = 256;
      this.sysData = new Uint8Array(this.sysAnalyser.frequencyBinCount);
      sSrc.connect(this.sysAnalyser);
    }
  }

  teardownPreviewMeters() {
    if (this.previewCtx) {
      this.previewCtx.close().catch(() => {});
      this.previewCtx = null;
    }
    this.micAnalyser = null;
    this.sysAnalyser = null;
    this.micData = null;
    this.sysData = null;
  }

  getLevels(micOn, sysOn) {
    const calcRms = (analyser, buf) => {
      if (!analyser || !buf) return 0;
      analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sum += v * v;
      }
      return Math.sqrt(sum / buf.length);
    };

    const micRms = micOn && !this.settings.micMuted ? calcRms(this.micAnalyser, this.micData) : 0;
    const sysRms = sysOn ? calcRms(this.sysAnalyser, this.sysData) : 0;

    return {
      micPct: Math.min(100, Math.round(micRms * 340 * this.settings.micVolume)),
      sysPct: Math.min(100, Math.round(sysRms * 340 * this.settings.sysVolume))
    };
  }

  buildRecordingMix({ micStream, screenStream, micOn, sysOn }) {
    this.stopRecordingMix();

    this.ctx = new AudioContext();
    this.dest = this.ctx.createMediaStreamDestination();
    let hasAnyAudio = false;

    // 1. Microphone DSP Chain: Source -> HighPass -> 3-Band EQ -> Compressor -> Gate -> Gain -> Dest
    if (micOn && micStream && micStream.getAudioTracks().length > 0) {
      const micSource = this.ctx.createMediaStreamSource(micStream);

      this.recMicAnalyser = this.ctx.createAnalyser();
      this.recMicAnalyser.fftSize = 256;
      this.recMicData = new Uint8Array(this.recMicAnalyser.frequencyBinCount);
      micSource.connect(this.recMicAnalyser);

      this.highPass = this.ctx.createBiquadFilter();
      this.highPass.type = 'highpass';
      this.highPass.frequency.value = 85;

      this.eqLow = this.ctx.createBiquadFilter();
      this.eqLow.type = 'lowshelf';
      this.eqLow.frequency.value = 180;

      this.eqMid = this.ctx.createBiquadFilter();
      this.eqMid.type = 'peaking';
      this.eqMid.frequency.value = 600;
      this.eqMid.Q.value = 1.1;

      this.eqHigh = this.ctx.createBiquadFilter();
      this.eqHigh.type = 'highshelf';
      this.eqHigh.frequency.value = 3400;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.micGateNode = this.ctx.createGain();
      this.micGateNode.gain.value = 1.0;

      this.micGainNode = this.ctx.createGain();
      this.micGainNode.gain.value = this.settings.micMuted ? 0 : this.settings.micVolume;

      micSource
        .connect(this.highPass)
        .connect(this.eqLow)
        .connect(this.eqMid)
        .connect(this.eqHigh)
        .connect(this.compressor)
        .connect(this.micGateNode)
        .connect(this.micGainNode)
        .connect(this.dest);

      hasAnyAudio = true;
    }

    // 2. System Audio Chain: Source -> DuckGain -> VolumeGain -> Dest
    if (sysOn && screenStream && screenStream.getAudioTracks().length > 0) {
      const sysOnly = new MediaStream(screenStream.getAudioTracks());
      const sysSource = this.ctx.createMediaStreamSource(sysOnly);

      this.sysDuckNode = this.ctx.createGain();
      this.sysDuckNode.gain.value = 1.0;

      this.sysGainNode = this.ctx.createGain();
      this.sysGainNode.gain.value = this.settings.sysVolume;

      sysSource.connect(this.sysDuckNode).connect(this.sysGainNode).connect(this.dest);
      hasAnyAudio = true;
    }

    this._applyLiveParams();

    // 3. Real-time Noise Gate + Auto-Ducking Loop (50Hz)
    if (this.recMicAnalyser) {
      this._dspInterval = setInterval(() => {
        if (!this.ctx || !this.recMicAnalyser) return;
        this.recMicAnalyser.getByteTimeDomainData(this.recMicData);
        let sum = 0;
        for (let i = 0; i < this.recMicData.length; i++) {
          const v = (this.recMicData[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / this.recMicData.length);
        const now = this.ctx.currentTime;
        const isSpeaking = !this.settings.micMuted && rms > this.settings.noiseGateThreshold;

        // Noise Gate
        if (this.micGateNode) {
          const targetGate = !this.settings.noiseGate || isSpeaking ? 1.0 : 0.08;
          this._currentGate = targetGate > this._currentGate
            ? this._currentGate + (targetGate - this._currentGate) * 0.65
            : this._currentGate + (targetGate - this._currentGate) * 0.12;
          this.micGateNode.gain.setTargetAtTime(this._currentGate, now, 0.025);
        }

        // Auto-Ducking
        if (this.sysDuckNode) {
          const targetDuck = this.settings.autoDucking && isSpeaking ? this.settings.duckAmount : 1.0;
          this._currentDuck = targetDuck < this._currentDuck
            ? this._currentDuck + (targetDuck - this._currentDuck) * 0.35
            : this._currentDuck + (targetDuck - this._currentDuck) * 0.06;
          this.sysDuckNode.gain.setTargetAtTime(this._currentDuck, now, 0.05);
        }
      }, 25);
    }

    return hasAnyAudio ? this.dest.stream.getAudioTracks() : [];
  }

  stopRecordingMix() {
    if (this._dspInterval) {
      clearInterval(this._dspInterval);
      this._dspInterval = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.dest = null;
    this.micGainNode = null;
    this.micGateNode = null;
    this.sysGainNode = null;
    this.sysDuckNode = null;
    this.recMicAnalyser = null;
    this.recMicData = null;
    this.eqLow = null;
    this.eqMid = null;
    this.eqHigh = null;
    this.highPass = null;
    this.compressor = null;
  }
}

window.StudioAudioEngine = StudioAudioEngine;
