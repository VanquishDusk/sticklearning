/* =====================================================================
   MASQUE — how her things are drawn: the four faces, the paper parasol
   (in her hand, and flat on as the wheel her commands hang from), and
   SOLILOQUY, the other self: a stage curtain standing up on its own,
   with nothing inside it but a face.
   Everything takes a palette (pal), so her champion can wear other cloth.
   The moves are in masque.js, the command menu in masque-menu.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, INK = SL.INK, TAU = Math.PI * 2, { sin, cos, PI, min, max, abs } = Math;

  const PAL = {
    cloth: '#0f6b74', clothD: '#0a454d', clothL: '#2a939b', gold: '#f2a93b', goldD: '#a8691a', ivory: '#f8eed9', ivoryD: '#dccba8',
    paperA: '#f2a93b', paperB: '#f8eed9', band: '#0f6b74', lining: '#b9702a', liningB: '#cdbb97', inside: '#071f25', star: '#ffe7ae', hair: '#12323a', glove: '#ffffff',
  };
  /** the four faces, in the order of the keys */
  const MOODS = [
    { id: 'rage', k: '怒', name: 'RAGE', c: '#e4532f', d: '#7f2413', l: '#ffc9b2', rgb: '228,83,47' },
    { id: 'joy', k: '喜', name: 'JOY', c: '#f4b52e', d: '#8a5a0c', l: '#fff0bd', rgb: '244,181,46' },
    { id: 'sorrow', k: '哀', name: 'SORROW', c: '#3d7ed3', d: '#1a3b73', l: '#cfe2ff', rgb: '61,126,211' },
    { id: 'ease', k: '楽', name: 'EASE', c: '#46a873', d: '#1b5a3a', l: '#d2f3df', rgb: '70,168,115' },
  ];
  const BLANK = { id: 'blank', k: '面', name: '', c: '#f8eed9', d: '#6a5836', l: '#ffffff', rgb: '248,238,217' };
  const moodOf = (i) => MOODS[i] || BLANK;
  const rnd = (i) => { const q = sin(i * 127.1 + 3.3) * 43758.5453; return q - Math.floor(q); };

  // ---------------- a face ----------------
  /** a carved mask, r ~ half its height, facing right when d = 1. i: 0 rage, 1 joy, 2 sorrow, 3 ease, anything else the blank one */
  function mask(ctx, r, i, o) {
    o = o || {};
    const M = o.m || moodOf(i), lw = o.lw || max(1, r * 0.07), t = o.t || 0;
    ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = o.ink || INK;
    if (M.id === 'rage') { // horns
      ctx.fillStyle = PAL.ivory; ctx.lineWidth = lw;
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * r * 0.24, -r * 0.8); ctx.quadraticCurveTo(d * r * 0.42, -r * 1.25, d * r * 0.86, -r * 1.42); ctx.quadraticCurveTo(d * r * 0.86, -r * 0.98, d * r * 0.6, -r * 0.62); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    }
    const face = () => {
      ctx.beginPath(); ctx.moveTo(0, -r * 0.98);
      ctx.bezierCurveTo(r * 0.62, -r * 1.0, r * 0.8, -r * 0.5, r * 0.74, -r * 0.02);
      if (M.id === 'rage') { ctx.lineTo(r * 0.62, r * 0.5); ctx.lineTo(r * 0.28, r * 0.98); ctx.lineTo(-r * 0.28, r * 0.98); ctx.lineTo(-r * 0.62, r * 0.5); ctx.lineTo(-r * 0.74, -r * 0.02); } else { ctx.bezierCurveTo(r * 0.7, r * 0.56, r * 0.34, r, 0, r); ctx.bezierCurveTo(-r * 0.34, r, -r * 0.7, r * 0.56, -r * 0.74, -r * 0.02); }
      ctx.bezierCurveTo(-r * 0.8, -r * 0.5, -r * 0.62, -r * 1.0, 0, -r * 0.98); ctx.closePath();
    };
    face(); ctx.fillStyle = M.c; ctx.fill();
    // the light falls on one side of it
    ctx.save(); face(); ctx.clip(); ctx.fillStyle = M.d; ctx.globalAlpha *= 0.24; ctx.beginPath(); ctx.ellipse(-r * 0.72, r * 0.2, r * 0.6, r * 1.5, 0.12, 0, TAU); ctx.fill(); ctx.restore();
    face(); ctx.lineWidth = lw * 1.5; ctx.stroke();
    const eye = (d, fn) => { ctx.save(); ctx.translate(d * r * 0.32, -r * 0.14); ctx.scale(d, 1); fn(d); ctx.restore(); };
    const dark = o.dark || INK, glow = o.glow || M.l;
    if (M.id === 'rage') {
      for (const d of [-1, 1]) eye(d, () => {
        ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-r * 0.2, r * 0.04); ctx.lineTo(r * 0.27, -r * 0.17); ctx.quadraticCurveTo(r * 0.24, r * 0.14, -r * 0.03, r * 0.14); ctx.closePath(); ctx.fill();
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(r * 0.07, r * 0.015, r * 0.058, 0, TAU); ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = r * 0.13; ctx.beginPath(); ctx.moveTo(-r * 0.24, -r * 0.1); ctx.lineTo(r * 0.3, -r * 0.4); ctx.stroke();
      });
      ctx.strokeStyle = dark; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.moveTo(-r * 0.07, -r * 0.5); ctx.lineTo(0, -r * 0.36); ctx.lineTo(r * 0.07, -r * 0.5); ctx.stroke();
      // teeth
      ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-r * 0.46, r * 0.34); ctx.quadraticCurveTo(0, r * 0.18, r * 0.46, r * 0.34); ctx.lineTo(r * 0.34, r * 0.72); ctx.quadraticCurveTo(0, r * 0.56, -r * 0.34, r * 0.72); ctx.closePath(); ctx.fill();
      ctx.fillStyle = PAL.ivory; for (let k = -2; k <= 2; k++) { const x = k * r * 0.155; ctx.beginPath(); ctx.moveTo(x - r * 0.07, r * 0.31); ctx.lineTo(x + r * 0.07, r * 0.31); ctx.lineTo(x, r * 0.47); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - r * 0.055, r * 0.62); ctx.lineTo(x + r * 0.055, r * 0.62); ctx.lineTo(x, r * 0.49); ctx.closePath(); ctx.fill(); }
    } else if (M.id === 'joy') {
      for (const d of [-1, 1]) eye(d, () => {
        ctx.strokeStyle = dark; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(r * 0.02, r * 0.08, r * 0.19, PI * 1.08, PI * 1.92); ctx.stroke();
        ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(r * 0.04, -r * 0.16, r * 0.2, PI * 1.2, PI * 1.8); ctx.stroke();
        ctx.fillStyle = '#e4532f'; ctx.globalAlpha *= 0.85; ctx.beginPath(); ctx.arc(r * 0.14, r * 0.3, r * 0.1, 0, TAU); ctx.fill();
      });
      ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-r * 0.42, r * 0.3); ctx.quadraticCurveTo(0, r * 0.46, r * 0.42, r * 0.3); ctx.quadraticCurveTo(r * 0.3, r * 0.82, 0, r * 0.84); ctx.quadraticCurveTo(-r * 0.3, r * 0.82, -r * 0.42, r * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = PAL.ivory; ctx.beginPath(); ctx.moveTo(-r * 0.36, r * 0.35); ctx.quadraticCurveTo(0, r * 0.49, r * 0.36, r * 0.35); ctx.quadraticCurveTo(r * 0.3, r * 0.46, r * 0.28, r * 0.5); ctx.quadraticCurveTo(0, r * 0.62, -r * 0.28, r * 0.5); ctx.closePath(); ctx.fill();
    } else if (M.id === 'sorrow') {
      for (const d of [-1, 1]) eye(d, () => {
        ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-r * 0.18, -r * 0.07); ctx.quadraticCurveTo(r * 0.06, -r * 0.06, r * 0.26, r * 0.13); ctx.quadraticCurveTo(r * 0.02, r * 0.2, -r * 0.18, -r * 0.07); ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = r * 0.085; ctx.beginPath(); ctx.moveTo(-r * 0.16, -r * 0.42); ctx.quadraticCurveTo(r * 0.08, -r * 0.36, r * 0.3, -r * 0.1); ctx.stroke();
      });
      ctx.strokeStyle = dark; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.arc(0, r * 0.78, r * 0.24, PI * 1.16, PI * 1.84); ctx.stroke();
      const q = (t * 0.7) % 1; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = M.d; ctx.lineWidth = r * 0.035;
      for (const [d, p] of [[1, q], [-1, (q + 0.5) % 1]]) { const y = r * (0.12 + p * 0.55), z = r * 0.12 * min(1, p * 4) * min(1, (1 - p) * 4); ctx.beginPath(); ctx.moveTo(d * r * 0.42, y - z * 1.6); ctx.quadraticCurveTo(d * r * 0.42 + z * 1.4, y + z, d * r * 0.42, y + z); ctx.quadraticCurveTo(d * r * 0.42 - z * 1.4, y + z, d * r * 0.42, y - z * 1.6); ctx.fill(); ctx.stroke(); }
    } else if (M.id === 'ease') {
      for (const d of [-1, 1]) eye(d, () => {
        ctx.strokeStyle = dark; ctx.lineWidth = r * 0.095; ctx.beginPath(); ctx.arc(r * 0.02, -r * 0.06, r * 0.2, PI * 0.12, PI * 0.88); ctx.stroke();
        ctx.lineWidth = r * 0.055; ctx.beginPath(); ctx.arc(r * 0.03, -r * 0.18, r * 0.24, PI * 1.24, PI * 1.72); ctx.stroke();
      });
      ctx.lineWidth = r * 0.085; ctx.strokeStyle = dark; ctx.beginPath(); ctx.arc(0, r * 0.32, r * 0.22, PI * 0.14, PI * 0.86); ctx.stroke();
      ctx.fillStyle = M.d; for (const a of [-0.6, 0, 0.6]) { ctx.save(); ctx.translate(0, -r * 0.5); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, -r * 0.13, r * 0.055, r * 0.15, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    } else {
      for (const d of [-1, 1]) eye(d, () => { ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(r * 0.02, 0, r * 0.2, r * 0.06, 0.08, 0, TAU); ctx.fill(); });
      ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(0, r * 0.48, r * 0.12, r * 0.035, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  // ---------------- the parasol ----------------
  /** in the hand: from the handle (hx, hy) toward its point (tx, ty). k: 0 furled .. 1 wide open; spin turns the paper;
      face: how far the outside of it is turned to us (radians; negative shows the inside) */
  function parasol(ctx, hx, hy, tx, ty, s, k, spin, o) {
    o = o || {};
    const pal = o.pal || PAL, dx = tx - hx, dy = ty - hy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux, N = 10;
    const face = o.face === undefined ? 0.5 : o.face, R = U.lerp(4.6, 37, k) * s * (o.r || 1), H = U.lerp(38, 17, k) * s, cf = cos(face), sf = sin(face);
    const at = (u, p) => [tx + ux * u + px * p, ty + uy * u + py * p];
    ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
    // the stick, with a crook at the bottom and a cord
    const B = at(-L - 11 * s, 0); ctx.strokeStyle = INK; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(B[0], B[1]); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.beginPath(); ctx.arc(B[0] + px * 3.6 * s, B[1] + py * 3.6 * s, 3.6 * s, Math.atan2(-py, -px), Math.atan2(-py, -px) + PI * 1.05, true); ctx.stroke();
    ctx.strokeStyle = pal.goldD; ctx.lineWidth = 2.4 * s; ctx.beginPath(); ctx.moveTo(B[0], B[1]); ctx.lineTo(tx, ty); ctx.stroke(); ctx.beginPath(); ctx.arc(B[0] + px * 3.6 * s, B[1] + py * 3.6 * s, 3.6 * s, Math.atan2(-py, -px), Math.atan2(-py, -px) + PI * 1.05, true); ctx.stroke();
    // the paper: a cone, drawn panel by panel, the ones turned away from us first
    const rim = []; for (let i = 0; i <= N; i++) { const a = spin + i * TAU / N; rim.push(at(-H * cf + R * sin(a) * sf * -1, R * cos(a))); }
    const mids = []; for (let i = 0; i < N; i++) { const a = spin + (i + 0.5) * TAU / N, q = R * (1 - 0.07 * k); mids.push(at(-H * cf * (1 - 0.1 * k) + q * sin(a) * sf * -1, q * cos(a))); }
    const area = (i) => (rim[i][0] - tx) * (rim[i + 1][1] - ty) - (rim[i + 1][0] - tx) * (rim[i][1] - ty);
    const pan = (i, out) => {
      const a = rim[i], b = rim[i + 1], c = mids[i], mix = (p, q) => [tx + (p[0] - tx) * q, ty + (p[1] - ty) * q];
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.closePath();
      ctx.fillStyle = out ? (i % 2 ? pal.paperA : pal.paperB) : (i % 2 ? pal.lining : pal.liningB); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s; ctx.stroke();
      if (out && k > 0.35) { // the painted band
        const a1 = mix(a, 0.8), b1 = mix(b, 0.8), c1 = mix(c, 0.8), a2 = mix(a, 0.94), b2 = mix(b, 0.94), c2 = mix(c, 0.94);
        ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.quadraticCurveTo(c1[0], c1[1], b1[0], b1[1]); ctx.lineTo(b2[0], b2[1]); ctx.quadraticCurveTo(c2[0], c2[1], a2[0], a2[1]); ctx.closePath(); ctx.fillStyle = o.tint || pal.band; ctx.fill();
      }
    };
    const order = []; for (let i = 0; i < N; i++) order.push([area(i), i]);
    const sg = face >= 0 ? 1 : -1; // which way round the outside runs
    for (const [a, i] of order) if (a * sg <= 0) pan(i, false);
    if (face < 0 || order.some(([a]) => a * sg <= 0)) { ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * s; const m = at(-H * 1.6, 0); ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(tx, ty); ctx.stroke(); }
    for (const [a, i] of order) if (a * sg > 0) pan(i, true);
    // the point
    const T = at(8 * s, 0); ctx.strokeStyle = INK; ctx.lineWidth = 4.4 * s; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(T[0], T[1]); ctx.stroke(); ctx.strokeStyle = pal.gold; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(T[0], T[1]); ctx.stroke();
    if (k < 0.3) { const C = at(-H * 0.45, 0); ctx.strokeStyle = o.tint || pal.band; ctx.lineWidth = 2.6 * s; ctx.beginPath(); ctx.moveTo(C[0] + px * 4 * s, C[1] + py * 4 * s); ctx.lineTo(C[0] - px * 4 * s, C[1] - py * 4 * s); ctx.stroke(); }
    ctx.restore();
  }
  /** flat on: a wheel of paper panels, radius r. o: { a, b (panel colours), band, hub, n, ink } */
  function wheel(ctx, r, spin, o) {
    o = o || {};
    const n = o.n || 14, lw = o.lw || max(2, r * 0.008); ctx.save(); ctx.rotate(spin); ctx.lineJoin = 'round';
    const edge = (q, dip) => { ctx.beginPath(); for (let i = 0; i < n; i++) { const a = i * TAU / n, b = (i + 1) * TAU / n, m = (a + b) / 2; if (!i) ctx.moveTo(cos(a) * q, sin(a) * q); ctx.quadraticCurveTo(cos(m) * q * dip, sin(m) * q * dip, cos(b) * q, sin(b) * q); } ctx.closePath(); };
    const D = 0.955;
    edge(r, D); ctx.fillStyle = o.a || PAL.paperB; ctx.fill();
    ctx.fillStyle = o.b || PAL.paperA; for (let i = 0; i < n; i += 2) { const a = i * TAU / n, b = (i + 1) * TAU / n, m = (a + b) / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cos(a) * r, sin(a) * r); ctx.quadraticCurveTo(cos(m) * r * D, sin(m) * r * D, cos(b) * r, sin(b) * r); ctx.closePath(); ctx.fill(); }
    if (o.band) { ctx.fillStyle = o.band; edge(r * 0.93, D); const e = r * 0.79; for (let i = n; i > 0; i--) { const a = i * TAU / n, b = (i - 1) * TAU / n, m = (a + b) / 2; if (i === n) ctx.moveTo(cos(a) * e, sin(a) * e); ctx.quadraticCurveTo(cos(m) * e * D, sin(m) * e * D, cos(b) * e, sin(b) * e); } ctx.closePath(); ctx.fill('evenodd'); }
    ctx.strokeStyle = o.ink || INK; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i < n; i++) { const a = i * TAU / n; ctx.moveTo(0, 0); ctx.lineTo(cos(a) * r, sin(a) * r); } ctx.stroke();
    ctx.lineWidth = lw * 1.6; edge(r, D); ctx.stroke();
    if (o.hub !== null) { ctx.fillStyle = o.hub || PAL.gold; ctx.beginPath(); ctx.arc(0, 0, r * 0.07, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }

  // ---------------- SOLILOQUY ----------------
  const PO = { // arms: [upper, bend] from straight down, + toward the front (the same as the stickmen's)
    float: { F: [0.55, 0.9], B: [-0.35, 0.7], lean: 0.02, open: 0.18, hF: 'open', hB: 'open' },
    wings: { F: [1.75, 0.5], B: [-1.75, -0.5], lean: 0, open: 0.55, hF: 'open', hB: 'open' },
    raiseF: { F: [2.9, 0.35], B: [-0.6, 0.6], lean: -0.16, open: 0.2, hF: 'fist', hB: 'fist' },
    raiseB: { F: [0.3, 1.2], B: [2.7, 0.3], lean: -0.12, open: 0.2, hF: 'fist', hB: 'fist' },
    hitF: { F: [1.42, 0.05], B: [-0.9, 0.9], lean: 0.34, open: 0.1, hF: 'fist', hB: 'fist' },
    hitB: { F: [-0.5, 1.1], B: [1.35, 0.08], lean: 0.34, open: 0.1, hF: 'fist', hB: 'fist' },
    over: { F: [3.0, 0.25], B: [2.75, 0.3], lean: -0.26, open: 0.35, hF: 'fist', hB: 'fist' },
    slam: { F: [0.95, 0.1], B: [0.72, 0.12], lean: 0.5, open: 0.1, hF: 'fist', hB: 'fist' },
    upper: { F: [2.75, 0.1], B: [-0.7, 0.8], lean: -0.1, open: 0.3, hF: 'open', hB: 'open' },
    show: { F: [2.2, 0.35], B: [-2.2, -0.35], lean: -0.06, open: 1, hF: 'open', hB: 'open' },
    weep: { F: [1.0, 1.95], B: [0.75, 2.05], lean: 0.2, open: 0.05, hF: 'open', hB: 'open' },
    pray: { F: [2.5, 0.4], B: [2.3, 0.45], lean: -0.1, open: 0.4, hF: 'open', hB: 'open' },
    waltz: { F: [1.62, 0.35], B: [1.1, 1.25], lean: 0.1, open: 0.15, hF: 'open', hB: 'open' },
    bow: { F: [0.5, 1.75], B: [-1.3, -0.3], lean: 0.62, open: 0.1, hF: 'open', hB: 'open' },
    clapA: { F: [1.9, -0.25], B: [-1.9, 0.25], lean: 0, open: 0.6, hF: 'open', hB: 'open' },
    clapB: { F: [0.62, -1.4], B: [-0.62, 1.4], lean: 0, open: 0.16, hF: 'open', hB: 'open' },
  };
  const copyPose = (p) => ({ F: p.F.slice(), B: p.B.slice(), lean: p.lean, open: p.open, hF: p.hF, hB: p.hB });
  const mixTo = (c, p, k) => { for (const q of ['F', 'B']) for (const i of [0, 1]) c[q][i] += (p[q][i] - c[q][i]) * k; c.lean += (p.lean - c.lean) * k; c.open += (p.open - c.open) * k; if (k > 0.05) { c.hF = p.hF; c.hB = p.hB; } };

  function glove(ctx, x, y, a, kind, r, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = r * 0.2; ctx.lineJoin = ctx.lineCap = 'round';
    if (kind === 'fist') { ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.8); ctx.quadraticCurveTo(r * 1.1, -r * 1.05, r * 1.15, 0); ctx.quadraticCurveTo(r * 1.1, r * 1.05, -r * 0.6, r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.lineWidth = r * 0.13; for (const q of [-0.36, 0.02, 0.4]) { ctx.beginPath(); ctx.moveTo(r * 0.55, q * r); ctx.lineTo(r * 1.0, q * r * 0.9); ctx.stroke(); } } else {
      for (const [b, l] of [[-0.5, 1.7], [-0.17, 1.95], [0.17, 1.85], [0.5, 1.6], [1.15, 1.2]]) { ctx.beginPath(); ctx.moveTo(cos(b) * r * 0.2, sin(b) * r * 0.5); ctx.lineTo(cos(b) * r * l, sin(b) * r * l); ctx.strokeStyle = INK; ctx.lineWidth = r * 0.66; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = r * 0.34; ctx.stroke(); }
      ctx.strokeStyle = INK; ctx.lineWidth = r * 0.2; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, TAU); ctx.stroke(); ctx.fill();
      for (const [b, l] of [[-0.5, 1.5], [-0.17, 1.7], [0.17, 1.6], [0.5, 1.4], [1.15, 1]]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cos(b) * r * l, sin(b) * r * l); ctx.strokeStyle = col; ctx.lineWidth = r * 0.34; ctx.stroke(); }
    }
    ctx.restore();
  }
  /** one sleeve: shoulder, elbow, wrist; heavy cloth with a gold cuff, wider the further down it goes */
  function sleeve(ctx, x, y, A, s, t, kind, pal, back) {
    const a1 = A[0], a2 = A[0] + A[1], L1 = 50 * s, L2 = 50 * s, ex = x + sin(a1) * L1, ey = y + cos(a1) * L1, wx = ex + sin(a2) * L2, wy = ey + cos(a2) * L2;
    glove(ctx, wx + sin(a2) * 11 * s, wy + cos(a2) * 11 * s, PI / 2 - a2, kind, 13 * s, back ? '#d9e4e4' : pal.glove);
    const n1 = [cos(a1), -sin(a1)], n2 = [cos(a2), -sin(a2)], w0 = 17 * s, w1 = 19 * s, w2 = 25 * s, sw = sin(t * 3 + (back ? 1 : 0)) * 3 * s;
    const path = () => { ctx.beginPath(); ctx.moveTo(x - n1[0] * w0, y - n1[1] * w0); ctx.quadraticCurveTo(ex - (n1[0] + n2[0]) * w1 * 0.55, ey - (n1[1] + n2[1]) * w1 * 0.55, wx - n2[0] * w2, wy - n2[1] * w2 + sw * 0.4); ctx.quadraticCurveTo(wx + sin(a2) * 7 * s, wy + cos(a2) * 7 * s, wx + n2[0] * w2, wy + n2[1] * w2 + sw); ctx.quadraticCurveTo(ex + (n1[0] + n2[0]) * w1 * 0.55, ey + (n1[1] + n2[1]) * w1 * 0.55, x + n1[0] * w0, y + n1[1] * w0); ctx.closePath(); };
    path(); ctx.fillStyle = back ? pal.clothD : pal.cloth; ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.strokeStyle = back ? pal.cloth : pal.clothD; ctx.lineWidth = 5 * s; for (const q of [-0.45, 0.35]) { ctx.beginPath(); ctx.moveTo(x + n1[0] * w0 * q, y + n1[1] * w0 * q); ctx.quadraticCurveTo(ex + (n1[0] + n2[0]) * w1 * q * 0.5, ey + (n1[1] + n2[1]) * w1 * q * 0.5, wx + n2[0] * w2 * q, wy + n2[1] * w2 * q); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 13 * s; const c0 = (d) => { ctx.beginPath(); ctx.moveTo(wx - n2[0] * w2 * 1.2 - sin(a2) * d, wy - n2[1] * w2 * 1.2 - cos(a2) * d); ctx.quadraticCurveTo(wx + sin(a2) * (7 * s - d), wy + cos(a2) * (7 * s - d), wx + n2[0] * w2 * 1.2 - sin(a2) * d, wy + n2[1] * w2 * 1.2 - cos(a2) * d); ctx.stroke(); }; c0(2 * s); ctx.strokeStyle = pal.gold; ctx.lineWidth = 9 * s; c0(1.4 * s); ctx.restore();
    path(); ctx.strokeStyle = INK; ctx.lineWidth = 3.2 * s; ctx.stroke();
    return { x: wx + sin(a2) * 14 * s, y: wy + cos(a2) * 14 * s };
  }
  /** the whole of it. (x, y): the middle of its hem; about 215 tall at s = 1. o: { dir, s, a, mood, t, pose, pal, bare (no halo), part } */
  function other(ctx, x, y, o) {
    const s = o.s || 1, t = o.t || 0, p = o.pose || PO.float, pal = o.pal || PAL, M = moodOf(o.mood), H = { F: null, B: null }; if ((o.a === undefined ? 1 : o.a) <= 0.01) return H;
    ctx.save(); ctx.globalAlpha *= o.a === undefined ? 1 : o.a; ctx.translate(x, y); ctx.scale((o.dir || 1) * s, s); ctx.lineJoin = ctx.lineCap = 'round';
    const ln = p.lean, top = -166, X = (q, yy) => q + sin(ln) * -yy * 0.86, sway = (yy) => sin(t * 2.1 + yy * 0.02) * (yy + 170) * 0.03;
    const nx = X(0, top), ny = top + (1 - cos(ln)) * 60;
    // behind its head: the ribs of a parasol, opened like a crown
    if (!o.bare) { ctx.save(); ctx.translate(nx + sin(ln) * 24, ny - 26); ctx.rotate(ln * 0.8 + sin(t * 0.9) * 0.05); const n = 9, R = 62; for (let i = 0; i < n; i++) { const a = -PI / 2 + (i - (n - 1) / 2) * 0.36, b = a + 0.36; if (i < n - 1) { ctx.fillStyle = i % 2 ? pal.gold : pal.ivory; ctx.beginPath(); ctx.moveTo(cos(a) * 26, sin(a) * 26); ctx.lineTo(cos(a) * R, sin(a) * R); ctx.quadraticCurveTo(cos((a + b) / 2) * R * 0.86, sin((a + b) / 2) * R * 0.86, cos(b) * R, sin(b) * R); ctx.lineTo(cos(b) * 26, sin(b) * 26); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); } } for (let i = 0; i < n; i++) { const a = -PI / 2 + (i - (n - 1) / 2) * 0.36; ctx.strokeStyle = INK; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cos(a) * (R + 9), sin(a) * (R + 9)); ctx.stroke(); ctx.strokeStyle = pal.gold; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = M.c; ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(cos(a) * (R + 10), sin(a) * (R + 10), 4, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.restore(); }
    const shB = [nx - 25, ny + 14], shF = [nx + 23, ny + 15];
    H.B = sleeve(ctx, shB[0], shB[1], p.B, 1, t, p.hB, pal, true);
    // the curtain: pleats from the collar to the floor
    const W0 = 34, W1 = 62 + p.open * 16, n = 10, tx = (q) => nx + q * W0, bx = (q) => q * W1 + sway(0) * 3 - sin(ln) * 18, by = (q) => -6 + abs(sin(q * 5 + t * 1.8)) * 7 + q * q * -6;
    const side = (q) => { ctx.bezierCurveTo(tx(q) + q * 6, ny + 60, bx(q) * 0.8 + sway(-60) * 2, -62, bx(q), by(q)); };
    const gap = p.open * 0.62, L = (q) => (q < 0 ? U.lerp(-gap, -1, -q) : U.lerp(gap, 1, q)); // the pleats bunch up to either side as it opens
    if (gap > 0.02) { // what's inside: a dark house, and a few lamps
      ctx.beginPath(); ctx.moveTo(nx, ny + 8); ctx.lineTo(tx(-0.9), ny + 14); side(-0.9); ctx.quadraticCurveTo(bx(0), by(0) + 6, bx(0.9), by(0.9)); ctx.lineTo(tx(0.9), ny + 14); ctx.closePath(); ctx.fillStyle = pal.inside; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = pal.star; for (let i = 0; i < 16; i++) { const u = rnd(i), v = rnd(i + 31), z = 1.3 + 1.6 * abs(sin(t * 2 + i * 1.7)); ctx.globalAlpha = (o.a === undefined ? 1 : o.a) * (0.45 + 0.55 * abs(sin(t * 1.6 + i))); ctx.beginPath(); ctx.arc(U.lerp(nx, bx(0), v) + (u - 0.5) * 100 * p.open * (0.3 + v), U.lerp(ny + 30, -14, v), z, 0, TAU); ctx.fill(); } ctx.restore();
    }
    for (const d of [-1, 1]) for (let i = 0; i < n / 2; i++) { // outside in
      const q0 = d * (1 - i / (n / 2)), q1 = d * (1 - (i + 1) / (n / 2)), a = i === n / 2 - 1 ? d * gap : L(q1), b = L(q0);
      ctx.beginPath(); ctx.moveTo(tx(a) * 1, ny + 8); ctx.lineTo(tx(b), ny + 8 + abs(q0) * 6); ctx.bezierCurveTo(tx(b) + b * 6, ny + 60, bx(b) * 0.8 + sway(-60) * 2, -62, bx(b), by(b)); ctx.quadraticCurveTo((bx(a) + bx(b)) / 2, max(by(a), by(b)) + 7, bx(a), by(a)); ctx.bezierCurveTo(bx(a) * 0.8 + sway(-60) * 2, -62, tx(a) + a * 6, ny + 60, tx(a), ny + 8); ctx.closePath();
      ctx.fillStyle = i % 2 ? pal.clothD : i === 2 ? pal.clothL : pal.cloth; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      // the gold hem and its fringe
      ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(bx(b), by(b) - 5); ctx.quadraticCurveTo((bx(a) + bx(b)) / 2, max(by(a), by(b)) + 2, bx(a), by(a) - 5); ctx.stroke(); ctx.strokeStyle = pal.gold; ctx.lineWidth = 5.4; ctx.stroke();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(tx(q), ny + 14); side(q); ctx.stroke(); }
    for (const q of [-gap, gap]) if (gap > 0.02) { ctx.strokeStyle = INK; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.moveTo(tx(q), ny + 10); side(q); ctx.stroke(); ctx.strokeStyle = pal.gold; ctx.lineWidth = 2.8; ctx.stroke(); }
    // the cord round its middle, with a tassel
    { const cy = U.lerp(ny, 0, 0.44), cx = U.lerp(nx, bx(0), 0.44) + sway(-80); if (p.open < 0.5) { ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - 41, cy - 7); ctx.quadraticCurveTo(cx, cy + 14, cx + 41, cy - 7); ctx.stroke(); ctx.strokeStyle = pal.gold; ctx.lineWidth = 4; ctx.stroke(); } }
    // the collar: the pelmet of the stage, scalloped, standing up round its neck
    ctx.fillStyle = pal.gold; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(nx - 47, ny + 2); ctx.quadraticCurveTo(nx - 30, ny - 14, nx - 13, ny - 11); ctx.lineTo(nx + 13, ny - 11); ctx.quadraticCurveTo(nx + 30, ny - 14, nx + 46, ny + 3); for (let i = 0; i < 4; i++) { const a = nx + 46 - i * 23.2, b = a - 23.2; ctx.quadraticCurveTo((a + b) / 2, ny + 34 + (i === 1 || i === 2 ? 5 : 0), b, ny + 4); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.cloth; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(nx + 34.4 - i * 23.2, ny + 8, 4, 0, TAU); ctx.fill(); }
    H.F = sleeve(ctx, shF[0], shF[1], p.F, 1, t, p.hF, pal, false);
    // the face: it floats a little clear of the collar
    ctx.save(); ctx.translate(nx + sin(ln) * 30 + 5, ny - 34 + sin(t * 2.4) * 2.5); ctx.rotate(ln * 0.7 + (o.tilt || 0)); if (o.dir < 0 && o.mood === undefined) ctx.scale(-1, 1); mask(ctx, 27, o.mood, { t, glow: '#ffffff' }); ctx.restore();
    ctx.restore();
    const d = o.dir || 1; for (const q of ['F', 'B']) H[q] = { x: x + H[q].x * d * s, y: y + H[q].y * s }; H.head = { x: x + (nx + 5) * d * s, y: y + (ny - 34) * s };
    return H;
  }

  // ---------------- bits that fly ----------------
  /** paper: little squares and strips in the colours of the mood (or all of them) */
  function paper(x, y, n, sp, i, up) {
    for (let k = 0; k < n; k++) { const a = Math.random() * TAU, v = U.rand(0.25, 1) * sp, M = i === undefined || i < 0 ? U.pick(MOODS) : moodOf(i); FX.add({ type: 'petal', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: cos(a) * v, vy: sin(a) * v - (up || 120), ay: 620, drag: 1.8, life: U.rand(0.5, 0.95), size: U.rand(4, 7), rot: a, vr: U.rand(-9, 9), color: Math.random() < 0.25 ? '248,238,217' : M.rgb, add: false }); }
  }
  /** a length of paper streamer through a list of points, k: how much of it is there */
  function streamer(ctx, pts, w, col, dark) {
    if (pts.length < 2) return; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    const run = () => { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke(); };
    ctx.strokeStyle = INK; ctx.lineWidth = w + 3; run(); ctx.strokeStyle = col; ctx.lineWidth = w; run(); if (dark) { ctx.strokeStyle = dark; ctx.lineWidth = w * 0.3; run(); }
  }
  SL.MasqueArt = { PAL, MOODS, BLANK, moodOf, mask, parasol, wheel, other, glove, PO, copyPose, mixTo, paper, streamer };
})();
