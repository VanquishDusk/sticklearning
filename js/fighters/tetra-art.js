/* =====================================================================
   TETRA's four limbs and everything they turn into: fire, ice, lightning
   and stone, what each pair of them makes, the pyramid that keeps count,
   and the four corners of the world. How she plays is in tetra.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, E = U.ease, { sin, cos, min, max, abs, PI, hypot, atan2, floor } = Math, TAU = PI * 2;
  const ORDER = ['fire', 'ice', 'volt', 'earth'];
  /** dark, middle, light, and the glow (a skin brings its own: def.TT) */
  const FOUR = {
    line: '#1b1a20', paper: '#f8f5ee', paperD: '#d8d2c6', rgb: '246,243,236', rock: ['#5f574d', '#8d8478', '#bdb3a3'], moss: '#5c9a36',
    fire: ['#b23412', '#f26a1b', '#ffd77e', '242,106,27'], ice: ['#1c67ad', '#2d8ee6', '#d3f0ff', '45,142,230'], volt: ['#a87a06', '#f2c21b', '#fff8cc', '242,194,27'], earth: ['#2f5a1f', '#4f8a2e', '#a5cf72', '79,138,46'],
  };
  const pal = (f) => (f && f.def && f.def.TT) || FOUR;
  const path = (ctx, p, open) => { ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); if (!open) ctx.closePath(); };
  const inked = (ctx, fill, B, lw) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = B.line; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); };
  const stroke = (ctx, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); };
  const hash = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
  /** something drawn for a moment. o: { life, layer, draw(ctx, t, k), step(dt) } */
  class Bit { constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; Object.assign(this, o); this.drawFn = o.draw; this.draw = (ctx) => { ctx.save(); this.drawFn.call(this, ctx, this.t, min(1, this.t / this.life)); ctx.restore(); }; } update(dt) { this.t += dt; if (this.step) this.step(dt); if (this.t >= this.life) this.dead = true; } }
  const diamond = (ctx, x, y, r, fill, line, w) => { path(ctx, [[x, y - r], [x + r * 0.75, y], [x, y + r], [x - r * 0.75, y]]); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = line || SL.INK; ctx.lineWidth = w || 2; ctx.lineJoin = 'round'; ctx.stroke(); };

  // ---------------- the four, drawn big ----------------
  /** a tongue of flame along a line of points, w wide at the root */
  function tongue(ctx, pts, w, t, B, root) {
    const C = B.fire, n = pts.length, N = []; for (let i = 0; i < n; i++) { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; N.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l]); }
    [[1, C[0], 5], [0.68, C[1], 0], [0.3, C[2], 0]].forEach(([k, col, ink], z) => {
      const L = [], R = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), q = w * k * (root ? 1 - u * 0.25 : 0.45 + 0.55 * sin(min(1, u * 1.4) * PI * 0.5)) * (u > 0.8 ? (1 - u) / 0.2 : 1), lick = z < 2 ? (i % 2 ? 1 : 0.35) * w * 0.62 * k * abs(sin(t * 17 + i * 1.7)) * (u < 0.93 ? 1 : 0) : 0, lick2 = z < 2 ? (i % 2 ? 0.35 : 1) * w * 0.62 * k * abs(cos(t * 15 + i * 2.1)) * (u < 0.93 ? 1 : 0) : 0; L.push([pts[i][0] + N[i][0] * (q + lick), pts[i][1] + N[i][1] * (q + lick)]); R.push([pts[i][0] - N[i][0] * (q + lick2), pts[i][1] - N[i][1] * (q + lick2)]); }
      path(ctx, L.concat(R.reverse())); if (ink) inked(ctx, col, B, ink); else { ctx.fillStyle = col; ctx.fill(); }
    });
  }
  /** a flame standing at (x, y), h tall */
  function flame(ctx, x, y, h, t, B, s) { s = s || 0; const w = h * 0.34, C = B.fire; [[1, C[0]], [0.72, C[1]], [0.4, C[2]]].forEach(([k, col], z) => { const q = sin(t * 13 + s) * w * 0.4 * k; ctx.beginPath(); ctx.moveTo(x - w * k, y); ctx.quadraticCurveTo(x - w * 1.25 * k, y - h * 0.5 * k, x + q, y - h * k); ctx.quadraticCurveTo(x + w * 1.25 * k, y - h * 0.45 * k, x + w * k, y); ctx.quadraticCurveTo(x, y + w * 0.7 * k, x - w * k, y); ctx.closePath(); if (!z) inked(ctx, col, B, 3); else { ctx.fillStyle = col; ctx.fill(); } }); }
  /** an ice fist the size of a door. a: which way it's pointing */
  function fist(ctx, x, y, s, a, B, flip) {
    const C = B.ice; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s * (flip || 1)); path(ctx, [[-62, -17], [-26, -24], [-14, -34], [18, -36], [36, -24], [40, 6], [32, 28], [6, 36], [-18, 30], [-28, 20], [-62, 15]]); inked(ctx, C[1], B, 5 / s);
    path(ctx, [[-14, -34], [18, -36], [36, -24], [14, -14], [-20, -14]]); ctx.fillStyle = C[2]; ctx.fill(); path(ctx, [[-20, 14], [32, 28], [6, 36], [-18, 30]]); ctx.fillStyle = C[0]; ctx.fill(); path(ctx, [[-62, -17], [-26, -24], [-24, -6], [-62, -5]]); ctx.fillStyle = C[2]; ctx.fill();
    for (const [p, w] of [[[[14, -14], [40, -10]], 3], [[[12, 0], [41, 4]], 3], [[[10, 14], [36, 17]], 3], [[[14, -14], [10, 14], [-20, 14]], 3], [[[-26, -24], [-20, -14], [-28, 20]], 3]]) { path(ctx, p, true); stroke(ctx, B.line, w); } path(ctx, [[-6, -29], [12, -30]], true); stroke(ctx, '#ffffff', 4); ctx.restore();
  }
  /** a zigzag from here to there */
  function zig(x0, y0, x1, y1, amp, seed, step) { const L = hypot(x1 - x0, y1 - y0) || 1, n = max(3, Math.round(L / (step || 46))), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, Q = []; for (let i = 0; i <= n; i++) { const q = i === 0 || i === n ? 0 : (hash(seed + i * 3.1) * 0.7 + 0.3) * (i % 2 ? 1 : -1) * amp; Q.push([U.lerp(x0, x1, i / n) + nx * q, U.lerp(y0, y1, i / n) + ny * q]); } return Q; }
  function bolt(ctx, Q, w, B) { path(ctx, Q, true); stroke(ctx, B.line, w + 7); path(ctx, Q, true); stroke(ctx, B.volt[1], w); path(ctx, Q, true); stroke(ctx, B.volt[2], max(1.5, w * 0.4)); }
  /** a stone boot. (x, y): the middle of the sole. up: how much leg */
  function boot(ctx, x, y, s, D, B, up) {
    const R = B.rock; ctx.save(); ctx.translate(x, y); ctx.scale(D * s, s); const h = up || 150; path(ctx, [[-34, -h], [22, -h], [24, -58], [52, -44], [72, -22], [70, 0], [-40, 0], [-44, -26], [-34, -58]]); inked(ctx, R[1], B, 5 / s);
    path(ctx, [[-34, -h], [-12, -h], [-16, -58], [-28, -24], [-24, 0], [-40, 0], [-44, -26], [-34, -58]]); ctx.fillStyle = R[0]; ctx.fill(); path(ctx, [[24, -58], [52, -44], [72, -22], [40, -28], [14, -44]]); ctx.fillStyle = R[2]; ctx.fill(); path(ctx, [[-44, -10], [71, -10], [70, 0], [-40, 0]]); ctx.fillStyle = R[0]; ctx.fill();
    path(ctx, [[-39, -h + 34], [-34, -h - 2], [22, -h - 2], [27, -h + 30], [14, -h + 22], [2, -h + 38], [-12, -h + 24], [-24, -h + 40]]); inked(ctx, B.moss, B, 4 / s); for (const q of [[[-6, -92], [6, -76], [-2, -62]], [[34, -40], [28, -24], [38, -12]]]) { path(ctx, q, true); stroke(ctx, B.line, 3); } path(ctx, [[-34, -h], [22, -h], [24, -58], [52, -44], [72, -22], [70, 0], [-40, 0], [-44, -26], [-34, -58]]); stroke(ctx, B.line, 5 / s); ctx.restore();
  }
  /** a lump of rock */
  function lump(ctx, x, y, r, a, B, i) { const n = 6, Q = []; for (let j = 0; j < n; j++) { const q = a + (j / n) * TAU, k = r * (0.78 + 0.32 * hash((i || 0) + j * 2.3)); Q.push([x + cos(q) * k, y + sin(q) * k]); } path(ctx, Q); inked(ctx, B.rock[1], B, 3); path(ctx, [Q[0], Q[1], Q[2], [x, y]]); ctx.fillStyle = B.rock[2]; ctx.globalAlpha *= 0.7; ctx.fill(); ctx.globalAlpha /= 0.7; }
  /** one spike of ice, up out of (x, 0) */
  function spike(ctx, x, h, w, lean, B) { const C = B.ice, tx = x + lean; path(ctx, [[x - w, 3], [x - w * 0.8, -h * 0.55], [tx, -h], [x + w * 0.8, -h * 0.48], [x + w, 3]]); inked(ctx, C[1], B, 4); path(ctx, [[x - w * 0.86, 1], [x - w * 0.7, -h * 0.55], [tx, -h + 6], [x - w * 0.1, 1]]); ctx.fillStyle = C[2]; ctx.fill(); path(ctx, [[x + w * 0.36, 1], [tx + w * 0.1, -h * 0.7], [x + w * 0.7, -h * 0.47], [x + w * 0.86, 1]]); ctx.fillStyle = C[0]; ctx.fill(); path(ctx, [[x - w * 0.45, -h * 0.2], [x - w * 0.4, -h * 0.5]], true); stroke(ctx, '#ffffff', 3.5); }
  function crystal(ctx, x, h, B, crack) { spike(ctx, x - 27, h * 0.56, 17, -15, B); spike(ctx, x + 28, h * 0.62, 18, 16, B); spike(ctx, x, h, 27, 3, B); if (crack) { path(ctx, [[x - 14, -h * 0.66], [x + 4, -h * 0.52], [x - 8, -h * 0.36], [x + 14, -h * 0.2]], true); stroke(ctx, B.line, 3); } }
  /** a peak: rock below, ice on top */
  function peak(ctx, x, h, w, B, i) { const R = B.rock, C = B.ice, tx = x + (hash(i) - 0.5) * w * 0.5; path(ctx, [[x - w, 4], [x - w * 0.5, -h * 0.6], [tx, -h], [x + w * 0.55, -h * 0.5], [x + w, 4]]); inked(ctx, R[1], B, 5); path(ctx, [[x + w * 0.1, 2], [tx, -h + 6], [x + w * 0.52, -h * 0.5], [x + w * 0.94, 2]]); ctx.fillStyle = R[0]; ctx.fill(); path(ctx, [[x - w * 0.58, -h * 0.5], [tx, -h], [x + w * 0.62, -h * 0.42], [x + w * 0.3, -h * 0.52], [x + w * 0.12, -h * 0.34], [x - w * 0.12, -h * 0.54], [x - w * 0.32, -h * 0.36]]); inked(ctx, C[2], B, 4); path(ctx, [[tx + 2, -h + 6], [x + w * 0.55, -h * 0.44], [x + w * 0.3, -h * 0.55]]); ctx.fillStyle = C[1]; ctx.globalAlpha *= 0.55; ctx.fill(); ctx.globalAlpha /= 0.55; }
  /** cartoon steam: a lot of round white, with a line round the lot of it */
  function puffs(ctx, Q, B, a) { for (const q of Q) { ctx.beginPath(); ctx.arc(q[0], q[1], q[2] + 3.5, 0, TAU); ctx.fillStyle = B.line; ctx.fill(); } for (const q of Q) { ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, TAU); ctx.fillStyle = q[3] || '#e3e8f0'; ctx.fill(); } for (const q of Q) { ctx.beginPath(); ctx.arc(q[0] - q[2] * 0.2, q[1] - q[2] * 0.22, q[2] * 0.7, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,' + (a || 0.85) + ')'; ctx.fill(); } }

  /** the way a limb went. k: whose. x, y: the middle. a0 to a1: canvas angles, for somebody facing right */
  function swish(f, k, x, y, R, a0, a1, o) {
    o = Object.assign({ flat: 1, tilt: 0, life: 0.28, s: 1, D: f.facing }, o); const B = pal(f), C = k === 'earth' ? [B.rock[0], B.rock[1], B.moss] : B[k], D = o.D, c0 = cos(o.tilt), s0 = sin(o.tilt), S = 0.06, N = 22, seed = Math.random() * 50, at = (a, r) => { const px = cos(a) * r, py = sin(a) * r * o.flat; return [x + D * (px * c0 - py * s0), y + px * s0 + py * c0]; };
    const edge = (i, z) => (k === 'fire' ? (i % 3 === 0 ? 17 : 2) : k === 'ice' ? (i % 4 === 0 ? 20 : i % 4 === 2 ? 5 : 0) : k === 'volt' ? (i % 2 ? 13 : -5) : (i % 3 === 1 ? 9 : i % 3 ? 3 : -4) + 5 * hash(seed + i + z * 9)) * o.s;
    return f.m.addEnt(new Bit(f, { life: o.life, layer: o.layer || 'front', draw(ctx, t) {
      const u1 = min(1, t / S), u0 = t < S ? 0 : U.clamp((t - S) / (o.life - S), 0, 1); [[1, C[0], 5], [0.62, C[1], 0], [0.24, C[2], 0]].forEach(([w0, col, ink], z) => { const O = [], I = []; for (let i = 0; i <= N; i++) { const v = i / N, u = U.lerp(u0 * 0.92, u1, v), a = U.lerp(a0, a1, u), w = 22 * o.s * w0 * sin(min(1, u * 1.08) * PI * 0.62) * (1 - u0 * 0.9), e = i > 0 && i < N && z < 2 ? edge(i + floor(t * 30) * (k === 'volt' ? 1 : 0), z) * w0 * (1 - u0) * u : 0; O.push(at(a, R + w + e)); I.push(at(a, R - w * (k === 'volt' ? 1 - 0.4 * (i % 2) : 1))); } path(ctx, O.concat(I.reverse())); if (ink) inked(ctx, col, B, ink); else { ctx.fillStyle = col; ctx.fill(); } });
      if (k === 'earth' || k === 'ice') for (let i = 0; i < 5; i++) { const u = 0.35 + i * 0.15; if (u > u1) break; const q = at(U.lerp(a0, a1, u), R + 24 * o.s + t * 260 * (0.4 + hash(seed + i))), r = (5 + 7 * hash(seed + i * 2)) * o.s * (1 - t / o.life); if (r < 1) continue; if (k === 'earth') lump(ctx, q[0], q[1], r, t * 9 + i, B, i); else { diamond(ctx, q[0], q[1], r * 1.3, C[2], B.line, 2.5); } }
    } }));
  }
  /** bits of one of them, everywhere */
  function chunks(f, k, x, y, n, v, o) {
    o = o || {}; const B = pal(f), C = B[k] || B.fire, Q = []; for (let i = 0; i < n; i++) { const a = o.a === undefined ? Math.random() * TAU : o.a + U.rand(-1, 1) * (o.spread || 0.7), q = U.rand(0.4, 1) * v; Q.push({ x: x + U.rand(-1, 1) * (o.w || 8), y: y + U.rand(-1, 1) * (o.h || 8), vx: cos(a) * q, vy: sin(a) * q, r: Math.random() * 6, vr: U.rand(-12, 12), s: U.rand(6, 13) * (o.s || 1), i }); }
    return f.m.addEnt(new Bit(f, { life: o.life || 0.6, layer: o.layer || 'front', step(dt) { for (const q of Q) { q.vy += (k === 'fire' ? -300 : k === 'white' ? 200 : 1500) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.exp(-1.6 * dt); q.r += q.vr * dt; if (q.y > -4) { q.y = -4; q.vy *= -0.3; q.vx *= 0.6; } } }, draw(ctx, t, kk) {
      const g = min(1, (1 - kk) * 3); for (const q of Q) { const s = q.s * g; if (s < 0.8) continue; if (k === 'earth') lump(ctx, q.x, q.y, s, q.r, B, q.i); else if (k === 'fire') flame(ctx, q.x, q.y + s, s * 2.1, t + q.i, B, q.i); else if (k === 'volt') { const Z = [[-s, -s * 0.9], [s * 0.35, -s * 0.2], [-s * 0.3, s * 0.15], [s, s]].map(([a, b]) => [q.x + a * cos(q.r) - b * sin(q.r), q.y + a * sin(q.r) + b * cos(q.r)]); bolt(ctx, Z, 3.4, B); } else { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); path(ctx, [[-s * 0.5, s * 0.6], [-s * 0.2, -s], [s * 0.6, s * 0.35]]); inked(ctx, k === 'white' ? B[ORDER[q.i % 4]][1] : i2(q.i, C), B, 2.4); ctx.restore(); } }
    } }));
  }
  const i2 = (i, C) => (i % 2 ? C[2] : C[1]);
  const motes = (k, x, y, n, v, B) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = U.rand(0.3, 1) * (v || 160); FX.add({ type: 'glow', x, y, vx: cos(a) * q, vy: sin(a) * q, drag: 2, life: U.rand(0.3, 0.6), size: U.rand(8, 14), size1: 1, color: (B || FOUR)[k][3] }); } };

  // ---------------- the pyramid ----------------
  const key = (a, b) => [a, b].sort().join('+');
  const V3 = { fire: [0, -1.1, 0], ice: [0.94, 0.4, 0.54], volt: [-0.94, 0.4, 0.54], earth: [0, 0.4, -1.09] };
  const FACES = [['fire', 'ice', 'volt'], ['fire', 'volt', 'earth'], ['fire', 'earth', 'ice'], ['ice', 'earth', 'volt']];
  const at3 = (k, r, a, tip) => { const v = V3[k], x = v[0] * cos(a) + v[2] * sin(a), z = -v[0] * sin(a) + v[2] * cos(a), y = v[1] * cos(tip) - z * sin(tip); return [x * r, y * r, z]; };
  /** four corners, six sides. lit: which corners. done: which sides. hot: it's whole. next: the side that's about to be made */
  function solid(ctx, x, y, r, a, B, o) {
    o = o || {}; const T = {}, tip = 0.28; for (const k of ORDER) T[k] = at3(k, r, a, tip); ctx.save(); ctx.translate(x, y); ctx.lineJoin = ctx.lineCap = 'round'; if (o.hot || o.fill) for (const F of FACES) { path(ctx, F.map((k) => T[k])); ctx.fillStyle = `rgba(255,255,255,${o.hot ? 0.34 : o.fill})`; ctx.fill(); }
    const Ed = []; ORDER.forEach((p, i) => ORDER.slice(i + 1).forEach((q) => Ed.push([p, q, T[p][2] + T[q][2]]))); Ed.sort((p, q) => p[2] - q[2]); for (const [p, q] of Ed) { const id = key(p, q), on = o.hot || (o.done && o.done[id]), nx = o.next === id, A = T[p], Z = T[q]; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(Z[0], Z[1]); ctx.strokeStyle = o.ink || B.line; ctx.lineWidth = on || nx ? r * 0.3 : r * 0.12; ctx.stroke(); if (on || nx) { const g = ctx.createLinearGradient(A[0], A[1], Z[0], Z[1]); g.addColorStop(0.25, B[p][1]); g.addColorStop(0.75, B[q][1]); ctx.strokeStyle = o.hot ? '#ffffff' : g; ctx.lineWidth = r * 0.17; if (nx && !on) { ctx.setLineDash([r * 0.26, r * 0.26]); ctx.lineDashOffset = -a * r * 2; } ctx.stroke(); ctx.setLineDash([]); } else { ctx.strokeStyle = o.dim || 'rgba(255,255,255,0.45)'; ctx.lineWidth = r * 0.06; ctx.stroke(); } }
    for (const k of ORDER.slice().sort((p, q) => T[p][2] - T[q][2])) { const L = o.lit && o.lit[k], q = r * (L ? 0.33 : 0.2); ctx.beginPath(); ctx.arc(T[k][0], T[k][1], q, 0, TAU); ctx.fillStyle = B[k][1]; ctx.globalAlpha *= L || o.hot ? 1 : 0.6; ctx.fill(); ctx.globalAlpha /= L || o.hot ? 1 : 0.6; ctx.strokeStyle = o.ink || B.line; ctx.lineWidth = max(1.5, r * 0.08); ctx.stroke(); if (L) { ctx.beginPath(); ctx.arc(T[k][0] - q * 0.25, T[k][1] - q * 0.3, q * 0.32, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); } } ctx.restore();
  }

  // ---------------- what she looks like ----------------
  const PART = { fire: 'armF', ice: 'armB', volt: 'legF', earth: 'legB' };
  const colOf = (pup, k) => { const Q = pup.style && pup.style.parts; return (Q && Q[PART[k]]) || FOUR[k][1]; };
  /** a long white plait, four strands of it, tied off with whichever element she used last */
  function plait(ctx, pup, J, alpha) {
    const s = J.s, B = pup.def.TT || FOUR, X = pup.fx, t = pup.t || 0, D = J.facing || pup.facing || 1, R = SL.SK.head * s; let x = J.head.x - J.fw.x * R * 0.78 + J.up.x * R * 0.42, y = J.head.y - J.fw.y * R * 0.78 + J.up.y * R * 0.42; const vx = U.clamp((X.vx || 0) / 600, -1.6, 1.6), vy = U.clamp((X.vy || 0) / 900, -1.5, 1.5), n = 9, Q = [[x, y]]; ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) { const u = i / n, a = PI / 2 + D * (0.62 - u * 0.5) + vx * (0.35 + u * 0.75) + sin(t * 2.7 - i * 0.55) * 0.13 * (0.3 + u), l = 6.3 * s; x += cos(a) * l; y += sin(a) * l * (1 - max(0, vy) * 0.55 * (0.4 + u)) - max(0, vy) * 5.2 * s * u; Q.push([x, y]); }
    path(ctx, Q, true); stroke(ctx, B.line, 10.5 * s); for (let i = 0; i < n; i++) { const p = Q[i], q = Q[i + 1], a = atan2(q[1] - p[1], q[0] - p[0]), w = (4.3 - i * 0.16) * s; ctx.beginPath(); ctx.ellipse((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 4.4 * s, w, a + (i % 2 ? 0.5 : -0.5), 0, TAU); ctx.fillStyle = i % 2 ? B.paperD : B.paper; ctx.fill(); if (i > 0 && i < n - 1 && i % 2) { ctx.strokeStyle = B[ORDER[((i - 1) / 2) % 4]][1]; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(p[0] - sin(a) * w, p[1] + cos(a) * w); ctx.lineTo(p[0] + sin(a) * w, p[1] - cos(a) * w); ctx.stroke(); } }
    const e = Q[n], k = X.st || ORDER[floor(t / 1.4) % 4], a = atan2(e[1] - Q[n - 1][1], e[0] - Q[n - 1][0]); ctx.translate(e[0], e[1]); ctx.rotate(a - PI / 2); path(ctx, [[-4.6 * s, -1 * s], [4.6 * s, -1 * s], [2.6 * s, 7 * s], [0, 10.5 * s], [-2.6 * s, 7 * s]]); inked(ctx, B[k][1], B, 2.2 * s); ctx.restore();
  }
  /** her face: a quarter each, and a bit in the middle that isn't any of them */
  function head(ctx, pup, J, alpha) {
    if (pup.flash > 0) return; const s = J.s, R = SL.SK.head * s, t = pup.t || 0, X = pup.fx, st = X.st || ORDER[floor(t / 1.4) % 4]; ctx.save(); ctx.globalAlpha = alpha; ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
    for (const [k, a0] of [['fire', 0], ['ice', PI / 2], ['earth', PI], ['volt', PI * 1.5]]) { ctx.fillStyle = colOf(pup, k); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0, a0 + PI / 2); ctx.closePath(); ctx.fill(); } ctx.strokeStyle = SL.INK; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.moveTo(0, -R); ctx.lineTo(0, R); ctx.stroke();
    const g = (4.6 + 0.4 * sin(t * 6)) * s, cx = 2 * s; path(ctx, [[cx, g + 2.2 * s], [cx + g + 2.2 * s, 0], [cx, -g - 2.2 * s], [cx - g - 2.2 * s, 0]]); ctx.fillStyle = X.hot ? '#ffffff' : colOf(pup, st); ctx.globalAlpha = alpha * 0.55; ctx.fill(); ctx.globalAlpha = alpha; path(ctx, [[cx, g], [cx + g, 0], [cx, -g], [cx - g, 0]]); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 1.5 * s; ctx.stroke(); ctx.restore();
  }
  const seg = (a, b) => [atan2(b.y - a.y, b.x - a.x), hypot(b.x - a.x, b.y - a.y)];
  /** what's at the end of each limb */
  function ends(ctx, pup, J, alpha) {
    const s = J.s, t = pup.t || 0, B = pup.def.TT || FOUR; if (B.bare) return; ctx.save(); ctx.globalAlpha = alpha; const on = (a, b, fn) => { const [r, l] = seg(a, b); ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(r); fn(l); ctx.restore(); };
    on(J.kB, J.fB, (l) => { path(ctx, [[l - 13 * s, -4.8 * s], [l + 2 * s, -5.6 * s], [l + 4.6 * s, 0], [l + 2 * s, 5.6 * s], [l - 13 * s, 4.8 * s]]); inked(ctx, B.rock[1], B, 2 * s); path(ctx, [[l - 15 * s, -5.6 * s], [l - 10 * s, -5.8 * s], [l - 8 * s, -2 * s], [l - 11 * s, 1 * s], [l - 8 * s, 4 * s], [l - 11 * s, 5.8 * s], [l - 15 * s, 5.6 * s]]); inked(ctx, B.moss, B, 1.7 * s); });
    on(J.eB, J.hB, (l) => { path(ctx, [[l - 10 * s, -3.8 * s], [l - 2 * s, -5.8 * s], [l + 4.6 * s, -3 * s], [l + 5.4 * s, 3 * s], [l - 2 * s, 5.8 * s], [l - 10 * s, 3.8 * s]]); inked(ctx, B.ice[1], B, 2 * s); path(ctx, [[l - 8 * s, -3 * s], [l - 2 * s, -4.6 * s], [l + 3.4 * s, -2.4 * s], [l - 1 * s, 0]]); ctx.fillStyle = B.ice[2]; ctx.fill(); });
    const st = pup.fx.st; on(J.kF, J.fF, (l) => { const q = floor(t * (st === 'volt' ? 14 : 5)); path(ctx, [0, 1, 2, 3, 4].map((i) => [l * (0.12 + i * 0.22), i % 4 === 0 ? 0 : (hash(q + i) * 0.5 + 0.5) * (i % 2 ? 1 : -1) * 5.4 * s]), true); stroke(ctx, B.volt[2], 2.1 * s); });
    on(J.eF, J.hF, (l) => { ctx.translate(l, 0); ctx.rotate(-seg(J.eF, J.hF)[0]); flame(ctx, 0, 3.4 * s, (15 + 3 * sin(t * 9) + (st === 'fire' ? 5 : 0)) * s, t, B); }); ctx.restore();
  }

  // ---------------- the four corners of the world ----------------
  const LX = 1700, LY = 957;
  const TRI = { fire: [[0, 0], [-LX, -LY], [-LX, LY]], ice: [[0, 0], [LX, LY], [LX, -LY]], volt: [[0, 0], [LX, -LY], [-LX, -LY]], earth: [[0, 0], [-LX, LY], [LX, LY]] };
  /** a quarter of everything, from the middle of it */
  function quarter(ctx, k, t, B) {
    ctx.save(); path(ctx, TRI[k]); ctx.clip(); const C = B[k]; let g;
    if (k === 'fire') {
      g = ctx.createLinearGradient(0, -500, 0, 420); g.addColorStop(0, '#2a0d12'); g.addColorStop(0.55, C[0]); g.addColorStop(1, C[1]); ctx.fillStyle = g; ctx.fillRect(-LX, -LY, LX, LY * 2); for (const [x, y, w, h, s] of [[-840, 330, 430, 560, 0], [-430, 350, 250, 330, 1]]) { path(ctx, [[x - w, y], [x - w * 0.22, y - h], [x - w * 0.08, y - h + 26], [x + w * 0.1, y - h + 14], [x + w * 0.24, y - h], [x + w, y]]); inked(ctx, s ? '#43161a' : '#321016', B, 6); path(ctx, [[x - w * 0.1, y - h + 24], [x + w * 0.1, y - h + 14], [x + w * 0.05, y - h * 0.72], [x + w * 0.2, y - h * 0.5], [x + w * 0.06, y - h * 0.24], [x + w * 0.12, y], [x - w * 0.06, y], [x - w * 0.02, y - h * 0.3], [x + w * 0.07, y - h * 0.5], [x - w * 0.09, y - h * 0.74]]); ctx.fillStyle = C[1]; ctx.fill(); ctx.strokeStyle = C[2]; ctx.lineWidth = 5; ctx.stroke(); for (let i = 0; i < 3; i++) flame(ctx, x + (i - 1) * w * 0.13, y - h + 24, (i === 1 ? 150 : 100) * (s ? 0.7 : 1), t + i, B, i * 2 + s); }
      for (let i = 0; i < 26; i++) { const u = (t * 0.22 + hash(i)) % 1; ctx.fillStyle = C[2]; ctx.globalAlpha *= 1; ctx.beginPath(); ctx.arc(-1050 + hash(i + 9) * 950 + sin(t * 2 + i) * 20, 380 - u * 820, 3 + 4 * hash(i + 4), 0, TAU); ctx.fill(); } ctx.fillStyle = '#23090d'; ctx.fillRect(-LX, 338, LX, 700);
    } else if (k === 'ice') {
      g = ctx.createLinearGradient(0, -500, 0, 400); g.addColorStop(0, C[0]); g.addColorStop(0.6, C[1]); g.addColorStop(1, C[2]); ctx.fillStyle = g; ctx.fillRect(0, -LY, LX, LY * 2); for (let i = 0; i < 6; i++) { const x = 260 + i * 200, h = 300 + 260 * hash(i + 3), w = 170; path(ctx, [[x - w, 360], [x - w * 0.3, 360 - h * 0.7], [x, 360 - h], [x + w * 0.4, 360 - h * 0.55], [x + w, 360]]); inked(ctx, i % 2 ? '#8ccaf2' : '#b9e2fa', B, 6); path(ctx, [[x, 366 - h], [x + w * 0.38, 360 - h * 0.55], [x + w * 0.96, 358], [x + w * 0.1, 358]]); ctx.fillStyle = C[1]; ctx.globalAlpha *= 0.45; ctx.fill(); ctx.globalAlpha /= 0.45; path(ctx, [[x - w * 0.3, 360 - h * 0.7], [x, 360 - h], [x + w * 0.3, 360 - h * 0.68], [x + w * 0.08, 360 - h * 0.74], [x - w * 0.04, 360 - h * 0.6]]); inked(ctx, '#ffffff', B, 4); } ctx.fillStyle = '#f2fbff'; ctx.fillRect(0, 346, LX, 700); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 44; i++) { const u = (t * 0.3 + hash(i)) % 1; ctx.beginPath(); ctx.arc(120 + ((hash(i + 7) * 1100 + t * 90) % 1100), -440 + u * 820, 3 + 4 * hash(i + 2), 0, TAU); ctx.fill(); }
    } else if (k === 'volt') {
      g = ctx.createLinearGradient(0, -520, 0, 0); g.addColorStop(0, '#171426'); g.addColorStop(1, '#4a3f72'); ctx.fillStyle = g; ctx.fillRect(-LX, -LY, LX * 2, LY); const tk = floor(t * 3.2); for (let i = 0; i < 5; i++) { const x = -620 + i * 310 + 60 * hash(i), on = (tk + i * 2) % 5 < 2; if (on) bolt(ctx, zig(x, -390, x + 60 * (hash(i + tk) - 0.5), -390 + 330 * (0.6 + 0.4 * hash(i * 2)), 24, i + tk, 60), 7, B); } for (let r = 0; r < 2; r++) { const Q = []; for (let i = 0; i < 15; i++) Q.push([-1050 + i * 150 + sin(t * 0.7 + i + r * 2) * 16, -470 + r * 74 - 20 * hash(i), 82 + 34 * hash(i + r * 5)]); for (const q of Q) { ctx.beginPath(); ctx.arc(q[0], q[1], q[2] + 5, 0, TAU); ctx.fillStyle = B.line; ctx.fill(); } for (const q of Q) { ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, TAU); ctx.fillStyle = r ? '#6a5c9c' : '#393059'; ctx.fill(); } }
    } else {
      g = ctx.createLinearGradient(0, 0, 0, 500); g.addColorStop(0, '#cfe6a6'); g.addColorStop(1, C[1]); ctx.fillStyle = g; ctx.fillRect(-LX, 0, LX * 2, LY); for (const [y, col, a, w] of [[150, C[2], 34, 0.006], [230, C[1], 28, 0.008], [320, C[0], 22, 0.007]]) { const Q = [[-LX, LY]]; for (let x = -LX; x <= LX; x += 60) Q.push([x, y + sin(x * w + y) * a]); Q.push([LX, LY]); path(ctx, Q); inked(ctx, col, B, 6); } for (const [x, y, h] of [[-250, 250, 100], [-120, 262, 130], [120, 262, 130], [250, 250, 100]]) { path(ctx, [[x - 30, y + 8], [x - 25, y - h], [x + 4, y - h - 14], [x + 25, y - h + 4], [x + 31, y + 8]]); inked(ctx, B.rock[1], B, 5); path(ctx, [[x - 26, y - h], [x + 4, y - h - 14], [x + 25, y - h + 4], [x + 10, y - h + 16], [x - 6, y - h + 8]]); inked(ctx, B.moss, B, 4); }
    } ctx.restore();
  }
  /** all four of them, with where they meet at (cx, cy). d: { cx, cy, a, in: { fire, ice, volt, earth } (0 to 1), s: how big, rot } */
  class World {
    constructor(f, d, on) { this.kind = 'fx'; this.layer = d.layer || 'back'; this.raw = true; this.dead = false; this.f = f; this.d = d; this.on = on; this.t = 0; }
    update(dt) { this.t += dt; if (!this.on()) this.dead = true; }
    draw(ctx) {
      const d = this.d, B = pal(this.f); if (d.a <= 0.01 || d.s <= 0.002) return; ctx.save(); ctx.globalAlpha *= d.a; ctx.translate(d.cx, d.cy); ctx.rotate(d.rot || 0); ctx.scale(d.s, d.s); const OFF = { fire: [-1, 0], ice: [1, 0], volt: [0, -1], earth: [0, 1] };
      for (const k of ORDER) { const u = d.in[k]; if (u <= 0) continue; const q = E.out(min(1, u)), o = OFF[k]; ctx.save(); ctx.translate(o[0] * (1 - q) * 1500, o[1] * (1 - q) * 1000); quarter(ctx, k, this.t, B); path(ctx, TRI[k]); ctx.strokeStyle = B.line; ctx.lineWidth = 20; ctx.lineJoin = 'round'; ctx.stroke(); ctx.strokeStyle = B.paper; ctx.lineWidth = 9; ctx.stroke(); ctx.restore(); }
      if (d.gem) { diamond(ctx, 0, 0, d.gem + 12, B.paper, B.line, 7); } ctx.restore();
    }
  }

  // ---------------- how she stands ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    s1w: P(-0.12, 0, -0.9, 1.8, 0.9, 1.5, 0.45, -0.4, -0.4, -0.2), s1: P(0.36, -0.1, 1.6, 0.0, -0.7, 1.6, 0.8, -0.65, -0.65, -0.1), s2w: P(0.2, 0, 0.8, 1.6, -1.2, 1.7, 0.6, -0.5, -0.5, -0.2), s2: P(0.45, -0.15, -0.6, 1.5, 1.62, 0.0, 0.9, -0.8, -0.7, -0.1), s3w: P(-0.15, 0, 1.0, 1.4, -0.5, 1.4, 1.5, -2.2, -0.25, -0.15), s3: P(-0.62, 0.15, 0.5, 0.8, -1.1, 0.7, 1.78, 0.0, -0.1, -0.3), s4w: P(0.7, 0.1, 0.8, 0.8, -0.5, 1.0, 0.9, -1.4, -1.2, -0.7), s4: P(-0.75, -0.1, 0.9, 0.5, -1.4, 0.4, -0.1, -0.35, 2.65, -0.05),
    a1w: P(0.0, 0, 2.7, 0.4, -0.5, 1.4, 1.0, -1.5, -0.1, -1.2), a1: P(0.4, 0.1, 0.9, 0.0, -0.9, 1.1, 1.1, -1.3, -0.3, -1.3), a2: P(-0.7, 0.2, 0.4, 1.0, -1.0, 0.8, 1.9, 0.0, 0.3, -1.9), a3w: P(-0.4, 0, 1.2, 0.8, -1.1, 0.8, 0.3, -1.5, 2.8, -0.1), a3: P(0.5, 0.1, 0.9, 0.8, -1.3, 0.5, -0.4, -1.4, 0.8, 0.0),
    reach0: P(-0.2, 0.05, -1.3, 1.2, 0.8, 1.5, 0.3, -0.3, -0.5, -0.1), reach1: P(0.35, -0.1, 1.65, 0.0, -0.9, 0.9, 0.9, -0.75, -0.7, -0.1), haul: P(-0.45, 0.05, 0.9, 1.9, -0.8, 0.8, 0.75, -0.3, -0.5, -0.6), pound0: P(-0.3, -0.15, 0.8, 1.2, 2.95, 0.2, 0.6, -0.5, -0.45, -0.35), pound1: P(0.95, -0.35, -0.7, 0.8, 0.75, 0.0, 1.4, -1.75, -0.5, -1.1), wire0: P(0.6, 0.1, -0.9, 0.7, -1.1, 0.6, 1.2, -1.9, -0.5, -0.9), wire1: P(-0.95, 0.4, -0.5, 0.5, -0.9, 0.4, 1.72, 0.0, 0.6, -1.7),
    foot0: P(-0.35, -0.1, 1.3, 0.9, -1.0, 0.7, -0.05, -0.2, 2.1, -1.1), foot1: P(0.35, 0.15, 0.9, 0.7, -1.1, 0.6, 0.9, -1.5, 0.35, 0.0), drop: P(-0.1, 0.25, 2.3, 0.4, -2.3, -0.3, 1.0, -2.1, 0.1, 0.0), fuse0: P(0.1, 0.15, -0.8, 2.1, 0.9, 1.9, 0.45, -0.45, -0.45, -0.25), fuse1: P(0.28, -0.1, 1.5, 0.12, 1.75, -0.1, 0.85, -0.7, -0.65, -0.15), up1: P(-0.25, -0.35, 2.7, 0.1, 2.3, 0.3, 0.45, -0.25, -0.45, -0.2), ride: P(0.25, -0.1, 1.5, 0.5, -1.3, 0.5, 0.95, -1.1, -0.6, -0.8), hug: P(0.2, 0.2, 1.1, 1.3, 0.9, 1.5, 0.5, -0.5, -0.5, -0.2),
    look: P(0.05, 0.25, 1.5, 1.25, -0.25, 1.1, 0.2, -0.12, -0.25, -0.05), shake: P(0.05, 0.05, 2.0, 0.9, -0.4, 1.2, 0.25, -0.15, -0.3, -0.1), crush: P(0.0, 0.0, 1.55, 0.4, -0.3, 1.2, 0.25, -0.15, -0.3, -0.1), blow: P(0.25, 0.1, 1.2, 1.6, -0.5, 1.0, 0.3, -0.2, -0.35, -0.1), press: P(0.2, 0.05, 1.7, 0.02, -0.3, 1.0, 0.4, -0.3, -0.4, -0.1),
  };

  // ---------------- little pictures for the buttons ----------------
  const ICON = {
    fire(ctx, s) { ctx.beginPath(); ctx.moveTo(0.02 * s, -0.48 * s); ctx.quadraticCurveTo(0.44 * s, -0.08 * s, 0.32 * s, 0.22 * s); ctx.quadraticCurveTo(0.2 * s, 0.46 * s, 0, 0.44 * s); ctx.quadraticCurveTo(-0.34 * s, 0.42 * s, -0.32 * s, 0.1 * s); ctx.quadraticCurveTo(-0.28 * s, -0.08 * s, -0.16 * s, -0.16 * s); ctx.quadraticCurveTo(-0.1 * s, 0, -0.02 * s, 0); ctx.quadraticCurveTo(0.1 * s, -0.2 * s, 0.02 * s, -0.48 * s); ctx.fill(); },
    ice(ctx, s) { for (const [x, h, w, l] of [[-0.26, 0.46, 0.13, -0.08], [0.27, 0.5, 0.13, 0.08], [0, 0.88, 0.17, 0]]) { path(ctx, [[(x - w) * s, 0.42 * s], [(x - w * 0.7) * s, (0.42 - h * 0.55) * s], [(x + l) * s, (0.42 - h) * s], [(x + w * 0.7) * s, (0.42 - h * 0.5) * s], [(x + w) * s, 0.42 * s]]); ctx.fill(); } },
    volt(ctx, s) { path(ctx, [[-0.06, -0.48], [0.26, -0.48], [0.06, -0.1], [0.3, -0.1], [-0.2, 0.5], [-0.04, 0.08], [-0.28, 0.08]].map((q) => [q[0] * s, q[1] * s])); ctx.fill(); },
    earth(ctx, s) { path(ctx, [[-0.3, -0.44], [0.08, -0.44], [0.1, 0.04], [0.36, 0.14], [0.44, 0.3], [0.44, 0.42], [-0.34, 0.42], [-0.36, 0.2]].map((q) => [q[0] * s, q[1] * s])); ctx.fill(); },
    fuse(ctx, s) { ctx.lineWidth = 0.08 * s; ctx.lineJoin = 'round'; path(ctx, [[0, -0.42 * s], [0.42 * s, 0.32 * s], [-0.42 * s, 0.32 * s]]); ctx.stroke(); path(ctx, [[0, -0.42 * s], [0.05 * s, 0.1 * s], [0.42 * s, 0.32 * s]], true); ctx.stroke(); path(ctx, [[0.05 * s, 0.1 * s], [-0.42 * s, 0.32 * s]], true); ctx.stroke(); },
    ult(ctx, s) { for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate((i * PI) / 2); path(ctx, [[0, -0.07 * s], [0.38 * s, -0.45 * s], [-0.38 * s, -0.45 * s]]); ctx.fill(); ctx.restore(); } },
  };

  SL.TetraArt = { ORDER, FOUR, pal, path, inked, stroke, hash, Bit, diamond, tongue, flame, fist, zig, bolt, boot, lump, spike, crystal, peak, puffs, swish, chunks, motes, key, at3, FACES, solid, colOf, plait, head, ends, quarter, TRI, World, K, ICON };
})();
