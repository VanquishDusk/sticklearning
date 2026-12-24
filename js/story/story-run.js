/* Stick Legends — STORY MODE, part 4: the script player.

   A part of a chapter is a generator, run(S), where S is one of these: every `yield` is one frame, and every `yield*` below plays
   something out before the script goes on.

     S.stage('court', { as: 'kurtora', x: 900 })     a new stage, and who you are on it
     const k = S.a('kurtora')                         somebody to act with (fighters on the stage act with their own bodies)
     yield* S.say('kurtora', 'Wipe your feet.')       a line, in their own hand; the player presses to go on
     yield* k.walk(1200)                              and so on
     yield* S.wave(['scrap', 'scrap', 'caret'])       a fight; losing it starts it again from here

   Skipping a scene runs the same script with time going very fast and nobody waiting for anybody, so whatever a scene leaves behind
   (who's stood where, what's broken) is the same either way. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, UI = SL.UI, Art = SL.Art, S = SL.Story, INK = SL.INK, P = SL.P, PO = SL.POSES, TAU = Math.PI * 2, RED = S.RED, Dd = SL.Doodle;
  const Au = () => SL.Audio, In = () => SL.Input;

  // ---------------- how people stand when nobody's hitting them, and what they do with their hands ----------------
  const G = (S.G = {
    stand: P(0.03, 0, 0.14, 0.2, -0.16, 0.2, 0.1, -0.06, -0.1, -0.05),
    cross: P(-0.04, -0.02, 0.42, 1.95, 0.26, 2.0, 0.12, -0.06, -0.12, -0.05), hips: P(-0.06, -0.08, -0.62, 1.25, -0.78, 1.3, 0.16, -0.08, -0.16, -0.06), slouch: P(0.2, 0.18, 0.2, 0.34, -0.02, 0.36, 0.14, -0.16, -0.12, -0.12),
    back: P(-0.02, -0.03, -0.42, 0.5, -0.5, 0.55, 0.06, -0.03, -0.08, -0.03), point: P(0.06, -0.02, 1.52, 0.04, -0.2, 0.42, 0.24, -0.14, -0.22, -0.08), pointUp: P(-0.08, -0.32, 2.7, 0.06, -0.2, 0.4, 0.16, -0.1, -0.18, -0.08), pointDown: P(0.12, 0.25, 0.72, 0.04, -0.2, 0.4, 0.18, -0.12, -0.2, -0.08),
    shrug: P(-0.04, 0.06, 0.62, 0.95, -0.62, -0.95, 0.1, -0.06, -0.12, -0.05), think: P(0.04, 0.12, 0.95, 2.2, 0.34, 1.9, 0.1, -0.06, -0.12, -0.05), sad: P(0.2, 0.5, 0.1, 0.12, -0.02, 0.12, 0.1, -0.12, -0.08, -0.1), plead: P(0.16, -0.06, 1.12, 0.6, 0.98, 0.72, 0.26, -0.2, -0.22, -0.14),
    shock: P(-0.22, -0.2, 0.82, 1.5, -0.5, 1.1, 0.34, -0.3, -0.34, -0.14), laugh: P(-0.26, -0.42, 0.42, 1.75, 0.3, 1.8, 0.16, -0.1, -0.18, -0.08), wide: P(-0.1, -0.24, 1.72, 0.1, -1.72, -0.1, 0.2, -0.1, -0.22, -0.08), up: P(-0.12, -0.4, 2.95, 0.1, -2.95, -0.1, 0.16, -0.1, -0.18, -0.08), up1: P(-0.06, -0.25, 2.95, 0.1, -0.2, 0.3, 0.12, -0.08, -0.16, -0.06),
    kneel: P(0.12, 0.2, 0.42, 0.3, -0.2, 0.3, 1.42, -1.5, 0.05, -1.65), knees: P(0.1, 0.34, 0.2, 0.2, 0.0, 0.2, 0.36, -1.98, 0.2, -1.8), beg: P(0.34, 0.1, 1.0, 0.7, 0.86, 0.8, 0.36, -1.98, 0.2, -1.8), floor: P(-0.18, 0.25, -0.5, 0.3, -0.7, 0.3, 1.5, -0.35, 1.3, -0.9), slump: P(0.28, 0.6, 0.35, 0.2, 0.1, 0.25, 1.5, -0.2, 1.32, -0.5),
    lie: PO.down, crouch: P(0.42, -0.2, 0.9, 1.1, 0.5, 1.4, 1.3, -2.15, -0.25, -1.65), cower: P(0.72, 0.5, 2.55, 1.7, 2.35, 1.85, 1.25, -2.1, 0.0, -1.7), reach: P(0.34, -0.14, 1.75, 0.08, -0.5, 0.6, 0.5, -0.4, -0.5, -0.12), hold: P(0.1, 0.24, 0.95, 1.2, 0.76, 1.4, 0.14, -0.08, -0.14, -0.06), cradle: P(0.3, 0.42, 0.98, 1.05, 0.78, 1.3, 1.42, -1.5, 0.05, -1.65),
    bow: P(0.85, 0.3, 0.5, 0.2, 0.2, 0.3, 0.1, -0.05, -0.1, -0.04), brace: P(0.22, 0.04, 1.5, 0.6, 1.3, 0.8, 0.72, -0.7, -0.62, -0.16), shield: P(-0.05, 0.25, 1.2, 2.15, 1.0, 2.3, 0.45, -0.55, -0.4, -0.3), arms: P(0.0, -0.05, 0.9, 0.3, -0.85, -0.2, 0.24, -0.12, -0.26, -0.1), fist: P(0.04, -0.12, 1.35, 1.35, -0.2, 0.7, 0.24, -0.16, -0.24, -0.1),
    hurt: P(0.3, 0.4, 0.62, 1.9, 0.1, 0.4, 0.3, -0.42, -0.26, -0.24), hat: P(0.02, 0.1, 1.9, 1.75, -0.1, 0.3, 0.1, -0.06, -0.12, -0.05), salute: P(-0.02, -0.06, 1.35, 2.35, -0.14, 0.12, 0.06, -0.03, -0.08, -0.03), offer: P(0.16, 0.0, 1.2, 0.35, -0.12, 0.3, 0.26, -0.16, -0.24, -0.1), lean: P(-0.22, 0.1, 0.42, 1.95, 0.26, 2.0, 0.42, -0.1, 0.16, -0.12), listen: P(0.24, 0.1, 1.9, 1.95, -0.1, 0.4, 0.3, -0.2, -0.26, -0.12),
    knock: P(0.12, 0, 1.75, 1.1, -0.1, 0.3, 0.2, -0.12, -0.2, -0.1), write: P(0.16, 0.34, 0.86, 1.3, 0.62, 1.55, 0.1, -0.06, -0.12, -0.05), hugs: P(0.2, 0.26, 1.35, 1.1, 1.15, 1.35, 0.2, -0.16, -0.16, -0.1), carry: P(0.06, 0.12, 1.05, 1.0, 0.9, 1.15, 0.14, -0.1, -0.16, -0.08), sit: PO.sit, asleep: P(0.34, 0.62, 0.22, 0.6, 0.1, 0.6, 1.46, -1.5, 1.34, -1.35),
  });
  /** a gesture that moves: (tmp, t) fills the pose in */
  const mix2 = (a, b, k, o) => { for (let i = 0; i < SL.NP; i++) o[i] = a[i] + (b[i] - a[i]) * k; };
  const LOOPS = (S.LOOPS = {
    clap(o, t) { mix2(P(0.02, -0.1, 1.42, 0.75, 1.0, 1.1, 0.12, -0.06, -0.12, -0.05), P(0.02, -0.1, 1.05, 0.95, 1.42, 0.7, 0.12, -0.06, -0.12, -0.05), 0.5 + 0.5 * Math.sin(t * 15), o); }, wave(o, t) { mix2(P(-0.06, -0.12, 2.5, 0.3, -0.2, 0.3, 0.12, -0.08, -0.16, -0.06), P(-0.06, -0.12, 2.5, 0.95, -0.2, 0.3, 0.12, -0.08, -0.16, -0.06), 0.5 + 0.5 * Math.sin(t * 11), o); },
    type(o, t) { SL.copyPose(o, P(0.24, 0.12, 0.86, 1.05, 0.72, 1.15, 1.45, -1.45, 1.35, -1.3)); o[3] += Math.sin(t * 31) * 0.09; o[5] += Math.sin(t * 27 + 1) * 0.09; }, shiver(o, t) { SL.copyPose(o, P(0.24, 0.3, 0.6, 2.2, 0.45, 2.3, 0.16, -0.2, -0.1, -0.16)); o[0] += Math.sin(t * 43) * 0.014; o[1] += Math.sin(t * 39) * 0.03; }, laugh(o, t) { SL.copyPose(o, G.laugh); o[0] += Math.sin(t * 17) * 0.05; o[1] += Math.sin(t * 17 + 0.6) * 0.07; },
    sob(o, t) { SL.copyPose(o, G.knees); o[0] = 0.4 + Math.sin(t * 12) * 0.035; o[1] = 0.6; o[2] = 0.7; o[3] = 1.9; o[4] = 0.55; o[5] = 2.0; }, write(o, t) { SL.copyPose(o, G.write); o[3] += Math.sin(t * 23) * 0.08; o[2] += Math.sin(t * 3) * 0.06; }, hammer(o, t) { const k = (t * 1.7) % 1; mix2(P(-0.1, 0, 2.7, 0.9, 0.5, 1.2, 0.3, -0.2, -0.3, -0.12), P(0.35, 0.1, 0.9, 0.2, 0.3, 1.2, 0.5, -0.5, -0.4, -0.16), k < 0.6 ? 0 : U.clamp((k - 0.6) / 0.12, 0, 1), o); },
    push(o, t) { SL.copyPose(o, P(0.5, -0.3, 1.45, 0.12, 1.35, 0.2, 0.9, -0.9, -0.8, -0.12)); o[0] += Math.sin(t * 5) * 0.04; }, cheer(o, t) { SL.copyPose(o, G.up); const h = Math.abs(Math.sin(t * 7)); o[12] = -h * 16; o[6] = 0.2 + 0.3 * h; o[7] = -0.1 - 0.6 * h; }, sleep(o, t) { SL.copyPose(o, G.asleep); o[0] += Math.sin(t * 1.5) * 0.03; o[1] += Math.sin(t * 1.5 + 0.5) * 0.04; }, point(o, t) { SL.copyPose(o, G.point); o[2] += Math.sin(t * 10) * 0.06; },
  });
  /** how each of them stands about */
  S.STANCE = { kurtora: 'back', flaris: 'hips', maren: 'hips', volt: 'stand', rumble: 'slouch', cryonyx: 'back', nyx: 'cross', grudu: 'slouch', fern: 'stand', sikle: 'cross', superior: 'hips', null: 'slouch', glyph: 'stand', bit: 'stand', birert: 'stand', tempo: 'back', juko: 'hat', masque: 'back', mano: 'stand', shin: 'back', bringer: 'arms', bigsword: 'slouch', obelus: 'back', sic: 'slouch', rata: 'hold', errata: 'back', solis: 'hips' };

  // =====================================================================
  // SOMEBODY IN A SCENE
  // =====================================================================
  const LOW = new Set(['kneel', 'knees', 'beg', 'floor', 'slump', 'lie', 'crouch', 'cower', 'cradle', 'sit', 'asleep'].map((k) => G[k]).filter(Boolean));
  class Act {
    constructor(run, id, def, o) {
      this.run = run; this.id = id; this.def = def; this.tmp = new Array(SL.NP).fill(0); this.t = Math.random() * 9; this.f = 1; this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.air = false; this.alpha = 1; this.layer = 'front'; this.scale = 1; this.k = 11; this.hp = null; this.lp = null; this.ph = Math.random() * 6; this.to = null; this.kf = null; this.wob = 0; this.kv = null;
      this.stance = (def.poses && def.poses.talk) || G[S.STANCE[id]] || G.stance || G.stand; Object.assign(this, o);
      if (this.fighter) { const f = this.fighter; f.act = this; this.pup = f.pup; this.x = f.x; this.y = f.y; this.f = f.facing; this.scale = f.size || 1; this.air = f.y < -1 && !f.plat; this.vy = this.air ? f.vy : 0; f.kv = null; if (f.state === 'ko' || f.hp <= 0) this.pose('lie', 30); else f.state = 'act'; } else { this.pup = new SL.Puppet(def, this.scale); this.pup.resetRoot = true; if (def.id === 'kurtora' && SL.Kurtora && SL.Kurtora.kit) SL.Kurtora.kit.drift(this.pup, { def, act: this }); if (o && o.pose0) this.pose(o.pose0); this.pup.snap(this.cur()); }
    }
    /** give the body back to the fight */
    release() { const f = this.fighter; if (!f) return; f.act = null; f.x = f.safeX = this.x; f.y = this.y; f.facing = this.f; f.vx = 0; f.vy = this.air ? this.vy : 0; f.onGround = !this.air; f.plat = null; f.spin = 0; if (f.hp > 0) { f.setState(this.air ? 'air' : 'idle', true); f.koGround = false; f.fell = false; } f.pup.alpha = this.alpha; f.kv = this.gone ? { hide: true, noShadow: true } : null; const L = this.run.match.actors; L.splice(L.indexOf(this), 1); delete this.run.acts[this.id]; }
    cur() { return this.hp || this.stance; }
    // ---- what the script tells them to do ----
    at(x, y, f) { this.x = x; if (y !== undefined && y !== null) this.y = y; if (f) this.f = f; this.to = null; this.air = false; this.vy = 0; this.pup.resetRoot = true; if (this.pup.scarf) this.pup.scarf.init = false; return this; }
    /** p: a pose, or the name of one. Without a k they get into it at their own pace */
    pose(p, k) { this.hp = typeof p === 'string' ? G[p] || (this.def.poses && this.def.poses[p]) || PO[p] : p; this.lp = null; this.kf = null; this.k = k || 11; if (k >= 200) this.pup.snap(this.hp); return this; }
    /** a gesture that keeps going */
    loop(fn, k) { this.lp = typeof fn === 'string' ? LOOPS[fn] : fn; this.lt = 0; this.hp = null; this.kf = null; this.k = k || 16; return this; }
    /** back to standing about */
    rest(k) { this.hp = this.lp = this.kf = null; this.k = k || 8; return this; }
    /** keyframes: [[time, pose, ease], ...] once through (the last one is kept) */
    keys(kf) { this.kf = kf.map((q) => [q[0], typeof q[1] === 'string' ? G[q[1]] || PO[q[1]] : q[1], q[2]]); this.kt = 0; this.lp = null; return this; }
    look(o) { const x = typeof o === 'number' ? o : o.x; if (Math.abs(x - this.x) > 2) this.f = x > this.x ? 1 : -1; return this; }
    turn(f) { this.f = f || -this.f; return this; }
    hide() { this.gone = true; if (this.fighter) this.fighter.kv = { hide: true, noShadow: true }; return this; }
    show() { this.gone = false; if (this.fighter) this.fighter.kv = null; this.pup.resetRoot = true; return this; }
    flash(t) { this.pup.flash = t || 0.09; return this; }
    /** set off for x (the script doesn't wait) */
    go(x, sp) { this.to = { x, sp: sp || 200 }; this.kf = null; if (!sp || sp < 420) this.gait = 'walk'; else this.gait = 'run'; return this; }
    /** keep going the same way until told otherwise */
    get moving() { return !!this.to || this.air; }
    /** down on the floor, one way or another */
    get low() { return !!this.hp && LOW.has(this.hp); }
    *walk(x, sp) { this.go(x, sp || 200); while (this.moving) { if (this.run.skipping) { this.x = x; this.to = null; this.y = Math.min(this.y, 0); this.air = false; if (this.y > -40) this.y = 0; break; } yield; } this.rest(); }
    *dashTo(x, sp) { yield* this.walk(x, sp || 620); }
    /** up, and along: lands dx away */
    jump(dx, vy) { this.vy = -(vy || 820); this.air = true; const T = (2 * -this.vy) / 2600; this.vx = dx / Math.max(0.1, T); this.hp = this.lp = this.kf = null; return this; }
    *leap(dx, vy) { this.jump(dx, vy); while (this.air) { if (this.run.skipping) { this.x += dx; this.y = this.floor || 0; this.air = false; this.vx = 0; break; } yield; } this.vx = 0; }
    /** knocked flying */
    fly(vx, vy, spin) { this.vx = vx; this.vy = vy; this.air = true; this.spin = 0.001; this.spinV = spin === undefined ? 8 : spin; this.to = null; this.hp = this.lp = this.kf = null; return this; }
    // ---- a frame ----
    update(dt) {
      this.t += dt; const p = this.pup, o = this.tmp; let k = this.k, ground = !this.air && !this.hover, src = null; if (this.fx) this.fx(this, dt);
      if (this.to) {
        const d = this.to.x - this.x, sp = this.to.sp, s = Math.sign(d) || 1; if (!this.back) this.f = s; const step = sp * dt; if (Math.abs(d) <= step) { this.x = this.to.x; this.to = null; } else this.x += s * step;
        const back = this.back ? -1 : 1; this.ph += ((dt * sp * (this.gait === 'run' ? 0.045 : 0.072)) / this.scale) * back; (this.gait === 'run' ? SL.runPose : SL.walkPose)(o, this.ph, 1); if (this.gait !== 'run' && this.carry) { const c = this.carry; for (const i of [2, 3, 4, 5]) o[i] = c[i]; } k = 26; src = o;
      } else if (this.air) {
        this.vy += 2600 * dt; this.x += this.vx * dt; this.y += this.vy * dt; const fl = this.floor || 0;
        if (this.spin) { this.spin += this.spinV * dt; SL.copyPose(o, PO.launched); o[10] = this.spin * -1; src = o; k = 40; } else { SL.copyPose(o, this.vy < 0 ? PO.jump : PO.fall); src = o; k = 16; }
        if (this.y >= fl && this.vy > 0) { this.y = fl; this.air = false; this.vy = 0; if (this.spin) { this.spin = 0; this.pose('lie', 18); if (!this.run.skipping) { FX.dust(this.x, this.y, 10); Au().play('land'); this.run.match.cam.shake(6); } } else { this.vx = 0; if (!this.run.skipping) FX.dust(this.x, this.y, 5); } } ground = false;
      } else if (this.kf) { this.kt += dt; SL.samplePose(this.kf, this.kt, o); src = o; k = 48; if (this.kt > this.kf[this.kf.length - 1][0]) { this.hp = this.kf[this.kf.length - 1][1]; this.kf = null; } } else if (this.lp) { this.lt += dt; this.lp(o, this.lt); src = o; }
      if (!src) {
        if (this.vx) { this.vx = U.damp(this.vx, 0, 7, dt); this.x += this.vx * dt; if (Math.abs(this.vx) < 6) this.vx = 0; }
        SL.copyPose(o, this.cur()); const b = Math.sin(this.t * 2.1), low = this.hp === G.lie; if (!low) { o[0] += b * 0.014; o[2] += b * 0.03; o[4] -= b * 0.03; } if (this.talk) { o[1] += Math.sin(this.t * 15) * 0.045 - 0.03; o[0] += Math.sin(this.t * 7) * 0.012; }
      }
      p.set(o, k); p.place(this.x, this.y, this.f, ground); p.scale = this.scale; p.alpha = this.alpha; p.update(dt); p.glow = this.glow || 0.3;
      if (this.fighter) { const f = this.fighter; f.x = this.x; f.y = this.y; f.facing = this.f; f.pst = f.st; f.st += dt; if (f.ghosts.length) f.ghosts.length = 0; if (this.def.ambient && !this.run.skipping && !this.gone) this.def.ambient(f, dt); }
    }
    draw(ctx) { if (this.gone || this.alpha <= 0.01) return; ctx.save(); if (this.shake) ctx.translate(U.rand(-2, 2) * this.shake, U.rand(-1.5, 1.5) * this.shake); if (this.clip) this.clip(ctx); this.pup.draw(ctx, this.kv && this.kv.headless ? { noHead: true } : undefined); if (this.over) this.over(ctx, this.pup, this.pup.J); ctx.restore(); }
    get head() { const h = this.pup.J.head; return { x: h.x, y: h.y }; }
    get mid() { return { x: this.x, y: this.y - 60 * this.scale }; }
    center() { return this.mid; }
  }
  S.Act = Act;

  // =====================================================================
  // THE PLAYER
  // =====================================================================
  class Run {
    /** ch: the chapter; part: which part to start from; o: { fight: skip to this fight of the part } */
    constructor(ch, part, o) {
      o = o || {}; this.ch = ch; this.pi = part || 0; this.level = S.level(); this.t = 0; this.dt = 1 / 60; this.match = null; this.acts = {}; this.bg = []; this.lines = []; this.barks = []; this.bar = 0; this.barT = 1; this.fadeA = 1; this.fadeT = 1; this.fadeC = INK; this.fadeK = 3; this.fights = 0; this.ff = o.fight || 0; this.only = !!o.only; this.skipping = false; this.flags = {}; this.back = []; this.vars = {}; this.begin();
    }
    begin() {
      const p = this.ch.parts[this.pi]; this.barC = null; this.noSkip = false; this.fights = 0; this.bg.length = 0; this.lines.length = 0; this.barks.length = 0; this.over = null; this.top = null; this.goal = null; this.goX = null; this.fadeA = 1; this.fadeT = 1; this.fadeC = p.fade || INK; this.barT = 1; this.vars = {}; this.saved = null; this.screenFx = null; this.quick = this.ff > 0; this.skipping = this.quick; if (!this.only) S.save({ at: { ch: this.ch.id, part: this.pi } }); this.gen = p.run(this);
    }
    get m() { return this.match; }
    get q() { return this.match.player; }

    // ---------------- the clock ----------------
    update(dt) {
      this.t += dt; if (this.over) { UI.muteClick(); this.updateOver(dt); return; } const m = this.match;
      if (this.top) { UI.muteClick(); this.updateTop(dt); this.tick(dt); return; }
      if (m) { m.update(dt); if (m.paused || this.over) return; const sp = SL.Game.speed || 1; for (let i = 1; i < sp && !m.paused && (m.phase === 'fight' || m.phase === 'ult'); i++) m.update(dt); } else UI.muteClick();
      if (this.skipBtn() && this.canSkip()) { this.skip(); }
      if (!m || m.hitstop <= 0 || m.phase !== 'scene') this.step(m && m.slowT > 0 ? dt * m.timeScale : dt); this.tick(dt);
    }
    step(dt) {
      if (!this.gen) return; let n = 0; const play = SL.Audio.play, was = this.skipping; if (was) SL.Audio.play = () => {};
      try {
        do {
          this.dt = this.skipping ? 0.08 : dt; for (const a of Object.values(this.acts)) a.update(this.dt); for (let i = this.bg.length - 1; i >= 0; i--) if (this.bg[i].next().done) this.bg.splice(i, 1);
          const r = this.gen.next(); if (r.done) { this.partDone(); break; }
        } while (this.skipping && ++n < 500 && !this.top);
      } finally { SL.Audio.play = play; }
      if (was && !this.skipping) { FX.reset(); this.fadeA = Math.max(this.fadeA, 0.9); this.snap(); }
    }
    /** things that go on whatever's happening */
    tick(dt) {
      this.bar = U.damp(this.bar, this.barT, 7, dt); const d = this.fadeT - this.fadeA; this.fadeA += U.clamp(d, -dt * this.fadeK, dt * this.fadeK); for (const l of this.lines) l.update(dt); this.lines = this.lines.filter((l) => !l.gone);
      for (const b of this.barks) { b.update(dt); if (b.after > (b.o.hold || 1.6)) b.out += dt; } this.barks = this.barks.filter((b) => b.out < 0.18); if (this.goal) { this.goal.t += dt; if (this.goal.t > this.goal.life) this.goal = null; }
    }
    /** put the camera where it's going, now */
    snap() { const m = this.match; if (!m) return; const f = m.focus; if (f) { m.cam.x = f.x; m.cam.y = f.y; m.cam.z = f.z; } else { for (let i = 0; i < 90; i++) m.updateCamera(1 / 20); } m.cam.shakeA = 0; m.cam.punch = 0; }

    // ---------------- skipping ----------------
    canSkip() { return !this.skipping && this.match && this.match.phase === 'scene' && !this.noSkip; }
    skip() { if (this.skipping) return; this.skipping = true; this.lines.length = 0; this.fadeA = 1; this.fadeC = INK; }
    skipBtn() { const I = In(), r = { x: 1116, y: 12, w: 106, h: 32 }; if (I.keyPressed('Tab')) return true; if (I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, r) && this.canSkip()) { I.mouse.clicked = false; return true; } return false; }
    tap() { const I = In(); if (this.skipping) return true; return I.hit('confirm') || I.keyPressed('KeyJ') || I.keyPressed('KeyZ') || I.click(); }

    // ---------------- losing, leaving ----------------
    lost(who) {
      if (this.over) return; const items = [{ label: 'TRY AGAIN', id: 'again', sub: 'from the start of this fight' }, { label: 'CLOSE THE BOOK', id: 'menu', sub: 'it\'s kept your place' }];
      this.over = { t: 0, name: who || this.match.player.def, menu: new UI.Menu(items, { x: 640, y: 436, w: 420, h: 52, accent: [RED, '#7a0d14'] }) }; Au().play('slash', 0.8, 0.7);
    }
    updateOver(dt) { const O = this.over; O.t += dt; if (O.t < 1.1) return; const it = O.menu.update(dt); if (!it) return; if (it.id === 'menu') { this.leave(); return; } this.again(); }
    /** the same fight, from the top */
    again() { this.ff = this.fights; this.begin(); }
    leave() { SL.Game.go(new SL.Scenes.Story({ ch: this.ch.id })); this.gen = null; }
    ended(r) { if (r.action === 'retry') { this.match.paused = false; this.again(); } else this.leave(); }
    pauseItems(m) {
      const L = [{ label: 'RESUME', id: 'resume' }]; if (m.phase === 'scene') { if (this.canSkip()) L.push({ label: 'SKIP THIS SCENE', id: 'skip' }); } else L.push({ label: 'MOVE LIST', id: 'moves', sub: 'what each of your moves does' }, { label: 'START THIS FIGHT AGAIN', id: 'restart' });
      L.push({ label: 'CLOSE THE BOOK', id: 'quit', sub: 'it keeps your place' }); return new UI.Menu(L, { x: 640, y: 168, w: 360, h: 46, gap: 9 });
    }
    partDone() {
      if (this.only) { this.leave(); return; } this.gen = null; if (this.pi < this.ch.parts.length - 1) { this.pi++; this.ff = 0; this.keep = true; this.begin(); return; }
      S.finish(this.ch); const last = S.chapters.indexOf(this.ch) === S.chapters.length - 1; this.fadeT = 1; SL.Game.go(last && SL.Scenes.StoryCredits ? new SL.Scenes.StoryCredits() : new SL.Scenes.Story({ just: this.ch.id }));
    }

    // =====================================================================
    // THE WORDS THE SCRIPTS ARE WRITTEN IN
    // =====================================================================
    /** a new stage. id: one of S.stages; o: { as: who you are, x, f, in: 'cut' | 'fade', z } */
    stage(id, o) {
      o = o || {}; const mk = S.stages[id], st = typeof id === 'object' ? id : mk(o); this.acts = {}; this.lines.length = 0; this.barks.length = 0; const as = o.as || (this.match ? this.match.player.def.id : 'flaris'); this.match = new S.Match({ stage: st, as, level: this.level, run: this }); const m = this.match, q = m.player;
      q.x = q.safeX = o.x === undefined ? 300 : o.x; q.facing = o.f || 1; q.pup.place(q.x, 0, q.facing, true); q.pup.resetRoot = true; q.pup.update(1 / 60); this.barT = 1; this.goal = null; this.goX = null; this.home = o.x || 300; m.cam.x = U.clamp(q.x, 700, Math.max(700, st.width - 700)); this.cam(m.cam.x, null, o.z || 0.95); this.snap(); if (o.hide) this.a(as).hide(); if (o.in !== 'keep') this.fadeT = 0; return m;
    }
    /** somebody to act with. o: { x, y, f, pose, layer: 'back', scale, def } */
    a(id, o) {
      let a = this.acts[id]; if (!a) { const m = this.match, f = !(o && o.extra) && m.fighters.find((e) => e.def.id === id && !e.act && !e.isBoss), def = (o && o.def) || (f && f.def) || S.def(id); a = new Act(this, id, def, { fighter: f || null, scale: (o && o.scale) || (f && f.size) || def.tall || 1, layer: (o && o.layer) || 'front' }); this.acts[id] = a; m.actors.push(a); if (!f) a.at(this.home, 0, 1); }
      if (o) { if (o.x !== undefined) a.at(o.x, o.y, o.f); else if (o.f) a.f = o.f; if (o.pose) { a.pose(o.pose, 999); a.pup.snap(a.hp); } if (o.alpha !== undefined) a.alpha = o.alpha; if (o.floor !== undefined) a.floor = o.floor; if (o.stance) { a.stance = G[o.stance]; a.pup.snap(a.stance); } } return a;
    }
    /** they're out of it (and so is their body, if it was only here for the scene) */
    out(id) { const a = this.acts[id]; if (!a) return; if (a.fighter) { const f = a.fighter, L = this.match.fighters; a.release(); if (f !== this.match.player) L.splice(L.indexOf(f), 1); else f.kv = { hide: true, noShadow: true }; return; } const L = this.match.actors; L.splice(L.indexOf(a), 1); delete this.acts[id]; }
    has(id) { return !!this.acts[id]; }
    snd(n, v, p) { if (!this.skipping) Au().play(n, v, p); }
    shake(n) { if (!this.skipping) this.match.cam.shake(n); }
    fork(g) { this.bg.push(g); return g; }
    *all(...gs) { let L = gs; while (L.length) { L = L.filter((g) => !g.next().done); if (L.length) yield; } }
    *wait(t) { let u = 0; while (u < t && !this.skipping) { u += this.dt; yield; } }
    *until(fn, max) { let u = 0; while (!fn() && !this.skipping && u < (max || 20)) { u += this.dt; yield; } }
    /** k goes 0 to 1 over t seconds */
    *over1(t, fn) { let u = 0; while (u < t && !this.skipping) { u += this.dt; fn(U.clamp(u / t, 0, 1)); yield; } fn(1); }

    // ---------------- talking ----------------
    where(id) {
      const m = this.match, a = this.acts[id]; if (a) { if (a.gone && !a.mouthOnly) return a.off || null; const h = a.head; return m.cam.toScreen(h.x + a.f * 6, h.y); }
      const f = m.fighters.find((e) => e.def.id === id && !(e.kv && e.kv.hide)); if (!f) return null; if (f.isBoss && f.B.mouth) { const p = f.B.mouth(); return m.cam.toScreen(p.x, p.y); } const h = f.pup.J.head; return m.cam.toScreen(h.x, h.y);
    }
    /** a line. o: { pose, as, act, k, size, name, at: {x, y} on the screen, hold: goes by itself after this long } */
    *say(id, text, o) {
      o = o || {}; if (this.skipping) { if (o.pose && this.acts[id]) this.acts[id].pose(o.pose); return; } const b = new S.Bubble(id, text, o), a = this.acts[id]; b.onThud = (n) => this.shake(n); for (const l of this.lines) l.gone = true; for (const l of this.barks) if (l.id === id || (this.match && this.match.phase === 'scene')) l.o.hold = 0; this.lines.push(b); if (a && o.pose) a.pose(o.pose); if (a && o.look) a.look(this.a(o.look)); b.at = o.at || null; let grace = 0.12;
      while (!this.skipping) {
        if (a) a.talk = !b.full && !o.act; grace -= this.dt; if (o.hold) { if (b.full && b.after > o.hold) break; if (this.tap() && b.full) break; } else if (grace <= 0 && this.tap()) { if (b.full) { Au().play('ui', 0.35); break; } b.lay(SL.Game.ctx); b.finish(); } yield;
      }
      if (a) a.talk = false; b.o.hold = b.o.hold || 9; this.fork(this.close(b));
    }
    *close(b) { while (b.out < 0.16) { b.out += this.dt; yield; } b.gone = true; }
    /** something they do rather than say */
    *act(id, text, o) { yield* this.say(id, text, Object.assign({ act: true }, o)); }
    /** the page itself */
    *tell(text, o) { yield* this.say(o && o.by ? o.by : S.keeper(this.ch), text, Object.assign({ strip: true }, o)); }
    /** a line in passing: nobody stops for it */
    bark(id, text, o) { if (this.skipping || this.quick || (!(o && (o.at || o.radio)) && !this.where(id))) return; const b = new S.Bubble(id, text, Object.assign({ bark: true, hold: 1.5 + text.length * 0.025 }, o)); this.barks = this.barks.filter((q) => q.id !== id); this.barks.push(b); }

    // ---------------- the camera ----------------
    cam(x, y, z, k) { const m = this.match; z = z || m.cam.z; m.focus = { x, y: y === null || y === undefined ? -201 / z : y, z, k: k || 3 }; return this; }
    /** on one of them (or a point between several) */
    on(ids, z, o) { o = o || {}; const L = (Array.isArray(ids) ? ids : [ids]).map((i) => (typeof i === 'string' ? this.a(i) : i)), x = L.reduce((s, a) => s + a.x, 0) / L.length, y = L.reduce((s, a) => s + a.y, 0) / L.length; z = z || 1.35; return this.cam(x + (o.dx || 0), y - 72 + (o.dy || 0) - 36 / z, z, o.k || 3); }
    /** everything, from further back */
    wide(x, z, k) { return this.cam(x, null, z || 0.85, k || 2.4); }
    cut() { if (!this.skipping) this.snap(); return this; }
    *fadeOut(t, col) { this.fadeC = col || INK; this.fadeK = 1 / (t || 0.5); this.fadeT = 1; yield* this.until(() => this.fadeA >= 1, 9); this.fadeA = 1; }
    *fadeIn(t) { this.fadeK = 1 / (t || 0.5); this.fadeT = 0; yield* this.until(() => this.fadeA <= 0.02, 9); }
    /** out, a new stage, in */
    *to(id, o) { yield* this.fadeOut((o && o.t) || 0.45, o && o.col); this.stage(id, o); this.fadeK = 1 / ((o && o.t) || 0.45); }

    // ---------------- things that take the whole screen ----------------
    *big(T) { if (this.skipping) return; this.top = T; T.t = 0; while (this.top === T) yield; }
    updateTop(dt) { const T = this.top; T.t += dt; if (T.step) T.step(dt); if ((T.t > (T.min || 0.6) && this.tap()) || T.t > T.dur) { this.top = null; if (T.done) T.done(); } }
    /** somebody's entrance */
    *meet(id, line, o) { const d = S.def(id); this.snd('ultStart', 0.7); yield* this.big(new S.Meet(d, line, o)); }
    /** a name comes off the list */
    *struck(names, sub, o) { yield* this.big(new S.Struck(Array.isArray(names) ? names : [names], sub, o)); }
    /** the chapter's own page */
    *card() { yield* this.big(new S.Card(this.ch)); }

    // ---------------- fights ----------------
    /** false: this one's already been won (we're on the way back to the one that was lost) */
    fight() {
      this.fights++; if (this.quick && this.fights < this.ff) return false; const was = this.skipping; this.quick = false; this.ff = 0; this.skipping = false; this.lines.length = 0; this.barT = 0; this.fadeT = 0; const m = this.match; if (m.phase !== 'fight') { m.play(); m.fightT = this.fights > 1 ? 9 : 0; } if (was) { FX.reset(); this.snap(); } return true;
    }
    /** it's over: a breath, and then everybody's acting again */
    *calm(t) { const m = this.match; yield* this.until(() => m.phase === 'fight' && !m.player.isBusy(), 6); let u = 0; const T = t === undefined ? 0.55 : t; while (u < T) { u += this.dt; yield; } m.hold(); m.ticks.length = 0; m.lim = null; this.barT = 1; this.goX = null; m.focus = null; m.cam.punch = 0; const q = m.player; this.cam(q.x + q.facing * 60, null, 0.95); if (q.hp > 0) m.heal(q, 0.12); }
    /** walk: control's yours until you get to x. o: { from: how far back you may go, pad } */
    *goTo(x, o) {
      o = o || {}; const m = this.match; if (!this.fight()) { m.player.x = m.player.safeX = x; this.home = x; return; } const q = m.player, L = o.left; this.goX = x; m.lim = { x0: L ? x - (o.pad || 420) : o.from === undefined ? Math.max(0, q.x - 700) : o.from, x1: L ? q.x + 700 : Math.min(m.arena.width, x + (o.pad || 420)) }; if (o.goal) this.aim(o.goal);
      while (!(L ? q.x <= x : q.x >= x) || q.y > 0) { if (o.tick) o.tick(this.dt); yield; } this.goX = null; this.home = x; m.lim.x0 = L ? m.lim.x0 : Math.max(m.lim.x0, x - 900); if (!o.on) yield* this.calm(0.1);
    }
    /** a few of the marks. list: ['scrap', 'caret', { kind: 'pilcrow', elite: true }]; o: { max: how many at once, at: the middle, w: how wide the fence is, max1: swinging at once, heal } */
    *wave(list, o) {
      o = o || {}; const m = this.match; if (!this.fight()) return; const q = m.player, c = o.at === undefined ? U.clamp(q.x, 560, m.arena.width - 560) : o.at, w = o.w || 1080; if (!o.free) m.lim = { x0: Math.max(0, c - w / 2), x1: Math.min(m.arena.width, c + w / 2) }; m.max = o.swing || (m.lv > 0 ? 3 : 2);
      let L = list.slice(), next = 0; const max = o.max || 4; if (o.goal) this.aim(o.goal); m.calm = 0;
      while (L.length || m.foes().length) { next -= this.dt; if (L.length && next <= 0 && m.foes().length < max && m.phase === 'fight') { const e = L.shift(), k = typeof e === 'string' ? { kind: e } : e; const e1 = m.foe(k.kind, k); if (o.seek && Math.random() < (o.share || 0.66)) e1.seek = o.seek; next = o.gap || 0.35; } if (o.tick) o.tick(this.dt); yield; }
      if (o.heal !== 0) m.spill(q.x + q.facing * 90, 0, o.heal || 0.09); if (!o.on) yield* this.calm(o.calm === undefined ? 0.8 : o.calm); else m.lim = null;
    }
    /** somebody from the roster. o: as m.rival, and { to: it stops when they're down to this much (they're beaten, not finished), at, w, tick } */
    *duel(id, o) {
      o = o || {}; const m = this.match; if (!this.fight()) { const f = m.fighters.find((e) => e.def.id === id && e.side === 1) || m.rival(id, this.stand(id, o)); if (!o.to) { f.hp = f.hpGhost = 0; f.setState('ko', true); f.koGround = f.fell = true; f.fellT = 0; } else f.hp = Math.round(f.maxHp * o.to); return f; }
      let f = m.fighters.find((e) => e.def.id === id && e.side === 1); if (!f) f = m.rival(id, this.stand(id, o)); m.target = f; const c = o.at === undefined ? U.clamp((f.x + m.player.x) / 2, 700, m.arena.width - 700) : o.at, w = o.w || 1400; m.lim = { x0: Math.max(0, c - w / 2), x1: Math.min(m.arena.width, c + w / 2) }; if (o.goal) this.aim(o.goal);
      if (o.ready !== 0) m.announce(o.ready || 'FIGHT!', { size: 120, life: 0.8 }); Au().play('taiko', 0.8);
      while (f.hp > 0 && !(o.to && f.hp <= f.maxHp * o.to && m.phase === 'fight' && !f.isHit())) { if (o.tick && m.phase === 'fight') o.tick(this.dt, f); yield; } yield* this.calm(o.calm === undefined ? 1.15 : o.calm); return f;
    }
    /** whoever was only standing about steps into the fight from where they are */
    stand(id, o) { const a = this.acts[id]; o = Object.assign({}, o); if (a) { if (o.x === undefined) o.x = a.x; if (!o.f) o.f = a.f; this.out(id); } return o; }
    /** somebody on your side from here on. o: { x, hp, dmg, ult } */
    ally(id, o) { return this.match.ally(id, this.stand(id, o)); }
    /** one of the big ones. The monster's own code says when it's over (B.over) */
    *boss(def, cls, o) {
      o = o || {}; const m = this.match, x0 = o.x === undefined ? this.home + 400 : o.x; if (this.acts[def] && !this.acts[def].fighter) this.out(def); if (!this.fight()) return { x: x0, y: 0, f: -1 }; const f = m.boss && !m.boss.gone && !m.boss.B.over ? m.boss : m.monster(def, cls, o); m.heal(m.player, 1); m.player.ultUsed = false; m.lim = o.w ? { x0: (o.at || m.arena.width / 2) - o.w / 2, x1: (o.at || m.arena.width / 2) + o.w / 2 } : null; if (o.goal) this.aim(o.goal); if (f.B.wake) f.B.wake();
      while (!f.B.over) { if (o.tick && m.phase === 'fight') o.tick(this.dt, f); yield; } yield* this.calm(o.calm === undefined ? 0.4 : o.calm); if (!o.stay) { f.gone = true; f.kv = { hide: true, noShadow: true }; } return { x: f.x, y: 0, f: f.facing };
    }
    /** a fight that ends when fn says so. o: { lim, tick } */
    *hold(fn, o) { o = o || {}; const m = this.match; if (!this.fight()) return false; m.lim = o.lim || null; if (o.goal) this.aim(o.goal); while (!fn(this.dt)) yield; yield* this.calm(o.calm === undefined ? 0.4 : o.calm); return true; }
    /** what you're meant to be doing */
    aim(text) { this.goal = { text, t: 0, life: 4.6 }; }

    // ---------------- the screen ----------------
    draw(ctx) {
      const G0 = SL.Game; if (this.match) this.match.render(ctx); else { ctx.fillStyle = INK; ctx.fillRect(0, 0, 1280, 720); } if (this.match && this.match.paused) return; G0.vt(ctx);
      if (this.top) { ctx.save(); this.top.draw(ctx, this.top.t); ctx.restore(); G0.vt(ctx); } else if (this.fadeA > 0.005) { ctx.globalAlpha = Math.min(1, this.fadeA); ctx.fillStyle = this.fadeC; ctx.fillRect(-400, -400, 2080, 1520); ctx.globalAlpha = 1; } if (this.over) this.drawOver(ctx);
    }
    /** over the stage, under the touch buttons and the pause screen */
    overlay(ctx, m) {
      const b = this.bar; if (b > 0.01) { ctx.fillStyle = this.barC || INK; ctx.fillRect(-400, -200, 2080, 200 + 58 * b); ctx.fillRect(-400, 720 - 58 * b, 2080, 260); }
      if (this.screenFx) this.screenFx(ctx, this.t);
      for (const k of this.barks) k.draw(ctx, k.o.at || this.where(k.id), { top: 96, bottom: 640 }); for (const l of this.lines) l.draw(ctx, l.at || this.where(l.id)); m.cam.screen(ctx);
      if (this.goal) { const g = this.goal, a = Math.min(1, g.t * 5, (g.life - g.t) * 3); ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.font = '700 24px ' + UI.FONT2; const w = ctx.measureText(g.text).width + 60; UI.slant(ctx, 640 - w / 2, 172, w, 40, 10, INK, null); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(g.text, 640, 200); ctx.fillStyle = RED; ctx.fillRect(640 - w / 2 + 12, 184, 5, 16); ctx.restore(); }
      if (this.goX !== null && this.goX !== undefined && m.phase === 'fight' && Math.abs(this.goX - m.player.x) > 260 && !m.foes().some((e) => Math.abs(e.x - m.player.x) < 500)) this.arrow(ctx, this.goX > m.player.x ? 1 : -1);
      if (this.canSkip() && b > 0.5) { ctx.save(); ctx.globalAlpha = 0.75 * b; UI.slant(ctx, 1116, 12, 106, 32, 8, null, '#fff', 2); ctx.font = '700 17px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(In().touchMode ? 'SKIP  ▸▸' : 'TAB  ▸▸', 1169, 34); ctx.restore(); }
    }
    arrow(ctx, d) { const k = Math.abs(Math.sin(this.t * 4)); ctx.save(); ctx.translate(640 + d * (520 + k * 16), 330); ctx.scale(d, 1); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-54, -20); ctx.lineTo(6, -20); ctx.lineTo(6, -48); ctx.lineTo(62, 0); ctx.lineTo(6, 48); ctx.lineTo(6, 20); ctx.lineTo(-54, 20); ctx.closePath(); ctx.fillStyle = RED; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.scale(d, 1); ctx.font = 'italic 30px ' + UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('GO', d * -14, 11); ctx.restore(); }
    drawOver(ctx) {
      const O = this.over, t = O.t, d = O.name; ctx.fillStyle = 'rgba(252,249,242,' + U.clamp(t * 2.4, 0, 0.94) + ')'; ctx.fillRect(-400, -400, 2080, 1520); const s = 120, w = Dd.width(d.name, s); Art.text(ctx, 'YOU WERE CROSSED OUT', 640, 168, { size: 26, font: UI.FONT2, weight: '700', color: '#6b6560' });
      Dd.title(ctx, d.name, 640, 318, s, { color: d.colors.main }); const k = U.ease.out(U.clamp((t - 0.3) / 0.25, 0, 1)); if (k > 0) Dd.rule(ctx, 640 - w / 2 - 40, 268, 640 - w / 2 - 40 + (w + 80) * k, 256, 13, RED); if (t > 0.8) { ctx.globalAlpha = U.clamp((t - 0.8) * 4, 0, 1); O.menu.draw(ctx); ctx.globalAlpha = 1; } UI.drawMute(ctx);
    }
  }
  S.Run = Run;
  /** who's keeping the book by now (her, then him) */
  S.keeper = (ch) => (ch && ch.nine ? 'slot9' : 'book');

  // =====================================================================
  // THE WHOLE SCREEN: an entrance, a name struck off, a chapter's own page
  // =====================================================================
  const lines = (ctx, x, y, n, col, t, r0) => Art.speedLines(ctx, x, y, n, 0.5, col, r0 || 300);
  /** somebody turns up: everything stops, and there they are */
  class Meet {
    constructor(def, line, o) { this.def = def; this.line = line || def.title || ''; this.o = o || {}; this.dur = 2.5; this.min = 0.5; this.pup = new SL.Puppet(def, 5.6); const D = def.poses || {}; this.pup.snap(this.o.pose || D.cutin || D.idle || PO.idle); this.pup.glow = 0.3; }
    draw(ctx, t) {
      const d = this.def, c = this.o.col || d.colors.main, k = U.ease.out(U.clamp(t / 0.22, 0, 1)), out = U.ease.in2(U.clamp((t - this.dur + 0.22) / 0.22, 0, 1)), R = (this.o.side || 1) > 0; ctx.fillStyle = 'rgba(28,27,31,' + 0.55 * k * (1 - out) + ')'; ctx.fillRect(-400, -400, 2080, 1520);
      ctx.save(); ctx.translate((1 - k) * (R ? -1400 : 1400) + out * (R ? 1500 : -1500), 0); ctx.beginPath(); ctx.moveTo(-500, 150); ctx.lineTo(1800, 60); ctx.lineTo(1800, 560); ctx.lineTo(-500, 650); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.save(); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.13)'; for (let i = 0; i < 26; i++) { const y = 90 + ((i * 61) % 520), x = ((i * 397 + t * 2600 * (R ? 1 : -1)) % 2600) - 600; ctx.fillRect(x, y, 260 + (i % 5) * 90, 3 + (i % 3) * 3); }
      if (d.kanji) { ctx.font = '900 470px ' + UI.JP; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillText(d.kanji, R ? 900 : 380, 530); }
      const p = this.pup, x = R ? 330 : 950; p.place(x + t * 14 * (R ? 1 : -1), 748, R ? 1 : -1, true); p.update(1 / 60); if (d.meet) { ctx.save(); ctx.translate(x + t * 14 * (R ? 1 : -1), 600); d.meet(ctx, t, R ? 1 : -1); ctx.restore(); ctx.restore(); } else { ctx.save(); for (const o of [[-6, 0], [6, 0], [0, -6], [0, 6]]) { ctx.translate(o[0], o[1]); p.draw(ctx, { sil: '#ffffff' }); ctx.translate(-o[0], -o[1]); } ctx.restore(); p.draw(ctx); ctx.restore(); }
      ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-500, 150); ctx.lineTo(1800, 60); ctx.moveTo(1800, 560); ctx.lineTo(-500, 650); ctx.stroke(); ctx.restore();
      const n = this.o.name || d.name, k2 = U.ease.outBack(U.clamp((t - 0.16) / 0.26, 0, 1)); if (k2 > 0) { ctx.save(); ctx.globalAlpha = U.clamp((t - 0.16) * 8, 0, 1) * (1 - out); ctx.translate(R ? 850 : 430, 372); ctx.rotate(-0.04); let s = 150; const w = Dd.width(n, s); if (w > 700) s *= 700 / w; ctx.scale(0.6 + 0.4 * k2, 0.6 + 0.4 * k2); Dd.title(ctx, n, 0, 30, s, { color: '#ffffff' }); Art.text(ctx, this.line.toUpperCase(), 0, 78, { size: 29, font: UI.FONT2, weight: '700', color: '#fff', stroke: INK, sw: 7 }); ctx.restore(); }
      if (t < 0.12) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - t / 0.12) * 0.8 + ')'; ctx.fillRect(-400, -400, 2080, 1520); }
    }
  }
  S.Meet = Meet;
  /** a name comes off the list. names: ids; sub: a line underneath */
  class Struck {
    constructor(ids, sub, o) { this.ids = ids; this.sub = sub; this.o = o || {}; this.n = ids.length; this.gap = this.o.gap === undefined ? (this.n > 3 ? 0.34 : 0.55) : this.o.gap; this.dur = 1.5 + this.n * this.gap + (sub ? 1.2 : 0.5); this.min = 0.9 + this.n * this.gap; this.cut = 0; }
    draw(ctx, t) {
      ctx.fillStyle = this.o.white ? '#fdfbf5' : INK; ctx.fillRect(-400, -400, 2080, 1520); const n = this.n, cols = n > 5 ? 2 : 1, rows = Math.ceil(n / cols), s = n === 1 ? 150 : n < 4 ? 96 : 64, H = s * 1.32;
      this.ids.forEach((id, i) => {
        const d = S.def(id), nm = d ? d.name : id, a = U.clamp((t - i * 0.08) * 5, 0, 1); if (a <= 0) return; const X = cols === 1 ? 640 : i % 2 ? 940 : 340, Y = 380 + s * 0.3 - ((rows - 1) * H) / 2 + Math.floor(i / cols) * H - (this.sub ? 40 : 0), w = Dd.width(nm, s), at = 0.75 + i * this.gap, k = U.ease.out(U.clamp((t - at) / 0.13, 0, 1));
        const stop = this.o.stop; if (k > 0 && this.cut <= i) { this.cut = i + 1; if (this.gap > 0 || !i) { Au().play('slash', this.gap > 0 ? 0.9 : 1.3, (this.gap > 0 ? 0.8 : 0.6) + (i % 3) * 0.08); Au().play('taiko', n > 3 && this.gap > 0 ? 0.4 : 0.8); } if (stop) Au().play('clang', 0.9, 0.7); } ctx.globalAlpha = a * (k > 0 && !stop ? 0.55 : 1); const j = k > 0 && !stop ? Math.max(0, 1 - (t - at) * 6) * 9 : 0; Dd.title(ctx, nm, X + U.rand(-j, j), Y, s, { color: d ? d.colors.main : '#fff', outer: false }); ctx.globalAlpha = 1; if (k > 0 && !stop) Dd.rule(ctx, X - w / 2 - 34, Y - s * 0.33, X - w / 2 - 34 + (w + 68) * k, Y - s * 0.4, Math.max(6, s * 0.085), RED);
        // (it gets as far as the first letter of him)
        if (k > 0 && stop) { const u = Math.max(0, t - at - 0.13), X1 = X - w / 2 - 16, f = Math.max(0, u - 0.5); Dd.rule(ctx, -60, Y - s * 0.3, -60 + (X1 + 60) * k, Y - s * 0.36 + f * f * 1500, Math.max(6, s * 0.085), RED); if (u > 0) for (let q = 0; q < 7; q++) { const v = 1.9 + q * 0.38, d = u * 340 * (0.6 + (q % 3) * 0.3); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(X1 + Math.cos(v) * d, Y - s * 0.36 - Math.sin(v) * d + u * u * 900, 5 - (q % 3), 0, TAU); ctx.fill(); } }
      });
      if (this.sub) { const a = U.clamp((t - 0.9 - n * this.gap) * 2, 0, 1); ctx.globalAlpha = a; Art.text(ctx, this.sub, 640, 640, { size: 27, font: S.FONTS.NEAT, color: this.o.white ? '#4c4660' : '#d9d2c4' }); ctx.globalAlpha = 1; } if (t > this.dur - 0.25) { ctx.globalAlpha = (t - this.dur + 0.25) * 4; ctx.fillStyle = INK; ctx.fillRect(-400, -400, 2080, 1520); ctx.globalAlpha = 1; }
    }
  }
  S.Struck = Struck;
  /** the chapter's own page in the book */
  class Card {
    constructor(ch) { this.ch = ch; this.dur = 3.4; this.min = 0.8; this.who = (ch.who || []).map((id) => { const d = S.def(id), p = d ? new SL.Puppet(d, 1.55) : null; if (p) { p.snap(G[S.STANCE[id]] || G.stand); p.resetRoot = true; } return p; }).filter(Boolean); }
    draw(ctx, t) {
      const c = this.ch, a = U.clamp(t * 4, 0, 1), nine = c.nine; ctx.fillStyle = nine ? '#0a0a0e' : '#f8f3e6'; ctx.fillRect(-400, -400, 2080, 1520); const ink = nine ? '#d6ffff' : INK;
      ctx.strokeStyle = nine ? 'rgba(41,211,211,0.16)' : 'rgba(90,130,190,0.2)'; ctx.lineWidth = 2; ctx.beginPath(); for (let y = 70; y < 720; y += 44) { ctx.moveTo(-400, y); ctx.lineTo(1680, y); } ctx.stroke(); ctx.strokeStyle = 'rgba(211,16,28,0.55)'; ctx.beginPath(); ctx.moveTo(150, -400); ctx.lineTo(150, 1120); ctx.stroke();
      ctx.save(); ctx.globalAlpha = a; const kk = U.ease.out(U.clamp(t / 0.5, 0, 1)); ctx.font = '900 430px ' + UI.JP; ctx.textAlign = 'center'; ctx.fillStyle = c.col; ctx.globalAlpha = a * (nine ? 0.5 : 0.92); ctx.fillText(c.kanji, 940, 520 + (1 - kk) * 40); ctx.globalAlpha = a;
      Art.text(ctx, 'CHAPTER ' + c.n, 206, 142, { size: 34, font: nine ? S.FONTS.TERM : S.FONTS.NEAT, align: 'left', color: nine ? '#29d3d3' : '#6a6078' }); const words = c.name.split('|'), s = Math.min(104, (words.length > 1 ? 104 : 96) * Math.min(1, 640 / Math.max(...words.map((w) => Dd.width(w, 104))))); words.forEach((w, i) => { const x0 = U.clamp((t - 0.25 - i * 0.2) / 0.25, 0, 1); if (x0 <= 0) return; ctx.globalAlpha = a * x0; Dd.title(ctx, w, 204 - (1 - U.ease.out(x0)) * 60, 256 + i * 106, s, { color: ink, align: 'left', outer: false }); }); ctx.globalAlpha = a;
      let x = 256; for (const p of this.who) { p.place(x, 652, 1, true); p.update(1 / 60); p.draw(ctx, { alpha: a }); x += 104; } ctx.restore(); if (t > this.dur - 0.35) { ctx.globalAlpha = (t - this.dur + 0.35) / 0.35; ctx.fillStyle = INK; ctx.fillRect(-400, -400, 2080, 1520); ctx.globalAlpha = 1; }
    }
  }
  S.Card = Card; void lines;
})();
