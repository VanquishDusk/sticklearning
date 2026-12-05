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
    drawBg(ctx, cam) {
      cam.screen(ctx);
      ctx.fillStyle = PAPER;
      ctx.fillRect(-10, -10, 1300, 740);
    },
    drawStage(ctx, cam, t, st) {
      cam.world(ctx);
      const W = this.width, wv = st && st.wave;
      if (!wv || wv.amp < 0.5) {
        ctx.fillStyle = INK;
        ctx.fillRect(-2000, -1.5, W + 4000, 4);
        return;
      }
      // a sound wave running through the ground: the line itself ripples out from wv.x
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let x = -2000; x <= W + 2000; x += 12) {
        const d = Math.abs(x - wv.x), env = Math.exp(-d / (wv.len || 700));
        const y = Math.sin(d * 0.045 - wv.ph) * wv.amp * env;
        if (x === -2000) ctx.moveTo(x, y + 0.5); else ctx.lineTo(x, y + 0.5);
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
