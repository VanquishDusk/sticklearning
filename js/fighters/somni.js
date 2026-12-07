/* =====================================================================
   SOMNI — The Sleepwalker (dream)
   Fast asleep. Has been for the whole tournament. Somewhere in a very
   nice dream he is fighting for the Heart of Legends, and in the real
   world, unfortunately for everybody else, so is his body.

   Counts sheep (they charge), swings his pillow, falls out of the sky
   like in a falling dream, yawns at people until they nod off.
   BAD DREAM: hurt badly enough (under 40%), the dream turns: he goes
   dark, his eyes open red, and everything he does hits harder.
   ===================================================================== */
(function () {
  'use strict';
  /** how hard his whole kit hits, against the cast's own build-ups (tide, chips, strings...) */
  const KIT = 1.42;
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const DREAM = '196,170,240', DREAM_HEX = '#c4aaf0', STAR = '255,236,160', STAR_HEX = '#ffeca0';
  const LILAC = '#9a78b8', LILAC_B = '#7a5c96';
  const NIGHT = '#3d2a52', NIGHT_B = '#2a1c3a', RED = '255,51,68', RED_HEX = '#ff3344';
  const DAY_STYLE = { color: LILAC, colorBack: LILAC_B, glowRGB: DREAM, width: 6 };
  const NIGHT_STYLE = { color: NIGHT, colorBack: NIGHT_B, glowRGB: RED, width: 6 };
  const bad = (f) => !!f.night;

  // ---------------- dream effects ----------------
  function sparkles(x, y, n, spread, rgb) {
    for (let i = 0; i < n; i++) FX.add({ type: 'star', x: x + U.rand(-spread, spread), y: y + U.rand(-spread, spread), vx: U.rand(-40, 40), vy: -U.rand(20, 90), size: U.rand(6, 11), life: U.rand(0.4, 0.8), color: rgb || STAR, rot: Math.random() * 6, add: false });
  }
  function feathers(x, y, n) {
    for (let i = 0; i < n; i++) FX.add({ type: 'feather', x: x + U.rand(-20, 20), y: y + U.rand(-20, 20), vx: U.rand(-200, 200), vy: -U.rand(60, 260), ay: 60, drag: 1.2, life: U.rand(1.0, 1.8), size: U.rand(6, 9), rot: Math.random() * 6, vr: U.rand(-3, 3), color: '236,230,250', add: false });
  }
  /** a puff of dream cloud */
  function poof(x, y, n, rgb) {
    for (let i = 0; i < n; i++) FX.add({ type: 'smoke', x: x + U.rand(-20, 20), y: y + U.rand(-20, 20), vx: U.rand(-90, 90), vy: U.rand(-90, 30), drag: 2, life: U.rand(0.5, 0.9), size: U.rand(8, 12), size1: U.rand(18, 26), color: rgb || '236,228,250', add: false, alpha: 0.85 });
  }

  /** a sheep: a cloud of wool on four little legs. night: black wool, red eye */
  function drawSheep(ctx, x, y, s, dir, t, night, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.translate(x, y); ctx.scale(dir, 1); ctx.globalAlpha = a;
    ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    const leg = Math.sin(t * 16) * 4 * s;
    for (const lx of [-10, -4, 6, 12]) { ctx.beginPath(); ctx.moveTo(lx * s, 6 * s); ctx.lineTo(lx * s + (lx > 0 ? leg : -leg), 17 * s); ctx.stroke(); }
    const wool = night ? '#2b2433' : '#ffffff', puffs = [[-10, 0, 8], [-2, -6, 9], [7, -4, 8], [12, 3, 7], [-4, 5, 8], [4, 5, 8]];
    ctx.fillStyle = wool; ctx.lineWidth = 2.4 * s;
    for (const p of puffs) { ctx.beginPath(); ctx.arc(p[0] * s, p[1] * s, p[2] * s, 0, TAU); ctx.fill(); ctx.stroke(); }
    for (const p of puffs) { ctx.beginPath(); ctx.arc(p[0] * s, p[1] * s, p[2] * s - 1.4 * s, 0, TAU); ctx.fill(); }
    ctx.fillStyle = night ? '#120d18' : INK;
    ctx.beginPath(); ctx.ellipse(20 * s, -2 * s, 6.5 * s, 5 * s, 0.3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(15 * s, -7 * s, 3 * s, 1.6 * s, -0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = night ? RED_HEX : '#ffffff';
    ctx.beginPath(); ctx.arc(22 * s, -3.5 * s, 1.6 * s, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** a thought bubble: a cloud with two little puffs trailing down to (tx, ty) */
  function drawThought(ctx, x, y, r, tx, ty, a, night) {
    if (a <= 0.01) return;
    ctx.globalAlpha = a;
    const fill = night ? '#2a2034' : '#ffffff';
    const blob = (cx, cy, rr) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const ang = (i / 8) * TAU; ctx.arc(cx + Math.cos(ang) * rr * 0.7, cy + Math.sin(ang) * rr * 0.45, rr * 0.42, 0, TAU); } };
    for (const [k, rr] of [[0.75, 0.12], [0.88, 0.07]]) { ctx.beginPath(); ctx.arc(U.lerp(x, tx, k), U.lerp(y + r * 0.4, ty, k), r * rr, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 6; blob(x, y, r); ctx.stroke();
    ctx.fillStyle = fill; blob(x, y, r); ctx.fill();
    ctx.globalAlpha = 1;
  }
  function drawAnvil(ctx, x, y, s) {
    ctx.fillStyle = '#4a4650'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - 30 * s, y - 24 * s); ctx.lineTo(x + 22 * s, y - 24 * s); ctx.quadraticCurveTo(x + 36 * s, y - 22 * s, x + 40 * s, y - 14 * s); ctx.lineTo(x + 14 * s, y - 10 * s);
    ctx.lineTo(x + 12 * s, y); ctx.lineTo(x + 22 * s, y + 10 * s); ctx.lineTo(x - 22 * s, y + 10 * s); ctx.lineTo(x - 12 * s, y); ctx.lineTo(x - 14 * s, y - 10 * s); ctx.lineTo(x - 30 * s, y - 14 * s); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 24 * s, y - 20 * s); ctx.lineTo(x + 18 * s, y - 20 * s); ctx.stroke();
  }
  function drawTeddy(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 6) * 0.3);
    ctx.fillStyle = '#c08a55'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    const c = (cx, cy, r) => { ctx.beginPath(); ctx.arc(cx * s, cy * s, r * s, 0, TAU); ctx.fill(); ctx.stroke(); };
    c(-12, -30, 6); c(12, -30, 6); c(-14, 12, 7); c(14, 12, 7); c(-18, -4, 6); c(18, -4, 6);
    c(0, 2, 16); c(0, -22, 13);
    ctx.fillStyle = '#f1d2a8'; c(0, 4, 8); c(0, -18, 5);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-5 * s, -25 * s, 1.8 * s, 0, TAU); ctx.arc(5 * s, -25 * s, 1.8 * s, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function drawClock(ctx, x, y, s, t) {
    const sh = Math.sin(t * 60) * 2;
    ctx.save(); ctx.translate(x + sh, y);
    ctx.fillStyle = '#e04646'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    for (const bx of [-12, 12]) { ctx.beginPath(); ctx.arc(bx * s, -18 * s, 7 * s, Math.PI, 0); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, 18 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fffdf2'; ctx.beginPath(); ctx.arc(0, 0, 13 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.lineCap = 'round'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -9 * s); ctx.moveTo(0, 0); ctx.lineTo(6 * s, 3 * s); ctx.stroke();
    ctx.restore();
  }

  // ---------------- his look ----------------
  /** a floppy nightcap with a pompom drooping behind */
  function nightcap(ctx, pup, J, alpha, night) {
    const s = J.s, h = J.head, ux = J.up.x, uy = J.up.y, fx = J.fw.x, fy = J.fw.y, t = pup.t;
    const A = (a, b) => ({ x: h.x + fx * a * s + ux * b * s, y: h.y + fy * a * s + uy * b * s });
    const b0 = A(8, 5), b1 = A(-9, 4), top = A(-2, 19), mid = A(-16, 16), tip = A(-24 + Math.sin(t * 2) * 2, 2);
    ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(b0.x, b0.y); ctx.quadraticCurveTo(A(6, 16).x, A(6, 16).y, top.x, top.y); ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
    ctx.quadraticCurveTo(A(-16, 6).x, A(-16, 6).y, b1.x, b1.y); ctx.closePath();
    ctx.fillStyle = night ? '#4a3460' : '#efe4fa'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * s; ctx.stroke();
    // a stripe
    const q0 = A(3, 12), q1 = A(-12, 11);
    ctx.strokeStyle = night ? RED_HEX : LILAC; ctx.lineWidth = 2.4 * s; ctx.beginPath(); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q1.x, q1.y); ctx.stroke();
    // the cuff
    ctx.strokeStyle = INK; ctx.lineWidth = 6 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.6 * s; ctx.stroke();
    // pompom
    ctx.fillStyle = '#ffffff'; ctx.lineWidth = 2 * s; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.arc(tip.x, tip.y + 3 * s, 4.5 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  /** eyes shut (a little curve), or open and red in a bad dream */
  function eyes(ctx, J, alpha, night, open) {
    const s = J.s, x = J.head.x + J.fw.x * 5 * s - J.up.x * 0.5 * s, y = J.head.y + J.fw.y * 5 * s - J.up.y * 0.5 * s;
    ctx.globalAlpha = alpha;
    if (night || open) {
      ctx.fillStyle = 'rgba(' + RED + ',0.35)'; ctx.beginPath(); ctx.arc(x, y, 6 * s, 0, TAU); ctx.fill();
      ctx.fillStyle = RED_HEX; ctx.beginPath(); ctx.arc(x, y, 2.6 * s, 0, TAU); ctx.fill();
    } else {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y - 1.5 * s, 2.8 * s, 0.3, Math.PI - 0.3); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  /** his pillow, in the front hand */
  function pillow(ctx, J, k, alpha, night) {
    if (k <= 0.01) return;
    const h = J.hF, e = J.eF, s = J.s * (0.55 + 0.65 * k), ang = Math.atan2(h.y - e.y, h.x - e.x);
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(h.x, h.y); ctx.rotate(ang);
    ctx.translate(16 * s, 0);
    ctx.beginPath();
    ctx.moveTo(-18 * s, -11 * s); ctx.quadraticCurveTo(0, -7 * s, 18 * s, -11 * s); ctx.quadraticCurveTo(14 * s, 0, 18 * s, 11 * s);
    ctx.quadraticCurveTo(0, 7 * s, -18 * s, 11 * s); ctx.quadraticCurveTo(-14 * s, 0, -18 * s, -11 * s); ctx.closePath();
    ctx.fillStyle = night ? '#3a2d48' : '#fbf8ff'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = night ? RED_HEX : LILAC; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-12 * s, 0); ctx.lineTo(12 * s, 0); ctx.stroke();
    ctx.restore();
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    // sleepwalking: arms out in front, head lolling
    idle: P(-0.08, 0.45, 1.45, 0.2, 1.3, 0.25, 0.3, -0.35, -0.3, -0.25),
    portrait: P(0.0, 0.5, 0.5, 1.6, 0.4, 1.7, 0.12, -0.05, -0.12, -0.05),
    cutin: P(-0.15, -0.3, 2.7, 0.5, -2.2, 0.6, 0.4, -0.3, -0.35, -0.2),
    swayA: P(-0.3, 0.6, 1.6, 0.3, 1.4, 0.4, 0.2, -0.3, -0.4, -0.3),
    flopA: P(0.1, 0.4, 2.6, 0.5, 0.4, 1.4, 0.3, -0.35, -0.3, -0.25),
    flop: P(0.5, 0.6, 1.3, 0.1, -0.3, 1.0, 0.7, -0.6, -0.4, -0.3),
    elbowA: P(-0.2, 0.5, 0.2, 2.4, 1.0, 1.2, 0.3, -0.35, -0.3, -0.25),
    elbow: P(0.4, 0.5, 1.2, 2.3, 0.6, 1.2, 0.7, -0.7, -0.5, -0.3),
    kickA: P(-0.4, 0.5, 1.6, 0.6, 1.3, 0.6, 1.3, -1.9, -0.3, -0.2),
    kick: P(-0.55, 0.6, 1.9, 0.5, 1.5, 0.5, 1.7, -0.1, -0.4, -0.2),
    slumpA: P(0.2, 0.6, 2.8, 0.3, 2.6, 0.3, 0.4, -0.5, -0.4, -0.3),
    slump: P(0.9, 0.7, 1.1, 0.2, 0.9, 0.2, 1.0, -1.1, -0.5, -0.6),
    pillowA: P(-0.35, 0.4, 2.9, 0.3, 2.6, 0.4, 0.3, -0.4, -0.4, -0.3),
    pillowB: P(0.5, 0.5, 1.1, 0.1, 0.9, 0.2, 0.8, -0.7, -0.5, -0.3),
    pillowC: P(-0.1, 0.4, -0.6, 0.6, -0.4, 0.6, 0.4, -0.5, -0.4, -0.3),
    yawn: P(-0.35, -0.6, 2.9, 0.6, 2.7, 0.7, 0.35, -0.4, -0.35, -0.25),
    stretch: P(-0.1, -0.4, 3.0, 0.1, 2.9, 0.1, 0.2, -0.2, -0.2, -0.2),
    sitUp: P(0.2, -0.2, 1.5, 0.3, 1.3, 0.3, 1.5, -0.1, 1.5, -0.1),
    flat: P(0.0, 0.3, 0.6, 0.6, 0.5, 0.6, 0.15, -0.1, -0.1, -0.1, -Math.PI / 2),
    curl: P(0.6, 0.6, 0.9, 1.8, 0.7, 1.9, 1.7, -2.1, 1.3, -2.0),
    airA: P(-0.2, 0.4, 2.6, 0.4, 2.2, 0.5, 1.0, -1.4, -0.4, -1.0),
    airB: P(0.6, 0.6, 1.1, 0.2, 0.8, 0.3, 1.3, -0.2, -0.6, -1.0),
    victory: P(-0.1, -0.5, 2.9, 0.5, 0.3, 1.2, 0.2, -0.2, -0.2, -0.2),
  };

  // ---------------- entities ----------------
  /** a few z's drifting up off him */
  class Zz {
    constructor(x, y, rgb, big) { this.kind = 'fx'; this.layer = 'front'; this.x = x; this.y = y; this.rgb = rgb || '255,255,255'; this.big = big || 1; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 1.6) this.dead = true; }
    draw(ctx) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < 3; i++) {
        const k = this.t - i * 0.25; if (k <= 0) continue;
        const a = Math.min(1, k * 4) * Math.max(0, 1 - k / 1.1); if (a <= 0) continue;
        const x = this.x + k * 30 + Math.sin(k * 5 + i) * 6, y = this.y - k * 60, sz = (13 + i * 4) * this.big;
        ctx.globalAlpha = a; ctx.font = 'italic 900 ' + sz + 'px ' + ((SL.UI && SL.UI.FONT) || 'sans-serif');
        ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText('z', x, y);
        ctx.fillStyle = 'rgb(' + this.rgb + ')'; ctx.fillText('z', x, y);
      }
      ctx.globalAlpha = 1;
    }
  }
  /** Pipe Dream: a thought bubble over the foe that drops something out of it */
  class Dream {
    constructor(f, night) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.t = 0; this.dead = false; this.night = night;
      this.what = night ? 'anvil' : ['anvil', 'teddy', 'clock'][(Math.random() * 3) | 0];
      this.x = f.opp.x; this.y = -330; this.dropY = -330; this.vy = 0; this.landed = false; this.anchor = { x: this.x, y: -330 };
    }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp;
      if (this.t < 0.75) { this.x = U.damp(this.x, o.x, 5, dt); return; }
      if (!this.landed) {
        // it keeps drifting after them a little on the way down, and hits anyone it falls on
        this.x = U.damp(this.x, o.x, 2.2, dt);
        this.vy += 2600 * dt; this.dropY += this.vy * dt;
        if (!this.hb && m.phase === 'fight') {
          const W = this.what, base = { attach: this.anchor, flip: false, ox: 0, oy: 0, life: 0.6, element: 'dream', kbDir: U.sign(o.x - f.x) || 1 };
          this.anchor.x = this.x; this.anchor.y = this.dropY - 20;
          if (W === 'anvil') this.hb = f.hitbox(Object.assign(base, { hw: 48, hh: 40, dmg: this.night ? 36 : 32, kb: [60, 300], heavy: true, stun: 0.65 }));
          if (W === 'teddy') this.hb = f.hitbox(Object.assign(base, { hw: 52, hh: 44, dmg: 22, kb: [120, -1000], launch: true }));
          if (W === 'clock') this.hb = f.hitbox(Object.assign(base, { hw: 50, hh: 40, dmg: 18, kb: [300, -300], daze: 0.9 }));
        }
        this.anchor.x = this.x; this.anchor.y = this.dropY - 20;
        if (this.dropY >= -4) {
          this.landed = true; this.dropY = -4; this.lt = this.t;
          if (this.hb) this.hb.dead = true;
          // the alarm goes off where it lands: a ring that dazes anyone close
          if (m.phase === 'fight' && this.what === 'clock') f.hitbox({ attach: null, flip: false, x: this.x, y: -40, hw: 130, hh: 80, life: 0.08, dmg: 8, kb: [300, -300], daze: 0.9, element: 'dream', kbDir: U.sign(o.x - f.x) || 1, hit: this.hb ? this.hb.hit : undefined });
          if (this.what === 'anvil') { FX.dust(this.x, 0, 12); m.cam.shake(10); Au().play('clang', 1); Au().play('heavy', 0.7); }
          else if (this.what === 'teddy') { poof(this.x, -30, 6); Au().play('boing', 0.8); }
          else { FX.ring(this.x, -40, { r0: 10, r1: 140, life: 0.35, color: '224,70,70', w: 5, add: false }); Au().play('bell', 1.2); }
        }
      } else if (this.t - this.lt > 0.6) { poof(this.x, -30, 6); this.dead = true; }
    }
    draw(ctx) {
      const a = this.t < 0.2 ? this.t / 0.2 : this.t < 0.85 ? 1 : Math.max(0, 1 - (this.t - 0.85) / 0.25);
      const o = this.f.opp;
      drawThought(ctx, this.x, this.y, 64, o.x, o.y - 120, a, this.night);
      const y = this.t < 0.75 ? this.y : this.dropY, sc = this.t < 0.75 ? 0.7 : 1;
      if (this.landed && this.t - this.lt > 0.45) return;
      if (this.what === 'anvil') drawAnvil(ctx, this.x, y - 10, sc);
      else if (this.what === 'teddy') drawTeddy(ctx, this.x, y - 16, sc, this.t);
      else drawClock(ctx, this.x, y - 18, sc, this.t);
    }
  }
  /** the ultimate's monster: a huge dark copy of him rising behind the foe */
  class Monster {
    constructor(c, d) {
      this.kind = 'fx'; this.layer = 'back'; this.c = c; this.d = d; this.t = 0; this.dead = false;
      this.p = new SL.Puppet(c.f.def, 3.4); this.tmp = new Array(SL.NP).fill(0); this.p.snap(K.slumpA);
    }
    update(dt, m) {
      this.t += dt;
      const d = this.d;
      if (m.cine !== this.c) { d.mon = U.damp(d.mon, 0, 5, dt); if (d.mon < 0.02) this.dead = true; }
      this.p.set(d.grab ? K.slump : K.slumpA, 6);
      this.p.place(d.mx, 120 + (1 - d.mon) * 300, d.mf, true);
      this.p.update(dt);
    }
    draw(ctx) {
      const d = this.d;
      if (d.mon < 0.02) return;
      this.p.draw(ctx, { sil: '#150d20', alpha: d.mon * 0.92 });
      const J = this.p.J;
      eyes(ctx, J, d.mon, true, true);
    }
  }

  // ---------------- element ----------------
  SL.Elements.dream = {
    rgb: DREAM, card: 'mote', sfx: 'hit',
    hit(x, y, p) { sparkles(x, y, Math.round(2 + 3 * p), 20); poof(x, y, 2 + Math.round(p * 2)); },
    jump(x, y) { poof(x, y, 4); },
    mote(x, y, vx, vy) { FX.add({ type: 'star', x, y, vx, vy, size: 8, life: 0.5, color: STAR, rot: Math.random() * 6, add: false }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.dream = function (x, y, vx, vy) {
      if (Math.random() < 0.4) FX.add({ type: 'star', x, y, vx: vx * 0.2 + U.rand(-30, 30), vy: vy * 0.2 - U.rand(20, 60), size: U.rand(5, 8), life: U.rand(0.3, 0.5), color: STAR, rot: Math.random() * 6, add: false });
    };
  }

  // ---------------- icons ----------------
  const ICONS = {
    sheep(ctx, s) { for (const [x, y, r] of [[-0.18, 0.02, 0.17], [0.0, -0.1, 0.19], [0.17, 0.02, 0.16], [0.0, 0.12, 0.16]]) { ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, TAU); ctx.fill(); } ctx.fillRect(-0.16 * s, 0.2 * s, 0.07 * s, 0.22 * s); ctx.fillRect(0.1 * s, 0.2 * s, 0.07 * s, 0.22 * s); ctx.beginPath(); ctx.arc(0.36 * s, -0.08 * s, 0.1 * s, 0, TAU); ctx.fill(); },
    pillow(ctx, s) { ctx.beginPath(); ctx.moveTo(-0.42 * s, -0.24 * s); ctx.quadraticCurveTo(0, -0.14 * s, 0.42 * s, -0.24 * s); ctx.quadraticCurveTo(0.32 * s, 0, 0.42 * s, 0.24 * s); ctx.quadraticCurveTo(0, 0.14 * s, -0.42 * s, 0.24 * s); ctx.quadraticCurveTo(-0.32 * s, 0, -0.42 * s, -0.24 * s); ctx.closePath(); ctx.fill(); },
    falling(ctx, s) {
      ctx.lineWidth = 0.08 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -0.26 * s, 0.11 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -0.14 * s); ctx.lineTo(0, 0.12 * s); ctx.moveTo(-0.3 * s, -0.3 * s); ctx.lineTo(0, -0.06 * s); ctx.lineTo(0.3 * s, -0.3 * s); ctx.moveTo(-0.2 * s, 0.4 * s); ctx.lineTo(0, 0.12 * s); ctx.lineTo(0.2 * s, 0.4 * s); ctx.stroke();
    },
    yawn(ctx, s) { ctx.beginPath(); ctx.ellipse(0, 0.08 * s, 0.22 * s, 0.3 * s, 0, 0, TAU); ctx.fill(); ctx.font = 'italic 900 ' + (0.36 * s) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('z', 0.32 * s, -0.22 * s); },
    dream(ctx, s) { for (const [x, y, r] of [[-0.16, -0.08, 0.2], [0.12, -0.12, 0.22], [0.0, 0.06, 0.2], [-0.32, 0.36, 0.06], [-0.22, 0.24, 0.09]]) { ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, TAU); ctx.fill(); } },
    nightmare(ctx, s) { ctx.beginPath(); ctx.arc(0, 0, 0.42 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(-0.14 * s, -0.04 * s, 0.08 * s, 0, TAU); ctx.arc(0.14 * s, -0.04 * s, 0.08 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'sheep', name: 'Counting Sheep', cd: 4,
      desc: 'One, two, three: sheep come bounding out of his dream, one after another, and charge across the floor at the foe. In a BAD DREAM they come out black, and faster.',
      icon: ICONS.sheep,
      ai: { range: [140, 760], w: 1.0, cond: (f, o) => o.state !== 'down' && o.state !== 'getup' },
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        f.keys([[0, K.swayA], [0.15, K.flopA], [0.3, K.flop, U.ease.out], [0.62, K.idle]], t, 24);
        for (const [k, i] of [[0.18, 0], [0.32, 1], [0.46, 2]]) {
          if (!f.at(k)) continue;
          const night = bad(f), dir = f.facing, x0 = f.x + dir * 40, ph = Math.random() * 3;
          f.proj({
            x: x0, y: -26, vx: dir * (night ? 600 : 470), vy: 0, r: 22, life: 2.4, dmg: night ? 14 : 12, kb: [180, -240], stun: 0.36, groundDie: false, clashable: true,
            onUpdate(p) { p.y = -26 - Math.abs(Math.sin(p.t * 7 + ph)) * 60; },
            onDie(p, mm, why) { poof(p.x, p.y, 4, night ? '60,48,72' : undefined); },
            render(ctx, p) { drawSheep(ctx, p.x, p.y, 1.15, U.sign(p.vx) || 1, p.t, night, 1); },
          });
          poof(x0, -30, 3);
          Au().play('boing', 0.9 + i * 0.15);
          if (!SL.Settings.get('hideCallouts')) FX.text(f.x + dir * 20, f.y - 170 - i * 8, ['one...', 'two...', 'three...'][i], night ? RED_HEX : DREAM_HEX, 20);
        }
        return t >= 0.62;
      },
    },
    {
      id: 'pillow', name: 'Pillow Fight', cd: 5,
      desc: 'Swings his pillow round in a huge arc: a faceful of feathers that smothers any guard and leaves the foe seeing stars, then a backhand on the way back.',
      icon: ICONS.pillow,
      ai: { gb: true, range: [0, 170], w: 1.1, cond: (f, o, d, dy) => Math.abs(dy) < 140 },
      start(f) { f.vx = 0; f.face(); f.d.pk = 0; Au().play('whoosh', 0.6); },
      update(f, t, dt, m) {
        const d = f.d;
        d.pk = Math.min(1, t * 6);
        f.keys([[0, K.pillowA], [0.08, K.pillowA], [0.17, K.pillowB, U.ease.out], [0.3, K.pillowB], [0.38, K.pillowC, U.ease.out], [0.6, K.idle]], t, 40);
        f.pup.trailOn = (t > 0.08 && t < 0.21) || (t > 0.32 && t < 0.42) ? 'handF' : null;
        if (t < 0.16) f.vx = f.facing * 260; else f.vx = 0;
        if (f.at(0.16)) {
          f.hitbox({ ox: 78, oy: -80, hw: 80, hh: 70, life: 0.08, dmg: 24, kb: [200, -140], daze: 0.8, guardBreak: true, element: 'dream' });
          const J = f.pup.J; feathers(J.hF.x, J.hF.y, 14); Au().play('thunk', 0.6); m.cam.shake(4);
        }
        if (f.at(0.38)) { f.hitbox({ ox: 54, oy: -86, hw: 74, hh: 60, life: 0.08, dmg: 17, kb: [380, -300], element: 'dream' }); const J = f.pup.J; feathers(J.hF.x, J.hF.y, 8); }
        return t >= 0.6;
      },
      cancel(f) { f.d.pk = 0; f.pup.trailOn = null; },
    },
    {
      id: 'falling', name: 'Falling Dream', cd: 7,
      desc: 'Topples over backwards and falls straight through the floor, the way you do in a falling dream, and lands out of the sky flat on top of the foe.',
      icon: ICONS.falling,
      ai: { range: [120, 900], w: 0.8, cond: (f, o) => o.onGround && o.state !== 'down' && o.state !== 'getup' },
      ground: true,
      start(f) { f.vx = 0; f.face(); f.d.tx = f.opp.x; Au().play('whoosh', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        // tip over and sink through the floor
        if (t < 0.3) {
          f.pose(K.flat, 14);
          if (t > 0.1) { f.inv = Math.max(f.inv, 0.1); f.pup.alpha = Math.max(0, 1 - (t - 0.1) / 0.2); if (!d.sank) { d.sank = true; poof(f.x, -10, 8); Au().play('creak', 0.5); } }
          d.tx = o.x;
          return false;
        }
        // gone: a shadow grows on the floor under the foe
        if (t < 0.68) {
          f.inv = Math.max(f.inv, 0.1); f.passThrough = true;
          d.tx = U.damp(d.tx, o.x, 9, dt);
          f.x = d.tx; f.y = -440; f.vy = 0; f.onGround = false; f.grav = 0;
          f.pup.alpha = 0;
          return false;
        }
        // and drops
        if (!d.drop) { d.drop = true; f.pup.alpha = 1; f.passThrough = false; f.vy = 1500; f.grav = 1; f.pup.snap(K.flat); poof(f.x, f.y - 40, 10); sparkles(f.x, f.y - 40, 5, 40); Au().play('whoosh', 1); }
        if (!f.onGround) { f.pose(K.flat, 30); return t > 2; }
        if (!d.land) {
          d.land = true; d.lt = t;
          f.hitbox({ attach: null, flip: false, x: f.x, y: -40, hw: 100, hh: 80, life: 0.1, dmg: bad(f) ? 38 : 32, kb: [220, -560], kbDir: undefined, launch: true, heavy: true, guardBreak: true, element: 'dream' });
          FX.dust(f.x, 0, 14); poof(f.x, -10, 8); sparkles(f.x, -60, 6, 40);
          Au().play('heavy', 0.9); m.cam.shake(9);
        }
        f.pose(t - d.lt < 0.3 ? K.flat : K.idle, 8);
        return t >= d.lt + 0.5;
      },
      cancel(f) { f.pup.alpha = 1; f.passThrough = false; },
    },
    {
      id: 'yawn', name: 'Yawn', cd: 9,
      desc: 'An enormous yawn, and yawns are catching: a foe in front of him yawns too and nods off on their feet for a moment, wide open. It can\'t be blocked.',
      icon: ICONS.yawn,
      ai: { gb: true, range: [0, 290], w: 0.8, cond: (f, o, d, dy) => Math.abs(dy) < 160 },
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        f.keys([[0, K.idle], [0.14, K.yawn, U.ease.inOut], [0.6, K.yawn], [0.78, K.idle]], t, 18);
        if (f.at(0.2)) {
          f.hitbox({ ox: 150, oy: -90, hw: 150, hh: 100, life: 0.16, dmg: 8, kb: [0, 0], daze: bad(f) ? 1.4 : 1.2, unblockable: true, element: 'dream',
            onHit(tg, res) { if (res === 'hit') { tg.pup.set(K.yawn, 10); m.addEnt(new Zz(tg.x + 10, tg.y - 150, DREAM, 1.3)); } } });
          m.addEnt(new Zz(f.x + f.facing * 10, f.y - 150, bad(f) ? RED : '255,255,255', 1.4));
          for (let i = 0; i < 10; i++) FX.add({ type: 'smoke', x: f.x + f.facing * U.rand(40, 260), y: f.y - U.rand(50, 140), vx: f.facing * U.rand(40, 120), vy: -U.rand(0, 30), drag: 1.5, life: U.rand(0.6, 1), size: 10, size1: 26, color: bad(f) ? '80,40,90' : '220,210,245', add: false, alpha: 0.5 });
          Au().play('bass', 0.5);
        }
        return t >= 0.78;
      },
    },
    {
      id: 'dream', name: 'Pipe Dream', cd: 8,
      desc: 'A thought bubble swells over the foe\'s head and something drops out of it: an anvil, a giant teddy bear or a ringing alarm clock. In a BAD DREAM it\'s always the anvil.',
      icon: ICONS.dream,
      ai: { range: [0, 900], w: 0.9 },
      start(f) { f.vx = 0; f.face(); Au().play('chime', 0.5); },
      update(f, t, dt, m) {
        f.keys([[0, K.swayA], [0.2, K.stretch, U.ease.inOut], [0.5, K.idle]], t, 16);
        if (f.at(0.12)) m.addEnt(new Dream(f, bad(f)));
        return t >= 0.5;
      },
    },
  ];

  // ---------------- ultimate: Nightmare ----------------
  const ultimate = {
    name: 'Nightmare',
    kanji: '悪夢',
    desc: 'For once his eyes open. The lights go out, and the thing from under the bed rises up behind the foe: a huge dark copy of him that grabs them and shakes, drops them down an endless fall, and they wake up under his pillow.',
    icon: ICONS.nightmare,
    start(c, m) {
      const d = (c.d = { mon: 0, pt: 0, hi: -1, grab: false });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.dir = U.sign(c.o.x - c.f.x) || c.f.facing;
      d.x = U.clamp(c.o.x, 340, m.arena.width - 340);
      d.mx = d.x + d.dir * 200; d.mf = -d.dir;
      m.gradeT.dark = 0.8;
      m.grade.tint = '60,20,80'; m.gradeT.tintA = 0.3;
      m.addEnt(new Monster(c, d));
      c.f.open = true;
      Au().play('bass', 0.9);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      o.vx = o.vy = 0;
      // he sits up, eyes open; the lights go out
      if (t < 0.8) {
        f.facing = dir; f.pose(t < 0.4 ? K.slumpA : K.stretch, 10);
        o.pup.set(PO.look, 8);
        if (cross(0.4)) { Au().play('screech', 0.5); m.flash(RED, 0.15); }
        m.focus = { x: (f.x + o.x) / 2, y: -160, z: 1.0, k: 3 };
        return false;
      }
      // the thing from under the bed rises behind them
      if (t < 1.7) {
        d.mon = U.damp(d.mon, 1, 3, dt);
        o.x = U.damp(o.x, d.x, 3, dt);
        o.facing = -dir; o.pup.set(t < 1.3 ? PO.look : PO.block, 8);
        if (cross(0.85)) { Au().play('quake', 0.7); m.cam.shake(8); }
        f.pose(K.idle, 6);
        m.focus = { x: d.x + dir * 80, y: -320, z: 0.7, k: 2 };
        return false;
      }
      // grabbed, and shaken
      if (t < 3.2) {
        d.grab = true;
        const i = Math.floor((t - 1.7) / 0.21);
        if (i !== d.hi) { d.hi = i; m.ultHit(c, 7, { stop: 0.02, shake: 7, sfx: i % 2 ? 'punch' : 'hit', power: 0.9 }); sparkles(o.x, o.y - 70, 3, 30, RED); }
        o.onGround = false;
        o.x = U.damp(o.x, d.x + Math.sin(t * 22) * 30, 12, dt); o.y = U.damp(o.y, -260 + Math.cos(t * 18) * 30, 8, dt);
        SL.copyPose(TMP, PO.hurt); TMP[10] = Math.sin(t * 20) * 0.6; o.pup.set(TMP, 30);
        m.focus = { x: d.x, y: -280, z: 0.82, k: 4 };
        return false;
      }
      // dropped: an endless fall, with the dark rushing past
      if (t < 4.2) {
        d.grab = false; d.mon = U.damp(d.mon, 0, 3, dt);
        o.y = U.damp(o.y, -200, 3, dt);
        SL.copyPose(TMP, PO.launched); TMP[10] = t * 3; o.pup.set(TMP, 20);
        const V = m.cam.view();
        if (Math.random() < dt * 40) FX.add({ type: 'line', x: U.rand(V.x0, V.x1), y: V.y1 + 20, vx: 0, vy: -1600, rot: -Math.PI / 2, len: U.rand(40, 120), size: 2, life: 0.6, color: '150,120,190', add: false });
        if (Math.random() < dt * 6) sparkles(U.rand(V.x0, V.x1), V.y1, 1, 10, '200,170,255');
        if (cross(3.25)) { Au().play('whoosh', 1.4); m.cam.shake(4); }
        if (cross(3.3)) m.ultHit(c, 8, { stop: 0.03, shake: 4, sfx: 'whoosh', power: 0.8 });
        f.x = U.damp(f.x, o.x - dir * 120, 4, dt);
        f.pose(K.pillowA, 10);
        m.focus = { x: o.x, y: -220, z: 1.15, k: 4 };
        return false;
      }
      // ...and wakes up with a jolt, right under his pillow
      if (cross(4.2)) {
        f.x = o.x - dir * 80; f.facing = dir;
        f.pup.snap(K.pillowB);
        f.d.pk = 1;
        feathers(o.x, o.y - 60, 24);
        m.gradeT.dark = 0.1;
        m.flash('255,255,255', 0.5);
        m.ultFinish(c, 130, dir * 600, -800);
      }
      f.pose(t < 4.7 ? K.pillowB : K.slump, 10);
      if (cross(4.8)) { f.open = false; m.addEnt(new Zz(f.x, f.y - 150, '255,255,255', 1.3)); }
      return t >= 5.3;
    },
  };
  const TMP = new Array(14).fill(0);

  // ---------------- basic combo: he fights like a sleepwalker ----------------
  const combo = [
    {
      // a flop of the arm
      dur: 0.28, cancel: 0.13, lunge: 50, trail: 'handF', trailT: [0.03, 0.12],
      keys: [[0, K.flopA], [0.09, K.flop, U.ease.in], [0.28, K.idle]],
      hits: [{ t: 0.09, life: 0.07, ox: 66, oy: -78, hw: 56, hh: 40, dmg: 17, kb: [180, -60], stun: 0.32 }],
    },
    {
      // an elbow as he rolls over
      dur: 0.3, cancel: 0.15, lunge: 55, trail: 'handF', trailT: [0.04, 0.14],
      keys: [[0, K.elbowA], [0.1, K.elbow, U.ease.out], [0.3, K.idle]],
      hits: [{ t: 0.1, life: 0.08, ox: 56, oy: -92, hw: 54, hh: 40, dmg: 18, kb: [220, -80], stun: 0.34 }],
    },
    {
      // a kick in his sleep
      dur: 0.32, cancel: 0.16, lunge: 55, trail: 'footF', trailT: [0.05, 0.16],
      keys: [[0, K.kickA], [0.11, K.kick, U.ease.out], [0.32, K.idle]],
      hits: [{ t: 0.11, life: 0.08, ox: 64, oy: -70, hw: 60, hh: 46, dmg: 21, kb: [220, -280], stun: 0.38 }],
    },
    {
      // he slumps forward onto them with his whole weight
      dur: 0.52, cancel: 0.32, lunge: 70, trail: 'hands', trailT: [0.06, 0.2],
      keys: [[0, K.slumpA], [0.14, K.slump, U.ease.in], [0.38, K.slump], [0.52, K.idle]],
      hits: [{ t: 0.14, life: 0.1, ox: 70, oy: -60, hw: 70, hh: 70, dmg: 30, kb: [520, -620], launch: true, heavy: true }],
      fx(f) { if (f.at(0.14)) { poof(f.x + f.facing * 70, -40, 6); sparkles(f.x + f.facing * 70, -80, 4, 30); Au().play('thunk', 0.7); } },
    },
  ];
  const air = {
    // flops onto them out of the air
    dur: 0.4, cancel: 0.28, grav: 0.7, trail: 'hands', trailT: [0.04, 0.22],
    keys: [[0, K.airA], [0.09, K.airB, U.ease.in], [0.4, PO.fall]],
    hits: [{ t: 0.09, life: 0.14, ox: 44, oy: -34, hw: 58, hh: 56, dmg: 22, kb: [200, 320], stun: 0.36 }],
  };

  // ---------------- the CPU, sleepwalking ----------------
  function think(ai, f, o, c) {
    const ok = (i) => f.cds[i] <= 0 && f.abilityOK(i);
    const melee = () => { ai.press('attack'); ai.comboT = 0.9; ai.comboPress = 0.12; ai.mx = 0; };
    const open = o.daze > 0 || o.state === 'hurt' || o.state === 'strung';
    // a dazed or drowsy foe: shuffle up and hit them
    if (open && c.dist <= 105 && Math.abs(c.dy) < 70 && Math.random() < 0.85) { melee(); return true; }
    if (o.daze > 0.2 && c.dist > 105 && c.dist < 380 && f.dashCd <= 0) { ai.mx = c.dir; ai.moveT = 0.25; ai.press('dash'); return true; }
    if (o.daze > 0.2 && c.dist > 105) { ai.mx = c.dir; ai.moveT = 0.2; return true; }
    if (ok(3) && c.dist < 260 && Math.abs(c.dy) < 140 && !o.isHit() && Math.random() < 0.3) { ai.press('ab', 3); return true; }
    return false;
  }

  const introKeys = [[0, K.flat], [0.5, K.flat], [0.8, K.sitUp, U.ease.out], [1.1, K.stretch, U.ease.out], [1.4, K.idle]];
  const vicKeys = [[0, K.idle], [0.4, K.yawn, U.ease.inOut], [1.2, K.yawn], [1.6, K.victory, U.ease.out], [2.4, K.victory], [2.8, K.slump, U.ease.inOut], [3.6, K.slump]];

  const SOMNI = {
    id: 'somni',
    name: 'SOMNI',
    title: 'The Sleepwalker',
    kanji: '夢',
    element: 'dream',
    elementRGB: DREAM,
    ghostColor: 'rgb(154,120,184)',
    trailRGB: DREAM,
    bio: 'Fast asleep, and has been for the whole tournament. In a very nice dream he is fighting for the Heart of Legends, and his body, unfortunately for everyone else, is doing it for real. Nobody has the heart to wake him.',
    unlock: {
      hint: 'Pause a match you\'re watching and leave it paused for 10 seconds. Somebody in the stands takes the chance for a nap.',
      // a watched match that sat on the pause menu for 10 seconds or more in all
      when: (ev) => ev.type === 'match' && ev.paused >= 10,
      // ...and he turns up the moment the 10 seconds are up
      live: (m) => m.pausedT >= 10,
    },
    style: DAY_STYLE,
    colors: { main: LILAC, light: '#efe4fa', dark: '#3f2c52' },
    stats: { hp: 1560, speed: 480, jump: 960, toughness: 0.86 },
    dash: { speed: 1250, dur: 0.2, cd: 0.55, air: 1 },
    ai: { range: [40, 200], abilityRate: 1.0, retreat: 0.12, dashRate: 1.2, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.stretch, portrait: K.portrait, victory: K.victory, runArms: [1.5, 0.2, 1.3, 0.3] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      hair(ctx, pup, J, alpha) { nightcap(ctx, pup, J, alpha, pup.fx.night); eyes(ctx, J, alpha, pup.fx.night, pup.fx.open); },
      weapon(ctx, pup, J, alpha) { pillow(ctx, J, pup.fx.pillow || 0, alpha, pup.fx.night); },
    },
    ambient(f, dt) {
      if (!f.m) return;
      // BAD DREAM: once he's hurt enough, the dream turns
      if (!f.night && f.m.phase === 'fight' && f.hp > 0 && f.hp < f.maxHp * 0.4) {
        f.night = true;
        f.pup.style = NIGHT_STYLE;
        FX.text(f.x, f.y - 190, 'BAD DREAM', RED_HEX, 32);
        poof(f.x, f.y - 80, 14, '60,40,80');
        Au().play('bass', 0.8); f.m.cam.shake(5);
      }
      if (!f.night && f.pup.style !== DAY_STYLE) f.pup.style = DAY_STYLE;
      f.dmgMult = KIT * (f.night ? 1.2 : 1);
      f.spdMult = f.night ? 1.1 : 1;
      f.pup.fx.night = f.night;
      f.pup.fx.open = f.open;
      const swing = f.state === 'ability' && f.ab && f.ab.id === 'pillow';
      f.pup.fx.pillow = swing || (f.state === 'ult' && f.d && f.d.pk) ? 1 : 0.35;
      // z's drift up off him
      f.zT = (f.zT || 0) + dt;
      if (f.zT > (f.night ? 1.6 : 1.1) && f.hp > 0 && f.state !== 'ult') {
        f.zT = 0;
        f.m.addEnt(new Zz(f.x + f.facing * 6, f.y - 145, f.night ? RED : '255,255,255'));
      }
      if (f.night && Math.random() < dt * 6) FX.add({ type: 'smoke', x: f.x + U.rand(-20, 20), y: f.y - U.rand(10, 120), vx: U.rand(-20, 20), vy: -U.rand(20, 60), drag: 1, life: 0.8, size: 5, size1: 12, color: '40,24,56', add: false, alpha: 0.5 });
    },
    overlay(ctx, f) {
      // Falling Dream: his shadow growing on the floor where he's about to land
      if (f.state === 'ability' && f.ab && f.ab.id === 'falling' && f.st > 0.3 && !f.onGround) {
        const k = U.clamp((f.st - 0.3) / 0.45, 0, 1);
        ctx.globalAlpha = 0.25 + 0.35 * k; ctx.fillStyle = '#2a1c3a';
        ctx.beginPath(); ctx.ellipse(f.x, 2, 20 + 50 * k, 5 + 6 * k, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      }
    },
    dashFx(f) { poof(f.x, f.y - 40, 4); Au().play('whoosh', 0.3); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.05)) { poof(f.x, -30, 10); sparkles(f.x, -60, 6, 40); Au().play('chime', 0.6); }
      if (f.at(1.1)) f.m.addEnt(new Zz(f.x, f.y - 150));
    },
    victory(f, tmp, t) {
      SL.samplePose(vicKeys, t % 4, tmp);
      if (f.at(2.9) || (t % 4 > 2.9 && t % 4 - 2.9 < 1 / 60)) f.m.addEnt(new Zz(f.x, f.y - 140, '255,255,255', 1.3));
    },
    onHurt(f) { if (f.open) f.open = false; },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(SOMNI);
  SL.SomniKit = { K, DREAM, DREAM_HEX, STAR, STAR_HEX, RED, RED_HEX, LILAC, NIGHT, sparkles, feathers, poof, drawSheep, drawThought, drawAnvil, drawTeddy, drawClock, nightcap, Zz };
})();
