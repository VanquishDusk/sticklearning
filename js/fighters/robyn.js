/* =====================================================================
   ROBYN — The Trick Shot (bow and arrow)
   Headline act of a travelling fairground show. A bouncy, show-off
   ranged fighter: triple jump, cartwheels off hard landings, and a
   quiver full of ridiculous arrows. Fans of three, a point-blank shot
   that backflips her out of trouble, a grappling arrow up into the sky,
   arrow storms, and a Trick Shot pulled at random from the quiver:
   plunger, firecracker, net, or the arrow that splits into five.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const HALF = Math.PI / 2;
  const INK = SL.INK;
  const WINE = '214,72,120';
  /** balance: a flat damage multiplier on everything the kit does (tuned against the whole roster) */
  const KIT = 1.1;
  const GOLD = '255,206,96';
  const WOOD = '#a0683a', SHAFT = '#dcb47c', STRING = '#f6efe0', STEEL = '#cfd4dc', BRASS = '#e8b84a';
  const LEATHER = '#7a4a2a', HAIR = '#3a2219', CREAM = '#f6efe0';
  const ARROW_L = 60;
  const PARTY = ['255,111,177', '255,210,58', '74,227,255', '142,224,74', '255,138,58'];

  // ---------------- element ----------------
  SL.Elements.arrow = {
    rgb: GOLD, card: 'mote', sfx: 'hit',
    hit(x, y, p) {
      FX.sparks(x, y, Math.round(4 + 3 * p), GOLD, undefined, 0, 480);
      if (Math.random() < 0.6) feathers(x, y, 1);
    },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 50, life: 0.25, color: WINE, w: 4, flat: 0.35 }); },
    mote(x, y, vx, vy) { feathers(x, y, 1, vx * 0.4, vy * 0.4); },
  };

  // ---------------- poses ----------------
  // the bow arm points straight at the target; the draw hand comes back to the jaw
  const DRAW_A = HALF - Math.PI - 0.15, DRAW_B = Math.PI + 0.2;
  const K = {
    idle: P(0.06, -0.08, 0.35, 1.25, 0.25, 1.1, 0.42, -0.55, -0.36, -0.3),
    drawn: P(0.0, 0.05, HALF, 0, DRAW_A, DRAW_B, 0.5, -0.3, -0.5, -0.15),
    loose: P(0.04, 0.0, HALF, 0, DRAW_A - 0.3, 0.9, 0.5, -0.3, -0.5, -0.15),
    deep: P(-0.12, 0.1, HALF, 0, DRAW_A, DRAW_B, 0.75, -0.45, -0.6, -0.1),
    nock: P(0.05, -0.15, 0.6, 0.9, -2.6, 0.5, 0.42, -0.5, -0.36, -0.3),
    upAim: P(-0.1, -0.4, Math.PI - 0.05, 0, -0.1, 0.3, 0.45, -0.4, -0.4, -0.2),
    airShoot: P(0.2, 0.3, 0.55, 0, 0.55 - Math.PI - 0.15, DRAW_B, 1.1, -1.7, 0.35, -1.1),
    recoil: P(-0.45, 0.3, 2.3, 0.2, 2.1, 0.3, 0.9, -1.2, 0.2, -0.9),
    flip: P(0.2, 0, 1.2, 1.2, 1.0, 1.2, 1.5, -2.2, 1.2, -2.0),
    curtsy: P(0.5, 0.35, 1.0, 0.3, -0.8, 0.4, 0.25, -0.15, -0.7, 0.5),
    victory: P(-0.05, -0.3, 2.95, 0.15, 2.2, 0.7, 0.2, -0.2, -0.45, -0.6),
    cutin: P(0.0, 0.05, HALF, 0, DRAW_A, DRAW_B, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.05, -0.2, 2.6, 1.4, 2.5, 1.6, 0.4, -0.5, -0.4, -0.3),
    dash: P(0.6, -0.4, -0.9, 0.5, -1.2, 0.5, 1.0, -1.5, -0.7, -0.5),
    portrait: P(0.05, -0.05, 0.35, 1.3, -0.3, 2.3, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- arrows ----------------
  const FLETCH = { plain: '#e0483a', plunger: '#ffd23a', boom: '#e0483a', net: '#8ee04a', split: '#4ae3ff', rope: '#c99a5b', firework: '#ff6fb1', big: '#ffd23a', shaft: '#e0483a' };
  /** an arrow in local space: nock at 0,0, pointing along +x; the tip is at ARROW_L + 8 */
  function arrowShape(ctx, type, s, t) {
    const L = ARROW_L;
    const big = type === 'big';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // the fletching: two swept vanes
    ctx.fillStyle = FLETCH[type] || FLETCH.plain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5 * s;
    for (const sg of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(15 * s, 0); ctx.lineTo(6 * s, sg * 6.5 * s); ctx.lineTo(-2 * s, sg * 6.5 * s); ctx.lineTo(2 * s, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // the shaft
    for (const [w, c] of [[(big ? 6.5 : 4.2) * s, INK], [(big ? 3.8 : 2.2) * s, big ? BRASS : SHAFT]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo((L - 2) * s, 0); ctx.stroke();
    }
    ctx.lineWidth = 1.6 * s;
    ctx.strokeStyle = INK;
    switch (type) {
      case 'shaft': break;
      case 'plunger':
        // a red rubber cup, flat face forward
        ctx.fillStyle = '#e0483a';
        ctx.beginPath(); ctx.moveTo((L + 4) * s, -8 * s); ctx.quadraticCurveTo((L - 9) * s, 0, (L + 4) * s, 8 * s); ctx.closePath();
        ctx.fill(); ctx.stroke();
        break;
      case 'boom': {
        // a fat firecracker lashed behind the point, fuse fizzing
        ctx.fillStyle = '#e0483a';
        ctx.fillRect((L - 22) * s, -5 * s, 18 * s, 10 * s); ctx.strokeRect((L - 22) * s, -5 * s, 18 * s, 10 * s);
        ctx.fillStyle = '#ffd23a'; ctx.fillRect((L - 15) * s, -5 * s, 4 * s, 10 * s);
        ctx.beginPath(); ctx.moveTo((L - 4) * s, 0); ctx.quadraticCurveTo((L + 2) * s, -6 * s, (L + 6) * s, -3 * s); ctx.stroke();
        ctx.fillStyle = Math.sin((t || 0) * 50) > 0 ? '#ffd23a' : '#ff6a3d';
        ctx.beginPath(); ctx.arc((L + 6) * s, -3 * s, 2.6 * s, 0, TAU); ctx.fill();
        break;
      }
      case 'net':
        // a bundled net, tied off at the front
        ctx.fillStyle = '#b7bd96';
        ctx.beginPath(); ctx.arc((L + 1) * s, 0, 7.5 * s, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 1 * s;
        ctx.beginPath();
        for (let i = -1; i <= 1; i++) { ctx.moveTo((L - 5 + i * 3) * s, -6 * s); ctx.lineTo((L + 5 + i * 3) * s, 6 * s); ctx.moveTo((L - 5 + i * 3) * s, 6 * s); ctx.lineTo((L + 5 + i * 3) * s, -6 * s); }
        ctx.stroke();
        break;
      case 'split':
        // three little heads ready to fan out
        ctx.fillStyle = STEEL;
        for (const sg of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo((L + 2) * s, sg * 6 * s); ctx.lineTo((L - 6) * s, sg * 2 * s); ctx.lineTo((L - 6) * s, sg * 8.5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo((L + 8) * s, 0); ctx.lineTo((L - 3) * s, -4.5 * s); ctx.lineTo((L - 3) * s, 4.5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      case 'rope':
        // a three-pronged grapple
        for (const [w, c] of [[4 * s, INK], [2 * s, STEEL]]) {
          ctx.strokeStyle = c; ctx.lineWidth = w;
          ctx.beginPath();
          ctx.moveTo((L - 4) * s, 0); ctx.lineTo((L + 8) * s, 0);
          ctx.moveTo((L + 6) * s, 0); ctx.quadraticCurveTo((L + 4) * s, -9 * s, (L - 3) * s, -8 * s);
          ctx.moveTo((L + 6) * s, 0); ctx.quadraticCurveTo((L + 4) * s, 9 * s, (L - 3) * s, 8 * s);
          ctx.stroke();
        }
        break;
      case 'firework':
        // a striped rocket tube with a star on the nose
        ctx.fillStyle = '#4ae3ff';
        ctx.fillRect((L - 24) * s, -5.5 * s, 22 * s, 11 * s); ctx.strokeRect((L - 24) * s, -5.5 * s, 22 * s, 11 * s);
        ctx.fillStyle = '#ff6fb1';
        for (let i = 0; i < 3; i++) ctx.fillRect((L - 21 + i * 7) * s, -5.5 * s, 3 * s, 11 * s);
        ctx.fillStyle = '#ffd23a';
        ctx.beginPath();
        for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = (i % 2 ? 3.2 : 7.5) * s; ctx.lineTo((L + 4) * s + Math.cos(a) * r, Math.sin(a) * r); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      case 'big':
        ctx.fillStyle = STEEL;
        ctx.beginPath(); ctx.moveTo((L + 14) * s, 0); ctx.lineTo((L - 8) * s, -10 * s); ctx.lineTo((L - 3) * s, 0); ctx.lineTo((L - 8) * s, 10 * s); ctx.closePath();
        ctx.fill(); ctx.lineWidth = 2.2 * s; ctx.stroke();
        ctx.fillStyle = BRASS; ctx.fillRect((L - 12) * s, -3.5 * s, 6 * s, 7 * s);
        break;
      default:
        ctx.fillStyle = STEEL;
        ctx.beginPath(); ctx.moveTo((L + 8) * s, 0); ctx.lineTo((L - 4) * s, -5 * s); ctx.lineTo((L - 1) * s, 0); ctx.lineTo((L - 4) * s, 5 * s); ctx.closePath();
        ctx.fill(); ctx.stroke();
    }
  }
  /** draw an arrow at x,y along ang; tip: x,y is the point (else the nock) */
  function drawArrow(ctx, x, y, ang, sc, type, tip, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    if (Math.cos(ang) < 0) ctx.scale(1, -1);
    if (tip) ctx.translate(-(ARROW_L + 8) * sc, 0);
    arrowShape(ctx, type, sc, t);
    ctx.restore();
  }

  // ---------------- the bow ----------------
  function drawBow(ctx, pup, J, alpha) {
    const fx = pup.fx;
    if (fx.bow === false) return;
    const s = J.s * (fx.bowS || 1);
    const e = J.eF, h = J.hF;
    const a = Math.atan2(h.y - e.y, h.x - e.x), ca = Math.cos(a), sa = Math.sin(a);
    const px = -sa, py = ca;
    const k = U.clamp(fx.draw || 0, 0, 1);
    const L = 37 * s, bk = (5 + 9 * k) * s;
    const t1x = h.x + px * L - ca * bk, t1y = h.y + py * L - sa * bk;
    const t2x = h.x - px * L - ca * bk, t2y = h.y - py * L - sa * bk;
    // where the string is pulled to
    let nx = (t1x + t2x) / 2, ny = (t1y + t2y) / 2;
    if (k > 0) { nx = U.lerp(nx, J.hB.x, k); ny = U.lerp(ny, J.hB.y, k); }
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // the string
    for (const [w, c] of [[2.8 * s, INK], [1.2 * s, STRING]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(t1x, t1y); ctx.lineTo(nx, ny); ctx.lineTo(t2x, t2y); ctx.stroke();
    }
    // a nocked arrow, from the string through the grip
    if (fx.nock) {
      let aa = Math.atan2(h.y - ny, h.x - nx);
      if (Math.hypot(h.x - nx, h.y - ny) < 6 * s) aa = a;
      drawArrow(ctx, nx, ny, aa, s, fx.nock, false, pup.t);
    }
    // the limbs: a recurve, bowing out toward the target, tips curling forward
    const limb = (sg) => {
      const tx = sg > 0 ? t1x : t2x, ty = sg > 0 ? t1y : t2y;
      ctx.beginPath();
      ctx.moveTo(h.x, h.y);
      ctx.quadraticCurveTo(h.x + px * sg * L * 0.62 + ca * 7 * s, h.y + py * sg * L * 0.62 + sa * 7 * s, tx, ty);
      ctx.lineTo(tx + ca * 5 * s + px * sg * 2 * s, ty + sa * 5 * s + py * sg * 2 * s);
    };
    for (const [w, c] of [[6.6 * s, INK], [3.8 * s, WOOD]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      limb(1); ctx.stroke();
      limb(-1); ctx.stroke();
    }
    // the grip
    ctx.fillStyle = BRASS; ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s;
    ctx.beginPath(); ctx.arc(h.x, h.y, 3.4 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  /** a leather quiver, local +y down its length; full: arrows poking out the top */
  function quiverShape(ctx, s, full) {
    if (full) {
      const cols = ['#e0483a', '#ffd23a', '#4ae3ff', '#ff6fb1'];
      for (let i = 0; i < 4; i++) {
        const x = (-4.5 + i * 3) * s, y = (-28 - (i % 2) * 4) * s;
        ctx.strokeStyle = INK; ctx.lineWidth = 3.2 * s;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, -14 * s); ctx.stroke();
        ctx.fillStyle = cols[i]; ctx.lineWidth = 1.2 * s;
        ctx.beginPath(); ctx.moveTo(x, y - 2 * s); ctx.lineTo(x - 3.2 * s, y + 6 * s); ctx.lineTo(x, y + 9 * s); ctx.lineTo(x + 3.2 * s, y + 6 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    ctx.fillStyle = LEATHER; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(-7.5 * s, -16 * s); ctx.lineTo(7.5 * s, -16 * s); ctx.lineTo(6 * s, 18 * s); ctx.quadraticCurveTo(0, 22 * s, -6 * s, 18 * s); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = BRASS;
    ctx.fillRect(-7.5 * s, -16 * s, 15 * s, 4 * s); ctx.strokeRect(-7.5 * s, -16 * s, 15 * s, 4 * s);
    ctx.fillRect(-6.5 * s, 8 * s, 13 * s, 3 * s);
  }
  /** her back: the quiver over one shoulder, and a big bun with a feather tucked in */
  function back(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx, t = pup.t;
    const bx = -J.fw.x, by = -J.fw.y, ux = J.up.x, uy = J.up.y;
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (fx.quiver !== false) {
      const tx = U.lerp(J.hip.x, J.neck.x, 0.62) + bx * 9 * s, ty = U.lerp(J.hip.y, J.neck.y, 0.62) + by * 9 * s;
      const ang = Math.atan2(J.neck.y - J.hip.y, J.neck.x - J.hip.x) + HALF + J.facing * 0.5;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(ang);
      quiverShape(ctx, s, true);
      ctx.restore();
    }
    // the feather sweeps up and back out of the bun
    const cx = J.head.x + bx * 7 * s + ux * 6.5 * s, cy = J.head.y + by * 7 * s + uy * 6.5 * s;
    const sw = Math.sin(t * 3.1) * 0.08 + (fx.lean || 0);
    const dx0 = bx * 0.75 + ux * 0.66, dy0 = by * 0.75 + uy * 0.66;
    const dx = dx0 * Math.cos(sw) - dy0 * Math.sin(sw), dy = dx0 * Math.sin(sw) + dy0 * Math.cos(sw);
    const FL = 30 * s, ex = cx + dx * FL, ey = cy + dy * FL, nx = -dy, ny = dx;
    ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + dx * FL * 0.5 + nx * 7 * s, cy + dy * FL * 0.5 + ny * 7 * s, ex, ey);
    ctx.quadraticCurveTo(cx + dx * FL * 0.5 - nx * 4 * s, cy + dy * FL * 0.5 - ny * 4 * s, cx, cy);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // a wine band near the tip, and the quill
    ctx.strokeStyle = 'rgb(' + WINE + ')'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(cx + dx * FL * 0.72 + nx * 3.5 * s, cy + dy * FL * 0.72 + ny * 3.5 * s); ctx.lineTo(cx + dx * FL * 0.78 - nx * 1.5 * s, cy + dy * FL * 0.78 - ny * 1.5 * s); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx * FL * 0.9, cy + dy * FL * 0.9); ctx.stroke();
    // the bun
    ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * s;
    ctx.beginPath(); ctx.arc(cx, cy, 6.8 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.arc(cx, cy, 3.6 * s, 0.5, 4.2); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  /** a blindfold, for the trick shot to end all trick shots */
  function blindfold(ctx, pup, J, alpha) {
    if (!pup.fx.blind) return;
    const s = J.s, t = pup.t, fx0 = J.fw.x, fy0 = J.fw.y, ux = J.up.x, uy = J.up.y, H = 10.5 * s;
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    const ax = J.head.x - fx0 * H + ux * 1 * s, ay = J.head.y - fy0 * H + uy * 1 * s;
    const bx = J.head.x + fx0 * H + ux * 2 * s, by = J.head.y + fy0 * H + uy * 2 * s;
    for (let i = 0; i < 2; i++) {
      const sw = Math.sin(t * 10 + i * 2) * 0.3, L = (i ? 11 : 14) * s;
      const dx = -fx0 * Math.cos(0.5 + i * 0.4 + sw) - ux * Math.sin(0.5 + i * 0.4 + sw), dy = -fy0 * Math.cos(0.5 + i * 0.4 + sw) - uy * Math.sin(0.5 + i * 0.4 + sw);
      for (const [w, c] of [[4.4 * s, INK], [2.4 * s, '#1c1b1f']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + dx * L, ay + dy * L); ctx.stroke(); }
    }
    for (const [w, c] of [[6.4 * s, INK], [4.2 * s, '#2a2830']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(J.head.x + ux * 3 * s, J.head.y + uy * 3 * s, bx, by); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /** world position + angle at the bow: the arrow leaves from here */
  function muzzle(f, len) {
    const J = f.pup.J, e = J.eF, h = J.hF;
    const a = Math.atan2(h.y - e.y, h.x - e.x);
    return { x: h.x + Math.cos(a) * len, y: h.y + Math.sin(a) * len, a };
  }
  /** aim angle (+ = up) from the shoulder to a point, as an arm angle */
  function aimArm(f, tx, ty) {
    const J = f.pup.J;
    const dx = Math.max(40, Math.abs(tx - J.sh.x)), dy = J.sh.y - ty;
    return HALF + U.clamp(Math.atan2(dy, dx), -1.25, 1.25);
  }
  const AIM = new Array(14).fill(0);
  /** the bow arm on the target, the string hand anywhere from just-loosed (k 0) to full draw (k 1) */
  function bowPose(f, base, k, aim) {
    const p = SL.copyPose(AIM, base);
    let a = aim;
    if (a === undefined) { const c = f.opp.center(); a = aimArm(f, c.x, c.y); }
    p[2] = a; p[3] = 0;
    p[4] = a - Math.PI - 0.15 - 0.3 * (1 - k);
    p[5] = 0.9 + (DRAW_B - 0.9) * k;
    return p;
  }
  /** a rapid-fire draw cycle: returns the draw amount and whether an arrow goes this frame */
  function cycle(f, t, t0, per, n) {
    if (t < t0) return { k: Math.min(1, t / t0), shot: false, i: -1 };
    const i = Math.floor((t - t0) / per), ph = ((t - t0) % per) / per;
    const shot = i < n && f.d.n <= i;
    if (shot) f.d.n = i + 1;
    return { k: i >= n - 1 && ph > 0.3 ? 0 : (ph < 0.3 ? 0 : Math.min(1, (ph - 0.3) / 0.5)), shot, i };
  }

  // ---------------- FX helpers ----------------
  function feathers(x, y, n, vx, vy) {
    for (let i = 0; i < n; i++) FX.add({ type: 'feather', x: x + U.rand(-6, 6), y: y + U.rand(-6, 6), vx: (vx || 0) + U.rand(-90, 90), vy: (vy || 0) + U.rand(-160, -40), ay: 220, drag: 2.4, rot: Math.random() * 6, seed: Math.random() * 9, life: U.rand(0.7, 1.2), size: U.rand(5, 8), fill: CREAM, color: Math.random() < 0.5 ? WINE : '224,72,58', add: false });
  }
  function splinters(x, y, n) {
    for (let i = 0; i < n; i++) FX.add({ type: 'petal', x, y, vx: U.rand(-220, 220), vy: -U.rand(80, 360), ay: 900, drag: 1.2, life: U.rand(0.4, 0.8), size: U.rand(2, 4), rot: Math.random() * 6, vr: U.rand(-14, 14), color: Math.random() < 0.6 ? '220,180,124' : '160,104,58', add: false });
  }
  function puff(x, y, n, sz) {
    for (let i = 0; i < n; i++) FX.add({ type: 'smoke', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-60, 60), vy: U.rand(-90, -20), drag: 2, life: U.rand(0.5, 0.9), size: sz || 10, size1: (sz || 10) * 2.6, color: '160,150,146', add: false, alpha: 0.5, layer: 1 });
  }
  /** the snap of the string: a ripple at the bow and a hiss of air */
  function release(f, mz, big) {
    FX.add({ type: 'line', x: mz.x, y: mz.y, rot: mz.a, len: big ? 70 : 40, life: 0.08, size: big ? 4 : 2.5, color: '255,250,230', add: false });
    if (big) FX.ring(mz.x, mz.y, { r0: 6, r1: 50, life: 0.18, color: GOLD, w: 4 });
    Au().play('twang', big ? 1.2 : 0.75);
  }

  /** an arrow stuck in the floor, tip buried, for a little while */
  const STUCK = [];
  class Stuck {
    constructor(x, a, type, sc) { this.kind = 'fx'; this.layer = 'back'; this.x = x; this.a = a; this.type = type === 'split' ? 'plain' : type; this.sc = sc || 1; this.t = 0; this.life = 2.4; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      ctx.save();
      ctx.beginPath(); ctx.rect(this.x - 140, -300, 280, 300); ctx.clip();
      ctx.globalAlpha = Math.min(1, (this.life - this.t) * 3);
      drawArrow(ctx, this.x + Math.cos(this.a) * 10, 10, this.a, this.sc, this.type, true, this.t);
      ctx.restore();
    }
  }
  function stick(m, x, a, type, sc) {
    // flat skimmers skid away; anything coming down steeply sticks in
    if (Math.abs(Math.sin(a)) < 0.25) { FX.sparks(x, -2, 3, GOLD, -HALF, 1.2, 260); return; }
    const s = m.addEnt(new Stuck(x, a, type, sc));
    STUCK.push(s);
    while (STUCK.length > 14) STUCK.shift().dead = true;
    splinters(x, -2, 2);
  }

  // ---------------- projectiles ----------------
  /** a plain arrow: fast, a gentle drop, sticks in the floor when it misses */
  function arrow(f, x, y, a, o) {
    const sp = (o && o.speed) || 1500;
    return f.proj(Object.assign({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 9, life: 0.9, gravity: 320, dmg: 8, kb: [90, -30], stun: 0.2, clashable: false, element: 'arrow', kbDir: U.sign(Math.cos(a)) || f.facing, type: 'plain', sc: 1,
      render(ctx, p) { drawArrow(ctx, p.x, p.y, Math.atan2(p.vy, p.vx), p.sc, p.type, true, p.t); },
      onDie(p, m, why) { if (why === 'ground') stick(m, p.x, Math.atan2(p.vy, p.vx), p.type, p.sc); },
    }, o || {}));
  }
  function shoot(f, len, o, big) {
    const mz = muzzle(f, len);
    arrow(f, mz.x, mz.y, mz.a, o);
    release(f, mz, big);
    return mz;
  }
  /** a burst of colour: hurts the foe only, launches */
  function pop(f, m, x, y, r, dmg) {
    m.addHitbox({ owner: f, x, y, hw: r, hh: r * 0.85, life: 0.08, dmg, kb: [420, -640], launch: true, kbDir: 'away', element: 'arrow', heavy: true, clash: false });
    for (let i = 0; i < 46; i++) {
      const a = Math.random() * TAU, sp = U.rand(200, 760) * (r / 110);
      FX.add({ type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 2.2, ay: 260, life: U.rand(0.5, 0.9), size: 3, color: U.pick(PARTY), len: 1.6 });
    }
    for (let i = 0; i < 8; i++) FX.add({ type: 'star', x: x + U.rand(-r, r) * 0.6, y: y + U.rand(-r, r) * 0.6, size: U.rand(14, 26), life: U.rand(0.3, 0.5), color: U.pick(PARTY), rot: Math.random() * 6, add: false });
    FX.ring(x, y, { r0: 10, r1: r * 1.6, life: 0.3, color: U.pick(PARTY), w: 7 });
    FX.ring(x, y, { r0: 10, r1: r * 1.2, life: 0.25, color: '255,255,255', w: 4 });
    puff(x, y, 5, r * 0.18);
    if (y > -40) FX.decal(x, 0, r * 0.7, 'scorch', 5);
    m.cam.shake(6 + r * 0.06);
    Au().play('boom', 0.5 + r / 320);
    Au().play('snap', 0.6);
  }
  /** a firework arrow: homes in, fizzing, and bursts */
  function firework(f, x, y, a) {
    return f.proj({
      x, y, vx: Math.cos(a) * 780, vy: Math.sin(a) * 780, r: 14, life: 2.2, dmg: 6, stun: 0.2, element: 'arrow', groundDie: true, homing: 1.5, target: f.opp, type: 'firework',
      onUpdate(p) {
        const sp = Math.hypot(p.vx, p.vy) || 1;
        if (sp < 1400) { p.vx *= 1.02; p.vy *= 1.02; }
        const bx = p.x - (p.vx / sp) * 60, by = p.y - (p.vy / sp) * 60;
        FX.add({ type: 'spark', x: bx, y: by, vx: U.rand(-120, 120) - p.vx * 0.2, vy: U.rand(-120, 120) - p.vy * 0.2, drag: 3, life: 0.3, size: 2.6, color: U.pick(PARTY), len: 1.2 });
        if (Math.random() < 0.5) FX.add({ type: 'smoke', x: bx, y: by, vx: U.rand(-20, 20), vy: U.rand(-20, 20), drag: 2, life: 0.5, size: 6, size1: 16, color: '190,184,190', add: false, alpha: 0.4, layer: 0 });
      },
      render(ctx, p) { drawArrow(ctx, p.x, p.y, Math.atan2(p.vy, p.vx), 1.1, 'firework', true, p.t); },
      onDie(p, m) { pop(p.owner, m, p.x, Math.min(p.y, -20), 112, 40); },
    });
  }

  /** a firecracker stuck on the foe (or the floor): a string of pops and a bang */
  class Cracker {
    constructor(f, tgt, x, y) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.tgt = tgt; this.x = x; this.y = y; this.ox = tgt ? x - tgt.x : 0; this.oy = tgt ? y - tgt.y : 0; this.t = 0; this.n = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt;
      if (this.tgt) { this.x = this.tgt.x + this.ox * 0.6; this.y = Math.min(-16, this.tgt.y + this.oy); }
      if (Math.random() < 0.7) FX.add({ type: 'spark', x: this.x, y: this.y - 8, vx: U.rand(-160, 160), vy: U.rand(-260, -60), drag: 3, life: 0.2, size: 2, color: '255,214,80', len: 1 });
      if (this.t > 0.22 + this.n * 0.11) {
        this.n++;
        const last = this.n >= 6;
        m.addHitbox({ owner: this.f, x: this.x, y: this.y, hw: last ? 72 : 48, hh: last ? 64 : 50, life: 0.05, dmg: last ? 18 : 6, kb: last ? [380, -560] : [50, -40], launch: last, stun: 0.32, kbDir: 'away', element: 'arrow', heavy: last, clash: false });
        FX.sparks(this.x, this.y, last ? 18 : 7, U.pick(PARTY), undefined, 0, last ? 620 : 380);
        FX.add({ type: 'star', x: this.x + U.rand(-14, 14), y: this.y + U.rand(-14, 14), size: last ? 40 : 18, life: 0.12, color: '255,226,120', rot: Math.random() * 6, add: false });
        puff(this.x, this.y, last ? 5 : 1, last ? 14 : 7);
        m.cam.shake(last ? 9 : 2.5);
        Au().play(last ? 'boom' : 'snap', last ? 0.7 : 0.9);
        if (last) this.dead = true;
      }
    }
    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(-0.6);
      ctx.fillStyle = '#e0483a'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.fillRect(-5, -10, 10, 20); ctx.strokeRect(-5, -10, 10, 20);
      ctx.fillStyle = '#ffd23a'; ctx.fillRect(-5, -3, 10, 4);
      ctx.restore();
    }
  }
  /** a net thrown over the foe: tangled until they shake it off (or get hit out of it) */
  class Netted {
    constructor(o) { this.kind = 'fx'; this.layer = 'front'; this.o = o; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 1.25 || (this.t > 0.1 && this.o.state !== 'hurt')) { this.dead = true; FX.debris(this.o.x, this.o.y - 60, 6, '183,189,150'); } }
    draw(ctx) {
      const o = this.o, x = o.x, y = o.y - 62, w = 50, h = 66;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(this.t * 14) * 0.04);
      ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      const grid = () => {
        ctx.beginPath();
        for (let i = -3; i <= 3; i++) {
          ctx.moveTo(-w + (i + 3) * (w / 3), -h); ctx.quadraticCurveTo(i * 4, 0, -w + (i + 3) * (w / 3) + 6, h);
          ctx.moveTo(-w, -h + (i + 3) * (h / 3)); ctx.quadraticCurveTo(0, i * 4 + 6, w, -h + (i + 3) * (h / 3) + 4);
        }
        ctx.stroke();
      };
      grid();
      ctx.strokeStyle = '#d9dcbf'; ctx.lineWidth = 1.4;
      grid();
      ctx.fillStyle = '#7a7f6a';
      for (const [cx, cy] of [[-w, -h], [w, -h], [-w + 6, h], [w + 4, h + 4]]) { ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  }
  /** the plunger's rope: a short-lived line from the bow to whatever it stuck to */
  class Tether {
    constructor(f, tgt, life) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.tgt = tgt; this.t = 0; this.life = life || 0.35; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const h = this.f.pup.J.hF, c = this.tgt.center();
      ctx.globalAlpha = 1 - this.t / this.life;
      ctx.lineCap = 'round';
      for (const [w, col] of [[4.5, INK], [2.2, '#e8d6a8']]) {
        ctx.strokeStyle = col; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.quadraticCurveTo((h.x + c.x) / 2, (h.y + c.y) / 2 + 20 * (1 - this.t / this.life), c.x, c.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  /** the grapple: an arrow and its rope zipping up into the sky */
  class Rope {
    constructor(f, life) { this.kind = 'fx'; this.layer = 'back'; this.f = f; const J = f.pup.J; this.ax = J.hF.x; this.ay = J.hF.y; this.t = 0; this.life = life; this.dead = false; }
    update(dt) { this.t += dt; this.ay = Math.max(-1500, this.ay - 3400 * dt); if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const h = this.f.pup.J.hF;
      ctx.globalAlpha = Math.min(1, (this.life - this.t) * 5);
      ctx.lineCap = 'round';
      for (const [w, col] of [[4.5, INK], [2.2, '#e8d6a8']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(this.ax, this.ay); ctx.stroke(); }
      drawArrow(ctx, this.ax, this.ay, -HALF, 1, 'rope', true);
      ctx.globalAlpha = 1;
    }
  }
  function plunger(f, x, y, a) {
    return arrow(f, x, y, a, {
      type: 'plunger', speed: 1250, gravity: 240, life: 1.1, r: 12, dmg: 16, kb: [-640, -200], stun: 0.62,
      onHit(p, o, res, m) {
        if (res !== 'hit') return;
        m.addEnt(new Tether(p.owner, o, 0.4));
        Au().play('boing', 0.8);
        Au().play('thunk', 0.8);
        FX.text(o.x, o.y - 150, 'GOTCHA!', '#ffd23a', 30);
      },
      onDie(p, m, why) { if (why === 'ground') { stick(m, p.x, Math.atan2(p.vy, p.vx), 'plunger', 1); Au().play('boing', 0.5); } },
    });
  }
  function cracker(f, x, y, a) {
    return arrow(f, x, y, a, {
      type: 'boom', speed: 1200, gravity: 300, life: 1.2, r: 11, dmg: 8, stun: 0.3,
      onHit(p, o, res, m) { m.addEnt(new Cracker(p.owner, res === 'hit' ? o : null, p.x, p.y)); },
      onDie(p, m, why) { if (why === 'ground') m.addEnt(new Cracker(p.owner, null, p.x, -10)); },
    });
  }
  function netArrow(f, x, y, a) {
    const o = f.opp;
    return arrow(f, x, y, a, {
      type: 'net', speed: 1050, gravity: 500, life: 1.2, r: 12, dmg: 14, kb: [40, -20], stun: 1.05,
      onUpdate(p) {
        // it bursts open into a net on the way
        if (!p.open && (p.t > 0.16 || Math.abs(o.x - p.x) < 220)) {
          p.open = true; p.r = 46; p.gravity = 260; p.vx *= 0.8; p.vy *= 0.6;
          FX.ring(p.x, p.y, { r0: 6, r1: 60, life: 0.2, color: '217,220,191', w: 4 });
          Au().play('whoosh', 0.6);
        }
      },
      render(ctx, p) {
        if (!p.open) { drawArrow(ctx, p.x, p.y, Math.atan2(p.vy, p.vx), 1, 'net', true); return; }
        const k = Math.min(1, (p.t - 0.16) * 8 + 0.4), w = 46 * k;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.sin(p.t * 12) * 0.2);
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = -2; i <= 2; i++) { ctx.moveTo(i * w / 2.2, -w); ctx.lineTo(i * w / 2.2, w); ctx.moveTo(-w, i * w / 2.2); ctx.lineTo(w, i * w / 2.2); }
        ctx.stroke();
        ctx.strokeStyle = '#d9dcbf'; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.fillStyle = '#7a7f6a';
        for (const [cx, cy] of [[-w, -w], [w, -w], [-w, w], [w, w]]) { ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU); ctx.fill(); }
        ctx.restore();
      },
      onHit(p, o, res, m) {
        if (res !== 'hit') return;
        m.addEnt(new Netted(o));
        FX.text(o.x, o.y - 150, 'NETTED!', '#e8ecc8', 32);
        Au().play('thunk', 0.7);
      },
      onDie(p, m, why) { if (why === 'ground') FX.debris(p.x, -6, 6, '183,189,150'); },
    });
  }
  function splitter(f, x, y, a) {
    return arrow(f, x, y, a, {
      type: 'split', speed: 1350, gravity: 200, life: 1, r: 11, dmg: 20, kb: [220, -160], stun: 0.4,
      onUpdate(p, dt, m) {
        if (p.t > 0.15 && !p.split) {
          p.split = true;
          const h = Math.atan2(p.vy, p.vx);
          for (let i = 0; i < 5; i++) arrow(p.owner, p.x, p.y, h + (i - 2) * 0.11, { dmg: 10, kb: [120, -60], stun: 0.3, speed: 1450 });
          FX.add({ type: 'star', x: p.x, y: p.y, size: 30, life: 0.12, color: '74,227,255', rot: Math.random() * 6, add: false });
          FX.sparks(p.x, p.y, 8, '74,227,255');
          Au().play('snap', 0.8);
          p.die(m, 'split');
        }
      },
    });
  }

  // ---------------- icons ----------------
  const ICON = (type, sc, x, y, a) => function (ctx, s) {
    ctx.save();
    ctx.translate((x || 0) * s, (y || 0) * s);
    ctx.rotate(a || 0);
    ctx.translate(-34 * s * (sc || 0.013), 0);
    arrowShape(ctx, type, s * (sc || 0.013), 0);
    ctx.restore();
  };
  function iconBow(ctx, s, x, y, sc) {
    const k = s * sc;
    ctx.save();
    ctx.translate(x * s, y * s);
    ctx.lineCap = 'round';
    for (const [w, c] of [[2.2 * k, INK], [1 * k, STRING]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-6 * k, -34 * k); ctx.lineTo(-6 * k, 34 * k); ctx.stroke(); }
    for (const [w, c] of [[6 * k, INK], [3.4 * k, WOOD]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(-6 * k, -34 * k); ctx.quadraticCurveTo(14 * k, -20 * k, 8 * k, 0); ctx.quadraticCurveTo(14 * k, 20 * k, -6 * k, 34 * k); ctx.stroke();
    }
    ctx.restore();
  }
  const ICONS = {
    tap(ctx, s) { for (let i = -1; i <= 1; i++) ICON('plain', 0.011, 0.02, i * 0.03, -0.35 + i * 0.28)(ctx, s); },
    boom(ctx, s) { iconBow(ctx, s, -0.12, 0, 0.011); ICON('plain', 0.012, 0.05, 0)(ctx, s); },
    rjump(ctx, s) { ICON('rope', 0.011, -0.18, 0, -HALF)(ctx, s); ICON('firework', 0.009, 0.18, 0.1, 0.9)(ctx, s); },
    mini(ctx, s) { for (let i = 0; i < 4; i++) ICON('plain', 0.008, -0.05 + (i % 2) * 0.1, -0.27 + i * 0.18, 0)(ctx, s); },
    lucky(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.strokeRect(-0.32 * s, -0.32 * s, 0.64 * s, 0.64 * s);
      ctx.font = '900 ' + Math.round(0.55 * s) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 0.03 * s);
      ctx.textBaseline = 'alphabetic';
    },
    bullseye(ctx, s) {
      const cols = ['#f6f2ea', '#1c1b1f', '#3d8fe0', '#e0483a', '#ffd23a'];
      for (let i = 0; i < 5; i++) { ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(0, 0, (0.42 - i * 0.08) * s, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.02 * s; ctx.stroke(); }
      ICON('shaft', 0.009, -0.2, -0.12, 0.35)(ctx, s);
    },
  };

  // ---------------- abilities ----------------
  const TRICK = ['plunger', 'boom', 'net', 'split'];
  const TRICK_NAME = { plunger: 'PLUNGER ARROW!', boom: 'FIRECRACKER ARROW!', net: 'NET ARROW!', split: 'SPLIT ARROW!' };

  const abilities = [
    {
      id: 'tap', name: 'Triple Nock', cd: 3,
      desc: 'Spring into the air and loose three fans of three arrows at the foe, hanging on every shot.',
      icon: ICONS.tap,
      ai: { range: [120, 900], w: 1.2 },
      start(f) {
        f.vx = -f.facing * 120;
        f.vy = f.onGround ? -720 : -300;
        f.onGround = false;
        f.grav = 0.6;
        f.d.n = 0;
        f.flipT = 0.38;
        Au().play('whoosh', 0.6);
      },
      update(f, t, dt) {
        f.face();
        if (t > 0.18) f.grav = 0.12;
        const cy = cycle(f, t, 0.18, 0.18, 3);
        f.pose(bowPose(f, K.drawn, cy.k), 40);
        f.pup.fx.draw = cy.k;
        f.pup.fx.nock = cy.k > 0.2 ? 'plain' : null;
        if (cy.shot) {
          const mz = muzzle(f, 12);
          for (let i = -1; i <= 1; i++) arrow(f, mz.x, mz.y, mz.a + i * 0.065, { dmg: 9, stun: 0.24 });
          release(f, mz, false);
          f.vy = Math.min(f.vy, 0) - 60;
        }
        if (t >= 0.8 || (f.onGround && t > 0.3)) { f.grav = 1; return true; }
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'boom', name: 'Point Blank', cd: 4.5,
      desc: 'A full-strength shot from arm\'s length: three arrows at once, and a string snap that backflips her clean across the arena.',
      icon: ICONS.boom,
      ai: { range: [0, 320], w: 1.4 },
      start(f) { f.vx = 0; f.pup.fx.nock = 'big'; Au().play('creak', 0.6); },
      update(f, t, dt, m) {
        if (t < 0.2) { f.pose(bowPose(f, K.deep, 1), 30); f.pup.fx.draw = Math.min(1, t * 7); f.pup.fx.nock = 'big'; return false; }
        if (f.at(0.2)) {
          const mz = muzzle(f, 20);
          for (let i = -1; i <= 1; i++) arrow(f, mz.x, mz.y, mz.a + i * 0.09, { dmg: 10, life: 0.32, kb: [300, -200], stun: 0.3, r: 12, speed: 1800 });
          f.hitbox({ ox: 70, oy: -70, hw: 60, hh: 46, life: 0.06, dmg: 18, kb: [520, -480], launch: true, clash: false });
          release(f, mz, true);
          FX.sparks(mz.x, mz.y, 12, GOLD, mz.a, 0.5, 800);
          feathers(mz.x, mz.y, 3);
          m.cam.shake(9);
          m.cam.zoomPunch(0.04);
          Au().play('thunk', 1);
          // the string snaps her backwards into a flip
          f.vx = -f.facing * 760;
          f.vy = -560;
          f.onGround = false;
          f.flipT = 0;
          f.pup.fx.nock = null;
          f.pup.fx.draw = 0;
        }
        f.pose(K.recoil, 18);
        if (t >= 0.62 || (f.onGround && t > 0.35)) return true;
        return false;
      },
    },
    {
      id: 'rjump', name: 'Skyhook', cd: 6.5,
      desc: 'Fire a grappling arrow into the sky and get yanked up after it, then send a homing firework arrow down at the foe.',
      icon: ICONS.rjump,
      ai: { range: [150, 1200], w: 1.0, ground: true },
      ground: true,
      start(f) { f.vx = 0; f.pup.fx.nock = 'rope'; Au().play('creak', 0.4); },
      update(f, t, dt, m) {
        if (t < 0.16) { const k = Math.min(1, t * 8); f.pose(bowPose(f, K.upAim, k, Math.PI - 0.05), 30); f.pup.fx.draw = k; f.pup.fx.nock = 'rope'; return false; }
        if (f.at(0.16)) {
          m.addEnt(new Rope(f, 0.55));
          f.hitbox({ ox: 10, oy: -60, hw: 64, hh: 64, life: 0.08, dmg: 16, kb: [420, -640], launch: true, kbDir: 'away', clash: false });
          FX.dust(f.x, 0, 10);
          FX.ring(f.x, -6, { r0: 10, r1: 90, life: 0.25, color: WINE, w: 5, flat: 0.35 });
          f.vy = -1550;
          f.vx = f.facing * 120;
          f.onGround = false;
          f.inv = 0.2;
          f.pup.fx.nock = null;
          f.pup.fx.draw = 0;
          Au().play('twang', 1.1);
          Au().play('whoosh', 0.9);
        }
        if (t < 0.55) { f.pose(K.flip, 16); f.grav = 1; return false; }
        f.grav = 0.12;
        f.vy *= 0.9;
        f.face();
        const k = U.clamp((t - 0.55) / 0.15, 0, 1);
        f.pose(bowPose(f, K.drawn, t < 0.7 ? k : 0), 40);
        f.pup.fx.draw = t < 0.7 ? k : 0;
        f.pup.fx.nock = t < 0.7 ? 'firework' : null;
        if (f.at(0.7)) {
          const mz = muzzle(f, 20);
          firework(f, mz.x, mz.y, mz.a);
          release(f, mz, true);
          puff(mz.x, mz.y, 4, 8);
          f.vx = -Math.cos(mz.a) * 300;
          f.vy = -Math.sin(mz.a) * 300 - 100;
          Au().play('rocket', 0.8);
        }
        if (t >= 0.95) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'mini', name: 'Arrow Storm', cd: 8,
      desc: 'Loose a handful of arrows high into the sky, then rapid-fire straight at the foe while they rain down on top of them.',
      icon: ICONS.mini,
      ai: { range: [150, 800], w: 0.9, ground: true, gb: true, cond: (f, o, d, dy) => Math.abs(dy) < 200 },
      ground: true,
      start(f) { f.vx = 0; f.d.n = 0; f.d.up = 0; Au().play('charge', 0.3); },
      update(f, t, dt, m) {
        const o = f.opp;
        f.face();
        if (t < 0.4) {
          // five up into the sky, to come down on them a second later
          f.pose(bowPose(f, K.drawn, 1, 2.55), 40);
          f.pup.fx.draw = 1;
          f.pup.fx.nock = 'plain';
          if (t > 0.06 + f.d.up * 0.07 && f.d.up < 5) {
            f.d.up++;
            const mz = muzzle(f, 12), T = 1.3, g = 2200;
            const lead = o.x + o.vx * 0.3 + U.rand(-60, 60);
            arrow(f, mz.x, mz.y, 0, { vx: (lead - mz.x) / T, vy: -(g * T) / 2 - (mz.y - (o.y - 60)) / T, gravity: g, life: 2, dmg: 9, stun: 0.25, kbDir: f.facing });
            release(f, { x: mz.x, y: mz.y, a: -HALF }, false);
          }
          return false;
        }
        if (t < 1.5) {
          const cy = cycle(f, t, 0.4, 0.07, 16);
          f.pose(bowPose(f, K.drawn, 0.5 + cy.k * 0.5), 40);
          f.pup.fx.draw = 0.5 + cy.k * 0.5;
          f.pup.fx.nock = cy.k > 0.3 ? 'plain' : null;
          if (cy.shot) {
            const mz = muzzle(f, 12);
            arrow(f, mz.x, mz.y + U.rand(-3, 3), mz.a + U.rand(-0.05, 0.05), { dmg: 5, stun: 0.18, kb: [70, -10], speed: 1700 });
            release(f, mz, false);
          }
          f.vx = -f.facing * 100;
          m.cam.shake(1.5);
          return false;
        }
        f.pup.fx.draw = 0;
        f.pup.fx.nock = null;
        f.pose(K.loose, 20);
        f.vx = 0;
        return t >= 1.72;
      },
    },
    {
      id: 'lucky', name: 'Trick Shot', cd: 5.5,
      desc: 'Pull a random trick arrow from the quiver: a plunger that reels the foe in, a firecracker, a net, or an arrow that splits into five.',
      icon: ICONS.lucky,
      ai: { range: [100, 1000], w: 1.1 },
      start(f, m) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.2; }
        let g = U.pick(TRICK);
        if (g === f.lastLucky) g = U.pick(TRICK);
        f.lastLucky = g;
        f.d.trick = g;
        f.pup.fx.nock = null;
        Au().play('chime');
      },
      update(f, t, dt, m) {
        const g = f.d.trick;
        if (t < 0.18) { f.pose(K.nock, 30); f.pup.fx.draw = 0; return false; }
        if (f.at(0.18)) { f.pup.fx.nock = g; m.callout(f, TRICK_NAME[g]); Au().play('creak', 0.5); }
        f.face();
        const loose = g === 'net' ? 0.4 : 0.36;
        if (t < loose) {
          const k = U.clamp((t - 0.18) / (loose - 0.24), 0, 1);
          f.pose(bowPose(f, K.drawn, k), 30);
          f.pup.fx.draw = k;
          f.pup.fx.nock = g;
          return false;
        }
        if (f.at(loose)) {
          const mz = muzzle(f, 14);
          // the net goes up in a lob, the rest fly straight
          if (g === 'plunger') plunger(f, mz.x, mz.y, mz.a);
          else if (g === 'boom') cracker(f, mz.x, mz.y, mz.a);
          else if (g === 'net') netArrow(f, mz.x, mz.y, mz.a - 0.18 * f.facing);
          else splitter(f, mz.x, mz.y, mz.a);
          release(f, mz, true);
          f.pup.fx.nock = null;
          f.pup.fx.draw = 0;
          f.vx = -f.facing * 140;
        }
        f.pose(bowPose(f, K.loose, 0), 24);
        if (t >= loose + 0.32) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
  ];

  // ---------------- ultimate: Bullseye ----------------
  const RINGS = ['#f6f2ea', '#1c1b1f', '#3d8fe0', '#e0483a', '#ffd23a'];
  const BOARD_R = 100, BOARD_Y = -128;
  /** a giant fairground target on an easel */
  class Target {
    constructor(x) { this.kind = 'fx'; this.layer = 'back'; this.x = x; this.y = -900; this.t = 0; this.dead = false; this.stuck = []; this.pieces = null; }
    update(dt, m) {
      this.t += dt;
      if (this.y < 0) { this.y = Math.min(0, this.y + 2600 * dt); if (this.y >= 0) { FX.dust(this.x, 0, 14); m.cam.shake(12); Au().play('heavy'); Au().play('clack', 1); } }
      if (this.pieces) {
        for (const p of this.pieces) {
          p.vy += 2200 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
          if (p.y > -p.s * 0.4 && p.vy > 0) { p.y = -p.s * 0.4; p.vy *= -0.3; p.vx *= 0.6; p.vr *= 0.5; }
        }
      }
      if (this.t > 7.5) this.dead = true;
    }
    /** an arrow thunks into the face at x,y (world), fired from the side dir points away from */
    hit(x, y, dir) {
      if (Math.hypot(x - this.x, y - (this.y + BOARD_Y)) > BOARD_R - 6) return false;
      this.stuck.push({ x: x - this.x, y: y - this.y, dir, a: U.rand(-0.35, 0.35), type: U.pick(['shaft', 'shaft', 'plunger', 'boom', 'net']) });
      if (this.stuck.length > 60) this.stuck.shift();
      return true;
    }
    smash(dir) {
      this.pieces = [];
      for (let i = 0; i < 6; i++) {
        const a0 = (i / 6) * TAU, a1 = ((i + 1) / 6) * TAU, am = (a0 + a1) / 2;
        this.pieces.push({ kind: 'wedge', a0, a1, x: this.x + Math.cos(am) * 30, y: this.y + BOARD_Y + Math.sin(am) * 30, vx: dir * U.rand(400, 900) + Math.cos(am) * 300, vy: -U.rand(300, 800) + Math.sin(am) * 200, r: 0, vr: U.rand(-8, 8), s: 40, cx: Math.cos(am) * 30, cy: Math.sin(am) * 30 });
      }
      for (let i = 0; i < 2; i++) this.pieces.push({ kind: 'leg', x: this.x + (i ? 40 : -40), y: this.y - 60, vx: dir * U.rand(100, 400), vy: -U.rand(200, 500), r: i ? -0.4 : 0.4, vr: U.rand(-6, 6), s: 130 });
      this.stuck.length = 0;
    }
    draw(ctx) {
      ctx.save();
      ctx.lineCap = 'round';
      if (!this.pieces) {
        ctx.translate(this.x, this.y);
        // the easel
        for (const [w, c] of [[10, INK], [6, WOOD]]) {
          ctx.strokeStyle = c; ctx.lineWidth = w;
          ctx.beginPath(); ctx.moveTo(-64, 0); ctx.lineTo(-16, BOARD_Y - 50); ctx.moveTo(64, 0); ctx.lineTo(16, BOARD_Y - 50); ctx.stroke();
        }
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = RINGS[i];
          ctx.beginPath(); ctx.arc(0, BOARD_Y, BOARD_R * (1 - i * 0.19), 0, TAU); ctx.fill(); ctx.stroke();
        }
        ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, BOARD_Y, BOARD_R, 0, TAU); ctx.stroke();
        // everything she's put into it so far: a hole, and the arrow sticking back out toward her
        for (const s of this.stuck) {
          ctx.fillStyle = INK;
          ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, TAU); ctx.fill();
          const a = s.dir > 0 ? Math.PI + s.a : s.a;
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(a);
          if (Math.cos(a) < 0) ctx.scale(1, -1);
          ctx.scale(-1, 1);
          ctx.translate(-ARROW_L * 0.55, 0);
          arrowShape(ctx, 'shaft', 0.55, 0);
          ctx.restore();
        }
      } else {
        for (const p of this.pieces) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.r);
          if (p.kind === 'leg') {
            for (const [w, c] of [[10, INK], [6, WOOD]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, -p.s / 2); ctx.lineTo(0, p.s / 2); ctx.stroke(); }
          } else {
            ctx.translate(-p.cx, -p.cy);
            ctx.strokeStyle = INK; ctx.lineWidth = 3;
            for (let i = 0; i < 5; i++) {
              ctx.fillStyle = RINGS[i];
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, BOARD_R * (1 - i * 0.19), p.a0, p.a1); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
          }
          ctx.restore();
        }
      }
      ctx.restore();
    }
  }
  const VOLLEY = ['plain', 'plunger', 'boom', 'net', 'split', 'firework', 'plain', 'rope', 'plunger', 'split', 'boom', 'plain'];
  /** her quiver, flung up into the air, and every arrow in it hanging there aimed at the foe */
  class Volley {
    constructor(c) {
      this.kind = 'fx'; this.layer = 'front'; this.c = c; this.t = 0; this.dead = false; this.arrows = []; this.done = false;
      const f = c.f;
      this.q = { x: f.x - f.facing * 12, y: f.y - 90, vx: -f.facing * 40, vy: -1150, rot: 0, hang: false };
    }
    update(dt, m) {
      this.t += dt;
      const f = this.c.f, o = this.c.o, q = this.q;
      if (q) {
        if (!q.hang) {
          q.vy += 2700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += dt * 10;
          if (q.vy > -60 && !this.done) { q.hang = true; this.spill(f, U.sign(o.x - f.x) || f.facing); }
        } else {
          q.rot = U.damp(q.rot, Math.PI, 6, dt);
          q.y += Math.sin(this.t * 4) * 8 * dt;
        }
        if (this.done && q.hang) { q.hang = false; q.vy = 0; q.vx = (f.x - q.x) * 1.5; }
        if (this.done && !q.hang && q.y > f.y - 90 && q.vy > 0) { this.q = null; f.pup.fx.quiver = true; Au().play('clack', 0.6); }
      }
      const c = o.center();
      for (const a of this.arrows) {
        a.x = U.damp(a.x, a.tx, 7, dt);
        a.y = U.damp(a.y, a.ty + Math.sin(this.t * 3 + a.i) * 6, 7, dt);
        a.a = Math.atan2(c.y - a.y, c.x - a.x);
        a.cool -= dt;
        a.kick = Math.max(0, (a.kick || 0) - dt * 7);
        a.al = U.damp(a.al, this.done ? 0 : 1, this.done ? 5 : 14, dt);
      }
      if (this.t > 7) this.dead = true;
    }
    spill(f, dir) {
      VOLLEY.forEach((type, i) => {
        const k = i / (VOLLEY.length - 1), ang = Math.PI * (0.14 + 0.72 * k);
        this.arrows.push({ type, i, x: this.q.x, y: this.q.y, tx: f.x - dir * Math.cos(ang) * 250 * (0.72 + (i % 2) * 0.32), ty: -130 - Math.sin(ang) * 270, a: 0, cool: 0, al: 1 });
      });
      feathers(this.q.x, this.q.y, 6);
      Au().play('whoosh', 0.8);
      Au().play('chime');
    }
    /** a hanging arrow lets fly at a spot; it's back in a moment */
    fire(m, a, x, y) {
      FX.add({ type: 'line', x: a.x, y: a.y, rot: Math.atan2(y - a.y, x - a.x), len: Math.hypot(x - a.x, y - a.y), life: 0.05, size: 2.5, color: GOLD, add: false });
      a.cool = U.rand(0.18, 0.3);
      a.kick = 1;
      FX.add({ type: 'star', x: a.x + Math.cos(a.a) * 40, y: a.y + Math.sin(a.a) * 40, size: 14, life: 0.06, color: GOLD, rot: Math.random() * 6, add: false });
    }
    draw(ctx) {
      for (const a of this.arrows) {
        if (a.al < 0.05) continue;
        ctx.globalAlpha = a.al;
        const back = 34 * 1.5 - a.kick * 16;
        drawArrow(ctx, a.x + Math.cos(a.a) * back, a.y + Math.sin(a.a) * back, a.a, 1.5, a.type, true, this.t);
      }
      ctx.globalAlpha = 1;
      const q = this.q;
      if (q) {
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(q.rot);
        quiverShape(ctx, 1.4, !this.arrows.length || this.done);
        ctx.restore();
      }
    }
  }
  /** THE BIG ONE in flight */
  class Bolt {
    constructor(x, y, dir) { this.kind = 'fx'; this.layer = 'front'; this.x = x; this.y = y; this.dir = dir; this.t = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt;
      this.x += this.dir * 3400 * dt;
      for (let i = 0; i < 3; i++) FX.add({ type: 'streak', x: this.x - this.dir * U.rand(60, 200), y: this.y + U.rand(-30, 30), vx: this.dir * 600, vy: 0, len: U.rand(40, 90), life: 0.2, size: 3, color: GOLD });
      if (this.x < -300 || this.x > m.arena.width + 300) this.dead = true;
    }
    draw(ctx) { drawArrow(ctx, this.x, this.y, this.dir > 0 ? 0 : Math.PI, 2.6, 'big', true); }
  }

  const ultimate = {
    name: 'Bullseye',
    kanji: '百発百中',
    desc: 'A giant target drops behind the foe and her whole quiver hangs in the air, firing on its own while she outlines them in arrows. Then out comes the big one. Once per match.',
    icon: ICONS.bullseye,
    start(c, m) {
      c.d = { last: 0 };
      c.f.d = { n: 0 };
      c.f.grav = 0;
      c.f.pup.fx.nock = null;
      c.f.pup.fx.draw = 0;
      Au().play('whoosh');
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      // ---- a couple of cartwheels while the target comes down ----
      if (t < 0.7) {
        f.facing = dir;
        f.y = -Math.abs(Math.sin((t / 0.35) * Math.PI)) * 110;
        f.onGround = f.y > -2;
        f.pose(f.y < -40 ? K.flip : PO.land, 30);
        if (!d.board && t > 0.08) { d.board = m.addEnt(new Target(U.clamp(o.x + dir * 150, 110, W - 110))); Au().play('whoosh'); }
        if (Math.floor(t / 0.35) !== d.b) { d.b = Math.floor(t / 0.35); Au().play('whoosh', 0.6); }
        m.focus = { x: (f.x + o.x) / 2, y: -220, z: 0.9, k: 5 };
        return false;
      }
      if (!d.open) {
        d.open = true;
        f.y = 0; f.onGround = true;
        o.setState('ultVictim', true);
        o.vx = o.vy = 0;
        o.face();
        d.vol = m.addEnt(new Volley(c));
        f.pup.fx.quiver = false;
        Au().play('throw', 1);
      }
      // ---- the quiver goes up and every arrow in it hangs there ----
      if (t < 1.15) { f.pose(K.victory, 14); m.focus = { x: (f.x + o.x) / 2, y: -230, z: 0.85, k: 4 }; return false; }
      const B = d.board;
      const spot = () => {
        // somewhere round their outline, like the knife-thrower's lovely assistant
        const cc = o.center();
        for (let i = 0; i < 4; i++) {
          const th = Math.random() * TAU, x = cc.x + Math.cos(th) * U.rand(34, 56), y = cc.y + Math.sin(th) * U.rand(52, 78);
          if (B.hit(x, y, dir)) return { x, y };
        }
        return { x: cc.x + U.rand(-20, 20), y: cc.y + U.rand(-30, 30) };
      };
      if (t < 2.9) {
        // she shoots as fast as she can draw; the hanging arrows fire themselves
        const cy = cycle(f, t, 1.15, 0.15, 12);
        f.pose(bowPose(f, K.drawn, cy.k), 40);
        f.pup.fx.draw = cy.k;
        f.pup.fx.nock = cy.k > 0.2 ? 'plain' : null;
        if (cy.shot) {
          const mz = muzzle(f, 12), sp = spot();
          FX.add({ type: 'line', x: mz.x, y: mz.y, rot: Math.atan2(sp.y - mz.y, sp.x - mz.x), len: Math.hypot(sp.x - mz.x, sp.y - mz.y), life: 0.06, size: 3, color: GOLD, add: false });
          release(f, mz, false);
        }
        const V = d.vol.arrows;
        for (let i = 0; i < 2; i++) {
          const a = V[(Math.random() * V.length) | 0];
          if (a && a.cool <= 0) { const sp = spot(); d.vol.fire(m, a, sp.x, sp.y); }
        }
        if (t - d.last >= 0.06) {
          d.last = t;
          m.ultHit(c, 3.5, { stop: 0.008, shake: 4, sfx: 'thunk' });
          if (Math.random() < 0.3) Au().play('twang', 0.5);
          o.pup.set(SL.copyPose(o._tmp2, Math.random() < 0.5 ? PO.hurt : PO.hurt2), 50);
          // pinned back against the board
          const stop = B.x - dir * 34;
          o.x = dir > 0 ? Math.min(stop, o.x + 30 * dt * 10) : Math.max(stop, o.x - 30 * dt * 10);
          o.x = U.clamp(o.x, 60, W - 60);
        }
        m.focus = { x: (f.x + o.x) / 2, y: -230, z: 0.82, k: 4 };
        m.cam.shake(2.5);
        return false;
      }
      // ---- THE BIG ONE ----
      if (!d.big) {
        d.big = true;
        d.vol.done = true;
        f.pup.fx.nock = 'big';
        f.pup.fx.draw = 0;
        Au().play('creak', 1);
        Au().play('charge', 0.6);
        m.callout(f, 'THE BIG ONE');
      }
      if (t < 3.55) {
        const k = U.clamp((t - 2.9) / 0.55, 0, 1);
        f.pup.fx.bowS = 1 + U.ease.out(k) * 0.9;
        f.pup.fx.draw = k;
        f.pose(bowPose(f, K.deep, k), 30);
        if (Math.floor(t * 9) !== d.cr) { d.cr = Math.floor(t * 9); Au().play('creak', 0.4 + k * 0.5); }
        const mz = muzzle(f, 40);
        if (Math.random() < 0.8) {
          const a = Math.random() * TAU, r = U.rand(60, 120);
          FX.add({ type: 'line', x: mz.x + Math.cos(a) * r, y: mz.y + Math.sin(a) * r, rot: a + Math.PI, len: 30, vx: -Math.cos(a) * 300, vy: -Math.sin(a) * 300, life: 0.2, size: 3, color: GOLD, add: false });
        }
        m.focus = { x: f.x + dir * 120, y: f.y - 90, z: 1.3, k: 6 };
        return false;
      }
      if (!d.fire) {
        d.fire = true;
        d.fT = t;
        const mz = muzzle(f, 20), c2 = o.center();
        m.addEnt(new Bolt(mz.x, c2.y - 4, dir));
        m.ultFinish(c, 125, dir * 1050, -680);
        m.impact(c2.x, c2.y, 0.14);
        m.flash('255,250,220', 0.9);
        FX.text(c2.x, c2.y - 140, 'BULLSEYE!', '#ffd23a', 56);
        FX.ring(c2.x, c2.y, { r0: 20, r1: 360, life: 0.5, color: GOLD, w: 12 });
        for (let i = 0; i < 5; i++) FX.ring(B.x, B.y + BOARD_Y, { r0: BOARD_R * (1 - i * 0.19), r1: BOARD_R * (1.8 - i * 0.2), life: 0.35 + i * 0.05, color: i === 4 ? GOLD : '255,255,255', w: 5 });
        B.smash(dir);
        splinters(B.x, B.y + BOARD_Y, 26);
        feathers(c2.x, c2.y, 10);
        m.cam.shake(32);
        m.cam.zoomPunch(0.1);
        Au().play('twang', 1.4);
        Au().play('crunch', 1);
        Au().play('applause', 0.7);
        f.pup.fx.nock = null;
        f.pup.fx.draw = 0;
        // the string throws her into a backflip (and a bounce or two)
        f.vx = -dir * 900;
        f.vy = -760;
        f.onGround = false;
        d.bounces = 0;
      }
      f.pup.fx.bowS = U.damp(f.pup.fx.bowS || 1, 1, 6, dt);
      f.vy += 2700 * dt;
      f.vx = U.damp(f.vx, 0, 1.5, dt);
      f.x = U.clamp(f.x + f.vx * dt, 40, W - 40);
      f.y += f.vy * dt;
      if (f.y >= 0) {
        f.y = 0;
        if (d.bounces < 2 && f.vy > 300) { d.bounces++; f.vy = -f.vy * 0.5; Au().play('whoosh', 0.6); FX.dust(f.x, 0, 6); }
        else { f.vy = 0; f.onGround = true; }
      }
      f.pose(f.onGround ? K.curtsy : K.flip, 14);
      m.focus = { x: (f.x + o.x) / 2, y: -240, z: 0.75, k: 4 };
      return t > d.fT + 1.3 && f.onGround;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.22, cancel: 0.11, lunge: 90,
      keys: [[0, K.idle], [0.06, K.drawn, U.ease.out], [0.09, K.loose, U.ease.out], [0.22, K.loose]],
      trail: 'handF', trailT: [0.02, 0.1],
      hits: [{ t: 0.07, life: 0.05, ox: 48, oy: -78, hw: 42, hh: 16, dmg: 13, kb: [120, -20], stun: 0.28 }],
      fx(f, t) {
        f.pup.fx.draw = t < 0.07 ? Math.min(1, t / 0.06) : 0;
        f.pup.fx.nock = t < 0.07 ? 'plain' : null;
        if (f.at(0.07)) shoot(f, 12, { dmg: 11 });
      },
    },
    {
      dur: 0.24, cancel: 0.12, lunge: 90,
      keys: [[0, K.loose], [0.06, K.drawn, U.ease.out], [0.09, K.loose, U.ease.out], [0.24, K.loose]],
      trail: 'handF', trailT: [0.02, 0.1],
      hits: [{ t: 0.07, life: 0.05, ox: 48, oy: -78, hw: 42, hh: 16, dmg: 13, kb: [140, -20], stun: 0.3 }],
      fx(f, t) {
        f.pup.fx.draw = t < 0.07 ? Math.min(1, t / 0.06) : 0;
        f.pup.fx.nock = t < 0.07 ? 'plain' : null;
        if (f.at(0.07)) shoot(f, 12, { dmg: 11 });
      },
    },
    {
      dur: 0.5, cancel: 0.32, lunge: 60,
      keys: [[0, K.loose], [0.12, K.deep], [0.15, K.deep], [0.18, K.recoil, U.ease.out], [0.3, K.recoil], [0.5, K.idle]],
      hits: [{ t: 0.15, life: 0.06, ox: 66, oy: -72, hw: 60, hh: 44, dmg: 30, kb: [480, -520], launch: true, heavy: true }],
      fx(f, t) {
        f.pup.fx.draw = t < 0.15 ? Math.min(1, t / 0.12) : 0;
        f.pup.fx.nock = t < 0.15 ? 'big' : null;
        if (f.at(0.15)) {
          const mz = shoot(f, 16, { dmg: 8, speed: 1900, sc: 1.3, type: 'big', r: 12 }, true);
          FX.sparks(mz.x, mz.y, 10, GOLD, mz.a, 0.4, 800);
          feathers(mz.x, mz.y, 2);
          f.vx = -f.facing * 420;
          f.m.cam.shake(6);
          Au().play('thunk', 0.8);
        }
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.28, grav: 0.2,
    keys: [[0, K.airShoot], [0.42, K.airShoot]],
    hits: [{ t: 0.06, life: 0.06, ox: 10, oy: 20, hw: 40, hh: 40, dmg: 14, kb: [120, 200], stun: 0.3 }],
    fx(f, t) {
      // shooting down at them keeps her up in the air
      const ph = (t % 0.1) / 0.1;
      f.pup.fx.draw = t < 0.3 && ph > 0.3 ? 1 : 0;
      f.pup.fx.nock = f.pup.fx.draw ? 'plain' : null;
      f.pose(bowPose(f, K.airShoot, f.pup.fx.draw, 0.6), 50);
      for (const k of [0.06, 0.16, 0.26]) if (f.at(k)) {
        const mz = muzzle(f, 12);
        arrow(f, mz.x, mz.y, mz.a - 0.06, { dmg: 6 });
        arrow(f, mz.x, mz.y, mz.a + 0.06, { dmg: 6 });
        release(f, mz, false);
        f.vy = Math.min(f.vy, -260);
      }
    },
  };

  const introKeys = [[0, K.flip], [0.4, K.flip], [0.6, PO.land, U.ease.out], [0.8, K.nock], [1.05, K.drawn, U.ease.out], [1.3, K.loose, U.ease.out], [1.6, K.idle]];

  // ---------------- definition ----------------
  // ---------------- CPU game plan: a trick-shot archer. Keep them at bowshot, and make them pay for every step closer ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy, dir = c.dir;
    const W = f.m.arena.width, cornered = f.x < 180 || f.x > W - 180;
    // in her face: point blank, and the string snap flips her clear
    if (dist < 150 && Math.abs(dy) < 90 && ai.ok(1) && r < 0.7) { ai.press('ab', 1); return true; }
    // cornered with them close: grapple up over their head
    if (cornered && dist < 230 && ai.ok(2) && r < 0.6) { ai.press('ab', 2); return true; }
    // rushed: spring up out of reach with a fan of arrows on the way
    if (dist < 220 && U.sign(o.vx) === -dir && Math.abs(o.vx) > 200 && ai.ok(0) && r < 0.5) { ai.press('ab', 0); return true; }
    // too close and nothing ready: dash back out to bowshot
    if (dist < 170 && !cornered && !o.isHit() && f.dashCd <= 0 && r < 0.45) { ai.mx = -dir; ai.moveT = 0.3; ai.press('dash'); return true; }
    // sitting behind a guard at range: rain arrows on top of it
    if (o.state === 'block' && dist > 250 && dist < 700 && Math.abs(dy) < 120 && ai.ok(3) && r < 0.6) { ai.press('ab', 3); return true; }
    return false;
  }

  const ROBYN = {
    id: 'robyn',
    name: 'ROBYN',
    title: 'The Trick Shot',
    kanji: '弓',
    element: 'arrow',
    elementRGB: WINE,
    ghostColor: 'rgb(214,72,120)',
    trailRGB: WINE,
    bio: 'Star of a travelling fairground show: she splits apples, snuffs candles and once shot the hat off the ringmaster from a moving carousel. She has never fired a plain arrow when a silly one would do, and she takes a bow after every single shot.',
    style: { color: '#a62f5e', colorBack: '#82224a', glowRGB: WINE, width: 6.0 },
    colors: { main: '#a62f5e', light: '#f6c8d8', dark: '#55132f' },
    stats: { hp: 1475, speed: 560, jump: 1200, jumps: 3 },
    dash: { speed: 1400, dur: 0.2, cd: 0.5, air: 1 },
    ai: { range: [260, 640], abilityRate: 2.0, retreat: 0.6, dashRate: 1.0, poke: [160, 760], think },
    bouncy: true,
    bounce: 12,
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, dash: K.dash, victory: K.victory, runArms: [1.2, 0.5, 0.9, 1.1] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      back,
      hair: blindfold,
      front: drawBow,
    },
    bounceFx(f) { Au().play('whoosh', 0.5); f.flipT = 0.38; FX.ring(f.x, f.y, { r0: 6, r1: 60, life: 0.25, color: WINE, w: 4, flat: 0.3 }); },
    jumpFx(f) { Au().play('whoosh', 0.5); FX.ring(f.x, f.y - 5, { r0: 6, r1: 50, life: 0.25, color: WINE, w: 4, flat: 0.35 }); },
    ambient(f) {
      const fx = f.pup && f.pup.fx;
      if (!fx) return;
      f.dmgMult = KIT;
      // nothing on the string unless she's shooting
      const busy = f.state === 'ability' || f.state === 'ult' || f.state === 'attack' || f.state === 'intro' || f.state === 'victory';
      if (!busy) { fx.draw = 0; fx.nock = null; fx.bowS = 1; }
      if (f.state !== 'ult') { fx.quiver = true; fx.blind = false; }
      // a showgirl never really stands still: the odd little hop and flip in her idle
      if (f.state === 'idle' && f.onGround && f.m && f.m.phase === 'fight' && Math.random() < 0.008) { f.vy = -420; f.onGround = false; f.setState('air'); f.flipT = 0.38; }
    },
    dashFx(f) { puff(f.x, f.y - 20, 3, 8); feathers(f.x, f.y - 50, 1); Au().play('whoosh', 0.4); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      const fx = f.pup.fx;
      fx.nock = t > 0.85 && t < 1.3 ? 'plain' : null;
      fx.draw = t > 0.9 && t < 1.3 ? Math.min(1, (t - 0.9) / 0.15) : 0;
      if (f.at(0.6)) { Au().play('whoosh'); FX.dust(f.x, f.y, 6); }
      if (f.at(0.85)) Au().play('creak', 0.5);
      if (f.at(1.3)) {
        const J = f.pup.J;
        FX.add({ type: 'streak', x: J.hF.x + f.facing * 40, y: J.hF.y - 10, vx: f.facing * 1400, vy: -900, len: 60, life: 0.3, size: 3, color: GOLD });
        Au().play('twang', 0.8);
      }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, Math.floor(t * 1.5) % 2 ? K.curtsy : K.victory);
      if (f.at(0.3) || (t > 0.5 && Math.random() < 0.012)) { const J = f.pup.J; feathers(J.hF.x, J.hF.y - 20, 2); Au().play('twang', 0.5); }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(ROBYN);
  SL.RobynKit = { drawArrow, arrowShape, quiverShape, feathers, splinters, bowPose, muzzle, RINGS, BOARD_R, BOARD_Y, GOLD, WOOD };
})();
