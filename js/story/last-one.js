/* Stick Legends — STORY MODE, the end of chapter 12: KURTORA against BRINGER, and how it finishes.

     const W = ST.lastOne.storm(S)            the weather the two of them make. W.want 0..1: how bad it's got
     ST.lastOne.clash(S, k, b, W)             the first punch
     ST.lastOne.help(S, 'fern', f)            somebody who can't stand up throws one last thing at him
     ST.lastOne.vaporise(S, k, W, SM)         he comes at her one more time. She's got the whole sky in one hand

   Loaded before chapters-5.js, which is where all of it happens. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, ST = SL.Story, INK = SL.INK, K = ST.art, P0 = SL.P, sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI, TAU = PI * 2, rnd = SL.Doodle.rnd, { line, disc, pen, shape } = K;
  const COB = '61,123,255', COBL = '169,205,255', VIO = '160,107,255', PNK = '255,155,232';
  const cobalt = (S, x, y, n) => { if (S.skipping) return; FX.ring(x, y, { r0: 14, r1: 200, life: 0.34, color: COB, w: 11 }); FX.ring(x, y, { r0: 8, r1: 120, life: 0.24, color: COBL, w: 6 }); FX.sparks(x, y, n || 14, COBL, -PI / 2, 3, 520); };
  const props = (S, n) => S.m.arena.props.filter((q) => q.n === n && !q.gone);

  // =====================================================================
  // THE WEATHER THE TWO OF THEM MAKE
  // =====================================================================
  /** a crack of light with a dark edge. From (x0, y0) to (x1, y1) */
  const bolt = (ctx, x0, y0, x1, y1, seed, w, c, a) => { const L = [x0, y0], D = Math.hypot(x1 - x0, y1 - y0) || 1, n = U.clamp(Math.round(D / 26), 3, 10), j = Math.min(20, D * 0.11), nx = -(y1 - y0) / D, ny = (x1 - x0) / D; for (let i = 1; i < n; i++) { const u = i / n, d = rnd(i, seed) * j; L.push(U.lerp(x0, x1, u) + nx * d, U.lerp(y0, y1, u) + ny * d); } L.push(x1, y1); ctx.globalAlpha = a; line(ctx, L, w + 5, INK); line(ctx, L, w, c); line(ctx, L, w * 0.36, '#ffffff'); ctx.globalAlpha = 1; };
  /** his ring and hers, hung up behind them; bits of the hall coming up off the floor; and now and then something jumping from one to the other */
  const storm = (S) => ST.ent(S.m, {
    layer: 'back', p: 0, want: 0, hx: null, bx: null, k: null, b: null, eyes: 0, eyesT: 0, next: 1.4, B: null, off: false, own: 1, his: 1,
    update(dt) {
      this.t += dt; this.p = U.damp(this.p, this.off ? 0 : this.want, 1.1, dt); this.eyes = U.damp(this.eyes, this.off ? 0 : this.eyesT, 2.2, dt); const k = this.k, b = this.b; if (k) this.hx = this.hx === null ? k.x : U.damp(this.hx, k.x, 2.4, dt); if (b) this.bx = this.bx === null ? b.x : U.damp(this.bx, b.x, 2.4, dt); if (this.off && this.p < 0.01) this.dead = true;
      this.next -= dt; if (this.B && (this.B.t += dt) > 0.34) this.B = null; if (this.next < 0 && this.p > 0.2 && k && b && this.his > 0.5) { this.next = U.rand(1.1, 2.4) - this.p * 0.5; this.B = { t: 0, s: Math.floor(Math.random() * 999), y: U.rand(-60, 60) }; S.snd('zap', 0.28, 0.6); }
    },
    draw(ctx) {
      const p = this.p; if (p < 0.02) return; const near = this.hx !== null && this.bx !== null ? Math.max(0, 420 - abs(this.bx - this.hx)) / 2 * (this.bx < this.hx ? -1 : 1) : 0, hX = this.hx - near, bX = this.bx + near, t = this.t, v = S.m.cam.view(), H = SL.BringerKit, B = this.b && this.b.pup ? H.pal({ def: this.b.def, pup: this.b.pup }) : null, KK = SL.Kurtora.kit; ctx.save();
      // hers
      if (this.hx !== null && this.own > 0.02) { const R = (96 + 74 * p) * this.own, x = hX, y = -178; K.glow(ctx, x, y, R * 1.9, VIO, 0.26 * p); KK.circle(ctx, x, y, R, t, Math.min(1, p * 2.4), { a: 0.5 }); for (let i = 0; i < 6; i++) if (this.eyes > 0.02) { const a = PI + (i + 0.5) * PI / 6; KK.eye(ctx, x + cos(a) * (R + 62), y - 14 + sin(a) * (R + 26), 22 + 3 * (i % 2), this.bx !== null && this.bx < x ? PI : 0, this.eyes, t, i, 0.3 + 0.3 * sin(t * 5 + i)); } }
      // and his
      if (this.bx !== null && B && this.his > 0.02) { const R = (90 + 86 * p) * this.his, x = bX, y = -186, a0 = t * 0.5; K.glow(ctx, x, y, R * 1.9, COB, 0.3 * p); ctx.globalAlpha = 0.62; for (const [w, c] of [[17, INK], [10, B.c], [3, '#ffffff']]) { pen(ctx, w, c); ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = a0 + i * TAU / 4; ctx.moveTo(x + cos(a - 0.62) * R, y + sin(a - 0.62) * R); ctx.arc(x, y, R, a - 0.62, a + 0.62); ctx.moveTo(x + cos(a) * R * 0.62, y + sin(a) * R * 0.62); ctx.lineTo(x + cos(a) * R * 1.24, y + sin(a) * R * 1.24); } ctx.stroke(); } ctx.globalAlpha = 1; }
      if (this.B && this.hx !== null && this.bx !== null) { const q = this.B, d = this.bx > this.hx ? 1 : -1; bolt(ctx, bX - d * 150, -186 + q.y, hX + d * 150, -178 - q.y, q.s + Math.floor(q.t * 14), 5, q.s % 2 ? '#a9cdff' : '#ff9be8', 0.85 * (1 - q.t / 0.34)); }
      // what used to be the floor
      const n = Math.floor(24 * p), W = v.x1 - v.x0 + 200; for (let i = 0; i < n; i++) { const sp = 40 + 26 * (i % 5) + 90 * p, u = ((t * sp + i * 137.7) % 620) / 620, x = v.x0 - 100 + ((((i * 211.3 - v.x0) % W) + W) % W) + 18 * sin(t + i), y = 6 - u * 620, s = (5 + (i % 5) * 3.4) * Math.min(1, u * 9, (1 - u) * 5), a = t * (0.5 + (i % 4) * 0.4) * (i % 2 ? 1 : -1) + i; if (s < 0.6) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (i % 3) shape(ctx, [-s * 1.9, -s * 0.4, s * 1.5, -s * 0.5, s * 2, s * 0.3, -s * 1.6, s * 0.5], i % 2 ? '#96653c' : '#6b4a3c', 2.6); else shape(ctx, [-s, -s * 0.7, s * 0.6, -s, s, s * 0.5, -s * 0.3, s], '#4b4658', 2.6); ctx.restore(); }
      ctx.restore();
    },
  });
  /** what's holding the roof up, if there was one. It comes down in lumps */
  const topple = (S, x, h, d) => ST.ent(S.m, { layer: 'back', T: 4.4, L: Array.from({ length: 5 }, (q, i) => ({ x, y: -h + (i + 0.5) * h / 5, vx: d * U.rand(40, 190) + (2 - i) * d * 22, vy: -U.rand(90, 380), a: 0, va: d * U.rand(1.5, 6), h: h / 5, on: false })), update(dt) { this.t += dt; if (this.t > this.T) this.dead = true; for (const q of this.L) { if (q.on) continue; q.vy += 1700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (q.y > -13 && q.vy > 0) { q.y = -13; q.on = true; q.a = PI / 2 + U.rand(-0.16, 0.16); S.snd('thunk', 0.6, 0.7); if (!S.skipping) FX.dust(q.x, 0, 4); } } }, draw(ctx) { ctx.globalAlpha = Math.min(1, (this.T - this.t) * 1.6); for (const q of this.L) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); shape(ctx, [-15, -q.h / 2, -4, -q.h / 2 - 9, 6, -q.h / 2 + 2, 15, -q.h / 2 - 6, 15, q.h / 2, 5, q.h / 2 + 8, -5, q.h / 2 - 2, -15, q.h / 2 + 5], '#6b4a3c', 4.4); line(ctx, [-6, -q.h / 2 + 8, -7, q.h / 2 - 8], 2, 'rgba(28,27,31,0.4)'); ctx.restore(); } ctx.globalAlpha = 1; } });
  /** the pillars go. Gives back how many did */
  const bring = (S, from) => { let n = 0; for (const q of props(S, 'pillar')) if (q.x > 1000 && q.x < 2000) { q.gone = true; topple(S, q.x, q.h || 260, q.x < from ? -1 : 1); if (!S.skipping) FX.rockBurst(q.x, -120, 9, 420, 0.8, 0); n++; } if (n) { S.snd('crumble', 1.2); S.snd('quake', 0.8, 0.8); } return n; };

  // =====================================================================
  // THE FIRST PUNCH
  // =====================================================================
  const HAND = P0(0.18, 0.0, 1.6, 0.0, 1.35, 0.25, 0.85, -0.6, -0.8, -0.1), DIG = P0(0.42, -0.1, 1.62, 0.02, -1.0, 0.8, 0.95, -0.6, -0.95, -0.1);
  const clash = function* (S, k, b, W) {
    const m = S.m, KB = SL.BringerKit.K, X = 1580, kit = SL.Kurtora.kit; W.k = k; W.b = b; W.want = 0.3; for (const a of [k, b]) a.pose('crouch', 24); S.snd('charge', 0.8, 0.8); S.wide(X, 1, 5); yield* S.wait(0.24); if (!S.skipping) { FX.dust(k.x, 0, 9); FX.dust(b.x, 0, 9); } S.snd('dash', 1); k.go(X - 54, 1500); b.go(X + 62, 1500); yield* S.until(() => !k.moving && !b.moving, 1); k.at(X - 54, 0, 1); b.at(X + 62, 0, -1); k.pose(HAND, 300); b.pose(KB.slug || KB.straight || DIG, 300);
    const Q = ST.ent(m, { layer: 'front', g: 0, draw(ctx) { const e = Math.min(1, this.t * 7) * (1 - this.g), y = -92, r = 74 + 5 * sin(this.t * 40); if (e < 0.02) return; ctx.save(); K.glow(ctx, X, y, 250 * e, '255,255,255', 0.35 * e); ctx.save(); ctx.translate(X - 8, y); ctx.scale(0.34, 1); kit.circle(ctx, 0, 0, r * e, this.t * 3, 1); ctx.restore(); const f = Math.floor(this.t * 12); for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * 0.62 + 0.3 * rnd(i, f), l = (120 + 90 * abs(rnd(i, f + 2))) * e; bolt(ctx, X + cos(a) * 84 * e, y + sin(a) * 84 * e, X + cos(a) * (84 * e + l), y + sin(a) * (84 * e + l), i + f, 4, cos(a) > 0 ? '#a9cdff' : '#ff9be8', 0.9 * e); } disc(ctx, X, y, 12 * e, '#ffffff', 0); ctx.restore(); } });
    S.snd('clang', 1.3, 0.55); S.snd('boom', 1.2, 0.8); S.shake(24); cobalt(S, X, -92, 26); if (!S.skipping) { m.hitstop = 0.12; FX.ring(X, -4, { r0: 20, r1: 520, life: 0.6, color: VIO, w: 16, flat: 0.24 }); FX.decal(X, 0, 170, 'crack', 40); } for (const q of props(S, 'pillar')) if (q.lamp) q.lamp = 0; S.snd('shatter', 0.5, 1.2); S.on([k, b], 1.5, { k: 9 });
    yield* S.over1(1, (u) => { k.shake = b.shake = 1 + 1.6 * u; W.want = 0.3 + 0.12 * u; if (!S.skipping) { S.shake(2 + 5 * u); if (Math.random() < 0.5) FX.sparks(X, -92, 3, Math.random() < 0.5 ? COBL : PNK, -PI / 2, 3, 460); } }); k.shake = b.shake = 0;
    S.snd('boom', 1.3, 1); S.snd('quake', 0.8); S.shake(22); Q.g = 1; Q.dead = true; if (!S.skipping) { FX.rockBurst(X, -4, 14, 520, 0.9, 0); FX.ring(X, -80, { r0: 16, r1: 420, life: 0.5, color: '255,255,255', w: 12 }); } k.pose('hurt', 60); b.pose('hurt', 60); k.vx = -1250; b.vx = 1250; S.wide(X, 0.95, 6); yield* S.wait(0.5); k.rest(9); b.rest(9); yield* S.wait(0.2);
  };

  // =====================================================================
  // EVERYBODY ELSE
  // =====================================================================
  /** what each of them's got left to throw. (ctx, t), pointing right, at the origin */
  const THROWN = {
    solis: ['255,208,74', (x, t) => { K.glow(x, 0, 0, 90, '255,208,74', 0.7); x.rotate(t * 7); const L = []; for (let i = 0; i < 20; i++) { const r = i % 2 ? 21 : 35; L.push(cos(i * PI / 10) * r, sin(i * PI / 10) * r); } shape(x, L, '#ffd04a', 4); disc(x, 0, 0, 15, '#fffbe6', 3); }],
    fern: ['120,214,96', (x, t) => { x.rotate(t * 9); for (let i = 0; i < 5; i++) { x.rotate(TAU / 5); x.beginPath(); x.ellipse(19, 0, 15, 9, 0, 0, TAU); x.fillStyle = '#ff9be8'; x.fill(); pen(x, 3.4); x.stroke(); } disc(x, 0, 0, 11, '#ffd23f', 3.4); }],
    nyx: ['235,235,245', (x) => { shape(x, [-64, 0, -20, -13, 58, 0, -20, 13], '#141218', 7, '#ffffff'); line(x, [-30, 0, 30, 0], 2.4, '#ffffff'); }],
    neve: ['150,222,255', (x) => { shape(x, [-52, -5, -28, -15, 14, -11, 62, 0, 14, 11, -28, 15, -52, 5], '#bfe9ff', 4.4); line(x, [-34, -4, 34, -2], 3, '#ffffff'); }],
    masque: ['255,120,150', (x, t) => { x.rotate(t * 16); shape(x, [-15, -22, 15, -22, 15, 22, -15, 22], '#fffdf4', 4); disc(x, 0, 0, 7, '#d3101c', 0); }],
    sikle: ['255,90,98', (x, t) => { x.rotate(t * 20); pen(x, 14, INK); x.beginPath(); x.arc(0, 0, 32, -1.2, 1.3); x.stroke(); pen(x, 7, '#ff5a62'); x.beginPath(); x.arc(0, 0, 32, -1.2, 1.3); x.stroke(); }],
  };
  /** one last thing, over everybody's heads and into the side of him */
  const help = (S, id, f, line0) => {
    const m = S.m, T = THROWN[id], a = S.acts[id], v = m.cam.view(), x0 = Math.max(v.x0 - 70, a ? a.x : 0), y0 = -170, tr = []; if (a) a.pose('point', 20); if (line0) S.bark(id, line0, { hold: 1.1, size: 34 }); S.snd('whoosh', 0.9, 1.1); S.snd('taiko', 0.6, 1.2);
    return ST.ent(m, { layer: 'front', x: x0, y: y0, u: 0, update(dt) {
      if (m.phase !== 'fight' && m.phase !== 'scene') return; this.t += dt; this.u += dt / 0.46; const u = Math.min(1, this.u), X = f.x, Y = f.y - 66; this.x = U.lerp(x0, X, u); this.y = U.lerp(y0, Y, u) - 150 * sin(PI * u); tr.push([this.x, this.y]); if (tr.length > 9) tr.shift(); if (u < 1) return; this.dead = true; if (m.phase !== 'fight' || f.hp <= 0) return;
      FX.ring(X, Y, { r0: 12, r1: 170, life: 0.34, color: T[0], w: 11 }); FX.sparks(X, Y, 22, T[0], 0, 3, 620); S.snd('heavy', 1, 1.1); S.snd('boom', 0.6, 1.2); m.cam.shake(11); f.takeHit({ dmg: Math.max(0, Math.min(Math.round(f.maxHp * 0.022), Math.floor(f.hp - f.maxHp * 0.06))), kb: [260, -120], stun: 0.25, unblockable: true, kbDir: 1, x: x0, noSize: true }, S.q, X, Y);
    }, draw(ctx) { tr.forEach((q, i) => disc(ctx, q[0], q[1], 3 + i * 1.8, 'rgba(' + T[0] + ',' + 0.06 * i + ')', 0)); const n = tr.length; ctx.save(); ctx.translate(this.x, this.y); if (n > 1) ctx.rotate(Math.atan2(tr[n - 1][1] - tr[n - 2][1], tr[n - 1][0] - tr[n - 2][0])); T[1](ctx, this.t); ctx.restore(); } });
  };

  // =====================================================================
  // THE WHOLE SKY, OUT OF ONE HAND
  // =====================================================================
  const ANG = -0.42, CA = cos(ANG), SA = sin(ANG), AIM = P0(-0.06, -0.16, 1.98, 0.02, -0.95, 0.6, 0.6, -0.3, -0.7, -0.1), AIM2 = P0(0.16, -0.2, 1.82, 0.0, 1.95, 0.06, 1.0, -0.72, -0.92, -0.08), CATCH = P0(0.3, 0.3, 1.45, 1.25, 1.2, 1.5, 0.9, -1.0, -0.5, -0.8), THROUGH = P0(0.5, -0.1, 1.72, 0.0, -0.7, 1.2, 0.7, -0.7, -0.75, -0.5), LEAP = P0(0.2, -0.1, 0.1, 2.3, 1.1, 0.5, 1.3, -1.5, -0.6, -1.1);
  const SZ = 340, CELL = 5, NC = Math.ceil(196 / CELL), NOISE = (() => { const r = U.rng(77), L = []; for (let i = 0; i < NC * NC; i++) L.push(r()); return L; })();
  /** him, with some of him gone. burn 0..1.3: it goes from the side that's facing her, and what's round his head goes last */
  let sheet = null;
  const burnt = (ctx, b, burn, z) => {
    z = z || 1;
    if (!sheet) { sheet = document.createElement('canvas'); sheet.width = sheet.height = SZ * 2; } const x = sheet.getContext('2d'), J = b.pup.J, X = b.x, Y = b.y - 60; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, SZ * 2, SZ * 2); x.setTransform(2, 0, 0, 2, SZ - X * 2, SZ - Y * 2); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; b.pup.draw(x);
    if (burn > 0.001) {
      const hot = []; x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { const dx = -98 + i * CELL, dy = -98 + j * CELL, s = (dx * CA + dy * SA + 72) / 144, h = Math.hypot(X + dx - J.head.x, Y + dy - J.head.y), n = NOISE[j * NC + i] * 0.6 + NOISE[(j >> 2) * NC + (i >> 2)] * 0.4, th = 0.62 * U.clamp(s, 0, 1) + 0.38 * n + (h < 26 ? 0.3 * (1 - h / 30) : 0); if (burn > th) x.fillRect(X + dx - 0.4, Y + dy - 0.4, CELL + 0.8, CELL + 0.8); else if (burn > th - 0.13) hot.push(X + dx, Y + dy, th - burn); }
      x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < hot.length; i += 3) { x.fillStyle = hot[i + 2] < 0.045 ? '#ffffff' : hot[i + 2] < 0.09 ? '#ff9be8' : '#8a48ff'; x.fillRect(hot[i], hot[i + 1], CELL + 0.6, CELL + 0.6); } x.globalCompositeOperation = 'source-over';
    }
    ctx.drawImage(sheet, X - SZ / 2 * z, Y - SZ / 2 * z, SZ * z, SZ * z);
  };
  /** the beam, him in it, and what's coming off him */
  const pour = (S, k, b) => ST.ent(S.m, {
    layer: 'front', on: 0, w: 0, wT: 1, len: 0, D: 95, burn: 0, ash: [], kick: 0, him: true, slide: 0,
    from() { const h = k.pup.J.hF; return [h.x + CA * 16, h.y + SA * 16]; },
    update(dt) {
      this.t += dt; if (this.on) { this.len = Math.min(2700, this.len + dt * 15000); this.w = U.damp(this.w, this.wT, this.wT < 0.01 ? 7 : 16, dt); } this.kick = Math.max(0, this.kick - dt * 3.4); const [ox, oy] = this.from(); if (this.him) { b.x = ox + CA * this.D; b.y = oy + SA * this.D + 60; }
      if (S.skipping) return; const J = b.pup.J, at = [J.head, J.neck, J.hF, J.hB, J.fF, J.fB, J.eF, J.eB]; if (this.him && this.on && this.burn > 0.02) for (let i = 0; i < 1 + Math.floor(9 * Math.min(1, this.burn * 1.5)); i++) { const p = at[Math.floor(Math.random() * 8)], q = at[Math.floor(Math.random() * 8)], u = Math.random(), v = U.rand(500, 1500); this.ash.push({ x: U.lerp(p.x, q.x, u), y: U.lerp(p.y, q.y, u), vx: CA * v + U.rand(-60, 60), vy: SA * v + U.rand(-130, 130), a: Math.random() * 6, va: U.rand(-14, 14), s: U.rand(2.4, 7.5), t: 0, l: U.rand(0.35, 0.8), c: Math.random() }); }
      for (const p of this.ash) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; } if (this.ash.length) this.ash = this.ash.filter((p) => p.t < p.l);
      if (this.on && this.w > 0.3) { if (Math.random() < 0.6) FX.sparks(ox + CA * U.rand(20, 200), oy, 2, Math.random() < 0.5 ? PNK : VIO, ANG, 0.9, 900); if (Math.random() < 0.3) FX.dust(k.x - 30, 0, 2); }
    },
    draw(ctx) {
      const [ox, oy] = this.from(), t = this.t, w = this.w * (1 + 0.05 * sin(t * 47) + 0.35 * this.kick), kit = SL.Kurtora.kit;
      if (this.on && w > 0.02) {
        const L = this.len, W = (s) => (46 + 0.15 * s) * w, edge = (f, sd, j) => { const r = U.rng(sd), A = []; for (let i = 0; i <= 26; i++) { const s = L * Math.pow(i / 26, 1.5); A.push(s, -W(s) * f - (i % 2 ? r() * j : 0)); } for (let i = 26; i >= 0; i--) { const s = L * Math.pow(i / 26, 1.5); A.push(s, W(s) * f + (i % 2 ? r() * j : 0)); } return A; }, poly = (A, c) => { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < A.length; i += 2) ctx.lineTo(A[i], A[i + 1]); ctx.closePath(); ctx.fill(); }, sd = 1 + Math.floor(t * 14) % 6;
        ctx.save(); ctx.translate(ox, oy); ctx.rotate(ANG); ctx.lineCap = ctx.lineJoin = 'round'; poly(edge(1.9, 40, 0), 'rgba(' + VIO + ',0.14)'); poly(edge(1.45, 41, 0), 'rgba(' + PNK + ',0.2)'); poly(edge(1.13, sd, 30 * w), '#12081f'); poly(edge(1.0, sd + 9, 14 * w), '#6a2fd6');
        const g = ctx.createLinearGradient(0, 0, Math.max(400, L * 0.5), 0); g.addColorStop(0, '#ffd3f4'); g.addColorStop(0.35, '#ff84dc'); g.addColorStop(1, '#a66bff'); poly(edge(0.84, sd + 20, 8 * w), g); poly(edge(0.56, sd + 30, 10 * w), '#ffe9fa'); poly(edge(0.38, 50, 0), '#ffffff');
        // it's still thread, if you look: nine hundred years of it, twisted
        for (let i = 0; i < 5; i++) { const A = []; for (let s = 0; s <= L; s += 26) A.push(s, sin(s / (74 + 9 * i) - t * 30 + i * 1.26) * W(s) * 0.93); if (A.length < 4) continue; line(ctx, A, 8.5, '#12081f'); line(ctx, A, 4.4, ['#ff9be8', '#c79bff', '#ffffff', '#62e3ff', '#ffd3f4'][i]); }
        for (let i = 0; i < 14; i++) { const s = ((t * 2300 + i * 193.7) % 2700); if (s > L) continue; kit.spark4(ctx, s, rnd(i, 5) * W(s) * 0.8, 10 + 7 * (i % 3), i % 2 ? '#ffffff' : '#ffc2f0', t * 5 + i); }
        ctx.restore(); K.glow(ctx, ox + CA * 40, oy + SA * 40, 120 * w, '255,220,250', 0.6 * Math.min(1, w)); ctx.save(); ctx.translate(ox + CA * 6, oy + SA * 6); ctx.rotate(ANG); ctx.scale(0.36, 1); kit.circle(ctx, 0, 0, 104 * Math.min(1.35, w), t * 3, 1); ctx.restore(); kit.spark4(ctx, ox, oy, 46 * w, '#ffffff', t * 9);
      }
      if (this.on && w > 0.05 && this.him && this.burn < 1.2) { // it goes round him
        const cx = b.x, cy = b.y - 60, j = 5 * sin(t * 60); ctx.save(); ctx.translate(cx, cy); ctx.rotate(ANG); for (const [lw, c, r] of [[17, '#12081f', 74], [9, '#ff9be8', 74], [4, '#ffffff', 72]]) { pen(ctx, lw, c); ctx.beginPath(); ctx.moveTo(74, -(r + 34) * 0.98 + j); ctx.quadraticCurveTo(-r * 1.42 + j, 0, 74, (r + 34) * 0.98 + j); ctx.stroke(); } for (let i = 0; i < 7; i++) { const a = PI + rnd(i, Math.floor(t * 24)) * 1.25, l = 96 + 74 * abs(rnd(i, Math.floor(t * 24) + 7)); line(ctx, [cos(a) * 62, sin(a) * 62, cos(a) * l + 20, sin(a) * l * 1.15], 6, '#12081f'); line(ctx, [cos(a) * 62, sin(a) * 62, cos(a) * l + 20, sin(a) * l * 1.15], 2.8, i % 2 ? '#a9cdff' : '#ffffff'); } ctx.restore();
      }
      if (this.him) burnt(ctx, b, this.burn, 1 + 0.22 * Math.min(1, this.w));
      for (const p of this.ash) { const s = p.s * (1 - p.t / p.l * 0.7); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); if (p.c > 0.35) { ctx.fillStyle = p.c > 0.8 ? '#3d7bff' : p.c > 0.65 ? '#ff9be8' : '#12081f'; ctx.fillRect(-s - 1.4, -s * 0.6 - 1.4, s * 2 + 2.8, s * 1.2 + 2.8); } ctx.fillStyle = p.c > 0.65 ? '#ffffff' : '#1b1a20'; ctx.fillRect(-s, -s * 0.6, s * 2, s * 1.2); ctx.restore(); }
    },
  });
  /** where it went. The night's got a hole in it, and it's morning on the other side */
  const hole = (S, x, y) => ST.ent(S.m, { layer: 'back', r: 0, rT: 1, x, y, a: 1, update(dt) { this.t += dt; this.r = U.damp(this.r, this.rT, 2.6, dt); if (this.off) { this.a -= dt * 0.4; if (this.a <= 0) this.dead = true; } }, draw(ctx) { const R = 330 * this.r; if (R < 4) return; ctx.save(); ctx.globalAlpha = Math.max(0, this.a); K.glow(ctx, x, y, R * 2.1, '255,226,170', 0.6); ctx.translate(x, y); ctx.rotate(ANG); ctx.scale(1, 0.62); const r = U.rng(12), A = [], B = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = R * (i % 2 ? 0.86 + 0.16 * r() : 0.64 + 0.12 * r()); A.push(cos(a) * q, sin(a) * q); B.push(cos(a) * q * 0.88, sin(a) * q * 0.88); } shape(ctx, A, '#ff9be8', 8, '#6a2fd6'); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.6, '#ffe0a0'); g.addColorStop(1, '#ffb27a'); shape(ctx, B, g, 0); ctx.restore(); } });
  /** all there is of him, coming down like snow */
  const ashes = (S, X) => ST.ent(S.m, { layer: 'front', T: 9, draw(ctx) { const a = Math.min(1, this.t * 1.5, (this.T - this.t) * 0.5); ctx.fillStyle = '#1b1a20'; for (let i = 0; i < 70; i++) { const v = 58 + (i % 7) * 13, y = -760 + ((i * 97.3) % 620) + this.t * v, x = X - 380 + ((i * 173.9) % 1080) + 26 * sin(this.t * 1.1 + i), s = 1.8 + (i % 4); if (y > -1) { ctx.globalAlpha = 0.5 * a; ctx.fillRect(x - s, -2.4, s * 2, 2.2); continue; } ctx.save(); ctx.globalAlpha = 0.8 * a; ctx.translate(x, y); ctx.rotate(this.t * (i % 3 + 0.6) + i); ctx.fillRect(-s, -s * 0.5, s * 2, s); ctx.restore(); } ctx.globalAlpha = 1; } });

  /** said all at once */
  const shout = (S, id, text, o) => { S.bark(id, text, o); const b = S.barks[S.barks.length - 1]; if (b && b.id === id && !S.skipping) { b.lay(SL.Game.ctx); b.finish(); } };
  /** the fight's over, and he doesn't care. SM: the seam. Gives her back, stood where she stopped */
  const vaporise = function* (S, W, SM) {
    const m = S.m, KB = SL.BringerKit.K, KK = SL.Kurtora.K, kit = SL.Kurtora.kit, X = U.clamp(S.q.x, 1180, 1400), k = S.a('kurtora'), b = S.a('bringer', { extra: true, x: Math.min(2060, X + 760), f: -1 }), FR = ['solis', 'neve', 'fern', 'masque', 'nyx', 'sikle'].map((id) => S.acts[id]).filter(Boolean); FX.reset(); S.goal = null; S.barks.length = 0; m.anns.length = 0;
    // across the hall on his back foot
    k.at(X, 0, 1); k.pose(KK.down, 300); k.glow = 1.2; W.k = k; W.b = b; W.want = 0.85; W.off = false; b.x -= 170; b.vx = 1300; b.pose('kneel', 300); if (!S.skipping) { FX.dust(b.x, 0, 14); m.hitstop = 0.1; } S.snd('heavy', 1.2, 0.6); S.snd('crumble', 0.7); S.shake(20); S.on(b, 1.55, { dx: 60 }).cut(); S.fadeA = 0.6; S.fadeK = 9; S.fadeT = 0; yield* S.over1(0.36, () => { if (!S.skipping && b.vx > 120) FX.dust(b.x - 10, 0, 1); }); b.vx = 0; S.snd('bass', 1, 0.45); yield* S.wait(0.18);
    // and straight back at her
    b.pose(KB.nova, 40); S.snd('ultStart', 1.1, 0.7); S.snd('boom', 1.1, 0.9); S.shake(22); cobalt(S, b.x, -70, 34); if (!S.skipping) { FX.rockBurst(b.x, -4, 14, 520, 0.9, 0); FX.decal(b.x, 0, 150, 'crack', 40); } W.want = 1; yield* S.wait(0.34);
    const TR = ST.ent(m, { layer: 'back', L: [], u: 0, update(dt) { this.t += dt; this.u += dt; if (!this.off && this.u > 0.035) { this.u = 0; this.L.push({ p: [b.pup.J.neck.x, b.pup.J.neck.y, b.pup.J.hip.x, b.pup.J.hip.y, b.pup.J.fF.x, b.pup.J.fF.y, b.pup.J.fB.x, b.pup.J.fB.y, b.pup.J.head.x, b.pup.J.head.y], t: 0 }); } for (const q of this.L) q.t += dt; this.L = this.L.filter((q) => q.t < 0.3); if (this.off && !this.L.length) this.dead = true; }, draw(ctx) { for (const q of this.L) { const p = q.p, c = 'rgba(' + COB + ',' + 0.5 * (1 - q.t / 0.3) + ')'; line(ctx, [p[0], p[1], p[2], p[3]], 9, c); line(ctx, [p[4], p[5], p[2], p[3], p[6], p[7]], 8, c); disc(ctx, p[8], p[9], 13, c, 0); } } });
    b.go(X + 500, 560); shout(S, 'bringer', '**I\'M THE LAST ONE ##STANDING!##**', { hold: 0.95, size: 42 }); let st = 0; const thud = () => { if (S.skipping) return; if ((st += S.dt) > 0.11) { st = 0; S.shake(9); S.snd('thunk', 0.8, 0.6); FX.dust(b.x + 20, 0, 4); FX.decal(b.x, 0, 60, 'crack', 30); FX.sparks(b.x, -4, 5, COBL, 0, 1.4, 420); } }; yield* S.over1(0.62, () => { thud(); S.on(b, 1.42, { k: 14, dx: -60 }); });
    // she isn't in any hurry
    const G = ST.ent(m, { layer: 'front', g: 0, gT: 1, update(dt) { this.t += dt; this.g = U.damp(this.g, this.gT, 5, dt); if (this.off && this.g < 0.03) this.dead = true; }, draw(ctx) { const h = k.pup.J.hF, g = this.g; if (g < 0.02) return; const x = h.x + CA * 14, y = h.y + SA * 14; K.glow(ctx, x, y, 210 * g, PNK, 0.6 * g); ctx.save(); ctx.translate(x, y); ctx.rotate(ANG); ctx.scale(0.36, 1); kit.circle(ctx, 0, 0, 92 * g, this.t * 2.4, g); ctx.restore(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + this.t * 2, u = 1 - ((this.t * 1.9 + i * 0.37) % 1), r0 = 150 * u, r1 = r0 + 34 * u; line(ctx, [x + cos(a) * r0, y + sin(a) * r0, x + cos(a) * r1, y + sin(a) * r1], 3.4 * g, i % 2 ? '#ff9be8' : '#ffffff'); } disc(ctx, x, y, (15 + 3 * sin(this.t * 40)) * g, '#ffffff', 5 * g, '#ff6ad5'); } });
    const pup = k.pup; SM.to = { pup, get x() { return pup.J.hF.x; } }; SM.slack = 0.35; W.eyesT = 1; k.pose(AIM, 9); k.glow = 2.4; S.on(k, 1.7, { dx: 26, dy: -14 }).cut(); S.snd('charge', 1.1, 0.7); S.snd('creak', 1, 0.6); if (!S.skipping) kit.gather(X + 60, -130, 190, 22); yield* S.over1(0.62, () => { thud(); }); for (const a of FR) a.pose('shock', 14);
    // his feet leave the floor
    b.at(X + 470, 0, -1); S.cam(X + 250, -205, 1.02, 9).cut(); b.pose(LEAP, 40); b.hover = true; S.snd('dash', 1.1, 0.8); if (!S.skipping) { FX.rockBurst(b.x, -4, 10, 460, 0.8, 0); FX.dust(b.x, 0, 10); } const V = pour(S, k, b); V.him = false; const x0 = b.x, end = () => { const [ox, oy] = V.from(); return [ox + CA * 95, oy + SA * 95 + 60]; }; yield* S.over1(0.4, (u) => { const [ex, ey] = end(); b.x = U.lerp(x0, ex, u); b.y = ey * u - 120 * sin(PI * u) * (1 - u * 0.4); if (u > 0.55) b.pose(KB.jab, 40); });
    // about a foot away
    TR.off = true; b.gone = true; V.him = true; V.D = 95; G.gT = 0.35; S.on([k, b], 1.75, { k: 12, dy: 0 }); if (!S.skipping) m.hitstop = 0.05; S.barks.length = 0; shout(S, 'kurtora', 'Lie ##down.##', { hold: 0.62, size: 42, at: { x: 290, y: 250 } }); yield* S.wait(0.85);
    G.off = true; G.gT = 0; V.on = 1; V.wT = 1; V.kick = 1; b.pose(CATCH, 60); const H = hole(S, X + 60 + CA * 1080, -120 + SA * 1080); W.his = 0.6; m.as.dawnT = 0.62; S.snd('laser', 1.5, 0.6); S.snd('boom', 1.5, 0.7); S.snd('quake', 1.2, 0.8); S.shake(36); if (!S.skipping) { m.flash('255,235,250', 0.42); FX.ring(X + 50, -120, { r0: 20, r1: 460, life: 0.6, color: PNK, w: 18 }); FX.ring(X, -3, { r0: 20, r1: 620, life: 0.7, color: VIO, w: 16, flat: 0.22 }); FX.rockBurst(X - 20, -4, 16, 560, 1, 0); FX.decal(X, 0, 210, 'crack', 60); } prop0(S); S.cam(X + 250, -205, 1.12, 9);
    const roll = (k0) => { if (S.skipping) return; S.shake(5 + 4 * k0); if ((st += S.dt) > 0.2) { st = 0; S.snd('rumble', 0.7); S.snd('laser', 0.35, 0.5); } }; yield* S.over1(0.34, (u) => { V.D = U.lerp(95, 430, U.ease.out(u)); V.burn = 0.05 * u; k.x = X - 26 * u; roll(1); });
    // he comes through it. Of course he does
    shout(S, 'bringer', '**THERE\'S ALWAYS ##ONE!##**', { hold: 1.5, size: 42, at: { x: 930, y: 560 } }); b.pose(THROUGH, 7); const R = S.skipping ? null : more(S, k); let u = 0, n = 0; while (u < 2.9 && !(n >= 6 && u > 1.7) && !S.skipping) { u += S.dt; if (u > 0.35 && S.tap()) { n++; V.wT = Math.min(1.42, V.wT + 0.07); V.kick = 0.8; V.D += 22; R.hit = 1; S.shake(13); S.snd('laser', 0.6, 0.8 + 0.07 * n); FX.ring(k.x + 60, -120, { r0: 14, r1: 200, life: 0.3, color: PNK, w: 8 }); } const lurch = Math.max(0, sin(u * 5.6)); V.D = Math.max(205, V.D - S.dt * 150 * lurch); V.burn = Math.min(0.31, 0.05 + u * 0.08 + n * 0.01); b.shake = 2; if (lurch > 0.9) b.pose(THROUGH, 12); else if (lurch < 0.05) b.pose(CATCH, 5); S.cam(X + 205 - 10 * u, -190, 1.2 + 0.07 * u, 4); roll(0.5); yield; } if (R) R.off = true;
    // that's one hand
    S.barks.length = 0; shout(S, 'kurtora', '**It isn\'t ##YOU!##**', { hold: 1.3, size: 48, at: { x: 270, y: 260 } }); k.pose(AIM2, 16); V.wT = 1.75; V.kick = 1.2; W.his = 0; S.snd('laser', 1.5, 0.45); S.snd('boom', 1.4, 0.6); S.shake(34); if (!S.skipping) { FX.ring(k.x + 60, -120, { r0: 20, r1: 560, life: 0.55, color: '255,255,255', w: 16 }); FX.rockBurst(k.x, -4, 14, 520, 1, 0); } S.cam(X + 300, -235, 1.0, 5); const D0 = V.D, B0 = V.burn; b.pose(SL.BringerKit.DANGLE, 6); S.snd('scream', 0.9, 0.5); let fell = null;
    yield* S.over1(1.9, (q) => { V.D = U.lerp(D0, 540, U.ease.inOut(q)); V.burn = U.lerp(B0, 1.32, q * q * 0.6 + q * 0.4); k.x = X - 26 - 22 * q; roll(1.1); if (q > 0.42 && !fell) { fell = halo(S, b); b.pup._haloUp = true; } if (q > 0.6) b.pose(KB.reach, 5); });
    V.him = false; b.hide(); W.want = 0.2; S.snd('shatter', 1, 0.7); S.snd('boom', 1.3, 0.5); if (!S.skipping) { FX.ring(b.x, b.y - 60, { r0: 10, r1: 300, life: 0.5, color: COBL, w: 10 }); FX.sparks(b.x, b.y - 60, 30, COBL, ANG, 2, 700); } yield* S.wait(0.45);
    // and lets go
    V.wT = 0; W.off = true; W.eyesT = 0; SM.to = null; m.as.dawnT = 1; k.glow = 0.4; k.pose(KK.open, 4); S.snd('whoosh', 1, 0.5); yield* S.wait(0.9); V.dead = true; ashes(S, X + 420); H.off = true; S.wide(X + 380, 0.9, 1.6); yield* S.until(() => !fell || fell.lie, 4); yield* S.wait(1.1);
    if (fell) { S.on(fell, 1.7, { k: 1.8 }); yield* S.wait(1); fell.out = true; S.snd('pluck', 0.6, 0.5); yield* S.wait(1.1); fell.dead = true; } k.pose(KK.hush, 4); k.glow = 0.3; S.on(k, 1.6, { k: 1.6 }); yield* S.wait(0.8);
    yield* S.say('kurtora', 'That was for the ##pair## of them.', { size: 26 }); yield* S.wait(0.4); return k;
  };
  /** anything that can be blown over gets blown over */
  const prop0 = (S) => { bring(S, 1500); const g = props(S, 'gong')[0]; if (g) { g.hit = 1; S.snd('gong', 0.8, 0.6); } };
  /** which button it is. (It works without: it's only better with) */
  const more = (S, k) => ST.ent(S.m, { layer: 'front', hit: 0, k: 0, update(dt) { this.t += dt; this.hit = Math.max(0, this.hit - dt * 6); this.k = U.damp(this.k, this.off ? 0 : 1, 9, dt); if (this.off && this.k < 0.02) this.dead = true; }, draw(ctx) { if (this.k < 0.02) return; const touch = SL.Input.touchMode, T = touch ? 'TAP' : 'J', kw = touch ? 74 : 46, x = k.x - 34, y = -232, s = 1 + 0.18 * this.hit, b = 3 * abs(sin(this.t * 11)); ctx.save(); ctx.globalAlpha = this.k; ctx.translate(x, y); ctx.scale(s, s); shape(ctx, [-kw / 2 - 52, -24 + b, -52 + kw / 2, -24 + b, -52 + kw / 2, 22 + b, -kw / 2 - 52, 22 + b], this.hit > 0.3 ? '#ff9be8' : '#fffdf4', 4.4); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.font = '700 29px ' + SL.UI.FONT2; ctx.fillText(T, -52, 10 + b); ctx.font = '700 40px ' + SL.UI.HAND; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeText('MORE!', -18 + kw / 2 - 20, 14); ctx.fillStyle = '#ff9be8'; ctx.fillText('MORE!', -18 + kw / 2 - 20, 14); ctx.restore(); } });
  /** it wouldn't burn. It comes down, goes round a few times, and then there isn't anybody for it to be over */
  const halo = (S, b) => { const h = b.pup.J.head, B = SL.BringerKit.pal({ def: b.def, pup: b.pup }); return ST.ent(S.m, { layer: 'front', x: h.x, y: h.y - 20, vx: 120, vy: -260, r: 0, a: 1, lie: 0, lt: 0, update(dt) { this.t += dt; if (this.out) this.a = Math.max(0, this.a - dt * 1.3); if (this.lie) return; this.vy += 900 * dt; this.x += this.vx * dt; this.y += this.vy * dt; if (this.y > -4 && this.vy > 0) { this.y = -4; S.snd('ching', 0.9, 0.7 + 0.12 * this.r++); if (this.vy < 150) { this.lie = 1; this.lt = this.t; } this.vy *= -0.48; this.vx *= 0.6; } }, draw(ctx) { if (this.a <= 0.01) return; const u = this.t - this.lt, w = this.lie ? 1 + 0.6 * sin(u * 16) * Math.max(0, 1 - u) : abs(sin(this.t * 9)) + 0.3; SL.BringerKit.haloRing(ctx, this.x, this.y, 16, 4.4 * w, B, this.t, this.a * (this.out ? 0.6 + 0.4 * sin(this.t * 26) : 1)); } }); };

  ST.lastOne = { storm, bring, clash, help, vaporise };
})();
