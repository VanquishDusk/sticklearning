/* =====================================================================
   FLARIS — The Blazing Fist (fire)
   A hot-blooded martial artist. Rushdown brawler with fists of flame.
   HEAT: every hit he lands (and every hit he shrugs off) stokes his fire.
   The hotter he runs the harder and faster he fights; at full Heat he goes
   BLAZING for a few seconds, and every special comes out bigger.
   How his fire is drawn: flaris-fire.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, F = SL.FlarisFire, C = F.C;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;

  // ---------------- HEAT ----------------
  const BLAZE_T = 8;
  /** overall damage scale, for balancing */
  const KIT = 0.87;
  /** stoke his fire; a full gauge sets him BLAZING */
  function addHeat(f, n) {
    if (!f.m || f.blaze > 0 || f.state === 'ko') return;
    f.heat = Math.min(100, (f.heat || 0) + n);
    if (f.heat >= 100) ignite(f);
  }
  function ignite(f) {
    f.blaze = BLAZE_T; f.heat = 100;
    FX.text(f.x, f.y - 190, 'BLAZING!', '#ff9a1f', 46);
    if (f.m.addEnt) { F.boom(f, f.m, f.x, f.y - 62, 92, 1.4); f.m.addEnt(new Flare(f)); }
    FX.ring(f.x, f.y - 60, { r0: 20, r1: 230, life: 0.45, color: '255,170,60', w: 9 });
    Au().play('fire'); Au().play('boom', 0.4);
    if (f.m.cam) f.m.cam.shake(9);
  }
  /** is this special the BLAZING version? (decided when it starts) */
  const ex = (f) => f.blaze > 0;

  // ---------------- poses ----------------
  // P(lean, head, front arm x2, back arm x2, front leg x2, back leg x2, spin)
  const K = {
    idle: P(0.16, -0.06, 1.05, 1.75, 0.55, 2.0, 0.42, -0.6, -0.36, -0.3),
    // the string: a palm, an elbow, a spinning heel, and both palms at once
    palm0: P(0.08, -0.05, 0.6, 2.35, 0.6, 2.0, 0.45, -0.6, -0.38, -0.3),
    palm1: P(0.4, -0.14, 1.6, 0.03, -0.35, 1.9, 0.82, -0.62, -0.62, -0.08),
    elbow0: P(0.14, -0.02, 0.4, 2.3, 0.9, 1.9, 0.5, -0.65, -0.4, -0.3),
    elbow1: P(0.46, -0.1, 0.35, 1.9, 1.5, 2.35, 0.9, -0.75, -0.72, -0.06),
    heel0: P(0.3, 0.1, 0.9, 1.7, 0.4, 1.9, 0.5, -1.1, 0.9, -1.9),
    heel1: P(-0.5, 0.25, -0.5, 0.9, 0.9, 1.1, -0.1, -0.15, 1.78, -0.04),
    heel2: P(-0.05, 0.1, 0.4, 1.5, 0.7, 1.6, 0.0, -0.3, 1.0, -1.3),
    burst0: P(-0.12, 0.05, -0.35, 1.9, -0.55, 1.95, 0.5, -0.95, -0.4, -0.55),
    burst1: P(0.55, -0.22, 1.56, 0.06, 1.42, 0.1, 1.1, -1.05, -0.85, -0.04),
    // in the air: a somersault onto his heel
    axe0: P(-0.15, 0.0, 1.6, 0.8, -0.8, 0.5, 2.5, -0.05, 0.3, -1.6),
    axe1: P(0.35, 0.2, 0.2, 0.7, -1.1, 0.6, 0.85, -0.05, -0.2, -1.7),
    // the comet
    wind: P(-0.3, 0.12, 1.45, 0.35, -1.15, 2.2, 0.95, -0.7, -0.5, -0.5),
    throw: P(0.62, -0.24, -0.6, 1.3, 1.58, 0.0, 1.15, -1.0, -0.95, -0.02),
    tuck: P(0.55, 0.3, 1.3, 1.5, 1.0, 1.7, 1.7, -2.4, 1.45, -2.35),
    // the sunrise
    coil: P(0.6, -0.4, 0.5, 1.2, -0.4, 1.2, 1.35, -2.1, 0.1, -1.9),
    flip: P(-0.55, -0.35, -1.5, 0.35, -1.9, 0.35, 1.55, -0.03, 0.25, -1.3),
    // the dragon's breath
    inhale: P(-0.4, -0.55, -0.75, 1.1, -0.95, 1.15, 0.72, -0.75, -0.45, -0.35),
    blow: P(0.52, -0.3, -0.9, 0.7, -1.15, 0.6, 1.08, -1.05, -0.8, -0.1),
    // the backdraft
    snap0: P(0.02, 0.0, 1.75, 0.95, 0.2, 2.2, 0.4, -0.45, -0.35, -0.25),
    snap1: P(0.16, -0.12, 1.85, 0.3, 0.15, 2.25, 0.5, -0.5, -0.42, -0.2),
    // the dragon
    call: P(-0.14, -0.42, 2.75, 0.12, -0.45, 0.7, 0.55, -0.45, -0.5, -0.15),
    clasp: P(0.12, 0.25, 1.15, 1.35, 1.05, 1.5, 0.55, -0.7, -0.5, -0.4),
    cocked: P(-0.22, -0.3, 1.9, 0.3, -1.2, 2.15, 1.05, -1.1, -0.6, -0.6),
    // used by his kills and his ending too
    ember0: P(0.05, 0.1, -0.4, 1.9, -0.6, 2.0, 0.5, -0.6, -0.4, -0.3),
    ember1: P(0.35, -0.1, 1.6, 0.0, 1.5, 0.1, 0.7, -0.4, -0.6, -0.1),
    pillar1: P(1.1, 0.3, 0.6, 0.0, -0.5, 0.8, 1.3, -1.9, -0.5, -1.2),
    upper: P(0.1, -0.45, 2.95, 0.1, 0.0, 1.6, 0.7, -0.8, -0.4, -0.3),
    victory: P(-0.05, -0.35, 3.0, 0.05, 0.3, 2.3, 0.3, -0.25, -0.3, -0.15),
    introA: P(0.02, 0.05, 0.15, 0.2, -0.15, 0.2, 0.12, -0.08, -0.12, -0.05),
    introB: P(0.05, 0.15, 1.25, 1.65, 1.2, 1.75, 0.3, -0.3, -0.3, -0.2),
    cutin: P(0.15, -0.15, 1.7, 1.3, 0.4, 2.4, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.35, -0.3, 0.7, 0.4, -0.7, 0.4, 1.0, -1.6, -0.4, -1.1),
    heroLand: P(0.55, 0.15, 0.25, 0.05, -0.9, 0.9, 1.35, -2.05, -0.15, -1.55),
    portrait: P(0.08, -0.05, 0.35, 2.3, 0.15, 2.3, 0.1, -0.05, -0.1, -0.05),
  };
  /** onHit for a blow made of more than one box: whichever lands first, the rest of them are spent */
  const once = (f, tok) => ({ tok, onHit: () => { for (const h of f.m.hitboxes) if (h.owner === f && h.tok === tok) h.dead = true; } });
  /** a pose with the whole body turned by a (+ is a front flip) */
  function spun(f, p, a, k) { const q = SL.copyPose(f._tmp2, p); q[10] = a; f.pup.set(q, k || 60); }

  // ---------------- his fire ----------------
  const arc = (f, o) => f.m.addEnt(new F.Arc(f, o));
  /** flames being dragged in toward a point */
  function gather(x, y, r0, r1, n) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = U.rand(r0, r1); FX.add({ type: 'fire', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: -Math.cos(a) * r * 4.4, vy: -Math.sin(a) * r * 4.4, life: 0.22, size: U.rand(9, 16), size1: 3 }); }
  }
  function groundFire(m, f, x, y, life) {
    life = life || 2.4;
    const e = {
      kind: 'hazard', layer: 'back', x, y: y || 0, t: 0, life, dead: false,
      update(dt) {
        this.t += dt;
        if (this.t > this.life) { this.dead = true; return; }
        const k = 1 - this.t / this.life;
        if (Math.random() < dt * 26 * k + 0.1) {
          FX.add({ type: 'fire', x: this.x + U.rand(-28, 28), y: this.y - 2, vx: U.rand(-20, 20), vy: U.rand(-170, -70), ay: -120, life: U.rand(0.3, 0.6), size: U.rand(9, 17) * (0.4 + 0.6 * k), size1: 2, layer: 0 });
        }
      },
      draw(ctx) {
        const k = 1 - this.t / this.life;
        // flat licking flames along the floor
        ctx.globalAlpha = Math.min(1, k * 1.6);
        const cols = ['#e8481a', '#ff9a1f', '#ffe878'];
        for (let L = 0; L < 3; L++) {
          ctx.fillStyle = cols[L];
          const sc = 1 - L * 0.3;
          ctx.beginPath();
          ctx.moveTo(this.x - 40 * sc, this.y);
          for (let i = 0; i <= 6; i++) {
            const fx = this.x - 40 * sc + (i / 6) * 80 * sc;
            const h = (14 + 10 * Math.sin(this.t * 16 + i * 1.7 + L)) * sc * (0.4 + 0.6 * k);
            ctx.lineTo(fx - 4 * sc, this.y - h);
            ctx.lineTo(fx + 4 * sc, this.y - h * 0.35);
          }
          ctx.lineTo(this.x + 40 * sc, this.y);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      },
    };
    m.addEnt(e);
    m.addHitbox({ owner: f, x, y: (y || 0) - 22, hw: 34, hh: 22, life, multi: 0.5, dmg: 6, kb: [0, 0], chip: true, burn: 1.5, element: 'fire', kbDir: 'away' });
  }


  /** phoenix wings drawn around a point (flat layered flame shapes) */
  function wingPath(ctx, L, s) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(L * 0.3 * s, -L * 0.55 * s, L * 0.75 * s, -L * 0.62 * s);
    ctx.lineTo(L * s, -L * 0.5 * s);
    const f = [[0.9, -0.22], [0.86, -0.38], [0.76, -0.06], [0.68, -0.24], [0.58, 0.08], [0.5, -0.12], [0.38, 0.14], [0.28, -0.02], [0.12, 0.16]];
    for (const p of f) ctx.lineTo(L * p[0] * s, L * p[1] * s);
    ctx.closePath();
  }
  function drawWings(ctx, x, y, L, flap, alpha, sweep) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    // tail plumes (behind the wings)
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = i ? '#e8481a' : '#ff9a1f';
      ctx.lineWidth = L * 0.06;
      ctx.beginPath();
      ctx.moveTo(0, L * 0.1);
      ctx.quadraticCurveTo(i * L * 0.25 + Math.sin(flap * 3 + i) * 10, L * 0.5, i * L * 0.18, L * 0.95);
      ctx.stroke();
    }
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate(-flap - sweep * 0.9);
      ctx.fillStyle = '#e8481a';
      wingPath(ctx, L, 1);
      ctx.fill();
      ctx.fillStyle = '#ff9a1f';
      wingPath(ctx, L, 0.72);
      ctx.fill();
      ctx.fillStyle = '#ffe878';
      wingPath(ctx, L, 0.42);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }


  /** what burns behind him: a mane that grows with his HEAT, and his whole back once he's BLAZING */
  class Aura extends F.Ent {
    constructor(f) { super(f, 'back'); this.k = 0; this.b = 0; }
    update(dt, m) {
      const f = this.f; this.t += dt; if (m.fighters.indexOf(f) < 0 || f.def.id !== 'flaris') { this.dead = true; return; }
      const on = f.hp > 0 && !f.kv; this.k = U.damp(this.k, on ? (f.heat || 0) / 100 : 0, 5, dt); this.b = U.damp(this.b, on && (f.blaze > 0 || f.state === 'ult') ? 1 : 0, 6, dt);
    }
    draw(ctx) {
      const f = this.f, J = f.pup.J, s = J.s, t = this.t, k = this.k, b = this.b; if ((k < 0.04 && b < 0.04) || f.state === 'ko' || (f.kv && f.kv.hide)) return;
      const wind = U.clamp(-f.vx / 900, -1, 1) * 1.05, H = (8 + 30 * k + 12 * b) * s;
      // his back, his arms and his legs, alight
      if (b > 0.04) {
        const S = [[J.sh, J.eB, 0.3], [J.sh, J.eB, 0.9], [J.eB, J.hB, 0.6], [J.hip, J.neck, 0.15], [J.hip, J.neck, 0.55], [J.hip, J.neck, 0.95], [J.hip, J.kB, 0.6], [J.kB, J.fB, 0.5], [J.hip, J.kF, 0.7], [J.sh, J.eF, 0.8]];
        S.forEach((q, i) => { const x = U.lerp(q[0].x, q[1].x, q[2]), y = U.lerp(q[0].y, q[1].y, q[2]); F.flame(ctx, x, y + 3 * s, 7.5 * s * b, (28 + 13 * Math.sin(i * 2.6)) * s * b * (0.85 + 0.2 * Math.sin(t * 15 + i * 1.7)), wind + 0.16 * Math.sin(t * 7 + i), t, i * 1.3, 3); });
      }
      // the mane: rooted on the back of his head, thrown back by the wind
      const bx = J.head.x - J.fw.x * 4 * s, by = J.head.y - J.fw.y * 4 * s, face = f.facing;
      for (let i = 0; i < 5; i++) {
        const q = -0.95 + i * 0.44, a = q * face * -1 + wind * 0.8 - face * 0.35 * k, x = bx + Math.sin(a) * 7 * s, y = by - Math.cos(a) * 7 * s + 2 * s;
        F.flame(ctx, x, y, 5.4 * s * (0.7 + 0.3 * k), H * [0.72, 1, 1.12, 0.9, 0.6][i], a, t, i * 2.1, 3);
      }
    }
  }
  /** the moment he goes BLAZING: a pillar of it, straight up */
  class Flare extends F.Ent {
    constructor(f) { super(f, 'back'); this.x = f.x; this.y = f.y; }
    update(dt) { this.t += dt; this.x = this.f.x; this.y = this.f.y; if (this.t > 0.6) this.dead = true; }
    draw(ctx) {
      const t = this.t, e = U.ease.out(Math.min(1, t / 0.13)), d = U.clamp((t - 0.2) / 0.4, 0, 1);
      for (let L = 0; L < 4; L++) { ctx.fillStyle = C[L]; for (let i = -2; i <= 2; i++) F.lick(ctx, this.x + i * 24 * (1 + 0.3 * d), this.y + 6, (30 - Math.abs(i) * 5) * (1 - d) * (1 - L * 0.22), (360 - Math.abs(i) * 82) * e * (1 - 0.3 * d) * (1 - L * 0.13), i * 0.07, Math.sin(t * 24 + i) * 14); }
    }
  }
  /** flames held in his fist while he winds up: a fist of fire growing round his own */
  class Held extends F.Ent {
    constructor(f, joint, r, dur) { super(f, 'front'); this.j = joint; this.r = r; this.dur = dur; }
    update(dt) { this.t += dt; if (this.t >= this.dur || this.f.state !== this.st0 && this.st0) this.dead = true; this.st0 = this.st0 || this.f.state; }
    draw(ctx) { const h = this.f.pup.J[this.j], k = U.ease.out(Math.min(1, this.t / this.dur)); ctx.save(); ctx.translate(h.x, h.y); ctx.scale(this.f.facing, 1); F.fist(ctx, 6 + (this.r - 6) * k, this.t, k); ctx.restore(); }
  }

  // ---------------- icons (drawn at origin, fill/stroke already set) ----------------
  const ICONS = {
    comet(ctx, s) {
      ctx.beginPath(); ctx.roundRect(-0.06 * s, -0.24 * s, 0.24 * s, 0.48 * s, 0.09 * s); ctx.fill();
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.roundRect(0.2 * s, (-0.25 + i * 0.13) * s, 0.2 * s, 0.1 * s, 0.045 * s); ctx.fill(); }
      for (const [y, l] of [[-0.2, 0.3], [-0.04, 0.42], [0.12, 0.34], [0.24, 0.2]]) { ctx.beginPath(); ctx.moveTo(-0.08 * s, (y - 0.06) * s); ctx.lineTo((-0.08 - l) * s, y * s); ctx.lineTo(-0.08 * s, (y + 0.06) * s); ctx.fill(); }
    },
    wheel(ctx, s) {
      ctx.lineWidth = 0.09 * s; ctx.beginPath(); ctx.arc(0, 0, 0.23 * s, 0, TAU); ctx.stroke();
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, b = a + 0.5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.25 * s, Math.sin(a) * 0.25 * s); ctx.quadraticCurveTo(Math.cos(a) * 0.42 * s, Math.sin(a) * 0.42 * s, Math.cos(a - 0.45) * 0.48 * s, Math.sin(a - 0.45) * 0.48 * s); ctx.quadraticCurveTo(Math.cos(b) * 0.36 * s, Math.sin(b) * 0.36 * s, Math.cos(b) * 0.25 * s, Math.sin(b) * 0.25 * s); ctx.fill(); }
    },
    sunrise(ctx, s) {
      ctx.beginPath(); ctx.arc(0, 0.22 * s, 0.22 * s, Math.PI, 0); ctx.fill(); ctx.fillRect(-0.46 * s, 0.27 * s, 0.92 * s, 0.07 * s);
      for (let i = 0; i < 5; i++) { const a = Math.PI + (i + 0.5) / 5 * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.17) * 0.29 * s, 0.22 * s + Math.sin(a - 0.17) * 0.29 * s); ctx.lineTo(Math.cos(a) * 0.6 * s, 0.22 * s + Math.sin(a) * 0.6 * s); ctx.lineTo(Math.cos(a + 0.17) * 0.29 * s, 0.22 * s + Math.sin(a + 0.17) * 0.29 * s); ctx.fill(); }
    },
    breath(ctx, s) {
      ctx.beginPath(); ctx.arc(-0.3 * s, 0, 0.14 * s, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-0.14 * s, -0.04 * s);
      ctx.quadraticCurveTo(0.05 * s, -0.12 * s, 0.2 * s, -0.36 * s); ctx.lineTo(0.24 * s, -0.16 * s); ctx.lineTo(0.48 * s, -0.24 * s); ctx.lineTo(0.36 * s, -0.02 * s); ctx.lineTo(0.5 * s, 0.1 * s); ctx.lineTo(0.28 * s, 0.14 * s); ctx.lineTo(0.26 * s, 0.36 * s); ctx.quadraticCurveTo(0.05 * s, 0.12 * s, -0.14 * s, 0.05 * s); ctx.fill();
    },
    backdraft(ctx, s) {
      ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = (i % 2 ? 0.11 : 0.22) * s; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill();
      for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + TAU / 8, c = Math.cos(a), n = Math.sin(a), at = (r, w) => [c * r * s - n * w * s, n * r * s + c * w * s]; ctx.beginPath(); ctx.moveTo(...at(0.24, 0)); ctx.lineTo(...at(0.38, 0.12)); ctx.lineTo(...at(0.36, 0.04)); ctx.lineTo(...at(0.54, 0.04)); ctx.lineTo(...at(0.54, -0.04)); ctx.lineTo(...at(0.36, -0.04)); ctx.lineTo(...at(0.38, -0.12)); ctx.fill(); }
    },
    dragon(ctx, s) {
      ctx.lineWidth = 0.13 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-0.42 * s, 0.36 * s); ctx.bezierCurveTo(0.4 * s, 0.5 * s, -0.5 * s, -0.08 * s, 0.0, -0.12 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.1 * s, -0.2 * s); ctx.lineTo(-0.34 * s, -0.46 * s); ctx.lineTo(0.02 * s, -0.34 * s); ctx.lineTo(0.2 * s, -0.36 * s); ctx.lineTo(0.48 * s, -0.24 * s); ctx.lineTo(0.46 * s, -0.12 * s); ctx.lineTo(0.18 * s, -0.12 * s); ctx.lineTo(0.42 * s, 0.02 * s); ctx.lineTo(0.12 * s, 0.06 * s); ctx.lineTo(-0.1 * s, -0.02 * s); ctx.fill();
    },
  };

  // ---------------- the five ----------------
  /** Comet Fist: a fist of fire as big as he is */
  function cometFist(f, m, big, x, y, vy) {
    const dir = f.facing, r = big ? 52 : 33;
    return f.proj({
      x, y, vx: dir * (big ? 1050 : 1000), vy: vy || 0, r: r * 0.92, life: big ? 1.15 : 0.95, groundDie: !!vy, dmg: big ? 34 : 30, kb: big ? [620, -620] : [430, -250], kbDir: dir, launch: !!big, heavy: true, stun: 0.45, burn: 2, element: 'fire',
      onUpdate(p) {
        for (let i = 0; i < (big ? 3 : 2); i++) FX.add({ type: 'fire', x: p.x - dir * r * U.rand(0.6, 2.4), y: p.y + U.rand(-r, r) * 0.8, vx: -p.vx * 0.1 + U.rand(-40, 40), vy: U.rand(-90, 20), life: U.rand(0.2, 0.36), size: U.rand(0.35, 0.7) * r, size1: 3, layer: 0 });
        if (Math.random() < 0.6) FX.add({ type: 'ember', x: p.x - dir * r, y: p.y + U.rand(-r, r), vx: -dir * U.rand(60, 260), vy: U.rand(-140, 20), life: 0.55, size: 3, color: '255,170,60' });
        if (p.y > -r * 2.2 && Math.random() < 0.5) FX.dust(p.x - dir * r, 0, 1);
      },
      render(ctx, p) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(dir, 1); ctx.rotate(Math.atan2(p.vy, Math.abs(p.vx))); const k = 1 + 0.35 * Math.max(0, 1 - p.t / 0.1); F.fist(ctx, r * U.ease.out(Math.min(1, 0.5 + p.t / 0.12)) * k, p.t, 0.5 + 0.5 * Math.sin(p.t * 40)); ctx.restore(); },
      onDie(p, mm, why) {
        if (why === 'expire') { FX.fireBurst(p.x, p.y, 12, 240, 0.8); return; }
        F.boom(f, mm, p.x + dir * r * 0.6, p.y, big ? 118 : 62, big ? 1.8 : 1); Au().play('boom', big ? 0.8 : 0.45); Au().play('fire', 0.5); mm.cam.shake(big ? 13 : 6);
        if (big) mm.addHitbox({ owner: f, x: p.x + dir * 20, y: p.y, hw: 116, hh: 104, life: 0.06, dmg: 18, kb: [420, -640], kbDir: dir, launch: true, burn: 2.4, element: 'fire', clash: false });
      },
    });
  }
  /** Cinder Wheel: him, rolled up inside a wheel of fire */
  class Wheel extends F.Ent {
    constructor(f, R) { super(f, 'back'); this.R = R; this.k = 0; this.on = true; this.a = 0; }
    update(dt) { this.t += dt; const f = this.f; if (f.state !== 'ability' || !f.ab || f.ab.id !== 'wheel') this.on = false; this.k = U.damp(this.k, this.on ? 1 : 0, this.on ? 22 : 13, dt); this.a += dt * 25; if (this.on) { this.x = f.x; this.y = f.y - this.R * 0.8; } else { this.y -= 30 * dt; if (this.k < 0.05) this.dead = true; } }
    draw(ctx) { if (this.x === undefined || this.k < 0.03) return; const d = this.on ? this.f.facing : this.d0 || this.f.facing; this.d0 = d; ctx.save(); ctx.translate(this.x, this.y); ctx.scale(d, 1); F.wheel(ctx, this.R * (this.on ? this.k : 1.3 - 0.3 * this.k) * 0.78, this.a, this.t); ctx.restore(); }
  }
  /** the sun coming up behind his kick */
  class Sun extends F.Ent {
    constructor(f, x, R, life) { super(f, 'back'); this.x = x; this.R = R; this.life = life; }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const t = this.t, e = U.ease.outBack(Math.min(1, t / 0.2)), d = U.clamp((t - this.life * 0.55) / (this.life * 0.45), 0, 1), R = this.R * e * (1 - 0.25 * d), y = 30 - 30 * e + d * 50;
      ctx.save(); ctx.beginPath(); ctx.rect(this.x - 900, -900, 1800, 902); ctx.clip(); ctx.translate(this.x, y); ctx.globalAlpha = 1 - d * d;
      for (let L = 0; L < 2; L++) { ctx.fillStyle = [C[1], C[2]][L]; for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + t * 0.9 + L * 0.22, r0 = R * 1.08, r1 = R * ((i % 2 ? 1.55 : 1.85) - L * 0.28) * (1 + 0.05 * Math.sin(t * 18 + i)); ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.15) * r0, Math.sin(a - 0.15) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(Math.cos(a + 0.15) * r0, Math.sin(a + 0.15) * r0); ctx.fill(); } }
      for (const [k, c] of [[1.02, C[1]], [0.94, C[2]], [0.78, C[3]], [0.56, C[4]]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, R * k, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  }
  /** Dragon Breath: the stream itself, following his mouth */
  class Breath extends F.Ent {
    constructor(f, L, w, ang, dur) { super(f, 'front'); Object.assign(this, { L, w, ang, dur }); this.k = 0; this.off = 0; }
    update(dt) {
      this.t += dt; const f = this.f; if (f.state !== 'ability' || !f.ab || f.ab.id !== 'breath') this.off = Math.max(this.off, 0.01); if (this.t > this.dur) this.off = Math.max(this.off, 0.01); if (this.off > 0) { this.off += dt; if (this.off > 0.2) this.dead = true; }
      this.k = Math.min(1, this.t / 0.15); const J = f.pup.J; if (!this.off) { this.x = J.head.x + J.fw.x * 9 * J.s; this.y = J.head.y + J.fw.y * 9 * J.s + 2; this.d = f.facing; }
      if (this.off) return; const c = Math.cos(this.ang) * this.d, s = Math.sin(this.ang), L = this.L * U.ease.out(this.k);
      for (let i = 0; i < 3; i++) { const u = U.rand(0.25, 1.02), o = U.rand(-1, 1) * U.lerp(8, this.w, u); FX.add({ type: 'fire', x: this.x + c * L * u - s * o, y: this.y + s * L * u + c * this.d * o, vx: c * U.rand(200, 520), vy: s * 300 + U.rand(-160, -20), ay: -260, life: U.rand(0.2, 0.42), size: U.rand(10, 22), size1: 3 }); }
      if (Math.random() < 0.5) FX.add({ type: 'ember', x: this.x + c * L * 0.8, y: this.y + s * L * 0.8, vx: c * U.rand(200, 700), vy: U.rand(-220, 40), ay: 200, life: 0.7, size: 3, color: '255,170,60' });
      if (Math.random() < 0.25) FX.add({ type: 'smoke', x: this.x + c * L, y: this.y + s * L - 20, vx: c * 90, vy: -80, drag: 1.5, life: 0.9, size: 14, size1: 40, color: '120,110,108', add: false, alpha: 0.35, layer: 0 });
    }
    draw(ctx) { if (this.x === undefined) return; const d = this.off / 0.2, L = this.L * U.ease.out(this.k); ctx.save(); if (this.f.y > -4) { ctx.beginPath(); ctx.rect(this.x - 900, -1600, 1800, 1608); ctx.clip(); } ctx.translate(this.x, this.y); ctx.scale(this.d, 1); ctx.rotate(this.ang); if (d > 0) ctx.translate(L * d * 0.8, 0); F.stream(ctx, L * (1 - d * 0.7), 7 * (1 - d), this.w * (0.35 + 0.65 * this.k) * (1 - d), this.t); ctx.restore(); }
  }
  /** Backdraft: the air going in, just before it all comes back out */
  class Vacuum extends F.Ent {
    constructor(f, x, y, T0, R, big, dmg) { super(f, 'front'); Object.assign(this, { x, y, T0, R, big, dmg, seed: Math.random() * 6 }); this.kind = 'hazard'; }
    update(dt, m) {
      this.t += dt; const f = this.f, o = f.opp, k = this.t / this.T0;
      if (this.t < this.T0) {
        const a = Math.random() * TAU, r = this.R * U.rand(1.2, 1.9); if (Math.random() < dt * 90) FX.add({ type: 'streak', x: this.x + Math.cos(a) * r, y: this.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 5, vy: -Math.sin(a) * r * 5, life: 0.17, size: 2, len: U.rand(26, 50), color: '255,190,110', fill: true, add: false });
        if (Math.random() < dt * 40) FX.add({ type: 'smoke', x: this.x + Math.cos(a) * r, y: Math.min(-6, this.y + Math.sin(a) * r), vx: -Math.cos(a) * r * 3.4, vy: -Math.sin(a) * r * 3.4, life: 0.26, size: 18, size1: 6, color: '96,84,80', add: false, alpha: 0.4 });
        // it takes them with it
        if (o && o.hp > 0 && o.inv <= 0 && o.state !== 'ultVictim' && o.state !== 'strung' && !o.def.boss) { const dx = this.x - o.x; if (Math.abs(dx) < this.R * 2.1 && Math.abs(o.y - 58 - this.y) < this.R * 2) o.x += U.clamp(dx * 5, -190, 190) * dt * (0.3 + 0.7 * k) * (o.noStag ? 0.35 : 1); }
        return;
      }
      this.dead = true; F.boom(f, m, this.x, this.y, this.R * 1.12, this.big ? 1.8 : 1.3); FX.debris(this.x, Math.min(0, this.y + 40), 6, '255,120,40');
      m.addHitbox({ owner: f, x: this.x, y: this.y, hw: this.R * 0.98, hh: this.R * 0.98, life: 0.08, dmg: this.dmg, kb: [330, -780], kbDir: 'away', launch: true, heavy: true, burn: 2.6, element: 'fire', clash: false });
      m.cam.shake(this.big ? 15 : 11); m.flash('255,200,120', 0.16); Au().play('boom', 0.95); Au().play('fire', 0.7);
    }
    draw(ctx) {
      const k = this.t / this.T0, R = this.R; if (k >= 1) return; ctx.save(); ctx.translate(this.x, this.y);
      // the air folding inward: rings of arrows closing on a hot point
      ctx.fillStyle = 'rgba(40,14,8,' + (0.1 + 0.16 * k) + ')'; ctx.beginPath(); ctx.arc(0, 0, R * (1.15 - 0.45 * k), 0, TAU); ctx.fill();
      for (let j = 0; j < 2; j++) { const u = (k * 1.7 + j * 0.5) % 1, r = R * (1.45 - 1.15 * u); ctx.globalAlpha = Math.min(1, u * 4) * (1 - u * 0.4); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + this.seed + u * 1.5 + j * 0.4; ctx.fillStyle = C[1 + (i + j) % 2]; F.lick(ctx, Math.cos(a) * (r + 26), Math.sin(a) * (r + 26), 9 * (1 - 0.4 * u), 46 * (1 - 0.3 * u), a - Math.PI / 2, 9); } }
      ctx.globalAlpha = 1; for (let L = 1; L < 5; L++) { ctx.fillStyle = C[L]; ctx.beginPath(); const n = 14, r0 = (6 + 26 * k * k) * (1.25 - L * 0.24) * (1 + 0.12 * Math.sin(this.t * 60)); for (let i = 0; i < n; i++) { const a = (i / n) * TAU - this.t * 9, r = r0 * (i % 2 ? 0.55 : 1.25); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
  }

  const abilities = [
    {
      id: 'comet', name: 'Comet Fist', cd: 3.2,
      desc: 'He winds up and throws a fist of fire as big as he is. It flies across the arena and goes off on whatever it hits. In the air he throws it down at them. BLAZING: twice the size, and the blast catches everything round it.',
      icon: ICONS.comet,
      ai: { range: [170, 900], w: 1.15, cond: (f, o, d, dy) => dy > -150 },
      start(f, m) { f.d.ex = ex(f); f.face(); f.vx *= 0.25; if (!f.onGround) { f.grav = 0.25; f.vy = Math.min(f.vy, 60) * 0.3; } m.addEnt(new Held(f, 'hB', f.d.ex ? 34 : 23, 0.2)); Au().play('charge', 0.4); },
      update(f, t, dt, m) {
        const d = f.d, J = f.pup.J;
        if (t < 0.2) { f.vx = U.damp(f.vx, 0, 12, dt); f.pose(K.wind, 24); gather(J.hB.x, J.hB.y, 40, 90, 1); return false; }
        if (f.at(0.2)) {
          f.grav = 1; f.pup.snap(K.throw); const air = !f.onGround, dx = (f.opp.x - f.x) * f.facing, x = f.x + f.facing * (dx > -20 ? U.clamp(dx, 10, 66) : 66), y = f.y - 80;   // (right on top of them it starts where they are, not out the other side)
          cometFist(f, m, d.ex, x, y, air ? U.clamp((f.opp.center().y - y) / Math.max(120, Math.abs(f.opp.x - f.x)) * 1000, 0, 900) : 0);
          FX.ring(x, y, { r0: 14, r1: d.ex ? 130 : 88, life: 0.24, color: '255,190,90', w: 6 }); FX.fireBurst(x, y, d.ex ? 20 : 12, 320, 0.9);
          f.vx = -f.facing * (d.ex ? 260 : 150); if (air) f.vy = -260; m.cam.shake(d.ex ? 8 : 5); Au().play('fireball'); Au().play('whoosh', 0.6);
        }
        f.vx = U.damp(f.vx, 0, 7, dt); f.pose(K.throw, 40); return t >= 0.46;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'sunrise', name: 'Sunrise Kick', cd: 4.4,
      desc: 'A backflip kick that throws a crescent of fire up over his head. Nothing can touch him as it starts, and it launches anyone who jumped at him. BLAZING: the sun comes up behind it, and he goes round twice.',
      icon: ICONS.sunrise,
      ai: { range: [0, 165], w: 1.0, cond: (f, o, d, dy) => dy > -260 },
      start(f) { f.d.ex = ex(f); f.d.n = 0; f.inv = 0.24; f.vx = 0; f.face(); Au().play('charge', 0.3); },
      update(f, t, dt, m) {
        const d = f.d, N = d.ex ? 2 : 1, per = 0.3;
        if (t < 0.06) { f.pose(K.coil, 44); return false; }
        if (d.n < N && t >= 0.06 + d.n * per) {
          const last = d.n === N - 1, R = d.ex ? 128 : 104; f.vy = d.n ? -640 : d.ex ? -1010 : -980; f.vx = f.facing * 150; f.onGround = false; f.plat = null; f.grav = 0.86;
          arc(f, { oy: -66, R, w: d.ex ? 74 : 58, a0: 1.75, a1: -2.7, life: 0.4 }); if (!d.n) { arc(f, { oy: -66, R: R * 0.62, w: 26, a0: 1.5, a1: -2.3, life: 0.3, layer: 'back' }); FX.fireBurst(f.x + f.facing * 30, f.y - 8, 14, 300, 0.9); FX.dust(f.x, f.y, 8); if (d.ex) { m.addEnt(new Sun(f, f.x + f.facing * 40, 170, 0.9)); m.cam.zoomPunch(0.04); } }
          f.hitbox(Object.assign({ ox: 52, oy: -78, hw: d.ex ? 78 : 66, hh: 84, life: 0.13, dmg: last ? (d.ex ? 38 : 48) : 24, kb: last ? [240, -1000] : [60, -900], launch: true, heavy: true, stun: 0.5, burn: 2, clash: false }, once(f, d.n)));
          f.hitbox(Object.assign({ ox: 0, oy: -150, hw: 74, hh: 56, life: 0.16, dmg: last ? (d.ex ? 38 : 48) : 24, kb: [180, -900], launch: true, heavy: true, stun: 0.5, burn: 2, clash: false }, once(f, d.n)));
          Au().play('swing'); Au().play('fire', 0.9); Au().play('whoosh', 0.7); m.cam.shake(6); d.n++;
        }
        const u = Math.min(1, (t - 0.06) / (N * per + 0.04)); spun(f, K.flip, -U.ease.inOut(u) * TAU * N, 90); f.pup.trailOn = 'footF';
        if (Math.random() < 0.7) { const J = f.pup.J; FX.add({ type: 'fire', x: J.fF.x, y: J.fF.y, vx: U.rand(-60, 60), vy: U.rand(-40, 90), life: 0.3, size: U.rand(12, 20), size1: 3 }); }
        if (t >= 0.06 + N * per + 0.14) { f.grav = 1; f.pup.trailOn = null; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.trailOn = null; },
    },
    {
      id: 'wheel', name: 'Cinder Wheel', cd: 4.2,
      desc: 'He rolls himself into a wheel of fire and goes straight through the middle of them, dragging the foe along with him, then comes out of it heel first. BLAZING: a bigger wheel that goes further and leaves the floor burning.',
      icon: ICONS.wheel,
      ai: { range: [60, 470], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 110 },
      start(f) { f.d.ex = ex(f); f.d.a = 0; f.face(); f.vx *= 0.2; Au().play('charge', 0.35); },
      update(f, t, dt, m) {
        const d = f.d, T1 = d.ex ? 0.66 : 0.5, t0 = 0.1, o = f.opp;
        if (t < t0) { f.pose(K.coil, 36); return false; }
        if (f.at(t0)) {
          m.addEnt(new Wheel(f, d.ex ? 80 : 62)); d.last = f.x; f.armor = d.ex ? 1 : 0;
          f.hitbox({ ox: 14, oy: -58, hw: d.ex ? 78 : 60, hh: d.ex ? 72 : 58, life: T1 - t0, multi: 0.085, dmg: d.ex ? 6 : 5, kb: [d.ex ? 940 : 820, -30], stun: 0.34, burn: 1, noCombo: true, clash: false });
          FX.fireBurst(f.x, f.y - 20, 16, 320, 1); Au().play('fire'); Au().play('whoosh');
        }
        if (t < T1) {
          d.a += dt * 24; spun(f, K.tuck, d.a, 90); const near = Math.abs(o.x - f.x) < 74 && U.sign(o.x - f.x) === f.facing && o.hp > 0; f.vx = f.facing * (d.ex ? 1080 : 940) * (near ? 0.86 : 1); if (!f.onGround) f.vy = Math.max(f.vy, 120);
          for (let i = 0; i < 2; i++) FX.add({ type: 'fire', x: f.x - f.facing * U.rand(20, 70), y: f.y - U.rand(0, 20), vx: -f.facing * U.rand(120, 420), vy: U.rand(-260, -60), ay: 400, life: U.rand(0.2, 0.4), size: U.rand(9, 18), size1: 2 });
          if (f.onGround && Math.random() < 0.5) FX.dust(f.x, f.y, 1); if (Math.random() < 0.2) Au().play('fire', 0.25);
          if (d.ex && f.onGround && Math.abs(f.x - d.last) > 120) { d.last = f.x; groundFire(m, f, f.x, f.y, 1.9); }
          return false;
        }
        if (f.at(T1)) {
          m.clearHitboxes(f); f.armor = 0; f.vx = f.facing * 240; f.face(); f.pup.snap(K.axe0); arc(f, { oy: -72, R: d.ex ? 112 : 94, w: d.ex ? 60 : 48, a0: -2.2, a1: 1.05, life: 0.34 });
          f.hitbox({ ox: 58, oy: -58, hw: 66, hh: 76, life: 0.1, dmg: d.ex ? 32 : 26, kb: [420, -640], launch: true, heavy: true, stun: 0.5, burn: 2, clash: false }); Au().play('swing'); Au().play('heavy', 0.6);
        }
        if (f.at(T1 + 0.07)) { const x = f.x + f.facing * 60; F.boom(f, m, x, f.y - 14, d.ex ? 74 : 52, 1); m.cam.shake(8); Au().play('boom', 0.5); }
        f.vx = U.damp(f.vx, 0, 10, dt); f.pose(K.axe1, 46); f.pup.trailOn = t < T1 + 0.14 ? 'footF' : null; return t >= T1 + 0.32;
      },
      cancel(f) { f.armor = 0; f.pup.trailOn = null; },
    },
    {
      id: 'breath', name: 'Dragon Breath', cd: 6.2,
      desc: 'A deep breath, and then a roaring stream of fire from his own lungs. It burns the whole way through, and the last of it blows a guard apart. BLAZING: a torrent half as long again.',
      icon: ICONS.breath,
      ai: { gb: true, range: [40, 310], w: 1.05, cond: (f, o, d, dy) => Math.abs(dy) < 200 },
      start(f) { f.d.ex = ex(f); f.face(); f.vx = 0; if (!f.onGround) { f.grav = 0.2; f.vy = Math.min(f.vy, 0) * 0.3; } Au().play('charge', 0.5); Au().play('whoosh', 0.4); },
      update(f, t, dt, m) {
        const d = f.d, t0 = 0.26, T1 = d.ex ? 0.86 : 0.72, L = d.ex ? 440 : 310, J = f.pup.J, o = f.opp; f.vx = U.damp(f.vx, 0, 12, dt); if (!f.onGround) f.vy = Math.min(f.vy, 90);
        if (t < t0) { f.pose(K.inhale, 16); const mx = J.head.x + J.fw.x * 10, my = J.head.y; for (let i = 0; i < 2; i++) { const a = U.rand(-0.7, 0.7), r = U.rand(60, 150); FX.add({ type: i ? 'fire' : 'ember', x: mx + Math.cos(a) * r * f.facing, y: my + Math.sin(a) * r, vx: -Math.cos(a) * r * 5 * f.facing, vy: -Math.sin(a) * r * 5, life: 0.19, size: i ? U.rand(7, 12) : 3, size1: 2, color: '255,190,90' }); } return false; }
        if (f.at(t0)) {
          const c = o.center(); d.ang = U.clamp(Math.atan2(c.y - (f.y - 104), Math.max(60, Math.abs(c.x - f.x))), -0.55, f.onGround ? 0.16 : 0.75); d.w = d.ex ? 62 : 46; m.addEnt(new Breath(f, L, d.w, d.ang, T1 - t0)); d.next = t0;
          Au().play('fireball'); Au().play('fire', 1); m.cam.shake(5);
        }
        const at = (u) => ({ ox: 14 + Math.cos(d.ang) * L * u, oy: -98 + Math.sin(d.ang) * L * u });
        if (t < T1) {
          f.pose(K.blow, 40); f.vx = -f.facing * 34; if (t >= d.next) { const reach = Math.min(1, (t - t0) / 0.15 + 0.3); d.next += 0.085; if (Math.random() < 0.6) Au().play('fire', 0.35); m.cam.shake(2.5);
            for (const u of [0.22, 0.55, 0.88]) if (u < reach + 0.05) { const p = at(u); f.hitbox(Object.assign({ ox: p.ox, oy: p.oy, hw: L * 0.18, hh: U.lerp(26, d.w + 12, u), life: 0.05, dmg: d.ex ? 7 : 6, kb: [110, -8], stun: 0.32, burn: 1.2, noCombo: true, clash: false, chipK: 0.4 }, once(f, d.next))); } }
          return false;
        }
        if (f.at(T1)) { m.clearHitboxes(f); for (const u of [0.25, 0.72]) { const p = at(u); f.hitbox(Object.assign({ ox: p.ox, oy: p.oy, hw: L * 0.28, hh: d.w + 18, life: 0.07, dmg: d.ex ? 30 : 22, kb: [600, -470], launch: true, heavy: true, guardBreak: true, stun: 0.5, burn: 2.4, clash: false }, once(f, 'end'))); } const p = at(0.86); F.boom(f, m, f.x + p.ox * f.facing, Math.min(-24, f.y + p.oy), d.ex ? 96 : 66, 1.2); Au().play('boom', 0.7); m.cam.shake(9); if (d.ex) for (const q of [0.45, 0.75, 1.02]) groundFire(m, f, f.x + f.facing * L * q, 0, 2); }
        f.grav = 1; f.pose(t < T1 + 0.1 ? K.blow : K.idle, 14); if (Math.random() < 0.3) FX.add({ type: 'smoke', x: J.head.x + J.fw.x * 10, y: J.head.y, vx: f.facing * 40, vy: -50, drag: 1.5, life: 0.6, size: 6, size1: 18, color: '120,110,108', add: false, alpha: 0.45 }); return t >= T1 + 0.24;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'backdraft', name: 'Backdraft', cd: 6.6,
      desc: 'He snaps his fingers. The air round the foe is sucked in, taking them with it, and then it all goes off. Dash out of it or get caught. BLAZING: three of them, one after another, following the foe.',
      icon: ICONS.backdraft,
      ai: { range: [150, 900], w: 1.05 },
      start(f) { f.d.ex = ex(f); f.d.n = 0; f.face(); f.vx *= 0.3; if (!f.onGround) { f.grav = 0.3; f.vy *= 0.3; } },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, J = f.pup.J, N = d.ex ? 3 : 1; f.vx = U.damp(f.vx, 0, 12, dt);
        if (t < 0.17) { f.pose(K.snap0, 30); if (Math.random() < 0.6) FX.flame(J.hF.x, J.hF.y, 0.8, 0, -30); return false; }
        if (d.n < N && t >= 0.17 + d.n * 0.2) {
          const c = o.center(), big = d.ex && d.n === N - 1; f.pup.snap(K.snap1); const h = f.pup.J.hF; FX.add({ type: 'flare', x: h.x, y: h.y - 6, rot: 0.4, life: 0.22, size: 40, color: '255,214,120', add: false }); FX.add({ type: 'star', x: h.x, y: h.y - 6, rot: 0.2, life: 0.18, size: 26, color: '255,255,255', add: false }); FX.ring(h.x, h.y - 6, { r0: 4, r1: 60, life: 0.2, color: '255,200,110', w: 4 });
          if (!d.n && !SL.Settings.get('hideCallouts')) FX.text(h.x + f.facing * 26, h.y - 44, 'SNAP!', '#ffdb5c', 30);
          m.addEnt(new Vacuum(f, U.clamp(c.x + U.clamp(o.vx * 0.12, -70, 70) * (d.n ? 1 : 0.4), 60, m.arena.width - 60), U.clamp(c.y, -520, -58), d.ex ? 0.36 : 0.4, big ? 126 : d.ex ? 92 : 104, big, d.ex ? (big ? 32 : 18) : 42));
          Au().play('snap', 1); Au().play('whoosh', 0.7); d.n++;
        }
        if (t > 0.3) f.grav = 1; f.pose(K.snap1, 22); return t >= 0.17 + (N - 1) * 0.2 + 0.3;
      },
      cancel(f) { f.grav = 1; },
    },
  ];

  // ---------------- ultimate: Heart of the Caldera ----------------
  /** a smooth path through [t, x, y] keys */
  function along(P, t) {
    let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(P.length - 1, i + 2)], u = U.clamp((t - b[0]) / (c[0] - b[0]), 0, 1);
    const q = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * u * u * u); return { x: q(1), y: q(2) };
  }
  const T_RISE = 0.75, T_BITE = 1.95, T_TOP = 3.35, T_FIST = 3.8;
  const ultimate = {
    name: 'Heart of the Caldera', kanji: '炎龍',
    desc: 'He calls the fire up out of the ground, and it comes as a dragon. It takes the foe in its jaws, carries them up through the sky, and brings them down into his fist. All of it goes into the punch. Once per match, at 50% HP or lower.',
    icon: ICONS.dragon,
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width, D = U.sign(o.x - f.x) || f.facing; f.facing = D; f.grav = 1; f.y = Math.min(0, f.y);
      const mid = U.clamp((f.x + o.x) / 2, 420, W - 420), P0 = [];
      // up out of the floor behind him, over his head, down on the foe
      P0.push([T_RISE - 0.1, f.x - D * 130, 200], [T_RISE, f.x - D * 140, 60], [0.98, f.x - D * 215, -290], [1.2, f.x - D * 60, -520], [1.45, U.lerp(f.x, o.x, 0.5), -560], [1.7, o.x + D * 150, -400], [1.86, o.x + D * 90, -170], [T_BITE, o.x + D * 8, -62]);
      // round and round, up into the sky, with them in its teeth
      const n = 11; for (let i = 1; i <= n; i++) { const u = i / n, a = Math.PI * 0.5 + D * u * TAU * 1.45, R = U.lerp(250, 205, u); P0.push([U.lerp(T_BITE, T_TOP - 0.25, u), U.lerp(o.x, mid, Math.min(1, u * 3)) + Math.cos(a) * R, -330 - u * 60 + Math.sin(a) * R * 0.92]); }
      const fx = U.clamp(f.x, 160, W - 160), hx = U.clamp(fx + D * 84, 120, W - 120); P0.push([T_TOP - 0.08, hx - D * 40, -690], [T_TOP + 0.12, hx + D * 26, -650], [T_FIST, hx, -170], [T_FIST + 0.2, hx - D * 4, -100]);
      c.d = { P: P0, D, hx, n: 0, last: 0, W };
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.D, W = d.W, dr = d.dr;
      f.vx = 0; if (f.y < 0 && !d.fin) f.y = Math.min(0, f.y + 900 * dt); f.onGround = f.y >= 0; o.grav = 1;
      if (t < T_RISE) {
        const k = t / T_RISE; m.gradeT.dark = 0.6; f.pose(t < 0.45 ? K.clasp : K.charge, 14); o.face(); o.pose(PO.look, 10);
        gather(f.x, f.y - 60, 90, 180, 3); for (let i = 0; i < 2; i++) FX.add({ type: 'fire', x: f.x + U.rand(-190, 190) * k, y: 2, vy: U.rand(-420, -160), life: U.rand(0.3, 0.5), size: U.rand(9, 20), size1: 2, layer: 0 });
        if (f.at(0.05)) Au().play('charge', 1); if (f.at(0.2) || f.at(0.45)) { Au().play('rumble', 0.8); m.cam.shake(9); FX.debris(f.x - D * 130, 0, 6, '255,120,40'); FX.decal(f.x - D * U.rand(60, 180), 0, 120, 'crack', 8); }
        m.focus = { x: f.x, y: f.y - 90, z: 1.35, k: 6 }; return false;
      }
      if (!d.dr) {
        d.dr = m.addEnt(new F.Dragon(f, { layer: 'front', size: 1.12, len: 1250, side: -D })); f.pup.snap(K.call); const x = f.x - D * 140; F.boom(f, m, x, -20, 150, 2); FX.debris(x, 0, 20, '255,120,40'); FX.ring(x, 0, { r0: 20, r1: 330, life: 0.5, color: '255,190,90', w: 12, flat: 0.24 }); FX.decal(x, 0, 200, 'scorch', 12);
        m.cam.shake(24); m.flash('255,200,120', 0.45); m.speed(0.35, x, -100, '#ffe0b0'); Au().play('boom', 1.3); Au().play('screech', 0.9); Au().play('fire', 1.2); return false;
      }
      if (t < T_FIST && !d.fin) {
        // steps small enough that its body keeps the shape of the path
        for (let i = 1; i <= 4; i++) { const p = along(d.P, t - dt + dt * i / 4); dr.to(p.x, p.y); }
        const h = dr.head, mo = dr.mouth(); for (let i = 0; i < 3; i++) FX.add({ type: 'fire', x: h.x + U.rand(-36, 36), y: h.y + U.rand(-36, 36), vx: U.rand(-90, 90), vy: U.rand(-120, 60), life: U.rand(0.25, 0.5), size: U.rand(14, 28), size1: 4, layer: 0 });
        if (t < T_BITE) {
          dr.jaw = U.damp(dr.jaw, t > 1.45 ? 0.95 : 0.35, 9, dt); f.pose(t < 1.4 ? K.call : K.throw, t < 1.4 ? 14 : 24); o.pose(PO.look, 12); o.face(); if (t - dt < 1.5 && t >= 1.5) { Au().play('screech', 1); m.cam.shake(12); }
          m.focus = { x: (f.x + o.x) / 2, y: -250, z: 0.72, k: 6 }; return false;
        }
        if (!d.bit) { d.bit = true; o.setState('ultVictim', true); o.vx = o.vy = 0; dr.jaw = 0.42; m.ultHit(c, 30, { power: 2, stop: 0.12, shake: 22, sfx: 'chomp' }); m.impact(o.x, -60, 0.1); F.boom(f, m, o.x, -50, 110, 1.4); Au().play('heavy', 1); Au().play('boom', 0.7); d.last = t; }
        o.onGround = false; o.x = mo.x; o.y = Math.min(0, mo.y + 58); o.facing = -dr.flip; SL.copyPose(o._tmp2, Math.floor(t * 11) % 2 ? PO.hurt : PO.launched); o._tmp2[10] = Math.sin(t * 13) * 0.5; o.pup.set(o._tmp2, 40); o.pup.place(o.x, o.y, o.facing, false); dr.jaw = 0.4 + 0.12 * Math.sin(t * 24);
        if (t - d.last >= 0.13 && t < T_TOP) { d.last = t; d.n++; m.ultHit(c, 9, { stop: 0.018, shake: 7, sfx: d.n % 2 ? 'hit' : 'fire' }); FX.fireBurst(mo.x, mo.y, 7, 320, 0.8); }
        if (t < T_TOP - 0.15) { f.pose(K.call, 12); m.focus = { x: U.lerp((f.x + h.x) / 2, U.clamp(h.x, 0, W), 0.35), y: -330, z: 0.64, k: 5 }; }
        else { f.facing = D; f.pose(K.cocked, 12); if (!d.wind) { d.wind = true; Au().play('charge', 1); m.addEnt(new Held(f, 'hB', 26, T_FIST - t)); Au().play('screech', 0.8); } gather(f.pup.J.hB.x, f.pup.J.hB.y, 40, 130, 2); m.focus = { x: f.x + D * 40, y: -190, z: 0.98, k: 7 }; m.speed(0.05, h.x, h.y, '#ffe0b0'); }
        return false;
      }
      if (!d.fin) {
        // it all goes into the fist, and the fist goes through them
        d.fin = true; d.ft = t; f.x = d.hx - D * 84; f.y = 0; f.facing = D; f.pup.snap(K.throw); o.x = d.hx + D * 14; o.y = -22; o.facing = -D; o.pup.place(o.x, o.y, o.facing, false); dr.to(d.hx - D * 6, -84);
        d.x2 = d.hx + D * 40; d.dr2 = m.addEnt(new F.Dragon(f, { layer: 'front', size: 1.3, len: 1500, side: -D, jaw: 0.85 })); d.dr2.ang = D > 0 ? 0 : Math.PI; d.dr2.path.push({ x: d.hx - D * 90, y: -80 });
        m.ultFinish(c, 128, D * 1150, -620); m.impact(d.hx, -80, 0.18); m.flash('255,255,255', 0.7); m.speed(0.6, d.hx, -80, '#fff1c0'); m.cam.shake(32); m.cam.zoomPunch(0.12); m.gradeT.dark = 0.25;
        F.boom(f, m, d.hx + D * 20, -84, 210, 2.4); FX.ring(d.hx, -84, { r0: 30, r1: 520, life: 0.6, color: '255,190,90', w: 16 }); FX.ring(d.hx, -84, { r0: 10, r1: 330, life: 0.42, color: '255,255,230', w: 7 }); FX.light(d.hx, -84, 640, '255,120,40', 0.8, 1); FX.decal(d.hx, 0, 260, 'scorch', 12); Au().play('boom', 1.5); Au().play('screech', 1.1); Au().play('heavy', 1);
        return false;
      }
      const k = t - d.ft;
      // the first one drains away into his knuckles while the second leaves them
      if (dr) { dr.len = Math.max(0, dr.full * (1 - k / 0.42)); dr.jaw = 0.1; dr.size = 1.12 * Math.max(0.2, 1 - k * 1.7); if (k > 0.4) dr.dead = true; }
      const d2 = d.dr2; if (d2 && !d2.dead) { for (let i = 1; i <= 4; i++) { const q = k - dt + dt * i / 4, x = d.x2 + D * 2300 * q; d2.to(x, -92 - 210 * q + Math.sin(q * 11) * 60 * Math.min(1, q * 4)); } if (k > 1.15) d2.dead = true; if (k < 0.7) for (let i = 0; i < 4; i++) FX.add({ type: 'fire', x: d2.head.x + U.rand(-50, 50), y: d2.head.y + U.rand(-50, 50), vx: -D * U.rand(60, 300), vy: U.rand(-160, 60), life: U.rand(0.3, 0.6), size: U.rand(18, 34), size1: 5, layer: 0 }); }
      if (k > 0.5) m.gradeT.dark = 0; f.pose(k < 0.85 ? K.throw : K.idle, k < 0.85 ? 40 : 8); if (k > 0.35 && Math.random() < 0.6) FX.add({ type: 'smoke', x: f.pup.J.hB.x, y: f.pup.J.hB.y, vx: U.rand(-20, 20), vy: -80, drag: 1, life: 0.8, size: 8, size1: 26, color: '120,110,108', add: false, alpha: 0.5 });
      m.focus = { x: f.x + D * (180 + 260 * Math.min(1, k * 2)), y: -170, z: 0.86, k: 5 }; return k > 1.25;
    },
  };

  // ---------------- the string: palm, elbow, spinning heel, both palms ----------------
  const combo = [
    { dur: 0.25, cancel: 0.12, lunge: 125, trail: 'handF', trailT: [0.02, 0.13], keys: [[0, K.palm0], [0.06, K.palm1, U.ease.out], [0.15, K.palm1], [0.25, K.idle]],
      hits: [{ t: 0.05, life: 0.07, ox: 48, oy: -76, hw: 32, hh: 18, dmg: 23, kb: [140, -30], stun: 0.33 }], fx(f) { if (f.at(0.05)) lash(f, 'hF', 34, 0); } },
    { dur: 0.28, cancel: 0.14, lunge: 170, trail: 'handB', trailT: [0.03, 0.15], keys: [[0, K.elbow0], [0.08, K.elbow1, U.ease.out], [0.18, K.elbow1], [0.28, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 44, oy: -78, hw: 36, hh: 22, dmg: 25, kb: [170, -40], stun: 0.35 }], fx(f) { if (f.at(0.07)) lash(f, 'eB', 40, 0.35); } },
    { dur: 0.36, cancel: 0.2, lunge: 200, trail: 'footB', trailT: [0.06, 0.22], keys: [[0, K.heel0], [0.07, K.heel0], [0.14, K.heel1, U.ease.out], [0.24, K.heel1], [0.36, K.heel2]],
      hits: [{ t: 0.12, life: 0.09, ox: 56, oy: -78, hw: 46, hh: 28, dmg: 28, kb: [200, -90], stun: 0.42, burn: 1 }], fx(f) { if (f.at(0.09)) arc(f, { oy: -74, R: 84, w: 36, a0: 2.3, a1: -0.55, life: 0.26 }); if (f.at(0.1)) Au().play('fire', 0.4); } },
    { dur: 0.54, cancel: 0.34, lunge: 240, trail: 'handF', trailT: [0.08, 0.24], keys: [[0, K.burst0], [0.11, K.burst0], [0.17, K.burst1, U.ease.out], [0.36, K.burst1], [0.54, K.idle]],
      hits: [{ t: 0.16, life: 0.1, ox: 62, oy: -72, hw: 54, hh: 38, dmg: 42, kb: [640, -430], launch: true, burn: 2, heavy: true, spin: 6 }],
      fx(f, t) { if (t < 0.13) { const J = f.pup.J; gather(J.hF.x, J.hF.y, 20, 60, 1); } if (f.at(0.16)) { const x = f.x + f.facing * 76, y = f.y - 78; F.boom(f, f.m, x, y, f.blaze > 0 ? 74 : 54, 0.9); f.m.addEnt(new Gust(f, x - f.facing * 14, y, f.blaze > 0 ? 190 : 140)); Au().play('fire', 0.8); Au().play('boom', 0.35); f.m.cam.shake(5); } } },
  ];
  /** a tongue of flame off whatever he just hit them with */
  function lash(f, joint, L, a) { const h = f.pup.J[joint]; f.m.addEnt(new Gust(f, h.x, h.y, L * (f.blaze > 0 ? 2.3 : 1.7), a)); FX.fireBurst(h.x + f.facing * 10, h.y, f.blaze > 0 ? 7 : 4, 200, 0.6); }
  /** a jet of fire going forward out of a blow: there and gone */
  class Gust extends F.Ent {
    constructor(f, x, y, L, a) { super(f, 'front'); Object.assign(this, { x, y, L, a: a || 0, d: f.facing }); }
    update(dt) { this.t += dt; if (this.t > 0.2) this.dead = true; }
    draw(ctx) { const k = this.t / 0.2, e = U.ease.out(Math.min(1, k * 2.6)), q = U.clamp((k - 0.35) / 0.65, 0, 1); ctx.save(); ctx.translate(this.x + this.d * this.L * q * 0.55, this.y); ctx.scale(this.d, 1); ctx.rotate(this.a); for (let L = 0; L < 4; L++) { ctx.fillStyle = C[L]; for (const s of [-1, 1, 0]) { const z = (1 - L * 0.22) * (1 - q); F.lick(ctx, 0, s * this.L * 0.07, this.L * (s ? 0.09 : 0.13) * z, this.L * (s ? 0.68 : 1) * e * (1 - L * 0.1), Math.PI / 2 + s * 0.26, s * 6); } } ctx.restore(); }
  }
  const air = {
    dur: 0.44, cancel: 0.3, grav: 0.55, trail: 'footF', trailT: [0.06, 0.26], keys: [[0, K.axe0], [0.1, K.axe0], [0.19, K.axe1, U.ease.in2], [0.44, PO.fall]],
    hits: [{ t: 0.13, life: 0.13, ox: 42, oy: -44, hw: 44, hh: 48, dmg: 32, kb: [240, -240], stun: 0.36, burn: 1.5 }],
    fx(f) { if (f.at(0.09)) { arc(f, { oy: -62, R: 82, w: 40, a0: -2.2, a1: 1.15, life: 0.28 }); Au().play('fire', 0.4); } },
  };

  /** in front of him: his fists, always lit, and three flames over his head that fill as he heats up */
  function drawHeat(ctx, f) {
    const J = f.pup.J, s = J.s || 1, t = f.m ? f.m.t : 0, h = f.heat || 0, k = h / 100, B = f.blaze > 0;
    if (f.state === 'ko' || f.kv) return;
    ctx.save(); const wind = U.clamp(-f.vx / 900, -1, 1);
    if (B) SL.drawSil(ctx, J, '#ffdb5c', 6 + 8, 0.2 + 0.05 * Math.sin(t * 9), false);
    for (const [q, i] of [[J.hB, 0], [J.hF, 3.1]]) { const r = (4.6 + 3 * k + (B ? 2.5 : 0)) * s; F.flame(ctx, q.x, q.y + r * 0.7, r, r * (2.3 + 1.1 * k), wind, t, i, 3); }
    if (B) for (const [q, i] of [[J.fB, 1.4], [J.fF, 4.2]]) F.flame(ctx, q.x, q.y + 3 * s, 5.5 * s, 17 * s, wind, t, i, 3);
    if (h > 2 && f.state !== 'ult') {
      const cx = J.head.x, cy = J.head.y - (50 + 15 * k + (B ? 9 : 0)) * s;
      for (let i = 0; i < 3; i++) {
        const u = U.clamp((h - i * 33.4) / 33.3, 0, 1), x = cx + (i - 1) * 22 * s, y = cy - (i === 1 ? 5 : 0) * s;
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.strokeStyle = '#1c1b1f'; ctx.lineWidth = 3 * s; F.lick(ctx, x, y, 6.5 * s, 21 * s, 0, 0); ctx.stroke();
        if (u > 0) { ctx.fillStyle = B ? C[3] : u >= 1 ? C[2] : C[1]; F.lick(ctx, x, y, 6.5 * s * (0.55 + 0.45 * u), 21 * s * (0.35 + 0.65 * u), 0, Math.sin(t * 13 + i * 2) * 1.5 * s); if (B || u >= 1) { ctx.fillStyle = C[4]; F.lick(ctx, x, y - 0.5 * s, 3 * s, 10 * s, 0, 0); } }
      }
    }
    ctx.restore();
  }

  const introKeys = [[0, K.introA], [0.35, K.introA], [0.55, K.introB, U.ease.out], [0.9, K.introB], [1.2, K.idle]];

  // ---------------- CPU game plan: the hero. Close the gap, burn through guards, never let them breathe ----------------
  const COMET = 0, SUNRISE = 1, WHEEL = 2, BREATH = 3, BACK = 4;
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy, ground = Math.abs(dy) < 110;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    const open = c.rec > 0.12 || (o.state === 'ability' && !c.stance), hot = f.blaze > 0;
    // jumping at him: the kick goes straight up through them
    if (!o.onGround && dy < -40 && dy > -260 && dist < 150 && ai.ok(SUNRISE) && r < 0.7) { ai.press('ab', SUNRISE); return true; }
    // a guard: burn it off them
    if (guarding && dist < 280 && ground && ai.ok(BREATH) && r < 0.6) { ai.press('ab', BREATH); return true; }
    // busy with something: roll through it, or blow it up from here
    if (open && dist > 70 && dist < 440 && ground && ai.ok(WHEEL) && r < 0.55) { ai.press('ab', WHEEL); return true; }
    if (open && dist > 200 && ai.ok(BACK) && r < 0.5) { ai.press('ab', BACK); return true; }
    // BLAZING: spend it
    if (hot) {
      if (dist < 400 && Math.abs(dy) < 160 && ai.ok(BREATH) && r < 0.4) { ai.press('ab', BREATH); return true; }
      if (dist > 160 && ai.ok(BACK) && r < 0.5) { ai.press('ab', BACK); return true; }
      if (dist > 180 && dy > -150 && ai.ok(COMET) && r < 0.5) { ai.press('ab', COMET); return true; }
      if (dist > 70 && dist < 560 && ground && ai.ok(WHEEL) && r < 0.4) { ai.press('ab', WHEEL); return true; }
    }
    // nearly full: stay in and keep swinging to finish the gauge
    if ((f.heat || 0) > 70 && !hot && dist > 140 && dist < 420 && ground && r < 0.35) { ai.mx = c.dir; ai.moveT = 0.25; if (f.dashCd <= 0 && r < 0.15) ai.press('dash'); return true; }
    // keeping away from him: a fist to make them move, a snap to catch them doing it
    if (dist > 240 && dist < 900 && dy > -150 && ai.ok(COMET) && r < 0.45) { ai.press('ab', COMET); return true; }
    if (dist > 220 && ai.ok(BACK) && r < 0.3) { ai.press('ab', BACK); return true; }
    return false;
  }

  // ---------------- definition ----------------
  const FLARIS = {
    id: 'flaris',
    name: 'FLARIS',
    title: 'The Blazing Fist',
    kanji: '炎',
    element: 'fire',
    elementRGB: '242,106,27',
    ghostColor: 'rgb(242,106,27)',
    trailRGB: '242,106,27',
    bio: 'A hot-blooded brawler from Ember Village whose fists burn hotter than the volcano he grew up beside. The longer a fight goes, the hotter he gets, until he catches fire altogether. He fights for the people back home, and for the roar of a crowd.',
    style: { color: '#f26a1b', colorBack: '#d4540f', glowRGB: '242,106,27', width: 6.2 },
    colors: { main: '#f26a1b', light: '#ffd9a8', dark: '#9a3a0c' },
    stats: { hp: 1120, speed: 570, jump: 1080 },
    dash: { speed: 1450, dur: 0.18, cd: 0.45, air: 1 },
    ai: { range: [50, 240], abilityRate: 1.2, retreat: 0.1, dashRate: 1.4, aa: SUNRISE, think },
    bounce: 7,
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, runArms: [0.5, 1.9, 0.2, 2.0] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    drawWings,
    decor: {},
    overlay(ctx, f) { if (f.m) drawHeat(ctx, f); },
    // HEAT: landing hits stokes it, taking them a little (he fights better angry)
    onDealHit(f, o, h, dmg) {
      addHeat(f, 4 * (h.noCombo ? 0.45 : 1) + dmg * 0.26);
      if (f.blaze > 0 && o.state !== 'ko') { o.burn = Math.max(o.burn, 1.6); o.burnTick = Math.min(o.burnTick, 0.25); }
    },
    onHurt(f, src, h, dmg) { addHeat(f, dmg * 0.08); },
    ambient(f, dt) {
      if (f.m) {
        f.heat = f.heat || 0;
        if (f.m.addEnt && f.m.ents && (!f.mane || f.mane.dead || f.m.ents.indexOf(f.mane) < 0)) f.mane = f.m.addEnt(new Aura(f));
        if (f.blaze > 0) {
          f.blaze -= dt;
          f.heat = 100 * Math.max(0, f.blaze) / BLAZE_T;
          if (f.blaze <= 0) { f.blaze = 0; f.heat = 0; FX.add({ type: 'smoke', x: f.x, y: f.y - 80, vx: 0, vy: -60, drag: 1.5, life: 0.9, size: 18, size1: 44, color: '120,110,108', add: false, alpha: 0.5, layer: 0 }); }
          if (Math.random() < dt * 26) FX.flame(f.x + U.rand(-20, 20), f.y - U.rand(10, 120), 0.9, 0, -80, 0);
          if (Math.random() < dt * 16) FX.add({ type: 'ember', x: f.x + U.rand(-26, 26), y: f.y - U.rand(10, 120), vx: U.rand(-40, 40), vy: U.rand(-240, -100), life: 0.7, size: 3, color: '255,170,60' });
        } else if (f.m.phase === 'fight' && f.state !== 'ult') {
          // it cools off if he isn't fighting
          f.heat = Math.max(0, f.heat - dt * (f.state === 'idle' || f.state === 'block' ? 5 : 2.5));
        }
        // heat makes him hit harder and move faster
        f.dmgMult = KIT * (1 + f.heat * 0.0016 + (f.blaze > 0 ? 0.12 : 0));
        f.spdMult = 1 + f.heat * 0.0008 + (f.blaze > 0 ? 0.1 : 0);
      }
      const J = f.pup.J; if (Math.random() < dt * (5 + (f.heat || 0) * 0.08)) FX.flame(J.hF.x, J.hF.y, 0.45 + (f.heat || 0) * 0.005, 0, -30);
      if (f.state === 'run' && Math.random() < dt * 20) FX.add({ type: 'fire', x: f.x - f.facing * 10, y: f.y - 3, vx: -f.facing * 60, vy: -50, life: 0.3, size: 8, size1: 2, layer: 0 });
    },
    dashFx(f) { FX.fireBurst(f.x, f.y - 50, 10, 220, 0.7); if (f.m && f.m.addEnt) f.m.addEnt(new F.Ribbon(f, 0.2, f.blaze > 0 ? 34 : 25)); },
    dashTrail(f) {
      FX.add({ type: 'fire', x: f.x + U.rand(-15, 15), y: f.y - U.rand(20, 100), vx: -f.d.dir * 200, vy: -40, life: 0.25, size: 12, size1: 3, layer: 0 });
    },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.55)) {
        const J = f.pup.J, x = (J.hF.x + J.hB.x) / 2, y = (J.hF.y + J.hB.y) / 2;
        F.boom(f, f.m, x, y, 62, 1.2);
        Au().play('fire');
        f.m.cam.shake(6);
      }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.3 ? K.idle : K.victory);
      tmp[1] += Math.sin(t * 2) * 0.03;
      if (t > 0.3) {
        const J = f.pup.J;
        if (Math.random() < 0.7) FX.add({ type: 'fire', x: J.hF.x + U.rand(-6, 6), y: J.hF.y - 4, vx: U.rand(-40, 40), vy: U.rand(-420, -220), life: U.rand(0.3, 0.6), size: U.rand(14, 24), size1: 3 });
      }
      if (f.at(0.3)) {
        FX.fireBurst(f.pup.J.hF.x, f.pup.J.hF.y, 30, 400); Au().play('fire');
        // a small one, going round and round over his head
        if (f.m && f.m.addEnt) { const dr = f.m.addEnt(new F.Dragon(f, { size: 0.36, len: 420, layer: 'back', floor: false, side: -1 })); dr.step = (dt) => { if (f.state !== 'victory') { dr.a -= dt * 3; if (dr.a <= 0) dr.dead = true; } const q = dr.t * 3.6 - 2; dr.to(f.x + Math.sin(q) * 88, f.y - 176 - Math.cos(q) * 34); }; }
      }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(FLARIS);
  SL.FireKit = { groundFire, drawWings };
})();
