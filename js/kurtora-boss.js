/* Stick Legends — THE RIFT: what KURTORA does to a tournament.
     in every match before the last, she breaks in. She stops the fight where it stands, says her piece, and does one of four things to the
       pair of you (never the same one twice in a run) before she lets herself out. It's as bad for them as it is for you, and it never
       finishes anybody off
     in the Grand Final it's her. She tells you what you've done, tears the arena off the wall, and there's hers behind it
     at two thirds and at one third of her health the rift opens wider, and what's in it joins in
     when she loses, she sews it shut with the only thread she's got
   Match makes the director when o.kur is set ('twist' or 'boss'); as the boss she's always fighters[1]. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, UI = SL.UI, TAU = Math.PI * 2, PI = Math.PI, INK = SL.INK || '#1c1b1f', PO = SL.POSES, sin = Math.sin, cos = Math.cos; if (!SL.Kurtora) return;
  const { def: KU, C, K, kit: Q } = SL.Kurtora, { Thing, Eye, Ray, Seal, conjure, gather, pop, burst, kat, span } = Q, Au = () => SL.Audio;
  const BKEY = 'sl_kurtora', AT = [2 / 3, 1 / 3], STAGE = [{ dmg: 0.6, take: 1.18, cd: 1 }, { dmg: 0.54, take: 1.18, cd: 1 }, { dmg: 0.48, take: 1.2, cd: 1 }];
  const quiet = (m) => m.phase === 'fight' && !m.cine && !m.lock && !m.timeStop && !m.kill, base = (f) => (f.origDef || f.def).base || f.origDef || f.def;

  /** her spells, when she's hitting both of you: it counts as the other one's blow, and it can't be the last one */
  function hurt(m, f, h, x) { const o = m.opp(f); if (!o || f.hp <= 0) return null; let d = h.dmg; if (f.hp < d * 2.4) d = Math.max(1, Math.floor(f.hp * 0.35)); if (f.hp < 3) return null; return f.takeHit(Object.assign({ element: 'violet', clash: false, stun: 0.42, noCombo: true, room: true, x: x === undefined ? f.x : x }, h, { dmg: d }), o, f.x + U.clamp((x === undefined ? f.x : x) - f.x, -16, 16), f.y - 60); }

  // =====================================================================
  // SHE LETS HERSELF IN
  // =====================================================================
  /** her, when it isn't her fight: over the top of everybody, casting */
  class Her extends Thing {
    constructor(m, x, y, D) { super({ layer: 'back', scn: true, show: true }); this.m = m; this.def = KU; this.pup = new SL.Puppet(KU, 1.16); this.pup.snap(K.hush); this.x = this.tx = x; this.y = this.ty = y; this.facing = D; this.state = 'npc'; this.pose = K.hush; this.k = 12; this.a = 0; this.door = { t: 0, x, y }; this.out = false; this.vis = 1; this.pup.fx.wrap = 1; this.pup.fx.crown = 0; this.pup.fx.halo = 0; this.pup.place(x, y, D, false); this.pup.update(0); conjure(x, y - 70, 90, 20); Au().play('teleport', 1); Au().play('shatter', 0.5); }
    /** the air she came through doesn't like it */
    cracks(ctx) {
      const t = this.t, k = U.ease.out(U.clamp(t / 0.2, 0, 1)), a = 1 - U.clamp((t - 0.7) / 0.4, 0, 1), r = U.rng(this.door.x | 0), y0 = this.door.y - 70; ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = a * this.vis; const S = [];
      for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + (r() - 0.5) * 0.4, L = (170 + r() * 260) * k, b = []; let x = this.door.x + cos(q) * 20, y = y0 + sin(q) * 60; for (let j = 0; j <= 6; j++) { b.push([x, y]); const w = q + (r() - 0.5) * 1.4; x += cos(w) * L / 6; y += sin(w) * L / 6 * 0.7; } S.push(b); }
      for (const [w, c, dx] of [[10, C.cyan, -3], [10, C.pink, 3], [9, C.ink, 0]]) { ctx.strokeStyle = c; for (const b of S) for (let j = 1; j < 7; j++) { ctx.lineWidth = Math.max(0.7, w * (1 - j / 7)); ctx.beginPath(); ctx.moveTo(b[j - 1][0] + dx, b[j - 1][1]); ctx.lineTo(b[j][0] + dx, b[j][1]); ctx.stroke(); } } ctx.restore(); ctx.globalAlpha = 1;
    }
    leave() { if (this.out) return; this.out = true; this.door = { t: 0, x: this.x, y: this.y }; this.pose = K.hush; this.tx = this.x; this.ty = this.y; conjure(this.x, this.y - 70, 80, 14); Au().play('teleport', 0.8); }
    update(dt, m) {
      this.t += dt; const X = this.pup.fx, T = this.t; this.door.t += dt; this.x = U.damp(this.x, this.tx, 2.6, dt); this.y = U.damp(this.y, this.ty, 3.2, dt); this.a = this.out ? 1 - U.clamp((this.door.t - 0.2) / 0.2, 0, 1) : U.clamp((T - 0.22) / 0.2, 0, 1); X.wrap = this.out ? U.clamp(this.door.t / 0.2, 0, 1) : 1 - U.clamp((T - 0.5) / 0.25, 0, 1); X.crown = this.out ? 1 - U.clamp(this.door.t / 0.2, 0, 1) : U.clamp((T - 0.6) / 0.2, 0, 1);
      this.vis = U.damp(this.vis, m.phase === 'fight' ? 1 : 0, 8, dt); this.pup.alpha = this.a * this.vis; this.pup.set(this.pose, this.k); this.pup.place(this.x, this.y + 7 * sin(T * 2), this.facing, false); this.pup.update(dt); KU.ambient(this, dt); if (this.out && this.door.t > 0.62) this.dead = true;
    }
    draw(ctx) { if (!this.out && this.t < 1.1) this.cracks(ctx); const d = this.door, u = d.t, k = this.out ? (u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.42) : u < 0.22 ? u / 0.22 : u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4; ctx.globalAlpha = this.vis; if (k > 0) Q.slit(ctx, d.x, d.y - 70, 215, Math.min(1, k), u, 3); if (this.a > 0) this.pup.draw(ctx); ctx.globalAlpha = 1; }
  }

  /** where a CPU goes when it sees one coming (they don't always) */
  const cpu = (f) => f.ctrl && !f.ctrl.human && f.ctrl.L, spots = (f) => cpu(f) && Math.random() < 0.38 + f.ctrl.L.dodge;
  const WALL = (m, x) => U.clamp(x, 70, m.arena.width - 70);
  const ACTS = {
    rain: {
      name: 'THE SKY COMES OPEN', hint: 'stay off the rings', dur: 7.4, pose: K.open,
      start(D) { const q = D.act; q.next = 0.55; q.n = 0; q.k = 0; q.x = D.mid(); D.m.addEnt(new Thing({ layer: 'back', step: () => q.k <= 0.01 && q.t > 1, paint: (c) => Q.rift(c, q.x, -640, 1500, 420, q.k, -0.08, D.m.t, {}) })); Au().play('shatter', 0.8); Au().play('screech', 0.25); D.m.cam.shake(9); },
      update(D, q, dt) {
        q.k = q.t > q.dur - 0.8 ? Math.max(0, q.k - dt * 1.7) : U.ease.outBack(U.clamp(q.t / 0.45, 0, 1)); q.x = U.damp(q.x, D.mid(), 1.2, dt); q.next -= dt; if (q.next > 0 || q.t > q.dur - 1.5) return; const i = q.n++, f = D.pair[i % 2]; q.next = 0.44; const x = WALL(D.m, i % 5 === 4 ? D.mid() + U.rand(-60, 60) : f.x + f.vx * 0.3 + U.rand(-50, 50));
        D.m.addEnt(new Ray({ x, wait: 0.82, hits: D.pair, slant: i % 2 ? -0.42 : 0.3, hit: (o) => hurt(D.m, o, { dmg: 52, kb: [220, -520], launch: true, heavy: true }, x + (o.x >= x ? -10 : 10)) })); if (spots(f)) D.run(f, U.sign(f.x - x) || (Math.random() < 0.5 ? 1 : -1), 0.25, 0.8); D.her.pup.fx.hand = D.her.pup.fx.handB = 1;
      },
    },
    eyes: {
      name: 'EYES ON YOU', hint: 'they lock on, then they fire: move', dur: 7.6, pose: K.point,
      start(D) { D.act.v = 0; },
      update(D, q) {
        if (q.v < 2 && q.t > 0.25 + q.v * 3.4) { q.v++; const x0 = D.mid(), flip = q.v % 2 ? 1 : -1; [[-460, -95], [-330, -270], [-185, -385], [185, -385], [330, -270], [460, -95]].forEach(([dx, y], i) => { const n = flip > 0 ? i : 5 - i, f = D.pair[(i + q.v) % 2], w = 0.8 + n * 0.31; D.m.addEnt(new Eye({ x: WALL(D.m, x0 + dx), y, r: 30, tg: f, hits: D.pair, wait: w, w: 40, hit: (o, e) => hurt(D.m, o, { dmg: 44, kb: [280, -160], stun: 0.45 }, e.x) })); if (spots(f)) D.run(f, Math.random() < 0.5 ? 1 : -1, w - 0.08, 0.42); }); D.her.pup.fx.flare = 1; }
        D.her.pup.fx.hand = 1; const s = q.t % 0.72 < 0.36; D.her.pose = s ? K.point : K.raise; D.her.facing = s ? U.sign(D.pair[0].x - D.her.x) || 1 : D.her.facing;
      },
    },
    seal: {
      name: 'STAY WHERE YOU ARE', hint: 'be out of the circle when it closes', dur: 7, pose: K.lift,
      start(D) { D.act.v = 0; },
      update(D, q) {
        if (q.v < 3 && q.t > 0.25 + q.v * 1.95) { q.v++; const go = (f, x, r) => { D.m.addEnt(new Seal({ tg: f, x, hits: D.pair, r, wait: 1.12, track: x === undefined ? 0.3 : 0, grab: (o, m) => Q.bind(m, o, (v, h) => hurt(m, v, h, v.x - (U.sign(m.opp(v).x - v.x) || 1) * -8), 74) })); }; for (const f of D.pair) { go(f, undefined, 100 + q.v * 9); if (spots(f)) D.run(f, f.x < 260 ? 1 : f.x > D.m.arena.width - 260 ? -1 : U.sign(f.vx) || U.sign(m2(D, f)), 0.36, 0.8); } if (q.v === 3) go(null, D.mid(), 96); }
        const u = (q.t - 0.25) % 1.95; D.her.pose = u > 1.08 && u < 1.6 ? K.fist : K.lift; D.her.pup.fx.hand = D.her.pup.fx.handB = 1;
      },
    },
    star: {
      name: 'COME HERE', hint: 'don\'t let it pull you in', dur: 6, pose: K.reach,
      start(D) {
        const q = D.act, m = D.m; q.x = U.clamp(D.mid(), 320, m.arena.width - 320); q.y = -108; q.k = 0; q.R = 205; conjure(q.x, q.y, 130, 26); Au().play('charge', 1); Au().play('rumble', 0.8); for (const f of D.pair) q[f.side] = spots(f) || (cpu(f) && Math.random() < 0.5);
        m.addEnt(new Thing({ layer: 'back', wait4: true, step: () => q.gone, paint: (c) => {
          const k = q.k, t = m.t, x = q.x, y = q.y, hot = U.clamp((q.t - 3.4) / 1.1, 0, 1); if (k <= 0.01) return; c.save(); c.globalAlpha = 0.2 + 0.4 * hot; c.strokeStyle = hot > 0.5 && sin(t * 40) > 0 ? '#ffffff' : C.pink; c.lineWidth = 4; c.setLineDash([22, 14]); c.lineDashOffset = t * 90; c.beginPath(); c.arc(x, y, q.R * k, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; c.lineCap = 'round';
          for (let i = 0; i < 9; i++) { const u = (i / 9 + t * 0.7) % 1, R = (250 - 200 * u) * k, a = i * 2.4 + t * 2.6 + u * 3; for (const [w, col] of [[8, C.ink], [4, i % 3 ? C.rim : C.pink]]) { c.globalAlpha = Math.min(1, u * 3) * k; c.strokeStyle = col; c.lineWidth = w * (1.2 - u * 0.5); c.beginPath(); c.arc(x, y, R, a, a + 0.9 + u); c.stroke(); } } c.restore(); c.globalAlpha = 1; Q.eye(c, x, y, 52 + 26 * hot, sin(t * 0.8) * 0.6 + (m.fighters[0].x < x ? PI : 0), k, t, 11, hot);
        } }));
      },
      update(D, q, dt) {
        const m = D.m; q.k = U.clamp(q.t / 0.5, 0, 1); D.her.pup.fx.hand = D.her.pup.fx.handB = 1; if (q.boom) { D.her.pose = K.fist; return; } if (Math.random() < dt * 40) gather(q.x, q.y, 300, 2); if (q.t < 0.6) return; const pull = 120 + 95 * U.clamp((q.t - 0.6) / 3, 0, 1);
        for (const f of D.pair) { const dx = q.x - f.x; if (f.hp > 0 && f.state !== 'dash' && f.state !== 'down' && Math.abs(dx) > 12) f.x += U.sign(dx) * pull * dt * (f.onGround ? 1 : 1.2) * U.clamp(1.35 - Math.abs(dx) / 1400, 0.4, 1.2); if (q[f.side] && Math.abs(dx) < 340) D.run(f, -(U.sign(dx) || 1), 0, 0.2); }
        if (q.t > 4.5) { q.boom = q.gone = true; pop(q.x, q.y, 40, 900); burst(m, q.x, q.y + 40, 1.6); FX.ring(q.x, q.y, { r0: 40, r1: q.R * 1.15, life: 0.35, color: C.rgb, w: 20, add: false }); FX.ring(q.x, q.y, { r0: 20, r1: q.R * 1.5, life: 0.5, color: C.prgb, w: 8, add: false }); m.cam.shake(18); m.flash(C.lrgb, 0.35); m.as.wave = { x: q.x, amp: 16, ph: 0, speed: 18, len: 500, decay: 3 }; Au().play('boom', 1.2); Au().play('shatter', 0.6); for (const f of D.pair) if (Math.hypot(f.x - q.x, f.y - 56 - q.y) < q.R + 14) hurt(m, f, { dmg: 72, kb: [520, -620], launch: true, heavy: true }, q.x + (f.x >= q.x ? -10 : 10)); }
      },
    },
  };
  const m2 = (D, f) => f.x - D.m.opp(f).x || 1;
  /** what she says when she breaks in: each time she's a bit nearer the truth */
  function lineFor(m, n) {
    const has = m.fighters.some((f) => base(f).id === 'entropy');
    return (has ? ['STOP IT! Can\'t you HEAR it? It\'s coming LOOSE!', 'Somebody broke it. One of YOU broke it.', 'It was YOU. It was you the whole TIME.'] : ['Where is he? WHERE IS ENTROPY?', 'Somebody broke it. One of YOU broke it.', 'It was YOU. It was you the whole TIME.'])[n];
  }

  class Interloper {
    constructor(m, acts) { this.m = m; this.pair = m.fighters; this.late = m.o.label === 'SEMIFINAL'; const A = Object.keys(ACTS); this.acts = (acts && acts.length ? acts.filter((a) => ACTS[a]) : []).concat(U.shuffle(A)); this.at = this.late ? [0.8, 0.42] : [0.72]; this.n = 0; this.t = 0; this.last = 0; this.scene = null; this.act = null; this.her = null; this.flee = new Map(); this.log = []; }
    mid() { return (this.pair[0].x + this.pair[1].x) / 2; }
    /** a CPU makes for the exit: dir, after `wait`, for `dur` */
    run(f, dir, wait, dur) { this.flee.set(f, { dir, t: -wait, dur }); }
    update(dt) {
      const m = this.m; this.t += dt; for (const [f, r] of this.flee) { r.t += dt; if (r.t > r.dur) { this.flee.delete(f); continue; } if (r.t > 0 && f.isFree() && cpu(f)) { const A = f.ctrl; A.mx = f.in.mx = r.dir; A.moveT = 0.2; A.next = 0.12; A.blockT = 0; A.comboT = 0; } }
      if (this.act) { const q = this.act; q.t += dt; this.her.tx = U.clamp(this.mid(), 200, m.arena.width - 200); ACTS[q.id].update(this, q, dt); if (q.t >= q.dur) { q.gone = true; this.act = null; this.her.leave(); this.her = null; this.last = this.t; m.gradeT.tintA = 0; } return; }
      if (this.n >= this.at.length || this.t - this.last < (this.n ? 7 : 3)) return; const lo = Math.min(...this.pair.map((f) => f.hp / f.maxHp)); if ((lo <= this.at[this.n] || this.t - this.last > 24) && lo > 0.08 && quiet(m) && this.pair.every((f) => f.hp > 0 && f.state !== 'strung' && f.state !== 'ultVictim' && f.state !== 'ult')) this.arrive();
    }
    /** everything stops, wherever it was, and she steps in over the top of it */
    arrive() {
      const m = this.m, x = U.clamp(this.mid(), 260, m.arena.width - 260), D = U.sign(this.pair[0].x - x) || 1; this.id = this.acts.find((a) => this.log.indexOf(a) < 0) || this.acts[0]; this.log.push(this.id); this.her = m.addEnt(new Her(m, x, -212, D)); this.scene = { t: 0, x, said: false, end: 1.7 }; this.flee.clear();
      const S = this.scene; m.gradeT.dark = 0.3; m.grade.tint = '96,30,220'; m.gradeT.tintA = 0.42; m.cam.shake(12); m.cam.zoomPunch(0.06); FX.ring(x, -270, { r0: 20, r1: 620, life: 0.55, color: C.rgb, w: 18, add: false }); FX.ring(x, -270, { r0: 10, r1: 420, life: 0.7, color: C.prgb, w: 7, add: false }); Au().play('boom', 0.7); Au().play('timestop', 0.6);
      m.addEnt(new Thing({ scn: true, step: () => this.scene !== S && (this.fade = (this.fade === undefined ? 1 : this.fade) - 0.12) <= 0, paint: (c) => { const k = this.scene === S ? U.clamp(S.t / 0.25, 0, 1) : Math.max(0, this.fade || 0); for (const f of this.pair) { const o = f.center(), z = f.size || 1; for (let i = 0; i < 3; i++) { const w = (58 - Math.abs(i - 1) * 8) * z * (2 - k), y = o.y + (i - 1) * 32 * z; c.globalAlpha = k; for (const [lw, col] of [[7, C.ink], [3.6, i % 2 ? C.pink : C.rim]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(o.x, y, w, w * 0.26, 0, m.t * 3 + i * 2, m.t * 3 + i * 2 + 5.3); c.stroke(); } } } c.globalAlpha = 1; } })); this.fade = undefined;
      const s = lineFor(m, this.late ? 1 + this.n : 0); if (m.talk.on && s) { S.text = s; S.end = 0.75 + U.clamp(1.0 + s.length * 0.038, 1.7, 3); }
    }
    /** (the fight's stopped: Match runs this instead) */
    play(dt) {
      const m = this.m, S = this.scene, H = this.her; S.t += dt; for (const e of m.ents) if (e.scn && !e.dead) e.update(dt, m); m.ents = m.ents.filter((e) => !e.dead); const t = S.t;
      if (t > 0.6 && H.pose === K.hush) { H.pose = K.rant; H.pup.fx.flare = 1; pop(H.x, H.y - 60, 16, 420); Au().play('whoosh', 0.7); } if (S.text && !S.said && t > 0.7) { S.said = true; m.talk.q.length = 0; m.talk.cur = null; m.talk.wait = 0; m.talk.go = true; m.talk.say([{ f: H, text: S.text, life: S.end - 0.7 }]); }
      if (t > S.end - 0.55) { H.pose = ACTS[this.id].pose; H.pup.fx.hand = 1; H.pup.fx.halo = U.clamp((t - S.end + 0.55) / 0.4, 0, 1); if (Math.random() < dt * 40) gather(H.x, H.y - 70, 150, 2); }
      const w = Math.abs(this.pair[0].x - this.pair[1].x); m.focus = t < S.end - 0.35 ? { x: H.x, y: -246, z: U.clamp(1080 / (w + 420), 0.72, 1.04), k: 6 } : null; if (t >= S.end) this.begin();
    }
    begin() { const m = this.m, A = ACTS[this.id]; this.scene = null; this.n++; m.focus = null; m.gradeT.dark = 0; m.gradeT.tintA = 0.13; for (const f of this.pair) f.inv = Math.max(f.inv, 0.3); this.act = { id: this.id, t: 0, dur: A.dur }; this.her.pose = A.pose; this.her.ty = -200; this.her.pup.fx.flare = 1; Au().play('snap', 1); Au().play('ultStart', 0.5); m.cam.shake(8); if (m.as) m.as.hype = 1; A.start(this); this.last = this.t; }
    stop() { this.scene = null; if (this.act) { this.act.gone = true; this.act.k = 0; this.act = null; } if (this.her) { this.her.leave(); this.her = null; } this.flee.clear(); this.m.gradeT.dark = 0; this.m.gradeT.tintA = 0; }
    drawHUD(ctx) { const q = this.act; if (!q) return; const A = ACTS[q.id], u = q.dur - q.t; card(ctx, A.name, A.hint, Math.min(q.t / 0.16, u / 0.2), U.clamp(u / q.dur, 0, 1), this.m.t); }
  }
  /** the card under the clock: whose doing this is, and what to do about it */
  function card(ctx, name, hint, k, left, t) {
    const s = U.ease.outBack(U.clamp(k, 0, 1)); if (s <= 0.01) return; ctx.save(); ctx.translate(640, SL.Input.touchMode ? 182 : 170); ctx.scale(s * 0.86, s * 0.86); ctx.rotate(-0.012); ctx.font = 'italic 29px ' + UI.FONT; const w = Math.max(330, ctx.measureText(name).width + 116), p = (g) => { ctx.beginPath(); ctx.moveTo(-w / 2 + 10 - g, -26 - g); ctx.lineTo(w / 2 + g, -26 - g); ctx.lineTo(w / 2 - 10 + g, 26 + g); ctx.lineTo(-w / 2 - g, 26 + g); ctx.closePath(); }; ctx.lineJoin = 'round';
    p(4); ctx.fillStyle = C.rim; ctx.fill(); p(0); ctx.fillStyle = C.ink; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = C.deep; ctx.fillRect(-w / 2, 19, w, 8); ctx.fillStyle = C.pink; ctx.fillRect(-w / 2, 19, w * left, 8); ctx.restore(); Q.eye(ctx, -w / 2 + 33, -3, 14, 0, 1, t, 2, 0.3); ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(name, 22, 1); ctx.font = '700 14px ' + UI.FONT2; ctx.fillStyle = C.l; ctx.fillText(hint.toUpperCase(), 22, 15); ctx.restore();
  }

  // =====================================================================
  // THE LAST FIGHT
  // =====================================================================
  /** what she has to say to you. Most people get the truth; three of them get something else */
  const WORDS = {
    entropy: { mood: 'gasp', say: [['Y-YOU- HEY! GO BACK TO SEALING IT!', 3.4]] },
    bringer: { mood: 'dread', say: [['...Dear God.', 2.6]] },
    mixup: { mood: 'gasp', say: [['I- who took you out of your job, you don\'t even have a FACE!', 4]] },
    all: { mood: 'rage', say: [['YOU IDIOT, YOU KNOW WHAT YOU\'VE DONE BY KILLING ENTROPY!', 3.3], ['IT\'S ALL GONE TO NOTHING! EVERYTHING!', 2.7]] },
  };
  const SU = 5.0, RIP = 2.45;
  const lerpP = (out, a, b, k) => SL.lerpPose(out, a, b, U.ease.inOut(U.clamp(k, 0, 1)));

  class Court {
    constructor(m) {
      this.m = m; const b = (this.b = m.fighters.find((f) => f.def.kurtora) || m.fighters[1]), p = (this.p = m.opp(b)), st = (this.st = m.as || {}); b.kStage = 1; b.chaosK = Object.assign({}, STAGE[0]); Q.drift(b.pup, b); this.stage = 1; this.next = 6; this.n = 0; this.t = 0; this.noHUD = true; this.eyes = []; this.done = false; Object.assign(st, { rev: 0, crack: 0, rx: b.x, ry: -300 });
      // she gets to say it even with the dialogue switched off: it's what the fight's about
      const W = (this.words = WORDS[base(p).id] || WORDS.all), T = m.talk; T.on = true; T.q.length = 0; T.cur = null; T.pops.length = 0; T.pair = null; T.say(W.say.map(([text, life]) => ({ f: b, text, life }))); this.L = W.say.reduce((n, s) => n + s[1] + 0.14, 0) + 0.1; m.talkT = this.L + SU;
      m.addEnt(new Thing({ layer: 'back', step: () => false, paint: (c) => { for (const e of this.eyes) Q.eye(c, e.x, e.y, 34, Math.atan2(-70 - e.y, p.x - e.x), U.clamp(e.k, 0, 1), m.t, e.i, 0.25); } }));
    }
    // ---- she says it, and then she shows you ----
    skip(pt) { const u = pt - 2.9; if (u < this.L - 0.05) { this.m.talk.skipAll(); return 2.9 + this.L; } this.m.talk.skipAll(); return 2.9 + this.L + SU; }
    intro(dt, pt) {
      const { m, b, p, st } = this, u = pt - 2.9, D = U.sign(b.x - p.x) || 1; if (this.done || u < 0) return; if (!b.kin) { b.setState('intro', true); b.kin = (f, tmp, t, d) => this.kin(f, tmp, d); this.u = u; }
      this.was = this.u; this.u = u; const on = (x) => this.was < this.L + x && u >= this.L + x, s = u - this.L, X = b.pup.fx; b.facing = -D;
      if (s < 0) { m.focus = { x: b.x - D * 46, y: -98, z: 1.4, k: 5 }; if (this.words.mood === 'rage') { X.rage = 1; if (Math.random() < dt * 9) m.cam.shake(2.5); } return; }
      if (s >= SU) { this.finish(); return; }
      const hx = b.x - D * 26, H = b.pup.J.hF; b.onGround = false; b.vx = b.vy = 0;
      if (on(0.02)) { Au().play('charge', 1); m.gradeT.dark = 0.3; }
      // it all comes to her, out of nothing
      if (s < 1.5) { X.wrap = s < 0.5 ? s / 0.5 : Math.max(0, 1 - (s - 0.5) / 0.2); if (Math.random() < dt * 70) gather(b.x, b.y - 62, 60 + 190 * Math.min(1, s), 3); }
      b.y = s < 0.5 ? 0 : s < 3.9 ? -112 * U.ease.inOut(U.clamp((s - 0.5) / 0.9, 0, 1)) + 5 * sin(m.t * 2.4) : Math.min(0, -112 * (1 - U.ease.inOut(U.clamp((s - 3.9) / 0.8, 0, 1))));
      if (on(0.5)) { X.flare = 1; pop(b.x, b.y - 60, 26, 620); FX.ring(b.x, -4, { r0: 10, r1: 260, life: 0.45, color: C.rgb, w: 10, flat: 0.22, add: false }); Au().play('whoosh', 1); Au().play('chime', 0.8); m.cam.shake(7); }
      if (s > 0.5) X.flare = Math.max(X.flare || 0, s < 3.9 ? 0.75 : 0); X.halo = s < 0.7 ? 0 : s < 3.7 ? U.clamp((s - 0.7) / 0.7, 0, 1) : Math.max(0, 1 - (s - 3.7) / 0.6); if (s > 1.45 && s < 2.9) X.hand = 1; if (s > RIP && s < 3.8) X.hand = X.handB = 1;
      // and it's got eyes
      [[-250, -210], [-150, -390], [20, -460], [180, -380], [290, -200]].forEach(([dx, y], i) => { if (on(1.0 + i * 0.13)) { this.eyes.push({ x: b.x + dx, y, k: 0, i: i * 7 }); conjure(b.x + dx, y, 44, 8); Au().play('pop', 0.6); Au().play('tinkle', 0.5, i * 3); } }); for (const e of this.eyes) e.k = U.clamp(e.k + dt * (s < 3.0 ? 5 : -4), 0, 1);
      // her hand closes on the sky, and it cracks
      st.rx = H.x || hx; st.ry = Math.min(-150, H.y || -200); if (s > 1.75 && s < RIP) { st.rx = U.lerp(this.hx || H.x, H.x, 0.2); this.hx = st.rx; st.crack = U.clamp((s - 1.75) / 0.12, 0, 1) * 0.34 + U.clamp((s - 2.02) / 0.1, 0, 1) * 0.3 + U.clamp((s - 2.26) / 0.1, 0, 1) * 0.36; if (Math.random() < dt * 30) m.cam.shake(5); }
      for (const [x, v] of [[1.75, 0.5], [2.02, 0.7], [2.26, 0.95]]) if (on(x)) { Au().play('shatter', v); Au().play('thunk', v); m.cam.shake(6 + 8 * v); }
      if (on(RIP)) {
        this.rx = st.rx; this.ry = st.ry; m.flash('255,255,255', 0.4); m.cam.shake(24); m.cam.zoomPunch(0.1); Au().play('boom', 1.3); Au().play('shatter', 1.1); Au().play('screech', 0.5); p.vx = -D * 420; p.setState('idle', true); m.gradeT.dark = 0; st.wave = { x: b.x, amp: 20, ph: 0, speed: 18, len: 800, decay: 1.8 }; st.open = 0.05; st.openT = 1; st.eye = 0; st.eyeT = 0.2;
        for (let i = 0; i < 44; i++) { const a = Math.random() * TAU, v = U.rand(240, 1100); FX.add({ type: 'shard', x: st.rx + cos(a) * 60, y: st.ry + sin(a) * 60, vx: cos(a) * v, vy: sin(a) * v - 260, ay: 1300, drag: 0.5, life: U.rand(0.9, 1.7), size: U.rand(9, 26), rot: a, vr: U.rand(-9, 9), fill: i % 4 ? '#f7f4ee' : '#dcd6ca', edge: i % 3 ? INK : C.main, add: false }); }
      }
      if (s >= RIP) { st.rx = this.rx; st.ry = this.ry; st.crack = 1; st.rev = U.clamp((s - RIP) / 1.05, 0, 1); if (s > 3.5) st.openT = 0.45; }
      if (on(3.05)) { m.announce('THE UNSEALED COURT', { size: 66, life: 1.7, y: 610, grad: [[0, '#ffffff'], [0.5, C.l], [1, C.rim]] }); Au().play('ultStart', 0.9); Au().play('bell', 0.8); }
      if (on(4.7)) { X.flare = 0.9; FX.ring(b.x, 0, { r0: 10, r1: 130, life: 0.3, color: C.rgb, w: 5, flat: 0.22, add: false }); }
      m.focus = s < 1.5 ? { x: b.x - D * 20, y: -120, z: 1.24, k: 4 } : s < RIP ? { x: b.x - D * 90, y: -200, z: 0.96, k: 4 } : s < 4.1 ? { x: 1400 + (b.x - 1400) * 0.25, y: -330, z: 0.6, k: 3.2 } : null;
    }
    /** how she holds herself through all that */
    kin(f, tmp, dt) {
      const u = this.u, s = u - this.L, M = this.words.mood, T = this.m.t;
      if (s < 0) {
        if (M === 'dread') { SL.copyPose(tmp, u < 0.6 ? K.idle : K.hush); return; }
        if (M === 'gasp') { SL.copyPose(tmp, u < 0.55 ? K.back : u < 1.3 ? P2 : K.point); if (u < 1.3) tmp[0] += 0.03 * sin(T * 50); f.pup.k = 20; return; }
        const w = u % 1.3; SL.copyPose(tmp, u > 3.5 ? (w < 0.65 ? K.open : K.fist) : w < 0.8 ? K.rant : K.fist); tmp[2] += 0.12 * sin(T * 22); tmp[0] += 0.04 * sin(T * 26); return;
      }
      if (s < 0.5) SL.copyPose(tmp, K.hush); else if (s < 1.45) lerpP(tmp, K.lift, K.open, (s - 0.9) / 0.4); else if (s < RIP - 0.1) { SL.copyPose(tmp, K.raise); tmp[2] += 0.05 * sin(T * 40) * U.clamp((s - 1.7) * 2, 0, 1); } else if (s < RIP + 0.2) SL.copyPose(tmp, K.down); else if (s < 3.9) { SL.copyPose(tmp, K.open); tmp[2] += 0.08 * sin(T * 3); tmp[4] -= 0.08 * sin(T * 3); } else lerpP(tmp, K.open, K.idle, (s - 3.9) / 0.7);
    }
    /** (and however it's left, it's left like this) */
    finish() { if (this.done) return; this.done = true; const { m, b, st } = this; Object.assign(st, { rev: 1, crack: 0, openT: 0.45, eyeT: 0.2 }); st.open = Math.max(st.open || 0, 0.4); b.kin = null; b.y = 0; b.vy = 0; b.onGround = true; b.pup.alpha = 1; Object.assign(b.pup.fx, { halo: 0, wrap: 0, crown: 1 }); b.setState('idle', true); m.talk.q.length = 0; m.talk.cur = null; m.talk.on = false; this.noHUD = false; this.eyes.length = 0; m.gradeT.dark = 0; m.focus = null; }

    // ---- the fight ----
    strike(o, h, x) { const b = this.b; if (b.hp <= 0) return null; return o.takeHit(Object.assign({ element: 'violet', clash: false, stun: 0.42, noCombo: true, x }, h), b, o.x + U.clamp(x - o.x, -16, 16), o.y - 60); }
    update(dt) {
      const { m, b, p } = this; this.t += dt; if (!this.done) this.finish(); if (m.timeStop) return; const C2 = b.chaosK; if (C2.cd > 1) for (let i = 0; i < b.cds.length; i++) if (b.cds[i] > 0) b.cds[i] = Math.max(0, b.cds[i] - dt * (C2.cd - 1)); if (b.hp <= 0 || p.hp <= 0) return;
      if (this.stage < 3 && b.hp / b.maxHp <= AT[this.stage - 1] && quiet(m) && b.state !== 'strung' && p.state !== 'ultVictim') { this.wider(); return; }
      if (this.stage < 2) return; this.next -= dt; if (this.next > 0 || !quiet(m)) return; this.n++;
      // what's up there leans in: beams off the rift, and once it's awake, one straight down out of the middle of it
      if (this.stage === 3 && this.n % 2 === 0) { this.next = 6; const x = WALL(m, p.x + p.vx * 0.2); m.addEnt(new Ray({ owner: b, x, r: 112, w: 46, wait: 1.2, slant: 0, col: C.pink, hits: [p], hit: (o) => this.strike(o, { dmg: 42, kb: [320, -700], launch: true, heavy: true }, x + (o.x >= x ? -10 : 10)) })); Au().play('ultStart', 0.5); this.st.eyeT = 1; return; }
      this.next = this.stage === 3 ? 6 : 8; this.rain(this.stage === 3 ? 5 : 4);
    }
    rain(n) { const { m, b, p } = this; for (let i = 0; i < n; i++) { const x = WALL(m, p.x + (i === 0 ? p.vx * 0.3 : ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 178 + U.rand(-34, 34)))); m.addEnt(new Ray({ owner: b, x, wait: 0.85 + i * 0.16, r: 56, hits: [p], hit: (o) => this.strike(o, { dmg: 22, kb: [200, -460], launch: true }, x + (o.x >= x ? -10 : 10)) })); } }
    /** two thirds, one third: she lets go of it a little */
    wider() {
      const { m, b, p, st } = this; while (this.stage < 3 && b.hp / b.maxHp <= AT[this.stage - 1]) this.stage++; const last = this.stage === 3, x = b.x, y = b.y - 60; b.kStage = this.stage; Object.assign(b.chaosK, STAGE[this.stage - 1]); st.openT = last ? 1 : 0.72; st.eyeT = last ? 1 : 0.5; st.hype = 1;
      if (b.state === 'frozen') { const E = SL.Encase && SL.Encase[b.encase]; if (E && E.out) E.out(b); } b.interrupt(); b.frozen = b.daze = b.floatT = b.crushT = b.mire = b.blind = b.sealed = b.chill = b.shock = 0; b.buf = null; b.spin = 0; b.toFree(); b.vx = 0; b.inv = Math.max(b.inv, 1.1); if (last) b.ultUsed = false; for (let i = 0; i < b.cds.length; i++) b.cds[i] = Math.min(b.cds[i], 1);
      if (p.state === 'attack' || p.state === 'dash' || p.state === 'ability') { p.interrupt(); p.toFree(); } b.hitbox({ life: 0.1, flip: false, ox: 0, oy: -56, hw: 220, hh: 150, dmg: 6, kb: [780, -260], stun: 0.35, heavy: true, unblockable: true, kbDir: undefined, noSize: true }); Object.assign(b.pup.fx, { flare: 1, rage: 1, hand: 1, handB: 1 });
      [C.rgb, C.prgb, C.crgb, '255,255,255'].forEach((c, i) => FX.ring(x, y, { r0: 14 + i * 8, r1: 360 - i * 50, life: 0.5 - i * 0.05, color: c, w: 13 - i * 2, add: false })); pop(x, y, 46, 900); st.wave = { x, amp: 18, ph: 0, speed: 18, len: 600, decay: 2.6 }; m.hitstop = Math.max(m.hitstop, 0.1); m.cam.shake(18); m.cam.zoomPunch(0.09); m.announce(last ? 'IT\'S AWAKE' : 'THE RIFT OPENS WIDER', { size: last ? 96 : 74, life: 1.6, y: 330, grad: [[0, '#ffffff'], [0.5, '#ffb0ea'], [1, C.rim]] });
      Au().play('boom', 1.1); Au().play('shatter', 0.8); Au().play('screech', last ? 0.6 : 0.35); Au().play('taiko', 1); this.next = 1; this.n = 0;
    }
    stop() { this.noHUD = false; this.b.kStage = this.stage; for (const e of this.m.ents) if (e.kur && e.wait4) e.dead = true; }
  }
  const P2 = SL.P(-0.28, 0.1, 2.0, 1.3, -0.3, 1.9, 0.6, -0.4, 0.25, -0.75);

  // =====================================================================
  // THE END OF HER: somebody has to hold it shut
  // =====================================================================
  const THREADS = 18;
  const death = {
    start(k, m) {
      const o = k.o, d = k.d; d.x = U.clamp(o.x, 620, m.arena.width - 620); d.th = 0; d.sewn = 0; m.gradeT.dark = 0; o.pup.fx.rage = 0; o.kin = () => {}; for (const e of m.ents) if (e.kur) e.dead = true; const st = m.as; d.court = st && st.openT !== undefined; if (d.court) { st.openT = 1; st.eyeT = 1; st.noMirror = true; }
      m.addEnt(new Thing({ step: () => m.kill !== k, paint: (c) => { if (d.th > 0.01 && d.court) threads(c, k, m); if (d.crown) crown(c, d.crown); } })); Au().play('rumble', 1);
    },
    update(k, dt, m) {
      const f = k.f, o = k.o, d = k.d, t = k.t, st = m.as, X = o.pup.fx; f.vx = 0; if (f.y < 0) { f.vy += 2600 * dt; f.y = Math.min(0, f.y + f.vy * dt); } f.onGround = f.y >= 0; if (f.y >= 0) f.vy = 0; const D = U.sign(d.x - f.x) || 1; f.facing = D; if (Math.abs(f.x - d.x) < 260) f.x = U.damp(f.x, U.clamp(d.x - D * 260, 60, m.arena.width - 60), 4, dt); f.pup.set(t < 3 ? PO.idle : PO.look || PO.stand, 9); o.vx = o.vy = 0; o.onGround = false; o.facing = -D;
      // on her knees, and it's coming out
      if (t < 1.15) { o.x = U.damp(o.x, d.x, 5, dt); o.y = U.damp(o.y, 0, 9, dt); o.onGround = o.y > -3; o.pup.set(K.bow, 10); X.crown = 1; m.cam.shake(2 + 5 * t); if (kat(k, 0.5)) { Au().play('screech', 0.5); m.cam.shake(14); } m.focus = { x: d.x - D * 60, y: -110, z: 1.2, k: 4 }; return false; }
      if (kat(k, 1.15)) { X.flare = 1; Au().play('chime', 0.9); Au().play('charge', 0.8); pop(o.x, o.y - 60, 20, 460); FX.ring(o.x, -4, { r0: 10, r1: 220, life: 0.4, color: C.rgb, w: 8, flat: 0.22, add: false }); }
      // up she goes. The cloak comes apart into thread
      if (t < 4.55) {
        const u = span(k, 1.15, 2.3); o.y = -330 * U.ease.inOut(u) - 90 * span(k, 2.6, 4.4); o.x = U.damp(o.x, d.x, 5, dt); X.flare = 1; X.hand = X.handB = 1; X.halo = span(k, 1.4, 2) * (1 - span(k, 4, 4.5)); o.pup.set(t < 2.1 ? K.reach : t < 3.5 ? K.open : K.reach, 8); d.th = span(k, 1.9, 2.9); d.sewn = U.ease.inOut(span(k, 2.8, 4.35)); if (d.court) { st.seal = d.sewn; st.eyeT = 1 - span(k, 2.9, 3.9); } o.pup.alpha = 1 - 0.75 * span(k, 3.3, 4.5);
        if (Math.random() < dt * 34) { const j = o.pup.J.hip; FX.add({ type: 'mote', x: j.x + U.rand(-40, 40), y: j.y + U.rand(-50, 60), vx: U.rand(-60, 60), vy: U.rand(-320, -120), life: 0.8, size: U.rand(3, 7), color: U.pick([C.rgb, C.lrgb, C.prgb]), vr: 5, add: false }); }
        const n = Math.floor(span(k, 2.0, 4.3) * THREADS); if (n !== d.n) { d.n = n; Au().play('tinkle', 0.5, n % 12); if (n % 3 === 0) Au().play('zip', 0.35); } m.cam.shake(3 * (1 - d.sewn)); m.focus = { x: d.x, y: -330, z: 0.62, k: 3 }; return false;
      }
      if (kat(k, 4.55)) { o.kv.hide = o.kv.noShadow = true; if (d.court) { st.seal = 1; st.eyeT = 0; } d.th = 0; d.crown = { x: o.x, y: o.y - 110, vy: -240, r: 0, vr: 4, n: 0 }; m.flash('255,250,255', 0.75); m.cam.shake(16); Au().play('snap', 1.4); Au().play('boom', 0.8); Au().play('bell', 1); FX.ring(o.x, o.y - 60, { r0: 20, r1: 760, life: 0.8, color: C.lrgb, w: 16, add: false }); pop(o.x, o.y - 60, 50, 760); }
      if (d.court) st.calm = U.ease.inOut(span(k, 4.6, 5.9)); const q = d.crown; q.vy += 900 * dt; q.y += q.vy * dt; q.r += q.vr * dt; if (q.y > -9) { q.y = -9; if (q.vy > 60) { Au().play('chime', 0.8 / (1 + q.n)); Au().play('clack', 0.5); pop(q.x, -10, 6, 180); q.n++; q.vy *= -0.36; q.vr *= 0.35; } else q.vy = 0; if (q.n > 2) { q.vr = 0; q.r = U.damp(q.r, Math.round(q.r / TAU) * TAU, 10, dt); } }
      m.focus = t < 5.9 ? { x: d.x - D * 60, y: -250, z: 0.72, k: 2.6 } : { x: (q.x * 2 + f.x) / 3, y: -110, z: 1.12, k: 3 }; o.x = d.x; o.y = 0; return t >= 7;
    },
  };
  /** from her hands to the edges of the hole, one after another, and then pulled tight */
  function threads(ctx, k, m) {
    const d = k.d, cam = m.cam, st = m.as, z = cam.Z, J = k.o.pup.J, A = [cam.toScreen(J.hF.x, J.hF.y), cam.toScreen(J.hB.x, J.hB.y)]; ctx.save(); cam.screen(ctx); ctx.lineCap = 'round'; const fade = 1 - span(k, 4.1, 4.55);
    for (let i = 0; i < THREADS; i++) { const u = U.clamp(d.th * 1.6 - (i / THREADS) * 0.6, 0, 1); if (u <= 0) continue; const e = SL.Kurtora.riftAt(cam, st, -0.88 + 1.76 * i / (THREADS - 1), i % 2 ? 1 : -1), a = A[i % 2], cx = (a.x + e.x) / 2 + sin(i * 2 + m.t * 2) * 50 * (1 - d.sewn), cy = Math.min(a.y, e.y) + Math.abs(a.y - e.y) * 0.4 + 40 * sin(i + m.t * 1.6) * (1 - d.sewn), n = 14; for (const [w, c] of [[7, 'rgba(' + C.rgb + ',0.55)'], [2.4, i % 3 ? '#ffffff' : '#ffc4ee']]) { ctx.globalAlpha = fade; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let j = 0; j <= n * u; j++) { const q = j / n, r = 1 - q; ctx.lineTo(r * r * a.x + 2 * r * q * cx + q * q * e.x, r * r * a.y + 2 * r * q * cy + q * q * e.y); } ctx.stroke(); } if (u >= 1) Q.spark4(ctx, e.x, e.y, 9 + 4 * sin(m.t * 9 + i), '#ffffff', m.t + i); }
    // and across, side to side
    if (d.sewn > 0) { ctx.globalAlpha = fade; for (const [w, c] of [[8, 'rgba(' + C.rgb + ',0.6)'], [3, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); const N = 34, L = N * Math.min(1, d.sewn * 1.5); for (let i = 0; i <= L; i++) { const e = SL.Kurtora.riftAt(cam, st, -0.92 + 1.84 * i / N, i % 2 ? 1 : -1); ctx.lineTo(e.x, e.y); } ctx.stroke(); } } ctx.restore(); ctx.globalAlpha = 1;
  }
  /** it's still warm */
  function crown(ctx, q) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.lineJoin = 'round'; for (let i = 0; i < 5; i++) { const x = (i - 2) * 8.4, h = [11, 13, 21, 13, 11][i]; ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x + 4.6, 0); ctx.lineTo(x + (i - 2) * 1.4, -h); ctx.lineTo(x - 4.6, 0); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke(); ctx.fillStyle = i === 2 ? C.pink : C.rim; ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, 2); ctx.lineTo(x + (i - 2) * 1.1, -h * 0.75); ctx.lineTo(x - 3, 0); ctx.closePath(); ctx.fill(); } ctx.restore(); }

  /** the menus' picture of THE RIFT: a purple orb that isn't telling */
  function orb(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y + sin(t * 1.6) * r * 0.05); let g = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.45); g.addColorStop(0, 'rgba(' + C.rgb + ',' + (0.42 + 0.1 * sin(t * 2)).toFixed(2) + ')'); g.addColorStop(1, 'rgba(' + C.rgb + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.45, 0, TAU); ctx.fill();
    g = ctx.createRadialGradient(-r * 0.32, -r * 0.36, r * 0.05, 0, 0, r); g.addColorStop(0, '#efe2ff'); g.addColorStop(0.28, C.rim); g.addColorStop(0.68, '#5a22c0'); g.addColorStop(1, C.deep); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.save(); ctx.clip(); ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = t * (0.5 + i * 0.13) + i * 1.7; ctx.strokeStyle = i % 2 ? 'rgba(255,190,240,0.35)' : 'rgba(226,206,255,0.4)'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.ellipse(0, 0, r * (0.35 + i * 0.16), r * (0.2 + i * 0.13), 0.5, a, a + 2); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.07); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.restore();
  }
  /** for beating it: gold, purple, and the crown she left behind */
  function badge(ctx, x, y, r) {
    ctx.save(); ctx.translate(x, y); ctx.scale(r / 20, r / 20); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 3, 12); ctx.lineTo(s * 14, 12); ctx.lineTo(s * 15, 31); ctx.lineTo(s * 9, 26); ctx.lineTo(s * 4, 31); ctx.closePath(); ctx.fillStyle = C.main; ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, q = i % 2 ? 17.5 : 20; ctx.lineTo(cos(a) * q, sin(a) * q); } ctx.closePath(); ctx.fillStyle = '#ffc93c'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 13.5, 0, TAU); ctx.fillStyle = '#5a22c0'; ctx.fill(); ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath(); [-8.5, 6, -9.5, -4, -4.5, 0, 0, -8, 4.5, 0, 9.5, -4, 8.5, 6].forEach((v, i, a) => { if (i % 2 === 0) ctx.lineTo(v, a[i + 1]); }); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke(); ctx.restore();
  }

  Object.assign(SL.Kurtora, {
    orb, badge,
    death, ACTS, WORDS, Interloper, Court,
    /** which four, in which order: one run never sees the same one twice */
    deal() { return U.shuffle(Object.keys(ACTS)); },
    install(m, mode, acts) { if (mode === 'boss') m.mixer = new Court(m); else if (mode === 'twist') m.mixer = new Interloper(m, acts); },
    beaten() { try { return localStorage.getItem(BKEY) === '1'; } catch (e) { return false; } }, markBeaten() { try { localStorage.setItem(BKEY, '1'); } catch (e) { /* private mode */ } },
  });
  if (SL.TalkData && SL.TalkData.fighters) SL.TalkData.fighters.kurtora = { temper: 'hot', dark: true, hello: ['...'], taunt: ['...'], reply: ['...'], hurt: ['...'], resolve: {}, stakes: {}, win: {} };
})();
