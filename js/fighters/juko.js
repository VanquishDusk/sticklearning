/* =====================================================================
   JUKO — The Unbroken Will (spirit)
   A quiet stickman with a loud coat who never throws a punch himself.
   His spirit, SOVEREIGN, a king with a clock for a crown, does the
   fighting, and it has one strange power with strict rules:
     - THE HOURS: whoever SOVEREIGN hits has a clock wound on them, one
       hour a blow, up to twelve. Leave them alone and it runs back down;
     - STRIKE TWELVE rings that clock: every hour on it is a blow that
       lands again, all at once. A full twelve is a catastrophe;
     - STOPPED TIME spends the hours too: the more there are, the longer
       the world holds still.
   So every combo ends in the same question: ring it now, or stop time?
     - REGA RUSH: a wall of fists, with a war cry;
     - CROWN TOSS: it throws the crown off its own head, and the crown
       brings the foe back with it. In stopped time it breaks up into
       blades that hang in the air;
     - STRIKE A POSE: hit him in the middle of it and SOVEREIGN answers;
       let him finish and the clock winds itself.
   CHAIN: any blow that lands cancels into the next special, his string
   or a jump, and each link adds to his damage until the chain drops.
   SOVEREIGN is TETHERED (it can't stray far from him) and LINKED
   (struck while it's out in front, the blow lands on Juko).
   How it all looks is in juko-art.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, A = SL.JukoArt;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const SPIRIT = '150,170,255';
  const SPIRIT_HEX = '#a9baff';
  const pal = (f) => A.palOf(f);

  // the timings every opponent (and the CPU) can read
  const RUSH_T = 0.1, RUSH_END = 0.62, RUSH_R = 190, RUSH_CREEP = 170; // wind-up, end of the barrage, reach of the wall of fists, how fast it creeps forward
  const CROWN_T = 0.16, CROWN_R = 520, CROWN_V = 1750;  // aim time, how far the crown flies, how fast
  const HAMMER_T = 0.2, HAMMER_R = 380;               // wind-up, farthest from him the twelve can be struck
  const HOUR_DMG = 2.1, TWELVE_DMG = 12;              // what each hour on the clock is worth, and a full one on top
  const TETHER_R = 400;                                // SOVEREIGN can never stray farther than this from him
  const AIM_SLOW = 0.3;                                // the same, against a person
  const STOP_T = 0.35, STOP_DUR = 1.0, STOP_HOUR = 0.06; // the clock (skipped when it's chained), the stopped time, and what each hour adds to it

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
    // one hand on his hip, two fingers of the other to his brow
    idle: P(-0.14, 0.12, 0.55, 2.35, -0.95, 1.75, 0.42, -0.12, -0.26, -0.22),
    idle2: P(-0.1, 0.2, 0.62, 2.28, -0.98, 1.8, 0.4, -0.16, -0.28, -0.2),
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
    portrait: P(-0.1, 0.05, 0.3, 1.9, -0.9, 1.7, 0.1, -0.05, -0.1, -0.05),
    // the poses he strikes
    vA: P(-0.42, 0.62, 0.95, 2.35, -1.95, -0.25, 0.75, -1.15, -0.62, -0.05),
    vB: P(0.42, -0.75, 1.72, 0.0, 2.75, 1.25, 1.0, -1.65, -0.72, -0.05),
    vC: P(-0.3, -0.35, 3.05, 0.12, -1.62, 0.0, -0.12, -0.05, 0.42, -0.9),
    vD: P(0.3, 0.3, -0.75, 2.4, 1.3, 2.35, 0.15, -0.1, -0.95, -0.35),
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
    wind: P(-0.3, -0.1, -0.45, 2.1, 0.9, 1.7, 0.3, -0.7, -0.3, -0.6),
    // ...and its answer to each of his
    vA: P(-0.2, -0.1, 2.35, 1.35, -2.35, -1.35, 0.5, -0.9, -0.5, -0.4),
    vB: P(-0.3, 0.25, 0.75, 2.35, -1.5, -1.6, 0.35, -0.5, -0.55, -0.4),
    vC: P(0.15, -0.2, -1.55, -0.1, 3.0, 0.1, 0.7, -1.2, -0.45, -0.3),
    vD: P(-0.35, 0.1, 1.55, 1.6, -1.55, -1.6, 0.6, -1.2, -0.6, -0.1),
    // both hands over its head, holding something very heavy
    hoist: P(0.1, 0.25, 2.75, 0.2, 2.95, 0.1, 0.4, -0.7, -0.4, -0.6),
    toss: P(0.55, -0.15, 1.75, 0.05, -0.8, 1.2, 0.6, -0.9, -0.55, -0.4),
    // overreached: slumped forward at the end of its tether
    spent: P(0.95, 0.35, 0.6, 0.1, 0.3, 0.2, 0.45, -0.7, -0.4, -0.5),
  };

  // ---------------- the spirit: SOVEREIGN ----------------
  const STAND_DEF = {
    // (bodyless: juko-art.js draws all of it)
    style: { color: SPIRIT_HEX, colorBack: '#7aa3ee', glowRGB: SPIRIT, width: 7.4, outline: 2.8, bodyless: true },
    poses: { idle: S.float },
    trailRGB: SPIRIT,
    decor: {
      mid(ctx, pup, J, alpha) { const x = pup.fx; A.body(ctx, J, { pal: x.pal, a: alpha, t: pup.t, hours: x.hours === undefined ? 12 : x.hours, bare: x.bare, shout: x.shout > 0, eye: x.eye, open: x.open }); },
    },
  };
  function stand(f) {
    if (!f.stand) {
      const pup = new SL.Puppet(STAND_DEF, 1.24);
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
    s.a = U.damp(s.a, want, want > s.a ? 22 : 6, dt);
    s.x = U.damp(s.x, tx, s.hold > 0 ? 26 : 9, dt);
    s.y = U.damp(s.y, ty, s.hold > 0 ? 26 : 9, dt);
    s.eye = Math.max(0, s.eye - dt * 2.2);
    s.pup.fx.eye = s.eye;
    const X = s.pup.fx; X.pal = pal(f); X.hours = hours(f); X.shout = Math.max(0, (X.shout || 0) - dt); X.bare = !!(f.crownAway && !f.crownAway.dead);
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
    SL.drawSil(ctx, J, 'rgb(' + SPIRIT + ')', 34, s.a * 0.2, false);
    s.pup.draw(ctx, { alpha: Math.min(1, s.a * 1.12) });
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
      ctx.fillStyle = pal(s.f).cloth;
      ctx.fillText('ゴ', 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------------- tells: what the whole arena can see coming ----------------
  /** a flickering sight line from SOVEREIGN's hand out to the end of the crown's flight */
  function drawAim(ctx, f, k) {
    const s = f.stand;
    if (!s || k < 0.02) return;
    const dir = f.facing, x0 = f.x + dir * 90, y0 = f.y - 100, a = f.d.aimA || 0, x1 = x0 + Math.cos(a) * dir * (CROWN_R - 60), y1 = y0 + Math.sin(a) * (CROWN_R - 60);
    ctx.save();
    ctx.globalAlpha = k * (0.55 + 0.45 * Math.sin((f.m ? f.m.t : 0) * 60));
    ctx.lineCap = 'round';
    ctx.setLineDash([10, 8]);
    for (const [w, c] of [[4, INK], [2, pal(f).gold]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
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
    const J = f.pup.J, x = J.neck.x - f.facing * 6, y = J.neck.y + 2, R = 92, C = pal(f);
    ctx.save();
    ctx.globalAlpha = c.a;
    A.dial(ctx, x, y, R, c.k * 11.99, { pal: C, a: 0.94 });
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
    const live = (f.state === 'ability' && f.ab && f.ab.id === 'stop' && !c.broken && f.d.charge > 0);
    c.a = U.damp(c.a, live ? 1 : 0, live ? 14 : (c.broken ? 3 : 9), dt);
    if (!live && c.a < 0.02) f.clock = null;
  }
  function drawTells(ctx, f) {
    if (f.state !== 'ability' || !f.ab) return;
    const id = f.ab.id, t = f.st;
    const aim = SL.vsHuman(f) ? AIM_SLOW : CROWN_T;
    if (id === 'crown' && t < aim + 0.05) drawAim(ctx, f, t < aim ? 1 : 1 - (t - aim) * 20);
    else if (id === 'hammer' && t < HAMMER_T + 0.05) drawMark(ctx, f, Math.min(1, t / HAMMER_T));
  }
  /** a few drops of sweat flicked off his head */
  function sweat(f) {
    const J = f.pup.J;
    FX.add({ type: 'glow', x: J.head.x + U.rand(-8, 8), y: J.head.y - 6, vx: U.rand(-90, 90), vy: -U.rand(120, 200), ay: 900, life: 0.4, size: 4, size1: 2, color: '190,225,255' });
  }

  // ---------------- THE HOURS 刻: the clock it winds on whoever it hits ----------------
  // One hour a blow (half an hour for each fist of the rush), up to twelve. After a few seconds without one, it runs back.
  const HOLD = 5;
  const hours = (f) => Math.floor((f.hrs && f.hrs.n) || 0);
  function windOn(f, n) {
    const H = f.hrs || (f.hrs = { n: 0, hold: 0, pop: 0, a: 0 }), was = Math.floor(H.n);
    H.n = Math.min(12, H.n + n); H.hold = HOLD;
    if (Math.floor(H.n) > was) {
      H.pop = 1;
      Au().play('tick', 0.8 + H.n * 0.05);
      if (H.n >= 12) { Au().play('bell', 0.9); if (!SL.Settings.get('hideCallouts')) FX.text(f.opp.x, f.opp.y - 215, 'TWELVE!', pal(f).gold, 30); }
    }
  }
  /** take every hour off the clock */
  function spend(f) { const n = hours(f); if (f.hrs) { f.hrs.n = 0; f.hrs.hold = 0; } return n; }
  function updateHours(f, dt) {
    const H = f.hrs; if (!H) return;
    if (!(f.m.timeStop && f.m.timeStop.f === f)) { H.hold -= dt; if (H.hold <= 0 && H.n > 0) H.n = Math.max(0, H.n - dt * 1.8); }
    H.pop = Math.max(0, H.pop - dt * 6);
    H.a = U.damp(H.a, H.n >= 0.5 && f.opp && f.opp.hp > 0 ? 1 : 0, 12, dt);
  }
  function drawHours(ctx, f) {
    const H = f.hrs, o = f.opp; if (!H || H.a < 0.03 || !o || f.m.phase !== 'fight') return;
    const c = o.center(); ctx.save(); A.dial(ctx, c.x, Math.min(o.y - 172, c.y - 110), 17, Math.floor(H.n), { pal: pal(f), a: H.a, pop: H.pop, t: f.m.t }); ctx.restore();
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
    if (id === 'crown') pick = ready(0) ? 0 : -2;
    else if (id === 'rush') pick = air && ready(2) ? 2 : ready(4) && Math.random() < 0.3 ? 4 : -1;
    else if (id === 'hammer') pick = near && ready(0) ? 0 : -2;
    if (id === 'rush' && hours(f) >= 7 && ready(2) && !SL.vsHuman(f)) pick = 2; // the clock's nearly full: ring it
    else if (id === 'guard') pick = ready(2) ? 2 : ready(0) ? 0 : -1;
    if (pick >= 0) f.buf = { a: 'ab', i: pick, t: 0.1 };
    else if (pick === -2 && near) f.buf = { a: 'atk', t: 0.1 };
  }

  // ---------------- the rush: a blur of spirit fists ----------------
  class Fists {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.list = []; this.dead = false; this.t = 0; this.life = 99; }
    spawn(x, y, dir, spread) {
      this.list.push({ x: x + U.rand(-spread, spread) * 0.8, y: y + U.rand(-spread, spread) * 1.15, dir, t: 0, r: U.rand(12, 20), a: U.rand(-0.3, 0.3) });
    }
    update(dt) {
      this.t += dt;
      for (let i = this.list.length - 1; i >= 0; i--) { this.list[i].t += dt; if (this.list[i].t > 0.11) this.list.splice(i, 1); }
      if (this.t > this.life && !this.list.length) this.dead = true;
    }
    draw(ctx) {
      const C = pal(this.f);
      for (const q of this.list) { const k = q.t / 0.11; ctx.globalAlpha = 1 - k * k; A.fist(ctx, q.x + (k * 46 - 20) * q.dir, q.y, q.r * (0.8 + 0.3 * k), q.dir, q.a, C, 4.4); }
      ctx.globalAlpha = 1;
    }
  }
  function fists(f, m) {
    if (!f.d.fists || f.d.fists.dead) f.d.fists = m.addEnt(new Fists(f));
    f.d.fists.life = f.d.fists.t + 0.3;
    return f.d.fists;
  }
  /** one frame of a punch rush from the spirit toward (x, y) */
  function rushFrame(f, m, x, y, spread) {
    const s = stand(f), F = fists(f, m);
    const dir = U.sign(x - s.x) || f.facing;
    for (let i = 0; i < 2; i++) F.spawn(x, y, dir, spread || 30);
    if (!f._cry || f._cry.dead) f._cry = m.addEnt(new A.Cry(f, dir));
    f._cry.feed(x, y); s.pup.fx.shout = 0.15;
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
    crown(ctx, s) {
      ctx.lineWidth = 0.09 * s;
      ctx.beginPath(); ctx.arc(0, 0, 0.2 * s, 0, TAU); ctx.stroke();
      for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * TAU / 8); A.hand(ctx, 0.24 * s, (i % 2 ? 0.38 : 0.48) * s, 0.06 * s); ctx.fill(); ctx.restore(); }
    },
    pose(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      ctx.beginPath(); ctx.arc(0.02 * s, -0.27 * s, 0.1 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -0.14 * s); ctx.lineTo(-0.05 * s, 0.12 * s); ctx.lineTo(0.2 * s, 0.22 * s); ctx.lineTo(0.12 * s, 0.44 * s); ctx.moveTo(-0.05 * s, 0.12 * s); ctx.lineTo(-0.26 * s, 0.44 * s); ctx.moveTo(-0.42 * s, -0.22 * s); ctx.lineTo(-0.22 * s, 0.02 * s); ctx.lineTo(0, -0.12 * s); ctx.lineTo(0.26 * s, -0.08 * s); ctx.lineTo(0.3 * s, -0.4 * s); ctx.stroke();
    },
    hammer(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.arc(0, 0.16 * s, 0.24 * s, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0.16 * s); ctx.lineTo(0, 0); ctx.stroke();
      for (const x of [-0.12, 0.12]) { ctx.beginPath(); ctx.arc(x * s, -0.28 * s, 0.12 * s, 0, TAU); ctx.fill(); }
    },
    stop(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.arc(0, 0, 0.36 * s, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -0.24 * s); ctx.moveTo(0, 0); ctx.lineTo(0.16 * s, 0.08 * s); ctx.stroke();
    },
    hour(ctx, s) { // the tower
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.moveTo(-0.2 * s, 0.42 * s); ctx.lineTo(-0.2 * s, -0.16 * s); ctx.lineTo(0, -0.46 * s); ctx.lineTo(0.2 * s, -0.16 * s); ctx.lineTo(0.2 * s, 0.42 * s); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 0.1 * s, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-0.3 * s, 0.42 * s); ctx.lineTo(0.3 * s, 0.42 * s); ctx.stroke();
    },
  };

  // ---------------- abilities ----------------
  const busy = (o) => o.state === 'attack' || o.state === 'ability' || o.state === 'ult' || o.state === 'dash';
  const standing = (o) => o.onGround && o.state !== 'down' && o.state !== 'getup' && o.state !== 'launched';
  const inAir = (o) => !o.onGround && o.state !== 'down' && o.state !== 'getup';
  const abilities = [
    {
      id: 'rush', name: 'Rega Rush', cd: 4,
      desc: 'SOVEREIGN fills the space ahead with fists, bellowing REGA REGA REGA (they hold a foe in the air too), then a straight that launches. Light hits can\'t stop it. Winds the clock fast. Chains.',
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
            f.hitbox({ ox: 112, oy: air ? -50 : -80, hw: 80, hh: 70, life: 0.05, dmg: 3, hrs: 0.5, kb: air || !o.onGround ? [50, -330] : [50, -10], stun: 0.28, noCombo: true, clash: false, onHit(tg, res) { if (res === 'hit') d.conf = f.st; } });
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
          if (f._cry && !f._cry.dead) f._cry.say('REGA!!', s.x + f.facing * 110, s.y - 190, 62, true);
          m.cam.shake(9);
          Au().play('heavy', 1);
        }
        // nothing landed at all: it hangs there, overreached, for a moment
        if (d.conf === undefined && !d.landed && t > RUSH_END + 0.1) { outFront(f, 108, 6, S.spent, 12); f.pose(K.lean, 10); return t >= RUSH_END + 0.42; }
        return t >= RUSH_END + 0.26;
      },
    },
    {
      id: 'crown', name: 'Crown Toss', cd: 3.5,
      desc: 'SOVEREIGN throws the crown off its own head. It catches the foe and comes back with them, reeling (two hours). In stopped time it breaks into five blades that hang in the air until time resumes. Works in the air. Chains.',
      icon: ICONS.crown,
      ai: { range: [190, CROWN_R - 40], w: 1.5, cond: (f, o, d, dy) => Math.abs(dy) < 200 && !(busy(o) && d < 280) },
      warn: { t: CROWN_T, range: CROWN_R + 60, block: true, jump: true },
      start(f) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.1; }
        const c = f.opp.center(), dx = Math.abs(c.x - f.x) || 1, dy = c.y - (f.y - 90);
        f.d.aimA = U.clamp(Math.atan2(dy, dx), -0.6, 0.6);
        Au().play('charge', 0.25);
      },
      cancel(f) { f.grav = 1; },
      update(f, t, dt, m) {
        // against a person it takes aim for longer
        const aim = SL.vsHuman(f) ? AIM_SLOW : CROWN_T, d = f.d;
        if (chain(f, aim + 0.05)) return false;
        f.pose(t < aim ? K.summon : K.vB, 26);
        const s = outFront(f, 46, -8, t < aim - 0.04 ? S.wind : S.toss, 36);
        if (f.at(0.06)) stand(f).eye = 0.7;
        if (f.at(aim)) {
          const dir = f.facing, x0 = f.x + dir * 90, y0 = f.y - 100, a = d.aimA || 0;
          Au().play('whirr', 0.8); Au().play('whoosh', 1);
          // time's stopped: it comes apart, and the pieces wait
          if (m.timeStop && m.timeStop.f === f) { const g = m.addEnt(new Blades(f, f.opp, x0, y0)); f.crownAway = g; return false; }
          f.crownAway = f.proj({
            x: x0, y: y0, vx: dir * Math.cos(a) * CROWN_V, vy: Math.sin(a) * CROWN_V, r: 24, life: (CROWN_R - 70) / CROWN_V, dmg: 11, hrs: 2, kb: [0, 0], stun: 0.7, clashable: false, element: 'spirit',
            onHit(p, o, res, m) {
              if (res !== 'hit') return;
              d.hooked = o;
              f.crownAway = m.addEnt(new Return(f, p.x, p.y, o.def.boss ? null : o));
            },
            onDie(p, m, why) { if (why !== 'hit' || !d.hooked) f.crownAway = m.addEnt(new Return(f, p.x, p.y, null)); },
            render(ctx, p) { smear(ctx, p.x, p.y, p.vx, p.vy, pal(f)); A.crown(ctx, p.x, p.y, 21, p.t * 34 * dir, 12, pal(f)); },
          });
        }
        return t >= aim + 0.3;
      },
    },
    {
      id: 'hammer', name: 'Strike Twelve', cd: 5,
      desc: 'SOVEREIGN appears over the foe and brings both fists down on the clock it has wound on them: every hour lands again at once, and a full twelve is far worse. In the air it spikes them so they bounce. Crushes a guard. Chains.',
      icon: ICONS.hammer,
      ai: { range: [0, HAMMER_R - 20], w: 1.2, cond: (f, o, d, dy) => inAir(o) || o.state === 'block' || o.state === 'blockstun' || (o.isHit() && hours(f) >= 4) || hours(f) >= 9 },
      warn: { t: HAMMER_T, range: HAMMER_R + 40, block: true },
      start(f) { f.vx = 0; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.12; } Au().play('charge', 0.3); stand(f).eye = 1; },
      cancel(f) { f.grav = 1; },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d;
        if (chain(f, HAMMER_T + 0.06)) return false;
        f.pose(K.vC, 24);
        // it rises over the foe (as far as its tether lets it)
        const c = o.center(), gx = f.x + U.clamp(c.x - f.x, -HAMMER_R, HAMMER_R);
        if (t < HAMMER_T) { out(f, gx - f.facing * 20, Math.min(c.y - 78, f.y - 60), S.hoist, 30); return false; }
        if (f.at(HAMMER_T)) {
          const airborne = !o.onGround, n = hours(f), full = n >= 12;
          d.air = airborne;
          m.addHitbox({ owner: f, x: gx, y: c.y - 10, hw: 70, hh: 80, life: 0.07, toll: true, dmg: (airborne ? 13 : 11) + n * HOUR_DMG + (full ? TWELVE_DMG : 0), kb: airborne ? [60, 1650] : [30 + n * 14, -640 - n * 16], launch: true, heavy: true, guardBreak: true, stun: 0.5, element: 'spirit', clash: false, kbDir: U.sign(o.x - f.x) || f.facing,
            onHit(tg, res) {
              if (res === 'hit' && airborne) spiked(tg);
              if (res !== 'hit' || !n) return;
              spend(f); toll(f, tg, n, m);
            } });
          FX.add({ type: 'star', x: gx, y: c.y - 30, size: 56, life: 0.15, color: '255,255,255', rot: 0, add: false });
          m.cam.shake(10);
          Au().play('heavy', 1.1);
        }
        out(f, gx - f.facing * 10, Math.min(c.y - 40, f.y - 40), S.slam, 40);
        return t >= HAMMER_T + 0.3;
      },
    },
    {
      id: 'guard', name: 'Strike a Pose', cd: 6,
      desc: 'He stops, and he poses. A blow or a shot that comes in during it is caught, and SOVEREIGN answers with an uppercut (or throws the shot back). If nobody dares, the clock winds itself on three hours. Chains.',
      icon: ICONS.pose,
      ai: { stance: true, range: [0, 260], w: 0.35, cond: () => false },
      start(f) { f.vx = 0; f.d.open = true; f._vN = ((f._vN || 0) + 1 + Math.floor(Math.random() * 3)) % 4; f.d.v = ['vA', 'vB', 'vC', 'vD'][f._vN]; Au().play('whoosh', 0.6); menace(f, f.x, f.y - 120, 2); },
      update(f, t, dt, m) {
        const d = f.d;
        if (chain(f, 0.12)) return false;
        if (d.cT === undefined) {
          f.pose(K[d.v], 30);
          out(f, f.x - f.facing * 34, f.y - 30, S[d.v], 30, false);
          if (t >= 0.5 && d.open) {
            d.open = false;
            // nobody dared
            windOn(f, 3); f.hrs.hold = HOLD + 1;
            A.shift(m, { c: 'rose', f, x: f.x, y: f.y - 90, dur: 0.45 });
            menace(f, f.x, f.y - 150, 4); stand(f).eye = 1; Au().play('taiko', 0.8); f.d.landed = true;
          }
          return t >= 0.78;
        }
        f.pose(K.vB, 26);
        const k = t - d.cT;
        outFront(f, 80, -6, k < 0.2 ? S.upper : S.float, 40);
        return k >= 0.42;
      },
      onHitTaken(f, h, src, m) {
        const d = f.d;
        if (!d.open || d.cT !== undefined) return undefined;
        const s = stand(f);
        if (h.kind === 'proj') {
          h.dead = true;
          const dir = U.sign(src.x - f.x) || f.facing, x0 = f.x + dir * 70, y0 = f.y - 95;
          const dmg = Math.max(14, Math.round((h.dmg || 10) * 1.3));
          s.pup.snap(S.toss);
          f.proj({
            x: x0, y: y0, vx: dir * 2000, vy: 0, r: 12, life: 0.7, dmg, kb: [420, -260], stun: 0.45, clashable: false, element: 'spirit',
            render(ctx, p) { smear(ctx, p.x, p.y, p.vx, 0, pal(f)); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, TAU); ctx.fill(); ctx.fillStyle = pal(f).white; ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, TAU); ctx.fill(); },
          });
          FX.text(f.x, f.y - 190, 'CAUGHT!', '#ffffff', 32);
          FX.ring(x0, y0, { r0: 30, r1: 4, life: 0.2, color: SPIRIT, w: 4 });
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
        f.hitbox({ ox: 90, oy: -85, hw: 70, hh: 70, life: 0.08, dmg: 24, hrs: 3, kb: [90, -980], launch: true, unblockable: true, clash: false });
        FX.add({ type: 'star', x: f.x + f.facing * 100, y: f.y - 90, size: 60, life: 0.15, color: '255,255,255', rot: 0, add: false });
        FX.text(f.x, f.y - 190, 'MIND THE COAT.', '#ffffff', 32);
        A.shift(m, { c: 'mint', f, x: f.x + f.facing * 80, y: f.y - 90, dur: 0.4 });
        m.hitstop = Math.max(m.hitstop, 0.1);
        m.cam.shake(10);
        Au().play('heavy', 1.1);
        return null;
      },
      cancel(f) { f.d.open = false; },
    },
    {
      id: 'stop', name: 'Stopped Time', cd: 15,
      desc: 'A clock swells behind him (hit him before it strikes twelve to break it). Chained from a blow that lands, time stops at once. He is free for a second, and longer for every hour he has wound on the foe: everything he lands hits all at once when time resumes.',
      icon: ICONS.stop,
      ai: { setup: true, range: [0, 300], w: 0.6, ground: false, cond: (f, o, d) => d < 260 && (SL.vsHuman(f) ? !o.isHit() : o.isHit() || !busy(o)) },
      warn: { t: STOP_T, range: 420, interrupt: true },
      start(f, m) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.1; }
        // against a person he always has to wind the clock, and it takes longer
        f.d.fast = !!f.chained && !SL.vsHuman(f); f.d.wind = SL.vsHuman(f) ? 0.7 : STOP_T;
        f.d.charge = f.d.fast ? 0 : 0.001;
        f.clock = { a: 0, k: 0, broken: false };
        Au().play('charge', 0.5);
      },
      update(f, t, dt, m) {
        const d = f.d, c = f.clock;
        if (!d.fast && t < d.wind) {
          d.charge = Math.max(0.001, t / d.wind);
          if (c) c.k = U.ease.inOut(d.charge);
          f.pose(K.vC, 12);
          out(f, f.x - f.facing * 40, f.y - 34, S.vC, 14, false);
          m.gradeT.sat = d.charge * 0.6;
          const tk = Math.floor(d.charge * 6);
          if (tk !== d.tk) { d.tk = tk; Au().play('tick', 0.7 + d.charge * 0.6); }
          return false;
        }
        d.charge = 0;
        stand(f).eye = 1;
        const n = spend(f);
        m.startTimeStop(f, STOP_DUR + n * STOP_HOUR);
        const TS = m.timeStop;
        skyStop(f, m, () => m.timeStop === TS && m.phase === 'fight', () => 1 - TS.t / TS.dur);
        menace(f, f.x, f.y - 140, 4);
        FX.text(f.x, f.y - 230, 'NOT YET.', '#ffffff', 38);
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
            for (let i = 0; i < 14; i++) FX.add({ type: 'shard', x: J.neck.x + U.rand(-90, 90), y: J.neck.y + U.rand(-80, 80), vx: U.rand(-260, 260), vy: U.rand(-320, 60), ay: 900, rot: Math.random() * 6, vr: U.rand(-9, 9), life: U.rand(0.5, 0.8), size: U.rand(7, 12), fill: '#fff6dc', alpha: 0.9 });
          }
          FX.text(f.x, f.y - 240, 'BROKEN!', '#ffffff', 34);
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
  /** the clock strikes: a ring for every hour, going out from the foe */
  function toll(f, o, n, m) {
    const c = o.center(), C = pal(f), full = n >= 12;
    m.addEnt(new Toll(f, c.x, c.y, n));
    Au().play(full ? 'gong' : 'bell', 0.8 + n * 0.04); if (full) Au().play('boom', 0.8);
    if (!SL.Settings.get('hideCallouts')) FX.text(o.x, o.y - 205, full ? 'MIDNIGHT!' : n + (n > 1 ? ' HOURS!' : ' HOUR!'), full ? C.gold : '#ffffff', full ? 50 : 28 + n);
    if (n >= 7) { A.shift(m, { c: full ? 'gold' : 'sky', f, x: c.x, y: c.y, dur: full ? 0.6 : 0.35 }); m.hitstop = Math.max(m.hitstop, full ? 0.16 : 0.1); m.cam.shake(full ? 22 : 13); }
    menace(f, c.x, c.y - 60, Math.ceil(n / 3));
  }
  class Toll {
    constructor(f, x, y, n) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.y = y; this.n = n; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 0.6) this.dead = true; }
    draw(ctx) { // as many blades as there were hours, thrown out of a dial that bursts
      const k = this.t / 0.6, C = pal(this.f), e = U.ease.out(k); ctx.save(); ctx.translate(this.x, this.y); ctx.globalAlpha = 1 - k * k; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
      ctx.lineWidth = 11 * (1 - k) + 2; ctx.beginPath(); ctx.arc(0, 0, 30 + e * 120, 0, TAU); ctx.stroke(); ctx.strokeStyle = C.gold; ctx.lineWidth = 7 * (1 - k) + 0.5; ctx.stroke(); ctx.strokeStyle = INK;
      for (let i = 0; i < this.n; i++) { ctx.save(); ctx.rotate(-Math.PI / 2 + i * TAU / 12); A.hand(ctx, 26 + e * 120, 78 + e * 190, 9 * (1 - k * 0.6)); ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = i % 3 ? C.gold : C.cloth; ctx.fill(); ctx.restore(); }
      ctx.restore();
    }
  }
  /** a streak behind something thrown hard */
  function smear(ctx, x, y, vx, vy, C) {
    const L = Math.hypot(vx, vy) || 1, ux = vx / L, uy = vy / L; ctx.save(); ctx.lineCap = 'round';
    for (const [o, l, w] of [[-13, 88, 4], [0, 122, 7], [13, 80, 4]]) for (const [c, q] of [[INK, w + 3], [C.gold, w]]) { ctx.strokeStyle = c; ctx.lineWidth = q; ctx.beginPath(); ctx.moveTo(x - uy * o - ux * 14, y + ux * o - uy * 14); ctx.lineTo(x - uy * o - ux * l, y + ux * o - uy * l); ctx.stroke(); }
    ctx.restore();
  }
  /** the crown on its way back to SOVEREIGN's head, with whoever it caught */
  class Return {
    constructor(f, x, y, o) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = o; this.x = x; this.y = y; this.t = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = this.o, s = stand(f), hx = s.pup.J.head.x, hy = s.pup.J.head.y;
      if (o && this.t < 0.3 && o.state !== 'ko' && o.isHit() && f.state !== 'hurt' && f.state !== 'launched') {
        const dir = U.sign(o.x - f.x) || f.facing, tx = U.clamp(f.x + dir * 95, 40, m.arena.width - 40);
        o.x = U.damp(o.x, tx, 16, dt);
        o.vx = 0;
        // in the air, it brings them back level with him
        if (!o.onGround) { o.y = U.damp(o.y, Math.min(-10, f.y), 10, dt); o.vy = Math.min(o.vy, 60); }
        const c = o.center(); this.x = c.x; this.y = c.y; return;
      }
      this.o = null;
      this.x = U.damp(this.x, hx, 13, dt); this.y = U.damp(this.y, hy, 13, dt);
      if (Math.hypot(this.x - hx, this.y - hy) < 22 || this.t > 0.9) { this.dead = true; if (s.a > 0.3) { Au().play('ching', 0.35); FX.ring(hx, hy, { r0: 26, r1: 6, life: 0.15, color: SPIRIT, w: 3 }); } }
    }
    draw(ctx) { A.crown(ctx, this.x, this.y, this.o ? 34 : 21, -this.t * 30 * this.f.facing, 12, pal(this.f)); }
  }
  /** the crown in stopped time: five of its blades, hung in the air round the foe, waiting */
  class Blades {
    constructor(f, o, x, y) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = o; this.t = 0; this.go = 0; this.dead = false; const c = o.center(), a0 = Math.atan2(y - c.y, x - c.x); this.c = c;
      this.L = [-0.9, -0.45, 0, 0.45, 0.9].map((q) => { const a = a0 + q - 0.25 * U.sign(x - c.x); return { x0: x, y0: y, x: c.x + Math.cos(a) * 118, y: Math.min(-14, c.y + Math.sin(a) * 118), a: 0 }; });
      for (const b of this.L) { b.a = Math.atan2(c.y - b.y, c.x - b.x); o.tsQ.push({ dmg: 4, x: c.x - Math.cos(b.a) * 24, y: c.y - Math.sin(b.a) * 30, kx: 200 }); }
    }
    update(dt, m) { this.t += dt; if (!(m.timeStop && m.timeStop.f === this.f)) { this.go += dt; if (this.go > 0.09) this.dead = true; } }
    draw(ctx) {
      const C = pal(this.f), k = U.ease.out(Math.min(1, this.t / 0.16)), g = this.go / 0.09; ctx.save(); ctx.strokeStyle = INK; ctx.lineJoin = 'round';
      for (const b of this.L) { const x = U.lerp(U.lerp(b.x0, b.x, k), this.c.x, g), y = U.lerp(U.lerp(b.y0, b.y, k), this.c.y, g); ctx.save(); ctx.translate(x, y); ctx.rotate(b.a + (1 - k) * 9); A.hand(ctx, -30, 34, 8); ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore(); }
      ctx.restore();
    }
  }
  /** the sky while time is stopped: another colour, and a clock across all of it */
  function skyStop(f, m, until, left) {
    let k = 1;
    return A.shift(m, { c: 'stopped', f, x: () => m.cam.x, y: () => m.cam.y, force: true, until, clock(ctx, q) { if (until()) k = left(); A.skyClock(ctx, m.cam.x, m.cam.y - 10, 300 / Math.max(0.6, m.cam.z || 1), k, q.k * 0.75, pal(f)); } });
  }

  // ---------------- ultimate: Midnight ----------------
  class Tower {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.f = c.f; this.dead = false; }
    update() {}
    draw(ctx) { const d = this.c.d; if (d.ty === undefined || d.go) return; ctx.save(); ctx.translate(d.tx, d.ty); A.tower(ctx, 1, pal(this.f)); ctx.restore(); if (d.q) drawStand(ctx, stand(this.f)); }
  }
  const ultimate = {
    name: 'Midnight',
    kanji: '時間停止',
    desc: 'Time stops. Juko takes his time walking over, SOVEREIGN beats the foe black and blue, and then it goes and fetches a clock tower. When time resumes, all of it lands at once. Once per match.',
    icon: ICONS.hour,
    start(c, m) {
      c.d = { last: 0, n: 0 };
      if (c.f.hrs) c.f.hrs.n = 0;
      m.timeStop = { f: c.f, t: 0, dur: 99 };
      m.gradeT.sat = 1;
      m.addEnt(new SL.TimeSphere(c.f, true));
      m.addEnt(new Tower(c));
      skyStop(c.f, m, () => !c.d.go && m.cine === c, () => Math.min(1, c.t / 5.2));
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      Au().play('timestop', 1.2);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const dir = U.sign(o.x - f.x) || f.facing;
      if (!d.turn) f.facing = dir;
      // the foe hangs wherever they were when time stopped
      if (t < 0.6) { f.pose(K.vC, 12); out(f, f.x - dir * 50, f.y - 30, S.vC, 14, false); m.focus = { x: f.x, y: -120, z: 1.35, k: 5 }; return false; }
      // the walk
      const gap = Math.abs(o.x - f.x);
      if (!d.rushT && t < 2.2 && (gap > 125 || t < 1.3)) {
        if (gap > 125) f.x += dir * Math.min((180 + gap * 0.5) * dt, gap - 125);
        f.pose(Math.floor(t * 3) % 2 ? K.walkA : K.walkB, 8);
        out(f, f.x - dir * 48, f.y - 26, S.guard, 8, false);
        if (Math.floor(t * 1.6) !== d.tk) { d.tk = Math.floor(t * 1.6); Au().play('tick', 1.2); }
        if (Math.random() < dt * 7) menace(f, f.x, f.y - 140, 1);
        m.focus = { x: (f.x + o.x) / 2, y: -110, z: 1.12, k: 3 };
        return false;
      }
      if (!d.rushT) { d.rushT = t; Au().play('whoosh', 1); }
      const rt = t - d.rushT;
      // every fist it has
      if (rt < 1.25) {
        f.pose(K.vB, 14);
        const side = Math.floor(rt * 2.4) % 2 ? -1 : 1;
        const s = out(f, o.x - dir * 90 * side, o.y - 20, null);
        s.front = true;
        s.pup.place(s.x, s.y, dir * side, false);
        rushFrame(f, m, o.x - dir * 24 * side, o.y - 75, 50);
        if (rt - d.last >= 0.045) {
          d.last = rt;
          d.n++;
          o.tsQ.push({ dmg: 0, x: o.x + U.rand(-28, 28), y: o.y - U.rand(20, 120), kx: 0 });
          m.ultHit(c, 0, { stop: 0, shake: 3, sfx: 'punch' });
        }
        m.focus = { x: (f.x + o.x) / 2, y: -115, z: 1.3, k: 5 };
        return false;
      }
      // it's gone to get something
      if (rt < 2.05) {
        f.pose(K.pose3, 8);
        if (d.ty === undefined) { d.tx = o.x; d.ty = -1500; Au().play('whoosh', 1.2); }
        const k = U.clamp((rt - 1.35) / 0.42, 0, 1), top = o.y - 158;
        d.ty = U.lerp(-1500, top, U.ease.in(k));
        d.q = true;
        const s = out(f, d.tx, d.ty - 372, S.slam, 40); s.x = d.tx; s.tx = d.tx; s.y = s.ty = d.ty - 372; s.pup.snap(S.slam); s.pup.place(s.x, s.y, dir, false); s.pup.update(0);
        if (k >= 1 && !d.stopT) { d.stopT = t; m.cam.shake(12); Au().play('tick', 2); Au().play('taiko', 1); menace(f, o.x, o.y - 300, 5); }
        m.focus = { x: (f.x + o.x) / 2, y: -330, z: 0.62, k: 6 };
        return false;
      }
      // he turns his back on it, and fixes his cuffs
      if (rt < 3.0) {
        d.turn = true; f.facing = -dir;
        const s = out(f, d.tx, d.ty - 372, S.slam, 40); s.x = s.tx = d.tx; s.y = s.ty = d.ty - 372;
        if (rt < 2.55) { f.x -= dir * 95 * dt; f.pose(Math.floor(t * 4) % 2 ? K.walkA : K.walkB, 9); }
        else { f.pose(K.vA, 14); if (!d.say) { d.say = true; FX.text(f.x, f.y - 190, 'MIDNIGHT.', '#ffffff', 40); Au().play('tick', 1.6); } }
        m.focus = { x: (f.x + o.x) / 2, y: -315, z: 0.65, k: 4 };
        return false;
      }
      if (!d.go) {
        d.go = true;
        d.goT = t;
        m.timeStop = null;
        m.gradeT.sat = 0;
        m.gradeT.dark = 0;
        m.addEnt(new SL.TimeSphere(f, false));
        A.shift(m, { c: 'gold', f, x: d.tx, y: -90, dur: 0.8, force: true });
        m.addEnt(new A.Rubble(d.tx, dir));
        m.addEnt(new Toll(f, d.tx, -90, 12));
        Au().play('timeresume', 1.3); Au().play('gong', 1.3); Au().play('boom', 1.2); Au().play('crumble', 1);
        const n = o.tsQ.length, c2 = o.center();
        o.tsQ = [];
        for (let i = 0; i < 14; i++) FX.add({ type: 'star', x: c2.x + U.rand(-60, 60), y: c2.y + U.rand(-70, 70), size: 36, life: 0.2, color: '255,255,255', rot: Math.random() * 6, add: false });
        FX.decal(d.tx, 0, 120, 'crack', 6); FX.ring(d.tx, 0, { r0: 30, r1: 330, life: 0.45, color: '255,246,220', w: 10, flat: 0.3 });
        const s = stand(f); s.hold = 0;
        // no more damage than any other ultimate
        m.ultFinish(c, 158, dir * 1050, -820);
        m.impact(c2.x, c2.y, 0.14);
        FX.text(o.x, o.y - 310, n + ' HITS AND A TOWER!', '#ffffff', 38);
      }
      f.pose(K.vD, 8);
      m.focus = { x: (f.x + o.x) / 2, y: -140, z: 0.85, k: 3 };
      return t > d.goT + 1.3;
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
      keys: [[0, K.idle], [0.05, K.vB, U.ease.out], [0.22, K.vB]],
      hits: [{ t: 0.05, life: 0.06, ox: 84, oy: -82, hw: 66, hh: 48, dmg: 11, kb: [140, -30], stun: 0.34 }],
      fx: standHit(S.punchA),
    },
    {
      dur: 0.22, cancel: 0.1, lunge: 70,
      keys: [[0, K.vB], [0.05, K.vD, U.ease.out], [0.22, K.vD]],
      hits: [{ t: 0.05, life: 0.06, ox: 88, oy: -80, hw: 66, hh: 50, dmg: 12, kb: [150, -30], stun: 0.36 }],
      fx: standHit(S.punchB, 72, 'handB'),
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 80,
      keys: [[0, K.vD], [0.06, K.vA, U.ease.out], [0.3, K.vA]],
      hits: [{ t: 0.07, life: 0.06, ox: 94, oy: -84, hw: 70, hh: 54, dmg: 14, kb: [200, -40], stun: 0.4 }],
      fx: standHit(S.punchDn, 80),
    },
    {
      // the rising blow: up close and straight up, so he can jump right after them
      dur: 0.42, cancel: 0.2, lunge: 60,
      keys: [[0, K.vA], [0.08, K.vC, U.ease.out], [0.3, K.vC], [0.42, K.idle]],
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

  const introKeys = [[0, K.vD], [0.4, K.vD], [0.62, K.vB, U.ease.out], [1.4, K.vB]];
  /** the card that says what stands behind him, out for as long as he's posing */
  class Card {
    constructor(f) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.t = 0; this.k = 0; this.dead = false; this.pup = new SL.Puppet(STAND_DEF, 1.9); this.pup.snap(S.guard); this.pup.fx = { pal: pal(f), hours: 12 }; }
    update(dt) { this.t += dt; const on = this.t < 1.6 && this.f.state === 'intro'; this.k = on ? Math.min(1, this.k + dt * 3.4) : Math.max(0, this.k - dt * 5); this.pup.place(-140, 170, 1, false); this.pup.update(dt); if (!on && !this.k) this.dead = true; }
    draw(ctx) { if (this.k < 0.02) return; ctx.save(); ctx.translate(this.f.x + this.f.facing * 262, this.f.y - 168); ctx.scale(0.82, 0.82); A.card(ctx, this.k, pal(this.f), (g) => this.pup.draw(g)); ctx.restore(); }
  }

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
    bio: 'Says almost nothing, and dresses as if he said it anyway. Never throws a punch himself. Behind him stands SOVEREIGN, a king with a clock for a crown: whoever it hits has a clock wound on them, an hour a blow, and when he likes he can have it strike. Or he can spend the hours another way, and make the whole world hold still. It can\'t stray more than a few steps from him, and whatever hurts it hurts him.',
    style: { color: '#2b3a73', colorBack: '#1d2752', glowRGB: SPIRIT, width: 6.2 },
    colors: { main: '#3a4fa0', light: '#cfdcff', dark: '#1d2752' },
    stats: { hp: 1130, speed: 540, jump: 1080, toughness: 0.95 },
    dash: { speed: 1300, dur: 0.2, cd: 0.45, air: 1 },
    ai: {
      range: [80, 200], abilityRate: 1.0, retreat: 0.15, counter: 3, antiProj: 3,
      poke: [90, 175], dashRate: 1.2,
      // a string that lands is the cue: it cancels straight into the rush
      ender: 0, enderRate: 0.85,
      think(ai, f, o, I) {
        const ready = (i) => f.cds[i] <= 0 && f.abilityOK(i), soft = SL.vsHuman(f);
        // stopped time: walk up and empty the string into them
        if (f.m.timeStop && f.m.timeStop.f === f) {
          if (ready(1) && Math.random() < 0.3) { ai.press('ab', 1); return true; }
          if (I.dist < 150) { ai.melee(1.2); return true; }
          ai.mx = I.dir; ai.moveT = 0.2; return true;
        }
        // the clock's nearly full: ring it
        if (hours(f) >= (soft ? 10 : 8) && I.dist < HAMMER_R - 60 && ready(2) && Math.random() < (soft ? 0.15 : 0.45)) { ai.press('ab', 2); return true; }
        // nobody near: strike a pose
        if (I.dist > 460 && !busy(o) && hours(f) < 9 && ready(3) && Math.random() < (soft ? 0.02 : 0.05)) { ai.press('ab', 3); return true; }
        // in the air within reach: bring the fists down
        if (!o.onGround && o.state === 'launched' && I.dist < HAMMER_R - 40 && ready(2) && Math.random() < 0.5) { ai.press('ab', 2); return true; }
        // a raised guard: the hammer crushes it
        if ((o.state === 'block' || o.state === 'blockstun') && I.dist < HAMMER_R - 60 && ready(2) && Math.random() < 0.4) { ai.press('ab', 2); return true; }
        // at mid range: the crown goes and gets them
        if (I.dist > 200 && I.dist < CROWN_R - 60 && Math.abs(I.dy) < 180 && ready(1) && Math.random() < 0.35) { ai.press('ab', 1); return true; }
        // reeling right in front of him: the rush
        if (o.isHit() && o.state !== 'down' && I.dist < 170 && ready(0) && Math.random() < 0.55) { ai.press('ab', 0); return true; }
        return false;
      },
    },
    bounce: 2,
    poses: { idle: K.idle, cutin: K.vA, charge: K.pose3, portrait: K.portrait, victory: K.vA, runArms: [0.3, -0.2, -0.95, 1.75] },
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
      if (Math.random() > (proj ? 0.34 : 0.13) * (SL.vsHuman(f) ? 0.5 : 1)) return undefined;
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
      if (h && !h.toll && f.opp) windOn(f, h.hrs === undefined ? 1 : h.hrs);
      if ((f.state === 'ability' || f.state === 'attack') && f.d) f.d.landed = true;
      f.chainT = CHAIN_T;
    },
    onHurt(f, src, h, dmg, m) {
      // hit: the chain drops
      f.chainN = 0; f.chainT = 0;
      if (f.hrs && dmg > 14 && f.hrs.n > 0) f.hrs.n = Math.max(0, f.hrs.n - 1); // a solid blow knocks it back an hour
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
        if (!pup.def.jkPlain) A.cape(ctx, pup, J, alpha, pup.def.jkPal || A.PAL);
      },
      hair(ctx, pup, J, alpha) { A.wear(ctx, pup, J, alpha, pup.def.jkPal || A.PAL); },
    },
    overlay(ctx, f) {
      drawTells(ctx, f);
      const s = f.stand;
      if (s && s.front) drawStand(ctx, s);
      drawMenace(ctx, s);
      drawHours(ctx, f);
    },
    ambient(f, dt) {
      updateHours(f, dt);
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
      if (f.at(0.45)) { f._ishift = A.shift(f.m, { c: 'rose', f, x: f.x, y: f.y - 90, dur: 0.7 }); f._card = f.m.addEnt(new Card(f)); Au().play('timeresume', 0.6); menace(f, f.x, f.y - 140, 4); }
      // (nothing else moves during the introductions, so he keeps these two going himself)
      if (f.m.phase === 'intro') { const q = U.clamp(t - (f._it || 0), 0, 0.05); f._it = t; for (const e of [f._card, f._ishift]) if (e && !e.dead) e.update(q, f.m); }
      if (t > 0.45 && t < 1.4) out(f, f.x - f.facing * 58, f.y - 26, S.vB, 16, false);
    },
    victory(f, tmp, t) {
      const V = ['vA', 'vB', 'vC', 'vD'][Math.floor(t / 1.5) % 4];
      SL.copyPose(tmp, K[V]);
      if (f.at(0.2)) A.shift(f.m, { c: 'mint', f, x: f.x, y: f.y - 90, dur: 1.1 });
      if (t > 0.2) out(f, f.x - f.facing * 58, f.y - 26 + Math.sin(t * 2) * 4, S[V], 12, false);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(JUKO);
  SL.StandKit = { skyStop, toll, hours, windOn, spend, Card, stand, out, outFront, rushFrame, menace, drawStand, drawMenace, STAND_DEF, S, K, SPIRIT };
})();
