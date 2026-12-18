/* Stick Legends — PUTTY, The Plasticine.
   She is made of modelling clay: every part of her is a fat, lumpy, hand-rolled sausage of marbled
   plasticine (blue, pink and yellow, mixed but never quite blended), with a lit sheen on one side,
   fingerprints pressed into her, a big clay head with googly eyes, a nose and a pink ponytail.
   She moves in stop motion: her body is only re-posed twelve times a second, and every frame is
   re-sculpted a little differently, so her outline "boils" like a real claymation puppet.
   SOFT: she squashes. Heavy blows and launchers flatten her like a pancake (and do 15% less), and she
   springs back into shape. She squashes when she lands and stretches when she jumps.
   Abilities: Mallet Fist (her fist balloons into a clay mallet), Splat (a ball of clay that sticks:
   it slows them, and three stuck on them wrap them up in clay), Pancake (a belly flop that ripples
   the floor), Ball Up (she rolls herself into a ball and bowls them over) and Lumpkin (a little clay
   man she pinches off herself, who waddles over and hugs the foe until he pops).
   Ultimate (粘土, Stop Motion): the world drops to a few frames a second, the foe is squashed into a
   ball of clay, rolled out flat with a rolling pin, balled up, mallet-fisted, and springs back out.
   Unlock: win the GRAND FINAL of a HARD play-mode tournament after being knocked down to 10% health
   or less in that final (squashed flat, and back in shape). */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;

  const KIT = 3.6;
  const BLUE = '#3f6fd8', PINK = '#f27aa6', YEL = '#f6c445', PEACH = '#f6bd94';
  const PINK_RGB = '242,122,166';
  const RIM = 'rgba(52,26,38,0.88)';
  const LIGHT = { x: -0.45, y: -0.89 };
  const FPS = 12;
  /** the default palette: a part is [base, streak, streak] */
  const PAL = {
    torso: [BLUE, PINK, YEL], arm: [PINK, YEL, BLUE], leg: [BLUE, YEL, PINK], skin: [PEACH, '#fcd6b6', '#ee9f86'],
    hair: [PINK, '#ff9cc3', YEL], shoe: [YEL, PINK, '#ffe08a'], tie: [YEL, '#ffe08a'],
  };
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const noise = (seed, k) => { const v = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
    return 'rgb(' + Math.min(255, r) + ',' + Math.min(255, g) + ',' + Math.min(255, b) + ')';
  }
  const dimPal = (p) => p.map((c) => shade(c, 0.84));
  const WHITE = ['#ffffff', '#f3f3f3', '#e9e9e9'];

  // ---------------- poses ----------------
  const K = {
    idle: P(0.05, 0.0, 0.55, 1.1, 0.35, 1.0, 0.36, -0.45, -0.3, -0.35),
    jab0: P(0.05, 0, 0.8, 1.9, 0.5, 1.8, 0.4, -0.4, -0.35, -0.2),
    jab1: P(0.3, 0.05, 1.62, 0.05, 0.6, 1.7, 0.55, -0.35, -0.5, -0.1),
    cross0: P(-0.1, -0.05, 0.6, 1.6, -0.6, 1.4, 0.4, -0.4, -0.4, -0.2),
    cross1: P(0.4, 0.1, 0.3, 1.4, 1.6, 0.05, 0.6, -0.4, -0.55, -0.1),
    smashA: P(-0.3, -0.2, 2.9, 0.5, 2.7, 0.5, 0.45, -0.4, -0.4, -0.2),
    smashB: P(0.6, 0.3, 1.3, 0.1, 1.15, 0.15, 0.8, -1.1, -0.5, -0.3),
    malletA: P(-0.25, -0.15, 2.95, 0.4, 0.6, 1.3, 0.45, -0.4, -0.4, -0.2),
    malletB: P(0.55, 0.25, 1.25, 0.05, 0.4, 1.2, 0.8, -1.0, -0.5, -0.3),
    lobA: P(-0.15, -0.05, -0.6, 0.5, 0.5, 1.3, 0.5, -0.6, -0.4, -0.3),
    lobB: P(0.1, -0.1, 2.1, 0.2, 0.6, 1.2, 0.4, -0.3, -0.5, -0.2),
    tuck: P(0.5, 0.3, 2.4, 0.9, 2.2, 0.9, 1.9, -2.3, 1.7, -2.2),
    flop: P(0.5, 0.2, 1.5, 0.3, 1.3, 0.3, 1.2, -1.7, -0.3, -1.3),
    pinch: P(0.3, 0.25, 1.05, 1.5, 0.95, 1.6, 0.45, -0.6, -0.4, -0.3),
    airA: P(-0.2, -0.3, 2.6, 0.3, 2.2, 0.5, 0.8, -1.4, 0.2, -1.0),
    airB: P(0.4, 0.2, 0.8, 0.2, 0.6, 0.2, 1.4, -0.1, 0.1, -0.9),
    cutin: P(-0.05, -0.15, 2.9, 0.4, 0.5, 1.3, 0.4, -0.3, -0.4, -0.2),
    charge: P(0.2, 0.1, -1.0, 1.2, -0.9, 1.1, 0.6, -0.8, -0.4, -0.5),
    portrait: P(0.05, -0.05, 1.1, 2.4, 0.5, 1.9, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.05, -0.2, 2.8, 0.6, 0.4, 1.3, 0.3, -0.3, -0.3, -0.2),
    wave: P(-0.05, -0.2, 2.6, 1.1, 0.4, 1.3, 0.3, -0.3, -0.3, -0.2),
    roll: P(0.8, 0.5, 2.0, 2.4, 2.0, 2.4, 2.2, -2.5, 2.0, -2.5),
    walkA: P(0.1, 0, 0.35, 0.8, 0.85, 0.8, 0.7, -0.6, -0.5, -0.2),
    walkB: P(0.1, 0, 0.85, 0.8, 0.35, 0.8, -0.5, -0.2, 0.7, -0.6),
  };

  // ---------------- the clay renderer ----------------
  /** a smooth closed outline through pts (each a corner the curve rounds off) */
  function blob(pts) {
    const p = new Path2D(), n = pts.length;
    p.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    p.closePath();
    return p;
  }
  /**
   * paint a lump of clay whose outline is path, in a local frame where the lump runs along +x from 0 to
   * L and is R thick either side. (lx, ly): the light, in this frame. Marbling streaks of the other
   * colours roll along it, a sheen on the lit side, shade on the other, fingerprints if asked
   */
  function paintClay(ctx, path, cols, seed, L, R, lx, ly, s, prints) {
    if (cols.only) { ctx.fillStyle = cols.only; ctx.fill(path); return; }
    const A0 = ctx.globalAlpha;
    ctx.fillStyle = cols[0];
    ctx.fill(path);
    ctx.save();
    ctx.clip(path);
    ctx.lineCap = 'round';
    // marbling: a couple of broad, lazy swirls of the other colours, half pressed in
    const n = cols.length - 1;
    for (let k = 0; k < n; k++) {
      // rolled clay twists its colours into a slow spiral, so the swirls lean across the lump
      const off = (noise(seed, 90 + k) - 0.5) * R * 1.2, amp = R * (0.25 + noise(seed, 95 + k) * 0.4);
      const fr = (TAU * (0.35 + noise(seed, 99 + k) * 0.55)) / Math.max(18, L + R), ph = noise(seed, 103 + k) * TAU;
      const w = R * (0.2 + noise(seed, 97 + k) * 0.16), lean = (noise(seed, 107 + k) - 0.5) * 1.6;
      ctx.strokeStyle = cols[1 + k];
      for (const [lw, a] of [[w * 1.8, 0.3], [w, 0.8]]) {
        ctx.globalAlpha = A0 * a;
        ctx.lineWidth = lw;
        ctx.beginPath();
        for (let x = -R - 2; x <= L + R + 2; x += 3) { const y = off + (x - L / 2) * lean * 0.5 + Math.sin(x * fr + ph) * amp + Math.sin(x * fr * 2.7 + ph * 1.3) * amp * 0.25; if (x === -R - 2) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = A0;
    // studio light: a sheen on the lit side, a soft shade on the far side
    const ll = Math.hypot(lx, ly) || 1, ux = lx / ll, uy = ly / ll, cx = L / 2;
    const g = ctx.createLinearGradient(cx + ux * R * 1.05, uy * R * 1.05, cx - ux * R * 1.05, -uy * R * 1.05);
    g.addColorStop(0, 'rgba(255,255,255,0.4)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.04)');
    g.addColorStop(0.55, 'rgba(40,14,30,0)');
    g.addColorStop(1, 'rgba(36,10,28,0.46)');
    ctx.fillStyle = g;
    ctx.fillRect(-R - 4, -R - 4, L + 2 * R + 8, 2 * R + 8);
    // a bright little glint where the light hits hardest
    ctx.fillStyle = 'rgba(255,255,255,0.26)';
    ctx.beginPath();
    ctx.ellipse(cx * (0.7 + noise(seed, 3) * 0.4) + ux * R * 0.55, uy * R * 0.55, Math.max(1.2, Math.min(L * 0.25, 5 * s)), Math.max(1, R * 0.14), 0, 0, TAU);
    ctx.fill();
    if (prints) {
      // fingerprints pressed into the clay
      ctx.strokeStyle = 'rgba(70,30,46,0.2)';
      ctx.lineWidth = 0.85 * s;
      const px = L * (0.25 + noise(seed, 7) * 0.5), py = (noise(seed, 8) - 0.5) * R * 0.9, a0 = noise(seed, 9) * TAU;
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(px, py, (2.2 + k * 1.9) * s, a0 + k * 0.2, a0 + k * 0.2 + 1.9); ctx.stroke(); }
    }
    ctx.restore();
    ctx.strokeStyle = RIM;
    ctx.lineWidth = 2.1 * s;
    ctx.stroke(path);
  }
  /** a sausage of clay rolled from a to b: radius ra at a, rb at b, bu fatter in the middle */
  function sausage(ctx, a, b, ra, rb, bu, cols, seed, boil, s, prints) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 0.01, th = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(th);
    const wob = (k) => 1 + (noise(seed, k) - 0.5) * 0.16 + (noise(boil * 7.3 + seed, k) - 0.5) * 0.1;
    const N = 6, pts = [];
    for (let k = 0; k <= N; k++) { const u = k / N, r = U.lerp(ra, rb, u) + bu * Math.sin(u * Math.PI); pts.push([u * L, -r * wob(k)]); }
    for (let k = 1; k < 5; k++) { const an = -Math.PI / 2 + (k / 5) * Math.PI; pts.push([L + Math.cos(an) * rb * wob(20 + k), Math.sin(an) * rb * wob(20 + k)]); }
    for (let k = N; k >= 0; k--) { const u = k / N, r = U.lerp(ra, rb, u) + bu * Math.sin(u * Math.PI); pts.push([u * L, r * wob(40 + k)]); }
    for (let k = 1; k < 5; k++) { const an = Math.PI / 2 + (k / 5) * Math.PI; pts.push([Math.cos(an) * ra * wob(60 + k), Math.sin(an) * ra * wob(60 + k)]); }
    const c = Math.cos(-th), sn = Math.sin(-th);
    paintClay(ctx, blob(pts), cols, seed, L, Math.max(ra, rb) + bu, LIGHT.x * c - LIGHT.y * sn, LIGHT.x * sn + LIGHT.y * c, s, prints);
    ctx.restore();
  }
  /** a lumpy ball of clay (rx by ry, turned by rot) */
  function lump(ctx, x, y, rx, ry, rot, cols, seed, boil, s, prints) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    const pts = [];
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU, w = 1 + (noise(seed, k) - 0.5) * 0.18 + (noise(boil * 7.3 + seed, k) - 0.5) * 0.1;
      pts.push([Math.cos(a) * rx * w, Math.sin(a) * ry * w]);
    }
    const c = Math.cos(-(rot || 0)), sn = Math.sin(-(rot || 0));
    ctx.translate(-rx, 0);
    paintClay(ctx, blob(pts.map(([x, y2]) => [x + rx, y2])), cols, seed, rx * 2, Math.max(rx, ry), LIGHT.x * c - LIGHT.y * sn, LIGHT.x * sn + LIGHT.y * c, s, prints);
    ctx.restore();
  }

  /** the palette a part is drawn in (a skin can swap them: style.clay) */
  function palOf(pup, part, back) {
    if (pup.fx.silCol) return { only: pup.fx.silCol };
    if (pup.flash > 0) return WHITE;
    const P2 = (pup.style.clay && pup.style.clay[part]) || PAL[part];
    return back ? dimPal(P2) : P2;
  }
  /** stop motion: the pose she is drawn in only changes FPS times a second */
  function frameJ(pup, J) {
    const fx = pup.fx, fr = Math.floor((pup.t || 0) * (fx.fps || FPS));
    if (fx.fr !== fr || !fx.sj || fx.sjS !== J.s) { fx.fr = fr; fx.sj = SL.snapJ(J); fx.sjS = J.s; fx.sj.x = pup.x; fx.sj.y = pup.y; }
    return fx.sj;
  }
  const add = (p, v, k) => ({ x: p.x + v.x * k, y: p.y + v.y * k });

  /** her head: a big clay ball with googly eyes, a nose, a carved mouth and a pink ponytail */
  function drawHead(ctx, pup, J, s, boil, fx) {
    let ux = J.head.x - J.neck.x, uy = J.head.y - J.neck.y;
    const ul = Math.hypot(ux, uy) || 1;
    ux /= ul; uy /= ul;
    const f = J.facing || 1, fw = { x: -f * uy, y: f * ux }, up = { x: ux, y: uy };
    const H = add(J.head, up, 2.5 * s), R = 14.5 * s;
    const L2W = (x, y) => ({ x: H.x + fw.x * x + up.x * y, y: H.y + fw.y * x + up.y * y });
    // ponytail first (it hangs behind the head)
    if (!fx.mini) {
      const tb = L2W(-11 * s, 6 * s), sw = Math.sin((pup.t || 0) * 3 + boil * 0.7) * 2 * s;
      const tip = { x: tb.x - f * 12 * s + sw, y: tb.y + 16 * s };
      sausage(ctx, tb, tip, 6 * s, 3.6 * s, 1.5 * s, palOf(pup, 'hair'), 31, boil, s);
      const tie = L2W(-12.5 * s, 5 * s);
      lump(ctx, tie.x, tie.y, 3.4 * s, 3.4 * s, 0, palOf(pup, 'tie'), 33, boil, s);
    }
    ctx.save();
    ctx.transform(fw.x, fw.y, up.x, up.y, H.x, H.y);
    // the head itself (local: +x forward, +y up)
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU, w = 1 + (noise(17, k) - 0.5) * 0.1 + (noise(boil * 7.3 + 17, k) - 0.5) * 0.07;
      pts.push([Math.cos(a) * R * 1.02 * w, Math.sin(a) * R * 0.96 * w - (Math.sin(a) < 0 ? R * 0.06 : 0)]);
    }
    const lx = LIGHT.x * fw.x + LIGHT.y * fw.y, ly = -(LIGHT.x * up.x + LIGHT.y * up.y);
    ctx.save();
    ctx.scale(1, -1); // paintClay's frame has +y down, and runs from 0 to its length
    ctx.translate(-R, 0);
    paintClay(ctx, blob(pts.map(([x, y]) => [x + R, -y])), palOf(pup, 'skin'), 17, R * 2, R, lx, ly, s, false);
    ctx.restore();
    if (fx.silCol) { ctx.restore(); return; }
    // hair: a pink clay cap over the top and back, with a lumpy fringe
    if (!fx.mini) {
      const hc = [[R * 0.55, R * 0.86], [R * 0.1, R * 1.08], [-R * 0.5, R * 1.02], [-R * 1.02, R * 0.55], [-R * 1.12, -R * 0.05], [-R * 0.86, -R * 0.42], [-R * 0.55, -R * 0.05], [-R * 0.28, R * 0.42], [R * 0.12, R * 0.5], [R * 0.48, R * 0.44], [R * 0.82, R * 0.52]];
      ctx.save();
      ctx.scale(1, -1);
      const w = (k) => 1 + (noise(boil * 7.3 + 41, k) - 0.5) * 0.06;
      const hpath = blob(hc.map(([x, y], k) => [x * w(k) + R, -y * w(k)]));
      ctx.translate(-R, 0);
      paintClay(ctx, hpath, palOf(pup, 'hair'), 41, R * 2, R, lx, ly, s, false);
      ctx.restore();
    }
    // the face
    const blink = fx.lid || 0, hurt = fx.mood === 'hurt', ko = fx.mood === 'ko', happy = fx.mood === 'win';
    for (const [ex, er] of [[1.5 * s, 3.5 * s], [8.2 * s, 3.9 * s]]) {
      const ey = 2.2 * s;
      if (ko) {
        ctx.strokeStyle = '#2a1820'; ctx.lineWidth = 1.6 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - er * 0.6, ey - er * 0.6); ctx.lineTo(ex + er * 0.6, ey + er * 0.6); ctx.moveTo(ex - er * 0.6, ey + er * 0.6); ctx.lineTo(ex + er * 0.6, ey - er * 0.6); ctx.stroke();
        continue;
      }
      if (hurt || happy) {
        ctx.strokeStyle = '#2a1820'; ctx.lineWidth = 1.7 * s; ctx.lineCap = 'round';
        ctx.beginPath();
        if (hurt) { ctx.moveTo(ex - er * 0.7, ey + er * 0.5); ctx.lineTo(ex + er * 0.4, ey); ctx.lineTo(ex - er * 0.7, ey - er * 0.5); }
        else ctx.arc(ex, ey - er * 0.3, er * 0.6, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        continue;
      }
      ctx.fillStyle = '#fbfbf6'; ctx.strokeStyle = 'rgba(52,26,38,0.7)'; ctx.lineWidth = 1 * s;
      ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1d1418';
      ctx.beginPath(); ctx.arc(ex + er * 0.35 + (fx.look || 0) * er * 0.2, ey - er * 0.05, er * 0.48, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(ex + er * 0.2, ey + er * 0.25, er * 0.16, 0, TAU); ctx.fill();
      if (blink > 0) {
        // an eyelid of clay comes down
        ctx.fillStyle = palOf(pup, 'skin')[0];
        ctx.beginPath(); ctx.rect(ex - er - 0.5, ey + er + 0.5 - (er * 2 + 1) * blink, er * 2 + 1, (er * 2 + 1) * blink); ctx.fill();
        ctx.strokeStyle = 'rgba(52,26,38,0.7)';
        ctx.beginPath(); ctx.moveTo(ex - er, ey + er - er * 2 * blink); ctx.lineTo(ex + er, ey + er - er * 2 * blink); ctx.stroke();
      }
    }
    // the nose: a little ball pressed on
    ctx.save(); ctx.scale(1, -1);
    lump(ctx, 13.2 * s, 1.5 * s, 3.2 * s, 2.8 * s, 0, palOf(pup, 'skin').map((c) => shade(c, 0.93)), 23, boil, s);
    ctx.restore();
    // cheek
    ctx.fillStyle = 'rgba(240,110,140,0.32)';
    ctx.beginPath(); ctx.arc(9.5 * s, -4 * s, 2.8 * s, 0, TAU); ctx.fill();
    // the mouth: carved in with a modelling tool
    ctx.strokeStyle = '#5a2232'; ctx.lineWidth = 1.7 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    if (hurt || ko || fx.mood === 'ow') { ctx.ellipse(8.5 * s, -7 * s, 1.8 * s, 2.2 * s, 0, 0, TAU); ctx.fillStyle = '#5a2232'; ctx.fill(); }
    else if (fx.mood === 'grit') { ctx.moveTo(5 * s, -7 * s); ctx.lineTo(11 * s, -7.5 * s); }
    else { ctx.moveTo(4.5 * s, -6 * s); ctx.quadraticCurveTo(8.5 * s, -10.5 * s, 11.8 * s, -5.8 * s); }
    ctx.stroke();
    ctx.restore();
  }
  /** her mallet fist: a fat clay cylinder at the end of her arm */
  function mallet(ctx, J, k, s, pup, boil) {
    const dx = J.hF.x - J.eF.x, dy = J.hF.y - J.eF.y, L = Math.hypot(dx, dy) || 1, ax = dx / L, ay = dy / L;
    const c = { x: J.hF.x + ax * 10 * s * k, y: J.hF.y + ay * 10 * s * k }, half = (8 + 16 * k) * s, r = (7 + 11 * k) * s;
    const a = { x: c.x - ay * half, y: c.y + ax * half }, b = { x: c.x + ay * half, y: c.y - ax * half };
    sausage(ctx, a, b, r, r, 2 * s * k, palOf(pup, 'shoe'), 51, boil, s, true);
  }
  /** her body, balled up (Ball Up, the intro lump): a marbled sphere with her eyes peeking out */
  function ballBody(ctx, pup, x, y, R, roll, boil, s, eyes) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(roll);
    const pts = [];
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU, w = 1 + (noise(61, k) - 0.5) * 0.12 + (noise(boil * 7.3 + 61, k) - 0.5) * 0.08; pts.push([Math.cos(a) * R * w + R, Math.sin(a) * R * w]); }
    const c = Math.cos(-roll), sn = Math.sin(-roll);
    ctx.translate(-R, 0);
    paintClay(ctx, blob(pts), palOf(pup, 'torso'), 61, R * 2, R, LIGHT.x * c - LIGHT.y * sn, LIGHT.x * sn + LIGHT.y * c, s, true);
    ctx.restore();
    if (eyes && !pup.fx.silCol) {
      const f = pup.facing || 1;
      for (const ex of [0.15, 0.55]) {
        ctx.fillStyle = '#fbfbf6'; ctx.strokeStyle = 'rgba(52,26,38,0.7)'; ctx.lineWidth = 1 * s;
        ctx.beginPath(); ctx.arc(x + f * R * ex, y - R * 0.3, 3.8 * s, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1d1418'; ctx.beginPath(); ctx.arc(x + f * (R * ex + 1.4 * s), y - R * 0.3, 1.8 * s, 0, TAU); ctx.fill();
      }
    }
  }

  /** the whole body (bodyless: this is all there is of her) */
  function body(ctx, pup, J0, alpha) {
    const fx = pup.fx, J = frameJ(pup, J0), s = J.s || 1, boil = fx.fr || 0;
    ctx.save();
    ctx.globalAlpha = alpha;
    // squash and stretch, from her feet
    const q = fx.sq || 0;
    if (q) {
      const bx = J.x !== undefined ? J.x : pup.x, by = J.y !== undefined ? J.y : pup.y;
      ctx.translate(bx, by);
      ctx.scale(1 + q * 0.34, Math.max(0.3, 1 - q * 0.44));
      ctx.translate(-bx, -by);
    }
    const ball = fx.ball || 0;
    if (ball > 0.5) {
      const R = 27 * s;
      ballBody(ctx, pup, J.x !== undefined ? J.x : pup.x, (J.y !== undefined ? J.y : pup.y) - R, R, fx.roll || 0, boil, s, true);
      ctx.restore();
      return;
    }
    const f = J.facing || 1;
    const foot = (p, k, back) => lump(ctx, p.x + f * 4 * s, p.y - 2.5 * s, 8.6 * s, 5 * s, 0, palOf(pup, 'shoe', back), 71 + k, boil, s);
    const hand = (p, k, back) => lump(ctx, p.x, p.y, 6.2 * s, 5.9 * s, 0, palOf(pup, 'skin', back), 81 + k, boil, s);
    // back arm, back leg
    sausage(ctx, J.sh, J.eB, 6 * s, 5.3 * s, 0.8 * s, palOf(pup, 'arm', true), 5, boil, s);
    sausage(ctx, J.eB, J.hB, 5.3 * s, 4.9 * s, 0.5 * s, palOf(pup, 'arm', true), 6, boil, s);
    hand(J.hB, 0, true);
    sausage(ctx, J.hip, J.kB, 7.8 * s, 6.4 * s, 1 * s, palOf(pup, 'leg', true), 7, boil, s);
    sausage(ctx, J.kB, J.fB, 6.4 * s, 5.5 * s, 0.6 * s, palOf(pup, 'leg', true), 8, boil, s);
    foot(J.fB, 0, true);
    // the torso: a plump pear of clay
    sausage(ctx, add(J.neck, { x: J.hip.x - J.neck.x, y: J.hip.y - J.neck.y }, -0.12), add(J.hip, { x: J.hip.x - J.neck.x, y: J.hip.y - J.neck.y }, 0.08), 10 * s, 13 * s, 2.5 * s, palOf(pup, 'torso'), 1, boil, s, true);
    // front leg
    sausage(ctx, J.hip, J.kF, 7.8 * s, 6.4 * s, 1 * s, palOf(pup, 'leg'), 3, boil, s, true);
    sausage(ctx, J.kF, J.fF, 6.4 * s, 5.5 * s, 0.6 * s, palOf(pup, 'leg'), 4, boil, s);
    foot(J.fF, 1, false);
    drawHead(ctx, pup, J, s, boil, fx);
    // front arm (or the mallet)
    sausage(ctx, J.sh, J.eF, 6 * s, 5.3 * s, 0.8 * s, palOf(pup, 'arm'), 9, boil, s);
    sausage(ctx, J.eF, J.hF, 5.3 * s, 4.9 * s, 0.5 * s, palOf(pup, 'arm'), 10, boil, s);
    if ((fx.mallet || 0) > 0.02) mallet(ctx, J, fx.mallet, s, pup, boil);
    else hand(J.hF, 1, false);
    ctx.restore();
  }
  /** a flat silhouette (cut-ins, impact frames, locked fighters): the same lumps, one colour */
  function sil(ctx, pup, J, color, alpha) {
    pup.fx.silCol = color;
    try { body(ctx, pup, J, alpha); } finally { pup.fx.silCol = null; }
  }

  // ---------------- the element: clay ----------------
  const CLAYS = ['63,111,216', '242,122,166', '246,196,69'];
  const HEX = { '63,111,216': BLUE, '242,122,166': PINK, '246,196,69': YEL };
  function splat(x, y, n, sp, floor) {
    for (let i = 0; i < n; i++) {
      const c = U.pick(CLAYS);
      FX.add({ type: 'clay', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-1, 1) * sp, vy: U.rand(-1.2, -0.2) * sp, ay: 1600, life: U.rand(0.9, 1.6), size: U.rand(4, 8), rot: Math.random() * 6, vr: U.rand(-8, 8), color: c, fill: HEX[c], add: false, floor: floor === undefined ? 0 : floor });
    }
  }
  SL.Elements.clay = {
    rgb: PINK_RGB, card: 'mote', sfx: 'thunk',
    hit(x, y, p) { splat(x, y, Math.round(3 + 4 * p), 240 + 140 * p); FX.add({ type: 'star', x, y, life: 0.16, size: 18 + 14 * p, color: '255,240,246', rot: Math.random() * 6, alpha: 0.85 }); },
    jump(x, y) { FX.dust(x, y, 4); },
    mote(x, y, vx, vy) { const c = U.pick(CLAYS); FX.add({ type: 'clay', x, y, vx, vy, ay: 600, life: 0.6, size: 3.5, color: c, fill: HEX[c], add: false }); },
  };
  /** wrapped up in clay (three Splats stuck on them) */
  SL.Encase.clay = {
    draw(ctx, o) {
      const k = o.size || 1, t = o.pup.t || 0, boil = Math.floor(t * FPS);
      lump(ctx, o.x, o.y - 44 * k, 36 * k, 50 * k, 0, PAL.torso, 13, boil, 1, true);
      lump(ctx, o.x - 20 * k, o.y - 78 * k, 13 * k, 11 * k, 0.4, PAL.arm, 14, boil, 1);
      lump(ctx, o.x + 22 * k, o.y - 30 * k, 12 * k, 10 * k, -0.3, PAL.leg, 15, boil, 1);
    },
    on(o) { say(o.x, o.y - 160, 'STUCK!', '#f6c445', 32); Au().play('thunk', 0.8); },
    out(o) { splat(o.x, o.y - 60, 12, 380); Au().play('pop', 0.6); },
    shatter(o) { splat(o.x, o.y - 60, 16, 480); Au().play('thunk', 0.8); },
  };

  // ---------------- her state ----------------
  function ps(f) {
    if (!f.pt) f.pt = { sq: 0, ground: true, blink: 2, lid: 0, ent: null };
    return f.pt;
  }
  /** clay stuck on the foe from Splat */
  function stick(f, o, m) {
    if (!o || o.hp <= 0) return;
    const st = o.claySt || (o.claySt = { n: 0, t: 0 });
    st.n++; st.t = 0;
    o.mire = Math.max(o.mire || 0, 2.4);
    o.mireRGB = '242,122,166'; o.mireFill = PINK;
    if (st.n >= 3) {
      st.n = 0;
      o.takeHit({ dmg: 4, kb: [0, 0], freeze: 1.15, encase: 'clay', unblockable: true, clash: false, element: 'clay', x: f.x, kbDir: f.facing }, f, o.x, o.y - 60);
    } else say(o.x, o.y - 170, st.n === 1 ? 'STICKY' : 'STICKIER!', PINK, 22 + st.n * 3);
  }
  /** draws the lumps of Splat stuck to the foe */
  class Stuck {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.dead = false; }
    update(dt, m) {
      const o = this.f.opp;
      if (o && o.claySt && o.claySt.n > 0) { o.claySt.t += dt; if (o.claySt.t > 4.5 || o.state === 'ko') o.claySt.n = 0; }
    }
    draw(ctx) {
      const o = this.f.opp;
      if (!o || !o.claySt || !o.claySt.n || (o.kv && o.kv.hide)) return;
      const J = o.pup.J, boil = Math.floor((o.pup.t || 0) * FPS), at = [J.hip, J.sh, J.kF];
      for (let i = 0; i < o.claySt.n; i++) {
        const p = at[i % at.length];
        lump(ctx, p.x + (i - 1) * 4, p.y, 10, 8.5, i * 0.7, [PAL.torso, PAL.arm, PAL.leg][i % 3], 120 + i, boil, 1);
      }
    }
  }
  /** Lumpkin: a little clay man she pinches off herself, who waddles over and hugs the foe until he pops */
  class Lumpkin {
    constructor(f) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.dead = false; this.t = 0;
      this.facing = f.facing; this.x = f.x + f.facing * 40; this.y = 0;
      this.pup = new SL.Puppet(f.def, 0.48);
      this.pup.style = f.pup.style;
      this.pup.fx.mini = 1;
      this.pup.snap(PO.idle);
      this.pup.place(this.x, 0, this.facing, true);
      this.pup.update(0);
    }
    update(dt, m) {
      this.t += dt;
      const o = this.f.opp;
      if (m.phase === 'ko' || m.phase === 'ult') { this.pop(m, false); return; }
      const fx = this.pup.fx;
      fx.sq = Math.max(0, (fx.sq || 0) - dt * 3);
      if (this.t < 0.3) {
        // he forms: a lump that pulls itself up
        fx.ball = 1 - this.t / 0.3 > 0.5 ? 1 : 0;
        this.pup.set(K.tuck, 20);
      } else {
        fx.ball = 0;
        if (o) this.facing = U.sign(o.x - this.x) || this.facing;
        this.x = U.clamp(this.x + this.facing * 270 * dt, 30, m.arena.width - 30);
        this.pup.set(Math.floor(this.t * 6) % 2 ? K.walkA : K.walkB, 14);
        fx.mood = 'grit';
        if (o && m.phase === 'fight' && Math.abs(o.x - this.x) < 42 && o.y > -110 && o.state !== 'ko' && !(o.inv > 0)) { this.pop(m, true); return; }
        if (this.t > 3.2) { this.pop(m, false); return; }
      }
      this.pup.place(this.x, this.y, this.facing, true);
      this.pup.update(dt);
    }
    pop(m, hug) {
      if (this.dead) return;
      this.dead = true;
      const f = this.f, o = f.opp;
      splat(this.x, -30, 14, 380);
      Au().play('pop', 0.8);
      if (hug && o) {
        say(this.x, -120, 'HUG!', PINK, 28);
        f.hitbox({ attach: null, flip: false, x: this.x, y: -50, hw: 64, hh: 64, life: 0.08, dmg: 20, kb: [300, -420], kbDir: this.facing, launch: true, stun: 0.45, element: 'clay', clash: false, onHit: (tg, res) => { if (res === 'hit') stick(f, tg, m); } });
      }
    }
    draw(ctx) { this.pup.draw(ctx); }
  }

  // ---------------- ultimate: Stop Motion ----------------
  /** the foe, as a lump of their own coloured clay (a ball, a rolled-out sheet, a ball again) */
  class Dough {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.dead = false; this.fade = 0; }
    update(dt, m) { if (m.cine !== this.c) { this.fade += dt; if (this.fade > 0.2) this.dead = true; } }
    draw(ctx) {
      const d = this.c.d;
      if (!d || !d.dough || this.fade > 0) return;
      const D = d.dough, boil = Math.floor(this.c.t * 6), x = d.ox;
      const w = D.w, h = D.h;
      lump(ctx, x, -h, w, h, 0, d.pal, 141, boil, 1, true);
      if (D.eyes) {
        for (const ex of [-0.28, 0.28]) {
          const ey = -h * (D.flat ? 1.05 : 1.25);
          ctx.fillStyle = '#fbfbf6'; ctx.strokeStyle = 'rgba(52,26,38,0.75)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.ellipse(x + ex * Math.min(w, 40), ey, 5.2, D.flat ? 2.2 : 5.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1d1418'; ctx.beginPath(); ctx.ellipse(x + ex * Math.min(w, 40) - d.dir * 1.5, ey, 2.4, D.flat ? 1.1 : 2.4, 0, 0, TAU); ctx.fill();
        }
      }
      if (D.pin !== undefined) {
        // a clay rolling pin rolled back and forth over them
        const px = x + D.pin, py = -h * 2 - 11;
        sausage(ctx, { x: px - 46, y: py }, { x: px + 46, y: py }, 11, 11, 0, ['#e7a85a', '#f6c445', '#c98a44'], 151, boil, 1, true);
        for (const sx of [-1, 1]) sausage(ctx, { x: px + sx * 46, y: py }, { x: px + sx * 66, y: py }, 5, 5, 0, ['#c98a44', '#e7a85a'], 152 + sx, boil, 1);
      }
    }
  }
  const ultimate = {
    name: 'Stop Motion',
    kanji: '粘土',
    desc: 'The world drops to a handful of frames a second. She squashes the foe into a ball of clay, rolls them out flat with a rolling pin, balls them back up, brings a mallet fist down on them, and they spring back out into shape, flying. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.fillRect(-0.42 * s, -0.12 * s, 0.84 * s, 0.24 * s); ctx.fillRect(-0.56 * s, -0.06 * s, 0.16 * s, 0.12 * s); ctx.fillRect(0.4 * s, -0.06 * s, 0.16 * s, 0.12 * s); ctx.beginPath(); ctx.ellipse(0, 0.34 * s, 0.38 * s, 0.1 * s, 0, 0, TAU); ctx.fill(); },
    start(c, m) {
      const f = c.f, o = c.o, W2 = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const col = (o.def.colors && o.def.colors.main) || '#888888';
      // their own colour in clay (a near-black one is lightened, or the lump would just be a hole)
      let base = /^#[0-9a-f]{6}$/i.test(col) ? col : '#8a8680';
      const n = parseInt(base.slice(1), 16), lum = (0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255;
      if (lum < 0.3) base = '#' + [16, 8, 0].map((sh) => Math.round(((n >> sh) & 255) * 0.45 + 150 * 0.55).toString(16).padStart(2, '0')).join('');
      const pal = [base, shade(base, 1.22), shade(base, 0.8)];
      c.d = { dir, ox: U.clamp(o.x, 380, W2 - 380), dough: null, pal, boss: !!(o.def && o.def.boss) };
      m.addEnt(new Dough(c));
      f.pup.fx.fps = 6;
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      // stop motion: everything she does here is posed on sixes
      const tq = Math.floor(t * 6) / 6;
      m.gradeT.dark = 0.3;
      f.pup.fx.fps = 6;
      o.facing = -dir;
      o.x = U.damp(o.x, d.ox, 8, dt);
      if (!d.boss) o.y = U.damp(o.y, 0, 10, dt);
      f.facing = dir; f.y = 0;
      m.focus = { x: d.ox - dir * 70, y: -140, z: 1.05, k: 4 };
      // ---- grab: squashed into a ball ----
      if (t < 0.55) {
        f.x = U.damp(f.x, d.ox - dir * 120, 8, dt);
        f.pose(tq < 0.33 ? K.smashA : K.smashB, 60);
        o.pup.set(PO.hurt, 20);
        if (cross(0.34)) {
          m.ultHit(c, 8, { stop: 0.05, shake: 6, sfx: 'thunk', power: 0.7 });
          if (!d.boss) { o.kv = { hide: true }; d.dough = { w: 34, h: 30, eyes: true }; }
          splat(d.ox, -50, 10, 360);
          say(d.ox, -200, 'SQUISH!', PINK, 34);
        }
        return false;
      }
      // ---- rolled out flat with a rolling pin ----
      if (t < 1.85) {
        f.x = U.damp(f.x, d.ox - dir * 150, 8, dt);
        f.pose(Math.floor(t * 6) % 2 ? K.pinch : K.malletB, 60);
        o.pup.set(PO.hurt, 20);
        const u = U.clamp((tq - 0.55) / 1.1, 0, 1);
        if (d.dough) { d.dough.w = U.lerp(34, 150, u); d.dough.h = U.lerp(30, 7, u); d.dough.flat = u > 0.5; d.dough.pin = Math.sin(tq * 7) * d.dough.w * 0.55; }
        for (let i = 0; i < 4; i++) {
          if (!cross(0.75 + i * 0.27)) continue;
          m.ultHit(c, 7, { stop: 0.03, shake: 4, sfx: 'thunk', power: 0.5 });
          splat(d.ox + U.rand(-60, 60), -14, 4, 220);
          if (i % 2) say(d.ox + (i - 1.5) * 40, -120 - i * 10, 'ROLL!', '#f6c445', 24);
        }
        return false;
      }
      // ---- balled back up, and the mallet comes down ----
      if (t < 2.65) {
        if (d.dough) { d.dough.pin = undefined; const u = U.clamp((tq - 1.85) / 0.33, 0, 1); d.dough.w = U.lerp(150, 36, u); d.dough.h = U.lerp(7, 32, u); d.dough.flat = u < 0.5; }
        f.pup.fx.mallet = U.clamp((t - 1.85) / 0.3, 0, 1);
        f.pose(tq < 2.33 ? K.malletA : K.malletB, 60);
        o.pup.set(PO.hurt, 20);
        if (cross(2.36)) {
          m.ultHit(c, 18, { stop: 0.1, shake: 14, sfx: 'heavy', power: 1 });
          if (d.dough) { d.dough.w = 60; d.dough.h = 14; }
          splat(d.ox, -20, 14, 420);
          FX.dust(d.ox, 0, 10);
          say(d.ox, -220, 'SPLAT!', PINK, 40);
        }
        return false;
      }
      // ---- they spring back out into shape ----
      if (d.done === undefined) {
        f.pup.fx.mallet = Math.max(0, 1 - (t - 2.65) / 0.2);
        f.pose(K.victory, 40);
        if (t >= 2.8) {
          d.done = t;
          d.dough = null;
          if (o.kv && o.kv.hide) o.kv = null;
          splat(d.ox, -60, 18, 560);
          FX.ring(d.ox, -60, { r0: 20, r1: 160, life: 0.3, color: PINK_RGB, w: 6 });
          Au().play('pop', 1);
          m.ultFinish(c, 100, dir * 760, -780);
        }
        return false;
      }
      const u = t - d.done;
      f.pose(K.wave, 20);
      return u > 0.7;
    },
  };

  // ---------------- abilities ----------------
  const ICON = {
    mallet: (ctx, s) => { ctx.fillRect(-0.4 * s, -0.42 * s, 0.8 * s, 0.4 * s); ctx.fillRect(-0.07 * s, -0.04 * s, 0.14 * s, 0.48 * s); },
    splat: (ctx, s) => { ctx.beginPath(); ctx.arc(0, 0, 0.24 * s, 0, TAU); ctx.fill(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * 0.38 * s, Math.sin(a) * 0.38 * s, 0.08 * s, 0, TAU); ctx.fill(); } },
    pancake: (ctx, s) => { ctx.beginPath(); ctx.ellipse(0, 0.1 * s, 0.46 * s, 0.14 * s, 0, 0, TAU); ctx.fill(); ctx.fillRect(-0.06 * s, -0.46 * s, 0.12 * s, 0.32 * s); ctx.beginPath(); ctx.moveTo(-0.2 * s, -0.2 * s); ctx.lineTo(0.2 * s, -0.2 * s); ctx.lineTo(0, -0.02 * s); ctx.closePath(); ctx.fill(); },
    ball: (ctx, s) => { ctx.beginPath(); ctx.arc(0, 0, 0.38 * s, 0, TAU); ctx.fill(); },
    lumpkin: (ctx, s) => { ctx.beginPath(); ctx.arc(0, -0.24 * s, 0.16 * s, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 0.12 * s, 0.22 * s, 0.26 * s, 0, 0, TAU); ctx.fill(); },
  };
  const abilities = [
    {
      id: 'mallet', name: 'Mallet Fist', cd: 4.4,
      desc: 'Her fist balloons into a huge clay mallet and comes down on the foe: a heavy blow that crushes a guard. It splats bits of clay everywhere.',
      icon: ICON.mallet,
      ai: { range: [0, 200], w: 1 },
      start(f) { f.vx *= 0.3; f.face(); },
      update(f, t, dt, m) {
        const fx = f.pup.fx;
        f.vx = U.damp(f.vx, t > 0.12 && t < 0.3 ? f.facing * 320 : 0, 12, dt);
        fx.mallet = t < 0.22 ? U.clamp(t / 0.18, 0, 1) : t < 0.42 ? 1 : Math.max(0, 1 - (t - 0.42) / 0.14);
        f.pose(t < 0.22 ? K.malletA : K.malletB, t < 0.22 ? 22 : 70);
        if (f.at(0.24)) {
          f.hitbox({ ox: 92, oy: -62, hw: 76, hh: 62, life: 0.14, dmg: 27, kb: [420, -420], launch: true, heavy: true, guardBreak: true, stun: 0.5 });
          const J = f.pup.J;
          splat(J.hF.x + f.facing * 30, J.hF.y, 6, 300, 0);
          Au().play('thunk', 0.9); Au().play('whoosh', 0.4);
          m.cam.shake(5);
        }
        return t >= 0.56;
      },
      cancel(f) { f.pup.fx.mallet = 0; },
    },
    {
      id: 'splat', name: 'Splat', cd: 2.8,
      desc: 'Lobs a ball of clay that sticks to whoever it hits: they are slowed, and when three are stuck on them at once they are wrapped up in clay for a moment.',
      icon: ICON.splat,
      ai: { range: [120, 640], w: 1.1 },
      start(f) { f.vx *= 0.2; f.face(); const o = f.opp; f.d.tx = o ? o.x + o.vx * 0.5 : f.x + f.facing * 360; f.d.ty = o ? Math.min(-40, o.y - 60) : -60; },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(t < 0.14 ? K.lobA : K.lobB, t < 0.14 ? 24 : 50);
        if (f.at(0.16)) {
          const J = f.pup.J, x0 = J.hF.x, y0 = J.hF.y - 6;
          const o = f.opp, T0 = 0.42, g = 1500;
          if (o) { f.d.tx = o.x + o.vx * T0 * 0.8; f.d.ty = Math.min(-40, o.y - 56); }
          const dx = U.clamp(f.d.tx - x0, -640, 640), dx2 = Math.abs(dx) < 100 ? f.facing * 100 : dx;
          const c = U.pick(CLAYS);
          f.proj({
            x: x0, y: y0, vx: dx2 / T0, vy: (f.d.ty - y0 - 0.5 * g * T0 * T0) / T0, gravity: g, r: 19, life: 1.5, dmg: 11, kb: [120, -120], stun: 0.32, element: 'clay', clashable: true, rot: 0, seed: 200 + Math.random() * 50, cols: [HEX[c], ...CLAYS.filter((x) => x !== c).map((x) => HEX[x])],
            onUpdate(p, dt2) { p.rot += dt2 * 9 * U.sign(p.vx); },
            render(ctx, p) { lump(ctx, p.x, p.y, 13, 12, p.rot, p.cols, p.seed, Math.floor(p.t * FPS), 1, true); },
            onHit(p, o, res, mm) { if (res === 'hit') stick(f, o, mm); },
            onDie(p, mm, why) { if (why !== 'hit') { splat(p.x, Math.min(-4, p.y), 5, 200); Au().play('thunk', 0.4); } },
          });
          Au().play('whoosh', 0.5);
        }
        return t >= 0.42;
      },
    },
    {
      id: 'pancake', name: 'Pancake', cd: 6.5,
      desc: 'A belly flop: she hops up and comes down flat as a pancake, and the floor ripples out both ways, knocking anyone standing near her off their feet.',
      icon: ICON.pancake,
      ai: { range: [0, 220], w: 0.9 },
      start(f) { f.vx *= 0.4; f.d.landed = -1; if (f.onGround) { f.vy = -760; f.onGround = false; } },
      update(f, t, dt, m) {
        const G = ps(f), d = f.d;
        if (d.landed < 0) {
          f.pose(K.tuck, 30);
          f.vx = U.damp(f.vx, 0, 4, dt);
          if (t > 0.22) f.vy = Math.max(f.vy, 1900);
          if (t > 0.08 && f.onGround) {
            d.landed = t;
            G.sq = 1.6;
            const o = f.opp, side = o ? U.sign(o.x - f.x) || f.facing : f.facing;
            f.hitbox({ attach: null, flip: false, x: f.x, y: f.y - 22, hw: 190, hh: 34, life: 0.1, dmg: 24, kb: [320, -700], kbDir: side, launch: true, heavy: true, stun: 0.5, element: 'clay' });
            FX.ring(f.x, f.y - 4, { r0: 20, r1: 220, life: 0.35, color: PINK_RGB, w: 6, flat: 0.25 });
            splat(f.x - 40, f.y - 6, 5, 300, f.y); splat(f.x + 40, f.y - 6, 5, 300, f.y);
            FX.dust(f.x, f.y, 12);
            m.cam.shake(10);
            Au().play('heavy', 0.7); Au().play('thunk', 0.9);
            say(f.x, f.y - 120, 'FLOP!', PINK, 30);
          }
          return t > 1.4;
        }
        f.vx = 0;
        f.pose(K.flop, 40);
        return t - d.landed > 0.36;
      },
    },
    {
      id: 'ball', name: 'Ball Up', cd: 5.0,
      desc: 'She rolls herself up into a ball of clay and bowls straight through the foe, bumping them twice; the second bump knocks them flying.',
      icon: ICON.ball,
      ai: { range: [80, 520], w: 1, ground: true },
      ground: true,
      start(f) { f.face(); f.d.hits = 0; Au().play('whoosh', 0.6); },
      update(f, t, dt, m) {
        const fx = f.pup.fx;
        fx.ball = t < 0.62 ? 1 : 0;
        f.pose(K.roll, 40);
        if (t < 0.62) {
          f.vx = U.damp(f.vx, f.facing * (t < 0.06 ? 300 : 1080), 12, dt);
          fx.roll = (fx.roll || 0) + (f.vx * dt) / 27;
          if (f.at(0.08)) f.hitbox({ ox: 26, oy: -28, hw: 44, hh: 34, life: 0.2, dmg: 11, kb: [220, -240], stun: 0.4, element: 'clay' });
          if (f.at(0.34)) f.hitbox({ ox: 26, oy: -28, hw: 46, hh: 36, life: 0.24, dmg: 17, kb: [480, -560], launch: true, heavy: true, stun: 0.5, element: 'clay' });
          if (Math.random() < dt * 20) splat(f.x, -4, 1, 120);
          return false;
        }
        if (f.at(0.62)) { ps(f).sq = -0.6; Au().play('pop', 0.5); }
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(K.idle, 20);
        return t >= 0.78;
      },
      cancel(f) { f.pup.fx.ball = 0; },
    },
    {
      id: 'lumpkin', name: 'Lumpkin', cd: 9.0,
      desc: 'She pinches off a little lump of herself and it pulls itself up into a tiny clay man, who waddles over to the foe, hugs them and pops: a hit that leaves clay stuck on them.',
      icon: ICON.lumpkin,
      ai: { range: [100, 900], w: 0.8 },
      start(f) { f.vx *= 0.2; f.face(); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(K.pinch, 30);
        if (f.at(0.22)) { m.addEnt(new Lumpkin(f)); Au().play('pop', 0.5); say(f.x + f.facing * 40, -100, 'pinch!', PINK, 20); }
        return t >= 0.42;
      },
    },
  ];

  // ---------------- basic combo: jab, cross, two-fisted smash ----------------
  const combo = [
    {
      dur: 0.27, cancel: 0.14, lunge: 110,
      keys: [[0, K.jab0], [0.07, K.jab1, U.ease.out], [0.16, K.jab1], [0.27, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 66, oy: -70, hw: 50, hh: 34, dmg: 10, kb: [170, -30], stun: 0.32 }],
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 120,
      keys: [[0, K.cross0], [0.09, K.cross1, U.ease.out], [0.2, K.cross1], [0.3, K.idle]],
      hits: [{ t: 0.09, life: 0.08, ox: 70, oy: -72, hw: 54, hh: 36, dmg: 12, kb: [200, -60], stun: 0.34 }],
    },
    {
      dur: 0.48, cancel: 0.32, lunge: 140,
      keys: [[0, K.smashA], [0.15, K.smashA], [0.21, K.smashB, U.ease.out], [0.38, K.smashB], [0.48, K.idle]],
      hits: [{ t: 0.2, life: 0.1, ox: 78, oy: -54, hw: 60, hh: 48, dmg: 20, kb: [320, -760], launch: true, heavy: true }],
      fx: (f) => { if (f.at(0.2)) { const J = f.pup.J; splat(J.hF.x + f.facing * 20, J.hF.y, 4, 240); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.8,
    keys: [[0, K.airA], [0.12, K.airA], [0.18, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.16, life: 0.12, ox: 46, oy: -24, hw: 58, hh: 48, dmg: 18, kb: [240, 160], stun: 0.4 }],
  };

  // ---------------- CPU: pile the clay on ----------------
  function think(ai, f, o, c) {
    const n = (o.claySt && o.claySt.n) || 0;
    if (n >= 1 && c.dist > 120 && c.dist < 620 && ai.ok(1) && Math.random() < 0.5) { ai.press('ab', 1); return true; }
    if (o.state === 'frozen' && o.encase === 'clay' && c.dist < 190 && ai.ok(0)) { ai.press('ab', 0); return true; }
    return false;
  }

  const introKeys = [[0, K.tuck], [0.5, K.tuck], [0.8, K.idle], [1.1, K.wave], [1.6, K.idle]];

  const PUTTY = {
    id: 'putty',
    name: 'PUTTY',
    title: 'The Plasticine',
    kanji: '粘',
    element: 'clay',
    elementRGB: PINK_RGB,
    ghostColor: 'rgb(242,122,166)',
    ghostA: 0.0001,
    bio: 'She was a lump of leftover clay at the bottom of an art-class tub: three colours squashed together by a kid who never cleaned up. Somewhere along the way she sat up. She has been flattened, stretched, dropped and sat on, and she always pops back into shape, a little more mixed up each time, and a little more sure of herself.',
    unlock: {
      hint: 'Win the GRAND FINAL of a HARD play-mode tournament after being knocked down to 10% health or less in that final. Get squashed flat, then pop back into shape.',
      tease: 'A lump of clay in an art tub, waiting for someone who can take a squashing...',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.level === 'hard' && !ev.chaos && !!ev.you && ev.winner === ev.you && !!ev.mine && ev.mine.low <= 0.1,
    },
    style: { color: BLUE, colorBack: shade(BLUE, 0.84), glowRGB: PINK_RGB, width: 6, bodyless: true, sil },
    colors: { main: '#e85f95', light: '#ffe6f0', dark: '#2a1830' },
    stats: { hp: 1100, speed: 590, jump: 1080, toughness: 0.88 },
    dash: { speed: 1450, dur: 0.18, cd: 0.55, air: 1 },
    ai: { range: [60, 240], abilityRate: 1.0, retreat: 0.2, dashRate: 0.9, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { mid: body },
    /** soft: heavy blows and launchers squash her flat instead (15% of it springs back) */
    onHurt(f, src, h, dmg) {
      if (f.hp <= 0) return;
      const G = ps(f);
      if (h.heavy || h.launch) {
        const back = Math.round(dmg * 0.15);
        f.hp = Math.min(f.maxHp, f.hp + back);
        G.sq = 1.35;
        if (Math.random() < 0.5) say(f.x, f.y - 160, 'SQUISH!', PINK, 24);
        splat(f.x, f.y - 50, 4, 260);
      } else G.sq = Math.max(G.sq, 0.35);
    },
    ambient(f, dt) {
      const G = ps(f), fx = f.pup.fx, m = f.m;
      f.dmgMult = KIT;
      if (m && !G.ent && m.addEnt && m.phase !== 'intro') { G.ent = new Stuck(f); m.addEnt(G.ent); }
      if (G.ent && G.ent.dead) G.ent = null;
      // squash when she lands, stretch when she leaves the ground
      if (f.onGround && !G.ground) G.sq = Math.max(G.sq, 0.55 + Math.min(0.6, Math.abs(f.vy || 0) / 2400));
      if (!f.onGround && G.ground && f.vy < -200) G.sq = -0.45;
      G.ground = f.onGround;
      // spring back (a little overshoot, clay is bouncy)
      G.sq = Math.abs(G.sq) < 0.01 ? 0 : G.sq * Math.exp(-dt * 7) - G.sq * 0.02;
      if (f.state !== 'ult' && f.state !== 'ultVictim') fx.fps = FPS;
      fx.sq = G.sq;
      // the face
      G.blink -= dt;
      if (G.blink < -0.13) G.blink = U.rand(1.6, 3.8);
      fx.lid = G.blink < 0 ? 1 : 0;
      const st = f.state;
      fx.mood = st === 'ko' ? 'ko' : st === 'victory' ? 'win' : SL.HITSTATES[st] ? 'hurt' : st === 'ability' || st === 'attack' ? 'grit' : st === 'block' || st === 'blockstun' ? 'ow' : null;
      fx.look = f.state === 'run' ? 0.6 : 0;
      if (st !== 'ability' || !f.ab || f.ab.id !== 'mallet') { if (st !== 'ult') fx.mallet = Math.max(0, (fx.mallet || 0) - dt * 6); }
      if (st !== 'ability' || !f.ab || f.ab.id !== 'ball') { if (!fx.introBall) fx.ball = 0; }
    },
    dashFx(f) { splat(f.x, f.y - 10, 1, 140); },
    jumpFx(f) { FX.dust(f.x, f.y, 4); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      const fx = f.pup.fx, G = ps(f);
      // a lump of clay sits up and pulls itself into shape
      fx.introBall = t < 0.55;
      fx.ball = t < 0.55 ? 1 : 0;
      fx.roll = 0;
      if (f.at(0.55)) { G.sq = -0.7; splat(f.x, -30, 6, 260); Au().play('pop', 0.6); }
      if (f.at(0.9)) G.sq = 0.5;
      if (f.at(1.1)) Au().play('chime', 0.4);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, Math.floor(t * 3) % 2 ? K.victory : K.wave);
      const G = ps(f);
      if (f.at(0.1) || f.at(0.8)) { G.sq = -0.5; }
      if (f.at(0.45) || f.at(1.15)) G.sq = 0.6;
    },
  };

  SL.Roster.push(PUTTY);
  SL.PuttyKit = { K, PAL, lump, sausage, splat, shade };
})();
