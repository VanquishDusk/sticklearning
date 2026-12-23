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
  // ------------------------------------------------------------
  // LOOKS: the plane's palette. A match picks one (st.look): the plain
  // paper, HARD (a rose-and-lavender dusk), the GRAND FINAL (a burning
  // sunset with god rays, braziers and embers) and the HARD final (a blood
  // moon over black spires, with ash on the wind). Visual only.
  // ------------------------------------------------------------
  const LOOKS = {
    base: { sky: [[0, '#efebe4'], [0.62, PAPER]], far: '#ebe6dd', farL: '#d9d3c8', mid: '#e6e1d8', midS: '#cfc8bc', midL: '#d5cfc4', near: '#e1dbd0', nearS: '#b9b2a6', floor: '#efeae2', floorL: '#ddd6ca', line: INK },
    hard: {
      sky: [[0, '#b9b0d0'], [0.38, '#dcc4d4'], [0.66, '#f4d8c6']], far: '#e6c6c4', farL: '#cfa5a8', mid: '#dfc0c3', midS: '#b8939d', midL: '#c9a3aa', near: '#d3b0b7', nearS: '#93727f', floor: '#f0dcd2', floorL: '#d9bdb4', line: INK,
      sun: { y: 430, r: 120, c: ['255,170,140', '246,120,104'] }, birds: true,
    },
    final: {
      sky: [[0, '#3a2c4c'], [0.34, '#b8574a'], [0.58, '#f0a05c'], [0.72, '#fbe0a2']], far: '#d98856', farL: '#b8603e', mid: '#9c5444', midS: '#6e3530', midL: '#6e3530', near: '#5a3034', nearS: '#2c181c', floor: '#efd8b4', floorL: '#d6b386', line: INK,
      sun: { y: 480, r: 190, c: ['255,236,170', '255,170,80'] }, rays: '255,226,150', embers: '255,170,70', braziers: true, glow: '255,190,90', vig: 0.55,
    },
    hardFinal: {
      sky: [[0, '#12080c'], [0.3, '#3c0f18'], [0.56, '#8e2128'], [0.72, '#d9533e']], far: '#5c1820', farL: '#3a0c12', mid: '#2c0c12', midS: '#14060a', midL: '#14060a', near: '#1a080c', nearS: '#000000', floor: '#e2c2b4', floorL: '#c89888', line: INK,
      sun: { y: 400, r: 170, c: ['255,120,96', '200,30,40'], moon: true }, rays: '255,80,60', ash: true, spires: true, braziers: true, glow: '255,70,50', vig: 0.7, bolt: true,
    },
  };
  Arenas.LOOKS = LOOKS;
  /** pick the look for a match: hard mode and the Grand Final each get their own */
  Arenas.lookFor = function (m) {
    const o = m.o || {};
    const hard = o.mode === 'tournament' && o.player != null && !o.training && (o.levels || []).indexOf('hard') >= 0;
    return m.final ? (hard ? 'hardFinal' : 'final') : hard ? 'hard' : 'base';
  };
  function sunDisk(ctx, cam, L, t) {
    const s = L.sun;
    cam.layer(ctx, 0.04);
    const x = cam.x * 0.04 + 120, y = ly(s.y, 0.04);
    if (L.rays) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * 0.05);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2, w = 0.07 + 0.05 * Math.sin(i * 3.1 + t * 0.7);
        ctx.fillStyle = 'rgba(' + L.rays + ',' + (0.07 + 0.05 * Math.sin(t * 1.3 + i)).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1600, a - w, a + w); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    const g = ctx.createRadialGradient(x, y, s.r * 0.2, x, y, s.r * 2.4);
    g.addColorStop(0, 'rgba(' + s.c[0] + ',0.55)'); g.addColorStop(1, 'rgba(' + s.c[1] + ',0)');
    ctx.fillStyle = g; ctx.fillRect(x - s.r * 2.6, y - s.r * 2.6, s.r * 5.2, s.r * 5.2);
    ctx.fillStyle = 'rgb(' + s.c[0] + ')';
    ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill();
    if (s.moon) {
      ctx.fillStyle = 'rgba(' + s.c[1] + ',0.55)';
      for (const [dx, dy, r] of [[-50, -40, 34], [46, 18, 24], [-10, 62, 18], [60, -64, 14], [-72, 30, 12]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = 'rgba(255,190,170,0.5)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(x, y, s.r - 2, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgb(' + s.c[1] + ')';
      for (let i = 0; i < 4; i++) ctx.fillRect(x - s.r, y + s.r * (0.25 + i * 0.2), s.r * 2, 5 + i * 3);
    }
  }
  /** flat silhouettes of birds drifting over the dusk (hard) */
  function birds(ctx, t) {
    ctx.strokeStyle = 'rgba(90,64,84,0.55)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const x = ((i * 233 + t * (26 + i * 5)) % 1500) - 110, y = 110 + ((i * 71) % 170) + Math.sin(t * 0.8 + i) * 12, w = 7 + (i % 3) * 3, fl = Math.sin(t * 7 + i * 2) * 5;
      ctx.beginPath(); ctx.moveTo(x - w, y - fl); ctx.quadraticCurveTo(x - w / 2, y - 4, x, y); ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y - fl); ctx.stroke();
    }
  }
  /** embers rising, or ash falling (screen space, driven by time only) */
  function motes(ctx, t, col, down) {
    const r = U.rng(77);
    for (let i = 0; i < 46; i++) {
      const sx = r() * 1400 - 60, sp = 40 + r() * 70, ph = r() * 720, sz = 1.5 + r() * 3.2;
      let y = down ? (ph + t * sp) % 780 - 30 : 750 - ((ph + t * sp) % 780);
      const x = sx + Math.sin(t * (0.6 + r()) + i) * 30 + (down ? t * 18 % 1400 : 0);
      ctx.fillStyle = 'rgba(' + col + ',' + (0.35 + 0.45 * Math.abs(Math.sin(t * 2 + i))).toFixed(2) + ')';
      if (down) ctx.fillRect(((x % 1400) + 1400) % 1400 - 60, y, sz * 1.6, sz);
      else { ctx.beginPath(); ctx.arc(x, y, sz * 0.7, 0, Math.PI * 2); ctx.fill(); }
    }
  }

  /** the everyday look is drawn in the menus' ink (arena-page.js) */
  const onPage = (st) => !!(st && st.page && (st.look || 'base') === 'base');
  Arenas.add({
    id: 'plane',
    name: 'The Plane',
    sub: 'Nothing but the line',
    width: 2800,
    platforms: [],
    theme: ['#bdb8ae', '#1c1b1f'],
    init(m) { return Object.assign({ hype: 0.2 }, Arenas.Page && Arenas.Page.init(m)); },
    ambient(dt, cam, st) {
      st.hype = Math.max(0.15, (st.hype || 0) - dt * 0.08);
      if (st.page) Arenas.Page.tick(st, dt);
      const wv = st.wave;
      if (wv) { wv.ph += dt * (wv.speed || 14); wv.amp = U.damp(wv.amp, 0, wv.decay || 2.5, dt); }
    },
    drawBg(ctx, cam, t, st) {
      if (onPage(st)) { Arenas.Page.bg(ctx, cam, t, st); return; }
      const L = LOOKS[(st && st.look) || 'base'] || LOOKS.base;
      cam.screen(ctx);
      const g = ctx.createLinearGradient(0, 0, 0, 720);
      for (const [k, c] of L.sky) g.addColorStop(k, c);
      ctx.fillStyle = g;
      ctx.fillRect(-10, -10, 1300, 740);
      if (L.sun) sunDisk(ctx, cam, L, t);
      cam.screen(ctx);
      if (L.birds) birds(ctx, t);
      // a red flicker of lightning far off (hard final)
      if (L.bolt) {
        const ph = (t * 0.37) % 1;
        if (ph < 0.05) {
          const r = U.rng(Math.floor(t * 0.37)), bx = 200 + r() * 880;
          ctx.fillStyle = 'rgba(255,90,70,' + (0.18 * (1 - ph / 0.05)).toFixed(3) + ')'; ctx.fillRect(0, 0, 1280, 720);
          ctx.strokeStyle = 'rgba(255,200,180,' + (1 - ph / 0.05).toFixed(2) + ')'; ctx.lineWidth = 3; ctx.beginPath();
          let x = bx, y = 0; ctx.moveTo(x, y);
          while (y < 300) { x += (r() - 0.5) * 60; y += 20 + r() * 30; ctx.lineTo(x, y); }
          ctx.stroke();
        }
      }
      // far away: a pale horizon with flat monoliths standing on it
      cam.layer(ctx, 0.12);
      const hz = ly(470, 0.12);
      let sp = span(cam, 0.12);
      ctx.fillStyle = L.far;
      if (L.spires) tiled(FAR, FAR_P, -2600, sp[0], sp[1], (m, x) => { ctx.beginPath(); ctx.moveTo(x, hz); ctx.lineTo(x + m[1] * 0.3, hz - m[2] * 0.8); ctx.lineTo(x + m[1] * 0.5, hz - m[2] * 1.5); ctx.lineTo(x + m[1] * 0.7, hz - m[2] * 0.8); ctx.lineTo(x + m[1], hz); ctx.fill(); });
      else tiled(FAR, FAR_P, -2600, sp[0], sp[1], (m, x) => ctx.fillRect(x, hz - m[2], m[1], m[2]));
      // with a sun or moon in the sky, the land below the horizon hides its lower half (it sets behind everything)
      if (L.sun) { ctx.fillStyle = L.far; ctx.fillRect(sp[0] - 100, hz, sp[1] - sp[0] + 200, 900); }
      ctx.fillStyle = L.farL;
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
        ctx.fillStyle = L.mid; ctx.fill();
        ctx.strokeStyle = L.midS; ctx.lineWidth = 2; ctx.stroke();
      });
      ctx.fillStyle = L.midL;
      ctx.fillRect(sp[0] - 100, my - 1, sp[1] - sp[0] + 200, 2);
      // near: a couple of tall dark-outlined posts just behind the fight
      cam.layer(ctx, 0.7);
      const ny = ly(548, 0.7);
      sp = span(cam, 0.7);
      tiled(NEAR, NEAR_P, -1400, sp[0], sp[1], (m, x) => {
        ctx.beginPath();
        ctx.rect(x, ny - m[2], m[1], m[2]);
        ctx.fillStyle = L.near; ctx.fill();
        ctx.strokeStyle = L.nearS; ctx.lineWidth = 2.5; ctx.stroke();
        // a brazier burning on top of each post (finals)
        if (L.braziers) {
          const cx = x + m[1] / 2, ty = ny - m[2];
          const gl = ctx.createRadialGradient(cx, ty - 20, 4, cx, ty - 20, 120);
          gl.addColorStop(0, 'rgba(' + L.glow + ',0.45)'); gl.addColorStop(1, 'rgba(' + L.glow + ',0)');
          ctx.fillStyle = gl; ctx.fillRect(cx - 120, ty - 140, 240, 240);
          ctx.fillStyle = L.nearS; ctx.beginPath(); ctx.moveTo(cx - 34, ty - 18); ctx.lineTo(cx + 34, ty - 18); ctx.lineTo(cx + 18, ty + 4); ctx.lineTo(cx - 18, ty + 4); ctx.closePath(); ctx.fill();
          flame(ctx, cx, ty - 16, 1.5, t);
        }
      });
      cam.screen(ctx);
      if (L.embers) motes(ctx, t, L.embers, false);
      if (L.ash) { motes(ctx, t, '60,50,54', true); motes(ctx, t * 0.7 + 9, '255,120,80', false); }
    },
    drawStage(ctx, cam, t, st) {
      SL.FX.darkFloor = onPage(st);
      if (onPage(st)) { Arenas.Page.stage(ctx, cam, t, st, this.width); return; }
      cam.world(ctx);
      const W = this.width, wv = st && st.wave;
      // only the stretch of floor that's on screen (the stage may be endless)
      const v = cam.view(), L = Math.max(-2000, v.x0 - 300), R = Math.min(W + 2000, v.x1 + 300);
      // the floor in front of the line, with perspective lines running toward the viewer
      const K = LOOKS[(st && st.look) || 'base'] || LOOKS.base;
      ctx.fillStyle = K.floor;
      ctx.fillRect(L, 0, R - L, 1400);
      if (K.glow) {
        // the fire light pooling along the floor
        const gg = ctx.createLinearGradient(0, 0, 0, 260);
        gg.addColorStop(0, 'rgba(' + K.glow + ',0.32)'); gg.addColorStop(1, 'rgba(' + K.glow + ',0)');
        ctx.fillStyle = gg; ctx.fillRect(L, 0, R - L, 260);
      }
      ctx.strokeStyle = K.floorL;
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
    drawFront(ctx, cam, t, st) {
      const L = LOOKS[(st && st.look) || 'base'];
      if (!L || !L.vig) return;
      cam.screen(ctx);
      const g = ctx.createRadialGradient(640, 380, 300, 640, 380, 820);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,6,10,' + L.vig + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    },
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
