/* Stick Legends — OBELUS, after the story: his coat, his pen, how he stands, and everything he can draw with one red nib.
   He's in js/story as well (story-cast.js, boss-obelus.js): this is the one you play as, and he stays out of the book's way. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, S = SL.Story, INK = SL.INK, P = SL.P, TAU = Math.PI * 2, { sin, cos, abs, min, max, PI } = Math, rnd = SL.Doodle.rnd, E = U.ease;
  if (!S || !S.drag) return;
  const { poly, line, disc, pen, drag } = S;

  // ---------------- what colour everything is (a skin brings its own: def.OB) ----------------
  const PAL = {
    page: '#fffdf4', shade: '#e6e0d0', edge: INK, wr: 'rgba(70,66,74,0.6)', mask: '#ffffff', fold: 'rgba(28,27,31,0.28)', strip: '#fffef9', rule: 'rgba(90,140,205,0.4)', letters: INK,
    red: '#d3101c', rgb: '211,16,28', hot: '#ff4a50', hrgb: '255,74,80', pale: '#ffd9d6', prgb: '255,217,214', dark: '#6b0a10',
    shaft: '#2b2932', band: '#d8b04a', knob: '#d8b04a', dot: '#2c9b52', tag: '#ffd95a',
  };
  const pal = (f) => { const d = f && (f.def || f); return (d && d.OB) || PAL; };

  // ---------------- how he stands ----------------
  const K = {
    idle: P(-0.03, -0.03, 0.34, 0.5, -0.42, 0.55, 0.1, -0.06, -0.14, -0.06, 0, 0, 0, 0.72),
    look: P(0.04, 0.12, 0.62, 1.1, -0.42, 0.7, 0.16, -0.08, -0.16, -0.08, 0, 0, 0, -0.5),
    cutin: P(-0.1, -0.05, 1.9, 0.5, -0.5, 0.6, 0.3, -0.15, -0.3, -0.1, 0, 0, 0, 0.4),
    raise: P(-0.12, -0.2, 2.5, 0.3, -0.5, 0.6, 0.2, -0.12, -0.3, -0.1, 0, 0, 0, 0.5),
    write: P(0.2, 0.2, 1.2, 0.5, -0.2, 0.4, 0.2, -0.14, -0.2, -0.08, 0, 0, 0, -0.1),
    // the string
    pokeW: P(-0.14, -0.04, -0.6, 1.8, 0.7, 1.2, 0.24, -0.36, -0.42, -0.16, 0, -8, 0, 0.3),
    poke: P(0.36, -0.24, 1.5, 0.04, -1.0, 0.6, 0.95, -0.85, -0.78, -0.08, 0, 14, 5, 0.02),
    downW: P(-0.2, -0.1, 2.7, 0.5, 0.4, 1.0, 0.25, -0.35, -0.42, -0.2, 0, -4, 0, 0.5),
    down: P(0.5, -0.24, 0.62, 0.08, -1.1, 0.5, 0.95, -1.05, -0.74, -0.18, 0, 12, 7, -0.1),
    back: P(0.06, -0.12, 2.25, 0.08, -0.8, 0.6, 0.62, -0.62, -0.62, -0.2, 0, 10, 3, 0.1),
    riseW: P(0.55, -0.35, -0.5, 0.3, 0.5, 1.3, 1.1, -1.5, -0.4, -0.9, 0, 0, 12, -0.4),
    rise: P(-0.26, -0.36, 2.95, 0.04, -0.95, 0.5, 0.36, -0.26, -0.56, -0.26, 0, 8, -5, 0.08),
    // off the floor
    airA: P(0.3, -0.2, 1.35, 0.05, -1.1, 0.7, 1.0, -1.5, 0.1, -1.2, 0, 0, 0, 0),
    airB: P(-0.05, -0.2, 2.5, 0.06, -0.9, 0.7, 0.8, -1.3, -0.1, -1.0, 0, 0, 0, 0.1),
    airW: P(-0.35, -0.3, 3.0, 0.5, 2.6, 0.7, 0.9, -1.6, 0.2, -1.5, 0, 0, 0, 0.4),
    airC: P(0.75, 0.1, 0.55, 0.05, 0.3, 0.3, 0.5, -1.3, -0.5, -0.8, 0, 0, 0, 0),
    // the rest
    lineW: P(0.1, -0.2, -1.2, 0.7, 0.6, 1.2, 0.9, -1.2, -0.8, -0.5, 0, -6, 8, -0.3),
    lineD: P(0.95, -0.75, 1.75, 0.02, -1.6, 0.2, 1.05, -1.35, -1.1, -0.2, 0, 8, 6, 0),
    lineE: P(0.3, -0.1, -1.25, 0.1, 0.7, 0.8, 1.1, -1.1, -0.75, -0.3, 0, 0, 8, 0),
    call: P(-0.06, -0.12, 1.7, 0.2, 1.5, 0.25, 0.24, -0.14, -0.32, -0.12, 0, 0, 0, 1.3),
    shut: P(0.12, 0.05, 1.3, 1.5, 1.2, 1.6, 0.36, -0.3, -0.36, -0.2, 0, 0, 0, 1.2),
    throwW: P(-0.25, -0.15, 0.5, 0.6, 2.8, 0.9, 0.25, -0.25, -0.45, -0.2, 0, -4, 0, 0.6),
    throwE: P(0.42, -0.25, -0.6, 0.6, 1.45, 0.05, 0.85, -0.8, -0.75, -0.1, 0, 8, 4, 0.6),
    ward: P(-0.08, 0.02, 1.35, 1.35, -0.6, 0.6, 0.28, -0.2, -0.36, -0.12, 0, 0, 0, 0.42),
    slamW: P(-0.35, -0.3, 2.95, 0.35, 2.7, 0.5, 0.2, -0.2, -0.5, -0.2, 0, -4, -4, 0.4),
    slam: P(0.7, -0.1, 0.8, 0.05, 0.6, 0.2, 1.1, -1.4, -0.7, -0.4, 0, 8, 14, 0.1),
    bow: P(0.55, 0.5, 0.5, 0.9, -0.5, 0.7, 0.12, -0.1, -0.14, -0.1, 0, 0, 0, 0.9),
    cap: P(-0.04, 0.12, 1.0, 1.35, 0.85, 1.6, 0.1, -0.06, -0.14, -0.06, 0, 0, 0, 0.6),
    away: P(-0.04, 0.05, -0.2, 0.3, -0.35, 0.4, 0.12, -0.06, -0.12, -0.06, 0, 0, 0, 0.2),
  };

  // =====================================================================
  // HIM
  // =====================================================================
  const writing = (x, B, X, Y, w, n, gap, sk, sd, k) => { for (let i = 0; i < n; i++) { const a = rnd(i + sd, 3), L = w * (0.62 + 0.36 * abs(a)), y = Y + i * gap, x0 = X + sk * i; line(x, [x0, y, x0 + L * 0.42, y + 0.5, x0 + L, y], 1.5 * k, B.wr); if (abs(rnd(i + sd, 8)) > 0.55) line(x, [x0 - 2, y + 0.4, x0 + L + 2, y - 0.6], 2.4 * k, B.red); } };
  const DECOR = {
    back(x, pup, J) {
      const B = pal(pup.def), s = J.s, d = J.facing, L = drag(pup, J), n = J.neck, h = J.hip, lag = -L.v * 0.05, up = U.clamp(L.u * 0.04, -30, 30), t = pup.t, bx = h.x + lag, by = h.y + 46 * s - abs(lag) * 0.18 - max(0, up), W = 24 * s, fl = 7 * sin(t * 1.7);
      const Q = [n.x - d * 9 * s, n.y + 2 * s, n.x - d * 13 * s, (n.y + h.y) / 2, h.x - d * 16 * s + lag * 0.3, h.y, bx - d * W * 1.15 + fl * 0.6, by - 4 * s]; for (let i = 1; i <= 6; i++) { const u = i / 6; Q.push(bx - d * W * 1.15 + d * W * 2.1 * u + fl * (0.6 - u * 0.4), by + (i % 2 ? 9 : 1) * s + rnd(i, 4) * 3 * s); } Q.push(h.x + d * 12 * s + lag * 0.3, h.y, n.x + d * 6 * s, n.y + 3 * s);
      poly(x, Q, B.shade, 3.2 * s, B.edge); x.save(); x.beginPath(); for (let i = 0; i < Q.length; i += 2) (i ? x.lineTo(Q[i], Q[i + 1]) : x.moveTo(Q[i], Q[i + 1])); x.clip(); writing(x, B, bx - W, h.y + 8 * s, W * 1.9, 6, 8 * s, 0, 3, s); line(x, [h.x - d * 4 * s, h.y, bx - d * 5 * s, by + 12 * s], 1.6 * s, B.fold); x.restore();
    },
    hair(x, pup, J) {
      const B = pal(pup.def), s = J.s, d = J.facing, L = drag(pup, J), n = J.neck, h = J.hip, lag = -L.v * 0.04, t = pup.t, fl = 5 * sin(t * 1.9 + 1), H = J.head, u = J.up, fw = J.fw, at = (a, b) => [H.x + fw.x * a * s + u.x * b * s, H.y + fw.y * a * s + u.y * b * s];
      // the front of the coat, open down the middle
      const hemA = [h.x + lag * 0.9 - d * 4 * s + fl * 0.4, h.y + 40 * s], hemB = [h.x + lag - d * 22 * s + fl * 0.6, h.y + 43 * s];
      poly(x, [n.x - d * 10 * s, n.y + 1 * s, n.x - d * 2 * s, n.y + 5 * s, h.x - d * 5 * s, h.y - 2 * s, ...hemA, ...hemB, h.x - d * 15 * s, h.y], B.page, 3.2 * s, B.edge); writing(x, B, h.x + lag * 0.6 - (d > 0 ? 19 : -3) * s, h.y + 7 * s, 14 * s, 4, 7 * s, lag * 0.06, 11, s);
      // six dots along the hem. Somebody once told him to stay
      for (let i = 0; i < 6; i++) { const k = (i + 0.7) / 6.4; disc(x, U.lerp(hemB[0], hemA[0], k), U.lerp(hemB[1], hemA[1], k) - 4.2 * s, 1.35 * s, B.dot); }
      // the tie
      const tx = n.x + d * 2 * s, ty = n.y + 7 * s, sw = d * lag * 0.03 + sin(t * 2.2) * 1.2 * s; for (const [w, c] of [[8 * s, INK], [4.6 * s, B.red]]) { pen(x, w, c); x.beginPath(); x.moveTo(tx, ty - 1 * s); x.lineTo(tx + sw, ty + 25 * s); x.moveTo(tx - 6.5 * s, ty + 6 * s); x.lineTo(tx + 6.5 * s, ty + 6 * s); x.stroke(); }
      // a red collar on his belt that isn't his, with the tag still on it
      const cx = h.x + d * 8 * s, cy = h.y + 3 * s, j = 0.5 * sin(t * 3.1) + lag * 0.02; for (const [w, c] of [[5.6 * s, INK], [3 * s, B.red]]) { pen(x, w, c); x.beginPath(); x.ellipse(cx, cy + 4 * s, 4.6 * s, 6 * s, 0, 0, TAU); x.stroke(); } disc(x, cx + sin(j) * 5 * s, cy + 13 * s, 2.9 * s, B.tag, 1.7 * s);
      // collar up round his ears, and the mask
      const c2 = at(3, -14); poly(x, [...at(-13, -9), ...at(-9, 3), ...c2], B.page, 2.6 * s, B.edge); poly(x, [...at(10, -7), ...at(12, 1), ...c2], B.page, 2.6 * s, B.edge);
      const a = Math.atan2(u.x, -u.y); x.save(); x.translate(H.x + fw.x * 3 * s, H.y + fw.y * 3 * s); x.rotate(a); x.beginPath(); for (let i = 0; i <= 18; i++) { const q = (i / 18) * TAU, k = 1 + 0.03 * rnd(i % 18, 6), px = cos(q) * 11.4 * k * s, py = sin(q) * 14.6 * k * s - 1 * s; if (i) x.lineTo(px, py); else x.moveTo(px, py); } x.closePath(); x.fillStyle = B.mask; x.fill(); pen(x, 3.2 * s, B.edge); x.stroke();
      pen(x, 1.3 * s, B.fold); x.beginPath(); x.moveTo(-7 * s, -8 * s); x.lineTo(6 * s, -8.6 * s); x.moveTo(-7 * s, 8 * s); x.lineTo(5 * s, 7.4 * s); x.stroke(); const hot = pup.fx && pup.fx.hot || 0; if (hot > 0) { x.globalAlpha *= hot; line(x, [-9.4 * d * s, 5.4 * s, 9.6 * d * s, -5.8 * s], 9 * s, 'rgba(' + B.hrgb + ',0.4)'); x.globalAlpha /= hot || 1; } line(x, [-9.4 * d * s, 5.4 * s, 9.6 * d * s, -5.8 * s], 3.8 * s, B.red); x.restore();
    },
    weapon(x, pup, J) {
      const f = pup.fx || {}, B = pal(pup.def), s = J.s; if (f.nopen) return; const h = J.hF, a = Math.atan2(J.tip.y - h.y, J.tip.x - h.x), L = 66 * s, Bk = 44 * s, ca = cos(a), sa = sin(a), T = (l, w) => [h.x + ca * l - sa * w, h.y + sa * l + ca * w]; J.nib = { x: h.x + ca * L, y: h.y + sa * L };
      if (B.pencil) {
        // cut with a knife: three faces, bare wood, and a blunt end that's been chewed
        poly(x, [...T(-Bk, -4.4 * s), ...T(L - 24 * s, -4.8 * s), ...T(L - 24 * s, 4.8 * s), ...T(-Bk, 4.4 * s)], B.shaft, 3 * s); line(x, [...T(-Bk + 9 * s, -1.5 * s), ...T(L - 25 * s, -1.6 * s)], 1.5 * s, 'rgba(255,255,255,0.5)'); line(x, [...T(-Bk + 9 * s, 2.2 * s), ...T(L - 25 * s, 2.4 * s)], 1.6 * s, 'rgba(28,27,31,0.3)');
        poly(x, [...T(L - 24 * s, -4.8 * s), ...T(L - 9 * s, -2.4 * s), ...T(L - 9 * s, 2.4 * s), ...T(L - 24 * s, 4.8 * s), ...T(L - 21 * s, 0)], '#f3dcb4', 2.4 * s); poly(x, [...T(L - 10 * s, -2.8 * s), ...T(L, 0), ...T(L - 10 * s, 2.8 * s)], B.red, 2.2 * s); poly(x, [...T(-Bk - 2 * s, -4.8 * s), ...T(-Bk + 7 * s, -4.8 * s), ...T(-Bk + 7 * s, 4.8 * s), ...T(-Bk - 2 * s, 4.8 * s)], B.band, 2.2 * s); disc(x, ...T(-Bk - 5 * s, 0), 4.6 * s, '#ff9fb0', 2.2 * s); return;
      }
      poly(x, [...T(-Bk, -3.2 * s), ...T(L - 30 * s, -4.6 * s), ...T(L - 30 * s, 4.6 * s), ...T(-Bk, 3.2 * s)], B.shaft, 3 * s); poly(x, [...T(L - 38 * s, -5.4 * s), ...T(L - 26 * s, -5.8 * s), ...T(L - 26 * s, 5.8 * s), ...T(L - 38 * s, 5.4 * s)], B.band, 2.4 * s); poly(x, [...T(L - 26 * s, -5.4 * s), ...T(L - 13 * s, -6.4 * s), ...T(L, 0), ...T(L - 13 * s, 6.4 * s), ...T(L - 26 * s, 5.4 * s)], B.red, 2.6 * s); line(x, [...T(L - 18 * s, 0), ...T(L - 2 * s, 0)], 1.4 * s, B.pale); disc(x, ...T(-Bk, 0), 4.4 * s, B.knob, 2.2 * s); line(x, [...T(-Bk + 8 * s, -1.6 * s), ...T(L - 44 * s, -2.2 * s)], 1.5 * s, 'rgba(255,255,255,0.4)');
    },
  };

  // =====================================================================
  // WHAT HE CAN DO WITH A NIB
  // =====================================================================
  /** something drawn for a while: o: { life, layer, draw(ctx, t, k), update(dt), end() }  k: 0..1 of its life */
  class Mark {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.t = 0; this.f = f; this.life = 1; Object.assign(this, o); if (o.draw) { this.paint = o.draw; delete this.draw; } }
    update(dt, m) { this.t += dt; if (this.step) this.step(dt, m || this.f.m); if (this.t >= this.life && !this.dead) { this.dead = true; if (this.end) this.end(m || this.f.m); } }
    draw(ctx) { ctx.save(); this.paint(ctx, this.t, this.t / this.life); ctx.restore(); }
  }
  /** one stroke of the nib along points (a curve through them), fat in the middle, going on fast and drying from where it started.
      o: { w, grow, hold, fade, col, edge, layer, line: no taper (ruled) } */
  function stroke(f, pts, o) {
    const B = pal(f), q = Object.assign({ w: 15, grow: 0.055, hold: 0.07, fade: 0.17, col: B.red, edge: INK, layer: 'front', taper: 1 }, o), n = 18, C = [];
    // the curve, once
    const at = pts.length === 4 ? (u) => [U.lerp(pts[0], pts[2], u), U.lerp(pts[1], pts[3], u)] : (u) => { const v = 1 - u; return [v * v * pts[0] + 2 * u * v * pts[2] + u * u * pts[4], v * v * pts[1] + 2 * u * v * pts[3] + u * u * pts[5]]; };
    const sd = Math.floor(Math.random() * 90); for (let i = 0; i <= n; i++) { const u = i / n, a = at(max(0, u - 0.02)), b = at(min(1, u + 0.02)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, p = at(u); C.push([p[0], p[1], -dy / l, dx / l, q.taper ? Math.pow(sin(PI * (0.06 + 0.9 * u)), 0.7) : 1 - 0.12 * rnd(i + sd, 2)]); }
    const band = (ctx, a, b, w) => { const i0 = a * n, i1 = b * n, A = [], Z = []; const put = (k) => { const i = min(n - 1, Math.floor(k)), r = k - i, c = C[i], e = C[i + 1], X = U.lerp(c[0], e[0], r), Y = U.lerp(c[1], e[1], r), nx = c[2], ny = c[3], h = U.lerp(c[4], e[4], r) * w / 2; A.push(X + nx * h, Y + ny * h); Z.push(X - nx * h, Y - ny * h); }; put(i0); for (let i = Math.ceil(i0 + 0.001); i < i1; i++) put(i); put(i1); ctx.beginPath(); for (let i = 0; i < A.length; i += 2) (i ? ctx.lineTo(A[i], A[i + 1]) : ctx.moveTo(A[i], A[i + 1])); for (let i = Z.length - 2; i >= 0; i -= 2) ctx.lineTo(Z[i], Z[i + 1]); ctx.closePath(); };
    return f.m.addEnt(new Mark(f, { layer: q.layer, life: q.grow + q.hold + q.fade, draw(ctx, t) {
      const b = E.out(U.clamp(t / q.grow, 0.02, 1)), z = U.clamp((t - q.grow - q.hold) / q.fade, 0, 1), a = z * z; if (b - a < 0.02) return; const w = q.w * (1 - 0.45 * z); ctx.lineJoin = 'round'; band(ctx, a, b, w); if (q.edge) { ctx.strokeStyle = q.edge; ctx.lineWidth = 5; ctx.stroke(); } ctx.fillStyle = q.col; ctx.fill(); if (w > 9) { band(ctx, a + (b - a) * 0.12, b - (b - a) * 0.08, w * 0.26); ctx.fillStyle = q.lit || B.pale; ctx.fill(); }
    } }));
  }
  /** the mark itself, point down at (x, y), h tall */
  const BLADE = [[0, 0], [30, -86], [25, -426], [70, -416], [128, -434], [140, -466], [128, -500], [70, -486], [23, -478], [16, -566], [31, -592], [24, -630], [0, -646]];
  function dagger(ctx, x, y, h, col, a, lw) {
    ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); const s = h / 646; ctx.scale(s, s); ctx.beginPath(); BLADE.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); for (let i = BLADE.length - 2; i > 0; i--) ctx.lineTo(-BLADE[i][0], BLADE[i][1]); ctx.closePath(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = (lw === undefined ? 4 : lw) / s * 1.7; ctx.stroke(); ctx.fillStyle = col; ctx.fill();
    // the light down one side of it
    ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(-19, -92); ctx.lineTo(-15, -414); ctx.lineTo(0, -414); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  /** a drop or two of ink. It isn't blood: it's what he uses */
  function ink(f, x, y, n, dir, v) { S.fx.splat(x, y, n, { m: f.m, col: [pal(f).red, pal(f).red, pal(f).red, INK], dir: dir || 0, v: (v || 1) * 0.72 }); }
  /** him going, and him being somewhere else: a man-high splash that closes up */
  function blotOut(f, x, y, up) { const B = pal(f), sd = Math.floor(Math.random() * 99); f.m.addEnt(new Mark(f, { life: 0.26, draw(ctx, t, k) { const w = (up ? E.out(min(1, k * 2.2)) : 1) * (1 - k) * 34, h = 66 * (1 - k * 0.4); ctx.translate(x, y - 58); for (const [g, c] of up ? [[4, INK], [0, B.red]] : [[0, INK]]) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i <= 16; i++) { const a = (i / 16) * TAU, r = 1 + 0.3 * rnd((i % 16) + sd, 4); ctx.lineTo(cos(a) * (w + g) * r, sin(a) * (h + g) * r); } ctx.fill(); } } })); ink(f, x, y - 58, 4, 0, 0.9); }
  /** loose sheets off his coat */
  function sheets(f, x, y, n, v) { const B = pal(f), L = []; for (let i = 0; i < n; i++) L.push({ x: x + U.rand(-16, 16), y: y + U.rand(-34, 30), vx: U.rand(-260, 260) * (v || 1), vy: U.rand(-420, -60) * (v || 1), a: U.rand(0, TAU), va: U.rand(-7, 7), s: U.rand(6, 12), w: U.rand(0, 6), l: Math.random() < 0.4 }); f.m.addEnt(new Mark(f, { life: 1.1, step(dt) { for (const p of L) { p.vy = min(150, p.vy + 560 * dt); p.vx *= 1 - 1.8 * dt; p.x += (p.vx + sin(this.t * 5 + p.w) * 60) * dt; p.y = min(-2, p.y + p.vy * dt); p.a += p.va * dt; } }, draw(ctx, t, k) { ctx.globalAlpha = U.clamp((1 - k) * 3, 0, 1); for (const p of L) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, 0.55 + 0.45 * sin(t * 7 + p.w)); poly(ctx, [-p.s, -p.s * 1.3, p.s, -p.s * 1.3, p.s, p.s * 1.3, -p.s, p.s * 1.3], B.page, 2.2); if (p.l) line(ctx, [-p.s * 0.7, 0, p.s * 0.7, 0], 2.2, B.red); ctx.restore(); } } })); }
  /** a word with a line through it, floating off: what they were trying to do */
  function struck(f, x, y, str, size) { if (SL.Settings.get('hideCallouts')) return; const B = pal(f); f.m.addEnt(new Mark(f, { life: 0.95, draw(ctx, t, k) { ctx.translate(x, y - 34 * E.out(k)); ctx.globalAlpha = U.clamp((1 - k) * 3, 0, 1); ctx.font = (size || 26) + 'px ' + S.FONTS.FELL; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = B.strip; ctx.strokeText(str, 0, 0); ctx.fillStyle = B.letters; ctx.fillText(str, 0, 0); const w = ctx.measureText(str).width / 2 + 9, u = E.out(U.clamp((t - 0.08) / 0.1, 0, 1)); if (u > 0) line(ctx, [-w, -6, U.lerp(-w, w, u), -9], 5, B.red); } })); }

  // ---------------- icons ----------------
  const ICONS = {
    line(c, s) { c.lineWidth = 0.05 * s; for (const y of [-0.2, 0.22]) { c.beginPath(); c.moveTo(-0.3 * s, y * s); c.lineTo(0.3 * s, y * s); c.stroke(); } c.lineWidth = 0.12 * s; c.beginPath(); c.moveTo(-0.46 * s, 0.08 * s); c.lineTo(0.46 * s, -0.08 * s); c.stroke(); },
    caret(c, s) { c.lineWidth = 0.12 * s; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-0.3 * s, 0.3 * s); c.lineTo(0, -0.34 * s); c.lineTo(0.3 * s, 0.3 * s); c.stroke(); },
    brackets(c, s) { c.lineWidth = 0.1 * s; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 0.2 * s, -0.38 * s); c.lineTo(d * 0.4 * s, -0.38 * s); c.lineTo(d * 0.4 * s, 0.38 * s); c.lineTo(d * 0.2 * s, 0.38 * s); c.stroke(); } c.beginPath(); c.arc(0, 0, 0.1 * s, 0, TAU); c.fill(); },
    note(c, s) { c.lineWidth = 0.11 * s; c.beginPath(); c.moveTo(0, -0.42 * s); c.lineTo(0, 0.2 * s); c.moveTo(-0.24 * s, -0.17 * s); c.lineTo(0.24 * s, -0.17 * s); c.stroke(); c.beginPath(); c.moveTo(-0.09 * s, 0.14 * s); c.lineTo(0.09 * s, 0.14 * s); c.lineTo(0, 0.46 * s); c.closePath(); c.fill(); },
    bar(c, s) { c.fillRect(-0.42 * s, -0.12 * s, 0.84 * s, 0.24 * s); c.lineWidth = 0.05 * s; for (const y of [-0.32, 0.32]) { c.beginPath(); c.moveTo(-0.4 * s, y * s); c.lineTo(0.26 * s, y * s); c.stroke(); } },
    ult(c, s) { c.lineWidth = 0.07 * s; c.beginPath(); c.arc(0, -0.16 * s, 0.17 * s, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(0, 0.02 * s); c.lineTo(0, 0.24 * s); c.moveTo(-0.2 * s, 0.1 * s); c.lineTo(0.2 * s, 0.1 * s); c.moveTo(-0.15 * s, 0.44 * s); c.lineTo(0, 0.24 * s); c.lineTo(0.15 * s, 0.44 * s); c.stroke(); c.lineWidth = 0.12 * s; c.beginPath(); c.moveTo(-0.44 * s, 0.24 * s); c.lineTo(0.44 * s, -0.24 * s); c.stroke(); },
  };

  /** before you've read the book through to the end: a note number, and nobody saying whose */
  function lockedMark(ctx, x, y, r, t) {
    ctx.save(); const b = 5 * sin(t * 1.6); ctx.translate(x, y + b); const g = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 1.7); g.addColorStop(0, 'rgba(211,16,28,0.28)'); g.addColorStop(1, 'rgba(211,16,28,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.7, 0, TAU); ctx.fill();
    dagger(ctx, 0, r * 1.12, r * 2.2, PAL.red, 0.03 * sin(t * 1.1)); ctx.restore();
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 0.9, y + r * 1.42); ctx.lineTo(x + r * 0.9, y + r * 1.42); ctx.stroke(); ctx.restore();
  }

  SL.Obelus = { PAL, pal, K, DECOR, ICONS, Mark, stroke, dagger, ink, blotOut, sheets, struck, lockedMark, writing };
})();
