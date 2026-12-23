/* Stick Legends — KURTORA, when it's her fight: the last match of THE RIFT, and nowhere else.
   Everything she throws at you there is in this file, and none of it is what you get when you pick her. She stops borrowing eyes and starts
   using the night itself: moons that come back, a star that's gone out, constellations with a line in them for you, a procession of her, and
   an arm a good deal longer than any she's got. Her cloak does her fighting for her up close. More of all of it as the rift opens (f.kStage 1–3).
   Nothing you do makes her flinch (steady.js), so there's a mark for everything before it lands: white while there's time, red when there isn't.
   How she looks and how her magic's drawn: kurtora.js. The fight itself, and what the sky does in it: kurtora-boss.js. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, TAU = Math.PI * 2, PI = Math.PI, INK = SL.INK || '#1c1b1f', sin = Math.sin, cos = Math.cos, KZ = SL.Kurtora; if (!KZ) return;
  const { def: KU, C, K: K0, kit: Q } = KZ, { Thing, spark4, slit, gather, pop, conjure, burst, rift, strike, edge } = Q, Au = () => SL.Audio, E = U.ease.out, HOT = '#ff3d55';
  const stage = (f) => f.kStage || 1, wave = (m, x, amp) => { if (m.as) m.as.wave = { x, amp, ph: 0, speed: 18, len: 520, decay: 2.8 }; };
  const K = Object.assign({}, K0, {
    gather: P(-0.05, 0.15, 1.15, 1.9, 0.95, 1.95, 0.3, -0.35, -0.3, -0.45), fling: P(0.3, -0.2, 1.95, 0.05, -2.0, -0.1, 0.75, -0.75, -0.65, -0.2), pinch: P(-0.08, 0.1, 1.5, 0.75, -0.55, 1.8, 0.24, -0.25, -0.3, -0.5), trace: P(-0.1, -0.4, 2.35, 0.3, -0.8, 1.6, 0.25, -0.25, -0.3, -0.5),
    l1: P(0.24, 0.1, 0.55, 1.95, -0.95, 1.5, 0.75, -0.7, -0.6, -0.3), l2: P(-0.3, -0.25, 1.4, 1.2, -1.1, 0.9, 0.45, -0.35, -0.5, -0.5), l3w: P(0.3, 0.35, 0.75, 2.2, 0.5, 2.2, 0.6, -0.8, -0.4, -0.7), l3: P(-0.05, -0.2, 1.72, 0.2, -1.72, -0.2, 0.55, -0.45, -0.55, -0.45), l4w: P(-0.2, -0.3, 2.9, 0.4, -0.4, 1.8, 0.7, -1.2, -0.2, -0.5), l4: P(0.85, 0.35, 0.5, 0.05, -1.2, 1.0, 1.25, -1.6, -0.55, -0.9),
    hang: P(0.05, 0.35, -0.2, 0.5, -0.5, 0.7, 0.35, -0.75, -0.1, -0.95), slash: P(-0.3, -0.45, 2.85, 0.1, -1.0, 1.4, 0.6, -0.4, -0.65, -0.7),
  });

  // =====================================================================
  // CUT OUT OF THE NIGHT
  // =====================================================================
  let TILE = null; const PAT = new WeakMap();
  function tiles() {
    if (TILE) return TILE; TILE = []; const S = 320; for (let f = 0; f < 4; f++) {
      const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = U.rng(23); x.fillStyle = C.void; x.fillRect(0, 0, S, S);
      for (const [nx, ny, nr, col] of [[70, 80, 130, C.neb[0]], [230, 210, 140, C.neb[1]], [250, 50, 90, C.neb[2]], [80, 250, 100, C.neb[3]]]) for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const g = x.createRadialGradient(nx + ox, ny + oy, 0, nx + ox, ny + oy, nr); g.addColorStop(0, 'rgba(' + col + ',0.42)'); g.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); }
      for (let i = 0; i < 70; i++) { x.globalAlpha = (i + f) % 4 ? 1 : 0.3; x.fillStyle = C.star[i % 5 === 0 ? 0 : i % 7 === 0 ? 1 : 2]; x.beginPath(); x.arc(r() * S, r() * S, 0.8 + r() * 1.8, 0, TAU); x.fill(); } for (let i = 0; i < 6; i++) { x.globalAlpha = (i + f) % 4 ? 1 : 0.4; spark4(x, 20 + r() * (S - 40), 20 + r() * (S - 40), 6 + r() * 7, C.star[i % 3 ? 2 : 3]); } x.globalAlpha = 1; TILE.push(c);
    } return TILE;
  }
  /** a brush full of stars. (ox, oy): where the thing being painted is, so the sky in it stays put while it moves */
  function night(ctx, t, ox, oy) { let A = PAT.get(ctx); if (!A) { A = tiles().map((c) => ctx.createPattern(c, 'repeat')); PAT.set(ctx, A); } const p = A[Math.floor(t * 7) % 4]; if (p.setTransform && window.DOMMatrix) p.setTransform(new DOMMatrix([1, 0, 0, 1, -(ox || 0) * 0.8, -(oy || 0) * 0.8])); return p; }
  /** a shape cut out of the air: her two colours either side of it, white, black, and the sky in the middle. path(i) draws piece i of n */
  function cut(ctx, n, path, t, o) {
    o = o || {}; const g = o.g || 1; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const all = (w, c, dx) => { ctx.save(); if (dx) ctx.translate(dx, 0); ctx.strokeStyle = c; ctx.lineWidth = w * g; for (let i = 0; i < n; i++) { path(i); ctx.stroke(); } ctx.restore(); };
    all(9, C.cyan, -3 * g); all(9, C.pink, 3 * g); all(9, o.edge || '#ffffff'); all(4, C.ink); ctx.fillStyle = night(ctx, t, o.ox, o.oy); for (let i = 0; i < n; i++) { path(i); ctx.fill(); }
  }
  /** a crescent, open to the right */
  const moonPath = (ctx, R) => { ctx.beginPath(); ctx.arc(0, 0, R, 0.62, TAU - 0.62); ctx.quadraticCurveTo(R * 0.02, -R * 0.42, R * 0.02, 0); ctx.quadraticCurveTo(R * 0.02, R * 0.42, cos(0.62) * R, sin(0.62) * R); ctx.closePath(); };
  function moonArt(ctx, x, y, R, a, t, al) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = al === undefined ? 1 : al; cut(ctx, 1, () => moonPath(ctx, R), t, { ox: x, oy: y, g: 0.85 }); ctx.strokeStyle = C.l; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R * 0.84, 1.2, TAU - 1.2); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1; }
  /** something long and pointed that bends: her cloak, when it's angry. Q = [x0, y0, cx, cy, x1, y1] */
  function lashArt(ctx, q, w, k, t) {
    if (k <= 0.02) return; const N = 12, L = [], R = [], at = (u) => [(1 - u) * (1 - u) * q[0] + 2 * u * (1 - u) * q[2] + u * u * q[4], (1 - u) * (1 - u) * q[1] + 2 * u * (1 - u) * q[3] + u * u * q[5]]; for (let i = 0; i <= N; i++) { const u = i / N * k, a = at(u), b = at(u + 0.01), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, W = w * (0.35 + 1.1 * sin(PI * Math.min(1, 0.18 + i / N * 0.82))) * (i === N ? 0 : 1) * (1 - 0.45 * i / N), nx = -(b[1] - a[1]) / d * W, ny = (b[0] - a[0]) / d * W; L.push([a[0] + nx, a[1] + ny]); R.push([a[0] - nx, a[1] - ny]); }
    cut(ctx, 1, () => { ctx.beginPath(); for (const p of L) ctx.lineTo(p[0], p[1]); for (let i = N; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath(); }, t, { ox: q[4], oy: q[5], g: 0.62, edge: C.rim });
  }
  /** the hand. It hangs down from its arm: palm at (0, 0), claws below. o: { arm: how much arm, spread, curl, s } */
  function handArt(ctx, t, o) {
    const sp = o.spread === undefined ? 1 : o.spread, cu = o.curl || 0, F = []; for (let i = 0; i < 5; i++) {
      const j = i - 2, th = i === 0, x0 = th ? -46 : -20 + (i - 1) * 25, y0 = th ? -8 : 30 - Math.abs(i - 2.5) * 6, a = (th ? -0.95 : (i - 2.5) * 0.3) * sp + 0.03 * sin(t * 5 + i * 1.4), b = a - (th ? -1 : U.sign(j) || 0.3) * cu * 0.75 - (th ? -0.35 : j * 0.07), l1 = th ? 52 : 62 - Math.abs(i - 2.6) * 5, l2 = th ? 44 : 50, l3 = 40, c = b - (th ? -0.35 : (j || 0.4) * 0.16) * (1 + cu * 1.6), A = [x0, y0], B = [x0 + sin(a) * l1, y0 + cos(a) * l1], D = [B[0] + sin(b) * l2, B[1] + cos(b) * l2], T = [D[0] + sin(c) * l3, D[1] + cos(c) * l3];
      const n = (p, q, w) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / d * w, (q[0] - p[0]) / d * w]; }, n0 = n(A, B, 15), n1 = n(A, D, 12.5), n2 = n(B, T, 8.5); F.push([[A[0] + n0[0], A[1] + n0[1]], [B[0] + n1[0] * 1.12, B[1] + n1[1] * 1.12], [D[0] + n2[0] * 1.1, D[1] + n2[1] * 1.1], T, [D[0] - n2[0] * 1.1, D[1] - n2[1] * 1.1], [B[0] - n1[0] * 1.12, B[1] - n1[1] * 1.12], [A[0] - n0[0], A[1] - n0[1]]]);
    }
    const arm = o.arm || 300, w = (y) => 21 + 9 * sin(PI * U.clamp(-y / 260, 0, 1)); const paths = [() => { ctx.beginPath(); ctx.moveTo(-w(-60), -44); for (let y = -60; y >= -arm; y -= 60) ctx.lineTo(-w(y) + 3 * sin(y * 0.05 + t * 3), y); ctx.lineTo(-16, -arm); ctx.lineTo(16, -arm); for (let y = -Math.floor(arm / 60) * 60; y <= -60; y += 60) ctx.lineTo(w(y) + 3 * sin(y * 0.05 + t * 3), y); ctx.lineTo(w(-60), -44); ctx.closePath(); }, () => { ctx.beginPath(); ctx.moveTo(-22, -52); ctx.quadraticCurveTo(-60, -34, -54, 4); ctx.quadraticCurveTo(-44, 40, 0, 44); ctx.quadraticCurveTo(52, 44, 58, 14); ctx.quadraticCurveTo(58, -30, 22, -52); ctx.closePath(); }].concat(F.map((f) => () => { ctx.beginPath(); for (const p of f) ctx.lineTo(p[0], p[1]); ctx.closePath(); }));
    cut(ctx, paths.length, (i) => paths[i](), t, { ox: o.ox, oy: o.oy, g: 1.1 });
    // rings on it, and an eye in the back of it
    ctx.lineWidth = 4; for (const [y, c] of [[-74, C.pink], [-90, C.l]]) { ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, y, w(y) + 3, 7, 0, 0, PI); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.stroke(); } Q.eye(ctx, 0, -4, 25, PI / 2, o.eye === undefined ? 1 : o.eye, t, 11, o.hot || 0);
  }

  // =====================================================================
  // THE SPELLS
  // =====================================================================
  const near = (o, x, y, rx, ry) => { const h = o.hurtbox(); return Math.abs(h.x - x) < rx + h.hw && Math.abs(h.y - y) < ry + h.hh; };
  /** does a line go through somebody? */
  function crosses(o, x0, y0, x1, y1, g) { const h = o.hurtbox(), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 18); for (let i = 0; i <= n; i++) if (Math.abs(U.lerp(x0, x1, i / n) - h.x) < h.hw + g && Math.abs(U.lerp(y0, y1, i / n) - h.y) < h.hh + g) return true; return false; }
  const over = (e, m) => m.phase !== 'fight' && m.phase !== 'ult';

  /** a crescent the size of a door. Out one way, back the other */
  class Moon extends Thing {
    constructor(f, o) { super(Object.assign({ owner: f, f, wait4: true, R: 44, wait: 0.4, dur: 1.5, D: f.facing, tr: [], got: [0, 0] }, o)); this.x0 = f.x; this.x1 = edge(f, f.x + this.D * this.reach); }
    at(u) { const s = sin(PI * u), up = (u < 0.5) === this.high; return [U.lerp(this.x0, this.x1, s) , -108 + (up ? -92 : 54) * Math.abs(sin(TAU * u))]; }
    update(dt, m) {
      if (m.phase === 'ult') return; const p0 = this.t; this.t += dt; const t = this.t - this.wait, f = this.f; if (over(this, m) || f.hp <= 0) { this.dead = true; return; } if (t < 0) { this.x0 = f.x + this.D * 20; if (Math.random() < dt * 30) gather(this.x0, -108, 90, 1); return; }
      if (p0 < this.wait) { Au().play('slash', 0.9); Au().play('whoosh', 0.8); } const u = t / this.dur; if (u >= 1) { this.dead = true; conjure(this.x, this.y, 40, 6); return; } if (u > 0.5) this.x0 = U.damp(this.x0, f.x, 3, dt); [this.x, this.y] = this.at(u); this.a = (this.a || 0) + dt * 17 * this.D; this.tr.push([this.x, this.y, this.a]); if (this.tr.length > 6) this.tr.shift(); if (Math.random() < dt * 40) FX.add({ type: 'mote', x: this.x, y: this.y, vx: U.rand(-60, 60), vy: U.rand(-60, 60), life: 0.4, size: U.rand(3, 6), color: Math.random() < 0.5 ? C.prgb : C.lrgb, add: false });
      const leg = u < 0.5 ? 0 : 1, o = f.opp; if (!this.got[leg] && u > 0.03 && u < 0.97 && o.hp > 0 && near(o, this.x, this.y, this.R * 0.72, this.R * 0.72)) if (strike(f, { dmg: 22, kb: [250, -260], stun: 0.42, launch: leg === 1, kbDir: leg ? -this.D : this.D }, this.x, this.y)) this.got[leg] = 1;
    }
    paint(ctx) {
      const t = this.t - this.wait; if (t < 0) { const k = U.clamp(this.t / this.wait, 0, 1); ctx.globalAlpha = 0.75 * k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.setLineDash([4, 16]); ctx.lineCap = 'round'; ctx.lineDashOffset = -this.t * 90; ctx.beginPath(); for (let i = 0; i <= 30 * k; i++) { const p = this.at(i / 30); ctx.lineTo(p[0], p[1]); } ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; moonArt(ctx, this.x0 + this.D * 16, -108 + (this.high ? -46 : 30), this.R * U.ease.outBack(k) * 0.8, this.t * 9, this.t); return; }
      this.tr.forEach((q, i) => { if (i < this.tr.length - 1) { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(q[2]); ctx.globalAlpha = 0.07 * (i + 1); ctx.fillStyle = i % 2 ? C.pink : C.rim; moonPath(ctx, this.R * 0.96); ctx.fill(); ctx.restore(); } }); ctx.globalAlpha = 1; if (this.x !== undefined) moonArt(ctx, this.x, this.y, this.R, this.a, this.t);
    }
  }

  /** a star that's gone out. It wants company */
  class Hole extends Thing {
    constructor(f, x, y, o) { super(Object.assign({ owner: f, f, wait4: true, x, y, R: 172, open: 0.45, pull: 1.3, k: 0, sh: [], n: 0 }, o)); conjure(x, y, 110, 22); Au().play('charge', 1); Au().play('rumble', 0.6); }
    update(dt, m) {
      if (m.phase === 'ult') { this.dead = true; return; } const p0 = this.t; this.t += dt; const t = this.t, f = this.f, o = f.opp, B = this.open + this.pull, on = (x) => p0 < x && t >= x; if (over(this, m) && t < B) { this.dead = true; return; }
      if (t < B) {
        this.k = U.ease.outBack(U.clamp(t / this.open, 0, 1)) * (1 - 0.75 * U.clamp((t - B + 0.16) / 0.16, 0, 1)); if (Math.random() < dt * 50) gather(this.x, this.y, 330, 2); if (t < this.open) return; const u = (t - this.open) / this.pull, dx = this.x - o.x, v = (130 + 120 * u) * U.clamp(1.3 - Math.abs(dx) / 1100, 0.25, 1.2);
        if (o.hp > 0 && o.state !== 'dash' && o.state !== 'down' && o.state !== 'getup' && Math.abs(dx) > 10) o.x = edge(f, o.x + U.sign(dx) * Math.min(Math.abs(dx), v * dt)); m.cam.shake(1 + 2 * u); return;
      }
      if (on(B)) {
        const x = this.x, y = this.y; if (o.hp > 0 && near(o, x, y, this.R * 0.82, this.R * 0.82)) strike(f, { dmg: 34, kb: [430, -620], launch: true, heavy: true }, x, y); pop(x, y, 42, 900); FX.ring(x, y, { r0: 20, r1: this.R * 1.08, life: 0.3, color: '255,255,255', w: 20, add: false }); FX.ring(x, y, { r0: 10, r1: this.R * 1.6, life: 0.5, color: C.rgb, w: 11, add: false }); FX.ring(x, y, { r0: 6, r1: this.R * 1.3, life: 0.4, color: C.prgb, w: 7, add: false }); burst(m, x, Math.min(0, y + 60), 1.5); wave(m, x, 16); m.cam.shake(16); m.cam.zoomPunch(0.05); m.flash(C.lrgb, 0.25); Au().play('boom', 1.2); Au().play('shatter', 0.8);
        for (let i = 0; i < this.n; i++) { const a = -PI * (0.04 + 0.92 * i / (this.n - 1)); this.sh.push({ x: x + cos(a) * 40, y: y + sin(a) * 40, vx: cos(a) * 640, vy: sin(a) * 640 - 60, a: a, t: 0 }); }
      }
      for (const s of this.sh) { s.t += dt; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += 14 * dt; if (s.y > -10 && !s.gone) { s.gone = true; pop(s.x, -8, 5, 260); FX.ring(s.x, -3, { r0: 5, r1: 44, life: 0.2, color: C.prgb, w: 4, flat: 0.3, add: false }); } if (!s.gone && !this.hitS && o.hp > 0 && s.t > 0.08 && near(o, s.x, s.y, 14, 14)) { s.gone = true; if (strike(f, { dmg: 15, kb: [170, -200], stun: 0.34, noCombo: true }, s.x, s.y)) this.hitS = true; } }
      if (t > B + 0.4 && this.sh.every((s) => s.gone || s.t > 2)) this.dead = true;
    }
    paint(ctx) {
      const t = this.t, B = this.open + this.pull, x = this.x, y = this.y, k = this.k; for (const s of this.sh) if (!s.gone) { spark4(ctx, s.x, s.y, 27, C.ink, s.a); spark4(ctx, s.x, s.y, 21, C.pink, s.a); spark4(ctx, s.x, s.y, 12, '#ffffff', s.a); }
      if (t >= B) return; const hot = t > B - 0.42, r = 46 * Math.max(0, k), u = U.clamp(t / B, 0, 1);
      ctx.save(); ctx.globalAlpha = 0.07 + 0.11 * u; ctx.fillStyle = hot ? HOT : C.main; ctx.beginPath(); ctx.arc(x, y, this.R, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.95; ctx.setLineDash([24, 15]); ctx.lineDashOffset = -t * 110; for (const [w, c] of [[8, C.ink], [4, hot ? HOT : '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, this.R * Math.min(1, t / 0.25), 0, TAU); ctx.stroke(); } ctx.setLineDash([]); ctx.lineCap = 'round';
      // what's going round it, and in
      for (let i = 0; i < 12; i++) { const q = (i / 12 + t * 0.8) % 1, R = (this.R * 1.25 - this.R * 0.95 * q) * k, a = i * 2.4 + t * 3 + q * 3.4; if (R < 4) continue; for (const [w, c] of [[8, C.ink], [4, i % 3 ? C.rim : i % 2 ? C.pink : C.cyan]]) { ctx.globalAlpha = Math.min(1, q * 3) * Math.min(1, k); ctx.strokeStyle = c; ctx.lineWidth = w * (1.25 - q * 0.6); ctx.beginPath(); ctx.arc(x, y, R, a, a + 0.8 + q); ctx.stroke(); } } ctx.globalAlpha = 1;
      const disc = (a0, a1) => { for (const [rx, ry, w, c] of [[2.35, 0.52, r * 0.62, C.ink], [2.35, 0.52, r * 0.46, C.main], [2.2, 0.48, r * 0.3, C.pink], [2.02, 0.43, r * 0.13, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(0.1, w); ctx.beginPath(); ctx.ellipse(x, y, r * rx, r * ry, -0.2, a0, a1); ctx.stroke(); } };
      if (r > 2) { disc(PI, TAU); for (const [R, c] of [[1.34, 'rgba(' + C.rgb + ',0.5)'], [1.2, C.pink], [1.1, '#ffffff'], [1, '#050309']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * R * (1 + 0.03 * sin(t * 24)), 0, TAU); ctx.fill(); } disc(0, PI); } ctx.restore(); ctx.globalAlpha = 1;
    }
  }

  /** shapes she can see up there. Every one of them has a line through (0, 0): that's you */
  const SHAPES = [
    { p: [[-385, -20], [-262, -330], [-128, -90], [0, -14], [128, -90], [262, -330], [385, -20]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
    { p: [[-430, -320], [-270, -190], [-215, -42], [0, -30], [215, -42], [270, -190], [430, -320], [0, -240]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [1, 7], [7, 5]] },
    { p: [[-345, -150], [-160, -285], [0, -325], [160, -285], [345, -150], [175, -38], [0, -14], [-175, -38]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]] },
    { p: [[-300, -350], [-130, -170], [0, -20], [165, -150], [330, -34], [80, -345]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [1, 5]] },
  ];
  class Stars extends Thing {
    constructor(f, x, S, flip, wait) { super({ owner: f, f, wait4: true, x, wait: wait || 1.05, S, seen: 0 }); this.P = S.p.map(([a, b]) => [edge(f, x + a * flip), b]); }
    update(dt, m) {
      if (m.phase === 'ult') { this.dead = true; return; } const p0 = this.t; this.t += dt; const t = this.t, A = this.wait, f = this.f, o = f.opp, on = (x) => p0 < x && t >= x; if (over(this, m) && t < A) { this.dead = true; return; }
      const n = Math.min(this.P.length, Math.floor(t / 0.055) + 1); while (this.seen < n) { const q = this.P[this.seen]; FX.add({ type: 'flare', x: q[0], y: q[1], life: 0.3, size: 34, rot: 0.3, color: C.prgb, add: false }); Au().play('tinkle', 0.45, this.seen); this.seen++; }
      if (on(A)) { Au().play('laser', 0.8); Au().play('boom', 0.5); m.cam.shake(9); for (const [a, b] of this.S.e) { const p = this.P[a], q = this.P[b]; for (let i = 1; i < 5; i++) pop(U.lerp(p[0], q[0], i / 5), U.lerp(p[1], q[1], i / 5), 1, 260, 40); } for (const p of this.P) if (p[1] > -60) { FX.decal(p[0], 0, 44, 'crack', 3); FX.dust(p[0], 0, 3); } }
      if (t >= A && t < A + 0.2 && !this.got && o.hp > 0) for (const [a, b] of this.S.e) { const p = this.P[a], q = this.P[b]; if (crosses(o, p[0], p[1], q[0], q[1], 5)) { const h = o.hurtbox(); if (strike(f, { dmg: 27, kb: [240, -480], launch: true, heavy: true }, h.x - (U.sign(h.x - this.x) || 1) * 10, h.y)) this.got = true; break; } }
      if (t > A + 0.5) this.dead = true;
    }
    paint(ctx) {
      const t = this.t, A = this.wait, hot = t > A - 0.3 && t < A, on = t >= A, al = on ? 1 - U.clamp((t - A - 0.18) / 0.3, 0, 1) : 1, seg = (a, b, k) => { const p = this.P[a], q = this.P[b]; ctx.moveTo(p[0], p[1]); ctx.lineTo(U.lerp(p[0], q[0], k), U.lerp(p[1], q[1], k)); }; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.globalAlpha = al;
      if (!on) { const k = (i) => U.clamp((t - 0.14 - i * 0.055) / 0.2, 0, 1); ctx.setLineDash(hot ? [] : [3, 13]); ctx.lineDashOffset = -t * 70; for (const [w, c] of [[hot ? 9 : 8, C.ink], [hot ? 4.5 : 4, hot ? HOT : '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); this.S.e.forEach(([a, b], i) => { if (k(i) > 0) seg(a, b, k(i)); }); ctx.stroke(); } ctx.setLineDash([]); }
      else { const w = 1 - U.clamp((t - A - 0.1) / 0.38, 0, 1); for (const [g, c] of [[34, 'rgba(' + C.rgb + ',0.35)'], [21, C.ink], [16, C.pink], [6.5, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(0.5, g * w * (1 + 0.15 * sin(t * 90))); ctx.beginPath(); for (const [a, b] of this.S.e) seg(a, b, 1); ctx.stroke(); } }
      for (let i = 0; i < this.seen; i++) { const p = this.P[i], g = U.ease.outBack(U.clamp((t - i * 0.055) / 0.16, 0, 1)) * (on ? 1.7 : 1 + 0.12 * sin(t * 12 + i * 2)); spark4(ctx, p[0], p[1], 27 * g, C.ink, t * 0.8 + i); spark4(ctx, p[0], p[1], 21 * g, hot ? HOT : i % 2 ? C.pink : C.rim, t * 0.8 + i); spark4(ctx, p[0], p[1], 11 * g, '#ffffff', t * 0.8 + i); } ctx.restore(); ctx.globalAlpha = 1;
    }
  }

  /** one of the ones who walk ahead of her */
  class Shade extends Thing {
    constructor(f, x0, x1, y, wait) { super({ owner: f, f, wait4: true, x0, x1, y, wait, D: U.sign(x1 - x0) || 1, run: 0.36, tr: [] }); this.pup = new SL.Puppet(f.def, f.pup.scale || 1); this.pup.snap(K.glide); this.pup.fx.flare = 1; this.pup.fx.crown = 0; this.pup.fx.rage = 1; this.pup.place(x0, y, this.D, false); }
    update(dt, m) {
      if (m.phase === 'ult') { this.dead = true; return; } const p0 = this.t; this.t += dt; const t = this.t - this.wait, f = this.f, o = f.opp; if (over(this, m) || f.hp <= 0) { this.dead = true; return; } this.pup.fx.flare = 1; this.pup.update(dt); if (t < 0) return; if (p0 < this.wait) { Au().play('whoosh', 0.8); pop(this.x0, this.y - 60, 8, 300); }
      const u = Math.min(1, t / this.run), x = U.lerp(this.x0, this.x1, u); this.pup.place(x, this.y, this.D, false); this.tr.push(x); if (this.tr.length > 6) this.tr.shift(); if (!this.got && u < 1 && o.hp > 0 && near(o, x, this.y - 60, 40, 44)) { this.got = true; FX.slash(x + this.D * 20, this.y - 66, { r: 88, a0: -1.3, a1: 0.9, dir: this.D, color: C.rgb, w: 24, life: 0.2 }); strike(f, { dmg: 16, kb: [170, -210], stun: 0.45, noCombo: true, kbDir: this.D }, x, o.y - 60); }
      if (u >= 1 && t > this.run + 0.26) this.dead = true;
    }
    paint(ctx) {
      const t = this.t - this.wait, y = this.y - 66, k0 = t < 0 ? U.clamp(this.t / 0.16, 0, 1) : 1 - U.clamp((t - 0.1) / 0.25, 0, 1), k1 = U.clamp((t + 0.2) / 0.2, 0, 1) * (1 - U.clamp((t - this.run) / 0.24, 0, 1)); slit(ctx, this.x0, y, 168, k0, this.t, 3); slit(ctx, this.x1, y, 168, k1, this.t, 8);
      if (t < 0) { const hot = t > -0.2, u = 1 + t / this.wait; ctx.save(); ctx.globalAlpha = hot ? 0.26 : 0.12; ctx.fillStyle = hot ? HOT : '#ffffff'; const a = Math.min(this.x0, this.x1), L = Math.abs(this.x1 - this.x0); ctx.fillRect(a, y - 34, L, 70); ctx.globalAlpha = 0.9; for (let i = 0; i < 6; i++) { const x = this.x0 + this.D * L * ((i / 6 + this.t * 0.9) % 1); ctx.beginPath(); ctx.moveTo(x, y - 13); ctx.lineTo(x + this.D * 17, y); ctx.lineTo(x, y + 13); ctx.lineTo(x + this.D * 6, y); ctx.closePath(); ctx.fill(); } ctx.restore(); if (u < 0) ctx.globalAlpha = 1; return; }
      if (t >= this.run) return; const p = this.pup, x0 = p.x; this.tr.forEach((x, i) => { if (i > 4) return; ctx.save(); ctx.translate(x - x0, 0); p.alpha = 0.08 + i * 0.05; p.draw(ctx); ctx.restore(); }); ctx.save(); for (const [dx, c] of [[-4, C.cyan], [4, C.pink]]) { ctx.save(); ctx.translate(dx, 0); p.alpha = 1; p.draw(ctx, { sil: c }); ctx.restore(); } ctx.restore(); p.alpha = 0.94; p.draw(ctx); p.alpha = 1;
    }
  }

  /** the arm that comes out of the tear, and what it's for */
  class LongHand extends Thing {
    constructor(f, n) { super({ owner: f, f, wait4: true, n, i: 0, x: f.opp.x, y: -520, s: 0, gone: 0, hit: false, w: 1.0 }); this.tx = this.x; Au().play('shatter', 0.8); Au().play('screech', 0.25); Au().play('rumble', 0.7); }
    update(dt, m) {
      if (m.phase === 'ult') { this.dead = true; return; } this.t += dt; const f = this.f, o = f.opp, first = this.i === 0; if (over(this, m) || f.hp <= 0) { this.gone += dt * 4; if (this.gone >= 1) this.dead = true; return; }
      if (this.i >= this.n) { this.gone += dt * 3; this.y = U.damp(this.y, -640, 7, dt); if (this.gone >= 1) this.dead = true; return; }
      const p0 = this.s; this.s += dt; const s = this.s, TR = first ? 0.82 : 0.46, LK = 0.27, A = TR + LK, on = (x) => p0 < x && s >= x; this.tr = U.clamp(s / TR, 0, 1);
      if (s < TR) { this.x = U.damp(this.x, edge(f, o.x + o.vx * 0.08), first ? 7 : 10, dt); this.y = U.damp(this.y, -352 + 8 * sin(this.t * 6), 7, dt); this.tx = U.damp(this.tx, this.x, 3, dt); return; } if (on(TR)) { this.lock = true; Au().play('snap', 0.9); }
      if (s < A) { this.y = U.damp(this.y, -410, 12, dt); return; } if (s < A + 0.07) { this.y = U.lerp(-410, -66, (s - A) / 0.07); return; }
      if (on(A + 0.07)) { this.y = -66; const x = this.x; if (o.hp > 0 && near(o, x, -60, 92, 66)) strike(f, { dmg: 35, kb: [360, -680], launch: true, heavy: true, guardBreak: true }, x - (U.sign(o.x - x) || 1), -60); burst(m, x, 0, 1.5, { layer: 'back' }); FX.decal(x, 0, 200, 'crack', 7); FX.debris(x, 0, 12, '90,60,150'); FX.ring(x, -4, { r0: 30, r1: 280, life: 0.4, color: C.rgb, w: 13, flat: 0.2, add: false }); wave(m, x, 20); m.cam.shake(17); m.cam.zoomPunch(0.05); Au().play('boom', 1.2); Au().play('heavy', 1); }
      if (s > A + 0.42) { this.s = 0; this.i++; this.lock = false; }
    }
    paint(ctx) {
      const t = this.t, k = U.ease.outBack(U.clamp(t / 0.3, 0, 1)) * (1 - U.clamp(this.gone, 0, 1)), s = this.s, live = this.i < this.n && s < (this.i ? 0.46 : 0.82) + 0.34, x = this.x, hot = this.lock;
      if (live) { ctx.save(); ctx.globalAlpha = hot ? 0.28 : 0.1 + 0.08 * (this.tr || 0); ctx.fillStyle = hot ? HOT : '#ffffff'; ctx.fillRect(x - 92, this.y + 90, 184, Math.max(0, -this.y - 90)); ctx.globalAlpha = 1; for (const [w, c] of [[9, C.ink], [4.5, hot ? HOT : '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, 3, 96 + 46 * (1 - (this.tr || 0)), 17 + 8 * (1 - (this.tr || 0)), 0, 0, TAU); ctx.stroke(); } ctx.fillStyle = 'rgba(11,8,18,0.5)'; ctx.beginPath(); ctx.ellipse(x, 4, 74, 12, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      rift(ctx, this.tx, -560, 560, 170, k, 0.05, t, {}); ctx.save(); ctx.beginPath(); ctx.rect(x - 700, -565, 1400, 569); ctx.clip(); ctx.translate(x, this.y); const lean = Math.atan2(this.x - this.tx, 460) * 0.8; ctx.rotate(-lean); const dn = this.y > -90, z = 1.12; ctx.scale(z, z); if (this.gone < 1) handArt(ctx, t, { arm: 700, spread: dn ? 2.0 : hot ? 1.45 : 1.05, curl: dn ? -0.25 : hot ? 0.1 : 0.62 + 0.2 * sin(t * 4), hot: hot ? 1 : 0, ox: x, oy: this.y }); ctx.restore(); ctx.globalAlpha = 1;
    }
  }

  const abilities = [
    {
      name: 'Waxing Moons', cd: 4, desc: 'Two crescents, out one way and back the other. One goes high when one goes low.', ai: { range: [170, 1000], w: 1.9 }, warn: { t: 0.44, range: 900, block: true },
      update(f, t) {
        const n = 1 + stage(f), D = f.facing; f.vx = U.damp(f.vx, 0, 10, 1 / 60); f.pup.fx.hand = f.pup.fx.handB = 1; for (let i = 0; i < n; i++) if (f.at(0.04 + i * 0.3)) f.m.addEnt(new Moon(f, { D, high: i % 2 === 1, reach: U.clamp(Math.abs(f.opp.x - f.x) + 210, 420, 900), dur: 1.5 + (i > 1 ? 0.2 : 0) }));
        const q = (t - 0.44) % 0.3, go = t > 0.44 && t < 0.44 + (n - 1) * 0.3 + 0.26; f.pup.fx.flare = 0.8; f.pose(t < 0.42 ? K.gather : go ? (q < 0.16 ? K.fling : K.gather) : K.idle, go ? 34 : 18); return t >= 0.44 + (n - 1) * 0.3 + 0.42;
      },
    },
    {
      name: 'Dead Star', cd: 8, desc: 'A star that went out a long time ago. It pulls, and pulls, and then it lets go.', ai: { range: [100, 1100], w: 1.5, setup: true }, warn: { t: 1.2, range: 1100 },
      update(f, t, dt) {
        const s = stage(f); f.vx = 0; f.pup.fx.hand = 1; if (f.at(0.2)) { const o = f.opp, D = U.sign(f.x - o.x) || 1; f.m.addEnt(new Hole(f, U.clamp(o.x + D * 90, 130, f.m.arena.width - 130), -126, { n: s > 2 ? 9 : s > 1 ? 6 : 0 })); } if (t > 0.2 && t < 0.9) { f.pup.fx.handB = 1; if (Math.random() < dt * 20) gather(f.pup.J.hF.x, f.pup.J.hF.y, 70, 1); }
        f.keys([[0, K.pinch], [0.18, K.pinch], [0.28, K.open, E], [0.85, K.open], [1.0, K.idle]], t, 22); return t >= 1.0;
      },
    },
    {
      name: 'Constellation', cd: 6.6, desc: 'She joins the dots. You\'re one of the dots.', ai: { range: [120, 1200], w: 1.6, setup: true }, warn: { t: 1.0, range: 1200, jump: true },
      start(f) { f.d.S = U.shuffle(SHAPES.slice()); },
      update(f, t) {
        const n = stage(f), G = 0.78; f.vx = 0; f.pup.fx.hand = 1; for (let i = 0; i < n; i++) if (f.at(0.14 + i * G)) { const o = f.opp; f.m.addEnt(new Stars(f, o.x + o.vx * 0.12, f.d.S[i], Math.random() < 0.5 ? 1 : -1, 1.05)); }
        const last = 0.14 + (n - 1) * G; f.pose(t < last + 0.5 ? K.trace : t < last + 0.78 ? K.fist : K.idle, 16); if (t < last + 0.5) { f.pup.tgt[2] += 0.35 * sin(t * 9); f.pup.tgt[3] += 0.3 * cos(t * 7); } return t >= last + 0.92;
      },
    },
    {
      name: 'Procession', cd: 6.4, desc: 'She leaves the room. A few of her come through it, one after the other, and the last one\'s the real one.', ai: { range: [0, 1200], w: 1.25 }, warn: { t: 0.7, range: 1200, block: true },
      start(f) { const x = f.x, y = f.y; f.d.x0 = x; f.d.n = 1 + stage(f); f.m.addEnt(new Thing({ owner: f, wait4: true, layer: 'back', step() { return this.t > 0.42; }, paint(c) { const u = this.t / 0.42; slit(c, x, y - 66, 172, u < 0.35 ? u / 0.35 : 1 - (u - 0.35) / 0.65, this.t + 3, 4); } })); conjure(x, y - 66, 60, 10); Au().play('teleport', 1); f.d.S = Math.random() < 0.5 ? 1 : -1; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, G = 0.44, W = 0.42, X = f.pup.fx, last = 0.22 + d.n * G; f.vx = f.vy = 0; X.flare = 1;
        if (t < last + W) {
          f.inv = Math.max(f.inv, 0.08); f.passThrough = true; f.pup.alpha = t < 0.16 ? 1 - t / 0.16 : 0; f.pose(K.hush, 30); f.onGround = true;
          for (let i = 0; i < d.n; i++) if (f.at(0.22 + i * G)) { const S = i % 2 ? -d.S : d.S, x = o.x, y = i % 3 === 1 ? -118 : 0; m.addEnt(new Shade(f, edge(f, x - S * 440), edge(f, x + S * 440), y, W)); }
          if (f.at(last)) { const S = d.n % 2 ? -d.S : d.S; d.D = S; d.a = edge(f, o.x - S * 420); d.b = edge(f, o.x + S * 70); m.addEnt(new Thing({ owner: f, wait4: true, layer: 'back', step() { return this.t > W + 0.4; }, paint(c) { const u = this.t; slit(c, d.a, -66, 184, u < 0.18 ? u / 0.18 : 1 - U.clamp((u - W - 0.1) / 0.28, 0, 1), u, 9); if (u < W) { const hot = u > W - 0.2, A = Math.min(d.a, d.b + d.D * 90), L = Math.abs(d.b + d.D * 90 - d.a); c.globalAlpha = hot ? 0.28 : 0.13; c.fillStyle = hot ? HOT : '#ffffff'; c.fillRect(A, -110, L, 92); c.globalAlpha = 1; for (let i = 0; i < 5; i++) { const x = d.a + d.D * L * ((i / 5 + u * 1.1) % 1); c.beginPath(); c.moveTo(x, -82); c.lineTo(x + d.D * 24, -64); c.lineTo(x, -46); c.lineTo(x + d.D * 8, -64); c.closePath(); c.fill(); } } } })); conjure(d.a, -66, 70, 12); } if (t > 0.18) f.x = U.damp(f.x, d.a === undefined ? o.x - d.S * 200 : d.a, 5, dt); return false;
        }
        const s = t - last - W; if (!d.out) { d.out = true; f.x = d.a; f.y = 0; f.facing = d.D; f.onGround = true; f.pup.resetRoot = true; f.pup.kc = null; f.pup.snap(K.glide); f.pup.alpha = 1; f.inv = 0; Au().play('whoosh', 1); Au().play('sonic', 0.6); m.cam.shake(6); }
        if (s < 0.2) { f.x = U.lerp(d.a, d.b, U.ease.inOut(s / 0.2)); f.pose(K.glide, 40); f.ghost(0.12); return false; }
        f.passThrough = false; X.hand = X.handB = 1; if (!d.cutUp) { d.cutUp = true; f.x = d.b; f.hitbox({ life: 0.09, flip: false, ox: -d.D * 20, oy: -84, hw: 106, hh: 88, dmg: 27, kb: [260, -700], launch: true, heavy: true, kbDir: d.D, clash: false }); f.pup.snap(K.slash); for (let i = 0; i < 3; i++) FX.slash(f.x - d.D * (8 - i * 10), f.y - 72, { r: 128 - i * 22, a0: 1.5 + i * 0.05, a1: -1.7, dir: d.D, color: i % 2 ? C.prgb : i ? C.lrgb : C.rgb, w: 30 - i * 8, life: 0.25 }); burst(m, f.x, 0, 0.9); Au().play('slash', 1); m.cam.shake(8); }
        f.pose(s < 0.52 ? K.slash : K.idle, 16); return s >= 0.74;
      },
      cancel(f) { f.pup.alpha = 1; f.passThrough = false; },
    },
    {
      name: 'The Long Arm', cd: 8.2, desc: 'The sky opens over your head and a hand comes out of it. It\'s looking for you.', ai: { range: [150, 1200], w: 1.5 }, warn: { t: 1.0, range: 1300, jump: false },
      update(f, t) {
        const n = stage(f), T = (i) => 0.12 + (i ? 1.51 + (i - 1) * 1.15 + 0.73 : 1.09); f.vx = 0; f.pup.fx.hand = 1; if (f.at(0.12)) f.m.addEnt((f.d.h = new LongHand(f, n))); const h = f.d.h, dn = h && h.y > -160, end = T(n - 1) + 0.42; f.pup.fx.halo = U.clamp(t / 0.3, 0, 1) * (t > end - 0.3 ? 0 : 1); f.pose(t > end - 0.05 ? K.idle : dn ? K.down : h && h.lock ? K.raise : K.trace, dn ? 40 : 14); if (h && !dn && !h.lock) f.pup.tgt[2] += 0.2 * sin(t * 6); return t >= end;
      },
      cancel(f) { f.pup.fx.halo = 0; if (f.d.h) { f.d.h.i = f.d.h.n; f.d.h.lock = false; } },
    },
  ];

  // ---------------- the string: she doesn't lift a finger. The cloak does it ----------------
  /** f's cloak, from her shoulders to (dx, dy) in front of her, by way of (cx, cy) */
  function lash(f, cx, cy, dx, dy, w, life, dt0) { const D = f.facing; f.pup.fx.flare = 1; f.m.addEnt(new Thing({ owner: f, wait4: true, life: life || 0.24, t: -(dt0 || 0), step() { return this.t > this.life; }, paint(c) { if (this.t < 0) return; const u = this.t / this.life, k = u < 0.28 ? U.ease.out(u / 0.28) : u < 0.55 ? 1 : 1 - U.ease.inOut((u - 0.55) / 0.45), J = f.pup.J, x = J.neck.x - D * 5, y = J.neck.y + 6; lashArt(c, [x, y, f.x + D * cx, f.y + cy, f.x + D * dx, f.y + dy], w, k, this.t + 1); } })); }
  /** and what comes up out of the floor when she tells it to */
  function thorn(f, x, h, w, lean, wait) { f.m.addEnt(new Thing({ owner: f, wait4: true, t: -wait, step(dt) { if (!this.up && this.t >= 0) { this.up = true; pop(x, -10, 6, 340); FX.decal(x, 0, 50, 'crack', 3); FX.dust(x, 0, 3); } return this.t > 0.5; }, paint(c) { if (this.t < 0) return; const u = this.t / 0.5, k = u < 0.16 ? U.ease.outBack(u / 0.16) : u < 0.6 ? 1 : 1 - U.ease.inOut((u - 0.6) / 0.4); c.save(); c.beginPath(); c.rect(x - 200, -500, 400, 502); c.clip(); lashArt(c, [x, 14, x - lean * 0.2, -h * 0.5 * k, x + lean * k, -h * k], w, 1, this.t); c.restore(); } })); }
  const tick = (f, x, y, r) => { FX.ring(f.x + f.facing * x, f.y + y, { r0: 6, r1: r, life: 0.2, color: C.prgb, w: 5, add: false }); pop(f.x + f.facing * x, f.y + y, 5, 280); };
  const combo = [
    { dur: 0.42, cancel: 0.27, lunge: 60, keys: [[0, K.gather], [0.1, K.gather], [0.15, K.l1, E], [0.3, K.l1], [0.42, K.idle]], hits: [{ t: 0.15, life: 0.07, ox: 104, oy: -76, hw: 96, hh: 26, dmg: 14, kb: [220, -30], stun: 0.38, clash: false }], fx(f) { if (f.at(0.09)) { lash(f, 60, -150, 196, -70, 11, 0.28); Au().play('slice', 0.6); } if (f.at(0.15)) tick(f, 186, -70, 46); } },
    { dur: 0.46, cancel: 0.3, lunge: 80, keys: [[0, K.gather], [0.1, K.gather], [0.16, K.l2, E], [0.32, K.l2], [0.46, K.idle]], hits: [{ t: 0.16, life: 0.08, ox: 92, oy: -112, hw: 80, hh: 74, dmg: 16, kb: [170, -90], stun: 0.42, clash: false }], fx(f) { if (f.at(0.1)) { lash(f, 30, -190, 166, -168, 10, 0.3); lash(f, 90, -40, 176, -82, 10, 0.3, 0.03); Au().play('slice', 0.6); Au().play('whoosh', 0.5); } if (f.at(0.17)) { tick(f, 160, -164, 42); tick(f, 170, -84, 42); } } },
    { dur: 0.52, cancel: 0.34, lunge: 40, keys: [[0, K.l3w], [0.13, K.l3w], [0.18, K.l3, E], [0.36, K.l3], [0.52, K.idle]], hits: [{ t: 0.18, life: 0.1, flip: false, ox: 0, oy: -66, hw: 142, hh: 42, dmg: 18, kb: [250, -80], stun: 0.48, clash: false }], fx(f) { f.pup.fx.handB = f.pup.fx.hand = 0.8; if (f.at(0.12)) { lash(f, 80, -130, 150, -56, 12, 0.32); lash(f, -80, -130, -150, -56, 12, 0.32); for (const [r, c, w] of [[142, C.rgb, 30], [120, C.prgb, 14]]) { FX.slash(f.x, f.y - 66, { r, a0: -2.6, a1: 2.6, dir: f.facing, color: c, w, life: 0.26 }); } Au().play('whoosh', 1); Au().play('slash', 0.6); } } },
    { dur: 0.84, cancel: 0.68, lunge: 0, keys: [[0, K.l4w], [0.2, K.l4w], [0.26, K.l4, E], [0.58, K.l4], [0.84, K.idle]], hits: [{ t: 0.27, life: 0.14, ox: 134, oy: -78, hw: 112, hh: 84, dmg: 24, kb: [210, -820], launch: true, heavy: true, clash: false }], fx(f) { f.pup.fx.hand = 1; if (f.at(0.03)) gather(f.pup.J.hF.x, f.pup.J.hF.y, 80, 8); if (f.at(0.25)) { const D = f.facing; for (let i = 0; i < 4; i++) thorn(f, f.x + D * (62 + i * 56), 120 + i * 16, 15, D * (18 + i * 6), i * 0.03); f.m.cam.shake(9); wave(f.m, f.x + D * 120, 12); Au().play('boom', 0.7); Au().play('shatter', 0.4); } } },
  ];
  const air = { dur: 0.52, cancel: 0.34, grav: 0.55, keys: [[0, K.b0], [0.1, K.gather], [0.16, K.l3, E], [0.52, K.l3]], hits: [{ t: 0.15, life: 0.14, ox: 44, oy: -8, hw: 78, hh: 74, dmg: 21, kb: [190, 480], stun: 0.42, heavy: true, clash: false }], fx(f) { if (f.at(0.09)) { lash(f, 90, -60, 104, 64, 12, 0.34); lash(f, 30, -10, 30, 70, 11, 0.34, 0.03); lash(f, 130, -110, 136, 20, 10, 0.34, 0.05); Au().play('slice', 0.8); } } };

  // =====================================================================
  // TOTALITY
  // =====================================================================
  /** the sun, or what's left of it. k: how much of it is covered; c: how much of the crown of it you can see */
  function sun(ctx, x, y, R, k, cr, t) {
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; for (let j = 0; j < 3; j++) { if (cr <= 0.01) break; const n = 34, r = U.rng(60 + j * 7); ctx.globalAlpha = [0.3, 0.5, 0.92][j] * Math.min(1, cr * 1.4); ctx.fillStyle = [C.main, C.pink, C.puff][j]; ctx.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + (j - 1) * t * 0.09, l = i % 2 ? 1.02 : 1.1 + (r() * 0.75 + 0.18 * sin(t * 4 + i * 1.9)) * [1.05, 0.66, 0.3][j] * cr; ctx.lineTo(cos(a) * R * l, sin(a) * R * l); } ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 1; const g = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R); g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, C.b0); g.addColorStop(1, C.pink); if (k < 1) { ctx.fillStyle = 'rgba(' + C.prgb + ',0.25)'; ctx.beginPath(); ctx.arc(0, 0, R * 1.22, 0, TAU); ctx.fill(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.save(); ctx.clip(); }
    const mx = (1 - U.clamp(k, 0, 1)) * R * 2.2; ctx.fillStyle = k < 1 ? '#0a0614' : night(ctx, t, x, y); ctx.beginPath(); ctx.arc(mx, -mx * 0.12, R * 1.01, 0, TAU); ctx.fill(); if (k < 1) ctx.restore(); else { ctx.fillStyle = 'rgba(8,4,16,0.55)'; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R * 1.02, 0, TAU); ctx.stroke(); } ctx.restore(); ctx.globalAlpha = 1;
  }
  const HANDS = [2.5, 0.55, -2.35, -0.7, 1.55, 2.9, 0.2, -1.6];
  const ultimate = {
    name: 'Totality', kanji: '蝕', desc: 'Something goes in front of the sun. In the dark it leaves, eight hands reach out for you, one at a time and then all together, and they pull you in to see it.',
    icon(c, s) { c.beginPath(); for (let i = 0; i < 24; i++) { const a = i * TAU / 24, r = i % 2 ? 0.31 : i % 4 ? 0.41 : 0.47; c.lineTo(cos(a) * r * s, sin(a) * r * s); } c.closePath(); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, 0, 0.25 * s, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; },
    start(c, m) {
      const f = c.f, o = c.o, D = U.sign(o.x - f.x) || f.facing, d = (c.d = { D, x: U.clamp(o.x, 460, m.arena.width - 460), y: -300, R: 165, k: 0, cr: 0, a: 1, H: [], n: 0, all: 0, ring: 0, z: 1 }); o.setState('ultVictim', true); o.vx = o.vy = f.vx = f.vy = 0; m.gradeT.dark = 0.35; Au().play('charge', 1); Au().play('bell', 0.7);
      m.addEnt(new Thing({ layer: 'back', step: () => m.cine !== c, paint: (x) => { if (d.a <= 0.01) return; if (d.k >= 1) { x.save(); x.globalAlpha = 0.55 * d.a; const g = x.createRadialGradient(d.x, d.y, d.R, d.x, d.y, 980); g.addColorStop(0, 'rgba(' + C.rgb + ',0.55)'); g.addColorStop(0.35, 'rgba(24,8,60,0.75)'); g.addColorStop(1, 'rgba(6,3,14,0.95)'); x.fillStyle = g; x.fillRect(d.x - 2200, -2200, 4400, 2200); x.restore(); } x.save(); x.globalAlpha = 1; x.translate(d.x, d.y); x.scale(d.z, d.z); x.translate(-d.x, -d.y); sun(x, d.x, d.y, d.R * U.ease.outBack(U.clamp(c.t / 0.35, 0, 1)), d.k, d.cr, m.t); x.restore(); } }));
      const arm = (x, a, reach, from, o2) => { const px = o.x + cos(a) * (from - reach), py = o.y - 56 + sin(a) * (from - reach); x.save(); x.translate(px, py); x.rotate(a + PI / 2); x.scale(0.78, 0.78); handArt(x, m.t, Object.assign({ arm: 900, ox: px, oy: py }, o2)); x.restore(); };
      m.addEnt(new Thing({ step: () => m.cine !== c, paint: (x) => {
        for (const h of d.H) { const u = c.t - h.t; if (u > 0.4) continue; const r = u < 0.1 ? U.ease.out(u / 0.1) : u < 0.18 ? 1 : 1 - U.ease.inOut((u - 0.18) / 0.22); arm(x, h.a, r * 640, 740, { spread: u < 0.1 ? 1.5 : 0.8, curl: u < 0.1 ? 0 : 1, eye: 0 }); }
        if (d.all > 0.01) HANDS.slice(0, 6).forEach((a, i) => arm(x, a, 600 * U.ease.out(U.clamp(d.all * 1.5 - i * 0.08, 0, 1)), 705, { spread: 0.85, curl: 0.9 + 0.1 * sin(m.t * 20 + i), eye: 0 }));
        if (d.ring > 0.01) { const a = -0.6, px = d.x + cos(a) * d.R, py = d.y + sin(a) * d.R; x.save(); x.globalAlpha = Math.min(1, d.ring * 1.4); for (const [R, col] of [[330, C.pink], [250, C.puff], [130, '#ffffff']]) { spark4(x, px, py, R * d.ring, col, 0.2); spark4(x, px, py, R * d.ring * 0.6, col, 0.2 + PI / 4); } x.beginPath(); x.arc(px, py, 46 * d.ring, 0, TAU); x.fillStyle = '#ffffff'; x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 12 * d.ring; x.beginPath(); x.arc(d.x, d.y, d.R * 1.02, 0, TAU); x.stroke(); x.restore(); }
      } }));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.D, on = (x) => t - dt < x && t >= x, X = f.pup.fx; f.onGround = false; f.vx = f.vy = 0; f.facing = D; X.flare = 1; X.halo = t < 3.8 ? U.clamp(t / 0.5, 0, 1) : 0;
      if (t < 3.8) { f.x = U.damp(f.x, U.clamp(d.x - D * 350, 60, m.arena.width - 60), 5, dt); f.y = U.damp(f.y, -150 + 10 * sin(t * 3), 4, dt); o.x = U.damp(o.x, d.x + (d.jx || 0), 9, dt); d.jx = U.damp(d.jx || 0, 0, 9, dt); }
      // something goes in front of it
      if (t < 1.15) { d.k = U.clamp((t - 0.25) / 0.85, 0, 0.995); d.cr = 0; o.y = U.damp(o.y, -190, 4, dt); o.pup.set(PO.launched, 9); X.hand = X.handB = 1; f.pose(K.reach, 10); m.gradeT.dark = 0.3 + 0.35 * d.k; m.focus = { x: d.x - D * 70, y: -270, z: 0.86, k: 4 }; if (Math.random() < dt * 30) gather(d.x, d.y, 420, 2); return false; }
      if (!d.tot) { d.tot = true; d.k = 1; m.flash(C.lrgb, 0.35); m.cam.shake(14); Au().play('boom', 1); Au().play('screech', 0.35); Au().play('ultStart', 0.8); FX.ring(d.x, d.y, { r0: d.R, r1: 620, life: 0.6, color: C.lrgb, w: 16, add: false }); m.gradeT.dark = 0.35; }
      d.cr = Math.min(1, d.cr + dt * 4);
      if (t < 2.95) { while (d.n < 8 && t >= 1.35 + d.n * 0.19) { const a = HANDS[d.n]; d.H.push({ t: t - 0.06, a }); d.n++; m.ultHit(c, 15, { stop: 0.03, shake: 10, sfx: d.n % 2 ? 'slash' : 'heavy' }); d.jx = -cos(a) * 46; o.y -= sin(a) * 24; for (let i = 0; i < 3; i++) FX.slash(o.x + (i - 1) * 13, o.y - 56, { r: 74 - i * 9, a0: a - 1.3, a1: a + 1.1, dir: 1, color: i % 2 ? C.prgb : C.lrgb, w: 12, life: 0.2 }); pop(o.x, o.y - 56, 6, 420); d.kick = !d.kick; } o.y = U.damp(o.y, -190, 8, dt); o.pup.set(t < 1.35 ? PO.launched : d.kick ? PO.hurt : PO.hurt2, 26); X.hand = X.handB = 1; f.pose(sin(t * 16) > 0 ? K.fling : K.open, 16); m.focus = { x: d.x - D * 60, y: -250, z: 0.88, k: 4 }; return false; }
      // all of them, and in you go
      if (t < 3.8) { const u = (t - 2.95) / 0.85; d.all = U.clamp((t - 2.95) / 0.3, 0, 1); if (on(2.97)) { Au().play('rumble', 1); Au().play('charge', 1); } o.pup.set(sin(t * 34) > 0 ? PO.launched : PO.hurt, 18); o.y = U.damp(o.y, u < 0.35 ? -190 : d.y + 56, 5, dt); f.pose(u < 0.4 ? K.lift : K.fist, 12); X.hand = 1; m.cam.shake(2 + 6 * u); m.gradeT.dark = 0.4 + 0.25 * u; d.z = 1 + 0.12 * u; m.focus = { x: d.x - D * 30, y: -270, z: 0.88 + 0.22 * u, k: 4 }; return false; }
      if (!d.go) { d.go = t; d.all = 0; f.pose(K.fling, 999); m.flash('255,255,255', 0.6); m.impact(o.x, o.y - 50, 0.1); pop(d.x, d.y, 50, 1100); for (const [r, col] of [[620, '255,255,255'], [780, C.prgb], [940, C.rgb]]) FX.ring(d.x, d.y, { r0: d.R, r1: r, life: 0.55, color: col, w: 16, add: false }); m.cam.shake(24); wave(m, d.x, 22); Au().play('boom', 1.3); Au().play('shatter', 1.1); Au().play('bell', 1); m.gradeT.dark = 0; m.ultFinish(c, 118, D * 640, 260); }
      const q = t - d.go; d.ring = q < 0.07 ? q / 0.07 : Math.max(0, 1 - (q - 0.07) / 0.6); d.cr = Math.max(0, 1 - q / 0.5); d.a = 1 - U.clamp((q - 0.35) / 0.4, 0, 1); d.z = 1.12 * (1 - U.ease.inOut(U.clamp((q - 0.3) / 0.45, 0, 1))) + 0.001; f.pose(q < 0.45 ? K.fling : K.idle, 14); m.focus = { x: d.x + D * 40, y: -190, z: 0.84, k: 4 };
      if (q > 0.35) { f.y = Math.min(0, U.damp(f.y, 6, 6, dt)); if (f.y > -2) { f.y = 0; f.onGround = true; } } if (q > 1.1) { f.y = 0; f.onGround = true; X.halo = 0; return true; } return false;
    },
  };

  // ---------------- icons ----------------
  const IC = [
    (c, s) => { for (const [x, y, r, a] of [[-0.1, -0.1, 0.32, 0.5], [0.2, 0.22, 0.2, 3.4]]) { c.save(); c.translate(x * s, y * s); c.rotate(a); moonPath(c, r * s); c.fill(); c.restore(); } },
    (c, s) => { c.lineWidth = 0.09 * s; c.beginPath(); c.ellipse(0, 0, 0.44 * s, 0.13 * s, -0.35, 0, TAU); c.stroke(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, 0, 0.24 * s, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.arc(0, 0, 0.18 * s, 0, TAU); c.fill(); },
    (c, s) => { const p = [[-0.36, 0.26], [-0.16, -0.22], [0.08, 0.08], [0.32, -0.3]]; c.lineWidth = 0.05 * s; c.beginPath(); for (const q of p) c.lineTo(q[0] * s, q[1] * s); c.stroke(); for (const q of p) spark4(c, q[0] * s, q[1] * s, 0.15 * s, '#ffffff', 0); },
    (c, s) => { for (let i = 0; i < 3; i++) { const x = (-0.26 + i * 0.26) * s; c.globalAlpha = 0.45 + i * 0.27; c.beginPath(); c.arc(x, -0.2 * s, 0.1 * s, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x, -0.08 * s); c.lineTo(x + 0.14 * s, 0.4 * s); c.lineTo(x - 0.18 * s, 0.4 * s); c.closePath(); c.fill(); } c.globalAlpha = 1; },
    (c, s) => { c.lineCap = 'round'; c.lineWidth = 0.17 * s; c.beginPath(); c.moveTo(0, -0.46 * s); c.lineTo(0, -0.08 * s); c.stroke(); c.beginPath(); c.ellipse(0, -0.02 * s, 0.17 * s, 0.13 * s, 0, 0, TAU); c.fill(); c.lineWidth = 0.075 * s; for (const [x, b] of [[-0.15, -0.36], [-0.07, -0.14], [0.06, 0.1], [0.15, 0.33]]) { c.beginPath(); c.moveTo(x * s, 0.02 * s); c.lineTo(b * s * 1.05, 0.22 * s); c.lineTo(b * s * 0.85, 0.42 * s); c.stroke(); } },
  ];
  abilities.forEach((a, i) => { a.id = 'kub' + i; a.icon = IC[i]; });

  KZ.boss = Object.assign({}, KU, {
    abilities, combo, air, ultimate, K,
    ai: { range: [210, 460], abilityRate: 1.15, retreat: 0.4, dashRate: 0.8, think(ai, f, o, c) { if (c.dist < 150 && ai.ok(3) && Math.random() < (c.threat ? 0.3 : 0.06)) { ai.press('ab', 3, true); return true; } return false; } },
  });
})();
