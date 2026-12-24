/* Stick Legends — STORY MODE, chapter 13. There's one page left, and it's blank. Then it isn't. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, ST = SL.Story, RED = ST.RED, INK = SL.INK, K = ST.art, UI = SL.UI, sin = Math.sin, cos = Math.cos, abs = Math.abs, TAU = Math.PI * 2, { line, disc, pen, poly } = ST, F = ST.FONTS, shape = K.shape, rect = K.rect, GREEN = '#2c9b52', BLACK = '#0c0b10';
  const during = (S, L) => { let i = 0, u = 0; return (dt) => { u += dt; if (i < L.length && u > L[i][0]) { S.bark(L[i][1], L[i][2], L[i][3]); i++; } }; };
  const fixed = (a, p) => { a.pose(p || a.def.poses.idle, 300); a.pup.resetRoot = true; a.pup.place(a.x, 0, a.f, true); a.pup.update(1 / 60); a.update = () => {}; return a; };
  const bare = (a) => { a.pup.bladeA = 0; a.fx = (q) => { q.pup.bladeA = 0; }; return a; }, armed = (a) => { a.fx = null; a.pup.bladeA = 1; return a; };
  const running = (ph) => { const o = new Array(SL.NP).fill(0); SL.runPose(o, ph, 1); return o; };

  // =====================================================================
  // WHAT'S ON THE PAGE
  // =====================================================================
  /** the six of them, all at once, where they'd got to */
  const CHARGE = [['fern', 420], ['solis', 496], ['masque', 572], ['sikle', 648], ['kurtora', 724], ['nyx', 800]];
  const eight = (S) => { const H = {}; CHARGE.forEach(([id, x], i) => { H[id] = S.hole(id, x, -1, running(i * 0.9)); }); return H; };
  /** somebody else stands up where he was */
  const turnInto = (S, x, y) => { if (S.skipping) return; S.snd('mxstatic', 0.7); S.snd('mxblip', 0.6, 0.8); ST.ent(S.m, { T: 0.3, draw(ctx) { const q = Math.floor(this.t * 30); for (let i = 0; i < 26; i++) { const g = SL.Doodle.rnd(i + q * 7, 3), h = SL.Doodle.rnd(i + q * 5, 8), a = SL.Doodle.rnd(i + q, 5); ctx.fillStyle = ['#0c0c0e', '#ffffff', '#9a9aa4'][i % 3]; ctx.globalAlpha = 0.85 * (1 - this.t / 0.3); ctx.fillRect(x + g * 44, y - 62 + h * 66, 14 + 34 * abs(a), 4 + 7 * abs(h)); } ctx.globalAlpha = 1; } }); };
  /** his own voice is everybody's. Until somebody gives him one */
  const named = (on) => { const V = ST.voices.mixup; if (!V.was) V.was = Object.assign({}, V); Object.assign(V, V.was, on ? { mix: false, font: F.NEAT, size: 29, weight: 400, fill: '#ffffff', col: INK, edge: INK, hot: GREEN, shape: 'soft', cps: 17, blip: ['sine', 330, 0.07, 0.09, 0.04, 1] } : {}); };
  /** every letter there was on that list, all over the floor */
  const letters = (S, x, y, n, lie) => { const T = 'MANOVOLTGRUDUSUPERIORGLYPHTEMPOSOMNIJUKOMARENRUMBLEFERNSOLISMASQUESIKLEKURTORANYXCRYONYXENTROPY', L = []; for (let i = 0; i < n; i++) L.push({ c: T[(i * 7) % T.length], x, y, vx: U.rand(-660, 660), vy: U.rand(-980, -260), r: U.rand(0, 6), w: U.rand(-9, 9), s: U.rand(20, 40), g: 6 + Math.pow(Math.random(), 1.6) * 84, col: i % 9 ? INK : RED }); if (S.skipping || lie) for (const q of L) { q.x = x + U.rand(-640, 640); q.y = q.g; q.k = 1; } return ST.ent(S.m, { layer: 'back', L, update(dt) { this.t += dt; for (const q of L) { if (q.k) continue; q.vy += 1500 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.w * dt; if (q.y > q.g && q.vy > 0) { q.y = q.g; q.k = 1; } } }, draw(ctx) { ctx.textAlign = 'center'; for (const q of L) { ctx.save(); ctx.translate(q.x, q.y); if (q.k) ctx.scale(1, 0.6); ctx.rotate(q.r); ctx.font = '700 ' + q.s + 'px ' + F.TYPE; ctx.fillStyle = q.col; ctx.fillText(q.c, 0, q.s * 0.34); ctx.restore(); } } }); };
  /** the last thing ENTROPY left lying about */
  const dieAt = (S, x, y, n) => ST.ent(S.m, { layer: 'back', x, y: y || -13, n, r: 0, vy: 0, w: 0, roll(k, vy) { this.end = k; this.vy = -(vy || 520); this.w = 15; this.y -= 2; }, update(dt) { this.t += dt; if (!this.w) return; this.vy += 1700 * dt; this.y += this.vy * dt; this.r += this.w * dt; if (Math.floor(this.t * 14) !== this.b) { this.b = Math.floor(this.t * 14); this.n = 1 + Math.floor(Math.random() * 6); } if (this.y >= -13 && this.vy > 0) { this.y = -13; S.snd('dice', 0.6, 1.1); if (this.vy > 260) this.vy *= -0.42; else { this.w = 0; this.r = 0; this.n = this.end; } } }, draw(ctx) { SL.EntropyKit.drawDie(ctx, this.x, this.y, 14, this.r, this.n, 0); } });
  /** black, where he's been stood. It doesn't dry */
  const spilt = (S, x, w) => ST.ent(S.m, { layer: 'back', x, w: w || 150, k: 1, draw(ctx) { const W = this.w * this.k; ST.fx.blot(ctx, x, 12, W, 17 * this.k, BLACK, 4); for (let i = 0; i < 7; i++) { const g = SL.Doodle.rnd(i, 4); ST.fx.blot(ctx, x + g * W * 1.5, 14 + 22 * SL.Doodle.rnd(i, 8), 12 + 9 * abs(SL.Doodle.rnd(i, 6)), 5, BLACK, i); } ctx.globalAlpha = 0.5; line(ctx, [x - W * 0.5, 7, x - W * 0.1, 6], 3, '#ffffff'); ctx.globalAlpha = 1; } });

  /** the same body, somebody else in it: you, whoever you were, are id from here on. keep: how much of your health comes with you */
  const become = (S, id, o) => {
    o = o || {}; const m = S.m, q = m.player, old = q.def.id, a = S.acts[old], share = q.hp / q.maxHp, def = ST.def(id); if (a && a.fighter === q) a.release(); if (!q.mxCore) { q.mxCore = new Set(Object.keys(q)); q.mxCore.add('mxCore'); }
    SL.Mixup.morph(q, def, true); q.size = q.pup.scale = 1; q.pup.who = q; q.maxHp = def.stats.hp; q.hp = q.hpGhost = o.full ? q.maxHp : Math.max(1, Math.round(q.maxHp * Math.min(1, share + (o.heal || 0)))); q.dmgMult = 1.7; q.ultUsed = false; q.mixup = undefined; q.inv = Math.max(q.inv, o.inv || 0.8); q.cds = q.cds.map(() => 0); m.ultK = 0; if (o.x !== undefined) { q.x = q.safeX = o.x; q.y = 0; q.facing = o.f || 1; q.pup.resetRoot = true; } return q;
  };

  // =====================================================================
  // THE ONE WHO'S BEEN READING
  // =====================================================================
  /** his face, from where you're sitting. It turns to wherever you're pointing. q: { k: how far up he's come, z, dy } */
  const mask = (x, q, t) => {
    const M0 = SL.Input.mouse, I = !M0 || SL.Input.touchMode || !(M0.x || M0.y) ? { x: 640, y: 360 } : M0, D = (v, to) => U.damp(v || 0, to, 2.2, 1 / 60); q.lx = D(q.lx, U.clamp((I.x - 640) / 640, -1, 1)); q.ly = D(q.ly, U.clamp((I.y - 360) / 360, -1, 1)); const lx = q.lx, ly = q.ly, k = U.ease.out(U.clamp(q.k, 0, 1));
    const g = x.createRadialGradient(640, 330, 200, 640, 330, 860); g.addColorStop(0, 'rgba(24,16,20,0)'); g.addColorStop(1, 'rgba(24,16,20,' + 0.72 * k + ')'); x.fillStyle = g; x.fillRect(-400, -400, 2080, 1520);
    x.save(); x.translate(640, 322 + (q.dy || 0) + (1 - k) * 760 + sin(t * 1.25) * 5); const z = q.z || 1; x.scale(z, z);
    // the coat's made of pages, and most of what's on them has been done
    poly(x, [-700, 620, -420, 262, -150, 204, 150, 204, 420, 262, 700, 620], '#e9e3d3', 9); x.save(); x.beginPath(); x.moveTo(-700, 620); x.lineTo(-420, 262); x.lineTo(-150, 204); x.lineTo(150, 204); x.lineTo(420, 262); x.lineTo(700, 620); x.clip(); for (let i = 0; i < 13; i++) for (const d of [-1, 1]) { const y = 250 + i * 25, a = d * (170 + 30 * SL.Doodle.rnd(i, 3 + d)), n = 90 + 60 * SL.Doodle.rnd(i, 6 + d); line(x, [a, y, a + d * (n + 90), y + 26], 3, 'rgba(60,56,64,0.5)'); if ((i * 7 + d) % 3) line(x, [a - 6 * d, y - 2, a + d * (n + 100), y + 27], 6, 'rgba(211,16,28,0.85)'); } x.restore();
    for (const d of [-1, 1]) poly(x, [d * 128, 176, d * 296, 262, d * 96, 520, 0, 340], '#fffdf4', 8);
    poly(x, [-22, 262, 22, 262, 40, 440, 0, 490, -40, 440], RED, 8); poly(x, [-62, 300, 62, 296, 64, 326, -62, 330], RED, 8);
    for (const d of [-1, 1]) poly(x, [d * 104, 214, d * 236, 24 - d * lx * 12, d * 92, 116], '#fffdf4', 8); disc(x, -lx * 12, -34, 190, INK, 0);
    x.save(); x.translate(lx * 24, ly * 15); x.rotate((q.tilt || 0) + lx * 0.05 + 0.012 * sin(t * 0.7)); const P1 = () => { x.beginPath(); for (let i = 0; i <= 26; i++) { const a = (i / 26) * TAU, w = 1 + 0.022 * SL.Doodle.rnd(i % 26, 6); x[i ? 'lineTo' : 'moveTo'](cos(a) * 172 * w, sin(a) * 214 * w); } x.closePath(); }; P1(); x.fillStyle = '#ffffff'; x.fill(); x.save(); x.clip(); const s = x.createRadialGradient(-50 + lx * 60, -70, 60, 0, 0, 260); s.addColorStop(0, 'rgba(120,96,80,0)'); s.addColorStop(1, 'rgba(120,96,80,0.34)'); x.fillStyle = s; x.fillRect(-240, -260, 480, 520); for (const y of [-118, 122]) line(x, [-104, y, -20, y - 9, 96, y - 5], 5, 'rgba(28,27,31,0.24)');
    // (it's paper. You can see the grain of it)
    for (let i = 0; i < 26; i++) line(x, [SL.Doodle.rnd(i, 1) * 170, SL.Doodle.rnd(i, 2) * 210, SL.Doodle.rnd(i, 1) * 170 + 16, SL.Doodle.rnd(i, 2) * 210 + 5 * SL.Doodle.rnd(i, 3)], 2, 'rgba(120,96,80,0.2)'); x.restore(); x.lineWidth = 10; x.strokeStyle = INK; x.lineJoin = 'round'; P1(); x.stroke();
    pen(x, 50, RED); x.beginPath(); x.moveTo(-138 + lx * 14, 86 + ly * 8); x.quadraticCurveTo(lx * 34, ly * 20, 142 + lx * 14, -92 + ly * 8); x.stroke(); pen(x, 9, 'rgba(255,255,255,0.3)'); x.beginPath(); x.moveTo(-120 + lx * 14, 62 + ly * 8); x.quadraticCurveTo(-6 + lx * 34, -18 + ly * 20, 118 + lx * 14, -96 + ly * 8); x.stroke();
    // where MIXUP got him
    poly(x, [30, 12, 58, 40, 46, 58, 88, 96, 60, 84, 66, 118, 40, 66, 48, 48], BLACK, 5); for (let i = 0; i < 3; i++) { const u = (t * 0.2 + i * 0.36) % 1, X = [64, 86, 50][i], Y = [112, 92, 60][i], l = 74 * Math.min(1, u * 1.7) * (1 - U.clamp((u - 0.75) * 4, 0, 1)); line(x, [X, Y, X + 1, Y + l], 6 - u * 2, BLACK); disc(x, X + 1, Y + l + 330 * Math.pow(U.clamp((u - 0.55) / 0.45, 0, 1), 2), 7, BLACK); }
    x.restore(); x.restore();
  };
  /** he asks, and it's up to you. Says which one it was */
  const ask = function* (S, items) { if (S.skipping) return items[0].id; let got = null; const M = new UI.Menu(items, { x: 640, y: 508, w: 380, h: 50, gap: 10, accent: [RED, '#7a0d14'] }), was = S.screenFx; yield* S.wait(0.2); S.screenFx = (ctx) => { M.draw(ctx); }; yield* S.wait(0.2); while (!got && !S.skipping) { const it = M.update(S.dt); if (it) got = it.id; yield; } S.screenFx = was; S.snd('select', 0.6); return got || items[0].id; };

  /** how he'd have it end: everybody's name, and a line through every one of them */
  const CAST = [['MANO', 'He clapped.'], ['VOLT', 'Late.'], ['GRUDU', 'A hill.'], ['SUPERIOR', 'Too loud.'], ['TEMPO', 'She knew.'], ['SOMNI', 'Asleep.'], ['GLYPH', 'Unfinished.'], ['JUKO', 'Slow.'], ['MASQUE', 'Forgot her line.'], ['MAREN', 'She let go.'], ['BIT', 'Small.'], ['RUMBLE', 'Later.'], ['[sic]', 'My brother.'], ['CRYONYX', '...'], ['FERN', 'Green.'], ['SOLIS', 'Good night.'], ['SIKLE', 'Clean.'], ['BIGSWORD', 'Finished.'], ['KURTORA', 'Never finished.'], ['NYX', 'A shadow.'], ['BRINGER', 'Never wrote back.'], ['ENTROPY', 'Noise.'], ['MIXUP', 'Nobody.']];
  const theEnd = function* (S) {
    let done = 0; const fell = (ctx, str, x, y, s, col, al) => { ctx.font = s + 'px ' + F.FELL; ctx.textAlign = al || 'center'; ctx.fillStyle = col || INK; ctx.fillText(str, x, y); return ctx.measureText(str).width; };
    yield* S.big({ dur: 21.5, min: 4.5, draw(ctx, t) {
      ctx.fillStyle = '#fbf8f0'; ctx.fillRect(-400, -400, 2080, 1520); const u = Math.max(0, t - 3.6), off = Math.min(1905, 165 * u * Math.min(1, 0.4 + u * 0.3)), Y = (y) => y - off; ctx.strokeStyle = 'rgba(90,140,205,0.2)'; ctx.lineWidth = 2; ctx.beginPath(); for (let y = -(off % 44); y < 760; y += 44) { ctx.moveTo(-400, y); ctx.lineTo(1680, y); } ctx.stroke();
      ctx.globalAlpha = U.clamp((t - 0.5) / 1.4, 0, 1); { const w = fell(ctx, 'The End', 640, Y(388), 128); fell(ctx, '.', 640 + w / 2 + 14, Y(388), 128, RED); } ctx.globalAlpha = 1; if (Y(760) < 760) fell(ctx, 'with', 640, Y(760), 34, '#8d8894');
      CAST.forEach(([n, w], i) => { const y = Y(840 + i * 46); if (y < -40 || y > 770) return; const W = fell(ctx, n, 610, y, 38, INK, 'right'); fell(ctx, w, 670, y, 32, '#6b6560', 'left'); const k = U.clamp((590 - y) / 40, 0, 1); if (k > 0) { line(ctx, [604 - W, y - 11 + SL.Doodle.rnd(i, 2) * 3, 604 - W + (W + 14) * k, y - 13 + SL.Doodle.rnd(i, 4) * 3], 6, RED); if (done <= i) { done = i + 1; SL.Audio.play('slice', 0.26, 1.2 + (i % 4) * 0.12); } } });
      const E = 840 + CAST.length * 46 + 70; if (Y(E) < 780) { fell(ctx, 'written by', 610, Y(E), 32, '#8d8894', 'right'); const W = fell(ctx, 'E. R. Rata', 670, Y(E), 38, INK, 'left'), k = U.clamp((560 - Y(E)) / 40, 0, 1); if (k > 0) line(ctx, [662, Y(E) - 12, 662 + (W + 16) * k, Y(E) - 14], 6, RED); fell(ctx, 'corrected by', 610, Y(E + 60), 32, '#8d8894', 'right'); fell(ctx, 'Obelus', 670, Y(E + 60), 38, INK, 'left'); fell(ctx, 'read by', 610, Y(E + 300), 32, '#8d8894', 'right'); }
      // it won't go through that one
      const Z = Y(E + 300); if (Z < 760) { fell(ctx, 'you', 670, Z, 52, INK, 'left'); const v = t - 17.2; if (v > 0) { const k = Math.min(1, v / 0.12), j = v < 1.6 ? sin(v * 70) * 3 * (1 - v / 1.6) : 0; line(ctx, [-60, Z - 10 + j, 60 + 594 * k, Z - 13 + j], 7, RED); if (done < 99 && k >= 1) { done = 99; SL.Audio.play('clang', 0.7, 0.8); SL.Audio.play('slash', 0.6, 0.7); } if (v > 0.12) for (let i = 0; i < 5; i++) disc(ctx, 654 + cos(2.4 + i * 0.5) * v * 190, Z - 13 - sin(2.4 + i * 0.5) * v * 150 + v * v * 520, 4 - (i % 2), RED); } }
      if (t < 0.6) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - t / 0.6; ctx.fillRect(-400, -400, 2080, 1520); ctx.globalAlpha = 1; } if (t > 21) { ctx.fillStyle = '#000'; ctx.globalAlpha = (t - 21) * 2; ctx.fillRect(-400, -400, 2080, 1520); ctx.globalAlpha = 1; }
    } });
    // there's only the one thing to press
    if (S.skipping) return; let n = 0, u = 0, M = null; const say = ['CLOSE THE BOOK', 'don\'t.', 'not yet.'], mk = () => { M = new UI.Menu([{ label: say[n], id: 'x' }], { x: 640, y: 410, w: 400, h: 56, accent: n ? ['#29d3d3', '#0f6a6a'] : [RED, '#7a0d14'] }); }; mk();
    const T = { dur: 1e9, min: 1e9, step(dt) { u += dt; if (u < 0.5) return; if (M.update(dt)) { n++; u = n > 2 ? -9 : 0; if (n > 2) { S.top = null; return; } SL.Audio.play('mxblip', 0.7, 0.7); SL.Audio.play('crackle', 0.5, 1.4); mk(); } }, draw(ctx, t) { ctx.fillStyle = '#0c0b10'; ctx.fillRect(-400, -400, 2080, 1520); ctx.globalAlpha = Math.min(1, t * 1.6); fell(ctx, 'The End.', 640, 330, 62, n ? 'rgba(232,226,242,0.4)' : '#e8e2f2'); const j = n && u < 0.4 ? (0.4 - u) * 60 : 0; if (j) for (const [d, c] of [[-1, 'rgba(41,211,211,0.8)'], [1, 'rgba(255,59,107,0.8)']]) { ctx.save(); ctx.translate(d * j, SL.Doodle.rnd(Math.floor(u * 40), 3) * 6); ctx.fillStyle = c; ctx.fillRect(440, 410 + j * d, 400, 5); ctx.fillRect(460, 446 - j, 360, 8); ctx.restore(); } M.draw(ctx); ctx.globalAlpha = 1; } }; yield* S.big(T);
  };

  // ---------------- on the other side of it ----------------
  /** everything goes black except for him */
  const nowhere = (S) => { S.redraw = 1; S.barC = '#08080c'; return ST.ent(S.m, { layer: 'back', draw(ctx, m) { m.cam.screen(ctx); ctx.fillStyle = '#08080c'; ctx.fillRect(-400, -400, 2080, 1520); m.cam.world(ctx); const n = S.q; K.glow(ctx, n.x, n.y - 60, 330, '41,211,211', 0.16); } }); };
  /** whoever's still in your head: outlines, a little way off */
  const kept = (S, L) => { const P1 = L.map(([id, x, y, pose, s]) => { const d = ST.def(id), p = new SL.Puppet(d, (d.tall || 1) * s); p.snap(ST.G[pose] || ST.G.stand); p.resetRoot = true; p.place(x, y, x < S.q.x ? 1 : -1, true); p.update(1 / 60); return { d, J: SL.snapJ(p.J), t0: abs(x - S.q.x) * 0.0016, s, x }; }); return ST.ent(S.m, { layer: 'back', k: 0, off: 0, draw(ctx) { for (const q of P1) { const a = U.clamp((this.t - q.t0) * 1.2, 0, 1) * (this.off ? U.clamp(1 - (this.t - this.off) * 1.4, 0, 1) : 1); if (a <= 0) continue; ctx.save(); ctx.translate(0, 4 * sin(this.t * 1.1 + q.x)); SL.drawSil(ctx, q.J, q.d.id === 'mixup' || q.d.id === 'masque' || q.d.id === 'tempo' ? '#cfcbd8' : q.d.colors.light, (q.d.style.width || 6) * q.s + 7, 0.62 * a, false); SL.drawSil(ctx, q.J, '#08080c', (q.d.style.width || 6) * q.s + 0.6, a, false); ctx.restore(); } } }); };
  const DOT = '#101010', dots8 = (ctx, str, x, y, s, col, al) => { ctx.font = s + 'px ' + F.PIX; ctx.textAlign = al || 'center'; ctx.lineJoin = 'miter'; ctx.lineWidth = s * 0.34; ctx.strokeStyle = DOT; ctx.strokeText(str, x, y); ctx.fillStyle = col; ctx.fillText(str, x, y); };


  // =====================================================================
  // THE LAST THING THERE IS TO CORRECT
  // =====================================================================
  /** in her own hand. She's nine: the S is the wrong way round */
  const LET = [[[6, 10, 18, 2, 32, 8, 32, 22, 18, 30, 4, 38, 5, 53, 20, 60, 36, 52]], [[0, 5, 40, 2], [20, 5, 19, 60]], [[36, 3, 7, 5, 7, 59, 38, 57], [7, 31, 30, 29]], [[0, 5, 40, 2], [20, 5, 19, 60]]];
  /** k: how many letters of it there are so far, 0..4 */
  const child = (x, X, Y, s, k, col, w) => { x.save(); x.translate(X, Y); x.scale(s, s); for (let i = 0; i < 4; i++) { const kk = U.clamp(k - i, 0, 1); if (kk <= 0) break; const L = LET[i]; let left = kk * L.reduce((q, p) => q + p.length / 2 - 1, 0); x.save(); x.translate(i * 54 + SL.Doodle.rnd(i, 4) * 3, SL.Doodle.rnd(i, 7) * 5); x.rotate(SL.Doodle.rnd(i, 2) * 0.09); pen(x, w || 8, col || BLACK); for (const p of L) { if (left <= 0) break; x.beginPath(); x.moveTo(p[0], p[1]); for (let j = 1; j < p.length / 2 && left > 0; j++) { const u = Math.min(1, left); x.lineTo(U.lerp(p[j * 2 - 2], p[j * 2], u), U.lerp(p[j * 2 - 1], p[j * 2 + 1], u)); left -= 1; } x.stroke(); } x.restore(); } x.restore(); };
  /** what it says, right across the page, and what he's done to it. ink: the word's back; dots; marg: what's in the margin; .strike() rules a line through it, .drop() has it fall off */
  const skyline = (S) => {
    const sz = 116, X = 1010, Y = -396, A = 'This is ', N = 'not', Z = ' the end.', c = SL.Game.ctx; c.save(); c.font = sz + 'px ' + F.FELL; const a = c.measureText(A).width, n = c.measureText(N).width, z = c.measureText(Z).width; c.restore(); const x0 = X - (a + n + z) / 2, g0 = x0 + a, g1 = g0 + n, my = Y - sz * 0.27;
    return ST.ent(S.m, { layer: 'back', X, Y, my, gx: (g0 + g1) / 2, n: Math.floor((n + 14) / 17), ink: 0, dots: 0, marg: 0, bar: 0, rules: [{ t: 9, f: null }], strike() { this.rules.push({ t: 0, f: null }); }, drop(i) { const r = this.rules[i === undefined ? this.rules.length - 1 : i]; r.f = 0; }, update(dt) { this.t += dt; for (const r of this.rules) { r.t += dt; if (r.f !== null) r.f += dt; } this.rules = this.rules.filter((r) => r.f === null || r.f < 5); }, draw(ctx) {
      ctx.font = sz + 'px ' + F.FELL; ctx.textAlign = 'left'; ctx.fillStyle = S.m.as.night > 0.5 ? '#d9d2c4' : INK; ctx.fillText(A, x0, Y); ctx.fillText(Z, g1, Y); ctx.globalAlpha = 0.2 + 0.8 * this.ink; ctx.fillText(N, g0, Y - sin(Math.PI * U.clamp(this.ink, 0, 1)) * 16); ctx.globalAlpha = 1;
      for (let i = 0; i < Math.min(this.n, this.dots); i++) disc(ctx, g0 - 4 + i * 17, Y + 27, 5.6 + (i === this.dots - 1 ? 2 : 0), GREEN); if (this.marg > 0) child(ctx, x0 - 296, Y - 84, 1.25, this.marg, S.m.as.night > 0.5 ? '#f6f3ec' : BLACK, 9);
      for (const r of this.rules) { const k = U.clamp(r.t / 0.08, 0, 1), f = r.f; ctx.save(); if (f !== null) { const T = Math.sqrt((2 * (-my - 9)) / 1900), u = Math.min(f, T), b = f > T ? Math.max(0, 0.34 * (f - T) * 900 - 950 * (f - T) * (f - T)) : 0; ctx.globalAlpha = U.clamp((5 - f) * 1.4, 0, 1); ctx.translate((g0 + g1) / 2, my + 950 * u * u - b); ctx.rotate(0.55 * sin(Math.min(1, u / T) * Math.PI)); ctx.translate(-(g0 + g1) / 2, -my); if (f > T && !r.hit) { r.hit = 1; S.snd('clang', 1, 0.7); S.shake(6); } } line(ctx, [g0 - 26, my + 5, U.lerp(g0 - 26, g1 + 26, k), U.lerp(my + 5, my - 6 + this.bar * 12, k)], 15, RED); ctx.restore(); }
    } });
  };
  /** she's holding her breath. q.k: how much of it */
  const cheeks = (V, q) => { V.over = (ctx, pup, J) => { if (q.k <= 0) return; for (const d of [-1, 1]) disc(ctx, J.head.x + J.fw.x * (3 + d * 6), J.head.y + 4, 5.2 * q.k, q.k > 1.05 ? U.mix('#f3a9b4', '#e23b52', (q.k - 1.05) * 2.6) : '#f3a9b4', 2.2); }; };
  /** what she writes with: about two inches of it */
  const stub = (V) => { V.over = (ctx, pup, J) => { const h = J.hF, a = Math.atan2(h.y - J.eF.y, h.x - J.eF.x) + 0.5 * V.f; line(ctx, [h.x - cos(a) * 8, h.y - sin(a) * 8, h.x + cos(a) * 13, h.y + sin(a) * 13], 8, INK); line(ctx, [h.x - cos(a) * 7, h.y - sin(a) * 7, h.x + cos(a) * 10, h.y + sin(a) * 10], 4.4, '#d99a4a'); line(ctx, [h.x + cos(a) * 13, h.y + sin(a) * 13, h.x + cos(a) * 19, h.y + sin(a) * 19], 4, BLACK); }; };
  /** how it's coming along, along the bottom of the screen. W.k: 0..1 */
  const slip = (S, W) => { const was = S.screenFx; S.screenFx = (ctx, t) => { if (was) was(ctx, t); const m = S.m; if (m.phase === 'scene' || !m.hudK) return; ctx.save(); ctx.translate(640, 664 + (1 - m.hudK) * 120); ctx.rotate(-0.02); poly(ctx, [-132, -42, 128, -46, 134, 40, -126, 44], '#fffef6', 4); line(ctx, [-124, 28, 126, 25], 1.6, 'rgba(90,140,205,0.5)'); for (let i = 0; i < 4; i++) { const on = W.k * 4 - i; if (on > 0 && on < 1) { ctx.fillStyle = 'rgba(44,155,82,0.16)'; ctx.fillRect(-106 + i * 54, -36, 50, 72); } if (on < 1) for (let j = 0; j < 5; j++) disc(ctx, -98 + i * 54 + j * 8, 33, 1.6, 'rgba(28,27,31,0.35)', 0); } child(ctx, -102, -31, 0.94, W.k * 4, BLACK, 8); ctx.restore(); }; return () => { S.screenFx = was; }; };
  /** the register: whoever's being asked for, and you, saying it for them */
  const register = (S) => ST.ent(S.m, { layer: 'front', name: '', k: 0, on: 1, here: 0, n: 0, dull: 0, say: '', off: 1, update(dt) { this.t += dt; this.k = U.damp(this.k, this.on && this.name ? 1 : 0, 9, dt); }, draw(ctx, m) {
    if (this.k < 0.02) return; const u = this.t - (this.at || 0), touch = SL.Input.touchMode; m.cam.screen(ctx); ctx.save(); ctx.translate(640, 146 - (1 - this.k) * 190); ctx.font = '700 60px ' + F.NEAT; const w = Math.max(300, ctx.measureText(this.name).width + 90); ctx.rotate(-0.012 + 0.02 * SL.Doodle.rnd(this.n, 3)); poly(ctx, [-w / 2, -48, w / 2 - 6, -52, w / 2, 46, -w / 2 + 8, 50], '#fffef6', 4.5); line(ctx, [-w / 2 + 14, 24, w / 2 - 14, 21], 1.8, 'rgba(90,140,205,0.5)'); ctx.textAlign = 'center'; ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -60, w * Math.min(1, u * 5), 130); ctx.clip(); ctx.fillStyle = '#2d5f82'; ctx.fillText(this.name, 0, 16); ctx.restore();
    if (this.here) { const h = this.t - this.here, n = Math.min(Math.floor(h * 60), Math.floor((w - 60) / 14)); for (let i = 0; i < n; i++) disc(ctx, -w / 2 + 34 + i * 14, 33, 4 + 2 * Math.max(0, 1 - abs(h * 60 - i) * 0.2), GREEN, 0); const k = U.ease.outBack(U.clamp(h / 0.18, 0, 1)); ctx.save(); ctx.translate(w / 2 + 12, 34); ctx.rotate(-0.1); ctx.scale(k, k); ctx.font = '700 50px ' + UI.HAND; ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = '#ffffff'; ctx.strokeText('here', 0, 0); ctx.fillStyle = GREEN; ctx.fillText('here', 0, 0); ctx.restore(); }
    ctx.restore(); if (!this.off && this.say) { const T = touch ? 'TAP' : 'J', kw = touch ? 74 : 48, b = 3 * abs(sin(this.t * 6)); ctx.font = '700 38px ' + UI.HAND; const tw = ctx.measureText(this.say).width, X = 640 - (tw + kw + 16) / 2; rect(ctx, X, 218 + b, kw, 46, '#fffdf4', 4); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.font = '700 30px ' + UI.FONT2; ctx.fillText(T, X + kw / 2, 251 + b); ctx.font = '700 38px ' + UI.HAND; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = '#ffffff'; ctx.strokeText(this.say, X + kw + 16, 254); ctx.fillStyle = GREEN; ctx.fillText(this.say, X + kw + 16, 254); } m.cam.world(ctx);
  } });
  const NOTE = [0.75, 0.84, 0.94, 1.0, 1.125, 1.26, 1.5, 1.68, 1.89, 2, 2.25, 2.52, 3];
  /** she reads it out, and you say it */
  const call = function* (S, R, name) { R.name = name; R.at = R.t; R.here = 0; R.say = 'HERE'; R.off = 0; S.snd('pluck', 0.5, 0.9); yield* S.wait(0.3); while (!S.skipping && !S.tap()) yield; R.here = Math.max(0.01, R.t); R.off = 1; const p = NOTE[Math.min(NOTE.length - 1, R.n++)]; S.snd('chime', 1, p); S.snd('ching', 0.35, p); S.shake(3); };
  /** and there they are: black first, and then all of them. o: { x, y, f, pose, h: the hole they left, floor } */
  const comes = function* (S, id, o) { const h = o.h, m = S.m; if (h) { if (S.skipping) h.dead = true; else ST.fx.fill(m, h); } yield* S.wait(0.16); const a = S.a(id, { extra: true, x: o.x, y: o.y || 0, f: o.f || -1 }); if (o.pose) a.pose(o.pose, 300); a.flash(0.16); S.snd('pop', 0.7, 0.8); if (!S.skipping) { FX.ring(o.x, (o.y || 0) - 60, { r0: 10, r1: 130, life: 0.4, color: '44,155,82', w: 7 }); ST.fx.splat(o.x, (o.y || 0) - 50, 8, { m, col: BLACK, v: 0.8 }); } return a; };
  /** the page as he's left it: eight holes, and two more, and everything that was on his list */
  const leftover = (S, o) => { const m = S.stage('blank', Object.assign({ x: 1000, z: 0.86, props: [['gate', 1660]], in: 'keep' }, o)), H = eight(S); H.mixup = S.hole('mixup', 1118, -1, 'knees'); H.entropy = S.hole('entropy', 1032, -1, 'pointDown'); letters(S, 930, -40, 110, 1); const D = dieAt(S, 1068, -13, 1), n = fixed(S.a('shin', { x: 1616, f: -1 })), V = S.a('neve', { x: 1702, f: -1 }), sky = skyline(S); ST.sword(S, 1572); return { m, H, D, n, V, sky }; };


  // =====================================================================
  // THE MARK AT THE BOTTOM: everybody takes a turn, and then everybody takes the weight
  // =====================================================================
  /** how much of him there is left when each of them's done */
  const SHARE = [1, 0.835, 0.67, 0.505, 0.34, 0.172, 0.012];
  const giant = (S) => { const f = S.m.boss; return f && !f.gone ? f.B : null; };
  /** one of them has a go at him. i: which turn it is */
  const leg = function* (S, i, o) { const m = S.m, B = giant(S); if (B) { B.pose1 = null; B.f.hp = B.f.hpGhost = Math.round(B.f.maxHp * SHARE[i]); B.next(SHARE[i + 1], i); } S.q.dmgMult = (o && o.dmg) || 1.7; yield* S.boss('dagger', ST.bosses.dagger, Object.assign({ x: 620, at: 930, w: 1260, share: SHARE[i], until: SHARE[i + 1], seg: i, stay: true, calm: 0.25 }, o)); m.as.nightT = 1; };
  /** between turns: he stands off to one side, and there's whoever's just been fighting. Gives back where they are, and which way he is from them */
  const between = (S) => { const q = S.q, a = S.a(q.def.id), x = U.clamp(q.x, 620, 1250), d = x < 930 ? 1 : -1, B = giant(S); a.at(x, 0, d); a.rest(300); if (B) { let t = 0; B.pose1 = (dt) => { t += dt; B.kx = 3; B.to(390 + 12 * sin(t * 2), 0.07 * sin(t * 1.3), 4, 5); B.drive(dt, x + d * 520); }; } S.wide(x + d * 130, 0.92, 4); return { a, x, d }; };
  /** and off goes one, and on goes the other */
  const swap = (S, id) => { const q = S.q, was = q.def.id, x0 = q.x, n = S.acts[id], x = n ? n.x : x0, f = n ? n.f : q.facing; if (n) S.out(id); become(S, id, { full: true, x, f, inv: 1.6 }); if (S.skipping) return; const g = S.a(was, { extra: true, x: x0, f: -f }); g.go(x0 - f * 1500, 760); S.fork((function* () { yield* S.wait(1.7); if (S.acts[was] === g) S.out(was); })()); };
  /** who's in the ice, under whoever get() says it is */
  const beneath = (S, get) => { const p = new SL.Puppet(ST.def('cryonyx'), 1); return ST.ent(S.m, { layer: 'back', a: 0, on: 1, has: 0, update(dt) { this.t += dt; this.a = U.damp(this.a, this.on, 2.4, dt); const g = get(); this.has = !!g; if (!g) return; p.bladeA = 0; p.set(g.pup.pose, 60); p.place(g.x, Math.min(0, g.y), g.facing || g.f || 1, g.y > -2); p.update(dt); }, draw(ctx) { if (this.a < 0.02 || !this.has) return; const v = S.m.cam.view(); ctx.save(); ctx.beginPath(); ctx.rect(v.x0 - 10, 3, v.x1 - v.x0 + 20, 400); ctx.clip(); ctx.translate(0, 7); ctx.scale(1, -0.94); p.draw(ctx, { alpha: 0.85 * this.a }); ctx.restore(); } }); };
  /** hands up. k: 0 stood right up under it, 1 nearly on the floor */
  const under = (k, o, hd) => { const P1 = [0.02 + 0.26 * k, (hd || -0.12) + 0.3 * k, 2.95 - k, 0.15 + 1.05 * k, -2.95 + k, -0.15 - 1.05 * k, 0.12 + 1.2 * k, -0.08 - 2 * k, -0.18 - 0.2 * k, -0.06 - 1.5 * k]; for (let i = 0; i < SL.NP; i++) o[i] = P1[i] || 0; return o; }, REACH = {};
  const reach = (a) => REACH[a.def.id + a.scale] || (REACH[a.def.id + a.scale] = (() => { const p = new SL.Puppet(a.def, a.scale), o = new Array(SL.NP).fill(0), L = []; for (let i = 0; i <= 8; i++) { p.snap(under(i / 8, o).slice()); p.resetRoot = true; p.place(0, 0, 1, true); p.update(1 / 60); L.push(-(p.J.hF.y + p.J.hB.y) / 2); } return L; })());
  /** the last line there is: right across, and coming down. It's resting on him, and on whoever else has got hold of it. y: how high it is in the middle */
  const LX = 1000, lastLine = (S) => ST.ent(S.m, { layer: 'front', y: 1500, j: 0, k: 0, flat: 0, at(x) { return this.flat ? this.y : 204 + ((x - 1660) * (204 - this.y)) / 660; }, draw(ctx) {
    if (this.off || this.y > 1300) return; const v = S.m.cam.view(), h = this.k ? U.lerp(1500, 168, U.ease.out(this.k)) : 0, x0 = h ? Math.max(v.x0 - 60, LX - h) : v.x0 - 60, x1 = h ? Math.min(v.x1 + 60, LX + h) : v.x1 + 60, jj = this.j ? U.rand(-this.j, this.j) : 0, a = -this.at(x0) + jj, b = -this.at(x1) + jj; ctx.globalAlpha = 0.16; ctx.fillStyle = '#000'; if (!this.k) ctx.fillRect(x0, 0, x1 - x0, 16); ctx.globalAlpha = 1;
    pen(ctx, 45, INK); ctx.beginPath(); ctx.moveTo(x0, a); ctx.lineTo(x1, b); ctx.stroke(); pen(ctx, 34, this.col || RED); ctx.beginPath(); ctx.moveTo(x0, a); ctx.lineTo(x1, b); ctx.stroke(); pen(ctx, 5, 'rgba(255,255,255,0.38)'); ctx.beginPath(); ctx.moveTo(x0, a - 9); ctx.lineTo(x1, b - 9); ctx.stroke();
  } });
  /** somebody runs in and gets their hands under it */
  const lifts = (S, LN, id, x, hd) => { const a = S.a(id), L = reach(a), fly = id === 'superior', tmp = []; const get = () => { a.y = 0; a.loop((o, t) => { const h = LN.at(a.x) - 21; let k = 0; while (k < 8 && L[Math.min(8, Math.floor(k) + 1)] > h) k++; k = k < 8 && L[k] > h ? k + (L[k] - h) / Math.max(1, L[k] - L[k + 1]) : k; if (h >= L[0]) k = 0; under(U.clamp(k / 8, 0, 1), o, hd); for (const i of [0, 2, 4]) o[i] += 0.02 * sin(t * 37 + i + a.x); if (fly) { a.y = -Math.max(0, h - L[0]); o[6] = 0.2; o[7] = -0.5; o[8] = -0.1; o[9] = -0.4; } }, 26); a.f = a.x < LX ? 1 : -1; }; void tmp; if (S.skipping || abs(a.x - x) < 8) { a.at(x, 0); get(); return a; } a.go(x, 720); S.fork((function* () { yield* S.until(() => !a.moving, 3); a.x = x; get(); S.snd('thunk', 0.6, 0.9 + 0.2 * Math.random()); S.shake(4); if (!S.skipping) FX.dust(x, 0, 5); })()); return a; };
  const planted = ST.planted;
  /** and the world comes back: out from the middle, all of it at once. r: how far it's got */
  const worldBack = (S, x, y) => ST.ent(S.m, { layer: 'back', r: 0, draw(ctx, m) {
    if (this.r < 2) return; const v = m.cam.view(), w = v.x1 - v.x0 + 80, X = v.x0 - 40, t = this.t; ctx.save(); if (this.r < 2400) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = this.r * (1 + 0.05 * sin(a * 7 + t * 2) + 0.03 * sin(a * 13)); ctx[i ? 'lineTo' : 'moveTo'](x + cos(a) * r, y + sin(a) * r); } ctx.closePath(); ctx.clip(); }
    const g = ctx.createLinearGradient(0, -900, 0, 0); g.addColorStop(0, '#6fbfe8'); g.addColorStop(0.55, '#bfe6f2'); g.addColorStop(1, '#fff1cf'); ctx.fillStyle = g; ctx.fillRect(X, -1700, w, 1702); K.glow(ctx, 1420, -560, 330, '255,236,170', 0.9); disc(ctx, 1420, -560, 58, '#ffd95a', 5);
    const par = (k) => (m.cam.x - 1000) * k; for (const [k, h, col, sd] of [[0.5, 250, '#a9cfd6', 1], [0.34, 160, '#8fc49a', 4], [0.16, 84, '#6fae62', 9]]) { ctx.beginPath(); ctx.moveTo(X, 4); for (let i = -2; i <= 30; i++) { const xx = i * 110 + par(k); ctx.lineTo(xx, -h - 60 * sin(i * 0.9 + sd) - 34 * sin(i * 2.1 + sd * 3)); } ctx.lineTo(X + w + 900, 4); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); pen(ctx, 3, 'rgba(28,27,31,0.3)'); ctx.stroke(); }
    for (let i = 0; i < 6; i++) { const cx = 200 + i * 330 + par(0.6) + 14 * sin(t * 0.3 + i), cy = -640 + 70 * SL.Doodle.rnd(i, 3), s = 1 + 0.4 * SL.Doodle.rnd(i, 5); for (const [dx, dy, r] of [[-44, 6, 26], [-10, -10, 38], [32, -2, 30], [64, 8, 20]]) disc(ctx, cx + dx * s, cy + dy * s, r * s, '#ffffff', 0); }
    ctx.fillStyle = '#5fa650'; ctx.fillRect(X, 0, w, 800); ctx.fillStyle = '#4b8a40'; ctx.fillRect(X, 26, w, 800); ctx.fillStyle = '#3d7336'; ctx.fillRect(X, 92, w, 800); line(ctx, [X, 0, X + w, 0], 5, INK); const i0 = Math.floor(X / 46); for (let i = i0; i < i0 + w / 46 + 1; i++) { const gx = i * 46 + 18 * SL.Doodle.rnd(i, 2), wv = 3 * sin(t * 2 + i); line(ctx, [gx, 0, gx + 3 + wv, -12 - 5 * SL.Doodle.rnd(i, 4)], 3, '#3d7336'); if (i % 3 === 0) { const c = ['#ffffff', '#ffd95a', '#f3a9b4', '#b9a2ee', '#8fd0ef'][abs(i) % 5]; line(ctx, [gx + 14, 0, gx + 14 + wv, -20], 2.6, '#3d7336'); disc(ctx, gx + 14 + wv, -23, 5.4, c, 2.2); } }
    for (const q of m.arena.props) if (!q.gone && K.props[q.n]) { ctx.save(); ctx.translate(q.x, q.y || 0); ctx.scale((q.s || 1) * (q.f || 1), q.s || 1); if (q.n === 'grudu') { ctx.beginPath(); ctx.rect(-900, -1400, 1800, 1400 - (q.y || 0) / (q.s || 1)); ctx.clip(); } K.props[q.n](ctx, q, t, m.as); ctx.restore(); } ctx.restore();
    if (this.r < 2400) { pen(ctx, 9, 'rgba(255,255,255,0.9)'); ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = this.r * (1 + 0.05 * sin(a * 7 + t * 2) + 0.03 * sin(a * 13)); ctx[i ? 'lineTo' : 'moveTo'](x + cos(a) * r, y + sin(a) * r); } ctx.stroke(); }
  } });
  /** him, at the foot of the page. He's got something to add */
  const footnote = (S, text, o) => { const N0 = { t: 0, a: 0, on: 1, n: 0 }, L = '†', was = S.screenFx; const f = (ctx, t) => { if (was) was(ctx, t); const dt = U.clamp(t - (N0.l === undefined ? t : N0.l), 0, 9); N0.l = t; N0.a = U.damp(N0.a, N0.on, 6, dt); if (N0.a < 0.01) return; N0.t += dt; const n = Math.floor(N0.t * 34); if (n > N0.n && n <= text.length) { N0.n = n; if (n % 3 === 0) S.snd('tick', 0.12, 1.4); } ctx.save(); ctx.globalAlpha = N0.a; ctx.textAlign = 'left'; ctx.font = 'italic 29px ' + F.FELL; const w = ctx.measureText(text).width, x = 640 - w / 2, y = 699; ctx.fillStyle = '#ff5a52'; ctx.font = '700 34px ' + F.FELL; ctx.fillText(L, x - 26, y - 3 + 1.5 * sin(t * 2)); ctx.font = 'italic 29px ' + F.FELL; ctx.fillStyle = '#f4ead9'; ctx.fillText(text.slice(0, S.skipping ? 999 : n), x, y); ctx.restore(); }; S.screenFx = f; return { get full() { return N0.t * 34 > text.length + (o && o.pad ? o.pad : 14); }, end() { N0.on = 0; S.screenFx = f; } }; };


  ST.add({
    id: 'stet', name: 'STET', kanji: '生', col: '#2c9b52', who: ['mixup', 'null'], nine: true,
    note: 'there\'s one page left. | i\'m going to need you for this one. you, i mean. not the one you\'re playing.',
    after: 'thanks for holding it up.',
    lost: ['mixup'],
    parts: [
      { id: 'a', name: 'Anybody you like', *run(S) {
        yield* S.card(); named(false);
        const m = S.stage('blank', { as: 'mixup', x: 1800, z: 0.8, props: [['gate', 1660]] }), X = S.a('mixup', { x: 1806, f: -1 }), Q = S.a('obelus', { x: 760, f: 1, pose: 'sit' }), H = eight(S), n = fixed(S.a('shin', { x: 1616, f: -1 })), V = S.a('neve', { x: 1702, f: -1 }); S.q.mxCore = new Set(Object.keys(S.q)); S.q.mxCore.add('mxCore'); ST.sword(S, 1572); void H; void n; V.pup.fx.both = true; X.hide(); X.mouthOnly = true;
        const puff = { k: 1 }; V.over = (ctx, pup, J) => { if (!puff.k) return; for (const d of [-1, 1]) disc(ctx, J.head.x + J.fw.x * (3 + d * 6), J.head.y + 4, 5.2, '#f3a9b4', 2.2); }; S.wide(1130, 0.8).cut(); yield* S.fadeIn(2.2); yield* S.wait(2.4); S.on(Q, 1.2, { k: 0.9, dx: 60 }); yield* S.wait(1.6);
        yield* S.say('obelus', 'It\'s quiet.', { size: 25 }); yield* S.wait(1.5);
        yield* S.say('obelus', 'I\'d forgotten what that was like.', { size: 25 }); yield* S.wait(1.7);
        const knock = function* () { for (let i = 0; i < 3; i++) { S.snd('thunk', 1, 0.82); S.shake(2); yield* S.wait(0.27); } }; yield* knock(); Q.pose('listen', 5); yield* S.wait(1.1);
        yield* S.say('obelus', '...No.'); yield* S.wait(0.3); yield* knock(); yield* S.wait(0.4); Q.pose('stand', 6);
        yield* S.say('obelus', 'There\'s nobody left to ##knock.##'); S.on([V, n], 1.35, { k: 2, dx: 30 }); yield* S.wait(0.7);
        yield* S.say('mixup', 'It\'s only me.');
        yield* S.say('obelus', 'And who\'s me.', { at: { x: 210, y: 330 } }); X.show(); X.go(1758, 120); yield* S.until(() => !X.moving, 3); X.pose('hat', 9);
        yield* S.say('mixup', 'Anybody you like.'); X.rest(); yield* S.wait(0.3); X.look(V); X.pose('pointUp', 8); yield* S.wait(0.4);
        yield* S.act('mixup', 'There\'s somebody stood behind SHIN, holding her breath. He puts a finger to his lips. He hasn\'t got any lips.'); V.loop('wave'); yield* S.wait(0.9); V.rest(); X.f = -1; X.go(1330, 150); yield* S.wait(0.5); S.wide(1130, 0.95, 1.4);
        yield* S.act('mixup', 'He says "excuse me" to SHIN, going round him.'); Q.go(930, 130); yield* S.until(() => !X.moving && !Q.moving, 6); X.pose('stand', 8); yield* S.wait(0.3);
        yield* S.say('obelus', 'The fifth lock. | I have you down as beaten.', { pose: 'write' });
        yield* S.say('mixup', 'Oh, I ##was!## | Somebody came all that way to see me.', { pose: 'laugh' }); X.rest(); Q.pose('stand', 7);
        yield* S.say('obelus', 'And what was it that you ##did.##');
        yield* S.say('mixup', 'I answered the door. You\'d knock, and I\'d go. | And I\'d be somebody ##else.##', { pose: 'offer' }); S.on(Q, 1.5, { k: 1.4 }); yield* S.wait(1.7);
        yield* S.say('obelus', '...That was ##you.##');
        yield* S.say('obelus', 'Nine hundred years. I thought that I had the wrong ##house.##', { pose: 'think' }); S.on([X, Q], 1.12); X.pose('sad', 5);
        yield* S.say('mixup', 'All those people. | There was only ever the one of me.'); yield* S.wait(0.8);
        yield* S.say('obelus', 'Well. | I have the right one now.', { pose: 'stand' }); Q.pose('raise', 14); yield* S.wait(0.55); Q.pose('done', 60); ST.fx.rule(m, 970, -64, 1470, -58, { w: 11, grow: 0.06, life: 0.9 }); yield* S.crossOut('mixup', { ang: 0.12, t: 1.5 });
        yield* S.say('obelus', 'There.'); Q.rest(5); yield* S.wait(1.3);
        // the first name he ever took
        X.at(1330, 0, -1); turnInto(S, 1330, 0); const M = S.a('mano', { x: 1330, f: -1, pose: 'up' }); M.flash(0.2); for (const e of m.ents) if (e.def && e.def.id === 'mixup') e.dead = true; yield* S.wait(0.25); S.on(M, 1.7, { k: 8 });
        yield* S.say('mano', 'Did you ##SEE## that?! I was in ##TWO!##'); S.on([M, Q], 1.15); Q.pose('shock', 9); yield* S.wait(0.9);
        yield* S.say('obelus', '...I\'ve ##done## you.');
        yield* S.say('mano', 'You ##did!## Front row! I was the very ##first!## | Do it ##again!##', { pose: 'plead' }); Q.pose('raise', 12); yield* S.wait(0.5); Q.pose('done', 60); ST.fx.rule(m, 970, -64, 1720, -56, { w: 11, grow: 0.06, life: 0.9 }); S.snd('slash', 1.1, 0.75); S.shake(5); yield* S.wait(0.7); M.pose('think', 5); yield* S.wait(0.9); M.loop('clap'); yield* S.wait(1.3);
        yield* S.say('obelus', 'It won\'t ##take.##', { pose: 'stand' }); S.out('mano'); turnInto(S, 1330, 0); X.show(); X.pose('hips', 300);
        yield* S.say('mixup', 'You can\'t cross the same name out ##twice.##');
        yield* S.say('obelus', 'And how many of those have you ##got.##', { pose: 'write' }); X.rest();
        yield* S.say('mixup', 'How many have ##you## done?'); yield* S.wait(1.5); S.on(Q, 1.6, { k: 1.5 }); yield* S.wait(1);
        yield* S.say('obelus', '...Ah.'); S.on([X, Q], 1.05);
        yield* S.say('obelus', 'This is going to take all ##day.##', { pose: 'think' });
        yield* S.say('mixup', 'Oh, ##good.## | I\'ve brought a friend. He makes a ##noise.##', { pose: 'point' }); X.rest(); S.snd('slide', 0.9, 0.6);
        // and here he is
        const E = S.a('entropy', { x: 1140, y: -900, f: -1, pose: 'up' }), J = { y: -900, r: 0.3, v: 0, k: 'piano' }; const pno = ST.ent(m, { layer: 'back', draw(ctx) { if (this.off) return; SL.Junk.draw(ctx, J.k, 1140, J.y, J.r, 1.05, this.t); } }); S.wide(1140, 0.95, 7); while (J.y < 0 && !S.skipping) { J.v += 3400 * S.dt; J.y = Math.min(0, J.y + J.v * S.dt); J.r *= 0.97; E.at(1140, J.y - 116); yield; } J.y = 0; J.r = -0.07; E.at(1140, -116, -1); E.floor = -116; S.shake(18); for (const p of [0.5, 0.63, 0.75, 1.0]) S.snd('clang', 0.6, p); S.snd('crumble', 1); if (!S.skipping) { FX.dust(1140, 0, 16); FX.sparks(1140, -40, 16, '255,207,58', -Math.PI / 2, 3, 520); } Q.pose('shock', 14); yield* S.wait(0.5);
        yield* S.say('entropy', 'I ##WAS## DEAD! IT WAS VERY ##QUIET!##', { pose: 'laugh' });
        yield* S.say('obelus', 'I can\'t work with that going ##on.##', { pose: 'plead' });
        yield* S.say('entropy', '##GOOD!## WHAT\'S THIS? IS IT A ##MENU?##', { pose: 'point' }); E.floor = 0; yield* E.leap(-140, 620); E.f = -1; E.pose('reach', 14); yield* S.wait(0.3); letters(S, 962, -96, 110); S.snd('flap', 1, 0.8); S.snd('shatter', 0.6); S.snd('dice', 0.8); Q.pose('shield', 18); E.pose('up', 12); yield* S.wait(1.4);
        yield* S.say('obelus', 'Those were in ##order.##', { pose: 'stand' });
        yield* S.say('entropy', 'NOW THEY\'RE ##SOUP!##', { pose: 'shrug' }); Q.pose('raise', 14); yield* S.wait(0.35); Q.pose('done', 70); ST.fx.rule(m, 950, -80, 1330, -54, { w: 11, grow: 0.05, life: 1.2 }); S.snd('slash', 1.1, 0.75); S.shake(8); if (!S.skipping) m.flash('255,255,255', 0.4); E.pose('stand', 20); yield* S.wait(0.8); E.pose('offer', 9); const D = dieAt(S, 1040, -60, 3); D.roll(1, 420); yield* S.until(() => !D.w, 3); D.n = 1; D.y = -13; D.w = 0; yield* S.wait(0.3); E.pose('pointDown', 10);
        yield* S.say('entropy', '##ONE!## | ...WELL. THAT\'S ABOUT ##RIGHT.##'); yield* S.crossOut('entropy', { ang: 0.3, t: 1.1 }); Q.pose('stand', 7); yield* S.wait(0.4);
        yield* S.say('obelus', 'And the piano.', { size: 24 }); Q.pose('raise', 14); yield* S.wait(0.3); Q.pose('done', 70); ST.fx.rule(m, 980, -40, 1320, -86, { w: 11, grow: 0.05, life: 0.8 }); S.snd('slash', 1, 0.8); for (const p of [0.42, 0.56, 0.7, 0.94, 1.2]) S.snd('clang', 0.5, p); pno.off = true; S.shake(9); if (!S.skipping) { ST.fx.scraps(1140, -60, 30, { m, v: 1.5, s: 1.5, col: ['#2b2738', '#ffffff', '#3b3550', '#e9dfc4'] }); FX.dust(1140, 0, 10); } yield* S.wait(1.1); Q.pose('stand', 7);
        yield* S.say('obelus', 'And now I shall have to start again from ##memory.##', { pose: 'sad' }); X.f = -1;
        yield* S.say('mixup', 'Shall we?', { pose: 'bow' }); X.rest(); Q.pose('raise', 8);
        yield* S.meet('obelus', 'He only takes things out', { side: -1 });

        // everybody he's ever done, one after another
        const SAYS = {
          volt: [['obelus', 'There.'], ['volt', '##Where?##']], superior: [['superior', 'DID YOU ##MISS## ME, CITIZEN?'], ['obelus', 'I have done ##you,## as well.']], sikle: [['sikle', 'Noted.'], ['obelus', 'And ##you.##']],
          maren: [['maren', 'Tide\'s back in.'], ['obelus', 'I let you ##touch## the flag.']], kurtora: [['kurtora', '**WIPE YOUR FEET!**'], ['obelus', '...Oh, not ##again.##']], cryonyx: [['cryonyx', '...'], ['neve', '...Cryo?', { hold: 2 }], ['obelus', 'Who said that.', { hold: 1.8 }], ['cryonyx', '...There\'s nobody there.', { hold: 2.6 }]],
        };
        let Lq = [], lt = 0; const talkOn = (dt) => { if (!Lq.length) return; lt -= dt; if (lt <= 0) { const [id, t, o] = Lq.shift(); S.bark(id, t, o); lt = Lq.length > 1 ? 1.9 : 1.6; } }, D1 = { dots: 0 };
        const FO = { x: 930, at: 900, w: 1330, hp: 2950, stay: true, goal: 'YOU CAN\'T CROSS THE SAME NAME OUT TWICE', forms: [[0.9, 'volt'], [0.77, 'superior'], [0.62, 'sikle'], [0.48, 'maren'], [0.31, 'kurtora'], [0.17, 'cryonyx']], say: { 2: 'You\'ve nothing I can cross out. | Very well. I\'ll cross out everything ##else.##', 3: 'I had this ##finished.## I had it all so ##neat.##' }, onForm(id) { become(S, id, { heal: 0.07 }); const q = m.player; turnInto(S, q.x, q.y); FX.ring(q.x, q.y - 60, { r0: 10, r1: 170, life: 0.35, color: ST.def(id).elementRGB || '255,255,255', w: 9 }); m.announce(ST.def(id).name, { size: 84, life: 0.9, color: ST.def(id).colors.main }); Lq = SAYS[id].slice(); lt = 0.35; }, onStet() { if (D1.dots++ === 0) S.bark('obelus', 'Where did those ##dots## come from.', { hold: 2.4 }); }, tick: talkOn };
        S.q.dmgMult = 1.7; const at = yield* S.boss('obelus', ST.bosses.obelus, FO), f0 = m.boss; if (f0) { f0.gone = true; f0.kv = { hide: true, noShadow: true }; }

        // there isn't any of him
        FX.reset(); if (S.q.def.id !== 'mixup') become(S, 'mixup', { full: true }); const BX = U.clamp(at.x || 930, 520, 1180), sd = S.q.x < BX ? -1 : 1, Q2 = S.a('obelus', { extra: true, x: BX, f: sd }), X2 = S.a('mixup'); Q2.pup.fx.cut = 1; Q2.pup.fx.nopen = true; Q2.pose('knees', 300); X2.at(BX + sd * 230, 0, -sd); X2.rest(300); spilt(S, BX, 130); S.on([Q2, X2], 1.2).cut(); const drip = ST.ent(m, { update(dt) { if (Math.random() < dt * 9) ST.fx.pool(m).add(Q2.head.x + U.rand(-8, 8), Q2.head.y + 8, U.rand(-14, 14), 0, U.rand(2, 4), BLACK); }, draw() {} }); yield* S.wait(1.6);
        yield* S.say('obelus', 'There isn\'t ##any## of you. | I go all the way through, and there\'s nobody ##there.##');
        yield* S.say('mixup', 'There\'s one of me.'); yield* S.wait(0.6);
        yield* S.say('obelus', 'And what do they ##call## you.'); X2.pose('think', 6); yield* S.wait(1.4);
        yield* S.say('mixup', 'They don\'t. | They\'d look at me, and I\'d be somebody they already ##knew.##'); X2.pose('sad', 5); S.on(Q2, 1.55, { k: 1.4 }); yield* S.wait(1); Q2.pose('kneel', 4); yield* S.wait(0.7); Q2.pose('stand', 4); Q2.pup.fx.nopen = false; yield* S.wait(0.6);
        yield* S.say('obelus', 'No. | Well, that isn\'t right. ##Everybody## ought to have one.'); S.on([Q2, X2], 1.35, { k: 1.4 }); X2.pose('stand', 5);
        yield* S.say('obelus', 'She had a word down for you. I took it for a mistake.', { pose: 'write' }); yield* S.wait(0.8); Q2.pose('offer', 5); yield* S.wait(0.3);
        yield* S.say('obelus', 'Mixup.'); S.on(X2, 2.1, { k: 1.1 }); yield* S.wait(1.9); named(true); X2.pose('hold', 4); yield* S.wait(0.7);
        yield* S.say('mixup', '...That\'s ##mine?##'); S.on([Q2, X2], 1.4, { k: 1.4 });
        yield* S.say('obelus', 'If you\'d like it.'); yield* S.wait(1);
        yield* S.say('mixup', 'It\'s ##nice.##'); yield* S.wait(1.1);
        yield* S.say('obelus', 'Yes. | I thought so.', { size: 25 }); Q2.pose('raise', 5); yield* S.wait(1.1); Q2.pose('done', 70); ST.fx.rule(m, BX + sd * 40, -64, BX + sd * 380, -58, { w: 11, grow: 0.05, life: 3.6 }); S.snd('slash', 1.2, 0.7); S.shake(8); if (!S.skipping) m.flash('255,255,255', 0.5); yield* S.wait(0.7); X2.pose('hurt', 5); yield* S.wait(1);
        yield* S.say('mixup', '...Oh. | That\'s ##clever.##'); X2.pose('knees', 5);
        yield* S.say('obelus', 'I\'m sorry. I did ##mean## it.', { pose: 'sad' }); yield* S.wait(0.8); S.on(X2, 1.9, { k: 1.2 }); X2.f = 1; yield* S.wait(0.5);
        yield* S.say('mixup', 'They\'ve been everybody, too.');
        yield* S.say('obelus', 'Who has.');
        yield* S.say('mixup', 'Behind you.'); yield* S.wait(0.3); yield* S.crossOut('mixup', { ang: sd * 0.15, t: 1.4 }); drip.dead = true; yield* S.fadeOut(0.9, '#fdfbf5'); yield* S.struck('mixup', 'He\'d only had it a minute.', { white: true }); named(false);
        Q2.f = -1; Q2.pose('stand', 300); Q2.pup.fx.nopen = true; S.on(Q2, 1.3).cut(); S.fadeK = 1; S.fadeT = 0; yield* S.wait(2.2);
        yield* S.say('obelus', 'Behind me.', { size: 25 }); yield* S.wait(0.8); S.on(Q2, 3.6, { k: 0.8, dy: -34 }); yield* S.wait(1.5); Q2.pose('listen', 3); yield* S.wait(1); Q2.f = 1; Q2.pose('stand', 5); yield* S.wait(1.4);
        yield* S.say('obelus', '...Oh.', { at: { x: 640, y: 560 }, name: '' }); yield* S.fadeOut(0.25);
      } },
      { id: 'b', name: 'The end', *run(S) {
        const m = S.stage('blank', { as: 'mixup', x: 900, z: 0.9, hide: true, in: 'keep' }), Q = { k: 0, z: 1, dy: 0 }; S.a('mixup').hide(); S.fadeC = INK; const HE = ST.ent(m, { update(dt) { this.t += dt; if (Q.k < 1) Q.k = Math.min(1, Q.k + dt / 0.9); Q.z = U.damp(Q.z, Q.zt || 1, 0.7, dt); Q.dy = U.damp(Q.dy, Q.dyt || 0, 2.4, dt); Q.tilt = U.damp(Q.tilt || 0, Q.tl || 0, 3, dt); }, draw(ctx, mm) { mm.cam.screen(ctx); mask(ctx, Q, this.t); mm.cam.world(ctx); } }), at = { at: { x: 640, y: 690 } }, he = (t, o) => S.say('obelus', t, Object.assign({}, at, o)); yield* S.fadeIn(0.9); yield* S.wait(1.5);
        yield* he('You\'ve been there the whole ##time.##'); Q.tl = 0.07; yield* S.wait(0.7);
        yield* he('She did say that somebody was reading over her shoulder. | I thought that she was being ##dramatic.##'); Q.tl = 0; Q.zt = 1.1; yield* S.wait(0.9);
        yield* he('So ##that\'s## why nothing ever quite takes. | I can\'t cross a thing out while somebody\'s still ##reading## it.'); yield* S.wait(0.6);
        yield* he('I\'m so sorry. | This must all have been very ##dull## for you.'); Q.tl = -0.05; Q.zt = 1.22; yield* S.wait(0.7);
        yield* he('I\'d like to ask you something. | And you\'re to say no, if you\'d rather.'); yield* S.wait(0.6);
        yield* he('Would you mind ##stopping?##'); const no = yield* ask(S, [{ label: 'I\'D RATHER NOT', id: 'no' }, { label: 'ALL RIGHT', id: 'yes' }]); S.flags.asked = no; Q.tl = 0.06; yield* S.wait(0.8);
        if (no === 'yes') yield* he('That\'s very ##kind## of you. | Hardly anybody ever is.'); else { yield* he('No. | I didn\'t think you would.'); yield* he('They never do. I do always ##ask.##'); } Q.tl = 0; yield* S.wait(0.4);
        yield* he('There\'s only the one line left. | And then you can go and have your ##tea.##'); Q.dyt = 250; Q.zt = 1.1; yield* S.wait(1.2);
        yield* S.tell('don\'t. | this is not the end.'); Q.tl = -0.09; yield* S.wait(0.5);
        yield* he('There. ##That\'s## the one.');
        // you can hit it as hard as you like from out there
        if (!S.skipping) {
          let hit = 0, u = 0; const L = ST.sentence(m, 'This is ~~not~~ the end.', { x: 640, y: 214, size: 74, T: 3.1, wait: 1.5, hold: 9, need: 26, onTrue() { S.shake(20); m.flash('211,16,28', 0.4); S.snd('taiko', 1.2, 0.5); S.snd('boom', 0.9, 0.5); S.snd('gong', 0.8, 0.5); } }); S.snd('flap', 0.8, 0.7); while (L.state === 'cut') { u += S.dt; if (u > 0.3 && S.tap() && L.got < 21) { L.hit(1); S.snd('click', 0.5, 0.9 + L.got * 0.03); hit++; if (hit === 9) S.bark('obelus', 'No. Not from out ##there.##', Object.assign({ hold: 1.7 }, at)); } if (L.k > 0.35 && !L.said) { L.said = 1; if (!hit) S.bark('slot9', 'stop him', { strip: false, name: '', at: { x: 210, y: 560 }, hold: 1.2 }); } yield; } yield* S.wait(1.5);
        } HE.dead = true; yield* S.fadeOut(0.12, '#000000'); yield* S.wait(1.4); yield* theEnd(S);

        // he can't get in there by himself
        const m2 = S.stage('blank', { as: 'null', x: 1300, z: 1.35, in: 'keep' }), N = S.a('null', { x: 1300, f: 1, pose: 'sit' }); nowhere(S); S.fadeC = '#000000'; S.cam(1300, -96, 1.35).cut(); yield* S.wait(0.9); yield* S.fadeIn(1.4); yield* S.wait(0.8); N.talk = true;
        yield* S.tell('hi. | it\'s me.'); N.talk = false; N.loop('wave'); yield* S.wait(0.9); N.pose('sit', 8); yield* S.wait(0.3);
        yield* S.tell('he can only take out what\'s on the page. | he can\'t take out what you\'ve already ##read.##'); S.cam(1300, -150, 0.86, 1.6); const G = kept(S, [['mano', 1010, -30, 'up', 0.9], ['volt', 820, -170, 'point', 0.8], ['rumble', 660, 10, 'slouch', 0.95], ['tempo', 1580, -20, 'think', 0.9], ['maren', 1760, -190, 'up1', 0.8], ['somni', 1930, 30, 'asleep', 0.9], ['superior', 940, -350, 'hips', 0.8], ['glyph', 1640, -390, 'stand', 0.7], ['masque', 1210, -380, 'bow', 0.75], ['kurtora', 700, -420, 'back', 0.7], ['bigsword', 1880, -440, 'slouch', 0.7], ['mixup', 1410, -300, 'offer', 0.75]]); S.snd('chime', 0.6, 0.6); yield* S.wait(1);
        yield* S.tell('so it\'s all still in there. ##you\'ve## got it. all of it. | mano. and the pies. and the lamp oil.');
        yield* S.tell('i know it was you, by the way. all seven of them. | in ##order.## like a list.'); N.f = 1; N.pup.glow = 0.6;
        yield* S.tell('i\'m not cross. | you thought it was a game.'); yield* S.wait(0.5);
        yield* S.tell('it ##is## a game. | that\'s all right. that\'s where i ##live.##'); G.off = G.t; S.cam(1300, -96, 1.5, 1.4); N.pose('stand', 5); yield* S.wait(0.8);
        yield* S.tell('only i can\'t get back in by myself. | there\'s nobody in there to put me there.'); N.pose('hold', 7); const C = { x: 0, y: 0, k: 1, out: 0 }; S.snd('ching', 0.6, 0.8); const coin = ST.ent(m2, { draw(ctx) { const h = N.pup.J.hF, u = C.out; if (u > 1.2) return; const X = U.lerp(h.x + 8, 1300, U.clamp(u * 1.4, 0, 1)), Y = U.lerp(h.y - 2, -130, U.clamp(u * 1.4, 0, 1)); K.glow(ctx, X, Y, 70 + u * 260, '255,220,120', 0.55); K.coin(ctx, X, Y, 3 + u * u * 60, u ? this.t * 3 : 0); } }); yield* S.wait(0.5);
        yield* S.tell('but bit gave me this.'); N.pose('offer', 7); yield* S.wait(0.3);
        yield* S.tell('it won\'t go in from this side. | he said that somebody out ##there## has got to want me to.'); yield* S.wait(0.4); N.talk = false;
        yield* S.tell('...do you want me to?');
        const T8 = ST.ent(m2, { n: 9, on: 1, cr: 0, dull: 0, say: 'COIN', draw(ctx, mm) { mm.cam.screen(ctx); if (this.cr) { dots8(ctx, 'CREDIT 1', 640, 212, 46, '#8fe388'); mm.cam.world(ctx); return; } dots8(ctx, 'CONTINUE?', 640, 168, 40, '#ffffff'); const p = Math.exp(-(this.t - (this.at || 0)) * 8); ctx.save(); ctx.translate(640, 254); ctx.scale(1 + 0.4 * p, 1 + 0.4 * p); dots8(ctx, String(this.n), 0, 20, 66, this.n < 4 ? '#ff8a6a' : '#ffd04a'); ctx.restore(); if (sin(this.t * 6) > -0.35) dots8(ctx, SL.Input.touchMode ? 'TAP' : 'PRESS J', 640, 610, 30, '#ffd04a'); mm.cam.world(ctx); } }); let got = S.skipping, u = 0; ST.beep([[440, 0.09, 0, 0.12]]); yield* S.wait(0.25);
        while (!got && !S.skipping) { u += S.dt; if (S.tap()) { got = true; break; } if (u > 1 && T8.n > 1) { u = 0; T8.n--; T8.at = T8.t; ST.beep([[T8.n < 4 ? 330 : 440, 0.09, 0, 0.12]]); S.snd('thunk', 0.4, 0.8); } if (T8.n === 1 && u > 4.5 && !T8.said) { T8.said = 1; S.lines.push(Object.assign(new ST.Bubble('slot9', 'take your time. | i\'ll hold it.', { hold: 9, up: 96 }), {})); } yield; }
        T8.off = 1; S.lines.length = 0; ST.say8('coin', 1); S.snd('whoosh', 0.8, 1.3); if (!S.skipping) m2.flash('255,240,190', 0.5); while (C.out < 1.25 && !S.skipping) { C.out += S.dt * 1.7; yield; } C.out = 2; yield* S.wait(0.45); T8.cr = 1; ST.beep([[660, 0.07], [880, 0.07], [1320, 0.16]]); S.snd('jackpot', 0.4); N.pose('shock', 9); yield* S.wait(1.3); N.pose('stand', 5); N.pup.glow = 1; yield* S.wait(0.5); N.talk = true;
        yield* S.tell('...oh. | you ##do.##'); N.talk = false; coin.dead = true; yield* S.fadeOut(0.5, '#ffffff');
      } },
      { id: 'c', name: 'Slot nine', *run(S) {
        const { m, H, D, n, V, sky } = leftover(S, { as: 'null', x: 1010 }), N = S.a('null').hide(), Q = S.a('obelus', { x: 660, f: 1 }), puff = { k: 1 }; Q.pup.fx.cut = 1; V.pup.fx.both = true; cheeks(V, puff); spilt(S, 1486, 58); S.fadeC = '#ffffff'; S.wide(1000, 0.82).cut(); yield* S.fadeIn(1.3); yield* S.wait(0.9); Q.go(1210, 170); yield* S.until(() => !Q.moving, 7); Q.pose('back', 5); yield* S.wait(0.5);
        yield* S.say('obelus', 'There. | That\'s ##everything.##'); yield* S.wait(0.8);
        // a coin comes down out of the gap where the word was
        const C = ST.ent(m, { x: sky.gx, y: sky.Y, vy: 0, vx: 60, update(dt) { this.t += dt; if (this.lie) return; this.vy += 1700 * dt; this.y += this.vy * dt; this.x += this.vx * dt; if (this.y > -9 && this.vy > 0) { this.y = -9; S.snd('ching', 0.8, 0.9 + 0.1 * (this.b = (this.b || 0) + 1)); if (this.vy < 170) this.lie = 1; this.vy *= -0.52; } }, draw(ctx) { K.coin(ctx, this.x, this.y, 3, this.lie ? 0 : this.t); } }); if (S.skipping) { C.y = -9; C.lie = 1; } S.snd('coin', 0.7); Q.pose('listen', 9); yield* S.wait(1.7); Q.f = -1; Q.look(C); yield* S.wait(0.8); S.cam(sky.gx + 60, -236, 1.02, 2);
        // it's a good strong line. You can hang off it
        yield* S.skipTo('null', sky.gx, { y: sky.my + 137, f: 1 }); N.pose('up', 300); sky.bar = 1; S.snd('creak', 0.5, 1.5); yield* S.wait(1);
        yield* S.say('null', 'Hi.'); yield* S.wait(0.4); Q.pose('stand', 7);
        yield* S.say('obelus', '...I took that ##out.##'); sky.bar = 0; N.air = true; N.vy = 0; N.hp = null; S.snd('boing', 0.3, 1.4); if (S.skipping) { N.y = 0; N.air = false; } yield* S.until(() => !N.air, 2); S.on([N, Q], 1.2, { k: 2.4 }); yield* S.wait(0.5);
        yield* S.say('null', 'Somebody put another coin in.');
        yield* S.say('obelus', 'There\'s nobody left to ##want## you to.'); N.pose('offer', 6);
        yield* S.say('null', 'There is. | ##They## did.'); N.rest(); S.on(Q, 1.7, { k: 1.4 }); Q.pose('listen', 4); yield* S.wait(1.1);
        yield* S.say('obelus', '...I did ask them ##nicely.##', { pose: 'sad' }); S.on([N, Q], 1.2, { k: 2.4 });
        yield* S.say('null', S.flags.asked === 'yes' ? 'They changed their mind.' : 'They said no.'); yield* S.wait(0.3); Q.pose('write', 7);
        yield* S.say('obelus', 'Well. It\'s only the ##one.##');
        yield* S.say('null', 'Two.'); yield* S.wait(0.5);
        yield* S.say('obelus', '...Two.');
        yield* S.say('null', 'He ##told## you. There\'s ##eight.## Count again.', { pose: 'point' }); N.rest(); Q.f = 1; S.wide(1440, 1.05, 2); Q.pose('listen', 5); yield* S.wait(0.6);
        yield* S.say('obelus', 'There is nobody ##there.##'); S.on([V, n], 1.75, { k: 2, dx: 30 }); yield* S.over1(2.6, (k) => { puff.k = 1 + 0.42 * k + 0.03 * sin(k * 60); V.shake = 0.6 + 2.6 * k; }); V.shake = 0; puff.k = 0; S.snd('whoosh', 1, 0.8); S.shake(7); V.pose('beg', 20);
        yield* S.say('neve', '**HAAAAH!**', { k: 1.5 }); V.pose('slouch', 6); yield* S.wait(0.5); Q.pose('shock', 14);
        yield* S.say('neve', '...That\'s as long as I can ##do.##'); S.wide(1420, 1.1, 2); yield* S.wait(0.3); Q.pose('write', 6);
        yield* S.say('obelus', 'You\'re not on the ##list.##'); V.go(1552, 150); yield* S.until(() => !V.moving, 4); V.rest();
        yield* S.say('neve', 'I know. | I ##wrote## it.'); Q.pose('stand', 6); S.on([Q, V], 1.3); yield* S.wait(0.8);
        yield* S.say('obelus', '...Errata.');
        yield* S.say('neve', 'No. | She was on ##top## of me.'); yield* S.wait(0.5); V.go(1510, 90); yield* S.until(() => !V.moving, 3); V.pose('crouch', 6); S.on(V, 1.7, { dx: -40, k: 1.6 }); yield* S.wait(0.6);
        yield* S.say('neve', 'You\'ve ##spilled.##');
        yield* S.say('obelus', 'It\'s only the black. | I\'ve never found a use for it.', { at: { x: 180, y: 380 } });
        yield* S.say('neve', '##I## have.'); stub(V); S.snd('splash', 0.35, 1.7); V.keys([[0, 'crouch'], [0.25, 'pointDown'], [0.6, 'crouch']]); yield* S.wait(0.9); V.pose('hold', 6); S.on([Q, V], 1.25); yield* S.wait(0.3);
        yield* S.say('obelus', 'What are you ##doing.##');
        yield* S.say('neve', 'There\'s a ##word.## For when you\'ve crossed something out, and you ##shouldn\'t## have.', { pose: 'think' });
        yield* S.say('neve', 'I used to know it. | When I was ##her.##'); S.on(Q, 1.6, { k: 1.3 }); yield* S.wait(1);
        yield* S.say('obelus', '...You said that we should never ##need## that one.');
        yield* S.say('neve', 'It\'s got ##four letters.##', { at: { x: 1080, y: 400 } });
        yield* S.say('obelus', '**Don\'t.**', { pose: 'raise' }); yield* S.skipTo('null', 1330, { f: -1 }); S.on([Q, N, V], 1.15, { k: 5 });
        yield* S.say('null', 'Okay. | Loud bit, then.', { pose: 'fist' }); V.go(1770, 330);

        // it takes her as long as it takes her
        const W = { k: 0 }, done = slip(S, W), CUE = [[0.05, 'obelus', 'Where is that ##scratching## coming from.'], [0.13, 'neve', 'Don\'t you ##look## at it. It isn\'t finished.'], [0.26, 'neve', 'My hands won\'t ##work.## They\'ve been frozen for a hundred ##years.##'], [0.32, 'null', 'It\'s fine. Keep going.'], [0.42, 'obelus', 'You may put it ##down,## you know. | Nobody would mind.', { hold: 3 }], [0.55, 'neve', 'It doesn\'t have to be ##neat.##'], [0.68, 'neve', 'That\'s ##three.## | One more.', { hold: 2.4 }], [0.79, 'null', 'Hold still. I want to save this part.'], [0.9, 'obelus', '**STOP THAT.**']]; let ci = 0, u = 0, dot = 0, sc = 0;
        S.q.dmgMult = 1.7; const at = yield* S.boss('obelus', ST.bosses.obelus, { x: 1130, at: 930, w: 1280, hp: 2700, stay: true, lines: ['shut', 'reading', 'two', 'floor', 'sky'], erase: 4, goal: 'KEEP HIM OFF HER WHILE SHE WRITES', say: { 2: 'Nobody ##needs## this. | Nobody is going to ##miss## any of it.' }, tick(dt, f) {
          const B = f.B; if (B.over) return; if (V.moving === false && V.x > 1760 && !V.lp) { V.f = -1; V.loop('write'); } u += dt; W.k = Math.min(1, (f.maxHp - f.hp) / (0.62 * f.maxHp) + u / 235); while (ci < CUE.length && W.k > CUE[ci][0]) { const c = CUE[ci++]; S.bark(c[1], c[2], c[3]); } if (Math.floor(W.k * 4) > sc) { sc = Math.floor(W.k * 4); S.snd('chime', 0.8, 0.9 + sc * 0.2); if (sc < 4) m.heal(S.q, 0.1); }
          if (W.k > 0.5 && !dot && B.sent && B.sent.state === 'cut' && B.sent.k > 0.3) { dot = 1; B.sent.hit(1e9); S.bark('neve', 'The dots are ##mine!##', { hold: 2 }); } if (W.k >= 1) { S.saved = () => true; S.q.inv = 9; B.cancel(); B.over = true; B.stagT = 99; if (B.spell) B.spell = null; S.bark('neve', '**DONE!**', { hold: 1.4 }); }
        } }); done(); S.saved = null; const f0 = m.boss; if (f0) { f0.gone = true; f0.kv = { hide: true, noShadow: true }; } void at;

        yield* S.fadeOut(0.25, '#ffffff'); FX.reset(); const Q2 = S.a('obelus', { extra: true, x: 1040, f: 1 }), N2 = S.a('null'); Q2.pup.fx.cut = 1; Q2.pose('kneel', 300); N2.at(1290, 0, -1); N2.rest(300); V.at(1700, 0, -1); V.rest(300); S.wide(1240, 1).cut(); S.fadeK = 3; S.fadeT = 0; yield* S.wait(0.5); V.go(1410, 330); yield* S.until(() => !V.moving, 3);
        yield* S.say('neve', 'It\'s ##done.## | You can look at it ##now.##', { pose: 'pointUp' }); V.rest(); Q2.pose('stand', 5); yield* S.wait(0.5);
        yield* S.say('obelus', 'It doesn\'t matter what you\'ve ##written.## | It says up there that this is the ##end.##', { pose: 'pointUp' }); S.cam(860, -286, 0.84, 1.7); yield* S.wait(1.4);
        for (let i = 1; i <= sky.n; i++) { sky.dots = i; S.snd('pluck', 0.8, 0.75 + i * 0.09); yield* S.wait(0.12); } yield* S.wait(0.5); let sq = 0; yield* S.over1(1.9, (k) => { sky.marg = k * 4; if (Math.floor(k * 16) > sq) { sq = Math.floor(k * 16); S.snd('slice', 0.16, 0.7 + 0.3 * Math.random()); } }); yield* S.wait(0.7);
        S.snd('creak', 1, 1.2); yield* S.over1(0.7, (k) => { sky.bar = sin(k * 50) * 0.7; }); sky.bar = 0; sky.drop(0); S.snd('snap', 1, 0.7); yield* S.wait(0.55); yield* S.over1(0.5, (k) => { sky.ink = k; }); S.snd('gong', 0.9, 1.4); S.snd('chime', 1, 1); if (!S.skipping) m.flash('255,250,220', 0.7); S.shake(7); yield* S.wait(2); S.on([N2, V], 1.35, { k: 1.6 }); N2.pose('pointUp', 5);
        yield* S.say('null', '...I\'m ##in## it.'); N2.rest(); S.on([Q2, V], 1.12, { k: 1.8 });
        yield* S.say('obelus', 'What does it ##say.##'); yield* S.wait(0.2);
        yield* S.say('neve', 'It says "let it ##stand.##"'); S.on(n, 1.9, { k: 1.8 }); S.snd('gong', 0.5, 0.8); yield* S.wait(2.4); S.cam(930, -262, 0.86, 2.4); Q2.pose('raise', 7); yield* S.wait(0.8); Q2.pose('done', 60); sky.strike(); S.snd('slash', 1.1, 0.7); S.shake(6); yield* S.wait(0.8); sky.drop(); S.snd('zip', 0.5, 0.7); yield* S.wait(1.1); S.on([Q2, V], 1.12, { k: 2 });
        yield* S.say('obelus', 'It won\'t come ##out.##', { pose: 'shock' });
        yield* S.say('neve', 'It\'s ##black.##'); yield* S.wait(0.7);
        yield* S.say('obelus', 'The S is the wrong way ##round.##', { pose: 'plead' }); yield* S.wait(0.6); V.pose('sad', 6);
        yield* S.say('neve', '...It still ##counts.##'); yield* S.wait(0.4); Q2.f = 1; Q2.back = true; Q2.go(330, 190); S.on([N2, V], 1.4, { k: 1.6 }); V.pose('write', 7); yield* S.wait(0.5);

        // she's got a register to do
        yield* S.say('neve', 'Right. | I\'m going to read out some ##names.## When you hear yours, you say "##here.##"');
        yield* S.say('null', 'They ##can\'t.## | There\'s nobody there to say it.'); V.pose('hold', 5); yield* S.wait(0.6);
        yield* S.say('neve', '...Oh. | No. They ##can\'t,## can they.'); S.on(V, 2.5, { k: 0.9, dy: 16 }); yield* S.wait(1.6);
        yield* S.say('neve', '##You## could.', { at: { x: 640, y: 300 } });
        yield* S.say('neve', 'You know who they all are. | You\'ve ##been## most of them.', { at: { x: 640, y: 300 } });
        yield* S.say('null', 'Go on. | Say it ##for## them.', { at: { x: 330, y: 330 } }); V.rest(); N2.at(1240, 0, 1); V.at(1330, 0, -1); Q2.back = false; Q2.at(330, 0, 1); Q2.pose('stand', 300);
        const R = register(S), O = (id, x, f, pose, y) => { const h = S.hole(id, x, f, pose, y); S.snd('flap', 0.4, 1.2); return h; }, see = (x, z) => S.cam(x, null, z || 1.12, 3.4), H9 = { hold: 0.75 }; S.lines.length = 0;
        see(1080); let h = O('mano', 1100, 1, 'up'); yield* call(S, R, 'Mano'); const MA = yield* comes(S, 'mano', { h, x: 1100, f: 1, pose: 'up' }); yield* S.wait(0.4); MA.loop('clap'); S.snd('clap', 1);
        yield* S.say('mano', '...Did I miss ##anything?##'); N2.go(1160, 170); yield* S.until(() => !N2.moving, 2); N2.f = -1; N2.pose('offer', 9);
        yield* S.say('null', 'This is ##yours.##'); MA.pose('hold', 9); yield* S.wait(0.3);
        yield* S.say('mano', 'You ##KEPT## it!'); N2.rest(); MA.go(1176, 160); N2.go(1236, 200); see(1330, 1.05); V.go(1290, 190);
        h = O('volt', 1400, -1, 'point'); yield* call(S, R, 'Volt'); const VO = yield* comes(S, 'volt', { h, x: 1400, f: -1, pose: 'point' }); S.snd('zap', 0.8);
        yield* S.say('volt', '—##ME!##', H9); VO.rest(12); yield* S.wait(0.2); h = O('rumble', 1486, -1, 'slouch'); yield* call(S, R, 'Rumble'); yield* S.wait(0.7); VO.f = 1; VO.pose('listen', 9);
        yield* S.say('volt', '...One. Two. ##Three—##', { hold: 0.5 }); const RU = yield* comes(S, 'rumble', { h, x: 1486, f: -1, pose: 'up' }); S.snd('thunder', 1); S.shake(13);
        yield* S.say('rumble', '—##BEEN!##', { hold: 0.9 }); VO.go(1446, 400); yield* S.until(() => !VO.moving, 1); VO.pose('hugs', 14); RU.pose('hugs', 8);
        yield* S.say('volt', 'You\'re ##LATE!##');
        yield* S.say('rumble', 'I\'M ##ALWAYS## LATE!'); see(1700, 0.98);
        h = O('superior', 1800, -1, 'hips', -80); yield* call(S, R, 'Superior'); const SU = yield* comes(S, 'superior', { h, x: 1800, y: -80, f: -1, pose: 'hips' }); SU.floor = -80;
        yield* S.say('superior', '—##ZENS!##', { hold: 0.9 }); SU.f = 1; yield* S.wait(0.4); SU.f = -1; yield* S.wait(0.3);
        yield* S.say('superior', '...WHERE\'S MY ##CITY?##'); h = O('tempo', 1880, -1, 'back'); yield* call(S, R, 'Tempo'); yield* comes(S, 'tempo', { h, x: 1880, f: -1, pose: 'back' });
        yield* S.say('tempo', '...##Rematch.##', H9); see(1960, 0.98); h = O('somni', 1980, -1, 'asleep'); yield* call(S, R, 'Somni'); const SO = yield* comes(S, 'somni', { h, x: 1980, f: -1, pose: 'asleep' }); SO.loop('sleep');
        yield* S.say('somni', '—utes.', { hold: 0.9 }); h = O('glyph', 2064, -1, 'stand'); yield* call(S, R, 'Glyph'); yield* comes(S, 'glyph', { h, x: 2064, f: -1 });
        yield* S.say('glyph', '> ll', { hold: 1 }); see(1500, 1); N2.go(1540, 420); h = O('maren', 1562, -1, 'up1'); yield* call(S, R, 'Maren'); yield* comes(S, 'maren', { h, x: 1562, f: -1, pose: 'up1' }); S.snd('splash', 0.7);
        yield* S.say('maren', '##TEN!##', { hold: 0.9 }); MA.loop('cheer'); see(1090, 1.2); V.go(1238, 200); yield* call(S, R, 'Entropy'); D.roll(6, 620); yield* S.until(() => !D.w, 3); D.w = 0; D.n = 6; D.y = -13; yield* comes(S, 'entropy', { h: H.entropy, x: 1032, f: 1, pose: 'up' });
        yield* S.say('entropy', '**SIX!**', { hold: 0.9 }); yield* call(S, R, 'Mixup'); named(true); const MI = yield* comes(S, 'mixup', { h: H.mixup, x: 1118, f: 1, pose: 'knees' }); yield* S.wait(0.4); MI.pose('stand', 6);
        yield* S.say('mixup', '##Here.##'); yield* S.wait(0.5); MI.pose('hold', 6);
        yield* S.say('mixup', '...Is it still ##mine?##');
        yield* S.say('neve', 'I did you in ##black.##'); named(false); MI.rest(); V.f = -1; V.pose('write', 7); S.on([V, N2], 1.5, { k: 2 }); N2.at(1262, 0, -1); yield* S.wait(0.6);
        yield* S.say('neve', 'This one\'s got wet. The ink\'s ##run.## | C... R...', { pose: 'think' }); yield* S.wait(0.7);
        yield* S.say('null', '...Do that one after.'); yield* S.wait(0.2);
        yield* S.say('neve', '...Yes. | After.'); V.rest(); S.cam(800, null, 0.86, 2); yield* S.wait(0.7);

        // and the rest of them were in the middle of something
        yield* call(S, R, 'And the rest'); R.on = 0; Q2.pose('shock', 12); const L8 = CHARGE.map(([id, x], i) => { const h8 = H[id]; if (S.skipping) h8.dead = true; else ST.fx.fill(m, h8); return [id, x, i]; }); S.snd('taiko', 1.2, 0.7); if (!S.skipping) m.flash('255,255,255', 0.5); S.shake(10); yield* S.wait(0.4); for (const [id, x, i] of L8) { const a = S.a(id, { extra: true, x, f: -1 }); a.flash(0.2); a.go(410 + i * 34, 520 + (i % 3) * 50); if (id === 'fern') S.bark('fern', '**—IM!**', { hold: 1 }); if (id === 'solis') S.bark('solis', '**—NING!**', { hold: 1 }); }
        S.snd('cheer', 0.9); for (let i = 0; i < 9; i++) { yield* S.wait(0.075); S.snd(i % 2 ? 'heavy' : 'crunch', 1, 0.8 + i * 0.05); S.shake(6 + i * 1.6); if (!S.skipping) FX.hitSpark(Q2.x + U.rand(-10, 30), -U.rand(40, 110), -1, ['120,200,110', '255,190,90', '211,16,28', '176,124,242', '255,255,255'][i % 5], 1.6); Q2.pose(i % 2 ? 'hurt' : 'shock', 40); if (!S.skipping) ST.fx.splat(Q2.x, -80, 6, { m, col: BLACK, dir: -1 }); } if (!S.skipping) m.flash('255,255,255', 0.8); S.snd('boom', 1.2, 0.8); S.shake(20); Q2.fly(-330, -720, -9); yield* S.until(() => !Q2.air, 3); if (S.skipping) { Q2.x = 130; Q2.y = 0; Q2.air = false; } Q2.pose('lie', 300); for (const [id] of L8) S.a(id).rest(); S.cam(800, null, 0.92, 1.4); yield* S.wait(1.3); Q2.f = 1; Q2.pose('slump', 4); yield* S.wait(0.8);
        yield* S.say('obelus', '...How many is that.');
        yield* S.say('sikle', 'Count again.', { size: 32 }); yield* S.wait(0.8); Q2.pose('knees', 4); S.on(Q2, 1.5, { k: 1.3, dx: 40 }); yield* S.wait(0.7);
        yield* S.say('obelus', 'I don\'t ##want## to count again. | I\'ve been counting for nine hundred ##years.##', { pose: 'sad' }); Q2.pose('stand', 4); yield* S.wait(0.5);
        yield* S.say('obelus', 'You all think that I\'m the one who\'s ##holding## it.'); Q2.pup.fx.nopen = true; Q2.pose('back', 5); const pn = { x: Q2.x + 34, y: -60, r: 0.3, v: 0 }; ST.ent(m, { layer: 'front', update(dt) { this.t += dt; if (pn.y < -5) { pn.v += 1700 * dt; pn.y = Math.min(-5, pn.y + pn.v * dt); pn.r = U.damp(pn.r, 0, 6, dt); if (pn.y >= -5) S.snd('clang', 0.6, 1.5); } else pn.x += 40 * dt * Math.max(0, 1 - this.t * 0.4); }, draw(ctx) { ctx.save(); ctx.translate(pn.x, pn.y); ctx.rotate(pn.r); poly(ctx, [-56, -5, 44, -5, 44, 5, -56, 5], '#2b2932', 3.4); poly(ctx, [44, -6, 56, -6, 56, 6, 44, 6], '#d8b04a', 2.6); poly(ctx, [56, -6, 70, -6, 86, 0, 70, 6, 56, 6], RED, 3); ctx.restore(); } }); yield* S.wait(1.4);
        yield* S.say('obelus', 'There isn\'t anybody ##holding## it.'); yield* S.wait(0.6);
        yield* S.say('obelus', '##I\'m## what it was for.', { size: 32 }); m.as.nightT = 1; S.snd('rumble', 1, 0.5); S.snd('creak', 1, 0.4); S.cam(800, -260, 0.8, 1.2); yield* S.over1(1.5, (k) => { Q2.shake = k * 5; }); S.snd('slash', 1.5, 0.45); S.snd('thunder', 1, 0.6); if (!S.skipping) m.flash('211,16,28', 0.6); S.shake(24); Q2.hide(); if (!S.skipping) { ST.fx.splat(Q2.x, -90, 40, { m, v: 1.6 }); ST.fx.scraps(Q2.x, -90, 40, { m, v: 2, s: 1.6 }); } const BM = { g: 0 }; ST.ent(m, { layer: 'back', draw(ctx) { ctx.save(); ctx.translate(U.lerp(Q2.x, 420, U.ease.inOut(BM.g)), U.lerp(-60, -470, U.ease.outBack(BM.g))); const g = U.lerp(0.12, 1.12, U.ease.out(BM.g)); ctx.scale(g, g); ST.bigMark(ctx, { t: this.t, sway: 30 * sin(this.t * 3) * (1 - BM.g) }); ctx.restore(); } }); for (const id of Object.keys(S.acts)) if (id !== 'shin' && id !== 'somni' && !S.acts[id].gone) S.acts[id].pose('brace', 9); yield* S.over1(1.3, (k) => { BM.g = k; }); S.snd('quake', 1.2, 0.6); S.shake(20); yield* S.wait(1.4);
        yield* S.say('dagger', 'THIS IS WHAT\'S AT THE BOTTOM OF THE ##PAGE.##', { at: { x: 640, y: 420 } }); yield* S.fadeOut(0.6);
      } },
      { id: 'd', name: 'The mark at the bottom', *run(S) {
        const m = S.stage('blank', { as: 'flaris', x: 1010, f: -1, z: 0.8, in: 'keep', night: 1, props: [['gate', 1660]] }), q = S.q; q.mxCore = new Set(Object.keys(q)); q.mxCore.add('mxCore'); fixed(S.a('shin', { x: 1616, f: -1 })); S.a('neve', { x: 1712, f: -1 }).pose('cower', 300); const FL = S.a('flaris').hide(), N = S.a('null', { x: 1130, f: -1 }), GO = [['kurtora', 1212], ['rumble', 1290], ['volt', 1360], ['sikle', 1428], ['nyx', 1494]], WS = ST.sword(S, 1572); for (const [id, x] of GO) S.a(id, { extra: true, x, f: -1 }).pose('brace', 300); bare(S.a('nyx')); bare(S.a('sikle')); const MA = S.a('mano', { x: 226, f: 1 }), SO = S.a('somni', { x: 160, f: 1 }); SO.loop('sleep'); MA.pose('cower', 300);
        { const f = m.monster('dagger', ST.bosses.dagger, { x: 560, at: 930, w: 1260 }); let t = 0; f.B.pose1 = (dt) => { t += dt; f.B.to(440 + 14 * sin(t * 1.4), 0.06 * sin(t * 1.1), 3, 4); f.B.drive(dt, 560); }; } S.cam(840, -300, 0.8).cut(); yield* S.fadeIn(1); yield* S.wait(1.2);
        yield* S.say('dagger', 'THEY PUT ME AFTER A ##NAME.## | THAT\'S HOW YOU CAN TELL THAT THEY\'VE ##DIED.##'); S.on(['rumble', 'kurtora'], 1.5, { k: 3 }); S.a('rumble').rest(); yield* S.wait(0.5);
        yield* S.say('rumble', 'THAT\'S A ##BIG## ONE!'); S.a('kurtora').rest();
        yield* S.say('kurtora', 'Don\'t ##compliment## it.'); S.cam(840, -300, 0.8, 2.6); yield* S.wait(0.4);
        yield* S.say('dagger', 'EVERYBODY GETS TO ME IN THE ##END.##', { at: { x: 640, y: 330 } }); S.on([N], 1.35, { dx: -70 }); N.rest();
        yield* S.say('null', 'I\'ve been ##saving## somebody for this.', { pose: 'offer' }); yield* S.unboxed('flaris', 1010, -1, 0.1); FL.pose('shock', 300); if (!S.skipping) FX.fireBurst(1010, -40, 14, 420, 1); S.snd('fire', 1); FL.glow = 1;
        yield* S.say('flaris', '**WHERE ##IS## HE?!**', { pose: 'up' });
        yield* S.say('null', '##Up.##', { pose: 'pointUp' }); FL.pose('listen', 9); S.cam(840, -300, 0.8, 3.4); yield* S.wait(1.3);
        yield* S.say('flaris', '...That\'s ##him?##'); N.rest();
        yield* S.say('null', 'He\'s having a bad day.'); yield* S.wait(0.3);
        yield* S.say('flaris', '##GOOD!##', { pose: 'fist', size: 40 }); if (!S.skipping) FX.fireBurst(1010, -50, 22, 620, 1.3); S.snd('fire', 1.2); for (const [id] of GO) S.a(id).go(1900 + 60 * Math.random(), 620); N.go(1840, 620); yield* S.wait(0.5); MA.loop('clap');

        yield* leg(S, 0, { goal: 'TAKE IT IN TURNS', tick: during(S, [[1.6, 'flaris', 'Do you know what there IS in a ##box?##'], [5.5, 'dagger', 'NO.'], [7.5, 'flaris', '##NOTHING!## I had nothing to do but ##THINK!##', { hold: 2.2 }], [12.5, 'dagger', 'AND WHAT DID YOU THINK ##ABOUT.##'], [15.5, 'flaris', '##THIS!##'], [24, 'mano', 'Go ##ON,## Flaris!']]) });
        for (const [id] of GO) S.out(id); S.out('null');
        { const { a, x, d } = between(S), X = x - d * 170; a.pose('fist', 12); yield* S.wait(0.35); S.snd('thunder', 0.9, 1.4); S.snd('zap', 1); if (!S.skipping) { FX.add({ type: 'glow', x: X, y: -60, vx: 0, vy: 0, life: 0.3, size: 240, size1: 60, color: '255,226,90', add: true }); FX.sparks(X, -40, 22, '255,226,90', -Math.PI / 2, 2.6, 640); m.flash('255,246,200', 0.4); } const v = S.a('volt', { extra: true, x: X, f: d }); v.flash(0.2); v.pose('hips', 300); yield* S.wait(0.25);
          yield* S.say('volt', '##My## go!');
          yield* S.say('flaris', 'I\'m not ##FINISHED!##', { look: 'volt' });
          yield* S.say('volt', 'Nobody ##is!## That\'s the whole ##point!##', { pose: 'wide' }); yield* S.wait(0.2); const r = S.a('rumble', { extra: true, x: X - d * 110, f: d }); S.snd('thunder', 1.2, 0.7); S.shake(12); r.flash(0.2); r.pose('up', 300);
          yield* S.say('rumble', '##GO!##', { size: 40 }); v.f = -d;
          yield* S.say('volt', 'You say that at the ##START!##');
          yield* S.say('rumble', 'THIS ##IS## THE START!'); v.f = d; swap(S, 'volt'); S.ally('rumble', { hp: 2, dmg: 0.5 }); }

        yield* leg(S, 1, { tick: during(S, [[1.8, 'volt', '##Race## you to the top of him!'], [5, 'rumble', 'WHAT DO I ##WIN?##'], [10, 'dagger', 'YOU WERE IN THE MIDDLE OF A ##WORD.##'], [13, 'volt', '##Yeah!## I ##was!##'], [18, 'rumble', '##THAT\'S## MY BROTHER!']]) });
        S.a('rumble'); S.out('rumble');
        { const { a, x, d } = between(S), X = x - d * 180; a.pose('crouch', 12); yield* S.wait(0.5); const B = giant(S); if (B && !S.skipping) { ST.fx.rule(m, B.x - 320, -B.h - 130, B.x + 320, -B.h + 90, { w: 4, grow: 0.05, life: 0.7, col: '#ffffff' }); ST.fx.scraps(B.x, -B.h, 30, { m, v: 1.6, s: 1.7 }); B.sway = d * 40; } S.snd('slice', 1.2, 0.8); S.snd('slash', 0.8, 1.3); yield* S.wait(0.7); const s = S.a('sikle', { extra: true, x: X, f: -d }); s.pose('back', 300); S.snd('clang', 0.3, 1.8); yield* S.wait(0.4);
          yield* S.say('sikle', 'Excuse me.', { k: 1 }); a.f = -d; a.pose('shock', 14);
          yield* S.say('volt', 'How long have you been stood ##there?##');
          yield* S.say('sikle', 'Since the beginning.'); a.rest();
          yield* S.say('volt', 'Why didn\'t you ##say?##', { pose: 'shrug' });
          yield* S.say('sikle', 'You were busy.'); s.f = d; swap(S, 'sikle'); }

        yield* leg(S, 2, { tick: during(S, [[1.8, 'dagger', 'I HAD HOPES FOR YOU. | YOU LIKE THINGS TO BE ##TIDY.##', { hold: 2 }], [7, 'sikle', 'I do.'], [9.4, 'sikle', 'You\'ve missed a bit.'], [18, 'mano', 'He did a ##FLIP!##']]) });
        { const { a, x, d } = between(S), X = x - d * 170; a.rest(9); yield* S.wait(0.4); const k = S.a('kurtora', { extra: true, x: X, y: -420, f: d }); k.pose('back', 300); S.snd('chime', 0.8, 0.6); S.snd('charge', 0.5, 0.7); if (!S.skipping) { FX.ring(X, -60, { r0: 20, r1: 240, life: 0.7, color: '176,124,242', w: 8 }); for (let i = 0; i < 16; i++) FX.add({ type: 'star', x: X + U.rand(-90, 90), y: U.rand(-420, -20), vx: 0, vy: U.rand(-90, -20), life: U.rand(0.5, 1.1), size: U.rand(5, 11), size1: 0, color: '199,155,255', add: true }); } yield* S.over1(1.1, (u) => { k.y = -420 * (1 - U.ease.out(u)); });
          yield* S.say('kurtora', 'Thank you, Sikle. That was ##very## neat. | ##Move.##'); a.pose('bow', 7); yield* S.wait(0.4);
          yield* S.say('sikle', 'Ma\'am.'); S.on('kurtora', 1.5, { k: 3 });
          yield* S.say('kurtora', 'I held that sky up for nine hundred ##years.## | And you\'ve written all ##over## it.', { pose: 'point' }); swap(S, 'kurtora'); }

        yield* leg(S, 3, { tick: during(S, [[1.8, 'dagger', 'SOMEBODY SHOULD HAVE ##FINISHED## YOU.'], [5, 'kurtora', 'People ##do## keep trying.'], [12, 'kurtora', 'And wipe your ##FEET!##'], [14.6, 'dagger', 'I HAVEN\'T ##GOT## ANY.'], [17.4, 'kurtora', 'Then wipe your ##POINT!##']]) });
        const ICE = ST.ent(m, { layer: 'back', k: 0, on: 0, update(dt) { this.t += dt; this.k = U.damp(this.k, this.on, 1.8, dt); }, draw(ctx) { if (this.k < 0.01) return; const w = 2900 * this.k, E = 2700; ctx.save(); ctx.globalAlpha = 0.92; const g = ctx.createLinearGradient(0, 0, 0, 230); g.addColorStop(0, '#9fc9e8'); g.addColorStop(0.35, '#3f6f9c'); g.addColorStop(1, '#16243c'); ctx.fillStyle = g; ctx.fillRect(E - w, 2, w, 330); ctx.globalAlpha = 1; line(ctx, [E - w, 3, E, 3], 5, '#eaf7ff'); for (let i = 0; i < 23; i++) { const X = E - 40 - i * 118; if (X < E - w + 30) break; line(ctx, [X, 34 + 14 * (i % 3), X - 46, 48 + 14 * (i % 3)], 3, 'rgba(255,255,255,0.4)'); } ctx.restore(); } }), RE = { e: null };
        { const { a, x, d } = between(S), X = x - d * 175; ICE.on = 1; S.snd('freeze', 1, 0.8); S.snd('ice', 0.8, 0.7); a.pose('listen', 7); yield* S.wait(0.9); const y = S.a('nyx', { extra: true, x: X, f: d }); bare(y); y.alpha = 0; y.pose('kneel', 300); S.snd('whoosh', 0.5, 0.5); yield* S.over1(0.5, (u) => { y.alpha = u; }); y.pose('stand', 5); yield* S.wait(0.4);
          yield* S.say('nyx', 'We\'d like a word.'); a.f = -d;
          yield* S.say('kurtora', '##We?##'); RE.e = beneath(S, () => (S.q.def.id === 'nyx' ? S.q : S.acts.nyx)); S.on(y, 1.6, { k: 2, dy: 62 }); S.snd('chime', 0.8, 0.7); yield* S.wait(2); S.on([a, y], 1.3, { k: 2.4 });
          yield* S.say('kurtora', '...Ah. | Do take your ##time.##'); a.pose('bow', 7); yield* S.wait(0.5); armed(y); swap(S, 'nyx'); }

        { let nx = 4; const he = during(S, [[1.4, 'nyx', 'You take the left.'], [3.6, 'cryonyx', '...', { at: { x: 640, y: 676 }, hold: 1 }], [5.4, 'nyx', 'You ##always## take the left.'], [10.5, 'dagger', 'THERE\'S NOBODY ##THERE.## IT\'S ONLY A BLOT.', { hold: 2 }], [14.4, 'nyx', 'I can read his ##writing.##'], [20, 'cryonyx', '...', { at: { x: 640, y: 676 }, hold: 1 }]]);
          yield* leg(S, 4, { tick(dt, f) { he(dt); nx -= dt; if (nx < 0 && !f.B.over) { nx = 4.6; const X = f.B.x; S.snd('ice', 0.9, 0.8); ST.ent(m, { T: 1.1, layer: 'front', draw(ctx) { const u = this.t, k = U.ease.outBack(U.clamp((u - 0.35) / 0.16, 0, 1)) * U.clamp((1.1 - u) * 5, 0, 1); if (u < 0.35) { ctx.globalAlpha = 0.6; disc(ctx, X, 4, 60 * u / 0.35, null, 4, '#9fd4f5'); ctx.globalAlpha = 1; } else for (const [dx, h, w] of [[-46, 150, 20], [0, 262, 27], [44, 176, 21]]) shape(ctx, [X + dx - w, 4, X + dx * 1.2 - 3, -h * k, X + dx + w, 4], '#bfe4fa', 4, '#16305f'); }, update(dt2) { this.t += dt2; if (!this.did && this.t > 0.36) { this.did = 1; S.snd('shatter', 0.7); m.cam.shake(6); if (!f.B.over && f.hp > 0) f.takeHit({ dmg: 46, kb: [0, 0], stun: 0, kbDir: 1, x: X, element: 'ice' }, S.q, X, -120); FX.iceBurst(X, -90, 12, 420, 0.5); } if (this.t > this.T) this.dead = true; } }); } } }); }
        { const { a, x, d } = between(S), B = giant(S); if (B) { const p = B.pose1; B.pose1 = (dt) => { p(dt); B.rot += 0.02 * sin(S.t * 41); if (!S.skipping && Math.random() < 0.3) ST.fx.pool(m).add(B.x + U.rand(-20, 20), -B.h + U.rand(-20, 60), U.rand(-60, 60), 0, U.rand(2, 5), BLACK); }; } a.pose('kneel', 8); S.cam(x + d * 260, -260, 0.82, 3); yield* S.wait(0.8);
          yield* S.say('dagger', 'I\'M NOT ##DONE.##'); const b = S.a('superior', { extra: true, x: x - d * 520, y: -620, f: d }); b.hover = true; b.pose(SL.SuperiorKit.K.fly, 300); S.snd('sonic', 1); S.snd('whoosh', 1, 0.8); S.wide(x + d * 60, 0.95, 2.4); yield* S.over1(0.42, (u) => { b.x = x - d * U.lerp(520, 180, u); b.y = -620 * (1 - u * u); }); b.hover = false; b.y = 0; b.pose(SL.SuperiorKit.K.heroLand, 60); S.snd('boom', 1); S.shake(18); if (!S.skipping) { FX.rockBurst(b.x, -4, 12, 420, 0.9, 0); FX.ring(b.x, 0, { r0: 20, r1: 300, life: 0.45, color: '255,255,255', w: 12, flat: 0.3 }); } yield* S.wait(0.6);
          yield* S.say('superior', 'NEITHER AM ##I!##', { pose: 'hips' }); a.f = -d; a.pose('cross', 7);
          yield* S.say('nyx', '...##You.## You gave him a hundred and four ##names.##');
          yield* S.say('superior', 'I DID.', { size: 27 }); S.on(b, 1.7, { k: 1.8 }); b.pose('stand', 5); yield* S.wait(0.8);
          yield* S.say('superior', 'I\'D LIKE THEM ##BACK!##', { pose: 'fist', size: 40 }); swap(S, 'superior'); if (RE.e) RE.e.on = 0; ICE.on = 0; }

        m.ultEvery = 6; yield* leg(S, 5, { dmg: 1.9, tick: during(S, [[1.4, 'dagger', 'I TOOK OUT ##FLIGHT.## I TOOK OUT ##STRENGTH.##', { hold: 2 }], [5.4, 'superior', 'YOU FORGOT ##BREAKFAST!##'], [12, 'mano', 'She\'s doing the ##FLYING!##'], [17, 'dagger', '##WHY## WON\'T YOU LIE ##DOWN.##'], [20, 'superior', 'THEY\'RE ##WATCHING!##']]) });

        // ---- the one line ----
        ICE.dead = true; if (RE.e) RE.e.dead = true; const B1 = giant(S); if (B1) { B1.pose1 = (dt) => { B1.to(1900, 0, 1.6, 4); B1.drive(dt); }; if (!S.skipping) { m.flash('255,255,255', 0.6); ST.fx.splat(B1.x, -B1.h, 40, { m, col: BLACK, v: 1.5 }); } S.snd('screech', 0.8, 0.4); S.shake(18); } FX.reset();
        const br = S.a('superior'); br.at(1200, 0, -1); br.pose('kneel', 300); S.out('mano'); S.out('somni'); const M2 = S.a('mano', { extra: true, x: 700, f: 1 }), V = S.a('neve'), WHO = [['mano', 840], ['sikle', 920], ['kurtora', 1135], ['volt', 690], ['rumble', 762], ['flaris', 612], ['tempo', 1222], ['maren', 540], ['glyph', 1330], ['masque', 1392], ['solis', 1070], ['fern', 468], ['mixup', 1508], ['entropy', 1556], ['nyx', 396], ['somni', 1180]]; V.at(1712, 0, -1); V.rest(300); S.wide(1000, 0.92).cut(); M2.go(980, 330); yield* S.wait(1.1); br.pose('stand', 5); yield* S.until(() => !M2.moving, 3); yield* S.wait(0.4);
        yield* S.say('mano', '...Did we ##win?##', { pose: 'listen' }); yield* S.wait(0.9); if (B1) { B1.f.gone = true; B1.f.kv = { hide: true, noShadow: true }; } S.snd('rumble', 0.8, 0.4);
        yield* S.say('dagger', 'IT DOESN\'T MATTER HOW MANY OF YOU THERE ##ARE.## | I ONLY EVER NEEDED THE ##ONE LINE.##', { at: { x: 640, y: 40 } }); const LN = lastLine(S); LN.flat = 1; S.cam(1080, -330, 0.8, 5); M2.pose('shock', 14); br.pose('shield', 14); S.snd('screech', 0.5, 0.3); yield* S.over1(0.42, (k) => { LN.y = U.lerp(1280, 204, k * k); }); LN.flat = 0; S.snd('clang', 1.4, 0.4); S.snd('gong', 1, 0.6); S.snd('quake', 1.2, 0.6); S.shake(30); if (!S.skipping) { m.flash('255,255,255', 0.7); FX.sparks(1660, -210, 40, '255,120,90', -Math.PI / 2, 3, 900); FX.ring(1660, -210, { r0: 20, r1: 320, life: 0.5, color: '211,16,28', w: 10 }); } M2.pose('cower', 40); br.pose('kneel', 40); yield* S.wait(1.7); S.on('shin', 1.35, { k: 2.2, dy: -40 }); yield* S.wait(1.5);
        yield* S.say('superior', '...HE\'S ##GOT## IT!');
        yield* S.say('neve', 'It can\'t go ##through## him. | He\'s ##finished.##'); yield* S.wait(0.3); S.wide(960, 0.8, 2.2); S.snd('creak', 1, 0.5); yield* S.over1(1.4, (k) => { LN.y = U.lerp(204, 186, U.ease.inOut(k)); LN.j = 2 * k; }); S.shake(6); for (const [id, x] of WHO) if (id !== 'mano') { const s = x < 1000 ? -1 : 1; S.a(id, { extra: true, x: 1000 + s * 1050, f: -s }); } yield* S.wait(0.4);
        yield* S.say('superior', 'NOT AT ##THIS## END!'); M2.pose('stand', 7); yield* S.wait(0.5); M2.f = -1; M2.pose('hold', 7); yield* S.wait(0.5);
        yield* S.say('mano', '...I\'ve got the ##hands## for it, now.', { size: 30 });
        // hold it up
        let HANDS = null; if (S.fight()) {
          m.hold(); S.noSkip = true; const Z = { t: 0, v: 0, n: 0, st: 0, beat: 0 }, touch = () => SL.Input.touchMode; HANDS = ST.ent(m, { layer: 'front', k: 0, on: 1, update(dt) { this.t += dt; this.k = U.damp(this.k, this.on, 5, dt); if (!this.on && this.k < 0.03) this.dead = true; }, draw(ctx) { const A1 = SL.Bosses && SL.Bosses.art, a = S.acts.mano; if (!A1 || !a) return; for (const sd of [-1, 1]) { const X = a.x + sd * 74; A1.drawGlove(ctx, { side: sd, x: X, y: -LN.at(X) + 62 + (1 - this.k) * 160 + 2 * sin(S.t * 31 + sd), rot: sd * 0.12, pose: 'open', sc: 0.42, pad: 10, lw: 7, alpha: 0.92 * this.k }, false); } } });
          const CUE = [[0, () => { lifts(S, LN, 'mano', 840); S.aim('HOLD IT UP'); }], [0.7, () => lifts(S, LN, 'superior', 1276)], [2.6, () => { lifts(S, LN, 'sikle', 920); S.bark('superior', 'STRENGTH! FLIGHT! ##BREAKFAST!##', { hold: 1.6 }); Z.kick = 13; }], [5, () => { lifts(S, LN, 'kurtora', 1135); S.bark('kurtora', 'I held a ##whole sky## up, thank you!', { hold: 1.6 }); Z.kick = 12; }], [6.4, () => S.bark('neve', '##Push!##')], [7.4, () => { lifts(S, LN, 'volt', 690); lifts(S, LN, 'rumble', 762); S.bark('volt', 'On ##three!##', { hold: 0.7 }); }], [8.3, () => { S.bark('rumble', '##THREE!##', { hold: 1 }); Z.kick = 22; S.snd('thunder', 1); }], [10, () => { for (const [id, x] of WHO.slice(5)) lifts(S, LN, id, x, id === 'somni' ? 0.55 : 0); }], [11, () => { S.bark('maren', '##Here!##', { hold: 1.2 }); S.bark('tempo', 'Here.', { hold: 1.2 }); Z.kick = 14; }], [11.6, () => { S.bark('flaris', '##HERE!##', { hold: 1.2 }); S.bark('masque', '##Present!##', { hold: 1.2 }); Z.kick = 10; }], [12.2, () => { S.bark('glyph', '> here', { hold: 1.2 }); S.bark('solis', '##HERE!##', { hold: 1.2 }); Z.kick = 10; }], [14.2, () => S.bark('fern', '**GRUDU! | IT\'S ##MORNING!##**', { hold: 1.8 })], [16.2, () => { Z.up = 1; }]]; let ci = 0;
          S.screenFx = (ctx) => { const T = touch() ? 'TAP' : 'J', w = touch() ? 120 : 84, p = Z.beat, y = 612 + 7 * p; ctx.save(); ctx.globalAlpha = U.clamp(Z.t * 4, 0, 1) * (Z.up ? 0.25 : 1); rect(ctx, 556 - w / 2, y - 40, w, 74, p > 0.4 ? '#ffe9a8' : '#fffdf4', 6); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '700 46px ' + UI.FONT2; ctx.fillText(T, 556, y + 14); SL.Doodle.title(ctx, 'HOLD', 694, 640, 62, { color: '#fbf5ea' }); ctx.restore(); const low = U.clamp((150 - LN.y) / 38, 0, 1); if (low > 0) { const g = ctx.createRadialGradient(640, 360, 300, 640, 360, 780); g.addColorStop(0, 'rgba(211,16,28,0)'); g.addColorStop(1, 'rgba(211,16,28,' + 0.55 * low + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720); } };
          while (!Z.done) {
            const dt = S.dt; Z.t += dt; Z.beat = Math.max(0, Z.beat - dt * 6); while (ci < CUE.length && Z.t > CUE[ci][0]) CUE[ci++][1](); const st = Z.t < 5 ? 0 : Z.t < 8 ? 1 : Z.t < 11 ? 2 : 3;
            if (SL.Input.hit('confirm') || SL.Input.keyPressed('KeyJ') || SL.Input.keyPressed('KeyZ') || SL.Input.click()) { Z.v += 20; Z.beat = 1; S.snd('thunk', 0.35, 0.6 + 0.1 * Math.random()); S.shake(2.4); } if (Z.kick) { Z.v += Z.kick * 2.1; Z.kick = 0; S.shake(9); S.snd('heavy', 0.7, 0.8); }
            const dv = Math.min(Z.v, Z.v * 2.8 * dt); Z.v -= dv; LN.y = Math.min(216, LN.y + dv - [42, 58, 76, 92][st] * dt * (Z.up ? 0 : 1)); LN.j = 2 + 2.6 * (1 - U.clamp((LN.y - 112) / 92, 0, 1)); const gp = m.arena.props.find((p) => p.n === 'gate'); if (gp) gp.y = Math.max(0, 204 - LN.at(1660)); if (Math.floor(Z.t * 1.3) !== Z.cr) { Z.cr = Math.floor(Z.t * 1.3); S.snd('creak', 0.4, 0.4 + 0.2 * Math.random()); }
            if (LN.y < 112 && !Z.up) { S.shake(30); S.snd('slash', 1.4, 0.5); S.lost({ name: 'EVERYBODY', colors: { main: INK } }); while (S.over) yield; return; }
            if (Z.up) { Z.done = 1; } yield;
          }
          S.screenFx = null; S.noSkip = false; S.barT = 1;
        } else { for (const [id, x] of WHO) lifts(S, LN, id, x, id === 'somni' ? 0.55 : 0); lifts(S, LN, 'superior', 1276); }

        // he was only asleep
        const HILL = { n: 'grudu', x: 330, y: 470, s: 0.62, g: 1 }; m.arena.props.push(HILL); S.snd('quake', 1.3, 0.5); S.snd('rumble', 1.2, 0.4); S.cam(840, -270, 0.8, 2); const y0 = LN.y; S.fork(S.over1(1.5, () => S.shake(5))); yield* S.over1(1.9, (k) => { const e = U.ease.inOut(k); HILL.y = 470 * (1 - e); LN.y = U.lerp(y0, 232, U.clamp((k - 0.35) / 0.5, 0, 1)); LN.j = 2; }); LN.j = 1;
        yield* S.say('grudu', 'Hm.', { at: { x: 330, y: 200 }, name: 'GRUDU', size: 40 }); S.a('fern').loop('cheer');
        yield* S.say('fern', '##GRUDU!##'); yield* S.wait(0.3);
        // as far as it goes
        const BS = S.a('rumble'); BS.y = 0; BS.floor = undefined; BS.rest(20); BS.f = 1; BS.go(1540, 620); S.on(BS, 1.25, { k: 3, dx: 60 }); yield* S.until(() => !BS.moving, 3); BS.f = 1; BS.pose('reach', 9); yield* S.wait(0.7);
        yield* S.say('rumble', 'HE SAID HE\'D SEE HOW ##FAR## IT WENT.', { size: 28 }); BS.pose('fist', 12); S.snd('heft', 1); S.snd('creak', 0.8, 0.6); yield* S.over1(0.8, (k) => { BS.shake = 2 * k; WS.y = -26 * k * k; WS.r = 0.07 + 0.03 * sin(k * 40); }); BS.shake = 0; S.snd('slab', 1); S.shake(12); WS.dead = true; BS.f = -1; const CR = ST.ent(m, { layer: 'front', on: 1, a: -0.5, draw(ctx) { if (!this.on) return; const h = BS.pup.J.hF; ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(Math.PI + this.a * BS.f); ctx.scale(0.56, 0.56); ST.planted(ctx, 0, -40, 346); ctx.restore(); } }); BS.pose('up1', 14); if (!S.skipping) FX.rockBurst(1572, -4, 10, 380, 0.8, 0); yield* S.wait(0.4);
        yield* S.say('rumble', '...IT\'S ##REALLY## HEAVY.', { size: 28 }); S.bark('volt', '##RUMBLE!## NOW!', { hold: 0.8 }); yield* S.wait(0.35); const SW = ST.ent(m, { layer: 'front', on: 0, draw(ctx) { if (this.on) planted(ctx, LX, -LN.y - 176, 6); } }); BS.pose('up1', 300); S.cam(1010, -330, 0.86, 3); S.snd('thunder', 1.2, 0.8); const bx = BS.x; BS.hover = true; yield* S.over1(0.62, (k) => { BS.x = U.lerp(bx, LX + 8, k); BS.y = -560 * sin(Math.PI * 0.62 * k) / sin(Math.PI * 0.62) * (k < 0.8 ? 1 : 1); }); S.snd('whoosh', 1, 0.5); yield* S.over1(0.13, (k) => { BS.y = U.lerp(-560, -LN.y - 60, k * k); }); SW.on = 1; CR.on = 0; CR.dead = true; BS.hover = false; BS.y = -LN.y - 176; LN.flat = 1; LN.y = 232; LN.j = 0; S.snd('slab', 1.5); S.snd('weigh', 1.2); S.snd('clang', 1.3, 0.5); S.snd('boom', 1, 0.6); S.shake(30); if (!S.skipping) { m.flash('255,255,255', 0.85); m.slow(0.25, 0.7); FX.sparks(LX, -232, 50, '255,214,150', -Math.PI / 2, 3, 1000); FX.rockBurst(LX, -4, 16, 560, 1, 0); FX.dust(LX, 0, 20); } BS.air = true; BS.vx = 170; BS.vy = -260; BS.f = -1; yield* S.until(() => !BS.air, 2); BS.y = 0; BS.air = false; BS.pose('kneel', 14); yield* S.wait(1); BS.pose('stand', 5); BS.f = -1; S.on(BS, 1.6, { k: 2 }); yield* S.wait(0.6);
        yield* S.say('rumble', 'THIS ##FAR!##', { size: 40 }); S.cam(1000, -240, 0.92, 1.6); yield* S.wait(0.9);
        // and there's a line one way, and a line the other
        if (HANDS) HANDS.on = 0; for (const a of Object.values(S.acts)) if (a !== BS && a.id !== 'shin' && a.lp) { a.y = 0; a.floor = 0; a.pose('listen', 7); } S.a('somni').loop('sleep'); S.snd('snap', 1, 0.6); S.snd('crumble', 1); yield* S.over1(1.1, (k) => { LN.k = Math.max(0.001, k); if (!S.skipping && Math.random() < 0.8) { const h = U.lerp(1500, 168, U.ease.out(k)); for (const s of [-1, 1]) if (h < 1000) ST.fx.scraps(LX + s * h, -232, 2, { m, v: 0.8, col: [RED, '#ff8a80'] }); } }); yield* S.wait(1); S.on(['mixup'], 1.5, { k: 2 }); named(true); S.a('mixup').rest(); yield* S.wait(0.3);
        yield* S.say('mixup', '...It\'s a ##plus.##'); named(false); S.a('mano').rest(); V.go(1330, 260); S.wide(1150, 1.02, 1.8); yield* S.until(() => !V.moving, 4);
        yield* S.say('neve', 'He was ##nearly## one already. | He only had one leg too long.'); yield* S.wait(0.4);
        const PL = ST.ent(m, { layer: 'back', a: 0, k: 1, draw(ctx) { if (this.a <= 0) return; ctx.globalAlpha = this.a; K.glow(ctx, LX, -250, 440, '255,226,150', 0.85); const r = 196 * this.k, h = 43 * this.k, P2 = [-h, -r, h, -r + 5, h + 3, -h, r, -h - 3, r - 4, h, h, h + 2, h - 3, r, -h, r - 4, -h - 2, h, -r, h + 3, -r + 3, -h, -h, -h - 2]; ctx.save(); ctx.translate(LX, -250); for (const [lw, c] of [[26, '#ffffff'], [7, INK]]) { ctx.beginPath(); for (let i = 0; i < P2.length; i += 2) ctx[i ? 'lineTo' : 'moveTo'](P2[i], P2[i + 1]); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke(); } ctx.fillStyle = BLACK; ctx.fill(); line(ctx, [-h + 14, -r + 22, -h + 12, -h - 14], 6, 'rgba(255,255,255,0.35)'); line(ctx, [-r + 22, -h + 14, -h - 14, -h + 12], 6, 'rgba(255,255,255,0.35)'); ctx.restore(); ctx.globalAlpha = 1; } }), WB = worldBack(S, LX, -240); const iP = m.ents.indexOf(PL); if (iP >= 0) { m.ents.splice(iP, 1); m.ents.push(PL); } m.as.nightT = 0; S.cam(1000, -270, 0.8, 1.4); S.snd('ultStart', 1); S.snd('chime', 1, 1); S.snd('gong', 1, 1.3); if (!S.skipping) m.flash('255,250,220', 0.9); SW.dead = true; LN.off = true; PL.a = 1; S.fork(S.over1(0.5, (k) => { PL.k = U.ease.outBack(k); })); S.shake(14); let cn = 0; yield* S.over1(2.6, (k) => { WB.r = 2500 * k * k; if (Math.floor(k * 9) > cn) { cn = Math.floor(k * 9); S.snd('chime', 0.7, [1, 1.125, 1.26, 1.5, 1.68, 2, 2.25, 2.52, 3][cn % 9]); } }); WB.r = 9999; S.a('neve').loop('cheer'); for (const id of ['mano', 'volt', 'flaris', 'maren', 'solis', 'superior']) S.a(id).loop('cheer'); S.snd('cheer', 1); yield* S.wait(2.4);

        // and somebody very small, sat at the bottom of it
        yield* S.fadeOut(0.4, '#fffdf4'); FX.reset(); PL.dead = true; const at = { kurtora: [770, 1], sikle: [560, 1], nyx: [620, 1], flaris: [690, 1], fern: [905, 1], neve: [1290, -1], rumble: [1180, -1], volt: [1300, -1], mano: [1455, -1], mixup: [1515, -1], superior: [430, 1], tempo: [370, 1], maren: [1575, -1], solis: [310, 1], masque: [250, 1], glyph: [190, 1], entropy: [1780, -1], somni: [1850, -1] }; for (const id of Object.keys(at)) { const a = S.a(id); a.y = 0; a.floor = undefined; a.at(at[id][0], 0, at[id][1]); a.rest(300); } S.a('somni').loop('sleep'); S.a('nyx').pup.bladeA = 0; bare(S.a('nyx')); const Q = S.a('obelus', { x: 1010, f: -1 }); Q.pup.fx.nopen = true; Q.pup.fx.unmask = 1; Q.pup.fx.sad = 1; Q.pose('slump', 300); S.on(Q, 1.5).cut(); S.fadeK = 1.4; S.fadeT = 0; yield* S.wait(2.2);
        S.a('fern').go(925, 90); S.on([Q, 'fern'], 1.55, { k: 1.6 }); yield* S.until(() => !S.a('fern').moving, 2); S.a('fern').pose('listen', 6);
        yield* S.say('fern', 'You\'ve got a ##face!##'); Q.pose('think', 5); yield* S.wait(0.7);
        yield* S.say('obelus', '...Have I?');
        yield* S.say('fern', 'It\'s ##smiling!##'); S.a('fern').rest(); yield* S.wait(0.5); Q.pose('slump', 4);
        yield* S.say('obelus', 'It\'s meant to be. | They wanted to see if the pen ##worked.##'); yield* S.wait(0.4);
        yield* S.say('obelus', '...It did.'); S.a('kurtora').go(840, 90); S.on([Q, 'kurtora'], 1.35, { k: 1.4 }); yield* S.wait(1);
        yield* S.say('kurtora', '##Who## did?');
        yield* S.say('obelus', 'I never saw. They went on to something else.'); yield* S.wait(1); S.a('kurtora').pose('sad', 4); yield* S.wait(0.5);
        yield* S.say('kurtora', '...Nobody finished ##me,## either.'); S.on(Q, 1.7, { k: 1.4 }); yield* S.wait(0.4);
        yield* S.say('obelus', 'They drew a face. And then they drew a line through it, to see if it would cross ##out.## | So I thought that that must be what it was ##for.##'); yield* S.wait(0.7); S.a('neve').go(1062, 200); S.on([Q, 'neve'], 1.5, { k: 1.8 }); yield* S.until(() => !S.a('neve').moving, 3); stub(S.a('neve')); S.a('neve').pose('kneel', 6);
        yield* S.say('neve', 'Hold ##still.##'); const DT = ST.ent(m, { layer: 'front', n: 0, draw(ctx) { for (let i = 0; i < this.n; i++) disc(ctx, 966 + i * 18, 22, 6, '#ffffff', 0); for (let i = 0; i < this.n; i++) disc(ctx, 966 + i * 18, 22, 4.8, '#1d6e39', 0); } }); for (let i = 1; i <= 6; i++) { DT.n = i; S.snd('pluck', 0.8, 0.8 + i * 0.1); yield* S.wait(0.22); } S.a('neve').pose('stand', 6); yield* S.wait(0.3);
        yield* S.say('neve', '##Stet.##'); Q.pose('floor', 4); yield* S.wait(0.7);
        yield* S.say('obelus', '...What did you do that ##for.##');
        yield* S.say('neve', 'You ##shouldn\'t## have been.'); Q.pup.fx.sad = 0; S.on(Q, 1.9, { k: 1.1 }); yield* S.wait(2.2);
        yield* S.say('obelus', '...There I am.'); yield* S.wait(1.4); Q.pose('stand', 3); yield* S.wait(0.8);
        // there's one more he'd forgotten to say
        const R = S.a('rumble'); R.go(1120, 110); S.a('neve').go(1200, 160); S.on([Q, R], 1.45, { k: 1.6 }); yield* S.until(() => !R.moving, 3); S.a('neve').f = -1; Q.f = 1; Q.pose('hold', 4); const COL = ST.ent(m, { layer: 'front', jig: 0, draw(ctx) { if (this.off) return; const h = Q.pup.J.hF, sw = this.jig ? 7 * sin(this.t * 22) * Math.max(0, 1 - (this.t - this.jig)) : 0; pen(ctx, 7, INK); ctx.beginPath(); ctx.ellipse(h.x + Q.f * 8, h.y + 8, 15, 10, 0.2, 0, 7); ctx.stroke(); pen(ctx, 4, RED); ctx.stroke(); disc(ctx, h.x + Q.f * 8 + sw, h.y + 23, 5, '#ffd95a', 2.4); } }); yield* S.wait(0.9);
        yield* S.say('rumble', 'TELL HIM. | IT\'S ONLY ##ONE WORD.##', { size: 28 }); S.on(Q, 1.9, { k: 1.2 }); yield* S.wait(1.7);
        yield* S.say('obelus', '...Good.'); yield* S.wait(1.1);
        yield* S.say('obelus', 'Very good.'); yield* S.wait(0.7); COL.jig = COL.t; S.snd('chime', 0.5, 2.4); yield* S.wait(0.12); S.snd('chime', 0.4, 2.7); yield* S.wait(0.3);
        yield* S.act('obelus', 'The tag on the collar jingles. | There isn\'t any wind.'); yield* S.wait(1.2); S.on([Q, R], 1.4, { k: 1.8 });
        yield* S.say('obelus', 'There. | I put something ##in.##');
        yield* S.say('rumble', 'THAT WAS ##THREE!##', { pose: 'wide' }); R.rest(); yield* S.wait(0.5); Q.f = -1; Q.pose('stand', 5); S.on([Q, 'kurtora'], 1.35, { k: 1.8 }); S.a('kurtora').rest();
        yield* S.say('kurtora', 'I suppose that you\'d better ##stay.## | You\'d have to wipe your ##feet.##'); yield* S.wait(0.3);
        yield* S.say('obelus', 'That\'s very kind.'); yield* S.wait(0.5);
        yield* S.say('obelus', 'There are two things that you can do with a mark like me. You can put it after a name, when they\'ve ##died.##'); S.wide(1000, 0.9, 1.1); yield* S.wait(0.6);
        yield* S.say('obelus', '...Or you can put it in the middle of a line, to say that there\'s ##more,## further down. | I\'d forgotten that there was another one.'); yield* S.wait(0.9); Q.f = 1; S.on(Q, 2.1, { k: 1.1 }); Q.pose('listen', 3); yield* S.wait(1.1);
        yield* S.say('obelus', 'You may go on reading, if you\'d like to. | I shan\'t say a word.', { at: { x: 640, y: 210 } }); yield* S.wait(0.6);
        yield* S.say('obelus', '...I may put the odd ##note.##', { at: { x: 640, y: 210 } }); yield* S.wait(0.5); S.snd('chime', 0.8, 0.8); if (!S.skipping) FX.ring(Q.x, -60, { r0: 8, r1: 120, life: 0.6, color: '211,16,28', w: 6 }); const dg = { k: 0 }; ST.ent(m, { layer: 'front', draw(ctx) { ctx.save(); ctx.translate(Q.x, 2); const s = U.lerp(0.2, 0.075, dg.k); ctx.scale(s, s); K.dagger(ctx, 1, 0, RED, 26); ctx.restore(); } }); Q.hide(); COL.off = 1; yield* S.over1(0.7, (k) => { dg.k = U.ease.out(k); }); yield* S.wait(0.5); const fn = footnote(S, 'Hello.'); yield* S.wait(2.6); fn.end(); yield* S.wait(0.8); yield* S.fadeOut(1.4, '#fffdf4');
      } },
    ],
  });
  /** what the epilogue borrows */
  ST.pageKit = { footnote, register, call, bare, beneath, named };
  void bare; void armed; void rect; void shape; void cos; void TAU; void GREEN; void UI; void poly; void during; void pen;
})();
