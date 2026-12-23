/* Stick Legends — CPU fighter brain */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;

  const LEVELS = {
    easy: { react: 0.42, block: 0.12, dodge: 0.1, aggr: 0.5, combo: 0.45, ult: 0.5, abil: 0.55, read: 0.25 },
    normal: { react: 0.25, block: 0.3, dodge: 0.25, aggr: 0.7, combo: 0.75, ult: 0.8, abil: 0.75, read: 0.55 },
    // tough but fair: quick and sharp, but it leaves gaps, drops the odd combo and doesn't punish every slip
    hard: { react: 0.18, block: 0.38, dodge: 0.28, aggr: 0.8, combo: 0.85, ult: 0.9, abil: 0.82, read: 0.62 },
    // spectator matches: flashy, aggressive, lots of abilities, and they read the fight well
    showcase: { react: 0.16, block: 0.34, dodge: 0.42, aggr: 0.95, combo: 0.9, ult: 1, abil: 1, read: 0.9 },
  };
  SL.AI_LEVELS = LEVELS;
  /** a CPU up against a person at the controls. Some kits only a CPU can keep up with are slowed to something a person can read */
  SL.vsHuman = (f) => { const o = f && f.opp; return !!(o && o.ctrl && o.ctrl.human && !(f.ctrl && f.ctrl.human)); };

  // a knockdown (fighter.js hitUpdate): on the floor for DOWN_T, under almost every blow, then a get-up
  // that is untouchable for GETUP_INV
  const DOWN_T = 0.5, GETUP_INV = 0.5;
  // how early a move may be started on a foe who can't be hit yet: anything slower than a jab (a shot that has to
  // travel, an eruption that has to build) still arrives once they can be
  const LEAD = 0.22;
  const GRAV = 2700;

  class AIController {
    constructor(f, level) {
      this.f = f;
      this.L = LEVELS[level] || LEVELS.normal;
      this.prof = f.def.ai || { range: [80, 300], abilityRate: 1 };
      this.next = 0.4 + Math.random() * 0.4;
      this.mx = 0;
      this.moveT = 0;
      this.blockT = 0;
      this.comboT = 0;
      this.comboPress = 0;
      this.mood = 'neutral';
      this.moodT = 0;
      // the opening jab: how soon it hits, and how far it reaches
      const j = f.def.combo[0] && f.def.combo[0].hits[0];
      this.atkStart = j ? j.t : 0.06;
      this.reach = j ? j.ox + j.hw + 13 : 90;
      this.plan = null;   // a foe on the floor: 'meaty' (be there as they rise), 'bait' (guard it, punish it), 'zone' (time a shot)
      this.chaseT = 0;    // in the air after a foe: swing the moment they're in reach
      this.punishT = 0;   // dashing in on a whiff: swing the moment they're in reach
      this.guardN = 0;    // how long they've been sitting behind a guard
      this.open = 0;
    }

    /** press a button. Blows and moves are held back while the foe can't be hit yet: a swing at someone
        lying on the floor lands on nothing and only leaves you open (force: a defensive answer that has to go now) */
    press(name, v, force) {
      if (!force && (name === 'attack' || name === 'ab')) {
        const open = this.openIn();
        if (open > 0) {
          const ok = name === 'attack' ? open <= this.atkStart : (this.isSetup(v) || open <= this.lead(v));
          if (!ok) { this.denied = true; return; }
        }
      }
      this.f.in[name] = v === undefined ? true : v;
    }
    /** helpers for the fighters' own thinks */
    ok(i) { const f = this.f; return f.cds[i] <= 0 && f.abilityOK(i); }
    melee(len) { this.press('attack'); this.comboT = len || 0.9; this.comboPress = 0.12; this.mx = 0; }
    /** stage terrain: step off the platform we're stood on (down + jump drops through it) */
    dropDown(dir) { this.blockT = 0.12; this.press('down', true); this.press('jump'); this.mx = dir; this.moveT = 0.3; }
    /** stage terrain: the foe is up on a platform (or a prop) above us, or down below ours. Go to them */
    levels(dist, dy, dir) {
      const f = this.f, o = f.opp;
      if (f.def.fly || !f.onGround || !f.isFree()) return false;
      const oStand = o.onGround || o.state === 'down' || o.state === 'getup';
      // up: jump for it when we're close enough to land on it, and keep jumping on the way up (chaseT)
      if (dy < -60 && dy > -460 && oStand && o.plat && f.plat !== o.plat) {
        if (dist < 300 && f.jumps > 0 && Math.random() < 0.75) { this.press('jump'); this.mx = dir; this.moveT = 0.45; this.chaseT = 0.85; return true; }
        if (dist >= 300) { this.mx = dir; this.moveT = 0.2; return true; }
      }
      // down: drop off our platform toward them
      if (f.plat && dy > 60 && oStand && dist < 560 && Math.random() < 0.7) { this.dropDown(dir); return true; }
      return false;
    }
    /** jump after a foe in the air and swing when they're in reach */
    juggle(dir) { this.press('jump'); this.mx = dir; this.moveT = 0.35; this.chaseT = 0.75; }
    isSetup(i) { const ab = this.f.def.abilities[i], a = ab && ab.ai; return !!(a && (a.setup || a.stance)); }
    /** how early ability i may go out on a foe who can't be hit yet: a ranged move has travel time to spare, a close one doesn't */
    lead(i) { const ab = this.f.def.abilities[i], a = ab && ab.ai; return a && a.range && a.range[0] >= 120 ? LEAD : 0.1; }

    /** the level, bent by the fighter's mood (enraged, focused, rattled, resolve) */
    lv() {
      const md = this.f.mood && SL.MOODS && SL.MOODS[this.f.mood.id];
      if (!md) return this.L;
      if (this.mk !== md) {
        this.mk = md;
        this.ml = Object.assign({}, this.L, { react: this.L.react * md.react, block: Math.min(0.85, this.L.block * md.block), aggr: U.clamp(this.L.aggr + md.aggr, 0.2, 1) });
      }
      return this.ml;
    }

    /** seconds until the foe can be struck (0: now). Down on the floor they lie under almost every blow,
        and as they get up they're untouchable for a moment */
    openIn() {
      const o = this.f.opp;
      if (!o || o.hp <= 0 || o.state === 'ko') return 9;
      let t = Math.max(0, o.inv);
      if (o.state === 'down') t = Math.max(t, Math.max(0, DOWN_T - o.st) + GETUP_INV);
      return t;
    }

    /** how long the foe is stuck finishing a swing that's already been thrown (0: they aren't) */
    recovery(o) {
      if (o.state !== 'attack' || !o.atk || o.buf) return 0;
      let end = 0;
      for (const h of o.atk.hits) end = Math.max(end, h.t + (h.life || 0.06));
      return o.st > end ? Math.max(0, o.atk.dur - o.st) : 0;
    }

    /** an air attack thrown now: would it catch the foe? (both bodies carried forward to when it comes out) */
    airReach() {
      const f = this.f, o = f.opp, A = f.def.air, h = A && A.hits[0];
      if (!h) return false;
      const t = h.t + 1 / 60;
      const fg = f.grav * GRAV, og = (o.floatT > 0 ? 0.2 : 1) * o.grav * GRAV;
      const fx = f.x + f.vx * t, fy = f.y + f.vy * t + 0.5 * fg * t * t;
      const ox = o.x + o.vx * t, oy = Math.min(0, o.y + o.vy * t + (o.onGround || o.hovering() ? 0 : 0.5 * og * t * t));
      const facing = ox > fx ? 1 : -1;
      const hx = fx + facing * h.ox, hy = fy + h.oy;
      return Math.abs(hx - ox) < h.hw + 15 && Math.abs(hy - (oy - 56)) < h.hh + 50;
    }

    update(dt) {
      const f = this.f, I = f.in;
      this.next -= dt;
      this.blockT -= dt;
      this.moveT -= dt;
      this.moodT -= dt;
      this.chaseT -= dt;
      this.punishT -= dt;
      I.mx = this.mx;
      I.down = this.blockT > 0;
      if (this.reflex()) return;
      // they just went down: let go of a swing that was already queued up (it would only hit the floor)
      const b = f.buf;
      if (b && (b.a === 'atk' || b.a === 'ab')) {
        const open = this.openIn();
        if (open > 0 && (b.a === 'atk' ? open > this.atkStart : !this.isSetup(b.i) && open > this.lead(b.i))) f.buf = null;
      }
      // keep the combo string going (unless the last blow put them on the floor: the rest would hit nothing)
      if (this.comboT > 0) {
        this.comboT -= dt;
        this.comboPress -= dt;
        if (this.openIn() > 0.05) this.comboT = 0;
        else if (f.state === 'attack' && this.comboPress <= 0 && f.st > f.atk.cancel * 0.6) {
          this.comboPress = 0.09;
          if (Math.random() < this.L.combo) {
            // finish strings with a special sometimes
            const ender = this.prof.ender !== undefined ? this.prof.ender : f.def.combo.length - 1;
            if (f.atkI === ender && Math.random() < (this.prof.enderRate || 0.55) * this.L.abil) {
              const ab = this.pickAbility(true);
              if (ab >= 0) { this.press('ab', ab); this.comboT = 0; return; }
            }
            this.press('attack');
          }
        }
      }
      if (this.next > 0) return;
      // blinded: slow to react, and fighting by guesswork
      this.next = this.lv().react * U.rand(0.7, 1.3) * (f.blind > 0 ? 1.8 : 1);
      this.think();
    }

    /** the follow-ups that were planned ahead, timed to the frame: they don't wait for the next look at the fight */
    reflex() {
      const f = this.f, o = f.opp;
      if (!o || o.hp <= 0 || f.blind > 0 || !f.isFree()) return false;
      const dist = Math.abs(o.x - f.x), dy = o.y - f.y;
      // a meaty: standing over them, the jab goes out so it lands the instant they can be hit
      if (this.plan === 'meaty' && dist < this.reach && Math.abs(dy) < 70) {
        const open = this.openIn();
        if (open <= this.atkStart && (o.state !== 'down' || open > 0)) {
          this.plan = 'spent';
          this.melee();
          return true;
        }
      }
      // dashed in on a whiff: hit them as soon as they're in reach
      if (this.punishT > 0 && dist < this.reach && Math.abs(dy) < 70 && this.openIn() <= 0) {
        this.punishT = 0;
        this.melee();
        return true;
      }
      // in the air after them: swing the moment it would connect, or jump again if they're still above
      if (this.chaseT > 0 && !f.onGround && f.state === 'air') {
        if (this.openIn() <= 0 && this.airReach()) { this.chaseT = 0; this.press('attack'); return true; }
        if (f.vy > 0 && dy < -50 && f.jumps > 0 && dist < 200 && o.state !== 'down') { this.press('jump'); this.mx = U.sign(o.x - f.x); return true; }
      }
      return false;
    }

    incoming() {
      const f = this.f, m = f.m;
      for (const e of m.ents) {
        if (e.kind !== 'proj' || e.dead || e.owner === f) continue;
        const dx = f.x - e.x;
        if (Math.abs(dx) < 360 && U.sign(e.vx) === U.sign(dx) && Math.abs(f.y - 55 - e.y) < 120) return e;
      }
      return null;
    }

    /** a weighted pick among the abilities that make sense right now.
        mode: 'setup' (buffs, stances, traps: fine while the foe is down) or 'gb' (moves that get through a guard) */
    pickAbility(closeOnly, mode) {
      const f = this.f, o = f.opp;
      const dist = Math.abs(o.x - f.x), dy = o.y - f.y;
      const guarding = o.state === 'block' || o.state === 'blockstun';
      const reeling = o.state === 'hurt' || o.state === 'launched' || o.state === 'frozen' || o.daze > 0;
      const opts = [];
      let total = 0;
      if (f.sealed > 0) return -1;
      f.def.abilities.forEach(function (ab, i) {
        if (f.cds[i] > 0) return;
        const a = ab.ai || {};
        const setup = !!(a.setup || a.stance);
        if (mode === 'setup' && !setup) return;
        if (mode === 'gb' && !a.gb) return;
        const r = a.range || [0, 9999];
        if (dist < r[0] || dist > r[1]) return;
        if (closeOnly && r[0] > 160) return;
        if ((a.ground || ab.ground) && !f.onGround) return;
        if (a.cond && !a.cond(f, o, dist, dy)) return;
        let w = a.w || 1;
        // into a guard, the moves that go through it; mid-combo, the ones that hurt (not a buff)
        if (guarding && !mode) w *= a.gb ? 2.2 : 0.45;
        if (reeling && setup) w *= 0.25;
        opts.push([i, w]);
        total += w;
      });
      if (!opts.length) return -1;
      let r = Math.random() * total;
      for (const o2 of opts) { r -= o2[1]; if (r <= 0) return o2[0]; }
      return opts[0][0];
    }

    /** answer a wind-up: hit them before it comes out, guard it, hop it, or get out of reach */
    answer(W, dist, dir) {
      const f = this.f, r = Math.random(), grounded = f.onGround || f.hovering();
      if (dist < 120 && r < (W.interrupt ? 0.8 : 0.35) && this.openIn() <= 0) {
        this.melee(0.6);
        return;
      }
      // a long wind-up: close the gap and hit them before it finishes
      if (W.interrupt && dist < 300 && r < 0.6 && f.dashCd <= 0) {
        this.mx = dir;
        this.moveT = 0.3;
        this.press('dash');
        this.rushIn = this.f.opp.d;
        return;
      }
      if (W.block && grounded && Math.random() < 0.55) {
        this.blockT = W.t + 0.45;
        this.mx = 0;
        this.press('down', true);
        return;
      }
      if (W.jump && f.onGround && Math.random() < 0.7) {
        this.press('jump');
        this.mx = -dir;
        this.moveT = 0.5;
        return;
      }
      this.mx = -dir;
      this.moveT = 0.7;
      if (f.dashCd <= 0) this.press('dash');
      else if (f.onGround) this.press('jump');
    }

    /** the foe can't be hit yet (down, getting up, untouchable): line up for the moment they can,
        instead of swinging at the floor */
    oki(open, dist, dy, dir) {
      const f = this.f, o = f.opp, P = this.prof, L = this.lv();
      this.comboT = 0;
      if (!this.plan || this.plan === 'spent') {
        const ranged = P.range[0] >= 150 || !!P.poke;
        const r = Math.random();
        this.plan = ranged ? (r < 0.55 ? 'zone' : r < 0.8 ? 'bait' : 'meaty') : (r < 0.6 ? 'meaty' : r < 0.82 ? 'bait' : 'zone');
        this.okiSetup = Math.random() < 0.65 * L.abil;
      }
      // a buff, a stance or a trap costs nothing to put up while they're on the floor
      if (this.okiSetup && open > 0.35) {
        const ab = this.pickAbility(false, 'setup');
        if (ab >= 0) { this.okiSetup = false; this.press('ab', ab); return; }
      }
      // rising with a move of their own (and untouchable while they do it): don't stand in front of it
      if (o.state === 'attack' || o.state === 'ability' || o.state === 'dash') {
        if (dist < 240 && (f.onGround || f.hovering()) && Math.random() < 0.35 + L.block) { this.blockT = 0.3; this.mx = 0; this.press('down', true); return; }
        this.mx = -dir;
        this.moveT = 0.2;
        return;
      }
      // a shot or an eruption, let go so it gets there just as they stand
      if (this.plan === 'zone' && open <= LEAD) {
        const ab = this.pickAbility(false);
        if (ab >= 0) { this.press('ab', ab); return; }
      }
      // get to the right spot: in reach for a meaty, just out of it to bait, or at shooting range
      const want = this.plan === 'meaty' ? this.reach - 24 : this.plan === 'bait' ? 165 : U.clamp((P.range[0] + P.range[1]) / 2, 200, 460);
      const err = dist - want;
      if (dy < -60 && f.onGround && o.plat && f.plat !== o.plat) { this.mx = dir; if (dist < 280 && f.jumps > 0 && open < 0.7 && Math.random() < 0.5) { this.press('jump'); this.chaseT = 0.6; } }
      else if (dy > 60 && f.plat && dist < 520 && Math.random() < 0.5) { this.dropDown(dir); return; }
      else if (dy < -140 && f.onGround) { this.mx = dir; }
      else if (err > 35) {
        this.mx = dir;
        if (err > 320 && f.dashCd <= 0 && open > 0.4 && f.onGround) this.press('dash');
      } else if (err < -30) this.mx = -dir;
      else this.mx = 0;
      this.moveT = 0.1;
      // baiting: guard as they rise, then punish whatever they throw out
      if (this.plan === 'bait' && open < 0.3 && dist < 260 && (f.onGround || f.hovering()) && Math.random() < 0.55) {
        this.blockT = 0.35;
        this.mx = 0;
        this.press('down', true);
      }
    }

    think() {
      const f = this.f, o = f.opp, m = f.m, L = this.lv(), P = this.prof;
      if (!o || o.hp <= 0) return;
      // an afterimage decoy draws the CPU's attention away from the real fighter;
      // blinded, they swing at where the foe stood when the light hit them
      const blind = f.blind > 0;
      const tx = blind ? f.blindX : o.decoy && !o.decoy.dead ? o.decoy.x : o.x;
      const dx = tx - f.x, dist = Math.abs(dx), dy = o.y - f.y, dir = U.sign(dx);
      const free = f.isFree();
      const open = blind ? 0 : this.openIn();
      this.open = open;
      if (open <= 0 && this.plan) this.plan = null;
      // a swing that's already been thrown and missed: they're stuck in it for a moment
      const rec = blind ? 0 : this.recovery(o);
      // a counter or a reflect stance: hitting into it is exactly what they want
      const stance = !blind && o.state === 'ability' && o.ab && o.ab.ai && o.ab.ai.stance;
      // ---- defence ----
      const threat = !blind && !rec && !stance && (o.state === 'attack' || o.state === 'ability') && dist < 230;
      const proj = blind ? null : this.incoming();
      // a telegraphed move (a wind-up the whole arena can see coming): read it once, and answer it
      const W = !blind && o.state === 'ability' && o.ab && o.ab.warn;
      if (free && W && this.rushIn === o.d && o.st < W.t && dist < 125 && open <= 0) { this.rushIn = null; this.melee(0.6); return; }
      if (free && W && o.st < W.t && this.warnTok !== o.d) {
        this.warnTok = o.d;
        if (dist < W.range && Math.random() < (L.dodge + L.block * 0.6) * 0.55) { this.answer(W, dist, dir); return; }
      }
      // fighters with a projectile answer (a wall...) use it on incoming shots
      if (free && proj && P.antiProj !== undefined && f.cds[P.antiProj] <= 0 && f.abilityOK(P.antiProj) && Math.random() < 0.75) {
        this.press('ab', P.antiProj, true);
        return;
      }
      // a whiffed swing: make them pay for it before they recover
      if (free && rec > 0.1 && open <= 0 && Math.random() < L.read) {
        if (dist < this.reach + 8 && Math.abs(dy) < 70 && rec > this.atkStart) { this.melee(); return; }
        if (dist < 300 && rec > 0.2 && f.onGround && f.dashCd <= 0) { this.mx = dir; this.moveT = 0.25; this.press('dash'); this.punishT = 0.4; return; }
      }
      // two weapon fighters: answer a swing with a swing (the blades meet)
      if (free && threat && f.def.weapon && o.def.weapon && o.state === 'attack' && dist < 150 && Math.random() < 0.5) {
        this.press('attack', undefined, true);
        this.mx = 0;
        return;
      }
      // counter-stance fighters answer an incoming attack with it
      if (free && threat && P.counter !== undefined && f.cds[P.counter] <= 0 && f.abilityOK(P.counter) && Math.random() < 0.45) {
        this.press('ab', P.counter, true);
        return;
      }
      // fighters with their own read of the fight (flyers, sand...) get first say, once there's something to hit
      if (free && P.think && open <= 0) {
        this.denied = false;
        if (P.think(this, f, o, { dist, dx, dy, dir, threat, proj, open, rec, stance }) === true && !this.denied) return;
      }
      if (free && (threat || proj)) {
        const r = Math.random();
        if (r < L.block && (f.onGround || f.hovering())) {
          this.blockT = 0.3 + Math.random() * 0.25;
          this.mx = 0;
          this.press('down', true);
          return;
        }
        if (r < L.block + L.dodge) {
          if (proj && f.onGround && Math.random() < 0.6) { this.press('jump'); this.mx = dir; return; }
          // dash through or away
          this.mx = Math.random() < 0.5 ? dir : -dir;
          this.press('dash');
          return;
        }
      }
      if (!free) return;
      this.blockT = 0;
      // ---- a foe on the floor (or otherwise untouchable): get ready for them, don't swing at them ----
      if (open > 0) { this.oki(open, dist, dy, dir); return; }
      // ---- ultimate: when it's needed (or straight off a hit, while they're reeling) ----
      if (f.canUlt()) {
        const hpF = f.hpFrac();
        const finisher = o.hp <= o.maxHp * 0.3;
        if ((hpF < 0.32 || finisher || (o.state === 'hurt' && Math.random() < 0.25) || Math.random() < 0.05) && Math.random() < L.ult) {
          this.press('ult');
          return;
        }
      }
      // a counter or reflect stance up: don't feed it. Wait it out (or lay a trap of your own)
      if (stance && dist < 320 && Math.random() < L.read) {
        if (Math.random() < 0.35) { const ab = this.pickAbility(false, 'setup'); if (ab >= 0) { this.press('ab', ab); return; } }
        this.mx = dist < 200 ? -dir : 0;
        this.moveT = 0.2;
        return;
      }
      // escape when cornered and pressured
      const nearWall = f.x < 140 || f.x > m.arena.width - 140;
      if (nearWall && dist < 160 && Math.random() < 0.35) {
        this.press('jump');
        this.mx = dir;
        this.moveT = 0.4;
        return;
      }
      // on different levels of the stage: go up to them, or come down
      if (!blind && (o.plat || f.plat) && this.levels(dist, dy, dir)) return;
      // a foe who can't defend themselves (frozen, dazed, deep in hitstun): get in there and make it count
      const helpless = o.state === 'frozen' || o.daze > 0 || (o.state === 'hurt' && o.stun - o.st > 0.22);
      if (helpless && !blind) {
        if (dist < this.reach && Math.abs(dy) < 70) {
          if (Math.random() < 0.3 * L.abil) { const ab = this.pickAbility(true); if (ab >= 0) { this.press('ab', ab); return; } }
          this.melee();
          return;
        }
        if (dist < 440 && Math.abs(dy) < 120 && (f.onGround || f.hovering())) {
          if (Math.random() < 0.35 * L.abil) { const ab = this.pickAbility(false); if (ab >= 0) { this.press('ab', ab); return; } }
          this.mx = dir;
          this.moveT = 0.2;
          if (dist > 150 && f.dashCd <= 0) { this.press('dash'); this.punishT = 0.4; }
          return;
        }
      }
      // knocked up into the air: go up after them and keep it going
      if (!blind && o.state === 'launched' && dist < 250 && dy < -45 && o.y < -50 && f.jumps > 0 && (f.onGround || f.state === 'air') && Math.random() < 0.6 * L.aggr) {
        this.juggle(dir);
        return;
      }
      // coming down on us from a jump: meet them in the air, step out from under them, or guard it
      const dropping = !blind && !o.onGround && !o.hovering() && (o.state === 'air' || (o.state === 'attack' && o.atkAir)) && o.vy > -150;
      if (dropping && f.onGround && dy < -55 && dy > -280 && dist < 170 && (U.sign(o.vx) === -dir || dist < 90) && Math.random() < L.read) {
        if (P.aa !== undefined && this.ok(P.aa) && Math.random() < 0.6) { this.press('ab', P.aa); return; }
        const r = Math.random();
        if (r < 0.45 && f.jumps > 0) { this.press('jump'); this.mx = dir * 0.3; this.moveT = 0.25; this.chaseT = 0.5; return; }
        if (r < 0.75) { this.mx = -dir; this.moveT = 0.25; return; }
        this.blockT = 0.35; this.mx = 0; this.press('down', true);
        return;
      }
      // a foe turtling behind a guard: go through it, or step back and make them come out
      const guarding = o.state === 'block' || o.state === 'blockstun';
      this.guardN = guarding ? this.guardN + 1 : Math.max(0, this.guardN - 0.5);
      if (this.guardN >= 2 && dist < 340) {
        const ab = Math.random() < 0.75 * L.abil ? this.pickAbility(false, 'gb') : -1;
        if (ab >= 0) { this.press('ab', ab); this.guardN = 0; return; }
        if (dist < 140 && Math.random() < 0.45 * L.read) { this.mx = -dir; this.moveT = U.rand(0.25, 0.45); this.guardN = 0; return; }
      }
      // ---- abilities ----
      if (Math.random() < L.aggr * (P.abilityRate || 1) * L.abil * 0.75 * (blind ? 0.35 : 1)) {
        const ab = this.pickAbility(false);
        if (ab >= 0) { this.press('ab', ab); return; }
      }
      // ---- melee ----
      if (dist < this.reach && Math.abs(dy) < 70) {
        if (Math.random() < L.aggr) {
          this.melee();
          return;
        }
      }
      // ranged fighters plink away with their basic attack from afar
      if (P.poke && dist >= P.poke[0] && dist <= P.poke[1] && Math.abs(dy) < 90 && Math.random() < L.aggr * 0.5) {
        this.press('attack');
        this.comboT = 0.3;
        this.comboPress = 0.12;
        this.mx = 0;
        return;
      }
      // in the air close above them: drop in swinging, timed to land
      if (!f.onGround && f.state === 'air' && dist < 180 && dy > 30 && Math.random() < 0.6) { this.chaseT = 0.5; this.mx = dir; return; }
      // ---- movement ----
      if (this.moveT > 0) return;
      const [pmin, pmax] = P.range;
      if (dy < -150 && f.onGround && Math.random() < 0.55) {
        this.press('jump');
        this.mx = dir;
        this.moveT = 0.35;
        return;
      }
      if (dist > pmax) {
        this.mx = dir;
        this.moveT = U.rand(0.25, 0.6);
        if (dist > 520 && f.dashCd <= 0 && Math.random() < 0.35 * (P.dashRate || 1)) this.press('dash');
        else if (Math.random() < 0.1) this.press('jump');
      } else if (dist < pmin) {
        if (Math.random() < (P.retreat || 0.3)) {
          this.mx = -dir;
          this.moveT = U.rand(0.2, 0.45);
          if (Math.random() < 0.25 * (P.dashRate || 1) && f.dashCd <= 0) this.press('dash');
        } else {
          this.mx = dir;
          this.moveT = 0.2;
        }
      } else {
        // footsies: stutter in and out at the edge of their reach, the odd hop
        const r = Math.random();
        if (r < 0.45) this.mx = dir;
        else if (r < 0.65) this.mx = -dir;
        else this.mx = 0;
        this.moveT = U.rand(0.15, 0.4);
        if (Math.random() < 0.08) { this.press('jump'); this.chaseT = 0.6; }
      }
    }
  }
  SL.AIController = AIController;
})();
