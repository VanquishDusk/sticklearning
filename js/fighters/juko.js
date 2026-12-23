/* =====================================================================
   JUKO — The Unbroken Will (spirit)
   A stoic stickman who never throws a punch himself. His spirit,
   SOVEREIGN, a towering stickman made of light, does the fighting.
   Built for long combos:
     - CHAIN: any blow that lands opens a chain. The next special
       cancels straight into it (so do his string and a jump), and each
       link adds to his damage until the chain drops;
     - the string ends in a rising blow he can jump after, and in the
       air SOVEREIGN strings three blows, the last a spike that bounces;
     - Long Reach hooks a foe and reels them in; Sky Hammer spikes them
       out of the air; Spirit Rush holds them up in a wall of fists;
     - Stopped Time, chained from a hit, stops the world at once: for a
       second and a half he can do anything, and it all lands together.
   SOVEREIGN is still TETHERED (it can't stray far from him) and LINKED
   (struck while it's out in front, the blow lands on Juko).
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const SPIRIT = '150,190,255';
  const SPIRIT_HEX = '#96beff';

  // the timings every opponent (and the CPU) can read
  const RUSH_T = 0.1, RUSH_END = 0.62, RUSH_R = 190, RUSH_CREEP = 170; // wind-up, end of the barrage, reach of the wall of fists, how fast it creeps forward
  const FINGER_T = 0.14, FINGER_R = 500;              // aim time, farthest the finger stretches
  const HAMMER_T = 0.18, HAMMER_R = 380;              // wind-up, farthest from him the hammer can come down
  const TETHER_R = 400;                                // SOVEREIGN can never stray farther than this from him
  const AIM_SLOW = 0.3;                                // the same, against a person
  const STOP_T = 0.35, STOP_DUR = 1.3;                 // the clock (skipped when it's chained), the stopped time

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
    // after stopping time: bent double, hands on his knees, out of breath
    winded: P(0.62, -0.45, 0.55, 0.15, 0.25, 0.35, 0.75, -0.95, -0.3, -0.55),
  };
  // the spirit's poses
  const S = {
    float: P(0.05, 0, 0.6, 2.2, 0.35, 2.3, 0.25, -0.5, -0.2, -0.6),
    punchA: P(0.35, -0.05, 1.6, 0.0, 0.15, 2.3, 0.4, -0.8, -0.4, -0.6),
    punchB: P(0.35, -0.05, 0.15, 2.3, 1.6, 0.0, 0.4, -0.8, -0.4, -0.6),
    punchUp: P(0.45, -0.05, 1.95, 0.0, 0.15, 2.3, 0.4, -0.8, -0.4, -0.6),
    punchDn: P(0.35, 0.1, 1.15, 0.0, 0.15, 2.3, 0.4, -0.8, -0.4, -0.6),
    upper: P(-0.2, -0.3, 2.75, 0.15, 0.1, 2.2, 0.5, -0.9, -0.4, -0.7),
    guard: P(0.1, 0.15, 0.8, 2.3, 0.55, 2.4, 0.3, -0.6, -0.3, -0.6),
    grab: P(0.5, -0.1, 1.5, 0.3, 1.3, 0.4, 0.5, -0.9, -0.5, -0.6),
    slam: P(0.8, 0.3, 0.2, 0.2, 0.35, 0.2, 0.5, -0.9, -0.5, -0.6),
    finger: P(0.2, -0.05, 1.57, 0.0, 0.15, 2.2, 0.35, -0.7, -0.35, -0.6),
    wind: P(-0.3, -0.1, -0.45, 2.1, 0.9, 1.7, 0.3, -0.7, -0.3, -0.6),
    // overreached: slumped forward at the end of its tether
    spent: P(0.95, 0.35, 0.6, 0.1, 0.3, 0.2, 0.45, -0.7, -0.4, -0.5),
  };

  // ---------------- the spirit: SOVEREIGN ----------------
  const STAND_DEF = {
    style: { color: SPIRIT_HEX, colorBack: '#7aa3ee', glowRGB: SPIRIT, width: 7.4, outline: 2.8 },
    poses: { idle: S.float },
    trailRGB: SPIRIT,
    decor: {
      hair(ctx, pup, J, alpha) {
        // two narrow glowing eyes (they flare white-hot as a tell)
        const s = J.s, f = J.facing, flare = pup.fx.eye || 0;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(J.head.x + f * 2 * s, J.head.y - 2 * s); ctx.lineTo(J.head.x + f * 9 * s, J.head.y - 3 * s);
        ctx.stroke();
        if (flare > 0.05) {
          const x = J.head.x + f * 8 * s, y = J.head.y - 3 * s, r = (10 + 16 * flare) * s;
          ctx.globalAlpha = alpha * flare;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, rr = i % 2 ? r * 0.18 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); }
          ctx.closePath();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.2 * s;
          ctx.lineJoin = 'round';
          ctx.stroke();
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      },
    },
  };
  function stand(f) {
    if (!f.stand) {
      const pup = new SL.Puppet(STAND_DEF, 1.2);
      pup.glow = 0;
      f.stand = { f, pup, x: f.x, y: f.y - 30, a: 0, front: false, hold: 0, tx: 0, ty: 0, menace: [], eye: 0, ext: false };
    }
    return f.stand;
  }
  /** call the spirit out: put it at (x, y) in a pose for a moment */
  function out(f, x, y, pose, k, front) {
    const s = stand(f);
    if (s.a < 0.2) summonFx(f, s);
    s.hold = 0.3;
    // the tether: in a fight, it can never stray farther than this from him
    s.tx = f.m && f.m.phase === 'fight' ? f.x + U.clamp(x - f.x, -TETHER_R, TETHER_R) : x;
    s.ty = y;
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
    s.f = f;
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
    s.eye = Math.max(0, s.eye - dt * 2.2);
    s.pup.fx.eye = s.eye;
    if (f.state !== 'attack') s.pup.trailOn = null;
    s.pup.place(s.x, s.y, f.facing, false);
    s.pup.update(dt);
    if (s.pup.trailOn) SL.AtkFX.shed(f, dt, s.pup);
    f.pup.fx.stand = s;
    // out in front of him during a special move: SOVEREIGN can be struck, and Juko feels it
    s.ext = s.a > 0.5 && s.front && s.hold > 0 && U.sign(s.x - f.x) === f.facing && Math.abs(s.x - f.x) > 40 && f.state === 'ability';
    // the menacing letters
    for (let i = s.menace.length - 1; i >= 0; i--) { const g = s.menace[i]; g.t += dt; g.y -= 22 * dt; if (g.t > g.life) s.menace.splice(i, 1); }
  }
  /** the thread of light that ties SOVEREIGN to Juko's back */
  function drawTether(ctx, s) {
    const f = s.f;
    if (!f || !f.pup || !f.pup.J || !f.pup.J.neck) return;
    const d = Math.abs(s.x - (f.x - f.facing * 38));
    const a = s.a * U.clamp((d - 50) / 90, 0, 1);
    if (a < 0.03) return;
    const J = f.pup.J, SJ = s.pup.J;
    const x0 = J.neck.x - f.facing * 6, y0 = J.neck.y + 14, x1 = SJ.neck.x - f.facing * 8, y1 = SJ.neck.y + 22;
    const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 30 - d * 0.05;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = a * 0.5;
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    ctx.globalAlpha = a * 0.9;
    ctx.strokeStyle = SPIRIT_HEX; ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 9]);
    ctx.lineDashOffset = -(f.m ? f.m.t : 0) * 90;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    ctx.restore();
  }
  function drawStand(ctx, s) {
    if (!s || s.a < 0.02) return;
    drawTether(ctx, s);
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

  // ---------------- tells: what the whole arena can see coming ----------------
  /** a flickering sight line from SOVEREIGN's finger out to the end of its range */
  function drawAim(ctx, f, k) {
    const s = f.stand;
    if (!s || k < 0.02) return;
    const J = s.pup.J, dir = f.facing, x0 = J.hF.x + dir * 6, y0 = J.hF.y, a = f.d.aimA || 0, x1 = x0 + Math.cos(a) * dir * FINGER_R, y1 = y0 + Math.sin(a) * FINGER_R;
    ctx.save();
    ctx.globalAlpha = k * (0.55 + 0.45 * Math.sin((f.m ? f.m.t : 0) * 60));
    ctx.lineCap = 'round';
    ctx.setLineDash([10, 8]);
    for (const [w, c] of [[4, INK], [2, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    ctx.restore();
  }
  /** a ring of light over the foe: where SOVEREIGN's fists are about to come down */
  function drawMark(ctx, f, k) {
    const o = f.opp;
    if (!o || k < 0.02) return;
    const c = o.center(), y = c.y - 120;
    ctx.save();
    ctx.globalAlpha = k;
    for (const [w, col] of [[6, INK], [3, SPIRIT_HEX]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(c.x, y, 44 * (1.4 - k * 0.4), 12, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  /** the clock face behind Juko: when its hand reaches twelve, time stops */
  function drawClock(ctx, f) {
    const c = f.clock;
    if (!c || c.a < 0.02) return;
    const J = f.pup.J, x = J.neck.x - f.facing * 6, y = J.neck.y + 10, R = 112;
    ctx.save();
    ctx.globalAlpha = c.a;
    ctx.fillStyle = 'rgba(' + SPIRIT + ',0.14)';
    ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(' + SPIRIT + ',0.22)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + c.k * TAU); ctx.closePath(); ctx.fill();
    ctx.lineCap = 'round';
    for (const [w, col] of [[7, INK], [3.2, SPIRIT_HEX]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU - Math.PI / 2, r0 = i % 3 ? R - 12 : R - 22;
      ctx.strokeStyle = INK; ctx.lineWidth = i % 3 ? 3 : 5;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * (R - 4), y + Math.sin(a) * (R - 4)); ctx.stroke();
    }
    const ha = -Math.PI / 2 + c.k * TAU;
    for (const [w, col] of [[8, INK], [3.5, '#ffffff']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ha) * (R - 18), y + Math.sin(ha) * (R - 18)); ctx.stroke();
    }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill();
    if (c.broken) {
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i * 1.07 + 0.3;
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * R * 0.45, y + Math.sin(a) * R * 0.45 + 8);
        ctx.lineTo(x + Math.cos(a + 0.2) * R, y + Math.sin(a + 0.2) * R);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function updateClock(f, dt) {
    const c = f.clock;
    if (!c) return;
    const live = (f.state === 'ability' && f.ab && f.ab.id === 'stop' && !c.broken && f.d.charge > 0) || (f.m.timeStop && f.m.timeStop.f === f && !c.broken);
    c.a = U.damp(c.a, live ? 1 : 0, live ? 14 : (c.broken ? 3 : 9), dt);
    if (c.a > 0.5 && f.m.timeStop && f.m.timeStop.f === f) c.k = 1 - f.m.timeStop.t / f.m.timeStop.dur;
    if (!live && c.a < 0.02) f.clock = null;
  }
  function drawTells(ctx, f) {
    if (f.state !== 'ability' || !f.ab) return;
    const id = f.ab.id, t = f.st;
    const aim = SL.vsHuman(f) ? AIM_SLOW : FINGER_T;
    if (id === 'finger' && t < aim + 0.05) drawAim(ctx, f, t < aim ? 1 : 1 - (t - aim) * 20);
    else if (id === 'hammer' && t < HAMMER_T + 0.05) drawMark(ctx, f, Math.min(1, t / HAMMER_T));
  }
  /** a few drops of sweat flicked off his head */
  function sweat(f) {
    const J = f.pup.J;
    FX.add({ type: 'glow', x: J.head.x + U.rand(-8, 8), y: J.head.y - 6, vx: U.rand(-90, 90), vy: -U.rand(120, 200), ay: 900, life: 0.4, size: 4, size1: 2, color: '190,225,255' });
  }

  // ---------------- CHAIN 連: every blow that lands opens a chain ----------------
  // While a special (or a blow of his string) is landing, the next ready special cancels straight into it,
  // and so do his string (attack) and a jump. Each link adds 6% to everything he hits for (up to +30%),
  // until the chain drops. In stopped time, every move chains.
  const CHAIN_T = 0.9, CHAIN_K = 0.05, CHAIN_MAX = 5;
  function chainOpen(f) {
    const m = f.m, ts = m.timeStop && m.timeStop.f === f;
    return ts || (f.d && f.d.landed);
  }
  /** jump out of a move that landed, straight after the foe */
  function jumpCancel(f) {
    const b = f.buf;
    if (!b || b.a !== 'jump') return false;
    f.buf = null;
    if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, f.m);
    f.armor = 0; f.grav = 1;
    f.onGround = false; f.plat = null;
    f.vy = -f.def.stats.jump * 0.95;
    f.jumps = Math.max(0, (f.maxJumps || 2) - 1);
    f.setState('air', true);
    FX.ring(f.x, f.y, { r0: 6, r1: 46, life: 0.22, color: SPIRIT, w: 3, flat: 0.35 });
    return true;
  }
  /** link: cancel the move he's in into the next one. Returns true if it did (the caller stops there) */
  function chain(f, minT) {
    if (!chainOpen(f) || f.st < (minT || 0.05)) return false;
    const m = f.m;
    if (!f.buf && f.ctrl && f.ctrl.L && f !== m.player) cpuChain(f);
    const b = f.buf;
    if (!b) return false;
    if (b.a === 'jump') return jumpCancel(f);
    if (b.a === 'ab' && (f.state !== 'ability' || b.i !== f.abI) && f.cds[b.i] <= 0 && f.abilityOK(b.i)) {
      f.buf = null;
      if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, m);
      f.armor = 0; f.grav = 1;
      link(f);
      f.chained = true;
      f.startAbility(b.i);
      f.chained = false;
      return true;
    }
    if (b.a === 'atk' && f.state === 'ability') {
      f.buf = null;
      if (f.ab && f.ab.cancel) f.ab.cancel(f, m);
      f.armor = 0; f.grav = 1;
      link(f);
      f.setState(f.onGround ? 'idle' : 'air', true);
      f.startAttack(0);
      return true;
    }
    if (b.a === 'ult' && f.canUlt()) { f.buf = null; if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, m); m.startUlt(f); return true; }
    return false;
  }
  function link(f) {
    f.chainN = Math.min(CHAIN_MAX + 3, (f.chainN || 0) + 1);
    f.chainT = CHAIN_T + 0.4;
    const n = f.chainN;
    if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 205 - Math.min(n, 5) * 6, n + ' LINK' + (n > 1 ? 'S' : '') + '!', n >= 4 ? '#ffffff' : SPIRIT_HEX, 24 + Math.min(n, 6) * 2);
    menace(f, f.x, f.y - 150, 1);
    Au().play('whoosh', 0.5 + Math.min(n, 5) * 0.1);
  }
  /** the CPU's own links: the order that keeps a foe in the air longest */
  function cpuChain(f) {
    const o = f.opp, L = f.ctrl.L, id = f.state === 'ability' && f.ab ? f.ab.id : 'atk';
    if (Math.random() > (L.abil || 0.7) * 0.5) return;
    const ready = (i) => f.cds[i] <= 0 && f.abilityOK(i) && !(f.state === 'ability' && f.abI === i);
    const air = !o.onGround, near = Math.abs(o.x - f.x) < 240;
    let pick = -1;
    if (id === 'finger') pick = ready(0) ? 0 : -2;
    else if (id === 'rush') pick = air && ready(2) ? 2 : ready(4) && Math.random() < 0.3 ? 4 : -1;
    else if (id === 'hammer') pick = near && ready(0) ? 0 : -2;
    else if (id === 'guard') pick = ready(2) ? 2 : ready(0) ? 0 : -1;
    if (pick >= 0) f.buf = { a: 'ab', i: pick, t: 0.1 };
    else if (pick === -2 && near) f.buf = { a: 'atk', t: 0.1 };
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
    hammer(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      for (const x of [-0.13, 0.13]) { ctx.beginPath(); ctx.arc(x * s, -0.12 * s, 0.13 * s, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(0, 0.08 * s); ctx.lineTo(0, 0.42 * s); ctx.moveTo(-0.14 * s, 0.28 * s); ctx.lineTo(0, 0.42 * s); ctx.lineTo(0.14 * s, 0.28 * s); ctx.stroke();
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
  const busy = (o) => o.state === 'attack' || o.state === 'ability' || o.state === 'ult' || o.state === 'dash';
  const standing = (o) => o.onGround && o.state !== 'down' && o.state !== 'getup' && o.state !== 'launched';
  const inAir = (o) => !o.onGround && o.state !== 'down' && o.state !== 'getup';
  const abilities = [
    {
      id: 'rush', name: 'Spirit Rush', cd: 4,
      desc: 'SOVEREIGN steps out and fills the space ahead with fists (they hold a foe in the air too), then a straight that launches. Light hits can\'t stop it. Chains.',
      icon: ICONS.rush,
      ai: { range: [0, 190], w: 1.3, cond: (f, o, d, dy) => Math.abs(dy) < 160 && (o.isHit() || d < 140) },
      start(f) { f.vx = 0; f.d.n = 0; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.2; f.grav = 0.08; } stand(f).eye = 0.8; Au().play('charge', 0.3); },
      cancel(f) { f.armor = 0; f.grav = 1; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, air = !f.onGround;
        if (chain(f, 0.12)) return false;
        f.pose(air ? K.air : K.point, 20);
        if (t < RUSH_T) { outFront(f, 50, -6, S.wind, 40); f.armor = 1; return false; }
        // the barrage: light blows that don't count toward the string (they can't set off a BREAK)
        if (t < RUSH_END) {
          f.armor = 1;
          const s = outFront(f, 80, air ? 10 : -6, null);
          rushFrame(f, m, s.x + f.facing * 70, s.y - 85, 34);
          if (t >= RUSH_T + d.n * 0.055) {
            d.n++;
            f.hitbox({ ox: 112, oy: air ? -50 : -80, hw: 80, hh: 70, life: 0.05, dmg: 3, kb: air || !o.onGround ? [50, -330] : [50, -10], stun: 0.28, noCombo: true, clash: false, onHit(tg, res) { if (res === 'hit') d.conf = f.st; } });
            if (d.n % 2) Au().play('punch', 0.7);
          }
          // the wall of fists creeps forward with him, so a foe it's holding stays in it
          const gap = Math.abs(o.x - f.x);
          if (gap > 100 && gap < RUSH_R + 80 && U.sign(o.x - f.x) === f.facing) f.x += f.facing * Math.min(RUSH_CREEP * dt, gap - 100);
          if (air) f.vy = Math.min(f.vy, 40);
          m.cam.shake(1.5);
          return false;
        }
        f.armor = 0;
        // the straight: it always comes out, and launches
        const s = outFront(f, 96, air ? 10 : -6, S.upper, 40);
        if (f.at(RUSH_END)) {
          f.hitbox({ ox: 120, oy: air ? -60 : -90, hw: 86, hh: 72, life: 0.08, dmg: 16, kb: [380, -820], launch: true, heavy: true, clash: false });
          FX.add({ type: 'star', x: s.x + f.facing * 70, y: s.y - 110, size: 50, life: 0.15, color: '255,255,255', rot: 0, add: false });
          m.cam.shake(9);
          Au().play('heavy', 1);
        }
        // nothing landed at all: it hangs there, overreached, for a moment
        if (d.conf === undefined && !d.landed && t > RUSH_END + 0.1) { outFront(f, 108, 6, S.spent, 12); f.pose(K.lean, 10); return t >= RUSH_END + 0.42; }
        return t >= RUSH_END + 0.26;
      },
    },
    {
      id: 'finger', name: 'Long Reach', cd: 3.5,
      desc: 'SOVEREIGN\'s finger shoots out like a spear, hooks the foe, and reels them in to arm\'s length, reeling. Works in the air. Chains.',
      icon: ICONS.finger,
      ai: { range: [190, FINGER_R - 20], w: 1.5, cond: (f, o, d, dy) => Math.abs(dy) < 200 && !(busy(o) && d < 280) },
      warn: { t: FINGER_T, range: FINGER_R + 60, block: true, jump: true },
      start(f) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.1; }
        const o = f.opp, c = o.center(), dx = Math.abs(c.x - f.x) || 1, dy = c.y - (f.y - 90);
        f.d.aimA = U.clamp(Math.atan2(dy, dx), -0.6, 0.6);
        Au().play('charge', 0.25);
      },
      cancel(f) { f.grav = 1; },
      update(f, t, dt, m) {
        // against a person the finger takes aim for longer
        const aim = SL.vsHuman(f) ? AIM_SLOW : FINGER_T;
        if (chain(f, aim + 0.05)) return false;
        f.pose(K.point, 30);
        const s = outFront(f, 50, -4, t < aim - 0.06 ? S.wind : S.finger, 40);
        if (f.at(0.06)) stand(f).eye = 0.7;
        if (f.at(aim)) {
          const J = s.pup.J, x0 = J.hF.x, y0 = J.hF.y, dir = f.facing, sp = 2300, a = f.d.aimA || 0, d = f.d;
          f.proj({
            x: x0, y: y0, vx: dir * Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 15, life: FINGER_R / sp, dmg: 13, kb: [0, 0], stun: 0.7, clashable: false, element: 'spirit',
            onHit(p, o, res, m) {
              if (res !== 'hit' || o.def.boss) return;
              d.hooked = o;
              m.addEnt(new Hook(f, o));
              FX.text(o.x, o.y - 170, 'COME HERE.', '#dbe8ff', 28);
            },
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
        return t >= aim + 0.3;
      },
    },
    {
      id: 'hammer', name: 'Sky Hammer', cd: 5,
      desc: 'SOVEREIGN appears over the foe and brings both fists down. In the air it spikes them so they bounce back up; on the floor it pops them up. Crushes a guard. Chains.',
      icon: ICONS.hammer,
      ai: { range: [0, HAMMER_R - 20], w: 1.2, cond: (f, o, d, dy) => inAir(o) || o.state === 'block' || o.state === 'blockstun' || o.isHit() },
      warn: { t: HAMMER_T, range: HAMMER_R + 40, block: true },
      start(f) { f.vx = 0; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.12; } Au().play('charge', 0.3); stand(f).eye = 1; },
      cancel(f) { f.grav = 1; },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d;
        if (chain(f, HAMMER_T + 0.06)) return false;
        f.pose(K.summon, 24);
        // SOVEREIGN rises over the foe (as far as its tether lets it)
        const c = o.center(), gx = f.x + U.clamp(c.x - f.x, -HAMMER_R, HAMMER_R);
        if (t < HAMMER_T) { out(f, gx - f.facing * 20, Math.min(c.y - 70, f.y - 60), S.wind, 30); return false; }
        if (f.at(HAMMER_T)) {
          const airborne = !o.onGround;
          d.air = airborne;
          m.addHitbox({ owner: f, x: gx, y: c.y - 10, hw: 70, hh: 80, life: 0.07, dmg: airborne ? 16 : 13, kb: airborne ? [60, 1650] : [30, -640], launch: true, heavy: true, guardBreak: true, stun: 0.5, element: 'spirit', clash: false, kbDir: U.sign(o.x - f.x) || f.facing,
            onHit(tg, res) { if (res === 'hit' && airborne) spiked(tg); } });
          FX.add({ type: 'star', x: gx, y: c.y - 30, size: 56, life: 0.15, color: '255,255,255', rot: 0, add: false });
          m.cam.shake(10);
          Au().play('heavy', 1.1);
        }
        out(f, gx - f.facing * 10, Math.min(c.y - 40, f.y - 40), S.slam, 40);
        return t >= HAMMER_T + 0.3;
      },
    },
    {
      id: 'guard', name: 'Stand Guard', cd: 6,
      desc: 'SOVEREIGN crosses its arms in front of him: it catches shots and flicks them back, and answers a close blow with an uppercut that sends them straight up. Chains.',
      icon: ICONS.catch,
      ai: { stance: true, range: [0, 260], w: 0.35, cond: () => false },
      start(f) { f.vx = 0; f.d.open = true; Au().play('whoosh', 0.6); },
      update(f, t, dt, m) {
        const d = f.d;
        if (chain(f, 0.12)) return false;
        f.pose(K.idle, 20);
        if (d.cT === undefined) {
          outFront(f, 34, -6, S.guard, 30);
          if (t >= 0.5) d.open = false;
          return t >= 0.6;
        }
        const k = t - d.cT;
        outFront(f, 80, -6, k < 0.15 ? S.upper : S.float, 40);
        return k >= 0.42;
      },
      onHitTaken(f, h, src, m) {
        const d = f.d;
        if (!d.open || d.cT !== undefined) return undefined;
        const s = stand(f);
        if (h.kind === 'proj') {
          h.dead = true;
          const J = s.pup.J, dir = U.sign(src.x - f.x) || f.facing;
          const dmg = Math.max(14, Math.round((h.dmg || 10) * 1.3));
          s.pup.snap(S.finger);
          f.proj({
            x: J.hF.x, y: J.hF.y, vx: dir * 2000, vy: 0, r: 10, life: 0.7, dmg, kb: [420, -260], stun: 0.45, clashable: false, element: 'spirit',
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
          d.cT = f.st; d.open = false;
          return null;
        }
        if (Math.abs(src.x - f.x) > RUSH_R) return undefined;
        d.cT = f.st;
        d.open = false;
        f.inv = 0.45;
        f.face();
        // straight up, right in front of him: jump after them, or chain
        f.hitbox({ ox: 90, oy: -85, hw: 70, hh: 70, life: 0.08, dmg: 24, kb: [90, -980], launch: true, unblockable: true, clash: false });
        FX.add({ type: 'star', x: f.x + f.facing * 100, y: f.y - 90, size: 60, life: 0.15, color: '255,255,255', rot: 0, add: false });
        FX.text(f.x, f.y - 170, 'TOO SLOW.', '#dbe8ff', 34);
        m.flash('220,235,255', 0.25);
        m.hitstop = Math.max(m.hitstop, 0.1);
        m.cam.shake(10);
        Au().play('heavy', 1.1);
        return null;
      },
      cancel(f) { f.d.open = false; },
    },
    {
      id: 'stop', name: 'Stopped Time', cd: 15,
      desc: 'A clock swells behind him (hit him before it strikes twelve to break it). Chained from a blow that lands, time stops at once. For a second and a half he is free: everything he lands hits all at once when time resumes.',
      icon: ICONS.stop,
      ai: { setup: true, range: [0, 300], w: 0.6, ground: false, cond: (f, o, d) => d < 260 && (SL.vsHuman(f) ? !o.isHit() : o.isHit() || !busy(o)) },
      warn: { t: STOP_T, range: 420, interrupt: true },
      start(f, m) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.1; }
        // against a person he always has to wind the clock, and it takes longer
        f.d.fast = !!f.chained && !SL.vsHuman(f); f.d.wind = SL.vsHuman(f) ? 0.7 : STOP_T;
        f.d.charge = f.d.fast ? 0 : 0.001;
        f.clock = { a: f.d.fast ? 1 : 0, k: f.d.fast ? 1 : 0, broken: false };
        Au().play('charge', 0.5);
      },
      update(f, t, dt, m) {
        const d = f.d, c = f.clock;
        if (!d.fast && t < d.wind) {
          d.charge = Math.max(0.001, t / d.wind);
          if (c) c.k = U.ease.inOut(d.charge);
          f.pose(K.pose3, 10);
          outFront(f, -14, -20, S.guard, 14);
          m.gradeT.sat = d.charge * 0.6;
          const tk = Math.floor(d.charge * 6);
          if (tk !== d.tk) { d.tk = tk; Au().play('tick', 0.7 + d.charge * 0.6); }
          return false;
        }
        d.charge = 0;
        if (c) c.k = 1;
        stand(f).eye = 1;
        m.startTimeStop(f, STOP_DUR);
        menace(f, f.x, f.y - 140, 3);
        FX.text(f.x, f.y - 230, 'TIME STOPS.', '#ffffff', 34);
        f.grav = 1;
        // and he's free: walk, string, chain anything
        return true;
      },
      cancel(f, m) {
        const d = f.d;
        if (d && d.charge > 0 && m && !(m.timeStop && m.timeStop.f === f)) {
          m.gradeT.sat = 0;
          if (f.clock) {
            f.clock.broken = true;
            const J = f.pup.J;
            for (let i = 0; i < 14; i++) FX.add({ type: 'shard', x: J.neck.x + U.rand(-90, 90), y: J.neck.y + U.rand(-80, 80), vx: U.rand(-260, 260), vy: U.rand(-320, 60), ay: 900, rot: Math.random() * 6, vr: U.rand(-9, 9), life: U.rand(0.5, 0.8), size: U.rand(7, 12), fill: '#dbe8ff', alpha: 0.9 });
          }
          FX.text(f.x, f.y - 240, 'BROKEN!', '#dbe8ff', 34);
          Au().play('shatter', 0.7);
        }
        if (d) d.charge = 0;
        f.grav = 1;
      },
    },
  ];
  /** spiked into the floor: they bounce back up, high enough to keep going */
  function spiked(o) { if (o.def.boss) return; o.bounced = false; o._jkSpike = true; }
  function spikeBounce(f) {
    const o = f.opp;
    if (!o || !o._jkSpike) return;
    if (o.state !== 'launched') { o._jkSpike = false; return; }
    if (o.bounced && o.vy < 0) {
      o._jkSpike = false;
      o.vy = -860; o.vx *= 0.4;
      FX.ring(o.x, 0, { r0: 10, r1: 90, life: 0.25, color: SPIRIT, w: 5, flat: 0.35 });
      FX.decal(o.x, 0, 60, 'crack', 4);
    }
  }
  /** the finger's hook: reels the foe in to just in front of him */
  class Hook {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = o; this.t = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = this.o;
      if (this.t > 0.3 || o.state === 'ko' || !o.isHit() || f.state === 'hurt' || f.state === 'launched') { this.dead = true; return; }
      const dir = U.sign(o.x - f.x) || f.facing, tx = U.clamp(f.x + dir * 95, 40, m.arena.width - 40);
      o.x = U.damp(o.x, tx, 16, dt);
      o.vx = 0;
      // in the air, it reels them level with him
      if (!o.onGround) { o.y = U.damp(o.y, Math.min(-10, f.y), 10, dt); o.vy = Math.min(o.vy, 60); }
    }
    draw(ctx) {
      const s = this.f.stand, c = this.o.center(), k = 1 - this.t / 0.3;
      if (!s) return;
      const J = s.pup.J;
      ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = k;
      for (const [w, col] of [[9, INK], [5.5, SPIRIT_HEX]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(J.hF.x, J.hF.y); ctx.lineTo(c.x, c.y); ctx.stroke(); }
      ctx.restore();
    }
  }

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
        // five seconds of blows, but no more damage than any other ultimate
        m.ultFinish(c, 110 + n * 1.2, dir * 1150, -780);
        m.impact(c2.x, c2.y, 0.14);
        FX.text(o.x, o.y - 190, n + ' HITS AT ONCE!', '#ffffff', 40);
      }
      f.pose(K.pose2, 6);
      m.focus = { x: (f.x + o.x) / 2, y: -120, z: 0.9, k: 3 };
      return t > d.goT + 1.2;
    },
  };

  // ---------------- basic string (the spirit's fists) ----------------
  /** SOVEREIGN's fist leaves a smear of light while it is moving */
  const standTrail = (f, on) => { const s = stand(f); s.pup.trailOn = on || null; };
  /** every blow of the string: the spirit hits, and once it lands, any special (or a jump) cancels it */
  const standHit = (pose, dx, hand, until) => function (f, t) {
    if (t < (until || 0.18)) outFront(f, dx || 66, -6, pose, 60);
    standTrail(f, t > 0.01 && t < 0.12 ? hand || 'handF' : null);
    if (f.at(0.04)) { Au().play('punch', 0.9); FX.add({ type: 'line', x: f.x + f.facing * 90, y: f.y - 95, rot: f.facing > 0 ? Math.PI : 0, len: 50, life: 0.1, size: 3, color: SPIRIT, add: false }); }
    if (t < f.atk.dur - 0.02 && f.d.landed && f.buf && f.buf.a !== 'atk' && chain(f, 0.07)) f.atkAir = false;
  };
  const combo = [
    {
      dur: 0.22, cancel: 0.1, lunge: 70,
      keys: [[0, K.idle], [0.05, K.point, U.ease.out], [0.22, K.idle]],
      hits: [{ t: 0.05, life: 0.06, ox: 84, oy: -82, hw: 66, hh: 48, dmg: 11, kb: [140, -30], stun: 0.34 }],
      fx: standHit(S.punchA),
    },
    {
      dur: 0.22, cancel: 0.1, lunge: 70,
      keys: [[0, K.point], [0.05, K.lean, U.ease.out], [0.22, K.idle]],
      hits: [{ t: 0.05, life: 0.06, ox: 88, oy: -80, hw: 66, hh: 50, dmg: 12, kb: [150, -30], stun: 0.36 }],
      fx: standHit(S.punchB, 72, 'handB'),
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 80,
      keys: [[0, K.lean], [0.06, K.point], [0.3, K.idle]],
      hits: [{ t: 0.07, life: 0.06, ox: 94, oy: -84, hw: 70, hh: 54, dmg: 14, kb: [200, -40], stun: 0.4 }],
      fx: standHit(S.punchDn, 80),
    },
    {
      // the rising blow: up close and straight up, so he can jump right after them
      dur: 0.42, cancel: 0.2, lunge: 60,
      keys: [[0, K.lean], [0.08, K.summon], [0.42, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 84, oy: -92, hw: 70, hh: 66, dmg: 17, kb: [110, -960], launch: true, heavy: true }],
      fx(f, t) {
        if (t < 0.32) outFront(f, 70, -6, t < 0.06 ? S.wind : S.upper, 50);
        standTrail(f, t > 0.05 && t < 0.2 ? 'handF' : null);
        if (f.at(0.08)) Au().play('heavy', 0.9);
        if (t > 0.1 && t < 0.4 && f.d.landed && chain(f, 0.1)) f.atkAir = false;
      },
    },
  ];
  // in the air: up to three blows in a row. The first two keep the foe up with him, the third spikes them down
  const AIR_HIT = { t: 0.06, life: 0.07, ox: 64, oy: -20, hw: 70, hh: 64, dmg: 10, kb: [50, -520], stun: 0.4,
    onHit(tg, res, h) {
      const f = h.owner;
      if (res !== 'hit' || !f || (f._airN || 0) < 2 || tg.def.boss) return;
      // the third: straight down, and they bounce
      tg.vy = 1500; tg.vx = f.facing * 140; spiked(tg);
      FX.add({ type: 'star', x: tg.x, y: tg.y - 60, size: 44, life: 0.14, color: '255,255,255', rot: 0, add: false });
      f.m.cam.shake(7);
    },
  };
  const air = {
    dur: 0.36, cancel: 0.16, grav: 0.3,
    keys: [[0, K.air], [0.36, K.air]],
    hits: [AIR_HIT],
    fx(f, t) {
      const n = f._airN || 0;
      if (t < 0.26) out(f, f.x + f.facing * 46, f.y + (n >= 2 ? 10 : -10), n >= 2 ? S.slam : n % 2 ? S.punchB : S.punchA, 50);
      standTrail(f, t > 0.02 && t < 0.14 ? (n % 2 ? 'handB' : 'handF') : null);
      if (f.at(0.05)) Au().play(n >= 2 ? 'heavy' : 'punch', 1);
      // he drifts after them, and hangs while the string lands
      const o = f.opp, gap = (o.x - f.x) * f.facing;
      if (gap > 70) f.vx = f.facing * Math.min(260, (gap - 70) * 8);
      if (f.d.landed) f.vy = Math.min(f.vy, 30);
      if (t >= 0.14 && t < 0.33 && f.d.landed) {
        if (f.buf && f.buf.a === 'atk' && n < 2) { f.buf = null; f._airN = n + 1; f.startAttack(0); return; }
        if (f.buf && f.buf.a !== 'atk' && chain(f, 0.1)) { f.atkAir = false; return; }
      }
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
    bio: 'Says almost nothing. Never throws a punch himself. Behind him floats SOVEREIGN, a giant made of light that never stops once it starts: every blow it lands rolls straight into the next. It can\'t stray more than a few steps from him, and whatever hurts it hurts him. For a second and a half at a time, it can make the whole world hold still.',
    style: { color: '#2b3a73', colorBack: '#1d2752', glowRGB: SPIRIT, width: 6.2 },
    colors: { main: '#3a4fa0', light: '#cfdcff', dark: '#1d2752' },
    stats: { hp: 1380, speed: 540, jump: 1080, toughness: 0.95 },
    dash: { speed: 1300, dur: 0.2, cd: 0.45, air: 1 },
    ai: {
      range: [80, 200], abilityRate: 1.0, retreat: 0.15, counter: 3, antiProj: 3,
      poke: [90, 175], dashRate: 1.2,
      // a string that lands is the cue: it cancels straight into the rush
      ender: 0, enderRate: 0.85,
      think(ai, f, o, I) {
        const ready = (i) => f.cds[i] <= 0 && f.abilityOK(i);
        // stopped time: walk up and empty the string into them
        if (f.m.timeStop && f.m.timeStop.f === f) {
          if (I.dist < 150) { ai.melee(1.2); return true; }
          ai.mx = I.dir; ai.moveT = 0.2; return true;
        }
        // in the air within reach: bring the hammer down
        if (!o.onGround && o.state === 'launched' && I.dist < HAMMER_R - 40 && ready(2) && Math.random() < 0.5) { ai.press('ab', 2); return true; }
        // a raised guard: the hammer crushes it
        if ((o.state === 'block' || o.state === 'blockstun') && I.dist < HAMMER_R - 60 && ready(2) && Math.random() < 0.4) { ai.press('ab', 2); return true; }
        // at mid range: hook them and reel them in
        if (I.dist > 200 && I.dist < FINGER_R - 40 && Math.abs(I.dy) < 180 && ready(1) && Math.random() < 0.35) { ai.press('ab', 1); return true; }
        // reeling right in front of him: the rush
        if (o.isHit() && o.state !== 'down' && I.dist < 170 && ready(0) && Math.random() < 0.55) { ai.press('ab', 0); return true; }
        return false;
      },
    },
    bounce: 2,
    poses: { idle: K.idle, cutin: K.pose1, charge: K.pose3, portrait: K.portrait, victory: K.pose1, runArms: [0.3, -0.2, -0.35, 1.9] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    S,
    /** Stand guard: when he isn't busy, SOVEREIGN sometimes snaps out in front of him and takes a blow (or a shot) on its crossed arms */
    parry(f, h, src, m, px, py) {
      const ready = f.state === 'idle' || f.state === 'run' || f.state === 'land' || f.state === 'block';
      if (!ready || h.chip || !src || src === f) return undefined;
      const proj = h.kind === 'proj', from = proj ? h.x - h.vx * 0.05 : src.x;
      if (U.sign(from - f.x) !== f.facing && Math.abs(from - f.x) > 10) return undefined;
      // it swats shots out of the air half the time, and catches a blow now and then
      if (Math.random() > (proj ? 0.5 : 0.3) * (SL.vsHuman(f) ? 0.4 : 1)) return undefined;
      if (proj) h.dead = true;
      const s = out(f, f.x + f.facing * 30, f.y - 20, S.guard, 60);
      s.pup.snap(S.guard);
      s.a = Math.max(s.a, 0.8);
      s.x = s.tx; s.y = s.ty;
      // it's still his spirit: a little of the blow gets through
      f.hp = Math.max(1, f.hp - Math.max(1, Math.round((h.dmg || 0) * 0.15)));
      f.inv = Math.max(f.inv, 0.12);
      f.vx = -f.facing * 160;
      if (!proj) src.vx = (U.sign(src.x - f.x) || 1) * 320;
      FX.ring(s.x + f.facing * 20, f.y - 90, { r0: 16, r1: 64, life: 0.2, color: SPIRIT, w: 5 });
      if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 160, 'GUARD', SPIRIT_HEX, 24);
      m.hitstop = Math.max(m.hitstop, 0.05);
      Au().play('clang', 0.45);
      return 'block';
    },
    /** SOVEREIGN's own body, while it is out in front of him: a blow that lands there lands on Juko */
    altHurt(f) {
      const s = f.stand;
      return s && s.ext && f.state === 'ability' ? { x: s.x, y: s.y - 68, hw: 24, hh: 58 } : null;
    },
    /** a blow that lands opens the chain */
    onDealHit(f, o, h, dmg, m) {
      if ((f.state === 'ability' || f.state === 'attack') && f.d) f.d.landed = true;
      f.chainT = CHAIN_T;
    },
    onHurt(f, src, h, dmg, m) {
      // hit: the chain drops
      f.chainN = 0; f.chainT = 0;
      if (!f.hitAlt) return;
      // the feedback: a crack of light down the tether, and Juko doubles over from a blow he never took
      const s = stand(f), SJ = s.pup.J, J = f.pup.J;
      FX.arc(SJ.neck.x, SJ.neck.y + 16, J.neck.x, J.neck.y + 14, { color: SPIRIT, w: 3.5, life: 0.22, jag: 0.3 });
      FX.add({ type: 'star', x: SJ.neck.x, y: SJ.neck.y + 20, size: 34, life: 0.16, color: '255,255,255', rot: Math.random() * 6, add: false });
      FX.text(f.x, f.y - 235, 'LINKED!', SPIRIT_HEX, 30);
      s.a = Math.min(s.a, 0.45);
      s.hold = 0;
    },
    decor: {
      back(ctx, pup, J, alpha) {
        const s = pup.fx.stand;
        if (s && s.f && s.f.clock) drawClock(ctx, s.f);
        if (s && !s.front) drawStand(ctx, s);
      },
    },
    overlay(ctx, f) {
      drawTells(ctx, f);
      const s = f.stand;
      if (s && s.front) drawStand(ctx, s);
      drawMenace(ctx, s);
    },
    ambient(f, dt) {
      updateStand(f, dt);
      updateClock(f, dt);
      // the chain: each link adds to his damage, until it drops
      if (f.chainT > 0) f.chainT -= dt;
      if ((f.chainT || 0) <= 0 && f.state !== 'ability' && f.state !== 'attack') f.chainN = 0;
      const slow = SL.vsHuman(f);
      f.dmgMult = (1 + (slow ? 0.02 : CHAIN_K) * Math.min(CHAIN_MAX, f.chainN || 0)) * (slow ? 0.88 : 1);
      f.takeMult = slow ? 1.18 : 1;
      if (f.state !== 'attack') f._airN = 0;
      spikeBounce(f);
      if ((f.state === 'intro' || f.state === 'victory') && Math.random() < dt * 4) menace(f, f.x, f.y - 140, 1);
      // the slow walk toward the foe
      if (f.state === 'run' && f.m.phase === 'fight' && f.opp && U.sign(f.opp.x - f.x) === U.sign(f.vx) && f.distTo() > 320 && Math.random() < dt * 1.6) menace(f, f.x, f.y - 140, 1);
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
