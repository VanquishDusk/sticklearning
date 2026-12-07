/* =====================================================================
   VALKYAN — The Red Sky (crimson and darkness)
   A red stickman with black-and-red wings and a crimson spear. She never
   touches the ground if she can help it: she hovers, steers in the air and
   fights from above. Light blows only stagger her; heavy ones knock her
   out of the sky until she's back on her feet.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const CR = '214,28,58';
  const CR_L = '255,96,116';
  const CR_HEX = '#d61c3a';
  const CR_DARK = '#7d0c20';

  // ---------------- effects ----------------
  /** tongues of black fire with a crimson rim */
  function darkFlames(x, y, n, spread, up, layer) {
    for (let i = 0; i < n; i++) {
      FX.add({ type: 'shade', x: x + U.rand(-spread, spread), y: y + U.rand(-spread, spread) * 0.5, vx: U.rand(-70, 70), vy: -U.rand(60, up || 220), drag: 1.6, life: U.rand(0.35, 0.7), size: U.rand(8, 16), size1: 2, color: CR, fill: INK, add: false, layer: layer === undefined ? 1 : layer });
    }
  }
  /** black (and a few red) feathers bursting out and drifting down */
  function feathers(x, y, n, spd, rgb) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(0.3, 1) * (spd || 300);
      FX.add({ type: 'feather', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, ay: 140, drag: 2.6, life: U.rand(0.9, 1.6), size: U.rand(6, 10), rot: Math.random() * TAU, vr: U.rand(-3, 3), color: rgb || CR, fill: Math.random() < 0.78 ? INK : CR_HEX, add: false });
    }
  }
  /** a crimson impact: star, ring, sparks and dark fire */
  function crimsonBurst(x, y, p) {
    p = p || 1;
    FX.add({ type: 'star', x, y, life: 0.16, size: 40 * p, size1: 70 * p, color: CR, rot: Math.random() * 6 });
    FX.add({ type: 'star', x, y, life: 0.12, size: 18 * p, size1: 30 * p, color: '255,255,255', rot: Math.random() * 6 });
    FX.ring(x, y, { r0: 10, r1: 90 * p, life: 0.3, color: CR, w: 6 * p, add: false });
    FX.sparks(x, y, Math.round(8 * p), CR, undefined, 0, 800 * p);
    darkFlames(x, y, Math.round(6 * p), 18 * p, 260);
  }

  SL.Elements.crimson = {
    rgb: CR, card: 'ember', sfx: 'hit',
    hit(x, y, p) { darkFlames(x, y, Math.round(2 + 3 * p), 14, 200); if (Math.random() < 0.6) feathers(x, y, 2, 260); },
    jump(x, y) { feathers(x, y, 4, 220); FX.ring(x, y, { r0: 8, r1: 56, life: 0.25, color: CR, w: 4, flat: 0.35, add: false }); },
    mote(x, y, vx, vy) { FX.add({ type: 'shade', x, y, vx, vy, life: 0.4, size: 10, size1: 2, color: CR, fill: INK, add: false }); },
  };

  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by, spearTwist)
  const K = {
    fly: P(0.2, -0.1, 1.1, 0.35, -0.3, 0.9, 0.2, -0.8, -0.3, -0.6, 0, 0, 0, -0.1),
    flyUp: P(0.0, -0.25, 1.4, 0.5, -0.5, 0.6, 0.05, -0.3, -0.15, -0.2, 0, 0, 0, -0.3),
    idle: P(0.08, -0.05, 0.4, 0.9, -0.15, 0.5, 0.35, -0.4, -0.35, -0.2, 0, 0, 0, 1.6),
    wind: P(-0.15, 0.0, 0.7, 1.2, -0.4, 0.8, 0.2, -0.7, -0.4, -0.5, 0, 0, 0, 0.1),
    thrust: P(0.35, 0.05, 1.3, 0.0, -0.6, 0.8, 0.3, -0.9, -0.5, -0.5, 0, 0, 0, 0),
    sweepA: P(-0.2, -0.1, 2.7, 0.3, -0.3, 1.0, 0.2, -0.7, -0.35, -0.5, 0, 0, 0, 0),
    sweepB: P(0.45, 0.1, 0.9, 0.1, 0.2, 0.8, 0.35, -0.9, -0.5, -0.5, 0, 0, 0, 0.2),
    spinA: P(0.2, 0, 1.6, 0.0, -1.0, 0.3, 0.9, -1.4, 0.4, -1.2, Math.PI, 0, 0, 0),
    spinB: P(0.2, 0, 1.6, 0.0, -1.0, 0.3, 0.9, -1.4, 0.4, -1.2, TAU, 0, 0, 0),
    slamA: P(-0.25, -0.25, 2.9, 0.2, 2.7, 0.3, 0.3, -1.0, -0.4, -0.6, 0, 0, 0, 0),
    slamB: P(0.6, 0.2, 0.85, 0.0, 0.7, 0.1, 0.4, -1.0, -0.5, -0.6, 0, 0, 0, 0.1),
    conjure: P(-0.1, -0.1, 1.4, 0.1, 2.6, 0.5, 0.2, -0.7, -0.4, -0.5, 0, 0, 0, 1.4),
    throwP: P(0.35, 0.0, 1.0, 0.7, 1.4, 0.0, 0.3, -0.8, -0.5, -0.5, 0, 0, 0, 1.4),
    rise: P(-0.1, -0.3, 2.85, 0.1, -0.4, 0.5, 0.1, -0.2, -0.2, -0.1, 0, 0, 0, 0),
    dive: P(0.0, 0.0, 3.05, 0.0, 2.9, 0.3, 0.0, 0.1, -0.12, 0.15, 2.3, 0, 0, 0),
    spread: P(-0.1, -0.15, 2.0, 0.3, 1.8, 0.4, 0.2, -0.6, -0.3, -0.4, 0, 0, 0, 1.0),
    plunge: P(0.3, 0.3, 0.25, -0.05, 2.4, 0.4, 0.6, -1.2, -0.2, -0.9, 0, 0, 0, 0),
    raise: P(-0.15, -0.35, 2.95, 0.05, 1.2, 0.6, 0.2, -0.5, -0.3, -0.3, 0, 0, 0, 0),
    land: P(0.5, 0.2, 0.8, 0.1, 0.6, 0.4, 1.2, -1.6, -0.3, -1.0, 0, 0, 0, 0.1),
    lock: P(0.3, -0.1, 1.7, 0.5, 1.4, 0.8, 0.6, -0.6, -0.6, -0.2, 0, 0, 0, -0.4),
    cutin: P(0.1, -0.1, 1.7, 0.3, -0.5, 0.9, 0.3, -0.5, -0.3, -0.3, 0, 0, 0, -0.3),
    portrait: P(0.05, -0.05, 0.5, 0.9, -0.15, 0.5, 0.1, -0.05, -0.1, -0.05, 0, 0, 0, 1.5),
  };

  // ---------------- drawing ----------------
  /**
   * one wing, root at (x, y). It spreads out behind her (local -x) and up.
   * ang: rotation (+ raises it), span: 0.5 folded .. 1 open, coverts: colour of the red inner layer
   */
  const TRAIL = [[-104, -40], [-94, -20], [-80, -2], [-62, 10], [-42, 15], [-22, 13], [-6, 7]];
  function drawWing(ctx, x, y, face, s, ang, span, coverts, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(face * s, s);
    ctx.rotate(ang);
    ctx.scale(span, 1);
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    // the black wing, its trailing edge scalloped into feather tips
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-24, -30);
    ctx.quadraticCurveTo(-48, -50, -66, -54);
    ctx.quadraticCurveTo(-92, -62, -114, -60);
    let px = -114, py = -60;
    for (const [tx, ty] of TRAIL) {
      const mx = (px + tx) / 2, my = (py + ty) / 2, dx = tx - px, dy = ty - py, L = Math.hypot(dx, dy) || 1;
      ctx.quadraticCurveTo(mx - (dy / L) * 9, my + (dx / L) * 9, tx, ty);
      px = tx; py = ty;
    }
    ctx.closePath();
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    // the red inner layer
    ctx.beginPath();
    ctx.moveTo(-2, -3);
    ctx.lineTo(-22, -27);
    ctx.quadraticCurveTo(-46, -45, -66, -49);
    ctx.lineTo(-62, -32);
    ctx.quadraticCurveTo(-50, -15, -34, -7);
    ctx.quadraticCurveTo(-18, -1, -4, 2);
    ctx.closePath();
    ctx.fillStyle = coverts;
    ctx.fill();
    // feather lines
    ctx.strokeStyle = coverts; ctx.lineWidth = 1.6; ctx.globalAlpha = alpha * 0.7;
    ctx.beginPath();
    for (let i = 0; i < TRAIL.length - 1; i++) {
      const [tx, ty] = TRAIL[i], u = i / (TRAIL.length - 1);
      ctx.moveTo(U.lerp(-62, -8, u), U.lerp(-34, 0, u)); ctx.lineTo(tx * 0.94, ty * 0.94 + 2);
    }
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  /** both wings, posed from the puppet's fx: wsp (0 folded .. 1 open), wph (flap phase), wang (fixed angle) */
  function drawWings(ctx, pup, J, alpha) {
    const fx = pup.fx, f = J.facing, s = J.s;
    const sp = fx.wsp === undefined ? 0.85 : fx.wsp;
    const ph = fx.wph === undefined ? pup.t * 7 : fx.wph;
    // follow the spine's tilt
    const sx = (J.neck.x - J.hip.x) * f, sy = J.neck.y - J.hip.y;
    const spine = Math.atan2(sx, -sy);
    const rx = U.lerp(J.neck.x, J.hip.x, 0.2) - f * 3 * s, ry = U.lerp(J.neck.y, J.hip.y, 0.2);
    const angOf = (lag) => (fx.wang !== undefined ? fx.wang + lag * 0.4 : U.lerp(-1.05, 0.08 + Math.sin(ph - lag) * 0.62, sp)) + spine;
    const span = U.lerp(0.55, 1, sp);
    drawWing(ctx, rx + f * 4 * s, ry - 3 * s, f, s * 0.92, angOf(0.45) + 0.2, span, CR_DARK, alpha);
    drawWing(ctx, rx, ry, f, s, angOf(0), span, CR_HEX, alpha);
  }
  /** the spear: a black shaft with a crimson leaf blade */
  function drawSpear(ctx, pup, J, alpha) {
    const a = pup.bladeA * alpha;
    if (a <= 0.02) return;
    const s = J.s, hx = J.hF.x, hy = J.hF.y, tx = J.tip.x, ty = J.tip.y;
    const dx = tx - hx, dy = ty - hy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux;
    const bx = hx - ux * 46 * s, by = hy - uy * 46 * s;
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const gl = pup.fx.sglow || 0;
    if (gl > 0) {
      ctx.globalAlpha = a * 0.35 * gl;
      ctx.strokeStyle = CR_HEX; ctx.lineWidth = 16 * s;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx + ux * 30 * s, ty + uy * 30 * s); ctx.stroke();
      ctx.globalAlpha = a;
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 4.4 * s;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = CR_HEX; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.moveTo(bx + ux * 6 * s, by + uy * 6 * s); ctx.lineTo(tx - ux * 4 * s, ty - uy * 4 * s); ctx.stroke();
    // the butt spike
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.moveTo(bx + px * 3 * s, by + py * 3 * s); ctx.lineTo(bx - ux * 12 * s, by - uy * 12 * s); ctx.lineTo(bx - px * 3 * s, by - py * 3 * s); ctx.closePath(); ctx.fill();
    // the blade
    const h0x = tx - ux * 2 * s, h0y = ty - uy * 2 * s;
    ctx.beginPath();
    ctx.moveTo(h0x + px * 5 * s, h0y + py * 5 * s);
    ctx.quadraticCurveTo(tx + ux * 8 * s + px * 9 * s, ty + uy * 8 * s + py * 9 * s, tx + ux * 32 * s, ty + uy * 32 * s);
    ctx.quadraticCurveTo(tx + ux * 8 * s - px * 9 * s, ty + uy * 8 * s - py * 9 * s, h0x - px * 5 * s, h0y - py * 5 * s);
    ctx.closePath();
    ctx.fillStyle = CR_HEX; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * s; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(h0x, h0y); ctx.lineTo(tx + ux * 24 * s, ty + uy * 24 * s); ctx.lineWidth = 1.4 * s; ctx.stroke();
    // the collar
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(h0x, h0y, 4 * s, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
  /** a javelin of crimson light pointing along (ux, uy), tip at (x, y) */
  function drawJavelin(ctx, x, y, ux, uy, L, w, a) {
    const px = -uy, py = ux, bx = x - ux * L, by = y - uy * L;
    ctx.globalAlpha = (a === undefined ? 1 : a) * 0.3;
    ctx.strokeStyle = CR_HEX; ctx.lineCap = 'round'; ctx.lineWidth = w * 3.2;
    ctx.beginPath(); ctx.moveTo(bx - ux * L * 0.5, by - uy * L * 0.5); ctx.lineTo(x, y); ctx.stroke();
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.strokeStyle = INK; ctx.lineWidth = w + 3;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(x - ux * w * 2, y - uy * w * 2); ctx.stroke();
    ctx.strokeStyle = CR_HEX; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(x - ux * w * 2, y - uy * w * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - ux * w * 4 + px * w * 1.5, y - uy * w * 4 + py * w * 1.5);
    ctx.lineTo(x + ux * w * 2, y + uy * w * 2);
    ctx.lineTo(x - ux * w * 4 - px * w * 1.5, y - uy * w * 4 - py * w * 1.5);
    ctx.closePath();
    ctx.fillStyle = CR_HEX; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, w * 0.3);
    ctx.beginPath(); ctx.moveTo(bx + ux * L * 0.3, by + uy * L * 0.3); ctx.lineTo(x - ux * w * 4, y - uy * w * 4); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  /** a huge crimson moon with black cloud streaks across it */
  function drawMoon(ctx, x, y, r, a, t) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a * 0.25;
    ctx.fillStyle = CR_HEX;
    ctx.beginPath(); ctx.arc(x, y, r * 1.35, 0, TAU); ctx.fill();
    ctx.globalAlpha = a;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e03049'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#b81830';
    for (const [dx, dy, rr] of [[-0.35, -0.25, 0.22], [0.3, 0.1, 0.28], [-0.1, 0.45, 0.16], [0.42, -0.42, 0.12]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); ctx.fill(); }
    ctx.fillStyle = INK;
    for (let i = 0; i < 3; i++) {
      const yy = y + (i - 1) * r * 0.55 + Math.sin((t || 0) * 0.6 + i) * 6, ww = r * (1.6 - i * 0.25), xx = x + Math.sin((t || 0) * 0.4 + i * 2) * r * 0.3;
      ctx.beginPath(); ctx.ellipse(xx, yy, ww, r * 0.05, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  // ---------------- entities ----------------
  /** a javelin stuck in the floor, fading */
  class Stuck {
    constructor(x, ang, L, life) { this.kind = 'fx'; this.layer = 'back'; this.x = x; this.ang = ang; this.L = L || 70; this.t = 0; this.life = life || 0.8; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const a = this.t > this.life - 0.3 ? (this.life - this.t) / 0.3 : 1;
      const ux = Math.cos(this.ang), uy = Math.sin(this.ang);
      drawJavelin(ctx, this.x + ux * 14, 14 * uy, ux, uy, this.L, 5, a);
    }
  }
  /** her shadow stretches across the floor, pins the foe's, and thorns of darkness erupt from it */
  class ShadowPin {
    constructor(f) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.x0 = f.x; this.x1 = f.x; this.t = 0; this.dead = false; this.spikes = []; this.n = 0; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, t = this.t;
      if (t < 0.4 && o) this.x1 = U.damp(this.x1, o.x, 9, dt);
      if (t < 0.4) this.x0 = f.x;
      if (t >= 0.4 && !this.pinned) {
        this.pinned = true;
        const self = this;
        m.addHitbox({ owner: f, x: this.x1, y: -50, hw: 60, hh: 60, life: 0.08, dmg: 10, kb: [0, 0], stun: 1.1, element: 'crimson', clash: false, onHit() { self.held = true; FX.text(o.x, o.y - 150, 'PINNED', CR_HEX, 30); } });
        Au().play('slash', 0.8);
        darkFlames(this.x1, -6, 10, 40, 300, 0);
      }
      if (this.held && o && t < 1.5) { o.x = U.damp(o.x, this.x1, 12, dt); o.vx = 0; }
      // thorns from the shadow
      const times = [0.6, 0.8, 1.0, 1.25];
      while (this.n < times.length && t >= times[this.n]) {
        const last = this.n === times.length - 1;
        const x = this.x1 + (last ? 0 : U.rand(-30, 30));
        this.spikes.push({ x, t: 0, h: last ? 190 : U.rand(90, 140), w: last ? 34 : 22, lean: last ? 0 : U.rand(-0.25, 0.25) });
        m.addHitbox({ owner: f, x, y: last ? -90 : -60, hw: last ? 44 : 34, hh: last ? 90 : 60, life: 0.08, dmg: last ? 18 : 6, kb: last ? [120, -820] : [0, -60], stun: last ? 0.5 : 0.4, launch: last, heavy: last, element: 'crimson', clash: false });
        Au().play(last ? 'heavy' : 'slash', last ? 1 : 0.6);
        darkFlames(x, -8, last ? 12 : 5, 20, 300, 0);
        if (last) { m.cam.shake(10); FX.ring(x, -4, { r0: 10, r1: 120, life: 0.35, color: CR, w: 5, flat: 0.3, add: false }); }
        this.n++;
      }
      for (const sp of this.spikes) sp.t += dt;
      if (t > 2.0) this.dead = true;
    }
    draw(ctx) {
      const t = this.t, out = Math.min(1, t / 0.35), fade = t > 1.6 ? Math.max(0, 1 - (t - 1.6) / 0.4) : 1;
      if (fade <= 0) return;
      // the shadow: a black streak along the floor with a crimson rim
      const xa = this.x0, xb = U.lerp(this.x0, this.x1, out);
      ctx.globalAlpha = fade;
      ctx.beginPath();
      const n = 16;
      for (let i = 0; i <= n; i++) { const u = i / n, x = U.lerp(xa, xb, u); ctx.lineTo(x, -2 - (5 + Math.sin(u * 14 + t * 20) * 2.5) * Math.sin(u * Math.PI)); }
      for (let i = n; i >= 0; i--) { const u = i / n, x = U.lerp(xa, xb, u); ctx.lineTo(x, 3 + 3 * Math.sin(u * Math.PI)); }
      ctx.closePath();
      ctx.fillStyle = INK; ctx.fill();
      ctx.strokeStyle = CR_HEX; ctx.lineWidth = 2; ctx.stroke();
      if (this.pinned) {
        // a crimson ring nailed into the floor under the foe
        ctx.strokeStyle = CR_HEX; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(this.x1, 0, 54, 9, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(this.x1, 0, 44, 6, 0, 0, TAU); ctx.fill();
      }
      // the thorns
      for (const sp of this.spikes) {
        const k = Math.min(1, sp.t / 0.07) * (sp.t > 0.35 ? Math.max(0, 1 - (sp.t - 0.35) / 0.25) : 1);
        if (k <= 0) continue;
        const h = sp.h * k, tx = sp.x + sp.lean * h;
        ctx.beginPath(); ctx.moveTo(sp.x - sp.w / 2 - 2, 2); ctx.lineTo(tx, -h - 3); ctx.lineTo(sp.x + sp.w / 2 + 2, 2); ctx.closePath();
        ctx.fillStyle = CR_HEX; ctx.fill();
        ctx.beginPath(); ctx.moveTo(sp.x - sp.w / 2 + 2, 0); ctx.lineTo(tx, -h + 6); ctx.lineTo(sp.x + sp.w / 2 - 2, 0); ctx.closePath();
        ctx.fillStyle = INK; ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }
  /** a crimson rune circle under the foe; a pillar of red light erupts out of it */
  class Sigil {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.x = x; this.t = 0; this.dead = false; this.n = 0; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, t = this.t;
      if (t < 0.55 && o) this.x = U.clamp(U.damp(this.x, o.x, 8, dt), 60, m.arena.width - 60);
      if (t >= 0.62 && this.n < 5 && t >= 0.62 + this.n * 0.11) {
        const last = this.n === 4;
        m.addHitbox({ owner: f, x: this.x, y: -230, hw: last ? 62 : 52, hh: 240, life: 0.06, dmg: last ? 22 : 5, kb: last ? [60, -980] : [0, -100], stun: last ? 0.5 : 0.35, launch: last, heavy: last, element: 'crimson', clash: false });
        if (this.n === 0) { m.cam.shake(14); m.flash(CR, 0.25); Au().play('boom', 0.7); Au().play('screech', 0.5); }
        if (last) { m.cam.shake(16); Au().play('heavy', 1); crimsonBurst(this.x, -280, 1.6); }
        this.n++;
      }
      if (t > 0.62 && t < 1.3) {
        for (let i = 0; i < 2; i++) FX.add({ type: 'shade', x: this.x + U.rand(-36, 36), y: U.rand(-40, -380), vy: -U.rand(300, 600), life: U.rand(0.25, 0.45), size: U.rand(8, 14), size1: 2, color: CR, fill: INK, add: false });
        if (Math.random() < dt * 20) feathers(this.x + U.rand(-30, 30), U.rand(-60, -300), 1, 200);
      }
      if (t > 1.6) this.dead = true;
    }
    draw(ctx) {
      const t = this.t, x = this.x;
      const r = 92 * Math.min(1, t / 0.3), fade = t > 1.3 ? Math.max(0, 1 - (t - 1.3) / 0.3) : 1;
      // the rune circle, flat on the floor
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(x, 0);
      ctx.scale(1, 0.22);
      ctx.lineWidth = 7; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      ctx.lineWidth = 3.5; ctx.strokeStyle = CR_HEX;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, TAU); ctx.stroke();
      // a rotating six-point star and rune ticks
      ctx.rotate(t * 2.2);
      ctx.beginPath();
      for (let k = 0; k < 2; k++) for (let i = 0; i <= 3; i++) { const a = k * Math.PI / 3 + (i / 3) * TAU; const X = Math.cos(a) * r * 0.72, Y = Math.sin(a) * r * 0.72; if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); }
      ctx.stroke();
      ctx.fillStyle = CR_HEX;
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.fillRect(Math.cos(a) * r * 0.86 - 3, Math.sin(a) * r * 0.86 - 3, 6, 6); }
      ctx.restore();
      // the pillar of red light
      if (t >= 0.62 && t < 1.45) {
        const k = t < 0.7 ? (t - 0.62) / 0.08 : t > 1.2 ? Math.max(0, 1 - (t - 1.2) / 0.25) : 1;
        const w = (t > 1.06 && t < 1.2 ? 74 : 56) * k, H = 720;
        ctx.globalAlpha = 0.3 * k;
        ctx.fillStyle = CR_HEX; ctx.fillRect(x - w * 1.5, -H, w * 3, H);
        ctx.globalAlpha = 1;
        ctx.fillStyle = INK; ctx.fillRect(x - w - 3, -H, w * 2 + 6, H);
        ctx.fillStyle = CR_HEX; ctx.fillRect(x - w, -H, w * 2, H);
        ctx.fillStyle = INK; ctx.fillRect(x - w * 0.3, -H, w * 0.6, H);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(x - w * 0.82, -H, w * 0.12, H);
      }
      ctx.globalAlpha = 1;
    }
  }
  /** a cross of crimson light: one beam up, one along the floor (the ult and the finale) */
  class CrossBlast {
    constructor(x, y, s) { this.kind = 'fx'; this.layer = 'front'; this.x = x; this.y = y; this.s = s || 1; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 1.0) this.dead = true; }
    draw(ctx) {
      const t = this.t, s = this.s, k = t < 0.08 ? t / 0.08 : Math.max(0, 1 - (t - 0.08) / 0.9);
      const w = 46 * s * k, x = this.x, y = this.y;
      ctx.globalAlpha = 0.25 * k; ctx.fillStyle = CR_HEX;
      ctx.fillRect(x - w * 2, y - 1400, w * 4, 1600); ctx.fillRect(x - 1800, y - w * 1.4, 3600, w * 2.8);
      ctx.globalAlpha = 1;
      ctx.fillStyle = INK; ctx.fillRect(x - w - 4, y - 1400, w * 2 + 8, 1600); ctx.fillRect(x - 1800, y - w * 0.6 - 4, 3600, w * 1.2 + 8);
      ctx.fillStyle = CR_HEX; ctx.fillRect(x - w, y - 1400, w * 2, 1600); ctx.fillRect(x - 1800, y - w * 0.6, 3600, w * 1.2);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - w * 0.35, y - 1400, w * 0.7, 1600); ctx.fillRect(x - 1800, y - w * 0.2, 3600, w * 0.4);
      ctx.globalAlpha = 1;
    }
  }

  // ---------------- icons ----------------
  const ICONS = {
    javelin(ctx, s) { ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(-0.38 * s, 0.38 * s); ctx.lineTo(0.2 * s, -0.2 * s); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0.42 * s, -0.42 * s); ctx.lineTo(0.1 * s, -0.24 * s); ctx.lineTo(0.24 * s, -0.1 * s); ctx.closePath(); ctx.fill(); },
    dive(ctx, s) { ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.moveTo(-0.4 * s, -0.4 * s); ctx.lineTo(0.25 * s, 0.25 * s); ctx.stroke(); ctx.fillRect(-0.42 * s, 0.32 * s, 0.84 * s, 0.07 * s); ctx.beginPath(); ctx.moveTo(0.36 * s, 0.36 * s); ctx.lineTo(0.1 * s, 0.26 * s); ctx.lineTo(0.26 * s, 0.1 * s); ctx.closePath(); ctx.fill(); },
    feathers(ctx, s) { for (let i = -1; i <= 1; i++) { ctx.save(); ctx.rotate(i * 0.45); ctx.beginPath(); ctx.ellipse(0, -0.12 * s, 0.09 * s, 0.3 * s, 0, 0, TAU); ctx.fill(); ctx.restore(); } },
    pin(ctx, s) { ctx.beginPath(); ctx.ellipse(0, 0.3 * s, 0.42 * s, 0.08 * s, 0, 0, TAU); ctx.fill(); for (const dx of [-0.2, 0, 0.2]) { ctx.beginPath(); ctx.moveTo((dx - 0.07) * s, 0.3 * s); ctx.lineTo(dx * s, (dx ? -0.1 : -0.38) * s); ctx.lineTo((dx + 0.07) * s, 0.3 * s); ctx.closePath(); ctx.fill(); } },
    sigil(ctx, s) { ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.arc(0, 0, 0.36 * s, 0, TAU); ctx.stroke(); ctx.beginPath(); for (let k = 0; k < 2; k++) for (let i = 0; i <= 3; i++) { const a = k * Math.PI / 3 + (i / 3) * TAU - Math.PI / 2; const X = Math.cos(a) * 0.3 * s, Y = Math.sin(a) * 0.3 * s; if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); } ctx.stroke(); },
    moon(ctx, s) { ctx.beginPath(); ctx.arc(0, 0, 0.36 * s, 0, TAU); ctx.fill(); ctx.fillRect(-0.46 * s, -0.04 * s, 0.92 * s, 0.07 * s); },
  };

  /** where her front hand is, and the angle from it to the foe's chest (kept within reach of where she faces) */
  function aimAt(f, o, spread) {
    const J = f.pup.J, c = o.center();
    let a = Math.atan2(c.y - J.hB.y, c.x - J.hB.x);
    const base = f.facing > 0 ? 0 : Math.PI;
    const lim = spread || 1.25;
    a = base + U.clamp(U.wrapAngle(a - base), -lim, lim);
    return a;
  }

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'javelin', name: 'Blood Javelin', cd: 4.6, hover: true,
      desc: 'Conjures a javelin of crimson light and hurls it down at the foe. It makes them bleed, and sticks in the floor if it misses.',
      icon: ICONS.javelin,
      ai: { range: [150, 820], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 420 },
      start(f) { f.vx *= 0.3; Au().play('charge', 0.4); },
      update(f, t, dt, m) {
        f.face();
        f.pose(t < 0.22 ? K.conjure : K.throwP, t < 0.22 ? 16 : 30);
        const J = f.pup.J;
        if (t < 0.24 && Math.random() < dt * 40) FX.add({ type: 'shade', x: J.hB.x + U.rand(-10, 10), y: J.hB.y + U.rand(-10, 10), vy: -80, life: 0.3, size: 9, size1: 2, color: CR, fill: INK, add: false });
        if (f.at(0.24)) {
          const a = aimAt(f, f.opp, 1.25), sp = 1550;
          f.proj({
            x: J.hB.x, y: J.hB.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 16, life: 1.1, dmg: 19, kb: [300, -160], stun: 0.42, bleed: 1, element: 'crimson',
            onUpdate(p) {
              if (Math.random() < 0.7) FX.add({ type: 'shade', x: p.x - p.vx * 0.04, y: p.y - p.vy * 0.04, vx: -p.vx * 0.05, vy: -p.vy * 0.05 - 40, life: 0.28, size: 9, size1: 2, color: CR, fill: INK, add: false });
            },
            onDie(p, mm, why) {
              crimsonBurst(p.x, p.y, why === 'hit' ? 1.1 : 0.8);
              if (why === 'ground') { mm.addEnt(new Stuck(p.x, Math.atan2(p.vy, p.vx), 72, 0.9)); FX.decal(p.x, 0, 36, 'scorch', 3); Au().play('thunk', 0.7); }
            },
            render(ctx, p) { const sp2 = Math.hypot(p.vx, p.vy) || 1; drawJavelin(ctx, p.x, p.y, p.vx / sp2, p.vy / sp2, 74, 5); },
          });
          Au().play('throw', 1);
          Au().play('whoosh', 0.8);
        }
        return t >= 0.44;
      },
    },
    {
      id: 'dive', name: 'Raptor Dive', cd: 7.5,
      desc: 'Climbs high, then dives on the foe spear-first like a hawk. The impact sends a ring of black fire across the floor.',
      icon: ICONS.dive,
      ai: { range: [110, 680], w: 1.1, cond: (f, o, d, dy) => dy > -200 },
      start(f) { f.vx = -f.facing * 120; f.vy = -760; f.grav = 0; Au().play('flap', 1); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        f.grav = 0;
        if (t < 0.34) {
          // climb
          f.face();
          f.pose(K.rise, 16);
          f.vy = U.damp(f.vy, 0, 5, dt);
          f.vx = U.damp(f.vx, 0, 4, dt);
          f.pup.fx.wrate = 20;
          f.pup.fx.sglow = t / 0.34;
          if (f.at(0.26)) { const J = f.pup.J; FX.add({ type: 'star', x: J.tip.x, y: J.tip.y, life: 0.2, size: 16, size1: 30, color: '255,255,255', rot: 0 }); Au().play('chime', 0.5); }
          return false;
        }
        if (!d.go) {
          d.go = t;
          const tx = o.x + o.vx * 0.12 - f.facing * 6;
          let dx = tx - f.x, dy = -f.y;
          if (Math.abs(dx) < 40) dx = f.facing * 40;
          const L = Math.hypot(dx, dy) || 1;
          d.vx = (dx / L) * 2000; d.vy = (dy / L) * 2000;
          f.facing = U.sign(dx) || f.facing;
          d.rot = Math.PI / 2 + Math.atan2(d.vy, Math.abs(d.vx));
          d.hb = m.addHitbox({ owner: f, x: f.x, y: f.y, hw: 44, hh: 44, life: 0.7, dmg: 22, kb: [380, -480], launch: true, heavy: true, element: 'crimson', clash: false, kbDir: f.facing });
          Au().play('screech', 0.45);
          Au().play('whoosh', 1.2);
        }
        if (!d.imp) {
          // the dive
          f.vx = d.vx; f.vy = d.vy;
          SL.copyPose(f._tmp2, K.dive);
          f._tmp2[10] = d.rot;
          f.pup.set(f._tmp2, 40);
          f.pup.fx.wang = -1.05;
          f.ghost(0.1);
          const J = f.pup.J;
          d.hb.x = J.tip.x; d.hb.y = J.tip.y - 10;
          darkFlames(J.hip.x, J.hip.y, 2, 10, 120);
          if (Math.random() < 0.5) feathers(J.neck.x, J.neck.y, 1, 120);
          FX.add({ type: 'line', x: J.tip.x, y: J.tip.y, rot: Math.atan2(-d.vy, -d.vx), len: U.rand(60, 120), size: 3, life: 0.12, color: CR, add: false });
          if (f.onGround || t - d.go > 0.55) {
            d.imp = t;
            d.hb.dead = true;
            f.vx = 0; f.vy = 0;
            f.pup.fx.wang = undefined;
            if (f.onGround) {
              m.addHitbox({ owner: f, x: f.x, y: -30, hw: 140, hh: 44, life: 0.08, dmg: 12, kb: [320, -420], launch: true, element: 'crimson', clash: false });
              m.cam.shake(16);
              FX.decal(f.x, 0, 110, 'crack', 6);
              FX.dust(f.x, 0, 12);
              crimsonBurst(f.x, -20, 1.3);
              FX.ring(f.x, -4, { r0: 10, r1: 200, life: 0.4, color: CR, w: 7, flat: 0.25, add: false });
              for (let i = 0; i < 16; i++) { const x = f.x + (i - 7.5) * 18; FX.add({ type: 'shade', x, y: -4, vx: (i - 7.5) * 30, vy: -U.rand(100, 260), drag: 1.5, life: U.rand(0.4, 0.7), size: U.rand(12, 20), size1: 2, color: CR, fill: INK, add: false }); }
              feathers(f.x, -60, 10, 380);
              Au().play('heavy', 1);
              Au().play('boom', 0.6);
            }
          }
          return false;
        }
        f.pose(K.land, 20);
        f.pup.fx.sglow = U.damp(f.pup.fx.sglow || 0, 0, 6, dt);
        return t - d.imp >= 0.3;
      },
      cancel(f) { if (f.d.hb) f.d.hb.dead = true; f.pup.fx.wang = undefined; f.pup.fx.sglow = 0; },
    },
    {
      id: 'feathers', name: 'Feather Storm', cd: 6.5, hover: true,
      desc: 'Beats her wings and throws a fan of razor feathers. Each one curves toward the foe and opens a bleeding cut.',
      icon: ICONS.feathers,
      ai: { range: [100, 720], w: 1.0, cond: (f, o, d, dy) => Math.abs(dy) < 400 },
      start(f) { f.vx *= 0.2; },
      update(f, t, dt, m) {
        f.face();
        f.pose(K.spread, 14);
        const fx = f.pup.fx;
        fx.wang = t < 0.2 ? 0.75 : U.lerp(0.75, -0.7, Math.min(1, (t - 0.2) / 0.1));
        if (f.at(0.2)) { Au().play('flap', 1.2); Au().play('whoosh', 1); feathers(f.x - f.facing * 30, f.y - 90, 8, 300); }
        for (let i = 0; i < 7; i++) {
          if (!f.at(0.21 + i * 0.03)) continue;
          const o = f.opp, J = f.pup.J;
          const a = aimAt(f, o, 1.3) + (i - 3) * 0.14, sp = 1050;
          f.proj({
            x: J.neck.x + f.facing * 10, y: J.neck.y + 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 12, life: 0.95, dmg: 7, kb: [100, -20], stun: 0.18, bleed: 1, element: 'crimson', homing: 2.6, target: o,
            onUpdate(p) { if (p.t > 0.3) p.homing = 0; },
            onDie(p) { feathers(p.x, p.y, 2, 160); },
            render(ctx, p) {
              const ang = Math.atan2(p.vy, p.vx), s = 13;
              ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang);
              ctx.globalAlpha = 0.5; ctx.strokeStyle = CR_HEX; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-s * 3, 0); ctx.lineTo(-s, 0); ctx.stroke(); ctx.globalAlpha = 1;
              ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(-s * 0.1, -s * 0.46, s, 0); ctx.quadraticCurveTo(-s * 0.1, s * 0.34, -s, 0); ctx.closePath();
              ctx.fillStyle = INK; ctx.fill(); ctx.strokeStyle = CR_HEX; ctx.lineWidth = 2; ctx.stroke();
              ctx.beginPath(); ctx.moveTo(-s * 1.25, 0); ctx.lineTo(s * 0.8, 0); ctx.stroke();
              ctx.restore();
            },
          });
        }
        if (t > 0.45) fx.wang = undefined;
        return t >= 0.5;
      },
      cancel(f) { f.pup.fx.wang = undefined; },
    },
    {
      id: 'pin', name: 'Shadow Pin', cd: 8, hover: true,
      desc: 'Drives her spear into her own shadow. It stretches across the floor, pins the foe\'s shadow so they can\'t move, and thorns of darkness erupt out of it.',
      icon: ICONS.pin,
      ai: { range: [120, 820], w: 1.0, cond: (f, o) => o.onGround },
      start(f, m) { f.vx = 0; m.addEnt(new ShadowPin(f)); },
      update(f, t, dt, m) {
        f.pose(t < 0.1 ? K.rise : K.plunge, 22);
        const J = f.pup.J;
        if (f.at(0.12)) { Au().play('slash', 1); FX.ring(J.tip.x, J.tip.y, { r0: 6, r1: 50, life: 0.2, color: CR, w: 4, add: false }); }
        if (t > 0.12 && t < 0.5) {
          // a black line from the spear tip down to her shadow
          if (Math.random() < 0.8) FX.add({ type: 'line', x: J.tip.x, y: J.tip.y, rot: Math.PI / 2, len: Math.max(10, -J.tip.y), size: 3, life: 0.05, color: '28,27,31', add: false });
        }
        return t >= 0.75;
      },
    },
    {
      id: 'sigil', name: 'Crimson Sigil', cd: 10, hover: true,
      desc: 'Raises her spear. A crimson rune circle opens under the foe, then a pillar of red light erupts out of it, hitting again and again before it throws them skyward.',
      icon: ICONS.sigil,
      ai: { range: [0, 900], w: 0.9, cond: (f, o) => o.y > -220 },
      start(f, m) { f.vx = 0; m.addEnt(new Sigil(f, f.opp.x)); Au().play('charge', 0.8); },
      update(f, t, dt, m) {
        f.face();
        f.pose(K.raise, 14);
        f.pup.fx.sglow = Math.min(1, t * 3);
        const J = f.pup.J;
        if (Math.random() < dt * 30) FX.add({ type: 'shade', x: J.tip.x + U.rand(-8, 8), y: J.tip.y, vy: -120, life: 0.35, size: 10, size1: 2, color: CR, fill: INK, add: false });
        if (t >= 0.7) { f.pup.fx.sglow = 0; return true; }
        return false;
      },
      cancel(f) { f.pup.fx.sglow = 0; },
    },
  ];

  // ---------------- ultimate: Crimson Moon ----------------
  const ultimate = {
    name: 'Crimson Moon',
    kanji: '紅月',
    desc: 'Soars into a sky gone dark. A crimson moon rises behind her, she rains javelins of red light down on the foe, then dives out of the moon like a falling star. Once per match.',
    icon: ICONS.moon,
    start(c, m) {
      const d = (c.d = { moon: 0, n: 0, spears: [], flying: [], last: 0 });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.mx = c.o.x;
      m.gradeT.dark = 0.72;
      m.grade.tint = CR; m.gradeT.tintA = 0.22;
      m.addEnt({ kind: 'fx', layer: 'back', dead: false, update() { if (m.cine !== c && d.moon < 0.02) this.dead = true; if (m.cine !== c) d.moon = Math.max(0, d.moon - 0.02); }, draw(ctx) { drawMoon(ctx, d.mx, -470, 175, d.moon, m.t); } });
      m.addEnt({
        kind: 'fx', layer: 'front', dead: false,
        update(dt) {
          for (const s of d.flying) s.t += dt;
          for (const s of d.spears) s.t += dt;
          if (m.cine !== c) { this.ft = (this.ft || 0) + dt; if (this.ft > 1) this.dead = true; }
        },
        draw(ctx) {
          for (const s of d.flying) if (!s.done) { const u = Math.min(1, s.t / s.dur), x = U.lerp(s.x0, s.x1, u), y = U.lerp(s.y0, s.y1, u), L = Math.hypot(s.x1 - s.x0, s.y1 - s.y0) || 1; drawJavelin(ctx, x, y, (s.x1 - s.x0) / L, (s.y1 - s.y0) / L, 80, 5); }
          for (const s of d.spears) if (!s.gone) drawJavelin(ctx, s.x + Math.cos(s.a) * 16, Math.sin(s.a) * 16, Math.cos(s.a), Math.sin(s.a), 76, 5, this.ft ? Math.max(0, 1 - this.ft * 2) : 1);
        },
      });
      Au().play('flap', 1.2);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const dir = U.sign(o.x - f.x) || f.facing;
      f.facing = dir;
      o.facing = -dir;
      f.pup.fx.wrate = 14;
      // up into the dark
      if (t < 0.9) {
        f.pose(K.rise, 10);
        f.y = U.damp(f.y, -420, 3.4, dt);
        f.x = U.damp(f.x, o.x - dir * 60, 2.5, dt);
        if (t > 0.3) d.moon = U.damp(d.moon, 1, 3, dt);
        if (Math.random() < dt * 20) feathers(f.x, f.y - 60, 1, 120);
        o.pup.set(PO.look, 8);
        m.focus = { x: (f.x + o.x) / 2, y: -250, z: 0.76, k: 4 };
        return false;
      }
      // the rain of javelins
      if (t < 2.6) {
        d.moon = U.damp(d.moon, 1, 3, dt);
        f.y = U.damp(f.y, -420, 4, dt);
        const throwN = Math.floor((t - 0.9) / 0.1);
        f.pose(throwN % 2 ? K.throwP : K.conjure, 30);
        if (throwN !== d.tn) {
          d.tn = throwN;
          const body = throwN % 2 === 0;
          const J = f.pup.J;
          const x1 = body ? o.x + U.rand(-14, 14) : o.x + U.rand(-140, 140), y1 = body ? o.y - U.rand(40, 80) : 0;
          d.flying.push({ x0: J.hB.x, y0: J.hB.y, x1, y1, t: 0, dur: 0.16, body });
          Au().play('throw', 0.6);
        }
        for (const s of d.flying) {
          if (s.done || s.t < s.dur) continue;
          s.done = true;
          if (s.body) { m.ultHit(c, 9, { stop: 0.03, shake: 8, sfx: 'slash', power: 1.2 }); crimsonBurst(s.x1, s.y1, 0.8); }
          const gx = s.body ? o.x + U.rand(-50, 50) : s.x1;
          d.spears.push({ x: gx, a: Math.atan2(s.y1 - s.y0, s.x1 - s.x0) + U.rand(-0.1, 0.1), t: 0 });
          darkFlames(gx, -6, 4, 10, 200);
          FX.dust(gx, 0, 3);
        }
        o.pup.set(Math.floor(t * 8) % 2 ? PO.hurt : PO.hurt2, 30);
        m.focus = { x: (f.x + o.x) / 2, y: -250, z: 0.76, k: 3 };
        return false;
      }
      // the spear gathers the moon's light
      if (t < 3.1) {
        f.pose(K.rise, 16);
        f.pup.fx.sglow = Math.min(1, (t - 2.6) * 3);
        const J = f.pup.J;
        for (let i = 0; i < 2; i++) { const a = Math.random() * TAU, r = U.rand(80, 160); FX.add({ type: 'line', x: J.tip.x + Math.cos(a) * r, y: J.tip.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, rot: a, len: 30, size: 3, life: 0.2, color: CR, add: false }); }
        if (!d.ch) { d.ch = true; Au().play('charge', 1); }
        m.focus = { x: f.x, y: f.y - 60, z: 1.0, k: 4 };
        return false;
      }
      // she falls out of the moon like a star
      if (t < 3.42) {
        if (!d.dv) { d.dv = true; d.x0 = f.x; d.y0 = f.y; Au().play('screech', 0.7); Au().play('whoosh', 1.4); }
        const u = (t - 3.1) / 0.32;
        f.x = U.lerp(d.x0, o.x - dir * 20, u * u);
        f.y = U.lerp(d.y0, -20, u * u);
        SL.copyPose(f._tmp2, K.dive);
        f._tmp2[10] = Math.PI / 2 + Math.atan2(-d.y0, Math.abs(o.x - d.x0) + 1);
        f.pup.set(f._tmp2, 40);
        f.pup.fx.wang = -1.05;
        f.ghost(0.1);
        darkFlames(f.x, f.y - 50, 4, 16, 200);
        feathers(f.x, f.y - 60, 1, 150);
        m.focus = { x: f.x, y: f.y - 40, z: 0.85, k: 6 };
        return false;
      }
      if (!d.imp) {
        d.imp = true;
        f.y = 0;
        f.pup.fx.wang = undefined;
        f.pup.fx.sglow = 0;
        f.pose(K.land, 40);
        m.ultHit(c, 36, { stop: 0.12, shake: 30, sfx: 'boom', power: 2.2 });
        m.addEnt(new CrossBlast(o.x, -60, 1.4));
        m.flash(CR, 0.6);
        FX.decal(o.x, 0, 160, 'crack', 7);
        FX.ring(o.x, -4, { r0: 10, r1: 320, life: 0.5, color: CR, w: 9, flat: 0.25, add: false });
        crimsonBurst(o.x, -60, 2);
        feathers(o.x, -80, 24, 600);
        // every javelin in the floor goes off, nearest first
        d.spears.sort((a, b) => Math.abs(a.x - o.x) - Math.abs(b.x - o.x));
        d.det = 0;
      }
      const st = t - 3.42;
      while (d.det < d.spears.length && st > d.det * 0.035) {
        const s = d.spears[d.det++];
        s.gone = true;
        crimsonBurst(s.x, -30, 0.9);
        if (d.det % 3 === 0) Au().play('boom', 0.4);
      }
      f.pose(K.land, 20);
      if (st > 0.45 && !d.fin) {
        d.fin = true;
        m.ultFinish(c, 150, dir * 520, -1150);
      }
      d.moon = U.damp(d.moon, 0, 2, dt);
      m.focus = { x: o.x, y: -120, z: 0.95, k: 3 };
      return st >= 1.2;
    },
  };

  // ---------------- basic combo (spear, in flight) ----------------
  const slash = (a0, a1, r, tilt) => function (f) {
    if (f.at(0.05)) { FX.slash(f.x + f.facing * 30, f.y - 70, { r: r || 80, a0, a1, dir: f.facing, color: CR, w: 18, life: 0.24, tilt: tilt || 0 }); Au().play('swing'); }
  };
  const combo = [
    {
      dur: 0.26, cancel: 0.12, lunge: 140, trail: 'blade', trailT: [0.02, 0.12],
      keys: [[0, K.wind], [0.06, K.thrust, U.ease.out], [0.26, K.fly]],
      hits: [{ t: 0.06, life: 0.07, ox: 88, oy: -42, hw: 64, hh: 38, dmg: 20, kb: [200, -30], stun: 0.32 }],
      fx(f) { if (f.at(0.06)) { const J = f.pup.J; FX.add({ type: 'line', x: J.tip.x, y: J.tip.y, rot: Math.atan2(J.tip.y - J.hF.y, J.tip.x - J.hF.x), len: 70, size: 4, life: 0.1, color: CR, add: false }); darkFlames(J.tip.x, J.tip.y, 2, 6, 120); } },
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 120, trail: 'blade', trailT: [0.02, 0.15],
      keys: [[0, K.sweepA], [0.08, K.sweepB, U.ease.out], [0.3, K.fly]],
      hits: [{ t: 0.07, life: 0.07, ox: 62, oy: -46, hw: 62, hh: 52, dmg: 22, kb: [240, -60], stun: 0.34 }],
      fx: slash(-2.5, 0.7, 86),
    },
    {
      dur: 0.36, cancel: 0.2, lunge: 100, trail: 'blade', trailT: [0.04, 0.22],
      keys: [[0, K.fly], [0.04, K.spinA], [0.16, K.spinB], [0.36, K.fly]],
      hits: [{ t: 0.12, life: 0.1, ox: 30, oy: -52, hw: 78, hh: 62, dmg: 24, kb: [260, -120], stun: 0.36 }],
      fx(f) {
        if (f.at(0.08)) { FX.slash(f.x, f.y - 66, { r: 88, a0: -Math.PI, a1: Math.PI, dir: f.facing, color: CR, w: 16, life: 0.26 }); Au().play('flap', 0.8); feathers(f.x, f.y - 70, 4, 260); }
      },
    },
    {
      dur: 0.56, cancel: 0.36, lunge: 90, trail: 'blade', trailT: [0.12, 0.3],
      keys: [[0, K.slamA], [0.12, K.slamA], [0.2, K.slamB, U.ease.out], [0.56, K.fly]],
      hits: [{ t: 0.2, life: 0.08, ox: 72, oy: -32, hw: 74, hh: 62, dmg: 32, kb: [420, -640], launch: true, heavy: true }],
      fx(f) {
        if (f.at(0.08)) { f.pup.fx.sglow = 1; Au().play('charge', 0.4); }
        if (f.at(0.2)) {
          f.pup.fx.sglow = 0;
          FX.slash(f.x + f.facing * 36, f.y - 60, { r: 100, a0: -2.8, a1: 0.9, dir: f.facing, color: CR, w: 24, life: 0.3 });
          const J = f.pup.J;
          crimsonBurst(J.tip.x, J.tip.y, 1);
          Au().play('heavy', 0.8);
        }
      },
    },
  ];
  // when she can't fly (crushed, or before take-off): a falling stab
  const air = {
    dur: 0.4, cancel: 0.28, grav: 0.6, trail: 'blade', trailT: [0.04, 0.24],
    keys: [[0, K.rise], [0.08, K.plunge, U.ease.out], [0.4, K.fly]],
    hits: [{ t: 0.08, life: 0.14, ox: 26, oy: 0, hw: 50, hh: 54, dmg: 22, kb: [180, 420], stun: 0.35 }],
  };

  // ---------------- the CPU's read of the air ----------------
  /**
   * Valkyan picks her height: low to fight up close, high to rain javelins and feathers and to set up dives.
   * She dodges shots by climbing over them, slips up and away from close threats,
   * and dives on anyone lying on the floor.
   */
  function think(ai, f, o, c) {
    if (!f.hovering()) return false;
    const m = f.m;
    ai.vT = (ai.vT || 0) - ai.L.react;
    const ranged = (f.cds[0] <= 0 ? 1 : 0) + (f.cds[2] <= 0 ? 1 : 0) + (f.cds[4] <= 0 ? 1 : 0);
    if (ai.vT <= 0) {
      ai.vT = U.rand(1.6, 3.2);
      const high = Math.random() < 0.08 + ranged * 0.1 + (f.hpFrac() < o.hpFrac() ? 0.1 : 0);
      ai.vMode = high ? 'sky' : 'strike';
    }
    f.hoverY = ai.vMode === 'sky' ? -200 : -58;
    // a shot coming in at her height: climb over it
    if (c.proj && Math.random() < 0.35) {
      f.hoverY = Math.min(f.hoverY, c.proj.y - 150);
      ai.vMode = 'sky'; ai.vT = 1.2;
      if (f.jumps > 0) { ai.press('jump'); ai.mx = -c.dir * 0.4; return true; }
    }
    // a blow coming at close range: lift up and away (or meet it with a dive from above)
    if (c.threat && c.dist < 170 && Math.random() < 0.3) {
      ai.vMode = 'sky'; ai.vT = 1.4;
      if (f.jumps > 0) { ai.press('jump'); ai.mx = -c.dir; ai.moveT = 0.3; return true; }
    }
    // punish anyone on the floor
    if ((o.state === 'down' || o.state === 'getup' || o.state === 'land') && f.cds[1] <= 0 && c.dist > 110 && c.dist < 680 && Math.random() < 0.45) {
      ai.press('ab', 1);
      return true;
    }
    // high up: keep her distance and let the abilities do the work
    if (ai.vMode === 'sky' && c.dist < 240 && Math.random() < 0.5 && ai.moveT <= 0) {
      ai.mx = -c.dir;
      ai.moveT = U.rand(0.25, 0.45);
      if (Math.random() < 0.25 && f.dashCd <= 0) ai.press('dash');
      return true;
    }
    // low and in range: go in hard
    if (ai.vMode === 'strike' && c.dist < 92 && m.phase === 'fight' && Math.random() < ai.L.aggr * 0.6) {
      ai.press('attack');
      ai.comboT = 0.9;
      ai.comboPress = 0.12;
      ai.mx = 0;
      return true;
    }
    return false;
  }

  const introKeys = [[0, K.fly], [0.6, K.rise], [1.0, K.cutin, U.ease.out], [1.4, K.idle]];

  const VALKYAN = {
    id: 'valkyan',
    name: 'VALKYAN',
    title: 'The Red Sky',
    kanji: '翼',
    element: 'crimson',
    elementRGB: CR,
    ghostColor: 'rgb(140,14,36)',
    trailRGB: CR,
    bio: 'A winged soldier from somewhere above the red clouds. Old soldiers swear she has flown over every battlefield there is. She entered the tournament to see, up close, how strong the fighters down here really are.',
    style: { color: '#c41a32', colorBack: '#8f1024', glowRGB: CR, width: 6 },
    colors: { main: '#c41a32', light: '#ffb3bf', dark: '#5c0a17' },
    stats: { hp: 960, speed: 470, jump: 820, toughness: 1.15 },
    fly: { y: -58 },
    dash: { speed: 1300, dur: 0.2, cd: 0.6, air: 2 },
    blade: { len: 66, ang: 0 },
    weapon: 'spear',
    ai: { range: [40, 320], abilityRate: 1.05, retreat: 0.25, dashRate: 1.4, think },
    poses: { idle: K.idle, fly: K.fly, flyUp: K.flyUp, lock: K.lock, cutin: K.cutin, charge: K.raise, portrait: K.portrait, victory: K.raise, block: K.lock, runArms: [0.4, 0.9, -0.2, 0.6] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back: drawWings, weapon: drawSpear },
    overlay(ctx, f) {
      // up against the moon she's a black silhouette with a red edge
      if (f.ultSil > 0.01) f.pup.draw(ctx, { sil: INK, alpha: f.ultSil });
    },
    ambient(f, dt) {
      const p = f.pup, fx = p.fx;
      if (f.state !== 'intro' && p.bladeA < 1) p.bladeA = Math.min(1, p.bladeA + dt * 3);
      const flying = !f.onGround && f.state !== 'down' && f.state !== 'ko' && f.state !== 'launched';
      fx.wsp = U.damp(fx.wsp === undefined ? 0.2 : fx.wsp, flying ? 1 : 0.18, 6, dt);
      const rate = fx.wrate || (flying ? 8 + Math.max(0, -f.vy) / 90 : 2);
      fx.wph = (fx.wph || 0) + dt * rate;
      fx.wrate = 0;
      // a wingbeat now and then
      if (flying && Math.floor(fx.wph / TAU) !== fx.wbeat) {
        fx.wbeat = Math.floor(fx.wph / TAU);
        if (f.hovering() && Math.random() < 0.5) FX.add({ type: 'arcwave', x: f.x, y: f.y + 8, rot: Math.PI / 2, len: 1.8, size: 14, size1: 46, life: 0.3, color: CR, add: false, layer: 0 });
        if (Math.random() < 0.35) feathers(f.x - f.facing * 30, f.y - 80, 1, 80);
      }
      if (f.state !== 'ult') f.ultSil = U.damp(f.ultSil || 0, 0, 6, dt);
      else f.ultSil = f.y < -300 ? U.damp(f.ultSil || 0, 0.85, 4, dt) : U.damp(f.ultSil || 0, 0, 8, dt);
    },
    takeoffFx(f) { FX.dust(f.x, 0, 8); feathers(f.x, -40, 4, 200); Au().play('flap', 0.9); },
    dashFx(f) { feathers(f.x, f.y - 60, 5, 280); darkFlames(f.x, f.y - 60, 4, 16, 150); Au().play('flap', 0.7); },
    jumpFx(f) { feathers(f.x, f.y - 30, 4, 220); Au().play('flap', 0.9); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      f.pup.bladeA = U.clamp((t - 0.6) / 0.3, 0, 1);
      f.pup.fx.wsp = t < 0.9 ? 1 : 0.2;
      tmp[12] = t < 0.9 ? -120 * (1 - t / 0.9) : 0;
      if (t < 0.9) f.pup.fx.wph = (f.pup.fx.wph || 0) + 0.25;
      if (f.at(0.9)) { FX.dust(f.x, 0, 10); feathers(f.x, -60, 10, 300); Au().play('flap', 1.1); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, K.raise);
      f.pup.fx.wsp = 0.9;
      if (Math.random() < 0.08) feathers(f.x + U.rand(-120, 120), f.y - U.rand(100, 220), 1, 40);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(VALKYAN);
  SL.ValkKit = { drawWings, drawWing, drawSpear, drawJavelin, drawMoon, CrossBlast, Stuck, feathers, darkFlames, crimsonBurst, CR, CR_HEX, K };
})();
