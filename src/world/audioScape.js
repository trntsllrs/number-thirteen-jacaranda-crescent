export class AustralianSoundscape {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.windGain = null;
    this.lastCueKey = '';
  }

  toggle() {
    if (!this.enabled) {
      this.init();
      this.enabled = true;
    } else {
      this.enabled = false;
      if (this.ctx) {
        this.ctx.suspend();
      }
    }
    return this.enabled;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.startBreezeBed();
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  startBreezeBed() {
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.05;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.28;

    whiteNoise.connect(filter);
    filter.connect(this.windGain);
    this.windGain.connect(this.ctx.destination);
    whiteNoise.start(0);
  }

  update(minutes, windStrength = 0.5) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;

    if (this.windGain) {
      this.windGain.gain.setTargetAtTime(0.15 + windStrength * 0.25, this.ctx.currentTime, 0.5);
    }

    const hour = Math.floor(minutes / 60);
    const minuteSlot = Math.floor(minutes % 60);

    if (hour === 4 && minuteSlot % 12 === 0) {
      const key = `truck-${minuteSlot}`;
      if (this.lastCueKey !== key) {
        this.lastCueKey = key;
        this.playReverseBeep();
      }
    }

    if ((hour === 6 || hour === 7) && minuteSlot % 10 === 0) {
      const key = `magpie-${hour}-${minuteSlot}`;
      if (this.lastCueKey !== key) {
        this.lastCueKey = key;
        this.playMagpieWarble();
      }
    }

    if (hour === 18 && minuteSlot % 15 === 0) {
      const key = `milk-${minuteSlot}`;
      if (this.lastCueKey !== key) {
        this.lastCueKey = key;
        this.playGlassClink();
      }
    }
  }

  playMagpieWarble() {
    const now = this.ctx.currentTime;
    const notes = [620, 880, 740, 1040, 690, 920];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.11;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t + 0.08);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.11);
    });
  }

  playReverseBeep() {
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.45;
      osc.frequency.setValueAtTime(1150, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.03, t + 0.02);
      gain.gain.linearRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    }
  }

  playGlassClink() {
    const now = this.ctx.currentTime;
    [2200, 2780].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.035, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }
}
