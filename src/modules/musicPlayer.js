export const RETRO_TRACKS = [
  {
    id: 'bliss-lofi',
    title: '01. Bliss Morning (XP Lo-Fi)',
    bpm: 84,
    wave: 'triangle',
    padWave: 'sine',
    // Progresi lembut Fmaj7 -> Em7 -> Dm7 -> Cmaj7
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94]
    ],
    melody: [523.25, 0, 440.0, 493.88, 392.0, 0, 329.63, 392.0, 440.0, 0, 349.23, 392.0, 329.63, 0, 261.63, 0]
  },
  {
    id: 'y2k-polaroid',
    title: '02. Polaroid Sunset (Y2K Synth)',
    bpm: 98,
    wave: 'sawtooth',
    padWave: 'triangle',
    chords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [130.81, 196.0, 261.63],
      [196.0, 246.94, 293.66]
    ],
    melody: [440.0, 523.25, 659.25, 523.25, 440.0, 349.23, 440.0, 523.25, 392.0, 523.25, 659.25, 587.33, 493.88, 392.0, 493.88, 587.33]
  },
  {
    id: 'arcade-chill',
    title: '03. Kandra Arcade (8-Bit Chill)',
    bpm: 108,
    wave: 'square',
    padWave: 'triangle',
    chords: [
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63]
    ],
    melody: [523.25, 659.25, 783.99, 0, 587.33, 493.88, 587.33, 0, 523.25, 440.0, 523.25, 659.25, 440.0, 349.23, 523.25, 0]
  }
];

export class RetroMusicPlayer {
  constructor(vizCanvas, onStateChange) {
    this.vizCanvas = vizCanvas;
    this.vizCtx = vizCanvas ? vizCanvas.getContext('2d') : null;
    this.onStateChange = onStateChange;

    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.freqData = null;

    this.trackIdx = 0;
    this.stepIdx = 0;
    this.timerId = null;
    this.isPlaying = false;
    this.volume = 0.6;
    this.isMuted = false;

    this.drawIdleVisualizer();
  }

  ensureAudio() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.applyGain();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  applyGain() {
    if (!this.masterGain || !this.ctx) return;
    const target = this.isMuted ? 0 : this.volume * 0.22;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.applyGain();
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    this.applyGain();
  }

  getCurrentTrack() {
    return RETRO_TRACKS[this.trackIdx];
  }

  playStep() {
    if (!this.isPlaying || !this.ctx) return;
    const track = this.getCurrentTrack();
    const now = this.ctx.currentTime;
    const stepSec = 60 / track.bpm / 2;

    // Setiap 4 langkah, mainkan chord lembut
    if (this.stepIdx % 4 === 0) {
      const chordIdx = Math.floor(this.stepIdx / 4) % track.chords.length;
      const chord = track.chords[chordIdx];
      chord.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = track.padWave;
        osc.frequency.setValueAtTime(freq, now);
        filter.type = 'lowpass';
        filter.frequency.value = 1100;

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + stepSec * 3.8);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + stepSec * 4);
      });
    }

    // Mainkan melodi
    const melFreq = track.melody[this.stepIdx % track.melody.length];
    if (melFreq > 0) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = track.wave;
      osc.frequency.setValueAtTime(melFreq, now);
      filter.type = 'lowpass';
      filter.frequency.value = track.wave === 'sawtooth' ? 1400 : 2200;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + stepSec * 0.92);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + stepSec);
    }

    this.stepIdx = (this.stepIdx + 1) % 16;
  }

  play() {
    this.ensureAudio();
    this.stopTimer();
    this.isPlaying = true;
    const track = this.getCurrentTrack();
    const intervalMs = (60 / track.bpm / 2) * 1000;
    this.playStep();
    this.timerId = setInterval(() => this.playStep(), intervalMs);
    this.onStateChange?.(this.getState());
  }

  pause() {
    this.isPlaying = false;
    this.stopTimer();
    this.drawIdleVisualizer();
    this.onStateChange?.(this.getState());
  }

  toggle() {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  next() {
    this.trackIdx = (this.trackIdx + 1) % RETRO_TRACKS.length;
    this.stepIdx = 0;
    if (this.isPlaying) this.play();
    else this.onStateChange?.(this.getState());
  }

  prev() {
    this.trackIdx = (this.trackIdx - 1 + RETRO_TRACKS.length) % RETRO_TRACKS.length;
    this.stepIdx = 0;
    if (this.isPlaying) this.play();
    else this.onStateChange?.(this.getState());
  }

  stopTimer() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  getState() {
    const track = this.getCurrentTrack();
    return {
      isPlaying: this.isPlaying,
      trackIndex: this.trackIdx,
      track,
      trackTitle: track?.title || 'XP Breeze',
      volume: this.volume,
      isMuted: this.isMuted
    };
  }

  drawIdleVisualizer() {
    if (!this.vizCtx) return;
    const ctx = this.vizCtx;
    const w = this.vizCanvas.width;
    const h = this.vizCanvas.height;
    ctx.fillStyle = '#080d12';
    ctx.fillRect(0, 0, w, h);

    const bars = 20;
    const gap = 3;
    const barW = (w - gap * (bars + 1)) / bars;
    ctx.fillStyle = '#1e3a2f';
    for (let i = 0; i < bars; i++) {
      ctx.fillRect(gap + i * (barW + gap), h - 6, barW, 4);
    }
  }

  renderVisualizer() {
    if (!this.vizCtx || !this.isPlaying || !this.analyser || !this.freqData) return;
    this.analyser.getByteFrequencyData(this.freqData);

    const ctx = this.vizCtx;
    const w = this.vizCanvas.width;
    const h = this.vizCanvas.height;
    ctx.fillStyle = '#080d12';
    ctx.fillRect(0, 0, w, h);

    const bars = 20;
    const gap = 3;
    const barW = (w - gap * (bars + 1)) / bars;

    for (let i = 0; i < bars; i++) {
      const val = this.freqData[i] || 0;
      const barH = Math.max(4, Math.round((val / 255) * (h - 6)));
      const x = gap + i * (barW + gap);
      const y = h - barH - 2;

      const grad = ctx.createLinearGradient(0, y, 0, h);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(0.5, '#a7f432');
      grad.addColorStop(1, '#16a34a');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, barW, barH);
    }
  }
}