/* Stick Legends — STORY MODE: what BRINGER's been doing. One scene at the end of chapters 2, 4, 6 and 8; he doesn't walk into the story till chapter 12.
   Nobody sent him and he isn't on anybody's side. There's supposed to be one left at the end, he's always the one, and somebody else has started.
   Loaded before the chapters; each of them puts its own scene on the end of its list (ST.bringer.*). */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, ST = SL.Story, INK = SL.INK, K = ST.art, RED = ST.RED, BK = SL.BringerKit, KB = BK.K, sin = Math.sin, abs = Math.abs, TAU = Math.PI * 2, rnd = SL.Doodle.rnd, { line, disc, pen } = K, COB = '61,123,255', COBL = '169,205,255';
  const Q = {
    seat: P(0.5, 0.5, 0.62, 0.5, 0.4, 0.75, 1.5, -1.42, 1.22, -1.5), seatUp: P(0.34, -0.12, 0.72, 0.5, 0.5, 0.75, 1.5, -1.42, 1.22, -1.5), land: P(0.92, 0.1, 0.62, 0.1, -1.35, 0.35, 1.5, -2.0, -0.35, -1.5), look: P(0.02, -0.42, 0.16, 0.22, -0.18, 0.3, 0.2, -0.12, -0.24, -0.08), stand: P(0.06, 0.08, 0.2, 0.32, -0.22, 0.34, 0.24, -0.16, -0.28, -0.1),
    read: P(0.05, 0.26, 1.25, 0.75, -0.2, 0.34, 0.22, -0.14, -0.26, -0.1), grip: P(-0.06, 0.02, 1.62, 0.0, -0.75, 0.9, 0.72, -0.45, -0.72, -0.12), heave: P(-0.42, 0.12, 1.5, 0.5, 1.15, 0.9, 1.05, -0.75, -0.62, -0.32),
  };

  // ---------------- the usual ----------------
  const cobalt = (S, x, y, n) => { if (S.skipping) return; FX.ring(x, y, { r0: 14, r1: 200, life: 0.34, color: COB, w: 11 }); FX.ring(x, y, { r0: 8, r1: 120, life: 0.24, color: COBL, w: 6 }); FX.sparks(x, y, n || 14, COBL, -Math.PI / 2, 3, 520); };
  const red = (S, x, y, d, n, pw) => { if (!S.skipping && SL.Gore) SL.Gore.spray(x, y, d, n, pw || 1); };
  /** you hear him before you see him: once for every step */
  const tread = (S, b, v) => { const T = { on: true, v: v || 1 }; S.fork((function* () { let u = 0.4; while (T.on) { u += S.dt; if (u > 0.6 && b.moving && !b.air) { u = 0; S.snd('bass', 0.9 * T.v, 0.45); S.shake(4 * T.v); if (!S.skipping && !b.gone) { FX.ring(b.x, -2, { r0: 10, r1: 130, life: 0.5, color: COB, w: 6, flat: 0.25 }); FX.dust(b.x, 0, 2); } } yield; } })()); return T; };
  /** a mark's only ink */
  const burst = (S, id, n) => { const a = S.a(id), s = a.scale || 1, x = a.x, y = a.y - 54 * s; S.out(id); S.snd('splat', 1.1); S.snd('crunch', 1, 0.75); if (!S.skipping) { ST.fx.splat(x, y, n || 22, { m: S.m, v: 1.2 }); for (let i = 0; i < 3; i++) ST.fx.puddle(S.m, x - 40 + i * 40, 0, 1.6, 34 * s); } };
  const mark = (S, id, kind, o) => S.a(id, Object.assign({ extra: true, def: ST.markDef(kind) }, o));
  /** the crosshair and the ring over his head, with a light of their own */
  const eyes = (ctx, b, t, a) => { const J = b.pup.J, B = BK.pal(b), f = 0.85 + 0.15 * sin(t * 3.1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; K.glow(ctx, J.head.x, J.head.y - 8, 92, COB, 0.34 * a * f); ctx.restore(); b.def.decor.hair(ctx, b.pup, J, a); };

  // =====================================================================
  // A STAGE WITH NO LIGHTS IN IT
  // =====================================================================
  /** somewhere to keep one man. Nine hundred years of him counting on the wall, and what she sewed it shut with */
  const wall = (x, w, h) => {
    x.fillStyle = '#23243a'; x.fillRect(0, 0, w, h); const r = U.rng(9); for (let j = 0; j < 9; j++) for (let i = -1; i < 14; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.14)'; x.fillRect(i * 118 + (j % 2) * 59, j * 60, 114, 56); }
    x.lineCap = 'round'; for (let j = 0; j < 8; j++) for (let i = 0; i < 27; i++) { if (r() < 0.12) continue; const X = 14 + i * 59 + r() * 7, Y = 26 + j * 58 + r() * 8, H = 27 + r() * 7; x.strokeStyle = r() < 0.16 ? '#5b95ff' : '#8f93b5'; x.lineWidth = 3; x.beginPath(); for (let q = 0; q < 4; q++) { x.moveTo(X + q * 9 + r() * 3, Y); x.lineTo(X + q * 9 + r() * 3 - 1, Y + H); } x.moveTo(X - 6, Y + H * 0.8); x.lineTo(X + 36, Y + H * 0.2); x.stroke(); }
  };
  const threads = (ctx, x, t) => { for (let i = 0; i < 9; i++) { const X = x + (i - 4) * 58, L = 330 + 190 * (0.5 + 0.5 * rnd(i, 2)), w = 7 * sin(t * 0.9 + i * 1.7); for (const [l, c] of [[5, INK], [2.6, i % 2 ? '#8f5f9a' : '#6f5aa0']]) { pen(ctx, l, c); ctx.beginPath(); ctx.moveTo(X, -780); ctx.quadraticCurveTo(X + w * 0.4, -780 + L * 0.6, X + w, -780 + L); ctx.stroke(); } } };
  K.props.slab = (x) => { K.shape(x, [-30, 2, -26, -24, 128, -26, 134, 2], '#3a3b55', 4); line(x, [-10, -13, 96, -15], 2, 'rgba(15,15,30,0.6)'); };
  /** the seventh lock. It was a good one */
  K.props.lock = (x, q) => { for (const s of [-1, 1]) { x.save(); x.translate(s * 25 * (q.k || 1), -5); x.scale(1, 0.34); x.rotate(s * 0.3); for (const [w, c] of [[17, INK], [9.5, '#2f62d8'], [3, '#a9cdff']]) { pen(x, w, c); x.beginPath(); x.arc(0, 0, 47, s > 0 ? -1.2 : Math.PI - 1.2, s > 0 ? 1.2 : Math.PI + 1.2); x.moveTo(s * 20, 0); x.lineTo(s * 68, 0); x.stroke(); } x.restore(); } };
  K.props.cellDoor = (x) => { const g = x.createLinearGradient(0, -250, 0, 0); g.addColorStop(0, '#8d7fb0'); g.addColorStop(1, '#efe2ff'); K.shape(x, [-62, 2, -62, -236, 62, -236, 62, 2], g, 12); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const Y = -214 + i * 34, l = 16 + 16 * abs(rnd(i, s + 4)); for (const [w, c] of [[6, INK], [3, i % 2 ? '#ff9be8' : '#c79bff']]) line(x, [s * 80, Y, s * (80 - l), Y + 13 + 6 * rnd(i, 9)], w, c); } };
  K.define('cell', {
    w: 2400, theme: ['#23243a', INK], init(st) { st.L = []; st.streak = []; st.black = 0.985; st.eyes = 0; },
    ambient(dt, cam, st) { for (const q of st.L) if (q.life) { q.t += dt; q.dead = q.t > q.life; } st.L = st.L.filter((q) => !q.dead); for (const q of st.streak) q.t += dt; st.streak = st.streak.filter((q) => q.t < 0.32); },
    sky(ctx) { ctx.fillStyle = '#12121f'; ctx.fillRect(-10, -10, 1300, 740); }, layers: [{ p: 1, y: 561, w: 1652, h: 620, under: '#23243a', draw: wall }],
    mid(ctx, cam, t, st) { cam.world(ctx); threads(ctx, 1500, t); void st; },
    ground: { body: [[0, '#34354f'], [0.2, '#20202f'], [1, '#0c0c14']], tile: { w: 700, h: 200, draw(x) { for (let i = 0; i < 6; i++) line(x, [i * 118 + (i % 2) * 18, 3, i * 118 - 26, 60], 2, 'rgba(8,8,18,0.5)'); line(x, [0, 58, 700, 58], 2, 'rgba(8,8,18,0.5)'); } } },
    front(ctx, cam, t, st) {
      const c = st.dk || (st.dk = K.make(320, 180, () => {})), x = c.getContext('2d'); x.setTransform(0.25, 0, 0, 0.25, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 1280, 720); x.fillStyle = 'rgba(5,5,12,' + st.black + ')'; x.fillRect(0, 0, 1280, 720); x.globalCompositeOperation = 'destination-out';
      for (const q of st.L) { const k = q.a * (q.life ? 1 - q.t / q.life : 1), p = cam.toScreen(q.x, q.y), r = q.r * cam.Z; if (k <= 0.01) continue; const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, 'rgba(0,0,0,' + k + ')'); g.addColorStop(0.45, 'rgba(0,0,0,' + k * 0.72 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(p.x - r, p.y - r, r * 2, r * 2); }
      ctx.drawImage(c, 0, 0, 1280, 720); cam.world(ctx); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const q of st.L) if (q.c) K.glow(ctx, q.x, q.y, q.r * 0.9, q.c, 0.34 * q.a * (q.life ? 1 - q.t / q.life : 1)); ctx.restore();
      for (const q of st.streak) { const k = 1 - q.t / 0.32; ctx.globalAlpha = k; for (const [w, col] of [[15 * k, 'rgba(' + COB + ',0.5)'], [6 * k, '#a9cdff'], [2 * k, '#ffffff']]) { pen(ctx, Math.max(0.5, w), col); ctx.beginPath(); ctx.moveTo(q.x0, q.y0); ctx.quadraticCurveTo((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2 - 20, q.x1, q.y1); ctx.stroke(); } } ctx.globalAlpha = 1;
      if (st.b && st.eyes > 0.01 && !st.b.gone) eyes(ctx, st.b, t, st.eyes);
    },
  });

  // =====================================================================
  // CHAPTER 2: THE DOOR'S BEEN OPEN FOR A WHILE
  // =====================================================================
  const NOBODY = { name: '? ? ?' };
  function* dark(S) {
    const m = S.stage('cell', { as: 'bringer', x: 1500, f: -1, z: 1.05, in: 'keep', props: [['cellDoor', 230], ['slab', 1506], ['lock', 1290]] }), st = m.as, b = S.a('bringer', { x: 1500, f: -1 }); b.pose(Q.seat, 300); st.b = b; st.L.push({ x: 250, y: -90, r: 470, a: 0.95 }); S.cam(470, -190, 1.05).cut(); S.fadeK = 0.8; S.fadeT = 0; yield* S.wait(1.2);
    yield* S.tell('There\'s a page stuck to the back of this one. I ~~hadn\'t noticed~~ ==was going to leave== it.');
    yield* S.tell('It\'s only a ##room.## Somebody left the door open.', {});
    // housekeeping
    const lamp = { x: 0, y: 0, r: 330, a: 0.92, c: '255,206,130' }, C = [['m1', 'strike', 250], ['m2', 'scrap', 160], ['m3', 'caret', 80], ['m4', 'dagger', 0], ['m5', 'pilcrow', -90]].map(([id, k, x]) => mark(S, id, k, { x, f: 1 })), [A1, A2, A3, A4, A5] = C; let lit = true; const hook = () => ({ x: A1.x + 30 * A1.f, y: A1.y - 52 });
    const LP = ST.ent(m, { layer: 'front', update(dt) { this.t += dt; const h = hook(); if (lit) { lamp.x = h.x; lamp.y = h.y + 24; lamp.a = 0.9 + 0.05 * sin(this.t * 11); } }, draw(ctx) { if (!lit) return; const h = hook(); line(ctx, [h.x, h.y - 6, h.x, h.y + 8], 3, INK); K.shape(ctx, [h.x - 9, h.y + 8, h.x + 9, h.y + 8, h.x + 12, h.y + 30, h.x - 12, h.y + 30], '#ffe7a0', 3.6); } }), TAG = ST.ent(m, { layer: 'front', draw(ctx) { if (this.off) return; const h = (this.by || A5).pup.J.hF; ctx.save(); ctx.translate(h.x + 4, h.y - 8); K.rect(ctx, -15, -22, 30, 40, '#fffdf4', 3); for (let i = 0; i < 5; i++) line(ctx, [-9, -14 + i * 7, 8 - (i % 3) * 4, -14 + i * 7], 2, i < 2 ? RED : INK); ctx.restore(); } });
    st.L.push(lamp); A1.carry = P(0, 0, 1.75, 0.1, -0.2, 0.3, 0, 0, 0, 0); A5.carry = P(0, 0, 1.0, 1.1, 0.6, 1.4, 0, 0, 0, 0); const X = [1130, 1040, 960, 880, 780]; C.forEach((a, i) => { a.go(X[i], 150); S.snd('tick', 0.2); }); S.cam(1000, -190, 1.05, 0.62); yield* S.wait(3.4);
    yield* S.act('m5', 'It\'s got a list. The list says there\'s nobody in this room.', { name: 'THE MARKS' }); yield* S.until(() => !A1.moving, 9); A1.pose(P(0.02, -0.05, 2.1, 0.0, -0.2, 0.4, 0.18, -0.1, -0.22, -0.08), 7); S.cam(1290, -170, 1.2, 1.2); yield* S.wait(0.9);
    // two lights come on
    S.snd('charge', 0.35, 0.5); S.snd('bass', 1, 0.35); yield* S.over1(1.3, (k) => { st.eyes = k; }); b.pose(Q.seatUp, 5); for (const a of C) a.shake = 0.5; S.on(b, 1.75, { k: 1.5, dy: -14 }); st.L.push(st.own = { x: 1500, y: -96, r: 200, a: 0.42 }); yield* S.wait(0.9);
    yield* S.say('bringer', 'It was ##loud## up there.', NOBODY);
    yield* S.say('bringer', 'It gets quieter every ##day.##', NOBODY); yield* S.wait(0.5);
    yield* S.say('bringer', 'Somebody\'s started ##without## me.', Object.assign({ size: 34 }, NOBODY)); yield* S.wait(0.3);
    b.pose(Q.stand, 5); S.snd('creak', 0.9, 0.5); S.on([A1, b], 1.25, { k: 2 }); yield* S.wait(0.9); for (const a of C) a.shake = 0;
    const flash = (x, y, r) => { if (!S.skipping) st.L.push({ x, y, r: r || 330, a: 0.9, t: 0, life: 0.75, c: COB }); }, at = (x, f, p) => { const J = b.pup.J; if (!S.skipping) st.streak.push({ x0: J.head.x, y0: J.head.y, x1: x, y1: -98, t: 0 }); b.at(x, 0, f); b.pose(p, 300); b.pup.resetRoot = true; st.own.x = x; };
    // the one with the lamp first
    A1.go(1400, 560); S.snd('whoosh', 0.6); yield* S.until(() => A1.x > 1392, 1.2); A1.at(1444, 0, 1); A1.pose('shock', 200); b.pose(KB.claw, 60); S.snd('crunch', 1); S.shake(9); yield* S.wait(0.22); lit = false; lamp.dead = true; LP.dead = true; st.L = st.L.filter((q) => q !== lamp); S.snd('shatter', 0.8); burst(S, 'm1', 26); S.cam(1150, -150, 1.12, 5); st.own.a = 0.2; yield* S.wait(1);
    at(1086, -1, KB.straight); flash(1050, -80); S.snd('heavy', 1.1, 0.8); S.snd('boom', 0.6, 0.8); cobalt(S, 1040, -84, 18); burst(S, 'm2', 26); S.shake(16); yield* S.wait(0.62);
    at(1002, -1, KB.slam); flash(968, -50); S.snd('heavy', 1.2, 0.7); S.snd('quake', 0.5); cobalt(S, 965, -30, 18); burst(S, 'm3', 30); S.shake(20); if (!S.skipping) FX.decal(965, 0, 90, 'crack', 9); yield* S.wait(0.72);
    // one of them's got as far as the door
    A5.pose('cower', 12); A5.f = 1; A4.go(330, 640); S.cam(520, -170, 1.08, 4.5); yield* S.wait(0.75); { const x = Math.max(360, A4.x - 58); at(x, 1, KB.choke); A4.at(x + 54, -44, -1); A4.hover = true; A4.pose(BK.DANGLE, 300); flash(x + 30, -90, 300); S.snd('clang', 0.6, 0.6); S.snd('crunch', 0.8, 1.2); S.shake(10); S.on([b, A4], 1.5, { k: 8 }); yield* S.over1(0.9, (k) => { A4.shake = 1 + 2 * k; if (Math.floor(k * 9) % 2) A4.pose(BK.DANGLE2, 30); else A4.pose(BK.DANGLE, 30); }); b.pose(KB.squeeze, 40); flash(x + 30, -90, 380); cobalt(S, x + 54, -100, 20); burst(S, 'm4', 30); S.shake(18); yield* S.wait(0.8); }
    b.rest(8); st.own.a = 0.36; b.go(706, 150); const TR = tread(S, b, 1.1); S.fork((function* () { while (TR.on) { st.own.x = b.x; yield; } })()); S.on(A5, 1.5, { k: 2, dx: -30 }); A5.f = -1; yield* S.until(() => !b.moving, 5); b.pose(Q.look, 6); b.f = 1; yield* S.wait(0.6); S.on([b, A5], 1.8, { k: 2.2, dy: 6 }); b.pose(Q.read, 7); TAG.by = b; st.own.a = 0.6; S.snd('flap', 0.4); yield* S.wait(0.7);
    yield* S.act('bringer', 'It\'s everybody there is. Some of the names have been crossed out already. The ink\'s still wet.', NOBODY); yield* S.wait(0.2);
    yield* S.say('bringer', 'This is ##mine.##', NOBODY); TAG.off = true; b.pose(KB.squeeze, 30); if (!S.skipping) ST.fx.scraps(b.x + 34, -90, 8, { m, air: true, v: 60, col: ['#fffdf4'] }); S.snd('crunch', 0.6, 1.4); yield* S.wait(0.5); b.pose(KB.hook, 60); flash(A5.x, -60, 420); S.snd('heavy', 1.2, 0.75); cobalt(S, A5.x, -50, 20); burst(S, 'm5', 34); S.shake(20); yield* S.wait(1);
    // and out
    b.rest(6); TR.v = 1.3; S.cam(330, -165, 1.16, 1.4); b.go(236, 104); yield* S.until(() => b.x < 330, 9); b.to = null; b.pose(Q.look, 5); b.f = -1; yield* S.wait(0.7);
    yield* S.say('bringer', 'Who\'s ##left?##', Object.assign({ size: 34 }, NOBODY)); b.go(228, 60); yield* S.until(() => !b.moving, 4); S.fork((function* () { yield* S.over1(0.8, (k) => { b.alpha = 1 - k; st.eyes = 1 - k; st.own.a = 0.36 * (1 - k); }); })()); yield* S.wait(1.5); st.L[0].life = 2.4; st.L[0].t = 0; S.snd('creak', 0.7, 0.5); yield* S.wait(2); TR.on = false;
    yield* S.tell('I\'m going to ~~turn over now~~ ==stick this one back down.=='); yield* S.fadeOut(0.8);
  }

  // =====================================================================
  // CHAPTER 4: HE GOES TO SEE THE WOMAN WHO SHUT IT
  // =====================================================================
  function* court(S) {
    const m = S.stage('court', { as: 'bringer', x: 2460, f: -1, eye: 0, open: 0.12, calm: 0.8, z: 0.95, in: 'keep' }), b = S.a('bringer', { x: 2460, f: -1 }), k = S.a('kurtora', { x: 700, y: -330, f: 1 }); S.redSky(true); k.pose('wide', 200); k.air = false; k.hover = true; const TH = S.sewn('kurtora'); TH.k = TH.red = 1; S.stitch('kurtora');
    const tag = ST.ent(m, { layer: 'front', draw(ctx) { if (this.off) return; let x, y; if (this.by) { const h = this.by.pup.J.hF; x = h.x + 2; y = h.y - 6; } else { const f = k.pup.J.fF; x = f.x + 5; y = f.y + 30 + 2 * sin(this.t * 1.8); line(ctx, [f.x, f.y, x, y - 14], 2.6, RED); } ctx.save(); ctx.translate(x, y); ctx.rotate(0.07 * sin(this.t * 1.8)); K.shape(ctx, [-32, -14, 26, -14, 34, 0, 26, 14, -32, 14], '#fffdf4', 3.4); ctx.font = '22px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = RED; ctx.fillText('LAST', -3, 8); ctx.restore(); } });
    const G = [['g1', 'scrap', 1180, 1], ['g2', 'strike', 1020, -1], ['g3', 'ellipsis', 880, 1], ['g4', 'dagger', 520, -1]].map(([id, kd, x, f]) => mark(S, id, kd, { x, f })), big = mark(S, 'g5', 'bracket', { x: 1330, f: 1, scale: 1.75 }); void G; S.cam(800, -235, 1.02).cut(); S.fadeK = 1; S.fadeT = 0; yield* S.wait(1.3);
    yield* S.tell('There\'s a ~~third~~ ==new== set of footprints at her house this morning.');
    const TR = tread(S, b, 1.2); b.go(1820, 122); S.cam(1050, -200, 0.95, 0.9); yield* S.wait(0.7); for (const id of ['g1', 'g2', 'g3', 'g4']) S.a(id).f = 1; yield* S.wait(0.7);
    yield* S.tell('They\'re very ##deep.##'); S.wide(1640, 0.95, 1.6); yield* S.wait(1.6);
    // he doesn't stop for any of them
    const near = (a, d) => () => abs(a.x - b.x) < d, a1 = S.a('g1'), a2 = S.a('g2'), a3 = S.a('g3'); b.go(1474, 122); a1.go(1500, 600); S.snd('whoosh', 0.4); b.carry = KB.hookW; yield* S.until(near(a1, 104), 2); b.carry = KB.hook; S.snd('heavy', 1.1, 0.8); cobalt(S, b.x - 60, -80, 14); burst(S, 'g1', 30); S.shake(14); yield* S.wait(0.35); b.carry = null; a2.go(1420, 620); S.on(b, 1.2, { k: 2.6, dx: -60 }); yield* S.until(near(a2, 96), 2);
    a2.to = null; a2.hover = true; b.carry = KB.choke; S.snd('crunch', 0.8, 1.2); S.shake(8); a2.pose(BK.DANGLE, 200); { let u = 0; while (u < 1.15 && !S.skipping) { u += S.dt; const h = b.pup.J.hF; a2.at(h.x - 6, Math.min(0, h.y + 74), 1); a2.shake = 1 + u; if (Math.floor(u * 8) % 2) a2.pose(BK.DANGLE2, 30); else a2.pose(BK.DANGLE, 30); yield; } } b.carry = KB.squeeze; cobalt(S, b.x - 54, -100, 16); burst(S, 'g2', 34); S.shake(16); yield* S.wait(0.5); b.carry = null; if (S.skipping) { b.to = null; b.x = 1474; } yield* S.until(() => !b.moving, 5); b.rest(8);
    // the big one's in the way
    S.on([b, big], 1.2, { k: 2.4, dy: -20 }); yield* S.wait(0.35); big.pose(KB.smashW, 10); S.snd('creak', 0.8, 0.7); yield* S.wait(0.55); big.pose(KB.smash, 60); b.pose(KB.liftUp, 60); S.snd('quake', 0.8); S.snd('clang', 0.8, 0.6); S.shake(22); if (!S.skipping) { FX.decal(b.x, 0, 130, 'crack', 14); FX.dust(b.x, 0, 14); FX.ring(b.x, -4, { r0: 20, r1: 260, life: 0.4, color: COB, w: 10, flat: 0.25 }); } yield* S.over1(0.8, (u) => { big.shake = 2 * u; });
    big.shake = 0; b.pose(KB.straightW, 24); S.snd('charge', 0.5, 0.9); yield* S.wait(0.3); b.pose(KB.straight, 200); S.snd('boom', 1.1, 0.9); S.snd('heavy', 1.2, 0.7); cobalt(S, big.x, -100, 30); burst(S, 'g5', 60); S.shake(26); { const g4 = S.a('g4'); a3.go(-400, 520); g4.go(-400, 560); } yield* S.wait(0.9); b.rest(6);
    // her
    TR.v = 0.9; b.go(806, 112); S.cam(900, -250, 0.98, 1); yield* S.until(() => !b.moving, 9); b.pose(Q.look, 4); S.cam(748, -235, 1.22, 1.3); yield* S.wait(1.1);
    yield* S.say('bringer', '##You.##', { size: 34 }); yield* S.wait(0.6);
    yield* S.act('bringer', 'He\'s had nine hundred years to think of what to say after that.'); b.at(806, 0, -1); b.pose('crouch', 20); yield* S.wait(0.24); b.hover = true; S.snd('whoosh', 0.9, 0.8); if (!S.skipping) FX.dust(806, 0, 9); yield* S.over1(0.26, (u) => { b.x = U.lerp(806, 756, u); b.y = -330 * U.ease.out(u); }); b.pose(KB.choke, 60); S.snd('snap', 0.7); TH.k = 1; k.shake = 1.2; S.on([b, k], 1.9, { k: 4 }); yield* S.wait(0.35); k.shake = 0; b.f = -1;
    yield* S.say('bringer', 'Wake ##up.##'); yield* S.wait(0.9);
    b.pose(KB.chokeW, 7); S.snd('charge', 0.9, 0.7); yield* S.over1(1.1, (u) => { b.shake = 1.6 * u; b.glow = 0.3 + 1.6 * u; if (!S.skipping && Math.random() < 0.4) { const h = b.pup.J.hB; BK.crackle(h.x, h.y, 20 + 16 * u, BK.pal(b), 1); } }); b.shake = 0; b.pose(KB.chokeP, 300); b.pup.update(1 / 60); S.snd('boom', 0.9, 1.1); S.snd('whoosh', 1); S.shake(20); if (!S.skipping) { const h = b.pup.J.hB; FX.ring(h.x - 8, h.y, { r0: 10, r1: 330, life: 0.5, color: COB, w: 12 }); FX.ring(h.x - 8, h.y, { r0: 6, r1: 190, life: 0.35, color: COBL, w: 7 }); } k.shake = 1.4; yield* S.wait(0.5); k.shake = 0; S.on([b, k], 2.3, { k: 1.6 }); yield* S.wait(1);
    yield* S.act('bringer', 'It\'s stopped about an inch from her face.'); b.glow = 0.3;
    yield* S.say('bringer', '...No.');
    yield* S.say('bringer', 'I could hear you ##sewing.## The other side of that door. Every night. | You\'re going to be ##awake.##', { size: 26 }); yield* S.wait(0.3);
    // and there's a label on her
    tag.by = b; b.pose(KB.pull, 40); S.snd('snap', 1, 1.3); b.hover = false; b.f = 1; b.air = true; b.vy = -260; b.vx = 190; S.cam(850, -140, 1.45, 3); yield* S.until(() => !b.air, 2); b.vx = 0; S.snd('land', 0.8); S.shake(8); b.pose(Q.read, 9); yield* S.wait(0.9);
    yield* S.act('bringer', 'It was tied to her foot, in very good handwriting. It says LAST.'); S.on(b, 1.9, { k: 2 }); yield* S.wait(0.4);
    yield* S.say('bringer', 'That isn\'t ##her.##'); tag.off = true; b.pose(KB.squeeze, 30); if (!S.skipping) ST.fx.scraps(b.x + 36, -92, 7, { m, air: true, v: 60, col: ['#fffdf4', RED] }); S.snd('crunch', 0.9, 1.2); cobalt(S, b.x + 34, -92, 8); yield* S.wait(0.8); b.rest(6); b.f = -1; S.cam(770, -230, 1.12, 1.4); b.pose(Q.look, 5); yield* S.wait(0.7);
    yield* S.say('bringer', 'I can ##wait.## | You taught me ##how.##', { size: 30 }); TR.v = 1.1; b.go(-300, 118); yield* S.wait(2.2); S.on(k, 1.5, { k: 0.9, dy: 26 }); yield* S.wait(2.2); TR.v = 0.4; k.shake = 0.8; S.snd('twang', 0.35, 0.6); yield* S.wait(0.35); k.shake = 0; yield* S.wait(1.1); TR.on = false;
    yield* S.tell('She didn\'t wake up. I ~~wish~~ ==think== that\'s best.'); yield* S.fadeOut(0.9);
  }

  // =====================================================================
  // CHAPTER 6: SOMEBODY COMES DOWN OUT OF THE SKY
  // =====================================================================
  /** a cape like his: they sell them by the station */
  const fan = (a) => { a.over = (ctx, pup, J) => { const s = J.s, f = a.f, n = J.neck, w = sin(a.t * 5) * 5 + (a.moving ? 12 : 0); K.shape(ctx, [n.x + 4 * f * s, n.y + 2 * s, n.x - 5 * f * s, n.y + 1 * s, n.x - (17 * s + w) * f, n.y + 44 * s, n.x - (7 * s + w * 0.6) * f, n.y + 47 * s], '#ffcf4a', 3); }; return a; };
  function* street(S) {
    const m = S.stage('roofs', { as: 'bringer', x: 1330, f: 1, w: 2800, z: 0.95, in: 'keep', props: [['tank', 330], ['vent', 720], ['billboard', 1400, { cut: 1 }], ['vent', 2060], ['aerial', 2360]] }), b = S.a('bringer', { x: 1330, y: -1300, f: 1 }); m.as.beams.length = 0; b.hover = true; b.pose(KB.airW, 300);
    const EX = [['c1', '#3a6a9a', 1290, 1], ['c2', '#8a5a3a', 1236, 1], ['c3', '#5a7a4a', 1540, -1], ['c4', '#c98a1e', 1496, 1]]; for (const [id, c] of EX) ST.extra(id, c); const [c1, c2, c3, c4] = EX.map(([id, , x, f]) => S.a(id, { x, f })); fan(c4); c1.pose('stand', 300); c2.pose('hugs', 300); c3.pose('cower', 300); c4.pose('hold', 300); c1.f = c2.f = -1; c3.f = c4.f = 1;
    const M = [['k1', 'strike', 800, 1], ['k2', 'dagger', 690, 1], ['k3', 'caret', 590, 1], ['k4', 'scrap', 1980, -1], ['k5', 'pilcrow', 2090, -1], ['k6', 'strike', 2200, -1]].map(([id, kd, x, f]) => mark(S, id, kd, { x, f })), blot = mark(S, 'k7', 'bracket', { x: 2330, f: -1, scale: 1.6 }); S.wide(1400, 0.92).cut(); S.fadeK = 1.2; S.fadeT = 0; M.forEach((a, i) => a.go(a.x + a.f * 190, 46 + i * 4)); blot.go(1965, 62); yield* S.wait(1.4);
    yield* S.say('c1', 'He\'ll ##come.## He always comes. He\'s just running ##late.##');
    yield* S.say('c2', 'He\'s never been late.'); yield* S.wait(0.2); S.on([c2, c1, c4, c3], 1.2, { k: 2 }); M.slice(0, 3).forEach((a) => a.go(a.x + 120, 70)); M.slice(3).forEach((a) => a.go(a.x - 120, 70)); yield* S.wait(0.8);
    // a light in the sky
    const sky = ST.ent(m, { layer: 'back', k: 0, star: 0, draw(ctx) { if (this.k <= 0) return; if (this.star) { const x = 1400, y = -800, q = (0.92 + 0.08 * sin(this.t * 9)) * this.k; ctx.save(); ctx.globalCompositeOperation = 'lighter'; K.glow(ctx, x, y, 330 * q, COB, 0.7); K.glow(ctx, x, y, 90 * q, COBL, 0.9); ctx.restore(); for (const [w, c] of [[9, '#3d7bff'], [3.4, '#ffffff']]) { pen(ctx, w, c); ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4 + this.t * 0.5; ctx.moveTo(x + 14 * q * Math.cos(a), y + 14 * q * sin(a)); ctx.lineTo(x + 58 * q * Math.cos(a), y + 58 * q * sin(a)); } ctx.moveTo(x + 32 * q, y); ctx.arc(x, y, 32 * q, 0, TAU); ctx.stroke(); } return; } const x = b.x, y = b.y - 60; ctx.save(); ctx.globalCompositeOperation = 'lighter'; K.glow(ctx, x, Math.min(y, -40), 260, COB, 0.55 * this.k); ctx.restore(); ctx.globalAlpha = this.k * (this.fall || 0); for (const [w, c] of [[60, 'rgba(' + COB + ',0.28)'], [22, 'rgba(' + COBL + ',0.55)'], [7, '#ffffff']]) { pen(ctx, w, c); ctx.beginPath(); ctx.moveTo(x, y - 20); ctx.lineTo(x + 30, y - 780); ctx.stroke(); } ctx.globalAlpha = 1; } });
    sky.star = 1; b.y = -1300; b.x = 1386; S.snd('chime', 0.5, 0.7); S.fork((function* () { yield* S.over1(1, (u) => { sky.k = u; }); })()); c4.pose(Q.look, 8); c4.f = -1; S.cam(1400, -520, 0.8, 1.8); yield* S.wait(0.9);
    yield* S.say('c4', 'Up ##there!## Look! Look, it\'s ##HIM!##', { pose: 'point', at: { x: 330, y: 330 } }); c1.pose(Q.look, 9); c1.f = 1; c2.pose(Q.look, 9); c2.f = 1; c3.pose(Q.look, 9); c3.f = -1; S.snd('sonic', 0.9, 0.8); S.wide(1400, 0.98, 5); sky.star = 0; sky.fall = 1; b.pose(KB.plunge || KB.airHam, 200); yield* S.over1(0.36, (u) => { b.y = -1000 * (1 - u * u); }); b.y = 0; b.hover = false; b.air = false; b.pose(Q.land, 300); b.pup.resetRoot = true; sky.fall = 0;
    S.snd('boom', 1.3, 0.8); S.snd('quake', 1); S.snd('shatter', 0.7); S.shake(30); cobalt(S, b.x, -20, 40); if (!S.skipping) { FX.decal(b.x, 0, 200, 'crack', 40); FX.rockBurst ? FX.rockBurst(b.x, 0, 14) : FX.dust(b.x, 0, 20); FX.dust(b.x, 0, 22); for (const [r, l] of [[520, 0.6], [330, 0.45]]) FX.ring(b.x, -4, { r0: 20, r1: r, life: l, color: COB, w: 14, flat: 0.25 }); } c1.fly(-190, -300, 0); c2.fly(-190, -260, 0); c4.fly(150, -260, 0); c3.fly(150, -280, 0); yield* S.wait(0.6); c1.pose('floor', 9); c2.pose('floor', 9); c3.pose('floor', 9); c4.pose('floor', 9); c1.f = c2.f = 1; c3.f = c4.f = -1; S.on(b, 1.5, { k: 2.4, dy: 18 }); yield* S.wait(1.1); b.pose(Q.stand, 3.4); S.snd('charge', 0.4, 0.6); yield* S.over1(0.8, (u) => { sky.k = 1 - 0.6 * u; }); yield* S.wait(0.5);
    yield* S.say('c2', 'That\'s ##not## him.', { size: 24 }); yield* S.wait(0.2);
    // they've got a job to do. So's he
    S.wide(1420, 1, 4); const zap = (x, f, p) => { const x0 = b.x; if (!S.skipping) { FX.sparks(x0, -60, 8, COBL, 0, 3, 400); ST.ent(m, { T: 0.26, layer: 'front', draw(ctx) { const u = 1 - this.t / 0.26; if (u <= 0) return; for (const [w, c] of [[30 * u, 'rgba(' + COB + ',0.45)'], [10 * u, '#a9cdff'], [3.4 * u, '#ffffff']]) line(ctx, [x0, -70, x, -78], w, c); } }); } S.snd('teleport', 0.4, 1.3); b.at(x, 0, f); b.pose(p, 300); b.pup.resetRoot = true; };
    M.slice(0, 3).forEach((a, i) => a.go(1300 - i * 40, 420)); M.slice(3).forEach((a, i) => a.go(1500 + i * 50, 420)); yield* S.wait(0.34);
    const kill = function* (id, d, p, w, n) { const a = S.a(id); zap(a.x - d * 52, d, p); S.snd('heavy', 1.1, 0.75 + 0.2 * Math.random()); cobalt(S, a.x, -76, 14); burst(S, id, n || 24); S.shake(15); yield* S.wait(w); };
    yield* kill('k1', -1, KB.straight, 0.3); yield* kill('k4', 1, KB.hook, 0.3); yield* kill('k2', -1, KB.slam, 0.34, 30); yield* kill('k6', 1, KB.straight, 0.26); yield* kill('k5', 1, KB.smash, 0.34, 30); yield* kill('k3', -1, KB.hook, 0.4);
    // (and the big one by its own arms)
    zap(blot.x - 62, 1, KB.pull); S.snd('creak', 1, 0.6); S.on([b, blot], 1.35, { k: 5, dy: -20 }); yield* S.over1(0.62, (u) => { blot.shake = b.shake = 2.6 * u; }); b.shake = 0; b.pose(KB.nova, 200); S.snd('boom', 1, 0.8); cobalt(S, blot.x, -110, 30); if (!S.skipping) { ST.fx.splat(blot.x, -120, 40, { m, dir: 1, v: 1.6 }); ST.fx.splat(blot.x, -120, 40, { m, dir: -1, v: 1.6 }); } burst(S, 'k7', 50); S.shake(28); yield* S.wait(1); b.rest(6);
    // it's gone very quiet
    c1.pose('stand', 5); c2.pose('stand', 5); c3.pose('stand', 5); c4.pose('kneel', 5); c3.go(1330, 90); S.wide(1560, 1, 1.6); b.f = -1; yield* S.wait(0.8);
    yield* S.say('c1', 'You... you ##saved## us.');
    yield* S.say('c4', 'Are you the ##new## one?', { pose: 'plead' }); const TR = tread(S, b, 1); b.go(1690, 112); S.on([c1, c4, b], 1.12, { k: 1.4 }); yield* S.until(() => !b.moving, 8); b.pose(Q.look, 5); S.cam(1500, -290, 1, 1.6); yield* S.wait(1.4);
    yield* S.say('bringer', '##No.##', { size: 34 }); b.pose(Q.stand, 6); c1.go(1636, 130); yield* S.until(() => !c1.moving, 4); c1.pose('offer', 9); S.on([c1, b], 1.6, { k: 2 });
    yield* S.say('c1', 'Well, whoever you are. Thank you. Those things were going to ##kill## us.', { pose: 'offer' }); yield* S.wait(0.4);
    yield* S.say('bringer', 'They were in the ##way.##'); b.pose(Q.read, 7); yield* S.wait(0.3); b.pose(KB.reach, 14); S.snd('clap', 0.4, 0.7); c1.pose(KB.reach, 20); yield* S.wait(0.8);
    yield* S.say('bringer', 'So are ##you.##', { size: 32 }); c1.pose('shock', 14); S.on([c1, b], 2.1, { k: 7 }); yield* S.wait(0.24); S.snd('crunch', 1.4, 0.6); S.fadeC = INK; S.fadeK = 40; S.fadeT = 1; yield* S.wait(0.6); for (const [n, p, w] of [['heavy', 0.8, 0.5], ['splat', 0.8, 0.45], ['heavy', 0.65, 0.35], ['crunch', 0.7, 1.1]]) { S.snd(n, 1.2, p); S.shake(8); yield* S.wait(w); }
    // four of them, a minute ago
    FX.reset(); if (m.inkFx) m.inkFx.s.length = 0; const LX = [[c1, 1800, 1], [c2, 1250, -1], [c3, 1090, 1]]; for (const [a, x, f] of LX) { a.at(x, 0, f); a.pose('lie', 300); a.pup.update(1 / 60); a.update = () => {}; } c4.at(1440, 0, 1); c4.pose('beg', 300); b.at(1660, 0, -1); b.rest(300); b.pose(Q.stand, 300); S.wide(1450, 1).cut(); for (const [a, x] of LX) for (let i = 0; i < 3; i++) red(S, x + (i - 1) * 24, -14, 0, 9, 0.45); S.fadeK = 1.6; S.fadeT = 0; yield* S.wait(1.5);
    yield* S.say('bringer', 'There\'s always ##one.##'); TR.v = 1.3; b.go(1548, 104); S.on([c4, b], 1.45, { k: 1.4, dx: -30 }); c4.shake = 0.7; yield* S.until(() => !b.moving, 5); b.pose(Q.stand, 7);
    yield* S.say('c4', 'Please. I haven\'t ##done## anything. We thought you were...', { pose: 'beg' }); yield* S.wait(0.2);
    yield* S.say('bringer', 'Where\'s everybody ##going?##');
    yield* S.say('c4', 'N-north! There\'s a house. Up a hill. Everyone who\'s ##left,## they\'re all...'); c4.pose('shock', 10); c4.shake = 0; yield* S.wait(0.9); S.on(b, 1.9, { k: 2 });
    yield* S.say('bringer', '##Show## me.'); yield* S.wait(0.4);
    yield* S.say('bringer', '**##Run.##**', { size: 44 }); c4.f = 1; c4.at(c4.x, 0, -1); c4.go(-300, 470); S.snd('dash', 0.6); S.wide(1180, 0.92, 1.8); yield* S.wait(1.6); b.go(-300, 118); yield* S.wait(1.4); S.cam(1330, -300, 0.95, 0.8); yield* S.wait(3); yield* S.fadeOut(1); TR.on = false;
  }

  // =====================================================================
  // CHAPTER 8: THE LINE THAT GOES THROUGH EVERYBODY
  // =====================================================================
  function* caught(S) {
    yield* S.page('there\'s somebody in here i didn\'t write. | i keep taking him out. he just ##walks back in.##', { by: 'slot9', dur: 6 });
    const m = S.stage('road', { as: 'bringer', x: 900, f: 1, w: 5200, z: 0.95, in: 'keep', weather: ['snow', 1.2], calm: 1, props: [['rock', 900, { col: '#8d92a8' }], ['sign', 1660], ['rock', 2560, { col: '#8d92a8' }], ['fence', 2900]] }); ST.extra('c4', '#c98a1e'); const b = S.a('bringer', { x: 760, f: 1 }), c = fan(S.a('c4', { x: 1420, f: 1 })); S.wide(1330, 1).cut(); S.fadeK = 1; S.fadeT = 0; c.go(1740, 60); const TR = tread(S, b, 0.7); b.go(1400, 96); yield* S.wait(3.2); c.to = null; c.pose('knees', 5); S.snd('puff', 0.4); S.on(c, 1.35, { k: 1.6, dx: -90 }); yield* S.wait(1);
    yield* S.say('c4', 'I can\'t. I can\'t feel my ##feet.## It\'s been eleven days, you never ##sleep,## you never even...'); yield* S.until(() => !b.moving, 9); S.on([b, c], 1.25, { k: 2 }); yield* S.wait(0.3); c.f = -1; c.pose('beg', 7);
    yield* S.say('c4', 'It\'s just up there. You can see the ##light.## I ##showed## you! You said, you said if I showed you...'); yield* S.wait(0.2);
    yield* S.say('bringer', 'I said ##run.##'); b.pose(KB.cock, 6); S.snd('charge', 0.5, 0.7); yield* S.wait(0.5); c.pose('cower', 14);
    yield* S.say('c4', 'No, please, I just want to go ho—', { hold: 0.04 }); { const x = c.x; ST.fx.rule(m, 3200, -330, x - 60, -40, { w: 10, grow: 0.08, life: 0.7 }); S.snd('slash', 1.2, 0.7); S.shake(12); yield* S.crossOut('c4', { ang: -0.2, t: 1.1 }); } b.pose(Q.stand, 7); S.on(b, 1.6, { k: 2, dx: 60 }); yield* S.wait(0.7);
    yield* S.say('bringer', 'That was ##mine.##', { size: 32 }); yield* S.wait(0.4);
    // it's his turn
    const L = ST.ent(m, { layer: 'front', plan: 0, p: 0, cob: 0, hum: 0, x1: 3300, y1: -430, a: 1, at: null, update(dt) { this.t += dt; this.hum = Math.max(0, this.hum - dt * 0.8); }, draw(ctx) {
      const J = b.pup.J, hx = this.at ? J.hF.x : b.x - 200, hy = this.at ? J.hF.y : -86; if (this.plan > 0 && !this.at && this.p <= 0) { ctx.save(); ctx.globalAlpha = 0.85 * this.plan; pen(ctx, 5, RED); ctx.setLineDash([18, 14]); ctx.lineDashOffset = this.t * 260; ctx.beginPath(); ctx.moveTo(this.x1, this.y1); ctx.lineTo(hx, hy); ctx.stroke(); ctx.restore(); return; } if (this.p <= 0 || this.a <= 0) return;
      const X = U.lerp(this.x1, hx, this.p), Y = U.lerp(this.y1, hy, this.p), n = 26, w = 16 * this.hum, pts = []; for (let i = 0; i <= n; i++) { const u = i / n, q = sin(u * Math.PI) * w * sin(this.t * 46 + u * 9); pts.push(U.lerp(X, this.x1, u), U.lerp(Y, this.y1, u) + q); } ctx.globalAlpha = this.a; line(ctx, pts, 17, INK); line(ctx, pts, 10, RED); const nb = Math.round(n * this.cob); if (nb > 0) { const q = pts.slice(0, (nb + 1) * 2); line(ctx, q, 11, '#2f62d8'); line(ctx, q, 4, '#a9cdff'); } ctx.globalAlpha = 1; if (this.at) { disc(ctx, J.hF.x, J.hF.y, 9, INK, 0); K.glow(ctx, J.hF.x, J.hF.y, 60, COB, 0.6); disc(ctx, J.hF.x, J.hF.y, 6, '#3d7bff', 0); }
    } });
    L.plan = 0.01; S.snd('tick', 0.5, 0.6); S.wide(1700, 0.98, 3); yield* S.over1(0.8, (u) => { L.plan = u; }); b.pose(Q.stand, 9); yield* S.wait(0.25); b.pose(Q.grip, 40); S.snd('slash', 1.3, 0.6); yield* S.over1(0.09, (u) => { L.p = u; }); L.at = b; L.p = 1; L.hum = 1; S.snd('clang', 1.4, 0.5); S.snd('boom', 1.2, 0.8); S.shake(30); cobalt(S, b.x + 50, -86, 40);
    { const x0 = b.x; yield* S.over1(0.75, (u) => { b.x = x0 - 170 * U.ease.out(u); b.shake = 2.4 * (1 - u); L.hum = 1 - 0.5 * u; if (!S.skipping) { FX.dust(b.x + 10, 0, 1); if (Math.random() < 0.7) FX.sparks(b.pup.J.hF.x, b.pup.J.hF.y, 3, Math.random() < 0.5 ? '255,90,90' : COBL, 0, 1.4, 640); } }); b.shake = 0; if (!S.skipping) FX.decal(x0 - 80, 0, 170, 'crack', 30); } S.on(b, 1.75, { k: 3, dx: 30 }); S.fork((function* () { while (L.at && L.a > 0) { L.hum = Math.max(L.hum, 0.16); if (!S.skipping && Math.random() < 0.1) FX.sparks(b.pup.J.hF.x, b.pup.J.hF.y, 2, COBL, 0, 1.4, 420); yield; } })()); yield* S.wait(0.9);
    yield* S.tell('nobody\'s ever done that.', { by: 'slot9' }); yield* S.wait(0.2);
    // there's somebody on the other end of it
    const O = S.a('obelus', { x: 3240, f: -1 }), op = O.def.poses; const F = ST.outside(S, b, O); O.pose(op.raise, 300); S.wide(1760, 0.9, 2); S.snd('creak', 1, 0.6); for (const [x, y, z] of [[2900, -240, 1], [2520, -160, 1], [2140, -104, 1]]) { b.pose(Q.grip, 14); yield* S.wait(0.34); b.pose(Q.heave, 40); S.snd('heavy', 1, 0.6); S.snd('creak', 1, 0.8); S.shake(13); L.hum = 0.9; const x0 = L.x1, y0 = L.y1, o0 = O.x; yield* S.over1(0.3, (u) => { const k = U.ease.out(u); L.x1 = U.lerp(x0, x, k); L.y1 = U.lerp(y0, y, k); O.x = U.lerp(o0, x + 6, k); O.shake = 1.6 * (1 - u); if (!S.skipping) FX.dust(O.x, 0, 1); }); void z; L.cob = Math.min(0.55, L.cob + 0.18); }
    O.shake = 0; O.pose(op.lean, 9); S.fork((function* () { while (L.at && L.a > 0) { const h = O.pup.J.hF; L.x1 = U.damp(L.x1, h.x, 14, S.dt); L.y1 = U.damp(L.y1, h.y, 14, S.dt); yield; } })()); yield* S.wait(0.4); S.on([b, O], 1.05, { k: 2 }); yield* S.wait(0.4);
    yield* S.say('obelus', 'Oh. | You\'ve got ##hold## of it.');
    yield* S.say('bringer', 'You\'re the one who started ##without## me.');
    yield* S.say('obelus', 'You aren\'t in the book. I did look. There is only a page that\'s gone black.'); S.on(O, 1.5, { k: 2 });
    yield* S.say('obelus', 'I\'m not ##hurting## them, you know. I cross them out. Nobody minds, afterwards.'); S.on(b, 1.7, { k: 2 }); yield* S.wait(0.5);
    yield* S.say('bringer', '##I## mind.'); S.on(O, 1.5, { k: 2 }); O.pose(op.idle || 'stand', 5); yield* S.wait(0.4);
    yield* S.say('obelus', 'Do you? You didn\'t strike me as the kind.'); S.on(b, 2, { k: 1.4 });
    yield* S.say('bringer', 'They\'re ##mine.## All of them. | And you\'re ##rubbing them out.## They don\'t even get to ##scream.##', { size: 28 }); yield* S.wait(0.5); S.on([b, O], 1.05, { k: 2 });
    yield* S.say('obelus', '...I see. | Then we want the same page, you and I. An ##empty## one. I could find you a place at the end of it. Second from last.'); yield* S.wait(0.4);
    // no
    S.on(b, 1.7, { k: 3 }); b.pose(Q.grip, 8); S.snd('charge', 1, 0.6); yield* S.over1(0.9, (u) => { L.cob = 0.55 + 0.4 * u; L.hum = 0.3 + 0.6 * u; b.shake = 1.4 * u; b.glow = 0.3 + 1.5 * u; }); b.shake = 0;
    yield* S.say('bringer', 'I don\'t come ##second.##', { size: 34 }); S.wide((b.x + O.x) / 2, 1, 6); b.pose(KB.squeeze, 60); L.cob = 1; S.snd('shatter', 1.3, 0.8); S.snd('boom', 1.2, 0.9); S.snd('snap', 1.3, 0.6); S.shake(30); if (!S.skipping) { const J = b.pup.J.hF; for (let i = 0; i <= 14; i++) { const x = U.lerp(J.x, L.x1, i / 14), y = U.lerp(J.y, L.y1, i / 14); FX.sparks(x, y, 4, i % 3 ? COBL : '255,90,90', -1.57, 3, 460); ST.fx.splat(x, y, 3, { m, v: 0.7 }); } } L.a = 0; L.at = null; L.dead = true; cobalt(S, O.x - 24, -100, 26); O.pose('hurt', 40); { const x0 = O.x; yield* S.over1(0.4, (u) => { O.x = x0 + 74 * U.ease.out(u); O.shake = 2 * (1 - u); }); O.shake = 0; } b.glow = 0.3; yield* S.wait(0.7);
    yield* S.say('obelus', '...How very ##untidy.##'); O.pose(op.raise, 12); S.wide((b.x + O.x) / 2, 1, 6); yield* S.wait(0.7);
    // how far that goes, and how much of him there turns out to be: scene-bringer-film.js
    yield* F.play(); if (m.inkFx) m.inkFx.s.length = 0; const X0 = 2150, scar = ST.ent(m, { layer: 'back', k: 1, look: 1, draw(ctx) { const x = X0 + 60, y = -560, t = this.t, L = [], I = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, q = 128 * this.k * (0.72 + 0.4 * abs(rnd(i, 6))) * (i % 2 ? 1.14 : 0.86); L.push(x + Math.cos(a) * (q + 15) * 1.7, y + sin(a) * (q + 15) * 0.8); I.push(x + Math.cos(a) * q * 1.7, y + sin(a) * q * 0.8); } K.glow(ctx, x, y, 420, COB, 0.42); K.shape(ctx, L, '#fffdf4', 5); ctx.save(); K.shape(ctx, I, '#070718', 4); ctx.beginPath(); for (let i = 0; i < I.length; i += 2) ctx.lineTo(I[i], I[i + 1]); ctx.closePath(); ctx.clip(); K.glow(ctx, x, y + 20, 210, COB, 0.4); for (const [w, c] of [[17, 'rgba(' + COB + ',0.5)'], [6, '#5b95ff'], [2, '#ffffff']]) { const r = 46 + 2 * sin(t * 2); pen(ctx, w * this.look, c); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(x + u * r * 0.5, y + v * r * 0.5); ctx.lineTo(x + u * r * 1.9, y + v * r * 1.9); } ctx.stroke(); } ctx.restore(); } }); void scar;
    O.at(X0 + 190, -900, -1); b.at(X0 - 130, -1100, 1); b.hover = O.hover = true; O.pose(op.lean, 200); O.over = (ctx, pup, J) => { const k = J.nib; if (!k) return; const h = J.hF, L = [], dx = k.x - h.x, dy = k.y - h.y; for (let i = 0; i < 6; i++) { const u = 0.12 + i * 0.1, w = i % 2 ? 5 : -5, d = Math.hypot(dx, dy) || 1; L.push(h.x + dx * u - (dy / d) * w, h.y + dy * u + (dx / d) * w); } line(ctx, L, 4.6, INK); line(ctx, L, 2.4, '#a9cdff'); }; b.pose(KB.airHam, 200); S.cam(X0 + 40, -292, 0.86).cut(); S.fadeK = 3; S.fadeT = 0; yield* S.wait(0.5);
    S.snd('whoosh', 1, 0.7); yield* S.over1(0.3, (u) => { O.y = -900 * (1 - u * u); }); O.at(X0 + 190, 0, -1); O.hover = false; O.pose('kneel', 200); S.snd('thunk', 1, 0.6); S.shake(12); if (!S.skipping) { FX.dust(O.x, 0, 14); ST.fx.scraps(O.x, -80, 14, { m, air: true, col: ['#fffdf4', '#e6e0d0'] }); } yield* S.wait(0.8);
    S.snd('sonic', 0.7, 0.8); yield* S.over1(0.24, (u) => { b.y = -1100 * (1 - u * u); }); b.at(X0 - 130, 0, 1); b.hover = false; b.pose(Q.land, 300); S.snd('boom', 1.2, 0.8); S.snd('quake', 0.8); S.shake(22); cobalt(S, b.x, -20, 24); if (!S.skipping) { FX.decal(b.x, 0, 170, 'crack', 30); FX.dust(b.x, 0, 16); } yield* S.wait(0.8); b.pose(Q.stand, 4); yield* S.wait(0.7); O.pose(op.lean, 4); yield* S.wait(0.6);
    S.on(O, 1.7, { k: 1.8 }); O.pose(op.write, 4); yield* S.act('obelus', 'He\'s looking at his hand. It\'s shaking. There\'s a crack in the pen.', { at: { x: 640, y: 150 } }); O.pose(op.idle || 'stand', 5); yield* S.wait(0.3);
    yield* S.say('obelus', 'And when there\'s only you? There will be nobody left to ##see## it.'); S.on(b, 2, { k: 1.6 }); b.pose(Q.stand, 6); yield* S.wait(0.6);
    yield* S.say('bringer', 'There never ##is.##', { size: 34 }); S.on([b, O], 1.05, { k: 2 }); yield* S.wait(0.5);
    O.pose(op.raise, 12); yield* S.wait(0.4); ST.fx.rule(m, O.x, -60, O.x + 1500, -380, { w: 9, grow: 0.08, life: 0.7 }); S.snd('slash', 0.8, 0.9); O.hide(); yield* S.wait(1);
    // the light on the hill
    const far = ST.ent(m, { layer: 'back', k: 0, draw(ctx) { if (this.k <= 0) return; const x = 3080, y = -201; ctx.save(); ctx.globalAlpha = this.k; K.glow(ctx, x, y - 8, 190 + 8 * sin(this.t * 2), '255,214,130', 0.6); K.shape(ctx, [-44, 26, -44, 0, -60, 0, 0, -34, 60, 0, 44, 0, 44, 26].map((v, i) => v + (i % 2 ? y : x)), '#2b2c46', 3.4); K.rect(ctx, x - 11, y + 4, 22, 20, '#ffe7a0', 2.6); ctx.restore(); } }); b.f = 1; b.rest(6); S.fork((function* () { yield* S.over1(2, (u) => { far.k = u; }); })()); TR.v = 1.2; b.go(3700, 128); S.cam(2520, -250, 0.92, 0.55); yield* S.wait(3.6);
    yield* S.tell('if you\'re up north and you\'re reading this: he\'s coming.', { by: 'slot9' });
    yield* S.tell('don\'t bother locking the ##door.##', { by: 'slot9' }); yield* S.wait(0.8); yield* S.fadeOut(1.2); TR.on = false;
  }

  /** what a chapter puts on the end of its list */
  ST.bringer = { dark: { id: 'z', name: 'The page at the back', extra: 'bringer', run: dark }, court: { id: 'z', name: 'Nobody\'s in', extra: 'bringer', run: court }, street: { id: 'z', name: 'Not him', extra: 'bringer', run: street }, caught: { id: 'z', name: 'Somebody catches it', extra: 'bringer', run: caught } };
})();
