/* =====================================================================
   DIMMI's table: cards, dice, chips, a coin, a wheel, the one-armed
   bandit, and the room they all live in. How he plays is in dimmi.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, E = U.ease, { sin, cos, min, max, abs, PI, hypot, atan2, floor } = Math, TAU = PI * 2;
  /** the house colours (a skin brings its own: def.DM) */
  const HOUSE = {
    line: '#1c1118', paper: '#fdf8ea', paperD: '#e4d8bd', red: '#d8323c', black: '#241a22', gold: '#ffc83f', goldD: '#c98a16', goldL: '#fff0b0', green: '#1f9358', back: '#b3202e', backL: '#ff7a70',
    arc: ['#8f1622', '#e23b45', '#ffd9b0'], rgb: '255,200,63', hat: '#2b1a22', band: '#d8323c', cuff: '#fdf8ea', die: '#fdf8ea', pip: '#241a22', die1: '#d8323c', chips: ['#e8e4da', '#d8323c', '#2f6fd0', '#1f9358', '#241a22'],
    wall: ['#3a0f22', '#741c30'], wallP: '#8f2a3a', felt: ['#1f8a58', '#0c4a35'], feltL: '#f4d58a', lamp: '255,214,130', cab: '#c22334', cabD: '#7d1322', slots: false,
  };
  const pal = (f) => (f && f.def && f.def.DM) || HOUSE;
  const path = (ctx, p) => { ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); };
  const inked = (ctx, fill, B, lw) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = B.line; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); };
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  const hash = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - floor(v); };

  // ---------------- the four suits, and what's on the reels ----------------
  function suit(ctx, k, x, y, r, col) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.beginPath();
    if (k === 'D') { ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.22, -r * 0.3, r * 0.78, 0); ctx.quadraticCurveTo(r * 0.22, r * 0.3, 0, r); ctx.quadraticCurveTo(-r * 0.22, r * 0.3, -r * 0.78, 0); ctx.quadraticCurveTo(-r * 0.22, -r * 0.3, 0, -r); }
    else if (k === 'C') { ctx.arc(0, -r * 0.46, r * 0.46, 0, TAU); ctx.moveTo(-r * 0.02, r * 0.2); ctx.arc(-r * 0.48, r * 0.2, r * 0.46, 0, TAU); ctx.moveTo(r * 0.94, r * 0.2); ctx.arc(r * 0.48, r * 0.2, r * 0.46, 0, TAU); ctx.moveTo(-r * 0.12, 0); ctx.lineTo(r * 0.12, 0); ctx.lineTo(r * 0.36, r); ctx.lineTo(-r * 0.36, r); }
    else { const z = k === 'S' ? -1 : 1; ctx.moveTo(0, z * r); ctx.bezierCurveTo(-r * 0.5, z * r * 0.45, -r, z * r * 0.12, -r * 0.92, -z * r * 0.34); ctx.bezierCurveTo(-r * 0.84, -z * r * 0.92, -r * 0.14, -z * r * 0.94, 0, -z * r * 0.36); ctx.bezierCurveTo(r * 0.14, -z * r * 0.94, r * 0.84, -z * r * 0.92, r * 0.92, -z * r * 0.34); ctx.bezierCurveTo(r, z * r * 0.12, r * 0.5, z * r * 0.45, 0, z * r); if (k === 'S') { ctx.moveTo(-r * 0.12, r * 0.1); ctx.lineTo(r * 0.12, r * 0.1); ctx.lineTo(r * 0.36, r); ctx.lineTo(-r * 0.36, r); } }
    ctx.fill(); ctx.restore();
  }
  const SYM = ['7', 'cherry', 'bell', 'bar', 'clover'];
  function sym(ctx, k, x, y, s, B) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = ctx.lineCap = 'round'; const lw = 2.6;
    if (k === '7') { path(ctx, [[-15, -20], [16, -20], [16, -11], [3, 20], [-9, 20], [3, -8], [-9, -8], [-9, -4], [-15, -4]]); inked(ctx, B.red, B, lw); ctx.strokeStyle = B.goldL; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-11, -15.5); ctx.lineTo(11, -15.5); ctx.stroke(); }
    else if (k === 'cherry') { ctx.strokeStyle = B.green; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-8, 5); ctx.quadraticCurveTo(-3, -10, 7, -18); ctx.moveTo(9, 7); ctx.quadraticCurveTo(10, -6, 7, -18); ctx.stroke(); for (const [a, b] of [[-8, 9], [10, 11]]) { ctx.beginPath(); ctx.arc(a, b, 9, 0, TAU); inked(ctx, B.red, B, lw); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(a - 3, b - 3, 2, 0, TAU); ctx.fill(); } }
    else if (k === 'bell') { ctx.beginPath(); ctx.arc(0, 15, 5, 0, TAU); inked(ctx, B.goldD, B, lw); ctx.beginPath(); ctx.moveTo(-17, 13); ctx.quadraticCurveTo(-11, 6, -11, -4); ctx.quadraticCurveTo(-10, -18, 0, -18); ctx.quadraticCurveTo(10, -18, 11, -4); ctx.quadraticCurveTo(11, 6, 17, 13); ctx.closePath(); inked(ctx, B.gold, B, lw); ctx.strokeStyle = B.goldL; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-5, -12, 0, -13); ctx.stroke(); }
    else if (k === 'bar') { for (const y0 of [-14, 2]) { rr(ctx, -19, y0, 38, 13, 3); inked(ctx, B.black, B, lw); ctx.fillStyle = B.gold; ctx.fillRect(-13, y0 + 4.6, 26, 3.8); } }
    else { suit(ctx, 'C', 0, 0, 18, B.line); suit(ctx, 'C', 0, 0, 14.6, B.green); }
    ctx.restore();
  }

  // ---------------- a card ----------------
  const RANKS = ['2', '3', '4', '5', '7', '10', 'A'];
  /** o: { r: rank, k: suit, flip: -1 to 1 (below 0 is the back), a } */
  function card(ctx, x, y, rot, s, B, o) {
    o = o || {}; const fl = o.flip === undefined ? 1 : o.flip, w = 18 * s, h = 26 * s, z = max(0.05, abs(fl)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(z, 1); rr(ctx, -w / 2, -h / 2, w, h, 3 * s); const back = fl < 0; inked(ctx, back ? B.back : o.gold ? B.gold : B.paper, B, max(1.6, 1.7 * s));
    if (back) { rr(ctx, -w / 2 + 2 * s, -h / 2 + 2 * s, w - 4 * s, h - 4 * s, 1.6 * s); ctx.strokeStyle = B.backL; ctx.lineWidth = 0.9 * s; ctx.stroke(); suit(ctx, 'D', 0, 0, 6.6 * s, B.backL); suit(ctx, 'D', 0, 0, 3.6 * s, B.back); }
    else {
      const k = o.k || 'S', col = k === 'S' || k === 'C' ? B.black : B.red, sm = (q, xx, yy, r) => (B.slots ? sym(ctx, { S: '7', H: 'cherry', D: 'bell', C: 'clover' }[q], xx, yy, r / 20, B) : suit(ctx, q, xx, yy, r, col));
      if (o.r) { ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${o.big ? 13 * s : 8 * s}px "Rajdhani", sans-serif`; if (o.big) { ctx.fillText(o.r, 0, -4.6 * s); sm(k, 0, 6.4 * s, 4.8 * s); } else { ctx.fillText(o.r, -w / 2 + 4.6 * s, -h / 2 + 5 * s); sm(k, 0.6 * s, 2 * s, 6 * s); } } else sm(k, 0, 0, 6.6 * s);
    }
    ctx.restore();
  }
  /** them, on a card: upside down as well, the way they are */
  function faceCard(ctx, pup, x, y, rot, s, B, o) {
    o = o || {}; const w = 18 * s, h = 26 * s, fl = o.flip === undefined ? 1 : o.flip; if (fl < 0) { card(ctx, x, y, rot, s, B, o); return; } ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(max(0.05, fl), 1); rr(ctx, -w / 2, -h / 2, w, h, 2.4 * s); inked(ctx, B.paper, B, max(2, 0.6 * s));
    for (const q of [0, 1]) { ctx.save(); ctx.rotate(q * PI); ctx.save(); ctx.beginPath(); ctx.rect(-w * 0.31, -h * 0.4, w * 0.62, h * 0.4); ctx.fillStyle = B.goldL; ctx.fill(); ctx.clip(); ctx.fillStyle = B.gold; for (let i = 0; i < 7; i++) { ctx.save(); ctx.rotate(-1.2 + i * 0.4); ctx.fillRect(-w * 0.02, -h * 0.6, w * 0.04, h * 0.6); ctx.restore(); } const z = (h * 0.4) / 92; ctx.translate(0, h * 0.13); ctx.scale(z, z); pup.place(0, 0, 1, true); pup.solve(0.016); pup.draw(ctx); ctx.globalAlpha = 1; ctx.restore(); ctx.strokeStyle = B.line; ctx.lineWidth = max(1.2, 0.35 * s); ctx.strokeRect(-w * 0.31, -h * 0.4, w * 0.62, h * 0.4); ctx.fillStyle = B.red; ctx.font = `900 ${4.4 * s}px "Rajdhani", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('J', -w * 0.405, -h * 0.41); suit(ctx, 'H', -w * 0.405, -h * 0.3, 1.5 * s, B.red); ctx.restore(); }
    ctx.restore();
  }

  // ---------------- a chip, a coin, a die ----------------
  function chip(ctx, x, y, r, col, tilt, B, a) { ctx.save(); ctx.translate(x, y); if (a !== undefined) ctx.globalAlpha = a; const q = max(0.16, 1 - (tilt || 0)); ctx.scale(1, q); if (tilt > 0.1) { ctx.beginPath(); ctx.arc(0, r * 0.3, r, 0, TAU); inked(ctx, B.line, B, 3); } ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); inked(ctx, col, B, 2.6); ctx.strokeStyle = col === B.chips[0] ? B.red : '#ffffff'; ctx.lineWidth = r * 0.26; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(0, 0, r * 0.84, (i / 6) * TAU, (i / 6) * TAU + 0.42); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.lineWidth = r * 0.1; ctx.stroke(); ctx.restore(); }
  /** spin: its angle, going over and over. face: something to draw on it */
  function coin(ctx, x, y, r, spin, B, o) { o = o || {}; const c = cos(spin), w = max(0.1, abs(c)); ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.beginPath(); ctx.ellipse(0, 0, r, r * w, 0, 0, TAU); if (w < 0.8) { ctx.save(); ctx.translate(0, r * 0.16 * U.sign(sin(spin) || 1)); inked(ctx, B.goldD, B, 2.6); ctx.restore(); ctx.beginPath(); ctx.ellipse(0, 0, r, r * w, 0, 0, TAU); } inked(ctx, c > 0 ? B.gold : B.goldD, B, 2.6); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.74, r * 0.74 * w, 0, 0, TAU); ctx.strokeStyle = c > 0 ? B.goldL : B.gold; ctx.lineWidth = max(1, r * 0.1); ctx.stroke(); ctx.scale(1, w); if (o.face) o.face(ctx); else suit(ctx, 'S', 0, 0, r * 0.46, c > 0 ? B.goldD : B.line); ctx.restore(); }
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  /** a big die, seen a bit from above. rot: how it's lying. n: what's on the front */
  function die(ctx, x, y, s, rot, n, B, hot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const h = s / 2, d = s * 0.24; if (hot) { rr(ctx, -h - 5, -h - 5 - d * 0.5, s + 10 + d, s + 10 + d * 0.5, s * 0.28); ctx.fillStyle = `rgba(${B.rgb},0.45)`; ctx.fill(); }
    path(ctx, [[-h + 3, -h], [-h + d, -h - d], [h + d, -h - d], [h + d, h - d], [h, h - 3]]); inked(ctx, B.paperD, B, 3); path(ctx, [[-h + 3, -h], [-h + d, -h - d + 1], [h + d - 1, -h - d + 1], [h, -h + 1]]); ctx.fillStyle = B.die; ctx.fill(); rr(ctx, -h, -h, s, s, s * 0.17); inked(ctx, B.die, B, 3); for (const [a, b] of PIPS[n] || PIPS[1]) { ctx.beginPath(); ctx.arc(a * s * 0.27, b * s * 0.27, s * (n === 1 ? 0.16 : 0.095), 0, TAU); ctx.fillStyle = n === 1 ? B.die1 : B.pip; ctx.fill(); } ctx.restore();
  }

  // ---------------- the wheel, stood on its edge ----------------
  /** what's in it, going round: red, black, and the one green one */
  const POCKETS = ['R', 'B', 'R', 'B', 'R', 'B', 'R', 'B', 'G'];
  const pocketAt = (a) => POCKETS[floor(((((-PI / 2 - a) % TAU) + TAU) % TAU) / (TAU / POCKETS.length)) % POCKETS.length];
  function wheel(ctx, R, a, B, lit) {
    const n = POCKETS.length, st = TAU / n; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); inked(ctx, B.goldD, B, 3.4); ctx.save(); ctx.rotate(a); for (let i = 0; i < n; i++) { const k = POCKETS[i]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R * 0.9, i * st, (i + 1) * st); ctx.closePath(); inked(ctx, k === 'R' ? B.red : k === 'B' ? B.black : B.green, B, 2.2); ctx.save(); ctx.rotate((i + 0.5) * st); suit(ctx, k === 'G' ? 'D' : k === 'R' ? 'H' : 'S', R * 0.74, 0, R * 0.09, k === 'G' ? B.gold : B.paper); ctx.restore(); } ctx.beginPath(); ctx.arc(0, 0, R * 0.58, 0, TAU); inked(ctx, B.goldL, B, 3); ctx.fillStyle = B.gold; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R * 0.55, i * st, (i + 0.5) * st); ctx.closePath(); ctx.fill(); } ctx.restore();
    for (let i = 0; i < 14; i++) { const q = (i / 14) * TAU; ctx.beginPath(); ctx.arc(cos(q) * R * 0.95, sin(q) * R * 0.95, 2.6, 0, TAU); ctx.fillStyle = lit ? B.goldL : B.gold; ctx.fill(); }
  }
  /** where it stops: a gold finger at the top */
  const finger = (ctx, R, B, col) => { path(ctx, [[-11, -R - 17], [11, -R - 17], [0, -R + 8]]); inked(ctx, col || B.gold, B, 2.8); };

  // ---------------- what flies about ----------------
  class Bit {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; this.life = 0.3; const d = o.draw; delete o.draw; if (o.top) { this.top = o.top; delete o.top; } Object.assign(this, o); this.dr = d; }
    update(dt, m) { this.t += dt; if (this.step) this.step(dt, m || this.f.m); if (this.t >= this.life) this.dead = true; }
    draw(ctx, m) { if (this.dr) this.dr(ctx, this.t, min(1, this.t / this.life), m); }
  }
  /** a handful of cards, going everywhere. o: { a, spread, up, life, s, w, h, layer } */
  function scatter(f, x, y, n, v, o) {
    o = o || {}; const B = pal(f), Q = []; for (let i = 0; i < n; i++) { const a = o.a === undefined ? Math.random() * TAU : o.a + U.rand(-1, 1) * (o.spread || 0.6), q = U.rand(0.4, 1) * v; Q.push({ x: x + U.rand(-1, 1) * (o.w || 6), y: y + U.rand(-1, 1) * (o.h || 6), vx: cos(a) * q, vy: sin(a) * q - (o.up || 0), r: Math.random() * 6, vr: U.rand(-9, 9), p: Math.random() * 6, vp: U.rand(8, 18), k: 'SHDC'[i % 4] }); }
    return f.m.addEnt(new Bit(f, { life: (o.life || 0.8) * 1.15, layer: o.layer || 'front', step(dt) { for (const q of Q) { q.vy += 900 * dt; const d = Math.exp(-2.4 * dt); q.vx *= d; q.vy *= d; q.x += (q.vx + sin(q.p) * 60) * dt; q.y += q.vy * dt; q.p += q.vp * dt; q.r += q.vr * dt; if (q.y > -3) { q.y = -3; q.vx *= 0.8; q.vp = 0; q.p = 0; q.vr = 0; } } }, draw(ctx, t, k) { ctx.globalAlpha = U.clamp((1 - k) / 0.25, 0, 1); for (const q of Q) card(ctx, q.x, q.y, q.r, (o.s || 0.9), B, { k: q.k, flip: cos(q.p) }); } }));
  }
  /** and coins, that bounce. */
  function spill(f, x, y, n, v, o) {
    o = o || {}; const B = pal(f), Q = []; for (let i = 0; i < n; i++) { const a = o.a === undefined ? -PI / 2 + U.rand(-1, 1) : o.a + U.rand(-1, 1) * (o.spread || 0.5), q = U.rand(0.45, 1) * v; Q.push({ x: x + U.rand(-1, 1) * (o.w || 8), y, vx: cos(a) * q, vy: sin(a) * q, s: Math.random() * 6, vs: U.rand(10, 26), r: U.rand(7, 10) * (o.s || 1) }); }
    return f.m.addEnt(new Bit(f, { life: o.life || 1.1, layer: o.layer || 'front', step(dt) { for (const q of Q) { q.vy += 1700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.s += q.vs * dt; if (q.y > -q.r * 0.4) { q.y = -q.r * 0.4; q.vy *= -0.42; q.vx *= 0.7; if (abs(q.vy) < 90) { q.vy = 0; q.vs = 0; q.s = 1.25; } } } }, draw(ctx, t, k) { ctx.globalAlpha = U.clamp((1 - k) / 0.25, 0, 1); for (const q of Q) coin(ctx, q.x, q.y, q.r, q.s, B); } }));
  }
  const glint = (x, y, n, B) => { for (let i = 0; i < n; i++) FX.add({ type: 'star', x: x + U.rand(-16, 16), y: y + U.rand(-16, 16), vx: U.rand(-160, 160), vy: U.rand(-220, 20), size: U.rand(7, 12), life: 0.3, color: B.rgb, rot: Math.random() * 6 }); };
  /** his hand's been past here, and there was a deck in it: they come out one over the other along the way it went.
      x, y: the middle. a0 to a1: canvas angles for somebody facing right. o: { flat, tilt, life, s, D, gap } */
  function spread(f, x, y, R, a0, a1, o) {
    o = Object.assign({ flat: 1, tilt: 0, life: 0.3, s: 1.1, D: f.facing, gap: 11 }, o); const B = pal(f), D = o.D, c0 = cos(o.tilt), s0 = sin(o.tilt), L = abs(a1 - a0) * R, N = max(4, Math.round(L / o.gap)), S = 0.07, at = (a, r) => { const px = cos(a) * r, py = sin(a) * r * o.flat; return [x + D * (px * c0 - py * s0), y + px * s0 + py * c0]; };
    return f.m.addEnt(new Bit(f, { life: o.life, layer: o.layer || 'front', draw(ctx, t) {
      const u1 = min(1, t / S), u0 = t < S ? 0 : U.clamp((t - S) / (o.life - S), 0, 1); const O = [], I = []; for (let i = 0; i <= 14; i++) { const u = U.lerp(u0 * 0.9, u1, i / 14), a = U.lerp(a0, a1, u), w = 15 * o.s * sin(min(1, u * 1.1) * PI * 0.62) * (1 - u0); O.push(at(a, R + w)); I.push(at(a, R - w)); } path(ctx, O.concat(I.reverse())); inked(ctx, B.arc[0], B, 3);
      for (let i = 0; i < N; i++) { const u = (i + 0.5) / N; if (u > u1) break; const q = U.clamp((u0 * 1.5 - u * 0.55) * 2.2, 0, 1); if (q >= 1) continue; const a = U.lerp(a0, a1, u), p = at(a, R + q * 26), r = atan2(p[1] - y, p[0] - x) + PI / 2; card(ctx, p[0], p[1] + q * q * 20, r + q * 2 * (i % 2 ? 1 : -1), o.s * (0.72 + 0.4 * u) * (1 - q * 0.75), B, { k: 'SHDC'[i % 4], flip: i === N - 1 || i % 3 ? 1 : -1 }); }
    } }));
  }

  // ---------------- what he's wearing ----------------
  function hat(ctx, pup, J, alpha) {
    const s = J.s, B = pup.def.DM || HOUSE, X = pup.fx; if (X.nohat) return; ctx.save(); ctx.globalAlpha = alpha; ctx.transform(J.fw.x, J.fw.y, -J.up.x, -J.up.y, J.head.x, J.head.y); ctx.translate(1 * s, (-7.4 - (X.tip || 0) * 3) * s); ctx.rotate(0.12 + (X.tip || 0) * 0.35);
    ctx.save(); ctx.translate(-8.5 * s, -8 * s); card(ctx, 0, 0, -0.3, 0.52 * s, B, { k: 'S' }); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-11 * s, 1 * s); ctx.quadraticCurveTo(-12 * s, -13 * s, -5 * s, -12.4 * s); ctx.quadraticCurveTo(0, -9.4 * s, 5 * s, -12.8 * s); ctx.quadraticCurveTo(11.6 * s, -12 * s, 10.6 * s, 1 * s); ctx.closePath(); inked(ctx, B.hat, B, 2.2 * s); path(ctx, [[-11 * s, 0.4 * s], [-11.3 * s, -4.4 * s], [10.9 * s, -4.4 * s], [10.6 * s, 0.4 * s]]); inked(ctx, B.band, B, 1.6 * s); ctx.beginPath(); ctx.moveTo(-17.5 * s, 0.4 * s); ctx.quadraticCurveTo(0, -3 * s, 19.5 * s, 1.8 * s); ctx.quadraticCurveTo(18 * s, 5 * s, 0, 3 * s); ctx.quadraticCurveTo(-16 * s, 4.6 * s, -17.5 * s, 0.4 * s); ctx.closePath(); inked(ctx, B.hat, B, 2.2 * s); ctx.restore();
  }
  function bow(ctx, pup, J, alpha) { const s = J.s, B = pup.def.DM || HOUSE, n = J.neck; ctx.save(); ctx.globalAlpha = alpha; const a = atan2(J.hip.y - n.y, J.hip.x - n.x) - PI / 2; ctx.translate(U.lerp(n.x, J.hip.x, 0.09) + J.facing * 2 * s, U.lerp(n.y, J.hip.y, 0.09)); ctx.rotate(a); path(ctx, [[-7.5 * s, -4 * s], [0, -0.8 * s], [7.5 * s, -4 * s], [7.5 * s, 4 * s], [0, 0.8 * s], [-7.5 * s, 4 * s]]); inked(ctx, B.black, B, 1.6 * s); ctx.beginPath(); ctx.arc(0, 0, 2 * s, 0, TAU); inked(ctx, B.gold, B, 1.2 * s); ctx.restore(); }
  function cuff(ctx, J, a, b, alpha, B) { const s = J.s, an = atan2(b.y - a.y, b.x - a.x), l = hypot(b.x - a.x, b.y - a.y); ctx.save(); ctx.globalAlpha = alpha; ctx.translate(a.x, a.y); ctx.rotate(an); rr(ctx, l - 8 * s, -5.2 * s, 6.6 * s, 10.4 * s, 1.8 * s); inked(ctx, B.cuff, B, 1.8 * s); ctx.beginPath(); ctx.arc(l - 4.7 * s, 0, 1.3 * s, 0, TAU); ctx.fillStyle = B.goldD; ctx.fill(); ctx.restore(); }

  // ---------------- the room ----------------
  /** a slot machine, stood on (0, 0): 400 across and 470 up. r: [{ pos, stop, k, draw }]. arm: 0 up, 1 down. D: the side it's on */
  function machine(ctx, r, arm, t, B, o) {
    o = o || {}; const D = o.D || -1, on = o.win; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
    const a = -1.15 + arm * 1.9, ax = D * 206, ay = -210, hx = ax + D * cos(a) * 118, hy = ay + sin(a) * 118; rr(ctx, ax - 18, ay - 30, 36, 60, 10); inked(ctx, B.goldD, B, 5); ctx.beginPath(); ctx.moveTo(ax + D * 8, ay); ctx.lineTo(hx, hy); ctx.strokeStyle = B.line; ctx.lineWidth = 23; ctx.stroke(); ctx.strokeStyle = '#d9dfe8'; ctx.lineWidth = 13; ctx.stroke(); ctx.beginPath(); ctx.arc(hx, hy, 24, 0, TAU); inked(ctx, B.red, B, 5); ctx.beginPath(); ctx.arc(hx - 7, hy - 8, 6, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
    // the sign
    ctx.beginPath(); ctx.moveTo(-188, -344); ctx.quadraticCurveTo(-180, -500, 0, -500); ctx.quadraticCurveTo(180, -500, 188, -344); ctx.closePath(); inked(ctx, B.gold, B, 6); ctx.beginPath(); ctx.moveTo(-158, -350); ctx.quadraticCurveTo(-150, -470, 0, -470); ctx.quadraticCurveTo(150, -470, 158, -350); ctx.closePath(); inked(ctx, B.cabD, B, 4); for (let i = 0; i < 3; i++) sym(ctx, on ? '7' : ['cherry', '7', 'bell'][i], (i - 1) * 78, -400 - (i === 1 ? 20 : 0), i === 1 ? 1.75 : 1.3, B);
    for (let i = 0; i < 13; i++) { const q = PI * (0.03 + (i / 12) * 0.94), lit = on ? 0.5 + 0.5 * sin(t * 6 + i * 0.9) : (i + floor(t * 3)) % 4 === 0 ? 1 : 0.15; ctx.beginPath(); ctx.arc(-cos(q) * 172, -352 - sin(q) * 132, 8, 0, TAU); inked(ctx, U.mix(B.goldD, '#fffbe2', lit), B, 3); }
    // the box
    rr(ctx, -200, -350, 400, 352, 26); inked(ctx, B.cab, B, 6); rr(ctx, -200, -84, 400, 86, 20); inked(ctx, B.cabD, B, 5); rr(ctx, -178, -330, 356, 172, 16); inked(ctx, B.gold, B, 5); rr(ctx, -166, -318, 332, 148, 10); inked(ctx, B.line, B, 3);
    for (let i = 0; i < 3; i++) {
      const x = -108 + i * 108, q = r[i], W = 96, H = 132; ctx.save(); rr(ctx, x - W / 2, -310, W, H, 7); ctx.fillStyle = B.paper; ctx.fill(); ctx.clip(); const cy = -244; if (q.stop) { const b = q.b || 0; if (q.draw) q.draw(ctx, x, cy + b); else sym(ctx, q.k, x, cy + b, 1.9, B); for (const z of [-1, 1]) sym(ctx, SYM[(i * 2 + z + 5) % 5], x, cy + b + z * 96, 1.6, B); } else { const p = q.pos, n = floor(p); for (let j = -1; j < 3; j++) sym(ctx, SYM[(((n - j) % 5) + 5) % 5], x, cy + (p - n + j - 0.5) * 78, 1.6, B); ctx.fillStyle = 'rgba(255,255,255,0.34)'; for (let j = 0; j < 5; j++) ctx.fillRect(x - 50 + j * 22, -320, 8, 150); }
      const g = ctx.createLinearGradient(0, -310, 0, -178); g.addColorStop(0, 'rgba(40,10,20,0.6)'); g.addColorStop(0.28, 'rgba(40,10,20,0)'); g.addColorStop(0.72, 'rgba(40,10,20,0)'); g.addColorStop(1, 'rgba(40,10,20,0.6)'); ctx.fillStyle = g; ctx.fillRect(x - 60, -312, 120, 140); ctx.restore(); if (q.stop && q.win) { rr(ctx, x - W / 2, -310, W, H, 7); ctx.strokeStyle = B.goldL; ctx.lineWidth = 6; ctx.stroke(); }
    }
    path(ctx, [[-186, -254], [-164, -244], [-186, -234]]); inked(ctx, B.red, B, 3); path(ctx, [[186, -254], [164, -244], [186, -234]]); inked(ctx, B.red, B, 3);
    // where the money goes in, and where it (sometimes) comes out
    rr(ctx, -30, -146, 60, 34, 7); inked(ctx, B.goldD, B, 4); ctx.fillStyle = B.line; ctx.fillRect(-19, -132, 38, 6); for (const x of [-128, -78, 78, 128]) { ctx.beginPath(); ctx.arc(x, -122, 15, 0, TAU); inked(ctx, x < 0 ? B.gold : B.green, B, 4); } rr(ctx, -112, -66, 224, 48, 12); inked(ctx, B.line, B, 4); if (on) { ctx.save(); rr(ctx, -110, -64, 220, 44, 11); ctx.clip(); for (let i = 0; i < 16; i++) coin(ctx, -100 + i * 13.5, -28 - 10 * hash(i), 14, 0.7 + hash(i * 3), B); ctx.restore(); } rr(ctx, -122, -24, 244, 20, 8); inked(ctx, B.gold, B, 4); ctx.restore();
  }
  /** the big room. d: { cx, a, up: how many of the cards have turned over, 0 to 1 } */
  class Den {
    constructor(f, d, on) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.d = d; this.on = on; this.t = 0; }
    update(dt) { this.t += dt; if (!this.on()) this.dead = true; }
    room(ctx) {
      const d = this.d, B = pal(this.f), cx = d.cx, hz = -58; let g = ctx.createLinearGradient(0, -900, 0, hz); g.addColorStop(0, B.wall[0]); g.addColorStop(1, B.wall[1]); ctx.fillStyle = g; ctx.fillRect(cx - 1500, -1700, 3000, 1700 + hz);
      ctx.fillStyle = B.wallP; ctx.globalAlpha *= 0.5; for (let i = -15; i < 16; i++) for (let j = 0; j < 9; j++) suit(ctx, 'SHCD'[(i + j + 40) % 4], cx + i * 96 + (j % 2) * 48, -150 - j * 92, 17, B.wallP); ctx.globalAlpha /= 0.5;
      // gold posts, and an arch between each pair with a lamp in it
      for (let i = -4; i < 5; i++) { const x = cx + i * 330 + 165; ctx.beginPath(); ctx.moveTo(x - 140, hz); ctx.lineTo(x - 140, -360); ctx.quadraticCurveTo(x - 140, -500, x, -500); ctx.quadraticCurveTo(x + 140, -500, x + 140, -360); ctx.lineTo(x + 140, hz); ctx.closePath(); g = ctx.createRadialGradient(x, -330, 20, x, -300, 300); g.addColorStop(0, `rgba(${B.lamp},0.55)`); g.addColorStop(1, `rgba(${B.lamp},0.02)`); ctx.fillStyle = B.wall[0]; ctx.fill(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = B.goldD; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = B.gold; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = B.line; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, -500); ctx.lineTo(x, -366); ctx.stroke(); path(ctx, [[x - 46, -326], [x - 24, -368], [x + 24, -368], [x + 46, -326]]); inked(ctx, B.green, B, 4); ctx.beginPath(); ctx.ellipse(x, -325, 30, 9, 0, 0, TAU); ctx.fillStyle = B.goldL; ctx.fill(); }
      for (let i = -5; i < 6; i++) { const x = cx + i * 330; ctx.fillStyle = B.line; ctx.fillRect(x - 21, -900, 42, 900 + hz); ctx.fillStyle = B.goldD; ctx.fillRect(x - 17, -900, 34, 900 + hz); ctx.fillStyle = B.gold; ctx.fillRect(x - 10, -900, 9, 900 + hz); }
      // people, in the dark, at the back, losing
      ctx.fillStyle = B.wall[0]; for (let i = 0; i < 46; i++) { const x = cx - 1450 + i * 64 + 30 * hash(i), h = 60 + 26 * hash(i + 4); ctx.beginPath(); ctx.arc(x, hz - h, 12, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, hz, 21, h - 13, 0, PI, TAU); ctx.fill(); }
      g = ctx.createLinearGradient(0, hz, 0, 330); g.addColorStop(0, B.felt[0]); g.addColorStop(1, B.felt[1]); ctx.fillStyle = g; ctx.fillRect(cx - 1500, hz, 3000, 1400); ctx.fillStyle = B.line; ctx.fillRect(cx - 1500, hz - 7, 3000, 13); ctx.fillStyle = B.gold; ctx.fillRect(cx - 1500, hz - 4, 3000, 7); ctx.strokeStyle = B.feltL; ctx.globalAlpha *= 0.65; ctx.lineWidth = 4; for (const [rx, ry] of [[720, 120], [690, 108]]) { ctx.beginPath(); ctx.ellipse(cx, 60, rx, ry, 0, 0, TAU); ctx.stroke(); } ctx.save(); ctx.scale(1, 0.42); for (let i = -4; i < 5; i++) suit(ctx, 'SHCD'[(i + 8) % 4], cx + i * 150, 300, 36, B.feltL); ctx.restore(); ctx.globalAlpha /= 0.65; if (d.extra) d.extra(ctx, B);
    }
    draw(ctx) {
      const d = this.d, B = pal(this.f); if (d.a <= 0.01 || d.up <= 0) return; ctx.save(); ctx.globalAlpha = d.a; if (d.up >= 1) { this.room(ctx); ctx.restore(); return; } // dealt across the screen, one after another, face down; and then over they go
      const n = 15, W = 200, H = 1500; for (let i = 0; i < n; i++) { const o = abs(i - 7) / 8, k = U.clamp((d.up - o * 0.5) / 0.5, 0, 1); if (k <= 0) continue; const x = d.cx + (i - 7) * W, y0 = U.lerp(-2300, -1150, E.out(min(1, k / 0.42))), fl = k < 0.42 ? -1 : cos(PI * (1 - (k - 0.42) / 0.58)); ctx.save(); ctx.translate(x, 0); ctx.scale(max(0.02, abs(fl)), 1); if (fl < 0) { ctx.beginPath(); ctx.rect(-W / 2, y0, W, H); inked(ctx, B.back, B, 6); ctx.strokeStyle = B.backL; ctx.lineWidth = 5; ctx.strokeRect(-W / 2 + 14, y0 + 14, W - 28, H - 28); for (let j = 0; j < 8; j++) suit(ctx, 'D', 0, y0 + 120 + j * 180, 62, B.backL); } else { ctx.beginPath(); ctx.rect(-W / 2 - 1, -1700, W + 2, 3000); ctx.clip(); ctx.translate(-x, 0); this.room(ctx); } ctx.restore(); }
      ctx.restore();
    }
  }

  // ---------------- how he stands ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    s1w: P(-0.1, 0, -0.9, 1.9, 0.5, 1.4, 0.4, -0.3, -0.4, -0.2), s1: P(0.28, -0.1, 1.9, 0.1, -0.6, 1.5, 0.75, -0.7, -0.6, -0.15), s2w: P(0.05, 0, 0.6, 1.2, -0.5, 1.4, 1.3, -1.9, -0.25, -0.1), s2: P(-0.55, 0.1, 0.4, 0.9, -1.0, 0.8, 1.72, -0.04, -0.15, -0.3), s3w: P(0.2, 0.1, 0.4, 1.8, 0.5, 1.7, 0.5, -0.4, -0.4, -0.3), s3: P(0.3, -0.15, 1.55, 0.05, 1.75, 0.05, 0.85, -0.8, -0.65, -0.15),
    s4w: P(0.62, 0.1, 0.5, 0.5, 0.2, 0.9, 1.1, -1.5, -0.6, -0.8), s4: P(-0.3, -0.35, 2.75, 0.15, 2.3, 0.4, 0.4, -0.15, -0.45, -0.15), a1w: P(0.0, 0, 2.6, 0.5, -0.4, 1.3, 1.0, -1.5, -0.1, -1.1), a1: P(0.35, 0.1, 0.95, 0.05, -0.8, 1.2, 1.1, -1.2, -0.3, -1.3), a2: P(-0.6, 0.2, 0.6, 1.1, -0.9, 0.9, 1.85, -0.05, 0.5, -1.9), a3w: P(-0.35, 0, 1.3, 0.8, -1.0, 0.8, 2.7, -0.15, -0.1, -1.4), a3: P(0.45, 0.1, 0.8, 0.9, -1.2, 0.6, 0.85, 0.0, -0.4, -1.5),
    deal0: P(-0.12, 0, 0.9, 1.9, 0.9, 1.6, 0.35, -0.3, -0.4, -0.15), deal1: P(0.22, -0.05, 1.62, 0.02, 0.7, 1.7, 0.6, -0.55, -0.55, -0.15), pull: P(-0.4, 0.05, 1.0, 1.7, -0.7, 0.6, 0.7, -0.4, -0.45, -0.5), bowl0: P(0.5, 0.1, -1.2, -0.1, 0.8, 0.7, 1.0, -1.1, -0.6, -0.3), bowl1: P(0.4, -0.2, 1.75, 0.1, -0.6, 0.6, 1.05, -1.0, -0.8, -0.35), flip0: P(0.15, 0.15, 0.9, 1.1, -0.35, 1.3, 0.3, -0.3, -0.3, -0.15), flip1: P(-0.12, -0.3, 2.35, 0.35, -0.35, 1.3, 0.2, -0.15, -0.3, -0.1),
    call0: P(-0.2, 0, 2.6, 0.5, -0.5, 1.4, 0.3, -0.25, -0.35, -0.1), call1: P(0.2, -0.1, 1.45, 0.3, -0.7, 1.4, 0.5, -0.5, -0.5, -0.15), slam0: P(-0.25, -0.1, 3.0, 0.25, 2.8, 0.3, 0.6, -0.5, -0.5, -0.3), slam1: P(1.0, -0.4, 0.75, 0.1, 0.55, 0.2, 1.35, -1.75, -0.45, -1.1), tip: P(-0.08, 0.2, 2.25, 1.75, -0.4, 1.9, 0.2, -0.12, -0.25, -0.05), lookup: P(-0.12, -0.45, -0.3, 1.9, -0.35, 1.75, 0.2, -0.12, -0.25, -0.05), rip: P(0.1, 0.1, 1.2, 0.9, 1.05, 1.0, 0.3, -0.25, -0.3, -0.1), rip1: P(-0.1, -0.1, 1.9, 0.2, -1.5, -0.3, 0.35, -0.25, -0.35, -0.1), rake: P(0.5, 0.05, 1.3, 0.1, 1.0, 0.3, 0.6, -0.5, -0.5, -0.2), rake1: P(-0.1, 0.05, 0.7, 0.9, 0.4, 1.1, 0.4, -0.3, -0.45, -0.2),
  };

  // ---------------- little pictures for the buttons ----------------
  const mini = (ctx, x, y, a, w, h) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); rr(ctx, -w / 2, -h / 2, w, h, w * 0.16); ctx.fill(); ctx.restore(); };
  const ICON = {
    deal(ctx, s) { mini(ctx, -0.26 * s, 0.06 * s, -0.42, 0.25 * s, 0.42 * s); mini(ctx, 0.02 * s, -0.04 * s, 0, 0.25 * s, 0.42 * s); mini(ctx, 0.3 * s, 0.06 * s, 0.42, 0.25 * s, 0.42 * s); },
    die(ctx, s) { ctx.save(); ctx.rotate(0.22); rr(ctx, -0.36 * s, -0.36 * s, 0.72 * s, 0.72 * s, 0.13 * s); for (const [a, b] of PIPS[5]) { ctx.moveTo((a * 0.19 + 0.075) * s, b * 0.19 * s); ctx.arc(a * 0.19 * s, b * 0.19 * s, 0.075 * s, 0, TAU, true); } ctx.fill('evenodd'); ctx.restore(); },
    wheel(ctx, s) { for (let i = 0; i < 8; i += 2) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0.04 * s, 0.4 * s, (i / 8) * TAU, ((i + 1) / 8) * TAU); ctx.fill(); } ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.arc(0, 0.04 * s, 0.4 * s, 0, TAU); ctx.stroke(); path(ctx, [[-0.1 * s, -0.5 * s], [0.1 * s, -0.5 * s], [0, -0.28 * s]]); ctx.fill(); },
    coin(ctx, s) { ctx.beginPath(); ctx.arc(0, 0.02 * s, 0.38 * s, 0, TAU); ctx.lineWidth = 0.08 * s; ctx.stroke(); suit(ctx, 'S', 0, 0.02 * s, 0.22 * s, ctx.fillStyle); },
    show(ctx, s) { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${0.66 * s}px "Rajdhani", sans-serif`; ctx.fillText('21', 0, -0.06 * s); ctx.fillRect(-0.4 * s, 0.3 * s, 0.8 * s, 0.1 * s); },
    slot(ctx, s) { ctx.lineWidth = 0.07 * s; rr(ctx, -0.44 * s, -0.26 * s, 0.8 * s, 0.56 * s, 0.08 * s); ctx.stroke(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${0.4 * s}px "Rajdhani", sans-serif`; ctx.fillText('777', -0.04 * s, 0.04 * s); ctx.beginPath(); ctx.moveTo(0.38 * s, 0.05 * s); ctx.lineTo(0.48 * s, -0.24 * s); ctx.stroke(); ctx.beginPath(); ctx.arc(0.48 * s, -0.3 * s, 0.07 * s, 0, TAU); ctx.fill(); },
  };

  SL.DimmiArt = { HOUSE, pal, path, inked, rr, hash, suit, sym, SYM, RANKS, card, faceCard, chip, coin, die, POCKETS, pocketAt, wheel, finger, Bit, scatter, spill, glint, spread, hat, bow, cuff, machine, Den, K, ICON };
})();
