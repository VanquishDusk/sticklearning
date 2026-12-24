/* =====================================================================
   CRYONYX's ice: how every piece of it is cut, lit and broken. Flat
   facets, lit from the top left, with a dark blue edge. Anything big can
   really be cut: draw a line through it and it comes apart along the line.
   The kit itself is in cryonyx.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, E = U.ease, { sin, cos, min, max, abs, PI, hypot, atan2, floor, sqrt } = Math, TAU = PI * 2;
  /** his colours (a skin brings its own: def.CR) */
  const ICE = { line: '#123a63', deep: '#2f7fc4', mid: '#6db8ec', light: '#b6def8', pale: '#e6f5ff', white: '#ffffff', rgb: '86,170,235', glow: '190,232,255', ink: '#0d2440', sky: ['#7fa9cc', '#bcd9ee', '#f1f8fd'], far: ['#a9c9e2', '#8fb6d6'], floor: ['#dcecf8', '#8db8d9'] };
  const pal = (f) => (f && f.def && f.def.CR) || ICE;
  const hash = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - floor(v); };

  // ---------------- polygons ----------------
  const path = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
  const mid = (pts) => { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; };
  /** the half of a shape on one side of a line through (cx, cy) with normal (nx, ny) */
  function half(poly, cx, cy, nx, ny, s) {
    const out = [];
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = ((a[0] - cx) * nx + (a[1] - cy) * ny) * s, db = ((b[0] - cx) * nx + (b[1] - cy) * ny) * s; if (da >= 0) out.push(a); if ((da >= 0) !== (db >= 0)) { const u = da / (da - db); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } }
    return out;
  }
  const area = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return abs(s) / 2; };
  /** cut a shape along every line in cuts ({x, y, a}): what's left is the pieces */
  function pieces(poly, cuts, least) {
    let L = [poly];
    for (const c of cuts) { const nx = -sin(c.a), ny = cos(c.a), N = []; for (const p of L) { const A = half(p, c.x, c.y, nx, ny, 1), B = half(p, c.x, c.y, nx, ny, -1); if (A.length > 2 && B.length > 2 && area(A) > (least || 40) && area(B) > (least || 40)) N.push(A, B); else N.push(p); } L = N; }
    return L;
  }
  const shade = (B, k) => (k < 0.16 ? B.deep : k < 0.42 ? B.mid : k < 0.72 ? B.light : B.pale);
  /** (a skin can have flowers in its ice: B.bloom) one of them, face on */
  function bloom(ctx, x, y, r, B, seed) {
    if (r < 2) return; const F = B.bloom, q = floor(hash(seed) * F.length) % F.length, c = F[q], a0 = hash(seed + 3) * TAU; ctx.lineJoin = 'round'; for (const [w, col] of [[max(1.4, r * 0.2), B.line], [0, c[0]]]) { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = a0 + (i * TAU) / 5, px = x + cos(a) * r * 0.56, py = y + sin(a) * r * 0.56; ctx.moveTo(px + r * 0.46, py); ctx.arc(px, py, r * 0.46, 0, TAU); } if (w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); } else { ctx.fillStyle = col; ctx.fill(); } }
    ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, TAU); ctx.fill(); if (r > 6) { ctx.strokeStyle = c[1]; ctx.lineWidth = r * 0.09; ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = a0 + ((i + 0.5) * TAU) / 5; ctx.moveTo(x, y); ctx.lineTo(x + cos(a) * r * 0.55, y + sin(a) * r * 0.55); } ctx.stroke(); }
  }
  /** a lump of cut ice: every side its own facet, lit from the top left, round a flat face. a: how solid it is */
  function gem(ctx, pts, B, o) {
    o = o || {}; const c = o.c || mid(pts), q = o.q === undefined ? 0.5 : o.q, n = pts.length, al = ctx.globalAlpha, a = o.a === undefined ? 1 : o.a, inn = pts.map((p) => [c[0] + (p[0] - c[0]) * q, c[1] + (p[1] - c[1]) * q]);
    ctx.globalAlpha = al * a; for (let i = 0; i < n; i++) { const p = pts[i], r = pts[(i + 1) % n], ex = r[0] - p[0], ey = r[1] - p[1], l = hypot(ex, ey) || 1, mx = (p[0] + r[0]) / 2 - c[0], my = (p[1] + r[1]) / 2 - c[1]; let nx = ey / l, ny = -ex / l; if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; } const k = 0.42 + 0.5 * (-0.55 * nx - 0.83 * ny) + (hash(i + (o.seed || 0)) - 0.5) * 0.16; ctx.fillStyle = shade(B, k); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(r[0], r[1]); ctx.lineTo(inn[(i + 1) % n][0], inn[(i + 1) % n][1]); ctx.lineTo(inn[i][0], inn[i][1]); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = B.light; path(ctx, inn); ctx.fill(); ctx.globalAlpha = al; if (B.bloom) { const R = sqrt(area(pts)), n2 = o.a < 0.9 ? (R > 40 ? 5 : 1) : R > 110 ? 9 : R > 60 ? 4 : R > 20 ? 1 : 0; for (let i = 0; i < n2; i++) { const h = (o.seed || 0) * 7 + i * 3 + 1, p = pts[floor(hash(h) * n) % n], thin = o.a < 0.9, p2 = pts[(1 + i * 2) % n], u = n2 === 1 ? 0.1 : thin ? 0.72 : 0.3 + 0.42 * hash(h + 1), g = thin ? p2 : p; bloom(ctx, c[0] + (g[0] - c[0]) * u, c[1] + (g[1] - c[1]) * u, thin ? 9 + 5 * hash(h + 2) : min(R * 0.24, 17 + 14 * hash(h + 2)) * (n2 > 5 ? 1.25 : 1), B, h); } } if (o.line !== 0) { ctx.strokeStyle = B.line; ctx.lineWidth = o.line || 2; ctx.lineJoin = 'round'; path(ctx, pts); ctx.stroke(); }
  }
  /** a crystal standing up out of the floor: three faces and a point */
  function spike(ctx, x, y, w, h, lean, B, lw) {
    if (h < 2) return; const tx = x + lean, ty = y - h, sx = x + lean * 0.62, sy = y - h * 0.72, w2 = w * 0.4; ctx.lineJoin = 'round';
    ctx.fillStyle = B.pale; path(ctx, [[x - w / 2, y], [sx - w2, sy], [tx, ty], [sx - w * 0.08, sy + h * 0.06], [x - w * 0.1, y]]); ctx.fill();
    ctx.fillStyle = B.light; path(ctx, [[x - w * 0.1, y], [sx - w * 0.08, sy + h * 0.06], [tx, ty], [sx + w * 0.2, sy + h * 0.03], [x + w * 0.24, y]]); ctx.fill();
    ctx.fillStyle = B.mid; path(ctx, [[x + w * 0.24, y], [sx + w * 0.2, sy + h * 0.03], [tx, ty], [sx + w2, sy], [x + w / 2, y]]); ctx.fill();
    ctx.strokeStyle = B.line; ctx.lineWidth = lw || 2.2; path(ctx, [[x - w / 2, y], [sx - w2, sy], [tx, ty], [sx + w2, sy], [x + w / 2, y]]); ctx.stroke();
    ctx.strokeStyle = B.white; ctx.lineWidth = max(1.2, w * 0.05); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - w * 0.32 + lean * 0.1, y - h * 0.14); ctx.lineTo(sx - w * 0.26, sy + h * 0.1); ctx.stroke(); if (B.bloom && w > 15) bloom(ctx, x + lean * 0.3, y - h * 0.36, w * 0.3, B, floor(x));
  }
  /** a six-armed snowflake with n arms grown */
  function flake(ctx, x, y, r, n, B, rot, o) {
    o = o || {}; ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const on = i < n, k = on ? (o.pop && i === n - 1 ? o.pop : 1) : 0.42; ctx.save(); ctx.rotate(-PI / 2 + (i * TAU) / 6); for (const [c, w] of on ? [[B.line, r * 0.32], [o.hot || B.white, r * 0.13]] : [[o.off || 'rgba(18,58,99,0.35)', r * 0.13]]) { ctx.strokeStyle = c; ctx.lineWidth = max(1.2, w); ctx.beginPath(); ctx.moveTo(r * 0.1, 0); ctx.lineTo(r * k, 0); if (on) for (const [u, l] of [[0.46, 0.3], [0.72, 0.22]]) for (const s of [-1, 1]) { ctx.moveTo(r * u, 0); ctx.lineTo(r * (u + l * 0.62), s * r * l * 0.78); } ctx.stroke(); } ctx.restore(); }
    ctx.restore();
  }
  /** ice on somebody, a bit at a time: feet, knees, hands, chest */
  const ON = ['fB', 'fF', 'kB', 'hB', 'kF', 'hF'];
  function crust(ctx, J, n, B, pop) {
    const s = J.s; for (let i = 0; i < min(6, n); i++) { const j = J[ON[i]], R = [11, 12, 11, 9, 12, 10][i] * s * (i === n - 1 ? 1 + 0.5 * (pop || 0) : 1), pts = []; for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + hash(i * 3 + 1), r = R * (0.72 + 0.5 * hash(i * 7 + k)); pts.push([j.x + cos(a) * r, j.y + sin(a) * r * 0.95]); } gem(ctx, pts, B, { q: 0.4, line: 1.7, a: 0.92, seed: i * 5 }); }
  }

  // ---------------- the sword ----------------
  /** the blade: a long thin curve, pale, with a blue temper line. hot: rime on it */
  function katana(ctx, pup, J, alpha) {
    const a = pup.bladeA * alpha, B = pup.def.CR || ICE; if (a <= 0.02) return; const s = J.s, h = J.hF, t = J.tip, L0 = hypot(t.x - h.x, t.y - h.y) || 1, an = atan2(t.y - h.y, t.x - h.x), f = J.facing, L = L0 + 6 * s;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(h.x, h.y); ctx.rotate(an); ctx.scale(1, f); ctx.lineJoin = ctx.lineCap = 'round';
    // hilt, wrapped, and the guard
    ctx.strokeStyle = B.ink; ctx.lineWidth = 4.6 * s; ctx.beginPath(); ctx.moveTo(-11 * s, 1.5 * s); ctx.lineTo(3 * s, 0); ctx.stroke(); ctx.strokeStyle = B.mid; ctx.lineWidth = 1.3 * s; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo((-9 + i * 4) * s, -1.2 * s); ctx.lineTo((-7 + i * 4) * s, 2.6 * s); } ctx.stroke();
    // (the edge is on the outside of the curve)
    const c = -5.5 * s, w = 2.5 * s; ctx.beginPath(); ctx.moveTo(4 * s, -w); ctx.quadraticCurveTo(L * 0.55, -w + c * 0.2, L, c); ctx.quadraticCurveTo(L * 0.6, w * 1.5 + c * 0.1, 4 * s, w); ctx.closePath(); ctx.fillStyle = B.pale; ctx.fill(); ctx.strokeStyle = B.ink; ctx.lineWidth = 1.7 * s; ctx.stroke();
    ctx.strokeStyle = B.deep; ctx.lineWidth = 1.1 * s; ctx.beginPath(); ctx.moveTo(6 * s, w * 0.35); for (let i = 1; i <= 7; i++) { const u = i / 7.6; ctx.lineTo(U.lerp(6 * s, L, u), w * 0.35 + c * u * u + (i % 2 ? 0.9 : -0.5) * s); } ctx.stroke();
    ctx.fillStyle = B.ink; ctx.beginPath(); ctx.ellipse(4 * s, 0, 1.9 * s, 5.4 * s, 0, 0, TAU); ctx.fill();
    const X = pup.fx.rime || 0; if (X > 0.05) { ctx.fillStyle = B.white; ctx.strokeStyle = B.deep; ctx.lineWidth = 1.1 * s; for (let i = 0; i < 6; i++) { const u = 0.2 + i * 0.13, x = L * u, y = c * u * u, q = X * (4 + 3 * hash(i)) * s * (i % 2 ? 1 : -1); ctx.beginPath(); ctx.moveTo(x - 3 * s, y); ctx.lineTo(x + 2 * s, y + q); ctx.lineTo(x + 4 * s, y); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
    ctx.restore();
  }
  /** what it lives in. With the sword away, the hilt's there too */
  function saya(ctx, pup, J, alpha) {
    const s = J.s, f = J.facing, B = pup.def.CR || ICE, h = J.hip, tx = J.neck.x - h.x, ty = J.neck.y - h.y, lean = atan2(tx * f, -ty), a = pup.alpha !== undefined ? alpha : 1; ctx.save(); ctx.globalAlpha = a; ctx.translate(h.x, h.y - 3 * s); ctx.scale(f, 1); ctx.rotate(lean * 0.55 + (pup.fx.saya || 0)); ctx.rotate(PI - 0.5); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = B.ink; ctx.lineWidth = 6.6 * s; ctx.beginPath(); ctx.moveTo(-9 * s, 0); ctx.quadraticCurveTo(22 * s, -1 * s, 45 * s, 7 * s); ctx.stroke(); ctx.strokeStyle = B.saya || B.deep; ctx.lineWidth = 3.2 * s; ctx.stroke(); ctx.strokeStyle = B.pale; ctx.lineWidth = 3.4 * s; ctx.beginPath(); ctx.moveTo(-9 * s, 0); ctx.lineTo(-7 * s, 0); ctx.moveTo(40 * s, 5.2 * s); ctx.lineTo(45 * s, 7 * s); ctx.stroke();
    ctx.strokeStyle = B.white; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.moveTo(1 * s, -4 * s); ctx.lineTo(3 * s, 4 * s); ctx.moveTo(4 * s, -4 * s); ctx.lineTo(6 * s, 4 * s); ctx.stroke();
    const k = 1 - U.clamp(pup.bladeA, 0, 1); if (k > 0.05) { ctx.globalAlpha = a * k; ctx.fillStyle = B.ink; ctx.beginPath(); ctx.ellipse(-11 * s, 0, 2 * s, 5.6 * s, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = B.ink; ctx.lineWidth = 4.8 * s; ctx.beginPath(); ctx.moveTo(-12 * s, 0); ctx.lineTo(-26 * s, -1.5 * s); ctx.stroke(); ctx.strokeStyle = B.mid; ctx.lineWidth = 1.3 * s; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo((-15 - i * 4) * s, -2.4 * s); ctx.lineTo((-17 - i * 4) * s, 1.6 * s); } ctx.stroke(); }
    ctx.restore();
  }
  const DECOR = { back: saya, weapon: katana };

  // ---------------- pieces on the stage ----------------
  /** something that lives a while. o: { life, layer, draw(ctx, t, k, m), step(dt, m), top(ctx, m) } */
  class Bit {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; this.life = 0.3; const d = o.draw; delete o.draw; if (o.top) { this.top = o.top; delete o.top; } Object.assign(this, o); this.dr = d; }
    update(dt, m) { this.t += dt; if (this.step) this.step(dt, m || this.f.m); if (this.t >= this.life) this.dead = true; }
    draw(ctx, m) { if (this.dr) this.dr(ctx, this.t, min(1, this.t / this.life), m); }
  }
  const chips = (x, y, n, v, B, o) => { o = o || {}; for (let i = 0; i < n; i++) { const a = o.a !== undefined ? o.a + U.rand(-1, 1) * (o.spread || 0.7) : Math.random() * TAU, q = U.rand(0.35, 1) * v; FX.add({ type: 'shard', x: x + U.rand(-1, 1) * (o.w || 8), y: y + U.rand(-1, 1) * (o.h || 8), vx: cos(a) * q, vy: sin(a) * q - (o.up === undefined ? 90 : o.up), ay: 1300, drag: 0.6, floor: 0, life: U.rand(0.35, 0.75) * (o.life || 1), size: U.rand(4, 9) * (o.s || 1), rot: a, vr: U.rand(-14, 14), fill: B.bloom && i % 2 ? B.bloom[i % B.bloom.length][0] : [B.pale, B.light, B.mid][i % 3], edge: B.line, add: false }); } };
  const mist = (x, y, n, w, B) => { for (let i = 0; i < n; i++) FX.add({ type: 'smoke', x: x + U.rand(-w, w), y: y + U.rand(-10, 6), vx: U.rand(-40, 40), vy: U.rand(-30, -4), life: U.rand(0.5, 1), size: U.rand(8, 14), size1: U.rand(20, 34), color: B.glow, add: false, alpha: 0.7 }); };
  const snow = (x, y, w, h, B) => FX.add({ type: 'flake', x: x + U.rand(-w, w), y: y + U.rand(-h, h), vx: U.rand(-20, 20), vy: U.rand(20, 60), life: 2.2, size: U.rand(1.5, 3), color: B.rgb, add: false });

  /** a swing of the sword. It freezes where it went, and then it falls to bits.
      x, y: the middle. R: how far out. a0 to a1: canvas angles for somebody facing right. o: { w, flat, tilt, life, D } */
  function arc(f, x, y, R, a0, a1, o) {
    o = Object.assign({ w: 20, flat: 1, tilt: 0, life: 0.3, D: f.facing }, o); const B = pal(f), N = 15, seed = Math.random() * 99, D = o.D, S = 0.075, big = o.w > 26, c0 = cos(o.tilt), s0 = sin(o.tilt); let fell = false;
    const at = (a, r) => { const px = cos(a) * r, py = sin(a) * r * o.flat; return [x + D * (px * c0 - py * s0), y + px * s0 + py * c0]; }, wide = (u) => o.w * Math.pow(u, 0.65) * sqrt(max(0, 1 - Math.pow(u, 7)));
    return f.m.addEnt(new Bit(f, { life: o.life, layer: o.layer || 'front', draw(ctx, t) {
      const u1 = E.out(min(1, t / S)), u0 = t < S ? 0 : U.clamp((t - S) / (o.life - S), 0, 1) * 0.92, L = (u) => U.lerp(a0, a1, u); if (u1 - u0 < 0.03) return; const out = [], inn = [];
      for (let i = 0; i <= N; i++) { const u = U.lerp(u0, u1, i / N), w = wide(u) * (1 - u0 * 0.55), j = (hash(floor(u * 13) + seed) - 0.3) * w * 0.34; out.push(at(L(u), R + j)); inn.push(at(L(u), R - w)); }
      ctx.lineJoin = 'round'; const sh = out.concat(inn.slice().reverse()); path(ctx, sh); ctx.fillStyle = B.mid; ctx.fill();
      for (let i = 0; i < N; i++) { ctx.fillStyle = hash(i * 3 + seed) > 0.45 ? B.pale : B.light; ctx.beginPath(); ctx.moveTo(out[i][0], out[i][1]); ctx.lineTo(out[i + 1][0], out[i + 1][1]); const q = i % 2 ? inn[i] : inn[i + 1], k = 0.62; ctx.lineTo(U.lerp(out[i + (i % 2 ? 0 : 1)][0], q[0], k), U.lerp(out[i + (i % 2 ? 0 : 1)][1], q[1], k)); ctx.closePath(); ctx.fill(); }
      path(ctx, sh); ctx.strokeStyle = B.line; ctx.lineWidth = big ? 2.6 : 2; ctx.stroke(); ctx.beginPath(); for (let i = floor(N * 0.35); i <= N; i++) (i === floor(N * 0.35) ? ctx.moveTo(out[i][0], out[i][1]) : ctx.lineTo(out[i][0], out[i][1])); ctx.strokeStyle = B.white; ctx.lineWidth = big ? 4 : 2.6; ctx.lineCap = 'round'; ctx.stroke(); if (B.bloom) for (const i of big ? [4, 7, 10, 12] : [6, 10]) bloom(ctx, (out[i][0] + inn[i][0]) / 2, (out[i][1] + inn[i][1]) / 2, hypot(out[i][0] - inn[i][0], out[i][1] - inn[i][1]) * 0.4, B, i + floor(seed));
    }, step() { if (!fell && this.t > S + 0.05) { fell = true; for (let i = 1; i < (big ? 7 : 4); i++) { const p = at(U.lerp(a0, a1, i / (big ? 7 : 4)), R - o.w * 0.4); chips(p[0], p[1], 1, 60, B, { up: -20, s: 0.7 }); } } } }));
  }
  /** a straight cut from a to b: a thin line, very quick, that stays for a moment */
  function line(f, x0, y0, x1, y1, o) {
    o = Object.assign({ w: 9, life: 0.28, layer: 'front' }, o); const B = pal(f), dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    return f.m.addEnt(new Bit(f, { life: o.life, layer: o.layer, draw(ctx, t, k) { const a = E.out(min(1, t / 0.05)), b = U.clamp((t - 0.09) / (o.life - 0.09), 0, 1), w = o.w * (1 - b), p = (u, s) => [x0 + dx * u + nx * s, y0 + dy * u + ny * s]; if (w < 0.3) return; const q = [p(b * 0.9, 0), p(U.lerp(b, a, 0.7), w), p(a, 0), p(U.lerp(b, a, 0.7), -w)]; ctx.lineJoin = 'round'; path(ctx, q); ctx.strokeStyle = B.line; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = B.pale; ctx.fill(); path(ctx, [q[0], p(U.lerp(b, a, 0.7), w * 0.4), q[2], p(U.lerp(b, a, 0.7), -w * 0.4)]); ctx.fillStyle = B.white; ctx.fill(); } }));
  }

  // ---------------- somebody in a block of ice ----------------
  /** the block, standing on (0, 0), k: how big */
  const BLOCK = [[-44, 0], [-55, -34], [-50, -104], [-30, -139], [6, -150], [37, -134], [53, -98], [50, -30], [40, 0]];
  const blockPts = (k) => BLOCK.map((p) => [p[0] * k, p[1] * k]);
  /** what's drawn over (front) and under (back) whoever's in it */
  function blockBack(ctx, pts, B) { path(ctx, pts); ctx.globalAlpha *= 0.94; ctx.fillStyle = B.light; ctx.fill(); }
  function blockFront(ctx, pts, B, cuts, o) {
    o = o || {}; const g = ctx.globalAlpha; gem(ctx, pts, B, { q: 0.62, a: o.a === undefined ? 0.5 : o.a, line: 3, seed: 4 }); ctx.globalAlpha = g; ctx.save(); path(ctx, pts); ctx.clip(); const c = mid(pts), h = abs(pts[0][1] - pts[4][1]) || 150;
    ctx.fillStyle = B.white; ctx.globalAlpha = g * 0.6; path(ctx, [[c[0] - h * 0.3, c[1] + h * 0.16], [c[0] - h * 0.19, c[1] - h * 0.42], [c[0] - h * 0.1, c[1] - h * 0.42], [c[0] - h * 0.22, c[1] + h * 0.22]]); ctx.fill(); path(ctx, [[c[0] - h * 0.06, c[1] - h * 0.32], [c[0] - h * 0.02, c[1] - h * 0.46], [c[0] + h * 0.01, c[1] - h * 0.46], [c[0] - h * 0.05, c[1] - h * 0.18]]); ctx.fill(); ctx.globalAlpha = g;
    for (const q of cuts || []) { const L = 260 * E.out(min(1, (q.t === undefined ? 1 : q.t) / 0.07)), dx = cos(q.a) * L, dy = sin(q.a) * L; ctx.lineCap = 'round'; ctx.strokeStyle = B.line; ctx.lineWidth = o.thin ? 4 : 6; ctx.beginPath(); ctx.moveTo(q.x - dx, q.y - dy); ctx.lineTo(q.x + dx, q.y + dy); ctx.stroke(); ctx.strokeStyle = o.hot ? B.white : B.pale; ctx.lineWidth = o.hot ? 4.5 : o.thin ? 1.3 : 2.6; ctx.stroke(); }
    ctx.restore();
  }
  /** the block coming apart along its cuts. px, py, rot: where it was standing */
  function fallApart(f, pts, cuts, px, py, rot, o) {
    o = o || {}; const B = pal(f), c = cos(rot || 0), s = sin(rot || 0), m0 = mid(pts), L = pieces(pts, cuts.length ? cuts : [{ x: m0[0], y: m0[1], a: 0.7 }, { x: m0[0], y: m0[1] + 10, a: -0.6 }, { x: m0[0], y: m0[1], a: 1.6 }], o.least || 60).map((p, i) => { const q = mid(p), v = o.v || 420, dx = q[0] - m0[0], dy = q[1] - m0[1], l = hypot(dx, dy) || 1; return { p: p.map((r) => [r[0] - q[0], r[1] - q[1]]), x: px + q[0] * c - q[1] * s, y: py + q[0] * s + q[1] * c, vx: (dx / l) * v * U.rand(0.5, 1.1) + (o.vx || 0), vy: (dy / l) * v * 0.7 * U.rand(0.5, 1.1) - (o.up === undefined ? 260 : o.up), r: rot || 0, vr: U.rand(-7, 7), seed: i, h: max(6, ...p.map((r) => abs(r[1] - q[1]))) }; });
    return f.m.addEnt(new Bit(f, { life: o.life || 1.1, step(dt) { for (const q of L) { q.vy += (o.g || 1900) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; if (q.y > -q.h * 0.55 && q.vy > 0) { q.y = -q.h * 0.55; if (q.vy > 300 && !q.hit) { q.hit = true; chips(q.x, -4, 2, 160, B); } q.vy *= -0.25; q.vx *= 0.6; q.vr *= 0.4; } } }, draw(ctx, t, k) { const a = U.clamp((1 - k) / 0.3, 0, 1); for (const q of L) { ctx.save(); ctx.globalAlpha = a; ctx.translate(q.x, q.y); ctx.rotate(q.r); gem(ctx, q.p, B, { q: 0.45, line: 2.2, seed: q.seed }); ctx.restore(); } } }));
  }

  // ---------------- the wave ----------------
  const WR = 128, WA = 2.0; // its radius, and how far round it goes
  /** a point on the face of the wave: a is how far up it you are */
  const onWave = (a) => [sin(a) * WR, -(1 - cos(a)) * WR];
  /** a wave that froze as it broke. It stands on (0, 0) and curls toward -x at the top. k: how much of it is up */
  function wave(ctx, k, B, t) {
    if (k < 0.03) return; const A = WA * k, N = 16, face = [], back = []; for (let i = 0; i <= N; i++) { const u = i / N, a = A * u, p = onWave(a), th = (10 + 66 * sin(min(1, u * 1.02) * PI * 0.62)) * Math.pow(1 - u, 0.42) * (0.55 + 0.45 * k) + 1.5; face.push(p); const j = i % 2 ? 1.16 : 0.92; back.push([p[0] + sin(a) * th * j + (1 - u) * 14, p[1] + (u < 0.42 ? (0 - p[1]) * 1 : -cos(a) * th * j * 0.9)]); }
    const sh = face.concat(back.slice().reverse()); ctx.lineJoin = 'round'; path(ctx, sh); ctx.fillStyle = B.mid; ctx.fill(); for (let i = 0; i < N; i++) { const h = hash(i * 5 + 2); ctx.fillStyle = i % 2 ? B.light : B.pale; ctx.beginPath(); ctx.moveTo(face[i][0], face[i][1]); ctx.lineTo(face[i + 1][0], face[i + 1][1]); const q = back[i + 1], v = 0.35 + 0.45 * h; ctx.lineTo(U.lerp(face[i + 1][0], q[0], v), U.lerp(face[i + 1][1], q[1], v)); ctx.closePath(); ctx.fill(); if (h > 0.4) { ctx.fillStyle = B.deep; ctx.beginPath(); ctx.moveTo(back[i][0], back[i][1]); ctx.lineTo(back[i + 1][0], back[i + 1][1]); ctx.lineTo(U.lerp(back[i][0], face[i][0], 0.36), U.lerp(back[i][1], face[i][1], 0.36)); ctx.closePath(); ctx.fill(); } }
    path(ctx, sh); ctx.strokeStyle = B.line; ctx.lineWidth = 3; ctx.stroke(); ctx.beginPath(); face.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.strokeStyle = B.white; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke(); if (B.bloom) for (const i of [2, 5, 8, 11]) bloom(ctx, U.lerp(face[i][0], back[i][0], 0.5), U.lerp(face[i][1], back[i][1], 0.5), 11 * k, B, i * 3);
    // icicles off the lip
    for (let i = N - 5; i < N; i++) { const p = face[i], l = 20 * k * (0.5 + hash(i)); ctx.fillStyle = B.pale; ctx.strokeStyle = B.line; ctx.lineWidth = 1.8; path(ctx, [[p[0] - 4, p[1]], [p[0] + 4, p[1]], [p[0] - 1, p[1] + l]]); ctx.fill(); ctx.stroke(); } void t;
  }
  /** a strip of floor that's ice now */
  function sheet(ctx, x0, x1, B, a) {
    const w = x1 - x0; if (w < 8) return; ctx.globalAlpha = a; ctx.lineJoin = 'round'; const top = -2.5, pts = [[x0, 1], [x0 + 12, top], [x1 - 12, top], [x1, 1]], n = max(3, floor(w / 34)); for (let i = n; i >= 0; i--) pts.push([U.lerp(x0 + 8, x1 - 8, i / n), 5 + 7 * hash(i + floor(x0 / 50)) + (i % 2 ? 5 : 0)]);
    path(ctx, pts); ctx.fillStyle = B.light; ctx.fill(); ctx.strokeStyle = B.line; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = B.white; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0 + 14, 0); ctx.lineTo(x1 - 14, 0); for (let i = 0; i < n; i++) { const x = U.lerp(x0 + 20, x1 - 30, hash(i * 9 + 1)); ctx.moveTo(x, 5); ctx.lineTo(x + 12, 3); } ctx.stroke(); ctx.globalAlpha = 1;
  }

  // ---------------- poses ----------------
  const K = {
    // on one foot, leaning into it, the blade trailing off the ice behind him
    skate: P(0.85, -0.35, -0.7, -0.25, 0.9, 0.5, 1.15, -1.45, -1.2, 0.15, 0, 0, 0, -1.0), skate2: P(0.6, -0.2, 0.5, 0.5, -0.9, 0.3, 0.2, -0.5, -1.55, -0.2, 0, 0, 0, -1.0),
    // one draw
    hilt: P(0.72, -0.35, 0.55, -1.0, 0.75, -1.2, 1.35, -1.75, -0.65, -0.75), drawn: P(0.42, -0.25, 1.75, 0.05, -1.05, 0.2, 1.35, -1.3, -0.95, -0.1, 0, 0, 0, -1.15), drawnB: P(0.2, 0.1, 2.5, 0.15, -1.0, 0.5, 1.0, -0.8, -0.8, -0.15, 0, 0, 0, -0.55),
    // the string
    cut1w: P(-0.12, -0.1, 2.5, 0.8, -0.3, 0.8, 0.5, -0.6, -0.45, -0.2, 0, 0, 0, 0.5), cut1: P(0.45, -0.2, 0.75, 0.0, -1.1, 0.4, 0.95, -0.95, -0.75, -0.1, 0, 0, 0, -0.55), cut2: P(-0.05, -0.15, 2.35, 0.1, -0.9, 0.5, 0.75, -0.5, -0.65, -0.15, 0, 0, 0, -0.7),
    turnA: P(0.3, -0.05, -1.3, 0.1, 0.8, 0.7, 0.9, -1.2, -0.3, -0.8, 0, 0, 0, -0.9), turnB: P(0.3, -0.2, 1.55, 0.0, -1.3, 0.2, 1.05, -1.1, -0.85, -0.1, 0, 0, 0, -1.2), rise0: P(0.8, -0.3, 0.0, 0.1, -0.6, 0.6, 1.4, -1.9, -0.2, -1.2, 0, 0, 0, -1.35), rise1: P(-0.22, -0.4, 3.0, 0.05, -0.7, 0.4, 0.5, -0.35, -0.6, -0.1, 0, 0, 0, -1.0),
    // off the ground
    airW: P(0.0, -0.05, 2.7, 0.3, -0.8, 0.5, 1.1, -1.5, 0.2, -1.2, 0, 0, 0, 0.3), air1: P(0.4, -0.15, 0.95, 0.0, -1.3, 0.3, 1.2, -1.7, 0.1, -1.1, 0, 0, 0, -0.4), air2: P(-0.1, -0.2, 2.5, 0.05, -1.0, 0.3, 0.9, -1.4, -0.3, -0.7, 0, 0, 0, -0.75), air3W: P(-0.3, -0.35, 3.35, 0.25, 3.0, 0.3, 1.3, -1.9, 0.7, -1.7, 0, 0, 0, 0.6), air3: P(0.75, 0.1, 0.6, 0.0, 0.45, 0.1, 1.5, -2.0, 0.9, -1.8, 0, 0, 0, -0.9),
    // up the wave
    ride: P(0.7, -0.3, -0.5, -0.2, 0.9, 0.4, 1.35, -1.8, 0.35, -1.5, 0, 0, 0, -0.9), crest: P(0.1, -0.35, 2.7, 0.1, -1.2, 0.2, 1.2, -1.6, -0.5, -0.8, 0, 0, 0, -0.8),
    // into the floor, and a hand on the glass
    plant: P(0.9, 0.3, 0.6, 0.0, 0.5, 0.2, 1.4, -2.0, -0.2, -1.5, 0, 0, 0, -1.8), palm: P(0.2, -0.05, -0.5, 0.5, 1.5, 0.05, 0.6, -0.55, -0.5, -0.15, 0, 0, 0, -1.2),
    // putting it away
    away0: P(0.12, 0.1, 0.9, 1.0, 0.45, -1.1, 0.4, -0.5, -0.35, -0.2, 0, 0, 0, 0.9), away1: P(0.08, 0.28, 0.55, -1.0, 0.5, -1.05, 0.3, -0.3, -0.25, -0.15), still: P(0.02, 0.3, 0.45, -0.9, -0.12, 0.22, 0.12, -0.08, -0.12, -0.05), walk1: P(0.05, 0.22, 0.4, -0.8, -0.35, 0.3, 0.42, -0.15, -0.42, -0.2), walk2: P(0.05, 0.22, 0.45, -0.85, 0.2, 0.25, -0.35, -0.1, 0.35, -0.3),
    guardS: P(0.05, -0.1, 0.9, 1.15, 0.4, 1.2, 0.5, -0.65, -0.45, -0.25, 0, 0, 0, 0.6),
  };

  // ---------------- icons ----------------
  const ICON = {
    draw(c, s) { c.lineCap = 'round'; c.lineWidth = s * 0.14; c.beginPath(); c.moveTo(-s * 0.95, s * 0.3); c.quadraticCurveTo(0, s * 0.18, s * 0.95, -s * 0.42); c.stroke(); c.lineWidth = s * 0.09; for (const y of [-0.25, 0.02]) { c.beginPath(); c.moveTo(-s * 0.9, y * s - s * 0.12); c.lineTo(-s * 0.2, y * s - s * 0.18); c.stroke(); } c.beginPath(); c.moveTo(-s * 0.52, s * 0.02); c.lineTo(-s * 0.42, s * 0.5); c.stroke(); },
    pillar(c, s) { for (const [x, w, h] of [[-0.62, 0.36, 0.6], [-0.2, 0.42, 0.95], [0.42, 0.62, 1.7]]) { c.beginPath(); c.moveTo((x - w / 2) * s, s * 0.8); c.lineTo((x - w * 0.36) * s, (0.8 - h * 0.7) * s); c.lineTo((x + 0.05) * s, (0.8 - h) * s); c.lineTo((x + w * 0.4) * s, (0.8 - h * 0.7) * s); c.lineTo((x + w / 2) * s, s * 0.8); c.closePath(); c.fill(); } },
    wave(c, s) { c.beginPath(); c.moveTo(-s * 0.9, s * 0.75); c.quadraticCurveTo(s * 0.2, s * 0.7, s * 0.35, -s * 0.1); c.quadraticCurveTo(s * 0.36, -s * 0.6, -s * 0.25, -s * 0.55); c.quadraticCurveTo(s * 0.3, -s * 1.05, s * 0.8, -s * 0.5); c.quadraticCurveTo(s * 1.0, -s * 0.05, s * 0.85, s * 0.75); c.closePath(); c.fill(); },
    mirror(c, s) { c.lineWidth = s * 0.1; for (const q of [-1, 1]) { c.globalAlpha *= q > 0 ? 0.55 : 1; c.beginPath(); c.arc(q * s * 0.52, -s * 0.5, s * 0.2, 0, TAU); c.fill(); c.lineCap = 'round'; c.lineWidth = s * 0.14; c.beginPath(); c.moveTo(q * s * 0.52, -s * 0.25); c.lineTo(q * s * 0.52, s * 0.2); c.lineTo(q * s * 0.75, s * 0.75); c.moveTo(q * s * 0.52, s * 0.2); c.lineTo(q * s * 0.32, s * 0.75); c.moveTo(q * s * 0.52, -s * 0.1); c.lineTo(q * s * 0.2, s * 0.05); c.stroke(); } c.lineWidth = s * 0.08; c.globalAlpha = 1; c.beginPath(); c.moveTo(0, -s * 0.95); c.lineTo(0, s * 0.95); c.stroke(); },
    click(c, s) { c.lineCap = 'round'; c.lineWidth = s * 0.26; c.beginPath(); c.moveTo(-s * 0.85, s * 0.72); c.lineTo(s * 0.05, -s * 0.05); c.stroke(); c.lineWidth = s * 0.12; c.beginPath(); c.moveTo(s * 0.02, -s * 0.38); c.lineTo(s * 0.38, 0.02 * s); c.moveTo(s * 0.24, -s * 0.22); c.lineTo(s * 0.72, -s * 0.66); c.stroke(); c.lineWidth = s * 0.08; for (const [a, b] of [[-0.35, -0.7], [0.05, -0.95], [0.75, 0.15]]) { c.beginPath(); c.moveTo(a * s, b * s); c.lineTo(a * s * 1.18 + (a < 0 ? -0.08 : 0.04) * s, b * s * 1.3); c.stroke(); } },
    zero(c, s) { c.save(); c.lineCap = 'round'; c.lineWidth = s * 0.13; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s); c.moveTo(0, -s * 0.55); c.lineTo(-s * 0.26, -s * 0.82); c.moveTo(0, -s * 0.55); c.lineTo(s * 0.26, -s * 0.82); c.stroke(); } c.restore(); },
  };

  SL.CryonyxArt = { bloom, ICE, pal, K, hash, path, mid, half, area, pieces, gem, spike, flake, crust, katana, saya, DECOR, Bit, chips, mist, snow, arc, line, BLOCK, blockPts, blockBack, blockFront, fallApart, WR, WA, onWave, wave, sheet, ICON };
})();
