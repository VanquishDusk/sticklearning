/* =====================================================================
   MANO's hands: every shape they make, the prints they leave, the
   shadows they throw, his eyes, and the hall full of people with nothing
   else to do but clap. How he plays is in mano.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, E = U.ease, { sin, cos, min, max, abs, PI, atan2, floor, round } = Math, TAU = PI * 2;
  /** his colours (a skin brings its own: def.MN) */
  const HOUSE = {
    line: '#1c1b1f', glove: '#fdfcfa', shade: '#cfc3ee', cuff: '#7a5cff', cuffD: '#5236c9', trim: '#ffffff', stitch: '#b3a5da', hot: '#ffe9f4',
    rgb: '150,120,255', pop: '255,170,225', arc: ['#3b2391', '#9678ff', '#efe8ff'], text: '#e9e0ff', dog: ['#1d1142', '#9678ff', '#f4e6ff'],
    hall: ['#0d0822', '#2b1a5c'], rail: '#3a2673', sheet: '#f6f0ff', sheetD: '#c9bce8', iris: '#7a5cff',
  };
  const pal = (f) => (f && f.def && f.def.MN) || HOUSE;
  const path = (ctx, p) => { ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); };
  const inked = (ctx, fill, B, lw) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = B.line; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); };

  // ---------------- the shapes they make (fingers up, cuff at the bottom) ----------------
  const c = (x1, y1, x2, y2, w) => [x1, y1, x2, y2, w], e = (x, y, rx, ry) => [x, y, rx, ry];
  const POSE = {
    open: [[e(0, 6, 40, 40), c(-27, -18, -34, -72, 19), c(-9, -24, -11, -88, 19), c(9, -24, 11, -86, 19), c(26, -18, 33, -68, 18), c(28, 12, 62, -20, 20)]],
    flat: [[e(0, 6, 40, 40), c(-25, -18, -27, -74, 20), c(-9, -24, -9, -89, 20), c(8, -24, 8, -87, 20), c(24, -18, 25, -71, 19), c(28, 14, 46, -18, 20)]],
    side: [[c(-3, 24, -6, -28, 37), c(-11, -30, -11, -76, 23), c(-2, -30, 2, -88, 24)], [c(0, 22, 11, -22, 19)]],
    fist: [[e(0, 4, 44, 40), c(-28, -30, -28, -30, 24), c(-9, -34, -9, -34, 24), c(10, -34, 10, -34, 24), c(28, -28, 28, -28, 23)], [c(-24, -6, 18, -14, 19)]],
    point: [[e(0, 4, 44, 40), c(-9, -30, -11, -96, 19), c(10, -34, 10, -34, 24), c(28, -28, 28, -28, 23), c(-28, -26, -28, -26, 22)], [c(-24, -6, 18, -14, 19)]],
    claw: [[e(0, 6, 40, 40), c(-27, -18, -38, -52, 18), c(-38, -52, -28, -70, 17), c(-9, -24, -14, -64, 18), c(-14, -64, -2, -82, 17), c(9, -24, 10, -64, 18), c(10, -64, 22, -80, 17), c(26, -18, 34, -52, 17), c(34, -52, 44, -64, 16), c(30, 10, 58, -16, 19)]],
    flick0: [[e(0, 6, 41, 40), c(9, -24, 18, -80, 19), c(26, -18, 42, -64, 18), c(-9, -26, -16, -66, 19), c(-26, -16, -50, -44, 19), c(-50, -44, -34, -66, 17)], [c(-30, 10, -40, -36, 20)]],
    flick1: [[e(0, 6, 41, 40), c(9, -24, 26, -74, 19), c(26, -18, 50, -54, 18), c(-9, -26, -8, -72, 19), c(-26, -16, -44, -104, 19)], [c(-28, 12, -50, 0, 20)]],
    thumb: [[e(0, 4, 42, 40), c(-18, -24, -20, -82, 22)], [c(-4, -20, 30, -20, 20), c(-4, -1, 34, -1, 20), c(-4, 18, 30, 18, 19)]],
    two: [[e(0, 4, 44, 40), c(-20, -26, -34, -94, 19), c(2, -30, 12, -96, 19), c(26, -28, 26, -28, 23)], [c(-22, 0, 22, -12, 19)]],
  };
  const shapes = (ctx, L, pad, col) => { ctx.fillStyle = ctx.strokeStyle = col; ctx.lineCap = 'round'; for (const s of L) { if (s.length === 5) { ctx.lineWidth = max(1, s[4] + pad); ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2] + 0.01, s[3]); ctx.stroke(); } else { ctx.beginPath(); ctx.ellipse(s[0], s[1], s[2] + pad / 2, s[3] + pad / 2, 0, 0, TAU); ctx.fill(); } } };
  /** a glove. o: { a, side, shake, flash, lw: how thick its outline is on the screen } */
  function hand(ctx, x, y, rot, sc, pose, B, o) {
    o = o || {}; const q = o.shake || 0, lw = (o.lw || 3.4) / sc, sd = o.side || 1; ctx.save(); ctx.translate(x + (q ? U.rand(-q, q) : 0), y + (q ? U.rand(-q, q) : 0)); ctx.rotate(rot); ctx.scale(sd * sc, sc); if (o.a !== undefined) ctx.globalAlpha *= o.a; ctx.lineJoin = 'round';
    const edge = pose === 'side', w = edge ? 21 : 35; path(ctx, [[-w, 32], [w, 32], [w + 5, 68], [-w - 5, 68]]); ctx.fillStyle = B.cuff; ctx.fill(); ctx.fillStyle = B.cuffD; ctx.fillRect(w * 0.3, 34, w * 0.72, 32); ctx.strokeStyle = B.line; ctx.lineWidth = lw; path(ctx, [[-w, 32], [w, 32], [w + 5, 68], [-w - 5, 68]]); ctx.stroke(); ctx.fillStyle = B.trim; ctx.fillRect(-w - 2, 53, w * 2 + 4, 6);
    for (const L of POSE[pose] || POSE.open) { shapes(ctx, L, lw * 2, B.line); if (o.flash) { shapes(ctx, L, 0, B.hot); continue; } shapes(ctx, L, 0, B.shade); ctx.save(); ctx.translate(-2.4 * sd, -2.6); shapes(ctx, L, -5.4, B.glove); ctx.restore(); }
    if (!edge && sc > 0.1) { ctx.strokeStyle = B.stitch; ctx.lineWidth = 3.2; ctx.beginPath(); for (const i of [-14, 0, 14]) { ctx.moveTo(i, 7); ctx.lineTo(i, 26); } ctx.stroke(); } ctx.restore();
  }

  // ---------------- what they leave behind ----------------
  class Bit {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; this.life = 0.3; const d = o.draw; delete o.draw; Object.assign(this, o); this.dr = d; }
    update(dt, m) { this.t += dt; if (this.step) this.step(dt, m || this.f.m); if (this.t >= this.life) this.dead = true; }
    draw(ctx, m) { if (this.dr) this.dr(ctx, this.t, min(1, this.t / this.life), m); }
  }
  const stars = (x, y, n, sp, rgb, layer) => { for (let i = 0; i < n; i++) FX.add({ type: 'star', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-sp, sp), vy: U.rand(-sp, sp * 0.3), drag: 3, life: U.rand(0.22, 0.45), size: U.rand(7, 13), color: rgb || (Math.random() < 0.7 ? HOUSE.rgb : HOUSE.pop), rot: Math.random() * 6, add: false, layer: layer === undefined ? 1 : layer }); };
  const puff = (f, x, y, n, sp) => { const B = pal(f); for (let i = 0; i < n; i++) stars(x, y, 1, sp, Math.random() < 0.7 ? B.rgb : B.pop); };
  /** the mark of a slap: a burst, and the shape of the hand that did it */
  function print(f, x, y, rot, s, o) {
    o = o || {}; const B = pal(f), n = 11, j = Math.random() * 6, R = []; for (let i = 0; i < n * 2; i++) R.push(i % 2 ? 0.56 : 0.9 + 0.3 * abs(sin(i * 5.3 + j)));
    return f.m.addEnt(new Bit(f, { life: o.life || 0.26, layer: o.layer || 'back', draw(ctx, t, k) {
      const u = E.out(min(1, t / 0.07)), g = 1 - U.clamp((k - 0.45) / 0.55, 0, 1); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(u * s * 0.9, u * s * 0.9); ctx.globalAlpha = g; for (const [q, col] of [[104, B.arc[0]], [90, B.arc[1]], [64, B.arc[2]]]) { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU, r = q * R[i] * (1 + k * 0.25); ctx.lineTo(cos(a) * r, sin(a) * r); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
      ctx.scale((o.side || 1) * 0.62, 0.62); for (const L of POSE[o.pose || 'open']) shapes(ctx, L, 0, B.arc[0]); ctx.restore();
    } }));
  }
  /** where a hand's just been: a fat crescent, with the hand at the end of it. Angles are for somebody facing right.
      o: { D, life, w, pose, sc, flat, ghost } */
  function swipe(f, x, y, R, a0, a1, o) {
    o = Object.assign({ D: f.facing, life: 0.24, w: 22, flat: 1, sc: 0 }, o); const B = pal(f), D = o.D, S = 0.06, at = (a, r) => [x + D * cos(a) * r, y + sin(a) * r * o.flat];
    return f.m.addEnt(new Bit(f, { life: o.life, layer: o.layer || 'front', draw(ctx, t) {
      const u1 = min(1, t / S), u0 = t < S ? 0 : E.out(U.clamp((t - S) / (o.life - S), 0, 1)), arc = (k0, kw) => { const A = [], I = []; for (let i = 0; i <= 16; i++) { const v = i / 16, u = U.lerp(u0 * 0.94, u1, v), a = U.lerp(a0, a1, u), w = o.w * kw * sin(min(1, v * 1.02) * PI * 0.56) * (1 - u0 * 0.7); A.push(at(a, R + w * (1 + k0))); I.push(at(a, R - w * (1 - k0))); } path(ctx, A.concat(I.reverse())); };
      arc(0, 1); inked(ctx, B.arc[0], B, 3); arc(0.1, 0.72); ctx.fillStyle = B.arc[1]; ctx.fill(); arc(0.3, 0.3); ctx.fillStyle = B.arc[2]; ctx.fill();
      if (o.sc && t < o.life * 0.8) { const a = U.lerp(a0, a1, u1), p = at(a, R), q = atan2(p[1] - y, p[0] - x); hand(ctx, p[0], p[1], q + PI / 2, o.sc * (1 - 0.3 * u0), o.pose || 'flat', B, { side: -D * U.sign(a1 - a0), a: 1 - U.clamp((t - o.life * 0.5) / (o.life * 0.3), 0, 1) }); }
    } }));
  }
  /** how hard it landed: straight lines, out from the middle */
  function rays(f, x, y, r0, r1, n, o) { o = o || {}; const B = pal(f), j = Math.random() * 6; return f.m.addEnt(new Bit(f, { life: o.life || 0.24, draw(ctx, t, k) { const u = E.out(k); ctx.fillStyle = B.arc[2]; ctx.strokeStyle = B.line; ctx.lineWidth = 2.4; for (let i = 0; i < n; i++) { const a = j + (i / n) * TAU, q = 0.75 + 0.25 * sin(i * 7.7), a1 = U.lerp(r0, r1, u) * q, b = a1 + (r1 - r0) * 0.45 * (1 - u), w = 7 * (1 - k); if (b - a1 < 2) continue; path(ctx, [[x + cos(a) * a1, y + sin(a) * a1], [x + cos(a) * b - sin(a) * w, y + sin(a) * b + cos(a) * w], [x + cos(a) * b + sin(a) * w, y + sin(a) * b - cos(a) * w]]); ctx.fill(); ctx.stroke(); } } })); }
  /** a violet star, flicked */
  function star(ctx, x, y, r, rot, B, a) { ctx.save(); if (a !== undefined) ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); for (let i = 0; i < 10; i++) { const g = -PI / 2 + (i * PI) / 5, q = i % 2 ? r * 0.48 : r; ctx.lineTo(cos(g) * q, sin(g) * q); } ctx.closePath(); inked(ctx, B.arc[1], B, 3.2); ctx.fillStyle = B.arc[2]; ctx.beginPath(); ctx.arc(-r * 0.16, -r * 0.2, r * 0.2, 0, TAU); ctx.fill(); ctx.restore(); }
  /** roses, and a lot of bits of paper */
  function bouquet(f, x, y, n, v, o) {
    o = o || {}; const B = pal(f), Q = [], C = [B.arc[1], B.arc[2], '#ffaae1', '#ffd45a']; for (let i = 0; i < n; i++) { const a = o.a === undefined ? -PI / 2 + U.rand(-1, 1) * (o.spread || 0.9) : o.a + U.rand(-1, 1) * (o.spread || 0.5), q = U.rand(0.4, 1) * v; Q.push({ x: x + U.rand(-1, 1) * (o.w || 20), y: y + U.rand(-1, 1) * (o.h || 10), vx: cos(a) * q, vy: sin(a) * q, r: Math.random() * 6, vr: U.rand(-8, 8), k: i % (o.rose || 5) === 0, c: C[i % 4], p: Math.random() * 6 }); }
    return f.m.addEnt(new Bit(f, { life: o.life || 1.6, layer: o.layer || 'front', step(dt) { for (const q of Q) { q.vy += (q.k ? 1500 : 620) * dt; const d = Math.exp(-(q.k ? 0.4 : 1.9) * dt); q.vx *= d; q.vy *= d; q.x += (q.vx + (q.k ? 0 : sin(q.p) * 50)) * dt; q.y += q.vy * dt; q.p += dt * 7; q.r += q.vr * dt; if (q.y > -4) { q.y = -4; q.vx *= 0.7; q.vr = 0; if (q.k) q.r = U.damp(q.r, PI / 2, 12, dt); } } }, draw(ctx, t, k) { ctx.globalAlpha = U.clamp((1 - k) / 0.2, 0, 1); for (const q of Q) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); if (q.k) { ctx.strokeStyle = B.line; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, 27); ctx.stroke(); ctx.strokeStyle = '#3f9a5c'; ctx.lineWidth = 3; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); inked(ctx, '#e8375a', B, 2.6); ctx.strokeStyle = '#ff9fb4'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0.4, 4.6); ctx.stroke(); } else { ctx.scale(1, max(0.15, abs(cos(q.p)))); ctx.fillStyle = q.c; ctx.fillRect(-5, -3.4, 10, 6.8); } ctx.restore(); } } }));
  }

  // ---------------- shadows, on the wall. Two hands can be anything ----------------
  const blob = (ctx, L) => { ctx.lineCap = 'round'; for (const s of L) { if (s.length === 5) { ctx.lineWidth = s[4]; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); } else { ctx.beginPath(); ctx.ellipse(s[0], s[1], s[2], s[3], s[4] || 0, 0, TAU); ctx.fill(); } } };
  /** draws it in col; with a rim, one size up, first */
  const cast = (ctx, col, rim, w, fn) => { if (rim) { ctx.fillStyle = ctx.strokeStyle = rim; fn(w); } ctx.fillStyle = ctx.strokeStyle = col; fn(0); };
  /** the hound, facing right, by its throat. jaw: 0 shut to 1 */
  function hound(ctx, jaw, t, col, rim, eye) {
    const j = jaw * 0.62, tw = sin(t * 9) * 3; cast(ctx, col, rim, 12, (w) => {
      blob(ctx, [e(0, 0, 62 + w / 2, 50 + w / 2), c(-18, -30, -44 + tw, -98, 26 + w), c(10, -36, 2 - tw, -94, 22 + w), e(38, -30, 30 + w / 2, 24 + w / 2)]); ctx.save(); ctx.translate(20, -8); ctx.rotate(-j * 0.55); blob(ctx, [c(0, -6, 104, 0, 38 + w), c(60, -14, 112, -6, 20 + w)]); if (!w && jaw > 0.12) for (const x of [64, 86, 108]) { path(ctx, [[x - 8, 14], [x + 8, 14], [x + 2, 14 + 24 * min(1, jaw * 1.4)]]); ctx.fill(); } ctx.restore();
      ctx.save(); ctx.translate(14, 18); ctx.rotate(j); blob(ctx, [c(0, 2, 88, 2, 26 + w)]); if (!w && jaw > 0.12) for (const x of [56, 78]) { path(ctx, [[x - 7, -8], [x + 7, -8], [x + 1, -8 - 20 * min(1, jaw * 1.4)]]); ctx.fill(); } ctx.restore();
    }); ctx.fillStyle = eye; ctx.beginPath(); ctx.ellipse(44, -30 - j * 14, 9, jaw > 0.5 ? 4 : 6.4, 0.3, 0, TAU); ctx.fill();
  }
  function bird(ctx, t, col) { const fl = sin(t * 11); ctx.fillStyle = ctx.strokeStyle = col; blob(ctx, [e(0, 4, 26, 22), c(2, -4, 14, -34, 20), c(14, -34, 30, -36, 11)]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -0.15 - fl * 0.62 + i * 0.2, r = 142 - i * 15; blob(ctx, [c(s * 16, 2, s * (16 + cos(a) * r * 0.5), sin(a) * r * 0.42 - 12, 25 - i * 2), c(s * (16 + cos(a) * r * 0.5), sin(a) * r * 0.42 - 12, s * (16 + cos(a + 0.25) * r), sin(a + 0.3) * r, 17 - i)]); } }
  function rabbit(ctx, t, col, eye) { const tw = sin(t * 5) * 6, n = sin(t * 17) * 2; ctx.fillStyle = ctx.strokeStyle = col; blob(ctx, [e(0, 0, 46, 38), e(30, 6, 22, 18), c(-16, -24, -34 + tw, -88, 23), c(-34 + tw, -88, -22 + tw * 2, -122, 19), c(8, -28, 14 - tw * 0.4, -126, 22), c(26, 30, 56 + n, 38, 16), c(16, 42, 46 + n, 54, 16), c(-14, 26, -34, 190, 66)]); ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(20, -8, 6, 0, TAU); ctx.fill(); }

  // ---------------- his eyes: two big googly ones ----------------
  const head = (ctx, J) => ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
  function eyePts(J) { const s = J.s, out = []; for (const [x, y] of [[1.5, 3.5], [8.5, 3.5]]) out.push({ x: J.head.x + J.fw.x * x * s + J.up.x * y * s, y: J.head.y + J.fw.y * x * s + J.up.y * y * s }); return out; }
  function eyes(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx, B = pup.def.MN || HOUSE, lx = U.clamp(fx.ex || 0, -1, 1), ly = U.clamp(fx.ey || 0, -1, 1), glow = fx.glow || 0, mode = fx.eyeMode || ''; ctx.save(); ctx.globalAlpha = alpha; head(ctx, J); ctx.lineJoin = 'round';
    if (glow > 0.01) { ctx.fillStyle = `rgba(${B.rgb},${0.45 * glow})`; ctx.beginPath(); ctx.arc(5 * s, 3.5 * s, (9 + 7 * glow) * s, 0, TAU); ctx.fill(); }
    for (const [x, r] of [[1.2, 5], [9, 4.5]]) {
      const y = 3.6, w = mode === 'wide' ? 1.18 : 1; ctx.fillStyle = '#fffdf8'; ctx.strokeStyle = B.line; ctx.lineWidth = 1.35 * s; ctx.beginPath(); ctx.ellipse(x * s, y * s, r * w * s, r * 1.16 * w * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
      if (mode === 'dizzy') { ctx.strokeStyle = B.cuffD; ctx.lineWidth = 0.9 * s; ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i * 0.55 + (pup.t || 0) * 9, q = i * 0.17 * s; ctx.lineTo(x * s + cos(a) * q, y * s + sin(a) * q); } ctx.stroke(); continue; }
      if (mode === 'shut') { ctx.strokeStyle = B.line; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.arc(x * s, (y - 1.4) * s, 2.8 * s, 0.3, PI - 0.3); ctx.stroke(); continue; }
      const px = (x + 1.2 + lx * 1.5) * s, py = (y + ly * 1.7) * s, z = mode === 'wince' ? 0.6 : mode === 'wide' ? 0.72 : 1; ctx.fillStyle = glow > 0.4 ? '#f4e6ff' : B.iris; ctx.beginPath(); ctx.arc(px, py, 2.7 * s * z, 0, TAU); ctx.fill(); ctx.fillStyle = glow > 0.4 ? '#ffffff' : B.line; ctx.beginPath(); ctx.arc(px, py, 1.4 * s * z, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px - 0.8 * s, py + 0.9 * s, 0.7 * s, 0, TAU); ctx.fill();
    } ctx.restore();
  }
  /** and the Bearer's: o: { s, blink, lx, ly, glow, a, gloat } */
  function bigEyes(ctx, x, y, t, o) { const A = SL.Bosses && SL.Bosses.art; if (!A || o.a <= 0.01) return; ctx.save(); ctx.globalAlpha *= o.a; ctx.translate(x, y); ctx.scale(o.s, o.s); A.drawEyes(ctx, { t, phase2: false, gloat: o.gloat || 0, stagT: 0, dying: 0, f: { state: 'idle' }, e: { x: 0, y: 0, lx: o.lx || 0, ly: o.ly || 0, blink: o.blink || 0, flash: 0, glow: o.glow || 0, shake: 0 } }); ctx.restore(); }

  // ---------------- the hall ----------------
  const SPR = new Map();
  /** one hand of somebody in the audience, baked once. d: how far back (0 to 1, darker) */
  function seat(B, d) { const key = B.glove + B.cuff + d; if (SPR.has(key)) return SPR.get(key); const q = document.createElement('canvas'); q.width = 130; q.height = 250; const g = q.getContext('2d'); g.translate(65, 145); hand(g, 0, 0, 0, 1.22, 'side', B, { lw: 6 }); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = B.hall[0]; g.globalAlpha = d; g.fillRect(0, 0, 130, 250); SPR.set(key, q); return q; }
  const hash = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
  /** a pair of hands that isn't anybody's. o: how far apart, 0 is a clap */
  function pair(ctx, img, x, y, s, o) { for (const d of [-1, 1]) { ctx.save(); ctx.translate(x + d * (11 + 46 * o) * s, y); ctx.rotate(d * 0.34 * o + d * 0.02); ctx.scale(-d * s, s); ctx.drawImage(img, -52, -116, 104, 200); ctx.restore(); } }
  /** rows and rows of them, in the dark. d: { cx, a, up: how many have stood, open(i): how far apart number i's are, spot: {x, a}, eyes: {…bigEyes} } */
  class Hall {
    constructor(f, d, on) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.d = d; this.on = on; this.t = 0; }
    update(dt) { this.t += dt; if (!this.on()) this.dead = true; }
    draw(ctx) {
      const d = this.d, B = pal(this.f), cx = d.cx; if (d.a <= 0.01) return; ctx.save(); ctx.globalAlpha = d.a; let g = ctx.createLinearGradient(0, -900, 0, 0); g.addColorStop(0, B.hall[0]); g.addColorStop(1, B.hall[1]); ctx.fillStyle = g; ctx.fillRect(cx - 1700, -1700, 3400, 1702);
      if (d.eyes) bigEyes(ctx, cx, d.ey || -452, this.t, d.eyes);
      for (let r = 0; r < 4; r++) { const y = -292 + r * 72, s = 0.27 + r * 0.055, st = 62 + r * 12, n = 9, im = seat(B, 0.62 - r * 0.15); for (let i = -n - 4; i <= n + 4; i++) { const id = r * 40 + i + 20, x = cx + (i + (r % 2) * 0.5) * st * 1.28, k = E.outBack ? E.outBack(U.clamp(d.up * 2.2 - hash(id) * 0.9 - abs(i) * 0.03, 0, 1)) : d.up; if (k <= 0) continue; pair(ctx, im, x, y + (1 - k) * 120 + abs(i) * abs(i) * 0.16, s, d.open(id, hash(id))); } ctx.fillStyle = B.hall[0]; ctx.strokeStyle = B.rail; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 1700, y + 92); ctx.quadraticCurveTo(cx, y - 2, cx + 1700, y + 92); ctx.lineTo(cx + 1700, 4); ctx.lineTo(cx - 1700, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      // boards, and a light
      g = ctx.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, B.rail); g.addColorStop(1, B.hall[0]); ctx.fillStyle = g; ctx.fillRect(cx - 1700, 0, 3400, 1400); ctx.strokeStyle = B.hall[0]; ctx.globalAlpha *= 0.6; ctx.lineWidth = 3; ctx.beginPath(); for (let i = -12; i < 13; i++) { ctx.moveTo(cx + i * 96, 0); ctx.lineTo(cx + i * 230, 420); } ctx.stroke(); ctx.globalAlpha /= 0.6; ctx.fillStyle = B.line; ctx.fillRect(cx - 1700, -3, 3400, 6);
      const S = d.spot; if (S && S.a > 0.01) { ctx.globalAlpha = d.a * S.a; g = ctx.createLinearGradient(0, -900, 0, 30); g.addColorStop(0, 'rgba(255,246,224,0.06)'); g.addColorStop(1, 'rgba(255,246,224,0.5)'); ctx.fillStyle = g; path(ctx, [[S.x - 40, -1000], [S.x + 40, -1000], [S.x + 142, 14], [S.x - 142, 14]]); ctx.fill(); ctx.fillStyle = 'rgba(255,246,224,0.75)'; ctx.beginPath(); ctx.ellipse(S.x, 14, 142, 20, 0, 0, TAU); ctx.fill(); } ctx.restore();
    }
  }

  // ---------------- how he stands ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.08, -0.08, 0.95, 1.35, 0.5, 1.55, 0.35, -0.4, -0.3, -0.25),
    s1w: P(-0.25, 0.05, 2.5, 0.5, 0.4, 1.5, 0.35, -0.3, -0.45, -0.2), s1: P(0.32, 0, 1.45, 0.02, -0.5, 1.2, 0.75, -0.65, -0.6, -0.15), s2w: P(0.35, 0.1, 0.1, 0.9, 0.7, 1.5, 0.6, -0.6, -0.5, -0.2), s2: P(-0.18, -0.15, 1.95, 0.0, -0.9, 0.6, 0.5, -0.3, -0.6, -0.3),
    s3w: P(-0.2, 0, 0.3, 2.2, 0.2, 2.2, 0.4, -0.4, -0.5, -0.4), s3: P(0.42, -0.1, 1.5, 0.04, 1.62, 0.04, 1.0, -0.9, -0.75, -0.1), s4w: P(0.7, 0.1, 0.1, 0.6, 0.3, 0.9, 1.2, -1.75, -0.6, -1.0), s4: P(-0.28, -0.4, 2.95, 0.08, -0.5, 0.8, 0.35, -0.15, -0.5, -0.2),
    a1w: P(-0.25, 0, 2.7, 0.4, -0.2, 1.3, 0.9, -1.5, 0.0, -1.2), a1: P(0.4, 0.1, 1.15, 0.0, -0.8, 0.9, 1.1, -1.4, -0.3, -1.3), a2: P(-0.3, -0.1, 2.25, 0.05, -1.2, 0.5, 1.3, -0.9, 0.2, -1.6), a3w: P(-0.45, -0.3, 3.1, 0.3, 2.9, 0.4, 1.2, -1.7, 0.2, -1.5), a3: P(0.75, 0.2, 0.75, 0.0, 0.6, 0.05, 1.0, -1.1, -0.2, -1.4),
    send0: P(-0.3, 0.05, 0.6, 1.5, -1.7, 1.0, 0.25, -0.25, -0.5, -0.2), send1: P(0.38, -0.05, 0.3, 1.5, 1.6, 0.0, 0.8, -0.75, -0.65, -0.15), call: P(-0.38, 0.0, 0.5, 1.6, 2.1, 1.7, 0.7, -0.5, -0.45, -0.4),
    fk0: P(0.02, 0.1, 1.5, 0.25, 0.5, 1.5, 0.35, -0.35, -0.35, -0.2), fk1: P(-0.12, -0.15, 1.72, -0.1, 0.35, 1.3, 0.4, -0.25, -0.35, -0.2),
    hf0: P(0.6, 0.15, -0.5, 0.2, 0.5, 1.5, 1.1, -1.6, -0.5, -0.9), hf1: P(-0.2, -0.45, 2.98, 0.0, -0.4, 1.2, 0.3, -0.1, -0.45, -0.15), lo0: P(-0.3, 0.0, 3.0, 0.2, 0.4, 1.4, 0.6, -0.7, -0.4, -0.5), lo1: P(0.95, -0.3, 0.55, 0.0, -0.9, 0.7, 1.3, -1.7, -0.5, -1.0), slow: P(-0.15, 0.25, 2.7, 1.55, -0.5, 1.7, 0.2, -0.12, -0.3, -0.05), slow1: P(0.2, 0.0, -1.5, -0.1, 0.5, 1.6, 0.6, -0.5, -0.5, -0.2),
    dog0: P(0.05, 0.1, 1.0, 1.7, 0.95, 1.7, 0.3, -0.3, -0.35, -0.15), dog: P(0.22, 0.0, 1.5, 0.3, 1.4, 0.45, 0.6, -0.55, -0.5, -0.15),
    clap0: P(-0.15, -0.25, 2.1, 0.1, -2.0, -0.1, 0.45, -0.4, -0.4, -0.2), clap1: P(0.35, 0.05, 1.6, 0.1, 1.5, 0.2, 0.7, -0.6, -0.55, -0.15),
    clapA: P(0.05, -0.15, 1.45, 1.0, 1.3, 1.15, 0.2, -0.1, -0.2, -0.1), clapB: P(0.05, -0.15, 1.2, 1.4, 0.85, 1.5, 0.2, -0.1, -0.2, -0.1),
    bow: P(0.95, 0.4, 0.5, 1.5, -1.2, -0.2, 0.15, -0.1, -0.2, -0.1), wave: P(-0.05, -0.1, 2.7, 0.35, 0.3, 1.2, 0.2, -0.12, -0.25, -0.1), oops: P(-0.12, 0.15, 1.35, 2.25, 1.15, 2.35, 0.2, -0.15, -0.25, -0.1), look: P(0.05, 0.35, 1.1, 1.5, 0.9, 1.6, 0.2, -0.12, -0.25, -0.05),
    hold: P(0.05, -0.1, 1.5, 0.9, 1.4, 1.0, 0.25, -0.3, -0.25, -0.2), stare: P(0.4, 0.4, 0.8, 0.8, 0.5, 1.0, 0.55, -0.75, -0.35, -0.5), point: P(0.05, -0.1, 1.65, 0.0, 0.5, 1.5, 0.3, -0.3, -0.3, -0.2),
    cutin: P(-0.05, -0.1, 1.7, 0.9, -0.4, 1.3, 0.3, -0.3, -0.3, -0.2), charge: P(-0.1, -0.3, 2.7, 0.3, -2.6, -0.3, 0.4, -0.35, -0.4, -0.2), portrait: P(0.05, -0.1, 1.25, 1.6, 0.75, 1.8, 0.1, -0.05, -0.1, -0.05), victory: P(-0.1, -0.3, 2.9, 0.1, -2.7, -0.2, 0.3, -0.2, -0.3, -0.2),
  };

  // ---------------- for the buttons ----------------
  const ic = (pose, rot, s, x, y) => (ctx, z) => { ctx.save(); ctx.translate((x || 0) * z, (y || 0) * z); ctx.rotate(rot); ctx.scale((z * s) / 150, (z * s) / 150); const f = ctx.fillStyle; shapes(ctx, POSE[pose][0], 0, f); ctx.fillRect(-32, 44, 64, 15); ctx.restore(); };
  const ln = (ctx, s, w, L) => { ctx.lineWidth = w * s; ctx.lineCap = 'round'; for (const q of L) { ctx.beginPath(); ctx.moveTo(q[0] * s, q[1] * s); ctx.lineTo(q[2] * s, q[3] * s); ctx.stroke(); } };
  const ICON = {
    other: (ctx, s) => { ic('point', PI / 2, 0.82, -0.04, 0)(ctx, s); ln(ctx, s, 0.06, [[-0.48, -0.24, -0.28, -0.24], [-0.48, 0.24, -0.28, 0.24]]); },
    flick: (ctx, s) => { ic('flick1', 0.5, 0.78, -0.1, 0.1)(ctx, s); ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, r = (i % 2 ? 0.07 : 0.15) * s; ctx.lineTo(0.3 * s + cos(a) * r, -0.28 * s + sin(a) * r); } ctx.closePath(); ctx.fill(); },
    five: (ctx, s) => { ic('open', 0.12, 0.84, 0, 0.1)(ctx, s); ln(ctx, s, 0.05, [[-0.42, -0.2, -0.36, -0.36], [0.44, -0.1, 0.46, -0.28]]); },
    dog: (ctx, s) => { ctx.save(); ctx.translate(-0.08 * s, 0.1 * s); ctx.scale(s / 250, s / 250); const q = ctx.fillStyle; ctx.strokeStyle = q; blob(ctx, [e(0, 0, 58, 48), c(-18, -30, -44, -98, 26), c(10, -36, 2, -94, 22), c(20, -16, 116, -26, 36), c(14, 18, 96, 50, 24), c(-20, 20, -64, 92, 50)]); ctx.restore(); },
    clap: (ctx, s) => { ic('side', 0.22, 0.86, 0.17, 0.1)(ctx, s); ctx.save(); ctx.scale(-1, 1); ic('side', 0.22, 0.86, 0.17, 0.1)(ctx, s); ctx.restore(); ln(ctx, s, 0.05, [[0, -0.47, 0, -0.34], [-0.26, -0.44, -0.2, -0.33], [0.26, -0.44, 0.2, -0.33]]); },
    hall: (ctx, s) => { for (const [x, y] of [[-0.3, 0.2], [0, 0.26], [0.3, 0.2], [-0.15, -0.16], [0.15, -0.16]]) for (const d of [-1, 1]) { ctx.save(); ctx.translate(x * s + d * 0.045 * s, y * s); ctx.rotate(d * 0.25); ctx.beginPath(); ctx.ellipse(0, 0, 0.045 * s, 0.14 * s, 0, 0, TAU); ctx.fill(); ctx.restore(); } },
  };

  SL.ManoArt = { HOUSE, pal, path, inked, POSE, shapes, hand, Bit, stars, puff, print, swipe, rays, star, bouquet, hound, bird, rabbit, eyes, eyePts, bigEyes, Hall, seat, pair, hash, K, ICON };
  void round;
})();
