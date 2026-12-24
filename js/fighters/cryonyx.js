/* =====================================================================
   CRYONYX — The Frozen Edge (ice)
   A swordsman who doesn't say anything. Every blow he lands grows one arm
   of a snowflake, and ice on whoever it landed on: feet, knees, hands.
   Six arms and the next one shuts them up in a BLOCK. A block of ice on a
   floor of ice goes wherever it's hit. He can cut it, and it doesn't
   break: it slides, it comes back off the walls, and every cut stays in
   it, until it falls apart along all of them at once.
   What he does leaves ice about the place: a floor he skates on and
   nobody else can stand up on, a pillar, a wave that froze as it broke,
   his own reflection. And CLICK: when he puts the sword away, all of it
   goes. Anything of his that lands can be cut short by anything else.
   How the ice is drawn and cut: cryonyx-art.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, A = SL.CryonyxArt, E = U.ease, { min, max, abs, sin, cos, PI, hypot, atan2, exp } = Math, TAU = PI * 2;
  const Au = () => SL.Audio, { pal, Bit, chips, mist, arc, line, gem, spike, flake, crust, pieces, ICON } = A;
  const [DRAW, LINE, WAVE, MIRROR, CLICK] = [0, 1, 2, 3, 4], HURT = { hurt: 1, launched: 1, frozen: 1 };
  const K = Object.assign({
    idle: P(0.18, -0.08, 0.75, 0.55, -0.25, 0.9, 0.45, -0.55, -0.4, -0.2),
    block: P(-0.05, 0.25, 1.2, 0.6, 1.0, 1.1, 0.45, -0.55, -0.4, -0.3),
    s1a: P(-0.12, -0.15, 2.9, 0.35, -0.5, 0.8, 0.4, -0.5, -0.35, -0.25, 0, 0, 0, 0.3),
    s1b: P(0.42, -0.1, 0.55, 0.05, -0.7, 0.6, 0.75, -0.55, -0.6, -0.1, 0, 0, 0, -0.55),
    s2b: P(-0.05, -0.25, 2.5, 0.3, -0.6, 0.6, 0.5, -0.5, -0.45, -0.2, 0, 0, 0, 0.2),
    s3a: P(0.5, -0.2, 0.3, 0.2, -0.6, 0.5, 1.1, -1.8, -0.4, -1.2, 0, 0, 0, -0.3),
    s3b: P(0.2, 0, 1.6, 0.0, -1.2, 0.3, 1.4, -2.0, 1.0, -1.8, Math.PI, 0, 0, -0.4),
    s3c: P(0.2, 0, 1.6, 0.0, -1.2, 0.3, 1.4, -2.0, 1.0, -1.8, TAU, 0, 0, -0.4),
    s3d: P(0.3, -0.1, 0.6, 0.2, -0.6, 0.5, 0.8, -0.9, -0.5, -0.3, 0, 0, 0, -0.5),
    airA: P(0.1, 0, 2.6, 0.2, -1.0, 0.4, 1.2, -1.6, 0.4, -1.4, 0, 0, 0, 0.2),
    airB: P(0.1, 0, 1.0, 0.1, -1.4, 0.3, 1.2, -1.6, 0.4, -1.4, TAU, 0, 0, -0.6),
    thrust0: P(0.0, -0.05, 0.3, 1.6, -0.4, 0.6, 0.45, -0.55, -0.4, -0.2, 0, 0, 0, -1.35),
    thrust1: P(0.32, -0.1, 1.55, 0.0, -0.6, 0.5, 0.65, -0.4, -0.55, -0.1, 0, 0, 0, -1.35),
    raise: P(-0.1, -0.2, 3.0, 0.1, 2.8, 0.2, 0.3, -0.3, -0.3, -0.2, 0, 0, 0, -1.15),
    stab: P(0.9, 0.3, 0.6, 0.0, 0.5, 0.2, 1.2, -1.9, -0.5, -1.0, 0, 0, 0, -1.8),
    palm0: P(0.05, 0.0, -0.4, 0.7, -0.2, 2.1, 0.45, -0.55, -0.4, -0.2),
    palm1: P(0.32, -0.1, -0.5, 0.6, 1.6, 0.0, 0.65, -0.4, -0.55, -0.1),
    iaiA: P(0.6, -0.3, -0.3, 0.4, -0.8, 0.5, 1.1, -1.6, -0.5, -0.8, 0, 0, 0, 0.4),
    iaiB: P(-0.15, -0.3, 2.8, 0.1, -1.0, 0.4, 0.6, -0.5, -0.5, -0.2, 0, 0, 0, 0),
    sky: P(-0.1, -0.45, 2.9, 0.1, -0.5, 0.6, 0.3, -0.25, -0.3, -0.15, 0, 0, 0, -1.2),
    ultRaise: P(0.0, 0.0, 1.0, 1.3, 1.1, 1.2, 0.3, -0.3, -0.3, -0.2, 0, 0, 0, -0.6),
    ultPlant: P(0.45, 0.2, 0.5, 0.2, 0.4, 0.3, 1.4, -1.5, 0.05, -1.65, 0, 0, 0, -1.75),
    flurryA: P(0.3, -0.2, 2.4, 0.2, -1.4, 0.3, 1.2, -1.6, 0.6, -1.4, 0, 0, 0, 0.1),
    flurryB: P(0.5, -0.1, 0.6, 0.0, -1.4, 0.3, 1.3, -1.8, 0.5, -1.2, 0, 0, 0, -0.9),
    sheath: P(0.05, 0.25, 0.25, -0.1, -0.2, 0.3, 0.12, -0.1, -0.1, -0.05, 0, 0, 0, -1.3),
    victory: P(0.0, 0.18, 0.3, -0.2, -0.15, 0.25, 0.12, -0.08, -0.12, -0.05, 0, 0, 0, -1.45),
    introA: P(0.05, 0.15, -0.1, 0.1, -0.1, 0.1, 0.12, -0.08, -0.12, -0.05, 0, 0, 0, -1.3),
    introB: P(0.3, 0.0, 0.2, 1.9, -0.3, 0.3, 0.45, -0.5, -0.4, -0.2, 0, 0, 0, 0.3),
    introC: P(0.25, -0.1, 1.6, 0.1, -0.8, 0.5, 0.6, -0.4, -0.55, -0.1, 0, 0, 0, -0.3),
    cutin: P(0.1, -0.1, 1.1, 1.25, 0.9, 1.4, 0.3, -0.3, -0.3, -0.2, 0, 0, 0, -0.55),
    portrait: P(0.05, -0.05, 0.6, 0.9, -0.2, 0.4, 0.1, -0.05, -0.1, -0.05, 0, 0, 0, -0.6),
  }, A.K);

  function drawCrystal(ctx, x, y, w, h, lean, a, B) {
    if (h <= 1) return; B = B || A.ICE;
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.fillStyle = B.pale;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x + lean - w * 0.08, y - h);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = B.light;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + lean - w * 0.08, y - h);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = B.line;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x + lean - w * 0.08, y - h);
    ctx.lineTo(x + w / 2, y);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const quiet = () => SL.Settings.get('hideCallouts');
  const say = (x, y, s, col, size) => { if (!quiet()) FX.text(x, y, s, col || '#e6f5ff', size || 26); };
  /** can he shut them in a block? (not a boss, and not somebody who can't be staggered) */
  const loose = (o) => !o.def.boss && !o.noStag;
  const live = (o) => HURT[o.state] && o.hp > 0;
  /** borrow the way somebody's drawn, unless something else has it */
  const borrow = (o, kv) => { kv.br = 1; if (!o.kv || (o.kv.br && !o.kv.hide)) o.kv = kv; }, giveBack = (o, kv) => { if (o.kv === kv) o.kv = null; };
  const human = (f) => !!(f.m && f === f.m.player), cpu = (f) => !!(f.ctrl && f.ctrl.L && !human(f));
  const hitAt = (f, x, y, hw, hh, o) => f.hitbox(Object.assign({ attach: null, flip: false, x, y, hw, hh, life: 0.07, clash: false }, o));
  const R = (f, x, y) => [f.x + x * f.facing, f.y + y];
  const swing = (f, x, y, r, a0, a1, o) => arc(f, f.x + x * f.facing, f.y + y, r, a0, a1, o);
  const wrap = (a) => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a; };
  const things = (f, C) => (f.m ? f.m.ents.filter((e) => e instanceof C && e.f === f && !e.dead) : []);
  /** balance: how long the block holds, and how many cuts it takes */
  const HOLD = 2.1, HOLD_H = 1.25, CUTS = 6, CUTS_H = 4, ARMS = 6;

  // =====================================================================
  // ANYTHING INTO ANYTHING
  // =====================================================================
  const stop = (f) => { if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, f.m); f.armor = 0; f.grav = 1; f.passThrough = false; f.pup.trailOn = null; f.pup.alpha = 1; };
  function chain(f, minT) {
    if (!f.d || !f.d.landed || f.st < (minT || 0.05)) return false; const m = f.m; if (!f.buf && cpu(f)) cpuChain(f); const b = f.buf; if (!b) return false;
    if (b.a === 'jump') { f.buf = null; stop(f); f.onGround = false; f.plat = null; f.vy = -f.def.stats.jump * 0.98; f.jumps = max(0, (f.maxJumps || 2) - 1); f.setState('air', true); chips(f.x, f.y - 4, 4, 160, pal(f)); return true; }
    if (b.a === 'ab' && f.cds[b.i] <= 0 && f.abilityOK(b.i) && !(f.state === 'ability' && f.abI === b.i)) { f.buf = null; stop(f); f.startAbility(b.i); return true; }
    if (b.a === 'atk' && f.state === 'ability') { f.buf = null; stop(f); f.setState(f.onGround ? 'idle' : 'air', true); f.startAttack(0); return true; }
    if (b.a === 'dash' && f.dashCd <= 0 && (f.onGround || f.airDashes > 0) && f.state === 'ability') { f.buf = null; stop(f); f.startDash(); return true; }
    if (b.a === 'ult' && f.canUlt()) { f.buf = null; stop(f); m.startUlt(f); return true; }
    return false;
  }
  /** what the CPU does next with somebody it's got: ice on them until they're in the block, then cuts, then click */
  function cpuChain(f) {
    const o = f.opp, L = f.ctrl.L, C = f.cry; if (!C || !live(o) || Math.random() > (L.abil || 0.7) * 0.1) return; const dist = abs(o.x - f.x), high = f.y - o.y, ab = (i) => { f.buf = { a: 'ab', i, t: 0.1 }; }, ok = (i) => f.cds[i] <= 0 && f.abilityOK(i) && !(f.state === 'ability' && f.abI === i), B = C.block;
    if (B) { if (ok(CLICK) && (B.cuts.length >= B.max - 1 || B.T < 0.5)) return ab(CLICK); if (ok(DRAW) && dist < 330 && high < 150) return ab(DRAW); if (dist < 125 && f.state === 'ability') { f.buf = { a: 'atk', t: 0.1 }; return; } if (ok(WAVE) && dist < 170 && f.onGround) return ab(WAVE); return; }
    const q = []; if (ok(DRAW) && dist < 320 && high < 130) q.push(DRAW, DRAW); if (ok(WAVE) && dist < 190 && f.onGround && high < 170) q.push(WAVE, WAVE); if (ok(LINE) && dist < 430 && f.onGround && !o.onGround === false) q.push(LINE); if (ok(MIRROR) && !C.glass && dist < 220) q.push(MIRROR); if (ok(CLICK) && C.n >= 4 && C.lock) q.push(CLICK);
    if (dist < 125 && f.state === 'ability') { f.buf = { a: 'atk', t: 0.1 }; return; } if (o.state === 'launched' && f.onGround && dist < 170 && high < 260 && f.state === 'attack' && Math.random() < 0.6) { f.buf = { a: 'jump', t: 0.1 }; return; } if (q.length && Math.random() < 0.75) ab(U.pick(q));
  }

  // =====================================================================
  // THE FLAKE: six arms
  // =====================================================================
  /** the snowflake at his feet, and the ice on them */
  class Rime {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.n = 0; this.t = 0; this.idle = 0; this.pop = 0; this.a = 0; this.x = f.x; this.lock = false; this.block = null; this.glass = null; this.seal = null; this.sheets = []; }
    grow(k) { if (this.block) return; this.idle = 0; if (this.n >= ARMS) return; this.n = min(ARMS, this.n + (k || 1)); this.pop = 1; const f = this.f; Au().play('tick', 0.7, 0.9 + this.n * 0.12); if (this.n >= ARMS) { Au().play('freeze'); const o = f.opp; if (o) chips(o.x, o.y - 60, 8, 220, pal(f)); } }
    clear() { this.n = 0; this.pop = 0; }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp; this.t += dt; this.idle += dt; this.pop = max(0, this.pop - dt * 5); this.x = U.damp(this.x, f.x, 14, dt); this.a = U.damp(this.a, m.phase === 'fight' && f.hp > 0 ? 1 : 0, 12, dt); if (this.block && this.block.dead) this.block = null; if (this.glass && this.glass.dead) this.glass = null;
      if (this.o !== o) { this.o = o; this.n = 0; } if (this.n && this.idle > 5.5) { this.idle = 4.9; this.n--; if (o && o.pup) chips(o.x, o.y - 20, 2, 90, pal(f)); } if (this.lock && o && !live(o) && o.state !== 'down') this.lock = false; if (m.phase === 'result' || (o && o.hp <= 0)) this.n = 0;
      // floors
      for (let i = this.sheets.length - 1; i >= 0; i--) { const s = this.sheets[i]; s.t += dt; if (s.t > s.life) this.sheets.splice(i, 1); }
      if (this.seal) { const h = this.seal; this.seal = null; if (m.phase === 'fight' && h.o.hp > 0) shut(f, h.o, h); }
    }
    on(x) { return this.sheets.some((s) => s.t < s.life - 0.2 && x > s.x0 - 14 && x < s.x1 + 14); }
    draw(ctx) {
      const f = this.f, B = pal(f), o = f.opp; if (o && this.n && !(o.kv && o.kv.hide) && o.hp > 0 && o.pup.alpha > 0.3) crust(ctx, o.pup.J, this.n, B, this.pop); if (this.a < 0.03) return; ctx.globalAlpha = this.a; const full = this.n >= ARMS, x = Math.round(this.x), y = 27, r = 17 + (full ? 1.5 * sin(this.t * 9) : 0);
      ctx.fillStyle = B.ink; ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fill(); ctx.fillStyle = full ? (B.bloom ? '#c92f52' : B.deep) : B.bloom ? '#6b3560' : '#26425e'; ctx.beginPath(); ctx.arc(x, y, 19.4, 0, TAU); ctx.fill(); flake(ctx, x, y, r, this.n, B, full ? this.t * 0.8 : 0, { pop: 1 + 0.7 * this.pop, off: 'rgba(230,245,255,0.28)' }); ctx.globalAlpha = 1;
    }
  }
  /** the ice on the floor (it's under everybody, so it's drawn from here) */
  class Floor { constructor(C) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.C = C; this.dead = false; } update() { if (this.C.dead) this.dead = true; } draw(ctx) { const B = pal(this.C.f); for (const s of this.C.sheets) { const k = E.out(min(1, s.t / 0.12)), c = (s.x0 + s.x1) / 2, w = ((s.x1 - s.x0) / 2) * k; A.sheet(ctx, c - w, c + w, B, U.clamp((s.life - s.t) / 0.5, 0, 1)); } } }
  function freezeFloor(f, x0, x1, life) {
    const C = f.cry; if (!C || !f.m) return; const W = f.m.arena.width; if (x0 > x1) [x0, x1] = [x1, x0]; x0 = max(12, x0); x1 = min(W - 12, x1); if (x1 - x0 < 24) return;
    for (const s of C.sheets) if (x0 < s.x1 + 20 && x1 > s.x0 - 20 && s.x1 - s.x0 + (x1 - x0) < 1300) { s.x0 = min(s.x0, x0); s.x1 = max(s.x1, x1); s.life = max(s.life - s.t, life) + 0.3; s.t = 0.3; return; } C.sheets.push({ x0, x1, t: 0, life }); if (C.sheets.length > 7) C.sheets.shift();
  }

  // =====================================================================
  // THE BLOCK
  // =====================================================================
  const ANG = [-0.5, 0.62, 1.32, -0.12, -1.05, 0.28, 0.95, -0.75];
  function shut(f, o, h) {
    const C = f.cry, m = f.m, B = pal(f); if (!C || C.block) return; C.clear(); C.lock = true;
    if (!loose(o) || !live(o)) { if (o.takeHit({ dmg: 44, kb: [120, -80], stun: 0.5, unblockable: true, clash: false, element: 'ice', chill: 2, x: f.x, tag: 'ice' }, f, o.x, o.y - 60)) { chips(o.x, o.y - 60, 26, 560, B); Au().play('shatter', 1.1); m.cam.shake(9); say(o.x, o.y - 190, 'SHATTER', undefined, 34); } return; }
    C.block = m.addEnt(new Block(f, o, h)); say(o.x, o.y - 196, 'ON ICE', undefined, 34);
  }
  class Block {
    constructor(f, o, h) {
      this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.o = o; this.t = 0; const s = (this.s = U.clamp(o.pup.scale || 1, 0.8, 1.35)); this.pts = A.blockPts(s); this.x = o.x; this.y = min(0, o.y + (o.onGround ? 0 : 10)); this.rot = 0; this.vr = 0; this.cuts = []; this.sum = 0; const hu = SL.vsHuman(f); this.max = hu ? CUTS_H : CUTS; this.T = hu ? HOLD_H : HOLD; this.walls = 0; this.kick = 0; this.seen = new Set();
      this.pup = new SL.Puppet(o.def, o.pup.scale); this.pup.snap(o.pup.pose); this.pup.bladeA = o.pup.bladeA; this.pup.fx = Object.assign({}, o.pup.fx); this.pup.pose[10] = 0; this.pup.tgt[10] = 0; this.face = o.facing; this.kv = { hide: true, noShadow: true }; borrow(o, this.kv); o.launch(0, 0); o.y = min(o.y, -14); o.inv = 3;
      this.vx = U.clamp((h.kx || 0) * 1.5, -900, 900); this.vy = h.launch ? -560 : this.y < -6 ? -260 : 0; Au().play('freeze', 1.3); Au().play('ice', 1); f.m.cam.shake(7); f.m.hitstop = max(f.m.hitstop, 0.07); chips(o.x, o.y - 70, 16, 420, pal(f)); mist(o.x, this.y - 10, 8, 50, pal(f));
    }
    /** a blow of his: it stays in the ice, and off it goes */
    cut(D, h, light) {
      const f = this.f, m = f.m, n = this.cuts.length, s = this.s; this.cuts.push({ x: U.rand(-10, 10) * s, y: (-76 + ((n * 37) % 60) - 30) * s, a: ANG[n % 8] + U.rand(-0.1, 0.1), t: 0 }); this.sum += 9 + (h.dmg || 8) * 0.55; this.T = max(this.T, 0.55); this.kick = 1; const kb = h.kb || [150, -40]; f.combo++; f.maxCombo = max(f.maxCombo || 0, f.combo); f.comboShow = 1.6;
      const top = !!h.launch, up = this.y < -40; if (!light) { this.vx = D * (top ? 150 : 330 + abs(kb[0]) * 1.5); if (top) this.vy = up ? -520 : -760; else if (up) { this.vy = -340; this.vx = D * 70; } else this.vy = -90; this.vr = D * (top ? 2.4 : 0.8); if (this.y < -330) this.vy = max(this.vy, -160); }
      const p = [this.x, this.y - 75 * s]; chips(p[0], p[1], 7, 380, pal(f)); m.hitstop = max(m.hitstop, 0.045); m.cam.shake(4 + n * 0.7); Au().play('slice', 0.9); Au().play('shard', 0.7); if (this.cuts.length >= this.max) this.go = 0.001;
    }
    release() { const o = this.o; this.dead = true; giveBack(o, this.kv); if (o.hp > 0 && o.inv > 0.05) o.inv = 0; }
    /** and it all comes apart. k: 1.35 if it was the click that did it */
    shatter(k) {
      if (this.dead) return; const f = this.f, o = this.o, m = f.m, n = this.cuts.length, B = pal(f), D = U.sign(this.x - f.x) || f.facing; this.dead = true; giveBack(o, this.kv); A.fallApart(f, this.pts, this.cuts, this.x, this.y, this.rot, { v: 460 + 90 * n }); chips(this.x, this.y - 70, 14 + n * 3, 620, B); mist(this.x, this.y - 30, 8, 60, B); o.inv = 0; o.y = min(-10, this.y - 8); o.onGround = false;
      const air = f.y < -60; o.takeHit({ dmg: Math.round((26 + this.sum) * k), kb: k > 1.2 ? [50, -900] : air ? [150, -520] : [130, -780], launch: true, heavy: true, unblockable: true, clash: false, element: 'ice', x: o.x - D, kbDir: D, tag: 'ice', spin: 6 }, f, o.x, o.y - 60);
      Au().play('shatter', 1.1 + n * 0.08); Au().play('ice', 0.9); m.cam.shake(9 + n * 2); say(this.x, this.y - 190, n >= this.max ? 'TO PIECES' : 'SHATTER', undefined, 30 + n * 2);
    }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = this.o, C = f.cry, s = this.s, W = m.arena.width; this.t += dt; this.T -= dt; this.kick = max(0, this.kick - dt * 7); for (const c of this.cuts) c.t += dt; if (m.phase !== 'fight' || o.hp <= 0 || o.state !== 'launched' || !C || f.hp <= 0) { this.release(); return; }
      const og = this.y >= 0; if (!og) this.vy += 2100 * dt * (f.y < -40 && f.state === 'attack' ? 0.45 : 1); this.y += this.vy * dt; this.x += this.vx * dt; this.vx *= exp(-(og ? (C.on(this.x) ? 0.12 : 0.75) : 0.3) * dt);
      if (this.y >= 0 && this.vy >= 0) { if (this.vy > 420) { m.cam.shake(min(9, this.vy * 0.007)); Au().play('thunk', 0.9); chips(this.x, -4, 5, 240, pal(f)); this.vy *= -0.24; this.vr = 0; } else this.vy = 0; this.y = min(0, this.y); } if (this.y >= -1) this.rot = U.damp(this.rot, 0, 16, dt); else this.rot += this.vr * dt;
      if (og && abs(this.vx) > 160 && Math.random() < dt * 40) chips(this.x - U.sign(this.vx) * 40 * s, -3, 1, 120, pal(f), { s: 0.6 });
      const lo = 52 * s, hi = W - 52 * s; if (this.x < lo || this.x > hi) { const v = abs(this.vx); this.x = U.clamp(this.x, lo, hi); this.vx *= -0.86; if (v > 260) { m.cam.shake(6); Au().play('thunk', 1); chips(this.x, this.y - 70, 8, 340, pal(f)); if (++this.walls <= 2 && this.cuts.length < this.max) this.crack(); } }
      const D = U.sign(this.vx), fast = abs(this.vx) > 240, near = (x, w) => abs(this.x - x) < w + 46 * s; // whatever else he's left about
      if (fast && C.glass && near(C.glass.x, 14) && U.sign(C.glass.x - this.x) === D && abs(C.glass.y - this.y) < 130) { C.glass.strike(); this.cut(-D, { dmg: 12, kb: [330, -60] }); }
      if (fast) { for (const p of things(f, Pillar)) if (p.up >= 1 && near(p.x, 14) && this.y > -130 && U.sign(p.x - this.x) === D) { p.burst(m, 0); this.vx = -D * 230; this.vy = -700; this.crack(); break; } for (const w of things(f, Wave)) if (w.k > 0.9 && w.D === D && abs(this.x - (w.x + D * 90)) < 60 && this.y > -60) { this.vy = -980; this.vx = -D * 120; this.vr = -D * 5; this.crack(); w.t = max(w.t, w.life - 0.5); break; } }
      for (const h of m.hitboxes) { if (h.dead || h.owner !== f || !h.dmg || this.seen.has(h)) continue; if (abs(h.x - this.x) < h.hw + 46 * s && abs(h.y - (this.y - 74 * s)) < h.hh + 74 * s) { this.seen.add(h); this.cut(typeof h.kbDir === 'number' ? h.kbDir : U.sign(this.x - f.x) || f.facing, h); if (f.d && (f.state === 'attack' || f.state === 'ability')) f.d.landed = true; } }
      o.x = this.x; o.y = min(-14, this.y - 6); o.vx = 0; o.vy = 0; o.onGround = false; o.plat = null; o.inv = 3; if (this.go) { this.go += dt; if (this.go > 0.12) { this.shatter(1.1); return; } } else if (this.T <= 0) this.shatter(1);
    }
    crack() { this.cut(U.sign(this.vx) || 1, { dmg: 6 }, true); }
    draw(ctx) {
      const f = this.f, B = pal(f), p = this.pup, s = this.s; ctx.save(); ctx.translate(this.x + (this.T < 0.5 || this.go ? U.rand(-1.6, 1.6) : 0), this.y); if (this.rot) { ctx.translate(0, -74 * s); ctx.rotate(this.rot); ctx.translate(0, 74 * s); } const q = 1 + 0.06 * this.kick; ctx.scale(q, 2 - q);
      if (this.y > -4) { ctx.fillStyle = B.white; ctx.globalAlpha = 0.5; ctx.fillRect(-46 * s, 1, 92 * s, 3); ctx.globalAlpha = 1; } A.blockBack(ctx, this.pts, B); ctx.globalAlpha = 1; p.place(0, -6 * s, this.face, true); p.solve(0); p.draw(ctx); ctx.globalAlpha = 1; A.blockFront(ctx, this.pts, B, this.cuts, { a: 0.46, hot: !!this.go }); ctx.restore();
    }
  }

  // =====================================================================
  // THINGS MADE OF ICE
  // =====================================================================
  /** a pillar. Cut it, and it goes off at whoever's on the other side */
  class Pillar {
    constructor(f, x, m) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.x = x; this.t = 0; this.up = 0; this.life = 7; this.h = 158; this.seen = new Set(); m.cam.shake(6); Au().play('ice', 1); Au().play('rock', 0.5); chips(x, -10, 9, 420, pal(f), { a: -PI / 2, up: 0 }); const o = f.opp; const L = things(f, Pillar); if (L.length > 1) L[0].burst(m, 0); hitAt(f, x, -80, 44, 88, { dmg: 13, kb: [20, -880], launch: true, heavy: true, kbDir: U.sign(o.x - f.x) || f.facing }); }
    burst(m, D) {
      if (this.dead) return; this.dead = true; const f = this.f, B = pal(f); chips(this.x, -70, 16, 480, B, { h: 60 }); A.fallApart(f, [[-19, 0], [-16, -110], [4, -this.h], [17, -108], [20, 0]], [{ x: 0, y: -40, a: 0.3 }, { x: 0, y: -85, a: -0.4 }, { x: 0, y: -118, a: 0.5 }], this.x, 0, 0, { v: 260, vx: D * 240 }); Au().play('shatter', 0.9); m.cam.shake(5); if (!D) return;
      for (let i = 0; i < 4; i++) f.proj({ x: this.x + D * 12, y: -34 - i * 30, vx: D * (900 + i * 60), vy: -40 + i * 26, r: 13, life: 0.55, dmg: 6, kb: [110, -90], stun: 0.42, chill: 1, noCombo: i > 0, tag: 'ice', raw: true, render(ctx, p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(atan2(p.vy, p.vx)); gem(ctx, [[24, 0], [2, 7], [-18, 3], [-14, -5], [2, -7]], B, { q: 0.35, line: 2 }); ctx.restore(); }, onDie(p) { chips(p.x, p.y, 4, 200, B); } });
    }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp; this.t += dt; this.up = min(1, this.up + dt / 0.09); if (m.phase !== 'fight' || this.t > this.life) { this.burst(m, 0); return; } if (this.t < 0.22) return;
      for (const h of m.hitboxes) { if (h.dead || h.owner !== f || !h.dmg || this.seen.has(h)) continue; if (abs(h.x - this.x) < h.hw + 18 && abs(h.y + 74) < h.hh + 78) { this.burst(m, U.sign(this.x - f.x) || f.facing); if (f.d) f.d.landed = f.d.landed || live(o); return; } }
      if (o.state === 'launched' && abs(o.vx) > 330 && abs(o.x - this.x) < 34 && o.y > -170 && loose(o) && !(o.kv && o.kv.hide)) { const D = U.sign(o.vx); this.burst(m, 0); o.takeHit({ dmg: 14, kb: [170, -620], launch: true, unblockable: true, clash: false, element: 'ice', x: o.x, kbDir: -D, tag: 'ice' }, f, o.x, o.y - 60); }
    }
    draw(ctx) { const B = pal(this.f), k = E.outBack(this.up), a = this.t > this.life - 0.8 && Math.floor(this.t * 12) % 2 ? 0.6 : 1; ctx.globalAlpha = a; spike(ctx, this.x + 24, 3, 20, 58 * k, 9, B, 2); spike(ctx, this.x - 23, 3, 22, 74 * k, -8, B, 2); spike(ctx, this.x, 4, 40, this.h * k, 4, B, 2.8); ctx.globalAlpha = 1; }
  }
  /** a wave that froze as it broke */
  class Wave { constructor(f, x, D) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.x = x; this.D = D; this.t = 0; this.k = 0; this.life = 2.7; }
    end() { if (this.dead) return; this.dead = true; for (let i = 0; i < 6; i++) { const p = A.onWave((i / 6) * A.WA); chips(this.x + this.D * (p[0] + 14), p[1] - 8, 5, 260, pal(this.f), { w: 20, h: 16 }); } Au().play('shatter', 0.8); mist(this.x + this.D * 90, -20, 6, 70, pal(this.f)); }
    update(dt, m) { m = m || this.f.m; this.t += dt; this.k = min(1, this.t / 0.2); if (this.t > this.life || m.phase !== 'fight') this.end(); }
    draw(ctx) { ctx.save(); ctx.translate(this.x + (this.t > this.life - 0.4 ? U.rand(-2, 2) : 0), 2); ctx.scale(this.D, 1); A.wave(ctx, E.out(this.k), pal(this.f), this.t); ctx.restore(); } }

  /** his reflection, on the far side of them. What he does, it does */
  class Glass {
    constructor(f) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.t = 0; this.life = SL.vsHuman(f) ? 4 : 5.5; this.sw = 0.35; this.q = null; this.hot = 0; const o = f.opp; this.x = this.want(o); this.y = f.y; Au().play('freeze', 0.8); chips(this.x, f.y - 60, 12, 300, pal(f), { h: 50 }); }
    want(o) { const W = this.f.m.arena.width; let d = o.x - this.f.x; if (abs(d) < 74) d = 74 * (U.sign(d) || this.f.facing); if (abs(d) > 330) d = 330 * U.sign(d); return U.clamp(o.x + d, 34, W - 34); }
    strike() { this.hot = 1; }
    /** a blow of his has landed: so has this one */
    echo(h) { if (this.q || abs(this.x - this.f.opp.x) > 230) return; this.q = { t: 0.075, dmg: max(3, Math.round(h.dmg * 0.4)) }; }
    smash(m, bad) { if (this.dead) return; this.dead = true; const f = this.f, B = pal(f), o = f.opp; f.cds[MIRROR] = max(f.cds[MIRROR], bad ? 4.5 : 5.5); chips(this.x, this.y - 60, 24, 460, B, { h: 55 }); mist(this.x, this.y - 40, 5, 30, B); Au().play('shatter', 0.8); if (bad && abs(o.x - this.x) < 190 && m.phase === 'fight') o.takeHit({ dmg: 12, kb: [60, -40], stun: 0.6, chill: 2, unblockable: true, clash: false, element: 'ice', x: this.x, tag: 'ice' }, f, o.x, o.y - 60); }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp; this.t += dt; this.sw = max(0, this.sw - dt); this.hot = max(0, this.hot - dt * 5); if (m.phase !== 'fight' || f.hp <= 0 || this.t > this.life) { this.smash(m); return; } this.x = U.damp(this.x, this.want(o), 15, dt); this.y = f.y;
      if (this.q) { this.q.t -= dt; if (this.q.t <= 0) { const q = this.q; this.q = null; if (o.hp > 0 && live(o) && !(o.kv && o.kv.hide)) { this.hot = 1; const up = o.state === 'launched', D = U.sign(o.vx) || 1; const r = o.takeHit({ dmg: q.dmg, kb: up ? [min(90, abs(o.vx) * 0.3), min(-1, o.vy)] : [30, 0], launch: up, stun: 0.42, clash: false, element: 'ice', x: this.x, kbDir: D, tag: 'ice', noCombo: true }, f, o.x + U.sign(this.x - o.x) * 14, o.y - 70); if (r) { arc(f, this.x, this.y - 66, 74, -1.2, 0.8, { w: 15, D: U.sign(o.x - this.x) || 1, life: 0.22, layer: 'back' }); if (r === 'hit' && !up) o.vx *= 0.2; } } } }
      if (this.t > 0.3) for (const h of m.hitboxes) if (!h.dead && h.owner === o && h.dmg && abs(h.x - this.x) < h.hw + 16 && abs(h.y - (this.y - 60)) < h.hh + 55) { this.smash(m, true); return; }
    }
    draw(ctx) {
      const f = this.f, p = f.pup, J = p.J, B = pal(f), w = f.def.style.width, k = min(1, this.t / 0.14), a = this.t > this.life - 0.7 && Math.floor(this.t * 14) % 2 ? 0.5 : 1; ctx.save(); ctx.translate(this.x + f.x, 0); ctx.scale(-1, 1); if (k < 1) { ctx.translate(f.x, f.y); ctx.scale(1, k); ctx.translate(-f.x, -f.y); }
      SL.drawSil(ctx, J, B.line, w + 7, a, p.bladeA > 0.3); SL.drawSil(ctx, J, this.hot > 0.2 ? B.white : B.light, w + 2.5, a, p.bladeA > 0.3); ctx.globalAlpha = a; ctx.strokeStyle = B.white; ctx.lineCap = 'round'; ctx.lineWidth = 2; ctx.beginPath(); for (const [u, v] of [['neck', 'hip'], ['hip', 'kF'], ['kF', 'fF'], ['sh', 'eF'], ['eF', 'hF']]) { ctx.moveTo(U.lerp(J[u].x, J[v].x, 0.15) - 2, U.lerp(J[u].y, J[v].y, 0.15)); ctx.lineTo(U.lerp(J[u].x, J[v].x, 0.6) - 2, U.lerp(J[u].y, J[v].y, 0.6)); } ctx.stroke(); ctx.fillStyle = B.white; ctx.beginPath(); ctx.ellipse(J.head.x + 4, J.head.y - 5, 4.5, 3, -0.6, 0, TAU); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
      if (f.onGround) { flake(ctx, this.x, 6, 0.1, 0, B); ctx.fillStyle = B.pale; ctx.strokeStyle = B.line; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(this.x, 3, 34 * k, 5, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    }
  }

  // =====================================================================
  // THE STRING
  // =====================================================================
  const early = (f, t) => { if (t < f.atk.dur - 0.02 && f.buf && f.buf.a !== 'atk' && f.buf.a !== 'dash' && chain(f, 0.09)) f.atkAir = false; else if (!f.buf && f.d.landed && cpu(f) && chain(f, 0.1)) f.atkAir = false; };
  const combo = [
    // down across them
    { dur: 0.27, cancel: 0.13, lunge: 170, keys: [[0, K.cut1w], [0.05, K.cut1w], [0.085, K.cut1, E.out], [0.17, K.cut1], [0.27, K.idle]], hits: [{ t: 0.06, life: 0.06, ox: 62, oy: -72, hw: 58, hh: 46, dmg: 12, kb: [130, -30], stun: 0.34 }], fx(f, t) { if (f.at(0.05)) { swing(f, 18, -70, 88, -2.0, 0.75, { w: 20 }); Au().play('slash'); } early(f, t); } },
    // and back up the way it came
    { dur: 0.3, cancel: 0.15, lunge: 150, keys: [[0, K.cut1], [0.05, K.cut1], [0.09, K.cut2, E.out], [0.19, K.cut2], [0.3, K.idle]], hits: [{ t: 0.065, life: 0.06, ox: 64, oy: -78, hw: 60, hh: 48, dmg: 12, kb: [140, -40], stun: 0.36 }], fx(f, t) { if (f.at(0.055)) { swing(f, 18, -68, 92, 0.9, -1.75, { w: 20 }); Au().play('slash'); } early(f, t); } },
    // a turn on one heel: twice round
    { dur: 0.42, cancel: 0.23, lunge: 200, keys: [[0, K.turnA], [0.06, K.turnA], [0.1, K.turnB, E.out], [0.17, K.turnA], [0.21, K.turnB, E.out], [0.32, K.turnB], [0.42, K.idle]], hits: [{ t: 0.08, life: 0.05, ox: 60, oy: -70, hw: 70, hh: 40, dmg: 8, kb: [60, -20], stun: 0.36 }, { t: 0.2, life: 0.06, ox: 66, oy: -74, hw: 76, hh: 44, dmg: 10, kb: [150, -50], stun: 0.42 }], fx(f, t) { if (f.at(0.07)) { swing(f, 0, -66, 98, PI * 1.05, -0.35, { w: 17, flat: 0.26, tilt: -0.08 }); Au().play('slash'); } if (f.at(0.19)) { swing(f, 6, -72, 106, -PI * 1.15, 0.45, { w: 22, flat: 0.3, tilt: 0.1 }); Au().play('slash'); } early(f, t); } },
    // up. The ice goes with it
    { dur: 0.46, cancel: 0.24, lunge: 110, keys: [[0, K.rise0], [0.085, K.rise0], [0.13, K.rise1, E.out], [0.34, K.rise1], [0.46, K.idle]], hits: [{ t: 0.11, life: 0.08, ox: 56, oy: -100, hw: 60, hh: 92, dmg: 19, kb: [70, -960], launch: true, heavy: true }], fx(f, t) { if (f.at(0.1)) { swing(f, 14, -84, 124, 1.35, -1.75, { w: 38, life: 0.4 }); const p = R(f, 58, 0); f.m.addEnt(new Bit(f, { layer: 'back', life: 0.42, draw(ctx, tt, k) { const q = E.outBack(min(1, tt / 0.08)); ctx.globalAlpha = 1 - max(0, k - 0.6) / 0.4; for (const [x, w, h, l] of [[-22, 18, 46, -8], [24, 20, 60, 10], [2, 26, 98, 2]]) spike(ctx, p[0] + x, p[1] + 3, w, h * q, l * f.facing, pal(f), 2); } })); Au().play('slash'); Au().play('ice', 0.7); f.m.cam.shake(4); } if (t > 0.14) early(f, t); } },
  ];
  const AIRK = [[[0, K.airW], [0.05, K.air1, E.out], [0.36, K.air1]], [[0, K.air1], [0.06, K.air2, E.out], [0.36, K.air2]], [[0, K.air3W], [0.06, K.air3W], [0.1, K.air3, E.out], [0.36, K.air3]]];
  const AIRH = { t: 0.055, life: 0.07, ox: 56, oy: -54, hw: 66, hh: 66, dmg: 9, kb: [50, -430], stun: 0.4, onHit(tg, res, h) { const f = h.owner; if (res !== 'hit' || (f._crA || 0) < 2 || (f.cry && f.cry.block) || !loose(tg)) return; tg.vy = 1650; tg.vx = f.facing * 90; tg.bounced = false; tg._crB = f; f.m.cam.shake(6); } };
  const air = {
    dur: 0.36, cancel: 0.18, grav: 0.3, keys: AIRK[0], hits: [AIRH],
    fx(f, t) {
      const n = f._crA || 0; f.keys(AIRK[n], t, 200); if (f.at(0.045)) { if (n === 0) swing(f, 12, -56, 90, -1.9, 0.9, { w: 20 }); else if (n === 1) swing(f, 12, -56, 94, 1.1, -1.9, { w: 22 }); else { swing(f, 8, -58, 118, -2.3, 1.45, { w: 38, life: 0.36 }); Au().play('ice', 0.6); } Au().play('slash'); }
      const o = f.opp, gap = (o.x - f.x) * f.facing; if (gap > 70) f.vx = f.facing * min(290, (gap - 70) * 8); if (f.d.landed && o.state === 'launched') { const up = f.y - o.y; f.vy = up > 40 ? max(-460, -up * 6) : min(f.vy, 24); }
      if (t >= 0.14 && t < 0.34 && f.d.landed) { if (f.buf && f.buf.a === 'atk' && n < 2) { f.buf = null; f._crA = n + 1; f.startAttack(0); return; } if (cpu(f) && !f.buf && n < 2 && Math.random() < 0.34) { f._crA = n + 1; f.startAttack(0); return; } if (chain(f, 0.1)) f.atkAir = false; }
    },
  };
  /** down, and the floor's got something to say about it */
  function crown(f, o) { if (!o || o._crB !== f) return; if (o.state !== 'launched') { if (o.state !== 'ko') o._crB = null; } else if (o.bounced && o.vy < 0) { o._crB = null; o.vy = -860; o.vx *= 0.6; const x = o.x, B = pal(f); freezeFloor(f, x - 90, x + 90, 4); chips(x, -6, 8, 420, B, { a: -PI / 2, up: 0 }); Au().play('ice', 0.9); f.m.addEnt(new Bit(f, { layer: 'back', life: 0.5, draw(ctx, t, k) { const q = E.outBack(min(1, t / 0.08)); ctx.globalAlpha = 1 - max(0, k - 0.6) / 0.4; for (const [dx, w, h, l] of [[-52, 20, 46, -26], [52, 20, 50, 28], [-26, 24, 74, -14], [28, 24, 70, 14]]) spike(ctx, x + dx, 3, w, h * q, l * q, B, 2); } })); } }

  // =====================================================================
  // THE FIVE
  // =====================================================================
  const readyT = (f, a, b) => (SL.vsHuman(f) ? b : a);
  const hang = (f, dt) => { if (!f.onGround) { f.vy = U.damp(f.vy, -10, 12, dt); f.grav = 0.12; f.vx = U.damp(f.vx, 0, 6, dt); } else f.vx = U.damp(f.vx, 0, 12, dt); };
  const abilities = [
    {
      id: 'draw', name: 'One Draw', cd: 4.4, icon: ICON.draw, ai: { gb: false, range: [90, 340], w: 1, poke: true },
      desc: 'He draws, and he\'s on the other side of them. Where he went is ice. Press it again, quick, and he comes back the other way and takes them up. Works in the air.',
      start(f) { const d = f.d; d.T = readyT(f, 0.1, 0.24); d.n = 0; f.pup.bladeA = 0; Au().play('click', 0.7); d.go = 0; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; if (d.n === 1 && f.buf && f.buf.a === 'ab' && f.buf.i === DRAW) { f.buf = null; d.again = true; } if (d.n === 0) { hang(f, dt); f.pose(K.hilt, 40); f.pup.bladeA = 0; if (Math.random() < dt * 40) mist(f.x - f.facing * 10, f.y - 6, 1, 16, pal(f)); if (t >= d.T) this.cut(f, m, 0); return false; }
        f.pup.bladeA = 1; const u = t - d.go; if (u < 0.085) { f.x = U.lerp(d.x0, d.x1, E.out(u / 0.085)); f.vx = 0; f.vy = 0; f.grav = 0; f.pose(d.n === 1 ? K.drawn : K.drawnB, 80); f.inv = max(f.inv, 0.04); return false; }
        if (!d.at) { d.at = true; f.x = d.x1; f.passThrough = false; f.facing = d.n === 1 ? d.D : -d.D; f.vx = f.facing * 90; if (!f.onGround) f.vy = min(f.vy, -60); } f.grav = 0.35; f.pose(d.n === 1 ? K.drawn : K.drawnB, 30); f.vx = U.damp(f.vx, 0, 7, dt);
        // the other way
        if (d.n === 1 && u > 0.12 && u < 0.4 && (d.again || (cpu(f) && d.landed && live(o) && Math.random() < (f.ctrl.L.abil || 0.7) * 0.2))) { this.cut(f, m, 1); return false; }
        if (d.landed) { f.facing = U.sign(o.x - f.x) || f.facing; } if (u > 0.13 && chain(f, 0.05)) return false; return u > (d.landed ? 0.36 : 0.42);
      },
      cut(f, m, back) {
        const d = f.d, o = f.opp, W = m.arena.width, D = back ? -d.D : f.facing; d.D = back ? d.D : D; d.n = back + 1; d.go = f.st; d.at = false; d.x0 = f.x; const gap = (o.x - f.x) * D, L = back ? max(150, min(330, gap + 95)) : gap > 20 && gap < 330 ? U.clamp(gap + 105, 190, 400) : 300; d.x1 = U.clamp(f.x + D * L, 34, W - 34); f.passThrough = true; f.facing = D; f.ghost(0.12); f.inv = max(f.inv, 0.1);
        const len = abs(d.x1 - d.x0), y = f.y - 70, x = (d.x0 + d.x1) / 2; line(f, d.x0 - D * 10, y + (back ? 26 : 6), d.x1 + D * 70, y - (back ? 40 : 4), { w: back ? 13 : 11, life: 0.34 }); hitAt(f, x, f.y - 62, len / 2 + 24, 58, back ? { dmg: 13, kb: [50, -820], launch: true, heavy: true, kbDir: D } : { dmg: 15, kb: [40, -30], stun: 0.62, kbDir: D }); if (f.onGround || f.y > -30) freezeFloor(f, d.x0, d.x1, 5); Au().play('slash', 1.2); Au().play('zip', 0.6); Au().play('ice', 0.4); for (let i = 0; i < 6; i++) chips(U.lerp(d.x0, d.x1, i / 5), f.y - U.rand(4, 60), 1, 120, pal(f), { s: 0.8 });
      },
      cancel(f) { f.passThrough = false; f.pup.bladeA = 1; f.grav = 1; },
    },
    {
      id: 'line', name: 'Glacial Rupture', cd: 5.8, icon: ICON.pillar, ai: { gb: false, range: [150, 460], w: 0.95, poke: true },
      desc: 'The blade goes in the floor and the ice runs out along it to them, and comes up as a PILLAR. Cut the pillar and it goes off at them in splinters. In the air: a fan of icicles.',
      start(f) { const d = f.d; d.T = readyT(f, 0.11, 0.22); d.air = !f.onGround; if (!d.air) f.vx *= 0.2; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, B = pal(f); if (d.air) { hang(f, dt); f.pose(t < d.T ? K.airW : K.air1, 40); if (t >= d.T && !d.did) { d.did = true; swing(f, 10, -58, 84, -1.7, 0.9, { w: 22 }); Au().play('shard', 1); const c = o.center(), a0 = atan2(U.clamp(c.y - f.y + 60, 40, 700), max(60, abs(c.x - f.x))); for (let i = -1; i <= 1; i++) { const a = a0 + i * 0.17; f.proj({ x: f.x + f.facing * 40, y: f.y - 56, vx: cos(a) * f.facing * 1050, vy: sin(a) * 1050, r: 15, life: 0.9, dmg: 8, kb: [60, i ? -60 : -200], stun: 0.45, chill: 1.2, raw: true, render(ctx, p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(atan2(p.vy, p.vx)); gem(ctx, [[34, 0], [6, 8], [-22, 4], [-26, -3], [4, -8]], B, { q: 0.35, line: 2.2 }); ctx.restore(); }, onHit() { if (f.d === d) d.landed = true; }, onDie(p, mm, why) { chips(p.x, p.y, 5, 240, B); if (why === 'ground') freezeFloor(f, p.x - 50, p.x + 50, 3.5); } }); } f.vy = -190; f.vx = -f.facing * 90; } if (d.did && chain(f, d.T + 0.1)) return false; return t > d.T + 0.26; }
        hang(f, dt); f.pose(t < d.T ? K.raise : K.plant, t < d.T ? 24 : 50); if (t >= d.T && !d.did) {
          d.did = true; const D = f.facing, x0 = f.x + D * 50, S = [], self = f, W = m.arena.width; Au().play('ice', 1); Au().play('rock', 0.6); m.cam.shake(4); let gone = 0, end = false; const far = 460;
          m.addEnt(new Bit(f, { life: 1.4, layer: 'back', step(dt2, mm) { mm = mm || m; if (end || mm.phase !== 'fight') { if (!end) end = this.t; return; } const was = gone; gone = min(far, gone + 1500 * dt2); for (let q = Math.floor(was / 24); q < Math.floor(gone / 24); q++) { const x = x0 + D * (q * 24 + U.rand(-5, 5)); if (x > 14 && x < W - 14) S.push({ x, t: this.t, h: 34 + 30 * Math.random(), w: 19 + 7 * Math.random(), l: D * U.rand(6, 20) }); } const x = x0 + D * gone, oo = self.opp, B2 = self.cry && self.cry.block, tx = B2 ? B2.x : oo.x, got = abs(tx - x) < 34 && (B2 ? B2.y : oo.y) > -190 && oo.hp > 0, wall = x < 40 || x > W - 40; if (got || wall || gone >= far) { end = this.t; const px = U.clamp(got ? tx : x, 30, W - 30); mm.addEnt(new Pillar(self, px, mm)); freezeFloor(self, x0 - D * 20, px, 5.5); } }, draw(ctx, tt) { for (const s of S) { const q = E.outBack(min(1, (tt - s.t) / 0.07)), a = U.clamp((0.55 - (tt - s.t)) / 0.2, 0, 1); if (a <= 0) continue; ctx.globalAlpha = a; spike(ctx, s.x, 3, s.w, s.h * q, s.l, B, 2); } } }));
        }
        if (chain(f, d.T + 0.08)) return false; return t > d.T + (d.landed ? 0.42 : 0.4);
      },
    },
    {
      id: 'wave', name: 'Breaking Wave', cd: 6.2, icon: ICON.wave, ai: { gb: false, range: [0, 185], w: 1 },
      desc: 'A wave comes up out of the floor and freezes as it breaks. He skates up the face of it, taking them along, and cuts them off the top. Anything sliding goes up it too.',
      start(f) { const d = f.d; d.T = readyT(f, 0.07, 0.17); d.D = f.facing; f.vx = f.facing * 200; if (!f.onGround) f.vy = 1700; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, D = d.D, C = f.cry; if (d.w === undefined) { if (!f.onGround) { d.T = t + 0.05; f.vy = 1700; f.pose(K.air3, 40); return t > 0.6; } f.pose(K.ride, 36); f.vx = U.damp(f.vx, 0, 5, dt); if (t < d.T) return false; d.w = t; const x = U.clamp(f.x + D * 6, D > 0 ? 30 : 178, D > 0 ? m.arena.width - 178 : m.arena.width - 30); d.x = x; for (const w of things(f, Wave)) w.end(); d.e = m.addEnt(new Wave(f, x, D)); freezeFloor(f, x - D * 130, x + D * 130, 5); hitAt(f, x + D * 78, f.y - 60, 82, 72, { dmg: 9, kb: [30, -260], stun: 0.6, kbDir: D }); Au().play('splash', 0.7); Au().play('ice', 1); Au().play('slide', 0.6); mist(x + D * 60, -8, 8, 60, pal(f)); m.cam.shake(5); f.onGround = false; f.plat = null; }
        const u = (t - d.w) / 0.27; if (u < 1) {
          const a = E.inOut(u) * A.WA * 0.78, p = A.onWave(a), T = [p[0] - sin(a) * 60, p[1] - cos(a) * 60]; f.grav = 0; f.onGround = false; f.x = U.clamp(d.x + D * T[0], 28, m.arena.width - 28); f.y = min(-1, T[1] + 70); f.vx = D * 60; f.vy = -40; f.passThrough = true; f.facing = D; SL.copyPose(f._tmp2, K.ride); f._tmp2[10] = -a; f.pup.set(f._tmp2, 70); if (u > 0.1) chips(d.x + D * p[0], p[1], 1, 130, pal(f), { s: 0.6 });
          if (d.landed && live(o) && loose(o) && !(C && C.block) && o.state === 'launched') { const b = min(A.WA * 0.8, a + 0.42), q = A.onWave(b); o.x = U.clamp(d.x + D * (q[0] - sin(b) * 56), 28, m.arena.width - 28); o.y = min(-6, q[1] - cos(b) * 56 + 60); o.vx = 0; o.vy = -60; o.onGround = false; } return false;
        }
        if (!d.top) { d.top = true; f.passThrough = false; f.pup.pose[10] = wrap(f.pup.pose[10]); swing(f, 6, -62, 122, 1.2, -2.5, { w: 36, life: 0.36 }); hitAt(f, f.x + D * 22, f.y - 66, 108, 100, { dmg: 14, kb: [50, -640], launch: true, heavy: true, kbDir: D }); f.vy = -520; f.vx = D * 40; Au().play('slash', 1.2); m.cam.shake(6); } f.grav = 0.7; f.pose(K.crest, 30); if (u > 1.22 && chain(f, 0.1)) return false; return u > 2.1;
      },
      cancel(f) { f.passThrough = false; f.grav = 1; },
    },
    {
      id: 'mirror', name: 'Mirror Step', cd: 7, icon: ICON.mirror, ai: { range: [0, 320], w: 0.9 },
      desc: 'Puts his reflection in the ice on the far side of them. Whatever he does, it does too, a moment after. Press again to change places with it. Break it and it bites.',
      start(f) { const d = f.d, C = f.cry; d.swap = !!(C && C.glass); d.T = d.swap ? 0.05 : 0.1; },
      update(f, t, dt, m) {
        const d = f.d, C = f.cry, o = f.opp; hang(f, dt); f.pose(K.palm, 36); if (t >= d.T && !d.did) {
          d.did = true; d.landed = true; if (d.swap && C.glass) { const g = C.glass, x = g.x; f.ghost(0.12); chips(f.x, f.y - 60, 8, 220, pal(f), { h: 40 }); chips(x, f.y - 60, 8, 220, pal(f), { h: 40 }); g.x = f.x; f.x = x; f.inv = max(f.inv, 0.22); f.facing = U.sign(o.x - f.x) || -f.facing; g.sw = 0.9; g.t = min(g.t, g.life - 0.8); f.pup.resetRoot = true; f.pup.hist.length = 0; Au().play('teleport', 0.8); Au().play('tinkle', 0.7); } else if (C) { C.glass = m.addEnt(new Glass(f)); f.cds[MIRROR] = 0.4; Au().play('chime', 0.4); if (abs(o.x - f.x) < 120 && abs(o.y - f.y) < 90) hitAt(f, f.x + f.facing * 58, f.y - 66, 62, 44, { dmg: 7, kb: [40, -30], stun: 0.5, kbDir: f.facing }); }
        }
        if (d.did && chain(f, d.T + 0.03)) return false; return t > (d.swap ? 0.2 : 0.3);
      },
    },
    {
      id: 'click', name: 'Click', cd: 3.6, icon: ICON.click, ai: { range: [0, 999], w: 0 },
      desc: 'He puts the sword away, and everything he\'s left in ice goes: the block, the pillar, the wave, whatever\'s growing on them. Hit him while he does it and he isn\'t there.',
      start(f) { const d = f.d; d.T = readyT(f, 0.2, 0.3); f.vx *= 0.3; Au().play('slide', 0.4); },
      /** struck with the sword half home */
      onHitTaken(f, h, src, m) {
        const d = f.d; if (f.st > d.T + 0.06 || f.st < 0.03 || d.par || h.unblockable) return undefined; if (src !== f.opp || h.kind === 'proj' || src.def.boss || abs(src.x - f.x) > 260) { d.par = 0; chips(f.x + f.facing * 26, f.y - 66, 7, 260, pal(f)); Au().play('clang', 0.8); return 'block'; }
        d.par = 0.001; f.inv = max(f.inv, 0.5); m.clearHitboxes(src); return 'block';
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, C = f.cry, B = pal(f); hang(f, dt);
        if (d.par) { // he isn't there
          d.par += dt; if (!d.beh) { d.beh = true; const x0 = f.x, S = SL.snapJ(f.pup.J), s = U.sign(o.x - f.x) || f.facing; m.addEnt(new Bit(f, { life: 0.4, layer: 'back', draw(ctx, tt, k) { SL.drawSil(ctx, S, B.line, 12, 1 - k, false); SL.drawSil(ctx, S, B.light, 8, 1 - k, false); } })); chips(x0, f.y - 60, 16, 340, B, { h: 45 }); f.x = U.clamp(o.x + s * 105, 34, m.arena.width - 34); f.facing = s; f.pup.bladeA = 1; line(f, x0, f.y - 74, f.x + s * 60, f.y - 66, { w: 15, life: 0.4 }); f.pup.snap(K.drawn); Au().play('teleport', 0.8); Au().play('slash', 1.3); m.hitstop = max(m.hitstop, 0.09); say(o.x, o.y - 190, 'NOT THERE', undefined, 28); freezeFloor(f, x0, f.x, 4); }
          f.pose(K.drawn, 40); if (d.par > 0.05 && !d.hit) { d.hit = true; o.takeHit({ dmg: 24, kb: [30, -20], stun: 0.95, unblockable: true, clash: false, element: 'ice', x: o.x - f.facing, kbDir: f.facing, arms: 2 }, f, o.x, o.y - 66); d.landed = true; f.facing = U.sign(o.x - f.x) || f.facing; } if (d.hit && chain(f, 0.05)) return false; return d.par > 0.4;
        }
        f.pose(t < d.T * 0.55 ? K.away0 : K.away1, 34); f.pup.bladeA = U.clamp(1 - t / d.T, 0, 1); if (t >= d.T && !d.did) {
          d.did = true; f.pup.bladeA = 0; Au().play('click', 1.2); Au().play('block', 0.6); let n = 0; const p = R(f, -6, -62); m.addEnt(new Bit(f, { life: 0.24, draw(ctx, tt, k) { ctx.globalAlpha = 1 - k; flake(ctx, p[0], p[1], 14 + 22 * E.out(k), 6, B, k * 0.5); } }));
          if (C) { const D = U.sign(o.x - f.x) || f.facing; if (C.block) { C.block.shatter(1.35); n++; } else if (C.n > 0 && o.hp > 0 && abs(o.x - f.x) < 620) { const k = C.n, big = k >= 4; if (o.takeHit({ dmg: 6 * k + (big ? 6 : 0), kb: big ? [70, -760] : [90, -60], launch: big, stun: 0.5, clash: false, heavy: big, element: 'ice', x: f.x, tag: 'ice' }, f, o.x, o.y - 60)) { chips(o.x, o.y - 60, 6 + k * 3, 420, B, { h: 40 }); Au().play('shatter', 0.5 + k * 0.09); C.clear(); n++; } } for (const q of things(f, Pillar)) { q.burst(m, U.sign(o.x - q.x) || D); n++; } for (const w of things(f, Wave)) { if (abs(o.x - (w.x + w.D * 80)) < 130 && o.y > -240) o.takeHit({ dmg: 14, kb: [60, -760], launch: true, clash: false, element: 'ice', x: w.x, tag: 'ice' }, f, o.x, o.y - 60); w.end(); n++; } }
          d.landed = n > 0; if (n) m.cam.shake(5);
        }
        if (d.did && chain(f, d.T + 0.04)) return false; return t > d.T + (d.landed ? 0.16 : 0.2);
      },
      cancel(f) { f.pup.bladeA = max(f.pup.bladeA, 0.02); },
    },
  ];

  // =====================================================================
  // ABSOLUTE ZERO
  // =====================================================================
  const BERG = [[-168, 0], [-196, -96], [-160, -214], [-176, -300], [-112, -420], [-52, -468], [-10, -548], [44, -470], [92, -440], [150, -330], [142, -226], [190, -120], [172, 0]];
  const SUN = [330, -330];
  /** nothing moves out here */
  class Zero {
    constructor(c) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.c = c; this.hills = []; for (let i = 0; i < 15; i++) this.hills.push([(i - 7) * 210 + 60 * sin(i * 5.1), 90 + 130 * A.hash(i + 3), 150 + 90 * A.hash(i * 3)]); this.flk = []; for (let i = 0; i < 70; i++) this.flk.push([(A.hash(i) - 0.5) * 1900, -640 * A.hash(i + 50) - 10, 1.4 + 2.6 * A.hash(i + 90), 0.4 + A.hash(i + 7)]); }
    update(dt, m) { if ((m || this.c.f.m).cine !== this.c) this.dead = true; }
    draw(ctx, m) {
      m = m || this.c.f.m; const c = this.c, d = c.d, B = pal(c.f), cx = d.cx, hz = -74; if (d.a <= 0.01) return; ctx.save(); ctx.globalAlpha = d.a; if (d.r < 4) { ctx.restore(); return; } if (d.r < 1900) { ctx.beginPath(); const n = 40; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, r = d.r * (1 + (i % 2 ? 0.05 : -0.02)); ctx.lineTo(d.fx + cos(a) * r, -60 + sin(a) * r); } ctx.save(); ctx.strokeStyle = B.white; ctx.lineWidth = 26; ctx.stroke(); ctx.strokeStyle = B.line; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); ctx.clip(); }
      let g = ctx.createLinearGradient(0, -900, 0, hz); g.addColorStop(0, B.sky[0]); g.addColorStop(0.55, B.sky[1]); g.addColorStop(1, B.sky[2]); ctx.fillStyle = g; ctx.fillRect(cx - 1500, -1500, 3000, 1500 + hz + 1);
      // a low sun with a ring round it, and two more that aren't there
      const sx = cx + SUN[0] * -d.dir, sy = SUN[1]; ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(sx, sy, 74, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx, sy, 40, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(sx, sy, 190, 0, TAU); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, 204, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx + s * 190, sy, 11, 26, 0, 0, TAU); ctx.fill(); } ctx.fillRect(sx - 300, sy - 1.5, 600, 3);
      for (const [q, col, k] of [[0, B.far[0], 1], [1, B.far[1], 0.62]]) { ctx.fillStyle = col; for (let i = 0; i < 15; i++) { const [x, h, w] = this.hills[(i + q * 5) % 15], X = cx + (i - 7) * 210 + (x % 60) + q * 90; ctx.beginPath(); ctx.moveTo(X - w, hz + 1); ctx.lineTo(X - w * 0.3, hz - h * k * 0.74); ctx.lineTo(X, hz - h * k); ctx.lineTo(X + w * 0.42, hz - h * k * 0.55); ctx.lineTo(X + w, hz + 1); ctx.closePath(); ctx.fill(); if (q) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.moveTo(X - w * 0.3, hz - h * k * 0.74); ctx.lineTo(X, hz - h * k); ctx.lineTo(X + w * 0.06, hz - h * k * 0.62); ctx.lineTo(X - w * 0.1, hz - h * k * 0.5); ctx.closePath(); ctx.fill(); ctx.fillStyle = col; } } }
      // the lake
      g = ctx.createLinearGradient(0, hz, 0, 300); g.addColorStop(0, B.floor[0]); g.addColorStop(1, B.floor[1]); ctx.fillStyle = g; ctx.fillRect(cx - 1500, hz, 3000, 1200); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.moveTo(sx - 24, hz); ctx.lineTo(sx + 24, hz); ctx.lineTo(sx + 90, 500); ctx.lineTo(sx - 90, 500); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 11; i++) { let x = cx + (i - 5) * 190 + 50 * sin(i * 7), y = hz + 8; ctx.moveTo(x, y); for (let j = 1; j < 6; j++) { y = hz + 8 + j * j * 13; x += (x - cx) * 0.13 + 34 * sin(i * 3.3 + j * 2.1); ctx.lineTo(x, y); } } ctx.stroke();
      // what's standing on it
      for (const w of [c.f, c.o]) { if (w.kv && w.kv.hide) continue; ctx.save(); ctx.globalAlpha = d.a * 0.22; ctx.translate(0, 5); ctx.scale(1, -0.85); w.pup.draw(ctx); ctx.restore(); } if (d.berg > 0 && !d.gone) { ctx.save(); ctx.globalAlpha = d.a * 0.28; ctx.translate(cx, 4); ctx.scale(1, -0.55 * d.berg); A.path(ctx, BERG); ctx.fillStyle = B.mid; ctx.fill(); ctx.restore(); }
      ctx.globalAlpha = d.a; ctx.fillStyle = '#ffffff'; for (const [x, y, r, v] of this.flk) { ctx.beginPath(); ctx.arc(cx + x, y + (d.r > 1200 ? 0 : 0) - v * 0, r, 0, TAU); ctx.fill(); }
      if (d.berg > 0 && !d.gone) { ctx.save(); ctx.translate(cx, 4); ctx.scale(1, d.berg); ctx.globalAlpha = d.a; A.blockBack(ctx, BERG, B); ctx.restore(); }
      for (const s of d.stills) { SL.drawSil(ctx, s, B.line, 10, 0.5 * d.a, true); SL.drawSil(ctx, s, B.pale, 6, 0.85 * d.a, true); } ctx.restore();
    }
  }
  /** a mountain, with somebody in it */
  class Berg {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.c = c; this.t = 0; }
    update(dt, m) { this.t += dt; if ((m || this.c.f.m).cine !== this.c) this.dead = true; }
    draw(ctx) {
      const c = this.c, d = c.d, B = pal(c.f); if (!(d.berg > 0) || d.gone) return; ctx.save(); ctx.globalAlpha = d.a; ctx.translate(d.cx, 4); ctx.scale(1, d.berg);
      if (!d.split) { A.blockFront(ctx, BERG, B, d.cuts, { a: 0.42, hot: d.hot, thin: true }); for (const [x, w, h, l] of [[-196, 60, 92, -22], [-140, 54, 130, -10], [150, 60, 118, 14], [204, 50, 74, 24]]) spike(ctx, x, 0, w, h, l, B, 3); }
      else { const e = d.split; for (let i = 0; i < d.bits.length; i++) { const q = d.bits[i], m0 = q.m, D = [m0[0] * 0.09 + 6 * sin(i * 2.7), (m0[1] + 240) * 0.05 + 9 * cos(i * 4.1)]; ctx.save(); ctx.translate(D[0] * e, D[1] * e); gem(ctx, q.p, B, { q: 0.5, line: 3, seed: i, a: 0.86 }); ctx.restore(); } }
      ctx.restore();
    }
    top(ctx) { const d = this.c.d, B = pal(this.c.f), k = d.fern || 0; if (k < 0.02) return; ctx.save(); ctx.globalAlpha = 0.62 * d.a; for (const [x, y, r, a] of [[-10, -10, 250, 0.2], [1290, 0, 230, 0.5], [0, 730, 220, 0.1], [1285, 728, 260, 0.35]]) flake(ctx, x, y, r * E.out(k), 6, { line: 'rgba(120,170,210,0.35)', white: '#ffffff' }, a); void B; ctx.restore(); }
  }
  /** the cuts: where he ends up after each one (from the middle of it), and how hard he's going */
  const NINE = [[250, 0], [-235, -120], [215, -250], [-205, -20], [170, -400], [-245, -300], [230, -130], [-60, -590], [265, 0]];
  const NT = (() => { let t = 0; return NINE.map((_, i) => { const a = t; t += max(0.1, 0.27 - i * 0.027); return a; }); })();
  const ultimate = {
    name: 'Absolute Zero', kanji: '絶対零度', icon: ICON.zero,
    desc: 'The cold goes out from him until there\'s nothing left that moves. Nine cuts through a mountain of ice, and nothing happens. He walks away. Click. Once per match, at 50% HP or lower.',
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width, dir = U.sign(o.x - f.x) || f.facing, C = f.cry; if (C) { if (C.block) C.block.release(); if (C.glass) C.glass.smash(m); C.clear(); C.lock = true; } for (const q of things(f, Pillar)) q.burst(m, 0); for (const q of things(f, Wave)) q.end();
      o.setState('ultVictim', true); o.vx = o.vy = 0; c.d = { dir, cx: U.clamp(o.x, 460, W - 460), fx: f.x, a: 1, r: 0, berg: 0, cuts: [], stills: [], n: 0, fern: 0, crust: 0 }; m.addEnt(new Zero(c)); m.addEnt(new Berg(c)); Au().play('freeze'); Au().play('hiss', 0.6);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.dir, was = d.pt || 0, at = (x) => was < x && t >= x, B = pal(f); d.pt = t; f.vx = f.vy = o.vx = o.vy = 0; const T1 = 1.0, T2 = 1.85, TE = T2 + NT[8] + 0.42;
      if (t < T1) { // out it goes
        f.y = U.damp(f.y, 0, 14, dt); f.onGround = f.y > -2; o.y = U.damp(o.y, 0, 14, dt); o.x = U.damp(o.x, d.cx, 8, dt); f.pose(t < 0.22 ? K.raise : K.plant, 26); if (at(0.24)) { Au().play('ice', 1.3); Au().play('boom', 0.5); m.cam.shake(9); } d.r = t < 0.24 ? 0 : 2000 * E.in(min(1, (t - 0.24) / 0.62)); d.fern = U.clamp((t - 0.5) / 0.5, 0, 1); const hit = d.r > abs(o.x - f.x); if (!hit) o.pup.set(PO.hurt, 8); else if (!d.stiff) { d.stiff = true; o.pup.set(PO.run || PO.hurt2 || PO.hurt, 6); Au().play('freeze', 1); chips(o.x, -60, 14, 260, B, { h: 40 }); } m.focus = { x: (f.x + o.x) / 2, y: -150, z: 1.02, k: 4 }; return false;
      }
      if (t < T2) { // up it comes
        d.r = 2000; if (at(T1) || !d.up) { d.up = true; Au().play('quake', 1); Au().play('rumble', 0.8); o.pup.k = 0; d.oy = o.y; } const u = (t - T1) / 0.5; d.berg = u < 1 ? E.outBack(max(0.01, u)) : 1; o.y = -150 * E.out(min(1, u)); o.x = d.cx; if (u < 1) { m.cam.shake(4); if (Math.random() < dt * 60) chips(d.cx + U.rand(-190, 190), -6, 2, 420, B, { a: -PI / 2, up: 0 }); } f.x = U.damp(f.x, U.clamp(d.cx - D * 262, 40, m.arena.width - 40), 9, dt); f.facing = D; f.pose(u < 0.7 ? K.skate : K.hilt, 14); f.pup.bladeA = u < 0.7 ? 1 : U.damp(f.pup.bladeA, 0, 16, dt); if (at(T1 + 0.5)) Au().play('click', 0.8); m.focus = { x: d.cx - D * 60, y: -190, z: 0.84, k: 4 }; return false;
      }
      if (t < TE) { // nine
        const i = d.n; if (i < 9 && t >= T2 + NT[i]) { const p = NINE[i], x1 = U.clamp(d.cx - D * -p[0], 30, m.arena.width - 30), y1 = p[1], x0 = f.x, y0 = f.y; if (i) d.stills.push(SL.snapJ(f.pup.J)); f.pup.bladeA = 1; f.x = x1; f.y = y1; f.onGround = y1 > -2; f.facing = U.sign(x1 - x0) || D; f.pup.resetRoot = true; f.pup.snap([K.drawn, K.air2, K.air1, K.cut1, K.crest, K.air1, K.turnB, K.air2, K.drawn][i]); f.pup.hist.length = 0; const ax = x0 - d.cx, ay = y0 - 74, bx = x1 - d.cx, by = y1 - 74; d.cuts.push({ x: (ax + bx) / 2, y: (ay + by) / 2 + (i === 0 ? -40 : i === 8 ? 10 : 0), a: atan2(by - ay, bx - ax) + (i === 0 ? -0.16 : 0), t: 0 }); line(f, x0, y0 - 74, x1 + (x1 - x0) * 0.2, y1 - 74 + (y1 - y0) * 0.2, { w: 14, life: 0.24 }); chips(d.cx + (ax + bx) / 2, (ay + by) / 2, 6, 420, B); d.n++; Au().play('slash', 1.1); Au().play('slice', 0.5); m.ultHit(c, 14, { stop: 0.02, shake: 5, sfx: 'shard', power: 0.4 }); } for (const q of d.cuts) q.t += dt; f.pup.k = 30; m.focus = { x: d.cx, y: -235, z: 0.8, k: 6 }; o.pup.k = 0; return false;
      }
      // and he walks away
      const W1 = TE + 0.75, W2 = W1 + 0.75, TC = W2 + 0.3, TB = TC + 0.55; for (const q of d.cuts) q.t += dt; if (t < TC) {
        if (!d.walk) { d.walk = true; d.wx = f.x; f.facing = f.x > d.cx ? 1 : -1; c.d.noHUD = true; Au().play('hiss', 0.25); } const u = min(1, (t - TE) / 0.75), D2 = f.facing; f.y = 0; f.onGround = true; f.x = U.clamp(d.wx + D2 * 150 * u, 26, m.arena.width - 26); d.st = d.stills.length; f.pup.bladeA = t < W1 ? 1 : U.clamp(1 - (t - W1) / 0.72, 0, 1); f.pose(t < W1 ? (Math.floor((t - TE) / 0.25) % 2 ? K.walk1 : K.walk2) : t < W1 + 0.2 ? K.away0 : K.away1, t < W1 ? 9 : 8); if (at(W1)) Au().play('slide', 0.5); m.focus = { x: f.x - D2 * 26, y: -150, z: 1.75, k: 3 };
        if (at(W2)) { Au().play('click', 1.4); Au().play('block', 0.7); d.hot = true; const p = R(f, -6, -62); m.addEnt(new Bit(f, { life: 0.3, draw(ctx, tt, k) { ctx.globalAlpha = 1 - k; flake(ctx, p[0], p[1], 9 + 17 * E.out(k), 6, B, k * 0.5); } })); } return false;
      }
      f.pose(K.still, 8); f.pup.bladeA = 0; if (t < TB) { if (!d.bits) { d.bits = pieces(BERG, d.cuts, 500).map((p) => ({ p, m: A.mid(p) })); d.stills.length = 0; Au().play('creak', 1); Au().play('shard', 1); m.cam.shake(6); } d.split = 1 + 3.2 * E.in((t - TC) / 0.55); m.focus = { x: (d.cx * 2 + f.x) / 3, y: -215, z: 0.84, k: 7 }; return false; }
      if (!d.fin) { d.fin = t; d.gone = true; A.fallApart(f, BERG, d.cuts, d.cx, 4, 0, { v: 520, up: 160, least: 500, life: 1.5 }); chips(d.cx, -200, 46, 900, B, { h: 180, w: 120, life: 1.5 }); mist(d.cx, -30, 26, 220, B); Au().play('shatter', 1.6); Au().play('boom', 0.8); Au().play('ice', 1.2); FX.decal(d.cx, 0, 220, 'crack', 5); o.onGround = false; m.ultFinish(c, 66, (U.sign(d.cx - f.x) || D) * 420, -560); c.d.noHUD = false; }
      d.a = max(0, 1 - max(0, t - d.fin - 0.35) / 0.5); d.fern = U.damp(d.fern, 0, 3, dt); m.focus = { x: (f.x + o.x) / 2, y: -160, z: 0.92, k: 4 }; return t > d.fin + 0.95;
    },
  };

  // =====================================================================
  // THE CPU
  // =====================================================================
  function think(ai, f, o, c) {
    const C = f.cry, r = Math.random(), dist = c.dist, dy = abs(c.dy || 0), go = (i) => { ai.press('ab', i); return true; }; if (!C) return false;
    if (C.block) { const b = C.block; if (ai.ok(CLICK) && (b.cuts.length >= b.max - 1 || b.T < 0.45) && r < 0.6) return go(CLICK); if (ai.ok(DRAW) && dist > 90 && dist < 380 && b.y > -140 && r < 0.4) return go(DRAW); return false; }
    // half the sword away, waiting for it
    if (c.threat && dist < 150 && ai.ok(CLICK) && r < 0.16) return go(CLICK); if (C.n >= 4 && dist > 240 && dist < 600 && ai.ok(CLICK) && !c.threat && r < 0.05) return go(CLICK);
    for (const p of things(f, Pillar)) { const a = p.x - f.x, b = o.x - f.x; if (U.sign(a) === U.sign(b) && abs(a) < 95 && abs(b) > abs(a) && p.up >= 1 && r < 0.4) { f.facing = U.sign(a) || f.facing; ai.press('attack'); ai.mx = 0; return true; } }
    if (dist > 110 && dist < 330 && dy < 90 && ai.ok(DRAW) && !c.threat && r < 0.13) return go(DRAW); if (dist < 170 && dy < 170 && f.onGround && ai.ok(WAVE) && r < 0.11) return go(WAVE); if (dist > 160 && dist < 480 && f.onGround && o.onGround && ai.ok(LINE) && r < 0.13) return go(LINE); if (dist < 260 && ai.ok(MIRROR) && !C.glass && !c.threat && r < 0.05) return go(MIRROR); return false;
  }

  // =====================================================================
  // HIM
  // =====================================================================
  const introKeys = [[0, K.still], [0.55, K.still], [0.75, K.hilt], [0.98, K.hilt], [1.04, K.drawn, E.out], [1.45, K.drawn], [1.8, K.idle]];
  const CRYONYX = {
    id: 'cryonyx', name: 'CRYONYX', title: 'The Frozen Edge', kanji: '氷', element: 'ice', elementRGB: '45,142,230', ghostColor: 'rgb(45,142,230)', trailRGB: '45,142,230',
    bio: 'A silent swordsman from the Frozen North who speaks only through his blade. He entered the tournament for one reason: the Heart of Legends. Every cut grows ice on you, and six of them shut you up in a block of it. Then he gets to work on the block.',
    style: { color: '#2d8ee6', colorBack: '#2272bf', glowRGB: '45,142,230', width: 6.2 }, colors: { main: '#2d8ee6', light: '#cfe6fb', dark: '#174f87' },
    stats: { hp: 1060, speed: 490, jump: 1080 }, blade: { len: 58, ang: 1.35 }, dash: { speed: 1420, dur: 0.19, cd: 0.5, air: 1 }, ai: { range: [70, 140], abilityRate: 1.0, retreat: 0.16, dashRate: 1.0, aa: 1, think }, bounce: 4, weapon: 'katana',
    poses: { lock: P(0.3, -0.1, 1.95, 0.75, 1.3, 1.1, 0.85, -0.75, -0.6, -0.2), idle: K.idle, block: K.block, cutin: K.cutin, charge: K.ultRaise, portrait: K.portrait, victory: K.still, dash: K.skate, runArms: [-0.6, 0.6, 0.3, 1.6] },
    combo, air, abilities, ultimate, K, decor: A.DECOR,
    onDealHit(f, o, h) {
      if (f.combo >= 20 && f.state !== 'ult' && loose(o)) { h.kb = [520, -260]; h.launch = true; } // a long one always ends: they're sent off
      const C = f.cry; if (h.tag === 'ice') return; if (f.d && (f.state === 'attack' || f.state === 'ability')) f.d.landed = true; if (!C || C.block || !h.dmg) return; if (h.basic && C.glass) C.glass.echo(h);
      if (C.lock && live(o)) return; if (C.n >= ARMS) C.seal = { o, kx: (h.kb ? h.kb[0] : 0) * (typeof h.kbDir === 'number' ? h.kbDir : f.facing), launch: !!h.launch }; else C.grow(h.arms);
    },
    ambient(f, dt) {
      const X = f.pup.fx, p = f.pup, st = f.state; if (st !== 'intro' && st !== 'ult' && st !== 'victory' && !(st === 'ability' && (f.abI === CLICK || f.abI === DRAW)) && p.bladeA < 1) p.bladeA = min(1, p.bladeA + dt * 7); if (!f.m || !f.maxHp) return; const m = f.m, o = f.opp, B = pal(f);
      if (!f.cry || f.cry.dead || f.cry.m !== m || m.ents.indexOf(f.cry) < 0) { f.cry = null; if (m.phase === 'fight' && o) { f.cry = m.addEnt(new Rime(f)); if (f.cry) { f.cry.m = m; m.addEnt(new Floor(f.cry)); } } } const C = f.cry; if (st !== 'attack') f._crA = 0; if (o) crown(f, o); X.rime = U.damp(X.rime || 0, C ? C.n / ARMS : 0, 8, dt); f.dmgMult = f === m.player ? 1.2 : SL.vsHuman(f) ? 1 : 1.2; if (!C) return;
      if (C.glass && C.glass.sw <= 0) f.cds[MIRROR] = min(f.cds[MIRROR], 0); else if (C.glass) f.cds[MIRROR] = min(f.cds[MIRROR], C.glass.sw);
      // he can skate, and they can't
      const on = f.onGround && !f.plat && C.on(f.x); f.spdMult = on ? 1.22 : 1; if (on && abs(f.vx) > 200 && Math.random() < dt * 30) chips(f.x - U.sign(f.vx) * 14, f.y - 2, 1, 110, B, { s: 0.5 });
      if (o && o.isFree && o.onGround && !o.plat && !o.def.boss && C.on(o.x) && o.isFree()) { const s = o._slip === undefined ? o.vx : o._slip; o._slip = U.damp(s, o.vx, SL.vsHuman(f) ? 6 : 4, dt); o.vx = o._slip; if (Math.random() < dt * 8) mist(o.x, -3, 1, 14, B); } else if (o) o._slip = undefined;
      if (Math.random() < dt * 5 && p.bladeA > 0.5) FX.add({ type: 'frost', x: U.lerp(p.J.hF.x, p.J.tip.x, Math.random()), y: U.lerp(p.J.hF.y, p.J.tip.y, Math.random()), vy: U.rand(4, 24), life: 0.5, size: 5, size1: 1 });
    },
    dashFx(f) { chips(f.x, f.y - 6, 5, 200, pal(f), { s: 0.7 }); f._crX = f.x; Au().play('slide', 0.35); },
    dashTrail(f) { if (f.onGround && !f.plat && f.cry && f.st > 0.1 && f._crX !== undefined) { freezeFloor(f, f._crX, f.x, 2.2); f._crX = undefined; } if (Math.random() < 0.6) chips(f.x - f.d.dir * 16, f.y - 3, 1, 150, pal(f), { s: 0.6 }); },
    jumpFx(f) { chips(f.x, f.y - 4, 6, 180, pal(f), { s: 0.8 }); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp); f.pup.bladeA = t < 1.0 ? 0 : 1; if (!f.m) return; const B = pal(f); if (t < 0.9 && Math.random() < 0.2) A.snow(f.x, f.y - 160, 120, 60, B); if (f.at(0.72)) { Au().play('click', 0.8); mist(f.x, f.y - 6, 6, 40, B); } if (f.at(1.0)) { swing(f, 14, -66, 116, 0.9, -1.35, { w: 30, life: 0.5 }); Au().play('slash'); Au().play('ice', 0.7); f.m.addEnt(new Floor({ f, get dead() { return f.m.phase !== 'intro'; }, sheets: [{ x0: f.x - 120, x1: f.x + 150, t: 0, life: 2.5 }] })); }
    },
    victory(f, tmp, t, dt) {
      SL.copyPose(tmp, t < 0.35 ? K.away0 : K.still); tmp[1] += sin(t * 1.5) * 0.04; f.pup.bladeA = U.clamp(1 - (t - 0.15) / 0.7, 0, 1); if (!f.m) return; const B = pal(f), x = f.x - f.facing * 96;
      if (f.at(0.02)) { const cut = [{ x: 0, y: -92, a: -0.42 }, { x: 0, y: -60, a: 0.35 }, { x: 0, y: -124, a: 0.2 }], sh = [[-30, 0], [-26, -120], [-4, -178], [22, -124], [32, 0]], b = pieces(sh, cut); let gone = false; f.m.addEnt(new Bit(f, { life: 99, layer: 'back', step() { if (f.state !== 'victory') { this.dead = true; return; } if (this.t > 1.35 && !gone) { gone = true; Au().play('shatter', 0.9); A.fallApart(f, sh, cut, x, 3, 0, { v: 170, up: 60, life: 1.6 }); mist(x, -10, 6, 40, B); } }, draw(ctx, tt) { if (gone) return; const e = U.clamp((tt - 0.95) / 0.4, 0, 1), k = E.outBack(min(1, tt / 0.14)); ctx.save(); ctx.translate(x, 3); ctx.scale(1, k); if (tt < 0.95) spike(ctx, 0, 0, 62, 178, -4, B, 2.8); else b.forEach((p, i) => { ctx.save(); ctx.translate((i % 2 ? 5 : -5) * e, 0); gem(ctx, p, B, { q: 0.45, line: 2.6, seed: i }); ctx.restore(); }); ctx.restore(); } })); Au().play('ice', 0.8); }
      if (f.at(0.88)) { Au().play('click', 1.2); Au().play('block', 0.5); } if (Math.random() < (dt || 0.016) * 14) A.snow(f.x, f.y - 210, 150, 60, B);
    },
  };

  /** for his finishers: they're in a block, for as long as it takes. cuts: how it'll come apart */
  function encase(f, o, m) {
    const s = U.clamp(o.pup.scale || 1, 0.8, 1.35), pts = A.blockPts(s); let gone = false; o.kv.hide = true; chips(o.x, o.y - 70, 18, 420, pal(f)); mist(o.x, o.y - 10, 8, 50, pal(f));
    return m.addEnt(new Bit(f, { life: 1e9, cuts: [], hot: false, step(dt) { for (const c of this.cuts) c.t += dt; }, cut(a, y) { this.cuts.push({ x: 0, y: y * s, a, t: 0 }); }, draw(ctx) { if (gone) return; const B = pal(f); ctx.save(); ctx.translate(o.x, o.y); A.blockBack(ctx, pts, B); ctx.restore(); ctx.globalAlpha = 1; o.pup.draw(ctx); ctx.save(); ctx.translate(o.x, o.y); A.blockFront(ctx, pts, B, this.cuts, { a: 0.42, hot: this.hot }); ctx.restore(); }, apart(v) { gone = true; this.life = 0; A.fallApart(f, pts, this.cuts, o.x, o.y, 0, { v, life: 2 }); chips(o.x, o.y - 70, 30, v * 1.3, pal(f)); mist(o.x, o.y - 40, 10, 70, pal(f)); } }));
  }

  SL.Roster = SL.Roster || [];
  SL.Roster.push(CRYONYX);
  SL.IceKit = { drawCrystal };
  SL.CryonyxKit = Object.assign({ Block, Pillar, Wave, Glass, Rime, things, freezeFloor, encase }, A);
})();
