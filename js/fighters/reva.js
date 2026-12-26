/* =====================================================================
   REVA — The Redline (chainsaw)
   A lumber-camp kid from Timberline, up in the pine country. Lost her
   right arm to a felling accident at fourteen; her uncle, who could fix
   anything with an engine in it, bolted a chainsaw on in its place. She
   has not sat still since. Talks fast, moves faster, and is usually
   halfway through her next sentence before she's finished this one.

   THE CORD: a chainsaw wants its cord pulling, and she's only got the one
   hand. So she clips the handle on to you. Knock you far enough away and
   it goes tight: the engine catches a gear, and you come straight back on
   the end of it. Three good pulls and the saw's WIDE OPEN: twice as long,
   red hot, and chewing on everything it touches until the petrol's gone.

   The trees help. Go past one on the end of the cord and it winds you on
   to the trunk; and she does know what to do about a tree.
   (The art's in reva-art.js.)
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, E = U.ease, A = SL.RevaArt, { sin, cos, min, max, abs, PI, hypot, atan2, floor } = Math, TAU = PI * 2;
  const Au = () => SL.Audio, { pal, saw, pony, tip, sparks, dust, chips, puff, grind, arc, Bit, ICON } = A;
  const NAVY = '#3e4b68', NAVY_B = '#313c55', HAIR = '#262f45', SPARK = '255,170,70', SAW_RGB = '255,150,60';
  const RIDE = 0, TREE = 1, BUZZ = 2, CORD = 3, BANG = 4;
  const HURT = { hurt: 1, launched: 1, frozen: 1, dazed: 1, stone: 1 };

  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = Object.assign({
    idle: P(0.25, -0.05, 1.25, 0.45, 0.5, 1.6, 0.55, -0.7, -0.45, -0.4),
    portrait: P(0.05, -0.1, 0.9, 0.9, -0.2, 0.6, 0.12, -0.05, -0.12, -0.05),
    cutin: P(-0.1, -0.25, 2.6, 0.3, 1.1, 1.5, 0.5, -0.5, -0.45, -0.3),
    thrustA: P(0.1, 0.0, 0.8, 1.5, 0.6, 1.6, 0.5, -0.6, -0.45, -0.35),
    thrustB: P(0.42, 0.05, 1.62, 0.0, 0.2, 1.5, 0.85, -0.75, -0.55, -0.3),
    kneeA: P(0.1, 0.0, 1.2, 0.6, 0.4, 1.5, 0.4, -0.6, -0.45, -0.35),
    kneeB: P(-0.15, -0.05, 1.3, 0.5, -0.3, 1.2, 1.8, -2.4, -0.3, -0.4),
    chopA: P(-0.2, -0.15, 3.0, 0.2, 1.2, 1.5, 0.5, -0.55, -0.45, -0.3),
    chopB: P(0.6, 0.2, 1.2, 0.1, 0.0, 1.4, 0.9, -0.8, -0.6, -0.3),
    ripA: P(0.5, 0.15, 0.8, 0.4, 0.3, 1.5, 1.0, -1.4, -0.5, -0.9),
    ripB: P(-0.25, -0.2, 2.5, 0.2, 0.8, 1.2, 0.4, -0.3, -0.6, -0.2),
    airA: P(-0.1, 0.0, 2.6, 0.4, 0.4, 1.4, 1.0, -1.5, -0.3, -1.0),
    airB: P(0.4, 0.1, 1.0, 0.1, -0.4, 1.2, 1.1, -0.8, -0.5, -1.2),
    revA: P(0.45, 0.1, 1.4, 0.2, 0.9, 2.2, 0.9, -1.2, -0.6, -0.6),
    lunge: P(0.75, 0.25, 1.55, 0.0, -0.8, 0.6, 1.0, -0.9, -0.9, -0.2),
    spin: P(0.1, 0.0, 1.57, 0.0, -1.4, 0.2, 0.25, -0.3, -0.25, -0.3),
    cordA: P(0.2, 0.1, 1.2, 0.5, 1.2, 0.6, 0.5, -0.6, -0.45, -0.35),
    cord: P(-0.15, 0.1, 1.2, 0.5, -1.3, 0.3, 0.4, -0.5, -0.5, -0.3),
    grab: P(0.3, 0.05, 1.0, 1.2, 1.5, 0.1, 0.6, -0.6, -0.5, -0.35),
    grind: P(0.35, 0.05, 1.45, 0.25, 1.4, 0.3, 0.7, -0.7, -0.55, -0.3),
    kick: P(-0.3, -0.05, 1.0, 0.8, -0.4, 1.0, 1.7, -0.1, -0.3, -0.4),
    dive: P(0.5, 0.2, 1.0, 0.0, -0.6, 1.0, 0.6, -1.2, -0.3, -1.0),
    land: P(0.85, 0.3, 0.9, 0.0, -0.4, 1.2, 1.3, -1.8, -0.5, -1.2),
    victory: P(-0.05, -0.2, 2.8, 0.3, 2.4, 0.8, 0.2, -0.1, -0.15, -0.05),
    jitter: P(0.15, -0.1, 2.2, 0.6, 2.6, 0.4, 0.4, -0.5, -0.35, -0.3),
    sit: P(0.2, 0.2, 1.1, 0.6, 0.4, 1.6, 1.5, -1.6, 1.4, -1.5),
  }, A.K);

  SL.Elements.saw = {
    rgb: SAW_RGB, card: 'spark', sfx: 'saw',
    hit(x, y, p) { sparks(x, y, Math.round(4 + 6 * p)); dust(x, y, Math.round(1 + 2 * p)); Au().play('saw', 0.5 + p * 0.3); },
    jump(x, y) { dust(x, y, 3); },
    mote(x, y, vx, vy) { FX.add({ type: 'spark', x, y, vx, vy, drag: 4, life: 0.2, size: 2.4, color: SPARK, len: 1.2 }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.saw = function (x, y, vx, vy) {
      const sp = Math.hypot(vx, vy) || 1;
      FX.add({ type: 'spark', x, y, vx: (vx / sp) * 260 + U.rand(-120, 120), vy: (vy / sp) * 260 + U.rand(-160, 40), drag: 4, life: 0.18, size: 2.2, color: Math.random() < 0.5 ? '255,236,180' : SPARK, len: 1.2 });
      if (Math.random() < 0.15) dust(x, y, 1);
    };
  }



  const quiet = () => SL.Settings.get('hideCallouts');
  const say = (x, y, s, col, size) => { if (!quiet()) FX.text(x, y, s, col || '#ffb35c', size || 28); };
  const loose = (o) => !o.def.boss && !o.noStag, live = (o) => HURT[o.state] && o.hp > 0;
  /** borrow the way somebody's drawn, unless something else has it */
  const borrow = (o, kv) => { kv.br = 1; if (!o.kv || (o.kv.br && !o.kv.hide)) o.kv = kv; }, giveBack = (o, kv) => { if (o.kv === kv) o.kv = null; };
  const human = (f) => !!(f.m && f === f.m.player), cpu = (f) => !!(f.ctrl && f.ctrl.L && !human(f));
  const hitAt = (f, x, y, hw, hh, o) => f.hitbox(Object.assign({ attach: null, flip: false, x, y, hw, hh, life: 0.07, clash: false }, o));
  const swing = (f, x, y, r, a0, a1, o) => arc(f, f.x + x * f.facing, f.y + y, r * (1 + (f.eng && f.eng.open > 0 ? 0.35 : 0)), a0, a1, o);
  const things = (f, C) => (f.m ? f.m.ents.filter((e) => e instanceof C && e.f === f && !e.dead) : []);
  const readyT = (f, a, b) => (SL.vsHuman(f) ? b : a);
  /** the cord: how long it is, how long it stays on, and how long three pulls are good for */
  const LEN = 195, HOLD = 6, HOLD_H = 3.6, OPEN = 6, OPEN_H = 4;

  // =====================================================================
  // ANYTHING INTO ANYTHING
  // =====================================================================
  const stop = (f) => { if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, f.m); f.armor = 0; f.grav = 1; f.passThrough = false; f.pup.trailOn = null; f.pup.alpha = 1; };
  function chain(f, minT) {
    if (!f.d || !f.d.landed || f.st < (minT || 0.05)) return false; const m = f.m; if (!f.buf && cpu(f)) cpuChain(f); const b = f.buf; if (!b) return false;
    if (b.a === 'jump') { f.buf = null; stop(f); f.onGround = false; f.plat = null; f.vy = -f.def.stats.jump * 0.98; f.jumps = max(0, (f.maxJumps || 2) - 1); f.setState('air', true); dust(f.x, f.y - 4, 5); return true; }
    if (b.a === 'ab' && f.cds[b.i] <= 0 && f.abilityOK(b.i) && !(f.state === 'ability' && f.abI === b.i)) { f.buf = null; stop(f); f.startAbility(b.i); return true; }
    if (b.a === 'atk' && f.state === 'ability') { f.buf = null; stop(f); f.setState(f.onGround ? 'idle' : 'air', true); f.startAttack(0); return true; }
    if (b.a === 'dash' && f.dashCd <= 0 && (f.onGround || f.airDashes > 0) && f.state === 'ability') { f.buf = null; stop(f); f.startDash(); return true; }
    if (b.a === 'ult' && f.canUlt()) { f.buf = null; stop(f); m.startUlt(f); return true; }
    return false;
  }
  /** what the CPU does next with somebody it's got: clip it on, knock them off the end of it, and find them a tree */
  function cpuChain(f) {
    const o = f.opp, L = f.ctrl.L, G = f.eng; if (!G || !live(o) || Math.random() > (L.abil || 0.7) * 0.1) return; const dist = abs(o.x - f.x), high = f.y - o.y, ab = (i) => { f.buf = { a: 'ab', i, t: 0.1 }; }, ok = (i) => f.cds[i] <= 0 && f.abilityOK(i) && !(f.state === 'ability' && f.abI === i), T = G.tree;
    if (T) { if (dist < 135) { if (f.state === 'ability') f.buf = { a: 'atk', t: 0.1 }; return; } if (ok(RIDE) && dist < 420) return ab(RIDE); if (ok(BUZZ) && dist < 220) return ab(BUZZ); return; }
    const q = []; if (G.held) { if (ok(BANG) && dist < 150 && high < 130) q.push(BANG, BANG); if (ok(CORD) && dist > 130) q.push(CORD); if (ok(TREE) && dist < 260) q.push(TREE); if (ok(BUZZ)) q.push(BUZZ); } else { if (ok(CORD) && G.can() && dist < 360 && high < 110) q.push(CORD, CORD); if (ok(BUZZ) && dist < 170) q.push(BUZZ); if (ok(TREE) && dist < 300) q.push(TREE); }
    if (ok(RIDE) && dist < 400 && high < 100 && f.onGround) q.push(RIDE); if (dist < 125 && f.state === 'ability') { f.buf = { a: 'atk', t: 0.1 }; return; } if (o.state === 'launched' && f.onGround && dist < 170 && high < 260 && f.state === 'attack' && Math.random() < 0.6) { f.buf = { a: 'jump', t: 0.1 }; return; } if (q.length && Math.random() < 0.75) ab(U.pick(q));
  }

  // =====================================================================
  // THE ENGINE, AND THE CORD ON IT
  // =====================================================================
  class Engine {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; this.gear = 0; this.open = 0; this.max = OPEN; this.held = null; this.T = 0; this.lock = false; this.buzz = 0; this.cd = 0; this.idle = 0; this.need = 0; this.a = 0; this.x = f.x; this.tree = null; this.spk = false; }
    /** has she got the handle in her hand? */
    can() { return !this.held && !this.lock && this.open <= 0 && !this.tree; }
    hook(o) {
      const f = this.f; if (!this.can() || o.hp <= 0) return false; Au().play('click', 1.1); Au().play('tick', 0.8); if (!loose(o)) { this.lock = true; this.pull(o); return true; } this.held = o; this.T = SL.vsHuman(f) ? HOLD_H : HOLD; this.cd = 0.06; return true;
    }
    drop(snap) { if (!this.held) return; const o = this.held; this.held = null; this.lock = true; if (snap) { Au().play('zip', 0.7); chips(o.x, o.y - 60, 3, 160, pal(this.f), { fill: ['#fff0cc', '#d8402c'] }); } }
    /** it's gone tight: a gear for her, and back they come. soft: she's bringing them in herself */
    pull(o, soft) {
      const f = this.f, m = f.m; this.cd = 0.34; this.idle = 0; this.buzz = 1; this.gear = min(3, this.gear + 1); const g = this.gear, J = f.pup.J; Au().play('sputter', 0.5); Au().play('rev', 0.6 + g * 0.22, 0.8 + g * 0.14); puff(J.eF.x, J.eF.y, 3 + g, g < 2, -f.facing * 90); m.cam.shake(3 + g * 1.6); say(f.x, f.y - 176, ['', 'BRRM', 'BRRRM', 'WIDE OPEN'][g], g > 2 ? '#ff6a3a' : undefined, 24 + g * 5);
      if (!soft && o.hp > 0) {
        const D = U.sign(f.x - o.x) || -f.facing, dx = abs(f.x - o.x), T = 0.36, vx = U.clamp((dx - 66) / T, 220, 1150), vy = U.clamp((f.y - 26 - o.y - 0.5 * 2100 * T * T) / T, -1150, -160); o.takeHit({ dmg: 9, kb: loose(o) ? [vx, vy] : [90, -40], launch: loose(o), stun: 0.6, unblockable: true, clash: false, element: 'saw', x: o.x - D, kbDir: D, tag: 'cord' }, f, o.x, o.y - 60); if (f.d && (f.state === 'attack' || f.state === 'ability')) f.d.landed = true; f.facing = -D;
      }
      if (g >= 3) this.wide();
    }
    wide() { const f = this.f; this.drop(); this.lock = true; this.max = this.open = SL.vsHuman(f) ? OPEN_H : OPEN; this.need = 1; Au().play('rev', 1.4, 1.35); const t = tip(f); sparks(t.x, t.y, 14, undefined, 1, pal(f)); }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp, h = this.held; this.t += dt; this.cd -= dt; this.idle += dt; this.buzz = max(0, this.buzz - dt * 3.4); this.x = U.damp(this.x, f.x, 14, dt); this.a = U.damp(this.a, m.phase === 'fight' && f.hp > 0 ? 1 : 0, 12, dt); if (this.tree && (this.tree.dead || !this.tree.tied)) this.tree = null;
      if (m.phase !== 'fight' || f.hp <= 0) { this.held = null; if (m.phase === 'result') { this.gear = 0; this.open = 0; } return; }
      if (this.open > 0) { this.open -= dt; if (this.open <= 0) { this.gear = 0; const J = f.pup.J; Au().play('sputter', 0.9); puff(J.eF.x, J.eF.y, 7, true, -f.facing * 60); } } else if (this.gear && !h && this.idle > 7) { this.idle = 5; this.gear--; }
      if (this.lock && !h && this.open <= 0 && o && !live(o) && o.state !== 'down') this.lock = false; if (o && !live(o)) this.spk = false;
      if (h) {
        if (h !== o || h.hp <= 0) { this.drop(); return; } this.T -= dt * (live(h) || h.state === 'down' ? 0.6 : 1.4); const dx = h.x - f.x, dy = h.y - f.y, d = hypot(dx, dy * 0.8), away = h.vx * U.sign(dx) - f.vx * U.sign(dx) > 60 || abs(dy) > 190;
        if (live(h) && !(h.kv && h.kv.hide)) { if (d > LEN && away && this.cd <= 0) this.pull(h); } else if (d > LEN && h.state !== 'down') { h.vx *= Math.exp(-5 * dt); if (d > LEN + 130) { this.drop(true); return; } } if (this.T <= 0) this.drop(true);
      }
    }
    draw(ctx) {
      const f = this.f, B = pal(f), h = this.held; if (h && !(h.kv && h.kv.hide) && f.pup.alpha > 0.2) { const a = A.root(f.pup), J = h.pup.J, b = [U.lerp(J.neck.x, J.hip.x, 0.55), U.lerp(J.neck.y, J.hip.y, 0.55)], d = hypot(a[0] - b[0], a[1] - b[1]); A.cord(ctx, a, b, max(0, LEN - d) * 0.42 * (1 - this.buzz), this.buzz, B, 1); A.toggle(ctx, b[0], b[1], atan2(b[1] - a[1], b[0] - a[0]) + PI / 2, 1.1, B); }
      if (this.a < 0.03) return; ctx.save(); ctx.globalAlpha = this.a; dial(ctx, Math.round(this.x), 27, 1, this.open > 0 ? 1 : (this.need = U.damp(this.need, this.gear / 3, 14, 0.016)), this.open > 0 ? this.open / this.max : 0, this.gear, B, this.t, !!h, this.buzz); ctx.restore();
    }
  }
  /** a rev counter: the needle, three gears, and what's left in the tank */
  function dial(ctx, x, y, k, v, left, gear, B, t, on, buzz) {
    const a0 = PI * 0.8, a1 = PI * 2.2, L = (u) => a0 + (a1 - a0) * u; ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 + buzz * 0.18), k * (1 + buzz * 0.18)); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(0, 0, 23, 0, TAU); ctx.fillStyle = B.line; ctx.fill(); ctx.strokeStyle = on ? B.cord : 'rgba(255,255,255,0.32)'; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 17, L(i / 3 + 0.02), L((i + 1) / 3 - 0.02)); ctx.strokeStyle = left > 0 ? (left > i / 3 ? B.hot : 'rgba(255,255,255,0.16)') : i < gear ? [B.arc[2], B.arc[1], B.arc[0]][i] : 'rgba(255,255,255,0.2)'; ctx.lineWidth = 6; ctx.stroke(); }
    const j = (0.012 + v * 0.03) * sin(t * 47), a = L(min(1.02, v + j)); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-cos(a) * 4, -sin(a) * 4); ctx.lineTo(cos(a) * 14, sin(a) * 14); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, TAU); ctx.fillStyle = B.house; ctx.fill(); ctx.restore();
  }

  // =====================================================================
  // TREES
  // =====================================================================
  class Tree {
    constructor(f, x, m) {
      this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.x = x; this.t = 0; this.up = 0; this.h = 300; this.life = 7.5; this.seen = new Set(); this.tied = null; this.notch = 0; this.nd = -1; this.sway = 0; this.sv = 0; this.fall = 0; this.D = 1; this.bump = 0; const L = things(f, Tree); if (L.length > 1) L[0].fell(U.sign(L[0].x - f.x) || 1, true);
      Au().play('creak', 0.8); Au().play('rock', 0.5); m.cam.shake(5); chips(x, -8, 8, 380, pal(f), { a: -PI / 2, up: 0, fill: ['#6b4a34', '#4b3324', '#8a6446'] }); const o = f.opp; hitAt(f, x, -84, 46, 92, { dmg: 11, kb: [16, -800], launch: true, heavy: true, kbDir: U.sign(o.x - f.x) || f.facing });
    }
    push(v) { this.sv += v; }
    leaves(n) { const B = pal(this.f); chips(this.x, -190, n, 260, B, { fill: [B.leaf[1], B.leaf[2], B.leaf[0]], edge: B.line, h: 70, w: 50, s: 0.8 }); }
    /** the cord's gone round it, and so have they */
    tie(o) {
      const f = this.f, G = f.eng; G.drop(); this.tied = { o, T: SL.vsHuman(f) ? 1.0 : 2.1, need: G.open > 0 ? 1 : SL.vsHuman(f) ? 2 : 3 }; G.tree = this; const q = this.tied; q.pup = new SL.Puppet(o.def, o.pup.scale); q.pup.snap(PO.hurt); q.pup.fx = Object.assign({}, o.pup.fx); q.face = o.facing; q.kv = { hide: true, noShadow: true }; borrow(o, q.kv); o.launch(0, 0); o.y = min(o.y, -14); o.inv = 3; this.push(U.sign(o.vx) * 5); this.leaves(8); G.pull(o, true); Au().play('thunk', 1); f.m.hitstop = max(f.m.hitstop, 0.07); f.m.cam.shake(7); say(this.x, -236, 'TIED UP', undefined, 32); this.f.m.addEnt(new Ropes(this)); this.life = max(this.life, this.t + 2.5);
    }
    let() { const q = this.tied; if (!q) return; this.tied = null; giveBack(q.o, q.kv); if (q.o.hp > 0) q.o.inv = 0; }
    cut(D, h) {
      if (this.fall) return; const f = this.f, B = pal(f), m = f.m, q = this.tied; this.nd = -D; this.push(D * 2.6); chips(this.x - D * 16, -56, 9, 420, B, { a: D > 0 ? PI - 0.4 : 0.4, up: 40 }); dust(this.x, -56, 6); sparks(this.x, -56, 5, undefined, 1, B); Au().play('saw', 0.9); m.hitstop = max(m.hitstop, 0.045); m.cam.shake(5);
      if (q) { this.notch++; q.T = max(q.T, 0.5); const o = q.o; o.inv = 0; o.takeHit({ dmg: 9, chip: true, clash: false, element: 'saw', unblockable: true }, f, o.x, o.y - 60); o.inv = 3; f.combo++; f.maxCombo = max(f.maxCombo || 0, f.combo); f.comboShow = 1.6; if (this.notch < q.need) return; } this.fell(D);
    }
    fell(D, soft) { if (this.fall) return; this.fall = 0.0001; this.D = D; this.soft = soft; Au().play('creak', 1.1); if (!soft) say(this.x + D * 60, -270, 'TIMBER!', undefined, 38); }
    land(m) {
      const f = this.f, B = pal(f), D = this.D, q = this.tied; this.dead = true; A.logs(f, this.x, D, this.h, B); chips(this.x + D * 150, -14, 18, 460, B, { w: 130, a: -PI / 2, up: 40 }); chips(this.x + D * 190, -20, 14, 380, B, { w: 100, fill: [B.leaf[1], B.leaf[2], B.leaf[0]], edge: B.line }); FX.dust(this.x + D * 150, 0, 14); m.cam.shake(this.soft ? 5 : 12); Au().play('heavy', 1); Au().play('crumble', 0.6);
      if (q) { const o = q.o; this.let(); o.x = U.clamp(this.x + D * 74, 30, m.arena.width - 30); o.y = -12; o.takeHit({ dmg: 40 + this.notch * 6, kb: [150, -840], launch: true, heavy: true, unblockable: true, clash: false, element: 'saw', x: o.x - D, kbDir: D, tag: 'tree', spin: 5 }, f, o.x, o.y - 40); if (f.d) f.d.landed = true; } else if (!this.soft) hitAt(f, this.x + D * 158, -40, 158, 52, { dmg: 22, kb: [120, -740], launch: true, heavy: true, guardBreak: true, kbDir: D, tag: 'tree' });
    }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp, B = pal(f), G = f.eng; this.t += dt; this.up = min(1, this.up + dt / 0.16); this.bump -= dt; this.sv += (-this.sway * 130 - this.sv * 6) * dt; this.sway += this.sv * dt; if (m.phase !== 'fight') { this.let(); if (this.fall) { if ((this.fall += dt) > 0.4) this.dead = true; } else this.fell(1, true); return; }
      if (this.fall) { this.fall += dt; const k = min(1, this.fall / 0.42); this.ang = (PI / 2) * E.in(k) * this.D; if (k >= 1) { this.land(m); return; } }
      const q = this.tied; if (q) { const oo = q.o; if (oo.hp <= 0 || oo.state !== 'launched' || f.hp <= 0 || !G) this.let(); else { q.T -= dt; const a = this.ang || 0, r = 46; oo.x = U.clamp(this.x + sin(a) * (r + 30), 24, m.arena.width - 24); oo.y = min(-14, -r * cos(a) + 10); oo.vx = oo.vy = 0; oo.onGround = false; oo.plat = null; oo.inv = 3; if (q.T <= 0 && !this.fall) { this.let(); say(this.x, -236, 'LOOSE', '#e6ecf5', 22); } } }
      if (this.fall) return; if (this.t > this.life) { this.fell(U.sign(this.x - f.x) || 1, true); return; } if (this.t < 0.24) return;
      for (const h of m.hitboxes) { if (h.dead || h.owner !== f || !h.dmg || this.seen.has(h) || h.tag === 'tree' || (!this.tied && (h.tag === 'bang' || h.tag === 'boot' || h.tag === 'clip'))) continue; const w = this.tied ? 40 : 18; if (abs(h.x - this.x) < h.hw + w && abs(h.y + 74) < h.hh + 78) { this.seen.add(h); if (this.tied && f.d && (f.state === 'attack' || f.state === 'ability')) f.d.landed = true; this.cut(U.sign(this.x - f.x) || f.facing, h); return; } }
      // somebody's come into it
      if (o.state === 'launched' && loose(o) && !(o.kv && o.kv.hide) && o.y > -230 && abs(o.x - this.x) < 34 && abs(o.vx) > 130) { if (G && G.held === o) { this.tie(o); return; } if (abs(o.vx) > 300 && this.bump <= 0) { this.bump = 9; const D = U.sign(o.vx); this.push(D * 5); this.leaves(7); Au().play('thunk', 0.9); o.takeHit({ dmg: 11, kb: [210, -560], launch: true, unblockable: true, clash: false, element: 'saw', x: o.x + D, kbDir: -D, tag: 'tree' }, f, o.x, o.y - 60); } }
    }
    draw(ctx) { const B = pal(this.f), k = E.outBack(this.up); ctx.save(); ctx.translate(this.x, 2); if (this.fall) { const D = this.D; A.stump(ctx, 14, 46, B); ctx.translate(D * 10, -48); ctx.rotate(this.ang || 0); ctx.translate(-D * 10, 48); ctx.beginPath(); ctx.rect(-300, -900, 600, 852); ctx.clip(); } A.pine(ctx, this.h, k, B, { sway: this.sway, notch: this.fall ? 0 : min(0.75, this.notch * 0.26), nd: this.nd }); ctx.restore(); }
  }
  /** whoever's tied to it, and the cord going round and round them */
  class Ropes {
    constructor(T) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.T = T; this.t = 0; } update(dt) { this.t += dt; if (this.T.dead || !this.T.tied) this.dead = true; }
    draw(ctx) {
      const T = this.T, q = T.tied; if (!q) return; const B = pal(T.f), s = q.pup.scale || 1; ctx.save(); ctx.translate(T.x, 2); if (T.fall) { ctx.translate(T.D * 10, -48); ctx.rotate(T.ang || 0); ctx.translate(-T.D * 10, 48); } ctx.translate(U.rand(-1, 1) * (q.T < 0.4 ? 2 : 0.6), 0); q.pup.set(PO.hurt, 10); q.pup.place(0, -34, q.face, true); q.pup.solve(0.016); q.pup.draw(ctx); ctx.globalAlpha = 1; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const k = U.clamp(this.t / 0.05 - i, 0, 1); if (!k) continue; const y = (-74 - i * 15) * s, w = 21 + (i % 2) * 2; ctx.beginPath(); ctx.moveTo(-w, y + 5); ctx.quadraticCurveTo(0, y + 14, U.lerp(-w, w, k), y - 4); ctx.strokeStyle = B.line; ctx.lineWidth = 7.4; ctx.stroke(); ctx.strokeStyle = B.cord; ctx.lineWidth = 4.2; ctx.stroke(); ctx.setLineDash([5, 8]); ctx.strokeStyle = B.cordB; ctx.stroke(); ctx.setLineDash([]); } A.toggle(ctx, 20, -88 * s + 6 * sin(this.t * 18), 0.5, 1.2, B); ctx.restore();
    }
  }

  // =====================================================================
  // THE STRING
  // =====================================================================
  const early = (f, t) => { if (t < f.atk.dur - 0.02 && f.buf && f.buf.a !== 'atk' && f.buf.a !== 'dash' && chain(f, 0.09)) f.atkAir = false; else if (!f.buf && f.d.landed && cpu(f) && chain(f, 0.1)) f.atkAir = false; };
  /** wide open, it gets there anyway */
  const reach = (f, y, h) => { if (f.eng && f.eng.open > 0 && !f.d.landed) f.hitbox(Object.assign({ ox: 128, oy: y, hw: 66, hh: 46, life: 0.06, dmg: 9, kb: [90, -30], stun: 0.38, basic: true }, h)); };
  const combo = [
    // up across them, with the weight of it
    { dur: 0.27, cancel: 0.13, lunge: 170, keys: [[0, K.s1w], [0.05, K.s1w], [0.09, K.s1, E.out], [0.17, K.s1], [0.27, K.idle]], hits: [{ t: 0.06, life: 0.06, ox: 66, oy: -74, hw: 60, hh: 48, dmg: 12, kb: [120, -30], stun: 0.34 }], fx(f, t) { if (f.at(0.05)) { swing(f, 14, -68, 88, 1.35, -0.95, { w: 22 }); Au().play('saw', 0.6); } if (f.at(0.08)) reach(f, -76); early(f, t); } },
    // and it carries her round
    { dur: 0.33, cancel: 0.17, lunge: 170, keys: [[0, K.turnA], [0.07, K.turnA], [0.12, K.turnB, E.out], [0.23, K.turnB], [0.33, K.idle]], hits: [{ t: 0.09, life: 0.07, ox: 68, oy: -72, hw: 72, hh: 42, dmg: 13, kb: [120, -40], stun: 0.42 }], fx(f, t) { if (f.at(0.08)) { swing(f, 4, -70, 104, -PI * 1.15, 0.4, { w: 24, flat: 0.3, tilt: 0.06 }); Au().play('saw', 0.7); } if (f.at(0.11)) reach(f, -72); early(f, t); } },
    // the handle, and then her boot
    { dur: 0.42, cancel: 0.25, lunge: 150, keys: [[0, K.clip], [0.1, K.clip, E.out], [0.14, K.boot, E.out], [0.29, K.boot], [0.42, K.idle]], hits: [{ t: 0.05, life: 0.05, ox: 52, oy: -78, hw: 48, hh: 40, dmg: 4, kb: [24, -10], stun: 0.4, tag: 'clip' }, { t: 0.14, life: 0.07, ox: 62, oy: -62, hw: 60, hh: 46, dmg: 13, kb: [190, -60], stun: 0.44, tag: 'boot' }], fx(f, t) { if (f.at(0.13)) { Au().play('whoosh', 0.7); f.vx += f.facing * 60; } early(f, t); } },
    // low, and then all the way up
    { dur: 0.5, cancel: 0.27, lunge: 90, keys: [[0, K.rise0], [0.16, K.rise0], [0.21, K.rise1, E.out], [0.36, K.rise1], [0.5, K.idle]], hits: [{ t: 0.05, life: 0.05, ox: 62, oy: -56, hw: 66, hh: 62, dmg: 4, kb: [10, 0], stun: 0.4 }, { t: 0.11, life: 0.05, ox: 62, oy: -56, hw: 66, hh: 66, dmg: 4, kb: [10, 0], stun: 0.4 }, { t: 0.19, life: 0.09, ox: 58, oy: -100, hw: 66, hh: 96, dmg: 18, kb: [60, -960], launch: true, heavy: true }], fx(f, t) { const B = pal(f); if (t < 0.18 && Math.random() < 0.6) { const q = tip(f, 0.8); sparks(q.x, min(-5, q.y), 2, f.facing > 0 ? PI + 0.5 : -0.5, 1, B); } if (f.at(0.18)) { swing(f, 10, -82, 124, 1.45, -1.85, { w: 40, life: 0.34 }); dust(f.x + f.facing * 50, -6, 6); Au().play('saw', 1); f.m.cam.shake(4); } if (t > 0.22) early(f, t); } },
  ];
  const AIRK = [[[0, K.air1w], [0.05, K.air1, E.out], [0.36, K.air1]], [[0, K.wheel], [0.36, K.wheel]], [[0, K.air3w], [0.07, K.air3w], [0.11, K.air3, E.out], [0.36, K.air3]]];
  const AIRH = { t: 0.055, life: 0.07, ox: 56, oy: -54, hw: 68, hh: 68, dmg: 9, kb: [50, -430], stun: 0.4, onHit(tg, res, h) { const f = h.owner; if (res !== 'hit' || (f._rvA || 0) < 2 || !loose(tg)) return; tg.vy = 1650; tg.vx = f.facing * 90; tg.bounced = false; if (f.eng && !f.eng.spk) { f.eng.spk = true; tg._rvB = f; } f.m.cam.shake(6); } };
  const TMP = new Array(14).fill(0);
  const air = {
    dur: 0.36, cancel: 0.18, grav: 0.3, keys: AIRK[0], hits: [AIRH],
    fx(f, t) {
      const n = f._rvA || 0; if (n === 1 && t < 0.24) { SL.copyPose(TMP, K.wheel); TMP[10] = t * 27; f.pup.set(TMP, 90); } else { if (n === 1) f.pup.pose[10] = 0; f.keys(n === 1 ? AIRK[0] : AIRK[n], n === 1 ? 0.36 : t, 200); } if (f.at(0.045)) { if (n === 0) swing(f, 12, -56, 90, -1.8, 0.95, { w: 22 }); else if (n === 1) swing(f, 6, -56, 96, -2.6, 2.7, { w: 22 }); else swing(f, 8, -58, 118, -2.5, 1.5, { w: 40, life: 0.32 }); Au().play('saw', 0.7); } if (f.at(0.075)) reach(f, -56, { kb: [50, -380], hh: 60 });
      const o = f.opp, gap = (o.x - f.x) * f.facing; if (gap > 70) f.vx = f.facing * min(300, (gap - 70) * 8); if (f.d.landed && o.state === 'launched') { const up = f.y - o.y; f.vy = up > 40 ? max(-460, -up * 6) : min(f.vy, 24); }
      if (t >= 0.14 && t < 0.34 && f.d.landed) { if (f.buf && f.buf.a === 'atk' && n < 2) { f.buf = null; f._rvA = n + 1; f.startAttack(0); return; } if (cpu(f) && !f.buf && n < 2 && Math.random() < 0.34) { f._rvA = n + 1; f.startAttack(0); return; } if (chain(f, 0.1)) f.atkAir = false; }
    },
  };
  /** straight down, and straight back up again */
  function spring(f, o) { if (!o || o._rvB !== f) return; if (o.state !== 'launched') { if (o.state !== 'ko') o._rvB = null; } else if (o.bounced && o.vy < 0) { o._rvB = null; o.vy = -820; o.vx *= 0.6; FX.dust(o.x, 0, 10); FX.decal(o.x, 0, 60, 'crack', 4); f.m.cam.shake(6); Au().play('heavy', 0.6); } }

  // =====================================================================
  // THE FIVE
  // =====================================================================
  const hang = (f, dt) => { if (!f.onGround) { f.vy = U.damp(f.vy, -10, 12, dt); f.grav = 0.12; f.vx = U.damp(f.vx, 0, 6, dt); } else f.vx = U.damp(f.vx, 0, 12, dt); };
  const isBuf = (f, i) => f.buf && f.buf.a === 'ab' && f.buf.i === i;
  /** a hook on the end of a line */
  class Hook {
    constructor(f, m) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.D = f.facing; const a = f.pup.J.hB; this.x = a.x; this.y = min(-20, a.y); const c = f.opp.center(); this.vy = U.clamp(((c.y - this.y) / max(60, abs(c.x - this.x))) * 2000, -1500, 1500); this.go = 0; this.back = 0; this.t = 0; f.eng.out = this; Au().play('zip', 0.8); }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp; this.t += dt; if (m.phase !== 'fight' || this.t > 0.6 || f.isHit()) { this.end(); return; } if (this.back) { const h = f.pup.J.hB; this.x = U.damp(this.x, h.x, 16, dt); this.y = U.damp(this.y, h.y, 16, dt); if (abs(this.x - h.x) < 24) this.end(); return; }
      this.x += this.D * 2000 * dt; this.y = min(-14, this.y + this.vy * dt); this.go += 2000 * dt; const c = o.center(); if (o.hp > 0 && !(o.kv && o.kv.hide) && abs(this.x - o.x) < 36 && abs(this.y - c.y) < 74) { const r = o.takeHit({ dmg: 6, kb: [20, -30], stun: 0.55, clash: false, element: 'saw', x: f.x, kbDir: this.D, tag: 'hook' }, f, o.x, o.y - 66); if (r === 'hit') { const G = f.eng; if (f.d && f.state === 'ability') f.d.landed = true; this.end(); if (G.can()) G.hook(o); else if (loose(o)) { const D = -this.D, dx = abs(o.x - f.x); Au().play('zip', 1); o.takeHit({ dmg: 6, kb: [U.clamp((dx - 70) / 0.34, 200, 1100), -380], launch: true, unblockable: true, clash: false, element: 'saw', x: o.x - D, kbDir: D, tag: 'cord' }, f, o.x, o.y - 60); } return; } if (r) Au().play('clang', 0.6); this.back = 1; } if (this.go > 400) this.back = 1;
    }
    end() { this.dead = true; if (this.f.eng && this.f.eng.out === this) this.f.eng.out = null; }
    draw(ctx) { const B = pal(this.f), a = A.root(this.f.pup); A.cord(ctx, a, [this.x, this.y], this.back ? 40 : 6, this.back ? 0 : 0.25, B, 1); A.toggle(ctx, this.x, this.y, PI / 2, 1.25, B); }
  }
  const abilities = [
    {
      id: 'kickback', name: 'Kickback', cd: 4.8, icon: ICON.ride, ai: { gb: false, range: [110, 440], w: 1, poke: true },
      desc: 'Puts the running saw on the floor and stands on it, and off it goes, taking whoever\'s in the way along on the front. Press it again to pull a wheelie, up through them.',
      start(f) { const d = f.d; d.T = readyT(f, 0.09, 0.24); d.D = f.facing; d.n = 0; Au().play('rev', 0.8, 1.1); if (!f.onGround) f.vy = max(f.vy, 900); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, D = d.D, B = pal(f); f.pup.fx.run = 1; if (t < d.T) { f.vx *= 0.8; f.pose(K.revA, 36); return false; } if (!f.onGround && !d.go) { f.vy = 1500; f.pose(K.air3, 40); if (t < 0.7) { d.T = t; return false; } }
        if (!d.go) { d.go = t; f.armor = 1; Au().play('saw', 1.1); FX.dust(f.x, 0, 8, -D); } const u = t - d.go; if (isBuf(f, RIDE)) { f.buf = null; d.up = true; } const W = m.arena.width, wall = (D > 0 && f.x > W - 120) || (D < 0 && f.x < 120);
        if (!d.end && !d.wh) {
          f.facing = D; f.vx = D * U.lerp(1280, 900, min(1, u / 0.42)); f.pose(K.ride, 50); f.ghost(0.06); f.passThrough = false; const q = tip(f, 0.55); if (Math.random() < dt * 70) sparks(q.x, -4, 2, D > 0 ? PI + 0.35 : -0.35, 1.1, B); if (Math.random() < dt * 24) FX.dust(f.x - D * 30, 0, 1, -D);
          if (floor(u / 0.065) !== floor((u - dt) / 0.065) && u > 0.02) f.hitbox({ ox: 74, oy: -52, hw: 62, hh: 56, life: 0.05, dmg: 5, kb: [60, -10], stun: 0.42, noCombo: (d.k = (d.k || 0) + 1) > 2, onHit(tg, r) { if (r === 'hit') d.got = tg; } }); if (d.got && live(d.got) && loose(d.got) && !(d.got.kv && d.got.kv.hide)) { d.got.x = U.clamp(f.x + D * 84, 26, W - 26); d.got.vx = f.vx; if (Math.random() < dt * 40) grind(d.got.x - D * 10, d.got.y - 60, D); }
          if (d.got && cpu(f) && u > 0.16 && Math.random() < 0.03) d.up = true; if ((d.up && u > 0.07) || wall) { d.wh = t; } else if (u > 0.42) { d.end = t; f.armor = 0; f.vx = D * 240; f.hitbox({ ox: 88, oy: -60, hw: 76, hh: 56, life: 0.07, dmg: 13, kb: [820, -230], launch: true, heavy: true, tag: 'shove' }); Au().play('heavy', 0.7); const p = tip(f); sparks(p.x, p.y, 9, D > 0 ? 0 : PI, 1, B); } return false;
        }
        if (d.wh) { const w = t - d.wh; if (!d.w1) { d.w1 = true; f.armor = 0; f.vx = D * (wall ? -120 : 130); f.vy = -640; f.onGround = false; f.plat = null; swing(f, 8, -62, 122, 1.5, -2.1, { w: 40, life: 0.34 }); f.hitbox({ ox: 60, oy: -92, hw: 82, hh: 96, life: 0.09, dmg: 16, kb: [40, -900], launch: true, heavy: true }); Au().play('saw', 1.2); Au().play('whoosh', 0.8); m.cam.shake(6); } f.pose(K.rideUp, 36); f.grav = 0.8; if (w > 0.14 && chain(f, 0.1)) return false; return w > 0.4; }
        f.vx = U.damp(f.vx, 0, 8, dt); f.pose(K.thrustB, 26); if (t - d.end > 0.08 && chain(f, 0.1)) return false; return t - d.end > (d.landed ? 0.26 : 0.34);
      },
      cancel(f) { f.pup.fx.run = null; f.armor = 0; f.grav = 1; },
    },
    {
      id: 'timber', name: 'Timber!', cd: 5.6, icon: ICON.timber, ai: { gb: true, range: [60, 340], w: 0.95 },
      desc: 'Drops a seedling, and up comes a pine, under them if she can. Cut it and it goes over on top of whatever\'s behind it. Knock them past it on the cord and it winds them on.',
      start(f) { const d = f.d; d.T = readyT(f, 0.09, 0.2); f.vx *= 0.3; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, B = pal(f); hang(f, dt); f.pose(t < d.T ? K.plant0 : K.plant1, t < d.T ? 34 : 44);
        if (t >= d.T && !d.did) { d.did = true; const gap = (o.x - f.x) * f.facing, W = m.arena.width, far = gap > 30 && gap < 350 ? o.x + U.clamp(o.vx * 0.1, -40, 40) : f.x + f.facing * 150, x = U.clamp(far, 40, W - 40), x0 = f.x + f.facing * 30, y0 = f.y - 50, lag = readyT(f, 0.09, 0.26); Au().play('pop', 0.8); m.addEnt(new Bit(f, { layer: 'back', life: lag, step(dt2, mm) { if (this.t >= this.life && mm.phase === 'fight') mm.addEnt(new Tree(f, x, mm)); }, draw(ctx, tt) { const u = min(1, tt / 0.09), px = U.lerp(x0, x, u), py = U.lerp(y0, 0, u) - 50 * sin(u * PI); ctx.save(); ctx.translate(px, py); if (u < 1) ctx.rotate(u * 9); A.pine(ctx, 46 + (u >= 1 ? 12 * sin(tt * 40) : 0), 1, B); ctx.restore(); } })); d.lag = lag; }
        if (d.did && t > d.T + d.lag && live(o) && !d.landed) d.landed = true; if (d.did && chain(f, d.T + d.lag * 0.8)) return false; return t > d.T + 0.3;
      },
    },
    {
      id: 'buzz', name: 'Buzzsaw', cd: 5.4, icon: ICON.buzz, ai: { gb: false, range: [0, 200], w: 1 },
      desc: 'Holds the saw out and goes round with it, and ends with a cut that throws them up. If they\'re on the cord it winds them in. In the air she turns into a wheel and rolls down on them.',
      start(f) { const d = f.d, G = f.eng, o = f.opp; d.T = readyT(f, 0.06, 0.16); d.air = !f.onGround; d.D = f.facing; Au().play('saw', 1); Au().play('rev', 0.6, 1.2); if (G && G.held === o && abs(o.x - f.x) < LEN + 130) { d.reel = o; const far = abs(o.x - f.x) > 120; o.takeHit({ dmg: 4, kb: [0, -10], stun: 0.7, unblockable: true, clash: false, element: 'saw', x: f.x, tag: 'cord' }, f, o.x, o.y - 60); if (far) G.pull(o, true); } },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, B = pal(f), G = f.eng; f.pup.fx.run = 1; if (t < d.T) { hang(f, dt); f.pose(K.turnA, 40); return false; } const u = t - d.T;
        if (d.reel && live(o) && !(o.kv && o.kv.hide)) { const X = f.x + d.D * 74; o.vx = 0; o.x = U.damp(o.x, X, 13, dt); if (!o.onGround) { o.y = U.damp(o.y, min(-14, f.y - 14), 9, dt); o.vy = min(o.vy, 0); } }
        const tick = floor(u / 0.085) !== floor((u - dt) / 0.085);
        if (d.air) {
          if (!d.dn) { f.grav = 0; const tx = o.x - f.x; f.vx = U.damp(f.vx, U.clamp(tx * 5, -620, 620), 9, dt); f.vy = u < 0.12 ? -120 : 820; SL.copyPose(TMP, K.wheel); TMP[10] = u * 25; f.pup.set(TMP, 90); f.ghost(0.05); if (tick) { hitAt(f, f.x, f.y - 56, 82, 80, { dmg: 6, kb: [30, u < 0.12 ? -120 : 560], stun: 0.42, launch: !o.onGround, noCombo: (d.k = (d.k || 0) + 1) > 2, kbDir: d.D }); if (d.k % 2) arc(f, f.x, f.y - 56, 84, u * 25, u * 25 + 4.4, { w: 18, life: 0.16 }); } if (f.onGround || u > 0.9) { d.dn = t; f.grav = 1; f.vy = -430; f.onGround = false; f.vx = d.D * 90; f.pup.pose[10] = 0; hitAt(f, f.x + d.D * 14, f.y - 40, 116, 62, { dmg: 14, kb: [50, -860], launch: true, heavy: true, kbDir: U.sign(o.x - f.x) || d.D }); FX.dust(f.x, 0, 12); FX.decal(f.x, 0, 60, 'crack', 5); dust(f.x, -8, 8); m.cam.shake(7); Au().play('heavy', 0.7); } return false; }
          f.pose(K.rise1, 36); if (t - d.dn > 0.1 && chain(f, 0.1)) return false; return t - d.dn > 0.3;
        }
        if (!d.up) { f.vx = d.D * (d.reel ? 60 : 250); const a = floor(u / 0.05) % 2; f.pose(a ? K.turnA : K.turnB, 70); if (tick) { hitAt(f, f.x + d.D * 14, f.y - 68, 106 + (G && G.open > 0 ? 40 : 0), 46, { dmg: 6, kb: [40, -20], stun: 0.42, noCombo: (d.k = (d.k || 0) + 1) > 3, kbDir: d.D }); swing(f, 0, -68 + (d.k % 3) * 5, 98, -PI * 1.1, 0.7, { w: 18, flat: 0.27, tilt: 0.05 - (d.k % 2) * 0.12, life: 0.17 }); Au().play('saw', 0.5); } if (u > 0.4) { d.up = t; f.vx = d.D * 60; swing(f, 8, -80, 122, 1.5, -1.9, { w: 38, life: 0.32 }); f.hitbox({ ox: 58, oy: -92, hw: 78, hh: 92, life: 0.08, dmg: 15, kb: [50, -900], launch: true, heavy: true, kbDir: d.D }); Au().play('saw', 1.1); Au().play('whoosh', 0.7); } return false; }
        f.pose(K.rise1, 40); if (t - d.up > 0.09 && chain(f, 0.1)) return false; return t - d.up > 0.3;
      },
      cancel(f) { f.grav = 1; f.pup.fx.run = null; f.pup.pose[10] = 0; },
    },
    {
      id: 'cord', name: 'Pull Start', cd: 5, icon: ICON.cord, ai: { gb: false, range: [120, 390], w: 1, poke: true },
      desc: 'Throws the starter handle and clips it on them. From then on, sending them far enough away pulls it: a gear for the saw, and they come flying back. Press again to pull it herself.',
      start(f) { const d = f.d, G = f.eng; d.yank = !!(G && G.held); d.T = d.yank ? 0.07 : readyT(f, 0.09, 0.2); if (d.yank) f.facing = U.sign(G.held.x - f.x) || f.facing; },
      update(f, t, dt, m) {
        const d = f.d, G = f.eng, o = f.opp; hang(f, dt); if (d.yank) { f.pose(t < d.T ? K.cordA : K.haul, 44); if (t >= d.T && !d.did) { d.did = true; if (G && G.held) { d.landed = true; G.pull(G.held); f.cds[CORD] = 1.1; } } if (d.did && chain(f, d.T + 0.06)) return false; return t > 0.32; }
        f.pose(t < d.T ? K.cordA : K.toss, 44); if (t >= d.T && !d.did) { d.did = true; if (G) m.addEnt(new Hook(f, m)); } if (d.did && chain(f, d.T + 0.06)) return false; return t > d.T + (d.landed ? 0.26 : 0.36);
      },
    },
    {
      id: 'backfire', name: 'Backfire', cd: 4.4, icon: ICON.bang, ai: { gb: false, range: [0, 165], w: 1 },
      desc: 'Turns her back on them, points the exhaust and lets it go off: they go one way on fire, she goes the other. On the cord, they\'ll be back. In the air it blows her upward.',
      start(f) { const d = f.d; d.dir = f.facing; d.T = readyT(f, 0.1, 0.22); f.facing = -d.dir; Au().play('sputter', 0.8); },
      update(f, t, dt, m) {
        const d = f.d, D = d.dir, B = pal(f); if (t < d.T) { hang(f, dt); f.facing = -D; f.pose(K.bang, 40); return false; }
        if (!d.did) { d.did = true; const x = f.x + D * 26, y = f.y - 62; blast(f, x, y, D); hitAt(f, f.x + D * 88, f.y - 58, 104, 66, { dmg: 17, kb: [880, -260], launch: true, heavy: true, burn: 1, kbDir: D, tag: 'bang' }); f.vx = -D * 460; if (!f.onGround) f.vy = -620; else f.vy = 0; Au().play('boom', 0.9); m.cam.shake(8); puff(x, y, 7, true, D * 160); }
        f.vx = U.damp(f.vx, 0, 5, dt); f.pose(K.cord, 34); if (t > d.T + 0.13) f.facing = D; if (t > d.T + 0.14 && chain(f, 0.1)) return false; return t > d.T + 0.32;
      },
      cancel(f) { if (f.d.dir) f.facing = U.sign(f.opp.x - f.x) || f.d.dir; f.grav = 1; },
    },
  ];
  /** the engine clearing its throat */
  function blast(f, x, y, D) { const B = pal(f), Q = []; for (let i = 0; i < 9; i++) Q.push([20 + i * 19 * U.rand(0.8, 1.1), U.rand(-1, 1) * (10 + i * 3.4), 15 + 14 * sin((i / 8) * PI) + i, U.rand(0, 0.05)]); sparks(x + D * 40, y, 12, D > 0 ? 0 : PI, 1.3, B); return f.m.addEnt(new Bit(f, { life: 0.34, draw(ctx, t, k) { for (const [g, col] of [[4, B.line], [0, B.arc[0]], [-6, B.arc[1]], [-13, B.arc[2]]]) { ctx.fillStyle = col; for (const [dx, dy, r, w] of Q) { const u = U.clamp((t - w) / 0.07, 0, 1), R = r * E.out(u) * (1 - max(0, k - 0.35) / 0.65) + (u > 0 ? g : 0); if (R <= 1) continue; ctx.beginPath(); ctx.arc(x + D * dx * (0.5 + 0.5 * u) + D * k * 26, y + dy * u - k * 16, R, 0, TAU); ctx.fill(); } } } })); }

  // =====================================================================
  // FULL THROTTLE: home, at about six in the evening
  // =====================================================================
  /** the woods at Timberline. d: { cx, a, up: how far it's come up, sc: how far along it they've got, trees: [{ x, h, cut, D }] } */
  class Woods {
    constructor(f, d, on) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.d = d; this.on = on; }
    update() { if (!this.on()) this.dead = true; }
    draw(ctx) {
      const d = this.d, B = pal(this.f), cx = d.cx, hz = -66; if (d.a <= 0.01 || d.up <= 0.01) return; ctx.save(); ctx.globalAlpha = d.a;
      if (d.up < 1) { const y = U.lerp(560, -1560, d.up); ctx.beginPath(); ctx.moveTo(cx - 1500, 1300); for (let i = 0; i <= 26; i++) { const x = cx - 1500 + i * 116, h = 90 + 120 * A.hash(i + 3); ctx.lineTo(x, y); ctx.lineTo(x + 58, y - h); } ctx.lineTo(cx + 1530, y); ctx.lineTo(cx + 1500, 1300); ctx.closePath(); ctx.strokeStyle = B.line; ctx.lineWidth = 12; ctx.stroke(); ctx.clip(); }
      let g = ctx.createLinearGradient(0, -950, 0, hz); B.sky.forEach((c, i) => g.addColorStop(i / (B.sky.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(cx - 1500, -1700, 3000, 1700 + hz + 1);
      // the sun, going down behind it all
      const sx = cx + (d.sun === undefined ? 90 : d.sun); ctx.fillStyle = B.sun; ctx.globalAlpha = d.a * 0.25; ctx.beginPath(); ctx.arc(sx, -300, 236, 0, TAU); ctx.fill(); ctx.globalAlpha = d.a; ctx.beginPath(); ctx.arc(sx, -300, 176, 0, TAU); ctx.fill(); ctx.fillStyle = B.sky[B.sky.length - 2]; for (let i = 0; i < 4; i++) ctx.fillRect(sx - 190, -300 + 34 + i * 34, 380, 4 + i * 4.5);
      for (const [q, col, gap, base, vh, p] of [[0, B.far[0], 74, 130, 90, 0.12], [1, B.far[1], 104, 210, 120, 0.3], [2, B.wall, 168, 390, 190, 0.6]]) {
        const s = d.sc * p, i0 = floor((s - 1500) / gap); ctx.fillStyle = col; ctx.beginPath(); for (let i = i0; i < i0 + 3000 / gap + 2; i++) { const x = cx + i * gap - s + 30 * A.hash(i + q * 31), h = base + vh * A.hash(i * 3 + q * 17), w = gap * (0.5 + 0.22 * A.hash(i + 9)); ctx.moveTo(x, hz - h); for (let j = 0; j < 4; j++) { const y0 = hz - h * (0.76 - j * 0.24), ww = w * (0.36 + j * 0.24); ctx.lineTo(x + ww, y0); ctx.lineTo(x + ww * 0.5, y0 - 3); } ctx.lineTo(x + w * 0.3, hz + 2); ctx.lineTo(x - w * 0.3, hz + 2); for (let j = 3; j >= 0; j--) { const y0 = hz - h * (0.76 - j * 0.24), ww = w * (0.36 + j * 0.24); ctx.lineTo(x - ww * 0.5, y0 - 3); ctx.lineTo(x - ww, y0); } ctx.closePath(); } ctx.rect(cx - 1500, hz - 26 - q * 8, 3000, 40 + q * 8); ctx.fill();
        { g = ctx.createLinearGradient(0, hz - 170, 0, hz); g.addColorStop(0, `rgba(${B.mist},0)`); g.addColorStop(1, `rgba(${B.mist},${[0.5, 0.4, 0.8][q]})`); ctx.fillStyle = g; ctx.fillRect(cx - 1500, hz - 170, 3000, 172); }
      }
      g = ctx.createLinearGradient(0, hz, 0, 260); g.addColorStop(0, B.floor[0]); g.addColorStop(1, B.floor[1]); ctx.fillStyle = g; ctx.fillRect(cx - 1500, hz, 3000, 1300); ctx.strokeStyle = B.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 1500, hz); ctx.lineTo(cx + 1500, hz); ctx.stroke();
      // needles and grass
      ctx.fillStyle = B.leaf[0]; ctx.beginPath(); const i0 = floor((d.sc - 1500) / 92); for (let i = i0; i < i0 + 34; i++) { const x = cx + i * 92 - d.sc + 60 * A.hash(i), y = hz + 6 + 130 * A.hash(i + 5), z = 0.7 + (y - hz) / 90; for (let j = -1; j < 2; j++) { ctx.moveTo(x + j * 6 * z - 3 * z, y); ctx.lineTo(x + j * 9 * z, y - (13 - abs(j) * 4) * z); ctx.lineTo(x + j * 6 * z + 3 * z, y); } } ctx.fill();
      for (const q of d.trees || []) { const x = cx + q.x - d.sc; if (x < cx - 1500 || x > cx + 1500) continue; ctx.save(); ctx.translate(x, q.y || -20); if (q.cut) { A.stump(ctx, 15 * (q.h / 300), 40, B); const a = q.D * min(PI / 2, 2.6 * q.cut * q.cut + 0.1 * q.cut); ctx.translate(0, -42); ctx.rotate(a); ctx.translate(0, 42); ctx.beginPath(); ctx.rect(-600, -1400, 1200, 1358); ctx.clip(); } A.pine(ctx, q.h, q.up === undefined ? 1 : q.up, B, { sway: q.sway || 0, notch: q.notch, nd: q.nd }); ctx.restore(); }
      ctx.restore();
    }
  }
  /** the last tree. It's a big one */
  class Giant {
    constructor(f, d, on) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.d = d; this.on = on; }
    update() { if (!this.on()) this.dead = true; }
    draw(ctx) { const q = this.d.big, B = pal(this.f); if (!q || this.d.a <= 0.01 || q.gone) return; ctx.save(); ctx.globalAlpha = this.d.a; ctx.translate(q.x, 6); if (q.fall !== undefined) { A.stump(ctx, 46, 62, B); if (q.fall > 0) { ctx.translate(q.D * 40, -62); ctx.rotate(q.D * q.fall); ctx.translate(-q.D * 40, 62); } ctx.beginPath(); ctx.rect(-900, -1900, 1800, 1836); ctx.clip(); } A.pine(ctx, 900, q.up, B, {}); ctx.restore(); }
  }
  const ultimate = {
    name: 'Full Throttle', kanji: '全開', icon: ICON.throttle,
    desc: 'She clips the cord on them and boots them off it, and the saw comes up four times the size. Then she rides it through the woods with them on the front. One tree left. Once per match, at 50% HP or lower.',
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width, dir = U.sign(o.x - f.x) || f.facing, G = f.eng; if (G) { G.drop(); G.lock = true; G.gear = 0; G.open = 0; } for (const q of things(f, Tree)) { q.let(); q.fell(1, true); } for (const q of things(f, Hook)) q.end();
      o.setState('ultVictim', true); o.vx = o.vy = 0; const d = (c.d = { dir, cx: U.clamp((o.x + f.x) / 2, 470, W - 470), a: 1, up: 0, sc: 0, v: 0, trees: [], n: 0, sun: 120 * dir }); for (let i = 0; i < 9; i++) d.trees.push({ x: dir * (760 + i * 330), h: 330 + 90 * A.hash(i + 2), D: -dir, sway: 0 }); const on = () => m.cine === c; d.on = on; m.addEnt(new Woods(f, d, on)); m.addEnt(new Giant(f, d, on)); m.addEnt(new Bit(f, { life: 1e9, step() { if (!on()) this.dead = true; }, draw(ctx) { if (!d.rope) return; const J = o.pup.J, a = A.root(f.pup), b = [U.lerp(J.neck.x, J.hip.x, 0.5), U.lerp(J.neck.y, J.hip.y, 0.5)]; A.cord(ctx, a, b, d.rope === 2 ? 0 : 30, d.bz || 0, pal(f), 1); A.toggle(ctx, b[0], b[1], 1.2, 1.2, pal(f)); } })); Au().play('click', 1.1); f.facing = dir;
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.dir, X = f.pup.fx, B = pal(f), was = d.pt || 0, at = (x) => was < x && t >= x; d.pt = t; f.vx = f.vy = o.vx = o.vy = 0; const T1 = 1.15, T2 = 3.35, T3 = 4.15, T4 = 4.95, J = f.pup.J; d.bz = max(0, (d.bz || 0) - dt * 3); for (const q of d.trees) if (q.cut) q.cut += dt;
      if (t < T1) { // clip. boot. and it catches
        f.y = U.damp(f.y, 0, 14, dt); f.onGround = f.y > -2; o.y = U.damp(o.y, 0, 14, dt); X.run = 0.2; if (t < 0.28) { f.x = U.damp(f.x, o.x - D * 58, 22, dt); f.pose(t < 0.14 ? K.revA : K.clip, 34); if (at(0.16)) { d.rope = 1; Au().play('click', 1.3); } o.pup.set(PO.hurt, 10); }
        else { if (at(0.28)) { d.x0 = o.x; m.ultHit(c, 10, { stop: 0.06, shake: 8, sfx: 'heavy', power: 0.9 }); } const u = E.out(U.clamp((t - 0.28) / 0.3, 0, 1)); o.x = U.lerp(d.x0, d.cx + D * 250, u); f.x = U.damp(f.x, d.cx - D * 190, 8, dt); f.pose(t < 0.56 ? K.boot : K.bang, 26); SL.copyPose(TMP, PO.hurt); TMP[10] = -0.3 * u; o.pup.set(TMP, 20); if (at(0.58)) { d.rope = 2; d.bz = 1; Au().play('rev', 1.5, 1.2); Au().play('boom', 0.5); m.cam.shake(14); puff(J.eF.x, J.eF.y, 12, true, -D * 120); say(f.x, f.y - 190, 'FULL THROTTLE', '#ff6a3a', 44); } if (t > 0.58) { X.run = 1; X.hot = 1; X.len = U.damp(X.len || 1, 3.1, 11, dt); f.pose(K.big, 20); if (Math.random() < dt * 50) { const p = tip(f, Math.random()); sparks(p.x, p.y, 2, undefined, 1, B); } } } d.up = E.inOut ? E.inOut(U.clamp((t - 0.5) / 0.6, 0, 1)) : U.clamp((t - 0.5) / 0.6, 0, 1); m.focus = { x: (f.x + o.x) / 2, y: -150, z: 1.0, k: 4 }; return false;
      }
      if (t < T2) { // through the woods
        d.up = 1; d.rope = 0; const u = t - T1; X.run = 1; X.hot = 1; X.len = U.damp(X.len, 3.1, 11, dt); d.v = U.damp(d.v, 1720, 3.4, dt); d.sc += D * d.v * dt; f.facing = D; f.x = U.damp(f.x, d.cx - D * 215, 9, dt); f.y = -4 - abs(sin(t * 21)) * 5; f.onGround = true; f.pose(K.ride, 34); f.ghost(0.06); o.x = U.damp(o.x, f.x + D * 262, 12, dt) + sin(t * 60) * 1.5; o.y = -26 + sin(t * 27) * 5; o.facing = -D; SL.copyPose(TMP, Math.floor(t * 9) % 2 ? PO.hurt : PO.hurt2 || PO.hurt); TMP[10] = -0.5; o.pup.set(TMP, 26); o.pup.flash = 0;
        if (Math.random() < dt * 90) { const p = tip(f, U.rand(0.2, 0.95)); sparks(p.x, min(-4, p.y + 6), 2, D > 0 ? PI + 0.35 : -0.35, 1.3, B); } if (Math.random() < dt * 40) FX.dust(f.x - D * 40, 0, 1, -D); if (Math.random() < dt * 20) puff(J.eF.x, J.eF.y, 1, true, -D * 380); if (floor(u / 0.12) !== floor((u - dt) / 0.12)) Au().play('saw', 0.6);
        for (const q of d.trees) if (!q.cut && (q.x - d.sc) * D < 90) { q.cut = 0.01; d.n++; const x = d.cx + q.x - d.sc; chips(x, -60, 14, 620, B, { a: D > 0 ? PI + 0.5 : -0.5 }); dust(x, -60, 8, -D * 300, B); chips(x, -220, 6, 380, B, { fill: [B.leaf[1], B.leaf[2]], edge: B.line, h: 90, w: 50 }); if (u > 0.25) m.ultHit(c, 9, { stop: 0.02, shake: 7, sfx: 'saw', power: 0.6 }); Au().play('creak', 0.6); }
        m.focus = { x: d.cx + D * 40, y: -185, z: 0.86, k: 4 }; return false;
      }
      if (t < T3) { // and up
        const u = (t - T2) / (T3 - T2); if (at(T2) || !d.lift) { d.lift = true; f.pup.snap(K.rideUp); arc(f, f.x + D * 20, -80, 262, 0.45, -1.9, { w: 80, life: 0.5, D }); m.ultHit(c, 22, { stop: 0.09, shake: 16, sfx: 'saw', power: 1.4 }); Au().play('whoosh', 1.2); d.ox = o.x; d.big = { x: d.cx + D * 400, D: -D, up: 1 }; d.sc0 = d.sc; d.big.off = 900; } d.v = U.damp(d.v, 0, 4.2, dt); d.sc += D * d.v * dt; d.big.off = U.damp(d.big.off, 0, 7, dt); d.big.x = d.cx + D * (400 + d.big.off); f.y = -sin(min(1, u * 1.15) * PI) * 90; f.pose(u < 0.5 ? K.rideUp : K.run1, 22); X.run = 1; X.hot = 1; f.x = U.damp(f.x, d.cx - D * 230, 6, dt);
        const h = 4 * u * (1 - u); o.x = U.lerp(d.ox, d.cx + D * 20, u); o.y = -20 - 380 * h; SL.copyPose(TMP, PO.launched); TMP[10] = t * 9 * D; o.pup.set(TMP, 60); m.focus = { x: d.cx + D * 60, y: -270, z: 0.78, k: 5 }; return false;
      }
      const TF = T4 + 0.72; if (t < TF) { // one left
        if (!d.floor) { d.floor = true; o.y = 0; o.x = d.cx + D * 20; m.ultHit(c, 10, { stop: 0.04, shake: 10, sfx: 'thunk', power: 0.8 }); FX.dust(o.x, 0, 14); f.y = 0; d.fx0 = f.x; } o.y = 0; o.pup.set(PO.down || PO.hurt, 24); d.v = 0; const q = d.big; q.x = U.damp(q.x, d.cx + D * 400, 10, dt); const u = U.clamp((t - T3) / 0.42, 0, 1); f.facing = D; f.x = U.lerp(d.fx0, U.clamp(d.cx + D * 545, 40, m.arena.width - 40), E.inOut ? E.inOut(u) : u); f.y = 0;
        if (u < 1) { f.pose(Math.floor(t * 13) % 2 ? K.run1 : K.run2, 40); f.ghost(0.05); X.run = 1; X.len = 3.1; const p = tip(f, 0.7); if ((p.x - q.x) * D > -50 && (f.x - q.x) * D < 40) { if (Math.random() < dt * 90) { chips(q.x, -62, 3, 620, B, { a: D > 0 ? PI + 0.4 : -0.4 }); sparks(q.x - D * 40, -62, 3, D > 0 ? PI + 0.3 : -0.3, 1.2, B); } if (q.fall === undefined) { q.fall = 0; Au().play('saw', 1.5); m.cam.shake(12); arc(f, q.x - D * 10, -62, 150, -2.8, 0.5, { w: 44, flat: 0.22, life: 0.4, D }); } } }
        else { if (!d.off) { d.off = true; Au().play('sputter', 0.8); } X.len = U.damp(X.len, 1, 9, dt); X.hot = U.damp(X.hot, 0, 5, dt); X.run = U.damp(X.run, 0.2, 6, dt); f.pose(K.lean, 14); } if (at(T3 + 0.5)) Au().play('creak', 1.4); if (at(T4 - 0.1)) say(d.cx + D * 180, -430, 'TIMBER!', '#fff0c8', 60);
        if (q.fall !== undefined && t > T3 + 0.45) q.fall = 1.5 * E.in(U.clamp((t - T3 - 0.45) / (TF - T3 - 0.45), 0, 1)) + 0.0001; m.focus = { x: d.cx + D * 150, y: -215, z: 0.8, k: 5 }; return false;
      }
      if (!d.fin) { d.fin = t; const x = d.big.x; d.big.gone = true; d.big.up = 0; for (let i = 0; i < 9; i++) { chips(x - D * (90 + i * 78), -30, 7, 760, B, { a: -PI / 2, up: 80, w: 40, life: 1.4, s: 1.3 }); if (i > 2) chips(x - D * (60 + i * 78), -40, 6, 640, B, { a: -PI / 2, up: 60, w: 50, life: 1.4, s: 1.3, fill: [B.leaf[0], B.leaf[1], B.leaf[2]], edge: B.line }); FX.dust(x - D * (60 + i * 78), 0, 4); } const Q = []; for (let i = 0; i < 9; i++) Q.push({ x: x - D * (110 + i * 66), y: -60, vx: U.rand(-190, 190), vy: -U.rand(260, 620), r: 40 - i * 2.4, a: i }); m.addEnt(new Bit(f, { life: 1.5, step(dt2) { for (const q of Q) { q.vy += 1700 * dt2; q.x += q.vx * dt2; q.y += q.vy * dt2; if (q.y > -q.r) { q.y = -q.r; q.vy *= -0.32; } q.a += (q.vx / q.r) * dt2; } }, draw(ctx, tt, k) { ctx.globalAlpha = U.clamp((1 - k) / 0.25, 0, 1); for (const q of Q) { ctx.save(); ctx.translate(q.x, q.y); A.round(ctx, q.r, B, q.a); ctx.restore(); } } })); m.cam.shake(26); Au().play('heavy', 1.4); Au().play('boom', 0.9); Au().play('crumble', 1.1); FX.decal(o.x, 0, 200, 'crack', 6); o.onGround = false; o.y = -14; m.ultFinish(c, 82, -D * 300, -620); }
      f.facing = D; f.pose(K.lean, 14); X.len = 1; X.hot = 0; X.run = 0.2; d.a = max(0, 1 - max(0, t - d.fin - 0.45) / 0.5); if (at(d.fin + 0.3)) puff(J.eF.x, J.eF.y, 7, true, 0); m.focus = { x: (f.x + o.x) / 2, y: -170, z: 0.86, k: 4 }; return t > d.fin + 1.0;
    },
  };

  // =====================================================================
  // THE CPU: never stop, never sit still
  // =====================================================================
  function think(ai, f, o, c) {
    const G = f.eng, r = Math.random(), dist = c.dist, dy = abs(c.dy || 0), D = U.sign(o.x - f.x) || 1, go = (i) => { ai.press('ab', i); return true; }; if (!G) return false; const T = G.tree;
    if (T) { if (abs(T.x - f.x) < 120) { f.facing = U.sign(T.x - f.x) || f.facing; ai.press('attack'); ai.mx = 0; return true; } ai.mx = U.sign(T.x - f.x); ai.moveT = 0.12; if (f.dashCd <= 0 && abs(T.x - f.x) > 240) ai.press('dash'); return true; }
    // there's a tree between them, and they're under it
    for (const p of things(f, Tree)) { const a = (p.x - f.x) * D, b = dist; if (!p.fall && p.up >= 1 && a > 0 && a < 110 && b > a && b - a < 300 && r < 0.4) { f.facing = D; ai.press('attack'); ai.mx = 0; return true; } }
    if (G.held && live(o)) { if (dist < 150 && dy < 120 && ai.ok(BANG) && r < 0.35) return go(BANG); if (dist > 150 && ai.ok(CORD) && r < 0.2) return go(CORD); }
    if (G.held && ai.ok(BUZZ) && !c.threat && r < 0.07) return go(BUZZ); if (!G.held && G.can() && ai.ok(CORD) && dist > 110 && dist < 380 && dy < 130 && !c.threat && r < 0.14) return go(CORD); if (dist > 130 && dist < 440 && dy < 80 && f.onGround && ai.ok(RIDE) && !c.threat && r < 0.12) return go(RIDE);
    if (o.onGround && dist > 80 && dist < 340 && ai.ok(TREE) && r < 0.1) return go(TREE); if (dist < 150 && dy < 90 && ai.ok(BANG) && c.threat && r < 0.12) return go(BANG); if (G.open > 0 && dist > 150) { ai.mx = D; ai.moveT = 0.15; if (f.dashCd <= 0 && r < 0.5) ai.press('dash'); return true; } return false;
  }

  // =====================================================================
  // HER
  // =====================================================================
  const introKeys = [[0, K.cordA], [0.25, K.cordA], [0.35, K.cord, E.out], [0.5, K.cordA], [0.7, K.cord, E.out], [0.85, K.cordA], [0.98, K.haul, E.out], [1.15, K.haul], [1.24, K.rise0, E.out], [1.3, K.rise1, E.out], [1.6, K.rise1], [1.85, K.idle, E.out]];
  const REVA = {
    id: 'reva', name: 'REVA', title: 'The Redline', kanji: '鋸', element: 'saw', elementRGB: SAW_RGB, ghostColor: 'rgb(62,75,104)', trailRGB: SAW_RGB, weapon: 'chainsaw', bounce: 13,
    bio: 'A lumber-camp kid from Timberline. Lost her right arm to a felling accident at fourteen, and her uncle, who can fix anything with an engine in it, bolted a chainsaw on in its place. It\'s got a starter cord and she\'s got one hand, so she clips the other end on to you.',
    style: { color: NAVY, colorBack: NAVY_B, glowRGB: SAW_RGB, width: 6 }, colors: { main: NAVY, light: '#d7deea', dark: '#1c2436' },
    stats: { hp: 1180, speed: 530, jump: 1040, toughness: 0.95 }, dash: { speed: 1450, dur: 0.16, cd: 0.44, air: 1 }, ai: { range: [60, 135], abilityRate: 1.0, retreat: 0.14, dashRate: 1.3, aa: 3, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.revA, portrait: K.portrait, victory: K.victory, runArms: [1.3, 0.4, -0.4, 1.5] },
    combo, air, abilities, ultimate, K,
    decor: { hair(ctx, pup, J, alpha) { pony(ctx, pup, J, alpha); }, front(ctx, pup, J, alpha) { saw(ctx, pup, J, alpha); } },
    onDealHit(f, o, h) {
      if (f.combo >= 20 && f.state !== 'ult' && loose(o)) { h.kb = [520, -260]; h.launch = true; if (f.eng) f.eng.drop(); } // a long one always ends: they're sent off
      if (h.chip || h.tag === 'cord' || h.tag === 'tree') return; if (f.d && (f.state === 'attack' || f.state === 'ability')) f.d.landed = true; const G = f.eng; if (!G || !h.dmg) return; G.idle = 0;
      if (h.tag === 'clip' && G.can()) G.hook(o); if (h.tag === 'boot' && G.held === o) { h.kb = [880, -230]; h.launch = true; } if (G.open > 0 && !h.noCombo) { const q = o.center(); grind(q.x, q.y, f.facing); G.bite = { o, n: 2, t: 0.07 }; }
    },
    ambient(f, dt) {
      const X = f.pup.fx, st = f.state; if (!f.m || !f.maxHp) return; const m = f.m, o = f.opp, J = f.pup.J;
      if (!f.eng || f.eng.dead || f.eng.m !== m || m.ents.indexOf(f.eng) < 0) { f.eng = null; if (m.phase === 'fight' && o) { f.eng = m.addEnt(new Engine(f)); if (f.eng) f.eng.m = m; } } const G = f.eng; if (st !== 'attack') { f._rvA = 0; if (st !== 'ability' && st !== 'ult' && f.pup.pose[10] && st === 'idle') f.pup.pose[10] = 0; } if (o) spring(f, o); const open = !!(G && G.open > 0), busy = st === 'attack' || st === 'ability';
      f.dmgMult = (f === m.player ? 1.2 : SL.vsHuman(f) ? 0.95 : 1.08) * (open ? 1.15 : 1); f.spdMult = open ? 1.12 : 1; if (st !== 'ult' && st !== 'intro' && m.phase !== 'kill') { X.run = busy ? 1 : open ? 0.85 : G ? 0.25 + G.gear * 0.2 : 0.25; X.hot = U.damp(X.hot || 0, open ? (G.open < 1 ? 0.5 + 0.4 * sin(G.t * 16) : 1) : G ? G.gear * 0.12 : 0, 8, dt); X.len = U.damp(X.len || 1, open ? 1.95 : 1, 12, dt); } X.held = st === 'ability' && f.abI === CORD && f.st < f.d.T; X.off = !!(G && (G.held || G.out || G.tree)) || !!(m.cine && m.cine.f === f && f.m.cine.d && f.m.cine.d.rope);
      X.lean = U.clamp((-f.vx * f.facing) / 1600, -0.6, 0.6) + (f.onGround ? 0 : -0.3); if (G && G.held) f.cds[CORD] = min(f.cds[CORD], 0.9); if (open && Math.random() < dt * 14) { puff(J.eF.x, J.eF.y, 1, false); const q = tip(f, Math.random()); sparks(q.x, q.y, 1, undefined, 1, pal(f)); } else if (Math.random() < dt * (1 + (G ? G.gear * 2 : 0))) puff(J.eF.x, J.eF.y, 1, false);
      const b = G && G.bite; if (b) { b.t -= dt; if (b.t <= 0) { b.t = 0.08; b.n--; if (b.n < 0 || !live(b.o) || m.phase !== 'fight' || b.o.hp < 5) G.bite = null; else { b.o.takeHit({ dmg: 3, chip: true, element: 'saw', clash: false }, f, b.o.x, b.o.y - 60); const q = b.o.center(); grind(q.x, q.y, f.facing); } } }
    },
    dashFx(f) { FX.dust(f.x, 0, 3, -f.facing); const J = f.pup.J; puff(J.eF.x, J.eF.y, 2, false, -f.facing * 80); },
    jumpFx(f) { dust(f.x, f.y - 4, 3); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp); const J = f.pup.J, X = f.pup.fx; X.run = t > 0.98 ? 1 : 0; X.held = t < 1.02; X.len = 1; if (f.at(0.35) || f.at(0.7)) { Au().play('sputter', 0.6); puff(J.eF.x, J.eF.y, 3, true); } if (f.at(0.98)) { Au().play('rev', 1); puff(J.eF.x, J.eF.y, 7, false); } if (f.at(1.26) && f.m) { swing(f, 10, -78, 122, 1.45, -1.85, { w: 38, life: 0.4 }); Au().play('saw', 0.8); } if (t > 1 && t < 1.7 && Math.random() < 0.4) { const q = tip(f); sparks(q.x, q.y, 1); }
    },
    victory(f, tmp, t) {
      // there's always one more tree
      const X = f.pup.fx, D = f.facing, m = f.m; SL.copyPose(tmp, t < 0.42 ? K.turnA : t < 0.86 ? K.turnB : t < 1.55 ? K.lean : t < 2.5 ? K.victory : K.lean); X.run = t < 0.9 ? 1 : 0.25; X.held = false; if (!m) return; const B = pal(f), x = f.x + D * 74;
      if (f.at(0.02)) { let fall = 0, done = false; m.addEnt(new Bit(f, { layer: 'back', life: 99, step(dt) { if (f.state !== 'victory') { this.dead = true; return; } if (this.t > 0.46) fall = min(PI / 2, fall + dt * (0.35 + fall * 5.2)); if (fall >= PI / 2 && !done) { done = true; m.cam.shake(9); Au().play('heavy', 0.9); A.logs(f, x, D, 260, B); FX.dust(x + D * 140, 0, 14); chips(x + D * 150, -12, 14, 400, B, { w: 120, a: -PI / 2, up: 20 }); } }, draw(ctx, tt) { ctx.save(); ctx.translate(x, 2); if (tt > 0.46) { A.stump(ctx, 14, 46, B); if (done) { ctx.restore(); return; } ctx.translate(D * 10, -48); ctx.rotate(fall * D); ctx.translate(-D * 10, 48); ctx.beginPath(); ctx.rect(-300, -900, 600, 852); ctx.clip(); } A.pine(ctx, 280, E.outBack(min(1, tt / 0.16)), B, {}); ctx.restore(); } })); Au().play('creak', 0.6); }
      if (f.at(0.43)) { swing(f, 4, -66, 104, -PI * 1.15, 0.4, { w: 26, flat: 0.3 }); Au().play('saw', 1); chips(x, -48, 9, 380, B); dust(x, -48, 8); } if (f.at(0.85)) say(x + D * 60, -230, 'TIMBER!', undefined, 34); if (Math.random() < 0.05) { const J = f.pup.J; puff(J.eF.x, J.eF.y, 1, false); }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(REVA);
  SL.RevaKit = Object.assign({}, A, { K, NAVY, HAIR, SAW_RGB, SPARK, Engine, Tree, Hook, Woods, Giant, blast });
})();
