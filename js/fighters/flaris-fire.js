/* =====================================================================
   FLARIS's fire: every flame he throws is drawn here, in flat cartoon
   layers (deep red, orange, amber, yellow, cream), so all of his moves
   burn the same way. The kit itself is in flaris.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX;
  const TAU = Math.PI * 2, { sin, cos, min, max, PI, pow, sqrt, abs, hypot, atan2 } = Math;
  /** edge, red, orange, yellow, cream */
  const C = ['#8f1d08', '#ea4715', '#ff9a1f', '#ffdb5c', '#fff8dc'];

  // ---------------- shapes ----------------
  /** one lick of flame rooted at (x, y): h tall, w wide at the root, leaning by a (0 is straight up), its tip curling sideways by c */
  function lick(ctx, x, y, w, h, a, c) {
    ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(-w, 0);
    ctx.bezierCurveTo(-w * 1.35, -h * 0.42, -w * 0.1 - c * 0.35, -h * 0.5, c, -h);
    ctx.bezierCurveTo(c * 0.35 + w * 0.25, -h * 0.62, w * 1.35, -h * 0.42, w, 0);
    ctx.quadraticCurveTo(0, w * 0.75, -w, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  /** the same lick in layers, hottest at the root */
  function flame(ctx, x, y, w, h, a, t, seed, n) {
    const c = sin(t * 13 + seed) * w * 0.7, hh = h * (0.88 + 0.12 * sin(t * 21 + seed * 2.3));
    for (let L = 0; L < (n || 3); L++) { const k = 1 - L * 0.27; ctx.fillStyle = C[L + 1]; lick(ctx, x, y - L * 0.5, w * k, hh * k * (1 - L * 0.06), a || 0, c * k); }
  }
  /** a crescent of fire swept from angle a0 to a1 at radius R; u0..u1 is how much of it is there (it burns away from the tail) */
  function crescent(ctx, R, w, a0, a1, u0, u1, t, seed) {
    if (u1 - u0 < 0.02) return;
    const N = 44, prof = (u) => pow(u, 0.7) * sqrt(max(0, 1 - pow(u, 9)));
    for (let L = 0; L < 5; L++) {
      const sc = [1.12, 1, 0.72, 0.45, 0.2][L], lift = [0.08, 0, -0.1, -0.2, -0.3][L];
      ctx.fillStyle = C[L]; ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const u = i / N, a = U.lerp(a0, a1, U.lerp(u0, u1, u)), th = w * prof(u), q = (u * 6 + seed - t * 5) % 1, tooth = L < 4 ? (1 - (q < 0 ? q + 1 : q)) * 0.42 : 0;
        const r = R + th * (lift + tooth * sc);
        ctx.lineTo(cos(a) * r, sin(a) * r);
      }
      for (let i = N; i >= 0; i--) { const u = i / N, a = U.lerp(a0, a1, U.lerp(u0, u1, u)), th = w * prof(u), r = R + th * (lift - sc); ctx.lineTo(cos(a) * r, sin(a) * r); }
      ctx.closePath(); ctx.fill();
    }
  }
  /** a fist made of fire, punching toward +x. r: half its height */
  function fist(ctx, r, t, glow) {
    const wob = (i) => 1 + 0.12 * sin(t * 34 + i * 2.1);
    // what trails off the wrist
    for (let L = 0; L < 4; L++) {
      const k = 1 - L * 0.23; ctx.fillStyle = C[L];
      ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.92 * k);
      for (let i = 0; i < 5; i++) { const u = i / 4, y = U.lerp(-0.92, 0.92, u) * r * k, len = r * (3.4 - abs(i - 2) * 0.75) * k * wob(i + L); ctx.quadraticCurveTo(-len * 0.45, y - r * 0.28 * k, -len, y + sin(t * 26 + i) * r * 0.12); ctx.quadraticCurveTo(-len * 0.4, y + r * 0.1 * k, -r * 0.55, U.lerp(-0.92, 0.92, min(1, u + 0.2)) * r * k); }
      ctx.lineTo(-r * 0.1, r * 0.92 * k); ctx.closePath(); ctx.fill();
    }
    const rr = (x, y, w, h, q) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, q); };
    ctx.lineJoin = 'round'; ctx.strokeStyle = C[0]; ctx.lineWidth = max(2.5, r * 0.13);
    // the back of the hand
    ctx.fillStyle = C[2]; rr(-r * 0.62, -r * 0.92, r * 1.25, r * 1.78, r * 0.42); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C[1]; rr(-r * 0.56, r * 0.22, r * 1.1, r * 0.58, r * 0.28); ctx.fill();
    // four fingers, knuckles first
    for (let i = 0; i < 4; i++) {
      const y = -r * 0.93 + i * r * 0.445, out = [0.02, 0.1, 0.07, -0.04][i] * r;
      ctx.fillStyle = C[2]; rr(r * 0.12 + out, y, r * 0.78, r * 0.44, r * 0.2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C[3]; rr(r * 0.46 + out, y + r * 0.07, r * 0.36, r * 0.24, r * 0.12); ctx.fill();
      ctx.fillStyle = C[4]; ctx.beginPath(); ctx.arc(r * 0.76 + out, y + r * 0.17, r * 0.07 * (1 + (glow || 0)), 0, TAU); ctx.fill();
    }
    // the thumb, folded over them
    ctx.fillStyle = C[2]; ctx.save(); ctx.translate(-r * 0.12, r * 0.4); ctx.rotate(-0.22); rr(0, -r * 0.02, r * 0.86, r * 0.4, r * 0.2); ctx.fill(); ctx.stroke(); ctx.fillStyle = C[3]; rr(r * 0.44, r * 0.05, r * 0.32, r * 0.18, r * 0.09); ctx.fill(); ctx.restore();
  }
  /** a wheel of fire: blades curling back off a burning rim */
  function wheel(ctx, R, spin, t) {
    ctx.save(); ctx.rotate(spin);
    for (let L = 0; L < 4; L++) {
      const k = [1.08, 1, 0.78, 0.52][L]; ctx.fillStyle = C[L]; ctx.beginPath();
      const n = 8; for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU, b = a + TAU / n, w = 1 + 0.08 * sin(t * 30 + i * 3), ro = R * (0.98 + 0.34 * k) * w, ri = R * (0.7 + 0.12 * k);
        if (!i) ctx.moveTo(cos(a) * ri, sin(a) * ri);
        ctx.quadraticCurveTo(cos(a + 0.05) * ro * 0.98, sin(a + 0.05) * ro * 0.98, cos(a - 0.42) * ro, sin(a - 0.42) * ro);
        ctx.quadraticCurveTo(cos(a + 0.42) * ro * 0.9, sin(a + 0.42) * ro * 0.9, cos(b) * ri, sin(b) * ri);
      }
      ctx.closePath(); ctx.arc(0, 0, R * (0.62 + 0.09 * L), 0, TAU, true); ctx.fill('evenodd');
    }
    ctx.strokeStyle = C[4]; ctx.lineWidth = R * 0.045; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.3; ctx.beginPath(); ctx.arc(0, 0, R * 0.93, a, a + 0.75); ctx.stroke(); }
    ctx.restore();
  }
  /** a stream of fire down +x: L long, w0 at the mouth, w1 at the end */
  function stream(ctx, L, w0, w1, t, a) {
    const N = 22; if (L < 6) return;
    for (let q = 0; q < 5; q++) {
      const k = [1.1, 1, 0.74, 0.48, 0.24][q], len = L * [1.02, 1, 0.93, 0.8, 0.6][q]; ctx.fillStyle = C[q]; ctx.beginPath();
      for (const s of [-1, 1]) for (let i = 0; i <= N; i++) {
        const u = (s < 0 ? i : N - i) / N, cap = u > 0.8 ? sqrt(max(0, 1 - pow((u - 0.8) / 0.2, 2))) : 1;
        const saw = (u * 5 - t * 7 + (s < 0 ? 0 : 0.5) + 100) % 1, h = U.lerp(w0, w1, pow(u, 0.85)) * k * cap * (0.86 + 0.34 * saw * min(1, u * 3));
        ctx.lineTo(u * len, s * h + sin(u * 9 - t * 26) * w1 * 0.1 * u);
      }
      ctx.closePath(); ctx.fill();
    }
  }

  // ---------------- things in the world ----------------
  class Ent { constructor(f, layer) { this.owner = this.f = f; this.kind = 'fx'; this.layer = layer || 'front'; this.t = 0; this.dead = false; } }
  /** the crescent a kick or a punch leaves behind it */
  class Arc extends Ent {
    constructor(f, o) { super(f, o.layer); Object.assign(this, { ox: 0, oy: -62, R: 70, w: 30, a0: 2, a1: -1, life: 0.32, seed: Math.random() * 9, follow: true, dir: f.facing, tilt: 0 }, o); this.x = f.x; this.y = f.y; }
    update(dt) { this.t += dt; if (this.follow && this.t < this.life * 0.45) { this.x = this.f.x; this.y = this.f.y; } if (this.t >= this.life) this.dead = true; }
    draw(ctx) {
      const k = this.t / this.life, u1 = U.ease.out(min(1, k / 0.38)), u0 = U.clamp((k - 0.3) / 0.7, 0, 1);
      ctx.save(); ctx.translate(this.x + this.ox * this.dir, this.y + this.oy); ctx.scale(this.dir, 1); if (this.tilt) ctx.rotate(this.tilt);
      crescent(ctx, this.R * (1 + 0.08 * k), this.w * (1 - 0.55 * u0), this.a0, this.a1, u0 * 0.96, u1, this.t, this.seed); ctx.restore();
    }
  }
  /** an explosion: spikes, then a boil of fire that opens up in the middle and burns out */
  class Bloom extends Ent {
    constructor(f, x, y, R, o) {
      super(f, 'front'); o = o || {}; this.x = x; this.y = y; this.R = R; this.life = o.life || 0.5; this.lobes = []; this.spikes = []; const n = 11;
      for (let i = 0; i < n; i++) this.lobes.push({ a: (i / n) * TAU + U.rand(-0.2, 0.2), d: U.rand(0.42, 0.68), r: U.rand(0.3, 0.46), q: Math.random() * 0.45 });
      this.lobes.push({ a: 0, d: 0, r: 0.6, q: 0 });
      for (let i = 0; i < 10; i++) this.spikes.push({ a: (i / 10) * TAU + U.rand(-0.2, 0.2), h: U.rand(1.15, 1.75), w: U.rand(0.13, 0.22) });
    }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const R = this.R, t = this.t, e = U.ease.out(min(1, t / 0.12)), d = U.clamp((t - 0.1) / (this.life - 0.1), 0, 1), s = U.clamp(1 - (t - 0.05) / 0.13, 0, 1);
      ctx.save(); ctx.translate(this.x, this.y);
      if (s > 0) for (let L = 1; L < 4; L++) { ctx.fillStyle = C[L]; const k = 1 - (L - 1) * 0.26; for (const q of this.spikes) lick(ctx, 0, 0, R * q.w * k * (0.4 + 0.6 * s), R * q.h * e * k, q.a, 0); }
      for (let L = 0; L < 5; L++) {
        ctx.fillStyle = C[L]; ctx.beginPath();
        for (const q of this.lobes) {
          const g = U.clamp(d * 1.45 - q.q, 0, 1), r = (R * q.r * e * (1 - g * g) + (L ? 0 : 5 * (1 - g))) * [1, 1, 0.76, 0.52, 0.28][L]; if (r < 0.6 || g >= 1 || (L === 4 && d > 0.35)) continue;
          const D = R * q.d * (0.55 + 0.45 * e) * (1 + 0.5 * d) * (1 - L * 0.05), x = cos(q.a) * D, y = sin(q.a) * D * 0.92 - R * 0.34 * d * d; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
        }
        ctx.fill();
      }
      ctx.restore();
    }
  }
  /** a boom: the bloom with everything that goes with it */
  function boom(f, m, x, y, R, k) {
    k = k === undefined ? 1 : k; m.addEnt(new Bloom(f, x, y, R));
    FX.fireBurst(x, y, Math.round(14 * k), R * 4.4, 0.7 + R / 260); FX.ring(x, y, { r0: R * 0.3, r1: R * 1.75, life: 0.32, color: '255,190,90', w: 5 + R / 26 });
    FX.light(x, y, R * 2.6, '255,120,40', 0.4, 0.8); FX.embers(x, y, Math.round(8 * k), R * 0.5);
    if (y > -R * 0.8) FX.decal(x, 0, R * 0.9, 'scorch', 6);
  }
  /** a ribbon of fire hanging in the air behind him */
  class Ribbon extends Ent {
    constructor(f, dur, w, joint, layer) { super(f, layer || 'back'); this.dur = dur; this.w = w; this.j = joint; this.pts = []; }
    update(dt) {
      this.t += dt; const J = this.f.pup.J, p = this.j ? J[this.j] : { x: (J.hip.x + J.neck.x) / 2, y: (J.hip.y + J.neck.y) / 2 };
      if (this.t < this.dur) this.pts.push({ x: p.x, y: p.y, t: 0 }); for (const q of this.pts) { q.t += dt; q.y -= 26 * dt; }
      while (this.pts.length && this.pts[0].t > 0.26) this.pts.shift(); if (this.t > this.dur && this.pts.length < 2) this.dead = true;
    }
    draw(ctx) {
      const P = this.pts, n = P.length; if (n < 3) return;
      for (let L = 0; L < 4; L++) {
        ctx.fillStyle = C[L]; ctx.beginPath(); const k = [1.12, 1, 0.66, 0.34][L], back = [];
        for (let i = 0; i < n; i++) { const a = P[max(0, i - 1)], b = P[min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = hypot(dx, dy) || 1, life = 1 - P[i].t / 0.26, w = this.w * k * pow(max(0, life), 0.8) * (0.8 + 0.3 * sin(i * 2.4 + this.t * 40)) * min(1, (n - 1 - i) * 0.5 + 0.35); ctx.lineTo(P[i].x - dy / l * w, P[i].y + dx / l * w); back.push(P[i].x + dy / l * w, P[i].y - dx / l * w); }
        for (let i = back.length - 2; i >= 0; i -= 2) ctx.lineTo(back[i], back[i + 1]); ctx.closePath(); ctx.fill();
      }
    }
  }

  // ---------------- the dragon ----------------
  /** a dragon made of fire: its body follows wherever its head has been. side: which side of its spine the mane is on (-1: it curls round to the right) */
  class Dragon extends Ent {
    constructor(f, o) { super(f, (o && o.layer) || 'front'); Object.assign(this, { size: 1, len: 1150, jaw: 0.25, side: -1, a: 1, floor: true }, o); this.path = []; this.ang = -PI / 2; this.flip = -this.side; this.full = this.len; }
    /** move the head there */
    to(x, y) {
      const P = this.path, q = P[P.length - 1]; if (q) { const d = hypot(x - q.x, y - q.y); if (d < 3) return; this.ang += U.clamp(U.wrapAngle(atan2(y - q.y, x - q.x) - this.ang), -0.5, 0.5); }
      P.push({ x, y }); if (P.length > 420) P.shift();
    }
    get head() { const P = this.path; return P[P.length - 1] || { x: 0, y: 0 }; }
    /** where someone in its jaws hangs */
    mouth() { const h = this.head, s = 62 * this.size; return { x: h.x + cos(this.ang) * s, y: h.y + sin(this.ang) * s }; }
    update(dt) { this.t += dt; if (this.step) this.step(dt); }
    /** points down the body, evenly spaced, from the head back */
    spine() {
      const P = this.path, S = 17 * this.size, out = []; if (P.length < 2) return out;
      let x = P[P.length - 1].x, y = P[P.length - 1].y, need = 0, run = 0; out.push({ x, y, s: 0 });
      for (let i = P.length - 2; i >= 0 && run < this.len; i--) {
        let dx = P[i].x - x, dy = P[i].y - y, d = hypot(dx, dy); if (d < 0.01) continue;
        while (d + need >= S && run < this.len) { const u = (S - need) / d; x += dx * u; y += dy * u; run += S; need = 0; out.push({ x, y, s: run / this.full }); dx = P[i].x - x; dy = P[i].y - y; d = hypot(dx, dy); if (d < 0.01) break; }
        need += d; x = P[i].x; y = P[i].y;
      }
      for (let i = 0; i < out.length; i++) { const a = out[max(0, i - 1)], b = out[min(out.length - 1, i + 1)], dx = a.x - b.x, dy = a.y - b.y, l = hypot(dx, dy) || 1; out[i].nx = -dy / l; out[i].ny = dx / l; }
      // it swims: a wave runs down it
      for (const p of out) { const w = sin(p.s * 15 - this.t * 11) * 13 * this.size * min(1, p.s * 6); p.x += p.nx * w; p.y += p.ny * w; }
      return out;
    }
    girth(s) { return 33 * this.size * (0.72 + 0.28 * sin(min(1, s * 5) * PI / 2)) * pow(max(0, 1 - s / (this.len / this.full + 0.02)), 0.55); }
    draw(ctx) {
      const B = this.spine(), n = B.length; if (n < 3 || this.a <= 0.01) return; const Z = this.size, t = this.t, side = this.side;
      ctx.save(); ctx.globalAlpha = this.a; if (this.floor) { ctx.beginPath(); ctx.rect(-1e5, -1e5, 3e5, 1e5 + 5); ctx.clip(); } ctx.lineJoin = 'round';
      const strip = (lo, hi, col, pad) => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < n; i++) { const p = B[i], w = this.girth(p.s) + (pad || 0); ctx.lineTo(p.x + p.nx * w * hi, p.y + p.ny * w * hi); } for (let i = n - 1; i >= 0; i--) { const p = B[i], w = this.girth(p.s) + (pad || 0); ctx.lineTo(p.x + p.nx * w * lo, p.y + p.ny * w * lo); } ctx.closePath(); ctx.fill(); };
      // the fire coming off it, all the way down
      for (let L = 0; L < 3; L++) {
        ctx.fillStyle = C[[0, 1, 2][L]];
        for (let i = n - 1; i > 0; i -= 1) {
          const p = B[i], w = this.girth(p.s), k = [1.12, 1, 0.62][L]; if (w < 3) continue;
          // the mane down its back is long, what comes off its belly short
          const h = w * (2.15 + 0.45 * sin(t * 16 + i * 1.9)) * k; const nx = p.nx * side, ny = p.ny * side, ang = atan2(nx, -ny), lean = side * 0.85;
          if (i % 2 === 0) lick(ctx, p.x + nx * w * 0.35, p.y + ny * w * 0.35, w * 0.42 * k, h, ang - lean, sin(t * 12 + i) * w * 0.2);
          else if (L < 2) lick(ctx, p.x - nx * w * 0.4, p.y - ny * w * 0.4, w * 0.4 * k, w * 0.95 * k, ang + PI + lean, 0);
        }
      }
      strip(-1, 1, C[0], 3.4 * Z); strip(-1, 1, C[1]); strip(-1 * side, 0.3 * side, C[2]); strip(-0.96 * side, -0.3 * side, C[3]);
      // its belly plates, and a line of light along its back
      ctx.strokeStyle = 'rgba(200,70,16,0.75)'; ctx.lineWidth = 2.6 * Z; ctx.beginPath();
      for (let i = 2; i < n - 2; i += 2) { const p = B[i], w = this.girth(p.s); ctx.moveTo(p.x - p.nx * side * w * 0.92, p.y - p.ny * side * w * 0.92); ctx.lineTo(p.x - p.nx * side * w * 0.3, p.y - p.ny * side * w * 0.3); } ctx.stroke();
      ctx.fillStyle = C[2]; for (let i = 3; i < n - 3; i += 3) { const p = B[i], w = this.girth(p.s); ctx.beginPath(); ctx.arc(p.x + p.nx * side * w * 0.62, p.y + p.ny * side * w * 0.62, w * 0.16, 0, TAU); ctx.fill(); }
      // two pairs of claws
      for (const s of [0.17, 0.5]) { const p = B.find((q) => q.s >= s); if (!p || p.s > this.len / this.full - 0.1) continue; this.leg(ctx, p, t + s * 9); }
      this.face(ctx); ctx.restore();
    }
    leg(ctx, p, t) {
      const w = this.girth(p.s), nx = -p.nx * this.side, ny = -p.ny * this.side, tx = p.ny, ty = -p.nx, sw = sin(t * 6) * 0.3, Z = this.size;
      const kx = p.x + nx * w * 1.5 + tx * w * (0.7 + sw), ky = p.y + ny * w * 1.5 + ty * w * (0.7 + sw), hx = kx + nx * w * 0.9 - tx * w * (0.8 - sw), hy = ky + ny * w * 0.9 - ty * w * (0.8 - sw);
      for (const [c, d] of [[C[0], 7 * Z], [C[1], 0]]) { ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineWidth = w * 0.5 + d; ctx.beginPath(); ctx.moveTo(p.x + nx * w * 0.4, p.y + ny * w * 0.4); ctx.lineTo(kx, ky); ctx.lineTo(hx, hy); ctx.stroke(); }
      const a = atan2(hy - ky, hx - kx); for (const q of [-0.6, 0, 0.6]) { ctx.fillStyle = C[3]; lick(ctx, hx, hy, w * 0.16, w * 0.8, a + PI / 2 + q, w * 0.1); }
    }
    face(ctx) {
      const h = this.head, H = 60 * this.size, t = this.t, j = this.jaw, ow = 3.6 * this.size;
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(this.ang); ctx.scale(H, H * this.flip); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const out = () => { ctx.strokeStyle = C[0]; ctx.lineWidth = ow * 2 / H; ctx.stroke(); }, path = (...p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) ctx.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); ctx.closePath(); };
      // the mane round its neck
      for (let L = 0; L < 4; L++) { ctx.fillStyle = C[L]; const k = [1.1, 1, 0.7, 0.42][L]; for (let i = 0; i < 7; i++) { const a = -2.5 + i * 0.36 * (i > 3 ? 1.35 : 1); lick(ctx, -0.42, -0.05, 0.2 * k, (1.15 + 0.4 * sin(i * 2.2) + 0.12 * sin(t * 15 + i * 2)) * k, a + 0.05 * sin(t * 9 + i), 0.12 * sin(t * 11 + i)); } }
      // horns, swept back
      for (const [x, y, s] of [[-0.02, -0.4, 1], [-0.26, -0.3, 0.82]]) { path(x - 0.1 * s, y, x - 0.55 * s, y - 0.22 * s, x - 1.18 * s, y - 0.72 * s, x - 0.52 * s, y - 0.56 * s, x + 0.16 * s, y - 0.12 * s); ctx.fillStyle = C[4]; ctx.fill(); out(); }
      // its throat, lit from inside
      if (j > 0.1) { ctx.fillStyle = C[3]; ctx.beginPath(); ctx.moveTo(-0.3, 0.02); ctx.lineTo(1.0, -0.04); ctx.lineTo(cos(j) * 0.95, sin(j) * 0.95 + 0.1); ctx.closePath(); ctx.fill(); ctx.fillStyle = C[4]; ctx.beginPath(); ctx.ellipse(0.12, 0.06 + j * 0.12, 0.22, 0.05 + j * 0.16, j * 0.5, 0, TAU); ctx.fill(); }
      // the lower jaw
      ctx.save(); ctx.translate(-0.2, 0.08); ctx.rotate(j); path(-0.3, -0.05, 0.3, 0.1, 1.05, 0.0, 1.3, -0.1, 1.26, 0.06, 1.18, 0.3, 0.6, 0.32, 0, 0.42, -0.36, 0.26); ctx.fillStyle = C[2]; ctx.fill(); out();
      ctx.fillStyle = C[4]; for (let i = 0; i < 4; i++) { const x = 0.5 + i * 0.2; ctx.beginPath(); ctx.moveTo(x - 0.07, 0.05); ctx.lineTo(x + 0.01, -0.15 - (i === 3 ? 0.08 : 0)); ctx.lineTo(x + 0.08, 0.04); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = C[3]; lick(ctx, 0.75, 0.24, 0.09, 0.55, PI * 0.82, 0.05); lick(ctx, 0.5, 0.28, 0.1, 0.42, PI * 0.86, 0.05); ctx.restore();
      // the upper jaw and the brow
      ctx.fillStyle = C[4]; for (let i = 0; i < 5; i++) { const x = 0.3 + i * 0.2; ctx.beginPath(); ctx.moveTo(x - 0.08, 0.0); ctx.lineTo(x + 0.02, 0.2 + (i === 4 ? 0.12 : 0)); ctx.lineTo(x + 0.09, 0.0); ctx.closePath(); ctx.fill(); }
      path(-0.62, 0.1, -0.7, -0.4, -0.2, -0.46, 0.1, -0.62, 0.36, -0.36, 0.7, -0.36, 0.92, -0.4, 1.16, -0.52, 1.28, -0.26, 1.34, -0.04, 1.14, 0.03, 0.5, 0.1, 0.05, 0.1, -0.3, 0.34, -0.62, 0.1); ctx.fillStyle = C[1]; ctx.fill(); out();
      path(-0.1, -0.42, 0.12, -0.55, 0.32, -0.34, 0.7, -0.3, 1.1, -0.36, 0.8, -0.16, 0.42, -0.18, 0.1, -0.24, -0.1, -0.42); ctx.fillStyle = C[2]; ctx.fill();
      // eye, brow, nostril
      ctx.fillStyle = C[4]; path(0.1, -0.2, 0.26, -0.38, 0.46, -0.22, 0.3, -0.1, 0.1, -0.2); ctx.fill(); ctx.fillStyle = '#2a0a04'; ctx.beginPath(); ctx.ellipse(0.32, -0.22, 0.035, 0.075, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = C[0]; ctx.lineWidth = 0.09; ctx.beginPath(); ctx.moveTo(0.04, -0.36); ctx.quadraticCurveTo(0.24, -0.42, 0.52, -0.24); ctx.stroke(); ctx.fillStyle = C[0]; ctx.beginPath(); ctx.ellipse(1.12, -0.27, 0.06, 0.04, -0.5, 0, TAU); ctx.fill();
      // whiskers
      ctx.strokeStyle = C[3]; ctx.lineWidth = 0.055; for (const [y, k] of [[-0.12, 1], [0.0, 0.75]]) { ctx.beginPath(); ctx.moveTo(1.14, y); for (let i = 1; i <= 8; i++) ctx.lineTo(1.14 - i * 0.24 * k + 0.12 * sin(i * 0.9), y + (0.16 + 0.1 * i) * k * sin(i * 0.8 - t * 9) - 0.05 * i); ctx.stroke(); }
      ctx.restore();
    }
  }

  SL.FlarisFire = { C, lick, flame, crescent, fist, wheel, stream, Ent, Arc, Bloom, boom, Ribbon, Dragon };
})();
