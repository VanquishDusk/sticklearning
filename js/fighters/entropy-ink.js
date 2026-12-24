/* Stick Legends — what ENTROPY's moves look like when he's STRANGE ATTRACTOR (his skin).
   No furniture and no borrowed arms: ink, and three lines (pink, green, blue) that never stop going round. It's all drawing. What a
   move does, how far it reaches and how hard it lands is entropy-kit.js, and is the same for both of him. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, E = U.ease, TAU = Math.PI * 2, PI = Math.PI, INK = SL.INK || '#1c1b1f', BLK = '#0b0a10', SHELL = '#f7f4ee';
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, L = SL.EntropyLook, J0 = SL.Junk;
  const C3 = ['#ff3d9a', '#35ec7c', '#3a9dff'], RGB = ['255,61,154', '53,236,124', '58,157,255'], PALE = ['#ffc4e0', '#c6ffda', '#c4e2ff'];
  /** is this him, in that skin? */
  const on = (f) => !!(f && f.def && f.def.skin && f.def.style && !f.def.style.bodyless && (f.def.base || f.def).id === 'entropy');

  // ---------------- lines ----------------
  /** the path just made, in ink and then in colour */
  function two(ctx, c, w, o) { ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = w + (o === undefined ? 4 : o); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
  function curve(ctx, n, fn) { ctx.beginPath(); for (let i = 0; i <= n; i++) { const p = fn(i / n); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); } }
  function ring(ctx, x, y, rx, ry, rot, c, w, o) { if (rx < 0.5 || ry < 0.5) return; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); two(ctx, c, w, o); }
  function dot(ctx, x, y, r, c) { if (r <= 0.2) return; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = c; ctx.fill(); }
  /** three arms winding into the middle */
  function spiral(ctx, x, y, R, t, w, turn) { for (let a = 0; a < 3; a++) { curve(ctx, max(26, min(120, Math.round(R / 5))), (u) => { const q = -t * 4 + a * TAU / 3 + u * (turn || 4.6), r = u * R; return [x + cos(q) * r, y + sin(q) * r]; }); ctx.lineCap = 'round'; ctx.strokeStyle = C3[a]; ctx.lineWidth = w; ctx.stroke(); } }
  /** his head, more or less: a black ball in a cracked white shell with the spiral turning in it */
  function core(ctx, x, y, R, t, eyes) {
    if (R < 1) return; dot(ctx, x, y, R + max(1.5, R * 0.09), INK); dot(ctx, x, y, R, BLK); spiral(ctx, x, y, R * 0.7, t, R * 0.17);
    ctx.lineCap = 'butt'; let a = 0.35 + t * 0.6; [1.5, 0.95, 1.35, 0.8, 1.68].forEach((w, i) => { const o = max(0, sin(t * 3 + i * 2.4)) * R * 0.1, q = a + w / 2; ctx.beginPath(); ctx.arc(x + cos(q) * o, y + sin(q) * o, R * 0.88, a + 0.1, a + w - 0.1); ctx.strokeStyle = SHELL; ctx.lineWidth = R * 0.2; ctx.stroke(); a += w; });
    if (eyes) { dot(ctx, x + R * 0.32, y - R * 0.12, R * 0.22, '#ffffff'); dot(ctx, x - R * 0.2, y - R * 0.06, R * 0.16, '#ffffff'); }
  }
  /** the three lines, wound round each other from a to b. pin: how much they close up at each end */
  function braid(ctx, a, b, amp, turns, ph, w, u1) {
    const dx = b.x - a.x, dy = b.y - a.y, r = Math.hypot(dx, dy) || 1, nx = -dy / r, ny = dx / r, end = u1 === undefined ? 1 : u1, n = max(12, Math.round(turns * 14));
    for (let i = 0; i < 3; i++) { curve(ctx, n, (k) => { const u = k * end, q = amp * sin(u * PI) ** 0.4 * sin(u * turns * TAU + ph + i * TAU / 3); return [a.x + dx * u + nx * q, a.y + dy * u + ny * q]; }); two(ctx, C3[i], w, w * 0.9 + 1.5); }
  }
  /** the strange attractor itself (the Lorenz one), as a list of points about -1..1 */
  const LZ = (() => { let x = 1, y = 1, z = 20; const P = []; for (let i = 0; i < 3400; i++) { const dx = 10 * (y - x), dy = x * (28 - z) - y, dz = x * y - 8 / 3 * z; x += dx * 0.006; y += dy * 0.006; z += dz * 0.006; if (i > 200 && i % 2 === 0) P.push([x / 19, (25 - z) / 23]); } return P; })();
  function attractor(ctx, x, y, R, t, grow, w) {
    const n = Math.floor(330 * grow); if (n < 4) return; for (let i = 0; i < 3; i++) { const s = (Math.floor(t * 170) + i * 480) % (LZ.length - 340); ctx.beginPath(); for (let k = 0; k <= n; k++) { const p = LZ[s + k]; ctx.lineTo(x + p[0] * R, y + p[1] * R * 0.86); } two(ctx, C3[i], w, 3.4); const e = LZ[s + n]; dot(ctx, x + e[0] * R, y + e[1] * R * 0.86, w * 2, INK); dot(ctx, x + e[0] * R, y + e[1] * R * 0.86, w * 1.4, '#ffffff'); }
  }

  // ---------------- arms ----------------
  const NAMES = { flesh: 'FULL CIRCLE', claw: 'CLOSED CURVE', tentacle: 'IN THE LOOP', bone: 'COMES AROUND', chair: 'DEAD WEIGHT', scribble: 'NEVER REPEATS', pixel: 'FULL STOP', stalk: 'THREE WAVES', lamp: 'LOOK CLOSER' };
  /** a black arm with the three lines wound up it */
  function sleeve(ctx, a, b, c, w, t) {
    const at = (u) => { const v = 1 - u; return [v * v * a.x + 2 * v * u * (2 * b.x - (a.x + c.x) / 2) + u * u * c.x, v * v * a.y + 2 * v * u * (2 * b.y - (a.y + c.y) / 2) + u * u * c.y]; }, r = Math.hypot(c.x - a.x, c.y - a.y) || 1, nx = -(c.y - a.y) / r, ny = (c.x - a.x) / r;
    curve(ctx, 16, at); ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#6d6192'; ctx.lineWidth = w + 3; ctx.stroke(); ctx.strokeStyle = '#121018'; ctx.lineWidth = w; ctx.stroke();
    for (let i = 0; i < 3; i++) { curve(ctx, max(16, Math.round(r / 7)), (u) => { const p = at(u), q = w * 0.4 * sin(u * r / 17 - t * 12 + i * TAU / 3); return [p[0] + nx * q, p[1] + ny * q]; }); ctx.strokeStyle = C3[i]; ctx.lineWidth = max(1.4, w * 0.17); ctx.stroke(); }
  }
  /** (like EntropyLook.limb) kind: which arm. a, b, c: shoulder, elbow, hand. s: how big. */
  function arm(ctx, kind, a, b, c, s, f, t) {
    ctx.save(); const w = min(17, 5.4 * s), th = Math.atan2(c.y - b.y, c.x - b.x);
    if (kind === 'tentacle') { // three lines and a noose
      braid(ctx, a, c, 7 * s, max(1, Math.hypot(c.x - a.x, c.y - a.y) / 90), -t * 22, 2.4 * s); for (let i = 0; i < 3; i++) ring(ctx, c.x + cos(th) * 8 * s, c.y, (15 + 2.5 * sin(t * 9 + i * 2)) * s, 9 * s, th + 0.5 * sin(t * 7 + i * 2.1), C3[i], 2.2 * s); ctx.restore(); return;
    }
    sleeve(ctx, a, b, c, w, t); ctx.translate(c.x, c.y); ctx.rotate(th);
    if (kind === 'flesh') { for (const i of [2, 1, 0]) ring(ctx, (-3 - i * 6) * s, 0, (6 + i * 1.2) * s, (13 + i * 4.4) * s, 0.16 * sin(t * 14 + i * 2), C3[i], 2.3 * s); core(ctx, 3 * s, 0, 11 * s, t * 2); }
    else if (kind === 'claw') { const o = 0.18 + 0.5 * abs(sin(t * 13)); for (const [k, i] of [[1, 0], [-1, 2]]) { ctx.save(); ctx.rotate(k * o); ctx.beginPath(); ctx.moveTo(-3 * s, 0); ctx.bezierCurveTo(2 * s, k * 17 * s, 20 * s, k * 17 * s, 29 * s, -k * 1 * s); two(ctx, C3[i], 4.2 * s, 3); ctx.restore(); } ring(ctx, 0, 0, 5.4 * s, 5.4 * s, 0, C3[1], 2.6 * s); }
    else if (kind === 'stalk') { core(ctx, 5 * s, 0, 10.5 * s, t * 3); dot(ctx, 8 * s, 0, 4.4 * s, '#ffffff'); dot(ctx, 9.4 * s, 0, 2.1 * s, INK); }
    else if (kind === 'lamp') { for (let i = 0; i < 3; i++) ring(ctx, (4 + i * 4) * s, 0, (3 + i * 1.6) * s, (6 + i * 4) * s, 0, C3[i], 2.1 * s); }
    else if (kind === 'bone') eight(ctx, 6 * s, 0, 11 * s, t * 8, 2.6 * s);
    else if (kind === 'scribble') { dot(ctx, 3 * s, 0, 5 * s, INK); dot(ctx, 3 * s, 0, 3.8 * s, C3[Math.floor(t * 18) % 3]); }
    else { ring(ctx, 5 * s, 0, 7 * s, 7 * s, 0, C3[kind === 'pixel' ? 1 : 0], 2.8 * s); dot(ctx, 5 * s, 0, 3 * s, INK); }
    ctx.restore();
  }
  /** round, across, round the other way, across */
  function eight(ctx, x, y, R, rot, w) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); for (let i = 0; i < 3; i++) { const q = 1 - i * 0.22; curve(ctx, 36, (u) => { const a = u * TAU, d = 1 + sin(a) * sin(a); return [R * 1.5 * q * cos(a) / d, R * 1.7 * q * sin(a) * cos(a) / d]; }); two(ctx, C3[i], w, 3.2); } dot(ctx, 0, 0, w * 1.5, '#ffffff'); ctx.restore(); }

  // ---------------- things, in place of furniture ----------------
  const KIND = { piano: 'planet', duck: 'spring', sofa: 'hoop', fridge: 'cold', clock: 'spiral', cake: 'donut', tv: 'static', toilet: 'planet', chickenchair: 'eight', floorlamp: 'spring', fishbowl: 'bubble', legtable: 'hoop', bath: 'spiral', bookcase: 'eight', bed: 'hoop', wardrobe: 'static' };
  const SHAPES = {
    planet(ctx, R, t) { for (const h of [0, 1]) { if (h) core(ctx, 0, 0, R * 0.76, t); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0, R * (1.06 + i * 0.13), R * (0.24 + i * 0.07), 0.3 + i * 0.16 + 0.1 * sin(t * 3 + i), h ? 0 : PI, h ? PI : TAU); two(ctx, C3[i], R * 0.075); } } },
    spring(ctx, R, t) { const n = 7; for (let i = 0; i < n; i++) { const u = i / (n - 1), x = R * 0.24 * sin(u * PI + t * 6) * u; ring(ctx, x, R * (0.86 - u * 1.2), R * 0.56, R * 0.2, 0.12 * sin(t * 6 + u * 3), C3[i % 3], R * 0.12); } core(ctx, R * 0.05 * sin(t * 6), -R * 0.62, R * 0.4, t, true); },
    hoop(ctx, R, t) { ctx.rotate(t * 9); for (let i = 0; i < 3; i++) ring(ctx, 0, 0, R * (0.96 - i * 0.17), R * (0.96 - i * 0.17), 0, C3[i], R * 0.12); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ctx.beginPath(); ctx.moveTo(cos(a) * R * 0.5, sin(a) * R * 0.5); ctx.quadraticCurveTo(cos(a + 0.7) * R * 0.3, sin(a + 0.7) * R * 0.3, 0, 0); two(ctx, SHELL, R * 0.07); } dot(ctx, 0, 0, R * 0.16, INK); dot(ctx, 0, 0, R * 0.09, '#ffffff'); },
    cold(ctx, R, t) { dot(ctx, 0, 0, R * 0.5, BLK); for (let i = 0; i < 3; i++) { curve(ctx, 48, (u) => { const a = u * TAU, r = R * (0.62 + 0.34 * cos(a * 3)); return [cos(a * 2 + t) * r, sin(a * 2 + t) * r]; }); two(ctx, ['#3a9dff', '#9fd4ff', '#ffffff'][i], R * [0.24, 0.14, 0.05][i], i ? 0 : 5); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cos(a) * R * 0.34, sin(a) * R * 0.34); two(ctx, '#dff1ff', R * 0.06); } },
    spiral(ctx, R, t) { dot(ctx, 0, 0, R * 1.02, INK); dot(ctx, 0, 0, R * 0.95, SHELL); dot(ctx, 0, 0, R * 0.82, BLK); spiral(ctx, 0, 0, R * 0.76, t * 1.6, R * 0.13, 7); for (const [q, l] of [[t * 9, 0.7], [t * 1.3, 0.46]]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cos(q) * R * l, sin(q) * R * l); two(ctx, '#ffffff', R * 0.08); } },
    donut(ctx, R) { ctx.beginPath(); ctx.ellipse(0, 0, R * 0.66, R * 0.6, 0, 0, TAU); two(ctx, '#e8b06a', R * 0.6, 6); curve(ctx, 40, (u) => { const a = u * TAU, r = R * (0.66 + 0.05 * sin(a * 7)); return [cos(a) * r, sin(a) * r * 0.92 - R * 0.04]; }); ctx.strokeStyle = C3[0]; ctx.lineWidth = R * 0.42; ctx.stroke(); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = R * (0.56 + 0.2 * ((i * 7) % 5) / 5), x = cos(a) * r, y = sin(a) * r * 0.92 - R * 0.04; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + cos(i) * R * 0.1, y + sin(i) * R * 0.1); ctx.strokeStyle = [C3[1], C3[2], '#ffffff'][i % 3]; ctx.lineWidth = R * 0.06; ctx.stroke(); } },
    static(ctx, R, t) { dot(ctx, 0, 0, R * 0.62, BLK); const k = Math.floor(t * 22); for (let i = 0; i < 3; i++) { curve(ctx, 26, (u) => { const a = u * TAU, r = R * (0.62 + i * 0.14 + (u === 0 || u === 1 ? 0 : 0.26 * (L.rnd(Math.round(u * 26) + i * 40, k) - 0.5))); return [cos(a) * r, sin(a) * r]; }); two(ctx, C3[i], R * 0.08); } spiral(ctx, 0, 0, R * 0.44, -t * 3, R * 0.08); },
    eight(ctx, R, t) { eight(ctx, 0, 0, R * 0.66, 0.5 * sin(t * 4), R * 0.1); },
    bubble(ctx, R, t) { dot(ctx, 0, 0, R * 0.9, BLK); for (let i = 0; i < 3; i++) { const q = R * (0.88 - i * 0.27); ring(ctx, R * 0.05 * sin(t * 5 + i), 0, q, q, 0, C3[(i + 1) % 3], R * 0.1); } dot(ctx, 0, 0, R * 0.14, '#ffffff'); },
  };
  const junk = {
    size: (k) => J0.size(k),
    draw(ctx, k, x, y, rot, s, t) { const [w, h] = J0.size(k), kd = KIND[k] || 'planet', R = (w + h) / 4 * s * (kd === 'hoop' || kd === 'planet' ? 0.96 : 1.02); if (R < 1) return; ctx.save(); ctx.translate(x, y - R); ctx.rotate(rot || 0); SHAPES[kd](ctx, R, t || 0); ctx.restore(); },
  };
  /** broken: bits of ring, still trying to go round */
  function shards(x, y, R, vx) {
    const S = []; for (let i = 0; i < 9; i++) S.push({ x: 0, y: 0, vx: (vx || 0) * 0.4 + U.rand(-420, 420), vy: -U.rand(220, 720), r: U.rand(0, TAU), vr: U.rand(-14, 14), R: R * U.rand(0.35, 0.8), a: U.rand(0.7, 1.9), c: C3[i % 3] });
    return { step(dt) { for (const q of S) { q.vy += 1900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; } }, paint(ctx, a) { ctx.globalAlpha = a; for (const q of S) { ctx.save(); ctx.translate(x + q.x, y - R + q.y); ctx.rotate(q.r); ctx.beginPath(); ctx.arc(0, 0, q.R, 0, q.a); two(ctx, q.c, max(3, R * 0.11)); ctx.restore(); } ctx.globalAlpha = 1; } };
  }

  // ---------------- holes ----------------
  function mouth(x, y, rx, ry, t, seed) { const A = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, q = 1 + 0.035 * sin(a * 3 + t * 5 + seed); A.push([x + cos(a) * rx * q, y + sin(a) * ry * q]); } return A; }
  function rim(ctx, A, w, t) {
    let x = 0, y = 0; for (const p of A) { x += p[0] / A.length; y += p[1] / A.length; } ctx.save(); ctx.lineJoin = 'round'; ctx.beginPath(); A.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = w * 3.2; ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); A.forEach((p, j) => { const a = j / A.length * TAU, dx = p[0] - x, dy = p[1] - y, r = Math.hypot(dx, dy) || 1, q = w * 1.25 * sin(a * 5 - t * 8 + i * TAU / 3); ctx.lineTo(p[0] + dx / r * q, p[1] + dy / r * q); }); ctx.closePath(); ctx.strokeStyle = C3[i]; ctx.lineWidth = w; ctx.stroke(); } ctx.restore();
  }
  /** what's between here and there: the lines going down the middle of it */
  function inside(ctx, x, y, rx, ry, t) { ctx.fillStyle = 'rgba(11,10,16,0.8)'; ctx.fillRect(x - rx * 1.4, y - ry * 1.4, rx * 2.8, ry * 2.8); ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.globalAlpha *= 0.9; spiral(ctx, 0, 0, rx * 1.15, t, 3, 6.5); ctx.restore(); }

  // ---------------- the die, and what it says ----------------
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function die(ctx, x, y, s, rot, face, glow) {
    const t = performance.now() / 1000; ctx.save(); ctx.translate(x, y); if (glow) for (let i = 0; i < 3; i++) ring(ctx, 0, 0, s * 2.1, s * 0.62, i * PI / 3 + t * 1.5, C3[i], max(1.4, s * 0.1), 2.5); ctx.rotate(rot); ctx.lineJoin = 'round'; ctx.strokeStyle = SHELL; ctx.lineWidth = max(2, s * 0.13);
    ctx.fillStyle = '#2a2436'; ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(-s * 0.65, -s * 1.35); ctx.lineTo(s * 1.35, -s * 1.35); ctx.lineTo(s * 1.35, s * 0.65); ctx.lineTo(s, s); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = BLK; ctx.beginPath(); ctx.roundRect(-s, -s, 2 * s, 2 * s, s * 0.25); ctx.fill(); ctx.stroke();
    if (face) PIPS[face].forEach(([px, py], i) => ring(ctx, px * s * 0.5, py * s * 0.5, s * (face === 1 ? 0.3 : 0.15), s * (face === 1 ? 0.3 : 0.15), 0, C3[i % 3], s * 0.12, 0)); else spiral(ctx, 0, 0, s * 0.75, t * 2, s * 0.16); ctx.restore();
  }
  const RULE = { moon: { col: C3[2] }, twice: { col: C3[0] }, wrong: { col: C3[1] }, lava: { name: 'THE FLOOR IS INK', col: C3[0] }, rain: { name: 'RAINING RINGS', col: C3[2] }, any: { col: C3[1] } };
  /** the floor, gone */
  function sea(ctx, v, t, a) {
    ctx.save(); ctx.globalAlpha = a; const x0 = Math.floor(v.x0 / 24) * 24, wave = (x, i) => -6 + 7 * sin(x * 0.019 + t * 3 + i * 1.3) + 4 * sin(x * 0.047 - t * 5 + i * 2.1); ctx.beginPath(); ctx.moveTo(x0, 90); for (let x = x0; x <= v.x1 + 24; x += 24) ctx.lineTo(x, wave(x, 0)); ctx.lineTo(v.x1 + 24, 90); ctx.closePath(); ctx.fillStyle = BLK; ctx.fill();
    for (let i = 2; i >= 0; i--) { ctx.beginPath(); for (let x = x0; x <= v.x1 + 24; x += 24) ctx.lineTo(x, wave(x, i) + i * 5); two(ctx, C3[i], 4.5, 4); }
    for (let i = 0; i < 8; i++) { const x = v.x0 + ((i * 187 + 60) % max(1, v.x1 - v.x0)), u = (t * 0.55 + i * 0.37) % 1, r = 24 * sin(u * PI); ctx.beginPath(); ctx.arc(x, 8, max(0.1, r), PI, TAU); two(ctx, C3[i % 3], 4); } ctx.restore();
  }

  // ---------------- ordinary blows: a loop comes off each one ----------------
  /** i: which of the four (4: the one in the air). u: 0..1. D: which way */
  function blow(ctx, i, x, y, u, D, head) {
    const o = E.out2(min(1, u * 1.5)), a = 1 - E.in(max(0, (u - 0.45) / 0.55)), w = 6.5 * a + 0.6; ctx.save(); ctx.globalAlpha = min(1, a * 1.4); ctx.translate(x, y); ctx.scale(D, 1);
    if (i === 0) { ring(ctx, 40 + 72 * o, -4, 10 + 13 * o, 16 + 30 * o, 0, C3[0], w); ring(ctx, 26 + 44 * o, -4, 7 + 7 * o, 10 + 16 * o, 0, C3[2], w * 0.7); }
    else if (i === 1) { ring(ctx, 36 + 58 * o, -6, 26 + 12 * o, 12 + 18 * o, 0.5, C3[1], w); ring(ctx, 56 + 66 * o, -2, 26 + 12 * o, 12 + 18 * o, -0.5, C3[2], w); }
    else if (i === 2) for (let k = 0; k < 3; k++) { const R = (32 + k * 15) * o; ring(ctx, head * D + R, (k - 1) * 10 * o, R, R * 0.66, (k - 1) * 0.42, C3[k], w); }
    else if (i === 3) for (let k = 0; k < 3; k++) { const R = 60 + k * 17, q = -2.6 + 4.4 * o + k * 0.35, len = 2.5 * (1 - u * 0.5); ctx.beginPath(); ctx.ellipse(12, 6, R, R * 0.72, -0.2, q - len, q); two(ctx, C3[k], w * 1.1); }
    else for (let k = 0; k < 3; k++) { const R = 50 + k * 15; ctx.beginPath(); ctx.arc(6, 8, R, -1.3 + 1.6 * o - 1.4 * (1 - u), -1.3 + 2.6 * o); two(ctx, C3[k], w); }
    ctx.restore();
  }

  /** his guard: three rings turning in front of him, closing up when they're hit. k: how far up (0..1), hit: 1 when it has just been struck */
  function guard(c, k, hit, t) { if (k < 0.05) return; c.save(); c.translate(58, -72); for (let i = 0; i < 3; i++) ring(c, 0, 0, (20 + i * 9 - 7 * hit) * k, (34 + i * 13 + 8 * hit) * k, 0.22 * sin(t * 3 + i * 2.1), C3[i], 5 + 3 * hit); core(c, 0, 0, (13 + 4 * hit) * k, t * (1 + 2 * hit)); c.restore(); }

  // ---------------- the places they fall through ----------------
  const W = 1280, H = 720, back = (ctx, c) => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };
  /** paint: the place. over: in front of whoever is falling. (Where they are and when it hurts comes from the other list: entropy-kit.js) */
  const WORLDS = [
    { // a graph of him: three lines being drawn, and where they meet
      sfx: ['slice', 'thunk'],
      paint(ctx, t, u, f, p) {
        back(ctx, '#121018'); ctx.fillStyle = '#3a3350'; for (let y = 20; y < H; y += 40) for (let x = 20; x < W; x += 40) ctx.fillRect(x - 2, y - 2, 4, 4); ctx.strokeStyle = '#4d4468'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 400); ctx.lineTo(W, 400); ctx.moveTo(640, 0); ctx.lineTo(640, H); ctx.stroke();
        const g = min(1, u / 0.56), k = E.in2(g); for (let i = 0; i < 3; i++) { curve(ctx, 150, (v) => { const q = v * g, a = q * 15 + i * TAU / 3 - t * 0.6, r = 620 * (1 - q) * (0.78 + 0.22 * cos(a * 2.5)); return [U.lerp(640, p[0], q) + cos(a) * r, U.lerp(400, p[1], q) + sin(a) * r * 0.8]; }); two(ctx, C3[i], 9, 9); }
        if (u > 0.56) for (let i = 0; i < 3; i++) { const v = E.out2(min(1, (u - 0.56) / 0.25)); ring(ctx, p[0], p[1], 60 + (180 + i * 110) * v, 50 + (150 + i * 90) * v, 0.3 * i, C3[i], 14 * (1.1 - v)); } ctx.globalAlpha = 0.25 * (1 - k); dot(ctx, p[0], p[1], 90, '#ffffff'); ctx.globalAlpha = 1;
      },
    },
    { // a loop, closing
      sfx: ['reel', 'snap'],
      paint(ctx, t, u, f, p) { back(ctx, BLK); for (let i = 17; i >= 0; i--) { const v = ((i / 18 + t * 0.55) % 1), R = 30 + 900 * v * v; ctx.globalAlpha = 0.25 + 0.5 * v; ctx.beginPath(); ctx.ellipse(U.lerp(760, 640, v), 360, R, R * 0.7, 0.25 * sin(t + v * 4), 0, TAU); ctx.strokeStyle = C3[i % 3]; ctx.lineWidth = 2 + 11 * v; ctx.stroke(); } ctx.globalAlpha = 1; },
      over(ctx, t, u, p) {
        const k = u < 0.62 ? E.in2(u / 0.62) : 1, R = U.lerp(860, 92, k) * (u > 0.62 ? 1 + 0.08 * sin((u - 0.62) * 90) * (1 - (u - 0.62) / 0.38) : 1); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(t * 1.6);
        for (let i = 0; i < 14; i++) { ctx.save(); ctx.rotate(i / 14 * TAU); ctx.beginPath(); ctx.moveTo(R + 16, -R * 0.12 - 9); ctx.lineTo(R + 16, R * 0.12 + 9); ctx.lineTo(R - 26 - R * 0.17, 0); ctx.closePath(); ctx.fillStyle = SHELL; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
        for (let i = 0; i < 3; i++) { curve(ctx, 60, (v) => { const a = v * TAU, r = R + 22 + 15 * sin(a * 7 + i * TAU / 3); return [cos(a) * r, sin(a) * r]; }); two(ctx, C3[i], 13, 9); } ctx.restore();
      },
    },
    { // what time it is: always
      sfx: ['tick', 'gong'],
      paint(ctx, t, u) {
        back(ctx, '#1b1726'); spiral(ctx, 640, 360, 900, t * 0.5, 40, 9); dot(ctx, 640, 360, 356, INK); dot(ctx, 640, 360, 342, SHELL); dot(ctx, 640, 360, 312, BLK); spiral(ctx, 640, 360, 220, -t, 15, 8); ctx.fillStyle = SHELL; ctx.font = '900 74px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - PI / 2; ctx.fillText('\u221e', 640 + cos(a) * 262, 360 + sin(a) * 262); } ctx.textBaseline = 'alphabetic';
        const a1 = -0.44, hand = (a, l, c, w) => { ctx.save(); ctx.translate(640, 360); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(l - 60, 0); two(ctx, c, w, 12); ring(ctx, l - 26, 0, 38, 30, 0, c, w, 12); ctx.restore(); }; hand(t * -5, 190, C3[2], 15); hand(u < 0.6 ? a1 - TAU * (1 - E.in(u / 0.6)) * 1.1 : a1 + (u - 0.6) * 5, 300, C3[0], 20); core(ctx, 640, 360, 34, t * 2);
      },
    },
    { // three bodies, and one more
      sfx: ['boing', 'gong'],
      paint(ctx, t, u, f, p) {
        back(ctx, '#0f0d16'); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 46; i++) ctx.fillRect((i * 211) % W, (i * 97) % H, 3 + i % 3, 3 + i % 3); ctx.globalAlpha = 0.5; attractor(ctx, 640, 370, 560, t * 0.6, 1, 4); ctx.globalAlpha = 1;
        [[330, 200, 88, 0.24], [950, 170, 88, 0.46], [640, 540, 78, 0.68]].forEach(([x, y, r, at], i) => { const h = max(0, 1 - abs(u - at) * 9), R = r * (1 + 0.24 * h); for (let k = 0; k < 2; k++) ring(ctx, x, y, R * (1.5 + k * 0.4 + h * 0.5), R * (0.5 + k * 0.16 + h * 0.4), t * 1.4 + i * 2 + k, C3[(i + k) % 3], 9, 7); core(ctx, x, y, R, t * (1 + i * 0.4), true); if (h > 0.2) { ctx.globalAlpha = h * 0.6; dot(ctx, x, y, R, C3[i]); ctx.globalAlpha = 1; } });
      },
    },
    { sfx: ['screech', 'chomp'] },
  ];
  SL.EntropyInk = { on, C3, RGB, PALE, BLK, SHELL, NAMES, RULE, WORLDS, two, ring, dot, spiral, core, braid, attractor, arm, eight, junk, shards, mouth, rim, inside, die, sea, blow, guard, curve };
})();
