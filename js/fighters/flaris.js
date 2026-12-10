/* =====================================================================
   FLARIS — The Blazing Fist (fire)
   A hot-blooded martial artist. Rushdown brawler with fists of flame.
   HEAT: every hit he lands (and every hit he shrugs off) stokes his fire.
   The hotter he runs the harder and faster he fights; at full Heat he goes
   BLAZING for a few seconds, and every special comes out bigger.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;

  // ---------------- HEAT ----------------
  const BLAZE_T = 7;
  /** overall damage scale (his moves were tuned when he had far less health) */
  const KIT = 0.53;
  /** stoke his fire; a full gauge sets him BLAZING */
  function addHeat(f, n) {
    if (!f.m || f.blaze > 0 || f.state === 'ko') return;
    f.heat = Math.min(100, (f.heat || 0) + n);
    if (f.heat >= 100) ignite(f);
  }
  function ignite(f) {
    f.blaze = BLAZE_T; f.heat = 100;
    FX.text(f.x, f.y - 190, 'BLAZING!', '#ff9a1f', 46);
    FX.fireBurst(f.x, f.y - 60, 40, 480, 1.3);
    FX.ring(f.x, f.y - 60, { r0: 20, r1: 190, life: 0.4, color: '255,170,60', w: 8 });
    FX.light(f.x, f.y - 60, 300, '255,120,40', 0.5, 0.6);
    Au().play('fire'); Au().play('boom', 0.4);
    if (f.m.cam) f.m.cam.shake(8);
  }
  /** is this special the BLAZING version? (decided when it starts) */
  const ex = (f) => f.blaze > 0;

  // ---------------- poses ----------------
  const K = {
    idle: P(0.16, -0.06, 1.05, 1.75, 0.55, 2.0, 0.42, -0.6, -0.36, -0.3),
    jab0: P(0.12, -0.05, 0.75, 2.2, 0.55, 2.0, 0.45, -0.6, -0.38, -0.3),
    jab1: P(0.34, -0.12, 1.62, 0.04, 0.45, 2.05, 0.66, -0.5, -0.52, -0.12),
    cross0: P(0.2, -0.08, 1.1, 1.8, 0.25, 2.3, 0.45, -0.6, -0.4, -0.3),
    cross1: P(0.5, -0.18, 0.6, 1.9, 1.6, 0.05, 0.75, -0.55, -0.7, -0.05),
    kickA: P(-0.05, 0.0, 0.5, 1.5, 1.2, 1.4, 1.5, -2.2, -0.15, -0.15),
    kickB: P(-0.45, 0.2, -0.6, 0.9, 1.4, 1.0, 1.82, -0.05, -0.08, -0.12),
    kickC: P(0.0, 0, 0.6, 1.6, 0.8, 1.6, 0.9, -1.4, -0.3, -0.2),
    airK0: P(-0.2, 0, 2.4, 0.4, -0.8, 0.5, 2.6, -0.1, 0.4, -1.4),
    airK1: P(0.4, 0.2, 0.3, 0.4, -1.0, 0.5, 0.9, -0.1, -0.3, -1.0),
    ember0: P(0.05, 0.1, -0.4, 1.9, -0.6, 2.0, 0.5, -0.6, -0.4, -0.3),
    ember1: P(0.35, -0.1, 1.6, 0.0, 1.5, 0.1, 0.7, -0.4, -0.6, -0.1),
    rushA: P(0.7, -0.4, -0.6, 0.6, -0.9, 0.6, 1.3, -2.1, -0.4, -1.4),
    rushB: P(1.0, -0.8, 1.55, 0.0, -1.3, 0.3, 1.2, -1.4, -0.9, -0.3),
    knee: P(-0.1, -0.1, 2.2, 0.6, -0.6, 0.8, 1.9, -2.4, -0.2, -0.3),
    pillar0: P(-0.2, -0.3, 3.0, 0.2, 0.6, 1.5, 0.4, -0.5, -0.4, -0.3),
    pillar1: P(1.1, 0.3, 0.6, 0.0, -0.5, 0.8, 1.3, -1.9, -0.5, -1.2),
    cyclone: P(0.0, 0.0, 2.0, 0.3, -2.0, 0.3, 1.65, 0.0, -0.3, -0.5),
    meteorAim: P(0.2, 0.3, 2.6, 0.3, -2.4, 0.2, 0.5, -0.1, 0.1, -1.6),
    meteorDive: P(0.6, 0.5, -0.5, 0.2, -1.0, 0.2, 0.6, 0.0, -0.4, -1.3),
    tuck: P(0.5, 0.2, 1.2, 1.6, 0.8, 1.8, 1.6, -2.4, 1.3, -2.3),
    victory: P(-0.05, -0.35, 3.0, 0.05, 0.3, 2.3, 0.3, -0.25, -0.3, -0.15),
    introA: P(0.02, 0.05, 0.15, 0.2, -0.15, 0.2, 0.12, -0.08, -0.12, -0.05),
    introB: P(0.05, 0.15, 1.25, 1.65, 1.2, 1.75, 0.3, -0.3, -0.3, -0.2),
    cutin: P(0.15, -0.15, 1.7, 1.3, 0.4, 2.4, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.35, -0.3, 0.7, 0.4, -0.7, 0.4, 1.0, -1.6, -0.4, -1.1),
    ultRise: P(-0.1, -0.3, 2.6, 0.2, -2.6, 0.2, 0.15, -0.3, -0.1, -0.4),
    ultDive: P(1.25, -0.7, 1.6, 0.0, -1.4, 0.2, 1.0, -0.5, 0.5, -0.8),
    airJab: P(0.3, -0.1, 1.62, 0.04, 0.45, 2.05, 1.0, -1.4, 0.2, -1.2),
    airCross: P(0.5, -0.18, 0.6, 1.9, 1.6, 0.05, 1.1, -1.5, 0.1, -1.1),
    upper: P(0.1, -0.45, 2.95, 0.1, 0.0, 1.6, 0.7, -0.8, -0.4, -0.3),
    heroLand: P(0.55, 0.15, 0.25, 0.05, -0.9, 0.9, 1.35, -2.05, -0.15, -1.55),
    portrait: P(0.08, -0.05, 0.35, 2.3, 0.15, 2.3, 0.1, -0.05, -0.1, -0.05),
    walk: null,
  };

  // ---------------- shared FX helpers ----------------
  function fistFlames(f, hand, n) {
    const J = f.pup.J, h = hand === 'B' ? J.hB : J.hF;
    for (let i = 0; i < n; i++) FX.flame(h.x, h.y, 0.9, f.vx * 0.2, -60);
  }

  function fireball(f, x, y, vx, vy, o) {
    o = o || {};
    return f.proj({
      x, y, vx, vy, r: o.r || 13, life: 1.3, dmg: o.dmg || 25, kb: [260, -140], stun: 0.35, burn: 2.2, element: 'fire', sc: o.scale || 1,
      onUpdate(p) {
        FX.add({ type: 'fire', x: p.x + U.rand(-5, 5), y: p.y + U.rand(-5, 5), vx: -p.vx * 0.12 + U.rand(-30, 30), vy: -p.vy * 0.12 - 50, life: U.rand(0.18, 0.34), size: 15 * p.sc, size1: 3 });
        if (Math.random() < 0.3) FX.add({ type: 'ember', x: p.x, y: p.y, vx: U.rand(-80, 80) - p.vx * 0.2, vy: U.rand(-90, 30), life: 0.5, size: 2.5, color: '255,170,60' });
      },
      render(ctx, p) {
        // flat cartoon fireball: teardrop tail + layered discs
        const r = p.r * 1.25, a = Math.atan2(p.vy, p.vx);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(a);
        const wob = Math.sin(p.t * 40) * 0.12;
        ctx.fillStyle = '#e8481a';
        ctx.beginPath();
        ctx.moveTo(-r * (3.2 + wob), 0);
        ctx.quadraticCurveTo(-r * 0.8, -r * 1.4, r, -r * 0.2);
        ctx.arc(0, 0, r * 1.05, -0.2, 0.2 + Math.PI * 0.0, false);
        ctx.quadraticCurveTo(-r * 0.8, r * 1.4, -r * (3.2 + wob), 0);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.05, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#ff9a1f';
        ctx.beginPath();
        ctx.moveTo(-r * 2.1, 0);
        ctx.quadraticCurveTo(-r * 0.6, -r * 0.95, r * 0.4, 0);
        ctx.quadraticCurveTo(-r * 0.6, r * 0.95, -r * 2.1, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.75, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#ffe878';
        ctx.beginPath();
        ctx.arc(r * 0.15, 0, r * 0.42, 0, TAU);
        ctx.fill();
        ctx.restore();
      },
      onDie(p, m, why) {
        FX.fireBurst(p.x, p.y, 14, 220, 0.8);
        FX.light(p.x, p.y, 110, '255,120,40', 0.25);
        if (why === 'ground') FX.decal(p.x, 0, 30, 'scorch', 4);
        Au().play('fire', 0.5);
      },
    });
  }

  function groundFire(m, f, x, y, life) {
    life = life || 2.4;
    const e = {
      kind: 'hazard', layer: 'back', x, y: y || 0, t: 0, life, dead: false,
      update(dt) {
        this.t += dt;
        if (this.t > this.life) { this.dead = true; return; }
        const k = 1 - this.t / this.life;
        if (Math.random() < dt * 26 * k + 0.1) {
          FX.add({ type: 'fire', x: this.x + U.rand(-28, 28), y: this.y - 2, vx: U.rand(-20, 20), vy: U.rand(-170, -70), ay: -120, life: U.rand(0.3, 0.6), size: U.rand(9, 17) * (0.4 + 0.6 * k), size1: 2, layer: 0 });
        }
      },
      draw(ctx) {
        const k = 1 - this.t / this.life;
        // flat licking flames along the floor
        ctx.globalAlpha = Math.min(1, k * 1.6);
        const cols = ['#e8481a', '#ff9a1f', '#ffe878'];
        for (let L = 0; L < 3; L++) {
          ctx.fillStyle = cols[L];
          const sc = 1 - L * 0.3;
          ctx.beginPath();
          ctx.moveTo(this.x - 40 * sc, this.y);
          for (let i = 0; i <= 6; i++) {
            const fx = this.x - 40 * sc + (i / 6) * 80 * sc;
            const h = (14 + 10 * Math.sin(this.t * 16 + i * 1.7 + L)) * sc * (0.4 + 0.6 * k);
            ctx.lineTo(fx - 4 * sc, this.y - h);
            ctx.lineTo(fx + 4 * sc, this.y - h * 0.35);
          }
          ctx.lineTo(this.x + 40 * sc, this.y);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      },
    };
    m.addEnt(e);
    m.addHitbox({ owner: f, x, y: (y || 0) - 22, hw: 34, hh: 22, life, multi: 0.5, dmg: 6, kb: [0, 0], chip: true, burn: 1.5, element: 'fire', kbDir: 'away' });
  }

  /** phoenix wings drawn around a point (flat layered flame shapes) */
  function wingPath(ctx, L, s) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(L * 0.3 * s, -L * 0.55 * s, L * 0.75 * s, -L * 0.62 * s);
    ctx.lineTo(L * s, -L * 0.5 * s);
    const f = [[0.9, -0.22], [0.86, -0.38], [0.76, -0.06], [0.68, -0.24], [0.58, 0.08], [0.5, -0.12], [0.38, 0.14], [0.28, -0.02], [0.12, 0.16]];
    for (const p of f) ctx.lineTo(L * p[0] * s, L * p[1] * s);
    ctx.closePath();
  }
  function drawWings(ctx, x, y, L, flap, alpha, sweep) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    // tail plumes (behind the wings)
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = i ? '#e8481a' : '#ff9a1f';
      ctx.lineWidth = L * 0.06;
      ctx.beginPath();
      ctx.moveTo(0, L * 0.1);
      ctx.quadraticCurveTo(i * L * 0.25 + Math.sin(flap * 3 + i) * 10, L * 0.5, i * L * 0.18, L * 0.95);
      ctx.stroke();
    }
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate(-flap - sweep * 0.9);
      ctx.fillStyle = '#e8481a';
      wingPath(ctx, L, 1);
      ctx.fill();
      ctx.fillStyle = '#ff9a1f';
      wingPath(ctx, L, 0.72);
      ctx.fill();
      ctx.fillStyle = '#ffe878';
      wingPath(ctx, L, 0.42);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------------- icons (drawn at origin, fill/stroke already set) ----------------
  function flame(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.quadraticCurveTo(x + w, y - h * 0.3, x + w * 0.6, y);
    ctx.quadraticCurveTo(x, y + w * 0.6, x - w * 0.6, y);
    ctx.quadraticCurveTo(x - w, y - h * 0.3, x, y - h);
    ctx.fill();
  }
  const ICONS = {
    ember(ctx, s) {
      [[-0.3, 0.25, 0.12], [0.0, 0.0, 0.15], [0.3, -0.25, 0.12]].forEach(function (c) {
        ctx.beginPath(); ctx.arc(c[0] * s, c[1] * s, c[2] * s, 0, TAU); ctx.fill();
        ctx.beginPath();
        ctx.moveTo((c[0] - 0.05) * s, (c[1] - c[2]) * s);
        ctx.lineTo((c[0] - 0.36) * s, (c[1] + 0.12) * s);
        ctx.lineTo((c[0] - 0.02) * s, (c[1] + c[2]) * s);
        ctx.fill();
      });
    },
    rush(ctx, s) {
      ctx.beginPath();
      ctx.moveTo(0.45 * s, 0); ctx.lineTo(0.05 * s, -0.32 * s); ctx.lineTo(0.05 * s, -0.12 * s); ctx.lineTo(-0.2 * s, -0.12 * s);
      ctx.lineTo(-0.2 * s, 0.12 * s); ctx.lineTo(0.05 * s, 0.12 * s); ctx.lineTo(0.05 * s, 0.32 * s);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-0.48 * s, -0.08 * s, 0.18 * s, 0.05 * s);
      ctx.fillRect(-0.5 * s, 0.04 * s, 0.22 * s, 0.05 * s);
    },
    pillar(ctx, s) {
      flame(ctx, 0, 0.42 * s, 0.26 * s, 0.9 * s);
      ctx.fillRect(-0.45 * s, 0.38 * s, 0.9 * s, 0.07 * s);
    },
    cyclone(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      ctx.beginPath();
      for (let i = 0; i < 40; i++) {
        const a = i * 0.45, r = (0.05 + i * 0.011) * s;
        const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.5 + (0.3 - i * 0.017) * s;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    },
    meteor(ctx, s) {
      ctx.beginPath(); ctx.arc(0.2 * s, 0.2 * s, 0.17 * s, 0, TAU); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0.08 * s, 0.07 * s); ctx.lineTo(-0.45 * s, -0.45 * s); ctx.lineTo(0.33 * s, 0.08 * s);
      ctx.fill();
    },
    phoenix(ctx, s) {
      ctx.beginPath();
      ctx.moveTo(0, 0.1 * s);
      ctx.quadraticCurveTo(-0.25 * s, -0.4 * s, -0.5 * s, -0.35 * s);
      ctx.lineTo(-0.3 * s, -0.05 * s); ctx.lineTo(-0.42 * s, 0.0);
      ctx.quadraticCurveTo(-0.15 * s, 0.05 * s, 0, 0.45 * s);
      ctx.quadraticCurveTo(0.15 * s, 0.05 * s, 0.42 * s, 0.0);
      ctx.lineTo(0.3 * s, -0.05 * s); ctx.lineTo(0.5 * s, -0.35 * s);
      ctx.quadraticCurveTo(0.25 * s, -0.4 * s, 0, 0.1 * s);
      ctx.fill();
      ctx.beginPath(); ctx.arc(0, -0.08 * s, 0.08 * s, 0, TAU); ctx.fill();
    },
  };

  // ---------------- abilities ----------------
  const emberKeys = [[0, K.ember0], [0.14, K.ember0], [0.19, K.ember1, U.ease.out], [0.34, K.ember1], [0.44, K.idle]];
  const rushKnee = [[0, K.rushB], [0.08, K.knee, U.ease.out], [0.28, K.idle]];
  const pillarKeys = [[0, K.idle], [0.16, K.pillar0], [0.22, K.pillar1, U.ease.in2], [0.4, K.pillar1], [0.5, K.idle]];

  const abilities = [
    {
      id: 'ember', name: 'Ember Volley', cd: 3.4,
      desc: 'Hurl three blazing fireballs in a spread fan. Works in the air. BLAZING: five bigger ones.',
      icon: ICONS.ember,
      ai: { range: [230, 1100], w: 1.3 },
      start(f) {
        f.d.ex = ex(f);
        f.vx *= 0.3;
        if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.2; f.grav = 0.2; }
      },
      update(f, t, dt, m) {
        f.keys(emberKeys, t);
        if (t < 0.16) {
          const J = f.pup.J;
          for (let i = 0; i < 2; i++) {
            const a = Math.random() * TAU;
            FX.add({ type: 'fire', x: J.hF.x + Math.cos(a) * 40, y: J.hF.y + Math.sin(a) * 40, vx: -Math.cos(a) * 240, vy: -Math.sin(a) * 240, life: 0.16, size: 9, size1: 3 });
          }
        }
        if (f.at(0.17)) {
          const o = f.opp;
          let base = Math.atan2(o.y - 62 - (f.y - 74), Math.abs(o.x - f.x) + 1);
          base = U.clamp(base, -0.45, 0.45);
          for (const da of f.d.ex ? [-0.3, -0.15, 0, 0.15, 0.3] : [-0.17, 0, 0.17]) {
            const a = base + da;
            fireball(f, f.x + f.facing * 42, f.y - 74, f.facing * Math.cos(a) * 1060, Math.sin(a) * 1060, f.d.ex ? { r: 17, scale: 1.35, dmg: 30 } : null);
          }
          Au().play('fireball');
          m.cam.shake(4);
          FX.fireBurst(f.x + f.facing * 40, f.y - 74, 10, 200, 0.7);
          f.vx = -f.facing * 140;
        }
        if (t >= 0.44) { f.grav = 1; return true; }
      },
    },
    {
      id: 'rush', name: 'Phoenix Rush', cd: 5.5,
      desc: 'Rocket forward wreathed in flame, scorching the ground, then a rising knee. BLAZING: twice as far, and the knee launches higher.',
      icon: ICONS.rush,
      ai: { range: [0, 560], w: 1.1, cond: (f, o, d, dy) => Math.abs(dy) < 110 },
      start(f) {
        f.inv = 0.12;
        f.grav = 0;
        f.vy = 0;
        f.d.last = f.x;
        f.d.ex = ex(f);
        f.d.E = f.d.ex ? 0.18 : 0;
        Au().play('charge', 0.3);
      },
      update(f, t, dt, m) {
        if (t < 0.12) {
          f.pose(K.rushA, 40);
          f.vx = U.damp(f.vx, 0, 20, dt);
          fistFlames(f, 'F', 1);
          return false;
        }
        const E = f.d.E;
        if (t < 0.38 + E) {
          if (f.at(0.12)) {
            Au().play('whoosh');
            Au().play('fire');
            f.ghost(0.3);
            f.passThrough = true;
            f.hitbox({ ox: 30, oy: -60, hw: f.d.ex ? 60 : 46, hh: 42, life: 0.26 + E, dmg: 42, kb: [420, -540], launch: true, burn: 2.4, heavy: true, clash: false });
            m.speed(0.2, f.x, f.y - 60, '#ffd9a0');
            FX.ring(f.x, f.y - 60, { r0: 10, r1: 90, life: 0.25, color: '255,160,60', w: 5, flat: 1.5 });
          }
          f.vx = f.facing * 1500;
          f.vy = 0;
          f.pose(K.rushB, 44);
          f.pup.trailOn = 'handF';
          for (let i = 0; i < 4; i++) {
            FX.add({ type: 'fire', x: f.x + U.rand(-30, 30), y: f.y - U.rand(20, 100), vx: -f.facing * U.rand(200, 500), vy: U.rand(-160, -20), ay: -150, life: U.rand(0.25, 0.5), size: U.rand(14, 26), size1: 3 });
          }
          if (f.onGround && Math.abs(f.x - f.d.last) > 70) {
            groundFire(m, f, f.x - f.facing * 20, f.y);
            f.d.last = f.x;
          }
          return false;
        }
        if (f.at(0.38 + E)) {
          f.vx = f.facing * 200;
          if (f.onGround) { f.vy = -640; f.onGround = false; f.plat = null; }
          f.passThrough = false;
          f.grav = 1;
          f.hitbox({ ox: 22, oy: -70, hw: f.d.ex ? 44 : 30, hh: f.d.ex ? 50 : 36, life: 0.14, dmg: f.d.ex ? 36 : 26, kb: [160, f.d.ex ? -1050 : -860], launch: true, burn: 1.5 });
          if (f.d.ex) FX.fireBurst(f.x + f.facing * 20, f.y - 70, 24, 380);
          Au().play('swing');
        }
        f.keys(rushKnee, t - 0.38 - E);
        f.pup.trailOn = 'footF';
        if (t >= 0.66 + E) return true;
      },
      cancel(f) { f.passThrough = false; },
    },
    {
      id: 'pillar', name: 'Inferno Pillar', cd: 7,
      desc: 'Punch the earth: a colossal pillar of fire erupts beneath the foe. BLAZING: three, one after another.',
      icon: ICONS.pillar,
      ai: { range: [170, 1500], w: 1.0 },
      start(f, m) {
        const o = f.opp;
        f.d.tx = U.clamp(o.x + o.vx * 0.35, 60, m.arena.width - 60);
        f.d.ex = ex(f);
        f.vx = 0;
      },
      update(f, t, dt, m) {
        f.keys(pillarKeys, t);
        if (!f.onGround) f.grav = 1.8;
        if (t < 0.18) fistFlames(f, 'F', 2);
        if (f.at(0.22)) {
          const J = f.pup.J;
          FX.fireBurst(J.hF.x, f.y - 6, 18, 260);
          FX.ring(J.hF.x, f.y, { r0: 10, r1: 120, life: 0.3, color: '255,140,40', w: 5, flat: 0.25 });
          FX.dust(J.hF.x, f.y, 8);
          Au().play('boom', 0.45);
          m.cam.shake(8);
          m.addEnt(new Pillar(f, f.d.tx, f.x));
          if (f.d.ex) {
            // the second walks on past the foe, the third comes back behind them
            const W = m.arena.width, dir = U.sign(f.d.tx - f.x) || f.facing;
            m.addEnt(new Pillar(f, U.clamp(f.d.tx + dir * 170, 60, W - 60), f.d.tx, 0.28));
            m.addEnt(new Pillar(f, U.clamp(f.d.tx - dir * 170, 60, W - 60), f.d.tx, 0.56));
          }
        }
        if (t >= 0.5) { f.grav = 1; return true; }
      },
    },
    {
      id: 'cyclone', name: 'Blazing Cyclone', cd: 7.5,
      desc: 'Spin into a roaring fire tornado that drags foes in, then blasts them away. BLAZING: a wider, stronger pull and a bigger blast.',
      icon: ICONS.cyclone,
      ai: { range: [0, 240], w: 1.25 },
      start(f) {
        f.hitbox({ ox: 0, oy: -62, hw: 92, hh: 72, life: 0.98, multi: 0.14, dmg: 8, kb: [70, -60], stun: 0.26, kbDir: 'away', burn: 1, clash: false, flip: false });
        f.armor = 1;
        f.d.spinT = 0;
        f.d.ex = ex(f);
        Au().play('whoosh');
        Au().play('fire');
        if (!f.onGround) f.vy = -220;
      },
      update(f, t, dt, m) {
        const o = f.opp;
        f.d.spinT += dt;
        if (f.d.spinT > 0.065) { f.d.spinT = 0; f.facing *= -1; }
        f.pose(K.cyclone, 70);
        f.pup.trailOn = 'feet';
        const want = f.in.mx ? f.in.mx * 230 : U.sign(o.x - f.x) * 150;
        f.vx = U.damp(f.vx, want, 6, dt);
        f.grav = f.onGround ? 1 : 0.15;
        const dx = f.x - o.x;
        const pull = f.d.ex ? 400 : 280;
        if (Math.abs(dx) < pull && Math.abs(o.y - f.y) < 220 && o.inv <= 0 && o.state !== 'ko' && o.state !== 'block') o.x += U.sign(dx) * (f.d.ex ? 360 : 240) * dt;
        for (let i = 0; i < 5; i++) {
          const a = m.t * 16 + i * 1.256, h = U.rand(0, 150), r = 40 + h * 0.45;
          FX.add({ type: 'fire', x: f.x + Math.cos(a) * r, y: f.y - h, vx: -Math.sin(a) * 300, vy: -120, ay: -100, life: U.rand(0.2, 0.4), size: U.rand(12, 20), size1: 3, layer: Math.sin(a) > 0 ? 1 : 0 });
        }
        if (Math.random() < dt * 10) Au().play('swing', 0.6);
        if (f.at(0.98)) {
          f.hitbox({ ox: 0, oy: -62, hw: f.d.ex ? 160 : 115, hh: f.d.ex ? 110 : 85, life: 0.1, dmg: f.d.ex ? 42 : 30, kb: [640, -580], kbDir: 'away', launch: true, burn: 2.5, heavy: true, clash: false, flip: false });
          FX.fireBurst(f.x, f.y - 60, 46, 520, 1.3);
          FX.ring(f.x, f.y - 60, { r0: 20, r1: 200, life: 0.35, color: '255,170,60', w: 7 });
          m.cam.shake(10);
          Au().play('boom', 0.6);
        }
        if (t >= 1.16) { f.armor = 0; f.face(); return true; }
      },
      cancel(f) { f.armor = 0; },
    },
    {
      id: 'meteor', name: 'Meteor Crash', cd: 9,
      desc: 'Leap into the sky and crash down like a meteor, leaving a blazing crater. BLAZING: a wider crash and walls of fire either side.',
      icon: ICONS.meteor,
      ai: { range: [120, 850], w: 1.0 },
      start(f) {
        f.d.ph = 0;
        f.d.ex = ex(f);
        f.passThrough = true;
      },
      update(f, t, dt, m) {
        const d = f.d;
        if (d.ph === 0) {
          f.pose(PO.crouch, 40);
          if (t >= 0.1 || !f.onGround) {
            d.ph = 1;
            f.vy = f.onGround ? -1450 : -700;
            f.vx = f.facing * 120;
            f.onGround = false;
            f.plat = null;
            Au().play('whoosh');
            FX.dust(f.x, f.y, 10);
            FX.fireBurst(f.x, f.y - 5, 16, 260);
          }
        } else if (d.ph === 1) {
          const tk = SL.copyPose(f._tmp2, K.tuck);
          tk[10] = (t - 0.1) * 16;
          f.pup.set(tk, 60);
          FX.flame(f.x, f.y - 50, 1.2, 0, 100);
          if (f.vy > -120 || t > 0.7) { d.ph = 2; d.t2 = t; f.grav = 0; f.vy = 0; f.vx = 0; Au().play('charge', 0.4); }
        } else if (d.ph === 2) {
          f.pose(K.meteorAim, 30);
          for (let i = 0; i < 3; i++) {
            const a = Math.random() * TAU;
            FX.add({ type: 'fire', x: f.x + Math.cos(a) * 90, y: f.y - 50 + Math.sin(a) * 90, vx: -Math.cos(a) * 420, vy: -Math.sin(a) * 420, life: 0.2, size: 14, size1: 4 });
          }
          if (t - d.t2 > 0.18) {
            const o = f.opp;
            let dx = o.x - f.x, dy = o.y - f.y;
            if (dy < 250) dy = 250;
            const L = Math.hypot(dx, dy);
            d.vx = (dx / L) * 1800;
            d.vy = (dy / L) * 1800;
            d.ph = 3;
            f.face();
            Au().play('fireball');
            f.ghost(1.5);
            f.hitbox({ ox: 10, oy: -30, hw: 42, hh: 42, life: 1.5, dmg: 38, kb: [300, -420], launch: true, burn: 2, heavy: true, clash: false });
          }
        } else if (d.ph === 3) {
          f.vx = d.vx;
          f.vy = d.vy;
          f.grav = 0;
          f.pose(K.meteorDive, 50);
          f.pup.trailOn = 'footF';
          for (let i = 0; i < 6; i++) {
            FX.add({ type: 'fire', x: f.x + U.rand(-25, 25), y: f.y - U.rand(10, 80), vx: -d.vx * 0.25 + U.rand(-60, 60), vy: -d.vy * 0.25, life: U.rand(0.2, 0.4), size: U.rand(18, 34), size1: 4 });
          }
          m.speed(0.05, f.x, f.y, '#ffd9a0');
          if (f.onGround) {
            meteorBlast(f, m);
            d.ph = 4;
            d.t4 = t;
          } else if (t > 2.4) {
            f.grav = 1;
            f.passThrough = false;
            return true;
          }
        } else {
          f.pose(K.heroLand, 30);
          f.vx = U.damp(f.vx, 0, 14, dt);
          if (t - d.t4 > 0.34) { f.passThrough = false; return true; }
        }
        return false;
      },
      cancel(f) { f.passThrough = false; },
    },
  ];

  function meteorBlast(f, m) {
    m.clearHitboxes(f);
    f.vx = 0;
    f.grav = 1;
    const big = f.d.ex;
    f.hitbox({ ox: 0, oy: -40, hw: big ? 240 : 175, hh: 75, life: 0.12, dmg: 68, kb: [660, -720], kbDir: 'away', launch: true, burn: 3, heavy: true, impact: true, clash: false, flip: false });
    if (big) for (const s of [-1, 1]) for (let i = 2; i <= 3; i++) groundFire(m, f, f.x + s * 110 * i, f.y, 3);
    FX.fireBurst(f.x, f.y - 20, 60, 620, 1.5);
    FX.ring(f.x, f.y, { r0: 20, r1: 320, life: 0.45, color: '255,170,60', w: 9, flat: 0.22 });
    FX.ring(f.x, f.y - 40, { r0: 20, r1: 180, life: 0.35, color: '255,240,200', w: 6 });
    FX.debris(f.x, f.y, 16, '255,120,40');
    FX.light(f.x, f.y - 40, 380, '255,110,30', 0.5, 1);
    FX.decal(f.x, f.y, 170, 'scorch', 9);
    groundFire(m, f, f.x - 110, f.y, 2.2);
    groundFire(m, f, f.x + 110, f.y, 2.2);
    m.cam.shake(20);
    m.cam.zoomPunch(0.08);
    m.flash('255,200,120', 0.35);
    Au().play('boom');
  }

  /** Inferno Pillar entity: telegraph circle, then a massive eruption */
  class Pillar {
    constructor(f, x, fromX, delay) {
      this.kind = 'hazard';
      this.f = f;
      this.x = x;
      this.fromX = fromX;
      this.t = -(delay || 0);
      this.layer = 'front';
      this.erupted = false;
      this.dead = false;
    }
    update(dt, m) {
      this.t += dt;
      const t = this.t;
      if (t < 0) return;
      if (t < 0.55) {
        if (Math.random() < dt * 30) FX.add({ type: 'ember', x: this.x + U.rand(-50, 50), y: -4, vx: U.rand(-20, 20), vy: U.rand(-220, -80), life: 0.6, size: 3, color: '255,150,40' });
        // racing crack from Flaris to the target
        const k = Math.min(1, t / 0.3);
        const cx = U.lerp(this.fromX, this.x, k);
        if (k < 1) FX.add({ type: 'fire', x: cx, y: -4, vy: -60, life: 0.3, size: 10, size1: 2, layer: 0 });
      } else if (!this.erupted) {
        this.erupted = true;
        m.addHitbox({ owner: this.f, x: this.x, y: -270, hw: 64, hh: 270, life: 0.32, dmg: 82, kb: [90, -1150], kbDir: 'away', launch: true, burn: 2.6, heavy: true, element: 'fire', spin: 6 });
        Au().play('boom');
        Au().play('fire');
        m.cam.shake(16);
        m.speed(0.25, this.x, -200, '#ffe0b0');
        FX.ring(this.x, 0, { r0: 20, r1: 220, life: 0.4, color: '255,180,60', w: 8, flat: 0.22 });
        FX.light(this.x, -200, 420, '255,110,30', 0.6, 1);
        FX.decal(this.x, 0, 90, 'scorch', 7);
        FX.debris(this.x, 0, 10, '255,120,40');
      } else if (t < 1.35) {
        const k = 1 - (t - 0.55) / 0.8;
        for (let i = 0; i < 9; i++) {
          FX.add({ type: 'fire', x: this.x + U.rand(-55, 55) * (0.5 + k * 0.5), y: U.rand(-30, 0), vx: U.rand(-40, 40), vy: U.rand(-1500, -900) * (0.5 + 0.5 * k), drag: 0.8, life: U.rand(0.35, 0.55), size: U.rand(24, 44) * (0.5 + k * 0.5), size1: 8 });
        }
      }
      if (t > 1.6) this.dead = true;
    }
    draw(ctx, m) {
      const t = this.t;
      if (t < 0) return;
      ctx.globalCompositeOperation = 'source-over';
      if (t < 0.55) {
        // warning: dashed ink ellipse + flickering orange marker
        const pulse = 0.6 + 0.4 * Math.sin(t * 40);
        const rw = 70 * Math.min(1, t * 4);
        ctx.fillStyle = 'rgba(242,106,27,' + 0.35 * pulse + ')';
        ctx.beginPath();
        ctx.ellipse(this.x, 4, rw, 12, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#e8481a';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -t * 60;
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (t < 1.4) {
        const k = U.clamp(1 - (t - 0.55) / 0.85, 0, 1);
        const w = 70 * k + 10, h = 640 * Math.min(1, (t - 0.55) * 8);
        const cols = ['#e8481a', '#ff9a1f', '#ffe878'];
        for (let L = 0; L < 3; L++) {
          const ww = w * (1 - L * 0.32);
          ctx.fillStyle = cols[L];
          ctx.beginPath();
          ctx.moveTo(this.x - ww, 0);
          for (let i = 0; i <= 8; i++) {
            const yy = -(i / 8) * h;
            ctx.lineTo(this.x - ww + Math.sin(t * 30 + i * 1.3 + L) * 6, yy);
          }
          ctx.lineTo(this.x + ww + Math.sin(t * 28 + L) * 6, -h);
          for (let i = 8; i >= 0; i--) {
            const yy = -(i / 8) * h;
            ctx.lineTo(this.x + ww + Math.sin(t * 30 + i * 1.7 + L) * 6, yy);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  /** Phoenix wings aura used by the ultimate */
  class PhoenixAura {
    constructor(f) { this.f = f; this.t = 0; this.a = 0; this.span = 0; this.sweep = 0; this.layer = 'back'; this.dead = false; this.kind = 'fx'; }
    update(dt) {
      this.t += dt;
      this.a = U.damp(this.a, this.on ? 1 : 0, 6, dt);
      if (!this.on && this.a < 0.02 && this.t > 0.5) this.dead = true;
    }
    draw(ctx) {
      if (this.a < 0.02) return;
      const f = this.f, c = f.pup.J;
      const cx = (c.hip.x + c.neck.x) / 2, cy = (c.hip.y + c.neck.y) / 2;
      drawWings(ctx, cx, cy, this.span, Math.sin(this.t * 9) * 0.18, this.a, this.sweep);
    }
  }
  class PhoenixBurst {
    constructor(x, y) { this.x = x; this.y = y; this.t = 0; this.layer = 'front'; this.dead = false; this.kind = 'fx'; }
    update(dt) { this.t += dt; if (this.t > 1) this.dead = true; }
    draw(ctx) {
      const k = this.t;
      drawWings(ctx, this.x, this.y - 30, 260 + k * 260, -0.3 + k * 0.4, (1 - k) * 0.9, 0);
    }
  }

  // ---------------- ultimate ----------------
  const ultimate = {
    name: 'Phoenix Ascension',
    kanji: '鳳凰天翔',
    desc: 'Become the phoenix: soar, dive, unleash a burning flurry and detonate. Once per match, at 50% HP or lower.',
    icon: ICONS.phoenix,
    start(c, m) {
      const f = c.f;
      c.d = { sx: f.x, sy: f.y, punch: 0, lastHit: 0 };
      f.grav = 0;
      Au().play('charge');
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const W = m.arena.width;
      if (t < 0.55) {
        f.pose(K.charge, 20);
        m.focus = { x: f.x, y: f.y - 80, z: 1.3, k: 6 };
        m.gradeT.dark = 0.55;
        for (let i = 0; i < 4; i++) {
          const a = Math.random() * TAU, r = U.rand(90, 170);
          FX.add({ type: 'fire', x: f.x + Math.cos(a) * r, y: f.y - 60 + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, life: 0.25, size: 16, size1: 4 });
        }
        if (Math.random() < dt * 20) FX.add({ type: 'fire', x: f.x + U.rand(-60, 60), y: f.y - 2, vy: -300, life: 0.4, size: 14, size1: 2, layer: 0 });
        return false;
      }
      if (t < 1.25) {
        if (!d.rise) {
          d.rise = true;
          d.aura = m.addEnt(new PhoenixAura(f));
          d.aura.on = true;
          Au().play('whoosh');
          Au().play('fire');
          FX.fireBurst(f.x, f.y - 10, 50, 500, 1.4);
          FX.ring(f.x, f.y, { r0: 20, r1: 260, life: 0.5, color: '255,170,60', w: 8, flat: 0.25 });
          FX.decal(f.x, f.y, 140, 'scorch', 10);
          m.cam.shake(14);
        }
        const k = (t - 0.55) / 0.7;
        f.x = d.sx;
        f.y = d.sy - 560 * U.ease.out(k);
        f.onGround = false;
        f.pose(K.ultRise, 18);
        d.aura.span = 40 + 150 * U.ease.out(k);
        d.aura.sweep = 0;
        for (let i = 0; i < 6; i++) FX.add({ type: 'fire', x: f.x + U.rand(-30, 30), y: f.y + U.rand(-20, 40), vx: U.rand(-60, 60), vy: U.rand(200, 600), life: U.rand(0.3, 0.6), size: U.rand(18, 30), size1: 4 });
        m.focus = { x: f.x, y: f.y - 40, z: 0.95, k: 7 };
        return false;
      }
      if (t < 1.6) {
        if (!d.apex) {
          d.apex = true;
          Au().play('screech');
          m.flash('255,200,120', 0.4);
          m.speed(0.4, f.x, f.y - 60, '#ffe7b0');
          o.face();
          o.pose(PO.look, 12);
        }
        d.aura.span = 190 + Math.sin(t * 20) * 8;
        f.pose(K.ultRise, 18);
        m.focus = { x: (f.x + o.x) / 2, y: (f.y + o.y) / 2 - 60, z: 0.72, k: 5 };
        o.pose(PO.look, 12);
        return false;
      }
      if (t < 1.9) {
        if (!d.dive) {
          d.dive = true;
          d.ax = f.x;
          d.ay = f.y;
          Au().play('fireball');
          f.facing = o.x >= f.x ? 1 : -1;
        }
        const k = U.ease.in2((t - 1.6) / 0.3);
        f.x = U.lerp(d.ax, o.x - f.facing * 40, k);
        f.y = U.lerp(d.ay, o.y - 30, k);
        const dv = SL.copyPose(f._tmp2, K.ultDive);
        dv[10] = 0.6;
        f.pup.set(dv, 40);
        d.aura.sweep = 0.9;
        d.aura.span = 170;
        f.ghost(0.2);
        for (let i = 0; i < 8; i++) FX.add({ type: 'fire', x: f.x + U.rand(-30, 30), y: f.y - U.rand(0, 90), vx: U.rand(-80, 80), vy: U.rand(-80, 80), life: U.rand(0.3, 0.55), size: U.rand(22, 38), size1: 6 });
        m.speed(0.1, f.x, f.y - 50, '#ffe0b0');
        m.focus = { x: f.x, y: f.y - 50, z: 1.0, k: 9 };
        return false;
      }
      if (!d.hit) {
        d.hit = true;
        d.hitT = t;
        d.oy = o.y;
        o.setState('ultVictim', true);
        o.vx = o.vy = 0;
        d.aura.on = false;
        m.impact(o.x, o.y - 60, 0.16);
        m.flash('255,210,140', 0.9);
        m.cam.shake(30);
        Au().play('boom', 1.2);
        FX.fireBurst(o.x, o.y - 60, 70, 700, 1.6);
        FX.ring(o.x, o.y - 60, { r0: 20, r1: 300, life: 0.5, color: '255,200,90', w: 10 });
        m.ultHit(c, 14, { power: 2, stop: 0.08, shake: 20, sfx: 'heavy' });
        return false;
      }
      if (t < d.hitT + 1.0) {
        // airborne burning flurry
        const k = t - d.hitT;
        o.y = U.lerp(d.oy, Math.min(d.oy, 0) - 150, U.ease.out(Math.min(1, k / 0.4)));
        o.x = U.clamp(o.x, 120, W - 120);
        const ov = SL.copyPose(o._tmp2, k % 0.16 < 0.08 ? PO.hurt : PO.hurt2);
        o.pup.set(ov, 40);
        o.pup.place(o.x, o.y, o.facing, false);
        f.x = o.x - f.facing * 58 + Math.sin(t * 30) * 4;
        f.y = o.y + 8;
        f.onGround = false;
        if (t - d.lastHit >= 0.085) {
          d.lastHit = t;
          d.punch++;
          f.pup.snap(d.punch % 2 ? K.airJab : K.airCross);
          f.pup.trailOn = d.punch % 2 ? 'handF' : 'handB';
          m.ultHit(c, 11, { stop: 0.018, shake: 7 });
          FX.fireBurst(o.x + U.rand(-20, 20), o.y - 60 + U.rand(-30, 30), 6, 260, 0.7);
        }
        for (let i = 0; i < 6; i++) {
          const a = t * 14 + i * 1.05, r = 80 + Math.sin(t * 5 + i) * 20;
          FX.add({ type: 'fire', x: o.x + Math.cos(a) * r, y: o.y - 60 + Math.sin(a) * r * 0.6, vx: -Math.sin(a) * 320, vy: -150, life: 0.3, size: 20, size1: 4 });
        }
        m.focus = { x: o.x, y: o.y - 70, z: 1.35, k: 8 };
        m.cam.rot = Math.sin(t * 3) * 0.03;
        return false;
      }
      if (!d.fin) {
        d.fin = true;
        f.pup.snap(K.upper);
        f.pup.trailOn = 'handF';
        m.ultFinish(c, 175, f.facing * 650, -1150);
        m.impact(o.x, o.y - 60, 0.14);
        m.flash('255,255,255', 0.9);
        m.addEnt(new PhoenixBurst(o.x, o.y - 40));
        FX.fireBurst(o.x, o.y - 60, 90, 900, 1.9);
        FX.ring(o.x, o.y - 60, { r0: 20, r1: 420, life: 0.6, color: '255,180,80', w: 12 });
        FX.ring(o.x, o.y - 60, { r0: 10, r1: 260, life: 0.45, color: '255,255,230', w: 6 });
        FX.light(o.x, o.y - 60, 600, '255,120,40', 0.8, 1);
        Au().play('boom', 1.4);
        Au().play('screech');
        m.gradeT.dark = 0;
        m.speed(0.5, o.x, o.y - 60, '#fff1c0');
        f.vy = -200;
        d.finT = t;
        return false;
      }
      // fall back to earth with a hero landing
      f.vy += 2700 * dt;
      f.y += f.vy * dt;
      const gy = 0;
      if (f.y >= gy) {
        if (!d.landed) {
          d.landed = true;
          FX.dust(f.x, gy, 14);
          FX.fireBurst(f.x, gy - 5, 20, 300);
          m.cam.shake(8);
          Au().play('land');
        }
        f.y = gy;
        f.vy = 0;
        f.onGround = true;
        f.pose(K.heroLand, 30);
      } else f.pose(PO.fall, 10);
      m.focus = { x: (f.x + o.x) / 2, y: -260, z: 0.85, k: 4 };
      return t > d.finT + 1.0 && d.landed;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 120, trail: 'handF', trailT: [0.02, 0.14],
      keys: [[0, K.jab0], [0.06, K.jab1, U.ease.out], [0.16, K.jab1], [0.26, K.idle]],
      hits: [{ t: 0.06, life: 0.07, ox: 46, oy: -76, hw: 30, hh: 18, dmg: 26, kb: [150, -30], stun: 0.32 }],
      fx(f) { if (f.at(0.06)) fistFlames(f, 'F', 4); },
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 160, trail: 'handB', trailT: [0.03, 0.16],
      keys: [[0, K.cross0], [0.08, K.cross1, U.ease.out], [0.18, K.cross1], [0.3, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 50, oy: -76, hw: 32, hh: 18, dmg: 28, kb: [210, -40], stun: 0.36 }],
      fx(f) { if (f.at(0.08)) fistFlames(f, 'B', 4); },
    },
    {
      dur: 0.5, cancel: 0.32, lunge: 220, trail: 'footF', trailT: [0.08, 0.3],
      keys: [[0, K.kickA], [0.1, K.kickA], [0.17, K.kickB, U.ease.out], [0.32, K.kickB], [0.5, K.kickC]],
      hits: [{ t: 0.16, life: 0.1, ox: 54, oy: -64, hw: 44, hh: 26, dmg: 44, kb: [580, -440], launch: true, burn: 2, heavy: true, spin: 6 }],
      fx(f, t) {
        if (t > 0.12 && t < 0.3) {
          const J = f.pup.J;
          FX.add({ type: 'fire', x: J.fF.x, y: J.fF.y, vx: f.facing * 100, vy: -80, life: 0.3, size: 20, size1: 4 });
        }
        if (f.at(0.16)) Au().play('fire', 0.6);
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.5, trail: 'footF', trailT: [0.04, 0.26],
    keys: [[0, K.airK0], [0.1, K.airK0], [0.2, K.airK1, U.ease.in2], [0.42, PO.fall]],
    hits: [{ t: 0.14, life: 0.12, ox: 40, oy: -40, hw: 38, hh: 40, dmg: 32, kb: [260, -240], stun: 0.35, burn: 1.5 }],
    fx(f, t) {
      if (t > 0.1 && t < 0.26) {
        const J = f.pup.J;
        FX.add({ type: 'fire', x: J.fF.x, y: J.fF.y, vy: -60, life: 0.25, size: 18, size1: 3 });
      }
    },
  };

  /** three flame pips over his head fill as he heats up; BLAZING sets his whole body alight */
  function drawHeat(ctx, f) {
    const J = f.pup.J, s = J.s || 1, t = f.m ? f.m.t : 0, h = f.heat || 0;
    if (f.state === 'ko') return;
    ctx.save();
    if (f.blaze > 0) {
      const fl = 0.22 + 0.08 * Math.sin(t * 22);
      SL.drawSil(ctx, J, '#ff9a1f', 6 + 14, fl, false);
      SL.drawSil(ctx, J, '#ffe878', 6 + 6, fl * 0.8, false);
    }
    if (h > 2 && f.state !== 'ult') {
      const cx = J.head.x, cy = J.head.y - 50 * s;
      for (let i = 0; i < 3; i++) {
        const k = U.clamp((h - i * 33.4) / 33.3, 0, 1), x = cx + (i - 1) * 24 * s, y = cy - (i === 1 ? 5 : 0) * s;
        const w = 9 * s, H = 22 * s * (0.8 + 0.2 * Math.sin(t * 13 + i * 2));
        ctx.globalAlpha = 1;
        // the empty slot: an ink outline
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.strokeStyle = '#1c1b1f'; ctx.lineWidth = 2.5 * s;
        flame(ctx, x, y, w, 21 * s); ctx.stroke();
        if (k > 0) {
          ctx.fillStyle = f.blaze > 0 ? '#ffe878' : k >= 1 ? '#ff9a1f' : '#e8481a';
          flame(ctx, x, y, w * (0.5 + 0.5 * k), H * (0.4 + 0.6 * k));
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  const introKeys = [[0, K.introA], [0.35, K.introA], [0.55, K.introB, U.ease.out], [0.9, K.introB], [1.2, K.idle]];

  // ---------------- definition ----------------
  // ---------------- CPU game plan: the hero. Close the gap, burn through guards, never let them breathe ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // BLAZING: spend it. Every special is the big one now, so throw them out
    if (f.blaze > 0) {
      if (dist < 230 && ai.ok(3) && r < 0.5) { ai.press('ab', 3); return true; }
      if (dist > 160 && dist < 620 && Math.abs(dy) < 110 && ai.ok(1) && r < 0.55) { ai.press('ab', 1); return true; }
      if (dist > 200 && ai.ok(2) && r < 0.5) { ai.press('ab', 2); return true; }
      if (dist > 260 && Math.abs(dy) < 200 && ai.ok(0) && r < 0.5) { ai.press('ab', 0); return true; }
      if (dist > 300 && ai.ok(4) && r < 0.3) { ai.press('ab', 4); return true; }
    }
    // nearly full: stay in and keep swinging to finish the gauge
    if ((f.heat || 0) > 70 && !f.blaze && dist > 140 && dist < 420 && Math.abs(dy) < 100 && r < 0.35) { ai.mx = c.dir; ai.moveT = 0.25; if (f.dashCd <= 0 && r < 0.15) ai.press('dash'); return true; }
    // a whiff (or a shot thrown) from out of reach: rocket in through it
    if ((c.rec > 0.12 || (o.state === 'ability' && !c.stance && dist > 240)) && dist > 130 && dist < 540 && Math.abs(dy) < 110 && ai.ok(1) && r < 0.7) { ai.press('ab', 1); return true; }
    // a turtle: the cyclone drags them off their feet, the pillar comes up from under them
    if (guarding && dist < 200 && ai.ok(3) && r < 0.55) { ai.press('ab', 3); return true; }
    if (guarding && dist > 170 && ai.ok(2) && r < 0.55) { ai.press('ab', 2); return true; }
    // someone keeping their distance: fireballs to make them move, a meteor when they're far
    if (dist > 320 && dist < 900 && Math.abs(dy) < 160 && ai.ok(0) && r < 0.45) { ai.press('ab', 0); return true; }
    if (dist > 420 && o.onGround && ai.ok(4) && r < 0.3) { ai.press('ab', 4); return true; }
    // otherwise, in: a phoenix rush from mid-range, then strings
    if (dist > 200 && dist < 480 && Math.abs(dy) < 100 && ai.ok(1) && r < 0.3) { ai.press('ab', 1); return true; }
    return false;
  }

  const FLARIS = {
    id: 'flaris',
    name: 'FLARIS',
    title: 'The Blazing Fist',
    kanji: '炎',
    element: 'fire',
    elementRGB: '242,106,27',
    ghostColor: 'rgb(242,106,27)',
    trailRGB: '242,106,27',
    bio: 'A hot-blooded brawler from Ember Village whose fists burn hotter than the volcano he grew up beside. The longer a fight goes, the hotter he gets, until he catches fire altogether. He fights for the people back home, and for the roar of a crowd.',
    style: { color: '#f26a1b', colorBack: '#d4540f', glowRGB: '242,106,27', width: 6.2 },
    colors: { main: '#f26a1b', light: '#ffd9a8', dark: '#9a3a0c' },
    stats: { hp: 1150, speed: 500, jump: 1060 },
    dash: { speed: 1450, dur: 0.18, cd: 0.45, air: 1 },
    ai: { range: [50, 240], abilityRate: 1.2, retreat: 0.1, dashRate: 1.4, think },
    bounce: 7,
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, runArms: [0.5, 1.9, 0.2, 2.0] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    drawWings,
    decor: {},
    overlay(ctx, f) { if (f.m) drawHeat(ctx, f); },
    // HEAT: landing hits stokes it, taking them a little (he fights better angry)
    onDealHit(f, o, h, dmg) {
      addHeat(f, 3 + dmg * 0.22);
      if (f.blaze > 0 && o.state !== 'ko') { o.burn = Math.max(o.burn, 1.6); o.burnTick = Math.min(o.burnTick, 0.25); }
    },
    onHurt(f, src, h, dmg) { addHeat(f, dmg * 0.08); },
    ambient(f, dt) {
      const J = f.pup.J;
      if (f.m) {
        f.heat = f.heat || 0;
        if (f.blaze > 0) {
          f.blaze -= dt;
          f.heat = 100 * Math.max(0, f.blaze) / BLAZE_T;
          if (f.blaze <= 0) { f.blaze = 0; f.heat = 0; FX.add({ type: 'smoke', x: f.x, y: f.y - 80, vx: 0, vy: -60, drag: 1.5, life: 0.9, size: 18, size1: 44, color: '120,110,108', add: false, alpha: 0.5, layer: 0 }); }
          if (Math.random() < dt * 30) FX.flame(f.x + U.rand(-20, 20), f.y - U.rand(10, 120), 1, 0, -80);
        } else if (f.m.phase === 'fight' && f.state !== 'ult') {
          // it cools off if he isn't fighting
          f.heat = Math.max(0, f.heat - dt * (f.state === 'idle' || f.state === 'block' ? 5 : 2.5));
        }
        // heat makes him hit harder and move faster
        f.dmgMult = KIT * (1 + f.heat * 0.0016 + (f.blaze > 0 ? 0.12 : 0));
        f.spdMult = 1 + f.heat * 0.0008 + (f.blaze > 0 ? 0.1 : 0);
      }
      const fl = 0.5 + (f.heat || 0) * 0.008;
      if (Math.random() < dt * (6 + (f.heat || 0) * 0.15)) FX.flame(J.hF.x, J.hF.y, fl, 0, -30);
      if ((f.heat || 0) > 40 && Math.random() < dt * (f.heat * 0.1)) FX.flame(J.hB.x, J.hB.y, fl, 0, -30);
      if (f.state === 'run' && Math.random() < dt * 20) FX.add({ type: 'fire', x: f.x - f.facing * 10, y: f.y - 3, vx: -f.facing * 60, vy: -50, life: 0.3, size: 8, size1: 2, layer: 0 });
    },
    dashFx(f) { FX.fireBurst(f.x, f.y - 50, 10, 200, 0.7); },
    dashTrail(f) {
      FX.add({ type: 'fire', x: f.x + U.rand(-15, 15), y: f.y - U.rand(20, 100), vx: -f.d.dir * 200, vy: -40, life: 0.25, size: 14, size1: 3 });
    },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.55)) {
        const J = f.pup.J;
        FX.fireBurst(J.hF.x, J.hF.y, 26, 320, 1.1);
        FX.ring(J.hF.x, J.hF.y, { r0: 10, r1: 90, life: 0.3, color: '255,170,60', w: 5 });
        Au().play('fire');
        f.m.cam.shake(6);
      }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.3 ? K.idle : K.victory);
      tmp[1] += Math.sin(t * 2) * 0.03;
      if (t > 0.3) {
        const J = f.pup.J;
        if (Math.random() < 0.7) FX.add({ type: 'fire', x: J.hF.x + U.rand(-6, 6), y: J.hF.y - 4, vx: U.rand(-40, 40), vy: U.rand(-420, -220), life: U.rand(0.3, 0.6), size: U.rand(14, 24), size1: 3 });
      }
      if (f.at(0.3)) { FX.fireBurst(f.pup.J.hF.x, f.pup.J.hF.y, 30, 400); Au().play('fire'); }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(FLARIS);
  SL.FireKit = { fireball, groundFire, drawWings };
})();
