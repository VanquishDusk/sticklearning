/* =====================================================================
   GIZ — The Last Laugh (circus)
   A clown. Every limb a different colour, and nothing on him but a red
   nose. Nobody has ever seen him arrive anywhere; he is simply there.
   His specials are ACTS (a pie, juggling pins, a balloon dog, a honk
   with a spring-loaded glove behind it, a human cannonball), and he
   strings them into a ROUTINE however he likes: once an act lands he can
   go straight into any act he hasn't done yet in this routine, and each
   act in the routine hits harder than the last. Get all five into one
   routine and it's a STANDING OVATION: every act is ready again.
   His shots are ordinary projectiles: they can be blocked, clash with
   other shots and get knocked out of the air like anyone else's.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 1.72;
  // every limb its own colour
  const RED = '#e2343b', BLUE = '#2f7fe0', YELLOW = '#f2c230', GREEN = '#3db35a', PURPLE = '#8a4fd8', FACE = '#fbf6ee';
  const PARTS = { armF: RED, armB: BLUE, legF: YELLOW, legB: GREEN, torso: PURPLE, head: FACE };
  const PINK_RGB = '255,92,160';
  const CONF = ['226,52,59', '47,127,224', '242,194,48', '61,179,90', '138,79,216', '255,92,160'];
  /** how long after a hit lands the next act can still join the routine */
  const GAP = 1.5;
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];

  // ---------------- poses ----------------
  const K = {
    idle: P(-0.05, 0.14, 0.75, -0.95, -0.7, 1.5, 0.32, -0.45, -0.3, -0.4),
    slap0: P(-0.15, 0.05, -0.9, 0.3, 0.6, 1.2, 0.35, -0.4, -0.35, -0.3),
    slap1: P(0.35, -0.1, 1.75, 0.15, -0.5, 1.0, 0.55, -0.45, -0.5, -0.2),
    spritz: P(0.2, -0.05, 1.55, -0.25, 0.9, 1.6, 0.4, -0.4, -0.4, -0.3),
    kickA: P(-0.25, 0.1, 0.6, 1.3, -0.6, 1.2, 1.1, -1.9, -0.2, -0.2),
    kickB: P(-0.45, 0.25, -0.4, 0.9, 1.4, 0.9, 1.85, -0.05, -0.1, -0.1),
    airKick: P(0.1, 0.2, 2.2, 0.4, -2.2, -0.4, 1.6, -0.2, -1.5, -0.2),
    windup: P(-0.25, 0.1, 3.5, 0.7, 0.7, 1.2, 0.3, -0.3, -0.45, -0.4),
    toss: P(0.35, -0.1, 1.75, 0.05, -0.7, 1.0, 0.55, -0.45, -0.45, -0.3),
    juggleA: P(0.0, -0.35, 1.5, 1.2, 1.1, 1.6, 0.25, -0.3, -0.25, -0.3),
    juggleB: P(0.0, -0.35, 1.1, 1.6, 1.5, 1.2, 0.25, -0.3, -0.25, -0.3),
    twist: P(0.15, 0.25, 1.25, 1.3, 1.35, 1.2, 0.25, -0.35, -0.3, -0.35),
    honk: P(-0.05, 0.05, 0.75, 2.45, -0.6, 1.3, 0.3, -0.3, -0.3, -0.3),
    punchOut: P(0.25, -0.1, 0.75, 2.45, -0.8, 1.0, 0.6, -0.5, -0.5, -0.2),
    crouch: P(0.45, 0.1, 1.0, 1.2, 0.6, 1.4, 1.35, -2.2, 0.9, -2.0),
    fly: P(1.45, -1.1, 1.65, 0.0, 1.5, 0.1, -1.35, -0.1, -1.5, 0.0),
    tuck: P(0.5, 0.2, 1.2, 1.6, 0.8, 1.8, 1.6, -2.4, 1.3, -2.3),
    tada: P(-0.15, -0.25, 2.5, 0.15, -2.5, -0.15, 0.3, -0.2, -0.3, -0.2),
    bow: P(1.15, 0.3, 0.3, 0.3, -1.4, 0.2, 0.15, -0.1, -0.2, -0.1),
    point: P(0.05, -0.05, 1.7, 0.0, -0.5, 1.2, 0.3, -0.3, -0.3, -0.3),
    laugh: P(-0.3, -0.5, 1.2, 2.2, -1.0, 1.9, 0.35, -0.35, -0.3, -0.35),
    cutin: P(0.1, 0.2, 2.6, 0.3, -2.4, -0.3, 0.3, -0.3, -0.3, -0.3),
    charge: P(0.3, 0.2, 1.3, 1.5, 1.2, 1.5, 0.6, -0.9, -0.3, -0.6),
    portrait: P(0.05, 0.15, 0.6, 2.2, -0.2, 1.6, 0.1, -0.05, -0.1, -0.05),
    lookUp: P(-0.25, -0.75, 2.35, 2.1, -0.5, 1.0, 0.3, -0.3, -0.3, -0.3),
    crankA: P(0.25, 0.2, 1.1, 0.2, -0.4, 1.2, 0.3, -0.35, -0.3, -0.35),
    crankB: P(0.3, 0.25, 1.6, 0.9, -0.4, 1.2, 0.3, -0.35, -0.3, -0.35),
    pinPoke: P(0.3, 0.0, 1.6, 0.05, -0.6, 1.3, 0.5, -0.45, -0.4, -0.25),
    shush: P(0.05, 0.15, 0.4, 2.7, -0.4, 1.2, 0.3, -0.3, -0.3, -0.3),
    walk: null,
  };

  // ---------------- confetti, the circus's sparks ----------------
  function confetti(x, y, n, sp) {
    sp = sp || 260;
    for (let i = 0; i < n; i++) FX.add({ type: 'petal', x: x + U.rand(-10, 10), y: y + U.rand(-10, 10), vx: U.rand(-sp, sp), vy: U.rand(-sp * 1.3, sp * 0.3), ay: 700, drag: 2.2, life: U.rand(0.6, 1.1), size: U.rand(3, 5), rot: Math.random() * 6, vr: U.rand(-14, 14), color: CONF[(Math.random() * CONF.length) | 0], add: false, alpha: 1 });
  }
  SL.Elements.circus = {
    rgb: PINK_RGB, card: 'mote', sfx: 'boing',
    hit(x, y, p) { confetti(x, y, Math.round(6 + 6 * p)); },
    jump(x, y) { confetti(x, y, 6, 160); },
    mote(x, y, vx, vy) { FX.add({ type: 'petal', x, y, vx: vx * 0.3, vy: vy * 0.3, drag: 2, life: 0.5, size: 3, rot: Math.random() * 6, vr: 10, color: CONF[(Math.random() * CONF.length) | 0], add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.circus = function (x, y, vx, vy) {
    if (Math.random() < 0.5) FX.add({ type: 'petal', x, y, vx: vx * 0.15 + U.rand(-60, 60), vy: vy * 0.15 - U.rand(40, 120), ay: 600, drag: 2, life: U.rand(0.35, 0.6), size: U.rand(2.5, 4), rot: Math.random() * 6, vr: U.rand(-12, 12), color: CONF[(Math.random() * CONF.length) | 0], add: false });
  };

  // ---------------- props ----------------
  function drawPie(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK;
    // tin
    ctx.fillStyle = '#c9c4bb';
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.lineTo(r * 0.8, r * 0.45); ctx.lineTo(-r * 0.8, r * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
    // a mound of cream, and a cherry
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath(); ctx.moveTo(-r * 1.05, 0);
    for (let i = 0; i <= 6; i++) { const a = Math.PI + (i / 6) * Math.PI; ctx.quadraticCurveTo(Math.cos(a - 0.26) * r * 1.15, Math.sin(a - 0.26) * r * 0.9 - 2, Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.75); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, -r * 0.82, r * 0.22, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function drawPin(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.32, -s, s * 0.28, -s * 0.5, s * 0.14, -s * 0.35);
    ctx.bezierCurveTo(s * 0.55, -s * 0.05, s * 0.5, s * 0.75, 0, s);
    ctx.bezierCurveTo(-s * 0.5, s * 0.75, -s * 0.55, -s * 0.05, -s * 0.14, -s * 0.35);
    ctx.bezierCurveTo(-s * 0.28, -s * 0.5, -s * 0.32, -s, 0, -s);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = RED; ctx.fillRect(-s * 0.2, -s * 0.5, s * 0.4, s * 0.12); ctx.fillRect(-s * 0.26, -s * 0.3, s * 0.52, s * 0.1);
    ctx.restore();
  }
  /** a balloon dog: three sausage balloons and a snout, squeaking along */
  function drawDog(ctx, x, y, s, dir, col, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
    const sq = 1 + Math.sin(t * 14) * 0.05;
    const blob = (cx, cy, rx, ry, a) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, a || 0, 0, TAU); ctx.fill(); ctx.stroke(); };
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.fillStyle = col;
    // legs
    blob(-14, 16, 5, 12, 0.2); blob(14, 16, 5, 12, -0.2);
    // body, tail, neck, head, ears
    blob(0, 0, 22 * sq, 10 / sq);
    blob(-24, -10, 5, 12, -0.6);
    blob(18, -14, 6, 12, 0.4);
    blob(30, -26, 13, 8, 0.1);
    blob(24, -38, 5, 11, -0.3);
    // shine
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.beginPath(); ctx.ellipse(-6, -4, 8, 3, -0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(38, -28, 2.6, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function drawShoe(ctx, x, y, s, dir) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.fillStyle = RED;
    ctx.beginPath(); ctx.moveTo(-10, -8); ctx.quadraticCurveTo(-12, 8, 4, 8); ctx.lineTo(30, 8); ctx.quadraticCurveTo(44, 6, 40, -6); ctx.quadraticCurveTo(30, -16, 10, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(28, -4, 6, 3.5, -0.2, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function drawBottle(ctx, x, y, s, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.lineWidth = 2; ctx.strokeStyle = INK;
    ctx.fillStyle = '#7fd3e8'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-6, -14, 12, 22, 3) : ctx.rect(-6, -14, 12, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c9c4bb'; ctx.fillRect(-4, -22, 8, 8); ctx.strokeRect(-4, -22, 8, 8);
    ctx.beginPath(); ctx.moveTo(4, -20); ctx.lineTo(12, -20); ctx.stroke();
    ctx.restore();
  }
  /** a boxing glove on a zig-zag spring, out from his chest */
  function drawGlove(ctx, x0, y0, x1, y1, s) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux;
    ctx.save();
    ctx.lineWidth = 3 * s; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0);
    const n = 9;
    for (let i = 1; i < n; i++) { const k = i / n, w = (i % 2 ? 9 : -9) * s; ctx.lineTo(x0 + dx * k + px * w, y0 + dy * k + py * w); }
    ctx.lineTo(x1, y1); ctx.stroke();
    ctx.translate(x1, y1); ctx.rotate(Math.atan2(uy, ux));
    ctx.fillStyle = RED; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.ellipse(10 * s, 0, 18 * s, 15 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(6 * s, -12 * s, 7 * s, 6 * s, 0.3, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-10 * s, -9 * s, 6 * s, 18 * s); ctx.strokeRect(-10 * s, -9 * s, 6 * s, 18 * s);
    ctx.restore();
  }
  function drawCannon(ctx, x, y, dir, ang, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.lineWidth = 3; ctx.strokeStyle = INK;
    // barrel, tipped up
    ctx.save(); ctx.translate(0, -34); ctx.rotate(ang);
    ctx.fillStyle = '#2b2a33'; ctx.beginPath(); ctx.moveTo(-40, -20); ctx.lineTo(56, -26); ctx.lineTo(56, 26); ctx.lineTo(-40, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = RED; ctx.fillRect(-10, -22, 12, 44); ctx.fillRect(26, -24, 10, 48);
    ctx.fillStyle = YELLOW; for (const sx of [-26, 14, 44]) { ctx.beginPath(); ctx.arc(sx, 0, 5, 0, TAU); ctx.fill(); }
    ctx.restore();
    // wheel
    ctx.fillStyle = YELLOW; ctx.beginPath(); ctx.arc(-4, -20, 20, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + k; ctx.moveTo(-4 + Math.cos(a) * 18, -20 + Math.sin(a) * 18); ctx.lineTo(-4 - Math.cos(a) * 18, -20 - Math.sin(a) * 18); } ctx.stroke();
    ctx.restore();
  }

  /** a jack-in-the-box, sitting on the floor at (x, 0); lid 0 shut .. 1 flung open; crank angle */
  function drawBox(ctx, x, y, sz, lid, crank, dir) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir || 1, 1);
    const h = sz, w = sz;
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
    // the side panel, a little in perspective
    ctx.fillStyle = BLUE; ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2 + w * 0.22, -h * 0.14); ctx.lineTo(w / 2 + w * 0.22, -h * 1.14); ctx.lineTo(w / 2, -h); ctx.closePath(); ctx.fill(); ctx.stroke();
    // the front, with a big star on it
    ctx.fillStyle = RED; ctx.fillRect(-w / 2, -h, w, h); ctx.strokeRect(-w / 2, -h, w, h);
    ctx.fillStyle = YELLOW; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? w * 0.13 : w * 0.32; ctx.lineTo(Math.cos(a) * r, -h / 2 + Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the crank, on the side
    const cx = w / 2 + w * 0.11, cy = -h * 0.55;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(crank) * w * 0.26, cy + Math.sin(crank) * w * 0.26); ctx.stroke();
    ctx.fillStyle = YELLOW; ctx.beginPath(); ctx.arc(cx + Math.cos(crank) * w * 0.26, cy + Math.sin(crank) * w * 0.26, 5, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, TAU); ctx.fill(); ctx.stroke();
    // the lid, hinged at the back edge
    ctx.save(); ctx.translate(-w / 2, -h); ctx.rotate(-lid * 2.0);
    ctx.fillStyle = GREEN; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w + w * 0.22, -h * 0.14); ctx.lineTo(w * 0.22, -h * 0.14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  /** a striped big-top tent, its base centred on (x, y) */
  function drawTent(ctx, x, y, w, h, wob, a) {
    ctx.save(); ctx.globalAlpha = a === undefined ? 1 : a; ctx.translate(x, y);
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
    const n = 8, roof = h * 0.42;
    const sx = (k) => -w / 2 + k * w;
    // walls: alternate red and white stripes, bulging a little where the wobble pushes
    for (let i = 0; i < n; i++) {
      const k0 = i / n, k1 = (i + 1) / n, b = Math.sin(wob + i) * 6;
      ctx.fillStyle = i % 2 ? '#fffaf0' : RED;
      ctx.beginPath(); ctx.moveTo(sx(k0) * 0.98, -h + roof); ctx.lineTo(sx(k1) * 0.98, -h + roof); ctx.quadraticCurveTo(sx(k1) + b, -roof, sx(k1), 0); ctx.lineTo(sx(k0), 0); ctx.quadraticCurveTo(sx(k0) + b, -roof, sx(k0) * 0.98, -h + roof); ctx.closePath(); ctx.fill();
    }
    ctx.beginPath(); ctx.rect(-w / 2, -h + roof, w, h - roof); ctx.stroke();
    // the roof
    for (let i = 0; i < n; i++) {
      const k0 = i / n, k1 = (i + 1) / n;
      ctx.fillStyle = i % 2 ? RED : '#fffaf0';
      ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(sx(k0) * 1.06, -h + roof); ctx.lineTo(sx(k1) * 1.06, -h + roof); ctx.closePath(); ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(-w * 0.53, -h + roof); ctx.lineTo(w * 0.53, -h + roof); ctx.closePath(); ctx.stroke();
    // scalloped trim, and a flag
    ctx.fillStyle = YELLOW;
    for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(sx((i + 0.5) / n) * 1.04, -h + roof, w / n / 2, 0, Math.PI); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(0, -h - 44); ctx.stroke();
    ctx.fillStyle = BLUE; ctx.beginPath(); ctx.moveTo(0, -h - 44); ctx.quadraticCurveTo(18, -h - 40 + Math.sin(wob * 2) * 4, 32, -h - 36); ctx.lineTo(0, -h - 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    // the door flap
    ctx.fillStyle = INK; ctx.globalAlpha *= 0.85; ctx.beginPath(); ctx.moveTo(-w * 0.1, 0); ctx.lineTo(0, -h * 0.34); ctx.lineTo(w * 0.1, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /** a stickman twisted out of sausage balloons: pts is a saved joint set (see snapJ) */
  function drawBalloonMan(ctx, P2, col, t, a, s) {
    ctx.save(); ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.fillStyle = col;
    const bob = Math.sin(t * 3) * 3;
    const seg = (A, B) => {
      const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2 + bob, L = Math.hypot(B.x - A.x, B.y - A.y);
      ctx.beginPath(); ctx.ellipse(mx, my, L / 2 + 3 * s, 7 * s, Math.atan2(B.y - A.y, B.x - A.x), 0, TAU); ctx.fill(); ctx.stroke();
    };
    for (const [A, B] of [[P2.sh, P2.eB], [P2.eB, P2.hB], [P2.hip, P2.kB], [P2.kB, P2.fB], [P2.neck, P2.hip], [P2.hip, P2.kF], [P2.kF, P2.fF], [P2.sh, P2.eF], [P2.eF, P2.hF]]) seg(A, B);
    ctx.beginPath(); ctx.arc(P2.head.x, P2.head.y + bob, 15 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(P2.head.x - 5 * s, P2.head.y + bob - 6 * s, 5 * s, 3 * s, -0.5, 0, TAU); ctx.fill();
    // the knot, and a curl of string
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(P2.head.x, P2.head.y + bob - 15 * s); ctx.quadraticCurveTo(P2.head.x + 8, P2.head.y + bob - 26 * s, P2.head.x + 2, P2.head.y + bob - 34 * s); ctx.stroke();
    ctx.restore();
  }
  /** a frozen copy of a puppet's joints */
  function snapJ(J) { const o = {}; for (const k of ['head', 'neck', 'sh', 'hip', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) o[k] = { x: J[k].x, y: J[k].y }; o.s = J.s; return o; }
  /** a nose: the one thing he wears */
  function drawNose(ctx, x, y, r) {
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, r + 1.6, 0, TAU); ctx.fill();
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, TAU); ctx.fill();
  }
  function nose(ctx, pup, J, alpha) {
    ctx.globalAlpha = alpha;
    const s = J.s, r = SL.SK.head * s;
    const sq = pup.fx.honk > 0 ? 0.75 : 1;
    drawNose(ctx, J.head.x + J.fw.x * r * 0.92, J.head.y + J.fw.y * r * 0.92 + 1 * s, 5.4 * s * sq);
  }
  /** what's in his hands right now (pup.fx.prop) */
  function props(ctx, pup, J, alpha) {
    const fx = pup.fx, s = J.s, dir = J.facing;
    if (!fx.prop) return;
    ctx.globalAlpha = alpha;
    const t = pup.t;
    if (fx.prop === 'pie') drawPie(ctx, J.hF.x + dir * 4 * s, J.hF.y - 6 * s, 14 * s, dir * 0.3);
    else if (fx.prop === 'seltzer') drawBottle(ctx, J.hF.x, J.hF.y, s * 1.1, dir * 1.4);
    else if (fx.prop === 'shoe') drawShoe(ctx, J.fF.x - dir * 6 * s, J.fF.y, s * 1.5, dir);
    else if (fx.prop === 'juggle') {
      const cx = (J.hF.x + J.hB.x) / 2, cy = Math.min(J.hF.y, J.hB.y) - 30 * s;
      for (let i = 0; i < 3; i++) { const a = t * 9 + i * TAU / 3; drawPin(ctx, cx + Math.cos(a) * 22 * s, cy + Math.sin(a) * 30 * s, 11 * s, a * 2); }
    } else if (fx.prop === 'balloon') {
      const k = fx.bk || 0, cx = (J.hF.x + J.hB.x) / 2, cy = (J.hF.y + J.hB.y) / 2 - 8 * s;
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.fillStyle = fx.bcol || '#ff6fae';
      ctx.beginPath(); ctx.ellipse(cx, cy, (8 + 18 * k) * s, (6 + 6 * k) * s, Math.sin(t * 20) * 0.4, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function glove(ctx, pup, J, alpha) {
    const fx = pup.fx;
    if (!(fx.glove > 0)) return;
    const s = J.s, dir = J.facing, x0 = (J.neck.x + J.hip.x) / 2 + dir * 6 * s, y0 = (J.neck.y + J.hip.y) / 2 - 6 * s;
    ctx.globalAlpha = alpha;
    drawGlove(ctx, x0, y0, x0 + dir * (20 + fx.glove * (fx.gloveR || 150)) * s, y0 - 4 * s, s);
    ctx.globalAlpha = 1;
  }

  // ---------------- the ROUTINE ----------------
  function rtOf(f) { return f.rt || (f.rt = { n: 0, used: [], last: -99, shown: 0 }); }
  const bonus = (n) => 1 + 0.15 * Math.max(0, n - 1);
  /** an act starts: the next act of the routine if one is still going, else a fresh routine */
  function beginAct(f, i) {
    const R = rtOf(f), m = f.m, live = m && m.t - R.last <= GAP && R.n > 0;
    if (!live || R.used.indexOf(i) >= 0) { R.n = 0; R.used = []; R.shown = 0; }
    R.n++; R.used.push(i);
    f.d.act = i; f.d.actN = R.n;
    return R.n;
  }
  /** the hit params every act's blows and shots carry */
  function actHit(f, o) { return Object.assign({ act: f.d.act, actN: f.d.actN, element: 'circus' }, o, { dmg: Math.round(o.dmg * bonus(f.d.actN)) }); }
  /** five different acts in one routine */
  function ovation(f, m) {
    const R = rtOf(f);
    for (let i = 0; i < f.cds.length; i++) f.cds[i] = 0;
    R.n = 0; R.used = []; R.shown = 0;
    FX.text(f.x, f.y - 230, 'STANDING OVATION!', '#ffe27a', 50);
    for (let i = 0; i < 4; i++) confetti(f.x + U.rand(-200, 200), f.y - U.rand(150, 300), 22, 380);
    Au().play('applause', 1); Au().play('cheer', 0.8);
    m.cam.shake(6);
  }
  /** the act on now has landed: go straight into a different one (the player's pick, or the CPU's) */
  function chain(f, m) {
    if (!f.d.landed || f.d.chained) return false;
    const R = rtOf(f), b = f.buf;
    let want = -1;
    if (b && b.a === 'ab') want = b.i;
    else if (f.ctrl instanceof SL.AIController && !f.d.aiTried && f.st > (f.ab.chainAt || 0)) {
      f.d.aiTried = true;
      if (Math.random() < f.ctrl.L.combo) want = nextAct(f);
    }
    if (want < 0 || want === f.abI || R.used.indexOf(want) >= 0 || f.cds[want] > 0 || !f.abilityOK(want)) return false;
    if (b && b.a === 'ab') f.buf = null;
    f.d.chained = true;
    if (f.ab.cancel) f.ab.cancel(f, m);
    m.clearHitboxes(f);
    f.grav = 1; f.armor = 0; f.passThrough = false; f.pup.trailOn = null; f.pup.alpha = 1; f.pup.fx.prop = null; f.pup.fx.glove = 0;
    f.startAbility(want);
    return true;
  }
  /** the CPU's pick for the next act of a routine: one that hasn't been done, that's ready, that suits the range */
  function nextAct(f) {
    const R = rtOf(f), o = f.opp, dist = Math.abs(o.x - f.x);
    const ok = (i) => i !== 3 && R.used.indexOf(i) < 0 && f.cds[i] <= 0 && f.abilityOK(i) && !(f.state === 'ability' && f.abI === i);
    const order = dist > 380 ? [4, 1, 0, 2] : dist > 220 ? [1, 4, 2, 0] : [2, 1, 0, 4];
    for (const i of order) if (ok(i) && Math.random() < 0.8) return i;
    for (const i of order) if (ok(i)) return i;
    return -1;
  }
  /** every act's update goes through here, so it can hand over to the next one */
  function act(ab) {
    const up = ab.update;
    ab.update = function (f, t, dt, m) { if (chain(f, m)) return false; return up(f, t, dt, m); };
    return ab;
  }

  // ---------------- shots ----------------
  function pie(f, m) {
    const o = f.opp, J = f.pup.J, x = J.hF.x, y = J.hF.y - 6, sp = 920, G = 760;
    const dist = Math.max(80, Math.abs(o.x - x)), tt = dist / sp, dy = (o.y - 72) - y;
    const vy = U.clamp((dy - 0.5 * G * tt * tt) / tt, -720, 260);
    return f.proj(actHit(f, {
      x, y, vx: f.facing * sp, vy, gravity: G, r: 17, life: 1.6, dmg: 22, kb: [200, -160], stun: 0.5,
      render(ctx, p) { drawPie(ctx, p.x, p.y, 15, p.t * 9 * U.sign(p.vx)); },
      onHit(p, tg, res) {
        if (res === 'hit' && tg.hp > 0) {
          // cream in the eyes: they can't see to guard, and the CPU loses track of him
          tg.blind = Math.max(tg.blind || 0, 1.6); tg.blindX = tg.x + U.rand(-260, 260);
          FX.text(tg.x, tg.y - 170, 'SPLAT!', '#ffffff', 34);
        }
      },
      onDie(p, mm, why) {
        Au().play('splat', 0.9);
        for (let i = 0; i < 16; i++) FX.add({ type: 'smoke', x: p.x, y: p.y, vx: U.rand(-240, 240), vy: U.rand(-300, 60), ay: 900, drag: 2, life: U.rand(0.3, 0.6), size: U.rand(4, 8), size1: 2, color: '255,250,240', add: false, alpha: 1 });
        if (why === 'ground') FX.decal(p.x, 0, 26, 'scorch', 2);
      },
    }));
  }
  function pin(f, m, i) {
    const o = f.opp, J = f.pup.J, x = J.hF.x, y = J.hF.y - 10, sp = 1250, G = 300;
    const dx = o.x - x, dy = (o.y - 64 + (i - 1) * 18) - y, tt = Math.max(0.12, Math.abs(dx) / sp);
    const vy = U.clamp((dy - 0.5 * G * tt * tt) / tt, -600, 400);
    return f.proj(actHit(f, {
      x, y, vx: (U.sign(dx) || f.facing) * sp, vy, gravity: G, r: 12, life: 1.2, dmg: 12, kb: [140, -80], stun: 0.3, spin: 0,
      render(ctx, p) { drawPin(ctx, p.x, p.y, 13, p.t * 22 * U.sign(p.vx)); },
      onHit(p) { Au().play('clack', 0.8); FX.add({ type: 'star', x: p.x, y: p.y, size: 14, life: 0.25, color: '255,236,120', rot: 0, add: false }); },
      onDie(p, mm, why) { if (why !== 'hit') Au().play('clack', 0.4); },
    }));
  }
  const DOGCOL = ['#ff6fae', '#5fb6ff', '#ffd23f', '#7ee07a'];
  function dog(f, m, col) {
    return f.proj(actHit(f, {
      x: f.x + f.facing * 54, y: -40, vx: f.facing * 240, vy: 0, gravity: 0, groundDie: false, r: 28, life: 3.6, dmg: 32, kb: [380, -680], launch: true, heavy: true, col,
      onUpdate(p, dt, mm) {
        // it bounces along after them, and turns round if it goes past
        const tg = mm.opp(p.owner);
        p.vx = U.damp(p.vx, U.sign(tg.x - p.x) * 300, 1.6, dt);
        p.y = -38 - Math.abs(Math.sin(p.t * 7)) * 34;
        if (Math.random() < dt * 2.5) Au().play('creak', 0.35);
      },
      render(ctx, p) { drawDog(ctx, p.x, p.y + 6, 1.05, U.sign(p.vx) || 1, p.col, p.t); },
      onHit(p, tg, res) { FX.text(tg.x, tg.y - 170, 'POP!', '#ffffff', 40); },
      onDie(p, mm, why) {
        Au().play('pop', 1.2); Au().play('boom', 0.35);
        confetti(p.x, p.y, 26, 360);
        FX.ring(p.x, p.y, { r0: 10, r1: 110, life: 0.25, color: PINK_RGB, w: 5 });
        // run out of air beside them: it still goes off
        if (why === 'expire' && !mm.done) mm.addHitbox({ owner: p.owner, x: p.x, y: p.y, hw: 80, hh: 70, life: 0.06, dmg: Math.round(18 * bonus(p.actN)), kb: [320, -560], launch: true, kbDir: U.sign(mm.opp(p.owner).x - p.x) || 1, element: 'circus', act: 2, actN: p.actN, clash: false });
      },
    }));
  }
  class Cannon {
    constructor(f, x, dir) { this.f = f; this.x = x; this.dir = dir; this.t = 0; this.ang = 0; this.kind = 'fx'; this.layer = 'back'; this.dead = false; this.out = 1.5; this.y = f.y; }
    update(dt) {
      this.t += dt;
      this.ang = U.damp(this.ang, -0.42, 8, dt);
      if (this.t > this.out) { this.dead = true; FX.add({ type: 'smoke', x: this.x, y: this.y - 40, vx: 0, vy: -60, drag: 1.5, life: 0.8, size: 20, size1: 60, color: '230,226,220', add: false, alpha: 0.8 }); confetti(this.x, this.y - 40, 10); }
    }
    draw(ctx) {
      const k = U.clamp(this.t / 0.12, 0, 1);
      ctx.save(); ctx.translate(this.x, this.y); ctx.scale(k, k);
      drawCannon(ctx, 0, 0, this.dir, this.ang, this.t * 3);
      ctx.restore();
    }
  }

  // ---------------- the acts ----------------
  const pieKeys = [[0, K.idle], [0.06, K.windup, U.ease.out], [0.16, K.windup], [0.2, K.toss, U.ease.out], [0.34, K.toss], [0.42, K.idle]];
  const pinKeys = [[0, K.juggleA], [0.1, K.juggleB], [0.2, K.juggleA], [0.3, K.toss, U.ease.out], [0.36, K.juggleA], [0.42, K.toss, U.ease.out], [0.48, K.juggleA], [0.54, K.toss, U.ease.out], [0.72, K.idle]];

  const abilities = [
    act({
      id: 'pie', name: 'Pie in the Face', cd: 3.4,
      desc: 'A cream pie, lobbed right at their face. A pie in the eyes and they can\'t see to guard for a moment. Works in the air.',
      icon: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.45 * s, 0.05 * s); ctx.lineTo(0.45 * s, 0.05 * s); ctx.lineTo(0.35 * s, 0.25 * s); ctx.lineTo(-0.35 * s, 0.25 * s); ctx.fill(); ctx.beginPath(); ctx.arc(0, 0.02 * s, 0.4 * s, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(0, -0.42 * s, 0.1 * s, 0, TAU); ctx.fill(); },
      ai: { range: [220, 900], w: 1.2, poke: true },
      start(f) {
        beginAct(f, 0);
        f.vx *= 0.3;
        if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.2; f.grav = 0.25; }
        f.pup.fx.prop = 'pie';
      },
      update(f, t, dt, m) {
        f.keys(pieKeys, t);
        if (f.at(0.19)) { f.pup.fx.prop = null; pie(f, m); Au().play('throw', 0.9); }
        if (t >= 0.42) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.fx.prop = null; },
    }),
    act({
      id: 'pins', name: 'Juggling Pins', cd: 4.2,
      desc: 'Juggles three pins, then lets them go at the foe one after another. Works in the air.',
      icon: (ctx, s) => { for (const [x, y] of [[-0.28, 0.2], [0, -0.15], [0.28, 0.2]]) { ctx.beginPath(); ctx.ellipse(x * s, y * s, 0.1 * s, 0.24 * s, 0, 0, TAU); ctx.fill(); } },
      ai: { range: [160, 900], w: 1.1 },
      chainAt: 0.56,
      start(f) {
        beginAct(f, 1);
        f.vx *= 0.2;
        if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.2; f.grav = 0.2; }
        f.pup.fx.prop = 'juggle';
        f.d.n = 0;
      },
      update(f, t, dt, m) {
        f.keys(pinKeys, t);
        for (const [i, at] of [[0, 0.32], [1, 0.44], [2, 0.56]]) if (f.at(at)) { pin(f, m, i); Au().play('whoosh', 0.6); f.d.n++; }
        if (f.at(0.56)) f.pup.fx.prop = null;
        if (t >= 0.72) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.fx.prop = null; },
    }),
    act({
      id: 'dog', name: 'Balloon Animal', cd: 6,
      desc: 'Twists up a balloon dog and lets it go. It bounces after the foe and pops when it reaches them (or when it runs out of air beside them).',
      icon: (ctx, s) => { ctx.beginPath(); ctx.ellipse(-0.05 * s, 0.05 * s, 0.3 * s, 0.13 * s, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0.3 * s, -0.2 * s, 0.15 * s, 0.1 * s, 0, 0, TAU); ctx.fill(); ctx.fillRect(-0.25 * s, 0.1 * s, 0.08 * s, 0.25 * s); ctx.fillRect(0.12 * s, 0.1 * s, 0.08 * s, 0.25 * s); },
      ai: { range: [80, 800], w: 1.0 },
      start(f) {
        beginAct(f, 2);
        f.vx = 0;
        f.pup.fx.prop = 'balloon'; f.pup.fx.bk = 0; f.pup.fx.bcol = DOGCOL[(Math.random() * DOGCOL.length) | 0];
        if (!f.onGround) f.grav = 0.3;
      },
      update(f, t, dt, m) {
        f.pose(Math.floor(t * 14) % 2 ? K.twist : K.juggleA, 30);
        f.pup.fx.bk = U.clamp(t / 0.36, 0, 1);
        for (const at of [0.06, 0.18, 0.3]) if (f.at(at)) Au().play('creak', 0.8);
        if (f.at(0.4)) { f.pup.fx.prop = null; dog(f, m, f.pup.fx.bcol); Au().play('boing', 0.7); }
        if (t >= 0.55) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.fx.prop = null; },
    }),
    act({
      id: 'honk', name: 'Honk Honk', cd: 5.5,
      desc: 'He squeezes his nose: HONK. Hit him while it\'s honking and a boxing glove on a spring comes out of his chest at you. Shots that hit it are honked away. If nobody bites, the glove comes out anyway.',
      icon: (ctx, s) => { ctx.beginPath(); ctx.arc(-0.15 * s, 0, 0.26 * s, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(0.1 * s, -0.1 * s); ctx.lineTo(0.45 * s, -0.3 * s); ctx.lineTo(0.45 * s, 0.3 * s); ctx.lineTo(0.1 * s, 0.1 * s); ctx.fill(); },
      ai: { range: [0, 200], w: 0.15, stance: true, cond: (f, o) => o.state === 'attack' || o.state === 'dash' },
      start(f) {
        beginAct(f, 3);
        f.vx = 0;
        f.d.open = true;
        f.pup.fx.honk = 0.5;
        Au().play('honk', 1);
        FX.text(f.x, f.y - 170, 'HONK!', '#ffffff', 34);
      },
      update(f, t, dt, m) {
        const d = f.d, fx = f.pup.fx;
        if (d.cT === undefined) {
          f.pose(K.honk, 30);
          if (f.at(0.28)) { Au().play('honk', 0.8); fx.honk = 0.3; }
          if (t >= 0.6) { d.open = false; d.cT = t; d.weak = true; }
          return false;
        }
        // the glove
        const u = t - d.cT;
        f.pose(K.punchOut, 40);
        fx.gloveR = d.weak ? 110 : 170;
        fx.glove = u < 0.07 ? u / 0.07 : u < 0.3 ? 1 : Math.max(0, 1 - (u - 0.3) / 0.12);
        if (u >= 0.04 && !d.hit) {
          d.hit = true;
          Au().play('boing', 1.1); Au().play('punch', 0.8);
          f.hitbox(actHit(f, d.weak
            ? { ox: 80, oy: -66, hw: 70, hh: 30, life: 0.1, dmg: 16, kb: [380, -260], stun: 0.4, clash: false }
            : { ox: 110, oy: -66, hw: 100, hh: 44, life: 0.12, dmg: 44, kb: [760, -560], launch: true, heavy: true, unblockable: true, clash: false }));
          if (!d.weak) { m.hitstop = Math.max(m.hitstop, 0.05); m.cam.shake(8); }
        }
        if (u >= 0.45) { fx.glove = 0; return true; }
        return false;
      },
      onHitTaken(f, h, src, m) {
        const d = f.d;
        if (!d.open || d.cT !== undefined) return undefined;
        if (h.kind === 'proj') {
          h.dead = true;
          Au().play('honk', 1);
          FX.text(h.x, h.y - 30, 'HONK!', '#ffffff', 30);
          confetti(h.x, h.y, 10);
          return null;
        }
        if (!src || src === f || Math.abs(src.x - f.x) > 260) return undefined;
        d.open = false; d.cT = f.st;
        f.facing = U.sign(src.x - f.x) || f.facing;
        Au().play('honk', 1.2);
        FX.text(f.x, f.y - 190, 'GOTCHA!', '#ffe27a', 36);
        m.hitstop = Math.max(m.hitstop, 0.08);
        return null;
      },
      cancel(f) { f.pup.fx.glove = 0; f.pup.fx.honk = 0; },
    }),
    act({
      id: 'cannon', name: 'Human Cannonball', cd: 7,
      desc: 'A cannon rolls up behind him, he climbs in, and BOOM: he\'s the cannonball. If he hits them, he bounces off; if he doesn\'t, he lands in a heap.',
      icon: (ctx, s) => { ctx.save(); ctx.rotate(-0.4); ctx.fillRect(-0.4 * s, -0.14 * s, 0.75 * s, 0.28 * s); ctx.restore(); ctx.beginPath(); ctx.arc(-0.1 * s, 0.25 * s, 0.17 * s, 0, TAU); ctx.fill(); },
      ai: { range: [260, 820], w: 0.7, cond: (f, o, d, dy) => Math.abs(dy) < 120 && o.state !== 'attack' && o.state !== 'ability' },
      chainAt: 0.3,
      start(f, m) {
        beginAct(f, 4);
        f.vx = 0;
        f.d.ph = 0;
        f.d.cn = m.addEnt(new Cannon(f, f.x - f.facing * 10, f.facing));
        Au().play('creak', 0.8);
      },
      update(f, t, dt, m) {
        const d = f.d;
        if (d.ph === 0) {
          // he hops in
          f.pose(K.crouch, 30);
          f.grav = 1;
          f.pup.alpha = U.clamp(1 - (t - 0.06) / 0.12, 0, 1);
          if (t >= 0.26) {
            d.ph = 1;
            f.pup.alpha = 1;
            const a = -0.42, cx = d.cn.x + f.facing * Math.cos(a) * 70, cy = d.cn.y - 34 + Math.sin(a) * 70;
            f.x = cx; f.y = Math.min(f.y, cy + 40);
            f.vx = f.facing * 1450; f.vy = -520;
            f.onGround = false; f.plat = null;
            f.grav = 0.55;
            f.hitbox(actHit(f, { ox: 20, oy: -50, hw: 50, hh: 46, life: 1.4, dmg: 40, kb: [560, -620], launch: true, heavy: true, clash: false }));
            FX.add({ type: 'smoke', x: cx, y: cy - 30, vx: f.facing * 120, vy: -40, drag: 2, life: 0.8, size: 20, size1: 70, color: '230,226,220', add: false, alpha: 0.85 });
            FX.fireBurst(cx, cy - 30, 10, 220, 0.7);
            confetti(cx, cy - 30, 18, 300);
            m.cam.shake(10);
            Au().play('boom', 0.9); Au().play('whoosh');
          }
          return false;
        }
        if (d.ph === 1) {
          const tk = SL.copyPose(f._tmp2, K.fly); tk[10] = Math.atan2(f.vy, Math.abs(f.vx)) * f.facing * 0.6; f.pup.set(tk, 30);
          f.pup.trailOn = 'hands';
          if (d.landed) {
            m.clearHitboxes(f);
            d.ph = 2; d.t2 = t;
            f.vx = -f.facing * 300; f.vy = -560; f.grav = 1;
            Au().play('boing', 1);
            return false;
          }
          if (f.onGround) { m.clearHitboxes(f); d.ph = 3; d.t3 = t; FX.dust(f.x, f.y, 10); Au().play('land'); f.vx *= 0.3; return false; }
          if (t > 1.8) { f.grav = 1; return true; }
          return false;
        }
        if (d.ph === 2) {
          const tk = SL.copyPose(f._tmp2, K.tuck); tk[10] = -(t - d.t2) * 16 * f.facing; f.pup.set(tk, 50);
          f.pup.trailOn = null;
          return t - d.t2 > 0.32 || f.onGround;
        }
        // a heap on the floor, then up
        f.pose(PO.crouch || K.crouch, 20);
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pup.trailOn = null;
        return t - d.t3 > 0.2;
      },
      cancel(f) { f.pup.alpha = 1; f.grav = 1; f.pup.trailOn = null; },
    }),
  ];

  // ---------------- ultimate: SEND IN THE CLOWNS ----------------
  const CLOWN_COLS = [RED, BLUE, YELLOW, GREEN, PURPLE, '#ff6fae', '#ff8a2a', '#22c1c3'];
  const pick = (a) => a[(Math.random() * a.length) | 0];
  function clownDef() {
    const st = { color: pick(CLOWN_COLS), width: 5.6, parts: { armF: pick(CLOWN_COLS), armB: pick(CLOWN_COLS), legF: pick(CLOWN_COLS), legB: pick(CLOWN_COLS), torso: pick(CLOWN_COLS), head: FACE } };
    st.colorBack = st.color;
    return { id: 'clown', style: st, poses: { idle: K.idle }, decor: { hair: nose } };
  }
  class Clown {
    constructor(x, dir) {
      this.p = new SL.Puppet(clownDef(), 0.62); this.p.snap(K.idle); this.p.fx.honk = 0;
      this.x = x; this.y = 0; this.vx = 0; this.vy = 0; this.dir = dir; this.on = true; this.ph = 0; this.seed = Math.random() * 10;
    }
    update(dt) {
      this.vy += 2400 * dt; this.x += this.vx * dt; this.y += this.vy * dt;
      if (this.y >= 0) { this.y = 0; this.vy = 0; }
      this.p.place(this.x, this.y, this.dir, this.y >= -1);
      this.p.update(dt);
    }
    draw(ctx) { if (this.on) this.p.draw(ctx); }
  }
  function drawCar(ctx, x, y, dir, wob, door) {
    ctx.save(); ctx.translate(x, y + Math.sin(wob) * 2); ctx.scale(dir, 1);
    ctx.lineWidth = 3; ctx.strokeStyle = INK;
    // a body far too small for anyone
    ctx.fillStyle = YELLOW;
    ctx.beginPath(); ctx.moveTo(-60, -20); ctx.lineTo(-56, -56); ctx.quadraticCurveTo(-40, -86, 0, -86); ctx.quadraticCurveTo(34, -86, 44, -54); ctx.lineTo(66, -48); ctx.lineTo(66, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#bfe8ff'; ctx.beginPath(); ctx.moveTo(-40, -56); ctx.quadraticCurveTo(-30, -78, -2, -78); ctx.lineTo(-2, -56); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -56); ctx.lineTo(6, -78); ctx.quadraticCurveTo(28, -78, 36, -56); ctx.closePath(); ctx.fill(); ctx.stroke();
    // the door, swinging open
    ctx.save(); ctx.translate(-8, -54); ctx.scale(1 - door * 0.85, 1);
    ctx.fillStyle = RED; ctx.fillRect(-26, 0, 40, 32); ctx.strokeRect(-26, 0, 40, 32);
    ctx.restore();
    if (door > 0.3) { ctx.fillStyle = INK; ctx.globalAlpha = door * 0.6; ctx.fillRect(-30, -54, 40 * door, 32); ctx.globalAlpha = 1; }
    for (const wx of [-36, 42]) { ctx.fillStyle = '#2b2a33'; ctx.beginPath(); ctx.arc(wx, -16, 16, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c9c4bb'; ctx.beginPath(); ctx.arc(wx, -16, 6, 0, TAU); ctx.fill(); }
    // and a little horn on the bonnet
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(58, -56, 7, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  const ultimate = {
    name: 'Send in the Clowns',
    kanji: '道化総出',
    desc: 'A tiny clown car pulls up. Far too many clowns climb out of it, bury the foe in a brawl, and stuff them in the car. The car drives off. It does not get far. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.45 * s, 0.15 * s); ctx.lineTo(-0.4 * s, -0.15 * s); ctx.quadraticCurveTo(0, -0.42 * s, 0.3 * s, -0.12 * s); ctx.lineTo(0.45 * s, -0.08 * s); ctx.lineTo(0.45 * s, 0.15 * s); ctx.fill(); ctx.beginPath(); ctx.arc(-0.25 * s, 0.22 * s, 0.11 * s, 0, TAU); ctx.arc(0.28 * s, 0.22 * s, 0.11 * s, 0, TAU); ctx.fill(); },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const ox = U.clamp(o.x, 260, W - 260);
      c.d = { dir, ox, carX: dir > 0 ? Math.max(-200, f.x - 900) : Math.min(W + 200, f.x + 900), carT: ox - dir * 150, clowns: [], door: 0, wob: 0, cloud: 0, inCar: false, car: true };
      const d = c.d;
      d.ent = m.addEnt({ kind: 'fx', layer: 'front', dead: false, update() {}, draw(ctx) {
        for (const cl of d.clowns) if (cl.behind) cl.draw(ctx);
        if (d.car) drawCar(ctx, d.carX, 0, d.cdir || dir, d.wob, d.door);
        for (const cl of d.clowns) if (!cl.behind) cl.draw(ctx);
        if (d.cloud > 0.02) {
          // the brawl: a dust cloud with bits sticking out of it
          ctx.save(); ctx.globalAlpha = d.cloud;
          for (let i = 0; i < 9; i++) {
            const a = i / 9 * TAU + m.t * 3, r = 58 + Math.sin(m.t * 9 + i * 2) * 14;
            ctx.fillStyle = i % 2 ? '#efe7da' : '#e2d6c4'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(d.ox + Math.cos(a) * r * 0.9, -70 + Math.sin(a) * r * 0.6, 46 + (i % 3) * 8, 0, TAU); ctx.fill(); ctx.stroke();
          }
          ctx.restore();
        }
      } });
      Au().play('honk', 1); Au().play('rev', 0.8);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      f.facing = dir;
      d.wob += dt * 30;
      for (const cl of d.clowns) cl.update(dt);
      // ---- the car pulls up ----
      if (t < 1.2) {
        d.carX = U.damp(d.carX, d.carT, 3.2, dt);
        d.cdir = dir;
        f.pose(t < 0.6 ? K.honk : K.point, 12);
        f.pup.fx.honk = t < 0.6 ? 0.2 : 0;
        if (cross(0.3)) Au().play('honk', 1);
        if (cross(0.85)) { Au().play('honk', 1); FX.text(d.carT, -150, 'HONK HONK', '#ffffff', 34); }
        o.x = U.damp(o.x, d.ox, 6, dt); o.y = 0; o.onGround = true;
        o.facing = -dir; o.pup.set(PO.look || PO.stand, 8);
        m.focus = { x: (f.x + d.ox) / 2, y: -140, z: 0.95, k: 3 };
        return false;
      }
      // ---- far too many clowns get out ----
      if (t < 2.5) {
        d.door = U.damp(d.door, 1, 10, dt);
        f.pose(K.tada, 10);
        for (let i = 0; i < 12; i++) if (cross(1.25 + i * 0.1)) {
          const cl = new Clown(d.carX - dir * 10, dir); cl.vx = dir * U.rand(260, 520); cl.vy = -U.rand(500, 800); cl.y = -40;
          d.clowns.push(cl);
          Au().play(i % 3 ? 'boing' : 'honk', 0.5);
        }
        for (const cl of d.clowns) {
          const tx = d.ox + U.rand(-30, 30);
          if (cl.y >= 0) { cl.vx = U.damp(cl.vx, U.sign(tx - cl.x) * 380, 4, dt); SL.walkPose(cl.p.tgt, t * 14 + cl.seed); }
          else cl.p.set(K.tuck, 20);
        }
        o.pup.set(PO.hurt, 10);
        if (cross(2.0)) FX.text(d.ox, -220, '...HOW MANY?', '#ffffff', 34);
        m.focus = { x: (d.carX + d.ox) / 2, y: -140, z: 1.0, k: 3 };
        return false;
      }
      // ---- the brawl ----
      if (t < 4.5) {
        d.cloud = U.damp(d.cloud, 1, 8, dt);
        f.pose(t % 0.6 < 0.3 ? K.laugh : K.tada, 12);
        for (const cl of d.clowns) {
          cl.behind = cl.seed > 5;
          cl.x = U.damp(cl.x, d.ox + Math.sin(t * 7 + cl.seed) * 50, 6, dt);
          if (cl.y >= 0 && Math.random() < dt * 4) cl.vy = -U.rand(300, 600);
          const tk = SL.copyPose(cl.p.tgt, Math.random() < 0.5 ? K.slap1 : K.kickB); tk[10] = Math.sin(t * 9 + cl.seed) * 0.6; cl.dir = Math.random() < 0.5 ? 1 : -1;
        }
        o.x = d.ox; o.pup.set(Math.floor(t * 8) % 2 ? PO.hurt : PO.launched, 20);
        for (let i = 0; i < 10; i++) if (cross(2.6 + i * 0.18)) {
          m.ultHit(c, 7, { stop: 0.015, shake: 5, sfx: i % 3 ? 'punch' : 'boing', power: 0.8 });
          FX.add({ type: 'star', x: d.ox + U.rand(-70, 70), y: -70 + U.rand(-60, 50), size: U.rand(18, 30), life: 0.3, color: '255,236,120', rot: Math.random() * 6, add: false });
          confetti(d.ox + U.rand(-60, 60), -90, 6);
          if (i % 4 === 1) Au().play('honk', 0.6);
          if (i % 4 === 3) Au().play('splat', 0.6);
        }
        if (cross(3.4)) FX.text(d.ox, -240, 'BONK!', '#ffe27a', 44);
        m.cam.shake(3);
        m.focus = { x: d.ox, y: -110, z: 1.25, k: 4 };
        return false;
      }
      // ---- into the car with them, and everybody else too ----
      if (t < 5.6) {
        d.cloud = U.damp(d.cloud, 0, 8, dt);
        f.pose(K.point, 10);
        const u = U.clamp((t - 4.5) / 0.6, 0, 1);
        o.x = U.lerp(d.ox, d.carX, u); o.y = -120 * Math.sin(u * Math.PI) - 20 * (1 - u); o.onGround = false;
        o.pup.set(PO.launched, 20);
        o.pup.alpha = u >= 1 ? 0 : 1;
        for (const cl of d.clowns) {
          cl.behind = false;
          const k = U.clamp((t - 4.6 - cl.seed * 0.05) / 0.4, 0, 1);
          cl.x = U.lerp(cl.x, d.carX, k * 0.25); if (k >= 1 && cl.on) { cl.on = false; Au().play('boing', 0.3); }
          if (k > 0 && cl.y >= 0) cl.vy = -420;
          cl.p.set(K.tuck, 20);
        }
        if (cross(5.4)) { d.door = 0; Au().play('thunk', 0.8); FX.text(d.carX, -180, 'SQUEEZE', '#ffffff', 30); }
        m.focus = { x: (d.ox + d.carX) / 2, y: -130, z: 1.05, k: 3 };
        return false;
      }
      // ---- the car drives off. It does not get far ----
      const W = m.arena.width;
      if (t < 6.6) {
        f.pose(K.tada, 10);
        if (cross(5.65)) { Au().play('rev', 1); Au().play('honk', 1); }
        d.cdir = dir;
        d.carX += dir * U.lerp(200, 1300, (t - 5.6)) * dt;
        o.x = d.carX; o.y = -40;
        if (Math.random() < dt * 30) FX.add({ type: 'smoke', x: d.carX - dir * 60, y: -16, vx: -dir * 100, vy: -40, drag: 2, life: 0.5, size: 8, size1: 24, color: '200,196,190', add: false, alpha: 0.7 });
        m.focus = { x: (f.x + d.carX) / 2, y: -140, z: 0.85, k: 3 };
        return false;
      }
      if (cross(6.6) || (!d.boomed && t >= 6.6)) {
        d.boomed = true; d.car = false;
        o.pup.alpha = 1;
        o.x = d.carX; o.y = -60;
        confetti(d.carX, -60, 90, 620);
        FX.fireBurst(d.carX, -50, 30, 420, 1.2);
        FX.ring(d.carX, -60, { r0: 20, r1: 260, life: 0.4, color: PINK_RGB, w: 9 });
        for (let i = 0; i < 6; i++) FX.add({ type: 'star', x: d.carX + U.rand(-90, 90), y: -60 + U.rand(-80, 40), size: U.rand(20, 34), life: 0.5, color: CONF[i % CONF.length], rot: Math.random() * 6, add: false });
        m.flash('255,240,200', 0.5);
        Au().play('boom', 1.2); Au().play('honk', 1);
        FX.text(d.carX, -260, 'TA-DA!', '#ffe27a', 60);
        m.ultFinish(c, 40, dir * 700, -900);
        f.pose(K.bow, 8);
      }
      f.pose(t < 7.3 ? K.tada : K.bow, 8);
      m.focus = { x: (f.x + o.x) / 2, y: -160, z: 0.9, k: 3 };
      if (t >= 7.6) { if (d.ent) d.ent.dead = true; return true; }
      return false;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 130, trail: 'handF', trailT: [0.03, 0.15],
      keys: [[0, K.slap0], [0.07, K.slap1, U.ease.out], [0.17, K.slap1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 46, oy: -76, hw: 36, hh: 24, dmg: 21, kb: [160, -30], stun: 0.32 }],
      fx(f) { if (f.at(0.07)) { Au().play('palm', 0.8); } },
    },
    {
      dur: 0.32, cancel: 0.18, lunge: 90,
      keys: [[0, K.idle], [0.05, K.spritz, U.ease.out], [0.26, K.spritz], [0.32, K.idle]],
      hits: [{ t: 0.08, life: 0.06, ox: 62, oy: -78, hw: 46, hh: 20, dmg: 12, kb: [120, -20], stun: 0.3 }, { t: 0.17, life: 0.06, ox: 66, oy: -78, hw: 50, hh: 20, dmg: 12, kb: [200, -40], stun: 0.34 }],
      fx(f, t) {
        f.pup.fx.prop = t < 0.3 ? 'seltzer' : null;
        if (t > 0.06 && t < 0.24) {
          const J = f.pup.J;
          for (let i = 0; i < 3; i++) FX.add({ type: 'line', x: J.hF.x + f.facing * 10, y: J.hF.y - 14, vx: f.facing * U.rand(600, 900), vy: U.rand(-60, 60), drag: 3, life: 0.2, size: 3, len: 10, rot: f.facing > 0 ? 0 : Math.PI, color: '190,235,255', add: false });
          if (f.at(0.07)) Au().play('sand', 0.7);
        }
      },
    },
    {
      dur: 0.5, cancel: 0.32, lunge: 200, trail: 'footF', trailT: [0.1, 0.3],
      keys: [[0, K.kickA], [0.12, K.kickA], [0.18, K.kickB, U.ease.out], [0.34, K.kickB], [0.5, K.idle]],
      hits: [{ t: 0.17, life: 0.1, ox: 62, oy: -60, hw: 52, hh: 30, dmg: 36, kb: [560, -420], launch: true, heavy: true }],
      fx(f, t) {
        f.pup.fx.prop = t > 0.08 && t < 0.42 ? 'shoe' : null;
        if (f.at(0.17)) Au().play('boing', 0.9);
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.5, trail: 'feet', trailT: [0.04, 0.26],
    keys: [[0, K.airKick], [0.12, K.airKick], [0.42, PO.fall]],
    hits: [{ t: 0.12, life: 0.14, ox: 30, oy: -46, hw: 48, hh: 46, dmg: 28, kb: [260, -240], stun: 0.35 }],
    fx(f, t) { const tk = SL.copyPose(f._tmp2, K.airKick); tk[10] = t * 24 * f.facing; f.pup.set(tk, 60); },
  };

  const introKeys = [[0, K.bow], [0.4, K.bow], [0.75, K.tada, U.ease.out], [1.2, K.tada], [1.5, K.idle]];

  // ---------------- CPU game plan: a routine every time something lands ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, R = rtOf(f);
    const m = f.m, live = m.t - R.last <= GAP && R.n > 0;
    // something just landed: keep the routine going with an act we haven't done yet
    if (live && r < 0.8 * ai.L.combo + 0.1) { const i = nextAct(f); if (i >= 0) { ai.press('ab', i); return true; } }
    // a guard: the balloon dog doesn't care, it just keeps coming
    if ((o.state === 'block' || o.state === 'blockstun') && dist < 300 && ai.ok(2) && r < 0.4) { ai.press('ab', 2); return true; }
    // a runaway gets a pie
    if (dist > 420 && dist < 850 && Math.abs(c.dy) < 200 && ai.ok(0) && r < 0.25) { ai.press('ab', 0); return true; }
    return false;
  }

  const STYLE = { color: PURPLE, colorBack: PURPLE, glowRGB: PINK_RGB, width: 6, parts: PARTS };
  const GIZ = {
    id: 'giz',
    name: 'GIZ',
    title: 'The Last Laugh',
    kanji: '笑',
    element: 'circus',
    elementRGB: PINK_RGB,
    ghostColor: 'rgb(255,92,160)',
    trailRGB: PINK_RGB,
    bio: 'Nobody knows where he came from. Nobody saw him sign up. He was in the bracket one morning, and he has not stopped smiling since. Every one of his specials is an act, and he puts them together however he likes.',
    style: STYLE,
    colors: { main: PURPLE, light: YELLOW, dark: '#4a2a78' },
    stats: { hp: 1300, speed: 520, jump: 1080, jumps: 2 },
    dash: { speed: 1350, dur: 0.2, cd: 0.5, air: 1 },
    ai: { range: [70, 300], abilityRate: 1.1, retreat: 0.25, dashRate: 1.2, ender: 2, enderRate: 0.8, counter: 3, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.tada, runArms: [0.9, 1.6, -0.6, 1.6] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { hair: nose, weapon: props, front: glove },
    // anything he lands keeps the routine alive; an act landing is what lets the next one start straight away
    onDealHit(f, o, h, dmg, m) {
      const R = rtOf(f);
      R.last = f.m ? f.m.t : 0;
      if (h.act === undefined) return;
      if (f.state === 'ability' && f.abI === h.act) f.d.landed = true;
      if (h.actN >= 2 && R.shown < h.actN && R.n === h.actN) {
        R.shown = h.actN;
        FX.text(f.x, f.y - 200, 'ACT ' + ROMAN[Math.min(5, h.actN)] + '!', CONF_HEX[h.actN % CONF_HEX.length], 30 + h.actN * 5);
        Au().play(h.actN >= 4 ? 'cheer' : 'applause', 0.5);
        if (h.actN >= 5) ovation(f, f.m);
      }
    },
    ambient(f, dt) {
      f.dmgMult = KIT;
      f.pup.fx.owner = f;
      const fx = f.pup.fx;
      if (fx.honk > 0) fx.honk -= dt;
      if (!f.m) return;
      if (f.state !== 'ability' && f.state !== 'attack') { fx.prop = null; fx.glove = 0; }
      if (f.state === 'run' && Math.random() < dt * 3) Au().play('creak', 0.12);
    },
    dashFx(f) { confetti(f.x, f.y - 50, 8, 220); Au().play('boing', 0.4); },
    jumpFx(f) { confetti(f.x, f.y - 5, 8, 180); Au().play('boing', 0.5); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.75)) { confetti(f.x, f.y - 120, 30, 360); Au().play('honk', 0.9); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.4 ? K.tada : t < 1.4 ? K.laugh : K.bow);
      if (t > 0.4 && t < 1.4) tmp[0] += Math.sin(t * 30) * 0.08;
      if (f.at(0.3)) { confetti(f.x, f.y - 120, 40, 420); Au().play('honk', 1); }
      if (f.at(0.7)) Au().play('applause', 0.6);
    },
  };
  const CONF_HEX = ['#ffe27a', '#ff6fae', '#5fb6ff', '#7ee07a', '#ffb04a'];

  SL.Roster.push(GIZ);
  SL.GizKit = { K, nose, drawBox, drawTent, drawBalloonMan, snapJ, drawNose, drawPie, drawPin, drawDog, drawCar, drawCannon, drawGlove, confetti, PARTS, FACE, RED, BLUE, YELLOW, GREEN, PURPLE, PINK_RGB, CONF, Clown, clownDef };
})();
