/* Stick Legends — STORY MODE: THE TRIMMER. A paper guillotine on four iron feet, about as clever as a crocodile and built much the same.
   It snaps (once, then twice), rams with its blade down (over it), leaps on you and gets stuck (that's when to hit the hinge: it's an eye),
   and every time it's lost enough health it takes a strip off the side of the place, and there's less floor. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, S = SL.Story, INK = SL.INK, RED = S.RED, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = SL.Doodle.rnd, { poly, line, disc } = S;
  const Au = () => SL.Audio, IRON = '#3a3942', GREEN = '#2f7a58', WOOD = '#c98f54', STEEL = '#dfe7ea', REACH = 250;

  /** the whole thing, facing right, stood on the floor at the origin. q: { a: how far open, st: feet going, ph, eye: [x, y] it's looking at, shut, sweat, bit } */
  function cutter(x, q, t) {
    const a = q.a || 0, st = q.st || 0, ph = q.ph || 0, sq = q.sq || 0; x.save(); x.scale(1 + sq * 0.16, 1 - sq * 0.3); const H = 44, hop = Math.abs(sin(ph)) * 5 * st; x.translate(0, -hop);
    // the far feet, the near feet: iron, and splayed
    const foot = (X, o, k) => { const s = sin(ph + o) * st, l = Math.max(0, cos(ph + o)) * 13 * st, c = k ? IRON : '#26252c'; poly(x, [X - 10, -H, X + 10, -H, X + 8 + s * 16, -9 - l + hop, X + 22 + s * 18, 1 - l + hop, X - 12 + s * 18, 1 - l + hop, X - 5 + s * 16, -9 - l + hop], c, 3.6); }; foot(-84, 0, 0); foot(92, Math.PI, 0);
    // the bed of it: a board, ruled, with a red line where things come off
    poly(x, [-138, -64, 134, -64, 114, -96, -118, -96], GREEN, 4); x.save(); x.beginPath(); x.moveTo(-138, -64); x.lineTo(134, -64); x.lineTo(114, -96); x.lineTo(-118, -96); x.closePath(); x.clip(); for (let i = 1; i < 12; i++) line(x, [-138 + i * 22.6, -64, -118 + i * 19.3, -96], 1.4, 'rgba(255,248,214,0.55)'); for (let i = 1; i < 4; i++) line(x, [-140, -64 - i * 8, 140, -64 - i * 8], 1.2, 'rgba(255,248,214,0.45)'); x.restore();
    if (q.paper !== 0) { x.save(); x.translate(20, -80); poly(x, [-44, 8, 52, 10, 40, -12, -34, -13], '#ffffff', 2.6); for (let i = 0; i < 3; i++) line(x, [-30 + i * 2, -7 + i * 6, 36, -6 + i * 6], 1.6, 'rgba(28,27,31,0.35)'); x.restore(); }
    poly(x, [-140, -64, 136, -64, 136, -H + 2, -140, -H + 2], WOOD, 4); line(x, [-138, -62, 134, -62], 4.4, RED); for (let i = 0; i <= 24; i++) line(x, [-134 + i * 11, -58, -134 + i * 11, i % 4 ? -52 : -47], 1.8, 'rgba(28,27,31,0.7)'); line(x, [-60, -49.5, 40, -48.5], 1.4, 'rgba(28,27,31,0.3)');
    foot(-112, Math.PI, 1); foot(114, 0, 1);
    // the arm: a yard of steel with a red handle on the end, hung from the hinge
    x.save(); x.translate(-112, -94); x.rotate(-a); if (q.arm !== 0) {
      x.beginPath(); x.moveTo(0, -12); x.lineTo(214, -12); x.quadraticCurveTo(236, -10, 240, 4); x.lineTo(222, 15); x.quadraticCurveTo(116, 42, 0, 17); x.closePath(); x.fillStyle = STEEL; x.fill(); S.pen(x, 4.4); x.stroke(); x.beginPath(); x.moveTo(12, 14); x.quadraticCurveTo(116, 34, 220, 11); S.pen(x, 3, '#ffffff'); x.stroke(); line(x, [6, -8, 224, -8], 9); line(x, [8, -9, 220, -9], 4, '#6d6b78'); if (q.red) { x.beginPath(); x.moveTo(64, 23); x.quadraticCurveTo(130, 31, 206, 14); x.lineTo(200, 6); x.quadraticCurveTo(150, 14, 118, 9); x.quadraticCurveTo(90, 15, 64, 23); x.fillStyle = RED; x.globalAlpha *= 0.85; x.fill(); x.globalAlpha /= 0.85; }
      line(x, [232, -4, 292, -12], 20); line(x, [234, -4, 290, -12], 13, RED); line(x, [244, -8, 284, -14], 3, 'rgba(255,255,255,0.7)');
    } x.restore();
    // the hinge, which is where it keeps its eye
    disc(x, -112, -94, 29, IRON, 4); for (let i = 0; i < 6; i++) { const b = (i / 6) * TAU + 0.4; disc(x, -112 + cos(b) * 23, -94 + sin(b) * 23, 2.4, '#8f8d9a'); } const E = q.eye || [400, -40], dx = E[0] + 112, dy = E[1] + 94, l = Math.hypot(dx, dy) || 1, sh = q.shut === undefined ? 1 : q.shut; x.save(); x.beginPath(); x.ellipse(-112, -94, 18, 18 * Math.max(0.12, sh), 0, 0, TAU); x.fillStyle = q.hot ? '#ffd9d6' : '#ffffff'; x.fill(); S.pen(x, 3); x.stroke(); if (sh > 0.25) { disc(x, -112 + (dx / l) * 7.5, -94 + (dy / l) * 7.5, q.hot ? 5 : 8, INK); disc(x, -115 + (dx / l) * 7.5, -97 + (dy / l) * 7.5, 2.4, '#ffffff'); if (!q.hot) line(x, [-133, -108, -94, -101], 6, IRON); } x.restore();
    x.restore(); void t;
  }
  S.cutter = cutter;

  S.cast.trimmer = S.person({ id: 'trimmer', name: 'THE TRIMMER', title: 'Just a little off the edges', kanji: '裁', colors: { main: GREEN, light: '#d9f2e4', dark: '#174a34' }, style: { color: GREEN, colorBack: '#174a34', glowRGB: '47,122,88', width: 9, bodyless: true, sil(ctx, pup, J, c, a) { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(J.hip.x - 130, J.hip.y - 50, 260, 70); ctx.globalAlpha = 1; } }, stats: { hp: 2100, speed: 300, jump: 900, toughness: 1 } });
  S.cast.trimmer.meet = (c, t, d) => { c.scale(1.75 * d, 1.75); c.translate(6, 8); cutter(c, { a: 0.5 + 0.55 * Math.abs(sin(t * 7)), eye: [500, 0], red: 1 }, t); };

  class Trimmer extends S.Boss {
    constructor(f, m, o) { super(f, m, o); this.puppet = false; this.a = 0.25; this.ta = 0.25; this.ka = 9; this.st = 0; this.ph2 = 0; this.sq = 0; this.tsq = 0; this.rot = 0; this.gates = [0.7, 0.4]; this.names = ['Just a little off the edges', 'A little more off the edges', 'What edges']; this.top = 170; this.range = [150, 300]; this.pace = 230; this.turnT = 2.5; this.stuck = 0; this.wait = 1.3; this.col = GREEN; }
    get hinge() { return { x: this.x - this.face * 112, y: this.y - 94 }; }
    hurts() { if (this.over || this.f.state === 'ko' || this.gone) return []; const h = this.hinge, soft = this.stuck > 0 || this.stagT > 0, L = [{ x: this.x, y: this.y - 62, hw: 136, hh: 46, k: soft ? 1.15 : 0.9 }]; if (soft) L.unshift({ x: h.x, y: h.y, hw: 44, hh: 44, k: 1.7, weak: true }); return L; }
    mainHurt() { const L = this.hurts(); return L[L.length - 1] || { x: this.x, y: -50, hw: 1, hh: 1, k: 1 }; }
    get weakFx() { return this.hinge; }
    crown() { return { x: this.x - this.face * 60, y: this.y - 150 - this.a * 60 }; }
    mouth() { return { x: this.x + this.face * 60, y: this.y - 110 }; }
    keep() { const z = this.m.lim || { x0: 0, x1: this.m.arena.width }, x = U.clamp(this.x, z.x0 + 150, z.x1 - 150); this.wall = x === this.x ? 0 : this.x < x ? -1 : 1; this.x = x; }
    onHurt(n) { if (n > 14) { S.fx.scraps(this.x + U.rand(-90, 90), this.y - 80, 3, { m: this.m, air: true }); if (this.stuck > 0 || this.stagT > 0) S.fx.splat(this.hinge.x, this.hinge.y, 3, { m: this.m }); } }
    always(dt) { this.a = U.damp(this.a, this.ta, this.ka, dt); this.sq = U.damp(this.sq, this.tsq, 14, dt); this.stuck = Math.max(0, this.stuck - dt); }
    open(a, k) { this.ta = a; this.ka = k || 10; }
    pad(v, dt) { this.x += v * dt; this.keep(); this.ph2 += Math.abs(v) * dt * 0.045; this.st = U.damp(this.st, U.clamp(Math.abs(v) / 200, 0, 1), 10, dt); }
    idle(dt, still) { this.look(); this.fall(dt); this.tsq = 0; this.rot = U.damp(this.rot, 0, 8, dt); this.open(0.28 + 0.16 * sin(this.t * 5), 9); const d = Math.abs(this.d), w = this.range; if (still || (d > w[0] && d < w[1])) { this.pad(0, dt); return; } this.pad(this.face * (d > w[1] ? 1 : -0.8) * this.pace * (d > 620 ? 1.8 : 1), dt); }
    /** down it comes */
    snap(o) {
      o = o || {}; this.a = 0.02; this.ta = 0; this.ka = 60; this.red = 1; Au().play('slice', 1, 0.8); Au().play('clang', 0.7, 0.7); this.m.cam.shake(o.big ? 18 : 8); S.fx.scraps(this.x + this.face * 90, this.y - 50, o.big ? 16 : 7, { m: this.m, air: true }); const d = this.face; this.hit(Object.assign({ ox: 108, oy: -54, hw: 124, hh: 60, life: 0.1, dmg: 42, kb: [460, -420], launch: true, heavy: true, stun: 0.46 }, o.hit)); this.ent({ T: 0.2, x: this.x - d * 112, y: this.y - 94, draw(ctx) { const k = this.t / 0.2; ctx.globalAlpha = 0.8 * (1 - k); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.arc(this.x, this.y, 250, d > 0 ? -1.3 : Math.PI + 1.3, d > 0 ? 0.05 : Math.PI - 0.05, d < 0); ctx.arc(this.x, this.y, 150 + 90 * k, d > 0 ? 0.05 : Math.PI - 0.05, d > 0 ? -1.3 : Math.PI + 1.3, d > 0); ctx.fill(); ctx.globalAlpha = 1; } });
    }
    jam(T) { this.stuck = T; FX.text(this.hinge.x, this.y - 190, 'STUCK!', '#ffffff', 32); Au().play('creak', 0.9); }
    stagger() { super.stagger(2.3); this.tsq = 0; this.rot = 0; }
    reel(dt, t) { this.open(1.25 + 0.1 * sin(this.t * 14), 9); this.tsq = 0.35; this.pad(0, dt); this.rot = 0.05 * sin(this.t * 18) * Math.min(1, t); }
    up() { this.tsq = 0; this.snapIdle = 1; Au().play('clang', 0.5); }
    cancel() { super.cancel(); this.tsq = 0; this.rot = 0; this.stuck = 0; }
    // ---- a strip off the side ----
    turn() { const z = this.m.lim || (this.m.lim = { x0: 0, x1: this.m.arena.width }), P = this.P; this.side = P.x - z.x0 > z.x1 - P.x ? -1 : 1; this.tx = this.side < 0 ? z.x0 + 280 : z.x1 - 280; this.from = this.x; this.cutAt = 0; this.stuck = 0; Au().play('saw', 0.5, 0.8); FX.text(this.x, -230, 'A LITTLE OFF THE SIDE', '#ffffff', 34); }
    turning(dt, left) {
      const u = this.turnT - left; if (u < 0.75) { const k = U.ease.inOut(u / 0.75); this.x = U.lerp(this.from, this.tx, k); this.y = -240 * sin(Math.PI * Math.min(1, u / 0.75)); this.f.facing = this.side; this.open(0.3, 9); this.st = 0; return; } if (this.y < 0) { this.y = 0; this.m.cam.shake(10); Au().play('land', 1, 0.6); FX.dust(this.x, 0, 12); } this.f.facing = this.side; if (u < 1.45) { this.open(1.35, 9); this.tsq = -0.3; return; } this.tsq = 0;
      if (!this.cutAt) { this.cutAt = u; this.snap({ big: true, hit: { dmg: 30 } }); const z = this.m.lim, x = this.side < 0 ? (z.x0 += 270) : (z.x1 -= 270); S.fx.margin(this.m, { x, v: 0, dir: -this.side, pull: 1e9 }); this.m.flash('255,255,255', 0.6); S.fx.rule(this.m, x, -760, x, 40, { w: 13, grow: 0.08, life: 0.8 }); Au().play('slash', 1.2, 0.6); for (let i = 0; i < 5; i++) S.fx.scraps(x, -i * 110 - 30, 7, { m: this.m, v: 1.2, air: true }); this.x = U.clamp(this.x, z.x0 + 150, z.x1 - 150); if (this.m.run) this.m.run.bark('fern', 'It cut the end off the garden!'); }
    }
    held(dt) { super.held(dt); this.open(0.9, 9); }
    // ---- and what becomes of it ----
    dying(dt, t) {
      this.tsq = 0; if (t <= dt * 1.5) { this.m.slow(0.3, 0.8); this.m.flash('255,255,255', 0.7); this.m.cam.shake(18); Au().play('ko'); this.fallA = null; this.y = 0; } this.st = U.damp(this.st, 0, 8, dt);
      if (t < 1.2) { this.open(0.9 + 0.6 * sin(t * 24), 26); this.rot = 0.05 * sin(t * 40); if (Math.random() < dt * 18) { S.fx.scraps(this.x + U.rand(-110, 110), -80, 3, { m: this.m, air: true }); Au().play('clang', 0.2, 1.3); } return; }
      if (!this.arm) { this.arm = { x: this.hinge.x + this.face * 110, y: -150, vy: -1250, r: 0, d: this.face }; this.rot = 0; Au().play('twang', 1, 0.7); Au().play('snap', 1, 0.7); FX.text(this.x, -230, 'OH', '#ffffff', 40); } const A = this.arm; if (!this.half) { A.vy += 2100 * dt; A.y += A.vy * dt; A.r += 13 * dt; A.x = U.damp(A.x, this.x, 3, dt); if (A.y >= -76 && A.vy > 0) { this.half = 0.001; A.y = -76; A.r = Math.PI / 2; Au().play('slice', 1.2, 0.7); Au().play('boom', 0.8); this.m.cam.shake(22); this.m.flash('255,255,255', 0.6); S.fx.scraps(this.x, -60, 50, { m: this.m, v: 1.6, air: true }); S.fx.splat(this.x, -50, 30, { m: this.m, v: 1.4 }); } } else { this.half += dt; if (this.half > 1.5) this.over = true; }
    }
    pic(x, more) { const d = this.face, P = this.P, bl = (this.t * 0.6) % 3 < 0.12 ? 0.1 : 1; cutter(x, Object.assign({ a: this.a, st: this.st, ph: this.ph2, sq: this.sq, eye: [(P.x - this.x) * d, P.y - 50 - this.y], red: this.red, shut: bl, hot: this.stuck > 0 || this.stagT > 0 }, more), this.t); }
    draw(ctx) {
      if (this.gone) return; const d = this.face; ctx.save(); if (this.f.hitShake > 0) ctx.translate(U.rand(-4, 4), U.rand(-3, 3)); if (this.y < -20) S.fx.blot(ctx, this.x, 3, 110, 8, 'rgba(28,27,31,0.2)', 3);
      if (this.half) { const k = U.ease.out(Math.min(1, this.half / 0.6)); for (const s of [-1, 1]) { ctx.save(); ctx.translate(this.x + s * 46 * k, 12 * k); ctx.rotate(s * 0.24 * k); ctx.beginPath(); ctx.rect(s < 0 ? -400 : 0, -400, 400, 460); ctx.clip(); ctx.scale(d, 1); this.pic(ctx, { arm: 0, a: 0, shut: 0.1, paper: 0 }); ctx.restore(); } this.blade(ctx); ctx.restore(); return; }
      ctx.translate(this.x, this.y); ctx.rotate(this.rot); ctx.scale(d, 1); this.pic(ctx, this.arm ? { arm: 0 } : null); if (this.f.pup.flash > 0) { ctx.globalCompositeOperation = 'source-atop'; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.55; poly(ctx, [-138, -64, 134, -64, 114, -96, -118, -96], '#ffffff'); poly(ctx, [-140, -64, 136, -64, 136, -42, -140, -42], '#ffffff'); ctx.globalAlpha = 1; } ctx.restore(); if (this.arm) this.blade(ctx);
    }
    blade(ctx) { const A = this.arm; ctx.save(); ctx.translate(A.x, A.y); ctx.scale(A.d, 1); ctx.rotate(A.r); ctx.translate(-150, 0); ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(214, -12); ctx.quadraticCurveTo(236, -10, 240, 4); ctx.lineTo(222, 15); ctx.quadraticCurveTo(116, 42, 0, 17); ctx.closePath(); ctx.fillStyle = STEEL; ctx.fill(); S.pen(ctx, 4.4); ctx.stroke(); line(ctx, [6, -8, 224, -8], 9); line(ctx, [232, -4, 292, -12], 20); line(ctx, [234, -4, 290, -12], 13, RED); ctx.restore(); }
    face1(c, x, y) { c.save(); c.translate(x + 74, y + 66); c.scale(0.92, 0.92); c.translate(30, 26); cutter(c, { a: 0.35 + 0.2 * sin(this.t * 4), eye: [-400, 60], hot: this.stuck > 0 || this.stagT > 0 }, this.t); c.restore(); }
  }

  /** a set square out of the sky, point first. It stays where it lands for a bit */
  const square = (B, x, T, dmg) => { const m = B.m; B.mark(x, 40, T); m.addEnt({ kind: 'fx', layer: 'front', raw: true, dead: false, t: 0, f: B.f, s: Math.random() < 0.5 ? 1 : -1, update(dt) { this.t += dt; if (m.phase === 'scene') this.dead = true; if (this.t >= T && !this.on) { this.on = true; if (!B.over) B.hit({ at: { x, y: 0 }, oy: -60, hw: 34, hh: 64, life: 0.1, dmg, kb: [260, -360], launch: true, stun: 0.4, once: true }); Au().play('thunk', 0.7, 1.2); m.cam.shake(4); FX.dust(x, 0, 4); } if (this.t > T + 0.9) this.dead = true; }, draw(ctx) { const u = U.clamp((this.t - T + 0.3) / 0.3, 0, 1); if (u <= 0) return; const a = U.clamp((T + 0.9 - this.t) * 5, 0, 1), y = U.lerp(-820, 14, u * u); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(this.s, 1); ctx.rotate(0.05 * sin(this.t * 40) * (this.on ? Math.max(0, 1 - (this.t - T) * 6) : 0)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-34, -150); ctx.lineTo(48, -150); ctx.closePath(); ctx.moveTo(4, -56); ctx.lineTo(24, -128); ctx.lineTo(-13, -128); ctx.closePath(); ctx.fillStyle = 'rgba(255,214,90,0.92)'; ctx.fill('evenodd'); S.pen(ctx, 3.6); ctx.stroke(); for (let i = 0; i < 9; i++) line(ctx, [-30 + i * 9, -150, -30 + i * 9, i % 2 ? -144 : -139], 1.8); ctx.restore(); ctx.globalAlpha = 1; } }); };

  Trimmer.prototype.moves = {
    /** snap. Later on: snap, snap */
    chop: { dur: 1.35, w: 3.4, max: 400, cd: 0.5, rest: 0.5, start(B, a) { B.warn(0.56); a.L = B.ph > 1 ? [0.6, 1.08] : [0.6]; if (B.ph > 2) a.L.push(1.5); a.dur = a.L[a.L.length - 1] + 0.62; }, run(B, a, t, dt) {
      const nx = a.L.find((T) => t < T); if (nx !== undefined) { B.open(1.25, 13); B.tsq = -0.15; if (nx - t > 0.12) B.look(); B.pad(Math.abs(B.d) > 170 ? B.face * (nx - t > 0.12 ? 210 : 620) : 0, dt); } else { B.pad(0, dt); B.tsq = 0; } for (const T of a.L) if (B.at(a, T)) B.snap(); if (nx === undefined && t > a.L[a.L.length - 1] + 0.3) B.open(0.3, 7);
    } },
    /** up, over, and down on top of you. The blade goes in the floor and it takes it a while to get it out */
    leap: { dur: 4.6, w: 2.6, min: 120, cd: 6, rest: 0.2, start(B) { B.warn(0.72, true); }, run(B, a, t, dt) {
      if (t < 0.72) { B.tsq = 0.8; B.open(1.3, 8); B.pad(0, dt); B.look(); return; } if (B.at(a, 0.72)) { B.tsq = 0; B.sq = -0.6; a.x0 = B.x; const z = B.m.lim || { x0: 0, x1: B.m.arena.width }; a.x1 = U.clamp(B.P.x - B.face * 70 + B.P.vx * 0.25, z.x0 + 150, z.x1 - 150); Au().play('boing', 0.8, 0.5); FX.dust(B.x, 0, 12); B.mark(a.x1 + B.face * 60, 150, 0.8); }
      if (t < 1.52) { const k = (t - 0.72) / 0.8; B.x = U.lerp(a.x0, a.x1, k); B.y = -330 * sin(Math.PI * k); B.rot = 0.3 * cos(Math.PI * k) * -B.face; B.open(1.4, 9); return; }
      if (!a.dn) { a.dn = 1; B.y = 0; B.rot = 0; B.sq = 0.7; B.snap({ big: true, hit: { hw: 150, dmg: 54, kb: [540, -560] } }); Au().play('quake', 0.8); FX.dust(B.x, 0, 20); for (const d of [-1, 1]) S.inkWave(B.f, d, { x: B.x + d * 150, dmg: B.hurt(26) }); B.jam([2.4, 1.9, 1.6][B.lv + 1]); a.T = t + B.stuck; }
      if (B.stuck > 0) { B.tsq = 0.12; B.rot = 0.07 * sin(t * 26) * (sin(t * 5) > 0 ? 1 : 0.2); B.a = 0.03 + 0.05 * Math.max(0, sin(t * 13)); B.ta = 0.03; if (Math.random() < dt * 10) { FX.dust(B.x + B.face * 120, 0, 2); Au().play('creak', 0.25, 1.4); } } else if (!a.out) { a.out = 1; B.rot = 0; B.a = 1.1; B.open(0.3, 6); Au().play('snap', 0.8); a.dur = t + 0.35; }
    }, end(B) { B.y = 0; B.rot = 0; B.tsq = 0; } },
    /** head down, blade out in front, the length of the place */
    ram: { dur: 3.6, w: 2.8, min: 200, cd: 4, rest: 0.7, start(B, a) { B.warn(0.75); a.dir = B.face; }, run(B, a, t, dt) {
      if (t < 0.75) { if (t < 0.5) { B.look(); a.dir = B.face; } B.open(0.02, 12); B.tsq = 0.4; B.pad(t > 0.3 ? -a.dir * 150 : 0, dt); return; } if (B.at(a, 0.75)) { a.v = 900 + 90 * B.lv + 60 * B.ph; Au().play('rev', 0.8); Au().play('whoosh', 1, 0.7); a.hb = B.hit({ ox: 150, oy: -44, hw: 124, hh: 42, life: 3, dmg: 46, kb: [560, -460], launch: true, heavy: true, stun: 0.45, once: true, kbDir: a.dir }); }
      if (!a.bang) { B.tsq = 0.2; B.pad(a.dir * a.v, dt); if (Math.random() < 0.5) FX.dust(B.x - a.dir * 120, 0, 1); if (Math.random() < dt * 24) FX.sparks(B.x + a.dir * 190, -8, 3, { color: '255,230,160' }); if (B.wall || t > 3) { a.bang = t; if (a.hb) a.hb.dead = true; B.m.cam.shake(16); Au().play('crunch', 1); Au().play('clang', 1, 0.6); S.fx.scraps(B.x + a.dir * 120, -60, 18, { m: B.m, air: true }); B.sq = 0.6; B.a = 0.7; B.jam(1.0); } } else { B.pad(0, dt); B.open(0.5, 5); B.rot = -a.dir * 0.1 * Math.max(0, 1 - (t - a.bang) * 1.4); if (t > a.bang + 1.0) a.dur = Math.min(a.dur, t + 0.05); }
    }, end(B, a) { if (a.hb) a.hb.dead = true; B.tsq = 0; B.rot = 0; } },
    /** snap-snap-snap: and here come the offcuts */
    clippings: { dur: 2.35, w: 2.3, min: 230, cd: 5, rest: 0.45, start(B) { B.warn(0.5); }, run(B, a, t, dt) {
      B.pad(0, dt); if (t < 0.5) { B.open(1.0, 12); B.look(); return; } const n = 5 + (B.ph > 1 ? 1 : 0), u = t - 0.5, i = Math.floor(u / 0.27), k = (u % 0.27) / 0.27; if (i < n) { B.a = B.ta = k < 0.55 ? U.lerp(0.05, 0.8, k / 0.55) : U.lerp(0.8, 0, (k - 0.55) / 0.45); } else B.open(0.3, 8);
      for (let j = 0; j < n; j++) if (B.at(a, 0.5 + j * 0.27 + 0.25)) { B.look(); Au().play('slice', 0.5, 1.4); const d = B.face, X = B.x + d * 120, Y = -86, P = B.P, sp = 700 + 60 * B.lv, base = Math.atan2(P.y - 60 - Y, Math.abs(P.x - X) + 60); S.fx.scraps(X, Y, 4, { m: B.m, air: true }); for (const o of j % 2 ? [-0.16, 0.16] : [0]) { const A0 = U.clamp(base, -0.9, 0.3) + o - 0.05; B.shot({ x: X, y: Y, vx: d * cos(A0) * sp, vy: sin(A0) * sp, r: 13, life: 1.8, dmg: 20, kb: [240, -140], onUpdate() {}, onDie(p) { S.fx.scraps(p.x, p.y, 5, { m: B.m, air: true }); }, render(ctx, p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx)); poly(ctx, [24, 0, -18, -11, -10, 0, -18, 11], '#ffffff', 3.4); line(ctx, [20, 0, -10, 0], 1.6, 'rgba(28,27,31,0.5)'); ctx.restore(); } }); } }
    } },
    /** it measures twice */
    squares: { from: 2, dur: 2.6, w: 2.2, cd: 8, rest: 0.4, start(B) { B.warn(0.6); }, run(B, a, t, dt) {
      B.pad(0, dt); B.open(0.9 + 0.25 * sin(t * 18), 14); if (t < 0.6) { a.nx = 0.62; a.n = 0; return; } if (t > a.nx && a.n < 7 + B.ph + B.lv) { a.n++; a.nx = t + 0.21; const P = B.P, z = B.m.lim || { x0: 0, x1: B.m.arena.width }; square(B, U.clamp(a.n % 2 ? P.x + P.vx * 0.35 : P.x + U.rand(-360, 360), z.x0 + 30, z.x1 - 30), 0.8, 30); Au().play('tick', 0.5); }
    } },
  };
  S.bosses.trimmer = Trimmer;
})();
