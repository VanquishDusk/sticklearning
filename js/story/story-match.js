/* Stick Legends — STORY MODE, part 3: a fight with sides.

   One player, any number of friends (side 0) and foes (side 1), on a stage that can be longer than the screen and have holes in it.
   m.opp() hands an ability whichever foe you're facing, and a blow lands on everybody it touches on the other side.
   While phase is 'scene' nobody's fighting: story-run.js is telling the story, and the same bodies act in it. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, UI = SL.UI, Art = SL.Art, S = SL.Story, INK = SL.INK, TAU = Math.PI * 2;
  const Au = () => SL.Audio, F = SL.Fighter.prototype, GRAV = 2700;

  // the fight engine looks its stage up by name: the story's stages all go by this one, and take its place straight after
  SL.Arenas.add({ id: 'story', name: 'THE PAGE', sub: '', noShow: true, boss: true, width: 2400, platforms: [], theme: { top: '#ffffff', bottom: '#ffffff' }, init: () => ({}), drawBg() {}, drawStage() {}, drawFront() {} });

  /** your health, and what they do to you, by difficulty */
  const LIFE = { easy: 1.75, normal: 1.3, hard: 1 }, HURT = { easy: 0.55, normal: 0.85, hard: 1.2 };
  const HELD = { ult: 1, ultVictim: 1, strung: 1, frozen: 1 };

  /** falling, landing, platforms: as in any fight, except that a floor can have holes in it and a stretch of it can be fenced off */
  function phys(dt) {
    const m = this.m, A = m.arena, was = m.pitAt(this.x);
    if (this.hovering()) {
      this.vy = U.damp(this.vy, U.clamp((this.hoverY - this.y) * 3.4, -560, 560), this.state === 'hurt' ? 3 : 4.5, dt);
      if (Math.abs(this.y - this.hoverY) < 50) { this.jumps = this.maxJumps; this.airDashes = (this.def.dash && this.def.dash.air) || 1; }
    } else if (!this.onGround) {
      this.vy += GRAV * this.grav * (this.floatT > 0 ? 0.2 : 1) * (this.crushT > 0 ? 2 : 1) * dt; if (this.vy > 1700) this.vy = 1700; if (this.floatT > 0 && this.vy > 260) this.vy = 260;
    }
    const oy = this.y; this.x += this.vx * dt; this.y += this.vy * dt; const over = m.pitAt(this.x); let landed = false;
    if (this.vy >= 0 && !this.onGround) {
      if (this.y >= 0 && oy <= 14 && !over) { this.y = 0; landed = true; this.plat = null; } else if (this.dropT <= 0) {
        for (const p of A.platforms) if (!p.gone && oy <= p.y + 2 + Math.max(0, p.dy || 0) && this.y >= p.y && this.x > p.x - 12 && this.x < p.x + p.w + 12) { this.y = p.y; landed = true; this.plat = p; break; }
      }
    }
    if (landed) { const v = this.vy; this.onGround = true; this.vy = 0; this.onLand(v); } else if (this.onGround) {
      if (this.plat && Math.abs(this.y - this.plat.y) > 6 + Math.abs(this.plat.dy || 0)) this.plat = null;
      if (this.plat && (this.plat.gone || this.x < this.plat.x - 12 || this.x > this.plat.x + this.plat.w + 12)) { this.onGround = false; this.plat = null; if (this.isFree()) this.setState('air'); }
      if (this.plat) this.y = this.plat.y; else if (this.onGround) { if (over && !HELD[this.state]) { this.onGround = false; if (this.isFree()) this.setState('air'); } else this.y = 0; }
    }
    // down the hole: its sides are walls, and there's no bottom
    if (this.y > 14) { const p = (this.pit = this.pit || over || was); if (p) this.x = U.clamp(this.x, p.x0 + 16, p.x1 - 16); if (this.y > 300) { m.fell(this); return; } } else this.pit = null;
    if (this.onGround && !this.plat && !m.pitAt(this.x, 120)) this.safeX = this.x;
    const z = m.lim && !this.roam ? m.lim : null, L = (z ? z.x0 : 0) + 26, R = (z ? z.x1 : A.width) - 26;
    if (this.x < L || this.x > R) {
      const side = this.x < L ? -1 : 1; this.x = side < 0 ? L : R;
      if ((this.state === 'launched' || this.state === 'ko') && Math.abs(this.vx) > 650 && !this.wallHit) { this.wallHit = true; this.vx = -this.vx * 0.4; this.vy = Math.min(this.vy, -350); if (!z) m.onWallSplat(this, side); } else if (U.sign(this.vx) === side) this.vx = 0;
    }
  }

  /** somebody on their way up out of a puddle: only what's above it */
  function upDraw(ctx) {
    if (!this.rise) { F.draw.call(this, ctx); return; } const k = U.ease.out(Math.min(1, this.rise)), s = this.size || 1;
    ctx.save(); ctx.beginPath(); ctx.rect(this.x - 260, this.y - 700, 520, 700); ctx.clip(); ctx.translate(0, (1 - k) * 124 * s); F.draw.call(this, ctx); ctx.restore();
  }

  class StoryMatch extends SL.Match {
    /** o: { stage, as: who you are, level, run: the script player } */
    constructor(o) {
      const def = S.def(o.as) || SL.Roster[0];
      super({ a: def, b: S.markDef('scrap'), arena: 'story', mode: 'story', flat: true, player: 0, levels: [o.level, o.level], canRetry: false, onEnd: (r) => o.run && o.run.ended(r) });
      this.story = this.crowd = true; this.run = o.run; this.level = o.level || 'normal';
      const A = (this.arena = o.stage); A.platforms = A.platforms || []; A.pits = A.pits || []; this.as = A.init ? A.init(this) : {};
      this.talk.on = false; this.talkT = 0; this.timerRate = 0; this.timer = 99; this.phase = 'scene';
      this.lv = { easy: -1, normal: 0, hard: 1 }[this.level] || 0; this.dmgMul = HURT[this.level] || 1;
      // somebody for m.opp() to hand out when there's nobody left: never seen, never hit
      this.nobody = this.fighters[1]; this.nobody.ctrl = null; this.nobody.inv = 1e9; this.nobody.side = 1;
      const q = this.player; this.fighters = [q]; this.fit(q); this.lead(q); q.setState('idle', true);
      this.target = null; this.ctxT = null; this.inBox = false; this.splash = false; this.aiming = false;
      /** foes swinging at once, and how eager they are */
      this.max = 2; this.pace = [0.8, 1, 1.25][this.lv + 1]; this.turn = new Set(); this.turnT = 0;
      this.kos = 0; this.ultK = 0; this.ultEvery = 14; this.chain = 0; this.calm = 0; this.lim = null; this.hudK = 0; this.ticks = []; this.actors = [];
      this.cam.x = q.x; this.cam.z = 0.95; this.cam.y = -201 / 0.95;
    }

    // ---------------- who's in it ----------------
    /** a body that knows about holes */
    fit(f) { f.physics = phys; f.safeX = f.x; f.pup.who = f; return f; }
    /** you, from now on */
    lead(f) {
      f.side = 0; f.keep = true; f.ctrl = new SL.PlayerController(f); this.player = f; f.maxHp = f.hp = f.hpGhost = Math.round(f.def.stats.hp * LIFE[this.level]);
      // (the engine's own unlocks and hard-mode marks don't come into it)
      return f;
    }
    /** a new fighter on the stage. o: { x, y, f: which way they're facing } */
    body(id, side, o) {
      o = o || {}; const def = typeof id === 'string' ? S.def(id) : id, f = this.fit(new SL.Fighter(def, side, this)); f.side = side;
      f.x = o.x === undefined ? this.player.x + (side ? 300 : -110) : o.x; f.y = o.y || 0; f.onGround = f.y >= 0; f.facing = o.f || (side ? U.sign(this.player.x - f.x) || -1 : this.player.facing); f.setState(f.onGround ? 'idle' : 'air', true);
      f.pup.place(f.x, f.y, f.facing, f.onGround); f.pup.resetRoot = true; f.pup.update(1 / 60); f.safeX = f.x; this.fighters.push(f); return f;
    }
    /** a friend: looks after themselves, gets back up if they go down. o: { hp, dmg } */
    ally(id, o) {
      o = o || {}; const f = this.body(id, 0, o); f.ally = true; f.keep = true; f.maxHp = f.hp = f.hpGhost = Math.round(f.def.stats.hp * (o.hp || 1.4)); f.dmgMult = o.dmg || 0.45; f.noBreak = true;
      const ai = new SL.AIController(f, 'normal'), up = ai.update, m = this;
      ai.update = function (dt) {
        const e = m.foeOf(f), q = m.player, I = f.in;
        if (e && Math.abs(e.x - q.x) < 760) { up.call(this, dt); if (f.ultUsed === false && !o.ult) I.ult = false; return; }
        const gap = q.x - U.sign(q.facing) * 104 - f.x; I.mx = Math.abs(gap) > 40 ? U.sign(gap) * U.clamp(Math.abs(gap) / 150, 0.35, 1) : 0; I.down = false; I.ab = -1;
        const nose = f.x + U.sign(I.mx) * 70; if (I.mx && f.onGround && m.pitAt(nose)) I.jump = true; if (!f.onGround && f.vy > 120 && m.pitAt(f.x) && f.jumps > 0) I.jump = true;
      };
      f.ctrl = ai; f.canUlt = function () { return !!o.ult && !this.ultUsed && this.hp > 0 && this.hp / this.maxHp < 0.6 && m.phase === 'fight' && m.foes().length > 0; };
      return f;
    }
    /** somebody from the roster, against you. o: { hp: a share of their usual health, dmg, level, size } */
    rival(id, o) {
      o = o || {}; const f = this.body(id, 1, o), usual = f.def.stats.hp; f.rival = true; f.keep = true; f.maxHp = f.hp = f.hpGhost = Math.round(usual * (o.hp || 1.5)); f.rivalK = o.dmg || [0.5, 0.68, 0.9][this.lv + 1]; f.dmgMult = 1;
      if (o.size) { f.size = o.size; f.pup.scale = o.size; }
      f.ctrl = this.brain(f, o.level || this.level); if (f.def.workshop && f.def.workshop.instant) f.def.workshop.instant(f, this);
      f.canUlt = function () { return !this.ultUsed && this.hp > 0 && this.hp / this.maxHp <= SL.ULT_HP && this.m.phase === 'fight' && !this.m.noUlt; };
      if (o.enter) this.enter(f, o.enter); return f;
    }
    /** the usual brain, except that with company around it waits its turn */
    brain(f, level) {
      const m = this, ai = new SL.AIController(f, level), up = ai.update;
      ai.update = function (dt) {
        up.call(this, dt); const q = m.preyOf(f), I = f.in, R = m.fighters.filter((e) => e.rival && e.hp > 0), busy = q.isHit() && m.hitter && m.hitter !== f && m.hitter.hp > 0;
        if (I.mx && f.onGround && m.pitAt(f.x + U.sign(I.mx) * 60)) { if (Math.abs(q.x - f.x) > 200 && m.pitAt(q.x) !== m.pitAt(f.x + U.sign(I.mx) * 60)) I.jump = true; else I.mx = 0; }
        if (!busy && (R.length < 2 || m.hot === f)) return;
        if (busy || Math.random() < 0.8) { I.attack = I.ult = false; I.ab = -1; } if (busy) { I.dash = false; I.mx = Math.abs(q.x - f.x) < 260 ? (q.x > f.x ? -0.7 : 0.7) : 0; }
      };
      return ai;
    }
    /** one of the marks (story-mobs.js). o: { x, y, elite, hp, how: 'ink' | 'drop' | 'edge' | 'here' } */
    foe(kind, o) {
      o = o || {}; const def = S.markDef(kind), k = def.mark, f = this.body(def, 1, o), big = (k.size || 1) * (o.elite ? 1.24 : 1) * (o.small || 1);
      f.grunt = kind; f.elite = !!o.elite; f.kindOf = k; f.noBreak = true; f.maxHp = f.hp = f.hpGhost = Math.round(k.hp * [0.8, 1, 1.2][this.lv + 1] * (o.elite ? 2.6 : 1) * (o.hp || 1)); f.dmgMult = 1;
      if (big !== 1) { f.size = big; f.pup.scale = big; } if (k.shield) f.shield = k.shield + (o.elite ? 3 : 0);
      f.ctrl = new S.MarkAI(f, k); this.enter(f, o.how || 'ink', o); return f;
    }
    /** a monster (boss-*.js): cls runs in place of a fighter's update, draw and getting hit. o: { x, hp } */
    monster(def, cls, o) {
      o = o || {}; def = typeof def === 'string' ? S.def(def) : def; const f = this.body(def, 1, o); f.keep = f.isBoss = true; f.maxHp = f.hp = f.hpGhost = Math.round((o.hp || def.stats.hp) * [0.75, 1, 1.18][this.lv + 1]);
      if (def.tall) { f.size = def.tall; f.pup.scale = def.tall; } this.boss = f; f.B = new cls(f, this, o); this.target = f; return f;
    }
    /** how somebody turns up */
    enter(f, how, o) {
      const q = this.player, z = this.lim || { x0: 0, x1: this.arena.width };
      if (!o || o.x === undefined) { const s = Math.random() < 0.5 ? -1 : 1; let x = q.x + s * U.rand(260, 520); if (x < z.x0 + 60 || x > z.x1 - 60) x = q.x - s * U.rand(260, 520); f.x = U.clamp(x, z.x0 + 50, z.x1 - 50); }
      for (let i = 0; i < 9 && this.pitAt(f.x, 40); i++) f.x += 60;
      f.facing = U.sign(q.x - f.x) || -1; f.inv = 0.6;
      if (how === 'drop') { f.y = -U.rand(720, 940); f.vy = 700; f.onGround = false; f.setState('air', true); } else if (how === 'ink') { f.rise = 0.0001; f.inv = 0.75; f.draw = upDraw; if (S.fx) S.fx.puddle(this, f.x, f.y, 0.9, f.elite ? 70 : 48); }
      f.pup.place(f.x, f.y, f.facing, f.onGround); f.pup.resetRoot = true; f.pup.update(1 / 60);
    }
    /** who's still standing on the other side */
    foes() { return this.fighters.filter((f) => f.side === 1 && f.hp > 0 && f.state !== 'ko' && !f.gone); }
    pals() { return this.fighters.filter((f) => f.side === 0 && f.hp > 0 && f.state !== 'ko'); }
    foeOf(f) { let b = null, bs = 1e9; for (const e of this.foes()) { const s = Math.abs(e.x - f.x) + (e === this.target ? 90 : 0) + (e.inv > 0.2 ? 200 : 0); if (s < bs) { bs = s; b = e; } } return b; }
    /** who a foe has picked: mostly you */
    preyOf(f) {
      const L = this.pals(); if (L.length < 2) return this.player; const p = f.prey;
      if (!p || p.hp <= 0 || p.state === 'ko' || this.t > (f.preyT || 0)) { f.preyT = this.t + U.rand(3, 6); f.prey = Math.random() < 0.7 ? this.player : U.pick(L); } return f.prey;
    }
    opp(f) {
      if (!this.story) return super.opp(f);
      if (f === this.player) return this.ctxT || this.target || this.nobody;
      if (f.side === 0) return this.foeOf(f) || this.nobody; return this.preyOf(f);
    }

    // ---------------- the ground ----------------
    /** the hole at x, if there is one (pad: or this near to one) */
    pitAt(x, pad) { const P = this.arena.pits; if (P) for (const p of P) if (!p.shut && x > p.x0 + 8 - (pad || 0) && x < p.x1 - 8 + (pad || 0)) return p; return null; }
    /** somebody's gone down one */
    fell(f) {
      f.pit = null; Au().play('splash', 0.7);
      if (f.side === 1 && !f.rival && !f.isBoss) { f.hp = 0; f.kv = { hide: true }; f.setState('ko', true); f.koGround = true; f.byYou = this.t; f.y = 0; f.x = U.clamp(f.x, 30, this.arena.width - 30); f.fellIn = true; return; }
      const d = Math.round(f.maxHp * (f === this.player ? [0.06, 0.09, 0.12][this.lv + 1] : 0.08)); f.hp = Math.max(1, f.hp - d); f.interrupt(); f.x = f.safeX; f.y = -240; f.vx = 0; f.vy = 100; f.onGround = false; f.setState('air', true); f.inv = 1.4; f.jumps = f.maxJumps;
      if (f === this.player) { this.cam.shake(8); this.flash('28,27,31', 0.7); } if (S.fx) S.fx.splat(f.x, -200, 14); f.pup.place(f.x, f.y, f.facing, false); f.pup.resetRoot = true;
    }

    // ---------------- taking turns ----------------
    take(f) { if (this.turn.has(f)) return true; if (this.turnT > 0 || this.turn.size >= this.max) return false; if (f.kindOf && f.kindOf.shoots) for (const e of this.turn) if (e.grunt === f.grunt) return false; this.turn.add(f); this.turnT = 0.35 / this.pace; return true; }
    drop(f) { this.turn.delete(f); }

    // ---------------- who you're fighting ----------------
    /** the foe an attack goes for: whoever is nearest the way you're pressing (or facing) */
    aim() {
      const q = this.player, mx = q.in.mx, w = mx ? U.sign(mx) : q.facing; let best = null, bs = 1e9;
      for (const e of this.foes()) {
        const c = e.isBoss ? e.center() : e, dx = c.x - q.x, d = Math.abs(dx); let s = d + Math.abs((e.isBoss ? c.y + 58 : e.y) - q.y) * 0.5;
        if (d > 40 && U.sign(dx) !== w) s += mx ? 420 : 130; if (e.state === 'down' || e.state === 'getup' || e.inv > 0.15) s += 170; if (!q.onGround && !e.onGround) s -= 90; if (e === this.target) s -= 26;
        if (s < bs) { bs = s; best = e; }
      }
      if (best) this.target = best; return best;
    }
    pick() {
      const q = this.player, T = this.target, gone = !T || T.hp <= 0 || T.state === 'ko' || T.gone || this.fighters.indexOf(T) < 0;
      if (gone ? q.state !== 'ability' && q.state !== 'ult' : q.isFree()) { if (!this.aim() && gone) this.target = null; }
      if (!this.hot || this.hot.hp <= 0 || this.fightT > this.hotT) { const R = this.fighters.filter((e) => e.rival && e.side === 1 && e.hp > 0); this.hot = R.length ? R[(R.indexOf(this.hot) + 1) % R.length] : null; this.hotT = this.fightT + U.rand(2.4, 4.2); }
      const n = this.nobody; n.x = q.x + q.facing * 520; n.y = 0; n.vx = n.vy = 0; n.hp = n.maxHp; n.inv = 1e9; n.state = 'idle'; n.facing = -q.facing; n.buf = null;
    }
    nearest(x, y, not) { let b = null, bs = 1e9; for (const e of this.foes()) { if (not && not.has(e)) continue; const c = e.center(), s = Math.hypot(c.x - x, (c.y - y) * 0.8); if (s < bs) { bs = s; b = e; } } return b; }

    // ---------------- things in the air: each keeps to the foe it was meant for, and shots hit whoever they meet ----------------
    addEnt(e) { if (this.story && (e.owner || e.f) === this.player) e.ovT = this.ctxT || this.target; return super.addEnt(e); }
    foeFor(e, dt) {
      if ((e.kind === 'proj' || e.kind === 'hazard') && typeof e.x === 'number') { const n = this.nearest(e.x + (e.vx || 0) * (dt || 0), (e.y || 0) + (e.vy || 0) * (dt || 0), e.kind === 'proj' ? e.hit : null); if (e.target && e.target.hp <= 0 && n) e.target = n; return n; }
      const T = e.ovT; if (T && T.hp > 0 && this.fighters.indexOf(T) >= 0) return T; return (e.ovT = typeof e.x === 'number' ? this.nearest(e.x, e.y || 0) : this.target);
    }
    updateEnts(dt) {
      const q = this.player;
      for (let i = this.ents.length - 1; i >= 0; i--) {
        const e = this.ents[i], own = e.owner || e.f; if (this.timeStop && !e.dead && own && own !== this.timeStop.f) continue;
        if (!e.dead) { const mine = own === q; this.ctxT = mine ? this.foeFor(e, dt) : null; this.inBox = mine && e.kind === 'proj'; const K = SL.Skins.fxOn(own); try { e.update(dt, this); } finally { SL.Skins.fxOff(K); this.ctxT = null; this.inBox = false; } }
        if (e.dead) this.ents.splice(i, 1);
      }
    }
    /** (a stage of ours does its own: everybody who's stood on it, not only whoever's fighting) */
    drawReflections(ctx) { const A = this.arena; if (typeof A.reflect === 'function') A.reflect(ctx, this.cam, this.as, this); else super.drawReflections(ctx); }
    drawEnts(ctx, layer) {
      const list = [];
      for (const e of this.ents) { if ((e.layer || 'front') !== layer || e.dead) continue; list.push({ flt: e.raw ? null : SL.Skins.filterOf(e.owner || e.f), draw: (c) => { this.ctxT = (e.owner || e.f) === this.player && e.ovT ? e.ovT : null; e.draw(c, this); this.ctxT = null; } }); }
      SL.Skins.layers(ctx, list);
      for (const a of this.actors) if ((a.layer || 'front') === layer && !a.fighter) { this.cam.world(ctx); a.draw(ctx); }
    }

    // ---------------- blows ----------------
    updateHitboxes(dt) {
      const H = this.hitboxes, q = this.player, TS = this.timeStop;
      for (let i = H.length - 1; i >= 0; i--) { const h = H[i]; if (TS && h.owner !== TS.f) continue; h.t += dt; if (h.dead || h.t > h.life || (h.owner !== q && h.owner.hp <= 0)) { H.splice(i, 1); continue; } this.posHB(h); }
      // blades meeting blades: only with somebody from the roster
      for (let i = 0; i < H.length; i++) {
        const a = H[i]; if (!a.clash || a.dead || a.t > (a.owner.def.weapon ? 0.1 : 0.06)) continue;
        for (let j = i + 1; j < H.length; j++) { const b = H[j]; if (!b.clash || b.dead || b.t > (b.owner.def.weapon ? 0.1 : 0.06) || a.owner.side === b.owner.side) continue; if (Math.abs(a.x - b.x) < a.hw + b.hw && Math.abs(a.y - b.y) < a.hh + b.hh && !a.owner.isHit() && !b.owner.isHit()) this.meleeClash(a, b); }
      }
      const foes = this.foes(), pals = this.pals(); if (foes.length > 1) foes.sort((a, b) => (a === this.target ? -1 : b === this.target ? 1 : Math.abs(a.x - q.x) - Math.abs(b.x - q.x)));
      for (const h of H) { if (h.dead || (TS && h.owner !== TS.f)) continue; for (const e of h.owner.side === 0 ? foes : pals) if (!h.dead && e !== h.owner) this.touch(h, e); }
    }
    /** one hitbox against one body */
    touch(h, tg) {
      const last = h.hit.get(tg); if (last !== undefined && !(h.multi && this.t - last >= h.multi)) return;
      const over = (b) => b && Math.abs(h.x - b.x) < h.hw + b.hw && Math.abs(h.y - b.y) < h.hh + b.hh; let hb = null, alt = null;
      if (tg.hurtList) { for (const r of tg.hurtList()) if (over(r)) { hb = alt = r; break; } } else { hb = tg.hurtbox(); if (!over(hb)) { alt = tg.altHurt(); hb = over(alt) ? alt : null; } }
      if (!hb) return; const mine = h.owner === this.player;
      const px = (Math.max(h.x - h.hw, hb.x - hb.hw) + Math.min(h.x + h.hw, hb.x + hb.hw)) / 2, py = (Math.max(h.y - h.hh, hb.y - hb.hh) + Math.min(h.y + h.hh, hb.y + hb.hh)) / 2; tg.hitAlt = alt; if (mine) { this.ctxT = tg; this.inBox = true; }
      try {
        const res = tg.takeHit(h, h.owner, px, py); h.hit.set(tg, this.t); if (!res) return;
        // whatever the blow does next, it does to the first one it caught
        if (h.onHit && (!mine || !h.ovT || h.ovT === tg)) { h.ovT = tg; if (mine && this.target !== tg && tg.hp > 0) this.target = tg; h.onHit(tg, res, h, this); }
        if (h.once) h.dead = true; if (h.shared) h.shared.add(tg);
      } finally { tg.hitAlt = null; if (mine) { this.ctxT = null; this.inBox = false; } }
    }
    /** a blow of yours reaches one of them: each has a string of their own, and the count on the screen runs over all of them */
    strike(orig, tg, h, px, py) {
      const q = this.player; if (tg === this.nobody) return null; const chain = q.combo, string = tg.isHit() && tg.state !== 'blockstun' ? tg.cc || 0 : 0; q.combo = tg.grunt ? Math.min(string, 5) : string; this.chain = chain;
      const r = orig.call(tg, h, q, px, py), landed = r && r !== 'block';
      if (landed && !h.chip) { tg.cc = q.combo || 1; q.combo = chain + (h.noCombo ? 0 : 1); q.comboShow = 1.8; } else q.combo = chain;
      if (q.combo > q.maxCombo) q.maxCombo = q.combo; if (!landed) return r;
      tg.byYou = this.t; if (tg.kindOf && tg.kindOf.heavy && tg.state === 'launched') { tg.vy *= 0.78; tg.vx *= 0.6; }
      // an ability that reaches straight for one of them still clips whoever is stood right beside
      if (!this.inBox && !this.splash && !h.blast && this.phase === 'fight') {
        this.splash = true; const c = tg.center(), s = Object.assign({}, h, { onHit: null, force: false, attach: null, dmg: Math.max(1, Math.round((h.dmg || 0) * 0.6)) });
        for (const e of this.foes()) if (e !== tg && !e.isBoss && Math.abs(e.x - c.x) < 100 && Math.abs(e.center().y - c.y) < 100) e.takeHit(s, q, e.x, e.y - 56); this.splash = false;
      }
      return r;
    }
    startLock(a, b, mx, my) {
      for (const f of [a, b]) { f.interrupt(); f.vx = U.sign(f.x - mx) * 420 || 420; f.setState('hurt', true); f.stun = 0.2; }
      FX.hitSpark(mx, my, 1, '255,240,200', 2); FX.sparks(mx, my, 24, '255,255,255', undefined, 0, 1000); this.hitstop = 0.1; this.cam.shake(8); Au().play('clash');
    }
    endTimeStop() { this.inBox = true; try { super.endTimeStop(); } finally { this.inBox = false; } }

    // ---------------- a frame of it ----------------
    update(dt) {
      const was = this.paused, froze = this.hitstop > 0; super.update(dt);
      if (this.paused) { if (!was && this.run) this.pauseMenu = this.run.pauseItems(this); return; }
      this.hudK = U.damp(this.hudK, this.phase === 'fight' || this.phase === 'ult' ? 1 : 0, 9, dt);
      if (this.phase === 'scene' && !froze) this.updateScene(this.slowT > 0 ? dt * this.timeScale : dt);
      if (!froze && this.arena.tick) this.arena.tick(this, dt);
    }
    /** nobody's fighting: whoever isn't acting stands about */
    updateScene(dt) { for (const f of this.fighters.slice()) { if (f.act) continue; if (f.isBoss) { f.B.rest(dt); continue; } f.update(dt); } this.updateEnts(dt); this.fallen(dt); }
    /** over to the story: whatever anybody was doing, they stop */
    hold() {
      if (this.phase === 'scene') return; this.phase = 'scene'; this.hitboxes.length = 0; this.turn.clear(); this.lock = null; this.cut = null; this.cine = null; this.focus = null; this.slowT = 0; this.timeScale = 1; this.callouts.length = 0;
      if (this.timeStop) { this.timeStop = null; for (const f of this.fighters) f.tsQ = []; } this.gradeT.dark = this.gradeT.sat = this.gradeT.tintA = 0;
      for (const e of this.ents) if (e.kind === 'proj' || e.kind === 'hazard') e.dead = true;
      for (const f of this.fighters) { f.buf = null; f.ghosting = 0; f.in.mx = 0; f.burn = f.chill = f.shock = f.bleedT = f.cuts = f.res = f.floatT = f.crushT = f.mire = f.blind = 0; if (f.isBoss || f.state === 'ko' || f.hp <= 0) continue; f.interrupt(); if (!f.isFree()) f.toFree(); f.vx *= 0.2; f.kv = null; }
    }
    /** over to you */
    play() {
      if (this.phase === 'fight') return; this.phase = 'fight'; this.focus = null; this.fightT = this.fightT || 0;
      for (const a of this.actors.slice()) if (a.fighter) a.release();
      for (const f of this.fighters) { f.buf = null; if (f.isBoss || f.state === 'ko') continue; if (f.state !== 'air') f.setState(f.onGround ? 'idle' : 'air', true); }
    }
    updateFight(dt) {
      this.fightT = (this.fightT || 0) + dt; this.turnT -= dt; const q = this.player, TS = this.timeStop; if (this.struck) for (const i in this.struck) q.cds[i] = Math.max(q.cds[i], 9); if (TS) { TS.t += dt; if (TS.t >= TS.dur) this.endTimeStop(); } this.pick();
      // you're let off for a moment each time you come out of a beating
      const down = q.isHit(); if (this.wasDown && !down) q.inv = Math.max(q.inv, 0.35); this.wasDown = down;
      for (const f of this.fighters.slice()) { if (this.timeStop && f !== this.timeStop.f) continue; if (f.rise) { this.rising(f, dt); continue; } f.update(dt); if (this.phase !== 'fight') return; }
      this.separate(); this.updateEnts(dt); this.updateHitboxes(dt); this.bowl(); this.fallen(dt); if (q.comboShow <= 0) q.combo = 0;
      for (const f of this.turn) if (f.hp <= 0 || this.fighters.indexOf(f) < 0 || (f.state !== 'attack' && !(f.ctrl && f.ctrl.goT > 0))) this.turn.delete(f);
      this.calm = this.foes().length ? 0 : this.calm + dt; for (const fn of this.ticks.slice()) if (fn(this, dt)) this.ticks.splice(this.ticks.indexOf(fn), 1);
      if (q.state === 'ko' || q.hp <= 0) this.startKO(q);
    }
    /** out of a puddle of ink */
    rising(f, dt) { f.rise += dt / 0.55; f.inv = 0.2; f.facing = U.sign(this.player.x - f.x) || f.facing; f.pup.set((f.def.poses && f.def.poses.idle) || SL.POSES.idle, 12); f.pup.place(f.x, f.y, f.facing, true); f.pup.update(dt); if (f.rise >= 1) { f.rise = 0; f.inv = 0.15; } }
    separate() {
      const q = this.player, z = this.lim || { x0: 0, x1: this.arena.width }, L = this.foes().filter((e) => !e.isBoss);
      for (let i = 0; i < L.length; i++) {
        const a = L[i]; if (a.passThrough || a.rise || a.state === 'launched' || a.state === 'strung' || a.state === 'dash') continue; const ra = 34 * (a.size || 1);
        if (!q.passThrough && q.state !== 'dash' && q.state !== 'ability') { const dx = a.x - q.x; if (Math.abs(dx) < ra && Math.abs(a.y - q.y) < 90) { const s = dx === 0 ? 1 : U.sign(dx), push = ra - Math.abs(dx); a.x += s * push * 0.7; q.x -= s * push * 0.3; } }
        for (let j = i + 1; j < L.length; j++) { const b = L[j], dx = b.x - a.x, r = 27 * ((a.size || 1) + (b.size || 1)); if (b.passThrough || b.state === 'launched' || b.state === 'strung' || Math.abs(dx) >= r || Math.abs(b.y - a.y) > 60) continue; const s = dx === 0 ? (i % 2 ? 1 : -1) : U.sign(dx), push = (r - Math.abs(dx)) * 0.16; a.x -= s * push; b.x += s * push; }
        a.x = U.clamp(a.x, z.x0 + 26, z.x1 - 26);
      }
      q.x = U.clamp(q.x, z.x0 + 26, z.x1 - 26);
    }
    /** a body sent flying takes the ones behind it along */
    bowl() {
      const q = this.player;
      for (const a of this.fighters) {
        if (a.side === 0 || a.isBoss) continue; if (a.state !== 'launched' && a.state !== 'ko') { a.bowled = null; continue; } const v = Math.abs(a.vx); if (v < 380 || !(this.t - a.byYou < 1.6)) continue;
        for (const b of this.fighters) {
          if (b === a || b.side === 0 || b.isBoss || b.hp <= 0 || b.isHit() || b.inv > 0 || (a.bowled && a.bowled.has(b)) || Math.abs(b.x - a.x) > 26 * ((a.size || 1) + (b.size || 1)) || Math.abs(b.y - a.y) > 86) continue;
          (a.bowled = a.bowled || new Set()).add(b); b.takeHit({ dmg: Math.round(10 + v * 0.014 * (a.size || 1)), kb: [v * 0.8, Math.min(-280, a.vy * 0.6)], launch: true, stun: 0.45, spin: 7, kbDir: U.sign(a.vx), x: a.x, unblockable: true, blast: true, ov: 'bowl', element: q.def.element }, q, b.x, b.y - 60); a.vx *= 0.75;
        }
      }
    }
    /** the ones who've been knocked out: down they go, and off they go (the ones who matter stay where they fall) */
    fallen(dt) {
      const q = this.player;
      for (const e of this.fighters.slice()) {
        if (e === q || e.isBoss) continue;
        if (e.hp <= 0 && e.state !== 'ko') { e.interrupt(); e.koLaunch((U.sign(e.x - q.x) || 1) * 500, -520); }
        e.tied = e.state === 'strung' ? (e.tied || 0) + dt : 0; if (e.tied > 5) { e.grav = 1; e.toFree(); }
        if (e.state !== 'ko') continue;
        if (e.ally) { e.downT = (e.downT || 0) + dt; if (e.downT > 5 && this.phase === 'fight') { e.downT = 0; e.hp = e.hpGhost = Math.round(e.maxHp * 0.6); e.setState('getup', true); e.inv = 1; FX.text(e.x, e.y - 130, 'BACK UP!', e.def.colors.main, 24); } continue; }
        if (!e.fell) {
          e.fell = true; e.fellT = 0; this.kos++; this.drop(e); if (this.phase === 'fight') this.fuel(e.rival ? 6 : e.elite ? 3 : 1);
          if (e.rival) { this.flash('255,255,255', 0.6); this.impact(e.x, e.y - 60, 0.1); this.cam.shake(18); this.slow(0.25, 0.7); Au().play('ko'); } else if (S.unmark) S.unmark(this, e); if (this.onFell) this.onFell(e);
        }
        e.fellT += dt; if (e.keep) continue; const T = 0.42;
        if (e.fellT > T) { this.fighters.splice(this.fighters.indexOf(e), 1); for (const h of this.hitboxes) if (h.owner === e) h.dead = true; if (this.target === e) this.target = null; }
      }
    }
    /** what brings a spent ultimate back: n is about one mark's worth */
    fuel(n) {
      const q = this.player; if (!q.ultUsed) return; this.ultK += n; if (this.ultK < this.ultEvery) return;
      q.ultUsed = false; this.ultK = 0; Au().play('ching', 1); FX.text(q.x, q.y - 160, 'ULTIMATE BACK', q.def.colors.main, 26);
    }
    /** he's crossed one of your moves off: it's gone for the rest of this fight */
    strikeOut(i) { this.struck = this.struck || {}; if (this.struck[i] !== undefined) return; this.struck[i] = this.t; const q = this.player; if (q.state === 'ability' && q.abI === i) q.interrupt(); Au().play('slash', 1, 0.8); Au().play('taiko', 0.7); this.flash('255,255,255', 0.35); }
    drawStruck(ctx) {
      const D = SL.Doodle; if (this.struck && !(SL.Touch && SL.Input.touchMode)) for (const i in this.struck) { const k = U.clamp((this.t - this.struck[i]) / 0.12, 0, 1), x = 22 + i * 49, y = 656; ctx.globalAlpha = 0.8 * k; ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 4, y + 4, 34, 34); ctx.globalAlpha = 1; D.rule(ctx, x - 5, y + 32, x - 5 + 52 * k, y + 32 - 22 * k, 6, S.RED); }
      if (this.struckBar) { const k = U.clamp((this.t - this.struckBar) / 0.2, 0, 1); D.rule(ctx, 96, 52, 96 + 500 * k, 52 - 14 * k, 10, S.RED); }
    }
    heal(f, k) { const h = Math.min(f.maxHp - f.hp, Math.round(f.maxHp * k)); f.hp += h; return h; }

    // ---------------- ultimates: one of them stars in it, everybody pays ----------------
    startUlt(f) { this.ultSum = 0; if (f === this.player) { this.aim(); this.ultK = 0; } super.startUlt(f); }
    ultHit(c, dmg, o) {
      const you = c.f === this.player, h0 = c.o.hp; super.ultHit(c, you ? dmg : c.f.side === 0 ? dmg * 0.5 : dmg * 0.55 * (c.f.rivalK || 0.7), o); if (you) this.ultSum += Math.max(dmg, h0 - c.o.hp);
    }
    updateUlt(dt) { super.updateUlt(dt); const c = this.cine; if (!c) return; for (const e of this.fighters) if (e !== c.f && e !== c.o) e.visual(dt); }
    endUlt() {
      const c = this.cine; super.endUlt(); if (!c || c.f !== this.player || this.phase !== 'fight') return;
      const d = Math.max(70, Math.round(this.ultSum * 0.75)), q = this.player, rgb = q.def.trailRGB || q.def.elementRGB;
      FX.ring(q.x, q.y - 60, { r0: 40, r1: 900, life: 0.55, color: rgb, w: 26 }); FX.ring(q.x, q.y - 60, { r0: 20, r1: 700, life: 0.42, color: '255,255,255', w: 14 }); this.flash('255,255,255', 0.7); this.cam.shake(24); Au().play('boom', 1);
      for (const e of this.foes()) if (e !== c.o) e.takeHit({ dmg: d, kb: [620, -640], launch: true, heavy: true, stun: 0.6, spin: 9, unblockable: true, blast: true, x: q.x, element: q.def.element }, q, e.x, e.y - 60);
    }

    // ---------------- you're down ----------------
    startKO(loser) {
      if (loser !== this.player || this.phase === 'ko' || this.phase === 'scene') return; if (this.run && this.run.saved && this.run.saved(loser)) return;
      if (this.timeStop) { this.timeStop = null; this.gradeT.sat = 0; } if (loser.state !== 'ko') { loser.hp = 0; loser.interrupt(); loser.koLaunch(-loser.facing * 460, -480); }
      this.phase = 'ko'; this.pt = 0; this.loser = loser; this.winner = this.foes()[0] || this.nobody; this.hitboxes.length = 0; this.slow(0.24, 1.1); this.impact(loser.x, loser.y - 60, 0.12); this.flash('255,255,255', 0.7); this.cam.shake(20); this.gradeT.sat = 0.8; this.focus = { x: loser.x, y: loser.y - 80, z: 1.3, k: 4 }; Au().play('ko');
    }
    updateKO(sdt, dt) { this.pt += dt; for (const f of this.fighters) if (!f.rise) f.update(sdt); this.updateEnts(sdt); this.hitboxes.length = 0; if (this.pt > 1.7 && !this.lostIt) { this.lostIt = true; if (this.run) this.run.lost(); } }
    enterResult() {}
    timeUp() {}
    finish(action) { if (action === 'skip') { this.paused = false; if (this.run) this.run.skip(); return; } super.finish(action); }

    // ---------------- the camera ----------------
    updateCamera(dt) {
      const W = this.arena.width, q = this.player; if (this.focus) { const f = this.focus; this.cam.follow(f.x, f.y, f.z, f.k || 6, dt); return; } if (this.phase === 'scene') return;
      const b = this.boss; if (b && b.hp > 0 && b.B && b.B.camera && b.B.camera(dt)) return;
      let lo = q.x, hi = q.x, top = q.y; const near = (e) => { lo = Math.min(lo, e.x); hi = Math.max(hi, e.x); top = Math.min(top, e.y - ((e.size || 1) - 1) * 110); };
      for (const e of this.fighters) if (e !== q && e.side === 1 && e.state !== 'ko' && !e.gone && Math.abs(e.x - q.x) < 620 && e.y > -640) near(e);
      const alone = lo === hi, z = alone ? (this.arena.zoom || 0.92) : U.clamp(Math.min(1280 / (hi - lo + 560), 720 / (330 - top + 150)), 0.6, 1.0), hw = 640 / z, L = this.lim, pad = 60;
      let x = alone ? q.x + q.facing * 110 : q.x * 0.55 + ((lo + hi) / 2) * 0.45; const x0 = L ? Math.max(0, L.x0 - pad) : 0, x1 = L ? Math.min(W, L.x1 + pad) : W;
      x = x1 - x0 < hw * 2 ? U.clamp((x0 + x1) / 2, hw, W - hw) : U.clamp(x, x0 + hw, x1 - hw); this.cam.follow(x, Math.min(-201 / z, top - 150 + 262 / z), z, alone ? 3.2 : 4.5, dt);
    }

    // ---------------- the screen ----------------
    drawIntro() {}
    drawShadows(ctx) {
      const one = (x, y, k0) => { if (this.pitAt(x, -4) && y >= -2) return; let gy = 0, pit = !!this.pitAt(x); for (const p of this.arena.platforms) if (!p.gone && x > p.x - 6 && x < p.x + p.w + 6 && p.y >= y - 2 && (p.y < gy || pit)) { gy = p.y; pit = false; } if (pit) return; const k = U.clamp(1 - (gy - y) / 500, 0.25, 1) * (k0 || 1); ctx.fillStyle = 'rgba(28,27,31,' + 0.17 * k + ')'; ctx.beginPath(); ctx.ellipse(x, gy, 34 * k, 6 * k, 0, 0, TAU); ctx.fill(); };
      for (const f of this.fighters) if (!(f.kv && (f.kv.hide || f.kv.noShadow)) && !f.isBoss && !f.act && !f.rise && f.y < 14) one(f.x, f.y, f.size);
      for (const a of this.actors) if (!a.gone && !a.noShadow && a.alpha > 0.4) one(a.x, a.y, a.scale);
    }
    drawScreenFx(ctx) {
      super.drawScreenFx(ctx); if (this.phase !== 'fight' && this.phase !== 'ult') return; this.cam.screen(ctx);
      for (const e of this.fighters) {
        if (e === this.player || e.isBoss || e.hp <= 0 || e.rise || (e.side === 1 && e.rival) || (e.hp >= e.maxHp && !e.elite && !e.ally)) continue;
        const p = this.cam.toScreen(e.x, e.y - 128 * (e.size || 1)), w = 46 * (e.size || 1); ctx.fillStyle = INK; ctx.fillRect(p.x - w / 2 - 2, p.y - 2, w + 4, 9); ctx.fillStyle = '#fff'; ctx.fillRect(p.x - w / 2, p.y, w, 5);
        ctx.fillStyle = '#f2a093'; ctx.fillRect(p.x - w / 2, p.y, w * U.clamp(e.hpGhost / e.maxHp, 0, 1), 5); ctx.fillStyle = e.ally ? e.def.colors.main : e.elite ? '#d99a00' : S.RED; ctx.fillRect(p.x - w / 2, p.y, w * U.clamp(e.hp / e.maxHp, 0, 1), 5);
      }
    }
    drawHUD(ctx) {
      const k = this.hudK, q = this.player; if (k < 0.02) return; const touch = SL.Touch && SL.Input.touchMode, up = () => { this.cam.screen(ctx); ctx.translate(0, -150 * (1 - k)); };
      up(); this.drawYou(ctx, q); if (this.boss && !this.boss.gone && this.boss.B.bar) { up(); this.boss.B.bar(ctx); } else { const R = this.fighters.filter((e) => e.rival && e.side === 1 && e.hp > 0 && !e.fell); if (R.length === 1) this.drawBar(ctx, R[0], 1); else R.slice(0, 3).forEach((e, i) => this.slimBar(ctx, e, i)); }
      if (!SL.Settings.get('hideIcons') && !touch) {
        this.cam.screen(ctx); ctx.translate(0, 120 * (1 - k)); this.drawAbilities(ctx, q, 0); if (this.struck) this.drawStruck(ctx);
        if (q.ultUsed) { const x = 22 + q.cds.length * 49 + 5, h = 48 * U.clamp(this.ultK / this.ultEvery, 0, 1); ctx.globalAlpha = 0.5; ctx.fillStyle = q.def.colors.main; ctx.fillRect(x, 701 - h, 48, h); ctx.globalAlpha = 1; }
      }
      this.cam.screen(ctx); if (this.struckBar) { ctx.save(); const st = this.struck; this.struck = null; this.drawStruck(ctx); this.struck = st; ctx.restore(); }
      if (q.combo >= 2 && q.comboShow > 0) {
        const pop = 1 + Math.max(0, q.comboShow - 1.55) * 2; ctx.save(); ctx.globalAlpha = Math.min(1, q.comboShow * 2); ctx.translate(150, 220); ctx.scale(pop, pop); ctx.transform(1, 0, -0.15, 1, 0, 0);
        UI.title(ctx, String(q.combo), 0, 0, 72, { color: q.def.colors.main }); Art.text(ctx, 'HITS', 0, 30, { size: 28, color: INK, stroke: '#fff', sw: 5, italic: true }); ctx.restore();
      }
      const OV = SL.OV; if (OV && OV.drawHud && k > 0.9) for (const fn of OV.drawHud) { this.cam.screen(ctx); ctx.save(); fn(ctx, this); ctx.restore(); }
    }
    /** your own bar, as in any fight, except that here the ultimate comes back */
    drawYou(ctx, q) {
      const text = Art.text, left = Math.max(1, Math.ceil(this.ultEvery - this.ultK)), spent = 'ULTIMATE BACK IN ' + left + ' KO' + (left === 1 ? '' : 'S'); Art.text = (c, str, ...r) => text.call(Art, c, str === 'ULTIMATE SPENT' ? spent : str, ...r);
      try { this.drawBar(ctx, q, 0); } finally { Art.text = text; }
    }
    slimBar(ctx, f, i) {
      const w = 330, h = 15, x = 1164 - w, y = 32 + i * 40; UI.slant(ctx, x, y, w, h, 7, '#fff'); ctx.save(); UI.slant(ctx, x, y, w, h, 7); ctx.clip(); ctx.fillStyle = '#f2a093'; ctx.fillRect(x + w * (1 - U.clamp(f.hpGhost / f.maxHp, 0, 1)), y, w, h); ctx.fillStyle = f.def.colors.main; ctx.fillRect(x + w * (1 - U.clamp(f.hp / f.maxHp, 0, 1)), y, w, h); ctx.restore();
      UI.slant(ctx, x, y, w, h, 7, null, INK, 2.5); Art.text(ctx, SL.nameOf(f), 1160, y + 34, { size: 20, italic: true, align: 'right', color: INK, stroke: '#fff', sw: 4 }); UI.portrait(ctx, f.def, 1190, y + 14, 17, this.t, true);
    }
    drawAnns(ctx) { super.drawAnns(ctx); if (this.run) { this.cam.screen(ctx); this.run.overlay(ctx, this); } }
    drawKeysHint(ctx) { if (this.run && this.run.hints) super.drawKeysHint(ctx); }
  }
  S.Match = StoryMatch;

  // ---------------- drops of ink: what's been spilt can be drawn with ----------------
  class Drop {
    constructor(x, y, k) { this.kind = 'orb'; this.layer = 'front'; this.x = x; this.y = Math.min(y, -12); this.vx = U.rand(-240, 240); this.vy = -U.rand(300, 640); this.k = k; this.t = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt; const q = m.player, c = q.center(), dx = c.x - this.x, dy = c.y - this.y, d = Math.hypot(dx, dy) || 1;
      if (this.t > 0.4 && (d < 260 || m.calm > 0.3) && q.hp > 0) { const v = Math.min(1500, 420 + this.t * 700); this.vx = U.damp(this.vx, (dx / d) * v, 9, dt); this.vy = U.damp(this.vy, (dy / d) * v, 9, dt); } else { this.vy += 1500 * dt; if (this.y > -10 && this.vy > 0 && !m.pitAt(this.x)) { this.y = -10; this.vy *= -0.5; this.vx *= 0.7; } }
      this.x = U.clamp(this.x + this.vx * dt, 16, m.arena.width - 16); this.y += this.vy * dt; if (this.y > 200) this.dead = true;
      if (this.t > 0.3 && d < 42 && q.hp > 0) { this.dead = true; const h = m.heal(q, this.k); if (h > 0) FX.text(q.x, q.y - 140, '+' + h, '#2c9b52', 22); FX.ring(c.x, c.y, { r0: 6, r1: 46, life: 0.2, color: '44,155,82', w: 4 }); Au().play('coin', 0.35); } else if (this.t > 14) this.dead = true;
    }
    draw(ctx) {
      if (this.t > 11 && Math.sin(this.t * 24) > 0) return; const b = 1 + 0.1 * Math.sin(this.t * 9), v = U.clamp(Math.hypot(this.vx, this.vy) / 1500, 0, 0.5); ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(Math.atan2(this.vy, this.vx) + Math.PI / 2); ctx.scale(b * (1 - v * 0.5), b * (1 + v)); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(0, -17); ctx.bezierCurveTo(4, -9, 11, -4, 11, 3); ctx.arc(0, 3, 11, 0, Math.PI); ctx.bezierCurveTo(-11, -4, -4, -9, 0, -17); ctx.closePath(); ctx.fillStyle = '#2c9b52'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke(); ctx.rotate(-Math.atan2(this.vy, this.vx) - Math.PI / 2); ctx.fillStyle = '#fff'; ctx.fillRect(-5.5, 1.3, 11, 3.4); ctx.fillRect(-1.7, -2.5, 3.4, 11); ctx.restore();
    }
  }
  /** k: a share of your health */
  StoryMatch.prototype.spill = function (x, y, k) { const n = Math.max(1, Math.round(k / 0.045)); for (let i = 0; i < n; i++) this.addEnt(new Drop(x, y - 50, k / n)); };

  // ---------------- the handful of things a fighter does differently in a crowd (the overhaul's crowd mode does the same; without it, these) ----------------
  if (SL.OV && SL.OV.Crowd) return;
  const isYou = (f) => f.m && f.m.story && f === f.m.player, face0 = F.face;
  F.face = function () {
    const m = this.m; if (!isYou(this) || m.aiming || this.state === 'ability') { face0.call(this); return; } if (this.state === 'dash') { this.facing = U.sign(this.vx) || this.facing; return; }
    const mx = this.in.mx, o = m.target; if (mx) this.facing = U.sign(mx); else if (o && o.hp > 0 && Math.abs(o.x - this.x) > 4 && Math.abs(o.x - this.x) < 460) this.facing = o.x > this.x ? 1 : -1;
  };
  for (const k of ['startAttack', 'startAbility']) {
    const f0 = F[k];
    F[k] = function (i) {
      const m = this.m; if (!isYou(this)) { f0.call(this, i); return; } const T = m.aim(); m.aiming = !!T; try { f0.call(this, i); } finally { m.aiming = false; } if (!T && this.in.mx) this.facing = U.sign(this.in.mx);
      const d = T ? Math.abs(T.x - this.x) : 0; if (k === 'startAttack' && T && this.state === 'attack' && this.onGround && !this.atkAir && d > 74 && d < 240 && Math.abs(T.y - this.y) < 80) this.vx = this.facing * Math.max(Math.abs(this.vx), Math.min(1150, (d - 60) * 9));
    };
  }
  const cu0 = F.canUlt, uu0 = F.ultUnlocked, th0 = F.takeHit;
  F.canUlt = function () { return isYou(this) ? !this.ultUsed && this.hp > 0 && this.m.phase === 'fight' && this.m.foes().length > 0 : cu0.call(this); };
  F.ultUnlocked = function () { return isYou(this) ? !this.ultUsed : uu0.call(this); };
  F.takeHit = function (h, src, px, py) {
    const m = this.m; if (!m.story) return th0.call(this, h, src, px, py); if (src === m.player && this !== src) return m.strike(th0, this, h, px, py);
    if (this === m.player && (this.state === 'block' || this.state === 'blockstun')) { const x = h.kind === 'proj' ? h.x - h.vx * 0.05 : h.attach === src || h.x === undefined ? src.x : h.x; this.facing = U.sign(x - this.x) || this.facing; }
    const k = src.rivalK && this === m.player ? src.rivalK : 1, was = src.dmgMult; if (k !== 1) src.dmgMult = (was || 1) * k; let r; try { r = th0.call(this, h, src, px, py); } finally { if (k !== 1) src.dmgMult = was; } if (this === m.player && r && r !== 'block') m.hitter = src; return r;
  };
  // whatever's been spilt stays on the floor: not across the gaps in it
  const decals = FX.drawDecals; FX.drawDecals = function (ctx) {
    const R = SL.Game && SL.Game.scene, m = R && R.match, P = m && m.story && m.arena.pits ? m.arena.pits.filter((p) => !p.shut).sort((a, b) => a.x0 - b.x0) : []; if (!P.length) return decals.call(this, ctx); const v = m.cam.view(), X = v.x1 + 300; let x = v.x0 - 300; ctx.save(); ctx.beginPath(); ctx.rect(x, -3000, X - x, 2976); for (const p of P) { if (p.x0 > x) ctx.rect(x, -24, p.x0 - x, 900); x = Math.max(x, p.x1); } if (X > x) ctx.rect(x, -24, X - x, 900); ctx.clip(); decals.call(this, ctx); ctx.restore();
  };
})();
