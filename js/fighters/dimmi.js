/* =====================================================================
   DIMMI — The House (luck)
   Grew up dealing cards in a back room where nobody ever left a winner.

   TWENTY-ONE: every blow of his has a card on it, always the same one, and
   landing it deals it. The count's on the floor under him. Show your hand
   at any time and it pays what it's worth; make exactly twenty-one and it
   pays like a jackpot and gives him all his moves back; go one over, and
   it's bust, and it pays nothing at all.

     the string   2 3 4 5        Deal 'Em        7
     in the air   2 3 5          Loaded Dice     1 to 6: how far it's rolled
                                 Roulette        a king, 10
                                 Double/Nothing  an ace, 1 or 11

   So there's no luck in it whatever. Don't tell anyone.
   (The art's in dimmi-art.js.)
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, E = U.ease, A = SL.DimmiArt, { sin, cos, min, max, abs, PI, hypot, atan2, floor, round } = Math, TAU = PI * 2;
  const Au = () => SL.Audio, { pal, card, chip, coin, die, wheel, finger, suit, sym, scatter, spill, glint, spread, Bit, ICON } = A;
  const RED = '216,50,60', GOLD = '255,206,84';
  const DEAL = 0, DICE = 1, WHEEL = 2, COIN = 3, SHOW = 4;
  const HURT = { hurt: 1, launched: 1, frozen: 1, dazed: 1, stone: 1 };

  SL.Elements.luck = {
    rgb: GOLD, card: 'ember', sfx: 'hit',
    hit(x, y, p) { for (let i = 0; i < 2 + round(p * 2); i++) FX.add({ type: 'star', x: x + U.rand(-16, 16), y: y + U.rand(-16, 16), vx: U.rand(-140, 140), vy: U.rand(-200, -40), size: 10, life: 0.3, color: GOLD, rot: Math.random() * 6 }); },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 40, life: 0.2, color: GOLD, w: 3, flat: 0.35 }); },
    mote(x, y, vx, vy) { FX.add({ type: 'glow', x, y, vx, vy, life: 0.4, size: 6, size1: 1, color: GOLD }); },
  };

  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = Object.assign({
    idle: P(0.0, -0.05, 0.35, 0.9, -0.3, 1.2, 0.2, -0.15, -0.25, -0.1),
    flick: P(0.2, -0.1, 1.75, 0.1, -0.6, 1.4, 0.35, -0.3, -0.35, -0.1),
    windup: P(-0.25, 0.05, -1.2, 1.4, 0.4, 1.4, 0.2, -0.2, -0.4, -0.1),
    toss: P(-0.1, 0.25, 2.3, 0.4, -0.5, 1.3, 0.2, -0.2, -0.3, -0.1),
    snap: P(0.05, -0.2, 1.4, 1.6, -0.4, 1.3, 0.25, -0.2, -0.3, -0.1),
    shrug: P(0.0, 0.2, 1.1, 1.9, -1.1, -1.7, 0.2, -0.15, -0.25, -0.1),
    lean: P(-0.2, 0.15, -0.4, 1.8, -0.5, 1.7, 0.4, -0.2, -0.1, -0.1),
    portrait: P(0.0, -0.1, 0.4, 1.0, 1.4, 1.6, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.1, -0.25, 2.6, 0.5, -0.5, 1.4, 0.3, -0.2, -0.3, -0.1),
  }, A.K);

  const quiet = () => SL.Settings.get('hideCallouts');
  const say = (x, y, s, col, size) => { if (!quiet()) FX.text(x, y, s, col || '#ffd254', size || 28); };
  const loose = (o) => !o.def.boss && !o.noStag, live = (o) => HURT[o.state] && o.hp > 0;
  const borrow = (o, kv) => { kv.br = 1; if (!o.kv || (o.kv.br && !o.kv.hide)) o.kv = kv; }, giveBack = (o, kv) => { if (o.kv === kv) o.kv = null; };
  const human = (f) => !!(f.m && f === f.m.player), cpu = (f) => !!(f.ctrl && f.ctrl.L && !human(f));
  const hitAt = (f, x, y, hw, hh, o) => f.hitbox(Object.assign({ attach: null, flip: false, x, y, hw, hh, life: 0.07, clash: false }, o));
  const swing = (f, x, y, r, a0, a1, o) => spread(f, f.x + x * f.facing, f.y + y, r, a0, a1, o);
  const things = (f, C) => (f.m ? f.m.ents.filter((e) => e instanceof C && e.f === f && !e.dead) : []);
  const readyT = (f, a, b) => (SL.vsHuman(f) ? b : a);
  const landed = (f) => { if (f.d && (f.state === 'attack' || f.state === 'ability')) f.d.landed = true; };
  /** the wheel with somebody on it, if there is one */
  const held = (f) => things(f, Wheel).find((w) => w.on);
  const VAL = (r) => (r === 'K' ? 10 : r === 'A' ? 11 : +r);

  // =====================================================================
  // ANYTHING INTO ANYTHING
  // =====================================================================
  const stop = (f) => { if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, f.m); f.armor = 0; f.grav = 1; f.pup.trailOn = null; f.pup.alpha = 1; };
  function chain(f, minT) {
    if (!f.d || !f.d.landed || f.st < (minT || 0.05)) return false; const m = f.m; if (!f.buf && cpu(f)) cpuChain(f); const b = f.buf; if (!b) return false;
    if (b.a === 'jump') { f.buf = null; stop(f); f.onGround = false; f.plat = null; f.vy = -f.def.stats.jump * 0.98; f.jumps = max(0, (f.maxJumps || 2) - 1); f.setState('air', true); FX.dust(f.x, f.y, 4); return true; }
    if (b.a === 'ab' && f.cds[b.i] <= 0 && f.abilityOK(b.i) && (b.i === DEAL || !(f.state === 'ability' && f.abI === b.i))) { f.buf = null; stop(f); f.startAbility(b.i); return true; }
    if (b.a === 'atk' && f.state === 'ability') { f.buf = null; stop(f); f.setState(f.onGround ? 'idle' : 'air', true); f.startAttack(0); return true; }
    if (b.a === 'dash' && f.dashCd <= 0 && (f.onGround || f.airDashes > 0) && f.state === 'ability') { f.buf = null; stop(f); f.startDash(); return true; }
    if (b.a === 'ult' && f.canUlt()) { f.buf = null; stop(f); m.startUlt(f); return true; }
    return false;
  }
  /** the CPU can count. (it doesn't always want to) */
  function cpuChain(f) {
    const o = f.opp, L = f.ctrl.L, H = f.hnd; if (!H || !live(o) || Math.random() > (L.abil || 0.7) * 0.16) return; const dist = abs(o.x - f.x), high = f.y - o.y, ab = (i) => { f.buf = { a: 'ab', i, t: 0.1 }; }, ok = (i) => f.cds[i] <= 0 && f.abilityOK(i) && !(f.state === 'ability' && f.abI === i), n = H.total, left = 21 - n;
    if (things(f, Wheel).some((w) => w.on)) { if (f.state === 'ability') f.buf = { a: 'atk', t: 0.1 }; return; }
    if (n === 21 && ok(SHOW)) return ab(SHOW); if (n >= 17 && ok(SHOW) && Math.random() < 0.5) return ab(SHOW);
    if (left === 7 && ok(DEAL) && dist < 330) return ab(DEAL); if ((left === 10 || left === 11) && dist < 260) { if (left === 11 && ok(COIN) && dist < 130) return ab(COIN); if (left === 10 && ok(WHEEL)) return ab(WHEEL); }
    if (left <= 6 && ok(DICE) && dist < 420 && f.onGround) return ab(DICE);
    const q = []; if (ok(COIN) && dist < 125 && high < 150) q.push(COIN); if (ok(DEAL) && dist < 330 && left >= 7) q.push(DEAL); if (ok(WHEEL) && dist < 300 && left >= 10) q.push(WHEEL); if (ok(DICE) && dist < 400 && f.onGround && left >= 6) q.push(DICE);
    if (dist < 125 && f.state === 'ability') { f.buf = { a: 'atk', t: 0.1 }; return; } if (o.state === 'launched' && f.onGround && dist < 170 && high < 260 && f.state === 'attack' && Math.random() < 0.6) { f.buf = { a: 'jump', t: 0.1 }; return; } if (q.length && Math.random() < 0.75) ab(U.pick(q));
  }

  // =====================================================================
  // THE HAND
  // =====================================================================
  const KEEP = 9, KEEP_H = 6;
  class Hand {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; this.cards = []; this.total = 0; this.dbl = 0; this.idle = 0; this.x = f.x; this.a = 0; this.pop = 0; this.bad = 0; this.n = 0; }
    count() { let s = 0, a = 0; for (const c of this.cards) { s += VAL(c.r); if (c.r === 'A') a++; } while (s > 21 && a--) s -= 10; return (this.total = s); }
    /** deal him one. From where it landed */
    deal(r, x, y) {
      const f = this.f; this.idle = 0; if (this.total === 21 || this.bad > 0) return; r = String(r); const n = this.n++; this.cards.push({ r, k: 'SHDC'[n % 4], t: 0, x, y }); const was = this.total; this.count(); this.pop = 1; Au().play('card', 0.9);
      if (this.total > 21) this.bust(); else if (this.total === 21) { say(f.x, f.y - 178, this.cards.length === 2 ? 'NATURAL' : 'TWENTY-ONE', '#ffd254', 34); Au().play('chip', 1.1); Au().play('coin', 0.8); glint(f.x, f.y - 70, 10, pal(f)); f.cds[SHOW] = 0; } else if (was < 17 && this.total >= 17) Au().play('chip', 0.7);
    }
    bust() {
      const f = this.f; say(f.x, f.y - 178, `BUST! ${this.total}`, '#ff5a64', 38); Au().play('thunk', 0.8); this.bad = 0.9; this.badN = this.total; scatter(f, this.x, -6, this.cards.length, 330, { a: -PI / 2, spread: 0.9, s: 1, life: 0.8 }); f.cds[SHOW] = max(f.cds[SHOW], 2);
      if (this.dbl) { this.dbl = 0; f.hp = max(1, f.hp - 26); f.pup.flash = 0.06; spill(f, f.x, f.y - 60, 3, 380); say(f.x, f.y - 146, 'NOTHING', '#e6e0d6', 26); } this.cards = []; this.total = 0;
    }
    take() { const c = this.cards; this.cards = []; this.total = 0; this.dbl = 0; return c; }
    update(dt, m) {
      m = m || this.f.m; const f = this.f; this.t += dt; this.x = U.damp(this.x, f.x, 14, dt); this.a = U.damp(this.a, m.phase === 'fight' && f.hp > 0 ? 1 : 0, 12, dt); this.pop = max(0, this.pop - dt * 4); this.bad = max(0, this.bad - dt); for (const c of this.cards) c.t += dt; if (m.phase !== 'fight') { if (m.phase === 'result') { this.cards = []; this.total = 0; this.dbl = 0; } return; }
      if (f.hp <= 0) return; if (this.cards.length) { this.idle += dt; if (this.idle > (SL.vsHuman(f) ? KEEP_H : KEEP)) { scatter(f, this.x, -4, this.cards.length, 120, { a: -PI / 2, s: 0.9, life: 0.5 }); this.cards = []; this.total = 0; this.idle = 0; } }
    }
    draw(ctx) {
      const f = this.f, B = pal(f), Q = this.cards, n = Q.length;
      // a coin that's been won keeps him company until it's spent
      if (this.dbl && f.hp > 0 && f.pup.alpha > 0.2) { const a = this.t * 3.4; coin(ctx, f.x + cos(a) * 40, f.y - 70 + sin(a) * 10, 11, this.t * 9, B); }
      if (this.a < 0.03 || (!n && this.bad <= 0)) return; const T = this.total, hot = T === 21, g = min(17, 92 / max(1, n)), w = (n - 1) * g, y = 28; ctx.save(); ctx.globalAlpha = this.a; ctx.translate(round(this.x), 0); const old = this.idle > 4.5 ? 0.5 + 0.5 * sin(this.t * 12) : 1; ctx.globalAlpha *= 0.55 + 0.45 * old; const x0 = -w / 2 - 17;
      for (let i = 0; i < n; i++) { const c = Q[i], u = E.out(min(1, c.t / 0.2)), tx = x0 + i * g, a = (i - (n - 1) / 2) * 0.05; card(ctx, U.lerp(c.x - this.x, tx, u), U.lerp(c.y, y + abs(a) * 9 - (hot ? 3 + 3 * sin(this.t * 7 + i) : 0), u) - 60 * sin(u * PI), a + (1 - u) * 7, 1.22, B, { r: c.r, k: c.k, flip: u < 0.5 ? -1 : 1, gold: hot }); }
      const bx = n ? w / 2 + 14 : 0, s = 1 + this.pop * 0.35, bad = this.bad > 0; ctx.translate(bx, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 17, 0, TAU); A.inked(ctx, bad ? B.red : hot ? B.gold : T >= 17 ? B.green : B.line, B, 3); ctx.strokeStyle = hot || T >= 17 || bad ? '#ffffff' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.stroke(); ctx.fillStyle = hot ? B.line : '#ffffff'; ctx.font = '700 20px "Rajdhani", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(bad ? this.badN : T, 0, 1.5); ctx.restore();
    }
  }
  const deal = (f, r, x, y) => { if (f.hnd) f.hnd.deal(r, x, y); };

  // =====================================================================
  // THE STRING
  // =====================================================================
  const early = (f, t) => { if (t > 0.06) chain(f, 0.06); };
  const combo = [
    // a card, on the back of the hand
    { dur: 0.28, cancel: 0.13, lunge: 70, keys: [[0, K.s1w], [0.05, K.s1, E.out], [0.17, K.s1], [0.28, K.idle]], hits: [{ t: 0.045, life: 0.07, ox: 58, oy: -82, hw: 56, hh: 42, dmg: 9, kb: [90, -20], stun: 0.36, card: '2' }], fx(f, t) { if (f.at(0.03)) { swing(f, 12, -80, 66, -2.5, 0.5, { flat: 0.55, s: 0.95, life: 0.26 }); Au().play('card', 0.8); } early(f, t); } },
    // his shoe
    { dur: 0.32, cancel: 0.16, lunge: 90, keys: [[0, K.s2w], [0.07, K.s2, E.out], [0.2, K.s2], [0.32, K.idle]], hits: [{ t: 0.06, life: 0.07, ox: 64, oy: -62, hw: 58, hh: 44, dmg: 10, kb: [110, -30], stun: 0.38, card: '3' }], fx(f, t) { if (f.at(0.05)) { swing(f, 14, -34, 70, 1.4, -0.85, { s: 0.95, life: 0.27 }); Au().play('whoosh', 0.6); } early(f, t); } },
    // the whole deck, in the chest
    { dur: 0.38, cancel: 0.21, lunge: 120, keys: [[0, K.s3w], [0.07, K.s3w], [0.11, K.s3, E.out], [0.25, K.s3], [0.38, K.idle]], hits: [{ t: 0.1, life: 0.07, ox: 66, oy: -78, hw: 62, hh: 48, dmg: 12, kb: [170, -40], stun: 0.44, card: '4' }], fx(f, t) { if (f.at(0.09)) { const x = f.x + f.facing * 62; scatter(f, x, f.y - 80, 9, 620, { a: f.facing > 0 ? 0 : PI, spread: 0.75, life: 0.45, s: 1 }); Au().play('card', 1.2); Au().play('whoosh', 0.7); } early(f, t); } },
    // and up they go
    { dur: 0.46, cancel: 0.26, lunge: 80, keys: [[0, K.s4w], [0.1, K.s4w], [0.15, K.s4, E.out], [0.32, K.s4], [0.46, K.idle]], hits: [{ t: 0.13, life: 0.09, ox: 54, oy: -98, hw: 64, hh: 92, dmg: 16, kb: [60, -950], launch: true, heavy: true, card: '5' }], fx(f, t) { if (f.at(0.12)) { swing(f, 6, -78, 116, 1.45, -1.95, { s: 1.5, life: 0.38, gap: 16 }); Au().play('card', 1.2); Au().play('whoosh', 0.9); f.m.cam.shake(4); } if (t > 0.17) early(f, t); } },
  ];
  const AIRK = [[[0, K.a1w], [0.05, K.a1, E.out], [0.36, K.a1]], [[0, K.a1], [0.05, K.a2, E.out], [0.36, K.a2]], [[0, K.a3w], [0.07, K.a3w], [0.11, K.a3, E.out], [0.36, K.a3]]];
  const AIRH = { t: 0.055, life: 0.07, ox: 54, oy: -56, hw: 68, hh: 68, dmg: 9, kb: [50, -430], stun: 0.4, card: 'air', onHit(tg, res, h) { const f = h.owner; if (res !== 'hit' || (f._dmA || 0) < 2 || !loose(tg)) return; tg.vy = 1650; tg.vx = f.facing * 90; tg.bounced = false; if (f.hnd && !f.hnd.spk) { f.hnd.spk = true; tg._dmB = f; } f.m.cam.shake(6); } };
  const air = {
    dur: 0.36, cancel: 0.18, grav: 0.3, keys: AIRK[0], hits: [AIRH],
    fx(f, t) {
      const n = f._dmA || 0; f.keys(AIRK[n], t, 200); if (f.at(0.045)) { if (n === 0) swing(f, 12, -60, 76, -2.1, 0.7, { s: 1, life: 0.26 }); else if (n === 1) swing(f, 10, -50, 82, 1.6, -0.9, { s: 1.05, life: 0.26 }); else swing(f, 8, -58, 104, -2.3, 1.4, { s: 1.45, life: 0.32, gap: 16 }); Au().play('card', 0.9); }
      const o = f.opp, gap = (o.x - f.x) * f.facing; if (gap > 70) f.vx = f.facing * min(300, (gap - 70) * 8); if (f.d.landed && o.state === 'launched') { const up = f.y - o.y; f.vy = up > 40 ? max(-460, -up * 6) : min(f.vy, 24); }
      if (t >= 0.14 && t < 0.34 && f.d.landed) { if (f.buf && f.buf.a === 'atk' && n < 2) { f.buf = null; f._dmA = n + 1; f.startAttack(0); return; } if (cpu(f) && !f.buf && n < 2 && Math.random() < 0.34) { f._dmA = n + 1; f.startAttack(0); return; } if (chain(f, 0.1)) f.atkAir = false; }
    },
  };
  /** straight down, and straight back up again */
  function spring(f, o) { if (!o || o._dmB !== f) return; if (o.state !== 'launched') { if (o.state !== 'ko') o._dmB = null; } else if (o.bounced && o.vy < 0) { o._dmB = null; o.vy = -840; o.vx *= 0.6; FX.dust(o.x, 0, 10); FX.decal(o.x, 0, 60, 'crack', 4); scatter(f, o.x, -10, 5, 380, { a: -PI / 2, spread: 1, life: 0.5 }); f.m.cam.shake(6); Au().play('heavy', 0.6); } }

  // =====================================================================
  // WHAT'S ON THE TABLE
  // =====================================================================
  /** three cards, thrown. They wait to be called back */
  class Fan {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; this.D = f.facing; this.back = 0; this.hit = 0; this.bhit = false; const c = f.center(), o = f.opp, W = held(f), oc = W ? { x: W.x, y: -W.R } : o.center(), dx = abs(oc.x - c.x), aim = U.clamp(atan2(oc.y - c.y, max(60, dx)), -0.75, 0.75); this.q = [-0.17, 0, 0.17].map((a, i) => ({ x: c.x + this.D * 34, y: c.y - 12, a: aim + a, k: 'HSD'[i], go: 0, r: i, hit: false })); }
    call() { if (this.back) return; this.back = 1; this.t = 0; this.bhit = false; Au().play('whoosh', 0.8); Au().play('zip', 0.7); }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp, h = f.center(); this.t += dt; if (m.phase !== 'fight' || f.hp <= 0) { this.fall(); return; } const W = held(f), oc = W ? { x: W.x, y: -W.R } : o.center(), can = o.hp > 0 && (W || !(o.kv && o.kv.hide));
      if (!this.back) {
        for (const q of this.q) { const v = 1500 * max(0, 1 - q.go / 400) + (q.go < 390 ? 60 : 0); q.go += v * dt; q.x += this.D * cos(q.a) * v * dt; q.y = min(-12, q.y + sin(q.a) * v * dt); q.r += dt * 26; if (!q.hit && can && abs(q.x - oc.x) < 34 && abs(q.y - oc.y) < 66) { q.hit = true; if (W) { W.tap(5, this.hit ? null : '7'); this.hit++; continue; } const r = o.takeHit({ dmg: this.hit ? 5 : 8, kb: [70, o.onGround ? -20 : -330], stun: 0.5, clash: false, element: 'luck', x: f.x, kbDir: this.D, tag: 'fan', noCombo: this.hit > 0 }, f, oc.x, oc.y); if (r === 'hit') { if (!this.hit) { landed(f); deal(f, '7', oc.x, oc.y); } this.hit++; Au().play('card', 1); } else if (r) Au().play('clang', 0.4); } }
        if (this.t > 1.15) this.fall(); return;
      }
      let left = 0; for (const q of this.q) { if (q.in) continue; const dx = h.x - q.x, dy = h.y - q.y, d = hypot(dx, dy) || 1, v = 600 + this.t * 5200; q.r -= dt * 30; if (d < 40 + v * dt) { q.in = true; continue; } left++; q.x += (dx / d) * v * dt; q.y += (dy / d) * v * dt;
        if (!this.bhit && can && abs(q.x - oc.x) < 44 && abs(q.y - oc.y) < 80) { this.bhit = true; if (W) { W.tap(9); continue; } const D = U.sign(f.x - o.x) || -f.facing, gap = abs(f.x - o.x); const r = o.takeHit({ dmg: 9, kb: loose(o) ? [U.clamp((gap - 64) / 0.34, 120, 1050), -430] : [90, -30], launch: loose(o), stun: 0.5, unblockable: true, clash: false, element: 'luck', x: o.x - D, kbDir: D, tag: 'fan' }, f, oc.x, oc.y); if (r === 'hit') { landed(f); m.hitstop = max(m.hitstop, 0.04); Au().play('slash', 0.5); } } }
      if (!left) { this.dead = true; Au().play('card', 1); glint(h.x, h.y, 3, pal(f)); }
    }
    fall() { this.dead = true; this.f.cds[DEAL] = max(this.f.cds[DEAL], 2.4); for (const q of this.q) scatter(this.f, q.x, q.y, 1, 60, { life: 0.5, s: 1.3, w: 1, h: 1 }); }
    draw(ctx) { const B = pal(this.f), J = this.f.pup.J; for (const q of this.q) { if (q.in) continue; if (this.back) { ctx.strokeStyle = `rgba(${B.rgb},0.55)`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(J.hF.x, J.hF.y); ctx.stroke(); } card(ctx, q.x, q.y, q.r, 1.5, B, { r: '7', k: q.k, flip: 0.7 + 0.3 * cos(q.r * 0.7) }); } }
  }
  /** one die. A big one. It counts up as it goes */
  const PIP = 66;
  class Die {
    constructor(f, x, y, vx, vy) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.x = x; this.y = y; this.vx = vx; this.vy = vy; this.t = 0; this.rolled = 0; this.r = 0; this.n = 1; this.hot = 1; this.live = true; this.life = 5.5; this.seen = new Set(); this.sq = 0; for (const q of things(f, Die)) q.go(); }
    go() { this.dead = true; const B = pal(this.f); FX.dust(this.x, this.y + 20, 4); glint(this.x, this.y, 4, B); }
    /** somebody's hit it: off it goes again */
    bat(D, h) { this.live = true; this.vx = D * 1050; this.vy = h.launch ? -420 : -150; this.life = max(this.life, this.t + 2.4); this.sq = 1; Au().play('dice', 1); Au().play('hit', 0.6); landed(this.f); this.f.m.hitstop = max(this.f.m.hitstop, 0.03); glint(this.x, this.y, 5, pal(this.f)); this.rolled += PIP; }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp, S = 27; this.t += dt; this.sq = max(0, this.sq - dt * 6); if (m.phase !== 'fight' || this.t > this.life) { this.go(); return; }
      this.vy += 2300 * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.rolled += abs(this.vx) * dt; if (this.y > -S) { this.y = -S; if (this.vy > 160) { this.vy *= -0.4; Au().play('dice', min(1, abs(this.vy) / 300)); } else this.vy = 0; if (!this.live) this.vx = U.damp(this.vx, 0, 5, dt); else this.vx = U.damp(this.vx, 0, 0.7, dt); }
      const W = m.arena.width; if (this.x < S || this.x > W - S) { this.x = U.clamp(this.x, S, W - S); this.vx *= -0.6; } if (abs(this.vx) > 40) this.r += (this.vx / S) * dt; else { this.r = U.damp(this.r, round(this.r / (PI / 2)) * (PI / 2), 16, dt); if (this.live && this.y >= -S) this.live = false; }
      if (this.live) { const n = min(6, 1 + floor(this.rolled / PIP)); if (n !== this.n) { this.n = n; this.sq = 0.5; Au().play('tick', 0.5 + n * 0.08); } }
      const Q = held(f); if (Q && this.live && this.t > 0.02 && abs(this.x - Q.x) < 50) { this.live = false; Q.tap(7 + this.n * 2, this.n); this.vx = U.sign(f.x - this.x) * 150; this.vy = -480; this.sq = 1; this.life = this.t + 4.5; this.rolled = 0; Au().play('dice', 1.1); return; }
      if (this.live && o.hp > 0 && !(o.kv && o.kv.hide) && this.t > 0.02 && abs(this.x - o.x) < 46 && abs(this.y - (o.y - 58)) < 92) {
        this.live = false; const D = U.sign(this.vx) || f.facing, n = this.n, r = o.takeHit({ dmg: 9 + n * 2, kb: [90, n > 5 ? -900 : -640], launch: true, heavy: n > 4, stun: 0.5, clash: false, element: 'luck', x: o.x - D, kbDir: D, tag: 'die' }, f, this.x, this.y); this.vx = -D * U.rand(130, 200); this.vy = -480; this.sq = 1; this.life = this.t + 4.5; if (r === 'hit') { landed(f); deal(f, n, this.x, this.y); if (n === 6) say(this.x, this.y - 70, 'SIX', '#ffd254', 26); m.cam.shake(4 + n); } this.rolled = 0; Au().play('dice', 1.1); return;
      }
      for (const h of m.hitboxes) { if (h.dead || h.owner !== f || !h.dmg || this.seen.has(h) || h.tag === 'show' || h.tag === 'coin') continue; if (this.t > 0.12 && abs(h.x - this.x) < h.hw + 22 && abs(h.y - this.y) < h.hh + 24) { this.seen.add(h); this.rolled = (this.n - 1) * PIP; this.bat(U.sign(this.x - f.x) || f.facing, h); return; } }
    }
    draw(ctx) { const B = pal(this.f), s = 54; if (this.life - this.t < 0.7 && floor(this.t * 14) % 2) return; ctx.save(); ctx.translate(this.x, this.y); ctx.scale(1 + this.sq * 0.14, 1 - this.sq * 0.14); die(ctx, 0, 0, s, this.live ? this.r : ((this.r + PI / 4) % (PI / 2)) - PI / 4, this.n, B, this.n === 6); ctx.restore(); }
  }
  /** the wheel comes up out of the floor. Whoever it's behind goes round on it */
  class Wheel {
    constructor(f, x, m) {
      this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.x = x; this.t = 0; this.up = 0; this.a = Math.random() * TAU; this.v = 5.6; this.on = null; this.life = 4.6; this.R = 92; this.seen = new Set(); this.done = 0; this.lit = 0; for (const q of things(f, Wheel)) q.sink(); Au().play('reel', 0.9); Au().play('rock', 0.4); FX.dust(x, 0, 12); m.cam.shake(4); const o = f.opp;
      if (abs(o.x - x) < 150 && o.hp > 0 && !(o.kv && o.kv.hide)) { if (live(o) && loose(o)) this.pin(o); else if (o.y > -190) { const r = o.takeHit({ dmg: 16, kb: [90, -760], launch: true, heavy: true, clash: false, element: 'luck', x: f.x, kbDir: -f.facing, tag: 'wheel' }, f, o.x, o.y - 60); if (r === 'hit') { landed(f); deal(f, 'K', o.x, o.y - 60); } this.life = 3.4; } }
    }
    sink() { if (!this.done) { this.done = 0.0001; this.let(); } }
    pin(o) {
      const f = this.f, q = (this.on = { o, T: SL.vsHuman(f) ? 1.0 : 1.9 }); q.pup = new SL.Puppet(o.def, o.pup.scale); q.pup.snap(PO.hurt); q.pup.fx = Object.assign({}, o.pup.fx); q.kv = { hide: true, noShadow: true }; borrow(o, q.kv); o.launch(0, 0); o.y = min(o.y, -14); o.inv = 3; this.life = max(this.life, this.t + 3); this.v = 5.6; Au().play('thunk', 1); f.m.hitstop = max(f.m.hitstop, 0.05); f.m.cam.shake(6); landed(f); deal(f, 'K', o.x, o.y - 60);
    }
    let() { const q = this.on; if (!q) return; this.on = null; giveBack(q.o, q.kv); if (q.o.hp > 0) q.o.inv = 0; }
    /** they can't get out of the way. Not from there */
    tap(dmg, c) { const f = this.f, q = this.on, o = q.o, R = this.R; landed(f); o.inv = 0; o.takeHit({ dmg, chip: true, clash: false, element: 'luck', unblockable: true }, f, o.x, -R); o.inv = 3; f.combo++; f.maxCombo = max(f.maxCombo || 0, f.combo); f.comboShow = 1.6; q.sh = 1; q.T = f.combo >= 20 ? 0 : max(q.T, 0.35); if (c) deal(f, c, o.x, -R); Au().play('hit', 0.8); f.m.hitstop = max(f.m.hitstop, 0.03); }
    /** no more bets */
    call() {
      const f = this.f, q = this.on, m = f.m, k = A.pocketAt(this.a), o = q.o, D = U.sign(f.x - this.x) || -f.facing, gap = abs(f.x - this.x); this.let(); this.hit = k; this.lit = 1; this.done = 0.0001; o.x = U.clamp(this.x, 30, m.arena.width - 30); o.y = min(-30, -this.R + 30); const hit = (h) => o.takeHit(Object.assign({ launch: true, heavy: true, unblockable: true, clash: false, element: 'luck', x: o.x - D, kbDir: D, tag: 'wheel' }, h), f, o.x, o.y - 40); Au().play('thunk', 1.2);
      if (k === 'G') { hit({ dmg: 44, kb: [U.clamp((gap - 60) / 0.7, 0, 500), -980] }); say(this.x, -250, 'GREEN!', '#5cf0a0', 46); Au().play('jackpot', 0.8); spill(f, this.x, -100, 14, 760); m.cam.shake(12); const H = f.hnd; if (H && H.total < 21) { const need = 21 - H.total; H.deal(need === 1 ? '1' : need, this.x, -100); } }
      else if (k === 'R') { hit({ dmg: 20, kb: [U.clamp((gap - 60) / 0.5, 60, 1000), -640] }); say(this.x, -240, 'RED', '#ff5a64', 32); m.cam.shake(7); }
      else { hit({ dmg: 28, kb: [U.clamp((gap - 70) / 0.62, 20, 800), 1500] }); o.vy = 1500; o.bounced = false; o._dmB = f; say(this.x, -240, 'BLACK', '#ffffff', 32); m.cam.shake(9); }
      landed(f); m.hitstop = max(m.hitstop, 0.07);
    }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp, R = this.R; this.t += dt; this.lit = max(0, this.lit - dt * 1.4); this.up = min(1, this.up + dt / 0.13); if (this.done) { this.done += dt; if (this.done > 0.3) this.up = 1 - (this.done - 0.3) / 0.22; if (this.done > 0.52) this.dead = true; return; } this.a += this.v * dt; if (m.phase !== 'fight' || f.hp <= 0) { this.sink(); return; }
      const q = this.on; if (q) { if (o.hp <= 0 || o.state !== 'launched') { this.sink(); return; } q.T -= dt; q.sh = max(0, (q.sh || 0) - dt * 7); o.x = U.clamp(this.x, 24, m.arena.width - 24); o.y = -R + 40; o.vx = o.vy = 0; o.onGround = false; o.plat = null; o.inv = 3; if (floor((this.a / TAU) * 9) !== floor(((this.a - this.v * dt) / TAU) * 9)) Au().play('tick', 0.6);
        for (const h of m.hitboxes) { if (h.dead || h.owner !== f || !h.dmg || this.seen.has(h) || h.tag === 'show') continue; if (abs(h.x - this.x) < h.hw + 60 && abs(h.y + R) < h.hh + 74) { this.seen.add(h); this.tap(round(h.dmg * 0.7), h.card === 'air' ? ['2', '3', '5'][f._dmA || 0] : h.card); if (h.launch) { h.dead = true; this.call(); return; } } }
        if (q.T <= 0) this.call(); return; }
      if (this.t > this.life) { this.sink(); return; } if (this.t > 0.25 && o.state === 'launched' && loose(o) && o.hp > 0 && !(o.kv && o.kv.hide) && o.inv <= 0 && abs(o.x - this.x) < 40 && o.y > -250 && abs(o.vx) > 90) this.pin(o);
    }
    draw(ctx) {
      const f = this.f, B = pal(f), R = this.R, u = E.outBack ? E.outBack(max(0, this.up)) : this.up; if (this.up <= 0.02) return; ctx.save(); ctx.translate(this.x, 0); ctx.beginPath(); ctx.rect(-200, -420, 400, 424); ctx.clip(); ctx.translate(0, (1 - u) * 215); A.path(ctx, [[-46, 4], [-15, -R], [15, -R], [46, 4]]); A.inked(ctx, B.goldD, B, 4); ctx.save(); ctx.translate(0, -R - 6); wheel(ctx, R, this.a, B, this.lit > 0.5 || floor(this.t * 6) % 2); const q = this.on;
      if (q) { const p = q.pup, s = 0.82; ctx.save(); ctx.rotate(this.a); ctx.scale(s, s); p.set(K.pinned, 40); p.place(0, 52, 1, true); p.solve(0.016); p.flash = o_(q); p.draw(ctx); ctx.globalAlpha = 1; ctx.restore(); } else { ctx.beginPath(); ctx.arc(0, 0, R * 0.24, 0, TAU); A.inked(ctx, B.gold, B, 3); suit(ctx, 'S', 0, 0, R * 0.13, B.goldD); }
      finger(ctx, R, B, this.lit > 0 && this.hit === 'G' ? B.green : undefined); ctx.restore(); ctx.restore();
    }
  }
  const o_ = (q) => (q.sh > 0.5 ? 0.05 : 0);
  K.pinned = P(0, 0, 2.35, 0.1, -2.35, -0.1, 0.55, -0.05, -0.55, 0.05);
  /** up it goes; and somebody had better be under it */
  class Toss {
    constructor(f, x, y) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.x = x; this.y = y; this.vx = f.facing * 46; this.vy = -1050; this.t = 0; this.s = 0; this.down = 0; for (const q of things(f, Toss)) q.dead = true; }
    update(dt, m) {
      m = m || this.f.m; const f = this.f; this.t += dt; if (m.phase !== 'fight') { this.dead = true; return; } if (!this.down) { this.vy += 1850 * dt; this.x = U.clamp(this.x + this.vx * dt, 20, m.arena.width - 20); this.y += this.vy * dt; this.s += dt * 24; if (this.y > -10) { this.y = -10; if (this.vy > 260) { this.vy *= -0.36; Au().play('coin', 0.6); } else { this.down = 0.001; this.s = 1.2; } } } else if ((this.down += dt) > 4) { this.dead = true; glint(this.x, this.y, 3, pal(f)); return; }
      if (this.t > 0.35 && (this.vy > 0 || this.down) && !f.isHit() && abs(this.x - f.x) < 62 && this.y > f.y - 160 && this.y < f.y + 6) { this.dead = true; if (f.hnd) { f.hnd.dbl = 1; f.hnd.idle = 0; } Au().play('coin', 1.2); say(f.x, f.y - 176, 'DOUBLE', '#ffd254', 30); glint(this.x, this.y, 7, pal(f)); }
    }
    draw(ctx) { if (this.down > 3 && floor(this.t * 12) % 2) return; const B = pal(this.f); if (this.vy > 0 && !this.down) { ctx.fillStyle = `rgba(${B.rgb},0.5)`; ctx.beginPath(); ctx.ellipse(this.x, 2, 30, 6, 0, 0, TAU); ctx.fill(); } coin(ctx, this.x, this.y, 16, this.s, B); }
  }

  // =====================================================================
  // THE FIVE
  // =====================================================================
  const hang = (f, dt) => { if (!f.onGround) { f.vy = U.damp(f.vy, -10, 12, dt); f.grav = 0.12; f.vx = U.damp(f.vx, 0, 6, dt); } else f.vx = U.damp(f.vx, 0, 12, dt); };
  /** a card the size of a door, put down on somebody. big: twenty-one, so it's two, and from both sides */
  function slab(f, x, y, cards, big, gold) {
    const B = pal(f), D = f.facing, S = big ? 6.6 : 5.6, a = cards.length ? cards[cards.length - 1] : { r: '', k: 'S' }, b = cards.length > 1 ? cards[cards.length - 2] : a;
    if (big) f.m.addEnt(new Bit(f, { layer: 'back', life: 0.62, draw(ctx, t, k) { const u = E.out(min(1, t / 0.12)), g = 1 - U.clamp((k - 0.6) / 0.4, 0, 1); ctx.save(); ctx.translate(x, y); ctx.globalAlpha = g; for (let i = 0; i < 13; i++) { const q = (i / 13) * TAU + t * 0.7, R = 60 + 116 * u; card(ctx, cos(q) * R, sin(q) * R, q + PI / 2, 2.1, B, { r: ['A', 'K', '10', '7'][i % 4], k: 'SHDC'[i % 4], gold: i % 2 === 0 }); } ctx.restore(); } }));
    f.m.addEnt(new Bit(f, { life: 0.5, draw(ctx, t, k) {
      const g = 1 - U.clamp((k - 0.62) / 0.38, 0, 1); ctx.save(); ctx.globalAlpha = g; if (big) { const u = t < 0.07 ? E.in(t / 0.07) : 1 - 0.16 * min(1, (t - 0.07) / 0.12); for (const s of [-1, 1]) card(ctx, x + s * U.lerp(230, 40, u), y - (t > 0.1 ? 20 * k : 0), s * U.lerp(0.9, 0.16, u), S, B, { r: s < 0 ? 'A' : 'K', k: s < 0 ? 'S' : 'H', big: 1, gold: true }); }
      else { const u = min(1, t / 0.07), L = u < 1 ? E.in(u) : 1; ctx.translate(x - D * 60, y + 62); ctx.transform(1, 0, 0, 1, 0, 0); ctx.rotate(D * U.lerp(-0.5, 1.32, L)); card(ctx, 0, -13 * S * 0.92, 0, S, B, { r: a.r, k: a.k, big: 1, gold }); if (b !== a) card(ctx, 9, -13 * S * 0.86, 0.12, S * 0.92, B, { r: b.r, k: b.k, big: 1, gold }); } ctx.restore();
    } }));
  }
  const abilities = [
    {
      id: 'deal', name: "Deal 'Em", cd: 3.6, icon: ICON.deal, ai: { gb: false, range: [90, 400], w: 1.1, poke: true },
      desc: 'A SEVEN. Throws three cards that hang in the air where they stop. Press it again and they come home, through whoever\'s in the way, and bring them along.',
      start(f) { const d = f.d, q = things(f, Fan)[0]; d.back = q && !q.back ? q : null; d.T = d.back ? 0.05 : readyT(f, 0.07, 0.17); f.vx *= 0.3; },
      update(f, t, dt, m) {
        const d = f.d; hang(f, dt); if (d.back) { f.pose(t < d.T ? K.deal1 : K.pull, 44); if (t >= d.T && !d.did) { d.did = true; if (!d.back.dead) d.back.call(); } if (d.did && chain(f, d.T + 0.08)) return false; return t > 0.32; }
        f.pose(t < d.T ? K.deal0 : K.deal1, 46); if (t >= d.T && !d.did) { d.did = true; m.addEnt(new Fan(f)); f.cds[DEAL] = 0.12; Au().play('card', 1.2); Au().play('whoosh', 0.5); } if (d.did && chain(f, d.T + 0.09)) return false; return t > d.T + 0.26;
      },
    },
    {
      id: 'dice', name: 'Loaded Dice', cd: 4.6, icon: ICON.die, ai: { gb: false, range: [90, 460], w: 1, poke: true },
      desc: 'A ONE TO A SIX. Bowls a big die that counts up as it rolls, so the number is how far away they are. It stays out: hit it and it goes again, one higher.',
      start(f) { const d = f.d; d.T = readyT(f, 0.09, 0.2); },
      update(f, t, dt, m) {
        const d = f.d; hang(f, dt); f.pose(t < d.T ? K.bowl0 : K.bowl1, 42); if (t >= d.T && !d.did) { d.did = true; const D = f.facing, up = !f.onGround; m.addEnt(new Die(f, f.x + D * 40, min(-28, f.y - 34), D * (up ? 720 : 1000), up ? 620 : -40)); Au().play('dice', 1); Au().play('whoosh', 0.6); } if (d.did && chain(f, d.T + 0.08)) return false; return t > d.T + 0.28;
      },
    },
    {
      id: 'roulette', name: 'Roulette', cd: 7.5, icon: ICON.wheel, ai: { gb: false, range: [60, 460], w: 0.9 },
      desc: 'A KING, ten. A wheel comes up behind them and takes them round on it. Hit them while they\'re there. A launching hit stops it: red throws them back, black drops them, green makes it 21.',
      start(f) { const d = f.d; d.T = readyT(f, 0.08, 0.26); const o = f.opp, W = f.m.arena.width; d.x = abs(o.x - f.x) < 520 ? U.clamp(o.x + U.clamp(o.vx * 0.12, -60, 60), 100, W - 100) : U.clamp(f.x + f.facing * 300, 100, W - 100); f.vx *= 0.3; if (!live(o)) { const x = d.x, T = d.T; f.m.addEnt(new Bit(f, { layer: 'back', life: T, draw(ctx, t, k) { ctx.strokeStyle = `rgba(${pal(f).rgb},0.9)`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, 0, 96 * (0.4 + 0.6 * k), 13, 0, 0, TAU); ctx.stroke(); } })); } },
      update(f, t, dt, m) {
        const d = f.d; hang(f, dt); f.pose(t < d.T ? K.call0 : K.call1, 42); if (t >= d.T && !d.did) { d.did = true; m.addEnt(new Wheel(f, d.x, m)); } if (d.did && chain(f, d.T + 0.06)) return false; return t > d.T + 0.3;
      },
    },
    {
      id: 'double', name: 'Double or Nothing', cd: 5.2, icon: ICON.coin, ai: { gb: false, range: [0, 130], w: 1 },
      desc: 'AN ACE, one or eleven, whichever suits. Flips a coin up through them. Be there when it comes down and the next hand pays double. Go bust holding it and it costs him.',
      start(f) { const d = f.d; d.T = readyT(f, 0.07, 0.17); if (f.onGround) f.vx = f.facing * 200; },
      update(f, t, dt, m) {
        const d = f.d, D = f.facing, B = pal(f); hang(f, dt); f.pose(t < d.T ? K.flip0 : K.flip1, 46); if (t >= d.T && !d.did) { d.did = true; const x = f.x + D * 44, y = min(-30, f.y - 92); m.addEnt(new Toss(f, x, y)); f.hitbox({ ox: 52, oy: -100, hw: 72, hh: 108, life: 0.08, dmg: 13, kb: [50, -900], launch: true, heavy: true, card: 'A', tag: 'coin' }); m.addEnt(new Bit(f, { life: 0.26, draw(ctx, tt, k) { const u = E.out(min(1, k * 1.6)); A.path(ctx, [[x - 15 * (1 - k), y + 50], [x + 15 * (1 - k), y + 50], [x + 3, y - 170 * u], [x - 3, y - 170 * u]]); A.inked(ctx, B.gold, B, 3); A.path(ctx, [[x - 6 * (1 - k), y + 40], [x + 6 * (1 - k), y + 40], [x, y - 130 * u]]); ctx.fillStyle = B.goldL; ctx.fill(); } })); Au().play('coin', 1.1); Au().play('whoosh', 0.5); } if (d.did && chain(f, d.T + 0.09)) return false; return t > d.T + 0.3;
      },
    },
    {
      id: 'show', name: 'Show Hands', cd: 2.4, icon: ICON.show, ai: { gb: true, range: [0, 230], w: 0.5, cond: (f) => !!(f.hnd && f.hnd.total >= 12) },
      desc: 'Puts his cards on the table, and the table on them. The higher the count, the harder it lands. On exactly 21 it\'s a jackpot, and every other move comes straight back.',
      start(f) { const d = f.d, H = f.hnd; d.T = readyT(f, 0.1, 0.24); d.n = H ? H.total : 0; d.dbl = !!(H && H.dbl && d.n); d.cards = H ? H.take() : []; f.vx *= 0.3; if (d.cards.length) { const C = d.cards, x0 = H.x; f.m.addEnt(new Bit(f, { life: d.T, draw(ctx, t, k) { C.forEach((c, i) => { const J = f.pup.J, u = E.out(k); card(ctx, U.lerp(x0 + (i - C.length / 2) * 17, J.hF.x + (i - (C.length - 1) / 2) * 12, u), U.lerp(28, J.hF.y - 20, u), (i - (C.length - 1) / 2) * 0.2 * u, 1.3 + 0.4 * u, pal(f), { r: c.r, k: c.k, gold: d.n === 21 }); }); } })); } },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, D = f.facing, n = d.n; hang(f, dt); f.pose(t < d.T ? K.slam0 : K.slam1, t < d.T ? 38 : 50);
        if (t >= d.T && !d.did) {
          d.did = true; const Q = held(f); if (Q && abs(Q.x - f.x) < 300) { Q.let(); Q.done = 0.0001; o.x = Q.x; o.y = -60; } const gap = (o.x - f.x) * D, x = U.clamp(gap > -30 && gap < 270 ? o.x : f.x + D * 120, 30, m.arena.width - 30), y = min(-60, (gap > -30 && gap < 270 ? o.y : f.y) - 60), win = n === 21, k = d.dbl ? 1.5 : 1, dmg = win ? 60 : n >= 17 ? 26 + (n - 17) * 5 : 9 + n * 1.1; slab(f, x, y, d.cards, win, d.dbl);
          hitAt(f, x, y, win ? 118 : 92, win ? 120 : 92, { dmg: round(dmg * k), kb: win ? [40, -1040] : [70, n >= 17 ? -900 : -680], launch: true, heavy: true, guardBreak: n >= 17, kbDir: D, tag: 'show', life: 0.09 }); Au().play('heavy', win ? 1.2 : 0.8); Au().play('card', 1.2); m.cam.shake(win ? 15 : n >= 17 ? 9 : 5);
          if (win) { say(x, max(-330, y - 150), d.dbl ? 'BLACKJACK ×2' : 'BLACKJACK', '#ffd254', 54); Au().play('jackpot', 1); spill(f, x, y, d.dbl ? 26 : 14, 900); for (let i = 0; i < 4; i++) f.cds[i] = 0; } else if (n) { say(x, y - 130, d.dbl ? `${n} ×2` : String(n), n >= 17 ? '#8df0b8' : '#ffffff', 26 + n * 0.7); scatter(f, x, y, 3 + d.cards.length, 480, { a: -PI / 2, spread: 1.2, life: 0.6 }); if (d.dbl) spill(f, x, y, 8, 640); } FX.dust(x, 0, win ? 14 : 7);
        }
        if (d.did && chain(f, d.T + 0.1)) return false; return t > d.T + 0.34;
      },
    },
  ];

  // =====================================================================
  // JACKPOT: the big room, and the big machine
  // =====================================================================
  const TMP = new Array(14).fill(0);
  const ultimate = {
    name: 'Jackpot', kanji: '大当たり', icon: ICON.slot,
    desc: 'The big room, and the big machine. He posts them in through the slot and pulls the arm: seven, seven, and them. So he gives it a kick. Whatever\'s in his hand is paid as well. Once per match, at 50% HP or lower.',
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width, dir = U.sign(o.x - f.x) || f.facing, H = f.hnd; for (const C of [Fan, Die, Toss]) for (const q of things(f, C)) q.dead = true; for (const q of things(f, Wheel)) { q.let(); q.dead = true; } const n = H ? H.total : 0; if (H) H.take();
      o.setState('ultVictim', true); o.vx = o.vy = 0; f.facing = dir; const d = (c.d = { dir, n, cx: U.clamp((o.x + f.x) / 2, 470, W - 470), a: 1, up: 0, my: -1300, arm: 0, tilt: 0, tv: 0, r: [0, 1, 2].map((i) => ({ pos: i * 1.7, v: 0, stop: true, k: ['bell', 'cherry', 'bar'][i], win: false })), noHUD: true }); const on = () => m.cine === c; d.on = on; m.addEnt(new A.Den(f, d, on));
      d.pup = new SL.Puppet(o.def, o.pup.scale); d.pup.snap(PO.hurt); const M = new Bit(f, { layer: 'back', life: 1e9, step() { if (!on()) this.dead = true; }, draw(ctx) { if (d.a <= 0.01 || d.my < -1200) return; ctx.save(); ctx.globalAlpha = d.a; ctx.translate(d.cx + d.dir * 60, d.my); ctx.rotate(d.tilt); A.machine(ctx, d.r, d.arm, m.t, pal(f), { D: -d.dir, win: d.win }); ctx.restore(); } }); m.addEnt(M); Au().play('card', 1.2);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.dir, B = pal(f), was = d.pt || 0, at = (x) => was < x && t >= x; d.pt = t; f.vx = f.vy = o.vx = o.vy = 0; f.y = U.damp(f.y, 0, 14, dt); f.onGround = f.y > -2; f.facing = D; const mx = d.cx + D * 60, fx = mx - D * 300; d.tv += (-d.tilt * 190 - d.tv * 7) * dt; d.tilt += d.tv * dt; for (const r of d.r) { if (!r.stop) r.pos += r.v * dt; if (r.b) r.b = abs(r.b) < 0.5 ? 0 : r.b * Math.exp(-9 * dt) * cos(dt * 40); } d.up = U.clamp(t / 0.8, 0, 1); d.arm = max(0, d.arm - dt * 2.4);
      if (t < 1.0) { // cards, all the way across; and it comes down
        f.x = U.damp(f.x, fx, 7, dt); f.pose(t < 0.5 ? K.call0 : K.snap, 14); o.y = U.damp(o.y, 0, 12, dt); o.x = U.damp(o.x, d.cx - D * 175, 8, dt); o.facing = -D; o.pup.set(PO.hurt, 10); d.my = t < 0.62 ? -1300 : U.lerp(-1300, 0, E.in(U.clamp((t - 0.62) / 0.3, 0, 1))); if (at(0.92)) { m.cam.shake(18); FX.dust(mx, 0, 24); Au().play('heavy', 1.3); d.tv = 1.2; for (const r of d.r) r.b = 24; } if (Math.floor(t * 18) !== Math.floor(was * 18) && t < 0.8) Au().play('card', 0.8); m.focus = { x: d.cx - D * 20, y: -215, z: 0.92, k: 5 }; return false; }
      d.my = 0; if (t < 1.62) { // in they go
        f.x = U.damp(f.x, d.cx - D * 235, 14, dt); const u = U.clamp((t - 1.14) / 0.4, 0, 1); f.pose(t < 1.12 ? K.s2w : K.s2, 32); if (at(1.13)) { d.ox = o.x; m.ultHit(c, 14, { stop: 0.07, shake: 9, sfx: 'heavy', power: 1 }); } if (t > 1.13) { const s = 1 - 0.86 * E.in(u); o.x = U.lerp(d.ox, mx, E.out(u)); o.y = U.lerp(0, -112, u) - 150 * sin(u * PI); SL.copyPose(TMP, PO.launched); TMP[10] = u * 11 * D; o.pup.set(TMP, 60); if (!o.kv || o.kv.dm) o.kv = { dm: 1, sx: s, sy: s, noShadow: true, cx: o.x, cy: o.y - 30 }; } if (at(1.54)) { o.kv = { dm: 1, hide: true, noShadow: true }; Au().play('coin', 1.4); Au().play('chip', 1); glint(mx, -130, 12, B); d.tv = -0.7; } m.focus = { x: d.cx, y: -215, z: 0.95, k: 5 }; return false; }
      if (t < 4.0) {
        f.x = U.damp(f.x, fx + D * 14, 9, dt); f.pose(t < 1.95 ? K.call0 : t < 2.1 ? K.rake : K.lean, t < 1.95 ? 16 : 24); if (t > 1.88 && t < 2.06) d.arm = U.clamp((t - 1.88) / 0.12, 0, 1); if (at(1.98)) { Au().play('reel', 1.4); Au().play('thunk', 1); d.tv = -0.9; for (const r of d.r) { r.stop = false; r.v = 21; } }
        const S = [2.55, 2.95, 3.5]; S.forEach((s, i) => { const r = d.r[i]; if (at(s)) { r.stop = true; r.b = -26; r.k = '7'; if (i === 2) { r.draw = (ctx, x, y) => { ctx.save(); ctx.translate(x, y); ctx.scale(0.86, 0.86); const p = d.pup, q = m.t; SL.copyPose(TMP, K.pinned); TMP[2] = 1.9 + sin(q * 17) * 0.5; TMP[4] = -1.9 + sin(q * 19) * 0.5; TMP[3] = 0.9; TMP[5] = -0.9; TMP[6] = 0.35; TMP[8] = -0.35; p.snap(TMP); p.place(0, 66, 1, true); p.solve(0.016); p.draw(ctx); ctx.globalAlpha = 1; ctx.restore(); }; } Au().play('thunk', 1.2); m.ultHit(c, [13, 13, 16][i], { stop: 0.05, shake: 8 + i * 3, sfx: 'thunk', power: 0.7 }); d.tv = 0.6; } }); if (at(3.62)) say(fx, -196, '...', '#ffffff', 40); if (t > 3.55) f.pose(K.shrug, 12); m.focus = { x: d.cx + D * 6, y: -240, z: t > 2.2 ? 1.02 : 0.95, k: 3 }; return false; }
      if (t < 4.75) { // it only needs asking
        if (t < 4.22) { f.x = U.damp(f.x, mx - D * 246, 16, dt); f.pose(K.s2w, 20); } else f.pose(K.s2, 40); if (at(4.24)) { d.tv = 3.4; m.cam.shake(16); Au().play('heavy', 1.2); Au().play('clang', 0.9); const r = d.r[2]; r.stop = false; r.draw = null; r.v = 15; m.ultHit(c, 16, { stop: 0.08, shake: 12, sfx: 'heavy', power: 1 }); } if (at(4.55)) { const r = d.r[2]; r.stop = true; r.k = '7'; r.b = -30; for (const q of d.r) q.win = true; d.win = true; Au().play('thunk', 1.3); Au().play('jackpot', 1.4); say(mx, -524, 'JACKPOT', '#ffd254', 74); m.cam.shake(12); } m.focus = { x: d.cx + D * 10, y: -262, z: 0.9, k: 4 }; return false; }
      if (!d.fin) { // and it pays
        d.fin = t; o.kv = null; o.x = mx - D * 70; o.y = -46; o.onGround = false; m.cam.shake(24); spill(f, mx, -40, 70, 1250, { a: D > 0 ? PI + 0.9 : -0.9, spread: 0.85, life: 2, s: 1.25, w: 90 }); Au().play('boom', 0.7); if (d.n) { say(o.x, -300, `+${d.n}`, '#ffffff', 40); } m.ultFinish(c, 74 + round(d.n * 1.3), -D * 420, -900); }
      const u = t - d.fin; if (u < 0.75 && Math.random() < dt * 40) spill(f, mx - D * 40, -40, 2, 1000, { a: D > 0 ? PI + 1.1 : -1.1, spread: 0.6, life: 1.4 }); if (u < 0.8 && floor(u * 14) !== floor((u - dt) * 14)) Au().play('coin', 0.5); f.pose(u < 0.35 ? K.lean : K.victory, 8); f.x = U.damp(f.x, fx - D * 30, 4, dt); d.a = max(0, 1 - max(0, u - 0.7) / 0.5); m.focus = { x: (f.x + o.x) / 2, y: -190, z: 0.88, k: 4 }; return u > 1.25;
    },
  };

  // =====================================================================
  // THE CPU: it's counting
  // =====================================================================
  function think(ai, f, o, c) {
    const H = f.hnd, r = Math.random(), dist = c.dist, dy = abs(c.dy || 0), D = U.sign(o.x - f.x) || 1, go = (i) => { ai.press('ab', i); return true; }; if (!H) return false;
    const W = things(f, Wheel).find((w) => w.on); if (W) { const g = abs(W.x - f.x); if (g < 120) { f.facing = U.sign(W.x - f.x) || f.facing; ai.press('attack'); ai.mx = 0; return true; } ai.mx = U.sign(W.x - f.x); ai.moveT = 0.12; if (f.dashCd <= 0 && g > 240) ai.press('dash'); return true; }
    const F = things(f, Fan)[0]; if (F && !F.back && F.hit && r < 0.35 && f.cds[DEAL] <= 0) return go(DEAL);
    if (H.total === 21) { if (dist < 235 && dy < 130 && ai.ok(SHOW) && r < 0.4) return go(SHOW); ai.mx = D; ai.moveT = 0.15; if (dist > 260 && f.dashCd <= 0 && r < 0.4) ai.press('dash'); return true; } if (H.total >= 17 && dist < 220 && dy < 120 && ai.ok(SHOW) && r < 0.12) return go(SHOW);
    for (const q of things(f, Toss)) if (q.vy > 0 && abs(q.x - f.x) < 260 && r < 0.5) { ai.mx = U.sign(q.x - f.x); ai.moveT = 0.1; return true; }
    for (const q of things(f, Die)) { const g = (q.x - f.x) * D; if (!q.live && g > 10 && g < 90 && dist < 420 && r < 0.3) { f.facing = D; ai.press('attack'); return true; } }
    if (c.threat) return false; if (dist > 120 && dist < 390 && dy < 160 && ai.ok(DEAL) && r < 0.12) return go(DEAL); if (dist > 100 && dist < 430 && f.onGround && dy < 80 && ai.ok(DICE) && r < 0.1) return go(DICE); if (dist < 420 && o.onGround && ai.ok(WHEEL) && r < 0.07) return go(WHEEL); if (dist < 110 && dy < 140 && ai.ok(COIN) && r < 0.1) return go(COIN); return false;
  }

  // =====================================================================
  // HIM
  // =====================================================================
  const introKeys = [[0, K.tip], [0.35, K.tip], [0.5, K.flip0, E.out], [0.62, K.flip1, E.out], [1.05, K.lookup, E.out], [1.45, K.snap, E.out], [1.75, K.idle, E.out]];
  const DIMMI = {
    id: 'dimmi', name: 'DIMMI', title: 'The House', kanji: '賭', element: 'luck', elementRGB: RED, ghostColor: 'rgb(216,50,60)', trailRGB: RED,
    bio: 'Grew up dealing cards in a back room where nobody ever left a winner. Now he plays for himself, and the game\'s twenty-one: every blow deals him a card, and it\'s always the same card. He calls that luck. Nobody\'s ever checked the deck.',
    style: { color: '#d8323c', colorBack: '#a3222b', glowRGB: GOLD, width: 6 }, colors: { main: '#d8323c', light: '#ffd254', dark: '#7a1820' },
    stats: { hp: 1190, speed: 500, jump: 1050 }, dash: { speed: 1350, dur: 0.17, cd: 0.5, air: 1 }, ai: { range: [60, 140], abilityRate: 1.3, retreat: 0.1, dashRate: 1.4, aa: 3, think },
    poses: { idle: K.idle, cutin: K.victory, charge: K.toss, portrait: K.portrait, victory: K.victory, runArms: [0.5, 0.4, -0.4, 1.1] },
    combo, air, abilities, ultimate, K,
    decor: { hair(ctx, pup, J, alpha) { A.bow(ctx, pup, J, alpha); A.hat(ctx, pup, J, alpha); }, front(ctx, pup, J, alpha) { const B = pup.def.DM || A.HOUSE; if (B.nocuff) return; A.cuff(ctx, J, J.eF, J.hF, alpha, B); } },
    onDealHit(f, o, h) {
      if (f.combo >= 20 && f.state !== 'ult' && loose(o)) { h.kb = [f.combo >= 24 ? 900 : 560, -260]; h.launch = true; } // a long one always ends: they're sent off
      if (h.chip || h.tag === 'fan' || h.tag === 'die' || h.tag === 'wheel') return; landed(f); if (!h.dmg || h.noCombo || !h.card) return; const q = o.center(); deal(f, h.card === 'air' ? ['2', '3', '5'][f._dmA || 0] : h.card, q.x, q.y);
    },
    ambient(f, dt) {
      const X = f.pup.fx, st = f.state; if (!f.m || !f.maxHp) return; const m = f.m, o = f.opp;
      if (!f.hnd || f.hnd.dead || f.hnd.m !== m || m.ents.indexOf(f.hnd) < 0) { f.hnd = null; if (m.phase === 'fight' && o) { f.hnd = m.addEnt(new Hand(f)); if (f.hnd) f.hnd.m = m; } } const H = f.hnd; if (st !== 'attack') f._dmA = 0; if (o) { spring(f, o); if (H && !live(o)) H.spk = false; }
      f.dmgMult = f === m.player ? 1.2 : SL.vsHuman(f) ? 0.95 : 1.11; X.tip = U.damp(X.tip || 0, f.onGround ? U.clamp(abs(f.vx) / 1400, 0, 0.6) : f.vy > 0 ? 1.4 : 0.2, 10, dt); if (H && H.total === 21 && f.hp > 0 && Math.random() < dt * 9) glint(f.x, f.y - U.rand(20, 120), 1, pal(f)); if (st === 'idle' && f.pup.pose[10]) f.pup.pose[10] = 0;
    },
    dashFx(f) { scatter(f, f.x, f.y - 60, 4, 240, { a: f.facing > 0 ? PI : 0, spread: 0.7, h: 44, life: 0.4, s: 0.85, layer: 'back' }); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp); if (!f.m) return; if (f.at(0.55)) { const x = f.x + f.facing * 30, B = pal(f); Au().play('coin', 0.9); let y = f.y - 110, v = -900, s = 0; f.m.addEnt(new Bit(f, { life: 0.88, step(dt) { v += 2050 * dt; y += v * dt; s += dt * 26; }, draw(ctx) { coin(ctx, x, y, 14, s, B); } })); } if (f.at(1.43)) { Au().play('chip', 0.8); glint(f.x + f.facing * 26, f.y - 100, 5, pal(f)); }
    },
    victory(f, tmp, t) {
      // plays with the deck; pockets the winnings; never looks up
      const J = f.pup.J, B = pal(f), u = t % 2.6; SL.copyPose(tmp, t < 0.5 ? K.rake : t < 0.9 ? K.rake1 : u < 1.3 ? K.tip : K.snap); if (!f.m) return; if (f.at(0.05)) spill(f, f.x + f.facing * 90, -4, 14, 420, { life: 3.4, w: 60 }); if (f.at(0.5)) Au().play('chip', 1);
      if (f.at(0.95)) f.m.addEnt(new Bit(f, { life: 1e9, step() { if (f.state !== 'victory') this.dead = true; }, draw(ctx, tt) { const n = 7, a = J.hF, b = J.hB, k = 0.5 + 0.5 * sin(tt * 3.2); for (let i = 0; i < n; i++) { const q = i / (n - 1); card(ctx, U.lerp(a.x, b.x, q), U.lerp(a.y, b.y, q) - 74 * k * sin(q * PI), (q - 0.5) * 1.3 + tt * 2 * k, 0.95, B, { k: 'SHDC'[i % 4], flip: cos(tt * 4 + i) }); } } }));
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(DIMMI);
  const H0 = A.HOUSE;
  /** the simple ones, for whoever else wants a deck of cards */
  SL.DiceKit = {
    drawCard(ctx, x, y, rot, s, k, flip) { card(ctx, x, y, rot, s, H0, { k: k || 'S', flip: k ? flip : -1 }); }, drawChip(ctx, x, y, r, col, tilt, a) { chip(ctx, x, y, r, col, tilt, H0, a); }, drawDie(ctx, x, y, s, rot, n, gold) { die(ctx, x, y, s, rot, n, H0, gold); }, drawCoin(ctx, x, y, r, spin) { coin(ctx, x, y, r, spin, H0); }, drawSym(ctx, k, x, y, s) { sym(ctx, k, x, y, s, H0); }, roundRect: A.rr, SYM: A.SYM, CHIP_COLS: H0.chips, RED, GOLD,
  };
  SL.DimmiKit = Object.assign({}, A, { K, Hand, Fan, Die, Wheel, Toss, slab, RED, GOLD });
})();
