/* =====================================================================
   DIMMI — The House (luck)
   A gambler in red who fights with cards, dice, a roulette wheel and a
   coin. Every hit he lands wins him a CHIP; the chips circle his waist,
   and the more he holds, the more the odds lean his way. Then he can
   push them all in.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const RED = '216,50,60';
  const GOLD = '255,206,84';
  const MAX_CHIPS = 10;
  const CHIP_COLS = ['#e8e4da', '#d8323c', '#2f6fd0', '#2e9e55', '#1c1b1f'];

  SL.Elements.luck = {
    rgb: GOLD, card: 'ember', sfx: 'hit',
    hit(x, y, p) {
      for (let i = 0; i < 2 + Math.round(p * 2); i++) FX.add({ type: 'star', x: x + U.rand(-16, 16), y: y + U.rand(-16, 16), vx: U.rand(-140, 140), vy: U.rand(-200, -40), size: 10, life: 0.35, color: GOLD, rot: Math.random() * 6 });
    },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 40, life: 0.2, color: GOLD, w: 3, flat: 0.35 }); },
    mote(x, y, vx, vy) { FX.add({ type: 'glow', x, y, vx, vy, life: 0.4, size: 6, size1: 1, color: GOLD }); },
  };

  const K = {
    idle: P(0.0, -0.05, 0.35, 0.9, -0.3, 1.2, 0.2, -0.15, -0.25, -0.1),
    flick: P(0.2, -0.1, 1.75, 0.1, -0.6, 1.4, 0.35, -0.3, -0.35, -0.1),
    flickB: P(0.15, -0.05, -0.4, 1.6, 1.75, 0.15, 0.35, -0.3, -0.35, -0.1),
    windup: P(-0.25, 0.05, -1.2, 1.4, 0.4, 1.4, 0.2, -0.2, -0.4, -0.1),
    kick: P(-0.3, 0.05, 0.6, 0.8, -0.8, 1.2, 1.65, -0.1, -0.35, -0.2),
    fan: P(0.25, -0.1, 1.45, 0.3, 1.2, 0.5, 0.45, -0.45, -0.45, -0.1),
    toss: P(-0.1, 0.25, 2.3, 0.4, -0.5, 1.3, 0.2, -0.2, -0.3, -0.1),
    roll: P(0.35, -0.1, 1.2, -0.2, -0.6, 1.4, 0.5, -0.6, -0.5, -0.2),
    snap: P(0.05, -0.2, 1.4, 1.6, -0.4, 1.3, 0.25, -0.2, -0.3, -0.1),
    shrug: P(0.0, 0.2, 1.1, 1.9, -1.1, -1.7, 0.2, -0.15, -0.25, -0.1),
    allIn: P(0.4, -0.15, 1.65, 0.0, 1.5, 0.15, 0.6, -0.7, -0.6, -0.2),
    lean: P(-0.2, 0.15, -0.4, 1.8, -0.5, 1.7, 0.4, -0.2, -0.1, -0.1),
    air: P(0.2, 0.1, 1.0, 0.5, -0.4, 1.3, 1.0, -1.5, 0.2, -1.1),
    airFlick: P(0.4, 0.3, 0.9, 0.0, -0.6, 1.3, 1.0, -1.5, 0.2, -1.1),
    portrait: P(0.0, -0.1, 0.4, 1.0, 1.4, 1.6, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.1, -0.25, 2.6, 0.5, -0.5, 1.4, 0.3, -0.2, -0.3, -0.1),
  };

  // ---------------- chips ----------------
  function addChips(f, n, quiet) {
    if (!n) return;
    const before = f.chips || 0;
    f.chips = U.clamp(before + n, 0, MAX_CHIPS);
    if (f.chips > before && !quiet) { Au().play('chip', 0.6); if (f.chips === MAX_CHIPS && before < MAX_CHIPS) FX.text(f.x, f.y - 170, 'HIGH ROLLER', '#ffd254', 28); }
  }
  /** luck: chance boosted by chips */
  const lucky = (f, base, per) => Math.random() < base + (f.chips || 0) * per;
  /** a die roll that leans upward with chips */
  function roll(f) {
    let v = 1 + Math.floor(Math.random() * 6);
    if (v < 6 && lucky(f, 0, 0.045)) v++;
    return v;
  }

  // ---------------- drawing kit ----------------
  const SUITS = { S: ['♠', '#1c1b1f'], H: ['♥', '#d8323c'], D: ['♦', '#d8323c'], C: ['♣', '#1c1b1f'] };
  function drawCard(ctx, x, y, rot, s, suit, flipK) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(flipK === undefined ? 1 : flipK, 1);
    const w = 18 * s, h = 26 * s;
    ctx.fillStyle = INK;
    roundRect(ctx, -w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 4 * s);
    ctx.fill();
    ctx.fillStyle = '#fbf8f0';
    roundRect(ctx, -w / 2, -h / 2, w, h, 3 * s);
    ctx.fill();
    if (suit) {
      const S = SUITS[suit];
      ctx.fillStyle = S[1];
      ctx.font = '900 ' + Math.round(16 * s) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(S[0], 0, 1 * s);
    }
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  /** a poker chip seen at an angle (tilt 0 = flat on, 1 = edge on) */
  function drawChip(ctx, x, y, r, col, tilt, a) {
    const ry = r * Math.max(0.18, 1 - (tilt || 0));
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.ellipse(x, y, r + 2, ry + 2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, TAU); ctx.fill();
    // edge notches
    ctx.strokeStyle = col === '#e8e4da' ? '#d8323c' : '#ffffff';
    ctx.lineWidth = Math.max(1.5, r * 0.22);
    ctx.setLineDash([r * 0.45, r * 0.45]);
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.78, ry * 0.78, 0, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function drawDie(ctx, x, y, s, rot, face, gold) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = INK;
    roundRect(ctx, -s / 2 - 2.5, -s / 2 - 2.5, s + 5, s + 5, s * 0.22);
    ctx.fill();
    ctx.fillStyle = gold ? '#ffd254' : '#fbf8f0';
    roundRect(ctx, -s / 2, -s / 2, s, s, s * 0.18);
    ctx.fill();
    ctx.fillStyle = face === 1 ? '#d8323c' : INK;
    for (const [px, py] of PIPS[face] || PIPS[1]) { ctx.beginPath(); ctx.arc(px * s * 0.26, py * s * 0.26, s * (face === 1 ? 0.14 : 0.09), 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function drawCoin(ctx, x, y, r, spin) {
    const w = Math.abs(Math.cos(spin)) * r;
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.ellipse(x, y, w + 2.5, r + 2.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = Math.cos(spin) > 0 ? '#ffd254' : '#e0a52a';
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, w), r, 0, 0, TAU); ctx.fill();
    if (w > r * 0.4) { ctx.strokeStyle = '#b07a14'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, w * 0.65, r * 0.65, 0, 0, TAU); ctx.stroke(); }
  }

  // slot machine symbols
  const SYM = ['7', 'cherry', 'bell', 'bar', 'skull'];
  function drawSym(ctx, sym, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = 'round';
    if (sym === '7') {
      ctx.font = '900 ' + Math.round(40 * s) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5 * s; ctx.strokeStyle = INK; ctx.strokeText('7', 0, 2 * s);
      ctx.fillStyle = '#d8323c'; ctx.fillText('7', 0, 2 * s);
    } else if (sym === 'cherry') {
      ctx.strokeStyle = '#2e9e55'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(-8 * s, 4 * s); ctx.quadraticCurveTo(-2 * s, -12 * s, 6 * s, -16 * s); ctx.moveTo(8 * s, 6 * s); ctx.quadraticCurveTo(6 * s, -6 * s, 6 * s, -16 * s); ctx.stroke();
      for (const [cx, cy] of [[-8, 8], [8, 10]]) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx * s, cy * s, 9 * s, 0, TAU); ctx.fill(); ctx.fillStyle = '#d8323c'; ctx.beginPath(); ctx.arc(cx * s, cy * s, 7 * s, 0, TAU); ctx.fill(); }
    } else if (sym === 'bell') {
      ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-15 * s, 12 * s); ctx.quadraticCurveTo(-12 * s, -16 * s, 0, -16 * s); ctx.quadraticCurveTo(12 * s, -16 * s, 15 * s, 12 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd254'; ctx.beginPath(); ctx.moveTo(-12 * s, 10 * s); ctx.quadraticCurveTo(-10 * s, -13 * s, 0, -13 * s); ctx.quadraticCurveTo(10 * s, -13 * s, 12 * s, 10 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 14 * s, 4 * s, 0, TAU); ctx.fill();
    } else if (sym === 'bar') {
      ctx.fillStyle = INK; ctx.fillRect(-18 * s, -10 * s, 36 * s, 20 * s);
      ctx.fillStyle = '#fbf8f0'; ctx.fillRect(-15 * s, -7 * s, 30 * s, 14 * s);
      ctx.fillStyle = INK; ctx.font = '900 ' + Math.round(12 * s) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BAR', 0, 1 * s);
    } else {
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -3 * s, 13 * s, 0, TAU); ctx.fill(); ctx.fillRect(-7 * s, 4 * s, 14 * s, 10 * s);
      ctx.fillStyle = '#e8e4da'; ctx.beginPath(); ctx.arc(0, -3 * s, 10.5 * s, 0, TAU); ctx.fill(); ctx.fillRect(-5 * s, 4 * s, 10 * s, 8 * s);
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-4.5 * s, -4 * s, 3.4 * s, 0, TAU); ctx.arc(4.5 * s, -4 * s, 3.4 * s, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  /** the slot machine: a red cabinet with three windows and a lever */
  function drawSlot(ctx, x, y, s, reels, lever, lights) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = 'round';
    // cabinet
    ctx.fillStyle = INK;
    roundRect(ctx, -134, -260, 268, 264, 22); ctx.fill();
    ctx.fillStyle = '#d8323c';
    roundRect(ctx, -128, -254, 256, 252, 18); ctx.fill();
    ctx.fillStyle = '#a3222b';
    ctx.fillRect(-128, -60, 256, 58);
    // the marquee
    ctx.fillStyle = INK; roundRect(ctx, -110, -246, 220, 50, 10); ctx.fill();
    ctx.fillStyle = '#ffd254'; ctx.font = '900 30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('JACKPOT', 0, -220);
    for (let i = 0; i < 12; i++) {
      const on = (Math.floor(lights * 10) + i) % 2 === 0;
      ctx.fillStyle = on ? '#fff6c8' : '#7a5a10';
      ctx.beginPath(); ctx.arc(-120 + i * 21.8, -186, 4, 0, TAU); ctx.fill();
    }
    // reel windows
    for (let i = 0; i < 3; i++) {
      const wx = -84 + i * 84, r = reels[i];
      ctx.fillStyle = INK; roundRect(ctx, wx - 36, -172, 72, 104, 8); ctx.fill();
      ctx.fillStyle = '#fbf8f0'; roundRect(ctx, wx - 32, -168, 64, 96, 6); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.rect(wx - 32, -168, 64, 96); ctx.clip();
      // the strip: r.pos counts symbols, its fractional part scrolls the strip
      const base = Math.floor(r.pos), fr = r.pos - base;
      for (let j = -1; j <= 1; j++) {
        const sym = r.stopped && j === 0 ? r.sym : SYM[((base + j) % SYM.length + SYM.length) % SYM.length];
        drawSym(ctx, sym, wx, -120 + (j + fr) * 62 * (r.stopped ? 0 : 1) + (r.stopped ? j * 62 : 0), 1);
      }
      if (!r.stopped) { ctx.fillStyle = 'rgba(251,248,240,0.45)'; ctx.fillRect(wx - 32, -168, 64, 96); }
      ctx.restore();
      if (r.stopped && r.win) { ctx.strokeStyle = '#ffd254'; ctx.lineWidth = 5; roundRect(ctx, wx - 34, -170, 68, 100, 7); ctx.stroke(); }
    }
    // payline
    ctx.strokeStyle = 'rgba(28,27,31,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-120, -120); ctx.lineTo(120, -120); ctx.stroke();
    // coin tray
    ctx.fillStyle = INK; roundRect(ctx, -70, -44, 140, 26, 6); ctx.fill();
    // lever
    const la = -1.2 + lever * 1.9;
    ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(134, -120); ctx.lineTo(134 + Math.cos(la) * 80, -120 + Math.sin(la) * 80); ctx.stroke();
    ctx.strokeStyle = '#c9c4b8'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(134, -120); ctx.lineTo(134 + Math.cos(la) * 80, -120 + Math.sin(la) * 80); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(134 + Math.cos(la) * 84, -120 + Math.sin(la) * 84, 15, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d8323c'; ctx.beginPath(); ctx.arc(134 + Math.cos(la) * 84, -120 + Math.sin(la) * 84, 11, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ---------------- entities ----------------
  /** the roulette wheel lying on the floor */
  class Wheel {
    constructor(f, x, result) {
      this.kind = 'fx'; this.layer = 'back'; this.owner = f; this.f = f; this.x = x; this.t = 0; this.dead = false;
      this.result = result; // 'red' | 'black' | 'green'
      this.spin = Math.random() * TAU; this.ball = 0;
      // the wheel lands the ball on a pocket of the right colour
      this.fin = null;
    }
    update(dt, m) {
      this.t += dt;
      const o = this.f.opp;
      // it rolls after the foe until the ball starts to settle
      if (this.t < 0.7 && o) this.x = U.clamp(U.damp(this.x, o.x, 4.5, dt), 80, m.arena.width - 80);
      if (this.t >= 0.95 && !this.done) { this.done = true; resolveWheel(this.f, m, this.x, this.result); }
      const slow = Math.max(0, 1 - this.t / 0.95);
      this.spin += dt * (2 + slow * 14);
      this.ball -= dt * (4 + slow * 20);
      if (this.t > 1.7) this.dead = true;
    }
    draw(ctx) {
      const t = this.t, a = Math.min(1, t * 6) * (t > 1.4 ? (1.7 - t) / 0.3 : 1);
      const R = 92, flat = 0.26, n = 18;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(this.x, -2);
      ctx.scale(1, flat);
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, R + 6, 0, TAU); ctx.fill();
      for (let i = 0; i < n; i++) {
        const a0 = this.spin + (i / n) * TAU, a1 = a0 + TAU / n;
        ctx.fillStyle = i === 0 ? '#2e9e55' : i % 2 ? '#d8323c' : '#1c1b1f';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0, a1); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#c9a23a'; ctx.beginPath(); ctx.arc(0, 0, R * 0.42, 0, TAU); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, R * 0.18, 0, TAU); ctx.fill();
      // the ball: rides the rim, then settles in the result pocket
      let ba;
      if (t < 0.95) ba = this.ball;
      else {
        const pocket = this.result === 'green' ? 0 : this.result === 'red' ? 1 : 2;
        ba = this.spin + ((pocket + 0.5) / n) * TAU;
      }
      const br = t < 0.95 ? R - 4 : R * 0.72;
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(Math.cos(ba) * br, Math.sin(ba) * br, 9, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(Math.cos(ba) * br, Math.sin(ba) * br, 6.5, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
  /** the coin from Double or Nothing */
  class Coin {
    constructor(f, heads) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.f = f; this.heads = heads; this.t = 0; this.dead = false; this.x = f.x; this.y = f.y - 120; }
    update(dt) { this.t += dt; if (this.t > 1.3) this.dead = true; }
    draw(ctx) {
      const t = this.t, up = Math.min(t, 0.7);
      const y = this.f.y - 120 - (up * 700 - up * up * 1000);
      const spin = t < 0.7 ? t * 40 : this.heads ? 0 : Math.PI;
      this.x = this.f.x + this.f.facing * 12;
      ctx.globalAlpha = t > 1.1 ? (1.3 - t) / 0.2 : 1;
      drawCoin(ctx, this.x, y, 16, spin);
      if (t >= 0.7) {
        ctx.fillStyle = this.heads ? INK : '#b07a14';
        ctx.font = '900 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(this.heads ? '♛' : '◎', this.x, y + 1);
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---------------- projectile helpers ----------------
  function card(f, x, y, vx, vy, suit, dmgMul) {
    const m = f.m, mul = dmgMul || 1;
    const o = {
      x, y, vx, vy, r: 15, life: 1.1, dmg: Math.round(13 * mul), kb: [200, -120], stun: 0.32, element: 'luck', chips: 1,
      render(ctx, p) { drawCard(ctx, p.x, p.y, Math.atan2(p.vy, p.vx) + Math.PI / 2 + Math.sin(p.t * 30) * 0.2, 1.1, suit, Math.cos(p.t * 22)); },
      onUpdate(p) { if (Math.random() < 0.3) FX.add({ type: 'line', x: p.x, y: p.y, rot: Math.atan2(p.vy, p.vx), len: 24, life: 0.08, size: 2, color: suit === 'H' || suit === 'D' ? RED : '28,27,31', add: false }); },
    };
    if (suit === 'S') { o.pierce = true; o.dmg = Math.round(17 * mul); o.kb = [260, -100]; }
    if (suit === 'H') o.onHit = (p, tgt, res) => { if (res === 'hit') { f.hp = Math.min(f.maxHp, f.hp + 16); FX.text(f.x, f.y - 160, '+16', '#ff8a92', 24); } };
    if (suit === 'D') { o.dmg = Math.round(20 * mul); o.onDie = (p, mm, why) => { if (why === 'hit') { FX.fireBurst ? FX.sparks(p.x, p.y, 12, GOLD) : 0; FX.ring(p.x, p.y, { r0: 8, r1: 60, life: 0.2, color: RED, w: 4 }); } }; }
    if (suit === 'C') { o.stun = 0.7; o.daze = 0.7; o.dmg = Math.round(13 * mul); }
    return f.proj(o);
  }
  const randSuit = () => 'SHDC'[Math.floor(Math.random() * 4)];

  /** the dice have landed: pay out (or bite back) */
  function resolveDice(f, m, D) {
    const sum = D.a + D.b;
    const mx = (D.dice[0].x + D.dice[1].x) / 2;
    if (D.snake) {
      FX.text(mx, -170, 'SNAKE EYES', '#d8323c', 36);
      FX.text(f.x, f.y - 160, 'OUCH', '#ffffff', 26);
      f.hp = Math.max(1, f.hp - 30);
      f.pup.flash = 0.1;
      addChips(f, -2, true);
      Au().play('hit', 1);
      m.cam.shake(6);
    } else {
      const dmg = Math.round(sum * 5.5 * (D.dbl ? 1.6 : 1));
      for (const q of D.dice) {
        m.addHitbox({ owner: f, x: q.x, y: q.y - 40, hw: 95, hh: 85, life: 0.06, dmg: Math.round(dmg / 2), kb: [300, -420], stun: 0.45, element: 'luck', clash: false, kbDir: U.sign(q.x - f.x) || f.facing, chips: 1 });
        FX.ring(q.x, q.y - 10, { r0: 10, r1: 90, life: 0.25, color: D.dbl ? GOLD : RED, w: 5 });
        FX.sparks(q.x, q.y - 10, 10, D.dbl ? GOLD : '255,255,255');
      }
      FX.text(mx, -170, D.dbl ? 'DOUBLES! ' + sum : String(sum), D.dbl ? '#ffd254' : '#ffffff', D.dbl ? 40 : 34);
      if (D.dbl) { addChips(f, 3); Au().play('jackpot', 0.7); m.flash(GOLD, 0.2); }
      m.cam.shake(D.dbl ? 12 : 6);
      Au().play('heavy', 0.7);
    }
  }

  /** the ball has dropped: red, black or green */
  function resolveWheel(f, m, x, res) {
    if (res === 'green') {
      f.hitbox({ attach: null, flip: false, x: x, y: -70, hw: 105, hh: 110, life: 0.08, dmg: 90, kb: [200, -1050], launch: true, heavy: true, unblockable: true, element: 'luck', kbDir: f.facing, chips: 2 });
      FX.text(x, -220, 'GREEN! JACKPOT!', '#7dff9d', 42);
      for (let i = 0; i < 20; i++) FX.add({ type: 'star', x: x + U.rand(-90, 90), y: U.rand(-200, -10), vy: U.rand(-300, -60), size: 14, life: 0.6, color: GOLD, rot: Math.random() * 6 });
      m.flash('125,255,157', 0.3);
      m.cam.shake(16);
      Au().play('jackpot', 1);
    } else if (res === 'black') {
      f.hitbox({ attach: null, flip: false, x: x, y: -70, hw: 100, hh: 100, life: 0.08, dmg: 38, kb: [120, 500], crush: 1.2, guardBreak: true, element: 'luck', kbDir: f.facing, chips: 1 });
      FX.text(x, -200, 'BLACK', '#ffffff', 34);
      FX.ring(x, -2, { r0: 20, r1: 140, life: 0.3, color: '28,27,31', w: 8, flat: 0.3 });
      m.cam.shake(10);
      Au().play('heavy', 1);
    } else {
      f.hitbox({ attach: null, flip: false, x: x, y: -70, hw: 100, hh: 100, life: 0.08, dmg: 30, kb: [260, -520], element: 'luck', kbDir: f.facing, chips: 1 });
      FX.text(x, -200, 'RED', '#ff5a64', 34);
      FX.ring(x, -40, { r0: 20, r1: 130, life: 0.3, color: RED, w: 6 });
      m.cam.shake(8);
      Au().play('hit', 1);
    }
    for (let i = 0; i < 10; i++) FX.add({ type: 'line', x: x + U.rand(-60, 60), y: -10, vy: -700, rot: -Math.PI / 2, len: 40, life: 0.2, size: 3, color: res === 'green' ? '125,255,157' : res === 'red' ? RED : '255,255,255', add: false });
  }

  // ---------------- icons ----------------
  const ICONS = {
    deal(ctx, s) {
      for (const [a, dx] of [[-0.35, -0.12], [0, 0], [0.35, 0.12]]) {
        ctx.save(); ctx.translate(dx * s, 0.05 * s); ctx.rotate(a);
        ctx.fillRect(-0.13 * s, -0.36 * s, 0.26 * s, 0.38 * s);
        ctx.restore();
      }
    },
    dice(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.strokeRect(-0.38 * s, -0.1 * s, 0.34 * s, 0.34 * s);
      ctx.save(); ctx.translate(0.2 * s, -0.12 * s); ctx.rotate(0.35); ctx.strokeRect(-0.17 * s, -0.17 * s, 0.34 * s, 0.34 * s); ctx.restore();
      ctx.beginPath(); ctx.arc(-0.21 * s, 0.07 * s, 0.05 * s, 0, TAU); ctx.fill();
    },
    wheel(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.arc(0, 0, 0.36 * s, 0, TAU); ctx.stroke();
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.12 * s, Math.sin(a) * 0.12 * s); ctx.lineTo(Math.cos(a) * 0.36 * s, Math.sin(a) * 0.36 * s); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0.24 * s, -0.12 * s, 0.07 * s, 0, TAU); ctx.fill();
    },
    coin(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.arc(0, 0, 0.34 * s, 0, TAU); ctx.stroke();
      ctx.font = '900 ' + Math.round(0.4 * s) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('×2', 0, 0.02 * s);
    },
    allin(ctx, s) {
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, (0.25 - i * 0.14) * s, 0.3 * s, 0.1 * s, 0, 0, TAU); ctx.fill(); }
    },
    slot(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.strokeRect(-0.38 * s, -0.3 * s, 0.76 * s, 0.6 * s);
      ctx.font = '900 ' + Math.round(0.32 * s) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('777', 0, 0.02 * s);
    },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'deal', name: "Deal 'Em", cd: 2.6,
      desc: 'Flick three cards. ♠ pierces, ♥ heals Dimmi, ♦ hits hardest, ♣ dazes. The suits are random.',
      icon: ICONS.deal,
      ai: { range: [120, 700], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 150 },
      start(f) { f.vx = 0; f.d.n = 0; },
      update(f, t, dt, m) {
        f.face();
        f.pose(f.d.n % 2 ? K.flickB : K.flick, 40);
        if (t >= 0.08 + f.d.n * 0.11 && f.d.n < 3) {
          const c = f.center(), ang = (f.d.n - 1) * 0.12;
          card(f, c.x + f.facing * 30, c.y - 12, Math.cos(ang) * f.facing * 1100, Math.sin(ang) * 1100, randSuit());
          f.d.n++;
          Au().play('card', 1);
        }
        return t >= 0.5;
      },
    },
    {
      id: 'dice', name: 'Loaded Dice', cd: 5,
      desc: 'Roll two dice at the foe; they burst for the total. Doubles hit the JACKPOT. Snake eyes bite back.',
      icon: ICONS.dice,
      ai: { range: [100, 600], w: 1.1, cond: (f, o, d, dy) => Math.abs(dy) < 200 },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.face();
        f.pose(t < 0.15 ? K.windup : K.roll, 30);
        if (f.at(0.15)) {
          const a = roll(f), b = lucky(f, 0.12, 0.02) ? a : roll(f);
          const dbl = a === b && a !== 1, snake = a === 1 && b === 1;
          const o = f.opp, dist = U.clamp(Math.abs(o.x - f.x), 120, 600);
          const dice = [];
          [a, b].forEach((face, i) => {
            const tx = U.clamp(o.x + o.vx * 0.3 + (i ? 1 : -1) * 28, 40, m.arena.width - 40), vx = (tx - (f.x + f.facing * 30)) / 0.49, vy = -380;
            const die = f.proj({
              x: f.x + f.facing * 30, y: f.y - 70, vx, vy, gravity: 2000, r: 12, life: 2.2, dmg: 0, groundDie: false, clashable: false, element: 'luck', harmless: true,
              face, rot: 0, bounces: 0,
              render(ctx, p) { drawDie(ctx, p.x, p.y, 26, p.rot, p.settled ? p.face : 1 + (Math.floor(p.t * 20) % 6), p.gold); },
              onUpdate(p, dt2, mm) {
                if (!p.settled) {
                  p.rot += dt2 * 16 * U.sign(p.vx || 1);
                  if (p.y >= -14 && p.vy > 0) {
                    p.y = -14;
                    p.bounces++;
                    p.vy *= -0.38; p.vx *= 0.25;
                    Au().play('dice', 0.8);
                    if (p.bounces >= 2) { p.settled = true; p.vx = p.vy = 0; p.gravity = 0; p.rot = 0; p.st = p.t; }
                  }
                } else if (!p.popped && p.t - p.st > 0.12 && dice.every((q) => q.settled || q.dead)) {
                  for (const q of dice) { q.popped = true; q.die(mm, 'pop'); }
                  resolveDice(f, mm, R);
                }
              },
            });
            dice.push(die);
          });
          const R = { dice, a, b, dbl, snake };
          Au().play('whoosh', 0.6);
        }
        return t >= 0.5;
      },
    },
    {
      id: 'roulette', name: 'Roulette', cd: 8,
      desc: "Spin a roulette wheel under the foe. Red hurts; black crushes guards; green is the JACKPOT. Chips tilt the wheel.",
      icon: ICONS.wheel,
      ai: { gb: true, range: [0, 900], w: 1.0, cond: (f, o) => o.onGround || o.y > -120 },
      start(f, m) {
        f.vx = 0;
        const o = f.opp;
        const g = lucky(f, 0.07, 0.022), red = Math.random() < 0.5;
        f.d.res = g ? 'green' : red ? 'red' : 'black';
        f.d.wx = U.clamp(o.x + o.vx * 0.35, 80, m.arena.width - 80);
        f.d.wheel = m.addEnt(new Wheel(f, f.d.wx, f.d.res));
        Au().play('reel', 0.8);
      },
      update(f, t, dt, m) {
        const d = f.d;
        f.face();
        f.pose(t < 0.95 ? K.snap : K.shrug, 14);
        return t >= 1.05;
      },
    },
    {
      id: 'double', name: 'Double or Nothing', cd: 8,
      desc: 'Flip a coin. Heads: every hit does 1.5× damage for 5 seconds. Tails: take 3 chips instead. Chips favour heads.',
      icon: ICONS.coin,
      ai: { setup: true, range: [200, 1400], w: 0.9, cond: (f) => !(f.dbl > 0) },
      start(f, m) { f.vx = 0; f.d.heads = lucky(f, 0.5, 0.04); m.addEnt(new Coin(f, f.d.heads)); Au().play('coin', 1); },
      update(f, t, dt, m) {
        f.pose(t < 0.7 ? K.toss : K.snap, 16);
        if (f.at(0.72)) {
          if (f.d.heads) {
            f.dbl = 5;
            FX.text(f.x, f.y - 175, 'HEADS — DOUBLE UP', '#ffd254', 32);
            FX.ring(f.x, f.y - 60, { r0: 20, r1: 120, life: 0.35, color: GOLD, w: 6 });
            Au().play('jackpot', 0.6);
          } else {
            FX.text(f.x, f.y - 175, 'TAILS — +3 CHIPS', '#e8e4da', 30);
            addChips(f, 3);
          }
        }
        return t >= 0.95;
      },
    },
    {
      id: 'allin', name: 'All In', cd: 10,
      desc: 'Push every chip at the foe in a hail of poker chips. With 8 or more, a giant golden chip follows.',
      icon: ICONS.allin,
      ai: { range: [80, 800], w: 1.6, cond: (f) => (f.chips || 0) >= 4 },
      start(f) { f.vx = 0; f.d.n = 0; f.d.total = Math.max(2, (f.chips || 0) * 2); f.d.big = (f.chips || 0) >= 8; f.chips = 0; FX.text(f.x, f.y - 175, 'ALL IN', '#ffd254', 38); Au().play('chip', 1); },
      update(f, t, dt, m) {
        const d = f.d;
        f.face();
        f.pose(K.allIn, 30);
        if (d.n < d.total && t >= 0.12 + d.n * (0.5 / d.total)) {
          const c = f.center(), col = CHIP_COLS[d.n % CHIP_COLS.length];
          f.proj({
            x: c.x + f.facing * 26, y: c.y - 10 + U.rand(-16, 16), vx: f.facing * U.rand(1050, 1250), vy: U.rand(-90, 90), r: 13, life: 0.9, dmg: 12, kb: [140, -60], stun: 0.28, element: 'luck', chips: 0,
              render(ctx, p) { drawChip(ctx, p.x, p.y, 11, col, 0.55 + Math.sin(p.t * 30) * 0.3); },
          });
          d.n++;
          if (d.n % 2) Au().play('chip', 0.6);
        }
        if (d.big && f.at(0.72)) {
          const c = f.center();
          f.proj({
            x: c.x + f.facing * 40, y: c.y - 20, vx: f.facing * 820, vy: 0, r: 44, life: 1.4, dmg: 60, kb: [700, -600], launch: true, heavy: true, clashable: false, element: 'luck', chips: 0,
            render(ctx, p) { drawChip(ctx, p.x, p.y, 44, '#ffd254', 0.15 + Math.abs(Math.sin(p.t * 6)) * 0.4); ctx.fillStyle = INK; ctx.font = '900 30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', p.x, p.y + 1); },
            onUpdate(p) { if (Math.random() < 0.5) FX.add({ type: 'glow', x: p.x - U.sign(p.vx) * 30, y: p.y + U.rand(-20, 20), life: 0.3, size: 10, size1: 1, color: GOLD }); },
          });
          Au().play('jackpot', 0.8);
          m.cam.shake(6);
        }
        return t >= (d.big ? 0.95 : 0.72);
      },
    },
  ];

  // ---------------- ultimate: Jackpot ----------------
  const REEL_FX = {
    '7': { dmg: 30, txt: 'SEVEN!', col: '#ff5a64' },
    cherry: { dmg: 22, txt: 'CHERRY', col: '#ff5a64' },
    bell: { dmg: 26, txt: 'BELL', col: '#ffd254' },
    bar: { dmg: 26, txt: 'BAR', col: '#ffffff' },
    skull: { dmg: 18, txt: 'SKULL', col: '#c9c4b8' },
  };
  const ultimate = {
    name: 'Jackpot',
    kanji: '大当たり',
    desc: 'A slot machine crashes down. Each reel that stops hits the foe; three sevens bury them in an avalanche of gold. Chips raise the odds. Once per match.',
    icon: ICONS.slot,
    start(c, m) {
      const f = c.f, o = c.o;
      const win = lucky(f, 0.25, 0.05);
      let syms;
      if (win) syms = ['7', '7', '7'];
      else {
        syms = [0, 1, 2].map(() => SYM[Math.floor(Math.random() * SYM.length)]);
        if (syms[0] === '7' && syms[1] === '7' && syms[2] === '7') syms[2] = 'cherry';
      }
      c.d = { win, syms, reels: syms.map((s) => ({ pos: Math.random() * 5, v: 22, stopped: false, sym: s, win: false })), lever: 0, sy: -900, sx: 0 };
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      m.gradeT.dark = 0.35;
      f.chips = 0;
      // the machine stands behind the fighters
      const d = c.d;
      m.addEnt({ kind: 'fx', layer: 'back', dead: false, update() { if (m.cine !== c && m.phase !== 'ult') this.dead = true; if (m.cine !== c) this.dead = true; }, draw(ctx) { drawSlot(ctx, d.sx, d.sy, 0.95, d.reels, d.lever, m.t); } });
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      f.facing = dir;
      if (d.sx === 0) d.sx = U.clamp(o.x + dir * 190, 200, W - 200);
      // the machine drops from the sky behind the foe
      if (t < 0.55) {
        f.pose(K.snap, 14);
        d.sy = U.lerp(-900, 0, U.ease.in((t / 0.5) > 1 ? 1 : t / 0.5));
        if (f.at(0.5)) { m.cam.shake(18); FX.dust(d.sx, 0, 18); FX.debris(d.sx, 0, 10, RED); Au().play('heavy', 1.2); }
        m.focus = { x: (f.x + o.x) / 2, y: -180, z: 1.0, k: 4 };
        return false;
      }
      d.sy = 0;
      // he pulls the lever (from wherever he stands: the arm just stretches the point)
      if (t < 0.9) { f.pose(K.windup, 14); d.lever = U.clamp((t - 0.55) / 0.2, 0, 1); if (f.at(0.6)) Au().play('reel', 1); return false; }
      d.lever = Math.max(0, 1 - (t - 0.9) * 3);
      f.pose(K.lean, 8);
      for (const r of d.reels) if (!r.stopped) r.pos += r.v * dt;
      // the reels stop one by one; each symbol strikes
      const stops = [1.5, 2.1, 2.9];
      for (let i = 0; i < 3; i++) {
        const r = d.reels[i];
        if (!r.stopped && t >= stops[i]) {
          r.stopped = true;
          const fx = REEL_FX[r.sym];
          r.win = d.win;
          Au().play('thunk', 1);
          FX.text(d.sx - 84 + i * 84, -330, fx.txt, fx.col, 30);
          const c2 = o.center();
          m.ultHit(c, fx.dmg, { stop: 0.06, shake: 12, sfx: 'heavy', power: 1.6 });
          if (r.sym === '7') FX.fireBurst ? FX.sparks(c2.x, c2.y, 18, RED) : 0;
          else if (r.sym === 'bell') FX.ring(c2.x, c2.y, { r0: 20, r1: 120, life: 0.3, color: GOLD, w: 6 });
          else if (r.sym === 'cherry') for (let k = 0; k < 6; k++) FX.add({ type: 'petal', x: c2.x, y: c2.y, vx: U.rand(-300, 300), vy: U.rand(-400, -100), life: 0.7, size: 7, color: RED });
          else if (r.sym === 'skull') FX.smoke ? FX.dust(c2.x, c2.y, 8) : 0;
          else FX.debris(c2.x, c2.y, 6, '255,255,255');
          o.pup.set(SL.copyPose(o._tmp2, i % 2 ? PO.hurt : PO.hurt2), 40);
        }
      }
      m.focus = { x: (f.x + d.sx) / 2, y: -170, z: 1.05, k: 3 };
      if (t < 3.3) return false;
      // pay out
      if (!d.paid) {
        d.paid = true;
        d.payT = t;
        if (d.win) {
          FX.text(d.sx, -420, '★ JACKPOT ★', '#ffd254', 58);
          m.flash(GOLD, 0.45);
          Au().play('jackpot', 1.3);
          m.gradeT.tintA = 0;
        } else {
          FX.text(d.sx, -420, 'THE HOUSE WINS', '#ff5a64', 44);
          Au().play('coin', 1);
        }
      }
      const pt = t - d.payT;
      // a waterfall of coins (gold rain on a jackpot, a bitter trickle otherwise)
      const rate = d.win ? 90 : 25;
      for (let i = 0; i < rate * dt; i++) {
        const x = d.win ? o.x + U.rand(-120, 120) : d.sx + U.rand(-50, 50);
        FX.add({ type: 'star', x, y: d.win ? -520 : -60, vx: U.rand(-60, 60) + (d.win ? 0 : -dir * 250), vy: d.win ? U.rand(400, 700) : -300, ay: 1400, floor: -4, size: 12, life: 0.9, color: GOLD, rot: Math.random() * 6 });
      }
      if (pt > 0.2 && pt < 1.0 && Math.floor(pt * 12) !== d.tick) { d.tick = Math.floor(pt * 12); Au().play('coin', 0.5); m.ultHit(c, d.win ? 6 : 3, { stop: 0.01, shake: 4, sfx: 'chip' }); }
      if (pt >= 1.1 && !d.done) {
        d.done = true;
        m.ultFinish(c, d.win ? 165 : 120, dir * (d.win ? 500 : 800), d.win ? -1150 : -720);
        if (d.win) m.impact(o.x, o.y - 60, 0.14);
      }
      if (d.done) { d.sy -= dt * 600 * (pt - 1.1); f.pose(K.victory, 6); }
      return pt >= 2.1;
    },
    // the machine is drawn by the overlay while the ult runs
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.12, lunge: 50,
      keys: [[0, K.idle], [0.06, K.flick, U.ease.out], [0.26, K.idle]],
      hits: [{ t: 0.05, life: 0.06, ox: 56, oy: -82, hw: 50, hh: 38, dmg: 24, kb: [170, -30], stun: 0.3 }],
      fx(f) { if (f.at(0.05)) Au().play('card', 0.7); },
      trail: 'handF', trailT: [0.03, 0.12],
    },
    {
      dur: 0.32, cancel: 0.15, lunge: 70,
      keys: [[0, K.idle], [0.08, K.kick, U.ease.out], [0.32, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 64, oy: -55, hw: 54, hh: 42, dmg: 28, kb: [260, -80], stun: 0.32 }],
      trail: 'footF', trailT: [0.04, 0.16],
    },
    {
      dur: 0.45, cancel: 0.3, lunge: 40,
      keys: [[0, K.windup], [0.08, K.fan, U.ease.out], [0.45, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 58, oy: -80, hw: 56, hh: 44, dmg: 30, kb: [380, -260], stun: 0.4 }],
      trail: 'handF', trailT: [0.03, 0.16],
      fx(f, t) {
        if (f.at(0.08)) {
          const c = f.center();
          for (let i = -1; i <= 1; i++) card(f, c.x + f.facing * 26, c.y - 14, Math.cos(i * 0.16) * f.facing * 1000, Math.sin(i * 0.16) * 1000, randSuit(), 1.1);
          Au().play('card', 1);
        }
      },
    },
  ];
  const air = {
    dur: 0.36, cancel: 0.24, grav: 0.5,
    keys: [[0, K.air], [0.08, K.airFlick, U.ease.out], [0.36, K.air]],
    hits: [],
    fx(f) {
      if (f.at(0.08)) {
        const c = f.center();
        card(f, c.x + f.facing * 20, c.y + 10, f.facing * 650, 800, randSuit(), 1.4);
        Au().play('card', 1);
      }
    },
  };

  // ---------------- chips orbiting his waist ----------------
  function chipPos(f, i, n) {
    const a = f.m.t * 1.6 + (i / Math.max(1, n)) * TAU;
    return { x: f.x + Math.cos(a) * 34, y: f.y - 56 + Math.sin(a) * 9 - i * 0.5, back: Math.sin(a) < 0 };
  }
  function drawChips(ctx, f, back) {
    const n = Math.round(f.chipShow || 0);
    if (!n || f.state === 'ko' || f.hp <= 0) return;
    for (let i = 0; i < n; i++) {
      const p = chipPos(f, i, n);
      if (p.back !== back) continue;
      drawChip(ctx, p.x, p.y, 7.5, CHIP_COLS[i % CHIP_COLS.length], 0.6, back ? 0.75 : 1);
    }
  }

  const introKeys = [[0, K.idle], [0.4, K.toss, U.ease.out], [1.0, K.snap], [1.4, K.idle]];

  // ---------------- CPU game plan: a gambler. Flip for the buff, press the luck while it lasts, push the chips in when the stack is high ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dir = c.dir;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // a fistful of chips: push them all in
    if ((f.chips || 0) >= 6 && dist > 80 && dist < 800 && ai.ok(4) && r < 0.7) { ai.press('ab', 4); return true; }
    // the coin before the hand
    if (!(f.dbl > 0) && dist > 200 && ai.ok(3) && r < 0.5) { ai.press('ab', 3); return true; }
    // heads came up: every hit counts double, so get in there while it lasts
    if (f.dbl > 0 && dist > 130 && dist < 460 && ai.moveT <= 0 && r < 0.6) {
      ai.mx = dir; ai.moveT = 0.25;
      if (dist > 260 && f.dashCd <= 0) { ai.press('dash'); ai.punishT = 0.35; }
      return true;
    }
    // a guard: spin the wheel under it (black crushes guards)
    if (guarding && dist < 900 && ai.ok(2) && r < 0.6) { ai.press('ab', 2); return true; }
    return false;
  }

  const DIMMI = {
    id: 'dimmi',
    name: 'DIMMI',
    title: 'The House',
    kanji: '賭',
    element: 'luck',
    elementRGB: RED,
    ghostColor: 'rgb(216,50,60)',
    trailRGB: RED,
    bio: 'Grew up dealing cards in a back room where nobody ever left a winner. Now he plays for himself: every hit wins him a chip, every chip makes his hits harder, and the more he holds, the more the odds bend his way.',
    style: { color: '#d8323c', colorBack: '#a3222b', glowRGB: GOLD, width: 6 },
    colors: { main: '#d8323c', light: '#ffd254', dark: '#7a1820' },
    stats: { hp: 1160, speed: 490, jump: 1050 },
    dash: { speed: 1300, dur: 0.18, cd: 0.6, air: 1 },
    ai: { range: [80, 360], abilityRate: 1.6, retreat: 0.25, dashRate: 1.2, poke: [70, 150], think },
    poses: { idle: K.idle, cutin: K.victory, charge: K.toss, portrait: K.portrait, victory: K.victory, runArms: [0.5, 0.4, -0.4, 1.1] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      back(ctx, pup) { const f = pup.fx.owner; if (f) drawChips(ctx, f, true); },
    },
    overlay(ctx, f) {
      drawChips(ctx, f, false);
      // Double or Nothing: a gold shimmer while it lasts
      if (f.dbl > 0) {
        ctx.save();
        SL.drawSil(ctx, f.pup.J, 'rgb(' + GOLD + ')', 6 + 8, 0.25 + Math.sin(f.m.t * 14) * 0.1, false);
        ctx.restore();
      }
    },
    onDealHit(f, o, h) {
      const g = h.chips !== undefined ? h.chips : f.state === 'attack' ? 1 : 0;
      addChips(f, g);
    },
    ambient(f, dt) {
      f.pup.fx.owner = f;
      if (f.chips === undefined) f.chips = 0;
      f.chipShow = U.damp(f.chipShow || 0, f.chips, 10, dt);
      if (f.dbl > 0) {
        f.dbl -= dt;
        if (Math.random() < dt * 8) FX.add({ type: 'star', x: f.x + U.rand(-30, 30), y: f.y - U.rand(10, 130), vy: -60, size: 8, life: 0.4, color: GOLD, rot: 0 });
        if (f.dbl <= 0) f.dbl = 0;
      }
      if (f.state === 'ko' || f.hp <= 0) f.dbl = 0;
      // the house edge: every chip in hand adds 5% to every hit
      f.dmgMult = (f.dbl > 0 ? 1.5 : 1) * (1 + 0.05 * f.chips);
    },
    dashFx(f) { FX.add({ type: 'star', x: f.x, y: f.y - 60, size: 16, life: 0.2, color: GOLD, rot: 0 }); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.4)) { f.m.addEnt(new Coin(f, true)); Au().play('coin', 0.8); }
      if (f.at(1.0)) { f.chips = 2; Au().play('chip', 0.8); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, Math.floor(t / 1.2) % 2 ? K.snap : K.victory);
      if (Math.random() < 0.15) FX.add({ type: 'star', x: f.x + U.rand(-120, 120), y: f.y - 400, vy: 400, ay: 900, floor: -4, size: 10, life: 0.9, color: GOLD, rot: Math.random() * 6 });
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(DIMMI);
  SL.DiceKit = { drawCard, drawChip, drawDie, drawCoin, drawSlot, drawSym, roundRect, SYM, CHIP_COLS, RED, GOLD };
})();
