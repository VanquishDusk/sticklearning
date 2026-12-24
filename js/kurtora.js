/* Stick Legends — KURTORA: a black stickman in a black cloak, with a crown and a temper, and royal purple magic she pulls out of thin air.
   She's the one who breaks into every fight of THE RIFT mission, and she's waiting at the end of it. (The one you can pick, afterwards: kurtora-play.js)
   This file is her: how she looks, how her magic looks (eyes in the air that fire ringed beams, beams that rain out of a torn sky,
   magic circles, bursts of cloud), and the moves and ultimate she has when you pick her. What she does as the boss is in kurtora-spells.js,
   what she does to a fight is in kurtora-boss.js, and her place is in arena-kurtora.js. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, TAU = Math.PI * 2, PI = Math.PI, INK = SL.INK || '#1c1b1f', sin = Math.sin, cos = Math.cos;
  const Au = () => SL.Audio, E = U.ease.out;
  const BASE = { ink: '#0b0812', black: '#15111d', main: '#6a2fd6', rim: '#a06bff', l: '#dcc6ff', deep: '#2a1060', pink: '#ff6ad5', cyan: '#62e3ff', red: '#ff7a5c', rgb: '138,72,255', lrgb: '220,198,255', prgb: '255,106,213', crgb: '98,227,255',
    inkA: 'rgba(20,8,48,0.75)', b0: '#ffe3f7', b2: '#e08bff', core: '#fff4fd', puff: '#f4ecff', puff2: '#d9c4ff', seat: '#24104f', hot: [255, 150, 225], ray2: '#8f6bff', body: '#5a22c0',
    void: '#08050f', neb: ['106,47,214', '150,40,170', '40,80,190', '220,70,190'], star: ['#ff9ae4', '#9beaff', '#ffffff', '#ffc2f0'], lid: '#1b0838', glare: ['255,120,220', '138,72,255', '40,10,90'], iris: ['#0b0812', '#ff6ad5', '#6a2fd6', '#dcc6ff', '#4a189f', '#ff9ae4'], pupil: '#ffffff' };
  /** the colours everything of hers is drawn in. Whoever's casting puts theirs on first (def.KC: a skin's own) and takes them off again after */
  const C = Object.assign({}, BASE); let CUR = null;
  const dress = (k) => { k = k || null; const was = CUR; if (k !== was) { Object.assign(C, BASE, k); CUR = k; } return was; };
  const worn = (d, fn) => function (...a) { const was = dress(d(a, this)); try { return fn.apply(this, a); } finally { dress(was); } };
  const quiet = () => SL.Settings.get('hideCallouts');
  const say = (x, y, s, c, n) => { if (!quiet()) FX.text(x, y, s, c || '#ffffff', n || 28); };

  // =====================================================================
  // HER MAGIC, DRAWN
  // =====================================================================
  /** a four-pointed star */
  function spark4(ctx, x, y, r, col, a) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 8; i++) { const q = (a || 0) + i * PI / 4, R = i % 2 ? r * 0.24 : r; ctx.lineTo(x + cos(q) * R, y + sin(q) * R); } ctx.closePath(); ctx.fill(); }
  /** a ragged outline that boils like a drawing (n points, spikes of up to `sp` times the radius) */
  function ragged(ctx, x, y, rx, ry, n, sp, seed) { const r = U.rng(seed); ctx.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU, k = i % 2 ? 1 + sp * (0.35 + r() * 0.9) : 0.9 + r() * 0.12; ctx.lineTo(x + cos(a) * rx * k, y + sin(a) * ry * k); } ctx.closePath(); }
  const boil = (t, s) => 1 + (Math.floor(t * 9) % 4) * 131 + (s || 0) * 17;

  /** rings round a hand that's about to do something */
  function rings(ctx, x, y, r, t, k, n) {
    if (k <= 0.02) return; ctx.save(); ctx.translate(x, y); n = n || 4;
    for (let i = 0; i < n; i++) { const u = (i + (t * 1.7) % 1) / n, R = r * (0.22 + u * 0.95), a = k * Math.min(1, (1 - u) * 2.2); ctx.globalAlpha = a; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.92, t * 2 + i, 0.3 * i, 0.3 * i + 5.4); ctx.stroke(); ctx.strokeStyle = i % 2 ? C.rim : C.pink; ctx.lineWidth = 2.8; ctx.stroke(); }
    ctx.globalAlpha = k; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - t * 3; ctx.strokeStyle = C.l; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cos(a) * r * 0.2, sin(a) * r * 0.2); ctx.lineTo(cos(a) * r * (0.34 + 0.08 * sin(t * 20 + i)), sin(a) * r * (0.34 + 0.08 * sin(t * 20 + i))); ctx.stroke(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }

  /** a magic circle, drawing itself: k 0..1 how much of it is there, flat < 1 lies it on the floor */
  function circle(ctx, x, y, r, t, k, o) {
    if (k <= 0.01) return; o = o || {}; const c1 = o.c1 || C.rim, c2 = o.c2 || C.pink, e = U.clamp(k, 0, 1); ctx.save(); ctx.translate(x, y); ctx.scale(1, o.flat || 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const A = (o.a === undefined ? 1 : o.a);
    const arc = (R, a0, a1, w, c) => { ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.strokeStyle = o.ink || C.inkA; ctx.lineWidth = w + 4; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };
    ctx.globalAlpha = A; const sp = t * 0.7, L = r / 100;
    arc(r, -PI / 2 + sp, -PI / 2 + sp + TAU * e, 4 * Math.min(1.6, L + 0.3), c1); arc(r * 0.87, PI / 2 - sp * 1.3 - TAU * e, PI / 2 - sp * 1.3, 2.4, C.l); arc(r * 0.46, sp * 2, sp * 2 + TAU * e, 3, c2);
    // the marks between the two outer rings
    ctx.strokeStyle = C.l; ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i < 28 * e; i++) { const a = sp + i * TAU / 28, q = i % 7 === 0 ? 0.87 : 0.905; ctx.moveTo(cos(a) * r * q, sin(a) * r * q); ctx.lineTo(cos(a) * r * 0.965, sin(a) * r * 0.965); } ctx.stroke();
    // a seven-pointed star, one line at a time
    const seg = 7 * e, V = (i) => [cos(-sp + i * 3 * TAU / 7 - PI / 2) * r * 0.86, sin(-sp + i * 3 * TAU / 7 - PI / 2) * r * 0.86]; for (const [w, c] of [[6, o.ink || C.inkA], [2.6, c1]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i < seg; i++) { const a = V(i), b = V(i + 1), f = Math.min(1, seg - i); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); } ctx.stroke(); }
    // crescents that ride round the edge, and one in the middle
    const moon = (R, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, R, 0.7, TAU - 0.7); ctx.arc(R * 0.5, 0, R * 0.74, TAU - 1.15, 1.15, true); ctx.closePath(); ctx.fill(); };
    if (e > 0.6) { ctx.globalAlpha = A * (e - 0.6) / 0.4; for (let i = 0; i < 7; i++) { const a = -sp + i * TAU / 7 - PI / 2; ctx.save(); ctx.translate(cos(a) * r * 0.66, sin(a) * r * 0.66); ctx.rotate(a); moon(r * 0.07, C.l); ctx.restore(); } ctx.save(); ctx.rotate(sp * 1.5); moon(r * 0.24, c2); ctx.restore(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }

  /** an eye in the air: a ragged black hole with a ring and a crescent in it. ang: which way it looks. open 0..1, hot 0..1 (about to fire) */
  function eye(ctx, x, y, r, ang, open, t, seed, hot) {
    if (open <= 0.02) return; hot = hot || 0; const g = U.ease.outBack(Math.min(1, open)), s = boil(t, seed); ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineJoin = 'round';
    const rx = r * 0.78 * g, ry = r * 1.08 * g;
    ctx.globalAlpha = 0.4; ctx.fillStyle = C.main; ragged(ctx, 0, 0, rx * 1.36, ry * 1.32, 30, 0.42, s + 7); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = C.ink; ragged(ctx, 0, 0, rx * 1.2, ry * 1.18, 34, 0.36, s); ctx.fill();
    // scratches of smoke coming off it
    ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1.4, r * 0.07); const q = U.rng(s + 3); ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = q() * TAU, R0 = 1.15 + q() * 0.2, R1 = R0 + 0.3 + q() * 0.42, b = a + (q() - 0.5) * 0.5; ctx.moveTo(cos(a) * rx * R0, sin(a) * ry * R0); ctx.quadraticCurveTo(cos(a) * rx * R1, sin(a) * ry * R1, cos(b) * rx * R1 * 1.05, sin(b) * ry * R1 * 1.05); } ctx.stroke();
    ctx.fillStyle = C.deep; ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.86, ry * 0.86, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = C.rim; ctx.lineWidth = r * 0.12; ctx.stroke(); ctx.strokeStyle = C.l; ctx.lineWidth = r * 0.045; ctx.stroke();
    // the crescent, and the light coming up in it
    const cr = r * 0.52 * g; ctx.fillStyle = hot > 0.02 ? 'rgb(' + C.hot.map((v) => Math.round(v + (255 - v) * 0.85 * hot)).join(',') + ')' : C.pink; ctx.beginPath(); ctx.ellipse(0, 0, cr * 0.8, cr, 0, 0.55, TAU - 0.55); ctx.ellipse(cr * 0.42, 0, cr * 0.56, cr * 0.7, 0, TAU - 1.0, 1.0, true); ctx.closePath(); ctx.fill();
    if (hot > 0.02) { ctx.globalAlpha = 0.35 + 0.65 * hot; ctx.fillStyle = C.pink; ctx.beginPath(); ctx.arc(cr * 0.1, 0, cr * (0.35 + 0.55 * hot), 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cr * 0.1, 0, cr * (0.18 + 0.36 * hot), 0, TAU); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }

  /** a beam that opens like a cone, with loops of purple wound round it. w0/w1: half-widths at each end; k: how open it is */
  function beam(ctx, x, y, ang, len, w0, w1, k, t, o) {
    if (k <= 0.02) return; o = o || {}; const a0 = w0 * k, a1 = w1 * k, W = (u) => a0 + (a1 - a0) * u; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = ctx.lineJoin = 'round';
    const n = Math.max(3, Math.round(len / Math.max(64, w1 * 2.1))), loop = (front) => { for (let i = 0; i < n; i++) { const u = ((i + (t * 2.6) % 1) / n), px = u * len, R = W(u) * (1.32 + 0.12 * sin(i * 2 + t * 20)) + 5, a = Math.min(1, u * 6, (1 - u) * 5) * Math.min(1, k * 1.4); if (a <= 0) continue; ctx.globalAlpha = a; ctx.beginPath(); if (front) ctx.ellipse(px, 0, R * 0.34, R, 0.18, -PI * 0.42, PI * 0.62); else ctx.ellipse(px, 0, R * 0.34, R, 0.18, PI * 0.62, PI * 1.58); ctx.strokeStyle = C.ink; ctx.lineWidth = front ? 7 : 5; ctx.stroke(); ctx.strokeStyle = front ? (i % 2 ? C.rim : C.l) : C.main; ctx.lineWidth = front ? 3.4 : 2.6; ctx.stroke(); } ctx.globalAlpha = 1; };
    const cone = (f, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -a0 * f); ctx.lineTo(len, -a1 * f); ctx.quadraticCurveTo(len + a1 * 0.7 * f, 0, len, a1 * f); ctx.lineTo(0, a0 * f); ctx.closePath(); ctx.fill(); };
    loop(false); cone(1.12, 'rgba(' + C.rgb + ',0.38)'); const g = ctx.createLinearGradient(0, 0, len, 0); g.addColorStop(0, C.b0); g.addColorStop(0.18, o.c || C.pink); g.addColorStop(1, o.c2 || C.b2); cone(0.92, g);
    // scratchy purple edges
    const q = U.rng(boil(t * 2, o.seed || 1)); ctx.strokeStyle = C.main; ctx.lineWidth = 4.5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, a0 * s); for (let i = 1; i <= 9; i++) ctx.lineTo(len * i / 9, s * (W(i / 9) + (q() - 0.5) * 9 * k)); ctx.stroke(); }
    cone(0.42, C.core); loop(true); ctx.restore(); ctx.globalAlpha = 1;
  }

  /** one of the thin beams out of the sky: rings threaded on it like beads. k 0..1 how far down it is, a: how solid */
  function ray(ctx, x0, y0, x1, y1, w, col, k, a, t) {
    if (a <= 0.02) return; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), l = L * k; ctx.save(); ctx.translate(x0, y0); ctx.rotate(ang); ctx.lineCap = 'round'; ctx.globalAlpha = a;
    const n = Math.max(2, Math.round(L / (w * 9 + 46))), bead = (front) => { for (let i = 0; i < n; i++) { const px = L * (i + 0.5 + 0.18 * sin(t * 3 + i)) / n; if (px > l) break; const R = w * (1.9 + 0.5 * sin(i * 1.9 + t * 9)) + 4; ctx.beginPath(); ctx.ellipse(px, 0, R * 0.3, R, 0.25, front ? -PI * 0.5 : PI * 0.5, front ? PI * 0.5 : PI * 1.5); ctx.strokeStyle = C.ink; ctx.lineWidth = front ? Math.max(2.4, w * 0.34) : 2; ctx.stroke(); } };
    bead(false); for (const [ww, c] of [[w * 2.3, 'rgba(' + C.rgb + ',0.35)'], [w * 1.35, col], [w * 0.5, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = ww; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(l, 0); ctx.stroke(); } bead(true);
    ctx.restore(); ctx.globalAlpha = 1;
  }

  /** the edge of a tear, as offsets from its middle line: u 0..1 along it. Up and down are different */
  const TEAR = (function () { const r = U.rng(41), n = 46, up = [], dn = []; for (let i = 0; i <= n; i++) { const u = i / n, e = Math.pow(sin(PI * u), 0.62) * (0.72 + 0.28 * sin(u * 9 + 1)); up.push(-e * (i % 2 ? 0.62 + r() * 0.42 : 0.42 + r() * 0.2)); dn.push(e * (i % 2 ? 0.44 + r() * 0.2 : 0.6 + r() * 0.44)); } return { n, up, dn }; })();
  function tearPath(ctx, w, h, g) { const n = TEAR.n; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(-w / 2 + w * i / n, TEAR.up[i] * h / 2 - (i % n ? g || 0 : 0)); for (let i = n; i >= 0; i--) ctx.lineTo(-w / 2 + w * i / n, TEAR.dn[i] * h / 2 + (i % n ? g || 0 : 0)); ctx.closePath(); }
  /** what's behind the sky: black, full of stars. Four frames of it, so it can boil */
  const SKIES = new Map();
  function skyFrames() {
    let SKY = SKIES.get(CUR); if (SKY) return SKY; SKIES.set(CUR, (SKY = [])); const W = 1100, H = 420;
    for (let f = 0; f < 4; f++) {
      const c = document.createElement('canvas'); c.width = W + 120; c.height = H + 120; const x = c.getContext('2d'), r = U.rng(90 + f), r0 = U.rng(17); x.translate(W / 2 + 60, H / 2 + 60); x.lineJoin = 'round'; const j = () => (r() - 0.5) * 7;
      // charcoal rubbed along the top of it
      x.strokeStyle = 'rgba(11,8,18,0.5)'; for (let i = 0; i < 46; i++) { const u = r(), e = sin(PI * u); x.lineWidth = 2 + r() * 7; x.globalAlpha = 0.16 + r() * 0.3; x.beginPath(); const px = -W / 2 + u * W, py = -e * H * 0.36 - r() * 26; x.moveTo(px - 26, py + 9); x.lineTo(px + 30 + r() * 30, py - 6 - r() * 10); x.stroke(); } x.globalAlpha = 1;
      for (const [dx, dy, g, col] of [[-7, 5, 9, C.cyan], [8, -4, 9, C.pink], [0, 0, 6, '#ffffff']]) { x.save(); x.translate(dx + j() * 0.5, dy + j() * 0.5); x.fillStyle = col; tearPath(x, W, H, g); x.fill(); x.restore(); }
      x.save(); tearPath(x, W, H, 0); x.fillStyle = C.void; x.fill(); x.clip();
      for (const [nx, ny, nr, col] of [[-250, 20, 210, C.neb[0]], [90, -30, 260, C.neb[1]], [330, 30, 190, C.neb[2]], [-60, 60, 160, C.neb[3]]]) { const g = x.createRadialGradient(nx, ny, 0, nx, ny, nr); g.addColorStop(0, 'rgba(' + col + ',0.5)'); g.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = g; x.fillRect(nx - nr, ny - nr, nr * 2, nr * 2); }
      for (let i = 0; i < 190; i++) { const px = (r0() - 0.5) * W, py = (r0() - 0.5) * H, s = 0.8 + r0() * 2, tw = (i + f) % 4 ? 1 : 0.35; x.globalAlpha = tw; x.fillStyle = i % 5 === 0 ? C.star[0] : i % 7 === 0 ? C.star[1] : C.star[2]; x.beginPath(); x.arc(px, py, s, 0, TAU); x.fill(); }
      for (let i = 0; i < 16; i++) { x.globalAlpha = (i + f) % 4 ? 1 : 0.4; spark4(x, (r0() - 0.5) * W * 0.9, (r0() - 0.5) * H * 0.6, 7 + r0() * 11, i % 3 ? C.star[2] : C.star[3]); } x.globalAlpha = 1; x.restore();
      SKY.push(c);
    }
    return SKY;
  }
  /** a tear in the sky: w wide, h tall when it's all the way open (k 0..1). eyeK: how much of the thing in it can be seen */
  function rift(ctx, x, y, w, h, k, rot, t, o) {
    if (k <= 0.01) return; o = o || {}; const F = skyFrames(), kx = U.clamp(k * 2.2, 0, 1), ky = U.clamp((k - 0.12) / 0.88, 0, 1) * 0.94 + 0.06; ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(kx, ky);
    ctx.drawImage(F[Math.floor(t * 7) % 4], -w / 2 - 60 * w / 1100, -h / 2 - 60 * h / 420, w + 120 * w / 1100, h + 120 * h / 420);
    if (o.eyeK > 0.01) { tearPath(ctx, w, h, 0); ctx.clip(); ctx.scale(1 / kx, 1 / ky); it(ctx, o.ex || 0, o.ey || 0, h * 0.36, t, o.eyeK, o.look || 0); }
    ctx.restore();
  }
  /** what was sealed. k: how awake it is, look -1..1: where you are */
  function it(ctx, x, y, R, t, k, look) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = Math.min(1, k * 1.5); const lid = U.clamp(k, 0.12, 1), W = R * 2.5; ctx.beginPath(); ctx.moveTo(-W, 0); ctx.quadraticCurveTo(0, -R * 2.1 * lid, W, 0); ctx.quadraticCurveTo(0, R * 1.9 * lid, -W, 0); ctx.closePath(); ctx.fillStyle = C.lid; ctx.fill(); ctx.save(); ctx.clip();
    const px = look * R * 1.05, py = R * 0.1; const g = ctx.createRadialGradient(px, py, R * 0.1, px, py, R * 1.7); g.addColorStop(0, 'rgba(' + C.glare[0] + ',0.95)'); g.addColorStop(0.45, 'rgba(' + C.glare[1] + ',0.75)'); g.addColorStop(1, 'rgba(' + C.glare[2] + ',0)'); ctx.fillStyle = g; ctx.fillRect(-W, -R * 2, W * 2, R * 4);
    ctx.translate(px, py); for (let i = 0; i < 6; i++) { const r = R * (0.98 - i * 0.13) * (1 + 0.02 * sin(t * 3 + i)); ctx.fillStyle = C.iris[i]; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(11,8,18,0.5)'; ctx.lineWidth = R * 0.025; ctx.beginPath(); for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + t * 0.1; ctx.moveTo(cos(a) * R * 0.34, sin(a) * R * 0.34); ctx.lineTo(cos(a) * R * (0.7 + 0.12 * (i % 3)), sin(a) * R * (0.7 + 0.12 * (i % 3))); } ctx.stroke();
    // a crescent for a pupil
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, R * 0.32, 0, TAU); ctx.fill(); ctx.fillStyle = C.pupil; ctx.rotate(-0.4 + 0.1 * sin(t)); ctx.beginPath(); ctx.arc(0, 0, R * 0.24, 0.6, TAU - 0.6); ctx.arc(R * 0.12, 0, R * 0.17, TAU - 1.05, 1.05, true); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.strokeStyle = C.pink; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.moveTo(-W, 0); ctx.quadraticCurveTo(0, -R * 2.1 * lid, W, 0); ctx.quadraticCurveTo(0, R * 1.9 * lid, -W, 0); ctx.closePath(); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
  }

  /** a slit in thin air, standing up, that somebody can step through. k 0..1 */
  function slit(ctx, x, y, h, k, t, seed) {
    if (k <= 0.01) return; const w = h * 0.36 * k, hh = h * (0.4 + 0.6 * Math.min(1, k * 1.6)), s = boil(t, seed); ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    const path = (g, sd) => { const r = U.rng(sd), n = 11; ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, e = sin(PI * u); ctx.lineTo(e * w * (i % 2 ? 0.62 : 0.42) + e * r() * 7 + g * e, -hh / 2 + hh * u); } for (let i = n; i >= 0; i--) { const u = i / n, e = sin(PI * u); ctx.lineTo(-e * w * (i % 2 ? 0.44 : 0.62) - e * r() * 7 - g * e, -hh / 2 + hh * u); } ctx.closePath(); };
    ctx.globalAlpha = 0.4; ctx.fillStyle = C.main; path(15, s + 5); ctx.fill(); ctx.globalAlpha = 1; for (const [dx, g, c] of [[-4, 5, C.cyan], [4, 5, C.pink], [0, 3, '#ffffff'], [0, 0, C.ink]]) { ctx.save(); ctx.translate(dx * k, 0); ctx.fillStyle = c; path(g, s); ctx.fill(); ctx.restore(); }
    path(-2, s); ctx.clip(); const r = U.rng(5); for (let i = 0; i < 26; i++) { ctx.fillStyle = i % 4 ? '#ffffff' : C.pink; const px = (r() - 0.5) * w * 1.1, py = (r() - 0.5) * hh * 0.9; ctx.globalAlpha = 0.4 + 0.6 * Math.abs(sin(t * 3 + i)); ctx.fillRect(px, py, 2.2, 2.2); } ctx.restore(); ctx.globalAlpha = 1;
  }

  // ---------------- magic out of thin air (particles) ----------------
  /** it gathers: glints and motes drawn in to a point from all round it */
  function gather(x, y, r, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, R = r * U.rand(0.6, 1.1), L = U.rand(0.25, 0.45); FX.add({ type: i % 3 ? 'mote' : 'flare', x: x + cos(a) * R, y: y + sin(a) * R, vx: -cos(a) * R / L * 0.9, vy: -sin(a) * R / L * 0.9, life: L, size: i % 3 ? U.rand(3, 6) : U.rand(9, 16), rot: a, vr: 4, color: i % 4 === 0 ? C.prgb : i % 4 === 1 ? C.lrgb : C.rgb, add: false }); } }
  /** and it goes off */
  function pop(x, y, n, sp, up) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = U.rand(0.3, 1) * sp; FX.add({ type: i % 3 === 2 ? 'flare' : 'mote', x, y, vx: cos(a) * v, vy: sin(a) * v - (up || 60), ay: 420, drag: 2.2, life: U.rand(0.35, 0.8), size: i % 3 === 2 ? U.rand(10, 20) : U.rand(3, 7), rot: a, vr: U.rand(-9, 9), color: [C.rgb, C.lrgb, C.prgb, C.rgb, C.crgb][i % 5], add: false }); } }
  /** out of nowhere: one glint, a ring closing on it, and motes */
  function conjure(x, y, r, n) { FX.ring(x, y, { r0: r * 1.5, r1: r * 0.3, life: 0.24, color: C.rgb, w: 4, add: false }); FX.add({ type: 'flare', x, y, life: 0.28, size: r * 0.9, rot: 0.4, color: C.prgb, add: false }); gather(x, y, r * 1.6, n || 10); }

  /** something with its own update and drawing, gone when step says so */
  class Thing { constructor(o) { this.kind = 'fx'; this.layer = 'front'; this.dead = false; this.t = 0; this.owner = null; this.kur = true; this.pal = CUR; Object.assign(this, o); } update(dt, m) { if (this.wait4 && m.phase === 'ult') return; this.t += dt; if (this.step && this.step(dt, m)) this.dead = true; } draw(ctx, m) { this.paint(ctx, m); } }

  /** a burst of cloud with grass-blade spikes in it, cyan on one side and magenta on the other */
  function burst(m, x, y, s, o) {
    o = o || {}; const n = 9, Q = [], r = U.rng(Math.floor(Math.random() * 9999)); for (let i = 0; i < n; i++) { const a = -PI * (i + 0.5) / n; Q.push({ a, d: 0.45 + r() * 0.55, r: 0.55 + r() * 0.45, v: r() }); } const S = []; for (let i = 0; i < 13; i++) { const a = -PI * (0.08 + 0.84 * (i + r() * 0.8) / 13); S.push({ a, l: 0.75 + r() * 0.7, w: 5 + r() * 6, c: i % 4 === 0 ? C.cyan : i % 5 === 0 ? C.pink : C.ink }); }
    pop(x, y - 20 * s, Math.round(10 * s), 460 * s, 160); FX.ring(x, y - 6, { r0: 14, r1: 120 * s, life: 0.28, color: C.rgb, w: 7, flat: 0.32, add: false });
    m.addEnt(new Thing({ layer: o.layer || 'front', life: 0.55, step() { return this.t >= this.life; }, paint(c) {
      const k = this.t / this.life, g = E(Math.min(1, k * 2.4)), f = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45; c.save(); c.translate(x, y); c.scale(s, s); if (o.air) c.scale(1, 1);
      for (const q of S) { const L = 118 * q.l * g * (k < 0.4 ? 1 : 1 - (k - 0.4) / 0.6); if (L < 4) continue; const cx = cos(q.a), sy = sin(q.a); c.fillStyle = q.c; c.beginPath(); c.moveTo(-sy * q.w, cx * q.w); c.lineTo(cx * L, sy * L); c.lineTo(sy * q.w, -cx * q.w); c.closePath(); c.fill(); }
      for (const [dx, col, gr] of [[-6, C.cyan, 5], [6, C.pink, 5], [0, C.ink, 3], [0, C.puff, 0], [0, C.puff2, -9]]) { c.fillStyle = col; for (const q of Q) { const R = Math.max(0, (26 + 16 * q.r) * g * f + gr * f); if (R < 1) continue; const d = 64 * q.d * g; c.beginPath(); c.arc(dx * f + cos(q.a) * d, sin(q.a) * d * 0.8 - k * 26 * q.v - (gr < 0 ? 4 : 0), R, 0, TAU); c.fill(); } }
      c.restore();
    } }));
  }

  /** is a fighter in a cone from (x, y) along ang? */
  function inBeam(o, x, y, ang, len, w0, w1) { const h = o.hurtbox(), dx = h.x - x, dy = h.y - y, c = cos(ang), s = sin(ang), u = dx * c + dy * s, v = Math.abs(dy * c - dx * s); if (u < -20 || u > len + 20) return false; return v < U.lerp(w0, w1, U.clamp(u / len, 0, 1)) * 0.85 + Math.abs(s) * h.hw + Math.abs(c) * h.hh * 0.86; }

  /**
   * an eye opens in thin air, looks at somebody, and fires.
   * o: { x, y, r, tg: who it looks at, hits: who it can hurt, wait, len, w, hit(f, eye), follow, dx, dy }
   */
  class Eye extends Thing {
    constructor(o) { super(Object.assign({ wait4: true, r: 30, wait: 0.55, lockT: 0.17, fire: 0.24, len: 1500, w: 40, seed: Math.floor(Math.random() * 90), hot: 0, k: 0 }, o)); this.done = new Set(); this.ang = this.tg ? this.want() : this.ang || 0; conjure(this.x, this.y, this.r * 1.2, 9); }
    want() { const o = this.tg; return Math.atan2(o.y - 58 - this.y, o.x - this.x); }
    update(dt, m) {
      if (m.phase === 'ult') return; const p0 = this.t; this.t += dt; const t = this.t, A = this.wait, B = A + this.lockT, D = B + this.fire, on = (x) => p0 < x && t >= x;
      if (m.phase !== 'fight' && !this.show && t < D) { this.t = D; return; }
      if (this.follow) { this.x = this.follow.x + this.dx; this.y = this.follow.y + this.dy; }
      if (t < A && this.tg) this.ang += U.wrapAngle(this.want() - this.ang) * (1 - Math.exp(-11 * dt));
      this.hot = U.clamp((t - 0.2) / (B - 0.2), 0, 1); if (on(0.1)) Au().play('teleport', 0.5); if (on(A)) Au().play('zip', 0.5); if (t < B && Math.random() < dt * 26) gather(this.x, this.y, this.r * 2.4, 2);
      if (on(B)) { this.boom = true; Au().play('laser', 0.9); Au().play('boom', 0.35); m.cam.shake(5); pop(this.x + cos(this.ang) * this.r, this.y + sin(this.ang) * this.r, 9, 380); FX.ring(this.x, this.y, { r0: this.r * 0.6, r1: this.r * 2.6, life: 0.22, color: C.prgb, w: 6, add: false }); }
      if (t >= B && t < B + 0.13 && this.hits) for (const f of this.hits) if (!this.done.has(f) && f.hp > 0 && inBeam(f, this.x, this.y, this.ang, this.len, this.r * 0.4, this.w)) { if (this.hit(f, this)) this.done.add(f); }
      // where it hits the floor
      if (on(B) && sin(this.ang) > 0.12) { const u = -this.y / sin(this.ang); if (u < this.len) burst(m, this.x + cos(this.ang) * u, 0, 0.62); }
      if (t > D + 0.24) this.dead = true;
    }
    draw(ctx) {
      const t = this.t, A = this.wait, B = A + this.lockT, D = B + this.fire, op = t < 0.22 ? t / 0.22 : t > D ? 1 - (t - D) / 0.24 : 1; let len = this.len; const s = sin(this.ang); if (s > 0.02) len = Math.min(len, (-this.y + 8) / s);
      // the line it's going to take
      if (t > 0.16 && t < B) { const lk = t >= A; ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.ang); ctx.globalAlpha = lk ? 0.9 : 0.3 + 0.25 * (t / A); ctx.strokeStyle = lk ? '#ffffff' : C.pink; ctx.lineWidth = lk ? 3 : 2; ctx.setLineDash(lk ? [] : [16, 12]); ctx.lineDashOffset = -t * 120; ctx.beginPath(); ctx.moveTo(this.r * 0.8, 0); ctx.lineTo(len, 0); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1; }
      eye(ctx, this.x, this.y, this.r, this.ang, op, this.t, this.seed, t < B ? this.hot * 0.8 : t < D ? 1 : 0);
      if (t >= B && t < D + 0.1) { const q = (t - B) / (this.fire + 0.1); beam(ctx, this.x + cos(this.ang) * this.r * 0.5, this.y + sin(this.ang) * this.r * 0.5, this.ang, len, this.r * 0.42, U.lerp(this.r * 0.42, this.w, len / this.len), q < 0.16 ? q / 0.16 : 1 - Math.pow((q - 0.16) / 0.84, 2), this.t, { seed: this.seed }); }
    }
  }

  const RAYC = (i) => [C.pink, C.ray2, C.cyan, C.pink, C.rim, C.red][i === undefined ? Math.floor(Math.random() * 6) : i % 6];
  /** one beam out of the sky on to a spot that's been marked. o: { x, wait, r, hits, hit(f, ray), slant, col, top } */
  class Ray extends Thing {
    constructor(o) { super(Object.assign({ wait4: true, wait: 0.75, r: 60, slant: -0.42, top: -1150, col: RAYC(), w: 15 }, o)); this.done = new Set(); }
    update(dt, m) {
      if (m.phase === 'ult') return; const p0 = this.t; this.t += dt; const t = this.t, A = this.wait, on = (x) => p0 < x && t >= x; if (m.phase !== 'fight' && !this.show && t < A) { this.dead = true; return; }
      if (on(A - 0.09)) Au().play('laser', 0.6);
      if (on(A)) { burst(m, this.x, 0, this.r / 62); if (m.as) m.as.wave = { x: this.x, amp: 6, ph: 0, speed: 18, len: 300, decay: 3.4 }; Au().play('boom', 0.6); Au().play('thunk', 0.5); m.cam.shake(6); FX.debris(this.x, 0, 5, '90,80,110'); }
      if (t >= A && t < A + 0.12 && this.hits) for (const f of this.hits) if (!this.done.has(f) && f.hp > 0) { const h = f.hurtbox(), bx = this.x + this.slant * -(h.y); if (Math.abs(h.x - bx) < this.r * 0.8 + h.hw || (h.y > -120 && Math.abs(h.x - this.x) < this.r + h.hw)) { if (this.hit(f, this)) this.done.add(f); } }
      if (t > A + 0.42) this.dead = true;
    }
    draw(ctx) {
      const t = this.t, A = this.wait, x = this.x, y0 = this.top, x0 = x + this.slant * -y0;
      if (t < A) {
        const u = t / A; ctx.save(); ctx.translate(x, 2); ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { const q = 1 - ((u * 2.2 + i / 3) % 1); ctx.globalAlpha = 0.35 + 0.65 * u; ctx.strokeStyle = i % 2 ? '#ffffff' : this.col; ctx.beginPath(); ctx.ellipse(0, 0, this.r * (0.25 + 0.95 * q), (this.r * (0.25 + 0.95 * q)) * 0.17, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 0.25 + 0.35 * u; ctx.fillStyle = C.main; ctx.beginPath(); ctx.ellipse(0, 0, this.r * u, this.r * u * 0.17, 0, 0, TAU); ctx.fill(); ctx.restore();
        ctx.globalAlpha = 0.16 + 0.3 * u; ctx.strokeStyle = this.col; ctx.lineWidth = 2 + 3 * u; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, 0); ctx.stroke(); ctx.globalAlpha = 1;
      }
      if (t > A - 0.09) ray(ctx, x0, y0, x, 0, this.w, this.col, U.clamp((t - A + 0.09) / 0.09, 0, 1), t < A + 0.14 ? 1 : 1 - (t - A - 0.14) / 0.28, t);
    }
  }

  /** the floor opens under a spot: a slit, and then everything that was in it. o: { x, wait, r, hits, hit(f, w) } */
  class Geyser extends Thing {
    constructor(o) { super(Object.assign({ wait4: true, wait: 0.5, r: 62, h: 230 }, o)); this.done = new Set(); }
    update(dt, m) {
      if (m.phase === 'ult') return; const p0 = this.t; this.t += dt; const t = this.t, A = this.wait, on = (x) => p0 < x && t >= x; if (m.phase !== 'fight' && t < A) { this.dead = true; return; }
      if (t < A && Math.random() < dt * 20) FX.add({ type: 'mote', x: this.x + U.rand(-this.r, this.r), y: -2, vy: U.rand(-220, -90), life: 0.4, size: U.rand(3, 5), color: C.rgb, add: false });
      if (on(A)) { burst(m, this.x, 0, 1.15); Au().play('boom', 0.7); Au().play('whoosh', 0.7); m.cam.shake(8); }
      if (t >= A && t < A + 0.16 && this.hits) for (const f of this.hits) if (!this.done.has(f) && f.hp > 0) { const h = f.hurtbox(); if (Math.abs(h.x - this.x) < this.r + h.hw && h.y + h.hh > -this.h) { if (this.hit(f, this)) this.done.add(f); } }
      if (t > A + 0.4) this.dead = true;
    }
    draw(ctx) {
      const t = this.t, A = this.wait, x = this.x, u = U.clamp(t / A, 0, 1), k = t < A ? U.ease.outBack(Math.min(1, u * 1.5)) : 1 - U.clamp((t - A - 0.12) / 0.28, 0, 1); if (k <= 0) return; const s = boil(t, 2);
      ctx.save(); ctx.translate(x, 3); for (const [dx, g, c] of [[-4, 6, C.cyan], [4, 6, C.pink], [0, 0, C.ink]]) { ctx.fillStyle = c; ragged(ctx, dx, 0, this.r * k + g, 11 * k + g * 0.6, 26, 0.25, s); ctx.fill(); } ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) ctx.fillRect((i - 2.6) * this.r * 0.28 * k, -3 + (i * 7) % 6, 2.4, 2.4); ctx.restore();
      if (t >= A) { const q = (t - A) / 0.4, H = this.h * E(Math.min(1, q * 3)), w = this.r * 0.72 * (1 - q); ctx.save(); beam(ctx, x, 4, -PI / 2, H, w * 0.7, w, 1 - q * q, t, { c: C.rim, c2: C.l, seed: 3 }); ctx.restore(); }
    }
  }

  /** a circle draws itself on the floor under somebody. Whoever is still in it when it closes is picked up and dropped. o: { tg, hits, r, wait, hurt(f, dmg part) } */
  class Seal extends Thing {
    constructor(o) { super(Object.assign({ wait4: true, r: 104, wait: 0.78, track: 0.24, layer: 'back' }, o)); this.x = o.x === undefined ? this.tg.x : o.x; Au().play('chime', 0.6); }
    update(dt, m) {
      if (m.phase === 'ult') return; const p0 = this.t; this.t += dt; const t = this.t, A = this.wait, on = (x) => p0 < x && t >= x; if (m.phase !== 'fight' && t < A) { this.dead = true; return; }
      if (t < this.track && this.tg) this.x = U.damp(this.x, this.tg.x, 14, dt);
      if (Math.random() < dt * 14) FX.add({ type: 'mote', x: this.x + U.rand(-this.r, this.r), y: 0, vy: U.rand(-160, -60), life: 0.5, size: U.rand(3, 5), color: C.lrgb, add: false });
      if (on(A)) { Au().play('snap', 1); Au().play('bell', 0.4); FX.ring(this.x, 0, { r0: this.r, r1: this.r * 1.5, life: 0.25, color: C.lrgb, w: 6, flat: 0.17, add: false }); for (const f of this.hits) { const h = f.hurtbox(); if (f.hp > 0 && Math.abs(h.x - this.x) < this.r + h.hw * 0.4 && h.y + h.hh > -70) this.grab(f, m, this); } }
      if (t > A + 0.3) this.dead = true;
    }
    draw(ctx) { const t = this.t, A = this.wait, k = U.clamp(t / A, 0, 1), a = t > A ? 1 - (t - A) / 0.3 : 1; ctx.globalAlpha = 0.28 * a * k; ctx.fillStyle = C.main; ctx.beginPath(); ctx.ellipse(this.x, 4, this.r, this.r * 0.17, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; circle(ctx, this.x, 4, this.r, t * 2, k, { flat: 0.17, a }); }
  }
  for (const T of [Thing, Eye, Ray, Geyser, Seal]) for (const n of ['update', 'draw']) if (Object.prototype.hasOwnProperty.call(T.prototype, n)) T.prototype[n] = worn((a, th) => th.pal, T.prototype[n]);
  /** picked up by the circle: held in rings for a moment, then let go of, hard. hurt(f, h) does the damage */
  function bind(m, o, hurt, dmg) {
    if (o.hp <= 0 || hurt(o, { dmg: Math.round(dmg * 0.3), kb: [0, -320], launch: true, stun: 1.2, unblockable: true, noCombo: true }) !== 'hit') return false; const x0 = o.x; Au().play('charge', 0.7);
    m.addEnt(new Thing({ wait4: true, o, step(dt) {
      if (o.hp <= 0 || m.phase !== 'fight' || (o.state !== 'launched' && o.state !== 'hurt')) return true;
      if (this.t < 0.7) { o.x = U.damp(o.x, x0, 10, dt); o.y = U.damp(o.y, -150, 9, dt); o.vx = 0; o.vy = 0; o.onGround = false; if (Math.random() < dt * 22) gather(o.x, o.y - 56, 90, 2); return false; }
      o.vy = 0; hurt(o, { dmg: Math.round(dmg * 0.7), kb: [180, -420], launch: true, heavy: true, stun: 0.5, unblockable: true, noCombo: true, force: false }); burst(m, o.x, o.y - 30, 0.95); FX.ring(o.x, o.y - 56, { r0: 20, r1: 170, life: 0.3, color: C.rgb, w: 9, add: false }); Au().play('boom', 0.8); Au().play('shatter', 0.5); m.cam.shake(10); return true;
    }, paint(ctx) { const c = o.center(), k = U.clamp(this.t / 0.18, 0, 1), s = 1 - 0.45 * U.clamp((this.t - 0.5) / 0.2, 0, 1); for (let i = 0; i < 4; i++) { const y = c.y + (i - 1.5) * 26 * s, w = (46 - Math.abs(i - 1.5) * 9) * s * k; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(c.x, y, w, w * 0.28, 0, this.t * 9 + i, this.t * 9 + i + 5.2); ctx.stroke(); ctx.lineWidth = 3.6; ctx.strokeStyle = i % 2 ? C.pink : C.rim; ctx.stroke(); } } }));
    return true;
  }

  SL.Elements.violet = {
    rgb: C.rgb, card: 'spark', sfx: 'hit',
    hit(x, y, p) { pop(x, y, Math.round(4 + 6 * p), 320 + 200 * p); FX.ring(x, y, { r0: 8, r1: 46 + 40 * p, life: 0.18, color: C.rgb, w: 4 + 3 * p, add: false }); },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 50, life: 0.24, color: C.rgb, w: 3, flat: 0.32, add: false }); },
    mote(x, y, vx, vy) { FX.add({ type: 'mote', x, y, vx, vy, life: 0.4, size: U.rand(3, 6), color: Math.random() < 0.3 ? C.prgb : C.rgb, add: false }); },
  };

  // =====================================================================
  // THE WAY SHE LOOKS: the cloak, the crown, one crescent for a face
  // =====================================================================
  const CN = 7;
  /** the cloak: two hanging edges that swing after her, and everything between them */
  function cloth(pup, J) {
    const s = J.s, f = J.facing || 1, fl = pup.fx.flare || 0, t = pup.t; let bx = J.hip.x - J.neck.x, by = J.hip.y - J.neck.y; const bl = Math.hypot(bx, by) || 1; bx = bx / bl * 0.4; by = by / bl * 0.4 + 0.62; const dl = Math.hypot(bx, by) || 1; bx /= dl; by /= dl;
    const an = [{ x: J.neck.x + f * 5 * s, y: J.neck.y + 4 * s }, { x: J.neck.x - f * 8 * s, y: J.neck.y + 3 * s }], seg = 12.6 * s, wr = pup.fx.wrap || 0;
    const rest = (c, i) => { const w = sin(t * 2.6 + i * 0.75 + c * 1.6) * (1 + fl * 2.6) * i * 0.55 * s; return c ? { x: an[1].x + bx * i * seg - f * (i * (5.4 + fl * 8.5) * (1 - wr * 0.7)) * s + w, y: an[1].y + by * i * seg - fl * i * i * 0.95 * s } : { x: an[0].x + bx * i * seg + f * (i * (1.9 + fl * 5.5 + wr * 1.5)) * s + w * 0.7, y: an[0].y + by * i * seg - fl * i * i * 0.6 * s }; };
    let q = pup.kc; if (!q) { q = pup.kc = { t, e: [[], []], ax: an[0].x, ay: an[0].y, f }; for (const c of [0, 1]) for (let i = 0; i < CN; i++) { const r = rest(c, i); q.e[c].push({ x: r.x, y: r.y, vx: 0, vy: 0 }); } }
    const jx = an[0].x - q.ax, jy = an[0].y - q.ay; if (Math.abs(jx) > 130 * s || Math.abs(jy) > 130 * s) for (const e of q.e) for (const p of e) { p.x += jx; p.y += jy; } q.ax = an[0].x; q.ay = an[0].y;
    let dt = U.clamp(t - q.t, 0, 0.05); q.t = t; const n = dt > 0.02 ? 2 : 1; dt /= n; const floor = pup.grounded ? pup.y - 2 * s : 1e9;
    for (let z = 0; z < n && dt > 0; z++) for (const c of [0, 1]) { const e = q.e[c]; e[0].x = an[c].x; e[0].y = an[c].y; for (let i = 1; i < CN; i++) { const p = e[i], r = rest(c, i), K = 260 - i * 27, D = Math.exp(-9.5 * dt); p.vx = (p.vx + (r.x - p.x) * K * dt) * D; p.vy = (p.vy + (r.y - p.y) * K * dt) * D; p.x += p.vx * dt; p.y += p.vy * dt; const a = e[i - 1], dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy) || 1, M = seg * (1.3 + fl * 0.35); if (d > M) { p.x = a.x + dx / d * M; p.y = a.y + dy / d * M; } if (p.y > floor) { p.y = floor; p.vy *= 0.3; } } }
    return q.e;
  }
  function cloak(ctx, pup, J, alpha) {
    const s = J.s, [A, B] = cloth(pup, J), t = pup.t, f = J.facing || 1, L = CN - 1, seam = 0.62, mid = (i, k) => ({ x: U.lerp(A[i].x, B[i].x, k), y: U.lerp(A[i].y, B[i].y, k) }); ctx.globalAlpha = alpha; ctx.lineJoin = ctx.lineCap = 'round';
    // torn along the hem
    const hem = (k0, k1, n, out) => { const dx = A[L].x - A[L - 1].x + B[L].x - B[L - 1].x, dy = A[L].y - A[L - 1].y + B[L].y - B[L - 1].y, d = Math.hypot(dx, dy) || 1; for (let i = 0; i <= n; i++) { const p = mid(L, k0 + (k1 - k0) * i / n), z = (i % 2 ? 9 + 4 * sin(t * 3 + i * 1.7) : -4) * s * out; ctx.lineTo(p.x + dx / d * z, p.y + dy / d * z); } };
    const side = (E2, back) => { const M = []; for (let i = 0; i < CN; i++) M.push(back ? E2[L - i] : E2[i]); for (let i = 0; i < CN; i++) { if (i === 0) ctx.lineTo(M[0].x, M[0].y); else { const p = M[i - 1], q = M[i]; ctx.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2); if (i === CN - 1) ctx.lineTo(q.x, q.y); } } };
    ctx.beginPath(); side(A, false); hem(0, 1, 9, 1); side(B, true); ctx.closePath(); ctx.strokeStyle = C.rim; ctx.lineWidth = 3.6 * s; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s; ctx.stroke(); ctx.fillStyle = C.black; ctx.fill();
    // the lining: the same dark she tears the sky open to
    ctx.beginPath(); side(A, false); hem(0, seam, 5, 0.9); const M = []; for (let i = L; i >= 0; i--) M.push(mid(i, seam * (0.25 + 0.75 * i / L))); for (const p of M) ctx.lineTo(p.x, p.y); ctx.closePath(); const g = ctx.createLinearGradient(A[0].x, A[0].y, A[L].x, A[L].y); g.addColorStop(0, '#22103f'); g.addColorStop(0.55, '#46209b'); g.addColorStop(1, '#8a45f2'); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { const p = mid(1 + i % 6, 0.08 + (i * 0.37) % 0.42 * (0.35 + (1 + i % 6) / 9)), z = (0.7 + (i % 3) * 0.4) * s; ctx.globalAlpha = alpha * (0.35 + 0.65 * Math.abs(sin(t * 2.4 + i * 1.3))); ctx.fillRect(p.x - z, p.y - z, z * 2, z * 2); } ctx.globalAlpha = alpha;
    // folds
    ctx.strokeStyle = 'rgba(160,107,255,0.45)'; ctx.lineWidth = 1.3 * s; for (const k of [0.74, 0.88]) { ctx.beginPath(); for (let i = 1; i < CN; i++) { const p = mid(i, k); ctx.lineTo(p.x, p.y); } ctx.stroke(); }
    // the collar stands up behind her head
    const u = J.up, w = J.fw, at = (a, b) => [J.neck.x + w.x * a * s + u.x * b * s, J.neck.y + w.y * a * s + u.y * b * s]; ctx.beginPath(); for (const p of [[7, -5], [13, 12], [5, 7], [-6, 9], [-15, 21], [-12, 2], [-8, -6]]) ctx.lineTo(...at(p[0], p[1])); ctx.closePath(); ctx.strokeStyle = C.rim; ctx.lineWidth = 3.2 * s; ctx.stroke(); ctx.fillStyle = C.black; ctx.fill(); ctx.globalAlpha = 1;
  }
  /** over the top of her: a mantle, the clasp, the crescent, and a crown that isn't quite touching */
  function regalia(ctx, pup, J, alpha) {
    const s = J.s, u = J.up, w = J.fw, t = pup.t, f = J.facing || 1; ctx.globalAlpha = alpha; ctx.lineJoin = ctx.lineCap = 'round'; let bx = J.hip.x - J.neck.x, by = J.hip.y - J.neck.y; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl; const nx = -by * -f, ny = bx * -f; const at = (a, b) => [J.neck.x + nx * a * s + bx * b * s, J.neck.y + ny * a * s + by * b * s];
    ctx.beginPath(); for (const p of [[4, -3], [9, 6], [8, 15], [3, 12], [0, 18], [-4, 13], [-10, 17], [-12, 6], [-6, -3]]) ctx.lineTo(...at(p[0], p[1])); ctx.closePath(); ctx.strokeStyle = C.rim; ctx.lineWidth = 2.6 * s; ctx.stroke(); ctx.fillStyle = C.black; ctx.fill();
    const [cx, cy] = at(5.5, 1.5); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, 4 * s, 0, TAU); ctx.fill(); ctx.fillStyle = C.pink; ctx.beginPath(); ctx.arc(cx, cy, 2.7 * s, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + s, cy - s, 0.9 * s, 0, TAU); ctx.fill();
    // one crescent, looking where she's looking
    const bk = (t * 0.31 + 0.2) % 1 < 0.025 ? 0.15 : 1, an = Math.atan2(w.y, w.x), eg = pup.fx.rage || 0; ctx.save(); ctx.translate(J.head.x + w.x * 3.4 * s, J.head.y + w.y * 3.4 * s); ctx.rotate(an); if (f < 0) ctx.scale(1, -1); ctx.rotate(0.24 + eg * 0.2); ctx.scale(1, bk); for (const [g, c] of [[2, 'rgba(' + C.rgb + ',0.75)'], [0, eg > 0.4 ? '#ffd0f2' : '#f0e4ff']]) { ctx.fillStyle = c; const R = (4.9 + g) * s; ctx.beginPath(); ctx.arc(0, 0, R, -1.9, 1.9); ctx.arc(-R * 0.42, 0, R * 0.86, 1.35, -1.35, true); ctx.closePath(); ctx.fill(); } ctx.restore();
    // the crown: five splinters of light
    const ck = pup.fx.crown === undefined ? 1 : pup.fx.crown; if (ck > 0.02) for (let i = 0; i < 5; i++) { const q = i - 2, sp = 1 + (pup.fx.flare || 0) * 0.35, a = q * 6.1 * sp, b = 19.5 - Math.abs(q) * 1.7 + sin(t * 2.3 + i * 0.9) * 1.1, h = [5.5, 6.6, 10, 6.6, 5.5][i], px = J.head.x + w.x * a * s + u.x * b * s, py = J.head.y + w.y * a * s + u.y * b * s, tl = q * 0.12; const ux = u.x + w.x * tl, uy = u.y + w.y * tl; ctx.globalAlpha = alpha * ck; ctx.beginPath(); ctx.moveTo(px - ux * 3.6 * s, py - uy * 3.6 * s); ctx.lineTo(px + w.x * 2.5 * s, py + w.y * 2.5 * s); ctx.lineTo(px + ux * h * s, py + uy * h * s); ctx.lineTo(px - w.x * 2.5 * s, py - w.y * 2.5 * s); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * s; ctx.stroke(); ctx.fillStyle = i === 2 ? C.pink : C.rim; ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + ux * h * 0.75 * s, py + uy * h * 0.75 * s); ctx.lineTo(px - w.x * 1.6 * s, py - w.y * 1.6 * s); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  /** fingers of light, and whatever's gathering in her hands */
  function hands(ctx, pup, J, alpha) {
    const s = J.s, t = pup.t, hd = pup.fx.held || 0;
    // while nobody's looking: a small one, turning over above her open hand
    if (hd > 0.04) { const x = J.hF.x + (J.facing || 1) * 3 * s, y = J.hF.y - (13 + 2 * sin(t * 2.6)) * s, r = 5.4 * s * hd; ctx.save(); ctx.globalAlpha = alpha * hd * 0.35; ctx.fillStyle = C.rim; ctx.beginPath(); ctx.arc(x, y, r * 2, 0, TAU); ctx.fill(); ctx.globalAlpha = alpha * hd; const ell = (a0, a1) => { for (const [w, c] of [[4, C.ink], [1.9, C.pink]]) { ctx.strokeStyle = c; ctx.lineWidth = w * s; ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.62, 0.35 + 0.25 * sin(t), a0, a1); ctx.stroke(); } }; ell(PI, TAU); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, r + 1.5 * s, 0, TAU); ctx.fill(); ctx.fillStyle = C.rim; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); spark4(ctx, x, y, r * 0.95, '#ffffff', t * 1.4); ell(0, PI); ctx.restore(); }
    for (const [h, e, k] of [[J.hF, J.eF, pup.fx.hand || 0], [J.hB, J.eB, pup.fx.handB || 0]]) { if (k <= 0.02) continue; const a = Math.atan2(h.y - e.y, h.x - e.x); ctx.globalAlpha = alpha * Math.min(1, k * 1.5); ctx.lineCap = 'round'; for (const [w, c] of [[4.6, INK], [2.3, C.l]]) { ctx.strokeStyle = c; ctx.lineWidth = w * s; ctx.beginPath(); for (let i = -2; i <= 2; i++) { const b = a + i * 0.42; ctx.moveTo(h.x, h.y); ctx.lineTo(h.x + cos(b) * (11 - Math.abs(i)) * s, h.y + sin(b) * (11 - Math.abs(i)) * s); } ctx.stroke(); } rings(ctx, h.x + cos(a) * 4 * s, h.y + sin(a) * 4 * s, 34 * s * (0.6 + 0.4 * k), t, k * alpha); } ctx.globalAlpha = 1;
  }
  /** a seat for a queen, out of nothing (the way she wins) */
  function throne(ctx, pup, J, alpha) {
    const k = pup.fx.throne || 0; if (k <= 0.01) return; const s = J.s, f = J.facing || 1, x = pup.x - f * 12 * s, y = pup.y, t = pup.t; ctx.save(); ctx.translate(x, y); ctx.scale(f * s, s); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    circle(ctx, 0, 0, 74, t, k, { flat: 0.2 }); const parts = [[-30, 0, -22, -168, -13, -176, -12, 0], [-34, 0, -34, -34, 26, -34, 26, 0], [-20, -58, 22, -58, 22, -50, -20, -50], [16, -34, 22, -34, 22, -56, 16, -56]];
    ctx.beginPath(); ctx.rect(-160, -220 * E(U.clamp(k * 1.2, 0, 1)), 320, 260); ctx.clip(); for (const [w, c] of [[7, C.rim], [0, C.seat]]) for (const p of parts) { ctx.beginPath(); for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); if (w) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); } else { ctx.fillStyle = c; ctx.fill(); } }
    ctx.save(); ctx.translate(-17, -186); ctx.rotate(-PI / 2); ctx.fillStyle = C.pink; ctx.beginPath(); ctx.arc(0, 0, 13, 0.7, TAU - 0.7); ctx.arc(6, 0, 9.6, TAU - 1.1, 1.1, true); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.restore(); ctx.globalAlpha = 1;
  }
  /** once she's hurt they come and look over her shoulder: how many of her spells come at once (fx.eyes: 0, 1 or 2) */
  function watchers(ctx, pup, J, alpha) { const n = pup.fx.eyes || 0, s = J.s, f = J.facing || 1, t = pup.t; if (n <= 0.02) return; for (let i = 0; i < 2; i++) { const k = U.clamp(n - i, 0, 1); if (k > 0.02) { ctx.save(); eye(ctx, J.neck.x - f * (30 + i * 9) * s, J.neck.y - (18 - i * 40) * s + sin(t * 2 + i * 2) * 4 * s, 9.5 * s, f > 0 ? 0.1 * sin(t + i) : PI, k * (((t * 0.4 + i * 0.37) % 1) < 0.04 ? 0.3 : 1) * alpha, t, 40 + i * 9, 0); ctx.restore(); } } }
  const decor = { back(ctx, pup, J, a) { throne(ctx, pup, J, a); if (pup.fx.halo > 0.01) { const x = (J.neck.x + J.hip.x) / 2, y = (J.neck.y + J.hip.y) / 2 - 10 * J.s; circle(ctx, x, y, (62 + 34 * pup.fx.halo) * J.s, pup.t, pup.fx.halo, { a }); } watchers(ctx, pup, J, a); cloak(ctx, pup, J, a); }, hair: regalia, front: hands };

  // =====================================================================
  // THE WAY SHE MOVES
  // =====================================================================
  const K = {
    idle: P(0.02, -0.08, 0.62, 1.55, -0.62, 1.62, 0.18, -0.28, -0.22, -0.8),
    glide: P(0.38, -0.32, 0.3, 1.5, -1.15, 0.85, -0.05, -0.55, -0.48, -0.75),
    back: P(-0.2, 0.06, 1.05, 1.1, -0.15, 1.7, 0.55, -0.35, 0.18, -0.8),
    raise: P(-0.16, -0.4, 2.7, 0.25, -0.7, 1.75, 0.22, -0.25, -0.3, -0.55),
    open: P(-0.12, -0.45, 1.75, 0.85, -1.75, -0.85, 0.2, -0.18, -0.3, -0.45),
    point: P(0.16, 0.06, 1.6, -0.04, -0.75, 1.85, 0.5, -0.4, -0.5, -0.25),
    rant: P(0.34, 0.02, 1.5, 0.55, -0.35, 2.1, 0.62, -0.55, -0.5, -0.3),
    fist: P(0.2, 0.32, 1.0, 1.75, 0.3, 1.9, 0.4, -0.5, -0.4, -0.35),
    down: P(0.62, 0.3, 0.45, 0.12, -1.3, 0.9, 1.0, -1.35, -0.55, -0.7),
    lift: P(-0.14, -0.3, 1.15, 1.25, 0.55, 1.75, 0.26, -0.3, -0.3, -0.35),
    hush: P(0.06, 0.42, 0.42, 1.95, 0.1, 2.1, 0.1, -0.12, -0.12, -0.2),
    w1: P(-0.16, 0.06, 0.15, 2.35, 0.75, 1.5, 0.4, -0.5, -0.45, -0.4), a1: P(0.3, -0.12, 1.72, -0.1, -0.85, 1.95, 0.78, -0.78, -0.62, -0.2),
    w2: P(-0.24, 0.2, 0.7, 1.6, -0.35, 1.9, 1.5, -2.2, -0.2, -0.35), a2: P(-0.62, 0.35, 0.75, 1.35, -1.25, 0.8, 1.78, -0.04, -0.12, -0.12),
    w3: P(-0.3, 0.1, -0.5, 1.9, -0.8, 2.1, 0.5, -0.7, -0.5, -0.5), a3: P(0.42, -0.25, 1.5, 0.05, 1.32, 0.12, 0.95, -0.95, -0.75, -0.15),
    w4: P(0.62, -0.1, -0.45, 0.95, 0.55, 1.9, 1.2, -1.95, -0.2, -1.5), a4: P(-0.26, -0.4, 2.95, 0.08, -0.8, 1.7, 0.35, -0.2, -0.5, -0.7),
    b0: P(0.2, 0.1, 2.4, 0.5, 2.2, 0.6, 1.4, -2.2, 1.1, -2.1, 0.4), b1: P(0.5, 0.1, 1.3, 0.1, -1.3, 0.8, 0.9, -1.4, -0.7, -0.9, 3.4), b2: P(0.62, 0.1, 0.8, 0.05, -1.25, 0.85, 0.8, -1.3, -0.6, -0.7, TAU),
    victory: P(-0.13, -0.28, 2.05, 0.8, -0.8, 1.75, 0.24, -0.2, -0.32, -0.5),
    sit: P(-0.1, 0.22, 0.75, 2.05, -0.1, 1.1, 1.5, -1.45, 1.75, -1.25),
    bow: P(0.75, 0.5, 0.35, 2.0, -0.35, 1.1, 1.35, -1.6, 0.0, -1.7),
    reach: P(-0.2, -0.55, 2.55, 0.25, 2.2, 0.45, 0.12, -0.2, -0.22, -0.5),
    fall: P(-0.5, -0.4, 1.9, 0.5, -1.7, -0.5, 0.6, -0.5, 0.1, -0.6),
  };
  /** she doesn't walk: a hand's breadth off the floor, and she goes where she's looking. (Wraps the puppet of a fighter who is her.) */
  function drift(p, f) {
    if (p.drifts) return p; p.drifts = true; const up = SL.Puppet.prototype.update; p.hov = 0;
    p.update = function (dt) {
      if ((f.def.base || f.def).id !== 'kurtora') { up.call(this, dt); return; } const A = f.act, s = A ? (A.to ? 'run' : A.hp || A.lp || A.kf || A.air ? 'act' : 'idle') : f.state, T = this.t; let want = 0, held = 0;   // (act: she's in a scene, js/story)
      if (s === 'idle') { const a = K.idle, w = sin(T * 1.7), q = sin(T * 1.7 + 1.1); SL.copyPose(this.tgt, a); this.tgt[0] += 0.03 * w; this.tgt[1] -= 0.03 * w; this.tgt[2] += 0.1 * q; this.tgt[3] += 0.12 * w; this.tgt[4] -= 0.07 * w; this.tgt[5] += 0.1 * q; this.tgt[7] -= 0.1 * q; this.tgt[9] += 0.14 * w; this.k = 9; want = 11 + 4 * w; held = 1; }
      else if (s === 'run') { const b = A ? !!A.back : U.sign(f.vx) !== f.facing; SL.copyPose(this.tgt, b ? K.back : K.glide); const w = sin(T * 5); this.tgt[4] += 0.12 * w; this.tgt[2] += 0.08 * sin(T * 5 + 1); this.tgt[9] += 0.16 * w; this.tgt[7] += 0.1 * w; this.k = 13; want = 9 + 2 * w; }
      else if (A && !A.low && !A.air) want = 8 + 3 * sin(T * 1.7);
      this.fx.held = U.damp(this.fx.held || 0, held, held ? 5 : 16, dt);
      this.hov = U.damp(this.hov, want, 9, dt); this.y -= this.hov * this.scale; up.call(this, dt); this.y += this.hov * this.scale;
    };
    return p;
  }

  // ---------------- the string: four, and the last one throws them up ----------------
  /** three nails through the air. a0 → a1 the way they go round her, r how far out */
  const claw = (f, y, r, a0, a1, n) => { for (let i = 0; i < (n || 3); i++) FX.slash(f.x + f.facing * (6 + i * 3), f.y - y + i * 7, { r: r - i * 13, a0: a0 + i * 0.07, a1: a1 + i * 0.07, dir: f.facing, color: i % 2 ? C.prgb : C.rgb, w: 13 - i * 2.4, life: 0.17 + i * 0.03 }); };
  const glint = (f, h, n) => { const J = f.pup.J[h]; pop(J.x, J.y, n || 5, 260); };
  const combo = [
    { dur: 0.29, cancel: 0.14, lunge: 170, keys: [[0, K.w1], [0.05, K.w1], [0.085, K.a1, E], [0.2, K.a1], [0.29, K.idle]], hits: [{ t: 0.075, life: 0.06, ox: 60, oy: -78, hw: 50, hh: 34, dmg: 13, kb: [130, -20], stun: 0.34 }], trail: 'handF', trailT: [0.03, 0.18], fx(f) { f.pup.fx.hand = 0.7; if (f.at(0.075)) { glint(f, 'hF'); claw(f, 82, 84, -1.15, 0.55); Au().play('slice', 0.35); } } },
    { dur: 0.33, cancel: 0.16, lunge: 190, keys: [[0, K.w2], [0.07, K.w2], [0.11, K.a2, E], [0.23, K.a2], [0.33, K.idle]], hits: [{ t: 0.1, life: 0.06, ox: 64, oy: -70, hw: 52, hh: 36, dmg: 16, kb: [150, -30], stun: 0.37 }], trail: 'footF', trailT: [0.05, 0.2], fx(f) { f.pup.fx.flare = 0.7; if (f.at(0.1)) { glint(f, 'fF', 7); FX.slash(f.x + f.facing * 4, f.y - 60, { r: 92, a0: 1.25, a1: -0.7, dir: f.facing, color: C.rgb, w: 24, life: 0.2 }); FX.slash(f.x + f.facing * 10, f.y - 60, { r: 72, a0: 1.05, a1: -0.55, dir: f.facing, color: C.prgb, w: 12, life: 0.17 }); } } },
    { dur: 0.38, cancel: 0.2, lunge: 120, keys: [[0, K.w3], [0.1, K.w3], [0.14, K.a3, E], [0.27, K.a3], [0.38, K.idle]], hits: [{ t: 0.13, life: 0.07, ox: 76, oy: -66, hw: 64, hh: 44, dmg: 19, kb: [170, -40], stun: 0.46 }], trail: 'hands', trailT: [0.09, 0.22], fx(f, t) { f.pup.fx.hand = f.pup.fx.handB = 0.9; if (f.at(0.02)) gather(f.x + f.facing * 34, f.y - 66, 70, 7); if (f.at(0.14)) { const x = f.x + f.facing * 74, y = f.y - 66; FX.ring(x, y, { r0: 10, r1: 74, life: 0.22, color: C.prgb, w: 7, add: false }); FX.ring(x, y, { r0: 4, r1: 46, life: 0.26, color: C.rgb, w: 5, add: false }); pop(x, y, 9, 420); Au().play('sonic', 0.6); } } },
    { dur: 0.6, cancel: 0.38, lunge: 80, keys: [[0, K.w4], [0.13, K.w4], [0.18, K.a4, E], [0.42, K.a4], [0.6, K.idle]], hits: [{ t: 0.17, life: 0.09, ox: 56, oy: -92, hw: 62, hh: 80, dmg: 24, kb: [230, -860], launch: true, heavy: true }], trail: 'handF', trailT: [0.12, 0.3], fx(f) { f.pup.fx.hand = 1; f.pup.fx.flare = 0.8; if (f.at(0.17)) { burst(f.m, f.x + f.facing * 58, f.y, 0.85); claw(f, 74, 118, 1.35, -1.55); f.m.cam.shake(7); Au().play('boom', 0.4); } } },
  ];
  const air = { dur: 0.48, cancel: 0.3, grav: 0.5, keys: [[0, K.b0], [0.07, K.b0], [0.18, K.b1, (x) => x], [0.27, K.b2, (x) => x], [0.48, K.b2]], hits: [{ t: 0.12, life: 0.14, ox: 26, oy: -48, hw: 66, hh: 62, dmg: 20, kb: [190, 480], stun: 0.42, heavy: true }], trail: 'handF', trailT: [0.08, 0.28], fx(f, t) { f.pup.fx.flare = 1; f.pup.fx.hand = 0.7; if (f.at(0.12)) { glint(f, 'hF', 7); claw(f, 52, 98, -1.7, 1.15); } } };

  // ---------------- her moves ----------------
  const stage = (f) => (f.kStage || 1);
  /** (def.spell: the one you play hits harder with them than the boss does, who has a whole court to help her) */
  const from = (f) => (h) => Object.assign({ element: f.def.element, clash: false, stun: 0.42 }, h, { dmg: Math.round(h.dmg * (f.def.spell || 1)) });
  /** what one of her spells does to whoever's across from her. x: where it came from */
  const strike = (f, h, x, y) => { const o = f.opp; if (!o || o.hp <= 0) return null; return o.takeHit(from(f)(Object.assign({ x: x === undefined ? f.x : x }, h)), f, o.x + U.clamp((x === undefined ? f.x : x) - o.x, -16, 16), y === undefined ? o.y - 60 : y); };
  const edge = (f, x) => U.clamp(x, 50, f.m.arena.width - 50);
  const seen = (r) => (f, o, dist) => dist < r;
  const abilities = [
    {
      name: 'Evil Eye', cd: 3.3, desc: 'An eye opens over her shoulder, looks at you, and fires. The more she\'s lost, the more of them there are.', ai: { range: [190, 900], w: 2.3 }, icon: 'eye',
      start(f) { f.d.n = stage(f); },
      update(f, t) {
        const n = f.d.n, D = f.facing; f.pup.fx.hand = 1; f.vx = U.damp(f.vx, 0, 10, 1 / 60); if (t < 0.5) f.face();
        for (let i = 0; i < n; i++) if (f.at(0.1 + i * 0.13)) f.m.addEnt(new Eye({ owner: f, x: f.x - D * (6 + i * 84), y: f.y - 176 - (i % 2) * 74, r: 29, tg: f.opp, hits: [f.opp], wait: 0.46 + i * 0.1, w: 42, hit: (o, e) => strike(f, { dmg: n > 1 ? 24 : 32, kb: [270, -120], stun: 0.45, noCombo: i > 0 }, e.x) }));
        f.keys([[0, K.w1], [0.14, K.raise, E], [0.52, K.raise], [0.6, K.point, E], [0.86, K.point], [1, K.idle]], t, 26); return t >= 0.84 + (n - 1) * 0.12;
      },
    },
    {
      name: 'Five of Them', cd: 10, desc: 'Five eyes open in a ring round you. They take turns.', ai: { range: [120, 1100], w: 1.5, setup: true }, icon: 'five',
      update(f, t) {
        f.pup.fx.hand = f.pup.fx.handB = 1; f.pup.fx.flare = 0.7; f.pup.fx.halo = U.clamp(t / 0.3, 0, 1); f.vx = 0;
        if (f.at(0.26)) { const o = f.opp, n = stage(f) > 2 ? 7 : 5; Au().play('chime', 0.8); for (let i = 0; i < n; i++) { const a = -PI * (0.06 + 0.88 * i / (n - 1)), R = 330; f.m.addEnt(new Eye({ owner: f, x: edge(f, o.x + cos(a) * R), y: Math.min(-70, sin(a) * R - 40), r: 26, tg: o, hits: [o], wait: 0.62 + ((i * 2) % n) * 0.3, w: 34, len: 900, hit: (q, e) => strike(f, { dmg: 19, kb: [170, -160], stun: 0.34, noCombo: true }, e.x) })); } }
        f.keys([[0, K.fist], [0.18, K.fist], [0.27, K.open, E], [0.66, K.open], [0.8, K.idle]], t, 24); return t >= 0.76;
      },
    },
    {
      name: 'Undertow', cd: 5, desc: 'The floor opens under you, and then it lets everything out.', ai: { range: [90, 780], w: 1.5 }, icon: 'under',
      update(f, t) {
        f.pup.fx.hand = 1; f.vx = U.damp(f.vx, 0, 10, 1 / 60); if (f.at(0.16)) { const o = f.opp, n = stage(f), D = U.sign(o.x - f.x) || f.facing; Au().play('rumble', 0.6); f.m.cam.shake(4); for (let i = 0; i < n; i++) f.m.addEnt(new Geyser({ owner: f, x: edge(f, o.x + o.vx * 0.12 + D * (n === 1 ? 0 : (i - (n === 3 ? 1 : 0)) * 152)), wait: 0.5 + i * 0.13, hits: [o], hit: (q, g) => strike(f, { dmg: n > 1 ? 26 : 32, kb: [90, -760], launch: true, heavy: true }, g.x - D * 8) })); }
        f.keys([[0, K.raise], [0.13, K.raise], [0.2, K.down, E], [0.56, K.down], [0.7, K.idle]], t, 26); return t >= 0.68;
      },
    },
    {
      name: 'Threshold', cd: 4.6, desc: 'She steps out of the room and back into it, on the other side of you.', ai: { range: [130, 1200], w: 1.3 }, icon: 'door',
      start(f) { const x = f.x, y = f.y; f.m.addEnt(new Thing({ owner: f, wait4: true, layer: 'back', step() { return this.t > 0.42; }, paint(c) { const u = this.t / 0.42; slit(c, x, y - 66, 168, u < 0.35 ? u / 0.35 : 1 - (u - 0.35) / 0.65, this.t + 3, 4); } })); conjure(x, y - 66, 60, 10); Au().play('teleport', 1); },
      update(f, t) {
        const o = f.opp, d = f.d; f.vx = 0; f.vy = 0; f.pup.fx.flare = 1;
        if (t < 0.3) { f.inv = Math.max(f.inv, 0.08); f.passThrough = true; f.pup.alpha = t < 0.16 ? 1 - t / 0.16 : 0; if (t > 0.1 && !d.to) { const D = U.sign(o.x - f.x) || f.facing; let x = o.x + D * 82; if (x < 50 || x > f.m.arena.width - 50) x = o.x - D * 82; d.to = x; d.y = o.y < -90 ? o.y : 0; f.m.addEnt(new Thing({ owner: f, wait4: true, layer: 'back', step() { return this.t > 0.62; }, paint(c) { const u = this.t / 0.62; slit(c, d.to, d.y - 66, 172, u < 0.22 ? u / 0.22 : 1 - (u - 0.22) / 0.78, this.t, 9); } })); conjure(d.to, d.y - 66, 66, 12); } f.pose(K.hush, 30); return false; }
        if (f.at(0.3)) { f.x = d.to; f.y = d.y; f.onGround = f.y >= 0; f.pup.resetRoot = true; f.pup.kc = null; f.facing = U.sign(o.x - f.x) || f.facing; f.passThrough = false; f.pup.snap(K.w4); Au().play('whoosh', 0.8); }
        f.pup.alpha = U.clamp((t - 0.3) / 0.08, 0, 1); f.pup.fx.hand = 1; if (f.at(0.47)) { f.hitbox({ life: 0.09, ox: 48, oy: -76, hw: 66, hh: 74, dmg: 30, kb: [240, -640], launch: true, heavy: true }); FX.slash(f.x + f.facing * 20, f.y - 70, { r: 92, a0: 1.2, a1: -1.5, dir: f.facing, color: C.rgb, w: 26, life: 0.22 }); glint(f, 'hF', 9); Au().play('slash', 0.9); }
        f.pup.trailOn = t > 0.42 && t < 0.62 ? 'handF' : null; f.pose(t < 0.44 ? K.w4 : t < 0.72 ? K.a4 : K.idle, t < 0.44 ? 40 : 34); if (t >= 0.84) { f.pup.alpha = 1; if (f.y < 0) f.onGround = false; return true; } return false;
      },
      cancel(f) { f.pup.alpha = 1; f.passThrough = false; f.pup.trailOn = null; },
    },
    {
      name: 'Royal Seal', cd: 7.5, desc: 'A circle draws itself under you. Be somewhere else when it closes: a guard won\'t help.', ai: { range: [0, 620], w: 1.35, gb: true }, icon: 'seal',
      update(f, t) {
        f.pup.fx.hand = 1; f.vx = U.damp(f.vx, 0, 10, 1 / 60); if (f.at(0.12)) { const o = f.opp; const go = (x, w) => f.m.addEnt(new Seal({ owner: f, tg: o, x, hits: [o], wait: w, track: x === undefined ? 0.24 : 0, grab: (q, m) => bind(m, q, (v, h) => strike(f, h, v.x - f.facing * 8), 46) })); go(undefined, 0.78); if (stage(f) > 1) { const D = U.sign(o.vx) || (Math.random() < 0.5 ? 1 : -1); go(edge(f, o.x + D * 250), 1.05); if (stage(f) > 2) go(edge(f, o.x - D * 250), 1.05); } }
        if (f.at(0.86)) { f.pup.fx.flare = 1; glint(f, 'hF', 8); } f.keys([[0, K.w1], [0.12, K.point, E], [0.7, K.point], [0.8, K.fist, E], [0.95, K.fist], [1.05, K.idle]], t, 24); return t >= 0.98;
      },
    },
  ];

  // ---------------- the ultimate: the sky comes open, and it rains ----------------
  const ultimate = {
    name: 'The Sky Comes Open', kanji: '裂', desc: 'She tears the sky from one side to the other. It rains light, every drop of it on you, and then what lives in there leans down to see what all the noise was.', icon: 'sky',
    start(c, m) {
      const f = c.f, o = c.o, D = U.sign(o.x - f.x) || f.facing, d = (c.d = { D, x: U.clamp(o.x, 420, m.arena.width - 420), open: 0, eye: 0, n: 0, R: [], big: 0, circ: 0 }); o.setState('ultVictim', true); o.vx = o.vy = 0; f.vx = f.vy = 0;
      m.addEnt(new Thing({ layer: 'back', step: () => m.cine !== c, paint: (x) => { rift(x, d.x, -620, 1500, 520, d.open, -0.09, m.t, { eyeK: d.eye, look: 0.1 * sin(m.t), ey: 20 }); if (d.circ > 0.01) circle(x, o.x, o.y - 50, 118, m.t * 1.5, d.circ, {}); } }));
      m.addEnt(new Thing({ step: () => m.cine !== c, paint: (x) => { for (const q of d.R) { const u = c.t - q.t; if (u < 0.36) ray(x, q.x0, -560, q.x1, q.y1, 13, q.col, U.clamp(u / 0.06, 0, 1), u < 0.12 ? 1 : 1 - (u - 0.12) / 0.24, m.t); } if (d.big > 0.01) beam(x, d.x, -600, PI / 2, 606, 60, 150, d.big, m.t, { seed: 5 }); } }));
      m.gradeT.dark = 0.45; Au().play('charge', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, at = (x) => t - dt < x && t >= x, D = d.D; f.onGround = false; f.vx = f.vy = 0; f.facing = D; f.pup.fx.flare = 1;
      if (t < 4.05) { f.x = U.damp(f.x, U.clamp(d.x - D * 330, 60, m.arena.width - 60), 5, dt); f.y = U.damp(f.y, -210 + 10 * sin(t * 3), 4, dt); }
      if (t < 0.95) {
        d.circ = U.clamp(t / 0.5, 0, 1); o.y = U.damp(o.y, -140, 5, dt); o.x = U.damp(o.x, d.x, 6, dt); o.pup.set(PO.launched, 10); f.pup.fx.hand = f.pup.fx.halo = U.clamp(t / 0.4, 0, 1); f.pose(t < 0.55 ? K.raise : K.down, t < 0.55 ? 12 : 30); if (Math.random() < dt * 40) gather(f.pup.J.hF.x, f.pup.J.hF.y, 110, 2);
        if (at(0.56)) { Au().play('shatter', 0.9); Au().play('screech', 0.35); Au().play('boom', 0.9); m.cam.shake(16); m.flash(C.lrgb, 0.45); } if (t > 0.56) d.open = U.ease.outBack(U.clamp((t - 0.56) / 0.34, 0, 1)); m.focus = { x: d.x - D * 60, y: -300, z: 0.74, k: 5 }; return false;
      }
      d.open = Math.max(d.open, 1);
      if (t < 2.75) {
        while (d.n < 11 && t >= 1.0 + d.n * 0.155) { const i = d.n++, x1 = o.x + U.rand(-14, 14); d.R.push({ t, x0: d.x + ((i * 397) % 1000 - 500), x1, y1: o.y - 50, col: RAYC(i) }); m.ultHit(c, 13, { stop: 0.02, shake: 7, sfx: i % 2 ? 'hit' : 'heavy' }); Au().play('laser', 0.6); if (i % 2 === 0) burst(m, o.x + U.rand(-40, 40), o.y - 20, 0.7); o.x += U.rand(-16, 16); d.kick = i % 2; }
        o.y = U.damp(o.y, -140, 8, dt); o.x = U.damp(o.x, d.x, 5, dt); o.pup.set(d.kick ? PO.hurt : PO.launched, 26); f.pup.fx.handB = f.pup.fx.hand = 1; f.pose(sin(t * 11) > 0 ? K.open : K.lift, 14); m.focus = { x: d.x - D * 60, y: -260, z: 0.82, k: 4 }; return false;
      }
      if (t < 3.75) {
        const u = (t - 2.75) / 1; d.eye = U.ease.inOut(U.clamp(u * 1.4, 0, 1)); d.circ = 1; if (at(2.8)) { Au().play('ultStart', 0.9); Au().play('rumble', 1); } o.pup.set(PO.launched, 8); o.y = U.damp(o.y, -140, 6, dt); f.pup.fx.hand = f.pup.fx.handB = 1; f.pose(K.reach, 9); m.cam.shake(2 + 7 * u); if (Math.random() < dt * 60) gather(d.x, -590, 420, 2); m.gradeT.dark = 0.6; m.focus = { x: d.x - D * 40, y: -340, z: 0.72, k: 3 }; return false;
      }
      if (!d.go) { d.go = t; f.pose(K.down, 999); m.flash(C.prgb, 0.6); m.impact(o.x, o.y - 50, 0.1); for (const x of [-130, 0, 130]) burst(m, d.x + x, 0, x ? 1.1 : 1.7); if (m.as) m.as.wave = { x: d.x, amp: 22, ph: 0, speed: 18, len: 700, decay: 2.4 }; Au().play('laser', 1.3); Au().play('boom', 1.3); m.gradeT.dark = 0.2; m.ultFinish(c, 125, D * 620, -760); }
      const q = t - d.go; d.big = q < 0.08 ? q / 0.08 : Math.max(0, 1 - (q - 0.08) / 0.5); d.circ = 0; d.eye = Math.max(0, 1 - q / 0.5); d.open = Math.max(0.01, 1 - U.ease.inOut(U.clamp((q - 0.3) / 0.45, 0, 1))); m.gradeT.dark = 0; f.pose(q < 0.35 ? K.down : K.idle, 14); m.focus = { x: d.x, y: -190, z: 0.8, k: 4 };
      if (q > 0.3) { f.y = Math.min(0, U.damp(f.y, 6, 6, dt)); if (f.y > -2) { f.y = 0; f.onGround = true; } } if (q > 1.05) { f.y = 0; f.onGround = true; f.pup.fx.halo = 0; return true; } return false;
    },
  };

  const mk = (fn) => fn, ICON = {
    eye: mk((c, s) => { c.lineWidth = 0.08 * s; c.beginPath(); c.moveTo(-0.42 * s, 0); c.quadraticCurveTo(0, -0.44 * s, 0.42 * s, 0); c.quadraticCurveTo(0, 0.44 * s, -0.42 * s, 0); c.closePath(); c.stroke(); c.beginPath(); c.arc(0, 0, 0.15 * s, 0, TAU); c.fill(); }),
    five: mk((c, s) => { for (let i = 0; i < 5; i++) { const a = -PI * (0.1 + 0.8 * i / 4); c.beginPath(); c.arc(cos(a) * 0.36 * s, sin(a) * 0.36 * s + 0.16 * s, 0.09 * s, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 0.2 * s, 0.12 * s, 0, TAU); c.lineWidth = 0.06 * s; c.stroke(); }),
    under: mk((c, s) => { c.lineWidth = 0.08 * s; c.beginPath(); c.ellipse(0, 0.3 * s, 0.38 * s, 0.1 * s, 0, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-0.2 * s, 0.26 * s); c.lineTo(0, -0.42 * s); c.lineTo(0.2 * s, 0.26 * s); c.closePath(); c.fill(); }),
    door: mk((c, s) => { c.beginPath(); c.moveTo(0, -0.44 * s); c.quadraticCurveTo(0.34 * s, 0, 0, 0.44 * s); c.quadraticCurveTo(-0.34 * s, 0, 0, -0.44 * s); c.closePath(); c.fill(); }),
    seal: mk((c, s) => { c.lineWidth = 0.07 * s; c.beginPath(); c.arc(0, 0, 0.38 * s, 0, TAU); c.stroke(); c.beginPath(); for (let i = 0; i < 8; i++) { const a = -PI / 2 + i * 3 * TAU / 7; c.lineTo(cos(a) * 0.36 * s, sin(a) * 0.36 * s); } c.stroke(); }),
    sky: mk((c, s) => { c.beginPath(); c.moveTo(-0.44 * s, 0.02 * s); c.lineTo(-0.2 * s, -0.2 * s); c.lineTo(-0.08 * s, -0.08 * s); c.lineTo(0.1 * s, -0.3 * s); c.lineTo(0.44 * s, -0.16 * s); c.lineTo(0.14 * s, 0.02 * s); c.lineTo(0, 0.0); c.lineTo(-0.16 * s, 0.1 * s); c.closePath(); c.fill(); c.lineWidth = 0.05 * s; for (const x of [-0.2, 0, 0.2]) { c.beginPath(); c.moveTo(x * s, 0.12 * s); c.lineTo((x - 0.12) * s, 0.42 * s); c.stroke(); } }),
  };
  for (const a of abilities) a.icon = ICON[a.icon]; ultimate.icon = ICON.sky; abilities.forEach((a, i) => { a.id = 'kur' + i; });

  // =====================================================================
  const byF = (a) => a[0].def.KC, byC = (a) => a[0].f.def.KC, wear = (o, ks, d) => { for (const k of ks) if (typeof o[k] === 'function') o[k] = worn(d, o[k]); };
  for (const h of combo.concat(air)) wear(h, ['fx'], byF); for (const a of abilities) wear(a, ['start', 'update', 'cancel'], byF); wear(ultimate, ['start', 'update'], byC);
  const KU = {
    id: 'kurtora', name: 'KURTORA', title: 'The One Who Wasn\'t Finished', kanji: '裂', element: 'violet', elementRGB: C.rgb, ghostColor: C.main, ghostA: 0.4, trailRGB: C.rgb, noRoster: true, unlock: null, ending: null, kurtora: true,
    bio: 'There was a hole in the sky, and something in the hole, and ENTROPY sitting on top of it making enough noise that it never once got a word in. She is the only person who knew what he was for.',
    style: { color: '#15111d', colorBack: '#0d0a14', glowRGB: C.rgb, width: 6.2, rim: C.rim, rimW: 1.2, outline: 3 },
    colors: { main: '#5a22c0', light: C.l, dark: C.deep }, stats: { hp: 1100, speed: 510, jump: 1080 }, dash: { speed: 1250, dur: 0.17, cd: 0.8, air: 1 },
    ai: { range: [230, 470], abilityRate: 1.05, retreat: 0.55, dashRate: 0.8, think(ai, f, o, c) { if (c.threat && c.dist < 150 && ai.ok(3) && Math.random() < 0.3) { ai.press('ab', 3, true); return true; } return false; } },
    poses: { idle: K.idle, cutin: P(-0.1, 0.12, 2.35, 0.75, -0.6, 1.9, 0.2, -0.2, -0.2, -0.2), charge: K.raise, portrait: K.idle, victory: K.sit, block: P(-0.12, 0.3, 1.35, 1.5, 0.95, 1.95, 0.35, -0.5, -0.35, -0.35), dash: K.glide },
    combo, air, K, decor, abilities, ultimate, bounce: 2,
    dashFx(f) { conjure(f.x, f.y - 60, 46, 8); f.pup.fx.flare = 1; Au().play('teleport', 0.35); }, dashTrail(f, dt) { f.d.kT = (f.d.kT || 0) - dt; if (f.d.kT <= 0) { f.d.kT = 0.03; FX.add({ type: 'mote', x: f.x, y: f.y - U.rand(20, 100), vx: -f.vx * 0.08, life: 0.4, size: U.rand(3, 6), color: Math.random() < 0.4 ? C.prgb : C.rgb, add: false }); } f.ghost(0.05); },
    onDealHit(f) { f.pup.fx.rage = 1; },
    ambient(f, dt) {
      const X = f.pup.fx, d = (k, v) => { if (X[k] > 0) X[k] = Math.max(0, X[k] - dt * v); }; d('hand', 4.5); d('handB', 4.5); d('flare', 1.8); d('rage', 0.7); if (f.state !== 'ability' && f.state !== 'ult' && !f.kin) d('halo', 3); if (f.state !== 'victory') d('throne', 3); if (f.kStage) X.eyes = U.damp(X.eyes || 0, f.kStage - 1, 5, dt);
      if (Math.random() < dt * (f.kStage > 2 ? 11 : 5) && f.pup.alpha > 0.5) { const s = f.pup.scale || 1; FX.add({ type: Math.random() < 0.2 ? 'flare' : 'mote', x: f.pup.x + U.rand(-34, 34) * s, y: f.pup.y - U.rand(4, 120) * s, vy: U.rand(-60, -20) * s, life: U.rand(0.5, 0.9), size: U.rand(2.4, 5) * s, vr: 3, rot: Math.random() * 6, color: U.pick([C.rgb, C.lrgb, C.prgb]), add: false, layer: 0 }); }
    },
    /** she lets herself in: a slit in thin air, and out of it (f.kin: the start of the last fight has poses of its own) */
    intro(f, tmp, t, dt) {
      if (f.kin) { f.kin(f, tmp, t, dt); return; } const X = f.pup.fx; if (f.at(0.05)) { const x = f.x, y = f.y, m = f.m, t0 = m.t; /* (entities stand still until the bell, so it goes by the match's own clock) */ m.addEnt(new Thing({ layer: 'back', step: () => m.t - t0 > 1.05, paint(c) { const u = m.t - t0; if (u < 1.05) slit(c, x, y - 70, 190, u < 0.25 ? u / 0.25 : u < 0.6 ? 1 : 1 - (u - 0.6) / 0.45, u, 2); } })); conjure(x, y - 70, 74, 16); Au().play('teleport', 1); Au().play('shatter', 0.35); }
      f.pup.alpha = U.clamp((t - 0.24) / 0.2, 0, 1); X.wrap = 1 - U.clamp((t - 0.7) / 0.25, 0, 1); X.crown = U.clamp((t - 0.8) / 0.2, 0, 1); if (f.at(0.74)) { X.flare = 1; X.hand = 1; Au().play('whoosh', 0.8); pop(f.x, f.y - 60, 18, 460); FX.ring(f.x, f.y - 2, { r0: 10, r1: 150, life: 0.35, color: C.rgb, w: 6, flat: 0.25, add: false }); } if (f.at(0.86)) Au().play('chime', 0.6);
      SL.copyPose(tmp, t < 0.7 ? K.hush : t < 1.25 ? K.open : K.idle);
    },
    /** she sits down. There wasn't a chair there a moment ago */
    victory(f, tmp, t, dt) { const X = f.pup.fx; if (f.at(0.3)) { conjure(f.x, f.y - 70, 90, 20); Au().play('charge', 0.7); } if (f.at(0.95)) { X.flare = 0.8; Au().play('thunk', 0.6); Au().play('chime', 0.8); } X.throne = U.clamp((t - 0.3) / 0.6, 0, 1); X.hand = t < 0.8 ? 1 : 0; SL.copyPose(tmp, t < 0.35 ? K.idle : t < 0.9 ? K.lift : K.sit); if (t > 0.9) { tmp[1] += 0.05 * sin(t * 1.4); tmp[9] += 0.12 * sin(t * 2.2); } },
  };

  wear(KU, ['dashFx', 'dashTrail', 'ambient', 'intro', 'victory'], byF); wear(KU.ai, ['think'], (a) => a[1].def.KC);

  // =====================================================================
  // IF SHE WINS: the eye opens behind you, and then it shuts
  // =====================================================================
  const kat = (k, t) => k.pt < t && k.t >= t, span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1);
  function swallow(slow) {
    const Z = slow ? 1.35 : 1, k9 = {
      start(k, m) { const f = k.f, o = k.o, d = k.d; d.D = U.sign(o.x - f.x) || f.facing; d.x = U.clamp(o.x, 380, m.arena.width - 380); d.k = 0; d.c = 0; d.s = o.pup.scale || 1; m.gradeT.dark = 0.5; m.addEnt(new Thing({ layer: 'back', step: () => m.kill !== k || k.done, paint: (c) => { if (d.k > 0.01) { c.save(); c.translate(d.x, -170); c.scale(1, Math.max(0.03, d.lid === undefined ? 1 : d.lid)); eye(c, 0, 0, 170, -d.D * 0.0, d.k, m.t, 6, d.hot || 0); c.restore(); } if (d.c > 0.01) circle(c, o.x, o.y - 50, 84, m.t * 2, d.c, {}); } })); Au().play('charge', 0.9); },
      update(k, dt, m) {
        const f = k.f, o = k.o, d = k.d, t = k.t / Z, was = k.pt / Z, on = (x) => was < x && t >= x, X = f.pup.fx; for (const q of [f, o]) q.vx = q.vy = 0; f.facing = d.D; f.y = U.damp(f.y, 0, 10, dt); if (f.y > -1) f.y = 0; f.onGround = f.y >= 0; f.x = U.damp(f.x, U.clamp(d.x - d.D * 270, 60, m.arena.width - 60), 5, dt); o.onGround = false; X.hand = 1; X.flare = Math.max(X.flare || 0, 0.5);
        if (t < 0.7) { d.c = U.clamp(t / 0.35, 0, 1); o.x = U.damp(o.x, d.x, 8, dt); o.y = U.damp(o.y, -120, 6, dt); o.pup.set(PO.launched, 10); f.pose(K.lift, 14); m.focus = { x: d.x - d.D * 90, y: -140, z: 1.12, k: 5 }; return false; }
        if (on(0.7)) { conjure(d.x, -170, 170, 30); Au().play('teleport', 1); Au().play('rumble', 0.9); m.cam.shake(9); }
        if (t < 1.75) { d.k = U.clamp((t - 0.7) / 0.4, 0, 1); d.c = 1; d.hot = U.clamp((t - 1.1) / 0.5, 0, 1); o.y = U.damp(o.y, -120, 6, dt); o.pup.set(sin(t * 26) > 0 ? PO.launched : PO.hurt, 18); o.kv.shake = 1; f.pose(K.open, 12); if (Math.random() < dt * 40) gather(d.x, -170, 260, 2); m.cam.shake(2); m.focus = { x: d.x - d.D * 60, y: -160, z: 0.98, k: 4 }; return false; }
        // in you go
        if (t < 2.15) { const u = (t - 1.75) / 0.4; d.c = 1 - u; o.pup.scale = d.s * Math.max(0.02, 1 - u * u); o.x = d.x; o.y = -170 + 60 * (1 - u); o.pup.set(PO.launched, 20); o.pup.tgt[10] = u * 14; if (on(1.76)) { f.pose(K.point, 60); Au().play('whoosh', 1); } f.pose(K.point, 30); return false; }
        if (on(2.15)) { o.kv.hide = o.kv.noShadow = true; Au().play('snap', 1.4); Au().play('boom', 0.8); m.cam.shake(14); pop(d.x, -170, 34, 760); FX.ring(d.x, -170, { r0: 30, r1: 330, life: 0.4, color: C.rgb, w: 14, add: false }); m.flash(C.lrgb, 0.3); }
        d.lid = 1 - U.clamp((t - 2.13) / 0.07, 0, 1); d.k = t < 2.24 ? 1 : 0; m.gradeT.dark = 0.15; f.pose(t < 2.6 ? K.fist : K.idle, 14); m.focus = { x: d.x - d.D * 130, y: -110, z: 1.1, k: 4 }; if (t < 2.85) return false; o.x = d.x; o.y = 0; o.kv.hide = true; return true;
      },
    }; wear(k9, ['start', 'update'], byC); return k9;
  }
  (SL.Kills = SL.Kills || {}).kurtora = { kill: swallow(false), finale: swallow(true) };

  SL.Kurtora = { def: KU, C, K, dress, worn, cloth, hands, throne, watchers, CN, kit: { boil, from, strike, edge, spark4, ragged, rings, circle, eye, beam, ray, rift, tearPath, TEAR, it, slit, gather, pop, conjure, burst, Thing, Eye, Ray, Geyser, Seal, bind, inBeam, drift, RAYC, say, span, kat } };
})();
