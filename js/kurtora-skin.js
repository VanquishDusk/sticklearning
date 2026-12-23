/* Stick Legends — KURTORA's champion skin, MADE WHOLE: how she'd have turned out if anybody had finished her.
   White porcelain that's been broken and mended with gold, a veil, a rose window turning behind her head where the crown was, and a cloak
   that's a stained-glass window all the way down. Her magic goes with it (KC: every colour kurtora.js draws in): eyes of leaded glass,
   beams of daylight, and behind the sky there's a morning. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, KZ = SL.Kurtora, INK = SL.INK || '#1c1b1f', TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos; if (!KZ || !SL.Skins) return;
  const D = (SL.Skins.designs = SL.Skins.designs || {}), Q = KZ.kit, C = KZ.C, CN = KZ.CN;
  const GOLD = '#e2a52c', GOLDD = '#8a5a10', PORC = '#fbf5e9', PORCD = '#d9cbb2', LEAD = '#4a3110', GLASS = ['#1fae95', '#f0657f', '#f7b733', '#3f8fe0', '#8ed6c4', '#ffd98a'];

  const KC = {
    ink: '#3a260c', black: PORC, main: '#d8921c', rim: '#f0b83a', l: '#fff1c4', deep: '#0f6f63', pink: '#f0657f', cyan: '#22b89c', red: '#3f8fe0', rgb: '240,176,48', lrgb: '255,241,196', prgb: '240,101,127', crgb: '34,184,156',
    inkA: 'rgba(74,49,16,0.8)', b0: '#fffbe8', b2: '#ffd05a', core: '#ffffff', puff: '#fffaf0', puff2: '#ffe2a0', seat: '#efe3c8', hot: [255, 214, 120], ray2: '#ffd05a', body: '#0f6f63',
    void: '#ffd9a0', neb: ['255,244,214', '240,140,120', '120,200,210', '255,200,90'], star: ['#ffffff', '#ffe9b0', '#ffffff', '#fff6d8'], lid: '#6d4210', glare: ['255,246,210', '255,196,80', '190,110,20'], iris: ['#4a3110', '#f7b733', '#1fae95', '#fff1c4', '#f0657f', '#ffd98a'], pupil: '#fffdf4',
  };
  const lit = KZ.worn; // (whatever's drawn from kurtora.js inside this comes out in her colours)

  /** gold run into a crack from a to b */
  function mend(ctx, a, b, seed, w, s) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, r = U.rng(seed), S = [], B = []; let u = 0, o = (r() - 0.5) * 3; while (u < 1) { S.push([u, o]); if (r() < 0.45 && u > 0.1) B.push([u, o, (o > 0 ? -1 : 1) * (2.4 + r() * 1.4), u + (r() - 0.3) * 5 * s / L]); u += (3.2 + r() * 6.5) * s / L; o = U.clamp(o + (r() - 0.5) * 6.4, -2.5, 2.5); } S.push([1, o]);
    const at = (q) => [a.x + dx * q[0] - uy * q[1] * s, a.y + dy * q[0] + ux * q[1] * s]; for (const [z, c] of [[w + 0.8, GOLDD], [w, '#ffc94a']]) { ctx.strokeStyle = c; ctx.lineWidth = z * s; ctx.beginPath(); S.forEach((q, i) => (i ? ctx.lineTo(...at(q)) : ctx.moveTo(...at(q)))); for (const q of B) { ctx.moveTo(...at(q)); ctx.lineTo(...at([q[3], q[2]])); } ctx.stroke(); }
  }
  const mixP = (a, b, u) => ({ x: U.lerp(a.x, b.x, u), y: U.lerp(a.y, b.y, u) });
  function band(ctx, a, b, u, len, w, s) { const p = mixP(a, b, u), q = mixP(a, b, Math.min(1, u + len)); ctx.lineCap = 'butt'; ctx.strokeStyle = INK; ctx.lineWidth = (w + 2.4) * s; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = w * s; ctx.stroke(); ctx.lineCap = 'round'; }

  /** the cloak: four windows side by side, each one pointed at the bottom, leaded in gold */
  function glass(ctx, pup, J, alpha) {
    const s = J.s, [A, B] = KZ.cloth(pup, J), t = pup.t, L = CN - 1, fl = pup.fx.flare || 0, N = 4, mid = (i, k) => { const i0 = Math.min(L - 1, Math.floor(i)), u = i - i0, a = mixP(A[i0], A[i0 + 1], u), b = mixP(B[i0], B[i0 + 1], u); return { x: U.lerp(a.x, b.x, k), y: U.lerp(a.y, b.y, k) }; };
    ctx.globalAlpha = alpha; ctx.lineJoin = ctx.lineCap = 'round'; const dn = (k) => { const a = mid(L - 1, k), b = mid(L, k), d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: (b.x - a.x) / d, y: (b.y - a.y) / d }; };
    for (let c = N - 1; c >= 0; c--) {
      const g = 0.01 + 0.05 * Math.min(1, fl), k0 = c / N + g, k1 = (c + 1) / N - g, km = (k0 + k1) / 2, v = dn(km), tip = mid(L, km), T = { x: tip.x + v.x * 15 * s, y: tip.y + v.y * 15 * s - (pup.grounded ? Math.max(0, tip.y + v.y * 15 * s - pup.y) : 0) };
      const out = () => { ctx.beginPath(); for (let i = 0; i <= L; i++) { const p = mid(i, k0); ctx.lineTo(p.x, p.y); } ctx.lineTo(T.x, T.y); for (let i = L; i >= 0; i--) { const p = mid(i, k1); ctx.lineTo(p.x, p.y); } ctx.closePath(); };
      out(); ctx.strokeStyle = INK; ctx.lineWidth = 5.4 * s; ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = 3 * s; ctx.stroke(); ctx.fillStyle = PORC; ctx.fill(); ctx.save(); ctx.clip();
      // the panes, paler at the top, and daylight walking down through them
      for (let i = 1; i <= L; i++) for (let j = 0; j < 2; j++) { const a = mid(i - (j ? 0 : 0.35), j ? km : k0), b = mid(i, j ? k1 : km), e = mid(Math.min(L, i + 1), j ? k1 : km), d = mid(Math.min(L, i + (j ? 1 : 0.65)), j ? km : k0), gl = Math.pow(Math.max(0, sin(t * 1.5 - i * 0.7 + c * 0.9)), 6); ctx.fillStyle = GLASS[(i * 2 + j * 3 + c * 5) % 6]; ctx.globalAlpha = alpha * U.clamp(0.25 + i * 0.17, 0, 1); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); if (i < L) { ctx.lineTo(e.x, e.y); ctx.lineTo(d.x, d.y); } else { ctx.lineTo(j ? b.x : T.x, j ? b.y : T.y); ctx.lineTo(T.x, T.y); } ctx.closePath(); ctx.fill(); if (gl > 0.03) { ctx.globalAlpha = alpha * gl * 0.6; ctx.fillStyle = '#ffffff'; ctx.fill(); } ctx.globalAlpha = alpha; ctx.strokeStyle = LEAD; ctx.lineWidth = 1.25 * s; ctx.stroke(); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  /** the rose window: turns behind her head, and opens out when she means it */
  function rose(ctx, pup, J, alpha) {
    const s = J.s, t = pup.t, ck = pup.fx.crown === undefined ? 1 : pup.fx.crown; if (ck <= 0.02) return; const u = J.up, fl = Math.min(1, pup.fx.flare || 0), R = (19.5 + 6 * fl) * s * U.ease.outBack(U.clamp(ck, 0, 1)), x = J.head.x + u.x * 2 * s - J.fw.x * 2 * s, y = J.head.y + u.y * 2 * s - J.fw.y * 2 * s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.35 * (J.facing || 1)); ctx.globalAlpha = alpha * ck; ctx.lineJoin = 'round';
    // rays
    for (const [w, c] of [[4.4 * s, INK], [0, GOLD]]) { ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = i % 3 ? 1.3 : 1.72 + 0.07 * sin(t * 3 + i), h = i % 3 ? 0.1 : 0.13; ctx.moveTo(cos(a - h) * R, sin(a - h) * R); ctx.lineTo(cos(a) * R * q, sin(a) * R * q); ctx.lineTo(cos(a + h) * R, sin(a + h) * R); ctx.closePath(); } ctx.moveTo(R * 1.05, 0); ctx.arc(0, 0, R * 1.05, 0, TAU); if (w) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); } else { ctx.fillStyle = c; ctx.fill(); } }
    ctx.beginPath(); ctx.arc(0, 0, R * 0.98, 0, TAU); ctx.fillStyle = LEAD; ctx.fill();
    for (let i = 0; i < 12; i++) { const a0 = i / 12 * TAU + 0.05, a1 = (i + 1) / 12 * TAU - 0.05; ctx.beginPath(); ctx.arc(0, 0, R * 0.9, a0, a1); ctx.arc(0, 0, R * 0.56, a1, a0, true); ctx.closePath(); ctx.fillStyle = GLASS[i % 6]; ctx.fill(); if (sin(t * 1.8 - i * 0.52) > 0.9) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill(); } } ctx.beginPath(); ctx.arc(0, 0, R * 0.5, 0, TAU); ctx.fillStyle = '#fff1c4'; ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
  }
  /** thin enough to see the window through */
  function veil(ctx, pup, J, alpha) {
    const s = J.s, f = J.facing || 1, t = pup.t, u = J.up, w = J.fw, [, B] = KZ.cloth(pup, J), at = (a, b) => ({ x: J.head.x + w.x * a * s + u.x * b * s, y: J.head.y + w.y * a * s + u.y * b * s }), a = at(4, 11.5), b = at(-9, 9), c = at(-13, -3), e = B[3], g = B[2]; ctx.globalAlpha = alpha * 0.86; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(b.x, b.y, c.x, c.y); ctx.quadraticCurveTo(c.x - f * 6 * s, U.lerp(c.y, e.y, 0.5), e.x - f * (4 + 2 * sin(t * 2.2)) * s, e.y); ctx.lineTo(g.x + f * 9 * s, g.y + 4 * s); ctx.quadraticCurveTo(J.neck.x - f * 3 * s, J.neck.y, at(-1, 2).x, at(-1, 2).y); ctx.closePath(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.stroke(); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2 * s; ctx.stroke(); ctx.strokeStyle = 'rgba(217,190,140,0.8)'; ctx.lineWidth = 1.1 * s; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.quadraticCurveTo(c.x + f * 3 * s, U.lerp(c.y, e.y, 0.5), U.lerp(e.x, g.x, 0.4), U.lerp(e.y, g.y, 0.4)); ctx.stroke(); ctx.globalAlpha = 1;
  }
  function saint(ctx, pup, J, alpha) {
    const s = J.s, u = J.up, w = J.fw, t = pup.t, f = J.facing || 1; ctx.globalAlpha = alpha; ctx.lineJoin = ctx.lineCap = 'round';
    mend(ctx, mixP(J.neck, J.hip, 0.42), mixP(J.neck, J.hip, 1), 5, 1.5, s);
    // the collar: two gold wings folded over her shoulders, and one green stone
    let bx = J.hip.x - J.neck.x, by = J.hip.y - J.neck.y; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl; const nx = -by * -f, ny = bx * -f, at = (a, b) => [J.neck.x + nx * a * s + bx * b * s, J.neck.y + ny * a * s + by * b * s];
    for (const [P2, c] of [[[[5, -3], [11, 4], [13, 13], [7, 10], [4, 16], [0, 9], [-1, -2]], PORC], [[[-6, -3], [-13, 3], [-17, 13], [-10, 11], [-8, 18], [-2, 10], [2, -2]], PORC]]) { ctx.beginPath(); for (const p of P2) ctx.lineTo(...at(p[0], p[1])); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 4.2 * s; ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2 * s; ctx.stroke(); ctx.fillStyle = c; ctx.fill(); }
    const [cx, cy] = at(1.5, 4); ctx.save(); ctx.translate(cx, cy); ctx.rotate(PI / 4); for (const [z, c] of [[5, INK], [3.9, GOLD], [2.6, '#1fae95']]) { ctx.fillStyle = c; ctx.fillRect(-z * s, -z * s, z * 2 * s, z * 2 * s); } ctx.fillStyle = '#d8fff4'; ctx.fillRect(-1.8 * s, -1.8 * s, 1.5 * s, 1.5 * s); ctx.restore();
    // her face: the crescent in gold leaf, one crack down through it, and a circlet
    const hot = pup.flash > 0, bk = (t * 0.31 + 0.2) % 1 < 0.025 ? 0.15 : 1, eg = pup.fx.rage || 0; ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.transform(w.x, w.y, u.x, u.y, 0, 0);
    if (!hot) { for (const [q, c] of [[2.4, GOLDD], [1.4, '#ffc94a']]) { ctx.strokeStyle = c; ctx.lineWidth = q * s; ctx.beginPath(); ctx.moveTo(-1 * s, 10 * s); ctx.lineTo(-3.2 * s, 6 * s); ctx.lineTo(-1.4 * s, 2.6 * s); ctx.lineTo(-4.4 * s, -1.5 * s); ctx.lineTo(-3 * s, -6 * s); ctx.moveTo(-1.4 * s, 2.6 * s); ctx.lineTo(-7 * s, 3.8 * s); ctx.stroke(); } }
    ctx.save(); ctx.translate(3.8 * s, 0); ctx.rotate(-0.24 - eg * 0.2); ctx.scale(1, bk); for (const [g, c] of [[1.5, GOLD], [0, eg > 0.4 ? '#c8274a' : '#0d5f56']]) { ctx.fillStyle = c; const R = (4.6 + g) * s; ctx.beginPath(); ctx.arc(0, 0, R, -1.9, 1.9); ctx.arc(-R * 0.42, 0, R * 0.86, 1.35, -1.35, true); ctx.closePath(); ctx.fill(); } ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(-9 * s, 6 * s); ctx.quadraticCurveTo(0, 9.5 * s, 9 * s, 6 * s); ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2 * s; ctx.stroke(); ctx.fillStyle = '#f0657f'; ctx.strokeStyle = INK; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.arc(4 * s, 8 * s, 2 * s, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
  }
  const byDef = () => KC;
  const decor = {
    back: lit(byDef, (ctx, pup, J, a) => { KZ.throne(ctx, pup, J, a); if (pup.fx.halo > 0.01) Q.circle(ctx, (J.neck.x + J.hip.x) / 2, (J.neck.y + J.hip.y) / 2 - 10 * J.s, (62 + 34 * pup.fx.halo) * J.s, pup.t, pup.fx.halo, { a }); KZ.watchers(ctx, pup, J, a); glass(ctx, pup, J, a); rose(ctx, pup, J, a); veil(ctx, pup, J, a); band(ctx, J.eB, J.hB, 0.62, 0.22, 7, J.s); }),
    hair: saint,
    front: lit(byDef, (ctx, pup, J, a) => { const s = J.s; ctx.globalAlpha = a; ctx.lineCap = ctx.lineJoin = 'round'; mend(ctx, mixP(J.hip, J.kF, 0.35), J.kF, 11, 1.4, s); mend(ctx, J.eF, mixP(J.eF, J.neck, 0.7), 23, 1.4, s); band(ctx, J.eF, J.hF, 0.62, 0.22, 7, s); band(ctx, J.kF, J.fF, 0.72, 0.16, 7, s); band(ctx, J.kB, J.fB, 0.72, 0.16, 7, s); ctx.globalAlpha = 1; KZ.hands(ctx, pup, J, a); }),
  };

  // what one of her blows looks like now
  const V = SL.Elements.violet; SL.Elements.daylight = { rgb: KC.rgb, card: V.card, sfx: V.sfx }; for (const k of ['hit', 'jump', 'mote']) SL.Elements.daylight[k] = lit(byDef, V[k]);

  D.kurtora = (def) => ({
    skinName: 'MADE WHOLE', KC, decor, element: 'daylight', elementRGB: KC.rgb, trailRGB: KC.rgb, ghostColor: '#f0b83a', ghostA: 0.45, fxFilter: null,
    style: Object.assign({}, def.style, { color: PORC, colorBack: PORCD, glowRGB: KC.rgb, rim: '#b9801c', rimW: 1.3 }),
    colors: { main: '#c98a1a', light: '#fff1c4', dark: '#5a3a0c' },
  });
})();
