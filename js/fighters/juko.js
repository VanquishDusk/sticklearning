/* =====================================================================
   JUKO — The Unbroken Will (spirit)
   A stoic stickman who never throws a punch himself. His spirit,
   SOVEREIGN, a towering stickman made of light, floats at his shoulder
   and does the fighting: blinding punch rushes, a finger that stretches
   across the arena, catching bullets out of the air... and for a few
   seconds at a time, it can stop time itself.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const NAVY = '43,58,115';
  const SPIRIT = '150,190,255';
  const SPIRIT_HEX = '#96beff';

  // ---------------- element ----------------
  SL.Elements.spirit = {
    rgb: SPIRIT, card: 'ember', sfx: 'heavy',
    hit(x, y, p) {
      FX.add({ type: 'star', x, y, size: 26 + 14 * p, life: 0.12, color: '255,255,255', rot: Math.random() * 6, add: false });
      FX.sparks(x, y, Math.round(4 + 3 * p), SPIRIT, undefined, 0, 500);
    },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 46, life: 0.22, color: SPIRIT, w: 3, flat: 0.35 }); },
    mote(x, y, vx, vy) { FX.add({ type: 'glow', x, y, vx, vy, life: 0.4, size: 7, size1: 1, color: SPIRIT }); },
  };

  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(-0.05, -0.15, 0.25, -0.2, -0.35, 1.9, 0.25, -0.15, -0.3, -0.1),
    point: P(0.0, -0.2, 1.7, 0.0, -0.4, 1.9, 0.3, -0.2, -0.35, -0.1),
    summon: P(0.15, -0.1, 1.45, 0.5, -0.4, 1.9, 0.45, -0.5, -0.4, -0.2),
    pose1: P(-0.35, 0.35, 2.7, 1.9, -0.6, 2.2, 0.55, -0.9, -0.6, -0.1),
    pose2: P(0.35, -0.35, -0.7, 2.5, 2.3, 1.5, -0.2, -0.3, 0.6, -1.0),
    pose3: P(-0.15, 0.2, 1.2, 2.3, 0.9, 2.4, 0.5, -0.2, -0.65, -0.1),
    walkA: P(0.05, -0.15, 0.4, -0.2, -0.35, 1.9, 0.5, -0.3, -0.45, -0.4),
    walkB: P(0.05, -0.15, 0.1, -0.2, -0.35, 1.9, -0.3, -0.5, 0.35, -0.2),
    lean: P(0.3, -0.1, 0.5, 0.2, -0.4, 1.9, 0.6, -0.6, -0.5, -0.2),
    air: P(0.1, -0.1, 0.6, 0.6, -0.4, 1.9, 1.0, -1.5, 0.2, -1.1),
    turned: P(-0.1, 0.25, -0.2, 0.2, -0.35, 1.9, 0.12, -0.1, -0.2, -0.1),
    portrait: P(0.0, -0.1, 0.3, 1.9, -0.3, 1.9, 0.1, -0.05, -0.1, -0.05),
  };
  // the spirit's poses
  const S = {
    float: P(0.05, 0, 1.1, 1.9, 1.0, 2.0, 0.25, -0.5, -0.2, -0.6),
    punchA: P(0.35, -0.05, 1.6, 0.0, -0.5, 2.2, 0.4, -0.8, -0.4, -0.6),
    punchB: P(0.35, -0.05, -0.5, 2.2, 1.6, 0.0, 0.4, -0.8, -0.4, -0.6),
    punchUp: P(0.45, -0.05, 1.95, 0.0, -0.5, 2.2, 0.4, -0.8, -0.4, -0.6),
    punchDn: P(0.35, 0.1, 1.15, 0.0, -0.5, 2.2, 0.4, -0.8, -0.4, -0.6),
    upper: P(-0.2, -0.3, 2.75, 0.15, -0.6, 1.8, 0.5, -0.9, -0.4, -0.7),
    guard: P(0.1, 0.15, 1.35, 1.55, 1.25, 1.65, 0.3, -0.6, -0.3, -0.6),
    grab: P(0.5, -0.1, 1.5, 0.3, 1.3, 0.4, 0.5, -0.9, -0.5, -0.6),
    slam: P(0.8, 0.3, 0.2, 0.2, 0.35, 0.2, 0.5, -0.9, -0.5, -0.6),
    finger: P(0.2, -0.05, 1.57, 0.0, -0.5, 1.9, 0.35, -0.7, -0.35, -0.6),
    wind: P(-0.3, -0.1, -1.0, 1.9, 1.2, 1.2, 0.3, -0.7, -0.3, -0.6),
  };

  // ---------------- the spirit: SOVEREIGN ----------------
  const STAND_DEF = {
    style: { color: SPIRIT_HEX, colorBack: '#7aa3ee', glowRGB: SPIRIT, width: 7.4, outline: 2.8 },
    poses: { idle: S.float },
    trailRGB: SPIRIT,
    decor: {
      hair(ctx, pup, J, alpha) {
        // two narrow glowing eyes
        const s = J.s, f = J.facing;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(J.head.x + f * 2 * s, J.head.y - 2 * s); ctx.lineTo(J.head.x + f * 9 * s, J.head.y - 3 * s);
        ctx.stroke();
      },
    },
  };
  function stand(f) {
    if (!f.stand) {
      const pup = new SL.Puppet(STAND_DEF, 1.2);
      pup.glow = 0;
      f.stand = { pup, x: f.x, y: f.y - 30, a: 0, front: false, hold: 0, tx: 0, ty: 0, menace: [] };
    }
    return f.stand;
  }
  /** call the spirit out: put it at (x, y) in a pose for a moment */
  function out(f, x, y, pose, k, front) {
    const s = stand(f);
    if (s.a < 0.2) summonFx(f, s);
    s.hold = 0.3;
    s.tx = x; s.ty = y;
    s.front = front !== false;
    if (pose) s.pup.set(pose, k || 30);
    return s;
  }
  /** call it out a set distance in front of Juko */
  function outFront(f, dx, dy, pose, k) { return out(f, f.x + f.facing * (dx || 60), f.y - 20 + (dy || 0), pose, k); }
  function summonFx(f, s) {
    FX.ring(f.x - f.facing * 20, f.y - 80, { r0: 10, r1: 90, life: 0.25, color: SPIRIT, w: 4 });
    for (let i = 0; i < 6; i++) FX.add({ type: 'glow', x: f.x + U.rand(-30, 30), y: f.y - U.rand(40, 120), vy: -60, life: 0.4, size: 8, size1: 1, color: SPIRIT });
  }
  function updateStand(f, dt) {
    const s = stand(f);
    const busy = f.state === 'attack' || f.state === 'ability' || f.state === 'ult' || f.state === 'victory' || f.state === 'intro';
    const gone = f.state === 'ko' || f.state === 'ultVictim' || f.state === 'frozen' || f.hp <= 0;
    let tx, ty;
    if (s.hold > 0) {
      s.hold -= dt;
      tx = s.tx; ty = s.ty;
    } else {
      // floating at his shoulder
      tx = f.x - f.facing * 38;
      ty = f.y - 26 + Math.sin(f.m.t * 2.2) * 5;
      s.front = false;
      s.pup.set(S.float, 6);
    }
    const want = gone ? 0 : s.hold > 0 || busy ? 1 : 0;
    s.a = U.damp(s.a, want, want > s.a ? 18 : 3, dt);
    s.x = U.damp(s.x, tx, s.hold > 0 ? 26 : 9, dt);
    s.y = U.damp(s.y, ty, s.hold > 0 ? 26 : 9, dt);
    s.pup.place(s.x, s.y, f.facing, false);
    s.pup.update(dt);
    f.pup.fx.stand = s;
    // the menacing letters
    for (let i = s.menace.length - 1; i >= 0; i--) { const g = s.menace[i]; g.t += dt; g.y -= 22 * dt; if (g.t > g.life) s.menace.splice(i, 1); }
  }
  function drawStand(ctx, s) {
    if (!s || s.a < 0.02) return;
    const J = s.pup.J;
    SL.drawSil(ctx, J, 'rgb(' + SPIRIT + ')', 7.4 + 9, s.a * 0.22, false);
    s.pup.draw(ctx, { alpha: s.a * 0.9 });
  }
  /** "ゴゴゴゴ": menacing letters rising around a point */
  function menace(f, x, y, n) {
    const s = stand(f);
    for (let i = 0; i < (n || 1); i++) s.menace.push({ x: x + U.rand(-90, 90), y: y + U.rand(-60, 40), t: 0, life: U.rand(0.9, 1.4), sz: U.rand(26, 40), r: U.rand(-0.3, 0.3) });
  }
  function drawMenace(ctx, s) {
    if (!s || !s.menace.length) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    for (const g of s.menace) {
      const k = g.t / g.life, a = Math.min(1, g.t * 6) * (1 - k * k);
      ctx.save();
      ctx.translate(g.x + Math.sin(g.t * 30) * 1.5, g.y);
      ctx.rotate(g.r);
      ctx.globalAlpha = a;
      ctx.font = '900 ' + Math.round(g.sz) + 'px "Noto Sans JP", sans-serif';
      ctx.lineWidth = 6; ctx.strokeStyle = INK;
      ctx.strokeText('ゴ', 0, 0);
      ctx.fillStyle = '#8a4fd0';
      ctx.fillText('ゴ', 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------------- the rush: a blur of spirit fists ----------------
  class Fists {
    constructor() { this.kind = 'fx'; this.layer = 'front'; this.list = []; this.dead = false; this.t = 0; this.life = 99; }
    spawn(x, y, dir, spread) {
      this.list.push({ x: x + U.rand(-spread, spread) * 0.6, y: y + U.rand(-spread, spread), dir, t: 0, r: U.rand(9, 13) });
    }
    update(dt) {
      this.t += dt;
      for (let i = this.list.length - 1; i >= 0; i--) { this.list[i].t += dt; if (this.list[i].t > 0.12) this.list.splice(i, 1); }
      if (this.t > this.life && !this.list.length) this.dead = true;
    }
    draw(ctx) {
      ctx.lineCap = 'round';
      for (const q of this.list) {
        const a = 1 - q.t / 0.12, push = q.t * 300 * q.dir;
        ctx.globalAlpha = a;
        // speed lines
        ctx.strokeStyle = 'rgba(' + SPIRIT + ',0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (const oy of [-6, 0, 6]) { ctx.moveTo(q.x + push - q.dir * 14, q.y + oy); ctx.lineTo(q.x + push - q.dir * 42, q.y + oy); }
        ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(q.x + push, q.y, q.r + 2.5, 0, TAU); ctx.fill();
        ctx.fillStyle = SPIRIT_HEX; ctx.beginPath(); ctx.arc(q.x + push, q.y, q.r, 0, TAU); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(q.x + push + q.dir * q.r * 0.3, q.y - q.r * 0.6); ctx.lineTo(q.x + push + q.dir * q.r * 0.3, q.y + q.r * 0.6); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  function fists(f, m) {
    if (!f.d.fists || f.d.fists.dead) f.d.fists = m.addEnt(new Fists());
    f.d.fists.life = f.d.fists.t + 0.3;
    return f.d.fists;
  }
  /** one frame of a punch rush from the spirit toward (x, y) */
  function rushFrame(f, m, x, y, spread) {
    const s = stand(f), F = fists(f, m);
    for (let i = 0; i < 3; i++) F.spawn(x, y, f.facing, spread || 30);
    s.pup.snap(Math.random() < 0.5 ? S.punchA : Math.random() < 0.5 ? S.punchUp : S.punchDn);
    if (Math.random() < 0.5) s.pup.snap(S.punchB);
  }

  // ---------------- icons ----------------
  const ICONS = {
    rush(ctx, s) {
      for (const [x, y] of [[-0.15, -0.2], [0.15, 0], [-0.1, 0.22]]) { ctx.beginPath(); ctx.arc(x * s, y * s, 0.12 * s, 0, TAU); ctx.fill(); }
      ctx.lineWidth = 0.05 * s;
      ctx.beginPath(); for (const y of [-0.2, 0, 0.22]) { ctx.moveTo(-0.45 * s, y * s); ctx.lineTo(-0.3 * s, y * s); } ctx.stroke();
    },
    finger(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      ctx.beginPath(); ctx.moveTo(-0.4 * s, 0.1 * s); ctx.lineTo(0.42 * s, -0.1 * s); ctx.stroke();
      ctx.beginPath(); ctx.arc(-0.35 * s, 0.12 * s, 0.13 * s, 0, TAU); ctx.fill();
    },
    catch(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.arc(0, 0.05 * s, 0.3 * s, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -0.05 * s, 0.08 * s, 0, TAU); ctx.fill();
    },
    grab(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.moveTo(-0.35 * s, 0.3 * s); ctx.lineTo(0.1 * s, -0.15 * s); ctx.stroke();
      for (const a of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(0.1 * s, -0.15 * s); ctx.lineTo((0.1 + Math.cos(a - 0.8) * 0.25) * s, (-0.15 + Math.sin(a - 0.8) * 0.25) * s); ctx.stroke(); }
    },
    stop(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.arc(0, 0, 0.36 * s, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -0.24 * s); ctx.moveTo(0, 0); ctx.lineTo(0.16 * s, 0.08 * s); ctx.stroke();
    },
    hour(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.moveTo(-0.25 * s, -0.38 * s); ctx.lineTo(0.25 * s, -0.38 * s); ctx.lineTo(-0.25 * s, 0.38 * s); ctx.lineTo(0.25 * s, 0.38 * s); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.12 * s, 0.3 * s); ctx.lineTo(0.12 * s, 0.3 * s); ctx.lineTo(0, 0.1 * s); ctx.closePath(); ctx.fill();
    },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'rush', name: 'Spirit Rush', cd: 5,
      desc: 'SOVEREIGN steps forward and unloads a blur of punches faster than the eye can follow, ending in a launching blow.',
      icon: ICONS.rush,
      ai: { range: [0, 220], w: 1.4 },
      start(f) { f.vx = 0; f.d.n = 0; f.armor = 0.9; Au().play('whoosh'); },
      update(f, t, dt, m) {
        f.face();
        f.pose(K.point, 20);
        const o = f.opp;
        if (t < 0.12) { outFront(f, 70, -6, S.wind, 30); return false; }
        if (t < 1.0) {
          const s = outFront(f, 78, -6, null);
          rushFrame(f, m, s.x + f.facing * 70, s.y - 85, 34);
          if (t >= 0.12 + f.d.n * 0.055) {
            f.d.n++;
            f.hitbox({ ox: 105, oy: -80, hw: 85, hh: 62, life: 0.05, dmg: 7, kb: [70, -30], stun: 0.25, clash: false });
            if (f.d.n % 2) Au().play('punch', 0.7);
          }
          if (Math.abs(o.x - f.x) > 150 && Math.abs(o.x - f.x) < 260) f.x += f.facing * 140 * dt;
          m.cam.shake(2);
          return false;
        }
        const s = outFront(f, 92, -6, S.upper, 40);
        if (f.at(1.02)) {
          f.hitbox({ ox: 110, oy: -90, hw: 85, hh: 70, life: 0.08, dmg: 34, kb: [520, -760], launch: true, heavy: true, clash: false });
          FX.add({ type: 'star', x: s.x + f.facing * 70, y: s.y - 110, size: 50, life: 0.15, color: '255,255,255', rot: 0, add: false });
          m.cam.shake(10);
          Au().play('heavy', 1);
        }
        return t >= 1.3;
      },
    },
    {
      id: 'finger', name: 'Long Reach', cd: 4.5,
      desc: 'SOVEREIGN points, and its finger shoots out across half the arena like a spear.',
      icon: ICONS.finger,
      ai: { range: [180, 520], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 120 },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.face();
        f.pose(K.point, 30);
        const s = outFront(f, 50, -4, t < 0.14 ? S.wind : S.finger, 40);
        if (f.at(0.14)) {
          const J = s.pup.J, x0 = J.hF.x, y0 = J.hF.y, dir = f.facing;
          f.proj({
            x: x0, y: y0, vx: dir * 2600, vy: 0, r: 14, life: 0.2, dmg: 26, kb: [380, -200], stun: 0.45, clashable: false, element: 'spirit', heavy: true,
            render(ctx, p) {
              const hx = s.pup.J.hF.x, hy = s.pup.J.hF.y;
              ctx.lineCap = 'round';
              for (const [w, c] of [[10, INK], [6.5, SPIRIT_HEX]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(p.x, p.y); ctx.stroke(); }
              ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, TAU); ctx.fill();
            },
          });
          Au().play('whoosh', 1);
          Au().play('slash', 0.5);
        }
        if (t > 0.14 && t < 0.34) out(f, s.tx, s.ty, S.finger, 40);
        return t >= 0.45;
      },
    },
    {
      id: 'catch', name: 'Catch', cd: 7,
      desc: 'SOVEREIGN stands guard. It snatches projectiles out of the air and flicks them back twice as hard, and answers blows with a counter-punch.',
      icon: ICONS.catch,
      ai: { range: [0, 260], w: 0.35 },
      start(f) { f.vx = 0; f.d.open = true; Au().play('whoosh', 0.6); },
      update(f, t, dt, m) {
        const d = f.d;
        f.pose(K.idle, 20);
        if (d.cT === undefined) {
          outFront(f, 44, -6, S.guard, 30);
          if (t >= 0.7) d.open = false;
          return t >= 0.85;
        }
        const k = t - d.cT;
        outFront(f, 80, -6, k < 0.15 ? S.punchA : S.float, 40);
        return k >= 0.4;
      },
      onHitTaken(f, h, src, m) {
        const d = f.d;
        if (!d.open || d.cT !== undefined) return undefined;
        const s = stand(f);
        if (h.kind === 'proj') {
          // caught between two fingers... and flicked straight back
          h.dead = true;
          const J = s.pup.J, dir = U.sign(src.x - f.x) || f.facing;
          const dmg = Math.max(18, Math.round((h.dmg || 10) * 1.5));
          s.pup.snap(S.finger);
          f.proj({
            x: J.hF.x, y: J.hF.y, vx: dir * 2200, vy: 0, r: 10, life: 0.7, dmg, kb: [420, -260], stun: 0.45, clashable: false, element: 'spirit',
            render(ctx, p) {
              ctx.strokeStyle = 'rgba(' + SPIRIT + ',0.8)'; ctx.lineWidth = 4;
              ctx.beginPath(); ctx.moveTo(p.x - U.sign(p.vx) * 50, p.y); ctx.lineTo(p.x, p.y); ctx.stroke();
              ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, TAU); ctx.fill();
              ctx.fillStyle = '#d9e4f2'; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, TAU); ctx.fill();
            },
          });
          FX.text(f.x, f.y - 170, 'CAUGHT!', '#dbe8ff', 32);
          FX.ring(J.hF.x, J.hF.y, { r0: 30, r1: 4, life: 0.2, color: SPIRIT, w: 4 });
          Au().play('clang', 0.7);
          m.hitstop = Math.max(m.hitstop, 0.08);
          return null;
        }
        d.cT = f.st;
        d.open = false;
        f.inv = 0.5;
        f.face();
        f.hitbox({ ox: 100, oy: -85, hw: 70, hh: 60, life: 0.08, dmg: 40, kb: [620, -620], launch: true, unblockable: true, clash: false });
        FX.add({ type: 'star', x: f.x + f.facing * 110, y: f.y - 90, size: 60, life: 0.15, color: '255,255,255', rot: 0, add: false });
        FX.text(f.x, f.y - 170, 'TOO SLOW.', '#dbe8ff', 34);
        m.flash('220,235,255', 0.3);
        m.hitstop = Math.max(m.hitstop, 0.12);
        m.cam.shake(12);
        Au().play('heavy', 1.1);
        return null;
      },
      cancel(f) { f.d.open = false; },
    },
    {
      id: 'grab', name: 'Iron Grip', cd: 9,
      desc: 'SOVEREIGN lunges out, seizes the foe by the collar, swings them overhead and slams them into the floor. Goes through guards.',
      icon: ICONS.grab,
      ai: { range: [60, 400], w: 1.0, cond: (f, o, d, dy) => Math.abs(dy) < 160 },
      start(f) { f.vx = 0; Au().play('whoosh'); },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d;
        f.pose(t < 0.6 ? K.summon : K.point, 24);
        if (t < 0.22) {
          // the lunge
          const reach = Math.min(Math.abs(o.x - f.x) - 40, 380);
          out(f, f.x + f.facing * U.lerp(40, Math.max(60, reach), t / 0.22), f.y - 20, S.grab, 40);
          return false;
        }
        if (f.at(0.22)) {
          const c = o.center();
          if (Math.abs(o.x - f.x) < 440 && Math.abs(o.y - f.y) < 170) {
            m.addHitbox({ owner: f, x: c.x, y: c.y, hw: 40, hh: 60, life: 0.05, dmg: 8, kb: [0, -100], stun: 1.0, unblockable: true, element: 'spirit', clash: false, onHit() { d.held = true; } });
          }
        }
        if (!d.held && t > 0.3) { out(f, f.x + f.facing * 60, f.y - 20, S.float, 10); return t >= 0.55; }
        if (!d.held) return false;
        // overhead and down
        const s = stand(f);
        if (t < 0.7 && o.hp > 0 && (o.state === 'hurt' || o.state === 'launched')) {
          const k = (t - 0.3) / 0.4, ang = Math.PI * (0.1 + k * 0.85);
          const cx = f.x, cy = f.y - 60;
          o.x = cx + f.facing * Math.cos(ang) * 150;
          o.y = Math.min(0, cy - Math.sin(ang) * 170 + 60);
          o.vx = o.vy = 0;
          o.onGround = false;
          out(f, U.lerp(f.x, o.x, 0.6), f.y - 30, S.upper, 30);
          return false;
        }
        if (!d.slam) {
          d.slam = true;
          o.y = Math.min(o.y, -10);
          out(f, s.x, s.y, S.slam, 40);
          m.addHitbox({ owner: f, x: o.x, y: o.y - 50, hw: 60, hh: 70, life: 0.06, dmg: 38, kb: [160, 1100], heavy: true, unblockable: true, stun: 0.6, element: 'spirit', clash: false, kbDir: 'away' });
          FX.decal(o.x, 0, 90, 'crack', 6);
          FX.dust(o.x, 0, 14);
          m.cam.shake(16);
          Au().play('heavy', 1.3);
        }
        return t >= 0.95;
      },
    },
    {
      id: 'stop', name: 'Stopped Time', cd: 16,
      desc: 'Time stops for everyone but Juko. SOVEREIGN pummels the frozen foe, and every blow lands at once when time resumes.',
      icon: ICONS.stop,
      ai: { range: [0, 700], w: 0.9, ground: true },
      ground: true,
      start(f, m) { f.vx = 0; f.d.n = 0; },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d;
        if (t < 0.35) {
          f.pose(K.pose3, 14);
          outFront(f, -10, -20, S.float, 20);
          if (f.at(0.08)) { m.startTimeStop(f, 1.55); menace(f, f.x, f.y - 140, 4); }
          return false;
        }
        // walk up to the frozen foe
        const gap = Math.abs(o.x - f.x);
        if (t < 0.75 && gap > 140) {
          f.face();
          f.x += f.facing * Math.min(900 * dt, gap - 140);
          f.pose(Math.floor(t * 8) % 2 ? K.walkA : K.walkB, 20);
          if (Math.random() < 0.3) menace(f, f.x, f.y - 140, 1);
          if (Math.floor(t * 4) !== d.tk) { d.tk = Math.floor(t * 4); Au().play('tick', 1); }
          return false;
        }
        f.face();
        f.pose(K.point, 20);
        if (m.timeStop && t < 1.55) {
          const s = outFront(f, 70, -6, null);
          rushFrame(f, m, o.x - f.facing * 20, o.y - 75, 40);
          if (t >= (d.t0 || (d.t0 = t)) + d.n * 0.05) {
            d.n++;
            f.hitbox({ ox: Math.abs(o.x - f.x), oy: -70, hw: 50, hh: 60, life: 0.04, dmg: 5, kb: [500, -400], clash: false });
            if (d.n % 2) Au().play('punch', 0.6);
          }
          return false;
        }
        // "...and time flows again"
        if (m.timeStop) m.endTimeStop();
        out(f, f.x - f.facing * 30, f.y - 26, S.float, 10);
        f.pose(K.turned, 10);
        return t >= 1.95;
      },
      cancel(f, m) { if (m && m.timeStop && m.timeStop.f === f) m.endTimeStop(); },
    },
  ];

  // ---------------- ultimate: Sovereign Hour ----------------
  const ultimate = {
    name: 'Sovereign Hour',
    kanji: '時間停止',
    desc: 'Time stops for five long seconds. Juko walks right up to the frozen foe, and SOVEREIGN lands a hundred blows. Once per match.',
    icon: ICONS.hour,
    start(c, m) {
      c.d = { last: 0, n: 0 };
      m.timeStop = { f: c.f, t: 0, dur: 99 };
      m.gradeT.sat = 1;
      m.gradeT.dark = 0.15;
      m.addEnt(new SL.TimeSphere(c.f, true));
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      Au().play('timestop', 1.2);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const dir = U.sign(o.x - f.x) || f.facing;
      f.facing = dir;
      // the foe hangs wherever they were when time stopped
      if (t < 0.5) { f.pose(K.pose3, 10); outFront(f, -20, -20, S.float, 10); m.focus = { x: f.x, y: -110, z: 1.4, k: 5 }; return false; }
      // the walk
      const gap = Math.abs(o.x - f.x);
      if (t < 2.2 && (gap > 120 || t < 1.3)) {
        if (gap > 120) f.x += dir * Math.min(220 * dt, gap - 120);
        f.pose(Math.floor(t * 3) % 2 ? K.walkA : K.walkB, 8);
        out(f, f.x - dir * 38, f.y - 26, S.float, 6, false);
        if (Math.floor(t * 1.2) !== d.tk) { d.tk = Math.floor(t * 1.2); Au().play('tick', 1.2); }
        if (Math.random() < dt * 6) menace(f, f.x, f.y - 140, 1);
        m.focus = { x: (f.x + o.x) / 2, y: -100, z: 1.15, k: 3 };
        return false;
      }
      if (!d.rushT) { d.rushT = t; Au().play('whoosh', 1); f.pose(K.pose1, 12); }
      const rt = t - d.rushT;
      // a hundred blows
      if (rt < 1.9) {
        f.pose(K.pose1, 10);
        const side = Math.floor(rt * 3) % 2 ? 1 : -1;
        const s = out(f, o.x - dir * 90 * side, o.y - 20, null);
        s.front = true;
        rushFrame(f, m, o.x - dir * 30 * side, o.y - 75, 50);
        if (rt - d.last >= 0.045) {
          d.last = rt;
          d.n++;
          o.tsQ.push({ dmg: 0, x: o.x + U.rand(-28, 28), y: o.y - U.rand(20, 120), kx: 0 });
          m.ultHit(c, 0, { stop: 0, shake: 3, sfx: 'punch' });
        }
        if (Math.random() < dt * 5) menace(f, o.x, o.y - 160, 1);
        m.focus = { x: (f.x + o.x) / 2, y: -100, z: 1.3, k: 5 };
        return false;
      }
      // he turns his back. "...time resumes."
      if (rt < 2.7) {
        out(f, f.x - dir * 38, f.y - 26, S.float, 10, false);
        f.facing = -dir;
        f.pose(K.turned, 6);
        m.focus = { x: (f.x + o.x) / 2, y: -100, z: 1.2, k: 3 };
        return false;
      }
      if (!d.go) {
        d.go = true;
        d.goT = t;
        m.timeStop = null;
        m.gradeT.sat = 0;
        m.gradeT.dark = 0;
        m.addEnt(new SL.TimeSphere(f, false));
        Au().play('timeresume', 1.3);
        const n = o.tsQ.length;
        const c2 = o.center();
        o.tsQ = [];
        for (let i = 0; i < 14; i++) FX.add({ type: 'star', x: c2.x + U.rand(-60, 60), y: c2.y + U.rand(-70, 70), size: 36, life: 0.2, color: '255,255,255', rot: Math.random() * 6, add: false });
        m.ultFinish(c, 150 + n * 2.5, dir * 1150, -780);
        m.impact(c2.x, c2.y, 0.14);
        FX.text(o.x, o.y - 190, n + ' HITS AT ONCE!', '#ffffff', 40);
      }
      f.pose(K.pose2, 6);
      m.focus = { x: (f.x + o.x) / 2, y: -120, z: 0.9, k: 3 };
      return t > d.goT + 1.2;
    },
  };

  // ---------------- basic combo (the spirit's fists) ----------------
  const standHit = (pose, dx) => function (f, t) {
    if (t < 0.18) outFront(f, dx || 66, -6, pose, 60);
    if (f.at(0.04)) { Au().play('punch', 0.9); FX.add({ type: 'line', x: f.x + f.facing * 90, y: f.y - 95, rot: f.facing > 0 ? Math.PI : 0, len: 50, life: 0.1, size: 3, color: SPIRIT, add: false }); }
  };
  const combo = [
    {
      dur: 0.26, cancel: 0.12, lunge: 60,
      keys: [[0, K.idle], [0.06, K.point, U.ease.out], [0.26, K.idle]],
      hits: [{ t: 0.05, life: 0.06, ox: 82, oy: -82, hw: 64, hh: 46, dmg: 20, kb: [180, -30], stun: 0.3 }],
      fx: standHit(S.punchA),
    },
    {
      dur: 0.28, cancel: 0.13, lunge: 60,
      keys: [[0, K.point], [0.06, K.lean, U.ease.out], [0.28, K.idle]],
      hits: [{ t: 0.05, life: 0.06, ox: 86, oy: -80, hw: 64, hh: 48, dmg: 22, kb: [220, -40], stun: 0.32 }],
      fx: standHit(S.punchB, 72),
    },
    {
      dur: 0.55, cancel: 0.38, lunge: 80,
      keys: [[0, K.lean], [0.1, K.point], [0.55, K.idle]],
      hits: [
        { t: 0.05, life: 0.22, multi: 0.055, ox: 88, oy: -82, hw: 68, hh: 54, dmg: 6, kb: [60, -20], stun: 0.3 },
        { t: 0.32, life: 0.07, ox: 92, oy: -88, hw: 70, hh: 64, dmg: 28, kb: [460, -620], launch: true, heavy: true },
      ],
      fx(f, t) {
        if (t < 0.3) { const s = outFront(f, 76, -6, null); rushFrame(f, f.m, s.x + f.facing * 70, s.y - 85, 26); if (Math.floor(t / 0.055) !== f.d.pc) { f.d.pc = Math.floor(t / 0.055); Au().play('punch', 0.6); } }
        else if (t < 0.5) outFront(f, 84, -6, S.upper, 50);
        if (f.at(0.32)) Au().play('heavy', 0.9);
      },
    },
  ];
  const air = {
    dur: 0.4, cancel: 0.28, grav: 0.4,
    keys: [[0, K.air], [0.4, K.air]],
    hits: [{ t: 0.08, life: 0.1, ox: 50, oy: 10, hw: 60, hh: 55, dmg: 26, kb: [200, 500], stun: 0.35 }],
    fx(f, t) {
      if (t < 0.3) out(f, f.x + f.facing * 40, f.y + 20, S.slam, 50);
      if (f.at(0.06)) Au().play('punch', 1);
    },
  };

  const introKeys = [[0, K.idle], [0.5, K.idle], [0.8, K.point, U.ease.out], [1.4, K.point]];

  // ---------------- definition ----------------
  const JUKO = {
    id: 'juko',
    name: 'JUKO',
    title: 'The Unbroken Will',
    kanji: '魂',
    element: 'spirit',
    elementRGB: SPIRIT,
    ghostColor: 'rgb(150,190,255)',
    trailRGB: SPIRIT,
    bio: 'Says almost nothing. Never throws a punch himself. Behind him floats SOVEREIGN, a giant made of light that only he can command — and for a few seconds at a time, it can make the whole world hold still.',
    style: { color: '#2b3a73', colorBack: '#1d2752', glowRGB: SPIRIT, width: 6.2 },
    colors: { main: '#3a4fa0', light: '#cfdcff', dark: '#1d2752' },
    stats: { hp: 1120, speed: 440, jump: 1000 },
    dash: { speed: 1250, dur: 0.2, cd: 0.6, air: 1 },
    ai: { range: [70, 250], abilityRate: 1.4, retreat: 0.2, counter: 2, antiProj: 2 },
    bounce: 2,
    poses: { idle: K.idle, cutin: K.pose1, charge: K.pose3, portrait: K.portrait, victory: K.pose1, runArms: [0.3, -0.2, -0.35, 1.9] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    S,
    decor: {
      back(ctx, pup, J, alpha) { const s = pup.fx.stand; if (s && !s.front) drawStand(ctx, s); },
    },
    overlay(ctx, f) {
      const s = f.stand;
      if (s && s.front) drawStand(ctx, s);
      drawMenace(ctx, s);
    },
    ambient(f, dt) {
      updateStand(f, dt);
      if ((f.state === 'intro' || f.state === 'victory') && Math.random() < dt * 4) menace(f, f.x, f.y - 140, 1);
    },
    dashFx(f) { FX.ring(f.x, f.y - 60, { r0: 50, r1: 6, life: 0.2, color: SPIRIT, w: 3 }); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.6)) { out(f, f.x - f.facing * 50, f.y - 26, S.float, 10, false); Au().play('timeresume', 0.6); }
      if (t > 0.6 && t < 1.3) out(f, f.x - f.facing * 50, f.y - 26, null, 10, false);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, Math.floor(t / 1.6) % 2 ? K.pose2 : K.pose1);
      if (t > 0.3) out(f, f.x - f.facing * 50, f.y - 26 + Math.sin(t * 2) * 4, S.float, 6, false);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(JUKO);
  SL.StandKit = { stand, out, outFront, rushFrame, menace, drawStand, drawMenace, STAND_DEF, S, K, SPIRIT };
})();
