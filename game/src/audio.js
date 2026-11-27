// audio.js — every sound in the game, synthesized live with WebAudio.
// One job: gobbles, jumps, pickups, alarms and a little banjo-pluck tune,
// with no audio files and no network. Audio starts only after the player's
// first key press or click (browsers require a user gesture).

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicOn = true;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.4;
    this.master.connect(this.ctx.destination);
    this.startMusic();
  }

  _tone(freq, dur, type = 'sine', volume = 0.5, when = 0, slideTo = null) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  _noise(dur, volume = 0.4, when = 0, lowpass = 1200) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  click() { this._tone(660, 0.07, 'triangle', 0.35); }
  jump() { this._tone(280, 0.16, 'sine', 0.4, 0, 620); }
  dash() { this._noise(0.14, 0.3, 0, 2400); this._tone(520, 0.1, 'sine', 0.25, 0, 900); }
  pickup() { this._tone(880, 0.09, 'triangle', 0.4); this._tone(1318, 0.12, 'triangle', 0.35, 0.08); }
  nearMiss() { this._tone(1568, 0.08, 'sine', 0.3); }

  gobble() {
    // A turkey gobble: fast warbling blips, falling in pitch.
    for (let i = 0; i < 5; i++) {
      this._tone(420 - i * 45, 0.09, 'sawtooth', 0.22, i * 0.085, 300 - i * 30);
    }
  }

  stumble() {
    this._noise(0.18, 0.5, 0, 700);
    this._tone(180, 0.25, 'square', 0.3, 0, 70);
  }

  spotted() {
    // Two-note alarm when the farmer spots the turkey.
    this._tone(740, 0.12, 'square', 0.28);
    this._tone(740, 0.12, 'square', 0.28, 0.16);
    this._tone(988, 0.2, 'square', 0.28, 0.32);
  }

  caught() {
    const notes = [392, 330, 262, 196];
    notes.forEach((n, i) => this._tone(n, 0.28, 'triangle', 0.4, i * 0.22));
    this._noise(0.4, 0.25, 0.1, 500);
  }

  escaped() {
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((n, i) => this._tone(n, 0.22, 'triangle', 0.4, i * 0.11));
    this._tone(1568, 0.5, 'sine', 0.3, 0.6);
  }

  stageClear() {
    this._tone(784, 0.12, 'triangle', 0.35);
    this._tone(988, 0.12, 'triangle', 0.35, 0.1);
    this._tone(1175, 0.2, 'triangle', 0.35, 0.2);
  }

  // A cheerful plucked tune: square-wave melody over a soft triangle bass.
  // Melody: C E G A | G E C D | E G A G | E D C - (C major, autumn fair).
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const melody = [523, 659, 784, 880, 784, 659, 523, 587, 659, 784, 880, 784, 659, 587, 523, 0];
    const bass = [131, 131, 131, 131, 165, 165, 131, 131, 165, 165, 196, 196, 165, 165, 131, 131];
    const stepDur = 0.21;
    this.musicTimer = window.setInterval(() => {
      if (!this.musicOn || !this.ctx) return;
      const i = this.musicStep % melody.length;
      if (melody[i]) this._tone(melody[i], stepDur * 0.9, 'square', 0.07);
      if (bass[i]) this._tone(bass[i], stepDur * 0.95, 'triangle', 0.12);
      this.musicStep++;
    }, stepDur * 1000);
  }

  toggleMusic() {
    this.musicOn = !this.musicOn;
    return this.musicOn;
  }
}
