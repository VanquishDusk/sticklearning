/* =====================================================================
   NULL — The Ninth Seed (glitch)
   Every bracket has eight slots. NULL is what lives in the ninth: a fighter
   the tournament started to write and never finished. He skips frames, falls
   through the floor and comes back in at the top, copies and pastes himself,
   and he is afraid of one thing: being forgotten when the game closes.
   THE CLIPBOARD: every DIFFERENT move of his that lands is copied, up to
   four of them (they're in the tray by his feet). CTRL+V pastes a copy of him
   that does all of them again, in the order he did them, while he gets on with
   something else. With all four, there are two of it.
   And anything that lands can be cut short by anything else.
   How he looks: null-art.js. How he ends it: null-kills.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, PO = SL.POSES, INK = SL.INK, A = SL.NullArt, E = U.ease, { min, max, abs, sin, cos, PI } = Math, TAU = PI * 2;
  const Au = () => SL.Audio, rnd = SL.Doodle.rnd;
  const { K, pal, c3, CYAN, MAG, CYAN_HEX, MAG_HEX, pixels, tears, cloneJ, shiftJ, fringe, hexRGB, Bit, smear, burst, still, drawWindow, marquee, progress, dialog, cursor, hole, label, MONO, ICONS } = A;
  const quiet = () => SL.Settings.get('hideCallouts');
  /** can he move them about? (not a boss, and not somebody who can't be staggered) */
  const loose = (o) => !o.def.boss && !o.noStag;
  const HURT = { hurt: 1, launched: 1, frozen: 1 };
  const soft = (f) => (f.m && f === f.m.player ? 1 : SL.vsHuman(f) ? 0.7 : 0.85);
  const [SKIP, CLIP, DRAG, PASTE, UNDO] = [0, 1, 2, 3, 4], FULL = 4, KEEP = 32; // (the last 1.6 seconds of himself, one every 0.05s)

  // ---------------- element ----------------
  SL.Elements.glitch = {
    rgb: CYAN, card: 'mote', sfx: 'hit',
    hit(x, y, p) { pixels(x, y, Math.round(4 + 5 * p), 320); tears(x, y, 2 + Math.round(p * 2), 30); },
    jump(x, y) { pixels(x, y, 6, 200); },
    mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx, vy, life: 0.4, size: 5, color: Math.random() < 0.5 ? CYAN : MAG, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.glitch = function (x, y, vx, vy) {
    if (Math.random() < 0.45) FX.add({ type: 'pixel', x, y, vx: vx * 0.15 + U.rand(-40, 40), vy: vy * 0.15 + U.rand(-60, 20), drag: 3, life: U.rand(0.2, 0.35), size: U.rand(3, 6), color: Math.random() < 0.5 ? CYAN : MAG, add: false });
  };

  // =====================================================================
  // SMALL TOOLS
  // =====================================================================
  const R = (f, x, y) => [f.x + x * f.facing, f.y + y];
  /** down, and back up again high enough to carry on with */
  function bounce(o) { if (!loose(o)) return; o.bounced = false; o._nkB = true; }
  function bounceUp(o) { if (o && o._nkB) { if (o.state !== 'launched') { if (o.state !== 'ko') o._nkB = false; } else if (o.bounced && o.vy < 0) { o._nkB = false; o.vy = -880; o.vx *= 0.7; pixels(o.x, -6, 8, 260); FX.decal(o.x, 0, 80, 'crack', 2.2); } } }
  const slam = (f, tg, vx) => { if (!loose(tg)) return; tg.vy = 1650; tg.vx = vx; bounce(tg); };
  /** a hit that's somewhere, rather than on the end of his arm */
  const hitAt = (f, x, y, hw, hh, o) => f.hitbox(Object.assign({ attach: null, flip: false, x, y, hw, hh, life: 0.07, clash: false }, o, { dmg: Math.max(1, Math.round(o.dmg * soft(f))) }));

  /** the box that fits round somebody, however they're lying */
  function boxOf(o) { const J = o.pup.J; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const n of SL.JN) if (n !== 'tip') { const p = J[n]; x0 = min(x0, p.x); x1 = max(x1, p.x); y0 = min(y0, p.y); y1 = max(y1, p.y); } return [x0 - 16, y0 - 18, x1 + 16, y1 + 9]; }
  /** what he's holding when he slaps somebody with a window */
  function pane(f, x, y, rot, w, h, o) {
    const B = pal(f), q = Object.assign({ life: 0.26, sc: 1 }, o), msg = U.pick(['not responding', 'unknown error', 'please wait...', 'access denied', 'out of memory']); f.m.addEnt(new Bit(f, { life: q.life, draw(ctx, t, k) { const z = U.clamp((k - 0.55) / 0.45, 0, 1); if (z > 0) { ctx.beginPath(); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) if (abs(rnd(i * 5 + j, 3)) > z) ctx.rect(x - w * 0.7 + i * w * 0.156, y - w * 0.6 + j * w * 0.24, w * 0.16, w * 0.245); ctx.clip(); } const s = q.sc * E.outBack(min(1, t / 0.05)); for (const [d, c] of [[-6, B.mg], [6, B.cy]]) { ctx.save(); ctx.translate(x + d, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = c3(c); ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore(); } drawWindow(ctx, x, y, w, h, rot, s, 1, 'ERROR', msg, B); } }));
  }

  // =====================================================================
  // THE CLIPBOARD
  // =====================================================================
  /** the tray: a picture of him doing each thing he's copied, on the floor by his feet */
  class Tray {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.L = []; this.t = 0; this.a = 0; this.x = f.x; this.dit = 0; this.pop = 0; this.go = null; }
    add(tag, J) { const L = this.L, was = L.find((q) => q.tag === tag); if (was) { was.dit = 0.25; return; } if (L.length >= FULL) { this.pop = max(this.pop, 0.3); return; } const h = J.hip, T = {}; for (const k in J) T[k] = J[k] && typeof J[k] === 'object' && k !== 'fw' && k !== 'up' ? { x: J[k].x - h.x, y: J[k].y - h.y } : J[k]; L.push({ tag, J: T, t: 0, dit: 0 }); this.pop = 1; Au().play('tick', 0.8, 0.9 + L.length * 0.16); }
    take() { const L = this.L; this.L = []; this.go = { L, t: 0 }; return L.map((q) => q.tag); }
    update(dt, m) { m = m || this.f.m; const f = this.f; this.t += dt; this.x = U.damp(this.x, f.x, 14, dt); this.pop = max(0, this.pop - dt * 5); this.a = U.damp(this.a, m.phase === 'fight' && f.hp > 0 ? 1 : 0, 12, dt); for (const q of this.L) { q.t += dt; q.dit = max(0, q.dit - dt); } if (this.go) { this.go.t += dt; if (this.go.t > 0.3) this.go = null; } }
    draw(ctx) {
      const B = pal(this.f), n = FULL, s = 25, g = 3, full = this.L.length >= n, W = n * s + (n - 1) * g, y = 9; if (this.a < 0.03) return; ctx.save(); ctx.globalAlpha = this.a; ctx.translate(Math.round(this.x), y); const k = 1 + 0.1 * this.pop; ctx.scale(k, k);
      ctx.fillStyle = INK; ctx.fillRect(-W / 2 - 6, -4, W + 12, s + 8); ctx.fillStyle = full && sin(this.t * 9) > 0 ? c3(B.mg) : B.bar; ctx.fillRect(-W / 2 - 3.5, -1.5, W + 7, s + 3);
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + i * (s + g), q = this.L[i]; ctx.fillStyle = q ? '#ffffff' : 'rgba(255,255,255,0.12)'; ctx.fillRect(x, 0, s, s); if (!q) continue; const p = q.dit > 0 ? sin(q.dit * 60) * 2 : 0;
        ctx.save(); ctx.beginPath(); ctx.rect(x, 0, s, s); ctx.clip(); ctx.translate(x + s / 2 + p, s * 0.62); const z = 0.2 * (q.t < 0.12 ? 1.5 : 1); ctx.scale(z, z); SL.drawSil(ctx, shiftJ(q.J, 9, 0), c3(B.mg), 11, 0.9); SL.drawSil(ctx, shiftJ(q.J, -9, 0), c3(B.cy), 11, 0.9); SL.drawSil(ctx, q.J, INK, 11, 1); ctx.restore(); ctx.globalAlpha = this.a;
      }
      if (this.go) { ctx.globalAlpha = this.a * (1 - this.go.t / 0.3); ctx.fillStyle = '#ffffff'; ctx.fillRect(-W / 2, 0, W * min(1, this.go.t * 6), s); }
      ctx.restore();
    }
  }

  // ---------------- what a copy of him can do: everything he can ----------------
  /** each one: where it stands (gap from them, dy), what it does, and what that does to them */
  const DO = {
    s1: { gap: 74, keys: [[0, K.jabW], [0.05, K.jab, E.out]], h: { dmg: 5, kb: [110, -40], stun: 0.36 }, fx(f, c) { smear(f, [...R(c, 10, -84), ...R(c, 118, -84)], { w: 20 }); } },
    s2: { gap: 74, keys: [[0, K.kickW], [0.05, K.kick, E.out], [0.1, K.kickW], [0.13, K.kick]], h: { dmg: 6, kb: [120, -40], stun: 0.38 }, fx(f, c) { smear(f, [...R(c, 14, -40), ...R(c, 80, -20), ...R(c, 128, -82)], { w: 22 }); } },
    s3: { gap: 70, keys: [[0, K.slapW], [0.05, K.slap, E.out]], h: { dmg: 7, kb: [130, -50], stun: 0.4 }, fx(f, c) { const p = R(c, 74, -84); pane(f, p[0], p[1], 0.3 * c.facing, 104, 62); } },
    s4: { gap: 60, keys: [[0, K.upW], [0.05, K.up, E.out]], h: { dmg: 9, kb: [30, -860], launch: true, heavy: true }, up: 1, fx(f, c) { smear(f, [...R(c, 20, -6), ...R(c, 108, -60), ...R(c, 52, -214)], { w: 28 }); } },
    a1: { gap: 66, dy: -8, keys: [[0, K.airW], [0.05, K.airA, E.out]], h: { dmg: 5, kb: [60, -300], stun: 0.4 }, fx(f, c) { smear(f, [...R(c, 0, -30), ...R(c, 120, -46)], { w: 22 }); } },
    a2: { gap: 66, dy: 10, keys: [[0, K.airA], [0.05, K.airB, E.out]], h: { dmg: 5, kb: [40, -400], stun: 0.4 }, fx(f, c) { smear(f, [...R(c, 20, 10), ...R(c, 130, -20), ...R(c, 80, -140)], { w: 24 }); } },
    a3: { gap: 40, dy: -50, keys: [[0, K.airCW], [0.05, K.airC, E.out]], h: { dmg: 8, kb: [40, -300], launch: true, heavy: true }, slam: 1, fx(f, c) { const p = R(c, 46, -30); pane(f, p[0], p[1], 1.2 * c.facing, 110, 66); } },
    skip: { gap: 150, thru: 1, keys: [[0, K.lean], [0.05, K.slap, E.out], [0.12, K.skid]], h: { dmg: 9, kb: [60, -260], stun: 0.45 }, fx(f, c) { smear(f, [c.x0, c.y - 62, c.x1, c.y - 62], { w: 26 }); } },
    clip: { gap: 26, keys: [[0, K.upW], [0.04, K.rise, E.out]], h: { dmg: 9, kb: [30, -900], launch: true, heavy: true }, up: 1, fx(f, c) { smear(f, [...R(c, 6, 0), ...R(c, 6, -160)], { w: 20, layer: 'back' }); const B = pal(f), x = c.x; f.m.addEnt(new Bit(f, { layer: 'back', life: 0.3, draw(ctx, t, k) { hole(ctx, x, 0, 44, sin(PI * min(1, k * 1.1)), B, t); } })); } },
    drop: { gap: 8, dy: -90, keys: [[0, K.airCW], [0.04, K.stomp, E.out]], h: { dmg: 9, kb: [20, -300], launch: true, heavy: true }, slam: 1, fx(f, c) { smear(f, [c.x, c.y - 220, c.x, c.y + 40], { w: 22 }); } },
    drag: { gap: 120, keys: [[0, K.grabW], [0.05, K.grab, E.out], [0.12, K.haul, E.out]], h: { dmg: 8, kb: [-170, -620], launch: true }, fx(f, c) { const B = pal(f), o = f.opp, x0 = o.x, y0 = o.y - 90; f.m.addEnt(new Bit(f, { life: 0.26, draw(ctx, t, k) { cursor(ctx, U.lerp(x0, x0 - c.facing * 40, k), U.lerp(y0, y0 - 130, E.out(k)), 1.7, B, true); } })); } },
  };
  let COPIES = 0;
  class Copy {
    constructor(f, o, L, side, every, late) {
      this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.o = o; this.L = L; this.side = side; this.i = -1; this.u = -late; this.t = 0; this.T = every; this.n = ++COPIES % 9 + 1; this.end = 0; this.bad = 0; this.facing = -side; this.x = f.x; this.y = f.y; this.a = 0;
      this.pup = new SL.Puppet(f.def, 1); this.pup.snap(f.pup.pose); this.pup.place(this.x, this.y, this.facing, f.onGround); this.pup.update(0); this.x1 = this.x0 = this.x; pixels(this.x, this.y - 60, 10, 240);
    }
    next() {
      const o = this.o, q = DO[this.L[++this.i]]; if (!q) { this.end = 0.001; return; } this.q = q; this.u = 0; this.did = false; const J0 = cloneJ(this.pup.J); if (this.i > 0) still(this.f, J0, 0.16, { a: 0.6 }); const s = this.side, W = this.f.m.arena.width; this.facing = -s;
      this.x0 = U.clamp(o.x + s * q.gap, 24, W - 24); this.x1 = q.thru ? U.clamp(o.x - s * q.gap, 24, W - 24) : this.x0; this.x = this.x0; const g = o.y > -14 && !(q.dy < 0); this.y = g ? 0 : min(0, o.y + (q.dy || 0) + (q.up ? 26 : 0)); this.gr = g; this.pup.place(this.x, this.y, this.facing, g); this.pup.resetRoot = true; this.pup.snap(q.keys[0][1]); tears(this.x, this.y - 60, 2, 30);
    }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = this.o; this.t += dt; this.u += dt; this.a = min(1, this.t / 0.06); if (this.end || this.bad) { this[this.bad ? 'bad' : 'end'] += dt; if ((this.bad || this.end) > (this.bad ? 0.4 : 0.22)) this.dead = true; this.pup.update(dt); return; }
      // hit him and the copy stops answering
      if (f.isHit() || f.hp <= 0) { this.bad = 0.001; Au().play('thunk', 0.4, 1.4); return; } if (m.phase !== 'fight' || o.hp <= 0) { this.end = 0.001; return; } if (this.u < 0) { this.pup.update(dt); return; } if (this.i < 0 || this.u >= this.T + (this.i === this.L.length - 1 ? 0.08 : 0)) { this.next(); if (this.end) return; }
      const q = this.q, u = this.u; if (q.thru) this.x = U.lerp(this.x0, this.x1, E.out(U.clamp((u - 0.03) / 0.07, 0, 1))); this.pup.set(SL.samplePose(q.keys, u, this.tmp || (this.tmp = new Array(SL.NP))), 60); this.pup.place(this.x, this.y, this.facing, this.gr);
      if (!this.did && u >= 0.055) {
        this.did = true; q.fx(f, this); Au().play('swing', 0.6, 1.2); Au().play('tick', 0.5, 1.5); const last = this.i === this.L.length - 1, hx = q.thru ? (this.x0 + this.x1) / 2 : this.x + this.facing * min(60, q.gap), hy = q.slam ? this.y - 10 : this.y - 66, side = this.facing, air = !o.onGround, h = Object.assign({}, q.h);
        if (air && !q.h.launch) h.kb = [h.kb[0] * 0.5, -430];
        hitAt(f, hx, hy, q.thru ? q.gap + 30 : 76, q.up ? 110 : 84, Object.assign(h, { kbDir: side, tag: 'echo', x: hx, y: hy, onHit: (tg, res) => { if (res !== 'hit') return; if (last) { m.cam.shake(6); Au().play('heavy', 0.5); } if (q.slam) slam(f, tg, side * 60); else if (!last && tg.state === 'launched' && loose(tg)) { tg.vx *= 0.35; tg.vy = q.up ? max(tg.vy, -760) : min(tg.vy, -260); } } }));
      }
      this.pup.update(dt);
    }
    draw(ctx) {
      const B = pal(this.f), J = this.pup.J, k = this.end ? 1 - this.end / 0.22 : this.bad ? 1 - max(0, this.bad - 0.2) / 0.2 : this.a, w = this.f.def.style.width || 6; if (k <= 0.02) return; ctx.save(); if (k < 0.98) { ctx.beginPath(); for (let i = 0; i < 24; i++) if (abs(rnd(i, this.n)) < k) ctx.rect(this.x - 140, this.y - 170 + i * 8, 280, 8); ctx.clip(); }
      if (this.bad) { this.pup.draw(ctx, { sil: '#b8bac4', alpha: 0.9 }); label(ctx, '(not responding)', this.x, this.y - 146, 13, '#d8dae4'); ctx.restore(); return; }
      fringe(ctx, J, w, 0.55, 6, B); this.pup.draw(ctx); const b = boxOf(this); marquee(ctx, b[0], b[1], b[2], b[3], this.t, 0.8); label(ctx, this.f.def.name + ' (' + this.n + ')', this.x, b[1] - 14, 13, '#ffffff'); ctx.restore();
    }
  }

  // =====================================================================
  // ANYTHING THAT LANDS CAN BE CUT SHORT
  // =====================================================================
  const stop = (f) => { if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, f.m); f.armor = 0; f.grav = 1; f.passThrough = false; f.pup.trailOn = null; f.pup.alpha = 1; };
  function chain(f, minT) {
    if (!f.d || !f.d.landed || f.st < (minT || 0.05)) return false; const m = f.m; if (!f.buf && f.ctrl && f.ctrl.L && f !== m.player) cpuChain(f); const b = f.buf; if (!b) return false;
    if (b.a === 'jump') { f.buf = null; stop(f); f.onGround = false; f.plat = null; f.vy = -f.def.stats.jump * 0.96; f.jumps = max(0, (f.maxJumps || 2) - 1); f.setState('air', true); burst(f, f.x, f.y - 4, 40, { life: 0.18, w: 6 }); return true; }
    if (b.a === 'ab' && f.cds[b.i] <= 0 && f.abilityOK(b.i) && !(f.state === 'ability' && f.abI === b.i)) { f.buf = null; stop(f); f.startAbility(b.i); return true; }
    if (b.a === 'atk' && f.state === 'ability') { f.buf = null; stop(f); f.setState(f.onGround ? 'idle' : 'air', true); f.startAttack(0); return true; }
    if (b.a === 'ult' && f.canUlt()) { f.buf = null; stop(f); m.startUlt(f); return true; }
    return false;
  }
  /** what the CPU does next with somebody in the air: something it hasn't copied yet, and then all of it again */
  function cpuChain(f) {
    const o = f.opp, L = f.ctrl.L, T = f.nkT; if (!T || !HURT[o.state] || Math.random() > (L.abil || 0.7) * (SL.vsHuman(f) ? 0.1 : 0.1)) return; const dist = abs(o.x - f.x), high = f.y - o.y, C = [], has = (t) => T.L.some((q) => q.tag === t);
    if (T.L.length >= 3 && f.cds[PASTE] <= 0) { f.buf = { a: 'ab', i: PASTE, t: 0.1 }; return; }
    for (const i of [SKIP, CLIP, DRAG]) { if (f.cds[i] > 0 || (f.state === 'ability' && f.abI === i)) continue; const tag = i === CLIP ? (f.onGround ? 'clip' : 'drop') : i === SKIP ? 'skip' : 'drag'; if (dist > (i === CLIP ? 900 : 420)) continue; C.push(i); if (!has(tag)) C.push(i, i); }
    if (!C.length && f.cds[UNDO] <= 0 && dist < 240 && f.cds[SKIP] > 1 && f.cds[CLIP] > 1) { f.buf = { a: 'ab', i: UNDO, t: 0.1 }; return; }
    if (dist < 130 && f.state === 'ability') f.buf = { a: 'atk', t: 0.1 }; if (o.state === 'launched' && f.onGround && dist < 170 && high < 260 && f.state === 'attack' && Math.random() < 0.55) { f.buf = { a: 'jump', t: 0.1 }; return; } if (C.length && Math.random() < 0.75) f.buf = { a: 'ab', i: U.pick(C), t: 0.1 };
  }

  // =====================================================================
  // THE STRING
  // =====================================================================
  const early = (f, t) => { if (t < f.atk.dur - 0.02 && f.buf && f.buf.a !== 'atk' && f.buf.a !== 'dash' && chain(f, 0.09)) f.atkAir = false; };
  const combo = [
    // a jab that arrives before he's thrown it
    { dur: 0.25, cancel: 0.115, lunge: 130, keys: [[0, K.jabW], [0.045, K.jab], [0.16, K.jab], [0.25, K.idle]], hits: [{ t: 0.045, life: 0.06, ox: 74, oy: -82, hw: 62, hh: 34, dmg: 11, kb: [130, -30], stun: 0.34, tag: 's1' }], fx(f, t) { if (f.at(0.04)) smear(f, [...R(f, 18, -84), ...R(f, 128, -84)], { w: 19 }); early(f, t); } },
    // the same kick twice: a repeated frame
    { dur: 0.33, cancel: 0.17, lunge: 110, keys: [[0, K.kickW], [0.05, K.kick], [0.09, K.kickW], [0.115, K.kick], [0.22, K.kick], [0.33, K.idle]], hits: [{ t: 0.05, life: 0.04, ox: 76, oy: -74, hw: 66, hh: 46, dmg: 6, kb: [60, -20], stun: 0.32, tag: 's2' }, { t: 0.115, life: 0.05, ox: 76, oy: -74, hw: 66, hh: 46, dmg: 8, kb: [150, -40], stun: 0.38, tag: 's2' }], fx(f, t) { if (f.at(0.045)) smear(f, [...R(f, 14, -30), ...R(f, 90, -14), ...R(f, 134, -84)], { w: 20 }); if (f.at(0.11)) { smear(f, [...R(f, 24, -38), ...R(f, 100, -22), ...R(f, 146, -92)], { w: 24 }); Au().play('tick', 0.8, 1.3); } early(f, t); } },
    // whatever the matter is, he hits them with it
    { dur: 0.32, cancel: 0.16, lunge: 110, keys: [[0, K.slapW], [0.06, K.slap], [0.2, K.slap], [0.32, K.idle]], hits: [{ t: 0.06, life: 0.06, ox: 80, oy: -80, hw: 68, hh: 56, dmg: 14, kb: [160, -40], stun: 0.42, tag: 's3' }], fx(f, t) { if (f.at(0.05)) { const p = R(f, 80, -82); pane(f, p[0], p[1], 0.32 * f.facing, 116, 68, { life: 0.3 }); Au().play('thunk', 0.7, 1.4); } early(f, t); } },
    // an uppercut that goes further than his arm does
    { dur: 0.46, cancel: 0.24, lunge: 80, keys: [[0, K.upW], [0.09, K.upW], [0.12, K.up], [0.34, K.up], [0.46, K.idle]], hits: [{ t: 0.12, life: 0.08, ox: 62, oy: -100, hw: 62, hh: 90, dmg: 18, kb: [80, -970], launch: true, heavy: true, tag: 's4' }], fx(f, t) { if (f.at(0.11)) { smear(f, [...R(f, 22, -4), ...R(f, 120, -60), ...R(f, 60, -226)], { w: 26, hold: 0.04, fade: 0.17 }); for (let i = 1; i < 4; i++) still(f, shiftJ(f.pup.J, f.facing * 6 * i, -30 * i), 0.12 + i * 0.03, { a: 0.5 }); Au().play('heavy', 0.6); f.m.cam.shake(5); } if (t > 0.14) early(f, t); } },
  ];
  const AIRK = [[[0, K.airW], [0.05, K.airA], [0.36, K.airA]], [[0, K.airA], [0.055, K.airB], [0.36, K.airB]], [[0, K.airCW], [0.06, K.airC], [0.36, K.airC]]];
  const AIRH = { t: 0.055, life: 0.07, ox: 62, oy: -50, hw: 68, hh: 68, dmg: 7, kb: [50, -430], stun: 0.4, tag: 'a1', onHit(tg, res, h) { const f = h.owner; if (res !== 'hit' || (f._nkA || 0) < 2) return; slam(f, tg, f.facing * 120); f.m.cam.shake(7); } };
  const air = {
    dur: 0.36, cancel: 0.18, grav: 0.3, keys: AIRK[0], hits: [AIRH],
    fx(f, t) {
      const n = f._nkA || 0; f.keys(AIRK[n], t, 200);
      if (f.at(0.045)) { if (n === 0) smear(f, [...R(f, 4, -36), ...R(f, 134, -50)], { w: 22 }); else if (n === 1) smear(f, [...R(f, 30, 16), ...R(f, 146, -20), ...R(f, 92, -150)], { w: 25 }); else { const p = R(f, 66, -40); pane(f, p[0], p[1], 1.25 * f.facing, 126, 74, { life: 0.3 }); smear(f, [...R(f, 60, -190), ...R(f, 84, 30)], { w: 24 }); Au().play('heavy', 0.6); } }
      const o = f.opp, gap = (o.x - f.x) * f.facing; if (gap > 74) f.vx = f.facing * min(280, (gap - 74) * 8); if (f.d.landed) { const up = f.y - o.y; f.vy = up > 40 ? max(-460, -up * 6) : min(f.vy, 24); }
      if (t >= 0.14 && t < 0.34 && f.d.landed) { if (f.buf && f.buf.a === 'atk' && n < 2) { f.buf = null; f._nkA = n + 1; f.startAttack(0); return; } if (f.ctrl && f.ctrl.L && f !== f.m.player && !f.buf && n < 2 && Math.random() < 0.34) { f._nkA = n + 1; f.startAttack(0); return; } if (chain(f, 0.1)) f.atkAir = false; }
    },
  };

  // =====================================================================
  // THE FIVE
  // =====================================================================
  /** him going through the floor (or coming back up through it): only the half of him that's on this side is drawn, and the wires on the other */
  function through(f, x, y0, y1, T, pose) {
    const B = pal(f), J = f.pup; f.m.addEnt(new Bit(f, { layer: 'front', life: T, draw(ctx, t) { const y = U.lerp(y0, y1, E.in(min(1, t / T))), a = J.alpha; J.alpha = 1; ctx.save(); ctx.beginPath(); ctx.rect(x - 200, -1200, 400, 1203); ctx.clip(); ctx.translate(x - J.x, y - J.y); J.draw(ctx); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(x - 200, 3, 400, 400); ctx.clip(); ctx.setLineDash([6, 6]); SL.drawSil(ctx, shiftJ(J.J, x - J.x, y - J.y), c3(B.cy), 2.6, 0.9); ctx.restore(); J.alpha = a; } })); void pose;
  }
  const abilities = [
    {
      id: 'skip', name: 'Frame Skip', cd: 4.6, icon: ICONS.skip, ai: { gb: false, range: [60, 430], w: 1.1 },
      desc: 'The bit where he crosses the room isn\'t there. He\'s on the other side of them, and the frames he skipped are still hanging where he left them. Then they catch up, one after another. Works in the air.',
      start(f) { const o = f.opp, d = f.d; d.w = SL.vsHuman(f) ? 0.15 : 0.07; f.vx = 0; f.vy = f.onGround ? 0 : -40; f.grav = 0; f.passThrough = true; d.dir = U.sign(o.x - f.x) || f.facing; Au().play('tick', 1); Au().play('charge', 0.25, 1.8); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; f.vx = 0; if (t < d.w) { f.pose(Math.floor(t * 34) % 2 ? K.glitch : K.lean, 999); f.pup.fx.glitch = 1; if (Math.random() < 0.6) tears(f.x, f.y - 60, 1, 30); return false; }
        if (!d.go) {
          d.go = true; const gap = (o.x - f.x) * d.dir, near = gap > -20 && gap < 520, x0 = f.x, y0 = f.y, x1 = U.clamp(near ? o.x + d.dir * 96 : f.x + d.dir * 330, 36, m.arena.width - 36); let y1 = near ? U.clamp(o.y, f.y - 230, f.y + 230) : f.y; if (y1 > -12) y1 = min(f.y, 0) > -30 ? f.y : 0; y1 = min(0, y1);
          const L = near ? [-72, -4, 58] : [80, 170, 250], PS = [K.jab, K.kick, K.slap], base = near ? o.x : x0, p = f.pup, keep = p.pose.slice();
          L.forEach((dx, i) => {
            const X = U.clamp(base + d.dir * dx, 30, m.arena.width - 30), Y = y1, at = 0.15 + i * 0.075; p.snap(PS[i]); p.place(X, Y, d.dir, Y > -3); p.resetRoot = true; p.update(0); const J = cloneJ(p.J), D = d.dir, last = i === 2; still(f, J, at + 0.1, { ent: { layer: 'front', step() { if (f.isHit() || f.hp <= 0 || m.phase !== 'fight') { this.dead = true; return; } if (this.t < at || this.hit) return; this.hit = true; const c = [X, Y - 66]; if (i === 0) smear(f, [X, c[1] - 18, X + D * 100, c[1] - 18], { w: 18 }); else if (i === 1) smear(f, [X, c[1] + 20, X + D * 80, c[1] + 30, X + D * 110, c[1] - 24], { w: 22 }); else { pane(f, X + D * 40, c[1] - 8, 0.3 * D, 108, 64); m.cam.shake(6); } Au().play('swing', 0.5, 1.3); Au().play('tick', 0.6, 1.2 + i * 0.2); hitAt(f, X + D * 34, c[1], 86, 78, { dmg: last ? 10 : 6, kb: last ? [50, -640] : [20, o.onGround ? 0 : -260], stun: 0.42, launch: last, heavy: last, kbDir: D, tag: 'skip', onHit(tg, res) { if (res === 'hit' && f.state === 'ability' && f.abI === SKIP) f.d.landed = true; } }); } } });
          });
          p.snap(keep); pixels(f.x, f.y - 60, 12, 260); f.x = x1; f.y = y1; if (y1 < -4) { f.onGround = false; f.plat = null; } f.facing = -d.dir; p.place(f.x, f.y, f.facing, f.onGround); p.snap(K.skid); smear(f, [x0, y0 - 60, x1, y1 - 60], { w: 15, layer: 'back', fade: 0.24 });
          hitAt(f, (x0 + x1) / 2, (y0 + y1) / 2 - 60, abs(x1 - x0) / 2 + 20, 64, { dmg: 6, kb: [0, o.onGround ? 0 : -160], stun: 0.5, kbDir: d.dir, tag: 'skip', onHit(tg, res) { if (res === 'hit') { f.d.landed = true; tg.vx = 0; } } }); pixels(f.x, f.y - 60, 12, 260); Au().play('dash', 0.9); Au().play('slice', 0.7); f.passThrough = false; f.grav = f.onGround ? 1 : 0.3; f.inv = max(f.inv, 0.06);
        }
        f.pose(K.skid, 30); if (chain(f, d.w + 0.09)) return false; return t > d.w + (d.landed ? 0.32 : 0.3);
      },
      cancel(f) { f.passThrough = false; f.grav = 1; },
    },
    {
      id: 'noclip', name: 'Noclip', cd: 5, icon: ICONS.noclip, ai: { range: [0, 620], w: 1.0 },
      desc: 'He falls through the floor and comes up out of it under them, wherever they are. In the air: out through the bottom, back in at the top, and down on their head.',
      start(f, m) {
        const d = f.d, o = f.opp, B = pal(f); d.air = !f.onGround; d.slow = SL.vsHuman(f) ? 0.17 : 0; f.vx = f.vy = 0; f.grav = 0; f.inv = max(f.inv, 0.24 + d.slow); f.pup.snap(K.sink); f.pup.resetRoot = true; f.pup.update(0); d.x0 = f.x; d.y0 = f.y; through(f, f.x, f.y, d.air ? 190 : 150, d.air ? 0.13 : 0.11); f.pup.alpha = 0; Au().play('whoosh', 0.7, 1.4); Au().play('tick', 1, 0.7);
        const mk = (x, T, late) => m.addEnt(new Bit(f, { layer: 'back', life: T, x, draw(ctx, t) { const k = U.clamp(min((t - (late || 0)) / 0.07, (T - t) / 0.09), 0, 1); hole(ctx, this.x, 0, 46, E.outBack(k) * (k > 0 ? 1 : 0), B, t); } })); mk(f.x, 0.3, d.air ? 0.04 : 0); if (!d.air) d.H = mk(o.x, 0.5 + d.slow, 0.03);
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, T = d.T || (d.T = (d.air ? 0.19 : 0.17) + d.slow); f.vx = 0; if (t < T) { f.vy = 0; f.pup.alpha = 0; if (d.H && t < T - 0.05) d.H.x = U.clamp(o.x + o.vx * 0.05, 40, m.arena.width - 40); if (d.H && Math.random() < dt * 30) FX.dust(d.H.x + U.rand(-30, 30), 0, 1); return false; }
        if (!d.up) {
          d.up = true; f.pup.alpha = 1; f.passThrough = true; if (d.air) { d.x1 = U.clamp(o.x, 40, m.arena.width - 40); d.y2 = o.y > -16 ? 0 : o.y - 40; d.yT = min(d.y2 - 380, -420); } else { d.x1 = d.H.x - f.facing * 22; d.y2 = o.y < -120 && abs(o.x - d.x1) < 160 ? max(-420, o.y + 40) : -26; d.yT = 90; } f.x = U.clamp(d.x1, 30, m.arena.width - 30); f.onGround = false; f.plat = null; f.face(); f.pup.snap(d.air ? K.stomp : K.rise); f.pup.resetRoot = true; Au().play('dash', 0.9); }
        const M = d.air ? 0.085 : 0.07, u = t - T; if (u < M) { f.y = min(0, U.lerp(d.yT, d.y2, u / M)); f.vy = 0; f.pose(d.air ? K.stomp : K.rise, 200); f.ghost(0.1); return false; }
        if (!d.hit) {
          d.hit = true; f.y = min(d.y2, 0); const x = f.x, y = f.y; m.cam.shake(8); Au().play('heavy', 0.8);
          if (d.air) { smear(f, [x, y - 300, x, y - 10], { w: 24, hold: 0.03, fade: 0.15 }); burst(f, x, y - 6, 90); if (y > -20) FX.dust(x, 0, 10); hitAt(f, x, y - 30, 72, 78, { dmg: 22, kb: [60, -300], launch: true, heavy: true, kbDir: f.facing, tag: 'drop', onHit(tg, res) { if (res !== 'hit') return; if (f.d) f.d.landed = true; slam(f, tg, f.facing * 50); } }); f.vy = -430; f.grav = 0.55; } else { smear(f, [x + f.facing * 12, 0, x + f.facing * 12, y - 170], { w: 22, layer: 'back', hold: 0.03, fade: 0.16 }); pixels(x, -8, 16, 420); hitAt(f, x + f.facing * 14, y - 80, 70, 116, { dmg: 21, kb: [30, -960], launch: true, heavy: true, kbDir: f.facing, tag: 'clip', onHit(tg, res) { if (res === 'hit' && f.d) f.d.landed = true; } }); f.vy = -640; f.grav = 0.7; }
          f.passThrough = false;
        }
        if (d.landed && f.vy > -60 && o.state === 'launched') f.vy = min(f.vy, 20); f.pose(d.air ? K.airB : K.up, 26); if (chain(f, T + M + 0.06)) return false; return u > M + 0.3 || (f.onGround && u > M + 0.12);
      },
      cancel(f) { f.passThrough = false; f.grav = 1; f.pup.alpha = 1; },
    },
    {
      id: 'drag', name: 'Drag and Drop', cd: 6.6, icon: ICONS.drag, ai: { gb: false, range: [120, 520], w: 0.95, poke: true },
      desc: 'A mouse cursor, going straight for them. Click: it has hold of them, and it picks them up from wherever they were, brings them over to him and lets go. They bounce. It can be guarded.',
      start(f, m) {
        const d = f.d, o = f.opp, B = pal(f), T = SL.vsHuman(f) ? 0.3 : 0.15, dx = (o.x - f.x) * f.facing, on = dx > -40 && dx < 600; f.vx = 0; if (!f.onGround) { f.vy = -90; f.grav = 0.12; } Au().play('swing', 0.6, 1.5);
        const C = (d.C = { x: f.x + f.facing * 40, y: f.y - 96, s: 'fly', t: 0, T }), x0 = C.x, y0 = C.y, X = on ? 0 : f.x + f.facing * 420, Y = f.y - 80;
        const letGo = () => { C.s = 'off'; C.t = 0; };
        C.e = m.addEnt(new Bit(f, { life: 9, step(dt) {
          C.t += dt; if (m.phase !== 'fight') { this.dead = true; return; } if (C.s === 'off') { C.y -= 160 * dt; if (C.t > 0.2) this.dead = true; return; } if (f.isHit() || f.hp <= 0) { letGo(); return; } const oc = o.center();
          if (C.s === 'fly') { const k = E.inOut(min(1, C.t / T)); C.x = U.lerp(x0, on ? oc.x : X, k); C.y = U.lerp(y0, on ? oc.y - 14 : Y, k) - sin(k * PI) * 46; if (C.t < T) return; Au().play('tick', 1.6, 1.4); Au().play('snap', 0.8); burst(f, C.x, C.y, 60, { life: 0.18, w: 7 }); const r = abs(oc.x - C.x) < 90 && abs(oc.y - C.y) < 120 && o.hp > 0 ? o.takeHit({ dmg: Math.round(10 * soft(f)), kb: [0, o.onGround ? -120 : -160], launch: loose(o), stun: 0.6, clash: false, element: 'glitch', x: f.x, kbDir: f.facing, tag: 'drag' }, f, C.x, C.y) : null; if (r === 'hit' && loose(o) && HURT[o.state]) { C.s = 'got'; C.t = 0; C.ox = o.x; C.oy = o.y; C.px = f.x; C.py = f.y; C.D = U.sign(o.x - f.x) || f.facing; C.n = 0; } else letGo(); return; }
          if (C.s === 'got') {
            if (!HURT[o.state] || o.hp <= 0) { letGo(); return; } const D = 0.24, k = E.inOut(min(1, C.t / D)), tx = U.clamp(f.x + C.D * 88, 40, m.arena.width - 40), ty = min(-150, f.y - 120), v = 1 - k, my = min(C.oy, ty) - 90, mx = (C.ox + tx) / 2; o.x = v * v * C.ox + 2 * k * v * mx + k * k * tx; o.y = min(0, v * v * C.oy + 2 * k * v * my + k * k * ty); o.vx = 0; o.vy = 0; o.onGround = false; o.plat = null; C.x = o.x; C.y = o.y - 72; const n = Math.floor(C.t / 0.04); if (n > C.n) { C.n = n; still(f, o.pup.J, 0.22, { a: 0.55, col: o.def.colors && o.def.colors.main }); }
            if (C.t >= D) { const y = o.y; o.vy = 1700; o.vx = C.D * 20; bounce(o); C.s = 'off'; C.t = 0; Au().play('whoosh', 1, 0.8); if (f.d && f.state === 'ability' && f.abI === DRAG) f.d.landed = true; let hit = 0; m.addEnt(new Bit(f, { life: 0.4, step() { if (hit || o.state !== 'launched') return; if (o.y > -14 || o.bounced) { hit = 1; m.cam.shake(9); Au().play('heavy', 0.8); FX.dust(o.x, 0, 10); burst(f, o.x, -10, 110); if (m.phase === 'fight') { const vy = o.vy, b = o._nkB; o.takeHit({ dmg: Math.round(12 * soft(f)), kb: [20, -880], launch: true, unblockable: true, clash: false, noCombo: true, element: 'glitch', x: f.x, kbDir: C.D, tag: 'drag' }, f, o.x, -20); void vy; void b; o._nkB = false; } } } })); void y; }
          }
        }, draw(ctx) { const a = C.s === 'off' ? 1 - C.t / 0.2 : 1; if (a <= 0) return; ctx.globalAlpha = a; if (C.s === 'fly' && C.t < 0.4) { ctx.setLineDash([5, 8]); ctx.strokeStyle = c3(B.cy); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(C.x, C.y); ctx.stroke(); ctx.setLineDash([]); } let cx = C.x, cy = C.y; if (C.s === 'got') { const b = boxOf(o); marquee(ctx, b[0], b[1], b[2], b[3], C.t, 1); cx = (b[0] + b[2]) / 2; cy = (b[1] + b[3]) / 2; } cursor(ctx, cx, cy, 2.1, B, C.s === 'got'); } }));
      },
      update(f, t) { const C = f.d.C, got = C.s === 'got'; f.vx = 0; f.pose(t < 0.05 ? K.grabW : got ? (C.t < 0.17 ? K.haul : K.drop) : f.d.landed ? K.drop : K.grab, got ? 24 : 40); if (chain(f, 0.12)) return false; return !got && t > C.T + (f.d.landed ? 0.46 : 0.26); },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'paste', name: 'Ctrl+V', cd: 6, icon: ICONS.paste, ai: { range: [0, 420], w: 0, cond: () => false },
      desc: 'Every different move he lands goes on the clipboard. This pastes a copy of him that does them all again. Four of them, and he gets two copies. If he\'s hit, they stop responding.',
      start(f, m) {
        const T = f.nkT, d = f.d; let L = T ? T.take() : []; if (!L.length) L = ['s2']; if (!f.onGround) { f.vy = min(f.vy, 0) * 0.4 - 60; f.grav = 0.25; } else f.vx = 0; d.L = L; burst(f, f.x, f.y - 60, 80); Au().play('tick', 1.6, 1.2); Au().play('snap', 0.7, 1.3);
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; f.pose(K.paste, 60); if (f.at(0.07)) {
          const L = d.L, s = U.sign(o.x - f.x) || f.facing, slow = SL.vsHuman(f) ? 0.07 : 0, two = L.length >= FULL; Au().play('zap', 0.5, 1.4); if (two) { m.addEnt(new Copy(f, o, L, s, 0.27 + slow, 0.02 + slow)); m.addEnt(new Copy(f, o, L, -s, 0.27 + slow, 0.155 + slow * 1.5)); } else m.addEnt(new Copy(f, o, L, s, 0.21 + slow, 0.02 + slow)); d.landed = true;
        }
        if (chain(f, 0.14)) return false; return t > 0.26;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'undo', name: 'Ctrl+Z', cd: 12, icon: ICONS.undo, ai: { setup: true, range: [0, 3000], w: 0, cond: () => false },
      desc: 'Takes back the last second and a half: where he was, half the health he lost, and the cooldowns on his attacks. In a combo he stays where he is and only gets the moves back.',
      start(f) {
        const d = f.d, o = f.opp, L = f.nkR || []; d.stay = HURT[o.state] && abs(o.x - f.x) < 300; d.P = L.slice().reverse(); d.from = d.P.length > 4 ? d.P[d.P.length - 1] : null; f.vx = f.vy = 0; f.grav = 0; f.inv = max(f.inv, d.stay ? 0.12 : 0.45); f.pup.fx.glitch = 1; Au().play('timeresume', 0.6); Au().play('tick', 1.4, 0.6);
        // (the three he hits people with, and not this one)
        let n = 0; for (const i of [SKIP, CLIP, DRAG]) if (f.cds[i] > 0) { f.cds[i] = 0; n++; } if (d.stay && loose(o) && o.state === 'launched') { o.vy = min(o.vy, -420); o.vx *= 0.3; } const B = pal(f); f.m.addEnt(new Bit(f, { life: 0.5, draw(ctx, t, k) { ctx.globalAlpha = U.clamp((1 - k) * 3, 0, 1); ctx.translate(f.x, f.y - 170); for (const dx of [-15, 9]) { ctx.beginPath(); ctx.moveTo(dx + 10, -13); ctx.lineTo(dx - 12, 0); ctx.lineTo(dx + 10, 13); ctx.closePath(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = k * 9 % 2 < 1 ? c3(B.cy) : '#ffffff'; ctx.fill(); } } })); void n;
      },
      update(f, t, dt) {
        const d = f.d, T = d.stay || !d.from ? 0.09 : 0.3; if (t < T) {
          if (d.stay || !d.from) { f.pose(Math.floor(t * 40) % 2 ? K.glitch2 : K.undo, 999); return false; } const s = d.P[min(d.P.length - 1, Math.floor((t / T) * d.P.length))]; if (abs(s.x - f.x) > 26 || Math.random() < 0.3) still(f, f.pup.J, 0.2, { a: 0.5 }); f.x = s.x; f.y = s.y; f.vx = f.vy = 0; f.facing = s.face; f.onGround = s.y >= -1; f.plat = null; f.pup.snap(s.pose); f.inv = max(f.inv, 0.1); return false;
        }
        if (!d.done) { d.done = true; d.landed = true; f.grav = f.onGround ? 1 : 0.3; if (d.from) { const lost = d.from.hp - f.hp, heal = lost > 0 ? min(130, Math.round(lost * 0.55)) : 0; if (heal) { f.hp = min(f.maxHp, f.hp + heal); if (!quiet()) FX.text(f.x, f.y - 175, '+' + heal, CYAN_HEX, 28); } } f.burn = 0; f.chill = 0; f.shock = 0; f.cuts = 0; f.res = 0; burst(f, f.x, f.y - 60, 90); pixels(f.x, f.y - 60, 14, 300); Au().play('tick', 1.4, 1.4); f.face(); }
        f.pose(K.undo, 30); if (chain(f, T + 0.02)) return false; return t >= T + 0.14;
      },
      cancel(f) { f.grav = 1; },
    },
  ];

  // =====================================================================
  // NOT RESPONDING: he gets out of the window. They don't
  // =====================================================================
  const ICON = (ctx, x, y, name, col, B, hot) => { ctx.save(); ctx.translate(x, y); if (hot) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-44, -34, 88, 88); } ctx.fillStyle = INK; ctx.fillRect(-25, -29, 50, 50); ctx.fillStyle = '#ffffff'; ctx.fillRect(-22, -26, 44, 44); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -14, 7, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 4); ctx.moveTo(-9, 14); ctx.lineTo(0, 4); ctx.lineTo(9, 14); ctx.moveTo(-11, 0); ctx.lineTo(0, -5); ctx.lineTo(11, -4); ctx.stroke(); ctx.font = MONO(12); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.fillText(name.toLowerCase().slice(0, 11) + '.exe', 0, 36); ctx.restore(); };
  const WX = 800, WY = 326, WW = 640, WH = 360, TB = 34; // the window, once it's a window
  class Desk {
    constructor(c, d) {
      this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.c = c; this.d = d; this.f = c.f; this.t = 0; this.k = 0; this.x = WX; this.y = WY; this.r = 0; this.sx = 1; this.sy = 1; this.cr = []; this.trail = 0; this.st = 0; this.wipe = 0; this.on = true; this.ask = 0; this.yes = 0; this.no = 1; this.open = 0; this.blank = 0; this.buf = document.createElement('canvas'); this.buf.width = WW; this.buf.height = WH; this.tr = document.createElement('canvas'); this.tr.width = 1280; this.tr.height = 720; const o = c.o.def, all = SL.Roster.filter((q) => q.id !== o.id && q.id !== 'null' && !q.unlock).slice(0, 5); this.icons = all.map((q) => [q.name, (q.colors && q.colors.main) || '#888']); this.icons.splice(2, 0, [o.name, (o.colors && o.colors.main) || '#888', 1]);
      this.pup = new SL.Puppet(this.f.def, 2.35); this.px = 210; this.py = 662; this.pf = 1; this.show = 0; this.pup.snap(K.glitch); this.cur = null;
    }
    update(dt) { this.t += dt; this.pup.place(this.px, this.py, this.pf, this.py > 655); this.pup.fx.glitch = this.f.pup.fx.glitch; this.pup.update(dt); for (const q of this.cr) q.t += dt; this.st -= dt; }
    draw() {}
    frame(g, X, Y, r, sx, sy, live) {
      const B = pal(this.f), w = WW, h = WH; g.save(); g.translate(X, Y); g.rotate(r); g.scale(sx, sy); g.fillStyle = 'rgba(0,0,0,0.28)'; if (live) g.fillRect(-w / 2 + 10, -h / 2 - TB + 14, w, h + TB); g.fillStyle = INK; g.fillRect(-w / 2 - 5, -h / 2 - TB - 5, w + 10, h + TB + 10); g.fillStyle = B.bar; g.fillRect(-w / 2, -h / 2 - TB, w, TB); g.fillStyle = B.bar2; g.fillRect(-w / 2, -h / 2 - TB, w, 9); g.drawImage(this.buf, -w / 2, -h / 2, w, h); if (this.blank > 0) { g.fillStyle = 'rgba(255,255,255,' + 0.42 * this.blank + ')'; g.fillRect(-w / 2, -h / 2, w, h); }
      g.fillStyle = '#ffffff'; g.font = MONO(16); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('STICK LEGENDS' + (this.t > 0.42 ? ' (Not Responding)' : ''), -w / 2 + 12, -h / 2 - TB / 2 + 3); for (const [i, col] of [[0, B.x], [1, B.btn], [2, B.btn]]) { const bx = w / 2 - 28 - i * 30; g.fillStyle = col; g.fillRect(bx, -h / 2 - TB + 8, 22, 18); g.strokeStyle = i ? INK : '#ffffff'; g.lineWidth = 2.4; g.beginPath(); if (i === 0) { g.moveTo(bx + 6, -h / 2 - TB + 12); g.lineTo(bx + 16, -h / 2 - TB + 22); g.moveTo(bx + 16, -h / 2 - TB + 12); g.lineTo(bx + 6, -h / 2 - TB + 22); } else if (i === 1) g.rect(bx + 6, -h / 2 - TB + 12, 10, 9); else { g.moveTo(bx + 5, -h / 2 - TB + 22); g.lineTo(bx + 17, -h / 2 - TB + 22); } g.stroke(); }
      // the glass
      if (this.cr.length) { g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); g.lineJoin = 'round'; for (const q of this.cr) { const k = E.out(min(1, q.t / 0.08)); for (const [lw, col] of [[4.6, 'rgba(20,20,28,0.5)'], [2.2, '#ffffff']]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < 9; i++) { let a = (i / 9) * TAU + rnd(i, q.s) * 0.5, x = q.x, y = q.y; g.moveTo(x, y); for (let j = 0; j < 4; j++) { a += rnd(i * 5 + j, q.s) * 0.5; const L = q.L * (0.18 + 0.12 * abs(rnd(j, i + q.s))) * k; x += cos(a) * L; y += sin(a) * L; g.lineTo(x, y); } } g.stroke(); } } g.restore(); }
      g.restore();
    }
    top(ctx, m) {
      if (!this.on || (this.k <= 0 && !this.open)) return; const B = pal(this.f), T = ctx.getTransform(), g = this.buf.getContext('2d'), k = this.open ? 1 - this.open : E.inOut(this.k); g.drawImage(ctx.canvas, T.e, T.f, 1280 * T.a, 720 * T.d, 0, 0, WW, WH);
      // the desktop. Somebody's drawn the bracket on the wallpaper, and somebody else has drawn on that
      const G = ctx.createLinearGradient(0, 0, 0, 720); G.addColorStop(0, B.desk2); G.addColorStop(1, B.desk); ctx.fillStyle = G; ctx.fillRect(0, 0, 1280, 720); if (B.tex) { ctx.globalAlpha = 0.72; ctx.fillStyle = B.tex(ctx, 80); ctx.fillRect(0, 0, 1280, 720); ctx.globalAlpha = 0.55; ctx.fillStyle = B.desk2; ctx.fillRect(0, 0, 1280, 720); ctx.globalAlpha = 1; } ctx.strokeStyle = B.line; ctx.lineWidth = 4; ctx.beginPath(); for (let l = 0, n = 8, x = 470; n >= 1; l++, n /= 2, x += 190) for (let i = 0; i < n; i++) { const s = 560 / n, y = 50 + s * (i + 0.5); ctx.moveTo(x, y); ctx.lineTo(x + 95, y); if (n > 1) { ctx.moveTo(x + 95, y); ctx.lineTo(x + 95, y + (i % 2 ? -s / 2 : s / 2)); ctx.moveTo(x + 95, 50 + s * (i - i % 2 + 1)); ctx.lineTo(x + 190, 50 + s * (i - i % 2 + 1)); } } ctx.stroke(); ctx.setLineDash([12, 10]); ctx.lineDashOffset = -this.t * 30; ctx.strokeStyle = c3(B.cy); ctx.strokeRect(470, 604, 150, 34); ctx.setLineDash([]);
      this.icons.forEach((q, i) => { if (q[2] && this.gone) return; ICON(ctx, 62 + Math.floor(i / 5) * 96, 140 + (i % 5) * 104, q[0], q[1], B, q[2] && this.ask > 0); }); ICON(ctx, 62 + 96, 140 + 104, 'legends', INK, B, this.pick);
      if (this.trail) { ctx.save(); if (this.wipe > 0) { ctx.beginPath(); for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) if (abs(rnd(i * 9 + j, 7)) > this.wipe) ctx.rect(i * 80, j * 80, 80, 80); ctx.clip(); } ctx.drawImage(this.tr, 0, 0); ctx.restore(); }
      // the taskbar
      const ty = 664 + (this.dent || 0) * 14; ctx.fillStyle = INK; ctx.fillRect(0, ty - 4, 1280, 70); ctx.fillStyle = B.task; ctx.fillRect(0, ty, 1280, 70); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, ty, 1280, 3); const btn = (x, w, s, hot) => { ctx.fillStyle = INK; ctx.fillRect(x, ty + 9, w, 38); ctx.fillStyle = hot ? '#ffffff' : B.btn; ctx.fillRect(x + 2.5, ty + 11.5, w - 5, 33); ctx.fillStyle = INK; ctx.font = MONO(16); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x + 12, ty + 29); }; btn(10, 92, 'FIGHT'); if (!this.shut) btn(112, 250, 'STICK LEGENDS', true); btn(1180, 90, '09:09');
      const win = (g2, live) => { if (!this.shut) this.frame(g2, this.x, this.y, this.r, this.sx, this.sy, live); }; if (this.drag && this.st <= 0) { this.st = 0.034; const q = this.tr.getContext('2d'); this.trail = 1; win(q, false); }
      if (!this.shut) { if (k < 0.999) { ctx.save(); ctx.translate(640 * (1 - k), 360 * (1 - k)); const z = U.lerp(2, 1, k); ctx.translate(0, 0); ctx.scale(z, z); ctx.translate(U.lerp(0, WX, k) - this.x, U.lerp(0, WY, k) - this.y); win(ctx, true); ctx.restore(); } else win(ctx, true); }
      if (this.show > 0) { ctx.save(); if (this.show < 1) { ctx.beginPath(); for (let i = 0; i < 40; i++) if (abs(rnd(i, 5)) < this.show) ctx.rect(this.px - 300, this.py - 360 + i * 10, 600, 10); ctx.clip(); } this.pup.draw(ctx); ctx.restore(); }
      if (this.fx) for (const q of this.fx) q(ctx, B);
      if (this.ask > 0.01) { ctx.save(); ctx.translate(690, 330); ctx.scale(this.ask * 1.1, this.ask * 1.1); dialog(ctx, 'NULL.EXE', ['Close STICK LEGENDS?', this.c.o.def.name + ' has not been saved.'], this.yes, this.no, this.t, B); ctx.restore(); }
      if (this.cur) cursor(ctx, this.cur.x, this.cur.y, 2.2, B, this.cur.d);
      if (this.open > 0) { const u = E.inOut(this.open), x0 = 158, y0 = 244, w = U.lerp(40, 1280, u), h = U.lerp(24, 720, u), x = U.lerp(x0, 640, u), y = U.lerp(y0, 360, u); ctx.fillStyle = INK; ctx.fillRect(x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10); ctx.drawImage(this.buf, x - w / 2, y - h / 2, w, h); }
      void m;
    }
  }
  /** something square, on the glass between us and him */
  const pop = (D, x, y, r) => { const t0 = D.t, sd = (x * 7) | 0; (D.fx = (D.fx || []).filter((q) => D.t - q.t0 < 0.3)).push(Object.assign((ctx, B) => { const k = (D.t - t0) / 0.28; if (k >= 1) return; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + rnd(i, sd), R0 = r * E.out(k) * (0.6 + 0.5 * abs(rnd(i, sd + 2))), s = 24 * (1 - k); const X = Math.round((x + cos(a) * R0) / 8) * 8, Y = Math.round((y + sin(a) * R0) / 8) * 8; ctx.fillStyle = INK; ctx.fillRect(X - s / 2 - 4, Y - s / 2 - 4, s + 8, s + 8); ctx.fillStyle = i % 3 === 0 ? c3(B.mg) : i % 3 === 1 ? c3(B.cy) : B.lit; ctx.fillRect(X - s / 2, Y - s / 2, s, s); } }, { t0 })); };
  const ultimate = {
    name: 'Not Responding', kanji: '致命', icon: ICONS.ult,
    desc: 'He gets out of the window. They don\'t. He hits it, picks it up by the title bar and drags it round the desktop until there are ten of it. Then he closes it.',
    start(c, m) { const { f, o } = c, d = (c.d = {}); o.setState('ultVictim', true); o.vx = o.vy = 0; d.dir = U.sign(o.x - f.x) || f.facing; f.facing = d.dir; o.facing = -d.dir; d.mv = loose(o); d.x = d.mv ? U.clamp(o.x, 420, m.arena.width - 420) : o.x; d.x0 = o.x; d.y0 = o.y; d.push = 0; d.pv = 0; m.gradeT.dark = 0; d.D = m.addEnt(new Desk(c, d)); Au().play('crackle', 0.6); },
    update(c, dt, m) {
      const { f, o, d } = c, t = c.t, D = d.D, at = (a) => t - dt < a && t >= a, p = D.pup;
      d.pv += (-d.push * 90 - d.pv * 9) * dt; d.push += d.pv * dt; if (!c.released && t < 5.2) { const k = E.inOut(min(1, t / 0.4)); if (d.mv) { o.x = U.lerp(d.x0, d.x, k) + d.push * 150; o.y = U.lerp(d.y0, 0, k) - abs(d.push) * 70; o.onGround = o.y > -3; } m.focus = { x: d.x, y: -120, z: 1.18, k: 6 }; }
      // he looks round at us...
      if (t < 0.45) { f.pose(Math.floor(t * 18) % 2 ? K.glitch : K.glitch2, 999); f.pup.fx.glitch = 1; o.pup.set(PO.look, 8); if (Math.random() < dt * 40) tears(f.x, f.y - 60, 2, 40); return false; }
      if (at(0.45)) { f.kv = { hide: true, noShadow: true }; pixels(f.x, f.y - 60, 24, 420); Au().play('zap', 0.7, 0.7); Au().play('whoosh', 1, 0.7); }
      // ...and it was only ever a window
      if (!D.shut) D.k = U.clamp((t - 0.45) / 0.4, 0, 1); D.blank = t < 0.85 ? 0 : t < 1.2 ? 1 : max(0, 1 - (t - 1.2) * 5); D.show = U.clamp((t - 0.72) / 0.2, 0, 1); d.noHUD = t > 0.5 && t < 6.2; D.x = U.damp(D.x, D.tx || WX, 16, dt); D.y = U.damp(D.y, D.ty || WY, 16, dt); if (!D.hold) D.r = U.damp(D.r, D.tr2 || 0, 10, dt); if (D.dent) D.dent = U.damp(D.dent, 0, 7, dt);
      if (t < 1.25) { if (at(0.74)) { Au().play('tick', 1.6); p.snap(K.glitch2); } p.set(t < 0.95 ? K.idle : t < 1.12 ? K.shrug : K.jabW, 26); o.pup.set(PO.look, 8); return false; }
      const smack = (pose, gx, gy, dmg, big) => { p.snap(pose); D.px = 350; Au().play('heavy', big ? 1 : 0.7); Au().play('shatter', big ? 0.9 : 0.5, 1.2); D.x += big ? 120 : 64; D.r = (big ? 0.16 : 0.08) * (gy < 0 ? 1 : -1); D.cr.push({ x: gx, y: gy, L: big ? 760 : 330, s: (t * 90) | 0, t: 0 }); pop(D, 478, 326 + gy, big ? 170 : 110); d.pv += big ? 9 : 6; m.ultHit(c, dmg, { stop: big ? 0.08 : 0.04, shake: big ? 20 : 12, sfx: 'heavy', power: 1.2 }); o.pup.set(big ? PO.launched : PO.hurt, 60); };
      if (t < 2.35) {
        if (at(1.25)) smack(K.jab, -240, -60, 22); if (at(1.55)) smack(K.kick, -170, 70, 24); if (at(1.9)) smack(K.slap, -60, -20, 34, true); const w = (t > 1.41 && t < 1.55) || (t > 1.71 && t < 1.9); if (w || t > 2.16) D.px = U.damp(D.px, w ? 270 : 330, 14, dt); if (w) p.set(t < 1.6 ? K.kickW : K.slapW, 26); else if (t > 2.12) p.set(K.grabW, 18); if (t > 1.42 && t < 1.54 || t > 1.75 && t < 1.88) o.pup.set(PO.hurt2, 10); return false;
      }
      // by the title bar, round and round
      if (t < 3.55) {
        const u = t - 2.35, a = u * 8.2, q = min(1, u / 0.25); D.hold = true; D.drag = true; if (at(2.35) || !d.g) { d.g = 1; Au().play('snap', 1); Au().play('tick', 1.5); } D.px = U.damp(D.px, 330, 10, dt); D.tx = 745 + cos(a) * 265 * q; D.ty = 336 - sin(a * 1.0) * 96 * q; D.x = U.damp(D.x, D.tx, 30, dt); D.y = U.damp(D.y, D.ty, 30, dt); D.r = sin(a + 0.8) * 0.16 * q; p.set(sin(a) > 0 ? K.haul : K.grab, 14); p.tgt[2] += 0.45 * sin(a); D.cur = { x: D.x - 150, y: D.y - WH / 2 - 20, d: true }; d.push = cos(a * 1.7) * 0.9; o.pup.set(Math.floor(u * 7) % 2 ? PO.launched : PO.hurt, 14); const n = Math.floor(u / 0.17); if (n > (d.n || 0) && n < 8) { d.n = n; m.ultHit(c, 9, { stop: 0.01, shake: 8, sfx: 'hit', power: 0.7 }); Au().play('tick', 1, 0.8 + n * 0.1); } return false;
      }
      // up, and down on the taskbar
      if (t < 4.05) { D.cur = null; if (t < 3.78) { D.drag = true; D.tx = 640; D.ty = 190; D.x = U.damp(D.x, 640, 18, dt); D.y = U.damp(D.y, 190, 18, dt); D.r = U.damp(D.r, -0.12, 12, dt); p.set(K.haul, 24); return false; } if (at(3.78)) Au().play('whoosh', 1.2, 0.7); D.ty = 478; D.y = U.damp(D.y, 478, 40, dt); D.r = U.damp(D.r, 0.05, 30, dt); p.set(K.drop, 60); if (at(3.86)) { D.drag = false; D.hold = false; D.dent = 1; Au().play('quake', 0.9); Au().play('shatter', 1.1, 0.8); D.cr.push({ x: 0, y: 130, L: 900, s: 77, t: 0 }); pop(D, 640, 650, 330); d.pv = -12; m.ultHit(c, 40, { stop: 0.1, shake: 26, sfx: 'heavy', power: 1.8 }); o.pup.set(PO.launched, 60); } return false; }
      // do you want to save?
      if (t < 5.2) { D.tx = 690; D.ty = 380; D.tr2 = 0.04; D.ask = U.damp(D.ask, t < 5.0 ? 1 : 0, 16, dt); D.px = U.damp(D.px, 190, 8, dt); p.set(t < 4.6 ? K.idle : K.point, 14); if (at(4.07)) Au().play('clang', 0.4); if (t > 4.35) D.no = max(0, D.no - dt * 3.4); const k = E.inOut(U.clamp((t - 4.2) / 0.5, 0, 1)); D.cur = { x: U.lerp(960, 606, k), y: U.lerp(620, 392, k), d: t > 4.82 }; if (at(4.82)) { D.yes = 1; Au().play('tick', 1.6); Au().play('snap', 1); } o.pup.set(PO.kneel, 8); return false; }
      if (t < 5.95) {
        D.cur = null; D.ask = U.damp(D.ask, 0, 20, dt); if (at(5.2)) { Au().play('zap', 1, 0.5); D.gone = true; } const u = (t - 5.2) / 0.24; D.sy = u < 0.5 ? U.lerp(1, 0.012, E.in(U.clamp(u * 2, 0, 1))) : 0.012; D.sx = u < 0.5 ? 1 : U.lerp(1, 0, E.in(U.clamp(u * 2 - 1, 0, 1))); if (u >= 1 && !D.shut) { D.shut = true; if (d.mv) o.kv = { hide: true, noShadow: true }; } D.wipe = U.clamp((t - 5.3) / 0.35, 0, 1); p.set(t < 5.6 ? K.portrait : K.shrug, 10); f.kv = null; f.x = U.clamp(d.x - d.dir * 230, 60, m.arena.width - 60); f.facing = d.dir; f.y = 0; f.pose(K.reach, 20); m.focus = { x: d.x - d.dir * 90, y: -170, z: 0.95, k: 30 }; return false;
      }
      // and he opens it again. They come back in wherever there's room, which is at the top
      if (!d.fin) {
        D.pick = 1; D.open = U.clamp((t - 6.0) / 0.24, 0, 1); f.pose(t < 6.2 ? K.reach : K.portrait, 12); if (at(6.0)) { Au().play('tick', 1.6); Au().play('whoosh', 0.9); } if (D.open >= 1) D.on = false; if (d.mv) { if (at(6.12)) { o.kv = null; o.pup.snap(PO.launched); } const u = U.clamp((t - 6.12) / 0.33, 0, 1); o.x = d.x; o.y = U.lerp(-980, -2, u * u); o.onGround = false; if (u < 1) return false; } else if (t < 6.45) return false;
        d.fin = t; D.on = false; D.dead = true; o.kv = null; m.impact(o.x, -40, 0.1); FX.ring(o.x, 0, { r0: 30, r1: 380, life: 0.4, color: pal(f).cy, w: 18, flat: 0.28, add: false }); FX.decal(o.x, 0, 200, 'crack', 6); FX.dust(o.x, 0, 20); burst(f, o.x, -30, 230, { life: 0.4, w: 16 }); pixels(o.x, -30, 40, 640); Au().play('quake', 0.9); m.ultFinish(c, 128, d.dir * 520, -820);
      }
      m.focus = { x: (f.x + o.x) / 2, y: -140, z: 0.95, k: 4 }; f.pose(K.shrug, 10); return t > d.fin + 0.85;
    },
  };

  // =====================================================================
  // THE CPU
  // =====================================================================
  function think(ai, f, o, c) {
    const T = f.nkT, L = f.nkR, dist = c.dist, r = Math.random(), hum = SL.vsHuman(f), go = (i) => { ai.press('ab', i); return true; };
    if (ai.ok(UNDO) && L && L.length >= KEEP && !hum && L[0].hp - f.hp > 100 && r < 0.4) return go(UNDO); if (ai.ok(UNDO) && L && L.length >= KEEP && hum && L[0].hp - f.hp > 160 && r < 0.12) return go(UNDO);
    if (T && ai.ok(PASTE) && T.L.length >= (dist < 240 ? 3 : 4) && dist < 520 && o.state !== 'down' && o.state !== 'getup' && r < (HURT[o.state] ? 0.5 : 0.1)) return go(PASTE);
    if (o.state === 'block' && dist < 150 && ai.ok(CLIP) && r < 0.05) return go(CLIP); if ((c.rec > 0.1 || (o.state === 'ability' && !c.stance)) && dist > 130 && dist < 480 && ai.ok(SKIP) && r < 0.35) return go(SKIP);
    if (dist > 170 && dist < 540 && ai.ok(DRAG) && !c.threat && r < 0.13) return go(DRAG); if (dist > 110 && dist < 430 && ai.ok(SKIP) && r < 0.13) return go(SKIP); if (dist < 620 && ai.ok(CLIP) && f.onGround && r < 0.08) return go(CLIP); if (!f.onGround && f.y < -90 && dist < 260 && ai.ok(CLIP) && r < 0.12) return go(CLIP); return false;
  }

  // =====================================================================
  // HIM
  // =====================================================================
  const introKeys = [[0, K.type], [0.62, K.type], [0.66, K.glitch2], [0.74, K.glitch], [0.82, K.lean], [0.98, K.skid, E.out], [1.25, K.portrait], [1.5, K.idle]];
  const vicKeys = [[0, K.idle], [0.35, K.type], [1.0, K.type2], [1.3, K.portrait], [1.5, K.victory, E.out], [2.5, K.victory], [2.6, K.glitch], [2.68, K.victory], [3.2, K.wave], [4.2, K.wave], [4.5, K.idle]];
  const NULL_DEF = {
    id: 'null', name: 'NULL', title: 'The Ninth Seed', kanji: '欠', element: 'glitch', elementRGB: CYAN, ghostColor: 'rgb(0,214,255)', trailRGB: CYAN,
    bio: 'Every bracket has eight slots. NULL lives in the ninth: a fighter somebody started writing and never finished. Every different move he lands goes on his CLIPBOARD, up to four, and CTRL+V pastes a copy of him that does them all again. He\'s scared of being forgotten when the game closes.',
    unlock: { hint: 'Watch a match won by a hair: the winner left with 3% of their health or less. Something in the scoreboard doesn\'t add up.', when: (ev) => ev.type === 'match' && ev.hp > 0 && ev.hp <= 0.03 },
    style: { color: A.BODY, colorBack: A.BODY_B, glowRGB: CYAN, width: 6 }, colors: { main: '#cfcbe0', light: '#ffffff', dark: '#3b3a4a' },
    stats: { hp: 920, speed: 550, jump: 1090, toughness: 0.95 }, dash: { speed: 1500, dur: 0.15, cd: 0.5, air: 1 }, ai: { range: [60, 118], abilityRate: 0.9, retreat: 0.12, dashRate: 1.2, antiProj: 0, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.type, portrait: K.portrait, victory: K.victory, runArms: [0.9, 1.2, 1.3, 1.5] },
    combo, air, abilities, ultimate, K, decor: A.DECOR,
    overlay(ctx, f) {
      const g = f.pup.fx.glitch || 0, J = f.pup.J, B = pal(f); if (g > 0.3 && f.pup.alpha > 0.5) for (let i = 0; i < 3; i++) { const p = [J.head, J.hF, J.hB, J.fF, J.hip][(i + Math.floor(f.m.t * 10)) % 5]; ctx.fillStyle = i % 2 ? c3(B.cy) : c3(B.mg); ctx.fillRect(p.x + U.rand(-10, 10), p.y + U.rand(-10, 10), 6, 6); }
      if (f.state === 'intro' && f.st < 0.72) progress(ctx, f.x, f.y - 196, 120, f.st / 0.6, 'LOADING...', 1);
    },
    onDealHit(f, o, h) { const tag = h.tag; if (!tag || tag === 'echo') return; if (f.d && f.state === 'attack') f.d.landed = true; const T = f.nkT, a = tag === 'a1' && f._nkA ? 'a' + (f._nkA + 1) : tag; if (T && DO[a]) T.add(a, f.pup.J); },
    dashFx(f) { still(f, f.pup.J, 0.2, { a: 0.7 }); pixels(f.x, f.y - 50, 6, 180); Au().play('tick', 0.6); },
    jumpFx(f) { burst(f, f.x, f.y - 4, 44, { life: 0.2, w: 6 }); },
    ambient(f, dt) {
      if (!f.m || !f.maxHp) return; const m = f.m, o = f.opp, X = f.pup.fx; if (!f.nkT || f.nkT.dead || f.nkT.m !== m) { f.nkT = null; f.nkR = []; if (m.phase === 'fight' && o) { f.nkT = m.addEnt(new Tray(f)); if (f.nkT) f.nkT.m = m; } }
      if (f.state !== 'attack') f._nkA = 0; bounceUp(o); f.glT = (f.glT || 0) - dt; if (f.glT <= 0) { f.glT = U.rand(0.9, 2.8); X.glitch = 1; } X.glitch = max(0, (X.glitch || 0) - dt * 5); if (f.state === 'ability' || f.state === 'ult') X.glitch = max(X.glitch, 0.35);
      if (m.phase === 'fight' && f.state !== 'ult' && !(f.state === 'ability' && f.abI === UNDO)) { f.nkS = (f.nkS || 0) + dt; if (f.nkS >= 0.05) { f.nkS = 0; const L = f.nkR; L.push({ x: f.x, y: min(0, f.y), hp: f.hp, face: f.facing, pose: f.pup.pose.slice() }); if (L.length > KEEP) L.shift(); } }
      f.dmgMult = f === m.player ? 1 : SL.vsHuman(f) ? 0.8 : 0.85;
    },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp); if (!f.m) return; f.pup.alpha = t < 0.66 ? 0.001 : 1; const B = pal(f);
      if (f.at(0.02)) { Au().play('tick', 1); const x = f.x, y = f.y - 62; f.m.addEnt(new Bit(f, { life: 1.3, layer: 'back', draw(ctx, tt) { const o = E.outBack(min(1, tt / 0.14)), z = U.clamp((tt - 1.08) / 0.14, 0, 1), w = 150, h = 160; if (z >= 1) return; ctx.translate(x, y); ctx.scale(o, o * (1 - z * 0.98)); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-w / 2 + 7, -h / 2 + 8, w, h); ctx.fillStyle = B.hole; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.5; for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + (i * w) / 8, -h / 2); ctx.lineTo(-w / 2 + (i * w) / 8, h / 2); ctx.moveTo(-w / 2, -h / 2 + (i * h) / 8); ctx.lineTo(w / 2, -h / 2 + (i * h) / 8); ctx.stroke(); } if (tt < 0.66) { ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h * U.clamp(tt / 0.6, 0, 1)); ctx.clip(); ctx.setLineDash([5, 5]); SL.drawSil(ctx, shiftJ(f.pup.J, -x, -y), c3(B.cy), 3, 1); ctx.restore(); } ctx.fillStyle = B.bar; ctx.fillRect(-w / 2, -h / 2 - 18, w, 18); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.strokeRect(-w / 2, -h / 2 - 18, w, h + 18); ctx.fillStyle = '#ffffff'; ctx.font = MONO(12); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('null.exe', -w / 2 + 7, -h / 2 - 9); ctx.fillStyle = B.x; ctx.fillRect(w / 2 - 17, -h / 2 - 15, 12, 11); } })); }
      if (t < 0.62 && Math.floor(t * 9) !== Math.floor((t - 1 / 60) * 9)) Au().play('tick', 0.5, 1.3); if (f.at(0.68)) { pixels(f.x, f.y - 60, 22, 340); burst(f, f.x + f.facing * 20, f.y - 60, 110); Au().play('zap', 0.5, 1.3); X2(f); }
    },
    victory(f, tmp, t) {
      SL.samplePose(vicKeys, t % 5, tmp); if (!f.m || !f.at) return; if (f.at(0.35)) { const x = f.x, y = f.y - 190, nm = f.def.name; f.m.addEnt(new Bit(f, { life: 7, draw(ctx, tt, k) { ctx.globalAlpha = U.clamp((1 - k) * 8, 0, 1); progress(ctx, x, y, 150, tt / 1.0, tt < 1.05 ? 'SAVING...' : nm + ' SAVED', 1); } })); }
      if (t > 0.35 && t < 1.35 && Math.floor(t * 11) !== Math.floor((t - 1 / 60) * 11)) Au().play('tick', 0.4, 1.4); if (f.at(1.4)) { Au().play('chime', 0.6, 1.3); pixels(f.x, f.y - 190, 16, 300); }
    },
  };
  function X2(f) { f.pup.fx.glitch = 1; }

  SL.Roster = SL.Roster || [];
  SL.Roster.push(NULL_DEF);
  SL.NullKit = { K, CYAN, CYAN_HEX, MAG, MAG_HEX, BODY: A.BODY, BODY_B: A.BODY_B, pixels, tears, cloneJ, shiftJ, fringe, drawWindow, marquee, progress, dialog, hexRGB, Copy, Tray, Desk, DO, loose };
})();
