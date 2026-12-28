(function () {
  'use strict';

  function rndInt(min, max) {
    return Math.floor(min + Math.random() * (max - min + 1));
  }

  class SoundEngine {
    constructor() { this.ctx = null; this.enabled = true; this.started = false; this.droneGain = null; }
    unlock() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        if (!this.started && this.ctx) { this.started = true; this.startAmbience(); }
      } catch (e) {}
    }
    startAmbience() {
      try {
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        this.droneGain = this.ctx.createGain();
        osc1.type = 'sine'; osc1.frequency.value = 65.4;
        osc2.type = 'triangle'; osc2.frequency.value = 98.0;
        filter.type = 'lowpass'; filter.frequency.value = 220;
        this.droneGain.gain.value = this.enabled ? 0.028 : 0;
        osc1.connect(filter); osc2.connect(filter); filter.connect(this.droneGain); this.droneGain.connect(this.ctx.destination);
        osc1.start(); osc2.start();
        setInterval(() => {
          if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
          const notes = [329.6, 392.0, 493.9, 587.3, 659.3];
          this.tone(notes[rndInt(0, notes.length - 1)], 0.55, 'sine', 0.022, 0.06);
        }, 5500);
      } catch (e) {}
    }
    toggle() {
      this.enabled = !this.enabled;
      if (this.droneGain && this.ctx) this.droneGain.gain.setTargetAtTime(this.enabled ? 0.028 : 0, this.ctx.currentTime, 0.1);
      return this.enabled;
    }
    tone(freq, dur, type = 'sine', vol = 0.08, attack = 0.01, slideTo = null) {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + attack);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + dur + 0.02);
      } catch (e) {}
    }
    step() { this.tone(110 + Math.random() * 25, 0.055, 'triangle', 0.022, 0.004, 65); }
    swing() { this.tone(360, 0.12, 'sawtooth', 0.045, 0.005, 130); }
    special() { this.tone(240, 0.25, 'sawtooth', 0.075, 0.005, 620); }
    forge() {
      this.tone(440, 0.16, 'triangle', 0.09, 0.004, 880);
      setTimeout(() => this.tone(660, 0.24, 'sine', 0.08, 0.01, 1320), 90);
    }
    hit() { this.tone(165, 0.11, 'square', 0.06, 0.004, 62); }
    magic() { this.tone(540, 0.22, 'sine', 0.07, 0.01, 920); }
    kiss() { this.tone(720, 0.24, 'sine', 0.07, 0.01, 1140); setTimeout(() => this.tone(1040, 0.2, 'triangle', 0.055, 0.01, 1440), 55); }
    place() { this.tone(260, 0.09, 'triangle', 0.07, 0.005, 390); }
    remove() { this.tone(220, 0.11, 'triangle', 0.065, 0.005, 125); }
    door() { this.tone(190, 0.18, 'sawtooth', 0.04, 0.01, 250); }
    coin() { this.tone(880, 0.12, 'sine', 0.05, 0.005, 1320); }
    raidHorn() { this.tone(146.8, 0.6, 'sawtooth', 0.07, 0.05, 138); setTimeout(() => this.tone(196, 0.7, 'sawtooth', 0.07, 0.05, 185), 250); }
    levelUp() { [392, 493.9, 587.3, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.32, 'triangle', 0.08, 0.01), i * 85)); }
  }

  window.SoundEngine = SoundEngine;
  window.sfx = new SoundEngine();
})();
