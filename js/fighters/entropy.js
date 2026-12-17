/* Stick Legends — ENTROPY, The Noise.
   An ink-black stickman who never quite holds still: his outline splits into red and cyan, slices of him
   slip sideways, two strange-attractor ribbons orbit him (start them a hair apart and watch them part ways),
   and his head is a cracked white shell with a spinning void inside.
   ENTROPY: a meter that fills as he uses his moves and takes hits. At 100 he UNRAVELS for six seconds:
   cooldowns run twice as fast, the dice always come up six, and three coloured copies of him trail behind.
   Moves: a butterfly whose hit grows the longer it flies (and brings a storm after it), a tear in the
   world that dazes whoever touches it and throws back anything thrown through it, a die whose face picks
   what happens, a branching fractal of light, and a rewind that snaps him back to where he was.
   Unlock: win a CHAOS RUN (a different random fighter every match) on HARD in play mode. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;

  const KIT = 3.0;
  const BODY = '#17141c', BODY_B = '#2b2733', SHELL = '#f2efe9';
  const RED = '255,42,109', CYAN = '34,229,255', YEL = '255,214,40', VOID_RGB = '170,120,255';
  const BUTTERFLY = 0, TEAR = 1, DICE = 2, FRACTAL = 3, REWIND = 4;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const hsl = (h, l, a) => 'hsla(' + (((h % 360) + 360) % 360) + ',95%,' + (l || 60) + '%,' + (a === undefined ? 1 : a) + ')';

  // ---------------- poses ----------------
  const K = {
    idle: P(0.12, 0.15, 0.6, 1.2, 0.3, 1.6, 0.45, -0.55, -0.3, -0.35),
    idle2: P(0.05, -0.2, 0.9, 0.9, 0.2, 1.8, 0.35, -0.45, -0.4, -0.25),
    jab0: P(0.05, 0, 0.8, 1.9, 0.5, 1.8, 0.4, -0.4, -0.35, -0.2),
    jab1: P(0.3, 0.05, 1.62, 0.05, 0.6, 1.7, 0.55, -0.35, -0.5, -0.1),
    cross0: P(-0.1, -0.05, 0.6, 1.6, -0.6, 1.4, 0.4, -0.4, -0.4, -0.2),
    cross1: P(0.4, 0.1, 0.3, 1.4, 1.6, 0.05, 0.6, -0.4, -0.55, -0.1),
    spin0: P(-0.3, -0.3, 2.0, 0.6, -1.0, 1.0, 1.5, -1.9, -0.2, -0.3),
    spin1: P(0.2, 0.1, -0.8, 0.5, 2.2, 0.3, 0.3, -0.2, 1.4, -0.1),
    flick: P(0.1, -0.1, 2.0, 1.2, 0.4, 1.5, 0.45, -0.45, -0.4, -0.25),
    flick2: P(0.25, 0.05, 1.5, 0.1, 0.3, 1.5, 0.55, -0.4, -0.5, -0.15),
    rip0: P(-0.2, -0.2, 2.8, 0.2, 0.8, 1.2, 0.5, -0.5, -0.4, -0.3),
    rip1: P(0.6, 0.25, 0.4, 0.1, 0.5, 1.3, 0.8, -0.8, -0.5, -0.4),
    toss0: P(-0.25, -0.15, -2.0, 0.8, 0.6, 1.2, 0.3, -0.3, -0.4, -0.2),
    toss1: P(0.35, 0.1, 2.1, 0.2, 0.3, 1.3, 0.5, -0.4, -0.5, -0.1),
    reach: P(0.3, 0.1, 1.7, -0.1, 0.0, 0.6, 0.6, -0.5, -0.5, -0.15),
    anchor: P(-0.05, 0.3, 0.2, 2.4, 0.3, 2.4, 0.5, -0.6, -0.5, -0.3),
    airA: P(-0.2, -0.3, 2.8, 0.3, 2.2, 0.5, 0.8, -1.4, 0.2, -1.0),
    airB: P(0.5, 0.3, 0.7, 0.0, 0.6, 0.1, 0.9, -1.2, 0.0, -0.8),
    cutin: P(-0.15, -0.35, 2.7, 0.6, 0.5, 2.2, 0.4, -0.3, -0.5, -0.2),
    charge: P(0.3, 0.3, 0.2, 2.2, 0.1, 2.3, 0.7, -0.9, -0.4, -0.5),
    portrait: P(0.05, 0.15, 0.6, 1.9, 0.4, 1.9, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.1, 0.35, 1.4, 1.6, 0.3, 2.0, 0.5, -0.2, -0.6, -0.2),
    shrug: P(0.0, 0.3, 1.2, 2.2, 1.0, 2.3, 0.3, -0.25, -0.35, -0.2),
    float: P(0.0, 0.2, 1.4, 1.2, 1.2, 1.4, 0.9, -1.6, 0.4, -1.1),
  };

  // ---------------- the element: chaos ----------------
  SL.Elements.chaos = {
    rgb: VOID_RGB, card: 'mote', sfx: 'crackle',
    hit(x, y, p) { chroma(x, y, Math.round(6 * p), 260); Au().play('crackle', 0.5); },
    jump(x, y) { chroma(x, y, 5, 160); },
    mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx, vy, life: 0.4, size: 7, color: U.pick([RED, CYAN, YEL]), add: false }); },
  };
  /** a burst of red/cyan/yellow blocks and sparks */
  function chroma(x, y, n, sp) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(0.3, 1) * (sp || 200);
      FX.add({ type: i % 3 ? 'spark' : 'pixel', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2, life: U.rand(0.25, 0.5), size: U.rand(4, 8), color: [RED, CYAN, YEL][i % 3], add: i % 3 !== 0 });
    }
  }

  // ---------------- the strange attractor ----------------
  /** one step of the Lorenz system */
  function lorenz(q, h) {
    const s = 10, r = 28, b = 8 / 3;
    const dx = s * (q[1] - q[0]), dy = q[0] * (r - q[2]) - q[1], dz = q[0] * q[1] - b * q[2];
    q[0] += dx * h; q[1] += dy * h; q[2] += dz * h;
  }
  /** two ribbons that start a hair apart and drift onto different wings */
  function newRibbons(n) {
    const out = [];
    for (let i = 0; i < (n || 2); i++) out.push({ q: [1 + i * 0.001, 1, 20], pts: [], hue: i * 160 });
    for (const R of out) {
      for (let k = 0; k < 600; k++) lorenz(R.q, 0.005);
      // start with a full tail, so even a single frame shows them
      for (let k = 0; k < 60; k++) { for (let j = 0; j < 10; j++) lorenz(R.q, 0.0045); R.pts.push([R.q[0], R.q[1], R.q[2]]); }
    }
    return out;
  }
  function stepRibbons(rs, dt, keep) {
    const n = Math.max(1, Math.round(dt * 600));
    for (const R of rs) {
      for (let i = 0; i < n; i++) lorenz(R.q, 0.0045);
      R.pts.push([R.q[0], R.q[1], R.q[2]]);
      if (R.pts.length > (keep || 70)) R.pts.shift();
      R.hue += dt * 90;
    }
  }
  /** draw the ribbons around (cx, cy): sc = pixels per unit, ang = turn about the vertical */
  function drawRibbons(ctx, rs, cx, cy, sc, ang, alpha, w, glow) {
    const c = Math.cos(ang), s = Math.sin(ang);
    ctx.lineCap = 'round';
    for (const R of rs) {
      const P2 = R.pts, n = P2.length;
      for (let i = 1; i < n; i++) {
        const a = P2[i - 1], b = P2[i];
        const ax = cx + (a[0] * c + a[1] * s) * sc, ay = cy - (a[2] - 25) * sc;
        const bx = cx + (b[0] * c + b[1] * s) * sc, by = cy - (b[2] - 25) * sc;
        ctx.globalAlpha = alpha * (i / n);
        ctx.strokeStyle = hsl(R.hue + i * 4, 62);
        ctx.lineWidth = (w || 2.2) * (0.4 + 0.6 * i / n);
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        if (glow) { ctx.globalAlpha = alpha * (i / n) * 0.25; ctx.lineWidth = (w || 2.2) * 3.2; ctx.stroke(); }
      }
      if (n) { const b = P2[n - 1]; ctx.globalAlpha = alpha; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx + (b[0] * c + b[1] * s) * sc, cy - (b[2] - 25) * sc, (w || 2.2) * 1.2, 0, TAU); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }

  // ---------------- seeing the world inside out ----------------
  /** redraw what's already on the canvas inside a polygon (world coords), through a filter */
  function invertClip(ctx, pts, filter) {
    if (!ctx.getTransform || !pts.length) return;
    const M = ctx.getTransform();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const q = M.transformPoint({ x: pts[i][0], y: pts[i][1] });
      if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y);
    }
    ctx.closePath(); ctx.clip();
    ctx.filter = filter || 'invert(1)';
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.restore();
  }
  let BUF = null;
  /** a copy of the canvas as it is right now */
  function snapshot(ctx) {
    const cv = ctx.canvas;
    if (!BUF) BUF = document.createElement('canvas');
    if (BUF.width !== cv.width || BUF.height !== cv.height) { BUF.width = cv.width; BUF.height = cv.height; }
    const b = BUF.getContext('2d');
    b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, BUF.width, BUF.height);
    b.drawImage(cv, 0, 0);
    return BUF;
  }
  /** fold the screen into a six-way kaleidoscope around world point (x, y). k: 0..1 strength */
  function kaleido(ctx, x, y, k, spin, src, hue) {
    if (k <= 0.01 || !ctx.getTransform) return;
    const M = ctx.getTransform(), c = M.transformPoint({ x, y });
    const buf = snapshot(ctx), cv = ctx.canvas, R = Math.hypot(cv.width, cv.height);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = k;
    if (hue) ctx.filter = 'hue-rotate(' + Math.round(hue) + 'deg) saturate(1.5)';
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(i * TAU / 6 + spin);
      if (i % 2) ctx.scale(1, -1);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, -TAU / 12 - 0.01, TAU / 12 + 0.01); ctx.closePath(); ctx.clip();
      ctx.rotate(-src);
      ctx.drawImage(buf, -c.x, -c.y);
      ctx.restore();
    }
    // colour the wedges (even a grey stage turns to stained glass) and mark the mirror seams
    ctx.filter = 'none';
    for (let i = 0; i < 6; i++) {
      const a0 = i * TAU / 6 + spin - TAU / 12, a1 = a0 + TAU / 6;
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.arc(c.x, c.y, R, a0, a1); ctx.closePath();
      ctx.globalCompositeOperation = 'color';
      ctx.globalAlpha = k * 0.55;
      ctx.fillStyle = hsl((hue || 0) + i * 60, 55);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = k * 0.6;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.cos(a0) * R, c.y + Math.sin(a0) * R); ctx.stroke();
    }
    ctx.restore();
  }
  /** a jagged vertical rip, centre (x, y), height h, half-width w (points for a polygon) */
  function ripPts(x, y, h, w, seed, t) {
    const L = [], Rr = [], n = 9;
    for (let i = 0; i <= n; i++) {
      const u = i / n, yy = y - h / 2 + u * h, taper = Math.sin(u * Math.PI);
      const j = Math.sin(seed + i * 2.3 + t * 7) * 0.35 + (i % 2 ? 0.3 : -0.3);
      L.push([x - w * taper * (0.7 + j * 0.5) + j * 8, yy]);
      Rr.push([x + w * taper * (0.7 - j * 0.5) + j * 8, yy]);
    }
    return L.concat(Rr.reverse());
  }

  // ---------------- his state ----------------
  function ed(f) {
    if (!f.ent) f.ent = { meter: 0, unravel: 0, hist: [], anchor: null, q: [], rolls: 0 };
    return f.ent;
  }
  function addMeter(f, n) {
    const E = ed(f);
    if (E.unravel > 0 || !f.m || f.m.phase !== 'fight') return;
    E.meter = Math.min(100, E.meter + n);
    if (E.meter >= 100) unravel(f);
  }
  function unravel(f) {
    const E = ed(f), m = f.m;
    E.unravel = 6; E.meter = 100;
    say(f.x, f.y - 210, 'UNRAVEL!', '#ffffff', 40);
    m.flash(VOID_RGB, 0.3); m.cam.shake(8);
    FX.ring(f.x, f.y - 60, { r0: 10, r1: 220, life: 0.4, color: RED, w: 8 });
    FX.ring(f.x, f.y - 60, { r0: 10, r1: 180, life: 0.35, color: CYAN, w: 6 });
    chroma(f.x, f.y - 60, 20, 420);
    Au().play('timestop', 0.5); Au().play('crackle', 0.9);
  }

  // ---------------- entities ----------------
  /** the storm the butterfly brings, a moment after it lands */
  class Storm {
    constructor(f, x, y, dmg) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.x = x; this.y = y; this.dmg = dmg; this.t = 0; this.dead = false; this.hit = false; }
    update(dt, m) {
      this.t += dt;
      if (!this.hit && this.t >= 0.75) {
        this.hit = true;
        if (m.phase === 'fight') {
          const o = this.f.opp, x = o && Math.abs(o.x - this.x) < 160 ? U.lerp(this.x, o.x, 0.6) : this.x;
          this.x = x;
          this.f.hitbox({ attach: null, flip: false, x, y: -90, hw: 70, hh: 100, life: 0.1, dmg: this.dmg, kb: [120, -820], kbDir: U.sign(x - this.f.x) || this.f.facing, launch: true, spin: 8, element: 'chaos', noEcho: true, storm: true });
        }
        Au().play('whoosh', 0.9); Au().play('crackle', 0.6);
        chroma(this.x, -80, 12, 300);
      }
      if (this.t > 1.25) this.dead = true;
    }
    draw(ctx) {
      const t = this.t;
      // a twister of ribbon that winds up, then lets go
      const u = t < 0.75 ? t / 0.75 : Math.max(0, 1 - (t - 0.75) / 0.5);
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < 14; i++) {
        const y = -i * 14, r = (8 + i * 4.5) * u, a = t * 18 + i * 0.7;
        ctx.globalAlpha = u * (0.4 + 0.6 * (i / 14));
        ctx.strokeStyle = hsl(t * 300 + i * 20, 62);
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(this.x + Math.sin(a * 0.3) * 6, y, r, r * 0.28, 0, a, a + 4); ctx.stroke();
      }
      ctx.restore();
    }
  }
  /** TEAR: a rip in the world. Inside it everything is inside out */
  class Tear {
    constructor(f, x, y) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.x = x; this.y = y; this.t = 0; this.life = 1.5; this.dead = false; this.seed = Math.random() * 10; this.tick = 0.3; this.dazed = false; }
    update(dt, m) {
      this.t += dt;
      const f = this.f;
      if (this.t > this.life) { this.dead = true; return; }
      if (m.phase !== 'fight') return;
      if (!this.dazed && this.t > 0.08) {
        this.dazed = true;
        f.hitbox({ attach: null, flip: false, x: this.x, y: this.y, hw: 46, hh: 120, life: 0.1, dmg: 10, kb: [60, -80], daze: 1.0, stun: 0.5, element: 'chaos', noEcho: true });
      }
      this.tick -= dt;
      if (this.tick <= 0 && this.t < this.life - 0.2) {
        this.tick = 0.3;
        f.hitbox({ attach: null, flip: false, x: this.x, y: this.y, hw: 40, hh: 115, life: 0.06, dmg: 3, kb: [0, 0], chip: true, element: 'chaos', noEcho: true });
      }
      // anything thrown through it comes out the other way, and it's his now
      for (const e of m.ents) {
        if (e.kind !== 'proj' || e.dead || e.owner === f || e.torn) continue;
        if (Math.abs(e.x - this.x) < 40 + (e.r || 10) && Math.abs(e.y - this.y) < 120) {
          const was = e.owner;
          e.torn = true; e.owner = f; e.vx = -e.vx; e.vy = -e.vy * 0.5; e.hit = new Map();
          e.homing = 0; e.onUpdate = null; e.onHit = null; e.target = null; e.harmless = false;
          e.dmg = Math.round((e.dmg || 0) * ((was && was.dmgMult) || 1) / KIT);
          e.t = Math.min(e.t, (e.life || 1) * 0.3);
          say(e.x, e.y - 50, 'RETURNED!', '#ffffff', 26);
          chroma(e.x, e.y, 8, 200); Au().play('teleport', 0.6);
        }
      }
      if (Math.random() < dt * 20) FX.add({ type: 'pixel', x: this.x + U.rand(-20, 20), y: this.y + U.rand(-100, 100), vx: U.rand(-160, 160), vy: U.rand(-60, 60), drag: 2, life: 0.35, size: U.rand(3, 7), color: U.pick([RED, CYAN, YEL]), add: false });
    }
    draw(ctx) {
      const t = this.t, open = t < 0.1 ? U.ease.outBack(t / 0.1) : t > this.life - 0.2 ? Math.max(0, (this.life - t) / 0.2) : 1;
      if (open <= 0.01) return;
      const pts = ripPts(this.x, this.y, 250, 34 * open, this.seed, t);
      invertClip(ctx, pts, 'invert(1) hue-rotate(' + Math.round(t * 240) + 'deg)');
      ctx.save();
      ctx.lineJoin = 'round';
      // chromatic edges
      for (const [col, dx] of [[RED, -3], [CYAN, 3]]) {
        ctx.strokeStyle = 'rgba(' + col + ',0.8)'; ctx.lineWidth = 3;
        ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0] + dx, p[1]) : ctx.moveTo(p[0] + dx, p[1]))); ctx.closePath(); ctx.stroke();
      }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
  }
  /** the die: thrown, tumbles, and lands on a face */
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function drawDie(ctx, x, y, s, rot, face, glow) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    if (glow) { ctx.fillStyle = 'rgba(' + VOID_RGB + ',' + 0.3 * glow + ')'; ctx.beginPath(); ctx.arc(0, 0, s * 1.4, 0, TAU); ctx.fill(); }
    // a little depth: the side faces
    ctx.fillStyle = '#cfc9d8'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(-s + s * 0.35, -s - s * 0.35); ctx.lineTo(s + s * 0.35, -s - s * 0.35); ctx.lineTo(s + s * 0.35, s - s * 0.35); ctx.lineTo(s, s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f7f4ef';
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-s, -s, 2 * s, 2 * s, s * 0.25); else ctx.rect(-s, -s, 2 * s, 2 * s); ctx.fill(); ctx.stroke();
    if (face) {
      ctx.fillStyle = face === 1 || face === 6 ? '#e8384f' : INK;
      for (const [px, py] of PIPS[face]) { ctx.beginPath(); ctx.arc(px * s * 0.52, py * s * 0.52, s * (face === 1 ? 0.3 : 0.17), 0, TAU); ctx.fill(); }
    } else {
      ctx.fillStyle = INK; ctx.font = '900 ' + Math.round(s * 1.3) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, s * 0.05);
    }
    ctx.restore();
  }
  class Die {
    constructor(f, x, y, tx, face) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.dead = false;
      this.x = x; this.y = y; this.t = 0; this.face = face; this.shown = 0; this.rot = 0; this.st = 'fly';
      const T = 0.42, g = 2200;
      this.vx = (tx - x) / T; this.vy = (-14 - y - 0.5 * g * T * T) / T; this.g = g;
    }
    update(dt, m) {
      this.t += dt;
      if (this.st === 'fly') {
        this.vy += this.g * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.rot += dt * 14 * Math.sign(this.vx || 1);
        this.x = U.clamp(this.x, 30, m.arena.width - 30);
        if (this.y >= -16) { this.y = -16; this.st = 'tumble'; this.t0 = this.t; this.vx *= 0.25; Au().play('dice', 0.8); FX.dust(this.x, 0, 4); }
        return;
      }
      if (this.st === 'tumble') {
        const u = this.t - this.t0;
        this.x += this.vx * dt; this.vx = U.damp(this.vx, 0, 6, dt);
        this.rot = U.damp(this.rot, Math.round(this.rot / (Math.PI / 2)) * (Math.PI / 2), 12, dt);
        this.y = -16 - Math.abs(Math.sin(u * 16)) * 14 * Math.max(0, 1 - u / 0.4);
        if (u > 0.42) { this.st = 'show'; this.t0 = this.t; this.shown = 1; this.y = -16; rollFace(this.f, this, m); }
        return;
      }
      if (this.t - this.t0 > 0.9) this.dead = true;
    }
    draw(ctx) {
      const u = this.st === 'show' ? this.t - this.t0 : 0;
      const a = u > 0.7 ? Math.max(0, 1 - (u - 0.7) / 0.2) : 1;
      ctx.save(); ctx.globalAlpha = a;
      drawDie(ctx, this.x, this.y, 16 * (1 + (this.st === 'show' ? 0.25 * Math.max(0, 1 - u / 0.15) : 0)), this.rot, this.st === 'show' ? this.face : this.st === 'tumble' ? 1 + (Math.floor(this.t * 20) % 6) : 0, this.st === 'show' ? 1 : 0);
      ctx.restore();
      if (this.st === 'show' && u < 0.6) {
        ctx.save(); ctx.font = '900 22px ' + (SL.UI ? SL.UI.FONT : 'sans-serif'); ctx.textAlign = 'center';
        ctx.fillStyle = this.face === 6 ? '#ffd428' : this.face === 1 ? '#e8384f' : '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.strokeText(String(this.face), this.x, this.y - 30 - u * 30); ctx.fillText(String(this.face), this.x, this.y - 30 - u * 30);
        ctx.restore();
      }
    }
  }
  /** a gravity well the die opens: it drags the foe in, then implodes */
  class Well {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.x = x; this.y = -70; this.t = 0; this.dead = false; this.popped = false; }
    update(dt, m) {
      this.t += dt;
      const o = this.f.opp;
      if (m.phase === 'fight' && o && !this.popped && o.state !== 'ultVictim' && !(o.def && o.def.boss)) {
        const dx = this.x - o.x, d = Math.abs(dx);
        if (d < 420 && d > 10) o.vx += Math.sign(dx) * 1800 * dt * (1 - d / 520);
      }
      if (!this.popped && this.t >= 1.3) {
        this.popped = true;
        if (m.phase === 'fight') this.f.hitbox({ attach: null, flip: false, x: this.x, y: this.y, hw: 90, hh: 90, life: 0.1, dmg: 14, kb: [80, -600], kbDir: 'away', launch: true, float: 1.2, element: 'chaos', noEcho: true });
        FX.ring(this.x, this.y, { r0: 140, r1: 6, life: 0.25, color: VOID_RGB, w: 6 });
        chroma(this.x, this.y, 14, 360); Au().play('boom', 0.6);
      }
      if (this.t > 1.6) this.dead = true;
    }
    draw(ctx) {
      const t = this.t, k = this.popped ? Math.max(0, 1 - (t - 1.3) / 0.3) : Math.min(1, t / 0.2);
      ctx.save();
      ctx.globalAlpha = k;
      for (let i = 0; i < 5; i++) {
        const r = (((1 - ((t * 1.6 + i / 5) % 1)) * 110) + 8);
        ctx.strokeStyle = hsl(260 + i * 25 + t * 200, 60); ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(this.x, this.y, r, r * 0.9, t * 3 + i, 0, TAU * 0.8); ctx.stroke();
      }
      ctx.fillStyle = '#0b0a10'; ctx.beginPath(); ctx.arc(this.x, this.y, 16, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  }
  /** a strike out of the sky, after a warning */
  class Bolt {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.x = x; this.t = 0; this.dead = false; this.hit = false; this.tree = null; }
    update(dt, m) {
      this.t += dt;
      const o = this.f.opp;
      if (this.t < 0.38 && o) this.x = U.damp(this.x, o.x, 6, dt);
      if (!this.hit && this.t >= 0.4) {
        this.hit = true;
        if (m.phase === 'fight') this.f.hitbox({ attach: null, flip: false, x: this.x, y: -200, hw: 46, hh: 200, life: 0.1, dmg: 16, kb: [100, -300], kbDir: 'away', unblockable: true, shock: 1.6, stun: 0.6, element: 'chaos', noEcho: true });
        this.tree = fractalTree(this.x, -760, Math.PI / 2, 760, 5, 0.55, Math.random() * 100);
        m.flash('255,255,255', 0.25); m.cam.shake(8); Au().play('thunder', 0.8); chroma(this.x, -20, 12, 300);
      }
      if (this.t > 0.85) this.dead = true;
    }
    draw(ctx) {
      const t = this.t;
      if (!this.hit) {
        ctx.save();
        ctx.strokeStyle = 'rgba(' + RED + ',' + (0.4 + 0.4 * Math.sin(t * 40)) + ')'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
        ctx.beginPath(); ctx.moveTo(this.x, -700); ctx.lineTo(this.x, 0); ctx.stroke();
        ctx.setLineDash([]); ctx.beginPath(); ctx.ellipse(this.x, 1, 50 - t * 60, 8, 0, 0, TAU); ctx.stroke();
        ctx.restore();
        return;
      }
      drawTree(ctx, this.tree, 1, Math.max(0, 1 - (t - 0.4) / 0.45), t * 300);
    }
  }

  // ---------------- fractals ----------------
  /** a branching tree: segments [x0, y0, x1, y1, depth] */
  function fractalTree(x, y, ang, len, depth, spread, seed) {
    const out = [];
    let r = seed || 1;
    const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    (function br(x0, y0, a, L, d) {
      const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L;
      out.push([x0, y0, x1, y1, depth - d]);
      if (d <= 0) return;
      const n = rnd() < 0.3 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const da = (i - (n - 1) / 2) * spread * (0.7 + rnd() * 0.6);
        br(x1, y1, a + da, L * (0.55 + rnd() * 0.2), d - 1);
      }
    })(x, y, ang, len / 2.2, depth);
    return out;
  }
  /** draw a tree grown to `grow` (0..1 by depth), alpha a, hue h */
  function drawTree(ctx, tree, grow, a, h) {
    if (!tree || a <= 0.01) return;
    const maxD = tree.reduce((m, s) => Math.max(m, s[4]), 0) + 1;
    ctx.save();
    ctx.lineCap = 'round';
    for (const pass of [0, 1]) {
      for (const s of tree) {
        const g = U.clamp(grow * maxD - s[4], 0, 1);
        if (g <= 0) continue;
        const x1 = U.lerp(s[0], s[2], g), y1 = U.lerp(s[1], s[3], g);
        ctx.globalAlpha = a * (pass ? 1 : 0.35);
        ctx.strokeStyle = pass ? (s[4] < 2 ? '#ffffff' : hsl(h + s[4] * 40, 66)) : hsl(h + s[4] * 40, 55);
        ctx.lineWidth = (pass ? 1 : 3.2) * Math.max(1, 5 - s[4]);
        ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(x1, y1); ctx.stroke();
      }
    }
    ctx.restore();
  }
  class Fractal {
    constructor(f, d) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.d = d; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 0.9) this.dead = true; }
    draw(ctx) {
      const d = this.d, t = this.t;
      drawTree(ctx, d.tree, U.clamp(t / 0.32, 0, 1), t < 0.45 ? 1 : Math.max(0, 1 - (t - 0.45) / 0.45), d.hue + t * 200);
    }
  }
  /** the anchor REWIND will snap back to: a clock running backwards */
  class Anchor {
    constructor(f, E) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.E = E; this.A = E.anchor; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.E.anchor !== this.A) this.dead = true; }
    draw(ctx) {
      const A = this.A, t = this.t, x = A.x, y = A.y - 70;
      const k = Math.min(1, t / 0.15), left = A.t / A.dur;
      ctx.save();
      ctx.globalAlpha = 0.85 * k;
      // a ghost of him where he stood
      if (A.J) SL.drawSil(ctx, A.J, 'rgba(' + VOID_RGB + ',1)', 5, 0.25 * k, false);
      ctx.globalAlpha = 0.85 * k;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y - 90, 22, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(' + VOID_RGB + ',1)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x, y - 90, 22, -Math.PI / 2, -Math.PI / 2 - TAU * left, true); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
      const ha = -t * 9;
      ctx.beginPath(); ctx.moveTo(x, y - 90); ctx.lineTo(x + Math.cos(ha) * 15, y - 90 + Math.sin(ha) * 15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 90); ctx.lineTo(x + Math.cos(ha / 12) * 10, y - 90 + Math.sin(ha / 12) * 10); ctx.stroke();
      ctx.restore();
    }
  }
  /** copy a puppet's joints (for ghosts and anchors) */
  function copyJ(J) {
    const o = { s: J.s, facing: J.facing };
    for (const n of ['neck', 'hip', 'sh', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'head', 'tip']) o[n] = { x: J[n].x, y: J[n].y };
    return o;
  }

  // ---------------- the dice ----------------
  function rollFace(f, die, m) {
    const E = ed(f), face = die.face, o = f.opp;
    if (!o || m.phase !== 'fight') return;
    const x = die.x;
    E.rolls++;
    if (face === 1) {
      // snake eyes: it bites him, but the noise loves it
      f.hp = Math.max(1, f.hp - Math.round(f.maxHp * 0.035));
      f.pup.flash = 0.1;
      say(x, -120, 'SNAKE EYES...', '#e8384f', 28);
      addMeter(f, 40);
      Au().play('hiss', 0.7);
    } else if (face === 2) {
      m.addEnt(new Well(f, x));
      say(x, -150, 'GRAVITY', '#c9a6ff', 28);
      Au().play('whirr', 0.8);
    } else if (face === 3) {
      say(x, -150, 'THREE', '#ffffff', 28);
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i - 1) * 0.7;
        f.proj({
          x, y: -40, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, r: 11, life: 2.0, dmg: 7, kb: [160, -120], stun: 0.3, homing: 6, target: o, groundDie: false, element: 'chaos', hue: i * 120,
          render(ctx, p) {
            ctx.fillStyle = hsl(p.hue + p.t * 400, 62); ctx.strokeStyle = INK; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(p.x, p.y - 10); ctx.lineTo(p.x + 7, p.y); ctx.lineTo(p.x, p.y + 10); ctx.lineTo(p.x - 7, p.y); ctx.closePath(); ctx.fill(); ctx.stroke();
          },
          onUpdate(p, dt2) { if (Math.random() < dt2 * 30) FX.add({ type: 'pixel', x: p.x, y: p.y, life: 0.25, size: 4, color: [RED, CYAN, YEL][Math.floor(Math.random() * 3)], add: false }); },
        });
      }
      Au().play('laser', 0.5);
    } else if (face === 4) {
      // swap places
      if (!(o.def && o.def.boss) && o.state !== 'ultVictim') {
        const fx = f.x, fy = f.y;
        chroma(f.x, f.y - 60, 10, 220); chroma(o.x, o.y - 60, 10, 220);
        f.x = o.x; f.y = o.y; o.x = fx; o.y = fy;
        f.face(); o.facing = -f.facing;
        o.takeHit({ dmg: 4, kb: [0, 0], stun: 0.7, daze: 0.7, unblockable: true, force: true, element: 'chaos', clash: false }, f, o.x, o.y - 60);
        say(f.x, -180, 'SWAP!', '#ffffff', 30);
        Au().play('teleport', 0.9);
      } else { say(x, -150, 'SWAP?', '#ffffff', 26); }
    } else if (face === 5) {
      m.addEnt(new Bolt(f, o.x));
      say(x, -150, 'STRIKE', YEL_HEX, 28);
    } else {
      // JACKPOT: a fractal goes off around the die
      say(x, -170, 'JACKPOT!', '#ffd428', 38);
      f.hitbox({ attach: null, flip: false, x, y: -90, hw: 170, hh: 110, life: 0.1, dmg: 20, kb: [380, -760], kbDir: 'away', launch: true, heavy: true, element: 'chaos', noEcho: true });
      const d = { tree: null, hue: Math.random() * 360 };
      d.tree = [];
      for (let i = 0; i < 6; i++) d.tree = d.tree.concat(fractalTree(x, -16, -Math.PI / 2 + (i - 2.5) * 0.45, 330, 4, 0.6, i * 13 + 7));
      m.addEnt(new Fractal(f, d));
      m.flash('255,214,40', 0.25); m.cam.shake(8);
      Au().play('jackpot', 0.8); Au().play('boom', 0.6);
      if (ed(f).unravel <= 0) addMeter(f, 20);
    }
  }
  const YEL_HEX = '#ffd428';
  const UTMP = new Array(14).fill(0);

  // ---------------- art ----------------
  function inHead(ctx, J) { ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y); }
  /** the attractor ribbons orbit him (kept on the puppet, so they run on menus too) */
  function ribbons(pup) {
    const fx = pup.fx;
    if (!fx.rib) { fx.rib = newRibbons(2); fx.ribT = pup.t || 0; }
    const dt = U.clamp((pup.t || 0) - fx.ribT, 0, 0.05);
    fx.ribT = pup.t || 0;
    if (dt > 0) stepRibbons(fx.rib, dt, 60);
    return fx.rib;
  }
  /** behind him: his red and cyan echoes, and the ribbons */
  function back(ctx, pup, J, alpha) {
    const s = J.s, t = pup.t || 0, w = pup.style.width + 1;
    const jit = Math.sin(t * 37) > 0.85 ? 4 : 1.6;
    ctx.save();
    ctx.translate(-jit * s, 0); SL.drawSil(ctx, J, 'rgb(' + RED + ')', w, alpha * 0.7, false);
    ctx.translate(2 * jit * s, 0); SL.drawSil(ctx, J, 'rgb(' + CYAN + ')', w, alpha * 0.7, false);
    ctx.restore();
    const rs = ribbons(pup), cx = (J.neck.x + J.hip.x) / 2, cy = (J.neck.y + J.hip.y) / 2;
    ctx.save();
    drawRibbons(ctx, rs, cx, cy, 2.1 * s, t * 0.8, alpha * 0.85, 2.2 * s);
    ctx.restore();
  }
  /** his head: a cracked white shell round a spinning void, and two eyes that can't settle */
  function hair(ctx, pup, J, alpha) {
    if (pup.flash > 0) return;
    const s = J.s, R = SL.SK.head * s, t = pup.t || 0;
    ctx.save(); ctx.globalAlpha = alpha; inHead(ctx, J);
    ctx.fillStyle = '#0b0a10'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R - 0.5 * s, 0, TAU); ctx.clip();
    // the void: a spiral that never stops turning
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 3; arm++) {
      ctx.strokeStyle = hsl(t * 120 + arm * 120, 60); ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) { const u = i / 24, a = -t * 5 + arm * TAU / 3 + u * 5, r = u * R; if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.moveTo(0, 0); }
      ctx.stroke();
    }
    ctx.restore();
    // the shell: three plates with cracks between
    ctx.strokeStyle = SHELL; ctx.lineWidth = 3.2 * s;
    for (let i = 0; i < 3; i++) {
      const a0 = i * TAU / 3 + 0.35 + Math.sin(t * 1.3 + i) * 0.05;
      ctx.beginPath(); ctx.arc(0, 0, R - 1.4 * s, a0, a0 + TAU / 3 - 0.55); ctx.stroke();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.1 * s;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
    // eyes: two white points that jump about
    const j = Math.floor(t * 3.3);
    const ex = 3.5 + (j % 3) * 0.8, ey = 1.5 + ((j * 7) % 3) * 0.6;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex * s, ey * s, 1.5 * s, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc((ex - 4.5) * s, (ey + ((j % 2) ? 0.8 : -0.6)) * s, 1.1 * s, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** now and then a slice of him slips sideways */
  function front(ctx, pup, J, alpha) {
    const t = pup.t || 0, s = J.s;
    const g = Math.sin(t * 13.1) + Math.sin(t * 7.7);
    if (g < 1.55 && !pup.fx.unravel) return;
    const y0 = J.head.y + ((Math.floor(t * 23) * 37) % 90) * s, h = (8 + (Math.floor(t * 17) % 3) * 6) * s;
    const dx = (Math.floor(t * 29) % 2 ? 1 : -1) * (5 + (Math.floor(t * 31) % 3) * 3) * s;
    ctx.save();
    ctx.beginPath(); ctx.rect(J.hip.x - 120 * s, y0, 240 * s, h); ctx.clip();
    ctx.translate(dx, 0);
    SL.drawSil(ctx, J, pup.style.color, pup.style.width + 2.6, alpha, false);
    SL.drawSil(ctx, J, 'rgb(' + (dx > 0 ? CYAN : RED) + ')', pup.style.width, alpha * 0.8, false);
    ctx.restore();
  }
  /** over the fight: his ENTROPY meter as a ring round his feet, and the UNRAVEL copies */
  function overlay(ctx, f) {
    if (!f.m || f.state === 'ko' || (f.kv && f.kv.hide)) return;
    const E = ed(f), t = f.m.t || 0;
    ctx.save();
    if (E.unravel > 0 && E.hist.length > 8) {
      ctx.globalCompositeOperation = 'lighter';
      const cols = [RED, CYAN, YEL];
      for (let i = 0; i < 3; i++) {
        const H = E.hist[Math.min(E.hist.length - 1, 3 + i * 3)];
        if (H) SL.drawSil(ctx, H, 'rgb(' + cols[i] + ')', 5, 0.35, false);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // the meter
    const x = f.x, y = f.y - 2, k = E.unravel > 0 ? E.unravel / 6 : E.meter / 100;
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(28,27,31,0.35)';
    ctx.beginPath(); ctx.ellipse(x, y, 44, 9, 0, 0, TAU); ctx.stroke();
    if (k > 0.01) {
      const segs = 24, n = Math.max(1, Math.round(segs * k));
      for (let i = 0; i < n; i++) {
        const a0 = Math.PI / 2 + (i / segs) * TAU, a1 = Math.PI / 2 + ((i + 0.8) / segs) * TAU;
        ctx.strokeStyle = E.unravel > 0 ? hsl(t * 400 + i * 15, 62) : hsl(260 + i * 4, 62 + (E.meter > 80 ? Math.sin(t * 20) * 10 : 0));
        ctx.beginPath(); ctx.ellipse(x, y, 44, 9, 0, a0, a1); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---------------- icons ----------------
  const ICON = {
    butterfly: (ctx, s) => { ctx.beginPath(); ctx.ellipse(-0.2 * s, -0.14 * s, 0.22 * s, 0.17 * s, -0.5, 0, TAU); ctx.ellipse(0.2 * s, -0.14 * s, 0.22 * s, 0.17 * s, 0.5, 0, TAU); ctx.ellipse(-0.15 * s, 0.2 * s, 0.14 * s, 0.12 * s, 0.4, 0, TAU); ctx.ellipse(0.15 * s, 0.2 * s, 0.14 * s, 0.12 * s, -0.4, 0, TAU); ctx.fill(); ctx.fillRect(-0.03 * s, -0.3 * s, 0.06 * s, 0.6 * s); },
    tear: (ctx, s) => { ctx.beginPath(); ctx.moveTo(0, -0.46 * s); ctx.lineTo(0.12 * s, -0.2 * s); ctx.lineTo(-0.04 * s, 0); ctx.lineTo(0.14 * s, 0.2 * s); ctx.lineTo(0, 0.46 * s); ctx.lineTo(-0.12 * s, 0.18 * s); ctx.lineTo(0.03 * s, 0); ctx.lineTo(-0.13 * s, -0.22 * s); ctx.closePath(); ctx.fill(); },
    dice: (ctx, s) => { ctx.fillRect(-0.36 * s, -0.36 * s, 0.72 * s, 0.72 * s); ctx.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[-0.18, -0.18], [0, 0], [0.18, 0.18]]) { ctx.beginPath(); ctx.arc(x * s, y * s, 0.08 * s, 0, TAU); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; },
    fractal: (ctx, s) => { ctx.lineWidth = 0.07 * s; ctx.lineCap = 'round'; const t = fractalTree(0, 0.45 * s, -Math.PI / 2, 1.1 * s, 3, 0.7, 5); ctx.beginPath(); for (const g of t) { ctx.moveTo(g[0], g[1]); ctx.lineTo(g[2], g[3]); } ctx.stroke(); },
    rewind: (ctx, s) => { for (const ox of [-0.22, 0.12]) { ctx.beginPath(); ctx.moveTo((ox + 0.2) * s, -0.3 * s); ctx.lineTo((ox - 0.15) * s, 0); ctx.lineTo((ox + 0.2) * s, 0.3 * s); ctx.closePath(); ctx.fill(); } },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'butterfly', name: 'Butterfly', cd: 5,
      desc: 'Lets a butterfly of light go. It flutters after the foe on no straight line at all, and the longer it flies the harder it hits. Where it lands, a little twister winds up and goes off a moment later: the butterfly effect.',
      icon: ICON.butterfly,
      ai: { range: [200, 900], w: 0.9, poke: true },
      start(f) { f.vx *= 0.3; f.face(); addMeter(f, 10); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.12 ? K.flick : K.flick2, t < 0.12 ? 26 : 50);
        if (f.at(0.12)) {
          const J = f.pup.J, o = f.opp;
          f.proj({
            x: J.hF.x, y: J.hF.y, vx: f.facing * 260, vy: -160, r: 16, life: 3.4, dmg: 6, kb: [200, -200], stun: 0.4, groundDie: false, clashable: true, element: 'chaos', hue: Math.random() * 360, seed: Math.random() * 10, flap: 0,
            onUpdate(p, dt2, mm) {
              const tg = f.opp;
              p.flap += dt2 * 22;
              // a drunken path toward them
              const tx = tg ? tg.x : p.x + f.facing * 200, ty = tg ? tg.y - 80 : -120;
              const want = Math.atan2(ty - p.y, tx - p.x) + Math.sin(p.t * 5 + p.seed) * 1.1 + Math.sin(p.t * 11.3 + p.seed * 2) * 0.5;
              const sp = 300 + p.t * 70;
              p.vx = U.damp(p.vx, Math.cos(want) * sp, 4, dt2); p.vy = U.damp(p.vy, Math.sin(want) * sp, 4, dt2);
              if (p.y > -30) p.vy = Math.min(p.vy, -100);
              p.dmg = Math.min(20, 6 + p.t * 6);
              p.r = 16 + Math.min(10, p.t * 4);
              if (Math.random() < dt2 * 30) FX.add({ type: 'glow', x: p.x, y: p.y, vy: 20, life: 0.4, size: 8, size1: 1, color: Math.random() < 0.5 ? RED : CYAN });
            },
            render(ctx, p) {
              const k = 1 + Math.min(0.8, p.t * 0.3), w = Math.abs(Math.sin(p.flap)) * 0.8 + 0.2, dir = Math.sign(p.vx || 1);
              ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k);
              ctx.fillStyle = 'rgba(' + VOID_RGB + ',0.25)'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.fill();
              ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
              for (const sd of [-1, 1]) {
                ctx.save(); ctx.scale(sd * w, 1);
                ctx.fillStyle = hsl(p.hue + p.t * 160, 62);
                ctx.beginPath(); ctx.ellipse(8, -6, 9, 7, -0.5, 0, TAU); ctx.fill(); ctx.stroke();
                ctx.fillStyle = hsl(p.hue + 60 + p.t * 160, 66);
                ctx.beginPath(); ctx.ellipse(6, 6, 6, 5, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
                ctx.restore();
              }
              ctx.fillStyle = INK; ctx.fillRect(-1.2, -9, 2.4, 18);
              ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(dir * 4, -14); ctx.moveTo(0, -9); ctx.lineTo(dir * -1, -15); ctx.stroke();
              ctx.restore();
            },
            onHit(p, o2, res, mm) {
              mm.addEnt(new Storm(f, o2.x, o2.y, Math.round(6 + Math.min(10, p.t * 4))));
              say(o2.x, o2.y - 170, p.t > 1.5 ? 'BUTTERFLY EFFECT!' : 'FLUTTER', '#ffffff', p.t > 1.5 ? 30 : 24);
              addMeter(f, 6);
            },
            onDie(p, mm, why) { if (why !== 'hit') chroma(p.x, p.y, 6, 140); },
          });
          Au().play('flap', 0.7); Au().play('tinkle', 0.4);
        }
        return t >= 0.36;
      },
    },
    {
      id: 'tear', name: 'Tear', cd: 6,
      desc: 'Rips a hole in the world just ahead of him. Inside it everything is inside out. Whoever touches it is dazed, and anything thrown through it comes straight back out, his now.',
      icon: ICON.tear,
      ai: { range: [80, 380], w: 0.85 },
      start(f) { f.vx *= 0.2; f.face(); addMeter(f, 10); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(t < 0.14 ? K.rip0 : K.rip1, t < 0.14 ? 26 : 60);
        if (f.at(0.15)) {
          const x = U.clamp(f.x + f.facing * 200, 60, m.arena.width - 60);
          m.addEnt(new Tear(f, x, Math.min(f.y, 0) - 125));
          Au().play('slice', 0.9); Au().play('crackle', 0.6);
          m.cam.shake(5);
        }
        return t >= 0.42;
      },
    },
    {
      id: 'dice', name: 'Roll the Dice', cd: 5,
      desc: 'Throws a die at the foe. Whatever it lands on happens: 1 bites HIM (but fills his ENTROPY), 2 a gravity well, 3 three homing sparks, 4 he swaps places with the foe, 5 a strike from the sky, 6 JACKPOT. While he UNRAVELS it always comes up six.',
      icon: ICON.dice,
      ai: { range: [150, 700], w: 0.95 },
      start(f) { f.vx *= 0.2; f.face(); addMeter(f, 12); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.14 ? K.toss0 : K.toss1, t < 0.14 ? 24 : 40);
        if (f.at(0.14)) {
          const o = f.opp, J = f.pup.J, E = ed(f);
          const tx = U.clamp(o ? o.x - f.facing * 50 : f.x + f.facing * 320, 40, m.arena.width - 40);
          const face = E.unravel > 0 ? 6 : 1 + Math.floor(Math.random() * 6);
          m.addEnt(new Die(f, J.hF.x, J.hF.y, tx, face));
          Au().play('throw', 0.6);
        }
        return t >= 0.36;
      },
    },
    {
      id: 'fractal', name: 'Fractal', cd: 7,
      desc: 'Points, and a tree of light grows out of his hand toward the foe, splitting and splitting again. It hits three times as it grows (the last one sends them up) and breaks a guard.',
      icon: ICON.fractal,
      ai: { range: [60, 420], w: 0.9 },
      start(f) { f.vx *= 0.2; f.face(); addMeter(f, 10); },
      update(f, t, dt, m) {
        const d = f.d;
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(t < 0.12 ? K.flick : K.reach, t < 0.12 ? 26 : 50);
        if (f.at(0.12)) {
          const J = f.pup.J, o = f.opp;
          const tc = o ? (o.center ? o.center() : { x: o.x, y: o.y - 70 }) : { x: f.x + f.facing * 300, y: f.y - 70 };
          let a = Math.atan2(tc.y - J.hF.y, tc.x - J.hF.x);
          // keep it pointing roughly the way he faces
          if (f.facing > 0) a = U.clamp(a, -0.8, 0.8); else a = a > 0 ? U.clamp(a, Math.PI - 0.8, Math.PI) : U.clamp(a, -Math.PI, -Math.PI + 0.8);
          d.a = a; d.x0 = J.hF.x; d.y0 = J.hF.y;
          d.tree = fractalTree(d.x0, d.y0, a, 520, 5, 0.5, Math.random() * 1000);
          d.hue = Math.random() * 360;
          m.addEnt(new Fractal(f, d));
          Au().play('laser', 0.5); Au().play('crackle', 0.7);
        }
        // three hits, further out each time
        for (let i = 0; i < 3; i++) {
          if (!f.at(0.18 + i * 0.09)) continue;
          const L = 110 + i * 110, x = d.x0 + Math.cos(d.a) * L, y = d.y0 + Math.sin(d.a) * L, last = i === 2;
          f.hitbox({ attach: null, flip: false, x, y, hw: 58 + i * 18, hh: 50 + i * 16, life: 0.07, dmg: last ? 12 : 6, kb: last ? [260, -720] : [120, -80], kbDir: f.facing, launch: last, guardBreak: last, stun: 0.32, element: 'chaos' });
        }
        return t >= 0.52;
      },
    },
    {
      id: 'rewind', name: 'Rewind', cd: 10,
      desc: 'Drops an anchor where he stands. Two and a half seconds later he snaps back to it, out of whatever was happening to him, and gets back half of the health he lost in between. Get hit on purpose, if you dare.',
      icon: ICON.rewind,
      ai: { range: [0, 600], w: 0.6 },
      start(f, m) {
        f.vx *= 0.3;
        const E = ed(f);
        E.anchor = { x: f.x, y: f.y, hp: f.hp, t: 2.5, dur: 2.5, J: copyJ(f.pup.J), trail: [] };
        m.addEnt(new Anchor(f, E));
        addMeter(f, 8);
        Au().play('tick', 0.8); Au().play('timestop', 0.3);
        say(f.x, f.y - 190, 'REMEMBER THIS', '#c9a6ff', 22);
      },
      update(f, t, dt) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(K.anchor, 30);
        return t >= 0.28;
      },
    },
  ];

  /** REWIND fires: back to the anchor, out of trouble, half the lost health back */
  function snapBack(f, m) {
    const E = ed(f), A = E.anchor;
    E.anchor = null;
    if (!A || f.hp <= 0 || f.state === 'ko' || f.state === 'ult' || f.state === 'ultVictim' || m.phase !== 'fight' || m.cine) return;
    const x0 = f.x, y0 = f.y;
    // the way back, as a smear of copies
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      FX.add({ type: 'glow', x: U.lerp(x0, A.x, u), y: U.lerp(y0, A.y, u) - 60, size: 40, size1: 10, life: 0.35, color: i % 2 ? RED : CYAN });
    }
    if (f.state !== 'ability') f.interrupt();
    f.x = A.x; f.y = A.y; f.vx = 0; f.vy = 0;
    if (f.state !== 'ability') { f.setState(f.y < -2 ? 'air' : 'idle', true); f.stun = 0; }
    f.inv = Math.max(f.inv, 0.35);
    const back = A.hp > f.hp ? Math.round((A.hp - f.hp) * 0.5) : 0;
    if (back > 0) { f.hp = Math.min(f.maxHp, f.hp + back); say(f.x, f.y - 200, 'REWIND +' + back, '#c9a6ff', 28); }
    else say(f.x, f.y - 200, 'REWIND', '#c9a6ff', 26);
    chroma(f.x, f.y - 60, 14, 300);
    m.flash(VOID_RGB, 0.15);
    Au().play('timeresume', 0.6); Au().play('teleport', 0.6);
  }

  // ---------------- ultimate: STRANGE ATTRACTOR ----------------
  class Attractor {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.dead = false; this.fade = 0; }
    update(dt, m) { if (m.cine !== this.c) { this.fade += dt; if (this.fade > 0.4) this.dead = true; } }
    draw(ctx, m) {
      const d = this.c.d;
      if (!d) return;
      const fa = Math.max(0, 1 - this.fade / 0.4);
      const kal = d.kal * fa;
      if (kal > 0.01) {
        kaleido(ctx, d.cx, d.cy, kal, d.spin, d.src, d.hue);
        // the two of them stay in the middle of it, solid
        if (kal > 0.2) { const c = this.c; if (c.o && c.o.draw && !(c.o.def && c.o.def.boss)) c.o.draw(ctx); if (c.f && c.f.draw) c.f.draw(ctx); }
      }
      ctx.save();
      if (d.rib && d.ra > 0) drawRibbons(ctx, d.rib, d.cx, d.cy + 20, d.rs, d.spin * 2, d.ra * fa, 4.5, true);
      if (d.tree) drawTree(ctx, d.tree, 1, d.ta * fa, d.hue);
      ctx.restore();
    }
  }
  const ultimate = {
    name: 'Strange Attractor',
    kanji: '混沌',
    desc: 'He folds the world into a kaleidoscope around the foe and lets the attractor loose: ribbons of pure chaos whip round and round them, faster and tighter, until everything collapses into a single point... and goes off. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.ellipse(-0.2 * s, 0, 0.2 * s, 0.32 * s, 0.3, 0, TAU); ctx.ellipse(0.2 * s, 0, 0.2 * s, 0.32 * s, -0.3, 0, TAU); ctx.stroke(); },
    start(c, m) {
      const f = c.f, o = c.o, W2 = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const ox = U.clamp(o.x, 380, W2 - 380);
      c.d = { dir, ox, cx: ox, cy: -150, kal: 0, spin: 0, src: 0, hue: 0, rib: newRibbons(4), ra: 0, rs: 7, tree: null, ta: 0 };
      c.d.rib.forEach((R, i) => { R.hue = i * 90; });
      m.addEnt(new Attractor(c));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, boss = o.def && o.def.boss;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      m.gradeT.dark = 0.5;
      o.facing = -dir;
      o.x = U.damp(o.x, d.ox, 6, dt);
      d.spin += dt * (0.3 + t * 0.5); d.src += dt * 0.2; d.hue = t * 60;
      stepRibbons(d.rib, dt * (1 + t * 0.6), 110);
      d.cx = o.x; d.cy = boss ? -170 : o.y - 70;
      // ---- he folds the world ----
      if (t < 0.7) {
        f.x = U.damp(f.x, d.ox - dir * 360, 6, dt); f.facing = dir; f.y = 0;
        f.pose(t < 0.3 ? K.charge : K.cutin, 18);
        o.pup.set(PO.hurt, 20);
        d.kal = U.ease.inOut(U.clamp((t - 0.2) / 0.45, 0, 1)) * 0.85;
        d.ra = U.clamp((t - 0.3) / 0.3, 0, 1);
        if (cross(0.2)) { Au().play('timestop', 0.8); m.flash(VOID_RGB, 0.3); say(f.x, -230, 'Let\'s see what you\'re made of.', '#ffffff', 24); }
        m.focus = { x: (f.x + o.x) / 2, y: -170, z: 0.8, k: 4 };
        return false;
      }
      // ---- the ribbons whip round them, faster and tighter ----
      if (t < 2.7) {
        f.pose(K.float, 14); f.y = U.damp(f.y, -40, 4, dt);
        if (!boss) {
          o.y = U.damp(o.y, -120, 4, dt);
          const P0 = SL.copyPose(UTMP, PO.launched); P0[10] = t * (3 + t * 2);
          o.pup.set(P0, 30);
        }
        d.rs = U.lerp(7.5, 4, U.clamp((t - 0.7) / 2, 0, 1));
        for (const x of [0.9, 1.25, 1.6, 1.95, 2.3]) {
          if (!cross(x)) continue;
          m.ultHit(c, 13, { stop: 0.04, shake: 6, sfx: 'crackle', power: 0.6 });
          const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
          chroma(c0.x, c0.y, 10, 320);
          if (!boss) { o.kv = { own: 'entU', sil: U.pick(['rgb(' + RED + ')', 'rgb(' + CYAN + ')', 'rgb(' + YEL + ')']), silA: 0.6 }; }
        }
        if (!boss && o.kv && o.kv.own === 'entU' && Math.random() < dt * 6) o.kv = null;
        m.focus = { x: o.x, y: -190, z: 0.85, k: 4 };
        return false;
      }
      // ---- everything collapses into one point ----
      if (t < 3.3) {
        const u = U.clamp((t - 2.7) / 0.5, 0, 1);
        d.rs = U.lerp(4, 0.2, U.ease.in(u));
        d.kal = 0.85 * (1 - u * 0.5);
        if (!boss) {
          const k = 1 - 0.94 * U.ease.in(u);
          o.kv = { own: 'entU', sx: k, sy: k, cx: o.x, cy: o.y - 60, sil: '#0b0a10', silA: u };
        }
        if (cross(2.7)) { Au().play('charge', 1); Au().play('whirr', 0.8); }
        f.pose(K.reach, 20);
        m.focus = { x: o.x, y: -170, z: 1.0 + u * 0.3, k: 4 };
        return false;
      }
      // ---- and goes off ----
      if (d.done === undefined) {
        d.done = t;
        if (!boss) o.kv = null;
        d.ra = 0; d.kal = 0.7;
        const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
        d.tree = [];
        for (let i = 0; i < 8; i++) d.tree = d.tree.concat(fractalTree(c0.x, c0.y, i * TAU / 8, 520, 4, 0.6, i * 31 + 3));
        d.ta = 1;
        chroma(c0.x, c0.y, 40, 700);
        FX.ring(c0.x, c0.y, { r0: 10, r1: 380, life: 0.5, color: RED, w: 12 });
        FX.ring(c0.x, c0.y, { r0: 10, r1: 320, life: 0.45, color: CYAN, w: 9 });
        m.flash('255,255,255', 0.7);
        say(c0.x, c0.y - 70, 'CHAOS!', '#ffffff', 52);
        m.ultFinish(c, 104, dir * 760, -900);
        return false;
      }
      const u = t - d.done;
      d.kal = Math.max(0, 0.7 - u * 1.6);
      d.ta = Math.max(0, 1 - u / 0.6);
      f.y = U.damp(f.y, 0, 8, dt);
      f.pose(u < 0.3 ? K.reach : K.shrug, 12);
      return u > 0.7;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 110, trail: 'handF', trailT: [0.04, 0.12],
      keys: [[0, K.jab0], [0.07, K.jab1, U.ease.out], [0.16, K.jab1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 66, oy: -70, hw: 48, hh: 32, dmg: 10, kb: [170, -30], stun: 0.32 }],
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 120, trail: 'handB', trailT: [0.04, 0.16],
      keys: [[0, K.cross0], [0.09, K.cross1, U.ease.out], [0.2, K.cross1], [0.3, K.idle]],
      hits: [{ t: 0.09, life: 0.08, ox: 68, oy: -72, hw: 52, hh: 36, dmg: 12, kb: [200, -60], stun: 0.34 }],
    },
    {
      dur: 0.46, cancel: 0.3, lunge: 150, trail: 'feet', trailT: [0.12, 0.28],
      keys: [[0, K.spin0], [0.14, K.spin0], [0.2, K.spin1, U.ease.out], [0.36, K.spin1], [0.46, K.idle]],
      hits: [{ t: 0.19, life: 0.1, ox: 70, oy: -60, hw: 70, hh: 48, dmg: 20, kb: [320, -760], launch: true, heavy: true }],
      fx(f) { if (f.at(0.19)) chroma(f.x + f.facing * 70, f.y - 60, 8, 220); },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.8, trail: 'handF', trailT: [0.06, 0.26],
    keys: [[0, K.airA], [0.12, K.airA], [0.18, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.16, life: 0.12, ox: 50, oy: -20, hw: 58, hh: 48, dmg: 18, kb: [240, 160], stun: 0.4 }],
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const E = ed(f), r = Math.random(), dist = c.dist, dy = c.dy || 0;
    const grounded = o.onGround !== false && dy > -60;
    if (!E.anchor && ai.ok(REWIND) && f.hp < f.maxHp * 0.8 && dist < 500 && r < 0.12) { ai.press('ab', REWIND); return true; }
    if (o.state === 'block' && dist < 380 && ai.ok(FRACTAL) && r < 0.6) { ai.press('ab', FRACTAL); return true; }
    if (dist > 70 && dist < 360 && ai.ok(TEAR) && r < 0.3) { ai.press('ab', TEAR); return true; }
    if (dist > 60 && dist < 400 && ai.ok(FRACTAL) && r < 0.35) { ai.press('ab', FRACTAL); return true; }
    if (dist > 160 && dist < 700 && ai.ok(DICE) && r < (E.unravel > 0 ? 0.8 : 0.3)) { ai.press('ab', DICE); return true; }
    if (dist > 220 && ai.ok(BUTTERFLY) && r < 0.35) { ai.press('ab', BUTTERFLY); return true; }
    return false;
  }

  const introKeys = [[0, K.shrug], [0.5, K.idle2], [0.9, K.cutin], [1.5, K.idle]];

  const ENTROPY = {
    id: 'entropy',
    name: 'ENTROPY',
    title: 'The Noise',
    kanji: '乱',
    element: 'chaos',
    elementRGB: VOID_RGB,
    ghostColor: 'rgb(170,120,255)',
    trailRGB: '170,120,255',
    bio: 'He was the static between channels, the hiss under every broadcast of every tournament, the bit of noise nobody could filter out. Then somebody won a whole bracket as nobody in particular, a different fighter every round, and the noise liked it so much it got up and walked.',
    unlock: {
      hint: 'Win a CHAOS RUN on HARD in play mode: pick the CHAOS tile, and you are a different random fighter in every match.',
      tease: 'Somewhere in the static, something is waiting for a winner who is nobody in particular...',
      when: (ev) => ev.type === 'tourney' && ev.level === 'hard' && !!ev.chaos && ev.champion === ev.you,
    },
    style: { color: BODY, colorBack: BODY_B, glowRGB: VOID_RGB, width: 5.6 },
    colors: { main: '#6c4bd6', light: '#efeaff', dark: '#120f18' },
    stats: { hp: 1150, speed: 620, jump: 1180 },
    dash: { speed: 1600, dur: 0.16, cd: 0.5, air: 1 },
    ai: { range: [60, 260], abilityRate: 0.9, retreat: 0.25, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back, hair, front },
    overlay,
    onDealHit(f, o, h) {
      if (f.state === 'attack') addMeter(f, 4);
      // now and then a blow happens twice
      const E = ed(f);
      if (f.state === 'attack' && !h.echo && Math.random() < (E.unravel > 0 ? 0.5 : 0.2)) E.q.push({ t: 0.14, o, dmg: Math.max(2, Math.round((h.dmg || 6) * 0.45)), x: o.x, y: o.y });
    },
    onHurt(f, src, h, dmg) { addMeter(f, Math.min(14, dmg * 0.12)); },
    ambient(f, dt) {
      const E = ed(f), m = f.m;
      f.dmgMult = KIT * (E.unravel > 0 ? 1.1 : 1);
      f.pup.fx.unravel = E.unravel > 0;
      // UNRAVEL: everything comes back twice as fast
      if (E.unravel > 0 && m && m.phase === 'fight') {
        E.unravel -= dt;
        E.meter = Math.max(0, 100 * E.unravel / 6);
        for (let i = 0; i < f.cds.length; i++) f.cds[i] = Math.max(0, f.cds[i] - dt);
        if (E.unravel <= 0) { E.unravel = 0; E.meter = 0; say(f.x, f.y - 190, '...settled', '#c9a6ff', 22); }
      }
      // his last few poses, for the UNRAVEL copies
      if (E.unravel > 0) { E.hist.unshift(copyJ(f.pup.J)); if (E.hist.length > 12) E.hist.pop(); } else if (E.hist.length) E.hist.length = 0;
      // echoes of his blows
      for (let i = E.q.length - 1; i >= 0; i--) {
        const q = E.q[i];
        q.t -= dt;
        if (q.t > 0) continue;
        E.q.splice(i, 1);
        const o = q.o;
        if (!m || m.phase !== 'fight' || !o || o.hp <= 0 || o.state === 'ko') continue;
        const c = o.center ? o.center() : { x: o.x, y: o.y - 70 };
        o.takeHit({ dmg: q.dmg, kb: [140, -60], stun: 0.25, element: 'chaos', echo: true, force: false, x: f.x, clash: false }, f, c.x, c.y);
        say(c.x, c.y - 100, 'ECHO', '#c9a6ff', 20);
        chroma(c.x, c.y, 5, 160);
      }
      // REWIND
      if (E.anchor) {
        E.anchor.t -= dt;
        if (E.anchor.t <= 0) snapBack(f, m);
        else if (f.state === 'ko' || (m && m.phase !== 'fight')) E.anchor = null;
      }
      // a little static falls off him
      if (Math.random() < dt * (E.unravel > 0 ? 30 : 5) && f.state !== 'ko') FX.add({ type: 'pixel', x: f.x + U.rand(-24, 24), y: f.y - U.rand(10, 140), vx: U.rand(-60, 60), vy: U.rand(-40, 40), life: 0.3, size: U.rand(3, 6), color: U.pick([RED, CYAN, YEL]), add: false });
    },
    dashFx(f) { chroma(f.x, f.y - 60, 4, 140); },
    jumpFx(f) { SL.Elements.chaos.jump(f.x, f.y); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.05)) { Au().play('crackle', 0.7); chroma(f.x, f.y - 70, 14, 260); }
      if (f.at(0.9)) { Au().play('dice', 0.6); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 1.0 ? K.cutin : K.shrug);
      if (f.at(0.1)) Au().play('crackle', 0.6);
    },
  };

  SL.Roster.push(ENTROPY);
  SL.EntropyKit = { K, RED, CYAN, YEL, VOID_RGB, BODY, SHELL, hsl, chroma, lorenz, newRibbons, stepRibbons, drawRibbons, invertClip, snapshot, kaleido, ripPts, fractalTree, drawTree, drawDie, copyJ };
})();
