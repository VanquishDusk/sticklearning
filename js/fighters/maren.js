/* =====================================================================
   MAREN — The Turning Tide (water)
   Keeps the lighthouse on the Salt Coast, across the bay from Ember
   Village, and moves the sea the way other people breathe.

   TIDE: the sea around her ankles rises and falls on its own, high tide
   to high tide every fourteen seconds. At HIGH TIDE her water is bigger
   and hits harder (and Geyser erupts three times); at LOW TIDE she's
   quicker on her feet and her undertow drags harder (Riptide pulls the
   foe right into a rising palm). Every hit she lands pulls the tide in.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const WATER = '86,178,236', WATER_HEX = '#56b2ec', DEEP = '#1f5f9e', DEEP_RGB = '31,95,158';
  const FOAM = '#eef9ff', FOAM_RGB = '238,249,255';
  const SEA = '#2b7bc4', SEA_B = '#1d5a94';
  const PERIOD = 14; // seconds from high tide to high tide

  // ---------------- the tide ----------------
  const tideOf = (f) => (f.tide === undefined ? 0.5 : f.tide);
  const high = (f) => tideOf(f) > 0.7;
  const low = (f) => tideOf(f) < 0.3;
  /** how big the water is right now: 0.85 at dead low tide, 1.3 at the top of high tide */
  const swell = (f) => 0.85 + 0.45 * tideOf(f);

  // ---------------- water effects ----------------
  /** droplets thrown up off a splash */
  function splash(x, y, n, spd, ring) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + U.rand(-1.3, 1.3), v = U.rand(0.35, 1) * (spd || 340);
      FX.add({ type: 'hot', x: x + U.rand(-8, 8), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: 1500, floor: 0, life: U.rand(0.35, 0.65), size: U.rand(4, 7), size1: 2, color: Math.random() < 0.3 ? FOAM_RGB : WATER, add: false });
    }
    if (ring !== false) FX.ring(x, y, { r0: 6, r1: 34 + n * 2, life: 0.25, color: FOAM_RGB, w: 3, add: false });
  }
  /** a sheet of spray along the floor */
  function spray(x, dir, n) {
    for (let i = 0; i < n; i++) FX.add({ type: 'hot', x: x + U.rand(-20, 20), y: -U.rand(2, 30), vx: -dir * U.rand(60, 260), vy: -U.rand(120, 420), ay: 1500, floor: 0, life: U.rand(0.3, 0.55), size: U.rand(3, 6), size1: 2, color: Math.random() < 0.4 ? FOAM_RGB : WATER, add: false });
  }
  function bubbles(x, y, n, spread) {
    for (let i = 0; i < n; i++) FX.add({ type: 'mote', x: x + U.rand(-spread, spread), y: y + U.rand(-spread, spread), vx: U.rand(-20, 20), vy: -U.rand(60, 160), life: U.rand(0.5, 0.9), size: U.rand(2.5, 4.5), rot: 0, vr: 0, color: FOAM_RGB, add: false });
  }

  /** a curling wave, crest at x, rolling toward dir. H tall, W long */
  function drawWave(ctx, x, dir, H, W, t, a) {
    if (H < 3) return;
    const X = (u) => x + dir * u;
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.lineJoin = 'round';
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(X(-W), 3);
      ctx.bezierCurveTo(X(-W * 0.45), 3, X(-W * 0.22), -H * 0.96, X(W * 0.04), -H);
      ctx.quadraticCurveTo(X(W * 0.3), -H * 1.03, X(W * 0.33), -H * 0.74);
      ctx.quadraticCurveTo(X(W * 0.2), -H * 0.8, X(W * 0.15), -H * 0.6);
      ctx.quadraticCurveTo(X(W * 0.27), -H * 0.24, X(W * 0.34), 3);
      ctx.closePath();
    };
    path();
    ctx.fillStyle = WATER_HEX; ctx.fill();
    ctx.save();
    ctx.clip();
    // deeper water low down, and streaks of foam on the face
    ctx.fillStyle = DEEP; ctx.globalAlpha *= 0.4;
    ctx.fillRect(Math.min(X(-W), X(W)) - 10, -H * 0.38, W * 2 + 20, H * 0.4 + 6);
    ctx.globalAlpha = (a === undefined ? 1 : a) * 0.7;
    ctx.strokeStyle = FOAM; ctx.lineWidth = Math.max(2, H * 0.012); ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const u = 0.25 + i * 0.17, y = -H * u;
      ctx.beginPath(); ctx.moveTo(X(-W * (0.55 - u * 0.4)), y); ctx.quadraticCurveTo(X(-W * 0.1), y - H * 0.05 + Math.sin(t * 3 + i) * 4, X(W * (0.1 + u * 0.05)), y - H * 0.03); ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = a === undefined ? 1 : a;
    path();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, H * 0.008); ctx.stroke();
    // foam boiling along the crest and the lip
    ctx.fillStyle = FOAM; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const u = i / 6, px = U.lerp(X(-W * 0.15), X(W * 0.32), u), py = -H * (0.98 - Math.pow(u, 3) * 0.25) + Math.sin(t * 9 + i * 2) * 3;
      const r = Math.max(3, H * (0.025 + 0.012 * Math.sin(t * 7 + i)));
      ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  /** a whip of water from (x0,y0) to (x1,y1), rippling */
  function drawStream(ctx, x0, y0, x1, y1, w, t, a) {
    if (a <= 0.01) return;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, wob = Math.sin(u * 9 - t * 26) * 7 * Math.sin(u * Math.PI);
      pts.push([x0 + dx * u + nx * wob, y0 + dy * u + ny * wob]);
    }
    ctx.globalAlpha = a;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [col, k] of [[INK, 1], [WATER_HEX, 0.66], [FOAM, 0.2]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w * k;
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function drawBubble(ctx, x, y, r, t, a) {
    if (a <= 0.01) return;
    const wob = 1 + Math.sin(t * 7) * 0.04;
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(190,230,255,0.22)';
    ctx.beginPath(); ctx.ellipse(x, y, r * wob, r / wob, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = WATER_HEX; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, r * 0.1); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y, r * 0.72, -2.5, -1.7); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + r * 0.42, y + r * 0.38, Math.max(1.5, r * 0.07), 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // ---------------- her body ----------------
  /** the tide around her ankles: water up to her shins at high tide, a wet ring at low */
  function tideBand(ctx, pup, J, alpha) {
    const k = pup.fx.tide;
    if (k === undefined || !pup.fx.gnd || pup.y < -4) return;
    const s = J.s, x = pup.x, y = pup.y, h = (4 + 28 * k) * s, w = (30 + 16 * k) * s, t = pup.t;
    ctx.globalAlpha = alpha * (0.45 + 0.15 * k);
    ctx.beginPath();
    ctx.moveTo(x - w, y + 2);
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      ctx.lineTo(x - w + 2 * w * u, y - h * Math.pow(Math.sin(u * Math.PI), 0.45) - Math.sin(t * 4 + u * 9) * 1.8 * s);
    }
    ctx.lineTo(x + w, y + 2);
    ctx.closePath();
    ctx.fillStyle = WATER_HEX; ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 1; i <= 11; i++) {
      const u = i / 12, px = x - w + 2 * w * u, py = y - h * Math.pow(Math.sin(u * Math.PI), 0.45) - Math.sin(t * 4 + u * 9) * 1.8 * s;
      i === 1 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.strokeStyle = FOAM; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.globalAlpha = 1;
  }
  /** a ribbon of water curling round her front wrist */
  function wristCurl(ctx, pup, J, alpha) {
    const h = J.hF, s = J.s, t = pup.t;
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    for (const [col, w] of [[INK, 4.2], [WATER_HEX, 2.4]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w * s * 0.6;
      ctx.beginPath(); ctx.arc(h.x, h.y, 7 * s, t * 5, t * 5 + 3.6); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.1, -0.05, 1.0, 1.2, 0.5, 1.5, 0.45, -0.55, -0.4, -0.3),
    portrait: P(0.05, -0.05, 0.6, 1.3, 0.4, 1.6, 0.12, -0.05, -0.12, -0.05),
    cutin: P(-0.05, -0.2, 2.8, 0.3, 2.6, 0.4, 0.3, -0.2, -0.25, -0.1),
    palmA: P(-0.12, 0.0, 0.6, 1.9, 1.2, 1.4, 0.45, -0.5, -0.4, -0.3),
    palmB: P(0.32, 0.05, 1.62, 0.02, 0.6, 1.2, 0.75, -0.65, -0.5, -0.3),
    backA: P(-0.25, 0.0, -0.4, 1.0, 1.3, 1.4, 0.4, -0.5, -0.35, -0.3),
    backB: P(0.25, -0.05, 1.95, 0.1, 0.8, 1.2, 0.55, -0.55, -0.45, -0.3),
    kneeA: P(0.0, 0.0, 1.0, 1.4, 0.6, 1.6, 1.4, -1.8, -0.3, -0.2),
    kneeB: P(-0.3, -0.1, 0.8, 1.5, 0.4, 1.4, 2.3, -0.3, -0.25, -0.15),
    pushA: P(-0.12, 0.0, 0.7, 1.9, 0.5, 2.0, 0.5, -0.6, -0.45, -0.3),
    pushB: P(0.42, 0.05, 1.6, 0.05, 1.5, 0.1, 0.85, -0.75, -0.55, -0.3),
    whipA: P(-0.18, 0.0, 2.7, 0.5, 0.8, 1.3, 0.45, -0.5, -0.4, -0.3),
    whipB: P(0.38, 0.05, 1.55, 0.0, 0.5, 1.2, 0.8, -0.75, -0.5, -0.3),
    palmUp: P(-0.2, -0.25, 2.8, 0.1, 0.9, 1.0, 0.6, -0.6, -0.5, -0.3),
    stompA: P(0.05, 0.0, 1.7, 0.8, -1.0, 1.0, 1.5, -1.6, -0.1, -0.1),
    stompB: P(0.28, 0.15, 1.3, 0.6, -0.8, 0.8, 0.3, -0.2, -0.45, -0.2),
    raise: P(-0.1, -0.3, 2.7, 0.3, 2.5, 0.4, 0.4, -0.4, -0.35, -0.2),
    crouch: P(0.45, 0.0, 0.9, 1.2, -0.6, 1.0, 1.3, -2.0, -0.3, -1.5),
    surf: P(0.25, 0.1, 1.9, 0.3, -1.0, 0.6, 0.9, -1.2, -0.6, -0.9),
    blow: P(0.12, 0.25, 1.4, 2.1, 1.25, 2.2, 0.4, -0.5, -0.35, -0.3),
    throw: P(0.38, 0.0, 1.6, 0.05, 1.3, 0.4, 0.7, -0.7, -0.5, -0.3),
    wallA: P(0.0, -0.1, 2.0, 0.6, 1.8, 0.7, 0.5, -0.6, -0.45, -0.3),
    wallB: P(-0.05, -0.2, 2.9, 0.2, 2.7, 0.3, 0.55, -0.6, -0.45, -0.3),
    swim: P(0.2, -0.3, 2.7, 0.1, 0.5, 0.4, 0.4, -0.2, -0.5, -0.3, 1.2),
    dive: P(0.3, 0.1, 2.2, 0.6, 1.2, 1.0, 1.05, -0.15, -0.5, -0.9),
    land: P(0.5, 0.2, 0.9, 0.8, 0.5, 1.0, 1.2, -1.6, -0.3, -1.0),
    victory: P(0.0, -0.15, 2.3, 0.3, -0.3, 2.5, 0.15, -0.05, -0.12, -0.05),
  };
  /** a body tumbling in water or floating in a bubble */
  const CURL = P(0.6, 0.4, 0.8, 1.7, 0.6, 1.9, 1.6, -2.0, 1.2, -1.9);
  const FLAIL = P(-0.2, -0.4, 2.6, 0.6, -0.4, 0.4, 0.8, -0.9, -0.6, -0.4);

  // ---------------- effects & entities ----------------
  /** Riptide's lash: a stream of water from her hand out to `len`, then back */
  class Whip {
    constructor(f, len, life) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.len = len; this.life = life; this.t = 0; this.dead = false; }
    update(dt) {
      this.t += dt;
      if (!this.cracked && this.t > this.life * 0.35) {
        this.cracked = true;
        const T = this.tip();
        splash(T.x, T.y, 8, 260);
      }
      if (this.t > this.life) this.dead = true;
    }
    tip() {
      const f = this.f, h = f.pup.J.hF, k = this.t / this.life;
      const u = k < 0.35 ? U.ease.out(k / 0.35) : 1 - U.ease.inOut((k - 0.35) / 0.65);
      return { h, x: h.x + f.facing * this.len * u, y: h.y + 6 * u };
    }
    draw(ctx) { const T = this.tip(); drawStream(ctx, T.h.x, T.h.y, T.x, T.y, 13, this.t, 1); }
  }
  /** a geyser: the floor darkens under the foe (following them), then it erupts */
  class Geyser {
    constructor(f, x, delay, p, follow) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.delay = delay; this.p = p; this.follow = follow;
      this.t = 0; this.h = 0; this.dead = false; this.facing = 1; this.y = 0;
    }
    update(dt, m) {
      this.t += dt;
      const o = this.f.opp, H = 260 * this.p;
      if (this.t < this.delay) {
        if (o && this.t < this.delay - 0.14) this.x = U.damp(this.x, o.x, this.follow, dt);
        if (Math.random() < dt * 20) bubbles(this.x, -4, 1, 30);
        return;
      }
      if (!this.erupted) {
        this.erupted = true;
        if (m.phase === 'fight') this.f.hitbox({ attach: null, flip: false, x: this.x, y: -H * 0.45, hw: 34 * this.p, hh: H * 0.5, life: 0.16, dmg: Math.round(23 * this.p), kb: [40, -1080], launch: true, heavy: true, element: 'water' });
        splash(this.x, -6, 16, 520);
        Au().play('boom', 0.35); Au().play('whoosh', 0.9);
        m.cam.shake(6);
      }
      const k = this.t - this.delay;
      this.h = k < 0.14 ? (k / 0.14) * H : k < 0.5 ? H + Math.sin(k * 40) * 6 : H * Math.max(0, 1 - (k - 0.5) / 0.3);
      if (k < 0.5 && Math.random() < dt * 40) FX.add({ type: 'hot', x: this.x + U.rand(-20, 20), y: -this.h, vx: U.rand(-220, 220), vy: -U.rand(100, 300), ay: 1500, floor: 0, life: 0.6, size: U.rand(4, 7), size1: 2, color: Math.random() < 0.5 ? FOAM_RGB : WATER, add: false });
      if (k > 0.9) this.dead = true;
    }
    draw(ctx) {
      const x = this.x, p = this.p, t = this.t;
      // the dark patch that gives it away
      const pa = this.erupted ? Math.max(0, 1 - (this.t - this.delay) / 0.6) : Math.min(1, this.t / (this.delay * 0.6));
      if (pa > 0.01) {
        ctx.globalAlpha = 0.55 * pa;
        ctx.fillStyle = DEEP; ctx.beginPath(); ctx.ellipse(x, 1, 52 * p, 9 * p, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = pa; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (this.h < 2) return;
      const h = this.h, w = 26 * p;
      ctx.beginPath();
      ctx.moveTo(x - w * 1.3, 3);
      for (let i = 0; i <= 8; i++) { const u = i / 8; ctx.lineTo(x - w * (1.3 - u * 0.45) + Math.sin(t * 30 + i) * 2, -h * u); }
      for (let i = 8; i >= 0; i--) { const u = i / 8; ctx.lineTo(x + w * (1.3 - u * 0.45) + Math.sin(t * 27 + i * 1.7) * 2, -h * u); }
      ctx.closePath();
      ctx.fillStyle = WATER_HEX; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = FOAM; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - w * 0.3, -6); ctx.lineTo(x - w * 0.15 + Math.sin(t * 20) * 3, -h * 0.9); ctx.stroke();
      // the foaming crown
      ctx.fillStyle = FOAM; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) { const a = (i / 4) * Math.PI, r = (9 + (i % 2) * 5) * p; ctx.beginPath(); ctx.arc(x - Math.cos(a) * w * 0.9, -h - Math.sin(a) * 10 * p + Math.sin(t * 25 + i) * 3, r, 0, TAU); ctx.fill(); ctx.stroke(); }
    }
  }
  /** Breaker's wave, riding along under her, then crashing */
  class Wave {
    constructor(f, p) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.p = p; this.t = 0; this.H = 0; this.dead = false; this.dir = f.facing; this.x = f.x; this.crashT = -1; }
    crash() { if (this.crashT < 0) this.crashT = this.t; }
    update(dt, m) {
      this.t += dt;
      const f = this.f;
      if (this.crashT < 0) {
        this.x = f.x + this.dir * 24;
        this.H = U.damp(this.H, 120 * this.p, 9, dt);
        if (this.t > 0.3) spray(this.x - this.dir * 30, this.dir, 1);
        // shots that meet it are swallowed
        for (const e of m.ents) if (e.kind === 'proj' && !e.dead && e.owner !== f && Math.abs(e.x - this.x) < 90 * this.p && e.y > -this.H - 30) { e.die(m, 'wave'); splash(e.x, e.y, 6, 200); }
      } else {
        const k = this.t - this.crashT;
        this.x += this.dir * 260 * dt;
        this.H = Math.max(0, this.H - dt * 420);
        if (k < 0.05) { splash(this.x + this.dir * 30, -10, 18, 460); Au().play('boom', 0.4); }
        if (this.H <= 0) this.dead = true;
      }
    }
    draw(ctx) { drawWave(ctx, this.x, this.dir, this.H, 170 * this.p, this.t, 1); }
  }
  /** a foe caught in a bubble, floating up until it pops */
  class Trap {
    constructor(f, o, dur) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = o; this.dur = dur; this.t = 0; this.dead = false;
      o.interrupt();
      o.setState('strung', true);
      o.vx = o.vy = 0; o.onGround = false; o.grav = 0;
      this.x = o.x; this.y = o.y - 60;
      Au().play('boing', 0.6);
    }
    release() { const o = this.o; o.grav = 1; if (o.state === 'strung') { o.toFree(); o.inv = Math.max(o.inv, 0.15); } }
    pop(m, hurt) {
      if (this.dead) return;
      this.dead = true;
      const o = this.o;
      splash(this.x, this.y, 16, 360);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; FX.add({ type: 'hot', x: this.x + Math.cos(a) * 60, y: this.y + Math.sin(a) * 60, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, ay: 1200, floor: 0, life: 0.4, size: 5, size1: 2, color: FOAM_RGB, add: false }); }
      Au().play('boing', 1.2); Au().play('whoosh', 0.5);
      this.release();
      if (hurt && o.hp > 0 && m.phase === 'fight') {
        o.takeHit({ dmg: Math.round(21 * swell(this.f)), kb: [0, 500], stun: 0.45, force: true, unblockable: true, element: 'water', x: o.x, clash: false }, this.f, o.x, o.y - 60);
      }
    }
    update(dt, m) {
      this.t += dt;
      const o = this.o;
      if (o.state !== 'strung' || o.hp <= 0 || m.phase !== 'fight') { this.pop(m, !!o.noStag); return; }
      o.vx = o.vy = 0;
      o.y = U.damp(o.y, -170, 1.6, dt);
      o.x = U.clamp(o.x + Math.sin(this.t * 2.6) * 26 * dt, 40, m.arena.width - 40);
      SL.copyPose(TMP, CURL);
      TMP[10] = Math.sin(this.t * 2) * 0.5;
      o.pup.set(TMP, 6);
      this.x = o.x; this.y = o.y - 60;
      if (Math.random() < dt * 5) bubbles(this.x, this.y + 40, 1, 20);
      if (this.t >= this.dur) this.pop(m, true);
    }
    draw(ctx) { drawBubble(ctx, this.x, this.y, 66, this.t, Math.min(1, this.t * 8)); }
  }
  const TMP = new Array(14).fill(0);
  /** Seawall: a standing wall of water that eats shots and shoves the foe back, then falls forward as a wave */
  class Seawall {
    constructor(f, p) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.p = p; this.t = 0; this.dead = false;
      this.dir = f.facing; this.x = U.clamp(f.x + f.facing * 78, 50, f.m.arena.width - 50); this.y = 0; this.facing = this.dir;
      this.H = 0; this.hold = 1.15 + 0.3 * (p - 0.85);
    }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, top = 175 * this.p;
      if (this.t < this.hold) {
        this.H = U.damp(this.H, top, 10, dt);
        if (Math.random() < dt * 14) FX.add({ type: 'hot', x: this.x + U.rand(-16, 16), y: -this.H, vx: U.rand(-60, 60), vy: -U.rand(60, 180), ay: 1400, floor: 0, life: 0.5, size: 4, size1: 2, color: FOAM_RGB, add: false });
        for (const e of m.ents) if (e.kind === 'proj' && !e.dead && e.owner !== f && Math.abs(e.x - this.x) < 34 && e.y > -this.H - 10) { e.die(m, 'wall'); splash(e.x, e.y, 8, 240); Au().play('whoosh', 0.4); }
        // anyone walking into it is shoved back out the far side
        if (o && m.phase === 'fight' && o.state !== 'ko' && Math.abs(o.x - this.x) < 40 && o.y > -this.H) {
          const side = U.sign(o.x - f.x) || this.dir;
          if (side === this.dir) { o.x = this.x + this.dir * 40; o.vx = this.dir * 320; splash(this.x, o.y - 60, 4, 200, false); }
        }
        return;
      }
      if (!this.hb) {
        this.hb = f.hitbox({ attach: this, flip: false, ox: this.dir * 40, oy: -70, hw: 70 * this.p, hh: 80 * this.p, life: 0.5, dmg: Math.round(23 * this.p), kb: [520, -420], kbDir: this.dir, launch: true, element: 'water' });
        Au().play('boom', 0.5); Au().play('whoosh', 1);
        m.cam.shake(6);
      }
      const k = this.t - this.hold;
      this.x += this.dir * 620 * dt;
      this.H = Math.max(0, this.H - dt * 300);
      if (Math.random() < dt * 30) spray(this.x, -this.dir, 1);
      if (k > 0.55 || this.x < 30 || this.x > m.arena.width - 30) { splash(this.x, -8, 14, 380); this.dead = true; if (this.hb) this.hb.dead = true; }
    }
    draw(ctx) {
      if (this.t >= this.hold) { drawWave(ctx, this.x, this.dir, this.H, 110 * this.p, this.t, 1); return; }
      const x = this.x, h = this.H, w = 22, t = this.t;
      if (h < 2) return;
      ctx.beginPath();
      ctx.moveTo(x - w - 8, 3);
      for (let i = 0; i <= 8; i++) { const u = i / 8; ctx.lineTo(x - w + Math.sin(t * 9 + i * 1.3) * 3, -h * u); }
      for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(x - w + (i + 0.5) * (w / 2), -h - 16 + Math.sin(t * 12 + i) * 4, x - w + (i + 1) * (w / 2), -h);
      for (let i = 8; i >= 0; i--) { const u = i / 8; ctx.lineTo(x + w + Math.sin(t * 8 + i * 1.6) * 3, -h * u); }
      ctx.lineTo(x + w + 8, 3);
      ctx.closePath();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = WATER_HEX; ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = FOAM; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const y = -h * (0.25 + i * 0.25) + ((t * 120 + i * 40) % 40); ctx.beginPath(); ctx.moveTo(x - w * 0.6, y); ctx.lineTo(x + w * 0.5, y - 8); ctx.stroke(); }
    }
  }
  /** the ultimate's sea: the giant wave, then the flood over everything, then the drain */
  class Sea {
    constructor(m, c, d) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.d = d; this.t = 0; this.dead = false; this.bub = []; }
    update(dt, m) {
      this.t += dt;
      const d = this.d;
      if (m.cine !== this.c) { d.level = U.damp(d.level, 0, 4, dt); d.wave = U.damp(d.wave, 0, 6, dt); if (d.level > -3 && d.wave < 0.02) this.dead = true; }
      const V = m.cam.view();
      if (d.level < -20 && Math.random() < dt * 30) this.bub.push({ x: U.rand(V.x0, V.x1), y: 0, r: U.rand(3, 8), v: U.rand(80, 200), ph: Math.random() * 6 });
      for (const b of this.bub) { b.y -= b.v * dt; b.x += Math.sin(this.t * 3 + b.ph) * 20 * dt; }
      this.bub = this.bub.filter((b) => b.y > d.level);
    }
    draw(ctx, m) {
      const d = this.d, V = m.cam.view();
      if (d.level < -2) {
        const L = d.level;
        // the water itself, over everything
        ctx.globalAlpha = 0.38;
        ctx.fillStyle = WATER_HEX;
        ctx.beginPath();
        ctx.moveTo(V.x0 - 20, V.y1 + 20);
        for (let x = V.x0 - 20; x <= V.x1 + 20; x += 40) ctx.lineTo(x, L + Math.sin(x * 0.02 + this.t * 3) * 8);
        ctx.lineTo(V.x1 + 20, V.y1 + 20);
        ctx.closePath(); ctx.fill();
        // light coming down through it
        ctx.globalAlpha = 0.12; ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 5; i++) {
          const x = V.x0 + ((i * 337 + this.t * 30) % (V.x1 - V.x0 + 200)) - 100;
          ctx.beginPath(); ctx.moveTo(x, L); ctx.lineTo(x + 60, L); ctx.lineTo(x - 80, 0); ctx.lineTo(x - 160, 0); ctx.closePath(); ctx.fill();
        }
        ctx.globalAlpha = 1;
        // the surface
        ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
        ctx.beginPath();
        for (let x = V.x0 - 20; x <= V.x1 + 20; x += 40) { const y = L + Math.sin(x * 0.02 + this.t * 3) * 8; x === V.x0 - 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.stroke();
        ctx.strokeStyle = FOAM; ctx.lineWidth = 2; ctx.stroke();
        // bubbles
        ctx.strokeStyle = FOAM; ctx.lineWidth = 1.6;
        for (const b of this.bub) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke(); }
      }
    }
  }

  /** the ultimate's giant wave, drawn behind the fighters so she can stand on its crest */
  class BigWave {
    constructor(m, c, d) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.d = d; this.t = 0; this.dead = false; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c && this.d.wave < 0.02) this.dead = true; }
    draw(ctx) { const d = this.d; if (d.wave > 0.01) drawWave(ctx, d.wx, d.dir, 560 * d.wave, 760, this.t, 1); }
  }

  // ---------------- element ----------------
  SL.Elements.water = {
    rgb: WATER, card: 'mote', sfx: 'hit',
    hit(x, y, p) { splash(x, y, Math.round(5 + 6 * p), 340 + 80 * p); },
    jump(x, y) { splash(x, y, 8, 240); },
    mote(x, y, vx, vy) { FX.add({ type: 'hot', x, y, vx, vy, ay: 900, life: 0.4, size: 4, size1: 2, color: WATER, add: false }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.water = function (x, y, vx, vy) {
      if (Math.random() < 0.7) FX.add({ type: 'hot', x, y, vx: vx * 0.25 + U.rand(-50, 50), vy: vy * 0.25 - U.rand(40, 140), ay: 1400, floor: 0, life: U.rand(0.25, 0.45), size: U.rand(3, 5), size1: 1.5, color: Math.random() < 0.3 ? FOAM_RGB : WATER, add: false });
    };
  }

  // ---------------- icons ----------------
  const ICONS = {
    riptide(ctx, s) {
      ctx.lineWidth = 0.1 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.42 * s, 0.3 * s); ctx.bezierCurveTo(-0.1 * s, -0.4 * s, 0.1 * s, 0.4 * s, 0.42 * s, -0.25 * s); ctx.stroke();
      ctx.beginPath(); ctx.arc(0.3 * s, -0.12 * s, 0.13 * s, -1.2, 2.6); ctx.stroke();
    },
    geyser(ctx, s) {
      ctx.beginPath(); ctx.moveTo(-0.2 * s, 0.44 * s); ctx.lineTo(-0.12 * s, -0.2 * s); ctx.lineTo(0.12 * s, -0.2 * s); ctx.lineTo(0.2 * s, 0.44 * s); ctx.closePath(); ctx.fill();
      for (const [x, y, r] of [[-0.18, -0.3, 0.1], [0, -0.38, 0.12], [0.18, -0.3, 0.1]]) { ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, TAU); ctx.fill(); }
      ctx.fillRect(-0.46 * s, 0.4 * s, 0.92 * s, 0.06 * s);
    },
    breaker(ctx, s) {
      ctx.beginPath(); ctx.moveTo(-0.46 * s, 0.4 * s); ctx.bezierCurveTo(-0.3 * s, 0.4 * s, -0.2 * s, -0.44 * s, 0.12 * s, -0.42 * s);
      ctx.quadraticCurveTo(0.44 * s, -0.4 * s, 0.34 * s, -0.1 * s); ctx.quadraticCurveTo(0.14 * s, -0.24 * s, 0.1 * s, 0.0); ctx.quadraticCurveTo(0.2 * s, 0.25 * s, 0.3 * s, 0.4 * s); ctx.closePath(); ctx.fill();
    },
    bubble(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      ctx.beginPath(); ctx.arc(0, 0, 0.38 * s, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 0.24 * s, -2.6, -1.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(0.16 * s, 0.16 * s, 0.05 * s, 0, TAU); ctx.fill();
    },
    seawall(ctx, s) {
      ctx.beginPath(); ctx.moveTo(-0.16 * s, 0.44 * s); ctx.lineTo(-0.16 * s, -0.3 * s);
      ctx.quadraticCurveTo(-0.08 * s, -0.46 * s, 0, -0.3 * s); ctx.quadraticCurveTo(0.08 * s, -0.46 * s, 0.16 * s, -0.3 * s);
      ctx.lineTo(0.16 * s, 0.44 * s); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.moveTo(-0.44 * s, -0.05 * s); ctx.lineTo(-0.26 * s, -0.05 * s); ctx.moveTo(-0.44 * s, 0.15 * s); ctx.lineTo(-0.26 * s, 0.15 * s); ctx.stroke();
    },
    tsunami(ctx, s) {
      ctx.beginPath(); ctx.moveTo(-0.48 * s, 0.44 * s); ctx.bezierCurveTo(-0.2 * s, 0.44 * s, -0.36 * s, -0.48 * s, 0.1 * s, -0.46 * s);
      ctx.quadraticCurveTo(0.5 * s, -0.42 * s, 0.4 * s, -0.04 * s); ctx.quadraticCurveTo(0.24 * s, -0.24 * s, 0.12 * s, -0.08 * s); ctx.quadraticCurveTo(0.3 * s, 0.2 * s, 0.48 * s, 0.44 * s); ctx.closePath(); ctx.fill();
    },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'riptide', name: 'Riptide', cd: 3.4,
      desc: 'Lashes a whip of seawater at the foe and drags them back to her. At LOW TIDE the undertow pulls them off their feet into a rising palm.',
      icon: ICONS.riptide,
      ai: { range: [120, 330], w: 1.1, cond: (f, o, d, dy) => Math.abs(dy) < 140 },
      start(f) { f.vx = 0; f.face(); f.d.low = low(f); Au().play('whoosh', 0.6); },
      update(f, t, dt, m) {
        const d = f.d, L = 285 + 95 * tideOf(f);
        if (!d.caught || t < 0.3) f.keys([[0, K.whipA], [0.14, K.whipB, U.ease.out], [0.42, K.whipB], [0.5, K.idle]], t, 40);
        if (f.at(0.07)) m.addEnt(new Whip(f, L, 0.38));
        if (f.at(0.15)) {
          f.hitbox({
            ox: L * 0.55, oy: -80, hw: L * 0.5, hh: 26, life: 0.08, dmg: Math.round(17 * swell(f)), kb: [-200, -40], stun: 0.5, element: 'water',
            onHit(tg, res) { if (res === 'hit') { d.caught = tg; tg.vx = -f.facing * (d.low ? 980 : 620); } },
          });
        }
        // the undertow reels them in: a stumble toward her, or (at low tide) all the way to her feet
        if (d.caught && t < 0.4 && d.caught.state === 'hurt') d.caught.x = U.damp(d.caught.x, f.x + f.facing * (d.low ? 66 : 150), d.low ? 16 : 6, dt);
        // at low tide, the undertow brings them right to her
        if (d.caught && d.low) {
          if (t >= 0.3) f.keys([[0.3, K.palmA], [0.38, K.palmUp, U.ease.out], [0.66, K.idle]], t, 40);
          if (f.at(0.38)) {
            f.hitbox({ ox: 56, oy: -80, hw: 60, hh: 70, life: 0.08, dmg: Math.round(16 * swell(f)), kb: [140, -820], launch: true, element: 'water' });
            splash(f.x + f.facing * 50, -20, 10, 420);
            Au().play('palm', 0.8);
          }
          return t >= 0.66;
        }
        return t >= 0.5;
      },
    },
    {
      id: 'geyser', name: 'Geyser', cd: 5.5,
      desc: 'Stamps, and the floor under the foe darkens with water; a moment later a geyser erupts and launches them. At HIGH TIDE three erupt, one after another.',
      icon: ICONS.geyser,
      ai: { range: [90, 760], w: 1.0 },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.keys([[0, K.stompA], [0.18, K.stompA], [0.26, K.stompB, U.ease.in], [0.62, K.idle]], t, 40);
        if (f.at(0.26)) {
          const o = f.opp, p = swell(f);
          splash(f.x + f.facing * 16, -4, 8, 240);
          FX.dust(f.x, 0, 5);
          Au().play('heavy', 0.4);
          m.addEnt(new Geyser(f, o.x, 0.52, p, 6));
          if (high(f)) {
            m.addEnt(new Geyser(f, o.x, 0.9, p * 0.9, 4));
            m.addEnt(new Geyser(f, o.x, 1.28, p * 0.9, 4));
            FX.text(o.x, o.y - 170, 'SPRING TIDE!', WATER_HEX, 28);
          }
        }
        return t >= 0.62;
      },
    },
    {
      id: 'breaker', name: 'Breaker', cd: 6,
      desc: 'Rides the crest of a rising wave across the stage, crashing through the foe and swallowing any shots in the way. Bigger at HIGH TIDE, faster at LOW.',
      icon: ICONS.breaker,
      ai: { range: [180, 900], w: 0.9, cond: (f, o, d, dy) => Math.abs(dy) < 200 },
      start(f, m) { f.vx = 0; f.face(); f.d.p = swell(f); f.d.fast = low(f); f.d.wave = f.m.addEnt(new Wave(f, f.d.p)); Au().play('whoosh', 1); },
      update(f, t, dt, m) {
        const d = f.d;
        if (t < 0.28) { f.pose(K.crouch, 20); return false; }
        if (!d.go) {
          d.go = true;
          d.dur = 0.5;
          f.hitbox({ ox: 34, oy: -50, hw: 72 * d.p, hh: 72 * d.p, life: d.dur + 0.05, dmg: Math.round(26 * d.p), kb: [760, -520], launch: true, heavy: true, element: 'water' });
          f.onGround = false;
          Au().play('whoosh', 1.2);
        }
        const k = t - 0.28;
        if (k < d.dur) {
          f.vx = f.facing * (d.fast ? 1250 : 980);
          f.y = U.damp(f.y, -48 * d.p, 10, dt); f.vy = 0;
          f.pose(K.surf, 20);
          f.pup.trailOn = 'feet';
          return false;
        }
        if (!d.crash) { d.crash = true; d.wave.crash(); f.vx = f.facing * 200; f.pup.trailOn = null; m.cam.shake(6); }
        f.pose(K.land, 16);
        return k >= d.dur + 0.32;
      },
      cancel(f) { if (f.d.wave) f.d.wave.crash(); f.pup.trailOn = null; },
    },
    {
      id: 'bubble', name: 'Bubble Trap', cd: 7,
      desc: 'Blows a big bubble that drifts after the foe. Caught inside, they float helplessly up into the air until it pops and drops them.',
      icon: ICONS.bubble,
      ai: { setup: true, range: [100, 700], w: 0.9, cond: (f, o, d, dy) => Math.abs(dy) < 220 },
      start(f) { f.vx = 0; f.face(); Au().play('boing', 0.4); },
      update(f, t, dt, m) {
        const d = f.d;
        f.keys([[0, K.blow], [0.32, K.blow], [0.42, K.throw, U.ease.out], [0.62, K.idle]], t, 30);
        d.b = t < 0.42 ? Math.min(1, t / 0.32) : 0;
        if (f.at(0.42)) {
          const J = f.pup.J, o = f.opp, p = swell(f);
          f.proj({
            x: J.hF.x + f.facing * 20, y: J.hF.y, vx: f.facing * 430, vy: 0, r: 26, life: 2.4, dmg: 10, kb: [0, 0], stun: 0.3, element: 'water', groundDie: false, clashable: false,
            homing: 1.4, target: o,
            onUpdate(pp, pdt) { pp.y += Math.sin(pp.t * 6) * 30 * pdt; if (pp.y > -40) pp.y = -40; },
            onHit(pp, tg, res, mm) { if (res === 'hit' && tg.hp > 0 && mm.phase === 'fight') mm.addEnt(new Trap(f, tg, 1.15 + 0.3 * (p - 0.85))); },
            onDie(pp, mm, why) { if (why !== 'hit') { splash(pp.x, pp.y, 8, 200); Au().play('boing', 1.1); } },
            render(ctx, pp) { drawBubble(ctx, pp.x, pp.y, 26, pp.t, 1); },
          });
          Au().play('whoosh', 0.5);
        }
        return t >= 0.62;
      },
      cancel(f) { f.d.b = 0; },
    },
    {
      id: 'seawall', name: 'Seawall', cd: 9,
      desc: 'Raises a wall of seawater in front of her that swallows shots and shoves back anyone who walks into it, then lets it fall forward as a crashing wave.',
      icon: ICONS.seawall,
      ai: { stance: true, range: [0, 900], w: 0.6 },
      start(f) { f.vx = 0; f.face(); Au().play('whoosh', 0.8); },
      update(f, t, dt, m) {
        f.keys([[0, K.wallA], [0.18, K.wallB, U.ease.out], [0.48, K.wallB], [0.6, K.idle]], t, 30);
        if (f.at(0.16)) { m.addEnt(new Seawall(f, swell(f))); splash(f.x + f.facing * 78, -4, 12, 300); }
        return t >= 0.6;
      },
    },
  ];

  // ---------------- ultimate: Tsunami ----------------
  const ultimate = {
    name: 'Tsunami',
    kanji: '津波',
    desc: 'The sea draws back, a towering wave rises behind her and crashes over the stage. Underwater the foe tumbles while she strikes again and again, then the water drains and a geyser throws them out.',
    icon: ICONS.tsunami,
    start(c, m) {
      const d = (c.d = { wave: 0, wx: c.f.x, level: 0, pt: 0, ti: -1, si: -1 });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.dir = U.sign(c.o.x - c.f.x) || c.f.facing;
      d.x = U.clamp(c.o.x, 300, m.arena.width - 300);
      m.gradeT.dark = 0.3;
      m.grade.tint = DEEP_RGB; m.gradeT.tintA = 0.3;
      m.addEnt(new BigWave(m, c, d));
      m.addEnt(new Sea(m, c, d));
      Au().play('quake', 0.5);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      o.vx = o.vy = 0;
      // the sea draws back...
      if (t < 0.8) {
        f.facing = dir; o.facing = -dir;
        f.pose(K.raise, 8);
        o.pup.set(PO.look, 6);
        if (Math.random() < dt * 40) FX.add({ type: 'line', x: o.x + U.rand(-200, 200), y: -U.rand(2, 12), vx: -dir * 600, vy: 0, rot: 0, len: U.rand(20, 50), size: 2, life: 0.3, color: WATER, add: false });
        if (cross(0.1)) Au().play('whoosh', 0.7);
        m.focus = { x: (f.x + o.x) / 2, y: -150, z: 0.95, k: 3 };
        return false;
      }
      // ...and comes back as a wall, with her riding the crest
      if (t < 1.9) {
        d.wave = U.damp(d.wave, 1, 3, dt);
        d.wx = f.x - dir * 30;
        f.y = -556 * d.wave; f.vy = 0; f.onGround = false;
        f.pose(t < 1.2 ? K.raise : K.surf, 8);
        o.pup.set(t < 1.4 ? PO.look : PO.block, 8);
        if (cross(0.85)) { Au().play('quake', 1); m.cam.shake(10); }
        if (Math.random() < dt * 20) splash(d.wx + dir * 80, -U.rand(0, 400) * d.wave, 2, 200, false);
        m.focus = { x: (f.x + o.x) / 2, y: -280, z: 0.72, k: 3 };
        return false;
      }
      // it breaks over them and the whole stage goes under
      if (t < 2.4) {
        d.wx = U.damp(d.wx, o.x + dir * 200, 6, dt);
        d.wave = U.damp(d.wave, 0.35, 4, dt);
        d.level = U.damp(d.level, -460, 5, dt);
        f.x = U.damp(f.x, o.x - dir * 160, 4, dt); f.y = U.damp(f.y, -120, 5, dt); f.vy = 0;
        f.pose(K.dive, 12);
        if (cross(1.95)) {
          m.ultHit(c, 12, { stop: 0.08, shake: 18, sfx: 'heavy', power: 1.6 });
          m.flash(FOAM_RGB, 0.5);
          splash(o.x, o.y - 60, 30, 700);
          Au().play('boom', 1.1); Au().play('whoosh', 1.4);
        }
        o.y = U.damp(o.y, -120, 4, dt); o.onGround = false;
        o.pup.set(FLAIL, 12);
        m.focus = { x: o.x, y: -180, z: 0.9, k: 4 };
        return false;
      }
      // tumbled in the current while she circles them
      if (t < 3.4) {
        d.wave = U.damp(d.wave, 0, 5, dt);
        const i = Math.floor((t - 2.4) / 0.17);
        if (i !== d.ti) { d.ti = i; m.ultHit(c, 6, { stop: 0.02, shake: 4, sfx: 'hit', power: 0.8 }); bubbles(o.x, o.y - 60, 4, 30); }
        SL.copyPose(TMP, CURL); TMP[10] = t * 7; o.pup.set(TMP, 30);
        o.x = U.damp(o.x, d.x + Math.sin(t * 3) * 40, 3, dt); o.y = U.damp(o.y, -170 + Math.sin(t * 4) * 20, 3, dt);
        const a = t * 6;
        f.x = U.damp(f.x, o.x + Math.cos(a) * 150, 8, dt); f.y = U.damp(f.y, o.y + Math.sin(a) * 90 - 20, 8, dt);
        f.facing = U.sign(o.x - f.x) || dir;
        SL.copyPose(TMP, K.swim); TMP[10] = a + Math.PI / 2; f.pup.set(TMP, 20);
        if (Math.random() < dt * 20) bubbles(f.x, f.y - 50, 2, 10);
        m.focus = { x: o.x, y: -200, z: 1.05, k: 4 };
        return false;
      }
      // three strikes through the water
      if (t < 4.3) {
        const i = Math.min(2, Math.floor((t - 3.4) / 0.3)), u = (t - 3.4 - i * 0.3) / 0.3;
        const side = i === 1 ? 1 : -1;
        if (u < 0.4) { f.x = U.damp(f.x, o.x + side * dir * 220, 12, dt); f.y = U.damp(f.y, o.y - 10, 12, dt); f.pose(i === 2 ? K.kneeA : K.palmA, 20); }
        else { f.x = U.damp(f.x, o.x + side * dir * 60, 20, dt); f.pose(i === 2 ? K.palmUp : i === 1 ? K.kneeB : K.palmB, 40); f.ghost(0.1); }
        f.facing = U.sign(o.x - f.x) || dir;
        if (i !== d.si && u >= 0.4) {
          d.si = i;
          m.ultHit(c, 14, { stop: 0.07, shake: 12, sfx: i === 2 ? 'heavy' : 'palm', power: 1.4 });
          bubbles(o.x, o.y - 60, 12, 30);
          FX.ring(o.x, o.y - 60, { r0: 10, r1: 90, life: 0.3, color: FOAM_RGB, w: 4, add: false });
        }
        o.pup.set(i === 2 ? PO.launched : PO.hurt, 20);
        o.y = U.damp(o.y, i === 2 ? -260 : -170, 4, dt);
        m.focus = { x: o.x, y: -200, z: 1.05, k: 5 };
        return false;
      }
      // the water drains away, and drops them...
      if (t < 5.0) {
        d.level = U.damp(d.level, 0, 6, dt);
        o.y = Math.min(0, o.y + dt * 700); o.onGround = o.y >= 0;
        o.pup.set(o.y >= 0 ? PO.down : PO.launched, 12);
        f.y = Math.min(0, f.y + dt * 900); f.onGround = f.y >= 0;
        f.x = U.damp(f.x, o.x - dir * 200, 4, dt); f.facing = dir;
        f.pose(f.y >= 0 ? K.stompA : K.dive, 12);
        if (cross(4.5)) Au().play('whoosh', 0.8);
        m.focus = { x: (f.x + o.x) / 2, y: -130, z: 1.0, k: 3 };
        return false;
      }
      // ...onto the spot where one last geyser is waiting
      f.pose(K.stompB, 30);
      if (cross(5.0)) {
        m.addEnt(new Geyser(f, o.x, 0.0, 1.6, 0));
        m.flash(FOAM_RGB, 0.4);
        Au().play('boom', 1.2);
        m.ultFinish(c, 130, dir * 120, -1300);
      }
      return t >= 5.6;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.12, lunge: 50, trail: 'handF', trailT: [0.02, 0.1],
      keys: [[0, K.palmA], [0.07, K.palmB, U.ease.out], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 62, oy: -82, hw: 50, hh: 30, dmg: 16, kb: [200, -40], stun: 0.3 }],
      fx(f) { if (f.at(0.07)) { const J = f.pup.J; splash(J.hF.x, J.hF.y, 4, 200, false); } },
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 60, trail: 'handF', trailT: [0.04, 0.14],
      keys: [[0, K.backA], [0.1, K.backB, U.ease.out], [0.3, K.idle]],
      hits: [{ t: 0.1, life: 0.08, ox: 66, oy: -88, hw: 58, hh: 40, dmg: 17, kb: [230, -60], stun: 0.33 }],
      fx(f) { if (f.at(0.08)) f.m.addEnt(new Whip(f, 90, 0.2)); },
    },
    {
      dur: 0.32, cancel: 0.16, lunge: 60, trail: 'footF', trailT: [0.05, 0.16],
      keys: [[0, K.kneeA], [0.11, K.kneeB, U.ease.out], [0.32, K.idle]],
      hits: [{ t: 0.11, life: 0.08, ox: 54, oy: -92, hw: 54, hh: 56, dmg: 19, kb: [200, -320], stun: 0.38 }],
      fx(f) { if (f.at(0.11)) { const J = f.pup.J; splash(J.fF.x, J.fF.y, 6, 260, false); } },
    },
    {
      // both palms: a short wave bursts out of them
      dur: 0.5, cancel: 0.32, lunge: 40, trail: 'hands', trailT: [0.06, 0.2],
      keys: [[0, K.pushA], [0.13, K.pushB, U.ease.out], [0.36, K.pushB], [0.5, K.idle]],
      hits: [{ t: 0.13, life: 0.1, ox: 88, oy: -74, hw: 76, hh: 64, dmg: 28, kb: [680, -560], launch: true, heavy: true }],
      fx(f) {
        if (f.at(0.13)) {
          const J = f.pup.J;
          splash(J.hF.x + f.facing * 30, J.hF.y, 14, 420);
          FX.ring(J.hF.x + f.facing * 30, J.hF.y, { r0: 10, r1: 70, life: 0.25, color: WATER, w: 5, add: false });
          Au().play('whoosh', 0.8);
        }
      },
    },
  ];
  const air = {
    // a diving kick with the sea trailing off her heel
    dur: 0.4, cancel: 0.28, grav: 0.7, trail: 'footF', trailT: [0.04, 0.24],
    keys: [[0, K.kneeA], [0.08, K.dive, U.ease.out], [0.4, PO.fall]],
    hits: [{ t: 0.08, life: 0.16, ox: 30, oy: -10, hw: 50, hh: 50, dmg: 18, kb: [180, 420], stun: 0.35 }],
  };

  // ---------------- the CPU reads the tide ----------------
  /** big water at high tide, the undertow at low tide */
  function think(ai, f, o, c) {
    const ok = (i) => f.cds[i] <= 0 && f.abilityOK(i);
    if (high(f)) {
      if (ok(1) && c.dist > 110 && Math.random() < 0.45) { ai.press('ab', 1); return true; }
      if (ok(2) && c.dist > 220 && Math.abs(c.dy) < 200 && Math.random() < 0.35) { ai.press('ab', 2); return true; }
    }
    if (low(f) && ok(0) && c.dist > 130 && c.dist < 320 && Math.abs(c.dy) < 140 && Math.random() < 0.45) { ai.press('ab', 0); return true; }
    return false;
  }

  const introKeys = [[0, K.crouch], [0.55, K.crouch], [0.8, K.raise, U.ease.out], [1.1, K.raise], [1.4, K.idle]];
  const vicKeys = [[0, K.idle], [0.4, K.victory, U.ease.out], [2.2, K.victory], [2.5, K.palmUp, U.ease.out], [2.9, K.idle]];

  const MAREN = {
    id: 'maren',
    name: 'MAREN',
    title: 'The Turning Tide',
    kanji: '潮',
    element: 'water',
    elementRGB: WATER,
    ghostColor: 'rgb(43,123,196)',
    trailRGB: WATER,
    bio: 'Keeps the lighthouse on the Salt Coast, across the bay from Emberfall, and moves the sea like breathing. Every summer as kids she raced Flaris across that bay, and never once won. She heard he\'s a champion now.',
    unlock: {
      hint: 'Flaris has to win a tournament, one you watch all the way through. Somebody across the bay is keeping score.',
      when: (ev) => ev.type === 'tourney' && ev.champion === 'flaris',
    },
    style: { color: SEA, colorBack: SEA_B, glowRGB: WATER, width: 6 },
    colors: { main: SEA, light: '#d8f0ff', dark: '#0f2f52' },
    stats: { hp: 1440, speed: 530, jump: 1040, toughness: 0.8 },
    dash: { speed: 1350, dur: 0.18, cd: 0.5, air: 1 },
    ai: { range: [80, 320], abilityRate: 1.6, retreat: 0.25, dashRate: 1, counter: 4, antiProj: 4, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.raise, portrait: K.portrait, victory: K.victory, runArms: [0.9, 1.2, 1.3, 1.5] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      front(ctx, pup, J, alpha) { wristCurl(ctx, pup, J, alpha); tideBand(ctx, pup, J, alpha); },
    },
    overlay(ctx, f) {
      // a bubble swelling between her hands
      if (f.state === 'ability' && f.ab && f.ab.id === 'bubble' && f.d.b > 0) {
        const J = f.pup.J;
        drawBubble(ctx, (J.hF.x + J.hB.x) / 2 + f.facing * 12, (J.hF.y + J.hB.y) / 2, 8 + 18 * f.d.b, f.m.t, 1);
      }
      // her intro: the wave that brought her in, running back out
      if (f.state === 'intro' && f.st < 1.0) drawWave(ctx, f.x + f.facing * (40 + f.st * 300), -f.facing, 150 * (1 - f.st), 160, f.st, 1 - f.st);
    },
    ambient(f, dt) {
      if (!f.m) return;
      if (f.tidePh === undefined) f.tidePh = PERIOD * 0.25;
      if (f.m.phase === 'fight' && f.state !== 'ult') f.tidePh += dt;
      const was = f.tide;
      f.tide = 0.5 - 0.5 * Math.cos((f.tidePh / PERIOD) * TAU);
      if (f.m.phase === 'fight' && was !== undefined && f.hp > 0) {
        if (was <= 0.7 && f.tide > 0.7) { FX.text(f.x, f.y - 175, 'HIGH TIDE', WATER_HEX, 30); splash(f.x, -4, 12, 320); Au().play('whoosh', 0.6); }
        if (was >= 0.3 && f.tide < 0.3) { FX.text(f.x, f.y - 175, 'LOW TIDE', '#9fd6f5', 26); Au().play('whoosh', 0.35); }
      }
      // low tide: light on her feet. High tide: the water hits harder
      f.spdMult = low(f) ? 1.14 : 1;
      f.dmgMult = 1.08 + 0.2 * f.tide;
      f.pup.fx.tide = f.tide;
      f.pup.fx.gnd = f.onGround;
      if (high(f) && f.onGround && Math.random() < dt * 4) FX.add({ type: 'hot', x: f.x + U.rand(-30, 30), y: f.y - 4, vx: U.rand(-30, 30), vy: -U.rand(60, 160), ay: 900, floor: 0, life: 0.4, size: 3, size1: 1.5, color: WATER, add: false });
    },
    /** every hit she lands pulls the tide in: brings high tide sooner, and holds it longer */
    onDealHit(f) {
      const ph = ((f.tidePh % PERIOD) + PERIOD) % PERIOD;
      f.tidePh += ph < PERIOD / 2 ? 0.3 : -0.22;
    },
    dashFx(f) { spray(f.x, f.facing, 6); Au().play('whoosh', 0.35); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.02)) { splash(f.x, -4, 20, 420); Au().play('whoosh', 1); Au().play('boom', 0.3); }
      if (f.at(0.85)) splash(f.x + f.facing * 30, -60, 8, 260);
    },
    victory(f, tmp, t) {
      SL.samplePose(vicKeys, t % 3.2, tmp);
      if (f.at(2.5) || (t % 3.2 > 2.5 && t % 3.2 - 2.5 < 1 / 60)) { const J = f.pup.J; splash(J.hF.x, J.hF.y, 8, 300); }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(MAREN);
  SL.MarenKit = { K, CURL, FLAIL, WATER, WATER_HEX, DEEP, DEEP_RGB, FOAM, FOAM_RGB, SEA, SEA_B, splash, spray, bubbles, drawWave, drawStream, drawBubble, Geyser };
})();
