/* Stick Legends — THE UNSEALED COURT: where KURTORA waits at the end of THE RIFT. Boss fight only.
   It starts out as the same plain line everybody else fights on. Then she tears that away, and this is what was behind it: a palace that's
   been falling down for a very long time, under a hole in the sky, with something in the hole that's waking up.
     st.rev    0..1  how much of the plain old arena she's torn off (from the point st.rx, st.ry)
     st.crack  0..1  the cracks that run ahead of it
     st.openT  0..1  how wide the rift is, st.eyeT how awake the thing in it is (the boss director turns them up as she loses)
     st.seal   0..1  sewn shut again (the end of her) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, TAU = Math.PI * 2, PI = Math.PI, INK = SL.INK || '#1c1b1f', W = 2800, CX = W / 2; if (!SL.Kurtora) return;
  const { C, kit: Q } = SL.Kurtora, ly = SL.Camera.ly, sin = Math.sin, cos = Math.cos;
  const make = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; fn(x); return c; };
  const grad = (ctx, y0, y1, S) => { const g = ctx.createLinearGradient(0, y0, 0, y1); for (const s of S) g.addColorStop(s[0], s[1]); return g; };
  const glow = (ctx, x, y, r, rgb, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  const seen = (cam, p, x, w) => Math.abs(x - cam.x * p) < 660 / (1 + (cam.Z - 1) * p) + w;
  const poly = (ctx, p) => { ctx.beginPath(); for (let i = 0; i < p.length; i += 2) (i ? ctx.lineTo(p[i], p[i + 1]) : ctx.moveTo(p[i], p[i + 1])); ctx.closePath(); };
  const moon = (x, R) => { x.beginPath(); x.arc(0, 0, R, 0.7, TAU - 0.7); x.arc(R * 0.5, 0, R * 0.74, TAU - 1.15, 1.15, true); x.closePath(); };
  const RP = 0.07, RIFT = { x: 0, y: 176, w: 1240, h: 400, rot: -0.1 };

  // ---------------- the pieces, drawn once ----------------
  /** banks of cloud with cyan on one side of them and magenta on the other */
  function clouds(sd, w, h, body, under) {
    return make(w, h, (x) => { const r = U.rng(sd), B = []; for (let i = 0; i < 46; i++) { const u = (i + r()) / 46; B.push([u * w, h * (0.62 - 0.3 * Math.abs(sin(u * 9 + sd))) + r() * 26, 26 + r() * 48]); }
      for (const [dx, dy, g, c] of [[-6, -1, 3, C.cyan], [6, -1, 3, C.pink], [0, 0, 0, body]]) { x.fillStyle = c; for (const b of B) { x.beginPath(); x.arc(b[0] + dx, b[1] + dy, b[2] + g, 0, TAU); x.fill(); } } x.fillStyle = body; x.fillRect(0, h * 0.66, w, h); x.fillStyle = under; x.globalAlpha = 0.55; for (const b of B) { x.beginPath(); x.arc(b[0] + 8, b[1] + 15, b[2] * 0.72, 0, TAU); x.fill(); } x.globalAlpha = 1;
      x.globalCompositeOperation = 'destination-out'; x.fillStyle = grad(x, h * 0.62, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); x.fillRect(0, h * 0.6, w, h); });
  }
  /** what's left of the palace: arches, columns, steps up to a chair nobody's in */
  function palace() {
    const w = 2100, h = 620; return make(w, h, (x) => {
      const r = U.rng(63), y0 = h - 10, F = '#5a2fae', L = '#a57df0', D = '#3a1a80';
      const block = (p) => { poly(x, p); x.fillStyle = F; x.fill(); x.strokeStyle = D; x.lineWidth = 3; x.stroke(); };
      const col = (cx, H, b) => { const T = y0 - H; block([cx - 26, y0, cx - 26, y0 - 22, cx + 26, y0 - 22, cx + 26, y0]); if (b) { const n = []; for (let i = 0; i <= 5; i++) n.push(cx - 17 + i * 6.8, T + (i % 2 ? 26 : 0) + r() * 14); block([cx + 17, y0 - 22].concat([cx - 17, y0 - 22], n)); } else { block([cx - 17, y0 - 22, cx - 15, T + 24, cx + 15, T + 24, cx + 17, y0 - 22]); block([cx - 28, T + 24, cx - 20, T, cx + 20, T, cx + 28, T + 24]); } x.fillStyle = L; x.globalAlpha = 0.75; x.fillRect(cx - 14, T + 34, 5, H - 62); x.globalAlpha = 0.35; x.fillRect(cx - 2, T + 38, 3, H - 66); x.fillRect(cx + 7, T + 38, 2, H - 66); x.globalAlpha = 1; };
      const arch = (a, b, H, brk) => { const m = (a + b) / 2, R = (b - a) / 2, T = y0 - H; x.beginPath(); x.moveTo(a - 17, T + 2); if (brk) { x.quadraticCurveTo(a - 6, T - R * 0.8, m - 26, T - R * 1.12); x.lineTo(m - 12, T - R * 0.9); x.lineTo(m - 22, T - R * 0.8); x.quadraticCurveTo(a + 20, T - R * 0.5, a + 17, T + 2); } else { x.quadraticCurveTo(a, T - R * 0.95, m, T - R * 1.3); x.quadraticCurveTo(b, T - R * 0.95, b + 17, T + 2); x.lineTo(b - 17, T + 2); x.quadraticCurveTo(b - 22, T - R * 0.6, m, T - R * 0.92); x.quadraticCurveTo(a + 22, T - R * 0.6, a + 17, T + 2); } x.closePath(); x.fillStyle = F; x.fill(); x.strokeStyle = D; x.lineWidth = 3; x.stroke(); x.strokeStyle = L; x.globalAlpha = 0.6; x.lineWidth = 3; x.beginPath(); x.moveTo(a - 10, T); x.quadraticCurveTo(a + 4, T - R * 0.84, m - (brk ? 30 : 4), T - R * (brk ? 1.04 : 1.22)); x.stroke(); x.globalAlpha = 1; };
      const banner = (cx, T, H) => { x.save(); x.translate(cx, T); poly(x, [-30, 0, 30, 0, 27, H * 0.8, 14, H * 0.93, 5, H * 0.78, -6, H, -18, H * 0.84, -28, H * 0.9]); x.fillStyle = '#2b0f66'; x.fill(); x.strokeStyle = C.pink; x.lineWidth = 2.5; x.stroke(); x.translate(0, H * 0.36); x.rotate(-PI / 2); x.fillStyle = C.l; moon(x, 16); x.fill(); x.restore(); };
      const X = [70, 250, 430, 610, 800, 1300, 1490, 1670, 1850, 2030], HT = [250, 250, 330, 330, 390, 390, 330, 330, 250, 250], BR = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0]; for (let i = 0; i < 10; i++) { if (i !== 4 && i < 9 && HT[i] === HT[i + 1] && !BR[i] && !BR[i + 1]) arch(X[i], X[i + 1], HT[i], i === 8); }
      arch(610, 800, 330, true); X.forEach((q, i) => col(q, BR[i] ? HT[i] * 0.62 : HT[i], BR[i])); banner(520, y0 - 300, 170); banner(1395, y0 - 330, 176); banner(340, y0 - 236, 120);
      // the steps, and the chair at the top of them, in front of a round window with half its spokes
      for (let i = 0; i < 6; i++) block([890 + i * 20, y0 - i * 17, 1210 - i * 20, y0 - i * 17, 1210 - i * 20, y0 - 17 - i * 17, 890 + i * 20, y0 - 17 - i * 17]); const ty = y0 - 102; x.save(); x.translate(1050, ty); x.scale(0.74, 0.74); block.call(null, [-44, 0, -36, -170, -20, -196, -10, -150, 0, -226, 10, -150, 20, -196, 36, -170, 44, 0]); poly(x, [-27, -8, -24, -146, 24, -146, 27, -8]); x.fillStyle = '#2b0f66'; x.fill(); poly(x, [-50, -4, -50, -52, -30, -52, -30, -44, 30, -44, 30, -52, 50, -52, 50, -4]); x.fillStyle = F; x.fill(); x.strokeStyle = D; x.stroke(); x.save(); x.translate(0, -100); x.rotate(-PI / 2); x.fillStyle = C.pink; moon(x, 19); x.fill(); x.restore(); x.restore();
      x.globalCompositeOperation = 'destination-over'; x.save(); x.translate(1050, y0 - 160); x.scale(0.72, 0.72); x.strokeStyle = F; x.lineWidth = 6; for (const a of [-3.3, -2.9, -2.5, -2.1, -1.0, -0.6, -0.2, 0.2]) { x.beginPath(); x.moveTo(cos(a) * 82, sin(a) * 82); x.lineTo(cos(a) * 130, sin(a) * 130); x.stroke(); } for (const [R, w2, c] of [[80, 7, F], [139, 2.5, L], [134, 16, F], [134, 21, D]]) { x.strokeStyle = c; x.lineWidth = w2; x.beginPath(); x.arc(0, 0, R, -PI * 1.18, PI * 0.18); x.stroke(); } x.restore(); x.globalCompositeOperation = 'source-over';
      // it stands in its own light
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = grad(x, h * 0.45, h, [[0, 'rgba(200,150,255,0)'], [1, 'rgba(236,206,255,0.8)']]); x.fillRect(0, 0, w, h);
    });
  }
  /** a lump of the floor (or the roof) that hasn't come down yet */
  const rock = (sd, s) => make(260 * s, 230 * s, (x) => { const r = U.rng(sd), n = 11, p = []; x.scale(s, s); x.translate(130, 96); for (let i = 0; i < n; i++) { const a = i / n * TAU, k = sin(a) > 0 ? 1 + 0.5 * sin(a) : 0.62; p.push([cos(a) * (72 + r() * 26), sin(a) * (46 + r() * 16) * k]); }
    x.beginPath(); p.forEach((q) => x.lineTo(q[0], q[1])); x.closePath(); x.fillStyle = '#4a4360'; x.strokeStyle = C.ink; x.lineWidth = 6; x.stroke(); x.fill(); x.save(); x.clip(); x.fillStyle = '#7b7296'; x.fillRect(-130, -96, 260, 78); x.fillStyle = '#332c49'; x.beginPath(); x.moveTo(-90, 40); x.lineTo(-30, 6); x.lineTo(20, 26); x.lineTo(90, 4); x.lineTo(100, 130); x.lineTo(-100, 130); x.closePath(); x.fill(); x.strokeStyle = 'rgba(11,8,18,0.55)'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = -80 + i * 30 + r() * 12; x.beginPath(); x.moveTo(a, -50); x.lineTo(a + 14 * (r() - 0.5) * 3, -4); x.lineTo(a + 10, 34 + r() * 20); x.stroke(); } x.strokeStyle = C.rim; x.lineWidth = 2.4; x.beginPath(); x.moveTo(-60, 50); x.lineTo(-20, 16); x.lineTo(4, 34); x.lineTo(50, -6); x.stroke(); x.restore(); x.strokeStyle = 'rgba(220,198,255,0.8)'; x.lineWidth = 3; x.beginPath(); const T = p.filter((q) => q[1] < -8).sort((a, b) => a[0] - b[0]); T.forEach((q) => x.lineTo(q[0], q[1] + 3)); x.stroke(); });
  let ART = null; const art = () => ART || (ART = { far: clouds(3, 1700, 240, '#8d5fdc', '#6b3dc0'), near: clouds(8, 1900, 280, '#e3cdfb', '#b88cf0'), pal: palace(), rocks: [rock(5, 1), rock(12, 1), rock(23, 1), rock(31, 1)] });
  const ROCKS = (function () { const r = U.rng(19), o = []; for (let i = 0; i < 9; i++) if (i !== 4) o.push({ x: -1150 + i * 285 + (r() - 0.5) * 120, y: 120 + r() * 250, s: 0.5 + r() * 0.75, k: i % 4, w: 0.4 + r() * 0.5, a: r() * 6 }); return o; })();
  const HAIL = (function () { const r = U.rng(7), o = []; for (let i = 0; i < 6; i++) o.push({ p: 2.3 + r() * 2.2, o: r() * 5, i }); return o; })();
  const boss = (st) => st.m && st.m.fighters && st.m.fighters[1], you = (st) => st.m && st.m.fighters && st.m.fighters[0];

  // =====================================================================
  // THE COURT
  // =====================================================================
  function courtBg(ctx, cam, t, st) {
    const A = st.art, S = st.seal, op = st.open * (1 - S), calm = st.calm || 0; cam.screen(ctx);
    ctx.fillStyle = grad(ctx, 0, 620, [[0, '#0e0424'], [0.26, '#2c0e6b'], [0.52, '#6229c4'], [0.78, '#b07cf2'], [1, '#f6e4ff']]); ctx.fillRect(-10, -10, 1300, 740);
    if (calm > 0.01) { ctx.globalAlpha = calm; ctx.fillStyle = grad(ctx, 0, 620, [[0, '#1c0f4a'], [0.4, '#5a3fb8'], [0.75, '#c3a6f5'], [1, '#fff4ff']]); ctx.fillRect(-10, -10, 1300, 740); ctx.globalAlpha = 1; }
    const r = U.rng(4); for (let i = 0; i < 40; i++) { const x = r() * 1280, y = r() * 330, z = 3 + r() * 6; ctx.globalAlpha = 0.25 + 0.65 * Math.abs(sin(t * (0.5 + r()) + i)); if (i % 3) { ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 2, 2); } else Q.spark4(ctx, x, y, z, i % 2 ? '#ffffff' : '#ffc2f0'); } ctx.globalAlpha = 1;
    // the hole
    cam.layer(ctx, RP); const rx = CX * RP + RIFT.x, ry = ly(RIFT.y, RP); glow(ctx, rx, ry + 30, 760, '255,120,225', 0.42 * op); const p = you(st), look = p ? U.clamp((p.x - cam.x) / 520, -1, 1) : 0; st.look1 = U.damp(st.look1 === undefined ? look : st.look1, look, 2.2, 1 / 60);
    if (op > 0.01) { for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 - 0.5, w = 30 + 22 * sin(i * 2.3 + t * 0.5); ctx.fillStyle = grad(ctx, ry, ry + 420, [[0, 'rgba(255,170,240,' + (0.26 * op).toFixed(3) + ')'], [1, 'rgba(255,170,240,0)']]); poly(ctx, [rx + u * 900 - w * 0.4, ry, rx + u * 900 + w * 0.4, ry, rx + u * 1400 - 120 + w * 2, ry + 440, rx + u * 1400 - 120 - w * 2, ry + 440]); ctx.fill(); }
      Q.rift(ctx, rx, ry, RIFT.w, RIFT.h, op * (0.985 + 0.015 * sin(t * 1.7)), RIFT.rot, t, { eyeK: st.eye * (1 - S), look: st.look1, ex: 20, ey: 10 }); }
    // sewn up: a seam, and a moon where it was looking from
    if (S > 0.6) { const a = (S - 0.6) / 0.4; ctx.save(); ctx.translate(rx, ry); ctx.rotate(RIFT.rot); ctx.globalAlpha = a * (1 - calm * 0.45); ctx.lineCap = 'round'; for (const [w, c] of [[10, 'rgba(' + C.rgb + ',0.6)'], [3, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 40; i++) ctx.lineTo((i / 40 - 0.5) * RIFT.w * 0.96, sin(i * 1.3) * 5); ctx.stroke(); } ctx.strokeStyle = C.l; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 1; i < 30; i++) { const X = (i / 30 - 0.5) * RIFT.w * 0.94; ctx.moveTo(X - 9, -17); ctx.lineTo(X + 9, 17); ctx.moveTo(X + 9, -17); ctx.lineTo(X - 9, 17); } ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1; }
    if (calm > 0.01) { const mx = rx + 216, my = ry + 118; glow(ctx, mx, my, 260, '255,240,255', 0.55 * calm); ctx.save(); ctx.translate(mx, my); ctx.rotate(-0.5); ctx.globalAlpha = calm; ctx.fillStyle = '#fffaff'; moon(ctx, 58); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
    // it rains out of there, a long way off
    if (op > 0.2) for (const h of HAIL) { const q = ((t + h.o) % h.p), n = Math.floor((t + h.o) / h.p), x1 = rx + ((n * 397 + h.i * 211) % 1100) - 550, y1 = ly(470, RP), x0 = rx + ((n * 173 + h.i * 311) % 700) - 350; if (q < 0.5) Q.ray(ctx, x0, ry + 40, x1, y1, 4.5, Q.RAYC[(n + h.i) % 6], U.clamp(q / 0.12, 0, 1), (q < 0.2 ? 1 : 1 - (q - 0.2) / 0.3) * 0.85, t); if (q > 0.1 && q < 0.8) glow(ctx, x1, y1, 90 * (1 - Math.abs(q - 0.3)), '255,210,250', 0.8 * (1 - (q - 0.1) / 0.7)); }
    // clouds, the palace, more clouds
    cam.layer(ctx, 0.12); let ox = CX * 0.12; ctx.drawImage(A.far, ox - 850 + 20 * sin(t * 0.06), ly(368, 0.12)); cam.layer(ctx, 0.24); ox = CX * 0.24; ctx.drawImage(A.pal, ox - 1050, ly(560, 0.24) - 610);
    // light in the round window, and it's always the same colour as her
    glow(ctx, ox, ly(560, 0.24) - 170, 150, C.rgb, 0.4 + 0.12 * sin(t * 1.3)); cam.layer(ctx, 0.3); ctx.drawImage(A.near, CX * 0.3 - 950 - 26 * sin(t * 0.07), ly(448, 0.3), 1900, 300);
    cam.screen(ctx); ctx.fillStyle = grad(ctx, 330, 620, [[0, 'rgba(236,208,255,0)'], [1, 'rgba(250,236,255,0.86)']]); ctx.fillRect(0, 330, 1280, 390);
    // rocks, at two depths, that drift when it gets worse
    for (const q of ROCKS) { const pz = 0.36 + 0.34 * (q.s - 0.5) / 0.75, X = CX * pz + q.x * (0.6 + pz * 0.6); if (!seen(cam, pz, X, 150)) continue; cam.layer(ctx, pz); const y = ly(q.y + 18 * sin(t * q.w + q.a) - 40 * st.k, pz); ctx.save(); ctx.translate(X, y); ctx.rotate(0.16 * sin(t * 0.3 * q.w + q.a) + st.k * 0.3 * sin(q.a * 3)); ctx.scale(q.s * 0.62, q.s * 0.62); ctx.drawImage(A.rocks[q.k], -130, -96); ctx.restore(); }
  }
  function courtStage(ctx, cam, t, st) {
    const v = cam.view(), L = v.x0 - 200, R = v.x1 + 200, calm = st.calm || 0; cam.world(ctx); ctx.fillStyle = grad(ctx, 0, 260, [[0, '#dcc0ff'], [0.12, '#9a63ea'], [0.42, '#3e1a8c'], [1, '#12062e']]); ctx.fillRect(L, 0, R - L, 1400);
    // the sky in the floor
    const a = st.open * (1 - st.seal); if (a > 0.02) { ctx.save(); ctx.globalAlpha = 0.34 * a; ctx.translate(cam.x, 96); ctx.scale(1, -0.3); Q.rift(ctx, 0, 0, 1500, 460, a, -RIFT.rot, t, {}); ctx.restore(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = 'rgba(240,220,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 22; i++) { const y = 20 + (i % 6) * 30, x = L + ((i * 283 + t * (10 + i % 5 * 5)) % (R - L)); ctx.moveTo(x, y); ctx.lineTo(x + 60 + i % 3 * 30, y); } ctx.stroke();
    // a great circle cut into the court, all the way round the middle of it
    ctx.save(); ctx.beginPath(); ctx.rect(L, 2, R - L, 600); ctx.clip(); ctx.translate(CX, 74); for (const [rr, w, c, al] of [[980, 12, C.rim, 0.5], [900, 4, C.l, 0.6], [560, 7, C.pink, 0.45], [300, 5, C.l, 0.5]]) { ctx.globalAlpha = al * (0.75 + 0.25 * sin(t * 1.4 + rr)) * (1 - calm * 0.5); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.1, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 0.55; ctx.strokeStyle = C.l; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 48; i++) { const q = i * TAU / 48 + t * 0.05, k = i % 6 ? 0.95 : 0.92; ctx.moveTo(cos(q) * 980 * k, sin(q) * 98 * k); ctx.lineTo(cos(q) * 980 * 0.985, sin(q) * 98 * 0.985); } ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
    // them, upside down
    const m = st.m; if (m && m.fighters && !m.kill && !m.cine && !st.noMirror) { ctx.save(); ctx.beginPath(); ctx.rect(L, 2, R - L, 400); ctx.clip(); for (const f of m.fighters) { if (f.kv || !f.pup) continue; const al = U.clamp(1 + f.y / 420, 0, 1) * 0.3; if (al < 0.02) continue; ctx.save(); ctx.scale(1, -0.72); try { SL.drawSil(ctx, f.pup.J, '#1a0940', 9, al, false); } catch (e) { /* only a reflection */ } ctx.restore(); } ctx.globalAlpha = 1; ctx.restore(); }
    for (const r of st.rip) { const k = r.t / 0.9; ctx.strokeStyle = 'rgba(' + C.lrgb + ',' + (0.8 * (1 - k)).toFixed(2) + ')'; ctx.lineWidth = 3 * (1 - k) + 0.5; ctx.beginPath(); ctx.ellipse(r.x, 9, 14 + r.r * U.ease.out(k), 3 + r.r * 0.12 * U.ease.out(k), 0, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(L, 2, R - L, 2.5); const wv = st.wave; ctx.fillStyle = ctx.strokeStyle = INK; if (!wv || wv.amp < 0.5) ctx.fillRect(L, -1.5, R - L, 4); else { ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); for (let x = Math.floor(L / 12) * 12; x <= R; x += 12) { const d = Math.abs(x - wv.x); ctx.lineTo(x, sin(d * 0.045 - wv.ph) * wv.amp * Math.exp(-d / (wv.len || 700)) + 0.5); } ctx.stroke(); }
  }
  function courtFront(ctx, cam, t, st) {
    cam.screen(ctx); const r = U.rng(21), k = st.k; for (let i = 0; i < 26; i++) { const x = ((r() * 1400 + sin(t * 0.5 + i) * 30 + t * 8) % 1360) - 40, y = 740 - ((r() * 780 + t * (18 + r() * 44) * (1 + k)) % 780), z = 1.6 + r() * 3; ctx.globalAlpha = 0.3 + 0.55 * Math.abs(sin(t * 1.8 + i)); if (i % 4 === 0) Q.spark4(ctx, x, y, z * 2.6, i % 8 ? '#ffffff' : '#ffb6ec', t * 0.4 + i); else { ctx.fillStyle = i % 3 ? 'rgb(' + C.lrgb + ')' : 'rgb(' + C.prgb + ')'; ctx.save(); ctx.translate(x, y); ctx.rotate(t + i); ctx.fillRect(-z, -z, z * 2, z * 2); ctx.restore(); } } ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(640, 400, 400, 640, 380, 860); g.addColorStop(0, 'rgba(14,4,36,0)'); g.addColorStop(1, 'rgba(14,4,36,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  }

  // =====================================================================
  // THE TEARING-OFF
  // =====================================================================
  // (paper doesn't tear evenly: long rips, short ones, and little nicks along them)
  const RAG = (function () { const r = U.rng(29), o = []; let a = 0; while (a < TAU - 0.05) { const big = r() < 0.36; o.push([a, big ? 1.08 + r() * 0.2 : 0.96 + r() * 0.09]); a += 0.03 + r() * 0.07; o.push([a, 0.82 + r() * 0.13]); a += 0.035 + r() * 0.1; } return o; })();
  function ragPath(ctx, x, y, R, g, open) { if (!open) ctx.beginPath(); RAG.forEach(([a, k], i) => { const q = R * k + g, X = x + cos(a) * q, Y = y + sin(a) * q * 0.86; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.closePath(); }
  const hole = (cam, st) => { const p = cam.toScreen(st.rx, st.ry), e = st.rev; return { x: p.x, y: p.y, R: 30 + 1500 * Math.pow(e, 1.7) }; };
  /** run fn inside the hole only (all of it, once it's all torn off) */
  function inside(ctx, cam, st, fn) { if (st.rev >= 1) { fn(); return; } if (st.rev <= 0) return; const h = hole(cam, st); ctx.save(); cam.screen(ctx); ragPath(ctx, h.x, h.y, h.R, 0); ctx.clip(); fn(); ctx.restore(); }
  const plane = () => SL.Arenas.get('plane');
  /** cracks in the sky, running out from where she's got hold of it */
  function cracks(ctx, cam, st, t) {
    const k = st.crack; if (k <= 0.01 || st.rev >= 0.9) return; cam.screen(ctx); const p = cam.toScreen(st.rx, st.ry), r = U.rng(77); ctx.save(); if (st.rev > 0) { const h = hole(cam, st); ctx.beginPath(); ctx.rect(-20, -20, 1320, 760); ragPath(ctx, h.x, h.y, h.R, 0, true); ctx.clip('evenodd'); } ctx.lineCap = 'round'; ctx.lineJoin = 'miter'; const S = [];
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + (r() - 0.5) * 0.3, L = (420 + r() * 620) * k, n = 9, b = []; let x = p.x, y = p.y; for (let j = 0; j <= n; j++) { b.push([x, y]); const q = a + (r() - 0.5) * 1.3; x += cos(q) * L / n; y += sin(q) * L / n * 0.86; } S.push(b); if (i % 2) { const s = b[4], c = [[s[0], s[1]]]; let X = s[0], Y = s[1]; for (let j = 0; j < 4; j++) { const q = a + 0.9 + (r() - 0.5); X += cos(q) * L / n * 0.8; Y += sin(q) * L / n * 0.8; c.push([X, Y]); } S.push(c); } }
    const line = (w, col, dx) => { ctx.strokeStyle = col; for (const b of S) for (let j = 1; j < b.length; j++) { ctx.lineWidth = Math.max(0.8, w * (1 - j / b.length)); ctx.beginPath(); ctx.moveTo(b[j - 1][0] + dx, b[j - 1][1]); ctx.lineTo(b[j][0] + dx, b[j][1]); ctx.stroke(); } }; line(26, 'rgba(' + C.rgb + ',0.3)', 0); line(13, C.cyan, -4); line(13, C.pink, 4); line(12, C.ink, 0); ctx.restore();
  }
  /** the torn edge of the paper */
  function lip(ctx, cam, st) { if (st.rev <= 0 || st.rev >= 1) return; const h = hole(cam, st); cam.screen(ctx); ctx.save(); ctx.lineJoin = 'round'; for (const [g, w, c] of [[16, 40, 'rgba(' + C.rgb + ',0.35)'], [12, 26, '#ffffff'], [2, 7, C.pink], [-3, 5, C.ink]]) { ragPath(ctx, h.x, h.y, h.R, g); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); } ctx.restore(); }

  SL.Arenas.add({
    id: 'unsealed', name: 'The Unsealed Court', sub: 'What ENTROPY was sitting on', width: W, platforms: [], theme: ['#5a22c0', INK], noShow: true, boss: true,
    init(m) { const pl = plane(); return { hype: 0.3, m: m || null, rip: [], was: [], k: 0, art: art(), pl: pl && pl.init ? pl.init(m) : {}, rev: 1, crack: 0, rx: CX, ry: -300, open: 0.45, openT: 0.45, eye: 0.12, eyeT: 0.12, seal: 0, calm: 0 }; },
    ambient(dt, cam, st) {
      st.hype = Math.max(0.2, (st.hype || 0) - dt * 0.08); const b = boss(st); st.k = U.damp(st.k, b ? U.clamp(1 - b.hp / b.maxHp, 0, 1) : 0.4, 1.2, dt); const ul = b && b.state === 'ult'; st.open = U.damp(st.open, ul ? 0 : st.openT, ul ? 9 : 2.4, dt); st.eye = U.damp(st.eye, st.eyeT, 1.8, dt); const wv = st.wave; if (wv) { wv.ph += dt * (wv.speed || 14); wv.amp = U.damp(wv.amp, 0, wv.decay || 2.5, dt); }
      for (const r of st.rip) r.t += dt; while (st.rip.length && st.rip[0].t > 0.9) st.rip.shift(); if (st.m) (st.m.fighters || []).forEach((f, i) => { const w = st.was[i] || (st.was[i] = { g: true }); if (f.onGround && !w.g) st.rip.push({ x: f.x, t: 0, r: 120 }); w.g = f.onGround; });
      if (st.rev < 1) { const p = plane(); if (p.ambient) { st.pl.wave = st.wave; p.ambient(0, cam, st.pl); } }
    },
    drawBg(ctx, cam, t, st) { if (st.rev < 1) { st.pl.look = st.look; plane().drawBg(ctx, cam, t, st.pl); } inside(ctx, cam, st, () => courtBg(ctx, cam, t, st)); },
    drawStage(ctx, cam, t, st) { if (st.rev < 1) { st.pl.wave = st.wave; plane().drawStage(ctx, cam, t, st.pl); } inside(ctx, cam, st, () => courtStage(ctx, cam, t, st)); if (st.rev < 1) { cracks(ctx, cam, st, t); lip(ctx, cam, st); } },
    drawFront(ctx, cam, t, st) { if (st.rev < 1 && plane().drawFront) plane().drawFront(ctx, cam, t, st.pl); inside(ctx, cam, st, () => courtFront(ctx, cam, t, st)); },
  });
  /** where a point of the rift is on the screen: u -1..1 along it, side -1 / 1 its top and bottom edge */
  SL.Kurtora.riftAt = function (cam, st, u, side) { const zp = 1 + (cam.Z - 1) * RP, n = Q.TEAR.n, i = Math.round((u + 1) / 2 * n), k = st.open * (1 - st.seal), ky = U.clamp((k - 0.12) / 0.88, 0, 1) * 0.94 + 0.06, kx = U.clamp(k * 2.2, 0, 1), X = u * RIFT.w / 2 * Math.max(kx, 0.96), Y = (side < 0 ? Q.TEAR.up[i] : Q.TEAR.dn[i]) * RIFT.h / 2 * ky, c = cos(RIFT.rot), s = sin(RIFT.rot); return { x: 640 + (CX * RP + RIFT.x + X * c - Y * s - cam.x * RP) * zp, y: 360 + (ly(RIFT.y, RP) + X * s + Y * c - cam.y * RP) * zp }; };
})();
