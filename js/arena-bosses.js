/* Stick Legends — where the three at the end of the missions wait for you. Boss fights only: nobody else ever fights here.
     laststand  BRINGER, at the end of a LAST STAND: a drowned battlefield under his own halo
     deadair    MIXUP, at the end of THE MIXUP: a dump of televisions, which starts to grow things as he loses
     spareroom  ENTROPY, at the end of a CHAOS RUN: the room everything lost ends up in, and it won't stay put */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, TAU = Math.PI * 2, INK = SL.INK || '#1c1b1f', W = 2800, CX = W / 2;
  const ly = SL.Camera.ly, sin = Math.sin, cos = Math.cos, P = SL.P;
  const mixA = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const css = (a, o) => (o === undefined ? 'rgb(' + a.join(',') + ')' : 'rgba(' + a.join(',') + ',' + (+o).toFixed(3) + ')');
  const seen = (cam, p, x, w) => Math.abs(x - cam.x * p) < 660 / (1 + (cam.Z - 1) * p) + w;
  const make = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; fn(x); return c; };
  const grad = (ctx, y0, y1, S) => { const g = ctx.createLinearGradient(0, y0, 0, y1); for (const s of S) g.addColorStop(s[0], s[1]); return g; };
  const glow = (ctx, x, y, r, rgb, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  const poly = (ctx, p) => { ctx.beginPath(); for (let i = 0; i < p.length; i += 2) (i ? ctx.lineTo(p[i], p[i + 1]) : ctx.moveTo(p[i], p[i + 1])); ctx.closePath(); };

  // ---------------- what they share ----------------
  /** how much of the boss is gone, 0..1 (the boss is always across from you) */
  function lost(st) { const f = st.m && st.m.fighters && st.m.fighters[1]; return f ? U.clamp(1 - f.hp / f.maxHp, 0, 1) : 0.45; }
  function tick(dt, st) {
    st.hype = Math.max(0.2, (st.hype || 0) - dt * 0.08); st.k = U.damp(st.k === undefined ? lost(st) : st.k, lost(st), 1.2, dt);
    const wv = st.wave; if (wv) { wv.ph += dt * (wv.speed || 14); wv.amp = U.damp(wv.amp, 0, wv.decay || 2.5, dt); }
    // rings on the water, where they run and land
    for (const r of st.rip) r.t += dt; while (st.rip.length && st.rip[0].t > 0.9) st.rip.shift();
    if (st.m) (st.m.fighters || []).forEach((f, i) => { const w = st.was[i] || (st.was[i] = { g: true, s: 0 }); if (f.onGround && !w.g) st.rip.push({ x: f.x, t: 0, r: 120 }); if (f.onGround && Math.abs(f.vx) > 150) { w.s += Math.abs(f.vx) * dt; if (w.s > 95) { w.s = 0; st.rip.push({ x: f.x, t: 0, r: 52 }); } } w.g = f.onGround; });
  }
  function mirror(ctx, st, L, R, a0) {
    const m = st.m; if (!m || !m.fighters || m.kill || m.cine) return; ctx.save(); ctx.beginPath(); ctx.rect(L, 2, R - L, 400); ctx.clip();
    for (const f of m.fighters) { if (f.kv || !f.pup) continue; const a = U.clamp(1 + f.y / 420, 0, 1) * a0; if (a < 0.02) continue; ctx.save(); ctx.scale(1, -0.72); try { f.pup.draw(ctx, { alpha: a }); } catch (e) { /* only a reflection */ } ctx.restore(); } ctx.globalAlpha = 1; ctx.restore();
  }
  function rings(ctx, st, rgb) { for (const r of st.rip) { const k = r.t / 0.9; ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.7 * (1 - k)).toFixed(2) + ')'; ctx.lineWidth = 3 * (1 - k) + 0.5; ctx.beginPath(); ctx.ellipse(r.x, 9, 14 + r.r * U.ease.out(k), 3 + r.r * 0.12 * U.ease.out(k), 0, 0, TAU); ctx.stroke(); } }
  /** the black line everybody stands on (it ripples when somebody hits it) */
  function ground(ctx, st, L, R) {
    const wv = st.wave; ctx.fillStyle = ctx.strokeStyle = INK; if (!wv || wv.amp < 0.5) { ctx.fillRect(L, -1.5, R - L, 4); return; }
    ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); for (let x = Math.floor(L / 12) * 12; x <= R; x += 12) { const d = Math.abs(x - wv.x); ctx.lineTo(x, sin(d * 0.045 - wv.ph) * wv.amp * Math.exp(-d / (wv.len || 700)) + 0.5); } ctx.stroke();
  }
  const base = (m, o) => Object.assign({ hype: 0.3, m: m || null, rip: [], was: [] }, o);
  const vignette = (ctx, rgb, a) => { const g = ctx.createRadialGradient(640, 400, 380, 640, 380, 860); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(1, 'rgba(' + rgb + ',' + a + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720); };

  // =====================================================================
  // THE LAST STAND: they all stood here once
  // =====================================================================
  const GIANTS = [
    { x: -560, s: 5.4, pose: P(0.62, 0.62, 0.85, 0.5, 0.7, 0.6, 1.5, -1.7, -0.3, -1.75), wp: 'sword', dx: 120 },
    { x: -210, s: 4.3, pose: P(0.12, 0.7, 1.15, 0.5, -0.2, 0.3, 0.2, -0.1, -0.2, -0.1), wp: 'spear', dx: 120 },
    { x: 250, s: 4.6, pose: P(-0.1, -0.5, 2.7, 0.2, -0.5, 0.5, 0.3, -0.2, -0.35, -0.1), wp: 'broken', dx: 105, f: -1 },
    { x: 610, s: 5.6, pose: P(0.78, 0.8, 0.7, 0.4, 0.4, 0.6, 1.55, -1.8, -0.2, -1.8), wp: 'sword', dx: 130, f: -1 },
  ];
  /** one of the ones who stood: a colossus of black stone with the light on its shoulders */
  function giant(G) {
    const w = 760, h = 780;
    return make(w, h, (x) => {
      const p = new SL.Puppet(SL.Roster[0], G.s), f = G.f || 1; p.snap(G.pose); p.place(w / 2, h - 30, f, true); p.update(1 / 60); const J = p.J, wx = w / 2 + f * G.dx, wy = h - 24;
      const weapon = (col, g) => { x.strokeStyle = x.fillStyle = col; if (G.wp === 'spear') { x.lineWidth = 13 + g; x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx, wy - 560); x.stroke(); poly(x, [wx - 24 - g, wy - 550, wx, wy - 660 - g, wx + 24 + g, wy - 550]); x.fill(); } else { const H = G.wp === 'broken' ? 210 : 330; poly(x, [wx - 20 - g, wy - H, wx + 20 + g, wy - H, wx + 15 + g, wy - 30, wx, wy + 6, wx - 15 - g, wy - 30]); x.fill(); x.fillRect(wx - 62 - g, wy - H - 16 - g, 124 + g * 2, 18 + g * 2); x.fillRect(wx - 9 - g, wy - H - 86, 18 + g * 2, 80); } };
      for (const [dx, dy, col, g] of [[-f * 5, -7, '#7fb0ff', 0], [0, 0, '#0c1a3e', 0]]) { x.save(); x.translate(dx, dy); weapon(col, g); SL.drawSil(x, J, col, 10.5, 1, false); x.restore(); }
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = grad(x, h * 0.25, h, [[0, 'rgba(70,120,230,0)'], [1, 'rgba(140,185,255,0.62)']]); x.fillRect(0, 0, w, h);
      // cobalt growing out of the cracks
      x.globalCompositeOperation = 'source-over'; const r = U.rng(Math.round(G.x + 900)); for (let i = 0; i < 7; i++) { const u = r(), a = U.lerp(J.hip.x, J.neck.x, u) + (r() - 0.5) * 30, b = U.lerp(J.hip.y, J.neck.y, u), q = -Math.PI / 2 + (r() - 0.5) * 2.4, L = 24 + r() * 40, c = cos(q), s = sin(q); poly(x, [a - s * 7, b + c * 7, a + c * L, b + s * L, a + s * 7, b - c * 7]); x.fillStyle = i % 2 ? '#4f8cff' : '#a9cdff'; x.fill(); }
    });
  }
  /** what they left in the ground */
  const FIELD = (function () { const r = U.rng(77), mk = (n, half, near) => { const o = []; for (let i = 0; i < n; i++) o.push({ x: -half + (i + r()) * half * 2 / n, k: Math.floor(r() * 5), h: (near ? 150 : 74) * (0.7 + r() * 0.7), a: (r() - 0.5) * 0.6, s: r() * 9 }); return o; }; return { mid: mk(46, 1300, false), near: mk(15, 1700, true) }; })();
  function relic(ctx, q, y, t, C, near) {
    const h = q.h, w = near ? 2 : 1; ctx.save(); ctx.translate(q.x, y); ctx.rotate(q.a); ctx.fillStyle = C[0]; ctx.strokeStyle = C[1]; ctx.lineWidth = 1.6 * w; ctx.lineJoin = 'round';
    const go = () => { ctx.fill(); ctx.stroke(); };
    if (q.k === 0 || q.k === 3) { poly(ctx, [-4 * w, -h, 4 * w, -h, 4 * w, 6, -4 * w, 6]); go(); poly(ctx, [-15 * w, -h - 5 * w, 15 * w, -h - 5 * w, 15 * w, -h, -15 * w, -h]); go(); poly(ctx, [-2.6 * w, -h - 22 * w, 2.6 * w, -h - 22 * w, 2.6 * w, -h - 5 * w, -2.6 * w, -h - 5 * w]); go(); }
    else if (q.k === 1) { const H = h * 1.7; poly(ctx, [-2 * w, -H, 2 * w, -H, 2 * w, 6, -2 * w, 6]); go(); ctx.beginPath(); ctx.moveTo(0, -H); for (let i = 1; i <= 6; i++) ctx.lineTo(i * 11 * w, -H + sin(t * 2.2 - i * 0.7 + q.s) * i * 1.5 * w); for (let i = 6; i >= 0; i--) ctx.lineTo(i * 11 * w - (i % 2 ? 6 * w : 0), -H + 27 * w + sin(t * 2.2 - i * 0.7 + q.s) * i * 1.5 * w); ctx.closePath(); ctx.fillStyle = C[2]; go(); }
    else if (q.k === 2) { poly(ctx, [-2.4 * w, -h * 1.1, 2.4 * w, -h * 1.1, 2.4 * w, 6, -2.4 * w, 6]); go(); ctx.beginPath(); ctx.moveTo(0, -h * 1.1); ctx.quadraticCurveTo(24 * w, -h * 1.1 - 13 * w, 25 * w, -h * 1.1 + 17 * w); ctx.quadraticCurveTo(12 * w, -h * 1.1 + 11 * w, 0, -h * 1.1 + 19 * w); ctx.closePath(); go(); }
    else { for (const [a, l, b] of [[-0.42, 0.62, 8], [0.36, 0.72, 9], [0, 1.05, 12]]) { ctx.save(); ctx.rotate(a); poly(ctx, [-b * w, 0, -b * w * 0.8, -h * l * 0.75, 0, -h * l, b * w * 0.8, -h * l * 0.75, b * w, 0]); ctx.fillStyle = C[3]; go(); poly(ctx, [0, 0, 0, -h * l, b * w * 0.8, -h * l * 0.75, b * w, 0]); ctx.fillStyle = C[4]; ctx.fill(); ctx.restore(); } }
    ctx.restore();
  }
  const STARS = (function () { const r = U.rng(5), o = []; for (let i = 0; i < 110; i++) o.push([r() * 1280, r() * r() * 420, 0.6 + r() * 1.5, r() * 6]); return o; })();

  SL.Arenas.add({
    id: 'laststand', name: 'The Last Stand', sub: 'Everyone who ever made one is still here', width: W, platforms: [], theme: ['#1b3fa6', INK], noShow: true, boss: true,
    init(m) { return base(m, { giants: GIANTS.map(giant) }); },
    ambient(dt, cam, st) { tick(dt, st); },
    drawBg(ctx, cam, t, st) {
      const k = st.k === undefined ? 0.4 : st.k; cam.screen(ctx);
      ctx.fillStyle = grad(ctx, 0, 600, [[0, '#050817'], [0.3, '#0b1a4a'], [0.58, '#2450b8'], [0.8, '#7fb0ff'], [1, '#e4f0ff']]); ctx.fillRect(-10, -10, 1300, 740);
      ctx.fillStyle = '#ffffff'; for (const s of STARS) { ctx.globalAlpha = (0.3 + 0.6 * Math.abs(sin(t * 0.7 + s[3]))) * (1 - s[1] / 430); ctx.fillRect(s[0], s[1], s[2] * 1.6, s[2] * 1.6); } ctx.globalAlpha = 1;
      // his halo, hung over all of it, with his mark in the middle
      cam.layer(ctx, 0.05); const hx = CX * 0.05, hy = ly(236, 0.05), R = 172; glow(ctx, hx, hy, 520, '90,150,255', 0.6);
      ctx.save(); ctx.translate(hx, hy); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.13 + sin(t * 0.23 + i) * 0.03, x0 = sin(a) * R * 1.6, w = 26 + 16 * sin(i * 2.1 + t * 0.4); ctx.fillStyle = grad(ctx, 0, 420, [[0, 'rgba(150,195,255,0.2)'], [1, 'rgba(150,195,255,0)']]); poly(ctx, [x0 - w * 0.4, 0, x0 + w * 0.4, 0, x0 * 2.3 + w * 2, 440, x0 * 2.3 - w * 2, 440]); ctx.fill(); } ctx.globalCompositeOperation = 'source-over';
      for (const [w, c] of [[44, 'rgba(61,123,255,0.25)'], [22, 'rgba(110,165,255,0.6)'], [8, '#eaf3ff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); }
      ctx.save(); ctx.rotate(t * 0.05); ctx.strokeStyle = '#bcd7ff'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 36; i++) { const a = i * TAU / 36, l = i % 9 === 0 ? 34 : i % 3 === 0 ? 18 : 9; ctx.moveTo(cos(a) * (R + 30), sin(a) * (R + 30)); ctx.lineTo(cos(a) * (R + 30 + l), sin(a) * (R + 30 + l)); } ctx.stroke(); ctx.restore();
      ctx.save(); ctx.rotate(-t * 0.035); ctx.strokeStyle = 'rgba(214,232,255,0.85)'; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; ctx.moveTo(cos(a) * 46, sin(a) * 46); ctx.lineTo(cos(a) * (R - 26), sin(a) * (R - 26)); } ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 7 + 1.5 * sin(t * 3), 0, TAU); ctx.fill(); ctx.restore();
      // the ones who are still falling
      const F = [[[0, -20], [-12, -26, -16, -38], [10, -28, 18, -36], [-8, 8, -18, 12], [8, 10, 6, 24]], [[2, -20], [-10, -28, -6, -40], [14, -22, 22, -32], [-10, 10, -6, 24], [10, 6, 20, 12]]];
      for (let i = 0; i < 11; i++) { const u = (t * (0.025 + (i % 4) * 0.006) + i * 0.381) % 1, x = hx - 560 + ((i * 397) % 1120), y = hy - 300 + u * 700; ctx.globalAlpha = 0.75 * Math.min(1, u * 5, (1 - u) * 4); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.4 * (i % 2 ? 1 : -1) + i); SL.Junk.man(ctx, 0, 0, 0.42 + (i % 3) * 0.12, '#0a1538', F[(i + Math.floor(t * 3)) % 2], 4.4); ctx.restore(); } ctx.globalAlpha = 1;
      // hills of them, a long way off
      cam.layer(ctx, 0.14); const ax = CX * 0.14, ay = ly(500, 0.14); ctx.fillStyle = '#5f8fe6'; ctx.beginPath(); ctx.moveTo(ax - 1300, ay); for (let i = 0; i <= 52; i++) ctx.lineTo(ax - 1300 + i * 50, ay - 20 - 34 * Math.abs(sin(i * 1.7)) - 22 * Math.abs(sin(i * 0.61))); ctx.lineTo(ax + 1300, ay + 600); ctx.lineTo(ax - 1300, ay + 600); ctx.fill();
      // the giants
      cam.layer(ctx, 0.27); const gx = CX * 0.27, gy = ly(552, 0.27); GIANTS.forEach((G, i) => { if (seen(cam, 0.27, gx + G.x, 260)) ctx.drawImage(st.giants[i], gx + G.x - 266, gy - 525, 532, 546); });
      // mist off the water, so whoever's fighting stands clear of it
      cam.screen(ctx); ctx.fillStyle = grad(ctx, 300, 610, [[0, 'rgba(178,208,255,0)'], [1, 'rgba(214,230,255,0.86)']]); ctx.fillRect(0, 300, 1280, 420);
      cam.layer(ctx, 0.44); const mx = CX * 0.44, my = ly(548, 0.44); for (const q of FIELD.mid) if (seen(cam, 0.44, mx + q.x, 60)) { ctx.save(); ctx.translate(mx, 0); relic(ctx, q, my, t, ['#4a6cb8', '#25408a', '#6d8fd8', '#7fb0ff', '#4f8cff'], false); ctx.restore(); }
      ctx.fillStyle = '#89acec'; ctx.fillRect(mx - 1700, my + 2, 3400, 400);
      cam.screen(ctx); ctx.fillStyle = grad(ctx, 420, 620, [[0, 'rgba(204,224,255,0)'], [1, 'rgba(226,238,255,0.7)']]); ctx.fillRect(0, 420, 1280, 300);
      cam.layer(ctx, 0.74); const nx = CX * 0.74, ny = ly(556, 0.74); for (const q of FIELD.near) if (seen(cam, 0.74, nx + q.x, 130)) { ctx.save(); ctx.translate(nx, 0); if (q.k === 4) glow(ctx, q.x, ny - 60, 150, '80,140,255', 0.34 + 0.08 * sin(t * 2 + q.s)); relic(ctx, q, ny, t, ['#243c7e', '#0d1b45', '#3558b4', '#8fbaff', '#3d7bff'], true); ctx.restore(); }
      st.kk = k;
    },
    drawStage(ctx, cam, t, st) {
      const v = cam.view(), L = v.x0 - 200, R = v.x1 + 200, k = U.clamp((st.k || 0) * 1.15, 0, 1), red = (a, b) => css(mixA(a, b, k)); cam.world(ctx);
      ctx.fillStyle = grad(ctx, 0, 250, [[0, red([206, 226, 255], [236, 92, 92])], [0.35, red([92, 142, 232], [170, 28, 44])], [1, red([14, 30, 84], [58, 6, 20])]]); ctx.fillRect(L, 0, R - L, 1400);
      // the halo in the water
      for (let i = 0; i < 9; i++) { const w = (190 - i * 6) * (0.7 + 0.3 * sin(t * 1.7 + i * 1.9)), y = 12 + i * i * 2.6 + i * 9; ctx.fillStyle = 'rgba(255,255,255,' + (0.5 - i * 0.045).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(cam.x + sin(i * 4 + t) * 16, y, w, 2 + i * 0.7, 0, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = k > 0.5 ? 'rgba(255,170,170,0.35)' : 'rgba(210,228,255,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 26; i++) { const y = 18 + (i % 7) * 26, x = L + ((i * 263 + t * (14 + i % 5 * 6)) % (R - L)); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 34, y - 4, x + 70 + i % 3 * 22, y); } ctx.stroke();
      mirror(ctx, st, L, R, 0.36); rings(ctx, st, '255,255,255'); ctx.fillStyle = red([238, 246, 255], [255, 178, 178]); ctx.fillRect(L, 2, R - L, 3); ground(ctx, st, L, R);
    },
    drawFront(ctx, cam, t, st) {
      cam.screen(ctx); const k = st.k || 0, r = U.rng(12);
      for (let i = 0; i < 30; i++) { const x = ((r() * 1400 + sin(t * 0.6 + i) * 26 + t * 9) % 1360) - 40, y = 740 - ((r() * 780 + t * (26 + r() * 40)) % 780), z = 1.4 + r() * 2.6; ctx.fillStyle = 'rgba(150,196,255,' + (0.35 + 0.45 * Math.abs(sin(t * 2 + i))).toFixed(2) + ')'; ctx.save(); ctx.translate(x, y); ctx.rotate(t + i); ctx.fillRect(-z, -z, z * 2, z * 2); ctx.restore(); }
      // when it's nearly over, it rains
      const rn = U.clamp((k - 0.5) * 2.4, 0, 1); if (rn > 0.02) { ctx.strokeStyle = 'rgba(220,60,72,' + (0.42 * rn).toFixed(2) + ')'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 60 * rn; i++) { const x = (i * 197 + 31) % 1300, y = ((i * 331 + t * 1150) % 820) - 60; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 30); } ctx.stroke(); }
      vignette(ctx, '4,8,30', 0.55);
    },
  });

  // =====================================================================
  // DEAD AIR: every set that ever lost its signal
  // =====================================================================
  const SETS = (function () {
    const r = U.rng(31), mk = (n, half, z, top) => { const o = []; for (let i = 0; i < n; i++) { let y = 0; const x = -half + (i + 0.5 + (r() - 0.5) * 0.5) * half * 2 / n, c = 1 + Math.floor(r() * top * (0.45 + 0.75 * Math.abs(sin(i * 0.9)))); for (let j = 0; j < c; j++) { const w = (54 + r() * 40) * z, h = w * (0.74 + r() * 0.12); o.push({ x: x + (r() - 0.5) * 22 * z, y, w, h, a: (r() - 0.5) * 0.16 * (j + 0.3), i: o.length, c: Math.floor(r() * 4), ant: j === c - 1 && r() < 0.7, v: r() * 9 }); y += h * 0.96; } } return o; };
    return { far: mk(26, 980, 0.72, 6), mid: mk(17, 1250, 1.15, 5), near: mk(6, 1500, 2.1, 2) };
  })();
  const PET = ['#ff5f7a', '#ffd14d', '#5fc4f0', '#c77dff', '#ff9ec2', '#ffffff', '#ff9a4d'];
  function flower(ctx, x, y, h, i, t, g) {
    if (g <= 0.02) return; const H = h * g, sw = sin(t * 1.3 + i) * 5 * g, r = (5 + i % 4) * Math.min(1, g * 1.4) * (h / 46); ctx.strokeStyle = '#3f8a45'; ctx.lineWidth = 2.6 * h / 46; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - H * 0.6, x + sw, y - H); ctx.stroke(); ctx.fillStyle = '#5bb05a'; ctx.beginPath(); ctx.ellipse(x + 5 * h / 46, y - H * 0.4, 6 * g * h / 46, 2.6 * g * h / 46, -0.5, 0, TAU); ctx.fill();
    if (g > 0.4) { ctx.fillStyle = PET[i % 7]; for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + i; ctx.beginPath(); ctx.arc(x + sw + cos(a) * r, y - H + sin(a) * r, r * 0.78, 0, TAU); ctx.fill(); } ctx.fillStyle = i % 7 === 1 ? '#a8571c' : '#ffcf3a'; ctx.beginPath(); ctx.arc(x + sw, y - H, r * 0.72, 0, TAU); ctx.fill(); }
  }
  /** what's on */
  function screen(ctx, st, q, w, h, t, lv) {
    const g = st.g, prog = st.zap > 0 ? 4 : Math.floor(t * 0.35 + q.v + q.i * 0.37) % 7, x = -w / 2, y = -h / 2;
    ctx.save(); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, w * 0.1); else ctx.rect(x, y, w, h); ctx.fillStyle = '#d6d6de'; ctx.fill(); ctx.clip();
    if (st.zap <= 0 && (q.i * 7 % 11) / 11 < g * 1.15 - 0.12) { ctx.fillStyle = ['#bfe6f5', '#ffe9b8', '#d9f2c4', '#ffd9e6'][q.i % 4]; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#7ec46a'; ctx.fillRect(x, y + h * 0.74, w, h); flower(ctx, 0, y + h * 0.9, h * 0.62, q.i, t, 1); }
    else if (prog === 0) { ['#f2f2f2', '#c9c9d1', '#9d9da8', '#73737f', '#4b4b57', '#26262e'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x + w * i / 6, y, w / 6 + 1, h); }); }
    else if (prog === 1) { ctx.fillStyle = '#e9e9ee'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#1c1b22'; ctx.lineWidth = w * 0.03; ctx.beginPath(); ctx.arc(0, 0, h * 0.4, 0, TAU); ctx.moveTo(x, 0); ctx.lineTo(-x, 0); ctx.moveTo(0, y); ctx.lineTo(0, -y); ctx.stroke(); ctx.fillStyle = 'rgba(28,27,34,0.3)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, h * 0.9, -Math.PI / 2, -Math.PI / 2 + (t % 1) * TAU); ctx.fill(); ctx.fillStyle = '#1c1b22'; ctx.font = '900 ' + Math.round(h * 0.6) + 'px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.fillText(String(3 - Math.floor(t) % 3), 0, h * 0.21); }
    else if (prog === 2) { ctx.fillStyle = '#101014'; ctx.fillRect(x, y, w, h); SL.Mixup.inf(ctx, 0, 0, w * 0.3, w * 0.06, 0, '#ffffff', false); }
    else if (prog === 4 && st.face) { ctx.fillStyle = '#f4f4f7'; ctx.fillRect(x, y, w, h); if (lv > 0) SL.Doodle.face(ctx, st.face, 0, 0, h * 0.42); }
    else { ctx.imageSmoothingEnabled = false; ctx.drawImage(st.nz, (q.i * 13) % 30, (q.i * 7) % 20, 34, 26, x, y, w, h); ctx.imageSmoothingEnabled = true; }
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y + ((t * 40 + q.i * 17) % (h + 20)) - 10, w, h * 0.12); poly(ctx, [x, y, x + w * 0.5, y, x + w * 0.2, y + h, x, y + h]); ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fill(); ctx.restore();
  }
  /** a set, as a picture that's redrawn ten times a second instead of sixty */
  function tv(ctx, st, q, x, y, t, C) {
    const m = 8, H = q.h * 1.5 + m, k = 1.6; if (!q.cv) { q.cv = document.createElement('canvas'); q.cv.width = Math.ceil((q.w + m * 2) * k); q.cv.height = Math.ceil((H + m) * k); q.cx = q.cv.getContext('2d'); }
    if (q.st !== st || t - q.tt > 0.1 || t < q.tt || (st.zap > 0) !== q.z) { q.tt = q.st === st ? t : t - (q.i % 6) * 0.017; q.st = st; q.z = st.zap > 0; const c = q.cx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, q.cv.width, q.cv.height); c.setTransform(k, 0, 0, k, (q.w / 2 + m) * k, H * k - q.h / 2 * k); paintTv(c, st, q, t, C, 1); }
    ctx.save(); ctx.translate(x, y - q.y - q.h / 2); ctx.rotate(q.a); ctx.drawImage(q.cv, -q.w / 2 - m, q.h / 2 - H, q.w + m * 2, H + m); ctx.restore();
  }
  function paintTv(ctx, st, q, t, C, lv) {
    ctx.save(); const w = q.w, h = q.h, lw = 1.4 + w / 60; ctx.lineJoin = 'round'; ctx.strokeStyle = C[4]; ctx.lineWidth = lw;
    if (q.ant) { ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(-w * 0.24, -h * 0.86); ctx.moveTo(0, -h / 2); ctx.lineTo(w * 0.2, -h * 0.94); ctx.stroke(); }
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-w / 2, -h / 2, w, h, w * 0.08); else ctx.rect(-w / 2, -h / 2, w, h); ctx.fillStyle = C[q.c]; ctx.fill(); ctx.stroke();
    if (lv > 0) { ctx.save(); ctx.translate(-w * 0.09, 0); screen(ctx, st, q, w * 0.7, h * 0.76, t, lv); ctx.restore(); ctx.fillStyle = C[4]; for (const k of [-0.24, 0]) { ctx.beginPath(); ctx.arc(w * 0.38, h * k, w * 0.045, 0, TAU); ctx.fill(); } ctx.fillRect(w * 0.33, h * 0.18, w * 0.1, h * 0.04); ctx.fillRect(w * 0.33, h * 0.27, w * 0.1, h * 0.04); }
    else { ctx.fillStyle = (Math.floor(t * 9 + q.v * 5) + q.i) % 5 ? '#ececf2' : '#8f8f9b'; ctx.fillRect(-w * 0.4, -h * 0.36, w * 0.66, h * 0.7); }
    ctx.restore();
  }
  const GRASS = (function () { const r = U.rng(8), o = []; for (let i = 0; i < 210; i++) o.push([-1500 + i * 14.4 + r() * 8, 12 + r() * 24, r() * 6]); return o; })();

  SL.Arenas.add({
    id: 'deadair', name: 'Dead Air', sub: 'Nothing\'s on. It\'s watching anyway', width: W, platforms: [], theme: ['#8f8f9b', INK], noShow: true, boss: true,
    init(m) { const st = base(m, { zap: 0, g: 0, was2: null }); st.nz = make(64, 48, () => {}); st.nd = st.nz.getContext('2d').createImageData(64, 48); return st; },
    ambient(dt, cam, st) {
      tick(dt, st); st.zap = Math.max(0, st.zap - dt); const m = st.m, over = m && m.kill && m.winner === m.fighters[0]; st.g = U.damp(st.g, over && m.kill.t > 4.6 ? 1.25 : U.clamp(((st.k || 0) - 0.12) * 0.95, 0, 0.8), over ? 1.4 : 1, dt);
      const f = m && m.fighters && m.fighters[1]; if (f && f.def !== st.was2) { if (st.was2) st.zap = 1.1; st.was2 = f.def; st.face = f.def; }
    },
    drawBg(ctx, cam, t, st) {
      const g = st.m ? st.g : 0.45, D = st.nd.data; st.g = g; for (let i = 0; i < D.length; i += 4) { const v = Math.random() * 255 | 0; D[i] = D[i + 1] = v; D[i + 2] = Math.min(255, v + 8); D[i + 3] = 255; } st.nz.getContext('2d').putImageData(st.nd, 0, 0); if (!st.face) st.face = SL.Mixup.play;
      const G = (a, b) => css(mixA(a, b, U.clamp(g, 0, 1))); cam.screen(ctx); ctx.fillStyle = grad(ctx, 0, 600, [[0, G([10, 10, 14], [58, 128, 196])], [0.45, G([48, 48, 58], [150, 206, 236])], [0.8, G([140, 140, 152], [255, 232, 196])], [1, G([206, 206, 214], [255, 246, 222])]]); ctx.fillRect(-10, -10, 1300, 740);
      ctx.save(); ctx.globalAlpha = 0.13 * (1 - U.clamp(g, 0, 1)); ctx.imageSmoothingEnabled = false; ctx.drawImage(st.nz, 0, 0, 1280, 620); ctx.imageSmoothingEnabled = true; ctx.restore();
      // the sign, as one long loop of film going round for ever
      cam.layer(ctx, 0.06); const fx = CX * 0.06, fy = ly(226, 0.06), A = 430, H = 0.92, at = (u) => { const a = u * TAU, s = sin(a), c = cos(a), d = 1 + s * s; return [A * c / d, A * H * s * c / d]; }; glow(ctx, fx, fy, 560, g > 0.6 ? '255,240,190' : '235,235,255', 0.32);
      if (!st.film) { st.film = document.createElement('canvas'); st.film.width = 1470; st.film.height = 660; st.filmT = -9; }
      if (Math.abs(t - st.filmT) > 0.066) { st.filmT = t; const ctx = st.film.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1470, 660); ctx.setTransform(1.5, 0, 0, 1.5, 735, 330); const path = () => { ctx.beginPath(); for (let i = 0; i <= 90; i++) { const q = at(i / 90); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); } ctx.closePath(); }; ctx.lineJoin = 'round'; for (const [w, c] of [[68, INK], [61, '#2c2b34'], [44, '#0f0f13']]) { ctx.strokeStyle = c; ctx.lineWidth = w; path(); ctx.stroke(); }
      const N = 34, roll = SL.Unlocks.available(); for (let i = 0; i < N; i++) { const u = ((i + t * 0.5) / N) % 1, a = at(u), b = at(u + 0.004), an = Math.atan2(b[1] - a[1], b[0] - a[0]); ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(an); ctx.fillStyle = g > 0.3 && i % 3 === 0 ? PET[i % 7] : i % 2 ? '#f4f4f7' : '#cfcfd8'; ctx.fillRect(-15, -17, 30, 34); ctx.fillStyle = '#d9d9e0'; for (const y of [-27, 22]) { ctx.fillRect(-13, y, 6, 5); ctx.fillRect(4, y, 6, 5); } ctx.rotate(-an); const d = roll[(i * 5) % roll.length]; if (d) { ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.clip(); SL.Doodle.face(ctx, d, 0, 0, 14); } ctx.restore(); } }
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(-0.04 + 0.02 * sin(t * 0.4)); ctx.drawImage(st.film, -490, -220, 980, 440); ctx.restore();
      // the heap, going back for ever
      cam.layer(ctx, 0.22); const ax = CX * 0.22, ay = ly(520, 0.22), cf = ['#6b6b78', '#7c7c89', '#5d5d6a', '#74747f', '#33333d'].map((c, i) => css(mixA([parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5), 16)], [[126, 166, 156], [146, 180, 150], [120, 150, 160], [156, 170, 140], [70, 96, 92]][i], U.clamp(g, 0, 1) * 0.8))); if (!st.far) { st.far = document.createElement('canvas'); st.far.width = 2100; st.far.height = 400; st.farT = -9; } if (Math.abs(t - st.farT) > 0.16) { st.farT = t; const c = st.far.getContext('2d'); c.clearRect(0, 0, 2100, 400); for (const q of SETS.far) { c.save(); c.translate(1050 + q.x, 398 - q.y - q.h / 2); c.rotate(q.a); paintTv(c, st, q, t, cf, 0); c.restore(); } } ctx.drawImage(st.far, ax - 1050, ay - 398); ctx.fillStyle = cf[1]; ctx.fillRect(ax - 1500, ay - 2, 3000, 500);
      cam.screen(ctx); ctx.fillStyle = grad(ctx, 280, 600, [[0, G([170, 170, 182], [255, 240, 214]).replace('rgb', 'rgba').replace(')', ',0)')], [1, G([220, 220, 228], [255, 246, 224]).replace('rgb', 'rgba').replace(')', ',0.72)')]]); ctx.fillRect(0, 280, 1280, 440);
      cam.layer(ctx, 0.46); const mx = CX * 0.46, my = ly(544, 0.46), cm = ['#3d3d49', '#55434a', '#4a4a57', '#6a5a50', '#15151b']; for (const q of SETS.mid) if (seen(cam, 0.46, mx + q.x, 90)) { tv(ctx, st, q, mx + q.x, my, t, cm); if (q.ant && g > 0.25) { flower(ctx, mx + q.x - q.w * 0.25, my - q.y - q.h + 3, 46, q.i, t, U.clamp(g * 1.5 - 0.35, 0, 1)); flower(ctx, mx + q.x + q.w * 0.3, my - q.y - q.h + 3, 34, q.i + 3, t, U.clamp(g * 1.6 - 0.5, 0, 1)); } }
      ctx.fillStyle = G([150, 150, 162], [150, 196, 126]); ctx.fillRect(mx - 1700, my - 1, 3400, 400); for (let i = 0; i < 44; i++) flower(ctx, mx - 1230 + i * 57, my + 8 + (i * 37 % 14), 36 + (i * 13 % 20), i, t, U.clamp(g * 1.7 - (i * 7 % 10) * 0.07, 0, 1));
      cam.screen(ctx); ctx.fillStyle = grad(ctx, 400, 620, [[0, 'rgba(238,238,244,0)'], [1, g > 0.5 ? 'rgba(255,250,232,0.6)' : 'rgba(240,240,246,0.62)']]); ctx.fillRect(0, 400, 1280, 320);
      cam.layer(ctx, 0.76); const nx = CX * 0.76, ny = ly(558, 0.76); for (const q of SETS.near) if (seen(cam, 0.76, nx + q.x, 160)) { tv(ctx, st, q, nx + q.x, ny, t, cm); for (let i = 0; i < 4; i++) flower(ctx, nx + q.x - q.w * 0.6 + i * q.w * 0.4, ny + 6, 66, q.i * 3 + i, t, U.clamp(g * 1.5 - i * 0.12, 0, 1)); }
      cam.screen(ctx); ctx.fillStyle = grad(ctx, 260, 560, [[0, 'rgba(240,240,246,0)'], [1, g > 0.5 ? 'rgba(255,250,232,0.62)' : 'rgba(240,240,246,0.62)']]); ctx.fillRect(0, 260, 1280, 460);
    },
    drawStage(ctx, cam, t, st) {
      const v = cam.view(), L = v.x0 - 200, R = v.x1 + 200, g = U.clamp(st.g, 0, 1), G = (a, b) => css(mixA(a, b, g)); cam.world(ctx); ctx.fillStyle = grad(ctx, 0, 260, [[0, G([232, 232, 238], [196, 226, 150])], [0.5, G([150, 150, 162], [122, 180, 96])], [1, G([46, 46, 56], [56, 118, 74])]]); ctx.fillRect(L, 0, R - L, 1400);
      // the floor is snow: the television kind
      ctx.save(); ctx.globalAlpha = 0.36 * (1 - g); ctx.imageSmoothingEnabled = false; for (let x = Math.floor(L / 512) * 512; x < R; x += 512) ctx.drawImage(st.nz, 0, 0, 64, 26, x, 4, 512, 208); ctx.imageSmoothingEnabled = true; ctx.restore();
      ctx.strokeStyle = g > 0.5 ? 'rgba(60,110,50,0.25)' : 'rgba(30,30,38,0.22)'; ctx.lineWidth = 2; ctx.beginPath(); for (const y of [22, 62, 128, 236]) { ctx.moveTo(L, y); ctx.lineTo(R, y); } ctx.stroke(); mirror(ctx, st, L, R, 0.24 * (1 - g * 0.7)); rings(ctx, st, g > 0.5 ? '255,255,220' : '20,20,26');
      ground(ctx, st, L, R); if (g > 0.05) { ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = '#4f9a4a'; ctx.beginPath(); for (const q of GRASS) { const x = CX + q[0], h = q[1] * U.clamp(g * 1.6 - (q[2] / 6) * 0.6, 0, 1); if (h < 1 || x < L || x > R) continue; ctx.moveTo(x, 6); ctx.quadraticCurveTo(x, 6 - h * 0.5, x + sin(t * 1.6 + q[2]) * 5, 4 - h * 0.7); } ctx.stroke(); for (let i = 0; i < 40; i++) { const x = CX - 1380 + i * 71; if (x > L && x < R) flower(ctx, x, 40 + (i * 53 % 90), 34 + (i * 53 % 90) * 0.3, i, t, U.clamp(g * 1.7 - (i * 3 % 10) * 0.08, 0, 1)); } }
    },
    drawFront(ctx, cam, t, st) {
      cam.screen(ctx); const g = U.clamp(st.g, 0, 1), r = U.rng(3); if (g > 0.12) for (let i = 0; i < 22 * g; i++) { const x = ((r() * 1500 + t * (20 + r() * 26)) % 1420) - 70, y = ((r() * 800 + t * (24 + r() * 30)) % 800) - 40, a = t + i; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, 0.4 + 0.6 * Math.abs(sin(a))); ctx.fillStyle = PET[i % 7]; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.6, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      if (g < 0.9) { ctx.fillStyle = 'rgba(10,10,14,' + (0.055 * (1 - g)).toFixed(3) + ')'; for (let y = 0; y < 720; y += 5) ctx.fillRect(0, y, 1280, 2); } vignette(ctx, '8,8,12', 0.55 * (1 - g * 0.8));
    },
  });

  // =====================================================================
  // THE SPARE ROOM: where everything you ever lost went
  // =====================================================================
  const WALLP = [['#e58c7a', '#d9705f', 0], ['#5fae9e', '#4b9687', 1], ['#e3b652', '#cf9d36', 2], ['#8a78c4', '#7563b0', 3], ['#d987ae', '#c66c97', 1], ['#7fa8d6', '#6791c2', 0], ['#b9c46a', '#a3af52', 2]];
  /** the wall: seven kinds of wallpaper, none of them finished, with holes through to outside */
  function wall() {
    const r = U.rng(61), nx = 9, ny = 4, w = 1920, h = 700, V = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push([i * w / nx + (i % nx ? (r() - 0.5) * 120 : 0), j * h / ny + (j % ny ? (r() - 0.5) * 90 : 0)]);
    return make(w, h, (x) => {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const q = [V[j * (nx + 1) + i], V[j * (nx + 1) + i + 1], V[(j + 1) * (nx + 1) + i + 1], V[(j + 1) * (nx + 1) + i]], W2 = WALLP[(i * 3 + j * 5 + Math.floor(r() * 3)) % 7]; x.save(); poly(x, [].concat(...q)); x.fillStyle = W2[0]; x.fill(); x.clip(); x.fillStyle = x.strokeStyle = W2[1]; const X = q[0][0] - 90, Y = q[0][1] - 90; x.translate(X + 200, Y + 180); x.rotate((r() - 0.5) * 0.5); x.translate(-300, -280);
        if (W2[2] === 0) for (let k = 0; k < 24; k++) x.fillRect(k * 34, 0, 15, 620); else if (W2[2] === 1) for (let k = 0; k < 150; k++) { x.beginPath(); x.arc((k % 15) * 44 + (Math.floor(k / 15) % 2) * 22, Math.floor(k / 15) * 44, 9, 0, TAU); x.fill(); } else if (W2[2] === 2) for (let k = 0; k < 220; k++) { if ((k + Math.floor(k / 16)) % 2) x.fillRect((k % 16) * 40, Math.floor(k / 16) * 40, 40, 40); } else { x.lineWidth = 7; for (let k = 0; k < 16; k++) { x.beginPath(); for (let n = 0; n < 18; n++) x.lineTo(n * 36, k * 40 + (n % 2 ? 18 : 0)); x.stroke(); } }
        x.restore(); poly(x, [].concat(...q)); x.strokeStyle = 'rgba(50,28,60,0.75)'; x.lineWidth = 5; x.stroke(); x.strokeStyle = '#f7ead2'; x.lineWidth = 2; x.setLineDash([16, 12]); x.stroke(); x.setLineDash([]);
      }
      // torn right through, here and there
      for (const [a, b, c] of [[330, 190, 118], [980, 120, 96], [1480, 260, 136], [700, 380, 70]]) { const p = []; for (let i = 0; i < 18; i++) { const q = i / 18 * TAU, z = c * (0.72 + r() * 0.42); p.push(a + cos(q) * z * 1.25, b + sin(q) * z); } poly(x, p); x.fillStyle = '#fff3dc'; x.strokeStyle = '#5a3a5e'; x.lineWidth = 5; x.fill(); x.stroke(); x.save(); x.globalCompositeOperation = 'destination-out'; x.translate(a, b); x.scale(0.84, 0.84); x.translate(-a, -b); poly(x, p); x.fill(); x.restore(); }
    });
  }
  const ON_WALL = ['window', 'brawl', 'bars', 'door', 'pivot', 'sled', 'hole', 'loading', 'window', 'door', 'brawl', 'pivot', 'sled'];
  const LOOSE = ['sofa', 'clock', 'desk', 'legtable', 'diamond', 'wardrobe', 'tv', 'bath', 'hats', 'fridge', 'stairs', 'piano', 'chickenchair', 'bookcase', 'cake', 'toilet', 'bed', 'floorlamp', 'duck', 'disco', 'buttons', 'fishbowl', 'pencil', 'fan', 'sofa', 'chickenchair', 'floorlamp', 'fridge', 'bookcase', 'bath'];
  const NEARBY = ['desk', 'diamond', 'hats', 'tv', 'clock', 'cake'];
  function place(rnd) {
    const S = { w: [], m: [], n: [] };
    for (let i = 0; i < ON_WALL.length; i++) S.w.push({ x: -900 + i * 150 + (rnd() - 0.5) * 60, y: 250 + rnd() * 190, r: (rnd() - 0.5) * 0.7, s: 0.62 + rnd() * 0.25 });
    // some of it stands, some of it floats, and a good deal of it is on the ceiling
    for (let i = 0; i < 11; i++) S.m.push({ x: -1150 + i * 230 + (rnd() - 0.5) * 80, y: 552, r: (rnd() - 0.5) * 0.12, s: 0.82 + rnd() * 0.2 });
    for (let i = 0; i < 10; i++) S.m.push({ x: -1080 + i * 235 + (rnd() - 0.5) * 120, y: 280 + rnd() * 130, r: (rnd() - 0.5) * 2.2, s: 0.6 + rnd() * 0.25, fl: 1 });
    for (let i = 0; i < 9; i++) S.m.push({ x: -1120 + i * 280 + (rnd() - 0.5) * 90, y: 132 + rnd() * 26, r: Math.PI + (rnd() - 0.5) * 0.14, s: 0.8 + rnd() * 0.2, up: 1 });
    for (let i = 0; i < 6; i++) S.n.push({ x: -1500 + i * 600 + (rnd() - 0.5) * 160, y: 566, r: (rnd() - 0.5) * 0.08, s: 1.2 + rnd() * 0.16 });
    return S;
  }
  /** everything goes somewhere else */
  function shuffle(st) {
    const S = place(Math.random); for (const k of ['w', 'm', 'n']) { const a = S[k].slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), q = a[i]; a[i] = a[j]; a[j] = q; } st.it[k].forEach((o, i) => { o.p = now(o); o.q = a[i]; o.u = 0; o.d = Math.random() * 0.3; }); } st.seed = Math.random() * 999 | 0;
  }
  const now = (o) => { const u = U.ease.inOut(U.clamp((o.u - (o.d || 0)) / 0.6, 0, 1)), p = o.p, q = o.q; return { x: U.lerp(p.x, q.x, u), y: U.lerp(p.y, q.y, u) - sin(u * Math.PI) * 90, r: U.lerp(p.r, q.r, u) + sin(u * Math.PI) * 0.8, s: U.lerp(p.s, q.s, u), fl: q.fl, up: q.up }; };
  function thing(ctx, st, o, i, p, cx, t) {
    const J = SL.Junk, a = now(o), or = st.order || 0; let x = a.x, y = a.y, r = a.r, s = a.s; if (a.fl) { y += sin(t * 0.8 + i * 1.7) * 14; r += sin(t * 0.5 + i) * 0.16 + t * 0.05 * (i % 2 ? 1 : -1); } if (a.up || a.fl) r += (st.tilt || 0) * 4; else x += (st.tilt || 0) * 900 * p;
    // no weight: up it all goes
    const lf = st.lift || 0; if (lf > 0.01) { y += (a.up ? 1 : -1) * lf * (40 + (i * 37 % 90)) + sin(t * 1.1 + i * 2) * 12 * lf; r += sin(t * 0.7 + i * 1.3) * 0.35 * lf; }
    // in the end it's all put away: straight, level, and evenly spaced
    if (or > 0) { const e = U.ease.inOut(or), row = a.up ? 0 : a.fl ? 1 : 2, W2 = p > 0.6 ? 620 : p > 0.3 ? 240 : 150, n = p > 0.6 ? 6 : p > 0.3 ? 30 : 13, tx = p > 0.3 && p < 0.6 ? (i % 10 - 4.5) * W2 : (i - (n - 1) / 2) * W2, ty = p > 0.3 && p < 0.6 ? [552, 372, 204][Math.floor(i / 10) % 3] : p < 0.3 ? 330 : 566; const R = Math.round(r / TAU) * TAU; x = U.lerp(x, tx, e); y = U.lerp(y, ty, e); r = U.lerp(r, R, e); s = U.lerp(s, p > 0.6 ? 1.2 : p > 0.3 ? 0.86 : 0.7, e); }
    if (!st.cam || seen(st.cam, p, cx + x, 170)) J.draw(ctx, o.k, cx + x, ly(y, p), r, s, t);
  }

  SL.Arenas.add({
    id: 'spareroom', name: 'The Spare Room', sub: 'Everything you ever lost is in here somewhere', width: W, platforms: [], theme: ['#8a78c4', INK], noShow: true, boss: true,
    init(m) { const S = place(U.rng(14)), I = (K, s) => K.map((k, i) => ({ k, p: s[i], q: s[i], u: 9 })); return base(m, { wall: wall(), it: { w: I(ON_WALL, S.w), m: I(LOOSE, S.m), n: I(NEARBY, S.n) }, order: 0, orderT: 0, tilt: 0, tiltT: 0, seed: 3, hot: 0 }); },
    shuffle,
    ambient(dt, cam, st) { tick(dt, st); for (const k of ['w', 'm', 'n']) for (const o of st.it[k]) if (o.u < 2) o.u += dt; st.tilt = U.damp(st.tilt, st.tiltT || 0, 3, dt); st.order = U.damp(st.order, st.orderT || 0, 2.6, dt); st.lift = U.damp(st.lift || 0, st.liftT || 0, 1.8, dt); st.hot = U.damp(st.hot, st.hotT || 0, 4, dt); },
    drawBg(ctx, cam, t, st) {
      const or = st.order || 0; st.cam = cam; cam.screen(ctx); ctx.fillStyle = grad(ctx, 0, 620, [[0, '#1a0f33'], [1, '#54307e']]); ctx.fillRect(-10, -10, 1300, 740);
      // what's outside: it goes round, and it looks in
      cam.layer(ctx, 0.04); const OX = CX * 0.04, OY = ly(270, 0.04); if (!st.out) { st.out = document.createElement('canvas'); st.out.width = 1010; st.out.height = 460; st.outT = -9; }
      if (Math.abs(t - st.outT) > 0.05) { st.outT = t; const ctx = st.out.getContext('2d'), ox = 0, oy = 0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1010, 460); ctx.setTransform(0.7, 0, 0, 0.7, 505, 230); ctx.lineCap = 'round'; for (let a = 0; a < 5; a++) { ctx.strokeStyle = ['#ff5fa2', '#ffcf3a', '#4cc2d9', '#8a4be0', '#7ee04a'][a]; ctx.lineWidth = 15; ctx.globalAlpha = 0.75; ctx.beginPath(); for (let i = 0; i < 40; i++) { const u = i / 40, q = a * TAU / 5 + u * 5 - t * 0.35, z = 20 + u * 760; ctx.lineTo(ox + cos(q) * z, oy + sin(q) * z * 0.62); } ctx.stroke(); } ctx.globalAlpha = 1;
      for (const [x, y, r, c, k] of [[-420, -70, 44, '#ffcf3a', 1], [40, -150, 34, '#4cc2d9', 0], [400, 0, 52, '#ff5fa2', 2], [-120, 120, 26, '#7ee04a', 1]]) { const f = st.m && st.m.fighters && st.m.fighters[0], lx = f ? U.clamp((f.x - CX) / 900 - x / 700, -1, 1) : sin(t); SL.EntropyLook.eye(ctx, ox + x, oy + y, r, c, k, lx, 0.5, 4, (t * 0.31 + x) % 1 < 0.03 ? '#54307e' : null); } }
      ctx.drawImage(st.out, OX - 721, OY - 329, 1443, 657);
      cam.layer(ctx, 0.12); const wx = CX * 0.12; ctx.drawImage(st.wall, wx - 960, ly(-40, 0.12), 1920, 640); ctx.fillStyle = '#6b3f3a'; ctx.fillRect(wx - 1100, ly(520, 0.12), 2200, 300); ctx.fillStyle = '#fff3dc'; ctx.fillRect(wx - 1100, ly(504, 0.12), 2200, 18);
      cam.layer(ctx, 0.24); st.it.w.forEach((o, i) => thing(ctx, st, o, i, 0.24, CX * 0.24, t));
      // a bit of dust between you and all that
      cam.screen(ctx); ctx.fillStyle = 'rgba(250,236,226,0.3)'; ctx.fillRect(0, 0, 1280, 720);
      cam.layer(ctx, 0.46); ctx.fillStyle = '#c9a98c'; ctx.fillRect(CX * 0.46 - 1800, ly(552, 0.46), 3600, 400); ctx.fillStyle = '#e9d3b8'; ctx.fillRect(CX * 0.46 - 1800, ly(-60, 0.46), 3600, 172); ctx.fillStyle = INK; ctx.fillRect(CX * 0.46 - 1800, ly(110, 0.46), 3600, 3); st.it.m.forEach((o, i) => thing(ctx, st, o, i, 0.46, CX * 0.46, t));
      cam.screen(ctx); ctx.fillStyle = grad(ctx, 150, 600, [[0, 'rgba(252,240,230,0.16)'], [1, 'rgba(255,244,232,0.66)']]); ctx.fillRect(0, 0, 1280, 720);
      cam.layer(ctx, 0.76); st.it.n.forEach((o, i) => thing(ctx, st, o, i, 0.76, CX * 0.76, t)); cam.screen(ctx); ctx.fillStyle = grad(ctx, 200, 560, [[0, 'rgba(255,246,236,0)'], [1, 'rgba(255,246,236,0.6)']]); ctx.fillRect(0, 200, 1280, 520); if (or > 0.01) { ctx.fillStyle = 'rgba(255,255,255,' + (0.3 * or).toFixed(2) + ')'; ctx.fillRect(0, 0, 1280, 720); }
    },
    drawStage(ctx, cam, t, st) {
      const v = cam.view(), L = v.x0 - 200, R = v.x1 + 200, Y = [2, 24, 62, 126, 236, 420, 1000], or = st.order || 0, h = st.hot || 0; cam.world(ctx); ctx.fillStyle = '#e9d3b8'; ctx.fillRect(L, 0, R - L, 1400);
      // the floor's from seven different houses
      const at = (x, y) => x + (x - cam.x) * y / 500, C = ['#efdcc0', '#e2c49c', '#f2b9a8', '#a9d3c6', '#f0d48a', '#c9b8e2', '#f6eddc'], q = 130, a = Math.floor((cam.x - 900) / q), b = Math.ceil((cam.x + 900) / q);
      for (let j = 0; j < 6; j++) for (let i = a; i <= b; i++) { const n = Math.floor(SL.EntropyLook.rnd(i * 3 + j * 17, st.seed) * 7), c = or > 0.5 ? (i + j & 1 ? 0 : 6) : n; ctx.fillStyle = C[c]; poly(ctx, [at(i * q, Y[j]), Y[j], at((i + 1) * q, Y[j]), Y[j], at((i + 1) * q, Y[j + 1]), Y[j + 1], at(i * q, Y[j + 1]), Y[j + 1]]); ctx.fill(); }
      ctx.strokeStyle = 'rgba(90,50,70,0.32)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = a; i <= b + 1; i++) { ctx.moveTo(at(i * q, 2), 2); ctx.lineTo(at(i * q, 1000), 1000); } for (const y of Y) { ctx.moveTo(L, y); ctx.lineTo(R, y); } ctx.stroke();
      ctx.save(); ctx.translate(CX, 70); ctx.scale(1, 0.17); for (const [r, c] of [[430, '#7a2f4e'], [400, '#f0c25a'], [372, '#b3405a'], [250, '#3f8f7a'], [120, '#f0c25a']]) { ctx.fillStyle = c; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; ctx.restore();
      if (h > 0.01) { ctx.fillStyle = grad(ctx, 0, 300, [[0, 'rgba(255,214,70,' + h.toFixed(2) + ')'], [0.3, 'rgba(255,110,30,' + h.toFixed(2) + ')'], [1, 'rgba(150,20,30,' + h.toFixed(2) + ')']]); ctx.fillRect(L, 0, R - L, 900); ctx.fillStyle = 'rgba(255,240,150,' + (0.8 * h).toFixed(2) + ')'; for (let i = 0; i < 16; i++) { const x = L + ((i * 211) % (R - L)), u = (t * 0.7 + i * 0.37) % 1; ctx.beginPath(); ctx.arc(x, 20 + (i % 5) * 22, 12 * sin(u * Math.PI), 0, TAU); ctx.fill(); } }
      ground(ctx, st, L, R);
    },
    drawFront(ctx, cam, t, st) {
      cam.screen(ctx); const r = U.rng(9), or = st.order || 0; if (or < 0.95) for (let i = 0; i < 20; i++) { const x = ((r() * 1500 + t * (12 + r() * 30) * (i % 2 ? 1 : -1)) % 1400 + 1400) % 1400 - 60, y = ((r() * 800 + t * (i % 3 ? 26 : -22)) % 800 + 800) % 800 - 40; ctx.save(); ctx.translate(x, y); ctx.rotate(t * (0.5 + r()) + i); ctx.globalAlpha = 0.8 * (1 - or); ctx.fillStyle = ['#ff5fa2', '#ffcf3a', '#4cc2d9', '#8a4be0', '#7ee04a', '#fffbe8'][i % 6]; if (i % 3 === 0) { ctx.beginPath(); ctx.arc(0, 0, 4, 0, TAU); ctx.fill(); } else if (i % 3 === 1) ctx.fillRect(-4, -4, 8, 8); else { poly(ctx, [0, -5, 5, 4, -5, 4]); ctx.fill(); } ctx.restore(); }
      ctx.globalAlpha = 1; vignette(ctx, '46,18,64', 0.45 * (1 - or * 0.7));
    },
  });
})();
