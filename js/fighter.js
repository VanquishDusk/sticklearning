/* Stick Legends — fighter core: movement, combat states, hit reactions, projectiles */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX;
  const Au = () => SL.Audio;

  const GRAV = 2700;
  SL.ULT_HP = 0.5; // ultimate unlocks at or below 50% HP, once per match

  const HIT = { hurt: 1, launched: 1, down: 1, getup: 1, frozen: 1, blockstun: 1, ultVictim: 1, ko: 1 };
  const FREE = { idle: 1, run: 1, air: 1, land: 1, block: 1 };
  SL.HITSTATES = HIT;
  SL.FREESTATES = FREE;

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
      this.jumps = 2;
      this.airDashes = 1;
      this.state = 'intro';
      this.st = 0; this.pst = 0;
      this.cds = def.abilities.map(() => 0);
      this.dashCd = 0;
      this.ultUsed = false;
      this.burn = 0; this.burnTick = 0; this.chill = 0; this.frozen = 0;
      this.inv = 0; this.stun = 0; this.armor = 0; this.grav = 1;
      this.combo = 0; this.comboShow = 0; this.maxCombo = 0;
      this.dmgDealt = 0; this.abilitiesUsed = 0;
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

    hurtbox() {
      const s = this.state;
      if (s === 'down' || (s === 'ko' && this.onGround)) return { x: this.x, y: this.y - 16, hw: 42, hh: 16 };
      if (s === 'block' || s === 'blockstun' || s === 'land' || s === 'getup') return { x: this.x, y: this.y - 50, hw: 18, hh: 50 };
      return { x: this.x, y: this.y - 56, hw: 17, hh: 56 };
    }
    center() { return { x: this.x, y: this.y - 58 }; }

    // ---------------- per-frame ----------------
    update(dt) {
      this.pst = this.st;
      this.st += dt;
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
      const spd = this.def.stats.speed * (this.chill > 0 ? 0.62 : 1);
      if (this.onGround) {
        if (this.state === 'land' && this.st < 0.08) {
          this.vx = U.damp(this.vx, 0, 18, dt);
          return;
        }
        if (I.down) {
          this.setState('block');
          this.vx = U.damp(this.vx, 0, 18, dt);
        } else {
          this.vx = U.damp(this.vx, I.mx * spd, 14, dt);
          this.setState(Math.abs(I.mx) > 0.1 ? 'run' : 'idle');
          if (this.state === 'run' && Math.random() < dt * 8 && Math.abs(this.vx) > 200) FX.dust(this.x - this.facing * 6, this.y, 1, -U.sign(this.vx));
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
      return true;
    }

    doJump() {
      const first = this.onGround || this.jumps === 2;
      const j = this.def.stats.jump * (first ? 1 : 0.9) * (this.chill > 0 ? 0.85 : 1);
      this.vy = -j;
      this.onGround = false;
      this.plat = null;
      this.jumps--;
      if (this.in.mx) this.vx = this.in.mx * this.def.stats.speed * 1.05;
      this.setState('air', true);
      if (!first) {
        this.flipT = 0.38;
        FX.ring(this.x, this.y - 10, { r0: 8, r1: 46, life: 0.3, color: this.def.elementRGB, w: 3, flat: 0.35 });
        if (this.def.element === 'fire') FX.fireBurst(this.x, this.y - 5, 6, 120, 0.6);
        else FX.iceBurst(this.x, this.y - 5, 5, 140, 0.5);
      } else FX.dust(this.x, this.y, 4);
      Au().play('jump');
    }

    // ---------------- dash ----------------
    startDash() {
      const I = this.in;
      const dir = I.mx ? U.sign(I.mx) : this.facing;
      this.d = { dir, back: dir !== this.facing };
      this.setState('dash', true);
      this.inv = 0.16;
      this.dashCd = 0.5;
      if (!this.onGround) this.airDashes--;
      this.vy = 0;
      this.ghosting = 0.22;
      Au().play('dash');
      FX.ring(this.x, this.y - 55, { r0: 10, r1: 60, life: 0.25, color: this.def.elementRGB, w: 3, flat: 1.4 });
      if (this.onGround) FX.dust(this.x, this.y, 6, -dir);
      if (this.def.dashFx) this.def.dashFx(this);
    }
    dashUpdate(dt) {
      const k = this.st / 0.2;
      this.vx = this.d.dir * 1250 * (1 - k * k * 0.55);
      this.vy = 0;
      this.grav = 0;
      if (this.def.dashTrail) this.def.dashTrail(this, dt);
      if (this.st >= 0.2) {
        this.vx *= 0.35;
        this.grav = 1;
        if (this.buf && this.buf.a === 'atk') { this.buf = null; this.toFree(); this.startAttack(0); return; }
        this.toFree();
      }
    }

    // ---------------- basic combo ----------------
    startAttack(i) {
      const air = !this.onGround;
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
    }
    attackUpdate(dt) {
      const A = this.atk, t = this.st;
      this.pup.set(SL.samplePose(A.keys, t, this._tmp2), 48);
      if (!this.atkAir) this.vx = U.damp(this.vx, 0, A.fric || 9, dt);
      for (const h of A.hits) {
        if (this.at(h.t)) this.hitbox(Object.assign({ element: this.def.element, clash: true }, h));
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
      this.m.callout(this, ab.name);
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
      const m = this.m;
      if (this.state === 'ko' || this.hp <= 0) return null;
      if (m.phase !== 'fight' && !h.force) return null;
      if (this.inv > 0 && !h.force) return null;
      let dirX;
      if (h.kbDir === 'facing') dirX = src.facing;
      else if (typeof h.kbDir === 'number') dirX = h.kbDir;
      else if (h.kind === 'proj' && Math.abs(h.vx) > 30) dirX = U.sign(h.vx);
      else dirX = U.sign(this.x - (h.x !== undefined ? h.x : src.x)) || src.facing;
      const fromX = h.attach === src || h.kind === 'proj' ? (h.kind === 'proj' ? h.x - h.vx * 0.05 : src.x) : h.x;
      const fromSide = U.sign(fromX - this.x);
      // ---- block ----
      if ((this.state === 'block' || this.state === 'blockstun') && fromSide === this.facing && !h.unblockable) {
        const chip = Math.max(1, Math.round(h.dmg * 0.15));
        this.hp = Math.max(1, this.hp - chip);
        this.setState('blockstun', true);
        this.stun = 0.14 + h.dmg * 0.0016;
        this.vx = dirX * (140 + h.dmg * 3.5);
        m.onBlock(src, this, h, px, py);
        return 'block';
      }
      if (h.chip) {
        // lingering hazards: small damage, no flinch, no combo
        this.hp = Math.max(1, this.hp - h.dmg);
        src.dmgDealt += h.dmg;
        if (h.burn) this.burn = Math.max(this.burn, h.burn);
        if (h.chill) this.chill = Math.max(this.chill, h.chill);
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
      const inCombo = HIT[this.state] && this.state !== 'blockstun';
      src.combo = inCombo ? src.combo + 1 : 1;
      if (src.combo > src.maxCombo) src.maxCombo = src.combo;
      src.comboShow = 1.4;
      const scale = Math.max(0.55, 1 - (src.combo - 1) * 0.05);
      dmg = Math.max(1, Math.round(dmg * scale));
      this.hp -= dmg;
      src.dmgDealt += dmg;
      if (h.burn) { this.burn = Math.max(this.burn, h.burn); this.burnTick = Math.min(this.burnTick, 0.25); if (this.chill > 0) { this.chill = 0; FX.steam(this.x, this.y - 60, 6); } }
      if (h.chill) { this.chill = Math.max(this.chill, h.chill); if (this.burn > 0) { this.burn = 0; FX.steam(this.x, this.y - 60, 6); } }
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
      if (h.freeze) {
        this.interrupt();
        this.frozen = h.freeze;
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
      if (h.launch || kby < -380 || !this.onGround) {
        this.launch(kbx, Math.min(kby, h.launch ? -300 : kby), h.spin);
      } else {
        this.vx = kbx;
        this.setState('hurt', true);
        this.stun = h.stun || 0.3;
        this.hurtAlt = !this.hurtAlt;
      }
      m.onHit(src, this, h, px, py, dmg, 'hit', shatter);
      return 'hit';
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
            FX.iceBurst(this.x, this.y - 55, 14, 300);
            Au().play('shatter', 0.6);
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
      if (!this.onGround) {
        this.vy += GRAV * this.grav * dt;
        if (this.vy > 1700) this.vy = 1700;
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
        if (this.plat && (this.x < this.plat.x - 12 || this.x > this.plat.x + this.plat.w + 12)) {
          this.onGround = false;
          this.plat = null;
          if (this.isFree()) this.setState('air');
        }
        if (!this.plat) this.y = 0;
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
      this.jumps = 2;
      this.airDashes = 1;
      this.flipT = 0;
      this.wallHit = false;
      const s = this.state;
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
      return this.m.addHitbox(Object.assign({ owner: this, attach: this, flip: true, life: 0.08, kbDir: 'facing', element: this.def.element }, o));
    }
    proj(o) { return this.m.addEnt(new Projectile(Object.assign({ owner: this, element: this.def.element }, o))); }
    ghost(t) { this.ghosting = Math.max(this.ghosting, t); }
    /** world position of a point relative to the fighter (x mirrored by facing) */
    rel(ox, oy) { return { x: this.x + ox * this.facing, y: this.y + oy }; }

    // ---------------- animation ----------------
    visual(dt) {
      const p = this.pup, d = this.def, P = SL.POSES, DP = d.poses || {};
      const tmp = this._tmp;
      const T = this.m.t;
      let grounded = this.onGround;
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
        case 'block': case 'blockstun': p.set(DP.block || P.block, 28); break;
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
      // afterimages
      if (this.ghosting > 0) {
        this.ghosting -= dt;
        this.ghostT -= dt;
        if (this.ghostT <= 0) {
          this.ghostT = 0.028;
          this.ghosts.push({ J: SL.snapJ(p.J), t: 0 });
        }
      }
      for (let i = this.ghosts.length - 1; i >= 0; i--) {
        this.ghosts[i].t += dt;
        if (this.ghosts[i].t > 0.24) this.ghosts.splice(i, 1);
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
      ctx.save();
      if (this.hitShake > 0) ctx.translate(U.rand(-3, 3), U.rand(-2, 2));
      if (this.ghosts.length) {
        ctx.globalCompositeOperation = 'lighter';
        for (const g of this.ghosts) SL.drawSil(ctx, g.J, this.def.ghostColor, 4, 0.5 * (1 - g.t / 0.24), !!this.def.blade);
        ctx.globalCompositeOperation = 'source-over';
      }
      this.pup.draw(ctx);
      if (this.state === 'frozen' || (this.state === 'ultVictim' && this.iced)) drawIceBlock(ctx, this);
      if (this.state === 'block' || this.state === 'blockstun') drawBarrier(ctx, this);
      ctx.restore();
    }
  }
  SL.Fighter = Fighter;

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
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(220,248,255,0.55)');
    g.addColorStop(0.5, 'rgba(140,210,255,0.35)');
    g.addColorStop(1, 'rgba(80,160,240,0.55)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0, y1);
    ctx.lineTo(x0 - 4, y0 + 20);
    ctx.lineTo(cx - 10, y0);
    ctx.lineTo(cx + 14, y0 + 8);
    ctx.lineTo(x1 + 4, y0 + 26);
    ctx.lineTo(x1, y1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0 + 8, y0 + 30); ctx.lineTo(cx - 4, y0 + 14);
    ctx.moveTo(x1 - 6, y1 - 20); ctx.lineTo(x1 - 18, y0 + 40);
    ctx.stroke();
  }

  function drawBarrier(ctx, f) {
    const cx = f.x + f.facing * 26, cy = f.y - 56;
    const a = f.state === 'blockstun' ? 0.9 : 0.45 + 0.1 * Math.sin(f.m.t * 10);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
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
    // hex pattern
    ctx.globalAlpha = a * 0.6;
    ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.28;
      const x = -20 + Math.cos(ang) * 51, y = Math.sin(ang) * 51;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const aa = (k / 6) * Math.PI * 2;
        const px = x + Math.cos(aa) * 6, py = y + Math.sin(aa) * 6;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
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
      if (m.phase !== 'fight') return;
      const o = m.opp(this.owner);
      if (!this.hit.has(o)) {
        const hb = o.hurtbox();
        const cx = U.clamp(this.x, hb.x - hb.hw, hb.x + hb.hw), cy = U.clamp(this.y, hb.y - hb.hh, hb.y + hb.hh);
        const dx = this.x - cx, dy = this.y - cy;
        if (dx * dx + dy * dy <= this.r * this.r) {
          const res = o.takeHit(this, this.owner, this.x, this.y);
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

  // ---------------------------------------------------------------
  /** Keyboard/touch driven controller */
  class HumanController {
    constructor(f) { this.f = f; }
    update() {
      const I = SL.Input, inp = this.f.in;
      inp.mx = (I.held('right') ? 1 : 0) - (I.held('left') ? 1 : 0);
      inp.down = I.held('down');
      inp.jump = I.hit('jump');
      inp.attack = I.hit('attack');
      inp.dash = I.hit('dash');
      inp.ult = I.hit('ult');
      inp.ab = -1;
      for (let i = 0; i < 5; i++) if (I.hit('ab' + i)) inp.ab = i;
    }
  }
  SL.HumanController = HumanController;
})();
