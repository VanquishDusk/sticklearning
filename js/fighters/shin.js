/* =====================================================================
   SHIN — The Empty Hand (martial arts)
   No element, no weapon, no tricks: just forty years of training. A
   white stickman with a black belt whose combo never seems to end.
   Every hit he lands in a row builds FLOW; at full flow he enters the
   FLOW STATE: faster, harder, untouchable. And seven precise strikes to
   the right points will SEAL a foe's powers entirely.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const INK_RGB = '28,27,31';

  SL.Elements.ki = {
    rgb: '255,255,255', card: 'ember', sfx: 'hit',
    hit(x, y, p) {
      // a brush-stroke impact
      FX.ring(x, y, { r0: 6, r1: 40 + 20 * p, life: 0.16, color: INK_RGB, w: 5, add: false });
    },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 40, life: 0.2, color: INK_RGB, w: 3, flat: 0.35, add: false }); },
    mote(x, y, vx, vy) { FX.add({ type: 'line', x, y, vx, vy, rot: Math.atan2(vy, vx), len: 18, life: 0.2, size: 2, color: INK_RGB, add: false }); },
  };
  /** ink strokes flying off a strike */
  function ink(x, y, dir, n) {
    for (let i = 0; i < (n || 5); i++) {
      const a = (dir > 0 ? 0 : Math.PI) + U.rand(-0.7, 0.7);
      FX.add({ type: 'line', x, y, vx: Math.cos(a) * U.rand(300, 700), vy: Math.sin(a) * U.rand(300, 700), rot: a, len: U.rand(16, 34), life: U.rand(0.12, 0.22), size: U.rand(2, 4), color: INK_RGB, add: false, drag: 6 });
    }
  }

  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.1, -0.05, 1.15, 1.6, 0.6, 1.9, 0.55, -0.55, -0.5, -0.3),
    jab: P(0.2, -0.05, 1.62, 0.05, 0.6, 1.9, 0.6, -0.6, -0.55, -0.3),
    cross: P(0.35, -0.1, 1.2, 1.5, 1.62, 0.05, 0.6, -0.4, -0.7, -0.2),
    round: P(-0.35, 0.1, 1.0, 1.5, 0.2, 1.4, 1.62, -0.05, -0.2, -0.15),
    back: P(-0.55, 0.2, 0.6, 1.2, -0.4, 1.0, 0.2, -0.2, -1.65, -0.05, 0),
    palm: P(0.3, -0.05, 1.5, 0.2, -0.6, 1.6, 0.8, -0.8, -0.7, -0.1),
    palmWind: P(-0.2, 0.05, -0.2, 2.2, 1.0, 1.7, 0.5, -0.5, -0.5, -0.3),
    upper: P(-0.15, -0.35, 2.6, 0.3, -0.4, 1.4, 0.9, -1.4, -0.3, -0.3),
    crouch: P(0.4, -0.1, 0.9, 1.9, 0.5, 2.0, 1.3, -2.0, -0.4, -1.5),
    kickL: P(-0.4, 0.1, 1.6, 0.3, -1.5, 0.3, 1.6, -0.05, -0.1, -0.2),
    kickR: P(-0.4, 0.1, -1.5, 0.3, 1.6, 0.3, -0.1, -0.2, 1.6, -0.05),
    parry: P(0.0, 0.1, 1.85, 1.2, 0.4, 2.1, 0.5, -0.4, -0.45, -0.25),
    throwA: P(0.6, 0.2, 2.4, 0.6, 2.2, 0.8, 0.7, -0.8, -0.6, -0.3),
    throwB: P(1.0, 0.4, 0.1, 0.3, -0.3, 0.4, 0.8, -1.0, -0.5, -0.4),
    point: P(0.25, -0.05, 1.55, 0.0, 1.0, 1.9, 0.7, -0.7, -0.6, -0.3),
    point2: P(0.3, 0.0, 1.0, 1.9, 1.55, 0.0, 0.7, -0.6, -0.6, -0.3),
    inch: P(0.15, -0.05, 1.57, 0.0, 0.2, 1.6, 0.75, -0.75, -0.65, -0.3),
    bow: P(0.75, 0.6, 0.1, 0.1, -0.1, 0.1, 0.1, -0.05, -0.1, -0.05),
    stance: P(0.05, -0.1, 1.4, 1.2, 0.2, 2.2, 0.85, -0.85, -0.8, -0.1),
    flyKick: P(0.3, -0.1, -0.3, 1.0, -0.8, 0.6, 1.2, 0.0, 0.1, -1.4),
    air: P(0.05, -0.1, 1.2, 1.5, 0.6, 1.8, 1.1, -1.6, 0.2, -1.2),
    portrait: P(0.05, -0.05, 0.9, 1.9, 0.5, 2.1, 0.1, -0.05, -0.1, -0.05),
    victory: P(0.0, -0.1, 1.57, 1.57, -0.1, 0.1, 0.12, -0.05, -0.12, -0.05),
  };

  // ---------------- flow ----------------
  const FLOW_STATE = 6;
  function addFlow(f, n) {
    if (f.flowState > 0) return;
    f.flow = Math.min(100, (f.flow || 0) + n);
    f.flowT = 0;
    if (f.flow >= 100) {
      f.flowState = FLOW_STATE;
      f.flow = 100;
      FX.text(f.x, f.y - 180, 'FLOW STATE', '#ffffff', 36);
      FX.ring(f.x, f.y - 60, { r0: 20, r1: 160, life: 0.4, color: INK_RGB, w: 7, add: false });
      Au().play('bell', 1);
      f.m.flash('255,255,255', 0.25);
    }
  }

  // ---------------- icons ----------------
  const ICONS = {
    palm(ctx, s) {
      ctx.beginPath(); ctx.ellipse(0, 0.05 * s, 0.2 * s, 0.26 * s, 0, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.05 * s;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0.05 * s, (0.3 + i * 0.07) * s, -0.8, 0.8); ctx.stroke(); }
    },
    whirl(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.arc(0, 0, 0.3 * s, 0.2, Math.PI * 1.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.3 * s, -0.3 * s); ctx.lineTo(0.1 * s, -0.36 * s); ctx.lineTo(0.22 * s, -0.12 * s); ctx.closePath(); ctx.fill();
    },
    water(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.moveTo(-0.38 * s, 0.05 * s); ctx.quadraticCurveTo(-0.15 * s, -0.25 * s, 0, 0.05 * s); ctx.quadraticCurveTo(0.15 * s, 0.35 * s, 0.38 * s, 0.05 * s); ctx.stroke();
    },
    dragon(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      ctx.beginPath(); ctx.moveTo(-0.25 * s, 0.38 * s); ctx.quadraticCurveTo(0.3 * s, 0.1 * s, 0.05 * s, -0.38 * s); ctx.stroke();
      ctx.beginPath(); ctx.arc(0.05 * s, -0.32 * s, 0.1 * s, 0, TAU); ctx.fill();
    },
    seven(ctx, s) {
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * 0.28 * s, Math.sin(a) * 0.28 * s, 0.06 * s, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.arc(0, 0, 0.09 * s, 0, TAU); ctx.fill();
    },
    inch(ctx, s) {
      ctx.beginPath(); ctx.arc(-0.12 * s, 0, 0.16 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.05 * s;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0.1 * s, 0, (0.12 + i * 0.1) * s, -1, 1); ctx.stroke(); }
    },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'palm', name: 'Iron Palm', cd: 4.5,
      desc: 'A stepping open-palm strike that sends the force straight through: crushes guards and blasts the foe away.',
      icon: ICONS.palm,
      ai: { gb: true, range: [0, 150], w: 1.3 },
      start(f) { f.vx = f.facing * 520; },
      update(f, t, dt, m) {
        f.face();
        f.vx = U.damp(f.vx, 0, 8, dt);
        f.pose(t < 0.14 ? K.palmWind : K.palm, t < 0.14 ? 20 : 60);
        if (f.at(0.14)) {
          f.hitbox({ ox: 70, oy: -78, hw: 62, hh: 56, life: 0.07, dmg: 42, kb: [820, -260], guardBreak: true, heavy: true, stun: 0.5 });
          const J = f.pup.J;
          FX.ring(J.hF.x + f.facing * 20, J.hF.y, { r0: 10, r1: 90, life: 0.22, color: INK_RGB, w: 6, add: false, flat: 0.6 });
          ink(J.hF.x, J.hF.y, f.facing, 7);
          m.cam.shake(6);
          Au().play('palm', 1);
        }
        return t >= 0.45;
      },
    },
    {
      id: 'whirl', name: 'Whirlwind Kick', cd: 5.5,
      desc: 'Spins forward off the ground in a storm of kicks, then finishes with a launching heel.',
      icon: ICONS.whirl,
      ai: { range: [0, 240], w: 1.2 },
      start(f) { f.d.n = 0; f.grav = 0; f.vy = 0; Au().play('whoosh', 0.8); },
      update(f, t, dt, m) {
        const d = f.d;
        f.vx = f.facing * (t < 0.75 ? 380 : 120);
        f.y = U.damp(f.y, -40, 10, dt);
        f.onGround = false;
        const tmp = SL.copyPose(f._tmp, Math.floor(t * 14) % 2 ? K.kickL : K.kickR);
        tmp[10] = (t * 16) % TAU * (f.facing > 0 ? 1 : 1);
        if (t < 0.75) {
          f.pup.set(tmp, 50);
          if (t >= 0.06 + d.n * 0.11) {
            d.n++;
            f.hitbox({ ox: 30, oy: -60, hw: 70, hh: 55, life: 0.05, dmg: 10, kb: [160, -60], stun: 0.3, clash: false });
            Au().play('whoosh', 0.5);
          }
          f.pup.trailOn = 'footF';
          return false;
        }
        f.pup.trailOn = null;
        f.pose(K.round, 40);
        if (f.at(0.78)) {
          f.hitbox({ ox: 60, oy: -70, hw: 62, hh: 55, life: 0.07, dmg: 32, kb: [480, -560], launch: true, heavy: true });
          Au().play('palm', 0.9);
        }
        if (t >= 0.95) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.trailOn = null; },
    },
    {
      id: 'water', name: 'Flowing Water', cd: 7,
      desc: 'A calm counter stance. Projectiles are slapped aside; a blow is caught, redirected, and the attacker is thrown over his shoulder.',
      icon: ICONS.water,
      ai: { stance: true, range: [0, 150], w: 0.6, cond: (f, o) => (o.state === 'attack' || o.state === 'ability') },
      start(f) { f.vx = 0; f.d.open = true; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (d.cT === undefined) {
          f.pose(K.parry, 16);
          if (Math.random() < dt * 8) FX.add({ type: 'arcwave', x: f.x + f.facing * 40, y: f.y - 70, rot: f.facing > 0 ? 0 : Math.PI, len: 1.4, size: 20, size1: 40, life: 0.35, color: '255,255,255', add: false });
          if (t >= 0.75) d.open = false;
          return t >= 0.85;
        }
        const k = t - d.cT;
        // over the shoulder...
        if (k < 0.3) {
          f.pose(K.throwA, 30);
          const u = k / 0.3, sx = d.sx, ex = f.x - f.facing * 80;
          o.x = U.lerp(sx, ex, u);
          o.y = -Math.sin(u * Math.PI) * 150;
          o.vx = o.vy = 0; o.onGround = false;
          o.pup.set(PO.launched, 30);
          return false;
        }
        // ...and into the floor
        f.pose(K.throwB, 30);
        if (!d.slam) {
          d.slam = true;
          o.y = -2;
          m.addHitbox({ owner: f, x: o.x, y: -40, hw: 60, hh: 70, life: 0.06, dmg: 42, kb: [260, -380], heavy: true, unblockable: true, stun: 0.6, element: 'ki', clash: false, kbDir: -f.facing });
          FX.dust(o.x, 0, 14);
          FX.decal(o.x, 0, 70, 'crack', 5);
          m.cam.shake(14);
          Au().play('heavy', 1.1);
        }
        return k >= 0.6;
      },
      onHitTaken(f, h, src, m) {
        const d = f.d;
        if (!d.open || d.cT !== undefined) return undefined;
        if (h.kind === 'proj') {
          h.dead = true;
          FX.sparks(h.x, h.y, 8, '255,255,255');
          FX.add({ type: 'arcwave', x: f.x + f.facing * 40, y: f.y - 70, rot: -Math.PI / 2, len: 1.6, size: 20, size1: 60, life: 0.25, color: '255,255,255', add: false });
          FX.text(f.x, f.y - 165, 'DEFLECTED', '#ffffff', 26);
          Au().play('palm', 0.6);
          addFlow(f, 15);
          return null;
        }
        d.cT = f.st;
        d.open = false;
        d.sx = src.x;
        f.inv = 0.8;
        f.face();
        src.interrupt();
        src.setState('hurt', true);
        src.stun = 1.0;
        FX.text(f.x, f.y - 170, 'REDIRECT', '#ffffff', 32);
        m.hitstop = Math.max(m.hitstop, 0.12);
        Au().play('palm', 0.8);
        addFlow(f, 20);
        return null;
      },
      cancel(f) { f.d.open = false; },
    },
    {
      id: 'dragon', name: 'Rising Dragon', cd: 6,
      desc: 'An explosive leaping uppercut that hits several times on the way up. Untouchable as it starts.',
      icon: ICONS.dragon,
      ai: { range: [0, 120], w: 1.0, ground: true, cond: (f, o, d) => o.y < -50 || d < 100 },
      ground: true,
      start(f) { f.vx = 0; f.d.n = 0; f.inv = 0.18; },
      update(f, t, dt, m) {
        const d = f.d;
        if (t < 0.07) { f.pose(K.crouch, 40); return false; }
        if (f.at(0.07)) { f.vy = -1250; f.vx = f.facing * 220; f.onGround = false; f.grav = 0.85; Au().play('whoosh', 1); FX.dust(f.x, 0, 8); }
        f.pose(K.upper, 40);
        f.pup.trailOn = 'handF';
        if (d.n < 4 && t >= 0.09 + d.n * 0.07) {
          d.n++;
          const fin = d.n === 4;
          f.hitbox({ ox: 30, oy: -100, hw: 48, hh: 70, life: 0.06, dmg: fin ? 34 : 12, kb: fin ? [260, -950] : [40, -720], launch: fin, stun: 0.4, heavy: fin, clash: false });
          if (fin) { ink(f.x, f.y - 140, f.facing, 8); Au().play('palm', 1); }
        }
        if (t > 0.3 && f.onGround) { f.grav = 1; f.pup.trailOn = null; return true; }
        if (t > 1.1) { f.grav = 1; f.pup.trailOn = null; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.trailOn = null; },
    },
    {
      id: 'seven', name: 'Seven Points', cd: 11,
      desc: 'Darts in and strikes seven pressure points in a blink. The foe is SEALED: they cannot use abilities for 4 seconds.',
      icon: ICONS.seven,
      ai: { gb: true, range: [0, 150], w: 1.0, cond: (f, o) => !(o.sealed > 0) },
      start(f) { f.vx = f.facing * 1000; f.d.n = 0; Au().play('whoosh', 0.8); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        f.vx = U.damp(f.vx, 0, 9, dt);
        if (t < 0.12) { f.pose(K.point, 30); return false; }
        if (f.at(0.12)) {
          f.hitbox({ ox: 55, oy: -80, hw: 60, hh: 60, life: 0.08, dmg: 6, kb: [0, 0], stun: 1.3, clash: false, onHit() { d.hit = true; } });
        }
        if (!d.hit) { f.pose(K.point, 20); return t >= 0.45; }
        // seven strikes, one after another
        o.vx = 0;
        if (d.n < 6 && t >= 0.22 + d.n * 0.085) {
          d.n++;
          f.pose(d.n % 2 ? K.point2 : K.point, 80);
          const c = o.center();
          const px = c.x + U.rand(-14, 14), py = c.y + U.rand(-45, 40);
          f.hitbox({ attach: null, flip: false, x: px, y: py, hw: 30, hh: 30, life: 0.04, dmg: 5, kb: [0, 0], stun: 1.0, clash: false });
          FX.add({ type: 'star', x: px, y: py, size: 16, life: 0.12, color: '255,255,255', rot: 0, add: false });
          Au().play('punch', 0.5);
        }
        if (f.at(0.85)) {
          f.pose(K.inch, 80);
          f.hitbox({ ox: 50, oy: -80, hw: 60, hh: 60, life: 0.06, dmg: 24, kb: [380, -220], stun: 0.6, unblockable: true, clash: false, onHit(tg) { tg.sealed = 4; FX.text(tg.x, tg.y - 170, 'SEALED', '#ffffff', 34); } });
          Au().play('bell', 0.8);
          Au().play('palm', 0.8);
          m.hitstop = Math.max(m.hitstop, 0.1);
        }
        return t >= 1.05;
      },
    },
  ];

  // ---------------- ultimate: One Inch ----------------
  const ultimate = {
    name: 'One Inch',
    kanji: '寸勁',
    desc: 'The world turns to ink. He strikes from every side faster than the eye can follow, then sets his fist against the foe\'s chest... and moves it one inch. Once per match.',
    icon: ICONS.inch,
    start(c, m) {
      c.d = { last: 0, n: 0, side: 1 };
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      m.gradeT.sat = 1;
      m.gradeT.dark = 0.2;
      Au().play('bell', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const dir0 = U.sign(o.x - f.x) || f.facing;
      // close in
      if (t < 0.45) {
        f.facing = dir0;
        f.pose(K.stance, 10);
        if (t > 0.25) { f.x = U.damp(f.x, o.x - dir0 * 110, 14, dt); f.ghost(0.1); }
        o.y = U.damp(o.y, 0, 6, dt);
        m.focus = { x: (f.x + o.x) / 2, y: -100, z: 1.3, k: 5 };
        return false;
      }
      // from every side at once
      if (t < 2.3) {
        if (t - d.last >= 0.13) {
          d.last = t;
          d.n++;
          d.side = Math.random() < 0.5 ? -1 : 1;
          const air = Math.random() < 0.3;
          f.x = o.x - d.side * U.rand(70, 95);
          f.y = air ? -U.rand(40, 90) : 0;
          f.facing = d.side;
          const poses = [K.jab, K.cross, K.round, K.back, K.palm, K.flyKick];
          f.pup.snap(poses[d.n % poses.length]);
          f.ghost(0.15);
          const c2 = o.center();
          m.ultHit(c, 10, { stop: 0.03, shake: 6, sfx: d.n % 3 ? 'punch' : 'palm' });
          ink(c2.x, c2.y + U.rand(-30, 30), d.side, 6);
          FX.slash(c2.x, c2.y, { r: 70, a0: U.rand(0, TAU), a1: 0, dir: d.side, color: INK_RGB, core: '255,255,255', w: 12, life: 0.18 });
          o.pup.set(d.n % 2 ? PO.hurt : PO.hurt2, 40);
        }
        m.focus = { x: o.x, y: -100, z: 1.35, k: 6 };
        return false;
      }
      // stillness: a fist resting against their chest
      if (t < 3.3) {
        if (!d.still) { d.still = true; f.x = o.x - dir0 * 62; f.y = 0; f.facing = dir0; f.pup.snap(K.inch); m.gradeT.dark = 0.6; }
        f.pose(K.inch, 30);
        o.pup.set(PO.hurt2, 10);
        if (Math.floor((t - 2.3) * 2) !== d.hb) { d.hb = Math.floor((t - 2.3) * 2); Au().play('beat', 1); }
        m.focus = { x: (f.x + o.x) / 2, y: -90, z: 1.6, k: 4 };
        return false;
      }
      // one inch
      if (!d.go) {
        d.go = true;
        d.goT = t;
        m.gradeT.dark = 0;
        const c2 = o.center();
        for (let i = 0; i < 4; i++) FX.ring(c2.x, c2.y, { r0: 10, r1: 160 + i * 90, life: 0.3 + i * 0.1, color: INK_RGB, w: 10 - i * 2, add: false });
        ink(c2.x, c2.y, dir0, 20);
        m.flash('255,255,255', 0.7);
        m.impact(c2.x, c2.y, 0.16);
        Au().play('palm', 1.6);
        Au().play('boom', 0.8);
        m.ultFinish(c, 150, dir0 * 1500, -420);
      }
      f.pose(t - d.goT < 0.8 ? K.inch : K.bow, 6);
      m.gradeT.sat = t - d.goT > 0.6 ? 0 : 1;
      m.focus = { x: (f.x + o.x) / 2, y: -100, z: 0.9, k: 3 };
      return t > d.goT + 1.3;
    },
  };

  // ---------------- basic combo: five strikes ----------------
  const hitFx = (f) => { if (f.atkI !== undefined) Au().play('punch', 0.7); };
  const combo = [
    { dur: 0.2, cancel: 0.09, lunge: 70, keys: [[0, K.idle], [0.05, K.jab, U.ease.out], [0.2, K.idle]], hits: [{ t: 0.04, life: 0.05, ox: 56, oy: -86, hw: 42, hh: 30, dmg: 17, kb: [120, -20], stun: 0.3 }], trail: 'handF', trailT: [0.02, 0.08], fx(f) { if (f.at(0.04)) hitFx(f); } },
    { dur: 0.22, cancel: 0.1, lunge: 70, keys: [[0, K.jab], [0.05, K.cross, U.ease.out], [0.22, K.idle]], hits: [{ t: 0.04, life: 0.05, ox: 60, oy: -86, hw: 44, hh: 32, dmg: 19, kb: [150, -30], stun: 0.32 }], trail: 'handB', trailT: [0.02, 0.09], fx(f) { if (f.at(0.04)) hitFx(f); } },
    { dur: 0.3, cancel: 0.14, lunge: 60, keys: [[0, K.cross], [0.08, K.round, U.ease.out], [0.3, K.idle]], hits: [{ t: 0.07, life: 0.06, ox: 66, oy: -72, hw: 52, hh: 40, dmg: 23, kb: [200, -60], stun: 0.34 }], trail: 'footF', trailT: [0.03, 0.12] },
    { dur: 0.34, cancel: 0.16, lunge: 70, keys: [[0, K.round], [0.09, K.back, U.ease.out], [0.34, K.idle]], hits: [{ t: 0.08, life: 0.06, ox: 56, oy: -62, hw: 56, hh: 42, dmg: 25, kb: [280, -100], stun: 0.36 }], trail: 'footF', trailT: [0.03, 0.14], fx(f) { if (f.at(0.08)) ink(f.x - f.facing * 40, f.y - 60, -f.facing, 4); } },
    { dur: 0.5, cancel: 0.34, lunge: 60, keys: [[0, K.palmWind], [0.1, K.palm, U.ease.out], [0.5, K.idle]], hits: [{ t: 0.1, life: 0.07, ox: 64, oy: -80, hw: 54, hh: 50, dmg: 31, kb: [540, -460], launch: true, heavy: true }], trail: 'handF', trailT: [0.05, 0.16], fx(f) { if (f.at(0.1)) { Au().play('palm', 1); const J = f.pup.J; ink(J.hF.x, J.hF.y, f.facing, 6); } } },
  ];
  const air = {
    dur: 0.4, cancel: 0.26, grav: 0.6,
    keys: [[0, K.air], [0.07, K.flyKick, U.ease.out], [0.4, K.air]],
    hits: [{ t: 0.07, life: 0.14, ox: 50, oy: -20, hw: 50, hh: 48, dmg: 22, kb: [300, 300], stun: 0.35 }],
    fx(f, t) { if (t < 0.2) f.vx = f.facing * 520; f.pup.trailOn = t < 0.22 ? 'footF' : null; },
  };

  const introKeys = [[0, K.bow], [0.7, K.bow], [1.1, K.stance, U.ease.out], [1.4, K.stance]];

  // ---------------- CPU game plan: an arm's length, always. Read the swing, break the guard, seal them off ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dir = c.dir;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // just up off the floor with them right on top of him: the dragon rises through anything
    if (f.inv > 0.06 && dist < 120 && ai.ok(3) && r < 0.6) { ai.press('ab', 3); return true; }
    // a guard: the palm goes straight through it
    if (guarding && dist < 140 && ai.ok(0) && r < 0.65) { ai.press('ab', 0); return true; }
    // their abilities are the danger: seal them off
    if (dist < 140 && !(o.sealed > 0) && ai.ok(4) && r < 0.35) { ai.press('ab', 4); return true; }
    // always closing: he fights from an arm's length
    if (dist > 100 && dist < 420 && f.dashCd <= 0 && !c.threat && r < 0.3) { ai.mx = dir; ai.moveT = 0.2; ai.press('dash'); ai.punishT = 0.35; return true; }
    return false;
  }

  const SHIN = {
    id: 'shin',
    name: 'SHIN',
    title: 'The Empty Hand',
    kanji: '拳',
    element: 'ki',
    elementRGB: '160,156,148',
    ghostColor: 'rgb(28,27,31)',
    trailRGB: INK_RGB,
    bio: 'Trained alone on a mountain for twenty years with no power, no weapon and no teacher. He fights with nothing but his hands and feet, and nobody has ever seen him waste a single movement.',
    style: { color: '#f6f3ec', colorBack: '#d8d2c4', glowRGB: '255,255,255', width: 6 },
    colors: { main: '#55524b', light: '#ffffff', dark: '#1c1b1f' },
    stats: { hp: 1200, speed: 540, jump: 1100, toughness: 0.85 },
    dash: { speed: 1350, dur: 0.17, cd: 0.5, air: 1 },
    ai: { range: [20, 72], abilityRate: 1.0, retreat: 0.08, dashRate: 2.2, antiProj: 2, counter: 2, aa: 3, think },
    poses: { idle: K.idle, cutin: K.stance, charge: K.stance, portrait: K.portrait, victory: K.victory, runArms: [1.0, 1.5, 0.3, 1.8] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      front(ctx, pup, J, alpha) {
        // the black belt: a band at the waist, a knot, two tails trailing behind
        const s = J.s, f = J.facing, t = pup.t || 0;
        const x = U.lerp(J.neck.x, J.hip.x, 0.86), y = U.lerp(J.neck.y, J.hip.y, 0.86);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = INK;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(J.hip.y - J.neck.y, J.hip.x - J.neck.x) - Math.PI / 2);
        ctx.fillRect(-8 * s, -3 * s, 16 * s, 6 * s);
        ctx.restore();
        ctx.strokeStyle = INK; ctx.lineWidth = 3.2 * s; ctx.lineCap = 'round';
        const sway = Math.sin(t * 6) * 3 * s;
        ctx.beginPath();
        ctx.moveTo(x - f * 3 * s, y); ctx.quadraticCurveTo(x - f * 10 * s, y + 6 * s, x - f * 15 * s, y + 13 * s + sway);
        ctx.moveTo(x - f * 3 * s, y); ctx.quadraticCurveTo(x - f * 8 * s, y + 8 * s, x - f * 9 * s, y + 16 * s - sway);
        ctx.stroke();
        ctx.globalAlpha = 1;
      },
    },
    overlay(ctx, f) {
      // flow: an ink aura that darkens as it builds
      const k = f.flowState > 0 ? 1 : (f.flow || 0) / 100;
      if (k > 0.05 && f.hp > 0) {
        const pulse = f.flowState > 0 ? 0.3 + 0.12 * Math.sin(f.m.t * 12) : 0.14 * k;
        SL.drawSil(ctx, f.pup.J, INK, 6 + 6 + 6 * k, pulse, false);
        f.pup.draw(ctx, { alpha: 1 });
      }
    },
    parry(f, h, src, m, px, py) {
      // forty years of training: a blow that isn't a surprise gets turned aside
      const ready = f.state === 'idle' || f.state === 'run' || f.state === 'walk' || f.state === 'land' || f.state === 'block';
      if (!ready || h.kind === 'proj' || h.chip || !src || src === f) return undefined;
      if (Math.random() > (f.flowState > 0 ? 0.55 : 0.35)) return undefined;
      f.face();
      f.pup.snap(K.parry);
      f.inv = Math.max(f.inv, 0.15);
      src.vx = (U.sign(src.x - f.x) || 1) * 380;
      FX.add({ type: 'arcwave', x: px, y: py, rot: f.facing > 0 ? 0 : Math.PI, len: 1.6, size: 16, size1: 50, life: 0.22, color: '255,255,255', add: false });
      if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 160, 'PARRY', '#ffffff', 24);
      m.hitstop = Math.max(m.hitstop, 0.05);
      Au().play('palm', 0.5);
      addFlow(f, 10);
      return 'block';
    },
    onDealHit(f, o, h) { addFlow(f, h.dmg >= 20 ? 11 : 8); },
    ambient(f, dt) {
      if (f.flow === undefined) { f.flow = 0; f.flowT = 0; f.flowState = 0; }
      f.flowT += dt;
      if (f.flowState > 0) {
        f.flowState -= dt;
        f.spdMult = 1.3;
        f.dmgMult = 1.35;
        f.ghost(0.05);
        if (Math.random() < dt * 10) SL.Elements.ki.mote(f.x + U.rand(-30, 30), f.y - U.rand(20, 130), -f.facing * 120, -40);
        if (f.flowState <= 0 || f.hp <= 0) { f.flowState = 0; f.flow = 0; f.spdMult = 1; f.dmgMult = 1; }
      } else {
        f.spdMult = 1; f.dmgMult = 1;
        if (f.flowT > 1.6) f.flow = Math.max(0, f.flow - 12 * dt);
      }
    },
    dashFx(f) { ink(f.x, f.y - 60, -f.facing, 3); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.2)) Au().play('bell', 0.7);
      if (f.at(1.05)) { ink(f.x, f.y - 70, f.facing, 6); Au().play('palm', 0.6); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 1.2 ? K.bow : K.victory);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(SHIN);
  SL.ShinKit = { ink, K };
})();
