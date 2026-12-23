/* =====================================================================
   GRUDU's stone: everything he pulls out of the ground is drawn here,
   in flat cartoon facets with ink round them, moss on top and old
   carvings that light up when the mountain is listening. The kit itself
   is in grudu.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, INK = SL.INK || '#1c1b1f';
  const TAU = Math.PI * 2, { sin, cos, min, max, PI, pow, abs, atan2 } = Math;
  /** shadow, stone, lit stone, brightest; earth; moss dark, moss, moss light; the light in the carvings */
  const S0 = '#5d4531', S1 = '#8d7456', S2 = '#b59c78', S3 = '#d8c5a2', DIRT = '#4a3526', G0 = '#2f5a1c', G1 = '#4f8a2e', G2 = '#86bf4c', RUNE = '#d9ff8a', RUNE_RGB = '200,255,120';

  const poly = (ctx, p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); };
  const inked = (ctx, fill, w) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = w || 3; ctx.lineJoin = 'round'; ctx.stroke(); };
  const rnd = (i) => { const s = sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

  /** a boulder. The light always comes from the top left, however it's turned. o: { moss, sq (how squat), w (ink) } */
  function rock(ctx, x, y, r, rot, seed, o) {
    o = o || {}; const n = 9, sq = o.sq || 0.9, P = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + (rnd(seed + i) - 0.5) * 0.35 + (rot || 0), q = r * (0.82 + 0.2 * rnd(seed * 3 + i)); P.push(cos(a) * q, sin(a) * q * sq); }
    ctx.save(); ctx.translate(x, y); poly(ctx, P); ctx.fillStyle = S1; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = S0; poly(ctx, [r * 1.2, -r * 0.5, r * 0.42, -r * 0.1, r * 0.2, r * 0.42, -r * 0.7, r * 0.55, -r, r * 1.2, r * 1.2, r * 1.2]); ctx.fill();
    ctx.fillStyle = S2; poly(ctx, [-r * 1.2, r * 0.1, -r * 0.62, -r * 0.05, -r * 0.3, -r * 0.42, r * 0.36, -r * 0.5, r * 0.5, -r * 1.2, -r * 1.2, -r * 1.2]); ctx.fill();
    ctx.fillStyle = S3; poly(ctx, [-r * 0.6, -r * 0.42, -r * 0.42, -r * 0.7, r * 0.05, -r * 0.8, -r * 0.1, -r * 0.62]); ctx.fill();
    if (o.moss) { ctx.fillStyle = G1; ctx.beginPath(); ctx.moveTo(-r * 1.2, -r * 1.3); ctx.lineTo(-r * 1.1, -r * 0.32); for (let i = 0; i <= 8; i++) { const u = i / 8; ctx.quadraticCurveTo(U.lerp(-1.1, 1.1, u - 0.06) * r, (-0.2 - 0.3 * rnd(seed + i * 5)) * r, U.lerp(-1.1, 1.1, u) * r, -(0.48 + 0.1 * (i % 2)) * r); } ctx.lineTo(r * 1.2, -r * 1.3); ctx.closePath(); ctx.fill(); ctx.fillStyle = G2; ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.92, r * 0.6, r * 0.22, -0.1, 0, TAU); ctx.fill(); }
    ctx.restore();
    poly(ctx, P); ctx.strokeStyle = INK; ctx.lineWidth = o.w || max(1.6, min(3.4, r * 0.11)); ctx.lineJoin = 'round'; ctx.stroke();
    if (r > 14) { ctx.lineWidth *= 0.65; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.3); ctx.lineTo(r * 0.24, r * 0.02); ctx.lineTo(r * 0.36, r * 0.3); ctx.stroke(); }
    ctx.restore();
  }
  /** a carved spiral, the mark of Mount Kog. lit: 0 (just cut) to 1 (glowing) */
  function spiral(ctx, x, y, r, lit, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a || 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const go = () => { ctx.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 26, q = r * (0.08 + 0.92 * u), b = u * TAU * 2.1; ctx.lineTo(cos(b) * q, sin(b) * q); } ctx.stroke(); };
    if (lit > 0.05) { ctx.strokeStyle = 'rgba(' + RUNE_RGB + ',' + 0.35 * lit + ')'; ctx.lineWidth = r * 0.55; go(); }
    ctx.strokeStyle = lit > 0.05 ? RUNE : S0; ctx.lineWidth = max(1.6, r * 0.18); go(); ctx.restore();
  }
  /** blades of grass standing along y, from x0 to x1 */
  function grass(ctx, x0, x1, y, h, seed, t) {
    const n = max(2, Math.round(abs(x1 - x0) / 7));
    for (let i = 0; i <= n; i++) { const x = U.lerp(x0, x1, i / n), q = h * (0.5 + 0.7 * rnd(seed + i)), l = sin((t || 0) * 3 + i) * 2 + (rnd(seed + i * 3) - 0.5) * 6; ctx.fillStyle = i % 3 ? G1 : G2; ctx.beginPath(); ctx.moveTo(x - 2.6, y + 1); ctx.quadraticCurveTo(x - 1, y - q * 0.6, x + l, y - q); ctx.quadraticCurveTo(x + 2, y - q * 0.5, x + 2.8, y + 1); ctx.closePath(); ctx.fill(); }
  }
  function pine(ctx, x, y, h) {
    ctx.fillStyle = DIRT; ctx.fillRect(x - h * 0.05, y - h * 0.2, h * 0.1, h * 0.22);
    poly(ctx, [x - h * 0.3, y - h * 0.16, x - h * 0.13, y - h * 0.44, x - h * 0.22, y - h * 0.44, x, y - h, x + h * 0.22, y - h * 0.44, x + h * 0.13, y - h * 0.44, x + h * 0.3, y - h * 0.16]); inked(ctx, G0, max(1.4, h * 0.05));
    ctx.fillStyle = G1; poly(ctx, [x - h * 0.24, y - h * 0.2, x - h * 0.09, y - h * 0.44, x - h * 0.15, y - h * 0.48, x, y - h * 0.9, x - h * 0.01, y - h * 0.2]); ctx.fill();
  }

  /** a standing stone, held by its narrow end at the origin and pointing down +x, with the earth it came out of still on the far end */
  function menhir(ctx, L, W, lit, seed) {
    const w = W / 2, s = seed || 1;
    // roots and earth on the end that was in the ground
    ctx.fillStyle = DIRT; ctx.strokeStyle = DIRT; ctx.lineCap = 'round'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const y = U.lerp(-0.8, 0.8, i / 5) * w; ctx.beginPath(); ctx.moveTo(L * 0.92, y); ctx.quadraticCurveTo(L + 12, y + 5 * sin(i * 3), L + 14 + 13 * rnd(s + i), y * 1.25 + 7 * sin(i * 5)); ctx.stroke(); }
    const P = [0, -w * 0.52, L * 0.1, -w * 0.7, L * 0.34, -w * 0.84, L * 0.62, -w * 0.94, L * 0.88, -w * 1.06, L * 0.99, -w * 0.78, L * 1.02, 0, L * 0.98, w * 0.84, L * 0.84, w * 1.04, L * 0.5, w * 0.9, L * 0.2, w * 0.76, L * 0.02, w * 0.56, -L * 0.03, 0];
    poly(ctx, P); ctx.fillStyle = S1; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = S2; poly(ctx, [-L, -W * 2, L * 2, -W * 2, L * 0.9, -w * 0.5, L * 0.66, -w * 0.28, L * 0.36, -w * 0.42, L * 0.12, -w * 0.18, -L * 0.1, -w * 0.2]); ctx.fill();
    ctx.fillStyle = S3; poly(ctx, [L * 0.12, -w * 0.62, L * 0.4, -w * 0.78, L * 0.56, -w * 0.72, L * 0.3, -w * 0.56]); ctx.fill();
    ctx.fillStyle = S0; poly(ctx, [-L * 0.1, W * 2, L * 2, W * 2, L * 1.02, w * 0.2, L * 0.7, w * 0.58, L * 0.4, w * 0.48, L * 0.1, w * 0.42]); ctx.fill();
    // earth and moss up the far end
    ctx.fillStyle = DIRT; ctx.beginPath(); ctx.moveTo(L * 1.2, -W); for (let i = 0; i <= 6; i++) ctx.lineTo(L * (0.86 + (i % 2) * 0.05), U.lerp(-1.2, 1.2, i / 6) * w); ctx.lineTo(L * 1.2, W); ctx.closePath(); ctx.fill();
    ctx.fillStyle = G1; ctx.beginPath(); ctx.moveTo(L * 0.5, -W); for (let i = 0; i <= 7; i++) ctx.lineTo(L * U.lerp(0.5, 0.92, i / 7), -w * (0.98 - (i % 2 ? 0.34 : 0.12) - 0.16 * sin(i))); ctx.lineTo(L, -W); ctx.closePath(); ctx.fill();
    ctx.restore();
    poly(ctx, P); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.stroke();
    // what somebody cut into it, a very long time ago
    const col = lit > 0.05 ? RUNE : S0; spiral(ctx, L * 0.64, w * 0.04, w * 0.44, lit); ctx.strokeStyle = col; ctx.lineWidth = max(1.6, W * 0.06); ctx.beginPath();
    for (const x of [0.24, 0.32, 0.4]) { ctx.moveTo(L * x - w * 0.18, -w * 0.4); ctx.lineTo(L * x + w * 0.12, 0); ctx.lineTo(L * x - w * 0.18, w * 0.4); } ctx.stroke();
  }
  /** a flat river stone, spinning as it skips */
  function skipper(ctx, r, t, lit) {
    const ry = r * 0.4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.ellipse(0, 0, r, ry, 0, 0, TAU); inked(ctx, S1, max(2.6, r * 0.1));
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.96, ry * 0.94, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = S0; ctx.beginPath(); ctx.ellipse(0, ry * 0.9, r * 1.1, ry * 0.8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = S2; ctx.beginPath(); ctx.ellipse(0, -ry * 0.34, r * 0.86, ry * 0.56, 0, 0, TAU); ctx.fill();
    // the bands in it, going round
    ctx.strokeStyle = S3; ctx.lineWidth = max(1.6, r * 0.07); for (let i = 0; i < 4; i++) { const u = ((i / 4 + t * 2.6) % 1) * 2 - 1; ctx.beginPath(); ctx.moveTo(u * r, -ry * 0.75); ctx.quadraticCurveTo(u * r * 1.16, 0, u * r, ry * 0.8); ctx.stroke(); }
    ctx.restore(); ctx.save(); ctx.scale(1, 0.44); spiral(ctx, 0, -ry * 0.9, r * 0.42, lit, -t * 16); ctx.restore();
  }
  /** a wave of earth, breaking toward +x. The origin is on the floor under its crest; the top of it is at -h */
  function wave(ctx, w, h, t, lit) {
    const back = (k) => { ctx.moveTo(-w * 1.25, 4); ctx.bezierCurveTo(-w * 0.72, -h * 0.06, -w * 0.52, -h * 0.9 * k, -w * 0.02, -h * 1.0 * k); };
    const path = () => { ctx.beginPath(); back(1); ctx.bezierCurveTo(w * 0.26, -h * 1.1, w * 0.62, -h * 1.0, w * 0.74, -h * 0.58); ctx.bezierCurveTo(w * 0.56, -h * 0.74, w * 0.3, -h * 0.66, w * 0.34, -h * 0.34); ctx.bezierCurveTo(w * 0.38, -h * 0.12, w * 0.6, -h * 0.02, w * 0.92, 4); ctx.closePath(); };
    path(); ctx.fillStyle = S1; ctx.fill(); ctx.save(); ctx.clip();
    // the layers it's torn up through
    ctx.fillStyle = DIRT; ctx.beginPath(); ctx.moveTo(-w * 1.3, 10); ctx.bezierCurveTo(-w * 0.6, -h * 0.02, -w * 0.3, -h * 0.52, w * 0.12, -h * 0.56); ctx.bezierCurveTo(w * 0.24, -h * 0.4, w * 0.3, -h * 0.1, w * 1.1, 10); ctx.closePath(); ctx.fill();
    ctx.lineCap = 'round'; for (const [k, c, lw] of [[0.86, S2, 0.075], [0.72, S0, 0.05], [0.6, S2, 0.04]]) { ctx.strokeStyle = c; ctx.lineWidth = h * lw; ctx.setLineDash([h * 0.34, h * 0.1]); ctx.lineDashOffset = t * 260; ctx.beginPath(); back(k); ctx.bezierCurveTo(w * 0.22, -h * 1.06 * k, w * 0.5, -h * 0.96 * k, w * 0.66, -h * 0.6 * k); ctx.stroke(); } ctx.setLineDash([]);
    for (let i = 0; i < 5; i++) rock(ctx, -w * (0.62 - i * 0.22) + w * 0.06 * sin(i * 4), -h * (0.1 + 0.1 * i) * (i < 4 ? 1 : 0.8), h * (0.07 + 0.045 * rnd(i + 3)), t * 5 + i, i + 2, { w: 2 });
    ctx.fillStyle = 'rgba(28,18,12,0.3)'; ctx.beginPath(); ctx.moveTo(w * 0.74, -h * 0.58); ctx.bezierCurveTo(w * 0.5, -h * 0.84, w * 0.18, -h * 0.76, w * 0.22, -h * 0.34); ctx.bezierCurveTo(w * 0.26, -h * 0.08, w * 0.5, 0, w * 0.95, 8); ctx.lineTo(w, -h); ctx.closePath(); ctx.fill();
    ctx.restore(); path(); ctx.strokeStyle = INK; ctx.lineWidth = 3.8; ctx.lineJoin = 'round'; ctx.stroke();
    // slabs along the lip, like teeth, and boulders coming over it
    for (let i = 0; i < 6; i++) { const u = i / 5, x = U.lerp(0.3, 0.76, u) * w, y = -h * U.lerp(1.0, 0.6, pow(u, 1.7)), a = U.lerp(-0.9, 0.75, u), l = h * (0.17 + 0.08 * (i % 2)); ctx.save(); ctx.translate(x, y); ctx.rotate(a); poly(ctx, [-l * 0.2, -l * 0.44, l * 0.7, -l * 0.3, l * 1.1, l * 0.06, l * 0.6, l * 0.36, -l * 0.2, l * 0.44]); inked(ctx, i % 2 ? S2 : S1, 2.6); ctx.restore(); }
    for (let i = 0; i < 7; i++) { const u = (i / 7 + t * 1.5) % 1, x = U.lerp(0.42, 0.98, u) * w, y = -h * (0.86 - 0.9 * u * u); rock(ctx, x, y, h * (0.05 + 0.06 * rnd(i)), t * 9 + i, i, { w: 2 }); }
    // the turf it lifted with it
    ctx.strokeStyle = INK; ctx.lineWidth = h * 0.1 + 5; ctx.beginPath(); ctx.moveTo(-w * 1.02, -h * 0.05); ctx.bezierCurveTo(-w * 0.62, -h * 0.2, -w * 0.5, -h * 0.9, -w * 0.02, -h * 1.0); ctx.bezierCurveTo(w * 0.08, -h * 1.03, w * 0.16, -h * 1.04, w * 0.26, -h * 1.02); ctx.stroke(); ctx.strokeStyle = G1; ctx.lineWidth = h * 0.1; ctx.stroke(); ctx.strokeStyle = G2; ctx.lineWidth = h * 0.035; ctx.stroke();
    grass(ctx, -w * 0.22, w * 0.24, -h * 1.03, h * 0.13, 4, t * 3);
    if (lit) spiral(ctx, -w * 0.1, -h * 0.52, h * 0.16, lit, t * 3);
  }
  /** a mountain, k of the way out of the ground: w half-wide, h tall, flat enough on top to stand on. snow: how much of the top is white */
  function peak(ctx, w, h, k, snow, seed) {
    if (k <= 0.02) return; const H = h * k, X = (a) => a * w, Y = (a) => -a * H;
    const L = [-1, 0, -0.8, 0.2, -0.7, 0.24, -0.5, 0.52, -0.4, 0.55, -0.24, 0.82, -0.17, 0.85, -0.1, 1], R = [0.1, 1, 0.2, 0.84, 0.3, 0.78, 0.4, 0.58, 0.54, 0.5, 0.7, 0.24, 0.82, 0.2, 1, 0], M = (p) => p.map((v, i) => (i % 2 ? Y(v) + 3 : X(v)));
    ctx.save(); const P = M(L.concat(R)); poly(ctx, P); ctx.fillStyle = S1; ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = S0; poly(ctx, M([0.04, 1.02, 0.08, 0.8, -0.02, 0.62, 0.14, 0.42, 0.06, 0.24, 0.3, 0, 1.2, 0, 1.2, 1.1])); ctx.fill();
    ctx.fillStyle = S2; poly(ctx, M([-0.3, 1.1, -0.06, 0.96, -0.16, 0.68, -0.32, 0.5, -0.36, 0.28, -0.62, 0.1, -0.74, 0, -1.2, 0, -1.2, 1.1])); ctx.fill();
    ctx.fillStyle = S1; poly(ctx, M([-0.44, 0.44, -0.3, 0.32, -0.52, 0.08, -0.62, 0.2])); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(-0.02), Y(0.62)); ctx.lineTo(X(0.14), Y(0.42)); ctx.lineTo(X(0.06), Y(0.24)); ctx.moveTo(X(0.42), Y(0.4)); ctx.lineTo(X(0.36), Y(0.2)); ctx.lineTo(X(0.5), Y(0.08)); ctx.moveTo(X(-0.5), Y(0.36)); ctx.lineTo(X(-0.42), Y(0.18)); ctx.stroke();
    if (snow > 0) { const b = 1 - 0.36 * snow; ctx.fillStyle = '#f7f6f1'; poly(ctx, M([-0.6, 1.1, -0.42, b - 0.06, -0.3, b + 0.06, -0.22, b - 0.08, -0.1, b + 0.05, 0.0, b - 0.12, 0.1, b + 0.04, 0.2, b - 0.06, 0.3, b + 0.05, 0.5, b - 0.02, 0.6, 1.1])); ctx.fill(); ctx.fillStyle = '#c9d3dc'; poly(ctx, M([0.03, 1.1, 0.06, b + 0.14, 0.02, b - 0.06, 0.1, b + 0.04, 0.2, b - 0.06, 0.3, b + 0.05, 0.5, b - 0.02, 0.6, 1.1])); ctx.fill(); }
    ctx.restore(); poly(ctx, P); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();
    if (snow <= 0) { ctx.fillStyle = G1; ctx.fillRect(X(-0.1), Y(1) - 2, X(0.2), 8); grass(ctx, X(-0.1), X(0.1), Y(1), 11, 3, 0); }
    if (k > 0.5) { const q = min(1, (k - 0.5) * 3) * h * 0.14; for (const [a, b, z] of [[-0.74, 0.2, 1], [-0.62, 0.32, 0.8], [0.78, 0.18, 1], [0.6, 0.38, 0.75], [-0.88, 0.08, 1.1], [0.9, 0.08, 1.15]]) pine(ctx, X(a), Y(b) + 6, q * z * (0.9 + 0.3 * rnd(seed + a * 9))); }
    ctx.restore();
  }
  /** him, asleep: a mossy boulder with a face. crack: 0 to 1, how close he is to getting up */
  function sleeper(ctx, R, t, crack, awake) {
    const b = 1 + 0.025 * sin(t * 5); ctx.save(); ctx.scale(1 / b, b); rock(ctx, 0, -R * 0.78, R, 0, 12, { moss: true, sq: 0.86, w: 3.8 }); ctx.restore();
    grass(ctx, -R * 0.5, R * 0.55, -R * 1.52, R * 0.26, 7, t);
    // a flower's taken root up there
    ctx.strokeStyle = G0; ctx.lineWidth = 2.4; const fx = R * 0.3 + sin(t * 3) * 2, fy = -R * 1.92; ctx.beginPath(); ctx.moveTo(R * 0.26, -R * 1.5); ctx.quadraticCurveTo(R * 0.22, -R * 1.7, fx, fy); ctx.stroke();
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 0.3; ctx.beginPath(); ctx.arc(fx + cos(a) * R * 0.085, fy + sin(a) * R * 0.085, R * 0.075, 0, TAU); ctx.fillStyle = '#fff6d8'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke(); } ctx.beginPath(); ctx.arc(fx, fy, R * 0.06, 0, TAU); ctx.fillStyle = '#f2b632'; ctx.fill();
    // the face
    ctx.strokeStyle = INK; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; const ey = -R * 0.82;
    for (const x of [-0.12, 0.42]) { ctx.beginPath(); if (awake) { ctx.fillStyle = RUNE; ctx.ellipse(x * R, ey, R * 0.13, R * 0.1, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo((x - 0.17) * R, ey - R * (x < 0 ? 0.2 : 0.1)); ctx.lineTo((x + 0.17) * R, ey - R * (x < 0 ? 0.1 : 0.2)); } else ctx.arc(x * R, ey - R * 0.05, R * 0.13, 0.25, PI - 0.25); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(R * 0.02, -R * 0.42); ctx.quadraticCurveTo(R * 0.16, -R * (awake ? 0.5 : 0.36), R * 0.34, -R * 0.43); ctx.stroke();
    if (crack > 0) { ctx.save(); ctx.globalAlpha *= min(1, crack * 2); for (const [c, w] of [['rgba(' + RUNE_RGB + ',0.4)', 0.16], [RUNE, 0.05]]) { ctx.strokeStyle = c; ctx.lineWidth = R * w; ctx.lineJoin = 'round'; ctx.beginPath(); for (const l of [[-0.6, -1.3, -0.42, -1.0, -0.56, -0.74, -0.36, -0.44, -0.44, -0.12], [0.62, -1.2, 0.74, -0.9, 0.62, -0.62, 0.8, -0.36], [0.06, -1.5, 0.16, -1.24, 0.04, -1.04]]) for (let i = 0; i < l.length * min(1, 0.4 + crack); i += 2) i ? ctx.lineTo(l[i] * R, l[i + 1] * R) : ctx.moveTo(l[i] * R, l[i + 1] * R); ctx.stroke(); } ctx.restore(); }
  }

  // ---------------- the old man of the mountain ----------------
  /** a finger of stone blocks from (x, y): angles a then a + b */
  function finger(ctx, x, y, l, w, a, b) {
    const mx = x + cos(a) * l, my = y + sin(a) * l, ex = mx + cos(a + b) * l * 0.85, ey = my + sin(a + b) * l * 0.85;
    const seg = (x0, y0, x1, y1, q, c) => { const d = atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(d); poly(ctx, [-q * 0.24, -q * 0.44, L * 0.5, -q * 0.54, L + q * 0.2, -q * 0.4, L + q * 0.28, q * 0.3, L * 0.6, q * 0.52, -q * 0.24, q * 0.46]); inked(ctx, c, 3.4); ctx.fillStyle = S3; poly(ctx, [0, -q * 0.32, L * 0.5, -q * 0.4, L * 0.9, -q * 0.28, L * 0.5, -q * 0.2]); ctx.fill(); ctx.restore(); };
    seg(mx, my, ex, ey, w * 0.88, S1); seg(x, y, mx, my, w, S2);
  }
  /** his hand, lying palm up with the wrist toward -x. grip: 0 open, 1 closed */
  function hand(ctx, s, grip, lit) {
    ctx.save(); ctx.scale(s, s); const g = grip;
    poly(ctx, [-420, 40, -300, 8, -84, 10, -70, 66, -300, 112, -430, 150]); inked(ctx, S1, 4); ctx.fillStyle = S0; poly(ctx, [-424, 112, -300, 78, -78, 46, -72, 62, -300, 108, -428, 146]); ctx.fill(); ctx.fillStyle = G1; poly(ctx, [-418, 42, -300, 11, -190, 11, -220, 24, -262, 20, -300, 34, -340, 30, -380, 50, -418, 54]); ctx.fill();
    finger(ctx, 58, 16, 40, 30, -0.1 - g * 0.95, -0.35 - g * 1.0);
    poly(ctx, [-92, 2, -40, -7, 40, -4, 68, 8, 66, 44, 26, 64, -60, 70, -96, 46]); inked(ctx, S1, 4); ctx.fillStyle = S2; poly(ctx, [-86, 5, -40, -3, 38, 0, 60, 10, 0, 18, -60, 20]); ctx.fill(); ctx.fillStyle = S0; poly(ctx, [-90, 44, 0, 44, 62, 30, 62, 42, 24, 60, -58, 66]); ctx.fill();
    finger(ctx, 62, 26, 44, 32, 0.02 - g * 0.95, -0.4 - g * 1.0); finger(ctx, 54, 42, 40, 30, 0.12 - g * 0.95, -0.4 - g * 1.0); finger(ctx, -34, 4, 34, 30, -1.0 + g * 0.35, 0.45 + g * 0.5);
    spiral(ctx, -16, 42, 13, lit); ctx.restore();
  }
  /** and closed: a fist coming straight down */
  function fist(ctx, s, lit) {
    ctx.save(); ctx.scale(s, s);
    poly(ctx, [-46, -90, -58, -330, -74, -620, 74, -620, 60, -330, 48, -90]); inked(ctx, S1, 4); ctx.fillStyle = S2; poly(ctx, [-44, -96, -55, -330, -70, -616, -30, -616, -22, -330, -16, -96]); ctx.fill(); ctx.fillStyle = S0; poly(ctx, [46, -96, 57, -330, 70, -616, 40, -616, 30, -330, 26, -96]); ctx.fill(); ctx.fillStyle = G1; poly(ctx, [-60, -350, -20, -330, 10, -346, 34, -322, 61, -340, 64, -400, -62, -400]); ctx.fill();
    poly(ctx, [-84, -96, -44, -112, 50, -110, 86, -92, 92, -26, 78, -8, -80, -8, -92, -30]); inked(ctx, S1, 4.4); ctx.fillStyle = S2; poly(ctx, [-78, -92, -42, -106, 24, -105, 4, -70, -60, -62]); ctx.fill();
    for (let i = 0; i < 4; i++) { const x = -66 + i * 44; poly(ctx, [x - 21, -46, x - 12, -54, x + 14, -54, x + 21, -44, x + 20, -4, x + 8, 6, x - 12, 6, x - 21, -6]); inked(ctx, i % 2 ? S1 : S2, 3.6); ctx.fillStyle = S3; poly(ctx, [x - 15, -42, x - 8, -48, x + 8, -48, x + 2, -36]); ctx.fill(); }
    poly(ctx, [-90, -44, -66, -62, 6, -50, 22, -36, 8, -22, -70, -22]); inked(ctx, S2, 3.6); spiral(ctx, 34, -80, 14, lit); ctx.restore();
  }
  /** his head and shoulders, standing up out of the ground behind everything. look: which way he's facing, jaw: 0 to 1 */
  function golem(ctx, t, o) {
    const lit = o.lit === undefined ? 1 : o.lit, jaw = o.jaw || 0, nod = o.nod || 0; ctx.lineJoin = 'round';
    // the shoulders are hills
    const H = [-430, 20, -400, -150, -350, -236, -262, -290, -190, -300, -120, -330, 120, -330, 200, -300, 280, -286, 356, -230, 404, -140, 430, 20];
    poly(ctx, H); ctx.fillStyle = S1; ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = S0; poly(ctx, [40, -340, 60, -200, 20, -90, 70, 30, 460, 30, 460, -340]); ctx.fill(); ctx.fillStyle = S2; poly(ctx, [-440, 30, -440, -340, -130, -340, -210, -240, -250, -130, -340, -60, -350, 30]); ctx.fill();
    ctx.fillStyle = G1; ctx.beginPath(); ctx.moveTo(-460, -400); ctx.lineTo(-420, -120); for (let i = 0; i <= 18; i++) { const x = -410 + i * 46; ctx.lineTo(x, U.lerp(-150, -262, 1 - pow(abs(x) / 420, 2)) - (i % 2 ? 22 : 0) + 34 * pow(abs(x) / 420, 3)); } ctx.lineTo(460, -400); ctx.closePath(); ctx.fill();
    ctx.fillStyle = G2; for (const [x, y, r] of [[-250, -286, 90], [262, -282, 84]]) { ctx.beginPath(); ctx.ellipse(x, y, r, 18, x < 0 ? -0.25 : 0.25, 0, TAU); ctx.fill(); }
    ctx.restore(); poly(ctx, H); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-150, -190); ctx.lineTo(-110, -120); ctx.lineTo(-140, -60); ctx.moveTo(190, -200); ctx.lineTo(150, -110); ctx.lineTo(180, -40); ctx.stroke();
    spiral(ctx, 0, -120, 58, lit, sin(t) * 0.1);
    for (const [x, y, h] of [[-330, -246, 88], [-282, -276, 66], [-370, -200, 60], [318, -262, 80], [364, -222, 66], [268, -288, 54]]) pine(ctx, x, y, h);
    // the head
    ctx.save(); ctx.translate(0, -330 + nod * 16); ctx.scale(o.look || 1, 1); ctx.rotate(nod * 0.06);
    // a beard of roots and moss, under the jaw
    const jy = jaw * 40; for (let i = 0; i < 11; i++) { const u = i / 10, x = U.lerp(-112, 118, u), l = 74 + 60 * sin(u * PI) + 12 * rnd(i), sw = sin(t * 2 + i) * 6; ctx.beginPath(); ctx.moveTo(x - 17, -36 + jy); ctx.quadraticCurveTo(x - 12, l * 0.5 + jy, x + sw, l + jy); ctx.quadraticCurveTo(x + 14, l * 0.4 + jy, x + 17, -36 + jy); ctx.closePath(); inked(ctx, i % 3 === 1 ? G2 : i % 3 ? G1 : G0, 3); }
    poly(ctx, [-116, -66 + jy, 122, -66 + jy, 112, -18 + jy, 70, 6 + jy, -66, 6 + jy, -110, -20 + jy]); inked(ctx, S1, 5);
    if (jaw > 0.05) { ctx.fillStyle = '#20160e'; poly(ctx, [-84, -92, 104, -92, 96, -54 + jy, -74, -54 + jy]); ctx.fill(); }
    const Q = [-124, -84, -142, -170, -128, -250, -84, -300, -20, -318, 60, -310, 112, -276, 138, -206, 146, -130, 128, -80, 60, -70, -60, -70];
    poly(ctx, Q); ctx.fillStyle = S1; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = S2; poly(ctx, [-160, -60, -160, -340, 40, -340, -40, -270, -86, -216, -80, -120, -108, -60]); ctx.fill(); ctx.fillStyle = S0; poly(ctx, [160, -340, 100, -260, 96, -160, 60, -100, 50, -60, 160, -60]); ctx.fill();
    ctx.fillStyle = G1; ctx.beginPath(); ctx.moveTo(-170, -360); ctx.lineTo(-160, -240); for (let i = 0; i <= 9; i++) ctx.lineTo(-150 + i * 34, -258 - 26 * sin(i / 9 * PI) + (i % 2 ? 20 : -4)); ctx.lineTo(180, -360); ctx.closePath(); ctx.fill(); ctx.fillStyle = G2; ctx.beginPath(); ctx.ellipse(-20, -312, 80, 16, 0, 0, TAU); ctx.fill(); ctx.restore();
    poly(ctx, Q); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    // eyes, far back under the brow
    ctx.fillStyle = '#20160e'; poly(ctx, [-66, -176, 8, -172, 2, -132, -58, -136]); ctx.fill(); poly(ctx, [52, -172, 122, -176, 114, -134, 58, -132]); ctx.fill();
    const op = 1 - (o.shut || 0); if (op > 0.05) for (const x of [-26, 88]) { ctx.fillStyle = 'rgba(' + RUNE_RGB + ',' + 0.4 * lit + ')'; ctx.beginPath(); ctx.ellipse(x, -150, 34, 24 * op, 0, 0, TAU); ctx.fill(); ctx.fillStyle = RUNE; ctx.beginPath(); ctx.ellipse(x + 3, -150, 17, 12 * op, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x + 5, -151, 8, 6 * op, 0, 0, TAU); ctx.fill(); }
    poly(ctx, [-96, -176, -84, -206, 18, -186, 34, -168, 50, -188, 134, -208, 146, -178, 120, -164, 50, -158, 34, -150, 14, -156, -72, -160]); inked(ctx, S2, 4.6); ctx.fillStyle = G1; poly(ctx, [-88, -200, -20, -190, -34, -180, -56, -186, -70, -178, -90, -184]); ctx.fill();
    poly(ctx, [20, -160, 46, -160, 74, -104, 62, -88, 14, -88, 4, -102]); inked(ctx, S2, 4.4); ctx.fillStyle = S3; poly(ctx, [24, -154, 34, -154, 30, -106, 14, -104]); ctx.fill();
    // moustache, and a tree that's been growing up there for a while
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(38, -90); ctx.quadraticCurveTo(38 + d * 60, -104, 38 + d * 108, -50 + sin(t * 2 + d) * 5); ctx.quadraticCurveTo(38 + d * 60, -66, 38, -70); ctx.closePath(); inked(ctx, G2, 3.4); }
    pine(ctx, -62, -296, 74); pine(ctx, 76, -298, 60); pine(ctx, 0, -308, 124);
    ctx.restore();
  }

  // ---------------- things in the world ----------------
  class Ent { constructor(f, layer) { this.owner = this.f = f; this.kind = 'fx'; this.layer = layer || 'front'; this.t = 0; this.dead = false; } update(dt) { this.t += dt; } draw() {} }
  /** something heavy just hit the ground (or him, or them) */
  function crash(f, m, x, y, R, k) {
    k = k === undefined ? 1 : k; FX.rockBurst(x, min(y, -4), Math.round(14 * k), R * 4.6, 0.7 + R / 240, 0); FX.ring(x, y, { r0: R * 0.3, r1: R * 2.1, life: 0.34, color: '255,246,226', w: 6 + R / 24, flat: y > -20 ? 0.22 : 1, add: false });
    if (y > -40) { FX.ring(x, 0, { r0: R * 0.2, r1: R * 1.5, life: 0.26, color: '166,124,82', w: 9, flat: 0.2, add: false }); FX.dust(x - R * 0.6, 0, Math.round(5 * k), -1); FX.dust(x + R * 0.6, 0, Math.round(5 * k), 1); FX.decal(x, 0, R * 1.3, 'crack', 7); }
    m.addEnt(new Star(f, x, y, R));
  }
  /** the shape of an impact: a flat jagged star, out and gone */
  class Star extends Ent {
    constructor(f, x, y, R) { super(f, 'front'); this.x = x; this.y = y; this.R = R; this.q = []; for (let i = 0; i < 11; i++) this.q.push(U.rand(0.75, 1.35)); this.a = Math.random() * 6; }
    update(dt) { this.t += dt; if (this.t > 0.17) this.dead = true; }
    draw(ctx) {
      const e = U.ease.out(min(1, this.t / 0.07)), d = U.clamp((this.t - 0.05) / 0.12, 0, 1); ctx.save(); ctx.translate(this.x, this.y); if (this.y > -20) { ctx.beginPath(); ctx.rect(-900, -900, 1800, 900 - this.y); ctx.clip(); }
      for (const [k, c] of [[1.1, INK], [1, S3], [0.62, '#fffaf0']]) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 22; i++) { const a = this.a + (i / 22) * TAU, r = this.R * e * (i % 2 ? this.q[i >> 1] : 0.45 + d * 0.2) * k * (i % 2 ? 1 : 1 - d * 0.2); ctx.lineTo(cos(a) * r, sin(a) * r); } ctx.closePath(); if (d > 0) { ctx.moveTo(this.R * d * 1.02 * k, 0); ctx.arc(0, 0, this.R * d * 0.86 * k, 0, TAU, true); } ctx.globalAlpha = 1 - d * d; ctx.fill('evenodd'); }
      ctx.restore();
    }
  }
  /** a smear of stone behind something heavy being swung: a flat crescent */
  class Smear extends Ent {
    constructor(f, o) { super(f, o.layer || 'front'); Object.assign(this, { ox: 0, oy: -66, R: 90, w: 26, a0: -2.4, a1: 0.4, life: 0.26, dir: f.facing }, o); this.x = f.x; this.y = f.y; }
    update(dt) { this.t += dt; if (this.t < this.life * 0.4) { this.x = this.f.x; this.y = this.f.y; } if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const k = this.t / this.life, u1 = U.ease.out(min(1, k / 0.36)), u0 = U.clamp((k - 0.25) / 0.75, 0, 1), n = 26; if (u1 - u0 < 0.03) return;
      ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 3e4, 1e4 + this.y + 2); ctx.clip(); ctx.translate(this.x + this.ox * this.dir, this.y + this.oy); ctx.scale(this.dir, 1);
      for (const [q, c] of [[1.16, INK], [1, S2], [0.6, S3], [0.24, '#ffffff']]) { ctx.fillStyle = c; ctx.beginPath(); for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const u = s > 0 ? i / n : 1 - i / n, a = U.lerp(this.a0, this.a1, U.lerp(u0, u1, u)), r = this.R + (s > 0 ? 0.5 : -0.7) * this.w * q * pow(u, 0.8) * Math.sqrt(max(0, 1 - pow(u, 8))) * (1 - 0.5 * u0); ctx.lineTo(cos(a) * r, sin(a) * r); } ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
  }

  SL.GruduStone = { S0, S1, S2, S3, DIRT, G0, G1, G2, RUNE, RUNE_RGB, poly, inked, rnd, rock, spiral, grass, pine, menhir, skipper, wave, peak, sleeper, hand, fist, golem, Ent, Star, Smear, crash };
})();
