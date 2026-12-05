/* Stick Legends — shared math / color helpers */
(function () {
  'use strict';
  const SL = (window.SL = window.SL || {});
  const TAU = Math.PI * 2;
  const rgbCache = new Map();

  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  const U = {
    TAU,
    clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
    lerp(a, b, t) { return a + (b - a) * t; },
    damp(a, b, k, dt) { return a + (b - a) * (1 - Math.exp(-k * dt)); },
    rand(a, b) { return a + Math.random() * (b - a); },
    randi(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); },
    chance(p) { return Math.random() < p; },
    pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    sign(v) { return v < 0 ? -1 : 1; },
    wrapAngle(a) {
      while (a > Math.PI) a -= TAU;
      while (a < -Math.PI) a += TAU;
      return a;
    },
    shuffle(a) {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    },
    hash,
    /** smooth 1D value noise in [-1, 1] */
    noise(x) {
      const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
      return (hash(i) * (1 - u) + hash(i + 1) * u) * 2 - 1;
    },
    /** deterministic RNG (mulberry32) so backgrounds are stable between frames */
    rng(seed) {
      let a = seed >>> 0;
      return function () {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },
    hexRgb(hex) {
      let c = rgbCache.get(hex);
      if (c) return c;
      let h = hex.replace('#', '');
      if (h.length === 3) h = h.split('').map((x) => x + x).join('');
      const n = parseInt(h, 16);
      c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      rgbCache.set(hex, c);
      return c;
    },
    rgb(hex) { return U.hexRgb(hex).join(','); },
    rgba(hex, a) { return 'rgba(' + U.rgb(hex) + ',' + a + ')'; },
    mix(h1, h2, t) {
      const a = U.hexRgb(h1), b = U.hexRgb(h2);
      return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
    },
    ease: {
      linear: (t) => t,
      inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
      out: (t) => 1 - Math.pow(1 - t, 3),
      out2: (t) => 1 - (1 - t) * (1 - t),
      in: (t) => t * t * t,
      in2: (t) => t * t,
      outBack: (t) => {
        const c1 = 1.70158, c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      },
      outElastic: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1),
    },
    /** 0→1→0 window helper: rises over [a,b], holds, falls over [c,d] */
    win(t, a, b, c, d) {
      if (t <= a || t >= d) return 0;
      if (t < b) return (t - a) / (b - a);
      if (t <= c) return 1;
      return 1 - (t - c) / (d - c);
    },
  };

  SL.U = U;
})();
