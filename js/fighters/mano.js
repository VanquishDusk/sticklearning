/* =====================================================================
   MANO — The Borrowed Hands (unlocked by beating THE BEARER)
   He sat in the front row of every tournament and clapped for
   everybody, winners and losers alike. When THE BEARER fell, its
   gloves drifted down out of the Hollow and fitted themselves onto the
   only hands in the place still applauding. Its eyes came too.
   A violet stickman with two big white cartoon gloves and two big
   googly eyes. He does his best to keep up with the hands.
   Gimmick:
   - BIG HANDS: the gloves swell up for every move he makes: fists for
     the slam and the uppercut, a pointing finger for the flick, a claw
     for the squeeze, two open palms for the clap.
   - THE SQUEEZE: the glove grows to the size of a person and closes
     around the foe. It can't be blocked.
   - THE STARE: his eyes still remember how to fire a beam.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 3.6;
  const BODY = '#6a4fd6', BODY_B = '#4c36a8';
  const V_RGB = '150,120,255', V_HEX = '#9678ff', PINK_RGB = '255,170,225';
  /** how big the gloves are on him (the Bearer wears them at 1.42) */
  const GS = 0.17;
  const SLAM = 0, FLICK = 1, SQUEEZE = 2, CLAP = 3, STARE = 4;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const art = () => (SL.Bosses && SL.Bosses.art) || null;

  // ---------------- poses ----------------
  const K = {
    idle: P(0.1, -0.05, 1.1, 1.45, 0.6, 1.6, 0.35, -0.45, -0.3, -0.25),
    jab0: P(0.05, 0, 0.9, 1.9, 0.5, 1.8, 0.4, -0.4, -0.35, -0.2),
    jab1: P(0.3, 0.05, 1.62, 0.0, 0.6, 1.7, 0.55, -0.35, -0.5, -0.1),
    hook0: P(-0.1, 0, 0.8, 1.6, 1.0, 1.6, 0.4, -0.4, -0.35, -0.2),
    hook1: P(0.35, 0.1, 0.5, 1.3, 1.68, 0.05, 0.6, -0.4, -0.5, -0.1),
    upper0: P(0.45, 0.2, 0.3, 0.7, 0.5, 1.5, 1.1, -1.8, -0.4, -1.2),
    upper1: P(-0.2, -0.4, 2.85, 0.15, 0.5, 1.4, 0.3, -0.2, -0.4, -0.3),
    slamUp: P(-0.15, -0.3, 2.95, 0.15, 2.8, 0.2, 0.5, -0.8, -0.25, -0.5),
    slamDn: P(0.95, 0.3, 0.75, 0.0, 0.6, 0.05, 1.2, -1.8, -0.5, -0.9),
    point: P(0.05, -0.1, 1.65, 0.0, 0.5, 1.5, 0.3, -0.3, -0.3, -0.2),
    flick: P(0.18, 0, 1.78, -0.35, 0.45, 1.5, 0.4, -0.35, -0.35, -0.2),
    reach: P(0.45, 0.1, 1.55, 0.05, 1.1, 0.4, 0.8, -0.6, -0.6, -0.2),
    squeeze: P(0.15, 0.05, 1.5, 0.15, 0.7, 1.6, 0.45, -0.5, -0.4, -0.3),
    throw: P(-0.3, -0.3, 2.7, 0.2, 0.3, 1.2, 0.3, -0.3, -0.4, -0.3),
    clap0: P(-0.1, -0.2, 2.35, 0.1, -2.1, -0.1, 0.4, -0.4, -0.35, -0.2),
    clap1: P(0.3, 0.05, 1.6, 0.2, 1.45, 0.35, 0.55, -0.45, -0.45, -0.15),
    stare: P(0.4, 0.4, 0.8, 0.8, 0.5, 1.0, 0.55, -0.75, -0.35, -0.5),
    airA: P(-0.2, -0.3, 2.9, 0.2, 2.6, 0.3, 0.8, -1.4, 0.2, -1.0),
    airB: P(0.5, 0.3, 0.9, 0.0, 0.8, 0.1, 0.9, -1.2, 0.0, -0.8),
    cutin: P(0, -0.1, 1.62, 0.0, -0.4, 1.2, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.2, 0.1, 0.9, 1.9, 0.7, 2.0, 0.6, -0.9, -0.5, -0.5),
    portrait: P(0.05, -0.1, 1.25, 1.6, 0.75, 1.8, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.1, -0.3, 2.9, 0.1, 2.7, 0.2, 0.3, -0.2, -0.3, -0.2),
    clapA: P(0.05, -0.15, 1.45, 1.0, 1.3, 1.15, 0.2, -0.1, -0.2, -0.1),
    clapB: P(0.05, -0.15, 1.2, 1.4, 0.85, 1.5, 0.2, -0.1, -0.2, -0.1),
    bow: P(0.9, 0.4, 0.4, 0.3, -0.5, 0.4, 0.15, -0.1, -0.2, -0.1),
    hold: P(0.05, -0.1, 1.5, 0.9, 1.4, 1.0, 0.25, -0.3, -0.25, -0.2),
  };

  // ---------------- the element: hands (violet stars) ----------------
  function stars(x, y, n, sp, rgb, layer) {
    for (let i = 0; i < n; i++) FX.add({ type: 'star', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-sp, sp), vy: U.rand(-sp, sp * 0.3), drag: 3, life: U.rand(0.22, 0.45), size: U.rand(7, 13), color: rgb || (Math.random() < 0.7 ? V_RGB : PINK_RGB), rot: Math.random() * 6, add: false, layer: layer === undefined ? 1 : layer });
  }
  SL.Elements.hands = {
    rgb: V_RGB, card: 'mote', sfx: 'palm',
    hit(x, y, p) { stars(x, y, Math.round(2 + 4 * p), 120 + 180 * p); if (p > 0.6) FX.ring(x, y, { r0: 8, r1: 60, life: 0.2, color: V_RGB, w: 4 }); },
    jump(x, y) { stars(x, y - 4, 2, 60); },
    mote(x, y, vx, vy) { FX.add({ type: 'star', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 2, life: 0.3, size: 7, color: V_RGB, rot: Math.random() * 6, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.hands = function (x, y, vx, vy) {
    if (Math.random() < 0.14) FX.add({ type: 'star', x, y, vx: vx * 0.1, vy: vy * 0.1, drag: 3, life: 0.25, size: U.rand(5, 8), color: V_RGB, rot: Math.random() * 6, add: false });
  };

  // ---------------- the gloves ----------------
  /** what each glove is doing this frame (the ability sets it, it wears off by itself) */
  function glove(f, which, pose, k) {
    const fx = f.pup.fx;
    if (which !== 'B') { fx.gpF = pose; fx.gkF = k; }
    if (which !== 'F') { fx.gpB = pose; fx.gkB = k; }
    fx.gHold = 0.12;
  }
  /** a glove on the end of an arm: fingers out along the forearm, cuff over the wrist */
  function drawHand(ctx, pup, J, alpha, front) {
    const A = art();
    if (!A) return;
    const fx = pup.fx, s = J.s;
    const k = front ? (fx.gF === undefined ? 1 : fx.gF) : (fx.gB === undefined ? 1 : fx.gB);
    if (k < 0.05) return;
    const e = front ? J.eF : J.eB, h = front ? J.hF : J.hB;
    const a = Math.atan2(h.y - e.y, h.x - e.x), sc = GS * s * k;
    const ux = Math.cos(a), uy = Math.sin(a);
    A.drawGlove(ctx, {
      side: -(J.facing || 1), x: h.x + ux * 40 * sc, y: h.y + uy * 40 * sc, rot: a + Math.PI / 2,
      pose: (front ? fx.gpF : fx.gpB) || 'open', sc, alpha, pad: Math.max(9, 2.6 / sc), lw: Math.max(4, 1.6 / sc),
      flash: pup.flash > 0 ? 1 : 0, fill: fx.gFill, cuff: fx.gCuff,
    }, false);
  }
  function mid(ctx, pup, J, alpha) { drawHand(ctx, pup, J, alpha, false); }
  function front(ctx, pup, J, alpha) { drawHand(ctx, pup, J, alpha, true); }

  // ---------------- the eyes: two big googly ones ----------------
  function head(ctx, J) { ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y); }
  /** where his eyes are in the world (for the beam) */
  function eyePts(J) {
    const s = J.s, out = [];
    for (const [x, y] of [[1.5, 3.5], [8.5, 3.5]]) out.push({ x: J.head.x + J.fw.x * x * s + J.up.x * y * s, y: J.head.y + J.fw.y * x * s + J.up.y * y * s });
    return out;
  }
  function eyes(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx;
    const lx = U.clamp(fx.ex || 0, -1, 1), ly = U.clamp(fx.ey || 0, -1, 1), glow = fx.glow || 0, mode = fx.eyeMode || '';
    ctx.save(); ctx.globalAlpha = alpha; head(ctx, J);
    ctx.lineJoin = 'round';
    if (glow > 0.01) {
      ctx.fillStyle = 'rgba(' + V_RGB + ',' + 0.45 * glow + ')';
      ctx.beginPath(); ctx.arc(5 * s, 3.5 * s, (9 + 5 * glow) * s, 0, TAU); ctx.fill();
    }
    for (const [x, r] of [[1.5, 4.5], [8.5, 4.1]]) {
      const y = 3.5;
      ctx.fillStyle = '#fffdf8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3 * s;
      ctx.beginPath(); ctx.ellipse(x * s, y * s, r * s, r * 1.15 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
      if (mode === 'dizzy') {
        ctx.strokeStyle = BODY; ctx.lineWidth = 0.9 * s;
        ctx.beginPath();
        for (let i = 0; i < 22; i++) { const a = i * 0.55 + (pup.t || 0) * 9, rr = i * 0.16 * s; ctx.lineTo(x * s + Math.cos(a) * rr, y * s + Math.sin(a) * rr); }
        ctx.stroke();
        continue;
      }
      if (mode === 'shut') {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s;
        ctx.beginPath(); ctx.arc(x * s, (y - 1.4) * s, 2.6 * s, 0.3, Math.PI - 0.3); ctx.stroke();
        continue;
      }
      const px = (x + 1.4 + lx * 1.3) * s, py = (y + ly * 1.5) * s, small = mode === 'wince' ? 0.6 : 1;
      ctx.fillStyle = glow > 0.4 ? '#f4e6ff' : '#7a5cff';
      ctx.beginPath(); ctx.arc(px, py, 2.4 * s * small, 0, TAU); ctx.fill();
      ctx.fillStyle = glow > 0.4 ? '#ffffff' : INK;
      ctx.beginPath(); ctx.arc(px, py, 1.25 * s * small, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px - 0.7 * s, py + 0.8 * s, 0.6 * s, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  // ---------------- the squeeze: a glove the size of a person, around the foe ----------------
  SL.Encase.squeeze = {
    draw(ctx, o) {
      const A = art(), f = o.opp;
      if (!A || !f) return;
      const k = o.size || 1, M = f.mano || {}, sq = M.sq || 0;
      const dir = U.sign(o.x - f.x) || f.facing;
      const sc = 0.62 * k * (1 + sq * 0.1), gx = o.x - dir * 4, gy = o.y - 64 * k;
      const J = f.pup.J, s = J.s, st = f.def.style;
      // his arm, stretched all the way out to the cuff
      const cx = gx - dir * 58 * sc, cy = gy;
      if (f.state === 'ability') {
        ctx.save(); ctx.lineCap = 'round';
        const mx = (J.hF.x + cx) / 2, my = Math.min(J.hF.y, cy) - 16 - sq * 8;
        ctx.strokeStyle = INK; ctx.lineWidth = (st.width + 2.6) * s;
        ctx.beginPath(); ctx.moveTo(J.hF.x, J.hF.y); ctx.quadraticCurveTo(mx, my, cx, cy); ctx.stroke();
        ctx.strokeStyle = st.color; ctx.lineWidth = st.width * s;
        ctx.beginPath(); ctx.moveTo(J.hF.x, J.hF.y); ctx.quadraticCurveTo(mx, my, cx, cy); ctx.stroke();
        ctx.restore();
      }
      A.drawGlove(ctx, { side: dir, x: gx, y: gy, rot: dir * Math.PI / 2, pose: 'fist', sc, shake: sq * 4, flash: sq > 0.7 ? 1 : 0, pad: 12, fill: f.pup.fx.gFill, cuff: f.pup.fx.gCuff }, false);
    },
    on() {},
    out(o) { stars(o.x, o.y - 60, 8, 200); Au().play('pop', 0.5); },
    shatter(o) { stars(o.x, o.y - 60, 16, 320); Au().play('pop', 0.8); },
  };

  // ---------------- entities ----------------
  /** the stare: a beam from both eyes down to a spot on the floor */
  class Beam {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.dead = false; this.t = 0; this.a = 0; this.x = 0; this.on = false; }
    update(dt) {
      this.t += dt;
      const f = this.f;
      this.a = U.damp(this.a, this.on && f.state === 'ability' ? 1 : 0, 18, dt);
      if (!this.on && this.a < 0.02) this.dead = true;
      if (f.state !== 'ability') this.on = false;
    }
    draw(ctx) {
      if (this.a < 0.02) return;
      const E = eyePts(this.f.pup.J), x = this.x, y = -4;
      ctx.save(); ctx.lineCap = 'round';
      for (const [w, col, al] of [[26, 'rgba(' + V_RGB + ',0.35)', 1], [12, V_HEX, 0.9], [4, '#ffffff', 1]]) {
        ctx.globalAlpha = this.a * al; ctx.strokeStyle = col; ctx.lineWidth = w * (0.85 + 0.15 * Math.sin(this.t * 40));
        ctx.beginPath(); for (const e of E) { ctx.moveTo(e.x, e.y); ctx.lineTo(x, y); } ctx.stroke();
      }
      ctx.globalAlpha = this.a;
      ctx.fillStyle = 'rgba(' + V_RGB + ',0.5)'; ctx.beginPath(); ctx.ellipse(x, y, 40, 12, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, y, 16, 5, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
  /** a violet star, flicked */
  function drawStar(ctx, x, y, r, rot, a) {
    ctx.save(); if (a !== undefined) ctx.globalAlpha = a;
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const ang = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
    ctx.closePath();
    ctx.fillStyle = V_HEX; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.2, r * 0.18, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** a shockwave along the floor from the slam */
  function wave(f, dir, x) {
    return f.proj({
      x, y: -16, vx: dir * 720, r: 20, life: 0.5, dmg: 9, kb: [220, -440], launch: true, stun: 0.4, groundDie: false, clashable: false, pierce: false, dir,
      onUpdate(p, dt) { if (Math.random() < dt * 30) FX.dust(p.x, 0, 1, -dir); },
      render(ctx, p) {
        const a = 1 - p.t / p.life;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, 0); ctx.scale(p.dir, 1);
        ctx.fillStyle = 'rgba(' + V_RGB + ',0.85)'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-10, -10, 4, -40); ctx.quadraticCurveTo(10, -18, 24, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      },
    });
  }

  const ICON = {
    slam: (ctx, s) => { ctx.beginPath(); ctx.arc(0, -0.08 * s, 0.26 * s, 0, TAU); ctx.fill(); ctx.fillRect(-0.44 * s, 0.3 * s, 0.88 * s, 0.08 * s); ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.moveTo(-0.4 * s, 0.18 * s); ctx.lineTo(-0.3 * s, 0.04 * s); ctx.moveTo(0.4 * s, 0.18 * s); ctx.lineTo(0.3 * s, 0.04 * s); ctx.stroke(); },
    flick: (ctx, s) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.14 * s : 0.32 * s; ctx.lineTo(0.12 * s + Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.moveTo(-0.45 * s, 0); ctx.lineTo(-0.25 * s, 0); ctx.stroke(); },
    squeeze: (ctx, s) => { ctx.lineWidth = 0.07 * s; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc((-0.24 + i * 0.16) * s, -0.12 * s, 0.09 * s, Math.PI, 0); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(0, 0.1 * s, 0.34 * s, 0.24 * s, 0, 0, TAU); ctx.stroke(); },
    clap: (ctx, s) => { ctx.beginPath(); ctx.ellipse(-0.16 * s, 0, 0.14 * s, 0.32 * s, -0.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0.16 * s, 0, 0.14 * s, 0.32 * s, 0.2, 0, TAU); ctx.fill(); ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.moveTo(0, -0.46 * s); ctx.lineTo(0, -0.36 * s); ctx.moveTo(-0.3 * s, -0.42 * s); ctx.lineTo(-0.24 * s, -0.34 * s); ctx.moveTo(0.3 * s, -0.42 * s); ctx.lineTo(0.24 * s, -0.34 * s); ctx.stroke(); },
    stare: (ctx, s) => { ctx.lineWidth = 0.06 * s; for (const x of [-0.17, 0.17]) { ctx.beginPath(); ctx.arc(x * s, -0.18 * s, 0.14 * s, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(x * s, -0.18 * s, 0.06 * s, 0, TAU); ctx.fill(); } ctx.beginPath(); ctx.moveTo(-0.17 * s, -0.08 * s); ctx.lineTo(0.3 * s, 0.42 * s); ctx.moveTo(0.17 * s, -0.08 * s); ctx.lineTo(0.3 * s, 0.42 * s); ctx.stroke(); },
  };

  function mano(f) { if (!f.mano) f.mano = { sq: 0 }; return f.mano; }

  const abilities = [
    {
      id: 'slam', name: 'Slam', cd: 4.5,
      desc: 'Both gloves swell up over his head (nothing knocks him out of it while they do) and come down on the floor like a pair of anvils. Whoever is in front of him gets knocked into the air, and a shockwave runs off along the floor both ways.',
      icon: ICON.slam,
      ai: { range: [0, 260], w: 0.9, ground: true },
      ground: true,
      start(f) { f.vx *= 0.2; Au().play('whoosh', 0.4); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.armor = t < 0.26 ? 1 : 0;
        const up = t < 0.24, k = up ? 1 + 1.6 * U.ease.out(t / 0.24) : Math.max(1, 2.6 - (t - 0.24) * 5);
        glove(f, 'both', 'fist', k);
        f.pose(up ? K.slamUp : K.slamDn, up ? 14 : 40);
        if (f.at(0.24)) {
          f.hitbox({ ox: 64, oy: -36, hw: 78, hh: 50, life: 0.1, dmg: 18, kb: [280, -640], launch: true, heavy: true, stun: 0.4 });
          const x = f.x + f.facing * 64;
          wave(f, 1, x + 30); wave(f, -1, x - 30);
          FX.dust(x, 0, 10); FX.ring(x, -6, { r0: 10, r1: 110, life: 0.25, color: V_RGB, w: 6 });
          stars(x, -20, 8, 260); Au().play('boom', 0.6); Au().play('rock', 0.4); m.cam.shake(7);
        }
        return t >= 0.56;
      },
    },
    {
      id: 'flick', name: 'Flick', cd: 2.0,
      desc: 'Points at the foe and flicks a violet star at them, just like the Bearer used to. Quick, and it reaches all the way across.',
      icon: ICON.flick,
      ai: { range: [180, 820], w: 1.0, poke: true },
      start(f) { f.vx *= 0.3; f.face(); },
      update(f, t, dt) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        glove(f, 'F', t < 0.12 ? 'point' : 'open', 1.5);
        f.pose(t < 0.12 ? K.point : K.flick, 36);
        if (f.at(0.12)) {
          const J = f.pup.J, dir = f.facing;
          f.proj({
            x: J.hF.x + dir * 22, y: J.hF.y - 4, vx: dir * 1350, vy: 0, r: 16, life: 0.75, dmg: 12, kb: [200, -160], stun: 0.36, rot: 0,
            onUpdate(p, pdt) { p.rot += pdt * 14; if (Math.random() < pdt * 30) FX.add({ type: 'star', x: p.x, y: p.y, vx: -dir * 60, vy: U.rand(-30, 30), life: 0.25, size: 6, color: V_RGB, rot: Math.random() * 6, add: false }); },
            render(ctx, p) { drawStar(ctx, p.x, p.y, p.r * 1.2, p.rot); },
            onDie(p, m, why) { if (why !== 'expire') stars(p.x, p.y, 5, 160); },
          });
          Au().play('snap', 0.7); Au().play('whoosh', 0.3);
        }
        return t >= 0.34;
      },
    },
    {
      id: 'squeeze', name: 'Squeeze', cd: 9,
      desc: 'Reaches out with a clawed glove that grows to the size of a person and closes around the foe. He squeezes three times, then throws them. It can\'t be blocked: jump it or get out of reach.',
      icon: ICON.squeeze,
      ai: { range: [0, 170], w: 0.8, ground: true },
      ground: true,
      start(f) { f.face(); f.vx = 0; mano(f).sq = 0; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, M = mano(f);
        if (!d.got) {
          if (t < 0.14) { glove(f, 'F', 'claw', 1 + t * 5); f.pose(K.idle, 20); return false; }
          glove(f, 'F', 'claw', 1.9);
          f.armor = t < 0.3 ? 1 : 0;
          f.pose(K.reach, 34);
          f.vx = t < 0.3 ? f.facing * 620 : U.damp(f.vx, 0, 14, dt);
          if (f.at(0.15)) {
            Au().play('whoosh', 0.6);
            f.hitbox({
              ox: 70, oy: -60, hw: 52, hh: 58, life: 0.16, dmg: 6, kb: [0, 0], freeze: 1.0, encase: 'squeeze', unblockable: true, noEcho: true,
              onHit(tg, res) { if (res === 'hit') { d.got = true; d.t0 = t; d.n = 0; Au().play('clack', 0.8); } },
            });
          }
          return t >= 0.55;
        }
        // got them: the glove has them, his arm stretched out to it
        const u = t - d.t0;
        f.vx = U.damp(f.vx, 0, 14, dt);
        glove(f, 'F', 'fist', 0);
        f.pose(K.squeeze, 24);
        if (o.state === 'frozen' && o.encase === 'squeeze') {
          o.x = U.damp(o.x, f.x + f.facing * 112 * (o.size || 1), 10, dt);
          o.frozen = Math.max(o.frozen, 0.3);
        } else if (d.n < 3) return u > 0.3;
        if (d.n < 3 && u >= 0.28 + d.n * 0.3) {
          d.n++;
          M.sq = 1;
          o.takeHit({ dmg: 7, kb: [0, 0], freeze: 0.6, encase: 'squeeze', unblockable: true, clash: false, element: 'hands', x: f.x, kbDir: f.facing }, f, o.x, o.y - 60);
          say(o.x, o.y - 190 - d.n * 10, ['SQUEEZE', 'SQUEEZE!', 'SQUEEZE!!'][d.n - 1], '#e9e0ff', 24 + d.n * 4);
          stars(o.x, o.y - 60, 4, 160); Au().play('crunch', 0.6); m.cam.shake(3);
        }
        if (d.n >= 3 && !d.thrown && u >= 1.25) {
          d.thrown = true;
          f.pup.snap(K.throw);
          if (o.state === 'frozen') o.takeHit({ dmg: 14, kb: [520, -760], launch: true, heavy: true, unblockable: true, clash: false, element: 'hands', x: f.x, kbDir: f.facing }, f, o.x, o.y - 60);
          Au().play('throw', 0.8);
        }
        if (d.thrown) { glove(f, 'F', 'open', 1.3); f.pose(K.throw, 18); }
        return d.thrown && u >= 1.5;
      },
      cancel(f) { mano(f).sq = 0; },
    },
    {
      id: 'clap', name: 'Clap', cd: 6,
      desc: 'Spreads his arms, lets both gloves swell up (nothing knocks him out of it while they do), and claps them together on whoever is in front of him. Guards break under it, and the foe is left seeing stars.',
      icon: ICON.clap,
      ai: { range: [0, 210], w: 0.8 },
      start(f) { f.vx *= 0.2; f.face(); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.armor = t < 0.24 ? 1 : 0;
        const wind = t < 0.22;
        glove(f, 'both', 'open', wind ? 1 + 1.7 * U.ease.out(t / 0.22) : Math.max(1, 2.7 - (t - 0.26) * 6));
        f.pose(wind ? K.clap0 : K.clap1, wind ? 14 : 44);
        if (f.at(0.22)) {
          f.hitbox({ ox: 88, oy: -70, hw: 76, hh: 70, life: 0.12, dmg: 22, kb: [320, -260], daze: 1.0, guardBreak: true, heavy: true });
          const x = f.x + f.facing * 84;
          FX.ring(x, -70, { r0: 10, r1: 120, life: 0.24, color: V_RGB, w: 6 }); stars(x, -70, 12, 320);
          Au().play('palm', 1); Au().play('boom', 0.4); m.cam.shake(5);
          say(x, -200, 'CLAP!', '#e9e0ff', 32);
        }
        return t >= 0.52;
      },
    },
    {
      id: 'stare', name: 'Stare', cd: 8,
      desc: 'His eyes light up and fire a beam down at the floor in front of him, sweeping it out across the stage. Whoever it finds gets thrown into the air.',
      icon: ICON.stare,
      ai: { range: [80, 640], w: 0.75 },
      start(f) { f.vx *= 0.2; f.face(); f.d.B = null; Au().play('charge', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, fx = f.pup.fx;
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(K.stare, 18);
        glove(f, 'both', 'open', 1.2);
        fx.glow = Math.min(1, t / 0.35);
        if (t < 0.38) return false;
        if (!d.B) { d.B = m.addEnt(new Beam(f)); d.B.on = true; Au().play('laser', 0.8); }
        const u = Math.min(1, (t - 0.38) / 0.5);
        d.B.x = f.x + f.facing * U.lerp(70, 640, U.ease.inOut(u));
        if (Math.random() < dt * 30) { FX.add({ type: 'glow', x: d.B.x, y: -6, vx: U.rand(-80, 80), vy: U.rand(-160, -40), life: 0.3, size: 8, size1: 2, color: V_RGB }); FX.dust(d.B.x, 0, 1); }
        if (!d.hit && u < 1) f.hitbox({ attach: null, flip: false, x: d.B.x, y: -50, hw: 36, hh: 54, life: 0.04, dmg: 18, kb: [260, -680], launch: true, stun: 0.4, kbDir: f.facing, noEcho: true, onHit() { d.hit = true; } });
        if (u >= 1) d.B.on = false;
        return t >= 1.0;
      },
      cancel(f) { f.pup.fx.glow = 0; if (f.d.B) f.d.B.on = false; },
    },
  ];

  // ---------------- ultimate: THE HANDS THAT HOLD ----------------
  /** the Bearer, come back to lend a hand: its eyes in the sky, its gloves at full size */
  class Lend {
    constructor(c, layer) { this.kind = 'fx'; this.layer = layer; this.c = c; this.dead = false; this.t = 0; this.fade = 0; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c) { this.fade += dt; if (this.fade > 0.5) this.dead = true; } }
    draw(ctx) {
      const A = art(), d = this.c.d;
      if (!A || !d) return;
      const a = Math.max(0, 1 - this.fade / 0.5);
      ctx.save();
      if (this.layer === 'back') {
        if (d.ea > 0.01) {
          ctx.globalAlpha = a * d.ea;
          ctx.translate(d.ex, d.ey); ctx.scale(0.7, 0.7); ctx.translate(-d.ex, -d.ey);
          A.drawEyes(ctx, { t: this.t, phase2: false, gloat: d.gloat || 0, stagT: 0, dying: 0, f: { state: 'idle' }, e: { x: d.ex, y: d.ey, lx: d.lx || 0, ly: d.ly || 0, blink: d.blink, flash: 0, glow: d.glow || 0, shake: 0 } });
        }
      } else {
        for (const g of d.G) if (g.a > 0.01) A.drawGlove(ctx, { side: g.side, x: g.x, y: g.y, rot: g.rot, pose: g.pose, sc: 0.95, alpha: a * g.a, shake: g.shake || 0, flash: g.flash || 0 }, false);
      }
      ctx.restore();
    }
  }
  const ultimate = {
    name: 'The Hands That Hold',
    kanji: '掌中',
    desc: 'He holds his gloves up to the sky and the Bearer answers: its eyes open over the stage and its hands come down at full size. One grabs the foe and squeezes, both clap them out of the air, and then both fists come down. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.lineWidth = 0.06 * s; for (const x of [-0.18, 0.18]) { ctx.beginPath(); ctx.ellipse(x * s, -0.22 * s, 0.13 * s, 0.16 * s, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(x * s, -0.2 * s, 0.06 * s, 0, TAU); ctx.fill(); } ctx.beginPath(); ctx.ellipse(-0.24 * s, 0.26 * s, 0.16 * s, 0.13 * s, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0.24 * s, 0.26 * s, 0.16 * s, 0.13 * s, 0, 0, TAU); ctx.fill(); },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const cx = U.clamp((f.x + o.x) / 2, 420, W - 420);
      c.d = {
        dir, cx, ox: cx + dir * 80, ex: cx, ey: -400, ea: 0, blink: 1,
        G: [
          { side: dir, x: cx + dir * 80, y: -900, rot: Math.PI, pose: 'claw', a: 0 },
          { side: -dir, x: cx + dir * 600, y: -300, rot: -dir * Math.PI / 2, pose: 'open', a: 0 },
        ],
        vy: 0,
      };
      m.addEnt(new Lend(c, 'back'));
      m.addEnt(new Lend(c, 'front'));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, G0 = d.G[0], G1 = d.G[1];
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      f.x = U.damp(f.x, d.cx - dir * 230, 8, dt); f.y = 0; f.facing = dir;
      m.gradeT.dark = 0.3;
      d.lx = U.clamp((o.x - d.ex) / 300, -1, 1); d.ly = U.clamp((o.y - 100 - d.ey) / 300, -1, 1);
      // ---- he holds the gloves up: the eyes open over the stage ----
      if (t < 0.8) {
        glove(f, 'both', 'open', 1 + t * 1.2);
        f.pose(K.victory, 14);
        o.x = U.damp(o.x, d.ox, 8, dt); o.y = U.damp(o.y, 0, 10, dt); o.facing = -dir; o.pup.set(PO.hurt, 20);
        d.ea = Math.min(1, t / 0.5); d.blink = Math.max(0, 1 - Math.max(0, t - 0.3) / 0.3);
        G0.a = Math.min(1, t / 0.4); G0.y = U.damp(G0.y, -380, 5, dt); G0.x = o.x;
        if (cross(0.08)) { say(f.x, -220, 'A little help?', '#e9e0ff', 30); Au().play('ultStart', 0.6); }
        if (cross(0.5)) Au().play('rumble', 0.6);
        m.focus = { x: d.cx, y: -230, z: 0.75, k: 4 };
        return false;
      }
      // ---- the claw comes down and takes them ----
      if (t < 1.1) {
        glove(f, 'both', 'open', 1.5);
        f.pose(K.point, 18);
        G0.y = U.lerp(-380, o.y - 120, U.ease.in(U.clamp((t - 0.8) / 0.25, 0, 1)));
        if (cross(1.05)) { G0.pose = 'fist'; Au().play('clack', 1); m.cam.shake(6); stars(o.x, o.y - 70, 8, 240); }
        o.pup.set(PO.hurt, 20);
        m.focus = { x: d.cx, y: -160, z: 0.85, k: 5 };
        return false;
      }
      // ---- up to the eyes, three squeezes ----
      if (t < 2.15) {
        const u = U.ease.inOut(U.clamp((t - 1.1) / 0.5, 0, 1));
        G0.y = U.lerp(-120, -300, u) + Math.sin(t * 3) * 6; G0.x = U.damp(G0.x, d.ox, 6, dt);
        o.x = G0.x; o.y = G0.y + 110; o.vy = 0; o.pup.set(PO.launched, 20);
        G0.shake = Math.max(0, (G0.shake || 0) - dt * 30); G0.flash = Math.max(0, (G0.flash || 0) - dt);
        d.gloat = 0;
        for (const s of [1.5, 1.8, 2.1]) if (cross(s)) {
          G0.shake = 10; G0.flash = 0.12; d.gloat = 1;
          m.ultHit(c, 6, { stop: 0.03, shake: 4, sfx: 'crunch', power: 0.5 });
          stars(o.x, o.y - 60, 6, 220);
          say(o.x + dir * 60, o.y - 160, 'SQUEEZE!', '#e9e0ff', 30);
        }
        if (t > 1.5) d.gloat = U.damp(d.gloat || 0, 0, 3, dt);
        glove(f, 'both', 'fist', 1.4);
        f.pose(Math.floor(t * 6) % 2 ? K.squeeze : K.hold, 20);
        m.focus = { x: d.cx + dir * 40, y: -240, z: 0.8, k: 4 };
        return false;
      }
      // ---- thrown up, and CLAP ----
      if (t < 2.7) {
        if (cross(2.15)) { G0.pose = 'open'; d.vy = -820; Au().play('throw', 0.8); G1.a = 0; G1.x = o.x + dir * 520; G1.y = -400; }
        d.vy += 1600 * dt; o.y += d.vy * dt; o.pup.set(PO.launched, 20);
        G0.x = U.damp(G0.x, o.x - dir * (t < 2.55 ? 190 : 62), t < 2.5 ? 6 : 30, dt); G0.y = U.damp(G0.y, o.y - 60, 10, dt); G0.rot = U.damp(G0.rot, dir * Math.PI / 2, 8, dt);
        G1.a = Math.min(1, G1.a + dt * 5); G1.pose = 'open';
        G1.x = U.damp(G1.x, o.x + dir * (t < 2.55 ? 190 : 62), t < 2.5 ? 6 : 30, dt); G1.y = U.damp(G1.y, o.y - 60, 10, dt);
        if (cross(2.58)) {
          m.ultHit(c, 10, { stop: 0.06, shake: 8, sfx: 'palm', power: 0.9 });
          Au().play('boom', 0.6); m.flash('255,255,255', 0.5);
          FX.ring(o.x, o.y - 60, { r0: 10, r1: 160, life: 0.3, color: V_RGB, w: 7 }); stars(o.x, o.y - 60, 16, 380);
          say(o.x, o.y - 220, 'CLAP!', '#ffffff', 44);
        }
        glove(f, 'both', 'open', 1.4);
        f.pose(t < 2.55 ? K.clap0 : K.clap1, 24);
        m.focus = { x: d.cx + dir * 40, y: -220, z: 0.8, k: 4 };
        return false;
      }
      // ---- they fall; both fists come down on them ----
      if (d.done === undefined) {
        if (o.y < 0) { d.vy += 2400 * dt; o.y = Math.min(0, o.y + d.vy * dt); o.pup.set(PO.launched, 20); if (o.y >= 0) { FX.dust(o.x, 0, 8); Au().play('land', 0.8); } }
        else o.pup.set(PO.down, 20);
        const lift = t < 3.15;
        for (const [g, k] of [[G0, -1], [G1, 1]]) {
          g.pose = 'fist'; g.rot = U.damp(g.rot, Math.PI, 10, dt);
          g.x = U.damp(g.x, o.x + dir * k * 70, 8, dt);
          g.y = lift ? U.damp(g.y, -480, 6, dt) : U.lerp(-480, -90, U.ease.in(U.clamp((t - 3.15) / 0.14, 0, 1)));
        }
        glove(f, 'both', 'fist', 1.6);
        f.pose(lift ? K.slamUp : K.slamDn, lift ? 14 : 40);
        if (t >= 3.29) {
          d.done = t;
          m.flash('255,255,255', 0.6); Au().play('boom', 1); Au().play('rock', 0.6);
          FX.dust(o.x, 0, 16); FX.ring(o.x, -10, { r0: 20, r1: 240, life: 0.35, color: V_RGB, w: 8 }); stars(o.x, -40, 24, 460);
          m.ultFinish(c, 26, dir * 620, -820);
        }
        m.focus = { x: d.cx + dir * 40, y: -200, z: 0.78, k: 4 };
        return false;
      }
      // ---- the hands wave goodbye, the eyes close ----
      const u = t - d.done;
      for (const g of d.G) { g.a = Math.max(0, g.a - dt * 2); g.pose = 'open'; g.y -= 260 * dt; g.rot = U.damp(g.rot, 0, 6, dt); }
      d.blink = Math.min(1, u * 2); d.ea = Math.max(0, 1 - u * 1.6);
      if (u > 0.1 && !d.bye) { d.bye = true; say(f.x, -200, 'Big hand, everybody!', '#e9e0ff', 26); }
      glove(f, 'both', 'open', 1.2);
      f.pose(Math.floor(u * 8) % 2 ? K.clapA : K.clapB, 30);
      if (Math.floor(u * 8) !== d.cl) { d.cl = Math.floor(u * 8); if (d.cl % 2) Au().play('palm', 0.3); }
      m.focus = { x: d.cx, y: -130, z: 0.95, k: 4 };
      return u > 0.8;
    },
  };

  // ---------------- basic combo ----------------
  const fist = (k) => (f) => glove(f, 'F', 'fist', k);
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 110, trail: 'hands', trailT: [0.04, 0.12],
      keys: [[0, K.jab0], [0.07, K.jab1, U.ease.out], [0.16, K.jab1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 62, oy: -70, hw: 46, hh: 34, dmg: 12, kb: [170, -30], stun: 0.32 }],
      fx(f) { glove(f, 'both', 'fist', 1.3); },
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 120, trail: 'hands', trailT: [0.04, 0.16],
      keys: [[0, K.hook0], [0.09, K.hook1, U.ease.out], [0.18, K.hook1], [0.3, K.idle]],
      hits: [{ t: 0.08, life: 0.09, ox: 60, oy: -72, hw: 48, hh: 40, dmg: 14, kb: [200, -60], stun: 0.34 }],
      fx(f) { glove(f, 'both', 'fist', 1.35); if (f.at(0.08)) Au().play('punch', 0.4); },
    },
    {
      dur: 0.48, cancel: 0.32, lunge: 140, trail: 'hands', trailT: [0.1, 0.26],
      keys: [[0, K.upper0], [0.12, K.upper0], [0.2, K.upper1, U.ease.out], [0.38, K.upper1], [0.48, K.idle]],
      hits: [{ t: 0.2, life: 0.1, ox: 52, oy: -96, hw: 56, hh: 64, dmg: 24, kb: [300, -800], launch: true, heavy: true }],
      fx(f, t) {
        glove(f, 'F', 'fist', t < 0.2 ? 1.3 + t * 5 : Math.max(1.3, 2.3 - (t - 0.2) * 4));
        if (f.at(0.2)) { Au().play('punch', 0.7); Au().play('whoosh', 0.4); const J = f.pup.J; stars(J.hF.x, J.hF.y, 5, 160); }
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.8, trail: 'hands', trailT: [0.06, 0.26],
    keys: [[0, K.airA], [0.12, K.airA], [0.18, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.16, life: 0.12, ox: 34, oy: -30, hw: 58, hh: 46, dmg: 20, kb: [260, 160], stun: 0.4 }],
    fx(f) { glove(f, 'both', 'open', 1.9); if (f.at(0.16)) Au().play('palm', 0.5); },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy || 0;
    const grounded = o.onGround !== false && dy > -60;
    // a foe hiding behind a guard: grab them, or clap it open
    if (o.state === 'block' && dist < 160 && grounded && ai.ok(SQUEEZE) && r < 0.8) { ai.press('ab', SQUEEZE); return true; }
    if (o.state === 'block' && dist < 200 && ai.ok(CLAP) && r < 0.6) { ai.press('ab', CLAP); return true; }
    if (dist < 150 && grounded && ai.ok(SQUEEZE) && r < 0.3) { ai.press('ab', SQUEEZE); return true; }
    if (dist < 190 && ai.ok(CLAP) && r < 0.25) { ai.press('ab', CLAP); return true; }
    if (dist < 240 && f.onGround && grounded && ai.ok(SLAM) && r < 0.25) { ai.press('ab', SLAM); return true; }
    if (dist > 260 && dist < 600 && grounded && ai.ok(STARE) && r < 0.25) { ai.press('ab', STARE); return true; }
    if (dist > 300 && dist < 820 && ai.ok(FLICK) && r < 0.3) { ai.press('ab', FLICK); return true; }
    return false;
  }

  const introKeys = [[0, K.clapA], [0.25, K.clapB], [0.5, K.clapA], [0.75, K.clapB], [1.0, K.clapA], [1.3, K.cutin], [1.8, K.idle]];

  const MANO = {
    id: 'mano',
    name: 'MANO',
    title: 'The Borrowed Hands',
    kanji: '手',
    element: 'hands',
    elementRGB: V_RGB,
    ghostColor: 'rgb(150,120,255)',
    trailRGB: '214,200,255',
    bio: 'He sat in the front row of every tournament and clapped for everybody, winners and losers alike. When THE BEARER fell, its gloves drifted down out of the Hollow and fitted themselves onto the only hands still applauding. Its eyes came too. Now the hands do what they like, and he does his best to keep up.',
    unlock: {
      hint: 'Beat THE BEARER in a boss battle. Its gloves have to go somewhere.',
      tease: 'A pair of gloves drifts down out of the Hollow...',
      boss: 'bearer',
      when: () => false,
    },
    style: { color: BODY, colorBack: BODY_B, glowRGB: V_RGB, width: 4.6 },
    colors: { main: '#6a4fd6', light: '#ebe4ff', dark: '#271c5e' },
    stats: { hp: 1300, speed: 570, jump: 1120 },
    dash: { speed: 1450, dur: 0.17, cd: 0.5, air: 1 },
    ai: { range: [50, 190], abilityRate: 0.8, retreat: 0.1, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { mid, hair: eyes, front },
    ambient(f, dt) {
      f.dmgMult = KIT;
      const fx = f.pup.fx, M = mano(f), m = f.m;
      M.sq = Math.max(0, M.sq - dt * 4);
      // the gloves: whatever the move asked for, or their own idea of what to do
      if (fx.gHold > 0) fx.gHold -= dt;
      else {
        const st = f.state;
        const def = st === 'idle' || st === 'walk' || st === 'run' || st === 'attack' || st === 'dash' ? 'fist' : 'open';
        fx.gpF = fx.gpB = def;
        fx.gkF = fx.gkB = st === 'block' || st === 'blockstun' ? 1.7 : 1;
      }
      fx.gF = U.damp(fx.gF === undefined ? 1 : fx.gF, fx.gkF === undefined ? 1 : fx.gkF, fx.gkF === 0 ? 40 : 16, dt);
      fx.gB = U.damp(fx.gB === undefined ? 1 : fx.gB, fx.gkB === undefined ? 1 : fx.gkB, 16, dt);
      if (f.state !== 'ability' && f.state !== 'ult') fx.glow = U.damp(fx.glow || 0, 0, 8, dt);
      // the eyes: on the foe, and they wobble when he moves
      const o = f.opp, J = f.pup.J;
      const tx = o ? U.clamp((o.x - f.x) * f.facing / 300, -1, 1) * 0.6 : 0, ty = o ? U.clamp(((o.y - 60) - (f.y - 60)) / -300, -1, 1) : 0;
      const hx = J.head.x, hy = J.head.y, vx = fx.hx === undefined ? 0 : (hx - fx.hx) / Math.max(dt, 1e-3), vy = fx.hy === undefined ? 0 : (hy - fx.hy) / Math.max(dt, 1e-3);
      fx.hx = hx; fx.hy = hy;
      fx.evx = (fx.evx || 0) + ((tx - (fx.ex || 0)) * 120 - (fx.evx || 0) * 9 - vx * f.facing * 0.02) * dt;
      fx.evy = (fx.evy || 0) + ((ty - (fx.ey || 0)) * 120 - (fx.evy || 0) * 9 + vy * 0.02) * dt;
      fx.ex = U.clamp((fx.ex || 0) + fx.evx * dt, -1.2, 1.2); fx.ey = U.clamp((fx.ey || 0) + fx.evy * dt, -1.2, 1.2);
      const st = f.state;
      fx.eyeMode = st === 'down' || st === 'ko' || st === 'launched' || st === 'frozen' ? 'dizzy' : st === 'hurt' ? 'wince' : st === 'victory' ? 'shut' : '';
      void m;
    },
    dashFx(f) { stars(f.x, f.y - 30, 2, 80); },
    jumpFx(f) { stars(f.x, f.y - 4, 2, 60); },
    intro(f, tmp, t) {
      // he claps for the crowd, then for himself
      SL.samplePose(introKeys, t, tmp);
      glove(f, 'both', 'open', t > 1.2 && t < 1.7 ? 1.6 : 1.15);
      if (t < 1.1 && Math.floor(t * 4) !== f._cl) { f._cl = Math.floor(t * 4); if (f._cl % 2 === 0) { Au().play('palm', 0.35); stars(f.x + f.facing * 30, f.y - 90, 2, 80); } }
      if (f.at(1.3) && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 170, 'Big hand, everybody!', '#e9e0ff', 24);
    },
    victory(f, tmp, t) {
      const clap = t < 1.6;
      SL.copyPose(tmp, clap ? (Math.floor(t * 6) % 2 ? K.clapA : K.clapB) : K.bow);
      glove(f, 'both', 'open', 1.2);
      if (clap && Math.floor(t * 6) !== f._cl) { f._cl = Math.floor(t * 6); if (f._cl % 2) Au().play('palm', 0.3); }
      if (f.at(0.3)) stars(f.x, f.y - 100, 10, 200);
    },
  };

  SL.Roster.push(MANO);
  SL.ManoKit = { K, stars, drawStar, glove, eyes, eyePts, V_RGB, V_HEX, PINK_RGB, BODY, BODY_B, GS };
})();
