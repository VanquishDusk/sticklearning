/* =====================================================================
   REVA's saw, her trees, and everything that comes off them: the bar and
   the chain (real teeth, going round), the starter cord, pines that come
   up out of the floor and go over when they're cut, and the toothed swipe
   a chainsaw leaves in the air. The kit itself is in reva.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, E = U.ease, { sin, cos, min, max, abs, PI, hypot, atan2, floor, sqrt } = Math, TAU = PI * 2;
  /** her colours (a skin brings its own: def.RV) */
  const OAK = {
    line: '#1b2138', bar: '#dde4ec', barD: '#9aa7b8', house: '#f2722b', houseD: '#b5470f', houseL: '#ffb066', steel: '#5b6476', grip: '#2a3046', cord: '#fff0cc', cordB: '#d8402c', hot: '#ffce54',
    arc: ['#d9480f', '#ff8f33', '#ffe6a8'], rgb: '255,143,51', spark: ['255,246,200', '255,170,70'], bark: '#80502f', barkD: '#59331b', face: '#f3d49c', ring: '#c4905a', chip: ['#f3d49c', '#dcae6c', '#b98247'], leaf: ['#1d5341', '#2b7753', '#5aa968'],
    sky: ['#38305e', '#c9546a', '#ffb45e', '#ffe7a6'], sun: '#fff3c4', far: ['#d9705f', '#b04f68'], wall: '#7d3f66', floor: ['#eda667', '#b5586a'], mist: '255,206,132',
  };
  const pal = (f) => (f && f.def && f.def.RV) || OAK;
  const hash = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
  const path = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
  const inked = (ctx, fill, B, lw) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = B.line; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); };

  // ---------------- the saw ----------------
  const BAR = 62;
  /** how long the bar is just now, and how fat (it grows with the engine) */
  const barLen = (pup) => BAR * (pup.fx.len || 1), barFat = (pup) => 1 + ((pup.fx.len || 1) - 1) * 0.42;
  /** the engine over her forearm, the bar out past where her hand was, and a chain that really goes round it */
  function saw(ctx, pup, J, alpha) {
    const s = J.s, X = pup.fx, B = pup.def.RV || OAK, hx = J.hF.x, hy = J.hF.y, an = atan2(hy - J.eF.y, hx - J.eF.x), L = hypot(hx - J.eF.x, hy - J.eF.y) || 1, hot = U.clamp(X.hot || 0, 0, 1), run = X.run === undefined ? 0.3 : X.run, q = barFat(pup), H = 5.6 * s * min(q, 2.6), len = barLen(pup) * s, x0 = 2 * s, x1 = x0 + len;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(hx, hy); ctx.rotate(an); if (J.facing < 0) ctx.scale(1, -1); if (run > 0.6) ctx.translate(0, sin(pup.t * 90) * 0.9 * s); ctx.lineJoin = ctx.lineCap = 'round';
    // teeth: they go out along the top, round the nose and back underneath
    const gap = 8.2 * s * min(1.6, q), th = 4.4 * s * min(1.7, q), arcL = PI * H, per = len * 2 + arcL, n = max(8, Math.round(per / gap)), off = (pup.t * (50 + run * 700) * s) % gap;
    ctx.beginPath(); for (let i = 0; i < n; i++) {
      const d = (i * per) / n + off; let x, y, a; if (d < len) { x = x0 + d; y = -H; a = 0; } else if (d < len + arcL) { a = (d - len) / H; x = x1 + sin(a) * H; y = -cos(a) * H; } else { x = x1 - (d - len - arcL); y = H; a = PI; if (x < x0) continue; }
      const c = cos(a), z = sin(a), pt = (u, v) => [x + c * u + z * v, y + z * u - c * v], p = [pt(-gap * 0.36, -1), pt(gap * 0.3, th), pt(gap * 0.36, -1)]; ctx.moveTo(p[0][0], p[0][1]); ctx.lineTo(p[1][0], p[1][1]); ctx.lineTo(p[2][0], p[2][1]); }
    ctx.closePath(); ctx.strokeStyle = B.line; ctx.lineWidth = 3 * s; ctx.stroke(); ctx.fillStyle = hot > 0.5 ? B.arc[1] : B.barD; ctx.fill();
    const bar = () => { ctx.beginPath(); ctx.moveTo(x0, -H); ctx.lineTo(x1, -H); ctx.arc(x1, 0, H, -PI / 2, PI / 2); ctx.lineTo(x0, H); ctx.closePath(); }; bar(); inked(ctx, hot > 0.04 ? U.mix(B.bar, B.hot, hot) : B.bar, B, 2.4 * s);
    ctx.fillStyle = hot > 0.04 ? U.mix(B.barD, B.arc[1], hot) : B.barD; ctx.beginPath(); ctx.moveTo(x0, H * 0.25); ctx.lineTo(x1 + H * 0.7, H * 0.25); ctx.quadraticCurveTo(x1 + H * 0.4, H * 0.82, x1, H * 0.82); ctx.lineTo(x0, H * 0.82); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = B.line; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.moveTo(x0 + 16 * s, -H * 0.15); ctx.lineTo(x1 - H * 1.2, -H * 0.15); ctx.stroke(); ctx.beginPath(); ctx.arc(x1, 0, 1.7 * s * min(q, 2), 0, TAU); ctx.fillStyle = B.line; ctx.fill();
    // the engine
    const e0 = -L * 0.98, e1 = 9 * s; ctx.fillStyle = B.steel; ctx.beginPath(); ctx.rect(e0 - 6 * s, 1 * s, 9 * s, 6 * s); inked(ctx, B.steel, B, 1.9 * s);
    ctx.strokeStyle = B.line; ctx.lineWidth = 6.8 * s; ctx.beginPath(); ctx.moveTo(e0 + 3 * s, -8 * s); ctx.quadraticCurveTo(e0 + L * 0.42, -23 * s, e1 - 3 * s, -9 * s); ctx.stroke(); ctx.strokeStyle = B.grip; ctx.lineWidth = 3.8 * s; ctx.stroke();
    path(ctx, [[e0, -7.6 * s], [e1 - 5 * s, -9.6 * s], [e1 + 1 * s, -5 * s], [e1 + 1 * s, 7 * s], [e1 - 5 * s, 9.4 * s], [e0 + 3 * s, 8.4 * s]]); inked(ctx, B.house, B, 2.6 * s);
    ctx.fillStyle = B.houseD; path(ctx, [[e0 + 2 * s, 3.4 * s], [e1 - 0.4 * s, 3.6 * s], [e1 - 0.4 * s, 6.4 * s], [e1 - 5.4 * s, 8.2 * s], [e0 + 3.4 * s, 7.2 * s]]); ctx.fill(); ctx.strokeStyle = B.houseL; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(e0 + 3 * s, -5.4 * s); ctx.lineTo(e1 - 6 * s, -7.2 * s); ctx.stroke();
    ctx.strokeStyle = B.line; ctx.lineWidth = 1.5 * s; ctx.beginPath(); for (let i = 0; i < 3; i++) { const x = e0 + (6 + i * 3.6) * s; ctx.moveTo(x, -2.6 * s); ctx.lineTo(x + 0.8 * s, 2.2 * s); } ctx.stroke();
    ctx.beginPath(); ctx.arc(e1 - 7.5 * s, -0.6 * s, 4.3 * s, 0, TAU); inked(ctx, B.steel, B, 1.6 * s); ctx.strokeStyle = B.bar; ctx.lineWidth = 1.5 * s; const ra = pup.t * (4 + run * 34); ctx.beginPath(); ctx.moveTo(e1 - 7.5 * s - cos(ra) * 2.8 * s, -0.6 * s - sin(ra) * 2.8 * s); ctx.lineTo(e1 - 7.5 * s + cos(ra) * 2.8 * s, -0.6 * s + sin(ra) * 2.8 * s); ctx.stroke();
    if (B.bear) { // it's got a face, and ears, and it's not happy
      for (const x of [e0 + 4 * s, e0 + 12 * s]) { ctx.beginPath(); ctx.arc(x, -10.5 * s, 3.8 * s, 0, TAU); inked(ctx, B.house, B, 1.8 * s); ctx.beginPath(); ctx.arc(x, -10.5 * s, 1.7 * s, 0, TAU); ctx.fillStyle = B.houseL; ctx.fill(); }
      ctx.fillStyle = B.hot; path(ctx, [[e1 - 14 * s, -5.6 * s], [e1 - 8 * s, -3.4 * s], [e1 - 13 * s, -2.2 * s]]); ctx.fill(); ctx.fillStyle = '#fff6e2'; for (let i = 0; i < 4; i++) { path(ctx, [[e1 - (4.6 + i * 3.6) * s, 3.6 * s], [e1 - (1.8 + i * 3.6) * s, 3.6 * s], [e1 - (3.2 + i * 3.6) * s, 8 * s]]); ctx.fill(); }
    }
    // the guard in front, and the handle on the end of the cord when nobody else has got it
    ctx.strokeStyle = B.line; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(e1 - 1 * s, -8 * s); ctx.lineTo(e1 + 4 * s, -14.5 * s); ctx.stroke();
    ctx.restore(); if (!X.off) { const g = X.held ? J.hB : null, a = root(pup), b = g ? [g.x, g.y] : [a[0] + sin(pup.t * 11) * 2 * s, a[1] + 12 * s]; ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = B.line; ctx.lineWidth = 2.8 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = B.cord; ctx.lineWidth = 1.2 * s; ctx.stroke(); toggle(ctx, b[0], b[1], 0, s, B); ctx.restore(); }
  }
  /** where the cord comes out of the engine */
  const root = (pup) => { const J = pup.J; return [U.lerp(J.eF.x, J.hF.x, 0.35), U.lerp(J.eF.y, J.hF.y, 0.35) + 3 * J.s]; };
  /** the handle on the end of it */
  function toggle(ctx, x, y, a, s, B) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round'; ctx.strokeStyle = B.line; ctx.lineWidth = 6.8 * s; ctx.beginPath(); ctx.moveTo(-4.6 * s, 0); ctx.lineTo(4.6 * s, 0); ctx.stroke(); ctx.strokeStyle = B.cordB; ctx.lineWidth = 3.8 * s; ctx.stroke(); ctx.restore(); }
  /** the cord, from one place to another. sag: how much of it's hanging. buzz: it's just gone tight */
  function cord(ctx, a, b, sag, buzz, B, s) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag, l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, N = 14; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u, w = buzz * 9 * sin(u * PI) * sin(u * 19 + buzz * 60); const x = v * v * a[0] + 2 * v * u * mx + u * u * b[0] + nx * w, y = min(-3, v * v * a[1] + 2 * v * u * my + u * u * b[1] + ny * w); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.strokeStyle = B.line; ctx.lineWidth = 6 * s; ctx.stroke(); ctx.strokeStyle = B.cord; ctx.lineWidth = 3.1 * s; ctx.stroke(); ctx.setLineDash([5 * s, 7 * s]); ctx.strokeStyle = B.cordB; ctx.lineWidth = 3.1 * s; ctx.stroke(); ctx.setLineDash([]);
  }
  /** the end of the bar (k: how far along it), in the world */
  function tip(f, k) { const J = f.pup.J, a = atan2(J.hF.y - J.eF.y, J.hF.x - J.eF.x), d = (barLen(f.pup) + 3) * (k === undefined ? 1 : k) * J.s; return { x: J.hF.x + cos(a) * d, y: J.hF.y + sin(a) * d, a }; }

  // ---------------- her hair, and what's on it ----------------
  function pony(ctx, pup, J, alpha) {
    const s = J.s, t = pup.t, X = pup.fx, B = pup.def.RV || OAK, HAIR = '#262f45', f = J.facing, bx = -J.fw.x, by = -J.fw.y, ux = J.up.x, uy = J.up.y, at = (a, b) => [J.head.x - bx * a * s + ux * b * s, J.head.y - by * a * s + uy * b * s];
    const [ax, ay] = at(-7.5, 7.5), sw = sin(t * 11) * 0.16 + (X.lean || 0), c = cos(sw * f), n = sin(sw * f), dx = bx * 0.92 - ux * 0.36, dy = by * 0.92 - uy * 0.36, tx = ax + (dx * c - dy * n) * 27 * s, ty = ay + (dx * n + dy * c) * 27 * s, l = hypot(tx - ax, ty - ay) || 1, px = -(ty - ay) / l, py = (tx - ax) / l, k = ux * px + uy * py > 0 ? 1 : -1, W = (u, v) => [U.lerp(ax, tx, u) + px * k * v * s, U.lerp(ay, ty, u) + py * k * v * s];
    ctx.globalAlpha = alpha; ctx.lineJoin = 'round'; const j = sin(t * 15) * 1.6; ctx.beginPath(); ctx.moveTo(ax, ay); let q = W(0.42, 11), r = W(1, 4 + j); ctx.quadraticCurveTo(q[0], q[1], r[0], r[1]); r = W(0.86, 1.5); ctx.lineTo(r[0], r[1]); r = W(1.06, -3 - j); ctx.lineTo(r[0], r[1]); r = W(0.8, -3.5); ctx.lineTo(r[0], r[1]); r = W(0.92, -9 + j); ctx.lineTo(r[0], r[1]); q = W(0.4, -7.5); ctx.quadraticCurveTo(q[0], q[1], ax, ay); ctx.closePath(); inked(ctx, HAIR, B, 2.2 * s);
    ctx.beginPath(); ctx.arc(ax, ay, 3 * s, 0, TAU); inked(ctx, B.cordB, B, 1.6 * s);
    // goggles, pushed up
    ctx.save(); ctx.lineCap = 'round'; const g0 = at(-9.5, 7), g1 = at(8.6, 7.4), g2 = at(0, 9.4); ctx.beginPath(); ctx.moveTo(g0[0], g0[1]); ctx.quadraticCurveTo(g2[0], g2[1], g1[0], g1[1]); ctx.strokeStyle = B.line; ctx.lineWidth = 5.6 * s; ctx.stroke(); ctx.strokeStyle = B.steel; ctx.lineWidth = 2.6 * s; ctx.stroke(); const g = at(7.2, 8.2); ctx.beginPath(); ctx.ellipse(g[0], g[1], 5.4 * s, 4.4 * s, atan2(J.fw.y, J.fw.x) + 0.5 * f, 0, TAU); inked(ctx, B.house, B, 1.9 * s); const h = at(8, 9); ctx.beginPath(); ctx.ellipse(h[0], h[1], 2.6 * s, 1.6 * s, atan2(J.fw.y, J.fw.x) + 0.5 * f, 0, TAU); ctx.fillStyle = B.cord; ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
  }

  // ---------------- what comes off it ----------------
  function sparks(x, y, n, dir, spd, B) { B = B || OAK; for (let i = 0; i < n; i++) { const a = dir === undefined ? Math.random() * TAU : dir + U.rand(-0.6, 0.6), v = U.rand(220, 560) * (spd > 9 ? spd / 500 : spd || 1); FX.add({ type: 'spark', x, y, vx: cos(a) * v, vy: sin(a) * v - 60, drag: 4, life: U.rand(0.16, 0.3), size: 2.6, color: B.spark[Math.random() < 0.4 ? 0 : 1], len: 1.3 }); } }
  /** sawdust: a lot of it, small */
  const dust = (x, y, n, vx, B) => { B = B || OAK; for (let i = 0; i < n; i++) FX.add({ type: 'petal', x: x + U.rand(-12, 12), y: y + U.rand(-8, 8), vx: (vx || 0) + U.rand(-180, 180), vy: -U.rand(80, 340), ay: 700, drag: 1.4, life: U.rand(0.5, 0.9), size: U.rand(2.5, 4.5), rot: Math.random() * 6, vr: U.rand(-12, 12), color: i % 3 ? '226,196,140' : '196,150,92', add: false }); void B; };
  /** and chips: bigger */
  const chips = (x, y, n, v, B, o) => { o = o || {}; for (let i = 0; i < n; i++) { const a = o.a !== undefined ? o.a + U.rand(-1, 1) * (o.spread || 0.7) : Math.random() * TAU, q = U.rand(0.35, 1) * v; FX.add({ type: 'shard', x: x + U.rand(-1, 1) * (o.w || 8), y: y + U.rand(-1, 1) * (o.h || 8), vx: cos(a) * q, vy: sin(a) * q - (o.up === undefined ? 90 : o.up), ay: 1300, drag: 0.6, floor: 0, life: U.rand(0.4, 0.8) * (o.life || 1), size: U.rand(4, 9) * (o.s || 1), rot: a, vr: U.rand(-14, 14), fill: (o.fill || B.chip)[i % (o.fill || B.chip).length], edge: o.edge || B.barkD, add: false }); } };
  const puff = (x, y, n, black, vx) => { for (let i = 0; i < n; i++) FX.add({ type: 'smoke', x: x + U.rand(-4, 4), y: y + U.rand(-4, 4), vx: (vx || 0) + U.rand(-40, 40), vy: U.rand(-90, -30), drag: 1.5, life: U.rand(0.5, 0.9), size: U.rand(4, 7), size1: U.rand(12, 22), color: black ? '52,50,56' : '165,165,175', add: false, alpha: black ? 0.85 : 0.5, layer: 1 }); };
  const grind = (x, y, dir) => { sparks(x, y, 5, dir === undefined ? undefined : dir > 0 ? -0.4 : PI + 0.4); if (Math.random() < 0.4) dust(x, y, 1); };

  /** something that lives a while. o: { life, layer, draw(ctx, t, k, m), step(dt, m), top(ctx, m) } */
  class Bit {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; this.life = 0.3; const d = o.draw; delete o.draw; if (o.top) { this.top = o.top; delete o.top; } Object.assign(this, o); this.dr = d; }
    update(dt, m) { this.t += dt; if (this.step) this.step(dt, m || this.f.m); if (this.t >= this.life) this.dead = true; }
    draw(ctx, m) { if (this.dr) this.dr(ctx, this.t, min(1, this.t / this.life), m); }
  }
  /** where the saw's been: a crescent with teeth on the outside of it, and they're still going round.
      x, y: the middle. R: how far out. a0 to a1: canvas angles for somebody facing right. o: { w, flat, tilt, life, D, layer } */
  function arc(f, x, y, R, a0, a1, o) {
    o = Object.assign({ w: 22, flat: 1, tilt: 0, life: 0.26, D: f.facing }, o); const B = pal(f), D = o.D; if (B.claws && !o.sub) { let q; for (const [k, z] of [[0.62, 0.12], [0.81, 0.05], [1, 0]]) q = arc(f, x, y, R * k, a0 + (a1 - a0) * z, a1 - (a1 - a0) * z * 0.6, Object.assign({}, o, { sub: true, w: o.w * 0.62 })); return q; }
    const S = 0.07, big = o.w > 28, c0 = cos(o.tilt), s0 = sin(o.tilt), N = Math.max(8, Math.round((abs(a1 - a0) * R) / (big ? 19 : 15))), wide = (u) => o.w * Math.pow(max(0, u), 0.7) * sqrt(max(0, 1 - Math.pow(u, 8))), at = (a, r) => { const px = cos(a) * r, py = sin(a) * r * o.flat; return [x + D * (px * c0 - py * s0), y + px * s0 + py * c0]; };
    return f.m.addEnt(new Bit(f, { life: o.life, layer: o.layer || 'front', draw(ctx, t) {
      const u1 = E.out(min(1, t / S)), u0 = t < S ? 0 : U.clamp((t - S) / (o.life - S), 0, 1) * 0.95, L = (u) => U.lerp(a0, a1, u); if (u1 - u0 < 0.03) return; const out = [], inn = [], hot = [], tooth = big ? 11 : 8, slip = (t * 26) % 1;
      for (let i = 0; i <= N; i++) { const u = U.lerp(u0, u1, i / N), w = wide(u) * (1 - u0 * 0.6), v = min(1, u + slip * 0.0); out.push(at(L(u), R)); if (i < N && w > 4) out.push(at(L(U.lerp(u0, u1, min(1, (i + 0.35 + slip * 0.5) / N))), R + tooth * min(1, w / 14) * (v > 0.96 ? 0.4 : 1))); inn.push(at(L(u), R - w)); hot.push([at(L(u), R - w * 0.12), at(L(u), R - w * 0.5)]); }
      const sh = out.concat(inn.slice().reverse()); path(ctx, sh); inked(ctx, B.arc[0], B, big ? 4 : 3.2); path(ctx, hot.map((q) => q[0]).concat(inn.map((p, i) => [U.lerp(p[0], hot[i][1][0], 0.45), U.lerp(p[1], hot[i][1][1], 0.45)]).reverse())); ctx.fillStyle = B.arc[1]; ctx.fill(); const h0 = floor(N * 0.3); path(ctx, hot.slice(h0).map((q) => q[0]).concat(hot.slice(h0).map((q) => q[1]).reverse())); ctx.fillStyle = B.arc[2]; ctx.fill();
    } }));
  }

  // ---------------- trees ----------------
  /** a pine standing on (0, 0). h: how tall, k: how much of it's up, notch: how far through it is and from which side, seed */
  function pine(ctx, h, k, B, o) {
    o = o || {}; if (k < 0.02) return; const hh = h * k, w = 15 * (0.6 + 0.4 * k) * (h / 300 + 0.05), n = 4, sw = o.sway || 0; ctx.lineJoin = 'round';
    path(ctx, [[-w, 0], [-w * 0.72, -hh * 0.45], [w * 0.66 + sw * 3, -hh * 0.45], [w, 0], [w * 1.5, 3], [-w * 1.5, 3]]); inked(ctx, B.bark, B, 2.8); ctx.fillStyle = B.barkD; path(ctx, [[w * 0.2, 1], [w * 0.2, -hh * 0.44], [w * 0.62, -hh * 0.44], [w * 0.94, 0]]); ctx.fill(); ctx.strokeStyle = B.barkD; ctx.lineWidth = 1.8; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(-w * 0.5 + i * w * 0.32, -8 - i * 7); ctx.lineTo(-w * 0.46 + i * w * 0.3, -hh * 0.16 - i * 5); } ctx.stroke();
    for (let i = 0; i < n; i++) {
      const u = i / n, y0 = -hh * (0.2 + u * 0.62), top = min(-hh * (0.2 + (i + 1.55) / n * 0.62), y0 - 10), W = (74 - i * 15) * (h / 300) * (0.35 + 0.65 * k), x = sw * (6 + i * 7), pts = [], M = 5; pts.push([x * 1.5, i === n - 1 ? -hh : top]); pts.push([x + W * 0.42, U.lerp(top, y0, 0.52)]); for (let j = 0; j <= M; j++) { const a = 1 - (2 * j) / M; pts.push([x + W * a, y0 + (j % M ? 7 : -3) + 4 * hash(i * 9 + j)]); if (j < M) pts.push([x + W * (a - 1 / M), y0 - 5]); } pts.push([x - W * 0.42, U.lerp(top, y0, 0.52)]);
      path(ctx, pts); inked(ctx, B.leaf[1], B, 2.8); ctx.save(); path(ctx, pts); ctx.clip(); ctx.fillStyle = B.leaf[0]; ctx.beginPath(); ctx.moveTo(x * 1.5 + 2, top - 30); ctx.lineTo(x + W * 1.2, y0 + 20); ctx.lineTo(x + W * 0.05, y0 + 20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = B.leaf[2]; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - W * 0.14, U.lerp(top, y0, 0.42)); ctx.lineTo(x - W * 0.42, U.lerp(top, y0, 0.8)); ctx.moveTo(x - W * 0.02, U.lerp(top, y0, 0.62)); ctx.lineTo(x - W * 0.16, U.lerp(top, y0, 0.86)); ctx.stroke(); ctx.restore();
    }
    if (o.notch) { const D = o.nd || -1, q = w * 2.1 * o.notch; path(ctx, [[-D * w * 1.05, -46], [-D * w * 1.05 + D * q, -56], [-D * w * 1.05, -68]]); inked(ctx, B.face, B, 2.4); }
  }
  /** a stump, with its rings showing. h: how much is left */
  function stump(ctx, w, h, B) { path(ctx, [[-w * 1.45, 3], [-w, -h * 0.5], [-w, -h], [w, -h], [w, -h * 0.5], [w * 1.45, 3]]); inked(ctx, B.bark, B, 2.8); ctx.fillStyle = B.barkD; path(ctx, [[w * 0.3, 1], [w * 0.3, -h], [w * 0.9, -h], [w * 1.25, 1]]); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -h, w, w * 0.34, 0, 0, TAU); inked(ctx, B.face, B, 2.4); ctx.strokeStyle = B.ring; ctx.lineWidth = 1.5; for (const k of [0.66, 0.34]) { ctx.beginPath(); ctx.ellipse(0, -h, w * k, w * 0.34 * k, 0, 0, TAU); ctx.stroke(); } }
  /** a round of trunk, end on */
  function round(ctx, r, B, a) { ctx.save(); ctx.rotate(a || 0); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); inked(ctx, B.bark, B, 2.6); ctx.beginPath(); ctx.arc(0, 0, r * 0.76, 0, TAU); ctx.fillStyle = B.face; ctx.fill(); ctx.strokeStyle = B.ring; ctx.lineWidth = 1.6; for (const k of [0.5, 0.24]) { ctx.beginPath(); ctx.arc(r * 0.05, 0, r * k, 0.3, TAU - 0.2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(r * 0.1, 0); ctx.lineTo(r * 0.7, r * 0.1); ctx.stroke(); ctx.restore(); }
  /** it's down, so it rolls away in rounds */
  function logs(f, x, D, len, B) { const L = []; for (let i = 0; i < 5; i++) { const r = 17 - i * 1.7; L.push({ x: x + D * (18 + (i / 5) * len * 0.8), y: -r - 2, vx: D * U.rand(30, 190), vy: -U.rand(160, 420), r, a: Math.random() * 6 }); } return f.m.addEnt(new Bit(f, { layer: 'back', life: 1.5, step(dt) { for (const q of L) { q.vy += 1700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > -q.r) { q.y = -q.r; q.vy *= -0.34; } q.a += (q.vx / q.r) * dt; } }, draw(ctx, t, k) { ctx.globalAlpha = U.clamp((1 - k) / 0.25, 0, 1); for (const q of L) { ctx.save(); ctx.translate(q.x, q.y); round(ctx, q.r, B, q.a); ctx.restore(); } } })); }

  // ---------------- how she stands ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by). The saw points the way af0 + af1 does: 0 down, 1.57 forward, 3.14 up
  const K = {
    s1w: P(0.42, 0.1, -0.7, -0.15, 0.9, 1.5, 0.75, -0.9, -0.55, -0.35), s1: P(0.08, -0.1, 2.0, 0.2, -0.8, 0.8, 0.85, -0.7, -0.6, -0.15),
    turnA: P(0.2, 0.1, -1.5, 0.05, 1.2, 0.6, 0.35, -0.5, -0.3, -0.5), turnB: P(0.28, -0.05, 1.5, 0.05, -1.2, 0.4, 0.8, -0.8, -0.65, -0.1),
    clip: P(0.5, 0.1, -0.5, 0.35, 1.62, 0.05, 0.95, -0.9, -0.65, -0.15), boot: P(-0.5, -0.05, -0.3, 0.6, -0.5, 1.5, 1.78, -0.05, -0.12, -0.35),
    rise0: P(0.75, 0.05, 0.35, 0.2, 0.3, 1.3, 1.15, -1.6, -0.7, -0.75), rise1: P(-0.22, -0.3, 2.85, 0.15, 0.6, 1.4, 0.35, -0.1, -0.45, -0.1),
    air1w: P(-0.15, 0, 2.9, 0.2, 0.7, 1.3, 1.0, -1.5, -0.2, -1.1), air1: P(0.42, 0.1, 0.8, 0.05, -0.7, 0.9, 1.1, -0.9, -0.5, -1.2), wheel: P(0.35, 0.3, 1.75, 0.0, 1.3, 1.2, 1.7, -2.1, 1.0, -2.0),
    air3w: P(-0.4, -0.25, 3.45, 0.2, 2.9, 0.4, 0.7, -1.6, -0.5, -1.3), air3: P(0.72, 0.2, 0.55, 0.0, 0.4, 0.3, 1.2, -1.2, -0.3, -1.4),
    ride: P(1.02, -0.45, 0.25, 1.25, -1.5, -0.35, 1.35, -1.7, -0.75, -0.5, 0, 0, 18), rideUp: P(0.35, -0.2, 2.35, 0.25, -1.2, 0.2, 1.25, -1.5, -0.3, -0.9),
    toss: P(0.42, 0.05, 0.3, 1.0, 1.75, 0.0, 0.85, -0.8, -0.6, -0.15), haul: P(-0.42, 0.1, 0.5, 1.0, -1.1, -0.5, 0.75, -0.35, -0.5, -0.65),
    plant0: P(0.85, 0.2, -0.6, 0.3, 0.9, 0.2, 1.3, -1.9, -0.5, -1.2), plant1: P(0.0, -0.3, 0.2, 0.7, 2.4, 0.3, 0.4, -0.4, -0.35, -0.25),
    bang: P(0.6, 0.35, 0.9, 0.75, 0.75, 1.6, 0.9, -1.0, -0.4, -0.6), big: P(-0.35, -0.2, 3.3, 0.1, 3.0, 0.2, 0.7, -0.6, -0.5, -0.3), run1: P(0.55, -0.1, 1.35, 0.22, 1.1, 0.5, 1.2, -1.0, -0.8, -0.8), run2: P(0.55, -0.1, 1.35, 0.22, 1.1, 0.5, -0.5, -1.2, 0.9, -0.5),
    lean: P(-0.25, 0.15, 0.4, 0.3, 1.4, 0.4, 0.3, -0.15, -0.25, 0.0), pat: P(1.0, 0.1, -0.3, 0.3, 0.75, 0.15, 1.5, -2.3, -0.2, -1.7, 0, 0, 14),
  };

  // ---------------- little pictures for the buttons ----------------
  const ICON = {
    ride(ctx, s) { ctx.fillRect(-0.5 * s, 0.2 * s, 0.86 * s, 0.13 * s); ctx.beginPath(); ctx.arc(0.36 * s, 0.265 * s, 0.065 * s, 0, TAU); ctx.fill(); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo((-0.46 + i * 0.15) * s, 0.35 * s); ctx.lineTo((-0.36 + i * 0.15) * s, 0.46 * s); ctx.lineTo((-0.34 + i * 0.15) * s, 0.35 * s); ctx.fill(); } ctx.beginPath(); ctx.arc(0.12 * s, -0.32 * s, 0.13 * s, 0, TAU); ctx.fill(); ctx.lineWidth = 0.1 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0.06 * s, -0.2 * s); ctx.lineTo(-0.12 * s, -0.02 * s); ctx.lineTo(0.1 * s, 0.14 * s); ctx.moveTo(-0.12 * s, -0.02 * s); ctx.lineTo(-0.32 * s, 0.14 * s); ctx.stroke(); },
    timber(ctx, s) { for (const [y, w, h] of [[0.2, 0.42, 0.3], [-0.02, 0.33, 0.27], [-0.22, 0.23, 0.26]]) { ctx.beginPath(); ctx.moveTo(-w * s, y * s); ctx.lineTo(w * s, y * s); ctx.lineTo(0, (y - h) * s); ctx.fill(); } ctx.fillRect(-0.08 * s, 0.2 * s, 0.16 * s, 0.26 * s); ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.moveTo(-0.44 * s, 0.35 * s); ctx.lineTo(0.44 * s, 0.35 * s); ctx.stroke(); },
    buzz(ctx, s) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; ctx.lineTo(cos(a) * 0.34 * s, sin(a) * 0.34 * s); ctx.lineTo(cos(a + 0.2) * 0.5 * s, sin(a + 0.2) * 0.5 * s); ctx.lineTo(cos(a + 0.34) * 0.34 * s, sin(a + 0.34) * 0.34 * s); } ctx.closePath(); ctx.moveTo(0.12 * s, 0); ctx.arc(0, 0, 0.12 * s, 0, TAU, true); ctx.fill('evenodd'); },
    cord(ctx, s) { ctx.lineWidth = 0.09 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-0.46 * s, 0.34 * s); ctx.quadraticCurveTo(-0.1 * s, 0.5 * s, 0, 0.1 * s); ctx.quadraticCurveTo(0.08 * s, -0.22 * s, 0.26 * s, -0.24 * s); ctx.stroke(); ctx.lineWidth = 0.2 * s; ctx.beginPath(); ctx.moveTo(0.2 * s, -0.42 * s); ctx.lineTo(0.36 * s, -0.08 * s); ctx.stroke(); },
    bang(ctx, s) { ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, r = i % 2 ? 0.2 : 0.36; ctx.lineTo((0.16 + cos(a) * r) * s, sin(a) * r * s); } ctx.closePath(); ctx.fill(); ctx.fillRect(-0.5 * s, -0.12 * s, 0.28 * s, 0.24 * s); ctx.beginPath(); ctx.arc(0.02 * s, -0.36 * s, 0.09 * s, 0, TAU); ctx.arc(-0.14 * s, 0.34 * s, 0.07 * s, 0, TAU); ctx.fill(); },
    throttle(ctx, s) { ctx.lineWidth = 0.09 * s; ctx.beginPath(); ctx.arc(0, 0.12 * s, 0.42 * s, PI * 1.0, TAU); ctx.stroke(); ctx.lineWidth = 0.05 * s; ctx.beginPath(); for (let i = 1; i < 6; i++) { const a = PI + (i * PI) / 6; ctx.moveTo(cos(a) * 0.3 * s, 0.12 * s + sin(a) * 0.3 * s); ctx.lineTo(cos(a) * 0.4 * s, 0.12 * s + sin(a) * 0.4 * s); } ctx.stroke(); ctx.lineWidth = 0.1 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0.12 * s); ctx.lineTo(0.3 * s, -0.06 * s); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0.12 * s, 0.09 * s, 0, TAU); ctx.fill(); },
  };

  SL.RevaArt = { OAK, pal, hash, path, inked, BAR, barLen, saw, root, toggle, cord, tip, pony, sparks, dust, chips, puff, grind, Bit, arc, pine, stump, round, logs, K, ICON };
})();
