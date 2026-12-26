/* =====================================================================
   CHEF — The Head Chef
   A white stickman, a red apron and a very tall hat.

   He cooks before the fight (chef-kitchen.js), and then he cooks all the
   way through it. There's a frying pan at his feet, and it's on:

     JULIENNE  vegetables     BOILING OVER  noodles
     FLAMBE    meat           OVER EASY     an egg

   Land one and it goes in the pan. The pan's hot, so what's in it cooks:
   raw, then golden, then burnt. Something cold going in slows it down,
   and so does tossing it (the same thing again). SERVE is the plate. It
   hits as hard as what's on it, and hardest of all when it's golden.

   What SERVE does is whatever he made in the kitchen: the BURGER shuts on
   them, the PANCAKES land on them, the RAMEN reels them in, the STIR-FRY
   tosses them. How well he made it is the stars on his hat.

   (The art's in chef-art.js.)
   Unlock: win a HARD play-mode tournament as each of Flaris, Sikle, Ringo and Kari.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, E = U.ease, A = SL.ChefArt, { sin, cos, min, max, abs, PI, atan2, floor, round } = Math, TAU = PI * 2;
  const Au = () => SL.Audio, { B, Bit, swish, scraps, layer, bit, ink, path, stroke, oval, box, ICON, TALL } = A;
  const RED = '#d8432c', RGB = '216,67,44', WHITE = '#ffffff', WHITE_B = '#dcd8d0';
  const CHOP = 0, SEAR = 1, BOIL = 2, EGG = 3, SERVE = 4;
  const HURT = { hurt: 1, launched: 1, frozen: 1, dazed: 1, stone: 1 }, VEG = ['carrot', 'cuke', 'pepper', 'tomato'];
  const STEEL = ['#8f9aa8', '#e8edf2', '#ffffff'], HOT = [B.fire[0], B.fire[1], B.fire[2]], IRON = B.iron;

  const K = Object.assign({}, A.K, {
    cutin: P(-0.1, -0.25, 2.4, 0.3, 0.6, 1.5, 0.4, -0.3, -0.4, -0.2), charge: P(0.2, 0.05, 1.0, 1.2, 0.8, 1.2, 0.6, -0.8, -0.4, -0.5), portrait: P(0.05, -0.05, 1.2, 1.5, 0.6, 1.4, 0.1, -0.05, -0.1, -0.05), victory: P(-0.1, -0.25, 2.7, 0.2, 0.7, 1.5, 0.3, -0.3, -0.3, -0.2),
    serve: P(0.1, -0.1, 1.5, 0.35, -0.5, 0.9, 0.5, -0.4, -0.45, -0.15), present: P(-0.05, -0.15, 1.75, 0.5, -0.9, 1.6, 0.25, -0.15, -0.3, -0.1), point: P(0.15, -0.05, 1.6, 0.0, 0.4, 1.4, 0.45, -0.35, -0.4, -0.15),
    kiss: P(-0.05, -0.2, 1.3, 2.35, 0.4, 1.4, 0.25, -0.2, -0.3, -0.1), kiss2: P(-0.15, -0.35, 1.9, 0.5, 0.4, 1.4, 0.25, -0.2, -0.3, -0.1), lobA: P(-0.2, -0.05, -0.8, 1.1, 0.7, 1.4, 0.4, -0.4, -0.4, -0.2), lobB: P(0.3, 0.05, 2.0, 0.2, -0.3, 1.0, 0.6, -0.5, -0.5, -0.2),
    shakeA: P(0.1, 0.05, 2.1, 0.7, 0.9, 1.5, 0.35, -0.3, -0.35, -0.2), shakeB: P(0.12, 0.05, 1.7, 1.2, 0.9, 1.6, 0.35, -0.3, -0.35, -0.2), panA: P(-0.25, -0.15, 0.6, 1.5, 3.0, 0.3, 0.45, -0.4, -0.45, -0.2), panB: P(0.5, 0.2, -0.3, 1.1, 1.1, 0.1, 0.65, -0.6, -0.55, -0.2), wokB: P(-0.15, -0.35, 0.5, 1.4, 1.9, 0.4, 0.35, -0.25, -0.4, -0.15),
  });

  // ---------------- the element: dinner ----------------
  SL.Elements.chef = {
    rgb: RGB, card: 'mote', sfx: 'slice',
    hit(x, y, p) { for (let i = 0; i < 2 + round(p * 3); i++) FX.add({ type: 'pixel', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-1, 1) * 330, vy: U.rand(-1.2, -0.2) * 330, ay: 1500, life: U.rand(0.4, 0.7), size: U.rand(5, 9), color: U.pick(FOOD), add: false }); FX.add({ type: 'star', x, y, life: 0.18, size: 20 + 16 * p, color: '255,240,210', rot: Math.random() * 6, alpha: 0.9 }); },
    jump(x, y) { FX.dust(x, y, 4); }, mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx, vy, ay: 900, life: 0.5, size: 6, color: U.pick(FOOD), add: false }); },
  };
  const FOOD = ['226,64,44', '124,194,66', '242,140,40', '255,201,60'], bits = (x, y, n, sp, cols) => { for (let i = 0; i < n; i++) FX.add({ type: 'pixel', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-1, 1) * (sp || 260), vy: U.rand(-1.2, -0.2) * (sp || 260), ay: 1500, life: U.rand(0.45, 0.8), size: U.rand(5, 9), color: U.pick(cols || FOOD), add: false }); };

  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const loose = (o) => !o.def.boss && !o.noStag, live = (o) => HURT[o.state] && o.hp > 0, seen = (o) => o.hp > 0 && !(o.kv && o.kv.hide);
  const human = (f) => !!(f.m && f === f.m.player), cpu = (f) => !!(f.ctrl && f.ctrl.L && !human(f)), soft = (f) => SL.vsHuman(f);
  const hitAt = (f, x, y, hw, hh, o) => f.hitbox(Object.assign({ attach: null, flip: false, x, y, hw, hh, life: 0.07, clash: false, element: 'chef' }, o));
  const things = (f, C) => (f.m ? f.m.ents.filter((e) => e instanceof C && e.f === f && !e.dead) : []);
  const readyT = (f, a, b) => (soft(f) ? b : a);
  const landed = (f) => { if (f.d && (f.state === 'attack' || f.state === 'ability')) f.d.landed = true; };
  const edge = (f, x, r) => U.clamp(x, r, f.m.arena.width - r);
  const strike = (f, o, h) => { const c = o.center(); return o.takeHit(Object.assign({ clash: false, element: 'chef', x: f.x, kbDir: U.sign(o.x - f.x) || f.facing, stun: 0.5 }, h), f, c.x, c.y); };
  const pin = (o, x, y) => { o.x = x; o.y = y; o.vx = o.vy = 0; o.onGround = false; o.plat = null; };
  /** what came out of the kitchen. (nobody's asked him? it's a burger) */
  const made = (f) => f._chDish || { id: 'burger', stars: 1 };
  class Later { constructor(f, T, fn) { this.kind = 'fx'; this.layer = 'front'; this.dead = false; this.f = f; this.t = 0; this.T = T; this.fn = fn; } update(dt, m) { m = m || this.f.m; this.t += dt; if (m.phase !== 'fight') { this.dead = true; return; } if (this.t >= this.T) { this.dead = true; this.fn(); } } draw() {} }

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
  /** the CPU's got one eye on the pan */
  function cpuChain(f) {
    const o = f.opp, L = f.ctrl.L, C = f.pan; if (!C || !live(o) || Math.random() > (L.abil || 0.7) * 0.095) return; const dist = abs(o.x - f.x), high = f.y - o.y, ab = (i) => { f.buf = { a: 'ab', i, t: 0.1 }; }, ok = (i) => f.cds[i] <= 0 && f.abilityOK(i) && !(f.state === 'ability' && f.abI === i);
    if (ok(SERVE) && dist < 330 && C.I.length && (C.golden || (C.I.length === 3 && C.k > 0.5) || C.k > 1.3)) { if (Math.random() < 0.6) return ab(SERVE); }
    const q = []; for (const [i, k, r, h] of [[CHOP, 'veg', 190, 150], [SEAR, 'meat', 130, 170], [BOIL, 'noodle', 440, 200], [EGG, 'egg', 380, 260]]) if (ok(i) && dist < r && high < h) { q.push(i); if (!C.has(k)) q.push(i, i); }
    if (o.state === 'launched' && f.onGround && dist < 170 && high < 280 && f.state === 'attack' && Math.random() < 0.5) { f.buf = { a: 'jump', t: 0.1 }; return; } if (dist < 125 && f.state === 'ability' && Math.random() < 0.6) { f.buf = { a: 'atk', t: 0.1 }; return; } if (q.length && Math.random() < 0.8) ab(U.pick(q));
  }

  // =====================================================================
  // THE PAN AT HIS FEET
  // =====================================================================
  const G0 = 0.86, G1 = 1.36, BURN = 1.75;
  class Pan {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; this.I = []; this.k = 0; this.idle = 0; this.x = f.x; this.al = 0; this.pop = 0; this.kick = 0; this.was = 0; }
    has(k) { return this.I.some((q) => q.k === k); }
    get golden() { return this.I.length > 0 && this.k >= G0 && this.k <= G1; }
    get burnt() { return this.k >= BURN; }
    /** in it goes. If it's in there already, that's a toss */
    add(k, x, y) { this.idle = 0; this.pop = 1; if (this.has(k)) { this.kick = 1; this.k = max(0.25, this.k - 0.35); Au().play('whoosh', 0.3); return; } this.I.push({ k, x, y, t: 0, v: U.pick(VEG) }); this.k = max(0, this.k - 0.14); }
    take() { const r = { n: this.I.length, k: this.k, gold: this.golden, burnt: this.burnt }; this.I = []; this.k = 0; this.pop = 1; this.idle = 0; this.was = 0; return r; }
    update(dt, m) {
      m = m || this.f.m; const f = this.f; this.t += dt; this.x = U.damp(this.x, f.x, 14, dt); this.al = U.damp(this.al, m.phase === 'fight' && f.hp > 0 ? 1 : 0, 12, dt); this.pop = max(0, this.pop - dt * 4); this.kick = max(0, this.kick - dt * 2.6); if (m.phase !== 'fight') return; f.pup.fx.hot = U.damp(f.pup.fx.hot || 0, this.golden ? 0.6 : 0, 10, dt); if (!this.I.length) return; let inn = false; for (const q of this.I) { if (q.t < 1 && q.t + dt / 0.24 >= 1) { Au().play('fuse', 0.25); Au().play('hiss', 0.35); } q.t = min(1, q.t + dt / 0.24); if (q.t >= 1) inn = true; }
      if (inn) this.k += dt * (soft(f) ? 0.52 : 0.62); this.idle += dt; const z = this.k; if (this.was < G0 && z >= G0) { Au().play('ching', 0.5); this.pop = 1; if (this.I.length === 3) { f.cds[SERVE] = 0; say(f.x, f.y - 190, 'GOLDEN', '#ffcf3a', 30); } } this.was = z; if (z > 3.4) { this.I = []; this.k = 0; this.was = 0; FX.dust(this.x, 0, 5); }
    }
    draw(ctx) {
      const f = this.f; if (this.al < 0.03) return; const x = round(this.x) - (this.I.length ? 38 : 0), y = 24, k = this.k, on = this.I.length, C = A.done(min(2, k)), jig = this.golden ? sin(this.t * 40) * 0.8 : 0; ctx.save(); ctx.globalAlpha = this.al * (on ? 1 : 0.75); ctx.translate(x, y + jig); const z0 = 0.86 * (1 + this.pop * 0.14); ctx.scale(z0, z0); const lift = sin(this.kick * PI) * 40; if (on) for (let i = 0; i < 4; i++) A.flame(ctx, (i - 1.5) * 15, 18, 12 + 3 * sin(this.t * 15 + i * 2), this.t, i, !this.golden);
      this.I.forEach((q, i) => { if (q.t < 1) return; const X = (i - (on - 1) / 2) * 20; ctx.save(); ctx.translate(X, -9 - lift * (1 + 0.15 * i)); ctx.rotate(this.kick * TAU * (i % 2 ? 1 : -1)); if (q.k === 'veg') { bit(ctx, q.v, -5, -3, 7, 0.4, 2); bit(ctx, q.v, 5, -4, 7, -0.4, 2); } else if (q.k === 'meat') layer(ctx, 'patty', 34, { C, lw: 2 }); else if (q.k === 'egg') A.fried(ctx, 34, this.t, 0); else { ctx.translate(0, -5); A.noodles(ctx, 13, 7, this.t, 5, 2); } if (this.burnt) { ctx.globalAlpha *= 0.7; oval(ctx, 0, -5, 15, 8); ctx.fillStyle = B.burnt[0]; ctx.fill(); } ctx.restore(); });
      ctx.rotate(-this.kick * 0.2); A.panSide(ctx, 32, this.golden ? 0.35 : 0, 3, true); ctx.restore();
      ctx.save(); ctx.globalAlpha = this.al; for (const q of this.I) if (q.t < 1) { const u = E.in(q.t), X = U.lerp(q.x, x, u), Y = U.lerp(q.y, y - 14, u) - 70 * sin(u * PI); ctx.save(); ctx.translate(X, Y); ctx.rotate(u * 9); if (q.k === 'veg') bit(ctx, q.v, 0, 0, 12, 0, 3); else if (q.k === 'meat') layer(ctx, 'patty', 40, { C: B.raw, lw: 3 }); else if (q.k === 'egg') { oval(ctx, 0, 0, 10, 13); ink(ctx, '#fff4e2', 3); } else A.noodles(ctx, 17, 11, this.t, 5, 2); ctx.restore(); }
      // how done it is
      if (on) { const w = 84, X = x + 40, Y = y - 14, q = (z) => X + (min(z, 2.1) / 2.1) * w; box(ctx, X - 5, Y - 5, w + 10, 19, 7); ctx.fillStyle = '#f4f1ea'; ctx.fill(); box(ctx, X - 2, Y - 2, w + 4, 13, 4); ctx.fillStyle = B.line; ctx.fill(); ctx.fillStyle = '#efb0b0'; ctx.fillRect(X, Y, w, 9); ctx.fillStyle = '#d99a55'; ctx.fillRect(q(0.5), Y, q(G0) - q(0.5), 9); ctx.fillStyle = '#ffcf3a'; ctx.fillRect(q(G0), Y, q(G1) - q(G0), 9); ctx.fillStyle = '#8a4a26'; ctx.fillRect(q(G1), Y, q(BURN) - q(G1), 9); ctx.fillStyle = '#3a302b'; ctx.fillRect(q(BURN), Y, X + w - q(BURN), 9); path(ctx, [[q(k), Y + 7], [q(k) - 6, Y - 7], [q(k) + 6, Y - 7]]); ink(ctx, '#ffffff', 2.5); const s = this.golden ? 'GOLDEN' : this.burnt ? 'BURNT' : ''; if (s) { ctx.font = '700 17px "Rajdhani", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = B.line; ctx.strokeText(s, X - 1, Y + 22); ctx.fillStyle = this.golden ? '#ffcf3a' : '#c9bfb8'; ctx.fillText(s, X - 1, Y + 22); } } if (this.burnt && Math.random() < 0.2) FX.add({ type: 'smoke', x: x + U.rand(-20, 20), y: y - 20, vy: -60, life: 0.6, size: 14, color: '60,54,50', add: false }); ctx.restore();
    }
  }

  // =====================================================================
  // THE STRING: knife, pan, knife, pan
  // =====================================================================
  const early = (f, t) => { if (t > 0.06) chain(f, 0.06); };
  const combo = [
    { dur: 0.26, cancel: 0.13, lunge: 85, keys: [[0, K.s1w], [0.05, K.s1, E.out], [0.16, K.s1], [0.26, K.idle]], hits: [{ t: 0.045, life: 0.07, ox: 62, oy: -76, hw: 56, hh: 42, dmg: 9, kb: [100, -20], stun: 0.36 }], fx(f, t) { if (f.at(0.03)) { swish(f, STEEL, f.x + 10 * f.facing, f.y - 76, 62, -2.0, 0.5, { flat: 0.6, w: 17 }); Au().play('slice', 0.6); } early(f, t); } },
    { dur: 0.31, cancel: 0.15, lunge: 95, keys: [[0, K.s2w], [0.06, K.s2, E.out], [0.19, K.s2], [0.31, K.idle]], hits: [{ t: 0.055, life: 0.07, ox: 66, oy: -78, hw: 58, hh: 44, dmg: 11, kb: [130, -20], stun: 0.4 }], fx(f, t) { if (f.at(0.045)) { swish(f, IRON, f.x + 14 * f.facing, f.y - 78, 62, 1.6, -0.4, { flat: 0.5, w: 24 }); Au().play('whoosh', 0.5); } if (f.d.landed && !f.d.bong) { f.d.bong = 1; Au().play('clang', 0.45); } early(f, t); } },
    { dur: 0.35, cancel: 0.19, lunge: 120, keys: [[0, K.s3w], [0.07, K.s3w], [0.1, K.s3, E.out], [0.24, K.s3], [0.35, K.idle]], hits: [{ t: 0.09, life: 0.07, ox: 66, oy: -78, hw: 60, hh: 58, dmg: 12, kb: [120, -40], stun: 0.45 }], fx(f, t) { if (f.at(0.08)) { swish(f, STEEL, f.x + 6 * f.facing, f.y - 66, 84, 1.3, -1.2, { w: 20 }); Au().play('slice', 0.8); } early(f, t); } },
    { dur: 0.46, cancel: 0.26, lunge: 85, keys: [[0, K.s4w], [0.1, K.s4w], [0.15, K.s4, E.out], [0.32, K.s4], [0.46, K.idle]], hits: [{ t: 0.13, life: 0.09, ox: 58, oy: -92, hw: 66, hh: 90, dmg: 16, kb: [60, -950], launch: true, heavy: true, pan: 1 }], fx(f, t) { if (f.at(0.12)) { swish(f, IRON, f.x + 4 * f.facing, f.y - 66, 104, 1.5, -1.6, { w: 34, life: 0.3 }); Au().play('whoosh', 0.9); f.m.cam.shake(4); } if (f.d.landed && !f.d.bong) { f.d.bong = 1; Au().play('clang', 0.9); } if (t > 0.17) early(f, t); } },
  ];
  const AIRK = [[[0, K.s1w], [0.05, K.a1, E.out], [0.36, K.a1]], [[0, K.a1], [0.05, K.a2, E.out], [0.36, K.a2]], [[0, K.a3w], [0.08, K.a3w], [0.12, K.a3, E.out], [0.36, K.a3]]];
  const down = (f, o, v) => { if (!loose(o)) return; o.vy = v || 1650; o.vx = f.facing * 80; o.bounced = false; if (o.state === 'launched') o._chB = f; f.m.cam.shake(6); };
  const AIRH = { t: 0.055, life: 0.07, ox: 54, oy: -56, hw: 68, hh: 68, dmg: 9, kb: [50, -430], stun: 0.4, onHit(tg, res, h) { const f = h.owner; if (res !== 'hit' || (f._chA || 0) < 2 || f._chS) return; f._chS = true; Au().play('clang', 0.9); down(f, tg); } };
  const air = {
    dur: 0.36, cancel: 0.18, grav: 0.3, keys: AIRK[0], hits: [AIRH],
    fx(f, t) {
      const n = f._chA || 0; f.keys(AIRK[n], t, 200); if (f.at(0.045)) { const D = f.facing; if (n === 0) swish(f, STEEL, f.x + 12 * D, f.y - 62, 76, -2.1, 0.7, { w: 19 }); else if (n === 1) swish(f, IRON, f.x + 10 * D, f.y - 60, 74, 1.4, -0.9, { w: 26 }); else swish(f, IRON, f.x + 8 * D, f.y - 62, 96, -2.2, 1.35, { w: 38, life: 0.3 }); Au().play(n ? 'whoosh' : 'slice', 0.6); }
      const o = f.opp, gap = (o.x - f.x) * f.facing; if (gap > 70) f.vx = f.facing * min(300, (gap - 70) * 8); if (f.d.landed && o.state === 'launched') { const up = f.y - o.y; f.vy = up > 40 ? max(-460, -up * 6) : min(f.vy, 24); }
      if (t >= 0.14 && t < 0.34 && f.d.landed) { if (f.buf && f.buf.a === 'atk' && n < 2) { f.buf = null; f._chA = n + 1; f.startAttack(0); return; } if (cpu(f) && !f.buf && n < 2 && Math.random() < 0.22) { f._chA = n + 1; f.startAttack(0); return; } if (chain(f, 0.1)) f.atkAir = false; }
    },
  };
  /** straight down, and straight back up again */
  function spring(f, o) { if (!o || o._chB !== f) return; if (o.state !== 'launched') { if (o.state !== 'ko') o._chB = null; } else if (o.bounced && o.vy < 0) { o._chB = null; o.vy = -840; o.vx *= 0.6; FX.dust(o.x, 0, 10); FX.decal(o.x, 0, 60, 'crack', 4); f.m.cam.shake(6); Au().play('heavy', 0.6); } }

  // =====================================================================
  // WHAT'S LEFT ON THE FLOOR
  // =====================================================================
  /** soup. Mind out */
  class Puddle {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.x = x; this.t = 0; this.life = soft(f) ? 2.4 : 3.6; this.n = 1; this.tick = 0.6; this.pop = 0; for (const q of things(f, Puddle)) q.life = min(q.life, q.t + 0.25); }
    update(dt, m) { m = m || this.f.m; const f = this.f, o = f.opp; this.t += dt; this.tick -= dt; this.pop = max(0, this.pop - dt * 4); if (this.t > this.life || m.phase !== 'fight') { this.dead = true; return; } if (!seen(o) || abs(o.x - this.x) > 96 || this.t < 0.3) return; if (o.state === 'launched' && loose(o) && o.inv <= 0 && o.vy > 0 && o.y > -34 && this.n > 0) { this.n--; this.pop = 1; o._chB = null; strike(f, o, { dmg: 6, kb: [30, -790], launch: true, burn: 0.8, unblockable: true, x: this.x }); drops(f, o.x, -10, 10, 520); Au().play('splash', 0.8); } else if (this.tick <= 0 && o.y > -8 && !live(o)) { this.tick = 0.4; o.takeHit({ dmg: 4, chip: true, burn: 0.8, clash: false, element: 'chef', x: this.x }, f, o.x, -14); } }
    draw(ctx) { const t = this.t, u = E.out(min(1, t / 0.2)) * min(1, (this.life - t) / 0.4), w = 98 * u; if (w < 2) return; oval(ctx, this.x, 2, w, 11); ink(ctx, B.broth[1], 4); oval(ctx, this.x - w * 0.15, 0, w * 0.6, 5); ctx.fillStyle = B.broth[2]; ctx.fill(); ctx.save(); ctx.translate(this.x + w * 0.1, 0); A.noodles(ctx, w * 0.6, 6, t, 5, 3); ctx.restore(); if (this.pop > 0) for (let i = -2; i < 3; i++) { const h = (54 - abs(i) * 14) * sin(this.pop * PI); path(ctx, [[this.x + i * 26 - 9, 2], [this.x + i * 30, -h], [this.x + i * 26 + 9, 2]]); ink(ctx, B.broth[2], 3.5); } A.steam(ctx, this.x, -10, w * 1.5, t, 0.5 * u); }
  }
  /** splash */
  function drops(f, x, y, n, v) { for (let i = 0; i < n; i++) { const a = -PI / 2 + U.rand(-1.2, 1.2), s = v * U.rand(0.5, 1.1), q = { x, y, vx: cos(a) * s, vy: sin(a) * s, r: U.rand(4, 9) }; f.m.addEnt(new Bit(f, { life: 0.55, step(dt) { q.vy += 1700 * dt; q.x += q.vx * dt; q.y = min(-3, q.y + q.vy * dt); }, draw(ctx, t, k) { ctx.beginPath(); ctx.arc(q.x, q.y, max(0.5, q.r * (1 - k * k)), 0, TAU); ink(ctx, i % 2 ? B.broth[1] : B.broth[2], 3); } })); } }

  // =====================================================================
  // ORDER UP: the four of them
  // =====================================================================
  const FILL = ['lettuce', 'patty', 'cheese', 'tomato'];
  const DISHES = {
    // top bun, bottom bun, and there they are in the middle
    burger(f, m, x, R) {
      const o = f.opp, near = seen(o) && abs(o.x - x) < 110, D = f.facing, w = 178; let got = false; const T = soft(f) ? 0.34 : 0.26; Au().play('whoosh', 0.9); if (near) { const r = strike(f, o, { dmg: 4, kb: [0, -260], launch: true, tag: 'serve' }); got = r === 'hit' && loose(o); x = o.x; } x = edge(f, x, 60); const y0 = got ? min(-26, o.y + 10) : near ? o.y : 0, S = { x, y: y0, u: 0, sq: 0 }, n = R.n, C = A.done(min(2, R.k));
      m.addEnt(new Bit(f, { life: T + 0.62, layer: 'front', step(dt) { const t = this.t; S.u = E.in(U.clamp(t / T, 0, 1)); S.sq = max(0, S.sq - dt * 4); if (got && t < T) { if (o.state !== 'launched') got = false; else { pin(o, S.x, S.y); o.inv = 0.04; } } if (m.phase !== 'fight') { this.dead = true; if (got && o.hp > 0) o.inv = 0; return; }
        if (t >= T && !S.hit) { S.hit = 1; S.sq = 1; if (got) o.inv = 0; hitAt(f, S.x, S.y - 58, 96, 86, { dmg: R.dmg, kb: [40, -920], kbDir: D, launch: true, heavy: true, guardBreak: true, unblockable: got, tag: 'serve', burn: R.gold || R.burnt ? 1.5 : 0, life: 0.09 }); m.cam.shake(12); Au().play('crunch', 1); Au().play('heavy', 0.8); scraps(f, ['tomato', 'scallion', 'onion', 'cuke'], S.x, S.y - 50, 12, 560); } },
      draw(ctx, t) { const g = S.hit ? U.clamp((t - T - 0.34) / 0.28, 0, 1) : 0, a = 1 - S.u, sq = S.sq * abs(cos(t * 22)); ctx.globalAlpha = 1 - g; ctx.translate(S.x, S.y + 12); ctx.scale(1 + sq * 0.14, 1 - sq * 0.24); ctx.save(); ctx.translate(0, a * 130); layer(ctx, 'bunB', w); if (n > 0) { ctx.translate(0, -TALL.bunB * w * 0.9); layer(ctx, 'lettuce', w * 0.98); } ctx.restore(); const mid = S.hit ? 30 : 88; ctx.save(); ctx.translate(0, -mid - a * 330); let y = 0; for (let i = 1; i <= n; i++) { ctx.save(); ctx.translate(0, y); layer(ctx, FILL[i], w * 0.96, { C, melt: 1 }); ctx.restore(); y -= TALL[FILL[i]] * w * 0.86; } ctx.translate(0, y); layer(ctx, 'bunT', w); ctx.restore(); } }));
    },
    // one, and another one, and another one
    pancakes(f, m, x, R) {
      const o = f.opp, N = R.n + 1, D = f.facing, W = 156, dT = soft(f) ? 0.15 : 0.12, S = { x: seen(o) && abs(o.x - x) < 110 ? o.x : x }, C = A.doneCake(min(2, R.k)); for (let i = 0; i < N; i++) { const last = i === N - 1, T = 0.16 + i * dT, F = { t: -T + 0.16, x: 0, y: 0, hit: 0 }; m.addEnt(new Bit(f, { life: T + 0.62, layer: 'front', step(dt) { F.t += dt; if (m.phase !== 'fight') { this.dead = true; return; } if (!F.hit) { if (seen(o) && abs(o.x - S.x) < 150) S.x = o.x; F.x = S.x; F.y = (o.y < -20 && abs(o.x - S.x) < 60 ? o.y : 0) - 96; if (F.t >= 0.16) { F.hit = 1; const y = F.y + 40; hitAt(f, F.x, y, 78, 74, { dmg: last ? round(R.dmg * 0.55) : round((R.dmg * 0.5) / (N - 1)), kb: last ? [50, -880] : [0, -250], kbDir: D, launch: last || !o.onGround || live(o), heavy: last, noCombo: i > 0 && !last, stun: 0.5, tag: 'serve', burn: R.gold && last ? 1.2 : 0 }); Au().play('palm', 0.9); Au().play('splat', 0.5); m.cam.shake(last ? 10 : 5); F.vx = U.rand(-1, 1) * 260 + (i % 2 ? 90 : -90); F.vy = -240; F.a = 0; drops0(f, F.x, F.y, 5); } } else { F.vy += 2100 * dt; F.x += F.vx * dt; F.y = min(0, F.y + F.vy * dt); if (F.y < 0) F.a += F.vx * 0.02 * dt; else { F.vx *= 0.8; F.a *= 0.6; } } },
      draw(ctx, t) { if (F.t < 0) return; const u = E.in(min(1, F.t / 0.16)), g = F.hit ? U.clamp((t - T - 0.36) / 0.26, 0, 1) : 0, sq = F.hit ? max(0, 1 - (F.t - 0.16) * 6) : 0; ctx.globalAlpha = 1 - g; ctx.translate(F.x, F.y - (F.hit ? 0 : (1 - u) * 420)); ctx.rotate(F.a || 0); ctx.scale(1 + sq * 0.25, F.hit ? 1 - sq * 0.4 : 1.15); layer(ctx, 'cake', W, { C }); if (last) { ctx.translate(0, -TALL.cake * W * 0.9); layer(ctx, 'butter', W, { melt: F.hit ? 0.8 : 0 }); } } })); }
    },
    // slurp
    ramen(f, m, x, R) {
      const o = f.opp, D = U.sign(o.x - f.x) || f.facing, gap = abs(o.x - f.x), lim = soft(f) ? 520 : 860, c = o.center(); f.facing = D; let r = null; if (seen(o) && gap < lim) r = strike(f, o, { dmg: round(R.dmg * 0.3), kb: loose(o) ? [U.clamp((gap - 76) / 0.3, 40, 2600), -330] : [60, -30], kbDir: -D, launch: loose(o), tag: 'serve', x: f.x }); Au().play('slide', 0.5, -1); Au().play('splash', 0.6); const cx = r ? c.x : f.x + D * min(gap, 420), cy = c.y; f.pup.fx.bowl = 1;
      m.addEnt(new Bit(f, { life: 0.36, draw(ctx, t, k) { const h = f.pup.J.hF, u = E.out(min(1, t / 0.06)), p = r === 'hit' ? o.center() : { x: U.lerp(cx, h.x, E.in(k)), y: cy }, ex = U.lerp(h.x, p.x, u), ey = U.lerp(h.y, p.y, u); for (let i = 0; i < 6; i++) { const s = (i - 2.5) * 15, w = 30 * (1 - k); ctx.beginPath(); for (let j = 0; j <= 16; j++) { const v = j / 16, X = U.lerp(h.x, ex, v), Y = U.lerp(h.y, ey, v) + s * sin(v * PI * 0.9 + 0.2) + sin(v * 9 + i * 1.3 - t * 40) * w * v * 0.5; if (j) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); } stroke(ctx, B.line, 13); stroke(ctx, i % 2 ? B.noodle[1] : B.noodle[2], 7.5); } if (r === 'hit') { ctx.translate(p.x, p.y); for (let i = 0; i < 4; i++) { oval(ctx, 0, -26 + i * 18, 27, 10, 0.2 - i * 0.1); stroke(ctx, B.line, 12); stroke(ctx, B.noodle[1], 7); } } } }));
      m.addEnt(new Later(f, 0.28, () => { f.pup.fx.bowl = 0; const hit = r === 'hit' && live(o) && abs(o.x - f.x) < 260, q = o.center(), X = hit ? q.x : f.x + D * 86, Y = hit ? q.y : f.y - 60; hitAt(f, X, Y, 88, 84, { dmg: round(R.dmg * 0.75), kb: [40, -860], kbDir: D, launch: true, heavy: true, guardBreak: true, unblockable: hit, tag: 'serve', burn: 1 }); m.cam.shake(10); Au().play('splash', 1); Au().play('clang', 0.6); drops(f, X, Y, 14, 640); scraps(f, ['scallion', 'pork', 'mush'], X, Y, 8, 520); m.addEnt(new Bit(f, { life: 0.42, draw(ctx, t, k) { const u = E.outBack(min(1, t / 0.08)), g = U.clamp((k - 0.55) / 0.45, 0, 1); ctx.globalAlpha = 1 - g; ctx.translate(X, Y + 46 + g * 40); ctx.scale(u, u); ctx.rotate(D * 0.3 * k); A.dish(ctx, 'ramen', 168, { t }); } })); }));
    },
    // and up, and up, and up
    stirfry(f, m, x, R) {
      const o = f.opp, near = seen(o) && abs(o.x - x) < 120, D = f.facing; x = edge(f, near ? o.x : x, 110); const N = soft(f) ? 2 : 3, TT = soft(f) ? 0.34 : 0.27, S = { x, k: 0, n: 0, f: 0, food: [] }; for (let i = 0; i < 10; i++) S.food.push({ k: U.pick(A.STIR), x: U.rand(-60, 60), h: U.rand(0.6, 1.1), a: U.rand(0, 6) }); let got = false; if (near) { const r = strike(f, o, { dmg: round(R.dmg * 0.25), kb: [0, -300], launch: true, tag: 'serve' }); got = r === 'hit' && loose(o); } Au().play('fire', 0.8); m.cam.shake(6); const end = TT * (N - 1);
      m.addEnt(new Bit(f, { life: end + 0.55, layer: 'front', step(dt) { const t = this.t; S.k = U.damp(S.k, 0, 10, dt); S.f = max(0, S.f - dt * 2.4); if (m.phase !== 'fight') { this.dead = true; if (got && o.hp > 0) o.inv = 0; return; } if (got && t < end) { if (o.state !== 'launched') got = false; else { const u = (t / TT) % 1; pin(o, S.x, -58 - 4 * (120 + 50 * floor(t / TT)) * u * (1 - u)); o.pup && (o.pup.rotKick = u * TAU); o.inv = 0.04; } } const n = min(N, floor(t / TT) + 1); if (n > S.n) { S.n = n; S.k = 1; S.f = 1; const last = n === N; Au().play('fire', 0.6); Au().play('whoosh', 0.7); m.cam.shake(last ? 11 : 6); scraps(f, A.STIR, S.x, -60, last ? 12 : 5, last ? 760 : 420, { a: -PI / 2, spread: 0.7 }); if (got) o.inv = 0; if (last) hitAt(f, S.x, -92, 108, 104, { dmg: round(R.dmg * 0.8), kb: [30, -1000], kbDir: D, launch: true, heavy: true, unblockable: got, tag: 'serve', burn: 1.6, life: 0.09 }); else if (n > 1 && got) strike(f, o, { dmg: 3, kb: [0, -300], launch: true, noCombo: true, tag: 'serve', burn: 0.5 }); } },
      draw(ctx, t) { const g = U.clamp((t - end - 0.27) / 0.28, 0, 1), u = E.outBack(min(1, t / 0.08)) * (1 - g * 0.2); ctx.globalAlpha = 1 - g; for (let i = -2; i < 3; i++) A.flame(ctx, S.x + i * 34, 4, (46 + (140 - abs(i) * 26) * S.f) * (1 - g), t, i); const v = (t / TT) % 1; ctx.translate(S.x, -30 - S.k * 12); ctx.scale(u, u); for (const q of S.food) bit(ctx, q.k, q.x, -12 - (t < end ? 4 * v * (1 - v) * 150 * q.h : 0), 10, q.a + t * 8, 2.6); ctx.rotate(-S.k * 0.14 * D); ctx.scale(-D, 1); A.wok(ctx, 104, 5, 0.3 + S.f * 0.4); } }));
    },
  };
  const drops0 = (f, x, y, n) => { for (let i = 0; i < n; i++) FX.add({ type: 'pixel', x: x + U.rand(-50, 50), y, vx: U.rand(-240, 240), vy: U.rand(-260, -60), ay: 1500, life: 0.4, size: U.rand(4, 7), color: '176,90,28', add: false }); };

  // =====================================================================
  // THE FIVE
  // =====================================================================
  const hang = (f, dt) => { if (!f.onGround) { f.vy = U.damp(f.vy, -10, 12, dt); f.grav = 0.12; f.vx = U.damp(f.vx, 0, 6, dt); } else f.vx = U.damp(f.vx, 0, 12, dt); };
  const abilities = [
    {
      id: 'chop', name: 'Julienne', cd: 3.4, icon: ICON.chop, ai: { gb: false, range: [40, 260], w: 1.1 },
      desc: 'VEGETABLES. Runs in with the knife going so fast you can\'t count it, and flicks them up at the end. In the air it holds them there.',
      start(f) { const d = f.d; d.T = readyT(f, 0.07, 0.18); f.face(); d.n = 0; d.v = 0; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, D = f.facing, gap = (o.x - f.x) * D, N = 5, dT = 0.058; if (t < d.T) { f.vx *= 0.7; if (!f.onGround) hang(f, dt); f.pose(K.s1w, 34); return false; } const u = t - d.T;
        if (!f.onGround) { f.grav = 0.1; f.vy = U.damp(f.vy, seen(o) && o.state === 'launched' && abs(gap) < 160 ? U.clamp((o.y - f.y) * 7, -320, 320) : 0, 14, dt); } if (d.n < N) f.vx = D * (gap > 66 ? min(1050, 320 + (gap - 66) * 7) : gap > 0 ? 110 : 40); else f.vx = U.damp(f.vx, 0, 14, dt); f.pose(d.n < N ? (d.n % 2 ? K.s1 : K.s3) : K.s3, 90);
        if (d.n < N && u >= (gap > 100 && gap < 260 && !d.n ? 0.09 : 0) + d.n * dT + (d.late || 0)) { if (!d.n) d.late = u; d.n++; const last = d.n === N, a = U.rand(-0.35, 0.35); hitAt(f, f.x + D * 64, f.y - 72, 62, 58, { dmg: last ? 8 : 3, kb: last ? [90, -640] : [50, o.onGround ? -10 : -150], kbDir: D, launch: last || !o.onGround, heavy: last, stun: 0.4, noCombo: d.n % 2 === 0, bleed: last ? 1.5 : 0, ch: 'veg', mv: d, life: 0.05 }); swish(f, STEEL, f.x + 24 * D, f.y - 72, 56 + (last ? 26 : 0), last ? 1.3 : (d.n % 2 ? -1.7 : 1.4) + a, last ? -1.5 : (d.n % 2 ? 1 : -1.1) + a, { w: last ? 24 : 13, flat: last ? 1 : 0.7, life: 0.14 }); Au().play(d.n % 2 ? 'slice' : 'tick', 0.7); if (d.landed) { Au().play('crunch', 0.5); scraps(f, VEG, f.x + D * 74, f.y - 70, last ? 7 : 2, 380, { life: 0.5 }); } }
        if (d.n >= N && chain(f, d.T + 0.26)) return false; return u > N * dT + (d.late || 0) + 0.24;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'sear', name: 'Flambe', cd: 4.6, icon: ICON.sear, ai: { gb: true, range: [0, 140], w: 1 },
      desc: 'MEAT. The pan comes down on them, and then it catches fire. They bounce. Breaks a guard. In the air it sends them straight down, and they come straight back up.',
      start(f) { const d = f.d; d.air = !f.onGround; d.T = readyT(f, 0.12, 0.27); f.face(); f.vx = f.facing * 160; f.pup.fx.hot = 0.8; Au().play('fuse', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, D = f.facing; if (d.air) hang(f, dt); else f.vx = U.damp(f.vx, 0, 7, dt); f.pup.fx.hot = d.did ? 0.4 : 1; f.armor = t < d.T && !d.air ? 1 : 0; f.pose(t < d.T ? K.panA : K.panB, t < d.T ? 32 : 80);
        if (t >= d.T && !d.did) { d.did = true; const X = f.x + D * 76, Y = f.y - 60, hi = !d.air && o.state === 'launched' && o.y < -90; hitAt(f, X, Y - 10, 78, 92, { dmg: 17, kb: d.air || hi ? [50, 1500] : [60, -800], kbDir: D, launch: true, heavy: true, guardBreak: true, burn: 1.6, ch: 'meat', mv: d, life: 0.08, onHit(tg, r) { if (r === 'hit') { Au().play('clang', 1); if (d.air || hi) down(f, tg, 1700); } } }); swish(f, HOT, f.x + 8 * D, f.y - 66, 100, -2.1, 1.0, { w: 40, life: 0.28 }); Au().play('fire', 1); m.cam.shake(9); const sd = Math.random() * 9; m.addEnt(new Bit(f, { life: 0.4, draw(ctx, tt, k) { const u = E.out(min(1, tt / 0.09)) * (1 - E.in(k)); for (let i = -2; i < 3; i++) A.flame(ctx, X + i * 30, (d.air ? f.y - 20 : 4), (148 - abs(i) * 32) * u, tt + sd, i); } })); }
        if (d.did && chain(f, d.T + 0.1)) return false; return t > d.T + 0.3;
      },
      cancel(f) { f.armor = 0; f.grav = 1; f.pup.fx.hot = 0; },
    },
    {
      id: 'boil', name: 'Boiling Over', cd: 5.2, icon: ICON.boil, ai: { gb: false, range: [120, 460], w: 0.95, poke: true },
      desc: 'NOODLES. Slings the whole pot at them, soup and all. It leaves a puddle: standing in it hurts, and anyone who lands in it goes back up.',
      start(f) { const d = f.d; d.T = readyT(f, 0.1, 0.22); f.face(); f.vx *= 0.3; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, D = f.facing; hang(f, dt); f.pose(t < d.T ? K.toss0 : K.toss1, t < d.T ? 34 : 60);
        if (t >= d.T && !d.did) {
          d.did = true; const gap = (o.x - f.x) * D, c = o.center(), x1 = edge(f, gap > -20 && gap < 480 ? o.x + U.clamp(o.vx * 0.2, -90, 90) : f.x + D * 300, 40), y1 = gap > -20 && gap < 480 && o.y < -60 ? c.y : -34, x0 = f.x + D * 30, y0 = f.y - 90, T = U.clamp(abs(x1 - x0) / 1500, 0.09, 0.3); Au().play('whoosh', 0.9); const mv = {};
          m.addEnt(new Bit(f, { life: 1, step() { if (m.phase !== 'fight') { this.dead = true; return; } if (this.t < T) return; this.dead = true; const X = near(o, x1, y1) ? o.x : x1; hitAt(f, X, y1 - 16, 82, 78, { dmg: 14, kb: [30, -790], kbDir: D, launch: true, heavy: true, burn: 1.2, ch: 'noodle', mv, life: 0.09 }); m.cam.shake(8); Au().play('splash', 1); Au().play('clang', 0.7); Au().play('hiss', 0.5); drops(f, X, y1, 13, 620); m.addEnt(new Puddle(f, X)); const q = { x: X, y: y1, vx: D * 190, vy: -430, a: 0 }; m.addEnt(new Bit(f, { life: 0.8, layer: 'back', step(dd) { q.vy += 1900 * dd; q.x += q.vx * dd; q.y += q.vy * dd; q.a += D * 9 * dd; if (q.y > -20) { q.y = -20; q.vy *= -0.35; q.vx *= 0.6; } }, draw(ctx, tt, k) { ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.translate(0, 22); A.pot(ctx, 58, 46, undefined, 3.5); } })); },
          draw(ctx, tt) { const u = min(1, tt / T), X = U.lerp(x0, x1, u), Y = U.lerp(y0, y1, u) - 90 * sin(u * PI); ctx.translate(X, Y); ctx.rotate(D * u * 2.4); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo((i - 1.5) * 9, -24); ctx.quadraticCurveTo((i - 1.5) * 9 - D * 30, -54 - i * 5, (i - 1.5) * 9 - D * 58 + sin(tt * 40 + i) * 8, -46); stroke(ctx, B.line, 9); stroke(ctx, B.noodle[1], 5); } ctx.translate(0, 24); A.pot(ctx, 62, 48, undefined, 3.5); } })); d.follow = T;
        }
        if (d.did && f.m && !d.landed && live(o) && o._chP === d) d.landed = true; if (d.did && chain(f, d.T + 0.1)) return false; return t > d.T + 0.34;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'egg', name: 'Over Easy', cd: 6, icon: ICON.egg, ai: { gb: false, range: [60, 400], w: 0.9 },
      desc: 'AN EGG. A big one, cracked over their head. They can\'t see, they can\'t move, and there\'s time to look at the pan. In the air it hangs on to them.',
      start(f) { const d = f.d; d.T = readyT(f, 0.1, 0.24); f.face(); f.vx *= 0.3; const o = f.opp, gap = (o.x - f.x) * f.facing; d.x = edge(f, gap > -30 && gap < 420 ? o.x : f.x + f.facing * 180, 40); if (!live(o)) { const x = d.x; f.m.addEnt(new Bit(f, { layer: 'back', life: d.T + 0.12, draw(ctx, t, k) { ctx.fillStyle = 'rgba(20,18,24,0.35)'; oval(ctx, x, 1, 58 * k, 9 * k); ctx.fill(); } })); } },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; hang(f, dt); f.pose(t < d.T ? K.crack0 : K.crack1, t < d.T ? 34 : 60);
        if (t >= d.T && !d.did) {
          d.did = true; const T = 0.12, S = { x: d.x, y: 0 }, D = f.facing, mv = {}, hold = soft(f) ? 0.45 : 0.85; if (live(o) && abs(o.x - d.x) < 140) S.x = o.x; Au().play('whoosh', 0.6);
          m.addEnt(new Bit(f, { life: T, draw(ctx, tt, k) { const y = (o.y < -20 && abs(o.x - S.x) < 90 ? o.y : 0) - 112; ctx.translate(S.x, U.lerp(y - 330, y, k * k)); ctx.scale(0.94, 1.12); oval(ctx, 0, 0, 40, 46, 0.1); ink(ctx, '#fff4e2', 5); oval(ctx, -13, -16, 9, 13, 0.4); ctx.fillStyle = '#ffffff'; ctx.fill(); }, step() { if (abs(o.x - S.x) < 70) S.x = o.x; } }));
          m.addEnt(new Later(f, T, () => { const near2 = seen(o) && abs(o.x - S.x) < 74, up = near2 && o.y < -20, y = up ? o.y : 0; hitAt(f, S.x, y - 74, 62, 84, { dmg: 11, kb: up ? [0, -260] : [0, 0], kbDir: D, launch: up, daze: up ? 0 : hold, stun: 0.5, heavy: true, ch: 'egg', mv, tag: 'egg', onHit(tg, r) { if (r !== 'hit') return; tg.blind = max(tg.blind || 0, soft(f) ? 0.5 : 1.1); if (up && loose(tg)) tg._chH = { f, t: hold }; egged(f, tg, hold + 0.25); } }); Au().play('snap', 1); Au().play('splat', 0.9); m.cam.shake(6); for (const s of [-1, 1]) { const q = { x: S.x + s * 12, y: y - 118, vx: s * 260, vy: -330, a: 0 }; m.addEnt(new Bit(f, { life: 0.6, step(dd) { q.vy += 1700 * dd; q.x += q.vx * dd; q.y = min(-6, q.y + q.vy * dd); q.a += s * 8 * dd; }, draw(ctx, tt, k) { ctx.globalAlpha = 1 - k * k; ctx.translate(q.x, q.y); ctx.rotate(q.a); path(ctx, [[-30, 0], [-28, 22], [-12, 38], [12, 38], [28, 22], [30, 0], [18, -11], [7, 3], [-6, -10], [-18, 4]]); ink(ctx, '#fff4e2', 4); } })); } if (!near2) { const X = S.x; m.addEnt(new Bit(f, { life: 0.7, layer: 'back', draw(ctx, tt, k) { ctx.globalAlpha = 1 - k * k; ctx.translate(X, -2); A.fried(ctx, 120 * E.outBack(min(1, tt / 0.1)), tt, 0); } })); } }));
        }
        if (d.did && chain(f, d.T + 0.18)) return false; return t > d.T + 0.36;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'serve', name: 'Serve', cd: 1.4, icon: ICON.serve, ai: { gb: false, range: [0, 340], w: 0.5, cond: (f) => !!(f.pan && f.pan.I.length > 1 && f.pan.k > 0.45) },
      desc: 'Order up: whatever\'s in the pan, as the dish he made in the kitchen. More in it hits harder. GOLDEN hits hardest, and a golden pan with three things in it feeds him too. BURNT is burnt.',
      start(f) {
        const d = f.d, C = f.pan, o = f.opp; d.R = C ? C.take() : { n: 0, k: 0 }; const R = d.R, M = made(f); d.id = M.id; d.T = live(o) ? 0.08 : readyT(f, 0.14, 0.27); f.face(); f.vx *= 0.3; if (!R.n) return; R.dmg = round((8 + 8 * R.n) * (R.gold ? 1.3 : R.burnt ? 0.65 : R.k > 0.5 ? 0.95 : 0.75) * (0.88 + 0.08 * M.stars)); const kiss = (R.kiss = R.gold && R.n >= 3); say(f.x, f.y - 178, kiss ? 'CHEF\'S KISS' : R.gold ? 'GOLDEN' : R.burnt ? 'BURNT' : 'ORDER UP', kiss || R.gold ? '#ffcf3a' : R.burnt ? '#b8aca4' : '#ffffff', kiss ? 44 : 32); Au().play('bell', R.gold ? 1 : 0.5); if (kiss) { Au().play('chime', 1); f.cds[CHOP] = f.cds[SEAR] = 0; f.cds[BOIL] *= 0.35; f.cds[EGG] *= 0.35; f.heal ? f.heal(22) : (f.hp = min(f.maxHp, f.hp + 22)); }
        if (R.gold) for (let i = 0; i < 8; i++) FX.add({ type: 'star', x: f.x + U.rand(-60, 60), y: f.y - U.rand(10, 130), vy: -80, life: U.rand(0.3, 0.55), size: U.rand(9, 17), color: '255,207,58', rot: Math.random() * 6 });
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, R = d.R; hang(f, dt); if (!R.n) { f.pose(t < d.T ? K.s2w : K.s2, 50); if (t >= d.T && !d.did) { d.did = true; hitAt(f, f.x + f.facing * 66, f.y - 72, 60, 50, { dmg: 9, kb: [260, -160], kbDir: f.facing, stun: 0.4 }); swish(f, IRON, f.x + 14 * f.facing, f.y - 78, 62, 1.6, -0.4, { flat: 0.5, w: 24 }); Au().play('whoosh', 0.6); } if (d.did && chain(f, d.T + 0.08)) return false; return t > d.T + 0.24; }
        f.pose(t < d.T ? K.call : d.id === 'ramen' ? K.serve : d.id === 'stirfry' ? K.toss1 : K.drop, t < d.T ? 30 : 56);
        if (t >= d.T && !d.did) { d.did = true; const D = f.facing, gap = (o.x - f.x) * D, x = gap > -50 && gap < 390 ? o.x : edge(f, f.x + D * 190, 60); DISHES[d.id](f, m, x, R); }
        const lag = { burger: 0.3, pancakes: 0.2 + R.n * 0.12, ramen: 0.32, stirfry: soft(f) ? 0.36 : 0.56 }[d.id]; if (d.did && chain(f, d.T + lag)) return false; return t > d.T + lag + 0.2;
      },
      cancel(f) { f.grav = 1; f.pup.fx.bowl = 0; },
    },
  ];
  const near = (o, x, y) => seen(o) && abs(o.x - x) < 100 && abs(o.center().y - y) < 110;
  /** wearing it */
  function egged(f, o, T) { f.m.addEnt(new Bit(f, { life: T, layer: 'front', step() { if (!live(o)) { this.t = max(this.t, this.life - 0.16); } }, draw(ctx, t, k) { const J = o.pup.J, u = E.outBack(min(1, t / 0.1)), g = U.clamp((this.life - t) / 0.16, 0, 1); ctx.globalAlpha = g; ctx.translate(J.head.x, J.head.y - 11); ctx.rotate(atan2(J.up.x, -J.up.y) || 0); const W = 78 * u; for (const [x, h] of [[-0.36, 26], [-0.14, 15], [0.12, 22], [0.35, 32]]) { box(ctx, x * W - 7, -5, 14, h * u + 6 * sin(t * 6 + x * 9), 7); ink(ctx, B.egg[1], 3.5); } A.fried(ctx, W, t, 0.1 * sin(t * 12)); } })); }

  // =====================================================================
  // FULL COURSE
  // =====================================================================
  const CUTS = [0.82, 1.04, 1.24, 1.42, 1.72];
  const ultimate = {
    name: 'Full Course', kanji: '料理', icon: (ctx, s) => ICON.serve(ctx, s * 1.1),
    desc: 'They\'re on the menu. A knife the size of a bus, a wok to match, and then a plate, a lid, and the dish he made this morning. Once per match, at 50% HP or lower.',
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width, dir = U.sign(o.x - f.x) || f.facing; for (const C of [Puddle, Later]) for (const q of things(f, C)) q.dead = true; if (f.pan) f.pan.take(); o.inv = 0; o._chH = null; o.setState('ultVictim', true); o.vx = o.vy = 0; f.facing = dir; const cx = U.clamp(o.x, 440, W - 440), on = () => m.cine === c, d = (c.d = { dir, cx, noHUD: true, board: 0, knife: null, wok: 0, wk: 0, fl: 0, plate: 0, dish: 0, lid: null, id: made(f).id, stars: made(f).stars });
      m.addEnt(new Bit(f, { layer: 'back', life: 1e9, step() { if (!on()) this.dead = true; }, draw(ctx) { const t = m.t || 0; if (d.board > 0.01) { const x = d.cx + (1 - d.board) * dir * 900; box(ctx, x - 250, -26, 500, 34, 10); ink(ctx, B.wood[1], 6); box(ctx, x - 242, -23, 484, 9, 4); ctx.fillStyle = B.wood[2]; ctx.fill(); } if (d.wok > 0.01) { for (let i = -4; i < 5; i++) A.flame(ctx, d.cx + i * 46, 6, (70 + (400 - abs(i) * 62) * d.fl) * d.wok, t, i); } if (d.plate > 0.01) { ctx.save(); ctx.translate(d.cx, -4 - (1 - d.plate) * 20); A.plate(ctx, 470 * E.outBack(min(1, d.plate))); ctx.restore(); } } }));
      m.addEnt(new Bit(f, { layer: 'front', life: 1e9, step() { if (!on()) this.dead = true; }, draw(ctx) {
        const t = m.t || 0; if (d.wok > 0.01) { ctx.save(); ctx.translate(d.cx, -58 - d.wk * 26 + (1 - d.wok) * 160); ctx.rotate(-d.wk * 0.12 * dir); ctx.scale(-dir, 1); A.wok(ctx, 200, 8, 0.25 + d.fl * 0.5); ctx.restore(); }
        const Q = d.knife; if (Q) { const u = Q.t < 0 ? 0 : E.out(min(1, Q.t / 0.05)), y = Q.t < 0 ? -330 - 90 * E.out(U.clamp(1 + Q.t / 0.16, 0, 1)) : U.lerp(-420, -34, u); ctx.save(); ctx.translate(d.cx - dir * 250 + Q.x, y); ctx.scale(dir, 1); ctx.rotate(Q.t < 0 ? -0.16 : 0.0); A.knife(ctx, 520, 9); ctx.restore(); }
        if (d.dish > 0.01 && !(d.lid !== null && d.lid < 6 && !d.la && !d.lx)) { ctx.save(); ctx.translate(d.cx, 4 - (1 - d.dish) * 600); A.dish(ctx, d.id, 380, { t }); ctx.restore(); } if (d.lid !== null) { ctx.save(); ctx.translate(d.cx + (d.lx || 0), -8 - d.lid); ctx.rotate(d.la || 0); A.cloche(ctx, 206, 8); ctx.restore(); } } }));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.dir, was = d.pt || 0, at = (x) => was < x && t >= x, boss = o.def.boss; d.pt = t; f.vx = f.vy = o.vx = o.vy = 0; m.gradeT.dark = 0.3; if (d.knife) { d.knife.t += dt; } d.wk = U.damp(d.wk, 0, 9, dt); d.fl = max(0, d.fl - dt * 1.5); o.facing = -D; if (!d.fin) o.x = U.damp(o.x, d.cx, 10, dt); f.y = U.damp(f.y, 0, 12, dt); f.onGround = f.y > -2; f.x = U.damp(f.x, d.cx - D * (t < 1.95 ? 250 : 330), 8, dt); f.facing = D; const oy = (y, k) => { if (!boss) { o.y = U.damp(o.y, y, k || 14, dt); o.onGround = false; } };
      if (t < 1.95) { // onto the board
        d.board = E.out(U.clamp((t - 0.1) / 0.3, 0, 1)); oy(-26); if (at(0.12)) { Au().play('whoosh', 1); say(f.x, -230, 'ORDER IN!', '#ffffff', 40); } if (at(0.38)) { Au().play('thunk', 1); m.cam.shake(8); } let nx = -1; for (let i = 0; i < CUTS.length; i++) if (t < CUTS[i] + 0.09) { nx = i; break; } if (nx >= 0 && t > 0.6) { const T = CUTS[nx]; d.knife = d.knife && d.knife.i === nx ? d.knife : { i: nx, t: t - T, x: [-50, 34, -24, 48, 0][nx] * D }; } else if (nx < 0) d.knife = null;
        CUTS.forEach((T, i) => { if (!at(T)) return; const last = i === 4, p = o.center(); m.ultHit(c, last ? 14 : 8, { stop: last ? 0.09 : 0.03, shake: last ? 16 : 9, sfx: 'slice', power: last ? 1 : 0.6 }); Au().play('crunch', 0.8); Au().play('thunk', 0.8); scraps(f, VEG.concat('onion'), p.x + (last ? 0 : d.knife ? d.knife.x : 0), p.y, last ? 16 : 7, last ? 760 : 520); if (!boss) o.y -= last ? 90 : 26; }); f.pose(t < 0.6 ? K.cutin : CUTS.some((T) => t >= T - 0.02 && t < T + 0.08) ? K.panB : K.s1w, t < 0.6 ? 14 : 60); o.pup.set(floor(t * 8) % 2 ? PO.hurt : PO.hurt2 || PO.hurt, 26); m.focus = { x: d.cx - D * 40, y: -170, z: 0.96, k: 5 }; return false; }
      if (t < 3.5) { // into the wok
        d.knife = null; d.board = max(0, d.board - dt * 5); d.wok = U.clamp((t - 1.95) / 0.16, 0, 1) * (t > 3.2 ? U.clamp((3.42 - t) / 0.2, 0, 1) : 1); const J = [2.16, 2.72, 3.3], n = t < J[0] ? -1 : t < J[1] ? 0 : 1; if (at(2.0)) { Au().play('clang', 1); Au().play('fire', 1); m.cam.shake(8); }
        if (n < 0) oy(-96, 18); else { const u = min(1, (t - J[n]) / (J[n + 1] - J[n])); if (!boss) { o.y = -96 - 4 * (n ? 330 : 230) * u * (1 - u); o.onGround = false; } } for (let i = 0; i < 2; i++) if (at(J[i])) { d.wk = 1; d.fl = 1; m.ultHit(c, 13, { stop: 0.05, shake: 12, sfx: 'fire', power: 0.9 }); Au().play('whoosh', 1); say(d.cx, -330, i ? 'HIGHER!' : 'TOSS!', '#ffcf3a', 48); scraps(f, A.STIR, d.cx, -90, 14, 900, { a: -PI / 2, spread: 0.5, w: 120, life: 1 }); }
        f.pose(J.some((T) => t >= T && t < T + 0.24) ? K.toss1 : K.toss0, 44); o.pup.set(n >= 0 ? PO.launch || PO.hurt : PO.hurt, 20); d.plate = U.clamp((t - 3.24) / 0.14, 0, 1); m.focus = { x: d.cx - D * 40, y: n >= 0 ? -270 : -190, z: 0.88, k: 5 }; return false; }
      if (!d.fin) { // and plated
        d.wok = 0; d.plate = 1; oy(-20, 20); d.dish = E.in(U.clamp((t - 3.5) / 0.2, 0, 1)); if (at(3.7)) { m.ultHit(c, 12, { stop: 0.05, shake: 14, sfx: 'heavy', power: 1 }); Au().play('splat', 1); FX.dust(d.cx, 0, 14); } if (t > 3.86) d.lid = U.lerp(560, 0, E.in(U.clamp((t - 3.86) / 0.16, 0, 1))); if (at(4.02)) { Au().play('clang', 1.2); m.cam.shake(12); } if (at(4.36)) { Au().play('bell', 1.2); say(f.x, -220, 'ORDER UP', '#ffffff', 44); }
        f.pose(t < 3.86 ? K.drop : t < 4.3 ? K.present : t < 4.62 ? K.kiss : K.kiss2, 16); o.pup.set(PO.hurt, 12); m.focus = { x: d.cx - D * 70 * U.clamp((t - 3.9) * 2, 0, 1), y: -150, z: 1.08, k: 5 };
        if (t >= 4.7) { d.fin = t; Au().play('boom', 1); Au().play('applause', 0.7); scraps(f, d.id === 'burger' ? VEG.concat('onion') : d.id === 'ramen' ? ['pork', 'scallion', 'mush'] : A.STIR, d.cx, -90, 30, 1100, { life: 1.2, s: 1.4, w: 100 }); say(d.cx, -330, d.stars === 3 ? 'CHEF\'S KISS' : 'BON APPETIT', '#ffcf3a', 70); m.addEnt(new Bit(f, { life: 0.5, draw(ctx, tt, k) { ctx.globalAlpha = 1 - k; ctx.translate(d.cx, -110); A.star(ctx, 0, 0, 120 + 330 * E.out(k), k * 0.5); ink(ctx, '#ffcf3a', 9); A.star(ctx, 0, 0, 70 + 200 * E.out(k), k * 0.5); ctx.fillStyle = '#ffffff'; ctx.fill(); } })); m.ultFinish(c, 82, D * 700, -900); }
        return false; }
      const u = t - d.fin; d.dish = max(0, 1 - u * 9) > 0 ? 1 : 0; d.lid = 700 * E.out(min(1, u / 0.5)); d.lx = D * 460 * u; d.la = D * 5 * u; if (u > 0.55) d.lid = null; d.plate = max(0, 1 - u * 3); f.pose(u < 0.4 ? K.kiss2 : K.victory, 12); m.focus = { x: (f.x + o.x) / 2, y: -170, z: 0.9, k: 4 }; return u > 0.9;
    },
  };

  // =====================================================================
  // THE CPU
  // =====================================================================
  function think(ai, f, o, c) {
    const C = f.pan, r = Math.random(), dist = c.dist, dy = abs(c.dy || 0), D = U.sign(o.x - f.x) || 1, go = (i) => { ai.press('ab', i); return true; }; if (!C) return false; const n = C.I.length, ram = made(f).id === 'ramen';
    if (n && ai.ok(SERVE) && dist < (ram ? 640 : 340) && dy < 260) { if (C.golden && (live(o) ? r < 0.45 : r < 0.05 + 0.04 * n)) return go(SERVE); if (C.k > G1 && r < 0.2) return go(SERVE); if (n === 3 && C.k > 0.6 && live(o) && r < 0.05) return go(SERVE); }
    void D; if (c.threat) return false; if (o.state === 'block' && dist < 130 && f.onGround && ai.ok(SEAR) && r < 0.3) return go(SEAR); if (dist > 130 && dist < 460 && dy < 200 && ai.ok(BOIL) && r < (C.has('noodle') ? 0.04 : 0.1)) return go(BOIL); if (dist > 60 && dist < 400 && dy < 220 && ai.ok(EGG) && r < (C.has('egg') ? 0.04 : 0.09)) return go(EGG); if (dist < 250 && dy < 60 && ai.ok(CHOP) && r < 0.11) return go(CHOP); if (dist < 120 && dy < 100 && ai.ok(SEAR) && r < 0.08) return go(SEAR); return false;
  }

  // =====================================================================
  // HIM
  // =====================================================================
  const introKeys = [[0, K.taste], [0.5, K.taste], [0.62, K.crack0, E.out], [0.95, K.s1w], [1.05, K.s1, E.out], [1.25, K.s2w], [1.35, K.s2, E.out], [1.6, K.call, E.out], [1.95, K.idle]];
  const CHEF = {
    id: 'chef', name: 'CHEF', title: 'The Head Chef', kanji: '厨', element: 'chef', elementRGB: RGB, ghostColor: 'rgb(246,240,230)', trailRGB: '255,244,230',
    bio: 'He ran the busiest kitchen in the valley for thirty years, and he ran it like a fight: every order on time, every plate perfect. This year he hung up a sign, CLOSED FOR THE TOURNAMENT, and brought his knives. He still won\'t start until he\'s cooked something.',
    unlock: {
      hint: 'Win a HARD play-mode tournament as each of his kitchen brigade: Flaris (the stove), Sikle (the knives), Ringo (the plates) and Kari (the harvest).',
      tease: 'Somewhere in the valley a kitchen is short four cooks...',
      progress: () => BRIGADE.filter((id) => SL.Skins.hard(id)).length + '/4 done',
      when: (ev) => ev.type === 'tourney' && ev.level === 'hard' && !ev.chaos && !!ev.you && ev.champion === ev.you &&
        BRIGADE.every((id) => id === ev.champion || SL.Skins.hard(id)) && BRIGADE.includes(ev.champion),
    },
    style: { color: WHITE, colorBack: WHITE_B, glowRGB: RGB, width: 5.8, parts: { armF: WHITE, armB: WHITE_B, legF: WHITE, legB: WHITE_B, torso: WHITE, head: WHITE } }, colors: { main: RED, light: '#fff4e6', dark: '#3a1a14' },
    stats: { hp: 1060, speed: 600, jump: 1120 }, dash: { speed: 1500, dur: 0.17, cd: 0.5, air: 1 }, ai: { range: [60, 150], abilityRate: 1, retreat: 0.14, dashRate: 1.2, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory }, combo, air, abilities, ultimate, K, workshop: SL.ChefKitchen,
    decor: { mid: A.mid, hair: A.hat, weapon: A.apron, front: A.front },
    onDealHit(f, o, h) {
      if (f.combo >= 20 && f.state !== 'ult' && loose(o)) { h.kb = [f.combo >= 24 ? 900 : 560, -260]; h.launch = true; h.daze = 0; o._chH = null; } // a long one always ends: they're sent off
      landed(f); const C = f.pan; if (!C || !h.dmg || !h.ch || !h.mv || h.mv.ing) return; h.mv.ing = 1; const q = o.center(); C.add(h.ch, q.x, q.y);
    },
    ambient(f, dt) {
      const X = f.pup.fx, st = f.state; X.vx = U.damp(X.vx || 0, -f.vx, 9, dt); X.vy = U.damp(X.vy || 0, f.onGround ? 0 : f.vy, 9, dt); const M = made(f); X.stars = M.stars; if (!f.m || !f.maxHp) return; const m = f.m, o = f.opp; if (m.phase === 'fight') { X.tool = f.state === 'ability' && (f.abI === BOIL || f.abI === EGG) ? 'none' : 'knife'; X.pan = f.state === 'ability' && f.abI === BOIL ? 'none' : 'pan'; }
      if (!f.pan || f.pan.dead || f.pan.m !== m || m.ents.indexOf(f.pan) < 0) { f.pan = null; X.hot = 0; if (m.phase === 'fight' && o) { f.pan = m.addEnt(new Pan(f)); if (f.pan) f.pan.m = m; } } if (st !== 'attack') { f._chA = 0; f._chS = false; }
      if (o) { spring(f, o); const H = o._chH; if (H && H.f === f) { H.t -= dt; if (H.t <= 0 || o.state !== 'launched') o._chH = null; else if (o.vy > 30) o.vy = 30; } }
      f.dmgMult = (f === m.player ? 1.12 : soft(f) ? 0.72 : 0.72) * (0.97 + 0.025 * M.stars);
    },
    dashFx(f) { scraps(f, ['scallion', 'carrot'], f.x, f.y - 40, 2, 220, { a: f.facing > 0 ? PI : 0, life: 0.4, s: 0.8 }); },
    jumpFx(f) { SL.Elements.chef.jump(f.x, f.y); },
    intro(f, tmp, t) {
      // tastes it. Needs something. No, it doesn't
      SL.samplePose(introKeys, t, tmp); if (!f.m) return; const D = f.facing, X = f.pup.fx; X.tool = t < 0.75 ? 'spoon' : 'knife'; X.pan = 'pan'; if (f.at(0.1)) Au().play('pluck', 0.4); if (f.at(0.78)) Au().play('ching', 0.6); if (f.at(1.02)) { swish(f, STEEL, f.x + 10 * D, f.y - 76, 62, -2.0, 0.5, { flat: 0.6, w: 17 }); Au().play('slice', 0.6); } if (f.at(1.32)) { swish(f, IRON, f.x + 14 * D, f.y - 78, 62, 1.6, -0.4, { flat: 0.5, w: 24 }); Au().play('clang', 0.5); } if (f.at(1.62)) Au().play('bell', 0.7);
    },
    victory(f, tmp, t) {
      // and there it is
      SL.copyPose(tmp, t < 0.7 ? K.present : t < 1.3 ? K.kiss : K.kiss2); f.pup.fx.tool = 'none'; f.pup.fx.pan = 'none'; if (!f.m) return; if (f.at(0.1)) { Au().play('bell', 0.7); const x = f.x + f.facing * 92, id = made(f).id; f.m.addEnt(new Bit(f, { life: 1e9, step() { if (f.state !== 'victory') this.dead = true; }, draw(ctx, tt) { ctx.translate(x, 2); const u = E.outBack(min(1, tt / 0.18)); ctx.save(); ctx.scale(u, u); A.dish(ctx, id, 104, { t: tt }); ctx.restore(); if (tt > 0.6) A.steam(ctx, 0, -56, 84, tt, 0.8); const v = E.in(U.clamp((tt - 0.4) / 0.3, 0, 1)); if (v < 1) { ctx.translate(v * f.facing * 60, -4 - v * 190); ctx.rotate(v * f.facing); ctx.globalAlpha = 1 - v; A.cloche(ctx, 58, 3.5); } } })); } if (f.at(0.55)) Au().play('whoosh', 0.5); if (f.at(1.3)) Au().play('chime', 0.7);
    },
  };
  const BRIGADE = ['flaris', 'sikle', 'ringo', 'kari'];
  SL.Roster.push(CHEF);
  SL.ChefKit = { K, bits, made, ICON, drawIngr(ctx, kind, x, y, rot) { if (kind === 'egg') A.halfEgg(ctx, x, y, 11, rot || 0); else bit(ctx, kind === 'mushroom' ? 'mush' : kind, x, y, 11, rot || 0); } };
})();
