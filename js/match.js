/* Stick Legends — a single fight: phases, hit resolution, cinematics, camera and HUD */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, UI = SL.UI;
  const Au = () => SL.Audio;

  const ELEM_RGB = { fire: '255,150,50', ice: '170,230,255' };

  class Match {
    /**
     * o: { a: def, b: def, arena: id, humans: [bool,bool], levels: [lvl,lvl], label, mode, onEnd(res) }
     */
    constructor(o) {
      this.o = o;
      this.arena = SL.Arenas.get(o.arena);
      this.as = this.arena.init ? this.arena.init(this) : {};
      FX.reset();
      this.fighters = [new SL.Fighter(o.a, 0, this), new SL.Fighter(o.b, 1, this)];
      const W = this.arena.width;
      this.fighters[0].x = W / 2 - 340;
      this.fighters[1].x = W / 2 + 340;
      this.fighters[0].facing = 1;
      this.fighters[1].facing = -1;
      this.human = null;
      this.fighters.forEach((f, i) => {
        if (o.humans && o.humans[i]) { f.ctrl = new SL.HumanController(f); this.human = this.human || f; }
        else f.ctrl = new SL.AIController(f, (o.levels && o.levels[i]) || 'normal');
        f.pup.place(f.x, f.y, f.facing, true);
        f.pup.update(1 / 60);
      });
      this.ents = [];
      this.hitboxes = [];
      this.cam = new SL.Camera();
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
      this.winner = null;
      this.loser = null;
      this.resultMenu = null;
      this.ended = false;
      if (this.human) SL.Input.setupTouch(this.human.def.abilities.length);
      SL.Input.showTouch = !!this.human;
      Au().playMusic('battle');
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
    callout(f, name) { this.callouts.push({ f, name, t: 0, life: 1.1 }); }

    onHit(src, tgt, h, px, py, dmg, kind, shatter) {
      if (kind === 'chip') {
        FX.sparks(px, py, 3, ELEM_RGB[h.element] || '255,255,255');
        tgt.ghostDelay = 0.4;
        return;
      }
      const power = U.clamp(dmg / 45, 0.6, 2.2);
      const rgb = ELEM_RGB[h.element] || '255,255,255';
      const dir = U.sign(tgt.x - src.x) || 1;
      FX.hitSpark(px, py, dir, rgb, power * 0.85);
      if (h.element === 'fire') { FX.fireBurst(px, py, 8 * power, 240, 0.8); Au().play('fire', 0.6); }
      else if (h.element === 'ice') { FX.iceBurst(px, py, 6 * power, 240, 0.7); Au().play('ice', 0.7); }
      if (shatter) {
        FX.iceBurst(tgt.x, tgt.y - 55, 34, 520, 1.3);
        FX.text(tgt.x, tgt.y - 150, 'SHATTER!', '#c8f4ff', 38);
        Au().play('shatter');
      }
      if (kind === 'freeze') {
        FX.text(tgt.x, tgt.y - 150, 'FROZEN!', '#c8f4ff', 34);
        FX.iceBurst(tgt.x, tgt.y - 55, 16, 300);
        Au().play('freeze');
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
    }
    onBlock(src, tgt, h, px, py) {
      FX.sparks(px, py, 10, ELEM_RGB[tgt.def.element], U.sign(src.x - tgt.x) > 0 ? 0 : Math.PI, 1.0, 600);
      FX.ring(tgt.x + tgt.facing * 22, tgt.y - 56, { r0: 20, r1: 70, life: 0.2, color: tgt.def.elementRGB, w: 4 });
      this.hitstop = Math.max(this.hitstop, 0.04);
      this.cam.shake(3);
      Au().play('block');
      tgt.ghostDelay = 0.55;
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
        FX.steam(mx, my, 16);
        FX.ring(mx, my, { r0: 10, r1: 90, life: 0.3, color: '255,255,255', w: 5 });
        Au().play('fire', 0.6);
        Au().play('ice', 0.6);
      } else FX.sparks(mx, my, 12, '255,255,255');
      FX.text(mx, my - 40, 'CLASH!', '#fff', 26);
      this.cam.shake(5);
    }
    meleeClash(h1, h2) {
      h1.dead = h2.dead = true;
      const a = h1.owner, b = h2.owner;
      const mx = (h1.x + h2.x) / 2, my = (h1.y + h2.y) / 2;
      for (const f of [a, b]) {
        f.interrupt();
        f.vx = U.sign(f.x - mx) * 420 || 420;
        f.setState('hurt', true);
        f.stun = 0.2;
      }
      FX.hitSpark(mx, my, 1, '255,240,200', 2);
      FX.sparks(mx, my, 30, '255,255,255', undefined, 0, 1100);
      FX.ring(mx, my, { r0: 10, r1: 170, life: 0.4, color: '255,255,255', w: 8 });
      FX.text(mx, my - 70, 'CLASH!', '#fff3a0', 44);
      this.flash('255,255,255', 0.5);
      this.hitstop = 0.16;
      this.cam.shake(12);
      this.cam.zoomPunch(0.12);
      this.speed(0.3, mx, my);
      Au().play('clash');
    }

    // ---------------- ultimate cinematic ----------------
    startUlt(f) {
      const o = this.opp(f);
      f.ultUsed = true;
      f.interrupt();
      o.interrupt();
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
          FX.add({ type: f.def.element === 'fire' ? 'fire' : 'frost', x: f.x + Math.cos(a) * 120, y: f.y - 60 + Math.sin(a) * 120, vx: -Math.cos(a) * 300, vy: -Math.sin(a) * 300, life: 0.4, size: 12, size1: 3 });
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
      const done = c.def.update(c, dt, this);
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
      const real = Math.round(dmg);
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
      if (c.o.hp <= 0) c.o.koLaunch(vx, vy);
      else c.o.launch(vx, vy, 8);
      c.released = true;
    }
    endUlt() {
      const c = this.cine;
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
        c.o.launch(c.o.facing * -300, -400, 6);
      }
      if (c.o.state === 'ko') this.startKO(c.o);
    }

    // ---------------- KO / time up ----------------
    startKO(loser) {
      if (this.phase === 'ko' || this.phase === 'result') return;
      this.phase = 'ko';
      this.pt = 0;
      this.loser = loser;
      this.winner = this.opp(loser);
      this.slow(0.22, 1.3);
      this.impact(loser.x, loser.y - 60, 0.14);
      this.flash('255,255,255', 0.85);
      this.cam.shake(22);
      this.focus = { x: loser.x, y: loser.y - 80, z: 1.35, k: 5 };
      this.announce('K.O.', { size: 190, life: 2.2, grad: [[0, '#ffffff'], [0.45, '#ff6a6a'], [1, '#a30000']] });
      if (this.winner.hp >= this.winner.maxHp) this.announce('PERFECT', { size: 70, life: 2.2, y: 450, grad: [[0, '#fff'], [1, '#7fe0ff']] });
      Au().play('ko');
      Au().play('cheer');
      Au().stopMusic(1.5);
      this.as.hype = 1;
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
      this.announce('TIME!', { size: 160, life: 2 });
      Au().play('taiko');
      Au().stopMusic(1.5);
    }

    // ---------------- main update ----------------
    update(dt) {
      const I = SL.Input;
      UI.muteClick();
      if (this.phase === 'result') { this.updateResult(dt); return; }
      if (this.paused) { this.updatePause(dt); return; }
      const pauseTap = I.mouse.clicked && Math.hypot(I.mouse.x - 640, I.mouse.y - 134) < 26;
      if ((I.hit('pause') || pauseTap) && this.phase !== 'intro') {
        I.mouse.clicked = false;
        this.paused = true;
        const pm = [{ label: 'RESUME', id: 'resume' }, { label: 'RESTART MATCH', id: 'restart' }, { label: 'QUIT TO TITLE', id: 'quit' }];
        if (!this.human && this.o.mode === 'tournament') pm.splice(1, 1, { label: 'SKIP MATCH', id: 'skip' });
        this.pauseMenu = new UI.Menu(pm, { x: 640, y: 330, w: 360 });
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
        case 'intro': this.updateIntro(dt); break;
        case 'fight': this.updateFight(sdt); break;
        case 'ult': this.updateUlt(sdt); break;
        case 'ko': this.updateKO(sdt, dt); break;
      }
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
      if ((I.hit('confirm') || I.click() || I.hit('attack')) && this.pt < 2.9) { this.pt = 2.9; a.setState('idle', true); b.setState('idle', true); }
      const pt = this.pt;
      const cross = (t) => prev < t && pt >= t;
      if (cross(0.01)) { a.setState('intro', true); Au().play('whoosh'); }
      if (cross(1.45)) { b.setState('intro', true); Au().play('whoosh'); a.setState('idle', true); }
      if (cross(2.85)) b.setState('idle', true);
      if (pt < 1.45) this.focus = { x: a.x + 40, y: a.y - 85, z: 1.55, k: 5 };
      else if (pt < 2.85) this.focus = { x: b.x - 40, y: b.y - 85, z: 1.55, k: 5 };
      else this.focus = null;
      if (cross(2.95)) { this.announce(this.o.label || 'READY', { size: 76, life: 0.95, grad: [[0, '#ffffff'], [1, '#9ad8ff']] }); Au().play('taiko', 0.6); }
      if (cross(3.75)) {
        this.announce('FIGHT!', { size: 170, life: 1.0 });
        Au().play('taiko');
        Au().play('cheer');
        this.cam.shake(8);
        this.flash('255,255,255', 0.3);
      }
      for (const f of this.fighters) f.update(dt);
      if (pt >= 3.9) {
        this.phase = 'fight';
        for (const f of this.fighters) if (f.state === 'intro') f.setState('idle', true);
      }
    }

    updateFight(dt) {
      this.timer -= dt;
      if (this.timer <= 0) { this.timer = 0; this.timeUp(); }
      for (const f of this.fighters) f.update(dt);
      this.separate();
      this.updateEnts(dt);
      this.updateHitboxes(dt);
      for (const f of this.fighters) {
        if (f.state === 'ko') { this.startKO(f); break; }
      }
      // combo resets when the victim recovers
      for (const f of this.fighters) {
        const o = this.opp(f);
        if (!o.isHit() && f.comboShow <= 0) f.combo = 0;
      }
    }

    updateKO(sdt, dt) {
      this.pt += dt;
      for (const f of this.fighters) f.update(sdt);
      this.separate();
      this.updateEnts(sdt);
      this.hitboxes.length = 0;
      const w = this.winner;
      if (this.pt > 1.5 && !this.koFocusW) {
        this.koFocusW = true;
        this.focus = { x: w.x, y: w.y - 80, z: 1.3, k: 3 };
      }
      if (this.koFocusW) this.focus.x = U.damp(this.focus.x, w.x, 4, dt);
      if (this.pt > 1.7 && w.state !== 'victory' && w.isFree() && w.onGround) {
        w.face();
        w.setState('victory', true);
        if (!this.victoryMusic) { this.victoryMusic = true; Au().playMusic('victory'); }
      }
      if (this.pt > 2.0 && !this.winAnn) {
        this.winAnn = true;
        this.announce(w.def.name + ' WINS!', { size: 96, life: 2.6, y: 250, grad: [[0, '#ffffff'], [0.5, w.def.colors.light], [1, w.def.colors.main]] });
      }
      if (this.pt > 4.2) this.enterResult();
    }

    enterResult() {
      this.phase = 'result';
      this.rt = 0;
      const mode = this.o.mode, humanLost = this.human && this.loser === this.human;
      let items;
      if (mode === 'tournament' && humanLost) items = [{ label: 'RETRY MATCH', id: 'retry' }, { label: 'ACCEPT FATE', id: 'continue', sub: 'tournament goes on without you' }];
      else if (mode === 'quick') items = [{ label: 'REMATCH', id: 'rematch' }, { label: 'CHARACTER SELECT', id: 'select' }, { label: 'TITLE', id: 'menu' }];
      else if (mode === 'watch') items = [{ label: 'WATCH AGAIN', id: 'rematch' }, { label: 'NEW MATCHUP', id: 'select' }, { label: 'TITLE', id: 'menu' }];
      else items = [{ label: 'CONTINUE', id: 'continue' }];
      this.resultMenu = new UI.Menu(items, { x: 960, y: 470, w: 380, h: 52, accent: [this.winner.def.colors.main, this.winner.def.colors.dark] });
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
      SL.Input.showTouch = false;
      if (this.o.onEnd) this.o.onEnd({ winner: this.winner ? this.winner.def : null, loser: this.loser ? this.loser.def : null, action, match: this });
    }
    updatePause(dt) {
      const I = SL.Input;
      if (I.hit('pause') || I.hit('back')) { this.paused = false; return; }
      const it = this.pauseMenu.update(dt);
      if (!it) return;
      if (it.id === 'resume') this.paused = false;
      else if (it.id === 'restart') this.finish('restart');
      else if (it.id === 'skip') this.finish('skip');
      else if (it.id === 'quit') this.finish('menu');
    }

    updateEnts(dt) {
      for (let i = this.ents.length - 1; i >= 0; i--) {
        const e = this.ents[i];
        if (!e.dead) e.update(dt, this);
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
        h.t += dt;
        if (h.dead || h.t > h.life) { H.splice(i, 1); continue; }
        this.posHB(h);
      }
      // melee clashes (both sides swinging at the same moment)
      for (let i = 0; i < H.length; i++) {
        const h1 = H[i];
        if (!h1.clash || h1.dead || h1.t > 0.06) continue;
        for (let j = i + 1; j < H.length; j++) {
          const h2 = H[j];
          if (!h2.clash || h2.dead || h2.owner === h1.owner || h2.t > 0.06) continue;
          if (Math.abs(h1.x - h2.x) < h1.hw + h2.hw && Math.abs(h1.y - h2.y) < h1.hh + h2.hh) {
            const t1 = this.opp(h1.owner), t2 = this.opp(h2.owner);
            if (t1.isHit() || t2.isHit()) continue;
            this.meleeClash(h1, h2);
          }
        }
      }
      for (const h of H) {
        if (h.dead) continue;
        const tg = this.opp(h.owner);
        const last = h.hit.get(tg);
        if (last !== undefined && !(h.multi && this.t - last >= h.multi)) continue;
        const hb = tg.hurtbox();
        if (Math.abs(h.x - hb.x) < h.hw + hb.hw && Math.abs(h.y - hb.y) < h.hh + hb.hh) {
          const px = (Math.max(h.x - h.hw, hb.x - hb.hw) + Math.min(h.x + h.hw, hb.x + hb.hw)) / 2;
          const py = (Math.max(h.y - h.hh, hb.y - hb.hh) + Math.min(h.y + h.hh, hb.y + hb.hh)) / 2;
          const res = tg.takeHit(h, h.owner, px, py);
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
      if (this.focus) {
        const f = this.focus;
        this.cam.follow(f.x, f.y, f.z, f.k || 6, dt);
        return;
      }
      const [a, b] = this.fighters;
      const minx = Math.min(a.x, b.x), maxx = Math.max(a.x, b.x);
      const top = Math.min(a.y, b.y) - 150, bot = Math.max(a.y, b.y);
      const z = U.clamp(Math.min(1280 / (maxx - minx + 600), 720 / (bot - top + 330)), 0.5, 1.12);
      let x = (minx + maxx) / 2;
      let y = -201 / z;
      y = Math.min(y, top + 262 / z);
      const hw = 640 / z;
      x = U.clamp(x, -230 + hw, W + 230 - hw);
      this.cam.follow(x, y, z, 4.5, dt);
    }

    // ---------------- rendering ----------------
    render(ctx) {
      const cam = this.cam, A = this.arena, t = this.t;
      if (this.impactT > 0) { this.renderImpact(ctx); this.drawHUD(ctx); return; }
      A.drawBg(ctx, cam, t, this.as);
      A.drawStage(ctx, cam, t, this.as);
      cam.world(ctx);
      FX.drawDecals(ctx);
      if (A.reflect) this.drawReflections(ctx);
      this.drawGrade(ctx);
      cam.world(ctx);
      this.drawEnts(ctx, 'back');
      cam.world(ctx);
      FX.draw(ctx, 0);
      const order = this.fighters.slice().sort((p, q) => this.prio(p) - this.prio(q));
      for (const f of order) { cam.world(ctx); f.draw(ctx); }
      cam.world(ctx);
      this.drawEnts(ctx, 'front');
      cam.world(ctx);
      FX.draw(ctx, 1);
      FX.drawOverlay(ctx);
      A.drawFront(ctx, cam, t, this.as);
      cam.screen(ctx);
      this.drawScreenFx(ctx);
      if (this.phase !== 'result') this.drawCallouts(ctx);
      if (this.phase !== 'intro' || this.pt > 2.85) this.drawHUD(ctx);
      if (this.phase === 'intro') this.drawIntro(ctx);
      if (this.cut) this.drawCutIn(ctx);
      this.drawAnns(ctx);
      if (SL.Input.touchMode && this.human && this.phase !== 'result' && !this.paused) this.drawTouch(ctx);
      if ((this.phase === 'fight' || this.phase === 'ult') && !this.paused) this.drawPauseBtn(ctx);
      if (this.phase === 'result') this.drawResult(ctx);
      if (this.paused) this.drawPause(ctx);
      UI.drawMute(ctx);
    }
    prio(f) {
      if (f.state === 'ult') return 3;
      if (f.state === 'attack' || f.state === 'ability') return 2;
      if (f.state === 'ko') return 0;
      return 1;
    }
    drawEnts(ctx, layer) {
      for (const e of this.ents) {
        if ((e.layer || 'front') !== layer || e.dead) continue;
        e.draw(ctx, this);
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
        ctx.fillStyle = '#05030a';
        ctx.fillRect(0, 0, 1280, 720);
      }
      ctx.globalAlpha = 1;
    }
    renderImpact(ctx) {
      const cam = this.cam;
      const inv = Math.floor(this.impactT / 0.035) % 2 === 0;
      cam.screen(ctx);
      ctx.fillStyle = inv ? '#000' : '#fff';
      ctx.fillRect(0, 0, 1280, 720);
      const p = cam.toScreen(this.impactP.x, this.impactP.y);
      Art.speedLines(ctx, p.x, p.y, 70, 0.9, inv ? '#ff3a3a' : '#000', 60);
      cam.world(ctx);
      for (const f of this.fighters) f.pup.draw(ctx, { sil: inv ? '#ffffff' : '#000000' });
      cam.screen(ctx);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = inv ? 0.9 : 0;
      ctx.drawImage(SL.glow('255,255,255', true), p.x - 90, p.y - 90, 180, 180);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    drawScreenFx(ctx) {
      if (this.lines > 0) {
        const p = this.linesP ? this.cam.toScreen(this.linesP.x, this.linesP.y) : { x: 640, y: 360 };
        Art.speedLines(ctx, p.x, p.y, 46, Math.min(0.5, this.lines * 2.5), this.linesC, 260);
      }
      Art.vignette(ctx, 0.5);
      const h = this.human;
      if (h && h.hp > 0 && h.hp / h.maxHp < 0.25 && this.phase === 'fight') {
        Art.vignette(ctx, 0.25 + 0.2 * Math.sin(this.t * 7), '200,0,0');
      }
      if (this.flashA > 0.01) {
        ctx.globalAlpha = Math.min(1, this.flashA);
        ctx.fillStyle = 'rgb(' + this.flashC + ')';
        ctx.fillRect(0, 0, 1280, 720);
        ctx.globalAlpha = 1;
      }
    }

    // ---------------- HUD ----------------
    drawHUD(ctx) {
      this.cam.screen(ctx);
      for (let i = 0; i < 2; i++) this.drawBar(ctx, this.fighters[i], i);
      // timer
      const tx = 640, ty = 50;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.fillStyle = 'rgba(10,6,20,0.82)';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 38);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const secs = Math.ceil(this.timer);
      Art.text(ctx, String(secs), tx, ty + 15, { size: 44, color: secs <= 10 ? '#ff5a5a' : '#fff', stroke: '#000', sw: 5 });
      if (this.o.label) Art.text(ctx, this.o.label, tx, ty + 56, { size: 18, font: UI.FONT2, weight: '700', color: '#ffe9a8', stroke: 'rgba(0,0,0,0.8)', sw: 4 });
      // ability bars
      for (let i = 0; i < 2; i++) {
        const f = this.fighters[i];
        if (SL.Input.touchMode && this.human && this.phase !== 'result') continue;
        this.drawAbilities(ctx, f, i);
      }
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
          UI.title(ctx, String(f.combo), 0, 0, 72, { grad: [[0, '#fff'], [1, f.def.colors.main]] });
          Art.text(ctx, 'HITS', 0, 30, { size: 30, color: '#fff', stroke: '#000', sw: 5, italic: true });
          ctx.restore();
        }
      }
    }

    drawBar(ctx, f, side) {
      const L = side === 0;
      const bw = 460, bh = 24, by = 30;
      const bx = L ? 116 : 1164 - bw;
      const t = this.t;
      // frame
      UI.slant(ctx, bx - 8, by - 7, bw + 16, bh + 14, 16, 'rgba(8,4,16,0.8)', 'rgba(255,255,255,0.85)', 2);
      ctx.save();
      UI.slant(ctx, bx, by, bw, bh, 12);
      ctx.clip();
      ctx.fillStyle = 'rgba(60,10,20,0.9)';
      ctx.fillRect(bx, by, bw, bh);
      const fr = U.clamp(f.hp / f.maxHp, 0, 1), gr = U.clamp(f.hpGhost / f.maxHp, 0, 1);
      // ghost (recent damage)
      ctx.fillStyle = '#ff3b3b';
      if (L) ctx.fillRect(bx, by, bw * gr, bh); else ctx.fillRect(bx + bw * (1 - gr), by, bw * gr, bh);
      // life
      const low = fr < 0.25;
      const g = ctx.createLinearGradient(0, by, 0, by + bh);
      if (low && Math.sin(t * 12) > 0) { g.addColorStop(0, '#ffb0b0'); g.addColorStop(1, '#ff2020'); }
      else { g.addColorStop(0, f.def.colors.light); g.addColorStop(0.5, f.def.colors.main); g.addColorStop(1, f.def.colors.dark); }
      ctx.fillStyle = g;
      if (L) ctx.fillRect(bx, by, bw * fr, bh); else ctx.fillRect(bx + bw * (1 - fr), by, bw * fr, bh);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(bx, by + 2, bw, 4);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      for (let k = 1; k < 10; k++) ctx.fillRect(bx + (bw * k) / 10, by, 2, bh);
      // ult threshold marker
      ctx.fillStyle = '#fff';
      const mx = L ? bx + bw * SL.ULT_HP : bx + bw * (1 - SL.ULT_HP);
      ctx.fillRect(mx - 1.5, by, 3, bh);
      ctx.restore();
      // portrait
      UI.portrait(ctx, f.def, L ? 62 : 1218, 58, 44, t, !L);
      // name
      Art.text(ctx, f.def.name, L ? bx + 4 : bx + bw - 4, by + bh + 32, { size: 30, align: L ? 'left' : 'right', italic: true, color: '#fff', stroke: '#000', sw: 5 });
      ctx.font = 'italic 30px ' + UI.FONT;
      const nw = ctx.measureText(f.def.name).width;
      // ultimate indicator
      const ix = L ? bx + nw + 22 : bx + bw - nw - 22, iy = by + bh + 22;
      const ready = f.ultUnlocked(), used = f.ultUsed;
      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(Math.PI / 4);
      const pulse = ready ? 1 + 0.15 * Math.sin(t * 10) : 1;
      ctx.scale(pulse, pulse);
      ctx.fillStyle = used ? '#444' : ready ? f.def.colors.light : 'rgba(255,255,255,0.15)';
      ctx.strokeStyle = used ? '#777' : '#fff';
      ctx.lineWidth = 2;
      ctx.fillRect(-9, -9, 18, 18);
      ctx.strokeRect(-9, -9, 18, 18);
      ctx.restore();
      let label, col;
      if (used) { label = 'ULTIMATE SPENT'; col = 'rgba(255,255,255,0.4)'; }
      else if (ready) { label = f === this.human ? 'ULTIMATE READY — [SPACE]' : 'ULTIMATE READY'; col = Math.sin(t * 10) > -0.3 ? '#fff6a0' : f.def.colors.light; }
      else { label = 'ULTIMATE AWAKENS ≤50% HP'; col = 'rgba(255,255,255,0.55)'; }
      Art.text(ctx, label, L ? ix + 18 : ix - 18, iy + 6, { size: 16, font: UI.FONT2, weight: '700', align: L ? 'left' : 'right', color: col, stroke: 'rgba(0,0,0,0.85)', sw: 4 });
      if (ready && !used) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 10);
        ctx.drawImage(SL.glow(f.def.elementRGB, false), ix - 30, iy - 30, 60, 60);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    }

    drawAbilities(ctx, f, side) {
      const L = side === 0, n = f.cds.length, S = 46, gap = 7;
      const total = n * (S + gap) + 58;
      const x0 = L ? 22 : 1258 - total;
      const y = 652;
      const human = f === this.human;
      for (let i = 0; i <= n; i++) {
        const ult = i === n;
        const s = ult ? 54 : S;
        const x = x0 + i * (S + gap) + (ult ? 4 : 0), yy = ult ? y - 4 : y;
        const ab = ult ? f.def.ultimate : f.def.abilities[i];
        const cd = ult ? 0 : f.cds[i];
        const ready = ult ? f.ultUnlocked() && f.phaseOk !== false : cd <= 0;
        const used = ult && f.ultUsed;
        ctx.save();
        ctx.translate(x + s / 2, yy + s / 2);
        const g = ctx.createLinearGradient(0, -s / 2, 0, s / 2);
        g.addColorStop(0, used ? '#333' : f.def.colors.main);
        g.addColorStop(1, used ? '#111' : f.def.colors.dark);
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.92;
        UI.slant(ctx, -s / 2, -s / 2, s, s, 6, g);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = ready ? '#fff' : 'rgba(255,255,255,0.35)';
        ctx.lineWidth = ready ? 2.2 : 1.2;
        UI.slant(ctx, -s / 2, -s / 2, s, s, 6, null, ctx.strokeStyle, ctx.lineWidth);
        ctx.fillStyle = ready ? '#fff' : 'rgba(255,255,255,0.5)';
        ctx.strokeStyle = ctx.fillStyle;
        if (ab.icon) ab.icon(ctx, s * 0.62);
        if (!ult && cd > 0) {
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, s * 0.72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (cd / ab.cd));
          ctx.closePath();
          ctx.save();
          UI.slant(ctx, -s / 2, -s / 2, s, s, 6);
          ctx.clip();
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, s * 0.72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (cd / ab.cd));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          Art.text(ctx, cd.toFixed(cd < 1 ? 1 : 0), 0, 8, { size: 22, color: '#fff', stroke: '#000', sw: 4 });
        }
        if (ult && !ready) {
          ctx.fillStyle = 'rgba(0,0,0,0.55)';
          UI.slant(ctx, -s / 2, -s / 2, s, s, 6, 'rgba(0,0,0,0.55)');
          if (used) {
            ctx.strokeStyle = '#ff5050';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(14, 14); ctx.moveTo(14, -14); ctx.lineTo(-14, 14); ctx.stroke();
          } else {
            ctx.fillStyle = '#fff';
            ctx.fillRect(-7, -2, 14, 11);
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(0, -3, 5, Math.PI, 0); ctx.stroke();
          }
        }
        if (ult && ready) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.5 + 0.4 * Math.sin(this.t * 9);
          ctx.drawImage(SL.glow(f.def.elementRGB, false), -s, -s, s * 2, s * 2);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        }
        if (human) {
          const key = ult ? 'SPC' : SL.Input.KEY_LABEL['ab' + i];
          ctx.font = '700 13px ' + UI.FONT2;
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(0,0,0,0.75)';
          ctx.fillRect(s / 2 - 22, -s / 2 - 8, 26, 15);
          ctx.fillStyle = '#fff';
          ctx.fillText(key, s / 2 - 9, -s / 2 + 4);
        }
        ctx.restore();
      }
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
        ctx.font = 'italic 30px ' + UI.FONT;
        const w = ctx.measureText(c.name).width + 40;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.2, c.f.def.colors.dark);
        g.addColorStop(0.8, c.f.def.colors.main);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        UI.slant(ctx, -w / 2, -24, w, 36, 12, g);
        Art.text(ctx, c.name, 0, 4, { size: 30, italic: true, color: '#fff', stroke: 'rgba(0,0,0,0.8)', sw: 5 });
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
        // brush stroke behind text
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.beginPath();
        ctx.ellipse(0, -a.size * 0.3, a.size * 2.6, a.size * 0.45, -0.04, 0, Math.PI * 2);
        ctx.fill();
        UI.title(ctx, a.text, 0, 0, a.size, { grad: a.grad });
        ctx.restore();
      }
    }

    drawIntro(ctx) {
      const pt = this.pt;
      const show = (f, t0, t1, L) => {
        if (pt < t0 || pt > t1) return;
        const k = (pt - t0) / (t1 - t0);
        const slide = U.ease.out(U.clamp((pt - t0) / 0.3, 0, 1));
        const out = U.clamp((pt - (t1 - 0.2)) / 0.2, 0, 1);
        ctx.save();
        ctx.globalAlpha = 1 - out;
        const x = L ? -500 + slide * 560 : 1780 - slide * 560;
        const g = ctx.createLinearGradient(x - 300, 0, x + 300, 0);
        g.addColorStop(0, L ? 'rgba(0,0,0,0)' : f.def.colors.main);
        g.addColorStop(0.5, f.def.colors.dark);
        g.addColorStop(1, L ? f.def.colors.main : 'rgba(0,0,0,0)');
        UI.slant(ctx, x - 340, 470, 680, 130, 40, g);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fillRect(x - 330, 466, 660, 3);
        ctx.fillRect(x - 360, 602, 660, 3);
        UI.title(ctx, f.def.name, x + (L ? -20 : 20), 556, 84, { grad: [[0, '#fff'], [1, f.def.colors.light]] });
        Art.text(ctx, f.def.title.toUpperCase(), x + (L ? -10 : 10), 588, { size: 22, font: UI.FONT2, weight: '700', color: '#fff', stroke: 'rgba(0,0,0,0.6)', sw: 3 });
        Art.text(ctx, f.def.kanji, x + (L ? 230 : -230), 540, { size: 64, font: UI.JP, weight: '900', color: 'rgba(255,255,255,0.25)' });
        ctx.restore();
        return k;
      };
      show(this.fighters[0], 0.15, 1.45, true);
      show(this.fighters[1], 1.55, 2.85, false);
      if (pt < 2.9) {
        // letterbox
        ctx.fillStyle = '#000';
        const lb = 60 * Math.min(1, pt * 3);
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
      ctx.fillStyle = 'rgba(0,0,0,' + 0.5 * (1 - outK) + ')';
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
      const g = ctx.createLinearGradient(-900, 0, 900, 0);
      g.addColorStop(0, def.colors.dark);
      g.addColorStop(0.45, def.colors.main);
      g.addColorStop(1, def.colors.dark);
      ctx.fillStyle = g;
      ctx.fillRect(-1000, -h / 2, 2000, h);
      // streaming speed lines
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      const r = U.rng(Math.floor(t * 30));
      for (let i = 0; i < 30; i++) {
        const yy = -h / 2 + r() * h, len = 200 + r() * 500, xx = 1000 - ((t * 3000 + r() * 2000) % 2400);
        ctx.fillRect(xx, yy, len, 1 + r() * 3);
      }
      // character bust
      const cp = this.cutPup;
      cp.place(-420, 600, 1, true);
      cp.update(1 / 60);
      cp.draw(ctx);
      // kanji + name
      ctx.restore();
      const tx = 120 + (1 - inK) * 300;
      Art.text(ctx, ult.kanji, tx, 10, { size: 120, font: UI.JP, weight: '900', color: '#fff', stroke: 'rgba(0,0,0,0.75)', sw: 10, align: 'center' });
      UI.title(ctx, ult.name.toUpperCase(), tx, 80, 52, { grad: [[0, '#fff'], [1, def.colors.light]] });
      ctx.fillStyle = '#fff';
      ctx.fillRect(-1000, -h / 2 - 6, 2000, 4);
      ctx.fillRect(-1000, h / 2 + 2, 2000, 4);
      ctx.restore();
      if (t < 0.12) {
        ctx.fillStyle = 'rgba(255,255,255,' + (1 - t / 0.12) + ')';
        ctx.fillRect(0, 0, 1280, 720);
      }
    }

    drawPauseBtn(ctx) {
      ctx.globalAlpha = SL.Input.touchMode ? 0.75 : 0.35;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath();
      ctx.arc(640, 134, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(633, 126, 5, 16);
      ctx.fillRect(642, 126, 5, 16);
      ctx.globalAlpha = 1;
    }
    drawTouch(ctx) {
      const f = this.human;
      for (const b of SL.Input.vbuttons) {
        const on = SL.Input.vdown[b.act];
        let ready = true, frac = 0;
        if (b.ab !== undefined) { const cd = f.cds[b.ab]; ready = cd <= 0; frac = cd / f.def.abilities[b.ab].cd; }
        if (b.ult) ready = f.canUlt();
        ctx.globalAlpha = on ? 0.75 : 0.42;
        ctx.fillStyle = b.ult && ready ? f.def.colors.main : 'rgba(20,20,40,0.85)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ready ? '#fff' : 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();
        if (frac > 0) {
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.arc(b.x, b.y, b.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = 0.95;
        if (b.ab !== undefined) {
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.fillStyle = ctx.strokeStyle = '#fff';
          f.def.abilities[b.ab].icon(ctx, b.r * 1.1);
          ctx.restore();
        } else Art.text(ctx, b.label, b.x, b.y + 7, { size: b.r > 45 ? 26 : 20, color: '#fff' });
        ctx.globalAlpha = 1;
      }
    }

    drawResult(ctx) {
      const w = this.winner, k = U.ease.out(U.clamp(this.rt / 0.5, 0, 1));
      ctx.save();
      ctx.globalAlpha = k;
      const g = ctx.createLinearGradient(700, 0, 1280, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.3, 'rgba(5,3,12,0.85)');
      g.addColorStop(1, 'rgba(5,3,12,0.95)');
      ctx.fillStyle = g;
      ctx.fillRect(640, 0, 640, 720);
      const x = 960 + (1 - k) * 200;
      Art.text(ctx, 'WINNER', x, 120, { size: 40, font: UI.FONT2, weight: '700', color: 'rgba(255,255,255,0.7)' });
      UI.title(ctx, w.def.name, x, 210, 96, { grad: [[0, '#fff'], [0.5, w.def.colors.light], [1, w.def.colors.main]] });
      Art.text(ctx, w.def.title, x, 250, { size: 24, font: UI.FONT2, weight: '700', color: w.def.colors.light });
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
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillText(s[0], x - 170, y);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fff';
        ctx.fillText(s[1], x + 170, y);
      });
      if (this.timeOut) Art.text(ctx, 'decided on time', x, 450, { size: 18, font: UI.FONT2, weight: '700', color: '#ffb0b0' });
      ctx.restore();
      if (this.resultMenu) this.resultMenu.draw(ctx);
    }

    drawPause(ctx) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(0, 0, 1280, 720);
      UI.title(ctx, 'PAUSED', 640, 250, 100);
      this.pauseMenu.draw(ctx);
      SL.Scenes.drawControls(ctx, 640, 560, 0.8);
    }
  }
  SL.Match = Match;
})();
