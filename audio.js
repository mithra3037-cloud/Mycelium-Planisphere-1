// audio.js — Procedural Web Audio synthesizer for Mycelium Planisphere

(function () {
  const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.musicMuted = false;
      this.sfxMuted = false;
      this.ambientStarted = false;
      this.lastTick = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicMuted ? 0 : 0.22;
      this.musicGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxMuted ? 0 : 0.38;
      this.sfxGain.connect(this.ctx.destination);

      this._startAmbient();
    }

    _startAmbient() {
      if (!this.ctx || this.ambientStarted) return;
      this.ambientStarted = true;

      // Deep underground cavern chord drone (C2, G2, Eb3)
      const freqs = [65.41, 98.0, 155.56];
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 210;
      filter.connect(this.musicGain);

      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.value = f;
        g.gain.value = idx === 0 ? 0.14 : 0.05;
        osc.connect(g);
        g.connect(filter);
        osc.start();
      });
    }

    toggleMusic() {
      this.musicMuted = !this.musicMuted;
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(this.musicMuted ? 0 : 0.22, this.ctx.currentTime, 0.05);
      }
      return this.musicMuted;
    }

    toggleSFX() {
      this.sfxMuted = !this.sfxMuted;
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setTargetAtTime(this.sfxMuted ? 0 : 0.38, this.ctx.currentTime, 0.04);
      }
      return this.sfxMuted;
    }

    // Backwards-compatible alias
    toggleMute() {
      return this.toggleSFX();
    }

    playWheelTick() {
      if (!this.ctx || this.sfxMuted) return;
      const now = this.ctx.currentTime;
      if (now - this.lastTick < 0.09) return;
      this.lastTick = now;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playLink(combo = 1) {
      if (!this.ctx || this.sfxMuted) return;
      const now = this.ctx.currentTime;
      const freq = PENTATONIC[Math.max(0, Math.min(combo - 1, PENTATONIC.length - 1))];

      const osc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.35);

      sub.type = "triangle";
      sub.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      osc.connect(gain);
      sub.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.6);
      sub.stop(now + 0.6);
    }

    playCycleComplete() {
      if (!this.ctx || this.sfxMuted) return;
      const now = this.ctx.currentTime;
      [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + i * 0.065;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 1.05);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 1.1);
      });
    }

    playPortalOpen() {
      if (!this.ctx || this.sfxMuted) return;
      const now = this.ctx.currentTime;
      [196.0, 293.66, 392.0, 523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + i * 0.08;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.04, t + 0.65);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 1.25);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 1.3);
      });
    }

    playPulse() {
      if (!this.ctx || this.sfxMuted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.65);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.75);
    }

    playHit() {
      if (!this.ctx || this.sfxMuted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.28);
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 320;
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.35);
    }

    playGameOver() {
      if (!this.ctx || this.sfxMuted) return;
      const now = this.ctx.currentTime;
      [220, 196, 164.81, 130.81].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + i * 0.12;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    }
  }

  window.SoundEngine = SoundEngine;
})();
