/* =====================================================================
   BIGSWORD — The Whole Weight 剣
   A maroon stickman carrying a slab of iron longer than he is tall.
   Nobody ever asked what he's called. They all ask about the sword.
   THE WEIGHT: every swing has one of three weights, I, II or III. The
   heavier it is, the harder it hits, and III crushes a guard.
   There are two ways up:
     HOLD the button and he hauls the sword back, a weight at a time,
       with a clang at each. Light blows don't stop him while he hauls,
       and let go right on the clang it's a CLEAN swing (20% harder).
     CARRY it: go from one swing straight into the next and the sword is
       already moving, so the next one lands a weight heavier. The blows
       of his basic string are I, II and III, and count the same way.
   After a III the sword is spent and he has to drag it back up.
   GRUDGE: he remembers what he took while hauling. If the swing lands,
   he gets half of it back.
   Kill: one swing, two halves. Grand Final: he walks up, drags it over
   his head, and the lights go out.
   Unlock: in PLAY mode, end one of your matches with your ultimate.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK || '#1c1b1f';

  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 1.8;
  const LEN = 118;            // hand to tip
  const HAUL = 0.34;          // how long each weight takes to haul
  const CLEAN = 0.13;         // how close to the clang a CLEAN swing has to be let go
  const MUL = [0, 1, 1.5, 2.25];
  const ROMAN = ['', 'I', 'II', 'III'];
  const MAROON = '#7d1f2e', MAROON_B = '#591420', M_RGB = '196,44,56';
  /** the gear's colours. A skin swaps the whole set (def.BS) */
  const PAL = { iron: '#5b5862', ironD: '#403d46', edge: '#c3c0ca', wrap: '#7d1f2e', cape: '#33262b', capeL: '#4b373e', pelt: '#6a5344', plate: '#6d6a75', glow: M_RGB, hot: '255,132,84' };
  const pal = (x) => (x && x.def && x.def.BS) || PAL;
  const BLOOD = '178,16,34', BLOOD_D = '104,8,20';
  const CLEAVE = 0, HEAVE = 1, FELL = 2, WALL = 3, HURL = 4;
  const TMP = new Array(14).fill(0);
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };

  // ---------------- poses ----------------
  // the arm and the sword are one long lever: (torso, head, arm, elbow, the way the sword points, legs).
  // Directions: 0 is straight down, PI/2 is ahead, PI is up, and past that is behind him
  const S = (tor, hd, a, b, sword, L, bx, by) => P(tor, hd, a, b, 0.4, 1.2, L[0], L[1], L[2], L[3], 0, bx || 0, by || 0, sword - a - b);
  const WIDE = [0.62, -0.5, -0.58, -0.25], LUNGE = [0.98, -1.05, -0.78, -0.18], LOW = [1.2, -1.55, -0.75, -0.7], EASY = [0.3, -0.3, -0.32, -0.2], AIRL = [1.05, -1.7, 0.2, -1.2];
  const K = {
    idle: S(0.12, 0.0, 0.95, 1.75, 4.14, [0.42, -0.42, -0.42, -0.28]),
    cleave0: S(-0.14, -0.1, -0.95, -0.45, -1.75, WIDE),
    cleave1: S(0.12, 0, 0.15, 0.1, 0.0, WIDE),
    cleave2: S(0.36, 0.05, 1.5, 0.1, 1.76, LUNGE),
    heave0: S(0.48, 0.05, -0.75, 0.05, -1.12, LOW),
    heave1: S(0.2, 0, 0.5, 0.1, 0.5, WIDE),
    heave2: S(-0.26, -0.3, 2.7, 0.1, 3.02, EASY),
    fell0: S(-0.28, -0.25, 2.7, 0.6, 4.2, WIDE),
    fellA: S(-0.3, -0.25, 2.8, 0.6, 4.3, AIRL),
    fell1: S(0.86, 0.2, 1.0, 0.1, 1.2, LOW),
    wall: S(0.14, 0.12, 2.3, 0.35, 0.0, WIDE),
    topple: S(-0.3, 0, 1.15, 0.3, 1.5, [1.6, -0.05, -0.2, -0.15]),
    hurl0: S(-0.22, -0.1, -1.05, -0.35, -1.95, WIDE),
    hurl1: S(0.44, 0, 1.62, 0, 1.62, LUNGE),
    chop0: S(-0.2, -0.2, 2.6, 0.5, 4.2, WIDE),
    chop1: S(0.6, 0.12, 1.1, 0.1, 1.24, LUNGE),
    up1: S(-0.2, -0.25, 2.6, 0.2, 3.25, WIDE),
    leap: S(-0.3, -0.3, 2.85, 0.5, 4.35, AIRL, 0, -16),
    airA: S(-0.1, -0.2, 2.7, 0.5, 4.25, AIRL),
    airB: S(0.5, 0.2, 0.9, 0.1, 0.95, AIRL),
    drag: S(0.3, 0.1, -0.5, 0.1, -1.12, [0.5, -0.5, -0.5, -0.3]),
    rest: S(0.24, 0.4, 2.3, 0.35, 0.0, [0.14, -0.1, -0.2, -0.1]),
    lift: S(-0.12, -0.1, 1.9, 0.4, 2.6, WIDE),
    portrait: S(0.06, 0.0, 0.95, 1.75, 4.2, [0.1, -0.05, -0.1, -0.05]),
    cutin: S(0.16, 0.0, 1.0, 1.7, 4.0, WIDE),
  };

  // ---------------- the element: iron ----------------
  function chips(x, y, n, sp) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(0.4, 1) * sp;
      FX.add({ type: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, ay: 900, drag: 2.5, life: U.rand(0.18, 0.4), size: U.rand(3, 6), color: Math.random() < 0.4 ? '255,240,214' : '255,170,96' });
    }
  }
  SL.Elements.iron = {
    rgb: M_RGB, card: 'spark', sfx: 'slab',
    hit(x, y, p) {
      chips(x, y, Math.round(4 + 7 * p), 420 + 260 * p);
      FX.ring(x, y, { r0: 8, r1: 46 + 40 * p, life: 0.18, color: M_RGB, w: 4 + 4 * p });
      Au().play('slab', 0.45 + 0.35 * p);
    },
    jump(x, y) { FX.dust(x, y, 6); },
    mote(x, y, vx, vy) { FX.add({ type: 'ember', x, y, vx, vy, life: 0.4, size: 8, size1: 2, color: M_RGB }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.iron = function (x, y, vx, vy) {
    if (Math.random() < 0.25) FX.add({ type: 'spark', x, y, vx: vx * 0.15, vy: vy * 0.15, ay: 700, life: 0.25, size: 3, color: '255,170,96' });
  };
  const A = SL.Audio;
  if (A && A.SFX) {
    /** the slab meeting something: a low, ugly clang */
    A.SFX.slab = function (t, v) {
      v = v || 1;
      A.tone(t, 0.5, { type: 'triangle', f0: 96, f1: 62, gain: 0.32 * v, verb: 0.3 });
      A.tone(t, 0.32, { type: 'square', f0: 214, f1: 188, gain: 0.05 * v, lp: 1400, verb: 0.3 });
      A.noise(t, 0.1, { type: 'bandpass', f0: 1700, q: 2.5, gain: 0.3 * v });
    };
    /** a lot of iron moving through the air */
    A.SFX.heft = function (t, v) {
      v = v || 1;
      A.noise(t, 0.36, { type: 'bandpass', f0: 130, f1: 1000, q: 0.8, gain: 0.55 * v, attack: 0.05 });
      A.tone(t, 0.3, { type: 'sine', f0: 58, f1: 96, gain: 0.22 * v });
    };
    A.SFX.scrape = function (t, v) { A.noise(t, 0.2, { type: 'bandpass', f0: 2900, f1: 1900, q: 5, gain: 0.14 * (v || 1), attack: 0.03 }); };
    /** n: the weight (each one rings lower than the last) */
    A.SFX.weigh = function (t, v, n) {
      const f0 = [0, 196, 147, 98][n || 1] || 98;
      A.tone(t, 0.7, { type: 'triangle', f0, f1: f0 * 0.97, gain: 0.26 * (v || 1), verb: 0.5 });
      A.tone(t, 0.4, { type: 'square', f0: f0 * 2.76, gain: 0.035 * (v || 1), lp: 2600, verb: 0.5 });
      A.noise(t, 0.05, { type: 'highpass', f0: 3000, gain: 0.14 * (v || 1) });
    };
  }
  function scrapeFx(f, n) {
    const T = f.pup.J.tip;
    if (T.y < f.y - 16) return;
    for (let i = 0; i < (n || 1); i++) FX.add({ type: 'spark', x: T.x, y: Math.min(T.y, f.y - 1), vx: -f.vx * 0.15 + U.rand(-120, 120), vy: -U.rand(60, 300), ay: 900, life: U.rand(0.15, 0.35), size: U.rand(2.5, 5), color: Math.random() < 0.4 ? '255,240,214' : '255,170,96' });
  }
  /** the sword coming down on the floor */
  function slamFx(f, x, y, w) {
    const m = f.m;
    FX.dust(x, y, 6 + w * 4);
    FX.rockBurst(x, y - 6, 4 + w * 5, 240 + w * 130, 0.7 + w * 0.2, y);
    FX.decal(x, y, 40 + w * 32, 'crack', 6);
    FX.ring(x, y - 4, { r0: 12, r1: 70 + w * 50, life: 0.3, color: '236,224,206', w: 4 + w * 2, flat: 0.25 });
    m.cam.shake(5 + w * 5);
    Au().play('slab', 0.7 + w * 0.15); Au().play(w > 1 ? 'quake' : 'land', 0.7);
  }

  // ---------------- look: the slab, a pelt collar, a torn cape, one shoulder plate ----------------
  /** the sword, from the hand at (0,0) along +x. k: length scale (foreshortened mid-sweep), w: how much weight is in it (0..3) */
  function slab(ctx, C, s, L, k, w, t, flat) {
    const X = (v) => v * k * s, Y = (v) => v * s;
    const tipX = L, hw = 15;
    const blade = () => {
      ctx.beginPath();
      ctx.moveTo(X(9), Y(-hw + 1)); ctx.lineTo(X(tipX - 30), Y(-hw - 1)); ctx.lineTo(X(tipX), Y(hw - 7)); ctx.lineTo(X(tipX - 5), Y(hw + 1));
      // the edge has seen things: three notches out of it
      for (const n of [92, 64, 41]) { ctx.lineTo(X(n + 4), Y(hw)); ctx.lineTo(X(n), Y(hw - 5)); ctx.lineTo(X(n - 5), Y(hw)); }
      ctx.lineTo(X(9), Y(hw - 1)); ctx.closePath();
    };
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (flat) {
      ctx.fillStyle = ctx.strokeStyle = flat;
      blade(); ctx.fill();
      ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(X(-26), 0); ctx.lineTo(X(8), 0); ctx.stroke();
      return;
    }
    // the weight in it: a hot rim that gets wider and paler
    if (w > 0.05) {
      const a0 = ctx.globalAlpha;
      ctx.globalAlpha = a0 * (0.16 + 0.1 * w) * (0.85 + 0.15 * Math.sin(t * 18));
      ctx.strokeStyle = 'rgb(' + (w > 2.4 ? C.hot : C.glow) + ')'; ctx.lineWidth = (6 + 5 * w) * s; blade(); ctx.stroke();
      ctx.globalAlpha = a0;
    }
    // grip and pommel
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5 * s; ctx.beginPath(); ctx.moveTo(X(-26), 0); ctx.lineTo(X(8), 0); ctx.stroke();
    ctx.strokeStyle = C.wrap; ctx.lineWidth = 4.6 * s; ctx.beginPath(); ctx.moveTo(X(-25), 0); ctx.lineTo(X(7), 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(28,27,31,0.55)'; ctx.lineWidth = 1.3 * s;
    ctx.beginPath(); for (let i = -22; i < 6; i += 5) { ctx.moveTo(X(i), Y(-2.4)); ctx.lineTo(X(i + 3), Y(2.4)); } ctx.stroke();
    ctx.fillStyle = C.plate; ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.arc(X(-28), 0, 4.4 * s, 0, TAU); ctx.fill(); ctx.stroke();
    // the slab
    blade(); ctx.fillStyle = C.iron; ctx.fill();
    ctx.save(); blade(); ctx.clip();
    ctx.fillStyle = C.ironD; ctx.fillRect(X(9), Y(-hw - 2), X(tipX), Y(9));
    ctx.fillStyle = w > 0.4 ? 'rgb(' + (w > 2.4 ? C.hot : C.glow) + ')' : C.edge; ctx.fillRect(X(9), Y(hw - 5), X(tipX), Y(8));
    if (w > 0.4) { ctx.fillStyle = 'rgba(255,244,226,' + Math.min(0.9, 0.3 * w) + ')'; ctx.fillRect(X(9), Y(hw - 2), X(tipX), Y(6)); }
    ctx.strokeStyle = 'rgba(28,27,31,0.35)'; ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.moveTo(X(30), Y(-1)); ctx.lineTo(X(52), Y(2)); ctx.moveTo(X(70), Y(-3)); ctx.lineTo(X(86), Y(0)); ctx.moveTo(X(58), Y(5)); ctx.lineTo(X(66), Y(3)); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * s; blade(); ctx.stroke();
    // the guard: one bolted iron block
    ctx.fillStyle = C.plate; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.rect(X(5), Y(-hw - 3), Math.max(2 * s, X(9)), Y(hw * 2 + 6)); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; for (const y of [-11, 0, 11]) { ctx.beginPath(); ctx.arc(X(9.5), Y(y), 1.7 * s, 0, TAU); ctx.fill(); }
  }
  /** draw the sword in his hand; its cutting edge always faces the way it falls */
  function heldSword(ctx, pup, J, alpha, flat) {
    const fx = pup.fx;
    if (fx.noSword) return;
    const dx = J.tip.x - J.hF.x, dy = J.tip.y - J.hF.y, L = Math.hypot(dx, dy);
    if (L < 0.5) return;
    const s = J.s * (fx.big || 1);
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.translate(J.hF.x, J.hF.y); ctx.rotate(Math.atan2(dy, dx));
    if ((J.facing < 0) !== !!fx.edgeUp) ctx.scale(1, -1);
    slab(ctx, pal(pup), s, LEN, Math.max(0.06, L / (LEN * s)), fx.wt || 0, pup.t, flat);
    ctx.restore();
  }
  /** both hands on the grip: bend the back arm to reach it */
  function twoHands(pup, J) {
    const fx = pup.fx;
    if (fx.noSword || fx.oneHand) return;
    const dx = J.tip.x - J.hF.x, dy = J.tip.y - J.hF.y, L = Math.hypot(dx, dy) || 1, s = J.s;
    let gx = J.hF.x - (dx / L) * 15 * s, gy = J.hF.y - (dy / L) * 15 * s;
    const a = 21 * s, b = 20 * s, vx = gx - J.sh.x, vy = gy - J.sh.y;
    let d = Math.hypot(vx, vy) || 1;
    if (d > a + b - 0.5) { const k = (a + b - 0.5) / d; gx = J.sh.x + vx * k; gy = J.sh.y + vy * k; d = a + b - 0.5; }
    d = Math.max(d, 3 * s);
    const m = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - m * m));
    const ux = (gx - J.sh.x) / d, uy = (gy - J.sh.y) / d;
    // the elbow hangs down
    const sg = ux >= 0 ? 1 : -1;
    J.eB.x = J.sh.x + ux * m - uy * h * sg; J.eB.y = J.sh.y + uy * m + ux * h * sg;
    J.hB.x = gx; J.hB.y = gy;
  }
  function back(ctx, pup, J, alpha) {
    const s = J.s, C = pal(pup), f = J.facing || 1, fx = pup.fx, t = pup.t;
    twoHands(pup, J);
    // the cape trails whatever he's doing
    const dt = U.clamp(t - (fx.capT || t), 0, 0.05); fx.capT = t;
    const v = dt > 0 ? U.clamp((J.neck.x - (fx.capX === undefined ? J.neck.x : fx.capX)) / dt / s, -900, 900) : fx.capRaw || 0;
    const vy = dt > 0 ? U.clamp((J.neck.y - (fx.capY === undefined ? J.neck.y : fx.capY)) / dt / s, -900, 900) : 0;
    fx.capX = J.neck.x; fx.capY = J.neck.y; fx.capRaw = v;
    fx.capV = U.damp(fx.capV || 0, v, 9, dt); fx.capU = U.damp(fx.capU || 0, vy, 9, dt);
    const lean = U.clamp(-fx.capV * 0.05, -44, 44) - f * 13, lift = U.clamp(fx.capU * 0.045, -14, 30) + Math.abs(fx.capV) * 0.018;
    const nx = J.sh.x, ny = J.sh.y - 1 * s;
    ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(nx + f * 7 * s, ny - 1 * s);
    const N = 5, bot = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, w = Math.sin(t * 3.1 + i * 1.3) * 2.4;
      const x = nx + (lean * (0.72 + 0.4 * u) + f * (9 - 26 * u) + w) * s, y = ny + (60 - lift - 5 * u + (i % 2 ? 9 : 0) + w * 0.6) * s;
      bot.push([x, y]);
    }
    ctx.quadraticCurveTo(nx + (lean * 0.3 + f * 12) * s, ny + 28 * s, bot[0][0], bot[0][1]);
    for (let i = 1; i <= N; i++) { const a = bot[i - 1], b = bot[i]; ctx.lineTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 7 * s); ctx.lineTo(b[0], b[1]); }
    ctx.quadraticCurveTo(nx + (lean * 0.35 - f * 14) * s, ny + 24 * s, nx - f * 9 * s, ny - 1 * s);
    ctx.closePath();
    ctx.fillStyle = C.cape; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.strokeStyle = C.capeL; ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); for (const u of [1, 3]) { ctx.moveTo(nx - f * (u - 1) * 3 * s, ny + 10 * s); ctx.lineTo(U.lerp(nx, bot[u][0], 0.75), U.lerp(ny, bot[u][1], 0.75)); } ctx.stroke();
    // at rest the sword goes across his shoulders, behind him
    if (fx.behind !== 0) heldSword(ctx, pup, J, alpha);
  }
  function hair(ctx, pup, J, alpha) {
    const s = J.s, C = pal(pup), f = J.facing || 1;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    // the pelt collar: a ruff of coarse fur round the neck
    const nx = J.sh.x, ny = J.sh.y;
    ctx.fillStyle = C.pelt; ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    const n = 9;
    for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), a = Math.PI * (1.12 - 1.24 * u), r = (i % 2 ? 15.5 : 11) * s; ctx.lineTo(nx + Math.cos(a) * r * f, ny - 1 * s + Math.sin(a) * r * 0.62); }
    for (let i = 0; i <= 4; i++) { const u = i / 4; ctx.lineTo(nx + f * U.lerp(-9, 9, 1 - u) * -1 * s, ny - (i % 2 ? 7 : 4) * s); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // a strip of old bandage round his brow, tied behind
    ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
    const sw = Math.sin(pup.t * 4) * 1.5 * s;
    ctx.strokeStyle = INK; ctx.lineWidth = 4.4 * s; ctx.lineCap = 'round';
    const tails = () => { ctx.beginPath(); ctx.moveTo(-9.5 * s, 4 * s); ctx.quadraticCurveTo(-16 * s, 3 * s, -20 * s, -3 * s + sw); ctx.moveTo(-9.5 * s, 4 * s); ctx.quadraticCurveTo(-15 * s, 6 * s, -21 * s, 4 * s - sw); };
    tails(); ctx.stroke(); ctx.strokeStyle = '#d8cdbb'; ctx.lineWidth = 2.4 * s; tails(); ctx.stroke();
    ctx.fillStyle = '#d8cdbb'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s;
    ctx.beginPath(); ctx.moveTo(-10.4 * s, 2.4 * s); ctx.quadraticCurveTo(0, 0.4 * s, 10.6 * s, 2.6 * s); ctx.lineTo(9.4 * s, 6.6 * s); ctx.quadraticCurveTo(0, 5 * s, -9.4 * s, 6.4 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function weapon(ctx, pup, J, alpha) { if (pup.fx.behind === 0) heldSword(ctx, pup, J, alpha); }
  function front(ctx, pup, J, alpha) {
    const s = J.s, C = pal(pup), f = J.facing || 1;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    // a bandaged forearm
    ctx.strokeStyle = '#d8cdbb'; ctx.lineWidth = 1.6 * s;
    const ax = J.hF.x - J.eF.x, ay = J.hF.y - J.eF.y, al = Math.hypot(ax, ay) || 1, px = -ay / al, py = ax / al;
    ctx.beginPath(); for (const u of [0.3, 0.5, 0.7]) { ctx.moveTo(J.eF.x + ax * u + px * 2.7 * s, J.eF.y + ay * u + py * 2.7 * s); ctx.lineTo(J.eF.x + ax * (u + 0.1) - px * 2.7 * s, J.eF.y + ay * (u + 0.1) - py * 2.7 * s); } ctx.stroke();
    // the shoulder plate
    ctx.translate(J.sh.x + f * 1 * s, J.sh.y + 1 * s); ctx.rotate(Math.atan2(J.eF.y - J.sh.y, J.eF.x - J.sh.x));
    ctx.fillStyle = C.plate; ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.moveTo(-5 * s, -7.5 * s); ctx.quadraticCurveTo(10 * s, -9 * s, 13 * s, 0); ctx.quadraticCurveTo(10 * s, 9 * s, -5 * s, 7.5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3 * s, -7.6 * s); ctx.quadraticCurveTo(6 * s, 0, 3 * s, 7.6 * s); ctx.stroke();
    ctx.restore();
  }
  /** his silhouette has the sword in it: it isn't him without it */
  function sil(ctx, pup, J, col, alpha) {
    SL.drawSil(ctx, J, col, 4.8, alpha, false);
    heldSword(ctx, pup, J, alpha, col);
    ctx.globalAlpha = 1;
  }

  // ---------------- the weight ----------------
  /** how much of the sword there's room for between his hand and the floor */
  function room(f, L) {
    const p = f.pup, c = Math.cos(p.pose[2] + p.pose[3] + p.pose[13] - p.pose[10]), h = f.y - p.J.hF.y;
    return f.onGround && c > 0.05 && c * L > h + 9 ? Math.max(34, (h + 9) / c) : L;
  }
  /** what he's carrying: carry (the weight of the swing he's coming out of, for carryT more seconds), grudge (damage taken while hauling) */
  const st = (f) => f.bs || (f.bs = { carry: 0, carryT: 0, grudge: 0, hauling: false });
  const human = (f) => !!(f.ctrl && f.ctrl.human);
  /** he comes out of a swing of weight w with the sword still moving */
  function carry(f, w) { const b = st(f); b.carry = w < 3 ? w : 0; b.carryT = 0.32; }
  function arrive(f, d) {
    const w = d.w, T = f.pup.J.tip, C = pal(f), rgb = w > 2 ? C.hot : C.glow;
    Au().play('weigh', 0.9, w); if (w > 2) Au().play('slab', 0.4);
    FX.add({ type: 'flare', x: T.x, y: T.y, rot: 0.3, life: 0.24, size: 26 + w * 12, color: '255,244,226', add: false });
    FX.ring(f.x, f.y - 4, { r0: 10, r1: 50 + w * 26, life: 0.26, color: rgb, w: 2 + w * 1.6, flat: 0.28 });
    FX.dust(f.x, f.y, 2 + w * 2);
    f.m.cam.shake(1.5 + w * 1.5);
  }
  /** one blow of a swing. dmg is for weight I; the swing's own weight does the rest */
  function cut(f, d, o) {
    return f.hitbox(Object.assign({ element: 'iron', stun: 0.5, clash: d.w < 3, heavy: d.w > 1, guardBreak: d.w > 2, sword: d.w }, o, { dmg: Math.round(o.dmg * d.k) }));
  }
  /** let the sword go somewhere: play keys at u seconds into the swing */
  function play(f, keys, u) { f.pup.set(SL.samplePose(keys, u, TMP), 80); }
  const past = (d, x) => d.pu < x && d.u >= x;

  /** out of one swing and into the next: whatever's been pressed, one weight heavier */
  function onward(f, d, m) {
    const b = f.buf;
    if (!b && !human(f) && !d.asked) { d.asked = true; cpuNext(f, d.w); }
    const B = f.buf;
    if (!B) return false;
    const air = !f.onGround;
    if (B.a === 'ab' && f.cds[B.i] <= 0 && f.abilityOK(B.i)) { f.buf = null; settle(f); carry(f, d.w); f.startAbility(B.i); return true; }
    if (B.a === 'atk') { f.buf = null; settle(f); carry(f, d.w); f.startAttack(air ? 0 : Math.min(2, d.w)); return true; }
    if (B.a === 'ult' && f.canUlt()) { f.buf = null; settle(f); m.startUlt(f); return true; }
    if (B.a === 'dash' && f.dashCd <= 0 && (!air || f.airDashes > 0)) { f.buf = null; settle(f); f.startDash(); return true; }
    if (B.a === 'jump' && f.jumps > 0) { f.buf = null; settle(f); carry(f, d.w); f.doJump(); return true; }
    return false;
  }
  /** put everything a swing borrowed back */
  function settle(f) {
    f.grav = 1; f.armor = 0; f.passThrough = false;
    f.pup.trailOn = null; f.pup.bladeLen = LEN;
    f.pup.fx.noSword = 0; f.pup.fx.edgeUp = 0;
    st(f).hauling = false;
  }
  /** a swing: haul it back (as long as the button's held), then let it go.
      o: wind (the least it takes to get moving), can[w] (when the next move can come out of it), haul(f), go, swing(f, d, dt, m) -> done */
  function swing(o) {
    return Object.assign(o, {
      start(f) {
        const b = st(f), d = f.d;
        f.face();
        d.from = b.carryT > 0 ? b.carry : 0;
        d.w = Math.min(3, d.from + 1);
        d.ph = 0; d.hT = 0; d.cT = 0;
        b.grudge = 0; b.carry = 0; b.hauling = true;
        d.aim = cpuAim(f, d.w); d.rel = Math.random() < 0.4 ? 0.05 : 0.2;
        if (d.from) arrive(f, d);
      },
      update(f, t, dt, m) {
        const d = f.d, b = st(f);
        if (d.ph === 0) {
          d.hT += dt;
          f.armor = 1;
          f.face();
          if (f.onGround) { f.grav = 1; f.vx = U.damp(f.vx, (f.in.mx || 0) * f.def.stats.speed * 0.2, 9, dt); }
          else { f.grav = 0.12; f.vy = Math.min(f.vy, 80); f.vx = U.damp(f.vx, (f.in.mx || 0) * 160, 4, dt); }
          // it shakes in his hands, more the heavier it gets
          SL.copyPose(TMP, o.haul(f));
          const q = 0.012 * d.w * d.w * (d.hT > 0.2 ? 1 : 0);
          TMP[0] += Math.sin(t * 61) * q; TMP[13] += Math.sin(t * 47) * q; TMP[12] += d.w * 1.5;
          f.pup.set(TMP, d.from ? 60 : 30);
          // dash out of it: the feint
          if (d.hT > 0.08 && f.buf && f.buf.a === 'dash' && f.dashCd <= 0 && (f.onGround || f.airDashes > 0)) { f.buf = null; settle(f); f.startDash(); return false; }
          if (d.hT < (d.from ? 0.06 : o.wind)) return false;
          const hold = human(f) ? f.ctrl.holding(f.abI) : d.w < d.aim || (d.up && d.w === d.aim && d.cT < d.rel);
          if (hold && d.w < 3) {
            d.cT += dt;
            if (d.cT >= HAUL) { d.w++; d.cT = 0; d.up = true; arrive(f, d); }
            return false;
          }
          if (hold && d.cT < 1) { d.cT += dt; return false; }
          // let go
          d.clean = !!d.up && d.cT <= CLEAN;
          d.k = MUL[d.w] * (d.clean ? 1.2 : 1);
          d.ph = 1; d.u = 0; d.pu = -1;
          b.hauling = false;
          f.grav = 1; f.armor = d.w > 1 ? 1 : 0;
          f.pup.trailOn = 'blade';
          if (d.clean) { say(f.x, f.y - 178, 'CLEAN', '#fff1dc', 30); FX.light(f.pup.J.tip.x, f.pup.J.tip.y, 160, '255,236,206', 0.2, 0.9); Au().play('ching', 0.5); }
          Au().play('heft', 0.6 + d.w * 0.2);
          if (o.go) o.go(f, d, m);
        } else { d.pu = d.u; d.u += dt; }
        const done = o.swing(f, d, dt, m);
        if (f.state !== 'ability') return false;
        const can = o.can[d.w];
        if (can && d.u >= can && (!d.land || d.landed !== undefined) && onward(f, d, m)) return false;
        if (done) { settle(f); if (d.w < 3) carry(f, d.w); return true; }
        return false;
      },
      cancel(f) { settle(f); st(f).grudge = 0; if (o.stop) o.stop(f); },
    });
  }

  // ---------------- CPU: how long to hold it, and what comes next ----------------
  function cpuAim(f, w) {
    const o = f.opp, L = f.ctrl && f.ctrl.L;
    if (!o || !L) return w;
    const dist = Math.abs(o.x - f.x), busy = o.state === 'attack' || o.state === 'ability';
    const safe = o.state === 'down' || o.state === 'frozen' || o.daze > 0 || dist > 260;
    const r = Math.random();
    if (w > 1) return w;
    if (safe) return r < 0.45 * L.read + 0.2 ? 3 : 2;
    if (o.state === 'block' || o.state === 'blockstun') return r < 0.6 ? 3 : 1;
    return r < (busy ? 0.12 : 0.3) ? 2 : 1;
  }
  function cpuNext(f, w) {
    const o = f.opp, L = f.ctrl && f.ctrl.L;
    if (!o || !L || o.hp <= 0 || Math.random() > L.combo * 0.85) return;
    const dist = Math.abs(o.x - f.x), high = o.y < -90, opts = [];
    const add = (i, k) => { if (f.cds[i] <= 0 && f.abilityOK(i)) for (let n = 0; n < k; n++) opts.push(i); };
    if (o.state === 'down' || o.state === 'getup') return;
    if (dist < 190) { opts.push(-1); add(CLEAVE, high ? 1 : 3); add(HEAVE, high ? 1 : 3); add(FELL, high ? 4 : 2); } else if (dist < 420) { add(FELL, 3); add(HURL, 2); }
    if (!opts.length) return;
    const i = U.pick(opts);
    f.buf = i < 0 ? { a: 'atk', t: 0.2 } : { a: 'ab', i, t: 0.2 };
    void w;
  }

  // ---------------- entities ----------------
  /** the sword standing in the floor, waiting for him */
  class Planted {
    constructor(f, x, y, dir) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.x = x; this.y = y; this.dir = dir; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 1.4 || this.f.state !== 'ability') this.dead = true; }
    draw(ctx) {
      const q = Math.exp(-this.t * 9) * 0.18 * Math.sin(this.t * 60);
      ctx.save(); ctx.translate(this.x - this.dir * 22, this.y - 100); ctx.rotate(Math.PI / 2 - this.dir * 0.2 + q);
      if (this.dir < 0) ctx.scale(1, -1);
      slab(ctx, pal(this.f), 1, LEN - 6, 1, 0, this.t);
      ctx.restore();
    }
  }
  /** the whole picture cut along a line, and the two halves sliding */
  class Split {
    constructor(f, ang, dur, gap) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.ang = ang; this.dur = dur; this.gap = gap; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t >= this.dur) this.dead = true; }
    draw(ctx) {
      const cv = ctx.canvas, W = cv.width, H = cv.height;
      if (!W || !H) return;
      const off = Split.cv || (Split.cv = document.createElement('canvas'));
      if (off.width !== W || off.height !== H) { off.width = W; off.height = H; }
      const g = off.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0);
      // out slowly, back in a snap
      const u = this.t / this.dur, k = u < 0.82 ? U.ease.out(u / 0.82) : 1 - U.ease.in((u - 0.82) / 0.18);
      const px = (Math.min(W, (H * 16) / 9) / 1280), c = Math.cos(this.ang), s = Math.sin(this.ang), R = W + H, sl = this.gap * k * px, op = this.gap * 0.28 * k * px;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
      ctx.fillStyle = '#fff6ea'; ctx.fillRect(0, 0, W, H);
      for (const sd of [1, -1]) {
        ctx.save(); ctx.translate(sd * (c * sl - s * op), sd * (s * sl + c * op));
        ctx.beginPath();
        const x0 = W / 2, y0 = H / 2;
        ctx.moveTo(x0 - c * R, y0 - s * R); ctx.lineTo(x0 + c * R, y0 + s * R);
        ctx.lineTo(x0 + c * R - s * R * sd, y0 + s * R + c * R * sd); ctx.lineTo(x0 - c * R - s * R * sd, y0 - s * R + c * R * sd);
        ctx.closePath(); ctx.clip(); ctx.drawImage(off, 0, 0); ctx.restore();
      }
      ctx.restore();
    }
  }
  class Prop {
    constructor(f, draw, upd, layer) { this.kind = 'fx'; this.layer = layer || 'front'; this.f = f; this.t = 0; this.dead = false; this.fn = draw; this.up = upd; }
    update(dt, m) { this.t += dt; if (this.up) this.up(this, dt, m); }
    draw(ctx, m) { this.fn(ctx, this, m); }
  }

  // ---------------- abilities ----------------
  const icon = (draw) => (ctx, s) => { ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; draw(ctx, s); ctx.restore(); };
  /** a small slab for the icons: grip end at (x0,y0), pointing along a */
  const mini = (ctx, s, x0, y0, a, L) => {
    ctx.save(); ctx.translate(x0 * s, y0 * s); ctx.rotate(a);
    ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.16 * s, 0); ctx.stroke();
    ctx.fillRect(0.14 * s, -0.17 * s, 0.05 * s, 0.34 * s);
    ctx.beginPath(); ctx.moveTo(0.19 * s, -0.12 * s); ctx.lineTo((L - 0.18) * s, -0.13 * s); ctx.lineTo(L * s, 0.13 * s); ctx.lineTo(0.19 * s, 0.12 * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  const HOLD = ' Hold for more weight.';
  const CL = [[0, K.cleave0], [0.05, K.cleave0], [0.1, K.cleave1], [0.16, K.cleave2, U.ease.out], [1, K.cleave2]];
  const HV = [[0, K.heave0], [0.06, K.heave1], [0.14, K.heave2, U.ease.out], [1, K.heave2]];
  const FE = [[0, K.fellA], [0.03, K.fellA], [0.1, K.fell1, U.ease.out], [1, K.fell1]];
  const abilities = [
    swing({
      id: 'cleave', name: 'Cleave', cd: 2.4,
      desc: 'One huge sweep of the sword, right across in front of him.' + HOLD + ' II sends them flying. III is two full turns that drag the foe in, then throw them across the stage.',
      icon: icon((ctx, s) => { mini(ctx, s, -0.42, 0.22, -0.35, 0.92); ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.arc(-0.1 * s, 0.1 * s, 0.46 * s, -1.9, -0.75); ctx.stroke(); }),
      ai: { range: [0, 185], w: 1.2 },
      wind: 0.16, can: [0, 0.24, 0.28, 0],
      haul: () => K.cleave0,
      go(f, d) { if (d.w < 3) f.vx = f.facing * (d.w > 1 ? 640 : 420); },
      swing(f, d, dt, m) {
        const u = d.u;
        if (d.w < 3) {
          play(f, CL, u);
          // it comes round in front of him: end-on, it looks short for an instant
          f.pup.bladeLen = LEN * (1 - 0.62 * Math.sin(Math.PI * U.clamp((u - 0.03) / 0.13, 0, 1)));
          f.vx = U.damp(f.vx, 0, 7, dt);
          if (past(d, 0.1)) cut(f, d, { ox: 100, oy: -62, hw: 96, hh: 48, life: 0.08, dmg: 17, kb: d.w > 1 ? [640, -360] : [230, -60], launch: d.w > 1 });
          if (past(d, 0.17)) f.pup.trailOn = null;
          return u >= 0.44;
        }
        // III: twice round. The sword sweeps through the dark side of the turn behind him
        const N = 2, R = 0.62, th = U.ease.inOut(U.clamp(u / R, 0, 1)) * N * TAU, c = Math.cos(th);
        if (u < R) {
          SL.copyPose(TMP, K.cleave2);
          TMP[2] = c >= 0 ? 1.5 : -1.35; TMP[3] = c >= 0 ? 0.1 : -0.1; TMP[13] = c >= 0 ? 0.08 : -0.15; TMP[0] = 0.12; TMP[6] = 0.6; TMP[7] = -0.5; TMP[8] = -0.6; TMP[9] = -0.25;
          f.pup.set(TMP, 999);
          f.pup.fx.behind = Math.sin(th) < 0 ? 1 : 0;
          f.pup.bladeLen = LEN * Math.max(0.12, Math.abs(c));
          f.vx = U.damp(f.vx, f.facing * 330, 8, dt);
          for (const x of [0.17, 0.36]) if (past(d, x)) { cut(f, d, { ox: 0, oy: -62, hw: 185, hh: 52, life: 0.07, dmg: 7, kb: [150, -90], kbDir: f.opp ? U.sign(f.x - f.opp.x) || f.facing : f.facing, stun: 0.5, guardBreak: false, clash: false }); Au().play('heft', 0.8); m.cam.shake(5); }
          if (past(d, 0.54)) { cut(f, d, { ox: 92, oy: -62, hw: 112, hh: 62, life: 0.1, dmg: 13, kb: [1180, -340], launch: true }); f.vx = f.facing * 520; }
          if (Math.random() < dt * 40) FX.dust(f.x, f.y, 1);
          return false;
        }
        f.pup.fx.behind = 0; f.pup.trailOn = null; f.pup.bladeLen = LEN;
        f.vx = U.damp(f.vx, 0, 9, dt); f.armor = 0;
        f.pose(u < R + 0.12 ? K.cleave2 : K.drag, 16);
        return u >= R + 0.42;
      },
    }),
    swing({
      id: 'heave', name: 'Heave', cd: 3.4,
      desc: 'Drags the sword up out of the floor and throws the foe into the air with it.' + HOLD + ' II tears rocks up too. III takes him up after them, so he can keep hitting.',
      icon: icon((ctx, s) => { mini(ctx, s, -0.16, 0.4, -1.25, 0.86); ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(-0.44 * s, 0.42 * s); ctx.lineTo(0.44 * s, 0.42 * s); ctx.moveTo(0.34 * s, 0.1 * s); ctx.lineTo(0.34 * s, -0.36 * s); ctx.moveTo(0.22 * s, -0.22 * s); ctx.lineTo(0.34 * s, -0.36 * s); ctx.lineTo(0.46 * s, -0.22 * s); ctx.stroke(); }),
      ai: { range: [0, 150], w: 1.1 },
      wind: 0.15, can: [0, 0.24, 0.26, 0.24],
      haul: () => K.heave0,
      go(f, d) { f.vx = f.facing * 300; f.pup.fx.edgeUp = 1; Au().play('scrape', 1); void d; },
      swing(f, d, dt, m) {
        const u = d.u;
        play(f, HV, u);
        f.vx = U.damp(f.vx, 0, 7, dt);
        if (u < 0.08) scrapeFx(f, 3);
        if (past(d, 0.07)) {
          cut(f, d, { ox: 72, oy: -72, hw: 76, hh: 92, life: 0.1, dmg: 16, kb: [d.w > 2 ? 70 : 130, -[0, 780, 880, 1000][d.w]], launch: true });
          if (f.onGround) { FX.rockBurst(f.x + f.facing * 60, f.y - 4, 3 + d.w * 4, 420, 0.8, f.y); FX.decal(f.x + f.facing * 50, f.y, 50, 'crack', 5); }
          if (d.w === 2 && f.onGround) for (let i = 0; i < 3; i++) rock(f, d, i);
          if (d.w > 2) { f.onGround = false; f.plat = null; f.vy = -860; f.vx = f.facing * 90; FX.dust(f.x, f.y, 10); m.cam.shake(8); }
        }
        if (past(d, 0.17)) f.pup.trailOn = null;
        if (d.w > 2 && u > 0.12) f.armor = 0;
        return u >= 0.46;
      },
    }),
    swing({
      id: 'fell', name: 'Fell', cd: 4.4,
      desc: 'Leaps at the foe and brings the whole sword down. In the air it drives them into the floor.' + HOLD + ' II breaks guards. III shakes the entire stage: anyone standing on it goes up. Works in the air.',
      icon: icon((ctx, s) => { mini(ctx, s, -0.3, -0.4, 0.95, 0.88); ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.moveTo(-0.1 * s, 0.42 * s); ctx.lineTo(0.44 * s, 0.42 * s); ctx.stroke(); }),
      ai: { range: [90, 330], w: 1.1, gb: true },
      wind: 0.16, can: [0, 0.1, 0.1, 0],
      haul: (f) => (f.onGround ? K.fell0 : K.fellA),
      go(f, d) {
        const o = f.opp, far = [0, 230, 310, 420][d.w], gap = o ? U.clamp((o.x - f.x) * f.facing - 62, 0, far) : far * 0.6;
        d.land = 1; d.rise = f.onGround ? 0.17 : 0.05; d.vx = (f.facing * gap) / (d.rise + 0.12);
        f.vy = f.onGround ? -640 : -160;
        f.onGround = false; f.plat = null;
        FX.dust(f.x, f.y, 6); Au().play('jump');
      },
      swing(f, d, dt, m) {
        const u = d.u;
        if (d.landed === undefined) {
          f.vx = d.vx;
          if (u < d.rise) { f.pose(K.fellA, 40); f.pup.trailOn = null; return false; }
          if (!d.drop) {
            d.drop = true; d.t0 = u; f.pup.trailOn = 'blade'; f.vy = 700;
          }
          if (!d.cutT && u - d.t0 >= 0.055) {
            d.cutT = true;
            const up = f.opp && !f.opp.onGround;
            cut(f, d, { ox: 62, oy: -38, hw: 70, hh: 84, life: 0.4, once: true, dmg: 18, kb: up ? [160, 980] : [250, -440], launch: true, heavy: true, guardBreak: d.w > 1 });
          }
          f.vy = Math.max(f.vy, u - d.t0 < 0.055 ? 700 : 1300);
          play(f, FE, u - d.t0);
          if ((!f.onGround || !d.cutT) && u < 1.2) return false;
          // down
          d.landed = u; f.vx = 0;
          m.clearHitboxes(f);
          const x = f.x + f.facing * 104;
          slamFx(f, x, f.y, d.w);
          f.pup.trailOn = null;
          if (d.w === 1) cut(f, d, { ox: 90, oy: -30, hw: 62, hh: 34, life: 0.06, dmg: 9, kb: [220, -400], launch: true });
          if (d.w === 2) cut(f, d, { ox: 96, oy: -24, hw: 110, hh: 28, life: 0.07, dmg: 9, kb: [260, -540], launch: true });
          if (d.w === 3) {
            // the floor jumps, all of it
            cut(f, d, { attach: null, flip: false, x: m.arena.width / 2, y: f.y - 4, hw: m.arena.width, hh: 9, life: 0.08, dmg: 8, kb: [120, -760], launch: true, clash: false });
            m.cam.shake(24); Au().play('quake', 1.2); m.flash('255,232,206', 0.25);
            for (let i = -5; i <= 5; i++) { FX.dust(x + i * 120, f.y, 3); FX.rockBurst(x + i * 120, f.y - 2, 2, 360 - Math.abs(i) * 30, 0.8, f.y); }
            for (const i of [-1, 1]) FX.decal(x + i * 170, f.y, 120, 'crack', 7);
          }
          return false;
        }
        // III is in the floor to the guard: he has to get it back out
        const v = u - d.landed;
        f.vx = U.damp(f.vx, 0, 12, dt); f.armor = 0;
        if (d.w > 2 && v > 0.42) { if (!d.pull) { d.pull = true; Au().play('scrape', 1); FX.rockBurst(f.x + f.facing * 90, f.y - 4, 6, 260, 0.7, f.y); } f.pose(K.drag, 18); } else f.pose(K.fell1, 40);
        return v >= [0, 0.28, 0.36, 0.68][d.w];
      },
    }),
    {
      id: 'wall', name: 'Iron Wall', cd: 5,
      desc: 'Stands the sword in the floor and gets behind it. Hold to stay there: it stops everything from the front, and every blow it stops puts a weight on it. Let go and he kicks it over onto the foe.',
      icon: icon((ctx, s) => { mini(ctx, s, 0.02, -0.46, Math.PI / 2, 0.92); ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(-0.4 * s, 0.44 * s); ctx.lineTo(0.42 * s, 0.44 * s); ctx.moveTo(0.44 * s, -0.24 * s); ctx.lineTo(0.28 * s, -0.12 * s); ctx.lineTo(0.44 * s, 0); ctx.stroke(); }),
      ground: true,
      ai: { range: [0, 260], w: 0.5, ground: true, stance: true, cond: (f, o, dist) => dist < 170 && (o.state === 'attack' || o.state === 'ability') },
      start(f) {
        const b = st(f), d = f.d;
        f.face(); f.vx = 0;
        d.w = Math.min(3, (b.carryT > 0 ? b.carry : 0) + 1); d.ph = 0; d.n = 0; b.carry = 0;
        d.max = 0.45 + Math.random() * 0.5;
        Au().play('slab', 0.7); FX.dust(f.x + f.facing * 26, f.y, 5); f.m.cam.shake(3);
      },
      update(f, t, dt, m) {
        const d = f.d;
        if (d.ph === 0) {
          f.pose(K.wall, 50);
          f.vx = U.damp(f.vx, 0, 10, dt);
          const hold = human(f) ? f.ctrl.holding(f.abI) && t < 1.8 : t < d.max && !(d.n && t - d.last > 0.12);
          if (t < 0.24 || hold) return false;
          d.ph = 1; d.u = 0; d.pu = -1; d.k = MUL[d.w]; f.armor = d.w > 1 ? 1 : 0; f.pup.trailOn = 'blade';
          Au().play('heft', 0.6 + d.w * 0.2);
        } else { d.pu = d.u; d.u += dt; }
        const u = d.u;
        f.pose(K.topple, u < 0.12 ? 26 : 34);
        if (past(d, 0.02)) f.vx = f.facing * 260;
        f.vx = U.damp(f.vx, 0, 8, dt);
        if (past(d, 0.1)) {
          cut(f, d, { ox: 96, oy: -50, hw: 86, hh: 62, life: 0.09, dmg: 15, kb: [0, [360, -120], [760, -400], [1120, -430]][d.w], launch: d.w > 1 });
          m.cam.shake(3 + d.w * 3);
        }
        if (past(d, 0.18)) { f.pup.trailOn = null; f.armor = 0; }
        if (d.w < 3 && u >= 0.22 && onward(f, d, m)) return false;
        if (u >= (d.w > 2 ? 0.6 : 0.42)) { settle(f); if (d.w < 3) carry(f, d.w); return true; }
        return false;
      },
      onHitTaken(f, h, src, m, px, py) {
        const d = f.d;
        if (d.ph !== 0 || h.unblockable) return undefined;
        const from = h.kind === 'proj' ? h.x - (h.vx || 0) * 0.05 : src.x;
        if (U.sign(from - f.x) !== f.facing) return undefined;
        d.n++; d.last = f.st;
        if (d.w < 3) d.w++;
        const x = f.x + f.facing * 34;
        f.vx = -f.facing * Math.min(150, 40 + (h.dmg || 0) * 2);
        chips(x, py, 12, 620); FX.ring(x, py, { r0: 8, r1: 70, life: 0.2, color: '255,236,206', w: 6 });
        m.hitstop = Math.max(m.hitstop, 0.07); m.cam.shake(5);
        Au().play('slab', 0.9); Au().play('weigh', 0.8, d.w);
        return 'block';
      },
      cancel(f) { settle(f); },
    },
    swing({
      id: 'hurl', name: 'Hurl', cd: 6.2,
      desc: 'Throws the sword, spinning, through the foe and into the floor. Then he runs after it and rips it back out, upwards.' + HOLD + ' More weight throws it further, and it carries them along with it.',
      icon: icon((ctx, s) => { mini(ctx, s, -0.3, 0.3, -0.75, 0.88); ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.arc(0, 0, 0.46 * s, 0.4, 1.7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 0.46 * s, 3.5, 4.5); ctx.stroke(); }),
      ground: true,
      ai: { range: [220, 700], w: 1, ground: true },
      wind: 0.18, can: [0, 0, 0, 0],
      haul: () => K.hurl0,
      swing(f, d, dt, m) {
        const u = d.u, fx = f.pup.fx;
        if (past(d, 0.05)) {
          const dir = f.facing, W = m.arena.width, far = [0, 360, 560, 900][d.w];
          d.dir = dir; d.tx = U.clamp(f.x + dir * far, 50, W - 50); d.ty = f.y;
          fx.noSword = 1; f.pup.trailOn = null;
          const v = 1500, dist = Math.max(60, Math.abs(d.tx - f.x - dir * 40));
          d.fly = f.proj({
            x: f.x + dir * 40, y: f.y - 74, vx: dir * v, r: 40, life: dist / v, groundDie: false, clashable: false, pierce: true, src: f, sword: d.w,
            element: 'iron', dmg: Math.round(12 * d.k), kb: d.w > 1 ? [820, -240] : [480, -120], kbDir: dir, stun: 0.5, launch: d.w > 1, heavy: d.w > 1, guardBreak: d.w > 2,
            render(ctx, p) {
              const a = p.t * 24 * dir;
              for (let i = 3; i >= 0; i--) {
                ctx.save(); ctx.globalAlpha *= i ? 0.13 : 1; ctx.translate(p.x - dir * i * 16, p.y); ctx.rotate(a - i * 0.5 * dir); ctx.translate(-LEN * 0.42, 0);
                if (dir < 0) ctx.scale(1, -1);
                slab(ctx, pal(p.src), 1, LEN, 1, d.w * 0.7, p.t); ctx.restore();
              }
            },
            onDie(p, mm) {
              if (p.src.state !== 'ability' || p.src.d !== d) return;
              d.stuck = true; d.tx = U.clamp(p.x, 50, W - 50);
              d.P = mm.addEnt(new Planted(p.src, d.tx, d.ty, dir));
              slamFx(p.src, d.tx, d.ty, 1);
            },
          });
          Au().play('throw', 1);
        }
        if (!fx.noSword) {
          if (d.rip === undefined) { f.pose(K.hurl0, 50); return false; }
          // got it: up and out
          const v = u - d.rip;
          play(f, HV, v); fx.edgeUp = 1;
          f.vx = U.damp(f.vx, 0, 9, dt);
          if (v >= 0.07 && !d.hit2) {
            d.hit2 = true; f.pup.trailOn = 'blade';
            cut(f, d, { ox: 62, oy: -70, hw: 84, hh: 90, life: 0.1, dmg: 13, kb: [120, -820], launch: true });
            FX.rockBurst(f.x + f.facing * 40, f.y - 4, 10, 460, 0.9, f.y); m.cam.shake(6); Au().play('heft', 0.9); Au().play('slab', 0.7);
          }
          if (v >= 0.18) { f.pup.trailOn = null; f.armor = 0; }
          if (d.w < 3 && v >= 0.24 && onward(f, d, m)) return false;
          return v >= 0.46;
        }
        // II and III: whoever it hit goes with it, and pops up off the point of it when it lands
        const o = d.carry, S = d.fly;
        if (o && S && !d.let) {
          if (o.state !== 'launched') d.let = true;
          else if (!S.dead) { o.x = U.clamp(S.x - d.dir * 12, 30, m.arena.width - 30); o.vx = d.dir * 500; o.y = U.damp(o.y, -46, 14, dt); o.vy = 0; }
          else { d.let = true; o.vx = d.dir * 30; o.vy = -560; FX.ring(o.x, o.y - 50, { r0: 10, r1: 80, life: 0.2, color: M_RGB, w: 5 }); }
        }
        // after it, empty-handed
        f.armor = 1;
        if (u < 0.16) { f.pose(K.hurl1, 60); f.vx = U.damp(f.vx, 0, 6, dt); return false; }
        f.passThrough = true;
        d.ph2 = (d.ph2 || 0) + dt * 17;
        SL.runPose(TMP, d.ph2, 1.15); f.pup.set(TMP, 30);
        f.vx = d.dir * 1080;
        if (Math.random() < dt * 24) FX.dust(f.x, f.y, 1, -d.dir);
        if (d.stuck && (d.tx - f.x) * d.dir < 34) {
          d.rip = u; fx.noSword = 0; if (d.P) d.P.dead = true;
          f.x = d.tx - d.dir * 30; f.vx = 0; f.passThrough = false; f.pup.snap(K.heave0);
          f.face(); Au().play('scrape', 1);
        } else if (u > 1.5) return true;
        return false;
      },
      stop(f) { if (f.d.fly && !f.d.fly.dead) f.d.fly.dead = true; if (f.d.P) f.d.P.dead = true; },
    }),
  ];
  /** a lump of the floor, thrown up by Heave II */
  function rock(f, d, i) {
    f.proj({
      x: f.x + f.facing * 60, y: f.y - 14, vx: f.facing * (260 + i * 190), vy: -(620 - i * 110), gravity: 1700, r: 13, life: 1.2, dmg: Math.round(4 * d.k), kb: [160, -260], stun: 0.35, launch: true, element: 'earth',
      render(ctx, p) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 9 + i);
        ctx.fillStyle = '#8b7f72'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(-3, -12); ctx.lineTo(10, -8); ctx.lineTo(13, 4); ctx.lineTo(3, 12); ctx.lineTo(-10, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      },
      onDie(p) { FX.rockBurst(p.x, p.y, 5, 200, 0.6, 0); },
    });
  }

  // ---------------- basic string: I, II, III ----------------
  /** each blow counts as its weight, so whatever's cancelled out of it is one heavier */
  const weigh = (w, t) => (f) => {
    if (f.at(t)) { carry(f, w); st(f).carryT = 0.5; Au().play('heft', 0.45 + w * 0.15); if (w === 3) f.m.cam.shake(6); }
    // the CPU doesn't always finish the string
    if (w < 3 && !human(f) && f.at(f.atk.cancel - 0.02) && Math.random() < 0.45) cpuNext(f, w);
  };
  const combo = [
    {
      dur: 0.42, cancel: 0.23, lunge: 190, trail: 'blade', trailT: [0.07, 0.17],
      keys: [[0, K.chop0], [0.08, K.chop0], [0.15, K.chop1, U.ease.out], [0.3, K.chop1], [0.42, K.idle]],
      hits: [{ t: 0.12, life: 0.08, ox: 84, oy: -62, hw: 76, hh: 62, dmg: 18, kb: [150, -30], stun: 0.46, sword: 1 }],
      fx: weigh(1, 0.1),
    },
    {
      dur: 0.46, cancel: 0.25, lunge: 240, trail: 'blade', trailT: [0.06, 0.18],
      keys: [[0, K.chop1], [0.07, K.chop1], [0.16, K.up1, U.ease.out], [0.32, K.up1], [0.46, K.idle]],
      hits: [{ t: 0.11, life: 0.08, ox: 82, oy: -72, hw: 78, hh: 70, dmg: 23, kb: [170, -60], stun: 0.52, heavy: true, sword: 2 }],
      fx: weigh(2, 0.09),
    },
    {
      dur: 0.8, cancel: 0.6, lunge: 330, trail: 'blade', trailT: [0.17, 0.29],
      keys: [[0, K.up1], [0.1, K.leap], [0.18, K.leap], [0.26, K.fell1, U.ease.out], [0.6, K.fell1], [0.8, K.idle]],
      hits: [{ t: 0.23, life: 0.09, ox: 90, oy: -56, hw: 82, hh: 72, dmg: 38, kb: [420, -620], launch: true, heavy: true, guardBreak: true, sword: 3 }],
      fx(f) { weigh(3, 0.2)(f); if (f.at(0.26)) slamFx(f, f.x + f.facing * 104, f.y, 1.6); },
    },
  ];
  const air = {
    dur: 0.5, cancel: 0.32, grav: 0.75, trail: 'blade', trailT: [0.09, 0.22],
    keys: [[0, K.airA], [0.11, K.airA], [0.2, K.airB, U.ease.out], [0.5, K.airB]],
    hits: [{ t: 0.15, life: 0.11, ox: 66, oy: -48, hw: 74, hh: 80, dmg: 24, kb: [220, 420], stun: 0.45, heavy: true, sword: 1 }],
    fx: weigh(1, 0.13),
  };

  // ---------------- ultimate: ONE SWING ----------------
  const ultimate = {
    name: 'One Swing',
    kanji: '一刀',
    desc: 'He starts to haul. The foe hits him three times and he doesn\'t move; the sword just gets bigger. Then he swings it once, through the whole picture. Once per match, at 50% HP or lower.',
    icon: icon((ctx, s) => { mini(ctx, s, -0.42, 0.42, -Math.PI / 4, 1.18); ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.moveTo(-0.44 * s, -0.12 * s); ctx.lineTo(-0.16 * s, -0.4 * s); ctx.moveTo(0.16 * s, 0.4 * s); ctx.lineTo(0.44 * s, 0.12 * s); ctx.stroke(); }),
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true); o.vx = o.vy = 0;
      const mid = U.clamp((f.x + o.x) / 2, 330, W - 330);
      c.d = { dir, fx: mid - dir * 130, far: mid + dir * 150, n: 0, ox: 0 };
      m.gradeT.dark = 0.45; m.grade.tint = '120,16,30'; m.gradeT.tintA = 0.22;
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, p = f.pup, fx = p.fx, C = pal(f);
      const pt = d.pt || 0; d.pt = t;
      const at = (x) => pt < x && t >= x;
      f.facing = dir; f.y = 0; f.onGround = true;
      if (!d.done) { f.x = U.damp(f.x, d.fx, 8, dt); o.y = U.damp(o.y, 0, 14, dt); if (o.y > -3) { o.y = 0; o.onGround = true; } o.facing = -dir; }
      const grow = (b) => { fx.big = U.damp(fx.big || 1, b, 7, dt); p.bladeLen = LEN * fx.big; };
      // ---- he sets his feet ----
      if (t < 0.7) {
        f.pose(K.cleave0, 10); grow(1); fx.wt = 0;
        o.x = U.damp(o.x, d.far, 7, dt); o.pup.set((o.def.poses && o.def.poses.idle) || PO.idle, 12);
        if (at(0.3)) say(f.x, -190, 'Go on, then.', '#f3dfd2', 28);
        if (at(0.05)) Au().play('scrape', 1);
        m.focus = { x: (f.x + o.x) / 2, y: -100, z: 1.25, k: 4 };
        return false;
      }
      // ---- they hit him. It doesn't matter ----
      if (t < 2.5) {
        const i = Math.min(2, Math.floor((t - 0.7) / 0.6)), u = t - 0.7 - i * 0.6;
        const near = d.fx + dir * 58;
        const cb = o.def.combo, mv = cb && cb[i % cb.length] && cb[i % cb.length].keys;
        const blow = (mv && mv[Math.min(mv.length - 1, 1)][1]) || PO.push;
        o.x = u < 0.2 ? U.damp(o.x, near, 20, dt) : u < 0.34 ? near : U.damp(o.x, near + dir * 80, 12, dt);
        o.pup.set(u < 0.13 ? PO.dash : u < 0.34 ? blow : PO.hurt2, u < 0.34 ? 40 : 14);
        SL.copyPose(TMP, i < 1 ? K.cleave0 : K.fell0);
        const q = 0.02 * (i + 1); TMP[0] += Math.sin(t * 57) * q; TMP[13] += Math.sin(t * 43) * q; f.pup.set(TMP, 9);
        if (d.n === i && u >= 0.2) {
          d.n++;
          const w = d.n, J = p.J;
          chips(J.neck.x + dir * 8, J.neck.y + 12, 8, 380); FX.ring(J.neck.x + dir * 10, J.neck.y + 10, { r0: 6, r1: 44, life: 0.16, color: '255,255,255', w: 4 });
          p.flash = 0.05; m.cam.shake(5); m.hitstop = 0.04; Au().play('punch', 0.8);
          d.ringAt = t + 0.16;
        }
        if (d.ringAt && t >= d.ringAt) { d.ringAt = 0; Au().play('weigh', 1.2, d.n); say(f.x, -230, ROMAN[d.n], 'rgb(' + (d.n > 2 ? C.hot : C.glow) + ')', 40 + d.n * 8); FX.ring(f.x, -4, { r0: 20, r1: 110 + d.n * 50, life: 0.35, color: d.n > 2 ? C.hot : C.glow, w: 6, flat: 0.28 }); m.cam.shake(6 + d.n * 3); FX.dust(f.x, 0, 8); m.gradeT.dark = 0.45 + d.n * 0.1; }
        grow([1, 1.35, 1.9, 2.7][d.n]); fx.wt = U.damp(fx.wt || 0, d.n, 8, dt);
        if (Math.random() < dt * 20 * d.n) FX.add({ type: 'ember', x: f.x + U.rand(-90, 90), y: -2, vy: -U.rand(60, 220), life: U.rand(0.5, 1), size: U.rand(3, 6), color: C.glow, layer: 0 });
        m.focus = { x: (f.x + o.x) / 2, y: -110 - d.n * 22, z: 1.3 - d.n * 0.1, k: 3 };
        return false;
      }
      // ---- it goes quiet ----
      if (t < 3.35) {
        const u = t - 2.5;
        SL.copyPose(TMP, K.fell0); TMP[13] += 0.12 * Math.min(1, u); TMP[0] += Math.sin(t * 60) * 0.03; f.pup.set(TMP, 8);
        grow(4.2); fx.wt = 3;
        o.x = U.damp(o.x, d.far, 3, dt); o.pup.set(u < 0.25 ? PO.hurt2 : PO.look, 7);
        if (at(2.5)) { m.gradeT.dark = 0.86; Au().play('bass', 1); }
        if (at(2.95)) say(f.x + dir * 70, -250, 'Mine.', '#f3dfd2', 46);
        m.focus = { x: (f.x + o.x) / 2, y: -190, z: 0.86, k: 3.5 };
        return false;
      }
      // ---- one swing ----
      if (at(3.35)) { d.sw = t; Au().play('heft', 1.6); p.trailOn = 'blade'; }
      if (t < 4.25) {
        const u = t - 3.35;
        play(f, FE, u + 0.03);
        fx.big = 4.2; p.bladeLen = LEN * 4.2;
        if (at(3.47)) {
          m.impact(o.x, -70, 0.12); m.hitstop = 0.1; m.cam.shake(16);
          m.addEnt(new Split(f, -0.42 * dir, 0.72, 58));
          Au().play('slice', 1.2); Au().play('timestop', 0.5);
          p.trailOn = null; m.gradeT.dark = 0.5;
        }
        if (u > 0.12) { o.pup.set(PO.hurt, 30); fx.wt = 3; }
        m.focus = { x: (f.x + o.x) / 2, y: -120, z: 1, k: 6 };
        return false;
      }
      // ---- and the picture slams shut on them ----
      if (at(4.25)) {
        d.done = t;
        fx.big = 1; p.bladeLen = LEN; f.pup.snap(K.fell1);
        slamFx(f, d.fx + dir * 104, 0, 3); FX.rockBurst(o.x, -10, 26, 760, 1.4, 0);
        for (const i of [-1, 0, 1]) FX.decal(o.x + i * 150, 0, 130, 'crack', 8);
        m.flash('255,236,214', 0.7); Au().play('quake', 1.4); Au().play('boom', 0.9);
        m.ultFinish(c, 235, dir * 940, -780);
      }
      const v = t - 4.25;
      fx.wt = Math.max(0, 3 - v * 4); fx.big = 1; p.bladeLen = LEN;
      f.pose(v < 0.5 ? K.fell1 : v < 0.75 ? K.lift : K.idle, v < 0.5 ? 30 : 10);
      fx.behind = v > 0.85 ? 1 : 0;
      if (at(4.8)) { Au().play('scrape', 0.9); }
      m.focus = { x: (f.x + o.x) / 2, y: -140, z: 0.95, k: 4 };
      return v > 1.25;
    },
  };

  // ---------------- CPU game plan: get the weight up while it's safe, and never waste a carry ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, high = o.y < -70;
    if (high && dist < 190 && ai.ok(FELL) && r < 0.4) { ai.press('ab', FELL); return true; }
    if (dist > 260 && dist < 640 && f.onGround && o.onGround && ai.ok(HURL) && r < 0.2) { ai.press('ab', HURL); return true; }
    if (dist > 130 && dist < 330 && o.onGround && ai.ok(FELL) && r < 0.2) { ai.press('ab', FELL); return true; }
    // somebody sitting behind a guard: that's what III is for
    if ((o.state === 'block') && dist < 170 && ai.ok(CLEAVE) && r < 0.35) { ai.press('ab', CLEAVE); return true; }
    return false;
  }

  // ---------------- the three marks at his feet ----------------
  function overlay(ctx, f) {
    const m = f.m, b = f.bs;
    if (!m || m.phase !== 'fight' || !b) return;
    const d = f.d || {}, ab = f.state === 'ability' && d.w ? d : null;
    const now = ab ? ab.w : f.state === 'attack' ? (f.atkAir ? 1 : f.atkI + 1) : b.carryT > 0 ? b.carry : 0;
    if (!now) return;
    const C = pal(f), hauling = ab && ab.ph === 0 && b.hauling, fill = hauling && ab.w < 3 ? U.clamp(ab.cT / HAUL, 0, 1) : 0;
    const hot = hauling && ab.up && ab.cT <= CLEAN;
    const y = f.y + 40, bw = 13, gap = 7;
    ctx.save(); ctx.lineJoin = 'round';
    for (let i = 0; i < 3; i++) {
      const x = f.x + (i - 1) * (bw + gap), h = 13 + i * 5, on = i < now ? 1 : i === now ? fill : 0;
      const box = (k) => { ctx.beginPath(); ctx.moveTo(x - bw / 2 + 3 * k, y - h * k); ctx.lineTo(x + bw / 2 + 3 * k, y - h * k); ctx.lineTo(x + bw / 2, y); ctx.lineTo(x - bw / 2, y); ctx.closePath(); };
      box(1); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
      if (on > 0) { box(on); ctx.fillStyle = hot ? '#ffffff' : 'rgb(' + (now === 3 ? C.hot : C.glow) + ')'; ctx.fill(); }
      box(1); ctx.strokeStyle = INK; ctx.lineWidth = hot ? 3.4 : 2.2; ctx.stroke();
    }
    if (b.grudge > 0) { ctx.font = '700 14px ' + SL.UI.FONT2; ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = '#fff'; ctx.fillStyle = 'rgb(' + C.glow + ')'; ctx.strokeText('GRUDGE ' + Math.round(b.grudge), f.x, y + 17); ctx.fillText('GRUDGE ' + Math.round(b.grudge), f.x, y + 17); }
    ctx.restore();
  }

  const introKeys = [[0, K.rest], [0.95, K.rest], [1.3, K.lift, U.ease.inOut], [1.6, K.idle, U.ease.out], [2.4, K.idle]];

  const BIGSWORD = {
    id: 'bigsword',
    name: 'BIGSWORD',
    title: 'The Whole Weight',
    kanji: '剣',
    element: 'iron',
    elementRGB: M_RGB,
    ghostColor: 'rgb(150,40,54)',
    trailRGB: '214,70,74',
    bio: 'He has carried it so long that nobody asks his name. They look at the sword, and they say what they see, and he answers to that now. He never says who it belonged to. He says it gets lighter if you keep it moving, and that he hasn\'t stopped walking in eleven years.',
    unlock: {
      hint: 'In PLAY mode (Normal or Hard), end one of your matches with your ultimate: the ultimate itself has to be what knocks them out.',
      when: (ev) => ev.type === 'match' && !!ev.mine && !!ev.mine.ultKO,
    },
    style: { color: MAROON, colorBack: MAROON_B, glowRGB: M_RGB, width: 5.2, sil },
    colors: { main: '#8a2233', light: '#f4dcd8', dark: '#35080f' },
    stats: { hp: 1240, speed: 500, jump: 1040, toughness: 0.94 },
    blade: { len: LEN, ang: 0 },
    weapon: true,
    dash: { speed: 1220, dur: 0.19, cd: 0.62, air: 1 },
    ai: { range: [80, 230], abilityRate: 1.15, retreat: 0.15, dashRate: 0.9, counter: WALL, antiProj: WALL, aa: HEAVE, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.cleave0, portrait: K.portrait, victory: K.rest, block: K.wall, lock: K.lift, runArms: [-0.62, 0.1, 0.5, 1.3] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back, hair, weapon, front },
    overlay,
    onHurt(f, src, h, dmg) {
      const b = f.bs;
      if (!b || !b.hauling || f.state !== 'ability') return;
      b.grudge = Math.min(f.maxHp * 0.14, b.grudge + dmg);
    },
    onDealHit(f, o, h, dmg, m) {
      const w = h.sword;
      if (!w) return;
      if (w > 1 && f.d && h === f.d.fly) f.d.carry = o;
      // a heavy one stops everything for a moment
      if (w > 1) m.hitstop = Math.max(m.hitstop, 0.05 + w * 0.028);
      if (w > 2) { m.cam.zoomPunch(0.07); m.impact(o.x, o.y - 60, 0.07); }
      const b = st(f);
      if (b.grudge > 0) {
        const back = Math.min(f.maxHp - f.hp, Math.round(b.grudge * 0.5));
        b.grudge = 0;
        if (back > 0 && f.hp > 0) { f.hp += back; say(f.x, f.y - 190, '+' + back, '#ffb3a6', 26); }
      }
    },
    ambient(f, dt) {
      f.dmgMult = KIT;
      const p = f.pup, fx = p.fx, s = f.state, scripted = s === 'ability' || s === 'attack' || s === 'ult' || s === 'intro' || s === 'victory' || s === 'block' || s === 'blockstun' || s === 'idle' || s === 'lock';
      if (!f.m) { fx.behind = 1; fx.wt = 0; return; }
      const b = st(f), J = p.J;
      if (b.carryT > 0) { b.carryT -= dt; if (b.carryT <= 0) b.carry = 0; }
      if (s !== 'ability') { b.hauling = false; b.grudge = 0; fx.noSword = 0; fx.edgeUp = s === 'attack' && f.atkI === 1 && !f.atkAir ? 1 : 0; if (s !== 'ult') { p.bladeLen = LEN; fx.big = 1; } } else if (f.ab && (f.ab.id !== 'cleave' || f.d.ph === 0)) p.bladeLen = LEN;
      const whirl = s === 'ability' && f.ab && f.ab.id === 'cleave' && f.d.w === 3 && f.d.ph === 1;
      if (!whirl && s !== 'ult' && s !== 'victory' && s !== 'intro') fx.behind = s === 'idle' || s === 'run' || s === 'land' || s === 'air' || s === 'dash' || (s === 'attack' && f.st > f.atk.dur * 0.86) ? 1 : 0;
      if (s !== 'ult') {
        const w = s === 'ability' && f.d.w ? f.d.w + (b.hauling && f.d.w < 3 ? f.d.cT / HAUL * 0.7 : 0) - 0.6 : s === 'attack' ? (f.atkAir ? 0.4 : f.atkI + 0.4) : b.carryT > 0 ? b.carry * 0.5 : 0;
        fx.wt = U.damp(fx.wt || 0, w, 12, dt);
      }
      // off script, the sword goes where its weight takes it: dragged along the floor, over his shoulder, or limp
      let off = 0;
      fx.oneHand = s === 'run' || s === 'dash' ? 1 : 0;
      if (!scripted) {
        const arm = p.pose[2] + p.pose[3] + p.pose[13], rot = p.pose[10];
        const h = (f.y - J.hF.y) / (J.s || 1), floor = -Math.acos(U.clamp((h - 6) / LEN, -0.95, 0.98));
        const want = s === 'down' ? -1.5 : s === 'air' || s === 'land' ? 4.2 : s === 'launched' || s === 'ko' ? (f.onGround ? -1.5 : arm) : f.onGround ? floor : -1.3;
        off = want + rot - arm;
        off = p.bladeAng + U.wrapAngle(off - p.bladeAng);
      } else if (f.onGround && !fx.noSword && (fx.big || 1) < 1.2) {
        // on script, it still doesn't go through the floor: mid-swing it's cut short, otherwise it rides along the top
        const a = p.pose[2] + p.pose[3] + p.pose[13] - p.pose[10], h = f.y - J.hF.y, c = Math.cos(a);
        if (c > 0.05 && c * p.bladeLen > h + 9) {
          const wall = s === 'ability' && f.ab.id === 'wall' && f.d.ph === 0;
          if (!wall) p.bladeLen = Math.max(34, (h + 9) / c);
          if (!p.trailOn && s === 'ability' && !wall) off = U.wrapAngle((Math.sin(a) < 0 ? -1 : 1) * Math.acos(U.clamp((h + 9) / LEN, -0.9, 0.98)) - a);
        }
      }
      if (scripted && Math.abs(p.bladeAng) > Math.PI) p.bladeAng = U.wrapAngle(p.bladeAng);
      p.bladeAng = U.damp(p.bladeAng, off, scripted ? 26 : 15, dt);
      if (s === 'run' && Math.abs(f.vx) > 180) {
        if (Math.random() < dt * 34) scrapeFx(f, 1);
        fx.scr = (fx.scr || 0) - dt; if (fx.scr <= 0) { fx.scr = 0.3; Au().play('scrape', 0.35); }
      }
      if (b.hauling && f.d.w > 1 && Math.random() < dt * 14 * f.d.w) FX.add({ type: 'ember', x: J.tip.x + U.rand(-14, 14), y: J.tip.y + U.rand(-14, 14), vy: -U.rand(30, 110), life: 0.45, size: U.rand(3, 6), color: f.d.w > 2 ? pal(f).hot : pal(f).glow });
    },
    dashFx(f) { if (f.onGround) { FX.dust(f.x, f.y, 6, -f.facing); Au().play('scrape', 0.7); } },
    jumpFx(f) { FX.dust(f.x, f.y, 5); },
    intro(f, tmp, t) {
      // head down behind it; then up onto his shoulder, all of it
      SL.samplePose(introKeys, t, tmp);
      f.pup.fx.behind = t > 1.55 ? 1 : 0;
      if (f.at(1.0)) { Au().play('scrape', 1); FX.rockBurst(f.x + f.facing * 26, f.y - 2, 5, 240, 0.6, f.y); }
      if (f.at(1.62)) { Au().play('slab', 0.8); f.m.cam.shake(5); FX.dust(f.x, f.y, 8); }
    },
    victory(f, tmp, t) {
      // it goes into the floor, and he leans on it
      SL.copyPose(tmp, t < 0.35 ? K.lift : K.rest);
      f.pup.fx.behind = 0;
      if (f.at(0.45)) { Au().play('slab', 0.9); FX.dust(f.x + f.facing * 26, f.y, 8); FX.decal(f.x + f.facing * 26, f.y, 46, 'crack', 8); f.m.cam.shake(5); }
    },
  };
  SL.Roster.push(BIGSWORD);

  // ---------------- finishing them off ----------------
  const kat = (k, t) => k.pt < t && k.t >= t;
  const span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1);
  const focus = (m, x, y, z, kk) => { m.focus = { x, y, z, k: kk || 5 }; };
  /** blood is never recoloured by a skin */
  function untinted(fn) { const prev = FX.tint; FX.tint = null; try { fn(); } finally { FX.tint = prev; } }
  function blood(x, y, n, a, spread, spd) {
    untinted(() => {
      for (let i = 0; i < n; i++) {
        const an = a + U.rand(-spread, spread), sp = U.rand(0.35, 1) * (spd || 420);
        FX.add({ type: 'ember', x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, ay: 1500, drag: 0.6, life: U.rand(0.5, 1.1), size: U.rand(3, 7), color: Math.random() < 0.3 ? BLOOD_D : BLOOD, add: false, floor: 2 });
      }
    });
  }
  function fall(f, dt, m) {
    if (f.y < 0 || f.vy < 0) {
      f.vy += 2600 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.y >= 0) { f.y = 0; f.vy = 0; FX.dust(f.x, 0, 5); }
    } else { f.vx = U.damp(f.vx, 0, 8, dt); f.x += f.vx * dt; }
    f.x = U.clamp(f.x, 60, m.arena.width - 60); f.onGround = f.y >= 0;
  }
  function pool(ctx, x, r) { if (r <= 0.01) return; ctx.fillStyle = 'rgb(' + BLOOD_D + ')'; ctx.beginPath(); ctx.ellipse(x, 3, 74 * r, 8 * Math.min(1, r), 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgb(' + BLOOD + ')'; ctx.beginPath(); ctx.ellipse(x - 6, 2, 56 * r, 5 * Math.min(1, r), 0, 0, TAU); ctx.fill(); }
  /** the body exactly as it stood when the blade went through: the fighter's own puppet moves on, this doesn't */
  function freeze(o) {
    const J = o.pup.J, c = SL.snapJ(J);
    c.up = { x: J.up.x, y: J.up.y }; c.fw = { x: J.fw.x, y: J.fw.y }; c.rot = J.rot || 0;
    return c;
  }
  /** one piece of them: whatever's inside the box, moved by H = { x, y, r } about (px, py) */
  function piece(ctx, o, J, box, H, px, py, cutAt) {
    const p = o.pup, keep = p.J, al = p.alpha, fl = p.flash;
    ctx.save(); ctx.translate(px + H.x, py + H.y); ctx.rotate(H.r); ctx.translate(-px, -py);
    ctx.beginPath(); ctx.rect(box[0], box[1], box[2], box[3]); ctx.clip();
    p.J = J; p.alpha = 1; p.flash = 0;
    try { p.draw(ctx); } finally { p.J = keep; p.alpha = al; p.flash = fl; }
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgb(' + BLOOD + ')'; ctx.beginPath(); ctx.ellipse(cutAt[0], cutAt[1], cutAt[2], cutAt[3], 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** the quick one: he drags it over, and there's one swing, and two of them */
  function killStep(k, dt, m) {
    const f = k.f, o = k.o, d = k.d, p = f.pup, fx = p.fx;
    if (kat(k, 0.01)) { d.dir = U.sign(o.x - f.x) || f.facing; d.pool = 0; f.setState('ult', true); }
    const D = d.dir || f.facing;
    f.facing = D; o.facing = -D; fx.noSword = 0; fx.big = 1;
    const at = (x) => { f.x = U.damp(f.x, U.clamp(x, 60, m.arena.width - 60), 7, dt); };
    if (k.t < 0.55) {
      fall(o, dt, m); if (f.y < 0) fall(f, dt, m);
      o.pup.set(o.onGround ? PO.kneel : PO.launched, 12);
      at(o.x - D * 112); f.pose(K.drag, 14); fx.behind = 1; p.bladeLen = LEN; p.bladeAng = 0;
      if (Math.random() < dt * 40) scrapeFx(f, 1);
      if (kat(k, 0.1)) Au().play('scrape', 1);
      focus(m, (f.x + o.x) / 2, -100, 1.35, 4);
      return false;
    }
    // they get up to face it
    if (k.t < 1.08) {
      const w = k.t < 0.84 ? 2 : 3;
      fx.behind = 0; fx.wt = U.damp(fx.wt || 0, w, 9, dt);
      SL.copyPose(TMP, K.cleave0); TMP[13] += Math.sin(k.t * 50) * 0.03; TMP[0] += Math.sin(k.t * 61) * 0.02; p.set(TMP, 16);
      fall(o, dt, m); o.pup.set(k.t < 0.8 ? PO.getup : PO.hurt2, 12);
      if (kat(k, 0.62)) Au().play('weigh', 1, 2);
      if (kat(k, 0.84)) { Au().play('weigh', 1.2, 3); m.cam.shake(5); }
      focus(m, (f.x + o.x) / 2, -90, 1.55, 5);
      return false;
    }
    if (kat(k, 1.08)) { Au().play('heft', 1.4); p.trailOn = 'blade'; fx.wt = 3; }
    const swung = () => { play(f, CL, (k.t - 1.08) * 1.25); p.bladeLen = room(f, LEN * (1 - 0.5 * Math.sin(Math.PI * U.clamp(((k.t - 1.08) * 1.25 - 0.03) / 0.13, 0, 1)))); };
    if (k.t < 1.2) { swung(); focus(m, (f.x + o.x) / 2, -90, 1.5, 5); return false; }
    if (kat(k, 1.2)) {
      o.pup.snap(PO.hurt2); d.J = freeze(o); d.ox = o.x; d.cy = U.lerp(o.pup.J.hip.y, o.pup.J.neck.y, 0.35); d.px = o.x;
      d.T = { x: 0, y: 0, r: 0, vx: D * 250, vy: -860 }; d.L = { x: 0, y: 0, r: 0 };
      o.kv.hide = true;
      m.addEnt(new Prop(f, (ctx) => {
        pool(ctx, d.px + D * 20, d.pool);
        const mark = [U.lerp(d.J.hip.x, d.J.neck.x, 0.35), d.cy, 7, 3.2], x = d.ox;
        piece(ctx, o, d.J, [x - 320, d.cy, 640, 500], d.L, x, 0, mark);
        piece(ctx, o, d.J, [x - 320, d.cy - 500, 640, 500], d.T, x, d.cy - 26, mark);
      }, (e, dd) => {
        const T = d.T;
        if (!d.down) {
          T.vy += 1900 * dd; T.x += T.vx * dd; T.y += T.vy * dd; T.r += D * 7.5 * dd;
          if (Math.random() < dd * 40) blood(d.ox + T.x, d.cy - 20 + T.y, 1, Math.random() * TAU, 1, 120);
          if (T.y > -d.cy - 12 + 20 && T.vy > 0) { d.down = true; T.r = D * Math.PI / 2 + Math.round((T.r - D * Math.PI / 2) / TAU) * TAU; T.y = -d.cy + 14; blood(d.ox + T.x, -6, 14, -Math.PI / 2, 1.2, 300); Au().play('splat', 1); FX.dust(d.ox + T.x, 0, 5); m.cam.shake(5); }
        } else if (Math.abs(T.vx) > 4) { T.vx = U.damp(T.vx, 0, 6, dd); T.x += T.vx * dd; }
        // the legs take a moment to find out
        if (k.t > 1.9) { d.L.r = U.damp(d.L.r, -D * 1.5, 5, dd); d.L.y = -34 * Math.abs(Math.sin(d.L.r)); }
        if (k.t > 1.7) d.pool = Math.min(1.2, d.pool + dd * 0.8);
      }, 'back'));
      Au().play('slice', 1.1); Au().play('splat', 1); Au().play('slab', 0.8);
      blood(o.x, d.cy, 46, D > 0 ? -0.5 : Math.PI + 0.5, 0.9, 760);
      m.flash('255,230,220', 0.45); m.impact(o.x, d.cy, 0.1); m.cam.shake(20); m.hitstop = 0.14;
      swung();
    }
    const u = k.t - 1.2;
    if (u < 0.55) {
      swung();
      if (u > 0.12) p.trailOn = null;
      if (u < 0.5 && Math.random() < dt * 60) blood(o.x, d.cy, 2, -Math.PI / 2, 0.5, 420);
      focus(m, o.x, -130, 1.25, 4);
      return false;
    }
    // it goes back up on his shoulder. He's already leaving
    p.bladeLen = LEN; fx.wt = U.damp(fx.wt || 0, 0, 5, dt);
    if (kat(k, 1.85)) { const T = p.J.tip; blood(T.x, T.y, 10, D > 0 ? 0.4 : Math.PI - 0.4, 0.5, 420); }
    f.pose(u < 0.95 ? K.lift : K.idle, 9); fx.behind = u > 1.05 ? 1 : 0;
    if (kat(k, 2.25)) Au().play('slab', 0.6);
    focus(m, (f.x + o.x) / 2 + D * 70, -100, 1.15, 2.5);
    return k.t >= 3.0;
  }

  /** the Grand Final: the walk, the haul, the dark */
  function finaleStep(k, dt, m) {
    const f = k.f, o = k.o, d = k.d, p = f.pup, fx = p.fx, C = pal(f);
    if (kat(k, 0.01)) {
      d.dir = U.sign(o.x - f.x) || f.facing; d.pool = 0; d.dark = 0;
      m.gradeT.dark = 0.5; m.grade.tint = '120,16,30'; m.gradeT.tintA = 0.25;
      d.ph = 0;
      m.addEnt(new Prop(f, (ctx) => pool(ctx, o.x, d.pool), null, 'back'));
      // the dark: everything gone but the two of them, cut out of red
      m.addEnt(new Prop(f, (ctx) => {
        if (d.dark <= 0) return;
        ctx.save(); m.cam.screen(ctx); ctx.globalAlpha = Math.min(1, d.dark); ctx.fillStyle = '#6d0f1c'; ctx.fillRect(-20, -20, 1320, 760);
        m.cam.world(ctx); ctx.globalAlpha = 1;
        ctx.fillStyle = '#12060a'; ctx.fillRect(o.x - 3000, 0, 6000, 900);
        p.draw(ctx, { sil: '#12060a', alpha: Math.min(1, d.dark) });
        if (!d.cut) o.pup.draw(ctx, { sil: '#12060a', alpha: Math.min(1, d.dark) });
        if (d.line > 0) { ctx.fillStyle = '#fff4ea'; ctx.fillRect(o.x - 2.5 * d.line, -1400, 5 * d.line, 1402); }
        ctx.restore();
      }, null, 'front'));
    }
    const D = d.dir || f.facing, stand = U.clamp(o.x - D * 106, 60, m.arena.width - 60);
    f.facing = D; o.facing = -D; fx.noSword = 0; fx.big = 1; p.bladeLen = room(f, LEN);
    // ---- the walk ----
    if (k.t < 2.3) {
      fall(o, dt, m); if (f.y < 0) fall(f, dt, m);
      o.pup.set(o.onGround ? PO.kneel : PO.launched, 9);
      if (kat(k, 0.35)) { d.x0 = f.x; if (Math.abs(stand - f.x) < 230) d.x0 = f.x = U.clamp(stand - D * 250, 60, m.arena.width - 60); d.w = Math.abs(stand - d.x0); }
      if (k.t > 0.35) {
        const u = U.ease.inOut(span(k, 0.35, 2.2));
        f.x = U.lerp(d.x0, stand, u); d.ph += dt * 6.2;
        SL.runPose(TMP, d.ph, 0.42); TMP[0] = 0.24; TMP[1] = 0.12; TMP[2] = -0.5; TMP[3] = 0.1; TMP[13] = -0.72; p.set(TMP, 14);
        p.bladeAng = 0; fx.behind = 1; fx.wt = U.damp(fx.wt || 0, 0, 6, dt);
        f.vx = D * 200; if (Math.random() < dt * 30) scrapeFx(f, 1); f.vx = 0;
        const st0 = Math.floor(d.ph / Math.PI); if (st0 !== d.stp) { d.stp = st0; Au().play('land'); FX.dust(f.x, 0, 2); if (st0 % 2) Au().play('scrape', 0.9); }
      } else { f.pose(K.drag, 10); fx.behind = 1; }
      focus(m, U.lerp(f.x, o.x, 0.55), -95, 1.35, 3);
      return false;
    }
    // ---- he looks at them ----
    if (k.t < 3.1) {
      fx.behind = 1; f.pose(K.drag, 8);
      o.pup.set(k.t < 2.7 ? PO.kneel : PO.look, 6);
      if (kat(k, 2.5)) say(f.x, -180, 'It\'s only heavy once.', '#f3dfd2', 28);
      focus(m, (f.x + o.x) / 2, -100, 1.7, 3);
      return false;
    }
    // ---- up it goes ----
    if (k.t < 4.75) {
      const u = k.t - 3.1, w = u < 0.5 ? 1 : u < 1.0 ? 2 : 3;
      fx.behind = 0; fx.wt = U.damp(fx.wt || 0, w, 7, dt);
      SL.lerpPose(TMP, K.heave0, K.fell0, 0);
      const e = U.ease.inOut(U.clamp(u / 1.1, 0, 1));
      SL.lerpPose(TMP, K.lift, K.fell0, e); TMP[13] = U.lerp(-1.9 - TMP[2] - TMP[3] + TAU * 0, K.fell0[13] - 0.75, e);
      // straight up, and held there
      const abs = U.lerp(0.2, Math.PI + 0.18, e); TMP[13] = abs - TMP[2] - TMP[3];
      TMP[0] += Math.sin(k.t * 57) * 0.008 * w; TMP[13] += Math.sin(k.t * 43) * 0.012 * w; p.set(TMP, 16);
      o.pup.set(PO.look, 6);
      for (let i = 0; i < 3; i++) if (kat(k, 3.12 + i * 0.52)) { Au().play('weigh', 1.3, i + 1); FX.ring(f.x, -4, { r0: 16, r1: 90 + i * 60, life: 0.4, color: i > 1 ? C.hot : C.glow, w: 6, flat: 0.28 }); m.cam.shake(4 + i * 3); FX.dust(f.x, 0, 6); m.gradeT.dark = 0.55 + i * 0.12; }
      focus(m, (f.x + o.x) / 2, -150, 1.2 - 0.1 * w, 2.5);
      return false;
    }
    // ---- the dark ----
    if (k.t < 5.55) {
      const u = k.t - 4.75;
      if (kat(k, 4.75)) { d.dark = 1; Au().play('bass', 1.4); Au().stopMusic(0.1); }
      if (u < 0.36) { SL.copyPose(TMP, K.fell0); TMP[13] = Math.PI + 0.3 - TMP[2] - TMP[3]; p.set(TMP, 20); } else play(f, FE, u - 0.36 + 0.05);
      if (kat(k, 5.17)) { d.line = 1; d.cut = true; d.J = freeze(o); d.ox = o.x; d.mx = d.J.head.x; o.kv.hide = true; m.cam.shake(20); Au().play('heft', 1.6); Au().play('slice', 1.3); m.hitstop = 0.18; }
      if (d.line) d.line = Math.max(0.2, 1 - (k.t - 5.17) * 1.5);
      focus(m, (f.x + o.x) / 2, -120, 1.1, 3);
      return false;
    }
    // ---- and the light again ----
    if (kat(k, 5.55)) {
      d.dark = 0; d.line = 0;
      m.addEnt(new Split(f, Math.PI / 2 - 0.02, 0.5, 26));
      d.A = { x: 0, y: 0, r: 0 }; d.B = { x: 0, y: 0, r: 0 };
      m.addEnt(new Prop(f, (ctx) => {
        for (const sd of [-1, 1]) piece(ctx, o, d.J, sd < 0 ? [d.mx - 400, -500, 400, 900] : [d.mx, -500, 400, 900], sd < 0 ? d.A : d.B, d.mx + sd * 10, 0, [d.mx, U.lerp(d.J.neck.y, d.J.hip.y, 0.5), 3, 22]);
      }, (e, dd) => {
        // they stand there a moment longer, then come apart and go down either side
        const u = U.clamp((e.t - 0.35) / 0.75, 0, 1), kk = u * u * u;
        for (const sd of [-1, 1]) { const H = sd < 0 ? d.A : d.B; H.x = sd * (3 + 9 * Math.min(1, e.t * 2) + 16 * kk); H.r = sd * (0.03 + 1.46 * kk); H.y = 4 * kk; }
        if (!d.thud && u >= 1) { d.thud = true; Au().play('splat', 1); Au().play('land'); FX.dust(d.mx - 60, 0, 4); FX.dust(d.mx + 60, 0, 4); m.cam.shake(5); }
        void dd;
      }, 'back'));
      blood(o.x, -60, 90, -Math.PI / 2, 0.8, 1150); blood(o.x, -30, 40, 0, Math.PI, 620);
      slamFx(f, o.x, 0, 3); for (const i of [-1, 0, 1]) FX.decal(o.x + i * 140, 0, 150, 'crack', 12);
      m.flash('255,220,210', 0.6); m.cam.shake(28); m.gradeT.dark = 0.3;
      Au().play('quake', 1.4); Au().play('splat', 1.4); Au().play('boom', 0.8);
      f.pup.snap(K.fell1);
    }
    const v = k.t - 5.55;
    d.pool = Math.min(2.1, v * 0.9);
    // it comes back down as rain
    if (v < 2.4 && Math.random() < dt * 26) blood(o.x + U.rand(-240, 240), -520, 1, Math.PI / 2, 0.1, 300);
    if (v < 0.8 && Math.random() < dt * 60) blood(o.x, -50, 2, -Math.PI / 2, 0.4, 700);
    fx.wt = Math.max(0, 3 - v * 2.4);
    f.pose(v < 1.3 ? K.fell1 : K.rest, v < 1.3 ? 20 : 5); fx.behind = 0;
    if (kat(k, 5.55 + 1.75)) { Au().play('slab', 0.8); FX.dust(f.x + D * 26, 0, 6); m.cam.shake(4); }
    focus(m, (f.x + o.x) / 2, -110, v < 1.3 ? 1.05 : 1.3, 2);
    return v >= 3.3;
  }
  const withSkin = (step) => ({ update(k, dt, m) { const prev = SL.Skins.fxOn(k.f); try { return step(k, dt, m); } finally { SL.Skins.fxOff(prev); } } });
  SL.Kills = SL.Kills || {};
  SL.Kills.bigsword = { kill: withSkin(killStep), finale: withSkin(finaleStep) };
})();
