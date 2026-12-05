/* =====================================================================
   JUKO — The Unbroken Will (spirit)
   A stoic stickman who never throws a punch himself. His spirit,
   SOVEREIGN, a towering stickman made of light, does the fighting.
   It hits harder and faster than anything in the tournament, but:
     - it is TETHERED: it can't stray more than a few steps from him,
       and the farther it reaches, the weaker it hits;
     - it is LINKED: when it is out in front of him it can be struck,
       and whatever hurts SOVEREIGN hurts Juko;
     - every big move has a TELL the whole arena can read: a wind-up,
       a glowing reach marker, a clock face counting to twelve.
   For one second at a time it can stop time itself... and it costs him.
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
  const RUSH_T = 0.28, RUSH_END = 1.0, RUSH_R = 190, RUSH_CREEP = 120; // wind-up, end of the barrage, reach of the wall of fists, how fast it creeps forward
  const FINGER_T = 0.26, FINGER_R = 540;              // aim time, farthest the finger stretches
  const GRAB_T = 0.26, GRAB_R = 300;                  // wind-up, farthest the hand can lunge
  const STOP_T = 0.55, STOP_DUR = 1.2, STOP_WALK = 330, STOP_MAX = 14; // the clock, the stopped second, his walking pace, most blows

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
    s.tx = f.m && f.m.phase === 'fight' ? f.x + U.clamp(x - f.x, -GRAB_R - 20, GRAB_R + 20) : x;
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
  /** a glowing patch on the floor out to the edge of SOVEREIGN's reach, with a wall of light at the edge */
  function drawReach(ctx, f, r0, r1, k) {
    if (k < 0.02) return;
    const dir = f.facing, y = Math.min(0, f.y) + 2;
    const x0 = f.x + dir * r0, x1 = f.x + dir * r1;
    ctx.save();
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(' + SPIRIT + ',0.3)';
    ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, y, Math.abs(x1 - x0) / 2, 10, 0, 0, TAU); ctx.fill();
    // chevrons sweeping out toward the edge
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    const span = Math.abs(x1 - x0), ph = ((f.m ? f.m.t : 0) * 2.2) % 1;
    for (let i = 0; i < 3; i++) {
      const q = ((i / 3 + ph) % 1), cx = x0 + dir * span * q;
      ctx.globalAlpha = k * Math.sin(q * Math.PI);
      ctx.beginPath(); ctx.moveTo(cx, y - 5); ctx.lineTo(cx + dir * 9, y); ctx.lineTo(cx, y + 5); ctx.lineTo(cx + dir * 4, y); ctx.closePath(); ctx.fill();
    }
    // the edge: as far as it goes, and no farther
    const g = ctx.createLinearGradient(0, y - 170, 0, y);
    g.addColorStop(0, 'rgba(' + SPIRIT + ',0)');
    g.addColorStop(1, 'rgba(' + SPIRIT + ',0.55)');
    ctx.globalAlpha = k;
    ctx.fillStyle = g;
    ctx.fillRect(x1 - (dir > 0 ? 6 : 0), y - 170, 6, 170);
    ctx.lineCap = 'round';
    for (const [w, c] of [[7, INK], [3.5, '#ffffff']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x1 - dir * 12, y - 14); ctx.lineTo(x1, y - 14); ctx.lineTo(x1, y + 8); ctx.lineTo(x1 - dir * 12, y + 8); ctx.stroke();
    }
    ctx.restore();
  }
  /** a flickering sight line from SOVEREIGN's finger out to the end of its range */
  function drawAim(ctx, f, k) {
    const s = f.stand;
    if (!s || k < 0.02) return;
    const J = s.pup.J, dir = f.facing, x0 = J.hF.x + dir * 6, y0 = J.hF.y, x1 = f.x + dir * FINGER_R;
    if (U.sign(x1 - x0) !== dir) return;
    ctx.save();
    ctx.globalAlpha = k * (0.55 + 0.45 * Math.sin((f.m ? f.m.t : 0) * 60));
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
    ctx.setLineDash([]);
    // where it runs out
    for (const [w, c] of [[6, INK], [3, SPIRIT_HEX]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x1, y0 - 16); ctx.lineTo(x1, y0 + 16); ctx.stroke();
    }
    ctx.restore();
  }
  /** the clock face behind Juko: when its hand reaches twelve, time stops */
  function drawClock(ctx, f) {
    const d = f.d, c = f.clock;
    if (!c || c.a < 0.02) return;
    const J = f.pup.J, x = J.neck.x - f.facing * 6, y = J.neck.y + 10, R = 112;
    ctx.save();
    ctx.globalAlpha = c.a;
    ctx.fillStyle = 'rgba(' + SPIRIT + ',0.14)';
    ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
    // the swept part of the face fills in as it winds up
    ctx.fillStyle = 'rgba(' + SPIRIT + ',0.22)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + c.k * TAU); ctx.closePath(); ctx.fill();
    ctx.lineCap = 'round';
    for (const [w, col] of [[7, INK], [3.2, SPIRIT_HEX]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU - Math.PI / 2, r0 = i % 3 ? R - 12 : R - 22;
      ctx.strokeStyle = INK; ctx.lineWidth = i % 3 ? 3 : 5;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * (R - 4), y + Math.sin(a) * (R - 4)); ctx.stroke();
    }
    // one hand, sweeping up toward twelve
    const ha = -Math.PI / 2 + c.k * TAU;
    for (const [w, col] of [[8, INK], [3.5, '#ffffff']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ha) * (R - 18), y + Math.sin(ha) * (R - 18)); ctx.stroke();
    }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill();
    // cracked: someone broke his concentration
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
    const live = f.state === 'ability' && f.ab && f.ab.id === 'stop' && !c.broken && (f.d.charge > 0 || (f.m.timeStop && f.m.timeStop.f === f));
    c.a = U.damp(c.a, live ? 1 : 0, live ? 14 : (c.broken ? 3 : 9), dt);
    if (!live && c.a < 0.02) f.clock = null;
  }
  function drawTells(ctx, f) {
    if (f.state !== 'ability' || !f.ab) return;
    const id = f.ab.id, t = f.st;
    if (id === 'rush' && t < RUSH_END) drawReach(ctx, f, 30, RUSH_R, t < RUSH_T ? Math.min(1, t * 8) : 0.6);
    else if (id === 'finger' && t < FINGER_T + 0.05) drawAim(ctx, f, t < 0.1 ? t * 10 : t < FINGER_T ? 1 : 1 - (t - FINGER_T) * 20);
    else if (id === 'grab' && t < GRAB_T + 0.2) drawReach(ctx, f, 30, GRAB_R, t < GRAB_T ? Math.min(1, t * 8) : 1 - (t - GRAB_T) * 5);
  }
  /** a few drops of sweat flicked off his head */
  function sweat(f) {
    const J = f.pup.J;
    FX.add({ type: 'glow', x: J.head.x + U.rand(-8, 8), y: J.head.y - 6, vx: U.rand(-90, 90), vy: -U.rand(120, 200), ay: 900, life: 0.4, size: 4, size1: 2, color: '190,225,255' });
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
  // when his CPU reaches for each one: a foe who is mid-swing will hit him out of a wind-up,
  // and a foe on the floor or in the air is out of SOVEREIGN's line
  const busy = (o) => o.state === 'attack' || o.state === 'ability' || o.state === 'ult' || o.state === 'dash';
  const standing = (o) => o.onGround && o.state !== 'down' && o.state !== 'getup' && o.state !== 'launched';
  // warn: the tell, for the CPU opponent. Until f.st reaches warn.t the move hasn't
  // come out yet, and anyone within warn.range can see it coming: block, jump, run, or hit him first.
  const abilities = [
    {
      id: 'rush', name: 'Spirit Rush', cd: 3.5,
      desc: 'SOVEREIGN draws its fists back, eyes flaring (it shields Juko from one blow while it does), then fills the space in front of him with punches. It only creeps forward at a walk: block it, back off, or stay past the glowing edge of its reach. If the last blows land it ends in an uppercut; if they miss, it is left wide open.',
      icon: ICONS.rush,
      // only at a foe standing on the floor (it can't reach anyone in the air), mostly after a jab lands
      ai: { range: [0, 150], w: 1.3, cond: (f, o, d, dy) => standing(o) && Math.abs(dy) < 40 && (o.state === 'hurt' || o.state === 'blockstun' || ((o.state === 'idle' || o.state === 'land' || o.state === 'run') && d < 130)) },
      warn: { t: RUSH_T, range: 270, block: true },
      start(f) { f.vx = 0; f.d.n = 0; Au().play('charge', 0.35); },
      cancel(f) { f.armor = 0; },
      update(f, t, dt, m) {
        const d = f.d;
        // the wind-up: fists drawn back, eyes flaring, the edge of its reach lit on the floor.
        // SOVEREIGN shields him from the first blow that comes in (a second one, or a launcher, gets through)
        if (t < RUSH_T) {
          f.armor = d.guarded ? 0 : 1;
          f.pose(K.summon, 20);
          outFront(f, 60, -6, d.guarded ? S.guard : S.wind, 30);
          if (f.at(0.02)) { stand(f).eye = 1; menace(f, f.x + f.facing * 70, f.y - 150, 2); }
          return false;
        }
        f.pose(K.point, 20);
        // the barrage: a wall of fists. It doesn't turn and it only creeps forward,
        // but once it's coming out, a jab won't stop it (it can still be guarded, or left behind)
        if (t < RUSH_END) {
          f.armor = 0.9;
          const s = outFront(f, 80, -6, null);
          rushFrame(f, m, s.x + f.facing * 70, s.y - 85, 34);
          if (t >= RUSH_T + d.n * 0.06) {
            d.n++;
            f.hitbox({ ox: 112, oy: -80, hw: 78, hh: 62, life: 0.05, dmg: 12, kb: [70, -20], stun: 0.26, clash: false, onHit(tg, res) { if (res === 'hit') d.conf = f.st; } });
            if (d.n % 2) Au().play('punch', 0.7);
          }
          // the wall of fists creeps forward at a slow walk: you can still out-walk it, jump it, or leave its reach
          const gap = Math.abs(f.opp.x - f.x);
          if (gap > 110 && gap < RUSH_R + 120 && U.sign(f.opp.x - f.x) === f.facing) f.x += f.facing * Math.min(RUSH_CREEP * dt, gap - 110);
          m.cam.shake(1.5);
          return false;
        }
        f.armor = 0;
        // the last blows landed: finish it
        if (d.fin === undefined) d.fin = d.conf !== undefined && t - d.conf < 0.24 && f.opp.hp > 0;
        if (d.fin) {
          const s = outFront(f, 92, -6, S.upper, 40);
          if (f.at(RUSH_END + 0.04)) {
            f.hitbox({ ox: 110, oy: -90, hw: 85, hh: 70, life: 0.08, dmg: 52, kb: [520, -760], launch: true, heavy: true, clash: false });
            FX.add({ type: 'star', x: s.x + f.facing * 70, y: s.y - 110, size: 50, life: 0.15, color: '255,255,255', rot: 0, add: false });
            m.cam.shake(10);
            Au().play('heavy', 1);
          }
          return t >= RUSH_END + 0.3;
        }
        // they blocked it or got clear: SOVEREIGN overreaches, and both of them are wide open
        outFront(f, 108, 6, S.spent, 12);
        f.pose(K.lean, 10);
        return t >= RUSH_END + 0.5;
      },
    },
    {
      id: 'finger', name: 'Long Reach', cd: 4,
      desc: 'SOVEREIGN takes aim (a sight line flickers out to the end of its range), then its finger shoots out like a spear. The farther it stretches from Juko, the weaker it hits. Jump it, or raise a guard.',
      icon: ICONS.finger,
      ai: { range: [170, FINGER_R], w: 1.5, cond: (f, o, d, dy) => standing(o) && Math.abs(dy) < 110 && !(busy(o) && d < 300) },
      warn: { t: FINGER_T, range: FINGER_R + 60, block: true, jump: true },
      start(f) { f.vx = 0; Au().play('charge', 0.25); },
      update(f, t, dt, m) {
        f.pose(K.point, 30);
        const s = outFront(f, 50, -4, t < 0.1 ? S.wind : S.finger, 40);
        if (f.at(0.1)) stand(f).eye = 0.7;
        if (f.at(FINGER_T)) {
          const J = s.pup.J, x0 = J.hF.x, y0 = J.hF.y, dir = f.facing, sp = 2000;
          f.proj({
            x: x0, y: y0, vx: dir * sp, vy: 0, r: 14, life: Math.max(0.05, (FINGER_R - Math.abs(x0 - f.x)) / sp), dmg: 40, kb: [380, -200], stun: 0.42, clashable: false, element: 'spirit', heavy: true,
            // tethered: the farther it stretches from him, the weaker it hits
            onUpdate(p) {
              const k = U.clamp((Math.abs(p.x - f.x) - 150) / (FINGER_R - 150), 0, 1);
              p.dmg = Math.round(40 - 16 * k);
              p.kb = [380 - 170 * k, -200 + 80 * k];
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
        if (t > FINGER_T && t < FINGER_T + 0.24) out(f, s.tx, s.ty, S.finger, 40);
        return t >= FINGER_T + 0.36;
      },
    },
    {
      id: 'catch', name: 'Catch', cd: 10,
      desc: 'SOVEREIGN stands guard in front of him. It snatches projectiles out of the air and flicks them back, and answers a close blow with a counter-punch.',
      icon: ICONS.catch,
      // (his CPU only raises it as a reaction: to a swing coming in, or a shot)
      ai: { range: [0, 260], w: 0.35, cond: () => false },
      start(f) { f.vx = 0; f.d.open = true; Au().play('whoosh', 0.6); },
      update(f, t, dt, m) {
        const d = f.d;
        f.pose(K.idle, 20);
        if (d.cT === undefined) {
          outFront(f, 34, -6, S.guard, 30);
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
          const dmg = Math.max(16, Math.round((h.dmg || 10) * 1.4));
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
          return null;
        }
        // only a blow from close enough for SOVEREIGN to reach gets answered
        if (Math.abs(src.x - f.x) > RUSH_R) return undefined;
        d.cT = f.st;
        d.open = false;
        f.inv = 0.5;
        f.face();
        f.hitbox({ ox: 100, oy: -85, hw: 70, hh: 60, life: 0.08, dmg: 44, kb: [620, -620], launch: true, unblockable: true, clash: false });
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
      id: 'grab', name: 'Iron Grip', cd: 7,
      desc: 'SOVEREIGN opens its hand and lunges as far as its tether allows (the floor lights up to show how far). It seizes the foe through a guard and slams them into the floor, but a miss leaves it stranded.',
      icon: ICONS.grab,
      ai: { range: [60, GRAB_R - 10], w: 0.9, cond: (f, o, d, dy) => standing(o) && Math.abs(dy) < 120 && (o.state === 'block' || o.state === 'blockstun' || o.state === 'hurt') },
      warn: { t: GRAB_T, range: GRAB_R + 50, jump: true },
      start(f) { f.vx = 0; Au().play('charge', 0.3); },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d;
        if (t < GRAB_T) {
          f.pose(K.summon, 24);
          outFront(f, 36, -6, S.wind, 30);
          if (f.at(0.02)) stand(f).eye = 1;
          return false;
        }
        // the lunge, out to the end of its tether
        if (t < GRAB_T + 0.14) {
          if (d.reach === undefined) { d.reach = U.clamp(Math.abs(o.x - f.x) - 30, 80, GRAB_R - 40); Au().play('whoosh'); }
          f.pose(K.point, 24);
          out(f, f.x + f.facing * U.lerp(40, d.reach, (t - GRAB_T) / 0.14), f.y - 20, S.grab, 40);
          return false;
        }
        if (f.at(GRAB_T + 0.14)) {
          const hx = f.x + f.facing * (d.reach + 40);
          m.addHitbox({ owner: f, x: hx, y: f.y - 66, hw: 44, hh: 66, life: 0.06, dmg: 14, kb: [0, -100], stun: 1.0, unblockable: true, element: 'spirit', clash: false, onHit(tg, res) { if (res === 'hit') d.held = true; } });
        }
        if (!d.held) {
          if (t < GRAB_T + 0.22) return false;
          // missed: stranded at the end of its tether
          out(f, f.x + f.facing * d.reach, f.y - 6, S.spent, 12);
          f.pose(K.lean, 10);
          return t >= GRAB_T + 0.75;
        }
        // overhead and down
        const s = stand(f);
        if (d.liftT === undefined) d.liftT = t;
        if (t < d.liftT + 0.4 && o.hp > 0 && (o.state === 'hurt' || o.state === 'launched')) {
          const k = (t - d.liftT) / 0.4, ang = Math.PI * (0.1 + k * 0.85);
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
          d.slamT = t;
          o.y = Math.min(o.y, -10);
          out(f, s.x, s.y, S.slam, 40);
          m.addHitbox({ owner: f, x: o.x, y: o.y - 50, hw: 60, hh: 70, life: 0.06, dmg: 52, kb: [160, 1100], heavy: true, unblockable: true, stun: 0.6, element: 'spirit', clash: false, kbDir: 'away' });
          FX.decal(o.x, 0, 90, 'crack', 6);
          FX.dust(o.x, 0, 14);
          m.cam.shake(16);
          Au().play('heavy', 1.3);
        }
        return t >= d.slamT + 0.25;
      },
    },
    {
      id: 'stop', name: 'Stopped Time', cd: 11,
      desc: 'A clock face swells behind Juko and colour drains from the world. Hit him before its hand reaches twelve, or get far away. Then time stops for about a second: Juko can only walk, and every blow SOVEREIGN lands hits at once when time resumes. A raised guard still holds, though it gets crushed. It leaves him winded.',
      icon: ICONS.stop,
      ai: { range: [150, 330], w: 0.8, ground: true, cond: (f, o) => standing(o) && !busy(o) },
      warn: { t: STOP_T, range: 540, interrupt: true },
      ground: true,
      start(f, m) {
        f.vx = 0;
        f.d.n = 0;
        f.d.charge = 0.001;
        f.clock = { a: 0, k: 0, broken: false };
        Au().play('charge', 0.5);
      },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d, c = f.clock;
        // the wind-up: the clock behind him counts up to twelve, and the colour drains out of the world
        if (t < STOP_T) {
          d.charge = Math.max(0.001, t / STOP_T);
          if (c) c.k = U.ease.inOut(d.charge);
          f.pose(K.pose3, 10);
          outFront(f, -14, -20, S.guard, 14);
          m.gradeT.sat = d.charge * 0.6;
          const tk = Math.floor(d.charge * 6);
          if (tk !== d.tk) { d.tk = tk; Au().play('tick', 0.7 + d.charge * 0.6); }
          if (Math.random() < dt * 5) menace(f, f.x, f.y - 140, 1);
          return false;
        }
        if (!d.ts) {
          d.ts = true;
          d.charge = 0;
          if (c) c.k = 1;
          stand(f).eye = 1;
          m.startTimeStop(f, STOP_DUR);
          menace(f, f.x, f.y - 140, 3);
        }
        const TS = m.timeStop;
        if (TS && TS.f === f) {
          const gap = Math.abs(o.x - f.x);
          f.face();
          if (gap > 150 && !d.n) {
            // no running in stopped time: he walks, at his own pace
            f.x += f.facing * Math.min(STOP_WALK * dt, gap - 140);
            f.pose(Math.floor(t * 6) % 2 ? K.walkA : K.walkB, 16);
            out(f, f.x - f.facing * 38, f.y - 26, S.float, 8, false);
            if (Math.floor(t * 4) !== d.wk) { d.wk = Math.floor(t * 4); Au().play('tick', 1); }
            if (Math.random() < dt * 4) menace(f, f.x, f.y - 140, 1);
            return false;
          }
          if (d.n < STOP_MAX && gap < RUSH_R + 20) {
            f.pose(K.point, 20);
            outFront(f, 70, -6, null);
            rushFrame(f, m, o.x - f.facing * 20, o.y - 75, 40);
            if (d.t0 === undefined) d.t0 = TS.t;
            if (TS.t >= d.t0 + d.n * 0.07) {
              d.n++;
              f.hitbox({ ox: gap, oy: -70, hw: 50, hh: 60, life: 0.04, dmg: 10, kb: [500, -400], clash: false });
              if (d.n % 2) Au().play('punch', 0.6);
            }
            return false;
          }
          // done (or the foe drifted out of reach): he turns away and lets time run out
          f.pose(K.turned, 8);
          out(f, f.x - f.facing * 38, f.y - 26, S.float, 8, false);
          return false;
        }
        // time flows again, and it costs him: a moment bent double, getting his breath back
        if (d.end === undefined) d.end = t;
        f.pose(K.winded, 8);
        out(f, f.x - f.facing * 30, f.y - 20, S.float, 6, false);
        if (Math.random() < dt * 9) sweat(f);
        return t >= d.end + 0.55;
      },
      cancel(f, m) {
        const d = f.d;
        if (m && m.timeStop && m.timeStop.f === f) m.endTimeStop();
        else if (d && d.charge > 0 && m) {
          // struck before the clock reached twelve: it cracks, and the colour comes flooding back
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
      },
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

  // ---------------- basic combo (the spirit's fists) ----------------
  /** SOVEREIGN's fist leaves a smear of light while it is moving */
  const standTrail = (f, on) => { const s = stand(f); s.pup.trailOn = on || null; };
  const standHit = (pose, dx, hand) => function (f, t) {
    if (t < 0.18) outFront(f, dx || 66, -6, pose, 60);
    standTrail(f, t > 0.01 && t < 0.12 ? hand || 'handF' : null);
    if (f.at(0.04)) { Au().play('punch', 0.9); FX.add({ type: 'line', x: f.x + f.facing * 90, y: f.y - 95, rot: f.facing > 0 ? Math.PI : 0, len: 50, life: 0.1, size: 3, color: SPIRIT, add: false }); }
  };
  const combo = [
    {
      dur: 0.26, cancel: 0.12, lunge: 60,
      keys: [[0, K.idle], [0.06, K.point, U.ease.out], [0.26, K.idle]],
      hits: [{ t: 0.05, life: 0.06, ox: 82, oy: -82, hw: 64, hh: 46, dmg: 27, kb: [180, -30], stun: 0.3 }],
      fx: standHit(S.punchA),
    },
    {
      dur: 0.28, cancel: 0.13, lunge: 60,
      keys: [[0, K.point], [0.06, K.lean, U.ease.out], [0.28, K.idle]],
      hits: [{ t: 0.05, life: 0.06, ox: 86, oy: -80, hw: 64, hh: 48, dmg: 29, kb: [220, -40], stun: 0.32 }],
      fx: standHit(S.punchB, 72, 'handB'),
    },
    {
      dur: 0.55, cancel: 0.38, lunge: 80,
      keys: [[0, K.lean], [0.1, K.point], [0.55, K.idle]],
      hits: [
        { t: 0.05, life: 0.22, multi: 0.055, ox: 88, oy: -82, hw: 68, hh: 54, dmg: 8, kb: [60, -20], stun: 0.3 },
        { t: 0.32, life: 0.07, ox: 92, oy: -88, hw: 70, hh: 64, dmg: 36, kb: [460, -620], launch: true, heavy: true },
      ],
      fx(f, t) {
        if (t < 0.3) { const s = outFront(f, 76, -6, null); rushFrame(f, f.m, s.x + f.facing * 70, s.y - 85, 26); if (Math.floor(t / 0.055) !== f.d.pc) { f.d.pc = Math.floor(t / 0.055); Au().play('punch', 0.6); } }
        else if (t < 0.5) outFront(f, 84, -6, S.upper, 50);
        standTrail(f, t > 0.27 && t < 0.42 ? 'handF' : null);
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
      standTrail(f, t > 0.02 && t < 0.16 ? 'handF' : null);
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
    bio: 'Says almost nothing. Never throws a punch himself. Behind him floats SOVEREIGN, a giant made of light: monstrously strong and fast, and it will put itself between Juko and a blow. But it can\'t stray more than a few steps from him, and whatever hurts it hurts him. For one second at a time, it can make the whole world hold still.',
    style: { color: '#2b3a73', colorBack: '#1d2752', glowRGB: SPIRIT, width: 6.2 },
    colors: { main: '#3a4fa0', light: '#cfdcff', dark: '#1d2752' },
    stats: { hp: 1420, speed: 480, jump: 1000, toughness: 0.88 },
    dash: { speed: 1250, dur: 0.2, cd: 0.6, air: 1 },
    ai: {
      range: [80, 190], abilityRate: 0.6, retreat: 0.15, counter: 2, antiProj: 2,
      // SOVEREIGN's fists reach farther than anyone's: he jabs from where they can't jab back
      poke: [90, 165], dashRate: 1.2,
      // a jab that lands is the cue: it cancels straight into the rush (they're already reeling)
      ender: 0, enderRate: 0.85,
      think(ai, f, o, I) {
        const ready = (i) => f.cds[i] <= 0 && f.abilityOK(i);
        // a raised guard: SOVEREIGN's hand goes straight through it
        if ((o.state === 'block' || o.state === 'blockstun') && I.dist > 60 && I.dist < GRAB_R - 30 && Math.abs(I.dy) < 100 && ready(3) && Math.random() < 0.45) { ai.press('ab', 3); return true; }
        // reeling right in front of him: a rush they can't answer
        if (o.state === 'hurt' && o.onGround && I.dist < 150 && ready(0) && Math.random() < 0.6) { ai.press('ab', 0); return true; }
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
      if (Math.random() > (proj ? 0.5 : 0.3)) return undefined;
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
    onHurt(f, src, h, dmg, m) {
      // SOVEREIGN takes a blow meant for him during the rush wind-up
      if (f.state === 'ability' && f.ab && f.ab.id === 'rush' && f.st < RUSH_T && !f.d.guarded && !h.launch) {
        f.d.guarded = true;
        const s = stand(f);
        s.pup.snap(S.guard);
        FX.ring(s.x, s.y - 80, { r0: 20, r1: 70, life: 0.2, color: SPIRIT, w: 5 });
        FX.text(f.x, f.y - 235, 'GUARD', SPIRIT_HEX, 28);
        Au().play('clang', 0.6);
        return;
      }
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
