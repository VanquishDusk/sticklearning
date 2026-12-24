/* Stick Legends — everybody's guard: the pose they block in, what they put in the way, and what it does when it's hit.
   How it all works is in guards.js. RABBLE's and BIT's live with them, in js/overhaul/. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, G = SL.Guards, S = G.set, thr = G.thr, ring = G.ring;
  const Au = () => SL.Audio;
  const { sin, cos, PI, max, min, floor, abs } = Math, TAU = PI * 2, INK = SL.INK, IR = '28,27,31';

  // ---------------- drawing ----------------
  const rnd = (i) => { const s = sin(i * 127.1 + 3.7) * 43758.5453; return s - floor(s); };
  const cl = (v) => max(0, min(1, v));
  const back = (u) => { const v = cl(u) - 1; return 1 + 2.4 * v * v * v + 1.4 * v * v; };
  /** how far the i-th piece of n is up, when they go up one after another */
  const seq = (g, i, n, lap) => back((min(1, g.u) - (i / n) * (lap || 0.5)) / (1 - (lap || 0.5)));
  const path = (c, p, open) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); if (!open) c.closePath(); };
  const ink = (c, fill, w) => { if (fill) { c.fillStyle = fill; c.fill(); } c.strokeStyle = INK; c.lineWidth = w || 2.5; c.stroke(); };
  const poly = (c, p, fill, w) => { path(c, p); ink(c, fill, w); };
  const disc = (c, x, y, r, fill, w) => { c.beginPath(); c.arc(x, y, max(0.1, r), 0, TAU); if (w === 0) { c.fillStyle = fill; c.fill(); } else ink(c, fill, w); };
  const line = (c, p, col, w) => { path(c, p, true); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  /** an inked line: dark under, colour on top */
  const wire = (c, p, col, w) => { line(c, p, INK, w + 3); line(c, p, col, w); };
  const box = (c, x, y, w, h, r, fill, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); ink(c, fill, lw); };
  /** draw something the right way round for whoever's reading it, whichever way they face */
  const read = (c, f, x, y, fn) => { c.save(); c.translate(x, y); if (f.facing < 0) c.scale(-1, 1); fn(); c.restore(); };
  /** grow from the floor at x */
  const grow = (c, x, k, fn) => { c.save(); c.translate(x, 0); c.scale(0.75 + 0.25 * min(1, k), max(0.01, k)); fn(); c.restore(); };
  const at = (c, x, y, k, rot, fn) => { if (k <= 0.02) return; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k, k); fn(); c.restore(); };
  const snd = (n, v, k) => Au().play(n, v, k);
  const dustUp = (g, x, n) => { const q = g.at(x, 0); FX.dust(q.x, q.y, n || 3, g.f.facing); };
  const legs = [0.45, -0.55, -0.4, -0.3];
  const L = (a) => P(a[0], a[1], a[2], a[3], a[4], a[5], legs[0], legs[1], legs[2], legs[3]);

  // =====================================================================
  // the sixteen
  // =====================================================================
  // FLARIS: forearms crossed, and the floor in front of him goes up
  S.flaris = {
    p: L([-0.1, 0.24, 1.25, 1.75, 1.05, 2.15]), snd: ['fire', 0.4],
    up(g) { const q = g.at(48, 0); FX.add({ type: 'fire', x: q.x, y: q.y - 8, vy: -160, life: 0.3, size: 26, size1: 4 }); },
    front(c, g) { const A = SL.FlarisFire; for (const [x, w, h, s] of [[66, 11, 62, 1], [32, 11, 74, 5], [57, 14, 88, 3], [43, 16, 108, 7]]) A.flame(c, x, 3, w * (1 + 0.25 * g.k), h * g.u * (1 + 0.32 * g.k), 0.05 - 0.2 * g.k, g.t, s, 4); },
    tick(g, f, dt) { if (Math.random() < dt * 14) { const q = g.at(U.rand(30, 68), U.rand(-90, -30)); FX.add({ type: 'ember', x: q.x, y: q.y, vy: -120, life: 0.5, size: 4, color: '255,170,60' }); } },
    hit(P) { thr(P, 'fire', 7, '255,140,40', { v: 330, s: 15, s1: 3, g: -200, l: 0.8 }); thr(P, 'ember', 8, ['255,170,60', '255,226,140'], { s: 5 }); },
  };
  // CRYONYX: the sword upright, and the ground freezes up in front of it
  S.cryonyx = {
    snd: ['shard', 0.5],
    up(g) { snd('ice', 0.25); const q = g.at(48, -6); FX.sparks(q.x, q.y, 5, '207,230,251', -PI / 2, 0.7, 380); },
    front(c, g) {
      const D = SL.IceKit.drawCrystal; [[70, 15, 50, 0.3], [32, 15, 60, -0.1], [60, 20, 84, 0.18], [46, 25, 106, 0.02]].forEach(([x, w, h, l], i) => D(c, x, 2, w, h * seq(g, i, 4), l * h * 0.4, 0.93));
      c.globalAlpha = 1; if (g.n && g.on) { c.strokeStyle = '#ffffff'; c.lineWidth = 2; for (let i = 0; i < min(4, g.n); i++) { const x = 44 + rnd(g.seed + i) * 14, y = -34 - rnd(g.seed + i * 3) * 48; for (let j = 0; j < 4; j++) { const a = rnd(g.seed + i * 7 + j) * TAU; line(c, [x, y, x + cos(a) * 9, y + sin(a) * 9], '#ffffff', 1.8); } } }
    },
    hit(P) { thr(P, 'shard', 9, ['207,230,251', '120,190,245', '255,255,255'], { s: 9 }); ring(P, '207,230,251', 48); },
  };
  // VOLT: a live current between his two hands
  const bolt = (c, a, b, bow, seed, w, col) => { const p = [a.x, a.y]; for (let i = 1; i < 7; i++) { const u = i / 7; p.push(U.lerp(a.x, b.x, u) + bow * sin(u * PI) + (rnd(seed + i) - 0.5) * 15, U.lerp(a.y, b.y, u) + (rnd(seed + i * 5) - 0.5) * 9); } p.push(b.x, b.y); line(c, p, INK, w + 3.5); line(c, p, col, w); line(c, p, '#ffffff', w * 0.35); };
  S.volt = {
    p: L([0.02, 0.15, 2.15, 0.2, 0.75, 0.2]), snd: ['zap', 0.5],
    mv(p, g) { p[2] += sin(g.t * 31) * 0.05; p[4] -= sin(g.t * 27) * 0.05; },
    front(c, g) {
      const a = g.j('hF'), b = g.j('hB'), q = floor(g.t * 13), k = g.k;
      for (let i = 0; i < 3; i++) bolt(c, a, b, (10 + i * 13) * g.u + 16 * k, g.seed + q * 17 + i * 31, (i === 1 ? 4.2 : 2.6) * (1 + 0.6 * k), i === 1 ? '#f2c21b' : '#ffe27a');
      for (const h of [a, b]) { disc(c, h.x, h.y, 7 * g.u + 3 * k, '#f2c21b', 2.2); disc(c, h.x, h.y, 3.5 * g.u, '#ffffff', 0); }
    },
    hit(P, g) { FX.sparks(P.x, P.y, 12, '255,226,80', P.dir > 0 ? 0 : PI, 1.2, 760 * P.p); const q = g.at(56, 0); FX.arc(P.x, P.y, q.x + P.dir * 30, q.y, { life: 0.14, w: 4, color: '242,194,27' }); },
  };
  // GRUDU: a wall. Out of the ground, because that's where walls are
  S.grudu = {
    snd: ['rock', 0.5], cx: 56, firm: 0.45,
    up(g) { snd('crumble', 0.3); dustUp(g, 54, 5); const q = g.at(52, 0); FX.debris(q.x, q.y, 4, '134,120,100'); },
    front(c, g) {
      const D = SL.GruduStone, k = seq(g, 0, 2), k2 = seq(g, 1, 2);
      grow(c, 0, k2, () => { path(c, [62, 2, 64, -44, 72, -62, 84, -56, 88, -20, 90, 2]); ink(c, D.S0, 3); path(c, [66, -44, 73, -59, 80, -55, 72, -38]); c.fillStyle = D.S1; c.fill(); });
      grow(c, 0, k, () => {
        poly(c, [28, 2, 31, -52, 35, -92, 45, -108, 60, -101, 67, -62, 72, -28, 74, 2], D.S1, 3.4);
        c.save(); path(c, [28, 2, 31, -52, 35, -92, 45, -108, 60, -101, 67, -62, 72, -28, 74, 2]); c.clip();
        c.fillStyle = D.S2; path(c, [30, -52, 35, -92, 45, -108, 52, -104, 44, -88, 41, -50, 34, -6, 28, 0]); c.fill(); c.fillStyle = D.S0; path(c, [60, -101, 80, -60, 80, 4, 54, 4, 62, -40]); c.fill();
        c.fillStyle = D.G1; for (const [x, y, r] of [[38, -103, 9], [47, -110, 10], [57, -106, 8]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
        line(c, [34, -34, 44, -38, 58, -32, 70, -36], 'rgba(28,27,31,0.45)', 2); if (g.n > 0) line(c, [49, -108, 53, -84, 46, -66, 55, -46], INK, 2.6); if (g.n > 2) line(c, [53, -84, 63, -76], INK, 2.4); if (g.n > 3) line(c, [46, -66, 35, -58, 39, -40], INK, 2.4); c.restore();
      });
      c.globalAlpha = 0.55 + 0.45 * g.k; c.strokeStyle = '#a5e06a'; c.lineWidth = 3.4; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * 0.42, r = 1.5 + i * 0.42; const x = 51 + cos(a) * r, y = -62 * min(1, k) + sin(a) * r; if (i) c.lineTo(x, y); else c.moveTo(x, y); } if (k > 0.5) c.stroke(); c.globalAlpha = 1;
    },
    hit(P) { thr(P, 'rock', 8, ['134,128,118', '96,90,84', '110,160,60'], { s: 8 }); FX.dust(P.x, P.y + 20, 3, P.dir); },
  };
  // ECHO: a wall of sound, and you can see how loud
  S.echo = {
    p: L([-0.05, 0.12, 1.75, 0.0, 1.5, 2.15]), snd: ['beat', 0.45],
    mv(p, g) { p[1] += sin(g.t * 12) * 0.08; },
    front(c, g) {
      for (let i = 0; i < 5; i++) {
        const x = 34 + i * 10.5, n = 9, v = min(n, (3.4 + 2.6 * abs(sin(g.t * (5 + i * 1.7) + i * 2)) + (2 - abs(i - 2)) * 0.9 + 6 * g.k) * g.u);
        for (let j = 0; j < v; j++) { c.fillStyle = INK; c.fillRect(x - 5.6, -14 - j * 10.4 - 5.6, 11.2, 11.2); c.fillStyle = j > 6 ? '#ffffff' : j > 4 ? '#ffd1ea' : j > 2 ? '#ff7fc0' : '#e8559c'; c.fillRect(x - 3.8, -14 - j * 10.4 - 3.8, 7.6, 7.6); }
      }
    },
    hit(P) { SL.EchoKit.notes(P.x, P.y, 4, 260); ring(P, '255,95,176', 62); ring(P, '255,209,234', 38, { w: 3, life: 0.18 }); },
  };
  // SIKLE: three knives, moving too fast to be anywhere in particular
  S.sikle = {
    p: L([0.12, 0.1, 0.9, 1.6, 1.45, 1.35]), snd: ['clang', 0.4], pk: 40,
    mv(p, g) { p[3] += sin(g.t * 34) * 0.28; p[5] += sin(g.t * 34 + 2) * 0.28; },
    front(c, g) {
      const x = 47, y = -60, r = (31 + 7 * g.k) * g.u, a0 = g.t * 17;
      for (let i = 0; i < 3; i++) {
        const a = a0 + i * TAU / 3; for (let j = 0; j < 7; j++) { c.globalAlpha = 0.75 * (1 - j / 7); c.strokeStyle = j < 2 ? '#ffc2c9' : '#d6283d'; c.lineWidth = 9 - j; c.beginPath(); c.arc(x, y, r, a - (j + 1) * 0.17, a - j * 0.17); c.stroke(); }
        c.globalAlpha = 1; c.save(); c.translate(x + cos(a) * r, y + sin(a) * r); c.rotate(a + PI / 2); SL.drawKnife(c, 15); c.restore();
      }
      if (g.k > 0.3) { const q = 34 * g.k; wire(c, [x - q, y - q, x + q, y + q], '#ffffff', 4 * g.k); wire(c, [x + q, y - q, x - q, y + q], '#ffffff', 4 * g.k); }
    },
    hit(P) { FX.sparks(P.x, P.y, 9, '255,194,201', P.dir > 0 ? 0 : PI, 1.3, 760 * P.p); thr(P, 'line', 4, ['214,40,61', IR], { len: 26, s: 3, g: 0, l: 0.4, v: 700 }); },
  };
  // RUCKET: what the armoury has for this
  S.rucket = {
    p: P(0.14, 0.12, 1.15, 0.75, 0.55, 1.55, 0.75, -1.15, -0.55, -0.6), snd: ['clang', 0.5], cx: 58, firm: 0.6,
    up(g) { snd('click', 0.6); dustUp(g, 52, 2); },
    front(c, g) {
      at(c, 52, -52, 0.4 + 0.6 * g.u, 0.05 - 0.3 * (1 - min(1, g.u)), () => {
        box(c, -15, -50, 30, 100, 8, '#0f7a6d', 3.4); c.fillStyle = '#14998a'; c.beginPath(); c.roundRect(-12, -47, 15, 94, 6); c.fill();
        box(c, -9, -39, 18, 15, 3, '#2a3a44', 2.6); line(c, [-5, -28, 3, -36], '#b8f2ea', 2.4);
        c.fillStyle = '#e8f6f2'; c.fillRect(-13.4, 2, 26.8, 12); c.fillStyle = INK; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-12 + i * 10, 14); c.lineTo(-6 + i * 10, 2); c.lineTo(-2 + i * 10, 2); c.lineTo(-8 + i * 10, 14); c.fill(); }
        for (const [x, y] of [[-10, -45], [10, -45], [-10, 45], [10, 45]]) disc(c, x, y, 2, '#b8f2ea', 1.4);
        for (let i = 0; i < min(5, g.n); i++) { const x = -7 + rnd(g.seed + i) * 14, y = -16 + rnd(g.seed + i * 3) * 58; disc(c, x, y, 4, '#0a4f47', 2); disc(c, x - 0.8, y - 0.8, 1.6, '#9aa8a6', 0); }
      });
    },
    hit(P, g, f) { FX.sparks(P.x, P.y, 11, '255,220,130', P.dir > 0 ? 0 : PI, 1.1, 820 * P.p); SL.GunKit.casing(P.x, P.y, f.facing); },
  };
  // ORBIT: gets in the way by having things go round it
  const orb = (c, x, y, r, a, b, rg) => { disc(c, x, y, r, b, 2.4); c.save(); c.beginPath(); c.arc(x, y, r - 1, 0, TAU); c.clip(); disc(c, x - r * 0.3, y - r * 0.3, r * 0.85, a, 0); c.restore(); if (rg) { c.save(); c.translate(x, y); c.rotate(-0.35); c.scale(1, 0.3); c.beginPath(); c.arc(0, 0, r * 1.7, 0.1, PI - 0.1); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.strokeStyle = rg; c.lineWidth = 2.6; c.stroke(); c.restore(); } };
  const PLN = [[10, '#a98bff', '#5a37b8', '#e2d8ff'], [7, '#ff9d7a', '#b8503a', 0], [8.5, '#8fd8ff', '#3a7ec0', 0], [6, '#ffe39a', '#c08a2a', 0], [9, '#e2d8ff', '#8a78c0', 0]];
  const orbits = (c, g, front) => {
    c.save(); c.translate(12, -58); c.rotate(-0.16); const R = (56 + 12 * g.k) * g.u;
    c.strokeStyle = 'rgba(123,82,224,0.55)'; c.lineWidth = 2; c.setLineDash([7, 6]); c.beginPath(); c.ellipse(0, 0, R, R * 0.36, 0, front ? 0 : PI, front ? PI : TAU); c.stroke(); c.setLineDash([]);
    PLN.forEach((p, i) => { const a = g.t * (4.2 + 8 * g.k) + i * TAU / 5; if (sin(a) > 0 === front) orb(c, cos(a) * R, sin(a) * R * 0.36, p[0] * (1 + 0.28 * sin(a)) * min(1, g.u), p[1], p[2], p[3]); }); c.restore();
  };
  S.orbit = {
    p: P(-0.04, 0.08, 1.5, 0.9, 0.4, 0.9, 0.3, -0.5, -0.25, -0.55, 0, 0, 0, -0.6), snd: ['sonic', 0.3],
    back(c, g) { orbits(c, g, false); },
    front(c, g) { orbits(c, g, true); c.lineWidth = 4; for (let i = 0; i < 3; i++) { const r = 30 + i * 11 + 12 * g.k; c.globalAlpha = (0.55 - i * 0.14) * min(1, g.u) + 0.3 * g.k; c.strokeStyle = i % 2 ? '#e2d8ff' : '#7b52e0'; c.beginPath(); c.arc(16, -58, r * g.u, -0.75, 0.75); c.stroke(); } c.globalAlpha = 1; },
    hit(P) { FX.ring(P.x, P.y, { r0: 60 * P.p, r1: 6, life: 0.2, color: '123,82,224', w: 5, add: false }); thr(P, 'glow', 7, ['169,139,255', '226,216,255'], { s: 9, s1: 1, g: 0 }); },
  };
  // DIMMI: a hand of cards, fanned
  S.dimmi = {
    p: L([-0.12, 0.05, 1.55, 0.55, -0.35, 2.0]), snd: ['card', 0.9],
    up() { snd('card', 0.7); },
    front(c, g) {
      const D = SL.DiceKit.drawCard, h = g.j('hF');
      for (let i = 0; i < 7; i++) { const a = U.lerp(-0.1, -1.05 + i * 0.36, min(1.05, g.u)) + sin(g.t * 5 + i) * 0.02 + g.k * (i - 3) * 0.08, R = 37 + 7 * g.k; D(c, h.x - 4 + cos(a) * R, h.y + 8 + sin(a) * R, a + PI / 2, 1.32, 'SHCD'[i % 4]); }
      c.globalAlpha = 1;
    },
    hit(P) { thr(P, 'petal', 6, ['255,250,240', '216,50,60'], { s: 9, g: 420 }); FX.sparks(P.x, P.y, 5, '255,210,84', P.dir > 0 ? 0 : PI, 1, 560); snd('chip', 0.5); },
  };
  // JUKO: strikes a pose. SOVEREIGN can deal with it
  S.juko = {
    p: P(-0.34, 0.42, 1.0, 2.45, -0.75, 2.35, 0.7, -0.95, -0.55, -0.1), snd: ['clang', 0.5], still: true, firm: 0.35, cx: 62, raw: true,
    tick(g, f) {
      const K = SL.StandKit; if (!K || !K.out) return; const s = K.out(f, f.x + f.facing * 34, f.y - 14, null); s.hold = 0.08; s.pup.set(K.S.guard, 40); s.front = true;
      if (g.k > 0) { s.x -= f.facing * 9 * g.k; s.pup.fx.shout = 0; }
    },
    hit(P, g, f) { FX.sparks(P.x, P.y, 9, '242,200,75', P.dir > 0 ? 0 : PI, 1.1, 720 * P.p); ring(P, '150,190,255', 62); if (f.stand) f.stand.eye = 1; },
  };
  // MARROW: a hand comes up out of the floor. It isn't his
  S.marrow = {
    p: P(0.2, 0.1, 1.9, 0.15, 0.9, 1.6, 0.6, -0.9, -0.45, -0.5), snd: ['crunch', 0.4],
    up(g) { dustUp(g, 50, 5); snd('crumble', 0.2); },
    front(c, g) {
      const D = SL.BoneKit.drawBone; c.save(); c.translate(48, 0); const k = min(1.05, g.u), W = 4 - 46 * k, q = g.k;
      D(c, -6, 8, -5, W, 7); D(c, 7, 8, 6, W, 7);
      [[-17, -20, -0.36], [-7, -26, -0.12], [4, -26, 0.1], [15, -20, 0.32]].forEach(([x, y, a], i) => { const b = a * (1 + 0.5 * q) + sin(g.t * 3 + i) * 0.03, kx = x * k, ky = W + y * k; D(c, x * 0.28, W - 2, kx, ky, 6.4); const ax = kx + sin(b) * 20 * k, ay = ky - cos(b) * 20 * k; D(c, kx, ky, ax, ay, 5.6); const b2 = b + 0.12; D(c, ax, ay, ax + sin(b2) * 14 * k, ay - cos(b2) * 14 * k, 4.8); });
      D(c, -5, W, -23 * k, W - 6 * k, 6); D(c, -23 * k, W - 6 * k, -31 * k, W - 21 * k, 5); c.restore(); c.globalAlpha = 1;
      c.fillStyle = '#45472f'; c.strokeStyle = INK; c.lineWidth = 2.5; for (const [x, r] of [[30, 6], [40, 8], [54, 9], [66, 6]]) { c.beginPath(); c.arc(x, 2, r * min(1, g.u), PI, TAU); c.closePath(); c.fill(); c.stroke(); }
    },
    hit(P) { SL.BoneKit.shards(P.x, P.y, Math.round(6 * P.p), 320); thr(P, 'smoke', 3, '196,190,166', { s: 14, g: -60 }); },
  };
  // SHIN: one open hand. That's all
  S.shin = {
    p: P(0.0, 0.05, 1.62, 0.02, -0.7, 2.2, 0.6, -0.7, -0.5, -0.2), snd: ['palm', 0.5], cx: 58, firm: 0.25,
    front(c, g) {
      const h = g.j('hF'); SL.SumiKit.enso(c, h.x + 8, h.y, 27 + 9 * g.k, 8 + 5 * g.k, min(1, g.u), 1, -2.0); c.globalAlpha = 1;
      if (g.ht < 0.35 && g.n) { const u = g.ht / 0.35; c.globalAlpha = 1 - u; for (let i = 0; i < 3; i++) { c.strokeStyle = i % 2 ? '#ffffff' : INK; c.lineWidth = 5 * (1 - u) + 1; c.beginPath(); c.arc(h.x + 2, h.y, 16 + i * 10 + 38 * u, -0.7, 0.7); c.stroke(); } c.globalAlpha = 1; }
    },
    // it goes in at the hand and out through the floor behind him
    hit(P, g) { SL.ShinKit.ink(P.x, P.y, P.dir, 6); const q = g.at(-26, 0); FX.dust(q.x, q.y, Math.round(5 * P.p), -P.dir); FX.debris(q.x, q.y, 3, '150,146,138'); },
  };
  // VALKYAN: folds a wing round the front
  S.valkyan = {
    p: P(0.08, 0.3, 1.0, 1.3, 0.8, 1.6, 0.7, -1.0, -0.5, -0.5, 0, 0, 0, 0.1), snd: ['flap', 0.6],
    up() { snd('flap', 0.4); },
    front(c, g) {
      const n = 7, u = min(1.06, g.u), sw = 6 * g.k, C = '#c41a32';
      const tip = []; for (let i = 0; i < n; i++) { const v = i / (n - 1), a = U.lerp(-0.5, 1.5, v), R = U.lerp(56, 94, sin(v * PI * 0.62)) * u; tip.push([18 + cos(a) * R * 0.62 + sw, -88 + sin(a) * R + 4 * sin(g.t * 3 + i)]); }
      for (let i = n - 1; i >= 0; i--) { const [x, y] = tip[i], dx = x - 14, dy = y + 88, l = Math.hypot(dx, dy) || 1, nx = -dy / l * 10, ny = dx / l * 10; c.beginPath(); c.moveTo(14, -90); c.quadraticCurveTo(14 + dx * 0.6 + nx, -88 + dy * 0.6 + ny, x, y); c.quadraticCurveTo(14 + dx * 0.6 - nx, -88 + dy * 0.6 - ny, 14, -86); c.closePath(); ink(c, i % 2 ? '#1f1a22' : '#2c2530', 2.4); }
      for (let i = n - 1; i >= 0; i--) { const [x, y] = tip[i], a = Math.atan2(y + 88, x - 14); c.save(); c.translate(14, -88); c.rotate(a); c.beginPath(); c.ellipse(20 * u, 0, 21 * u, 7, 0, 0, TAU); ink(c, i % 2 ? C : '#e0384e', 2); c.restore(); }
      disc(c, 15, -88, 7, '#2c2530', 2.4);
    },
    hit(P) { SL.ValkKit.feathers(P.x, P.y, Math.round(6 * P.p), 260); FX.sparks(P.x, P.y, 6, '255,179,191', P.dir > 0 ? 0 : PI, 1, 600); },
  };
  // KENI: the desert stands up for him
  S.keni = {
    p: L([-0.02, 0.15, 1.95, 0.35, 1.35, 0.5]), snd: ['sand', 0.7],
    up(g) { snd('sand', 0.5); dustUp(g, 50, 4); },
    front(c, g) {
      const t = g.t, H = 108 * g.u, Lf = [], R = [], n = 9; for (let i = 0; i <= n; i++) { const v = i / n, w = U.lerp(25, 13, v) + 4 * sin(t * 6 + i * 1.1) + 7 * g.k * sin(v * PI), x = 50 + 5 * sin(t * 3.4 + v * 5) + v * v * 9; Lf.push(x - w, 3 - H * v); R.unshift(x + w, 3 - H * v); }
      const q0 = Lf[n], q1 = R[0], all = Lf.concat([[q0[0] + 3, q0[1] - 7], [(q0[0] + q1[0]) / 2 + 3, q0[1] - 12], [q1[0] - 2, q1[1] - 6]], R).flat(); path(c, all); ink(c, '#d6b26a', 3.2); c.save(); path(c, all); c.clip();
      for (let i = 0; i < 7; i++) { const y = -((t * 74 + i * 18) % 126) * g.u; c.strokeStyle = i % 2 ? '#f3e2b8' : '#b38b45'; c.lineWidth = i % 2 ? 4 : 5.5; c.beginPath(); c.moveTo(18, y + 12); c.quadraticCurveTo(50, y + 22, 86, y - 8); c.stroke(); } c.restore(); path(c, all); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    },
    tick(g, f, dt) { if (Math.random() < dt * 20) { const q = g.at(U.rand(36, 68), U.rand(-104, -30)); FX.add({ type: 'flake', x: q.x, y: q.y, vx: U.rand(-90, 90), vy: -60, ay: 500, life: 0.5, size: U.rand(1.6, 3), color: '214,178,106' }); } },
    hit(P) { SL.SandKit.sandBurst(P.x, P.y, Math.round(12 * P.p), 380, P.dir); },
  };
  // SOLIS: holds up a small sun
  S.solis = {
    p: L([-0.1, 0.0, 1.72, 0.05, -0.9, 1.6]), snd: ['chime', 0.35], cx: 60,
    front(c, g) { const h = g.j('hF'); for (let i = 0; i < 2; i++) { c.globalAlpha = 0.22; disc(c, h.x + 15, h.y, (44 + i * 9 + 3 * sin(g.t * 6) + 16 * g.k) * g.u, '#ffd98a', 0); } c.globalAlpha = 1; SL.SolisKit.drawSun(c, h.x + 15, h.y, (23 + 6 * g.k) * g.u, g.t * (1.6 + 5 * g.k), 1, 12); },
    hit(P, g) { const h = g.j('hF'), q = g.at(h.x + 15, h.y); SL.SolisKit.burst(q.x, q.y, 74 * P.p, 9); SL.SolisKit.sparkle(P.x, P.y, 6, 300); },
  };
  // KARI: the weight on the end of the chain, going round very fast
  S.kari = {
    p: L([0.0, 0.1, 1.55, 0.25, 0.2, 1.7]), snd: ['clang', 0.4], cx: 60,
    mv(p, g) { p[2] += sin(g.t * 24) * 0.1; p[3] += cos(g.t * 24) * 0.14; },
    front(c, g) {
      const h = g.j('hF'), K = SL.KariKit, R = (41 + 6 * g.k) * g.u, a = g.t * 19, x = h.x + 7, y = h.y;
      c.globalAlpha = 0.2; disc(c, x, y, R, '#dbe6f0', 0); c.globalAlpha = 1;
      for (let j = 0; j < 11; j++) { c.globalAlpha = 0.85 * (1 - j / 11); c.strokeStyle = j % 2 ? '#5d7590' : '#c8d4e4'; c.lineWidth = 8 - j * 0.6; c.beginPath(); c.arc(x, y, R, a - (j + 1) * 0.24, a - j * 0.24); c.stroke(); }
      c.globalAlpha = 1; for (let i = 2; i >= 0; i--) K.drawChain(c, x, y, x + cos(a - i * 0.5) * R, y + sin(a - i * 0.5) * R, 0, 1, i ? 0.4 / i : 1, g.t); K.drawWeight(c, x + cos(a) * R, y + sin(a) * R, 1.15, 1); c.globalAlpha = 1;
    },
    hit(P) { SL.KariKit.sparks(P.x, P.y, Math.round(9 * P.p), P.dir); ring(P, '219,230,240', 50, { w: 3 }); },
  };

  // =====================================================================
  // the free and the hidden
  // =====================================================================
  // REVA: puts the saw between them and lets it argue
  S.reva = {
    p: P(0.1, 0.05, 0.95, 1.5, 1.35, 0.95, 0.65, -0.85, -0.5, -0.35), snd: ['saw', 0.5], pk: 40,
    mv(p, g) { p[0] += sin(g.t * 70) * 0.015; p[2] += sin(g.t * 61) * 0.035; },
    up() { snd('rev', 0.35); },
    front(c, g) {
      const x = 40, y = -60, R = (36 + 5 * g.k) * g.u, n = 13, sp = g.t * 9;
      c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, R + 4, -1.25, 1.25); c.strokeStyle = INK; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#ff963c'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#ffe2b0'; c.lineWidth = 3.4; c.stroke();
      for (let i = 0; i < n; i++) { const v = ((i / n + sp * 0.11) % 1), a = -1.25 + v * 2.5; c.save(); c.rotate(a); path(c, [R + 7, -5, R + 18, 3, R + 7, 5]); ink(c, '#d7deea', 2); c.restore(); } c.restore();
    },
    tick(g, f, dt) { if (Math.random() < dt * 26) { const q = g.at(80, -60 + U.rand(-26, 26)); FX.sparks(q.x, q.y, 1, '255,190,90', f.facing > 0 ? -0.9 : PI + 0.9, 0.5, 520); } },
    hit(P) { SL.RevaKit.sparks(P.x, P.y, Math.round(14 * P.p), P.dir, 620); thr(P, 'smoke', 2, '90,86,92', { s: 14, g: -90 }); },
  };
  // ROBYN: a few arrows, point down
  S.robyn = {
    p: P(0.16, 0.05, 1.5, 0.25, 0.55, 2.0, 1.25, -1.55, -0.15, -1.35), snd: ['thunk', 0.5],
    up(g) { snd('thunk', 0.4); dustUp(g, 50, 3); },
    front(c, g) {
      [[74, 0.42, 'plain'], [32, 0.02, 'plain'], [61, 0.3, 'plain'], [47, 0.16, 'plain']].forEach(([x, l, ty], i) => { const k = seq(g, i, 4), a = PI / 2 + l * 0.75; c.globalAlpha = cl(k * 3); SL.RobynKit.drawArrow(c, x + (1 - k) * 60 * l, 9 - (1 - k) * 90, a + sin(g.ht * 60) * 0.06 * g.k, 1.62 + 0.14 * (i % 2), ty, true, g.t); }); c.globalAlpha = 1;
      for (const [x, r] of [[32, 6], [47, 7], [60, 8], [73, 6]]) { c.beginPath(); c.arc(x, 2, r * min(1, g.u), PI, TAU); c.closePath(); ink(c, '#8a6a4a', 2); }
    },
    hit(P) { SL.RobynKit.splinters(P.x, P.y, Math.round(7 * P.p)); thr(P, 'feather', 3, '214,72,120', { s: 9, g: 260 }); },
  };
  // RINGO: two rings turning inside each other
  S.ringo = {
    p: L([0.02, 0.06, 1.75, 0.12, 1.3, 0.3]), snd: ['ching', 0.5],
    front(c, g) {
      const D = SL.RingoKit.drawRing, x = 52, y = -62, r = 42 * g.u, s = g.t * (5 + 14 * g.k);
      const A = { a: 0.35, k: max(0.12, abs(cos(s))) }, B = { a: -0.5 + PI / 2, k: max(0.12, abs(sin(s))) }; D(c, x, y, r, s, 'saw', A.k < B.k ? A : B); D(c, x, y, r * 0.8, -s, 'hoop', A.k < B.k ? B : A); c.globalAlpha = 1; disc(c, x, y, 5 * g.u + 5 * g.k, '#e3ebb0', 2.4);
    },
    hit(P) { SL.RingoKit.sparks(P.x, P.y, Math.round(9 * P.p), P.dir, 560); SL.RingoKit.glint(P.x, P.y, 26); },
  };
  // GIZ: hides behind a balloon
  S.giz = {
    p: P(0.25, 0.1, 1.2, 1.2, 1.0, 1.5, 0.95, -1.4, -0.35, -0.9), snd: ['boing', 0.6], cx: 80,
    up() { snd('pop', 0.4); },
    front(c, g) {
      const k = g.k, w = sin(g.ht * 26) * 0.13 * G.decay(g, 5), R = 39 * g.u; if (!(R > 1)) return;
      c.save(); c.translate(58 - 10 * k, -58); c.rotate(sin(g.t * 2.6) * 0.05); line(c, [0, R, -5, R + 14, 3, R + 24, -3, 56], INK, 2); c.scale(1 - 0.38 * k + w, 1 + 0.24 * k - w); poly(c, [-6, R + 7, 0, R - 2, 6, R + 7], '#c81f3a', 2.4);
      c.beginPath(); c.ellipse(0, 0, R * 0.94, R, 0, 0, TAU); ink(c, '#ff4d6a', 3.2); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-R * 0.4, -R * 0.45, R * 0.13, R * 0.25, 0.6, 0, TAU); c.fill();
      // its face changes when you hit it
      c.strokeStyle = INK; c.lineWidth = 3.4; c.fillStyle = INK; if (k > 0.1) { for (const x of [-4, 18]) { line(c, [x - 5, -13, x + 5, -5], INK, 3.4); line(c, [x + 5, -13, x - 5, -5], INK, 3.4); } c.beginPath(); c.arc(7, 13, 6, 0, TAU); c.fill(); } else { for (const x of [-4, 18]) { c.beginPath(); c.ellipse(x, -9, 3.4, 6, 0, 0, TAU); c.fill(); } c.beginPath(); c.arc(7, 4, 14, 0.25, PI - 0.25); c.stroke(); }
      c.restore();
    },
    hit(P) { SL.GizKit.confetti(P.x, P.y, Math.round(10 * P.p), 360); },
  };
  // SPINDLE: cat's cradle
  S.spindle = {
    p: L([0.0, 0.12, 2.2, 0.0, 0.95, 0.05]), snd: ['twang', 0.6],
    mv(p, g) { p[2] += sin(g.t * 2.4) * 0.08; p[4] -= sin(g.t * 2.4) * 0.08; },
    front(c, g) {
      const a = g.j('hF'), b = g.j('hB'), K = SL.SpindleKit, x = 58 - 9 * g.k, y = -64, r = 37 * g.u;
      for (const [h, q] of [[a, -0.9], [a, -2.1], [b, 0.9], [b, 2.1]]) line(c, [h.x, h.y, x + cos(q) * r * 0.8, y + sin(q) * r], '#e8b848', 1.8);
      K.drawWeb(c, x, y, r, sin(g.t * 1.6) * 0.12 + 0.2 * sin(g.ht * 40) * g.k, 1, 1.16); c.globalAlpha = 1; for (const h of [a, b]) disc(c, h.x, h.y, 5, '#f3dcbc', 2);
    },
    hit(P) { thr(P, 'line', 6, ['232,184,72', '243,220,188'], { len: 20, s: 2.4, v: 520, l: 0.7 }); thr(P, 'shard', 4, ['139,90,51', '243,220,188'], { s: 6 }); },
  };
  // CHROMA: every colour at once, one after the other
  S.chroma = {
    p: L([-0.06, 0.05, 1.9, 0.1, 1.2, 0.1]), snd: ['tinkle', 0.6],
    front(c, g) {
      const R = SL.ChromaKit.RAIN_HEX, n = R.length, w = 5.4, r0 = 34; c.lineCap = 'butt';
      c.beginPath(); c.arc(8, -58, r0 + n * w / 2 + 4, -1.12 * g.u, 1.12 * g.u); c.strokeStyle = INK; c.lineWidth = n * w + 6; if (g.u > 0.02) c.stroke();
      for (let i = 0; i < n; i++) { const k = seq(g, i, n, 0.4), gap = 7 * g.k * i / n * 2; if (k < 0.02) continue; c.strokeStyle = R[(i + floor(g.t * 7)) % n]; c.lineWidth = w + 0.6; c.beginPath(); c.arc(8, -58, r0 + 4 + (i + 0.5) * w + gap, -1.06 * k, 1.06 * k); c.stroke(); }
      const a = g.t * 2 % 1.6 - 0.3; if (a > 0 && a < 1) { c.globalAlpha = 0.8; c.strokeStyle = '#ffffff'; c.lineWidth = n * w; c.beginPath(); c.arc(8, -58, r0 + n * w / 2 + 4, -1 + a * 2 - 0.05, -1 + a * 2 + 0.05); c.stroke(); c.globalAlpha = 1; } c.lineCap = 'round';
    },
    hit(P) { SL.ChromaKit.prism(P.x, P.y, Math.round(11 * P.p), 420); SL.ChromaKit.glint(P.x, P.y, 28, '255,255,255'); },
  };
  // MAREN: a wave that hasn't broken yet
  S.maren = {
    p: L([-0.04, 0.0, 2.35, 0.15, 1.75, 0.2]), snd: ['splash', 0.5],
    up(g) { snd('splash', 0.25); const q = g.at(50, 0); SL.MarenKit.splash(q.x, q.y, 5, 260); },
    front(c, g) {
      const u = g.u, t = g.t, k = g.k, w = 3 * sin(t * 4), top = -104 * u;
      c.beginPath(); c.moveTo(22, 3); c.bezierCurveTo(28, -40 * u, 22 + w, -86 * u, 46 + w, top); c.bezierCurveTo(70 + w + 8 * k, top - 8, 88 + w, top + 14, 84 + w, top + 34 * u); c.bezierCurveTo(78 + w, top + 20 * u, 64, top + 20 * u, 62 + w, top + 40 * u); c.bezierCurveTo(60, -36 * u, 66, -14, 82, 3); c.closePath(); ink(c, '#2f8fd2', 3.2);
      c.save(); c.clip(); for (let i = 0; i < 4; i++) { c.strokeStyle = i % 2 ? '#8fd2f7' : '#1d6aa8'; c.lineWidth = 4.5; const o = i * 9 + ((t * 26) % 9); c.beginPath(); c.moveTo(20 + o, 4); c.bezierCurveTo(28 + o, -40 * u, 24 + o, -80 * u, 50 + o * 0.6, top + 4 + o * 0.4); c.stroke(); } c.restore();
      c.fillStyle = '#f2fbff'; c.strokeStyle = INK; c.lineWidth = 2.2; for (let i = 0; i < 6; i++) { const v = i / 5, x = U.lerp(46, 85, v) + w + 5 * k * v, y = top - 4 * sin(v * PI) + v * v * 32 * u + sin(t * 7 + i) * 2; c.beginPath(); c.arc(x, y, (5.6 + (i % 2) * 2.4) * min(1, u), 0, TAU); c.stroke(); c.fill(); } for (let i = 0; i < 6; i++) { const v = i / 5, x = U.lerp(46, 85, v) + w + 5 * k * v, y = top - 4 * sin(v * PI) + v * v * 32 * u + sin(t * 7 + i) * 2; disc(c, x, y, (5.2 + (i % 2) * 2.4) * min(1, u), '#f2fbff', 0); }
    },
    hit(P) { SL.MarenKit.splash(P.x, P.y, Math.round(9 * P.p), 380); SL.MarenKit.bubbles(P.x, P.y, 3); },
  };
  // NULL: access denied
  S.null = {
    p: L([-0.02, 0.0, 1.57, 0.0, -0.3, 0.1]), snd: ['mxblip', 0.8], pk: 60,
    front(c, g, f) {
      const D = SL.NullKit.drawWindow, n = min(4, g.n); for (let i = 0; i <= n; i++) { const pop = i === n ? (i ? cl(g.ht / 0.1) : g.u) : 1; read(c, f, 56 + i * 7, -72 + i * 13, () => D(c, 0, 0, 74, 56, 0, max(0.05, pop), min(1, g.u), 'guard.exe', i % 2 ? 'NO' : 'BLOCKED')); }
      if (g.k > 0.2) { const y = -100 + rnd(g.n) * 80; c.fillStyle = 'rgba(0,214,255,0.8)'; c.fillRect(20, y, 80, 4); c.fillStyle = 'rgba(255,40,160,0.8)'; c.fillRect(26, y + 6, 74, 3); }
    },
    hit(P) { SL.NullKit.pixels(P.x, P.y, Math.round(9 * P.p), 380); },
  };
  // ZEPHRA: stands in the middle of it
  const winds = (c, g, front) => { for (let i = 0; i < 6; i++) { const v = i / 5, k = seq(g, i, 6), rx = (24 + v * 34 + 10 * g.k + 3 * sin(g.t * 4 + i)) * k, y = -8 - v * 104, a = g.t * (9 - v * 2) + i * 1.3; if (rx < 2) continue; for (const [col, w] of [[INK, 8], [i % 2 ? '#96dcbe' : '#dcf5e8', 4.6]]) { c.strokeStyle = col; c.lineWidth = w; for (let j = 0; j < 2; j++) { const s = a + j * PI, e = s + 1.9; c.beginPath(); let on = false; for (let q = 0; q <= 12; q++) { const b = U.lerp(s, e, q / 12); if (sin(b) > 0 !== front) { on = false; continue; } const x = 12 + v * 8 + cos(b) * rx, yy = y + sin(b) * rx * 0.24; if (on) c.lineTo(x, yy); else { c.moveTo(x, yy); on = true; } } c.stroke(); } } } };
  S.zephra = {
    p: P(-0.05, 0.0, 1.9, 0.7, -1.2, 0.5, 0.25, -0.3, -0.25, -0.3), snd: ['whoosh', 0.7],
    up() { snd('whoosh', 0.5); }, back(c, g) { winds(c, g, false); }, front(c, g) { winds(c, g, true); },
    hit(P) { SL.ZephraKit.leaves(P.x, P.y, Math.round(6 * P.p), P.dir * 300); SL.ZephraKit.puff(P.x, P.y, 34); },
  };
  // SUMI: paints something for it to hit
  S.sumi = {
    p: L([0.0, 0.05, 2.5, 0.1, -0.35, 1.8]), snd: ['swing', 0.6],
    mv(p, g) { if (g.t < 0.22) p[2] = U.lerp(2.9, 0.9, g.t / 0.22); else p[2] = 1.35 + 0.05 * sin(g.t * 3); },
    front(c, g) {
      const B = SL.SumiKit.brushLine, HEX = SL.SumiKit.SUMI_HEX; for (let i = 0; i < 3; i++) { const x = 34 + i * 17, pr = g.on ? cl((g.t - i * 0.05) / 0.12) : 1, a = min(1, g.u * 1.4), bend = (i - 1) * 5 + 9 * g.k, pts = []; for (let j = 0; j <= 12; j++) { const v = j / 12; pts.push({ x: x + bend * v * v, y: -112 + (i === 1 ? -4 : 6) + v * 116 }); } B(c, pts, 15 + 3 * g.k, a, pr);
        if (pr >= 1) { c.globalAlpha = a; c.strokeStyle = '#f7f3ea'; c.lineWidth = 2.6; for (const j of [3, 6, 9]) { const q = pts[j]; c.beginPath(); c.moveTo(q.x - 8, q.y); c.quadraticCurveTo(q.x, q.y + 3, q.x + 8, q.y); c.stroke(); } c.strokeStyle = HEX; } }
      if (g.t > 0.2) { c.globalAlpha = min(1, g.u); c.save(); c.translate(72, -14); c.rotate(-0.08); c.fillStyle = SL.SumiKit.SEAL; c.fillRect(-7, -7, 14, 14); c.strokeStyle = '#f7f3ea'; c.lineWidth = 1.8; c.strokeRect(-3.8, -3.8, 7.6, 7.6); c.restore(); } c.globalAlpha = 1;
    },
    hit(P) { SL.SumiKit.splat(P.x, P.y, Math.round(8 * P.p)); },
  };
  // SOMNI: the pillow takes it
  S.somni = {
    p: P(0.1, 0.55, 1.1, 1.0, 0.85, 1.25, 0.3, -0.35, -0.3, -0.3), snd: ['palm', 0.35], cx: 46,
    mv(p, g) { p[0] += sin(g.t * 1.6) * 0.07; p[1] += sin(g.t * 1.6 + 0.6) * 0.08; },
    front(c, g) {
      const k = g.k, w = 0.12 * sin(g.ht * 20) * G.decay(g, 5); at(c, 40 - 6 * k, -58, g.u, 0.12 + sin(g.t * 1.6) * 0.05, () => { c.scale(1 - 0.32 * k + w, 1 + 0.16 * k - w);
        c.beginPath(); c.moveTo(-20, -36); c.quadraticCurveTo(0, -28, 20, -36); c.quadraticCurveTo(26, -34, 23, -26); c.quadraticCurveTo(17, 0, 23, 26); c.quadraticCurveTo(26, 34, 20, 36); c.quadraticCurveTo(0, 28, -20, 36); c.quadraticCurveTo(-26, 34, -23, 26); c.quadraticCurveTo(-17, 0, -23, -26); c.quadraticCurveTo(-26, -34, -20, -36); c.closePath(); ink(c, '#efe4fa', 3.2);
        c.fillStyle = '#c4aaf0'; for (const [x, y, r] of [[-7, -17, 5], [9, -4, 6], [-6, 14, 5.5]]) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + cos(a) * q, y + sin(a) * q); } c.fill(); } line(c, [-18, -31, -12, -24], '#9a78b8', 2); line(c, [18, 31, 13, 24], '#9a78b8', 2); });
    },
    tick(g, f) { const n = floor(g.t / 0.7); if (n !== g.zz) { g.zz = n; if (n > 0) { const h = g.j('head'), q = g.at(h.x + 8, h.y - 16); FX.add({ type: 'glyph', ch: 'z', x: q.x, y: q.y, vx: f.facing * 18, vy: -40, life: 1, size: 20, color: '239,228,250' }); } } },
    hit(P) { SL.SomniKit.feathers(P.x, P.y, Math.round(7 * P.p)); },
  };
  // HUSH: there's nothing there. It holds, though
  S.hush = {
    p: L([0.04, 0.0, 1.85, 0.0, 1.3, 0.0]), snd: ['thunk', 0.35], cx: 56,
    mv(p, g) { const a = g.t * 3.2; p[2] = 1.75 + 0.3 * sin(a); p[4] = 1.35 - 0.3 * sin(a); p[3] = 0.1 + 0.25 * max(0, cos(a)); p[5] = 0.1 + 0.25 * max(0, -cos(a)); },
    front(c, g) {
      const u = min(1, g.u), x = 47, k = g.k; c.globalAlpha = 0.12 + 0.5 * k; path(c, [x, -112 * u, x + 14, -104 * u, x + 14, -6, x, 4]); c.fillStyle = '#ffffff'; c.fill();
      c.globalAlpha = (0.5 + 0.5 * k) * u; c.setLineDash([9, 7]); c.lineDashOffset = -g.t * 12; path(c, [x, -112 * u, x + 14, -104 * u, x + 14, -6, x, 4]); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 2.2; c.stroke(); c.setLineDash([]);
      for (const h of [g.j('hF'), g.j('hB')]) { c.strokeStyle = '#ffffff'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45 - PI / 2; line(c, [h.x + 5 + cos(a) * 6, h.y + sin(a) * 8, h.x + 5 + cos(a) * 11, h.y + sin(a) * 14], INK, 3.6); line(c, [h.x + 5 + cos(a) * 6, h.y + sin(a) * 8, h.x + 5 + cos(a) * 11, h.y + sin(a) * 14], '#ffffff', 2); } }
      if (k > 0.05) { c.globalAlpha = k; const y = -60; for (let i = 0; i < 7; i++) { const a = i * 0.9 + g.n; line(c, [x + 7 + cos(a) * 6, y + sin(a) * 10, x + 7 + cos(a) * 17, y + sin(a) * 40], '#ffffff', 2.4); } } c.globalAlpha = 1;
    },
    hit(P) { SL.HushKit.chalk(P.x, P.y, Math.round(9 * P.p), 300); SL.HushKit.stars(P.x, P.y, 3); },
  };
  // DUKO: both halves of the argument, turning
  S.duko = {
    p: L([-0.04, 0.08, 2.0, 0.1, 1.05, 0.15]), snd: ['chime', 0.35], cx: 62,
    front(c, g) { SL.DukoKit.yinyang(c, 56, -62, 37 * g.u, g.t * (3 + 12 * g.k), 1, 13 * g.k); c.globalAlpha = 1; },
    hit(P) { SL.DukoKit.shards(P.x, P.y, Math.round(7 * P.p)); ring(P, '47,179,90', 58); ring(P, '139,82,190', 40, { life: 0.18, w: 4 }); },
  };
  // BRAGG: go on, then. Hit the medal
  S.bragg = {
    p: P(-0.22, -0.28, 1.45, 1.85, -1.45, -1.85, 0.4, -0.35, -0.55, -0.1), snd: ['ching', 0.5], firm: 0.2, cx: 44, still: true,
    mv(p, g) { const b = 0.5 + 0.5 * sin(g.t * 6); p[3] += 0.16 * b; p[5] -= 0.16 * b; p[0] -= 0.04 * b; },
    back(c, g) { c.save(); c.translate(4, -72); c.rotate(g.t * 0.7); const R = (70 + 14 * g.k) * g.u; for (let i = 0; i < 11; i++) { c.rotate(TAU / 11); path(c, [0, 0, R, -R * 0.15, R, R * 0.15]); c.fillStyle = i % 2 ? 'rgba(255,214,84,0.85)' : 'rgba(255,240,180,0.85)'; c.fill(); } c.restore(); },
    front(c, g) {
      const n = g.j('neck'), y = n.y + 30, x = n.x + 13 - 5 * g.k; poly(c, [n.x - 7, n.y, n.x + 7, n.y, x + 9, y - 14, x - 5, y - 14], '#19a9c8', 2.4); line(c, [n.x, n.y + 2, x + 2, y - 15], '#c9f0f8', 3);
      at(c, x, y, g.u * (1 + 0.2 * g.k), sin(g.t * 3) * 0.06, () => { c.beginPath(); for (let i = 0; i < 28; i++) { const a = i * TAU / 28, r = i % 2 ? 18 : 21; c.lineTo(cos(a) * r, sin(a) * r); } c.closePath(); ink(c, '#f2b81f', 3); disc(c, 0, 0, 14, '#ffd84f', 2); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 4 : 9; c.lineTo(cos(a) * r, sin(a) * r); } c.closePath(); ink(c, '#fff6cf', 2); });
    },
    hit(P) { SL.BraggKit.stars(P.x, P.y, Math.round(6 * P.p), '255,214,84'); ring(P, '255,214,84', 60); },
  };
  // TEMPO: castles
  S.tempo = {
    p: P(-0.04, 0.14, 1.0, 2.05, 0.5, 1.9, 0.35, -0.45, -0.3, -0.2), snd: ['clack', 0.7], firm: 0.4, cx: 74,
    up(g) { snd('clack', 0.6); dustUp(g, 54, 3); },
    front(c, g) { const y = -(1 - min(1, g.u)) * 46; c.fillStyle = 'rgba(28,27,31,0.22)'; c.beginPath(); c.ellipse(54, 2, 26, 5, 0, 0, TAU); c.fill(); SL.TempoKit.drawPiece(c, 'r', 54 - 5 * g.k, 2 + y, 108, 1, cl(g.u * 2), '#f3ead6', -0.13 * g.k + 0.04 * sin(g.ht * 28) * G.decay(g, 6)); c.globalAlpha = 1; },
    hit(P) { SL.TempoKit.chips(P.x, P.y, Math.round(8 * P.p)); },
  };
  // SUPERIOR: swings the cape round. The cape is fine
  S.superior = {
    p: P(-0.06, -0.12, 1.75, 0.45, -0.6, 2.05, 0.4, -0.3, -0.5, -0.1), snd: ['flap', 0.5], firm: 0.25,
    up() { snd('flap', 0.4); },
    front(c, g) {
      const h = g.j('hF'), s = g.j('sh'), u = min(1.05, g.u), t = g.t, k = g.k, X = (v) => U.lerp(s.x - 6, h.x + 10, v * u), w = (i) => 5 * sin(t * 5 + i * 1.7) + 9 * k * sin(i * 2 + g.ht * 30);
      c.beginPath(); c.moveTo(s.x - 6, s.y - 2); c.quadraticCurveTo((s.x + h.x) / 2, h.y + 6, h.x + 4, h.y - 6); c.quadraticCurveTo(h.x + 15 + k * -8, h.y + 34, h.x + 16 + w(0), -10); const n = 4; for (let i = 0; i < n; i++) { const a = X(1 - i / n) + 8 + w(i), b = X(1 - (i + 1) / n) - (i === n - 1 ? 8 : 0) + w(i + 1); c.quadraticCurveTo((a + b) / 2, -20 + (i % 2) * 5, b, -7 + (i % 2) * 5); } c.closePath(); ink(c, '#1a1820', 3.2);
      c.save(); c.clip(); for (let i = 0; i < 4; i++) { const x = U.lerp(s.x + 4, h.x + 4, (i + 0.4) / 4); c.strokeStyle = i % 2 ? '#d61f2c' : '#3a3440'; c.lineWidth = i % 2 ? 6 : 4; c.beginPath(); c.moveTo(U.lerp(s.x, h.x, (i + 0.5) / 4), h.y); c.quadraticCurveTo(x, -50, x + w(i), 0); c.stroke(); } c.restore();
    },
    hit(P, g) { ring(P, '230,36,48', 70); ring(P, '255,255,255', 44, { w: 3, life: 0.18 }); const q = g.at(0, 0); FX.debris(q.x, q.y, Math.round(4 * P.p), '120,116,124'); FX.dust(q.x, q.y, 3, -P.dir); },
  };

  // =====================================================================
  // the pledged
  // =====================================================================
  // NYX: a moon with the light on the outside
  S.nyx = {
    snd: ['shard', 0.4], cx: 64,
    front(c, g) { c.save(); c.translate(56, -62); SL.NyxNight.moon(c, 32, g.t, max(0.05, g.u) * (1 + 0.16 * g.k)); c.restore(); c.globalAlpha = 1; },
    hit(P) { thr(P, 'feather', 5, '150,200,240', { s: 10, g: 240 }); SL.NyxKit.blackBits(P.x, P.y, Math.round(6 * P.p), 320); },
  };
  // RUMBLE: the big drum. Do hit it
  S.rumble = {
    p: P(0.0, 0.1, 2.35, 1.0, 2.75, 0.7, 0.55, -0.7, -0.45, -0.35), snd: ['taiko', 0.6], cx: 70,
    front(c, g) {
      at(c, 50, -50, 0.3 + 0.7 * g.u, 0, () => {
        const k = g.k, r = sin(g.ht * 50) * 5 * G.decay(g, 7); c.fillStyle = INK; path(c, [-14, 46, -6, 30, 2, 46]); c.fill(); path(c, [4, 46, 10, 30, 18, 46]); c.fill();
        c.beginPath(); c.moveTo(-18, -38); c.quadraticCurveTo(0, -47, 18, -38); c.lineTo(18, 38); c.quadraticCurveTo(0, 47, -18, 38); c.closePath(); ink(c, '#8d5a3a', 3.4); c.save(); c.clip(); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#a56c47' : '#7a4c30'; c.fillRect(-18, -46 + i * 19, 36, 10); } c.restore();
        for (const sg of [-1, 1]) for (let i = 0; i < 6; i++) disc(c, sg * 12, -31 + i * 12.4, 2.4, '#d5dcea', 1.4);
        // the skin, turned a little our way
        c.beginPath(); c.ellipse(20, 0, 14, 42, 0, 0, TAU); ink(c, '#55607a', 3.2); c.beginPath(); c.ellipse(20.5 - 5 * k, 0, 10.5, 36, 0, 0, TAU); ink(c, '#f0e6d2', 2.2); c.beginPath(); c.ellipse(20.5 - 9 * k + r * 0.6, 0, 5 + 1.6 * k, 16 + 5 * k, 0, 0, TAU); c.fillStyle = '#96a5c3'; c.fill(); c.beginPath(); c.ellipse(20.5 - 9 * k + r * 0.6, 0, 2.2, 7, 0, 0, TAU); c.fillStyle = '#55607a'; c.fill(); });
      for (let i = 0; i < 3; i++) { const v = g.ht * 4 - i * 0.22; if (g.n && v > 0 && v < 1) { c.globalAlpha = 1 - v; c.strokeStyle = i % 2 ? '#ffffff' : '#96a5c3'; c.lineWidth = 6 * (1 - v) + 1; c.beginPath(); c.arc(50, -50, 30 + v * 52, -0.8, 0.8); c.stroke(); } } c.globalAlpha = 1;
    },
    hit(P) { SL.RumbleKit.shock(P.x, P.y, P.p > 1.1); },
  };
  // FERN: grew this one herself
  S.fern = {
    p: P(0.22, 0.12, 1.35, 0.6, 1.0, 1.0, 1.0, -1.45, -0.3, -1.0), snd: ['swing', 0.5],
    up(g) { snd('pluck', 0.4); dustUp(g, 48, 2); },
    front(c, g) {
      const K = SL.FernKit; [[78, -0.62, 58, 14, K.LEAF_D], [26, -1.95, 58, 14, K.LEAF_D], [66, -1.02, 88, 19, '#6fbf45'], [36, -1.72, 88, 19, '#6fbf45'], [50, -1.4, 114, 25, K.LEAF]].forEach(([x, a, l, w, col], i) => { const k = seq(g, i, 5, 0.45), A = a + sin(g.t * 2.2 + i) * 0.03 - 0.12 * g.k + 0.06 * sin(g.ht * 30) * G.decay(g, 5), x0 = U.lerp(50, x, 0.35); if (k < 0.05) return; K.leaf(c, x0, 3, A, l * k, w * min(1.1, k) * 1.5, col);
        c.save(); c.translate(x0, 3); c.rotate(A); c.strokeStyle = K.LEAF_D; if (col === K.LEAF_D) c.strokeStyle = '#2a5218'; c.lineWidth = 2; for (let j = 1; j < 5; j++) { const q = l * k * j * 0.19; c.beginPath(); c.moveTo(q + 8, -w * 0.45); c.lineTo(q, 0); c.lineTo(q + 8, w * 0.45); c.stroke(); } line(c, [2, 0, l * k * 0.92, 0], c.strokeStyle, 2.4); c.restore(); });
      disc(c, 48, -4, 8 * min(1, g.u), K.PINK, 2.4); disc(c, 48, -4, 3.4 * min(1, g.u), '#ffe27a', 0);
    },
    hit(P) { SL.FernKit.leaves(P.x, P.y, Math.round(8 * P.p), 340); },
  };
  // VESPER: wraps herself up, and lets the echo go and see
  S.vesper = {
    p: P(0.06, 0.38, 1.3, 1.3, 1.1, 1.6, 0.35, -0.6, -0.2, -0.5), snd: ['flap', 0.5],
    up() { snd('flap', 0.35); },
    front(c, g) {
      const u = min(1.06, g.u), k = g.k, a = [2, -92], tp = [40 * u, -114 - 6 * k], q = [58 * u - 9 * k, -74], b1 = [52 * u - 6 * k, -36], b2 = [34 * u, -14], b3 = [8, -22];
      c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(18 * u, -104, tp[0], tp[1]); c.quadraticCurveTo(50 * u, -96, q[0], q[1]); c.quadraticCurveTo(44 * u, -56, b1[0], b1[1]); c.quadraticCurveTo(38 * u, -30, b2[0], b2[1]); c.quadraticCurveTo(20 * u, -30, b3[0], b3[1]); c.closePath(); ink(c, '#463d5c', 3.2);
      for (const p of [q, b1, b2]) { c.beginPath(); c.moveTo(tp[0], tp[1]); c.quadraticCurveTo(U.lerp(tp[0], p[0], 0.5) - 7, U.lerp(tp[1], p[1], 0.5), p[0], p[1]); c.strokeStyle = '#8a78b0'; c.lineWidth = 2.6; c.stroke(); } disc(c, tp[0], tp[1], 3.4, '#e8dcff', 2);
      for (let i = 0; i < 3; i++) { const v = (g.t * 1.5 + i / 3) % 1; c.globalAlpha = (1 - v) * 0.85 * min(1, g.u); c.strokeStyle = '#c8aaff'; c.lineWidth = 5 - 3 * v; c.beginPath(); c.arc(26, -70, 40 + v * 34, -0.62, 0.62); c.stroke(); } c.globalAlpha = 1;
    },
    hit(P) { SL.VesperKit.ping(P.x, P.y, P.p > 1.1); thr(P, 'glow', 5, '200,170,255', { s: 9, s1: 1, g: 0 }); },
  };
  // TECHMASTER: you're on television
  S.techmaster = {
    p: P(-0.06, 0.02, 1.85, 0.25, 1.35, 0.35, 0.35, -0.35, -0.35, -0.2), snd: ['glitch', 0.5], cx: 76,
    front(c, g, f) {
      const w = 82 * g.u; if (w < 4) return; read(c, f, 62, -28 + 2 * sin(g.t * 3), () => SL.TechKit.drawTV(c, 0, 0, w, g.t, { inside: g.k > 0.05 ? (q, x, y, ww, h) => { ['#ffffff', '#ffe27a', '#6ef0e0', '#8ef0b0', '#ff7fe0', '#ff6a7a', '#6a5aff'].forEach((col, i) => { q.fillStyle = col; q.fillRect(x + ww * i / 7, y, ww / 7 + 1, h); }); } : (q, x, y, ww, h) => { q.globalAlpha = 0.9; q.fillStyle = '#b25cff'; const yy = y + ((g.t * 0.7) % 1) * h; q.fillRect(x, yy, ww, 5); } })); c.globalAlpha = 1;
    },
    hit(P) { SL.TechKit.pixels(P.x, P.y, Math.round(9 * P.p), 380); FX.sparks(P.x, P.y, 5, '239,220,255', P.dir > 0 ? 0 : PI, 1, 600); },
  };
  // SHUTTER: closes the shutter
  S.shutter = {
    p: L([-0.02, 0.14, 1.85, 0.4, 1.5, 0.6]), snd: ['flashpop', 0.6], cx: 62,
    front(c, g) {
      at(c, 56, -62, g.u, 0, () => {
        const R = 38, op = (0.42 + 0.05 * sin(g.t * 2)) * (1 - min(1, g.k * 1.7)), n = 7; disc(c, 0, 0, R + 7, '#e05a47', 3.4); disc(c, 0, 0, R, 'rgba(255,225,217,0.35)', 2.4); c.save(); c.beginPath(); c.arc(0, 0, R - 1, 0, TAU); c.clip();
        for (let i = 0; i < n; i++) { c.save(); c.rotate(i * TAU / n + 0.5 * (1 - op) + g.t * 0.2); const r = R * op; path(c, [r, -R * 1.4, r, R * 0.9, R * 1.6, R * 1.6, R * 1.6, -R * 1.4]); ink(c, i % 2 ? '#3d3a44' : '#4c4855', 2.2); c.restore(); } c.restore();
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(c, [cos(a) * (R + 2.5), sin(a) * (R + 2.5), cos(a) * (R + 5.5), sin(a) * (R + 5.5)], '#ffe1d9', 2); } });
    },
    hit(P) { FX.add({ type: 'flare', x: P.x, y: P.y, rot: 0, life: 0.18, size: 62 * P.p, color: '255,240,226', add: false }); SL.ShutterKit.sparkle(P.x, P.y, Math.round(6 * P.p), 300); },
  };
  // ASTER: joins the dots into a shield
  const KITE = [[46, -112], [76, -92], [79, -54], [58, -8], [36, -48], [32, -90]], KL = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 4], [1, 4], [2, 4]];
  S.aster = {
    p: L([-0.05, -0.05, 2.0, 0.05, 0.9, 0.1]), snd: ['tinkle', 0.5], cx: 66,
    front(c, g) {
      const K = SL.AsterKit, k = g.k, pt = KITE.map(([x, y], i) => [x + 2 * sin(g.t * 2 + i * 2) + (x - 56) * 0.22 * k, y + 2 * cos(g.t * 1.7 + i) + (y + 60) * 0.12 * k]), sh = pt.slice(0, 6);
      c.globalAlpha = 0.62 * min(1, g.u); path(c, [].concat(...sh)); c.fillStyle = '#1d2560'; c.fill(); c.globalAlpha = 1;
      KL.forEach(([a, b], i) => { const v = seq(g, i, KL.length, 0.6); if (v <= 0.02) return; const A = pt[a], B = pt[b]; K.starLine(c, A[0], A[1], U.lerp(A[0], B[0], min(1, v)), U.lerp(A[1], B[1], min(1, v)), 1, i < 6 ? 3 : 2); });
      pt.forEach((q, i) => K.drawStar(c, q[0], q[1], (i % 2 ? 7.5 : 10) * (1 + 0.6 * k) * min(1, seq(g, i, 6)), 1, null, g.t * 0.6 + i)); c.globalAlpha = 1;
    },
    hit(P) { SL.AsterKit.sparkle(P.x, P.y, Math.round(10 * P.p), 340); },
  };
  // QUEENIE: pick a card. Not that one
  S.queenie = {
    p: P(-0.08, -0.02, 1.5, 0.2, -0.55, 2.0, 0.35, -0.3, -0.4, -0.15), snd: ['card', 1], cx: 66,
    up() { snd('card', 0.8); },
    front(c, g, f) {
      const C = SL.QueenieKit.card, F = ['back', 'X', 'Q'], fl = g.n ? cl(g.ht / 0.2) : 1, face = F[(g.n + (fl < 0.5 ? 2 : 0)) % 3]; c.save(); c.translate(52, -58); c.rotate(0.05); for (const o of [-1, 1]) { c.save(); c.translate(o * 9 * g.u, 4); c.rotate(o * 0.13 * g.u); C(c, 0, 0, 58 * g.u, 0, 'back', g.t); c.restore(); } c.restore();
      if (g.u > 0.05) read(c, f, 56, -60, () => C(c, 0, 0, 66 * g.u, 0.03, face, g.t, fl));
    },
    hit(P) { SL.QueenieKit.hearts(P.x, P.y, Math.round(5 * P.p), 280); thr(P, 'petal', 4, '255,250,240', { s: 8, g: 380 }); },
  };
  // CHEF: a very good pan
  S.chef = {
    p: P(0.05, 0.1, 1.3, 0.55, 0.9, 1.0, 0.55, -0.7, -0.45, -0.35), snd: ['clang', 0.55], cx: 70,
    front(c, g) {
      const h = g.j('hF'), k = g.k, w = sin(g.ht * 45) * 0.05 * G.decay(g, 5); wire(c, [h.x - 5, h.y + 6, 54, -58], '#6b4a34', 6); at(c, 62 - 5 * k, -62, g.u, 0.08 + w, () => { c.scale(0.5, 1); disc(c, -9, 0, 41, '#26242b', 4); disc(c, 0, 0, 40, '#4a4752', 4); disc(c, 4, 0, 32, '#34313a', 3); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 4; c.beginPath(); c.arc(4, 0, 25, -2.3, -1.4); c.stroke(); });
      for (let i = 0; i < 2; i++) { c.globalAlpha = 0.6 * min(1, g.u); c.strokeStyle = '#fff4e6'; c.lineWidth = 3; c.beginPath(); for (let j = 0; j <= 8; j++) { const y = -106 - j * 3 - (g.t * 20) % 5; c.lineTo(56 + i * 13 + sin(j * 0.9 + g.t * 6 + i) * 3.4, y); } c.stroke(); } c.globalAlpha = 1;
    },
    hit(P) { SL.ChefKit.bits(P.x, P.y, Math.round(9 * P.p), 340); FX.sparks(P.x, P.y, 5, '255,226,170', P.dir > 0 ? 0 : PI, 1, 600); },
  };
  // BIRERT: goes back to his default pose. It's surprisingly solid
  S.birert = {
    p: P(0, 0, 1.57, 0, -1.57, 0, 0.09, -0.02, -0.09, -0.02), snd: ['clack', 0.5], cx: 64, pk: 60, firm: 0.15,
    front(c, g) {
      const n = 8, R = 41 * g.u, x = 58, y = -60, q = floor(g.t * 12) / 12, rt = q * 0.9, V = (i, r) => [x + cos(rt + i * TAU / n) * r, y + sin(rt + i * TAU / n) * r]; const sh = (v) => { const z = Math.round(U.lerp(104, 236, cl(v))); return 'rgb(' + z + ',' + z + ',' + (z + 6) + ')'; };
      for (let i = 0; i < n; i++) { const o = 9 * g.k * rnd(i + g.n), A = V(i, R + o), B = V(i + 1, R + o), a = V(i + 0.5, R * 0.52), b = V(i + 1.5, R * 0.52), li = (j) => 0.55 - 0.45 * cos(rt + (i + j) * TAU / n - 0.9 + PI * 0.4); poly(c, [...A, ...B, ...a], sh(li(0.5)), 1.8); poly(c, [...B, ...a, ...b], sh(li(1) + 0.12), 1.8); poly(c, [...a, ...b, x, y], sh(li(1) * 0.6 + 0.42), 1.8); }
      if (g.k > 0.05) { c.globalAlpha = g.k; c.strokeStyle = '#ff9a3c'; c.lineWidth = 2; for (let i = 0; i < n; i++) { path(c, [...V(i, R), ...V(i + 1, R), ...V(i + 0.5, R * 0.52)]); c.stroke(); } c.globalAlpha = 1; }
    },
    hit(P) { SL.BirertKit.polys(P.x, P.y, Math.round(9 * P.p), 360); },
  };
  // MASQUE: the parasol's already open. The curtain helps
  S.masque = {
    snd: ['card', 0.9], cx: 58,
    back(c, g, f) {
      const u = min(1.05, g.u), W = 13, Q = f.def.fxPal ? [f.def.colors.dark, f.def.colors.main] : ['#8c2338', '#a92f45']; c.save(); for (let i = 5; i >= 0; i--) { const x = -44 + i * W * 1.5, H = 112 * u, s = 4 * sin(g.t * 2.4 + i) + 8 * g.k; c.beginPath(); c.moveTo(x - W, -122); c.lineTo(x + W, -122); c.quadraticCurveTo(x + W - 3, -122 + H * 0.6, x + W * 0.8 + s, -122 + H); c.quadraticCurveTo(x + s, -122 + H + 7, x - W * 0.8 + s, -122 + H); c.quadraticCurveTo(x - W + 3, -122 + H * 0.6, x - W, -122); c.closePath(); c.globalAlpha = 0.92 * min(1, u); ink(c, Q[(i + 1) % 2], 2.4); }
      c.globalAlpha = min(1, u); wire(c, [-62, -122, 72, -122], '#f2a93b', 5); for (const x of [-62, 72]) disc(c, x, -122, 6, '#ffd98a', 2.4); c.restore();
    },
    hit(P, g, f) { SL.MasqueArt.paper(P.x, P.y, Math.round(9 * P.p), 300, -1); if (f.pup.fx) f.pup.fx.spin = (f.pup.fx.spin || 0) + 2; },
  };
  // DIGBY: always carries a spare
  S.digby = {
    p: P(0.28, 0.1, 1.3, 0.7, 0.9, 1.0, 0.95, -1.35, -0.35, -0.9), snd: ['rock', 0.45], firm: 0.5, cx: 66,
    up(g) { dustUp(g, 50, 4); const q = g.at(50, 0); SL.DigbyKit.dirt(q.x, q.y, 6, 240); snd('crumble', 0.25); },
    front(c, g, f) {
      read(c, f, 50, 4 + (1 - min(1, g.u)) * 100, () => { c.save(); c.beginPath(); c.rect(-60, -130, 120, 130 - (1 - min(1, g.u)) * 100); c.clip(); c.scale(1.42, 1.42); SL.DigbyKit.stone(c, 0, 0, 52, ['R.I.P.'], 1); if (g.n) line(c, [4, -66, -2, -54, 6, -46, 0, -34], INK, 1.8); if (g.n > 2) line(c, [-26, -30, -14, -26, -10, -16], INK, 1.8); c.restore(); });
      for (const [x, r] of [[14, 8], [27, 10], [42, 11], [58, 11], [74, 9], [86, 7]]) { c.beginPath(); c.arc(x, 3, r * min(1, g.u), PI, TAU); c.closePath(); ink(c, '#6f5b45', 2.2); }
    },
    hit(P, g) { thr(P, 'rock', 7, ['167,163,155', '120,116,110'], { s: 7 }); const q = g.at(56, 0); SL.DigbyKit.dirt(q.x, q.y, 4, 200); },
  };

  // =====================================================================
  // earned the hard way
  // =====================================================================
  // MANO: a hand, meaning stop
  S.mano = {
    p: L([-0.05, 0.05, 1.7, 0.05, 1.0, 1.6]), snd: ['palm', 0.55], cx: 66,
    front(c, g) { const s = 0.7 * g.u; if (s < 0.05) return; const A = SL.Bosses && SL.Bosses.art; if (A) A.drawGlove(c, { side: 1, x: 60 - 6 * g.k, y: -56, rot: 0.06 + 0.05 * sin(g.t * 2), pose: 'open', sc: s, alpha: 1, shake: 0, flash: g.k > 0.6 ? 1 : 0, pad: 9, lw: 4, fill: g.f.pup.fx.gFill, cuff: g.f.pup.fx.gCuff }, false); },
    hit(P) { SL.ManoKit.stars(P.x, P.y, Math.round(6 * P.p), 300); ring(P, '150,120,255', 58); },
  };
  // PIPER: Pip sits up
  S.piper = {
    p: P(-0.04, 0.12, 1.35, 1.35, 1.15, 1.3, 0.3, -0.3, -0.3, -0.15), snd: ['hiss', 0.5], cx: 60,
    up() { snd('hiss', 0.3); },
    front(c, g) {
      const pts = [], n = 34, u = min(1.04, g.u); for (let i = 0; i <= n; i++) { const v = i / n, q = max(0, v - 0.55) / 0.45; pts.push({ x: 50 + (v < 0.6 ? cos(v * 21) * 25 * (1 - v * 0.35) : U.lerp(cos(0.6 * 21) * 20, 2 + 9 * sin(q * PI) + 3 * sin(g.t * 3), min(1, q * 2))), y: (-5 - v * v * 24 * (v < 0.6 ? 1.7 : 1) - q * 66) * u + (v < 0.6 ? sin(v * 21) * 4 : 0) }); }
      SL.PiperKit.tube(c, pts, 4, 9.5, g.k > 0.6); const h = pts[n]; SL.PiperKit.snakeHead(c, h.x + 4 + 12 * g.k, h.y - 5, 0.1 + 0.08 * sin(g.t * 3) - 0.2 * g.k, 0.36, { jaw: g.k > 0.05 ? 0.9 : 0.12, angry: true, eye: 'open' }); c.globalAlpha = 1;
    },
    hit(P) { SL.PiperKit.venom(P.x, P.y, Math.round(6 * P.p), 280); SL.PiperKit.notes(P.x, P.y, 3, 200); },
  };
  // DOODLE: a brick wall, drawn in a hurry
  S.doodle = {
    p: P(0.42, 0.3, 2.35, 1.75, 2.1, 1.95, 1.1, -1.75, -0.2, -1.4), snd: ['bonk', 0.5], cx: 70,
    up() { snd('pop', 0.5); },
    front(c, g) {
      const w = 0.09 * sin(g.ht * 30) * G.decay(g, 6), u = g.u; c.save(); c.translate(54, 3); c.transform(1 + 0.16 * (1 - min(1, u)), 0, -w - 0.05, max(0.02, u), 0, 0); poly(c, [-22, 0, -20, -108, 2, -111, 22, -106, 21, 0], '#d9604a', 3.6);
      c.save(); path(c, [-22, 0, -20, -108, 2, -111, 22, -106, 21, 0]); c.clip(); for (let r = 0; r < 8; r++) { const y = -r * 14; line(c, [-24, y, 24, y + 1], '#f6f0e2', 3); for (const x of r % 2 ? [-10, 12] : [1, 23]) line(c, [x, y, x, y - 14], '#f6f0e2', 3); } c.fillStyle = 'rgba(28,27,31,0.18)'; c.fillRect(11, -112, 14, 114); if (g.n) line(c, [2, -112, -6, -92, 5, -78, -3, -62], INK, 3); if (g.n > 2) line(c, [22, -46, 8, -38, 12, -22], INK, 3); c.restore(); path(c, [-22, 0, -20, -108, 2, -111, 22, -106, 21, 0]); c.strokeStyle = INK; c.lineWidth = 3.6; c.stroke(); c.restore();
    },
    hit(P) { thr(P, 'rock', 7, ['217,96,74', '178,70,54', '246,240,226'], { s: 7 }); SL.DoodleKit.stars(P.x, P.y, 4, 280); },
  };
  // TETRA: all four, taking turns
  const EO = ['fire', 'ice', 'volt', 'earth'];
  S.tetra = {
    p: L([-0.05, 0.0, 1.95, 0.05, 1.25, 0.05]), snd: ['chime', 0.35], cx: 64,
    front(c, g) {
      const K = SL.TetraKit, x = 56, y = -61, R = (25 + 9 * g.k) * g.u, a0 = g.t * (2.4 + 10 * g.k), q = EO.map((e, i) => { const a = a0 + i * PI / 2; return [x + cos(a) * R, y + sin(a) * R]; });
      c.globalAlpha = 0.4 * min(1, g.u); path(c, [].concat(...q)); c.fillStyle = '#f6f3ec'; c.fill(); c.globalAlpha = 1; path(c, [].concat(...q)); if (R > 1) { c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#f6f3ec'; c.lineWidth = 3; c.stroke(); }
      q.forEach(([X, Y], i) => { const act = i === g.n % 4, r = (act ? 21 : 15) * g.u; if (r < 1) return; K.diamond(c, X, Y, r, K.EL[EO[i]].hex); K.diamond(c, X, Y, r * 0.45, '#ffffff', 'rgba(255,255,255,0)'); });
    },
    hit(P, g) { SL.TetraKit.burst(EO[(g.n + 3) % 4], P.x, P.y, 0.7 * P.p); },
  };
  // ENTROPY: something's in the way. It isn't sure what
  const EPO = [L([-0.1, 0.4, 2.4, 0.9, 0.4, 2.6]), P(0.35, -0.4, 0.4, 2.3, 2.7, 0.8, 0.9, -1.3, -0.3, -0.5), P(-0.3, 0.6, 1.4, 1.5, -1.9, -0.8, 0.2, -0.9, -0.7, -0.1)];
  const hs = (h, l) => 'hsl(' + (((h % 360) + 360) % 360) + ',92%,' + l + '%)';
  S.entropy = {
    p: EPO[0], snd: ['dice', 0.8], pk: 46, raw: true,
    mv(p, g) { const q = EPO[(g.seed + g.n) % 3]; for (let i = 0; i < 10; i++) p[i] = q[i] + sin(g.t * 9 + i * 2) * 0.05; },
    front(c, g, f) {
      if (SL.EntropyInk && SL.EntropyInk.on(f)) { SL.EntropyInk.guard(c, min(1, g.u), g.k, g.t); return; }
      for (let i = 0; i < 12; i++) {
        const k = seq(g, (i * 5) % 12, 12), cx = i % 3, cy = floor(i / 3), sd = g.seed + i * 7 + (g.n + floor(g.t * 1.4 + rnd(i) * 3)) * 13, r = rnd(sd); if (k < 0.05) continue;
        at(c, 36 + cx * 20 + 8 * g.k * (rnd(sd + 1) - 0.3) * 2, -96 + cy * 25 + 8 * g.k * (rnd(sd + 2) - 0.5) * 2, k, (rnd(sd + 3) - 0.5) * (0.5 + 2 * g.k), () => {
          const col = hs(g.t * 70 + i * 47 + g.n * 90, 60), sh = floor(r * 6); c.beginPath(); if (sh === 0) c.arc(0, 0, 11, 0, TAU); else if (sh === 1) { c.moveTo(0, -13); c.lineTo(12, 10); c.lineTo(-12, 10); c.closePath(); } else if (sh === 2) c.roundRect(-10, -11, 20, 22, 3); else if (sh === 3) for (let j = 0; j < 10; j++) { const a = j * PI / 5, q = j % 2 ? 6 : 13; c.lineTo(cos(a) * q, sin(a) * q); } else if (sh === 4) c.ellipse(0, 0, 13, 7, 0.6, 0, TAU); else { c.moveTo(-10, -10); c.lineTo(10, -6); c.lineTo(5, 11); c.lineTo(-12, 7); } c.closePath(); ink(c, i % 4 === 3 ? '#17141c' : i % 4 === 1 ? '#f2efe9' : col, 2.6);
          if (sh === 2) for (const [x, y] of [[-4, -5], [4, -5], [0, 0], [-4, 5], [4, 5]]) disc(c, x, y, 1.9, i % 4 === 3 ? col : INK, 0); if (sh === 4) { disc(c, 0, 0, 5, '#ffffff', 1.6); disc(c, 2, 0, 2.2, INK, 0); } });
      }
    },
    hit(P, g) { const cs = ['255,42,109', '34,229,255', '255,214,40', '242,239,233']; thr(P, 'pixel', 5, cs, { s: 9 }); thr(P, 'shard', 4, cs, { s: 9 }); thr(P, 'glyph', 2, cs, { s: 24, ch: ['?', '!', '%', '&'] }); if (g.n % 2) ring(P, cs[g.n % 3], 60); },
  };
  // GLYPH: a firewall. In the literal sense
  const ROW = ['+--+', '|##|', '|%#|', '|##|', '|#@|', '|##|', '|&#|', '|##|', '+--+'];
  S.glyph = {
    p: L([0.0, 0.05, 1.6, 0.05, 1.15, 0.1]), snd: ['click', 0.8], cx: 64,
    front(c, g, f) {
      const K = SL.GlyphKit, root = f.pup.fx && f.pup.fx.root, Q = f.def.style.glyph || {}, skin = !!f.def.fxPal, gc = Q.col || '#57ff86'; read(c, f, 56, -7, () => {
        c.font = '900 15px "Courier New", Consolas, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; const n = min(ROW.length, floor(g.u * ROW.length + 0.2));
        c.fillStyle = skin ? 'rgba(26,16,64,0.85)' : 'rgba(11,36,20,0.82)'; c.fillRect(-20, -n * 12.4 + 5, 40, n * 12.4); for (let r = 0; r < n; r++) for (let i = 0; i < 4; i++) { const sd = r * 5 + i + floor(g.t * 5) * 31, ch = (i === 1 || i === 2) && r > 0 && r < 8 && rnd(sd) < 0.16 ? '01$?*/'[floor(rnd(sd + 2) * 6)] : ROW[r][i], q = g.k * (rnd(r * 9 + i + g.n) - 0.5) * 22, x = -14.4 + i * 9.6 + q, y = -r * 12.4 + q * 0.4; c.strokeStyle = INK; c.lineWidth = 3.6; c.strokeText(ch, x, y); c.fillStyle = root ? Q.root || K.AMBER : g.k > 0.5 && rnd(sd + 4) < 0.5 ? '#ffffff' : i === 0 || i === 3 || r === 0 || r === 8 ? skin ? f.def.colors.light : '#d9ffe4' : gc; c.fillText(ch, x, y); } });
    },
    hit(P) { SL.GlyphKit.spray(P.x, P.y, Math.round(8 * P.p), 340); },
  };
  // PUTTY: a big flat bit of clay, with your fist in it
  S.putty = {
    p: L([0.05, 0.1, 1.55, 0.15, 1.15, 0.25]), snd: ['splat', 0.6], cx: 60,
    up() { snd('pop', 0.35); },
    raw: true,
    front(c, g, f) {
      const K = SL.PuttyKit, M = (f.def.style.clay && f.def.style.clay.torso) || K.PAL.torso, b = floor(g.t * 8), u = g.u; if (u < 0.06) return;
      K.lump(c, 52 + 3 * g.k, -56, 17 * u + 5 * g.k, 54 * u - 5 * g.k, 0.03, M, 5, b, 1, 2); K.lump(c, 49, -5, 25 * u, 9 * u, 0, M, 9, b, 1);
      for (let i = 0; i < min(4, g.n); i++) { const y = -90 + i * 23, s = i === min(4, g.n) - 1 ? 1 + 0.4 * g.k : 1; c.beginPath(); c.ellipse(58, y, 6.4 * s, 8.4 * s, 0, 0, TAU); ink(c, K.shade(M[0], 0.7), 2); c.strokeStyle = K.shade(M[0], 0.5); c.lineWidth = 1.6; for (const q of [-3, 0.5, 4]) { c.beginPath(); c.moveTo(55, y + q); c.lineTo(61, y + q); c.stroke(); } }
    },
    hit(P) { SL.PuttyKit.splat(P.x, P.y, Math.round(8 * P.p), 320); },
  };
  // ENGINEER: site safety
  S.engineer = {
    p: P(0.2, 0.05, 1.35, 0.55, 1.05, 0.9, 0.95, -1.35, -0.4, -0.8), snd: ['clang', 0.6], firm: 0.4, cx: 74,
    up() { snd('clang', 0.3); },
    front(c, g) {
      const y = -(1 - cl(g.t / 0.1)) * 90 * (g.on ? 1 : 0); c.save(); c.globalAlpha = g.on ? 1 : cl(g.u * 1.4); c.translate(56, y); wire(c, [-16, 2, -26, 2], '#9aa3ad', 6); wire(c, [-6, -40, -27, 1], '#9aa3ad', 5);
      box(c, -13, -108, 27, 111, 3, '#7d8792', 3.4); c.save(); c.beginPath(); c.roundRect(-13, -108, 27, 111, 3); c.clip(); c.fillStyle = '#99a3ae'; c.fillRect(-13, -108, 10, 112);
      for (const Y of [-104, -26]) { c.fillStyle = '#ffb32e'; c.fillRect(-14, Y, 30, 24); c.fillStyle = INK; for (let i = -1; i < 4; i++) { path(c, [-14 + i * 14, Y + 24, -7 + i * 14, Y + 24, 5 + i * 14, Y, -2 + i * 14, Y]); c.fill(); } line(c, [-14, Y, 16, Y], INK, 2.4); line(c, [-14, Y + 24, 16, Y + 24], INK, 2.4); }
      line(c, [-12, -76, 13, -30], INK, 7); line(c, [13, -76, -12, -30], INK, 7); line(c, [-12, -76, 13, -30], '#ff8a1f', 3.6); line(c, [13, -76, -12, -30], '#ff8a1f', 3.6); c.restore(); box(c, -13, -108, 27, 111, 3, null, 3.4);
      disc(c, 0.5, -53, 5, '#ffe6c8', 2.2); for (let i = 0; i < min(4, g.n); i++) { const q = -90 + rnd(g.seed + i) * 80, X = -2 + rnd(g.seed + i * 3) * 10; c.beginPath(); c.arc(X, q, 6, 0.4, PI + 0.8); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); } c.restore();
    },
    tick(g) { if (g.t > 0.1 && g.dl !== g.seed) { g.dl = g.seed; dustUp(g, 56, 5); snd('thunk', 0.5); } },
    hit(P) { FX.sparks(P.x, P.y, 12, '255,200,110', P.dir > 0 ? 0 : PI, 1.2, 820 * P.p); thr(P, 'shard', 4, ['154,163,173', '255,138,31'], { s: 6 }); },
  };
  // BRINGER: his arms have grown something for this
  S.bringer = {
    p: P(0.12, 0.2, 1.2, 1.55, 0.95, 1.95, 0.75, -1.05, -0.6, -0.45), snd: ['shatter', 0.35], cx: 66, firm: 0.4,
    up() { snd('shard', 0.35); },
    front(c, g) {
      const N = 9, hi = g.f.def.fxPal ? g.f.def.colors.light : '#8fb2ff', md = 'rgb(' + (g.f.def.elementRGB || '61,123,255') + ')', dk = g.f.def.colors.dark && g.f.def.colors.main || '#2b5fd9';
      const sp = []; for (let i = 0; i < N; i++) sp.push([i, -1.35 + i * 2.7 / (N - 1)]); sp.sort((a, b) => abs(b[1]) - abs(a[1]));
      for (const [i, a] of sp) { const k = seq(g, abs(i - 4), 5), l = (34 + 26 * rnd(i * 3 + 1) + (i % 2 ? 0 : 12) + 13 * g.k) * k, w = 8.5 + 3 * rnd(i + 5); if (l < 2) continue; c.save(); c.translate(28, -62); c.rotate(a); c.translate(9, 0); poly(c, [0, -w, l * 0.74, -w * 0.72, l, 0, l * 0.74, w * 0.72, 0, w], i % 2 ? dk : md, 2.8); path(c, [2, -w * 0.7, l * 0.72, -w * 0.5, l * 0.96, 0, 2, 0]); c.fillStyle = hi; c.fill(); line(c, [l * 0.2, -w * 0.3, l * 0.6, -w * 0.24], '#ffffff', 2); c.restore(); }
    },
    hit(P, g, f) { SL.BringerKit.cobaltBurst(P.x, P.y, Math.round(8 * P.p), P.p, SL.BringerKit.pal(f)); },
  };
  // BIGSWORD: there's a lot of it
  S.bigsword = {
    snd: ['clang', 0.7], firm: 0.35, still: true, cx: 52,
    up(g) { snd('clang', 0.25); dustUp(g, 40, 4); },
    front(c, g) {
      const h = g.j('hF'), t = g.j('tip'), dx = t.x - h.x, dy = t.y - h.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, v = ((g.t * 0.9) % 1.7), X = (u, w) => h.x + ux * l * u - uy * w, Y = (u, w) => h.y + uy * l * u + ux * w;
      if (v < 1) { const a = 0.12 + v * 0.8; c.globalAlpha = 0.75 * sin(v * PI); path(c, [X(a, -10), Y(a, -10), X(a + 0.08, 10), Y(a + 0.08, 10), X(a + 0.17, 10), Y(a + 0.17, 10), X(a + 0.09, -10), Y(a + 0.09, -10)]); c.fillStyle = '#ffffff'; c.fill(); }
      c.globalAlpha = min(1, g.u); for (let i = 0; i < 3; i++) { const r = 34 + i * 12 + 20 * g.k; c.strokeStyle = i % 2 ? g.f.def.colors.light : 'rgb(' + g.f.def.elementRGB + ')'; c.lineWidth = (4.5 - i) * (1 + g.k); c.beginPath(); c.arc(h.x - 6, -56, r * g.u, -0.55 + i * 0.1, 0.55 - i * 0.1); c.stroke(); } c.globalAlpha = 1;
      if (g.k > 0) { c.globalAlpha = g.k; for (const w of [-11, 11]) { line(c, [X(0.12, w), Y(0.12, w), X(0.93, w), Y(0.93, w)], g.f.def.fxPal ? 'rgb(' + g.f.def.elementRGB + ')' : '#ff9a5a', 7 * g.k); line(c, [X(0.12, w), Y(0.12, w), X(0.93, w), Y(0.93, w)], '#fff2e0', 2.6 * g.k); } c.globalAlpha = 1; }
    },
    hit(P, g) { FX.sparks(P.x, P.y, 16, '255,170,90', P.dir > 0 ? 0 : PI, 1.2, 900 * P.p); FX.sparks(P.x, P.y, 6, '255,255,255', P.dir > 0 ? 0 : PI, 0.7, 700); const q = g.at(40, 0); FX.debris(q.x, q.y, 3, '120,110,108'); },
  };
  // MIXUP: please stand by
  S.mixup = {
    p: L([-0.04, 0.02, 1.7, 0.05, 1.25, 0.05]), snd: ['mxblip', 0.8, 4], cx: 74, raw: true,
    mv(p, g) { p[2] += floor(sin(g.t * 11) * 2) * 0.05; },
    front(c, g, f) {
      const K = SL.MixKit, u = min(1.04, g.u), w = 48, h = 98 * u, x = 34, y = -56 - h / 2, k = g.k; if (h < 4) return; box(c, x - 3, y - 3, w + 6, h + 6, 6, '#232329', 3.4); c.save(); c.beginPath(); c.roundRect(x, y, w, h, 4); c.clip(); K.drawNoise(c, x, y, w, h, 0.95); c.globalAlpha = 1;
      const b = ((g.t * 0.6) % 1.3) * h; c.fillStyle = 'rgba(28,27,31,0.55)'; c.fillRect(x, y + b - 12, w, 12); if (k > 0.04) ['#ffffff', '#f2e23c', '#3fd6e0', '#4fd95e', '#e04fd0', '#e0483c', '#4450e0'].forEach((col, i) => { c.fillStyle = col; const s = 9 * k * (rnd(i + g.n) - 0.5); c.fillRect(x + i * w / 7, y + s, w / 7 + 1, h); }); c.restore();
      if (u > 0.6) { c.save(); c.translate(x + w / 2, -56); if (f.facing < 0) c.scale(-1, 1); disc(c, 0, 0, 19, '#ffffff', 3); K.infPath(c, 13); c.strokeStyle = INK; c.lineWidth = 4.2; c.stroke(); c.restore(); } c.globalAlpha = 1;
    },
    hit(P, g, f) { SL.MixKit.mpuff(f, P.x, P.y, Math.round(6 * P.p), 260); thr(P, 'pixel', 6, ['255,255,255', '28,27,31', '160,160,170'], { s: 7 }); },
  };
  // KURTORA: opens a door to nowhere, and lets it go there
  S.kurtora = {
    snd: ['sonic', 0.35], cx: 60, raw: true,
    front(c, g) {
      const u = g.u, w = (13 + 5 * sin(g.t * 3) * 0.3 + 15 * g.k) * u, H = 57 * u, x = 54, y = -61; if (H < 3) return; const shp = (q, jag) => { c.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU, s = sin(a), r = 1 + jag * (rnd(i % 20 + 3) - 0.5); c.lineTo(x + s * abs(s) ** 0.15 * w * q * r * (1 - abs(cos(a)) ** 3), y - cos(a) * H * (q > 1 ? 1 + (q - 1) * 0.32 : q) * (i % 2 ? 0.93 : 1)); } c.closePath(); };
      const col = 'rgb(' + g.f.def.elementRGB + ')', li = g.f.def.colors.light; c.globalAlpha = 0.35; shp(1.95 + 0.15 * sin(g.t * 5), 0.4); c.fillStyle = col; c.fill(); c.globalAlpha = 1; shp(1.45, 0.5); ink(c, col, 2.8); shp(1.12, 0.4); c.fillStyle = li; c.fill(); shp(0.86, 0.35); c.fillStyle = '#08050f'; c.fill(); c.save(); c.clip();
      for (let i = 0; i < 11; i++) { const v = (rnd(i) + g.t * 0.22) % 1; c.fillStyle = i % 3 ? '#ffffff' : li; c.fillRect(x - 16 + rnd(i + 9) * 32, y - H + v * H * 2, 2.4, 2.4); } c.restore();
      for (let i = 0; i < 4; i++) { const v = (g.t * 1.6 + i / 4) % 1, a = rnd(i + floor(g.t * 1.6 + i / 4) * 7) * 1.8 - 0.9, d = U.lerp(46, 8, v); c.globalAlpha = v * min(1, u); line(c, [x + cos(a) * d, y + sin(a) * d * 1.3, x + cos(a) * d * 0.72, y + sin(a) * d * 0.95], li, 2.6); } c.globalAlpha = 1;
    },
    hit(P, g, f) { const C = f.def.elementRGB; FX.ring(P.x, P.y, { r0: 64 * P.p, r1: 5, life: 0.2, color: C, w: 6, add: false }); thr(P, 'glow', 7, [C, '255,255,255'], { s: 10, s1: 1, g: 0 }); },
  };
})();
