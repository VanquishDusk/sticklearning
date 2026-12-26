/* =====================================================================
   TETRA — The Fourfold
   A white stickman with one element in each limb: fire in the front arm,
   ice in the back arm, lightning in the front leg, stone in the back leg.

   FUSE: whatever she hits with is an element, always the same one, and
   she keeps hold of the last two that landed. FUSE puts them together,
   and all six pairs make something different:

     fire + ice    STEAM         a geyser, and they hang in it
     fire + volt   OVERLOAD      goes off three times
     fire + earth  MAGMA         a volcano, and a pool that throws them
     ice + volt    SUPERCONDUCT  stopped dead, wherever they are
     ice + earth   PERMAFROST    a wave of it, and she rides behind
     volt + earth  MAGNETIZE     from anywhere, to her

   Each new one draws a side of the pyramid at her feet. Three different
   ones and it's whole, and the next FUSE is THE FIFTH.

     the string  fire, ice, volt, earth    in the air  fire, volt, earth

   (The art's in tetra-art.js.)
   Unlock: win a HARD play-mode tournament as each of Flaris, Cryonyx, Volt and Grudu.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, E = U.ease, A = SL.TetraArt, { sin, cos, min, max, abs, PI, atan2, floor, round } = Math, TAU = PI * 2;
  const Au = () => SL.Audio, { pal, ORDER, key, Bit, swish, chunks, solid, ICON } = A;
  const W_RGB = '246,243,236', WHITE = '#f6f3ec', WHITE_B = '#dcd7cc';
  const LASH = 0, POUND = 1, WIRE = 2, FOOT = 3, FUSE = 4;
  const HURT = { hurt: 1, launched: 1, frozen: 1, dazed: 1, stone: 1 };
  const EL = {
    fire: { rgb: '242,106,27', hex: '#f26a1b', name: 'FIRE', el: 'fire', hero: 'flaris' }, ice: { rgb: '45,142,230', hex: '#2d8ee6', name: 'ICE', el: 'ice', hero: 'cryonyx' },
    volt: { rgb: '242,194,27', hex: '#f2c21b', name: 'VOLT', el: 'lightning', hero: 'volt' }, earth: { rgb: '79,138,46', hex: '#4f8a2e', name: 'EARTH', el: 'earth', hero: 'grudu' },
  };

  const K = Object.assign({
    idle: P(0.1, -0.05, 0.75, 1.5, 0.45, 1.4, 0.4, -0.5, -0.35, -0.3), idle2: P(0.16, 0.02, 0.9, 1.7, 0.55, 1.6, 0.5, -0.75, -0.42, -0.45),
    jab0: P(0.05, 0, 0.8, 1.9, 0.5, 1.8, 0.4, -0.4, -0.35, -0.2), jab1: P(0.3, 0.05, 1.62, 0.05, 0.6, 1.7, 0.55, -0.35, -0.5, -0.1),
    cross0: P(-0.1, -0.05, 0.6, 1.6, -0.6, 1.4, 0.4, -0.4, -0.4, -0.2), cross1: P(0.4, 0.1, 0.3, 1.4, 1.6, 0.05, 0.6, -0.4, -0.55, -0.1),
    palm0: P(-0.15, -0.1, -0.7, 1.6, 0.6, 1.4, 0.45, -0.4, -0.45, -0.2), palm1: P(0.3, 0.05, 1.62, -0.05, 0.3, 1.3, 0.65, -0.45, -0.55, -0.1),
    stomp0: P(-0.15, -0.15, 1.3, 1.3, 0.2, 1.1, 0.2, -0.2, 1.75, -2.1), stomp1: P(0.4, 0.25, 0.9, 0.9, 0.1, 0.9, 0.55, -0.4, 0.35, -0.15),
    airB: P(0.5, 0.3, 0.7, 0.0, 0.6, 0.1, 0.9, -1.2, 0.0, -0.8), cutin: P(-0.1, -0.3, 2.5, 0.3, 2.3, 0.4, 0.45, -0.35, -0.45, -0.2),
    charge: P(0.2, 0.1, -1.0, 1.2, -0.9, 1.1, 0.6, -0.8, -0.4, -0.5), portrait: P(0.05, -0.05, 0.7, 1.9, 0.5, 1.9, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.1, -0.25, 2.9, 0.1, 0.5, 1.4, 0.3, -0.3, -0.3, -0.2), float: P(0.0, -0.15, 1.9, 0.6, 1.8, 0.6, 0.9, -1.6, 0.5, -1.2),
    spread: P(-0.05, -0.3, 2.2, 0.1, 2.1, 0.1, 0.6, -0.2, -0.6, -0.2), bow: P(0.6, 0.4, 0.3, 0.6, -0.3, 0.6, 0.2, -0.15, -0.25, -0.1),
  }, A.K);

  // ---------------- the element: all four ----------------
  SL.Elements.tetra = {
    rgb: W_RGB, card: 'mote', sfx: 'chime',
    hit(x, y, p) { const Q = SL.Elements[EL[ORDER[(Math.random() * 4) | 0]].el]; if (Q && Q.hit) Q.hit(x, y, p * 0.7); },
    jump(x, y) { for (const k of ORDER) FX.add({ type: 'glow', x: x + U.rand(-14, 14), y, vy: -70, size: 14, size1: 2, life: 0.35, color: EL[k].rgb }); },
    mote(x, y, vx, vy) { FX.add({ type: 'glow', x, y, vx, vy, life: 0.4, size: 12, size1: 2, color: EL[U.pick(ORDER)].rgb }); },
  };
  function burst(k, x, y, p) { const Q = SL.Elements[EL[k].el]; if (Q && Q.hit) Q.hit(x, y, p); }
  const motes = (k, x, y, n, v) => A.motes(k, x, y, n, v);

  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const loose = (o) => !o.def.boss && !o.noStag, live = (o) => HURT[o.state] && o.hp > 0, seen = (o) => o.hp > 0 && !(o.kv && o.kv.hide);
  const human = (f) => !!(f.m && f === f.m.player), cpu = (f) => !!(f.ctrl && f.ctrl.L && !human(f)), soft = (f) => SL.vsHuman(f);
  const hitAt = (f, x, y, hw, hh, o) => f.hitbox(Object.assign({ attach: null, flip: false, x, y, hw, hh, life: 0.07, clash: false }, o));
  const things = (f, C) => (f.m ? f.m.ents.filter((e) => e instanceof C && e.f === f && !e.dead) : []);
  const readyT = (f, a, b) => (soft(f) ? b : a);
  const landed = (f) => { if (f.d && (f.state === 'attack' || f.state === 'ability')) f.d.landed = true; };
  const edge = (f, x, r) => U.clamp(x, r, f.m.arena.width - r);
  /** straight at them, no two ways about it (an entity of hers got them, not her fist) */
  const strike = (f, o, h) => { const c = o.center(); return o.takeHit(Object.assign({ clash: false, element: 'tetra', x: f.x, kbDir: U.sign(o.x - f.x) || f.facing, stun: 0.5 }, h), f, c.x, c.y); };

  // =====================================================================
  // ANYTHING INTO ANYTHING
  // =====================================================================
  const stop = (f) => { if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, f.m); f.armor = 0; f.grav = 1; f.pup.trailOn = null; f.pup.alpha = 1; };
  function chain(f, minT) {
    if (!f.d || !f.d.landed || f.st < (minT || 0.05)) return false; const m = f.m; if (!f.buf && cpu(f)) cpuChain(f); const b = f.buf; if (!b) return false;
    if (b.a === 'jump') { f.buf = null; stop(f); f.onGround = false; f.plat = null; f.vy = -f.def.stats.jump * 0.94; f.jumps = max(0, (f.maxJumps || 2) - 1); f.setState('air', true); FX.dust(f.x, f.y, 4); return true; }
    if (b.a === 'ab' && f.cds[b.i] <= 0 && f.abilityOK(b.i) && !(f.state === 'ability' && f.abI === b.i)) { f.buf = null; stop(f); f.startAbility(b.i); return true; }
    if (b.a === 'atk' && f.state === 'ability') { f.buf = null; stop(f); f.setState(f.onGround ? 'idle' : 'air', true); f.startAttack(0); return true; }
    if (b.a === 'dash' && f.dashCd <= 0 && (f.onGround || f.airDashes > 0) && f.state === 'ability') { f.buf = null; stop(f); f.startDash(); return true; }
    if (b.a === 'ult' && f.canUlt()) { f.buf = null; stop(f); m.startUlt(f); return true; }
    return false;
  }
  /** the CPU likes a pair it hasn't made yet */
  function cpuChain(f) {
    const o = f.opp, L = f.ctrl.L, C = f.core; if (!C || !live(o) || Math.random() > (L.abil || 0.7) * 0.095) return; const dist = abs(o.x - f.x), high = f.y - o.y, ab = (i) => { f.buf = { a: 'ab', i, t: 0.1 }; }, ok = (i) => f.cds[i] <= 0 && f.abilityOK(i) && !(f.state === 'ability' && f.abI === i), id = C.next();
    if (ok(FUSE) && dist < 430 && (C.hot || (id && !C.done[id]) || (id && Math.random() < 0.15))) { if (Math.random() < 0.5) return ab(FUSE); }
    const q = [], want = (k) => !C.b || (k !== C.b && !C.done[key(k, C.b)]); for (const [i, k, r, h] of [[LASH, 'fire', 400, 220], [POUND, 'ice', 320, 200], [WIRE, 'volt', 460, 330], [FOOT, 'earth', 260, 330]]) if (ok(i) && dist < r && high < h && (i !== POUND || f.onGround || dist < 130)) { q.push(i); if (want(k)) q.push(i, i); }
    if (o.state === 'launched' && f.onGround && dist < 170 && high < 280 && f.state === 'attack' && Math.random() < 0.55) { f.buf = { a: 'jump', t: 0.1 }; return; } if (dist < 125 && f.state === 'ability' && Math.random() < 0.6) { f.buf = { a: 'atk', t: 0.1 }; return; } if (q.length && Math.random() < 0.8) ab(U.pick(q));
  }

  // =====================================================================
  // THE PYRAMID AT HER FEET
  // =====================================================================
  const NAME = { 'fire+ice': 'STEAM', 'fire+volt': 'OVERLOAD', 'earth+fire': 'MAGMA', 'ice+volt': 'SUPERCONDUCT', 'earth+ice': 'PERMAFROST', 'earth+volt': 'MAGNETIZE' };
  class Core {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; this.a = null; this.b = null; this.done = {}; this.n = 0; this.hot = false; this.idle = 0; this.x = f.x; this.al = 0; this.pop = 0; this.fly = []; }
    next() { return this.a && this.b ? key(this.a, this.b) : null; }
    /** one of hers has landed */
    land(k, x, y) { this.idle = 0; this.f.pup.fx.st = k; if (k === this.b) return; this.a = this.b; this.b = k; this.pop = 1; this.fly.push({ k, x, y, t: 0 }); if (this.fly.length > 5) this.fly.shift(); const id = this.next(); Au().play('chime', id && !this.done[id] ? 0.4 : 0.2); }
    /** put them together. What have we got? */
    spend() { const id = this.next(), hot = this.hot; this.idle = 0; this.pop = 1; if (hot) { this.a = this.b = null; this.done = {}; this.n = 0; this.hot = false; return 'fifth'; } if (!id) return null; this.a = this.b = null; this.again = !!this.done[id]; return id; }
    /** it worked: that's a side */
    draws(id) { if (this.done[id] || this.hot) return; this.done[id] = 1; this.n++; if (this.n >= 3) { this.hot = true; const f = this.f; say(f.x, f.y - 186, 'WHOLE', '#ffffff', 32); Au().play('chime', 1); Au().play('charge', 0.5); f.cds[FUSE] = min(f.cds[FUSE], 0.25); for (const k of ORDER) motes(k, f.x, f.y - 60, 4, 260); } }
    update(dt, m) {
      m = m || this.f.m; const f = this.f; this.t += dt; this.x = U.damp(this.x, f.x, 14, dt); this.al = U.damp(this.al, m.phase === 'fight' && f.hp > 0 ? 1 : 0, 12, dt); this.pop = max(0, this.pop - dt * 4); for (const q of this.fly) q.t += dt / 0.22; this.fly = this.fly.filter((q) => q.t < 1); f.pup.fx.hot = this.hot; if (m.phase !== 'fight') return;
      if (this.b || this.n) { this.idle += dt; const K0 = soft(f) ? 7 : 10; if (this.idle > K0 && this.b) { this.a = this.b = null; } if (this.idle > K0 + 5) { this.done = {}; this.n = 0; this.hot = false; this.idle = 0; } }
    }
    draw(ctx) {
      const f = this.f, B = pal(f); if (this.al < 0.03) return; const lit = {}; if (this.a) lit[this.a] = 1; if (this.b) lit[this.b] = 1; const id = this.next(), r = 19 * (1 + this.pop * 0.22) * (this.hot ? 1.08 + 0.05 * sin(this.t * 8) : 1), y = 32, x = round(this.x); ctx.save(); ctx.globalAlpha = this.al;
      for (const q of this.fly) { const u = E.in(q.t), px = U.lerp(q.x, x, u), py = U.lerp(q.y, y, u) - 50 * sin(u * PI); A.diamond(ctx, px, py, 9 * (1 - u * 0.3), B[q.k][1], B.line, 3); }
      const name = this.hot ? 'THE FIFTH' : id ? NAME[id] : ''; let ox = 0; if (name) { ctx.font = '700 17px "Rajdhani", sans-serif'; ox = -(ctx.measureText(name).width + 12) / 2; } solid(ctx, x + ox, y - 1, r, this.t * (this.hot ? 3.4 : 1.1), B, { lit, done: this.done, hot: this.hot, next: id });
      if (name) { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const tx = x + ox + 28; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = B.line; ctx.strokeText(name, tx, y + 1); if (this.hot) ctx.fillStyle = '#ffffff'; else { const [p, q] = id.split('+'), g = ctx.createLinearGradient(tx, 0, tx - ox * 2 - 12, 0); g.addColorStop(0.1, U.mix(B[p][1], '#ffffff', 0.35)); g.addColorStop(0.9, U.mix(B[q][1], '#ffffff', 0.35)); ctx.fillStyle = g; } if (id && this.done[id] && !this.hot) ctx.globalAlpha *= 0.55; ctx.fillText(name, tx, y + 1); } ctx.restore();
    }
  }

  // =====================================================================
  // THE STRING: one limb each
  // =====================================================================
  const early = (f, t) => { if (t > 0.06) chain(f, 0.06); };
  const combo = [
    { dur: 0.27, cancel: 0.13, lunge: 80, keys: [[0, K.s1w], [0.05, K.s1, E.out], [0.16, K.s1], [0.27, K.idle]], hits: [{ t: 0.045, life: 0.07, ox: 62, oy: -78, hw: 56, hh: 40, dmg: 9, kb: [100, -20], stun: 0.36, tet: 'fire', burn: 0.6, element: 'fire' }], fx(f, t) { if (f.at(0.03)) { swish(f, 'fire', f.x + 14 * f.facing, f.y - 74, 58, -2.1, 0.35, { flat: 0.5, s: 0.95 }); Au().play('fire', 0.35); } early(f, t); } },
    { dur: 0.31, cancel: 0.15, lunge: 95, keys: [[0, K.s2w], [0.06, K.s2, E.out], [0.19, K.s2], [0.31, K.idle]], hits: [{ t: 0.055, life: 0.07, ox: 66, oy: -78, hw: 58, hh: 42, dmg: 10, kb: [120, -20], stun: 0.38, tet: 'ice', chill: 0.6, element: 'ice' }], fx(f, t) { if (f.at(0.045)) { swish(f, 'ice', f.x + 16 * f.facing, f.y - 78, 64, 1.7, -0.4, { flat: 0.55, s: 1 }); Au().play('shard', 0.5); Au().play('whoosh', 0.5); } early(f, t); } },
    { dur: 0.36, cancel: 0.2, lunge: 125, keys: [[0, K.s3w], [0.07, K.s3w], [0.1, K.s3, E.out], [0.24, K.s3], [0.36, K.idle]], hits: [{ t: 0.09, life: 0.07, ox: 74, oy: -70, hw: 64, hh: 46, dmg: 12, kb: [170, -40], stun: 0.44, tet: 'volt', shock: 0.6, element: 'lightning' }], fx(f, t) { if (f.at(0.08)) { swish(f, 'volt', f.x + 6 * f.facing, f.y - 58, 88, 1.35, -0.45, { s: 1 }); Au().play('zap', 0.5); Au().play('whoosh', 0.6); } early(f, t); } },
    { dur: 0.46, cancel: 0.26, lunge: 85, keys: [[0, K.s4w], [0.1, K.s4w], [0.15, K.s4, E.out], [0.32, K.s4], [0.46, K.idle]], hits: [{ t: 0.13, life: 0.09, ox: 58, oy: -92, hw: 66, hh: 90, dmg: 16, kb: [60, -950], launch: true, heavy: true, tet: 'earth', element: 'earth' }], fx(f, t) { if (f.at(0.12)) { swish(f, 'earth', f.x + 4 * f.facing, f.y - 66, 112, 1.5, -1.7, { s: 1.45, life: 0.36 }); Au().play('rock', 0.7); Au().play('whoosh', 0.8); f.m.cam.shake(4); } if (t > 0.17) early(f, t); } },
  ];
  const AIRK = [[[0, K.a1w], [0.05, K.a1, E.out], [0.36, K.a1]], [[0, K.a1], [0.05, K.a2, E.out], [0.36, K.a2]], [[0, K.a3w], [0.07, K.a3w], [0.11, K.a3, E.out], [0.36, K.a3]]], AIRE = ['fire', 'volt', 'earth'];
  const down = (f, o, v) => { if (!loose(o)) return; o.vy = v || 1650; o.vx = f.facing * 80; o.bounced = false; if (o.state === 'launched') o._ttB = f; f.m.cam.shake(6); };
  const AIRH = { t: 0.055, life: 0.07, ox: 54, oy: -56, hw: 68, hh: 68, dmg: 9, kb: [50, -430], stun: 0.4, tet: 'air', onHit(tg, res, h) { const f = h.owner; if (res !== 'hit' || (f._ttA || 0) < 2 || f._ttS) return; f._ttS = true; down(f, tg); } };
  const air = {
    dur: 0.36, cancel: 0.18, grav: 0.3, keys: AIRK[0], hits: [AIRH],
    fx(f, t) {
      const n = f._ttA || 0; f.keys(AIRK[n], t, 200); if (f.at(0.045)) { const D = f.facing; if (n === 0) swish(f, 'fire', f.x + 12 * D, f.y - 60, 74, -2.1, 0.7, { s: 1 }); else if (n === 1) swish(f, 'volt', f.x + 10 * D, f.y - 50, 84, 1.6, -0.9, { s: 1 }); else swish(f, 'earth', f.x + 8 * D, f.y - 58, 98, -2.2, 1.35, { s: 1.4, life: 0.32 }); Au().play(['fire', 'zap', 'rock'][n], 0.5); }
      const o = f.opp, gap = (o.x - f.x) * f.facing; if (gap > 70) f.vx = f.facing * min(300, (gap - 70) * 8); if (f.d.landed && o.state === 'launched') { const up = f.y - o.y; f.vy = up > 40 ? max(-460, -up * 6) : min(f.vy, 24); }
      if (t >= 0.14 && t < 0.34 && f.d.landed) { if (f.buf && f.buf.a === 'atk' && n < 2) { f.buf = null; f._ttA = n + 1; f.startAttack(0); return; } if (cpu(f) && !f.buf && n < 2 && Math.random() < 0.22) { f._ttA = n + 1; f.startAttack(0); return; } if (chain(f, 0.1)) f.atkAir = false; }
    },
  };
  /** straight down, and straight back up again */
  function spring(f, o) { if (!o || o._ttB !== f) return; if (o.state !== 'launched') { if (o.state !== 'ko') o._ttB = null; } else if (o.bounced && o.vy < 0) { o._ttB = null; o.vy = -840; o.vx *= 0.6; FX.dust(o.x, 0, 10); FX.decal(o.x, 0, 60, 'crack', 4); chunks(f, 'earth', o.x, -8, 6, 460, { a: -PI / 2, spread: 1 }); f.m.cam.shake(6); Au().play('heavy', 0.6); } }

  // =====================================================================
  // WHAT SHE LEAVES LYING ABOUT
  // =====================================================================
  /** the ice she's stood up. It'll take a knock: one */
  class Crystal {
    constructor(f, x, h) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.x = x; this.t = 0; this.h = h || 128; this.life = soft(f) ? 4 : 6; this.seen = new Set(); for (const q of things(f, Crystal)) q.smash(0, true); }
    smash(D, quiet) { if (this.dead) return; this.dead = true; const f = this.f; chunks(f, 'ice', this.x, -60, quiet ? 6 : 13, quiet ? 260 : 620, { h: 50, a: D ? (D > 0 ? -0.35 : PI + 0.35) : undefined, spread: 0.7 }); if (!quiet) { Au().play('shatter', 0.8); f.m.cam.shake(5); } }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp; this.t += dt; if (m.phase !== 'fight' || this.t > this.life) { this.smash(0, true); return; } if (this.t < 0.12) return;
      // somebody thrown into it goes through it, and comes back
      if (o.state === 'launched' && loose(o) && seen(o) && o.inv <= 0 && abs(o.vx) > 230 && abs(o.x - this.x) < 46 && o.y > -this.h - 42 && U.sign(this.x - (o.x - o.vx * 0.05)) === U.sign(o.vx)) { const D = -U.sign(o.vx); this.smash(-D); if (strike(f, o, { dmg: 9, kb: [230, -680], kbDir: D, launch: true, tet: 'ice', chill: 1, unblockable: true, element: 'ice', x: this.x }) === 'hit') m.hitstop = max(m.hitstop, 0.05); return; }
      for (const h of m.hitboxes) { if (h.dead || h.owner !== f || !h.dmg || this.seen.has(h) || h.tag === 'pound') continue; if (abs(h.x - this.x) < h.hw + 30 && h.y + h.hh > -this.h) { this.seen.add(h); this.shards(U.sign(this.x - f.x) || f.facing); return; } }
    }
    /** or she can kick it at them */
    shards(D) { const f = this.f; this.smash(D); landed(f); f.m.addEnt(new Shards(f, this.x + D * 20, D)); }
    draw(ctx) { const u = this.t < 0.09 ? E.outBack(this.t / 0.09) : 1, left = this.life - this.t; ctx.save(); if (left < 0.5) ctx.globalAlpha = left / 0.5; A.crystal(ctx, this.x, this.h * u, pal(this.f), left < 1.6); ctx.restore(); }
  }
  class Shards {
    constructor(f, x, D) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.D = D; this.t = 0; this.hit = false; this.q = [-0.22, -0.08, 0.04, 0.14, -0.4].map((a, i) => ({ x, y: -30 - i * 20, vx: D * cos(a) * (1150 + i * 60), vy: sin(a) * 1100 })); Au().play('ice', 0.7); }
    update(dt, m) { m = m || this.f.m; const f = this.f, o = f.opp; this.t += dt; if (this.t > 0.42 || m.phase !== 'fight') { this.dead = true; return; } for (const q of this.q) { q.x += q.vx * dt; q.y = min(-6, q.y + q.vy * dt); if (!this.hit && seen(o) && abs(q.x - o.x) < 40 && abs(q.y - (o.y - 58)) < 74) { this.hit = true; strike(f, o, { dmg: 12, kb: [140, -640], kbDir: this.D, launch: true, tet: 'ice', chill: 1.4, element: 'ice', x: q.x - this.D * 30 }); chunks(f, 'ice', q.x, q.y, 6, 380); } } }
    draw(ctx) { const B = pal(this.f), g = min(1, (0.42 - this.t) * 8); ctx.globalAlpha = g; for (const q of this.q) { const a = atan2(q.vy, q.vx); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(a); A.path(ctx, [[-26, -8], [14, -7], [30, 0], [14, 7], [-26, 8], [-16, 0]]); A.inked(ctx, B.ice[1], B, 3.5); A.path(ctx, [[-20, -6], [13, -5], [24, -1], [-14, -1]]); ctx.fillStyle = B.ice[2]; ctx.fill(); ctx.restore(); } ctx.globalAlpha = 1; }
  }
  /** what's left of the volcano. It's still going */
  class Pool {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.x = x; this.t = 0; this.life = soft(f) ? 2.6 : 3.8; this.n = soft(f) ? 1 : 2; this.tick = 0.7; this.pop = 0; for (const q of things(f, Pool)) q.life = min(q.life, q.t + 0.3); }
    update(dt, m) { m = m || this.f.m; const f = this.f, o = f.opp; this.t += dt; this.tick -= dt; this.pop = max(0, this.pop - dt * 4); if (this.t > this.life || m.phase !== 'fight') { this.dead = true; return; } if (!seen(o) || abs(o.x - this.x) > 92 || this.t < 0.3) return; if (o.state === 'launched' && loose(o) && o.inv <= 0 && o.vy > 0 && o.y > -34 && this.n > 0) { this.n--; this.pop = 1; o._ttB = null; strike(f, o, { dmg: 6, kb: [30, -800], launch: true, burn: 1.2, tet: 'fire', element: 'fire', unblockable: true, x: this.x }); chunks(f, 'fire', o.x, -14, 7, 460, { a: -PI / 2 }); Au().play('fire', 0.7); } else if (this.tick <= 0 && o.y > -8 && !live(o)) { this.tick = 0.4; o.takeHit({ dmg: 4, chip: true, burn: 1, clash: false, element: 'fire', x: this.x }, f, o.x, -14); } }
    draw(ctx) { const B = pal(this.f), t = this.t, u = min(1, t / 0.15) * min(1, (this.life - t) / 0.4), C = B.fire, w = 94 * u; if (w < 2) return; ctx.beginPath(); ctx.ellipse(this.x, 3, w + 12, 13, 0, 0, TAU); A.inked(ctx, B.rock[0], B, 4); ctx.beginPath(); ctx.ellipse(this.x, 1, w, 9, 0, 0, TAU); ctx.fillStyle = C[0]; ctx.fill(); ctx.beginPath(); ctx.ellipse(this.x, 0, w * 0.86, 6, 0, 0, TAU); ctx.fillStyle = C[1]; ctx.fill(); for (let i = 0; i < 4; i++) { const v = (t * 1.1 + i * 0.27) % 1, x = this.x + sin(i * 2.4 + floor(t * 1.1 + i * 0.27) * 1.7) * w * 0.7; ctx.beginPath(); ctx.arc(x, -3 - v * 5, 9 * sin(v * PI) + 0.1, PI, TAU); ctx.closePath(); A.inked(ctx, C[2], B, 2.5); } if (this.pop > 0) for (let i = -2; i < 3; i++) A.flame(ctx, this.x + i * 30, 2, (60 - abs(i) * 14) * this.pop, t, B, i); }
  }

  // =====================================================================
  // TWO OF THEM AT ONCE
  // =====================================================================
  const T0 = 0.05;
  /** hold somebody where they are for a moment, for something bigger */
  const pin = (o, x, y) => { o.x = x; o.y = y; o.vx = o.vy = 0; o.onGround = false; o.plat = null; };
  const MADE = {
    // up they go, and they don't come down for a bit
    'fire+ice'(f, m, x, k) {
      const o = f.opp, B = pal(f); x = edge(f, x, 60); Au().play('hiss', 1); Au().play('rock', 0.4); m.cam.shake(7); FX.dust(x, 0, 12); hitAt(f, x, -170, 74, 190, { dmg: round(17 * k), kb: [20, -1000], launch: true, heavy: true, life: 0.12, tag: 'fuse', element: 'fire', onHit(tg, r) { if (r !== 'hit') return; tg.blind = max(tg.blind || 0, soft(f) ? 0.6 : 1.2); if (loose(tg)) tg._ttH = { f, t: soft(f) ? 0.25 : 0.7 }; } });
      m.addEnt(new Bit(f, { life: 1, layer: 'front', draw(ctx, t, q) { const up = E.out(min(1, t / 0.14)), H = 430 * up, g = 1 - U.clamp((q - 0.55) / 0.45, 0, 1), Q = []; for (let i = 0; i < 11; i++) { const u = (i / 11 + t * 1.6) % 1; Q.push([x + sin(i * 2.1 + t * 7) * (16 + u * 34), -u * H, (24 + u * 34) * g * min(1, 0.4 + up)]); } for (let i = -2; i < 3; i++) Q.push([x + i * 28, -6, 24 * g]); ctx.globalAlpha = 0.95; A.path(ctx, [[x - 30 * g, 2], [x - 20 * g, -H * 0.8], [x + 20 * g, -H * 0.8], [x + 30 * g, 2]]); A.inked(ctx, '#eef3fa', B, 4); A.puffs(ctx, Q.filter((p) => p[2] > 2), B); for (const [s, c] of [[-1, 'fire'], [1, 'ice']]) { ctx.beginPath(); for (let j = 0; j <= 20; j++) { const y = (-j / 20) * H, px = x + s * sin(j * 0.62 + t * 16) * 34 * g; if (j) ctx.lineTo(px, y); else ctx.moveTo(px, y); } A.stroke(ctx, B.line, 11 * g + 1); A.stroke(ctx, B[c][1], 6 * g + 0.5); } } }));
      if (o) o._ttB = null;
    },
    // once, twice, and then properly
    'fire+volt'(f, m, x, k) {
      const o = f.opp, B = pal(f), c = o.center(), near = abs(o.x - x) < 90, at = { x, y: near ? c.y : f.y - 70 }; [0, 0.13, 0.27].forEach((T, i) => m.addEnt(new Later(f, T, () => {
        const q = o.center(); if (abs(q.x - at.x) < 230) { at.x = q.x; at.y = q.y; } const last = i === 2, R = last ? 128 : 66; hitAt(f, at.x, at.y, R, R, { dmg: round([8, 8, 17][i] * k), kb: last ? [330, -820] : [0, -250], launch: last || !o.onGround, heavy: last, stun: 0.5, noCombo: i === 1, kbDir: U.sign(at.x - f.x) || f.facing, tag: 'fuse', element: last ? 'fire' : 'lightning' }); m.cam.shake(last ? 13 : 5); Au().play(last ? 'boom' : 'zap', last ? 1 : 0.7); chunks(f, 'volt', at.x, at.y, last ? 8 : 3, last ? 760 : 420, { life: 0.4 }); if (last) chunks(f, 'fire', at.x, at.y, 9, 620, { life: 0.5 });
        const X = at.x, Y = at.y, sd = Math.random() * 40; m.addEnt(new Bit(f, { life: last ? 0.42 : 0.17, draw(ctx, t, q2) { const u = E.out(min(1, t / 0.07)), g = 1 - U.clamp((q2 - 0.35) / 0.65, 0, 1); ctx.translate(X, Y); ctx.rotate(sd + q2 * 0.3); const star = (r, n, dp) => { const S = []; for (let j = 0; j < n * 2; j++) { const a = (j / (n * 2)) * TAU, z = r * (j % 2 ? dp : 0.8 + 0.4 * A.hash(sd + j)); S.push([cos(a) * z, sin(a) * z]); } A.path(ctx, S); }; const r = R * 1.35 * u * (0.25 + 0.75 * g); star(r, last ? 12 : 8, 0.62); A.inked(ctx, B.fire[1], B, 6); star(r * 0.74, last ? 11 : 7, 0.6); ctx.fillStyle = B.volt[1]; ctx.fill(); star(r * 0.45, 7, 0.62); ctx.fillStyle = '#ffffff'; ctx.fill(); if (last) for (let j = 0; j < 5; j++) { const a = (j / 5) * TAU + sd; A.bolt(ctx, A.zig(cos(a) * r * 0.6, sin(a) * r * 0.6, cos(a) * r * 1.65, sin(a) * r * 1.65, 16, sd + j + floor(t * 24), 34), 5 * g + 0.5, B); } } }));
      })));
    },
    // it was always down there
    'earth+fire'(f, m, x, k) {
      const B = pal(f); x = edge(f, x, 110); Au().play('quake', 0.7); Au().play('fire', 0.9); m.cam.shake(10); hitAt(f, x, -80, 96, 104, { dmg: round(22 * k), kb: [30, -900], launch: true, heavy: true, guardBreak: true, burn: 2, life: 0.1, tag: 'fuse', element: 'fire' }); m.addEnt(new Pool(f, x)); chunks(f, 'earth', x, -60, 9, 820, { a: -PI / 2, spread: 0.9, s: 1.3, life: 0.9 });
      const L = []; for (let i = 0; i < 9; i++) L.push({ x, y: -100, vx: U.rand(-330, 330), vy: U.rand(-1050, -600), r: U.rand(9, 16) }); m.addEnt(new Bit(f, { life: 0.95, layer: 'back', step(dt) { for (const q of L) { q.vy += 2300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > -4 && !q.d) { q.d = 1; FX.fireBurst(q.x, -4, 2, 120, 0.5); } } }, draw(ctx, t, q) { const u = t < 0.09 ? E.outBack(t / 0.09) : q > 0.6 ? 1 - (q - 0.6) / 0.4 : 1, H = 112 * u; A.path(ctx, [[x - 104, 4], [x - 58, -H * 0.55], [x - 30, -H], [x - 10, -H + 9], [x + 12, -H + 4], [x + 32, -H], [x + 62, -H * 0.5], [x + 104, 4]]); A.inked(ctx, B.rock[0], B, 5); A.path(ctx, [[x - 28, -H + 2], [x + 30, -H + 2], [x + 20, -H * 0.62], [x + 32, -H * 0.3], [x + 12, 0], [x - 10, 0], [x + 2, -H * 0.36], [x - 16, -H * 0.6]]); A.inked(ctx, B.fire[1], B, 4); if (q < 0.62) for (let i = -1; i < 2; i++) A.flame(ctx, x + i * 17, -H + 10, (i ? 120 : 210) * (1 - q * 1.4) * u, t, B, i * 2); for (const p of L) if (!p.d) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); A.inked(ctx, B.fire[1], B, 3.5); ctx.beginPath(); ctx.arc(p.x - 2, p.y - 2, p.r * 0.5, 0, TAU); ctx.fillStyle = B.fire[2]; ctx.fill(); } } }));
    },
    // no resistance whatever
    'ice+volt'(f, m, x, k) {
      const o = f.opp, B = pal(f), c = o.center(), near = abs(o.x - x) < 90, X = near ? o.x : x, Y = near ? c.y : f.y - 66; Au().play('freeze', 1); Au().play('crackle', 0.8); m.cam.shake(6); m.addEnt(new Hold(f, soft(f) ? 0.7 : 1.35)); hitAt(f, X, Y, 104, 104, { dmg: round(15 * k), kb: [0, 0], freeze: soft(f) ? 0.7 : 1.35, shock: 1.4, life: 0.09, tag: 'fuse', element: 'ice' }); chunks(f, 'ice', X, Y, 8, 420);
      m.addEnt(new Bit(f, { life: soft(f) ? 0.7 : 1.1, draw(ctx, t, q) { const u = E.outBack(min(1, t / 0.12)), g = 1 - U.clamp((q - 0.75) / 0.25, 0, 1), P0 = o.state === 'frozen' ? o.center() : { x: X, y: Y }; ctx.globalAlpha = g; ctx.translate(P0.x, P0.y); for (const [r, w, D] of [[92, 1, 1], [70, 0.7, -1]]) { const S = []; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + t * D * 1.5; S.push([cos(a) * r * u, sin(a) * r * u]); } A.path(ctx, S); A.stroke(ctx, B.line, 13 * w); A.stroke(ctx, B.ice[1], 8 * w); A.stroke(ctx, B.ice[2], 3 * w); if (D > 0) S.forEach((s, i) => { const n = S[(i + 1) % 6]; if ((i + floor(t * 9)) % 3 === 0) A.bolt(ctx, A.zig(s[0], s[1], n[0], n[1], 11, i + floor(t * 9), 22), 3.4, B); A.diamond(ctx, s[0], s[1], 13, B.ice[2], B.line, 3); }); } } }));
    },
    // down the hill, and her after it
    'earth+ice'(f, m, x, k) { Au().play('quake', 0.8); Au().play('ice', 0.9); m.addEnt(new Slide(f, k)); },
    // everything sticks to her in the end
    'earth+volt'(f, m, x, k) {
      const o = f.opp, B = pal(f), D = U.sign(o.x - f.x) || f.facing, gap = abs(o.x - f.x), c = o.center(); Au().play('zap', 0.9); Au().play('whirr', 0.8); m.cam.shake(6); const lim = soft(f) ? 520 : 900; f.facing = D;
      let r = null; if (seen(o) && gap < lim) r = strike(f, o, { dmg: round(9 * k), kb: loose(o) ? [U.clamp((gap - 70) / 0.3, 60, 2600), -330] : [60, -30], kbDir: -D, launch: loose(o), tag: 'fuse', shock: 1.2, element: 'lightning', x: f.x }); const cx = c.x, cy = c.y, Q = []; for (let i = 0; i < 9; i++) { const a = Math.random() * TAU; Q.push({ a, d: U.rand(170, 330), r: U.rand(10, 20) }); }
      m.addEnt(new Bit(f, { life: 0.5, draw(ctx, t, q) { const h = f.pup.J.hF, u = min(1, t / 0.24), g = 1 - U.clamp((q - 0.5) / 0.5, 0, 1); for (let i = 0; i < 4; i++) { const s = (i - 1.5) * 64 * (1 - u * 0.5); ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.quadraticCurveTo((h.x + cx) / 2, (h.y + cy) / 2 + s * 2, U.lerp(cx, h.x, u * 0.8), U.lerp(cy, h.y, u * 0.8) + s * 0.4); A.stroke(ctx, B.line, 7 * g + 0.5); A.stroke(ctx, i % 2 ? B.volt[1] : B.earth[2], 3.4 * g + 0.4); } } }));
      if (r === 'hit') m.addEnt(new Later(f, 0.27, () => { if (!live(o)) return; const q = o.center(); if (abs(q.x - f.x) > 260) return; strike(f, o, { dmg: round(15 * k), kb: [30, -760], kbDir: D, launch: true, heavy: true, tag: 'fuse', element: 'earth', unblockable: true }); m.cam.shake(9); Au().play('rock', 1); chunks(f, 'earth', q.x, q.y, 10, 620, { s: 1.2 }); }));
      m.addEnt(new Bit(f, { life: 0.27, draw(ctx, t, q) { if (r !== 'hit') return; const p = o.center(), u = E.in(q); for (const z of Q) A.lump(ctx, p.x + cos(z.a) * U.lerp(z.d, 26, u), p.y + sin(z.a) * U.lerp(z.d, 30, u), z.r, t * 9 + z.a, B, z.r); } }));
    },
    // and the one that isn't any of them
    fifth(f, m, x) { m.addEnt(new Fifth(f, x)); },
  };
  class Later { constructor(f, T, fn) { this.kind = 'fx'; this.layer = 'front'; this.dead = false; this.f = f; this.t = 0; this.T = T; this.fn = fn; } update(dt, m) { m = m || this.f.m; this.t += dt; if (m.phase !== 'fight') { this.dead = true; return; } if (this.t >= this.T) { this.dead = true; this.fn(); } } draw() {} }
  /** frozen in the middle of the air is still in the middle of the air */
  class Hold { constructor(f, T) { this.kind = 'fx'; this.layer = 'front'; this.dead = false; this.f = f; this.t = 0; this.T = T; this.y = null; } update(dt) { this.t += dt; const o = this.f.opp; if (this.t > this.T || (this.t > 0.15 && o.state !== 'frozen')) { this.dead = true; return; } if (o.state === 'frozen') { if (this.y === null) this.y = o.y; if (this.y < -10) { o.y = this.y; o.vy = 0; o.vx = 0; o.onGround = false; } } } draw() {} }
  /** a hill, on its way past */
  class Slide {
    constructor(f, k) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.k = k; this.D = f.facing; this.x0 = f.x + this.D * 40; this.x = this.x0; this.t = 0; this.T = 0.36; this.p = []; this.on = false; this.end = false; f._ttR = this; }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp, D = this.D, W = m.arena.width; this.t += dt; if (m.phase !== 'fight') this.end = true;
      if (!this.end) {
        this.x = U.clamp(this.x + D * 1500 * dt, 50, W - 50); if (!this.p.length || abs(this.x - this.p[this.p.length - 1].x) > 66) { this.p.push({ x: this.x, t: 0, h: 74 + this.p.length * 9, i: this.p.length }); Au().play('shard', 0.4); FX.dust(this.x, 0, 3); m.cam.shake(3); }
        if (!this.on && seen(o) && (o.x - this.x) * D < 46 && (o.x - this.x0) * D > -60 && o.y > -190) { const r = strike(f, o, { dmg: round(12 * this.k), kb: [500, -340], kbDir: D, launch: true, chill: 1.4, tag: 'fuse', element: 'ice', x: this.x - D * 40 }); this.on = true; this.hold = r === 'hit' && loose(o); }
        if (this.hold && o.state === 'launched') pin(o, edge(f, this.x + D * 34, 34), U.damp(o.y, -92, 14, dt));
        if (this.t >= this.T || this.x <= 51 || this.x >= W - 51) { this.end = true; this.t1 = this.t; this.p.push({ x: this.x + D * 20, t: 0, h: 212, i: 9 }); m.cam.shake(10); Au().play('rock', 1); Au().play('shatter', 0.6); if (this.hold ? o.state === 'launched' : abs(o.x - this.x) < 90 && seen(o) && o.y > -200) strike(f, o, { dmg: round(13 * this.k), kb: [60, -940], kbDir: D, launch: true, heavy: true, unblockable: !!this.hold, tag: 'fuse', element: 'earth', x: this.x - D * 30 }); chunks(f, 'ice', this.x, -80, 8, 560); chunks(f, 'earth', this.x, -30, 5, 520); }
      } for (const q of this.p) q.t += dt; if (this.end && this.t > (this.t1 || 0) + 0.75) this.dead = true;
    }
    draw(ctx) { const B = pal(this.f); for (const q of this.p) { const u = q.t < 0.08 ? E.outBack(q.t / 0.08) : 1 - U.clamp((q.t - 0.42) / 0.3, 0, 1); if (u > 0.02) A.peak(ctx, q.x, q.h * u, 34 + q.h * 0.24, B, q.i); } }
  }
  /** four sides, folded up round somebody. Then it's white in there */
  class Fifth {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; const o = f.opp; this.T = soft(f) ? 0.5 : 0.36; this.got = false; this.x = x; this.y = -80; if (seen(o) && abs(o.x - x) < 120) { const r = strike(f, o, { dmg: 6, kb: [0, -320], launch: true, tag: 'fifth', x: f.x }); if (r === 'hit') { this.got = loose(o); this.o = o; } else this.miss = r === 'block'; this.x = o.x; this.y = min(-84, o.y - 60); } Au().play('charge', 0.9); Au().play('chime', 0.8); }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp; this.t += dt; if (m.phase !== 'fight') { this.dead = true; if (this.got && o.hp > 0) o.inv = 0; return; } if (!this.go) { if (this.got) { if (o.state !== 'launched') this.got = false; else { pin(o, this.x, this.y + 58); o.inv = 0.05; } }
        if (this.t >= this.T) { this.go = this.t; if (this.got) o.inv = 0; hitAt(f, this.x, this.y, 120, 130, { dmg: 56, kb: [60, -1000], kbDir: U.sign(this.x - f.x) || f.facing, launch: true, heavy: true, guardBreak: true, unblockable: this.got, tag: 'fifth', element: 'tetra', life: 0.09 }); m.cam.shake(18); m.cam.zoomPunch(0.06); m.hitstop = max(m.hitstop, 0.09); Au().play('shatter', 1.1); Au().play('boom', 0.9); say(this.x, max(-340, this.y - 160), 'THE FIFTH', '#ffffff', 56); chunks(f, 'white', this.x, this.y, 26, 900, { life: 0.9, s: 1.5 }); for (const k of ORDER) motes(k, this.x, this.y, 6, 520); for (let i = 0; i < 4; i++) f.cds[i] = 0; } }
      else if (this.t > this.go + 0.45) this.dead = true;
    }
    draw(ctx) {
      const B = pal(this.f), t = this.t; ctx.save(); ctx.translate(this.x, this.y); if (!this.go) { const u = E.inOut(min(1, t / (this.T * 0.82))), a = (1 - u) * 5, R = 128; if (u < 1) for (let i = 0; i < 4; i++) { const an = (i / 4) * TAU + 0.785 + a * 0.5, d = (1 - u) * 330; ctx.save(); ctx.translate(cos(an) * d, sin(an) * d); ctx.rotate(a + i); ctx.scale(max(0.15, abs(cos(a * 1.4 + i))), 1); A.path(ctx, [[0, -78], [74, 52], [-74, 52]]); ctx.globalAlpha = 0.9; A.inked(ctx, B[ORDER[i]][1], B, 5); A.path(ctx, [[0, -58], [26, 0], [-40, 38]]); ctx.fillStyle = B[ORDER[i]][2]; ctx.globalAlpha = 0.6; ctx.fill(); ctx.restore(); } if (u > 0.7) solid(ctx, 0, 0, R, t * 5, B, { hot: true, lit: { fire: 1, ice: 1, volt: 1, earth: 1 } }); }
      else { const q = (t - this.go) / 0.45, g = 1 - q; ctx.globalAlpha = g; for (let i = 0; i < 4; i++) { ctx.beginPath(); const r = 90 + q * (250 - i * 34); for (let j = 0; j < 3; j++) { const a = -PI / 2 + (j / 3) * TAU + i * 0.5; if (j) ctx.lineTo(cos(a) * r, sin(a) * r); else ctx.moveTo(cos(a) * r, sin(a) * r); } ctx.closePath(); A.stroke(ctx, B.line, 15 * g + 1); A.stroke(ctx, B[ORDER[i]][1], 9 * g + 0.5); } const S = []; for (let j = 0; j < 16; j++) { const a = (j / 16) * TAU, r = (j % 2 ? 64 : 190) * (0.5 + 0.5 * g); S.push([cos(a) * r, sin(a) * r]); } A.path(ctx, S); A.inked(ctx, '#ffffff', B, 6); } ctx.restore();
    }
  }

  // =====================================================================
  // THE FIVE
  // =====================================================================
  const hang = (f, dt) => { if (!f.onGround) { f.vy = U.damp(f.vy, -10, 12, dt); f.grav = 0.12; f.vx = U.damp(f.vx, 0, 6, dt); } else f.vx = U.damp(f.vx, 0, 12, dt); };
  const REACH = 430;
  const abilities = [
    {
      id: 'flare', name: 'Long Arm', cd: 3.4, icon: ICON.fire, ai: { gb: false, range: [90, 420], w: 1.1, poke: true },
      desc: 'FIRE. Her front arm goes, and keeps going: a whip of flame that aims itself, up or down, and hauls whoever it catches back to her.',
      start(f) { const d = f.d; d.T = readyT(f, 0.08, 0.19); f.face(); f.vx *= 0.3; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; hang(f, dt); f.pose(t < d.T ? K.reach0 : t < d.T + 0.13 ? K.reach1 : K.haul, 46);
        if (t >= d.T && !d.did) {
          d.did = true; const D = f.facing, s = { x: f.x + D * 14, y: f.y - 82 }, c = o.center(), dx = (c.x - s.x) * D, an = dx > 10 && dx < REACH + 60 ? U.clamp(atan2(c.y - s.y, dx), -1.05, 0.6) : 0, L = REACH; d.an = an; const off = abs((c.x - s.x) * D * sin(an) - (c.y - s.y) * cos(an)), along = dx * cos(an) + (c.y - s.y) * sin(an); let hit = false;
          if (seen(o) && dx > -20 && along < L + 30 && off < 62) { const gap = abs(o.x - f.x), r = strike(f, o, { dmg: 13, kb: loose(o) ? [U.clamp((gap - 84) / 0.36, 0, 1000), o.onGround ? -430 : -480] : [60, -30], kbDir: loose(o) ? -D : D, launch: loose(o), burn: 1.4, tet: 'fire', element: 'fire', stun: 0.5 }); hit = r === 'hit'; if (r) chunks(f, 'fire', c.x, c.y, 6, 340, { life: 0.4 }); if (r === 'block') Au().play('clang', 0.4); }
          for (const q of things(f, Crystal)) if ((q.x - f.x) * D > 0 && abs(q.x - f.x) < L && an > -0.35) q.shards(D);
          m.addEnt(new Bit(f, { life: 0.3, draw(ctx, tt, k) { const h = f.pup.J.hF, u = tt < 0.06 ? E.out(tt / 0.06) : 1 - E.in(U.clamp((tt - 0.12) / 0.18, 0, 1)), n = 18, Q = [], len = L * u; for (let i = 0; i <= n; i++) { const v = i / n, w = sin(v * 7.5 - tt * 34) * 46 * v * (1 - v * 0.55) * (hit ? 0.75 : 1); Q.push([h.x + D * (cos(an) * len * v) + D * -sin(an) * w, h.y + sin(an) * len * v + cos(an) * w]); } if (len > 14) { A.tongue(ctx, Q, 13, tt, pal(f), true); const e = Q[n]; ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(D > 0 ? an : PI - an); const B = pal(f); for (const [s, c2] of [[1, B.fire[0]], [0.68, B.fire[1]], [0.34, B.fire[2]]]) { A.path(ctx, [[-22 * s, -20 * s], [6 * s, -25 * s], [2 * s, -11 * s], [30 * s, -13 * s], [16 * s, 0], [30 * s, 11 * s], [2 * s, 11 * s], [6 * s, 25 * s], [-22 * s, 20 * s]]); if (s === 1) A.inked(ctx, c2, B, 4.5); else { ctx.fillStyle = c2; ctx.fill(); } } ctx.restore(); } } })); Au().play('fire', 0.9); Au().play('whoosh', 0.8);
        }
        if (d.did && chain(f, d.T + 0.1)) return false; return t > d.T + 0.3;
      },
    },
    {
      id: 'frost', name: 'Cold Hand', cd: 5, icon: ICON.ice, ai: { gb: false, range: [40, 320], w: 1, ground: true },
      desc: 'ICE. Puts her back fist through the floor, and ice comes up under them. It stays there: throw them into it and they bounce back, or hit it, and it goes at them in bits. In the air it throws them at it.',
      start(f) { const d = f.d, o = f.opp; d.air = !f.onGround; d.T = readyT(f, 0.1, 0.24); f.face(); f.vx *= 0.2; if (d.air) return; const gap = (o.x - f.x) * f.facing; d.x = edge(f, gap > 0 && gap < 340 ? o.x + U.clamp(o.vx * 0.08, -40, 40) : f.x + f.facing * 190, 50); if (!live(o)) { const x = d.x, B = pal(f); f.m.addEnt(new Bit(f, { layer: 'back', life: d.T, draw(ctx, t, k) { ctx.beginPath(); ctx.ellipse(x, 0, 54 * (0.4 + 0.6 * k), 9, 0, 0, TAU); ctx.strokeStyle = B.ice[1]; ctx.lineWidth = 5; ctx.stroke(); } })); } },
      update(f, t, dt, m) {
        const d = f.d, D = f.facing; if (d.air) { hang(f, dt); f.pose(t < d.T ? K.s2w : K.s2, t < d.T ? 34 : 60); if (t >= d.T && !d.did) { d.did = true; const o = f.opp, h = U.clamp(-o.y + 40, 128, 340); hitAt(f, f.x + D * 74, f.y - 66, 88, 76, { dmg: 14, kb: [640, -40], launch: true, heavy: true, chill: 1.2, tet: 'ice', element: 'ice', kbDir: D, tag: 'pound' }); const x = edge(f, max(0, (o.x - f.x) * D) * D + f.x + D * 170, 40); m.addEnt(new Crystal(f, x, h)); Au().play('ice', 1); Au().play('whoosh', 0.8); m.cam.shake(5); m.addEnt(new Bit(f, { life: 0.24, draw(ctx, tt, k) { const u = E.outBack(min(1, tt / 0.06)), g = 1 - U.clamp((k - 0.55) / 0.45, 0, 1), q = f.pup.J.hB; A.fist(ctx, q.x + D * 12, q.y, 0.95 * u * g + 0.01, D > 0 ? 0 : PI, pal(f), D); } })); } if (d.did && chain(f, d.T + 0.1)) return false; return t > d.T + 0.3; }
        f.vx = U.damp(f.vx, 0, 12, dt); f.pose(t < d.T ? K.pound0 : K.pound1, t < d.T ? 34 : 60);
        if (t >= d.T && !d.did) { d.did = true; const x = d.x; m.addEnt(new Crystal(f, x)); hitAt(f, x, -78, 58, 82, { dmg: 15, kb: [20, -880], launch: true, heavy: true, chill: 1.4, tet: 'ice', element: 'ice', kbDir: D, tag: 'pound', life: 0.09 }); chunks(f, 'ice', x, -20, 6, 420, { a: -PI / 2 }); Au().play('ice', 1); Au().play('shard', 0.7); m.cam.shake(6); FX.dust(f.x + D * 34, 0, 6); m.addEnt(new Bit(f, { life: 0.26, draw(ctx, tt, k) { const u = E.outBack(min(1, tt / 0.06)), g = 1 - U.clamp((k - 0.55) / 0.45, 0, 1), h = f.pup.J.hB; A.fist(ctx, h.x + D * 6, h.y - 4, 0.95 * u * g + 0.01, PI / 2 + D * -0.15, pal(f), D); } })); }
        if (d.did && chain(f, d.T + 0.08)) return false; return t > d.T + 0.3;
      },
    },
    {
      id: 'arc', name: 'Live Wire', cd: 4.4, icon: ICON.volt, ai: { gb: false, range: [110, 470], w: 0.95 },
      desc: 'LIGHTNING. Leads with her front foot and she\'s a bolt: straight through them and out the other side, wherever they are, up in the air included.',
      start(f) { const d = f.d; d.T = readyT(f, 0.06, 0.2); f.face(); f.vx = 0; Au().play('crackle', 0.6); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, B = pal(f); if (t < d.T) { f.vx = 0; if (!f.onGround) { f.vy = 0; f.grav = 0; } f.pose(K.wire0, 44); return false; }
        if (!d.go) {
          d.go = true; const D = f.facing, gap = (o.x - f.x) * D, up = f.y - o.y, on = seen(o) && gap > -10 && gap < 500 && up < 380 && up > -380; d.x0 = f.x; d.y0 = f.y; d.x1 = edge(f, on ? o.x + D * 84 : f.x + D * 430, 40); d.y1 = on ? (o.y > -36 ? min(0, o.y) : o.y + 6) : f.y; const Q = A.zig(d.x0, d.y0 - 58, d.x1, d.y1 - 58, 34, Math.random() * 60, 58);
          m.addEnt(new Bit(f, { life: 0.3, draw(ctx, tt, k) { A.bolt(ctx, Q, 13 * (1 - k) + 0.5, B); if (k < 0.5) for (let i = 1; i < Q.length - 1; i += 2) A.bolt(ctx, A.zig(Q[i][0], Q[i][1], Q[i][0] + D * 34 * (i % 4 === 1 ? 1 : -1), Q[i][1] + (i % 4 === 1 ? -58 : 52), 9, i, 18), 4, B); } })); Au().play('zap', 1); Au().play('teleport', 0.3);
          f.inv = max(f.inv, 0.07); const box = [(d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2 - 58]; if (on || abs(o.y - f.y) < 120) hitAt(f, on ? o.x : box[0], on ? o.y - 58 : box[1], on ? 50 : abs(d.x1 - d.x0) / 2 + 20, 60, { dmg: 14, kb: [30, -560], kbDir: D, launch: true, shock: 1.2, tet: 'volt', element: 'lightning', x0: d.x0 }); for (const q of things(f, Crystal)) if ((q.x - d.x0) * (q.x - d.x1) < 0 && d.y0 > -120) { q.seen = new Set(); q.shards(D); }
        }
        const u = min(1, (t - d.T) / 0.055); if (!d.there) { f.x = U.lerp(d.x0, d.x1, u); f.y = U.lerp(d.y0, d.y1, u); f.vx = f.vy = 0; f.grav = 0; f.pup.alpha = u < 1 ? 0.15 : 1; f.plat = null; f.onGround = false; f.pose(K.wire1, 90); if (u >= 1) { d.there = true; f.pup.alpha = 1; if (f.y >= -2) { f.y = 0; f.onGround = true; } f.jumps = max(f.jumps, 1); f.face(); chunks(f, 'volt', f.x, f.y - 50, 3, 300, { life: 0.3 }); } return false; }
        hang(f, dt); if (chain(f, d.T + 0.1)) return false; return t > d.T + 0.26;
      },
      cancel(f) { f.pup.alpha = 1; f.grav = 1; },
    },
    {
      id: 'bedrock', name: 'Foot Down', cd: 5.6, icon: ICON.earth, ai: { gb: true, range: [0, 300], w: 0.9 },
      desc: 'STONE. Puts her back foot down, and it\'s a lot bigger than it looks: a boot the size of a house, on top of them. Breaks a guard. In the air she comes down with it.',
      start(f) { const d = f.d, o = f.opp; d.air = !f.onGround; d.T = readyT(f, 0.11, 0.3); f.face(); f.vx *= 0.2; const gap = (o.x - f.x) * f.facing; d.x = edge(f, gap > -40 && gap < 300 ? o.x + U.clamp(o.vx * 0.1, -50, 50) : f.x + f.facing * 150, 50); if (!d.air && !live(o)) { const x = d.x; f.m.addEnt(new Bit(f, { layer: 'back', life: d.T + 0.05, draw(ctx, t, k) { ctx.fillStyle = 'rgba(20,18,24,0.4)'; ctx.beginPath(); ctx.ellipse(x + 10 * f.facing, 1, 96 * k, 13 * k, 0, 0, TAU); ctx.fill(); } })); } },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, D = f.facing, B = pal(f);
        if (d.air) {
          if (t < d.T * 0.8) { f.vy = -60; f.vx = U.damp(f.vx, 0, 8, dt); f.pose(K.foot0, 44); return false; } if (!d.did) { d.did = true; d.h = f.hitbox({ ox: 14, oy: -20, hw: 66, hh: 66, life: 1.2, dmg: 17, kb: [40, 1500], heavy: true, tet: 'earth', element: 'earth', launch: true, guardBreak: true, onHit(tg, r) { if (r === 'hit') down(f, tg, 1700); } }); m.addEnt(new Bit(f, { life: 1.4, step() { if (d.land || f.state !== 'ability') this.dead = true; }, draw(ctx, tt) { A.boot(ctx, f.x + D * 4, f.y + 6, 0.92 * E.outBack(min(1, tt / 0.07)), D, B, 128); } })); Au().play('whoosh', 1); }
          if (!d.land) { f.grav = 0; f.vy = 1750; f.vx = D * 60; f.pose(K.drop, 60); if (f.onGround || f.y >= -2) { d.land = t; if (d.h) d.h.dead = true; f.vx = 0; hitAt(f, f.x + D * 14, -34, 128, 40, { dmg: 10, kb: [120, -620], launch: true, tet: 'earth', element: 'earth', kbDir: D }); m.cam.shake(11); Au().play('quake', 0.8); Au().play('rock', 0.8); FX.dust(f.x, 0, 14); FX.decal(f.x, 0, 90, 'crack', 5); chunks(f, 'earth', f.x, -6, 9, 560, { a: -PI / 2, spread: 1.1 }); } else if (d.landed && f.buf && f.y < -60) { if (chain(f, d.T + 0.08)) return false; } return t > 1.6; }
          f.pose(K.foot1, 40); if (chain(f, 0.1)) return false; return t > d.land + 0.26;
        }
        f.vx = U.damp(f.vx, 0, 12, dt); f.armor = t < d.T ? 1 : 0; f.pose(t < d.T ? K.foot0 : K.foot1, t < d.T ? 34 : 70);
        if (t >= d.T - 0.05 && !d.b) { d.b = true; const x = d.x; m.addEnt(new Bit(f, { life: 0.36, draw(ctx, tt, k) { const u = min(1, tt / 0.055), y = U.lerp(-760, 0, u * u), off = k > 0.42 ? (k - 0.42) / 0.58 : 0; ctx.globalAlpha = 1 - off * off; A.boot(ctx, x - D * 14, y - off * off * 560, 1.5, D, B, 620); } })); }
        if (t >= d.T && !d.did) { d.did = true; const x = d.x, hi = o.state === 'launched' && o.y < -70; hitAt(f, x, -170, 92, 176, { dmg: 21, kb: hi ? [40, 1500] : [50, -930], launch: true, heavy: true, guardBreak: true, tet: 'earth', element: 'earth', kbDir: D, life: 0.08, onHit(tg, r) { if (r === 'hit' && hi) down(f, tg, 1700); } }); m.cam.shake(13); Au().play('quake', 0.9); Au().play('heavy', 0.9); FX.dust(x, 0, 16); FX.decal(x, 0, 100, 'crack', 6); chunks(f, 'earth', x, -6, 10, 640, { a: -PI / 2, spread: 1.2, w: 60 }); }
        if (d.did && chain(f, d.T + 0.1)) return false; return t > d.T + 0.34;
      },
      cancel(f) { f.armor = 0; f.grav = 1; if (f.d && f.d.h) f.d.h.dead = true; },
    },
    {
      id: 'prism', name: 'Fuse', cd: 1.2, icon: ICON.fuse, ai: { gb: false, range: [0, 380], w: 0.5, cond: (f) => !!(f.core && (f.core.hot || f.core.next())) },
      desc: 'Puts together the last two elements that landed. Every pair makes something different: STEAM, OVERLOAD, MAGMA, SUPERCONDUCT, PERMAFROST, MAGNETIZE. Three different ones, and the next is THE FIFTH.',
      start(f) {
        const d = f.d, C = f.core, o = f.opp, hotT = live(o); d.id = C ? C.spend() : null; d.k = C && C.again && d.id !== 'fifth' ? 0.6 : 1; d.T = hotT ? T0 + 0.03 : readyT(f, 0.14, 0.26); f.face(); f.vx *= 0.3; if (d.id && d.id !== 'fifth') { d.q = d.id.split('+'); say(f.x, f.y - 176, NAME[d.id], '#ffffff', 34); } Au().play('charge', 0.35);
        const B = pal(f), T = d.T + 0.08; if (d.id) f.m.addEnt(new Bit(f, { life: T, draw(ctx, t, k) { const J = f.pup.J, x = (J.hF.x + J.hB.x) / 2, y = (J.hF.y + J.hB.y) / 2, Q = d.q || ORDER; Q.forEach((e, i) => { const a = (i / Q.length) * TAU + k * 7, r = 40 * (1 - k); A.diamond(ctx, x + cos(a) * r, y + sin(a) * r, 15 - 4 * k, B[e][1], B.line, 3.5); }); if (k > 0.7) { ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); A.inked(ctx, '#ffffff', B, 3.5); } } }));
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, R = f._ttR; if (R && !R.dead && !R.end && d.id === 'earth+ice' && d.did) { // she's not walking
          f.x = edge(f, R.x - R.D * 92, 40); f.vx = f.vy = 0; f.onGround = false; f.y = U.damp(f.y, -58, 16, dt); f.pose(K.ride, 40); f.grav = 0; d.rode = t; return false; }
        hang(f, dt); f.pose(t < d.T ? K.fuse0 : d.id === 'fire+ice' || d.id === 'earth+fire' ? K.up1 : K.fuse1, 48);
        if (t >= d.T && !d.did) {
          d.did = true; const D = f.facing, gap = (o.x - f.x) * D, x = gap > -40 && gap < 430 ? o.x : edge(f, f.x + D * 220, 60), C = f.core; if (d.id) { d.landed = d.landed || false; MADE[d.id](f, m, x, d.k); if (C && d.id !== 'fifth') C.want = d.id; }
          else { const k = C && C.b; hitAt(f, f.x + D * 62, f.y - 70, 60, 50, { dmg: k ? 10 : 6, kb: [220, -180], stun: 0.36, kbDir: D, element: k ? EL[k].el : 'tetra' }); if (k) chunks(f, k, f.x + D * 60, f.y - 70, 6, 380, { life: 0.4 }); else FX.dust(f.x + D * 50, f.y - 50, 5); Au().play('whoosh', 0.6); }
        }
        const lag = d.id === 'fire+volt' ? 0.2 : d.id === 'earth+volt' ? 0.3 : d.id === 'fifth' ? 0.42 : 0.12; if (d.did && chain(f, max(d.T + lag, (d.rode || 0) + 0.06))) return false; return t > max(d.T + lag + 0.24, (d.rode || 0) + 0.3);
      },
      cancel(f) { f.grav = 1; if (f._ttR && !f._ttR.end) f._ttR.end = true; },
    },
  ];

  // =====================================================================
  // FOUR CORNERS
  // =====================================================================
  /** the four who came before her, as ghosts in their own colours */
  function ghostPups(s) { return ORDER.map((k) => { const def = SL.Roster.find((d) => d.id === EL[k].hero); if (!def) return null; const p = new SL.Puppet(def, s || 1); p.snap((def.poses && def.poses.idle) || K.idle); return { k, p, a: 0, x: 0, y: 0, f: 1 }; }).filter(Boolean); }
  function drawGhost(ctx, g) { if (g.a <= 0.01) return; SL.drawSil(ctx, g.p.J, EL[g.k].hex, 16, g.a * 0.25, false); g.p.draw(ctx, { sil: EL[g.k].hex, alpha: g.a * 0.85 }); }
  // whose turn, when, which side she comes from, how she does it, and which way it sends them
  const TURN = [
    { k: 'fire', t: 1.05, x: -1, y: 0.35, w: 's1w', p: 's1', to: [70, -14] }, { k: 'ice', t: 1.6, x: 1, y: 0.35, w: 's2w', p: 's2', to: [-70, 14] },
    { k: 'volt', t: 2.15, x: 0.12, y: -1, w: 'a1', p: 'drop', to: [0, 74] }, { k: 'earth', t: 2.7, x: -0.55, y: 1.35, w: 's4w', p: 's4', to: [0, -80] },
  ];
  const ultimate = {
    name: 'Four Corners', kanji: '四方', icon: ICON.ult,
    desc: 'The whole world, in four pieces, and them in the middle of it. She goes round the corners one at a time with her teachers behind her, and then she folds it up. Once per match, at 50% HP or lower.',
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width, dir = U.sign(o.x - f.x) || f.facing; for (const C of [Crystal, Pool, Shards, Slide, Fifth, Hold, Later]) for (const q of things(f, C)) q.dead = true; o.inv = 0; o._ttH = null; o.setState('ultVictim', true); o.vx = o.vy = 0; f.facing = dir; const cx = U.clamp((o.x + f.x) / 2, 470, W - 470), on = () => m.cine === c; const d = (c.d = { dir, cx, cy: -210, noHUD: true, w: { cx, cy: -210, a: 1, in: { fire: 0, ice: 0, volt: 0, earth: 0 }, s: 1, rot: 0, gem: 0 }, gh: ghostPups(3.1), off: [0, 0], limb: null }); m.addEnt(new A.World(f, d.w, on));
      m.addEnt(new Bit(f, { layer: 'back', life: 1e9, step() { if (!on()) this.dead = true; }, draw(ctx) { for (const g of d.gh) { if (g.a <= 0.01) continue; g.p.draw(ctx, { sil: pal(f)[g.k][2], alpha: g.a * 0.75 }); } } }));
      m.addEnt(new Bit(f, { layer: 'front', life: 1e9, step() { if (!on()) this.dead = true; }, draw(ctx) { const L = d.limb, B = pal(f); if (L) { const u = L.t, g = 1 - U.clamp((u - 0.2) / 0.16, 0, 1), z = E.outBack(min(1, u / 0.06)) * g; if (z > 0.02) { const X = d.cx + L.x * 62, Y = d.cy + L.y * 40; if (L.k === 'fire') A.tongue(ctx, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [X - 250 + i * 34 * z, Y + sin(i * 0.8 + u * 20) * 14]), 48 * z, u, B, true); else if (L.k === 'ice') A.fist(ctx, X + 30, Y, 2.1 * z, PI, B, -1); else if (L.k === 'volt') { for (const i of [-1, 0, 1]) A.bolt(ctx, A.zig(d.cx + i * 90, d.cy - 420, d.cx + i * 16, d.cy, 40, floor(u * 22) + i * 7, 60), (i ? 10 : 20) * g, B); } else A.boot(ctx, d.cx - 20, d.cy + 74 + (1 - z) * 120, 1.9, 1, B, 420); } }
        if (d.fold > 0) { solid(ctx, d.cx, d.cy, 118 * (0.8 + 0.2 * d.fold), m.t * 3, B, { hot: d.fold > 0.9, fill: 0.2 * d.fold, lit: { fire: 1, ice: 1, volt: 1, earth: 1 }, done: { 'fire+ice': 1, 'fire+volt': 1, 'earth+fire': 1, 'ice+volt': 1, 'earth+ice': 1, 'earth+volt': 1 } }); } } }));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.dir, was = d.pt || 0, at = (x) => was < x && t >= x, boss = o.def.boss; d.pt = t; f.vx = f.vy = o.vx = o.vy = 0; if (d.limb) { d.limb.t += dt; if (d.limb.t > 0.4) d.limb = null; } for (const g of d.gh) g.p.update(dt); d.off[0] = U.damp(d.off[0], 0, 6, dt); d.off[1] = U.damp(d.off[1], 0, 6, dt); if (t > 0.5 && !d.fin) { o.x = U.damp(o.x, d.cx + d.off[0], 14, dt); if (!boss) o.y = U.damp(o.y, d.cy + 58 + d.off[1], 14, dt); o.onGround = boss ? o.onGround : false; }
      if (t < 0.92) { // the corners come in
        ORDER.forEach((k, i) => { d.w.in[k] = U.clamp((t - 0.06 - i * 0.15) / 0.2, 0, 1); if (at(0.24 + i * 0.15)) { Au().play(['fire', 'ice', 'thunder', 'quake'][i], 0.8); m.cam.shake(8); } }); f.x = U.damp(f.x, d.cx - D * 250, 7, dt); f.y = U.damp(f.y, 0, 12, dt); f.onGround = f.y > -2; f.pose(t < 0.3 ? K.charge : K.spread, 16); o.facing = -D; o.pup.set(PO.hurt, 14); m.focus = { x: d.cx, y: d.cy, z: 0.95, k: 6 }; return false; }
      if (t < 3.2) { // once round
        let T = TURN[0]; for (const q of TURN) if (t >= q.t - 0.34) T = q; const u = t - T.t, sx = T.x, tx = d.cx + sx * (u < -0.06 ? 330 : 118), ty = d.cy + (T.y < 0 ? -190 : T.y > 1 ? 190 : 62) + (u < -0.06 ? (T.y < 0 ? -90 : T.y > 1 ? 60 : 0) : 0); if (at(T.t - 0.33)) { f.ghost(0.2); f.x = tx; f.y = ty; Au().play('teleport', 0.4); motes(T.k, f.x, f.y - 60, 8, 300); f.pup.snap(K[T.w]); } f.onGround = false; f.x = U.damp(f.x, tx, 22, dt); f.y = U.damp(f.y, ty, 22, dt); f.facing = d.cx >= f.x ? 1 : -1; f.pup.fx.st = T.k; f.pose(K[u < 0 ? T.w : T.p], u < 0 ? 26 : 70);
        const g = d.gh.find((q) => q.k === T.k); for (const q of d.gh) if (q !== g) q.a = max(0, q.a - dt * 3); if (g) { g.a = min(1, g.a + dt * 6); const gx = d.cx + (T.k === 'fire' ? -430 : T.k === 'ice' ? 430 : T.k === 'volt' ? 250 : -330), gy = d.cy + (T.k === 'volt' ? -40 : T.k === 'earth' ? 330 : 210); g.p.set(K[u < 0 ? T.w : T.p], u < 0 ? 14 : 50); g.p.place(gx, gy, d.cx >= gx ? 1 : -1, true); }
        if (at(T.t)) { const p = { x: o.x, y: boss ? o.y - 60 : o.y - 58 }; d.limb = { k: T.k, t: 0, x: sx, y: 0 }; m.ultHit(c, 17, { stop: 0.07, shake: 14, sfx: { fire: 'fire', ice: 'freeze', volt: 'thunder', earth: 'rock' }[T.k], power: 1 }); burst(T.k, p.x, p.y, 1.4); chunks(f, T.k, p.x, p.y, 10, 700); say(p.x, d.cy - 150, EL[T.k].name, U.mix(pal(f)[T.k][1], '#ffffff', 0.3), 46); d.off = T.to.slice(); if (!boss) { if (T.k === 'ice') o.iced = true; if (T.k === 'volt') { o.iced = false; chunks(f, 'ice', p.x, p.y, 10, 640); } if (T.k === 'earth') o.stoned = true; } }
        o.pup.set(floor(t * 6) % 2 ? PO.hurt : PO.hurt2 || PO.hurt, 22); m.focus = { x: d.cx + sx * 26, y: d.cy, z: 0.98, k: 5 }; return false; }
      if (!d.fin) { // and she folds it up
        const u = U.clamp((t - 3.3) / 0.62, 0, 1), q = E.inOut(u); for (const g of d.gh) g.a = max(0, g.a - dt * 3); d.w.s = max(0.001, 1 - 0.94 * q); d.w.rot = q * PI; d.w.gem = 40 * u; d.w.a = 1 - U.clamp((u - 0.86) / 0.14, 0, 1); d.fold = U.clamp((u - 0.62) / 0.38, 0, 1); if (at(3.3)) { Au().play('whoosh', 1.2); Au().play('charge', 1); } f.y = U.damp(f.y, 0, 9, dt); f.onGround = f.y > -2; f.x = U.damp(f.x, d.cx - D * 230, 8, dt); f.facing = D; f.pose(t < 4.1 ? K.spread : t < 4.42 ? K.fuse0 : K.fuse1, t < 4.42 ? 12 : 60); m.gradeT.dark = 0.45; f.pup.fx.hot = true; o.pup.set(PO.hurt, 10); if (at(3.92)) { Au().play('thunk', 1); Au().play('chime', 1); m.cam.shake(10); }
        if (t >= 4.46) { d.fin = t; d.fold = 0; o.iced = o.stoned = false; d.w.a = 0; for (const k of ORDER) motes(k, d.cx, d.cy, 12, 760); chunks(f, 'white', d.cx, d.cy, 40, 1250, { life: 1.2, s: 2 }); Au().play('shatter', 1.3); Au().play('boom', 1); say(d.cx, d.cy - 190, 'THE FIFTH', '#ffffff', 70); m.addEnt(new Bit(f, { life: 0.5, draw(ctx, tt, k) { const g = 1 - k, B = pal(f); ctx.globalAlpha = g; ctx.translate(d.cx, d.cy); const S = []; for (let j = 0; j < 24; j++) { const a = (j / 24) * TAU + 0.1, r = (j % 2 ? 130 : 420) * (0.35 + 0.65 * E.out(k)); S.push([cos(a) * r, sin(a) * r]); } A.path(ctx, S); A.inked(ctx, '#ffffff', B, 8); } })); m.ultFinish(c, 88, D * 700, -900); }
        m.focus = { x: d.cx - D * 40 * u, y: U.lerp(d.cy, -190, u), z: U.lerp(0.98, 1.08, u), k: 4 }; return false; }
      const u = t - d.fin; f.pup.fx.hot = false; f.pose(u < 0.4 ? K.fuse1 : K.victory, 10); m.focus = { x: (f.x + o.x) / 2, y: -170, z: 0.9, k: 4 }; return u > 0.9;
    },
  };

  // =====================================================================
  // THE CPU
  // =====================================================================
  function think(ai, f, o, c) {
    const C = f.core, r = Math.random(), dist = c.dist, dy = abs(c.dy || 0), D = U.sign(o.x - f.x) || 1, go = (i) => { ai.press('ab', i); return true; }; if (!C) return false; const id = C.next();
    if (ai.ok(FUSE) && dist < 400 && dy < 260) { if (C.hot && (live(o) ? r < 0.5 : dist < 220 && r < 0.1)) return go(FUSE); if (id && live(o) && r < (C.done[id] ? 0.05 : 0.35)) return go(FUSE); if (id === 'earth+volt' && !c.threat && dist > 200 && r < 0.2) return go(FUSE); if (id && !C.done[id] && dist < 330 && r < 0.05) return go(FUSE); }
    for (const q of things(f, Crystal)) { const g = (q.x - f.x) * D; if (g > 0 && g < 100 && (o.x - q.x) * D > 20 && dist < 520 && r < 0.3) { f.facing = D; ai.press('attack'); return true; } }
    if (c.threat) return false; if (!f.onGround && f.y < -110 && dist < 60 && o.y > -30 && ai.ok(FOOT) && r < 0.3) return go(FOOT); if (o.state === 'block' && dist < 270 && f.onGround && ai.ok(FOOT) && r < 0.3) return go(FOOT);
    if (dist > 130 && dist < 410 && dy < 200 && ai.ok(LASH) && r < 0.12) return go(LASH); if (dist > 60 && dist < 320 && f.onGround && dy < 60 && ai.ok(POUND) && r < 0.09) return go(POUND); if (dist > 120 && dist < 470 && ai.ok(WIRE) && r < 0.09) return go(WIRE); if (dist < 280 && f.onGround && dy < 80 && ai.ok(FOOT) && r < 0.05) return go(FOOT); return false;
  }

  // =====================================================================
  // HER
  // =====================================================================
  const introKeys = [[0, K.s1w], [0.22, K.s1, E.out], [0.42, K.s2w], [0.55, K.s2, E.out], [0.78, K.s3w], [0.9, K.s3, E.out], [1.14, K.foot0], [1.32, K.foot1, E.out], [1.6, K.fuse0, E.out], [1.95, K.idle]];
  const TETRA = {
    id: 'tetra', name: 'TETRA', title: 'The Fourfold', kanji: '四', element: 'tetra', elementRGB: W_RGB, ghostColor: 'rgb(246,243,236)', trailRGB: W_RGB,
    bio: 'Took lessons from all four of them, a limb each, and never told any of them about the others. Then she found out what happens when you put two together. There are six of those. There\'s a seventh thing she doesn\'t have a name for.',
    unlock: {
      hint: 'Win a HARD play-mode tournament as each of the four elements: Flaris, Cryonyx, Volt and Grudu.', tease: 'Fire, ice, lightning and stone are waiting for someone who has mastered all four...', progress: () => ORDER.filter((k) => SL.Skins.hard(EL[k].hero)).length + '/4 done',
      when: (ev) => ev.type === 'tourney' && ev.level === 'hard' && !ev.chaos && !!ev.you && ev.champion === ev.you && ORDER.every((k) => EL[k].hero === ev.champion || SL.Skins.hard(EL[k].hero)) && ORDER.some((k) => EL[k].hero === ev.champion),
    },
    style: { color: WHITE, colorBack: WHITE_B, glowRGB: W_RGB, width: 5.6, parts: { armF: EL.fire.hex, armB: EL.ice.hex, legF: EL.volt.hex, legB: EL.earth.hex, torso: WHITE, head: WHITE } }, colors: { main: '#8a6fd1', light: '#f6f3ec', dark: '#2a2633' },
    stats: { hp: 1010, speed: 590, jump: 1120 }, dash: { speed: 1550, dur: 0.17, cd: 0.5, air: 1 }, ai: { range: [60, 150], abilityRate: 1, retreat: 0.12, dashRate: 1.3, aa: 2, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory }, combo, air, abilities, ultimate, K,
    decor: { back(ctx, pup, J, alpha) { A.plait(ctx, pup, J, alpha); }, hair: A.head, front: A.ends },
    onDealHit(f, o, h) {
      if (f.combo >= 20 && f.state !== 'ult' && loose(o) && h.tag !== 'fifth') { h.kb = [f.combo >= 24 ? 900 : 560, -260]; h.launch = true; h.freeze = 0; } // a long one always ends: they're sent off
      landed(f); const C = f.core; if (!C || !h.dmg) return; if (h.tag === 'fuse' && C.want) { C.draws(C.want); C.want = null; } let k = h.tet; if (k === 'air') k = AIRE[f._ttA || 0]; if (k) { const q = o.center(); C.land(k, q.x, q.y); }
    },
    ambient(f, dt) {
      const X = f.pup.fx, st = f.state; X.vx = U.damp(X.vx || 0, -f.vx, 9, dt); X.vy = U.damp(X.vy || 0, f.onGround ? 0 : f.vy, 9, dt); if (!f.m || !f.maxHp) return; const m = f.m, o = f.opp;
      if (!f.core || f.core.dead || f.core.m !== m || m.ents.indexOf(f.core) < 0) { f.core = null; X.hot = false; if (m.phase === 'fight' && o) { f.core = m.addEnt(new Core(f)); if (f.core) f.core.m = m; } } if (st !== 'attack') { f._ttA = 0; f._ttS = false; }
      if (o) { spring(f, o); const H = o._ttH; if (H && H.f === f) { H.t -= dt; if (H.t <= 0 || o.state !== 'launched') o._ttH = null; else if (o.vy > 40) o.vy = 40; } }
      f.dmgMult = f === m.player ? 1.15 : soft(f) ? 0.78 : 0.77; const C = f.core; if (C && C.hot && f.hp > 0 && Math.random() < dt * 14) motes(U.pick(ORDER), f.x + U.rand(-24, 24), f.y - U.rand(10, 120), 1, 60);
    },
    dashFx(f) { const k = f.pup.fx.st || 'volt'; chunks(f, k, f.x, f.y - 40, 3, 260, { a: f.facing > 0 ? PI : 0, life: 0.35, s: 0.8, layer: 'back' }); },
    jumpFx(f) { SL.Elements.tetra.jump(f.x, f.y); },
    intro(f, tmp, t) {
      // a warm-up: one of each
      SL.samplePose(introKeys, t, tmp); if (!f.m) return; const D = f.facing; [[0.16, 'fire', 14, -74, 58, -2.1, 0.35, 0.5], [0.5, 'ice', 16, -78, 64, 1.7, -0.4, 0.55], [0.85, 'volt', 6, -58, 88, 1.35, -0.45, 1]].forEach(([T, k, x, y, R, a, b, fl]) => { if (f.at(T)) { f.pup.fx.st = k; swish(f, k, f.x + x * D, f.y + y, R, a, b, { flat: fl }); Au().play({ fire: 'fire', ice: 'shard', volt: 'zap' }[k], 0.5); } }); if (f.at(1.26)) { f.pup.fx.st = 'earth'; chunks(f, 'earth', f.x + 24 * D, -4, 7, 420, { a: -PI / 2, spread: 1 }); Au().play('rock', 0.7); f.m.cam.shake(5); } if (f.at(1.62)) { Au().play('chime', 0.8); for (const k of ORDER) motes(k, f.x + 24 * D, f.y - 80, 4, 220); }
    },
    victory(f, tmp, t) {
      // it turns over her hand, and she watches it
      SL.copyPose(tmp, t < 0.7 ? K.spread : K.look); f.pup.fx.st = ORDER[floor(t * 1.6) % 4]; if (!f.m) return; if (f.at(0.1)) Au().play('chime', 0.6); if (f.at(0.7)) { Au().play('charge', 0.3); f.m.addEnt(new Bit(f, { life: 1e9, step() { if (f.state !== 'victory') this.dead = true; }, draw(ctx, tt) { const h = f.pup.J.hF, n = min(6, floor(tt / 0.28)), done = {}; ['fire+ice', 'ice+volt', 'fire+volt', 'earth+fire', 'earth+ice', 'earth+volt'].slice(0, n).forEach((q) => (done[q] = 1)); solid(ctx, h.x + f.facing * 4, h.y - 40 - 4 * sin(tt * 2), 27 * E.outBack(min(1, tt / 0.2)), tt * 1.6, pal(f), { done, lit: { fire: 1, ice: 1, volt: 1, earth: 1 }, fill: n > 5 ? 0.4 : 0, dim: 'rgba(120,115,130,0.6)' }); } })); }
    },
  };

  SL.Roster.push(TETRA);
  SL.TetraKit = Object.assign({}, A, { K, EL, ORDER, burst, motes, ghostPups, drawGhost, diamond: A.diamond, W_RGB, WHITE, NAME, Core, Crystal, Fifth });
})();
