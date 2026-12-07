/* =====================================================================
   ZEPHRA — The Open Sky (wind)
   A kite-maker from the windy cliffs above Highreach, who learned to
   fly before she learned to walk straight. Fights with two paper war
   fans and very rarely touches the floor.

   TAILWIND: in the air she's quicker and hits harder, she can jump
   three times and air-dash twice, and every hit she lands up there
   gives her a jump back. Launch the foe, follow them up, keep them up.
   ===================================================================== */
(function () {
  'use strict';
  /** how hard her whole kit hits, against the cast's own build-ups (tide, chips, strings...) */
  const KIT = 1.45;
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const WIND = '214,244,232', WIND_HEX = '#d6f4e8', GUST = '150,220,190', GUST_HEX = '#96dcbe';
  const MINT = '#4fb487', MINT_B = '#378a64';
  const PAPER = '#fff4dc', RIB = '#d84a3a';

  // ---------------- wind effects ----------------
  /** speed streaks blowing along `ang` */
  function gust(x, y, n, ang, spread, spd) {
    for (let i = 0; i < n; i++) {
      const a = ang + U.rand(-spread, spread), v = U.rand(0.6, 1) * (spd || 600);
      FX.add({ type: 'streak', x: x + U.rand(-20, 20), y: y + U.rand(-20, 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3, life: U.rand(0.18, 0.32), size: U.rand(1.4, 2.2), len: U.rand(30, 60), color: Math.random() < 0.5 ? '255,255,255' : GUST, fill: true, add: false });
    }
  }
  /** leaves caught in the wind */
  function leaves(x, y, n, vx) {
    for (let i = 0; i < n; i++) FX.add({ type: 'petal', x: x + U.rand(-30, 30), y: y + U.rand(-30, 30), vx: (vx || 0) + U.rand(-140, 140), vy: -U.rand(60, 240), ay: 160, drag: 1, life: U.rand(0.8, 1.4), size: U.rand(4, 6), rot: Math.random() * 6, vr: U.rand(-8, 8), color: Math.random() < 0.5 ? '120,190,90' : '232,196,80', add: false });
  }
  /** a ring of wind, flat on the floor or round a point */
  function puff(x, y, r) { FX.ring(x, y, { r0: 8, r1: r || 60, life: 0.25, color: WIND, w: 4, add: false }); }

  /** a whirlwind: a funnel from (x, y0) up h, r0 wide at the foot and r1 at the top */
  function drawFunnel(ctx, x, y0, h, r0, r1, t, a) {
    if (a <= 0.01 || h < 4) return;
    const N = 9, R = (u) => U.lerp(r0, r1, Math.pow(u, 1.4)), S = (u) => Math.sin(t * 5 + u * 6) * 8;
    ctx.save();
    ctx.globalAlpha = a * 0.3;
    ctx.fillStyle = GUST_HEX;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) { const u = i / N; ctx.lineTo(x - R(u) + S(u), y0 - h * u); }
    for (let i = N; i >= 0; i--) { const u = i / N; ctx.lineTo(x + R(u) + S(u), y0 - h * u); }
    ctx.closePath(); ctx.fill();
    ctx.lineCap = 'round';
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N, ph = (t * 9 + i * 1.3) % TAU;
      ctx.globalAlpha = a;
      ctx.beginPath(); ctx.ellipse(x + S(u), y0 - h * u, R(u), R(u) * 0.22, 0, ph, ph + 2.2);
      ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke();
    }
    ctx.restore();
  }
  /** a crescent of wind bowing out along ang */
  function drawCrescent(ctx, x, y, ang, R, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.arc(0, 0, R, -1.2, 1.2); ctx.arc(-R * 0.45, 0, R * 0.9, 1.05, -1.05, true); ctx.closePath();
    ctx.fillStyle = WIND_HEX; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.8, -0.8, 0.8); ctx.stroke();
    ctx.restore();
  }

  // ---------------- her look ----------------
  /** a paper war fan in the hand, opening along the forearm */
  function fan(ctx, h, e, s, open, alpha) {
    const ang = Math.atan2(h.y - e.y, h.x - e.x), R = 17 * s, half = 0.12 + 0.88 * open;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(h.x, h.y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, -half, half); ctx.closePath();
    ctx.fillStyle = PAPER; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.lineJoin = 'round'; ctx.stroke();
    if (open > 0.3) {
      ctx.strokeStyle = RIB; ctx.lineWidth = 0.9 * s;
      for (let i = 1; i < 5; i++) { const a = -half + (2 * half * i) / 5; ctx.beginPath(); ctx.moveTo(R * 0.2 * Math.cos(a), R * 0.2 * Math.sin(a)); ctx.lineTo(R * 0.92 * Math.cos(a), R * 0.92 * Math.sin(a)); ctx.stroke(); }
      ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.arc(0, 0, R * 0.8, -half * 0.95, half * 0.95); ctx.stroke();
    }
    ctx.restore();
  }
  /** flying goggles pushed up on her forehead */
  function goggles(ctx, J, alpha) {
    const s = J.s, h = J.head, ux = J.up.x, uy = J.up.y, fx = J.fw.x, fy = J.fw.y;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(h.x, h.y, 10.5 * s, Math.atan2(uy, ux) - 1.6, Math.atan2(uy, ux) + 0.5); ctx.stroke();
    const lx = h.x + fx * 5 * s + ux * 6 * s, ly = h.y + fy * 5 * s + uy * 6 * s;
    ctx.fillStyle = '#ffd34e'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.arc(lx, ly, 4.2 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(lx - 1.2 * s, ly - 1.2 * s, 1.2 * s, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.12, -0.05, 1.3, 1.1, -0.4, 1.4, 0.45, -0.5, -0.4, -0.3),
    portrait: P(0.05, -0.08, 1.5, 1.6, -0.3, 1.9, 0.12, -0.05, -0.12, -0.05),
    cutin: P(-0.1, -0.2, 2.6, 0.2, -2.4, 0.2, 0.4, -0.3, -0.35, -0.2),
    fanA: P(-0.2, 0.0, -0.6, 1.2, 1.2, 1.2, 0.45, -0.5, -0.4, -0.3),
    fanB: P(0.35, 0.05, 1.8, 0.1, 0.4, 1.3, 0.75, -0.6, -0.5, -0.3),
    backA: P(0.25, 0.0, 2.6, 1.6, -0.3, 1.2, 0.5, -0.5, -0.4, -0.3),
    backB: P(0.0, -0.05, 0.9, 0.2, -0.8, 1.2, 0.6, -0.6, -0.45, -0.3),
    kickA: P(0.0, 0.0, 1.0, 1.4, -0.6, 1.4, 1.4, -1.8, -0.3, -0.2),
    kickB: P(-0.35, -0.1, 2.2, 0.4, -1.6, 0.4, 2.2, -0.05, -0.5, -0.2),
    dualA: P(-0.15, 0.0, -0.8, 1.0, -0.9, 1.0, 0.5, -0.6, -0.45, -0.3),
    dualB: P(0.4, 0.05, 1.7, 0.05, 1.5, 0.1, 0.85, -0.75, -0.55, -0.3),
    upA: P(0.4, 0.1, 0.3, 0.5, -0.3, 0.6, 1.2, -1.8, -0.3, -1.2),
    upB: P(-0.2, -0.3, 3.0, 0.1, 2.4, 0.3, 0.6, -0.4, -0.3, -0.2),
    glide: P(0.25, -0.1, 1.9, 0.1, -1.9, 0.1, 0.3, -0.4, -0.5, -0.6),
    tuck: P(0.6, 0.4, 0.8, 1.7, 0.6, 1.9, 1.6, -2.0, 1.2, -1.9),
    airA: P(-0.1, 0.0, 2.7, 0.6, -1.4, 0.8, 1.2, -1.6, -0.4, -1.0),
    airB: P(0.3, 0.1, 0.6, 0.2, 2.0, 0.6, 1.0, -0.4, -0.6, -1.0),
    dart: P(0.9, 0.3, 1.6, 0.0, -1.6, 0.0, 0.2, -0.2, -0.3, -0.3),
    dive: P(0.4, 0.2, 2.4, 0.2, 2.2, 0.2, 1.2, -0.2, -0.3, -1.4),
    land: P(0.5, 0.2, 1.9, 0.3, -1.6, 0.3, 1.3, -1.8, -0.4, -1.2),
    spread: P(-0.05, -0.25, 2.3, 0.1, -2.3, 0.1, 0.45, -0.4, -0.4, -0.3),
    spin: P(0.0, -0.1, 1.6, 0.1, -1.6, 0.1, 0.2, -0.3, -0.2, -0.3),
    victory: P(0.0, -0.15, 2.7, 0.4, -0.5, 2.2, 0.15, -0.05, -0.12, -0.05),
  };

  // ---------------- entities ----------------
  /** a column of rising wind (Updraft) */
  class Column {
    constructor(x, h, life) { this.kind = 'fx'; this.layer = 'back'; this.x = x; this.h = h; this.life = life; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (Math.random() < dt * 30) gust(this.x + U.rand(-30, 30), -U.rand(0, this.h), 1, -Math.PI / 2, 0.15, 700); if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const k = this.t / this.life, a = k < 0.15 ? k / 0.15 : 1 - Math.max(0, (k - 0.6) / 0.4);
      drawFunnel(ctx, this.x, 4, this.h * Math.min(1, k * 4), 34, 60, this.t, a);
    }
  }
  /** the ultimate's typhoon, behind the fighters */
  class Typhoon {
    constructor(c, d) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.d = d; this.t = 0; this.dead = false; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c) { this.d.tw = U.damp(this.d.tw, 0, 5, dt); if (this.d.tw < 0.02) this.dead = true; } }
    draw(ctx) { const d = this.d; drawFunnel(ctx, d.x, 6, 900 * d.tw, 80, 330, this.t * 1.6, d.tw); }
  }

  // ---------------- element ----------------
  SL.Elements.wind = {
    rgb: GUST, card: 'mote', sfx: 'hit',
    hit(x, y, p) { gust(x, y, Math.round(3 + 4 * p), Math.random() * TAU, Math.PI, 420); puff(x, y, 30 + 20 * p); },
    jump(x, y) { puff(x, y, 46); gust(x, y, 4, Math.PI / 2, 1.2, 300); },
    mote(x, y, vx, vy) { FX.add({ type: 'streak', x, y, vx, vy, drag: 3, life: 0.3, size: 1.6, len: 30, color: WIND, fill: true, add: false }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.wind = function (x, y, vx, vy) {
      if (Math.random() < 0.6) FX.add({ type: 'streak', x, y, vx: vx * 0.4 + U.rand(-60, 60), vy: vy * 0.4 + U.rand(-60, 60), drag: 4, life: U.rand(0.15, 0.3), size: 1.4, len: U.rand(18, 34), color: Math.random() < 0.5 ? '255,255,255' : GUST, fill: true, add: false });
    };
  }

  // ---------------- icons ----------------
  const ICONS = {
    cutter(ctx, s) { ctx.beginPath(); ctx.arc(-0.1 * s, 0, 0.42 * s, -1.2, 1.2); ctx.arc(-0.3 * s, 0, 0.38 * s, 1.05, -1.05, true); ctx.closePath(); ctx.fill(); },
    updraft(ctx, s) {
      ctx.lineWidth = 0.09 * s; ctx.lineCap = 'round';
      for (const x of [-0.24, 0, 0.24]) { ctx.beginPath(); ctx.moveTo(x * s, 0.42 * s); ctx.lineTo(x * s, -0.3 * s); ctx.stroke(); ctx.beginPath(); ctx.moveTo((x - 0.1) * s, -0.2 * s); ctx.lineTo(x * s, -0.36 * s); ctx.lineTo((x + 0.1) * s, -0.2 * s); ctx.stroke(); }
    },
    step(ctx, s) {
      ctx.lineWidth = 0.08 * s; ctx.lineCap = 'round';
      for (const [y, l] of [[-0.24, 0.5], [0, 0.8], [0.24, 0.5]]) { ctx.beginPath(); ctx.moveTo(-0.42 * s, y * s); ctx.lineTo((-0.42 + l) * s, y * s); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0.34 * s, 0, 0.1 * s, 0, TAU); ctx.fill();
    },
    downburst(ctx, s) {
      ctx.beginPath(); ctx.moveTo(-0.16 * s, -0.44 * s); ctx.lineTo(0.16 * s, -0.44 * s); ctx.lineTo(0.16 * s, 0.05 * s); ctx.lineTo(0.3 * s, 0.05 * s); ctx.lineTo(0, 0.36 * s); ctx.lineTo(-0.3 * s, 0.05 * s); ctx.lineTo(-0.16 * s, 0.05 * s); ctx.closePath(); ctx.fill();
      ctx.fillRect(-0.46 * s, 0.4 * s, 0.92 * s, 0.06 * s);
    },
    crosswind(ctx, s) {
      ctx.beginPath(); ctx.moveTo(-0.38 * s, 0.3 * s); ctx.arc(-0.38 * s, 0.3 * s, 0.7 * s, -1.3, -0.2); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 0.07 * s; ctx.lineCap = 'round';
      for (const y of [-0.1, 0.12, 0.34]) { ctx.beginPath(); ctx.moveTo(0.14 * s, y * s); ctx.lineTo(0.46 * s, y * s); ctx.stroke(); }
    },
    typhoon(ctx, s) {
      ctx.lineWidth = 0.08 * s; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const y = -0.36 + i * 0.22, w = 0.44 - i * 0.1; ctx.beginPath(); ctx.ellipse(0, y * s, w * s, 0.07 * s, 0, 0, TAU); ctx.stroke(); }
    },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'cutter', name: 'Fan Cutter', cd: 3,
      desc: 'Flicks her fan twice and throws two crescents of wind at the foe, the second a little higher for anyone who jumped the first. In the air she hangs for a moment and throws them down instead.',
      icon: ICONS.cutter,
      ai: { range: [150, 720], w: 1.0, cond: (f, o) => o.state !== 'down' && o.state !== 'getup' },
      start(f) { f.vx *= 0.3; f.face(); f.d.air = !f.onGround; if (f.d.air) { f.vy = -180; f.grav = 0.35; } Au().play('whoosh', 0.5); },
      update(f, t, dt, m) {
        const d = f.d;
        f.keys([[0, K.fanA], [0.1, K.fanB, U.ease.out], [0.17, K.fanA], [0.24, K.fanB, U.ease.out], [0.44, K.idle]], t, 40);
        // two crescents: one at them, the second a beat later and a little higher, for anyone who jumped the first
        for (const [at, lift] of [[0.1, 0], [0.24, 1]]) {
          if (!f.at(at)) continue;
          const J = f.pup.J, o = f.opp, sx = J.hF.x, sy = J.hF.y;
          let ang = f.facing > 0 ? -0.22 * lift : Math.PI + 0.22 * lift;
          if (o && !o.onGround && !d.air) ang = Math.atan2(Math.max(-500, o.center().y - sy), o.x - sx);
          if (d.air && o) ang = Math.atan2(Math.max(-40, o.center().y - sy), o.x - sx);
          const sp = 860;
          f.proj({
            x: sx, y: sy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: 26, life: 1.2, dmg: 13, kb: [280, -160], stun: 0.35, groundDie: d.air,
            onUpdate(p, pdt) { if (Math.random() < pdt * 30) FX.add({ type: 'streak', x: p.x, y: p.y, vx: -p.vx * 0.2, vy: -p.vy * 0.2, drag: 4, life: 0.18, size: 1.5, len: 26, color: WIND, fill: true, add: false }); },
            onDie(p, mm, why) { puff(p.x, p.y, 40); if (why === 'ground') { gust(p.x, -6, 6, -Math.PI / 2, 1.2, 380); leaves(p.x, -10, 3); } },
            render(ctx, p) { drawCrescent(ctx, p.x, p.y, Math.atan2(p.vy, p.vx), 24, 1); },
          });
          gust(sx, sy, 4, ang, 0.3, 500);
          Au().play('slash', 0.6);
        }
        return t >= 0.44;
      },
    },
    {
      id: 'updraft', name: 'Updraft', cd: 5.5,
      desc: 'Skips in and sweeps both fans up from the floor: a column of wind throws the foe high into the air, and she rides it up after them to keep the combo going.',
      icon: ICONS.updraft,
      ai: { range: [0, 190], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 120 && o.state !== 'down' && o.state !== 'getup' },
      start(f) { f.vx = 0; f.face(); Au().play('whoosh', 0.7); },
      update(f, t, dt, m) {
        const d = f.d;
        // a quick skip in on the wind-up
        if (t < 0.14) { f.pose(K.upA, 30); f.face(); f.vx = Math.abs(f.opp.x - f.x) > 70 ? f.facing * 620 : 0; return false; }
        if (!d.go) {
          d.go = true; f.vx = 0;
          f.hitbox({ ox: 66, oy: -80, hw: 82, hh: 100, life: 0.12, dmg: 22, kb: [70, -1180], launch: true, element: 'wind' });
          m.addEnt(new Column(f.x + f.facing * 50, 420, 0.7));
          gust(f.x + f.facing * 40, -20, 12, -Math.PI / 2, 0.3, 900);
          leaves(f.x + f.facing * 40, -10, 6);
          Au().play('whoosh', 1.1); Au().play('swing', 0.6);
          m.cam.shake(4);
          // and up she goes with them
          f.onGround = false; f.vy = -1120; f.vx = f.facing * 60;
        }
        f.pose(K.upB, 30);
        f.pup.trailOn = t < 0.4 ? 'hands' : null;
        return t >= 0.48;
      },
      cancel(f) { f.pup.trailOn = null; },
    },
    {
      id: 'step', name: 'Gale Step', cd: 6,
      desc: 'Turns into a gust and blows straight through the foe, cutting them on the way, then snaps round and flicks them away. Works in the air too.',
      icon: ICONS.step,
      ai: { range: [90, 420], w: 1.0, cond: (f, o, d, dy) => Math.abs(dy) < 160 },
      start(f) { f.vx = 0; f.vy = 0; f.grav = 0; f.face(); f.d.dir = f.facing; Au().play('whoosh', 0.9); },
      update(f, t, dt, m) {
        const d = f.d;
        f.vy = 0;
        if (t < 0.1) { f.pose(K.dart, 30); return false; }
        if (t < 0.36) {
          f.passThrough = true;
          f.vx = d.dir * 1750;
          f.pose(K.dart, 30);
          f.ghost(0.1);
          f.pup.trailOn = 'hands';
          if (Math.random() < dt * 60) gust(f.x, f.y - 60, 1, d.dir > 0 ? Math.PI : 0, 0.1, 400);
          for (const k of [0.12, 0.19, 0.26]) if (f.at(k)) f.hitbox({ ox: 0, oy: -60, hw: 60, hh: 66, life: 0.07, dmg: 9, kb: [40, -90], stun: 0.34, element: 'wind' });
          if (f.x < 50 || f.x > m.arena.width - 50) d.wall = true;
          return false;
        }
        if (!d.turn) { d.turn = true; f.passThrough = false; f.vx = d.dir * 120; f.pup.trailOn = null; f.face(); Au().play('slash', 0.8); }
        f.vx = U.damp(f.vx, 0, 8, dt);
        f.keys([[0.36, K.fanA], [0.42, K.fanB, U.ease.out], [0.6, K.idle]], t, 40);
        if (f.at(0.42)) { f.hitbox({ ox: 56, oy: -70, hw: 66, hh: 60, life: 0.08, dmg: 14, kb: [420, -560], launch: true, element: 'wind' }); gust(f.x + f.facing * 50, f.y - 70, 6, f.facing > 0 ? 0 : Math.PI, 0.4, 600); }
        return t >= 0.6;
      },
      cancel(f) { f.passThrough = false; f.pup.trailOn = null; },
    },
    {
      id: 'downburst', name: 'Downburst', cd: 7,
      desc: 'Springs into the sky (or starts from it) and dives on the foe inside a column of falling wind, spiking anyone in the air. The landing blasts out along the floor.',
      icon: ICONS.downburst,
      ai: { range: [80, 620], w: 0.9 },
      start(f) { f.face(); f.d.up = f.onGround; if (f.onGround) { f.onGround = false; f.vy = -1150; f.vx = 0; } else f.vy = -200; Au().play('whoosh', 0.8); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, rise = d.up ? 0.3 : 0.14;
        if (t < rise) { f.pose(K.tuck, 20); f.vx = U.damp(f.vx, 0, 6, dt); return false; }
        if (!d.go) {
          d.go = true;
          f.face();
          // straight down the line at them, never shallower than a steep dive
          const dx = U.clamp(o.x - f.x, -640, 640), dy = Math.max(120, o.y - f.y), L = Math.hypot(dx, dy);
          f.vx = (dx / L) * 2100; f.vy = Math.max(900, (dy / L) * 2100); f.grav = 0;
          d.hb = f.hitbox({ ox: 10, oy: -30, hw: 56, hh: 64, life: 0.6, dmg: 26, kb: [160, 700], heavy: true, element: 'wind' });
          Au().play('whoosh', 1.3);
        }
        if (!f.onGround) {
          f.pose(K.dive, 30);
          f.pup.trailOn = 'feet';
          if (Math.random() < dt * 60) gust(f.x, f.y - 80, 1, -Math.PI / 2, 0.15, 500);
          return t > 1.6;
        }
        if (!d.land) {
          d.land = true; d.lt = t; f.vx = 0; f.pup.trailOn = null;
          if (d.hb) d.hb.dead = true;
          f.hitbox({ attach: null, flip: false, x: f.x, y: -30, hw: 150, hh: 36, life: 0.1, dmg: 16, kb: [440, -520], kbDir: undefined, launch: true, element: 'wind' });
          for (const s of [-1, 1]) gust(f.x, -12, 8, s > 0 ? 0 : Math.PI, 0.15, 900);
          FX.ring(f.x, -4, { r0: 10, r1: 150, life: 0.3, color: WIND, w: 5, add: false });
          FX.dust(f.x, 0, 10); leaves(f.x, -10, 8);
          Au().play('boom', 0.6); m.cam.shake(9);
        }
        f.pose(K.land, 20);
        return t >= d.lt + 0.3;
      },
      cancel(f) { f.pup.trailOn = null; if (f.d.hb) f.d.hb.dead = true; },
    },
    {
      id: 'crosswind', name: 'Crosswind', cd: 8,
      desc: 'Snaps both fans open and blasts a wall of wind ahead: shots are blown straight back at whoever threw them, and the foe is shoved across the stage.',
      icon: ICONS.crosswind,
      ai: { range: [0, 380], w: 0.6 },
      start(f) { f.vx = 0; f.face(); if (!f.onGround) { f.vy = -120; f.grav = 0.3; } Au().play('whoosh', 1); },
      update(f, t, dt, m) {
        f.keys([[0, K.dualA], [0.1, K.dualB, U.ease.out], [0.46, K.dualB], [0.56, K.idle]], t, 40);
        if (t >= 0.1 && t < 0.46) {
          const x0 = f.x, dir = f.facing;
          for (const e of m.ents) {
            if (e.kind !== 'proj' || e.dead || e.owner === f || e.reflected) continue;
            const ahead = (e.x - x0) * dir;
            if (ahead > -20 && ahead < 300 && Math.abs(e.y - (f.y - 70)) < 140) {
              e.reflected = true; e.owner = f; e.vx = dir * Math.max(500, Math.abs(e.vx) * 1.15); e.vy = -Math.abs(e.vy) * 0.3;
              if (e.homing) e.target = f.opp;
              e.hit = new Map();
              puff(e.x, e.y, 36);
              if (!SL.Settings.get('hideCallouts')) FX.text(e.x, e.y - 40, 'BLOWN BACK', '#3f9a70', 20);
              Au().play('swing', 0.7);
            }
          }
          if (Math.random() < dt * 70) gust(f.x + dir * 40, f.y - U.rand(20, 130), 1, dir > 0 ? 0 : Math.PI, 0.08, 1100);
        }
        if (f.at(0.12)) {
          f.hitbox({ ox: 130, oy: -70, hw: 130, hh: 80, life: 0.1, dmg: 14, kb: [980, -220], stun: 0.3, element: 'wind' });
          leaves(f.x + f.facing * 60, f.y - 60, 6, f.facing * 400);
          m.cam.shake(4);
        }
        return t >= 0.56;
      },
    },
  ];

  // ---------------- ultimate: Typhoon ----------------
  const ultimate = {
    name: 'Typhoon',
    kanji: '台風',
    desc: 'The wind gathers into a typhoon that tears the foe off the ground and up into the sky. She cuts them from every side inside it, then dives out of the calm at the top and drives them back down into the stage.',
    icon: ICONS.typhoon,
    start(c, m) {
      const d = (c.d = { tw: 0, pt: 0, hi: -1, side: 1 });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.dir = U.sign(c.o.x - c.f.x) || c.f.facing;
      d.x = U.clamp(c.o.x, 320, m.arena.width - 320);
      m.gradeT.dark = 0.35;
      m.grade.tint = '60,120,110'; m.gradeT.tintA = 0.2;
      m.addEnt(new Typhoon(c, d));
      Au().play('whoosh', 0.6);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      o.vx = o.vy = 0;
      // the wind gathers, and drags them into the middle
      if (t < 0.8) {
        f.facing = dir; f.pose(K.spread, 8);
        o.x = U.damp(o.x, d.x, 3, dt); o.pup.set(PO.block, 8);
        if (Math.random() < dt * 50) { const a = Math.random() * TAU; gust(o.x + Math.cos(a) * 320, o.y - 80 + Math.sin(a) * 200, 1, a + Math.PI, 0.1, 700); }
        d.tw = U.damp(d.tw, 0.35, 3, dt);
        m.focus = { x: (f.x + o.x) / 2, y: -160, z: 0.95, k: 3 };
        return false;
      }
      // the typhoon stands up and takes them off their feet
      if (t < 1.7) {
        d.tw = U.damp(d.tw, 1, 4, dt);
        if (cross(0.85)) { Au().play('quake', 0.8); Au().play('whoosh', 1.4); m.cam.shake(10); leaves(o.x, -20, 16); }
        o.onGround = false; o.x = U.damp(o.x, d.x, 6, dt); o.y = U.damp(o.y, -340, 2.4, dt);
        SL.copyPose(TMP, PO.launched); TMP[10] = t * 9; o.pup.set(TMP, 30);
        f.onGround = false; f.vy = 0; f.y = U.damp(f.y, -260, 3, dt); f.x = U.damp(f.x, d.x - dir * 260, 3, dt);
        f.pose(K.glide, 10);
        m.focus = { x: d.x, y: -320, z: 0.75, k: 3 };
        return false;
      }
      // inside it, cut from every side
      if (t < 3.7) {
        const i = Math.floor((t - 1.7) / 0.16), u = (t - 1.7 - i * 0.16) / 0.16;
        if (i !== d.hi) {
          d.hi = i; d.side = -d.side;
          d.ty = -400 + U.rand(-90, 70);
          m.ultHit(c, 6, { stop: 0.02, shake: 4, sfx: i % 3 ? 'slash' : 'hit', power: 0.8 });
          const a = Math.random() * TAU;
          FX.add({ type: 'crescent', x: o.x, y: o.y - 60, rot: a, size: 10, size1: 60, len: 10, vr: 1.0, life: 0.2, color: WIND, add: false });
          gust(o.x, o.y - 60, 3, a, 0.4, 700);
        }
        o.x = U.damp(o.x, d.x + Math.sin(t * 5) * 40, 4, dt); o.y = U.damp(o.y, -400 + Math.sin(t * 3) * 30, 3, dt);
        SL.copyPose(TMP, PO.hurt); TMP[10] = Math.sin(t * 7) * 0.8; o.pup.set(TMP, 20);
        // she passes through them from alternate sides, leaving afterimages
        const from = o.x + d.side * 170, to = o.x - d.side * 170;
        f.x = U.lerp(from, to, U.ease.inOut(u)); f.y = U.damp(f.y, d.ty, 14, dt);
        f.facing = -d.side; f.ghost(0.12);
        f.pose(i % 2 ? K.fanB : K.airB, 40);
        f.pup.trailOn = 'hands';
        m.focus = { x: o.x, y: -380, z: 0.95, k: 5 };
        return false;
      }
      // the eye of the storm: still, above them
      if (t < 4.3) {
        f.pup.trailOn = null;
        d.tw = U.damp(d.tw, 0.25, 4, dt);
        f.x = U.damp(f.x, o.x - dir * 30, 6, dt); f.y = U.damp(f.y, -720, 5, dt);
        f.facing = dir; f.pose(K.spread, 6);
        o.y = U.damp(o.y, -430, 3, dt); o.pup.set(PO.launched, 10);
        if (cross(3.75)) { Au().play('chime', 0.6); m.flash('255,255,255', 0.2); }
        m.focus = { x: o.x, y: -560, z: 0.9, k: 4 };
        return false;
      }
      // ...and down
      if (t < 4.62) {
        const u = (t - 4.3) / 0.32;
        f.y = U.lerp(-720, -40, u * u); o.y = Math.min(0, f.y + 80); o.onGround = o.y >= 0;
        f.x = U.damp(f.x, o.x, 10, dt);
        f.pose(K.dive, 40); f.ghost(0.1); f.pup.trailOn = 'feet';
        o.pup.set(PO.launched, 20);
        if (Math.random() < dt * 80) gust(f.x, f.y - 100, 1, -Math.PI / 2, 0.1, 900);
        m.focus = { x: o.x, y: U.lerp(-450, -120, u), z: 0.9, k: 8 };
        return false;
      }
      if (cross(4.62)) {
        f.y = 0; f.onGround = true; o.y = 0; o.onGround = true; f.pup.trailOn = null;
        FX.ring(o.x, -4, { r0: 10, r1: 260, life: 0.4, color: WIND, w: 7, add: false });
        for (const s of [-1, 1]) gust(o.x, -14, 14, s > 0 ? 0 : Math.PI, 0.12, 1200);
        FX.dust(o.x, 0, 16); leaves(o.x, -10, 16);
        m.flash('255,255,255', 0.4);
        m.ultFinish(c, 130, dir * 300, -900);
      }
      f.pose(K.land, 20);
      return t >= 5.2;
    },
  };
  const TMP = new Array(14).fill(0);

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.24, cancel: 0.11, lunge: 50, trail: 'handF', trailT: [0.02, 0.1],
      keys: [[0, K.fanA], [0.07, K.fanB, U.ease.out], [0.24, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 64, oy: -84, hw: 52, hh: 32, dmg: 16, kb: [200, -60], stun: 0.3 }],
    },
    {
      dur: 0.26, cancel: 0.13, lunge: 55, trail: 'handF', trailT: [0.03, 0.12],
      keys: [[0, K.backA], [0.08, K.backB, U.ease.out], [0.26, K.idle]],
      hits: [{ t: 0.08, life: 0.08, ox: 62, oy: -90, hw: 56, hh: 38, dmg: 17, kb: [220, -80], stun: 0.32 }],
    },
    {
      // a high roundhouse that pops them up
      dur: 0.3, cancel: 0.15, lunge: 60, trail: 'footF', trailT: [0.04, 0.16],
      keys: [[0, K.kickA], [0.1, K.kickB, U.ease.out], [0.3, K.idle]],
      hits: [{ t: 0.1, life: 0.08, ox: 60, oy: -100, hw: 58, hh: 54, dmg: 19, kb: [160, -420], stun: 0.4 }],
      fx(f) { if (f.at(0.1)) { const J = f.pup.J; gust(J.fF.x, J.fF.y, 3, f.facing > 0 ? 0 : Math.PI, 0.5, 400); } },
    },
    {
      // both fans: a blast that sends them flying up (jump after it to follow)
      dur: 0.46, cancel: 0.26, lunge: 40, trail: 'hands', trailT: [0.06, 0.2],
      keys: [[0, K.dualA], [0.12, K.dualB, U.ease.out], [0.34, K.dualB], [0.46, K.idle]],
      hits: [{ t: 0.12, life: 0.1, ox: 84, oy: -84, hw: 74, hh: 60, dmg: 28, kb: [360, -900], launch: true, heavy: true }],
      fx(f) {
        if (f.at(0.12)) {
          const J = f.pup.J;
          gust(J.hF.x, J.hF.y, 10, f.facing > 0 ? -0.6 : Math.PI + 0.6, 0.35, 800);
          puff(J.hF.x + f.facing * 30, J.hF.y, 60);
          Au().play('whoosh', 0.8);
        }
      },
    },
  ];
  const air = {
    // a spinning double fan cut in the air: keeps them floating
    dur: 0.34, cancel: 0.2, grav: 0.35, trail: 'hands', trailT: [0.04, 0.22],
    keys: [[0, K.airA], [0.08, K.airB, U.ease.out], [0.2, K.fanB], [0.34, PO.fall]],
    hits: [
      { t: 0.07, life: 0.07, ox: 50, oy: -60, hw: 56, hh: 52, dmg: 12, kb: [100, -240], stun: 0.35 },
      { t: 0.18, life: 0.07, ox: 54, oy: -60, hw: 58, hh: 54, dmg: 13, kb: [220, -300], stun: 0.35 },
    ],
  };

  // ---------------- the CPU plays in the sky ----------------
  function think(ai, f, o, c) {
    const ok = (i) => f.cds[i] <= 0 && f.abilityOK(i);
    // a foe up in the air belongs to her: follow them up and keep cutting
    const melee = () => { ai.press('attack'); ai.comboT = 0.9; ai.comboPress = 0.12; ai.mx = 0; };
    if (!o.onGround && o.isHit() && c.dist < 240) {
      if (c.dy < -70 && f.jumps > 0 && Math.random() < 0.6) { ai.press('jump'); ai.mx = c.dir; ai.moveT = 0.3; return true; }
      if (Math.abs(c.dy) < 110 && Math.random() < 0.7) { melee(); return true; }
    }
    // a foe reeling on the floor: get in and string them
    if ((o.state === 'hurt' || o.daze > 0) && o.onGround && c.dist <= 100 && Math.abs(c.dy) < 70 && Math.random() < 0.85) { melee(); return true; }
    if ((o.state === 'hurt' || o.daze > 0) && c.dist > 100 && c.dist < 320 && f.dashCd <= 0 && Math.random() < 0.6) { ai.mx = c.dir; ai.moveT = 0.2; ai.press('dash'); return true; }
    // from above: dive on them
    if (!f.onGround && ok(3) && c.dy > 80 && c.dist < 520 && Math.random() < 0.35) { ai.press('ab', 3); return true; }
    // close on the floor: launch them
    if (f.onGround && o.onGround && ok(1) && c.dist < 130 && Math.random() < 0.3) { ai.press('ab', 1); return true; }
    return false;
  }

  const introKeys = [[0, K.glide], [0.55, K.glide], [0.8, K.land, U.ease.out], [1.1, K.land], [1.4, K.idle]];
  const vicKeys = [[0, K.idle], [0.35, K.victory, U.ease.out], [1.6, K.victory], [1.9, K.spin, U.ease.out], [2.3, K.victory], [2.9, K.idle]];

  const ZEPHRA = {
    id: 'zephra',
    name: 'ZEPHRA',
    title: 'The Open Sky',
    kanji: '風',
    element: 'wind',
    elementRGB: GUST,
    ghostColor: 'rgb(79,180,135)',
    trailRGB: GUST,
    bio: 'Builds kites on the windy cliffs above Highreach and has been blown off them more times than anyone can count. Never once hit the ground. Fights with two paper fans, and thinks floors are for other people.',
    unlock: {
      hint: 'Watch a match where somebody lands a combo of 25 hits or more. Something that fast is bound to blow in from the stands.',
      when: (ev) => ev.type === 'match' && ev.combo >= 25,
      // the instant the 25th hit lands
      live: (m) => m.fighters.some((f) => f.combo >= 25 || f.maxCombo >= 25),
    },
    style: { color: MINT, colorBack: MINT_B, glowRGB: GUST, width: 6 },
    colors: { main: MINT, light: '#dcf5e8', dark: '#24583f' },
    scarf: { n: 12, seg: 8, w: 7, c1: '#ffd34e', c2: '#ff6a3d', lift: 0.5 },
    stats: { hp: 1460, speed: 560, jump: 1080, toughness: 0.85, jumps: 3 },
    dash: { speed: 1450, dur: 0.17, cd: 0.45, air: 2 },
    ai: { range: [50, 240], abilityRate: 1.05, retreat: 0.2, dashRate: 1.3, antiProj: 4, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.spread, portrait: K.portrait, victory: K.victory, runArms: [1.2, 1.0, -0.4, 1.3] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      back(ctx, pup, J, alpha) { if (pup.scarf) pup.scarf.draw(ctx, J.s, alpha); },
      hair(ctx, pup, J, alpha) { goggles(ctx, J, alpha); },
      weapon(ctx, pup, J, alpha) {
        const open = pup.fx.fan === undefined ? 1 : pup.fx.fan;
        fan(ctx, J.hB, J.eB, J.s, open, alpha);
        fan(ctx, J.hF, J.eF, J.s, open, alpha);
      },
    },
    ambient(f, dt) {
      if (!f.m) return;
      const air = !f.onGround && f.m.phase === 'fight';
      // TAILWIND: quicker and stronger off the ground (on top of the weight her fans carry: KIT)
      f.dmgMult = KIT * (air ? 1.15 : 1);
      f.spdMult = air ? 1.12 : 1;
      // she comes down gently unless she means to
      if (air && f.state === 'air' && f.vy > 520) f.vy = U.damp(f.vy, 520, 5, dt);
      if (air && Math.random() < dt * 8) FX.add({ type: 'streak', x: f.x + U.rand(-20, 20), y: f.y - U.rand(20, 110), vx: -f.vx * 0.3 + U.rand(-40, 40), vy: -f.vy * 0.3 - 60, drag: 3, life: 0.25, size: 1.4, len: 26, color: WIND, fill: true, add: false });
      f.pup.fx.fan = f.state === 'idle' || f.state === 'run' ? 0.25 : 1;
    },
    /** a hit landed in the air gives her a jump back */
    onDealHit(f) {
      if (!f.onGround && f.jumps < f.maxJumps) { f.jumps++; puff(f.x, f.y - 10, 28); }
    },
    jumpFx(f) { puff(f.x, f.y, f.onGround ? 40 : 54); if (!f.onGround) gust(f.x, f.y, 5, Math.PI / 2, 0.8, 360); },
    dashFx(f) { gust(f.x, f.y - 60, 6, f.facing > 0 ? Math.PI : 0, 0.2, 500); Au().play('whoosh', 0.4); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.02)) { gust(f.x, -200, 10, Math.PI / 2, 0.3, 700); Au().play('whoosh', 0.9); }
      if (f.at(0.8)) { puff(f.x, -2, 70); leaves(f.x, -10, 10); FX.dust(f.x, 0, 5); Au().play('land', 0.6); }
    },
    victory(f, tmp, t) {
      SL.samplePose(vicKeys, t % 3.2, tmp);
      if (f.at(1.9) || (t % 3.2 > 1.9 && t % 3.2 - 1.9 < 1 / 60)) leaves(f.x, f.y - 80, 6);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(ZEPHRA);
  SL.ZephraKit = { K, WIND, WIND_HEX, GUST, GUST_HEX, MINT, gust, leaves, puff, drawFunnel, drawCrescent };
})();
