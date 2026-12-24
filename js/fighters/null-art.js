/* =====================================================================
   NULL — how he looks, how he stands, and everything he can put on the
   screen: pixels, torn signal, error windows, a very big mouse cursor.
   How he fights: null.js. How he ends it: null-kills.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, INK = SL.INK, E = U.ease, { sin, cos, min, max, abs, PI } = Math, TAU = PI * 2;
  const Au = () => SL.Audio, rnd = SL.Doodle.rnd;

  // ---------------- what colour everything is (a skin brings its own: def.NK) ----------------
  const PAL = {
    cy: '0,214,255', mg: '255,46,151', lit: '#ffffff', body: '#e9e7f2', shade: '#b9b5c9', hole: '#24222e', dash: '#e9e7f2',
    win: '#f2f1f6', bar: '#3a3f6b', bar2: '#5a63a8', btn: '#d4d3dd', x: '#ff2e97', warn: '#ffd23a',
    desk: '#0d4a5c', desk2: '#0a2f45', line: 'rgba(160,240,255,0.22)', task: '#cfd0de',
  };
  const pal = (f) => { const d = f && (f.def || f); return (d && d.NK) || PAL; };
  const CYAN = PAL.cy, MAG = PAL.mg, CYAN_HEX = '#00d6ff', MAG_HEX = '#ff2e97', BODY = PAL.body, BODY_B = PAL.shade;
  const c3 = (s) => 'rgb(' + s + ')';
  const MONO = (n, b) => (b === false ? '' : 'bold ') + n + 'px "Courier New", monospace';

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.06, 0.12, 0.35, 0.9, -0.2, 1.1, 0.3, -0.4, -0.3, -0.25),
    portrait: P(0.02, 0.2, 0.2, 0.3, -0.15, 0.3, 0.1, -0.05, -0.1, -0.05),
    cutin: P(-0.1, -0.3, 2.4, 0.9, 0.2, 2.5, 0.3, -0.2, -0.25, -0.1),
    glitch: P(-0.3, 0.6, 2.1, -1.2, -0.9, 2.2, 0.9, -0.2, -0.6, -1.1),
    glitch2: P(0.5, -0.7, -1.1, 1.8, 2.6, -0.8, -0.3, -0.9, 1.1, -0.3),
    point: P(0.0, -0.05, 1.7, 0.0, -0.3, 1.0, 0.2, -0.1, -0.2, -0.1),
    type: P(0.25, 0.4, 1.2, 1.4, 1.1, 1.5, 0.15, -0.1, -0.15, -0.1),
    type2: P(0.28, 0.42, 1.0, 1.55, 1.35, 1.2, 0.15, -0.1, -0.15, -0.1),
    reach: P(-0.1, -0.4, 2.9, 0.1, 2.7, 0.2, 0.3, -0.2, -0.3, -0.1),
    hunch: P(0.5, 0.6, 0.4, 0.4, 0.3, 0.4, 0.3, -0.4, -0.3, -0.3),
    sit: P(-0.05, 0.25, 0.5, 0.5, 0.3, 0.4, 1.45, -1.3, 1.35, -1.1),
    wave: P(0.0, -0.1, 2.9, -0.4, -0.3, 0.3, 0.15, -0.05, -0.12, -0.05),
    victory: P(0.0, -0.25, 2.6, 0.5, 2.5, 0.6, 0.15, -0.05, -0.12, -0.05),
    // the string
    jabW: P(-0.16, 0.05, -0.5, 2.1, 0.7, 1.6, 0.3, -0.45, -0.45, -0.25, 0, -8, 0),
    jab: P(0.46, -0.2, 1.52, 0.02, -0.9, 1.3, 0.98, -0.85, -0.82, -0.08, 0, 14, 5),
    kickW: P(-0.1, 0.05, 0.7, 1.4, -0.5, 1.2, 1.7, -2.1, -0.24, -0.18, 0, 2, 0),
    kick: P(-0.5, 0.15, -0.5, 0.9, -1.2, 0.7, 1.72, -0.02, -0.3, -0.08, 0, 12, 0),
    slapW: P(-0.3, -0.1, 2.7, 0.5, -1.2, 0.7, 0.3, -0.5, -0.5, -0.25, 0, -8, 0),
    slap: P(0.56, -0.2, 0.75, 0.1, -1.3, 0.5, 1.05, -1.0, -0.8, -0.12, 0, 14, 7),
    upW: P(0.62, -0.3, -0.7, 0.8, 0.5, 1.4, 1.15, -1.6, -0.35, -1.0, 0, 0, 13),
    up: P(-0.32, -0.4, 3.0, 0.02, -1.0, 0.6, 0.45, -0.4, -0.6, -0.3, 0, 10, -8),
    // off the floor
    airW: P(-0.3, 0, 1.4, 1.6, -0.6, 1.4, 1.5, -2.0, 0.1, -1.4),
    airA: P(-0.4, 0.1, 0.4, 0.9, -1.2, 0.8, 1.75, 0.0, 0.2, -1.6),
    airB: P(-0.75, 0.1, -0.8, 0.6, -1.5, 0.4, 2.25, 0.02, 0.5, -1.4),
    airCW: P(-0.4, -0.3, 3.05, 0.4, 2.8, 0.5, 0.8, -1.7, 0.1, -1.5),
    airC: P(0.85, 0.1, 0.7, 0.05, 0.5, 0.15, 0.4, -1.4, -0.5, -0.9),
    // the rest
    lean: P(0.7, -0.4, -1.1, 0.5, -1.4, 0.4, 1.1, -1.3, -0.95, -0.3, 0, 6, 7),
    skid: P(-0.28, 0.1, 1.3, 0.9, -1.1, 0.7, 1.15, -0.55, -0.5, -0.75, 0, 0, 8),
    sink: P(0.0, 0.1, 3.05, 0.05, -3.05, 0.05, 0.05, -0.05, -0.05, -0.05),
    rise: P(-0.1, -0.35, 3.08, 0.0, -0.3, 0.5, 0.15, -0.2, 0.55, -1.5),
    stomp: P(0.05, 0.25, 2.2, 0.4, -2.2, -0.4, 0.06, -0.05, 0.9, -2.1),
    grabW: P(-0.1, 0, 0.7, 1.9, -0.3, 1.0, 0.25, -0.3, -0.35, -0.2),
    grab: P(0.22, -0.12, 1.55, 0.0, -0.6, 0.9, 0.5, -0.45, -0.5, -0.15, 0, 6, 2),
    haul: P(-0.34, -0.2, 2.75, 0.15, -0.8, 0.8, 0.35, -0.3, -0.6, -0.3, 0, -6, 2),
    drop: P(0.5, 0.05, 0.85, 0.05, -1.1, 0.7, 0.95, -1.0, -0.7, -0.25, 0, 8, 8),
    paste: P(-0.05, -0.15, 1.75, 0.0, -1.75, 0.0, 0.36, -0.24, -0.36, -0.12),
    undo: P(-0.4, 0.3, 0.9, 1.9, -1.3, 1.1, 0.75, -0.8, -0.2, -0.9, 0, -6, 4),
    shrug: P(-0.06, 0.18, 0.9, 1.35, -0.9, -1.35, 0.14, -0.06, -0.14, -0.06),
  };

  // =====================================================================
  // THINGS THAT COME OFF HIM
  // =====================================================================
  /** square blocks of a broken image */
  function pixels(x, y, n, spd, cols, size) {
    cols = cols || [CYAN, MAG, '233,231,242']; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = U.rand(0.3, 1) * (spd || 300); FX.add({ type: 'pixel', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: cos(a) * v, vy: sin(a) * v - 80, ay: 700, floor: 0, drag: 1.5, life: U.rand(0.35, 0.7), size: size || U.rand(4, 8), color: cols[(Math.random() * cols.length) | 0], add: false }); }
  }
  /** horizontal tear lines */
  function tears(x, y, n, w) { for (let i = 0; i < n; i++) FX.add({ type: 'line', x: x + U.rand(-w, w), y: y + U.rand(-w, w), vx: U.rand(-400, 400), vy: 0, rot: 0, len: U.rand(20, 60), size: U.rand(2, 4), life: U.rand(0.08, 0.18), color: Math.random() < 0.5 ? CYAN : MAG, add: false }); }
  function cloneJ(J) { const C = {}; for (const k in J) C[k] = J[k] && typeof J[k] === 'object' ? { x: J[k].x, y: J[k].y } : J[k]; return C; }
  function shiftJ(J, dx, dy) { const C = {}; for (const k in J) C[k] = J[k] && typeof J[k] === 'object' && k !== 'fw' && k !== 'up' ? { x: J[k].x + dx, y: J[k].y + dy } : J[k]; return C; }
  /** a body in red-and-cyan: the colour fringes of a bad signal */
  function fringe(ctx, J, w, a, off, B) { B = B || PAL; off = off || 3; SL.drawSil(ctx, shiftJ(J, -off, 0), c3(B.mg), w, a); SL.drawSil(ctx, shiftJ(J, off, 0), c3(B.cy), w, a); ctx.globalAlpha = 1; }
  function hexRGB(h) { let x = String(h).replace('#', ''); if (x.length === 3) x = x[0] + x[0] + x[1] + x[1] + x[2] + x[2]; const n = parseInt(x.slice(0, 6), 16); return isNaN(n) ? '136,136,136' : ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); }

  /** something of his with a life of its own: { life, layer, draw(ctx, t, k), step(dt, m), end(m), top(ctx, m): over the whole screen } */
  class Bit {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.t = 0; this.f = f; this.life = 1; Object.assign(this, o); this.paint = o.draw || (() => {}); delete this.draw; }
    update(dt, m) { this.t += dt; if (this.step) this.step(dt, m || this.f.m); if (this.t >= this.life && !this.dead) { this.dead = true; if (this.end) this.end(m || this.f.m); } }
    draw(ctx) { ctx.save(); this.paint(ctx, this.t, this.t / this.life); ctx.restore(); }
  }
  // (over everything but the health bars)
  const MP = SL.Match.prototype, sf0 = MP.drawScreenFx;
  MP.drawScreenFx = function (ctx) { sf0.call(this, ctx); for (const e of this.ents) if (typeof e.top === 'function' && !e.dead) { this.cam.screen(ctx); ctx.save(); e.top(ctx, this); ctx.restore(); } this.cam.screen(ctx); };

  const Q = 6, snap = (v) => Math.round(v / Q) * Q;
  /** a blow, in blocks: a run of squares along a line or a curve, that goes on all at once and drops out a block at a time.
      pts: [x0, y0, x1, y1] or [x0, y0, cx, cy, x1, y1]. o: { w, hold, fade, layer, grow } */
  function smear(f, pts, o) {
    const B = pal(f), q = Object.assign({ w: 26, grow: 0.045, hold: 0.06, fade: 0.15, layer: 'front' }, o), C = [], sd = (Math.random() * 90) | 0;
    const at = pts.length === 4 ? (u) => [U.lerp(pts[0], pts[2], u), U.lerp(pts[1], pts[3], u)] : (u) => { const v = 1 - u; return [v * v * pts[0] + 2 * u * v * pts[2] + u * u * pts[4], v * v * pts[1] + 2 * u * v * pts[3] + u * u * pts[5]]; };
    let L = 0; for (let i = 0, a = at(0); i < 10; i++) { const b = at((i + 1) / 10); L += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; }
    const n = max(5, Math.round(L / (q.w * 0.42)));
    for (let i = 0; i <= n; i++) { const u = i / n, p = at(u), k = Math.pow(sin(PI * (0.08 + 0.8 * u)), 0.6), s = max(Q, snap(q.w * 0.78 * k * (0.8 + 0.3 * abs(rnd(i, sd))))); C.push({ x: snap(p[0] + rnd(i, sd + 3) * 4), y: snap(p[1] + rnd(i, sd + 5) * 4), w: s + (abs(rnd(i, sd + 7)) > 0.6 ? Q * 2 : 0), h: s, u, z: abs(rnd(i, sd + 9)) }); }
    return f.m.addEnt(new Bit(f, { layer: q.layer, life: q.grow + q.hold + q.fade, draw(ctx, t) {
      const g = E.out(min(1, t / q.grow)), z = U.clamp((t - q.grow - q.hold) / q.fade, 0, 1), S = C.filter((b) => b.u <= g + 0.001 && z < 0.25 + 0.75 * (0.6 * b.u + 0.4 * b.z)), off = 4 + 9 * z;
      ctx.fillStyle = INK; for (const b of S) ctx.fillRect(b.x - b.w / 2 - 3.5, b.y - b.h / 2 - 3.5, b.w + 7, b.h + 7);
      ctx.fillStyle = c3(B.mg); for (const b of S) ctx.fillRect(b.x - b.w / 2 - off, b.y - b.h / 2 + 2, b.w, b.h * 0.8);
      ctx.fillStyle = c3(B.cy); for (const b of S) ctx.fillRect(b.x - b.w / 2 + off, b.y - b.h / 2 + 1, b.w, b.h * 0.8);
      if (B.tex) { ctx.fillStyle = B.tex(ctx, 9, 2); for (const b of S) ctx.fillRect(b.x - b.w / 2 + 1, b.y - b.h / 2 + 1, b.w - 2, b.h - 2); return; } // (a skin that isn't there: squares)
      ctx.fillStyle = B.lit; for (const b of S) ctx.fillRect(b.x - b.w * 0.36, b.y - b.h * 0.24, b.w * 0.72, b.h * 0.46);
    } }));
  }
  /** a square ring of blocks, opening */
  function burst(f, x, y, r, o) {
    const B = pal(f), q = Object.assign({ life: 0.26, w: 10 }, o), n = 14, sd = (Math.random() * 60) | 0;
    f.m.addEnt(new Bit(f, { life: q.life, draw(ctx, t, k) { const R = r * E.out(k), s = q.w * (1 - k * 0.7); for (let i = 0; i < n; i++) { if (k > 0.4 + 0.6 * abs(rnd(i, sd))) continue; const a = (i / n) * TAU, c = max(abs(cos(a)), abs(sin(a))), X = snap(x + (cos(a) / c) * R), Y = snap(y + (sin(a) / c) * R * 0.86); ctx.fillStyle = INK; ctx.fillRect(X - s - 2, Y - s / 2 - 2, s * 2 + 4, s + 4); ctx.fillStyle = i % 3 === 0 ? c3(B.mg) : i % 3 === 1 ? c3(B.cy) : B.lit; ctx.fillRect(X - s, Y - s / 2, s * 2, s); } } }));
  }
  /** the bit of him that was here, still here */
  function still(f, J, life, o) {
    const B = pal(f), q = o || {}, c = cloneJ(J), w = f.def.style.width || 6; return f.m.addEnt(new Bit(f, Object.assign({ layer: 'back', life, draw(ctx, t, k) {
      const a = q.a === undefined ? 1 : q.a, cut = k > 0.7 ? (k - 0.7) / 0.3 : 0; if (cut) { ctx.beginPath(); for (let i = 0; i < 22; i++) if (abs(rnd(i, 4)) > cut) ctx.rect(c.hip.x - 120, c.hip.y - 110 + i * 9, 240, 9); ctx.clip(); }
      fringe(ctx, c, w, 0.7 * a, 4 + 5 * cut, B); SL.drawSil(ctx, c, INK, w + 4, 0.8 * a); SL.drawSil(ctx, c, q.col || (B.tex ? B.tex(ctx, 7, 1) : B.lit), w, 0.92 * a);
    } }, q.ent)));
  }

  // =====================================================================
  // THINGS ON A SCREEN
  // =====================================================================
  /** an error window: title bar, a warning sign, an OK button (guards-set.js draws these too) */
  function drawWindow(ctx, x, y, w, h, rot, sc, a, title, msg, B) {
    if (sc <= 0.01 || a <= 0.01) return; B = B || PAL;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(sc, sc); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(-w / 2 + 5, -h / 2 + 6, w, h);
    ctx.fillStyle = B.win; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.fillStyle = B.bar; ctx.fillRect(-w / 2, -h / 2, w, 16); ctx.fillStyle = B.bar2; ctx.fillRect(-w / 2, -h / 2, w, 4);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 16); ctx.lineTo(w / 2, -h / 2 + 16); ctx.stroke();
    ctx.fillStyle = B.x; ctx.fillRect(w / 2 - 15, -h / 2 + 3, 11, 10); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(w / 2 - 12.5, -h / 2 + 5); ctx.lineTo(w / 2 - 6.5, -h / 2 + 11); ctx.moveTo(w / 2 - 6.5, -h / 2 + 5); ctx.lineTo(w / 2 - 12.5, -h / 2 + 11); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = MONO(9); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(title || 'ERROR', -w / 2 + 5, -h / 2 + 9);
    const tx = -w / 2 + 18, ty = 3; ctx.fillStyle = B.warn; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty - 11); ctx.lineTo(tx + 10, ty + 7); ctx.lineTo(tx - 10, ty + 7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = MONO(11); ctx.textAlign = 'center'; ctx.fillText('!', tx, ty + 1);
    ctx.textAlign = 'left'; ctx.font = MONO(9, false); ctx.fillText(msg || 'not responding', tx + 15, ty - 2);
    if (h > 40) { ctx.fillStyle = B.btn; ctx.fillRect(w / 2 - 34, h / 2 - 17, 26, 12); ctx.lineWidth = 1.6; ctx.strokeRect(w / 2 - 34, h / 2 - 17, 26, 12); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = MONO(8); ctx.fillText('OK', w / 2 - 21, h / 2 - 11); }
    ctx.restore();
  }
  /** a dashed selection box, marching */
  function marquee(ctx, x0, y0, x1, y1, t, a) {
    ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 2.4; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = INK; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.lineDashOffset = -t * 40 + 7; ctx.strokeStyle = '#ffffff'; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(' + CYAN + ',0.12)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { ctx.fillRect(x - 4, y - 4, 8, 8); ctx.strokeRect(x - 4, y - 4, 8, 8); } ctx.restore();
  }
  /** a progress bar with a label over it */
  function progress(ctx, x, y, w, k, label, a) {
    ctx.save(); ctx.globalAlpha *= a === undefined ? 1 : a; ctx.font = MONO(15); ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.strokeText(label, x, y - 6); ctx.fillStyle = INK; ctx.fillText(label, x, y - 6);
    ctx.fillStyle = PAL.win; ctx.fillRect(x - w / 2, y, w, 18); ctx.fillStyle = MAG_HEX; ctx.fillRect(x - w / 2 + 3, y + 3, (w - 6) * U.clamp(k, 0, 1), 12); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(x - w / 2, y, w, 18); ctx.restore();
  }
  /** a dialog box, centred on the origin: a title bar, a line or two, YES, and a NO that won't hold still */
  function dialog(ctx, title, lines, yes, no, t, B) {
    B = B || PAL; ctx.font = MONO(20); let W = 420; lines.forEach((L, i) => { ctx.font = i ? MONO(15, false) : MONO(20); W = max(W, ctx.measureText(L).width + 60); }); const H = 150 + (lines.length - 1) * 22;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-W / 2 + 8, -H / 2 + 8, W, H); ctx.fillStyle = B.win; ctx.fillRect(-W / 2, -H / 2, W, H); ctx.fillStyle = B.bar; ctx.fillRect(-W / 2, -H / 2, W, 26); ctx.fillStyle = B.bar2; ctx.fillRect(-W / 2, -H / 2, W, 7); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-W / 2, -H / 2, W, H);
    ctx.fillStyle = '#ffffff'; ctx.font = MONO(15); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(title, -W / 2 + 10, -H / 2 + 15); ctx.fillStyle = B.x; ctx.fillRect(W / 2 - 24, -H / 2 + 5, 17, 16); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 20, -H / 2 + 9); ctx.lineTo(W / 2 - 11, -H / 2 + 17); ctx.moveTo(W / 2 - 11, -H / 2 + 9); ctx.lineTo(W / 2 - 20, -H / 2 + 17); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; lines.forEach((L, i) => { ctx.font = i ? MONO(15, false) : MONO(20); ctx.fillText(L, 0, -H / 2 + 58 + i * 24); });
    const by = H / 2 - 34, btn = (x, y, label, hot) => { ctx.fillStyle = hot ? B.x : B.btn; ctx.fillRect(x - 48, y - 16, 96, 32); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x - 48, y - 16, 96, 32); ctx.fillStyle = hot ? '#ffffff' : INK; ctx.font = MONO(18); ctx.fillText(label, x, y + 1); };
    btn(-80, by, 'YES', yes > 0); if (no > 0.02) { const a = ctx.globalAlpha; ctx.globalAlpha = a * no; btn(80 + sin(t * 40) * 18 * (1 - no), by + (1 - no) * 30, 'NO', false); ctx.globalAlpha = a; }
  }
  /** the mouse cursor. Its tip is at (x, y) */
  function cursor(ctx, x, y, s, B, down) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (down ? 0.86 : 1), s * (down ? 0.86 : 1)); const pts = [0, 0, 0, 27, 6.2, 21.4, 10.6, 31.4, 15.4, 29.2, 11, 19.6, 19.4, 19]; const path = (dx, dy) => { ctx.beginPath(); for (let i = 0; i < pts.length; i += 2) (i ? ctx.lineTo(pts[i] + dx, pts[i + 1] + dy) : ctx.moveTo(pts[i] + dx, pts[i + 1] + dy)); ctx.closePath(); };
    ctx.lineJoin = 'round'; ctx.fillStyle = c3(B.mg); path(-2.6, 1); ctx.fill(); ctx.fillStyle = c3(B.cy); path(2.8, 1); ctx.fill(); path(0, 0); ctx.strokeStyle = INK; ctx.lineWidth = 4.4; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
  }
  /** a square hole in the world: the wire grid that was under the floor all along. k: how open */
  function hole(ctx, x, y, w, k, B, t) {
    if (k <= 0.01) return; const W = w * k, D = 24 * k; ctx.save(); ctx.translate(x, y); const path = (g) => { ctx.beginPath(); ctx.moveTo(-W - g, -D * 0.4 - g * 0.4); ctx.lineTo(W + g, -D * 0.4 - g * 0.4); ctx.lineTo(W * 1.22 + g, D * 0.6 + g * 0.5); ctx.lineTo(-W * 1.22 - g, D * 0.6 + g * 0.5); ctx.closePath(); };
    path(5); ctx.fillStyle = INK; ctx.fill(); path(0); ctx.fillStyle = B.tex ? B.tex(ctx, 12) : B.hole; ctx.fill(); if (B.tex) { ctx.restore(); return; } ctx.clip(); ctx.lineWidth = 1.8; ctx.strokeStyle = c3(B.cy); for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * W * 0.24, -D * 0.5); ctx.lineTo(i * W * 0.32, D); ctx.stroke(); } ctx.strokeStyle = c3(B.mg); for (let i = 0; i < 4; i++) { const y1 = -D * 0.5 + D * 1.2 * (((i / 4) + t * 1.6) % 1); ctx.beginPath(); ctx.moveTo(-W * 1.4, y1); ctx.lineTo(W * 1.4, y1); ctx.stroke(); } ctx.restore();
  }
  /** a word on the screen, in his lettering */
  const label = (ctx, s, x, y, n, col, al) => { ctx.font = MONO(n); ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = n * 0.3; ctx.strokeStyle = INK; ctx.strokeText(s, x, y); ctx.fillStyle = col || '#ffffff'; ctx.fillText(s, x, y); };

  // =====================================================================
  // HIM
  // =====================================================================
  /** just him, and the colour fringes of a bad signal: worse when he's glitching, gone once he's been saved (fx.solid) */
  const DECOR = {
    back(ctx, pup, J, alpha) { const g = pup.fx.glitch || 0, k = 1 - (pup.fx.solid || 0); if (k > 0.01) fringe(ctx, J, pup.style.width || 6, (0.4 + 0.4 * g) * alpha * k, (2.5 + g * 5) * k, pal(pup.def)); },
  };

  // ---------------- icons ----------------
  const win0 = (c, x, y, w, h, s) => { c.lineWidth = 0.055 * s; c.strokeRect(x * s, y * s, w * s, h * s); c.fillRect(x * s, y * s, w * s, h * 0.24 * s); };
  const ICONS = {
    skip(ctx, s) { for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.35 + i * 0.3; ctx.fillRect((-0.42 + i * 0.24) * s, -0.3 * s, 0.13 * s, 0.6 * s); } ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(0.28 * s, -0.32 * s); ctx.lineTo(0.46 * s, 0); ctx.lineTo(0.28 * s, 0.32 * s); ctx.closePath(); ctx.fill(); },
    noclip(ctx, s) { ctx.lineWidth = 0.05 * s; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 0.12 * s, 0.1 * s); ctx.lineTo(i * 0.2 * s, 0.42 * s); ctx.stroke(); } for (const y of [0.1, 0.24, 0.42]) { ctx.beginPath(); ctx.moveTo(-(0.24 + (y - 0.1) * 0.5) * s, y * s); ctx.lineTo((0.24 + (y - 0.1) * 0.5) * s, y * s); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, -0.3 * s, 0.13 * s, 0, TAU); ctx.fill(); ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(0, -0.24 * s); ctx.lineTo(0, 0.14 * s); ctx.moveTo(-0.2 * s, -0.36 * s); ctx.lineTo(0, -0.08 * s); ctx.lineTo(0.2 * s, -0.36 * s); ctx.stroke(); },
    drag(ctx, s) { ctx.lineWidth = 0.05 * s; ctx.setLineDash([0.09 * s, 0.07 * s]); ctx.strokeRect(-0.42 * s, -0.42 * s, 0.56 * s, 0.56 * s); ctx.setLineDash([]); ctx.save(); ctx.translate(-0.04 * s, -0.1 * s); const k = s * 0.0175; ctx.beginPath(); [[0, 0], [0, 27], [6.2, 21.4], [10.6, 31.4], [15.4, 29.2], [11, 19.6], [19.4, 19]].forEach((p, i) => (i ? ctx.lineTo(p[0] * k, p[1] * k) : ctx.moveTo(p[0] * k, p[1] * k))); ctx.closePath(); ctx.fill(); ctx.restore(); },
    paste(ctx, s) { const man = (x, a) => { ctx.globalAlpha = a; ctx.lineWidth = 0.085 * s; ctx.beginPath(); ctx.arc(x * s, -0.26 * s, 0.11 * s, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x * s, -0.2 * s); ctx.lineTo(x * s, 0.12 * s); ctx.moveTo((x - 0.13) * s, 0.4 * s); ctx.lineTo(x * s, 0.12 * s); ctx.lineTo((x + 0.13) * s, 0.4 * s); ctx.moveTo((x - 0.15) * s, 0.06 * s); ctx.lineTo(x * s, -0.1 * s); ctx.lineTo((x + 0.15) * s, 0.06 * s); ctx.stroke(); }; man(0.26, 0.4); man(0, 0.65); man(-0.26, 1); ctx.globalAlpha = 1; },
    undo(ctx, s) { ctx.lineWidth = 0.12 * s; ctx.beginPath(); ctx.arc(0.04 * s, 0.06 * s, 0.28 * s, -PI * 0.95, PI * 0.62); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-0.46 * s, 0.06 * s); ctx.lineTo(-0.26 * s, -0.24 * s); ctx.lineTo(-0.02 * s, 0.04 * s); ctx.closePath(); ctx.fill(); },
    ult(ctx, s) { win0(ctx, -0.44, -0.36, 0.88, 0.7, s); ctx.font = MONO(0.34 * s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('x_x', 0, 0.09 * s); },
  };

  SL.NullArt = { PAL, pal, K, CYAN, MAG, CYAN_HEX, MAG_HEX, BODY, BODY_B, c3, MONO, pixels, tears, cloneJ, shiftJ, fringe, hexRGB, Bit, smear, burst, still, drawWindow, marquee, progress, dialog, cursor, hole, label, DECOR, ICONS };
})();
