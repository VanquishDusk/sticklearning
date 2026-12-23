/* =====================================================================
   NYX's night: how everything of his is drawn. Flat black shapes with a
   pale line round them (he's a shadow: the light is only ever at the
   edge), ravens made of ink, and a sky for when he turns the sky off.
   The kit itself is in nyx.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, TAU = Math.PI * 2, { sin, cos, min, max, PI, pow, abs, atan2, hypot } = Math;
  const BLACK = '#16151b', INKY = '#23212c', PALE = '#d4eafa', RGB = '212,234,250', MOON = '#eef7ff';
  const rnd = (i) => { const s = sin(i * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); };
  const poly = (ctx, p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); };
  /** fill it black and run the pale line round it */
  const shade = (ctx, w, fill) => { ctx.lineJoin = 'round'; ctx.strokeStyle = PALE; ctx.lineWidth = w; ctx.stroke(); ctx.fillStyle = fill || BLACK; ctx.fill(); };

  /** a feather lying along +x */
  function feather(ctx, l) {
    ctx.beginPath(); ctx.moveTo(-l * 0.5, 0); ctx.quadraticCurveTo(0, -l * 0.36, l * 0.52, -l * 0.04); ctx.lineTo(l * 0.24, l * 0.13); ctx.lineTo(l * 0.17, l * 0.03); ctx.lineTo(l * 0.04, l * 0.23); ctx.lineTo(-l * 0.04, l * 0.07); ctx.quadraticCurveTo(-l * 0.26, l * 0.18, -l * 0.5, 0); shade(ctx, l * 0.14);
    ctx.strokeStyle = PALE; ctx.lineWidth = max(0.8, l * 0.05); ctx.beginPath(); ctx.moveTo(-l * 0.62, 0); ctx.lineTo(l * 0.3, 0); ctx.stroke();
  }
  /** a raven flying toward +x. flap: -1 (wings right down) to 1 (right up) */
  function raven(ctx, s, flap, open) {
    const wing = (near) => {
      const f = flap * (near ? 1 : 0.86), k = near ? 1 : 0.8, tx = -0.5 * k, ty = -1.35 * f * k, ex = 0.1, ey = -0.5 * f * k - 0.08, P = [0.3, -0.06];
      // the arm out to the tip, then the feathers back along the trailing edge
      P.push(ex + 0.1, ey, tx + 0.16, ty); for (let i = 0; i < 6; i++) { const u = i / 5, qx = U.lerp(tx, -0.42, u), qy = U.lerp(ty, 0.02, pow(u, 0.8)); P.push(qx - 0.34 + 0.12 * u, qy + 0.12 * f + 0.06, qx - 0.05, qy + 0.2 * (1 - u)); } P.push(-0.3, 0.08); return P.map((v) => v * s);
    };
    poly(ctx, wing(false)); shade(ctx, s * 0.13, INKY);
    // the tail
    poly(ctx, [-0.38, -0.06, -0.98, -0.16, -0.88, -0.02, -1.04, 0.05, -0.84, 0.1, -0.92, 0.22, -0.34, 0.14].map((v) => v * s)); shade(ctx, s * 0.13);
    ctx.beginPath(); ctx.moveTo(-0.46 * s, 0.02 * s); ctx.quadraticCurveTo(-0.1 * s, -0.3 * s, 0.3 * s, -0.2 * s); ctx.quadraticCurveTo(0.46 * s, -0.36 * s, 0.64 * s, -0.22 * s); ctx.lineTo(1.0 * s, -0.1 * s - (open ? 0.08 * s : 0)); ctx.lineTo(0.7 * s, -0.05 * s); ctx.lineTo(open ? 0.92 * s : 0.78 * s, 0.06 * s); ctx.lineTo(0.6 * s, 0.02 * s); ctx.quadraticCurveTo(0.3 * s, 0.26 * s, -0.1 * s, 0.2 * s); ctx.quadraticCurveTo(-0.34 * s, 0.18 * s, -0.46 * s, 0.02 * s); ctx.closePath(); shade(ctx, s * 0.13);
    poly(ctx, wing(true)); shade(ctx, s * 0.13); ctx.strokeStyle = 'rgba(' + RGB + ',0.6)'; ctx.lineWidth = s * 0.035; ctx.beginPath(); for (const u of [0.3, 0.55, 0.8]) { ctx.moveTo(-0.1 * s, -0.1 * s * flap); ctx.lineTo((-0.62 + 0.1 * u) * s, -1.2 * flap * (1 - u) * s); } ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0.58 * s, -0.17 * s, s * 0.055, 0, TAU); ctx.fill();
  }
  /** the new moon: a hole with a pale fire round it. R: its radius, k: how open it is */
  function moon(ctx, R, t, k) {
    const r = R * k; if (r < 1) return;
    for (const [q, a, sp, n] of [[1.36, 0.28, 1.1, 17], [1.2, 0.6, -1.6, 13], [1.09, 1, 2.2, 21]]) {
      ctx.fillStyle = 'rgba(' + RGB + ',' + a + ')'; ctx.beginPath(); for (let i = 0; i <= 84; i++) { const b = (i / 84) * TAU, w = 0.5 + 0.5 * sin(b * n + t * 9 * sp + 2 * sin(b * 3 + t * 2)), l = r * (1 + (q - 1) * (0.25 + 0.75 * w * (0.7 + 0.3 * sin(b * 2 - t * 3)))); ctx.lineTo(cos(b) * l, sin(b) * l); } ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = BLACK; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = max(1.5, r * 0.035); ctx.stroke();
    // the last of the light, down one side
    ctx.fillStyle = MOON; ctx.beginPath(); ctx.arc(0, 0, r * 0.985, -1.0, 1.5); ctx.arc(-r * 0.085, -r * 0.02, r * 0.955, 1.44, -0.94, true); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { const b = rnd(i) * TAU, q = Math.sqrt(rnd(i + 40)) * r * 0.84, tw = 0.4 + 0.6 * abs(sin(t * 3 + i * 2)); const z = (1 + 1.6 * rnd(i + 9)) * tw; ctx.globalAlpha *= 1; ctx.fillRect(cos(b + t * 0.3) * q - z / 2, sin(b + t * 0.3) * q - z / 2, z, z); }
  }
  /** a plate of black ice on the floor, seen nearly edge on. br: 0 whole, 1 broken in the middle */
  function plate(ctx, w, t, br, seed) {
    const h = w * 0.12, n = 18, P = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, q = 0.9 + 0.16 * rnd(seed + i); P.push(cos(a) * w * q, sin(a) * h * q + 1); }
    poly(ctx, P); shade(ctx, 4.4); ctx.save(); poly(ctx, P); ctx.clip(); ctx.fillStyle = INKY; ctx.beginPath(); ctx.ellipse(-w * 0.2, -h * 0.4, w * 0.6, h * 0.36, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(' + RGB + ',0.75)'; ctx.lineWidth = 1.5; for (let i = 0; i < 5; i++) { const x = (rnd(seed + i * 3) * 1.6 - 0.8) * w, y = (rnd(seed + i * 5) - 0.5) * h * 1.3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * 0.16, y); ctx.stroke(); }
    ctx.restore();
    if (br > 0) { const c = []; for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU, q = (i % 2 ? 0.46 : 0.62) * (0.4 + 0.6 * br); c.push(cos(a) * w * q, sin(a) * h * q * 1.25 + 1); } poly(ctx, c); ctx.fillStyle = '#050508'; ctx.fill(); ctx.strokeStyle = PALE; ctx.lineWidth = 2; ctx.stroke(); ctx.beginPath(); for (let i = 0; i < 15; i += 2) { ctx.moveTo(c[i * 2], c[i * 2 + 1]); ctx.lineTo(c[i * 2] * 1.6, c[i * 2 + 1] * 1.55); } ctx.stroke(); }
  }
  /** his sword's shadow, as tall as the shadow of a thing can get at the end of a day. Handle at the origin, pointing down +x */
  function sword(ctx, L, W, t) {
    const w = W / 2, P = [0, -w * 0.62, L * 0.5, -w * 0.86, L * 0.86, -w * 0.9, L, w * 0.5, L * 0.9, w * 0.66]; for (let i = 0; i <= 12; i++) { const u = 1 - i / 12; P.push(L * 0.88 * u, w * (0.72 + (i % 2 ? 0.34 : 0) * (0.6 + 0.4 * sin(t * 24 + i)))); }
    poly(ctx, P); shade(ctx, 7); ctx.fillStyle = PALE; poly(ctx, [L * 0.03, -w * 0.5, L * 0.5, -w * 0.72, L * 0.86, -w * 0.78, L * 0.985, w * 0.4, L * 0.84, -w * 0.5, L * 0.5, -w * 0.5, L * 0.03, -w * 0.34]); ctx.fill();
    poly(ctx, [-W * 0.2, -w * 1.15, W * 0.06, -w * 1.02, W * 0.06, w * 1.02, -W * 0.2, w * 1.15]); shade(ctx, 6); poly(ctx, [-W * 0.62, -w * 0.3, -W * 0.2, -w * 0.34, -W * 0.2, w * 0.34, -W * 0.62, w * 0.3]); shade(ctx, 6);
  }
  /** curtains of light across the sky, in flat bands */
  function aurora(ctx, x0, x1, y, h, t, a) {
    const cols = [['122,96,214', 0.5], ['70,150,214', 0.55], ['96,226,196', 0.6], ['214,252,236', 0.55]], n = 110;
    for (let c = 0; c < 3; c++) for (let b = 0; b < 4; b++) {
      const k = 1 - b * 0.24, yy = y + c * h * 0.24, f = (u) => yy + sin(u * 7 + t * 0.7 + c * 2.1) * h * 0.13 + sin(u * 17 - t * 1.1 + c) * h * 0.05;
      ctx.fillStyle = 'rgba(' + cols[b][0] + ',' + cols[b][1] * a * (1 - c * 0.24) + ')'; ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; ctx.lineTo(U.lerp(x0, x1, u), f(u)); }
      for (let i = n; i >= 0; i--) { const u = i / n, s = (0.55 + 0.38 * sin(u * 23 + c * 4 + t * 1.6)) * (0.7 + 0.3 * sin(u * 61 + t * 3)); ctx.lineTo(U.lerp(x0, x1, u), f(u) - h * (0.16 + 0.62 * s) * k); } ctx.closePath(); ctx.fill();
    }
  }

  // ---------------- things in the world ----------------
  class Ent { constructor(f, layer) { this.owner = this.f = f; this.kind = 'fx'; this.layer = layer || 'front'; this.t = 0; this.dead = false; } update(dt) { this.t += dt; } draw() {} }
  /** a crescent of his: black, with the light along the outside of it */
  class Slash extends Ent {
    constructor(f, o) { super(f, o.layer); Object.assign(this, { ox: 0, oy: -68, R: 72, w: 24, a0: -2, a1: 0.6, life: 0.24, flat: 1, dir: f.facing, tilt: 0 }, o); this.x = f.x; this.y = f.y; }
    update(dt) { this.t += dt; if (this.t < this.life * 0.35) { this.x = this.f.x; this.y = this.f.y; } if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const k = this.t / this.life, u1 = U.ease.out(min(1, k / 0.32)), u0 = U.clamp((k - 0.2) / 0.8, 0, 1), n = 26; if (u1 - u0 < 0.03) return;
      ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 3e4, 1e4 + this.y + 2); ctx.clip(); ctx.translate(this.x + this.ox * this.dir, this.y + this.oy); ctx.scale(this.dir, 1); ctx.rotate(this.tilt); ctx.scale(1, this.flat);
      for (const [q, c, off] of [[1.24, PALE, 0], [1, BLACK, 0], [0.2, '#ffffff', 0.33]]) { ctx.fillStyle = c; ctx.beginPath(); for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const u = s > 0 ? i / n : 1 - i / n, a = U.lerp(this.a0, this.a1, U.lerp(u0, u1, u)), e = pow(u, 0.7) * Math.sqrt(max(0, 1 - pow(u, 10))) * (1 - 0.55 * u0), r = this.R + this.w * e * (off + (s > 0 ? 0.42 : -0.7) * q); ctx.lineTo(cos(a) * r, sin(a) * r); } ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
  }
  /** a straight cut, right through everything: there, and then it closes */
  class Gash extends Ent {
    constructor(f, x, y, a, L, w, o) { super(f, 'front'); Object.assign(this, { x, y, a, L, w: w || 16, life: 0.32, wait: 0 }, o); }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const g = U.ease.out(min(1, this.t / 0.05)), d = U.clamp((this.t - 0.08) / (this.life - 0.08), 0, 1), L = this.L / 2 * g, w = this.w * (1 - d) * (0.5 + 0.5 * g); if (w < 0.4) return;
      ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.a); for (const [q, c] of [[1.7, PALE], [1, BLACK], [0.22, '#ffffff']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.quadraticCurveTo(-L * 0.2, -w * 0.5 * q, L, 0); ctx.quadraticCurveTo(L * 0.2, w * 0.5 * q, -L, 0); ctx.fill(); } ctx.restore();
    }
  }
  /** a few feathers coming down */
  class Feathers extends Ent {
    constructor(f, x, y, n, sp, gy) { super(f, 'front'); this.gy = gy || 0; this.q = []; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = U.rand(0.3, 1) * (sp || 260); this.q.push({ x, y, vx: cos(a) * v, vy: sin(a) * v - 60, l: U.rand(11, 20), p: Math.random() * 6, r: a }); } }
    update(dt) { this.t += dt; for (const p of this.q) { p.vx = U.damp(p.vx, sin(this.t * 5 + p.p) * 46, 4, dt); p.vy = U.damp(p.vy, 70, 3.4, dt); if (p.y < this.gy - 3) { p.x += p.vx * dt; p.y += p.vy * dt; p.r = U.damp(p.r, 0.5 * sin(this.t * 5 + p.p + 1), 4, dt); } } if (this.t > 1.5) this.dead = true; }
    draw(ctx) { ctx.save(); ctx.globalAlpha = U.clamp((1.5 - this.t) / 0.4, 0, 1); for (const p of this.q) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); feather(ctx, p.l); ctx.restore(); } ctx.restore(); }
  }
  /** somebody's shape, in black with a pale edge (joints J) */
  function ghost(ctx, J, w, a, blade) { SL.drawSil(ctx, J, PALE, w + 4.6, a, blade); SL.drawSil(ctx, J, BLACK, w, a, blade); ctx.globalAlpha = 1; }

  SL.NyxNight = { BLACK, INKY, PALE, RGB, MOON, rnd, poly, shade, feather, raven, moon, plate, sword, aurora, ghost, Ent, Slash, Gash, Feathers };
})();
