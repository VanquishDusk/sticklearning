/* Stick Legends — a single fight: phases, hit resolution, cinematics, camera and HUD */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, UI = SL.UI;
  const Au = () => SL.Audio;

  // element colours come from the registry in fighter.js (fighter files can add elements)
  const ELEM_RGB = new Proxy({}, { get: (o, k) => (SL.Elements[k] && SL.Elements[k].rgb) || '255,255,255' });
  const INK = SL.INK;

  /** the ripple of stopped time: a sphere that inverts the colours of everything inside it */
  class TimeSphere {
    constructor(f, stopping) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.f = f; this.t = 0; this.dead = false; this.stopping = stopping; this.x = f.x; this.y = f.y - 60; }
    update(dt) { this.t += dt; if (this.t > 0.55) this.dead = true; }
    draw(ctx) {
      const k = this.t / 0.55, r = this.stopping ? Math.sin(k * Math.PI) * 1500 : (1 - k) * 700;
      if (r < 2) return;
      ctx.save();
      ctx.globalCompositeOperation = 'difference';
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(this.x, this.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  SL.TimeSphere = TimeSphere;

  /** a little key cap with a label on it, centred on x */
  function keyCap(ctx, label, x, y) {
    ctx.font = '700 12px ' + UI.FONT2;
    const w = Math.max(16, ctx.measureText(label).width + 8);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.fillRect(x - w / 2, y - 9, w, 15);
    ctx.strokeRect(x - w / 2, y - 9, w, 15);
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 3);
  }
  SL.keyCap = keyCap;

  /** the name a fighter goes by on screen (MIXUP stays MIXUP, whoever he's being) */
  SL.nameOf = (f) => (f.hudName ? f.hudName + (f.origDef && f.def !== f.origDef ? ' · ' + f.def.name : '') : f.def.name);

  /** the three who don't get finished off by anybody: they go their own way */
  const ownDeath = (f) => (f.mixup && SL.Mixup ? SL.Mixup.death : f.entBoss && SL.EntropyBoss ? SL.EntropyBoss.death : f.def.kurtora && SL.Kurtora ? SL.Kurtora.death : null);

  class Match {
    /**
     * o: { a: def, b: def, arena: id, levels: [lvl,lvl], label, mode, onEnd(res), player? }
     * Fights are CPU vs CPU, unless o.player (0 or 1) names a side you play yourself on the keyboard.
     */
    constructor(o) {
      this.o = o;
      // stage terrain (a Settings toggle): this match gets its own endless copy of the arena to lay platforms and props on
      const base = SL.Arenas.get(o.arena);
      this.terrainOn = !!SL.Terrain && SL.Terrain.enabled(o);
      this.arena = this.terrainOn ? SL.Terrain.arena(base) : base;
      this.as = this.arena.init ? this.arena.init(this) : {};
      FX.reset();
      this.fighters = [new SL.Fighter(o.a, 0, this), new SL.Fighter(o.b, 1, this)];
      // long fights: double health, and the Grand Final is a four-times-health war
      this.final = !!(o.final || o.label === 'GRAND FINAL');
      this.hpMult = this.final ? 4 : 2;
      /** the last blow is a finale: the Grand Final, and a champion fight */
      this.grand = this.final || !!o.champ;
      // the stage dresses for the occasion: hard mode and the Grand Final each have their own look
      this.look = SL.Arenas.lookFor ? SL.Arenas.lookFor(this) : 'base';
      this.hardLook = this.look === 'hard' || this.look === 'hardFinal';
      if (this.as) this.as.look = this.look;
      for (const f of this.fighters) f.maxHp = f.hp = f.hpGhost = f.def.stats.hp * this.hpMult;
      // LAST STAND: a side can start the fight already hurt (o.hpK: the fraction of health each side starts on)
      if (o.hpK) this.fighters.forEach((f, i) => { const k = o.hpK[i]; if (typeof k === 'number' && k < 1) f.hp = f.hpGhost = Math.max(1, Math.round(f.maxHp * k)); });
      this.timerRate = 1 / (this.hpMult * 1.25);
      /** boss battles (bosses.js): one side is a boss, with its own health, no clock, no kill animation */
      this.boss = this.fighters.find((f) => f.def.boss) || null;
      if (this.boss) { this.boss.maxHp = this.boss.hp = this.boss.hpGhost = this.boss.def.stats.hp; this.timerRate = 0; }
      const W = this.arena.width;
      this.fighters[0].x = W / 2 - 340;
      this.fighters[1].x = W / 2 + 340;
      this.fighters[0].facing = 1;
      this.fighters[1].facing = -1;
      /** the fighter you're playing (null: you're watching) */
      this.player = o.player === 0 || o.player === 1 ? this.fighters[o.player] : null;
      /** training: the other fighter is a dummy that stands there and takes it */
      this.training = !!o.training;
      this.canRetry = o.canRetry !== false;
      this.fighters.forEach((f, i) => {
        f.ctrl = f === this.player ? new SL.PlayerController(f) : this.training ? null : new SL.AIController(f, (o.levels && o.levels[i]) || 'showcase');
        if (this.training && f === this.player) f.canUlt = function () { return this.m.room && !this.m.room.o.ult ? SL.Fighter.prototype.canUlt.call(this) : !this.ultUsed && this.hp > 0 && this.m.phase === 'fight'; };
        if (this.training && f === this.player) f.ultUnlocked = function () { return this.m.room && !this.m.room.o.ult ? SL.Fighter.prototype.ultUnlocked.call(this) : !this.ultUsed; };
        f.pup.place(f.x, f.y, f.facing, true);
        f.pup.update(1 / 60);
      });
      this.ents = [];
      this.hitboxes = [];
      /** a champion fight: the one across from you fights like it (champion.js) */
      this.champ = o.champ && SL.Champion ? this.addEnt(new SL.Champion(this.fighters[1], this)) : null;
      this.cam = new SL.Camera();
      this.terrain = this.terrainOn ? new SL.Terrain(this) : null;
      this.cam.x = W / 2;
      this.cam.y = -201 / 0.8;
      this.cam.z = 0.8;
      this.t = 0;
      this.phase = 'intro';
      this.pt = 0;
      this.timer = 99;
      this.hitstop = 0;
      this.timeScale = 1;
      this.slowT = 0;
      this.flashA = 0;
      this.flashC = '255,255,255';
      this.impactT = 0;
      this.impactP = { x: 0, y: 0 };
      this.lines = 0;
      this.linesP = null;
      this.linesC = '#fff';
      this.grade = { dark: 0, sat: 0, tint: '160,220,255', tintA: 0 };
      this.gradeT = { dark: 0, sat: 0, tintA: 0 };
      this.focus = null;
      this.cut = null;
      this.cine = null;
      this.anns = [];
      this.callouts = [];
      this.paused = false;
      this.pauseMenu = null;
      this.pausedT = 0;   // real seconds spent on the pause menu (an unlock watches it)
      this.winner = null;
      this.loser = null;
      this.resultMenu = null;
      this.ended = false;
      // the stickmen talk: a pre-fight exchange (the intro waits for it), then the odd line mid-fight
      this.talk = new SL.Talk(this);
      if (this.training || this.boss || o.champ) this.talk.on = false;
      /** the training room: what the other one does, the numbers, the options (training.js) */
      this.room = this.training && SL.Training ? new SL.Training.Room(this) : null;
      this.talkT = this.talk.prepIntro();
      if (this.boss) this.boss.def.boss.install(this.boss, this);
      // THE WORKSHOP: a fighter who builds before the fight (THE ENGINEER) gets a build phase first, and the intro waits for it.
      // No time for one in a boss battle (it's built at once), and a training dummy builds nothing
      this.shopQ = this.fighters.filter((f) => f.def.workshop && !(this.training && f !== this.player));
      this.shop = null;
      if (this.boss) { for (const f of this.shopQ) f.def.workshop.instant(f, this); this.shopQ.length = 0; }
      if (this.shopQ.length) this.nextShop();
      // THE MIXUP: a foe who breaks into someone else at half health, or MIXUP himself
      if (o.mix && SL.Mixup) SL.Mixup.install(this, o.mix);
      // CHAOS RUN's last fight: ENTROPY, and whatever the rules are this time
      if (o.chaosBoss && SL.EntropyBoss) SL.EntropyBoss.install(this);
      // LAST STAND's last fight: BRINGER, with the whole field on his side
      if (o.stand && SL.BringerBoss) SL.BringerBoss.install(this);
      // THE RIFT: KURTORA breaks in half way through, or it's KURTORA herself
      if (o.kur && SL.Kurtora) SL.Kurtora.install(this, o.kur, o.kurActs);
      // epic fights (a Settings toggle): through the scenery, and now and then into another place altogether (epic.js)
      this.epic = SL.Epic ? SL.Epic.make(this) : null;
      Au().playMusic('battle');
    }

    /** the next fighter's workshop, or on to the intro once they've all built */
    nextShop() {
      const f = this.shopQ.shift();
      if (f) {
        this.phase = 'build';
        for (const g of this.fighters) g.setState('idle', true);
        this.shop = f.def.workshop.open(f, this);
        return;
      }
      this.shop = null;
      this.phase = 'intro';
      this.pt = 0;
      this.focus = null;
      for (const g of this.fighters) { g.setState('intro', true); g.vx = g.vy = 0; }
    }
    updateBuild(dt) {
      const S = this.shop;
      for (const f of this.fighters) if (f !== S.f) f.update(dt);
      this.updateEnts(dt);
      const done = S.update(dt);
      this.focus = S.focus;
      if (done) { S.close(); this.nextShop(); }
    }

    opp(f) { return f === this.fighters[0] ? this.fighters[1] : this.fighters[0]; }

    addEnt(e) { this.ents.push(e); return e; }
    addHitbox(h) {
      h.t = 0;
      h.hit = h.hit || new Map();
      if (h.life === undefined) h.life = 0.08;
      this.posHB(h);
      this.hitboxes.push(h);
      return h;
    }
    clearHitboxes(owner) {
      for (const h of this.hitboxes) if (h.owner === owner && h.attach === owner) h.dead = true;
    }
    posHB(h) {
      if (h.attach) {
        const a = h.attach, fl = h.flip ? a.facing || 1 : 1;
        h.x = a.x + (h.ox || 0) * fl;
        h.y = a.y + (h.oy || 0);
      }
    }

    // ---------------- effects api ----------------
    flash(rgb, a) { this.flashC = rgb; this.flashA = Math.max(this.flashA, a); }
    impact(x, y, dur) { this.impactT = Math.max(this.impactT, dur || 0.09); this.impactP = { x, y }; }
    speed(dur, x, y, color) { this.lines = Math.max(this.lines, dur); this.linesP = x === undefined ? null : { x, y }; this.linesC = color || '#fff'; }
    slow(scale, dur) { this.timeScale = scale; this.slowT = dur; }
    announce(text, o) {
      o = o || {};
      this.anns.push({ text, t: 0, life: o.life || 1.2, size: o.size || 120, grad: o.grad, y: o.y || 340, sub: o.sub });
    }
    callout(f, name) { if (SL.Settings.get('hideCallouts')) return; this.callouts.push({ f, name, t: 0, life: 1.1 }); }

    onHit(src, tgt, h, px, py, dmg, kind, shatter) {
      if (kind === 'chip') {
        FX.sparks(px, py, 3, ELEM_RGB[h.element] || '255,255,255');
        tgt.ghostDelay = 0.4;
        return;
      }
      const power = U.clamp(dmg / 45, 0.6, 2.2);
      const rgb = ELEM_RGB[h.element] || '255,255,255';
      const dir = U.sign(tgt.x - src.x) || 1;
      if (h.basic) SL.AtkFX.hit(this, src, tgt, h, px, py, dmg);
      else FX.hitSpark(px, py, dir, rgb, power * 0.85);
      const E = SL.Elements[h.element];
      if (E && E.hit) E.hit(px, py, power);
      if (h.shock && tgt.shock > 0 && !tgt.shockShown) {
        tgt.shockShown = true;
        FX.text(tgt.x, tgt.y - 150, 'SHOCKED!', '#ffe14d', 32);
      }
      if (tgt.shock <= 0) tgt.shockShown = false;
      const stone = tgt.encase === 'stone', EN = SL.Encase[tgt.encase];
      if (shatter && EN && EN.shatter) EN.shatter(tgt);
      else if (shatter) {
        if (stone) { FX.rockBurst(tgt.x, tgt.y - 55, 30, 620, 1.3, tgt.y); Au().play('crumble'); }
        else { FX.iceBurst(tgt.x, tgt.y - 55, 34, 520, 1.3); Au().play('shatter'); }
        FX.text(tgt.x, tgt.y - 150, stone ? 'SHATTERED!' : 'SHATTER!', stone ? '#e8d3b0' : '#c8f4ff', 38);
      }
      if (kind === 'freeze' && EN && EN.on) EN.on(tgt);
      else if (kind === 'freeze') {
        if (stone) { FX.rockBurst(tgt.x, tgt.y - 30, 14, 320, 0.9, tgt.y); Au().play('rock'); }
        else { FX.iceBurst(tgt.x, tgt.y - 55, 16, 300); Au().play('freeze'); }
        FX.text(tgt.x, tgt.y - 150, stone ? 'PETRIFIED!' : 'FROZEN!', stone ? '#e8d3b0' : '#c8f4ff', 34);
      }
      this.hitstop = Math.max(this.hitstop, U.clamp(0.035 + dmg * 0.0012, 0.045, 0.15));
      this.cam.shake(3 + dmg * 0.13);
      if (dmg >= 55 || h.heavy) {
        this.cam.zoomPunch(0.04 + dmg * 0.0007);
        this.speed(0.22, px, py);
        Au().play('heavy');
      } else Au().play('hit', power);
      if (dmg >= 80 || h.impact) this.impact(px, py, 0.085);
      this.as.hype = Math.min(1, (this.as.hype || 0) + dmg / 220);
      tgt.ghostDelay = 0.55;
      if (this.epic) this.epic.hit(src, tgt, h, dmg, kind);
    }
    onBlock(src, tgt, h, px, py) {
      // their own guard throws its own sparks (guards.js)
      const own = !!SL.Guards && SL.Guards.hit(this, src, tgt, h, px, py);
      if (!own && h.basic) SL.AtkFX.block(this, src, tgt, h, px, py);
      else if (!own) {
        FX.sparks(px, py, 10, ELEM_RGB[tgt.def.element], U.sign(src.x - tgt.x) > 0 ? 0 : Math.PI, 1.0, 600);
        FX.ring(tgt.x + tgt.facing * 22, tgt.y - 56, { r0: 20, r1: 70, life: 0.2, color: tgt.def.elementRGB, w: 4 });
      }
      this.hitstop = Math.max(this.hitstop, 0.04);
      this.cam.shake(3);
      Au().play('block', own ? 0.55 : 1);
      tgt.ghostDelay = 0.55;
    }
    onGuardBreak(src, tgt, h, px, py) {
      FX.text(tgt.x, tgt.y - 150, 'GUARD CRUSH!', '#fff', 32);
      FX.ring(tgt.x + tgt.facing * 22, tgt.y - 56, { r0: 20, r1: 120, life: 0.3, color: '255,255,255', w: 7 });
      FX.debris(tgt.x + tgt.facing * 30, tgt.y, 6, tgt.def.elementRGB);
      this.cam.shake(10);
      this.hitstop = Math.max(this.hitstop, 0.09);
      Au().play('heavy');
    }
    onWallSplat(f, side) {
      const x = side < 0 ? 26 : this.arena.width - 26;
      FX.ring(x, f.y - 60, { r0: 10, r1: 110, life: 0.35, color: '255,255,255', w: 6, flat: 1.6 });
      FX.debris(x, f.y, 8, f.def.elementRGB);
      FX.sparks(x, f.y - 60, 14, '255,255,255');
      FX.text(f.x - side * 40, f.y - 160, 'WALL BOUNCE!', '#fff', 30);
      this.cam.shake(14);
      this.hitstop = Math.max(this.hitstop, 0.08);
      Au().play('heavy');
    }
    projClash(a, b) {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      a.die(this, 'clash');
      b.die(this, 'clash');
      if (a.element !== b.element) {
        const fire = a.element === 'fire' || b.element === 'fire', ice = a.element === 'ice' || b.element === 'ice';
        if (fire && ice) FX.steam(mx, my, 16);
        else FX.dust(mx, my, 8);
        FX.ring(mx, my, { r0: 10, r1: 90, life: 0.3, color: '255,255,255', w: 5 });
        for (const el of [a.element, b.element]) {
          const E = SL.Elements[el];
          if (E && E.hit) E.hit(mx, my, 0.8);
        }
      } else FX.sparks(mx, my, 12, '255,255,255');
      if (!SL.Settings.get('hideClash')) FX.text(mx, my - 40, 'CLASH!', '#fff', 26);
      this.cam.shake(5);
    }
    meleeClash(h1, h2) {
      h1.dead = h2.dead = true;
      const a = h1.owner, b = h2.owner;
      const mx = (h1.x + h2.x) / 2, my = (h1.y + h2.y) / 2;
      // two weapon fighters: their weapons lock
      if (a.def.weapon && b.def.weapon && !this.lock && this.phase === 'fight' && Math.abs(a.y - b.y) < 80) { this.startLock(a, b, mx, my); return; }
      for (const f of [a, b]) {
        f.interrupt();
        f.vx = U.sign(f.x - mx) * 420 || 420;
        f.setState('hurt', true);
        f.stun = 0.2;
      }
      FX.hitSpark(mx, my, 1, '255,240,200', 2);
      FX.sparks(mx, my, 30, '255,255,255', undefined, 0, 1100);
      FX.ring(mx, my, { r0: 10, r1: 170, life: 0.4, color: '255,255,255', w: 8 });
      if (!SL.Settings.get('hideClash')) FX.text(mx, my - 70, 'CLASH!', '#fff3a0', 44);
      this.flash('255,255,255', 0.5);
      this.hitstop = 0.16;
      this.cam.shake(12);
      this.cam.zoomPunch(0.12);
      this.speed(0.3, mx, my);
      Au().play('clash');
    }

    // ---------------- weapon lock: two blades meet ----------------
    startLock(a, b, mx, my) {
      this.hitboxes.length = 0;
      for (const f of [a, b]) {
        f.interrupt();
        f.setState('lock', true);
        f.vx = f.vy = 0;
        f.inv = 3;
      }
      const ay = Math.min(a.y, b.y);
      this.lock = { a, b, mx, y: ay, t: 0, next: 0.3, n: 0, side: U.sign(a.x - mx) || -1 };
      FX.hitSpark(mx, my, 1, '255,240,200', 2);
      FX.sparks(mx, my, 34, '255,255,255', undefined, 0, 1100);
      FX.ring(mx, my, { r0: 10, r1: 180, life: 0.4, color: '255,255,255', w: 8 });
      if (!SL.Settings.get('hideClash')) FX.text(mx, my - 80, 'BLADE LOCK!', '#fff3a0', 44);
      this.flash('255,255,255', 0.5);
      this.hitstop = 0.14;
      this.cam.shake(12);
      this.cam.zoomPunch(0.12);
      this.speed(0.4, mx, my);
      Au().play('clash');
    }
    updateLock(dt) {
      const L = this.lock, a = L.a, b = L.b;
      L.t += dt;
      const W = this.arena.width;
      // they lean into each other; the line wobbles as one gains, then the other
      const push = L.t < 1.0 ? Math.sin(L.t * 7) * 14 : 0;
      a.x = U.clamp(U.damp(a.x, L.mx + L.side * 42 + push, 18, dt), 30, W - 30);
      b.x = U.clamp(U.damp(b.x, L.mx - L.side * 42 + push, 18, dt), 30, W - 30);
      a.y = b.y = L.y;
      a.facing = -L.side;
      b.facing = L.side;
      for (const f of [a, b]) {
        const P = f.def.poses || {};
        if (L.t >= L.next && L.t < 0.95) {
          // a quick exchange: both swing and the weapons ring off each other
          const c = f.def.combo[(L.n + (f === a ? 0 : 1)) % f.def.combo.length];
          f.pup.snap(c.keys[Math.min(1, c.keys.length - 1)][1]);
        } else f.pose(P.lock || SL.POSES.push, 26);
        f.visual(dt);
      }
      const ja = a.pup.J, jb = b.pup.J;
      const cx = (ja.hF.x + jb.hF.x) / 2, cy = (ja.hF.y + jb.hF.y) / 2;
      if (Math.random() < 0.7) FX.sparks(cx, cy, 2, '255,236,170', undefined, Math.PI, 600);
      if (L.t >= L.next && L.t < 0.95) {
        L.next += 0.19;
        L.n++;
        FX.hitSpark(cx, cy, L.n % 2 ? 1 : -1, '255,240,200', 1.1);
        FX.sparks(cx, cy, 14, '255,255,255', undefined, 0, 900);
        this.cam.shake(5);
        this.hitstop = Math.max(this.hitstop, 0.03);
        Au().play('clang', 0.6);
        Au().play('slash', 0.5);
      }
      this.focus = { x: L.mx, y: L.y - 80, z: 1.4, k: 7 };
      if (L.t < 1.15) return;
      // break: one wins the push and shoves the other away
      const pa = 0.5 + (a.hpFrac() - b.hpFrac()) * 0.4;
      const win = Math.random() < pa ? a : b, lose = win === a ? b : a;
      const dir = U.sign(lose.x - win.x) || 1;
      this.lock = null;
      this.focus = null;
      for (const f of [a, b]) { f.inv = 0; f.toFree(); }
      win.vx = -dir * 260;
      win.inv = 0.2;
      lose.hp = Math.max(1, lose.hp - 22);
      win.dmgDealt += 22;
      lose.vx = dir * 620;
      lose.setState('hurt', true);
      lose.stun = 0.55;
      lose.pup.flash = 0.1;
      FX.hitSpark(cx, cy, dir, '255,240,200', 2);
      FX.sparks(cx, cy, 40, '255,255,255', undefined, 0, 1300);
      FX.ring(cx, cy, { r0: 10, r1: 200, life: 0.4, color: '255,255,255', w: 8 });
      this.flash('255,255,255', 0.4);
      this.hitstop = 0.12;
      this.cam.shake(16);
      this.speed(0.25, cx, cy);
      Au().play('clash');
      Au().play('heavy');
    }

    // ---------------- ultimate cinematic ----------------
    startUlt(f) {
      const o = this.opp(f);
      this.talk.interrupt();
      f.ultUsed = true;
      f.interrupt(true);
      o.interrupt(true);
      // the victim is held for the whole cinematic: a float they had going would otherwise
      // resume after the final blow and carry them off the top of the screen
      o.floatT = 0;
      f.setState('ult', true);
      f.vx = f.vy = 0;
      this.hitboxes.length = 0;
      for (const e of this.ents) if (e.kind === 'proj' || e.kind === 'hazard') e.dead = true;
      this.phase = 'ult';
      this.cine = { f, o, t: 0, d: {}, def: f.def.ultimate, released: false };
      this.cut = { f, t: 0, dur: 1.55 };
      this.cutPup = new SL.Puppet(f.def, 6.5);
      this.cutPup.snap(f.def.poses.cutin || SL.POSES.idle);
      this.cutPup.glow = 1.2;
      this.cutPup.eyeGlow = 3;
      Au().play('ultStart');
      this.cam.shake(8);
      this.flash('255,255,255', 0.7);
      this.gradeT.dark = 0.65;
      this.as.hype = 1;
    }
    updateUlt(dt) {
      const c = this.cine, f = c.f, o = c.o;
      if (this.cut) {
        this.cut.t += dt;
        this.cutPup.t += dt;
        f.pose(f.def.poses.charge || SL.POSES.castUp, 14);
        this.focus = { x: f.x, y: f.y - 70, z: 1.6, k: 7 };
        if (Math.random() < dt * 40) {
          const a = Math.random() * Math.PI * 2;
          const E = SL.Elements[f.def.element];
          if (E && E.mote) E.mote(f.x + Math.cos(a) * 120, f.y - 60 + Math.sin(a) * 120, -Math.cos(a) * 300, -Math.sin(a) * 300);
        }
        f.visual(dt);
        o.visual(dt);
        if (this.cut.t >= this.cut.dur) {
          this.cut = null;
          if (c.def.start) c.def.start(c, this);
        }
        return;
      }
      c.t += dt;
      const K = SL.Skins.fxOn(f);
      const done = c.def.update(c, dt, this);
      SL.Skins.fxOff(K);
      if (f.state === 'ult') f.visual(dt);
      else f.update(dt);
      if (c.released) o.update(dt);
      else o.visual(dt);
      this.updateEnts(dt);
      if (done) this.endUlt();
    }
    /** damage tick during an ultimate (cannot kill until the final blow) */
    ultHit(c, dmg, o) {
      o = o || {};
      const v = c.o, f = c.f;
      // a boss soaks up ultimates (they'd barely dent its health otherwise): ultK scales them up
      const bk = v.def.boss ? v.def.boss.ultK || 1 : 1;
      const real = Math.round(dmg * bk * SL.moodK(f, 'dmg') * SL.moodK(v, 'take'));
      v.hp = Math.max(o.final ? 0 : 1, v.hp - real);
      f.dmgDealt += real;
      f.combo = (f.comboShow > 0 ? f.combo : 0) + 1;
      f.maxCombo = Math.max(f.maxCombo, f.combo);
      f.comboShow = 1.6;
      v.pup.flash = 0.06;
      v.hitShake = 0.12;
      v.ghostDelay = 0.8;
      const cpos = v.center();
      FX.hitSpark(cpos.x + U.rand(-20, 20), cpos.y + U.rand(-30, 30), U.sign(v.x - f.x), ELEM_RGB[f.def.element], o.power || 1);
      this.hitstop = Math.max(this.hitstop, o.stop || 0.025);
      this.cam.shake(o.shake || 6);
      Au().play(o.sfx || 'hit', 1);
    }
    ultFinish(c, dmg, vx, vy) {
      this.ultHit(c, dmg, { final: true, shake: 26, stop: 0.14, power: 2.2, sfx: 'heavy' });
      c.o.floatT = 0; c.o.grav = 1;
      if (c.o.hp <= 0) c.o.koLaunch(vx, vy);
      else c.o.launch(vx, vy, 8);
      c.released = true;
      if (this.epic) this.epic.ult(c);
    }
    endUlt() {
      const c = this.cine;
      if (this.timeStop) { const ts = this.timeStop; this.timeStop = null; if (ts.f !== c.f) for (const o of this.fighters) o.tsQ = []; }
      this.phase = 'fight';
      this.cine = null;
      this.focus = null;
      this.gradeT.dark = 0;
      this.gradeT.sat = 0;
      this.gradeT.tintA = 0;
      if (c.f.state === 'ult') {
        c.f.onGround = c.f.y >= -1;
        if (c.f.onGround) c.f.y = 0;
        c.f.toFree();
        c.f.inv = 0.3;
      }
      if (c.o.state === 'ultVictim') {
        c.o.iced = false;
        c.o.stoned = false;
        c.o.launch(c.o.facing * -300, -400, 6);
      }
      if (c.o.state === 'ko') { this.ultKO = c.f; this.startKO(c.o); }
      else this.talk.onUltEnd(c);
    }

    // ---------------- KO / time up ----------------
    startKO(loser) {
      if (this.phase === 'ko' || this.phase === 'result') return;
      // training: nobody goes down for good, they just get back up full
      if (this.room) this.room.floored(loser);
      if (this.training) { loser.hp = loser.hpGhost = loser.maxHp; if (loser.state === 'ko') loser.setState('down', true); return; }
      if (this.timeStop) { this.timeStop = null; this.gradeT.sat = 0; }
      this.phase = 'ko';
      this.pt = 0;
      this.loser = loser;
      this.winner = this.opp(loser);
      this.talk.interrupt();
      this.winTalk = this.talk.prepWin(this.winner);
      // the winner finishes them off with their own kill animation (a fatal one in the Grand Final)
      const KD = SL.Kills && SL.Kills[this.winner.def.id];
      // MIXUP doesn't get finished off: he goes his own way (everyone at once, then nothing)
      const own = ownDeath(this.loser);
      if (this.mixer && this.mixer.stop) this.mixer.stop();
      const kd = own || (KD && !this.boss && (this.grand && KD.finale ? KD.finale : KD.kill));
      if (kd && this.winner.hp > 0 && this.winner.state !== 'ko') { this.startKill(kd); return; }
      this.koHit();
      this.koAnnounce();
    }
    koHit() {
      const loser = this.loser;
      this.slow(0.22, 1.3);
      this.impact(loser.x, loser.y - 60, 0.14);
      this.flash('255,255,255', 0.85);
      this.cam.shake(22);
      this.focus = { x: loser.x, y: loser.y - 80, z: 1.35, k: 5 };
    }
    koAnnounce() {
      // a boss going down gets its own banner, up out of the way so you can watch it fall apart
      if (this.boss && this.loser === this.boss) this.announce('BOSS DOWN!', { size: 120, life: 2.4, y: 120, grad: [[0, '#ffffff'], [0.5, '#c9b8ff'], [1, '#5a3fd6']] });
      else this.announce('K.O.', { size: 190, life: 2.2, grad: [[0, '#ffffff'], [0.45, '#ff6a6a'], [1, '#a30000']] });
      if (this.winner.hp >= this.winner.maxHp && !this.boss) this.announce('PERFECT', { size: 70, life: 2.2, y: 450, grad: [[0, '#fff'], [1, '#7fe0ff']] });
      Au().play('ko');
      Au().play('cheer');
      Au().stopMusic(1.5);
      this.as.hype = 1;
    }
    // ---------------- stopped time ----------------
    /** freeze everything but f: the other fighter, their projectiles and hitboxes, the clock */
    startTimeStop(f, dur) {
      if (this.timeStop) return;
      this.timeStop = { f, t: 0, dur };
      this.gradeT.sat = 1;
      this.addEnt(new TimeSphere(f, true));
      this.flash('255,255,255', 0.3);
      Au().play('timestop', 1);
    }
    endTimeStop() {
      const TS = this.timeStop;
      if (!TS) return;
      this.timeStop = null;
      this.gradeT.sat = 0;
      this.addEnt(new TimeSphere(TS.f, false));
      Au().play('timeresume', 1);
      for (const o of this.fighters) if (o !== TS.f) o.releaseTS(TS.f);
    }

    // ---------------- kill animations ----------------
    startKill(kd) {
      const w = this.winner, o = this.loser;
      for (const e of this.ents) if (e.kind === 'proj' || e.kind === 'hazard') e.dead = true;
      this.hitboxes.length = 0;
      this.lock = null;
      w.interrupt();
      w.setState('ult', true);
      w.vx = 0; w.vy = Math.max(0, w.vy); w.grav = 1;
      w.pup.alpha = 1;
      o.setState('ultVictim', true);
      o.floatT = 0; o.grav = 1;
      o.vx = U.clamp(o.vx, -220, 220);
      o.vy = Math.max(o.vy, -260);
      o.iced = o.stoned = false;
      o.kv = {};
      if (this.terrain) this.terrain.onKill(w, o);
      this.kill = { f: w, o, m: this, t: 0, pt: 0, d: {}, def: kd, epic: this.grand, bars: 0, done: false, after: 0, spin: 0, sd: U.sign(o.x - w.x) || 1 };
      this.hitstop = 0.12;
      this.impact(o.x, o.y - 60, 0.1);
      this.flash('255,255,255', 0.6);
      this.cam.shake(14);
      Au().play('ko');
      Au().stopMusic(this.grand ? 0.3 : 1.5);
      this.as.hype = 1;
      if (kd.start) kd.start(this.kill, this);
    }
    updateKill(dt) {
      const k = this.kill;
      k.pt = k.t;
      k.t += dt;
      if (k.epic) k.bars = U.damp(k.bars, 1, 4, dt);
      if (this.terrain) this.terrain.killDrops(dt);
      const done = k.def.update(k, dt, this);
      k.f.visual(dt);
      k.o.visual(dt);
      this.updateEnts(dt);
      if (done) this.endKill();
    }
    endKill() {
      const k = this.kill, w = k.f, o = k.o;
      k.done = true;
      this.gradeT.dark = 0; this.gradeT.sat = 0; this.gradeT.tintA = 0;
      w.vx = 0;
      w.onGround = w.y >= -1;
      if (w.onGround) w.y = 0;
      w.pup.alpha = 1;
      w.toFree();
      o.iced = o.stoned = false;
      o.setState('ko', true);
      o.onGround = o.y >= -1;
      if (o.onGround) { o.y = 0; o.koGround = true; }
      o.vx = 0;
      this.focus = { x: (w.x + o.x) / 2, y: -90, z: 1.15, k: 3 };
      if (k.epic) {
        this.pt = -1.4;
        this.flash('255,255,255', 0.5);
        Au().play('taiko', 1.2);
        Au().play('cheer');
      } else {
        this.pt = 0.2;
        this.koAnnounce();
      }
    }
    drawKillOverlay(ctx) {
      const k = this.kill;
      if (!k) return;
      const bars = k.done ? Math.max(0, k.bars * (1 - Math.max(0, k.after - 1.6) / 0.6)) : k.bars;
      const hardEpic = k.epic && this.hardLook;
      // hard mode's finale: the world bleeds red while the last blow plays out
      if (hardEpic && !k.done && !this.champ) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = Math.min(0.42, k.t * 0.6);
        ctx.fillStyle = '#ff5a4a';
        ctx.fillRect(0, 0, 1280, 720);
        ctx.restore();
      }
      if (bars > 0.01) {
        ctx.fillStyle = hardEpic ? '#1a0508' : INK;
        ctx.fillRect(0, 0, 1280, 86 * bars);
        ctx.fillRect(0, 720 - 86 * bars, 1280, 86 * bars);
        if (hardEpic) {
          ctx.fillStyle = '#e0b85a';
          ctx.fillRect(0, 86 * bars - 3, 1280, 3);
          ctx.fillRect(0, 720 - 86 * bars, 1280, 3);
        }
      }
      if (hardEpic && k.done && k.after < 2.6) { this.drawHardFinale(ctx, k); return; }
      // the Grand Final ends on one character: 終 (the end)
      if (k.epic && k.done && k.after < 2.4) {
        const a = Math.min(1, k.after * 4) * Math.min(1, (2.4 - k.after) * 2.5);
        const sc = 1 + Math.max(0, 0.25 - k.after) * 2;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(640, 330);
        ctx.scale(sc, sc);
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.font = '900 230px "Noto Sans JP", sans-serif';
        ctx.lineWidth = 18;
        ctx.strokeStyle = INK;
        ctx.strokeText('終', 0, 70);
        ctx.fillStyle = k.f.def.colors.main;
        ctx.fillText('終', 0, 70);
        ctx.font = 'italic 64px ' + UI.FONT;
        ctx.lineWidth = 10;
        ctx.strokeText('FINAL BLOW', 0, 170);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('FINAL BLOW', 0, 170);
        ctx.restore();
      }
    }
    /** hard mode's Grand Final ends differently: a red slash splits the screen, then 極 (the limit), in gold */
    drawHardFinale(ctx, k) {
      const t = k.after;
      // a champion fight says who's wearing it now: 王, the crown
      const C = this.champ, beat = C && k.o === C.f, kj = C ? '王' : '極', w1 = C ? (beat ? 'CHAMPION DOWN' : 'STILL CHAMPION') : 'NO MERCY';
      const w2 = C ? (beat ? 'THERE\'S A NEW ONE NOW' : 'THE CROWN STAYS WHERE IT IS') : 'HARD MODE · ' + k.f.def.name + ' TAKES THE CROWN';
      const a = Math.min(1, t * 4) * Math.min(1, (2.6 - t) * 2.5);
      ctx.save();
      // the slash: a crimson cut across the screen that opens, then fades
      const sl = U.clamp(t / 0.18, 0, 1), op = Math.max(0, 1 - Math.max(0, t - 0.3) / 1.2);
      ctx.translate(640, 360); ctx.rotate(-0.32);
      ctx.globalAlpha = op;
      ctx.fillStyle = beat ? '#e0a83a' : '#c4161e';
      ctx.fillRect(-900, -16 * sl * (1 + t), 1800 * sl, 32 * sl * (1 + t));
      ctx.fillStyle = '#fff';
      ctx.fillRect(-900, -2, 1800 * sl, 4);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a;
      // rays of red light behind the character
      ctx.translate(640, 330);
      ctx.save();
      ctx.rotate(t * 0.4);
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = i % 2 ? (beat ? 'rgba(224,168,58,0.45)' : 'rgba(196,22,30,0.5)') : 'rgba(26,5,8,0.55)';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 900, (i / 18) * Math.PI * 2, ((i + 1) / 18) * Math.PI * 2); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      const sc = 1 + Math.max(0, 0.3 - t) * 2.5;
      ctx.scale(sc, sc);
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.font = '900 250px "Noto Sans JP", sans-serif';
      ctx.lineWidth = 22;
      ctx.strokeStyle = '#1a0508';
      ctx.strokeText(kj, 0, 76);
      const g = ctx.createLinearGradient(0, -110, 0, 90);
      g.addColorStop(0, '#fff2b8'); g.addColorStop(0.5, '#e0b85a'); g.addColorStop(1, '#a8642a');
      ctx.fillStyle = g;
      ctx.fillText(kj, 0, 76);
      ctx.font = 'italic 62px ' + UI.FONT;
      ctx.lineWidth = 10;
      ctx.strokeText(w1, 0, 176);
      ctx.fillStyle = beat ? '#ffffff' : '#ff3b3b';
      ctx.fillText(w1, 0, 176);
      ctx.font = '700 20px ' + UI.FONT2;
      ctx.lineWidth = 5;
      ctx.strokeText(w2, 0, 214);
      ctx.fillStyle = '#f4dca0';
      ctx.fillText(w2, 0, 214);
      ctx.restore();
    }
    timeUp() {
      if (this.phase !== 'fight') return;
      const [a, b] = this.fighters;
      const fa = a.hp / a.maxHp, fb = b.hp / b.maxHp;
      const loser = fa === fb ? (a.dmgDealt >= b.dmgDealt ? b : a) : fa > fb ? b : a;
      this.phase = 'ko';
      this.pt = 0;
      this.loser = loser;
      this.winner = this.opp(loser);
      this.timeOut = true;
      this.talk.interrupt();
      this.winTalk = this.talk.prepWin(this.winner);
      this.announce('TIME!', { size: 160, life: 2 });
      Au().play('taiko');
      Au().stopMusic(1.5);
      if (this.mixer && this.mixer.stop) this.mixer.stop();
      if (ownDeath(loser) && this.winner.hp > 0) this.startKill(ownDeath(loser));
    }

    // ---------------- main update ----------------
    update(dt) {
      const I = SL.Input;
      UI.muteClick();
      if (this.phase === 'result') { this.updateResult(dt); return; }
      this.updateUnlocks(dt);
      if (this.paused) { this.pausedT += Math.min(dt, 0.25); this.updatePause(dt); return; }
      if (this.room && this.room.update(dt)) return;
      // fight speed: 1x / 2x / 4x (the button beside pause; no hotkey). The scene runs the extra steps
      if ((this.phase === 'fight' || this.phase === 'ult') && I.mouse.clicked && Math.abs(I.mouse.x - 690) < 26 && Math.abs(I.mouse.y - 134) < 18) {
        I.mouse.clicked = false;
        SL.Game.speed = (SL.Game.speed || 1) >= 4 ? 1 : (SL.Game.speed || 1) * 2;
        Au().play('ui');
      }
      const pauseTap = this.phase !== 'build' && I.mouse.clicked && Math.hypot(I.mouse.x - 640, I.mouse.y - 134) < 26;
      if ((this.pauseKey() || pauseTap) && this.phase !== 'intro') {
        I.mouse.clicked = false;
        this.paused = true;
        const pm = this.training
          ? [{ label: 'RESUME', id: 'resume' }, { label: 'MOVE LIST', id: 'moves', sub: 'what each of your moves does' }, { label: 'RESET', id: 'restart', sub: 'back to the starting positions' }, { label: 'BACK TO FIGHTER SELECT', id: 'quit' }]
          : this.player
          ? [{ label: 'RESUME', id: 'resume' }, { label: 'MOVE LIST', id: 'moves', sub: 'what each of your moves does' }, { label: this.o.champ ? 'BACK TO FIGHTER SELECT' : 'QUIT TO TITLE', id: 'quit' }]
          : [{ label: 'RESUME', id: 'resume' }, { label: 'SKIP MATCH', id: 'skip', sub: 'decide the result instantly' }, { label: 'QUIT TO TITLE', id: 'quit' }];
        this.pauseMenu = new UI.Menu(pm, { x: 640, y: this.player ? 168 : 330, w: 360 });
        this.showMoves = false;
        Au().play('back');
        return;
      }
      this.t += dt;
      // real-time ui timers
      for (let i = this.anns.length - 1; i >= 0; i--) { this.anns[i].t += dt; if (this.anns[i].t > this.anns[i].life) this.anns.splice(i, 1); }
      for (let i = this.callouts.length - 1; i >= 0; i--) { this.callouts[i].t += dt; if (this.callouts[i].t > this.callouts[i].life) this.callouts.splice(i, 1); }
      this.flashA = Math.max(0, this.flashA - dt * 3.2);
      this.lines = Math.max(0, this.lines - dt);
      if (this.impactT > 0) this.impactT -= dt;
      for (const k of ['dark', 'sat', 'tintA']) this.grade[k] = U.damp(this.grade[k], this.gradeT[k], 6, dt);
      for (const f of this.fighters) {
        if (f.ghostDelay > 0) f.ghostDelay -= dt;
        else f.hpGhost = U.damp(f.hpGhost, f.hp, 5, dt);
        if (f.hpGhost < f.hp) f.hpGhost = f.hp;
      }
      let sdt = dt;
      if (this.slowT > 0) {
        this.slowT -= dt;
        sdt = dt * this.timeScale;
        if (this.slowT <= 0) this.timeScale = 1;
      }
      if (this.hitstop > 0) {
        this.hitstop -= dt;
        for (const f of this.fighters) if (f.hitShake > 0) f.hitShake -= dt * 0.25;
        this.cam.update(dt);
        return;
      }
      switch (this.phase) {
        case 'build': this.updateBuild(dt); break;
        case 'intro': this.updateIntro(dt); break;
        case 'fight': this.updateFight(sdt); break;
        case 'ult': this.updateUlt(sdt); break;
        case 'ko': this.updateKO(sdt, dt); break;
        case 'epic': this.epic.trip.update(dt); break;
      }
      if (this.talk) this.talk.update(this.phase === 'fight' ? sdt : dt);
      if (this.terrain && this.phase !== 'epic') this.terrain.update(sdt);
      if (this.epic) this.epic.update(sdt);
      if (this.arena.ambient) this.arena.ambient(sdt, this.cam, this.as);
      FX.update(sdt);
      this.updateCamera(dt);
      this.cam.update(dt);
    }

    updateIntro(dt) {
      const I = SL.Input;
      const [a, b] = this.fighters;
      const prev = this.pt;
      this.pt += dt;
      const TT = this.talkT || 0;
      if ((I.hit('confirm') || I.click()) && this.pt < 2.9 + TT) {
        if (this.pt < 2.9) { this.pt = 2.9; a.setState('idle', true); b.setState('idle', true); }
        else if (this.mixer && this.mixer.skip) this.pt = this.mixer.skip(this.pt);
        else { this.pt = 2.9 + TT; this.talk.skipAll(); }
      }
      const pt = this.pt;
      const cross = (t) => prev < t && pt >= t;
      if (cross(2.9) && TT > 0) this.talk.go = true;
      if (cross(0.01)) { a.setState('intro', true); Au().play('whoosh'); }
      if (cross(1.45)) { b.setState('intro', true); Au().play('whoosh'); a.setState('idle', true); }
      if (cross(2.85)) b.setState('idle', true);
      if (pt < 1.45) this.focus = { x: a.x + 40, y: a.y - 85, z: 1.55, k: 5 };
      else if (pt < 2.85) this.focus = b.def.boss ? { x: b.x, y: b.y - 60, z: 1.0, k: 4 } : { x: b.x - 40, y: b.y - 85, z: 1.55, k: 5 };
      else this.focus = null;
      // (a boss with an entrance to make)
      if (this.mixer && this.mixer.intro) this.mixer.intro(dt, pt);
      if (cross(2.95 + TT)) { this.announce(this.o.label || 'READY', { size: 76, life: 0.95, grad: [[0, '#ffffff'], [1, '#9ad8ff']] }); Au().play('taiko', 0.6); }
      if (cross(3.75 + TT)) {
        this.announce('FIGHT!', { size: 170, life: 1.0 });
        Au().play('taiko');
        Au().play('cheer');
        this.cam.shake(8);
        this.flash('255,255,255', 0.3);
      }
      for (const f of this.fighters) f.update(dt);
      if (pt >= 3.9 + TT) {
        this.phase = 'fight';
        for (const f of this.fighters) if (f.state === 'intro') f.setState('idle', true);
      }
    }

    updateFight(dt) {
      // somebody's walked in on it: nothing moves until they've had their say
      if (this.mixer && this.mixer.scene) { this.mixer.play(dt); return; }
      this.fightT = (this.fightT || 0) + dt;
      const TS = this.timeStop;
      if (this.training) {
        this.timer = 99;
        // the dummy heals once you leave it alone for a moment; your ultimate comes back when it's over
        const dm = this.fighters.find((f) => f !== this.player);
        // (one who's really fighting keeps their bruises, or they'd never get to their ultimate)
        dm.tHurt = dm.hp < dm.maxHp && !(this.room && this.room.fights()) && (dm.state === 'idle' || dm.state === 'run') ? (dm.tHurt || 0) + dt : 0;
        if (dm.tHurt > 1.2 || dm.hp <= 0) { dm.hp = dm.hpGhost = dm.maxHp; dm.tHurt = 0; if (dm.state === 'ko') dm.setState('down', true); }
        if (this.player.ultUsed && this.phase === 'fight' && !this.cine) this.player.ultUsed = false;
        if (this.room) this.room.before(dt);
        else if (this.player.hp < this.player.maxHp * 0.3) this.player.hp = this.player.maxHp;
      }
      if (!TS && !this.boss) this.timer -= dt * (this.timerRate || 1);
      if (this.timer <= 0) { this.timer = 0; this.timeUp(); }
      if (this.lock) { this.updateLock(dt); this.updateEnts(dt); return; }
      if (TS) { TS.t += dt; if (TS.t >= TS.dur) this.endTimeStop(); }
      for (const f of this.fighters) { if (this.timeStop && f !== this.timeStop.f) continue; f.update(dt); }
      if (this.mixer) this.mixer.update(dt);
      this.separate();
      this.updateEnts(dt);
      this.updateHitboxes(dt);
      for (const f of this.fighters) {
        if (f.state === 'ko') { this.startKO(f); break; }
      }
      if (this.room) this.room.after(dt);
      // combo resets when the victim recovers
      for (const f of this.fighters) {
        const o = this.opp(f);
        if (!o.isHit() && f.comboShow <= 0) f.combo = 0;
      }
    }

    updateKO(sdt, dt) {
      if (this.kill && !this.kill.done) { this.updateKill(dt); return; }
      if (this.kill) this.kill.after += dt;
      this.pt += dt;
      for (const f of this.fighters) f.update(sdt);
      this.separate();
      this.updateEnts(sdt);
      this.hitboxes.length = 0;
      const w = this.winner;
      // a boss takes its time going down: wait for it before the winner takes the stage
      const late = this.boss && this.loser === this.boss ? 1.4 : 0;
      if (late && this.pt < 1.5 + late) this.focus = { x: this.boss.x, y: this.boss.y - 30, z: 0.9, k: 4 };
      if (this.pt > 1.5 + late && !this.koFocusW) {
        this.koFocusW = true;
        this.focus = { x: w.x, y: w.y - 80, z: 1.3, k: 3 };
      }
      if (this.koFocusW) this.focus.x = U.damp(this.focus.x, w.x, 4, dt);
      if (this.pt > 1.7 + late && w.state !== 'victory' && w.isFree() && w.onGround) {
        w.face();
        w.setState('victory', true);
        if (!this.victoryMusic) { this.victoryMusic = true; Au().playMusic('victory'); }
      }
      // the winner gets the last word (the banner moves under their feet to make room)
      const wlAt = (this.kill && this.kill.epic ? 1.2 : 2.3) + late;
      if (this.winTalk && this.pt > wlAt && !this.winSaid) { this.winSaid = true; this.talk.sayWin(); }
      if (this.pt > 2.0 + late && !this.winAnn) {
        this.winAnn = true;
        this.announce(SL.nameOf(w) + ' WINS!', { size: 96, life: this.winTalk ? 2.6 + this.winTalk : 2.6, y: this.winTalk ? 620 : 250, grad: [[0, '#ffffff'], [0.5, w.def.colors.light], [1, w.def.colors.main]] });
      }
      if (this.pt > Math.max(4.2 + late, this.winTalk ? wlAt + this.winTalk + 0.35 : 0)) this.enterResult();
    }

    enterResult() {
      this.phase = 'result';
      this.rt = 0;
      this.anns.length = 0; // the result panel replaces the "X WINS!" banner
      const lost = this.player && this.winner !== this.player;
      const items = lost
        ? [].concat(this.canRetry ? [{ label: 'TRY AGAIN', id: 'retry', sub: this.boss || this.o.champ ? 'as many times as you like' : 'one retry per fight' }] : []).concat([{ label: 'CONTINUE', id: 'continue', sub: this.o.champ ? 'back to fighter select' : this.boss ? 'back to the bosses' : 'you\'re out: watch the rest' }, { label: 'QUIT TO TITLE', id: 'menu' }])
        : [{ label: 'CONTINUE', id: 'continue' }, { label: 'QUIT TO TITLE', id: 'menu' }];
      this.resultMenu = new UI.Menu(items, { x: 990, y: lost ? 470 : 490, w: 360, h: 52, accent: [this.winner.def.colors.main, this.winner.def.colors.dark] });
    }
    updateResult(dt) {
      this.rt += dt;
      this.t += dt;
      for (const f of this.fighters) f.update(dt * 0.5);
      FX.update(dt);
      if (this.arena.ambient) this.arena.ambient(dt, this.cam, this.as);
      this.updateCamera(dt);
      this.cam.update(dt);
      if (this.rt < 0.5 || this.ended) return;
      const it = this.resultMenu.update(dt);
      if (it) this.finish(it.id);
    }
    finish(action) {
      if (this.ended) return;
      this.ended = true;
      if (this.o.onEnd) this.o.onEnd({ winner: this.winner ? this.winner.origDef || this.winner.def : null, loser: this.loser ? this.loser.origDef || this.loser.def : null, action, match: this });
    }
    /** tournament matches: an unlock whose moment just happened is handed out now, with a banner */
    updateUnlocks(dt) {
      const ub = this.unlockBanners || (this.unlockBanners = []);
      for (const b of ub) b.t += dt;
      while (ub.length && ub[0].t > 4.2) ub.shift();
      const T = this.o.tour;
      if (!T || !SL.Unlocks || this.phase === 'result') return;
      for (const d of SL.Unlocks.live(T, this)) {
        ub.push({ d, t: -0.6 * ub.length });
        Au().play('ultStart');
      }
    }
    drawUnlocks(ctx) {
      const ub = this.unlockBanners;
      if (!ub || !ub.length) return;
      const b = ub[0];
      if (b.t < 0) return;
      const d = b.d, t = b.t;
      const k = t < 0.35 ? U.ease.outBack(t / 0.35) : t > 3.8 ? Math.max(0, 1 - (t - 3.8) / 0.4) : 1;
      this.cam.screen(ctx);
      ctx.save();
      ctx.translate(640, 230);
      ctx.scale(k, k);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-330, -62); ctx.lineTo(345, -62); ctx.lineTo(330, 70); ctx.lineTo(-345, 70); ctx.closePath();
      ctx.fill(); ctx.stroke();
      SL.Doodle.title(ctx, 'NEW CHALLENGER!', 0, -14, 52, { color: '#d9362b' });
      SL.Doodle.title(ctx, d.name + ' UNLOCKED', 0, 46, 36, { color: d.colors.main });
      ctx.restore();
    }
    /** the pause key: Esc or P while watching; only Esc while you're playing (P is an ability) */
    pauseKey() {
      const I = SL.Input;
      if (!this.player) return I.hit('pause');
      return I.keyPressed('Escape');
    }
    updatePause(dt) {
      const I = SL.Input;
      // the move list: any key or a click goes back to the pause menu
      if (this.showMoves) {
        if (this.pauseKey() || I.hit('back') || I.hit('confirm') || I.mouse.clicked) { I.mouse.clicked = false; this.showMoves = false; Au().play('back'); }
        return;
      }
      if (this.pauseKey() || (!this.player && I.hit('back'))) { this.paused = false; return; }
      const it = this.pauseMenu.update(dt);
      if (!it) return;
      if (it.id === 'resume') this.paused = false;
      else if (it.id === 'moves') this.showMoves = true;
      else if (it.id === 'skip') this.finish('skip');
      else if (it.id === 'restart') this.finish('retry');
      else if (it.id === 'quit') this.finish('menu');
    }

    updateEnts(dt) {
      for (let i = this.ents.length - 1; i >= 0; i--) {
        const e = this.ents[i];
        if (this.timeStop && !e.dead) { const own = e.owner || e.f; if (own && own !== this.timeStop.f) continue; }
        if (!e.dead) { const K = SL.Skins.fxOn(e.owner || e.f); e.update(dt, this); SL.Skins.fxOff(K); }
        if (e.dead) this.ents.splice(i, 1);
      }
    }

    separate() {
      const [a, b] = this.fighters;
      if (a.passThrough || b.passThrough || a.state === 'ko' || b.state === 'ko') return;
      if (a.state === 'dash' || b.state === 'dash') return;
      const dx = b.x - a.x, dy = b.y - a.y;
      if (Math.abs(dx) < 34 && Math.abs(dy) < 90) {
        const push = (34 - Math.abs(dx)) / 2, s = dx === 0 ? (a.side ? 1 : -1) : U.sign(dx);
        a.x -= s * push;
        b.x += s * push;
        const W = this.arena.width;
        a.x = U.clamp(a.x, 26, W - 26);
        b.x = U.clamp(b.x, 26, W - 26);
      }
    }

    updateHitboxes(dt) {
      const H = this.hitboxes;
      for (let i = H.length - 1; i >= 0; i--) {
        const h = H[i];
        if (this.timeStop && h.owner !== this.timeStop.f) continue;
        h.t += dt;
        if (h.dead || h.t > h.life) { H.splice(i, 1); continue; }
        this.posHB(h);
      }
      // melee clashes (both sides swinging at the same moment)
      for (let i = 0; i < H.length; i++) {
        const h1 = H[i];
        if (!h1.clash || h1.dead || h1.t > (h1.owner.def.weapon ? 0.1 : 0.06)) continue;
        for (let j = i + 1; j < H.length; j++) {
          const h2 = H[j];
          if (!h2.clash || h2.dead || h2.owner === h1.owner || h2.t > (h2.owner.def.weapon ? 0.1 : 0.06)) continue;
          if (Math.abs(h1.x - h2.x) < h1.hw + h2.hw && Math.abs(h1.y - h2.y) < h1.hh + h2.hh) {
            const t1 = this.opp(h1.owner), t2 = this.opp(h2.owner);
            if (t1.isHit() || t2.isHit()) continue;
            this.meleeClash(h1, h2);
          }
        }
      }
      for (const h of H) {
        if (h.dead) continue;
        if (this.timeStop && h.owner !== this.timeStop.f) continue;
        const tg = this.opp(h.owner);
        const last = h.hit.get(tg);
        if (last !== undefined && !(h.multi && this.t - last >= h.multi)) continue;
        const over = (b) => b && Math.abs(h.x - b.x) < h.hw + b.hw && Math.abs(h.y - b.y) < h.hh + b.hh;
        let hb = tg.hurtbox(), alt = null;
        // a spirit standing out in front of its user can be struck too: the blow lands on the user
        if (!over(hb)) { alt = tg.altHurt(); hb = over(alt) ? alt : null; }
        // a boss is several bodies at once (eyes, gloves): any of them can be struck
        if (tg.hurtList) { hb = null; alt = null; for (const r of tg.hurtList()) if (over(r)) { hb = alt = r; break; } }
        if (hb) {
          const px = (Math.max(h.x - h.hw, hb.x - hb.hw) + Math.min(h.x + h.hw, hb.x + hb.hw)) / 2;
          const py = (Math.max(h.y - h.hh, hb.y - hb.hh) + Math.min(h.y + h.hh, hb.y + hb.hh)) / 2;
          tg.hitAlt = alt;
          const res = tg.takeHit(h, h.owner, px, py);
          tg.hitAlt = null;
          h.hit.set(tg, this.t);
          if (res) {
            if (h.onHit) h.onHit(tg, res, h, this);
            if (h.once) h.dead = true;
            if (h.shared) h.shared.add(tg);
          }
        }
      }
    }

    updateCamera(dt) {
      const W = this.arena.width;
      if (this.phase === 'epic') return; // (it's got its own)
      if (this.focus) {
        const f = this.focus;
        this.cam.follow(f.x, f.y, f.z, f.k || 6, dt);
        return;
      }
      if (this.boss && this.boss.def.boss.camera) { this.boss.def.boss.camera(this.boss, this, dt); return; }
      const [a, b] = this.fighters;
      let minx = Math.min(a.x, b.x), maxx = Math.max(a.x, b.x);
      // a fighter can ask for one more point to be kept in frame (Duko's Other)
      for (const f of this.fighters) if (typeof f.camX === 'number') { minx = Math.min(minx, f.camX); maxx = Math.max(maxx, f.camX); }
      const top = Math.min(a.y, b.y) - 150, bot = Math.max(a.y, b.y);
      const z = U.clamp(Math.min(1280 / (maxx - minx + 600), 720 / (bot - top + 330)), 0.5, 1.12);
      let x = (minx + maxx) / 2;
      let y = -201 / z;
      y = Math.min(y, top + 262 / z);
      const hw = 640 / z;
      x = U.clamp(x, hw, W - hw);
      this.cam.follow(x, y, z, 4.5, dt);
    }

    // ---------------- rendering ----------------
    render(ctx) {
      const cam = this.cam, A = this.arena, t = this.t;
      if (this.impactT > 0) { this.renderImpact(ctx); if (this.phase !== 'epic') this.drawHUD(ctx); return; }
      if (this.phase === 'epic') { this.epic.render(ctx); FX.drawOverlay(ctx); this.drawScreenFx(ctx); if (this.paused) this.drawPause(ctx); UI.drawMute(ctx); return; }
      A.drawBg(ctx, cam, t, this.as);
      FX.darkFloor = false; // (a stage with a black floor says so when it's drawn)
      A.drawStage(ctx, cam, t, this.as);
      cam.world(ctx);
      if (this.epic) { this.epic.draw(ctx); cam.world(ctx); }
      if (this.terrain) { this.terrain.draw(ctx); cam.world(ctx); }
      FX.drawDecals(ctx);
      this.drawShadows(ctx);
      if (A.reflect) this.drawReflections(ctx);
      this.drawGrade(ctx);
      cam.world(ctx);
      this.drawEnts(ctx, 'back');
      cam.world(ctx);
      if (this.epic) this.epic.drawBack(ctx);
      FX.draw(ctx, 0);
      const order = this.fighters.slice().sort((p, q) => this.prio(p) - this.prio(q));
      for (const f of order) { cam.world(ctx); f.draw(ctx); }
      cam.world(ctx);
      this.drawEnts(ctx, 'front');
      cam.world(ctx);
      FX.draw(ctx, 1);
      FX.drawOverlay(ctx);
      if (this.room) { cam.world(ctx); this.room.boxes(ctx); }
      A.drawFront(ctx, cam, t, this.as);
      cam.screen(ctx);
      this.drawScreenFx(ctx);
      if (this.phase !== 'result') this.drawCallouts(ctx);
      this.drawKillOverlay(ctx);
      const finale = this.kill && this.kill.epic && (!this.kill.done || this.kill.after < 2);
      if (this.phase === 'build') { if (this.shop) { this.shop.drawHUD(ctx); if (SL.Touch && SL.Touch.shop()) SL.Touch.drawShop(ctx, this.shop); } }
      else if ((this.phase !== 'intro' || this.pt > 2.85) && !finale && !(this.mixer && this.mixer.noHUD) && !(this.cine && this.cine.d.noHUD)) this.drawHUD(ctx); // (an ultimate can take the screen for itself: NULL's)
      if (this.phase === 'intro') this.drawIntro(ctx);
      if (this.cut) this.drawCutIn(ctx);
      if (this.phase !== 'result' && !this.cut && !finale) { this.cam.screen(ctx); this.talk.draw(ctx); }
      if (this.mixer && this.mixer.drawHUD && this.phase === 'fight' && !this.cut) { this.cam.screen(ctx); this.mixer.drawHUD(ctx); }
      if (this.epic && this.epic.card) { this.cam.screen(ctx); this.epic.drawCard(ctx); }
      this.drawAnns(ctx);
      if (!this.paused && !SL.Input.touchMode) this.drawKeysHint(ctx);
      // a fighter can put a screen of their own up (MASQUE's commands): over everything, and the touch buttons make way for it
      const own = this.phase === 'fight' ? this.fighters.find((f) => f.def.screen && f.def.screen.on(f)) : null;
      for (const f of this.fighters) if (f.def.screen && this.phase === 'fight' && !this.cut) { this.cam.screen(ctx); f.def.screen.draw(ctx, f, this); }
      if (!own && SL.Touch && SL.Touch.on() && this.phase !== 'intro') { this.cam.screen(ctx); SL.Touch.draw(ctx, this); }
      if ((this.phase === 'fight' || this.phase === 'ult') && !this.paused && !own) this.drawPauseBtn(ctx);
      if (this.training && !this.paused) {
        if (this.room) this.room.draw(ctx);
      }
      if (this.phase === 'result') this.drawResult(ctx);
      if (this.paused) this.drawPause(ctx);
      this.drawUnlocks(ctx);
      UI.drawMute(ctx);
    }
    prio(f) {
      // an ultimate or a kill can ask to be drawn behind its victim (a giant holding them up in front of himself)
      if (f.drawBehind) return -1;
      if (f.state === 'ult') return 3;
      if (f.state === 'attack' || f.state === 'ability') return 2;
      if (f.state === 'ko') return 0;
      return 1;
    }
    drawEnts(ctx, layer) {
      const list = [];
      for (const e of this.ents) {
        if ((e.layer || 'front') !== layer || e.dead) continue;
        list.push({ flt: e.raw ? null : SL.Skins.filterOf(e.owner || e.f), // (raw: it blends with what's under it, which a skin's filter would undo)
          draw: (c) => e.draw(c, this) });
      }
      SL.Skins.layers(ctx, list);
    }
    /** flat ink ellipse under each fighter on whatever surface is below them */
    drawShadows(ctx) {
      for (const f of this.fighters) {
        if (f.kv && (f.kv.hide || f.kv.noShadow)) continue;
        let gy = 0;
        for (const p of this.arena.platforms) if (f.x > p.x - 6 && f.x < p.x + p.w + 6 && p.y >= f.y - 2 && p.y < gy) gy = p.y;
        const h = gy - f.y, k = U.clamp(1 - h / 500, 0.25, 1);
        ctx.fillStyle = 'rgba(28,27,31,' + 0.16 * k + ')';
        ctx.beginPath();
        ctx.ellipse(f.x, gy - (gy === 0 ? 0 : 12), 34 * k, 6 * k, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawReflections(ctx) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-1400, 0, this.arena.width + 2800, 60);
      ctx.clip();
      ctx.scale(1, -1);
      for (const f of this.fighters) {
        if (f.y < -260) continue;
        ctx.save();
        ctx.translate(0, 0);
        f.pup.draw(ctx, { alpha: 0.22 * (1 + f.y / 260), noDecor: false });
        ctx.restore();
      }
      ctx.restore();
    }
    drawGrade(ctx) {
      const g = this.grade;
      if (g.sat < 0.01 && g.dark < 0.01 && g.tintA < 0.01) return;
      this.cam.screen(ctx);
      if (g.sat > 0.01) {
        ctx.globalCompositeOperation = 'saturation';
        ctx.globalAlpha = Math.min(1, g.sat);
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, 1280, 720);
      }
      if (g.tintA > 0.01) {
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = g.tintA;
        ctx.fillStyle = 'rgb(' + g.tint + ')';
        ctx.fillRect(0, 0, 1280, 720);
      }
      ctx.globalCompositeOperation = 'source-over';
      if (g.dark > 0.01) {
        ctx.globalAlpha = g.dark;
        ctx.fillStyle = INK;
        ctx.fillRect(0, 0, 1280, 720);
      }
      ctx.globalAlpha = 1;
    }
    renderImpact(ctx) {
      const cam = this.cam;
      const inv = Math.floor(this.impactT / 0.035) % 2 === 0;
      cam.screen(ctx);
      ctx.fillStyle = inv ? INK : '#fff';
      ctx.fillRect(0, 0, 1280, 720);
      const p = cam.toScreen(this.impactP.x, this.impactP.y);
      Art.speedLines(ctx, p.x, p.y, 70, 0.9, inv ? '#fff' : INK, 60);
      cam.world(ctx);
      for (const f of this.fighters) f.pup.draw(ctx, { sil: inv ? '#ffffff' : INK });
    }
    drawScreenFx(ctx) {
      if (this.lines > 0) {
        const p = this.linesP ? this.cam.toScreen(this.linesP.x, this.linesP.y) : { x: 640, y: 360 };
        Art.speedLines(ctx, p.x, p.y, 40, Math.min(0.35, this.lines * 2), this.linesC === '#fff' ? INK : this.linesC, 300);
      }
      if (this.flashA > 0.01) {
        ctx.globalAlpha = Math.min(1, this.flashA);
        ctx.fillStyle = 'rgb(' + this.flashC + ')';
        ctx.fillRect(0, 0, 1280, 720);
        ctx.globalAlpha = 1;
      }
    }

    // ---------------- HUD (flat: white panels, ink outlines) ----------------
    drawHUD(ctx) {
      this.cam.screen(ctx);
      for (let i = 0; i < 2; i++) this.drawBar(ctx, this.fighters[i], i);
      // timer
      const tx = 640, ty = 50;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 36);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const secs = Math.ceil(this.timer);
      if (this.boss) Art.text(ctx, 'VS', tx, ty + 13, { size: 36, color: INK });
      else Art.text(ctx, String(secs), tx, ty + 15, { size: 42, color: secs <= 10 ? '#d9362b' : INK });
      if (this.o.label) Art.text(ctx, this.o.label, tx, ty + 56, { size: 18, font: UI.FONT2, weight: '700', color: INK, stroke: '#fff', sw: 4 });
      // with the touch controls up, the buttons show the cooldowns (and sit where these rows go)
      const touch = this.player && SL.Touch && SL.Input.touchMode;
      if (!SL.Settings.get('hideIcons') && !touch) for (let i = 0; i < 2; i++) if (!this.fighters[i].def.boss) this.drawAbilities(ctx, this.fighters[i], i);
      // combo counters
      for (let i = 0; i < 2; i++) {
        const f = this.fighters[i];
        if (f.combo >= 2 && f.comboShow > 0) {
          const x = i === 0 ? 150 : 1130, y = 220;
          const pop = 1 + Math.max(0, f.comboShow - 1.2) * 2.5;
          ctx.save();
          ctx.globalAlpha = Math.min(1, f.comboShow * 2);
          ctx.translate(x, y);
          ctx.scale(pop, pop);
          ctx.transform(1, 0, -0.15, 1, 0, 0);
          UI.title(ctx, String(f.combo), 0, 0, 72, { color: f.def.colors.main });
          Art.text(ctx, 'HITS', 0, 30, { size: 28, color: INK, stroke: '#fff', sw: 5, italic: true });
          ctx.restore();
        }
      }
    }

    drawBar(ctx, f, side) {
      if (f.def.boss) { f.def.boss.drawBar(ctx, f, this); return; }
      const L = side === 0;
      const bw = 460, bh = 22, by = 32;
      const bx = L ? 116 : 1164 - bw;
      const t = this.t;
      ctx.save();
      UI.slant(ctx, bx, by, bw, bh, 10);
      ctx.clip();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx, by, bw, bh);
      const fr = U.clamp(f.hp / f.maxHp, 0, 1), gr = U.clamp(f.hpGhost / f.maxHp, 0, 1);
      // recent damage
      ctx.fillStyle = '#f2a093';
      if (L) ctx.fillRect(bx, by, bw * gr, bh); else ctx.fillRect(bx + bw * (1 - gr), by, bw * gr, bh);
      // life
      const low = fr < 0.25;
      ctx.fillStyle = low && Math.sin(t * 12) > 0 ? '#d9362b' : f.def.colors.main;
      if (L) ctx.fillRect(bx, by, bw * fr, bh); else ctx.fillRect(bx + bw * (1 - fr), by, bw * fr, bh);
      ctx.fillStyle = 'rgba(28,27,31,0.18)';
      for (let k = 1; k < 10; k++) ctx.fillRect(bx + (bw * k) / 10 - 1, by, 2, bh);
      // ultimate threshold marker
      ctx.fillStyle = INK;
      const mx = L ? bx + bw * SL.ULT_HP : bx + bw * (1 - SL.ULT_HP);
      ctx.fillRect(mx - 1.5, by, 3, bh);
      ctx.restore();
      UI.slant(ctx, bx, by, bw, bh, 10, null, INK, 3);
      if (this.champ && this.champ.f === f) this.champ.drawStuds(ctx, bx, by, bw, bh, L);
      // portrait
      UI.portrait(ctx, f.def, L ? 62 : 1218, 58, 44, t, !L);
      // hard-clear reward: a gold frame round the portrait, and the red star
      const hid = (f.def.base || f.def).id;
      if (SL.Skins && SL.Skins.hard(hid)) {
        const px = L ? 62 : 1218;
        ctx.save(); ctx.strokeStyle = SL.Skins.GOLD; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px, 58, 47, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        SL.Skins.hardMark(ctx, px + (L ? 34 : -34), 92, 11);
      }
      // name
      const fname = SL.nameOf(f);
      Art.text(ctx, fname, L ? bx + 4 : bx + bw - 4, by + bh + 32, { size: 30, align: L ? 'left' : 'right', italic: true, color: INK, stroke: '#fff', sw: 5 });
      ctx.font = 'italic 30px ' + UI.FONT;
      const nw = ctx.measureText(fname).width;
      // ultimate indicator
      const ix = L ? bx + nw + 22 : bx + bw - nw - 22, iy = by + bh + 22;
      const ready = f.ultUnlocked(), used = f.ultUsed;
      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(Math.PI / 4);
      const pulse = ready && !used ? 1 + 0.15 * Math.sin(t * 10) : 1;
      ctx.scale(pulse, pulse);
      ctx.fillStyle = used ? '#b9b4ab' : ready ? f.def.colors.main : '#fff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.fillRect(-9, -9, 18, 18);
      ctx.strokeRect(-9, -9, 18, 18);
      ctx.restore();
      let label, col;
      if (used) { label = 'ULTIMATE SPENT'; col = '#8e897f'; }
      else if (ready) { label = 'ULTIMATE READY'; col = Math.sin(t * 10) > -0.3 ? f.def.colors.main : INK; }
      else { label = 'ULTIMATE AWAKENS ≤50% HP'; col = '#6b665e'; }
      Art.text(ctx, label, L ? ix + 18 : ix - 18, iy + 6, { size: 16, font: UI.FONT2, weight: '700', align: L ? 'left' : 'right', color: col, stroke: '#fff', sw: 4 });
      if (this.talk) this.talk.drawChip(ctx, f, L ? bx + 4 : bx + bw - 4, by + bh + 44, L);
    }

    drawAbilities(ctx, f, side) {
      const L = side === 0, n = f.cds.length, S = 42, gap = 7;
      const total = n * (S + gap) + 54;
      const x0 = L ? 22 : 1258 - total;
      const y = 656;
      for (let i = 0; i <= n; i++) {
        const ult = i === n;
        const s = ult ? 50 : S;
        const x = x0 + i * (S + gap) + (ult ? 4 : 0), yy = ult ? y - 4 : y;
        const ab = ult ? f.def.ultimate : f.def.abilities[i];
        const cd = ult ? 0 : f.cds[i];
        const ready = ult ? f.ultUnlocked() && f.phaseOk !== false : cd <= 0;
        const used = ult && f.ultUsed;
        const lit = ult && ready && !used;
        ctx.save();
        ctx.translate(x + s / 2, yy + s / 2);
        UI.slant(ctx, -s / 2, -s / 2, s, s, 6, used ? '#d8d3ca' : lit ? f.def.colors.main : '#fff');
        ctx.fillStyle = ctx.strokeStyle = lit ? '#fff' : ready ? f.def.colors.main : '#a9a39a';
        if (ab.icon) ab.icon(ctx, s * 0.62);
        if (!ult && cd > 0) {
          ctx.save();
          UI.slant(ctx, -s / 2, -s / 2, s, s, 6);
          ctx.clip();
          ctx.fillStyle = 'rgba(28,27,31,0.28)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, s * 0.72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (cd / ab.cd));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          Art.text(ctx, cd.toFixed(cd < 1 ? 1 : 0), 0, 8, { size: 20, color: INK, stroke: '#fff', sw: 4 });
          // somebody has taken this move off them for now (f.abLock[i] = the colour of whoever did): a padlock in the corner
          const lk = f.abLock && f.abLock[i];
          if (lk) {
            ctx.fillStyle = lk; ctx.strokeStyle = INK; ctx.lineWidth = 2;
            ctx.fillRect(s * 0.12, -s * 0.5, 13, 10); ctx.strokeRect(s * 0.12, -s * 0.5, 13, 10);
            ctx.beginPath(); ctx.arc(s * 0.12 + 6.5, -s * 0.5, 4.5, Math.PI, 0); ctx.stroke();
          }
        } else if (!ult && f.abLock && f.abLock[i]) f.abLock[i] = null;
        if (ult && used) {
          ctx.strokeStyle = '#d9362b';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-13, -13); ctx.lineTo(13, 13); ctx.moveTo(13, -13); ctx.lineTo(-13, 13); ctx.stroke();
        } else if (ult && !ready) {
          ctx.fillStyle = INK;
          ctx.fillRect(-7, 0, 14, 10);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(0, -1, 5, Math.PI, 0); ctx.stroke();
        }
        const pulse = lit ? 1 + 0.08 * Math.sin(this.t * 9) : 1;
        ctx.scale(pulse, pulse);
        UI.slant(ctx, -s / 2, -s / 2, s, s, 6, null, INK, ready ? 3 : 2);
        ctx.restore();
        // your fighter: which key fires it
        if (f === this.player) keyCap(ctx, ult ? SL.Play.LABEL.ult : SL.Play.LABEL.ab[i] + ' ' + SL.Play.LABEL.abAlt[i], x + s / 2, yy - 9);
      }
    }
    /** while you play: the main keys along the bottom for the first few seconds of a fight, then on the pause screen */
    drawKeysHint(ctx) {
      const P = this.player;
      if (!P || this.phase !== 'fight') return;
      const k = this.fightT || 0, a = k < 0.4 ? k / 0.4 : k > 7 ? Math.max(0, 1 - (k - 7) / 0.8) : 1;
      if (a <= 0) return;
      const L = SL.Play.LABEL;
      ctx.save();
      ctx.globalAlpha = a;
      UI.slant(ctx, 360, 600, 560, 36, 10, 'rgba(255,255,255,0.92)', INK, 2);
      Art.text(ctx, 'A D move  ·  W jump  ·  S guard  ·  ' + L.attack + ' attack  ·  ' + L.dash + ' dash  ·  ' + L.ab.join(' ') + ' moves  ·  ' + L.ult + ' ultimate', 640, 624, { size: 15, font: UI.FONT2, weight: '700', color: INK });
      ctx.restore();
    }

    drawCallouts(ctx) {
      for (const c of this.callouts) {
        const k = c.t / c.life;
        const p = this.cam.toScreen(c.f.x, c.f.y - 150);
        const inK = U.ease.outBack(U.clamp(c.t / 0.18, 0, 1));
        const a = k > 0.75 ? (1 - k) / 0.25 : 1;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(U.clamp(p.x, 140, 1140), U.clamp(p.y, 140, 600));
        ctx.scale(inK, inK);
        ctx.font = 'italic 28px ' + UI.FONT;
        const w = ctx.measureText(c.name).width + 36;
        UI.slant(ctx, -w / 2, -23, w, 34, 10, c.f.def.colors.main, INK, 3);
        Art.text(ctx, c.name, 0, 4, { size: 28, italic: true, color: '#fff' });
        ctx.restore();
      }
    }

    drawAnns(ctx) {
      for (const a of this.anns) {
        const k = a.t / a.life;
        const pop = a.t < 0.2 ? U.lerp(2.2, 1, U.ease.out(a.t / 0.2)) : 1 + (a.t - 0.2) * 0.04;
        const alpha = k > 0.8 ? (1 - k) / 0.2 : 1;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(640, a.y);
        ctx.scale(pop, pop);
        ctx.transform(1, 0, -0.18, 1, 0, 0);
        UI.title(ctx, a.text, 0, 0, a.size, { grad: a.grad });
        ctx.restore();
      }
    }

    drawIntro(ctx) {
      const pt = this.pt;
      const show = (f, t0, t1, L) => {
        if (pt < t0 || pt > t1) return;
        const slide = U.ease.out(U.clamp((pt - t0) / 0.3, 0, 1));
        const out = U.clamp((pt - (t1 - 0.2)) / 0.2, 0, 1);
        ctx.save();
        ctx.globalAlpha = 1 - out;
        const x = L ? -500 + slide * 560 : 1780 - slide * 560;
        UI.slant(ctx, x - 340, 480, 680, 112, 36, f.def.colors.main, INK, 4);
        Art.text(ctx, f.def.kanji, x + (L ? 230 : -230), 556, { size: 64, font: UI.JP, weight: '900', color: 'rgba(255,255,255,0.3)' });
        UI.title(ctx, f.def.name, x + (L ? -20 : 20), 556, 80, { color: '#fff' });
        Art.text(ctx, f.def.title.toUpperCase(), x + (L ? -10 : 10), 582, { size: 20, font: UI.FONT2, weight: '700', color: '#fff' });
        ctx.restore();
      };
      show(this.fighters[0], 0.15, 1.45, true);
      show(this.fighters[1], 1.55, 2.85, false);
      if (pt < 2.9) {
        ctx.fillStyle = INK;
        const lb = 56 * Math.min(1, pt * 3);
        ctx.fillRect(0, 0, 1280, lb);
        ctx.fillRect(0, 720 - lb, 1280, lb);
        UI.hint(ctx, 'ENTER / TAP — skip', 1250, 700, 'right');
      }
    }

    drawCutIn(ctx) {
      const c = this.cut, f = c.f, def = f.def, ult = def.ultimate;
      const t = c.t, dur = c.dur;
      const inK = U.ease.out(U.clamp(t / 0.2, 0, 1));
      const outK = U.ease.in2(U.clamp((t - (dur - 0.25)) / 0.25, 0, 1));
      ctx.save();
      ctx.fillStyle = 'rgba(28,27,31,' + 0.45 * (1 - outK) + ')';
      ctx.fillRect(0, 0, 1280, 720);
      ctx.translate(640, 360);
      ctx.rotate(-0.1);
      const h = 250 * (1 - outK * 0.9);
      const sx = (1 - inK) * -1600 + outK * 1600;
      ctx.translate(sx, 0);
      ctx.beginPath();
      ctx.rect(-1000, -h / 2, 2000, h);
      ctx.save();
      ctx.clip();
      ctx.fillStyle = def.colors.main;
      ctx.fillRect(-1000, -h / 2, 2000, h);
      // streaming speed lines
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      const r = U.rng(Math.floor(t * 30));
      for (let i = 0; i < 30; i++) {
        const yy = -h / 2 + r() * h, len = 200 + r() * 500, xx = 1000 - ((t * 3000 + r() * 2000) % 2400);
        ctx.fillRect(xx, yy, len, 1 + r() * 3);
      }
      // character bust
      const cp = this.cutPup;
      cp.place(-420, 600, 1, true);
      cp.update(1 / 60);
      // ink silhouette with a white edge so the bust reads on the fighter's own colour
      ctx.save();
      for (const o of [[-5, 0], [5, 0], [0, -5], [0, 5]]) {
        ctx.translate(o[0], o[1]);
        cp.draw(ctx, { sil: '#fff' });
        ctx.translate(-o[0], -o[1]);
      }
      ctx.restore();
      cp.draw(ctx, { sil: INK });
      ctx.restore();
      const tx = 120 + (1 - inK) * 300;
      Art.text(ctx, ult.kanji, tx, 10, { size: 120, font: UI.JP, weight: '900', color: '#fff', stroke: INK, sw: 8, align: 'center' });
      UI.title(ctx, ult.name.toUpperCase(), tx, 80, 52, { color: '#fff' });
      ctx.fillStyle = INK;
      ctx.fillRect(-1000, -h / 2 - 5, 2000, 6);
      ctx.fillRect(-1000, h / 2 - 1, 2000, 6);
      ctx.restore();
      if (t < 0.12) {
        ctx.fillStyle = 'rgba(255,255,255,' + (1 - t / 0.12) + ')';
        ctx.fillRect(0, 0, 1280, 720);
      }
    }

    drawPauseBtn(ctx) {
      ctx.globalAlpha = SL.Input.touchMode ? 0.8 : 0.45;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(640, 134, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.fillRect(633, 126, 5, 16);
      ctx.fillRect(642, 126, 5, 16);
      // the speed toggle beside it
      const sp = SL.Game.speed || 1;
      ctx.globalAlpha = sp > 1 ? 0.95 : SL.Input.touchMode ? 0.8 : 0.45;
      UI.slant(ctx, 668, 121, 44, 26, 6, sp > 1 ? '#d9362b' : '#fff', INK, 2.5);
      ctx.font = 'italic 20px ' + UI.FONT;
      ctx.textAlign = 'center';
      ctx.fillStyle = sp > 1 ? '#fff' : INK;
      ctx.fillText(sp + '×', 690, 142);
      ctx.globalAlpha = 1;
    }

    drawResult(ctx) {
      const w = this.winner, k = U.ease.out(U.clamp(this.rt / 0.5, 0, 1));
      ctx.save();
      ctx.globalAlpha = k;
      const px = 700 + (1 - k) * 200;
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.beginPath();
      ctx.moveTo(px + 60, 0); ctx.lineTo(1290, 0); ctx.lineTo(1290, 720); ctx.lineTo(px, 720);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px + 60, 0); ctx.lineTo(px, 720);
      ctx.stroke();
      ctx.fillStyle = w.def.colors.main;
      ctx.beginPath();
      ctx.moveTo(px + 66, 0); ctx.lineTo(px + 84, 0); ctx.lineTo(px + 24, 720); ctx.lineTo(px + 6, 720);
      ctx.closePath();
      ctx.fill();
      const x = 990 + (1 - k) * 200;
      const pl = this.player;
      Art.text(ctx, pl ? (w === pl ? 'YOU WIN!' : 'YOU LOSE') : 'WINNER', x, 120, { size: 34, font: UI.FONT2, weight: '700', color: pl && w !== pl ? '#d9362b' : '#8e897f' });
      SL.Doodle.title(ctx, w.hudName || w.def.name, x, 210, 92, { color: w.def.colors.main });
      Art.text(ctx, w.def.title, x, 250, { size: 24, font: UI.FONT2, weight: '700', color: INK });
      const stats = [
        ['MAX COMBO', w.maxCombo + ' HITS'],
        ['DAMAGE DEALT', String(w.dmgDealt)],
        ['ABILITIES USED', String(w.abilitiesUsed)],
        ['ULTIMATE', w.ultUsed ? 'UNLEASHED' : 'NOT NEEDED'],
        ['HP LEFT', Math.ceil((w.hp / w.maxHp) * 100) + '%'],
      ];
      ctx.font = '700 20px ' + UI.FONT2;
      stats.forEach((s, i) => {
        const y = 300 + i * 30;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#8e897f';
        ctx.fillText(s[0], x - 170, y);
        ctx.textAlign = 'right';
        ctx.fillStyle = INK;
        ctx.fillText(s[1], x + 170, y);
      });
      if (this.timeOut) Art.text(ctx, 'decided on time', x, 450, { size: 18, font: UI.FONT2, weight: '700', color: '#d9362b' });
      ctx.restore();
      if (this.resultMenu) this.resultMenu.draw(ctx);
    }

    drawPause(ctx) {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(0, 0, 1280, 720);
      SL.Doodle.timeline(ctx, this.t, 'PAUSED');
      if (this.player && this.showMoves) {
        const d = this.player.def;
        SL.Doodle.title(ctx, d.name + '\'S MOVES', 640, 120, 64, { color: d.colors.main });
        UI.abilityCards(ctx, d, 191, 236);
        ctx.font = '700 15px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#77726a';
        ctx.fillText('ESC / CLICK  —  BACK', 640, 640);
        return;
      }
      if (this.player) {
        SL.Doodle.title(ctx, 'PAUSED', 640, 120, 80);
        this.pauseMenu.draw(ctx);
        SL.Play.drawControls(ctx, 640, 440, this.player.def);
        return;
      }
      SL.Doodle.title(ctx, 'PAUSED', 640, 250, 100);
      this.pauseMenu.draw(ctx);
    }
  }
  SL.Match = Match;
})();
