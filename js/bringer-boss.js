/* Stick Legends — BRINGER, the way he fights when he's the one waiting for you: the Grand Final of a LAST STAND, and nowhere else.
   None of the moves he has when you pick him. Here he uses everything the field gives him: his halo comes off and it's a saw, or a door for
   something much bigger than him to reach through; lances hang in the sky; the crosshair on his face opens and burns the floor.
   He can't be staggered (steady.js), so every one of these can be seen coming, and every one leaves him standing still for a moment after.
   At two thirds and at one third of his health another halo lights over his head: more of everything, and at the end the giants join in.
     Match makes the director when o.stand is set; he's always fighters[1]. His look, his kill and his colours are in fighters/bringer.js. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, TAU = Math.PI * 2, PI = Math.PI, INK = SL.INK || '#1c1b1f', sin = Math.sin, cos = Math.cos;
  const Q = SL.BringerKit; if (!Q || !Q.def) return;
  const { def: BR, pal, cobaltBurst, reticle, haloRing, Prop, Crystals, crackle } = Q, Au = () => SL.Audio, E = U.ease.out;
  const K = Object.assign({}, Q.K, {
    bowlW: P(0.42, 0.05, -1.35, -0.2, 0.9, 1.5, 1.05, -1.2, -0.55, -0.6), bowl: P(0.66, -0.1, 1.35, 0.05, -0.9, 0.8, 1.15, -1.25, -0.85, -0.2),
    bootW: P(-0.12, 0.05, 0.9, 1.7, 0.1, 1.9, 1.75, -2.2, -0.1, -0.3), boot: P(-0.52, 0.25, 0.7, 1.5, -0.9, 1.0, 1.68, -0.02, -0.12, -0.18),
    fistW: P(0.2, 0.1, 0.35, 2.3, 0.7, 1.7, 0.75, -0.9, -0.55, -0.4), fist: P(0.12, -0.05, 1.78, -0.05, -1.35, 0.4, 0.62, -0.4, -0.7, -0.25),
    call: P(-0.12, -0.35, 2.95, 0.15, 0.2, 1.7, 0.3, -0.25, -0.35, -0.2), drop: P(0.4, 0.15, 0.75, 0.0, -0.8, 0.9, 0.7, -0.75, -0.55, -0.3),
    punchW: P(-0.22, 0.05, -0.7, 2.0, 1.35, 0.9, 0.75, -0.7, -0.5, -0.4), punch: P(0.6, 0.0, 1.6, 0.0, -1.15, 1.2, 1.05, -0.95, -0.9, -0.15),
    stare: P(-0.1, 0.2, -0.6, 0.7, -0.85, 0.7, 0.5, -0.35, -0.55, -0.3), glare: P(0.2, -0.1, -0.95, 0.5, -1.2, 0.5, 0.75, -0.6, -0.75, -0.25),
    knee: P(0.95, 0.35, 0.72, 0.1, -1.05, 0.8, 1.45, -1.9, -0.35, -1.55), plunge: P(0.35, 0.3, 0.45, 0.1, 0.25, 0.25, 1.1, -1.9, 0.5, -1.7),
    snuff: P(0.0, 0.25, 1.5, 1.75, 0.2, 1.6, 0.3, -0.2, -0.3, -0.15), drawW: P(-0.1, 0.15, 0.75, 2.2, -0.35, 1.6, 0.85, -0.8, -0.55, -0.35), drawn: P(0.5, -0.05, 1.95, -0.1, -1.4, 0.35, 1.2, -1.15, -0.95, -0.1),
  });
  /** where it's going to land: white while there's time, red when there isn't */
  const HOT = '#ff3d55', COLD = '#ffffff';
  const stage = (f) => f.bStage || 1, wall = (m, x, g) => U.clamp(x, g || 50, m.arena.width - (g || 50)), wave = (m, x, amp) => { if (m.as) m.as.wave = { x, amp, ph: 0, speed: 18, len: 520, decay: 2.8 }; };
  /** what he does to you. (Nothing of his gets stopped by a clash) */
  const hit = (f, h) => f.m.addHitbox(Object.assign({ owner: f, element: 'cobalt', clash: false, stun: 0.42, life: 0.08 }, h));

  /** his crosshair, lying on the floor */
  function mark(ctx, x, y, R, flat, col, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, flat); ctx.lineCap = 'butt'; for (const [w, c] of [[15, INK], [8, col]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i < 4; i++) { const b = a + i * TAU / 4; ctx.moveTo(cos(b - 0.6) * R, sin(b - 0.6) * R); ctx.arc(0, 0, R, b - 0.6, b + 0.6); ctx.moveTo(cos(b) * R * 0.45, sin(b) * R * 0.45); ctx.lineTo(cos(b) * R * 1.22, sin(b) * R * 1.22); } ctx.stroke(); } ctx.restore();
  }

  // =====================================================================
  // THE HALO, OFF HIS HEAD
  // =====================================================================
  /** a ring of light with teeth on it. It rolls out, thinks about it, and comes home */
  function sawArt(ctx, x, y, R, a, B, k, al) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = al === undefined ? 1 : al; ctx.rotate(a); ctx.lineJoin = 'round'; const n = 14, q = 0.34 * k;
    ctx.beginPath(); for (let i = 0; i < n; i++) { const b = i * TAU / n; ctx.lineTo(cos(b) * R, sin(b) * R); ctx.quadraticCurveTo(cos(b + 0.2) * R * (1 + q * 0.7), sin(b + 0.2) * R * (1 + q * 0.7), cos(b + 0.4) * R * (1 + q), sin(b + 0.4) * R * (1 + q)); } ctx.closePath(); ctx.moveTo(R * 0.68, 0); ctx.arc(0, 0, R * 0.68, 0, TAU, true);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = B.c; ctx.fill('evenodd');
    ctx.strokeStyle = B.d; ctx.lineWidth = R * 0.07; ctx.beginPath(); ctx.arc(0, 0, R * 0.74, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = R * 0.09; ctx.beginPath(); ctx.arc(0, 0, R * 0.87, 0, TAU); ctx.stroke();
    ctx.strokeStyle = B.l; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 4; i++) { const b = i * TAU / 4; ctx.moveTo(cos(b) * R * 0.62, sin(b) * R * 0.62); ctx.lineTo(cos(b) * R * 0.34, sin(b) * R * 0.34); } ctx.stroke(); ctx.restore();
  }
  class Saw {
    constructor(f, D, o) { Object.assign(this, { kind: 'fx', layer: 'front', owner: f, f, D, t: 0, dead: false, saw: true, R: 46, y: -46, wait: 0, reach: 800, a: 0, tr: [], home: false }, o); this.x = f.x; this.x0 = f.x; }
    update(dt, m) {
      if (m.phase === 'ult') { this.dead = true; return; } const f = this.f, B = pal(f), p0 = this.t; this.t += dt; const t = this.t - this.wait, on = (x) => p0 - this.wait < x && t >= x, OUT = 0.66, HANG = 0.16, BACK = 0.62; if (m.phase !== 'fight' || f.hp <= 0) { this.dead = true; return; }
      this.a += dt * this.D * (this.home ? -26 : 26) * (t < 0 ? 0.6 : 1); if (t < 0) { const J = f.pup.J; this.x = J.hF.x + this.D * 4; this.py = J.hF.y - 6; return; }
      if (on(0)) { this.x0 = f.x + this.D * 40; this.end = wall(m, this.x0 + this.D * this.reach, 60); this.hb = hit(f, { attach: this, flip: false, ox: 0, oy: 0, hw: this.R * 0.78, hh: this.R * 0.8, life: OUT, dmg: 24, kb: [260, -430], launch: true, kbDir: this.D }); Au().play('slash', 1); Au().play('zap', 0.7); m.cam.shake(5); }
      if (t < OUT) { const u = t / OUT; this.x = U.lerp(this.x0, this.end, 1 - (1 - u) * (1 - u)); } else if (t < OUT + HANG) this.x = this.end; else { if (!this.home) { this.home = true; this.hb = hit(f, { attach: this, flip: false, ox: 0, oy: 0, hw: this.R * 0.78, hh: this.R * 0.8, life: BACK, dmg: 20, kb: [240, -400], launch: true, kbDir: -this.D }); Au().play('whoosh', 0.8); } const u = (t - OUT - HANG) / BACK; if (u >= 1) { this.dead = true; if (this.hb) this.hb.dead = true; FX.ring(f.x, f.y - 128, { r0: 60, r1: 14, life: 0.2, color: B.lrgb, w: 5, flat: 0.35 }); Au().play('ching', 0.6); return; } this.x = U.lerp(this.end, f.x, u * u); }
      this.py = this.y; this.tr.push([this.x, this.a]); if (this.tr.length > 7) this.tr.shift();
      if (this.y > -80) { if (Math.random() < dt * 90) FX.sparks(this.x - this.D * 8, -3, 2, Math.random() < 0.5 ? B.lrgb : '255,255,255', this.home === this.D > 0 ? 0 : PI, 0.9, 620); if (Math.abs(this.x - (this.lx || 0)) > 62) { this.lx = this.x; FX.decal(this.x, 0, 34, 'crack', 2); } }
    }
    draw(ctx) {
      const B = pal(this.f), t = this.t - this.wait; if (t < 0) { const u = U.clamp(this.t / this.wait, 0, 1), k = U.ease.outBack(Math.min(1, u * 1.3)); if (this.py !== undefined && !this.second) { ctx.globalAlpha = 0.25; ctx.fillStyle = B.l; ctx.beginPath(); ctx.arc(this.x, this.py, this.R * 1.5 * k, 0, TAU); ctx.fill(); sawArt(ctx, this.x, this.py, 14 + (this.R - 14) * k, this.a, B, k, 1); } return; }
      this.tr.forEach((q, i) => { if (i < this.tr.length - 1 && i % 2 === 0) sawArt(ctx, q[0], this.y, this.R * 0.98, q[1], B, 1, 0.08 + 0.05 * i); }); ctx.globalAlpha = 0.28; ctx.fillStyle = B.c; ctx.beginPath(); ctx.arc(this.x, this.y, this.R * 1.55, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; sawArt(ctx, this.x, this.y, this.R, this.a, B, 1, 1);
      if (!this.home && t > 0.62) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(this.x, this.y, this.R * (2 - (t - 0.62) * 5), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    }
  }

  // =====================================================================
  // LANCES OUT OF THE SKY
  // =====================================================================
  /** a spear of cobalt as long as he's tall, point down at (0, 0) */
  function lanceArt(ctx, B, L, w) {
    ctx.lineJoin = 'round'; const sh = (p, c) => { ctx.beginPath(); for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); if (c) { ctx.fillStyle = c; ctx.fill(); } }, H = L * 0.42;
    sh([0, 0, -w, -H * 0.62, -w * 0.5, -H, -w * 0.32, -L, 0, -L - w * 1.4, w * 0.32, -L, w * 0.5, -H, w, -H * 0.62]); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = B.c; ctx.fill();
    sh([0, 0, w, -H * 0.62, w * 0.5, -H, w * 0.32, -L, 0, -L - w * 1.4, 0, 0], B.d); sh([0, -6, -w * 0.72, -H * 0.62, -w * 0.3, -H * 0.96, -w * 0.12, -H * 0.5], B.l); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w * 0.12, -H * 0.2); ctx.lineTo(-w * 0.16, -L * 0.94); ctx.stroke();
    ctx.fillStyle = B.c; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(-w * 0.86, -H - 9, w * 1.72, 9); ctx.fill(); ctx.stroke();
  }
  class Lance {
    constructor(f, x, wait, o) { Object.assign(this, { kind: 'fx', layer: 'front', owner: f, f, x, wait, t: 0, dead: false, hung: true, up: 345, seed: Math.random() * 9 }, o); }
    update(dt, m) {
      if (m.phase === 'ult' || (m.phase !== 'fight' && this.t < this.wait)) { this.dead = true; return; } const p0 = this.t; this.t += dt; const A = this.wait, B = pal(this.f);
      if (p0 < A && this.t >= A) { hit(this.f, { x: this.x, y: -95, hw: 27, hh: 100, dmg: 22, kb: [140, -420], launch: true, kbDir: U.sign(m.opp(this.f).x - this.x) || 1 }); cobaltBurst(this.x, -8, 4, 0.5, B); FX.decal(this.x, 0, 50, 'crack', 5); FX.dust(this.x, 0, 4); m.cam.shake(5); if (!this.mute) { Au().play('thunk', 0.7); Au().play('shatter', 0.5); wave(m, this.x, 9); } }
      if (this.t > A + 0.42) { this.dead = true; for (let i = 0; i < 3; i++) cobaltBurst(this.x, -30 - i * 55, 2, 0.2, B); }
    }
    draw(ctx) {
      const t = this.t, A = this.wait, B = pal(this.f), x = this.x, L = 205; if (t < A) {
        const u = t / A, k = U.clamp(t / 0.16, 0, 1), hot = u > 0.72; const col = hot ? HOT : COLD; ctx.globalAlpha = (hot ? 0.3 : 0.1 + 0.12 * u) * k; ctx.fillStyle = col; ctx.fillRect(x - 27, -this.up + 20, 54, this.up - 20); ctx.globalAlpha = k; const ring = () => { ctx.beginPath(); ctx.ellipse(x, 2, 30 + 16 * (1 - u), 6 + 3 * (1 - u), 0, 0, TAU); for (const s of [-1, 1]) { ctx.moveTo(x + s * 18, 2); ctx.lineTo(x + s * (44 + 12 * (1 - u)), 2); } ctx.stroke(); }; ctx.strokeStyle = INK; ctx.lineWidth = 8; ring(); ctx.strokeStyle = col; ctx.lineWidth = 4; ring(); ctx.globalAlpha = 1; }
      const fall = U.clamp((t - A + 0.075) / 0.075, 0, 1), y = t >= A ? 12 : -this.up * (1 - fall) - (1 - U.ease.outBack(U.clamp(t / 0.2, 0, 1))) * 60 + 3 * sin(t * 30 + this.seed) * (t > A * 0.7 && fall <= 0 ? 1 : 0); ctx.save(); ctx.translate(x, y); ctx.globalAlpha = t < A ? U.clamp(t / 0.14, 0, 1) : 1; if (t >= A) { ctx.beginPath(); ctx.rect(-60, -400, 120, 400 - 10); ctx.clip(); ctx.rotate(0.05 * sin(this.seed) + 0.03 * sin((t - A) * 60) * Math.max(0, 1 - (t - A) * 6)); } lanceArt(ctx, B, L, 21); ctx.restore(); if (fall > 0 && t < A) { ctx.globalAlpha = 0.6; ctx.fillStyle = B.l; ctx.beginPath(); ctx.moveTo(x - 14, y - L); ctx.lineTo(x, y - L - 330); ctx.lineTo(x + 14, y - L); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }

  // =====================================================================
  // SOMETHING BIGGER THAN HIM
  // =====================================================================
  /** a giant's arm, reaching along +x: L long, its fist at the end. The same black stone as the ones standing behind him */
  function armArt(ctx, L, R, B, t, hot) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const w = R * 0.62, X = L - R * 0.9, arm = (g, c) => { ctx.strokeStyle = c; ctx.lineWidth = w * 2 + g; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(X, 0); ctx.stroke(); };
    const blk = (g) => { ctx.beginPath(); ctx.moveTo(X - R * 0.5 - g, -R * 0.78 - g); ctx.lineTo(X + R * 0.5, -R * 0.96 - g); ctx.quadraticCurveTo(X + R * 0.98 + g, -R * 0.9 - g, X + R * 0.94 + g, -R * 0.4); ctx.lineTo(X + R * 0.98 + g, R * 0.5); ctx.quadraticCurveTo(X + R * 0.9 + g, R * 0.98 + g, X + R * 0.4, R * 0.95 + g); ctx.lineTo(X - R * 0.5 - g, R * 0.78 + g); ctx.closePath(); };
    arm(14, B.c); blk(8); ctx.fillStyle = B.c; ctx.fill(); arm(0, '#0f1630'); blk(0); ctx.fillStyle = '#0f1630'; ctx.fill(); ctx.strokeStyle = B.c; ctx.lineWidth = R * 0.06;
    // fingers, folded over, and the thumb across them
    for (let i = 1; i < 4; i++) { const y = -R * 0.92 + i * R * 0.47; ctx.beginPath(); ctx.moveTo(X + R * 0.95, y); ctx.lineTo(X + R * 0.18, y + R * 0.03); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(X + R * 0.18, -R * 0.82); ctx.lineTo(X + R * 0.16, R * 0.34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X - R * 0.36, R * 0.42); ctx.quadraticCurveTo(X + R * 0.1, R * 0.2, X + R * 0.52, R * 0.36); ctx.quadraticCurveTo(X + R * 0.72, R * 0.62, X + R * 0.4, R * 0.74); ctx.lineTo(X - R * 0.3, R * 0.8); ctx.closePath(); ctx.fillStyle = '#18224a'; ctx.fill(); ctx.stroke();
    // cobalt in the cracks of it
    ctx.strokeStyle = hot > 0.5 ? '#ffffff' : B.l; ctx.lineWidth = R * 0.05; ctx.globalAlpha *= 0.55 + 0.45 * sin(t * 12) * hot; ctx.beginPath(); for (let i = 0; i < 6; i++) { const x = X - R * (1 + i * 1.15), s = i % 2 ? 1 : -1; ctx.moveTo(x, -s * w * 0.8); ctx.lineTo(x - R * 0.2, -s * w * 0.2); ctx.lineTo(x + R * 0.12, s * w * 0.1); ctx.lineTo(x - R * 0.1, s * w * 0.6); } ctx.moveTo(X + R * 0.9, -R * 0.2); ctx.lineTo(X + R * 0.5, -R * 0.1); ctx.lineTo(X + R * 0.62, R * 0.2); ctx.stroke();
  }
  /** a halo big enough to climb through, seen from the side */
  function gate(ctx, x, y, r, a, k, B, t) {
    if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(a); const ry = r * U.ease.outBack(Math.min(1, k)), rx = ry * 0.3; ctx.fillStyle = '#060a1c'; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill(); for (const [w, c] of [[22, 'rgba(' + B.rgb + ',0.32)'], [12, INK], [8, B.c], [2.6, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = B.l; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 16; i++) { const b = i * TAU / 16 + t * 1.4, q = i % 4 ? 1.12 : 1.22; ctx.moveTo(cos(b) * rx * 1.07, sin(b) * ry * 1.07); ctx.lineTo(cos(b) * rx * q, sin(b) * ry * q); } ctx.stroke(); ctx.restore();
  }
  /** a door opens, and a fist the size of a cart comes out of it. a: which way (0 or PI along the floor, PI/2 down) */
  class Arm {
    constructor(f, x, y, a, o) { Object.assign(this, { kind: 'fx', layer: 'front', owner: f, f, x, y, a, t: 0, dead: false, arm: true, R: 60, L: 660, wait: 0.55, dmg: 30 }, o); this.down = Math.abs(a - PI / 2) < 0.1; Au().play('charge', 0.7); }
    update(dt, m) {
      if (m.phase === 'ult' || (m.phase !== 'fight' && this.t < this.wait)) { this.dead = true; return; } const p0 = this.t; this.t += dt; const t = this.t, A = this.wait, f = this.f, B = pal(f), R = this.R, D = cos(this.a) >= 0 ? 1 : -1;
      if (this.down && this.track && t < A - 0.24) this.x = U.damp(this.x, wall(m, this.track.x, 90), 9, dt);
      if (p0 < A && t >= A) {
        Au().play('boom', 1); Au().play('heavy', 1); m.cam.shake(13); m.cam.zoomPunch(0.04);
        if (this.down) { hit(f, { x: this.x, y: -80, hw: R * 1.12, hh: 84, dmg: this.dmg, kb: [300, -720], launch: true, heavy: true, guardBreak: true, kbDir: U.sign(m.opp(f).x - this.x) || 1 }); wave(m, this.x, 18); FX.debris(this.x, 0, 12, '60,90,160'); FX.decal(this.x, 0, 150, 'crack', 7); cobaltBurst(this.x, -10, 12, 1.2, B); FX.ring(this.x, -4, { r0: 30, r1: 270, life: 0.4, color: B.rgb, w: 12, flat: 0.2 }); FX.dust(this.x, 0, 14); } else { hit(f, { x: this.x + D * this.L * 0.5, y: this.y, hw: this.L * 0.5, hh: R * 0.92, life: 0.12, dmg: this.dmg, kb: [820, -420], launch: true, heavy: true, guardBreak: true, kbDir: D }); for (let i = 0; i < 6; i++) FX.dust(this.x + D * this.L * (i + 0.5) / 6, 0, 3, -D); const ex = this.x + D * this.L; FX.ring(ex, this.y, { r0: 20, r1: 190, life: 0.28, color: '255,255,255', w: 9, flat: 1.6 }); cobaltBurst(ex, this.y, 9, 1, B); }
      }
      if (t > A + 0.62) this.dead = true;
    }
    draw(ctx) {
      const t = this.t, A = this.wait, B = pal(this.f), R = this.R, k = t < A + 0.34 ? U.clamp(t / 0.24, 0, 1) : 1 - U.clamp((t - A - 0.34) / 0.26, 0, 1), u = U.clamp(t / A, 0, 1), D = cos(this.a) >= 0 ? 1 : -1;
      if (t < A) { const col = u > 0.62 ? HOT : COLD; ctx.globalAlpha = (0.12 + 0.2 * u) * (0.8 + 0.2 * sin(t * 26)); ctx.fillStyle = col; if (this.down) { ctx.fillRect(this.x - R * 1.1, this.y, R * 2.2, -this.y); ctx.globalAlpha = 0.25 + 0.5 * u; ctx.fillStyle = '#070b1e'; ctx.beginPath(); ctx.ellipse(this.x, 4, R * (0.5 + 0.8 * u), R * 0.2 * (0.5 + 0.8 * u), 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; for (const [w, cc] of [[9, INK], [4.5, col]]) { ctx.strokeStyle = cc; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(this.x, 4, R * 1.3, R * 0.26, 0, 0, TAU); ctx.stroke(); } } else { ctx.fillRect(D > 0 ? this.x : this.x - this.L, this.y - R * 0.92, this.L, R * 1.84); ctx.globalAlpha = 0.9 * u; ctx.fillStyle = col; for (let i = 0; i < 4; i++) { const x = this.x + D * (((t * 700 + i * this.L / 4) % this.L)); ctx.beginPath(); ctx.moveTo(x, this.y - 18); ctx.lineTo(x + D * 20, this.y); ctx.lineTo(x, this.y + 18); ctx.lineTo(x + D * 7, this.y); ctx.closePath(); ctx.fill(); } } ctx.globalAlpha = 1; }
      gate(ctx, this.x, this.y, R * 1.75, this.a, k, B, t);
      // out: a hair of a second to get there, stands, and goes back in
      const out = t < A - 0.06 ? 0 : t < A + 0.02 ? (t - A + 0.06) / 0.08 : t < A + 0.22 ? 1 : 1 - U.ease.inOut(U.clamp((t - A - 0.22) / 0.26, 0, 1)), Z = this.down ? -this.y + 6 : this.L, peek = U.clamp((t - 0.16) / (A - 0.22), 0, 1), l = out > 0 ? U.lerp(R * 0.7, Z, out) : R * 1.3 * U.ease.outBack(peek) - R * 0.6 * U.clamp((t - A + 0.2) / 0.12, 0, 1); if (l < R * 0.2 || k < 0.2) return;
      ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.a); if (D < 0) ctx.scale(1, -1); ctx.beginPath(); ctx.rect(0, -R * 3, 4000, R * 6); ctx.ellipse(0, 0, R * 0.52, R * 1.72, 0, PI / 2, PI * 1.5); ctx.clip(); if (out > 0.5) for (let i = 1; i < 4; i++) { ctx.globalAlpha = 0.1; ctx.save(); ctx.translate(-i * 26, 0); armArt(ctx, l, R, B, t, 1); ctx.restore(); } ctx.globalAlpha = 1; armArt(ctx, l, R, B, t, out > 0 ? 1 : u); ctx.restore(); ctx.globalAlpha = 1;
    }
  }

  // =====================================================================
  // THE MOVES
  // =====================================================================
  const mote = (f, dt, x, y, r, n) => { if (Math.random() < dt * (n || 40)) { const a = Math.random() * TAU, R = U.rand(0.6, 1) * r, B = pal(f); FX.add({ type: 'glow', x: x + cos(a) * R, y: y + sin(a) * R, vx: -cos(a) * R * 4, vy: -sin(a) * R * 4, life: 0.24, size: 17, size1: 3, color: Math.random() < 0.3 ? B.lrgb : B.rgb }); } };
  const abilities = [
    {
      id: 'bbHalo', name: 'Crown of Teeth', cd: 4.6, desc: 'His halo comes off, grows teeth, and rolls. It comes back, too.', ai: { range: [200, 1000], w: 1.6 }, warn: { t: 0.44, range: 900, jump: true, block: true },
      start(f) { f.vx = 0; const s = stage(f), D = f.facing; f.m.addEnt(new Saw(f, D, { wait: 0.44 })); if (s > 1) f.m.addEnt(new Saw(f, D, { wait: 0.8, y: -176, R: 40, second: true })); if (s > 2) f.m.addEnt(new Saw(f, D, { wait: 1.2, second: true, reach: 1000 })); Au().play('charge', 0.6); },
      update(f, t, dt) { const s = stage(f), n = s, T = [0.44, 0.8, 1.2]; let p = K.bowlW, i = 0; while (i < n && t > T[i] + 0.2) i++; if (i < n) p = t < T[i] - 0.14 ? K.call : t < T[i] - 0.03 ? K.bowlW : K.bowl; else p = t < T[n - 1] + 0.34 ? K.bowl : K.idle; for (let j = 0; j < n; j++) if (f.at(T[j])) { f.vx = f.facing * 190; crackle(f.pup.J.hF.x, f.pup.J.hF.y, 20, pal(f), 2); } f.vx = U.damp(f.vx, 0, 8, dt); f.pup.trailOn = i < n && t > T[i] - 0.05 ? 'handF' : null; f.pose(p, p === K.bowl ? 46 : 20); return t >= T[n - 1] + 0.62; },
      cancel(f) { f.pup.trailOn = null; for (const e of f.m.ents) if (e.saw) e.dead = true; },
    },
    {
      id: 'bbFall', name: 'Deadfall', cd: 6.4, desc: 'He goes straight up. A crosshair looks for you on the floor. Then he comes straight down.', ai: { range: [140, 1100], w: 1.3 }, warn: { t: 1.1, range: 1400, jump: false },
      start(f, m) {
        const d = f.d, B = pal(f); f.vx = 0; d.n = stage(f) > 2 ? 2 : 1; d.i = 0; d.x = f.x; d.lk = 0; d.a = 0;
        m.addEnt(new Prop(f, (ctx, p) => { if (d.a <= 0.01) return; const k = d.lk; ctx.save(); ctx.globalAlpha = d.a * (0.1 + 0.2 * k); ctx.fillStyle = k ? HOT : COLD; ctx.fillRect(d.x - 88, -1300, 176, 1300); ctx.globalAlpha = d.a; ctx.fillStyle = 'rgba(6,10,28,0.55)'; ctx.beginPath(); ctx.ellipse(d.x, 4, 40 + 50 * d.u, 8 + 9 * d.u, 0, 0, TAU); ctx.fill(); mark(ctx, d.x, 3, 92 + 60 * (1 - d.u), 0.24, k ? HOT : COLD, p.t * (k ? 3 : 1.2)); ctx.restore(); ctx.save(); ctx.globalAlpha = d.a; ctx.fillStyle = k ? HOT : COLD; for (let i = 0; i < 3; i++) { const y = -90 - ((p.t * (k ? 520 : 240) + i * 70) % 210); ctx.beginPath(); ctx.moveTo(d.x - 20, y); ctx.lineTo(d.x, y + 18); ctx.lineTo(d.x + 20, y); ctx.lineTo(d.x, y + 8); ctx.closePath(); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1; }, (p, dt, m2) => { if (f.d !== d || f.state !== 'ability' || m2.phase !== 'fight') p.dead = true; }));
      },
      update(f, t, dt, m) {
        const d = f.d, B = pal(f), o = f.opp; if (t < 0.24) { f.face(); f.pose(K.crouch, 26); mote(f, dt, f.x, f.y - 40, 110, 50); return false; }
        if (!d.up) { d.up = true; d.t0 = t; f.onGround = false; f.plat = null; FX.dust(f.x, 0, 14); FX.ring(f.x, -4, { r0: 14, r1: 190, life: 0.35, color: B.rgb, w: 9, flat: 0.25 }); FX.decal(f.x, 0, 110, 'crack', 5); Au().play('sonic', 0.9); Au().play('whoosh', 1); m.cam.shake(9); wave(m, f.x, 12); }
        const s = t - d.t0, trk = d.i ? 0.5 : 0.78, LK = 0.3, FALL = 0.09; f.grav = 0; f.vx = f.vy = 0;
        if (!d.down) {
          f.passThrough = true; f.inv = Math.max(f.inv, 0.06);
          if (s < 0.14) { f.y = -s / 0.14 * 620; f.pose(K.call, 40); f.pup.alpha = 1 - U.clamp((s - 0.06) / 0.08, 0, 1); f.ghost(0.06); return false; }
          f.pup.alpha = 0; f.y = -460; if (s < 0.14 + trk) { d.u = (s - 0.14) / trk; d.a = Math.min(1, d.a + dt * 8); d.x = U.damp(d.x, wall(m, o.x + o.vx * 0.1), 8, dt); f.x = d.x; if (Math.floor(s * 9) !== d.tk) { d.tk = Math.floor(s * 9); Au().play('tick', 0.5 + 0.6 * d.u); } return false; }
          if (!d.lk) { d.lk = 1; d.u = 1; Au().play('click', 1.2); Au().play('charge', 0.5); } f.x = d.x; if (s < 0.14 + trk + LK) return false;
          const u = (s - 0.14 - trk - LK) / FALL; f.pup.alpha = 1; f.y = -900 * (1 - Math.min(1, u)); f.pup.snap(K.plunge); f.ghost(0.1); if (u < 1) return false;
          // and down
          d.down = true; d.dt = t; d.a = 0; d.lk = 0; f.y = 0; f.onGround = true; f.grav = 1; f.passThrough = false; f.inv = 0; f.pup.snap(K.knee); hit(f, { x: f.x, y: -70, hw: 92, hh: 84, dmg: 34, kb: [420, -700], launch: true, heavy: true, guardBreak: true, kbDir: U.sign(o.x - f.x) || 1 });
          for (const D of [-1, 1]) m.addEnt(new Crystals(f, f.x + D * 118, D, 2 + stage(f), false)); cobaltBurst(f.x, -10, 16, 1.6, B); FX.debris(f.x, 0, 14, '60,90,160'); FX.decal(f.x, 0, 190, 'crack', 8); FX.ring(f.x, -4, { r0: 20, r1: 330, life: 0.42, color: B.rgb, w: 15, flat: 0.2 }); FX.light(f.x, -60, 320, B.rgb, 0.3, 1); m.cam.shake(18); m.cam.zoomPunch(0.07); m.speed(0.2, f.x, -30); wave(m, f.x, 24); Au().play('boom', 1.2); Au().play('heavy', 1); Au().play('shatter', 0.7); return false;
        }
        const r = t - d.dt; if (d.i + 1 < d.n && r > 0.34) { d.i++; d.down = false; d.t0 = t; d.x = f.x; d.u = 0; f.onGround = false; Au().play('sonic', 0.8); FX.dust(f.x, 0, 10); return false; }
        f.grav = 1; f.pose(r < 0.62 ? K.knee : K.idle, r < 0.62 ? 30 : 10); return r >= 0.84;
      },
      cancel(f) { f.grav = 1; f.pup.alpha = 1; f.passThrough = false; f.d.a = 0; if (f.y < -100) f.y = 0; },
    },
    {
      id: 'bbLine', name: 'Firing Line', cd: 7.2, desc: 'Lances hang in the sky over every other step. Find the gap. Then find the next one.', ai: { range: [170, 1200], w: 1.3, setup: true }, warn: { t: 0.9, range: 1400 },
      start(f, m) { f.vx = 0; const o = f.opp, n = 1 + stage(f), S = 178; f.d.n = n; f.d.q = []; for (let w = 0; w < n; w++) for (let i = -4; i <= 4; i++) { const x = o.x + i * S + (w % 2 ? S / 2 : 0); if (x < 30 || x > m.arena.width - 30) continue; f.d.q.push({ at: 0.3 + w * 0.62 + Math.abs(i) * 0.012, x, m: i !== 0 }); } f.d.q.sort((a, b) => a.at - b.at); Au().play('charge', 0.8); },
      update(f, t, dt, m) { const d = f.d; f.vx = 0; while (d.q && d.q.length && d.q[0].at <= t) { const q = d.q.shift(); m.addEnt(new Lance(f, q.x, 0.84, { mute: q.m })); if (!q.m) Au().play('ching', 0.5); } mote(f, dt, f.pup.J.hF.x, f.pup.J.hF.y, 90, t < 0.9 ? 40 : 0); const last = 0.3 + (d.n - 1) * 0.62, dn = t > last + 0.72; if (f.at(last + 0.76)) { m.cam.shake(6); Au().play('snap', 1); } f.pose(dn ? K.drop : K.call, dn ? 40 : 16); return t >= last + 1.15; },
    },
    {
      id: 'bbGiant', name: 'The Hand That Follows', cd: 6.4, desc: 'He throws a punch at nothing. Something the size of a house throws it with him.', ai: { range: [0, 640], w: 1.6 }, warn: { t: 0.56, range: 680, jump: true, interrupt: false },
      start(f) { f.vx = 0; f.d.n = stage(f); f.d.D = f.facing; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = 0.56, G = 0.66; if (f.at(0.03)) m.addEnt(new Arm(f, f.x - d.D * 66, -80, d.D > 0 ? 0 : PI, { wait: W - 0.03, L: 720 }));
        for (let i = 1; i < d.n; i++) if (f.at(W + (i - 1) * G + 0.14)) m.addEnt(new Arm(f, wall(m, o.x, 90), -430, PI / 2, { wait: G - 0.02, track: o, R: 64, dmg: 24 }));
        const i = Math.floor((t - W) / G), last = W + (d.n - 1) * G; if (t < W) { f.pose(K.punchW, 18); mote(f, dt, f.pup.J.hF.x, f.pup.J.hF.y, 80, 40); if (t > W - 0.05) f.pup.snap(K.punch); } else if (t < last + 0.24) { const q = (t - W) - i * G; if (i % 1 === 0 && q < 0.2) f.pose(i ? K.drop : K.punch, 60); else f.pose(K.call, 20); } else f.pose(t < last + 0.5 ? (d.n > 1 ? K.drop : K.punch) : K.idle, 14); if (f.at(W - 0.02)) f.vx = d.D * 260; f.vx = U.damp(f.vx, 0, 9, dt); f.pup.trailOn = t > W - 0.05 && t < W + 0.14 ? 'handF' : null; return t >= last + 0.78;
      },
      cancel(f) { f.pup.trailOn = null; for (const e of f.m.ents) if (e.arm && !e.sky) e.dead = true; },
    },
    {
      id: 'bbEye', name: 'Line of Sight', cd: 8.4, desc: 'The crosshair on his face opens. Wherever it looks, there\'s nothing left.', ai: { range: [170, 1000], w: 1.4 }, warn: { t: 0.7, range: 1100, jump: true },
      start(f, m) {
        const d = f.d; f.vx = 0; d.D = f.facing; d.bk = 0; d.w = 0; d.n = stage(f) > 2 ? 2 : 1; d.burnt = [];
        m.addEnt(new Prop(f, (ctx, p) => {
          const J = f.pup.J, B = pal(f), x = J.head.x + d.D * 5, y = J.head.y, t = f.st; if (t < 0.7) { const u = t / 0.7; ctx.save(); ctx.translate(x + d.D * 14, y); ctx.scale(0.5, 1); reticle(ctx, 0, 0, u, B, p.t * 2.4, 1); ctx.restore(); ctx.globalAlpha = 0.3 + 0.6 * u; ctx.strokeStyle = u > 0.7 ? HOT : COLD; ctx.lineWidth = 2 + 3 * u; ctx.setLineDash([12, 9]); ctx.lineDashOffset = -p.t * 160; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(f.x + d.D * 96, 0); ctx.lineTo(f.x + d.D * (96 + 560 * u), 0); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
          for (const q of d.burnt) { const u = p.t - q.t; if (u < 0.5) { ctx.globalAlpha = 0.9 * (1 - u * 0.5); ctx.strokeStyle = u > 0.12 && stage(f) > 1 ? HOT : B.l; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(q.x - 24, 2); ctx.lineTo(q.x + 24, 2); ctx.stroke(); } } ctx.globalAlpha = 1;
          if (d.bk > 0.02) { const j = 1 + 0.14 * sin(p.t * 80), w = 24 * d.bk * j, tx = d.hx, ty = 0, a = Math.atan2(ty - y, tx - x), L = Math.hypot(tx - x, ty - y); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round'; const cone = (g, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -w * 0.3 * g); ctx.lineTo(L, -w * g); ctx.lineTo(L, w * g); ctx.lineTo(0, w * 0.3 * g); ctx.closePath(); ctx.fill(); }; cone(1.9, 'rgba(' + B.rgb + ',0.3)'); cone(1.15, INK); cone(1, B.c); cone(0.62, B.l); cone(0.3, '#ffffff'); ctx.strokeStyle = B.l; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { const u = (i / 5 + p.t * 3) % 1, r = w * (0.5 + 1.2 * u); ctx.globalAlpha = 0.8 * (1 - u * 0.6); ctx.beginPath(); ctx.ellipse(L * u, 0, r * 0.3, r, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; ctx.restore(); ctx.fillStyle = 'rgba(' + B.rgb + ',0.4)'; ctx.beginPath(); ctx.ellipse(tx, 0, 86 * d.bk, 26 * d.bk, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, w * 0.55, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(tx, 0, 42 * d.bk, 12 * d.bk, 0, 0, TAU); ctx.fill(); }
        }, (p, dt, m2) => { if (f.d !== d || m2.phase !== 'fight') { if (p.t0 === undefined) p.t0 = p.t; d.bk = 0; if (p.t - p.t0 > 0.5) p.dead = true; } })); d.p = m.ents[m.ents.length - 1]; Au().play('charge', 1);
      },
      update(f, t, dt, m) {
        const d = f.d, B = pal(f), o = f.opp, J = f.pup.J, W = 0.7, SW = 0.72; f.vx = 0; if (t < W) { f.pose(K.stare, 14); mote(f, dt, J.head.x, J.head.y, 130, 60); return false; }
        const s = t - W, leg = Math.min(d.n - 1, Math.floor(s / (SW + 0.12))), q = s - leg * (SW + 0.12), end = d.n * (SW + 0.12) - 0.12; if (s < end) {
          const u = U.clamp(q / SW, 0, 1), v = u * u * (3 - 2 * u), far = 1150, a = leg % 2 ? 1 - v : v; if (!d.on) { d.on = true; Au().play('laser', 1.3); m.flash(B.rgb, 0.2); m.cam.shake(8); } if (leg !== d.leg) { d.leg = leg; d.got = false; Au().play('laser', 1); } d.bk = U.clamp(s / 0.06, 0, 1); d.hx = f.x + d.D * (96 + (far - 96) * a); f.pose(K.glare, 30); m.cam.shake(3); f.pup.fx.flare = 1;
          // anything the line goes through
          const x0 = J.head.x, y0 = J.head.y, h = o.hurtbox(), k = (o.x - x0) / (d.hx - x0 || 1); if (!d.got && o.hp > 0 && k > 0 && k < 1.03) { const y = y0 * (1 - Math.min(1, k)); if (Math.abs(y - h.y) < h.hh + 12) { const r = o.takeHit({ dmg: 28, kb: [380, -440], launch: true, heavy: true, stun: 0.5, element: 'cobalt', clash: false, x: f.x, kbDir: d.D }, f, o.x, U.clamp(y, h.y - h.hh, h.y + h.hh)); if (r) d.got = true; } }
          if (d.lx === undefined || Math.abs(d.hx - d.lx) > 46) { d.lx = d.hx; if (d.hx > 0 && d.hx < m.arena.width) { d.burnt.push({ x: d.hx, t: d.p.t }); FX.decal(d.hx, 0, 40, 'crack', 4); FX.add({ type: 'glow', x: d.hx, y: -6, life: 0.3, size: 60, size1: 8, color: B.lrgb }); if (stage(f) > 1 && leg === 0) m.addEnt(new Prop(f, () => {}, (function (x) { return (p, dt2, m2) => { if (m2.phase !== 'fight') { p.dead = true; return; } if (p.t > 0.46) { p.dead = true; cobaltBurst(x, -14, 4, 0.7, B); hit(f, { x, y: -46, hw: 25, hh: 48, dmg: 14, kb: [90, -460], launch: true, noCombo: true, kbDir: d.D }); FX.ring(x, -20, { r0: 6, r1: 70, life: 0.2, color: B.lrgb, w: 6, flat: 1.5 }); if (Math.random() < 0.4) Au().play('boom', 0.35); } }; })(d.hx))); } } return false;
        }
        d.bk = Math.max(0, d.bk - dt * 9); f.pose(K.stare, 8); return s >= end + 0.55;
      },
      cancel(f) { f.d.bk = 0; },
    },
  ];
  const IC = {
    halo(c, s) { c.lineWidth = 0.09 * s; c.beginPath(); c.arc(0, 0, 0.22 * s, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.beginPath(); c.moveTo(cos(a) * 0.27 * s, sin(a) * 0.27 * s); c.lineTo(cos(a + 0.42) * 0.43 * s, sin(a + 0.42) * 0.43 * s); c.lineTo(cos(a + 0.62) * 0.27 * s, sin(a + 0.62) * 0.27 * s); c.closePath(); c.fill(); } },
    fall(c, s) { c.lineWidth = 0.07 * s; c.beginPath(); c.moveTo(0, -0.44 * s); c.lineTo(0, 0.08 * s); c.moveTo(-0.2 * s, -0.12 * s); c.lineTo(0, 0.1 * s); c.lineTo(0.2 * s, -0.12 * s); c.stroke(); c.beginPath(); c.ellipse(0, 0.32 * s, 0.38 * s, 0.1 * s, 0, 0, TAU); c.stroke(); },
    line(c, s) { for (const x of [-0.3, 0, 0.3]) { c.beginPath(); c.moveTo(x * s, 0.42 * s); c.lineTo((x - 0.08) * s, 0.12 * s); c.lineTo((x - 0.03) * s, -0.42 * s); c.lineTo((x + 0.03) * s, -0.42 * s); c.lineTo((x + 0.08) * s, 0.12 * s); c.closePath(); c.fill(); } },
    giant(c, s) { c.fillRect(-0.44 * s, -0.13 * s, 0.5 * s, 0.26 * s); c.beginPath(); c.rect(0.02 * s, -0.26 * s, 0.4 * s, 0.52 * s); c.fill(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 0.035 * s; c.beginPath(); for (const y of [-0.12, 0, 0.12]) { c.moveTo(0.16 * s, y * s); c.lineTo(0.42 * s, y * s); } c.stroke(); c.globalCompositeOperation = 'source-over'; },
    eye(c, s) { c.lineWidth = 0.07 * s; c.beginPath(); c.arc(-0.2 * s, -0.2 * s, 0.17 * s, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-0.14 * s, -0.16 * s); c.lineTo(0.44 * s, 0.26 * s); c.lineTo(0.3 * s, 0.42 * s); c.closePath(); c.fill(); },
    stand(c, s) { for (let i = 0; i < 3; i++) { c.lineWidth = 0.05 * s; c.beginPath(); c.ellipse(0, (-0.36 + i * 0.12) * s, (0.12 + i * 0.09) * s, (0.03 + i * 0.02) * s, 0, 0, TAU); c.stroke(); } c.beginPath(); c.arc(0, 0.08 * s, 0.09 * s, 0, TAU); c.fill(); c.lineWidth = 0.08 * s; c.beginPath(); c.moveTo(0, 0.14 * s); c.lineTo(0, 0.3 * s); c.lineTo(-0.1 * s, 0.44 * s); c.moveTo(0, 0.3 * s); c.lineTo(0.1 * s, 0.44 * s); c.stroke(); },
  };
  ['halo', 'fall', 'line', 'giant', 'eye'].forEach((k, i) => { abilities[i].icon = IC[k]; });

  // ---------------- the string: a boot, the back of his hand, and both fists with the floor behind them ----------------
  const combo = [
    { dur: 0.42, cancel: 0.27, lunge: 150, keys: [[0, K.bootW], [0.13, K.bootW], [0.17, K.boot, E], [0.3, K.boot], [0.42, K.idle]], hits: [{ t: 0.16, life: 0.06, ox: 66, oy: -66, hw: 50, hh: 34, dmg: 17, kb: [330, -60], stun: 0.36, clash: false }], trail: 'footF', trailT: [0.12, 0.24], fx(f) { if (f.at(0.16)) { const J = f.pup.J, B = pal(f); FX.ring(J.fF.x + f.facing * 22, J.fF.y, { r0: 8, r1: 66, life: 0.2, color: B.rgb, w: 6, flat: 1.6 }); FX.dust(f.x, 0, 4); Au().play('heavy', 0.4); } } },
    { dur: 0.46, cancel: 0.3, lunge: 210, keys: [[0, K.fistW], [0.14, K.fistW], [0.18, K.fist, E], [0.32, K.fist], [0.46, K.idle]], hits: [{ t: 0.17, life: 0.07, ox: 62, oy: -84, hw: 62, hh: 40, dmg: 19, kb: [280, -120], stun: 0.42, clash: false }], trail: 'handF', trailT: [0.12, 0.26], fx(f) { if (f.at(0.17)) { const B = pal(f); FX.slash(f.x + f.facing * 6, f.y - 82, { r: 98, a0: -1.7, a1: 0.35, dir: f.facing, color: B.rgb, w: 28, life: 0.2 }); FX.slash(f.x + f.facing * 12, f.y - 82, { r: 80, a0: -1.4, a1: 0.25, dir: f.facing, color: B.lrgb, w: 12, life: 0.16 }); Au().play('slash', 0.6); } } },
    { dur: 0.86, cancel: 0.72, lunge: 90, keys: [[0, K.smashW], [0.24, K.smashW], [0.29, K.knee, E], [0.62, K.knee], [0.86, K.idle]], hits: [{ t: 0.28, life: 0.08, ox: 62, oy: -56, hw: 66, hh: 74, dmg: 25, kb: [240, -760], launch: true, heavy: true, clash: false }], trail: 'hands', trailT: [0.2, 0.36], fx(f) { if (f.at(0.03)) { const J = f.pup.J, B = pal(f); FX.ring(J.hF.x, J.hF.y, { r0: 60, r1: 8, life: 0.2, color: B.lrgb, w: 4 }); } if (f.at(0.28)) { const x = f.x + f.facing * 62, B = pal(f), m = f.m; m.addEnt(new Crystals(f, x + f.facing * 70, f.facing, stage(f), false)); cobaltBurst(x, -8, 9, 0.9, B); FX.decal(x, 0, 120, 'crack', 6); FX.debris(x, 0, 8, '60,90,160'); m.cam.shake(10); wave(m, x, 14); Au().play('boom', 0.7); } } },
  ];
  const air = { dur: 0.5, cancel: 0.36, grav: 1.7, keys: [[0, K.airW], [0.12, K.airW], [0.16, K.plunge, E], [0.5, K.plunge]], hits: [{ t: 0.14, life: 0.2, ox: 14, oy: -26, hw: 52, hh: 56, dmg: 22, kb: [220, -420], launch: true, heavy: true, clash: false }], trail: 'footF', trailT: [0.1, 0.4], fx(f) { if (f.at(0.14)) { f.vy = Math.max(f.vy, 620); FX.ring(f.x, f.y - 10, { r0: 10, r1: 90, life: 0.22, color: pal(f).rgb, w: 6, flat: 0.4 }); } } };

  // =====================================================================
  // THE LAST ONE STANDING
  // =====================================================================
  const ultimate = {
    name: 'Last One Standing', kanji: '終滅', desc: 'He puts his own halo out. Fourteen lances light up instead, all of them pointing at you; the giants close their hands; and he draws one long line across everything there is.', icon: IC.stand,
    start(c, m) {
      const f = c.f, o = c.o, B = pal(f), W2 = m.arena.width, D = U.sign(o.x - f.x) || f.facing, d = (c.d = { D, x: U.clamp(o.x, 520, W2 - 520), y: -170, L: [], n: 0, arms: 0, hold: 0, cut: -1, halo: 1, rk: 0, blade: 0 }); o.setState('ultVictim', true); o.vx = o.vy = 0; m.gradeT.dark = 0.55; m.grade.tint = '110,150,255'; m.gradeT.tintA = 0.25; Au().play('charge', 1);
      for (let i = 0; i < 14; i++) d.L.push({ a: i * TAU / 14 - PI / 2, t0: 0.75 + i * 0.045, go: 1.75 + i * 0.1 }); d.L = d.L.map((q, i, A) => Object.assign(q, { go: 1.75 + ((i * 5) % 14) * 0.095 }));
      m.addEnt(new Prop(f, (ctx) => {
        const t = c.t; if (d.rk > 0.01) { ctx.save(); ctx.translate(d.x, d.y); ctx.scale(2.4, 2.4); reticle(ctx, 0, 0, 0.55 + 0.4 * d.rk, B, t, d.rk * 0.8); ctx.restore(); }
        for (const q of d.L) { const u = t - q.t0, g = t - q.go; if (u < 0 || g > 0.3) continue; const a = q.a + Math.max(0, Math.min(t, q.go) - 0.7) * 0.32, R = g < 0 ? 330 - 26 * U.clamp((t - q.go + 0.16) / 0.16, 0, 1) * -1 : U.lerp(350, -330, Math.min(1, g / 0.13)), al = g < 0 ? U.clamp(u / 0.12, 0, 1) : g < 0.13 ? 1 : 1 - (g - 0.13) / 0.17; ctx.save(); ctx.globalAlpha = al; ctx.translate(d.x + cos(a) * R, d.y + sin(a) * R); ctx.rotate(a + PI / 2); if (g >= 0 && g < 0.16) { ctx.fillStyle = B.l; ctx.globalAlpha = al * 0.5; ctx.beginPath(); ctx.moveTo(-10, -190); ctx.lineTo(0, -620); ctx.lineTo(10, -190); ctx.fill(); ctx.globalAlpha = al; } ctx.rotate(PI * 0); lanceArt(ctx, B, 175 * U.ease.outBack(U.clamp(u / 0.18, 0, 1)), 17); ctx.restore(); }
        if (d.arms > 0.01) for (const s of [-1, 1]) { const x0 = d.x + s * 640, L = 640 * d.arms - 30; ctx.save(); ctx.translate(x0, d.y); ctx.rotate(s < 0 ? 0 : PI); if (s > 0) ctx.scale(1, -1); ctx.globalAlpha = 1; armArt(ctx, L, 92, B, t, 1); ctx.restore(); gate(ctx, x0, d.y, 170, s < 0 ? 0 : PI, Math.min(1, d.arms * 3), B, t); }
        if (d.blade > 0.01) { const J = f.pup.J, x = J.hF.x, y = J.hF.y, a = d.ba; ctx.save(); ctx.translate(x, y); ctx.rotate(a); const L = 620 * d.blade; for (const [w, cc] of [[26, 'rgba(' + B.rgb + ',0.35)'], [13, INK], [9, B.c], [4, '#ffffff']]) { ctx.fillStyle = cc; ctx.beginPath(); ctx.moveTo(-20, -w * 0.5); ctx.lineTo(L * 0.9, -w * 0.5); ctx.lineTo(L, 0); ctx.lineTo(L * 0.9, w * 0.5); ctx.lineTo(-20, w * 0.5); ctx.closePath(); ctx.fill(); } ctx.restore(); }
        if (d.halo > 0.01 && f.pup._haloUp) { const J = f.pup.J; haloRing(ctx, J.hF.x, J.hF.y - 4, 13 * d.halo + 6, 4 * d.halo + 1.5, B, t, d.halo); }
      }, (p) => { if (m.cine !== c) { p.dead = true; f.pup._haloUp = false; } }));
      // the line: the picture itself comes apart along it, and slides
      m.addEnt(new Prop(f, (ctx) => {
        if (d.cut < 0) return; const u = c.t - d.cut; if (u > 0.95) return; const cv = ctx.canvas, w = cv.width, h = cv.height, sl = 0.22, off = u < 0.16 ? 0 : (u < 0.62 ? U.ease.out(Math.min(1, (u - 0.16) / 0.2)) : 1 - U.ease.inOut((u - 0.62) / 0.33)) * w * 0.05, y0 = h * 0.5 + w * 0.5 * sl * d.D, y1 = h * 0.5 - w * 0.5 * sl * d.D; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (off > 0.5) { for (const s of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(w, y1); if (s < 0) { ctx.lineTo(w, 0); ctx.lineTo(0, 0); } else { ctx.lineTo(w, h); ctx.lineTo(0, h); } ctx.closePath(); ctx.clip(); ctx.drawImage(cv, s * off, -s * off * sl * d.D); ctx.restore(); } }
        const gap = u < 0.16 ? 5 + 22 * U.ease.out(u / 0.08 > 1 ? 1 : u / 0.08) * (1 - u) : 10 * (1 - u / 0.95) + 3; for (const [g, cc] of [[3, 'rgba(' + B.rgb + ',0.5)'], [1.5, B.l], [0.8, '#ffffff']]) { ctx.strokeStyle = cc; ctx.lineWidth = gap * g * w / 1280; ctx.beginPath(); ctx.moveTo(-20, y0); ctx.lineTo(w + 20, y1); ctx.stroke(); } ctx.restore();
      }, (p) => { if (m.cine !== c) p.dead = true; }));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, B = pal(f), D = d.D, on = (x) => t - dt < x && t >= x; f.facing = D; o.facing = -D; f.vx = f.vy = 0; if (f.y < 0) { f.y = Math.min(0, f.y + 1400 * dt); } f.onGround = f.y >= 0;
      if (t < 3.95) f.x = U.damp(f.x, U.clamp(d.x - D * 470, 60, m.arena.width - 60), 5, dt);
      // he takes it off, and puts it out
      if (t < 0.7) { f.pup._haloUp = t > 0.12; f.pose(t < 0.42 ? K.cutin : K.snuff, 16); d.halo = t < 0.45 ? 1 : 1 - U.clamp((t - 0.45) / 0.1, 0, 1); if (on(0.5)) { const J = f.pup.J; cobaltBurst(J.hF.x, J.hF.y, 9, 0.8, B); Au().play('shatter', 0.9); m.gradeT.dark = 0.72; m.cam.shake(8); } o.y = U.damp(o.y, d.y + 56, 4, dt); o.x = U.damp(o.x, d.x, 5, dt); o.pup.set(PO.launched, 10); m.focus = { x: f.x + D * 60, y: -110, z: 1.35, k: 5 }; return false; }
      f.pup._haloUp = true; d.halo = 0;
      if (t < 3.2) {
        d.rk = U.clamp((t - 0.7) / 0.4, 0, 1); for (const q of d.L) { if (on(q.t0)) Au().play('tinkle', 0.6, d.n2 = (d.n2 || 0) + 1); if (on(q.go + 0.05)) { d.n++; m.ultHit(c, 7, { stop: 0.02, shake: 8, sfx: d.n % 2 ? 'slash' : 'thunk' }); const cc = o.center(); cobaltBurst(cc.x, cc.y, 4, 0.6, B); d.jx = -cos(q.a) * 22; d.jy = -sin(q.a) * 18; o.pup.set(d.n % 2 ? PO.hurt : PO.hurt2, 60); } }
        d.jx = U.damp(d.jx || 0, 0, 12, dt); d.jy = U.damp(d.jy || 0, 0, 12, dt); o.x = U.damp(o.x, d.x, 12, dt) + d.jx * 0.4; o.y = U.damp(o.y, d.y + 56, 12, dt) + d.jy * 0.4; if (t < 1.75) o.pup.set(PO.launched, 8); f.pose(t < 1.66 ? K.call : K.drop, t < 1.66 ? 12 : 30); m.focus = { x: d.x - D * 50, y: -205, z: 0.92, k: 5 }; return false;
      }
      // the giants
      if (t < 3.95) { d.rk = Math.max(0, d.rk - dt * 5); const u = t - 3.2; if (on(3.24)) { Au().play('rumble', 1); m.cam.shake(9); } d.arms = u < 0.36 ? 0.24 * U.ease.out(u / 0.36) : Math.min(1, 0.24 + 0.76 * Math.pow((u - 0.36) / 0.14, 2)); o.x = U.damp(o.x, d.x, 12, dt); o.y = U.damp(o.y, d.y + 56, 12, dt); o.pup.set(PO.launched, 10); if (on(3.7)) { d.arms = 1; m.ultHit(c, 22, { stop: 0.12, shake: 24, sfx: 'heavy', power: 2 }); Au().play('boom', 1.3); m.flash(B.rgb, 0.4); FX.ring(d.x, d.y, { r0: 30, r1: 380, life: 0.45, color: B.lrgb, w: 16 }); FX.debris(d.x, d.y, 16, '60,90,160'); } f.pose(u < 0.36 ? K.call : K.snuff, 20); m.focus = { x: d.x - D * 40, y: -190, z: 0.88, k: 6 }; return false; }
      // one long line
      if (t < 4.75) { const u = t - 3.95; d.arms = U.damp(d.arms, 0, u > 0.1 ? 7 : 0, dt); d.blade = U.ease.outBack(U.clamp((u - 0.1) / 0.3, 0, 1)); d.ba = D > 0 ? PI - 0.5 : 0.5; f.pose(K.drawW, 18); f.x = U.damp(f.x, d.x - D * 300, 4, dt); o.y = U.damp(o.y, d.y + 70, 6, dt); o.x = U.damp(o.x, d.x, 8, dt); o.pup.set(PO.hurt2, 8); if (on(4.05)) { Au().play('ching', 1.2); Au().play('charge', 0.9); } mote(f, dt, f.pup.J.hF.x, f.pup.J.hF.y, 150, 60); m.gradeT.dark = 0.78; m.focus = { x: f.x + D * 120, y: -130, z: 1.16, k: 5 }; return false; }
      if (!d.go) { d.go = t; d.cut = t; f.x = d.x + D * 190; f.pup.snap(K.drawn); f.ghost(0.3); d.blade = 1; d.ba = D > 0 ? -0.3 : PI + 0.3; m.impact(d.x, d.y, 0.12); m.flash('255,255,255', 0.5); m.cam.shake(16); m.focus = { x: d.x, y: -200, z: 0.9, k: 20 }; Au().play('slash', 1.4); Au().play('ching', 1.2); m.gradeT.dark = 0.4; o.pup.set(PO.hurt, 60); }
      const s = t - d.go; f.pose(s < 0.85 ? K.drawn : K.idle, 14); d.blade = Math.max(0, 1 - U.clamp((s - 0.5) / 0.2, 0, 1)); m.focus = { x: d.x, y: -190, z: 0.9, k: 8 };
      if (s < 0.6) { o.x = d.x; o.y = d.y + 70; return false; }
      if (!d.end) { d.end = true; m.gradeT.dark = 0; m.gradeT.tintA = 0; const cc = o.center(); cobaltBurst(cc.x, cc.y, 18, 1.8, B); FX.ring(cc.x, cc.y, { r0: 20, r1: 420, life: 0.5, color: B.rgb, w: 18 }); m.flash(B.lrgb, 0.5); Au().play('boom', 1.3); Au().play('shatter', 1); wave(m, d.x, 24); m.ultFinish(c, 112, D * 520, -640); }
      return s > 1.5;
    },
  };

  // =====================================================================
  // THE LOOK OF HIM, AND THE MAN HIMSELF
  // =====================================================================
  const decor = Object.assign({}, BR.decor, {
    hair(ctx, pup, J, alpha) {
      BR.decor.hair(ctx, pup, J, alpha); const n = pup.fx.halos || 0; if (pup.flash > 0 || pup._haloUp || n <= 0.02) return; const B = pal(pup), s = J.s, t = pup.t || 0;
      for (let i = 0; i < 2; i++) { const k = U.clamp(n - i, 0, 1); if (k <= 0.02) continue; const h = (24 + i * 9 + sin(t * 2.2 + i) * 1.4) * s * (0.6 + 0.4 * k), x = J.head.x + J.up.x * h, y = J.head.y + J.up.y * h, R = (17 + i * 8) * s * k; haloRing(ctx, x, y, R, R * 0.27, B, t + i, alpha * k); ctx.save(); ctx.globalAlpha = alpha * k; ctx.strokeStyle = B.l; ctx.lineWidth = 1.7 * s; ctx.beginPath(); for (let j = 0; j < 10; j++) { const a = j * TAU / 10 + t * (i ? -1.1 : 1.5); ctx.moveTo(x + cos(a) * R * 1.12, y + sin(a) * R * 0.3); ctx.lineTo(x + cos(a) * R * 1.32, y + sin(a) * R * 0.36); } ctx.stroke(); ctx.restore(); }
    },
  });
  const BOSS = Object.assign({}, BR, {
    noRoster: true, unlock: null, stand: true, combo, air, abilities, ultimate, decor, K,
    stats: Object.assign({}, BR.stats, { hp: 1420, speed: 470, toughness: 0.84 }), dash: { speed: 1300, dur: 0.18, cd: 0.9, air: 1 },
    ai: { range: [70, 420], abilityRate: 1.25, retreat: 0.08, dashRate: 1, think(ai, f, o, c) { const r = Math.random(); if (c.dist < 130 && ai.ok(3) && r < 0.12) { ai.press('ab', 3); return true; } if (c.dist > 420 && r < 0.25) { const i = U.pick([0, 1, 2, 4]); if (ai.ok(i)) { ai.press('ab', i); return true; } } return false; } },
    onDealHit() {}, onHurt() {},
    ambient(f, dt, m) {
      m = m || f.m; const X = f.pup.fx, n = stage(f); X.halos = U.damp(X.halos || 0, n - 1, 4, dt); f.pup._lockK = U.damp(f.pup._lockK || 0, (n - 1) * 0.5, 3, dt); f.sight = f.pup._lockK * 60; if (m && m.ents && f.state !== 'ult') f.pup._haloUp = m.ents.some((e) => e.saw && !e.dead && !e.second && e.f === f); if (X.flare > 0) X.flare -= dt * 2;
      if (f.hp > 0 && !f.kv && f.pup.alpha > 0.5) { const B = pal(f), J = f.pup.J; if (Math.random() < dt * (12 + 8 * n)) FX.add({ type: 'glow', x: f.x + U.rand(-26, 26), y: f.y - U.rand(10, 130), vx: U.rand(-15, 15), vy: U.rand(-130, -50), life: U.rand(0.5, 0.9), size: U.rand(10, 18), size1: 2, color: B.rgb }); if (Math.random() < dt * n * 1.6) { const q = [J.hF, J.hB, J.head, J.sh, J.hip, J.kF], a = U.pick(q), b = U.pick(q); if (a !== b) FX.arc(a.x, a.y, b.x, b.y, { life: 0.07, w: 1.8, color: B.lrgb, jag: 0.3 }); } }
    },
  });

  const AT = [2 / 3, 1 / 3], STAGE = [{ dmg: 1.02, take: 1.28, cd: 1 }, { dmg: 0.98, take: 1.28, cd: 1.1 }, { dmg: 0.94, take: 1.28, cd: 1.2 }];
  const quiet = (m) => m.phase === 'fight' && !m.cine && !m.lock && !m.timeStop && !m.kill;
  class Director {
    constructor(m) { this.m = m; const b = (this.b = m.fighters.find((f) => f.def.stand) || m.fighters[1]); this.p = m.opp(b); SL.Steady.on(b); b.bStage = 1; b.chaosK = Object.assign({}, STAGE[0]); this.stage = 1; this.next = 5; }
    update(dt) {
      const { m, b, p } = this; if (m.timeStop) return; const C = b.chaosK; if (C.cd > 1) for (let i = 0; i < b.cds.length; i++) if (b.cds[i] > 0) b.cds[i] = Math.max(0, b.cds[i] - dt * (C.cd - 1)); if (b.hp <= 0 || p.hp <= 0) return;
      if (this.stage < 3 && b.hp / b.maxHp <= AT[this.stage - 1] && quiet(m) && p.state !== 'ultVictim') { this.rise(); return; }
      // the giants have been watching. At the end they stop watching
      if (this.stage < 3) return; this.next -= dt; if (this.next > 0 || !quiet(m)) return; this.next = 7.5; m.addEnt(new Arm(b, U.clamp(p.x, 120, m.arena.width - 120), -470, PI / 2, { wait: 1.15, track: p, R: 88, dmg: 32, sky: true })); Au().play('rumble', 0.8);
    }
    rise() {
      const { m, b, p } = this; while (this.stage < 3 && b.hp / b.maxHp <= AT[this.stage - 1]) this.stage++; const last = this.stage === 3, B = pal(b); b.interrupt(true); b.pup._haloUp = false; b.bStage = this.stage; Object.assign(b.chaosK, STAGE[this.stage - 1]); b.buf = null; b.toFree(); b.vx = 0; b.inv = Math.max(b.inv, 1); if (last) b.ultUsed = false; for (let i = 0; i < b.cds.length; i++) b.cds[i] = Math.min(b.cds[i], 1);
      if (p.state === 'attack' || p.state === 'dash' || p.state === 'ability') { p.interrupt(); p.toFree(); } b.hitbox({ life: 0.1, flip: false, ox: 0, oy: -56, hw: 220, hh: 150, dmg: 6, kb: [780, -260], stun: 0.35, heavy: true, unblockable: true, kbDir: undefined, noSize: true, clash: false }); b.pup.snap(K.nova); const x = b.x, y = b.y - 60;
      [B.rgb, B.lrgb, '255,255,255'].forEach((c, i) => FX.ring(x, y, { r0: 14 + i * 8, r1: 360 - i * 60, life: 0.5 - i * 0.05, color: c, w: 14 - i * 3 })); FX.light(x, y, 520, B.rgb, 0.5, 1); cobaltBurst(x, y, 18, 1.6, B); for (const D of [-1, 1]) m.addEnt(new Crystals(b, x + D * 90, D, 3, false)); wave(m, x, 22); m.hitstop = Math.max(m.hitstop, 0.1); m.cam.shake(18); m.cam.zoomPunch(0.09);
      m.announce(last ? 'THE LAST ONE STANDING' : 'STILL STANDING', { size: last ? 78 : 90, life: 1.6, y: 330, grad: [[0, '#ffffff'], [0.5, B.l], [1, B.c]] }); Au().play('boom', 1.1); Au().play('ultStart', 0.7); Au().play('taiko', 1); this.next = 2.5;
    }
    stop() { for (const e of this.m.ents) if (e.saw || e.arm || e.hung) e.dead = true; this.b.pup._haloUp = false; }
  }
  SL.BringerBoss = { def: BOSS, Director, install(m) { return (m.mixer = new Director(m)); } };
})();
