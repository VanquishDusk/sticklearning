/* =====================================================================
   SUPERIOR — The Last Hero (might)
   Came down out of the sky one day and told everybody she was here to
   save them. She's been saving them ever since, whether they like it or
   not. She talks like a hero off a cereal box: "FEAR NOT, CITIZEN!",
   "THIS IS FOR YOUR OWN GOOD!". She has never once been gentle.
   Kit: heat vision (a beam of laser bolts: they can be blocked, and they
   clash with other shots like any projectile), a grab that drags the foe
   face-first through the floor, a supersonic tackle straight through
   them, a grab that goes up into the sky and comes back down head-first,
   and a thunder clap that knocks shots back where they came from.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 1.1;
  const BLACK = '#2b2830', BLACK_B = '#211f26', RED = '#d61f2c', RED_D = '#8c1019';
  const RED_RGB = '230,36,48', EYE_RGB = '255,60,50', HOT_RGB = '255,214,200';

  // ---------------- poses ----------------
  const K = {
    idle: P(-0.06, -0.12, -0.45, 1.7, -0.55, 1.75, 0.28, -0.1, -0.28, -0.1),
    float: P(0.05, 0.0, -0.4, 1.6, -0.5, 1.65, 0.15, -0.35, -0.1, -0.6),
    jab0: P(0.1, 0.0, 1.0, 1.9, 0.6, 1.8, 0.4, -0.35, -0.4, -0.25),
    jab1: P(0.25, -0.05, 1.6, 0.05, 0.4, 1.7, 0.5, -0.35, -0.5, -0.2),
    hook0: P(-0.15, 0.05, 0.6, 1.5, 0.9, 1.9, 0.35, -0.35, -0.4, -0.3),
    hook1: P(0.35, -0.1, 0.4, 1.6, 1.65, 0.1, 0.6, -0.45, -0.55, -0.2),
    wind: P(-0.35, 0.1, -0.9, 1.6, 0.9, 1.6, 0.3, -0.5, -0.5, -0.3),
    hero: P(0.45, -0.25, 1.62, 0.0, -0.8, 0.9, 0.75, -0.6, -0.7, -0.1),
    hammer: P(0.3, 0.3, 2.0, 0.2, 2.0, 0.4, 0.9, -1.4, 0.2, -1.3),
    hammerB: P(0.6, 0.4, 0.6, 0.1, 0.7, 0.2, 0.9, -1.4, 0.2, -1.3),
    stare: P(0.05, -0.05, -0.45, 1.7, -0.55, 1.75, 0.3, -0.15, -0.3, -0.15),
    fly: P(1.45, -1.2, 2.95, 0.0, 0.2, 0.3, -1.5, -0.1, -1.6, -0.2),
    flyUp: P(0.0, -0.4, 2.95, 0.0, 0.25, 0.3, 0.1, -0.2, -0.15, -0.35),
    dive: P(0.0, 0.3, 0.05, 0.0, 0.1, 0.1, 3.1, -0.1, 3.05, -0.2),
    grab: P(0.3, -0.05, 1.7, 0.25, 0.5, 1.4, 0.55, -0.5, -0.5, -0.2),
    hold: P(-0.05, -0.15, 2.2, 0.3, -0.55, 1.75, 0.3, -0.15, -0.3, -0.15),
    drag: P(0.8, -0.4, 1.0, 0.1, -1.0, 1.0, 1.1, -0.9, -0.9, -0.3),
    crouch: P(0.5, 0.1, 1.2, 1.4, 0.8, 1.5, 1.4, -2.2, 0.4, -1.8),
    heroLand: P(0.7, 0.25, 1.3, 0.4, -0.9, 0.3, 1.5, -2.4, -0.6, -1.0),
    clap0: P(-0.1, -0.05, 2.4, 0.3, 2.5, 0.3, 0.3, -0.3, -0.3, -0.3),
    clap1: P(0.2, -0.05, 1.6, 0.05, 1.55, 0.05, 0.5, -0.4, -0.4, -0.2),
    point: P(0.0, -0.1, 1.7, 0.0, -0.55, 1.75, 0.3, -0.2, -0.3, -0.2),
    thumb: P(-0.05, -0.15, 1.3, 1.7, -0.55, 1.75, 0.3, -0.15, -0.3, -0.15),
    wave: P(-0.05, -0.15, 2.8, 0.6, -0.55, 1.75, 0.3, -0.15, -0.3, -0.15),
    cutin: P(0.0, -0.2, 1.62, 0.0, -0.55, 1.75, 0.3, -0.2, -0.3, -0.2),
    charge: P(0.3, -0.1, 1.2, 1.6, 1.1, 1.7, 0.6, -0.9, -0.4, -0.6),
    portrait: P(-0.06, -0.12, -0.45, 1.7, -0.55, 1.75, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- the element: hard impacts, red sparks ----------------
  SL.Elements.might = {
    rgb: RED_RGB, card: 'mote', sfx: 'heavy',
    hit(x, y, p) {
      FX.sparks(x, y, Math.round(4 + 6 * p), RED_RGB);
      if (p > 0.8) FX.ring(x, y, { r0: 8, r1: 60 + 40 * p, life: 0.2, color: '255,255,255', w: 4 });
    },
    jump(x, y) { FX.ring(x, y, { r0: 8, r1: 90, life: 0.28, color: '255,255,255', w: 5, flat: 0.3 }); FX.dust(x, y, 6); },
    mote(x, y, vx, vy) { FX.add({ type: 'spark', x, y, vx: vx * 0.4, vy: vy * 0.4, drag: 3, life: 0.3, size: 3, size1: 1, color: RED_RGB, len: 1.4 }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.might = function (x, y, vx, vy) {
    if (Math.random() < 0.3) FX.add({ type: 'line', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 4, life: 0.18, size: 2.5, len: 14, rot: Math.atan2(vy, vx), color: '255,255,255', add: false });
  };

  /** the voice: a cereal-box hero, every time, at the worst possible moment */
  const QUIPS = {
    any: ['FEAR NOT, CITIZEN!', 'THIS IS FOR YOUR OWN GOOD!', 'STAND STILL! I\'M HELPING!', 'JUSTICE!', 'HAVE YOU TRIED... NOT BEING EVIL?', 'SMILE FOR THE NEWSPAPERS!'],
    beam: ['EYES UP HERE, VILLAIN!', 'HEAT VISION!', 'I SEE EVIL!'],
    drag: ['MAKE WAY! HERO COMING THROUGH!', 'MIND THE FLOOR!', 'GROUND LEVEL, CITIZEN!'],
    sonic: ['SOUND BARRIER? NEVER HEARD OF IT!', 'FASTER THAN A SPEEDING VILLAIN!', 'EXCUSE ME!'],
    lift: ['WE\'RE GOING UP!', 'LOVELY VIEW, ISN\'T IT?', 'AND NOW... DOWN!'],
    clap: ['NO THROWING!', 'APPLAUSE FOR JUSTICE!', 'RETURN TO SENDER!'],
  };
  function quip(f, kind, p) {
    if (SL.Settings.get('hideCallouts') || Math.random() > (p === undefined ? 0.45 : p)) return;
    const L = Math.random() < 0.7 ? QUIPS[kind] : QUIPS.any;
    FX.text(f.x, f.y - 210, L[(Math.random() * L.length) | 0], '#ffffff', 26);
  }
  SL.SuperiorQuips = QUIPS;

  // ---------------- look: a red cape, a crown on the chest, and eyes that glow ----------------
  /** the emblem: a little red crown (hers, she says. Nobody gave it to her) */
  function crown(ctx, x, y, s, ux, uy) {
    const px = -uy, py = ux;
    const pt = (a, b) => [x + px * a * s + ux * b * s, y + py * a * s + uy * b * s];
    ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s / 4;
    ctx.beginPath();
    const P2 = [[-6, -4], [6, -4], [7, 5], [3.5, 1], [0, 6], [-3.5, 1], [-7, 5]];
    P2.forEach(([a, b], i) => { const [X, Y] = pt(a, b); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function eyes(ctx, pup, J, alpha) {
    const s = J.s, r = SL.SK.head * s, g = pup.fx.eye || 0;
    ctx.globalAlpha = alpha;
    // the crown, on her chest
    const cx = J.neck.x + (J.hip.x - J.neck.x) * 0.42, cy = J.neck.y + (J.hip.y - J.neck.y) * 0.42;
    crown(ctx, cx + J.fw.x * 1.5 * s, cy + J.fw.y * 1.5 * s, s * 1.25, J.up.x, J.up.y);
    // eyes: two red slits, and a glow when they're about to fire
    const ex = J.head.x + J.fw.x * r * 0.5 + J.up.x * r * 0.12, ey = J.head.y + J.fw.y * r * 0.5 + J.up.y * r * 0.12;
    if (g > 0.05) {
      ctx.fillStyle = 'rgba(' + EYE_RGB + ',' + 0.35 * g + ')';
      ctx.beginPath(); ctx.arc(ex + J.fw.x * 4 * s, ey + J.fw.y * 4 * s, (8 + 10 * g) * s, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = g > 0.5 ? '#fff4ee' : '#ff3a2e';
    for (const k of [-1, 1]) {
      const x = ex + J.up.x * 0 + J.fw.x * k * 2.6 * s, y = ey + J.fw.y * k * 2.6 * s;
      ctx.beginPath(); ctx.ellipse(x, y, 2.2 * s, 1.3 * s, Math.atan2(J.fw.y, J.fw.x), 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function cape(ctx, pup, J, alpha) { if (pup.scarf) pup.scarf.draw(ctx, J.s, alpha); }

  // ---------------- grabs ----------------
  function grabbable(o, m) {
    return !o.noStag && m.phase === 'fight' && o.hp > 0 && o.inv <= 0 && o.state !== 'ko' && o.state !== 'ultVictim' && o.state !== 'strung' && o.state !== 'frozen' && o.state !== 'down';
  }
  function letGo(o) {
    if (!o) return;
    o.grav = 1;
    if (o.state === 'strung') { o.toFree(); o.inv = Math.max(o.inv, 0.15); }
  }
  /** a blow on a foe she's holding: lands through a guard, and she keeps hold */
  function heldHit(f, o, dmg, opt) {
    const c = o.center();
    const res = o.takeHit(Object.assign({ dmg, kb: [0, 0], stun: 0.6, unblockable: true, force: true, element: 'might', clash: false, x: o.x }, opt || {}), f, c.x, c.y);
    if (res === 'hit' && (!opt || !opt.release) && o.hp > 0) { o.setState('strung', true); o.vx = o.vy = 0; }
    return res;
  }
  function catchIt(f, o, m, txt) {
    o.interrupt();
    o.setState('strung', true);
    o.vx = o.vy = 0; o.grav = 0;
    f.vx = 0;
    if (txt) FX.text(o.x, o.y - 170, txt, '#ffffff', 28);
    Au().play('thunk', 0.9);
  }
  /** a crater where something hit the floor very hard */
  function crater(m, x, big) {
    FX.ring(x, 0, { r0: 20, r1: big ? 300 : 200, life: 0.4, color: '255,255,255', w: big ? 10 : 7, flat: 0.22 });
    FX.rockBurst ? FX.rockBurst(x, -6, big ? 22 : 14, '120,112,104') : FX.debris(x, 0, big ? 18 : 12, '140,130,120');
    FX.dust(x - 40, 0, big ? 14 : 8); FX.dust(x + 40, 0, big ? 14 : 8);
    FX.decal(x, 0, big ? 150 : 100, 'crack', 10);
    m.cam.shake(big ? 22 : 14);
    if (m.cam.zoomPunch) m.cam.zoomPunch(big ? 0.08 : 0.05);
    Au().play('quake', big ? 1 : 0.7); Au().play('heavy', 1);
  }
  function sonicRing(x, y, dir, big) {
    FX.ring(x, y, { r0: 10, r1: big ? 170 : 110, life: 0.25, color: '255,255,255', w: big ? 8 : 5 });
    for (let i = 0; i < 10; i++) FX.add({ type: 'line', x: x + U.rand(-20, 20), y: y + U.rand(-50, 50), vx: -dir * U.rand(500, 900), vy: U.rand(-60, 60), drag: 4, life: 0.25, size: 3, len: 30, rot: dir > 0 ? Math.PI : 0, color: '255,255,255', add: false });
  }

  // ---------------- heat vision: a beam made of laser bolts ----------------
  function bolt(f, m, ang) {
    const J = f.pup.J, r = SL.SK.head * J.s;
    const x = J.head.x + J.fw.x * r * 0.7, y = J.head.y + J.fw.y * r * 0.7 + J.up.y * r * 0.1;
    const sp = 2900;
    return f.proj({
      x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: 10, life: 0.45, dmg: 5, kb: [70, -20], stun: 0.2, element: 'might', beam: true,
      render(ctx, p) {
        const L = 104, ux = p.vx / sp, uy = p.vy / sp;
        ctx.save(); ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(' + EYE_RGB + ',0.45)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(p.x - ux * L, p.y - uy * L); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.strokeStyle = '#ff3a2e'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(p.x - ux * L, p.y - uy * L); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.strokeStyle = '#fff4ee'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x - ux * L, p.y - uy * L); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.restore();
      },
      onDie(p, mm, why) {
        if (why === 'ground') { FX.decal(p.x, 0, 20, 'scorch', 3); FX.sparks(p.x, -4, 4, EYE_RGB); if (Math.random() < 0.4) FX.add({ type: 'smoke', x: p.x, y: -8, vx: 0, vy: -60, drag: 1, life: 0.6, size: 8, size1: 24, color: '90,80,80', add: false, alpha: 0.5 }); }
        else if (why === 'hit') FX.sparks(p.x, p.y, 5, EYE_RGB);
      },
    });
  }

  // ---------------- the moves ----------------
  const ICON = {
    beam: (ctx, s) => { ctx.beginPath(); ctx.arc(-0.25 * s, -0.05 * s, 0.14 * s, 0, TAU); ctx.fill(); ctx.fillRect(-0.15 * s, -0.12 * s, 0.6 * s, 0.14 * s); ctx.fillRect(-0.15 * s, 0.08 * s, 0.6 * s, 0.1 * s); },
    drag: (ctx, s) => { ctx.fillRect(-0.45 * s, 0.2 * s, 0.9 * s, 0.12 * s); ctx.beginPath(); ctx.arc(-0.05 * s, 0.05 * s, 0.15 * s, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(0.1 * s, -0.1 * s); ctx.lineTo(0.45 * s, -0.35 * s); ctx.lineTo(0.38 * s, -0.05 * s); ctx.fill(); },
    sonic: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.45 * s, -0.1 * s); ctx.lineTo(0.3 * s, -0.1 * s); ctx.lineTo(0.45 * s, 0); ctx.lineTo(0.3 * s, 0.1 * s); ctx.lineTo(-0.45 * s, 0.1 * s); ctx.fill(); ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.arc(0.1 * s, 0, 0.38 * s, -1, 1); ctx.stroke(); },
    lift: (ctx, s) => { ctx.beginPath(); ctx.moveTo(0, -0.45 * s); ctx.lineTo(0.25 * s, -0.15 * s); ctx.lineTo(-0.25 * s, -0.15 * s); ctx.fill(); ctx.fillRect(-0.08 * s, -0.15 * s, 0.16 * s, 0.4 * s); ctx.fillRect(-0.4 * s, 0.3 * s, 0.8 * s, 0.1 * s); },
    clap: (ctx, s) => { ctx.beginPath(); ctx.ellipse(-0.12 * s, 0, 0.12 * s, 0.3 * s, 0.3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0.12 * s, 0, 0.12 * s, 0.3 * s, -0.3, 0, TAU); ctx.fill(); ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.arc(0, 0, 0.45 * s, -0.6, 0.6); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 0.45 * s, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke(); },
  };

  const abilities = [
    {
      id: 'beam', name: 'Heat Vision', cd: 4.6,
      desc: 'Her eyes go white-hot and she burns a beam across the stage at the foe. The beam is a stream of laser bolts: a guard stops it, and shots can cut through it. Works in the air.',
      icon: ICON.beam,
      ai: { range: [220, 1100], w: 1.3, poke: true, cond: (f, o, d, dy) => Math.abs(dy) < 300 },
      start(f) {
        f.vx *= 0.2;
        if (!f.onGround) { f.vy = 0; f.grav = 0; }
        f.d.n = 0; f.d.ang = null;
        Au().play('charge', 0.5);
        quip(f, 'beam');
      },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d;
        f.vx = U.damp(f.vx, 0, 10, dt);
        if (!f.onGround) { f.vy = 0; f.grav = 0; }
        f.pose(K.stare, 20);
        f.pup.fx.eye = Math.min(1, t / 0.28);
        const J = f.pup.J, oc = o.center();
        const want = Math.atan2(oc.y - J.head.y, oc.x - J.head.x);
        // she can only look so far up or down, and she follows them a little as she burns
        const lim = (a) => { const fwd = f.facing > 0 ? 0 : Math.PI, rel = U.clamp(U.wrapAngle(a - fwd), -0.9, 0.9); return fwd + rel; };
        if (d.ang === null) d.ang = lim(want + (f.facing > 0 ? 0.35 : -0.35) * (want > -Math.PI / 2 && want < Math.PI / 2 ? 1 : -1));
        if (t < 0.3) return false;
        if (t < 0.86) {
          d.ang = lim(d.ang + U.clamp(U.wrapAngle(want - d.ang), -1.6 * dt, 1.6 * dt));
          if (Math.floor(t * 30) !== Math.floor((t - dt) * 30)) { bolt(f, m, d.ang); d.n++; }
          if (Math.floor(t * 7) !== Math.floor((t - dt) * 7)) Au().play('laser', 0.7);
          m.cam.shake(1.5);
          return false;
        }
        f.pup.fx.eye = Math.max(0, 1 - (t - 0.86) / 0.2);
        if (t >= 1.06) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.fx.eye = 0; },
    },
    {
      id: 'drag', name: 'Street Sweeper', cd: 6.5,
      desc: 'A lunging grab that beats a guard. She plants their face in the floor and runs, dragging them through it, then flings them away.',
      icon: ICON.drag,
      ai: { range: [0, 260], w: 1.1, ground: true, gb: true },
      ground: true,
      start(f) { f.vx = 0; f.d.held = false; Au().play('charge', 0.3); },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d, W = m.arena.width;
        if (!d.held) {
          if (t < 0.08) { f.face(); f.pose(K.crouch, 30); return false; }
          if (t < 0.36) {
            f.pose(K.grab, 36);
            f.vx = f.facing * 1150;
            SL.Steady.shrug(f, o, m, 42, 90, 120);
            if (grabbable(o, m) && Math.abs(o.x - f.x) < 90 && Math.abs(o.y - f.y) < 120) {
              d.held = true; d.ht = t; d.dir = f.facing;
              catchIt(f, o, m, 'GOT YOU!');
              heldHit(f, o, 8, { stun: 0.9 });
              quip(f, 'drag', 0.7);
            }
            return false;
          }
          f.pose(K.idle, 12);
          f.vx = U.damp(f.vx, 0, 10, dt);
          return t >= 0.6;
        }
        const h = t - d.ht, dir = d.dir;
        if (o.state !== 'strung' && h < 1.0) { d.held = false; return true; }
        o.vx = o.vy = 0;
        if (h < 0.18) {
          // face-first into the floor
          f.vx = 0;
          f.pose(K.hammerB, 30);
          o.x = U.damp(o.x, f.x + dir * 60, 20, dt); o.y = -40 * (1 - h / 0.18); o.onGround = true;
          SL.copyPose(o._tmp2, PO.launched); o._tmp2[10] = dir * 1.9; o.pup.set(o._tmp2, 30);
          return false;
        }
        if (!d.planted) { d.planted = true; heldHit(f, o, 10, { stun: 0.9 }); crater(m, o.x, false); m.hitstop = Math.max(m.hitstop, 0.06); }
        if (h < 0.85) {
          // run, and drag them along through it
          const room = dir > 0 ? W - 90 - f.x : f.x - 90;
          f.vx = room > 120 ? dir * 980 : 0;
          f.pose(K.drag, 24);
          o.x = f.x + dir * 70; o.y = 0;
          SL.copyPose(o._tmp2, PO.launched); o._tmp2[10] = dir * 1.9; o.pup.set(o._tmp2, 30);
          if (Math.random() < dt * 40) { FX.debris(o.x, 0, 2, '140,130,120'); FX.dust(o.x - dir * 20, 0, 2); }
          if (Math.random() < dt * 14) FX.decal(o.x, 0, 40, 'crack', 6);
          if (Math.floor(h * 6) !== Math.floor((h - dt) * 6)) { heldHit(f, o, 5, { stun: 0.9 }); Au().play('crumble', 0.6); m.cam.shake(5); }
          return false;
        }
        if (!d.flung) {
          d.flung = true;
          f.vx = 0;
          heldHit(f, o, 18, { kb: [620, -640], kbDir: dir, launch: true, heavy: true, release: true, stun: 0.6 });
          letGo(o);
          FX.rockBurst ? FX.rockBurst(o.x, -6, 10, '120,112,104') : FX.debris(o.x, 0, 10, '140,130,120');
          m.cam.shake(12);
          Au().play('heavy', 1);
        }
        f.pose(K.hero, 20);
        f.vx = U.damp(f.vx, 0, 10, dt);
        return h >= 1.15;
      },
      cancel(f) { if (f.d.held) letGo(f.opp); },
    },
    {
      id: 'sonic', name: 'Sonic Tackle', cd: 5,
      desc: 'Breaks the sound barrier and goes straight through the foe and out the other side. Works in the air.',
      icon: ICON.sonic,
      ai: { range: [160, 800], w: 1.1, cond: (f, o, d, dy) => Math.abs(dy) < 140 },
      start(f) {
        f.vx = 0; f.d.go = false;
        if (!f.onGround) { f.vy = 0; f.grav = 0; }
        f.face();
        quip(f, 'sonic');
      },
      update(f, t, dt, m) {
        const d = f.d, W = m.arena.width;
        if (t < 0.14) { f.pose(K.crouch, 30); if (!f.onGround) { f.vy = 0; f.grav = 0; } return false; }
        if (!d.go) {
          d.go = true; d.x0 = f.x;
          f.passThrough = true; f.grav = 0;
          f.vx = f.facing * 2500; f.vy = 0;
          f.hitbox({ ox: 30, oy: -56, hw: 60, hh: 50, life: 0.34, dmg: 34, kb: [720, -420], launch: true, heavy: true, clash: false, attach: f });
          sonicRing(f.x, f.y - 60, f.facing, true);
          m.cam.shake(10);
          Au().play('sonic', 1); Au().play('boom', 0.6);
        }
        const u = t - 0.14;
        const tk = SL.copyPose(f._tmp2, K.fly); f.pup.set(tk, 40);
        f.pup.trailOn = 'hands';
        if (Math.random() < dt * 60) FX.add({ type: 'line', x: f.x - f.facing * 40, y: f.y - U.rand(30, 90), vx: -f.facing * 600, vy: 0, drag: 6, life: 0.2, size: 3, len: 40, rot: 0, color: '255,255,255', add: false });
        const wall = f.x < 70 || f.x > W - 70;
        if (u >= 0.34 || wall) {
          f.passThrough = false; f.grav = 1; f.pup.trailOn = null;
          f.vx = f.facing * 300;
          sonicRing(f.x, f.y - 60, -f.facing, false);
          Au().play('whoosh', 0.8);
          return true;
        }
        return false;
      },
      cancel(f) { f.passThrough = false; f.grav = 1; f.pup.trailOn = null; },
    },
    {
      id: 'lift', name: 'Re-entry', cd: 8,
      desc: 'A grab that beats a guard and catches foes in the air. She takes them straight up into the sky, turns over, and comes back down head-first. The floor does not survive it.',
      icon: ICON.lift,
      ai: { range: [0, 170], w: 0.9, gb: true },
      start(f) { f.vx = 0; f.d.held = false; f.d.gy = 0; Au().play('charge', 0.3); },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d;
        if (!d.held) {
          if (t < 0.08) { f.face(); f.pose(K.crouch, 30); return false; }
          if (t < 0.3) {
            f.pose(K.grab, 36);
            f.vx = f.facing * 800;
            if (!f.onGround) { f.vy = Math.min(f.vy, 0); f.grav = 0.3; }
            SL.Steady.shrug(f, o, m, 48, 100, 140);
            if (grabbable(o, m) && Math.abs(o.x - f.x) < 100 && Math.abs(o.y - f.y) < 140) {
              d.held = true; d.ht = t; d.y0 = f.y;
              catchIt(f, o, m, 'UP WE GO!');
              heldHit(f, o, 6, { stun: 1.2 });
              quip(f, 'lift', 0.6);
            }
            return false;
          }
          f.grav = 1;
          f.pose(K.idle, 12);
          f.vx = U.damp(f.vx, 0, 10, dt);
          return t >= 0.55;
        }
        const h = t - d.ht;
        if (o.state !== 'strung' && h < 1.1) { d.held = false; f.grav = 1; return true; }
        o.vx = o.vy = 0; f.vx = 0; f.vy = 0;
        f.grav = 0; f.onGround = false; f.plat = null; o.onGround = false;
        if (h < 0.55) {
          // straight up
          const u = U.ease.out(h / 0.55);
          f.y = d.y0 + (-640 - d.y0) * u;
          f.pose(K.flyUp, 24);
          o.x = U.damp(o.x, f.x + f.facing * 10, 20, dt); o.y = f.y - 110;
          SL.copyPose(o._tmp2, PO.launched); o.pup.set(o._tmp2, 20);
          if (Math.random() < dt * 40) FX.add({ type: 'line', x: f.x + U.rand(-40, 40), y: f.y + U.rand(0, 60), vx: 0, vy: 700, drag: 5, life: 0.2, size: 3, len: 40, rot: Math.PI / 2, color: '255,255,255', add: false });
          if (h < dt * 1.5) { sonicRing(f.x, f.y, 1, false); Au().play('whoosh'); }
          return false;
        }
        if (h < 0.75) {
          // over the top: she turns them upside down
          f.pose(K.hold, 20);
          o.x = f.x + f.facing * 30; o.y = f.y - 40 - (h - 0.55) * 200;
          SL.copyPose(o._tmp2, PO.launched); o._tmp2[10] = Math.PI; o.pup.set(o._tmp2, 20);
          if (!d.top) { d.top = true; Au().play('charge', 0.6); }
          return false;
        }
        if (h < 1.0) {
          // down, head-first, with them underneath
          const u = U.ease.in2((h - 0.75) / 0.25);
          f.y = -640 + (0 - -640) * u - 140 * (1 - u);
          f.y = Math.min(f.y, -120);
          f.pose(K.dive, 30);
          o.x = f.x + f.facing * 6; o.y = f.y + 120;
          SL.copyPose(o._tmp2, PO.launched); o._tmp2[10] = Math.PI; o.pup.set(o._tmp2, 30);
          if (Math.random() < dt * 60) FX.add({ type: 'line', x: f.x + U.rand(-40, 40), y: f.y - U.rand(40, 120), vx: 0, vy: -900, drag: 5, life: 0.18, size: 3, len: 50, rot: Math.PI / 2, color: '255,255,255', add: false });
          return false;
        }
        if (!d.slam) {
          d.slam = true;
          o.y = -2; f.y = -120;
          heldHit(f, o, 44, { kb: [300, -720], kbDir: f.facing, launch: true, heavy: true, release: true, stun: 0.7 });
          letGo(o);
          crater(m, o.x, true);
          m.hitstop = Math.max(m.hitstop, 0.08); m.flash('255,255,255', 0.25);
          FX.text(o.x, -260, 'TOUCHDOWN!', '#ffffff', 40);
        }
        f.grav = 1;
        f.pose(K.heroLand, 20);
        return h >= 1.3;
      },
      cancel(f) { if (f.d.held) letGo(f.opp); f.grav = 1; },
    },
    {
      id: 'clap', name: 'Thunder Clap', cd: 5.5,
      desc: 'One clap of her hands: a thunderclap that knocks close foes flat and sends any shot in reach straight back where it came from.',
      icon: ICON.clap,
      ai: { range: [0, 230], w: 0.7 },
      start(f) {
        f.vx *= 0.2; f.d.c = false;
        if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.3; }
        quip(f, 'clap', 0.35);
      },
      update(f, t, dt, m) {
        const d = f.d;
        f.pose(t < 0.12 ? K.clap0 : K.clap1, t < 0.12 ? 26 : 60);
        if (t >= 0.12 && !d.c) {
          d.c = true;
          const J = f.pup.J, cx = (J.hF.x + J.hB.x) / 2, cy = (J.hF.y + J.hB.y) / 2;
          f.hitbox({ ox: 90, oy: -70, hw: 120, hh: 80, life: 0.08, dmg: 26, kb: [700, -300], heavy: true, launch: true, clash: true });
          // every shot near her goes back the way it came
          for (const e of m.ents) {
            if (e.dead || e.kind !== 'proj' || e.owner === f) continue;
            if (Math.hypot(e.x - cx, e.y - cy) > 280) continue;
            if (e.homing || e.noReflect) { e.dead = true; continue; }
            e.owner = f; e.vx = -e.vx * 1.2; e.vy = -e.vy * 0.4; e.hit = new Map();
            if (e.dir !== undefined) e.dir = -e.dir;
            if (typeof e.kbDir === 'number') e.kbDir = -e.kbDir;
            FX.ring(e.x, e.y, { r0: 6, r1: 50, life: 0.2, color: '255,255,255', w: 4 });
          }
          for (let i = 0; i < 3; i++) FX.ring(cx, cy, { r0: 10, r1: 120 + i * 90, life: 0.25 + i * 0.08, color: i ? '255,255,255' : RED_RGB, w: 8 - i * 2 });
          sonicRing(cx, cy, -f.facing, true);
          FX.dust(f.x + f.facing * 80, f.y, 8);
          m.cam.shake(12); m.hitstop = Math.max(m.hitstop, 0.04);
          Au().play('thunder', 0.6); Au().play('palm', 1); Au().play('boom', 0.5);
        }
        if (t >= 0.42) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
  ];

  // ---------------- ultimate: JUSTICE, SERVED ----------------
  const ultimate = {
    name: 'Justice, Served',
    kanji: '正義執行',
    desc: 'She takes the foe by the throat, burns them, throws them into the sky and goes up after them. They come back down a lot faster than they went up. She lands on them. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.4 * s, 0.35 * s); ctx.lineTo(0, -0.45 * s); ctx.lineTo(0.4 * s, 0.35 * s); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0.05 * s, 0.12 * s, 0, TAU); ctx.fill(); },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, ox: U.clamp(o.x, 300, W - 300), fx0: f.x };
      Au().play('charge', 0.8);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 34); };
      f.facing = dir;
      // ---- across the stage, and a hand round their throat ----
      if (t < 0.5) {
        f.grav = 0; o.grav = 0;
        f.x = U.damp(f.x, d.ox - dir * 70, 14, dt); f.y = U.damp(f.y, 0, 10, dt);
        o.x = U.damp(o.x, d.ox, 10, dt); o.y = U.damp(o.y, 0, 10, dt);
        f.pose(t < 0.2 ? K.fly : K.grab, 24);
        o.facing = -dir; o.pup.set(PO.hurt, 10);
        if (cross(0.05)) { sonicRing(f.x, f.y - 60, dir, true); Au().play('sonic', 0.9); say(f.x, -240, 'EVILDOER!'); }
        m.focus = { x: (f.x + o.x) / 2, y: -120, z: 1.2, k: 5 };
        return false;
      }
      // ---- held up one-handed; heat vision, point blank ----
      if (t < 1.8) {
        f.x = d.ox - dir * 70; f.y = 0; f.onGround = true;
        o.x = d.ox - dir * 4; o.y = -70; o.onGround = false;
        f.pose(K.hold, 16);
        SL.copyPose(o._tmp2, PO.hurt); o._tmp2[0] -= 0.2; o._tmp2[6] = 0.3 + Math.sin(t * 20) * 0.25; o._tmp2[8] = -0.3 - Math.sin(t * 20) * 0.25; o.pup.set(o._tmp2, 20);
        f.pup.fx.eye = Math.min(1, (t - 0.5) / 0.3);
        if (cross(0.55)) say(f.x, -260, 'THIS WILL ONLY HURT A LOT!', '#ffffff', 30);
        if (t > 0.85) {
          const J = f.pup.J, oc = o.center();
          if (Math.random() < dt * 30) FX.sparks(oc.x, oc.y - 20, 3, EYE_RGB);
          for (let i = 0; i < 7; i++) if (cross(0.9 + i * 0.12)) { m.ultHit(c, 6, { stop: 0.01, shake: 3, sfx: 'laser', power: 0.7 }); FX.decal(o.x, 0, 30, 'scorch', 3); }
          d.beam = { x0: J.head.x + J.fw.x * 8, y0: J.head.y, x1: oc.x, y1: oc.y - 20 };
        }
        m.focus = { x: (f.x + o.x) / 2, y: -130, z: 1.5, k: 4 };
        return false;
      }
      d.beam = null;
      f.pup.fx.eye = Math.max(0, (f.pup.fx.eye || 0) - dt * 4);
      // ---- up they go ----
      if (t < 2.6) {
        if (cross(1.8)) { Au().play('whoosh', 1); Au().play('heavy', 0.7); m.ultHit(c, 10, { stop: 0.04, shake: 10, sfx: 'punch' }); }
        o.y = -70 - (t - 1.8) * 2200; o.x = d.ox;
        SL.copyPose(o._tmp2, PO.launched); o._tmp2[10] = (t - 1.8) * 10 * dir; o.pup.set(o._tmp2, 30);
        if (t < 2.1) f.pose(K.hero, 20);
        else {
          // and up she goes after them
          if (cross(2.1)) { crater(m, f.x, false); sonicRing(f.x, -40, 1, true); Au().play('sonic', 1); }
          f.y = -(t - 2.1) * 2600; f.onGround = false;
          f.pose(K.flyUp, 24);
        }
        m.focus = { x: d.ox, y: -200, z: 0.9, k: 3 };
        return false;
      }
      // ---- a beat. Somewhere up there, a flash ----
      if (t < 3.1) {
        f.y = -2200; o.y = -2200;
        if (cross(2.75)) { Au().play('boom', 0.7); Au().play('punch', 0.8); m.ultHit(c, 16, { stop: 0.02, shake: 4, sfx: 'heavy' }); FX.add({ type: 'star', x: d.ox + dir * 20, y: -600, size: 40, life: 0.35, color: '255,255,255', rot: 0, add: false }); }
        m.focus = { x: d.ox, y: -220, z: 0.9, k: 3 };
        return false;
      }
      // ---- back down, much faster than they went up ----
      if (t < 3.45) {
        const u = (t - 3.1) / 0.35;
        o.x = d.ox; o.y = U.lerp(-1500, 0, u * u);
        SL.copyPose(o._tmp2, PO.launched); o._tmp2[10] = Math.PI + Math.sin(t * 20) * 0.2; o.pup.set(o._tmp2, 30);
        if (cross(3.1)) Au().play('whirr', 1);
        for (let i = 0; i < 3; i++) FX.add({ type: 'fire', x: o.x + U.rand(-20, 20), y: o.y - U.rand(0, 40), vx: U.rand(-40, 40), vy: -500, life: 0.3, size: U.rand(16, 26), size1: 4 });
        m.focus = { x: d.ox, y: -200, z: 0.95, k: 4 };
        return false;
      }
      if (cross(3.45) || !d.down) {
        d.down = true;
        o.y = 0; o.onGround = true;
        m.ultHit(c, 30, { stop: 0.1, shake: 26, sfx: 'quake', power: 2 });
        crater(m, d.ox, true);
        m.flash('255,255,255', 0.4);
        FX.fireBurst(d.ox, -20, 24, 420, 1.0);
      }
      o.y = 0; o.pup.set(PO.down || SL.POSES.lie || PO.hurt, 20);
      // ---- she floats down, cape and all, and lands on them ----
      if (t < 4.4) {
        const u = U.clamp((t - 3.6) / 0.6, 0, 1);
        f.x = d.ox; f.y = U.lerp(-900, -60, U.ease.out(u));
        f.pose(K.float, 8);
        m.focus = { x: d.ox, y: -200, z: 1.05, k: 3 };
        return false;
      }
      if (cross(4.4)) { m.ultHit(c, 14, { stop: 0.08, shake: 16, sfx: 'heavy', power: 1.4 }); FX.dust(d.ox, 0, 14); }
      f.x = d.ox; f.y = -40; f.onGround = false;
      if (t < 5.6) {
        f.pose(t < 4.8 ? K.heroLand : K.thumb, 12);
        if (cross(4.9)) { say(f.x, -280, 'JUSTICE... IS SERVED!', '#ffffff', 40); Au().play('chime', 0.8); }
        m.focus = { x: d.ox, y: -150, z: 1.4, k: 3 };
        return false;
      }
      if (!c.released) {
        f.y = 0; f.grav = 1;
        f.x = d.ox - dir * 60;
        m.ultFinish(c, 24, dir * 520, -620);
      }
      f.pose(K.idle, 8);
      return t >= 6.1;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.24, cancel: 0.12, lunge: 120, trail: 'handF', trailT: [0.03, 0.12],
      keys: [[0, K.jab0], [0.05, K.jab1, U.ease.out], [0.15, K.jab1], [0.24, K.idle]],
      hits: [{ t: 0.05, life: 0.07, ox: 50, oy: -76, hw: 38, hh: 26, dmg: 22, kb: [170, -30], stun: 0.32 }],
    },
    {
      dur: 0.3, cancel: 0.16, lunge: 140, trail: 'handB', trailT: [0.05, 0.16],
      keys: [[0, K.hook0], [0.07, K.hook1, U.ease.out], [0.2, K.hook1], [0.3, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 52, oy: -78, hw: 42, hh: 30, dmg: 24, kb: [230, -50], stun: 0.34 }],
    },
    {
      dur: 0.52, cancel: 0.34, lunge: 240, trail: 'handF', trailT: [0.14, 0.3],
      keys: [[0, K.wind], [0.14, K.wind], [0.2, K.hero, U.ease.out], [0.4, K.hero], [0.52, K.idle]],
      hits: [{ t: 0.19, life: 0.1, ox: 60, oy: -74, hw: 54, hh: 40, dmg: 42, kb: [760, -460], launch: true, heavy: true, spin: 6 }],
      fx(f, t) { if (f.at(0.19)) { sonicRing(f.x + f.facing * 70, f.y - 74, f.facing, false); Au().play('punch', 1); } },
    },
  ];
  const air = {
    dur: 0.44, cancel: 0.32, grav: 0.5, trail: 'hands', trailT: [0.06, 0.24],
    keys: [[0, K.hammer], [0.12, K.hammer], [0.17, K.hammerB, U.ease.out], [0.44, PO.fall]],
    hits: [{ t: 0.16, life: 0.1, ox: 34, oy: -40, hw: 52, hh: 44, dmg: 30, kb: [220, 900], stun: 0.4, heavy: true }],
    fx(f) { if (f.at(0.16)) Au().play('punch', 0.9); },
  };

  const introKeys = [[0, K.float], [0.5, K.float], [0.7, K.heroLand, U.ease.in2], [1.1, K.heroLand], [1.4, K.idle]];

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy;
    // a shot coming in: clap it back
    if (c.proj && ai.ok(4) && r < 0.55) { ai.press('ab', 4); return true; }
    // a guard is just a thing to grab
    if ((o.state === 'block' || o.state === 'blockstun') && dist < 220 && r < 0.6) {
      if (ai.ok(1) && f.onGround) { ai.press('ab', 1); return true; }
      if (ai.ok(3)) { ai.press('ab', 3); return true; }
    }
    // they jumped: catch them on the way up
    if (!o.onGround && dist < 150 && dy < -40 && ai.ok(3) && r < 0.4) { ai.press('ab', 3); return true; }
    // running away: through them, or burn them
    if (dist > 320 && Math.abs(dy) < 120 && ai.ok(2) && r < 0.3) { ai.press('ab', 2); return true; }
    if (dist > 360 && ai.ok(0) && r < 0.3) { ai.press('ab', 0); return true; }
    return false;
  }

  const SUPERIOR = {
    id: 'superior',
    name: 'SUPERIOR',
    title: 'The Last Hero',
    kanji: '超',
    element: 'might',
    elementRGB: RED_RGB,
    ghostColor: 'rgb(230,36,48)',
    trailRGB: '255,255,255',
    bio: 'Came down out of the sky one day and told everybody she was here to save them. She has been saving them ever since, whether they like it or not. She talks like a hero off a cereal box. She has never once been gentle.',
    unlock: {
      hint: 'Watch last tournament\'s champion get knocked out of this one. Somebody up in the sky has been waiting for a hero to fall.',
      // the champion of the last (clean) tournament loses a match in this one
      when: (ev, S) => ev.type === 'match' && !!S && !!S.last && ev.loser === S.last,
    },
    style: { color: BLACK, colorBack: BLACK_B, glowRGB: RED_RGB, width: 6.2 },
    colors: { main: RED, light: '#ff6b6b', dark: '#1a1820' },
    stats: { hp: 1500, speed: 530, jump: 1250, jumps: 2, toughness: 0.9 },
    dash: { speed: 1700, dur: 0.18, cd: 0.5, air: 1 },
    ai: { range: [50, 230], abilityRate: 1.3, retreat: 0.12, dashRate: 1.4, aa: 3, antiProj: 4, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.thumb, runArms: [1.3, 0.4, -1.0, 0.5] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    scarf: { cape: true, n: 9, seg: 9, w: 34, c1: RED, c2: RED_D, lift: 1, rim: INK },
    decor: { back: cape, hair: eyes },
    overlay(ctx, f) {
      // heat vision in the ultimate: a solid beam, eyes to target
      const c = f.m && f.m.cine, d = c && c.f === f && c.d;
      if (!d || !d.beam) return;
      const b = d.beam;
      ctx.save(); ctx.lineCap = 'round';
      for (const [w, col] of [[22, 'rgba(' + EYE_RGB + ',0.35)'], [10, '#ff3a2e'], [4, '#fff4ee']]) {
        ctx.strokeStyle = col; ctx.lineWidth = w + Math.sin(f.m.t * 60) * 2;
        ctx.beginPath(); ctx.moveTo(b.x0, b.y0); ctx.lineTo(b.x1, b.y1); ctx.stroke();
      }
      ctx.restore();
    },
    ambient(f, dt) {
      f.dmgMult = KIT;
      const fx = f.pup.fx;
      if (!f.m) return;
      if (!(f.state === 'ability' && f.ab && f.ab.id === 'beam') && f.state !== 'ultAttacker' && !(f.m.cine && f.m.cine.f === f)) fx.eye = Math.max(0, (fx.eye || 0) - dt * 3);
    },
    dashFx(f) { sonicRing(f.x, f.y - 60, f.facing, false); Au().play('whoosh', 0.7); },
    jumpFx(f) { FX.ring(f.x, f.y, { r0: 8, r1: 100, life: 0.28, color: '255,255,255', w: 5, flat: 0.3 }); FX.dust(f.x, f.y, 6); if (f.m) f.m.cam.shake(3); },
    intro(f, tmp, t) {
      // she drops in from the sky and lands like she means it
      SL.samplePose(introKeys, t, tmp);
      if (t < 0.7) f.y = -700 * Math.pow(1 - t / 0.7, 2);
      else f.y = 0;
      if (f.at(0.7)) { if (f.m) crater(f.m, f.x, false); }
      if (f.at(1.1) && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 220, 'FEAR NOT!', '#ffffff', 30);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.6 ? K.idle : t < 1.6 ? K.thumb : K.wave);
      if (t > 1.6) tmp[2] += Math.sin(t * 10) * 0.25;
      if (f.at(0.6) && !SL.Settings.get('hideCallouts')) { const Q = ['ANOTHER CITIZEN SAVED!', 'YOU\'RE WELCOME!', 'STAY IN SCHOOL, KIDS!']; FX.text(f.x, f.y - 220, Q[(Math.random() * Q.length) | 0], '#ffffff', 30); Au().play('chime', 0.6); }
    },
  };

  SL.Roster.push(SUPERIOR);
  SL.SuperiorKit = { K, crown, eyes, cape, crater, sonicRing, QUIPS, RED, RED_D, BLACK, RED_RGB, EYE_RGB };
})();
