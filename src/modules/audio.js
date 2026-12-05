export class RetroAudio {
  constructor(getEnabledFn) {
    this.ctx = null;
    this.getEnabled = getEnabledFn;
    this.masterVolume = 0.6;
    this.isMuted = false;
  }

  setMasterVolume(vol) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
  }

  effectiveScale() {
    if (!this.getEnabled() || this.isMuted) return 0;
    return this.masterVolume;
  }

  ensureContext() {
    if (this.effectiveScale() <= 0) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration, type = 'square', volume = 0.08, delay = 0) {
    const scale = this.effectiveScale();
    const ctx = this.ensureContext();
    if (!ctx || scale <= 0) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(Math.max(0.0005, volume * scale), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playClick() {
    this.playTone(760, 0.03, 'triangle', 0.08, 0);
  }

  playXpChime() {
    // Arpeggio lembut ala startup Windows XP
    const notes = [
      { f: 311.13, d: 0.22, t: 0.0 },
      { f: 466.16, d: 0.22, t: 0.14 },
      { f: 392.0, d: 0.28, t: 0.28 },
      { f: 622.25, d: 0.55, t: 0.44 }
    ];
    notes.forEach((n) => this.playTone(n.f, n.d, 'sine', 0.13, n.t));
  }

  playSpawn() {
    this.playTone(440, 0.08, 'triangle', 0.11, 0);
    this.playTone(660, 0.12, 'triangle', 0.11, 0.06);
  }

  playPinch() {
    this.playTone(980, 0.045, 'square', 0.07, 0);
    this.playTone(1320, 0.045, 'square', 0.06, 0.03);
  }

  playLockComplete() {
    this.playTone(523.25, 0.09, 'triangle', 0.12, 0);
    this.playTone(659.25, 0.09, 'triangle', 0.12, 0.07);
    this.playTone(783.99, 0.18, 'triangle', 0.13, 0.14);
  }

  playConnected() {
    this.playTone(587.33, 0.1, 'sine', 0.12, 0);
    this.playTone(880, 0.16, 'sine', 0.12, 0.1);
  }

  playCountdown(secLeft) {
    const freq = secLeft === 1 ? 1046 : 620;
    this.playTone(freq, 0.11, 'sine', 0.12, 0);
  }

  playShutter() {
    const scale = this.effectiveScale();
    const ctx = this.ensureContext();
    if (!ctx || scale <= 0) return;

    const bufferSize = Math.floor(ctx.sampleRate * 0.11);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;

    const gain = ctx.createGain();
    gain.gain.value = 0.28 * scale;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    this.playTone(180, 0.06, 'sawtooth', 0.09, 0);
  }

  playComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playTone(n, 0.16, 'triangle', 0.11, i * 0.08));
  }
}