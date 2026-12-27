/* =====================================================================
   THE DECIDER's art. Nobody tweens him. Every movement he has is a run of
   separate drawings, held for a couple of ticks each, the old way:

     C(hip, neck, [head tilt, squash], hand, hand, foot, foot, extras)

   is one drawing. S.<name> is a strip of them: [ticks, drawing] in order.
   (Feet at 0,0, facing right, y goes up the page as it goes down.)

   The junk in his bag is at the bottom. The rest of him's in dither.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, P = SL.P, PO = SL.POSES, E = U.ease, { sin, cos, min, max, abs, PI, floor, round, atan2, hypot, sqrt } = Math, TAU = PI * 2;
  const PAL = {
    stick: true, edge: '#fffdf6', ink: '#141416', skin: '#fffefa', skinD: '#dedcd4', coat: '#eeb02e', coatD: '#c98613', coatL: '#ffd56b', legs: '#141416', shoeF: '#9c2348', shoeB: '#771a38', sole: '#fff8e8', pack: '#7f4d9c', packD: '#5b3274', packL: '#a978c6', white: '#ffffff', tape: '#f2a28a', mouth: '#8c2f3a', hair: '#141416',
    red: '#e5533d', redD: '#a8301f', cream: '#fff4d9', teal: '#36b59c', steel: '#cfd9de', steelD: '#8fa0a9', wood: '#b9793f', fish: '#5fa9c9', fishD: '#397b9b', fishL: '#bfe3ef', ball: '#4f5fc4', ballL: '#8f9cf0', box: '#d9a066', boxD: '#a8713d', gold: '#ffcf3a', soot: '#2b2a30',
  };
  // =====================================================================
  // THE PEN
  // =====================================================================
  const path = (c, V, open) => { c.beginPath(); V.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (!open) c.closePath(); };
  const ink = (c, B, fill, lw) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw !== 0) { c.strokeStyle = B.ink; c.lineWidth = lw || 3; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
  const oval = (c, x, y, rx, ry, a) => { c.beginPath(); c.ellipse(x, y, max(0.1, rx), max(0.1, ry), a || 0, 0, TAU); };
  const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r || 0); };
  const put = (c, x, y, a, s, fn) => { c.save(); c.translate(x, y); if (a) c.rotate(a); if (s !== undefined && s !== 1) c.scale(Array.isArray(s) ? s[0] : s, Array.isArray(s) ? s[1] : s); fn(c); c.restore(); };
  const line = (c, B, V, w, col) => { path(c, V, true); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col || B.ink; c.lineWidth = w; c.stroke(); };
  /** a smear: fat where it's going, nothing where it's been */
  function smear(c, V, w, col, a) {
    const n = 14, L = [], R = [], q = (t) => { const m = 1 - t; return V.length > 2 ? [m * m * V[0][0] + 2 * m * t * V[1][0] + t * t * V[2][0], m * m * V[0][1] + 2 * m * t * V[1][1] + t * t * V[2][1]] : [U.lerp(V[0][0], V[1][0], t), U.lerp(V[0][1], V[1][1], t)]; };
    for (let i = 0; i <= n; i++) { const t = i / n, p = q(t), p2 = q(min(1, t + 0.02)), p0 = q(max(0, t - 0.02)), dx = p2[0] - p0[0], dy = p2[1] - p0[1], l = hypot(dx, dy) || 1, r = (w / 2) * Math.pow(t, 0.8); L.push([p[0] - (dy / l) * r, p[1] + (dx / l) * r]); R.unshift([p[0] + (dy / l) * r, p[1] - (dx / l) * r]); }
    c.save(); c.globalAlpha *= a === undefined ? 1 : a; path(c, L.concat(R)); c.fillStyle = col; c.fill(); c.restore();
  }

  // =====================================================================
  // ONE DRAWING
  // =====================================================================
  const C = (hip, nk, hd, hF, hB, fF, fB, o) => Object.assign({ hip, nk, hd: hd || [0, 1], hF, hB, fF, fB, f: 'ok' }, o);
  const AL = 37, LL = 42;
  const elbow = (ax, ay, bx, by, L, b) => { const dx = bx - ax, dy = by - ay, d = hypot(dx, dy) || 1, h = sqrt(max(0, L * L - d * d)) / 2; return [(ax + bx) / 2 - (dy / d) * h * b, (ay + by) / 2 + (dx / d) * h * b]; };
  /** where everything on it is */
  function joints(G) {
    if (G.J) return G.J; const [hx, hy] = G.hip, [nx, ny] = G.nk, l = hypot(nx - hx, ny - hy) || 1, ta = atan2(nx - hx, hy - ny), a = ta * 0.4 + G.hd[0], sq = G.hd[1] || 1, r = 19 * sq, hx2 = nx + sin(a) * r + (G.hd[2] || 0), hy2 = ny - cos(a) * r + (G.hd[3] || 0), sx = nx - ((nx - hx) / l) * 5, sy = ny - ((ny - hy) / l) * 5, an = (f) => [f[0] - 6 * sin(f[2] || 0) * -1, f[1] - 6 * cos(f[2] || 0)];
    const aF = an(G.fF), aB = an(G.fB), eF = G.eF || elbow(sx, sy, G.hF[0], G.hF[1], AL, G.bF === undefined ? 1 : G.bF), eB = G.eB || elbow(sx, sy, G.hB[0], G.hB[1], AL, G.bB === undefined ? 1 : G.bB), kF = G.kF || elbow(hx, hy, aF[0], aF[1], LL, G.lF === undefined ? -1 : G.lF), kB = G.kB || elbow(hx, hy, aB[0], aB[1], LL, G.lB === undefined ? -1 : G.lB);
    return (G.J = { hx, hy, nx, ny, ta, a, sq, hx2, hy2, sx, sy, aF, aB, eF, eB, kF, kB, l });
  }
  const noodle = (c, a, e, b) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(e[0] + (e[0] - mx) * 0.65, e[1] + (e[1] - my) * 0.65, b[0], b[1]); };
  const bone = (c, a, e, b, w, col) => { c.lineCap = c.lineJoin = 'round'; noodle(c, a, e, b); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };

  const TW = 4.4, /** a limb in one stroke of the pen: it goes round the corner instead of stopping at it */
    stroke = (c, a, e, b, w, col) => { const l = min(hypot(e[0] - a[0], e[1] - a[1]), hypot(b[0] - e[0], b[1] - e[1])); c.beginPath(); c.moveTo(a[0], a[1]); if (l > 2) c.arcTo(e[0], e[1], b[0], b[1], min(5, l * 0.4)); c.lineTo(b[0], b[1]); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.stroke(); },
    twig = (c, B, a, e, b) => { if (B.pen) { stroke(c, a, e, b, TW, B.legs); return; } line(c, B, [a, e, b], TW, B.legs); };
  /** the pale edge goes under all of him at once, so the lines still meet */
  const halo = (c, B, J, G) => { const s = [J.sx, J.sy], h = [J.hx, J.hy]; for (const V of [[s, J.eB, G.hB], [s, J.eF, G.hF], [h, J.kB, J.aB], [h, J.kF, J.aF], [h, [J.nx, J.ny]]]) if (B.pen && V.length > 2) stroke(c, V[0], V[1], V[2], TW + 3, B.edge); else line(c, B, V, TW + 3, B.edge); };

  function shoe(c, B, f, col) {
    if (B.pen) { put(c, f[0], f[1], f[2] || 0, f[3] || 1, () => { const V = [[-5, -7], [0, -2.2], [12, -8.6]]; line(c, B, V, TW + 3, B.edge); line(c, B, V, TW, B.legs); }); return; } // (he ticks wherever he treads)
    put(c, f[0], f[1], f[2] || 0, (f[3] || 1) * (B.stick ? 0.84 : 1), () => { c.beginPath(); c.moveTo(-7, -2); c.lineTo(-7, -9); c.quadraticCurveTo(-3, -12, 2, -9.5); c.quadraticCurveTo(13, -8.5, 14, -2); c.closePath(); ink(c, B, col, 2.8); box(c, -8.4, -3, 23.4, 4, 2); ink(c, B, B.sole, 2.2); line(c, B, [[1, -8], [4, -5.6]], 1.7, B.sole); line(c, B, [[4, -8.4], [7, -5.8]], 1.7, B.sole); });
  }
  function hand(c, B, h, e, k) {
    if (B.stick) return;
    const a = atan2(h[1] - e[1], h[0] - e[0]); put(c, h[0], h[1], a, 1, () => {
      if (k === 'open' || k === 'splay') { const s = k === 'splay' ? 0.72 : 0.42; for (const i of [-1, 0, 1]) { line(c, B, [[2, i * 2], [2 + cos(i * s) * 9.5, sin(i * s) * 9.5]], 6.4); } line(c, B, [[0, -3], [2, -9]], 6.2); oval(c, 0.5, 0, 5.4, 5.4); ink(c, B, B.skin, 2.6); for (const i of [-1, 0, 1]) line(c, B, [[2, i * 1.8], [2 + cos(i * s) * 9.2, sin(i * s) * 9.2]], 3, B.skin); line(c, B, [[0, -3], [2, -8.6]], 3, B.skin); }
      else if (k === 'point') { line(c, B, [[2, -1], [13, -1.4]], 6.6); oval(c, 0, 0, 5.6, 5.4); ink(c, B, B.skin, 2.6); line(c, B, [[2, -1], [13, -1.4]], 3.2, B.skin); }
      else if (k === 'thumb') { oval(c, 0, 0, 6, 5.6); ink(c, B, B.skin, 2.6); c.rotate(-a); line(c, B, [[0, -3], [0, -12]], 6.8); line(c, B, [[0, -2], [0, -11.6]], 3.3, B.skin); }
      else { oval(c, 0.5, 0, 6.2, 5.6); ink(c, B, B.skin, 2.6); line(c, B, [[2.4, -2.6], [4.6, 1.6]], 1.7); }
    });
  }
  const arm = (c, B, J, e, h, k, back) => { const s = [J.sx, J.sy], w = [U.lerp(e[0], h[0], 0.62), U.lerp(e[1], h[1], 0.62)]; void w; if (B.stick) { twig(c, B, s, e, h); return; } bone(c, s, e, h, 12.4, B.ink); bone(c, s, e, h, 7.2, back ? B.coatD : B.coat); hand(c, B, h, e, k); };
  const leg = (c, B, J, k, a, f, col, back) => { if (B.stick) { twig(c, B, [J.hx, J.hy], k, a); shoe(c, B, f, col); return; } bone(c, [J.hx + (back ? -2 : 2), J.hy], k, a, 7.6, back ? B.legsB || B.legs : B.legs); shoe(c, B, f, col); };

  /** the coat: a bell with a pocket on the front */
  function coat(c, B, J, G) {
    if (B.stick) { const a = [J.hx, J.hy], b = [J.nx, J.ny], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; twig(c, B, a, m, b); return; }
    const u = J.l + 4, w = G.w || 1; put(c, J.hx, J.hy, J.ta, 1, () => {
      if (B.suit) { c.beginPath(); c.moveTo(-6, -u); c.quadraticCurveTo(-11 * w, -u * 0.5, -10 * w, 5); c.lineTo(-13 * w, 13); c.lineTo(-3, 8); c.lineTo(11 * w, 7); c.quadraticCurveTo(11 * w, -u * 0.5, 7, -u); c.closePath(); ink(c, B, B.coat, 3); path(c, [[2, -u + 1], [9, -u + 2], [9.4 * w, -u * 0.5], [5, -u * 0.36]]); c.fillStyle = B.white; c.fill(); path(c, [[1.4, -u + 1], [6.4, -u * 0.36], [1, -u * 0.55]]); ink(c, B, B.coatL, 1.6); c.fillStyle = B.gold; oval(c, 5.6, -u * 0.2, 1.7, 1.7); c.fill(); oval(c, 5.8, -u * 0.02, 1.7, 1.7); c.fill(); path(c, [[7, -u + 4], [2, -u + 0.5], [2, -u + 8]]); ink(c, B, B.red, 1.6); path(c, [[7, -u + 4], [12, -u + 1], [11.6, -u + 8]]); ink(c, B, B.red, 1.6); return; }
      c.beginPath(); c.moveTo(-6, -u); c.quadraticCurveTo(-12 * w, -u * 0.5, -13 * w, 7); c.quadraticCurveTo(0, 12, 13 * w, 6); c.quadraticCurveTo(12 * w, -u * 0.5, 7, -u); c.closePath(); ink(c, B, B.coat, 3);
      c.save(); c.clip(); c.fillStyle = B.coatD; c.beginPath(); c.moveTo(-16 * w, -u); c.lineTo(-7, -u); c.quadraticCurveTo(-7 * w, -u * 0.4, -5 * w, 12); c.lineTo(-20 * w, 12); c.fill(); c.restore();
      c.beginPath(); c.moveTo(2, -u * 0.44); c.lineTo(10.6 * w, -u * 0.44); c.lineTo(12.2 * w, 1); c.lineTo(-1, 3); c.closePath(); ink(c, B, B.coatL, 2); line(c, B, [[7, -u + 3], [7.6, -u * 0.52]], 1.8);
    });
  }
  function pack(c, B, x, y, a, s, o) {
    o = o || {}; put(c, x, y, a, s, () => {
      if (B.suit) { box(c, -13, -14, 26, 28, 5); ink(c, B, B.pack, 3); line(c, B, [[-13, -3], [13, -3]], 2.2, B.coatL); c.fillStyle = B.gold; box(c, -4, -6, 8, 7, 2); ink(c, B, B.gold, 1.8); return; }
      if (!o.shut) { line(c, B, [[-5, -14], [-11, -27]], 5.4); line(c, B, [[-5, -14], [-11, -27]], 2.6, B.wood); path(c, [[-16, -26], [-6, -30], [-5, -25], [-14, -21]]); ink(c, B, B.steel, 2); oval(c, 4, -18, 5.5, 5.5); ink(c, B, B.red, 2.2); line(c, B, [[-1, -14], [1, -24]], 4.6); line(c, B, [[-1, -14], [1, -24]], 2.2, B.teal); }
      box(c, -12, -16, 24, 33, 9); ink(c, B, B.pack, 3); box(c, -13, -17, 26, 12, 6); ink(c, B, B.packL, 2.4); box(c, -8.5, 1, 17, 12, 4); ink(c, B, B.packD, 2.2); line(c, B, [[0, -7], [0, -2]], 3, B.coatL);
    });
  }

  // ---------------- his face ----------------
  function face(c, B, f, sq) {
    const eye = (x, y, rx, ry, px, py, pr) => { oval(c, x, y, rx, ry); ink(c, B, B.white, 2.2); if (pr !== 0) { oval(c, x + px, y + py, pr || 2.2, pr || 2.4); c.fillStyle = B.ink; c.fill(); } }, brow = (x, y, a, l) => put(c, x, y, a, 1, () => line(c, B, [[-(l || 4.6), 0], [l || 4.6, 0]], 3)), mth = (V, w) => { c.beginPath(); c.moveTo(V[0], V[1]); c.quadraticCurveTo(V[2], V[3], V[4], V[5]); c.lineCap = 'round'; c.strokeStyle = B.ink; c.lineWidth = w || 2.4; c.stroke(); }, open = (x, y, rx, ry, t) => { oval(c, x, y, rx, ry); ink(c, B, B.mouth, 2.2); if (t) { c.fillStyle = B.white; box(c, x - rx * 0.7, y - ry * 0.9, rx * 1.4, ry * 0.6, 1); c.fill(); } }, arc = (x, y, r, up) => { c.beginPath(); c.arc(x, y, r, up ? PI * 1.1 : PI * 0.1, up ? PI * 1.9 : PI * 0.9); c.strokeStyle = B.ink; c.lineWidth = 2.8; c.lineCap = 'round'; c.stroke(); }; void sq;
    const X0 = 1, X1 = 10.5, Y = -3;
    if (f === 'ok') { eye(X0, Y, 4.8, 5.8, 1.6, 0); eye(X1, Y, 4, 5, 1.2, 0); brow(X0, Y - 9, -0.12); brow(X1 + 0.6, Y - 9.5, 0.18, 3.6); mth([2, 8, 7, 10, 11, 7]); }
    else if (f === 'blink') { line(c, B, [[X0 - 4, Y + 1], [X0 + 4, Y + 1]], 2.8); line(c, B, [[X1 - 3, Y + 1], [X1 + 3, Y + 1]], 2.8); brow(X0, Y - 7, -0.1); brow(X1, Y - 7.4, 0.1, 3.6); mth([2, 8, 7, 9.6, 11, 7]); }
    else if (f === 'think') { eye(X0, Y - 1, 5, 6, 1, -3); eye(X1, Y - 1, 4.2, 5.2, 0.8, -2.6); brow(X0, Y - 11.5, -0.35); brow(X1 + 1, Y - 8, 0.3, 3.8); mth([4, 9, 7, 6, 11, 9]); }
    else if (f === 'think2') { eye(X0, Y - 1, 5, 6, -2, -2.6); eye(X1, Y - 1, 4.2, 5.2, -1.8, -2.2); brow(X0, Y - 9, 0.2); brow(X1 + 1, Y - 11, -0.35, 3.8); mth([3, 8, 6, 10, 10, 8]); }
    else if (f === 'idea') { eye(X0, Y - 1, 5.6, 7, 0.6, 0, 2.4); eye(X1, Y - 1, 4.8, 6, 0.6, 0, 2.2); brow(X0, Y - 13, -0.1); brow(X1 + 1, Y - 13, 0.1, 4); open(7, 9, 4.4, 3.4, true); }
    else if (f === 'grit') { eye(X0, Y, 4.8, 5, 1.4, 0.6); eye(X1, Y, 4, 4.4, 1.2, 0.6); brow(X0, Y - 6.4, 0.38, 5); brow(X1 + 1, Y - 6.2, -0.34, 4); box(c, 1.4, 6, 11, 5.6, 2); ink(c, B, B.white, 2.2); line(c, B, [[5, 6.4], [5, 11]], 1.4); line(c, B, [[8.8, 6.4], [8.8, 11]], 1.4); }
    else if (f === 'yell') { eye(X0, Y - 1, 4.8, 4.6, 1.4, 0.4); eye(X1, Y - 1, 4, 4.2, 1.2, 0.4); brow(X0, Y - 7.4, 0.42, 5); brow(X1 + 1, Y - 7, -0.4, 4); open(7, 9, 5.6, 5.4, true); }
    else if (f === 'fear') { eye(X0 - 0.4, Y - 1, 6, 7.4, 1, 0, 1.5); eye(X1 + 0.6, Y - 1, 5.2, 6.6, 0.8, 0, 1.4); brow(X0, Y - 13, -0.4, 4); brow(X1 + 1, Y - 12.6, 0.4, 3.6); c.beginPath(); c.moveTo(2, 9); for (let i = 1; i < 6; i++) c.lineTo(2 + i * 2, 9 + (i % 2 ? -2 : 1.4)); c.strokeStyle = B.ink; c.lineWidth = 2.2; c.stroke(); }
    else if (f === 'shock') { eye(X0 - 0.6, Y - 2, 6.4, 8.4, 0.4, 0, 1.2); eye(X1 + 1, Y - 2, 5.6, 7.6, 0.4, 0, 1.2); open(7, 11, 3.6, 5); }
    else if (f === 'ow') { line(c, B, [[X0 - 4, Y - 4], [X0 + 3, Y], [X0 - 4, Y + 4]], 2.8); line(c, B, [[X1 + 4, Y - 4], [X1 - 2, Y], [X1 + 4, Y + 4]], 2.8); open(6.6, 9.4, 5, 4.4, true); }
    else if (f === 'dizzy') { for (const [x, r] of [[X0, 6], [X1 + 0.6, 5]]) { oval(c, x, Y, r, r + 0.8); ink(c, B, B.white, 2.2); c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i * 0.75, q = (i / 18) * (r - 1.4); if (i) c.lineTo(x + cos(a) * q, Y + sin(a) * q); else c.moveTo(x, Y); } c.strokeStyle = B.ink; c.lineWidth = 1.5; c.stroke(); } mth([2, 10, 5, 6, 7, 9]); mth([7, 9, 9, 12, 12, 8]); }
    else if (f === 'flat') { for (const [x, r] of [[X0, 5], [X1, 4.2]]) { oval(c, x, Y, r, r); ink(c, B, B.white, 2.2); c.save(); oval(c, x, Y, r, r); c.clip(); c.fillStyle = B.skinD; c.fillRect(x - 8, Y - 9, 16, 8.4); c.restore(); line(c, B, [[x - r, Y - 0.4], [x + r, Y - 0.4]], 2.4); oval(c, x + 1.2, Y + 1.8, 1.7, 1.7); c.fillStyle = B.ink; c.fill(); } line(c, B, [[3, 8.4], [11, 8.4]], 2.4); }
    else if (f === 'joy') { arc(X0, Y + 2, 4.4, true); arc(X1, Y + 2, 3.8, true); c.beginPath(); c.moveTo(0.6, 5); c.lineTo(12.6, 5); c.quadraticCurveTo(12, 14, 6.6, 14); c.quadraticCurveTo(1, 14, 0.6, 5); c.closePath(); ink(c, B, B.mouth, 2.2); c.fillStyle = B.white; c.fillRect(2.4, 6, 8.6, 2.4); }
    else if (f === 'smug') { for (const [x, r] of [[X0, 4.8], [X1, 4]]) { oval(c, x, Y, r, r); ink(c, B, B.white, 2.2); c.save(); oval(c, x, Y, r, r); c.clip(); c.fillStyle = B.skinD; c.fillRect(x - 8, Y - 9, 16, 7.6); c.restore(); line(c, B, [[x - r, Y - 1.4], [x + r, Y - 1.4]], 2.4); oval(c, x + 1.6, Y + 1.2, 1.9, 1.9); c.fillStyle = B.ink; c.fill(); } brow(X1 + 1, Y - 9.5, -0.3, 4); mth([3, 9, 9, 11, 12.4, 5]); }
    else if (f === 'soot') { for (const [x, r] of [[X0, 5.4], [X1 + 0.4, 4.8]]) { oval(c, x, Y - 1, r, r + 1); c.fillStyle = B.white; c.fill(); oval(c, x + 0.4, Y - 1, 1.6, 1.8); c.fillStyle = B.ink; c.fill(); } line(c, B, [[3, 9], [10, 9]], 2.4, B.white); }
    else if (f === 'nose') { eye(X0, Y, 5.4, 6, 3.2, 1.6); eye(X1 + 0.6, Y, 4.8, 5.4, -2.4, 1.6); brow(X0, Y - 11, -0.3); brow(X1, Y - 11, 0.3, 3.6); open(7, 10, 2.4, 2); }
    else if (f === 'sleep') { arc(X0, Y - 1, 4.2, false); arc(X1, Y - 1, 3.6, false); open(8, 9, 2.4, 2.6); }
  }
  /** the curl on top. It's got opinions: 0 a question, 1 an answer, -1 oh dear, 2 on fire (nearly) */
  function curl(c, B, q) {
    const st = (fn, x, y) => { c.lineCap = c.lineJoin = 'round'; c.beginPath(); fn(); c.strokeStyle = B.ink; c.lineWidth = 6.2; c.stroke(); if (B.hair !== B.ink) { c.strokeStyle = B.hair; c.lineWidth = 3; c.stroke(); } if (x !== undefined) { oval(c, x, y, 3, 3); c.fillStyle = B.ink; c.fill(); } };
    if (q === 1) st(() => { c.moveTo(-1, -17); c.lineTo(0, -21); c.moveTo(1, -27); c.lineTo(3, -43); });
    else if (q === -1) st(() => { c.moveTo(-2, -15); c.bezierCurveTo(-6, -27, 8, -27, 12, -17); c.quadraticCurveTo(13.6, -13, 11, -11); });
    else if (q === 2) st(() => { c.moveTo(-5, -14); c.lineTo(-9, -26); c.moveTo(0, -16); c.lineTo(1, -31); c.moveTo(6, -14); c.lineTo(12, -25); });
    else st(() => { c.moveTo(0, -16); c.bezierCurveTo(0, -23, 9, -23, 9, -30); c.bezierCurveTo(9, -39, -5, -39, -5, -31); });
  }
  // his face: two dots, an eyebrow that isn't sure and a mouth that isn't either.
  // [left eye, right eye, eyebrow [height, tilt] (0: none), mouth]. An eye: [dx, dy, size], or 'x' '^' '-' '@'
  const wob = [[0, 7], [2.4, 5.4], [4.8, 7.8], [7.2, 5.4], [9.6, 7.4]], O = (rx, ry, y) => ({ rx, ry, y: y || 7.4 });
  const DOTS = {
    ok: [[0, 0, 2], [0, 0, 2], [-8, -0.3], [[1, 6.4], [5, 8], [10, 5.6]]], blink: ['-', '-', [-7, -0.1], [[1, 6.4], [5, 8], [10, 5.6]]], think: [[1, -2, 2], [1, -2, 2], [-10, -0.45], [[3, 7.6], [6, 5.8], [9, 7.6]]], think2: [[-2, -1.4, 2], [-2, -1.4, 2], [-7.4, 0.3], [[2, 6], [5, 7.6], [9, 6.8]]], idea: [[0, -1, 2.8], [0, -1, 2.8], [-10.6, -0.2], O(3, 2.6)],
    grit: [[0.6, 0, 2], [0.4, 0, 2], [-5.6, 0.5], [[0, 7], [10, 7]]], yell: [[0.6, -1, 2], [0.4, -1, 2], [-6.6, 0.55], O(4, 4.4, 7)], fear: [[0, -1, 1.5], [0, -1, 1.5], [-9.6, -0.5], wob], shock: [[-0.6, -2, 1.4], [1, -2, 1.4], [-11, -0.3], O(2.4, 3.6)], ow: ['x', 'x', 0, O(3.6, 2.8)], dizzy: ['@', '@', 0, wob], flat: ['-', '-', [-5.4, 0], [[2, 7], [9, 7]]],
    joy: ['^', '^', [-9, -0.3], 'D'], smug: ['-', [0, 0, 2], [-9, -0.4], [[1, 7.6], [6, 7.6], [11, 4]]], soot: [[0, 0, 2.6], [0, 0, 2.6], 0, [[2, 7], [9, 7]]], nose: [[2.4, 1.6, 2], [-2.4, 1.6, 2], [-9, -0.3], O(1.8, 1.8)], sleep: ['-', '-', 0, O(2, 2.2)],
  };
  function dots(c, B, f) {
    const q = DOTS[f] || DOTS.ok, col = f === 'soot' ? B.white : B.legs, go = (V, w) => line(c, B, V, w || 2, col), Y = -2.6;
    [[0.6, q[0]], [9, q[1]]].forEach(([x, e]) => {
      if (e === 'x') { go([[x - 2.4, Y - 2.4], [x + 2.4, Y + 2.4]]); go([[x + 2.4, Y - 2.4], [x - 2.4, Y + 2.4]]); } else if (e === '^') go([[x - 2.6, Y + 1.4], [x, Y - 1.8], [x + 2.6, Y + 1.4]]); else if (e === '-') go([[x - 2.4, Y], [x + 2.4, Y]]);
      else if (e === '@') { const V = []; for (let i = 0; i <= 14; i++) V.push([x + cos(i * 0.8) * i * 0.25, Y + sin(i * 0.8) * i * 0.25]); go(V, 1.2); } else { oval(c, x + e[0], Y + e[1], e[2], e[2]); c.fillStyle = col; c.fill(); }
    });
    if (q[2]) put(c, 0.2, Y + q[2][0] + 2, q[2][1], 1, () => go([[-3, 0], [3, 0]]));
    const m = q[3]; if (Array.isArray(m)) { if (m.length === 3) { c.beginPath(); c.moveTo(m[0][0], m[0][1]); c.quadraticCurveTo(m[1][0], m[1][1] * 2 - (m[0][1] + m[2][1]) / 2, m[2][0], m[2][1]); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); } else go(m); } else if (m === 'D') { c.beginPath(); c.moveTo(0, 4); c.lineTo(10, 4); c.quadraticCurveTo(9, 11.6, 5, 11.6); c.quadraticCurveTo(1, 11.6, 0, 4); c.closePath(); c.fillStyle = col; c.fill(); } else { oval(c, 5, m.y, m.rx, m.ry); c.fillStyle = col; c.fill(); }
  }
  // ---------------- TICKED OFF, his champion skin: he's been done in red pen, and so has his face ----------------
  let boil = 0; const jig = (i, k) => (((sin(boil * 12.9898 + i * 78.233) * 43758.5453) % 1) + 0) * (k || 1);
  /** the marks he's got for eyes, about 5 across */
  const MARK = {
    tick: [[[-5, 0], [-1.4, 4.6], [6, -6]]], cross: [[[-4.4, -4.6], [4.4, 4.6]], [[4.4, -4.6], [-4.4, 4.6]]], dash: [[[-4.6, 0.6], [4.6, 0]]], bang: [[[0.6, -7], [0, 1.6]], [[-0.2, 5.6], [-0.2, 5.7]]],
    ask: [[[-3.6, -3.4], [-2, -6.4], [1.6, -6.6], [3.6, -4], [2, -1.2], [0, 0.2], [0, 1.8]], [[0, 5.6], [0, 5.7]]], ring: [[[4, 0], [2, 3.8], [-2, 3.8], [-4.2, 0], [-2.2, -4], [2, -4.2], [4.4, -1.4], [3, 2]]],
  };
  // [left eye, right eye, mouth]
  const MOOD = { ok: ['tick', 'cross', 'grin'], blink: ['dash', 'dash', 'grin'], think: ['ask', 'tick', 'side'], think2: ['cross', 'ask', 'side'], idea: ['tick', 'tick', 'roar'], grit: ['tick', 'cross', 'grit'], yell: ['tick', 'cross', 'roar'], fear: ['bang', 'bang', 'wob'], shock: ['bang', 'bang', 'o'], ow: ['cross', 'cross', 'roar'], dizzy: ['ring', 'ring', 'wob'], flat: ['dash', 'dash', 'side'], joy: ['tick', 'tick', 'roar'], smug: ['dash', 'tick', 'grin'], soot: ['cross', 'cross', 'side'], nose: ['ask', 'ask', 'o'], sleep: ['dash', 'dash', 'o'] };
  function marks(c, B, f, bare) {
    const q = MOOD[f] || MOOD.ok, col = f === 'soot' ? B.white : B.legs;
    [[-5, q[0], 1], [8.4, q[1], 0.88]].forEach(([x, e, z], i) => put(c, x + jig(i + 1, 0.5), -6 + jig(i + 4, 0.5), 0, z, () => { for (const V of MARK[e]) line(c, B, V, 2.7, col); }));
    const m = q[2]; if (m === 'side' || m === 'wob') { line(c, B, m === 'wob' ? [[-4, 8], [-1, 5.8], [2, 9], [5, 5.8], [8, 9], [11, 6]] : [[-2, 8.4], [4, 7.6], [9, 5.2]], 2.6, col); return; } if (m === 'o') { oval(c, 4, 8, 3.2, 3.8); c.fillStyle = col; c.fill(); return; }
    // the grin goes most of the way round, and it's got too many teeth in it
    const d = m === 'roar' ? 14.6 : m === 'grit' ? 10 : 10.8, g = () => { c.beginPath(); if (m === 'grit') { c.moveTo(-7, 3.6); c.lineTo(13, 3); c.lineTo(12, d); c.lineTo(-5, d + 0.4); } else { c.moveTo(-9.6, 2); c.quadraticCurveTo(3, 5.4, 14, 0.8); c.quadraticCurveTo(13, d, 3, d); c.quadraticCurveTo(-7, d, -9.6, 2); } c.closePath(); };
    if (!bare) { g(); c.fillStyle = m === 'roar' ? B.mouth : B.white; c.fill(); } c.save(); g(); c.clip(); if (m === 'roar' && !bare) { c.fillStyle = B.white; c.beginPath(); c.moveTo(-11, 0); c.lineTo(16, 0); c.lineTo(14, 6); c.quadraticCurveTo(3, 9, -9, 6.4); c.fill(); }
    for (let i = 0; i < 6; i++) { const x = -6 + i * 3.7; line(c, B, [[x, 0], [x + jig(i + 9, 0.5), m === 'roar' ? 7.2 : 13]], 1, col); } c.restore(); g(); c.strokeStyle = col; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
  }
  /** somebody has ringed him, twice, and not stopped in time. And the lid's still on */
  function ringed(c, B, G) {
    const R = 17.4, V = []; for (let i = 0; i <= 44; i++) { const a = -2.2 + i * 0.262, k = R + (i < 24 ? -0.7 : 1.1) + 0.8 * sin(a * 2 + 1) + jig(20 + (i % 9), 0.35); V.push([cos(a) * k, sin(a) * k * 0.98]); } V.push([V[44][0] - 1.6, V[44][1] - 5], [V[44][0] - 5, V[44][1] - 10]);
    if (!G.cut) { oval(c, 0, 0, R + 3, R + 3); c.fillStyle = B.edge; c.fill(); oval(c, 0, 0, R, R); c.fillStyle = G.f === 'soot' ? B.soot : B.skin; c.fill(); } line(c, B, V, 2.5, B.legs); marks(c, B, G.f, G.cut); // (the cut-in is all one colour, so there he's only lines)
    
    put(c, -12.6, -10.6, -0.86, [0.88, 0.66], () => { box(c, -9.4, -22.4, 18.8, 24.8, 4); c.fillStyle = B.edge; c.fill(); box(c, -8, -21, 16, 22, 3); c.fillStyle = B.legs; c.fill(); c.fillStyle = B.redD; c.fillRect(-8, -4.4, 16, 2.6); c.fillStyle = B.packL; box(c, 2.8, -18, 2.4, 11, 1.2); c.fill(); line(c, B, [[-9.6, -17], [-9.6, -6]], 2.8, B.redD); });
  }
  function head(c, B, J, G) {
    if (B.pen) { line(c, B, [[J.nx, J.ny], [J.hx2 - sin(J.a) * 15 * J.sq, J.hy2 + cos(J.a) * 15 * J.sq]], TW, B.legs); put(c, J.hx2 + sin(J.a) * 6.4, J.hy2 - cos(J.a) * 6.4, J.a, [1.27 * (G.hw || 2 - J.sq), 1.27 * J.sq], () => { ringed(c, B, G); if (G.hat) G.hat(c, B); }); return; }
    if (B.stick) { put(c, J.hx2, J.hy2, J.a, [G.hw || 2 - J.sq, J.sq], () => { oval(c, 0, 0, 15.5, 15.5); ink(c, B, G.cut ? null : G.f === 'soot' ? B.soot : B.skin, TW); if (!G.cut) dots(c, B, G.f); if (G.hat) G.hat(c, B); }); line(c, B, [[J.nx, J.ny], [J.hx2 - sin(J.a) * 17 * J.sq, J.hy2 + cos(J.a) * 17 * J.sq]], TW, B.legs); return; } // a circle. That's his head
    const f = G.f, soot = f === 'soot'; put(c, J.hx2, J.hy2, J.a, [G.hw || 2 - J.sq, J.sq], () => {
      curl(c, B, G.q === undefined ? (f === 'think' || f === 'think2' ? 0 : f === 'idea' ? 1 : f === 'soot' ? 2 : f === 'flat' || f === 'dizzy' || f === 'ow' ? -1 : 0) : G.q);
      const col = soot ? B.soot : B.skin; oval(c, -13, 3, 4.4, 5); ink(c, B, soot ? B.soot : B.skinD, 2.6); box(c, -14, -18, 29, 36, [13, 15, 13, 14]); ink(c, B, col, 3.2); if (!soot) { c.save(); box(c, -14, -18, 29, 36, [13, 15, 13, 14]); c.clip(); c.fillStyle = B.skinD; c.beginPath(); c.moveTo(-20, -20); c.lineTo(-9, -20); c.quadraticCurveTo(-12, 0, -4, 20); c.lineTo(-20, 20); c.fill(); c.restore(); put(c, -5, 10, -0.5, 1, () => { box(c, -5, -2, 10, 4.4, 2); ink(c, B, B.tape, 1.6); }); }
      face(c, B, f, J.sq); if (G.hat) G.hat(c, B);
    });
  }

  /** all of him, back to front */
  function body(c, G, B, t) {
    if (B.pen) { boil = floor((t || 0) * 8) % 5; G = penned(G); } const J = joints(G); c.save(); if (G.rot) { const cx = G.rx || 0, cy = G.ry === undefined ? -56 : G.ry; c.translate(cx, cy); c.rotate(G.rot); c.translate(-cx, -cy); } if (G.s) { const cy = G.sy0 || 0; c.translate(0, cy); c.scale(G.s[0], G.s[1]); c.translate(0, -cy); }
    if (G.port && B.stick) { c.translate(0, -106); { const z = B.pen && G.cut ? 0.5 : 0.66; c.scale(z, z); } c.translate(0, 106); } if (G.under) G.under(c, B, t, J, G); if (G.sm) for (const s of G.sm) smear(c, s[0], s[1], B.stick && (/^(coat|skin|shoe)/.test(s[2]) || (s[2] === 'pack' && !G.nopack)) ? B.legs : B[s[2]] || s[2], s[3]);
    if (!G.only) {
      if (!G.nopack && (!B.stick || G.bag)) { const a = J.ta, px = J.sx - cos(a) * 15 - sin(a) * 15 + (G.pk ? G.pk[0] : 0), py = J.sy - sin(a) * 15 + cos(a) * 15 + (G.pk ? G.pk[1] : 0); pack(c, B, px, py, a + (G.pk ? G.pk[2] || 0 : 0), 0.92, G); }
      if (B.stick) halo(c, B, J, G); if (!G.bOver) arm(c, B, J, J.eB, G.hB, G.kB2 || G.hk, true); leg(c, B, J, J.kB, J.aB, G.fB, B.shoeB, true); leg(c, B, J, J.kF, J.aF, G.fF, B.shoeF); coat(c, B, J, G);
      if (!B.suit && !B.stick) { put(c, J.nx, J.ny, J.ta, 1, () => { oval(c, -3, 1, 10, 5.4, -0.2); ink(c, B, B.coatD, 2.6); }); }
      head(c, B, J, G); if (G.mid) G.mid(c, B, t, J, G); if (G.bOver) arm(c, B, J, J.eB, G.hB, G.kB2 || G.hk, true); arm(c, B, J, J.eF, G.hF, G.kF2 || G.hk, false);
    } if (G.over) G.over(c, B, t, J, G); c.restore();
  }

  // =====================================================================
  // THE JUNK
  // =====================================================================
  const Q = {};
  Q.chair = (c, B, t, k) => { // k: which way round it's facing, 0..3
    const w = [1, 0.35, -1, -0.35][k || 0]; line(c, B, [[-20, -5], [0, -13], [20, -5]], 8); line(c, B, [[-20, -5], [0, -13], [20, -5]], 3.6, B.steelD); line(c, B, [[0, -12], [0, -28]], 9); line(c, B, [[0, -12], [0, -28]], 4.4, B.steel); for (const x of [-21, 0, 21]) { oval(c, x, -4, 5, 5); ink(c, B, B.soot, 2.4); } box(c, -21, -37, 42, 11, 5.5); ink(c, B, B.teal, 3);
    const bx = -21 * w, bw = 9 + 26 * (1 - abs(w)); line(c, B, [[bx, -30], [bx * 1.12, -52]], 8); box(c, bx * 1.12 - bw / 2, -84, bw, 38, 7); ink(c, B, B.teal, 3); if (abs(w) < 0.6) line(c, B, [[bx - 8, -72], [bx + 8, -72]], 2, '#8fdccb');
  };
  Q.pogo = (c, B, t, k) => { // k: how far down the spring is
    const s = 1 - 0.62 * (k || 0); line(c, B, [[0, 0], [0, -14]], 7); c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(i % 2 ? 7 : -7, -4 - i * 3.6 * s); c.lineJoin = 'round'; c.strokeStyle = B.ink; c.lineWidth = 5; c.stroke(); c.strokeStyle = B.steel; c.lineWidth = 2.2; c.stroke(); const y = -4 - 21.6 * s; line(c, B, [[0, y], [0, y - 56]], 9); line(c, B, [[0, y], [0, y - 56]], 4.4, B.red); line(c, B, [[-14, y - 2], [14, y - 2]], 9); line(c, B, [[-14, y - 2], [14, y - 2]], 4.4, B.gold); line(c, B, [[-13, y - 56], [13, y - 56]], 9); line(c, B, [[-13, y - 56], [13, y - 56]], 4.6, B.teal); oval(c, 0, -2, 7, 4); ink(c, B, B.soot, 2.4);
  };
  Q.rocket = (c, B, t, k) => { // a firework far too big for anybody's garden. k: lit
    line(c, B, [[-20, 17], [-118, 17]], 8); line(c, B, [[-20, 17], [-118, 17]], 3.8, B.wood); box(c, -58, -17, 104, 34, 5); ink(c, B, B.cream, 3.4); c.save(); box(c, -58, -17, 104, 34, 5); c.clip(); c.fillStyle = B.red; for (let i = 0; i < 5; i++) { path(c, [[-64 + i * 28, -20], [-50 + i * 28, -20], [-66 + i * 28, 20], [-80 + i * 28, 20]]); c.fill(); } c.restore(); box(c, -58, -17, 104, 34, 5); ink(c, B, null, 3.4); path(c, [[44, -23], [82, 0], [44, 23]]); ink(c, B, B.pack, 3.4); put(c, 4, 0, 0, 1, () => star(c, B, 11, B.gold, 2.4));
    if (k) { const j = floor(t * 24) % 3; for (const [r, col] of [[1, B.red], [0.66, B.gold], [0.34, B.white]]) { path(c, [[-58, -15 * r], [-58 - (58 + j * 16) * r, -5 + j * 5], [-76 - 24 * r, 2], [-58 - (74 - j * 10) * r, 7 - j * 3], [-58, 15 * r]]); c.fillStyle = col; c.fill(); } }
  };
  function star(c, B, r, col, lw) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(cos(a) * q, sin(a) * q); } c.closePath(); ink(c, B, col, lw); }
  Q.fish = (c, B, t, k) => { // held by the tail: it goes out along +x
    const b = k || 0; put(c, 0, 0, 0, 1, () => { path(c, [[4, 0], [-14, -13 - b * 4], [-9, 0], [-14, 13 - b * 4]]); ink(c, B, B.fishD, 3); c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(26, -25 - b * 16, 62, -13 + b * 10); c.quadraticCurveTo(82, -4 + b * 20, 78, 3 + b * 20); c.quadraticCurveTo(50, 27 - b * 6, 0, 5); c.closePath(); ink(c, B, B.fish, 3.4); c.beginPath(); c.moveTo(12, 7); c.quadraticCurveTo(44, 22 - b * 4, 74, 6 + b * 20); c.quadraticCurveTo(48, 9 + b * 6, 12, 7); c.fillStyle = B.fishL; c.fill(); path(c, [[26, -18 - b * 9], [38, -32 - b * 9], [48, -18 - b * 3]]); ink(c, B, B.fishD, 2.8); path(c, [[34, 4], [46, 14], [30, 14]]); ink(c, B, B.fishD, 2.4); oval(c, 63, -4 + b * 13, 5, 5); ink(c, B, B.white, 2.2); oval(c, 64, -4 + b * 13, 2, 2); c.fillStyle = B.ink; c.fill(); line(c, B, [[79, 3 + b * 20], [70, 5 + b * 18]], 2.6); line(c, B, [[52, -13 + b * 2], [50, 9 + b * 6]], 2.2, B.fishD); });
  };
  Q.swat = (c, B, t, k) => { // fly swatter, with room to spare
    line(c, B, [[0, 0], [52, 0]], 7.4); line(c, B, [[0, 0], [52, 0]], 3, B.steel); line(c, B, [[-6, 0], [16, 0]], 10); line(c, B, [[-6, 0], [16, 0]], 5.4, B.teal); put(c, 78, 0, 0, [1, k || 1], () => { box(c, -28, -26, 56, 52, 10); ink(c, B, B.red, 3.6); c.fillStyle = B.redD; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { box(c, -21 + i * 11, -20 + j * 11, 7, 7, 1.5); c.fill(); } });
  };
  Q.fridge = (c, B, t, o) => { // stands on y = 0
    o = o || {}; const w = 74, h = 128; box(c, -w / 2, -h, w, h - 5, 9); ink(c, B, B.cream, 4); c.save(); box(c, -w / 2, -h, w, h - 5, 9); c.clip(); c.fillStyle = '#dfd2ae'; c.fillRect(-w / 2, -h, 13, h); c.restore(); line(c, B, [[-w / 2, -h * 0.64], [w / 2, -h * 0.64]], 3.4); line(c, B, [[w / 2 - 12, -h * 0.9], [w / 2 - 12, -h * 0.73]], 8); line(c, B, [[w / 2 - 12, -h * 0.9], [w / 2 - 12, -h * 0.73]], 3.6, B.steel); line(c, B, [[w / 2 - 12, -h * 0.55], [w / 2 - 12, -h * 0.28]], 8); line(c, B, [[w / 2 - 12, -h * 0.55], [w / 2 - 12, -h * 0.28]], 3.6, B.steel); box(c, -14, -h * 0.5, 17, 19, 1); ink(c, B, B.white, 1.8); put(c, -5.5, -h * 0.43, 0, 1, () => { line(c, B, [[-3, -2], [-3, 0]], 1.6); line(c, B, [[3, -2], [3, 0]], 1.6); line(c, B, [[-4, 5], [0, 3], [4, 5]], 1.6); }); oval(c, -14 + 8, -h * 0.51, 3, 3); ink(c, B, B.red, 1.6); path(c, [[-19, -h * 0.83], [-8, -h * 0.86], [-7, -h * 0.76], [-18, -h * 0.73]]); ink(c, B, B.gold, 1.8); for (const s of [-1, 1]) { box(c, s * 26 - 6, -7, 12, 7, 2); ink(c, B, B.soot, 2.2); } if (o.door) { path(c, [[-w / 2, -h * 0.62], [-w / 2 - 44, -h * 0.68], [-w / 2 - 44, -2], [-w / 2, -8]]); ink(c, B, B.cream, 3.4); }
  };
  Q.ball = (c, B, t, a) => { oval(c, 0, 0, 19, 19); ink(c, B, B.ball, 3.6); put(c, 0, 0, a || 0, 1, () => { c.beginPath(); c.arc(0, 0, 13, 2.4, 3.9); c.strokeStyle = B.ballL; c.lineWidth = 4; c.lineCap = 'round'; c.stroke(); c.fillStyle = B.ink; for (const [x, y] of [[4, -8], [10, -4], [4, 0]]) { oval(c, x, y, 2.5, 2.5); c.fill(); } }); };
  Q.vac = (c, B, t, k) => { // the machine, on the floor
    const j = k ? (floor(t * 30) % 2 ? 1.4 : -1.4) : 0; put(c, 0, j, 0, 1, () => { for (const x of [-15, 13]) { oval(c, x, -4, 6, 6); ink(c, B, B.soot, 2.4); } c.beginPath(); c.moveTo(-26, -8); c.quadraticCurveTo(-28, -38, 2, -38); c.quadraticCurveTo(26, -37, 27, -8); c.closePath(); ink(c, B, B.red, 3.4); c.beginPath(); c.moveTo(-17, -15); c.quadraticCurveTo(-18, -31, 0, -31); c.strokeStyle = '#ff9a86'; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); oval(c, 13, -21, 7, 7); ink(c, B, B.soot, 2.6); box(c, -12, -44, 18, 6, 3); ink(c, B, B.steel, 2.2); });
  };
  Q.hose = (c, B, V, open) => { noodle(c, V[0], V[1], V[2]); c.lineCap = 'round'; c.strokeStyle = B.ink; c.lineWidth = 13; c.stroke(); c.strokeStyle = B.steelD; c.lineWidth = 7.4; c.stroke(); c.setLineDash([3, 6]); c.strokeStyle = B.ink; c.lineWidth = 7.4; c.lineCap = 'butt'; c.stroke(); c.setLineDash([]); void open; };
  Q.nozzle = (c, B) => { path(c, [[-6, -6], [16, -9], [34, -21], [36, 21], [16, 9], [-6, 6]]); ink(c, B, B.soot, 3); line(c, B, [[36, -20], [37, 20]], 5, B.steel); };
  Q.parcel = (c, B, t, k) => { // k: 1 the lid's off
    box(c, -21, -36, 42, 36, 3); ink(c, B, B.box, 3.4); c.fillStyle = B.boxD; c.fillRect(-19, -34, 9, 32); line(c, B, [[0, -35], [0, -2]], 9, B.red); if (!k) { box(c, -24, -43, 48, 12, 3); ink(c, B, B.box, 3.2); line(c, B, [[0, -42], [0, -32]], 9, B.red); for (const s of [-1, 1]) { oval(c, s * 8, -48, 8, 5, s * -0.45); ink(c, B, B.red, 2.6); } oval(c, 0, -46, 3.6, 3.6); ink(c, B, B.redD, 2); }
  };
  Q.glove = (c, B, t, L) => { // a spring L long, and what's on the end of it
    const n = 8; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo((i / n) * L, i % 2 ? 8 : -8); c.strokeStyle = B.ink; c.lineWidth = 6.4; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = B.steel; c.lineWidth = 3; c.stroke(); put(c, L, 0, 0, 1, () => { box(c, -5, -13, 13, 26, 4); ink(c, B, B.white, 3); c.beginPath(); c.moveTo(6, -14); c.bezierCurveTo(20, -30, 50, -24, 49, 0); c.bezierCurveTo(50, 20, 24, 24, 6, 14); c.closePath(); ink(c, B, B.red, 3.6); c.beginPath(); c.moveTo(12, -15); c.bezierCurveTo(16, -31, 36, -29, 33, -15); ink(c, B, B.red, 3.2); c.beginPath(); c.arc(32, 0, 12, -0.9, 0.5); c.strokeStyle = '#ff9a86'; c.lineWidth = 3.4; c.stroke(); });
  };
  Q.fly = (c, B, t) => { const w = floor(t * 24) % 2 ? 0.7 : -0.2; for (const s of [-1, 1]) { oval(c, s * 5, -5, 6, 3.2, s * w); ink(c, B, '#ffffff', 1.4); } oval(c, 0, 0, 5, 4); c.fillStyle = B.ink; c.fill(); };
  Q.sheet = (c, B, L) => { box(c, -30, -11, 60, 22, 4); ink(c, B, B.white, 2.6); for (let i = 0; i < 4; i++) { oval(c, -20 + i * 13.4, 0, 4.6, 4.6); ink(c, B, L[i] === undefined ? '#ffffff' : L[i] ? B.teal : B.red, 2); if (L[i] !== undefined) { const x = -20 + i * 13.4; if (L[i]) line(c, B, [[x - 2.2, 0], [x - 0.4, 2.2], [x + 2.6, -2.2]], 1.8, '#fff'); else { line(c, B, [[x - 2, -2], [x + 2, 2]], 1.8, '#fff'); line(c, B, [[x + 2, -2], [x - 2, 2]], 1.8, '#fff'); } } } };
  Q.star = star;

  // =====================================================================
  // THE DRAWINGS
  // =====================================================================
  const S = {}, T = {};
  /** the same drawing with the legs (and arms) the other way round */
  const flip = (G, o) => Object.assign({}, G, { fF: G.fB, fB: G.fF, hF: G.hB, hB: G.hF, J: null, bF: G.bB, bB: G.bF, kF: G.kB, kB: G.kF }, o);
  const and = (G, o) => Object.assign({}, G, { J: null }, o);

  // standing about. He can't even do that without thinking about it
  const st = C([0, -44], [1, -74], [0, 1], [15, -45], [-13, -45], [10, 0], [-10, 0]);
  S.idle = [
    [9, st], [9, and(st, { hip: [0, -43], nk: [1.5, -72.5], hF: [16, -43], hB: [-14, -43], hd: [0.03, 0.97] })], [8, and(st, { hip: [0, -42.5], nk: [2, -71.5], hF: [16.5, -42], hB: [-14.5, -42], hd: [0.05, 0.95] })], [8, and(st, { hip: [0, -43.4], nk: [1.5, -73], hF: [15.6, -44], hB: [-13.6, -44], f: 'blink' })],
    [9, st], [9, and(st, { hip: [0, -43], nk: [1.5, -72.5], hF: [16, -43], hB: [-14, -43], hd: [0.03, 0.97], f: 'think2' })], [8, and(st, { hip: [-1, -42.5], nk: [0, -72], hF: [9, -100], hB: [-14, -43], hd: [-0.12, 0.98], f: 'think', bF: -1, kF2: 'point' })], [6, and(st, { hip: [-1, -42.5], nk: [0, -72], hF: [5, -104], hB: [-14, -43], hd: [-0.16, 0.96], f: 'think', bF: -1, kF2: 'point' })], [6, and(st, { hip: [-1, -42.5], nk: [0, -72], hF: [10, -101], hB: [-14, -43], hd: [-0.1, 0.98], f: 'think', bF: -1, kF2: 'point' })], [6, and(st, { hip: [-1, -42.5], nk: [0, -72], hF: [5, -104], hB: [-14, -43], hd: [-0.16, 0.96], f: 'think', bF: -1, kF2: 'point' })], [8, and(st, { hip: [0, -44], nk: [1, -74], hF: [20, -60], hB: [-20, -60], hd: [0.08, 1], f: 'flat', kF2: 'open', kB2: 'open', bF: -0.7, bB: -0.4 })], [7, and(st, { hip: [0, -44], nk: [1, -73], hF: [18, -52], hB: [-17, -52], hd: [0.04, 1], f: 'blink' })],
  ];
  S.port = [[99, and(st, { port: 1, hF: [25, -43], hB: [-22, -43] })]];
  S.cut = [[99, and(st, { port: 1, cut: 1, f: 'yell', hF: [35, -84], hB: [-24, -52], bF: 0, bB: 0 })]];
  // arms and legs out, the way everybody draws one
  S.idle = S.idle.map(([n, G]) => { const wide = G.hF[0] >= 14 && G.hF[0] <= 18, low = G.hB[0] <= -12 && G.hB[0] >= -16; return [n, and(G, { fF: [17, 0], fB: [-17, 0], lF: 0, lB: 0, bF: wide ? 0 : G.bF, bB: low ? 0 : G.bB, hF: wide ? [G.hF[0] + 9, G.hF[1] + 2] : G.hF, hB: low ? [G.hB[0] - 9, G.hB[1] + 2] : G.hB })]; });
  // running: all elbows
  const r0 = C([0, -42], [9, -70], [0.06, 1], [-16, -72], [-26, -62], [27, -3, -0.35], [-24, -9, 0.9], { hk: 'open', bF: -0.6, bB: -0.8, f: 'fear', pk: [0, 2, -0.1] });
  const r1 = C([0, -36], [11, -62], [0.12, 0.93], [-15, -66], [-27, -56], [10, 0, 0], [-29, -20, 1.4], { hk: 'open', bF: -0.6, bB: -0.8, f: 'fear', pk: [0, -5, 0.05], s: [1.05, 0.96] });
  const r2 = C([1, -41], [10, -69], [0.05, 1.02], [-14, -76], [-26, -68], [-8, 0, 0.15], [6, -18, 0.2], { hk: 'open', bF: -0.6, bB: -0.8, f: 'fear', pk: [0, -3, 0.05] });
  const r3 = C([2, -48], [11, -78], [0.02, 1.06], [-13, -86], [-25, -76], [-23, -7, 0.8], [23, -20, -0.35], { hk: 'splay', bF: -0.6, bB: -0.8, f: 'fear', pk: [0, 4, -0.12] });
  S.run = [[4, r0], [4, r1], [4, r2], [4, r3], [4, flip(r0, { hF: r0.hF, hB: r0.hB, bF: -0.6, bB: -0.8, hd: [-0.02, 1] })], [4, flip(r1, { hF: r1.hF, hB: r1.hB, bF: -0.6, bB: -0.8 })], [4, flip(r2, { hF: r2.hF, hB: r2.hB, bF: -0.6, bB: -0.8 })], [4, flip(r3, { hF: r3.hF, hB: r3.hB, bF: -0.6, bB: -0.8, hd: [-0.03, 1.06] })]];
  S.back = [[6, C([-2, -40], [-6, -69], [0.1, 1], [18, -66], [6, -58], [10, 0], [-16, 0], { hk: 'splay', f: 'fear', bF: 0.7 })], [6, C([-2, -43], [-7, -73], [0.1, 1.02], [17, -70], [5, -62], [2, -6, -0.2], [-9, 0], { hk: 'splay', f: 'fear', bF: 0.7 })], [6, C([-2, -40], [-6, -69], [0.12, 1], [18, -66], [6, -58], [-15, 0], [6, 0], { hk: 'splay', f: 'fear', bF: 0.7 })], [6, C([-2, -43], [-7, -73], [0.1, 1.02], [17, -70], [5, -62], [-8, 0], [2, -7, -0.2], { hk: 'splay', f: 'fear', bF: 0.7 })]];
  S.up = [[3, C([-1, -50], [2, -84], [0, 1.12], [12, -124], [-6, -120], [5, -4, 0.7], [-5, 0, 0.7], { f: 'yell', hk: 'splay', s: [0.86, 1.14], bF: -1 })], [5, C([0, -50], [2, -82], [-0.1, 1.08], [20, -112], [-16, -108], [13, -20, 0.2], [-8, -6, 0.8], { f: 'yell', hk: 'splay', bF: -1 })], [99, C([0, -50], [2, -81], [-0.06, 1.04], [26, -100], [-24, -98], [15, -26, 0], [-9, -13, 0.6], { f: 'idea', q: 0, hk: 'splay', bF: -1 })]];
  S.fall = [[5, C([0, -52], [0, -82], [0.1, 1.04], [28, -104], [-28, -104], [12, -14, 0.3], [-12, -8, 0.4], { f: 'fear', hk: 'splay', bF: -1 })], [5, C([0, -52], [0, -82], [0.1, 1.06], [31, -84], [-31, -84], [9, -8, 0.4], [-14, -14, 0.5], { f: 'fear', hk: 'splay', bF: -1, q: 1 })], [5, C([0, -52], [0, -82], [0.1, 1.04], [28, -108], [-28, -108], [13, -16, 0.2], [-9, -6, 0.5], { f: 'fear', hk: 'splay', bF: -1, q: 1 })], [5, C([0, -52], [0, -82], [0.08, 1.06], [32, -90], [-32, -90], [8, -7, 0.4], [-15, -15, 0.5], { f: 'fear', hk: 'splay', bF: -1 })]];
  const tuck = C([-3, -48], [6, -70], [0.7, 0.95], [16, -46], [12, -42], [12, -36, 0.4], [4, -30, 0.6], { f: 'dizzy', ry: -58, bB: -1 });
  S.flip = [0, 1, 2, 3, 4, 5].map((i) => [4, and(tuck, { rot: (i / 6) * TAU, f: i % 3 ? 'dizzy' : 'joy', sm: i % 2 ? [[[[34, -58], [20, -100], [-20, -92]], 10, 'coatL', 0.8]] : null })]);
  S.land = [[4, C([-2, -20], [6, -42], [0.2, 0.74], [26, -6], [-24, -6], [17, 0], [-17, 0], { f: 'ow', hk: 'splay', s: [1.2, 0.86], pk: [0, -8, 0.1] })], [5, C([-1, -32], [4, -58], [0.1, 0.92], [22, -28], [-20, -28], [12, 0], [-13, 0], { f: 'blink', hk: 'open' })]];
  // the dash is one long smear with his shoes on
  S.dash = [[2, C([-12, -30], [6, -46], [0.5, 0.9], [-24, -54], [-34, -42], [14, 0, 0.2], [-32, -4, 0.9], { f: 'yell', s: [1.1, 0.9], hk: 'open' })], [4, C([-10, -36], [22, -52], [0.5, 1.2], [-34, -62], [-42, -50], [-28, -20, 1.2], [-42, -26, 1.3], { f: 'yell', s: [1.42, 0.8], sm: [[[[-150, -58], [-20, -58]], 34, 'coat', 0.85], [[[-190, -34], [-30, -34]], 16, 'pack', 0.8], [[[-130, -18], [-26, -18]], 9, 'shoeF', 0.9], [[[-110, -84], [20, -84]], 12, 'skin', 0.9]] })], [3, C([-4, -36], [14, -58], [0.3, 1.05], [-22, -70], [-30, -58], [22, -3, -0.3], [-26, -8, 0.9], { f: 'fear', hk: 'open', s: [1.12, 0.94], sm: [[[[-90, -58], [-14, -58]], 22, 'coat', 0.7]] })], [9, C([0, -36], [-6, -64], [-0.1, 1], [18, -72], [-22, -70], [20, 0, -0.5], [-6, 0, 0], { f: 'fear', hk: 'splay' })]];
  S.bdash = [[3, C([0, -46], [-10, -74], [-0.2, 1.1], [22, -86], [6, -96], [14, -10, -0.4], [-4, -4, 0.2], { f: 'shock', hk: 'splay', q: 1, sm: [[[[90, -56], [8, -56]], 20, 'coat', 0.7]] })], [6, C([2, -44], [-12, -70], [-0.1, 1.04], [26, -76], [12, -88], [24, -14, -0.6], [4, -8, -0.2], { f: 'shock', hk: 'splay', q: 1, sm: [[[[60, -56], [8, -56]], 12, 'coat', 0.5]] })], [9, C([-2, -34], [-8, -62], [0.1, 0.96], [18, -62], [-22, -60], [12, 0], [-16, 0], { f: 'fear', hk: 'splay' })]];
  // hiding behind his bag (the bag's drawn by the guard)
  S.block = [[4, C([-6, -30], [-7, -56], [0.24, 0.92], [16, -44], [12, -30], [9, 0], [-16, 0], { f: 'fear', nopack: 1 })], [14, C([-7, -28], [-8, -53], [0.28, 0.9], [15, -42], [11, -28], [9, 0], [-17, 0], { f: 'ow', nopack: 1 })], [14, C([-7, -29], [-8, -54], [0.26, 0.92], [15.4, -43], [11.4, -29], [9, 0], [-17, 0], { f: 'fear', nopack: 1 })]];
  // getting hit
  S.hurt = [[3, C([5, -44], [-12, -70], [-0.7, 0.9, -3, 0], [22, -78], [16, -58], [14, 0], [-7, 0], { f: 'shock', hk: 'splay', s: [1.1, 0.94], q: 2 })], [4, C([4, -43], [-14, -67], [-0.6, 1.05], [6, -88], [-34, -82], [15, -3, -0.3], [-8, 0], { f: 'ow', hk: 'splay' })], [99, C([2, -42], [-9, -69], [-0.35, 1], [-2, -60], [-26, -56], [13, 0], [-10, 0], { f: 'ow' })]];
  S.hurt2 = [[3, C([-8, -40], [10, -62], [0.75, 0.88], [24, -34], [18, -26], [10, 0], [-14, 0], { f: 'shock', hk: 'splay', s: [1.08, 0.95], q: 2 })], [4, C([-9, -40], [11, -58], [0.7, 1.04], [4, -36], [2, -40], [10, 0], [-15, 0], { f: 'ow', bF: 0.4 })], [99, C([-6, -40], [6, -64], [0.45, 1], [4, -44], [1, -46], [10, 0], [-14, 0], { f: 'ow' })]];
  const fly0 = C([2, -52], [-12, -76], [-0.5, 1.05], [-38, -96], [-8, -112], [32, -40, -1], [24, -18, -0.4], { f: 'ow', hk: 'splay', bF: -1 }), fly1 = C([3, -50], [-10, -76], [-0.3, 1], [22, -100], [-40, -80], [18, -16, -0.2], [32, -52, -1.3], { f: 'shock', hk: 'splay', bF: -1 }), fly2 = C([0, -54], [-8, -82], [0.2, 0.95], [18, -62], [-36, -106], [-12, -14, 0.7], [28, -34, -0.7], { f: 'dizzy', hk: 'splay' }), fly3 = C([2, -52], [-10, -78], [-0.6, 1.08], [-30, -112], [-42, -72], [26, -20, -0.5], [4, -8, 0.3], { f: 'yell', hk: 'splay', bF: -1 });
  S.fly = [[5, fly0], [5, fly1], [5, fly2], [5, fly3]];
  const flat0 = C([18, -9], [-12, -9], [-1.25, 0.94], [-34, -4], [-22, -4], [50, -2, -1.4], [44, -4, -1.1], { f: 'dizzy', hk: 'splay', nopack: 1, bF: -0.2, bB: 0.2 });
  S.down = [[3, and(flat0, { hF: [-30, -30], hB: [-46, -16], fF: [46, -30, -1.3], fB: [40, -20, -1.2], s: [1.06, 0.9], f: 'shock' })], [4, and(flat0, { fF: [48, -14, -1.4], fB: [42, -8, -1.1], f: 'ow' })], [16, flat0], [99, and(flat0, { f: 'flat', hF: [-32, -8] })]];
  S.getup = [[6, C([-2, -18], [10, -34], [0.5, 0.92], [28, 0], [14, 0], [6, 0], [-28, -3, 0.9], { f: 'dizzy', bF: -0.5 })], [6, C([-3, -28], [8, -52], [0.4, 0.98], [14, -24], [-12, -22], [14, 0], [-20, -2, 0.6], { f: 'ow' })], [9, C([0, -40], [2, -69], [-0.1, 1.04], [12, -48], [-18, -88], [10, 0], [-10, 0], { f: 'dizzy', kB2: 'open' })]];
  S.kneel = [[12, C([-4, -20], [2, -48], [0.4, 0.96], [14, -22], [-14, -14], [12, 0], [-24, -3, 0.9], { f: 'dizzy' })], [12, C([-4, -19], [3, -46], [0.46, 0.94], [15, -20], [-14, -12], [12, 0], [-24, -3, 0.9], { f: 'ow' })]];

  // the string: slap, slap, whose foot was that, and the bag
  S.j1 = [[2, C([-5, -42], [-8, -71], [-0.12, 1], [-30, -78], [8, -56], [12, 0], [-14, 0], { f: 'grit', hk: 'open', bF: -1 })], [3, C([5, -41], [11, -68], [0.2, 1.04], [52, -70], [-18, -50], [18, 0], [-15, -2, 0.4], { f: 'yell', hk: 'splay', s: [1.08, 0.97], sm: [[[[-30, -78], [10, -108], [52, -72]], 26, 'coat'], [[[-26, -74], [16, -104], [58, -70]], 12, 'skin']] })], [6, C([4, -42], [9, -70], [0.1, 1], [46, -58], [-16, -48], [17, 0], [-14, 0], { f: 'yell', hk: 'splay' })], [99, C([2, -43], [5, -72], [0, 1], [28, -50], [-14, -46], [13, 0], [-12, 0], { f: 'ok' })]];
  S.j2 = [[2, C([-3, -41], [2, -69], [0.1, 0.98], [16, -52], [-34, -66], [12, 0], [-14, 0], { f: 'grit', hk: 'open' })], [3, C([6, -40], [14, -66], [0.25, 1.04], [-8, -48], [54, -66], [18, 0], [-14, -3, 0.5], { f: 'yell', hk: 'splay', bOver: 1, bB: -0.6, s: [1.1, 0.96], sm: [[[[-36, -62], [8, -34], [54, -66]], 26, 'coatD'], [[[-30, -60], [14, -34], [60, -66]], 12, 'skin']] })], [6, C([5, -41], [12, -68], [0.15, 1], [-6, -46], [46, -76], [17, 0], [-14, 0], { f: 'yell', hk: 'splay', bOver: 1, bB: -0.6 })], [99, C([2, -43], [5, -72], [0, 1], [12, -46], [22, -56], [13, 0], [-12, 0], { f: 'ok', bOver: 1 })]];
  S.j3 = [[3, C([-4, -42], [-12, -69], [-0.2, 1], [14, -76], [-34, -72], [-12, -14, 0.6], [2, 0], { f: 'shock', hk: 'splay' })], [3, C([-2, -44], [-18, -68], [-0.3, 1.06], [10, -84], [-44, -78], [58, -56, -0.9, 1.25], [-2, 0], { f: 'yell', hk: 'splay', lF: 0.2, s: [1.08, 0.98], sm: [[[[-10, -10], [36, -8], [56, -52]], 24, 'shoeF'], [[[0, -10], [40, -12], [52, -46]], 9, 'sole']] })], [7, C([-3, -43], [-18, -67], [-0.26, 1.02], [8, -82], [-42, -72], [48, -64, -1.0], [-2, 0], { f: 'joy', hk: 'splay', lF: 0.2 })], [99, C([0, -42], [-4, -70], [-0.1, 1], [18, -60], [-24, -60], [22, -14, -0.3], [-6, 0], { f: 'fear', hk: 'open' })]];
  const bagOver = (x, y, a, s, sm) => (c, B) => { if (sm) smear(c, sm, 40, B.pack, 1); pack(c, B, x, y, a, s || 1.25, { shut: false }); };
  S.j4 = [[4, C([-8, -36], [-16, -61], [-0.1, 0.94], [-32, -36], [-28, -34], [12, 0], [-20, 0], { f: 'grit', nopack: 1, over: bagOver(-44, -26, -1.9, 1.2) })], [2, C([0, -40], [2, -70], [0.1, 1.04], [40, -50], [36, -52], [14, 0], [-16, 0], { f: 'yell', nopack: 1, s: [1.1, 0.96], bOver: 1, over: bagOver(56, -42, 1.4, 1.35, [[-52, -20], [6, 14], [56, -40]]) })], [3, C([4, -48], [4, -81], [-0.2, 1.12], [18, -114], [12, -114], [12, 0, 0.4], [-12, -3, 0.6], { f: 'yell', nopack: 1, s: [0.94, 1.08], bF: -1, bB: -1, over: bagOver(28, -140, 0.2, 1.35, [[62, -24], [84, -108], [30, -140]]) })], [8, C([2, -45], [-4, -76], [-0.3, 1.04], [-8, -112], [-14, -110], [13, 0], [-12, 0], { f: 'joy', nopack: 1, bF: -1, bB: -1, over: bagOver(-20, -132, -0.7, 1.2) })], [99, C([0, -42], [0, -71], [0, 1], [-10, -66], [-16, -62], [11, 0], [-11, 0], { f: 'dizzy', nopack: 1, over: bagOver(-24, -52, -0.2, 1) })]];
  S.a1 = [[2, C([0, -52], [-6, -80], [-0.1, 1], [16, -92], [-26, -92], [-8, -26, 0.8], [-6, -12, 0.5], { f: 'grit', hk: 'open' })], [4, C([0, -50], [-14, -74], [-0.2, 1.05], [6, -96], [-42, -86], [52, -42, -0.5, 1.2], [44, -34, -0.3], { f: 'yell', hk: 'splay', lF: 0.2, lB: 0.2, sm: [[[[-20, -18], [20, -14], [50, -44]], 24, 'shoeF'], [[[-24, -8], [10, -4], [42, -34]], 13, 'shoeB']] })], [99, C([0, -50], [-12, -75], [-0.15, 1], [6, -92], [-38, -88], [42, -44, -0.6], [34, -30, -0.3], { f: 'joy', hk: 'splay', lF: 0.2 })]];
  S.a2 = [[2, C([0, -54], [2, -84], [0, 1.05], [-24, -108], [-32, -96], [10, -20, 0.3], [-12, -14, 0.6], { f: 'grit', hk: 'open', bF: -1 })], [4, C([-6, -54], [16, -70], [0.45, 1.05], [54, -58], [46, -44], [-20, -26, 1], [-34, -36, 1.3], { f: 'yell', hk: 'splay', bOver: 1, s: [1.1, 0.95], sm: [[[[-24, -112], [40, -118], [54, -58]], 26, 'coat'], [[[-28, -96], [30, -100], [46, -44]], 14, 'skin']] })], [99, C([-6, -54], [14, -72], [0.35, 1], [44, -48], [38, -36], [-20, -28, 1], [-32, -34, 1.2], { f: 'yell', hk: 'splay', bOver: 1 })]];
  S.a3 = [[4, C([-2, -56], [-6, -86], [-0.2, 1.08], [-14, -124], [-20, -122], [14, -24, 0.1], [-6, -16, 0.5], { f: 'grit', nopack: 1, bF: -1, bB: -1, over: bagOver(-30, -140, -0.8, 1.25) })], [3, C([-8, -58], [12, -76], [0.5, 0.96], [42, -36], [36, -30], [-22, -34, 1.2], [-34, -44, 1.4], { f: 'yell', nopack: 1, bOver: 1, s: [1.06, 1.02], over: bagOver(54, -14, 1.9, 1.4, [[-30, -146], [70, -140], [56, -16]]) })], [99, C([-6, -56], [10, -76], [0.4, 1], [34, -34], [28, -28], [-20, -30, 1.1], [-30, -38, 1.3], { f: 'joy', nopack: 1, bOver: 1, over: bagOver(44, -14, 1.7, 1.25) })]];

  // hmm
  S.think = [[6, C([0, -43], [-1, -73], [-0.08, 1], [9, -82], [-4, -52], [10, 0], [-10, 0], { f: 'think', kF2: 'point' })], [6, C([0, -43], [-1, -73], [-0.14, 1.02], [8, -84], [-4, -53], [10, 0, -0.35], [-10, 0], { f: 'think', kF2: 'point' })], [6, C([0, -43], [-1, -73], [-0.08, 1], [9, -82], [-4, -52], [10, 0], [-10, 0], { f: 'think2', kF2: 'point' })], [6, C([0, -43], [-1, -73], [0.02, 1.02], [10, -84], [-4, -53], [10, 0, -0.35], [-10, 0], { f: 'think2', kF2: 'point' })]];
  S.hang = [[4, C([0, -52], [0, -82], [-0.1, 1.02], [10, -90], [-24, -92], [16, -22, 0], [-12, -6, 0.6], { f: 'think', kF2: 'point', kB2: 'splay' })], [4, C([0, -51], [0, -81], [-0.08, 1.02], [10, -89], [-26, -84], [4, -8, 0.3], [0, -22, 0.3], { f: 'think', kF2: 'point', kB2: 'splay' })], [4, C([0, -52], [0, -82], [-0.1, 1.02], [10, -90], [-24, -96], [-12, -6, 0.6], [16, -22, 0], { f: 'think2', kF2: 'point', kB2: 'splay' })], [4, C([0, -51], [0, -81], [-0.08, 1.02], [10, -89], [-26, -84], [0, -22, 0.3], [4, -8, 0.3], { f: 'think2', kF2: 'point', kB2: 'splay' })]];
  // in the bag with one arm. It's in here somewhere
  S.grab = [[2, C([1, -42], [6, -69], [0.3, 0.98], [18, -56], [-22, -84], [11, 0], [-11, 0], { f: 'grit', bB: -1, pk: [-3, 3, -0.2] })], [2, C([0, -44], [-1, -75], [-0.1, 1.08], [14, -50], [-18, -112], [10, 0], [-10, 0], { f: 'idea', kB2: 'fist', bB: -1, sm: [[[[-20, -76], [-30, -100], [-16, -114]], 14, 'coatD']] })]];

  // GET IN: the office chair
  const ride = (k, G) => and(G, { under: (c, B, t) => Q.chair(c, B, t, k) });
  const sit = C([-4, -42], [-9, -71], [0, 1.02], [20, -40], [-22, -44], [34, -30, -0.6], [28, -20, -0.4], { hk: 'splay', lF: -0.3, lB: -0.3 });
  S.chair = [[3, ride(0, and(sit, { f: 'grit', nk: [-2, -70], hF: [14, -36], hB: [-20, -36], fF: [16, 0, 0], fB: [-26, -2, 0.8] }))]];
  const spin = [ride(0, and(sit, { f: 'yell', hF: [30, -84], hB: [-34, -80], sm: [[[[-40, -34], [0, -14], [40, -30]], 16, 'teal', 0.9]] })), ride(1, and(sit, { f: 'joy', hip: [0, -40], nk: [0, -70], hF: [38, -66], hB: [-38, -70], fF: [16, -14, -0.1], fB: [-14, -16, 0.4], hd: [0.2, 0.96], sm: [[[[-40, -56], [0, -44], [44, -62]], 14, 'coat', 0.9]] })), ride(2, and(sit, { f: 'dizzy', hip: [4, -42], nk: [8, -71], hF: [-28, -78], hB: [34, -80], fF: [-30, -28, 0.8], fB: [-24, -18, 0.6], lF: 0.3, lB: 0.3, hd: [-0.4, 1], sm: [[[[44, -34], [0, -12], [-40, -30]], 16, 'teal', 0.9]] })), ride(3, and(sit, { f: 'joy', hip: [0, -40], nk: [0, -70], hF: [-36, -72], hB: [36, -62], fF: [-14, -14, 0.2], fB: [16, -14, 0], hd: [-0.1, 0.96], sm: [[[[44, -58], [0, -46], [-44, -66]], 14, 'coat', 0.9]] }))];
  S.spin = spin.map((G) => [3, G]);
  S.chairHit = [[4, ride(0, and(sit, { f: 'yell', hip: [-6, -46], nk: [-16, -72], hF: [-4, -100], hB: [-42, -92], fF: [50, -52, -1, 1.2], fB: [44, -40, -0.8, 1.2], lF: 0.1, lB: 0.1, s: [1.1, 1], sm: [[[[0, -14], [34, -14], [52, -48]], 26, 'shoeF'], [[[-6, -10], [28, -8], [44, -36]], 14, 'shoeB']] }))], [6, ride(0, and(sit, { f: 'joy', hip: [-5, -44], nk: [-12, -72], hF: [4, -96], hB: [-38, -90], fF: [44, -50, -1], fB: [38, -38, -0.8], lF: 0.1, lB: 0.1 }))]];
  S.chairNo = [[4, and(sit, { f: 'shock', hip: [-8, -44], nk: [-20, -68], hd: [-0.3, 1.1], hF: [6, -96], hB: [-46, -88], fF: [30, -48, -1], fB: [22, -36, -0.8], q: 1, under: (c, B, t) => put(c, 26, 0, 0.35, 1, () => Q.chair(c, B, t, 3)) })], [4, C([-6, -26], [-26, -34], [-1.0, 1.1], [-8, -72], [-52, -56], [24, -60, -1.4], [12, -56, -1.6], { f: 'shock', hk: 'splay', q: 1 })], [3, and(flat0, { hF: [-30, -30], hB: [-46, -16], fF: [46, -34, -1.3], fB: [40, -24, -1.2], s: [1.1, 0.84], f: 'ow' })], [22, and(flat0, { fF: [48, -14, -1.4], fB: [42, -8, -1.1], f: 'dizzy' })]];
  // GET IN: the pogo stick
  const stick = (y, k, a) => (c, B, t) => put(c, 0, y, a || 0, 1, () => Q.pogo(c, B, t, k));
  S.pogo = [[3, C([-3, -36], [-4, -62], [0.1, 0.88], [8, -46], [-6, -46], [8, -14], [-8, -14], { f: 'grit', s: [1.12, 0.9], under: stick(0, 1), bF: 0.6 })]];
  S.boing = [[3, C([-2, -58], [0, -94], [-0.1, 1.2], [8, -80], [-6, -80], [6, -30, 0.5], [-6, -28, 0.5], { f: 'yell', s: [0.8, 1.22], q: 1, under: stick(0, 0), sm: [[[[0, 60], [0, -40]], 40, 'coat', 0.8], [[[-12, 80], [-12, -10]], 12, 'red', 0.9]] })], [4, C([-2, -54], [-1, -86], [0, 1.1], [8, -74], [-6, -74], [7, -28], [-7, -28], { f: 'yell', q: 1, s: [0.92, 1.1], under: stick(0, 0), sm: [[[[0, 50], [0, -30]], 26, 'coat', 0.6]] })], [99, C([-2, -52], [-2, -82], [0, 1.02], [8, -72], [-6, -72], [7, -27], [-7, -27], { f: 'joy', q: 0, under: stick(0, 0) })]];
  S.bonk = [[4, C([-2, -50], [-1, -74], [0.1, 0.7], [8, -70], [-6, -70], [7, -27], [-7, -27], { f: 'grit', q: -1, s: [1.16, 0.9], under: stick(0, 0.3) })], [6, C([-2, -52], [-2, -82], [-0.4, 1.06], [22, -96], [-24, -96], [16, -26, 0], [-12, -22, 0.5], { f: 'joy', hk: 'splay', q: 1, under: (c, B, t) => put(c, 10, 6, 0.5, 1, () => Q.pogo(c, B, t, 0)) })]];
  S.bump = [[4, C([-2, -50], [-1, -72], [0, 0.62], [8, -70], [-6, -70], [7, -27], [-7, -27], { f: 'ow', q: -1, s: [1.2, 0.84], under: stick(0, 0.4) })], [5, C([0, -52], [-6, -80], [-0.5, 1.1], [24, -100], [-28, -98], [14, -14, 0.3], [-10, -10, 0.6], { f: 'dizzy', hk: 'splay', q: -1 })], [99, C([0, -52], [-6, -80], [-0.6, 1.05], [26, -108], [-30, -104], [10, -8, 0.3], [-14, -14, 0.6], { f: 'dizzy', hk: 'splay', q: -1 })]];
  S.pancake = [[4, C([0, -8], [2, -16], [0.1, 0.4], [44, -2], [-44, -2], [26, 0], [-26, 0], { f: 'ow', hk: 'splay', w: 1.7, hw: 1.7, nopack: 1, s: [1.1, 0.9], q: -1 })], [18, C([0, -8], [2, -17], [0.1, 0.46], [42, -2], [-42, -2], [24, 0], [-24, 0], { f: 'flat', hk: 'splay', w: 1.6, hw: 1.6, nopack: 1, q: -1 })], [3, C([0, -54], [0, -92], [0, 1.3], [10, -64], [-10, -64], [4, 0], [-4, 0], { f: 'shock', s: [0.76, 1.2], q: 1 })], [5, C([0, -40], [1, -68], [0, 0.92], [18, -48], [-18, -48], [11, 0], [-11, 0], { f: 'blink', hk: 'open', s: [1.08, 0.95] })]];
  // GET IN: a firework, and he isn't lighting it so much as holding on to it
  const rk = (a, lit, x, y) => (c, B, t) => put(c, x || 0, y || -52, a, 1, () => Q.rocket(c, B, t, lit));
  S.fuse = [[4, C([-12, -58], [-8, -86], [0.3, 0.98], [16, -72], [6, -70], [2, -34, 0.2], [-24, -34, 0.5], { f: 'fear', under: rk(0, 0) })], [4, C([-12, -59], [-9, -88], [0.1, 1.04], [16, -72], [6, -70], [2, -34, 0.2], [-24, -34, 0.5], { f: 'shock', q: 1, under: rk(-0.04, 0) })]];
  S.zoom = [[2, C([-24, -64], [-2, -84], [0.3, 1.1], [26, -72], [22, -66], [-52, -70, 1.3], [-60, -58, 1.4], { f: 'yell', s: [1.16, 0.94], under: rk(0, 1), sm: [[[[-240, -52], [-60, -52]], 46, 'coatL', 0.75], [[[-200, -78], [-30, -76]], 14, 'coat', 0.9]] })], [2, C([-24, -65], [-3, -87], [0.2, 1.12], [26, -72], [22, -66], [-54, -80, 1.3], [-60, -66, 1.4], { f: 'yell', s: [1.18, 0.93], q: 1, under: rk(0.03, 1), sm: [[[[-260, -56], [-60, -52]], 40, 'red', 0.6], [[[-180, -84], [-30, -82]], 14, 'coat', 0.9]] })], [2, C([-24, -63], [-2, -82], [0.36, 1.1], [26, -71], [22, -65], [-54, -60, 1.3], [-62, -50, 1.4], { f: 'shock', s: [1.16, 0.95], q: 1, under: rk(-0.03, 1), sm: [[[[-230, -48], [-60, -52]], 46, 'gold', 0.7], [[[-210, -74], [-30, -74]], 14, 'coat', 0.9]] })]];
  S.tumble = S.flip.map(([n, G]) => [3, and(G, { sm: null, f: 'dizzy' })]);
  S.fizz = [[5, C([-10, -44], [-10, -74], [0.3, 1], [8, -60], [-26, -56], [6, 0], [-20, 0], { f: 'think2', q: 0, under: rk(0, 0, 32, -24) })], [5, C([-8, -42], [-2, -69], [0.55, 1.02], [14, -50], [-26, -56], [6, 0], [-20, 0], { f: 'nose', q: 0, under: rk(0, 0, 32, -24) })]];
  S.soot = [[4, C([0, -42], [-1, -72], [0, 1.04], [22, -66], [-24, -66], [12, 0], [-12, 0], { f: 'soot', hk: 'splay', s: [1.06, 0.98] })], [10, C([0, -44], [0, -74], [0, 1], [12, -44], [-12, -44], [9, 0], [-9, 0], { f: 'soot' })], [8, C([0, -43], [0, -73], [0.12, 0.98], [12, -43], [-12, -43], [9, 0], [-9, 0], { f: 'soot' })]];

  // HIT IT: a fish
  const fishAt = (x, y, a, b, s) => (c, B, t) => put(c, x, y, a, s || 1.12, () => Q.fish(c, B, t, b));
  S.fish0 = [[3, C([-6, -42], [-10, -70], [-0.1, 1], [-32, -82], [-28, -76], [13, 0], [-16, 0], { f: 'grit', bF: -1, under: fishAt(-32, -82, -2.4, 0.4) })]];
  S.fish1 = [[2, C([5, -41], [12, -68], [0.2, 1.05], [38, -74], [34, -70], [18, 0], [-14, -2, 0.4], { f: 'yell', bOver: 1, s: [1.08, 0.97], over: (c, B, t) => { smear(c, [[-50, -120], [50, -160], [108, -66]], 60, B.fish, 0.95); smear(c, [[-40, -112], [50, -146], [104, -58]], 20, B.fishL, 1); fishAt(40, -76, 0.14, -0.5)(c, B, t); } })], [3, C([5, -41], [11, -68], [0.2, 1], [38, -64], [34, -60], [18, 0], [-14, 0], { f: 'yell', bOver: 1, over: fishAt(40, -62, 0.4, 0.5) })]];
  S.fish2 = [[2, C([4, -41], [9, -69], [-0.1, 1.05], [28, -84], [24, -82], [17, 0], [-14, -2, 0.4], { f: 'yell', bOver: 1, s: [1.06, 0.98], over: (c, B, t) => { smear(c, [[112, -20], [96, -120], [-8, -130]], 56, B.fish, 0.95); smear(c, [[108, -28], [90, -112], [-2, -122]], 18, B.fishL, 1); fishAt(26, -86, -2.6, -0.5)(c, B, t); } })], [3, C([2, -42], [2, -71], [-0.12, 1], [8, -96], [4, -94], [15, 0], [-13, 0], { f: 'joy', bOver: 1, bF: -1, over: fishAt(6, -96, -2.9, 0.4) })]];
  S.fish3 = [[3, C([-4, -34], [2, -60], [0.2, 0.92], [16, -26], [10, -24], [16, 0], [-16, 0], { f: 'grit', s: [1.08, 0.92], bOver: 1, over: fishAt(16, -24, 0.7, 0.6) })], [3, C([6, -48], [8, -80], [-0.3, 1.14], [24, -112], [18, -110], [16, 0, 0.3], [-10, -4, 0.6], { f: 'yell', bOver: 1, bF: -1, s: [0.94, 1.08], over: (c, B, t) => { smear(c, [[92, 6], [130, -90], [40, -186]], 66, B.fish, 0.95); smear(c, [[86, 0], [120, -90], [40, -176]], 22, B.fishL, 1); fishAt(24, -114, -1.2, -0.6)(c, B, t); } })], [9, C([3, -45], [2, -76], [-0.2, 1.04], [8, -114], [2, -112], [14, 0], [-12, 0], { f: 'joy', bOver: 1, bF: -1, over: fishAt(8, -116, -1.8, 0.3) })]];
  S.fishNo = [[5, C([-2, -43], [-4, -73], [0.1, 1], [18, -60], [12, -54], [10, 0], [-11, 0], { f: 'think2', bOver: 1, over: fishAt(18, -58, -1.5, 0.1) })], [4, C([-2, -43], [-4, -73], [0.1, 1], [18, -60], [12, -54], [10, 0], [-11, 0], { f: 'nose', bOver: 1, over: fishAt(18, -58, -1.7, 0.5) })], [3, C([-2, -42], [-14, -68], [-0.9, 0.86], [18, -60], [10, -52], [12, 0], [-12, 0], { f: 'shock', bOver: 1, s: [1.06, 0.98], over: (c, B, t) => { smear(c, [[60, -124], [10, -150], [-28, -92]], 52, B.fish, 0.95); fishAt(18, -58, -2.4, -0.6)(c, B, t); } })], [3, C([-2, -42], [6, -68], [0.8, 0.86], [18, -60], [10, -52], [12, 0], [-12, 0], { f: 'ow', bOver: 1, over: (c, B, t) => { smear(c, [[-40, -96], [0, -150], [48, -108]], 52, B.fish, 0.95); fishAt(18, -58, -1.1, 0.6)(c, B, t); } })], [3, C([-2, -42], [-14, -68], [-0.9, 0.86], [18, -60], [10, -52], [12, 0], [-12, 0], { f: 'ow', bOver: 1, over: (c, B, t) => { smear(c, [[60, -124], [10, -150], [-28, -92]], 52, B.fish, 0.95); fishAt(18, -58, -2.4, -0.6)(c, B, t); } })], [14, C([-1, -43], [-4, -72], [-0.1, 1], [16, -56], [10, -50], [11, 0], [-12, 0], { f: 'dizzy', bOver: 1, over: fishAt(16, -54, -1.45, 0) })]];
  // HIT IT: the swatter
  const sw = (x, y, a, k, s) => (c, B, t) => put(c, x, y, a, s || 1, () => Q.swat(c, B, t, k));
  S.swat0 = [[4, C([-6, -42], [-10, -71], [-0.2, 1.02], [-22, -112], [-28, -108], [13, 0], [-16, 0], { f: 'grit', bF: -1, bB: -1, under: sw(-22, -112, -2.3, 1) })]];
  S.swat1 = [[3, C([6, -42], [14, -68], [0.25, 1.06], [48, -76], [42, -70], [18, 0], [-14, -3, 0.5], { f: 'yell', bOver: 1, s: [1.06, 0.98], over: (c, B, t) => { smear(c, [[-90, -190], [70, -250], [142, -70]], 74, B.red, 0.92); smear(c, [[-80, -176], [66, -230], [130, -72]], 24, '#ff9a86', 0.9); sw(48, -78, 0.35, 0.36, 1.05)(c, B, t); } })], [3, C([5, -40], [15, -64], [0.35, 1], [44, -44], [38, -40], [18, 0], [-14, 0], { f: 'yell', bOver: 1, over: sw(44, -44, 0.85, 0.4, 1.05) })], [9, C([4, -40], [13, -65], [0.3, 1], [42, -42], [36, -38], [17, 0], [-14, 0], { f: 'joy', bOver: 1, over: sw(42, -42, 0.75, 0.7) })]];
  S.swatNo = [[6, C([-2, -43], [-3, -73], [0, 1], [24, -80], [-14, -46], [10, 0], [-11, 0], { f: 'think2', under: sw(24, -80, -1.35, 1), over: (c, B, t) => put(c, 34 - 10 * sin(t * 9), -118 + 6 * cos(t * 13), 0, 1, () => Q.fly(c, B, t)) })], [8, C([-2, -43], [-3, -73], [0, 1], [26, -84], [-14, -46], [10, 0], [-11, 0], { f: 'nose', under: sw(26, -84, -1.2, 1), over: (c, B, t) => put(c, 15, -92, 0, 1, () => Q.fly(c, B, t)) })], [3, C([-6, -42], [-16, -68], [-0.5, 0.8], [10, -66], [-14, -46], [11, 0], [-13, 0], { f: 'ow', s: [1.06, 0.98], over: (c, B, t) => { smear(c, [[96, -170], [70, -190], [-4, -110]], 60, B.red, 0.9); sw(12, -62, -1.95, 1)(c, B, t); } })], [9, C([-6, -42], [-14, -69], [-0.4, 0.86], [10, -64], [-14, -46], [11, 0], [-13, 0], { f: 'ow', over: sw(12, -60, -1.9, 1) })], [12, C([-2, -43], [-4, -73], [-0.1, 1], [20, -52], [-14, -46], [10, 0], [-11, 0], { f: 'dizzy', under: sw(20, -50, 0.9, 0.8), mid: (c, B, t, J) => put(c, J.hx2 + 1, J.hy2, 0, 1, () => { c.globalAlpha *= 0.55; c.strokeStyle = B.redD; c.lineWidth = 2; for (let i = -1; i < 2; i++) { line(c, B, [[-11, i * 9], [12, i * 9]], 2, B.red); line(c, B, [[i * 9, -14], [i * 9, 14]], 2, B.red); } }) })]];
  // HIT IT: the fridge
  const fr = (x, y, a, s) => (c, B, t) => put(c, x, y, a, s || 1, () => Q.fridge(c, B, t));
  S.fridge0 = [[4, C([-6, -32], [2, -56], [0.2, 0.92], [28, -34], [22, -20], [10, 0], [-24, -2, 0.5], { f: 'grit', bOver: 1, bF: 0.4, over: fr(66, 0, 0) })], [4, C([-4, -30], [6, -50], [0.4, 0.9], [30, -36], [26, -22], [6, 0], [-30, -4, 0.8], { f: 'ow', bOver: 1, bF: 0.4, over: fr(68, 0, 0.1), s: [1.04, 0.97] })]];
  S.fridge1 = [[3, C([4, -34], [26, -52], [0.5, 1.02], [58, -62], [56, -42], [-10, 0, 0.4], [-36, -5, 0.9], { f: 'yell', bOver: 1, s: [1.1, 0.95], over: (c, B, t) => { fr(94, 0, 0.62)(c, B, t); } })], [99, C([6, -26], [32, -38], [0.7, 0.98], [64, -34], [60, -24], [-16, -3, 0.8], [-40, -6, 1], { f: 'joy', bOver: 1 })]];
  S.fridgeNo = [[5, C([-2, -34], [4, -60], [0.1, 0.94], [22, -52], [18, -34], [12, 0], [-14, 0], { f: 'grit', bOver: 1, over: fr(54, 0, 0.06) })], [5, C([-4, -32], [-4, -58], [-0.2, 0.94], [18, -62], [14, -44], [12, 0], [-14, 0], { f: 'shock', q: 1, bOver: 1, over: fr(48, 0, -0.32) })], [3, C([-6, -22], [-16, -38], [-0.6, 0.9], [8, -52], [2, -38], [10, 0], [-14, 0], { f: 'shock', q: 1, bOver: 1, over: fr(40, 0, -0.95) })]];
  const under = (n) => ({ only: 1, over: (c, B, t) => { line(c, B, [[30, -10], [47, -9]], B.stick ? TW : 7.6); shoe(c, B, [52, -2, -1.3 + 0.16 * n], B.shoeF); shoe(c, B, [46, 0, -1.5 - 0.14 * n], B.shoeB); put(c, 38, -38, -PI / 2, [1, 1], () => Q.fridge(c, B, t)); const y = n > 0 ? -84 - n * 5 : -76; if (B.stick) { line(c, B, [[-86, -4], [-106, -26], [-102, y + 20]], TW, B.legs); return; } line(c, B, [[-86, -4], [-106, -26], [-102, y + 34]], 12.4); line(c, B, [[-86, -4], [-106, -26], [-102, y + 34]], 7.2, B.coat); put(c, -102, y + 28, 0, 1, () => { hand(c, B, [0, 0], [0, 8], n > 1 ? 'point' : 'splay'); }); } });
  const crushed = C([0, -10], [-60, -10], [-1.2, 1], [-94, -52], [-60, -4], [34, -2, -1.4], [26, 0, -1.4], {});
  S.squash = [[4, and(crushed, under(0))], [6, and(crushed, under(1))], [6, and(crushed, under(-1))], [6, and(crushed, under(1))], [14, and(crushed, under(2))]];

  // THROW IT: bowling
  const bl = (x, y, a) => (c, B, t) => put(c, x, y, 0, 1, () => Q.ball(c, B, t, a));
  S.ball0 = [[3, C([-4, -40], [2, -67], [0.2, 0.98], [18, -46], [12, -40], [12, 0], [-14, 0], { f: 'grit', bOver: 1, over: bl(26, -44, 0) })], [3, C([-4, -36], [6, -60], [0.1, 0.98], [-38, -56], [22, -66], [18, 0], [-26, -3, 0.6], { f: 'grit', bF: -0.4, kB2: 'open', under: bl(-46, -56, -1) })]];
  S.ball1 = [[3, C([4, -30], [18, -48], [0.1, 1.04], [48, -14], [-30, -72], [24, 0], [-38, -6, 0.9], { f: 'yell', kF2: 'open', kB2: 'splay', s: [1.08, 0.96], sm: [[[[-48, -50], [-10, 12], [50, -16]], 40, 'ball', 0.95], [[[-46, -54], [-10, 0], [46, -20]], 13, 'ballL', 1]] })], [4, C([4, -32], [12, -56], [-0.1, 1.04], [30, -92], [-30, -70], [22, 0], [-44, -10, 1.1], { f: 'yell', kF2: 'splay', kB2: 'splay', bF: -1 })], [9, C([2, -34], [8, -60], [-0.05, 1], [24, -98], [-24, -54], [20, 0], [-46, -14, 1.2], { f: 'joy', kF2: 'fist', bF: -1 })]];
  S.ballNo = [[4, C([-4, -40], [2, -67], [0.2, 0.98], [18, -46], [12, -40], [12, 0], [-14, 0], { f: 'ok', bOver: 1, over: bl(26, -46, 0) })], [4, C([-3, -41], [0, -70], [0.4, 1], [24, -62], [16, -58], [12, 0], [-14, 0], { f: 'nose', hk: 'splay', bOver: 1, over: bl(20, -28, 1) })], [4, C([-3, -46], [-6, -78], [-0.2, 1.2], [26, -100], [-32, -100], [14, 0], [-14, 0], { f: 'shock', hk: 'splay', q: 1, s: [0.92, 1.08], over: bl(17, -16, 2) })]];
  const hop = (y, f, a) => C([-2, -46 - y], [0, -74 - y], [a, 1.02], [20, -36 - y], [14, -32 - y], [20, -30 - y, -0.2], [-6, -y, 0.1], { f, bOver: 1, over: (c, B) => { put(c, 27, -36 - y, 0, 1, () => star(c, B, 8, B.gold, 2)); put(c, 46, -16, 0, 1, () => Q.ball(c, B, 0, 2)); } });
  S.hop = [[4, hop(4, 'ow', 0.2)], [4, hop(18, 'yell', -0.1)], [4, hop(10, 'ow', 0.15)], [4, hop(0, 'grit', 0.25)]];
  // THROW IT: the vacuum cleaner
  const vac = (x, y, a, j) => ({ under: (c, B, t) => put(c, -46, 0, 0, 1, () => Q.vac(c, B, t, 1)), over: (c, B, t) => { Q.hose(c, B, [[-20, -24], [-6, 6], [x - 6, y + 2]]); put(c, x, y + (j || 0), a, 1, () => Q.nozzle(c, B)); } });
  S.vac0 = [[4, C([-4, -42], [-8, -71], [-0.05, 1], [20, -52], [10, -46], [14, 0], [-16, 0], Object.assign({ f: 'grit', bOver: 1 }, vac(22, -52, -0.1)))]];
  const vacA = (a, j, f) => { const x = 24 * cos(a) + 4, y = -62 + 24 * sin(a); return C([-5, -41 + j], [-11, -70 + j], [-0.1, 1], [x - 4, y], [x - 16, y + 7], [16, 0], [-18, 0], Object.assign({ f, bOver: 1 }, vac(x, y, a, j))); };
  S.vac1 = [[2, vacA(-0.5, 0, 'yell')], [2, vacA(-0.55, 1.6, 'grit')], [2, vacA(-0.45, -1.2, 'yell')], [2, vacA(-0.52, 1, 'grit')]];
  S.vac2 = [[3, C([-10, -38], [-22, -64], [-0.3, 0.98], [14, -70], [2, -62], [14, 0, -0.3], [-24, 0], Object.assign({ f: 'shock', bOver: 1, s: [1.05, 0.98] }, vac(18, -72, -0.3)))], [9, C([-5, -41], [-9, -70], [-0.1, 1], [20, -56], [8, -50], [14, 0], [-17, 0], Object.assign({ f: 'joy', bOver: 1 }, vac(22, -56, -0.2)))]];
  const stuck = (n) => ({ under: (c, B, t) => put(c, -46, 0, 0, 1, () => Q.vac(c, B, t, 1)), over: (c, B) => { Q.hose(c, B, [[-20, -24], [66, -20], [50, -92]]); put(c, 36 + n * 2, -92, PI, 1, () => Q.nozzle(c, B)); } });
  S.vacNo = [[5, C([-3, -43], [-5, -73], [0.1, 1], [24, -80], [18, -70], [10, 0], [-12, 0], Object.assign({ f: 'think2', bOver: 1 }, stuck(3)))], [3, C([-3, -43], [-3, -73], [0.4, 1.1, 5], [40, -86], [36, -96], [10, 0], [-12, 0], Object.assign({ f: 'shock', hw: 0.7, bOver: 1 }, stuck(-3)))], [3, C([-6, -42], [-6, -72], [0.5, 1.2, 6], [42, -88], [38, -98], [14, 0, -0.3], [-14, 0], Object.assign({ f: 'shock', hw: 0.6, bOver: 1 }, stuck(-2)))], [3, C([-8, -42], [-8, -72], [0.5, 1.26, 6], [42, -88], [38, -98], [10, 0], [-10, -8, 0.4], Object.assign({ f: 'ow', hw: 0.55, bOver: 1 }, stuck(-4)))], [3, C([-6, -42], [-6, -72], [0.5, 1.2, 6], [42, -88], [38, -98], [14, 0, -0.3], [-14, 0], Object.assign({ f: 'shock', hw: 0.6, bOver: 1 }, stuck(-2)))], [3, C([-10, -40], [-26, -62], [-0.7, 1.05], [20, -92], [-44, -86], [20, -10, -0.5], [-12, 0], { f: 'shock', hk: 'splay', s: [1.1, 0.96], q: 1 })], [12, C([-2, -43], [-4, -73], [-0.1, 1.34], [14, -46], [-14, -46], [10, 0], [-11, 0], { f: 'dizzy', hw: 0.72, q: 1 })]];
  // THROW IT: a present
  const bx = (x, y, a, s) => (c, B, t) => put(c, x, y, a || 0, s || 0.86, () => Q.parcel(c, B, t, 0));
  S.mail0 = [[3, C([-3, -41], [0, -70], [0, 1], [18, -52], [14, -46], [12, 0], [-13, 0], { f: 'smug', bOver: 1, over: bx(24, -40, 0) })], [3, C([-7, -38], [-14, -64], [-0.1, 0.98], [-26, -70], [-30, -62], [14, 0], [-20, 0], { f: 'grit', bF: -1, under: bx(-42, -56, -0.5) })]];
  S.mail1 = [[3, C([4, -44], [10, -73], [0, 1.08], [40, -96], [34, -94], [16, 0], [-14, -4, 0.6], { f: 'yell', hk: 'open', bOver: 1, bF: -1, s: [1.04, 1], sm: [[[[-42, -60], [-6, -130], [42, -98]], 30, 'box', 0.9]] })], [5, C([2, -43], [5, -72], [0, 1], [32, -78], [28, -72], [14, 0], [-13, 0], { f: 'joy', hk: 'open', bOver: 1 })], [8, C([-4, -36], [-6, -62], [0.1, 0.94], [10, -84], [-22, -84], [11, 0], [-15, 0], { f: 'blink', hk: 'open', bF: -1, bB: 1 })]];
  S.mailNo = [[7, C([-3, -42], [-2, -71], [0.3, 1], [16, -46], [12, -40], [11, 0], [-12, 0], { f: 'joy', bOver: 1, over: bx(24, -34, 0) })], [6, C([-3, -42], [-1, -71], [0.45, 1.02], [18, -62], [8, -40], [11, 0], [-12, 0], { f: 'nose', bOver: 1, over: (c, B, t) => put(c, 24, -34, 0, 0.86, () => Q.parcel(c, B, t, 1)) })], [3, C([-4, -42], [-20, -64], [-1.1, 0.72], [18, -76], [-40, -72], [14, 0, -0.3], [-10, 0], { f: 'ow', hk: 'splay', s: [1.08, 0.97], over: (c, B, t) => { put(c, 26, -32, 0, 0.86, () => Q.parcel(c, B, t, 1)); put(c, 24, -58, -2.3, 0.9, () => Q.glove(c, B, t, 26)); } })], [5, C([-3, -46], [-22, -66], [-1.2, 1.04], [2, -96], [-50, -88], [26, -24, -0.8], [8, -8, -0.3], { f: 'dizzy', hk: 'splay' })]];

  // LAST PICK: a very big button
  const btn = (k) => (c, B) => { box(c, 14, -30, 44, 30, 4); ink(c, B, B.steelD, 3.4); box(c, 19, -42 + k * 9, 34, 16 - k * 5, 6); ink(c, B, B.red, 3.4); line(c, B, [[25, -38 + k * 9], [40, -38 + k * 9]], 2.6, '#ff9a86'); };
  S.slap = [[3, C([-4, -46], [-6, -77], [-0.1, 1.06], [6, -120], [-24, -60], [10, 0], [-13, -3, 0.4], { f: 'grit', kF2: 'open', bF: -1, over: btn(0) })], [3, C([2, -36], [12, -58], [0.5, 0.96], [37, -34], [-26, -72], [12, 0], [-22, -5, 0.8], { f: 'yell', kF2: 'splay', s: [1.06, 0.95], over: (c, B) => { smear(c, [[6, -122], [52, -110], [38, -36]], 24, B.coat); btn(1)(c, B); } })]];
  // ALL OF IT: he pulls the cord on the bag, and gets down
  S.cord = [[4, C([-2, -42], [-2, -71], [0.1, 1], [12, -62], [-14, -46], [11, 0], [-12, 0], { f: 'smug', kF2: 'fist' })], [3, C([-4, -43], [-8, -72], [-0.1, 1.06], [44, -78], [-20, -56], [14, 0], [-14, 0], { f: 'yell', s: [1.05, 0.99], bF: -0.5, over: (c, B) => { line(c, B, [[0, -62], [44, -78]], 3, B.red); } })]];
  S.duck = [[4, C([-6, -20], [4, -40], [0.5, 0.86], [14, -58], [-10, -58], [12, 0], [-20, -2, 0.6], { f: 'ow', hk: 'open', bF: -1, bB: 1, pk: [2, -10, 0.3], s: [1.04, 0.96] })], [4, C([-6, -19], [5, -38], [0.55, 0.84], [15, -56], [-9, -57], [12, 0], [-20, -2, 0.6], { f: 'fear', hk: 'open', bF: -1, bB: 1, pk: [3, -6, 0.1] })]];
  S.peek = [[6, C([-5, -26], [2, -50], [0.2, 0.96], [16, -62], [-12, -58], [12, 0], [-18, 0], { f: 'fear', hk: 'open', bF: -1, bB: 1 })], [99, C([0, -43], [0, -73], [0, 1], [24, -72], [-14, -46], [11, 0], [-11, 0], { f: 'joy', kF2: 'thumb', bF: 0.7 })]];
  S.shrug = [[5, C([0, -43], [0, -73], [0.05, 0.98], [24, -58], [-24, -58], [10, 0], [-10, 0], { f: 'flat', hk: 'open', bF: -1, bB: -1 })], [99, C([0, -44], [0, -72], [0.12, 0.95], [28, -66], [-28, -66], [10, 0], [-10, 0], { f: 'flat', hk: 'open', bF: -1, bB: -1 })]];
  const mk = (x, f, a, o) => C([-1, -43], [1, -73], [a, 1], [x, -78], [-14, -46], [11, 0], [-12, 0], Object.assign({ f, kF2: 'point', bF: 0.6 }, o));
  S.point = [[4, mk(20, 'idea', -0.1, { hF: [10, -108], bF: -1 })], [3, mk(46, 'yell', 0.1, { hip: [3, -42], nk: [8, -71], s: [1.06, 0.98], sm: [[[[10, -112], [44, -114], [46, -80]], 18, 'coat']] })], [99, mk(40, 'smug', 0.05, { hip: [2, -43], nk: [5, -72] })]];
  S.mash = [[3, C([-4, -40], [-2, -68], [0.3, 0.96], [26, -72], [18, -44], [11, 0], [-14, 0], { f: 'yell', hk: 'splay', bOver: 1, sm: [[[[20, -40], [40, -56], [26, -72]], 14, 'coat']] })], [3, C([-4, -39], [-1, -66], [0.35, 0.94], [28, -40], [22, -74], [11, 0], [-14, 0], { f: 'ow', hk: 'splay', bOver: 1, sm: [[[[20, -74], [44, -60], [28, -40]], 14, 'coat']] })], [3, C([-4, -40], [-2, -68], [0.28, 0.96], [24, -56], [26, -58], [11, 0], [-14, 0], { f: 'yell', hk: 'splay', bOver: 1 })]];
  S.cheer = [[5, C([0, -32], [1, -58], [0, 0.9], [16, -34], [-16, -34], [12, 0], [-12, 0], { f: 'grit', s: [1.08, 0.92] })], [4, C([0, -58], [0, -92], [-0.1, 1.12], [22, -128], [-20, -126], [10, -20, 0.5], [-10, -18, 0.5], { f: 'joy', hk: 'fist', q: 1, bF: -1, s: [0.92, 1.1] })], [6, C([0, -66], [0, -96], [-0.1, 1.04], [26, -126], [-26, -124], [20, -32, 0.1], [-18, -30, 0.6], { f: 'joy', hk: 'splay', q: 1, bF: -1 })], [4, C([0, -54], [0, -85], [0, 1.02], [28, -112], [-28, -110], [9, -10, 0.3], [-9, -8, 0.4], { f: 'joy', hk: 'splay', q: 1, bF: -1 })], [5, C([0, -28], [2, -52], [0.05, 0.84], [24, -26], [-24, -26], [14, 0], [-14, 0], { f: 'joy', hk: 'open', s: [1.14, 0.88] })]];
  // who, me?
  S.me = [[12, C([0, -44], [0, -74], [-0.05, 1], [13, -46], [-13, -46], [10, 0], [-10, 0], { f: 'think2' })], [6, C([-2, -43], [-4, -73], [-0.5, 1], [13, -46], [-16, -48], [10, 0], [-10, 0], { f: 'shock' })], [10, C([-2, -43], [-4, -73], [-0.6, 1], [13, -46], [-16, -48], [10, 0], [-10, 0], { f: 'think2' })], [8, C([0, -44], [1, -74], [0.05, 1.02], [6, -62], [-13, -46], [10, 0], [-10, 0], { f: 'think', kF2: 'point', bF: -1, eF: [24, -58] })], [8, C([0, -44], [1, -74], [0.05, 1.06], [6, -62], [-13, -46], [10, 0], [-10, 0], { f: 'idea', q: 1, kF2: 'point', eF: [24, -58] })]];
  // asleep on the way in: he walked here with the map upside down
  const map = (a) => (c, B) => put(c, 25, -62, a, 1, () => { path(c, [[-17, -16], [-5, -20], [6, -15], [18, -19], [18, 13], [6, 17], [-5, 12], [-17, 16]]); ink(c, B, B.cream, 2.8); line(c, B, [[-5, -20], [-5, 12]], 1.6); line(c, B, [[6, -15], [6, 17]], 1.6); line(c, B, [[-13, 6], [-2, -4], [4, 4], [13, -8]], 2.4, B.red); line(c, B, [[10, -11], [16, -5]], 2.2, B.red); line(c, B, [[16, -11], [10, -5]], 2.2, B.red); });
  const lost = (fF, fB, y, a, f, m) => C([0, -43 + y], [2, -73 + y], [0.12, 1], [14, -58 + y], [12, -52 + y], fF, fB, { f, bOver: 1, over: map(m), bF: 0.8, hd: [a, 1] });
  S.map = [[6, lost([14, 0, -0.2], [-13, -3, 0.5], 1, 0.15, 'think2', 0.02)], [6, lost([4, 0], [-4, -9, 0.2], 0, 0.12, 'think2', 0)], [6, lost([-10, -2, 0.4], [14, -2, -0.3], 1, 0.15, 'think2', -0.03)], [6, lost([-2, -9, 0.2], [4, 0], 0, 0.12, 'think2', 0)]];
  S.mapFlip = [[7, lost([10, 0], [-10, 0], 0, 0.3, 'think', PI * 0.25)], [4, lost([10, 0], [-10, 0], 0, 0.2, 'think', PI * 0.6)], [10, lost([10, 0], [-10, 0], 0, 0.15, 'nose', PI)], [6, lost([10, 0], [-10, 0], -1, -0.05, 'shock', PI)]];
  S.nap = [[18, C([-4, -12], [-10, -40], [-0.1, 0.98], [8, -14], [-22, -6], [34, -3, -1.1], [28, -3, -1.1], { f: 'sleep', nopack: 1 })], [18, C([-4, -12], [-10, -41.5], [-0.16, 1.02], [8, -15], [-22, -6], [34, -3, -1.1], [28, -3, -1.1], { f: 'sleep', nopack: 1 })]];
  S.walk = [[7, C([0, -43], [2, -73], [0.05, 1], [-10, -48], [14, -50], [14, 0, -0.3], [-13, -3, 0.5])], [7, C([0, -45], [2, -75], [0.02, 1.02], [4, -46], [2, -46], [3, 0], [-4, -9, 0.2])], [7, C([0, -43], [2, -73], [0.05, 1], [16, -50], [-12, -48], [-12, -3, 0.5], [14, 0, -0.3])], [7, C([0, -45], [2, -75], [0.02, 1.02], [2, -46], [4, -46], [-4, -9, 0.2], [3, 0])]];
  for (const k in S) T[k] = S[k].reduce((a, f) => a + f[0], 0) / 60;
  /** the drawing that's up at time t. Loops, unless it's told to hold the last one */
  function at(name, t, hold) { const L = S[name]; if (!L) return st; const D = T[name]; let q = hold ? min(t, D - 0.0001) : ((t % D) + D) % D; for (const [n, G] of L) { q -= n / 60; if (q < 1e-6) return G; } return L[L.length - 1][1]; }

  // =====================================================================
  // TICKED OFF stands and runs his own way. (drawing for drawing, so everything else about him keeps time)
  // =====================================================================
  const INPEN = new Map(), penned = (G) => INPEN.get(G) || G;
  (function () {
    // hands on his hips, leaning one way and then the other, and every so often he marks something
    const hip = (x, y, a, f, o) => C([x * 0.3, -44 + y], [x, -76 + y], [a, 1 + y * 0.012], [x * 0.3 + 6, -46 + y], [x * 0.3 - 6, -46 + y], [18, 0], [-18, 0], Object.assign({ eF: [x + 27, -59 + y * 1.6], eB: [x - 27, -59 + y * 1.6], lF: 0, lB: 0, f }, o));
    const air = (n) => (c, B) => { const V = [[41, -98], [51, -84], [76, -124]].slice(0, n); if (n > 1) { line(c, B, V, 9.5, B.edge); line(c, B, V, 6, B.legs); } };
    const does = (h, a, n, f) => hip(-3, 0, a, f, { hF: h, eF: null, bF: -0.7, over: air(n) });
    const I = [hip(2, 0, 0.06, 'ok'), hip(2, 1.4, 0.1, 'ok'), hip(1.5, 2.2, 0.12, 'ok'), hip(0, 1, 0, 'blink'), hip(-3, 0, -0.2, 'ok'), hip(-3, 1.6, -0.24, 'smug'), does([40, -98], -0.1, 1, 'smug'), does([50, -84], 0.06, 2, 'smug'), does([73, -121], 0.02, 3, 'joy'), does([70, -117], 0, 3, 'joy'), hip(0, 2.4, 0.08, 'joy'), hip(1, 1, 0.04, 'blink')];
    S.idle.forEach(([, G], i) => INPEN.set(G, I[i]));
    // running: legs everywhere, arms straight up, delighted
    const go = (hy, nx, a, hF, hB, fF, fB, o) => C([0, hy], [nx, hy - 30], [a, 1], hF, hB, fF, fB, Object.assign({ f: 'yell', bF: -0.5, bB: 0.5 }, o));
    const N = [go(-38, 9, -0.12, [52, -106], [-34, -104], [42, -4, -0.3], [-40, -14, 1.1]), go(-34, 11, -0.06, [54, -92], [-34, -90], [14, 0], [-30, -26, 1.5], { s: [1.05, 0.95] }), go(-43, 10, -0.14, [48, -118], [-28, -120], [-10, 0, 0.2], [12, -24, 0]), go(-54, 9, -0.2, [50, -128], [-34, -126], [-36, -14, 0.9], [38, -30, -0.4], { f: 'joy' })];
    const M = N.map((G) => and(G, { fF: G.fB, fB: G.fF, hF: [G.hF[0] - 3, G.hF[1] - 9], hB: [G.hB[0] - 4, G.hB[1] + 8] })), Z = N.concat(M);
    S.run.forEach(([, G], i) => INPEN.set(G, Z[i]));
    INPEN.set(S.port[0][1], hip(0, 0, 0.04, 'ok', { port: 1 })); INPEN.set(S.cut[0][1], C([0, -44], [2, -76], [-0.05, 1], [50, -108], [-6, -46], [18, 0], [-18, 0], { port: 1, cut: 1, f: 'joy', bF: 0.4, eB: [-27, -59] }));
    INPEN.set(S.cheer[2][1], C([2, -52], [-9, -84], [-0.1, 1.04], [32, -122], [-54, -112], [44, -56, -0.9], [-6, -4, 0.4], { f: 'joy', bF: 0.4, bB: -0.4 }));
  })();

  // =====================================================================
  // A POSE FROM SOMEBODY ELSE. (Whatever they do to him, he's got a drawing for it)
  // =====================================================================
  const K = {
    idle: P(0.03, 0, 0.42, 0.3, -0.36, 0.2, 0.2, -0.1, -0.22, -0.05), think: P(-0.02, -0.1, 0.9, 2.2, 0.3, 1.2, 0.2, -0.1, -0.22, -0.05), cutin: P(0.08, 0.1, 1.95, 0.1, -0.4, 0.3, 0.35, -0.3, -0.35, -0.1), charge: P(0.1, 0.2, 0.9, 1.5, 0.7, 1.7, 0.3, -0.2, -0.3, -0.1), portrait: P(0.02, 0.02, 0.5, 0.4, -0.4, 0.3, 0.15, -0.1, -0.15, -0.05), victory: P(0, -0.1, 2.7, 0.2, -2.6, -0.2, 0.3, -0.1, -0.3, 0),
    j1w: P(-0.12, -0.1, -1.4, -0.4, 0.6, 0.6, 0.3, -0.1, -0.4, -0.05), j1: P(0.22, 0.1, 1.55, 0, -0.5, 0.3, 0.45, -0.3, -0.4, -0.3), j2w: P(0.05, 0, 0.4, 0.8, -1.5, -0.3, 0.3, -0.1, -0.4, -0.05), j2: P(0.3, 0.1, -0.5, 0.3, 1.5, 0, 0.5, -0.3, -0.4, -0.3), j3w: P(-0.25, -0.2, 1.4, 0.2, -1.6, -0.1, -0.4, -0.6, 0.05, -0.05), j3: P(-0.5, -0.2, 1.9, 0.3, -2, -0.1, 1.5, 0.1, 0, -0.02), j4w: P(-0.3, 0, -0.9, 0.3, -0.8, 0.3, 0.6, -0.5, -0.6, -0.1), j4: P(0, -0.2, 2.9, 0.1, 2.8, 0.1, 0.25, -0.1, -0.3, -0.1),
    a1: P(-0.4, -0.1, 2, 0.4, -1.9, -0.2, 1.4, 0, 1.2, 0.1), a2: P(0.9, 0.3, 1.6, 0, 1.4, 0.1, -0.6, -0.6, -0.9, -0.5), a3: P(0.7, 0.2, 1.1, 0, 0.9, 0.1, -0.7, -0.6, -1, -0.4), shrug: P(0, 0.1, 1.1, 0.9, -1.1, -0.9, 0.2, -0.05, -0.2, 0), point: P(0.1, 0, 1.6, 0, -0.3, 0.2, 0.3, -0.2, -0.3, 0),
  };
  const LOOK = [[K.idle, 'idle'], [K.think, 'think'], [K.cutin, 'cut'], [K.charge, 'mash'], [K.portrait, 'port'], [K.victory, 'cheer'], [K.j1w, 'j1', 0], [K.j1, 'j1', 1], [K.j2w, 'j2', 0], [K.j2, 'j2', 1], [K.j3w, 'j3', 0], [K.j3, 'j3', 1], [K.j4w, 'j4', 0], [K.j4, 'j4', 2], [K.a1, 'a1', 1], [K.a2, 'a2', 1], [K.a3, 'a3', 1], [K.shrug, 'shrug', 1], [K.point, 'point', 2], [PO.stand, 'idle'], [PO.idle, 'idle'], [PO.dash, 'dash', 1], [PO.backdash, 'bdash', 1], [PO.jump, 'up', 1], [PO.fall, 'fall'], [PO.land, 'land', 0], [PO.crouch, 'land', 1], [PO.hurt, 'hurt', 1], [PO.hurt2, 'hurt2', 1], [PO.launched, 'fly'], [PO.down, 'down', 2], [PO.getup, 'getup', 1], [PO.kneel, 'kneel'], [PO.look, 'think'], [PO.push, 'fridge0', 0], [PO.castUp, 'cheer', 2]];
  const W = [1.2, 0.5, 0.7, 0.35, 0.7, 0.35, 0.9, 0.45, 0.9, 0.45];
  function read(p) { let b = null, m = 1.55; for (const L of LOOK) { let d = 0; for (let i = 0; i < 10 && d < m; i++) d += abs(L[0][i] - p[i]) * W[i]; if (d < m) { m = d; b = L; } } return b; }
  /** nothing like any of them: he's drawn from wherever his joints are */
  function loose(pup) { const J = pup.J, s = J.s || 1, f = J.facing || 1, q = (n) => [((J[n].x - pup.x) * f) / s, (J[n].y - pup.y) / s], an = (a, b) => { const A = q(a), B = q(b); return U.clamp(atan2(B[0] - A[0], B[1] - A[1]) * 0.8, -1.5, 1.5) * -1; }; const hip = q('hip'), nk = q('neck'), hd = q('head'), ta = atan2(nk[0] - hip[0], hip[1] - nk[1]), ha = atan2(hd[0] - nk[0], nk[1] - hd[1]); return C(hip, nk, [U.wrapAngle ? U.wrapAngle(ha - ta * 0.4) : ha - ta * 0.4, 1], q('hF'), q('hB'), q('fF').concat(an('kF', 'fF')), q('fB').concat(an('kB', 'fB')), { eF: q('eF'), eB: q('eB'), kF: q('kF'), kB: q('kB'), f: 'ow', hk: 'splay' }); }

  const PIN = { hip: (J) => [J.hx, J.hy], neck: (J) => [J.nx, J.ny], sh: (J) => [J.sx, J.sy], head: (J) => [J.hx2, J.hy2], eF: (J) => J.eF, hF: (J, G) => G.hF, eB: (J) => J.eB, hB: (J, G) => G.hB, kF: (J) => J.kF, fF: (J) => J.aF, kB: (J) => J.kB, fB: (J) => J.aB, tip: (J, G) => G.hF };
  /** pick the drawing, and put his joints where it's got them (so sparks and hands and hats land in the right place) */
  function rig(pup) {
    const X = pup.fx, fresh = X.sq && pup.t - X.sqT < 0.05 && pup.t >= X.sqT; let G = null, rot = 0, y = 0;
    if (fresh) { G = X.sq; rot = X.sqR || 0; } else {
      const n = floor(pup.t * 12); if (X.rd !== n || !X.rg) { X.rd = n; const L = read(pup.tgt); X.rl = L; X.rf = null; if (!L) X.rf = loose(pup); X.rot8 = round((pup.pose[10] || 0) / (PI / 6)) * (PI / 6); X.rg = 1; } const L = X.rl; if (L) { G = L[2] === undefined ? at(L[1], pup.t) : S[L[1]][L[2]][1]; rot = X.rot8; if (!pup.grounded && abs(rot) < 0.01) y = 0; } else { G = X.rf || loose(pup); rot = 0; }
      y += pup.pose[12] || 0; if (!L) y = 0;
    }
    if (palOf(pup).pen) G = penned(G); X.G = G; X.rot = rot; X.gy = y; const J = pup.J, s = J.s || pup.scale, f = pup.facing, q = joints(G), c = cos(rot), n = sin(rot);
    for (const k in PIN) { const p = PIN[k](q, G); let x = p[0], v = p[1]; if (rot) { const dx = x, dy = v + 56; x = dx * c - dy * n; v = dx * n + dy * c - 56; } if (J[k]) { J[k].x = pup.x + f * x * s; J[k].y = pup.y + (v + y) * s; } }
    const ux = J.head.x - J.neck.x, uy = J.head.y - J.neck.y, l = hypot(ux, uy) || 1; J.up.x = ux / l; J.up.y = uy / l; J.fw.x = -f * J.up.y; J.fw.y = f * J.up.x;
  }
  /** hand him a drawing for this tick. r: turned round his middle */
  const cel = (pup, name, t, hold, r) => { const X = pup.fx; X.sq = typeof name === 'string' ? at(name, t || 0, hold) : name; X.sqN = name; X.sqT = pup.t; X.sqR = r || 0; return X.sq; };

  const flatOf = (B, col, ink2) => { const q = { suit: B.suit, stick: B.stick, pen: B.pen }; for (const k in B) if (k !== 'suit' && k !== 'stick' && k !== 'pen') q[k] = col; q.ink = q.edge = ink2 || col; return q; }, FL = new Map();
  const palOf = (pup) => (pup.style && pup.style.DT) || (pup.def && pup.def.DT) || PAL;
  function draw(ctx, pup, B, alpha) { const X = pup.fx; if (!X.G) rig(pup); const s = pup.J.s || pup.scale; ctx.save(); ctx.globalAlpha = alpha; ctx.translate(pup.x, pup.y); ctx.scale(pup.facing * s, s); if (X.gy) ctx.translate(0, X.gy); if (X.rot) { ctx.translate(0, -56); ctx.rotate(X.rot); ctx.translate(0, 56); } ctx.lineJoin = ctx.lineCap = 'round'; body(ctx, X.G, B, pup.t); ctx.restore(); }
  const flash = (B) => { const k = B === PAL ? 'p' : 's'; if (!FL.has(k)) FL.set(k, flatOf(B, '#ffffff', B.ink)); return FL.get(k); };
  let tmp = null;
  function sil(ctx, pup, J, color, alpha) {
    const B = palOf(pup), key = color + (B.suit ? 's' : B.pen ? 'r' : ''); if (!FL.has(key)) { if (FL.size > 40) FL.clear(); FL.set(key, flatOf(B, color)); } const F = FL.get(key); if (alpha >= 0.99) { draw(ctx, pup, F, 1); return; }
    // see-through: it's painted on its own sheet first, so where two parts cross isn't twice as dark
    const s = pup.J.s || 1, m = ctx.getTransform(), z = min(3, max(1, hypot(m.a, m.b))) , R = 150 * s, n = Math.ceil(R * 2 * z); if (n > 2400) { draw(ctx, pup, F, alpha); return; } if (!tmp) tmp = document.createElement('canvas'); if (tmp.width !== n) { tmp.width = n; tmp.height = n; } const g = tmp.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n); g.setTransform(z, 0, 0, z, (R - pup.x) * z, (R + 60 * s - pup.y) * z); draw(g, pup, F, 1); ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(tmp, pup.x - R, pup.y - R - 60 * s, n / z, n / z); ctx.restore();
  }
  const mid = (ctx, pup, J, alpha) => { const B = palOf(pup); if (pup.noHead && pup.fx.G) { const G = pup.fx.G; pup.fx.G = and(G, { hw: 0.001 }); draw(ctx, pup, pup.flash > 0 ? flash(B) : B, alpha); pup.fx.G = G; return; } draw(ctx, pup, pup.flash > 0 ? flash(B) : B, alpha); };

  for (const n of ['cord', 'duck', 'peek']) S[n] = S[n].map(([k, G]) => [k, and(G, { bag: 1 })]); // the bag only comes out when he needs it
  SL.DitherArt = { PAL, C, S, T, K, Q, at, cel, rig, mid, sil, body, joints, smear, path, ink, oval, box, put, line, star, pack, shoe, hand, head, and, st, palOf, E };
})();
