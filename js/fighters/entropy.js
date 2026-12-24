/* Stick Legends — ENTROPY, The Noise.
   What the noise made when it tried to make a person: somebody's arm, a crab's claw, a chicken's leg, an odd sock, a hole
   with ribs round it, a die for a heart and two halves of two different heads. Every few seconds a part of him rolls again
   and comes back as something else (js/entropy-look.js). The boss version, at the end of a CHAOS RUN, is js/entropy-boss.js.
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

  const KIT = 2.6;
  const BODY = '#17141c', BODY_B = '#2b2733', SHELL = '#f2efe9';
  const RED = '255,42,109', CYAN = '34,229,255', YEL = '255,214,40', VOID_RGB = '170,120,255';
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
  function chroma(x, y, n, sp, C) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(0.3, 1) * (sp || 200);
      FX.add({ type: i % 3 ? 'spark' : 'pixel', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2, life: U.rand(0.25, 0.5), size: U.rand(4, 8), color: (C || [RED, CYAN, YEL])[i % 3], add: i % 3 !== 0 });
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
    if (!f.ent) f.ent = { meter: 0, unravel: 0, hist: [], q: [] };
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
    SL.EntropyLook.reroll(f.pup);
    say(f.x, f.y - 210, 'UNRAVEL!', '#ffffff', 40);
    m.flash(VOID_RGB, 0.3); m.cam.shake(8);
    FX.ring(f.x, f.y - 60, { r0: 10, r1: 220, life: 0.4, color: three(f)[0], w: 8 });
    FX.ring(f.x, f.y - 60, { r0: 10, r1: 180, life: 0.35, color: three(f)[2], w: 6 });
    chroma(f.x, f.y - 60, 20, 420, three(f));
    Au().play('timestop', 0.5); Au().play('crackle', 0.9);
  }

  // ---------------- entities ----------------
  /** his three colours (the skin has its own: entropy-ink.js) */
  const inky = (f) => !!SL.EntropyInk && SL.EntropyInk.on(f), three = (f) => (inky(f) ? SL.EntropyInk.RGB : [RED, CYAN, YEL]);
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
        if (u > 0.42) { this.st = 'show'; this.t0 = this.t; this.shown = 1; this.y = -16; SL.EntropyKit.rollFace(this.f, this, m); }
        return;
      }
      if (this.t - this.t0 > 0.9) this.dead = true;
    }
    draw(ctx) {
      const u = this.st === 'show' ? this.t - this.t0 : 0;
      const a = u > 0.7 ? Math.max(0, 1 - (u - 0.7) / 0.2) : 1;
      ctx.save(); ctx.globalAlpha = a;
      (inky(this.f) ? SL.EntropyInk.die : drawDie)(ctx, this.x, this.y, 16 * (1 + (this.st === 'show' ? 0.25 * Math.max(0, 1 - u / 0.15) : 0)), this.rot, this.st === 'show' ? this.face : this.st === 'tumble' ? 1 + (Math.floor(this.t * 20) % 6) : 0, this.st === 'show' ? 1 : 0);
      ctx.restore();
      if (this.st === 'show' && u < 0.6) {
        ctx.save(); ctx.font = '900 22px ' + (SL.UI ? SL.UI.FONT : 'sans-serif'); ctx.textAlign = 'center';
        ctx.fillStyle = this.face === 6 ? '#ffd428' : this.face === 1 ? '#e8384f' : '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.strokeText(String(this.face), this.x, this.y - 30 - u * 30); ctx.fillText(String(this.face), this.x, this.y - 30 - u * 30);
        ctx.restore();
      }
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
  /** copy a puppet's joints (for ghosts and anchors) */
  function copyJ(J) {
    const o = { s: J.s, facing: J.facing };
    for (const n of ['neck', 'hip', 'sh', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'head', 'tip']) o[n] = { x: J[n].x, y: J[n].y };
    return o;
  }

  // ---------------- art: his body is in js/entropy-look.js ----------------
  /** over the fight: his ENTROPY meter as a ring round his feet, and the UNRAVEL copies */
  function overlay(ctx, f) {
    if (!f.m || f.state === 'ko' || (f.kv && f.kv.hide)) return;
    const E = ed(f), t = f.m.t || 0;
    ctx.save();
    if (E.unravel > 0 && E.hist.length > 8) {
      ctx.globalCompositeOperation = 'lighter';
      const cols = three(f);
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
        ctx.strokeStyle = inky(f) ? SL.EntropyInk.C3[Math.floor(i / 2 + t * (E.unravel > 0 ? 14 : 2)) % 3] : E.unravel > 0 ? hsl(t * 400 + i * 15, 62) : hsl(260 + i * 4, 62 + (E.meter > 80 ? Math.sin(t * 20) * 10 : 0));
        ctx.beginPath(); ctx.ellipse(x, y, 44, 9, 0, a0, a1); ctx.stroke();
      }
    }
    ctx.restore();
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
      hint: 'Win a CHAOS RUN on HARD (MISSIONS on the title menu): you are a different random fighter in every match.',
      tease: 'Somewhere in the static, something is waiting for a winner who is nobody in particular...',
      when: (ev) => ev.type === 'tourney' && ev.level === 'hard' && !!ev.chaos && ev.champion === ev.you,
    },
    style: { color: BODY, colorBack: BODY_B, glowRGB: VOID_RGB, width: 7, bodyless: true, sil: SL.EntropyLook.sil },
    colors: { main: '#6c4bd6', light: '#efeaff', dark: '#120f18' },
    stats: { hp: 1060, speed: 620, jump: 1180 },
    dash: { speed: 1600, dur: 0.16, cd: 0.5, air: 1 },
    ai: { range: [60, 260], abilityRate: 0.9, retreat: 0.25, dashRate: 1.0 },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    // (his moves: entropy-kit.js)
    K,
    decor: SL.EntropyLook.decor,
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
        chroma(c.x, c.y, 5, 160, three(f));
      }
      // a little static falls off him
      if (Math.random() < dt * (E.unravel > 0 ? 30 : 5) && f.state !== 'ko') FX.add({ type: 'pixel', x: f.x + U.rand(-24, 24), y: f.y - U.rand(10, 140), vx: U.rand(-60, 60), vy: U.rand(-40, 40), life: 0.3, size: U.rand(3, 6), color: U.pick(three(f)), add: false });
    },
    dashFx(f) { chroma(f.x, f.y - 60, 4, 140, three(f)); },
    jumpFx(f) { SL.Elements.chaos.jump(f.x, f.y); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.05)) { Au().play('crackle', 0.7); chroma(f.x, f.y - 70, 14, 260, three(f)); }
      if (f.at(0.9)) { Au().play('dice', 0.6); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 1.0 ? K.cutin : K.shrug);
      if (f.at(0.1)) Au().play('crackle', 0.6);
    },
  };

  SL.Roster.push(ENTROPY);
  SL.EntropyKit = { def: ENTROPY, KIT, say, ed, addMeter, unravel, Die, K, RED, CYAN, YEL, VOID_RGB, BODY, SHELL, hsl, chroma, lorenz, newRibbons, stepRibbons, drawRibbons, invertClip, snapshot, kaleido, ripPts, fractalTree, drawTree, drawDie, copyJ };
})();
