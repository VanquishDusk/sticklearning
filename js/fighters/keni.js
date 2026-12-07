/* =====================================================================
   KENI — The Shifting Ground (sand)
   A sand-coloured stickman who bends sand and fights with his feet. Every
   kick throws sand, and his sand doesn't go away: it piles into dunes on
   the floor. A foe standing in his sand is stuck and slow; Keni on his own
   sand is quicker, and his sand moves grow bigger when they're raised out
   of a dune.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const SAND = '214,178,106';
  const SAND_HEX = '#d6b26a';
  const SAND_D = '#a8823f';
  const SAND_DD = '#7a5a2c';

  // ---------------- effects ----------------
  /** flying grains and a puff of sand */
  function sandBurst(x, y, n, spd, dir) {
    for (let i = 0; i < n; i++) {
      const a = dir === undefined ? -Math.PI / 2 + U.rand(-1.5, 1.5) : (dir > 0 ? 0 : Math.PI) + U.rand(-0.6, 0.3) * dir;
      const v = U.rand(0.35, 1) * (spd || 400);
      FX.add({ type: 'rock', x: x + U.rand(-6, 6), y: y + U.rand(-6, 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: 1500, floor: 0, life: U.rand(0.4, 0.8), size: U.rand(1.6, 3.4), rot: Math.random() * 6, color: '122,90,44', fill: Math.random() < 0.6 ? SAND_HEX : SAND_D, add: false });
    }
    for (let i = 0; i < n * 0.4; i++) {
      FX.add({ type: 'smoke', x: x + U.rand(-10, 10), y: y + U.rand(-8, 8), vx: (dir || 0) * U.rand(60, 220) + U.rand(-60, 60), vy: U.rand(-80, -10), drag: 2.4, life: U.rand(0.45, 0.8), size: U.rand(8, 12), size1: U.rand(22, 34), color: SAND, add: false, alpha: 0.55, layer: 1 });
    }
  }
  /** sand thrown off a kicking foot */
  function kickSpray(f, n) {
    const J = f.pup.J;
    sandBurst(J.fF.x, J.fF.y, n || 8, 520, f.facing);
    for (let i = 0; i < 3; i++) FX.add({ type: 'line', x: J.fF.x, y: J.fF.y, rot: (f.facing > 0 ? 0 : Math.PI) + U.rand(-0.4, 0.4), len: U.rand(30, 60), size: 3, life: 0.12, color: '168,130,63', add: false });
  }

  SL.Elements.sand = {
    rgb: SAND, card: 'ember', sfx: 'hit',
    hit(x, y, p) { sandBurst(x, y, Math.round(4 + 4 * p), 380); },
    jump(x, y) { sandBurst(x, y, 6, 260); },
    mote(x, y, vx, vy) { FX.add({ type: 'rock', x, y, vx, vy, life: 0.4, size: 2.6, color: '122,90,44', fill: SAND_HEX, add: false }); },
  };

  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.1, -0.05, 0.9, 1.3, 0.3, 1.6, 0.5, -0.6, -0.45, -0.3),
    chamber: P(0.0, 0.0, 0.8, 1.4, 0.2, 1.4, 1.5, -1.8, -0.3, -0.2),
    snap: P(-0.25, 0.05, 0.6, 1.4, -0.4, 1.2, 1.7, -0.1, -0.2, -0.1),
    spinA: P(-0.35, 0.1, 1.0, 1.5, 0.2, 1.4, 1.62, -0.05, -0.2, -0.15, Math.PI),
    spinB: P(-0.35, 0.1, 1.0, 1.5, 0.2, 1.4, 1.62, -0.05, -0.2, -0.15, TAU),
    sweep: P(0.7, -0.3, -0.2, 0.4, 0.9, 0.6, 1.5, 0.0, 0.4, -2.2),
    cresA: P(-0.4, 0.1, 1.2, 1.4, 0.0, 1.2, 2.4, -0.6, -0.2, -0.1),
    cresB: P(-0.5, 0.1, 1.0, 1.2, -0.3, 1.0, 2.9, -0.05, -0.15, -0.1),
    axeA: P(0.3, 0.1, 1.2, 1.2, 0.3, 1.3, 2.8, -0.1, 0.2, -1.2),
    axeB: P(0.4, 0.2, 1.0, 1.0, 0.3, 1.0, 1.0, -0.1, 0.3, -1.3),
    stompA: P(0.05, 0.0, 1.6, 0.8, -1.2, 1.0, 1.5, -1.6, -0.1, -0.1),
    stompB: P(0.25, 0.15, 1.3, 0.6, -0.9, 0.8, 0.3, -0.2, -0.4, -0.2),
    palms: P(0.9, 0.2, 0.4, 0.1, 0.3, 0.1, 1.3, -2.0, -0.2, -1.6),
    raise: P(-0.1, -0.3, 2.6, 0.4, 2.4, 0.5, 0.5, -0.5, -0.4, -0.2),
    storm: P(0.1, -0.1, 2.2, 1.0, 1.0, 1.6, 0.6, -0.6, -0.5, -0.3),
    land: P(0.5, 0.2, 0.8, 0.6, 0.4, 0.8, 1.2, -1.6, -0.3, -1.0),
    portrait: P(0.05, -0.05, 0.8, 1.5, 0.3, 1.7, 0.1, -0.05, -0.1, -0.05),
    victory: P(0.0, -0.15, 1.2, 2.0, 1.0, 2.2, 0.12, -0.05, -0.12, -0.05),
    cutin: P(0.05, -0.1, 2.2, 1.0, 1.0, 1.6, 1.3, -0.2, -0.3, -0.1),
  };

  // ---------------- drawing ----------------
  /** a low mound of sand on the floor between x0 and x1, height h */
  function mound(ctx, x0, x1, h, seed, a) {
    if (h < 0.5) return;
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.beginPath();
    ctx.moveTo(x0, 2);
    ctx.bezierCurveTo(x0 + (x1 - x0) * 0.25, -h * 1.3, x0 + (x1 - x0) * 0.75, -h * 1.3, x1, 2);
    ctx.closePath();
    ctx.fillStyle = SAND_HEX; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = SAND_D;
    let r = seed || 1;
    for (let i = 0; i < Math.min(14, (x1 - x0) / 14); i++) {
      r = (r * 9301 + 49297) % 233280;
      const u = 0.12 + (r / 233280) * 0.76, x = x0 + (x1 - x0) * u, top = -h * 0.95 * Math.sin(u * Math.PI);
      ctx.fillRect(x, top * (0.3 + ((r >> 3) % 50) / 100) - 1, 3, 2);
    }
    ctx.globalAlpha = 1;
  }
  /** a sand pyramid standing on the floor at x: height h, base width w, crack 0..1 */
  function drawPyramid(ctx, x, h, w, crack, a) {
    if (h < 1) return;
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - w / 2, 2); ctx.lineTo(x, -h); ctx.lineTo(x + w / 2, 2); ctx.closePath();
    ctx.fillStyle = SAND_HEX; ctx.fill();
    // the shaded face
    ctx.beginPath(); ctx.moveTo(x, -h); ctx.lineTo(x + w / 2, 2); ctx.lineTo(x + w * 0.12, 2); ctx.closePath();
    ctx.fillStyle = SAND_D; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - w / 2, 2); ctx.lineTo(x, -h); ctx.lineTo(x + w / 2, 2); ctx.stroke();
    // courses of stone
    ctx.lineWidth = 1.5; ctx.strokeStyle = SAND_DD;
    ctx.beginPath();
    for (let i = 1; i < 6; i++) { const y = -h * (i / 6), half = (w / 2) * (1 - i / 6); ctx.moveTo(x - half + 3, y); ctx.lineTo(x + half - 3, y); }
    ctx.stroke();
    if (crack > 0) {
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, -h);
      ctx.lineTo(x - 10 * crack, -h * (1 - 0.3 * crack)); ctx.lineTo(x + 8, -h * (1 - 0.55 * crack)); ctx.lineTo(x - 6, -h * (1 - 0.85 * crack));
      ctx.moveTo(x + 4, -h * 0.85); ctx.lineTo(x + 30 * crack, -h * (0.85 - 0.3 * crack));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  /** a whirling funnel of sand, base on the floor at x */
  function drawFunnel(ctx, x, H, R, t, a) {
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.lineCap = 'round';
    const n = 10;
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass ? SAND_HEX : INK;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), y = -u * H, r = 10 + R * Math.pow(u, 0.8), wob = Math.sin(t * 9 + i * 0.8) * 12 * u;
        ctx.lineWidth = (pass ? 5 : 8.5) * (0.6 + u * 0.6);
        ctx.beginPath(); ctx.ellipse(x + wob, y, r, r * 0.22, 0, Math.PI * 0.05 + t * 8 + i, Math.PI * 1.6 + t * 8 + i); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---------------- the dunes ----------------
  /** the sand Keni leaves on the floor: foes standing in it are stuck and slow, he is faster on it */
  class Dunes {
    constructor(f) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.list = []; this.dead = false; }
    add(x, w, life) {
      const W = this.f.m.arena.width;
      x = U.clamp(x, 40, W - 40);
      for (const d of this.list) {
        if (Math.abs(d.x - x) < (d.w + w) / 2) {
          const l = Math.min(d.x - d.w / 2, x - w / 2), r = Math.max(d.x + d.w / 2, x + w / 2);
          d.w = Math.min(380, r - l); d.x = (l + r) / 2; d.t = 0; d.life = Math.max(d.life - d.t, life || 6.5);
          return d;
        }
      }
      const d = { x, w, t: 0, life: life || 6.5, grow: 0, seed: (Math.random() * 1000) | 0 };
      this.list.push(d);
      if (this.list.length > 3) this.list.shift();
      return d;
    }
    at(x) {
      for (const d of this.list) if (d.grow > 0.5 && d.t < d.life - 0.6 && Math.abs(x - d.x) < d.w / 2) return d;
      return null;
    }
    take(d) { const i = this.list.indexOf(d); if (i >= 0) this.list.splice(i, 1); sandBurst(d.x, -6, 10, 300); }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const d = this.list[i];
        d.t += dt; d.grow = Math.min(1, d.grow + dt * 5);
        if (d.t > d.life) this.list.splice(i, 1);
      }
      const f = this.f, o = f.opp;
      if (o && o.onGround && o.hp > 0 && this.at(o.x)) o.mire = Math.max(o.mire, 0.15);
    }
    draw(ctx) {
      for (const d of this.list) {
        const fade = d.t > d.life - 0.8 ? Math.max(0, (d.life - d.t) / 0.8) : 1;
        mound(ctx, d.x - d.w / 2, d.x + d.w / 2, 13 * d.grow * fade, d.seed, 1);
      }
    }
  }
  const dunesOf = (f) => (f.dunes && !f.dunes.dead ? f.dunes : (f.dunes = f.m.addEnt(new Dunes(f))));

  // ---------------- entities ----------------
  /** a spire of packed sand that erupts under the foe */
  class Spire {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.x = x; this.t = 0; this.dead = false; this.h = 0; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, t = this.t;
      if (t < 0.3 && o) this.x = U.clamp(U.damp(this.x, o.x, 10, dt), 50, m.arena.width - 50);
      if (t < 0.34 && Math.random() < dt * 40) FX.add({ type: 'rock', x: this.x + U.rand(-30, 30), y: -2, vx: U.rand(-40, 40), vy: U.rand(-300, -120), ay: 1400, floor: 0, life: 0.4, size: 2.4, color: '122,90,44', fill: SAND_HEX, add: false });
      if (t >= 0.34 && !this.up) {
        this.up = true;
        // raised out of a dune, it's bigger and hits harder
        const D = dunesOf(f), dn = D.at(this.x);
        this.big = !!dn;
        if (dn) { D.take(dn); FX.text(this.x, -340, 'DUNE!', SAND_HEX, 28); }
        this.H = this.big ? 400 : 310; this.W = this.big ? 70 : 50;
        m.addHitbox({ owner: f, x: this.x, y: -this.H / 2, hw: this.W / 2 + 14, hh: this.H / 2, life: 0.08, dmg: this.big ? 32 : 22, kb: [60, -1000], launch: true, heavy: true, element: 'sand', clash: false });
        m.cam.shake(this.big ? 14 : 9);
        sandBurst(this.x, -10, 18, 600);
        FX.dust(this.x, 0, 10);
        Au().play('rock', 1); Au().play('sand', 1);
      }
      if (this.up) this.h = t < 1.0 ? Math.min(1, (t - 0.34) / 0.07) : Math.max(0, 1 - (t - 1.0) / 0.3);
      if (this.up && t > 1.0 && Math.random() < dt * 40) FX.add({ type: 'rock', x: this.x + U.rand(-this.W / 2, this.W / 2), y: -this.H * this.h * Math.random(), vx: U.rand(-60, 60), vy: 0, ay: 1500, floor: 0, life: 0.5, size: U.rand(2, 4), color: '122,90,44', fill: SAND_D, add: false });
      if (t > 1.3) { this.dead = true; dunesOf(f).add(this.x, 110); }
    }
    draw(ctx) {
      const t = this.t, x = this.x;
      if (!this.up) {
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 40);
        ctx.fillStyle = SAND_D; ctx.beginPath(); ctx.ellipse(x, 0, 40 * Math.min(1, t / 0.3), 6, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        return;
      }
      const H = this.H * this.h, w = this.W;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x - w / 2 - 8, 2); ctx.lineTo(x - w * 0.32, -H * 0.9); ctx.lineTo(x - w * 0.12, -H); ctx.lineTo(x + w * 0.05, -H - 14 * this.h); ctx.lineTo(x + w * 0.3, -H * 0.92); ctx.lineTo(x + w / 2 + 8, 2);
      ctx.closePath();
      ctx.fillStyle = SAND_HEX; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.strokeStyle = SAND_DD; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let y = -36; y > -H + 20; y -= 42) { const k = 1 - (-y / H) * 0.4; ctx.moveTo(x - w * 0.42 * k, y); ctx.lineTo(x + w * 0.4 * k, y + 4); }
      ctx.stroke();
    }
  }
  /** a quicksand pit that swallows the foe's feet and holds them */
  class Quicksand {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.x = x; this.t = 0; this.dead = false; this.sink = 0; this.tick = 0; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, t = this.t;
      if (t < 0.26 && o) this.x = U.clamp(U.damp(this.x, o.x, 12, dt), 70, m.arena.width - 70);
      if (t >= 0.3 && !this.grab) {
        this.grab = true;
        const self = this, onDune = !!dunesOf(f).at(this.x);
        this.hold = onDune ? 1.5 : 1.1;
        m.addHitbox({ owner: f, x: this.x, y: -40, hw: 82, hh: 50, life: 0.08, dmg: 8, kb: [0, 0], stun: this.hold, element: 'sand', clash: false, onHit() { self.held = true; FX.text(o.x, o.y - 150, 'STUCK!', SAND_HEX, 30); } });
        Au().play('sand', 1.2);
        sandBurst(this.x, -6, 12, 300);
      }
      if (this.held && o && t < 0.3 + this.hold) {
        o.x = U.damp(o.x, this.x, 8, dt); o.vx = 0;
        o.mire = Math.max(o.mire, 0.3);
        this.sink = U.damp(this.sink, 1, 3, dt);
        this.tick -= dt;
        if (this.tick <= 0) {
          this.tick = 0.3;
          m.addHitbox({ owner: f, x: this.x, y: -30, hw: 60, hh: 40, life: 0.05, dmg: 4, chip: true, element: 'sand', clash: false });
          if (Math.random() < 0.6) Au().play('sand', 0.4);
        }
      } else this.sink = U.damp(this.sink, 0, 4, dt);
      if (t > 0.3 && Math.random() < dt * 30) FX.add({ type: 'rock', x: this.x + U.rand(-70, 70), y: -2, vx: (this.x - (this.x + U.rand(-70, 70))) * 1.5, vy: U.rand(-60, -10), ay: 600, floor: 0, life: 0.4, size: 2.2, color: '122,90,44', fill: SAND_D, add: false });
      if (t > 2.6) { this.dead = true; dunesOf(f).add(this.x, 190); }
    }
    draw(ctx) {
      const t = this.t, x = this.x;
      const open = Math.min(1, t / 0.3), close = t > 2.3 ? Math.max(0, 1 - (t - 2.3) / 0.3) : 1, k = open * close;
      if (k <= 0) return;
      // the swirling pit
      ctx.save();
      ctx.translate(x, 2);
      ctx.scale(1, 0.18);
      ctx.fillStyle = SAND_D; ctx.beginPath(); ctx.arc(0, 0, 96 * k, 0, TAU); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
      ctx.strokeStyle = SAND_DD; ctx.lineWidth = 5;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, (26 + i * 24) * k, t * (5 - i) + i, t * (5 - i) + i + 3.6); ctx.stroke(); }
      ctx.restore();
      // sand climbing up their legs
      const h = 46 * this.sink;
      if (h > 1) mound(ctx, x - 58, x + 58, h, 7, 1);
    }
  }
  /** a dust devil kicked across the floor: it swallows the foe, spins them up and flings them */
  class Devil {
    constructor(f, x, dir) { this.kind = 'hazard'; this.layer = 'front'; this.f = f; this.owner = f; this.x = x; this.dir = dir; this.t = 0; this.dead = false; this.s = 1; this.n = 0; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, t = this.t;
      // it feeds on Keni's dunes as it crosses them
      const D = dunesOf(f), dn = D.at(this.x);
      if (dn && this.s < 1.5) { this.s = Math.min(1.5, this.s + 0.25); D.take(dn); }
      if (!this.caught) {
        this.x += this.dir * 340 * dt;
        if (o && o.hp > 0 && m.phase === 'fight' && Math.abs(o.x - this.x) < 46 * this.s && o.y > -240 * this.s && o.state !== 'ko') {
          this.caught = t;
          Au().play('sand', 1.2); Au().play('whoosh', 1);
        }
        if (this.x < 40 || this.x > m.arena.width - 40 || t > 2.2) this.die();
      } else {
        const k = t - this.caught;
        if (o && k < 0.9) {
          o.x = U.damp(o.x, this.x, 14, dt);
          o.y = U.damp(o.y, -120 * this.s, 4, dt);
          o.vx = 0; o.vy = 0; o.onGround = false;
          o.spin = (o.spin || 0) + dt * 16;
        }
        const times = [0.1, 0.24, 0.38, 0.52, 0.66, 0.9];
        while (this.n < times.length && k >= times[this.n]) {
          const last = this.n === times.length - 1;
          m.addHitbox({ owner: f, x: this.x, y: o ? o.y - 60 : -100, hw: 50, hh: 70, life: 0.05, dmg: last ? Math.round(16 * this.s) : Math.round(5 * this.s), kb: last ? [this.dir * 240, -980] : [0, -40], stun: 0.4, launch: true, heavy: last, spin: 10, element: 'sand', clash: false, kbDir: this.dir });
          if (last) { sandBurst(this.x, -140, 24, 700); m.cam.shake(10); Au().play('heavy', 0.8); }
          this.n++;
        }
        if (k > 1.1) this.die();
      }
      if (Math.random() < dt * 30) FX.add({ type: 'rock', x: this.x + U.rand(-40, 40) * this.s, y: -U.rand(10, 200) * this.s, vx: U.rand(-300, 300), vy: U.rand(-100, 50), ay: 800, floor: 0, life: 0.35, size: U.rand(1.6, 3), color: '122,90,44', fill: SAND_HEX, add: false });
      if (Math.random() < dt * 14) FX.dust(this.x, 0, 1, U.rand(-1, 1));
    }
    die() { if (this.dead) return; this.dead = true; sandBurst(this.x, -100, 16, 400); }
    draw(ctx) {
      const a = Math.min(1, this.t / 0.15);
      drawFunnel(ctx, this.x, 240 * this.s, 62 * this.s, this.t, a);
    }
  }
  /** a whirling wall of sand around Keni */
  class Storm {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.t = 0; this.dead = false; this.tick = 0; this.R = 135; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, t = this.t;
      if (t > 4 || f.hp <= 0 || m.phase === 'ko') { this.dead = true; return; }
      const R = this.R;
      // shots that fly into it are shredded
      for (const e of m.ents) {
        if (e.kind !== 'proj' || e.dead || e.owner === f) continue;
        if (Math.abs(e.x - f.x) < R && e.y > f.y - 280) { e.die(m, 'storm'); sandBurst(e.x, e.y, 10, 300); Au().play('sand', 0.6); }
      }
      // a foe inside is slowed and sandblasted
      if (o && Math.abs(o.x - f.x) < R + 10 && o.y > f.y - 260 && m.phase === 'fight') {
        o.mire = Math.max(o.mire, 0.2);
        this.tick -= dt;
        if (this.tick <= 0) { this.tick = 0.35; m.addHitbox({ owner: f, x: o.x, y: o.y - 60, hw: 30, hh: 60, life: 0.05, dmg: 4, chip: true, element: 'sand', clash: false }); }
      }
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * TAU, r = R * U.rand(0.7, 1);
        FX.add({ type: 'line', x: f.x + Math.cos(a) * r, y: f.y - 90 + Math.sin(a) * r * 0.75, rot: a + Math.PI / 2, len: U.rand(20, 40), size: 2.5, life: 0.12, color: '168,130,63', add: false });
      }
    }
    draw(ctx) {
      const f = this.f, t = this.t, R = this.R, a = Math.min(1, t / 0.2) * (t > 3.6 ? Math.max(0, (4 - t) / 0.4) : 1);
      ctx.save();
      ctx.globalAlpha = 0.16 * a;
      ctx.fillStyle = SAND_HEX;
      ctx.beginPath(); ctx.ellipse(f.x, f.y - 90, R, R * 0.8, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = a;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const r = R * (0.75 + 0.05 * i), a0 = t * (6 + i) + i * 1.3;
        ctx.strokeStyle = INK; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(f.x, f.y - 90, r, r * 0.8, 0, a0, a0 + 0.9); ctx.stroke();
        ctx.strokeStyle = i % 2 ? SAND_HEX : SAND_D; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(f.x, f.y - 90, r, r * 0.8, 0, a0, a0 + 0.9); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ---------------- icons ----------------
  const ICONS = {
    wave(ctx, s) { ctx.beginPath(); ctx.moveTo(-0.42 * s, 0.3 * s); ctx.quadraticCurveTo(0, -0.5 * s, 0.3 * s, -0.1 * s); ctx.quadraticCurveTo(0.1 * s, 0, 0.32 * s, 0.3 * s); ctx.closePath(); ctx.fill(); },
    spire(ctx, s) { ctx.beginPath(); ctx.moveTo(-0.2 * s, 0.38 * s); ctx.lineTo(0, -0.42 * s); ctx.lineTo(0.2 * s, 0.38 * s); ctx.closePath(); ctx.fill(); ctx.fillRect(-0.42 * s, 0.32 * s, 0.84 * s, 0.07 * s); },
    pit(ctx, s) { ctx.lineWidth = 0.06 * s; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0.1 * s, (0.14 + i * 0.12) * s, (0.05 + i * 0.04) * s, 0, 0, TAU); ctx.stroke(); } },
    devil(ctx, s) { ctx.lineWidth = 0.06 * s; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, (0.3 - i * 0.2) * s, (0.08 + i * 0.1) * s, 0.04 * s, 0, 0, TAU); ctx.stroke(); } },
    storm(ctx, s) { ctx.lineWidth = 0.07 * s; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, (0.14 + i * 0.12) * s, i, i + 3.6); ctx.stroke(); } },
    tomb(ctx, s) { ctx.beginPath(); ctx.moveTo(-0.42 * s, 0.34 * s); ctx.lineTo(0, -0.38 * s); ctx.lineTo(0.42 * s, 0.34 * s); ctx.closePath(); ctx.fill(); },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'wave', name: 'Dune Wave', cd: 3.2,
      desc: 'A low sweeping kick sends a wave of sand rolling along the floor. It knocks the foe off their feet, leaves them stuck in sand, and piles into a dune where it breaks.',
      icon: ICONS.wave,
      ai: { range: [120, 720], w: 1.2, cond: (f, o) => o.y > -90 },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.face();
        f.pose(t < 0.1 ? K.chamber : K.sweep, 26);
        if (f.at(0.12)) {
          const dir = f.facing;
          kickSpray(f, 10);
          Au().play('sand', 1); Au().play('swing', 1);
          f.proj({
            x: f.x + dir * 60, y: -28, vx: dir * 820, vy: 0, r: 30, life: 0.85, groundDie: false, clashable: false, dmg: 17, kb: [240, -420], stun: 0.45, element: 'sand',
            onHit(p, tg) { tg.mire = Math.max(tg.mire, 1.6); },
            onUpdate(p) {
              if (Math.random() < 0.8) FX.add({ type: 'rock', x: p.x - dir * 20, y: -U.rand(10, 50), vx: -dir * U.rand(40, 160), vy: U.rand(-260, -80), ay: 1400, floor: 0, life: 0.45, size: U.rand(1.6, 3), color: '122,90,44', fill: SAND_HEX, add: false });
              if (Math.random() < 0.3) FX.dust(p.x - dir * 30, 0, 1, -dir);
            },
            onDie(p, mm) { sandBurst(p.x, -20, 12, 300); dunesOf(f).add(p.x, 110); },
            render(ctx, p) {
              const H = 54 * Math.min(1, p.t / 0.1), x = p.x, d = dir;
              ctx.lineJoin = 'round';
              ctx.beginPath();
              ctx.moveTo(x - d * 70, 2);
              ctx.quadraticCurveTo(x - d * 20, -H * 0.9, x + d * 10, -H);
              ctx.quadraticCurveTo(x + d * 38, -H * 0.95, x + d * 34, -H * 0.5);
              ctx.quadraticCurveTo(x + d * 22, -H * 0.62, x + d * 26, 2);
              ctx.closePath();
              ctx.fillStyle = SAND_HEX; ctx.fill();
              ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
              ctx.strokeStyle = SAND_DD; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.moveTo(x - d * 40, -H * 0.3); ctx.quadraticCurveTo(x - d * 5, -H * 0.62, x + d * 18, -H * 0.66); ctx.stroke();
            },
          });
        }
        return t >= 0.38;
      },
    },
    {
      id: 'spire', name: 'Desert Spire', cd: 7,
      desc: 'Stamps the floor. A spire of packed sand erupts under the foe and throws them skyward. It reaches high enough to swat fliers out of the air, and raised out of a dune it\'s bigger and hits harder.',
      icon: ICONS.spire,
      ai: { range: [0, 900], w: 1.0 },
      start(f, m) { f.vx = 0; m.addEnt(new Spire(f, f.opp.x)); },
      update(f, t, dt, m) {
        f.face();
        f.pose(t < 0.16 ? K.stompA : K.stompB, 24);
        if (f.at(0.16)) { FX.dust(f.x, 0, 8); sandBurst(f.x + f.facing * 20, -4, 8, 300); Au().play('rock', 0.7); m.cam.shake(5); }
        return t >= 0.5;
      },
    },
    {
      id: 'quick', name: 'Quicksand', cd: 9,
      desc: 'Presses his palms to the floor. A quicksand pit opens under the foe and swallows their feet: they\'re stuck, sinking and taking damage. On a dune it holds them longer.',
      icon: ICONS.pit,
      ai: { range: [120, 820], w: 1.0, cond: (f, o) => o.onGround },
      start(f, m) { f.vx = 0; m.addEnt(new Quicksand(f, f.opp.x)); },
      update(f, t, dt, m) {
        f.face();
        f.pose(K.palms, 18);
        if (f.at(0.12)) { sandBurst(f.x + f.facing * 30, -4, 8, 200); Au().play('sand', 0.8); }
        return t >= 0.55;
      },
    },
    {
      id: 'devil', name: 'Dust Devil', cd: 7,
      desc: 'Spins and kicks a whirlwind of sand across the floor. It swallows the foe, spins them up and flings them high. It grows bigger as it crosses his dunes.',
      icon: ICONS.devil,
      ai: { range: [140, 700], w: 1.0, cond: (f, o) => o.y > -200 },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.face();
        if (t < 0.2) f.pose(t < 0.1 ? K.spinA : K.spinB, 40);
        else f.pose(K.snap, 30);
        if (f.at(0.22)) {
          m.addEnt(new Devil(f, f.x + f.facing * 70, f.facing));
          kickSpray(f, 12);
          Au().play('whoosh', 1.2); Au().play('sand', 1);
        }
        return t >= 0.45;
      },
    },
    {
      id: 'storm', name: 'Sandstorm', cd: 9,
      desc: 'Whips up a whirling wall of sand around himself for 4 seconds. Projectiles that fly into it are shredded, and a foe caught inside is slowed and sandblasted.',
      icon: ICONS.storm,
      ai: { stance: true, range: [0, 240], w: 0.6 },
      start(f, m) { f.vx = 0; m.addEnt(new Storm(f)); Au().play('sand', 1.3); Au().play('whoosh', 1); },
      update(f, t, dt, m) {
        f.pose(K.storm, 16);
        if (f.at(0.1)) sandBurst(f.x, -60, 16, 400);
        return t >= 0.35;
      },
    },
  ];

  // ---------------- ultimate: Desert Tomb ----------------
  const ultimate = {
    name: 'Desert Tomb',
    kanji: '砂塵葬',
    desc: 'Turns the floor into a sea of sand and sinks the foe in it to the waist, kicks wave after wave of sand into them, raises a pyramid over them, then cracks it open with an axe kick from above. Once per match.',
    icon: ICONS.tomb,
    start(c, m) {
      const d = (c.d = { sea: 0, pyr: 0, crack: 0, kicks: [], tn: -1 });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.px = c.o.x;
      m.gradeT.dark = 0.4;
      m.grade.tint = SAND; m.gradeT.tintA = 0.2;
      m.addEnt({
        kind: 'fx', layer: 'front', dead: false,
        update(dt) {
          for (const k of d.kicks) k.t += dt;
          if (m.cine !== c) { d.sea = Math.max(0, d.sea - dt * 1.5); if (d.sea <= 0) this.dead = true; }
        },
        draw(ctx) {
          // the sea of sand: a rolling surface across the whole floor
          if (d.sea > 0.01) {
            const H = 30 * d.sea;
            ctx.beginPath();
            ctx.moveTo(d.px - 1600, 300);
            for (let x = -1600; x <= 1600; x += 40) ctx.lineTo(d.px + x, -H + Math.sin(x * 0.02 + m.t * 3) * 6 * d.sea);
            ctx.lineTo(d.px + 1600, 300);
            ctx.closePath();
            ctx.fillStyle = SAND_HEX; ctx.fill();
            ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
          }
          for (const k of d.kicks) {
            if (k.t > k.dur) continue;
            const u = k.t / k.dur, x = U.lerp(k.x0, k.x1, u), y = U.lerp(k.y0, k.y1, u) - Math.sin(u * Math.PI) * 30;
            ctx.save(); ctx.translate(x, y); ctx.scale(k.dir, 1);
            ctx.beginPath(); ctx.arc(-20, 0, 40, -1.1, 1.1); ctx.arc(-34, 0, 34, 1.0, -1.0, true); ctx.closePath();
            ctx.fillStyle = SAND_HEX; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
            ctx.restore();
          }
          drawPyramid(ctx, d.px, 290 * d.pyr, 330 * Math.min(1, d.pyr * 1.4), d.crack);
        },
      });
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const dir = U.sign(o.x - f.x) || f.facing;
      f.facing = dir; o.facing = -dir;
      // the floor turns to sand
      if (t < 0.7) {
        f.pose(t < 0.35 ? K.stompA : K.stompB, 20);
        if (t > 0.35) {
          if (!d.q) { d.q = true; m.cam.shake(18); Au().play('quake', 1); Au().play('sand', 1.3); sandBurst(f.x, -6, 20, 500); }
          d.sea = U.damp(d.sea, 1, 5, dt);
          o.y = U.damp(o.y, 50, 3, dt);
        }
        o.pup.set(PO.hurt, 10);
        m.focus = { x: (f.x + o.x) / 2, y: -100, z: 1.0, k: 3 };
        return false;
      }
      // wave after wave of sand, kicked
      if (t < 2.3) {
        o.y = U.damp(o.y, 56, 3, dt);
        const n = Math.floor((t - 0.7) / 0.2);
        f.pose(n % 2 ? K.cresB : K.snap, 34);
        if (n !== d.tn) {
          d.tn = n;
          const J = f.pup.J;
          d.kicks.push({ x0: J.fF.x, y0: J.fF.y, x1: o.x, y1: o.y - 90, t: 0, dur: 0.12, dir, hit: false });
          kickSpray(f, 6);
          Au().play('swing', 0.8);
        }
        for (const k of d.kicks) if (!k.hit && k.t >= k.dur) { k.hit = true; m.ultHit(c, 8, { stop: 0.03, shake: 7, sfx: 'hit', power: 1.1 }); sandBurst(o.x, o.y - 90, 10, 400); }
        o.pup.set(Math.floor(t * 7) % 2 ? PO.hurt : PO.hurt2, 30);
        m.focus = { x: (f.x + o.x) / 2, y: -110, z: 1.05, k: 3 };
        return false;
      }
      // the pyramid rises over them
      if (t < 3.0) {
        f.pose(K.raise, 12);
        d.pyr = U.damp(d.pyr, 1, 5, dt);
        if (!d.pr) { d.pr = true; Au().play('quake', 0.8); Au().play('rock', 1); }
        if (Math.random() < dt * 30) sandBurst(d.px + U.rand(-150, 150), -U.rand(0, 200) * d.pyr, 1, 200);
        m.cam.shake(3);
        m.focus = { x: (f.x + d.px) / 2, y: -170, z: 0.95, k: 3 };
        return false;
      }
      // up, and an axe kick onto the apex
      if (t < 3.45) {
        if (!d.jp) { d.jp = true; d.x0 = f.x; Au().play('jump', 1); FX.dust(f.x, 0, 8); }
        const u = (t - 3.0) / 0.45;
        f.x = U.lerp(d.x0, d.px - dir * 14, u);
        f.y = U.lerp(0, -300, u) - Math.sin(u * Math.PI) * 140;
        f.pose(u < 0.7 ? K.axeA : K.axeB, 30);
        m.focus = { x: d.px, y: -230, z: 0.95, k: 4 };
        return false;
      }
      if (!d.kick) {
        d.kick = true;
        f.y = -300;
        f.pose(K.axeB, 50);
        m.ultHit(c, 30, { stop: 0.12, shake: 20, sfx: 'heavy', power: 1.8 });
        sandBurst(d.px, -290, 20, 500);
        Au().play('rock', 1.2);
      }
      const st = t - 3.45;
      d.crack = Math.min(1, st * 4);
      if (st > 0.3 && !d.boom) {
        d.boom = true;
        d.pyr = 0;
        o.y = -40;
        m.flash('255,236,190', 0.6);
        m.cam.shake(28);
        Au().play('boom', 1.2); Au().play('sand', 1.4);
        for (let i = 0; i < 6; i++) sandBurst(d.px + U.rand(-120, 120), -U.rand(0, 220), 18, 900);
        FX.ring(d.px, -60, { r0: 20, r1: 340, life: 0.5, color: SAND, w: 10, add: false });
        m.ultFinish(c, 150, dir * 300, -1300);
      }
      if (st > 0.3) { f.y = U.damp(f.y, 0, 7, dt); f.pose(f.y > -30 ? K.land : PO.fall, 16); }
      m.focus = { x: d.px, y: -150, z: 0.95, k: 3 };
      return st >= 1.3;
    },
  };

  // ---------------- basic combo (kicks) ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.12, lunge: 80, trail: 'footF', trailT: [0.02, 0.12],
      keys: [[0, K.chamber], [0.06, K.snap, U.ease.out], [0.26, K.idle]],
      hits: [{ t: 0.06, life: 0.07, ox: 72, oy: -62, hw: 52, hh: 40, dmg: 14, kb: [200, -40], stun: 0.32 }],
      fx(f) { if (f.at(0.06)) kickSpray(f, 6); },
    },
    {
      dur: 0.32, cancel: 0.16, lunge: 90, trail: 'footF', trailT: [0.06, 0.2],
      keys: [[0, K.idle], [0.04, K.spinA], [0.14, K.spinB, U.ease.out], [0.32, K.idle]],
      hits: [{ t: 0.12, life: 0.08, ox: 62, oy: -70, hw: 58, hh: 44, dmg: 15, kb: [240, -60], stun: 0.34 }],
      fx(f) { if (f.at(0.12)) kickSpray(f, 8); },
    },
    {
      dur: 0.32, cancel: 0.16, lunge: 70, trail: 'footF', trailT: [0.04, 0.16],
      keys: [[0, K.idle], [0.07, K.sweep, U.ease.out], [0.32, K.idle]],
      hits: [{ t: 0.07, life: 0.08, ox: 74, oy: -20, hw: 66, hh: 28, dmg: 16, kb: [180, -300], stun: 0.4, onHit(tg) { tg.mire = Math.max(tg.mire, 0.6); } }],
      fx(f) { if (f.at(0.07)) { const J = f.pup.J; sandBurst(J.fF.x, -6, 12, 520, f.facing); FX.dust(J.fF.x, 0, 4, f.facing); } },
    },
    {
      dur: 0.52, cancel: 0.34, lunge: 60, trail: 'footF', trailT: [0.06, 0.3],
      keys: [[0, K.cresA], [0.1, K.cresB, U.ease.out], [0.3, K.cresB], [0.52, K.idle]],
      hits: [{ t: 0.12, life: 0.08, ox: 52, oy: -92, hw: 62, hh: 72, dmg: 23, kb: [300, -720], launch: true, heavy: true }],
      fx(f) {
        if (f.at(0.13)) {
          kickSpray(f, 10);
          const dir = f.facing, J = f.pup.J;
          // a crescent of sand flies off the kick
          f.proj({
            x: J.fF.x, y: J.fF.y, vx: dir * 900, vy: 0, r: 22, life: 0.32, dmg: 6, kb: [220, -200], stun: 0.3, element: 'sand',
            render(ctx, p) {
              ctx.save(); ctx.translate(p.x, p.y); ctx.scale(dir, 1);
              ctx.beginPath(); ctx.arc(-16, 0, 36, -1.2, 1.2); ctx.arc(-30, 0, 30, 1.1, -1.1, true); ctx.closePath();
              ctx.globalAlpha = 1 - p.t / p.life * 0.5;
              ctx.fillStyle = SAND_HEX; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
              ctx.restore();
            },
          });
          Au().play('sand', 0.7);
        }
      },
    },
  ];
  const air = {
    dur: 0.4, cancel: 0.28, grav: 0.7, trail: 'footF', trailT: [0.04, 0.24],
    keys: [[0, K.axeA], [0.1, K.axeB, U.ease.out], [0.4, PO.fall]],
    hits: [{ t: 0.1, life: 0.14, ox: 30, oy: 0, hw: 52, hh: 52, dmg: 17, kb: [160, 400], stun: 0.35 }],
    fx(f) { if (f.at(0.1)) kickSpray(f, 6); },
  };

  // ---------------- the CPU's read of the ground ----------------
  /**
   * Keni swats anything hanging in the air with a spire, rushes in to kick whoever is stuck
   * in his sand, and raises his spire out of the dune the foe is standing on.
   */
  function think(ai, f, o, c) {
    // fliers and jumpers: a spire from below
    if (o.y < -110 && f.cds[1] <= 0 && f.abilityOK(1) && c.dist < 900 && Math.random() < 0.4) { ai.press('ab', 1); return true; }
    // stuck foes get kicked
    const stuck = o.mire > 0.4 && Math.random() < 0.5;
    if (stuck && c.dist > 90 && c.dist < 520 && Math.abs(c.dy) < 80) {
      ai.mx = c.dir; ai.moveT = 0.25;
      if (f.dashCd <= 0 && c.dist > 180) ai.press('dash');
      return true;
    }
    // the foe is standing in his sand: raise it under them
    const D = f.dunes;
    if (D && !D.dead && D.at(o.x) && o.onGround && f.cds[1] <= 0 && f.abilityOK(1) && Math.random() < 0.3) { ai.press('ab', 1); return true; }
    return false;
  }

  const introKeys = [[0, K.palms], [0.5, K.palms], [0.85, K.cresB, U.ease.out], [1.15, K.cresB], [1.45, K.idle]];

  const KENI = {
    id: 'keni',
    name: 'KENI',
    title: 'The Shifting Ground',
    kanji: '砂',
    element: 'sand',
    elementRGB: SAND,
    ghostColor: 'rgb(168,130,63)',
    trailRGB: SAND,
    bio: 'Grew up in a village the desert was slowly swallowing, and learned to talk the sand out of people\'s houses before he could read. Fights with his feet, because his hands are busy holding back the dunes.',
    style: { color: '#c99a4e', colorBack: '#9d7536', glowRGB: SAND, width: 6 },
    colors: { main: '#c99a4e', light: '#f3e2b8', dark: '#6b4e22' },
    stats: { hp: 1290, speed: 500, jump: 1000 },
    dash: { speed: 1250, dur: 0.2, cd: 0.6, air: 1 },
    ai: { range: [60, 360], abilityRate: 1.05, retreat: 0.22, antiProj: 4, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.raise, portrait: K.portrait, victory: K.victory, runArms: [0.9, 1.3, 0.2, 1.5] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      front(ctx, pup, J, alpha) {
        // cloth wraps round both shins
        const s = J.s;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#6b4e22'; ctx.lineCap = 'butt';
        for (const [k, ft] of [[J.kF, J.fF], [J.kB, J.fB]]) {
          const dx = ft.x - k.x, dy = ft.y - k.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
          ctx.lineWidth = 2.4 * s;
          ctx.beginPath();
          for (const u of [0.5, 0.66, 0.82]) { const x = k.x + dx * u, y = k.y + dy * u; ctx.moveTo(x - nx * 3.6 * s, y - ny * 3.6 * s); ctx.lineTo(x + nx * 3.6 * s, y + ny * 3.6 * s); }
          ctx.stroke();
        }
        ctx.lineCap = 'round';
        ctx.globalAlpha = 1;
      },
    },
    ambient(f, dt) {
      const D = dunesOf(f);
      const onSand = f.onGround && !!D.at(f.x);
      // quicker on his own sand
      f.spdMult = onSand ? 1.3 : 1;
      if (onSand && f.state === 'run' && Math.random() < dt * 24) FX.add({ type: 'rock', x: f.x - f.facing * 10, y: -2, vx: -U.sign(f.vx) * U.rand(80, 240), vy: U.rand(-260, -100), ay: 1400, floor: 0, life: 0.4, size: U.rand(1.6, 3), color: '122,90,44', fill: SAND_HEX, add: false });
      // sand trickles from his hands
      if (Math.random() < dt * 5) {
        const J = f.pup.J, h = Math.random() < 0.5 ? J.hF : J.hB;
        FX.add({ type: 'rock', x: h.x, y: h.y, vx: U.rand(-20, 20), vy: 30, ay: 900, floor: 0, life: 0.6, size: 1.6, color: '122,90,44', fill: SAND_HEX, add: false });
      }
    },
    dashFx(f) { sandBurst(f.x, f.y - 10, 8, 300, -f.facing); if (f.onGround) dunesOf(f).add(f.x, 60, 5); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (t < 0.6 && Math.random() < 0.4) sandBurst(f.x + U.rand(-30, 30), -4, 1, 200);
      if (f.at(0.85)) { sandBurst(f.x + f.facing * 40, -100, 16, 500, f.facing); dunesOf(f).add(f.x, 120, 6); Au().play('sand', 1); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, K.victory);
      if (Math.random() < 0.1) sandBurst(f.x + U.rand(-40, 40), -4, 1, 120);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(KENI);
  SL.SandKit = { drawPyramid, drawFunnel, mound, sandBurst, SAND, SAND_HEX, SAND_D, SAND_DD, K };
})();
