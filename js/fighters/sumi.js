/* =====================================================================
   SUMI — The Last Stroke (ink)
   For years he sat in the cheap seats with a scroll on his knees and
   painted every tournament: every champion, every final blow. Now he
   has come down to paint one from closer up. Fights with a brush as
   tall as he is.

   WET INK: the big strokes he paints hang in the air where he left
   them. They dry and cut on their own after a few seconds, or he can
   stamp his red SEAL and they all cut at once, harder.
   ===================================================================== */
(function () {
  'use strict';
  /** how hard his whole kit hits, against the cast's own build-ups (tide, chips, strings...) */
  const KIT = 1.62;
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const SUMI_RGB = '38,36,46', SUMI_HEX = '#26242e';
  const PAPER = '#f4ecd8', PAPER_RGB = '244,236,216';
  const SEAL = '#c8323c', SEAL_RGB = '200,50,60';
  const SLATE = '#4d4a63', SLATE_B = '#3a374c';

  // ---------------- ink ----------------
  function drops(x, y, n, spd, ang, spread) {
    for (let i = 0; i < n; i++) {
      const a = (ang === undefined ? -Math.PI / 2 : ang) + U.rand(-(spread || 1.3), spread || 1.3), v = U.rand(0.35, 1) * (spd || 320);
      FX.add({ type: 'hot', x: x + U.rand(-6, 6), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: 1500, floor: 0, life: U.rand(0.35, 0.6), size: U.rand(3, 6), size1: 1.5, color: SUMI_RGB, add: false });
    }
  }
  function splat(x, y, n) { drops(x, y, n, 380, -Math.PI / 2, Math.PI); FX.ring(x, y, { r0: 6, r1: 26 + n * 2, life: 0.22, color: SUMI_RGB, w: 4, add: false }); }

  /** a brush line through pts: thin at the ends, fat in the middle, with a dry-brush edge. prog draws part of it */
  function brushLine(ctx, pts, w, a, prog, col) {
    const n = pts.length - 1, upto = Math.max(1, Math.floor(n * (prog === undefined ? 1 : prog)));
    if (a <= 0.01 || n < 1) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // one filled outline, its width swelling along the stroke
    const Lp = [], Rp = [];
    for (let i = 0; i <= upto; i++) {
      const p = pts[i], q = pts[Math.min(n, i + 1)], r = pts[Math.max(0, i - 1)];
      let dx = q.x - r.x, dy = q.y - r.y; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const hw = (w * (0.3 + 0.7 * Math.pow(Math.sin(Math.PI * Math.min(1, (i / n) * 1.1)), 0.6))) / 2;
      Lp.push([p.x - dy * hw, p.y + dx * hw]); Rp.push([p.x + dy * hw, p.y - dx * hw]);
    }
    ctx.globalAlpha = a; ctx.fillStyle = col || SUMI_HEX;
    ctx.beginPath();
    Lp.forEach((P, i) => (i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1])));
    for (let i = Rp.length - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, w * 0.15, 0, TAU); ctx.fill();
    // dry bristle streaks along the edge
    ctx.globalAlpha = a * 0.35; ctx.lineWidth = Math.max(1, w * 0.12);
    for (const off of [-0.42, 0.42]) {
      ctx.beginPath();
      for (let i = 0; i <= upto; i++) { const p = pts[i], q = pts[Math.min(n, i + 1)], r = pts[Math.max(0, i - 1)]; const dx = q.x - r.x, dy = q.y - r.y, L = Math.hypot(dx, dy) || 1; const x = p.x - (dy / L) * w * off, y = p.y + (dx / L) * w * off; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  /** points along a quadratic curve */
  function curve(x0, y0, cx, cy, x1, y1, n) {
    const out = [];
    for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; out.push({ x: v * v * x0 + 2 * v * u * cx + u * u * x1, y: v * v * y0 + 2 * v * u * cy + u * u * y1 }); }
    return out;
  }
  /** the red seal: a stamped square with his character in it */
  function seal(ctx, x, y, s, a, rot) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0); ctx.globalAlpha = a;
    ctx.fillStyle = SEAL; ctx.fillRect(-s, -s, s * 2, s * 2);
    ctx.strokeStyle = PAPER; ctx.lineWidth = Math.max(1.5, s * 0.1); ctx.strokeRect(-s * 0.8, -s * 0.8, s * 1.6, s * 1.6);
    ctx.fillStyle = PAPER; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 ' + Math.round(s * 1.3) + 'px ' + ((SL.UI && SL.UI.FONT) || 'serif');
    ctx.fillText('墨', 0, s * 0.06);
    ctx.restore();
  }
  /** an ensō: one brush circle, drawn up to prog */
  function enso(ctx, x, y, r, w, prog, a, t0) {
    const pts = [], a0 = t0 || -2.2;
    for (let i = 0; i <= 40; i++) { const u = i / 40, ang = a0 + u * TAU * 0.94; pts.push({ x: x + Math.cos(ang) * r * (1 + 0.04 * Math.sin(u * 9)), y: y + Math.sin(ang) * r }); }
    brushLine(ctx, pts, w, a, prog);
  }

  // ---------------- his look ----------------
  /** the brush-staff, held in the front hand along the forearm */
  function brush(ctx, J, alpha, wet) {
    const h = J.hF, e = J.eF, s = J.s, ang = Math.atan2(h.y - e.y, h.x - e.x), c = Math.cos(ang), sn = Math.sin(ang);
    const bx = h.x - c * 26 * s, by = h.y - sn * 26 * s, tx = h.x + c * 46 * s, ty = h.y + sn * 46 * s;
    ctx.globalAlpha = alpha; ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = '#b98a4e'; ctx.lineWidth = 3.4 * s; ctx.stroke();
    // a red cord at the ferrule
    ctx.strokeStyle = SEAL; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(tx - c * 4 * s, ty - sn * 4 * s); ctx.lineTo(tx, ty); ctx.stroke();
    // the bristles: a fat teardrop, black and wet
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, -5 * s); ctx.quadraticCurveTo(14 * s, -6 * s, 22 * s, 0); ctx.quadraticCurveTo(14 * s, 6 * s, 0, 5 * s); ctx.closePath();
    ctx.fillStyle = SUMI_HEX; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s; ctx.stroke();
    if (wet) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(8 * s, -2 * s, 4 * s, 1.2 * s, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  /** a red headband with its tails blowing behind */
  function headband(ctx, pup, J, alpha) {
    const s = J.s, h = J.head, up = Math.atan2(J.up.y, J.up.x), t = pup.t;
    ctx.globalAlpha = alpha; ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 4.4 * s; ctx.beginPath(); ctx.arc(h.x, h.y, 10.5 * s, up - 1.9, up + 0.6); ctx.stroke();
    ctx.strokeStyle = SEAL; ctx.lineWidth = 2.6 * s; ctx.stroke();
    const kx = h.x - J.fw.x * 10 * s + J.up.x * 3 * s, ky = h.y - J.fw.y * 10 * s + J.up.y * 3 * s;
    for (const [len, ph] of [[18, 0], [13, 1.4]]) {
      const ex = kx - J.fw.x * len * s, ey = ky - J.fw.y * len * s + 4 * s + Math.sin(t * 6 + ph) * 3 * s;
      ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.quadraticCurveTo((kx + ex) / 2, (ky + ey) / 2 + Math.sin(t * 5 + ph) * 4 * s, ex, ey); ctx.stroke();
      ctx.strokeStyle = SEAL; ctx.lineWidth = 2.2 * s; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.1, 0.0, 0.6, 2.0, 0.5, 1.6, 0.45, -0.5, -0.4, -0.3),
    portrait: P(0.0, 0.05, 0.4, 1.9, 0.3, 1.9, 0.12, -0.05, -0.12, -0.05),
    cutin: P(-0.2, -0.15, 2.9, 0.5, 2.3, 0.8, 0.4, -0.3, -0.35, -0.2),
    raise: P(-0.25, -0.1, 2.9, 0.4, 2.4, 0.8, 0.45, -0.5, -0.4, -0.3),
    sweep: P(0.4, 0.1, 1.2, 0.1, 0.9, 0.6, 0.8, -0.7, -0.5, -0.3),
    backA: P(0.2, 0.0, 0.2, 1.0, 1.0, 1.2, 0.5, -0.55, -0.4, -0.3),
    backB: P(-0.1, -0.05, 2.2, 0.2, 0.4, 1.3, 0.55, -0.6, -0.45, -0.3),
    thrustA: P(-0.15, 0.0, 0.6, 2.0, 0.3, 1.8, 0.45, -0.5, -0.4, -0.3),
    thrust: P(0.38, 0.05, 1.6, 0.0, 1.3, 0.3, 0.85, -0.75, -0.55, -0.3),
    lowA: P(0.3, 0.1, 0.4, 0.6, 0.2, 1.0, 1.1, -1.6, -0.4, -0.6),
    low: P(0.65, 0.2, 0.9, 0.1, 0.5, 0.6, 1.3, -1.8, -0.5, -0.4),
    upB: P(-0.2, -0.3, 2.8, 0.2, 2.2, 0.6, 0.5, -0.4, -0.4, -0.2),
    flickA: P(-0.1, 0.0, 2.4, 1.8, 0.5, 1.4, 0.45, -0.5, -0.4, -0.3),
    flick: P(0.3, 0.05, 1.9, 0.0, 0.3, 1.4, 0.7, -0.6, -0.5, -0.3),
    stampUp: P(-0.1, -0.1, 2.3, 1.6, 0.4, 1.3, 0.45, -0.5, -0.4, -0.3),
    stamp: P(0.45, 0.1, 1.55, 0.0, 0.3, 1.2, 0.85, -0.75, -0.55, -0.3),
    paint: P(0.1, 0.0, 1.9, 0.6, 1.0, 1.1, 0.5, -0.5, -0.4, -0.3),
    airA: P(-0.3, -0.2, 3.0, 0.3, 2.6, 0.6, 1.0, -1.4, -0.4, -1.0),
    airB: P(0.5, 0.2, 1.0, 0.1, 0.8, 0.5, 1.0, -0.6, -0.6, -1.0),
    bow: P(0.9, 0.5, 0.4, 0.3, 0.3, 0.3, 0.1, -0.05, -0.1, -0.05),
    victory: P(0.0, -0.1, 0.6, 0.6, -0.4, 1.9, 0.15, -0.05, -0.12, -0.05),
  };

  // ---------------- entities ----------------
  /** a stroke left hanging in the air: dries and cuts after `life`, or when the seal calls it */
  class Stroke {
    constructor(f, pts, w, life, dmg) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.pts = pts; this.w = w; this.life = life; this.dmg = dmg;
      this.t = 0; this.dead = false; this.cut = false; this.ct = 0;
      f.strokes = (f.strokes || []).filter((s) => !s.dead && !s.cut);
      f.strokes.push(this);
    }
    update(dt, m) {
      this.t += dt;
      if (!this.cut && this.t >= this.life) this.slash(m, this.dmg, false);
      if (this.cut) { this.ct += dt; if (this.ct > 0.4) this.dead = true; }
      if (!this.cut && this.dmg > 0 && m.phase !== 'fight' && m.phase !== 'ult') this.dead = true;
      if (!this.cut && Math.random() < dt * 3) { const p = this.pts[(Math.random() * this.pts.length) | 0]; FX.add({ type: 'hot', x: p.x, y: p.y + 4, vx: 0, vy: 30, ay: 900, floor: 0, life: 0.5, size: 3, size1: 1.5, color: SUMI_RGB, add: false }); }
    }
    /** the stroke cuts: one hit over everything it covers */
    slash(m, dmg, sealed) {
      if (this.cut) return;
      this.cut = true; this.ct = 0;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of this.pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
      const pad = this.w * 0.6;
      if (dmg > 0 && m.phase === 'fight' && this.f.hp > 0) {
        this.f.hitbox({ attach: null, flip: false, x: (x0 + x1) / 2, y: (y0 + y1) / 2, hw: (x1 - x0) / 2 + pad, hh: (y1 - y0) / 2 + pad + 10, life: 0.08, dmg, kb: [260, -420], kbDir: U.sign(this.f.opp.x - this.f.x) || 1, stun: 0.45, launch: sealed, element: 'ink' });
      }
      for (let i = 0; i < this.pts.length; i += 3) drops(this.pts[i].x, this.pts[i].y, 2, 260, undefined, Math.PI);
      Au().play('slash', sealed ? 1 : 0.7);
    }
    draw(ctx) {
      const prog = Math.min(1, this.t / 0.12);
      if (!this.cut) {
        // drying: the wet sheen fades as it gets close to cutting
        brushLine(ctx, this.pts, this.w, 1, prog);
        const dry = this.t / this.life;
        if (dry > 0.7 && Math.sin(this.t * 40) > 0) brushLine(ctx, this.pts, this.w * 0.25, 0.6, 1, SEAL);
        return;
      }
      // cut: the stroke splits along its length and falls apart
      const k = this.ct / 0.4, off = 10 * k;
      const shift = (dy) => this.pts.map((p) => ({ x: p.x, y: p.y + dy }));
      brushLine(ctx, shift(-off), this.w * 0.55, 1 - k, 1);
      brushLine(ctx, shift(off + 20 * k * k), this.w * 0.55, 1 - k, 1);
      ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); this.pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  /** a puddle of ink on the floor that sticks to feet */
  class Puddle {
    constructor(f, x, life) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.x = x; this.life = life; this.t = 0; this.dead = false; this.w = U.rand(38, 52); }
    update(dt, m) {
      this.t += dt;
      const o = this.f.opp;
      if (o && o.onGround && o.hp > 0 && m.phase === 'fight' && Math.abs(o.x - this.x) < this.w + 10) { o.mire = Math.max(o.mire, 0.3); o.mireRGB = SUMI_RGB; o.mireFill = SUMI_HEX; }
      if (this.t > this.life) this.dead = true;
    }
    draw(ctx) {
      const a = Math.min(1, this.t * 8) * Math.min(1, (this.life - this.t) / 0.5);
      ctx.globalAlpha = a * 0.9; ctx.fillStyle = SUMI_HEX;
      ctx.beginPath(); ctx.ellipse(this.x, 1, this.w, 7, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(this.x + this.w * 0.7, 2, 9, 4, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = a * 0.4; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(this.x - this.w * 0.3, -1, this.w * 0.3, 1.6, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  /** Ink Shade: a painted copy of him that runs in and does a string, then splashes */
  class Shade {
    constructor(f) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.t = 0; this.dead = false;
      this.p = new SL.Puppet(f.def, 1); this.tmp = new Array(SL.NP).fill(0);
      this.x = U.clamp(f.x + f.facing * 40, 40, f.m.arena.width - 40); this.facing = f.facing; this.s0 = -1;
      this.p.snap(K.thrustA);
    }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, t = this.t;
      if (m.phase !== 'fight' || f.hp <= 0) { this.gone(); return; }
      if (this.s0 < 0) {
        this.facing = U.sign(o.x - this.x) || this.facing;
        const want = o.x - this.facing * 72;
        this.x += U.clamp(want - this.x, -1650 * dt, 1650 * dt);
        SL.runPose(this.tmp, t * 15, 1); this.p.set(this.tmp, 30);
        if (Math.abs(o.x - this.x) < 100 || t > 0.5) this.s0 = t;
        if (Math.random() < dt * 30) drops(this.x, -6, 1, 120);
      } else {
        const k = t - this.s0, F = this.facing;
        this.p.set(SL.samplePose([[0, K.backA], [0.08, K.backB, U.ease.out], [0.18, K.thrustA], [0.26, K.thrust, U.ease.out], [0.38, K.lowA], [0.48, K.upB, U.ease.out], [0.7, K.upB]], k, this.tmp), 40);
        const hit = (at, dmg, kb, launch) => {
          if (k - dt < at && k >= at) {
            // ink soaks through a guard: the last blow of its string breaks it
            f.hitbox({ attach: null, flip: false, x: this.x + F * 62, y: -86, hw: 64, hh: 60, life: 0.07, dmg, kb, kbDir: F, stun: 0.4, launch, guardBreak: !!launch, element: 'ink' });
            splat(this.x + F * 60, -86, 4); Au().play('swing', 0.6);
          }
        };
        hit(0.08, 10, [120, -60]); hit(0.26, 10, [140, -60]); hit(0.48, 16, [200, -820], true);
        if (k > 0.72) this.gone();
      }
      this.p.place(this.x, 0, this.facing, true);
      this.p.update(dt);
    }
    gone() { if (this.dead) return; this.dead = true; splat(this.x, -70, 14); }
    draw(ctx) {
      const a = Math.min(1, this.t * 6) * 0.92;
      this.p.draw(ctx, { sil: SUMI_HEX, alpha: a });
    }
  }
  /** a red seal stamped on the air, fading */
  class Stamp {
    constructor(x, y, s) { this.kind = 'fx'; this.layer = 'front'; this.x = x; this.y = y; this.s = s; this.t = 0; this.dead = false; this.rot = U.rand(-0.15, 0.15); }
    update(dt) { this.t += dt; if (this.t > 0.7) this.dead = true; }
    draw(ctx) { const k = this.t / 0.7; seal(ctx, this.x, this.y, this.s * (k < 0.1 ? 1.6 - k * 6 : 1), k < 0.6 ? 1 : (1 - k) / 0.4, this.rot); }
  }
  /** Enso: the circle he paints round himself */
  class Circle {
    constructor(f, dur) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.dur = dur; this.t = 0; this.dead = false; this.a0 = U.rand(-2.6, -1.8); }
    update(dt) { this.t += dt; if (this.t > this.dur + 0.4) this.dead = true; }
    draw(ctx) {
      const f = this.f, prog = Math.min(1, this.t / this.dur), a = this.t < this.dur ? 1 : 1 - (this.t - this.dur) / 0.4;
      enso(ctx, f.x, f.y - 74, 112 + (this.t > this.dur ? (this.t - this.dur) * 160 : 0), 14, prog, a, this.a0);
    }
  }

  // ---------------- element ----------------
  SL.Elements.ink = {
    rgb: SUMI_RGB, card: 'mote', sfx: 'hit',
    hit(x, y, p) { splat(x, y, Math.round(4 + 5 * p)); },
    jump(x, y) { splat(x, y, 6); },
    mote(x, y, vx, vy) { FX.add({ type: 'hot', x, y, vx, vy, ay: 900, life: 0.4, size: 4, size1: 2, color: SUMI_RGB, add: false }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.ink = function (x, y, vx, vy) {
      if (Math.random() < 0.6) FX.add({ type: 'hot', x, y, vx: vx * 0.2 + U.rand(-40, 40), vy: vy * 0.2 - U.rand(20, 100), ay: 1400, floor: 0, life: U.rand(0.3, 0.5), size: U.rand(2.5, 4.5), size1: 1.5, color: SUMI_RGB, add: false });
    };
  }

  // ---------------- icons ----------------
  const ICONS = {
    stroke(ctx, s) { ctx.lineCap = 'round'; for (const [w, o] of [[0.16, 0], [0.06, 0.08]]) { ctx.lineWidth = w * s; ctx.beginPath(); ctx.moveTo(-0.4 * s, (-0.3 + o) * s); ctx.quadraticCurveTo(0.1 * s, (-0.3 + o) * s, 0.4 * s, (0.34 + o) * s); ctx.stroke(); } },
    splatter(ctx, s) { for (const [x, y, r] of [[-0.18, 0.1, 0.17], [0.16, -0.14, 0.11], [0.24, 0.24, 0.08], [-0.3, -0.28, 0.06]]) { ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, TAU); ctx.fill(); } },
    shade(ctx, s) {
      ctx.lineWidth = 0.1 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0.05 * s, -0.3 * s, 0.11 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0.05 * s, -0.18 * s); ctx.lineTo(-0.02 * s, 0.12 * s); ctx.lineTo(-0.2 * s, 0.42 * s); ctx.moveTo(-0.02 * s, 0.12 * s); ctx.lineTo(0.18 * s, 0.42 * s); ctx.moveTo(0.02 * s, -0.08 * s); ctx.lineTo(0.36 * s, -0.1 * s); ctx.moveTo(0.02 * s, -0.08 * s); ctx.lineTo(-0.3 * s, 0.02 * s); ctx.stroke();
    },
    seal(ctx, s) { ctx.fillRect(-0.36 * s, -0.36 * s, 0.72 * s, 0.72 * s); ctx.clearRect(-0.26 * s, -0.26 * s, 0.52 * s, 0.06 * s); ctx.clearRect(-0.03 * s, -0.2 * s, 0.06 * s, 0.46 * s); ctx.clearRect(-0.26 * s, 0.06 * s, 0.52 * s, 0.06 * s); },
    enso(ctx, s) { ctx.lineWidth = 0.12 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 0.36 * s, -1.9, 3.9); ctx.stroke(); },
    masterpiece(ctx, s) {
      ctx.fillRect(-0.44 * s, -0.36 * s, 0.1 * s, 0.72 * s); ctx.fillRect(0.34 * s, -0.36 * s, 0.1 * s, 0.72 * s);
      ctx.lineWidth = 0.08 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.26 * s, 0.2 * s); ctx.lineTo(-0.08 * s, -0.16 * s); ctx.lineTo(0.06 * s, 0.06 * s); ctx.lineTo(0.16 * s, -0.04 * s); ctx.lineTo(0.26 * s, 0.2 * s); ctx.stroke();
    },
  };

  // ---------------- abilities ----------------
  /** the cut all his hanging strokes make when he stamps the seal */
  function callStrokes(f, m) {
    let n = 0;
    for (const s of f.strokes || []) if (!s.dead && !s.cut) { s.slash(m, 22, true); n++; }
    f.strokes = [];
    return n;
  }
  const abilities = [
    {
      id: 'stroke', name: 'Brushstroke', cd: 3.2,
      desc: 'One huge sweep of the brush that cuts as it passes, and leaves the stroke hanging in the air. It dries and cuts again a few seconds later.',
      icon: ICONS.stroke,
      ai: { setup: true, range: [40, 230], w: 1.1, cond: (f, o, d, dy) => Math.abs(dy) < 150 },
      start(f) { f.vx = 0; f.face(); Au().play('whoosh', 0.5); },
      update(f, t, dt, m) {
        f.keys([[0, K.raise], [0.14, K.raise], [0.24, K.sweep, U.ease.out], [0.5, K.idle]], t, 40);
        f.pup.trailOn = t > 0.12 && t < 0.28 ? 'handF' : null;
        if (f.at(0.18)) {
          const F = f.facing, x = f.x, y = f.y;
          m.addEnt(new Stroke(f, curve(x + F * 20, y - 190, x + F * 210, y - 200, x + F * 230, y - 20, 18), 20, 3.4, 16));
          f.hitbox({ ox: 120, oy: -100, hw: 110, hh: 90, life: 0.08, dmg: 20, kb: [240, -220], stun: 0.45, element: 'ink' });
          Au().play('slash', 0.8);
        }
        return t >= 0.5;
      },
      cancel(f) { f.pup.trailOn = null; },
    },
    {
      id: 'splatter', name: 'Splatter', cd: 5,
      desc: 'Flicks the brush and throws four blots of ink. Where they land they leave puddles that stick to the foe\'s feet and slow them down.',
      icon: ICONS.splatter,
      ai: { range: [160, 700], w: 0.9, cond: (f, o) => o.state !== 'down' && o.state !== 'getup' },
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        f.keys([[0, K.flickA], [0.14, K.flickA], [0.22, K.flick, U.ease.out], [0.48, K.idle]], t, 40);
        if (f.at(0.22)) {
          const J = f.pup.J, o = f.opp, d = U.clamp(Math.abs(o.x - f.x), 160, 700);
          for (const k of [0.7, 0.88, 1.06, 1.24]) {
            f.proj({
              x: J.hF.x, y: J.hF.y - 10, vx: f.facing * d * k * 1.0, vy: -620, gravity: 1700, r: 13, life: 2, dmg: 11, kb: [120, -120], stun: 0.32,
              onDie(p, mm, why) { splat(p.x, Math.min(p.y, -4), 6); if (why === 'ground' || why === 'hit') mm.addEnt(new Puddle(f, p.x, 4.5)); },
              render(ctx, p) { ctx.fillStyle = SUMI_HEX; ctx.beginPath(); ctx.ellipse(p.x, p.y, 12, 10, Math.atan2(p.vy, p.vx), 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(p.x - 3, p.y - 3, 3, 0, TAU); ctx.fill(); },
            });
          }
          drops(J.hF.x, J.hF.y, 8, 300, f.facing > 0 ? -0.8 : Math.PI + 0.8, 0.6);
          Au().play('throw', 0.6);
        }
        return t >= 0.48;
      },
    },
    {
      id: 'shade', name: 'Ink Shade', cd: 9,
      desc: 'Paints a quick copy of himself in one stroke. The ink shade runs at the foe and does a three-hit string of its own, the last one soaking straight through a guard, then splashes apart.',
      icon: ICONS.shade,
      ai: { gb: true, range: [80, 640], w: 0.9, cond: (f, o, d, dy) => o.onGround },
      ground: true,
      start(f) { f.vx = 0; f.face(); Au().play('whoosh', 0.6); },
      update(f, t, dt, m) {
        f.keys([[0, K.paint], [0.12, K.raise, U.ease.out], [0.26, K.sweep, U.ease.out], [0.46, K.idle]], t, 30);
        f.pup.trailOn = t > 0.08 && t < 0.3 ? 'handF' : null;
        if (f.at(0.26)) { m.addEnt(new Shade(f)); splat(f.x + f.facing * 40, -80, 10); Au().play('swing', 0.8); }
        return t >= 0.46;
      },
      cancel(f) { f.pup.trailOn = null; },
    },
    {
      id: 'seal', name: 'Seal', cd: 7,
      desc: 'Stamps his red seal into the foe and dazes them. Every stroke he has left hanging cuts at that moment, all at once and harder.',
      icon: ICONS.seal,
      ai: { range: [0, 900], w: 0.8, cond: (f, o, d) => d < 120 || (f.strokes || []).some((s) => !s.dead && !s.cut) },
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        f.keys([[0, K.stampUp], [0.14, K.stampUp], [0.2, K.stamp, U.ease.out], [0.48, K.idle]], t, 40);
        if (f.at(0.2)) {
          const J = f.pup.J;
          f.hitbox({ ox: 62, oy: -84, hw: 58, hh: 52, life: 0.08, dmg: 18, kb: [160, -80], daze: 0.8, element: 'ink' });
          m.addEnt(new Stamp(J.hF.x + f.facing * 14, J.hF.y, 22));
          const n = callStrokes(f, m);
          if (n && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 190, '封', SEAL, 40);
          Au().play('thunk', 0.9); m.cam.shake(n ? 7 : 3);
        }
        return t >= 0.48;
      },
    },
    {
      id: 'enso', name: 'Enso', cd: 8,
      desc: 'Paints one circle round himself. Shots that touch it soak in, a blow struck at him while he paints is answered with the brush, and the finished circle pushes everyone out.',
      icon: ICONS.enso,
      ai: { stance: true, range: [0, 600], w: 0.5 },
      start(f, m) { f.vx = 0; f.face(); f.d.c = m.addEnt(new Circle(f, 0.44)); Au().play('whoosh', 0.8); },
      update(f, t, dt, m) {
        f.keys([[0, K.paint], [0.15, K.raise, U.ease.inOut], [0.3, K.sweep, U.ease.inOut], [0.44, K.paint], [0.62, K.idle]], t, 24);
        if (t < 0.46) {
          const cx = f.x, cy = f.y - 74;
          for (const e of m.ents) if (e.kind === 'proj' && !e.dead && e.owner !== f && Math.hypot(e.x - cx, e.y - cy) < 130) { e.die(m, 'wall'); splat(e.x, e.y, 6); }
        }
        if (f.at(0.46)) {
          f.hitbox({ attach: null, flip: false, x: f.x, y: f.y - 74, hw: 130, hh: 110, life: 0.08, dmg: 14, kb: [520, -380], kbDir: undefined, launch: true, element: 'ink' });
          for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; drops(f.x + Math.cos(a) * 112, f.y - 74 + Math.sin(a) * 112, 1, 260, a, 0.3); }
          Au().play('swing', 0.9); m.cam.shake(4);
        }
        return t >= 0.62;
      },
      /** struck while painting: he answers with the brush */
      onHitTaken(f, h, src, m) {
        if (f.st > 0.46 || f.d.answered || !src || src === f || h.kind === 'proj' || Math.abs(src.x - f.x) > 200) return undefined;
        f.d.answered = true;
        f.facing = U.sign(src.x - f.x) || f.facing;
        f.pup.snap(K.sweep);
        f.hitbox({ ox: 70, oy: -80, hw: 80, hh: 70, life: 0.08, dmg: 22, kb: [460, -520], launch: true, element: 'ink' });
        splat(src.x, src.y - 70, 10);
        if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 170, 'ANSWERED', SUMI_HEX, 22);
        Au().play('slash', 1);
        f.inv = Math.max(f.inv, 0.15);
        return null;
      },
      cancel(f) { if (f.d.c) f.d.c.dead = true; },
    },
  ];

  // ---------------- ultimate: Masterpiece ----------------
  class Scroll {
    constructor(c, d) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.d = d; this.t = 0; this.dead = false; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c) { this.d.paper = U.damp(this.d.paper, 0, 5, dt); if (this.d.paper < 0.02) this.dead = true; } }
    draw(ctx, m) {
      const d = this.d, V = m.cam.view();
      if (d.paper < 0.01) return;
      const cx = (V.x0 + V.x1) / 2, W = (V.x1 - V.x0 + 40) * Math.min(1, d.open);
      ctx.globalAlpha = d.paper * 0.94;
      ctx.fillStyle = PAPER; ctx.fillRect(cx - W / 2, V.y0 - 20, W, V.y1 - V.y0 + 40);
      // the rollers at its edges while it opens
      if (d.open < 1) for (const s of [-1, 1]) { ctx.fillStyle = '#7a5a3a'; ctx.fillRect(cx + s * W / 2 - 9, V.y0 - 20, 18, V.y1 - V.y0 + 40); }
      ctx.globalAlpha = 1;
      for (const s of d.strokes) s.draw(ctx, Math.min(1, (this.t - s.born) / 0.14), d.paper);
    }
  }
  /** the ultimate's circle round the foe, in front of them */
  class EnsoFx {
    constructor(c, d) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.d = d; this.t = 0; this.dead = false; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c && this.d.paper < 0.03) this.dead = true; }
    draw(ctx) { const d = this.d; if (d.enso > 0) enso(ctx, d.x, this.c.o.y - 74, 150, 18, d.enso, d.paper); }
  }
  function bamboo(x, h, lean) {
    const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push({ x: x + lean * u * u * 60, y: -h * u }); }
    return { born: 0, draw(ctx, p, a) {
      brushLine(ctx, pts, 13, a, p);
      if (p >= 1) { ctx.globalAlpha = a; ctx.strokeStyle = SUMI_HEX; ctx.lineWidth = 3; for (let i = 3; i < 14; i += 3) { const q = pts[i]; ctx.beginPath(); ctx.moveTo(q.x - 9, q.y); ctx.lineTo(q.x + 9, q.y); ctx.stroke(); } ctx.globalAlpha = 1;
        for (let i = 0; i < 3; i++) { const q = pts[6 + i * 3], s = i % 2 ? 1 : -1; brushLine(ctx, curve(q.x, q.y, q.x + s * 30, q.y - 10, q.x + s * 60, q.y + 14, 6), 8, a, 1); } }
    } };
  }
  function mountain(x, w, h) {
    const pts = curve(x - w, -10, x - w * 0.3, -h * 1.6, x, -h * 0.55, 10).concat(curve(x, -h * 0.55, x + w * 0.35, -h * 1.5, x + w, -10, 10).slice(1));
    return { born: 0, draw(ctx, p, a) { brushLine(ctx, pts, 22, a * 0.45, p); } };
  }
  function birds(x, y) {
    return { born: 0, draw(ctx, p, a) { for (let i = 0; i < 3; i++) { const bx = x + i * 34, by = y - (i % 2) * 18; brushLine(ctx, curve(bx - 12, by - 6, bx - 4, by - 2, bx, by + 2, 4).concat(curve(bx, by + 2, bx + 4, by - 2, bx + 12, by - 7, 4).slice(1)), 4, a, p); } } };
  }
  const ultimate = {
    name: 'Masterpiece',
    kanji: '傑作',
    desc: 'Unrolls the world into a blank scroll and paints the foe into it: bamboo, mountains, birds, every stroke a blow. He closes it with one circle and stamps his seal on them.',
    icon: ICONS.masterpiece,
    start(c, m) {
      const d = (c.d = { paper: 0, open: 0, strokes: [], pt: 0, si: -1, enso: 0, sealA: 0, scroll: null });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.dir = U.sign(c.o.x - c.f.x) || c.f.facing;
      d.x = U.clamp(c.o.x, 360, m.arena.width - 360);
      m.gradeT.dark = 0.0;
      d.scroll = m.addEnt(new Scroll(c, d));
      m.addEnt(new EnsoFx(c, d));
      Au().play('whoosh', 0.6);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, T = d.scroll ? d.scroll.t : t;
      const pt = d.pt; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      o.vx = o.vy = 0;
      o.x = U.damp(o.x, d.x, 3, dt);
      // the scroll unrolls across the world
      if (t < 0.7) {
        d.paper = U.damp(d.paper, 1, 6, dt); d.open = U.ease.out(t / 0.7);
        f.facing = dir; f.pose(K.raise, 8); o.pup.set(PO.look, 8);
        if (cross(0.05)) Au().play('creak', 0.6);
        m.focus = { x: (f.x + o.x) / 2, y: -170, z: 0.85, k: 3 };
        return false;
      }
      d.open = 1;
      // ten strokes, each one a blow, painting them into a landscape
      if (t < 3.3) {
        const i = Math.floor((t - 0.7) / 0.26);
        if (i !== d.si && i < 10) {
          d.si = i;
          const L = [
            () => mountain(d.x - 140, 300, 230), () => bamboo(d.x - 220, 380, 0.4), () => bamboo(d.x + 200, 420, -0.5),
            () => bamboo(d.x - 300, 300, 0.2), () => mountain(d.x + 260, 260, 180), () => birds(d.x + 60, -440),
            () => bamboo(d.x + 300, 330, -0.2), () => bamboo(d.x - 120, 260, 0.6), () => birds(d.x - 300, -500), () => mountain(d.x, 420, 300),
          ][i]();
          L.born = T; d.strokes.push(L);
          m.ultHit(c, 8, { stop: 0.03, shake: 5, sfx: i % 2 ? 'slash' : 'swing', power: 0.9 });
          splat(o.x + U.rand(-30, 30), o.y - U.rand(40, 110), 5);
          d.side = i % 2 ? 1 : -1;
        }
        const u = ((t - 0.7) % 0.26) / 0.26;
        f.x = U.damp(f.x, o.x + d.side * 150 + Math.sin(t * 9) * 30, 10, dt);
        f.y = U.damp(f.y, -40 - Math.abs(Math.sin(t * 5)) * 140, 8, dt); f.onGround = false; f.vy = 0;
        f.facing = U.sign(o.x - f.x) || dir; f.ghost(0.1);
        f.pose(u < 0.4 ? K.raise : K.sweep, 30); f.pup.trailOn = 'handF';
        SL.copyPose(TMP, PO.hurt); TMP[10] = Math.sin(t * 6) * 0.3; o.pup.set(TMP, 14);
        o.y = U.damp(o.y, -30, 3, dt); o.onGround = false;
        m.focus = { x: d.x, y: -220, z: 0.78, k: 3 };
        return false;
      }
      // one circle round them
      if (t < 4.1) {
        f.pup.trailOn = 'handF';
        d.enso = U.clamp((t - 3.3) / 0.6, 0, 1);
        const a = -2.2 + d.enso * TAU * 0.94;
        f.x = U.damp(f.x, o.x + Math.cos(a) * 150, 14, dt); f.y = U.damp(f.y, Math.min(-10, o.y - 74 + Math.sin(a) * 150 + 60), 14, dt);
        f.facing = U.sign(o.x - f.x) || dir; f.pose(K.paint, 30);
        if (cross(3.9)) { m.ultHit(c, 10, { stop: 0.06, shake: 10, sfx: 'slash', power: 1.4 }); splat(o.x, o.y - 74, 14); }
        m.focus = { x: o.x, y: -160, z: 1.0, k: 4 };
        return false;
      }
      // and the seal
      f.pup.trailOn = null;
      if (t < 4.5) {
        f.y = U.damp(f.y, 0, 12, dt); f.onGround = f.y > -2;
        f.x = U.damp(f.x, o.x - dir * 90, 10, dt); f.facing = dir;
        f.pose(K.stampUp, 12);
        m.focus = { x: o.x - dir * 40, y: -120, z: 1.25, k: 4 };
        return false;
      }
      f.pose(K.stamp, 40);
      if (cross(4.5)) {
        d.sealA = 1;
        m.addEnt(new Stamp(o.x, o.y - 74, 44));
        m.flash(SEAL_RGB, 0.35);
        Au().play('thunk', 1.2);
        m.ultFinish(c, 130, dir * 520, -700);
      }
      if (t > 4.7) d.paper = U.damp(d.paper, 0, 3, dt);
      return t >= 5.3;
    },
  };
  const TMP = new Array(14).fill(0);

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.12, lunge: 50, trail: 'handF', trailT: [0.02, 0.11],
      keys: [[0, K.backA], [0.08, K.backB, U.ease.out], [0.26, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 70, oy: -88, hw: 58, hh: 36, dmg: 17, kb: [200, -60], stun: 0.3 }],
    },
    {
      dur: 0.28, cancel: 0.14, lunge: 55, trail: 'handF', trailT: [0.03, 0.13],
      keys: [[0, K.thrustA], [0.09, K.thrust, U.ease.out], [0.28, K.idle]],
      hits: [{ t: 0.09, life: 0.08, ox: 86, oy: -84, hw: 64, hh: 30, dmg: 18, kb: [240, -60], stun: 0.32 }],
    },
    {
      dur: 0.32, cancel: 0.16, lunge: 55, trail: 'handF', trailT: [0.04, 0.16],
      keys: [[0, K.lowA], [0.11, K.low, U.ease.out], [0.32, K.idle]],
      hits: [{ t: 0.11, life: 0.08, ox: 74, oy: -30, hw: 70, hh: 34, dmg: 20, kb: [200, -380], stun: 0.38 }],
      fx(f) { if (f.at(0.11)) drops(f.x + f.facing * 80, -10, 6, 260); },
    },
    {
      // a rising stroke that launches them, and stays hanging in the air
      dur: 0.5, cancel: 0.3, lunge: 40, trail: 'handF', trailT: [0.05, 0.2],
      keys: [[0, K.lowA], [0.12, K.upB, U.ease.out], [0.36, K.upB], [0.5, K.idle]],
      hits: [{ t: 0.12, life: 0.1, ox: 72, oy: -110, hw: 70, hh: 90, dmg: 29, kb: [260, -860], launch: true, heavy: true }],
      fx(f) {
        if (f.at(0.12)) {
          const x = f.x, F = f.facing;
          f.m.addEnt(new Stroke(f, curve(x + F * 40, f.y - 10, x + F * 100, f.y - 80, x + F * 70, f.y - 230, 12), 16, 3.2, 10));
          Au().play('slash', 0.7);
        }
      },
    },
  ];
  const air = {
    // an overhead smash with the brush
    dur: 0.38, cancel: 0.26, grav: 0.6, trail: 'handF', trailT: [0.04, 0.2],
    keys: [[0, K.airA], [0.1, K.airB, U.ease.out], [0.38, PO.fall]],
    hits: [{ t: 0.1, life: 0.12, ox: 60, oy: -40, hw: 60, hh: 60, dmg: 22, kb: [220, 300], stun: 0.35 }],
    fx(f) { if (f.at(0.1)) drops(f.x + f.facing * 60, f.y - 40, 6, 280, Math.PI / 2, 0.8); },
  };

  // ---------------- the CPU paints, then stamps ----------------
  function think(ai, f, o, c) {
    const ok = (i) => f.cds[i] <= 0 && f.abilityOK(i);
    const melee = () => { ai.press('attack'); ai.comboT = 0.9; ai.comboPress = 0.12; ai.mx = 0; };
    // stamped and dazed, or stuck in a puddle: step in and paint on them
    if ((o.daze > 0 || o.state === 'hurt' || o.mire > 0) && c.dist <= 105 && Math.abs(c.dy) < 70 && Math.random() < 0.85) { melee(); return true; }
    if ((o.daze > 0.2 || o.mire > 0) && c.dist > 105 && c.dist < 340 && f.dashCd <= 0 && Math.random() < 0.6) { ai.mx = c.dir; ai.moveT = 0.2; ai.press('dash'); return true; }
    const hanging = (f.strokes || []).filter((s) => !s.dead && !s.cut);
    // the foe standing in a wet stroke: call it
    if (ok(3) && hanging.some((s) => s.pts.some((p) => Math.abs(p.x - o.x) < 50 && Math.abs(p.y - (o.y - 70)) < 90)) && Math.random() < 0.6) { ai.press('ab', 3); return true; }
    if (ok(0) && c.dist < 220 && Math.abs(c.dy) < 140 && Math.random() < 0.25) { ai.press('ab', 0); return true; }
    return false;
  }

  const introKeys = [[0, K.bow], [0.6, K.bow], [0.9, K.raise, U.ease.out], [1.15, K.sweep, U.ease.out], [1.45, K.idle]];
  const vicKeys = [[0, K.idle], [0.4, K.paint, U.ease.out], [1.2, K.sweep, U.ease.out], [1.6, K.victory], [2.6, K.bow, U.ease.inOut], [3.1, K.victory]];

  const SUMI = {
    id: 'sumi',
    name: 'SUMI',
    title: 'The Last Stroke',
    kanji: '墨',
    element: 'ink',
    elementRGB: SUMI_RGB,
    ghostColor: 'rgb(38,36,46)',
    trailRGB: SUMI_RGB,
    bio: 'For years he sat in the cheap seats with a scroll on his knees and painted every tournament: every champion, every final blow. He has filled a whole wall with other people winning. Now he wants to paint one from closer up.',
    unlock: {
      hint: 'Watch three tournaments all the way through. Somebody in the cheap seats has been painting every one of them.',
      when: (ev, S) => S.tourneys >= 3,
    },
    style: { color: SLATE, colorBack: SLATE_B, glowRGB: SUMI_RGB, width: 6 },
    colors: { main: SLATE, light: '#e6e2f0', dark: '#22202c' },
    stats: { hp: 1510, speed: 510, jump: 1000, toughness: 0.86 },
    dash: { speed: 1300, dur: 0.18, cd: 0.5, air: 1 },
    ai: { range: [50, 230], abilityRate: 1.05, retreat: 0.2, dashRate: 1.1, counter: 4, antiProj: 4, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.raise, portrait: K.portrait, victory: K.victory, runArms: [1.0, 1.2, 0.4, 1.6] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      hair(ctx, pup, J, alpha) { headband(ctx, pup, J, alpha); },
      weapon(ctx, pup, J, alpha) { brush(ctx, J, alpha, true); },
    },
    ambient(f, dt) {
      if (!f.m) return;
      f.dmgMult = KIT;
      if (f.onGround && (f.state === 'idle' || f.state === 'run') && Math.random() < dt * 1.2) { const J = f.pup.J; FX.add({ type: 'hot', x: J.hF.x + f.facing * 60, y: J.hF.y, vx: 0, vy: 20, ay: 900, floor: 0, life: 0.6, size: 3, size1: 1.5, color: SUMI_RGB, add: false }); }
    },
    dashFx(f) { drops(f.x, -6, 5, 200); Au().play('whoosh', 0.35); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.95)) { const F = f.facing; f.m.addEnt(new Stroke(f, curve(f.x + F * 20, -170, f.x + F * 180, -190, f.x + F * 200, -30, 16), 14, 1.2, 0)); Au().play('slash', 0.6); }
    },
    victory(f, tmp, t) {
      SL.samplePose(vicKeys, t % 3.6, tmp);
      if (f.at(1.2) || (t % 3.6 > 1.2 && t % 3.6 - 1.2 < 1 / 60)) drops(f.x + f.facing * 60, -60, 5, 200);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(SUMI);
  SL.SumiKit = { K, SUMI_RGB, SUMI_HEX, PAPER, PAPER_RGB, SEAL, SEAL_RGB, drops, splat, brushLine, curve, seal, enso, bamboo, mountain, birds, Stamp };
})();
