/* =====================================================================
   CHROMA — Every Colour at Once (prism)
   A grey little town had one kid in it who wished, very hard, to be the
   brightest thing anybody had ever seen. In the morning every colour in
   town was gone, and he was standing in the square, white as a lightbulb.
   White is every colour at once: whenever he moves fast they spill out
   behind him, red to violet. He is very strong, very fast, and about ten.
   Gimmicks:
   - RAINBOW AFTERIMAGES: anything fast he does leaves a trail of copies of
     himself in every colour, in order.
   - SPECTRUM: each blow he lands lights the next colour in the ring over
     his head (red, orange, yellow, green, blue, indigo, violet). Getting
     hit knocks two loose. Light all seven and he goes FULL SPECTRUM for a
     few seconds: faster, harder, and every move leaves a rainbow.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 1.0;
  const WHITE = '#f8f8fc', WHITE_B = '#d9dbe7';
  const RAIN = ['255,64,64', '255,146,38', '255,222,50', '70,214,96', '56,160,255', '96,100,245', '178,84,250'];
  const RAIN_HEX = RAIN.map((c) => 'rgb(' + c + ')');
  const NAMES = ['RED', 'ORANGE', 'YELLOW', 'GREEN', 'BLUE', 'INDIGO', 'VIOLET'];
  const LIGHT_RGB = '255,255,255';
  const EDGE = 0, RAINF = 1, BOLT = 2, STEPS = 3, WHEEL = 4;
  const FULL_T = 6;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const JN = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip'];
  const hueAt = (t) => RAIN[((Math.floor(t) % 7) + 7) % 7];

  // ---------------- poses ----------------
  const K = {
    idle: P(0.08, -0.05, 0.9, 1.2, -0.4, 1.3, 0.45, -0.6, -0.35, -0.4),
    draw0: P(0.2, 0.05, -0.6, 1.9, -0.8, 1.4, 0.6, -0.8, -0.5, -0.4),
    slash: P(0.35, 0.05, 1.7, 0.05, -1.4, 0.5, 0.9, -0.5, -0.8, -0.2),
    rise: P(-0.2, -0.25, 3.0, 0.1, -1.0, 0.6, 0.5, -0.9, -0.5, -0.3),
    lunge: P(0.5, 0.1, 1.6, 0.1, -2.2, 0.3, 1.0, -0.4, -1.1, -0.1, 0.15),
    up: P(-0.15, -0.5, 2.9, 0.3, 2.7, 0.3, 0.3, -0.3, -0.3, -0.2),
    snap: P(0.0, -0.3, 2.5, 1.4, -0.6, 0.8, 0.4, -0.5, -0.3, -0.3),
    point: P(0.05, -0.1, 1.65, 0.05, -0.9, 0.5, 0.35, -0.4, -0.3, -0.2),
    spread: P(0, -0.15, 2.2, 0.1, -2.2, -0.1, 0.5, -0.05, -0.5, -0.05),
    jab0: P(0.05, 0, 0.4, 1.8, -0.3, 1.5, 0.45, -0.5, -0.35, -0.3),
    jab1: P(0.3, 0.05, 1.6, 0.05, -0.6, 1.2, 0.6, -0.55, -0.5, -0.2),
    spin0: P(-0.1, 0, -1.2, 0.8, 1.6, 0.6, 0.4, -0.4, -0.4, -0.3),
    spin1: P(0.3, 0.1, 1.4, 0.4, -1.3, 0.3, 0.7, -0.6, -0.6, -0.2),
    flip0: P(0.4, 0.1, -0.6, 0.9, -1.2, 0.9, 1.2, -1.8, -0.3, -0.6),
    flip1: P(-0.5, -0.3, -1.8, 0.4, -2.4, 0.3, 2.6, -0.1, -0.2, -0.5, -0.5),
    airA: P(0.1, 0, 2.0, 0.4, -1.6, 0.4, 1.2, -2.0, -0.4, -1.2),
    airB: P(0.15, 0.1, 1.6, 0.4, -1.4, 0.4, 1.8, -0.05, -0.6, -1.4),
    dive: P(0.4, 0.25, 2.4, 0.3, -2.2, 0.3, 1.9, -0.1, -0.3, -1.6, 0.4),
    stomp: P(0.1, 0.2, 2.6, 0.6, -2.5, 0.6, 0.4, -1.6, -0.2, -0.1),
    float: P(-0.05, -0.2, 1.2, 1.0, -1.1, 1.0, 0.5, -1.0, -0.1, -0.8),
    hug: P(0.1, 0.15, 1.1, 1.9, 0.9, 2.0, 0.3, -0.3, -0.3, -0.2),
    wave: P(-0.05, -0.35, 2.9, 0.9, -0.4, 0.8, 0.35, -0.4, -0.3, -0.2),
    sit: P(0.2, -0.3, 0.8, 1.2, 0.5, 1.2, 1.5, -1.4, 1.3, -1.2),
    victory: P(-0.15, -0.45, 2.9, 0.4, -2.6, -0.3, 0.6, -0.9, -0.45, -0.1),
    cutin: P(0.3, 0.05, 1.7, 0.05, -1.4, 0.5, 0.9, -0.5, -0.8, -0.2),
    charge: P(0.2, 0.1, 1.3, 1.5, 1.1, 1.6, 0.7, -0.9, -0.5, -0.4),
    portrait: P(0.05, -0.05, 0.9, 1.2, -0.4, 1.3, 0.15, -0.1, -0.1, -0.05),
  };

  // ---------------- the element: prism (white light breaking into colours) ----------------
  function prism(x, y, n, sp, layer) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(0.35, 1) * sp;
      FX.add({ type: 'spark', x: x + U.rand(-6, 6), y: y + U.rand(-6, 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 4, life: U.rand(0.2, 0.42), size: U.rand(3, 6), color: RAIN[i % 7], add: false, layer: layer === undefined ? 1 : layer });
    }
  }
  function glint(x, y, size, col) { FX.add({ type: 'flare', x, y, life: 0.3, size: size || 26, color: col || LIGHT_RGB, rot: Math.random() * 0.5, add: false }); }
  SL.Elements.prism = {
    rgb: LIGHT_RGB, card: 'star', sfx: 'shimmer',
    hit(x, y, p) { prism(x, y, Math.round(5 + 7 * p), 160 + 240 * p); if (p > 0.6) { glint(x, y, 34); FX.ring(x, y, { r0: 8, r1: 64, life: 0.2, color: RAIN[(Math.random() * 7) | 0], w: 4 }); } },
    jump(x, y) { prism(x, y - 4, 5, 90); },
    mote(x, y, vx, vy) { FX.add({ type: 'spark', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 3, life: 0.3, size: 4, color: RAIN[(Math.random() * 7) | 0], add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.prism = function (x, y, vx, vy) {
    if (Math.random() < 0.35) FX.add({ type: 'spark', x, y, vx: vx * 0.15, vy: vy * 0.15, drag: 4, life: 0.25, size: U.rand(3, 5), color: RAIN[(Math.random() * 7) | 0], add: false });
  };
  // his sounds: a quick bright run up a scale, and a ringing sweep for the big ones
  const A = SL.Audio;
  if (A && A.SFX) {
    A.SFX.shimmer = function (t, v) {
      v = v || 1;
      const base = 900 + Math.random() * 200;
      for (let i = 0; i < 3; i++) A.tone(t + i * 0.025, 0.12, { type: 'sine', f0: base * (1 + i * 0.26), f1: base * (1 + i * 0.26) * 1.02, gain: 0.045 * v });
    };
    A.SFX.prismsweep = function (t, v) {
      v = v || 1;
      A.tone(t, 0.3, { type: 'triangle', f0: 500, f1: 2400, gain: 0.05 * v });
      A.tone(t + 0.04, 0.3, { type: 'sine', f0: 750, f1: 3000, gain: 0.03 * v });
      A.noise(t, 0.16, { type: 'highpass', f0: 5000, gain: 0.06 * v });
    };
  }

  // ---------------- drawing helpers ----------------
  /** a five-point star */
  function star5(ctx, x, y, r, rot, fill, edge) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
    if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = Math.max(1.5, r * 0.22); ctx.lineJoin = 'round'; ctx.stroke(); }
    ctx.fillStyle = fill; ctx.fill();
  }
  /** a sweeping rainbow arc: seven bands, red outside, violet in, and a white edge */
  class Bow {
    constructor(f, x, y, r, a0, a1, life, w) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.y = y; this.r = r; this.a0 = a0; this.a1 = a1; this.life = life || 0.28; this.w = w || 3.4; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t >= this.life) this.dead = true; }
    draw(ctx) {
      const k = this.t / this.life, sw = U.ease.out(Math.min(1, k / 0.3)), fade = k < 0.3 ? 1 : 1 - (k - 0.3) / 0.7;
      const a1 = this.a0 + (this.a1 - this.a0) * sw, ccw = this.a1 < this.a0, a0 = this.a0 + (this.a1 - this.a0) * Math.max(0, k - 0.25) * 0.9;
      ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = fade;
      ctx.strokeStyle = 'rgba(28,27,31,0.55)'; ctx.lineWidth = this.w * 7 + 3;
      ctx.beginPath(); ctx.arc(this.x, this.y, this.r - this.w * 3, a0, a1, ccw); ctx.stroke();
      for (let i = 0; i < 7; i++) { ctx.strokeStyle = RAIN_HEX[i]; ctx.lineWidth = this.w + 0.6; ctx.beginPath(); ctx.arc(this.x, this.y, this.r - i * this.w, a0, a1, ccw); ctx.stroke(); }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = this.w * 0.9;
      ctx.beginPath(); ctx.arc(this.x, this.y, this.r + this.w * 0.8, a0, a1, ccw); ctx.stroke();
      ctx.restore();
    }
  }
  /** a straight rainbow streak along a dash: seven thin stripes, fading from the back */
  class Streak {
    constructor(x0, y0, x1, y1, life, w) { this.kind = 'fx'; this.layer = 'back'; this.x0 = x0; this.y0 = y0; this.x1 = x1; this.y1 = y1; this.life = life || 0.35; this.w = w || 3; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t >= this.life) this.dead = true; }
    draw(ctx) {
      const k = this.t / this.life, a = 1 - k;
      const dx = this.x1 - this.x0, dy = this.y1 - this.y0, L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L;
      const sx = this.x0 + dx * k * 0.8, sy = this.y0 + dy * k * 0.8;
      ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = a * 0.9;
      for (let i = 0; i < 7; i++) {
        const o = (i - 3) * this.w;
        ctx.strokeStyle = RAIN_HEX[i]; ctx.lineWidth = this.w + 0.5;
        ctx.beginPath(); ctx.moveTo(sx + px * o, sy + py * o); ctx.lineTo(this.x1 + px * o, this.y1 + py * o); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ---------------- look ----------------
  /** a slow shimmer of colour round his outline, and a glow when he's at full spectrum */
  function back(ctx, pup, J, alpha) {
    const t = pup.t || 0, s = J.s, fx = pup.fx;
    // his outline runs through the colours, slowly
    pup.style.rim = RAIN_HEX[Math.floor(t * 6) % 7];
    const full = fx.full || 0;
    if (full > 0.01) {
      const cx = (J.neck.x + J.hip.x) / 2, cy = (J.neck.y + J.hip.y) / 2;
      ctx.save(); ctx.globalAlpha = alpha * full;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 95 * s);
      g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(0.5, 'rgba(' + hueAt(t * 8) + ',0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 95 * s, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
  /** a light blade in his hand (pup.fx.blade) */
  function weapon(ctx, pup, J, alpha) {
    const b = pup.fx.blade || 0;
    if (b <= 0.02) return;
    const s = J.s, t = pup.t || 0;
    const dx = J.hF.x - J.eF.x, dy = J.hF.y - J.eF.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const len = 58 * s * b, x0 = J.hF.x, y0 = J.hF.y, x1 = x0 + ux * len, y1 = y0 + uy * len;
    ctx.save(); ctx.globalAlpha = alpha * Math.min(1, b * 1.5); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(' + hueAt(t * 14) + ',0.45)'; ctx.lineWidth = 11 * s;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 5.6 * s;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.6 * s;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.restore();
  }
  /** his face, and the ring of seven colours over his head (lit as he lands hits) */
  function front(ctx, pup, J, alpha) {
    const s = J.s, t = pup.t || 0, fx = pup.fx;
    ctx.save(); ctx.globalAlpha = alpha;
    // two big dark eyes, a little forward of the middle of his head
    for (const k of [0, 1]) {
      const ex = J.head.x + J.fw.x * (2.2 + k * 4.6) * s + J.up.x * 1.2 * s, ey = J.head.y + J.fw.y * (2.2 + k * 4.6) * s + J.up.y * 1.2 * s;
      ctx.fillStyle = '#26252e'; ctx.beginPath(); ctx.ellipse(ex, ey, 1.5 * s, 2.5 * s, Math.atan2(J.up.y, J.up.x) + Math.PI / 2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex + J.up.x * 0.9 * s, ey + J.up.y * 0.9 * s, 0.6 * s, 0, TAU); ctx.fill();
    }
    // the spectrum ring: seven beads circling over his head
    const lit = fx.spec === undefined ? 7 : fx.spec, full = fx.full || 0;
    const hx = J.head.x + J.up.x * 17 * s, hy = J.head.y + J.up.y * 17 * s;
    const spin = t * (1.2 + full * 5);
    for (let i = 0; i < 7; i++) {
      const a = spin + i / 7 * TAU, x = hx + Math.cos(a) * 12 * s, y = hy + Math.sin(a) * 3.6 * s;
      const on = i < lit;
      ctx.fillStyle = on ? RAIN_HEX[i] : 'rgba(200,200,215,0.55)';
      ctx.strokeStyle = 'rgba(28,27,31,0.7)'; ctx.lineWidth = 1 * s;
      ctx.beginPath(); ctx.arc(x, y, (on ? 2.4 : 1.6) * s * (1 + full * 0.25), 0, TAU); ctx.fill(); if (on) ctx.stroke();
    }
    ctx.restore();
  }

  // ---------------- the spectrum ----------------
  function addSpec(f) {
    if (f.fullT > 0) return;
    f.spec = Math.min(7, (f.spec || 0) + 1);
    if (f.spec === 7) {
      f.fullT = FULL_T;
      say(f.x, f.y - 200, 'FULL SPECTRUM!', '#ffffff', 32);
      Au().play('prismsweep', 1); Au().play('chime', 0.6);
      prism(f.x, f.y - 70, 28, 420);
      FX.ring(f.x, f.y - 60, { r0: 20, r1: 200, life: 0.4, color: LIGHT_RGB, w: 8 });
    }
  }
  function spill(f) {
    const n = Math.min(2, f.spec || 0);
    for (let i = 0; i < n; i++) FX.add({ type: 'star', x: f.x + U.rand(-10, 10), y: f.y - 150, vx: U.rand(-200, 200), vy: U.rand(-300, -120), ay: 900, drag: 1, life: 0.6, size: 10, color: RAIN[(f.spec - 1 - i + 7) % 7], rot: Math.random() * 6, add: false });
  }

  // ---------------- the moves ----------------
  /** Starfall: rainbow stars rain down around the foe */
  class Rain {
    constructor(f, cx) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.cx = cx; this.t = 0; this.n = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, W = m.arena.width;
      if (m.phase !== 'fight') { this.dead = true; return; }
      while (this.n < 9 && this.t >= this.n * 0.075) {
        const i = this.n++, last = i === 8;
        const tx = U.clamp(last ? o.x + o.vx * 0.3 : this.cx + (i % 2 ? 1 : -1) * U.rand(20, 170) + o.vx * 0.2, 30, W - 30);
        const sx = tx - f.facing * 260, col = last ? LIGHT_RGB : RAIN[i % 7];
        f.proj({
          x: sx, y: -760, vx: (tx - sx) / 0.5, vy: 1450, r: last ? 26 : 16, life: 1.2, clashable: false,
          dmg: last ? 18 : 7, kb: last ? [f.facing * 200, -620] : [60, -120], kbDir: f.facing, stun: last ? 0.5 : 0.24, launch: last, element: 'prism',
          col, big: last, rot: Math.random() * 6,
          onUpdate(p, dt2) { p.rot += dt2 * 9; if (Math.random() < dt2 * 30) FX.add({ type: 'spark', x: p.x, y: p.y, vx: -p.vx * 0.1, vy: -p.vy * 0.1, drag: 3, life: 0.2, size: 3, color: p.col, add: false }); },
          onDie(p, mm, why) { prism(p.x, Math.min(p.y, -6), p.big ? 14 : 5, p.big ? 260 : 120); if (p.big) Au().play('shimmer', 0.8); },
          render(ctx, p) {
            const rr = p.big ? 20 : 12, sp = Math.hypot(p.vx, p.vy) || 1;
            ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = 0.5; ctx.strokeStyle = 'rgb(' + p.col + ')'; ctx.lineWidth = rr * 0.8;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx / sp * rr * 4, p.y - p.vy / sp * rr * 4); ctx.stroke(); ctx.restore();
            star5(ctx, p.x, p.y, rr, p.rot, p.big ? '#ffffff' : 'rgb(' + p.col + ')', INK);
            if (!p.big) star5(ctx, p.x, p.y, rr * 0.45, p.rot, '#ffffff');
          },
        });
        Au().play('shimmer', 0.35);
      }
      if (this.n >= 9) this.dead = true;
    }
    draw() {}
  }
  /** Colour Bolt: three strikes from the sky where the foe is standing, red, green and blue */
  const BOLT_COL = [RAIN[0], RAIN[3], RAIN[4]];
  class Bolts {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.t = 0; this.list = []; this.dead = false; this.n = 0; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, W = m.arena.width;
      if (m.phase !== 'fight') { this.dead = true; return; }
      while (this.n < 3 && this.t >= this.n * 0.2) {
        const i = this.n++;
        this.list.push({ i, x: U.clamp(o.x + o.vx * 0.16, 30, W - 30), t: 0, hit: false });
        Au().play('tick', 0.5);
      }
      for (const b of this.list) {
        b.t += dt;
        if (b.t >= 0.2 && !b.hit) {
          b.hit = true;
          const col = BOLT_COL[b.i], last = b.i === 2;
          FX.arc(b.x, -760, b.x, 0, { life: 0.18, w: last ? 9 : 6, color: col, jag: 0.12, branch: 2 });
          FX.arc(b.x + 6, -760, b.x - 4, 0, { life: 0.14, w: 3, color: '255,255,255', jag: 0.14 });
          FX.light(b.x, -60, 200, col, 0.25, 0.9);
          prism(b.x, -6, 10, 260);
          Au().play('zap', 0.6); if (last) Au().play('thunder', 0.5);
          m.cam.shake(last ? 6 : 3);
          const hb = o.hurtbox();
          if (o.hp > 0 && o.state !== 'ultVictim' && Math.abs(hb.x - b.x) < hb.hw + 34) {
            const res = o.takeHit({ dmg: last ? 18 : 11, kb: last ? [180, -700] : [80, -150], stun: last ? 0.55 : 0.34, launch: last, element: 'prism', x: b.x - f.facing * 10, kbDir: U.sign(o.x - b.x) || f.facing }, f, b.x, hb.y);
            if (res === 'hit' && last) say(o.x, o.y - 200, 'RGB!', '#ffffff', 28);
          }
        }
      }
      if (this.list.length === 3 && this.list.every((b) => b.t > 0.4)) this.dead = true;
    }
    draw(ctx) {
      for (const b of this.list) {
        if (b.t >= 0.2) continue;
        const k = b.t / 0.2, col = BOLT_COL[b.i];
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.4 * k;
        ctx.strokeStyle = 'rgb(' + col + ')'; ctx.lineWidth = 2 + k * 3; ctx.setLineDash([10, 10]);
        ctx.beginPath(); ctx.moveTo(b.x, -760); ctx.lineTo(b.x, 0); ctx.stroke();
        ctx.setLineDash([]); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(b.x, -2, 38 * (1.3 - k * 0.3), 8, 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }
    }
  }
  /** Spectrum Wheel: seven blades of light circle him, then fly at the foe one after another */
  class Wheel {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.t = 0; this.fired = 0; this.dead = false; this.hit = []; }
    pos(i) {
      const f = this.f, a = this.t * 9 + i / 7 * TAU, R = 78 * Math.min(1, this.t / 0.15);
      return { x: f.x + Math.cos(a) * R, y: f.y - 62 + Math.sin(a) * R * 0.85, a };
    }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp;
      if (m.phase !== 'fight' || f.state === 'ko' || (f.isHit() && this.fired === 0)) { this.dead = true; return; }
      // while circling, each blade can clip the foe once
      for (let i = this.fired; i < 7; i++) {
        if (this.hit[i] || o.hp <= 0 || o.state === 'ultVictim') continue;
        const p = this.pos(i), hb = o.hurtbox();
        if (Math.abs(p.x - hb.x) < hb.hw + 14 && Math.abs(p.y - hb.y) < hb.hh + 14) {
          const res = o.takeHit({ dmg: 6, kb: [120, -100], stun: 0.3, element: 'prism', x: f.x, kbDir: U.sign(o.x - f.x) || f.facing }, f, p.x, p.y);
          if (res) this.hit[i] = true;
        }
      }
      if (this.t >= 0.62) {
        while (this.fired < 7 && this.t >= 0.62 + this.fired * 0.05) {
          const i = this.fired++, p = this.pos(i), oc = o.center(), ang = Math.atan2(oc.y - p.y, oc.x - p.x);
          f.proj({
            x: p.x, y: p.y, vx: Math.cos(ang) * 1350, vy: Math.sin(ang) * 1350, r: 15, life: 1, homing: 2.5, target: o, groundDie: true,
            dmg: i === 6 ? 14 : 7, kb: i === 6 ? [320, -500] : [100, -80], stun: i === 6 ? 0.5 : 0.22, launch: i === 6, element: 'prism', col: RAIN[i],
            onDie(q) { prism(q.x, q.y, 4, 120); },
            render(ctx, q) {
              const a = Math.atan2(q.vy, q.vx);
              ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(a);
              ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(-4, 7.5); ctx.lineTo(-20, 0); ctx.lineTo(-4, -7.5); ctx.closePath(); ctx.fill();
              ctx.fillStyle = 'rgb(' + q.col + ')'; ctx.beginPath(); ctx.moveTo(21, 0); ctx.lineTo(-4, 5.5); ctx.lineTo(-17, 0); ctx.lineTo(-4, -5.5); ctx.closePath(); ctx.fill();
              ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-3, 2); ctx.lineTo(-10, 0); ctx.lineTo(-3, -2); ctx.closePath(); ctx.fill();
              ctx.restore();
            },
          });
          Au().play('whoosh', 0.35);
        }
        if (this.fired >= 7) this.dead = true;
      }
    }
    draw(ctx) {
      for (let i = this.fired; i < 7; i++) {
        const p = this.pos(i);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a + Math.PI / 2);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-4, 7.5); ctx.lineTo(-18, 0); ctx.lineTo(-4, -7.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = RAIN_HEX[i]; ctx.beginPath(); ctx.moveTo(19, 0); ctx.lineTo(-4, 5.5); ctx.lineTo(-15, 0); ctx.lineTo(-4, -5.5); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  }

  const ICON = {
    edge: (ctx, s) => { ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(-0.38 * s, 0.38 * s); ctx.lineTo(0.38 * s, -0.38 * s); ctx.stroke(); ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.arc(-0.1 * s, 0.1 * s, 0.38 * s, -2.6, -0.5); ctx.stroke(); },
    rain: (ctx, s) => { for (const [x, y, r] of [[-0.22, -0.2, 0.16], [0.18, -0.02, 0.13], [-0.05, 0.28, 0.12]]) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo((x + Math.cos(a) * rr) * s, (y + Math.sin(a) * rr) * s); } ctx.closePath(); ctx.fill(); } },
    bolt: (ctx, s) => { ctx.beginPath(); ctx.moveTo(0.08 * s, -0.44 * s); ctx.lineTo(-0.2 * s, 0.04 * s); ctx.lineTo(0.02 * s, 0.04 * s); ctx.lineTo(-0.1 * s, 0.44 * s); ctx.lineTo(0.22 * s, -0.08 * s); ctx.lineTo(0.0, -0.08 * s); ctx.closePath(); ctx.fill(); },
    steps: (ctx, s) => { for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.3 + i * 0.23; ctx.beginPath(); ctx.arc((-0.36 + i * 0.24) * s, (0.2 - i * 0.13) * s, 0.09 * s, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; },
    wheel: (ctx, s) => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0.42 * s, 0); ctx.lineTo(0.26 * s, 0.06 * s); ctx.lineTo(0.18 * s, 0); ctx.lineTo(0.26 * s, -0.06 * s); ctx.closePath(); ctx.fill(); ctx.restore(); } },
  };

  // the HUD hands icons his own ink, which is white on a white card, so paint them in his spectrum instead (a cooling-down grey stays grey)
  for (const k in ICON) {
    const draw = ICON[k];
    ICON[k] = (ctx, s) => {
      const ink = String(ctx.fillStyle).toLowerCase();
      if (ink !== '#a9a39a') {
        const g = ctx.createLinearGradient(-0.45 * s, -0.45 * s, 0.45 * s, 0.45 * s);
        RAIN_HEX.forEach((c, i) => g.addColorStop(i / 6, c));
        ctx.fillStyle = ctx.strokeStyle = g;
        ctx.save();
        ctx.shadowColor = '#1c1b1f'; ctx.shadowOffsetX = ctx.shadowOffsetY = 0.045 * s;
        draw(ctx, s);
        ctx.restore();
        return;
      }
      draw(ctx, s);
    };
  }

  const abilities = [
    {
      id: 'edge', name: 'Prism Edge', cd: 2.6,
      desc: 'Pulls a blade of white light out of thin air and dashes straight through the foe with it, then cuts back up and launches them. Leaves a rainbow the whole length of the dash.',
      icon: ICON.edge,
      ai: { range: [80, 480], w: 1 },
      start(f) { f.vx = 0; f.d.x0 = f.x; },
      update(f, t, dt, m) {
        const d = f.d, fx = f.pup.fx;
        fx.blade = Math.min(1, t / 0.06);
        if (t < 0.07) { f.pose(K.draw0, 40); f.vx = 0; if (!f.onGround) { f.vy = 0; f.grav = 0; } return false; }
        if (!d.go) {
          d.go = true; f.face(); f.passThrough = true; f.grav = 0; f.vy = 0; d.x0 = f.x;
          f.hitbox({ ox: 30, oy: -64, hw: 64, hh: 46, life: 0.15, dmg: 15, kb: [120, -60], stun: 0.42, element: 'prism' });
          Au().play('prismsweep', 0.8); Au().play('slice', 0.6);
        }
        if (t < 0.22) {
          f.vx = f.facing * 1450; f.vy = 0; f.ghost(0.06);
          f.pose(K.lunge, 50);
          return false;
        }
        if (!d.rise) {
          d.rise = true; f.passThrough = false; f.vx = f.facing * 120; f.face();
          m.addEnt(new Streak(d.x0, f.y - 62, f.x, f.y - 62, 0.4, 3));
          f.hitbox({ ox: 46, oy: -90, hw: 50, hh: 66, life: 0.1, dmg: 17, kb: [200, -640], stun: 0.5, launch: true, element: 'prism' });
          m.addEnt(new Bow(f, f.x + f.facing * 10, f.y - 70, 70, f.facing > 0 ? 1.2 : Math.PI - 1.2, f.facing > 0 ? -1.4 : Math.PI + 1.4, 0.3, 3.2));
          Au().play('slice', 0.8);
        }
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(K.rise, 40);
        if (t >= 0.42) { f.grav = 1; fx.blade = 0; return true; }
        return false;
      },
      cancel(f) { f.passThrough = false; f.grav = 1; f.pup.fx.blade = 0; },
    },
    {
      id: 'rain', name: 'Starfall', cd: 5.5,
      desc: 'Throws both hands up and it rains stars, one of every colour, all around the foe, and then one big white one right on top of them. He can move again before the last one lands.',
      icon: ICON.rain,
      ai: { range: [140, 900], w: 0.8 },
      start(f) { f.vx *= 0.3; },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(K.up, 30);
        if (f.at(0.1)) { m.addEnt(new Rain(f, f.opp.x)); Au().play('chime', 0.5); prism(f.x, f.y - 140, 10, 220); }
        return t >= 0.3;
      },
    },
    {
      id: 'bolt', name: 'Colour Bolt', cd: 4.5,
      desc: 'Snaps his fingers, and three bolts of coloured lightning come down where the foe is standing, red, then green, then blue. Each one follows them a little; the blue one launches.',
      icon: ICON.bolt,
      ai: { range: [180, 1000], w: 0.8 },
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = Math.min(0, f.vy) * 0.3; f.grav = 0.4; } },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.08 ? K.snap : K.point, 40);
        if (f.at(0.08)) { m.addEnt(new Bolts(f)); Au().play('snap', 0.8); const J = f.pup.J; prism(J.hF.x, J.hF.y, 8, 160); }
        if (t >= 0.32) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'steps', name: 'Seven Steps', cd: 8,
      desc: 'Blinks round the foe seven times in a quarter of a second, one hit from every side, and leaves a copy of himself in a different colour at every step. The seventh step comes from straight above and launches.',
      icon: ICON.steps,
      ai: { range: [0, 300], w: 0.9 },
      start(f) { f.vx = 0; f.d.n = 0; f.d.miss = 0; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width;
        if (t < 0.06) { f.pose(K.draw0, 40); f.vx = 0; if (!f.onGround) { f.vy = 0; f.grav = 0; } return false; }
        f.grav = 0; f.vy = 0; f.vx = 0;
        const step = Math.floor((t - 0.06) / 0.075);
        while (d.n <= Math.min(6, step) && !d.done) {
          const i = d.n++;
          if (o.hp <= 0 || o.state === 'ultVictim' || (i > 0 && d.miss)) { d.done = t; break; }
          // a copy of him stays behind in this step's colour
          f.ghosts.push({ J: SL.snapJ(f.pup.J), t: 0, col: RAIN_HEX[(i + 6) % 7], life: 0.55 });
          const last = i === 6, side = i % 2 ? 1 : -1, oc = o.center();
          f.x = U.clamp(o.x + side * (last ? 10 : 72), 30, W - 30);
          f.y = last ? Math.min(o.y - 170, -150) : Math.min(0, o.y + (i % 3 === 2 ? -40 : 0));
          f.onGround = f.y >= 0;
          f.facing = U.sign(o.x - f.x) || -side;
          f.pup.snap(last ? K.stomp : i % 2 ? K.slash : K.jab1);
          prism(oc.x, oc.y, 6, 200);
          const res = o.takeHit({ dmg: last ? 16 : 5, kb: last ? [f.facing * 80, -560] : [30, -40], stun: last ? 0.55 : 0.32, launch: last, element: 'prism', x: f.x, kbDir: f.facing, clash: false }, f, oc.x, oc.y);
          if (!res && i === 0) d.miss = 1;
          if (res && !last) { o.vx *= 0.15; o.vy = Math.min(o.vy, 0) * 0.3; }
          Au().play('teleport', 0.25); Au().play('punch', 0.4);
          if (last && res === 'hit') { say(o.x, o.y - 200, 'SEVEN!', '#ffffff', 30); m.cam.shake(5); }
          if (last) { d.done = t; f.vy = 200; f.grav = 1; }
        }
        if (d.done) { f.grav = 1; f.pose(d.miss ? K.idle : K.stomp, 20); return t - d.done > 0.14; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'wheel', name: 'Spectrum Wheel', cd: 9,
      desc: 'Seven blades of light, one of every colour, spin round him: each one can clip the foe on the way past. Then he throws them, one after another, and they chase the foe down.',
      icon: ICON.wheel,
      ai: { range: [0, 700], w: 0.7 },
      start(f, m) { f.vx *= 0.3; m.addEnt(new Wheel(f)); Au().play('prismsweep', 0.6); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 8, dt);
        if (!f.onGround) { f.vy = Math.min(f.vy, 120); f.grav = 0.3; }
        f.pose(t < 0.62 ? K.spread : K.point, 24);
        if (t >= 0.62) f.face();
        if (t >= 0.98) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
  ];

  // ---------------- ultimate: ALL MY COLOURS ----------------
  /** the seven of him, one of every colour (c.d.copies: offsets and alphas) */
  class Seven {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.dead = false; }
    update(dt, m) { if (m.cine !== this.c) this.dead = true; }
    draw(ctx, m) {
      const d = this.c.d;
      if (!d.copies) return;
      for (let i = 0; i < 7; i++) {
        const q = d.copies[i];
        if (!q || q.a <= 0.01 || !q.J) continue;
        SL.drawSil(ctx, q.J, RAIN_HEX[i], 6, q.a, false);
        ctx.globalAlpha = 1;
      }
      if (d.blade > 0) {
        const x = d.bx, h = d.bh;
        ctx.save(); ctx.translate(x, d.by); ctx.rotate(d.brot || 0);
        const w = 26 * d.blade;
        for (let i = 0; i < 7; i++) { ctx.fillStyle = RAIN_HEX[i]; ctx.globalAlpha = 0.7; ctx.fillRect(-w - 14 + i * 4, -h, (w + 14 - i * 4) * 2, h); }
        ctx.globalAlpha = 1; ctx.fillStyle = INK; ctx.fillRect(-w - 2, -h, w * 2 + 4, h);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-w, -h, w * 2, h);
        ctx.restore();
      }
    }
  }
  const ultimate = {
    name: 'All My Colours',
    kanji: '七色',
    desc: 'He splits into seven of himself, one of every colour, and each of them goes through the foe in turn. Then they all come back together into white, and he brings down a blade of white light the height of the sky. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { for (let i = 0; i < 7; i++) { ctx.fillStyle = RAIN_HEX[i]; ctx.fillRect((-0.42 + i * 0.12) * s, -0.4 * s, 0.11 * s, 0.8 * s); } },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, cx: U.clamp((f.x + o.x) / 2, 320, W - 320), copies: [], blade: 0 };
      m.addEnt(new Seven(c));
      Au().play('prismsweep', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const ox = d.cx + dir * 120, fx0 = d.cx - dir * 150;
      // ---- the lights go down; he splits into seven ----
      if (t < 0.7) {
        m.gradeT.dark = Math.min(0.8, t * 1.6);
        o.x = U.damp(o.x, ox, 8, dt); o.y = U.damp(o.y, 0, 10, dt); o.onGround = true; o.pup.set(PO.hurt, 8); o.facing = -dir;
        f.x = U.damp(f.x, fx0, 8, dt); f.y = U.damp(f.y, 0, 10, dt); f.facing = dir;
        f.pose(K.spread, 14);
        const k = U.ease.out(U.clamp((t - 0.2) / 0.45, 0, 1));
        for (let i = 0; i < 7; i++) {
          const J = SL.snapJ(f.pup.J), off = (i - 3) * 46 * k, up = -Math.abs(i - 3) * 10 * k;
          for (const key of JN) { J[key].x += off; J[key].y += up; }
          d.copies[i] = { J, a: 0.85 * k };
        }
        if (cross(0.25)) { Au().play('shimmer', 1); prism(f.x, f.y - 70, 20, 300); }
        m.focus = { x: d.cx, y: -110, z: 1.1, k: 6 };
        return false;
      }
      m.gradeT.dark = 0.8;
      // ---- one after another, the copies go through the foe ----
      if (t < 2.8) {
        const per = 0.3, i = Math.min(6, Math.floor((t - 0.7) / per)), u = ((t - 0.7) - i * per) / per;
        f.pose(K.lunge, 20);
        for (let j = 0; j < 7; j++) {
          const q = d.copies[j];
          if (j < i) { q.a = Math.max(0, q.a - dt * 3); continue; }
          if (j > i) continue;
          // copy j: from its place in the fan, through the foe, out the other side
          const from = j % 2 ? 1 : -1, sx = ox + from * 260, ex = ox - from * 260;
          const x = U.lerp(sx, ex, U.ease.inOut(U.clamp(u * 1.4, 0, 1)));
          const J = SL.snapJ(f.pup.J), dx = x - f.x;
          // mirror toward the foe
          const flip = -from !== f.facing;
          for (const key of JN) { if (flip) J[key].x = f.x - (J[key].x - f.x); J[key].x += dx; }
          q.J = J; q.a = 0.95;
        }
        if (d.lastI !== i) {
          d.lastI = i;
          d.hitAt = t + 0.12;
        }
        if (d.hitAt && t >= d.hitAt) {
          d.hitAt = 0;
          m.ultHit(c, 6, { stop: 0.04, shake: 4, sfx: 'slice', power: 0.5 });
          const oc = o.center();
          prism(oc.x, oc.y, 10, 260); glint(oc.x, oc.y, 40, RAIN[d.lastI]);
          m.addEnt(new Streak(ox - 300, oc.y + (d.lastI - 3) * 6, ox + 300, oc.y + (d.lastI - 3) * 6, 0.3, 2.4));
          SL.copyPose(o._tmp2, d.lastI % 2 ? PO.hurt : PO.hurt2); o._tmp2[10] = (d.lastI % 2 ? 1 : -1) * 0.15; o.pup.set(o._tmp2, 24);
          o.y = -20 - d.lastI * 6; o.onGround = false;
        }
        o.x = U.damp(o.x, ox, 10, dt); o.vx = 0; o.vy = 0;
        m.focus = { x: ox, y: -100, z: 1.3, k: 6 };
        return false;
      }
      // ---- they all come back into him, white ----
      if (t < 3.3) {
        for (const q of d.copies) q.a = Math.max(0, q.a - dt * 4);
        f.pose(K.charge, 12);
        if (cross(2.8)) { Au().play('chime', 1); prism(f.x, f.y - 70, 30, 360); f.pup.flash = 0.3; }
        o.x = U.damp(o.x, ox, 10, dt); o.vx = 0; o.vy = 0;
        o.y = U.damp(o.y, -60, 6, dt); o.pup.set(PO.hurt, 8);
        m.focus = { x: (f.x + o.x) / 2, y: -120, z: 1.1, k: 4 };
        return false;
      }
      // ---- the blade of white light ----
      if (t < 3.85) {
        if (cross(3.3)) { Au().play('prismsweep', 1); Au().play('charge', 0.6); d.bx = f.x; d.by = f.y - 120; }
        d.blade = U.ease.out(U.clamp((t - 3.3) / 0.25, 0, 1));
        d.bh = 900 * d.blade; d.brot = 0; d.bx = f.x + dir * 20; d.by = f.y - 110;
        f.pose(K.up, 12);
        o.pup.set(PO.hurt, 8);
        m.focus = { x: (f.x + o.x) / 2, y: -300, z: 0.8, k: 4 };
        return false;
      }
      if (cross(3.85)) { f.pup.snap(K.slash); Au().play('whoosh', 1); }
      const sw = U.ease.in(U.clamp((t - 3.85) / 0.14, 0, 1));
      d.brot = dir * sw * 1.5;
      f.pose(K.slash, 30);
      if (cross(3.99)) {
        o.y = 0;
        m.flash('255,255,255', 0.95);
        Au().play('boom', 0.9); Au().play('chime', 1);
        m.ultFinish(c, 36, dir * 760, -820);
        prism(o.x, -60, 40, 600);
        FX.ring(o.x, -40, { r0: 20, r1: 260, life: 0.45, color: LIGHT_RGB, w: 10 });
      }
      if (t > 4.05) d.blade = Math.max(0, d.blade - dt * 4);
      if (t > 4.1) m.gradeT.dark = Math.max(0, 0.8 - (t - 4.1) * 2);
      m.focus = { x: d.cx, y: -120, z: 1.0, k: 4 };
      return t >= 4.7;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.22, cancel: 0.11, lunge: 140, trail: 'handF', trailT: [0.03, 0.1],
      keys: [[0, K.jab0], [0.06, K.jab1, U.ease.out], [0.14, K.jab1], [0.22, K.idle]],
      hits: [{ t: 0.06, life: 0.07, ox: 58, oy: -74, hw: 44, hh: 34, dmg: 16, kb: [140, -30], stun: 0.3 }],
      fx(f) { if (f.at(0.06)) f.ghost(0.08); },
    },
    {
      dur: 0.26, cancel: 0.13, lunge: 150, trail: 'handF', trailT: [0.04, 0.13],
      keys: [[0, K.spin0], [0.07, K.spin1, U.ease.out], [0.17, K.spin1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 58, oy: -78, hw: 46, hh: 38, dmg: 18, kb: [200, -50], stun: 0.32 }],
      fx(f) { if (f.at(0.07)) { f.ghost(0.1); Au().play('whoosh', 0.4); } },
    },
    {
      dur: 0.44, cancel: 0.28, lunge: 170, trail: 'footF', trailT: [0.08, 0.22],
      keys: [[0, K.flip0], [0.1, K.flip0], [0.17, K.flip1, U.ease.out], [0.32, K.flip1], [0.44, K.idle]],
      hits: [{ t: 0.17, life: 0.09, ox: 62, oy: -100, hw: 52, hh: 52, dmg: 28, kb: [360, -560], launch: true, heavy: true }],
      fx(f) {
        if (f.at(0.17)) {
          f.ghost(0.18); Au().play('whoosh', 0.6);
          if (f.m) f.m.addEnt(new Bow(f, f.x + f.facing * 20, f.y - 70, 66, f.facing > 0 ? 1.4 : Math.PI - 1.4, f.facing > 0 ? -1.6 : Math.PI + 1.6, 0.3, 3));
        }
      },
    },
  ];
  const air = {
    dur: 0.38, cancel: 0.26, grav: 0.5, trail: 'footF', trailT: [0.05, 0.2],
    keys: [[0, K.airA], [0.08, K.airA], [0.14, K.airB, U.ease.out], [0.38, PO.fall]],
    hits: [{ t: 0.13, life: 0.1, ox: 46, oy: -40, hw: 54, hh: 44, dmg: 24, kb: [320, -160], stun: 0.38 }],
    fx(f) { if (f.at(0.13)) { f.ghost(0.12); Au().play('whoosh', 0.5); } },
  };

  // ---------------- CPU game plan: never stop moving ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = Math.abs(c.dy || 0);
    // a foe reeling close by: blink all round them
    if (dist < 280 && o.isHit() && ai.ok(STEPS) && r < 0.6) { ai.press('ab', STEPS); return true; }
    if (dist < 200 && ai.ok(STEPS) && r < 0.22) { ai.press('ab', STEPS); return true; }
    if (dist > 120 && dist < 480 && dy < 140 && ai.ok(EDGE) && r < 0.5) { ai.press('ab', EDGE); return true; }
    if (dist > 240 && ai.ok(BOLT) && r < 0.4) { ai.press('ab', BOLT); return true; }
    if (dist > 200 && ai.ok(RAINF) && r < 0.35) { ai.press('ab', RAINF); return true; }
    if (dist < 320 && ai.ok(WHEEL) && r < 0.3) { ai.press('ab', WHEEL); return true; }
    if (dist > 500 && ai.ok(WHEEL) && r < 0.2) { ai.press('ab', WHEEL); return true; }
    return false;
  }

  const introKeys = [[0, K.dive], [0.35, K.stomp], [0.6, K.idle], [1.1, K.wave], [1.6, K.idle]];

  const CHROMA = {
    id: 'chroma',
    name: 'CHROMA',
    title: 'Every Colour at Once',
    kanji: '虹',
    element: 'prism',
    elementRGB: LIGHT_RGB,
    ghostColor: 'rgb(255,255,255)',
    ghostCol(f) { f.hueI = ((f.hueI || 0) + 1) % 7; return RAIN_HEX[f.hueI]; },
    ghostLife: 0.32, ghostA: 0.6, ghostW: 5,
    trailRGB: '255,255,255',
    bio: 'A grey little town had one kid in it who wished, very hard, to be the brightest thing anybody had ever seen. In the morning every colour in town was gone, and he was standing in the square, white as a lightbulb. They spill out behind him whenever he runs. He came to the tournament to find somebody who can keep up.',
    style: { color: WHITE, colorBack: WHITE_B, glowRGB: LIGHT_RGB, width: 5, rim: RAIN_HEX[0], rimW: 1.5 },
    colors: { main: '#ffffff', light: '#ffffff', dark: '#5a4bd6' },
    stats: { hp: 1000, speed: 640, jump: 1250 },
    dash: { speed: 1800, dur: 0.16, cd: 0.4, air: 2 },
    ai: { range: [60, 220], abilityRate: 1.5, retreat: 0.15, dashRate: 1.6, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back, weapon, front },
    ambient(f, dt) {
      const fx = f.pup.fx, o = f.opp, m = f.m;
      if (f.spec === undefined) { f.spec = 0; f.fullT = 0; }
      f.dmgMult = KIT * (f.fullT > 0 ? 1.2 : 1);
      f.spdMult = f.fullT > 0 ? 1.2 : 1;
      // each blow that lands lights the next colour
      if (o) {
        if (f._ohp === undefined || o.hp > f._ohp) f._ohp = o.hp;
        if (o.hp < f._ohp - 0.5 && m && (m.phase === 'fight' || m.phase === 'ko')) { if (!(f.specCd > 0)) { addSpec(f); f.specCd = 0.07; } }
        f._ohp = o.hp;
      }
      if (f.specCd > 0) f.specCd -= dt;
      // getting hit knocks two of them loose
      if (f._hp === undefined || f.hp > f._hp) f._hp = f.hp;
      if (f.hp < f._hp - 0.5 && f.fullT <= 0) { spill(f); f.spec = Math.max(0, f.spec - 2); }
      f._hp = f.hp;
      if (f.fullT > 0) {
        f.fullT -= dt; f.ghost(0.05);
        if (Math.random() < dt * 10) prism(f.x + U.rand(-20, 20), f.y - U.rand(20, 120), 1, 60);
        if (f.fullT <= 0) { f.spec = 0; Au().play('shimmer', 0.4); }
      }
      fx.spec = f.spec; fx.full = U.damp(fx.full || 0, f.fullT > 0 ? 1 : 0, 6, dt);
      if (f.state !== 'ability') fx.blade = U.damp(fx.blade || 0, 0, 14, dt);
      // anything fast leaves a rainbow behind
      if (Math.abs(f.vx) > 300 || Math.abs(f.vy) > 600 || f.state === 'attack' || f.state === 'dash' || (f.state === 'ability' && Math.abs(f.vx) > 100)) f.ghost(0.05);
    },
    dashFx(f) { f.ghost(0.2); prism(f.x, f.y - 60, 5, 120); },
    jumpFx(f) { f.ghost(0.15); prism(f.x, f.y - 4, 4, 80); },
    intro(f, tmp, t) {
      // he comes down out of the sky trailing every colour there is, and waves
      SL.samplePose(introKeys, t, tmp);
      f.ghost(0.05);
      if (f.at(0.05)) Au().play('prismsweep', 0.8);
      if (f.at(0.35)) { prism(f.x, f.y - 10, 18, 260); FX.dust(f.x, 0, 6); Au().play('land', 0.6); }
      if (f.at(1.1) && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 200, 'Keep up, okay?', '#ffffff', 24);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.5 ? K.up : K.victory);
      f.ghost(0.05);
      if (f.at(0.5)) { prism(f.x, f.y - 120, 20, 260); Au().play('shimmer', 0.8); }
    },
  };

  SL.Roster.push(CHROMA);
  SL.ChromaKit = { K, RAIN, RAIN_HEX, NAMES, prism, glint, star5, Bow, Streak, LIGHT_RGB };
})();
