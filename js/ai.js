/* Stick Legends — CPU fighter brain */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;

  const LEVELS = {
    easy: { react: 0.42, block: 0.12, dodge: 0.1, aggr: 0.5, combo: 0.45, ult: 0.5, abil: 0.55 },
    normal: { react: 0.25, block: 0.3, dodge: 0.25, aggr: 0.7, combo: 0.75, ult: 0.8, abil: 0.75 },
    hard: { react: 0.13, block: 0.48, dodge: 0.38, aggr: 0.88, combo: 0.95, ult: 1, abil: 0.9 },
    // spectator matches: flashy, aggressive, lots of abilities
    showcase: { react: 0.16, block: 0.34, dodge: 0.42, aggr: 0.95, combo: 0.9, ult: 1, abil: 1 },
  };
  SL.AI_LEVELS = LEVELS;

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
    }

    press(name, v) { this.f.in[name] = v === undefined ? true : v; }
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

    update(dt) {
      const f = this.f, I = f.in;
      this.next -= dt;
      this.blockT -= dt;
      this.moveT -= dt;
      this.moodT -= dt;
      I.mx = this.mx;
      I.down = this.blockT > 0;
      // keep the combo string going
      if (this.comboT > 0) {
        this.comboT -= dt;
        this.comboPress -= dt;
        if (f.state === 'attack' && this.comboPress <= 0 && f.st > f.atk.cancel * 0.6) {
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

    incoming() {
      const f = this.f, m = f.m;
      for (const e of m.ents) {
        if (e.kind !== 'proj' || e.dead || e.owner === f) continue;
        const dx = f.x - e.x;
        if (Math.abs(dx) < 360 && U.sign(e.vx) === U.sign(dx) && Math.abs(f.y - 55 - e.y) < 120) return e;
      }
      return null;
    }

    pickAbility(closeOnly) {
      const f = this.f, o = f.opp;
      const dist = Math.abs(o.x - f.x), dy = o.y - f.y;
      const opts = [];
      let total = 0;
      if (f.sealed > 0) return -1;
      f.def.abilities.forEach(function (ab, i) {
        if (f.cds[i] > 0) return;
        const a = ab.ai || {};
        const r = a.range || [0, 9999];
        if (dist < r[0] || dist > r[1]) return;
        if (closeOnly && r[0] > 160) return;
        if ((a.ground || ab.ground) && !f.onGround) return;
        if (a.cond && !a.cond(f, o, dist, dy)) return;
        const w = a.w || 1;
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
      if (dist < 120 && r < (W.interrupt ? 0.8 : 0.35)) {
        this.press('attack');
        this.mx = 0;
        this.comboT = 0.6;
        this.comboPress = 0.12;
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

    think() {
      const f = this.f, o = f.opp, m = f.m, L = this.lv(), P = this.prof;
      if (!o || o.hp <= 0) return;
      // an afterimage decoy draws the CPU's attention away from the real fighter;
      // blinded, they swing at where the foe stood when the light hit them
      const blind = f.blind > 0;
      const tx = blind ? f.blindX : o.decoy && !o.decoy.dead ? o.decoy.x : o.x;
      const dx = tx - f.x, dist = Math.abs(dx), dy = o.y - f.y, dir = U.sign(dx);
      const free = f.isFree();
      // ---- defence ----
      const threat = !blind && (o.state === 'attack' || o.state === 'ability') && dist < 230;
      const proj = blind ? null : this.incoming();
      // a telegraphed move (a wind-up the whole arena can see coming): read it once, and answer it
      const W = !blind && o.state === 'ability' && o.ab && o.ab.warn;
      if (free && W && this.rushIn === o.d && o.st < W.t && dist < 125) { this.rushIn = null; this.press('attack'); this.mx = 0; this.comboT = 0.6; this.comboPress = 0.12; return; }
      if (free && W && o.st < W.t && this.warnTok !== o.d) {
        this.warnTok = o.d;
        if (dist < W.range && Math.random() < (L.dodge + L.block * 0.6) * 0.55) { this.answer(W, dist, dir); return; }
      }
      // fighters with a projectile answer (a wall...) use it on incoming shots
      if (free && proj && P.antiProj !== undefined && f.cds[P.antiProj] <= 0 && f.abilityOK(P.antiProj) && Math.random() < 0.75) {
        this.press('ab', P.antiProj);
        return;
      }
      // two weapon fighters: answer a swing with a swing (the blades meet)
      if (free && threat && f.def.weapon && o.def.weapon && o.state === 'attack' && dist < 150 && Math.random() < 0.5) {
        this.press('attack');
        this.mx = 0;
        return;
      }
      // counter-stance fighters answer an incoming attack with it
      if (free && threat && P.counter !== undefined && f.cds[P.counter] <= 0 && f.abilityOK(P.counter) && Math.random() < 0.45) {
        this.press('ab', P.counter);
        return;
      }
      // fighters with their own read of the fight (flyers, sand...) get first say
      if (free && P.think && P.think(this, f, o, { dist, dx, dy, dir, threat, proj }) === true) return;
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
      // ---- ultimate: when it's needed ----
      if (f.canUlt()) {
        const hpF = f.hpFrac();
        const finisher = o.hp <= o.maxHp * 0.3;
        if ((hpF < 0.32 || finisher || Math.random() < 0.06) && Math.random() < L.ult) {
          this.press('ult');
          return;
        }
      }
      // escape when cornered and pressured
      const nearWall = f.x < 140 || f.x > m.arena.width - 140;
      if (nearWall && dist < 160 && Math.random() < 0.35) {
        this.press('jump');
        this.mx = dir;
        this.moveT = 0.4;
        return;
      }
      // ---- abilities ----
      if (Math.random() < L.aggr * (P.abilityRate || 1) * L.abil * 0.75 * (blind ? 0.35 : 1)) {
        const ab = this.pickAbility(false);
        if (ab >= 0) { this.press('ab', ab); return; }
      }
      // ---- melee ----
      if (dist < 92 && Math.abs(dy) < 70) {
        if (Math.random() < L.aggr) {
          this.press('attack');
          this.comboT = 0.9;
          this.comboPress = 0.12;
          this.mx = 0;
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
      // jump-in air attack
      if (dist < 150 && dy < -40 && Math.random() < 0.5) { this.press('attack'); return; }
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
        else if (Math.random() < 0.15) this.press('jump');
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
        // footsies: stutter in and out, occasional hops
        const r = Math.random();
        if (r < 0.45) this.mx = dir;
        else if (r < 0.65) this.mx = -dir;
        else this.mx = 0;
        this.moveT = U.rand(0.15, 0.4);
        if (Math.random() < 0.12) this.press('jump');
      }
    }
  }
  SL.AIController = AIController;
})();
