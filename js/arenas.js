/* Stick Legends — the arena: an empty paper plane with a single black ground line,
   in the minimalist "flash stickman" style, so the fighters and their powers are all you see. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;
  const INK = SL.INK || '#1c1b1f';

  const Arenas = (SL.Arenas = {
    list: [],
    add(a) { this.list.push(a); return a; },
    get(id) { return this.list.find((a) => a.id === id) || this.list[0]; },
  });


  /** flat little flame (3 tones) */
  function flame(ctx, x, y, s, t) {
    const cols = ['#e8481a', '#ff9a1f', '#ffe878'];
    for (let i = 0; i < 3; i++) {
      const k = 1 - i * 0.3, fl = Math.sin(t * 14 + i + x) * 0.12;
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.moveTo(x - 11 * s * k, y);
      ctx.quadraticCurveTo(x - 12 * s * k, y - 16 * s * k, x + fl * 30 * s, y - 34 * s * k);
      ctx.quadraticCurveTo(x + 12 * s * k, y - 16 * s * k, x + 11 * s * k, y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // ============================================================
  // THE PLANE: an empty paper world with one black line for the ground
  // ============================================================
  const PAPER = '#f7f5f0';
  const ly = SL.Camera.ly;
  // background shapes: [x, width, height(, gate)]
  const FAR = (function () { const r = U.rng(11), o = []; for (let x = -2600; x < 6000; x += 140 + r() * 260) o.push([x, 40 + r() * 120, 30 + r() * 110]); return o; })();
  const MID = (function () { const r = U.rng(23), o = []; for (let x = -1800; x < 4800; x += 260 + r() * 420) o.push([x, r() < 0.3 ? 120 + r() * 60 : 30 + r() * 50, 90 + r() * 170, r() < 0.3]); return o; })();
  const NEAR = (function () { const r = U.rng(5), o = []; for (let x = -1400; x < 4400; x += 700 + r() * 600) o.push([x, 26 + r() * 22, 260 + r() * 220]); return o; })();
  // each layer repeats every P units, so the plane can run on forever (an endless stage)
  const FAR_P = 8600, MID_P = 6600, NEAR_P = 5800;
  /** the part of a parallax layer (depth p) that's on screen, in that layer's own coordinates */
  function span(cam, p) { const zp = 1 + (cam.Z - 1) * p, c = cam.x * p, h = 680 / zp; return [c - h, c + h]; }
  /** draw the items of a repeating layer that fall in [x0, x1] */
  function tiled(arr, P, lo, x0, x1, fn) {
    for (let k = Math.floor((x0 - lo - P) / P); k <= Math.ceil((x1 - lo) / P); k++) {
      const off = k * P;
      for (const m of arr) { const x = m[0] + off; if (x + m[1] + 30 >= x0 && x - 30 <= x1) fn(m, x); }
    }
  }
  Arenas.add({
    id: 'plane',
    name: 'The Plane',
    sub: 'Nothing but the line',
    width: 2800,
    platforms: [],
    theme: ['#bdb8ae', '#1c1b1f'],
    init() { return { hype: 0.2 }; },
    ambient(dt, cam, st) {
      st.hype = Math.max(0.15, (st.hype || 0) - dt * 0.08);
      const wv = st.wave;
      if (wv) { wv.ph += dt * (wv.speed || 14); wv.amp = U.damp(wv.amp, 0, wv.decay || 2.5, dt); }
    },
    drawBg(ctx, cam, t) {
      cam.screen(ctx);
      const g = ctx.createLinearGradient(0, 0, 0, 720);
      g.addColorStop(0, '#efebe4');
      g.addColorStop(0.62, PAPER);
      ctx.fillStyle = g;
      ctx.fillRect(-10, -10, 1300, 740);
      // far away: a pale horizon with flat monoliths standing on it
      cam.layer(ctx, 0.12);
      const hz = ly(470, 0.12);
      let sp = span(cam, 0.12);
      ctx.fillStyle = '#ebe6dd';
      tiled(FAR, FAR_P, -2600, sp[0], sp[1], (m, x) => ctx.fillRect(x, hz - m[2], m[1], m[2]));
      ctx.fillStyle = '#d9d3c8';
      ctx.fillRect(sp[0] - 100, hz - 1, sp[1] - sp[0] + 200, 2);
      // middle distance: thin slabs and a few gates, drawn in light line art
      cam.layer(ctx, 0.38);
      const my = ly(522, 0.38);
      ctx.lineJoin = 'round';
      sp = span(cam, 0.38);
      tiled(MID, MID_P, -1800, sp[0], sp[1], (m, x) => {
        ctx.beginPath();
        if (m[3]) { ctx.rect(x, my - m[2], 14, m[2]); ctx.rect(x + m[1] - 14, my - m[2], 14, m[2]); ctx.rect(x - 12, my - m[2] - 14, m[1] + 24, 14); }
        else ctx.rect(x, my - m[2], m[1], m[2]);
        ctx.fillStyle = '#e6e1d8'; ctx.fill();
        ctx.strokeStyle = '#cfc8bc'; ctx.lineWidth = 2; ctx.stroke();
      });
      ctx.fillStyle = '#d5cfc4';
      ctx.fillRect(sp[0] - 100, my - 1, sp[1] - sp[0] + 200, 2);
      // near: a couple of tall dark-outlined posts just behind the fight
      cam.layer(ctx, 0.7);
      const ny = ly(548, 0.7);
      sp = span(cam, 0.7);
      tiled(NEAR, NEAR_P, -1400, sp[0], sp[1], (m, x) => {
        ctx.beginPath();
        ctx.rect(x, ny - m[2], m[1], m[2]);
        ctx.fillStyle = '#e1dbd0'; ctx.fill();
        ctx.strokeStyle = '#b9b2a6'; ctx.lineWidth = 2.5; ctx.stroke();
      });
    },
    drawStage(ctx, cam, t, st) {
      cam.world(ctx);
      const W = this.width, wv = st && st.wave;
      // only the stretch of floor that's on screen (the stage may be endless)
      const v = cam.view(), L = Math.max(-2000, v.x0 - 300), R = Math.min(W + 2000, v.x1 + 300);
      // the floor in front of the line, with perspective lines running toward the viewer
      ctx.fillStyle = '#efeae2';
      ctx.fillRect(L, 0, R - L, 1400);
      ctx.strokeStyle = '#ddd6ca';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = Math.max(-1800, Math.floor((L - 300) / 160) * 160); x <= Math.min(W + 1800, R + 300); x += 160) {
        ctx.moveTo(x, 2);
        ctx.lineTo(x + (x - cam.x) * 1.8, 900);
      }
      for (const y of [26, 70, 140, 250, 420]) { ctx.moveTo(L, y); ctx.lineTo(R, y); }
      ctx.stroke();
      if (!wv || wv.amp < 0.5) {
        ctx.fillStyle = INK;
        ctx.fillRect(L, -1.5, R - L, 4);
        return;
      }
      // a sound wave running through the ground: the line itself ripples out from wv.x
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      const x0 = Math.floor(L / 12) * 12;
      for (let x = x0; x <= R; x += 12) {
        const d = Math.abs(x - wv.x), env = Math.exp(-d / (wv.len || 700));
        const y = Math.sin(d * 0.045 - wv.ph) * wv.amp * env;
        if (x === x0) ctx.moveTo(x, y + 0.5); else ctx.lineTo(x, y + 0.5);
      }
      ctx.stroke();
    },
    drawFront() {},
  });

  /** set the ground line rippling like a sound wave from x (the plane draws it) */
  Arenas.wave = function (st, x, amp, o) {
    if (!st) return;
    o = o || {};
    const w = st.wave || (st.wave = { x, amp: 0, ph: 0 });
    w.x = x; w.amp = Math.max(w.amp, amp); w.len = o.len || 700; w.speed = o.speed || 14; w.decay = o.decay || 2.5;
  };

  /** render an arena thumbnail into an offscreen canvas (menus) */
  const thumbs = new Map();
  Arenas.thumb = function (id, w, h) {
    const key = id + w + 'x' + h;
    if (thumbs.has(key)) return thumbs.get(key);
    const a = Arenas.get(id);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    const cam = new SL.Camera();
    cam.x = 1400;
    cam.y = -330 / 0.62;
    cam.z = 0.62;
    const sc = Math.max(w / 1280, h / 720);
    cam.base = function (cx) { cx.setTransform(sc, 0, 0, sc, (w - 1280 * sc) / 2, (h - 720 * sc) / 2); };
    try {
      const st = a.init();
      a.drawBg(ctx, cam, 3, st);
      a.drawStage(ctx, cam, 3, st);
      a.drawFront(ctx, cam, 3, st);
    } catch (e) { /* thumbnail is cosmetic */ }
    thumbs.set(key, c);
    return c;
  };
})();
