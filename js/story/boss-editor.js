/* Stick Legends — STORY MODE: how the one with the red pen fights. He never runs: he rules a line, and then he's at the other end of it.
   The first time you meet him nobody's drawn him yet (UNKNOWN), and it isn't really a fight. boss-obelus.js is the one that is. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, S = SL.Story, INK = SL.INK, P = SL.P, RED = S.RED, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const Au = () => SL.Audio;
  const Q = {
    raise: P(-0.12, -0.2, 2.5, 0.3, -0.5, 0.6, 0.2, -0.12, -0.3, -0.1, 0, 0, 0, 0.5), aim: P(0.02, -0.04, 1.5, 0.1, -0.6, 0.5, 0.26, -0.18, -0.3, -0.08), done: P(0.3, 0.1, 1.2, 0.05, -1.0, 0.4, 0.75, -0.7, -0.6, -0.1), lowA: P(0.2, 0.05, -0.8, 0.5, -0.6, 0.8, 0.5, -0.55, -0.4, -0.15), lowB: P(0.5, 0.0, 1.5, 0.05, -1.1, 0.5, 0.95, -0.95, -0.7, -0.1), up: P(-0.25, -0.25, 2.8, 0.1, -0.6, 0.6, 0.4, -0.3, -0.45, -0.12), write: P(0.1, 0.2, 1.25, 0.7, -0.3, 0.45, 0.2, -0.12, -0.2, -0.08),
  };
  S.penPoses = Q;
  /** a dashed line: this is where it's going to be drawn */
  const plan = (S.plan = (B, x0, y0, x1, y1, T, w) => B.ent({ layer: 'back', T, A: B.act, update(dt) { this.t += dt; if (this.t > T || (B.act !== this.A && !B.loose)) this.dead = true; }, draw(ctx) { const k = this.t / T; ctx.save(); ctx.globalAlpha = 0.4 + 0.5 * k; S.pen(ctx, (w || 4) * (0.7 + 0.5 * k), RED); ctx.setLineDash([18, 14]); ctx.lineDashOffset = -this.t * 260; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); } }));
  /** a line that hurts, from one point to another. o: { dmg, w, th: how thick the bit that hurts is } */
  const rule = (S.ruleHit = (B, x0, y0, x1, y1, o) => {
    o = Object.assign({ dmg: 40, w: 10, th: 20, kb: [380, -360], launch: true, heavy: true }, o); S.fx.rule(B.m, x0, y0, x1, y1, { w: o.w, grow: 0.07, life: o.life || 0.6 }); Au().play('slash', 0.8, o.pitch || 1); const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (Math.abs(y1 - y0) < 24 ? 2000 : 70))), got = new Set(); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, hw = Math.abs(x1 - x0) / n / 2 + o.th * 0.6, hh = Math.abs(y1 - y0) / n / 2 + o.th; const h = B.hit({ at: { x: U.lerp(x0, x1, u), y: 0 }, oy: U.lerp(y0, y1, u), hw, hh, life: o.on || 0.1, dmg: o.dmg, kb: o.kb, launch: o.launch, heavy: o.heavy, stun: 0.42, guardBreak: o.guardBreak, kbDir: o.kbDir }); h.onHit = () => { if (got.size) return; got.add(1); for (const z of B.m.hitboxes) if (z.lineOf === got) z.dead = true; }; h.lineOf = got; }
  });

  class Editor extends S.Boss {
    constructor(f, m, o) { super(f, m, o); this.range = [210, 420]; this.pace = 130; this.names = [f.def.title]; this.top = 138; }
    /** rule a line to x, and be there */
    jumpTo(x, y, o) { const x0 = this.x, y0 = this.y; o = o || {}; S.fx.rule(this.m, x0, y0 - 60, x, y - 60, { w: 7, grow: 0.06, life: 0.5 }); this.x = x; this.keep(); this.y = y || 0; this.f.pup.resetRoot = true; if (!o.quiet) Au().play('slash', 0.5, 1.3); }
    reel(dt, t) { this.f.pup.fx.penA = undefined; super.reel(dt, t); }
    zone() { return this.m.lim || { x0: 0, x1: this.m.arena.width }; }
  }
  S.Editor = Editor;
  const E = Editor.prototype;
  E.moves = {
    /** a line, straight at you. He's at the end of it before you've finished being cut */
    line: { dur: 1.35, w: 3, min: 90, rest: 0.35, start(B, a) { a.n = 0; a.T = 0.6; }, run(B, a, t, dt) {
      const reps = B.ph > 2 ? 3 : B.ph > 1 ? 2 : 1, z = B.zone(); if (a.t0 === undefined) a.t0 = 0; const u = t - a.t0, T = a.n ? 0.44 : 0.62; if (B.at(a, a.t0 + 0.03)) { B.look(); a.d = B.face; B.warn(T - 0.03); a.x1 = U.clamp(B.x + a.d * 640, z.x0 + 60, z.x1 - 60); plan(B, B.x + a.d * 40, -56, a.x1, -56, T, 5); }
      if (u < T) B.pose(Q.raise, 14); if (B.at(a, a.t0 + T)) { const x0 = B.x; B.pose(Q.done, 200); rule(B, x0, -56, a.x1, -56, { dmg: 42, th: 26, kbDir: a.d }); B.x = a.x1; B.f.pup.resetRoot = true; B.inv = 0.12; a.n++; } if (u > T + (a.n < reps ? 0.26 : 0.6)) { if (a.n < reps) { a.t0 = t; a.dur = t + 1.4; } else a.dur = t; } void dt;
    } },
    /** three strokes, close to */
    cuts: { dur: 1.5, w: 3.4, max: 210, rest: 0.4, start(B) { B.warn(0.42); }, run(B, a, t, dt) {
      const L = [0.42, 0.7, 1.02]; B.slide(dt, 7); const n = L.filter((T) => t >= T).length; B.pose(n === 0 ? Q.lowA : n === 1 ? Q.lowB : n === 2 ? Q.up : Q.done, 24); if (t > 0.86 && t < 1.02) B.pose(Q.raise, 26); B.f.pup.trailOn = n && t < 1.2 ? 'blade' : null; L.forEach((T, i) => { if (!B.at(a, T)) return; B.look(); B.vx = B.face * 420; B.hit({ ox: 70, oy: i === 1 ? -90 : -56, hw: 74, hh: i === 1 ? 66 : 42, life: 0.1, dmg: i === 2 ? 44 : 26, kb: i === 2 ? [520, -360] : [180, 0], launch: i === 2, heavy: i === 2, stun: 0.42 }); Au().play('slash', 0.6, 1 + i * 0.1); });
    } },
    /** right across everything: one at your knees, one over your head */
    strike: { dur: 2.2, w: 2, cd: 7, rest: 0.55, start(B, a) { const z = B.zone(); a.hi = Math.random() < 0.5; plan(B, z.x0, a.hi ? -128 : -30, z.x1, a.hi ? -128 : -30, 0.8, 6); B.warn(0.8, true); }, run(B, a, t) {
      const z = B.zone(); B.pose(t < 0.8 ? Q.raise : t < 1.4 ? Q.done : S.G.back, 12); if (B.at(a, 0.8)) { rule(B, z.x0, a.hi ? -128 : -30, z.x1, a.hi ? -128 : -30, { dmg: 40, w: 14, th: 24 }); B.m.cam.shake(7); if (B.ph > 1) { plan(B, z.x0, a.hi ? -30 : -128, z.x1, a.hi ? -30 : -128, 0.55, 6); a.two = 1; } } if (a.two && B.at(a, 1.36)) { rule(B, z.x0, a.hi ? -30 : -128, z.x1, a.hi ? -30 : -128, { dmg: 40, w: 14, th: 24 }); B.m.cam.shake(7); }
    } },
    /** down the page, column by column */
    columns: { dur: 2.5, w: 2.4, cd: 5, rest: 0.45, start(B) { B.warn(0.5); }, run(B, a, t) {
      B.pose(t < 1.9 ? Q.write : S.G.back, 10); a.nx = a.nx === undefined ? 0.35 : a.nx; a.n = a.n || 0; if (t > a.nx && a.n < 6 + B.ph) { a.nx = t + 0.21; const z = B.zone(), P1 = B.P, x = U.clamp(a.n % 2 ? P1.x + P1.vx * 0.35 : P1.x + U.rand(-260, 260), z.x0 + 20, z.x1 - 20); a.n++; B.mark(x, 26, 0.62); B.ent({ T: 0.62, layer: 'back', draw(ctx) { ctx.globalAlpha = 0.5; S.pen(ctx, 3, RED); ctx.setLineDash([12, 12]); ctx.beginPath(); ctx.moveTo(x, -720); ctx.lineTo(x, 0); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }, update(dt) { this.t += dt; if (this.t >= 0.62) { this.dead = true; if (B.m.phase === 'fight' && !B.over) { rule(B, x, -760, x, 0, { dmg: 34, th: 17, kb: [240, -420] }); S.fx.splat(x, -4, 5, { m: B.m }); B.m.cam.shake(3); } } } }); }
    } },
    /** he underlines something. It comes along the floor at you, both ways */
    under: { dur: 1.5, w: 2, min: 160, cd: 4, rest: 0.5, start(B) { B.warn(0.55); }, run(B, a, t) { B.pose(t < 0.5 ? Q.up : Q.lowB, t < 0.5 ? 14 : 30); if (B.at(a, 0.55)) { for (const d of [-1, 1]) for (let i = 0; i < (B.ph > 1 ? 2 : 1); i++) S.inkWave(B.f, d, { x: B.x + d * (50 - i * 120), vx: d * (640 + 60 * B.lv), life: 1.5, dmg: B.hurt(28) }); S.fx.splat(B.x, -6, 16, { m: B.m }); B.m.cam.shake(8); Au().play('slash', 0.9, 0.7); } } },
  };

  // =====================================================================
  // ? ? ? : he's come for her, and there's nothing she can do about it
  // =====================================================================
  class Unknown extends Editor {
    constructor(f, m, o) { super(f, m, o); this.gates = [0.86, 0.72, 0.58, 0.44]; this.names = ['Nobody drew this']; this.turnT = 1.25; this.clock = 0; this.col = '#b9b2a8'; }
    fight(dt) { this.clock += dt; if ((this.f.hp <= this.f.maxHp * 0.3 || this.clock > 75) && !this.act) { this.go('enough'); return; } super.fight(dt); }
    turn(n) { const m = this.m, q = m.player, L = [0, 1, 2, 3, 4].filter((i) => !(m.struck && m.struck[i])); if (!L.length) return; const i = L[(n * 2) % L.length]; m.strikeOut(i); const A = q.def.abilities[i]; if (m.run) m.run.bark('unknown', n === 2 ? 'You won\'t be needing ##' + A.name + '##' : n === 3 ? 'Nor ##' + A.name + '##' : n === 4 ? 'I never did like ##' + A.name + '##' : 'And ##' + A.name + '##', { hold: 1.9 }); }
    turning(dt, t) { this.pose(t > 0.6 ? Q.raise : Q.done, 16); }
    stagger() { this.stagCd = 9; this.recent = []; }
  }
  Unknown.prototype.moves = Object.assign({}, E.moves, {
    enough: { dur: 9, run(B, a, t) { const m = B.m, q = m.player; B.inv = 1; if (t < 0.1) { B.jumpTo(U.clamp(q.x + (q.x > m.arena.width / 2 ? -320 : 320), 200, m.arena.width - 200), 0); B.look(); m.run && m.run.bark('unknown', 'That\'s enough', { hold: 1.4 }); q.inv = 5; } B.pose(t < 1 ? Q.raise : S.G.back, 10); if (B.at(a, 1.05)) { m.struckBar = m.t; Au().play('slash', 1.1, 0.6); Au().play('taiko', 1); m.flash('255,255,255', 0.7); m.cam.shake(16); q.hp = 1; q.interrupt(); q.setState('hurt', true); q.stun = 2; } if (t > 2) B.over = true; } },
  });
  S.bosses.unknown = Unknown;
  void FX; void INK; void TAU; void sin; void cos;
})();
