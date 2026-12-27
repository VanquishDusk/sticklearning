/* Stick Legends — fighter core: movement, combat states, hit reactions, projectiles */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX;
  const INK = SL.INK;
  const Au = () => SL.Audio;

  const GRAV = 2700;
  SL.ULT_HP = 0.5; // ultimate unlocks at or below 50% HP, once per match

  // strung: held on someone else's strings (Spindle). The holder's ability poses and moves them; their own input is ignored
  const HIT = { hurt: 1, launched: 1, down: 1, getup: 1, frozen: 1, blockstun: 1, ultVictim: 1, strung: 1, ko: 1 };
  const FREE = { idle: 1, run: 1, air: 1, land: 1, block: 1 };
  // flyers (def.fly) hold their altitude in these states instead of falling
  const HOVER = { idle: 1, run: 1, air: 1, land: 1, block: 1, blockstun: 1, attack: 1, hurt: 1 };
  SL.HITSTATES = HIT;
  SL.FREESTATES = FREE;

  /* Element registry: hit/jump effects and colours per element. Fighter files may add their own:
     { rgb, hit(x, y, power), jump(x, y), mote(x, y, vx, vy), card: particle type for intro cards, sfx } */
  const EL = SL.Elements = SL.Elements || {};
  /** custom things a fighter can be frozen in (h.encase): { draw(ctx, f), out(f) when it wears off, shatter(f) when a blow breaks it } */
  SL.Encase = SL.Encase || {};
  EL.fire = {
    rgb: '242,106,27', card: 'ember', sfx: 'fire',
    hit(x, y, p) { FX.fireBurst(x, y, 8 * p, 240, 0.8); Au().play('fire', 0.6); },
    jump(x, y) { FX.fireBurst(x, y, 6, 120, 0.6); },
    mote(x, y, vx, vy) { FX.add({ type: 'fire', x, y, vx, vy, life: 0.4, size: 12, size1: 3 }); },
  };
  EL.ice = {
    rgb: '45,142,230', card: 'flake', sfx: 'ice',
    hit(x, y, p) { FX.iceBurst(x, y, 6 * p, 240, 0.7); Au().play('ice', 0.7); },
    jump(x, y) { FX.iceBurst(x, y, 5, 140, 0.5); },
    mote(x, y, vx, vy) { FX.add({ type: 'frost', x, y, vx, vy, life: 0.4, size: 12, size1: 3 }); },
  };

  // ---------------------------------------------------------------
  class Fighter {
    constructor(def, side, m) {
      this.def = def;
      this.side = side;
      this.m = m;
      this.pup = new SL.Puppet(def, 1);
      this.maxHp = def.stats.hp;
      this.hp = this.maxHp;
      this.hpGhost = this.maxHp;
      this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
      this.facing = side ? -1 : 1;
      this.onGround = true;
      this.plat = null;
      this.dropT = 0;
      this.maxJumps = def.stats.jumps || 2;
      this.jumps = this.maxJumps;
      this.airDashes = 1;
      this.state = 'intro';
      this.st = 0; this.pst = 0;
      this.cds = def.abilities.map(() => 0);
      this.dashCd = 0;
      this.ultUsed = false;
      this.burn = 0; this.burnTick = 0; this.chill = 0; this.frozen = 0; this.shock = 0; this.shockTick = 0; this.charged = 0;
      // resonance: sound stacks (0..5) that some moves detonate; cuts: bleeding stacks (0..6) that tick damage
      this.res = 0; this.resT = 0; this.cuts = 0; this.bleedT = 0; this.bleedTick = 0; this.daze = 0;
      this.decoy = null; // a fake target the CPU brain goes after (afterimage decoys)
      this.tsQ = []; // hits landed on this fighter while time was stopped, released all at once
      this.floatT = 0; this.crushT = 0; // gravity statuses: floating (zero-g) and crushed (heavy)
      this.sealed = 0; // pressure points struck: no abilities until it wears off
      this.mire = 0; // stuck in sand: slower, jumps lower
      this.blind = 0; this.blindX = 0; // blinded by a glare: can't guard, and the CPU loses track of the foe (swings at blindX)
      this.mood = null; // what was said to them: { id, t, dur } (see talk.js)
      this.hoverY = def.fly ? def.fly.y : 0; // flyers: the altitude they hold (the CPU moves it)
      this.spdMult = 1; this.takeMult = 1; // fighter-driven speed and damage-taken multipliers
      this.inv = 0; this.stun = 0; this.armor = 0; this.grav = 1;
      this.combo = 0; this.comboShow = 0; this.maxCombo = 0;
      this.dmgDealt = 0; this.abilitiesUsed = 0;
      this.lowHp = 1; // the lowest this fighter's health has been this match (a fraction of max)
      this.ab = null; this.abI = -1; this.d = {};
      this.atk = null; this.atkI = 0; this.atkAir = false;
      this.buf = null;
      this.in = { mx: 0, down: false, jump: false, attack: false, dash: false, ab: -1, ult: false };
      this.ctrl = null;
      this.ghosts = []; this.ghostT = 0; this.ghosting = 0;
      this.hitShake = 0;
      this.runPh = 0;
      this.flipT = 0;
      this.spin = 0; this.spinV = 0;
      this.bounced = false;
      this.hurtAlt = false;
      this.passThrough = false;
      this._tmp = new Array(14).fill(0);
      this._tmp2 = new Array(14).fill(0);
    }

    get opp() { return this.m.opp(this); }
    get grounded() { return this.onGround; }
    at(t) { return this.pst < t && this.st >= t; }
    isFree() { return !!FREE[this.state]; }
    isHit() { return !!HIT[this.state]; }
    isBusy() { return this.state === 'attack' || this.state === 'ability' || this.state === 'dash' || this.state === 'ult'; }
    hpFrac() { return this.hp / this.maxHp; }
    canUlt() { return !this.ultUsed && this.hp > 0 && this.hp / this.maxHp <= SL.ULT_HP && this.m.phase === 'fight'; }
    ultUnlocked() { return !this.ultUsed && this.hp / this.maxHp <= SL.ULT_HP; }

    setState(s, force) {
      if (this.state !== s || force) {
        this.state = s;
        this.st = 0;
        this.pst = 0;
      }
    }
    toFree() {
      this.grav = 1;
      this.pup.alpha = 1;
      this.armor = 0;
      this.pup.trailOn = null;
      this.passThrough = false;
      this.setState(this.onGround ? 'idle' : 'air', true);
    }
    face() {
      const o = this.opp;
      if (o && Math.abs(o.x - this.x) > 4) this.facing = o.x > this.x ? 1 : -1;
    }
    distTo(o) { return Math.abs((o || this.opp).x - this.x); }

    // f.size scales the body (Bragg grows and shrinks): the hurtbox, the centre and their own hitboxes follow it
    hurtbox() {
      const s = this.state, k = this.size || 1;
      if (s === 'down' || (s === 'ko' && this.onGround)) return { x: this.x, y: this.y - 16 * k, hw: 42 * k, hh: 16 * k };
      if (s === 'block' || s === 'blockstun' || s === 'land' || s === 'getup') return { x: this.x, y: this.y - 50 * k, hw: 18 * k, hh: 50 * k };
      return { x: this.x, y: this.y - 56 * k, hw: 17 * k, hh: 56 * k };
    }
    center() { return { x: this.x, y: this.y - 58 * (this.size || 1) }; }
    /** a second body that can be struck for this fighter (a spirit standing out in front of them): blows on it land on the fighter */
    altHurt() { return this.def.altHurt ? this.def.altHurt(this) : null; }

    // ---------------- per-frame ----------------
    update(dt) {
      const K = SL.Skins.fxOn(this);
      try { this.update0(dt); } finally { SL.Skins.fxOff(K); }
    }
    update0(dt) {
      this.pst = this.st;
      this.st += dt;
      if (this.maxHp > 0 && this.hp / this.maxHp < this.lowHp) this.lowHp = Math.max(0, this.hp / this.maxHp);
      for (let i = 0; i < this.cds.length; i++) if (this.cds[i] > 0) this.cds[i] = Math.max(0, this.cds[i] - dt);
      this.dashCd -= dt;
      this.inv -= dt;
      this.dropT -= dt;
      if (this.buf) { this.buf.t -= dt; if (this.buf.t <= 0) this.buf = null; }
      const I = this.in;
      I.jump = I.attack = I.dash = I.ult = false;
      I.ab = -1;
      if (this.ctrl && this.m.phase === 'fight') this.ctrl.update(dt);
      else { I.mx = 0; I.down = false; }
      this.readInput();
      this.updateStatus(dt);
      switch (this.state) {
        case 'idle': case 'run': case 'air': case 'land': case 'block':
          this.free(dt); break;
        case 'dash': this.dashUpdate(dt); break;
        case 'attack': this.attackUpdate(dt); break;
        case 'ability': this.abilityUpdate(dt); break;
        case 'hurt': case 'launched': case 'down': case 'getup': case 'frozen': case 'blockstun': case 'ko':
          this.hitUpdate(dt); break;
        default:
          this.vx = U.damp(this.vx, 0, 10, dt);
      }
      this.physics(dt);
      this.visual(dt);
    }

    readInput() {
      const I = this.in;
      if (I.ult) this.buf = { a: 'ult', t: 0.25 };
      else if (I.ab >= 0) this.buf = { a: 'ab', i: I.ab, t: 0.22 };
      else if (I.attack) this.buf = { a: 'atk', t: 0.22 };
      else if (I.dash) this.buf = { a: 'dash', t: 0.16 };
      else if (I.jump) this.buf = { a: 'jump', t: 0.14 };
    }

    addRes(n) { this.res = Math.min(5, this.res + n); this.resT = 4.5; }
    addCuts(n) { this.cuts = Math.min(6, this.cuts + n); this.bleedT = 4; if (this.bleedTick <= 0) this.bleedTick = 0.3; }
    updateStatus(dt) {
      if (this.burn > 0) {
        this.burn -= dt;
        this.burnTick -= dt;
        if (this.burnTick <= 0) {
          this.burnTick = 0.5;
          if (this.hp > 1 && this.state !== 'ko') this.hp = Math.max(1, this.hp - 5);
        }
        if (Math.random() < dt * 28) FX.flame(this.x + U.rand(-14, 14), this.y - U.rand(20, 100), 0.7, 0, -40);
      }
      if (this.chill > 0) {
        this.chill -= dt;
        if (Math.random() < dt * 18) FX.frostMist(this.x, this.y - 60, 1, 22);
      }
      // shock: crackling sparks, small damage ticks, slower and stuns last longer
      if (this.shock > 0) {
        this.shock -= dt;
        this.shockTick -= dt;
        if (this.shockTick <= 0) {
          this.shockTick = 0.45;
          if (this.hp > 1 && this.state !== 'ko') this.hp = Math.max(1, this.hp - 3);
          this.pup.flash = Math.max(this.pup.flash, 0.03);
        }
        if (Math.random() < dt * 22) FX.add({ type: 'zap', x: this.x + U.rand(-18, 18), y: this.y - U.rand(15, 110), rot: Math.random() * 6.3, len: U.rand(14, 30), life: 0.09, size: 2.5, color: '255,214,40' });
      }
      // resonance fades a few seconds after the last sound that hit
      if (this.res > 0) {
        this.resT -= dt;
        if (this.resT <= 0) { this.res = 0; }
      }
      // bleeding: every cut ticks a little damage, faster the more cuts there are
      if (this.cuts > 0) {
        this.bleedT -= dt;
        this.bleedTick -= dt;
        if (this.bleedTick <= 0) {
          this.bleedTick = 0.5;
          if (this.hp > 1 && this.state !== 'ko') this.hp = Math.max(1, this.hp - Math.max(1, Math.round(this.cuts * 1.6)));
        }
        if (Math.random() < dt * (4 + this.cuts * 3)) FX.add({ type: 'ember', x: this.x + U.rand(-12, 12), y: this.y - U.rand(30, 90), vx: U.rand(-30, 30), vy: U.rand(-60, 20), ay: 900, life: 0.5, size: U.rand(2.5, 4.5), color: '196,24,44', add: false, layer: 1 });
        if (this.bleedT <= 0) this.cuts = 0;
      }
      if (this.daze > 0) this.daze -= dt;
      if (this.sealed > 0) this.sealed -= dt;
      if (this.blind > 0) {
        this.blind -= dt;
        if (this.state === 'block') this.setState('idle', true);
      }
      if (this.mire > 0) {
        this.mire -= dt;
        // sand by default; whatever mired them can colour it (mireRGB / mireFill), until it wears off
        if (this.onGround && Math.random() < dt * 14) FX.add({ type: 'rock', x: this.x + U.rand(-16, 16), y: this.y - 2, vx: U.rand(-60, 60), vy: U.rand(-160, -60), ay: 1400, floor: 0, life: 0.4, size: U.rand(1.5, 3), color: this.mireRGB || '120,90,50', fill: this.mireFill || '#d9b46a', add: false });
        if (this.mire <= 0) this.mireRGB = this.mireFill = null;
      }
      // gravity statuses
      if (this.floatT > 0) {
        this.floatT -= dt;
        if (Math.random() < dt * 14) FX.add({ type: 'arcwave', x: this.x + U.rand(-20, 20), y: this.y + 4, rot: Math.PI / 2, len: 1.6, size: 10, size1: 34, life: 0.4, color: '150,110,255', add: false, layer: 0 });
      }
      if (this.crushT > 0) {
        this.crushT -= dt;
        if (Math.random() < dt * 20) FX.add({ type: 'line', x: this.x + U.rand(-26, 26), y: this.y - U.rand(80, 160), vy: 500, rot: Math.PI / 2, len: 26, life: 0.25, size: 3, color: '123,82,224', add: false });
      }
      // charged (a self buff): faster, and every hit carries shock
      if (this.charged > 0) {
        this.charged -= dt;
        this.ghosting = Math.max(this.ghosting, 0.05);
        if (Math.random() < dt * 30) FX.add({ type: 'zap', x: this.x + U.rand(-20, 20), y: this.y - U.rand(10, 120), rot: Math.random() * 6.3, len: U.rand(16, 34), life: 0.08, size: 2.5, color: '255,230,90' });
      }
    }
    speedMul() { return (this.crushT > 0 ? 0.65 : 1) * (this.chill > 0 ? 0.62 : 1) * (this.shock > 0 ? 0.85 : 1) * (this.charged > 0 ? 1.3 : 1) * (this.spdMult || 1) * (this.mire > 0 ? 0.6 : 1); }
    /** a flyer holding altitude right now (not knocked down, crushed or floating) */
    hovering() {
      if (!this.def.fly || this.onGround || this.m.phase !== 'fight' || this.crushT > 0 || this.floatT > 0) return false;
      return !!HOVER[this.state] || (this.state === 'ability' && !!this.ab && !!this.ab.hover);
    }

    // ---------------- free movement ----------------
    free(dt) {
      const I = this.in, b = this.buf, m = this.m;
      if (b) {
        if (b.a === 'ult' && this.canUlt()) { this.buf = null; m.startUlt(this); return; }
        if (b.a === 'ab' && this.cds[b.i] <= 0 && this.abilityOK(b.i)) { this.buf = null; this.startAbility(b.i); return; }
        if (b.a === 'atk') { this.buf = null; this.startAttack(0); return; }
        if (b.a === 'dash' && this.dashCd <= 0 && (this.onGround || this.airDashes > 0)) { this.buf = null; this.startDash(); return; }
        if (b.a === 'jump') {
          if (this.onGround && I.down && this.plat) {
            this.buf = null;
            this.dropT = 0.3;
            this.onGround = false;
            this.plat = null;
            this.vy = 120;
            this.setState('air');
          } else if (this.jumps > 0) {
            this.buf = null;
            this.doJump();
          }
        }
      }
      const spd = this.def.stats.speed * this.speedMul();
      if (this.onGround) {
        if (this.state === 'land' && this.st < 0.08) {
          this.vx = U.damp(this.vx, 0, 18, dt);
          return;
        }
        // flyers take off again as soon as they're back on their feet
        if (this.def.fly && !I.down && this.crushT <= 0 && m.phase === 'fight') {
          this.onGround = false;
          this.plat = null;
          this.vy = -520;
          this.setState('air', true);
          if (this.def.takeoffFx) this.def.takeoffFx(this);
          return;
        }
        if (I.down && this.blind <= 0) {
          this.setState('block');
          this.vx = U.damp(this.vx, 0, 18, dt);
        } else {
          this.vx = U.damp(this.vx, I.mx * spd, 14, dt);
          this.setState(Math.abs(I.mx) > 0.1 ? 'run' : 'idle');
          if (this.state === 'run' && Math.random() < dt * 8 && Math.abs(this.vx) > 200) FX.dust(this.x - this.facing * 6, this.y, 1, -U.sign(this.vx));
        }
      } else if (this.def.fly) {
        // in flight: steer freely, and guard in the air
        if (I.down && this.crushT <= 0) {
          this.setState('block');
          this.vx = U.damp(this.vx, 0, 12, dt);
        } else {
          this.vx = U.damp(this.vx, I.mx * spd, 7, dt);
          this.setState('air');
        }
      } else {
        this.vx = U.damp(this.vx, I.mx * spd, 5, dt);
        if (I.down && this.vy > -100) this.vy += 1800 * dt;
        this.setState('air');
      }
      this.face();
    }

    abilityOK(i) {
      const ab = this.def.abilities[i];
      if (ab.ground && !this.onGround) return false;
      if (this.sealed > 0) return false;
      return true;
    }

    doJump() {
      const first = this.onGround || this.jumps === this.maxJumps;
      const j = this.def.stats.jump * (first ? 1 : 0.9) * (this.chill > 0 ? 0.85 : 1) * (this.crushT > 0 ? 0.6 : 1) * (this.mire > 0 ? 0.6 : 1);
      this.vy = -j;
      this.onGround = false;
      this.plat = null;
      this.jumps--;
      if (this.in.mx) this.vx = this.in.mx * this.def.stats.speed * 1.05;
      this.setState('air', true);
      if (!first) {
        this.flipT = 0.38;
        FX.ring(this.x, this.y - 10, { r0: 8, r1: 46, life: 0.3, color: this.def.elementRGB, w: 3, flat: 0.35 });
        const E = SL.Elements[this.def.element];
        if (this.def.jumpFx) this.def.jumpFx(this);
        else if (E && E.jump) E.jump(this.x, this.y - 5);
      } else FX.dust(this.x, this.y, 4);
      Au().play('jump');
    }

    // ---------------- dash ----------------
    startDash() {
      const I = this.in;
      const dir = I.mx ? U.sign(I.mx) : this.facing;
      this.d = { dir, back: dir !== this.facing };
      this.setState('dash', true);
      this.dashAt = this.m.t;
      this.inv = 0.16;
      const D = this.def.dash || {};
      this.dashCd = (D.cd || 0.5) * (this.charged > 0 ? 0.5 : 1);
      if (!this.onGround) this.airDashes--;
      this.vy = 0;
      this.ghosting = 0.22;
      Au().play('dash');
      FX.ring(this.x, this.y - 55, { r0: 10, r1: 60, life: 0.25, color: this.def.elementRGB, w: 3, flat: 1.4 });
      if (this.onGround) FX.dust(this.x, this.y, 6, -dir);
      if (this.def.dashFx) this.def.dashFx(this);
    }
    dashUpdate(dt) {
      const D = this.def.dash || {}, dur = D.dur || 0.2;
      const k = this.st / dur;
      this.vx = this.d.dir * (D.speed || 1250) * (1 - k * k * 0.55);
      this.vy = 0;
      this.grav = 0;
      if (this.def.dashTrail) this.def.dashTrail(this, dt);
      if (this.st >= dur) {
        this.vx *= 0.35;
        this.grav = 1;
        if (this.buf && this.buf.a === 'atk') { this.buf = null; this.toFree(); this.startAttack(0); return; }
        this.toFree();
      }
    }

    // ---------------- basic combo ----------------
    startAttack(i) {
      const air = !this.onGround && !this.hovering();
      const A = air ? this.def.air : this.def.combo[i];
      this.atk = A;
      this.atkI = i;
      this.atkAir = air;
      this.d = {};
      this.face();
      this.setState('attack', true);
      if (A.lunge) this.vx = this.facing * A.lunge;
      if (air) {
        this.vy = Math.min(this.vy, 120) * 0.35;
        this.grav = A.grav === undefined ? 0.45 : A.grav;
      }
      Au().play('swing');
      if (!air && i === this.def.combo.length - 1) SL.AtkFX.windup(this);
    }
    attackUpdate(dt) {
      const A = this.atk, t = this.st;
      this.pup.set(SL.samplePose(A.keys, t, this._tmp2), 48);
      if (!this.atkAir) this.vx = U.damp(this.vx, 0, A.fric || 9, dt);
      for (let i = 0; i < A.hits.length; i++) {
        const h = A.hits[i];
        // basic: true picks the basic-attack impact; fin marks the blow that ends the string
        if (this.at(h.t)) {
          this.hitbox(Object.assign({ element: this.def.element, clash: true, basic: true, fin: !this.atkAir && this.atkI === this.def.combo.length - 1 && i === A.hits.length - 1 }, h));
          if (i === 0 && this.pup.trailOn) SL.AtkFX.whoosh(this);
        }
      }
      this.pup.trailOn = A.trail && t >= A.trailT[0] && t <= A.trailT[1] ? A.trail : null;
      if (A.fx) A.fx(this, t, dt);
      if (this.atkAir && this.onGround && t > 0.05) {
        this.grav = 1;
        this.pup.trailOn = null;
        this.setState('land', true);
        return;
      }
      if (t >= A.cancel && this.buf) {
        const b = this.buf;
        if (b.a === 'atk' && !this.atkAir && this.atkI < this.def.combo.length - 1) { this.buf = null; this.startAttack(this.atkI + 1); return; }
        if (b.a === 'ab' && this.cds[b.i] <= 0 && this.abilityOK(b.i)) { this.buf = null; this.grav = 1; this.startAbility(b.i); return; }
        if (b.a === 'ult' && this.canUlt()) { this.buf = null; this.m.startUlt(this); return; }
        if (b.a === 'dash' && this.dashCd <= 0 && (this.onGround || this.airDashes > 0)) { this.buf = null; this.grav = 1; this.startDash(); return; }
        if (b.a === 'jump' && this.jumps > 0 && t >= A.dur * 0.7) { this.buf = null; this.grav = 1; this.doJump(); return; }
      }
      if (t >= A.dur) this.toFree();
    }

    // ---------------- abilities ----------------
    startAbility(i) {
      const ab = this.def.abilities[i];
      this.ab = ab;
      this.abI = i;
      this.cds[i] = ab.cd;
      this.d = {};
      this.face();
      this.setState('ability', true);
      this.abilitiesUsed++;
      if (!ab.quiet) this.m.callout(this, ab.name); // (THE DECIDER's questions say what they are themselves)
      if (ab.start) ab.start(this, this.m);
    }
    abilityUpdate(dt) {
      const done = this.ab.update(this, this.st, dt, this.m);
      if (done) this.toFree();
    }

    /** stop whatever we were doing (got hit, ult started...) */
    interrupt() {
      if (this.state === 'ability' && this.ab && this.ab.cancel) this.ab.cancel(this, this.m);
      this.grav = 1;
      this.armor = 0;
      this.pup.trailOn = null;
      this.ghosting = 0;
      this.passThrough = false;
      this.pup.alpha = 1;
      this.m.clearHitboxes(this);
    }

    // ---------------- getting hit ----------------
    takeHit(h, src, px, py) {
      const K = SL.Skins.fxOn(src);
      try { return this.takeHit0(h, src, px, py); } finally { SL.Skins.fxOff(K); }
    }
    takeHit0(h, src, px, py) {
      const m = this.m;
      if (this.state === 'ko' || this.hp <= 0) return null;
      if (m.phase !== 'fight' && !h.force) return null;
      if (this.inv > 0 && !h.force) return null;
      // stopped time: the blows land, but nothing happens... until time resumes
      const TS = m.timeStop;
      if (TS && TS.f !== this && src === TS.f) {
        this.tsQ.push({ dmg: h.dmg || 0, x: px, y: py, kx: h.kb ? Math.abs(h.kb[0]) : 0 });
        FX.add({ type: 'star', x: px + U.rand(-10, 10), y: py + U.rand(-10, 10), size: 18, life: 0.25, color: '255,255,255', rot: Math.random() * 6, add: false });
        return 'hit';
      }
      // some fighters can turn a blow aside on their own (a passive parry)
      if (this.def.parry && !h.unblockable && !h.force) {
        const r = this.def.parry(this, h, src, m, px, py);
        if (r !== undefined) return r;
      }
      // abilities can intercept incoming hits (counters, reflects): return a result to stop here
      if (this.state === 'ability' && this.ab && this.ab.onHitTaken) {
        const r = this.ab.onHitTaken(this, h, src, m, px, py);
        if (r !== undefined) return r;
      }
      let dirX;
      if (h.kbDir === 'facing') dirX = src.facing;
      else if (typeof h.kbDir === 'number') dirX = h.kbDir;
      else if (h.kind === 'proj' && Math.abs(h.vx) > 30) dirX = U.sign(h.vx);
      else dirX = U.sign(this.x - (h.x !== undefined ? h.x : src.x)) || src.facing;
      const fromX = h.attach === src || h.kind === 'proj' ? (h.kind === 'proj' ? h.x - h.vx * 0.05 : src.x) : h.x;
      const fromSide = U.sign(fromX - this.x);
      // ---- block ----
      if ((this.state === 'block' || this.state === 'blockstun') && fromSide === this.facing && !h.unblockable && this.blind <= 0) {
        const chip = Math.max(1, Math.round(h.dmg * (h.chipK || 0.15)));
        this.hp = Math.max(1, this.hp - chip);
        if (h.res) this.addRes(h.res); // sound goes straight through a guard
        this.setState('blockstun', true);
        this.stun = 0.14 + h.dmg * 0.0016;
        this.vx = dirX * (140 + h.dmg * 3.5);
        if (h.guardBreak) {
          // heavy blows crush the guard: long blockstun, open to follow-ups
          this.stun = 0.75;
          this.vx = dirX * 420;
          m.onGuardBreak(src, this, h, px, py);
        }
        m.onBlock(src, this, h, px, py);
        return 'block';
      }
      if (h.chip) {
        // lingering hazards: small damage, no flinch, no combo
        this.hp = Math.max(1, this.hp - h.dmg);
        src.dmgDealt += h.dmg;
        if (h.burn) this.burn = Math.max(this.burn, h.burn);
        if (h.chill) this.chill = Math.max(this.chill, h.chill);
        if (h.shock) this.shock = Math.max(this.shock, h.shock);
        if (h.res) this.addRes(h.res);
        if (h.bleed) this.addCuts(h.bleed);
        this.pup.flash = 0.04;
        m.onHit(src, this, h, px, py, h.dmg, 'chip', false);
        return 'hit';
      }
      let dmg = h.dmg;
      // shatter frozen targets
      let shatter = false;
      if (this.state === 'frozen' && !h.freeze) {
        dmg *= 1.3;
        shatter = true;
        this.frozen = 0;
      }
      // (somebody who can't be staggered (steady.js) is never in hitstun: it's a combo for as long as you keep at them)
      const steady = this.noStag, inCombo = steady ? m.t - (this.sore || -9) < 0.9 : HIT[this.state] && this.state !== 'blockstun';
      if (steady) this.sore = m.t;
      // noCombo: a light rapid-fire round. It flinches, but it isn't a blow of the string: it doesn't
      // add to the combo (so it can't set off a BREAK) and isn't scaled down by one
      if (!h.noCombo || !inCombo) src.combo = inCombo ? src.combo + 1 : 1;
      if (src.combo > src.maxCombo) src.maxCombo = src.combo;
      src.comboShow = 1.4;
      const trapped = this.inLoop(src, h);
      const scale = h.noCombo || steady ? 1 : Math.max(0.55, 1 - (src.combo - 1) * 0.05);
      dmg = Math.max(1, Math.round(dmg * scale * (this.def.stats.toughness || 1) * (src.dmgMult || 1) * (this.takeMult || 1) * SL.moodK(src, 'dmg') * SL.moodK(this, 'take')));
      this.hp -= dmg;
      src.dmgDealt += dmg;
      if (src.def && src.def.onDealHit) src.def.onDealHit(src, this, h, dmg, m);
      if (this.def.onHurt) this.def.onHurt(this, src, h, dmg, m);
      if (h.burn) { this.burn = Math.max(this.burn, h.burn); this.burnTick = Math.min(this.burnTick, 0.25); if (this.chill > 0) { this.chill = 0; FX.steam(this.x, this.y - 60, 6); } }
      if (h.chill) { this.chill = Math.max(this.chill, h.chill); if (this.burn > 0) { this.burn = 0; FX.steam(this.x, this.y - 60, 6); } }
      const wasShocked = this.shock > 0;
      if (h.shock) this.shock = Math.max(this.shock, h.shock);
      if (h.res) this.addRes(h.res);
      if (h.bleed) this.addCuts(h.bleed);
      if (h.float) { this.floatT = Math.max(this.floatT, h.float); this.crushT = 0; }
      if (h.crush) { this.crushT = Math.max(this.crushT, h.crush); this.floatT = 0; }
      this.pup.flash = 0.09;
      this.hitShake = 0.14;
      if (this.hp <= 0) {
        this.hp = 0;
        this.interrupt();
        const kbx = h.kb ? h.kb[0] : 300, kby = h.kb ? h.kb[1] : -300;
        this.koLaunch(dirX * Math.max(Math.abs(kbx), 650), Math.min(kby, -650));
        m.onHit(src, this, h, px, py, dmg, 'ko', shatter);
        return 'ko';
      }
      if (steady) {
        m.onHit(src, this, h, px, py, dmg, 'armor', false);
        return 'hit';
      }
      if (h.freeze) {
        this.interrupt();
        this.frozen = h.freeze;
        this.encase = h.encase || 'ice';
        this.vx = dirX * 60;
        this.setState('frozen', true);
        m.onHit(src, this, h, px, py, dmg, 'freeze', shatter);
        return 'hit';
      }
      if (this.armor > 0 && !h.launch) {
        m.onHit(src, this, h, px, py, dmg, 'armor', shatter);
        return 'hit';
      }
      this.interrupt();
      const kbx = (h.kb ? h.kb[0] : 120) * dirX, kby = h.kb ? h.kb[1] : 0;
      if (h.launch || kby < -380 || (!this.onGround && !(this.hovering() && !h.heavy))) {
        this.launch(kbx, Math.min(kby, h.launch ? -300 : kby), h.spin);
        if (trapped) this.breakFree(src, true);
      } else {
        this.vx = kbx;
        this.setState('hurt', true);
        // hitstun shrinks the longer a combo runs, so a jab string can't loop forever
        this.stun = (h.stun || 0.3) * (wasShocked ? 1.25 : 1) * Math.max(0.5, 1 - Math.max(0, src.combo - 4) * 0.06);
        // pinned on the wall: the knockback can't move them, so it pushes the attacker back instead
        const A = m.arena, nearWall = this.x < 70 || this.x > A.width - 70;
        if (nearWall && src.onGround && src.state !== 'ult' && Math.abs(kbx) > 0) src.vx = -U.sign(kbx) * Math.max(Math.abs(src.vx), Math.min(520, Math.abs(kbx) * 0.9 + 140));
        // combo breaker: a long ground string (not an ultimate) and they burst free
        if (trapped) this.breakFree(src, true);
        else if (src.combo >= 10 && src.state !== 'ult' && !h.daze && !h.noCombo && !this.looper(src)) this.breakFree(src);
        this.hurtAlt = !this.hurtAlt;
        if (h.daze) {
          this.stun = Math.max(this.stun, h.daze);
          this.daze = this.stun;
          FX.text(this.x, this.y - 150, 'DAZED!', '#ffd1ea', 32);
        }
      }
      m.onHit(src, this, h, px, py, dmg, 'hit', shatter);
      return 'hit';
    }

    /** SIKLE, with you at the controls, is the only one allowed to dash back in for as long as he likes */
    looper(src) { return !!src.def.dashLoop && this.m.player === src; }
    /** a few punches, dash, the same punches again... The combo count alone can't stop that: it starts over whenever they
        get loose for an instant, and it never breaks anybody in the air. So whoever is on the receiving end remembers the
        whole string until they've been left alone for a moment (or hit back). True: they've had enough of it.
        One dash back in is a combo; the second one is a loop */
    inLoop(src, h) {
      const t = this.m.t;
      let L = this.strung;
      if (!L || L.by !== src || t - L.t > 0.75) L = this.strung = { by: src, n: 0, dash: 0, t };
      L.t = t;
      if (src.strung && src.strung.by === this) src.strung = null;
      if (h.noCombo || h.daze || src.state === 'ult' || this.noBreak || !(h.basic || src.state === 'attack')) return false;
      L.n++;
      if (src.dashAt !== undefined) { if (L.n > 1 && t - src.dashAt < 0.7) L.dash++; src.dashAt = undefined; }
      return !this.looper(src) && (L.dash >= 2 || L.n >= (this.onGround ? 10 : 16));
    }
    /** they burst free, and whoever had them is shoved off. hard: knocked off balance too, so it can't just start again */
    breakFree(src, hard) {
      const away = U.sign(src.x - this.x || -this.facing);
      this.strung = null;
      this.inv = Math.max(this.inv, 0.45);
      if (this.state === 'launched') { this.spin = this.spinV = 0; this.toFree(); this.vx = -away * 260; this.vy = -320; this.jumps = Math.max(1, this.jumps); } else { this.stun = 0.08; this.vx = 0; }
      if (hard && (src.state === 'attack' || src.state === 'dash' || src.isFree())) { src.interrupt(); src.buf = null; src.setState('hurt', true); src.stun = 0.22; }
      src.vx = away * 440;
      src.dashCd = Math.max(src.dashCd, 0.35);
      src.combo = 0;
      FX.text(this.x, this.y - 150, 'BREAK!', '#ffffff', 34);
      FX.ring(this.x, this.y - 60, { r0: 10, r1: 90, life: 0.25, color: '255,255,255', w: 5 });
    }

    launch(vx, vy, spin) {
      this.vx = vx;
      this.vy = vy;
      this.onGround = false;
      this.plat = null;
      this.bounced = false;
      this.spin = 0;
      this.spinV = spin ? U.sign(vx) * this.facing * spin : 0;
      this.setState('launched', true);
    }
    /** time resumes: every blow from the stopped time lands at once */
    releaseTS(src) {
      const q = this.tsQ;
      if (!q.length) return;
      let dmg = 0, kx = 0, x = 0, y = 0;
      for (const e of q) { dmg += e.dmg; kx = Math.max(kx, e.kx); x += e.x; y += e.y; }
      this.tsQ = [];
      const n = q.length, dir = U.sign(this.x - src.x) || src.facing;
      this.inv = 0;
      if (this.state === 'frozen') this.toFree();
      FX.hitSpark(x / n, y / n, dir, '255,255,255', 2.2);
      for (let i = 0; i < Math.min(n, 12); i++) FX.add({ type: 'star', x: x / n + U.rand(-50, 50), y: y / n + U.rand(-60, 60), size: 30, life: 0.2, color: '255,255,255', rot: Math.random() * 6, add: false });
      // a guard that was up when time stopped still holds, as long as the blows came from in front,
      // but that many blows at once crush it
      const guard = (this.state === 'block' || this.state === 'blockstun') && U.sign(src.x - this.x) === this.facing;
      const res = this.takeHit({ dmg, kb: [Math.max(620, kx * 1.3), -720], launch: true, heavy: true, unblockable: !guard, guardBreak: guard, chipK: 0.35, stun: 0.7, kbDir: dir, element: src.def.element, x: guard ? src.x : x / n, y: y / n, force: true, clash: false }, src, x / n, y / n);
      if (res === 'block') FX.text(this.x, this.y - 170, 'GUARDED!', '#ffffff', 34);
      else if (n >= 4) FX.text(this.x, this.y - 170, n + ' HITS AT ONCE!', '#ffffff', 34);
    }

    koLaunch(vx, vy) {
      this.vx = vx;
      this.vy = vy;
      this.onGround = false;
      this.plat = null;
      this.bounced = false;
      this.spin = 0;
      this.spinV = U.sign(vx) * this.facing * 9;
      this.setState('ko', true);
      this.koGround = false;
    }

    hitUpdate(dt) {
      switch (this.state) {
        case 'hurt':
          this.vx = U.damp(this.vx, 0, 7, dt);
          if (this.st >= this.stun) this.toFree();
          break;
        case 'blockstun':
          this.vx = U.damp(this.vx, 0, 9, dt);
          if (this.st >= this.stun) this.setState(this.in.down ? 'block' : 'idle', true);
          break;
        case 'launched':
          this.spin += this.spinV * dt;
          break;
        case 'down':
          this.vx = U.damp(this.vx, 0, 8, dt);
          if (this.st >= 0.5) { this.setState('getup', true); this.inv = 0.5; }
          break;
        case 'getup':
          this.vx = 0;
          if (this.st >= 0.26) this.toFree();
          break;
        case 'frozen':
          this.vx = U.damp(this.vx, 0, 6, dt);
          this.frozen -= dt;
          if (this.frozen <= 0) {
            const EN = SL.Encase[this.encase];
            if (EN && EN.out) EN.out(this);
            else if (this.encase === 'stone') { FX.rockBurst(this.x, this.y - 55, 14, 380, 1, this.y); Au().play('crumble', 0.7); }
            else { FX.iceBurst(this.x, this.y - 55, 14, 300); Au().play('shatter', 0.6); }
            this.inv = 0.25;
            this.toFree();
          }
          break;
        case 'ko':
          if (!this.onGround) this.spin += this.spinV * dt;
          else this.vx = U.damp(this.vx, 0, 5, dt);
          break;
      }
    }

    // ---------------- physics ----------------
    physics(dt) {
      const A = this.m.arena;
      if (this.hovering()) {
        // wings: ease toward the chosen altitude instead of falling
        const tv = U.clamp((this.hoverY - this.y) * 3.4, -560, 560);
        this.vy = U.damp(this.vy, tv, this.state === 'hurt' ? 3 : 4.5, dt);
        if (Math.abs(this.y - this.hoverY) < 50) { this.jumps = this.maxJumps; this.airDashes = (this.def.dash && this.def.dash.air) || 1; }
      } else if (!this.onGround) {
        const gm = (this.floatT > 0 ? 0.2 : 1) * (this.crushT > 0 ? 2 : 1);
        this.vy += GRAV * this.grav * gm * dt;
        if (this.vy > 1700) this.vy = 1700;
        if (this.floatT > 0 && this.vy > 260) this.vy = 260;
      }
      const oy = this.y;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      let landed = false;
      if (this.vy >= 0 && !this.onGround) {
        if (this.y >= 0) { this.y = 0; landed = true; this.plat = null; }
        else if (this.dropT <= 0) {
          for (const p of A.platforms) {
            if (oy <= p.y + 2 && this.y >= p.y && this.x > p.x - 12 && this.x < p.x + p.w + 12) {
              this.y = p.y;
              landed = true;
              this.plat = p;
              break;
            }
          }
        }
      }
      if (landed) {
        const vyb = this.vy;
        this.onGround = true;
        this.vy = 0;
        this.onLand(vyb);
      } else if (this.onGround) {
        // (an ultimate or a kill that put them somewhere else lets go of the platform)
        if (this.plat && Math.abs(this.y - this.plat.y) > 6) this.plat = null;
        if (this.plat && (this.plat.gone || this.x < this.plat.x - 12 || this.x > this.plat.x + this.plat.w + 12)) {
          this.onGround = false;
          this.plat = null;
          if (this.isFree()) this.setState('air');
        }
        if (!this.plat && this.onGround) this.y = 0;
      }
      const L = 26, R = A.width - 26;
      if (this.x < L || this.x > R) {
        const side = this.x < L ? -1 : 1;
        this.x = side < 0 ? L : R;
        if ((this.state === 'launched' || this.state === 'ko') && Math.abs(this.vx) > 650 && !this.wallHit) {
          this.wallHit = true;
          this.vx = -this.vx * 0.4;
          this.vy = Math.min(this.vy, -350);
          this.m.onWallSplat(this, side);
        } else if (U.sign(this.vx) === side) this.vx = 0;
      }
    }

    onLand(vy) {
      // stage terrain: slammed down onto a crate hard enough, they go straight through it
      if (this.plat && this.plat.prop && this.m.terrain && this.m.terrain.landed(this, vy)) return;
      this.jumps = this.maxJumps;
      this.airDashes = (this.def.dash && this.def.dash.air) || 1;
      this.flipT = 0;
      this.wallHit = false;
      const s = this.state;
      if (s === 'air' && this.def.bouncy && vy > 520) {
        // bouncy fighters spring back up off hard landings
        this.onGround = false;
        this.vy = -vy * 0.52;
        this.flipT = 0;
        FX.dust(this.x, this.y, 4);
        if (this.def.bounceFx) this.def.bounceFx(this);
        return;
      }
      if (s === 'air') {
        this.setState('land', true);
        if (vy > 400) { FX.dust(this.x, this.y, 5); Au().play('land'); }
      } else if (s === 'launched' || s === 'ko') {
        if (vy > 650 && !this.bounced) {
          this.bounced = true;
          this.vy = -vy * 0.32;
          this.vx *= 0.6;
          this.onGround = false;
          FX.dust(this.x, this.y, 10);
          this.m.cam.shake(6);
          Au().play('land');
        } else if (s === 'ko') {
          this.koGround = true;
          this.spin = 0;
          FX.dust(this.x, this.y, 8);
        } else {
          this.setState('down', true);
          this.spin = 0;
          FX.dust(this.x, this.y, 8);
          Au().play('land');
        }
      } else if (s === 'frozen') {
        FX.dust(this.x, this.y, 4);
      }
    }

    // ---------------- helpers for ability scripts ----------------
    pose(p, k) { this.pup.set(p, k || 30); }
    keys(keys, t, k) { this.pup.set(SL.samplePose(keys, t, this._tmp2), k || 45); }
    hitbox(o) {
      const h = Object.assign({ owner: this, attach: this, flip: true, life: 0.08, kbDir: 'facing', element: this.def.element }, o);
      const k = this.size || 1;
      // reach scales fully; height only partly, so a big fighter's blows still land on a normal-sized foe
      if (k !== 1 && h.attach === this && !h.noSize) { h.ox = (h.ox || 0) * k; h.oy = (h.oy || 0) * (1 + (k - 1) * 0.35); h.hw *= k; h.hh *= k; }
      return this.m.addHitbox(this.empower(h));
    }
    proj(o) { return this.m.addEnt(new Projectile(this.empower(Object.assign({ owner: this, element: this.def.element }, o)))); }
    /** while charged, every hit also shocks and hits a little harder */
    empower(o) {
      if (this.charged > 0 && o.dmg) {
        o.shock = Math.max(o.shock || 0, 1.6);
        o.dmg = Math.round(o.dmg * 1.1);
      }
      return o;
    }
    ghost(t) { this.ghosting = Math.max(this.ghosting, t); }
    /** world position of a point relative to the fighter (x mirrored by facing) */
    rel(ox, oy) { return { x: this.x + ox * this.facing, y: this.y + oy }; }

    // ---------------- animation ----------------
    visual(dt) {
      const p = this.pup, d = this.def, P = SL.POSES, DP = d.poses || {};
      const tmp = this._tmp;
      const T = this.m.t;
      let grounded = this.onGround;
      if (SL.Guards) SL.Guards.tick(this, dt);
      switch (this.state) {
        case 'idle': {
          SL.copyPose(tmp, DP.idle || P.idle);
          const br = Math.sin(T * 3 + this.side * 2);
          tmp[0] += br * 0.03; tmp[3] += br * 0.08; tmp[5] += br * 0.06;
          const bounce = 0.5 + 0.5 * Math.sin(T * (d.bounce || 6) + this.side);
          tmp[7] -= 0.16 * bounce; tmp[9] -= 0.12 * bounce; tmp[6] += 0.05 * bounce;
          p.set(tmp, 14);
          break;
        }
        case 'run': {
          const sp = Math.abs(this.vx) / d.stats.speed;
          const back = U.sign(this.vx) !== this.facing;
          this.runPh += dt * 13 * U.clamp(sp, 0.4, 1.2) * (back ? -0.8 : 1);
          SL.runPose(tmp, this.runPh, back ? 0.55 : 1);
          if (back) { tmp[0] = -0.08; tmp[2] = 0.9; tmp[3] = 1.6; tmp[4] = 0.5; tmp[5] = 1.8; }
          else if (DP.runArms) { tmp[2] = DP.runArms[0]; tmp[3] = DP.runArms[1]; tmp[4] = DP.runArms[2]; tmp[5] = DP.runArms[3]; }
          p.set(tmp, 22);
          break;
        }
        case 'air': {
          if (d.fly && DP.fly && this.hovering()) {
            // flying: a gentle bob, leaning into the direction of travel
            SL.copyPose(tmp, this.vy < -350 ? DP.flyUp || DP.fly : DP.fly);
            const lean = U.clamp(this.vx / d.stats.speed, -1, 1) * this.facing;
            tmp[0] += lean * 0.35;
            tmp[12] += Math.sin(T * 4 + this.side) * 4;
            p.set(tmp, 12);
            this.flipT = 0;
            break;
          }
          if (this.flipT > 0) {
            this.flipT -= dt;
            SL.copyPose(tmp, P.jump);
            tmp[6] = 1.6; tmp[7] = -2.3; tmp[8] = 1.3; tmp[9] = -2.2; tmp[0] = 0.4;
            tmp[10] = (1 - Math.max(0, this.flipT) / 0.38) * Math.PI * 2;
            p.set(tmp, 60);
          } else p.set(this.vy < -150 ? P.jump : P.fall, 10);
          break;
        }
        case 'land': p.set(P.land, 30); break;
        case 'block': case 'blockstun': if (!SL.Guards || !SL.Guards.pose(this, dt)) p.set(DP.block || P.block, 28); break;
        case 'hurt': p.set(this.hurtAlt ? P.hurt2 : P.hurt, 32); break;
        case 'launched': case 'ko': {
          if (this.state === 'ko' && this.onGround) { p.set(P.down, 10); break; }
          SL.copyPose(tmp, P.launched);
          tmp[10] = this.spin;
          p.set(tmp, 22);
          grounded = false;
          break;
        }
        case 'down': p.set(P.down, 12); break;
        case 'getup': p.set(P.getup, 16); break;
        case 'frozen': p.k = 0; break;
        case 'dash': p.set(this.d.back ? P.backdash : DP.dash || P.dash, 34); break;
        case 'victory': {
          if (d.victory) d.victory(this, tmp, this.st, dt);
          else SL.copyPose(tmp, P.stand);
          p.set(tmp, 10);
          break;
        }
        case 'intro': {
          if (d.intro) d.intro(this, tmp, this.st, dt);
          else SL.copyPose(tmp, DP.idle || P.idle);
          p.set(tmp, 12);
          break;
        }
      }
      if (this.state === 'frozen') grounded = this.onGround;
      p.place(this.x, this.y, this.facing, grounded);
      p.update(dt);
      if (this.state === 'attack' && p.trailOn) SL.AtkFX.shed(this, dt);
      // afterimages
      if (this.ghosting > 0) {
        this.ghosting -= dt;
        this.ghostT -= dt;
        if (this.ghostT <= 0) {
          this.ghostT = 0.028;
          // def.ghostCol(f) can give every afterimage its own colour (a rainbow, say); def.ghostLife how long they last
          this.ghosts.push({ J: SL.snapJ(p.J), t: 0, col: d.ghostCol ? d.ghostCol(this) : null, life: d.ghostLife || 0.24 });
        }
      }
      for (let i = this.ghosts.length - 1; i >= 0; i--) {
        this.ghosts[i].t += dt;
        if (this.ghosts[i].t > this.ghosts[i].life) this.ghosts.splice(i, 1);
      }
      if (this.hitShake > 0) this.hitShake -= dt;
      if (this.comboShow > 0) this.comboShow -= dt;
      // aura grows when the ultimate is ready
      const tgtGlow = this.ultUnlocked() ? 0.75 + 0.25 * Math.sin(T * 6) : 0.3;
      p.glow = U.damp(p.glow, this.state === 'ult' ? 1.2 : tgtGlow, 4, dt);
      p.eyeGlow = this.ultUnlocked() || this.state === 'ult' ? 2 : 1;
      if (d.ambient) d.ambient(this, dt);
    }

    draw(ctx) {
      const kv = this.kv;
      if (kv && kv.hide) return;
      ctx.save();
      if (this.hitShake > 0 || (kv && kv.shake)) ctx.translate(U.rand(-3, 3) * (kv && kv.shake || 1), U.rand(-2, 2) * (kv && kv.shake || 1));
      if (this.ghosts.length) {
        ctx.globalCompositeOperation = 'source-over';
        for (const g of this.ghosts) SL.drawSil(ctx, g.J, g.col || this.def.ghostColor, this.def.ghostW || 4, (this.def.ghostA || 0.5) * (1 - g.t / g.life), !!this.def.blade);
        ctx.globalCompositeOperation = 'source-over';
      }
      if (SL.Guards) SL.Guards.draw(ctx, this, 'back');
      if (kv) drawKilled(ctx, this, kv);
      else this.pup.draw(ctx);
      // frozen in stopped time: grey, with every blow that has landed marked on the body
      const TS = this.m.timeStop;
      if (TS && TS.f !== this) {
        this.pup.draw(ctx, { sil: '#8f8f96', alpha: 0.55 });
        ctx.lineJoin = 'round';
        for (let i = 0; i < this.tsQ.length; i++) {
          const q = this.tsQ[i], r = 9 + (i % 3) * 3, a0 = i * 1.7;
          ctx.beginPath();
          for (let j = 0; j < 12; j++) { const a = a0 + (j / 12) * Math.PI * 2, rr = j % 2 ? r * 0.45 : r; ctx.lineTo(q.x + Math.cos(a) * rr, q.y + Math.sin(a) * rr); }
          ctx.closePath();
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
          ctx.fill(); ctx.stroke();
        }
      }
      const EN = this.state === 'frozen' && SL.Encase[this.encase];
      if (EN) EN.draw(ctx, this);
      else if (this.state === 'frozen' && this.encase === 'stone') drawStoneBlock(ctx, this);
      else if (this.state === 'frozen' || (this.state === 'ultVictim' && this.iced)) drawIceBlock(ctx, this);
      if (this.state === 'ultVictim' && this.stoned) drawStoneBlock(ctx, this);
      if (SL.Guards && SL.Guards.of(this)) SL.Guards.draw(ctx, this, 'front');
      else if (this.state === 'block' || this.state === 'blockstun') drawBarrier(ctx, this);
      if (this.res > 0 || this.cuts > 0 || this.daze > 0 || this.sealed > 0 || this.blind > 0) drawStatus(ctx, this);
      if (this.def.overlay) {
        const flt = SL.Skins.filterOf(this);
        if (flt) { ctx.save(); ctx.filter = flt; this.def.overlay(ctx, this); ctx.restore(); } else this.def.overlay(ctx, this);
      }
      ctx.restore();
    }
  }
  SL.Fighter = Fighter;

  /** clip a convex polygon by the half-plane n·(p - c) * sgn >= 0 */
  function clipPoly(poly, cx, cy, nx, ny, sgn) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const A = poly[i], B = poly[(i + 1) % poly.length];
      const da = ((A[0] - cx) * nx + (A[1] - cy) * ny) * sgn, db = ((B[0] - cx) * nx + (B[1] - cy) * ny) * sgn;
      if (da >= 0) out.push(A);
      if ((da >= 0) !== (db >= 0)) { const u = da / (da - db); out.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]); }
    }
    return out;
  }
  /**
   * a fighter being finished off by a kill animation. kv: { alpha, sil, silA (tint over the body),
   * cuts: [angles] + sep/rot (cut into pieces), sx/sy/rot (squash around cx,cy), slices (horizontal shimmer) }
   */
  function drawKilled(ctx, f, kv) {
    const pup = f.pup, J = pup.J, a = kv.alpha === undefined ? 1 : kv.alpha;
    if (a <= 0.01) return;
    const cx = kv.cx !== undefined ? kv.cx : f.x, cy = kv.cy !== undefined ? kv.cy : f.y - 58;
    const body = () => {
      pup.draw(ctx, { alpha: a, noHead: !!kv.headless });
      if (kv.sil && kv.silA > 0) pup.draw(ctx, { sil: kv.sil, alpha: a * Math.min(1, kv.silA) });
    };
    ctx.save();
    if (kv.sx !== undefined || kv.rot) {
      ctx.translate(cx, cy);
      if (kv.rot) ctx.rotate(kv.rot);
      ctx.scale(kv.sx === undefined ? 1 : kv.sx, kv.sy === undefined ? 1 : kv.sy);
      if (kv.rot) ctx.rotate(-kv.rot);
      ctx.translate(-cx, -cy);
    }
    if (kv.cuts && kv.cuts.length) {
      const n = kv.cuts.length, N = kv.cuts.map((ang) => [Math.cos(ang), Math.sin(ang)]);
      for (let m = 0; m < 1 << n; m++) {
        let poly = [[cx - 600, cy - 600], [cx + 600, cy - 600], [cx + 600, cy + 600], [cx - 600, cy + 600]];
        let ox = 0, oy = 0, r = 0;
        for (let i = 0; i < n; i++) {
          const sg = m & (1 << i) ? 1 : -1;
          poly = clipPoly(poly, cx, cy, N[i][0], N[i][1], sg);
          ox += N[i][0] * sg * (kv.sep || 0);
          oy += N[i][1] * sg * (kv.sep || 0);
          r += sg * (kv.prot || 0) * (i % 2 ? -1 : 1);
        }
        if (poly.length < 3) continue;
        ctx.save();
        // pieces below the centre stay put on the floor; upper pieces slide and drop
        const drop = oy < 0 ? (kv.drop || 0) : 0;
        ctx.translate(ox, oy + drop);
        ctx.translate(cx, cy); ctx.rotate(r); ctx.translate(-cx, -cy);
        ctx.beginPath();
        poly.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
        ctx.closePath();
        ctx.clip();
        body();
        ctx.restore();
      }
    } else if (kv.slices) {
      const top = J.head.y - 30, bot = Math.max(J.fF.y, J.fB.y) + 10, h = 7, t = f.m.t;
      for (let y = top, i = 0; y < bot; y += h, i++) {
        ctx.save();
        ctx.beginPath(); ctx.rect(f.x - 300, y, 600, h); ctx.clip();
        ctx.translate(Math.sin(i * 1.7 + t * 40) * kv.slices, 0);
        body();
        ctx.restore();
      }
    } else body();
    ctx.restore();
  }

  /** resonance pips (pink sound rings round the head), cut marks (red slashes) and daze stars */
  function drawStatus(ctx, f) {
    const J = f.pup.J, t = f.m.t;
    ctx.save();
    ctx.lineCap = 'round';
    if (f.res > 0) {
      const fade = Math.min(1, f.resT / 0.6);
      for (let i = 0; i < f.res; i++) {
        const a = t * 2.4 + (i / f.res) * Math.PI * 2;
        const x = J.head.x + Math.cos(a) * 26, y = J.head.y - 6 + Math.sin(a) * 8;
        const r = 5 + 1.5 * Math.sin(t * 12 + i);
        ctx.globalAlpha = fade * (Math.sin(a) < 0 ? 0.55 : 1);
        ctx.strokeStyle = '#1c1b1f';
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ff5fb0';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      }
      if (f.res >= 3) {
        ctx.globalAlpha = fade * (0.25 + 0.2 * Math.sin(t * 16));
        ctx.strokeStyle = '#ff5fb0';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(f.x, f.y - 56, 40 + f.res * 3, 70 + f.res * 3, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    if (f.cuts > 0) {
      // short red gashes across the body, one per cut
      const fade = Math.min(1, f.bleedT / 0.5);
      ctx.globalAlpha = fade;
      const pts = [[J.neck, J.hip, 0.3], [J.neck, J.hip, 0.65], [J.sh, J.eF, 0.5], [J.hip, J.kF, 0.5], [J.sh, J.eB, 0.6], [J.hip, J.kB, 0.4]];
      for (let i = 0; i < f.cuts; i++) {
        const q = pts[i], x = U.lerp(q[0].x, q[1].x, q[2]), y = U.lerp(q[0].y, q[1].y, q[2]);
        const d = i % 2 ? 1 : -1;
        ctx.strokeStyle = '#1c1b1f';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x - 7, y - 6 * d); ctx.lineTo(x + 7, y + 6 * d); ctx.stroke();
        ctx.strokeStyle = '#e0283d';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(x - 7, y - 6 * d); ctx.lineTo(x + 7, y + 6 * d); ctx.stroke();
      }
    }
    if (f.sealed > 0) {
      // sealed pressure points: small black-and-white marks on the body
      ctx.globalAlpha = Math.min(1, f.sealed * 2);
      const P = [[J.neck, J.hip, 0.15], [J.neck, J.hip, 0.55], [J.sh, J.eF, 0.6], [J.sh, J.eB, 0.6], [J.hip, J.kF, 0.55], [J.hip, J.kB, 0.55], [J.neck, J.head, 0.4]];
      for (const q of P) {
        const x = U.lerp(q[0].x, q[1].x, q[2]), y = U.lerp(q[0].y, q[1].y, q[2]);
        ctx.fillStyle = '#1c1b1f'; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 2.6 + Math.sin(t * 10) * 0.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (f.blind > 0) {
      // blinded: a hot white glare over the eyes, and squint marks
      const k = Math.min(1, f.blind * 3), hx = J.head.x + J.fw.x * 4 * J.s, hy = J.head.y + J.fw.y * 4 * J.s;
      ctx.globalAlpha = k * (0.55 + 0.2 * Math.sin(t * 14));
      ctx.fillStyle = '#fff6cf';
      ctx.beginPath(); ctx.arc(hx, hy, 15 * J.s, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = k;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(hx, hy, 8 * J.s, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1c1b1f'; ctx.lineWidth = 2.4;
      for (let i = 0; i < 4; i++) {
        const a = t * 1.5 + (i / 4) * Math.PI * 2, r0 = 19 * J.s, r1 = 27 * J.s;
        ctx.beginPath(); ctx.moveTo(hx + Math.cos(a) * r0, hy + Math.sin(a) * r0); ctx.lineTo(hx + Math.cos(a) * r1, hy + Math.sin(a) * r1); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (f.daze > 0 && f.isHit()) {
      ctx.globalAlpha = Math.min(1, f.daze * 3);
      for (let i = 0; i < 3; i++) {
        const a = t * 5 + (i / 3) * Math.PI * 2;
        const x = J.head.x + Math.cos(a) * 20, y = J.head.y - 20 + Math.sin(a) * 6;
        ctx.fillStyle = '#1c1b1f';
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd1ea';
        ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawIceBlock(ctx, f) {
    const J = f.pup.J;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const n of SL.JN) {
      if (n === 'tip') continue;
      const j = J[n];
      if (j.x < x0) x0 = j.x; if (j.x > x1) x1 = j.x;
      if (j.y < y0) y0 = j.y; if (j.y > y1) y1 = j.y;
    }
    x0 -= 16; x1 += 16; y0 -= 22; y1 += 6;
    const cx = (x0 + x1) / 2;
    ctx.fillStyle = 'rgba(190,226,250,0.72)';
    ctx.beginPath();
    ctx.moveTo(x0, y1);
    ctx.lineTo(x0 - 4, y0 + 20);
    ctx.lineTo(cx - 10, y0);
    ctx.lineTo(cx + 14, y0 + 8);
    ctx.lineTo(x1 + 4, y0 + 26);
    ctx.lineTo(x1, y1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3d8fd4';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0 + 8, y0 + 30); ctx.lineTo(cx - 4, y0 + 14);
    ctx.moveTo(x1 - 6, y1 - 20); ctx.lineTo(x1 - 18, y0 + 40);
    ctx.stroke();
  }

  /** rough flat rock shell around a petrified fighter */
  function drawStoneBlock(ctx, f) {
    const J = f.pup.J;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const n of SL.JN) {
      if (n === 'tip') continue;
      const j = J[n];
      if (j.x < x0) x0 = j.x; if (j.x > x1) x1 = j.x;
      if (j.y < y0) y0 = j.y; if (j.y > y1) y1 = j.y;
    }
    x0 -= 14; x1 += 14; y0 -= 18; y1 += 6;
    const cx = (x0 + x1) / 2, h = y1 - y0;
    ctx.fillStyle = 'rgba(141,116,86,0.9)';
    ctx.beginPath();
    ctx.moveTo(x0 - 4, y1);
    ctx.lineTo(x0, y0 + h * 0.55);
    ctx.lineTo(x0 + 6, y0 + h * 0.2);
    ctx.lineTo(cx - 8, y0);
    ctx.lineTo(cx + 16, y0 + 6);
    ctx.lineTo(x1 + 2, y0 + h * 0.3);
    ctx.lineTo(x1 + 6, y0 + h * 0.7);
    ctx.lineTo(x1, y1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1c1b1f';
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // cracks and a lighter facet
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 4, y0 + 8); ctx.lineTo(cx + 4, y0 + h * 0.3); ctx.lineTo(cx - 6, y0 + h * 0.5);
    ctx.moveTo(x0 + 4, y0 + h * 0.7); ctx.lineTo(x0 + 16, y0 + h * 0.62);
    ctx.stroke();
    ctx.fillStyle = 'rgba(190,168,136,0.8)';
    ctx.beginPath();
    ctx.moveTo(x0 + 8, y0 + h * 0.25); ctx.lineTo(cx - 10, y0 + 6); ctx.lineTo(cx - 14, y0 + h * 0.3);
    ctx.closePath();
    ctx.fill();
  }

  function drawBarrier(ctx, f) {
    const cx = f.x + f.facing * 26, cy = f.y - 56;
    const a = f.state === 'blockstun' ? 0.9 : 0.45 + 0.1 * Math.sin(f.m.t * 10);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.translate(cx, cy);
    ctx.scale(f.facing, 1);
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgb(' + f.def.elementRGB + ')';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-20, 0, 58, -1.0, 1.0);
    ctx.stroke();
    ctx.globalAlpha = a * 0.35;
    ctx.fillStyle = 'rgb(' + f.def.elementRGB + ')';
    ctx.beginPath();
    ctx.arc(-20, 0, 58, -1.0, 1.0);
    ctx.arc(-20, 0, 44, 1.0, -1.0, true);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ---------------------------------------------------------------
  /** Generic projectile. Hit params (dmg, kb, stun, launch, burn, chill, freeze...) live on the object. */
  class Projectile {
    constructor(o) {
      this.kind = 'proj';
      this.r = 10;
      this.life = 1.6;
      this.t = 0;
      this.vx = 0; this.vy = 0;
      this.gravity = 0;
      this.homing = 0;
      this.clashable = true;
      this.pierce = false;
      this.dead = false;
      this.layer = 'front';
      this.groundDie = true;
      Object.assign(this, o);
      this.hit = new Map();
    }
    update(dt, m) {
      this.t += dt;
      if (this.homing && this.target && this.target.hp > 0) {
        const tc = this.target.center();
        const want = Math.atan2(tc.y - this.y, tc.x - this.x);
        const cur = Math.atan2(this.vy, this.vx);
        const sp = Math.hypot(this.vx, this.vy);
        const na = cur + U.clamp(U.wrapAngle(want - cur), -this.homing * dt, this.homing * dt);
        this.vx = Math.cos(na) * sp;
        this.vy = Math.sin(na) * sp;
      }
      this.vy += this.gravity * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.onUpdate) this.onUpdate(this, dt, m);
      if (this.dead) return;
      if (this.groundDie && this.y >= -2) { this.y = -2; this.die(m, 'ground'); return; }
      if (this.x < -80 || this.x > m.arena.width + 80 || this.t >= this.life) { this.die(m, 'expire'); return; }
      if (m.phase !== 'fight' || this.harmless) return;
      const o = m.opp(this.owner);
      if (!this.hit.has(o)) {
        const touch = (hb) => {
          if (!hb) return false;
          const cx = U.clamp(this.x, hb.x - hb.hw, hb.x + hb.hw), cy = U.clamp(this.y, hb.y - hb.hh, hb.y + hb.hh);
          const dx = this.x - cx, dy = this.y - cy;
          return dx * dx + dy * dy <= this.r * this.r;
        };
        // a spirit standing out in front of its user can be struck too: the blow lands on the user
        let alt = null, hit = touch(o.hurtbox());
        if (!hit) { alt = o.altHurt(); hit = touch(alt); if (!hit) alt = null; }
        if (o.hurtList) { hit = false; alt = null; for (const r of o.hurtList()) if (touch(r)) { hit = true; alt = r; break; } }
        if (hit) {
          o.hitAlt = alt;
          const res = o.takeHit(this, this.owner, this.x, this.y);
          o.hitAlt = null;
          if (res) {
            this.hit.set(o, m.t);
            if (this.onHit) this.onHit(this, o, res, m);
            if (!this.pierce) { this.die(m, 'hit'); return; }
          }
        }
      }
      if (this.clashable) {
        for (const e of m.ents) {
          if (e === this || e.dead || e.kind !== 'proj' || !e.clashable || e.owner === this.owner) continue;
          const dx = e.x - this.x, dy = e.y - this.y, rr = e.r + this.r;
          if (dx * dx + dy * dy < rr * rr) { m.projClash(this, e); break; }
        }
      }
    }
    die(m, why) {
      if (this.dead) return;
      this.dead = true;
      if (this.onDie) this.onDie(this, m, why);
    }
    draw(ctx, m) { if (this.render) this.render(ctx, this, m); }
  }
  SL.Projectile = Projectile;

})();
