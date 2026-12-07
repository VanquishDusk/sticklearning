/* =====================================================================
   VOLT — The Thunder Flash (lightning)
   The fastest thing alive. Teleporting strikes, bolts from the sky and
   a body that crackles with stolen thunder.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const YEL = '255,214,40';

  // ---------------- element ----------------
  SL.Elements.lightning = {
    rgb: '242,194,27', card: 'ember', sfx: 'zap',
    hit(x, y, p) { FX.boltBurst(x, y, 6 * p, 420, 0.8); Au().play('zap', 0.7); },
    jump(x, y) { FX.boltBurst(x, y, 6, 260, 0.6); },
    mote(x, y, vx, vy) { FX.add({ type: 'zap', x, y, vx, vy, rot: Math.atan2(vy, vx), len: 24, life: 0.3, size: 2.5, color: YEL }); },
  };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.26, -0.1, 0.6, 1.3, -0.3, 1.5, 0.52, -0.75, -0.45, -0.35),
    jab0: P(0.2, -0.08, 0.9, 1.9, 0.3, 1.8, 0.5, -0.7, -0.4, -0.3),
    jab1: P(0.42, -0.12, 1.62, 0.0, 0.2, 2.0, 0.72, -0.5, -0.58, -0.1),
    chop0: P(0.0, -0.2, 2.8, 0.6, 0.4, 1.6, 0.45, -0.5, -0.4, -0.2),
    chop1: P(0.6, -0.1, 1.25, 0.1, -0.6, 0.8, 0.85, -0.6, -0.65, -0.1),
    kickUp0: P(-0.1, 0, 0.5, 1.5, 1.0, 1.4, 1.6, -2.4, -0.2, -0.2),
    kickUp1: P(-0.55, 0.25, -0.4, 0.9, 1.4, 1.0, 2.55, -0.05, -0.1, -0.1),
    kickUp2: P(-0.1, 0.05, 0.4, 1.4, 0.9, 1.5, 1.0, -1.5, -0.3, -0.3),
    airK0: P(-0.2, 0, 2.2, 0.5, -0.6, 0.6, 2.0, -2.2, 0.4, -1.2),
    airK1: P(0.3, 0.1, 0.4, 0.6, -1.0, 0.5, 0.55, -0.05, -0.6, -0.9),
    lance0: P(0.0, 0, -0.9, 0.6, 0.5, 1.8, 0.5, -0.6, -0.45, -0.3),
    lance1: P(0.35, -0.1, 1.57, 0.0, -0.7, 0.6, 0.95, -0.6, -0.75, -0.1),
    strike: P(0.95, -0.55, 1.5, 0.0, -1.4, 0.3, 1.4, -1.6, -0.9, -0.4),
    strike2: P(-0.25, 0.1, 0.8, 1.2, 1.4, 0.6, 1.75, 0.0, -0.3, -0.4),
    strike3: P(0.4, -0.2, 2.4, 0.3, -1.5, 0.4, 0.4, -0.2, 1.6, -2.2),
    point: P(-0.1, -0.4, 3.05, 0.0, 0.3, 1.4, 0.3, -0.3, -0.3, -0.2),
    slamDown: P(0.45, 0.1, 1.05, 0.0, -0.5, 1.0, 0.85, -0.95, -0.5, -0.3),
    orb0: P(0.1, 0, 1.0, 1.7, 1.15, 1.75, 0.5, -0.6, -0.4, -0.3),
    orb1: P(0.38, -0.1, 1.5, 0.15, 1.4, 0.3, 0.85, -0.6, -0.65, -0.1),
    flex: P(0.12, -0.4, 0.5, 0.9, -0.4, 0.9, 0.95, -1.35, -0.6, -0.85),
    burst: P(-0.15, -0.5, 2.25, 0.2, -2.05, 0.2, 0.6, -0.4, -0.55, -0.2),
    victory: P(-0.05, -0.3, 3.0, 0.05, 0.5, 2.4, 0.25, -0.2, -0.3, -0.15),
    introB: P(0.15, -0.15, 1.6, 0.05, -0.4, 1.0, 0.35, -0.3, -0.35, -0.2),
    cutin: P(0.15, -0.15, 1.6, 0.1, -0.4, 1.0, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.55, -0.4, -0.5, 0.4, -0.8, 0.4, 1.15, -1.8, -0.5, -1.2),
    dash: P(1.1, -0.75, -1.35, 0.2, -1.6, 0.3, 1.15, -1.6, -0.95, -0.4),
    heroLand: P(0.6, 0.15, 0.2, 0.05, -1.0, 0.9, 1.4, -2.1, -0.15, -1.6),
    ultSky: P(-0.05, -0.45, 3.1, 0.0, -2.3, 0.3, 0.2, -0.4, -0.2, -0.7),
    ultDive: P(1.3, -0.8, 1.55, 0.0, -1.5, 0.2, 0.3, -0.1, -0.4, -0.9),
    portrait: P(0.08, -0.05, 0.4, 2.1, 0.15, 2.3, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- FX helpers ----------------
  function handZaps(f, hand, n) {
    const J = f.pup.J, h = hand === 'B' ? J.hB : J.hF;
    for (let i = 0; i < n; i++) FX.add({ type: 'zap', x: h.x, y: h.y, rot: Math.random() * TAU, len: U.rand(12, 26), life: 0.07, size: 2.2, color: Math.random() < 0.3 ? '255,255,255' : YEL });
  }
  /** zigzag arc between two body centres (used by every teleport) */
  function flashLine(x0, y0, x1, y1, w) {
    FX.arc(x0, y0, x1, y1, { life: 0.16, w: w || 3.5, jag: 0.14 });
  }

  // ---------------- icons ----------------
  function boltShape(ctx, s, x, y, k) {
    ctx.beginPath();
    ctx.moveTo((x + 0.12 * k) * s, (y - 0.5 * k) * s);
    ctx.lineTo((x - 0.18 * k) * s, (y + 0.05 * k) * s);
    ctx.lineTo((x + 0.02 * k) * s, (y + 0.05 * k) * s);
    ctx.lineTo((x - 0.1 * k) * s, (y + 0.5 * k) * s);
    ctx.lineTo((x + 0.2 * k) * s, (y - 0.08 * k) * s);
    ctx.lineTo((x + 0.0 * k) * s, (y - 0.08 * k) * s);
    ctx.closePath();
    ctx.fill();
  }
  const ICONS = {
    lance(ctx, s) {
      ctx.lineWidth = 0.09 * s;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-0.48 * s, 0.05 * s);
      ctx.lineTo(-0.2 * s, -0.1 * s); ctx.lineTo(-0.02 * s, 0.1 * s); ctx.lineTo(0.18 * s, -0.08 * s); ctx.lineTo(0.48 * s, 0.02 * s);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(-0.42 * s, 0.05 * s, 0.1 * s, 0, TAU); ctx.fill();
    },
    flash(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath();
      ctx.moveTo(-0.45 * s, 0.3 * s); ctx.lineTo(-0.1 * s, -0.3 * s); ctx.lineTo(0.0, 0.25 * s); ctx.lineTo(0.42 * s, -0.32 * s);
      ctx.stroke();
      for (const p of [[-0.45, 0.3], [-0.1, -0.3], [0, 0.25], [0.42, -0.32]]) { ctx.beginPath(); ctx.arc(p[0] * s, p[1] * s, 0.08 * s, 0, TAU); ctx.fill(); }
    },
    judgement(ctx, s) {
      ctx.beginPath();
      ctx.arc(-0.2 * s, -0.32 * s, 0.16 * s, 0, TAU);
      ctx.arc(0.05 * s, -0.38 * s, 0.2 * s, 0, TAU);
      ctx.arc(0.28 * s, -0.3 * s, 0.14 * s, 0, TAU);
      ctx.fill();
      boltShape(ctx, s, 0.02, 0.12, 0.75);
    },
    orb(ctx, s) {
      ctx.beginPath(); ctx.arc(0, 0, 0.2 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.06 * s;
      for (let i = 0; i < 6; i++) {
        const a = i * (TAU / 6) + 0.3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 0.27 * s, Math.sin(a) * 0.27 * s);
        ctx.lineTo(Math.cos(a + 0.25) * 0.37 * s, Math.sin(a + 0.25) * 0.37 * s);
        ctx.lineTo(Math.cos(a - 0.05) * 0.48 * s, Math.sin(a - 0.05) * 0.48 * s);
        ctx.stroke();
      }
    },
    overcharge(ctx, s) {
      boltShape(ctx, s, 0, 0.05, 0.9);
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.arc(0, 0.02 * s, 0.46 * s, -2.6, -0.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0.02 * s, 0.46 * s, 0.5, 2.6); ctx.stroke();
    },
    raijin(ctx, s) {
      boltShape(ctx, s, 0, 0, 1.0);
      ctx.lineWidth = 0.05 * s;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 0.42 * s, Math.sin(a) * 0.42 * s, 0.06 * s, 0, TAU); ctx.fill();
      }
    },
  };

  // ---------------- abilities ----------------
  const lanceKeys = [[0, K.lance0], [0.13, K.lance0], [0.16, K.lance1, U.ease.out], [0.36, K.lance1], [0.46, K.idle]];
  const judgeKeys = [[0, K.idle], [0.12, K.point, U.ease.out], [0.36, K.point], [0.44, K.slamDown, U.ease.in2], [0.6, K.slamDown], [0.7, K.idle]];
  const orbKeys = [[0, K.orb0], [0.2, K.orb0], [0.25, K.orb1, U.ease.out], [0.42, K.orb1], [0.52, K.idle]];
  const chargeKeys = [[0, K.flex], [0.34, K.flex], [0.38, K.burst, U.ease.out], [0.6, K.burst], [0.72, K.idle]];

  const abilities = [
    {
      id: 'lance', name: 'Raijin Lance', cd: 3.8,
      desc: 'Thrust a palm and fire an instant spear of lightning across the arena. Shocks.',
      icon: ICONS.lance,
      ai: { range: [140, 900], w: 1.3, cond: (f, o, d, dy) => Math.abs(dy) < 80 },
      start(f) {
        f.vx *= 0.2;
        if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.2; f.grav = 0.15; }
        Au().play('crackle', 0.6);
      },
      update(f, t, dt, m) {
        f.keys(lanceKeys, t);
        if (t < 0.14) handZaps(f, 'B', 2);
        if (f.at(0.16)) {
          const J = f.pup.J, hx = J.hF.x, hy = J.hF.y;
          const end = f.facing > 0 ? Math.min(hx + 860, m.arena.width - 10) : Math.max(hx - 860, 10);
          const L = Math.abs(end - hx);
          m.addHitbox({ owner: f, x: (hx + end) / 2, y: hy, hw: L / 2, hh: 22, life: 0.07, dmg: 26, kb: [280, -140], stun: 0.38, shock: 1.8, element: 'lightning', kbDir: f.facing, clash: false });
          FX.arc(hx, hy, end, hy, { life: 0.22, w: 8, jag: 0.06, branch: 4 });
          FX.arc(hx, hy, end, hy + U.rand(-10, 10), { life: 0.14, w: 3, jag: 0.1 });
          FX.boltBurst(hx, hy, 10, 360, 0.9);
          FX.ring(hx, hy, { r0: 6, r1: 60, life: 0.2, color: YEL, w: 4 });
          m.flash('255,240,160', 0.2);
          m.cam.shake(6);
          Au().play('zap', 1.2);
          Au().play('thunder', 0.35);
          f.vx = -f.facing * 220;
        }
        if (t >= 0.46) { f.grav = 1; return true; }
      },
    },
    {
      id: 'flash', name: 'Thousand Flashes', cd: 7.5,
      desc: 'Blink through the foe again and again in a storm of strikes from every side, then a launching kick.',
      icon: ICONS.flash,
      ai: { gb: true, range: [0, 560], w: 1.25, cond: (f, o, d, dy) => Math.abs(dy) < 220 },
      start(f) {
        f.d.n = 0;
        f.d.next = 0.12;
        f.grav = 0;
        f.vy = 0;
        f.inv = 1.0;
        f.passThrough = true;
        Au().play('crackle');
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        f.vx = 0;
        f.vy = 0;
        if (t < 0.12) {
          f.pose(K.charge, 40);
          handZaps(f, 'F', 2);
          return false;
        }
        if (d.n < 6 && t >= d.next) {
          d.n++;
          d.next = t + 0.085;
          const fin = d.n === 6;
          const side = d.n % 2 ? U.sign(o.x - f.x) || f.facing : -U.sign(o.x - f.x) || -f.facing;
          const W = m.arena.width;
          const ox = f.x, oy = f.y - 60;
          // appear on the far side of the foe (alternating), at their height
          f.x = U.clamp(o.x + side * (fin ? 70 : 78), 40, W - 40);
          if (Math.abs(f.x - o.x) < 30) f.x = U.clamp(o.x - side * 78, 40, W - 40);
          f.y = Math.min(0, o.y + (fin ? 0 : U.rand(-30, 10)));
          f.onGround = f.y >= -1;
          f.face();
          flashLine(ox, oy, f.x, f.y - 60);
          f.ghost(0.1);
          if (!fin) {
            f.pup.snap(d.n % 3 === 0 ? K.strike2 : d.n % 3 === 1 ? K.strike : K.strike3);
            f.pup.trailOn = d.n % 2 ? 'handF' : 'footF';
            f.hitbox({ ox: 26, oy: -60, hw: 48, hh: 48, life: 0.06, dmg: 9, kb: [70, -70], stun: 0.42, shock: 1.0, clash: false });
            Au().play('zap', 0.6);
            Au().play('swing', 0.6);
          } else {
            f.pup.snap(K.kickUp1);
            f.pup.trailOn = 'footF';
            f.hitbox({ ox: 30, oy: -70, hw: 52, hh: 54, life: 0.1, dmg: 28, kb: [420, -820], launch: true, heavy: true, shock: 1.6, spin: 7, clash: false });
            FX.boltBurst(f.x + f.facing * 30, f.y - 80, 18, 520, 1.2);
            FX.ring(f.x + f.facing * 30, f.y - 80, { r0: 10, r1: 130, life: 0.3, color: YEL, w: 6 });
            m.speed(0.2, f.x, f.y - 70, '#fff3b0');
            m.cam.shake(10);
            Au().play('thunder', 0.5);
            d.finT = t;
          }
          m.cam.shake(3);
        }
        if (d.finT !== undefined) {
          f.pose(K.kickUp2, 14);
          if (t - d.finT > 0.28) {
            f.grav = 1;
            f.passThrough = false;
            f.inv = 0.1;
            if (!f.onGround) f.vy = -200;
            return true;
          }
        }
        return false;
      },
      cancel(f) { f.passThrough = false; f.grav = 1; },
    },
    {
      id: 'judgement', name: "Heaven's Judgement", cd: 7.5,
      desc: 'Point to the sky: a thundercloud gathers over the foe and calls down a colossal bolt, then two more.',
      icon: ICONS.judgement,
      ai: { range: [180, 1500], w: 1.05 },
      start(f, m) {
        f.vx = 0;
        Au().play('charge', 0.4);
      },
      update(f, t, dt, m) {
        f.keys(judgeKeys, t);
        if (!f.onGround) f.grav = 0.4;
        if (t > 0.12 && t < 0.4) {
          const J = f.pup.J;
          if (Math.random() < 0.6) FX.add({ type: 'zap', x: J.hF.x, y: J.hF.y - 10, rot: -Math.PI / 2 + U.rand(-0.6, 0.6), len: U.rand(20, 40), life: 0.08, size: 2.5, color: YEL });
        }
        if (f.at(0.2)) {
          const J = f.pup.J;
          FX.arc(J.hF.x, J.hF.y, J.hF.x + U.rand(-30, 30), J.hF.y - 700, { life: 0.2, w: 4, jag: 0.12 });
          Au().play('zap');
          m.addEnt(new SkyBolt(f, f.opp));
        }
        if (t >= 0.7) { f.grav = 1; return true; }
      },
    },
    {
      id: 'orb', name: 'Ball Lightning', cd: 8.5,
      desc: 'A crackling orb drifts after the foe, zapping them whenever they get close, and bursts on contact.',
      icon: ICONS.orb,
      ai: { setup: true, range: [200, 1300], w: 1.0 },
      start(f) {
        f.vx *= 0.3;
        if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.2; f.grav = 0.2; }
        Au().play('charge', 0.3);
      },
      update(f, t, dt, m) {
        f.keys(orbKeys, t);
        const J = f.pup.J;
        if (t < 0.22) {
          const cx = (J.hF.x + J.hB.x) / 2, cy = (J.hF.y + J.hB.y) / 2;
          for (let i = 0; i < 2; i++) {
            const a = Math.random() * TAU;
            FX.add({ type: 'zap', x: cx + Math.cos(a) * 34, y: cy + Math.sin(a) * 34, rot: a + Math.PI, len: 28, life: 0.07, size: 2.2, color: YEL });
          }
        }
        if (f.at(0.24)) {
          orb(f, m, J.hF.x + f.facing * 20, J.hF.y);
          FX.boltBurst(J.hF.x, J.hF.y, 10, 300, 0.8);
          Au().play('zap');
          f.vx = -f.facing * 120;
        }
        if (t >= 0.52) { f.grav = 1; return true; }
      },
    },
    {
      id: 'overcharge', name: 'Overcharge', cd: 14,
      desc: 'Burst with stored lightning, then stay charged for 5s: faster, quicker dashes, and every hit shocks.',
      icon: ICONS.overcharge,
      ai: { setup: true, range: [0, 1500], w: 0.9, cond: (f) => f.charged <= 0 },
      start(f) {
        f.vx = 0;
        f.armor = 1;
        Au().play('charge', 0.4);
        Au().play('crackle');
      },
      update(f, t, dt, m) {
        f.keys(chargeKeys, t);
        if (!f.onGround) f.grav = 0.3;
        if (t < 0.36) {
          for (let i = 0; i < 2; i++) {
            const a = Math.random() * TAU, r = U.rand(80, 150);
            FX.arc(f.x + Math.cos(a) * r, f.y - 60 + Math.sin(a) * r, f.x, f.y - 60, { life: 0.06, w: 2, jag: 0.3 });
          }
          m.focus = { x: f.x, y: f.y - 70, z: 1.12, k: 5 };
        }
        if (f.at(0.38)) {
          f.hitbox({ ox: 0, oy: -60, hw: 125, hh: 85, life: 0.1, dmg: 26, kb: [520, -420], kbDir: 'away', launch: true, shock: 2.5, flip: false, clash: false });
          f.charged = 5;
          f.inv = 0.3;
          for (let i = 0; i < 7; i++) {
            const a = (i / 7) * TAU + U.rand(-0.2, 0.2), r = U.rand(150, 230);
            FX.arc(f.x, f.y - 60, f.x + Math.cos(a) * r, f.y - 60 + Math.sin(a) * r * 0.8, { life: 0.22, w: 5, branch: 1 });
          }
          FX.boltBurst(f.x, f.y - 60, 30, 600, 1.4);
          FX.ring(f.x, f.y - 60, { r0: 20, r1: 220, life: 0.35, color: YEL, w: 8 });
          FX.ring(f.x, f.y, { r0: 10, r1: 160, life: 0.35, color: '255,255,255', w: 5, flat: 0.25 });
          FX.decal(f.x, f.y, 90, 'zap', 5);
          FX.text(f.x, f.y - 170, 'OVERCHARGE!', '#ffe14d', 34);
          m.flash('255,240,150', 0.35);
          m.cam.shake(14);
          m.cam.zoomPunch(0.06);
          Au().play('thunder', 0.7);
        }
        if (t >= 0.72) { f.armor = 0; f.grav = 1; m.focus = null; return true; }
      },
      cancel(f, m) { f.armor = 0; if (m && m.phase === 'fight') m.focus = null; },
    },
  ];

  /** Ball Lightning: a homing orb that zaps nearby foes and bursts on contact */
  function orb(f, m, x, y) {
    const o = f.opp;
    return f.proj({
      x, y, vx: f.facing * 330, vy: 0, r: 22, life: 3.0, dmg: 18, kb: [220, -260], stun: 0.4, shock: 1.6,
      homing: 1.7, target: o, groundDie: false, pierce: false, element: 'lightning', zapT: 0.15,
      onUpdate(p, dt, mm) {
        // drift: keep a steady pace, stay above the floor
        const sp = Math.hypot(p.vx, p.vy) || 1, want = 330 + Math.sin(p.t * 3) * 40;
        p.vx = (p.vx / sp) * want;
        p.vy = (p.vy / sp) * want;
        if (p.y > -50) { p.y = -50; p.vy = Math.min(0, p.vy); }
        p.zapT -= dt;
        if (Math.random() < 0.5) FX.add({ type: 'zap', x: p.x, y: p.y, rot: Math.random() * TAU, len: U.rand(26, 44), life: 0.06, size: 2, color: Math.random() < 0.4 ? '255,255,255' : YEL });
        const tc = o.center(), dx = tc.x - p.x, dy = tc.y - p.y;
        if (p.zapT <= 0 && dx * dx + dy * dy < 200 * 200 && o.hp > 0 && mm.phase === 'fight') {
          p.zapT = 0.3;
          FX.arc(p.x, p.y, tc.x + U.rand(-10, 10), tc.y + U.rand(-20, 20), { life: 0.12, w: 3.5, jag: 0.25, branch: 1 });
          mm.addHitbox({ owner: f, x: tc.x, y: tc.y, hw: 22, hh: 40, life: 0.05, dmg: 7, kb: [40, -40], stun: 0.28, shock: 1.2, element: 'lightning', kbDir: 'away', clash: false });
          Au().play('zap', 0.5);
        }
      },
      render(ctx, p) {
        const r = p.r * (1 + Math.sin(p.t * 30) * 0.08);
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 3, 0, TAU); ctx.fill();
        ctx.fillStyle = '#f2c21b';
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fff6c2';
        ctx.beginPath(); ctx.arc(p.x - r * 0.15, p.y - r * 0.15, r * 0.55, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(p.x - r * 0.2, p.y - r * 0.2, r * 0.25, 0, TAU); ctx.fill();
        // orbiting electrons
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, r * 1.6, r * 0.55, p.t * 5, 0, TAU);
        ctx.stroke();
        ctx.restore();
      },
      onDie(p, mm, why) {
        mm.addHitbox({ owner: f, x: p.x, y: p.y, hw: 95, hh: 85, life: 0.08, dmg: 30, kb: [480, -600], launch: true, shock: 2, element: 'lightning', kbDir: 'away', heavy: true, clash: false });
        FX.boltBurst(p.x, p.y, 26, 560, 1.3);
        FX.ring(p.x, p.y, { r0: 10, r1: 150, life: 0.3, color: YEL, w: 7 });
        for (let i = 0; i < 5; i++) {
          const a = Math.random() * TAU;
          FX.arc(p.x, p.y, p.x + Math.cos(a) * 140, p.y + Math.sin(a) * 120, { life: 0.16, w: 3 });
        }
        mm.flash('255,240,150', 0.2);
        mm.cam.shake(9);
        Au().play('thunder', 0.5);
      },
    });
  }

  /** Heaven's Judgement: a thundercloud tracks the target, then bolts fall */
  class SkyBolt {
    constructor(f, o) {
      this.kind = 'hazard';
      this.layer = 'front';
      this.f = f;
      this.o = o;
      this.x = o.x;
      this.t = 0;
      this.dead = false;
      this.strikes = [];
      this.cloudY = -480;
    }
    update(dt, m) {
      this.t += dt;
      const t = this.t, f = this.f, W = m.arena.width;
      if (t < 0.5) {
        // follow the target, then lock in
        const k = t < 0.35 ? 4 : 0;
        this.x = U.clamp(U.damp(this.x, this.o.x + this.o.vx * 0.12, k, dt), 60, W - 60);
        if (Math.random() < dt * 10) FX.add({ type: 'zap', x: this.x + U.rand(-90, 90), y: this.cloudY + U.rand(0, 30), rot: Math.PI / 2 + U.rand(-0.5, 0.5), len: U.rand(20, 50), life: 0.08, size: 2.5, color: YEL });
      }
      const strike = (x, w, dmg, big) => {
        this.strikes.push({ x, t: 0, w, pts: SL.boltPoints(x + U.rand(-40, 40), this.cloudY + 20, x, 0, 0.12, big ? 4 : 2) });
        m.addHitbox({ owner: f, x, y: -280, hw: big ? 52 : 34, hh: 280, life: 0.12, dmg, kb: big ? [140, -980] : [200, -500], launch: true, shock: big ? 3 : 1.6, heavy: big, element: 'lightning', kbDir: 'away', spin: big ? 5 : 0, clash: false });
        FX.boltBurst(x, -10, big ? 30 : 14, big ? 700 : 400, big ? 1.4 : 0.9);
        FX.ring(x, 0, { r0: 10, r1: big ? 240 : 120, life: 0.4, color: YEL, w: big ? 8 : 5, flat: 0.22 });
        FX.decal(x, 0, big ? 100 : 50, 'zap', 6);
        FX.debris(x, 0, big ? 10 : 4, '242,194,27');
        FX.dust(x, 0, 6);
        m.cam.shake(big ? 18 : 8);
        if (big) { m.flash('255,250,220', 0.55); m.speed(0.2, x, -220, '#fff3b0'); m.cam.zoomPunch(0.05); }
        Au().play('thunder', big ? 1 : 0.5);
      };
      if (t >= 0.55 && !this.s1) { this.s1 = true; strike(this.x, 1, 70, true); }
      if (t >= 0.78 && !this.s2) { this.s2 = true; strike(U.clamp(this.x - 170, 40, W - 40), 0.6, 22, false); }
      if (t >= 0.92 && !this.s3) { this.s3 = true; strike(U.clamp(this.x + 170, 40, W - 40), 0.6, 22, false); }
      for (const s of this.strikes) {
        s.t += dt;
        if (Math.random() < 0.5) s.pts = SL.boltPoints(s.x + U.rand(-40, 40), this.cloudY + 20, s.x, 0, 0.12, s.w > 0.9 ? 4 : 2);
      }
      if (t > 1.5) this.dead = true;
    }
    draw(ctx) {
      const t = this.t;
      const ca = t < 0.2 ? t / 0.2 : t > 1.2 ? Math.max(0, (1.5 - t) / 0.3) : 1;
      // flat ink thundercloud
      ctx.save();
      ctx.globalAlpha = ca;
      const cy = this.cloudY, cx = this.x;
      const puffs = [[-110, 10, 46], [-60, -14, 58], [0, -24, 66], [64, -12, 56], [112, 10, 44], [0, 18, 60]];
      ctx.fillStyle = INK;
      for (const p of puffs) { ctx.beginPath(); ctx.arc(cx + p[0] * ca, cy + p[1], p[2] * (0.6 + 0.4 * ca) + 4, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#4a4752';
      for (const p of puffs) { ctx.beginPath(); ctx.arc(cx + p[0] * ca, cy + p[1], p[2] * (0.6 + 0.4 * ca), 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#6b6775';
      for (const p of puffs) { ctx.beginPath(); ctx.arc(cx + p[0] * ca - 8, cy + p[1] - 10, p[2] * 0.5, 0, TAU); ctx.fill(); }
      ctx.restore();
      // ground marker before the strike
      if (t < 0.55) {
        const pulse = 0.6 + 0.4 * Math.sin(t * 40);
        ctx.fillStyle = 'rgba(242,194,27,' + 0.4 * pulse + ')';
        ctx.beginPath();
        ctx.ellipse(this.x, 4, 64 * Math.min(1, t * 4), 11, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#c99a00';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -t * 60;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      for (const s of this.strikes) {
        if (s.t > 0.32) continue;
        const k = s.t / 0.32;
        SL.drawBolt(ctx, s.pts, (s.w > 0.9 ? 16 : 8) * (1 - k * 0.6), YEL, k > 0.6 ? (1 - k) / 0.4 : 1);
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---------------- ultimate ----------------
  const ultimate = {
    name: 'Raijin Descent',
    kanji: '雷神降臨',
    desc: 'Vanish, strike from every side, then ride a sky-splitting bolt down. Once per match, at 50% HP or lower.',
    icon: ICONS.raijin,
    start(c, m) {
      const f = c.f;
      c.d = { n: 0, last: 0, px: f.x, py: f.y - 60 };
      f.grav = 0;
      Au().play('charge');
      Au().play('crackle');
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const W = m.arena.width;
      // ---- gather the storm ----
      if (t < 0.5) {
        f.pose(K.charge, 20);
        m.focus = { x: f.x, y: f.y - 80, z: 1.35, k: 6 };
        m.gradeT.dark = 0.6;
        if (Math.random() < 0.7) {
          const a = Math.random() * TAU, r = U.rand(110, 200);
          FX.arc(f.x + Math.cos(a) * r, f.y - 60 + Math.sin(a) * r, f.x, f.y - 60, { life: 0.07, w: 2.5, jag: 0.3 });
        }
        return false;
      }
      // ---- vanish ----
      if (!d.gone) {
        d.gone = true;
        d.oy = o.y;
        f.pup.alpha = 0;
        FX.arc(f.x, f.y - 60, f.x + U.rand(-60, 60), f.y - 900, { life: 0.25, w: 10, branch: 3 });
        FX.boltBurst(f.x, f.y - 60, 30, 600, 1.4);
        FX.decal(f.x, f.y, 80, 'zap', 6);
        m.flash('255,250,210', 0.8);
        m.cam.shake(16);
        Au().play('thunder', 0.9);
        o.face();
      }
      if (t < 0.85) {
        // the foe looks around: where did he go?
        o.pose(PO.look, 12);
        if (Math.random() < dt * 14) {
          o.facing = Math.random() < 0.5 ? 1 : -1;
          const x = U.rand(o.x - 400, o.x + 400), y = U.rand(-320, -40);
          FX.arc(x, y, x + U.rand(-200, 200), y + U.rand(-60, 60), { life: 0.1, w: 3, jag: 0.15 });
          Au().play('zap', 0.4);
        }
        m.focus = { x: o.x, y: o.y - 90, z: 1.1, k: 6 };
        return false;
      }
      // ---- thousand-strike storm ----
      if (!d.grab) {
        d.grab = true;
        o.setState('ultVictim', true);
        o.vx = o.vy = 0;
        f.pup.alpha = 1;
        m.slow(0.6, 0.3);
      }
      if (t < 2.05) {
        const k = (t - 0.85) / 1.2;
        o.y = U.lerp(d.oy, Math.min(d.oy, 0) - 200, U.ease.out(Math.min(1, k * 1.2)));
        o.x = U.clamp(o.x, 140, W - 140);
        o.onGround = false;
        o.pup.set(SL.copyPose(o._tmp2, Math.floor(t * 12) % 2 ? PO.hurt : PO.hurt2), 40);
        if (t - d.last >= 0.1) {
          d.last = t;
          d.n++;
          const a = d.n * 2.39996 + 0.5;
          const px = f.x, py = f.y - 60;
          f.x = U.clamp(o.x + Math.cos(a) * 96, 40, W - 40);
          f.y = Math.min(0, o.y + Math.sin(a) * 80);
          f.onGround = f.y >= -1;
          f.facing = o.x >= f.x ? 1 : -1;
          flashLine(px, py, f.x, f.y - 60, 4);
          const pick = d.n % 3;
          f.pup.snap(pick === 0 ? K.strike : pick === 1 ? K.strike2 : K.strike3);
          f.pup.trailOn = pick === 1 ? 'footF' : 'handF';
          f.ghost(0.12);
          m.ultHit(c, 9, { stop: 0.02, shake: 6, sfx: 'zap' });
          FX.boltBurst(o.x + U.rand(-20, 20), o.y - 60 + U.rand(-30, 30), 6, 300, 0.7);
        }
        m.focus = { x: o.x, y: o.y - 70, z: 1.25, k: 8 };
        m.cam.rot = Math.sin(t * 4) * 0.03;
        return false;
      }
      // ---- kick them skyward ----
      if (!d.kick) {
        d.kick = true;
        d.kT = t;
        d.ky = o.y;
        f.x = U.clamp(o.x - 60, 40, W - 40);
        f.y = Math.min(0, o.y + 40);
        f.facing = 1;
        f.pup.snap(K.kickUp1);
        f.pup.trailOn = 'footF';
        m.ultHit(c, 14, { power: 1.6, stop: 0.06, shake: 14, sfx: 'heavy' });
        FX.ring(o.x, o.y - 60, { r0: 10, r1: 160, life: 0.3, color: YEL, w: 7 });
        m.cam.rot = 0;
      }
      if (t < d.kT + 0.5) {
        const k = (t - d.kT) / 0.5;
        o.y = U.lerp(d.ky, -430, U.ease.out(k));
        o.pup.set(PO.launched, 20);
        f.pose(K.kickUp2, 12);
        if (t > d.kT + 0.2 && !d.up) {
          // reappear high above the arena
          d.up = true;
          flashLine(f.x, f.y - 60, o.x, -760, 5);
          f.x = o.x;
          f.y = -700;
          f.onGround = false;
          f.pup.snap(K.ultSky);
          f.ghost(0.15);
          Au().play('zap');
        }
        if (d.up) {
          f.pose(K.ultSky, 20);
          if (Math.random() < 0.8) {
            const J = f.pup.J;
            FX.arc(J.hF.x, J.hF.y, J.hF.x + U.rand(-80, 80), J.hF.y - 500, { life: 0.07, w: 3, jag: 0.2 });
          }
        }
        m.focus = { x: o.x, y: -540, z: 0.78, k: 5 };
        m.gradeT.dark = 0.8;
        return false;
      }
      // ---- the god's bolt: a charged pause, then the dive ----
      if (t < d.kT + 0.85) {
        if (!d.cg) { d.cg = true; Au().play('charge', 0.5); m.speed(0.4, f.x, f.y - 60, '#fff3b0'); }
        f.pose(K.ultSky, 20);
        o.y = -430 + Math.sin(t * 20) * 3;
        for (let i = 0; i < 2; i++) {
          const a = Math.random() * TAU, r = U.rand(70, 140);
          FX.arc(f.x + Math.cos(a) * r, f.y - 60 + Math.sin(a) * r, f.x, f.y - 60, { life: 0.06, w: 3, jag: 0.3 });
        }
        m.focus = { x: o.x, y: -540, z: 0.8, k: 5 };
        return false;
      }
      if (!d.dive) {
        d.dive = true;
        d.dT = t;
        d.fy = f.y;
        f.facing = 1;
        Au().play('thunder', 1.1);
        m.flash('255,255,255', 0.7);
      }
      if (t < d.dT + 0.32) {
        // ride the bolt down, carrying the foe into the ground
        const k = U.ease.in2(U.clamp((t - d.dT) / 0.32, 0, 1));
        f.y = U.lerp(d.fy, 0, k);
        if (f.y > o.y - 70) {
          if (!d.contact) { d.contact = true; m.ultHit(c, 18, { power: 2, stop: 0.05, shake: 18, sfx: 'heavy' }); }
          o.y = Math.min(0, f.y + 70);
        }
        const dv = SL.copyPose(f._tmp2, K.ultDive);
        dv[10] = Math.PI / 2;
        f.pup.set(dv, 50);
        f.pup.trailOn = 'footF';
        f.ghost(0.2);
        FX.arc(f.x + U.rand(-20, 20), -1300, f.x, f.y - 40, { life: 0.06, w: 18, jag: 0.06, branch: 2 });
        m.focus = { x: o.x, y: (f.y + o.y) / 2 - 80, z: 0.9, k: 10 };
        return false;
      }
      if (!d.fin) {
        d.fin = true;
        d.finT = t;
        o.y = 0;
        o.onGround = true;
        m.ultFinish(c, 150, (o.x < W / 2 ? 1 : -1) * 380, -1050);
        m.impact(o.x, -60, 0.16);
        m.flash('255,255,255', 1);
        FX.arc(o.x, -1400, o.x, 0, { life: 0.5, w: 30, jag: 0.06, branch: 5 });
        for (let i = 0; i < 8; i++) {
          const a = Math.PI + (i / 7) * Math.PI;
          FX.arc(o.x, -10, o.x + Math.cos(a) * U.rand(220, 380), -10 + Math.sin(a) * U.rand(60, 200), { life: 0.3, w: 5, branch: 1 });
        }
        FX.boltBurst(o.x, -40, 60, 900, 1.8);
        FX.ring(o.x, 0, { r0: 20, r1: 460, life: 0.6, color: YEL, w: 12, flat: 0.22 });
        FX.ring(o.x, -60, { r0: 10, r1: 300, life: 0.45, color: '255,255,255', w: 7 });
        FX.debris(o.x, 0, 22, '242,194,27');
        FX.decal(o.x, 0, 220, 'zap', 10);
        FX.dust(o.x, 0, 16);
        m.cam.shake(34);
        m.cam.zoomPunch(0.1);
        m.gradeT.dark = 0;
        m.speed(0.5, o.x, -60, '#fff6c2');
        Au().play('boom', 1.3);
        Au().play('thunder', 1.4);
        f.y = -20;
        f.vy = -720;
        f.vx = -U.sign(o.x - f.x || 1) * 200;
        f.onGround = false;
        return false;
      }
      // hop off the crater, hero landing
      f.vy += 2700 * dt;
      f.x = U.clamp(f.x + (o.x < f.x ? 260 : -260) * dt, 40, W - 40);
      f.y += f.vy * dt;
      if (f.y >= 0) {
        if (!d.landed) {
          d.landed = true;
          FX.dust(f.x, 0, 10);
          FX.boltBurst(f.x, -5, 10, 300, 0.8);
          Au().play('land');
        }
        f.y = 0;
        f.vy = 0;
        f.onGround = true;
        f.pose(K.heroLand, 30);
      } else f.pose(PO.fall, 10);
      m.focus = { x: (f.x + o.x) / 2, y: -240, z: 0.85, k: 4 };
      return t > d.finT + 1.0 && d.landed;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.2, cancel: 0.1, lunge: 170, trail: 'handF', trailT: [0.02, 0.12],
      keys: [[0, K.jab0], [0.05, K.jab1, U.ease.out], [0.12, K.jab1], [0.2, K.idle]],
      hits: [{ t: 0.05, life: 0.06, ox: 46, oy: -76, hw: 30, hh: 18, dmg: 22, kb: [140, -30], stun: 0.3 }],
      fx(f) { if (f.at(0.05)) handZaps(f, 'F', 3); },
    },
    {
      dur: 0.26, cancel: 0.13, lunge: 210, trail: 'handF', trailT: [0.03, 0.15],
      keys: [[0, K.chop0], [0.07, K.chop1, U.ease.in2], [0.16, K.chop1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 48, oy: -66, hw: 34, hh: 26, dmg: 26, kb: [200, -40], stun: 0.34 }],
      fx(f) {
        if (f.at(0.07)) {
          handZaps(f, 'F', 4);
          FX.slash(f.x + f.facing * 26, f.y - 84, { r: 56, a0: -2.3, a1: 0.5, dir: f.facing, color: YEL, w: 12, life: 0.2 });
        }
      },
    },
    {
      dur: 0.46, cancel: 0.3, lunge: 260, trail: 'footF', trailT: [0.08, 0.28],
      keys: [[0, K.kickUp0], [0.09, K.kickUp0], [0.14, K.kickUp1, U.ease.out], [0.3, K.kickUp1], [0.46, K.kickUp2]],
      hits: [{ t: 0.13, life: 0.1, ox: 40, oy: -86, hw: 40, hh: 52, dmg: 40, kb: [380, -780], launch: true, heavy: true, shock: 1.5, spin: 8 }],
      fx(f, t, dt) {
        if (f.at(0.13)) {
          const J = f.pup.J;
          FX.arc(J.fF.x, J.fF.y, J.fF.x + f.facing * U.rand(10, 40), J.fF.y - 160, { life: 0.14, w: 4 });
          Au().play('zap');
        }
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.3, trail: 'footF', trailT: [0.06, 0.32],
    keys: [[0, K.airK0], [0.08, K.airK0], [0.14, K.airK1, U.ease.out], [0.42, K.airK1]],
    hits: [{ t: 0.1, life: 0.22, ox: 34, oy: -30, hw: 36, hh: 44, dmg: 30, kb: [300, -220], stun: 0.36, shock: 0.8 }],
    fx(f, t) {
      // lightning dive kick: drop at an angle like a bolt
      if (f.at(0.1)) {
        f.vx = f.facing * 760;
        f.vy = 980;
        f.grav = 0.5;
        Au().play('zap', 0.7);
      }
      if (t > 0.1 && t < 0.34) {
        const J = f.pup.J;
        FX.add({ type: 'zap', x: J.fF.x, y: J.fF.y, rot: Math.atan2(-f.vy, -f.vx) + U.rand(-0.4, 0.4), len: U.rand(20, 40), life: 0.08, size: 2.5, color: YEL });
      }
    },
  };

  const introKeys = [[0, K.heroLand], [0.75, K.heroLand], [0.95, K.introB, U.ease.out], [1.2, K.introB], [1.45, K.idle]];

  // ---------------- definition ----------------
  // ---------------- CPU game plan: speed. Charge up, punish anything slow from across the arena, hit and get out ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy, dir = c.dir;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // charged first: everything after is faster
    if (f.charged <= 0 && ai.ok(4) && (dist > 300 || r < 0.15)) { ai.press('ab', 4); return true; }
    // the lance is instant: anything they leave hanging at range gets a bolt through it
    if (ai.ok(0) && dist > 140 && dist < 900 && Math.abs(dy) < 80 && (c.rec > 0.08 || (o.state === 'ability' && !c.stance && dist > 260)) && r < 0.8) { ai.press('ab', 0); return true; }
    // a guard: blink round it and hit it from every side, or bring the sky down on it
    if (guarding && dist < 320 && ai.ok(1) && r < 0.55) { ai.press('ab', 1); return true; }
    if (guarding && dist > 180 && ai.ok(2) && r < 0.5) { ai.press('ab', 2); return true; }
    // hit and run: once they're guarding the string, he's already gone
    if (dist < 120 && o.state === 'blockstun' && f.dashCd <= 0 && r < 0.4) { ai.mx = -dir; ai.moveT = 0.3; ai.press('dash'); return true; }
    // out of reach: a lightning step straight in
    if (dist > 180 && dist < 520 && f.dashCd <= 0 && !c.threat && r < 0.3) { ai.mx = dir; ai.moveT = 0.2; ai.press('dash'); ai.punishT = 0.35; return true; }
    return false;
  }

  const VOLT = {
    id: 'volt',
    name: 'VOLT',
    title: 'The Thunder Flash',
    kanji: '雷',
    element: 'lightning',
    elementRGB: '242,194,27',
    ghostColor: 'rgb(242,194,27)',
    trailRGB: '242,194,27',
    bio: 'A courier from Storm Peak who outran a lightning strike — and caught it. Now nobody can see him move. He talks fast, fights faster, and has never once been on time for anything that matters.',
    style: { color: '#f2c21b', colorBack: '#d4a20f', glowRGB: '242,194,27', width: 6.0 },
    colors: { main: '#e8b40f', light: '#fff1b0', dark: '#8a6a00' },
    stats: { hp: 900, speed: 600, jump: 1100 },
    dash: { speed: 2150, dur: 0.16, cd: 0.32, air: 2 },
    ai: { range: [60, 300], abilityRate: 1.1, retreat: 0.35, dashRate: 2.6, think },
    bounce: 11,
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, dash: K.dash, runArms: [-1.3, 0.3, -1.5, 0.3] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {},
    jumpFx(f) {
      FX.boltBurst(f.x, f.y - 5, 6, 260, 0.6);
      FX.arc(f.x - 30, f.y - 4, f.x + 30, f.y - 4, { life: 0.1, w: 3, jag: 0.4 });
    },
    ambient(f, dt) {
      const J = f.pup.J;
      if (Math.random() < dt * 5) FX.add({ type: 'zap', x: J.hF.x, y: J.hF.y, rot: Math.random() * TAU, len: U.rand(10, 20), life: 0.06, size: 2, color: YEL });
      if (f.state === 'run') {
        f.ghost(0.03);
        if (Math.random() < dt * 16) FX.add({ type: 'zap', x: f.x - f.facing * 16, y: f.y - U.rand(2, 30), rot: f.facing > 0 ? Math.PI + U.rand(-0.3, 0.3) : U.rand(-0.3, 0.3), len: U.rand(16, 34), life: 0.07, size: 2.2, color: YEL, layer: 0 });
      }
    },
    dashFx(f) {
      f.d.lx = f.x;
      FX.boltBurst(f.x, f.y - 55, 8, 280, 0.6);
      Au().play('zap', 0.5);
    },
    dashTrail(f) {
      if (f.d.lx === undefined) f.d.lx = f.x;
      if (Math.abs(f.x - f.d.lx) > 30) {
        FX.arc(f.d.lx, f.y - 60 + U.rand(-25, 25), f.x, f.y - 60 + U.rand(-25, 25), { life: 0.14, w: 3, jag: 0.25 });
        f.d.lx = f.x;
      }
    },
    intro(f, tmp, t) {
      // the second fighter waits off-screen for their turn: Volt arrives as a lightning strike
      const waiting = f.side === 1 && f.m.phase === 'intro' && f.m.pt < 1.45;
      if (waiting || t < 0.3) {
        f.pup.alpha = 0;
        SL.copyPose(tmp, K.heroLand);
        return;
      }
      f.pup.alpha = 1;
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.3) || (!f.d.introBolt && t >= 0.3)) {
        f.d.introBolt = true;
        FX.arc(f.x + U.rand(-30, 30), f.y - 1100, f.x, f.y, { life: 0.32, w: 14, branch: 4 });
        FX.boltBurst(f.x, f.y - 20, 28, 600, 1.3);
        FX.ring(f.x, f.y, { r0: 10, r1: 200, life: 0.4, color: YEL, w: 7, flat: 0.25 });
        FX.decal(f.x, f.y, 70, 'zap', 4);
        FX.dust(f.x, f.y, 10);
        f.m.flash('255,250,210', 0.45);
        f.m.cam.shake(10);
        Au().play('thunder', 0.8);
      }
      if (f.at(0.95)) { handZaps(f, 'F', 8); Au().play('zap'); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.3 ? K.idle : K.victory);
      tmp[1] += Math.sin(t * 3) * 0.03;
      const J = f.pup.J;
      if (t > 0.3 && Math.random() < 0.35) FX.arc(J.hF.x, J.hF.y, J.hF.x + U.rand(-60, 60), J.hF.y - U.rand(200, 420), { life: 0.08, w: 3, jag: 0.25 });
      if (f.at(0.3)) { FX.boltBurst(J.hF.x, J.hF.y, 20, 400); Au().play('thunder', 0.5); }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(VOLT);
  SL.VoltKit = { flashLine, ICONS };
})();
