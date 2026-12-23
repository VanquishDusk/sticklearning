/* =====================================================================
   GRUDU — The Living Mountain (earth)
   A geomancer with stone gauntlets. Slow, armoured and patient, and the
   ground does what he asks it to.
   PLATES: the longer he fights the more of the mountain grows on him. Every
   blow he lands (and every one he takes) builds a plate of stone, up to
   three; each one takes the edge off what hits him, and with all three on
   his next special is a MOUNTAIN one, and spends them.
   How his stone is drawn: grudu-stone.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, G = SL.GruduStone, { sin, cos, min, max, PI } = Math;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const STONE = '#8d7456', STONE_L = '#b59c78', STONE_D = '#6b5038';
  const SRGB = '166,124,82';

  // ---------------- element ----------------
  SL.Elements.earth = {
    rgb: SRGB, card: 'rock', sfx: 'rock',
    hit(x, y, p) { FX.rockBurst(x, y, 6 * p, 380, 0.8); Au().play('rock', 0.7); },
    jump(x, y) { FX.rockBurst(x, y, 6, 260, 0.6, y); },
    mote(x, y, vx, vy) { FX.add({ type: 'rock', x, y, vx, vy, life: 0.4, size: 7, rot: Math.random() * 6, vr: 8, add: false, fill: STONE, color: '28,27,31' }); },
  };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.2, -0.05, 0.9, 1.9, 0.6, 2.1, 0.62, -0.68, -0.58, -0.4),
    block: P(-0.05, 0.2, 1.0, 2.4, 0.9, 2.5, 0.58, -0.62, -0.5, -0.35),
    jab0: P(0.12, -0.05, 0.6, 2.3, 0.6, 2.1, 0.62, -0.68, -0.58, -0.4),
    jab1: P(0.42, -0.1, 1.6, 0.05, 0.5, 2.0, 0.85, -0.6, -0.72, -0.2),
    hook0: P(0.0, -0.05, 0.9, 1.9, -0.3, 1.6, 0.6, -0.65, -0.55, -0.4),
    hook1: P(0.5, -0.12, 0.4, 2.2, 1.55, 0.35, 0.88, -0.6, -0.75, -0.2),
    hammer0: P(-0.25, -0.3, 3.0, 0.5, 2.8, 0.6, 0.6, -0.5, -0.5, -0.3),
    hammer1: P(0.75, 0.1, 1.3, 0.3, 1.1, 0.4, 1.15, -1.2, -0.7, -0.6),
    airS0: P(-0.2, -0.2, 3.0, 0.4, 2.9, 0.4, 1.2, -1.6, 0.3, -1.2),
    airS1: P(0.6, 0.1, 1.0, 0.2, 0.9, 0.3, 1.1, -1.6, 0.4, -1.3),
    stomp0: P(0.0, -0.1, 0.9, 1.8, 0.6, 2.0, 1.75, -1.7, -0.2, -0.2),
    stomp1: P(0.25, 0.05, 0.8, 1.8, 0.5, 2.0, 0.95, -0.8, -0.75, -0.3),
    shove: P(0.55, -0.15, 1.55, 0.0, -0.6, 0.9, 1.0, -0.7, -0.85, -0.1),
    gp0: P(-0.15, -0.3, 2.9, 0.3, 2.8, 0.4, 0.5, -0.5, -0.5, -0.3),
    gp1: P(1.05, 0.35, 0.45, 0.0, 0.35, 0.1, 1.45, -1.95, -0.6, -1.2),
    lift: P(-0.05, -0.4, 3.0, 0.3, 2.9, 0.35, 0.55, -0.6, -0.55, -0.5),
    crouch: P(0.5, -0.2, 0.8, 1.2, 0.6, 1.3, 1.35, -2.1, -0.35, -1.6),
    palmUp: P(0.1, -0.3, 1.2, 1.9, 1.0, 2.0, 0.7, -0.9, -0.6, -0.5),
    victory: P(-0.05, -0.25, 1.5, 1.6, 1.3, 1.75, 0.45, -0.35, -0.5, -0.25),
    introA: P(0.3, 0.2, 0.9, 1.6, 0.7, 1.7, 0.6, -0.65, -0.55, -0.4),
    introB: P(0.15, -0.2, 1.25, 1.65, 1.2, 1.75, 0.65, -0.7, -0.6, -0.4),
    cutin: P(0.2, -0.15, 1.5, 0.1, 0.9, 2.2, 0.45, -0.35, -0.45, -0.25),
    charge: P(1.05, 0.35, 0.45, 0.0, 0.35, 0.1, 1.45, -1.95, -0.6, -1.2),
    heroLand: P(0.55, 0.15, 0.25, 0.05, -0.9, 0.9, 1.35, -2.05, -0.15, -1.55),
    smash: P(0.9, 0.2, 1.0, 0.2, 0.9, 0.25, 1.4, -1.8, 0.2, -1.6),
    portrait: P(0.08, -0.05, 0.6, 2.2, 0.3, 2.3, 0.12, -0.05, -0.12, -0.05),
    // the string: an open palm, the back of a hand, his own forehead, and the floor
    palm0: P(-0.05, 0.05, 0.3, 2.3, 0.9, 1.9, 0.6, -0.7, -0.5, -0.35),
    palm1: P(0.5, -0.16, 1.58, 0.02, -0.55, 1.5, 1.02, -0.8, -0.85, -0.08),
    back0: P(0.36, 0.1, 0.1, 2.5, 0.5, 1.7, 0.85, -0.8, -0.6, -0.3),
    back1: P(-0.02, -0.12, 1.75, -0.08, -1.0, 0.9, 0.95, -0.7, -0.75, -0.15),
    butt0: P(-0.5, -0.55, -0.5, 1.2, -0.8, 1.2, 0.75, -0.7, -0.5, -0.4),
    butt1: P(0.98, 0.42, -0.9, 0.6, -1.2, 0.5, 1.2, -1.15, -0.95, -0.05),
    flop0: P(-0.2, -0.3, 2.6, 0.5, 2.4, 0.6, 1.3, -1.8, 0.6, -1.6),
    flop1: P(1.42, -0.5, 2.2, 0.15, 1.9, 0.2, 0.25, -0.15, -0.1, -0.2),
    // the standing stone
    grip: P(0.95, 0.1, 0.62, 0.05, 0.5, 0.1, 1.35, -1.85, -0.55, -1.15),
    heave: P(-0.12, -0.2, 1.55, 0.2, 1.4, 0.25, 0.95, -1.1, -0.6, -0.4),
    swingB: P(-0.42, -0.1, 3.5, 0.45, 3.3, 0.5, 0.8, -0.8, -0.65, -0.35),
    swingF: P(0.78, 0.05, 1.2, 0.12, 1.08, 0.18, 1.3, -1.35, -0.85, -0.12),
    swingU: P(-0.35, -0.4, 2.9, 0.1, 2.75, 0.15, 0.75, -0.7, -0.7, -0.2),
    // the skipping stone
    skim0: P(0.5, -0.25, -1.1, 0.5, 0.9, 1.4, 1.25, -1.7, -0.5, -0.9),
    skim1: P(0.72, -0.2, 1.35, 0.0, -0.9, 0.9, 1.4, -1.5, -0.95, -0.1),
    // riding it
    stamp0: P(-0.15, -0.1, 1.9, 0.9, 1.6, 1.0, 1.9, -1.9, -0.15, -0.15),
    surf: P(0.28, -0.2, 1.75, 0.35, -1.5, 0.35, 1.05, -1.35, -0.75, -0.95),
    summit: P(-0.12, -0.35, 2.5, 0.35, -2.5, -0.3, 0.45, -0.35, -0.45, -0.25),
    elbow: P(0.95, 0.1, 1.9, 2.35, 0.2, 1.8, 1.25, -1.9, 0.5, -1.7),
    curl: P(1.15, 0.7, 1.3, 1.7, 1.1, 1.8, 2.0, -2.55, 1.7, -2.5),
    listen: P(0.72, 0.35, 0.5, 0.1, -0.6, 1.4, 1.5, -2.3, -0.3, -1.6),
    folded: P(0.02, -0.15, 0.75, 2.0, 0.6, 2.2, 0.32, -0.2, -0.32, -0.12),
  };

  // ---------------- drawing helpers ----------------
  /** an irregular rock polygon (unit radius), cached per seed */
  const rockCache = new Map();
  function rockPts(seed, n) {
    const key = seed + '|' + n;
    let p = rockCache.get(key);
    if (p) return p;
    p = [];
    let r = seed * 9301 + 17;
    for (let i = 0; i < n; i++) {
      r = (r * 9301 + 49297) % 233280;
      const a = (i / n) * TAU, rr = 0.78 + 0.22 * (r / 233280);
      p.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    rockCache.set(key, p);
    return p;
  }
  function drawRock(ctx, x, y, rw, rh, rot, seed, fill) {
    const pts = rockPts(seed, 9);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const X = pts[i][0] * rw, Y = pts[i][1] * rh;
      if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    }
    ctx.closePath();
    ctx.fillStyle = fill || STONE;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    // light facet + crack
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(pts[5][0] * rw * 0.8, pts[5][1] * rh * 0.8);
    ctx.lineTo(pts[6][0] * rw * 0.8, pts[6][1] * rh * 0.8);
    ctx.lineTo(0, -rh * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pts[1][0] * rw * 0.9, pts[1][1] * rh * 0.9);
    ctx.lineTo(rw * 0.15, rh * 0.1);
    ctx.lineTo(rw * 0.3, -rh * 0.2);
    ctx.stroke();
    ctx.restore();
  }
  /** a rectangular slab / column of stone with ink outline and strata lines */
  function drawSlab(ctx, x, y, w, h, rot, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.fillStyle = fill || STONE;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-w / 2, h / 2);
    ctx.lineTo(-w / 2 + 2, -h / 2 + 8);
    ctx.lineTo(-w / 2 + 10, -h / 2);
    ctx.lineTo(w / 2 - 6, -h / 2 + 3);
    ctx.lineTo(w / 2, -h / 2 + 12);
    ctx.lineTo(w / 2 - 2, h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let yy = -h / 2 + 26; yy < h / 2 - 10; yy += 34) {
      ctx.moveTo(-w / 2 + 6, yy);
      ctx.lineTo(-w / 6, yy + 4);
      ctx.lineTo(w / 6, yy - 2);
      ctx.lineTo(w / 2 - 8, yy + 3);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(-w / 2 + 6, -h / 2 + 8, w * 0.22, h - 16);
    ctx.restore();
  }
  /** pointed stone spike rising from the ground */
  function drawSpike(ctx, x, y, w, h, lean) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x - w * 0.18 + lean, y - h * 0.6);
    ctx.lineTo(x + lean * 1.6, y - h);
    ctx.lineTo(x + w * 0.22 + lean, y - h * 0.55);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fillStyle = STONE;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.3, y - 2);
    ctx.lineTo(x - w * 0.1 + lean, y - h * 0.6);
    ctx.lineTo(x + lean * 1.5, y - h * 0.95);
    ctx.lineTo(x - w * 0.05, y - 2);
    ctx.closePath();
    ctx.fill();
  }
  /** the stone gauntlet worn over a hand */
  function gauntlet(ctx, e, h, s, size, flash) {
    const ang = Math.atan2(h.y - e.y, h.x - e.x);
    const k = s * size;
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-9 * k, -8 * k);
    ctx.lineTo(5 * k, -10.5 * k);
    ctx.lineTo(12.5 * k, -6 * k);
    ctx.lineTo(13.5 * k, 5.5 * k);
    ctx.lineTo(6 * k, 10 * k);
    ctx.lineTo(-8 * k, 9 * k);
    ctx.lineTo(-11 * k, 0);
    ctx.closePath();
    ctx.fillStyle = flash ? '#ffffff' : STONE;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6 * s;
    ctx.stroke();
    // knuckle ridge + cuff band
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(7 * k, -8 * k); ctx.lineTo(9 * k, 0); ctx.lineTo(7 * k, 8 * k);
    ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#3f6f24';
    ctx.beginPath();
    ctx.moveTo(-9 * k, -8 * k); ctx.lineTo(-5 * k, -8.6 * k); ctx.lineTo(-4 * k, 9 * k); ctx.lineTo(-8 * k, 9 * k); ctx.lineTo(-11 * k, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function fistDust(f, hand, n) {
    const J = f.pup.J, h = hand === 'B' ? J.hB : J.hF;
    for (let i = 0; i < n; i++) FX.add({ type: 'rock', x: h.x + U.rand(-6, 6), y: h.y + U.rand(-6, 6), vx: U.rand(-90, 90) + f.facing * 60, vy: U.rand(-200, -40), ay: 1400, life: 0.5, size: U.rand(2.5, 5), rot: Math.random() * 6, vr: U.rand(-10, 10), add: false, floor: f.y, fill: STONE, color: '28,27,31' });
  }
  // ---------------- PLATES ----------------
  /** overall damage scale, for balancing */
  const KIT = 0.91;
  const MENHIR = 0, SKIP = 1, SLIDE = 2, SUMMIT = 3, SLEEP = 4;
  const say = (x, y, s, c, n) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, c || G.RUNE, n || 30); };
  /** more of the mountain on him */
  function grow(f, n) {
    if (!f.m || f.state === 'ko' || f.state === 'ult') return;
    const a = f.rock || 0, b = f.rock = min(3, a + n); if (Math.floor(b) <= Math.floor(a)) return;
    f.rockT = 0; const J = f.pup.J, q = [J.sh, J.hip, J.head][Math.floor(b) - 1]; FX.rockBurst(q.x, q.y, 6, 220, 0.6, f.y); Au().play('rock', 0.6);
    if (b >= 3) { say(f.x, f.y - 190, 'MOUNTAIN!', G.RUNE, 44); FX.ring(f.x, f.y - 60, { r0: 20, r1: 220, life: 0.45, color: G.RUNE_RGB, w: 9 }); FX.ring(f.x, f.y, { r0: 20, r1: 260, life: 0.5, color: SRGB, w: 8, flat: 0.2, add: false }); f.m.cam.shake(8); Au().play('quake', 0.5); }
  }
  /** is this one a MOUNTAIN one? (it spends what he's wearing) */
  function spend(f) {
    if ((f.rock || 0) < 3) return false; f.rock = 0; f.m.cam.zoomPunch(0.03); FX.ring(f.x, f.y - 60, { r0: 160, r1: 20, life: 0.25, color: G.RUNE_RGB, w: 7 }); Au().play('quake', 0.4); return true;
  }
  /** what's grown on him: a shoulder, then a chest, then a brow */
  function drawPlates(ctx, f) {
    const n = Math.floor(f.rock || 0), J = f.pup.J, s = J.s, dir = J.facing; if (f.pup.alpha < 0.5 || f.state === 'ko') return;
    const pop = (i) => (i === n - 1 && f.rockT < 0.2 ? 0.4 + 0.6 * U.ease.out(f.rockT / 0.2) + 0.35 * sin(min(1, f.rockT / 0.2) * PI) : 1), lit = n >= 3 ? 0.75 + 0.25 * sin(f.pup.t * 8) : 0;
    if (n > 1) { const x = U.lerp(J.neck.x, J.hip.x, 0.52), y = U.lerp(J.neck.y, J.hip.y, 0.52), a = Math.atan2(J.hip.y - J.neck.y, J.hip.x - J.neck.x) - PI / 2; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(dir * pop(1) * s, pop(1) * s); G.poly(ctx, [-9, -17, 6, -18, 13, -8, 11, 8, 4, 17, -7, 16, -10, 4]); G.inked(ctx, G.S1, 2.4); ctx.fillStyle = G.S2; G.poly(ctx, [-7, -15, 5, -16, 8, -9, -2, -4, -7, 6]); ctx.fill(); G.spiral(ctx, 3, 1, 6, lit); ctx.restore(); }
    if (n > 0) { ctx.save(); ctx.translate(J.sh.x - dir * 1 * s, J.sh.y - 1 * s); ctx.scale(pop(0) * s, pop(0) * s); G.rock(ctx, 0, 0, 12.5, 0.4, 5, { moss: true, w: 2.3 }); ctx.restore(); }
    if (n > 2) { ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.rotate(Math.atan2(J.up.x, -J.up.y)); ctx.scale(dir * pop(2) * s, pop(2) * s); G.poly(ctx, [-13, 1, -14, -8, -7, -15, 4, -16, 13, -9, 17, -1, 10, 2, 8, -3, -4, -4, -7, 4]); G.inked(ctx, G.S1, 2.4); ctx.fillStyle = G.G1; G.poly(ctx, [-13, -7, -7, -14, 4, -15, 11, -9, 5, -8, 1, -11, -4, -7, -8, -10]); ctx.fill(); ctx.fillStyle = 'rgba(' + G.RUNE_RGB + ',0.45)'; ctx.beginPath(); ctx.arc(6, 1, 5, 0, TAU); ctx.fill(); ctx.fillStyle = G.RUNE; ctx.beginPath(); ctx.arc(6, 1, 2.6, 0, TAU); ctx.fill(); ctx.restore(); }
    // three small stones over his head, filling up
    if (!f.m || f.m.phase !== 'fight') return; const y = f.y - 158 * (f.size || 1), r = f.rock || 0;
    for (let i = 0; i < 3; i++) { const k = U.clamp(r - i, 0, 1), x = f.x + (i - 1) * 18; G.poly(ctx, [x - 7, y + 1, x - 3.5, y - 6, x + 3.5, y - 6.5, x + 7, y, x + 3.5, y + 6, x - 4, y + 5.5]); ctx.fillStyle = 'rgba(40,34,30,0.35)'; ctx.fill(); if (k > 0.02) { ctx.save(); ctx.clip(); ctx.fillStyle = r >= 3 ? G.RUNE : k >= 1 ? G.S2 : G.S1; ctx.fillRect(x - 8, y + 7 - 14 * k, 16, 14); ctx.restore(); } G.poly(ctx, [x - 7, y + 1, x - 3.5, y - 6, x + 3.5, y - 6.5, x + 7, y, x + 3.5, y + 6, x - 4, y + 5.5]); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
  }

  // ---------------- icons ----------------
  const tri = (ctx, s, ...p) => { ctx.beginPath(); for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i] * s, p[i + 1] * s); ctx.closePath(); ctx.fill(); };
  const ICONS = {
    menhir(ctx, s) { ctx.save(); ctx.rotate(-0.75); tri(ctx, s, -0.5, -0.05, -0.2, -0.1, 0.36, -0.17, 0.5, -0.1, 0.5, 0.1, 0.36, 0.17, -0.2, 0.1, -0.5, 0.05); ctx.restore(); ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.arc(-0.2 * s, 0.24 * s, 0.6 * s, -0.55, 0.25); ctx.stroke(); },
    skip(ctx, s) { ctx.beginPath(); ctx.ellipse(0.26 * s, -0.2 * s, 0.24 * s, 0.12 * s, -0.2, 0, TAU); ctx.fill(); ctx.lineWidth = 0.06 * s; ctx.setLineDash([0.07 * s, 0.07 * s]); ctx.beginPath(); ctx.moveTo(-0.48 * s, 0.05 * s); ctx.quadraticCurveTo(-0.36 * s, -0.22 * s, -0.2 * s, 0.3 * s); ctx.quadraticCurveTo(-0.08 * s, -0.3 * s, 0.14 * s, -0.16 * s); ctx.stroke(); ctx.setLineDash([]); ctx.fillRect(-0.5 * s, 0.36 * s, s, 0.07 * s); },
    slide(ctx, s) { ctx.beginPath(); ctx.moveTo(-0.5 * s, 0.38 * s); ctx.bezierCurveTo(-0.28 * s, 0.3 * s, -0.2 * s, -0.36 * s, 0.14 * s, -0.36 * s); ctx.bezierCurveTo(0.36 * s, -0.36 * s, 0.46 * s, -0.2 * s, 0.44 * s, -0.02 * s); ctx.bezierCurveTo(0.32 * s, -0.16 * s, 0.16 * s, -0.08 * s, 0.2 * s, 0.1 * s); ctx.bezierCurveTo(0.24 * s, 0.28 * s, 0.38 * s, 0.36 * s, 0.5 * s, 0.38 * s); ctx.closePath(); ctx.fill(); },
    summit(ctx, s) { tri(ctx, s, -0.5, 0.4, -0.12, -0.16, -0.02, -0.06, 0.05, -0.18, 0.13, -0.06, 0.18, -0.12, 0.5, 0.4); tri(ctx, s, -0.08, -0.22, 0.03, -0.42, 0.14, -0.22, 0.09, -0.16, 0.04, -0.26, -0.02, -0.14); },
    sleep(ctx, s) { tri(ctx, s, -0.42, 0.36, -0.48, 0.08, -0.3, -0.16, 0.02, -0.2, 0.26, -0.02, 0.32, 0.36); ctx.lineWidth = 0.05 * s; ctx.lineJoin = 'round'; for (const [x, y, k] of [[0.16, -0.36, 0.13], [0.4, -0.3, 0.2]]) { ctx.beginPath(); ctx.moveTo((x - k / 2) * s, (y - k / 2) * s); ctx.lineTo((x + k / 2) * s, (y - k / 2) * s); ctx.lineTo((x - k / 2) * s, (y + k / 2) * s); ctx.lineTo((x + k / 2) * s, (y + k / 2) * s); ctx.stroke(); } },
    ult(ctx, s) { tri(ctx, s, -0.5, 0.42, -0.42, 0.14, -0.2, 0.06, 0.2, 0.06, 0.42, 0.14, 0.5, 0.42); ctx.beginPath(); for (const p of [[-0.24, 0.02, -0.28, -0.3, -0.1, -0.44, 0.14, -0.42, 0.28, -0.26, 0.24, 0.02], [-0.18, -0.2, -0.02, -0.15, -0.04, -0.07, -0.16, -0.09], [0.18, -0.2, 0.05, -0.15, 0.06, -0.07, 0.17, -0.09]]) { ctx.moveTo(p[0] * s, p[1] * s); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] * s, p[i + 1] * s); ctx.closePath(); } ctx.fill('evenodd'); },
  };

  // ---------------- what he pulls up ----------------
  /** the standing stone, in both his hands. a: which way it points (0 forward, a half turn back round behind him) */
  class Menhir extends G.Ent {
    constructor(f, L, W, lit) { super(f, 'front'); this.L = L; this.W = W; this.lit = lit; this.a = PI / 2; this.gy = f.y; this.out = 0; }
    drop(m) { if (this.dead) return; this.dead = true; const f = this.f, J = f.pup.J; for (let i = 1; i < 5; i++) { const x = J.hF.x + cos(this.a) * f.facing * this.L * i / 5, y = J.hF.y + sin(this.a) * this.L * i / 5; FX.rockBurst(x, min(y, this.gy - 6), 5, 260, 0.9, this.gy); } Au().play('crumble', 0.7); }
    update(dt) { this.t += dt; if (this.f.state !== 'ability' || !this.f.ab || this.f.ab.id !== 'menhir') this.drop(); }
    draw(ctx) {
      const f = this.f, J = f.pup.J, k = f.size || 1; ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 3e4, 1e4 + this.gy + 3); ctx.clip(); ctx.translate((J.hF.x * 2 + J.hB.x) / 3, (J.hF.y * 2 + J.hB.y) / 3); ctx.scale(f.facing * k, k); ctx.rotate(this.a); ctx.translate(-14, 0); G.menhir(ctx, this.L, this.W, this.lit, 3); ctx.restore();
    }
  }
  /** a slab of floor, flipped up on its edge under somebody */
  class Flip extends G.Ent {
    constructor(f, x, y) { super(f, 'back'); this.x = x; this.y = y; this.dir = f.facing; }
    update(dt) { this.t += dt; if (this.t > 0.5) this.dead = true; }
    draw(ctx) { const k = U.ease.out(min(1, this.t / 0.09)), d = U.clamp((this.t - 0.28) / 0.22, 0, 1); ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 3e4, 1e4 + this.y + 2); ctx.clip(); ctx.translate(this.x + this.dir * 34, this.y + 8 + d * 110); ctx.scale(this.dir, 1); ctx.rotate(-PI + 1.02 * k); G.menhir(ctx, 118, 46, 0, 6); ctx.restore(); }
  }
  /** a wave of the ground itself, with him on top of it */
  class Wave extends G.Ent {
    constructor(f, w, h, lit) { super(f, 'front'); this.w = w; this.h = h; this.lit = lit; this.x = f.x; this.y = f.y; this.dir = f.facing; this.k = 0; this.end = 0; }
    get top() { return this.y - this.h * this.k; }
    update(dt) { this.t += dt; if (this.end) { this.end += dt; this.k = max(0, 1 - this.end / 0.3); this.x += this.dir * 260 * dt; if (this.k <= 0) this.dead = true; } else { this.k = U.ease.out(min(1, this.t / 0.15)); if (this.f.state !== 'ability' || !this.f.ab || this.f.ab.id !== 'slide') this.end = 0.001; } if (Math.random() < 0.7) FX.add({ type: 'smoke', x: this.x - this.dir * U.rand(0.6, 1.3) * this.w, y: this.y - U.rand(2, 26), vx: -this.dir * U.rand(20, 120), vy: U.rand(-60, -10), drag: 2, life: 0.5, size: 12, size1: 30, color: '176,150,118', add: false, alpha: 0.5, layer: 0 }); }
    draw(ctx) { if (this.k < 0.03) return; ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 3e4, 1e4 + this.y + 2); ctx.clip(); ctx.translate(this.x, this.y + (this.end ? this.h * 0.35 * (1 - this.k) : 0)); ctx.scale(this.dir, 1); G.wave(ctx, this.w * (this.end ? 1 + 0.3 * (1 - this.k) : 0.6 + 0.4 * this.k), this.h * this.k, this.t, this.lit); ctx.restore(); }
  }
  /** a peak, straight up out of the floor under his feet */
  class Peak extends G.Ent {
    constructor(f, w, h, snow) { super(f, 'back'); this.x = f.x; this.y = f.y; this.w = w; this.h = h; this.snow = snow; this.k = 0; this.stay = 1.0; }
    update(dt) { this.t += dt; const s = this.t - this.stay; this.k = s > 0 ? max(0, 1 - U.ease.in2(min(1, s / 0.4))) : U.ease.out(min(1, this.t / 0.17)); if (s > 0 && Math.random() < 0.7) FX.dust(this.x + U.rand(-this.w, this.w) * 0.9, this.y, 1); if (s > 0.4) this.dead = true; }
    draw(ctx) { const s = this.t > this.stay || this.t < 0.17 ? sin(this.t * 90) * 3 : 0; ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 3e4, 1e4 + this.y + 2); ctx.clip(); ctx.translate(this.x + s, this.y); G.peak(ctx, this.w, this.h, this.k, this.snow, 2); ctx.restore(); }
  }
  /** him, asleep */
  class Sleeper extends G.Ent {
    constructor(f, big) { super(f, 'front'); this.R = big ? 62 : 48; this.n = 0; this.shake = 0; this.x = f.x; this.y = f.y; this.big = big; this.z = 0.2; }
    update(dt) {
      this.t += dt; this.shake = max(0, this.shake - dt * 4); const f = this.f; if (f.state !== 'ability' || !f.ab || f.ab.id !== 'sleep') { this.dead = true; f.pup.alpha = 1; return; } this.x = f.x; this.y = f.y;
      if (!f.d.wake && (this.z -= dt) <= 0) { this.z = 0.34; FX.text(this.x + 34, this.y - this.R * 2.1, 'z', '#ffffff', 24); }
    }
    draw(ctx) { const w = this.f.d.wake, k = U.ease.out(min(1, this.t / 0.1)); ctx.save(); ctx.translate(this.x + (this.shake + (w ? 1 : 0)) * U.rand(-4, 4), this.y); ctx.scale(this.f.facing * (0.6 + 0.4 * k), 0.4 + 0.6 * k); G.sleeper(ctx, this.R, this.t, w ? 1 : this.n / 3, !!w); ctx.restore(); }
  }

  // ---------------- the stone he skips ----------------
  /** picked up, and not thrown yet */
  class Held extends G.Ent {
    constructor(f, r, lit) { super(f, 'front'); this.r = r; this.lit = lit; }
    update(dt) { this.t += dt; const f = this.f; if (this.t > 0.21 || f.state !== 'ability') this.dead = true; }
    draw(ctx) { const h = this.f.pup.J.hF, k = U.ease.out(min(1, this.t / 0.08)); ctx.save(); ctx.translate(h.x, h.y - 4); ctx.scale(this.f.facing * k, k); ctx.rotate(0.5); G.skipper(ctx, this.r, 0.1, this.lit); ctx.restore(); }
  }
  function skipStone(f, m, big, x, y) {
    const dir = f.facing, r = big ? 60 : 31;
    return f.proj({
      x, y, vx: dir * (big ? 980 : 1080), vy: -90, gravity: 1500, r: r * 0.8, life: big ? 1.9 : 1.7, groundDie: false, pierce: true, dmg: big ? 24 : 36, kb: big ? [520, -170] : [150, -140], stun: 0.6, heavy: true, guardBreak: big, element: 'earth', skips: 0, n: 0,
      onUpdate(p, dt, mm) {
        if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) p.hit.clear(); }
        // it goes up off the first one and comes back down on their head
        if (!big && p.n) { p.x = U.damp(p.x, f.opp.x, 7, dt); p.vx = 0; }
        if (p.y > -r * 0.42) {
          p.y = -r * 0.42; p.skips++; if (p.n && !big || p.skips > (big ? 6 : 4)) { p.die(mm, 'ground'); return; }
          p.vy = big ? -300 : -390; FX.ring(p.x, 0, { r0: 8, r1: big ? 150 : 90, life: 0.32, color: '166,124,82', w: big ? 7 : 5, flat: 0.2, add: false }); FX.rockBurst(p.x, -4, big ? 9 : 5, big ? 380 : 280, 0.7, 0); FX.decal(p.x, 0, big ? 60 : 34, 'crack', 4); Au().play('rock', big ? 0.8 : 0.5); mm.cam.shake(big ? 8 : 3);
        }
        if (Math.random() < 0.6) FX.add({ type: 'smoke', x: p.x - dir * r, y: p.y + U.rand(-6, 6), vx: -dir * 60, vy: U.rand(-30, 10), drag: 2, life: 0.35, size: 8, size1: 20, color: '176,150,118', add: false, alpha: 0.45, layer: 0 });
      },
      onHit(p, o, res, mm) {
        p.n++; G.crash(f, mm, p.x, p.y, big ? 64 : 44, 0.7); mm.cam.shake(big ? 10 : 6); Au().play('heavy', 0.6);
        if (big) { p.wait = 0.13; p.vx *= 0.62; if (p.n === 2) { p.dmg = 34; p.launch = true; p.kb = [520, -640]; } if (p.n > 2) p.die(mm, 'hit'); return; }
        if (p.n > 1 || res !== 'hit') { p.die(mm, 'hit'); return; }
        p.vy = -760; p.gravity = 2300; p.wait = 0.3; p.dmg = 20; p.kb = [160, 200]; p.stun = 0.45; p.clashable = false;
      },
      render(ctx, p) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(dir, 1); ctx.rotate(U.clamp(p.vy / 2600, -0.4, 0.4)); G.skipper(ctx, r, p.t, big ? 1 : 0); ctx.restore(); },
      onDie(p) { FX.rockBurst(p.x, p.y, big ? 22 : 12, big ? 460 : 340, big ? 1.2 : 0.9, 0); Au().play('crumble', big ? 1 : 0.6); },
    });
  }

  /** he's standing on something the floor doesn't know about: don't let it take him back */
  const up = (f) => { f.onGround = false; f.plat = null; f.vy = -1; };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'menhir', name: 'Standing Stone', cd: 4.6,
      desc: 'He gets both hands round something in the floor and heaves. What comes up is a standing stone older than the arena, and he swings it all the way round and down on them. Goes through a guard. MOUNTAIN: twice the stone, and it comes back up again.',
      icon: ICONS.menhir,
      ai: { gb: true, range: [0, 235], w: 1.25, cond: (f, o, d, dy) => dy > -170 }, ground: true,
      start(f) { f.d.ex = spend(f); f.vx = 0; f.armor = 2; f.face(); },
      update(f, t, dt, m) {
        const d = f.d, ex = d.ex, L = ex ? 262 : 178; f.vx = U.damp(f.vx, 0, 9, dt);
        if (t < 0.13) { f.pose(K.grip, 34); return false; }
        if (f.at(0.13)) { d.s = m.addEnt(new Menhir(f, L, ex ? 86 : 56, ex ? 1 : 0)); FX.rockBurst(f.x + f.facing * 46, f.y - 4, ex ? 20 : 12, ex ? 460 : 340, 1, f.y); FX.decal(f.x + f.facing * 46, f.y, ex ? 80 : 50, 'crack', 6); m.cam.shake(ex ? 12 : 7); Au().play('rock'); Au().play('quake', 0.35); }
        const S = d.s;
        if (t < 0.24) { f.pose(K.heave, 30); S.a = PI / 2 + 0.1; return false; }
        if (t < 0.38) { f.pose(K.swingB, 22); const u = (t - 0.24) / 0.14; S.a = U.lerp(PI / 2, PI * 1.36, U.ease.inOut(u)); if (Math.random() < 0.8) FX.rockBurst(f.x - f.facing * U.rand(20, 90), f.y - 4, 1, 260, 0.7, f.y); return false; }
        if (f.at(0.38)) { f.vx = f.facing * 340; f.face(); m.addEnt(new G.Smear(f, { R: L * 0.86, w: ex ? 100 : 66, a0: -2.5, a1: 0.42, oy: -78, life: 0.3 })); Au().play('whoosh', 1); Au().play('swing'); }
        if (f.at(0.42)) f.hitbox({ ox: 24 + L * 0.52, oy: -64, hw: L * 0.54, hh: ex ? 110 : 78, life: 0.09, dmg: ex ? 50 : 54, kb: ex ? [180, -520] : [640, -470], stun: 0.6, launch: true, heavy: true, guardBreak: true, element: 'earth', spin: 5, clash: false });
        if (t < 0.6 || !ex) {
          f.pose(K.swingF, 40); S.a = U.lerp(PI * 1.36, TAU + 0.3, U.ease.in2(min(1, (t - 0.38) / 0.08)));
          if (f.at(0.46)) { const x = f.x + f.facing * L * 0.9; G.crash(f, m, x, f.y, ex ? 96 : 60, ex ? 1.6 : 1); m.cam.shake(ex ? 22 : 14); m.hitstop = max(m.hitstop, 0.03); Au().play('heavy'); Au().play('boom', ex ? 0.7 : 0.35); }
          if (!ex && f.at(0.62)) { S.drop(m); f.armor = 0; } return !ex && t >= 0.76;
        }
        // and back up
        if (f.at(0.6)) { m.addEnt(new G.Smear(f, { R: L * 0.86, w: 100, a0: 0.4, a1: -2.0, oy: -78, life: 0.32 })); f.hitbox({ ox: 24 + L * 0.42, oy: -130, hw: L * 0.5, hh: 140, life: 0.12, dmg: 38, kb: [260, -1040], launch: true, heavy: true, guardBreak: true, element: 'earth', spin: 7, clash: false }); FX.rockBurst(f.x + f.facing * L * 0.8, f.y - 4, 16, 520, 1.1, f.y); m.cam.shake(14); Au().play('whoosh', 1.2); Au().play('heavy', 0.7); }
        f.pose(K.swingU, 36); S.a = U.lerp(TAU + 0.3, PI * 1.36, U.ease.out(min(1, (t - 0.6) / 0.14)));
        if (f.at(0.86)) { S.drop(m); f.armor = 0; } return t >= 1.0;
      },
      cancel(f) { f.armor = 0; if (f.d.s) f.d.s.drop(); },
    },
    {
      id: 'skip', name: 'Skipping Stone', cd: 4.4,
      desc: 'He picks a good flat one and skims it along the floor. It skips three or four times, goes up off whoever it hits, and comes back down on their head. MOUNTAIN: a millstone, and it doesn\'t stop for them.',
      icon: ICONS.skip,
      ai: { range: [210, 1000], w: 1.15, poke: true }, ground: true,
      start(f) { f.d.ex = spend(f); f.vx = 0; f.face(); f.armor = 1; },
      update(f, t, dt, m) {
        const d = f.d; f.vx = U.damp(f.vx, 0, 10, dt);
        if (f.at(0.03)) { m.addEnt(new Held(f, d.ex ? 60 : 31, d.ex ? 1 : 0)); FX.rockBurst(f.x - f.facing * 20, f.y - 4, 8, 260, 0.8, f.y); Au().play('rock', 0.7); }
        if (t < 0.24) { f.pose(K.skim0, 26); return false; }
        if (f.at(0.24)) { f.face(); const x = f.x + f.facing * U.clamp((f.opp.x - f.x) * f.facing, 20, 66); skipStone(f, m, d.ex, x, f.y - (d.ex ? 46 : 38)); m.addEnt(new G.Smear(f, { R: 76, w: 26, a0: 2.6, a1: 0.1, oy: -58, life: 0.22 })); fistDust(f, 'F', 5); f.vx = f.facing * 120; m.cam.shake(5); Au().play('throw'); Au().play('whoosh', 0.8); }
        if (t > 0.34) f.armor = 0; f.pose(K.skim1, 40); return t >= 0.52;
      },
      cancel(f) { f.armor = 0; },
    },
    {
      id: 'slide', name: 'Landslide', cd: 5.8,
      desc: 'He stamps, and the floor gets up behind him like a wave. He rides it straight through them, sweeping them along, and then it breaks. MOUNTAIN: a bigger one, that goes further.',
      icon: ICONS.slide,
      ai: { range: [170, 640], w: 1.1, cond: (f, o, d, dy) => dy > -150 }, ground: true,
      start(f) { f.d.ex = spend(f); f.vx = 0; f.face(); f.armor = 2; f.d.gy = f.y; },
      update(f, t, dt, m) {
        const d = f.d, ex = d.ex, T0 = 0.2, T1 = T0 + (ex ? 0.82 : 0.6), W = m.arena.width;
        if (t < T0) { f.pose(t < 0.12 ? K.stamp0 : K.crouch, 30); return false; }
        if (!d.w) { d.w = m.addEnt(new Wave(f, ex ? 176 : 128, ex ? 188 : 122, ex ? 1 : 0)); f.onGround = false; f.plat = null; f.grav = 0; f.vy = 0; FX.rockBurst(f.x, d.gy - 4, 20, 460, 1.1, d.gy); FX.dust(f.x, d.gy, 10, -f.facing); FX.decal(f.x, d.gy, 90, 'crack', 7); m.cam.shake(12); Au().play('quake', 0.8); Au().play('rock');
          d.h = f.hitbox({ ox: ex ? 78 : 56, oy: 20, hw: ex ? 104 : 78, hh: ex ? 124 : 96, life: T1 - T0, multi: 0.11, dmg: ex ? 7 : 6, kb: [ex ? 1240 : 980, -30], stun: 0.34, noCombo: true, element: 'earth', clash: false }); }
        const S = d.w;
        if (!d.end) {
          f.vx = f.facing * (ex ? 960 : 900) * min(1, (t - T0) / 0.1 + 0.3); up(f); f.y = min(d.gy, S.top + 4) + sin(t * 30) * 2; S.x = f.x; f.pose(K.surf, 24); m.cam.shake(3); if (d.h) d.h.oy = (d.gy - f.y) - 50;
          if (Math.random() < 0.35) Au().play('rock', 0.25);
          if (t < T1 && f.x > 70 && f.x < W - 70) return false;
          // it breaks
          d.end = t; S.end = 0.001; if (d.h) d.h.dead = true; const x = f.x + f.facing * S.w * 0.55; m.addHitbox({ owner: f, x, y: d.gy - 70, hw: S.w * 0.85, hh: 92, life: 0.1, dmg: ex ? 48 : 36, kb: [430, -760], kbDir: f.facing, launch: true, heavy: true, guardBreak: ex, element: 'earth', spin: 5, clash: false });
          G.crash(f, m, x, d.gy, S.w * 0.75, ex ? 2 : 1.3); for (let i = 0; i < 4; i++) FX.rockBurst(x + U.rand(-90, 90), d.gy - U.rand(10, S.h), 6, 480, 1.2, d.gy); m.cam.shake(ex ? 24 : 16); Au().play('boom', 0.6); Au().play('crumble'); f.grav = 1; f.vy = -330; f.vx = f.facing * 170; f.armor = 0;
        }
        f.pose(f.onGround ? K.heroLand : PO.fall, 20); return t - d.end > 0.16 && (f.onGround || t - d.end > 0.7);
      },
      cancel(f) { f.armor = 0; f.grav = 1; },
    },
    {
      id: 'summit', name: 'Summit', cd: 6,
      desc: 'A mountain comes up out of the floor under his feet, and anyone standing too close goes up faster than he does. He has a look at the view, and jumps off it onto them, elbow first. MOUNTAIN: a real one. There\'s snow on it.',
      icon: ICONS.summit,
      ai: { range: [0, 420], w: 1.0, cond: (f, o, d, dy) => d < 130 || d > 200 }, ground: true,
      start(f) { f.d.ex = spend(f); f.vx = 0; f.inv = 0.22; f.d.gy = f.y; },
      update(f, t, dt, m) {
        const d = f.d, ex = d.ex, H = ex ? 350 : 236, o = f.opp, W = m.arena.width;
        if (t < 0.09) { f.pose(K.crouch, 40); return false; }
        if (!d.p) {
          d.p = m.addEnt(new Peak(f, ex ? 170 : 112, H, ex ? 1 : 0)); f.onGround = false; f.plat = null; f.grav = 0; f.vy = 0; f.armor = 2; m.addHitbox({ owner: f, x: f.x, y: d.gy - 80, hw: ex ? 158 : 104, hh: 96, life: 0.13, dmg: ex ? 36 : 28, kb: [150, -1020], kbDir: 'away', launch: true, heavy: true, element: 'earth', spin: 6, clash: false });
          G.crash(f, m, f.x, d.gy, ex ? 130 : 84, ex ? 2 : 1.3); m.cam.shake(ex ? 22 : 14); Au().play('quake'); Au().play('rock');
        }
        if (!d.off) {
          f.y = min(d.gy, d.gy - H * d.p.k + 2); up(f); f.vx = 0; f.x = d.p.x; f.pose(t < 0.24 ? K.crouch : K.summit, 26); f.facing = U.sign(o.x - f.x) || f.facing;
          if (t < (ex ? 0.5 : 0.42)) return false;
          d.off = t; f.vy = -330; f.grav = 2.7; f.pup.trailOn = 'handF'; Au().play('whoosh', 1);
          if (ex) for (const s of [-1, 1]) { m.addHitbox({ owner: f, x: f.x + s * 190, y: d.gy - 40, hw: 90, hh: 50, life: 0.4, dmg: 16, kb: [380, -420], kbDir: s, launch: true, element: 'earth', clash: false }); for (let i = 0; i < 16; i++) FX.add({ type: 'smoke', x: f.x + s * U.rand(20, 150), y: d.gy - H + U.rand(40, H), vx: s * U.rand(160, 420), vy: U.rand(60, 260), drag: 1.4, life: U.rand(0.5, 0.9), size: 14, size1: 40, color: '247,247,243', add: false, alpha: 0.9 }); }
        }
        if (!d.down) {
          f.pose(K.elbow, 30); f.vx = U.damp(f.vx, U.clamp((o.x - f.x) * 6, -820, 820), 14, dt); f.ghost(0.05);
          if (!f.onGround && t - d.off < 1.2) return false;
          d.down = t; f.vx = 0; f.grav = 1; f.pup.trailOn = null; f.x = U.clamp(f.x, 40, W - 40);
          m.addHitbox({ owner: f, x: f.x, y: f.y - 50, hw: ex ? 160 : 108, hh: 62, life: 0.1, dmg: ex ? 46 : 38, kb: [330, -640], kbDir: 'away', launch: true, heavy: true, guardBreak: true, element: 'earth', spin: 5, clash: false }); G.crash(f, m, f.x, f.y, ex ? 140 : 92, ex ? 2 : 1.3); m.cam.shake(ex ? 26 : 17); m.cam.zoomPunch(0.05); Au().play('boom', 0.6); Au().play('heavy');
        }
        f.pose(K.heroLand, 34); if (t - d.down > 0.12) f.armor = 0; return t - d.down > 0.28;
      },
      cancel(f) { f.armor = 0; f.grav = 1; f.pup.trailOn = null; },
    },
    {
      id: 'sleep', name: 'Let Sleeping Mountains Lie', cd: 8.5,
      desc: 'He sits down and goes to sleep, and he\'s a boulder with a flower on it. Hitting it hardly does a thing, shots break on it, and every blow puts more stone on him. Then he gets up, all at once, and the more he was hit the worse it is. Something that breaks a guard gets half way through, and wakes him on the spot. MOUNTAIN: the pieces go everywhere.',
      icon: ICONS.sleep,
      ai: { range: [0, 230], w: 0.12, stance: true, cond: (f, o) => o.state === 'attack' || o.state === 'dash' }, ground: true,
      start(f) { f.d.ex = spend(f); f.vx = 0; f.armor = 3; f.d.n = 0; },
      update(f, t, dt, m) {
        const d = f.d; f.vx = 0;
        if (t < 0.07) { f.pose(K.curl, 44); return false; }
        if (!d.b) { d.b = m.addEnt(new Sleeper(f, d.ex)); FX.dust(f.x, f.y, 8); FX.rockBurst(f.x, f.y - 30, 8, 220, 0.8, f.y); Au().play('rock'); }
        if (!d.wake) { f.pup.alpha = 0; f.pose(K.curl, 44); if (t < (d.n ? min(1.0, max(0.5, d.last + 0.16)) : 0.9) && d.n < 4) return false; d.wake = t; f.inv = 0.3; Au().play('quake', 0.6); m.cam.shake(6); }
        const u = t - d.wake;
        if (u < 0.14) { f.pup.alpha = 0; m.cam.shake(4); return false; }
        if (!d.up) {
          d.up = true; d.b.dead = true; f.pup.alpha = 1; f.pup.snap(K.summit); const R = (d.ex ? 200 : 128) + d.n * 14; grow(f, 0.4 + (d.ex ? 0 : 0.1));
          m.addHitbox({ owner: f, x: f.x, y: f.y - 66, hw: R, hh: d.ex ? 150 : 104, life: 0.1, dmg: (d.ex ? 44 : 30) + d.n * 8, kb: [460, -640], kbDir: 'away', launch: true, heavy: true, guardBreak: true, element: 'earth', spin: 6, clash: false });
          G.crash(f, m, f.x, f.y - 60, R * 0.8, 1.6); FX.dust(f.x - 60, f.y, 8, -1); FX.dust(f.x + 60, f.y, 8, 1); m.cam.shake(16 + d.n * 3); m.cam.zoomPunch(0.05); say(f.x, f.y - 190, ['GOOD MORNING.', 'WHO DID THAT.', 'NOT FUNNY.', 'UP. I\'M UP.', 'ENOUGH.'][min(4, d.n)], G.S3, 28); Au().play('boom', 0.7); Au().play('crumble');
          for (let i = 0; i < (d.ex ? 7 : 3); i++) { const a = d.ex ? -PI * (0.06 + 0.88 * i / 6) : -PI * (0.25 + 0.25 * i), v = d.ex ? 860 : 620, r = d.ex ? 17 : 11, q = i; f.proj({ x: f.x + cos(a) * 40, y: f.y - 60 + sin(a) * 30, vx: cos(a) * v, vy: sin(a) * v, gravity: 1700, r, life: 1.4, dmg: d.ex ? 15 : 9, kb: [180, -240], stun: 0.35, element: 'earth', render(ctx, p) { G.rock(ctx, p.x, p.y, r, p.t * 9 + q, q + 2); }, onDie(p) { FX.rockBurst(p.x, p.y, 4, 220, 0.7, 0); } }); }
        }
        f.armor = 0; f.pose(u < 0.34 ? K.summit : K.idle, 20); return u >= 0.44;
      },
      onHitTaken(f, h, src, m, px, py) {
        const d = f.d; if (!d.b || d.wake || h.unblockable) return undefined; const gb = h.guardBreak && h.heavy;
        const x = px === undefined ? f.x : px, y = py === undefined ? f.y - 60 : py; if (h.kind === 'proj') h.dead = true;
        d.n = min(4, d.n + 1); d.last = f.st; d.b.shake = 1; f.hp = max(1, f.hp - Math.round((h.dmg || 0) * (gb ? 0.5 : 0.2))); if (gb) d.n = 4; d.b.n = d.n; grow(f, 0.3); FX.rockBurst(x, y, 7, 300, 0.7, f.y); m.hitstop = max(m.hitstop, 0.05); m.cam.shake(5); Au().play('clang', 0.7); Au().play('rock', 0.6); return null;
      },
      cancel(f) { f.armor = 0; f.pup.alpha = 1; if (f.d.b) f.d.b.dead = true; },
    },
  ];

  // ---------------- ultimate: THE OLD MAN OF MOUNT KOG ----------------
  /** him, standing up out of the ground behind the fight */
  class Golem extends G.Ent {
    constructor(f, x, dir) { super(f, 'back'); this.x = x; this.dir = dir; this.k = 0; this.o = { lit: 0, jaw: 0, nod: 0, shut: 1, look: dir }; this.a = 1; }
    get off() { return (1 - this.k) * 780; }
    draw(ctx) { if (this.k < 0.01) return; ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 3e4, 1e4 + 2); ctx.clip(); ctx.translate(this.x + (this.sh || 0) * U.rand(-3, 3), this.off); G.golem(ctx, this.t, this.o); ctx.restore(); }
  }
  /** one of his hands (or his fist), in front of everything */
  class Hand extends G.Ent {
    constructor(f, o) { super(f, 'front'); Object.assign(this, { x: 0, y: 0, s: 1.15, dir: 1, up: 1, rot: 0, grip: 0, fist: false }, o); }
    draw(ctx) { ctx.save(); ctx.translate(this.x, this.y); ctx.scale(this.dir, this.up); ctx.rotate(this.rot); if (this.fist) G.fist(ctx, this.s, 1); else G.hand(ctx, this.s, this.grip, 1); ctx.restore(); }
  }
  /** what's left when he's gone: grass, and a few flowers */
  class Garden extends G.Ent {
    constructor(f, x) { super(f, 'back'); this.x = x; }
    update(dt) { this.t += dt; if (this.t > 7) this.dead = true; }
    draw(ctx) { const k = U.ease.out(min(1, this.t / 0.6)) * U.clamp((7 - this.t) / 0.6, 0, 1); if (k < 0.02) return; ctx.save(); ctx.translate(this.x, 0); ctx.scale(1, k); G.grass(ctx, -210, 210, 1, 20, 5, this.t); for (let i = 0; i < 9; i++) { const x = -190 + i * 47, h = 20 + 14 * G.rnd(i), y = -h; ctx.strokeStyle = G.G0; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y); ctx.stroke(); for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(x + cos(j / 5 * TAU) * 4, y + sin(j / 5 * TAU) * 4, 3.4, 0, TAU); ctx.fillStyle = i % 2 ? '#fff6d8' : '#f3b6c8'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); } ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fillStyle = '#f2b632'; ctx.fill(); } ctx.restore(); }
  }
  const ultimate = {
    name: 'The Old Man of Mount Kog', kanji: '山神',
    desc: 'He puts his hand on the floor and asks, politely. The mountain he came from stands up behind him, picks the foe up off the floor to have a look at them, claps, and throws them away. Then the two of them bring a fist down together. Once per match, at 50% HP or lower.',
    icon: ICONS.ult,
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width, dir = U.sign(o.x - f.x) || f.facing; c.d = { dir, gx: 0, ox: 0, hits: 0 }; const d = c.d;
      d.gx = U.clamp((f.x + o.x) / 2 - dir * 40, 470, W - 470); d.ox = U.clamp(d.gx + dir * 200, 130, W - 130); d.x0 = f.x; f.grav = 0; f.facing = dir; o.setState('ultVictim', true); o.vx = o.vy = 0; Au().play('quake', 0.5);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, cross = (x) => (d.pt === undefined ? -1 : d.pt) < x && t >= x, end = (r) => { d.pt = t; return r; };
      const shoulder = d.gx - dir * 262, T1 = 0.95, T2 = 2.15;
      // ---- he asks ----
      if (t < T1) {
        f.y = U.damp(f.y, 0, 12, dt); f.onGround = true; f.pose(K.listen, 14); o.x = U.damp(o.x, d.ox, 5, dt); o.y = U.damp(o.y, 0, 10, dt); o.onGround = o.y > -4; o.facing = -dir; o.pup.set(PO.idle, 8); m.gradeT.dark = 0.45; m.focus = { x: f.x, y: -80, z: 1.35, k: 6 };
        if (cross(0.3)) { FX.ring(f.x + dir * 34, 0, { r0: 10, r1: 330, life: 0.7, color: G.RUNE_RGB, w: 7, flat: 0.18 }); say(f.x, -190, 'Grandfather.', G.S3, 26); Au().play('bass', 0.6); }
        if (cross(0.62)) { FX.ring(f.x + dir * 34, 0, { r0: 10, r1: 560, life: 0.7, color: G.RUNE_RGB, w: 9, flat: 0.16 }); Au().play('quake', 0.6); }
        m.cam.shake(2 + t * 5); if (Math.random() < 0.6) FX.add({ type: 'rock', x: f.x + U.rand(-300, 300), y: -4, vx: 0, vy: U.rand(-240, -120), ay: -40, life: 0.8, size: U.rand(3, 7), rot: Math.random() * 6, vr: U.rand(-6, 6), add: false, fill: STONE, color: '28,27,31' }); return end(false);
      }
      if (!d.g) { d.g = m.addEnt(new Golem(f, d.gx, dir)); Au().play('quake', 1.2); FX.decal(d.gx, 0, 420, 'crack', 10); }
      const g = d.g, O = g.o; o.x = d.held ? o.x : U.damp(o.x, d.ox, 8, dt);
      // ---- and the mountain gets up ----
      if (t < T2) {
        const u = (t - T1) / (T2 - T1); g.k = U.ease.out(U.clamp(u * 1.15, 0, 1)); g.sh = 1 - u; O.lit = U.clamp(u * 2 - 0.9, 0, 1); O.shut = U.clamp(1 - (u - 0.72) / 0.14, 0, 1); O.jaw = 0.25 * U.clamp((u - 0.8) / 0.2, 0, 1); f.x = U.damp(f.x, shoulder, 7, dt); f.y = min(0, g.off - 296); f.onGround = true; f.pose(u < 0.5 ? K.listen : K.folded, 8); o.facing = -dir; o.pup.set(PO.look || PO.idle, 10);
        m.cam.shake(12 * (1 - u) + 3); m.gradeT.dark = 0.3; m.focus = { x: d.gx, y: U.lerp(-120, -330, u), z: U.lerp(1.1, 0.66, U.ease.out(u)), k: 5 }; for (let i = 0; i < 2; i++) FX.add({ type: 'rock', x: d.gx + U.rand(-430, 430), y: -U.rand(0, 500) * g.k, vx: U.rand(-60, 60), vy: U.rand(-60, 60), ay: 1500, life: 0.9, size: U.rand(4, 10), rot: Math.random() * 6, vr: 7, add: false, floor: 0, fill: STONE, color: '28,27,31' }); if (Math.random() < 0.6) FX.dust(d.gx + U.rand(-440, 440), 0, 2);
        if (cross(T1 + 0.95)) { FX.ring(d.gx, -480, { r0: 20, r1: 420, life: 0.5, color: G.RUNE_RGB, w: 8 }); Au().play('boom', 0.6); } return end(false);
      }
      g.k = 1; g.sh = 0; O.lit = 1; O.shut = 0; if (!d.leap) { f.x = shoulder; f.y = -296; f.onGround = true; } const cam = (x, y, z, k) => { m.focus = { x, y, z, k: k || 5 }; }, HY = -360;
      // ---- it picks them up ----
      if (t < T2 + 0.32) { if (!d.h) { d.h = m.addEnt(new Hand(f, { dir, x: d.ox - dir * 520, y: 40 })); Au().play('whoosh', 0.8); } const u = U.ease.in2((t - T2) / 0.32); d.h.x = U.lerp(d.ox - dir * 520, d.ox, u); d.h.y = U.lerp(20, -34, u); f.pose(K.shove, 14); O.nod = u * 0.6; o.pup.set(PO.look || PO.idle, 12); if (Math.random() < 0.8) FX.rockBurst(d.h.x, -4, 2, 300, 0.9, 0); m.cam.shake(5); cam(d.gx + dir * 60, -290, 0.72); return end(false); }
      if (!d.held) { d.held = true; m.ultHit(c, 24, { power: 1.6, stop: 0.06, shake: 18, sfx: 'heavy' }); G.crash(f, m, o.x, -20, 90, 1); }
      const T3 = T2 + 0.95, H = d.h;
      if (t < T3) { const u = U.ease.inOut((t - T2 - 0.32) / 0.63); H.grip = U.damp(H.grip, 0.85, 14, dt); H.y = U.lerp(-34, HY, u); H.x = d.ox - dir * 20 * u; H.rot = -0.06 * u; o.x = H.x; o.y = H.y + 6; o.onGround = false; o.pup.set(PO.hurt, 14); f.pose(K.folded, 9); O.nod = U.lerp(0.6, -0.25, u); O.jaw = 0.1; cam(d.gx + dir * 90, -400, 0.8); if (Math.random() < 0.2) Au().play('rock', 0.3); return end(false); }
      // ---- it claps ----
      const CL = [T3 + 0.36, T3 + 0.66, T3 + 0.92], T4 = T3 + 1.16;
      if (t < T4) {
        if (!d.h2) { d.h2 = m.addEnt(new Hand(f, { dir, up: -1, x: H.x, y: HY - 420 })); Au().play('whoosh', 0.9); } H.grip = U.damp(H.grip, 0.05, 18, dt);
        let gap = 420; for (let i = 0; i < 3; i++) { const a = i ? CL[i - 1] : T3, q = (t - a) / (CL[i] - a); if (q >= 0 && q < 1) gap = i ? 34 + 150 * sin(q * PI) : U.lerp(430, 34, U.ease.in2(q)); } if (t >= CL[2]) gap = 34; d.h2.y = HY - 22 - gap; o.x = H.x; o.y = H.y + 4; f.pose(gap > 80 ? K.lift : K.clapped || K.smash, 26); O.jaw = 0.1; o.pup.set(PO.hurt, 18);
        for (let i = 0; i < 3; i++) if (cross(CL[i])) { m.ultHit(c, i ? 15 : 46, { power: i ? 1 : 2.2, stop: i ? 0.05 : 0.12, shake: i ? 14 : 30, sfx: 'heavy' }); o.pup.flash = 0.08; FX.ring(H.x, HY - 30, { r0: 30, r1: i ? 240 : 420, life: 0.4, color: '255,250,238', w: i ? 6 : 11, flat: 0.45 }); for (const s of [-1, 1]) FX.rockBurst(H.x + s * 70, HY - 20, i ? 6 : 14, 560, 1.1, 0); say(H.x + dir * (i ? 90 * (i === 1 ? -1 : 1) : 0), HY - 190, 'CLAP', '#fff6df', i ? 36 : 62); Au().play('boom', i ? 0.5 : 1); Au().play('clang', 0.8); if (!i) m.impact(o.x, o.y - 40, 0.08); }
        cam(d.gx + dir * 110, -430, 0.84); return end(false);
      }
      // ---- and throws them away. Not far enough ----
      const T5 = T4 + 0.72; if (!d.thrown) { d.thrown = true; d.h2.dead = true; FX.rockBurst(d.h2.x, d.h2.y, 26, 520, 1.3, 0); Au().play('whoosh', 1.2); Au().play('quake', 0.7); }
      if (t < T5) {
        const u = (t - T4) / 0.72, j = min(1, u / 0.25); H.y = HY - 150 * sin(min(1, u * 1.8) * PI) + u * u * 260; H.grip = 0; o.y = U.lerp(HY, -1010, U.ease.out(min(1, u * 1.5))); o.x = U.damp(o.x, d.ox, 6, dt); o.pup.set(PO.launched, 16); O.jaw = sin(min(1, u * 1.4) * PI); O.nod = -0.5 * j;
        if (u > 0.3) { if (!d.leap) { d.leap = true; FX.dust(f.x, f.y, 8); Au().play('whoosh', 1); d.fx = f.x; d.fy = f.y; } const v = U.ease.out((u - 0.3) / 0.7); f.onGround = false; f.x = U.lerp(d.fx, d.ox - dir * 118, v); f.y = U.lerp(d.fy, -1130, v); f.pose(K.hammer0, 18); f.ghost(0.08); }
        if (u > 0.55) H.y += 900 * dt; cam(d.ox - dir * 60, U.lerp(-470, -900, U.ease.inOut(u)), U.lerp(0.84, 0.72, u), 7); return end(false);
      }
      const T6 = T5 + 0.3; if (!d.fist) { d.fist = m.addEnt(new Hand(f, { fist: true, dir, x: d.ox, y: -1500, s: 1.35 })); H.dead = true; m.speed(0.3, d.ox, -500, '#e9dcc4'); Au().play('whoosh', 1.3); f.pup.snap(K.smash); f.pup.trailOn = 'hands'; }
      if (t < T6) { const u = U.ease.in2((t - T5) / 0.3); d.fist.y = U.lerp(-1420, -4, u); d.fist.x = o.x = d.ox; o.y = min(-0.01, d.fist.y + (u > 0.35 ? 34 : 400)); if (u < 0.35) o.y = U.lerp(-1010, d.fist.y + 34, u / 0.35); o.y = min(0, o.y); f.y = min(0, d.fist.y - 40); f.x = d.ox - dir * 128; f.pose(K.smash, 40); o.pup.set(PO.launched, 20); O.nod = 0.9 * u; O.jaw = 0.8; cam(d.ox, U.lerp(-820, -210, u), 0.8, 12); return end(false); }
      // ---- together ----
      if (!d.fin) {
        d.fin = t; o.y = 0; o.onGround = true; d.fist.y = 0; f.y = 0; f.onGround = true; f.pup.trailOn = null; m.ultFinish(c, 148, dir * 460, -960); m.impact(d.ox, -60, 0.14); m.flash('255,248,230', 0.75); G.crash(f, m, d.ox, 0, 250, 3); for (let i = 0; i < 6; i++) FX.rockBurst(d.ox + U.rand(-160, 160), -U.rand(8, 160), 14, 800, 1.5, 0); FX.ring(d.ox, 0, { r0: 20, r1: 640, life: 0.7, color: SRGB, w: 14, flat: 0.18, add: false }); FX.decal(d.ox, 0, 330, 'crack', 12); FX.dust(d.ox - 220, 0, 14, -1); FX.dust(d.ox + 220, 0, 14, 1); m.cam.shake(40); m.cam.zoomPunch(0.1); m.gradeT.dark = 0; Au().play('boom', 1.5); Au().play('quake', 1.2); m.addEnt(new Garden(f, d.ox));
      }
      const u = t - d.fin; f.x = d.ox - dir * 128; f.y = 0; f.pose(u < 0.7 ? K.heroLand : K.folded, 10); if (u > 0.3 && !d.fist.dead) { d.fist.dead = true; for (let i = 0; i < 7; i++) FX.rockBurst(d.ox + U.rand(-70, 70), -40 - i * 90, 9, 340, 1.3, 0); Au().play('crumble', 1.1); }
      O.jaw = 0; O.nod = u < 0.5 ? 0.6 : 0.6 + 0.3 * sin(u * 6); O.shut = U.clamp((u - 0.55) / 0.2, 0, 1); O.lit = 1 - O.shut; g.k = 1 - U.ease.in2(U.clamp((u - 0.55) / 0.85, 0, 1)); g.sh = u > 0.55 ? 0.6 : 0; if (u > 0.55 && Math.random() < 0.7) FX.dust(d.gx + U.rand(-400, 400), 0, 2); cam((d.gx + d.ox) / 2, U.lerp(-250, -190, min(1, u)), U.lerp(0.76, 0.9, min(1, u)), 3);
      if (u > 1.35) { g.dead = true; return end(true); } return end(false);
    },
  };

  // ---------------- basic string ----------------
  const smear = (f, o) => { if (f.m && f.m.addEnt) f.m.addEnt(new G.Smear(f, o)); };
  const combo = [
    {
      dur: 0.3, cancel: 0.16, lunge: 130, trail: 'handF', trailT: [0.03, 0.15],
      keys: [[0, K.palm0], [0.07, K.palm1, U.ease.out], [0.19, K.palm1], [0.3, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 54, oy: -74, hw: 36, hh: 26, dmg: 29, kb: [170, -30], stun: 0.37 }],
      fx(f) { if (f.at(0.07)) { fistDust(f, 'F', 4); const J = f.pup.J; FX.ring(f.x + f.facing * 74, f.y - 76, { r0: 6, r1: 52, life: 0.18, color: '255,246,226', w: 5, flat: 1.5, add: false }); Au().play('clang', 0.4); } },
    },
    {
      dur: 0.34, cancel: 0.18, lunge: 150, trail: 'handF', trailT: [0.04, 0.18],
      keys: [[0, K.back0], [0.06, K.back0], [0.12, K.back1, U.ease.out], [0.23, K.back1], [0.34, K.idle]],
      hits: [{ t: 0.1, life: 0.08, ox: 56, oy: -80, hw: 40, hh: 28, dmg: 32, kb: [170, -60], stun: 0.42 }],
      fx(f) { if (f.at(0.08)) { smear(f, { R: 70, w: 24, a0: 1.2, a1: -0.7, oy: -74, life: 0.2 }); fistDust(f, 'F', 4); Au().play('swing', 0.7); Au().play('clang', 0.4); } },
    },
    {
      dur: 0.38, cancel: 0.23, lunge: 260,
      keys: [[0, K.butt0], [0.1, K.butt0], [0.15, K.butt1, U.ease.in2], [0.26, K.butt1], [0.38, K.idle]],
      hits: [{ t: 0.14, life: 0.08, ox: 48, oy: -84, hw: 36, hh: 30, dmg: 36, kb: [120, -40], stun: 0.55, heavy: true }],
      fx(f, t) { f.armor = t < 0.18 ? 1 : 0; if (f.at(0.15)) { const h = f.pup.J.head, x = f.x + f.facing * 58; if (f.m && f.m.addEnt) f.m.addEnt(new G.Star(f, x, f.y - 86, 34)); FX.rockBurst(x, f.y - 86, 5, 240, 0.6, f.y); Au().play('clang', 0.9); Au().play('heavy', 0.4); } },
    },
    {
      dur: 0.62, cancel: 0.44, lunge: 40,
      keys: [[0, K.stamp0], [0.14, K.stamp0], [0.2, K.stomp1, U.ease.in2], [0.44, K.stomp1], [0.62, K.idle]],
      hits: [{ t: 0.21, life: 0.1, ox: 74, oy: -56, hw: 54, hh: 66, dmg: 48, kb: [340, -800], launch: true, heavy: true, guardBreak: true, spin: 6 }],
      fx(f, t) {
        f.armor = t < 0.24 ? 1 : 0;
        if (f.at(0.2)) { const x = f.x + f.facing * 66; if (f.m && f.m.addEnt) f.m.addEnt(new Flip(f, x, f.y)); FX.rockBurst(x, f.y - 6, 14, 420, 1, f.y); FX.ring(f.x + f.facing * 24, f.y, { r0: 10, r1: 110, life: 0.25, color: SRGB, w: 6, flat: 0.25, add: false }); FX.decal(x, f.y, 50, 'crack', 5); f.m.cam.shake(11); Au().play('rock'); Au().play('heavy', 0.6); }
      },
    },
  ];
  // in the air: he just lets go
  const air = {
    dur: 0.56, cancel: 0.42, grav: 0.8,
    keys: [[0, K.flop0], [0.12, K.flop0], [0.2, K.flop1, U.ease.in2], [0.56, K.flop1]],
    hits: [{ t: 0.16, life: 0.22, ox: 14, oy: -44, hw: 60, hh: 42, dmg: 40, kb: [240, 560], stun: 0.42, heavy: true }],
    fx(f, t) { if (f.at(0.17)) { f.vy = Math.max(f.vy, 720); Au().play('whoosh', 0.8); } if (t > 0.17 && Math.random() < 0.8) FX.add({ type: 'line', x: f.x + U.rand(-40, 40), y: f.y - U.rand(60, 110), vx: 0, vy: -120, life: 0.16, size: 3, len: U.rand(30, 60), rot: PI / 2, color: '214,197,162', add: false }); },
  };

  const introKeys = [[0, K.introA], [0.3, K.introA], [0.5, K.introB, U.ease.out], [0.62, K.introB], [0.68, K.gp1, U.ease.in2], [1.0, K.gp1], [1.3, K.idle]];

  // ---------------- CPU game plan: the mountain walks forward. Go through every guard, sleep through every flurry, never back up ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dir = c.dir, big = (f.rock || 0) >= 3;
    const guarding = o.state === 'block' || o.state === 'blockstun', open = c.rec > 0 || (o.state === 'ability' && !c.stance);
    if ((guarding || open) && dist < 235 && ai.ok(MENHIR) && r < 0.7) { ai.press('ab', MENHIR); return true; }
    if (guarding && dist < 420 && ai.ok(SUMMIT) && r < 0.4) { ai.press('ab', SUMMIT); return true; }
    // they've stopped to do something: ride the floor over there
    if (open && dist > 170 && dist < 640 && o.onGround && ai.ok(SLIDE) && r < 0.6) { ai.press('ab', SLIDE); return true; }
    if (big && dist > 180 && dist < 620 && o.onGround && ai.ok(SLIDE) && r < 0.35) { ai.press('ab', SLIDE); return true; }
    if (dist > 330 && ai.ok(SKIP) && r < 0.3) { ai.press('ab', SKIP); return true; }
    // he never backs off: walk them down
    if (dist > 120 && dist < 420 && ai.moveT <= 0 && r < 0.3) { ai.mx = dir; ai.moveT = 0.3; return true; }
    return false;
  }
  const GRUDU = {
    id: 'grudu',
    name: 'GRUDU',
    title: 'The Living Mountain',
    kanji: '岩',
    element: 'earth',
    elementRGB: '79,138,46',
    ghostColor: 'rgb(79,138,46)',
    trailRGB: '141,116,86',
    bio: 'A quiet geomancer from the terraced valleys of Mount Kog. He carved his gauntlets from the mountain itself and speaks to stone more often than to people. The longer he fights, the more of the mountain grows on him. He came to the tournament because it told him to.',
    style: { color: '#4f8a2e', colorBack: '#3f7224', glowRGB: '79,138,46', width: 6.8 },
    colors: { main: '#4f8a2e', light: '#d6e8c4', dark: '#2a4f16' },
    stats: { hp: 1180, speed: 390, jump: 960, toughness: 0.82 },
    ai: { range: [70, 330], abilityRate: 1.25, retreat: 0.12, antiProj: SLEEP, counter: SLEEP, aa: SUMMIT, think },
    bounce: 3.5,
    poses: { idle: K.idle, block: K.block, cutin: K.cutin, charge: K.charge, portrait: K.portrait, runArms: [1.0, 1.6, 0.4, 1.9] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; gauntlet(ctx, J.eB, J.hB, J.s, pup.fx.gs || 1.25, pup.flash > 0); },
      front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; gauntlet(ctx, J.eF, J.hF, J.s, pup.fx.gs || 1.25, pup.flash > 0); },
    },
    jumpFx(f) {
      // a stepping stone pops out under his feet and crumbles
      FX.rockBurst(f.x, f.y, 8, 300, 0.8, f.y + 300);
      Au().play('rock', 0.4);
    },
    ambient(f, dt) {
      if (f.state === 'run' && Math.random() < dt * 6) FX.dust(f.x, f.y, 1, -f.facing);
      if (f.state === 'land' && f.st < 0.02) { FX.dust(f.x, f.y, 4); }
      f.rockT = (f.rockT || 0) + dt; if (!f.m) return;
      const n = Math.floor(f.rock || 0); f.dmgMult = KIT; f.takeMult = 1 - 0.04 * n; f.pup.fx.gs = U.damp(f.pup.fx.gs || 1.25, n >= 3 ? 1.65 : 1.25 + n * 0.08, 8, dt);
      if (n >= 3 && f.pup.alpha > 0.5 && Math.random() < dt * 14) FX.add({ type: 'mote', x: f.x + U.rand(-30, 30), y: f.y - U.rand(0, 40), vx: U.rand(-10, 10), vy: -U.rand(60, 150), life: 0.7, size: U.rand(2.5, 4), color: G.RUNE_RGB });
    },
    // PLATES: every blow either way puts more of the mountain on him
    onDealHit(f, o, h, dmg) { grow(f, dmg * 0.0062); },
    onHurt(f, src, h, dmg) { grow(f, dmg * 0.0036); },
    overlay(ctx, f) { if (f.m) drawPlates(ctx, f); },
    dashFx(f) { FX.rockBurst(f.x, f.y - 20, 6, 260, 0.6, f.y); },
    dashTrail(f) {
      if (Math.random() < 0.6) FX.add({ type: 'smoke', x: f.x + U.rand(-10, 10), y: f.y - U.rand(5, 30), vx: -f.d.dir * 120, vy: -30, drag: 2, life: 0.4, size: 10, size1: 22, color: '176,150,118', add: false, alpha: 0.45, layer: 0 });
    },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.5)) { Au().play('clang', 0.7); fistDust(f, 'F', 5); fistDust(f, 'B', 5); }
      if (f.at(0.68)) {
        FX.rockBurst(f.x + f.facing * 40, f.y - 4, 22, 480, 1.1, f.y);
        FX.ring(f.x, f.y, { r0: 10, r1: 200, life: 0.4, color: SRGB, w: 6, flat: 0.25 });
        FX.decal(f.x + f.facing * 40, f.y, 60, 'crack', 5);
        FX.dust(f.x - 60, f.y, 6, -1);
        FX.dust(f.x + 60, f.y, 6, 1);
        f.m.cam.shake(12);
        Au().play('quake', 0.6);
      }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.4 ? K.idle : K.victory);
      tmp[1] += Math.sin(t * 1.4) * 0.03;
      if (f.at(0.4)) { Au().play('clang', 0.8); FX.rockBurst(f.x, f.y - 90, 12, 300, 0.8, f.y); if (f.m && f.m.addEnt) { const q = f.m.addEnt(new Peak(f, 210, 270, 1)); q.stay = 1e9; f.m.cam.shake(12); Au().play('quake', 0.7); } }
      if (t > 0.4 && Math.random() < 0.06) FX.add({ type: 'rock', x: f.x + U.rand(-200, 200), y: f.y - 2, vx: 0, vy: U.rand(-160, -90), ay: -40, life: 1.6, size: U.rand(3, 6), rot: Math.random() * 6, vr: 2, add: false, fill: STONE, color: '28,27,31' });
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(GRUDU);
  SL.EarthKit = { drawRock, drawSlab, drawSpike, gauntlet, STONE, Golem, Hand, Peak };
})();
