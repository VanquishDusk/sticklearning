/* Stick Legends — fully synthesized sound effects + music (no audio files needed) */
(function () {
  'use strict';
  const SL = window.SL;

  const A = (SL.Audio = {
    ctx: null,
    ready: false,
    muted: false,
    musicOn: true,
    lastPlay: {},
    track: null,
    wanted: null,

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      let ctx;
      try { ctx = new AC(); } catch (e) { return; }
      this.ctx = ctx;
      try { this.muted = localStorage.getItem('sl_muted') === '1'; } catch (e) { /* ignore */ }

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 12;
      comp.ratio.value = 5;
      comp.attack.value = 0.003;
      comp.release.value = 0.2;
      comp.connect(ctx.destination);

      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(comp);

      this.sfx = ctx.createGain();
      this.sfx.gain.value = 0.9;
      this.sfx.connect(this.master);

      this.music = ctx.createGain();
      this.music.gain.value = 0.3;
      this.music.connect(this.master);

      // white noise buffer reused by every noisy sound
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;

      // cheap generated reverb
      this.verb = ctx.createConvolver();
      this.verb.buffer = impulse(ctx, 2.2, 2.8);
      const vg = ctx.createGain();
      vg.gain.value = 0.32;
      this.verb.connect(vg);
      vg.connect(this.master);

      this.ready = true;
      if (this.wanted) this.playMusic(this.wanted, true);
    },

    toggleMute() {
      this.muted = !this.muted;
      try { localStorage.setItem('sl_muted', this.muted ? '1' : '0'); } catch (e) { /* ignore */ }
      if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.05);
    },

    /** n: an optional extra for sounds that take one (the note of a music-box tinkle) */
    play(name, v, n) {
      if (!this.ready || this.muted) return;
      const fn = SFX[name];
      if (!fn) return;
      const now = this.ctx.currentTime;
      // throttle identical sounds stacking in the same instant
      if (this.lastPlay[name] && now - this.lastPlay[name] < 0.028) return;
      this.lastPlay[name] = now;
      try { fn(now, v === undefined ? 1 : v, n); } catch (e) { /* never let audio crash the game */ }
    },

    // ---------- primitives ----------
    noise(t, dur, o) {
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = o.type || 'bandpass';
      f.frequency.setValueAtTime(o.f0 || 1000, t);
      if (o.f1) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t + dur);
      f.Q.value = o.q || 1;
      const g = ctx.createGain();
      const gain = o.gain || 0.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + (o.attack || 0.005));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f);
      f.connect(g);
      g.connect(o.dest || this.sfx);
      if (o.verb) {
        const s = ctx.createGain();
        s.gain.value = o.verb;
        g.connect(s);
        s.connect(this.verb);
      }
      src.start(t, Math.random() * 1.5);
      src.stop(t + dur + 0.05);
    },

    tone(t, dur, o) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(o.f0 || 440, t);
      if (o.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(10, o.f1), t + (o.slide || dur));
      if (o.detune) osc.detune.value = o.detune;
      const g = ctx.createGain();
      const gain = o.gain || 0.3;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + (o.attack || 0.004));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      let out = g;
      osc.connect(g);
      if (o.lp) {
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(o.lp, t);
        if (o.lp1) f.frequency.exponentialRampToValueAtTime(o.lp1, t + dur);
        f.Q.value = o.q || 0.7;
        g.connect(f);
        out = f;
      }
      out.connect(o.dest || this.sfx);
      if (o.verb) {
        const s = ctx.createGain();
        s.gain.value = o.verb;
        out.connect(s);
        s.connect(this.verb);
      }
      osc.start(t);
      osc.stop(t + dur + 0.05);
    },

    // ---------- music ----------
    playMusic(name, force) {
      this.wanted = name;
      if (!this.ready) return;
      if (this.track && this.track.name === name && !force) return;
      this.stopMusic();
      const tr = TRACKS[name];
      if (!tr) return;
      const mg = this.ctx.createGain();
      mg.gain.value = 0.0001;
      mg.gain.exponentialRampToValueAtTime(1, this.ctx.currentTime + 0.8);
      mg.connect(this.music);
      this.track = { name, def: tr, step: 0, next: this.ctx.currentTime + 0.08, out: mg };
      const self = this;
      this.track.timer = setInterval(function () { self.schedule(); }, 25);
    },

    stopMusic(fade) {
      if (!this.track) return;
      const tr = this.track;
      clearInterval(tr.timer);
      const t = this.ctx.currentTime;
      tr.out.gain.cancelScheduledValues(t);
      tr.out.gain.setValueAtTime(tr.out.gain.value || 1, t);
      tr.out.gain.exponentialRampToValueAtTime(0.0001, t + (fade || 0.6));
      setTimeout(function () { try { tr.out.disconnect(); } catch (e) { /* ignore */ } }, 1500);
      this.track = null;
    },

    schedule() {
      const tr = this.track;
      if (!tr || !this.ctx) return;
      const ahead = this.ctx.currentTime + 0.15;
      const sd = 60 / tr.def.bpm / 4;
      while (tr.next < ahead) {
        if (!this.muted && this.musicOn) {
          try { tr.def.step(tr.step, tr.next, tr.out, sd); } catch (e) { /* ignore */ }
        }
        tr.next += sd;
        tr.step++;
      }
    },
  });

  function impulse(ctx, secs, decay) {
    const rate = ctx.sampleRate, len = Math.floor(rate * secs);
    const b = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }

  // ---------------- sound effects ----------------
  const N = (t, d, o) => A.noise(t, d, o);
  const T = (t, d, o) => A.tone(t, d, o);

  const SFX = {
    swing(t, v) { N(t, 0.16, { type: 'bandpass', f0: 600, f1: 2400, q: 1.2, gain: 0.22 * v, attack: 0.02 }); },
    whoosh(t, v) { N(t, 0.3, { type: 'bandpass', f0: 300, f1: 2600, q: 0.9, gain: 0.3 * v, attack: 0.05 }); },
    jump(t) { N(t, 0.14, { type: 'bandpass', f0: 500, f1: 1400, q: 1, gain: 0.12, attack: 0.01 }); },
    land(t) { T(t, 0.12, { f0: 120, f1: 50, gain: 0.25 }); N(t, 0.1, { type: 'lowpass', f0: 600, gain: 0.15 }); },
    dash(t) {
      N(t, 0.22, { type: 'bandpass', f0: 1800, f1: 500, q: 1.5, gain: 0.3, attack: 0.01 });
      T(t, 0.15, { type: 'sine', f0: 900, f1: 300, gain: 0.06 });
    },
    hit(t, v) {
      v = v || 1;
      N(t, 0.12 + 0.08 * v, { type: 'bandpass', f0: 2200, f1: 400, q: 0.8, gain: 0.5 * Math.min(1.4, v) });
      T(t, 0.18 + 0.1 * v, { f0: 160, f1: 40, gain: 0.55 * Math.min(1.4, v) });
    },
    heavy(t, v) {
      N(t, 0.35, { type: 'lowpass', f0: 3000, f1: 200, gain: 0.7, verb: 0.3 });
      T(t, 0.4, { f0: 110, f1: 30, gain: 0.8 });
      T(t, 0.08, { type: 'square', f0: 220, f1: 80, gain: 0.12 });
    },
    block(t) {
      T(t, 0.18, { type: 'triangle', f0: 1400, f1: 900, gain: 0.18, verb: 0.2 });
      T(t, 0.12, { type: 'square', f0: 700, gain: 0.05 });
      N(t, 0.06, { type: 'highpass', f0: 3000, gain: 0.2 });
    },
    clash(t) {
      T(t, 0.6, { type: 'triangle', f0: 1900, f1: 1700, gain: 0.25, verb: 0.6 });
      T(t, 0.5, { type: 'triangle', f0: 2550, f1: 2400, gain: 0.15, verb: 0.6 });
      N(t, 0.25, { type: 'highpass', f0: 2000, gain: 0.5 });
      T(t, 0.3, { f0: 140, f1: 40, gain: 0.6 });
    },
    fire(t, v) {
      v = v || 1;
      N(t, 0.45, { type: 'lowpass', f0: 1600, f1: 300, q: 0.6, gain: 0.35 * v, attack: 0.02 });
      N(t, 0.25, { type: 'bandpass', f0: 4000, f1: 1200, q: 2, gain: 0.08 * v });
      T(t, 0.3, { f0: 90, f1: 50, gain: 0.25 * v });
    },
    fireball(t) {
      N(t, 0.35, { type: 'bandpass', f0: 700, f1: 2400, q: 0.8, gain: 0.35, attack: 0.02 });
      T(t, 0.25, { type: 'sawtooth', f0: 120, f1: 70, gain: 0.08, lp: 600 });
    },
    boom(t, v) {
      v = v || 1;
      N(t, 1.2, { type: 'lowpass', f0: 2500, f1: 80, q: 0.5, gain: 0.8 * v, verb: 0.4 });
      T(t, 0.9, { f0: 90, f1: 25, gain: 0.9 * v });
      N(t, 0.15, { type: 'highpass', f0: 1500, gain: 0.35 * v });
    },
    ice(t, v) {
      v = v || 1;
      for (let i = 0; i < 3; i++) T(t + i * 0.025, 0.25, { type: 'sine', f0: 2200 + Math.random() * 1800, gain: 0.07 * v, verb: 0.4 });
      N(t, 0.08, { type: 'highpass', f0: 4000, gain: 0.25 * v });
    },
    shard(t) {
      N(t, 0.12, { type: 'bandpass', f0: 5000, f1: 2500, q: 2, gain: 0.22 });
      T(t, 0.12, { type: 'triangle', f0: 3000, f1: 1800, gain: 0.05 });
    },
    shatter(t, v) {
      v = v || 1;
      for (let i = 0; i < 7; i++) {
        const dt = i * 0.018 + Math.random() * 0.02;
        N(t + dt, 0.06, { type: 'highpass', f0: 3000 + Math.random() * 4000, gain: 0.25 * v });
        T(t + dt, 0.3, { type: 'sine', f0: 1800 + Math.random() * 3200, gain: 0.05 * v, verb: 0.5 });
      }
      T(t, 0.3, { f0: 140, f1: 50, gain: 0.4 * v });
    },
    freeze(t) {
      N(t, 0.6, { type: 'bandpass', f0: 6000, f1: 1500, q: 3, gain: 0.25, attack: 0.05, verb: 0.4 });
      T(t, 0.6, { type: 'sine', f0: 1200, f1: 2400, gain: 0.08, verb: 0.5 });
    },
    zap(t, v) {
      v = v || 1;
      T(t, 0.12, { type: 'sawtooth', f0: 2400, f1: 600, gain: 0.08 * v, lp: 5000 });
      N(t, 0.1, { type: 'highpass', f0: 4000, gain: 0.3 * v });
      T(t + 0.03, 0.08, { type: 'square', f0: 1800, f1: 900, gain: 0.04 * v, lp: 4000 });
    },
    crackle(t, v) {
      v = v || 1;
      for (let i = 0; i < 6; i++) N(t + i * 0.03 + Math.random() * 0.02, 0.03, { type: 'highpass', f0: 2500 + Math.random() * 4000, gain: 0.22 * v });
    },
    thunder(t, v) {
      v = v || 1;
      N(t, 0.08, { type: 'highpass', f0: 2000, gain: 0.6 * v });
      T(t, 0.1, { type: 'sawtooth', f0: 3000, f1: 400, gain: 0.12 * v, lp: 6000 });
      N(t + 0.03, 1.6, { type: 'lowpass', f0: 1800, f1: 60, q: 0.4, gain: 0.85 * v, verb: 0.6 });
      T(t + 0.03, 1.2, { f0: 70, f1: 28, gain: 0.8 * v });
      for (let i = 0; i < 4; i++) N(t + 0.2 + i * 0.13 + Math.random() * 0.06, 0.25, { type: 'lowpass', f0: 600, gain: 0.3 * v, verb: 0.5 });
    },
    rock(t, v) {
      v = v || 1;
      T(t, 0.2, { f0: 140, f1: 55, gain: 0.55 * v });
      N(t, 0.18, { type: 'lowpass', f0: 1400, f1: 300, gain: 0.45 * v });
      for (let i = 0; i < 3; i++) N(t + 0.04 + i * 0.03, 0.05, { type: 'bandpass', f0: 800 + Math.random() * 900, q: 2, gain: 0.18 * v });
    },
    crumble(t, v) {
      v = v || 1;
      for (let i = 0; i < 8; i++) N(t + i * 0.035 + Math.random() * 0.03, 0.08, { type: 'bandpass', f0: 400 + Math.random() * 1200, q: 1.5, gain: 0.2 * v });
      N(t, 0.6, { type: 'lowpass', f0: 500, f1: 120, gain: 0.3 * v });
    },
    quake(t, v) {
      v = v || 1;
      T(t, 1.4, { f0: 48, f1: 30, gain: 0.9 * v, verb: 0.3 });
      N(t, 1.4, { type: 'lowpass', f0: 380, f1: 90, q: 0.6, gain: 0.75 * v, attack: 0.05, verb: 0.4 });
      for (let i = 0; i < 6; i++) N(t + 0.1 + i * 0.16, 0.12, { type: 'bandpass', f0: 300 + Math.random() * 500, q: 1, gain: 0.25 * v });
    },
    clang(t, v) {
      v = v || 1;
      T(t, 0.4, { type: 'triangle', f0: 620, f1: 560, gain: 0.18 * v, verb: 0.4 });
      T(t, 0.3, { type: 'square', f0: 930, gain: 0.05 * v, lp: 2400 });
      T(t, 0.25, { f0: 130, f1: 50, gain: 0.5 * v });
      N(t, 0.08, { type: 'bandpass', f0: 2400, q: 1, gain: 0.3 * v });
    },
    teleport(t) {
      T(t, 0.3, { type: 'sine', f0: 2400, f1: 300, gain: 0.12, verb: 0.4 });
      N(t, 0.2, { type: 'highpass', f0: 5000, gain: 0.15 });
    },
    slash(t) {
      N(t, 0.18, { type: 'bandpass', f0: 3500, f1: 900, q: 1.4, gain: 0.35, attack: 0.008 });
      T(t, 0.2, { type: 'triangle', f0: 2600, f1: 1200, gain: 0.05 });
    },
    charge(t, v) {
      T(t, 0.9 * (v || 1), { type: 'sawtooth', f0: 80, f1: 640, gain: 0.12, lp: 400, lp1: 3000 });
      N(t, 0.9 * (v || 1), { type: 'bandpass', f0: 400, f1: 3000, q: 2, gain: 0.12, attack: 0.4 });
    },
    ultStart(t) {
      T(t, 1.2, { type: 'sawtooth', f0: 55, f1: 110, gain: 0.25, lp: 300, lp1: 2400, verb: 0.5 });
      T(t, 1.2, { type: 'sawtooth', f0: 82.5, f1: 165, gain: 0.18, lp: 300, lp1: 2400 });
      N(t, 0.5, { type: 'highpass', f0: 3000, f1: 8000, gain: 0.3, verb: 0.6 });
      T(t, 0.6, { type: 'triangle', f0: 1320, gain: 0.1, verb: 0.8 });
    },
    screech(t) {
      T(t, 0.9, { type: 'sawtooth', f0: 1500, f1: 900, gain: 0.12, lp: 4000, verb: 0.6 });
      T(t + 0.05, 0.8, { type: 'square', f0: 1580, f1: 700, gain: 0.05, lp: 3000, verb: 0.5 });
      N(t, 0.9, { type: 'bandpass', f0: 3000, f1: 1500, q: 4, gain: 0.15, verb: 0.5 });
    },
    ko(t) {
      N(t, 2.2, { type: 'lowpass', f0: 3000, f1: 60, gain: 0.9, verb: 0.8 });
      T(t, 1.6, { f0: 70, f1: 20, gain: 1 });
      T(t, 1.4, { type: 'triangle', f0: 440, f1: 220, gain: 0.12, verb: 0.9 });
    },
    taiko(t, v) {
      T(t, 0.5, { f0: 130, f1: 55, gain: 0.8 * (v || 1), verb: 0.4 });
      N(t, 0.08, { type: 'lowpass', f0: 1200, gain: 0.3 * (v || 1) });
    },
    sonic(t, v) {
      T(t, 0.28, { type: 'sine', f0: 520, f1: 1500, gain: 0.14 * v, verb: 0.3 });
      T(t, 0.28, { type: 'triangle', f0: 780, f1: 2200, gain: 0.06 * v, verb: 0.3 });
      N(t, 0.2, { type: 'bandpass', f0: 1200, f1: 3200, q: 3, gain: 0.12 * v });
    },
    scream(t, v) {
      T(t, 0.7 * v, { type: 'sawtooth', f0: 880, f1: 1300, gain: 0.09, lp: 3500, verb: 0.5, attack: 0.04 });
      T(t, 0.7 * v, { type: 'square', f0: 1320, f1: 1760, gain: 0.04, lp: 4000, attack: 0.04 });
      N(t, 0.7 * v, { type: 'bandpass', f0: 2400, f1: 1800, q: 1.2, gain: 0.3, attack: 0.04, verb: 0.4 });
    },
    beat(t, v) {
      T(t, 0.32, { f0: 150, f1: 40, gain: 0.85 * (v || 1) });
      N(t, 0.05, { type: 'highpass', f0: 2500, gain: 0.15 * (v || 1) });
    },
    bass(t, v) {
      T(t, 1.1, { f0: 90, f1: 28, gain: 0.95 * (v || 1), verb: 0.3 });
      T(t, 0.9, { type: 'sawtooth', f0: 60, f1: 30, gain: 0.18 * (v || 1), lp: 300 });
      N(t, 0.4, { type: 'lowpass', f0: 800, f1: 100, gain: 0.4 * (v || 1) });
    },
    knife(t, v) {
      T(t, 0.35, { type: 'triangle', f0: 3600, f1: 3000, gain: 0.08 * (v || 1), verb: 0.3 });
      N(t, 0.12, { type: 'highpass', f0: 5000, gain: 0.22 * (v || 1) });
    },
    slice(t, v) {
      N(t, 0.1, { type: 'bandpass', f0: 6000, f1: 2000, q: 1.5, gain: 0.4 * (v || 1), attack: 0.004 });
      T(t, 0.08, { type: 'sawtooth', f0: 2200, f1: 900, gain: 0.05 * (v || 1), lp: 6000 });
    },
    throw(t, v) {
      N(t, 0.18, { type: 'bandpass', f0: 2500, f1: 5000, q: 2, gain: 0.2 * (v || 1), attack: 0.01 });
    },
    gun(t, v) {
      v = v || 1;
      N(t, 0.09, { type: 'bandpass', f0: 2600, f1: 700, q: 0.8, gain: 0.42 * v, attack: 0.002 });
      T(t, 0.08, { f0: 260, f1: 70, gain: 0.3 * v });
    },
    shotgun(t, v) {
      v = v || 1;
      N(t, 0.32, { type: 'lowpass', f0: 3200, f1: 300, gain: 0.7 * v, attack: 0.002, verb: 0.3 });
      T(t, 0.25, { f0: 140, f1: 38, gain: 0.7 * v });
      N(t + 0.18, 0.06, { type: 'highpass', f0: 3000, gain: 0.12 * v });
      N(t + 0.27, 0.05, { type: 'highpass', f0: 2500, gain: 0.12 * v });
    },
    boing(t, v) {
      v = v || 1;
      T(t, 0.32, { type: 'sine', f0: 180, f1: 620, gain: 0.22 * v });
      T(t, 0.32, { type: 'triangle', f0: 360, f1: 1100, gain: 0.05 * v });
    },
    rocket(t, v) {
      v = v || 1;
      N(t, 0.6, { type: 'bandpass', f0: 500, f1: 2400, q: 0.7, gain: 0.4 * v, attack: 0.02, verb: 0.3 });
      T(t, 0.3, { type: 'sawtooth', f0: 90, f1: 220, gain: 0.08 * v, lp: 900 });
    },
    thunk(t, v) {
      v = v || 1;
      T(t, 0.14, { f0: 220, f1: 90, gain: 0.45 * v });
      N(t, 0.06, { type: 'lowpass', f0: 1500, gain: 0.25 * v });
    },
    timestop(t, v) {
      // a deep reversed swell and a clock that stops
      T(t, 0.9, { type: 'sawtooth', f0: 60, f1: 30, gain: 0.25 * (v || 1), lp: 500, attack: 0.3, verb: 0.6 });
      N(t, 0.9, { type: 'bandpass', f0: 3000, f1: 200, q: 1.2, gain: 0.25 * (v || 1), attack: 0.5, verb: 0.6 });
      T(t + 0.9, 0.05, { type: 'square', f0: 1800, gain: 0.08, lp: 5000 });
    },
    timeresume(t, v) {
      N(t, 0.5, { type: 'bandpass', f0: 200, f1: 3000, q: 1.2, gain: 0.25 * (v || 1), verb: 0.4 });
      T(t, 0.4, { type: 'sine', f0: 200, f1: 600, gain: 0.15 * (v || 1) });
    },
    tick(t, v) { T(t, 0.04, { type: 'square', f0: 2200, gain: 0.06 * (v || 1), lp: 6000, verb: 0.3 }); },
    coin(t, v) {
      T(t, 0.12, { type: 'square', f0: 1320, gain: 0.05 * (v || 1), lp: 5000 });
      T(t + 0.07, 0.3, { type: 'square', f0: 1980, gain: 0.05 * (v || 1), lp: 5000, verb: 0.3 });
    },
    chip(t, v) { T(t, 0.05, { type: 'triangle', f0: 2600, f1: 2000, gain: 0.08 * (v || 1) }); N(t, 0.03, { type: 'highpass', f0: 4000, gain: 0.08 * (v || 1) }); },
    card(t, v) { N(t, 0.08, { type: 'bandpass', f0: 3500, f1: 1500, q: 2, gain: 0.25 * (v || 1), attack: 0.005 }); },
    dice(t, v) { for (let i = 0; i < 3; i++) N(t + i * 0.05, 0.03, { type: 'bandpass', f0: 1800 + i * 300, q: 4, gain: 0.25 * (v || 1) }); },
    reel(t, v) { T(t, 0.06, { type: 'square', f0: 660, gain: 0.05 * (v || 1), lp: 3000 }); T(t, 0.12, { f0: 120, f1: 60, gain: 0.3 * (v || 1) }); },
    jackpot(t, v) {
      [0, 4, 7, 12, 16, 19, 24].forEach(function (n, i) { T(t + i * 0.06, 0.5, { type: 'square', f0: 523 * Math.pow(2, n / 12), gain: 0.05 * (v || 1), lp: 5000, verb: 0.5 }); });
    },
    crunch(t, v) {
      // bone: a dry crack and a few splinters
      v = v || 1;
      N(t, 0.05, { type: 'highpass', f0: 1800, gain: 0.35 * v, attack: 0.002 });
      for (let i = 0; i < 3; i++) N(t + 0.02 + i * 0.025, 0.025, { type: 'bandpass', f0: 2400 - i * 500, q: 5, gain: 0.25 * v });
      T(t, 0.07, { f0: 260, f1: 90, gain: 0.2 * v });
    },
    palm(t, v) {
      // a clean open-hand smack with a deep thump under it
      v = v || 1;
      N(t, 0.04, { type: 'bandpass', f0: 2600, q: 1.2, gain: 0.45 * v, attack: 0.001 });
      T(t, 0.18, { f0: 140, f1: 45, gain: 0.45 * v });
    },
    flap(t, v) {
      // a heavy wingbeat: a soft low whump of air
      v = v || 1;
      N(t, 0.24, { type: 'lowpass', f0: 1100, f1: 180, q: 0.7, gain: 0.34 * v, attack: 0.03 });
      T(t, 0.16, { f0: 95, f1: 48, gain: 0.18 * v });
    },
    hiss(t, v) {
      // a snake: a long breathy hiss
      v = v || 1;
      N(t, 0.45, { type: 'highpass', f0: 4200, gain: 0.16 * v, attack: 0.05 });
      N(t, 0.35, { type: 'bandpass', f0: 6500, q: 2, gain: 0.08 * v, attack: 0.04 });
    },
    chomp(t, v) {
      // jaws snapping shut
      v = v || 1;
      N(t, 0.04, { type: 'bandpass', f0: 1400, q: 3, gain: 0.35 * v, attack: 0.002 });
      T(t, 0.09, { f0: 180, f1: 60, gain: 0.3 * v });
      N(t + 0.03, 0.03, { type: 'highpass', f0: 2600, gain: 0.2 * v });
    },
    slide(t, v, n) {
      // a slide whistle: up (n > 0) or down
      v = v || 1;
      const up = !(n < 0);
      T(t, 0.42, { type: 'sine', f0: up ? 380 : 1500, f1: up ? 1500 : 320, gain: 0.12 * v, verb: 0.2 });
    },
    bonk(t, v) {
      // a cartoon mallet on a head: a hollow wooden knock with a ring
      v = v || 1;
      T(t, 0.12, { type: 'square', f0: 520, f1: 180, gain: 0.16 * v, lp: 1800 });
      T(t, 0.35, { type: 'sine', f0: 820, gain: 0.06 * v, verb: 0.4 });
      N(t, 0.04, { type: 'lowpass', f0: 1600, gain: 0.3 * v, attack: 0.002 });
    },
    zip(t, v) {
      // zooming off: a fast rising whistle
      v = v || 1;
      T(t, 0.18, { type: 'triangle', f0: 600, f1: 2600, gain: 0.08 * v, lp: 5000 });
      N(t, 0.12, { type: 'bandpass', f0: 3000, q: 1, gain: 0.08 * v });
    },
    fuse(t, v) {
      // a lit fuse fizzing
      v = v || 1;
      N(t, 0.6, { type: 'highpass', f0: 5200, gain: 0.08 * v, attack: 0.01 });
    },
    honkhonk(t, v) {
      // a bicycle horn, twice
      v = v || 1;
      for (const d of [0, 0.16]) T(t + d, 0.12, { type: 'sawtooth', f0: 420, f1: 380, gain: 0.09 * v, lp: 1800 });
    },
    sand(t, v) {
      // a hiss of pouring sand over a low rumble
      v = v || 1;
      N(t, 0.5, { type: 'bandpass', f0: 5200, f1: 2600, q: 0.8, gain: 0.2 * v, attack: 0.06 });
      N(t, 0.4, { type: 'lowpass', f0: 700, f1: 160, gain: 0.22 * v, attack: 0.02 });
    },
    bell(t, v) { T(t, 1.6, { type: 'sine', f0: 392, gain: 0.12 * (v || 1), verb: 0.7 }); T(t, 1.2, { type: 'sine', f0: 784 * 1.01, gain: 0.05 * (v || 1), verb: 0.7 }); },
    punch(t, v) { N(t, 0.05, { type: 'lowpass', f0: 2200, gain: 0.35 * (v || 1), attack: 0.002 }); T(t, 0.06, { f0: 200, f1: 70, gain: 0.3 * (v || 1) }); },
    ui(t) { T(t, 0.06, { type: 'square', f0: 880, gain: 0.05, lp: 3000 }); },
    select(t) {
      T(t, 0.12, { type: 'square', f0: 660, gain: 0.06, lp: 3000 });
      T(t + 0.06, 0.2, { type: 'square', f0: 990, gain: 0.06, lp: 3000, verb: 0.3 });
    },
    back(t) { T(t, 0.12, { type: 'square', f0: 440, f1: 330, gain: 0.05, lp: 2000 }); },
    cheer(t) {
      for (let i = 0; i < 4; i++) N(t + i * 0.05, 1.2, { type: 'bandpass', f0: 900 + Math.random() * 600, q: 0.6, gain: 0.06, attack: 0.3 });
    },
    /** a plucked thread: a bright twang that rings for a moment */
    pluck(t, v) {
      v = v || 1;
      const f0 = 392 * Math.pow(2, [0, 2, 4, 7, 9, 12][(Math.random() * 6) | 0] / 12);
      T(t, 0.5, { type: 'triangle', f0, f1: f0 * 0.985, gain: 0.12 * v, verb: 0.35 });
      T(t, 0.18, { type: 'square', f0: f0 * 2, gain: 0.025 * v, lp: 3200 });
      N(t, 0.03, { type: 'highpass', f0: 4000, gain: 0.12 * v });
    },
    /** a string snapping: a whip-crack and a falling twang */
    snap(t, v) {
      v = v || 1;
      N(t, 0.05, { type: 'highpass', f0: 3000, gain: 0.35 * v });
      T(t, 0.16, { type: 'square', f0: 1700, f1: 420, gain: 0.05 * v, lp: 3000 });
    },
    /** old wood creaking */
    creak(t, v) {
      v = v || 1;
      T(t, 0.2, { type: 'sawtooth', f0: 120, f1: 95, gain: 0.07 * v, lp: 900 });
      T(t + 0.13, 0.24, { type: 'sawtooth', f0: 92, f1: 128, gain: 0.06 * v, lp: 800 });
    },
    /** wood knocking on wood */
    clack(t, v) {
      v = v || 1;
      T(t, 0.07, { type: 'triangle', f0: 860, f1: 520, gain: 0.22 * v });
      N(t, 0.04, { type: 'bandpass', f0: 2200, q: 3, gain: 0.28 * v });
    },
    /** a theatre's worth of applause */
    applause(t, v) {
      v = v || 1;
      N(t, 2.2, { type: 'bandpass', f0: 1300, q: 0.5, gain: 0.05 * v, attack: 0.35 });
      for (let i = 0; i < 46; i++) N(t + Math.random() * 1.9, 0.03, { type: 'bandpass', f0: 1400 + Math.random() * 1400, q: 1.6, gain: 0.09 * v });
    },
    /** a chainsaw biting */
    saw(t, v) {
      T(t, 0.22, { type: 'sawtooth', f0: 120, f1: 170, gain: 0.11 * (v || 1), lp: 2400 });
      T(t, 0.22, { type: 'square', f0: 61, gain: 0.05 * (v || 1), lp: 900 });
      N(t, 0.2, { type: 'bandpass', f0: 2600, q: 3, gain: 0.14 * (v || 1) });
    },
    /** an engine revving up */
    rev(t, v) {
      T(t, 0.7, { type: 'sawtooth', f0: 60, f1: 240, slide: 0.55, gain: 0.14 * (v || 1), lp: 1800, attack: 0.03 });
      T(t, 0.7, { type: 'square', f0: 30, f1: 120, slide: 0.55, gain: 0.05 * (v || 1), lp: 700 });
      N(t, 0.6, { type: 'bandpass', f0: 700, f1: 2800, q: 2, gain: 0.07 * (v || 1), attack: 0.05 });
    },
    /** an engine coughing and dying */
    sputter(t, v) {
      for (let i = 0; i < 3; i++) {
        T(t + i * 0.1, 0.07, { type: 'square', f0: 95 - i * 15, f1: 45, gain: 0.13 * (v || 1), lp: 800 });
        N(t + i * 0.1, 0.06, { type: 'lowpass', f0: 900, gain: 0.12 * (v || 1) });
      }
    },
    /** a bowstring let go: a deep thrum and the hiss of the arrow leaving */
    twang(t, v) {
      v = v || 1;
      T(t, 0.24, { type: 'triangle', f0: 200, f1: 118, gain: 0.24 * v });
      T(t, 0.12, { type: 'square', f0: 400, f1: 220, gain: 0.035 * v, lp: 2000 });
      N(t, 0.15, { type: 'bandpass', f0: 3400, f1: 1600, q: 2, gain: 0.16 * v, attack: 0.004 });
    },
    /** a spinning ring cutting the air */
    whirr(t, v) {
      v = v || 1;
      for (let i = 0; i < 4; i++) N(t + i * 0.055, 0.05, { type: 'bandpass', f0: 1300 + i * 220, q: 4, gain: 0.13 * v * (1 - i * 0.18), attack: 0.01 });
      T(t, 0.24, { type: 'sine', f0: 640, f1: 900, gain: 0.035 * v });
    },
    /** a metal ring snapped out of the air: a bright little bell */
    ching(t, v) {
      v = v || 1;
      T(t, 0.45, { type: 'sine', f0: 2350, f1: 2330, gain: 0.07 * v, verb: 0.4 });
      T(t, 0.3, { type: 'sine', f0: 3520, gain: 0.035 * v, verb: 0.4 });
      N(t, 0.03, { type: 'highpass', f0: 5000, gain: 0.15 * v });
    },
    /** a clown's bulb horn */
    honk(t, v) {
      v = v || 1;
      T(t, 0.11, { type: 'square', f0: 330, f1: 390, gain: 0.07 * v, lp: 2200 });
      T(t, 0.11, { type: 'sawtooth', f0: 165, f1: 196, gain: 0.05 * v, lp: 1600 });
      T(t + 0.14, 0.16, { type: 'square', f0: 300, f1: 340, gain: 0.07 * v, lp: 2200 });
      T(t + 0.14, 0.16, { type: 'sawtooth', f0: 150, f1: 170, gain: 0.05 * v, lp: 1600 });
    },
    /** a balloon popping */
    pop(t, v) {
      v = v || 1;
      N(t, 0.07, { type: 'highpass', f0: 900, gain: 0.5 * v });
      T(t, 0.06, { type: 'sine', f0: 700, f1: 120, gain: 0.18 * v });
    },
    /** a cream pie landing */
    splat(t, v) {
      v = v || 1;
      N(t, 0.2, { type: 'lowpass', f0: 1400, f1: 300, gain: 0.5 * v });
      T(t, 0.12, { type: 'sine', f0: 220, f1: 70, gain: 0.16 * v });
    },
    /** heat vision: a hot buzzing beam */
    laser(t, v) {
      v = v || 1;
      T(t, 0.45, { type: 'sawtooth', f0: 1600, f1: 1250, gain: 0.05 * v, lp: 5200, attack: 0.02 });
      T(t, 0.45, { type: 'square', f0: 820, f1: 610, gain: 0.03 * v, lp: 3000, attack: 0.02 });
      N(t, 0.4, { type: 'bandpass', f0: 3200, q: 2, gain: 0.12 * v, attack: 0.02 });
    },
    /** a music-box note, n semitones above the C two octaves up */
    tinkle(t, v, n) {
      v = v || 1;
      const f0 = 1046.5 * Math.pow(2, (n || 0) / 12);
      T(t, 0.7, { type: 'sine', f0, gain: 0.09 * v, verb: 0.5 });
      T(t, 0.25, { type: 'triangle', f0: f0 * 3, gain: 0.015 * v, verb: 0.4 });
    },
    /** a blade going home in its sheath: one small, final click */
    click(t, v) {
      v = v || 1;
      N(t, 0.025, { type: 'highpass', f0: 5000, gain: 0.4 * v });
      T(t, 0.05, { type: 'square', f0: 2500, f1: 2300, gain: 0.05 * v, lp: 6000 });
      T(t + 0.012, 0.09, { type: 'triangle', f0: 3700, gain: 0.05 * v, verb: 0.3 });
    },
    /** thunder rolling in from far away: no crack, just the low end */
    rumble(t, v) {
      v = v || 1;
      N(t, 1.5, { type: 'lowpass', f0: 420, f1: 60, q: 0.4, gain: 0.7 * v, verb: 0.6, attack: 0.08 });
      T(t, 1.2, { f0: 52, f1: 30, gain: 0.55 * v, attack: 0.06 });
      for (let i = 0; i < 3; i++) N(t + 0.15 + i * 0.2 + Math.random() * 0.08, 0.3, { type: 'lowpass', f0: 300, gain: 0.25 * v, verb: 0.5 });
    },
    /** a big drum, n semitones up or down */
    drum(t, v, n) {
      v = v || 1;
      const k = Math.pow(2, (n || 0) / 12);
      T(t, 0.42, { f0: 150 * k, f1: 62 * k, gain: 0.85 * v, verb: 0.35 });
      N(t, 0.07, { type: 'lowpass', f0: 1600, gain: 0.32 * v });
    },
    /** a stick cracked off the rim */
    rim(t, v) {
      v = v || 1;
      N(t, 0.04, { type: 'highpass', f0: 2600, gain: 0.5 * v });
      T(t, 0.06, { type: 'square', f0: 940, f1: 780, gain: 0.07 * v, lp: 4000 });
      T(t, 0.12, { type: 'triangle', f0: 420, f1: 300, gain: 0.12 * v });
    },
    chime(t) {
      [0, 4, 7, 12].forEach(function (n, i) { T(t + i * 0.08, 1.2, { type: 'sine', f0: 880 * Math.pow(2, n / 12), gain: 0.07, verb: 0.8 }); });
    },
  };
  A.SFX = SFX;

  // ---------------- music ----------------
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function kick(t, out, g) {
    A.tone(t, 0.3, { f0: 150, f1: 42, slide: 0.12, gain: 0.9 * (g || 1), dest: out });
  }
  function snare(t, out, g) {
    A.noise(t, 0.16, { type: 'bandpass', f0: 1900, q: 0.8, gain: 0.35 * (g || 1), dest: out });
    A.tone(t, 0.08, { type: 'triangle', f0: 200, f1: 150, gain: 0.25 * (g || 1), dest: out });
  }
  function hat(t, out, open) {
    A.noise(t, open ? 0.12 : 0.035, { type: 'highpass', f0: 7500, gain: open ? 0.08 : 0.06, dest: out });
  }
  function bass(t, m, d, out) {
    A.tone(t, d, { type: 'sawtooth', f0: mf(m), gain: 0.22, lp: 900, lp1: 160, q: 4, dest: out });
  }
  function pluck(t, m, d, out, g, type) {
    A.tone(t, d, { type: type || 'square', f0: mf(m), gain: g || 0.05, lp: 2600, lp1: 500, dest: out, verb: 0.2 });
  }
  function pad(t, notes, d, out, g) {
    notes.forEach(function (m) {
      A.tone(t, d, { type: 'sawtooth', f0: mf(m), gain: g || 0.03, attack: d * 0.3, lp: 1100, dest: out, detune: -8, verb: 0.3 });
      A.tone(t, d, { type: 'sawtooth', f0: mf(m), gain: g || 0.03, attack: d * 0.3, lp: 1100, dest: out, detune: 8 });
    });
  }

  const TRACKS = {
    battle: {
      bpm: 152,
      // Am - F - C - G (with an E power push on every 4th bar)
      chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]],
      step(s, t, out, sd) {
        const bar = Math.floor(s / 16) % 8, i = s % 16;
        const ch = this.chords[bar];
        const root = ch[0] - 24;
        // drums
        if (i === 0 || i === 6 || i === 8 || i === 11) kick(t, out);
        if (i === 4 || i === 12) snare(t, out);
        if (bar % 4 === 3 && i >= 12) snare(t, out, 0.6);
        if (i % 2 === 0) hat(t, out, i % 8 === 6);
        // driving bass
        const bpat = [0, 0, 12, 0, 0, 12, 0, 7, 0, 0, 12, 0, 10, 12, 7, 12];
        if (i % 1 === 0 && (i % 2 === 0 || i === 7 || i === 15)) bass(t, root + bpat[i], sd * 1.8, out);
        // arpeggio lead
        const arp = [0, 1, 2, 1, 2, 0, 1, 2];
        if (i % 2 === 0) pluck(t, ch[arp[(i / 2) % 8]] + 12, sd * 1.6, out, 0.035);
        // pad
        if (i === 0) pad(t, ch, sd * 16, out, 0.022);
        // hook melody every other phrase
        if (Math.floor(s / 128) % 2 === 1) {
          const mel = [76, -1, 74, 76, -1, 79, -1, 76, 74, -1, 72, -1, 71, -1, 72, 74];
          const n = mel[i];
          if (n > 0 && (bar === 0 || bar === 4)) pluck(t, n, sd * 2.2, out, 0.04, 'sawtooth');
        }
      },
    },
    menu: {
      bpm: 96,
      chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 66]],
      step(s, t, out, sd) {
        const bar = Math.floor(s / 16) % 4, i = s % 16;
        const ch = this.chords[bar];
        if (i === 0) {
          pad(t, ch, sd * 16, out, 0.025);
          bass(t, ch[0] - 24, sd * 14, out);
        }
        if (i % 2 === 0) {
          const arp = [0, 2, 1, 3, 2, 1, 3, 2];
          pluck(t, ch[arp[i / 2]] + 12, sd * 3, out, 0.03, 'triangle');
        }
        if (i === 0 || i === 10) kick(t, out, 0.4);
        if (i === 8) hat(t, out, true);
      },
    },
    victory: {
      bpm: 120,
      chords: [[60, 64, 67], [67, 71, 74], [69, 72, 76], [65, 69, 72]],
      step(s, t, out, sd) {
        const bar = Math.floor(s / 16) % 4, i = s % 16;
        const ch = this.chords[bar];
        if (i === 0) { pad(t, ch, sd * 16, out, 0.025); bass(t, ch[0] - 24, sd * 8, out); }
        if (i === 8) bass(t, ch[0] - 24, sd * 8, out);
        if (i % 2 === 0) pluck(t, ch[(i / 2) % 3] + 12, sd * 3, out, 0.035, 'triangle');
        if (i === 0 || i === 8) kick(t, out, 0.5);
        if (i === 4 || i === 12) snare(t, out, 0.4);
      },
    },
    ending: {
      bpm: 76,
      chords: [[60, 64, 67, 71], [55, 59, 62, 66], [57, 60, 64, 67], [53, 57, 60, 64]],
      step(s, t, out, sd) {
        const bar = Math.floor(s / 16) % 4, i = s % 16;
        const ch = this.chords[bar];
        if (i === 0) { pad(t, ch, sd * 16, out, 0.022); bass(t, ch[0] - 24, sd * 15, out); }
        const arp = [0, 1, 2, 3, 2, 1, 2, 3];
        if (i % 2 === 0) pluck(t, ch[arp[i / 2]] + 12, sd * 5, out, 0.035, 'triangle');
        const mel = [79, -1, -1, -1, 76, -1, 74, -1, 76, -1, -1, -1, 72, -1, -1, -1];
        if (Math.floor(s / 64) % 2 === 1 && mel[i] > 0) pluck(t, mel[i] - (bar % 2) * 2, sd * 6, out, 0.03, 'sine');
      },
    },
  };
})();
