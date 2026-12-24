/* =====================================================================
   JUKO — how his things are drawn: SOVEREIGN (a king with a clock for a
   crown), its fists and its cry, the dial it winds on whoever it hits,
   the clock tower, and the moments when the whole arena changes colour.
   Everything takes a palette (pal), so his champion can wear another.
   The moves are in juko.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, INK = SL.INK, TAU = Math.PI * 2, { sin, cos, PI, min, max, abs, hypot, atan2 } = Math;
  const Au = () => SL.Audio;

  const PAL = {
    skin: '#7f97f5', skinD: '#4d5cc6', skinL: '#cddaff', gold: '#f7c63d', goldD: '#a86a12', plate: '#2b2f7d', plateD: '#1a1c52',
    cloth: '#e0408f', clothD: '#8f1c5c', eye: '#ffffff', off: '#3b417f', white: '#fff6dc',
  };
  const rnd = (i) => { const q = sin(i * 91.7 + 5.1) * 43758.5453; return q - Math.floor(q); };

  // ---------------- shapes ----------------
  /** a limb with some muscle on it: r0 at one end, r1 at the other, swelling by b in between (on the side sg, or on both) */
  function meat(ctx, a, c, r0, r1, b, fill, lw, bw) {
    const dx = c.x - a.x, dy = c.y - a.y, L = hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux, an = atan2(uy, ux), B2 = bw === undefined ? b : bw;
    ctx.beginPath();
    ctx.arc(a.x, a.y, r0, an + PI / 2, an + PI * 1.5);
    ctx.quadraticCurveTo(a.x + ux * L * 0.4 - px * (max(r0, r1) + b), a.y + uy * L * 0.4 - py * (max(r0, r1) + b), c.x - px * r1, c.y - py * r1);
    ctx.arc(c.x, c.y, r1, an - PI / 2, an + PI / 2);
    ctx.quadraticCurveTo(a.x + ux * L * 0.4 + px * (max(r0, r1) + B2), a.y + uy * L * 0.4 + py * (max(r0, r1) + B2), a.x + px * r0, a.y + py * r0);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke();
  }
  /** pen hatching across a limb: short strokes on its shadow side */
  function hatch(ctx, a, c, r, n, k0, k1, w) {
    const dx = c.x - a.x, dy = c.y - a.y, L = hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; let px = -uy, py = ux; if (py < 0) { px = -px; py = -py; } // (the underside)
    ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.beginPath();
    for (let i = 0; i < n; i++) { const q = U.lerp(k0, k1, i / max(1, n - 1)), x = a.x + dx * q, y = a.y + dy * q, l = r * (0.55 + 0.3 * rnd(i + n)); ctx.moveTo(x + px * r * 0.92, y + py * r * 0.92); ctx.lineTo(x + px * (r - l) + ux * r * 0.25, y + py * (r - l) + uy * r * 0.25); }
    ctx.stroke();
  }
  /** a hand of a clock, pointing along +x from the origin */
  function hand(ctx, r0, r1, w) { ctx.beginPath(); ctx.moveTo(r0, -w * 0.35); ctx.lineTo(U.lerp(r0, r1, 0.62), -w); ctx.lineTo(r1, 0); ctx.lineTo(U.lerp(r0, r1, 0.62), w); ctx.lineTo(r0, w * 0.35); ctx.closePath(); }
  /** the crown: twelve clock hands in a ring; as many are lit as there are hours on the foe */
  function crown(ctx, x, y, r, rot, hours, pal, lw) {
    pal = pal || PAL; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = 'round'; ctx.strokeStyle = INK;
    for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(-PI / 2 + i * TAU / 12); hand(ctx, r * 0.7, r * (i % 3 ? 1.36 : 1.62), r * (i % 3 ? 0.1 : 0.14)); ctx.lineWidth = lw || r * 0.09; ctx.stroke(); ctx.fillStyle = i < hours ? pal.gold : pal.off; ctx.fill(); ctx.restore(); }
    ctx.lineWidth = r * 0.24 + (lw || r * 0.09); ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, TAU); ctx.stroke(); ctx.lineWidth = r * 0.17; ctx.strokeStyle = pal.gold; ctx.stroke();
    ctx.restore();
  }
  /** a clenched gauntlet, knuckles toward +x * d */
  function fist(ctx, x, y, r, d, rot, pal, blur) {
    pal = pal || PAL; ctx.save(); ctx.translate(x, y); ctx.scale(d, 1); ctx.rotate(rot || 0); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK;
    if (blur) { // the arm behind it is only a smear
      ctx.fillStyle = pal.skin; ctx.globalAlpha *= 0.55; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.72); ctx.lineTo(-r * blur, -r * 0.1); ctx.lineTo(-r * 0.6, r * 0.72); ctx.closePath(); ctx.fill(); ctx.globalAlpha /= 0.55;
      ctx.lineWidth = r * 0.12; ctx.beginPath(); for (const q of [-0.75, 0.1, 0.8]) { ctx.moveTo(-r * 1.1, r * q); ctx.lineTo(-r * blur * (0.8 + 0.2 * abs(q)), r * q * 0.7); } ctx.stroke();
    }
    ctx.lineWidth = r * 0.2;
    ctx.fillStyle = pal.gold; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.78); ctx.lineTo(-r * 1.05, -r * 1.0); ctx.lineTo(-r * 1.05, r * 1.0); ctx.lineTo(-r * 0.5, r * 0.78); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.skin; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.85); ctx.lineTo(r * 0.5, -r * 0.95); ctx.quadraticCurveTo(r * 0.98, -r * 0.8, r * 0.95, 0); ctx.quadraticCurveTo(r * 0.98, r * 0.8, r * 0.4, r * 0.92); ctx.lineTo(-r * 0.6, r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = r * 0.12; ctx.beginPath(); for (const q of [-0.45, 0, 0.45]) { ctx.moveTo(r * 0.92, r * q); ctx.lineTo(r * 0.22, r * q * 0.94); } ctx.stroke();
    ctx.fillStyle = pal.skinL; ctx.beginPath(); ctx.ellipse(r * 0.6, -r * 0.68, r * 0.22, r * 0.12, 0.2, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** a strip of cloth from (x, y) blown back: n points, a wave running down it */
  function cloth(ctx, x, y, d, t, len, w, fill, ph, sag, lw) {
    const N = 7, T0 = [], B0 = []; for (let i = 0; i <= N; i++) { const k = i / N, wv = sin(t * 5 - k * 4.4 + ph) * len * 0.13 * k; T0.push([x - d * len * k, y + sag * k * k + wv]); B0.push([x - d * len * k * 0.94, y + sag * k * k + wv + w * (1 - k * 0.45) + sin(t * 5 - k * 4.4 + ph + 0.7) * w * 0.2 * k]); }
    ctx.beginPath(); ctx.moveTo(T0[0][0], T0[0][1]); for (const p of T0) ctx.lineTo(p[0], p[1]); const e = T0[N], g = B0[N]; ctx.lineTo((e[0] + g[0]) / 2 + d * len * 0.12, (e[1] + g[1]) / 2); for (let i = N; i >= 0; i--) ctx.lineTo(B0[i][0], B0[i][1]); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
    return T0;
  }

  // ---------------- SOVEREIGN ----------------
  /** the whole body, on a stickman's joints. o: { pal, a, t, hours, bare (its crown is away), shout, eye } */
  function body(ctx, J, o) {
    const pal = o.pal || PAL, s = J.s, f = J.facing, t = o.t || 0, lw = 2 * s, sk = o.flash ? '#ffffff' : pal.skin, skD = o.flash ? '#ffffff' : pal.skinD;
    // a body this wide needs two shoulders: the near arm hangs behind the line of the back, the far one in front of it
    const ux = J.neck.x - J.hip.x, uy = J.neck.y - J.hip.y, L = hypot(ux, uy) || 1, tx = ux / L, ty = uy / L; let nx = -ty * f, ny = tx * f; // n: toward its front
    const at = (p, a, b) => ({ x: p.x + nx * a * s + tx * b * s, y: p.y + ny * a * s + ty * b * s });
    const shN = at(J.sh, -8.5, -2), shF = at(J.sh, 9.5, -1), eN = at(J.eF, -5, 0), eF = at(J.eB, 5.5, 0), hN = J.hF, hF = J.hB, hipN = at(J.hip, -3, 0), hipF = at(J.hip, 4, 0);
    ctx.save(); ctx.globalAlpha = o.a === undefined ? 1 : o.a; ctx.lineJoin = ctx.lineCap = 'round';
    const up = J.up, face = (fn) => { ctx.save(); ctx.transform(J.fw.x * s, J.fw.y * s, -up.x * s, -up.y * s, J.head.x, J.head.y); fn(); ctx.restore(); }; // +x forward, +y down
    if (!o.bare) crown(ctx, J.head.x - J.fw.x * 2 * s, J.head.y - J.fw.y * 2 * s, 17.5 * s, sin(t * 0.8) * 0.16 + (o.spin || 0), o.hours || 0, pal, 2 * s);
    // the sash blowing out behind it
    cloth(ctx, J.hip.x - nx * 5 * s, J.hip.y - 5 * s, f, t, 44 * s, 9 * s, pal.clothD, 1.6, 12 * s, lw * 0.9); cloth(ctx, J.hip.x - nx * 3 * s, J.hip.y - 3 * s, f, t, 34 * s, 8 * s, pal.cloth, 0, 20 * s, lw * 0.9);
    const arm = (S0, E, H, far) => {
      meat(ctx, S0, E, 7.6 * s, 5.4 * s, 2.6 * s, far ? skD : sk, lw); hatch(ctx, S0, E, 7 * s, 3, 0.45, 0.8, 1.1 * s);
      // the gauntlet: narrow at the elbow, flared at the wrist
      meat(ctx, E, H, 5 * s, 7.2 * s, 1.4 * s, far ? pal.plateD : pal.plate, lw);
      const q = { x: U.lerp(E.x, H.x, 0.62), y: U.lerp(E.y, H.y, 0.62) }, an = atan2(H.y - E.y, H.x - E.x);
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(an); ctx.fillStyle = pal.gold; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.rect(-1.8 * s, -7.6 * s, 3.6 * s, 15.2 * s); ctx.fill(); ctx.stroke(); ctx.restore();
      if (o.open) { // an open hand, fingers spread
        ctx.save(); ctx.translate(H.x, H.y); ctx.rotate(an); ctx.fillStyle = far ? skD : sk; ctx.lineWidth = lw * 0.9; for (const a of [-0.75, -0.3, 0.12, 0.55]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(9.5 * s, 0, 5.6 * s, 2 * s, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.beginPath(); ctx.arc(2 * s, 0, 5.8 * s, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
      } else fist(ctx, H.x, H.y, 7.4 * s, 1, an, far ? Object.assign({}, pal, { skin: skD }) : pal);
      // the shoulder: a cap of plate with a tick of gold
      ctx.fillStyle = far ? pal.plateD : pal.plate; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(S0.x, S0.y - 1 * s, 9.4 * s, PI * 0.98, PI * 2.02); ctx.quadraticCurveTo(S0.x, S0.y + 3 * s, S0.x - 9.4 * s, S0.y - 0.6 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = pal.gold; ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.arc(S0.x, S0.y - 1 * s, 6.2 * s, PI * 1.15, PI * 1.85); ctx.stroke(); ctx.strokeStyle = INK;
    };
    const leg = (H, K0, F, far) => {
      meat(ctx, H, K0, 9.2 * s, 6.2 * s, 2.4 * s, far ? skD : sk, lw); hatch(ctx, H, K0, 8.4 * s, 4, 0.4, 0.85, 1.1 * s);
      meat(ctx, K0, F, 6 * s, 4.8 * s, 1.8 * s, far ? pal.plateD : pal.plate, lw);
      ctx.fillStyle = pal.gold; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.arc(K0.x, K0.y, 4.4 * s, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(F.x, F.y); const a = atan2(F.y - K0.y, F.x - K0.x) - PI / 2; ctx.rotate(a); ctx.scale(f, 1); ctx.fillStyle = far ? pal.plateD : pal.plate; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-5 * s, -4 * s); ctx.lineTo(4 * s, -4 * s); ctx.lineTo(13 * s, 3 * s); ctx.lineTo(-5.5 * s, 3 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    };
    arm(shF, eF, hF, true); leg(hipF, J.kB, J.fB, true);
    // the trunk: a wedge, wide at the shoulders
    const A = at(J.neck, -12.5, -1), B = at(J.neck, 13.5, -1), C = at(J.hip, 7.6, 3), D = at(J.hip, -7.2, 3), M1 = at(J.hip, 9.4, 19), M0 = at(J.hip, -8.6, 19);
    ctx.beginPath(); ctx.moveTo(A.x, A.y); const T1 = at(J.neck, 1, 5); ctx.quadraticCurveTo(T1.x, T1.y, B.x, B.y); ctx.quadraticCurveTo(M1.x + nx * 4 * s, M1.y + ny * 4 * s, C.x, C.y); ctx.lineTo(D.x, D.y); ctx.quadraticCurveTo(M0.x - nx * 3 * s, M0.y - ny * 3 * s, A.x, A.y); ctx.closePath();
    ctx.fillStyle = sk; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke();
    // chest and stomach, inked
    ctx.lineWidth = 1.3 * s; ctx.beginPath(); const ln = (a0, b0, a1, b1, a2, b2) => { const p = at(J.hip, a0, b0), q = at(J.hip, a1, b1), r = at(J.hip, a2, b2); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(q.x, q.y, r.x, r.y); };
    ln(-10, 22, -4, 17, 2, 21); ln(12, 23, 8, 17, 3, 21); ln(1.5, 14, 1.8, 9, 1.5, 4); ln(-4.5, 13, -1, 11.5, 1, 13); ln(6.5, 13, 4, 11.5, 2, 13); ln(-4, 8.5, -1, 7, 1, 8.5); ln(6, 8.5, 4, 7, 2, 8.5); ctx.stroke();
    hatch(ctx, at(J.hip, -8, 24), at(J.hip, -6, 6), 5 * s, 4, 0.1, 0.9, 1.1 * s);
    // the clock set in its breastbone
    const c = at(J.hip, 2.5, 26), cr = 6.6 * s; ctx.fillStyle = pal.white; ctx.lineWidth = 3.6 * s; ctx.beginPath(); ctx.arc(c.x, c.y, cr, 0, TAU); ctx.stroke(); ctx.strokeStyle = pal.gold; ctx.lineWidth = 2 * s; ctx.fill(); ctx.stroke();
    const ha = -PI / 2 + (o.hours || 0) / 12 * TAU; ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.moveTo(c.x, c.y - cr * 0.7); ctx.lineTo(c.x, c.y); ctx.lineTo(c.x + cos(ha) * cr * 0.6, c.y + sin(ha) * cr * 0.6); ctx.stroke();
    leg(hipN, J.kF, J.fF, false);
    // the belt, and a tabard hanging from it
    const b0 = at(J.hip, -8.6, 1), b1 = at(J.hip, 9, 1), b2 = at(J.hip, 8.4, 5.6), b3 = at(J.hip, -8, 5.6);
    const sw = sin(t * 4) * 2.5 * s; ctx.fillStyle = pal.cloth; ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.moveTo(J.hip.x - f * 1 * s, J.hip.y); ctx.lineTo(J.hip.x + f * 8 * s, J.hip.y); ctx.lineTo(J.hip.x + f * 7 * s + sw, J.hip.y + 24 * s); ctx.lineTo(J.hip.x + f * 2.5 * s + sw, J.hip.y + 19 * s); ctx.lineTo(J.hip.x - f * 2 * s + sw, J.hip.y + 23 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.gold; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y); ctx.lineTo(b3.x, b3.y); ctx.closePath(); ctx.fill(); ctx.stroke();
    // the neck, then the head: a jaw, a visor and two cold lights
    meat(ctx, at(J.neck, 1, -3), at(J.neck, 1, 5), 5.2 * s, 4.6 * s, 0, skD, lw);
    face(() => {
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillStyle = sk; ctx.beginPath(); ctx.moveTo(-8.6, -7); ctx.quadraticCurveTo(0, -14.5, 8.4, -7.5); ctx.lineTo(10.2, 0.5); ctx.lineTo(8.6, 8.6); ctx.lineTo(3.2, 11.6); ctx.lineTo(-3.5, 9); ctx.lineTo(-8.8, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      // cheek, ink shadow under the jaw
      ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-1.5, 4); ctx.lineTo(1.5, 7.6); ctx.moveTo(-3.6, 3.4); ctx.lineTo(-0.8, 7.6); ctx.moveTo(-5.6, 2.6); ctx.lineTo(-3.2, 6.6); ctx.stroke();
      ctx.fillStyle = INK; if (o.shout) { ctx.beginPath(); ctx.moveTo(3.2, 4.4); ctx.lineTo(9.4, 3.8); ctx.lineTo(8.4, 9); ctx.lineTo(4.2, 9.2); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(4.2, 4.6, 4.8, 1.2); } else { ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(4, 6.4); ctx.lineTo(9, 5.6); ctx.stroke(); }
      // the helm: a plate over the skull, a crest, and a slot for the eyes
      ctx.fillStyle = pal.plate; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-10, 2.6); ctx.lineTo(-10.4, -6); ctx.quadraticCurveTo(-1, -17.5, 9.2, -9); ctx.lineTo(11.6, -1.6); ctx.lineTo(3, -2.6); ctx.lineTo(-3, -0.4); ctx.lineTo(-5, 4.4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pal.gold; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(2.4, -13.4); ctx.lineTo(8, -19); ctx.lineTo(9.6, -9.4); ctx.lineTo(12.4, -2.8); ctx.lineTo(6.4, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-1.5, -1.6); ctx.lineTo(10.8, -1.2); ctx.lineTo(10.2, 2.2); ctx.lineTo(1, 1.6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = o.eyeC || pal.eye; ctx.beginPath(); ctx.moveTo(2, -0.6); ctx.lineTo(5.4, 0.5); ctx.lineTo(2.6, 1); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(10.2, -0.4); ctx.lineTo(7, 0.6); ctx.lineTo(9.8, 1.2); ctx.closePath(); ctx.fill();
      const e = o.eye || 0; if (e > 0.05) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.globalAlpha *= min(1, e * 1.5); const r = 8 + 13 * e; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? r * 0.16 : r; ctx.lineTo(6 + cos(a) * q, 0.3 + sin(a) * q * 0.7); } ctx.closePath(); ctx.stroke(); ctx.fill(); }
    });
    arm(shN, eN, hN, false);
    ctx.restore();
  }

  // ---------------- the dial on whoever it has hit ----------------
  function dial(ctx, x, y, r, h, o) {
    o = o || {}; const pal = o.pal || PAL, full = h >= 12, j = full ? sin((o.t || 0) * 50) * 1.2 : 0;
    ctx.save(); ctx.translate(x + j, y); ctx.globalAlpha *= o.a === undefined ? 1 : o.a; const pop = 1 + (o.pop || 0) * 0.35; ctx.scale(pop, pop); ctx.lineJoin = ctx.lineCap = 'round';
    if (full) { ctx.fillStyle = pal.gold; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + (o.t || 0) * 1.4, q = i % 2 ? r * 1.24 : r * 1.72; ctx.lineTo(cos(a) * q, sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = pal.white; ctx.strokeStyle = INK; ctx.lineWidth = r * 0.42; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.fill(); ctx.strokeStyle = pal.gold; ctx.lineWidth = r * 0.24; ctx.stroke();
    const a1 = -PI / 2 + min(12, h) / 12 * TAU; ctx.fillStyle = pal.cloth; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.84, -PI / 2, a1); ctx.closePath(); if (h > 0) ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = max(1, r * 0.07); ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, q = i % 3 ? 0.72 : 0.6; ctx.moveTo(cos(a) * r * q, sin(a) * r * q); ctx.lineTo(cos(a) * r * 0.86, sin(a) * r * 0.86); } ctx.stroke();
    ctx.lineWidth = r * 0.15; ctx.beginPath(); ctx.moveTo(0, -r * 0.62); ctx.lineTo(0, 0); ctx.lineTo(cos(a1) * r * 0.5, sin(a1) * r * 0.5); ctx.stroke();
    ctx.restore();
  }

  // ---------------- the arena changes colour ----------------
  // light things take the first colour, dark things the second: the world, not the fighters
  const SHIFTS = { gold: ['#ffd84a', '#5b1a8f'], rose: ['#ff8fc0', '#1c2f8a'], mint: ['#8ff0c4', '#8f1440'], sky: ['#8ed6ff', '#a02a12'], stopped: ['#b7aaff', '#1b0f55'], dusk: ['#ffb26b', '#0e4a55'] };
  class Shift {
    /** p: { c: a name above, f: whose it is, x, y: what the lines point at, dur, rays, clock } */
    constructor(m, p) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.m = m; this.t = 0; this.k = 0; this.dead = false; this.p = p; this.f = p.f; this.dur = p.dur || 0.7; this.seed = Math.random() * 99; }
    update(dt) { this.t += dt; const on = this.p.until ? this.p.until() : this.t < this.dur; this.k = U.damp(this.k, on ? 1 : 0, on ? 16 : 7, dt); if (!on && this.k < 0.02) this.dead = true; }
    draw(ctx) {
      if (this.k < 0.01) return; const m = this.m, C = SHIFTS[this.p.c] || SHIFTS.gold, p = this.p, W = 3400, cx = m.cam.x, cy = m.cam.y;
      ctx.save(); ctx.globalAlpha = this.k; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = C[0]; ctx.fillRect(cx - W / 2, cy - W / 2, W, W); ctx.globalCompositeOperation = 'lighten'; ctx.fillStyle = C[1]; ctx.fillRect(cx - W / 2, cy - W / 2, W, W); ctx.globalCompositeOperation = 'source-over';
      if (p.clock) p.clock(ctx, this);
      if (p.rays !== false) { // speed lines closing in on the point, out at the edges only
        const x = typeof p.x === 'function' ? p.x() : p.x, y = typeof p.y === 'function' ? p.y() : p.y; ctx.fillStyle = C[1]; ctx.globalAlpha = this.k * 0.8; ctx.beginPath();
        for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + rnd(i + this.seed) * 0.1, r = 330 + rnd(i * 3 + this.seed) * 260, w = 0.008 + rnd(i * 7) * 0.016; ctx.moveTo(x + cos(a) * r, y + sin(a) * r); ctx.lineTo(x + cos(a - w) * 1900, y + sin(a - w) * 1900); ctx.lineTo(x + cos(a + w) * 1900, y + sin(a + w) * 1900); } ctx.fill();
      }
      ctx.restore();
    }
  }
  /** one at a time, and never one straight after another */
  function shift(m, p) {
    const w = m._jkShift; if (w && !w.dead) { if (!p.force) return w; w.dur = 0; w.p.until = null; } if (!p.force && m._jkShiftT && m.t - m._jkShiftT < 2.2) return null;
    m._jkShiftT = m.t; return (m._jkShift = m.addEnt(new Shift(m, p)));
  }
  /** the clock that fills the sky while time is stopped: its hand counts the seconds down */
  function skyClock(ctx, x, y, r, k, a, pal) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; ctx.strokeStyle = pal.white; ctx.fillStyle = pal.white; ctx.lineCap = 'round';
    ctx.save(); ctx.globalAlpha *= 0.3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, -PI / 2, -PI / 2 + k * TAU); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.lineWidth = r * 0.03; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.lineWidth = r * 0.01; ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, TAU); ctx.stroke();
    for (let i = 0; i < 60; i++) { const h = i % 5 === 0; ctx.save(); ctx.rotate(i * TAU / 60); ctx.fillRect(r * (h ? 0.76 : 0.86), -r * (h ? 0.014 : 0.004), r * (h ? 0.15 : 0.05), r * (h ? 0.028 : 0.008)); ctx.restore(); }
    ctx.save(); ctx.rotate(-PI / 2); hand(ctx, 0, r * 0.52, r * 0.05); ctx.fill(); ctx.restore(); ctx.save(); ctx.rotate(-PI / 2 + k * TAU); hand(ctx, -r * 0.08, r * 0.82, r * 0.034); ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.arc(0, 0, r * 0.05, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ---------------- its cry ----------------
  /** lettering that climbs with every punch: REGA REGA REGA */
  class Cry {
    constructor(f, dir, o) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.dir = dir; this.o = o || {}; this.L = []; this.t = 0; this.n = 0; this.live = 0.12; this.dead = false; this.x = 0; this.y = 0; }
    feed(x, y) { this.live = 0.12; this.x = x; this.y = y; }
    say(txt, x, y, sz, big) { this.L.push({ txt, x, y, sz, t: 0, r: big ? -0.08 : -0.16 + rnd(this.n) * 0.14, big }); }
    update(dt) {
      this.t += dt; this.live -= dt;
      if (this.live > 0 && this.t > this.n * 0.075) { // two rows, arching over the fists
        const i = this.n++ % 10, row = i % 2, c = Math.floor(i / 2); this.say('REGA', this.x + (c - 2) * 66 + row * 30, this.y - 98 - row * 44 - sin((c + 0.5) / 5 * PI) * 26, 34 + rnd(this.n) * 10);
      }
      for (let i = this.L.length - 1; i >= 0; i--) { const l = this.L[i]; l.t += dt; if (l.t > (l.big ? 0.75 : 0.42)) this.L.splice(i, 1); }
      if (this.live <= 0 && !this.L.length) this.dead = true;
    }
    draw(ctx) {
      const pal = palOf(this.f); ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      for (const l of this.L) {
        const D = l.big ? 0.75 : 0.42, k = l.t / D, z = (l.t < 0.06 ? U.lerp(1.7, 1, l.t / 0.06) : 1) * (1 + k * 0.08), j = (1 - k) * 2.4;
        ctx.save(); ctx.translate(l.x + U.rand(-j, j), l.y + U.rand(-j, j) - k * 12); ctx.rotate(l.r); ctx.transform(1, 0, -0.22, 1, 0, 0); ctx.scale(z, z * 1.18); ctx.globalAlpha = min(1, (1 - k) * 3.2);
        ctx.font = l.sz + 'px ' + SL.UI.FONT; ctx.strokeStyle = INK; ctx.lineWidth = l.sz * 0.28; ctx.strokeText(l.txt, l.sz * 0.05, l.sz * 0.07); ctx.strokeStyle = pal.cloth; ctx.lineWidth = l.sz * 0.13; ctx.strokeText(l.txt, 0, 0); ctx.fillStyle = l.big ? pal.gold : pal.white; ctx.fillText(l.txt, 0, 0); ctx.restore();
      }
      ctx.restore();
    }
  }

  // ---------------- the clock tower ----------------
  /** standing on (0, 0), about 420 tall */
  function tower(ctx, k, pal) {
    pal = pal || PAL; const st = '#d9cfb4', sd = '#a99c7c', rf = pal.plate, box = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke(); };
    ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    box(-92, -26, 184, 26, sd); box(-78, -44, 156, 18, st); box(-66, -236, 132, 192, st);
    ctx.fillStyle = sd; ctx.fillRect(28, -234, 36, 188);
    ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) if (rnd(i * 5 + j) > 0.35) { const y = -62 - i * 19, x = -58 + j * 40 + (i % 2) * 12; ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.lineTo(x + 20, y - 8); } ctx.stroke();
    ctx.lineWidth = 4; for (const x of [-34, 6]) { ctx.fillStyle = pal.plateD; ctx.beginPath(); ctx.moveTo(x, -70); ctx.lineTo(x, -112); ctx.arc(x + 14, -112, 14, PI, 0); ctx.lineTo(x + 28, -70); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    box(-82, -252, 164, 16, st); box(-74, -352, 148, 100, st); box(-84, -366, 168, 16, sd);
    dial(ctx, 0, -300, 38, 12 * k, { pal });
    ctx.fillStyle = rf; ctx.beginPath(); ctx.moveTo(-88, -366); ctx.quadraticCurveTo(-22, -390, 0, -470); ctx.quadraticCurveTo(22, -390, 88, -366); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = pal.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, -374); ctx.quadraticCurveTo(-12, -396, 0, -452); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -468); ctx.lineTo(0, -496); ctx.stroke(); ctx.fillStyle = pal.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -500, 7, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** ...and what's left of it */
  class Rubble {
    constructor(x, dir) { this.kind = 'fx'; this.layer = 'front'; this.t = 0; this.dead = false; this.P = []; const C = ['#d9cfb4', '#a99c7c', '#d9cfb4', PAL.plate, PAL.gold]; for (let i = 0; i < 34; i++) this.P.push({ x: x + U.rand(-80, 80), y: -U.rand(10, 430), vx: U.rand(-420, 420) + dir * 60, vy: U.rand(-640, 80), r: U.rand(8, 27), a: Math.random() * 6, v: U.rand(-9, 9), c: C[i % 5], n: 4 + (i % 3) }); }
    update(dt) { this.t += dt; for (const p of this.P) { p.vy += 2300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.v * dt; if (p.y > -p.r * 0.6) { p.y = -p.r * 0.6; p.vy *= -0.32; p.vx *= 0.6; p.v *= 0.5; } } if (this.t > 1.9) this.dead = true; }
    draw(ctx) { ctx.save(); ctx.globalAlpha = min(1, (1.9 - this.t) * 3); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; for (const p of this.P) { ctx.fillStyle = p.c; ctx.beginPath(); for (let i = 0; i < p.n; i++) { const a = p.a + i / p.n * TAU, q = p.r * (0.75 + 0.3 * rnd(i + p.r)); ctx.lineTo(p.x + cos(a) * q, p.y + sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); }
  }

  // ---------------- the card: what the spirit is ----------------
  const GRADES = [['FORCE', 'A', 1], ['HASTE', 'A', 1], ['REACH', 'D', 0.42], ['PATIENCE', 'E', 0.26], ['AIM', 'B', 0.8], ['WILL', '∞', 1.14]];
  /** centred on (0, 0), about 420 x 210. k 0..1: how far it has opened; fig(ctx) draws the spirit in it */
  function card(ctx, k, pal, fig) {
    pal = pal || PAL; const e = U.ease.out(min(1, k * 1.4)), F = SL.UI.FONT, F2 = SL.UI.FONT2; ctx.save(); ctx.rotate(-0.045); ctx.scale(e, 1); ctx.lineJoin = 'round';
    const slab = (g, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-200 - g, -96 - g); ctx.lineTo(220 + g, -96 - g); ctx.lineTo(200 + g, 100 + g); ctx.lineTo(-220 - g, 100 + g); ctx.closePath(); ctx.fill(); };
    slab(9, INK); slab(5, pal.gold); slab(0, pal.plateD); ctx.save(); ctx.clip();
    ctx.fillStyle = pal.cloth; ctx.beginPath(); ctx.moveTo(-240, -100); ctx.lineTo(-40, -100); ctx.lineTo(-104, 104); ctx.lineTo(-240, 104); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = pal.clothD; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; ctx.moveTo(-142 + cos(a) * 60, 0 + sin(a) * 60); ctx.lineTo(-142 + cos(a) * 190, sin(a) * 190); } ctx.stroke();
    if (fig) fig(ctx); ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = pal.gold; ctx.font = '700 12px ' + F2; ctx.fillText('SPIRIT', -44, -70); ctx.fillStyle = '#ffffff'; ctx.font = '36px ' + F; ctx.fillText('SOVEREIGN', -48, -36);
    // the grades: six slices of a clock face
    const cx = 128, cy = 34, R = 44, g = min(1, max(0, k * 1.6 - 0.5)); ctx.strokeStyle = pal.off; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, R * 0.5, 0, TAU); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    GRADES.forEach((G, i) => { const a = -PI / 2 + i * TAU / 6; ctx.fillStyle = i % 2 ? pal.skin : pal.gold; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R * G[2] * U.ease.out(g), a - 0.46, a + 0.46); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = '700 9px ' + F2; });
    ctx.textAlign = 'left'; ctx.font = '700 12px ' + F2; GRADES.forEach((G, i) => { ctx.fillStyle = '#cdd3ff'; ctx.fillText(G[0], -52 - i * 2.2, -14 + i * 19); ctx.fillStyle = pal.gold; ctx.font = '18px ' + F; ctx.fillText(G[1], 36 - i * 2.2, -14 + i * 19); ctx.font = '700 12px ' + F2; });
    ctx.restore();
  }

  // ---------------- the last page ----------------
  /** the picture stops, yellows, and is a page in a book: an inked border, and a clock hand that points you out of it */
  class Page {
    constructor(f, txt) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.f = f; this.txt = txt; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; }
    draw(ctx, m) {
      const k = min(1, this.t / 0.16), e = U.ease.out(min(1, this.t / 0.3)), pal = palOf(this.f); ctx.save(); m.cam.screen(ctx);
      ctx.globalAlpha = k; ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#b98a4e'; ctx.fillRect(0, 0, 1280, 720); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#f3dcae'; ctx.fillRect(0, 0, 1280, 720); ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#f6ead0'; ctx.beginPath(); ctx.rect(-20, -20, 1320, 760); ctx.moveTo(26, 102); ctx.lineTo(34, 612); ctx.lineTo(1252, 618); ctx.lineTo(1246, 96); ctx.closePath(); ctx.fill('evenodd'); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(26, 102); ctx.lineTo(34, 612); ctx.lineTo(1252, 618); ctx.lineTo(1246, 96); ctx.closePath(); ctx.stroke();
      ctx.translate(U.lerp(1900, 985, e), 556); ctx.rotate(-0.05); ctx.lineJoin = 'round'; ctx.save(); ctx.scale(-1, 1); hand(ctx, -330, 300, 44); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = pal.gold; ctx.fill(); ctx.restore();
      ctx.font = '40px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(this.txt, 20, 3); ctx.restore();
    }
  }

  // ---------------- what JUKO wears ----------------
  /** the half cape, hung from one shoulder */
  function cape(ctx, pup, J, a, pal) {
    const s = J.s, f = J.facing, t = pup.t || 0, x = J.neck.x + f * 1.5 * s, y = J.neck.y + 1.5 * s; ctx.save(); ctx.globalAlpha = a;
    const N = 6, len = 50 * s, L = [], R = []; for (let i = 0; i <= N; i++) { const k = i / N, w = sin(t * 3.4 - k * 3.6) * 5 * s * k; L.push([x - f * (5 + k * 27) * s - w * f, y + len * k * (1 - 0.1 * k)]); R.push([x - f * (0 + k * 4) * s - w * 0.7 * f, y + (len * 0.86) * k]); }
    const path = () => { ctx.beginPath(); ctx.moveTo(x + f * 3 * s, y - 2 * s); for (const p of L) ctx.lineTo(p[0], p[1]); const A = L[N], B = R[N]; ctx.lineTo(U.lerp(A[0], B[0], 0.33), U.lerp(A[1], B[1], 0.33) - 5 * s); ctx.lineTo(U.lerp(A[0], B[0], 0.62), U.lerp(A[1], B[1], 0.62) + 4 * s); for (let i = N; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath(); };
    path(); ctx.fillStyle = pal.cloth; ctx.fill(); ctx.save(); ctx.clip(); // gold ticks along the edge, like a dial's
    ctx.strokeStyle = pal.gold; ctx.lineWidth = 2.2 * s; ctx.beginPath(); for (let i = 1; i < 10; i++) { const q = i / 10 * N, j = min(N - 1, Math.floor(q)), u = q - j, px = U.lerp(L[j][0], L[j + 1][0], u), py = U.lerp(L[j][1], L[j + 1][1], u); ctx.moveTo(px, py); ctx.lineTo(px + f * (i % 3 ? 5 : 9) * s, py - 1 * s); } ctx.stroke();
    ctx.fillStyle = pal.clothD; ctx.globalAlpha = a * 0.55; ctx.beginPath(); ctx.moveTo(R[0][0], R[0][1]); for (const p of R) ctx.lineTo(p[0], p[1]); ctx.lineTo(R[N][0] - f * 9 * s, R[N][1]); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.lineJoin = 'round'; path(); ctx.stroke(); ctx.restore();
  }
  /** hair swept up into five points like the hands of a clock, a gold circlet, an earring; a clasp on the shoulder and a belt */
  function wear(ctx, pup, J, a, pal) {
    const s = J.s, f = J.facing, t = pup.t || 0; ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK;
    // belt
    ctx.save(); ctx.translate(J.hip.x, J.hip.y - 4 * s); ctx.rotate(atan2(J.neck.x - J.hip.x, -(J.neck.y - J.hip.y))); ctx.fillStyle = pal.gold; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.rect(-5 * s, -2.4 * s, 10 * s, 4.8 * s); ctx.fill(); ctx.stroke(); ctx.fillStyle = pal.cloth; ctx.beginPath(); ctx.arc(f * 1.4 * s, 0, 3.2 * s, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    // shoulder clasp over the top of the cape
    ctx.fillStyle = pal.cloth; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(J.neck.x - f * 9 * s, J.neck.y + 7 * s); ctx.quadraticCurveTo(J.neck.x - f * 7 * s, J.neck.y - 3 * s, J.neck.x + f * 5 * s, J.neck.y - 0.5 * s); ctx.lineTo(J.neck.x + f * 6 * s, J.neck.y + 6 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.gold; ctx.beginPath(); ctx.arc(J.neck.x + f * 4 * s, J.neck.y + 3.4 * s, 3.1 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.transform(J.fw.x * s, J.fw.y * s, -J.up.x * s, -J.up.y * s, J.head.x, J.head.y); const w = sin(t * 3) * 0.7;
    ctx.fillStyle = pal.hair || '#141a3d'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(10.4, -4.2); ctx.lineTo(16, -14); ctx.lineTo(7.6, -12.6); ctx.lineTo(6.4 + w, -24); ctx.lineTo(-0.6, -14.4); ctx.lineTo(-8.6 + w, -25.5); ctx.lineTo(-8.8, -13); ctx.lineTo(-21 + w, -17.5); ctx.lineTo(-13, -6); ctx.lineTo(-20.5 + w, -2.4); ctx.lineTo(-10.6, 2.4); ctx.quadraticCurveTo(-8, -4.5, 0, -5.4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = pal.skin; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.stroke(); ctx.fill();
    ctx.strokeStyle = pal.gold; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(3.2, -9); ctx.lineTo(5.2 + w, -18.5); ctx.moveTo(-4.5, -9.6); ctx.lineTo(-7.4 + w, -19.5); ctx.moveTo(-10, -7.4); ctx.lineTo(-16.5 + w, -14); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(-10.4, 0.2); ctx.quadraticCurveTo(0, -5.6, 10.6, -3); ctx.stroke(); ctx.strokeStyle = pal.gold; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(4.2, 0); ctx.lineTo(9.8, -0.9); ctx.lineTo(9, 1.7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = pal.gold; ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(-3.4, 6.4 + sin(t * 4) * 0.4, 2.7, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore(); ctx.restore();
  }

  const palOf = (f) => (f && f.def && f.def.jkPal) || PAL;
  SL.JukoArt = { PAL, palOf, body, crown, hand, fist, dial, shift, Shift, skyClock, Cry, tower, Rubble, Page, card, cape, wear, cloth };
})();
