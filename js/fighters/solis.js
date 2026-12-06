/* =====================================================================
   SOLIS — The High Noon (sun)
   Keeper of the Dawn Gong on the highest peak in the east. He has rung
   it every morning of his life, and he's fairly sure that's why the sun
   comes up. Cheerful, loud, and very, very bright.

   GLARE: his light gets in the foe's eyes. Every light-touched hit builds
   GLARE on them (a gold ring round their head; light even gets past a
   guard, a little). When it's full they're BLINDED for a couple of
   seconds: they can't guard, and they can't see him (the CPU swings at
   wherever he stood when the light hit). That's when he goes all in.
   ===================================================================== */
(function () {
  'use strict';
  /** how hard his whole kit hits, against the cast's own build-ups (tide, chips, strings...) */
  const KIT = 1.2;
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const GOLD = '255,184,48', GOLD_HEX = '#ffb830', SUN = '#ffc93a', CORE = '#fff7d8', RAY = '#ff9a1f';
  const BODY = '#ffefc6', BODY_B = '#f2cf7e';
  const BLIND_T = 1.5;

  // ---------------- light effects ----------------
  /** a four-point glint */
  function glint(x, y, size, rgb) { FX.add({ type: 'flare', x, y, rot: Math.random() * 0.4, life: 0.3, size: size || 18, color: rgb || GOLD, add: false }); }
  /** motes of light thrown out from a point */
  function sparkle(x, y, n, spd) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(0.4, 1) * (spd || 300);
      FX.add({ type: 'mote', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3, life: U.rand(0.3, 0.6), size: U.rand(2.5, 4.5), rot: Math.random() * 6, vr: U.rand(-10, 10), color: Math.random() < 0.5 ? '255,236,160' : GOLD, add: false });
    }
  }
  /** a burst of light: a ring, rays and a glint */
  function burst(x, y, r, n) {
    FX.ring(x, y, { r0: 8, r1: r || 90, life: 0.28, color: GOLD, w: 5, add: false });
    FX.ring(x, y, { r0: 4, r1: (r || 90) * 0.6, life: 0.2, color: '255,246,214', w: 3, add: false });
    for (let i = 0; i < (n || 8); i++) {
      const a = (i / (n || 8)) * TAU + Math.random() * 0.3;
      FX.add({ type: 'line', x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 14, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, drag: 6, rot: a, len: U.rand(18, 30), size: 3, life: 0.22, color: '255,210,90', add: false });
    }
    glint(x, y, 26);
  }

  /** the sun: a disc with alternating rays, spinning (used for his halo, the thrown disc and the ultimate) */
  function drawSun(ctx, x, y, r, spin, a, rays) {
    if (a <= 0.01) return;
    const n = rays || 12;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y); ctx.rotate(spin || 0);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const ang = (i / (n * 2)) * TAU, rr = i % 2 ? r * 1.08 : r * (i % 4 ? 1.55 : 1.4);
      ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = RAY; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, r * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = SUN; ctx.fill(); ctx.stroke();
    ctx.fillStyle = CORE;
    ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.25, r * 0.45, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** the halo behind his head, unless it's off being thrown */
  function halo(ctx, pup, J, alpha) {
    const show = pup.fx.halo === undefined ? 1 : pup.fx.halo;
    if (show <= 0.01) return;
    const s = J.s, x = J.head.x - J.fw.x * 7 * s - J.up.x * 2 * s, y = J.head.y - J.fw.y * 7 * s - J.up.y * 2 * s;
    const glow = pup.fx.blaze || 0;
    if (glow > 0.05) {
      ctx.globalAlpha = alpha * glow * 0.35;
      ctx.fillStyle = '#ffe9a0';
      ctx.beginPath(); ctx.arc(x, y, 34 * s, 0, TAU); ctx.fill();
    }
    drawSun(ctx, x, y, 13 * s * show, pup.t * 0.8, alpha * show, 10);
    // the eclipse: the moon slides across it
    const ec = pup.fx.eclipse || 0;
    if (ec > 0.01) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#2a2430'; ctx.strokeStyle = '#fff4c8'; ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.arc(x + (1 - ec) * 26 * s, y, 13.5 * s, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  /** a sash tied at the waist, two short tails */
  function sash(ctx, pup, J, alpha) {
    const s = J.s, hx = J.hip.x, hy = J.hip.y - 2 * s, f = J.facing, t = pup.t;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = INK; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx - 6 * s, hy); ctx.lineTo(hx + 6 * s, hy); ctx.stroke();
    ctx.strokeStyle = RAY; ctx.lineWidth = 4.6 * s;
    ctx.beginPath(); ctx.moveTo(hx - 6 * s, hy); ctx.lineTo(hx + 6 * s, hy); ctx.stroke();
    for (let i = 0; i < 2; i++) {
      const w = Math.sin(t * 6 + i) * 3 * s, ex = hx - f * (12 + i * 5) * s, ey = hy + (14 - i * 3) * s + w;
      ctx.strokeStyle = INK; ctx.lineWidth = 4.4 * s;
      ctx.beginPath(); ctx.moveTo(hx - f * 3 * s, hy); ctx.quadraticCurveTo(hx - f * 9 * s, hy + 4 * s, ex, ey); ctx.stroke();
      ctx.strokeStyle = i ? '#ffd24a' : RAY; ctx.lineWidth = 2.6 * s;
      ctx.beginPath(); ctx.moveTo(hx - f * 3 * s, hy); ctx.quadraticCurveTo(hx - f * 9 * s, hy + 4 * s, ex, ey); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // ---------------- GLARE ----------------
  /** light in the foe's eyes: build it up; full = BLINDED */
  function addGlare(f, o, n) {
    if (!f || !o || o === f || o.hp <= 0 || o.blind > 0 || !f.m || f.m.phase !== 'fight') return;
    o.glare = Math.min(1, (o.glare || 0) + n * (o.glareCool > 0 ? 0.35 : 1));
    o.glareT = 3.2;
    if (o.glare >= 1) blindFoe(f, o, BLIND_T);
  }
  function blindFoe(f, o, dur) {
    o.glare = 0;
    o.blind = Math.max(o.blind, dur);
    o.blindX = f.x;
    o.glareCool = dur + 5;
    if (o.state === 'block') o.setState('idle', true);
    const c = o.center();
    burst(c.x, c.y - 30, 110, 12);
    FX.text(o.x, o.y - 165, 'BLINDED!', '#ffe27a', 36);
    if (f.m) { f.m.flash('255,250,220', 0.25); f.m.cam.shake(5); }
    Au().play('chime', 0.8);
  }
  /** glare carried on a hitbox (a guard only stops some of the light) */
  const G = (n) => function (tg, res, h) { addGlare(h.owner, tg, res === 'block' ? n * 0.6 : n); };
  /** ...and on a projectile */
  const PG = (n) => function (p, o, res) { addGlare(p.owner, o, res === 'block' ? n * 0.6 : n); };

  /** the gold ring of glare round the foe's head (and its fade) */
  class Glare {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.t = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt;
      const o = m.opp(this.f);
      if (!o) return;
      if (o.glareT > 0) o.glareT -= dt;
      else if (o.glare > 0) o.glare = Math.max(0, o.glare - dt * 0.35);
      if (o.glareCool > 0) o.glareCool -= dt;
      if (o.blind > 0 && Math.random() < dt * 16) { const c = o.pup.J.head; FX.add({ type: 'mote', x: c.x + U.rand(-16, 16), y: c.y + U.rand(-16, 10), vx: U.rand(-40, 40), vy: -U.rand(30, 90), life: 0.5, size: 3, rot: Math.random() * 6, vr: 8, color: '255,236,160', add: false }); }
    }
    draw(ctx, m) {
      const o = m.opp(this.f);
      if (!o || !(o.glare > 0.01) || o.blind > 0 || o.hp <= 0 || o.kv) return;
      const J = o.pup.J, x = J.head.x, y = J.head.y, r = 20 * J.s, g = o.glare;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * g); ctx.stroke();
      ctx.strokeStyle = g > 0.7 ? '#fff1a8' : SUN; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * g); ctx.stroke();
      // the closer to full, the more it flickers
      if (g > 0.6) {
        ctx.globalAlpha = (g - 0.6) * 2 * (0.5 + 0.5 * Math.sin(this.t * 18));
        ctx.fillStyle = '#fff6cf';
        ctx.beginPath(); ctx.arc(x + J.fw.x * 4, y + J.fw.y * 4, 9 * J.s, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.1, -0.05, 1.0, 1.35, 0.45, 1.6, 0.42, -0.5, -0.36, -0.28),
    portrait: P(0.02, -0.12, 0.25, 0.4, -0.25, 0.4, 0.12, -0.05, -0.12, -0.05),
    cutin: P(-0.12, -0.42, 2.95, 0.15, 2.7, 0.2, 0.3, -0.2, -0.3, -0.1),
    palmA: P(-0.1, 0.0, 0.55, 1.9, 1.0, 1.4, 0.45, -0.5, -0.4, -0.3),
    palmB: P(0.35, 0.05, 1.65, 0.0, -0.4, 1.2, 0.72, -0.6, -0.5, -0.3),
    crossA: P(0.1, 0.0, 0.9, 1.5, 0.2, 1.8, 0.5, -0.5, -0.4, -0.3),
    crossB: P(0.42, 0.05, 0.3, 1.2, 1.7, 0.0, 0.78, -0.6, -0.52, -0.2),
    kneeA: P(0.0, 0.0, 1.2, 1.3, -0.5, 1.4, 0.9, -1.6, -0.3, -0.2),
    kneeB: P(-0.22, -0.15, 2.2, 0.6, -1.0, 0.8, 2.05, -2.3, -0.3, -0.3),
    noonA: P(-0.15, 0.0, -0.3, 2.2, -0.4, 2.2, 0.5, -0.6, -0.45, -0.3),
    noonB: P(0.42, 0.05, 1.62, 0.0, 1.45, 0.1, 0.88, -0.75, -0.56, -0.3),
    airA: P(-0.1, 0.0, 2.4, 0.8, -1.2, 0.8, 1.2, -1.6, -0.4, -1.0),
    airB: P(0.35, 0.1, 0.8, 0.6, 1.8, 0.5, 1.35, -0.1, -0.5, -1.2),
    dawn: P(0.62, 0.3, 0.4, 0.6, -0.3, 0.6, 1.5, -2.2, -0.4, -1.6),
    rise: P(-0.25, -0.35, 3.0, 0.1, -0.8, 0.6, 1.25, -1.85, -0.3, -0.4),
    noon: P(-0.15, -0.35, 2.4, 0.1, -2.4, 0.1, 0.6, -0.9, -0.5, -0.8),
    throwA: P(-0.2, -0.1, 2.9, 1.3, -0.2, 1.2, 0.4, -0.4, -0.42, -0.3),
    throwB: P(0.45, 0.0, 1.75, 0.1, -0.6, 0.8, 0.82, -0.6, -0.6, -0.2),
    catch: P(-0.1, -0.3, 2.7, 0.5, 0.4, 1.3, 0.4, -0.4, -0.4, -0.3),
    beamA: P(0.0, 0.0, 0.8, 1.6, 0.9, 1.5, 0.5, -0.5, -0.45, -0.3),
    beamB: P(0.18, 0.0, 1.56, 0.05, 1.25, 0.4, 0.62, -0.5, -0.56, -0.2),
    eclipse: P(-0.05, 0.25, 1.9, 2.25, 1.7, 2.35, 0.45, -0.5, -0.4, -0.3),
    flare: P(-0.15, -0.3, 2.3, 0.1, -2.3, 0.1, 0.55, -0.4, -0.45, -0.3),
    point: P(-0.1, -0.25, 2.75, 0.1, 0.3, 1.0, 0.45, -0.4, -0.4, -0.3),
    pull: P(0.45, 0.1, 1.05, 0.1, 0.4, 1.2, 0.72, -0.6, -0.5, -0.3),
    victory: P(0.0, -0.22, 2.9, 0.3, 2.7, 0.3, 0.15, -0.05, -0.12, -0.05),
    bow: P(0.62, 0.4, 1.25, 1.95, 1.05, 2.05, 0.2, -0.1, -0.15, -0.05),
    stance: P(0.05, -0.1, 1.5, 0.2, 0.3, 1.9, 0.55, -0.5, -0.5, -0.3),
  };

  // ---------------- entities ----------------
  /** a beam of light from (x, y) along ang */
  class Beam {
    constructor(f, x, y, ang, len, life) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.x = x; this.y = y; this.ang = ang; this.len = len; this.life = life; this.t = 0; this.dead = false; }
    update(dt) {
      this.t += dt;
      if (Math.random() < dt * 50) { const u = Math.random(); sparkle(this.x + Math.cos(this.ang) * this.len * u, this.y + Math.sin(this.ang) * this.len * u, 1, 160); }
      if (this.t > this.life) this.dead = true;
    }
    draw(ctx) {
      const k = this.t / this.life, grow = Math.min(1, this.t / 0.06), a = k > 0.75 ? (1 - k) / 0.25 : 1;
      const w = (26 + Math.sin(this.t * 60) * 3) * (k > 0.75 ? a : 1), L = this.len * grow;
      ctx.save();
      ctx.translate(this.x, this.y); ctx.rotate(this.ang);
      ctx.globalAlpha = a;
      ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-6, -w / 2 - 3, L + 6, w + 6, (w + 6) / 2); ctx.fill();
      ctx.fillStyle = SUN; ctx.beginPath(); ctx.roundRect(-4, -w / 2, L + 2, w, w / 2); ctx.fill();
      ctx.fillStyle = CORE; ctx.beginPath(); ctx.roundRect(0, -w * 0.22, L - 4, w * 0.44, w * 0.22); ctx.fill();
      // a flare at the palm
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, w * 0.7, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
  /** a bright mark on the floor where the prominence will come down */
  class Mark {
    constructor(f, d) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.d = d; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.d.markOff) this.dead = true; }
    draw(ctx) {
      const x = this.d.tx, p = 0.5 + 0.5 * Math.sin(this.t * 22);
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.35 * p;
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); ctx.ellipse(x, -2, 62, 12, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = '#fff6d0';
      ctx.beginPath(); ctx.ellipse(x, -2, 26, 5, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
  /** a loop of plasma arching from x0 to x1 (grows, lands, then fades) */
  class Arch {
    constructor(f, x0, x1, h) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.x0 = x0; this.x1 = x1; this.h = h; this.t = 0; this.grow = 0.16; this.life = 0.6; this.dead = false; }
    point(u) {
      const x = U.lerp(this.x0, this.x1, u), y = -Math.sin(u * Math.PI) * this.h;
      return { x, y };
    }
    update(dt) {
      this.t += dt;
      if (this.t < this.grow && Math.random() < dt * 60) { const p = this.point(this.t / this.grow); FX.add({ type: 'fire', x: p.x, y: p.y, vx: U.rand(-40, 40), vy: U.rand(-60, 0), life: 0.35, size: 16, size1: 3 }); }
      if (this.t > this.life) this.dead = true;
    }
    draw(ctx) {
      const u1 = Math.min(1, this.t / this.grow), fade = this.t > this.life - 0.2 ? (this.life - this.t) / 0.2 : 1;
      const N = 24;
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalAlpha = fade;
      const path = () => { ctx.beginPath(); for (let i = 0; i <= N; i++) { const p = this.point((i / N) * u1); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); } };
      path(); ctx.strokeStyle = INK; ctx.lineWidth = 30; ctx.stroke();
      path(); ctx.strokeStyle = RAY; ctx.lineWidth = 25; ctx.stroke();
      path(); ctx.strokeStyle = SUN; ctx.lineWidth = 15; ctx.stroke();
      path(); ctx.strokeStyle = CORE; ctx.lineWidth = 6; ctx.stroke();
      // little loops of plasma along it
      for (let i = 1; i < 6; i++) {
        const u = (i / 6) * u1, p = this.point(u), r = 10 + Math.sin(this.t * 20 + i) * 3;
        ctx.strokeStyle = SUN; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y - 14, r, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
      }
      ctx.restore();
    }
  }
  /** the ultimate's sky: night, then a sun that climbs to noon and falls */
  class Sky {
    constructor(c, d) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.d = d; this.t = 0; this.dead = false; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c) { this.d.night = U.damp(this.d.night, 0, 4, dt); this.d.sunA = U.damp(this.d.sunA, 0, 4, dt); if (this.d.night < 0.02 && this.d.sunA < 0.02) this.dead = true; } }
    draw(ctx, m) {
      const d = this.d, V = m.cam.view();
      if (d.night > 0.01) {
        ctx.globalAlpha = d.night;
        const g = ctx.createLinearGradient(0, V.y0, 0, 0);
        g.addColorStop(0, '#141026'); g.addColorStop(1, '#3a2a4a');
        ctx.fillStyle = g; ctx.fillRect(V.x0 - 20, V.y0 - 20, V.x1 - V.x0 + 40, -V.y0 + 20);
        // dawn creeping up from the horizon as the sun comes
        ctx.globalAlpha = d.night * d.dawn;
        const g2 = ctx.createLinearGradient(0, -420, 0, 0);
        g2.addColorStop(0, 'rgba(255,170,60,0)'); g2.addColorStop(1, 'rgba(255,170,60,0.85)');
        ctx.fillStyle = g2; ctx.fillRect(V.x0 - 20, -420, V.x1 - V.x0 + 40, 420);
        ctx.globalAlpha = 1;
      }
      if (d.sunA > 0.01) {
        // a great soft glow, then the sun itself (only above the horizon until it falls)
        ctx.save();
        if (!d.falling) { ctx.beginPath(); ctx.rect(V.x0 - 20, V.y0 - 20, V.x1 - V.x0 + 40, -V.y0 + 20); ctx.clip(); }
        ctx.globalAlpha = d.sunA * 0.25;
        ctx.fillStyle = '#ffe9a0';
        ctx.beginPath(); ctx.arc(d.sx, d.sy, d.sr * 2.2, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        drawSun(ctx, d.sx, d.sy, d.sr, this.t * 0.4, d.sunA, 16);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---------------- element ----------------
  SL.Elements.sun = {
    rgb: GOLD, card: 'mote', sfx: 'hit',
    hit(x, y, p) { glint(x, y, 14 + 10 * p); sparkle(x, y, Math.round(2 + 4 * p), 260); if (p > 1) FX.ring(x, y, { r0: 6, r1: 50 * p, life: 0.2, color: GOLD, w: 4, add: false }); },
    jump(x, y) { FX.ring(x, y, { r0: 8, r1: 46, life: 0.25, color: GOLD, w: 3, flat: 0.35, add: false }); sparkle(x, y, 4, 200); },
    mote(x, y, vx, vy) { FX.add({ type: 'mote', x, y, vx, vy, life: 0.4, size: 4, rot: Math.random() * 6, vr: 10, color: '255,226,130', add: false }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.sun = function (x, y, vx, vy) {
      if (Math.random() < 0.5) FX.add({ type: 'mote', x, y, vx: vx * 0.12 + U.rand(-40, 40), vy: vy * 0.12 - U.rand(20, 80), drag: 3, life: U.rand(0.25, 0.45), size: U.rand(2.4, 3.6), rot: Math.random() * 6, vr: U.rand(-10, 10), color: Math.random() < 0.5 ? '255,236,160' : GOLD, add: false });
      if (Math.random() < 0.18) glint(x, y, 12);
    };
  }

  // ---------------- icons ----------------
  const ICONS = {
    beam(ctx, s) { ctx.beginPath(); ctx.arc(-0.3 * s, 0, 0.16 * s, 0, TAU); ctx.fill(); ctx.fillRect(-0.3 * s, -0.09 * s, 0.76 * s, 0.18 * s); },
    disc(ctx, s) {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 0.26 : 0.42; ctx.lineTo(Math.cos(a) * r * s, Math.sin(a) * r * s); }
      ctx.closePath(); ctx.fill();
    },
    rise(ctx, s) {
      ctx.beginPath(); ctx.arc(0, 0.22 * s, 0.26 * s, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-0.44 * s, 0.24 * s, 0.88 * s, 0.06 * s);
      ctx.lineWidth = 0.08 * s; ctx.lineCap = 'round';
      for (const a of [-2.4, -1.57, -0.74]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.34 * s, 0.22 * s + Math.sin(a) * 0.34 * s); ctx.lineTo(Math.cos(a) * 0.5 * s, 0.22 * s + Math.sin(a) * 0.5 * s); ctx.stroke(); }
    },
    eclipse(ctx, s) {
      ctx.beginPath(); ctx.arc(0, 0, 0.36 * s, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(0.12 * s, -0.04 * s, 0.32 * s, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    },
    arch(ctx, s) {
      ctx.lineWidth = 0.13 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0.3 * s, 0.38 * s, Math.PI, 0); ctx.stroke();
      ctx.fillRect(-0.46 * s, 0.34 * s, 0.92 * s, 0.06 * s);
    },
    sunfall(ctx, s) {
      ctx.beginPath(); ctx.arc(0, -0.05 * s, 0.3 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.08 * s; ctx.lineCap = 'round';
      for (const x of [-0.24, 0, 0.24]) { ctx.beginPath(); ctx.moveTo(x * s, -0.5 * s); ctx.lineTo(x * s, -0.4 * s); ctx.stroke(); }
      ctx.fillRect(-0.46 * s, 0.38 * s, 0.92 * s, 0.06 * s);
    },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'beam', name: 'Sunbeam', cd: 3.6,
      desc: 'Focuses the light in his palm and fires a beam straight across the stage that burns through the foe several times (and leaves plenty of GLARE). In the air, or at a foe in the air, he angles it at them.',
      icon: ICONS.beam,
      ai: { range: [150, 820], w: 1.0, cond: (f, o) => o.state !== 'down' && o.state !== 'getup' },
      start(f) { f.vx *= 0.2; f.face(); f.d.air = !f.onGround; if (f.d.air) { f.vy = -120; f.grav = 0.15; } Au().play('charge', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        f.keys([[0, K.beamA], [0.2, K.beamB, U.ease.out], [0.56, K.beamB], [0.66, K.idle]], t, 40);
        if (t < 0.2) {
          f.face();
          if (Math.random() < dt * 30) { const J = f.pup.J; glint(J.hF.x + U.rand(-6, 6), J.hF.y + U.rand(-6, 6), 12); }
          return false;
        }
        if (!d.fired) {
          d.fired = true;
          f.vy = 0; f.grav = 0;
          const J = f.pup.J, sx = J.hF.x + f.facing * 6, sy = J.hF.y;
          let ang = f.facing > 0 ? 0 : Math.PI;
          // angle it at a foe off the ground, or down at them from the air
          const c = o.center();
          if (d.air || !o.onGround) ang = Math.atan2(U.clamp(c.y - sy, -520, 520), c.x - sx);
          if (Math.cos(ang) * f.facing < 0.35) ang = Math.atan2(Math.sin(ang) > 0 ? 0.9 : -0.9, f.facing * 0.4);
          // reach the wall (or the floor)
          let len = 1000;
          const cx = Math.cos(ang), cy = Math.sin(ang);
          if (cx > 0.01) len = Math.min(len, (m.arena.width - sx) / cx);
          if (cx < -0.01) len = Math.min(len, -sx / cx);
          if (cy > 0.01) len = Math.min(len, (-sy) / cy + 4);
          m.addEnt(new Beam(f, sx, sy, ang, len, 0.4));
          const shared = new Map(), N = Math.ceil(len / 60);
          for (let i = 0; i < N; i++) {
            const u = (i + 0.5) / N;
            f.hitbox({ attach: null, flip: false, x: sx + cx * len * u, y: sy + cy * len * u, hw: 34, hh: 26, life: 0.36, multi: 0.1, hit: shared, dmg: 7, kb: [70, -40], stun: 0.28, kbDir: U.sign(cx) || f.facing, chipK: 0.25, onHit: G(0.11) });
          }
          burst(sx, sy, 60, 6);
          Au().play('fire', 0.6); Au().play('zap', 0.4);
          m.cam.shake(4);
        }
        f.vx = 0; f.vy = 0;
        if (t >= 0.56) f.grav = d.air ? 0.6 : 1;
        return t >= 0.66;
      },
    },
    {
      id: 'disc', name: 'Sun Disc', cd: 5,
      desc: 'Takes the sun off the back of his head and throws it like a discus. It cuts out across the stage, turns, and comes spinning back to him, hitting on the way out and on the way back.',
      icon: ICONS.disc,
      ai: { range: [110, 640], w: 1.0, cond: (f) => !f.disc },
      start(f) { f.vx *= 0.3; f.face(); if (!f.onGround) { f.vy = -120; f.grav = 0.4; } Au().play('whoosh', 0.5); },
      update(f, t, dt, m) {
        f.keys([[0, K.throwA], [0.16, K.throwB, U.ease.out], [0.42, K.idle]], t, 40);
        if (f.at(0.16)) {
          const J = f.pup.J, o = f.opp, dir = f.facing;
          const sx = J.hF.x, sy = Math.min(J.hF.y, f.y - 70);
          const ty = U.clamp(o.center().y - sy, -260, 160);
          f.pup.fx.halo = 0;
          f.disc = f.proj({
            x: sx, y: sy, vx: dir * 1180, vy: ty * 1.2, r: 26, life: 3, dmg: 13, kb: [180, -140], stun: 0.34, pierce: true, groundDie: false, clashable: false,
            src: f, dir, spin: 0, back: false,
            onUpdate(p, pdt, mm) {
              p.spin += pdt * 20 * p.dir;
              if (p.owner !== p.src) return; // blown back by someone: it's theirs now
              if (!p.back) {
                p.vx -= p.dir * 2000 * pdt;
                p.vy *= Math.pow(0.1, pdt);
                if (U.sign(p.vx) !== p.dir || p.t > 0.75) { p.back = true; p.hit = new Map(); Au().play('whoosh', 0.4); }
              } else {
                // home back to the head it came from
                const s = p.src, hx = s.x - s.facing * 6, hy = s.y - 92;
                const dx = hx - p.x, dy = hy - p.y, L = Math.hypot(dx, dy) || 1, sp = Math.min(1300, 500 + p.t * 700);
                p.vx = U.damp(p.vx, (dx / L) * sp, 8, pdt); p.vy = U.damp(p.vy, (dy / L) * sp, 8, pdt);
                if (L < 46 || s.hp <= 0) { p.caught = true; p.dead = true; s.pup.fx.halo = 1; glint(hx, hy, 22); Au().play('chime', 0.3); }
              }
              if (Math.random() < pdt * 30) FX.add({ type: 'mote', x: p.x, y: p.y, vx: -p.vx * 0.1, vy: -p.vy * 0.1, drag: 3, life: 0.3, size: 3, rot: Math.random() * 6, vr: 8, color: '255,226,130', add: false });
            },
            onHit: PG(0.2),
            onDie(p) { if (!p.caught) burst(p.x, p.y, 50, 6); },
            render(ctx, p) { drawSun(ctx, p.x, p.y, 17, p.spin, 1, 10); },
          });
          Au().play('throw', 0.8);
        }
        return t >= 0.42;
      },
    },
    {
      id: 'rise', name: 'Sunrise', cd: 5,
      desc: 'Drops low like the sun on the horizon, then comes up with a rising palm that launches the foe and carries him up after them. At the top of the climb, a flash of light keeps them up there.',
      icon: ICONS.rise,
      ground: true,
      ai: { range: [0, 150], w: 1.3, cond: (f, o, d, dy) => dy > -240 && o.state !== 'down' && o.state !== 'getup' },
      start(f) { f.vx = 0; f.face(); Au().play('charge', 0.4); },
      update(f, t, dt, m) {
        const d = f.d;
        if (t < 0.12) {
          f.pose(K.dawn, 40); f.face();
          f.vx = Math.abs(f.opp.x - f.x) > 70 ? f.facing * 420 : 0;
          if (Math.random() < dt * 40) FX.add({ type: 'mote', x: f.x + U.rand(-30, 30), y: -U.rand(2, 10), vx: U.rand(-60, 60), vy: -U.rand(60, 160), life: 0.4, size: 3, rot: 0, vr: 8, color: '255,210,90', add: false });
          return false;
        }
        if (!d.up) {
          d.up = true;
          f.onGround = false; f.vy = -1080; f.vx = f.facing * 150;
          d.hb = f.hitbox({ ox: 32, oy: -70, hw: 52, hh: 84, life: 0.2, dmg: 20, kb: [90, -1080], launch: true, onHit: G(0.14) });
          FX.ring(f.x, -4, { r0: 10, r1: 110, life: 0.3, color: GOLD, w: 5, flat: 0.3, add: false });
          sparkle(f.x, -10, 8, 300);
          Au().play('whoosh', 1); Au().play('fire', 0.4);
        }
        if (t < 0.36) { f.pose(K.rise, 40); f.pup.trailOn = 'handF'; return false; }
        if (!d.top) {
          d.top = true; f.pup.trailOn = null;
          f.vy = Math.min(f.vy, -120); f.grav = 0.5;
          f.hitbox({ ox: 40, oy: -64, hw: 88, hh: 86, life: 0.1, dmg: 12, kb: [160, -560], launch: true, onHit: G(0.3) });
          burst(f.x + f.facing * 30, f.y - 70, 120, 10);
          m.flash('255,246,214', 0.15);
          Au().play('chime', 0.6);
        }
        f.pose(K.noon, 30);
        f.pup.fx.blaze = 1;
        return t >= 0.52;
      },
      cancel(f) { f.pup.trailOn = null; },
    },
    {
      id: 'eclipse', name: 'Eclipse', cd: 8,
      desc: 'A moon slides across his sun and he goes dark. Shots sink into the shadow; a blow struck at him gets the DIAMOND RING, a flash that BLINDS on the spot. If nothing comes, the corona flares anyway.',
      icon: ICONS.eclipse,
      ai: { range: [0, 240], w: 0.4, cond: (f, o) => o.state === 'attack' || o.state === 'ability' },
      start(f) { f.vx = 0; f.face(); f.d.eat = 0; if (!f.onGround) { f.vy = -60; f.grav = 0.25; } Au().play('whoosh', 0.4); },
      update(f, t, dt, m) {
        const d = f.d, WIN = 0.72;
        if (d.ring) {
          // the diamond ring: answered
          f.pup.fx.eclipse = U.damp(f.pup.fx.eclipse || 0, 0, 10, dt);
          f.pose(K.flare, 40);
          return t >= d.ring + 0.38;
        }
        f.pup.fx.eclipse = Math.min(1, t / 0.14);
        if (t < WIN) {
          f.pose(K.eclipse, 40);
          // shots sink into the shadow
          for (const e of m.ents) {
            if (e.kind !== 'proj' || e.dead || e.owner === f) continue;
            if (Math.abs(e.x - f.x) < 70 && Math.abs(e.y - (f.y - 60)) < 90) { e.dead = true; d.eat++; sparkle(e.x, e.y, 6, 200); Au().play('whoosh', 0.3); }
          }
          return false;
        }
        if (!d.flared) {
          // nothing came: the corona flares out round him anyway
          d.flared = true;
          f.hitbox({ ox: 0, oy: -60, hw: 140, hh: 90, life: 0.1, dmg: 12 + d.eat * 4, kb: [380, -320], kbDir: undefined, onHit: G(0.35 + d.eat * 0.15) });
          burst(f.x, f.y - 60, 150, 14);
          m.flash('255,246,214', 0.18);
          Au().play('chime', 0.6);
        }
        f.pup.fx.eclipse = U.damp(f.pup.fx.eclipse, 0, 10, dt);
        f.pose(K.flare, 40);
        return t >= WIN + 0.3;
      },
      onHitTaken(f, h, src, m) {
        if (f.st > 0.72 || f.d.ring || f.d.flared) return undefined;
        if (h.kind === 'proj') { h.dead = true; f.d.eat++; sparkle(h.x, h.y, 6, 200); return null; }
        if (!src || src === f || Math.abs(src.x - f.x) > 220) return undefined;
        // the diamond ring
        f.d.ring = f.st;
        f.facing = U.sign(src.x - f.x) || f.facing;
        blindFoe(f, src, BLIND_T + 0.4);
        f.hitbox({ ox: 60, oy: -60, hw: 90, hh: 80, life: 0.08, dmg: 18, kb: [560, -320], unblockable: true });
        const J = f.pup.J;
        glint(J.head.x, J.head.y, 60, '255,255,255');
        burst(J.head.x, J.head.y, 170, 16);
        if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 190, 'DIAMOND RING', '#ffe27a', 24);
        m.flash('255,255,255', 0.45);
        m.hitstop = Math.max(m.hitstop, 0.08);
        f.inv = Math.max(f.inv, 0.3);
        return null;
      },
      cancel(f) { f.pup.fx.eclipse = 0; },
    },
    {
      id: 'arch', name: 'Prominence', cd: 7,
      desc: 'Points at a spot on the floor under the foe and it starts to glow. Then a great loop of plasma arches up out of the stage in front of him and comes down right on it, burning and throwing them high.',
      icon: ICONS.arch,
      warn: { t: 0.42, range: 900, block: true, jump: true },
      ai: { range: [170, 900], w: 0.85, cond: (f, o) => o.onGround && o.state !== 'down' },
      start(f, m) { f.vx = 0; f.face(); f.d.tx = f.opp.x; m.addEnt(new Mark(f, f.d)); Au().play('charge', 0.7); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (t < 0.32) d.tx = U.damp(d.tx, o.x, 6, dt);
        d.tx = U.clamp(d.tx, 60, m.arena.width - 60);
        if (t < 0.42) { f.pose(K.point, 30); if (Math.random() < dt * 20) { const J = f.pup.J; glint(J.hF.x, J.hF.y, 12); } return false; }
        if (!d.arc) {
          d.arc = true;
          const x0 = f.x + f.facing * 40, span = Math.abs(d.tx - x0);
          d.a = m.addEnt(new Arch(f, x0, d.tx, U.clamp(span * 0.5, 120, 300)));
          Au().play('fire', 1); Au().play('whoosh', 0.8);
        }
        f.pose(K.pull, 30);
        if (t >= 0.58 && !d.hit) {
          d.hit = true; d.markOff = true;
          const dir = U.sign(d.tx - f.x) || f.facing;
          f.hitbox({ attach: null, flip: false, x: d.tx, y: -70, hw: 72, hh: 86, life: 0.12, dmg: 28, kb: [140, -980], launch: true, burn: 1.4, kbDir: dir, onHit: G(0.25) });
          FX.fireBurst(d.tx, -20, 10, 320, 1);
          burst(d.tx, -40, 130, 12);
          FX.decal(d.tx, 0, 90, 'scorch', 8);
          m.cam.shake(9);
          Au().play('boom', 0.7);
        }
        return t >= 0.86;
      },
      cancel(f) { f.d.markOff = true; },
    },
  ];

  // ---------------- ultimate: Sunfall ----------------
  const ultimate = {
    name: 'Sunfall',
    kanji: '落日',
    desc: 'Night falls, then the sun comes up behind the foe, much too close. Blinded in the glare, they take blow after blow; at high noon he kicks them into the sky and pulls the sun down on them.',
    icon: ICONS.sunfall,
    start(c, m) {
      const d = (c.d = { night: 0, dawn: 0, sunA: 0, sx: 0, sy: 400, sr: 120, hi: -1 });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.dir = U.sign(c.o.x - c.f.x) || c.f.facing;
      d.x = U.clamp(c.o.x, 300, m.arena.width - 300);
      d.sx = d.x + d.dir * 120;
      m.gradeT.dark = 0.25;
      m.addEnt(new Sky(c, d));
      Au().play('bell', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      o.vx = o.vy = 0;
      // night falls
      if (t < 0.7) {
        d.night = U.damp(d.night, 1, 5, dt);
        f.facing = dir; f.pose(K.bow, 10);
        o.x = U.damp(o.x, d.x, 3, dt); o.pup.set(PO.hurt, 8);
        m.focus = { x: (f.x + o.x) / 2, y: -160, z: 1.0, k: 3 };
        return false;
      }
      // the sun comes up behind them, much too fast and much too close
      if (t < 1.6) {
        d.dawn = U.damp(d.dawn, 1, 3, dt); d.sunA = U.damp(d.sunA, 1, 4, dt);
        d.sy = U.lerp(300, -260, U.ease.out(U.clamp((t - 0.7) / 0.9, 0, 1)));
        if (cross(0.75)) { Au().play('charge', 1); Au().play('whoosh', 0.8); }
        f.facing = dir; f.pose(K.cutin, 8);
        o.pup.set(PO.block, 10);
        o.facing = -dir;
        m.focus = { x: d.x, y: -220, z: 0.82, k: 3 };
        return false;
      }
      // pinned in the glare, blow after blow
      if (t < 3.3) {
        if (cross(1.6)) { m.flash('255,250,220', 0.5); Au().play('chime', 0.8); o.blind = Math.max(o.blind, 0.5); }
        d.sy = U.damp(d.sy, -300, 2, dt);
        const i = Math.floor((t - 1.6) / 0.15);
        if (i !== d.hi) {
          d.hi = i;
          m.ultHit(c, 7, { stop: 0.02, shake: 4, sfx: i % 4 ? 'punch' : 'hit', power: 0.8 });
          const cc = o.center();
          glint(cc.x + U.rand(-20, 20), cc.y + U.rand(-30, 30), 22);
        }
        const side = i % 2 ? 1 : -1;
        f.x = U.damp(f.x, o.x - dir * 64 + side * 10, 20, dt);
        f.facing = dir; f.ghost(0.1);
        f.pose(i % 3 === 0 ? K.palmB : i % 3 === 1 ? K.crossB : K.noonB, 50);
        f.pup.trailOn = 'hands';
        SL.copyPose(TMP, PO.hurt); TMP[0] += Math.sin(t * 30) * 0.15; o.pup.set(TMP, 30);
        o.x = U.damp(o.x, d.x + dir * 14, 3, dt);
        m.focus = { x: (f.x + o.x) / 2, y: -130, z: 1.25, k: 6 };
        return false;
      }
      // high noon: up they go, toward it
      if (t < 4.1) {
        f.pup.trailOn = null;
        if (cross(3.3)) {
          m.ultHit(c, 14, { stop: 0.06, shake: 10, sfx: 'heavy', power: 1.4 });
          burst(o.x, o.y - 60, 140, 12);
          Au().play('whoosh', 1.2);
        }
        f.pose(t < 3.5 ? K.kneeB : K.point, 30);
        o.onGround = false;
        o.y = U.damp(o.y, -420, 3.2, dt); o.x = U.damp(o.x, d.sx - dir * 40, 2, dt);
        SL.copyPose(TMP, PO.launched); TMP[10] = (t - 3.3) * 8; o.pup.set(TMP, 30);
        d.sy = U.damp(d.sy, -560, 2, dt); d.sx = U.damp(d.sx, o.x, 2, dt);
        m.gradeT.dark = 0.1;
        m.focus = { x: (f.x + o.x) / 2, y: -340, z: 0.8, k: 3 };
        return false;
      }
      // he reaches up and pulls it down
      if (t < 4.7) {
        if (cross(4.1)) { Au().play('charge', 1.2); m.cam.shake(6); d.falling = true; }
        const u = U.clamp((t - 4.1) / 0.6, 0, 1);
        f.pose(u < 0.4 ? K.cutin : K.pull, 30);
        d.sy = U.lerp(-560, -40, u * u); d.sx = U.damp(d.sx, o.x, 6, dt); d.sr = U.lerp(120, 150, u);
        o.y = Math.min(0, d.sy + d.sr * 0.6); o.onGround = o.y >= 0;
        o.pup.set(PO.launched, 20);
        m.focus = { x: o.x, y: U.lerp(-360, -140, u), z: 0.85, k: 6 };
        return false;
      }
      if (cross(4.7)) {
        o.y = 0; o.onGround = true;
        d.sunA = 0; d.night = 0.2;
        m.flash('255,250,220', 0.9);
        FX.ring(o.x, -4, { r0: 20, r1: 420, life: 0.55, color: GOLD, w: 10, flat: 0.3, add: false });
        FX.fireBurst(o.x, -30, 24, 520, 1.6);
        burst(o.x, -60, 260, 20);
        FX.decal(o.x, 0, 220, 'scorch', 12);
        Au().play('boom', 1.2); Au().play('heavy', 1);
        m.ultFinish(c, 120, dir * 320, -880);
      }
      f.pose(t < 5.1 ? K.pull : K.stance, 12);
      return t >= 5.4;
    },
  };
  const TMP = new Array(14).fill(0);

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.22, cancel: 0.1, lunge: 55, trail: 'handF', trailT: [0.02, 0.1],
      keys: [[0, K.palmA], [0.07, K.palmB, U.ease.out], [0.22, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 60, oy: -86, hw: 48, hh: 32, dmg: 15, kb: [190, -50], stun: 0.3, onHit: G(0.08) }],
    },
    {
      dur: 0.24, cancel: 0.11, lunge: 55, trail: 'handB', trailT: [0.02, 0.11],
      keys: [[0, K.crossA], [0.08, K.crossB, U.ease.out], [0.24, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 60, oy: -86, hw: 50, hh: 34, dmg: 16, kb: [210, -60], stun: 0.32, onHit: G(0.08) }],
    },
    {
      // a rising knee that pops them up
      dur: 0.3, cancel: 0.15, lunge: 60, trail: 'footF', trailT: [0.04, 0.15],
      keys: [[0, K.kneeA], [0.1, K.kneeB, U.ease.out], [0.3, K.idle]],
      hits: [{ t: 0.1, life: 0.08, ox: 44, oy: -74, hw: 48, hh: 46, dmg: 19, kb: [130, -400], stun: 0.4, onHit: G(0.08) }],
    },
    {
      // both palms: a burst of noon light
      dur: 0.46, cancel: 0.26, lunge: 50, trail: 'hands', trailT: [0.06, 0.18],
      keys: [[0, K.noonA], [0.12, K.noonB, U.ease.out], [0.34, K.noonB], [0.46, K.idle]],
      hits: [{ t: 0.12, life: 0.1, ox: 78, oy: -84, hw: 70, hh: 58, dmg: 27, kb: [440, -720], launch: true, heavy: true, onHit: G(0.2) }],
      fx(f) {
        if (f.at(0.12)) { const J = f.pup.J; burst(J.hF.x + f.facing * 20, J.hF.y, 80, 8); Au().play('fire', 0.4); }
      },
    },
  ];
  const air = {
    // a palm, then a heel of light
    dur: 0.34, cancel: 0.2, grav: 0.4, trail: 'footF', trailT: [0.12, 0.24],
    keys: [[0, K.airA], [0.08, K.palmB, U.ease.out], [0.16, K.airA], [0.22, K.airB, U.ease.out], [0.34, PO.fall]],
    hits: [
      { t: 0.08, life: 0.07, ox: 54, oy: -70, hw: 50, hh: 44, dmg: 11, kb: [120, -220], stun: 0.35, onHit: G(0.06) },
      { t: 0.22, life: 0.08, ox: 44, oy: -40, hw: 56, hh: 56, dmg: 13, kb: [200, 260], stun: 0.35, onHit: G(0.06) },
    ],
  };

  // ---------------- the CPU: build the glare, then cash it in ----------------
  function think(ai, f, o, c) {
    const ok = (i) => f.cds[i] <= 0 && f.abilityOK(i);
    const melee = () => { ai.press('attack'); ai.comboT = 0.9; ai.comboPress = 0.12; ai.mx = 0; };
    const dash = () => { ai.mx = c.dir; ai.moveT = 0.25; ai.press('dash'); };
    // the real foe, not where a blinded opponent thinks it is
    const dist = Math.abs(o.x - f.x), dir = U.sign(o.x - f.x) || f.facing, dy = o.y - f.y;
    // BLINDED: they can't see him or guard. Everything goes in
    if (o.blind > 0 && o.hp > 0) {
      if (dist <= 100 && Math.abs(dy) < 80) {
        if (o.onGround && ok(2) && o.blind < 0.9 && Math.random() < 0.5) { ai.press('ab', 2); return true; }
        melee(); return true;
      }
      if (!o.onGround && o.isHit() && dist < 240 && f.onGround && f.jumps > 0 && dy < -60) { ai.press('jump'); ai.mx = dir; ai.moveT = 0.3; return true; }
      if (dist < 460 && f.dashCd <= 0) { ai.mx = dir; ai.moveT = 0.25; ai.press('dash'); return true; }
      if (dist > 300 && ok(0) && Math.random() < 0.4) { ai.press('ab', 0); return true; }
      ai.mx = dir; ai.moveT = 0.2; return true;
    }
    // a foe up in the air: chase it (air palm, or a beam angled up at them)
    if (!o.onGround && o.isHit() && dist < 300) {
      if (!f.onGround && Math.abs(dy) < 110 && dist < 120) { melee(); return true; }
      if (f.jumps > 0 && dy < -70 && dist < 220 && Math.random() < 0.6) { ai.press('jump'); ai.mx = dir; ai.moveT = 0.3; return true; }
      if (ok(0) && dist > 120 && Math.random() < 0.4) { ai.press('ab', 0); return true; }
    }
    // a foe reeling on the floor: get in and string them
    if ((o.state === 'hurt' || o.daze > 0) && o.onGround && dist <= 100 && Math.abs(dy) < 70 && Math.random() < 0.85) { melee(); return true; }
    if ((o.state === 'hurt' || o.daze > 0) && dist > 100 && dist < 320 && f.dashCd <= 0 && Math.random() < 0.55) { dash(); return true; }
    // nearly full glare: top it up from range to blind them
    if ((o.glare || 0) > 0.5 && dist > 150 && dist < 800 && Math.random() < 0.55) {
      if (ok(0)) { ai.press('ab', 0); return true; }
      if (ok(1)) { ai.press('ab', 1); return true; }
    }
    // a foe turtling up close: light gets past a guard; flash the corona at them
    if (o.state === 'block' && dist < 130 && ok(3) && Math.random() < 0.25) { ai.press('ab', 3); return true; }
    return false;
  }

  const introKeys = [[0, K.bow], [0.7, K.bow], [1.0, K.cutin, U.ease.out], [1.4, K.cutin], [1.7, K.stance, U.ease.out]];
  const vicKeys = [[0, K.stance], [0.3, K.victory, U.ease.out], [1.8, K.victory], [2.1, K.bow, U.ease.out], [2.8, K.bow], [3.1, K.stance]];

  const SOLIS = {
    id: 'solis',
    name: 'SOLIS',
    title: 'The High Noon',
    kanji: '陽',
    element: 'sun',
    elementRGB: GOLD,
    ghostColor: 'rgb(255,190,70)',
    trailRGB: GOLD,
    bio: 'Keeper of the Dawn Gong on the highest peak in the east. He has rung it every morning of his life, and he\'s fairly sure that\'s why the sun comes up. Loud, kind, impossible to stay cross with, and very, very bright.',
    style: { color: BODY, colorBack: BODY_B, glowRGB: GOLD, width: 6.2 },
    colors: { main: '#f2b33a', light: '#fff4cc', dark: '#8a5a10' },
    stats: { hp: 1480, speed: 500, jump: 980, toughness: 0.88 },
    dash: { speed: 1350, dur: 0.18, cd: 0.5 },
    ai: { range: [70, 300], abilityRate: 1.0, retreat: 0.22, dashRate: 1.1, counter: 3, ender: 2, enderRate: 0.6, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.cutin, portrait: K.portrait, victory: K.victory, runArms: [1.3, 1.0, -0.5, 1.3] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      back(ctx, pup, J, alpha) { halo(ctx, pup, J, alpha); },
      front(ctx, pup, J, alpha) { sash(ctx, pup, J, alpha); },
    },
    ambient(f, dt) {
      f.pup.fx.blaze = U.damp(f.pup.fx.blaze || 0, 0, 3, dt);
      if (!f.m) return;
      f.dmgMult = KIT;
      // the halo is off being thrown
      if (f.disc && f.disc.dead) { f.disc = null; f.pup.fx.halo = 1; }
      if (!f.disc && f.state !== 'ability') f.pup.fx.halo = 1;
      // keep the glare ring on the foe
      if (!f.glareFx || f.glareFx.dead) { f.glareFx = new Glare(f); f.m.addEnt(f.glareFx); }
      const o = f.opp;
      if (o && o.blind > 0) f.pup.fx.blaze = 1;
      if (Math.random() < dt * 4) FX.add({ type: 'mote', x: f.x + U.rand(-24, 24), y: f.y - U.rand(30, 120), vx: U.rand(-20, 20), vy: -U.rand(30, 70), life: 0.6, size: 2.5, rot: Math.random() * 6, vr: 6, color: '255,226,130', add: false });
    },
    dashFx(f) { sparkle(f.x, f.y - 60, 5, 260); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.02)) Au().play('bell', 0.7);
      if (f.at(1.0)) { burst(f.x, f.y - 100, 120, 12); f.pup.fx.blaze = 1; Au().play('chime', 0.6); }
    },
    victory(f, tmp, t) {
      SL.samplePose(vicKeys, t % 3.4, tmp);
      if (f.at(0.35) || (t % 3.4 > 0.35 && t % 3.4 - 0.35 < 1 / 60)) { sparkle(f.x, f.y - 120, 8, 260); f.pup.fx.blaze = 1; }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(SOLIS);
  SL.SolisKit = { K, GOLD, GOLD_HEX, SUN, CORE, RAY, drawSun, glint, sparkle, burst, Beam, Arch };
})();
