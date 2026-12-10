// Efectos de sonido sintetizados con Web Audio API (sin archivos externos,
// así no hay que licenciar ni descargar nada). Se crean/resuman en el primer
// toque del usuario para respetar las políticas de autoplay del navegador.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ctx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  _tone(freq, startTime, duration, type = 'sine', peakGain = 0.22) {
    const ctx = this._ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  bounce() {
    if (this.muted) return;
    const ctx = this._ctx();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.09);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  score() {
    if (this.muted) return;
    const ctx = this._ctx();
    const t = ctx.currentTime;
    this._tone(523.25, t, 0.14, 'triangle', 0.2);
    this._tone(659.25, t + 0.08, 0.14, 'triangle', 0.2);
    this._tone(784.0, t + 0.16, 0.22, 'triangle', 0.22);
  }

  buzzer() {
    if (this.muted) return;
    const ctx = this._ctx();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.05);
    gain.gain.setValueAtTime(0.25, t + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.75);
  }

  whistle() {
    if (this.muted) return;
    const ctx = this._ctx();
    const t = ctx.currentTime;
    this._tone(1800, t, 0.2, 'square', 0.08);
  }
}

export const sfx = new SoundFX();
