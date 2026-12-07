/* =====================================================================
   REVA — The Redline (chainsaw)
   A lumber-camp kid from Timberline, up in the pine country. Lost her
   right arm to a felling accident at fourteen; her uncle, who could fix
   anything with an engine in it, bolted a chainsaw on in its place. She
   has not sat still since. Talks fast, moves faster, and is usually
   halfway through her next sentence before she's finished this one.

   REDLINE: the saw revs up as she fights. Every hit she lands (and every
   time she pulls the cord for a special) pushes the needle up, and it
   slowly drops if she stops. When it hits the red she goes REDLINE for a
   few seconds: her swings come out faster, she runs quicker, she hits
   harder, and every basic hit grinds on for two extra ticks. Then the
   engine STALLS: a cough of black smoke, her specials are stuck for a
   moment and the saw hits softer until she's yanked it back to life.
   ===================================================================== */
(function () {
  'use strict';
  /** how hard her whole kit hits, against the cast's own build-ups (tide, chips, strings...) */
  const KIT = 1.65;
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const NAVY = '#3e4b68', NAVY_B = '#313c55', HAIR = '#262f45';
  const HOUSING = '#626a76', HANDLE = '#a5abb4', BAR = '#d3d9e0', HOT = '#ff6a3d';
  const SPARK = '255,170,70', SAW_RGB = '255,150,60', SMOKE = '52,50,56';
  const RED_T = 4.2, STALL_T = 1.6;

  // ---------------- effects ----------------
  function sparks(x, y, n, dir, spd) {
    for (let i = 0; i < n; i++) {
      const a = (dir === undefined ? Math.random() * TAU : dir + U.rand(-0.6, 0.6)), v = U.rand(220, 560) * (spd || 1);
      FX.add({ type: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, drag: 4, life: U.rand(0.16, 0.3), size: 2.6, color: Math.random() < 0.4 ? '255,246,200' : SPARK, len: 1.3 });
    }
  }
  /** pale sawdust and wood chips */
  function dust(x, y, n, vx) {
    for (let i = 0; i < n; i++) FX.add({ type: 'petal', x: x + U.rand(-12, 12), y: y + U.rand(-8, 8), vx: (vx || 0) + U.rand(-180, 180), vy: -U.rand(80, 320), ay: 700, drag: 1.4, life: U.rand(0.5, 0.9), size: U.rand(2.5, 4.5), rot: Math.random() * 6, vr: U.rand(-12, 12), color: Math.random() < 0.6 ? '226,196,140' : '196,150,92', add: false });
  }
  /** a puff of exhaust */
  function puff(x, y, n, black, vx) {
    for (let i = 0; i < n; i++) FX.add({ type: 'smoke', x: x + U.rand(-4, 4), y: y + U.rand(-4, 4), vx: (vx || 0) + U.rand(-40, 40), vy: U.rand(-90, -30), drag: 1.5, life: U.rand(0.5, 0.9), size: U.rand(4, 7), size1: U.rand(12, 22), color: black ? SMOKE : '150,150,158', add: false, alpha: black ? 0.85 : 0.5, layer: 1 });
  }
  /** a ring of grinding sparks round the point of contact */
  function grind(x, y, dir) { sparks(x, y, 5, dir === undefined ? undefined : (dir > 0 ? -0.4 : Math.PI + 0.4)); if (Math.random() < 0.4) dust(x, y, 1); }

  // ---------------- her look ----------------
  /** the saw: engine housing over the forearm, a gray handle on top, the bar out past the hand */
  function saw(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx;
    const ex = J.eF.x, ey = J.eF.y, hx = J.hF.x, hy = J.hF.y;
    const ang = Math.atan2(hy - ey, hx - ex), L = Math.hypot(hx - ex, hy - ey) || 1;
    const hot = fx.hot || 0, run = fx.run === undefined ? 0.3 : fx.run;
    const big = fx.big || 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(hx, hy); ctx.rotate(ang);
    if (J.facing < 0) ctx.scale(1, -1);
    // a judder when it's running hard
    if (run > 0.6) ctx.translate(0, Math.sin(pup.t * 90) * 0.8 * s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const B = 60 * s * big, H = 5.4 * s * big, x0 = 3 * s;
    // the bar
    ctx.fillStyle = hot > 0.05 ? U.mix(BAR, HOT, Math.min(1, hot)) : BAR;
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(x0, -H); ctx.lineTo(x0 + B, -H * 0.8); ctx.arc(x0 + B, 0, H * 0.8, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x0, H);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the chain: ink teeth running round the edge of the bar
    ctx.save();
    ctx.setLineDash([3 * s, 3.2 * s]);
    ctx.lineDashOffset = -(pup.t * (40 + run * 520)) % 100;
    ctx.strokeStyle = hot > 0.5 ? '#3a1408' : INK; ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.moveTo(x0, -H - 1.6 * s); ctx.lineTo(x0 + B, -H * 0.8 - 1.6 * s); ctx.arc(x0 + B, 0, H * 0.8 + 1.6 * s, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x0, H + 1.6 * s);
    ctx.stroke();
    ctx.restore();
    // the engine, over the forearm
    const hx0 = -L * 0.92, hx1 = 6 * s;
    ctx.fillStyle = HOUSING; ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.moveTo(hx0, -7 * s); ctx.lineTo(hx1, -9 * s); ctx.lineTo(hx1 + 2 * s, 8 * s); ctx.lineTo(hx0 + 2 * s, 7.5 * s); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // cooling slots, and the muffler at the back
    ctx.strokeStyle = 'rgba(20,20,24,0.55)'; ctx.lineWidth = 1.4 * s;
    for (let i = 0; i < 3; i++) { const x = hx0 + (0.3 + i * 0.16) * (hx1 - hx0); ctx.beginPath(); ctx.moveTo(x, -3 * s); ctx.lineTo(x, 4 * s); ctx.stroke(); }
    ctx.fillStyle = '#3b3f46'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.rect(hx0 - 5 * s, 0, 6 * s, 5 * s); ctx.fill(); ctx.stroke();
    // the gray handle, looped over the top
    ctx.strokeStyle = INK; ctx.lineWidth = 6.4 * s;
    ctx.beginPath(); ctx.moveTo(hx0 + L * 0.18, -7.5 * s); ctx.quadraticCurveTo(hx0 + L * 0.5, -24 * s, hx1 - 4 * s, -8.5 * s); ctx.stroke();
    ctx.strokeStyle = HANDLE; ctx.lineWidth = 3.8 * s;
    ctx.beginPath(); ctx.moveTo(hx0 + L * 0.18, -7.5 * s); ctx.quadraticCurveTo(hx0 + L * 0.5, -24 * s, hx1 - 4 * s, -8.5 * s); ctx.stroke();
    // the rev needle: a little lamp, green to red
    const rev = fx.rev || 0;
    ctx.fillStyle = rev >= 0.999 || hot > 0.5 ? '#ff3b2a' : rev > 0.66 ? '#ffb03a' : '#7fd36a';
    ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.arc(hx1 - 7 * s, 1 * s, 2.6 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  /** the far end of the bar, in world space */
  function tip(f, k) {
    const J = f.pup.J, a = Math.atan2(J.hF.y - J.eF.y, J.hF.x - J.eF.x), d = (63 * (k === undefined ? 1 : k)) * J.s;
    return { x: J.hF.x + Math.cos(a) * d, y: J.hF.y + Math.sin(a) * d, a };
  }
  /** a messy high ponytail, bouncing whenever she moves (which is always) */
  function pony(ctx, pup, J, alpha) {
    const s = J.s, t = pup.t, fx = pup.fx;
    const bx = -J.fw.x, by = -J.fw.y, ux = J.up.x, uy = J.up.y;
    const ax = J.head.x + bx * 6 * s + ux * 6 * s, ay = J.head.y + by * 6 * s + uy * 6 * s;
    const sw = Math.sin(t * 13) * 0.22 + (fx.lean || 0);
    // the tail hangs back and down, swinging
    const c = Math.cos(sw), sn = Math.sin(sw);
    const dx = bx * 0.9 - ux * 0.55, dy = by * 0.9 - uy * 0.55;
    const tx = ax + (dx * c - dy * sn) * 24 * s, ty = ay + (dx * sn + dy * c) * 24 * s;
    const mx = (ax + tx) / 2 + ux * 6 * s, my = (ay + ty) / 2 + uy * 6 * s;
    const nx = -(ty - ay), ny = tx - ax, nl = Math.hypot(nx, ny) || 1;
    const w = 6.5 * s;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * s; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(mx + (nx / nl) * w, my + (ny / nl) * w, tx, ty);
    ctx.quadraticCurveTo(mx - (nx / nl) * w * 0.6, my - (ny / nl) * w * 0.6, ax, ay);
    ctx.fill(); ctx.stroke();
    // a couple of strands that got loose
    ctx.strokeStyle = HAIR; ctx.lineWidth = 2 * s; ctx.lineCap = 'round';
    for (const k of [0.6, 0.85]) {
      const px = U.lerp(ax, tx, k), py = U.lerp(ay, ty, k), j = Math.sin(t * 17 + k * 9) * 3 * s;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (nx / nl) * (7 * s + j), py + (ny / nl) * (7 * s + j)); ctx.stroke();
    }
    // the tie
    ctx.fillStyle = '#e2563c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); ctx.arc(ax, ay, 2.8 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // ---------------- REDLINE ----------------
  function addRev(f, n) {
    if (!f.m || f.m.phase !== 'fight' || f.stallT > 0) return;
    if (f.redT > 0) { f.redT = Math.min(RED_T + 1, f.redT + n * 1.5); return; }
    f.rev = Math.min(1, (f.rev || 0) + n);
    if (f.rev >= 1) redline(f);
  }
  function redline(f) {
    const m = f.m;
    f.rev = 1; f.redT = RED_T;
    f.pup.fx.hot = 1;
    const t = tip(f);
    sparks(t.x, t.y, 16); puff(f.pup.J.eF.x, f.pup.J.eF.y, 4, false);
    if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 175, 'REDLINE!', '#ff5a36', 38);
    FX.ring(f.x, f.y - 60, { r0: 10, r1: 130, life: 0.3, color: SAW_RGB, w: 5, add: false });
    if (m) { m.cam.shake(6); m.flash('255,160,90', 0.18); }
    Au().play('rev', 1.2);
  }
  function stall(f) {
    f.redT = 0; f.stallT = STALL_T; f.rev = 0;
    f.pup.fx.hot = 0;
    for (let i = 0; i < f.cds.length; i++) f.cds[i] = Math.max(f.cds[i], STALL_T);
    const J = f.pup.J;
    puff(J.eF.x, J.eF.y, 10, true, -f.facing * 60);
    if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 170, 'STALLED!', '#aab2bc', 30);
    Au().play('sputter', 1);
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.25, -0.05, 1.25, 0.45, 0.5, 1.6, 0.55, -0.7, -0.45, -0.4),
    portrait: P(0.05, -0.1, 0.9, 0.9, -0.2, 0.6, 0.12, -0.05, -0.12, -0.05),
    cutin: P(-0.1, -0.25, 2.6, 0.3, 1.1, 1.5, 0.5, -0.5, -0.45, -0.3),
    thrustA: P(0.1, 0.0, 0.8, 1.5, 0.6, 1.6, 0.5, -0.6, -0.45, -0.35),
    thrustB: P(0.42, 0.05, 1.62, 0.0, 0.2, 1.5, 0.85, -0.75, -0.55, -0.3),
    kneeA: P(0.1, 0.0, 1.2, 0.6, 0.4, 1.5, 0.4, -0.6, -0.45, -0.35),
    kneeB: P(-0.15, -0.05, 1.3, 0.5, -0.3, 1.2, 1.8, -2.4, -0.3, -0.4),
    chopA: P(-0.2, -0.15, 3.0, 0.2, 1.2, 1.5, 0.5, -0.55, -0.45, -0.3),
    chopB: P(0.6, 0.2, 1.2, 0.1, 0.0, 1.4, 0.9, -0.8, -0.6, -0.3),
    ripA: P(0.5, 0.15, 0.8, 0.4, 0.3, 1.5, 1.0, -1.4, -0.5, -0.9),
    ripB: P(-0.25, -0.2, 2.5, 0.2, 0.8, 1.2, 0.4, -0.3, -0.6, -0.2),
    airA: P(-0.1, 0.0, 2.6, 0.4, 0.4, 1.4, 1.0, -1.5, -0.3, -1.0),
    airB: P(0.4, 0.1, 1.0, 0.1, -0.4, 1.2, 1.1, -0.8, -0.5, -1.2),
    revA: P(0.45, 0.1, 1.4, 0.2, 0.9, 2.2, 0.9, -1.2, -0.6, -0.6),
    lunge: P(0.75, 0.25, 1.55, 0.0, -0.8, 0.6, 1.0, -0.9, -0.9, -0.2),
    spin: P(0.1, 0.0, 1.57, 0.0, -1.4, 0.2, 0.25, -0.3, -0.25, -0.3),
    cordA: P(0.2, 0.1, 1.2, 0.5, 1.2, 0.6, 0.5, -0.6, -0.45, -0.35),
    cord: P(-0.15, 0.1, 1.2, 0.5, -1.3, 0.3, 0.4, -0.5, -0.5, -0.3),
    grab: P(0.3, 0.05, 1.0, 1.2, 1.5, 0.1, 0.6, -0.6, -0.5, -0.35),
    grind: P(0.35, 0.05, 1.45, 0.25, 1.4, 0.3, 0.7, -0.7, -0.55, -0.3),
    kick: P(-0.3, -0.05, 1.0, 0.8, -0.4, 1.0, 1.7, -0.1, -0.3, -0.4),
    dive: P(0.5, 0.2, 1.0, 0.0, -0.6, 1.0, 0.6, -1.2, -0.3, -1.0),
    land: P(0.85, 0.3, 0.9, 0.0, -0.4, 1.2, 1.3, -1.8, -0.5, -1.2),
    victory: P(-0.05, -0.2, 2.8, 0.3, 2.4, 0.8, 0.2, -0.1, -0.15, -0.05),
    jitter: P(0.15, -0.1, 2.2, 0.6, 2.6, 0.4, 0.4, -0.5, -0.35, -0.3),
    sit: P(0.2, 0.2, 1.1, 0.6, 0.4, 1.6, 1.5, -1.6, 1.4, -1.5),
  };

  // ---------------- element ----------------
  SL.Elements.saw = {
    rgb: SAW_RGB, card: 'spark', sfx: 'saw',
    hit(x, y, p) { sparks(x, y, Math.round(4 + 6 * p)); dust(x, y, Math.round(1 + 2 * p)); Au().play('saw', 0.5 + p * 0.3); },
    jump(x, y) { dust(x, y, 3); },
    mote(x, y, vx, vy) { FX.add({ type: 'spark', x, y, vx, vy, drag: 4, life: 0.2, size: 2.4, color: SPARK, len: 1.2 }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.saw = function (x, y, vx, vy) {
      const sp = Math.hypot(vx, vy) || 1;
      FX.add({ type: 'spark', x, y, vx: (vx / sp) * 260 + U.rand(-120, 120), vy: (vy / sp) * 260 + U.rand(-160, 40), drag: 4, life: 0.18, size: 2.2, color: Math.random() < 0.5 ? '255,236,180' : SPARK, len: 1.2 });
      if (Math.random() < 0.15) dust(x, y, 1);
    };
  }

  // ---------------- icons ----------------
  const ICONS = {
    kick(ctx, s) {
      ctx.fillRect(-0.46 * s, -0.06 * s, 0.7 * s, 0.14 * s);
      ctx.beginPath(); ctx.arc(0.26 * s, 0.01 * s, 0.07 * s, -Math.PI / 2, Math.PI / 2); ctx.fill();
      ctx.lineWidth = 0.07 * s; ctx.lineCap = 'round';
      for (const y of [-0.3, 0.32]) { ctx.beginPath(); ctx.moveTo(-0.5 * s, y * s); ctx.lineTo(0.0, y * s); ctx.stroke(); }
    },
    backfire(ctx, s) {
      ctx.beginPath(); ctx.arc(0.12 * s, 0, 0.26 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(-0.24 * s, -0.12 * s, 0.14 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(-0.4 * s, 0.1 * s, 0.1 * s, 0, TAU); ctx.fill();
    },
    buzz(ctx, s) {
      ctx.lineWidth = 0.08 * s; ctx.setLineDash([0.1 * s, 0.07 * s]);
      ctx.beginPath(); ctx.arc(0, 0, 0.38 * s, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillRect(-0.36 * s, -0.06 * s, 0.72 * s, 0.12 * s);
    },
    timber(ctx, s) {
      ctx.fillRect(-0.1 * s, -0.46 * s, 0.2 * s, 0.6 * s);
      ctx.beginPath(); ctx.moveTo(-0.46 * s, 0.38 * s); ctx.lineTo(0.46 * s, 0.38 * s); ctx.lineTo(0, 0.18 * s); ctx.closePath(); ctx.fill();
    },
    grinder(ctx, s) {
      ctx.beginPath(); ctx.arc(-0.18 * s, 0, 0.18 * s, 0, TAU); ctx.fill();
      ctx.fillRect(0, -0.06 * s, 0.46 * s, 0.12 * s);
      ctx.lineWidth = 0.06 * s; ctx.lineCap = 'round';
      for (const a of [-0.9, -0.3, 0.3, 0.9]) { ctx.beginPath(); ctx.moveTo(0.1 * s + Math.cos(a) * 0.12 * s, Math.sin(a) * 0.12 * s); ctx.lineTo(0.1 * s + Math.cos(a) * 0.42 * s, Math.sin(a) * 0.42 * s); ctx.stroke(); }
    },
    throttle(ctx, s) {
      ctx.lineWidth = 0.09 * s;
      ctx.beginPath(); ctx.arc(0, 0.12 * s, 0.4 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.lineWidth = 0.1 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0.12 * s); ctx.lineTo(0.3 * s, -0.18 * s); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0.12 * s, 0.08 * s, 0, TAU); ctx.fill();
    },
  };

  /** keep a foe pinned in front of the bar while she grinds */
  function hold(f, o, gap) {
    if (o.hp <= 0 || o.state === 'ko' || o.state === 'ultVictim') return;
    o.x = f.x + f.facing * gap; o.vx = f.vx;
  }

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'kickback', name: 'Kickback', cd: 4.5,
      desc: 'Revs the saw, plants it out in front and lets the kickback throw her across the floor, shrugging off anything that isn\'t a launcher. Whoever is in the way gets ground along in a shower of sparks, then shoved off the end of the bar.',
      icon: ICONS.kick,
      ai: { range: [110, 460], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 120 && o.state !== 'down' && o.state !== 'getup' },
      start(f) { f.vx = 0; f.face(); addRev(f, 0.05); Au().play('rev', 0.7); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        f.pup.fx.run = 1;
        if (t < 0.14) { f.pose(K.revA, 40); if (Math.random() < dt * 30) puff(f.pup.J.eF.x, f.pup.J.eF.y, 1, false); return false; }
        if (t < 0.52) {
          if (!d.go) { d.go = true; f.vx = f.facing * 1450; f.armor = 1; FX.dust(f.x, 0, 8, -f.facing); Au().play('saw', 1); }
          f.vx = U.damp(f.vx, f.facing * 700, 3, dt);
          f.pose(K.lunge, 40); f.ghost(0.06);
          const tp = tip(f, 0.8);
          if (Math.random() < dt * 30) { sparks(tp.x, 0, 2, f.facing > 0 ? Math.PI + 0.4 : -0.4); FX.dust(f.x, 0, 1, -f.facing); }
          for (const k of [0.16, 0.24, 0.32, 0.4]) {
            if (f.at(k)) f.hitbox({ ox: 82, oy: -66, hw: 62, hh: 42, life: 0.06, dmg: 6, kb: [380, -30], stun: 0.4, onHit(tg, res) { if (res === 'hit') d.caught = tg; } });
          }
          if (d.caught && d.caught === o && o.isHit()) { hold(f, o, 74); if (Math.random() < dt * 30) { const c = o.center(); grind(c.x - f.facing * 10, c.y, f.facing); } }
          return false;
        }
        if (!d.shove) {
          d.shove = true; f.vx = f.facing * 120; f.armor = 0;
          f.hitbox({ ox: 86, oy: -66, hw: 70, hh: 50, life: 0.08, dmg: 14, kb: [560, -340], launch: true });
          const tp = tip(f); sparks(tp.x, tp.y, 10, f.facing > 0 ? 0 : Math.PI);
          Au().play('heavy', 0.6);
        }
        f.pose(K.thrustB, 30);
        return t >= 0.72;
      },
      cancel(f) { f.pup.fx.run = null; f.armor = 0; },
    },
    {
      id: 'backfire', name: 'Backfire', cd: 5,
      desc: 'Turns her back, points the muffler at the foe and yanks the cord. The engine backfires: a ball of burning exhaust bowls across the floor at them and leaves them coughing in black smoke, DAZED.',
      icon: ICONS.backfire,
      ai: { range: [200, 640], w: 0.9, cond: (f, o, d, dy) => Math.abs(dy) < 140 },
      start(f) { f.vx = 0; f.face(); f.d.dir = f.facing; f.facing = -f.facing; addRev(f, 0.05); },
      update(f, t, dt, m) {
        const d = f.d;
        f.facing = -d.dir;
        f.keys([[0, K.cordA], [0.12, K.cordA], [0.2, K.cord, U.ease.out], [0.5, K.cord], [0.62, K.idle]], t, 40);
        if (f.at(0.2)) {
          const J = f.pup.J, x = J.eF.x + d.dir * 10, y = Math.min(-36, J.eF.y + 4);
          Au().play('boom', 0.8); Au().play('sputter', 0.6);
          puff(x, y, 8, true, d.dir * 140);
          FX.fireBurst(x, y, 8, 260, 0.6);
          m.cam.shake(5);
          f.proj({
            x, y: -52, vx: d.dir * 1000, vy: 0, r: 19, life: 0.75, dmg: 15, kb: [280, -160], stun: 0.4, daze: 0.75, burn: 1.0, groundDie: false, sc: 1,
            onUpdate(p, pdt) {
              p.vx *= 1 - pdt * 0.6;
              if (Math.random() < pdt * 40) FX.add({ type: 'smoke', x: p.x - U.sign(p.vx) * 10, y: p.y + U.rand(-6, 6), vx: -p.vx * 0.1, vy: U.rand(-60, -20), drag: 1.5, life: U.rand(0.4, 0.7), size: 6, size1: 18, color: SMOKE, add: false, alpha: 0.75, layer: 1 });
              if (Math.random() < pdt * 30) FX.flame(p.x, p.y, 0.7, -p.vx * 0.15, -40);
            },
            onHit(p, o) { puff(o.x, o.y - 70, 10, true); },
            onDie(p) { puff(p.x, p.y, 6, true); },
            render(ctx, p) {
              const r = p.r, w = Math.sin(p.t * 40) * 0.1;
              ctx.save(); ctx.translate(p.x, p.y);
              ctx.fillStyle = '#2f2d33'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
              for (const [ox, oy, rr] of [[-U.sign(p.vx) * r * 0.9, -r * 0.3, 0.7], [-U.sign(p.vx) * r * 1.6, r * 0.2, 0.5]]) { ctx.beginPath(); ctx.arc(ox, oy, r * rr, 0, TAU); ctx.fill(); ctx.stroke(); }
              ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.arc(0, 0, r * (1 + w), 0, TAU); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#ffd25a'; ctx.beginPath(); ctx.arc(U.sign(p.vx) * r * 0.2, -r * 0.15, r * 0.55, 0, TAU); ctx.fill();
              ctx.restore();
            },
          });
        }
        if (t > 0.2 && t < 0.45 && Math.random() < dt * 20) { const J = f.pup.J; puff(J.eF.x, J.eF.y, 1, true, d.dir * 60); }
        if (t >= 0.62) { f.facing = d.dir; return true; }
        return false;
      },
      cancel(f) { if (f.d.dir) f.facing = f.d.dir; },
    },
    {
      id: 'buzz', name: 'Buzzsaw', cd: 6,
      desc: 'Spins round and round with the saw held straight out, carving forward through the foe hit after hit, and finishes with a rising cut that throws them up. In the air she corkscrews down at them at an angle instead.',
      icon: ICONS.buzz,
      ai: { range: [0, 240], w: 1.0 },
      start(f) {
        f.vx = 0; f.face(); addRev(f, 0.05);
        f.d.air = !f.onGround;
        if (f.d.air) { f.vy = 0; f.grav = 0; }
        Au().play('saw', 1); Au().play('whoosh', 0.8);
      },
      update(f, t, dt, m) {
        const d = f.d;
        f.pup.fx.run = 1;
        if (d.air) {
          // a corkscrew dive
          if (t < 0.1) { f.vx = 0; f.vy = -60; f.pose(K.spin, 40); return false; }
          f.vx = f.facing * 520; f.vy = 820; f.grav = 0;
          SL.copyPose(TMP, K.spin); TMP[10] = (t - 0.1) * 26 * f.facing; f.pup.set(TMP, 60);
          f.ghost(0.05);
          if (Math.floor(t * 12) !== Math.floor((t - dt) * 12)) f.hitbox({ ox: 30, oy: -60, hw: 80, hh: 70, life: 0.06, dmg: 6, kb: [220, 120], stun: 0.32 });
          if (Math.random() < dt * 30) { const tp = tip(f); sparks(tp.x, tp.y, 1); }
          if (f.onGround || t > 0.9) {
            f.grav = 1; f.vy = 0;
            f.hitbox({ ox: 0, oy: -30, hw: 110, hh: 40, life: 0.08, dmg: 10, kb: [260, -620], launch: true });
            FX.dust(f.x, 0, 12); FX.decal(f.x, 0, 60, 'crack', 5); dust(f.x, -10, 8); m.cam.shake(8);
            Au().play('heavy', 0.7);
            return true;
          }
          return false;
        }
        if (t < 0.62) {
          f.vx = f.facing * 380;
          SL.copyPose(TMP, K.spin); TMP[10] = t * 24 * f.facing; f.pup.set(TMP, 60);
          if (Math.floor(t * 11) !== Math.floor((t - dt) * 11) && t > 0.05) f.hitbox({ attach: f, flip: false, ox: 0, oy: -66, hw: 92, hh: 48, life: 0.06, dmg: 6, kb: [240, -40], stun: 0.34, kbDir: f.facing });
          if (Math.random() < dt * 30) { const tp = tip(f); sparks(tp.x, tp.y, 1); }
          return false;
        }
        if (!d.rise) {
          d.rise = true; f.vx = f.facing * 60;
          f.hitbox({ ox: 70, oy: -90, hw: 70, hh: 70, life: 0.08, dmg: 14, kb: [200, -860], launch: true });
          FX.add({ type: 'crescent', x: f.x + f.facing * 60, y: f.y - 100, rot: f.facing > 0 ? -1.2 : Math.PI + 1.2, size: 20, size1: 76, len: 10, vr: 1.2, life: 0.22, color: SAW_RGB, add: false });
          Au().play('slash', 0.8);
        }
        f.pose(K.ripB, 40);
        return t >= 0.86;
      },
      cancel(f) { f.grav = 1; f.pup.fx.run = null; },
    },
    {
      id: 'timber', name: 'Timber!', cd: 6.5,
      desc: 'Leaps high and comes down saw-first like a falling tree. A crack runs out across the floor both ways from where it lands and splits open the guard of anyone standing in it.',
      icon: ICONS.timber,
      warn: { t: 0.42, range: 320, jump: true },
      ground: true,
      ai: { gb: true, range: [80, 440], w: 0.9, cond: (f, o) => o.onGround && o.state !== 'down' },
      start(f) {
        const o = f.opp;
        f.face(); addRev(f, 0.05);
        f.vy = -980; f.onGround = false;
        f.vx = U.clamp((o.x - f.facing * 50 - f.x) / 0.62, -820, 820);
        Au().play('jump'); Au().play('rev', 0.6);
      },
      update(f, t, dt, m) {
        const d = f.d;
        f.pup.fx.run = 1;
        if (t < 0.4) { f.pose(K.chopA, 30); return false; }
        if (!d.down) { d.down = true; f.vy = 1700; f.vx *= 0.6; Au().play('whoosh', 1); }
        if (!f.onGround && t < 1.2) { f.pose(K.dive, 40); f.ghost(0.05); return false; }
        if (!d.land) {
          d.land = true; d.lt = t; f.vx = 0;
          f.hitbox({ ox: 60, oy: -50, hw: 90, hh: 70, life: 0.08, dmg: 22, kb: [260, -660], launch: true, guardBreak: true, heavy: true });
          f.hitbox({ attach: f, flip: false, ox: 0, oy: -14, hw: 240, hh: 18, life: 0.1, dmg: 9, kb: [240, -420], guardBreak: true, kbDir: undefined });
          const x = f.x + f.facing * 60;
          FX.decal(x, 0, 110, 'crack', 9); FX.dust(x, 0, 18); dust(x, -6, 16);
          sparks(x, -6, 14, -Math.PI / 2);
          if (!SL.Settings.get('hideCallouts')) FX.text(x, -190, 'TIMBER!', '#ffd08a', 34);
          m.cam.shake(14);
          Au().play('heavy', 1.1); Au().play('crumble', 0.8);
        }
        f.pose(K.land, 30);
        return t >= d.lt + 0.32;
      },
      cancel(f) { f.pup.fx.run = null; },
    },
    {
      id: 'grinder', name: 'Grinder', cd: 8,
      desc: 'Grabs the foe by the collar with her good hand and runs the saw across them, hit after hit in a fountain of sparks, then kicks them off the bar. Goes straight through a guard.',
      icon: ICONS.grinder,
      ai: { gb: true, range: [0, 110], w: 0.9, cond: (f, o, d, dy) => Math.abs(dy) < 60 && o.state !== 'down' && o.state !== 'getup' },
      start(f) { f.vx = 60 * f.facing; f.face(); addRev(f, 0.05); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (!d.got) {
          f.keys([[0, K.idle], [0.1, K.grab, U.ease.out], [0.36, K.grab], [0.5, K.idle]], t, 40);
          if (f.at(0.1)) f.hitbox({ ox: 58, oy: -70, hw: 46, hh: 64, life: 0.08, dmg: 4, kb: [0, 0], stun: 1.4, unblockable: true, clash: false, onHit(tg, res) { if (res === 'hit') { d.got = tg; d.gt = f.st; } } });
          return t >= 0.5;
        }
        const k = t - d.gt;
        f.pup.fx.run = 1; f.vx = 0;
        if (k < 0.75) {
          f.pose(K.grind, 40);
          if (o.hp > 0 && o.state !== 'ko') { hold(f, o, 60); o.stun = Math.max(o.stun || 0, 0.6); }
          if (Math.floor(k * 13) !== Math.floor((k - dt) * 13)) {
            f.hitbox({ ox: 60, oy: -66, hw: 50, hh: 54, life: 0.04, dmg: 4, kb: [0, 0], stun: 0.6, unblockable: true, clash: false });
            const c = o.center(); grind(c.x - f.facing * 6, c.y + U.rand(-20, 20), f.facing);
            Au().play('saw', 0.6);
          }
          return false;
        }
        if (!d.kick) {
          d.kick = true;
          f.hitbox({ ox: 60, oy: -50, hw: 60, hh: 60, life: 0.08, dmg: 16, kb: [640, -400], launch: true, unblockable: true });
          Au().play('punch', 1);
        }
        f.pose(K.kick, 40);
        return k >= 1.0;
      },
      cancel(f) { f.pup.fx.run = null; },
    },
  ];

  // ---------------- ultimate: Full Throttle ----------------
  const ultimate = {
    name: 'Full Throttle',
    kanji: '全開',
    desc: 'Pulls the cord three times, and on the third the saw roars red-hot. She drives the foe the length of the stage grinding all the way, cuts them up into the air, buzzsaws through them four times, chops them back down to the floor... and stalls.',
    icon: ICONS.throttle,
    start(c, m) {
      const d = (c.d = { pulls: 0 });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.dir = U.sign(c.o.x - c.f.x) || c.f.facing;
      c.f.facing = d.dir;
      c.f.pup.fx.hot = 0;
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, J = f.pup.J;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      o.vx = o.vy = 0;
      // three pulls on the cord: cough... cough... ROAR
      if (t < 1.1) {
        const ph = t % 0.36;
        f.pose(ph < 0.12 ? K.cordA : K.cord, 30);
        f.facing = dir;
        for (const x of [0.12, 0.48]) if (cross(x)) { Au().play('sputter', 0.9); puff(J.eF.x, J.eF.y, 5, true, -dir * 60); }
        if (cross(0.84)) {
          Au().play('rev', 1.4); m.cam.shake(10); m.flash('255,140,80', 0.35);
          f.pup.fx.hot = 1; f.pup.fx.run = 1;
          FX.fireBurst(J.eF.x - dir * 10, J.eF.y, 10, 300, 0.8);
          if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 190, 'FULL THROTTLE!', '#ff5a36', 40);
        }
        if (t > 0.84 && Math.random() < dt * 30) { const tp = tip(f); sparks(tp.x, tp.y, 2); }
        o.pup.set(PO.block, 10);
        m.focus = { x: f.x + dir * 60, y: -110, z: 1.3, k: 4 };
        return false;
      }
      // straight across at them
      if (t < 1.35) {
        f.x = U.lerp(f.x, o.x - dir * 72, U.clamp((t - 1.1) / 0.25, 0, 1));
        f.pose(K.lunge, 40); f.ghost(0.08);
        if (cross(1.32)) { m.ultHit(c, 8, { stop: 0.05, shake: 10, sfx: 'saw', power: 1.4 }); }
        m.focus = { x: (f.x + o.x) / 2, y: -100, z: 1.1, k: 6 };
        return false;
      }
      // ...and drive them the length of the stage, grinding all the way
      if (t < 3.1) {
        // to the wall (on an endless stage, a good long way)
        if (d.wall === undefined) d.wall = m.arena.endless ? o.x + dir * 1000 : dir > 0 ? m.arena.width - 90 : 90;
        o.x = U.damp(o.x, d.wall, 1.8, dt);
        o.y = 0;
        f.x = o.x - dir * 66;
        f.pose(K.grind, 30);
        SL.copyPose(TMP, PO.hurt); TMP[10] = Math.sin(t * 40) * 0.08; o.pup.set(TMP, 30);
        if (Math.floor(t * 7) !== Math.floor(pt * 7)) m.ultHit(c, 6, { stop: 0.015, shake: 5, sfx: 'saw', power: 0.8 });
        if (Math.random() < dt * 60) { const cc = o.center(); grind(cc.x - dir * 8, cc.y + U.rand(-24, 24), dir); }
        if (Math.random() < dt * 20) FX.dust(f.x, 0, 1, -dir);
        m.focus = { x: (f.x + o.x) / 2, y: -100, z: 1.05, k: 4 };
        return false;
      }
      // a rising cut, up into the air...
      if (t < 3.5) {
        if (cross(3.1)) { m.ultHit(c, 10, { stop: 0.05, shake: 10, sfx: 'slash', power: 1.3 }); Au().play('whoosh', 1); d.oy = o.y; }
        const u = (t - 3.1) / 0.4;
        o.y = -U.ease.out(u) * 380; o.x -= dir * 120 * dt;
        SL.copyPose(TMP, PO.launched); TMP[10] = t * 9; o.pup.set(TMP, 40);
        f.pose(K.ripB, 40);
        if (t > 3.25) { f.y = -U.ease.out((t - 3.25) / 0.25) * 330; f.x = U.damp(f.x, o.x - dir * 40, 6, dt); }
        m.focus = { x: o.x, y: -260, z: 0.9, k: 5 };
        return false;
      }
      // ...four times through them, spinning
      if (t < 4.4) {
        const u = (t - 3.5) / 0.9;
        o.y = U.damp(o.y, -400, 3, dt);
        f.y = o.y + 40; f.x = o.x - dir * (40 - 80 * ((u * 4) % 1));
        SL.copyPose(TMP, K.spin); TMP[10] = t * 30 * dir; f.pup.set(TMP, 60);
        SL.copyPose(TMP, PO.launched); TMP[10] = t * 6; o.pup.set(TMP, 40);
        if (Math.floor(u * 4) !== Math.floor(((pt - 3.5) / 0.9) * 4) && u > 0.05) m.ultHit(c, 9, { stop: 0.04, shake: 8, sfx: 'saw', power: 1.1 });
        if (Math.random() < dt * 40) FX.add({ type: 'streak', x: f.x, y: f.y - 60, vx: U.rand(-700, 700), vy: U.rand(-500, 500), drag: 5, life: 0.18, size: 2, len: 36, color: SAW_RGB, fill: true, add: false });
        m.focus = { x: o.x, y: -380, z: 0.95, k: 5 };
        return false;
      }
      // TIMBER: one chop straight back down to the floor
      if (cross(4.4)) {
        f.pup.snap(K.chopA);
        Au().play('whoosh', 1.2);
      }
      if (t < 4.7) {
        f.pose(K.chopB, 40);
        o.y = U.damp(o.y, -10, 9, dt); f.y = U.damp(f.y, -20, 9, dt);
        m.focus = { x: o.x, y: -200, z: 0.95, k: 6 };
        return false;
      }
      if (cross(4.7)) {
        o.y = 0;
        FX.decal(o.x, 0, 130, 'crack', 10); FX.dust(o.x, 0, 20); dust(o.x, -10, 24); sparks(o.x, -10, 20, -Math.PI / 2, 1.4);
        if (!SL.Settings.get('hideCallouts')) FX.text(o.x, -220, 'TIMBER!', '#ffd08a', 44);
        m.ultFinish(c, 120, dir * 300, -520);
      }
      // ...and the engine coughs, and dies
      if (f.y < 0) { f.y = U.damp(f.y, 0, 10, dt); if (f.y > -3) f.y = 0; }
      f.pose(t < 5.2 ? K.land : K.cordA, 20);
      if (cross(5.15)) { f.pup.fx.hot = 0; f.pup.fx.run = 0; Au().play('sputter', 1); puff(J.eF.x, J.eF.y, 12, true); }
      return t >= 5.7;
    },
  };
  const TMP = new Array(14).fill(0);

  // ---------------- basic combo ----------------
  const combo = [
    {
      // a jab with the end of the bar
      dur: 0.22, cancel: 0.09, lunge: 60, trail: 'handF', trailT: [0.02, 0.09],
      keys: [[0, K.thrustA], [0.06, K.thrustB, U.ease.out], [0.22, K.idle]],
      hits: [{ t: 0.06, life: 0.07, ox: 84, oy: -86, hw: 60, hh: 36, dmg: 14, kb: [200, -50], stun: 0.3 }],
    },
    {
      // a knee, while the saw winds back up
      dur: 0.22, cancel: 0.1, lunge: 60, trail: 'footF', trailT: [0.03, 0.1],
      keys: [[0, K.kneeA], [0.07, K.kneeB, U.ease.out], [0.22, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 46, oy: -60, hw: 40, hh: 40, dmg: 13, kb: [180, -90], stun: 0.32 }],
    },
    {
      // overhead, straight down
      dur: 0.3, cancel: 0.15, lunge: 50, trail: 'handF', trailT: [0.04, 0.15],
      keys: [[0, K.chopA], [0.11, K.chopB, U.ease.in], [0.3, K.idle]],
      hits: [{ t: 0.11, life: 0.08, ox: 82, oy: -70, hw: 64, hh: 58, dmg: 17, kb: [160, -160], stun: 0.38 }],
      fx(f) { if (f.at(0.11)) { const tp = tip(f); sparks(tp.x, Math.min(-4, tp.y), 5, -Math.PI / 2); } },
    },
    {
      // the rip: in low, the bar grinding, then up and out
      dur: 0.5, cancel: 0.28, lunge: 70, trail: 'handF', trailT: [0.14, 0.26],
      keys: [[0, K.ripA], [0.12, K.ripA], [0.24, K.ripB, U.ease.out], [0.38, K.ripB], [0.5, K.idle]],
      hits: [
        { t: 0.04, life: 0.05, ox: 80, oy: -50, hw: 60, hh: 40, dmg: 5, kb: [60, 0], stun: 0.34 },
        { t: 0.1, life: 0.05, ox: 80, oy: -50, hw: 60, hh: 40, dmg: 5, kb: [60, 0], stun: 0.34 },
        { t: 0.24, life: 0.1, ox: 78, oy: -96, hw: 72, hh: 74, dmg: 22, kb: [320, -840], launch: true, heavy: true },
      ],
      fx(f, t) {
        f.pup.fx.run = 1;
        if (t < 0.2 && Math.random() < 0.5) { const tp = tip(f, 0.7); sparks(tp.x, tp.y, 1); }
        if (f.at(0.24)) { FX.add({ type: 'crescent', x: f.x + f.facing * 60, y: f.y - 96, rot: f.facing > 0 ? -1.1 : Math.PI + 1.1, size: 20, size1: 80, len: 10, vr: 1.2, life: 0.22, color: SAW_RGB, add: false }); Au().play('saw', 0.8); }
      },
    },
  ];
  const air = {
    // a downward swipe of the bar
    dur: 0.32, cancel: 0.17, grav: 0.4, trail: 'handF', trailT: [0.04, 0.15],
    keys: [[0, K.airA], [0.09, K.airB, U.ease.out], [0.32, PO.fall]],
    hits: [{ t: 0.09, life: 0.08, ox: 66, oy: -56, hw: 62, hh: 60, dmg: 20, kb: [220, -180], stun: 0.38 }],
  };

  // ---------------- the CPU: never stop, never sit still ----------------
  function think(ai, f, o, c) {
    const ok = (i) => f.cds[i] <= 0 && f.abilityOK(i);
    const melee = () => { ai.press('attack'); ai.comboT = 1.1; ai.comboPress = 0.1; ai.mx = 0; };
    const dist = c.dist, dy = c.dy, dir = c.dir, r = Math.random();
    const hurt = o.state === 'hurt' || o.state === 'blockstun' || o.daze > 0;
    const red = f.redT > 0, stalled = f.stallT > 0;
    // stalled: back off and yank the thing back to life
    if (stalled) {
      if (dist < 120 && Math.abs(dy) < 70 && r < 0.5) { melee(); return true; }
      if (dist < 200) { ai.mx = -dir; ai.moveT = 0.25; if (f.dashCd <= 0 && r < 0.35) ai.press('dash'); return true; }
      return false;
    }
    // a foe up in the air after the rip: chase them up, or buzzsaw them
    if (!o.onGround && o.isHit() && dist < 260) {
      if (!f.onGround && Math.abs(dy) < 120) {
        if (ok(2) && r < 0.35) { ai.press('ab', 2); return true; }
        melee(); return true;
      }
      if (f.jumps > 0 && dy < -60 && r < 0.75) { ai.press('jump'); ai.mx = dir; ai.moveT = 0.3; return true; }
    }
    // REDLINE: everything, all at once
    if (red) {
      if (dist <= 100 && Math.abs(dy) < 70) {
        if (hurt && ok(4) && r < 0.3) { ai.press('ab', 4); return true; }
        if (ok(2) && r < 0.2) { ai.press('ab', 2); return true; }
        melee(); return true;
      }
      if (ok(0) && dist < 460 && Math.abs(dy) < 120 && r < 0.6) { ai.press('ab', 0); return true; }
      ai.mx = dir; ai.moveT = 0.2;
      if (f.dashCd <= 0 && dist > 140) ai.press('dash');
      return true;
    }
    // a foe reeling: string them along, or grind them where they stand
    if (hurt && o.onGround && dist <= 100 && Math.abs(dy) < 70) {
      if (ok(4) && (o.state === 'blockstun' || r < 0.25)) { ai.press('ab', 4); return true; }
      melee(); return true;
    }
    if (hurt && dist > 100 && dist < 460) {
      if (ok(0) && dist > 130 && r < 0.55) { ai.press('ab', 0); return true; }
      if (f.dashCd <= 0 && r < 0.7) { ai.mx = dir; ai.moveT = 0.2; ai.press('dash'); return true; }
    }
    // a guard: grab straight through it, or bring a tree down on it
    if (o.state === 'block' && dist < 420) {
      if (ok(4) && dist < 105 && r < 0.6) { ai.press('ab', 4); return true; }
      if (ok(3) && dist > 90 && r < 0.4) { ai.press('ab', 3); return true; }
    }
    // a foe on the floor: hover over them, buzzing
    if ((o.state === 'down' || o.state === 'getup') && dist > 80) { ai.mx = dir; ai.moveT = 0.2; return true; }
    // nearly in the red: go and get the last few hits
    if ((f.rev || 0) > 0.7 && dist > 100 && dist < 460 && ok(0) && r < 0.5) { ai.press('ab', 0); return true; }
    // too far: backfire to keep the needle up, then come in
    if (dist > 260 && dist < 640 && ok(1) && Math.abs(dy) < 140 && r < 0.35) { ai.press('ab', 1); return true; }
    // she doesn't do waiting: jittery footsies, always moving
    if (dist > 92 && dist < 300 && r < 0.3) { ai.mx = dir; ai.moveT = U.rand(0.1, 0.25); if (r < 0.06) ai.press('jump'); return true; }
    return false;
  }

  const introKeys = [[0, K.cordA], [0.25, K.cordA], [0.35, K.cord, U.ease.out], [0.5, K.cordA], [0.7, K.cord, U.ease.out], [0.85, K.revA], [1.3, K.cutin, U.ease.out], [1.7, K.idle, U.ease.out]];
  const vicKeys = [[0, K.idle], [0.25, K.victory, U.ease.out], [0.9, K.victory], [1.1, K.jitter], [1.3, K.victory], [1.5, K.jitter], [1.7, K.victory], [2.6, K.victory], [2.9, K.idle]];

  const REVA = {
    id: 'reva',
    name: 'REVA',
    title: 'The Redline',
    kanji: '鋸',
    element: 'saw',
    elementRGB: SAW_RGB,
    ghostColor: 'rgb(62,75,104)',
    trailRGB: SAW_RGB,
    weapon: 'chainsaw',
    bounce: 13,
    bio: 'A lumber-camp kid from Timberline. Lost her right arm to a felling accident at fourteen, and her uncle, who can fix anything with an engine in it, bolted a chainsaw on in its place. She hasn\'t sat still since. Talks fast, moves faster.',
    style: { color: NAVY, colorBack: NAVY_B, glowRGB: SAW_RGB, width: 6 },
    colors: { main: NAVY, light: '#d7deea', dark: '#1c2436' },
    stats: { hp: 1480, speed: 545, jump: 1030, toughness: 0.85 },
    dash: { speed: 1450, dur: 0.16, cd: 0.42, air: 1 },
    ai: { range: [50, 230], abilityRate: 1.1, retreat: 0.14, dashRate: 1.5, ender: 2, enderRate: 0.5, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.revA, portrait: K.portrait, victory: K.victory, runArms: [1.3, 0.4, -0.4, 1.5] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      hair(ctx, pup, J, alpha) { pony(ctx, pup, J, alpha); },
      front(ctx, pup, J, alpha) { saw(ctx, pup, J, alpha); },
    },
    ambient(f, dt) {
      if (!f.m) return;
      const m = f.m, fx = f.pup.fx;
      if (f.rev === undefined) { f.rev = 0; f.redT = 0; f.stallT = 0; }
      const busy = f.state === 'attack' || f.state === 'ability';
      if (m.phase === 'fight') {
        if (f.redT > 0) { f.redT -= dt; if (f.redT <= 0 || f.hp <= 0) stall(f); }
        else if (f.stallT > 0) f.stallT -= dt;
        else f.rev = Math.max(0, f.rev - dt * (busy ? 0.03 : 0.09));
      }
      f.dmgMult = KIT * (f.redT > 0 ? 1.2 : 1) * (f.stallT > 0 ? 0.8 : 1);
      f.spdMult = f.redT > 0 ? 1.18 : 1;
      // in the red, every swing comes out quicker
      if (f.redT > 0 && f.state === 'attack') f.st += dt * 0.35;
      // the look of it: the chain runs, the bar glows, the engine smokes
      if (f.state !== 'ult') {
        fx.run = busy ? 1 : f.redT > 0 ? 0.8 : f.stallT > 0 ? 0 : 0.25 + f.rev * 0.4;
        fx.hot = U.damp(fx.hot || 0, f.redT > 0 ? 1 : f.rev * 0.35, 6, dt);
      }
      fx.rev = f.rev;
      fx.lean = U.clamp(-f.vx * f.facing / 1600, -0.6, 0.6) + (f.onGround ? 0 : -0.3);
      const J = f.pup.J;
      if (f.stallT > 0 && Math.random() < dt * 10) puff(J.eF.x, J.eF.y, 1, true);
      else if (f.redT > 0 && Math.random() < dt * 14) { puff(J.eF.x, J.eF.y, 1, false); const tp = tip(f); sparks(tp.x, tp.y, 1); }
      else if (Math.random() < dt * (1 + f.rev * 4)) puff(J.eF.x, J.eF.y, 1, false);
      // grinding: in the red, a basic hit keeps biting for two more ticks
      if (f.grindQ) {
        const g = f.grindQ;
        g.t -= dt;
        if (g.t <= 0) {
          g.t = 0.07; g.n--;
          const o = g.o;
          if (o && o.hp > 1 && (o.state === 'hurt' || o.state === 'launched') && Math.abs(o.x - f.x) < 170 && m.phase === 'fight') {
            o.takeHit({ dmg: 3, chip: true, element: 'saw', clash: false }, f, o.x, o.y - 60);
            const cc = o.center(); grind(cc.x, cc.y, f.facing);
          }
          if (g.n <= 0) f.grindQ = null;
        }
      }
    },
    onDealHit(f, o, h) {
      if (h.chip) return;
      addRev(f, h.kind === 'proj' ? 0.1 : h.basic ? 0.07 : 0.05);
      if (f.redT > 0 && h.basic && !f.grindQ) f.grindQ = { o, n: 2, t: 0.07 };
    },
    dashFx(f) { FX.dust(f.x, 0, 3, -f.facing); const J = f.pup.J; puff(J.eF.x, J.eF.y, 2, false, -f.facing * 80); },
    jumpFx(f) { dust(f.x, -4, 3); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      const J = f.pup.J;
      f.pup.fx.run = t > 0.85 ? 1 : 0;
      if (f.at(0.35) || f.at(0.7)) { Au().play('sputter', 0.6); puff(J.eF.x, J.eF.y, 3, true); }
      if (f.at(0.85)) { Au().play('rev', 0.9); puff(J.eF.x, J.eF.y, 5, false); }
      if (t > 0.85 && t < 1.6 && Math.random() < 0.4) { const tp = tip(f); sparks(tp.x, tp.y, 1); }
    },
    victory(f, tmp, t) {
      SL.samplePose(vicKeys, t % 3.2, tmp);
      f.pup.fx.run = 1;
      const J = f.pup.J;
      if (Math.random() < 0.15) { const tp = tip(f); sparks(tp.x, tp.y, 1); }
      if (Math.random() < 0.05) puff(J.eF.x, J.eF.y, 1, false);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(REVA);
  SL.RevaKit = { K, NAVY, HAIR, SAW_RGB, SPARK, saw, pony, tip, sparks, dust, puff, grind };
})();
