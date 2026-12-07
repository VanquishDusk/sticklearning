/* =====================================================================
   GRUDU — The Living Mountain (earth)
   A geomancer with stone gauntlets. Slow, armoured and patient: he
   bends the arena itself into walls, spikes and hands of rock.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const STONE = '#8d7456', STONE_L = '#b59c78', STONE_D = '#6b5038';
  const SRGB = '166,124,82';

  // ---------------- element ----------------
  SL.Elements.earth = {
    rgb: SRGB, card: 'rock', sfx: 'rock',
    hit(x, y, p) { FX.rockBurst(x, y, 6 * p, 380, 0.8); Au().play('rock', 0.7); },
    jump(x, y) { FX.rockBurst(x, y, 6, 260, 0.6, y); },
    mote(x, y, vx, vy) { FX.add({ type: 'rock', x, y, vx, vy, life: 0.4, size: 7, rot: Math.random() * 6, vr: 8, add: false, fill: STONE, color: '28,27,31' }); },
  };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.2, -0.05, 0.9, 1.9, 0.6, 2.1, 0.62, -0.68, -0.58, -0.4),
    block: P(-0.05, 0.2, 1.0, 2.4, 0.9, 2.5, 0.58, -0.62, -0.5, -0.35),
    jab0: P(0.12, -0.05, 0.6, 2.3, 0.6, 2.1, 0.62, -0.68, -0.58, -0.4),
    jab1: P(0.42, -0.1, 1.6, 0.05, 0.5, 2.0, 0.85, -0.6, -0.72, -0.2),
    hook0: P(0.0, -0.05, 0.9, 1.9, -0.3, 1.6, 0.6, -0.65, -0.55, -0.4),
    hook1: P(0.5, -0.12, 0.4, 2.2, 1.55, 0.35, 0.88, -0.6, -0.75, -0.2),
    hammer0: P(-0.25, -0.3, 3.0, 0.5, 2.8, 0.6, 0.6, -0.5, -0.5, -0.3),
    hammer1: P(0.75, 0.1, 1.3, 0.3, 1.1, 0.4, 1.15, -1.2, -0.7, -0.6),
    airS0: P(-0.2, -0.2, 3.0, 0.4, 2.9, 0.4, 1.2, -1.6, 0.3, -1.2),
    airS1: P(0.6, 0.1, 1.0, 0.2, 0.9, 0.3, 1.1, -1.6, 0.4, -1.3),
    stomp0: P(0.0, -0.1, 0.9, 1.8, 0.6, 2.0, 1.75, -1.7, -0.2, -0.2),
    stomp1: P(0.25, 0.05, 0.8, 1.8, 0.5, 2.0, 0.95, -0.8, -0.75, -0.3),
    shove: P(0.55, -0.15, 1.55, 0.0, -0.6, 0.9, 1.0, -0.7, -0.85, -0.1),
    gp0: P(-0.15, -0.3, 2.9, 0.3, 2.8, 0.4, 0.5, -0.5, -0.5, -0.3),
    gp1: P(1.05, 0.35, 0.45, 0.0, 0.35, 0.1, 1.45, -1.95, -0.6, -1.2),
    lift: P(-0.05, -0.4, 3.0, 0.3, 2.9, 0.35, 0.55, -0.6, -0.55, -0.5),
    crouch: P(0.5, -0.2, 0.8, 1.2, 0.6, 1.3, 1.35, -2.1, -0.35, -1.6),
    palmUp: P(0.1, -0.3, 1.2, 1.9, 1.0, 2.0, 0.7, -0.9, -0.6, -0.5),
    victory: P(-0.05, -0.25, 1.5, 1.6, 1.3, 1.75, 0.45, -0.35, -0.5, -0.25),
    introA: P(0.3, 0.2, 0.9, 1.6, 0.7, 1.7, 0.6, -0.65, -0.55, -0.4),
    introB: P(0.15, -0.2, 1.25, 1.65, 1.2, 1.75, 0.65, -0.7, -0.6, -0.4),
    cutin: P(0.2, -0.15, 1.5, 0.1, 0.9, 2.2, 0.45, -0.35, -0.45, -0.25),
    charge: P(1.05, 0.35, 0.45, 0.0, 0.35, 0.1, 1.45, -1.95, -0.6, -1.2),
    heroLand: P(0.55, 0.15, 0.25, 0.05, -0.9, 0.9, 1.35, -2.05, -0.15, -1.55),
    smash: P(0.9, 0.2, 1.0, 0.2, 0.9, 0.25, 1.4, -1.8, 0.2, -1.6),
    portrait: P(0.08, -0.05, 0.6, 2.2, 0.3, 2.3, 0.12, -0.05, -0.12, -0.05),
  };

  // ---------------- drawing helpers ----------------
  /** an irregular rock polygon (unit radius), cached per seed */
  const rockCache = new Map();
  function rockPts(seed, n) {
    const key = seed + '|' + n;
    let p = rockCache.get(key);
    if (p) return p;
    p = [];
    let r = seed * 9301 + 17;
    for (let i = 0; i < n; i++) {
      r = (r * 9301 + 49297) % 233280;
      const a = (i / n) * TAU, rr = 0.78 + 0.22 * (r / 233280);
      p.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    rockCache.set(key, p);
    return p;
  }
  function drawRock(ctx, x, y, rw, rh, rot, seed, fill) {
    const pts = rockPts(seed, 9);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const X = pts[i][0] * rw, Y = pts[i][1] * rh;
      if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    }
    ctx.closePath();
    ctx.fillStyle = fill || STONE;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    // light facet + crack
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(pts[5][0] * rw * 0.8, pts[5][1] * rh * 0.8);
    ctx.lineTo(pts[6][0] * rw * 0.8, pts[6][1] * rh * 0.8);
    ctx.lineTo(0, -rh * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pts[1][0] * rw * 0.9, pts[1][1] * rh * 0.9);
    ctx.lineTo(rw * 0.15, rh * 0.1);
    ctx.lineTo(rw * 0.3, -rh * 0.2);
    ctx.stroke();
    ctx.restore();
  }
  /** a rectangular slab / column of stone with ink outline and strata lines */
  function drawSlab(ctx, x, y, w, h, rot, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.fillStyle = fill || STONE;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-w / 2, h / 2);
    ctx.lineTo(-w / 2 + 2, -h / 2 + 8);
    ctx.lineTo(-w / 2 + 10, -h / 2);
    ctx.lineTo(w / 2 - 6, -h / 2 + 3);
    ctx.lineTo(w / 2, -h / 2 + 12);
    ctx.lineTo(w / 2 - 2, h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let yy = -h / 2 + 26; yy < h / 2 - 10; yy += 34) {
      ctx.moveTo(-w / 2 + 6, yy);
      ctx.lineTo(-w / 6, yy + 4);
      ctx.lineTo(w / 6, yy - 2);
      ctx.lineTo(w / 2 - 8, yy + 3);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(-w / 2 + 6, -h / 2 + 8, w * 0.22, h - 16);
    ctx.restore();
  }
  /** pointed stone spike rising from the ground */
  function drawSpike(ctx, x, y, w, h, lean) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x - w * 0.18 + lean, y - h * 0.6);
    ctx.lineTo(x + lean * 1.6, y - h);
    ctx.lineTo(x + w * 0.22 + lean, y - h * 0.55);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fillStyle = STONE;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.3, y - 2);
    ctx.lineTo(x - w * 0.1 + lean, y - h * 0.6);
    ctx.lineTo(x + lean * 1.5, y - h * 0.95);
    ctx.lineTo(x - w * 0.05, y - 2);
    ctx.closePath();
    ctx.fill();
  }
  /** the stone gauntlet worn over a hand */
  function gauntlet(ctx, e, h, s, size, flash) {
    const ang = Math.atan2(h.y - e.y, h.x - e.x);
    const k = s * size;
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-9 * k, -8 * k);
    ctx.lineTo(5 * k, -10.5 * k);
    ctx.lineTo(12.5 * k, -6 * k);
    ctx.lineTo(13.5 * k, 5.5 * k);
    ctx.lineTo(6 * k, 10 * k);
    ctx.lineTo(-8 * k, 9 * k);
    ctx.lineTo(-11 * k, 0);
    ctx.closePath();
    ctx.fillStyle = flash ? '#ffffff' : STONE;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6 * s;
    ctx.stroke();
    // knuckle ridge + cuff band
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(7 * k, -8 * k); ctx.lineTo(9 * k, 0); ctx.lineTo(7 * k, 8 * k);
    ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#3f6f24';
    ctx.beginPath();
    ctx.moveTo(-9 * k, -8 * k); ctx.lineTo(-5 * k, -8.6 * k); ctx.lineTo(-4 * k, 9 * k); ctx.lineTo(-8 * k, 9 * k); ctx.lineTo(-11 * k, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function fistDust(f, hand, n) {
    const J = f.pup.J, h = hand === 'B' ? J.hB : J.hF;
    for (let i = 0; i < n; i++) FX.add({ type: 'rock', x: h.x + U.rand(-6, 6), y: h.y + U.rand(-6, 6), vx: U.rand(-90, 90) + f.facing * 60, vy: U.rand(-200, -40), ay: 1400, life: 0.5, size: U.rand(2.5, 5), rot: Math.random() * 6, vr: U.rand(-10, 10), add: false, floor: f.y, fill: STONE, color: '28,27,31' });
  }

  // ---------------- icons ----------------
  function iconRock(ctx, x, y, r, seed) {
    const pts = rockPts(seed, 8);
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const X = x + pts[i][0] * r, Y = y + pts[i][1] * r;
      if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    }
    ctx.closePath();
    ctx.fill();
  }
  const ICONS = {
    boulder(ctx, s) {
      iconRock(ctx, 0.12 * s, -0.02 * s, 0.32 * s, 3);
      ctx.fillRect(-0.5 * s, -0.12 * s, 0.18 * s, 0.05 * s);
      ctx.fillRect(-0.52 * s, 0.04 * s, 0.22 * s, 0.05 * s);
    },
    spikes(ctx, s) {
      for (let i = 0; i < 4; i++) {
        const x = (-0.42 + i * 0.27) * s, h = (0.3 + i * 0.13) * s;
        ctx.beginPath();
        ctx.moveTo(x - 0.11 * s, 0.4 * s); ctx.lineTo(x + 0.02 * s, 0.4 * s - h * 1.3); ctx.lineTo(x + 0.11 * s, 0.4 * s);
        ctx.fill();
      }
    },
    quake(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      ctx.beginPath();
      ctx.moveTo(-0.5 * s, 0.1 * s);
      ctx.lineTo(-0.3 * s, 0.1 * s); ctx.lineTo(-0.2 * s, -0.25 * s); ctx.lineTo(-0.05 * s, 0.35 * s);
      ctx.lineTo(0.1 * s, -0.15 * s); ctx.lineTo(0.22 * s, 0.2 * s); ctx.lineTo(0.3 * s, 0.1 * s); ctx.lineTo(0.5 * s, 0.1 * s);
      ctx.stroke();
      ctx.fillRect(-0.5 * s, 0.38 * s, s, 0.08 * s);
    },
    wall(ctx, s) {
      ctx.fillRect(-0.12 * s, -0.42 * s, 0.3 * s, 0.84 * s);
      ctx.beginPath();
      ctx.moveTo(-0.5 * s, 0); ctx.lineTo(-0.25 * s, -0.16 * s); ctx.lineTo(-0.25 * s, 0.16 * s);
      ctx.fill();
      ctx.fillRect(0.26 * s, -0.04 * s, 0.24 * s, 0.08 * s);
    },
    grasp(ctx, s) {
      // stone hand rising from the ground
      ctx.fillRect(-0.5 * s, 0.36 * s, s, 0.08 * s);
      ctx.fillRect(-0.18 * s, -0.05 * s, 0.36 * s, 0.42 * s);
      for (let i = 0; i < 4; i++) ctx.fillRect((-0.18 + i * 0.095) * s, -0.4 * s, 0.075 * s, 0.38 * s);
      ctx.fillRect(0.18 * s, -0.08 * s, 0.14 * s, 0.07 * s);
    },
    cataclysm(ctx, s) {
      ctx.fillRect(-0.48 * s, -0.3 * s, 0.26 * s, 0.6 * s);
      ctx.fillRect(0.22 * s, -0.3 * s, 0.26 * s, 0.6 * s);
      iconRock(ctx, 0, 0, 0.16 * s, 5);
      ctx.fillRect(-0.5 * s, 0.38 * s, s, 0.08 * s);
    },
  };

  // ---------------- abilities ----------------
  const boulderKeys = [[0, K.idle], [0.1, K.stomp0, U.ease.out], [0.2, K.stomp1, U.ease.in2], [0.36, K.stomp1], [0.42, K.shove, U.ease.out], [0.58, K.shove], [0.7, K.idle]];
  const spikeKeys = [[0, K.gp0], [0.18, K.gp0], [0.24, K.gp1, U.ease.in2], [0.5, K.gp1], [0.62, K.idle]];
  const quakeKeys = [[0, K.crouch], [0.1, K.crouch], [0.2, K.gp0, U.ease.out], [0.38, K.gp0], [0.46, K.gp1, U.ease.in2], [0.7, K.gp1], [0.82, K.idle]];
  const wallKeys = [[0, K.idle], [0.08, K.palmUp, U.ease.out], [0.24, K.lift, U.ease.out], [0.72, K.lift], [0.8, K.hook0], [0.86, K.shove, U.ease.out], [1.05, K.shove], [1.15, K.idle]];
  const graspKeys = [[0, K.idle], [0.12, K.gp0, U.ease.out], [0.22, K.gp1, U.ease.in2], [0.45, K.gp1], [0.6, K.palmUp], [0.8, K.palmUp], [0.86, K.lift, U.ease.out], [1.1, K.lift], [1.2, K.idle]];

  const abilities = [
    {
      id: 'boulder', name: 'Boulder Toss', cd: 4,
      desc: 'Stomp a boulder up out of the ground and punch it at the foe. Crushes guards.',
      icon: ICONS.boulder,
      ai: { gb: true, range: [220, 1100], w: 1.25 },
      ground: true,
      start(f) { f.vx = 0; f.armor = 1; },
      update(f, t, dt, m) {
        const d = f.d;
        f.keys(boulderKeys, t);
        if (f.at(0.2)) {
          d.rx = f.x + f.facing * 62;
          d.ry = 30;
          FX.rockBurst(d.rx, f.y - 4, 10, 320, 0.8, f.y);
          FX.dust(d.rx, f.y, 6);
          FX.decal(d.rx, f.y, 30, 'crack', 4);
          m.cam.shake(6);
          Au().play('rock');
          d.rock = m.addEnt({
            kind: 'fx', layer: 'front', x: d.rx, y: f.y + 30, rot: 0, dead: false, life: 0.24,
            update(dt2) { this.life -= dt2; if (this.life <= 0) this.dead = true; },
            draw(ctx) { drawRock(ctx, this.x, this.y, 30, 26, this.rot, 4); },
          });
        }
        if (d.rock && t < 0.42) {
          const k = U.ease.out(U.clamp((t - 0.2) / 0.16, 0, 1));
          d.rock.x = d.rx;
          d.rock.y = f.y + 30 - 112 * k;
          d.rock.rot = k * 0.6;
        }
        if (f.at(0.42)) {
          if (d.rock) d.rock.dead = true;
          boulder(f, m, d.rx, f.y - 82);
          fistDust(f, 'F', 6);
          FX.ring(d.rx, f.y - 82, { r0: 10, r1: 80, life: 0.2, color: '255,255,255', w: 5 });
          m.cam.shake(8);
          Au().play('heavy');
          f.vx = -f.facing * 80;
        }
        if (t >= 0.7) { f.armor = 0; return true; }
      },
      cancel(f) { f.armor = 0; if (f.d.rock) f.d.rock.dead = true; },
    },
    {
      id: 'spikes', name: 'Tectonic Spikes', cd: 6.5,
      desc: 'Pound the earth: a racing line of stone spikes erupts toward the foe, juggling them into a giant final spike.',
      icon: ICONS.spikes,
      ai: { range: [120, 820], w: 1.15, cond: (f, o) => o.y > -160 },
      ground: true,
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.keys(spikeKeys, t);
        if (t < 0.2) { fistDust(f, 'F', 1); fistDust(f, 'B', 1); }
        if (f.at(0.24)) {
          const x = f.x + f.facing * 50;
          FX.rockBurst(x, f.y - 4, 14, 360, 0.9, f.y);
          FX.ring(x, f.y, { r0: 10, r1: 110, life: 0.3, color: SRGB, w: 5, flat: 0.25 });
          FX.decal(x, f.y, 50, 'crack', 6);
          m.cam.shake(10);
          Au().play('quake', 0.4);
          Au().play('rock');
          m.addEnt(new SpikeWave(f, x, f.y, f.facing));
        }
        if (t >= 0.62) return true;
      },
    },
    {
      id: 'quake', name: 'Quake Stomp', cd: 7,
      desc: 'Leap and hammer the ground: a shockwave tears along the floor and rubble rains down. Crushes guards.',
      icon: ICONS.quake,
      ai: { gb: true, range: [0, 460], w: 1.1, cond: (f, o) => o.y > -120 },
      start(f) {
        f.armor = 1;
        f.vx = 0;
        f.d.ph = 0;
      },
      update(f, t, dt, m) {
        const d = f.d;
        if (d.ph === 0) {
          f.keys(quakeKeys, t);
          if (f.at(0.18)) {
            if (f.onGround) { f.vy = -620; f.onGround = false; f.plat = null; }
            f.vx = U.clamp((f.opp.x - f.x) * 1.2, -260, 260);
            Au().play('whoosh');
            FX.dust(f.x, f.y, 6);
          }
          if (t > 0.36 && t < 0.46) f.vy = Math.max(f.vy, 300);
          if (t > 0.42) f.grav = 2.4;
          if (t > 0.3 && f.onGround) {
            d.ph = 1;
            d.t1 = t;
            f.vx = 0;
            m.clearHitboxes(f);
            const y = f.y;
            // shockwave both ways along the ground
            m.addHitbox({ owner: f, x: f.x, y: y - 26, hw: 360, hh: 30, life: 0.12, dmg: 40, kb: [260, -720], kbDir: 'away', launch: true, heavy: true, guardBreak: true, element: 'earth', spin: 4, clash: false });
            m.addHitbox({ owner: f, x: f.x, y: y - 60, hw: 90, hh: 60, life: 0.1, dmg: 14, kb: [300, -400], kbDir: 'away', launch: true, element: 'earth', clash: false });
            FX.rockBurst(f.x, y - 4, 26, 600, 1.2, y);
            FX.ring(f.x, y, { r0: 20, r1: 380, life: 0.5, color: SRGB, w: 9, flat: 0.2 });
            FX.ring(f.x, y, { r0: 10, r1: 220, life: 0.35, color: '255,255,255', w: 5, flat: 0.25 });
            FX.decal(f.x, y, 150, 'crack', 8);
            FX.dust(f.x - 160, y, 8, -1);
            FX.dust(f.x + 160, y, 8, 1);
            m.cam.shake(22);
            m.cam.zoomPunch(0.06);
            Au().play('quake');
            Au().play('boom', 0.5);
            m.addEnt(new Rubble(f, m, f.opp.x));
          }
          if (t > 1.4) { f.armor = 0; f.grav = 1; return true; }
        } else {
          f.pose(K.smash, 30);
          f.grav = 1;
          if (t - d.t1 > 0.36) { f.armor = 0; return true; }
        }
        return false;
      },
      cancel(f) { f.armor = 0; },
    },
    {
      id: 'wall', name: 'Stone Bulwark', cd: 9,
      desc: 'Raise a wall of rock that swallows projectiles and shoves the foe back, then punch it across the arena.',
      icon: ICONS.wall,
      ai: { range: [100, 760], w: 1.0 },
      ground: true,
      start(f) { f.vx = 0; f.armor = 1; },
      update(f, t, dt, m) {
        const d = f.d;
        f.keys(wallKeys, t);
        if (f.at(0.12)) {
          d.wall = m.addEnt(new Wall(f, m, f.x + f.facing * 92, f.y));
          Au().play('quake', 0.35);
          Au().play('rock');
          m.cam.shake(8);
        }
        if (f.at(0.86) && d.wall && !d.wall.dead) {
          d.wall.launch();
          fistDust(f, 'F', 8);
          m.cam.shake(10);
          Au().play('heavy');
        }
        if (t >= 1.15) { f.armor = 0; return true; }
      },
      cancel(f) {
        f.armor = 0;
        // an un-thrown wall crumbles where it stands
        if (f.d.wall && !f.d.wall.sliding) f.d.wall.crumble();
      },
    },
    {
      id: 'grasp', name: 'Earthen Grasp', cd: 10,
      desc: 'A giant stone hand bursts up under the foe, petrifies them in its fist, then crushes them.',
      icon: ICONS.grasp,
      ai: { gb: true, range: [150, 1300], w: 1.0, cond: (f, o) => o.y > -200 },
      ground: true,
      start(f, m) {
        const o = f.opp;
        f.d.tx = U.clamp(o.x + o.vx * 0.3, 60, m.arena.width - 60);
        f.vx = 0;
      },
      update(f, t, dt, m) {
        f.keys(graspKeys, t);
        if (f.at(0.22)) {
          const J = f.pup.J;
          FX.rockBurst(J.hF.x, f.y - 4, 12, 300, 0.8, f.y);
          FX.decal(J.hF.x, f.y, 40, 'crack', 5);
          m.cam.shake(8);
          Au().play('rock');
          Au().play('quake', 0.3);
          f.d.hand = m.addEnt(new StoneHand(f, f.d.tx, f.x));
        }
        if (t >= 1.2) return true;
      },
    },
  ];

  /** Boulder Toss projectile */
  function boulder(f, m, x, y) {
    return f.proj({
      x, y, vx: f.facing * 1120, vy: -60, gravity: 260, r: 32, life: 1.6, dmg: 44, kb: [420, -360], stun: 0.5, launch: true, heavy: true, guardBreak: true, element: 'earth', rot: 0, spin: 9,
      onUpdate(p, dt) {
        p.rot += p.spin * dt * U.sign(p.vx);
        if (Math.random() < 0.4) FX.add({ type: 'smoke', x: p.x - U.sign(p.vx) * 20, y: p.y + U.rand(-10, 10), vx: -p.vx * 0.1, vy: U.rand(-30, 10), drag: 2, life: 0.4, size: 10, size1: 22, color: '176,150,118', add: false, alpha: 0.45, layer: 0 });
      },
      render(ctx, p) { drawRock(ctx, p.x, p.y, 32, 28, p.rot, 4); },
      onDie(p, mm, why) {
        // it shatters into shrapnel that still hurts anyone close by
        if (why !== 'hit') mm.addHitbox({ owner: f, x: p.x, y: Math.min(p.y, -40), hw: 80, hh: 60, life: 0.08, dmg: 16, kb: [260, -380], launch: true, element: 'earth', kbDir: 'away', clash: false });
        FX.rockBurst(p.x, p.y, 20, 460, 1.1, why === 'ground' ? -2 : 0);
        FX.dust(p.x, Math.min(0, p.y + 20), 6);
        mm.cam.shake(7);
        Au().play('crumble');
      },
    });
  }

  /** a line of stone spikes racing along the ground */
  class SpikeWave {
    constructor(f, x, y, dir) {
      this.kind = 'hazard';
      this.layer = 'front';
      this.f = f;
      this.x = x;
      this.y = y;
      this.dir = dir;
      this.t = 0;
      this.dist = 0;
      this.next = 0;
      this.n = 0;
      this.spikes = [];
      this.dead = false;
    }
    update(dt, m) {
      this.t += dt;
      const W = m.arena.width;
      // a small spike connected: the giant spike erupts right under the juggled foe
      if (this.bigT !== undefined) {
        this.bigT -= dt;
        if (this.bigT <= 0) {
          const tg = this.bigTarget;
          this.bigT = undefined;
          this.spawn(m, U.clamp(tg.x + tg.vx * 0.05, 40, W - 40), true);
        }
      }
      if (!this.done) {
        this.dist += 1000 * dt;
        while (this.dist >= this.next && !this.done) {
          const x = this.x + this.dir * (this.next + 50);
          if (x < 30 || x > W - 30 || this.n >= 9) { this.done = true; break; }
          this.n++;
          const fin = this.n === 9 || (this.dir > 0 ? x + 150 > W - 30 : x - 150 < 30);
          this.spawn(m, x, fin);
          this.next += 78;
          if (fin) this.done = true;
        }
      }
      for (const s of this.spikes) s.t += dt;
      if (this.done && this.bigT === undefined && this.spikes.every((s) => s.t > 0.9)) this.dead = true;
      if (this.t > 3) this.dead = true;
    }
    spawn(m, x, big) {
      const h = big ? 230 : 70 + this.n * 9;
      this.spikes.push({ x, t: 0, h, w: big ? 70 : 38, lean: U.rand(-6, 6) + this.dir * 4, big });
      m.addHitbox({
        owner: this.f, x, y: this.y - h / 2, hw: big ? 38 : 24, hh: h / 2, life: 0.12, dmg: big ? 34 : 11, kb: big ? [200, -1000] : [140, -620], launch: true, heavy: big, element: 'earth', kbDir: this.dir, spin: big ? 6 : 0, clash: false,
        onHit: big ? null : (tg, res) => {
          if (res === 'hit' && !this.done) { this.done = true; this.bigT = 0.2; this.bigTarget = tg; }
        },
      });
      FX.rockBurst(x, this.y - 4, big ? 12 : 4, big ? 420 : 240, big ? 1 : 0.6, this.y);
      FX.dust(x, this.y, 2);
      m.cam.shake(big ? 12 : 3);
      Au().play(big ? 'heavy' : 'rock', big ? 1 : 0.4);
    }
    draw(ctx) {
      for (const s of this.spikes) {
        if (s.t > 0.9) continue;
        const rise = U.ease.out(Math.min(1, s.t / 0.07));
        const sink = s.t > 0.55 ? (s.t - 0.55) / 0.35 : 0;
        const h = s.h * rise * (1 - sink);
        if (h < 2) continue;
        drawSpike(ctx, s.x, this.y + 2, s.w, h, s.lean);
      }
    }
  }

  /** rocks falling from the sky after a Quake Stomp */
  class Rubble {
    constructor(f, m, x) {
      this.kind = 'hazard';
      this.layer = 'front';
      this.f = f;
      this.t = 0;
      this.dead = false;
      this.rocks = [];
      const W = m.arena.width;
      for (let i = 0; i < 4; i++) {
        this.rocks.push({ x: U.clamp(x + U.rand(-220, 220), 60, W - 60), y: -760 - i * 140, vy: 300, r: U.rand(14, 24), rot: Math.random() * 6, seed: 1 + i, live: true });
      }
    }
    update(dt, m) {
      this.t += dt;
      for (const r of this.rocks) {
        if (!r.live) continue;
        r.vy += 2400 * dt;
        r.y += r.vy * dt;
        r.rot += dt * 5;
        if (!r.hb && r.y > -320) {
          r.hb = m.addHitbox({ owner: this.f, attach: r, x: r.x, y: r.y, hw: r.r, hh: r.r, life: 0.6, dmg: 10, kb: [120, -260], stun: 0.35, element: 'earth', kbDir: 'away', clash: false, once: true });
        }
        if (r.y >= -r.r) {
          r.live = false;
          if (r.hb) r.hb.dead = true;
          FX.rockBurst(r.x, -6, 8, 300, 0.8);
          FX.dust(r.x, 0, 3);
          m.cam.shake(4);
          Au().play('rock', 0.5);
        }
      }
      if (this.rocks.every((r) => !r.live) || this.t > 3) this.dead = true;
    }
    draw(ctx) {
      for (const r of this.rocks) {
        if (!r.live || r.y < -1200) continue;
        drawRock(ctx, r.x, r.y, r.r, r.r * 0.9, r.rot, r.seed);
      }
    }
  }

  /** Stone Bulwark: a wall that eats projectiles, then slides when punched */
  class Wall {
    constructor(f, m, x, y) {
      this.kind = 'fx';
      this.layer = 'front';
      this.f = f;
      this.m = m;
      this.x = U.clamp(x, 50, m.arena.width - 50);
      this.y = y;
      this.h = 0;
      this.H = 170;
      this.hw = 30;
      this.t = 0;
      this.dead = false;
      this.facing = f.facing;
      this.hp = 4;
      // rising wall knocks up anyone standing on it
      m.addHitbox({ owner: f, x: this.x, y: y - 50, hw: 34, hh: 50, life: 0.12, dmg: 16, kb: [180, -620], launch: true, element: 'earth', kbDir: f.facing, clash: false });
      FX.rockBurst(this.x, y - 4, 14, 380, 1, y);
      FX.decal(this.x, y, 50, 'crack', 6);
    }
    launch() {
      this.sliding = true;
      this.vx = this.facing * 1150;
      this.st = 0;
      this.hb = this.m.addHitbox({ owner: this.f, attach: this, ox: 0, oy: -this.H / 2, x: this.x, y: this.y - this.H / 2, hw: this.hw + 6, hh: this.H / 2, life: 0.75, dmg: 42, kb: [700, -460], launch: true, heavy: true, guardBreak: true, element: 'earth', kbDir: this.facing, spin: 5, clash: false, once: true, onHit: () => { this.crumble(); } });
      FX.ring(this.x, this.y - this.H / 2, { r0: 10, r1: 120, life: 0.25, color: '255,255,255', w: 5, flat: 1.4 });
    }
    crumble() {
      if (this.dead) return;
      this.dead = true;
      if (this.hb) this.hb.dead = true;
      for (let i = 0; i < 4; i++) FX.rockBurst(this.x, this.y - this.h * (0.2 + i * 0.22), 8, 420, 1, this.y);
      FX.dust(this.x, this.y, 8);
      this.m.cam.shake(8);
      Au().play('crumble');
    }
    update(dt, m) {
      this.t += dt;
      if (m.phase !== 'fight' && m.phase !== 'ko') { this.dead = true; return; }
      this.h = this.H * U.ease.out(Math.min(1, this.t / 0.14));
      const top = this.y - this.h;
      // swallow enemy projectiles
      for (const e of m.ents) {
        if (e.kind !== 'proj' || e.dead || e.owner === this.f) continue;
        if (Math.abs(e.x - this.x) < this.hw + e.r && e.y > top - e.r && e.y < this.y + 4) {
          e.die(m, 'clash');
          FX.rockBurst(e.x, e.y, 8, 300, 0.8, this.y);
          Au().play('rock', 0.6);
          if (--this.hp <= 0) { this.crumble(); return; }
        }
      }
      // solid to the foe
      const o = this.f.opp;
      if (o.hp > 0 && o.y > top + 10 && Math.abs(o.x - this.x) < this.hw + 18 && !this.sliding) {
        const side = U.sign(o.x - this.x) || this.facing;
        o.x = this.x + side * (this.hw + 18);
      }
      if (this.sliding) {
        this.st += dt;
        this.x += this.vx * dt;
        if (Math.random() < dt * 40) FX.dust(this.x - this.facing * 20, this.y, 1, -this.facing);
        if (this.x < 40 || this.x > m.arena.width - 40 || this.st > 0.7) this.crumble();
      } else if (this.t > 2.2) this.crumble();
    }
    draw(ctx) {
      if (this.h < 2) return;
      const wob = this.sliding ? Math.sin(this.st * 60) * 0.02 : 0;
      drawSlab(ctx, this.x, this.y - this.h / 2 + 2, this.hw * 2, this.h, wob);
      if (this.hp < 4) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x - 12, this.y - this.h * 0.8);
        ctx.lineTo(this.x + 4, this.y - this.h * 0.6);
        ctx.lineTo(this.x - 6, this.y - this.h * 0.45);
        if (this.hp < 3) { ctx.moveTo(this.x + 14, this.y - this.h * 0.3); ctx.lineTo(this.x, this.y - this.h * 0.2); }
        ctx.stroke();
      }
    }
  }

  /** Earthen Grasp: telegraph, a stone hand erupts and closes, then crushes */
  class StoneHand {
    constructor(f, x, fromX) {
      this.kind = 'hazard';
      this.layer = 'front';
      this.f = f;
      this.x = x;
      this.fromX = fromX;
      this.t = 0;
      this.dead = false;
      this.grip = 0;
    }
    update(dt, m) {
      this.t += dt;
      const t = this.t, f = this.f, o = f.opp;
      if (t < 0.5) {
        // the hand follows the foe underground until just before it erupts
        if (t < 0.36) this.x = U.clamp(U.damp(this.x, o.x + o.vx * 0.15, 5, dt), 60, m.arena.width - 60);
        const k = Math.min(1, t / 0.32);
        if (k < 1 && Math.random() < 0.6) FX.add({ type: 'rock', x: U.lerp(this.fromX, this.x, k), y: -4, vx: U.rand(-40, 40), vy: U.rand(-200, -80), ay: 1400, life: 0.4, size: U.rand(3, 5), rot: Math.random() * 6, vr: 8, add: false, floor: 0, fill: STONE, color: '28,27,31' });
        if (Math.random() < dt * 20) FX.dust(this.x + U.rand(-40, 40), 0, 1);
      }
      if (t >= 0.5 && !this.up) {
        this.up = true;
        m.addHitbox({ owner: f, x: this.x, y: -60, hw: 60, hh: 64, life: 0.12, dmg: 26, kb: [0, -120], freeze: 0.9, encase: 'stone', element: 'earth', kbDir: 'away', clash: false, onHit: (tg, res) => { if (res === 'hit' && tg.state === 'frozen') this.caught = tg; } });
        FX.rockBurst(this.x, -6, 18, 460, 1.1);
        FX.ring(this.x, 0, { r0: 10, r1: 150, life: 0.35, color: SRGB, w: 6, flat: 0.25 });
        FX.decal(this.x, 0, 80, 'crack', 7);
        m.cam.shake(12);
        Au().play('quake', 0.5);
        Au().play('rock');
      }
      if (this.up) {
        this.grip = U.damp(this.grip, t > 0.62 ? 1 : 0, 14, dt);
        // hold the petrified foe in place, lifted a little
        if (this.caught && this.caught.state === 'frozen') {
          this.caught.x = U.damp(this.caught.x, this.x, 10, dt);
          this.caught.vx = 0;
        }
      }
      if (t >= 1.15 && !this.crushed) {
        this.crushed = true;
        m.addHitbox({ owner: f, x: this.x, y: -70, hw: 54, hh: 76, life: 0.1, dmg: 34, kb: [380, -760], launch: true, heavy: true, element: 'earth', kbDir: f.facing, spin: 6, clash: false });
        FX.rockBurst(this.x, -90, 26, 560, 1.3);
        m.cam.shake(16);
        m.impact(this.x, -80, 0.08);
        Au().play('crumble');
        Au().play('heavy');
      }
      if (t > 1.45) this.dead = true;
    }
    draw(ctx) {
      const t = this.t;
      if (t < 0.5) {
        const pulse = 0.6 + 0.4 * Math.sin(t * 40);
        ctx.fillStyle = 'rgba(141,116,86,' + 0.45 * pulse + ')';
        ctx.beginPath();
        ctx.ellipse(this.x, 4, 66 * Math.min(1, t * 4), 12, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#6b5038';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -t * 60;
        ctx.stroke();
        ctx.setLineDash([]);
        return;
      }
      const rise = U.ease.out(U.clamp((t - 0.5) / 0.12, 0, 1)) * (t > 1.15 ? Math.max(0, 1 - (t - 1.15) / 0.25) : 1);
      if (rise <= 0.01) return;
      const x = this.x, base = 4, top = -190 * rise, g = this.grip;
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      // forearm
      ctx.fillStyle = STONE;
      ctx.beginPath();
      ctx.moveTo(x - 40, base);
      ctx.lineTo(x - 34, top + 80);
      ctx.lineTo(x + 34, top + 80);
      ctx.lineTo(x + 40, base);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // palm
      ctx.beginPath();
      ctx.moveTo(x - 46, top + 92);
      ctx.lineTo(x - 50, top + 40);
      ctx.lineTo(x + 50, top + 40);
      ctx.lineTo(x + 46, top + 92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // fingers: open (up) -> closed (curled over the top)
      for (let i = 0; i < 4; i++) {
        const fx0 = x - 42 + i * 26;
        const len = 66 - Math.abs(i - 1.5) * 8;
        const ang = -Math.PI / 2 + g * (1.9 - i * 0.12);
        const mx = fx0 + Math.cos(ang) * len * 0.55, my = top + 40 + Math.sin(ang) * len * 0.55;
        const a2 = ang + g * 0.9;
        const ex = mx + Math.cos(a2) * len * 0.5, ey = my + Math.sin(a2) * len * 0.5;
        ctx.lineCap = 'round';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 22;
        ctx.beginPath(); ctx.moveTo(fx0 + 8, top + 42); ctx.lineTo(mx + 8, my); ctx.lineTo(ex + 8, ey); ctx.stroke();
        ctx.strokeStyle = i % 2 ? STONE : STONE_L;
        ctx.lineWidth = 16;
        ctx.beginPath(); ctx.moveTo(fx0 + 8, top + 42); ctx.lineTo(mx + 8, my); ctx.lineTo(ex + 8, ey); ctx.stroke();
      }
      // thumb
      const ta = -Math.PI * 0.85 + g * 1.4;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 24;
      ctx.beginPath(); ctx.moveTo(x - 44, top + 76); ctx.lineTo(x - 44 + Math.cos(ta) * 46, top + 76 + Math.sin(ta) * 46); ctx.stroke();
      ctx.strokeStyle = STONE_D;
      ctx.lineWidth = 18;
      ctx.beginPath(); ctx.moveTo(x - 44, top + 76); ctx.lineTo(x - 44 + Math.cos(ta) * 46, top + 76 + Math.sin(ta) * 46); ctx.stroke();
      ctx.restore();
    }
  }

  /** column of rock that shoots up from the ground (ultimate) */
  class Column {
    constructor(x, w) { this.x = x; this.w = w; this.top = 0; this.t = 0; this.kind = 'fx'; this.layer = 'back'; this.dead = false; this.fade = 1; }
    update(dt) { this.t += dt; if (this.sinking) { this.top = Math.min(0, this.top + 900 * dt); if (this.top >= -2) this.dead = true; } }
    draw(ctx) {
      const h = -this.top;
      if (h < 4) return;
      drawSlab(ctx, this.x, -h / 2 + 2, this.w, h + 4, 0, STONE_D);
    }
  }
  /** big flying slab (ultimate) */
  class Slab {
    constructor(x, y, w, h) { this.x = x; this.y = y; this.w = w; this.h = h; this.rot = 0; this.kind = 'fx'; this.layer = 'front'; this.dead = false; }
    update() {}
    draw(ctx) { drawSlab(ctx, this.x, this.y, this.w, this.h, this.rot); }
  }

  // ---------------- ultimate ----------------
  const ultimate = {
    name: 'Tectonic Cataclysm',
    kanji: '天地崩壊',
    desc: 'A rock pillar, two crushing mountain slabs, then a titan punch into the earth. Once per match.',
    icon: ICONS.cataclysm,
    start(c, m) {
      c.d = { lastGrind: 0, gn: 0 };
      c.f.grav = 0;
      Au().play('quake', 0.6);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const W = m.arena.width;
      // ---- the earth answers ----
      if (t < 0.65) {
        f.pose(K.charge, 18);
        m.focus = { x: f.x, y: f.y - 70, z: 1.3, k: 6 };
        m.gradeT.dark = 0.5;
        m.cam.shake(3 + t * 6);
        if (Math.random() < 0.6) FX.add({ type: 'rock', x: f.x + U.rand(-260, 260), y: -4, vx: U.rand(-20, 20), vy: U.rand(-240, -120), ay: -60, life: 0.8, size: U.rand(3, 7), rot: Math.random() * 6, vr: U.rand(-6, 6), add: false, fill: STONE, color: '28,27,31' });
        if (Math.random() < dt * 10) FX.dust(f.x + U.rand(-200, 200), 0, 1);
        return false;
      }
      // ---- pillar launch ----
      if (!d.pillar) {
        d.pillar = m.addEnt(new Column(o.x, 110));
        d.ox = U.clamp(o.x, 260, W - 260);
        d.oy = o.y;
        o.setState('ultVictim', true);
        o.vx = o.vy = 0;
        o.stoned = false;
        FX.rockBurst(o.x, -6, 30, 700, 1.3);
        FX.ring(o.x, 0, { r0: 20, r1: 260, life: 0.45, color: SRGB, w: 8, flat: 0.22 });
        FX.decal(o.x, 0, 160, 'crack', 10);
        m.flash('255,240,210', 0.35);
        m.cam.shake(20);
        m.ultHit(c, 22, { power: 1.6, stop: 0.06, shake: 18, sfx: 'heavy' });
        Au().play('quake');
        Au().play('rock');
        f.pup.snap(K.gp1);
      }
      if (t < 1.1) {
        const k = U.ease.out(U.clamp((t - 0.65) / 0.4, 0, 1));
        o.x = U.damp(o.x, d.ox, 8, dt);
        d.pillar.x = o.x;
        o.y = U.lerp(Math.min(d.oy, 0), -380, k);
        d.pillar.top = Math.max(-300, o.y);
        o.onGround = false;
        o.pup.set(PO.launched, 20);
        f.pose(K.gp1, 20);
        m.focus = { x: (f.x + o.x) / 2, y: -230, z: 0.85, k: 5 };
        return false;
      }
      // ---- two mountain slabs ----
      if (!d.slabs) {
        d.slabs = true;
        d.sT = t;
        d.pillar.sinking = true;
        d.L = m.addEnt(new Slab(o.x - 460, 60, 120, 260));
        d.R = m.addEnt(new Slab(o.x + 460, 60, 120, 260));
        for (const s of [d.L, d.R]) { FX.rockBurst(s.x, -6, 20, 520, 1.2); FX.decal(s.x, 0, 90, 'crack', 8); }
        f.pup.snap(K.lift);
        m.cam.shake(14);
        Au().play('quake', 0.8);
      }
      const gap = 60 + 10;
      if (t < d.sT + 0.45) {
        const k = U.clamp((t - d.sT) / 0.45, 0, 1), ke = U.ease.in2(k);
        // rise out of the ground, then swing in toward the foe
        const cy = o.y - 60;
        d.L.x = U.lerp(o.x - 460, o.x - gap, ke);
        d.R.x = U.lerp(o.x + 460, o.x + gap, ke);
        d.L.y = d.R.y = U.lerp(60, cy, U.ease.out(Math.min(1, k * 1.6)));
        d.L.rot = (1 - k) * -0.5;
        d.R.rot = (1 - k) * 0.5;
        o.y = -380 + Math.sin(t * 10) * 4;
        o.pup.set(PO.look, 12);
        f.pose(K.lift, 20);
        if (Math.random() < 0.6) for (const s of [d.L, d.R]) FX.add({ type: 'rock', x: s.x + U.rand(-50, 50), y: s.y + 120, vx: U.rand(-60, 60), vy: U.rand(50, 200), ay: 1800, life: 0.8, size: U.rand(4, 8), rot: Math.random() * 6, vr: 8, add: false, floor: 0, fill: STONE, color: '28,27,31' });
        m.focus = { x: o.x, y: -320, z: 0.72, k: 6 };
        return false;
      }
      if (!d.clap) {
        d.clap = true;
        d.cT = t;
        o.stoned = true;
        d.L.x = o.x - gap;
        d.R.x = o.x + gap;
        d.L.rot = d.R.rot = 0;
        m.ultHit(c, 40, { power: 2.2, stop: 0.12, shake: 30, sfx: 'heavy' });
        m.impact(o.x, o.y - 60, 0.12);
        m.flash('255,255,255', 0.7);
        FX.rockBurst(o.x, o.y - 60, 40, 700, 1.4, 0);
        FX.ring(o.x, o.y - 60, { r0: 20, r1: 260, life: 0.4, color: '255,255,255', w: 9, flat: 1.6 });
        FX.text(o.x, o.y - 220, 'CRUSH!', '#e8d3b0', 44);
        Au().play('boom', 0.9);
        Au().play('crumble');
      }
      // ---- grind, while Grudu leaps up ----
      if (t < d.cT + 0.7) {
        const k = t - d.cT;
        const sh = Math.sin(t * 70) * 3;
        d.L.x = o.x - gap + sh;
        d.R.x = o.x + gap - sh;
        d.L.y = d.R.y = o.y - 60;
        o.pup.set(PO.hurt, 20);
        if (t - d.lastGrind > 0.12 && d.gn < 4) {
          d.lastGrind = t;
          d.gn++;
          m.ultHit(c, 10, { stop: 0.02, shake: 8, sfx: 'rock' });
          FX.rockBurst(o.x + U.rand(-50, 50), o.y - U.rand(0, 140), 8, 380, 0.9, 0);
        }
        if (k > 0.3 && !d.leap) {
          d.leap = true;
          d.fx0 = f.x;
          d.fy0 = f.y;
          f.onGround = false;
          FX.dust(f.x, 0, 12);
          FX.rockBurst(f.x, -4, 12, 400, 1);
          Au().play('whoosh');
        }
        if (d.leap) {
          const lk = U.ease.out(U.clamp((k - 0.3) / 0.4, 0, 1));
          f.x = U.lerp(d.fx0, o.x - 20, lk);
          f.y = U.lerp(d.fy0, o.y - 300, lk);
          f.facing = 1;
          f.pose(K.hammer0, 20);
          f.ghost(0.1);
        } else f.pose(K.crouch, 20);
        m.focus = { x: o.x, y: o.y - 120, z: 0.82, k: 6 };
        return false;
      }
      // ---- titan smash: everything comes down ----
      if (!d.smash) {
        d.smash = true;
        d.mT = t;
        d.my = o.y;
        f.pup.snap(K.hammer1);
        f.pup.trailOn = 'handF';
        m.ultHit(c, 16, { power: 2, stop: 0.08, shake: 22, sfx: 'heavy' });
        m.speed(0.3, o.x, o.y - 100, '#efe3cf');
        Au().play('heavy');
      }
      if (t < d.mT + 0.26) {
        const k = U.ease.in2(U.clamp((t - d.mT) / 0.26, 0, 1));
        o.y = U.lerp(d.my, 0, k);
        d.L.y = d.R.y = o.y - 60;
        f.y = o.y - 240 + k * 60;
        f.x = o.x - 20;
        f.pose(K.smash, 30);
        for (const s of [d.L, d.R]) FX.add({ type: 'smoke', x: s.x, y: s.y - 120, vx: U.rand(-40, 40), vy: U.rand(-200, -60), drag: 2, life: 0.4, size: 14, size1: 30, color: '176,150,118', add: false, alpha: 0.5, layer: 0 });
        m.focus = { x: o.x, y: (o.y - 80) * 0.8 - 80, z: 0.85, k: 9 };
        return false;
      }
      if (!d.fin) {
        d.fin = true;
        d.finT = t;
        o.y = 0;
        o.onGround = true;
        o.stoned = false;
        d.L.dead = d.R.dead = true;
        m.ultFinish(c, 150, (o.x < W / 2 ? 1 : -1) * 420, -1000);
        m.impact(o.x, -60, 0.16);
        m.flash('255,250,235', 0.9);
        for (let i = 0; i < 5; i++) FX.rockBurst(o.x + U.rand(-120, 120), -U.rand(10, 160), 16, 760, 1.5);
        FX.ring(o.x, 0, { r0: 20, r1: 520, life: 0.65, color: SRGB, w: 12, flat: 0.2 });
        FX.ring(o.x, -60, { r0: 10, r1: 300, life: 0.45, color: '255,255,255', w: 7 });
        FX.decal(o.x, 0, 260, 'crack', 12);
        FX.dust(o.x - 200, 0, 14, -1);
        FX.dust(o.x + 200, 0, 14, 1);
        m.cam.shake(36);
        m.cam.zoomPunch(0.1);
        m.gradeT.dark = 0;
        Au().play('boom', 1.4);
        Au().play('quake', 1);
        f.vy = -500;
        return false;
      }
      // drop down beside the crater
      f.vy += 2700 * dt;
      f.y += f.vy * dt;
      f.x = U.clamp(f.x + (o.x < f.x ? 120 : -120) * dt, 40, W - 40);
      if (f.y >= 0) {
        if (!d.landed) {
          d.landed = true;
          FX.dust(f.x, 0, 12);
          FX.rockBurst(f.x, -4, 10, 300, 0.8);
          m.cam.shake(10);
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
      dur: 0.3, cancel: 0.16, lunge: 110, trail: 'handF', trailT: [0.03, 0.15],
      keys: [[0, K.jab0], [0.07, K.jab1, U.ease.out], [0.18, K.jab1], [0.3, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 52, oy: -76, hw: 34, hh: 22, dmg: 30, kb: [190, -30], stun: 0.36 }],
      fx(f) { if (f.at(0.07)) { fistDust(f, 'F', 4); Au().play('clang', 0.4); } },
    },
    {
      dur: 0.36, cancel: 0.18, lunge: 140, trail: 'handB', trailT: [0.04, 0.18],
      keys: [[0, K.hook0], [0.09, K.hook1, U.ease.out], [0.22, K.hook1], [0.36, K.idle]],
      hits: [{ t: 0.09, life: 0.08, ox: 54, oy: -74, hw: 36, hh: 24, dmg: 34, kb: [240, -60], stun: 0.4 }],
      fx(f) { if (f.at(0.09)) { fistDust(f, 'B', 4); Au().play('clang', 0.4); } },
    },
    {
      dur: 0.6, cancel: 0.42, lunge: 160, trail: 'handF', trailT: [0.12, 0.32],
      keys: [[0, K.hammer0], [0.16, K.hammer0], [0.24, K.hammer1, U.ease.in2], [0.44, K.hammer1], [0.6, K.idle]],
      hits: [{ t: 0.23, life: 0.1, ox: 56, oy: -54, hw: 46, hh: 50, dmg: 52, kb: [520, -520], launch: true, heavy: true, guardBreak: true, spin: 5 }],
      fx(f, t) {
        // super armour while winding up the hammer
        f.armor = t < 0.24 ? 1 : 0;
        if (f.at(0.24)) {
          const J = f.pup.J;
          FX.rockBurst(J.hF.x, f.y - 4, 12, 360, 0.9, f.y);
          FX.ring(J.hF.x, f.y, { r0: 10, r1: 90, life: 0.25, color: SRGB, w: 5, flat: 0.25 });
          FX.decal(J.hF.x, f.y, 40, 'crack', 4);
          f.m.cam.shake(9);
          Au().play('rock');
        }
      },
    },
  ];
  const air = {
    dur: 0.5, cancel: 0.36, grav: 0.6, trail: 'handF', trailT: [0.08, 0.3],
    keys: [[0, K.airS0], [0.12, K.airS0], [0.2, K.airS1, U.ease.in2], [0.5, K.airS1]],
    hits: [{ t: 0.18, life: 0.12, ox: 40, oy: -44, hw: 44, hh: 44, dmg: 38, kb: [240, 700], stun: 0.4 }],
    fx(f, t) {
      if (f.at(0.18)) { f.vy = Math.max(f.vy, 500); Au().play('clang', 0.5); }
    },
  };

  const introKeys = [[0, K.introA], [0.3, K.introA], [0.5, K.introB, U.ease.out], [0.62, K.introB], [0.68, K.gp1, U.ease.in2], [1.0, K.gp1], [1.3, K.idle]];

  // ---------------- definition ----------------
  // ---------------- CPU game plan: the mountain walks forward. Crush every guard, soak every shot, never back up ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dir = c.dir;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // a turtle: the stomp and the boulder both crush guards
    if (guarding && dist < 300 && ai.ok(2) && r < 0.6) { ai.press('ab', 2); return true; }
    if (guarding && dist > 220 && ai.ok(0) && r < 0.6) { ai.press('ab', 0); return true; }
    // standing still out of reach (guarding, recovering, casting): the hand comes up under them
    if (dist > 230 && o.onGround && (guarding || c.rec > 0 || (o.state === 'ability' && !c.stance)) && ai.ok(4) && r < 0.6) { ai.press('ab', 4); return true; }
    // grounded at mid range: the spikes race along the floor and juggle them into the big one
    if (o.onGround && dist > 160 && dist < 600 && ai.ok(1) && r < 0.3) { ai.press('ab', 1); return true; }
    // he never backs off: walk them down
    if (dist > 120 && dist < 420 && ai.moveT <= 0 && r < 0.3) { ai.mx = dir; ai.moveT = 0.3; return true; }
    return false;
  }

  const GRUDU = {
    id: 'grudu',
    name: 'GRUDU',
    title: 'The Living Mountain',
    kanji: '岩',
    element: 'earth',
    elementRGB: '79,138,46',
    ghostColor: 'rgb(79,138,46)',
    trailRGB: '141,116,86',
    bio: 'A quiet geomancer from the terraced valleys of Mount Kog. He carved his gauntlets from the mountain itself and speaks to stone more often than to people. He came to the tournament because the mountain told him to.',
    style: { color: '#4f8a2e', colorBack: '#3f7224', glowRGB: '79,138,46', width: 6.8 },
    colors: { main: '#4f8a2e', light: '#d6e8c4', dark: '#2a4f16' },
    stats: { hp: 1200, speed: 390, jump: 960, toughness: 0.82 },
    ai: { range: [70, 330], abilityRate: 1.2, retreat: 0.18, antiProj: 3, think },
    bounce: 3.5,
    poses: { idle: K.idle, block: K.block, cutin: K.cutin, charge: K.charge, portrait: K.portrait, runArms: [1.0, 1.6, 0.4, 1.9] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; gauntlet(ctx, J.eB, J.hB, J.s, pup.fx.gs || 1.25, pup.flash > 0); },
      front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; gauntlet(ctx, J.eF, J.hF, J.s, pup.fx.gs || 1.25, pup.flash > 0); },
    },
    jumpFx(f) {
      // a stepping stone pops out under his feet and crumbles
      FX.rockBurst(f.x, f.y, 8, 300, 0.8, f.y + 300);
      Au().play('rock', 0.4);
    },
    ambient(f, dt) {
      if (f.state === 'run' && Math.random() < dt * 6) FX.dust(f.x, f.y, 1, -f.facing);
      if (f.state === 'land' && f.st < 0.02) { FX.dust(f.x, f.y, 4); }
    },
    dashFx(f) { FX.rockBurst(f.x, f.y - 20, 6, 260, 0.6, f.y); },
    dashTrail(f) {
      if (Math.random() < 0.6) FX.add({ type: 'smoke', x: f.x + U.rand(-10, 10), y: f.y - U.rand(5, 30), vx: -f.d.dir * 120, vy: -30, drag: 2, life: 0.4, size: 10, size1: 22, color: '176,150,118', add: false, alpha: 0.45, layer: 0 });
    },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.5)) { Au().play('clang', 0.7); fistDust(f, 'F', 5); fistDust(f, 'B', 5); }
      if (f.at(0.68)) {
        FX.rockBurst(f.x + f.facing * 40, f.y - 4, 22, 480, 1.1, f.y);
        FX.ring(f.x, f.y, { r0: 10, r1: 200, life: 0.4, color: SRGB, w: 6, flat: 0.25 });
        FX.decal(f.x + f.facing * 40, f.y, 60, 'crack', 5);
        FX.dust(f.x - 60, f.y, 6, -1);
        FX.dust(f.x + 60, f.y, 6, 1);
        f.m.cam.shake(12);
        Au().play('quake', 0.6);
      }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.4 ? K.idle : K.victory);
      tmp[1] += Math.sin(t * 1.4) * 0.03;
      if (f.at(0.4)) { Au().play('clang', 0.8); FX.rockBurst(f.x, f.y - 90, 12, 300, 0.8, f.y); }
      if (t > 0.4 && Math.random() < 0.06) FX.add({ type: 'rock', x: f.x + U.rand(-200, 200), y: f.y - 2, vx: 0, vy: U.rand(-160, -90), ay: -40, life: 1.6, size: U.rand(3, 6), rot: Math.random() * 6, vr: 2, add: false, fill: STONE, color: '28,27,31' });
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(GRUDU);
  SL.EarthKit = { drawRock, drawSlab, drawSpike, gauntlet, STONE };
})();
