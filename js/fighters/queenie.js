/* =====================================================================
   QUEENIE — Find the Lady (suit)
   The Queen of Hearts from the Find the Lady table in the smoky back room
   where Dimmi grew up. For thirty years nobody ever found her, because she
   was never on the table: she was up the dealer's sleeve. When Dimmi bought
   the room and changed the rules (everybody goes home with something), she
   walked out of the sleeve. Card red and cream, straight black hair, a ruff,
   a heart pin, and a fan of cards in her back hand. Paper-thin.
   Gimmicks:
   - FIND THE LADY: she turns into one of three face-down cards and shuffles
     them. Hit the right card and you've found her. Hit the wrong one and it
     goes off in your face, and she comes out of the right one, cutting.
   - EDGE ON: side-on, she's as thin as a card. Everything goes straight past.
   - CUT THE DECK: swaps places with the foe.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 1.8;
  const RED = '#c8283c', RED_B = '#9a1c2d', CREAM = '#fbf6ea', CREAM_D = '#e9dcc0', GOLD = '#d6a640', HAIR = '#221418', BLUE = '#2d4a96';
  const RED_RGB = '226,58,82', GOLD_RGB = '255,214,120';
  const DEAL = 0, EDGE = 1, LADY = 2, HOUSE = 3, CUT = 4;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.02, -0.08, 0.7, 1.7, -0.5, 1.3, 0.3, -0.35, -0.28, -0.2),
    deal0: P(-0.15, 0, -0.9, 2.2, -0.5, 1.4, 0.3, -0.35, -0.3, -0.2),
    deal1: P(0.2, 0.05, 1.5, 0.05, -0.7, 1.0, 0.45, -0.45, -0.4, -0.15),
    edge: P(0.0, 0.0, 0.1, 0.1, -0.1, 0.1, 0.06, -0.04, -0.06, -0.04),
    cut0: P(-0.2, 0, 2.5, 0.6, -0.6, 1.0, 0.35, -0.4, -0.4, -0.2),
    cut1: P(0.35, 0.1, 1.0, 0.05, -0.9, 0.6, 0.6, -0.6, -0.5, -0.15),
    rise: P(-0.2, -0.2, 2.8, 0.1, -1.4, 0.5, 0.6, -0.5, -0.5, -0.4),
    fan: P(0.05, 0.05, 1.3, 1.0, 1.0, 1.2, 0.3, -0.3, -0.3, -0.2),
    offer: P(0.1, 0.1, 1.5, 0.3, -0.6, 1.2, 0.3, -0.3, -0.3, -0.2),
    flick: P(0.15, 0, 1.7, -0.3, -0.6, 1.2, 0.35, -0.3, -0.35, -0.2),
    tap: P(0.05, 0.2, 1.1, 2.0, 0.9, 1.6, 0.3, -0.3, -0.3, -0.2),
    pick: P(0.9, 0.3, 0.6, 0.2, -0.4, 0.8, 1.1, -1.5, -0.3, -0.9),
    build: P(0.3, 0.15, 1.2, 0.5, 1.0, 0.6, 0.45, -0.5, -0.4, -0.2),
    palm0: P(-0.05, 0, 0.4, 1.7, -0.4, 1.4, 0.35, -0.4, -0.35, -0.2),
    palm1: P(0.3, 0.05, 1.55, 0.05, -0.5, 1.2, 0.55, -0.5, -0.45, -0.15),
    spin0: P(0.0, 0, 2.3, 0.4, -0.8, 1.0, 0.35, -0.35, -0.35, -0.2),
    spin1: P(0.3, 0.05, 1.1, 0.1, -1.4, 0.4, 0.6, -0.5, -0.5, -0.15),
    kick0: P(-0.15, -0.05, 1.0, 1.4, -1.0, 1.0, 1.3, -1.9, -0.25, -0.2),
    kick1: P(-0.35, -0.1, 1.2, 0.8, -1.4, 0.6, 1.6, -0.05, -0.3, -0.1),
    airA: P(0.1, 0, 2.4, 0.5, -1.2, 0.6, 0.5, -1.4, -0.4, -1.1),
    airB: P(0.25, 0.1, 1.3, 0.1, -1.6, 0.4, 1.3, -0.3, -0.3, -1.4),
    curtsy: P(0.25, 0.3, 0.6, 0.4, -0.6, 0.4, 0.55, -0.9, -0.7, -0.6),
    victory: P(-0.05, -0.2, 2.5, 0.6, 1.3, 1.0, 0.3, -0.25, -0.3, -0.15),
    cutin: P(0.05, 0.05, 1.3, 1.0, 1.0, 1.2, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.2, 0.1, 1.3, 1.0, 1.0, 1.2, 0.6, -0.8, -0.5, -0.4),
    portrait: P(0.02, -0.05, 0.7, 1.7, -0.5, 1.3, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- the element: suit (red and gold, little hearts) ----------------
  function hearts(x, y, n, sp, layer) {
    for (let i = 0; i < n; i++) FX.add({ type: 'star', x: x + U.rand(-10, 10), y: y + U.rand(-10, 10), vx: U.rand(-sp, sp), vy: U.rand(-sp, sp * 0.4), drag: 3, life: U.rand(0.2, 0.45), size: U.rand(7, 14), color: Math.random() < 0.7 ? RED_RGB : GOLD_RGB, rot: Math.random() * 6, add: false, layer: layer === undefined ? 1 : layer });
  }
  SL.Elements.suit = {
    rgb: RED_RGB, card: 'mote', sfx: 'card',
    hit(x, y, p) { hearts(x, y, Math.round(2 + 4 * p), 120 + 160 * p); if (p > 0.6) FX.ring(x, y, { r0: 8, r1: 60, life: 0.2, color: RED_RGB, w: 4 }); },
    jump(x, y) { hearts(x, y - 4, 2, 60); },
    mote(x, y, vx, vy) { FX.add({ type: 'star', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 2, life: 0.3, size: 7, color: RED_RGB, rot: Math.random() * 6, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.suit = function (x, y, vx, vy) {
    if (Math.random() < 0.18) FX.add({ type: 'star', x, y, vx: vx * 0.1, vy: vy * 0.1, drag: 3, life: 0.25, size: U.rand(5, 8), color: RED_RGB, rot: Math.random() * 6, add: false });
  };
  // her sounds: a riffle shuffle, and a card snapped down on felt
  const A = SL.Audio;
  if (A && A.SFX) {
    A.SFX.riffle = function (t, v) {
      v = v || 1;
      for (let i = 0; i < 9; i++) A.noise(t + i * 0.018, 0.012, { type: 'bandpass', f0: 2600 + i * 120, q: 3, gain: 0.16 * v });
    };
    A.SFX.flip = function (t, v) {
      v = v || 1;
      A.noise(t, 0.04, { type: 'highpass', f0: 1800, gain: 0.28 * v });
      A.tone(t + 0.02, 0.05, { type: 'triangle', f0: 260, f1: 140, gain: 0.08 * v });
    };
  }

  // ---------------- cards ----------------
  function heartPath(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.7, y - r * 1.2, x, y - r * 0.4);
    ctx.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
    ctx.closePath();
  }
  function spadePath(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.95);
    ctx.bezierCurveTo(x - r * 1.4, y + r * 0.05, x - r * 0.7, y + r * 1.0, x, y + r * 0.35);
    ctx.bezierCurveTo(x + r * 0.7, y + r * 1.0, x + r * 1.4, y + r * 0.05, x, y - r * 0.95);
    ctx.closePath();
    ctx.moveTo(x, y + r * 0.3); ctx.lineTo(x - r * 0.35, y + r * 1.0); ctx.lineTo(x + r * 0.35, y + r * 1.0); ctx.closePath();
  }
  /**
   * a playing card centred at (x, y), w wide, turned rot.
   * face: 'back' | 'Q' (the Lady) | 'X' (a two of spades: the wrong one) | 'blank' | a fighter def (their face on it)
   * flip: 0..1, how far round it has turned (squashes it across)
   */
  function card(ctx, x, y, w, rot, face, t, flip) {
    const h = w * 1.4;
    ctx.save();
    ctx.translate(x, y); if (rot) ctx.rotate(rot);
    if (flip !== undefined) ctx.scale(Math.max(0.04, Math.abs(Math.cos(flip * Math.PI))), 1);
    ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, w * 0.05);
    ctx.fillStyle = face === 'back' ? RED : CREAM;
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, w * 0.1); ctx.fill(); ctx.stroke();
    if (face === 'back') {
      ctx.strokeStyle = CREAM; ctx.lineWidth = Math.max(0.8, w * 0.04);
      ctx.strokeRect(-w * 0.38, -h * 0.4, w * 0.76, h * 0.8);
      ctx.save(); ctx.beginPath(); ctx.rect(-w * 0.38, -h * 0.4, w * 0.76, h * 0.8); ctx.clip();
      ctx.strokeStyle = 'rgba(251,246,234,0.45)'; ctx.lineWidth = Math.max(0.6, w * 0.025);
      ctx.beginPath();
      for (let i = -6; i <= 6; i++) { const o = i * w * 0.14; ctx.moveTo(o - h, -h); ctx.lineTo(o + h, h); ctx.moveTo(o + h, -h); ctx.lineTo(o - h, h); }
      ctx.stroke(); ctx.restore();
      ctx.fillStyle = GOLD; heartPath(ctx, 0, 0, w * 0.13); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(0.8, w * 0.03); ctx.stroke();
    } else if (face === 'Q' || face === 'X') {
      const red = face === 'Q';
      ctx.fillStyle = red ? RED : INK;
      ctx.font = 'bold ' + Math.round(w * 0.3) + "px Georgia, 'Times New Roman', serif"; ctx.textAlign = 'center';
      ctx.fillText(red ? 'Q' : '2', -w * 0.3, -h * 0.28);
      ctx.save(); ctx.rotate(Math.PI); ctx.fillText(red ? 'Q' : '2', -w * 0.3, -h * 0.28); ctx.restore();
      if (red) {
        // the Lady herself: a little queen with a heart
        ctx.fillStyle = BLUE; ctx.fillRect(-w * 0.22, -h * 0.05, w * 0.44, h * 0.3);
        ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, -h * 0.13, w * 0.12, 0, TAU); ctx.fill();
        ctx.fillStyle = GOLD; ctx.fillRect(-w * 0.12, -h * 0.27, w * 0.24, h * 0.06);
        ctx.fillStyle = RED; heartPath(ctx, 0, h * 0.12, w * 0.1); ctx.fill();
      } else { ctx.fillStyle = INK; spadePath(ctx, 0, -h * 0.12, w * 0.12); ctx.fill(); spadePath(ctx, 0, h * 0.16, w * 0.12); ctx.fill(); }
    } else if (face && face.id) {
      ctx.save(); ctx.beginPath(); ctx.rect(-w * 0.4, -h * 0.42, w * 0.8, h * 0.84); ctx.clip();
      ctx.fillStyle = CREAM_D; ctx.fillRect(-w * 0.4, -h * 0.42, w * 0.8, h * 0.84);
      SL.UI.portrait(ctx, face, 0, h * 0.12, w * 0.3, t || 0, false);
      ctx.restore();
      ctx.lineWidth = Math.max(0.8, w * 0.03); ctx.strokeRect(-w * 0.4, -h * 0.42, w * 0.8, h * 0.84);
    }
    ctx.restore();
  }

  // ---------------- look: long straight hair, a ruff, a heart pin, a fan of cards ----------------
  function head(ctx, J) { ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y); }
  /** long straight hair down her back */
  function back(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    ctx.save(); head(ctx, J);
    ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(3 * s, 10.5 * s);
    ctx.quadraticCurveTo(-9 * s, 14 * s, -12.5 * s, 3 * s);
    ctx.lineTo(-13 * s, -22 * s);
    ctx.lineTo(-3.5 * s, -22 * s);
    ctx.lineTo(-3 * s, -4 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  /** a ruff round the neck: cream, pleated, edged in gold */
  function ruff(ctx, J, s) {
    ctx.save();
    const x = J.neck.x + J.up.x * 1.5 * s, y = J.neck.y + J.up.y * 1.5 * s;
    ctx.translate(x, y); ctx.rotate(Math.atan2(J.up.y, J.up.x) + Math.PI / 2);
    ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    const n = 9, rx = 12 * s, ry = 4.6 * s;
    for (let i = 0; i <= n * 2; i++) { const a = Math.PI * 2 * i / (n * 2), r = i % 2 ? 0.82 : 1; ctx.lineTo(Math.cos(a) * rx * r, Math.sin(a) * ry * r); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1 * s;
    ctx.beginPath(); for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * rx * 0.85, Math.sin(a) * ry * 0.85); } ctx.stroke();
    ctx.restore();
  }
  /** a blunt fringe, and the heart pin */
  function fringe(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.save(); ctx.globalAlpha = alpha; ruff(ctx, J, s); head(ctx, J);
    ctx.lineJoin = 'round'; ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(11.5 * s, 3 * s); ctx.lineTo(10 * s, 7.5 * s); ctx.quadraticCurveTo(4 * s, 12.5 * s, -3 * s, 12 * s);
    ctx.quadraticCurveTo(-11 * s, 9.5 * s, -12 * s, 1 * s); ctx.lineTo(-6 * s, 5 * s); ctx.lineTo(2 * s, 5.5 * s); ctx.lineTo(11.5 * s, 3 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the heart pin
    ctx.fillStyle = RED; ctx.strokeStyle = GOLD; ctx.lineWidth = 1.3 * s;
    ctx.save(); ctx.scale(1, -1); heartPath(ctx, -5 * s, -9.5 * s, 3.4 * s); ctx.restore(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** a fan of cards in the back hand */
  function fanHand(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx;
    if (fx.noFan) return;
    ctx.save(); ctx.globalAlpha = alpha;
    const dir = J.fw.x >= 0 ? 1 : -1, n = fx.bigFan ? 7 : 4, spread = fx.bigFan ? 1.4 : 0.8;
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * spread;
      ctx.save(); ctx.translate(J.hB.x, J.hB.y); ctx.rotate(a * dir - 0.2 * dir);
      card(ctx, 0, -8 * s, (fx.bigFan ? 13 : 9) * s, 0, fx.faces ? fx.faces : 'back', pup.t);
      ctx.restore();
    }
    ctx.restore();
  }
  /** whatever she's holding in her front hand */
  function frontHand(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx;
    if (!fx.hold) return;
    ctx.save(); ctx.globalAlpha = alpha;
    card(ctx, J.hF.x + J.fw.x * 4 * s, J.hF.y - 6 * s, (fx.holdW || 11) * s, (J.fw.x >= 0 ? 1 : -1) * 0.2, fx.hold, pup.t);
    ctx.restore();
  }

  // ---------------- entities ----------------
  /** Find the Lady: three cards face down on the floor, shuffling */
  class Monte {
    constructor(f, cx) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.t = 0; this.dead = false;
      this.slots = [cx - 115, cx, cx + 115];
      this.cards = [0, 1, 2].map((i) => ({ slot: i, x: this.slots[i], y: -48, from: i, to: i, lift: 0, face: 'back', flip: 0, flipT: -1 }));
      this.lady = (Math.random() * 3) | 0;
      this.swaps = []; let last = -1;
      for (let i = 0; i < 6; i++) { let a, b; do { a = (Math.random() * 3) | 0; b = (a + 1 + ((Math.random() * 2) | 0)) % 3; } while (a * 3 + b === last); last = a * 3 + b; this.swaps.push([a, b]); }
      this.per = 0.15; this.done = false; this.over = 0;
    }
    get shuffleEnd() { return 0.2 + this.swaps.length * this.per; }
    cardAtSlot(s) { return this.cards.find((c) => c.slot === s); }
    reveal(c, face) { if (c.flipT >= 0) return; c.flipT = 0; c.newFace = face; Au().play('flip', 0.9); }
    update(dt, m) {
      this.t += dt;
      const t = this.t;
      // the shuffle: two cards trade places, one over the top and one underneath
      if (t > 0.2 && t < this.shuffleEnd) {
        const i = Math.floor((t - 0.2) / this.per), u = ((t - 0.2) % this.per) / this.per;
        if (i !== this.si) {
          if (this.si !== undefined) for (const c of this.cards) { c.x = this.slots[c.slot]; c.lift = 0; }
          this.si = i;
          const [a, b] = this.swaps[i], ca = this.cardAtSlot(a), cb = this.cardAtSlot(b);
          ca.from = a; ca.to = b; cb.from = b; cb.to = a; ca.slot = b; cb.slot = a; ca.mv = 1; cb.mv = -1;
          for (const c of this.cards) if (c !== ca && c !== cb) c.mv = 0;
          Au().play('riffle', 0.35);
        }
        const e = U.ease.inOut(u);
        for (const c of this.cards) if (c.mv) { c.x = U.lerp(this.slots[c.from], this.slots[c.to], e); c.lift = Math.sin(u * Math.PI) * 26 * c.mv; }
      } else if (t >= this.shuffleEnd) for (const c of this.cards) { c.x = this.slots[c.slot]; c.lift = 0; }
      for (const c of this.cards) if (c.flipT >= 0) { c.flipT += dt; c.flip = Math.min(1, c.flipT / 0.18); if (c.flip >= 0.5) c.face = c.newFace; }
      if (this.done) { this.over += dt; if (this.over > 0.6) this.dead = true; }
      if (m.phase !== 'fight' && !this.done) this.done = true;
    }
    draw(ctx, m) {
      const a = this.done ? Math.max(0, 1 - this.over / 0.6) : Math.min(1, this.t * 8);
      ctx.save(); ctx.globalAlpha = a;
      // a strip of green felt under them
      ctx.fillStyle = 'rgba(40,110,70,0.55)'; ctx.fillRect(this.slots[0] - 60, -6, this.slots[2] - this.slots[0] + 120, 6);
      const order = this.cards.slice().sort((p, q) => p.lift - q.lift);
      for (const c of order) {
        // a shadow, then the card standing on its edge, leaning back a touch
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(c.x, -2, 30, 5, 0, 0, TAU); ctx.fill();
        card(ctx, c.x, c.y - Math.max(0, c.lift), 52, 0, c.face, m.t, c.flipT >= 0 ? c.flip : undefined);
      }
      ctx.restore();
    }
  }
  /** House of Cards: a tower built up round the foe, and then she flicks out the bottom card */
  class House {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.t = 0; this.dead = false; this.fall = -1; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp;
      if (m.phase !== 'fight' && this.fall < 0) { this.dead = true; return; }
      const n = Math.min(9, Math.floor(this.t / 0.05));
      if (n !== this.n) { this.n = n; if (n > 0) Au().play('flip', 0.35); }
      if (this.t >= 0.62 && this.fall < 0) {
        this.fall = 0;
        Au().play('riffle', 1); Au().play('thunk', 0.6);
        const under = Math.abs(o.x - this.x) < 80 && o.y > -170;
        if (under && o.hp > 0 && o.state !== 'ultVictim') {
          const res = o.takeHit({ dmg: 24, kb: [U.sign(o.x - f.x) * 160 || 160, -260], stun: 0.6, heavy: true, guardBreak: true, clash: false, element: 'suit', x: this.x, kbDir: U.sign(o.x - f.x) || f.facing }, f, o.x, o.y - 80);
          if (res === 'hit') say(o.x, o.y - 210, 'HOUSE DOWN!', '#ffe6c4', 30);
          else if (res === 'block') say(o.x, o.y - 210, 'GUARD CRUSHED', '#ffe6c4', 24);
        }
        hearts(this.x, -120, 10, 260);
      }
      if (this.fall >= 0) { this.fall += dt; if (this.fall > 0.7) this.dead = true; }
    }
    draw(ctx, m) {
      const n = this.n || 0, W = 40;
      // three storeys of leaning pairs, then the flat cards across them
      const pieces = [];
      const rows = [[-1.5, 0], [-0.5, 0], [0.5, 0], [-1, 1], [0, 1], [-0.5, 2]];
      let k = 0;
      for (const [cx, row] of rows) {
        const bx = this.x + cx * W * 1.25 + W * 0.6, by = -row * W * 1.15;
        pieces.push({ x: bx - W * 0.22, y: by - W * 0.55, rot: 0.38, k: k++ }, { x: bx + W * 0.22, y: by - W * 0.55, rot: -0.38, k: k++ });
      }
      const a = this.fall >= 0 ? Math.max(0, 1 - Math.max(0, this.fall - 0.4) / 0.3) : 1;
      ctx.save(); ctx.globalAlpha = a;
      for (const p of pieces) {
        if (p.k / 12 * 9 > n) continue;
        let x = p.x, y = p.y, rot = p.rot;
        if (this.fall >= 0) { const u = this.fall, sd = p.k % 2 ? 1 : -1; x += sd * u * (80 + p.k * 6); y += u * u * 900 * (1 + p.k * 0.05) - u * 160; y = Math.min(y, -8); rot += sd * u * 8; }
        card(ctx, x, y, W * 0.62, rot, 'back', m.t);
      }
      ctx.restore();
    }
  }

  const ICON = {
    deal: (ctx, s) => { for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate((-0.24 + i * 0.24) * s, (0.1 - i * 0.1) * s); ctx.rotate(-0.3 + i * 0.3); ctx.fillRect(-0.12 * s, -0.17 * s, 0.24 * s, 0.34 * s); ctx.restore(); } },
    edge: (ctx, s) => { ctx.fillRect(-0.04 * s, -0.42 * s, 0.08 * s, 0.84 * s); ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.moveTo(-0.4 * s, -0.1 * s); ctx.lineTo(-0.12 * s, -0.1 * s); ctx.moveTo(0.12 * s, 0.1 * s); ctx.lineTo(0.4 * s, 0.1 * s); ctx.stroke(); },
    lady: (ctx, s) => { for (let i = 0; i < 3; i++) ctx.fillRect((-0.42 + i * 0.3) * s, -0.2 * s, 0.24 * s, 0.36 * s); ctx.beginPath(); ctx.arc(0, -0.34 * s, 0.07 * s, 0, TAU); ctx.fill(); },
    house: (ctx, s) => { ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.moveTo(-0.4 * s, 0.4 * s); ctx.lineTo(-0.2 * s, 0); ctx.lineTo(0, 0.4 * s); ctx.lineTo(0.2 * s, 0); ctx.lineTo(0.4 * s, 0.4 * s); ctx.moveTo(-0.2 * s, 0); ctx.lineTo(0, -0.4 * s); ctx.lineTo(0.2 * s, 0); ctx.stroke(); },
    cut: (ctx, s) => { ctx.fillRect(-0.36 * s, -0.3 * s, 0.26 * s, 0.36 * s); ctx.fillRect(0.1 * s, -0.06 * s, 0.26 * s, 0.36 * s); ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.moveTo(-0.2 * s, 0.3 * s); ctx.quadraticCurveTo(0, 0.45 * s, 0.22 * s, 0.38 * s); ctx.moveTo(0.2 * s, -0.3 * s); ctx.quadraticCurveTo(0, -0.45 * s, -0.22 * s, -0.38 * s); ctx.stroke(); },
  };

  /** a card thrown flat across the stage */
  function throwCard(f, m, x, y, vx, vy, dmg) {
    return f.proj({
      x, y, vx, vy, r: 13, life: 0.85, dmg, kb: [180, -60], stun: 0.3, element: 'suit', groundDie: false, bleed: 1,
      onUpdate(p) { if (p.y > -10) { p.y = -10; p.vy = 0; } p.spin = (p.spin || 0) + 30 * (1 / 60); },
      render(ctx, p) { card(ctx, p.x, p.y, 20, p.t * 22, 'back', 0, (p.t * 3) % 1); },
      onDie(p, mm, why) { if (why === 'hit' || why === 'expire') hearts(p.x, p.y, 3, 90); },
    });
  }

  const abilities = [
    {
      id: 'deal', name: 'Deal', cd: 2.8,
      desc: 'Deals three cards off the top of the deck, flat and fast: one low along the floor, one at the chest, one high. Each one stings and leaves a little paper cut.',
      icon: ICON.deal,
      ai: { range: [120, 620], w: 1.0, poke: true },
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.4; } },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(Math.floor(t / 0.06) % 2 ? K.deal1 : K.deal0, 40);
        const J = f.pup.J, x = f.x + f.facing * 30;
        if (f.at(0.06)) { throwCard(f, m, x, f.y - 20, f.facing * 1100, 0, 9); Au().play('card', 0.7); }
        if (f.at(0.13)) { throwCard(f, m, x, f.y - 72, f.facing * 1150, 0, 9); Au().play('card', 0.7); }
        if (f.at(0.2)) { throwCard(f, m, x, J.hF.y - 30, f.facing * 1100, -160, 9); Au().play('card', 0.7); }
        if (t >= 0.36) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'edge', name: 'Edge On', cd: 5,
      desc: 'Turns side-on, and she\'s exactly as thin as a playing card: everything goes straight past her, blows and shots and all. She slides through the foe and opens them up with a paper cut on the way out.',
      icon: ICON.edge,
      ai: { range: [0, 360], w: 0.8 },
      start(f) { f.vx = 0; f.passThrough = true; f.face(); },
      update(f, t, dt, m) {
        const d = f.d;
        if (t < 0.08) { const k = 1 - 0.92 * (t / 0.08); f.kv = { q: 1, sx: k }; f.pose(K.edge, 40); if (f.at(0.01)) Au().play('flip', 0.8); return false; }
        if (t < 0.4) {
          f.kv = { q: 1, sx: 0.08 };
          f.vx = f.facing * 950; if (!f.onGround) f.vy = Math.min(f.vy, 200);
          f.pose(K.edge, 40);
          if (Math.random() < dt * 30) FX.add({ type: 'star', x: f.x, y: f.y - U.rand(10, 110), vx: -f.facing * 80, vy: 0, drag: 4, life: 0.2, size: 5, color: '255,240,220', rot: 0, add: true });
          return false;
        }
        if (!d.cut) {
          d.cut = true; f.passThrough = false; f.vx = 0;
          f.face();
          f.hitbox({ ox: 50, oy: -70, hw: 58, hh: 60, life: 0.09, dmg: 20, kb: [260, -160], stun: 0.42, bleed: 2, element: 'suit' });
          Au().play('slice', 0.9); Au().play('flip', 0.6);
        }
        const k = Math.min(1, 0.08 + 0.92 * ((t - 0.4) / 0.06));
        f.kv = k >= 1 ? null : { q: 1, sx: k };
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(t < 0.5 ? K.cut1 : K.idle, 30);
        return t >= 0.6;
      },
      // paper-thin: nothing touches her while she's side-on
      onHitTaken(f, h, src, m) { if (f.d.cut) return undefined; if (Math.random() < 0.5) say(f.x, f.y - 160, 'MISSED', '#ffe6c4', 20); return null; },
      cancel(f) { f.kv = null; f.passThrough = false; f.grav = 1; },
    },
    {
      id: 'lady', name: 'Find the Lady', cd: 9,
      desc: 'Turns into a card face down on the floor, and two more appear beside her, and she shuffles them. Hit the card she\'s in and you\'ve found her. Hit the wrong one and it goes off in your face, and she comes out of the right one cutting. Do nothing and she comes out anyway.',
      icon: ICON.lady,
      ai: { range: [80, 520], w: 0.7, ground: true, cond: (f) => f.onGround },
      ground: true,
      start(f, m) {
        const d = f.d, W = m.arena.width;
        f.vx = 0; f.passThrough = true;
        d.mo = m.addEnt(new Monte(f, U.clamp(f.x, 150, W - 150)));
        d.decoy = (Math.random() * 3) | 0;
        d.mode = 'hide';
        Au().play('riffle', 0.8);
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, mo = d.mo;
        if (d.mode === 'hide') {
          f.kv = { q: 1, hide: t > 0.12 };
          if (t < 0.12) { f.kv.sx = 1 - t / 0.12; f.pose(K.edge, 30); }
          f.vx = 0; f.y = 0;
          // where the foe thinks she is
          f.x = mo.cardAtSlot(d.decoy) ? mo.cardAtSlot(d.decoy).x : f.x;
          if (t < 0.25) return false;
          // which card did they go for?
          let pick = null;
          const near = (x, y, hw, hh) => { let best = null, bd = 1e9; for (const c of mo.cards) { if (Math.abs(x - c.x) < hw + 26 && Math.abs(y - (c.y - c.lift)) < hh + 36) { const dd = Math.abs(x - c.x); if (dd < bd) { bd = dd; best = c; } } } return best; };
          for (const h of m.hitboxes) { if (h.owner !== o || h.dead || h.t > h.life) continue; const c = near(h.x, h.y, h.hw, h.hh); if (c) { pick = c; break; } }
          if (!pick) for (const e of m.ents) { if (e.kind !== 'proj' || e.owner !== o || e.dead) continue; const c = near(e.x, e.y, e.r || 10, e.r || 10); if (c) { pick = c; e.die(m, 'hit'); break; } }
          const lady = mo.cards[mo.lady];
          if (pick === lady) {
            // found her
            mo.reveal(lady, 'Q');
            d.mode = 'found'; d.t0 = t;
            f.kv = null; f.x = lady.x; f.passThrough = false; f.facing = U.sign(o.x - f.x) || f.facing;
            say(lady.x, -190, 'FOUND HER!', '#ffffff', 30);
            o.comboShow = 0;
            const res = f.takeHit({ dmg: 14, kb: [220, -260], stun: 0.5, unblockable: true, clash: false, element: o.def.element, x: o.x, kbDir: U.sign(f.x - o.x) || -f.facing }, o, f.x, -70);
            mo.done = true;
            // (a landed hit has already knocked her out of the move)
            return false;
          }
          if (pick) {
            // wrong card: it goes off in their face, and she comes out of the right one
            mo.reveal(pick, 'X');
            if (o.hp > 0 && o.state !== 'ultVictim') o.takeHit({ dmg: 10, kb: [U.sign(o.x - pick.x) * 160 || 160, -220], stun: 0.55, unblockable: true, clash: false, element: 'suit', x: pick.x, kbDir: U.sign(o.x - pick.x) || 1 }, f, pick.x, -80);
            hearts(pick.x, -80, 8, 220);
            say(pick.x, -200, 'WRONG CARD!', '#ffe6c4', 30);
            Au().play('boing', 0.6);
            d.mode = 'out'; d.t0 = t;
          } else if (t > mo.shuffleEnd + 1.5) { d.mode = 'out'; d.t0 = t; say(lady.x, -200, 'TOO SLOW', '#ffe6c4', 24); }
          if (d.mode === 'out') {
            mo.reveal(lady, 'Q'); mo.done = true;
            f.kv = null; f.passThrough = false; f.x = lady.x; f.y = 0;
            f.facing = U.sign(o.x - f.x) || f.facing;
            f.pup.snap(K.rise);
            const dx = Math.abs(o.x - f.x);
            f.vx = f.facing * Math.min(1300, Math.max(0, dx - 40) / 0.2);
            f.hitbox({ ox: 46, oy: -80, hw: 54, hh: 66, life: 0.24, dmg: 20, kb: [300, -560], stun: 0.5, launch: true, heavy: true, bleed: 1, element: 'suit' });
            Au().play('slice', 1); Au().play('flip', 0.8);
            hearts(f.x, -70, 8, 200);
          }
          return false;
        }
        if (d.mode === 'out') {
          f.vx = U.damp(f.vx, 0, t - d.t0 > 0.2 ? 14 : 2, dt);
          f.pose(t - d.t0 < 0.28 ? K.rise : K.idle, 30);
          return t - d.t0 >= 0.45;
        }
        // found: she staggers out of the card
        f.pose(PO.hurt, 20);
        return t - d.t0 >= 0.4;
      },
      onHitTaken(f, h, src, m) { return f.d.mode === 'hide' ? null : undefined; },
      cancel(f) { f.kv = null; f.passThrough = false; if (f.d.mo) f.d.mo.done = true; },
    },
    {
      id: 'house', name: 'House of Cards', cd: 8,
      desc: 'Builds a house of cards up round the foe in a blink, three storeys high, and then flicks out the bottom card. The whole thing comes down on them, and a guard is no help at all.',
      icon: ICON.house,
      ai: { setup: true, range: [100, 700], w: 0.6, ground: true },
      ground: true,
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.pose(t < 0.3 ? K.build : K.flick, 24);
        if (f.at(0.1)) { const o = f.opp, W = m.arena.width; m.addEnt(new House(f, U.clamp(o.x, 80, W - 80))); Au().play('riffle', 0.6); }
        return t >= 0.42;
      },
    },
    {
      id: 'cut', name: 'Cut the Deck', cd: 7,
      desc: 'Cuts the deck, and she and the foe swap places, just like that. They arrive facing the wrong way, and she\'s already swinging.',
      icon: ICON.cut,
      ai: { range: [60, 700], w: 0.6, cond: (f, o) => Math.abs(o.y - f.y) < 200 },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        f.pose(t < 0.12 ? K.fan : K.cut1, 30);
        if (f.at(0.04)) { f.pup.fx.bigFan = 1; Au().play('riffle', 0.8); }
        if (f.at(0.14)) {
          f.pup.fx.bigFan = 0;
          if (o.hp > 0 && o.state !== 'ultVictim' && o.state !== 'ko') {
            const fx0 = f.x, fy0 = f.y, ox0 = o.x, oy0 = o.y;
            hearts(f.x, f.y - 60, 6, 160); hearts(o.x, o.y - 60, 6, 160);
            f.x = ox0; f.y = oy0; o.x = fx0; o.y = fy0;
            f.onGround = f.y >= 0; o.onGround = o.y >= 0;
            o.vx = 0; o.vy = Math.min(o.vy, 0);
            o.facing = -(U.sign(f.x - o.x) || 1);
            f.facing = U.sign(o.x - f.x) || f.facing;
            m.cam.shake(3);
            Au().play('teleport', 0.6);
            d.swapped = true;
          }
        }
        if (f.at(0.2) && d.swapped) {
          f.hitbox({ ox: 52, oy: -72, hw: 54, hh: 58, life: 0.1, dmg: 18, kb: [320, -220], stun: 0.45, element: 'suit' });
          Au().play('slice', 0.8);
        }
        return t >= 0.42;
      },
      cancel(f) { f.pup.fx.bigFan = 0; },
    },
  ];

  // ---------------- ultimate: FIFTY-TWO PICKUP ----------------
  class Pickup {
    constructor(c) {
      this.kind = 'fx'; this.layer = 'front'; this.c = c; this.dead = false; this.cards = []; this.t = 0;
    }
    spray(x, y, n) { for (let i = 0; i < n; i++) this.cards.push({ x, y, vx: U.rand(-420, 420), vy: U.rand(-1100, -600), rot: Math.random() * 6, vr: U.rand(-12, 12), flip: Math.random(), land: false }); }
    rain(x, n) { for (let i = 0; i < n; i++) this.cards.push({ x: x + U.rand(-90, 90), y: U.rand(-700, -500), vx: U.rand(-40, 40), vy: U.rand(200, 500), rot: Math.random() * 6, vr: U.rand(-8, 8), flip: Math.random(), land: false }); }
    update(dt, m) {
      this.t += dt;
      for (const q of this.cards) {
        if (q.land) continue;
        q.vy += 1400 * dt; q.vy = Math.min(q.vy, 700 + Math.sin(this.t * 6 + q.rot) * 120);
        q.vx = U.damp(q.vx, Math.sin(this.t * 4 + q.rot) * 60, 2, dt);
        q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
        if (q.y > -6) { q.y = -6; q.land = true; q.rot = Math.PI / 2 + U.rand(-0.3, 0.3); }
      }
      if (m.cine !== this.c) { this.fade = (this.fade || 0) + dt; if (this.fade > 0.6) this.dead = true; const o = this.c.o; if (o.kv && o.kv.q) o.kv = null; }
    }
    draw(ctx, m) {
      const d = this.c.d, a = this.fade ? Math.max(0, 1 - this.fade / 0.6) : 1;
      ctx.save(); ctx.globalAlpha = a;
      for (const q of this.cards) card(ctx, q.x, q.y, 22, q.rot, 'back', m.t, q.land ? undefined : (q.flip + this.t * 2) % 1);
      // the foe, flattened into a card
      if (d.flat) card(ctx, d.flat.x, d.flat.y, d.flat.w, d.flat.rot, this.c.o.def, m.t, d.flat.flip);
      ctx.restore();
    }
  }
  const ultimate = {
    name: 'Fifty-Two Pickup',
    kanji: '五十二',
    desc: 'Throws the whole deck in the air. Fifty-two cards come down on the foe, and when the last one lands there\'s only a card with their face on it. She picks it up, slips it up her sleeve... and flicks it out again, hard. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate((-0.3 + i * 0.15) * s, (Math.sin(i * 2) * 0.15) * s); ctx.rotate(-0.6 + i * 0.3); ctx.fillRect(-0.1 * s, -0.15 * s, 0.2 * s, 0.3 * s); ctx.restore(); } },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, cx: U.clamp((f.x + o.x) / 2, 320, W - 320), n: 0 };
      c.d.P = m.addEnt(new Pickup(c));
      Au().play('riffle', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, Pk = d.P, fx = f.pup.fx;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const ox = d.cx + dir * 110, W = m.arena.width;
      // ---- the deck goes up ----
      if (t < 0.5) {
        o.x = U.damp(o.x, ox, 8, dt); o.y = U.damp(o.y, 0, 10, dt); o.onGround = true; o.pup.set(PO.hurt, 8); o.facing = -dir;
        f.x = U.damp(f.x, d.cx - dir * 120, 8, dt); f.y = 0; f.facing = dir;
        f.pose(t < 0.25 ? K.fan : K.victory, 16);
        if (cross(0.25)) { Pk.spray(f.x + dir * 20, -120, 30); Au().play('riffle', 1); Au().play('whoosh', 0.7); fx.noFan = 1; }
        m.focus = { x: d.cx, y: -160, z: 1.0, k: 5 };
        return false;
      }
      // ---- and comes down on them ----
      if (t < 2.1) {
        const n = Math.floor((t - 0.5) / 0.12);
        if (n !== d.n) {
          d.n = n;
          Pk.rain(o.x, 2);
          m.ultHit(c, 3, { stop: 0.02, shake: 3, sfx: 'flip', power: 0.4 });
          SL.copyPose(o._tmp2, n % 2 ? PO.hurt : PO.hurt2); o._tmp2[0] += 0.3 * Math.min(1, (t - 0.5) / 1.4); o.pup.set(o._tmp2, 20);
        }
        f.pose(K.offer, 10);
        m.focus = { x: o.x, y: -110, z: 1.25, k: 5 };
        return false;
      }
      // ---- the last card lands, and that's all that's left of them ----
      if (cross(2.1)) {
        o.kv = { q: 1, hide: true };
        d.flat = { x: o.x, y: -8, w: 46, rot: Math.PI / 2, flip: undefined };
        Au().play('flip', 1); Au().play('thunk', 0.6); hearts(o.x, -30, 10, 200);
        m.cam.shake(4);
      }
      if (t < 3.3) {
        // she walks over and picks it up
        const tx = d.flat.x - dir * 50;
        if (t < 2.6) { f.x = U.damp(f.x, tx, 6, dt); SL.walkPose(f._tmp2 || (f._tmp2 = []), t * 9); f.pup.set(f._tmp2, 14); }
        else if (t < 2.85) { f.pose(K.pick, 18); }
        else {
          f.pose(K.offer, 14);
          const J = f.pup.J;
          d.flat.x = U.damp(d.flat.x, J.hF.x + dir * 8, 14, dt); d.flat.y = U.damp(d.flat.y, J.hF.y - 26, 14, dt); d.flat.rot = U.damp(d.flat.rot, 0.1 * dir, 10, dt); d.flat.w = U.damp(d.flat.w, 34, 8, dt);
          if (cross(2.9)) say(f.x, -230, 'Is this your card?', '#ffffff', 26);
        }
        m.focus = { x: f.x + dir * 40, y: -110, z: 1.4, k: 5 };
        return false;
      }
      // ---- up the sleeve ----
      if (t < 3.8) {
        f.pose(K.tap, 14);
        const J = f.pup.J, k = U.clamp((t - 3.3) / 0.3, 0, 1);
        if (d.flat) { d.flat.x = U.lerp(d.flat.x, J.eF.x, k * 0.5); d.flat.y = U.lerp(d.flat.y, J.eF.y, k * 0.5); d.flat.w = 34 * (1 - k); d.flat.rot += dt * 4; }
        if (cross(3.55)) { d.flat = null; Au().play('pop', 0.6); }
        m.focus = { x: f.x + dir * 30, y: -110, z: 1.5, k: 6 };
        return false;
      }
      // ---- and out again, hard ----
      if (cross(3.8)) {
        f.pup.snap(K.flick);
        const J = f.pup.J;
        d.flat = { x: J.hF.x, y: J.hF.y - 10, w: 30, rot: 0, flip: 0, vx: dir * 1600 };
        Au().play('whoosh', 1); Au().play('card', 1);
      }
      f.pose(t < 4.3 ? K.flick : K.curtsy, 12);
      if (d.flat && d.flat.vx) {
        d.flat.x += d.flat.vx * dt; d.flat.rot += dt * 20; d.flat.flip = (t * 4) % 1;
        const tx = U.clamp(f.x + dir * 300, 80, W - 80);
        if ((dir > 0 && d.flat.x >= tx) || (dir < 0 && d.flat.x <= tx)) {
          // it unfolds back into them, still going
          o.x = d.flat.x; o.y = Math.min(0, d.flat.y + 58); o.kv = null; d.flat = null;
          o.pup.snap(PO.hurt2);
          m.flash('255,230,230', 0.6);
          Au().play('boom', 0.7); Au().play('slice', 1);
          m.ultFinish(c, 32, dir * 860, -620);
          hearts(o.x, o.y - 60, 24, 420);
          d.done = t;
        }
      }
      m.focus = { x: d.cx + dir * 80, y: -120, z: 1.0, k: 4 };
      return d.done !== undefined && t - d.done > 0.7;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 120, trail: 'handF', trailT: [0.04, 0.12],
      keys: [[0, K.palm0], [0.07, K.palm1, U.ease.out], [0.16, K.palm1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 60, oy: -72, hw: 44, hh: 34, dmg: 17, kb: [150, -30], stun: 0.32 }],
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 130, trail: 'handF', trailT: [0.05, 0.14],
      keys: [[0, K.spin0], [0.08, K.spin1, U.ease.out], [0.19, K.spin1], [0.3, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 62, oy: -76, hw: 46, hh: 36, dmg: 19, kb: [210, -50], stun: 0.34, bleed: 1 }],
      fx(f) { if (f.at(0.08)) Au().play('slice', 0.4); },
    },
    {
      dur: 0.5, cancel: 0.32, lunge: 160, trail: 'footF', trailT: [0.1, 0.26],
      keys: [[0, K.kick0], [0.12, K.kick0], [0.2, K.kick1, U.ease.out], [0.38, K.kick1], [0.5, K.idle]],
      hits: [{ t: 0.2, life: 0.09, ox: 74, oy: -90, hw: 54, hh: 46, dmg: 30, kb: [420, -500], launch: true, heavy: true }],
      fx(f) { if (f.at(0.2)) { Au().play('whoosh', 0.6); const J = f.pup.J; hearts(J.fF.x, J.fF.y, 4, 120); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.5, trail: 'footF', trailT: [0.06, 0.24],
    keys: [[0, K.airA], [0.1, K.airA], [0.16, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.15, life: 0.1, ox: 44, oy: -40, hw: 54, hh: 44, dmg: 25, kb: [320, -180], stun: 0.4 }],
    fx(f) { if (f.at(0.15)) Au().play('whoosh', 0.5); },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = Math.abs(c.dy || 0);
    const swinging = o.state === 'attack' || o.state === 'ability';
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // something's coming: turn side-on and let it go past
    if (swinging && dist < 300 && ai.ok(EDGE) && r < 0.55) { ai.press('ab', EDGE); return true; }
    // they're pressing in: make them guess
    if (dist < 320 && f.onGround && ai.ok(LADY) && r < 0.3) { ai.press('ab', LADY); return true; }
    // a guard: bring the house down on it
    if (guarding && f.onGround && ai.ok(HOUSE) && r < 0.6) { ai.press('ab', HOUSE); return true; }
    if (dist > 160 && dist < 700 && f.onGround && o.onGround && ai.ok(HOUSE) && r < 0.25) { ai.press('ab', HOUSE); return true; }
    // cornered: cut the deck
    const W = f.m.arena.width, cornered = f.x < 160 || f.x > W - 160;
    if (cornered && dist < 400 && dy < 150 && ai.ok(CUT) && r < 0.6) { ai.press('ab', CUT); return true; }
    if (dist > 140 && dist < 640 && dy < 140 && ai.ok(DEAL) && r < 0.45) { ai.press('ab', DEAL); return true; }
    if (dist > 120 && dist < 320 && ai.ok(EDGE) && r < 0.2) { ai.press('ab', EDGE); return true; }
    if (dist > 250 && dist < 600 && ai.ok(CUT) && r < 0.12) { ai.press('ab', CUT); return true; }
    return false;
  }

  const introKeys = [[0, K.fan], [0.6, K.fan], [0.9, K.flick, U.ease.out], [1.3, K.curtsy], [1.8, K.idle]];

  const QUEENIE = {
    id: 'queenie',
    name: 'QUEENIE',
    title: 'Find the Lady',
    kanji: '札',
    element: 'suit',
    elementRGB: RED_RGB,
    ghostColor: 'rgb(226,58,82)',
    trailRGB: '255,214,200',
    bio: 'The Queen of Hearts from the Find the Lady table in the smoky back room where Dimmi grew up. For thirty years nobody ever found her, because she was never on the table: she was up the dealer\'s sleeve. When Dimmi bought the room and changed the rules, she walked out.',
    unlock: {
      hint: 'Pledge to Dimmi before the bracket and watch him win it all. In the back room where he grew up, nobody ever found the Lady.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'dimmi' && ev.winner === 'dimmi',
    },
    style: { color: RED, colorBack: RED_B, glowRGB: RED_RGB, width: 4.6 },
    colors: { main: '#c8283c', light: '#ffe0e4', dark: '#5e1019' },
    stats: { hp: 1180, speed: 560, jump: 1120 },
    dash: { speed: 1500, dur: 0.17, cd: 0.5, air: 1 },
    ai: { range: [60, 240], abilityRate: 1.25, retreat: 0.25, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back, hair: fringe, mid: fanHand, front: frontHand },
    ambient(f, dt) {
      f.dmgMult = KIT;
      if (f.kv && f.kv.q && f.state !== 'ability') f.kv = null;
      if (f.state !== 'ability' && f.state !== 'ult') { f.pup.fx.bigFan = 0; f.pup.fx.noFan = 0; }
    },
    dashFx(f) { hearts(f.x, f.y - 60, 2, 80); Au().play('flip', 0.25); },
    jumpFx(f) { hearts(f.x, f.y - 4, 2, 60); },
    intro(f, tmp, t) {
      // she riffles the deck, flicks a card at the camera, and curtsies
      SL.samplePose(introKeys, t, tmp);
      const fx = f.pup.fx;
      fx.bigFan = t < 0.9 ? 1 : 0;
      if (f.at(0.2)) Au().play('riffle', 0.7);
      if (f.at(0.9)) { Au().play('card', 0.8); hearts(f.x + f.facing * 60, f.y - 110, 5, 160); }
      if (f.at(1.3) && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 200, 'Keep your eye on the Lady.', '#ffe0e4', 24);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.6 ? K.fan : K.curtsy);
      f.pup.fx.bigFan = t < 0.6 ? 1 : 0;
      if (f.at(0.6)) { hearts(f.x, f.y - 110, 10, 200); Au().play('riffle', 0.7); }
    },
  };

  SL.Roster.push(QUEENIE);
  SL.QueenieKit = { K, card, heartPath, spadePath, hearts, RED, RED_B, CREAM, CREAM_D, GOLD, HAIR, BLUE, RED_RGB, GOLD_RGB };
})();
