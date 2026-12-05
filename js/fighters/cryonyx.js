/* =====================================================================
   CRYONYX — The Frozen Edge (ice)
   A silent swordsman with a crystalline katana. Zoner who controls space.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;

  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by, bladeTwist)
  const K = {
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
  };

  const ICE = '170,230,255';

  // ---------------- shared ice pieces ----------------
  function drawCrystal(ctx, x, y, w, h, lean, a) {
    if (h <= 1) return;
    ctx.globalAlpha = a === undefined ? 1 : a;
    const g = ctx.createLinearGradient(x - w, y, x + w, y - h);
    g.addColorStop(0, 'rgba(80,160,235,0.92)');
    g.addColorStop(0.5, 'rgba(215,247,255,0.96)');
    g.addColorStop(1, 'rgba(120,200,255,0.92)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x + lean - w * 0.08, y - h);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(30,80,150,0.3)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + lean - w * 0.08, y - h);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function shard(f, x, y, vx, vy) {
    return f.proj({
      x, y, vx, vy, r: 9, life: 1.1, dmg: 19, kb: [150, -50], stun: 0.26, chill: 1.6, element: 'ice',
      onUpdate(p) {
        if (Math.random() < 0.8) FX.add({ type: 'frost', x: p.x, y: p.y, vx: -p.vx * 0.05, vy: U.rand(-20, 20), life: 0.25, size: 8, size1: 2 });
      },
      render(ctx, p) {
        const a = Math.atan2(p.vy, p.vx);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(a);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.6;
        ctx.drawImage(SL.glow('120,200,255', false), -30, -16, 60, 32);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        const g = ctx.createLinearGradient(-22, 0, 16, 0);
        g.addColorStop(0, 'rgba(120,200,255,0.2)');
        g.addColorStop(1, '#ffffff');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(18, 0); ctx.lineTo(0, -6); ctx.lineTo(-24, 0); ctx.lineTo(0, 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      },
      onDie(p, m, why) {
        FX.iceBurst(p.x, p.y, 7, 220, 0.6);
        if (why !== 'expire') Au().play('shard');
      },
    });
  }

  class SpikeWave {
    constructor(f, x0, dir, m) {
      this.f = f; this.x0 = x0; this.dir = dir; this.y = f.y; this.plat = f.plat;
      this.t = 0; this.spikes = []; this.n = 9; this.hit = new Map();
      this.kind = 'hazard'; this.layer = 'front'; this.dead = false; this.W = m.arena.width;
    }
    update(dt, m) {
      this.t += dt;
      while (this.spikes.length < this.n && this.t >= this.spikes.length * 0.045) {
        const i = this.spikes.length;
        const x = this.x0 + this.dir * i * 62;
        const pl = this.plat;
        if (x < 30 || x > this.W - 30 || (pl && (x < pl.x || x > pl.x + pl.w))) { this.n = i; break; }
        const h = 70 + i * 9;
        this.spikes.push({ x, h, t: 0, lean: U.rand(-8, 8) * this.dir + this.dir * 10 });
        if (m.phase === 'fight') m.addHitbox({ owner: this.f, x, y: this.y - h / 2, hw: 30, hh: h / 2, life: 0.14, dmg: 52, kb: [180, -980], kbDir: this.dir, launch: true, chill: 2, element: 'ice', hit: this.hit, clash: false });
        FX.iceBurst(x, this.y - 10, 5, 200, 0.6);
        FX.dust(x, this.y, 2);
        Au().play('shard');
      }
      let alive = 0;
      for (const s of this.spikes) {
        s.t += dt;
        if (s.t > 0.85 && !s.broken) { s.broken = true; FX.iceBurst(s.x, this.y - s.h / 2, 7, 240, 0.8); }
        if (!s.broken) alive++;
      }
      if (this.spikes.length >= this.n && alive === 0) this.dead = true;
    }
    draw(ctx) {
      for (const s of this.spikes) {
        if (s.broken) continue;
        const g = U.ease.outBack(Math.min(1, s.t / 0.08));
        const h = s.h * g;
        drawCrystal(ctx, s.x - 16, this.y, 16, h * 0.55, s.lean * 0.5);
        drawCrystal(ctx, s.x + 14, this.y, 14, h * 0.45, s.lean * 0.6);
        drawCrystal(ctx, s.x, this.y, 26, h, s.lean);
      }
    }
  }

  class IceClone {
    constructor(f) {
      this.f = f; this.J = SL.snapJ(f.pup.J); this.x = f.x; this.y = f.y;
      this.t = 0; this.kind = 'hazard'; this.layer = 'back'; this.dead = false;
    }
    update(dt, m) {
      this.t += dt;
      if (Math.random() < dt * 20) FX.frostMist(this.x, this.y - 55, 1, 30);
      if (this.t > 0.85) {
        FX.iceBurst(this.x, this.y - 55, 26, 400);
        Au().play('shatter', 0.6);
        if (m.phase === 'fight') m.addHitbox({ owner: this.f, x: this.x, y: this.y - 55, hw: 72, hh: 62, life: 0.1, dmg: 22, kb: [220, -320], kbDir: 'away', chill: 1.5, element: 'ice', clash: false });
        this.dead = true;
      }
    }
    draw(ctx) {
      const a = Math.min(1, this.t * 8) * (0.85 + 0.15 * Math.sin(this.t * 30));
      ctx.globalCompositeOperation = 'lighter';
      SL.drawSil(ctx, this.J, 'rgb(120,200,255)', 9, 0.35 * a, true);
      ctx.globalCompositeOperation = 'source-over';
      SL.drawSil(ctx, this.J, 'rgba(225,248,255,0.95)', 5, 0.7 * a, true);
    }
  }

  class Hailstorm {
    constructor(f, m) {
      this.f = f; this.o = f.opp; this.x = this.o.x; this.y = Math.min(-600, this.o.y - 520);
      this.t = 0; this.next = 0.35; this.kind = 'hazard'; this.layer = 'back'; this.dead = false; this.life = 2.4;
    }
    update(dt, m) {
      this.t += dt;
      this.x = U.damp(this.x, this.o.x, 2.2, dt);
      this.y = U.damp(this.y, Math.min(-600, this.o.y - 520), 2, dt);
      if (this.t > this.next && this.t < this.life - 0.3) {
        this.next = this.t + 0.13;
        const x = this.x + U.rand(-190, 190);
        const f = this.f;
        f.proj({
          x, y: this.y + 30, vx: U.rand(-40, 40), vy: U.rand(700, 900), gravity: 900, r: 11, life: 2, dmg: 10, kb: [110, -120], kbDir: 'away', stun: 0.22, chill: 1.2, element: 'ice', clashable: false,
          render(ctx, p) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.5;
            ctx.drawImage(SL.glow('120,200,255', false), -16, -30, 32, 50);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
            const g = ctx.createLinearGradient(0, -30, 0, 14);
            g.addColorStop(0, 'rgba(120,200,255,0.3)');
            g.addColorStop(1, '#ffffff');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(-6, -26); ctx.lineTo(6, -26); ctx.lineTo(0, 16);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          },
          onUpdate(p) { if (Math.random() < 0.5) FX.add({ type: 'frost', x: p.x, y: p.y - 10, life: 0.2, size: 6, size1: 1 }); },
          onDie(p) { FX.iceBurst(p.x, p.y, 6, 200, 0.6); Au().play('shard'); },
        });
      }
      if (Math.random() < dt * 30) FX.add({ type: 'flake', x: this.x + U.rand(-200, 200), y: this.y + 20, vx: U.rand(-20, 20), vy: U.rand(150, 260), life: 2.5, size: U.rand(1.5, 3), color: '235,248,255', add: false, layer: 0 });
      if (this.t > this.life) this.dead = true;
    }
    draw(ctx) {
      const k = U.clamp(this.t / 0.3, 0, 1) * U.clamp((this.life - this.t) / 0.4, 0, 1);
      const r = U.rng(5);
      for (let i = 0; i < 9; i++) {
        const cx = this.x + (r() - 0.5) * 380, cy = this.y + (r() - 0.5) * 50, rr = 50 + r() * 50;
        ctx.globalAlpha = 0.85 * k;
        ctx.drawImage(SL.smokeSprite(), cx - rr * 1.4, cy - rr, rr * 2.8, rr * 2);
      }
      ctx.globalCompositeOperation = 'multiply';
      for (let i = 0; i < 9; i++) {
        const r2 = U.rng(5 + i);
        const cx = this.x + (r2() - 0.5) * 380, cy = this.y + (r2() - 0.5) * 50, rr = 50 + r2() * 50;
        ctx.globalAlpha = 0.6 * k;
        ctx.drawImage(SL.glow('80,110,170', false), cx - rr * 1.4, cy - rr, rr * 2.8, rr * 2);
      }
      ctx.globalCompositeOperation = 'lighter';
      if (Math.sin(this.t * 23) > 0.92) {
        ctx.globalAlpha = 0.7 * k;
        ctx.drawImage(SL.glow('170,230,255', false), this.x - 200, this.y - 80, 400, 160);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // ultimate pieces
  class FreezeWave {
    constructor(x, y) { this.x = x; this.y = y; this.t = 0; this.r = 0; this.layer = 'back'; this.kind = 'fx'; this.dead = false; }
    update(dt) {
      this.t += dt;
      this.r += dt * 2600;
      if (this.t < 0.9) {
        for (const s of [-1, 1]) {
          const x = this.x + s * this.r;
          for (let i = 0; i < 2; i++) FX.add({ type: 'shard', x: x + U.rand(-20, 20), y: this.y - 4, vx: s * U.rand(50, 300), vy: U.rand(-500, -200), ay: 1500, life: 0.6, size: U.rand(5, 10), rot: Math.random() * 6, vr: U.rand(-10, 10), add: false, floor: this.y });
        }
      }
      if (this.t > 4.2) this.dead = true;
    }
    draw(ctx) {
      const a = U.clamp((4.2 - this.t) / 0.8, 0, 1);
      const r = Math.min(this.r, 4000);
      const g = ctx.createLinearGradient(this.x - r, 0, this.x + r, 0);
      g.addColorStop(0, 'rgba(200,240,255,0)');
      g.addColorStop(0.05, 'rgba(220,248,255,0.9)');
      g.addColorStop(0.5, 'rgba(240,252,255,0.95)');
      g.addColorStop(0.95, 'rgba(220,248,255,0.9)');
      g.addColorStop(1, 'rgba(200,240,255,0)');
      ctx.globalAlpha = a;
      ctx.fillStyle = g;
      ctx.fillRect(this.x - r, this.y - 26, r * 2, 40);
      const rr = U.rng(4);
      for (let i = 0; i < 40; i++) {
        const x = this.x + (rr() - 0.5) * 2 * r, h = 10 + rr() * 34;
        drawCrystal(ctx, x, this.y + 2, 10 + rr() * 8, h * Math.min(1, (this.t - Math.abs(x - this.x) / 2600) * 5), (rr() - 0.5) * 10, a * 0.9);
      }
      ctx.globalAlpha = 1;
    }
  }
  class BigCrystal {
    constructor(o) { this.o = o; this.t = 0; this.layer = 'front'; this.kind = 'fx'; this.dead = false; this.cuts = []; this.on = true; }
    update(dt) { this.t += dt; if (!this.on) this.dead = true; }
    draw(ctx) {
      const o = this.o, x = o.x, y = o.y, h = 230 * U.ease.outBack(Math.min(1, this.t / 0.25)), w = 130;
      ctx.globalAlpha = 0.55;
      const g = ctx.createLinearGradient(x - w, y - h, x + w, y);
      g.addColorStop(0, 'rgba(235,252,255,0.85)');
      g.addColorStop(0.5, 'rgba(140,210,255,0.5)');
      g.addColorStop(1, 'rgba(70,150,230,0.8)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y + 4);
      ctx.lineTo(x - w / 2 - 10, y - h * 0.7);
      ctx.lineTo(x - 8, y - h);
      ctx.lineTo(x + w / 2 + 6, y - h * 0.78);
      ctx.lineTo(x + w / 2, y + 4);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - 8, y - h); ctx.lineTo(x - 14, y + 4);
      ctx.moveTo(x - w / 2 - 10, y - h * 0.7); ctx.lineTo(x + 20, y - h * 0.4);
      ctx.stroke();
      // glowing cut lines from the flurry
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (const c of this.cuts) {
        ctx.strokeStyle = 'rgba(200,245,255,0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(c) * 120, y - 100 + Math.sin(c) * 120);
        ctx.lineTo(x - Math.cos(c) * 120, y - 100 - Math.sin(c) * 120);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // ---------------- icons ----------------
  function diamond(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.moveTo(x + w, y); ctx.lineTo(x, y - h); ctx.lineTo(x - w, y); ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  }
  const ICONS = {
    shards(ctx, s) {
      diamond(ctx, -0.3 * s, 0.25 * s, 0.18 * s, 0.07 * s);
      diamond(ctx, 0.0 * s, 0.0, 0.2 * s, 0.08 * s);
      diamond(ctx, 0.3 * s, -0.25 * s, 0.18 * s, 0.07 * s);
    },
    rupture(ctx, s) {
      ctx.beginPath();
      [[-0.4, 0.25], [-0.15, 0.45], [0.12, 0.65], [0.38, 0.85]].forEach(function (p) {
        ctx.moveTo((p[0] - 0.1) * s, 0.42 * s); ctx.lineTo(p[0] * s, (0.42 - p[1]) * s); ctx.lineTo((p[0] + 0.1) * s, 0.42 * s);
      });
      ctx.fill();
    },
    prison(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + Math.PI / 6;
        ctx.lineTo(Math.cos(a) * 0.42 * s, Math.sin(a) * 0.42 * s);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI;
        ctx.moveTo(Math.cos(a) * 0.25 * s, Math.sin(a) * 0.25 * s);
        ctx.lineTo(-Math.cos(a) * 0.25 * s, -Math.sin(a) * 0.25 * s);
      }
      ctx.stroke();
    },
    mirror(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      for (const [ox, a] of [[-0.18, 0.4], [0.16, 1]]) {
        ctx.globalAlpha *= a;
        ctx.beginPath();
        ctx.arc(ox * s, -0.28 * s, 0.1 * s, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(ox * s, -0.18 * s); ctx.lineTo(ox * s, 0.1 * s);
        ctx.lineTo((ox - 0.12) * s, 0.42 * s);
        ctx.moveTo(ox * s, 0.1 * s); ctx.lineTo((ox + 0.12) * s, 0.42 * s);
        ctx.moveTo((ox - 0.15) * s, -0.05 * s); ctx.lineTo((ox + 0.15) * s, -0.05 * s);
        ctx.stroke();
        ctx.globalAlpha /= a;
      }
    },
    hail(ctx, s) {
      ctx.beginPath();
      ctx.arc(-0.2 * s, -0.2 * s, 0.17 * s, 0, TAU);
      ctx.arc(0.05 * s, -0.27 * s, 0.2 * s, 0, TAU);
      ctx.arc(0.27 * s, -0.17 * s, 0.15 * s, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      [-0.25, 0.02, 0.27].forEach(function (x, i) {
        const y0 = -0.02 * s + i * 0.05 * s;
        ctx.moveTo((x - 0.05) * s, y0); ctx.lineTo((x + 0.05) * s, y0); ctx.lineTo(x * s, y0 + 0.38 * s);
      });
      ctx.fill();
    },
    flake(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU, c = Math.cos(a), sn = Math.sin(a);
        ctx.moveTo(0, 0); ctx.lineTo(c * 0.45 * s, sn * 0.45 * s);
        const bx = c * 0.28 * s, by = sn * 0.28 * s;
        ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + 0.8) * 0.13 * s, by + Math.sin(a + 0.8) * 0.13 * s);
        ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - 0.8) * 0.13 * s, by + Math.sin(a - 0.8) * 0.13 * s);
      }
      ctx.stroke();
    },
  };

  // ---------------- abilities ----------------
  const shardKeys = [[0, K.thrust0], [0.08, K.thrust1, U.ease.out], [0.3, K.thrust1], [0.42, K.idle]];
  const ruptKeys = [[0, K.idle], [0.15, K.raise], [0.22, K.stab, U.ease.in2], [0.48, K.stab], [0.6, K.idle]];
  const palmKeys = [[0, K.palm0], [0.13, K.palm0], [0.18, K.palm1, U.ease.out], [0.36, K.palm1], [0.46, K.idle]];
  const iaiKeys = [[0, K.iaiA], [0.06, K.iaiA], [0.13, K.iaiB, U.ease.out], [0.3, K.iaiB], [0.43, K.idle]];
  const skyKeys = [[0, K.idle], [0.18, K.sky, U.ease.out], [0.42, K.sky], [0.52, K.idle]];

  const abilities = [
    {
      id: 'shards', name: 'Frost Shards', cd: 2.8,
      desc: 'Fire three razor icicles in a rapid line. They chill on hit. Works in the air.',
      icon: ICONS.shards,
      ai: { range: [170, 1100], w: 1.4 },
      start(f) {
        f.vx *= 0.3;
        if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.2; f.grav = 0.15; }
      },
      update(f, t) {
        f.keys(shardKeys, t);
        for (const tt of [0.09, 0.16, 0.23]) {
          if (f.at(tt)) {
            const o = f.opp;
            const a = U.clamp(Math.atan2(o.y - 60 - (f.y - 72), Math.abs(o.x - f.x) + 1), -0.35, 0.35) + U.rand(-0.03, 0.03);
            const J = f.pup.J;
            shard(f, J.tip.x, f.y - 72, f.facing * Math.cos(a) * 1300, Math.sin(a) * 1300);
            FX.frostMist(J.tip.x, J.tip.y, 4, 8);
            Au().play('shard');
            f.vx = -f.facing * 60;
          }
        }
        f.pup.fx.bladeGlow = 1;
        if (t >= 0.42) { f.grav = 1; f.pup.fx.bladeGlow = 0; return true; }
      },
    },
    {
      id: 'rupture', name: 'Glacial Rupture', cd: 6, ground: true,
      desc: 'Drive the blade into the earth: a wave of ice spikes tears along the ground.',
      icon: ICONS.rupture,
      ai: { range: [90, 600], w: 1.1, ground: true, cond: (f, o, d, dy) => Math.abs(dy) < 60 },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.keys(ruptKeys, t);
        f.pup.trailOn = t > 0.12 && t < 0.24 ? 'blade' : null;
        if (f.at(0.22)) {
          const J = f.pup.J;
          FX.iceBurst(J.tip.x, f.y - 6, 16, 300);
          FX.ring(J.tip.x, f.y, { r0: 10, r1: 110, life: 0.3, color: ICE, w: 5, flat: 0.25 });
          FX.decal(J.tip.x + f.facing * 40, f.y, 70, 'frost', 5);
          Au().play('freeze');
          m.cam.shake(7);
          m.addEnt(new SpikeWave(f, f.x + f.facing * 70, f.facing, m));
        }
        if (t >= 0.6) return true;
      },
    },
    {
      id: 'prison', name: 'Cryo Prison', cd: 8.5,
      desc: 'Release a homing orb of absolute cold. It freezes the foe solid — strike the ice to SHATTER it for bonus damage.',
      icon: ICONS.prison,
      ai: { range: [200, 900], w: 0.9 },
      start(f) { f.vx *= 0.2; if (!f.onGround) f.grav = 0.2; },
      update(f, t, dt, m) {
        f.keys(palmKeys, t);
        if (t < 0.15) {
          const J = f.pup.J;
          const a = Math.random() * TAU;
          FX.add({ type: 'frost', x: J.hB.x + Math.cos(a) * 40, y: J.hB.y + Math.sin(a) * 40, vx: -Math.cos(a) * 260, vy: -Math.sin(a) * 260, life: 0.15, size: 9, size1: 2 });
        }
        if (f.at(0.17)) {
          const J = f.pup.J;
          f.proj({
            x: J.hB.x + f.facing * 14, y: J.hB.y, vx: f.facing * 640, vy: 0, r: 22, life: 1.7, homing: 1.7, target: f.opp,
            dmg: 32, freeze: 1.35, kb: [60, 0], stun: 0.3, element: 'ice', layer: 'front',
            onUpdate(p) {
              for (let i = 0; i < 2; i++) {
                const a = p.t * 12 + i * Math.PI;
                FX.add({ type: 'frost', x: p.x + Math.cos(a) * 26, y: p.y + Math.sin(a) * 26, vx: -p.vx * 0.1, life: 0.3, size: 7, size1: 1 });
              }
              if (Math.random() < 0.4) FX.add({ type: 'flake', x: p.x + U.rand(-20, 20), y: p.y + U.rand(-20, 20), vx: -p.vx * 0.2, vy: U.rand(-30, 30), life: 0.6, size: 1.8, color: '255,255,255', add: false });
            },
            render(ctx, p) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = 0.85;
              ctx.drawImage(SL.glow('110,190,255', true), p.x - 60, p.y - 60, 120, 120);
              ctx.globalCompositeOperation = 'source-over';
              ctx.globalAlpha = 1;
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(p.t * 4);
              ctx.strokeStyle = '#ffffff';
              ctx.fillStyle = '#ffffff';
              ICONS.flake(ctx, 44);
              ctx.restore();
            },
            onDie(p) { FX.iceBurst(p.x, p.y, 18, 320); Au().play('shatter', 0.5); },
          });
          Au().play('freeze');
          m.cam.shake(3);
        }
        if (t >= 0.46) { f.grav = 1; return true; }
      },
    },
    {
      id: 'mirror', name: 'Mirror Step', cd: 6.5,
      desc: 'Leave an ice clone that explodes, blink behind the foe and cut upward with a rising iaido slash.',
      icon: ICONS.mirror,
      ai: { range: [0, 1400], w: 0.9, cond: (f, o) => o.state !== 'ko' },
      start(f, m) {
        m.addEnt(new IceClone(f));
        f.inv = 0.4;
        f.passThrough = true;
        f.pup.alpha = 0;
        f.vx = 0;
        f.vy = 0;
        f.grav = 0;
        Au().play('teleport');
        FX.iceBurst(f.x, f.y - 55, 10, 260);
      },
      update(f, t, dt, m) {
        if (t < 0.12) { f.vx = 0; f.vy = 0; return false; }
        if (f.at(0.12)) {
          const o = f.opp, W = m.arena.width;
          let nx = o.x - o.facing * 72;
          if (nx < 40 || nx > W - 40) nx = o.x + o.facing * 72;
          f.x = U.clamp(nx, 30, W - 30);
          f.y = o.y;
          f.onGround = o.onGround;
          f.plat = o.plat;
          f.vy = 0;
          f.facing = o.x >= f.x ? 1 : -1;
          f.pup.alpha = 1;
          f.pup.resetRoot = true;
          FX.iceBurst(f.x, f.y - 55, 14, 300);
          FX.ring(f.x, f.y - 55, { r0: 60, r1: 8, life: 0.2, color: ICE, w: 4 });
          Au().play('teleport');
          f.ghost(0.25);
        }
        f.grav = f.onGround ? 1 : 0.25;
        f.keys(iaiKeys, t - 0.12);
        f.pup.trailOn = t > 0.17 && t < 0.3 ? 'blade' : null;
        if (f.at(0.2)) {
          f.hitbox({ ox: 42, oy: -72, hw: 52, hh: 50, life: 0.1, dmg: 58, kb: [260, -840], launch: true, chill: 1.8, heavy: true, spin: 6 });
          FX.slash(f.x + f.facing * 20, f.y - 70, { r: 80, a0: 1.3, a1: -1.6, dir: f.facing, color: ICE, w: 22, life: 0.3 });
          Au().play('slash');
        }
        if (t >= 0.55) { f.passThrough = false; return true; }
        return false;
      },
      cancel(f) { f.pup.alpha = 1; f.passThrough = false; },
    },
    {
      id: 'hail', name: 'Hailstorm Requiem', cd: 10,
      desc: 'Raise the blade to the sky: a storm cloud follows the foe and rains icicles.',
      icon: ICONS.hail,
      ai: { range: [0, 1500], w: 0.8 },
      start(f) { f.vx = 0; if (!f.onGround) f.grav = 0.3; },
      update(f, t, dt, m) {
        f.keys(skyKeys, t);
        f.pup.fx.bladeGlow = 2;
        if (t > 0.15 && t < 0.4) {
          const J = f.pup.J;
          FX.add({ type: 'frost', x: J.tip.x + U.rand(-4, 4), y: J.tip.y, vy: -700, life: 0.4, size: 12, size1: 3 });
        }
        if (f.at(0.26)) {
          m.addEnt(new Hailstorm(f, m));
          Au().play('freeze');
          FX.ring(f.pup.J.tip.x, f.pup.J.tip.y, { r0: 5, r1: 70, life: 0.3, color: ICE, w: 4 });
        }
        if (t >= 0.52) { f.grav = 1; f.pup.fx.bladeGlow = 0; return true; }
      },
    },
  ];

  // ---------------- ultimate: ABSOLUTE ZERO ----------------
  const ultimate = {
    name: 'Absolute Zero',
    kanji: '絶対零度',
    desc: 'Freeze the entire arena and stop time itself, then cut the frozen foe a thousand ways. Once per match, at 50% HP or lower.',
    icon: ICONS.flake,
    start(c) {
      c.d = { last: -1 };
      Au().play('freeze');
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const W = m.arena.width;
      if (t < 0.6) {
        f.pose(K.ultRaise, 18);
        f.pup.fx.bladeGlow = 1 + t * 3;
        m.focus = { x: f.x, y: f.y - 80, z: 1.45, k: 6 };
        m.gradeT.dark = 0.45;
        for (let i = 0; i < 3; i++) {
          const a = Math.random() * TAU, r = U.rand(80, 160);
          FX.add({ type: 'frost', x: f.x + Math.cos(a) * r, y: f.y - 70 + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, life: 0.25, size: 12, size1: 3 });
        }
        return false;
      }
      if (!d.planted) {
        d.planted = true;
        f.pup.snap(K.ultPlant);
        Au().play('boom', 0.6);
        Au().play('freeze');
        m.flash('210,245,255', 0.7);
        m.cam.shake(12);
        m.addEnt(new FreezeWave(f.x, f.onGround ? f.y : 0));
        FX.ring(f.x, f.y, { r0: 20, r1: 600, life: 0.6, color: '220,248,255', w: 8, flat: 0.2 });
        FX.decal(f.x, f.y, 300, 'frost', 12);
        m.grade.tint = '150,210,255';
        m.gradeT.tintA = 0.45;
        m.gradeT.sat = 0.4;
        m.gradeT.dark = 0.2;
      }
      if (!d.frozen) {
        f.pose(K.ultPlant, 30);
        m.focus = { x: (f.x + o.x) / 2, y: -220, z: 0.8, k: 5 };
        const reach = (t - 0.6) * 2600;
        if (reach >= Math.abs(o.x - f.x) || t > 1.3) {
          d.frozen = true;
          d.ft = t;
          o.setState('ultVictim', true);
          o.vx = o.vy = 0;
          d.crystal = m.addEnt(new BigCrystal(o));
          FX.iceBurst(o.x, o.y - 60, 30, 420, 1.2);
          Au().play('shatter', 0.8);
          Au().play('freeze');
          m.ultHit(c, 10, { stop: 0.05, shake: 10, sfx: 'ice' });
        }
        return false;
      }
      const ft = t - d.ft;
      if (ft < 0.35) {
        f.pose(K.ultPlant, 30);
        m.focus = { x: o.x, y: o.y - 90, z: 1.25, k: 5 };
        return false;
      }
      if (!d.vanish) {
        d.vanish = true;
        FX.iceBurst(f.x, f.y - 55, 20, 300);
        f.pup.alpha = 0;
        Au().play('teleport');
        m.gradeT.sat = 1;
        m.gradeT.tintA = 0.7;
        m.gradeT.dark = 0.25;
        m.flash('255,255,255', 0.5);
        m.announce('TIME  FREEZE', { size: 54, life: 1.3, y: 140, grad: [[0, '#ffffff'], [1, '#8fdcff']] });
      }
      const fl = ft - 0.35;
      if (fl < 1.4) {
        const i = Math.floor(fl / 0.17);
        if (i !== d.last && i < 8) {
          d.last = i;
          const ang = -Math.PI / 2 + i * 2.4;
          const cx = o.x, cy = o.y - 70;
          f.x = U.clamp(cx + Math.cos(ang) * 110, 30, W - 30);
          f.y = cy + Math.sin(ang) * 80 + 52;
          f.onGround = false;
          f.facing = cx >= f.x ? 1 : -1;
          f.pup.place(f.x, f.y, f.facing, false);
          f.pup.snap(i % 2 ? K.flurryA : K.flurryB);
          f.pup.set(i % 2 ? K.flurryB : K.flurryA, 40);
          f.pup.resetRoot = true;
          f.pup.alpha = 1;
          f.pup.trailOn = 'blade';
          f.ghost(0.12);
          const tilt = ang + Math.PI / 2 + U.rand(-0.4, 0.4);
          FX.slash(cx, cy, { r: 120, a0: -1.2, a1: 1.2, dir: 1, tilt, color: ICE, w: 20, life: 0.35 });
          d.crystal.cuts.push(tilt);
          FX.iceBurst(cx + U.rand(-30, 30), cy + U.rand(-40, 40), 6, 240, 0.7);
          m.ultHit(c, 15, { stop: 0.02, shake: 8, sfx: 'slash' });
        }
        f.pup.alpha = U.damp(f.pup.alpha, 0.25, 10, dt);
        m.focus = { x: o.x, y: o.y - 80, z: 1.4, k: 8 };
        m.cam.rot = Math.sin(t * 2.3) * 0.035;
        return false;
      }
      if (!d.sheath) {
        d.sheath = true;
        d.st = t;
        const side = o.x < W / 2 ? 1 : -1;
        f.x = U.clamp(o.x + side * 190, 40, W - 40);
        f.y = o.y;
        f.onGround = o.onGround;
        f.facing = side;
        f.pup.alpha = 1;
        f.pup.resetRoot = true;
        f.pup.snap(K.sheath);
        f.pup.trailOn = null;
        FX.iceBurst(f.x, f.y - 55, 12, 220);
        Au().play('teleport');
        m.focus = { x: (f.x + o.x) / 2, y: o.y - 90, z: 1.15, k: 4 };
      }
      if (t - d.st < 0.75) {
        f.pose(K.sheath, 8);
        f.pup.fx.bladeGlow = 0;
        f.pup.bladeA = U.damp(f.pup.bladeA, 0.15, 5, dt);
        return false;
      }
      if (!d.fin) {
        d.fin = true;
        d.finT = t;
        Au().play('block');
        Au().play('shatter', 1.3);
        Au().play('boom', 0.9);
        d.crystal.on = false;
        m.ultFinish(c, 190, U.sign(o.x - f.x) * 650, -950);
        m.impact(o.x, o.y - 70, 0.15);
        m.flash('235,250,255', 0.95);
        FX.iceBurst(o.x, o.y - 90, 90, 900, 2);
        FX.ring(o.x, o.y - 80, { r0: 20, r1: 380, life: 0.55, color: '220,248,255', w: 12 });
        FX.ring(o.x, o.y, { r0: 20, r1: 420, life: 0.6, color: ICE, w: 8, flat: 0.2 });
        m.gradeT.sat = 0;
        m.gradeT.tintA = 0;
        m.gradeT.dark = 0;
        m.speed(0.45, o.x, o.y - 70, '#e6fbff');
        m.cam.rot = 0;
      }
      f.pup.bladeA = U.damp(f.pup.bladeA, 1, 4, dt);
      f.pose(K.victory, 8);
      return t - d.finT > 1.0;
    },
  };

  // ---------------- basic combo ----------------
  const slashFx = (a0, a1, r) => function (f, t) {
    if (f.at(0.05)) {
      FX.slash(f.x + f.facing * 26, f.y - 72, { r: r || 64, a0, a1, dir: f.facing, color: ICE, w: 16, life: 0.24 });
      Au().play('slash');
    }
  };
  const combo = [
    {
      dur: 0.28, cancel: 0.14, lunge: 150, trail: 'blade', trailT: [0.0, 0.12],
      keys: [[0, K.s1a], [0.07, K.s1b, U.ease.out], [0.16, K.s1b], [0.28, K.idle]],
      hits: [{ t: 0.05, life: 0.07, ox: 52, oy: -72, hw: 42, hh: 36, dmg: 24, kb: [150, -30], stun: 0.32 }],
      fx: slashFx(-1.7, 0.9),
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 150, trail: 'blade', trailT: [0.0, 0.13],
      keys: [[0, K.s1b], [0.08, K.s2b, U.ease.out], [0.18, K.s2b], [0.3, K.idle]],
      hits: [{ t: 0.06, life: 0.07, ox: 50, oy: -76, hw: 42, hh: 38, dmg: 25, kb: [200, -60], stun: 0.34 }],
      fx: slashFx(1.0, -1.5),
    },
    {
      dur: 0.52, cancel: 0.36, lunge: 240, trail: 'blade', trailT: [0.06, 0.32],
      keys: [[0, K.s3a], [0.08, K.s3a], [0.2, K.s3b], [0.32, K.s3c], [0.52, K.s3d]],
      hits: [{ t: 0.16, life: 0.12, ox: 44, oy: -70, hw: 58, hh: 58, dmg: 40, kb: [380, -720], launch: true, chill: 1.5, heavy: true, spin: 7 }],
      fx(f, t) {
        if (f.at(0.1)) {
          FX.slash(f.x + f.facing * 30, f.y - 70, { r: 78, a0: -Math.PI * 0.9, a1: Math.PI * 1.05, dir: f.facing, color: ICE, w: 20, life: 0.32 });
          Au().play('slash');
        }
        if (t > 0.1 && t < 0.32) FX.frostMist(f.pup.J.tip.x, f.pup.J.tip.y, 1, 4);
      },
    },
  ];
  const air = {
    dur: 0.38, cancel: 0.28, grav: 0.5, trail: 'blade', trailT: [0.02, 0.26],
    keys: [[0, K.airA], [0.06, K.airA], [0.26, K.airB], [0.38, PO.fall]],
    hits: [{ t: 0.1, life: 0.14, ox: 22, oy: -62, hw: 54, hh: 54, dmg: 30, kb: [270, -260], stun: 0.35, chill: 1.2 }],
    fx(f) {
      if (f.at(0.08)) {
        FX.slash(f.x + f.facing * 10, f.y - 62, { r: 70, a0: -Math.PI, a1: Math.PI, dir: f.facing, color: ICE, w: 16, life: 0.26 });
        Au().play('slash');
      }
    },
  };

  const introKeys = [[0, K.introA], [0.3, K.introA], [0.5, K.introB], [0.7, K.introC, U.ease.out], [1.0, K.introC], [1.3, K.idle]];

  const CRYONYX = {
    id: 'cryonyx',
    name: 'CRYONYX',
    title: 'The Frozen Edge',
    kanji: '氷',
    element: 'ice',
    elementRGB: '120,205,255',
    ghostColor: 'rgb(110,200,255)',
    trailRGB: '120,210,255',
    trailCore: '240,252,255',
    bio: 'A silent swordsman from the Frozen North who speaks only through his blade. He entered the tournament for one reason — the Heart of Legends.',
    style: { body: '#0a1628', bodyBack: '#142645', rim: '#86ddff', rimBack: '#3f7fb2', eye: '#f0fdff', eyeRGB: '170,235,255', glowRGB: '90,180,255', width: 5.0 },
    colors: { main: '#3fa9ff', light: '#c4f2ff', dark: '#0b2a6b' },
    stats: { hp: 1000, speed: 400, jump: 980 },
    scarf: { n: 13, seg: 8, w: 7, c1: '#e8fbff', c2: 'rgba(90,170,255,0.2)', rim: 'rgba(10,40,90,0.6)', lift: 0.55 },
    blade: { len: 54, ang: 1.35 },
    ai: { range: [190, 480], abilityRate: 1.15, retreat: 0.55 },
    bounce: 4,
    poses: { idle: K.idle, block: K.block, cutin: K.cutin, charge: K.ultRaise, portrait: K.portrait, runArms: [-0.6, 0.6, 0.3, 1.6] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      back(ctx, pup, J, alpha) { if (pup.scarf) pup.scarf.draw(ctx, J.s, alpha); },
      hair(ctx, pup, J, alpha) { SL.drawCrystalHair(ctx, pup, J, alpha); },
      weapon(ctx, pup, J, alpha) { SL.drawIceBlade(ctx, pup, J, alpha); },
    },
    ambient(f, dt) {
      const p = f.pup, J = p.J;
      if (f.state !== 'intro' && f.state !== 'ult' && p.bladeA < 1) p.bladeA = Math.min(1, p.bladeA + dt * 3);
      if (Math.random() < dt * 8 && p.bladeA > 0.5) FX.add({ type: 'frost', x: U.lerp(J.hF.x, J.tip.x, Math.random()), y: U.lerp(J.hF.y, J.tip.y, Math.random()), vy: U.rand(-30, 10), life: 0.5, size: 5, size1: 1 });
      if (Math.random() < dt * 3) FX.add({ type: 'flake', x: J.head.x + U.rand(-20, 20), y: J.head.y + U.rand(-20, 0), vx: -f.facing * 30, vy: 20, life: 1.2, size: 1.5, color: '230,248,255', add: false });
    },
    dashFx(f) { FX.iceBurst(f.x, f.y - 50, 8, 200, 0.6); },
    dashTrail(f) { FX.add({ type: 'frost', x: f.x + U.rand(-15, 15), y: f.y - U.rand(20, 100), vx: -f.d.dir * 150, life: 0.3, size: 10, size1: 2 }); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      f.pup.bladeA = U.clamp((t - 0.35) / 0.25, 0, 1);
      if (t > 0.3 && t < 0.6) FX.frostMist(f.pup.J.hF.x, f.pup.J.hF.y, 2, 10);
      if (f.at(0.55)) {
        FX.slash(f.x + f.facing * 20, f.y - 72, { r: 70, a0: 2.2, a1: -0.4, dir: f.facing, color: ICE, w: 18, life: 0.35 });
        FX.iceBurst(f.pup.J.tip.x, f.pup.J.tip.y, 12, 260);
        Au().play('slash');
        Au().play('ice');
      }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.4 ? K.idle : K.victory);
      tmp[1] += Math.sin(t * 1.5) * 0.04;
      if (f.at(0.4)) { Au().play('block'); FX.frostMist(f.x, f.y - 60, 14, 40); }
      if (Math.random() < 0.3) FX.add({ type: 'flake', x: f.x + U.rand(-120, 120), y: f.y - U.rand(150, 260), vx: U.rand(-20, 20), vy: U.rand(40, 90), life: 3, size: U.rand(1.5, 3), color: '235,248,255', add: false });
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(CRYONYX);
  SL.IceKit = { drawCrystal, shard };
})();
