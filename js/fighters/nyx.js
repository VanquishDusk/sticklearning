/* =====================================================================
   NYX — The Black Ice (shade)
   Cryonyx doesn't cast a shadow any more. It got up off the floor one
   night and walked out of the Frozen North on its own, and it took
   everything he never says with it. It looks just like him, the wrong
   way round: black where he's blue, with a pale line where the ink
   should be. Same blade. It talks.
   CUTS: every blow he lands leaves a thin cut hanging in the foe. They
   don't open... until NIGHTFALL, and then every one opens at once.
   SHADOWS: once a move of his lands he can sink out of it into the floor
   (two to spend; they come back), slide under the foe and come up behind
   them already in the next one. His combos are his own to build.
   How his ravens, his moon and his night are drawn: nyx-night.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, N = SL.NyxNight, { sin, cos, min, max, PI } = Math;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 0.68;
  const BLACK = '#16151b', BLACK_B = '#0e0d12', PALE = '#d4eafa', PALE_RGB = '212,234,250', GLOW_RGB = '150,200,240';
  const CUT_LIFE = 4.5, MAX_CUTS = 9, SHADOWS = 2, SHADOW_T = 4.6;
  const RAVENS = 0, TWO = 1, ICE = 2, MOON = 3, FALL = 4;

  // he moves the way Cryonyx moves: the same poses, the same blade
  const CRY = SL.Roster.find((d) => d.id === 'cryonyx');
  const CK = CRY.K;
  const K = Object.assign({}, CK, {
    sink: P(0.75, 0.35, 0.6, 0.5, -0.5, 0.9, 1.7, -2.5, 0.7, -2.2, 0, 0, 0, -1.3),
    still: P(0.12, 0.05, 0.35, 1.25, -0.35, 1.6, 0.3, -0.25, -0.3, -0.15, 0, 0, 0, -1.3),
    plant: P(0.55, 0.25, 0.4, 0.1, -0.3, 0.6, 1.1, -1.4, -0.2, -0.9, 0, 0, 0, -1.85),
    flick0: P(-0.1, -0.1, 2.6, 0.5, -0.4, 0.7, 0.45, -0.5, -0.4, -0.2, 0, 0, 0, 0.4),
    flick1: P(0.35, -0.05, 1.3, 0.05, -0.6, 0.5, 0.7, -0.5, -0.55, -0.1, 0, 0, 0, -0.7),
    rise: P(-0.15, -0.35, 3.0, 0.05, -0.8, 0.6, 0.5, -0.3, -0.4, -0.2, 0, 0, 0, -1.25),
    back: P(0.0, 0.3, 0.25, -0.1, -0.2, 0.3, 0.12, -0.1, -0.1, -0.05, 0, 0, 0, -1.3),
    // the string: the blade the wrong way round in his fist, a turn down low, a thrust that happens twice, and all of it at once
    rev0: P(0.18, -0.05, -0.75, 0.9, 0.5, 1.6, 0.55, -0.7, -0.45, -0.3, 0, 0, 0, 1.0),
    rev1: P(0.4, -0.15, 1.75, 0.35, -0.9, 0.8, 0.85, -0.65, -0.7, -0.1, 0, 0, 0, 1.5),
    low0: P(0.7, -0.2, -0.9, 0.3, 0.9, 0.8, 1.5, -2.2, 0.1, -1.7, 0, 0, 0, -0.9),
    low1: P(0.62, -0.35, 1.25, 0.05, -1.3, 0.3, 1.75, -1.1, -0.35, -1.9, 0, 0, 0, -1.25),
    cleave0: P(-0.35, -0.3, 3.4, 0.4, 3.1, 0.5, 0.85, -0.9, -0.5, -0.4, 0, 0, 0, 0.5),
    cleave1: P(0.85, 0.0, 0.85, 0.05, 0.7, 0.15, 1.35, -1.4, -0.95, -0.1, 0, 0, 0, -1.2),
    // whistling them up
    caw0: P(0.32, 0.1, -0.6, 1.3, 1.0, 1.7, 0.75, -1.0, -0.4, -0.6, 0, 0, 0, 0.4),
    caw1: P(-0.12, -0.3, 2.2, 0.1, -1.2, 0.3, 0.7, -0.6, -0.6, -0.2, 0, 0, 0, -0.7),
    // the moon
    hush: P(0.02, 0.15, 0.5, 2.1, 0.4, 2.2, 0.25, -0.35, -0.25, -0.35, 0, 0, 0, -1.9),
    eclipse: P(-0.05, -0.3, 1.9, 0.2, -1.9, -0.2, 0.6, -0.5, -0.6, -0.4, 0, 0, 0, -1.2),
    // the longest shadow there is
    noon: P(-0.12, -0.35, 3.15, 0.05, 2.95, 0.1, 0.45, -0.4, -0.45, -0.2, 0, 0, 0, -1.3),
    dusk: P(0.8, 0.05, 1.35, 0.05, 1.2, 0.12, 1.25, -1.3, -0.85, -0.1, 0, 0, 0, -1.35),
  });

  // ---------------- the element: black ice, pale glints ----------------
  function blackBits(x, y, n, spd) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(0.3, 1) * (spd || 260);
      FX.add({ type: 'shard', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, ay: 900, drag: 1.5, life: U.rand(0.35, 0.6), size: U.rand(4, 8), rot: a, vr: U.rand(-10, 10), fill: BLACK, add: false });
    }
  }
  function glints(x, y, n) {
    for (let i = 0; i < n; i++) FX.add({ type: 'line', x: x + U.rand(-14, 14), y: y + U.rand(-14, 14), vx: U.rand(-120, 120), vy: U.rand(-120, 60), drag: 4, life: 0.22, size: 2, len: U.rand(8, 16), rot: Math.random() * TAU, color: PALE_RGB, add: false });
  }
  SL.Elements.shade = {
    rgb: GLOW_RGB, card: 'mote', sfx: 'ice',
    hit(x, y, p) { blackBits(x, y, Math.round(3 + 5 * p), 240); glints(x, y, 3); },
    jump(x, y) { blackBits(x, y - 4, 4, 140); },
    mote(x, y, vx, vy) { FX.add({ type: 'shade', x, y, vx: vx * 0.3, vy: vy * 0.3 - 30, drag: 2, life: 0.45, size: 8, color: PALE_RGB, fill: BLACK, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.shade = function (x, y, vx, vy) {
    if (Math.random() < 0.35) FX.add({ type: 'shard', x, y, vx: vx * 0.1, vy: vy * 0.1, ay: 500, drag: 2, life: 0.35, size: U.rand(3, 5), rot: Math.random() * TAU, vr: 8, fill: BLACK, add: false });
  };

  /** his sword: the same blade as Cryonyx's, with a pale line round it so it shows on him */
  function blade(ctx, pup, J, alpha) {
    const a = pup.bladeA * alpha;
    if (a <= 0.02) return;
    const s = J.s;
    ctx.globalAlpha = a; ctx.lineCap = 'round';
    ctx.strokeStyle = PALE; ctx.lineWidth = 5.6 * s;
    ctx.beginPath(); ctx.moveTo(J.hF.x, J.hF.y); ctx.lineTo(J.tip.x, J.tip.y); ctx.stroke();
    SL.drawIceBlade(ctx, pup, J, alpha);
    ctx.globalAlpha = 1;
  }

  // ---------------- CUTS: hanging in the foe until he sheathes ----------------
  /** the cuts Nyx has left in his foe, drawn over them (on top of everything) */
  class Cuts {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.list = []; this.T = 0; this.open = []; this.dead = false; }
    add(n) {
      for (let k = 0; k < (n || 1); k++) {
        if (this.list.length >= MAX_CUTS) break;
        const i = this.list.length;
        this.list.push({ u: U.rand(0.05, 1.15), off: U.rand(-9, 9), a: (i % 2 ? 0.6 : -0.6) + U.rand(-0.5, 0.5), L: U.rand(22, 34), t: 0 });
      }
      this.T = 0;
      Au().play('slice', 0.35);
    }
    /** every cut opens at once (just the look of it: the damage is the caller's) */
    burst() {
      const o = this.f.opp;
      for (const c of this.list) {
        const p = this.pt(o, c);
        this.open.push({ x: p.x, y: p.y, a: p.a, L: c.L, t: 0 });
        blackBits(p.x, p.y, 3, 300); glints(p.x, p.y, 2);
      }
      this.list.length = 0; this.T = 0;
    }
    clear() { this.list.length = 0; }
    pt(o, c) {
      const J = o.pup.J, ux = J.neck.x - J.hip.x, uy = J.neck.y - J.hip.y, L = Math.hypot(ux, uy) || 1;
      const nx = -uy / L, ny = ux / L;
      // along the body from the neck down, and a little way down the front leg past the hip
      let x, y;
      if (c.u <= 1) { x = U.lerp(J.neck.x, J.hip.x, c.u); y = U.lerp(J.neck.y, J.hip.y, c.u); }
      else { const k = (c.u - 1) / 0.6; x = U.lerp(J.hip.x, J.kF.x, k); y = U.lerp(J.hip.y, J.kF.y, k); }
      return { x: x + nx * c.off, y: y + ny * c.off, a: c.a + Math.atan2(uy, ux) + Math.PI / 2 };
    }
    update(dt) {
      const f = this.f, o = f.opp;
      for (const c of this.list) c.t += dt;
      for (let i = this.open.length - 1; i >= 0; i--) { this.open[i].t += dt; if (this.open[i].t > 0.4) this.open.splice(i, 1); }
      if (!this.list.length) return;
      this.T += dt;
      const cine = f.m && f.m.cine && f.m.cine.f === f;
      // left too long, they close up on their own
      if ((this.T > CUT_LIFE && !cine) || !o || o.hp <= 0 || (f.m && f.m.phase === 'result')) {
        if (o && o.hp > 0) for (const c of this.list) { const p = this.pt(o, c); glints(p.x, p.y, 1); }
        this.list.length = 0;
      }
    }
    draw(ctx) {
      const f = this.f, o = f.opp;
      if (!o || (o.kv && o.kv.hide)) return;
      ctx.save(); ctx.lineCap = 'round';
      const fade = this.T > CUT_LIFE - 0.8 ? Math.max(0.25, (CUT_LIFE - this.T) / 0.8) : 1;
      for (const c of this.list) {
        const p = this.pt(o, c), k = Math.min(1, c.t / 0.08), L = c.L * k * 0.5;
        const dx = Math.cos(p.a) * L, dy = Math.sin(p.a) * L, sh = Math.sin(c.t * 40) * 0.6;
        ctx.globalAlpha = fade;
        ctx.strokeStyle = PALE; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(p.x - dx, p.y - dy + sh); ctx.lineTo(p.x + dx, p.y + dy + sh); ctx.stroke();
        ctx.strokeStyle = BLACK; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(p.x - dx * 0.9, p.y - dy * 0.9 + sh); ctx.lineTo(p.x + dx * 0.9, p.y + dy * 0.9 + sh); ctx.stroke();
      }
      for (const c of this.open) {
        const k = c.t / 0.4, L = c.L * (0.5 + k * 1.2), dx = Math.cos(c.a) * L, dy = Math.sin(c.a) * L;
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8 * (1 - k) + 1;
        ctx.beginPath(); ctx.moveTo(c.x - dx, c.y - dy); ctx.lineTo(c.x + dx, c.y + dy); ctx.stroke();
        ctx.strokeStyle = BLACK; ctx.lineWidth = 3 * (1 - k) + 0.5;
        ctx.beginPath(); ctx.moveTo(c.x - dx * 0.8, c.y - dy * 0.8); ctx.lineTo(c.x + dx * 0.8, c.y + dy * 0.8); ctx.stroke();
      }
      ctx.restore();
    }
  }
  const cutsOf = (f) => (f.nyxCuts && !f.nyxCuts.dead && f.m && f.m.ents.indexOf(f.nyxCuts) >= 0 ? f.nyxCuts : (f.nyxCuts = f.m.addEnt(new Cuts(f))));
  const nCuts = (f) => (f.m ? cutsOf(f).list.length : 0);

  /** click: every cut opens at once. Returns how many there were */
  function release(f, m) {
    const C = cutsOf(f), n = C.list.length, o = f.opp;
    if (!n || !o || o.hp <= 0) return 0;
    let dmg = 0;
    for (let i = 0; i < n; i++) dmg += 6 + i;
    const oc = o.center();
    const opt = n >= 6 ? { freeze: 1.0, kb: [0, 0] } : n >= 3 ? { kb: [240, -640], launch: true, spin: 5 } : { kb: [220, -120], stun: 0.45 };
    const res = o.takeHit(Object.assign({ dmg, unblockable: true, element: 'shade', clash: false, cutRelease: true, x: f.x, kbDir: U.sign(o.x - f.x) || f.facing, heavy: n >= 3 }, opt), f, oc.x, oc.y);
    if (!res) return 0;
    C.burst();
    FX.text(o.x, o.y - 190, n + (n === 1 ? ' CUT' : ' CUTS'), PALE, Math.min(52, 28 + n * 3));
    m.hitstop = Math.max(m.hitstop, 0.05 + n * 0.008);
    m.cam.shake(4 + n * 1.5);
    Au().play('shatter', 0.4 + n * 0.06); Au().play('slice', 1);
    return n;
  }

  // ---------------- SHADOWS: what he spends to sink out of a move ----------------
  const shadeOf = (f) => f.nyxShade || (f.nyxShade = { n: SHADOWS, t: 0 });
  const usable = (f, i) => i !== f.abI && f.cds[i] <= 0 && (i !== ICE || f.opp.onGround);
  /** a move of his has landed: sink out of it into the floor, and come up behind them already in another one */
  function sinkCancel(f, m) {
    const d = f.d; if (!d.landed || d.chained || f.st < (f.ab.chainAt || 0.1)) return false;
    const S = shadeOf(f); if (S.n < 1) return false; let next;
    if (f.ctrl instanceof SL.AIController) {
      if (d.aiTried) return false; d.aiTried = true; if (Math.random() > f.ctrl.L.combo * 1.1) return false; next = nextMove(f); if (next < 0) return false;
    } else {
      // played by hand: press another move's key once this one has landed
      const b = f.buf; if (!b || b.a !== 'ab' || !usable(f, b.i)) return false; next = b.i; f.buf = null;
    }
    d.chained = true; S.n--; if (f.ab.cancel) f.ab.cancel(f, m); m.clearHitboxes(f); f.grav = 1; f.armor = 0; f.passThrough = false; f.pup.alpha = 1; f.pup.trailOn = null;
    f.nyxSink = true; f.startAbility(next); return true;
  }
  /** what to come up into: the night if there are cuts to open, else something to add more */
  function nextMove(f) {
    const n = nCuts(f); if (n >= 5 && usable(f, FALL)) return FALL;
    for (const i of f.opp.onGround ? [ICE, MOON, TWO, RAVENS] : [TWO, RAVENS, MOON]) if (usable(f, i)) return i;
    return n >= 2 && usable(f, FALL) ? FALL : -1;
  }
  /** under the floor: he's a shadow on it, and nothing can touch him. True once he's up behind them */
  function travel(f, t, dt, m) {
    const d = f.d, o = f.opp, W = m.arena.width; f.inv = max(f.inv, 0.08);
    if (d.t0 === undefined) { if (!f.onGround && t < 0.45) { f.vy = max(f.vy, 1900); f.pose(K.airB, 20); return false; } d.t0 = t; d.side = U.sign(o.x - f.x) || f.facing; blackBits(f.x, f.y - 4, 5, 160); Au().play('ice', 0.4); }
    const u = t - d.t0; if (u < 0.09) { f.vx = 0; f.pose(K.sink, 34); f.pup.alpha = 1 - u / 0.09; d.flat = u / 0.09; return false; }
    if (d.up === undefined) {
      f.pup.alpha = 0; d.flat = 1; const tx = U.clamp(o.x + d.side * 95, 50, W - 50); f.passThrough = true; f.vx = (U.sign(tx - f.x) || d.side) * 2300; if (Math.random() < dt * 40) FX.add({ type: 'shade', x: f.x + U.rand(-20, 20), y: f.y - 2, vx: -f.vx * 0.05, vy: -40, drag: 2, life: 0.3, size: 7, color: PALE_RGB, fill: BLACK, add: false });
      if (Math.abs(tx - f.x) < 40 || u > 0.55) { d.up = t; f.vx = 0; f.passThrough = false; f.x = U.clamp(f.x, 50, W - 50); f.facing = U.sign(o.x - f.x) || -d.side; blackBits(f.x, f.y - 4, 6, 200); } return false;
    }
    const q = (t - d.up) / 0.06; f.pose(K.sink, 34); f.pup.alpha = min(1, q); d.flat = max(0, 1 - q); if (q < 1) return false;
    f.pup.alpha = 1; if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 190, 'BEHIND YOU', PALE, 22); return true;
  }
  /** every move goes through here, so he can sink out of it and come up into it */
  function sinkable(ab) {
    const start = ab.start, update = ab.update, cancel = ab.cancel;
    ab.start = function (f, m) { if (f.nyxSink) { f.nyxSink = false; f.d.sunk = true; f.vx *= 0.3; Au().play('whoosh', 0.5); return; } start(f, m); };
    ab.update = function (f, t, dt, m) {
      if (f.d.sunk) { if (travel(f, t, dt, m)) { f.d = {}; f.st = 0; f.pst = -1; f.face(); start(f, m); } return false; }
      if (sinkCancel(f, m)) return false; return update(f, t, dt, m);
    };
    ab.cancel = function (f, m) { if (f.d.sunk) { f.pup.alpha = 1; f.passThrough = false; f.d.flat = 0; return; } if (cancel) cancel(f, m); };
    return ab;
  }

  // ---------------- what comes out of the dark ----------------
  /** small shards for his kills and his ending */
  function drawShard(ctx, x, y, ang, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s * 0.7, s * 0.32); ctx.lineTo(-s * 0.45, 0); ctx.lineTo(-s * 0.7, -s * 0.32); ctx.closePath(); ctx.fillStyle = BLACK; ctx.fill(); ctx.strokeStyle = PALE; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  }
  const slash = (f, o) => { if (f.m && f.m.addEnt) f.m.addEnt(new N.Slash(f, o)); };
  function raven(f, i, x, y, ang) {
    const sp = 700; return f.proj({
      x, y, vx: cos(ang) * sp, vy: sin(ang) * sp, r: 15, life: 1.9, dmg: 11, kb: [90, -50], stun: 0.3, element: 'shade', groundDie: false, target: f.opp, homing: 0, seed: i * 1.7,
      onUpdate(p, dt) { p.homing = p.t < 0.13 + i * 0.03 ? 0 : p.t < 1 ? 9 : 0; const v = min(1250, sp + p.t * 1100), q = Math.hypot(p.vx, p.vy) || 1; p.vx *= v / q; p.vy *= v / q; if (p.y > -16) { p.y = -16; p.vy = -Math.abs(p.vy) * 0.3; } if (Math.random() < 0.25) FX.add({ type: 'shade', x: p.x, y: p.y, vx: 0, vy: 0, drag: 2, life: 0.22, size: 6, color: PALE_RGB, fill: BLACK, add: false }); },
      render(ctx, p) { const a = Math.atan2(p.vy, p.vx), fl = Math.abs(a) > PI / 2; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a); if (fl) ctx.scale(1, -1); N.raven(ctx, 27, sin(p.t * 26 + p.seed * 2), p.t % 0.5 < 0.25); ctx.restore(); },
      onDie(p, mm) { mm.addEnt(new N.Feathers(f, p.x, p.y, 3, 260)); blackBits(p.x, p.y, 2, 180); if (Math.random() < 0.5) Au().play('slice', 0.4); },
    });
  }
  /** the other one of him: along the floor to the far side of them, up, and then back through */
  class Twin extends N.Ent {
    constructor(f, x) { super(f, 'front'); this.x0 = f.x; this.y = f.y; this.tx = x; this.x = f.x; this.up = 0; this.a = 1; this.pup = new SL.Puppet(f.def, 1); this.dir = f.facing; this.pup.snap(K.sink); }
    pose(p, k) { this.pup.set(p, k); }
    update(dt) { this.t += dt; if (!this.gone && (this.f.state !== 'ability' || this.t > 1.3)) this.gone = this.t; if (this.gone) { this.a = max(0, 1 - (this.t - this.gone) / 0.16); if (this.a <= 0) { this.dead = true; blackBits(this.x, this.y - 50, 7, 200); } } this.pup.place(this.x, this.y, -this.dir, true); this.pup.update(dt); }
    draw(ctx) {
      const u = this.up; if (u < 1) { ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = BLACK; ctx.strokeStyle = PALE; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(this.x, this.y + 1, 52 - 14 * u, 7, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
      if (u > 0) { ctx.save(); ctx.translate(this.x, this.y); ctx.scale(1, u); ctx.translate(-this.x, -this.y); N.ghost(ctx, this.pup.J, 6, this.a, true); ctx.restore(); }
    }
  }
  /** the way out of the floor, and the way back in out of the sky */
  class Under extends N.Ent {
    constructor(f, x, y) { super(f, 'back'); this.x = x; this.y = y; this.br = 0; this.life = 1.25; }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) { const k = U.ease.out(min(1, this.t / 0.12)) * U.clamp((this.life - this.t) / 0.2, 0, 1); ctx.save(); ctx.translate(this.x, this.y); ctx.scale(k, 0.6 + 0.4 * k); N.plate(ctx, 104, this.t, this.br, 4); ctx.restore(); }
  }
  /** them, on their way through: down through the floor here, and down out of the sky up there. It looks after them itself, whatever happens to him */
  class Drop extends N.Ent {
    constructor(f, o, hole) { super(f, 'front'); this.o = o; this.x = o.x; this.gy = o.y; this.hole = hole; this.pup = new SL.Puppet(o.def, 1); this.pup.snap(PO.launched); this.pup.facing = o.facing; this.H = 560; o.pup.alpha = 0; }
    end() { if (this.out) return; this.out = true; const o = this.o; o.pup.alpha = 1; o.inv = 0; }
    update(dt, m) {
      this.t += dt; const o = this.o, t = this.t; if (this.out) { if (t > 0.75) this.dead = true; return; }
      if (m.phase !== 'fight' || o.hp <= 0 || o.state !== 'launched' || t > 0.36) { this.end(); if (o.state === 'launched') { o.y = this.gy - this.H; o.x = this.x; o.vy = 620; o.vx = 0; o.pup.snap(PO.launched); Au().play('ice', 0.8); blackBits(o.x, o.y, 8, 260); } return; }
      o.x = this.x; o.y = this.gy - this.H; o.vx = o.vy = 0; o.onGround = false; o.plat = null; o.inv = max(o.inv, 0.05); o.pup.alpha = 0;
      this.pup.place(this.x, this.gy + 60 + 900 * t * t, o.facing, false); this.pup.update(dt);
    }
    draw(ctx) {
      const t = this.t, k = U.ease.out(U.clamp((t - 0.1) / 0.16, 0, 1)) * U.clamp((0.75 - t) / 0.2, 0, 1); if (k > 0.02) { ctx.save(); ctx.translate(this.x, this.gy - this.H - 60); ctx.scale(k, -k); N.plate(ctx, 96, t, 1, 7); ctx.restore(); }
      if (!this.out) { ctx.save(); ctx.beginPath(); ctx.rect(this.x - 200, this.gy - 900, 400, 904); ctx.clip(); ctx.translate(0, t * 520); const st = this.o.def.style || {}; SL.drawSil(ctx, this.pup.J, SL.INK, (st.width || 6) + 4, 1, false); SL.drawSil(ctx, this.pup.J, st.color || '#555', st.width || 6, 1, false); ctx.restore(); ctx.globalAlpha = 1; }
    }
  }
  /** the new moon, round him */
  class NewMoon extends N.Ent {
    constructor(f, R) { super(f, 'back'); this.R = R; this.k = 0; this.x = f.x; this.y = f.y - 68; this.n = 0; }
    update(dt, m) {
      this.t += dt; const f = this.f; if (!this.shut && (f.state !== 'ability' || !f.ab || f.ab.id !== 'moon')) this.shut = this.t; this.x = f.x; this.y = f.y - 68;
      if (this.shut) { this.k = max(0, 1 - (this.t - this.shut) / 0.12); if (this.k <= 0) this.dead = true; return; }
      this.k = U.ease.out(min(1, this.t / 0.13));
      // it eats what's thrown into it
      for (const e of m.ents) if (e.kind === 'proj' && !e.dead && e.owner !== f && e.clashable && Math.hypot(e.x - this.x, e.y - this.y) < this.R * this.k + e.r) { e.dead = true; this.n++; glints(e.x, e.y, 4); FX.ring(e.x, e.y, { r0: 24, r1: 4, life: 0.18, color: PALE_RGB, w: 4, add: false }); Au().play('whoosh', 0.4); }
    }
    draw(ctx) { ctx.save(); ctx.translate(this.x, this.y); N.moon(ctx, this.R, this.t, this.k); ctx.restore(); }
  }
  /** the shadow of his sword, at the end of the day */
  class Tall extends N.Ent {
    constructor(f, L) { super(f, 'front'); this.L = L; this.a = -PI / 2 - 0.12; this.k = 0; this.x = f.x; this.y = f.y; this.dir = f.facing; this.fade = 0; }
    update(dt) { this.t += dt; if (!this.fade && (this.f.state !== 'ability' || !this.f.ab || this.f.ab.id !== 'nightfall')) this.fade = 0.001; if (this.fade) { this.fade += dt; if (this.fade > 0.2) this.dead = true; } }
    draw(ctx) { const h = this.f.pup.J.hF, k = this.k; if (k < 0.02) return; const z = this.fade ? 1 - this.fade / 0.2 : 1; ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 3e4, 1e4 + this.y + 6); ctx.clip(); ctx.translate(this.fade ? this.hx : (this.hx = h.x), this.fade ? this.hy : (this.hy = h.y)); ctx.scale(this.dir, 1); ctx.rotate(this.a); N.sword(ctx, this.L * k, 60 * (0.4 + 0.6 * k) * z, this.t); ctx.restore(); }
  }

  const tri = (ctx, s, ...p) => { ctx.beginPath(); for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i] * s, p[i + 1] * s); ctx.closePath(); ctx.fill(); };
  const ICON = {
    ravens(ctx, s) { for (const [x, y, k] of [[-0.12, 0.12, 0.9], [0.26, -0.24, 0.5]]) { const q = s * k; ctx.save(); ctx.translate(x * s, y * s); tri(ctx, q, 0.5, -0.06, 0.24, 0.1, -0.1, 0.16, -0.5, 0.2, -0.3, 0.02, -0.12, -0.02, -0.34, -0.46, 0.1, -0.12, 0.28, -0.16); ctx.restore(); } },
    two(ctx, s) { ctx.lineWidth = 0.075 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-0.44 * s, 0.34 * s); ctx.lineTo(0.44 * s, -0.3 * s); ctx.moveTo(0.44 * s, 0.34 * s); ctx.lineTo(-0.44 * s, -0.3 * s); ctx.stroke(); for (const x of [-0.34, 0.34]) { ctx.beginPath(); ctx.arc(x * s, -0.02 * s, 0.1 * s, 0, TAU); ctx.fill(); } },
    under(ctx, s) { ctx.fillRect(-0.48 * s, -0.02 * s, 0.26 * s, 0.09 * s); ctx.fillRect(0.22 * s, -0.02 * s, 0.26 * s, 0.09 * s); tri(ctx, s, -0.13, 0.12, 0.13, 0.12, 0, 0.46); tri(ctx, s, -0.13, -0.46, 0.13, -0.46, 0, -0.12); tri(ctx, s, -0.24, -0.06, -0.14, -0.2, -0.12, 0.0); tri(ctx, s, 0.24, -0.06, 0.14, -0.2, 0.12, 0.0); },
    moon(ctx, s) { ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.arc(0, 0, 0.4 * s, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 0.32 * s, -1.2, 1.7); ctx.arc(-0.13 * s, -0.02 * s, 0.27 * s, 1.5, -1.0, true); ctx.closePath(); ctx.fill(); },
    fall(ctx, s) { ctx.save(); ctx.rotate(0.35); tri(ctx, s, -0.07, 0.28, -0.07, -0.36, 0.03, -0.5, 0.07, -0.36, 0.07, 0.28); ctx.fillRect(-0.18 * s, 0.28 * s, 0.36 * s, 0.06 * s); ctx.fillRect(-0.04 * s, 0.34 * s, 0.08 * s, 0.14 * s); ctx.restore(); ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.arc(-0.12 * s, 0.36 * s, 0.72 * s, -0.95, -0.2); ctx.stroke(); },
    ult(ctx, s) { ctx.fillRect(-0.5 * s, -0.03 * s, s, 0.06 * s); for (const d of [1, -1]) { ctx.save(); ctx.scale(1, d); ctx.globalAlpha = d > 0 ? 1 : 1; ctx.beginPath(); ctx.arc(0, -0.38 * s, 0.085 * s, 0, TAU); if (d < 0) ctx.fill(); else { ctx.lineWidth = 0.04 * s; ctx.stroke(); } ctx.lineWidth = (d > 0 ? 0.04 : 0.085) * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -0.28 * s); ctx.lineTo(0, -0.18 * s); ctx.lineTo(-0.09 * s, -0.07 * s); ctx.moveTo(0, -0.18 * s); ctx.lineTo(0.09 * s, -0.07 * s); ctx.moveTo(-0.13 * s, -0.16 * s); ctx.lineTo(0, -0.27 * s); ctx.lineTo(0.3 * s, -0.2 * s); ctx.stroke(); ctx.restore(); } },
  };

  // ---------------- abilities ----------------
  const abilities = [
    sinkable({
      id: 'ravens', name: 'Unkindness', cd: 4,
      desc: 'He whistles, and flicks the ink off his blade, and it doesn\'t come down: it\'s four ravens, and they know where the foe is. Every one that gets there leaves a cut. Works in the air.',
      icon: ICON.ravens, ai: { range: [190, 860], w: 1.0, poke: true }, chainAt: 0.34,
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = 0; f.grav = 0.2; } },
      update(f, t, dt, m) {
        const n = 4; f.vx = U.damp(f.vx, 0, 10, dt); f.pose(t < 0.11 ? K.caw0 : K.caw1, t < 0.11 ? 30 : 34);
        for (let i = 0; i < n; i++) if (f.at(0.12 + i * 0.035)) { const J = f.pup.J, a = U.lerp(0.35, -1.75, i / (n - 1)); raven(f, i, J.hF.x + f.facing * 14, min(J.hF.y, f.y - 24), f.facing > 0 ? a : PI - a); if (!i) { slash(f, { R: 78, w: 26, a0: 1.3, a1: -1.5 }); m.addEnt(new N.Feathers(f, J.hF.x, J.hF.y, 3, 220, f.y)); Au().play('slide', 0.35); Au().play('throw', 0.8); } }
        if (t < 0.46) return false; f.grav = 1; return true;
      },
      cancel(f) { f.grav = 1; },
    }),
    sinkable({
      id: 'two', name: 'Two of Him', cd: 5.4,
      desc: 'His shadow goes on ahead along the floor, and stands up on the far side of them. Then they both draw, and both come through. The two cuts cross in the middle, and that\'s where the foe is.',
      icon: ICON.two, ai: { range: [110, 620], w: 1.05 }, chainAt: 0.42,
      start(f, m) { const o = f.opp; f.vx *= 0.2; f.face(); if (!f.onGround) { f.vy = 0; f.grav = 0; } f.d.dir = f.facing; f.d.w = m.addEnt(new Twin(f, 0)); Au().play('whoosh', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width, w = d.w, D = d.dir, T = 0.27;
        if (t < T) {
          f.pose(K.iaiA, 26); if (!f.onGround) f.vy = 0; const reach = min(620, max(60, (o.x - f.x) * D)), tx = U.clamp(f.x + D * (reach + 150), 40, W - 40); w.y = f.y; w.x = U.lerp(w.x0, tx, U.ease.out(min(1, t / 0.17))); w.up = U.clamp((t - 0.13) / 0.08, 0, 1); w.pose(w.up > 0.4 ? K.iaiA : K.sink, 34); w.dir = D; d.tx = tx; d.wx = w.x; d.mid = f.x + D * reach; return false;
        }
        if (!d.go) { d.go = true; d.x0 = f.x; f.passThrough = true; f.grav = 0; f.vy = 0; f.ghosting = 0.2; Au().play('slash', 1); Au().play('whoosh', 0.9); d.y = f.y; }
        const u = (t - T) / 0.11;
        if (!d.arr) {
          f.pose(K.iaiB, 60); w.pose(K.iaiB, 60); f.vx = 0; f.vy = 0; const e = U.ease.inOut(min(1, u)), ex = U.clamp(d.mid + D * 118, 40, W - 40), want = U.lerp(d.x0, ex, e); f.x = want; w.x = U.lerp(d.wx, d.mid - D * 130, e);
          if (!d.hit && e > 0.45) {
            d.hit = true; const y = f.y - 66; m.addEnt(new N.Gash(f, d.mid, y, 0.42 * D, 430, 22)); m.addHitbox({ owner: f, x: d.mid, y, hw: 104, hh: 58, life: 0.05, dmg: 17, kb: [20, -60], stun: 0.6, noCombo: true, element: 'shade', clash: false, kbDir: D });
          }
          if (u < 1) return false; d.arr = t; f.passThrough = false; f.grav = 1; f.facing = -D;
        }
        const v = t - d.arr;
        if (!d.h2 && v >= 0.05) { d.h2 = true; const y = f.y - 66; m.addEnt(new N.Gash(f, d.mid, y, -0.42 * D, 470, 26)); m.addHitbox({ owner: f, x: d.mid, y, hw: 104, hh: 70, life: 0.06, dmg: 24, kb: [120, -640], launch: true, heavy: true, element: 'shade', clash: false, spin: 5, kbDir: -D }); m.addEnt(new N.Feathers(f, d.mid, y, 5, 420, f.y)); FX.ring(d.mid, y, { r0: 14, r1: 130, life: 0.25, color: PALE_RGB, w: 5, add: false }); m.cam.shake(8); Au().play('slash', 1.1); }
        f.pose(v < 0.14 ? K.iaiB : K.idle, 14); if (v > 0.12 && !w.gone) w.gone = w.t; return v >= 0.3;
      },
      cancel(f) { f.passThrough = false; f.grav = 1; if (f.d.w && !f.d.w.gone) f.d.w.gone = f.d.w.t || 0.001; },
    }),
    sinkable({
      id: 'under', name: 'Through the Ice', cd: 7.4,
      desc: 'He puts the point of the blade to the floor, and the floor under them turns out to be black ice, and thin. They go through it, and drop out of the sky, and he\'s standing there. A guard doesn\'t help on ice.',
      icon: ICON.under, ai: { range: [0, 600], w: 1.0, gb: true, cond: (f, o) => o.onGround }, ground: true, chainAt: 0.5,
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; f.vx = U.damp(f.vx, 0, 10, dt);
        if (t < 0.1) { f.pose(K.raise, 28); return false; }
        if (!d.p) { const r = (o.x - f.x) * f.facing, x = o.onGround && r > -60 && r < 620 ? o.x : f.x + f.facing * 260; d.p = m.addEnt(new Under(f, U.clamp(x, 60, m.arena.width - 60), o.onGround ? o.y : f.y)); blackBits(f.pup.J.tip.x, f.y - 6, 6, 220); FX.decal(f.x + f.facing * 40, f.y, 34, 'crack', 4); Au().play('ice', 0.9); }
        const P = d.p;
        if (!d.sprung) {
          f.pose(K.plant, 40); if (t < 0.3) return false; d.sprung = true; P.br = 1; Au().play('shatter', 0.8); for (let i = 0; i < 9; i++) FX.add({ type: 'shard', x: P.x + U.rand(-70, 70), y: P.y - 4, vx: U.rand(-140, 140), vy: U.rand(-460, -180), ay: 1300, drag: 0.6, life: 0.6, size: U.rand(7, 13), rot: Math.random() * 6, vr: 9, fill: BLACK, add: false }); glints(P.x, P.y - 8, 5); m.cam.shake(6);
          if (o.onGround && Math.abs(o.x - P.x) < 118 && Math.abs(o.y - P.y) < 30 && o.inv <= 0 && o.hp > 0) {
            const res = o.takeHit({ dmg: 20, kb: [0, -80], launch: true, spin: 0, unblockable: true, element: 'shade', clash: false, x: o.x, kbDir: 1 }, f, o.x, o.y - 14);
            // only somebody who can be knocked over can fall through a floor
            if (res && o.hp > 0 && o.state === 'launched' && !o.noStag && !o.hurtList && !o.def.boss) d.fell = m.addEnt(new Drop(f, o, P)); else d.done = t + 0.12;
          } else d.done = t + 0.16;
        }
        if (d.done) { f.pose(K.plant, 20); return t >= d.done; }
        // he strolls over to where they're going to land
        const side = d.side || (d.side = U.sign(f.x - P.x) || -f.facing), tx = U.clamp(P.x + side * 62, 40, m.arena.width - 40);
        if (!d.up) { f.facing = -side; f.passThrough = true; f.x = U.damp(f.x, tx, 13, dt); f.pose(K.low0, 16); if (!d.fell.out || o.state !== 'launched' && !d.fell.dead && t < 0.9) { if (t < 1.1) return false; } if (o.state === 'launched' && o.y < P.y - 215 && t < 1.2) return false; d.up = t; f.passThrough = false; slash(f, { R: 118, w: 44, a0: 1.7, a1: -1.9, oy: -86, life: 0.3 }); f.hitbox({ ox: 46, oy: -128, hw: 74, hh: 128, life: 0.12, dmg: 28, kb: [210, -760], launch: true, heavy: true, element: 'shade', spin: 6, clash: false }); Au().play('slash', 1.2); Au().play('whoosh', 0.7); m.addEnt(new N.Feathers(f, f.x + f.facing * 40, f.y - 170, 4, 340, f.y)); }
        f.pose(K.rise, 44); return t - d.up >= 0.34;
      },
      cancel(f) { f.passThrough = false; },
    }),
    sinkable({
      id: 'moon', name: 'New Moon', cd: 7,
      desc: 'A circle of night opens round him with a thin fire at the edge of it. What\'s thrown into it doesn\'t come out, and anybody standing in it gets cut from somewhere, and somewhere else, and then it shuts.',
      icon: ICON.moon, ai: { range: [0, 165], w: 1.0 }, chainAt: 0.52,
      start(f, m) { f.vx *= 0.2; f.armor = 2; f.inv = max(f.inv, 0.12); if (!f.onGround) { f.vy = 0; f.grav = 0; } Au().play('bass', 0.6); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, R = 150; f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround && t < 0.6) f.vy = 0;
        if (t < 0.08) { f.pose(K.hush, 34); return false; }
        if (!d.o) { d.o = m.addEnt(new NewMoon(f, R)); m.cam.shake(6); FX.ring(f.x, f.y - 68, { r0: 20, r1: R * 1.5, life: 0.3, color: PALE_RGB, w: 5, add: false }); Au().play('whoosh', 0.8); f.hitbox({ ox: 0, oy: -68, hw: R * 0.94, hh: R * 0.86, life: 0.4, multi: 0.1, dmg: 6, kb: [14, -20], kbDir: 'away', stun: 0.32, noCombo: true, element: 'shade', clash: false }); }
        f.pose(K.hush, 20); d.n = d.n || 0;
        if (t < 0.52) { if (t > 0.1 + d.n * 0.055) { d.n++; const a = d.n * 2.4 + U.rand(-0.4, 0.4), q = U.rand(10, 70); m.addEnt(new N.Gash(f, f.x + cos(d.n * 1.9) * q, f.y - 68 + sin(d.n * 1.9) * q * 0.8, a, U.rand(150, 230), 11, { life: 0.17 })); if (d.n % 2) Au().play('slice', 0.5); } return false; }
        if (!d.end) { d.end = t; d.o.shut = d.o.t; f.hitbox({ ox: 0, oy: -68, hw: R * 1.05, hh: R, life: 0.08, dmg: 24, kb: [330, -640], kbDir: 'away', launch: true, heavy: true, element: 'shade', spin: 6, clash: false }); slash(f, { R: 128, w: 40, a0: -PI, a1: PI, flat: 0.5, oy: -66, life: 0.3 }); FX.ring(f.x, f.y - 68, { r0: R, r1: 10, life: 0.16, color: PALE_RGB, w: 7, add: false }); m.addEnt(new N.Feathers(f, f.x, f.y - 70, 6, 520, f.y)); m.cam.shake(10); Au().play('slash', 1.2); Au().play('shatter', 0.4); f.armor = 0; }
        f.pose(K.eclipse, 40); if (t - d.end < 0.26) return false; f.grav = 1; return true;
      },
      cancel(f) { f.armor = 0; f.grav = 1; },
    }),
    sinkable({
      id: 'nightfall', name: 'Nightfall', cd: 4.4,
      desc: 'He holds the blade straight up, and its shadow keeps going. Then he lets it fall, and every cut he has left in them opens at once: three or more throw them, six or more leave them frozen in black ice.',
      icon: ICON.fall, ai: { range: [0, 440], w: 0.3, cond: (f) => nCuts(f) >= 3 }, chainAt: 0.6,
      start(f) { f.vx *= 0.2; f.armor = 1; f.face(); if (!f.onGround) { f.vy = 0; f.grav = 0; } },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, L = 480; f.vx = U.damp(f.vx, 0, 9, dt); if (!f.onGround && t < 0.42) f.vy = 0;
        if (!d.s) { d.s = m.addEnt(new Tall(f, L)); Au().play('whoosh', 0.6); }
        if (t < 0.3) { f.pose(K.noon, 24); d.s.k = U.ease.out(min(1, t / 0.24)); if (Math.random() < 0.6) { const q = U.rand(40, L); FX.add({ type: 'shade', x: f.x + U.rand(-30, 30), y: f.y - 90 - q, vx: 0, vy: -90, drag: 2, life: 0.35, size: 9, color: PALE_RGB, fill: BLACK, add: false }); } return false; }
        const u = U.ease.in2(min(1, (t - 0.3) / 0.09)); d.s.a = U.lerp(-PI / 2 - 0.12, 0.12, u); f.pose(K.dusk, 46);
        if (!d.go) { d.go = true; slash(f, { R: L * 0.72, w: 120, a0: -1.75, a1: 0.12, oy: -84, life: 0.28, layer: 'back' }); Au().play('whoosh', 1.2); Au().play('slash', 0.9); }
        if (!d.fell && u >= 0.98) {
          d.fell = t; f.armor = 0; const x = f.x + f.facing * L * 0.56, had = nCuts(f), r = (o.x - f.x) * f.facing; f.hitbox({ ox: L * 0.56, oy: -120, hw: L * 0.54, hh: 140, life: 0.07, dmg: 26, kb: had ? [60, -60] : [360, -520], launch: !had, stun: 0.6, heavy: true, guardBreak: true, element: 'shade', clash: false });
          FX.decal(x, f.y, L * 0.5, 'crack', 6); FX.dust(x, f.y, 8); for (let i = 0; i < 10; i++) blackBits(f.x + f.facing * L * i / 10, f.y - 6, 2, 300); m.addEnt(new N.Feathers(f, x, f.y - 30, 7, 480, f.y)); m.cam.shake(14); m.cam.zoomPunch(0.04); Au().play('heavy', 0.8); Au().play('ice', 0.8);
        }
        if (d.fell === undefined) return false; const v = t - d.fell;
        if (!d.rel && v >= 0.09) { d.rel = true; d.s.fade = 0.001; f.grav = 1; if (Math.abs(o.x - f.x) < 760 && release(f, m) > 0) f.d.landed = true; }
        return v >= 0.34;
      },
      cancel(f) { f.armor = 0; f.grav = 1; },
    }),
  ];

  // ---------------- ultimate: THE LONG NIGHT ----------------
  /** the sky with the sun gone out of it, and a lake where the floor was. What's in the water isn't quite what's standing on it */
  class Lake extends N.Ent {
    constructor(f, o) { super(f, 'back'); this.o = o; this.a = 0; this.cr = 0; this.cx = 0; this.own = false; this.gash = []; this.flick = 0; }
    update(dt) { this.t += dt; for (const g of this.gash) g.t += dt; this.gash = this.gash.filter((g) => g.t < 0.3); }
    mirror(ctx, p, a) { const q = p.alpha; p.alpha = 1; p.draw(ctx, { alpha: a }); p.alpha = q; }
    draw(ctx) {
      const a = this.a, t = this.t, W = this.f.m.arena.width, x0 = -500, x1 = W + 500, D = 900; if (a < 0.01) return; ctx.save();
      const sky = ctx.createLinearGradient(0, -900, 0, 0); sky.addColorStop(0, 'rgba(8,8,18,' + a + ')'); sky.addColorStop(1, 'rgba(22,26,46,' + a + ')'); ctx.fillStyle = sky; ctx.fillRect(x0, -1500, x1 - x0, 1500);
      ctx.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { ctx.globalAlpha = a * (0.4 + 0.5 * Math.abs(sin(t * 1.4 + i))); const z = 1.4 + 2 * N.rnd(i + 7); ctx.fillRect(U.lerp(x0, x1, N.rnd(i)), -140 - 760 * N.rnd(i + 50), z, z); } ctx.globalAlpha = 1;
      N.aurora(ctx, x0, x1, -330, 330, t * 0.8, a);
      // the far shore
      ctx.fillStyle = 'rgba(10,11,22,' + a + ')'; ctx.beginPath(); ctx.moveTo(x0, 0); for (let i = 0; i <= 60; i++) { const x = U.lerp(x0, x1, i / 60); ctx.lineTo(x, -18 - 46 * N.rnd(i) - 26 * Math.abs(sin(i * 0.4))); } ctx.lineTo(x1, 0); ctx.closePath(); ctx.fill();
      // the ice
      ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, D); ctx.clip(); ctx.fillStyle = 'rgba(9,11,20,' + a + ')'; ctx.fillRect(x0, 0, x1 - x0, D);
      ctx.save(); ctx.scale(1, -1); ctx.globalAlpha = 1; N.aurora(ctx, x0, x1, -230, 300, t * 0.8, a * 0.42);
      if (a > 0.5) { this.mirror(ctx, this.o.pup, 0.85); if (this.own) { ctx.globalAlpha = 1; N.ghost(ctx, this.f.pup.J, 6.4, 1, true); } } ctx.restore(); ctx.globalAlpha = 1;
      for (const g of this.gash) { const k = 1 - g.t / 0.3; ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.a); ctx.globalAlpha = 1; for (const [q, c] of [[1.8, PALE], [1, '#ffffff']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-g.L, 0); ctx.quadraticCurveTo(0, -9 * k * q, g.L, 0); ctx.quadraticCurveTo(0, 9 * k * q, -g.L, 0); ctx.fill(); } ctx.restore(); }
      // light lying on the ice, and the cracks when they come
      ctx.strokeStyle = 'rgba(' + PALE_RGB + ',' + 0.3 * a + ')'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 46; i++) { const x = U.lerp(x0, x1, N.rnd(i * 3 + 1)), y = 10 + 260 * Math.pow(N.rnd(i * 5), 1.6), l = 20 + y * 0.6; ctx.moveTo(x, y); ctx.lineTo(x + l, y); } ctx.stroke();
      if (this.cr > 0) { const c = this.cr; ctx.lineJoin = 'round'; for (const [col, w] of [['rgba(' + PALE_RGB + ',0.5)', 9], ['#ffffff', 3]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i < 13; i++) { const b = PI * (i + 0.5) / 13; let x = this.cx, y = 3; ctx.moveTo(x, y); for (let j = 0; j < 7 * c; j++) { const l = 34 + 34 * N.rnd(i * 9 + j); x += cos(b + (N.rnd(i + j * 7) - 0.5) * 1.1) * l * 1.5; y += Math.abs(sin(b + (N.rnd(i + j * 7) - 0.5) * 0.9)) * l * 0.66; ctx.lineTo(x, y); } } ctx.stroke(); } }
      ctx.restore(); ctx.globalAlpha = a; ctx.strokeStyle = PALE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, 1); ctx.lineTo(x1, 1); ctx.stroke(); ctx.globalAlpha = 1;
      if (this.moonK > 0) { ctx.save(); ctx.translate(this.cx, -250); N.moon(ctx, 150, t, this.moonK); ctx.restore(); }
    }
  }
  const ultimate = {
    name: 'The Long Night', kanji: '極夜',
    desc: 'The sun goes out, and the floor is a frozen lake with the northern lights in it. He walks down into it. The foe looks round for him, and up on the ice there\'s nobody; but somebody\'s cutting their reflection. Then he puts the blade away, down there, and everything opens. Once per match, at 50% HP or lower.',
    icon: ICON.ult,
    start(c, m) { const f = c.f, o = c.o, W = m.arena.width, dir = U.sign(o.x - f.x) || f.facing; o.setState('ultVictim', true); o.vx = o.vy = 0; f.grav = 0; f.facing = dir; c.d = { dir, ox: U.clamp(o.x, 330, W - 330), n: 0, next: 1.95, L: m.addEnt(new Lake(f, o)), side: -dir }; Au().play('bass', 0.6); },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, L = d.L, cross = (x) => (d.pt === undefined ? -1 : d.pt) < x && t >= x, end = (r) => { d.pt = t; return r; }, cam = (x, y, z, k) => { m.focus = { x, y, z, k: k || 4 }; };
      o.x = d.free ? o.x : U.damp(o.x, d.ox, 6, dt); if (!d.free) { o.y = U.damp(o.y, 0, 10, dt); o.onGround = o.y > -4; o.facing = -dir; } L.a = d.free ? L.a : U.clamp((t - 0.1) / 0.6, 0, 1); L.cx = d.ox; m.gradeT.dark = 0; if (Math.random() < 0.5 && !d.free) FX.add({ type: 'mote', x: d.ox + U.rand(-560, 560), y: U.rand(-460, -200), vx: U.rand(-30, 10), vy: U.rand(40, 90), life: 2.2, size: U.rand(1.5, 3), color: '255,255,255' });
      const T1 = 1.05, T2 = 1.6, near = d.ox - dir * 150;
      // ---- the sun goes out ----
      if (t < T1) { f.y = U.damp(f.y, 0, 12, dt); f.onGround = true; f.x = U.damp(f.x, near - dir * 70, 4, dt); L.own = true; f.pose(t < 0.4 ? K.noon : K.still, 10); o.pup.set(PO.look, 8); cam((f.x + d.ox) / 2, -60, 1.0); if (cross(0.45)) { if (!SL.Settings.get('hideCallouts')) FX.text(f.x, -196, 'Good night.', PALE, 26); Au().play('ice', 0.7); } return end(false); }
      // ---- he goes down into it. His reflection doesn't ----
      if (t < T2) { const u = (t - T1) / (T2 - T1); f.pup.alpha = max(0, 1 - u * 1.8); f.pose(K.still, 10); if (cross(T1 + 0.05)) { FX.ring(f.x, 0, { r0: 6, r1: 150, life: 0.7, color: PALE_RGB, w: 4, flat: 0.16 }); m.addEnt(new N.Feathers(f, f.x, -70, 7, 200)); Au().play('whoosh', 0.7); } o.pup.set(PO.look, 6); if (u > 0.55) o.facing = dir; cam(d.ox - dir * 60, U.lerp(-60, 26, U.ease.inOut(u)), U.lerp(1.0, 1.2, u)); return end(false); }
      if (!d.fin) { f.pup.alpha = 0; f.y = 0; f.onGround = true; }
      // ---- and cuts them, down there ----
      const N9 = 9, T3 = 3.55;
      if (d.n < N9 || t < T3) {
        cam(d.ox, 18, 1.28, 5);
        if (d.n < N9 && t >= d.next - 0.07 && !d.cocked) { d.cocked = true; f.facing = -d.side; f.pup.snap(d.n % 2 ? K.flurryA : K.iaiA); d.fx = f.x; }
        if (d.cocked) { const u = U.clamp((t - d.next + 0.07) / 0.1, 0, 1); f.x = U.lerp(d.fx, d.ox - d.side * 118, U.ease.inOut(u)); f.pose(d.n % 2 ? K.flurryB : K.iaiB, 50); }
        else f.pose(K.iaiA, 24);
        if (d.n < N9 && t >= d.next) { d.n++; L.gash.push({ x: d.ox + U.rand(-8, 8), y: U.rand(42, 92), a: U.rand(0.15, 0.7) * (d.n % 2 ? 1 : -1), L: 120, t: 0 }); cutsOf(f).add(1); m.ultHit(c, 7, { stop: 0.012, shake: 4, sfx: 'slice', power: 0.5 }); o.pup.snap(PO.hurt); o.pup.root += 5; o.facing = d.n % 2 ? 1 : -1; glints(d.ox, -60, 4); FX.ring(d.ox, 0, { r0: 6, r1: 90, life: 0.4, color: PALE_RGB, w: 3, flat: 0.16 }); d.side = -d.side; d.cocked = false; d.fx = f.x; d.next = t + max(0.1, 0.34 - d.n * 0.036); d.swap = true; }
        // each pass leaves him on the other side of them
        else if (d.n && !d.cocked) { f.x = U.damp(f.x, d.ox + d.side * 124, 40, dt); }
        o.pup.set(d.n ? PO.hurt : PO.look, 9); return end(false);
      }
      // ---- hush ----
      if (!d.t3) { d.t3 = t; f.facing = -(d.side = U.sign(f.x - d.ox) || 1) * -1; f.pup.snap(K.iaiB); } const u = t - d.t3;
      if (u < 0.8) { f.x = U.damp(f.x, d.ox + d.side * 150, 8, dt); f.pose(u < 0.18 ? K.iaiB : K.sheath, 6); o.pup.set(PO.look, 7); cam(d.ox, 14, 1.36, 3); L.moonK = 0; if (u > 0.66 && !d.click) { d.click = true; Au().play('click', 1); glints(f.x, 60, 3); } return end(false); }
      // ---- everything opens, and he comes up through it ----
      if (!d.open) {
        d.open = t; cutsOf(f).burst(); m.ultHit(c, 46, { stop: 0.12, shake: 20, sfx: 'shatter', power: 2 }); m.impact(d.ox, -60, 0.12); L.cr = 0.2; L.own = false; f.x = d.ox - d.side * 6; f.facing = d.side; f.y = 90; f.pup.snap(K.low0); Au().play('shatter', 1.2); o.pup.snap(PO.hurt);
      }
      const v = t - d.open;
      if (v < 0.34) { L.cr = min(1, 0.2 + v * 3); L.moonK = U.ease.out(U.clamp((v - 0.05) / 0.25, 0, 1)); f.y = 90; f.onGround = false; cam(d.ox, -80, 1.02, 8); m.cam.shake(6); o.pup.set(PO.hurt, 12); if (Math.random() < 0.8) blackBits(d.ox + U.rand(-160, 160), -4, 2, 420); return end(false); }
      if (!d.fin) {
        d.fin = t; d.free = true; f.pup.alpha = 1; m.ultFinish(c, 78, d.side * 260, -1060); m.flash('226,240,255', 0.6); slash(f, { R: 190, w: 92, a0: 1.9, a1: -1.9, oy: -150, life: 0.42 }); m.addEnt(new N.Gash(f, d.ox, -190, -PI / 2, 760, 40, { life: 0.42 })); for (let i = 0; i < 26; i++) FX.add({ type: 'shard', x: d.ox + U.rand(-200, 200), y: -6, vx: U.rand(-380, 380), vy: U.rand(-1000, -260), ay: 1500, drag: 0.5, life: U.rand(0.7, 1.2), size: U.rand(9, 22), rot: Math.random() * 6, vr: 9, fill: i % 3 ? BLACK : PALE, add: false }); FX.ring(d.ox, -4, { r0: 20, r1: 520, life: 0.55, color: PALE_RGB, w: 10, flat: 0.18, add: false }); m.addEnt(new N.Feathers(f, d.ox, -140, 14, 760)); m.cam.shake(26); m.cam.zoomPunch(0.08); Au().play('slash', 1.4); Au().play('boom', 0.8); Au().play('shatter', 1); f.y = 60;
      }
      const w = t - d.fin; f.onGround = w > 0.5; f.y = w < 0.5 ? U.lerp(60, 0, min(1, w / 0.12)) - 230 * sin(min(1, w / 0.5) * PI) : 0; f.x = U.damp(f.x, d.ox - d.side * 90, 5, dt); f.facing = d.side; f.pose(w < 0.36 ? K.rise : w < 0.6 ? K.low0 : K.back, w < 0.6 ? 26 : 7); L.moonK = max(0, 1 - w / 0.5); L.a = U.clamp(1 - (w - 0.35) / 0.7, 0, 1); cam(d.ox, U.lerp(-190, -100, min(1, w)), 0.92, 5);
      if (w > 1.15) { L.dead = true; f.grav = 1; f.pup.alpha = 1; return end(true); } return end(false);
    },
  };

  // ---------------- basic string ----------------
  /** his shadow, half a beat behind him, doing the same thing */
  class Echo extends N.Ent {
    constructor(f) { super(f, 'back'); this.pup = new SL.Puppet(f.def, 1); this.pup.snap(K.thrust0); this.dir = f.facing; this.x = f.x - this.dir * 34; this.y = f.y; }
    update(dt) { this.t += dt; const t = this.t; this.x += this.dir * (t > 0.06 && t < 0.15 ? 900 : 0) * dt; this.pup.set(t < 0.06 ? K.thrust0 : K.thrust1, 44); this.pup.place(this.x, this.y, this.dir, true); this.pup.update(dt); if (t > 0.3) this.dead = true; }
    draw(ctx) { N.ghost(ctx, this.pup.J, 6, U.clamp((0.3 - this.t) / 0.12, 0, 0.9), true); }
  }
  const combo = [
    {
      dur: 0.25, cancel: 0.12, lunge: 180,
      keys: [[0, K.rev0], [0.05, K.rev1, U.ease.out], [0.15, K.rev1], [0.25, K.idle]],
      hits: [{ t: 0.04, life: 0.07, ox: 50, oy: -72, hw: 42, hh: 36, dmg: 18, kb: [140, -30], stun: 0.32 }],
      fx(f) { if (f.at(0.03)) { slash(f, { R: 58, w: 22, a0: 1.5, a1: -1.0, ox: 14, oy: -74, life: 0.2 }); Au().play('slash', 0.8); } },
    },
    {
      dur: 0.29, cancel: 0.14, lunge: 190,
      keys: [[0, K.low0], [0.05, K.low0], [0.1, K.low1, U.ease.out], [0.18, K.low1], [0.29, K.idle]],
      hits: [{ t: 0.07, life: 0.08, ox: 54, oy: -40, hw: 48, hh: 34, dmg: 19, kb: [120, -50], stun: 0.36 }],
      fx(f) { if (f.at(0.06)) { slash(f, { R: 84, w: 26, a0: -PI * 0.95, a1: 0.7, flat: 0.34, oy: -34, life: 0.24 }); FX.dust(f.x + f.facing * 30, f.y, 3); Au().play('slash', 0.9); } },
    },
    {
      dur: 0.36, cancel: 0.24, lunge: 280,
      keys: [[0, K.thrust0], [0.07, K.thrust0], [0.11, K.thrust1, U.ease.out], [0.27, K.thrust1], [0.36, K.idle]],
      hits: [{ t: 0.1, life: 0.06, ox: 66, oy: -70, hw: 54, hh: 24, dmg: 14, kb: [30, -30], stun: 0.4 }, { t: 0.18, life: 0.07, ox: 70, oy: -70, hw: 62, hh: 28, dmg: 16, kb: [140, -60], stun: 0.45 }],
      fx(f) { if (f.at(0.08)) { if (f.m && f.m.addEnt) f.m.addEnt(new Echo(f)); Au().play('slash', 0.8); } for (const q of [0.1, 0.18]) if (f.at(q)) { if (f.m && f.m.addEnt) f.m.addEnt(new N.Gash(f, f.x + f.facing * 84, f.y - (q > 0.15 ? 62 : 74), 0, 150, 10, { life: 0.18 })); if (q > 0.15) Au().play('slash', 1); } },
    },
    {
      dur: 0.52, cancel: 0.36, lunge: 330,
      keys: [[0, K.cleave0], [0.13, K.cleave0], [0.18, K.cleave1, U.ease.in2], [0.38, K.cleave1], [0.52, K.idle]],
      hits: [{ t: 0.16, life: 0.1, ox: 66, oy: -72, hw: 66, hh: 66, dmg: 37, kb: [540, -320], heavy: true, guardBreak: true, stun: 0.5 }],
      fx(f) { if (f.at(0.15)) { slash(f, { R: 98, w: 48, a0: -2.2, a1: 0.85, oy: -78, life: 0.28 }); Au().play('slash', 1.1); Au().play('whoosh', 0.6); } if (f.at(0.19)) { const x = f.x + f.facing * 92; if (f.m && f.m.addEnt) f.m.addEnt(new N.Feathers(f, x, f.y - 20, 4, 360, f.y)); FX.decal(x, f.y, 34, 'crack', 3); f.m.cam.shake(7); } },
    },
  ];
  // in the air: all the way round, and the ring keeps falling
  const air = {
    dur: 0.36, cancel: 0.26, grav: 0.5,
    keys: [[0, K.airA], [0.06, K.airA], [0.24, K.airB], [0.36, PO.fall]],
    hits: [{ t: 0.09, life: 0.14, ox: 18, oy: -58, hw: 62, hh: 60, dmg: 28, kb: [260, -240], stun: 0.35 }],
    fx(f) { if (f.at(0.07)) { slash(f, { R: 78, w: 30, a0: -PI * 0.9, a1: PI * 0.95, oy: -58, life: 0.26 }); if (f.m && f.m.addEnt) f.m.addEnt(new N.Feathers(f, f.x, f.y - 58, 2, 300)); Au().play('slash'); } },
  };

  // ---------------- CPU game plan: get in, leave cuts, and let it get dark ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, C = cutsOf(f), n = C.list.length, guard = o.state === 'block' || o.state === 'blockstun';
    if (n >= 5 && ai.ok(FALL) && dist < 430 && r < 0.85) { ai.press('ab', FALL); return true; }
    // they're about to close: use them or lose them
    if (n >= 2 && C.T > CUT_LIFE - 1.1 && ai.ok(FALL) && dist < 600) { ai.press('ab', FALL); return true; }
    if (guard && o.onGround && f.onGround && dist < 560 && ai.ok(ICE) && r < 0.6) { ai.press('ab', ICE); return true; }
    if (dist < 150 && ai.ok(MOON) && (c.threat || r < 0.18)) { ai.press('ab', MOON); return true; }
    if (dist > 240 && dist < 600 && ai.ok(TWO) && r < 0.3) { ai.press('ab', TWO); return true; }
    if (dist > 260 && ai.ok(RAVENS) && r < 0.35) { ai.press('ab', RAVENS); return true; }
    return false;
  }

  const introKeys = [[0, K.sink], [0.45, K.sink], [0.75, K.still], [1.05, K.iaiA], [1.3, K.idle]];

  const NYX = {
    id: 'nyx',
    name: 'NYX',
    title: 'The Black Ice',
    kanji: '影',
    element: 'shade',
    elementRGB: GLOW_RGB,
    ghostColor: 'rgb(22,21,27)',
    trailRGB: PALE_RGB,
    bio: 'Cryonyx doesn\'t cast a shadow any more. It got up off the floor one night and walked out of the Frozen North on its own, and it took everything he never says with it. It has his face, his blade and his footwork. It talks.',
    unlock: {
      hint: 'Pledge to Cryonyx before the bracket and watch him win the whole tournament. Something stood up off the floor behind him while you were cheering.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'cryonyx' && ev.winner === 'cryonyx',
    },
    style: { color: BLACK, colorBack: BLACK_B, glowRGB: GLOW_RGB, width: 5.8, rim: PALE, outline: 3.6, rimW: 2.2 },
    colors: { main: '#2a3148', light: PALE, dark: '#0c0b10' },
    stats: { hp: 1040, speed: 470, jump: 1000 },
    blade: { len: 54, ang: 1.35 },
    weapon: 'katana',
    bounce: 4,
    ai: { range: [60, 280], abilityRate: 1.25, retreat: 0.2, dashRate: 1.2, antiProj: MOON, counter: MOON, think },
    poses: { lock: CRY.poses.lock, idle: K.idle, block: K.block, cutin: K.cutin, charge: K.ultRaise, portrait: K.portrait, victory: K.back, runArms: [-0.6, 0.6, 0.3, 1.6] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { weapon: blade },
    onDealHit(f, o, h, dmg, m) {
      if (f.state === 'ability') f.d.landed = true;
      if (!h.cutRelease && !h.chip && o.hp > 0) cutsOf(f).add(1);
    },
    overlay(ctx, f) {
      const d = f.state === 'ability' && f.d && f.d.sunk ? f.d : null;
      // sunk: just a shadow on the floor
      if (d && d.flat > 0) {
        const k = d.flat, w = 40 + 46 * k;
        ctx.save();
        ctx.fillStyle = BLACK; ctx.strokeStyle = PALE; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(f.x, f.y + 1, w, 5 + 3 * k, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // his two shadows, over his head while there's a fight on
      if (!f.m || f.m.phase !== 'fight' || f.state === 'ko' || f.pup.alpha < 0.5) return;
      const S = shadeOf(f), y = f.y - 162;
      ctx.save();
      for (let i = 0; i < SHADOWS; i++) {
        const x = f.x + (i - 0.5) * 16, on = i < S.n;
        ctx.globalAlpha = on ? 0.95 : 0.3;
        ctx.fillStyle = on ? BLACK : 'rgba(0,0,0,0)'; ctx.strokeStyle = on ? PALE : 'rgba(' + PALE_RGB + ',0.8)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 5, y); ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    },
    ambient(f, dt) {
      f.dmgMult = KIT;
      const p = f.pup;
      if (f.state !== 'intro' && f.state !== 'ult' && p.bladeA < 1) p.bladeA = Math.min(1, p.bladeA + dt * 3);
      if (!f.m) return;
      cutsOf(f);
      // his shadows come back
      const S = shadeOf(f);
      if (S.n < SHADOWS) { S.t += dt; if (S.t >= SHADOW_T) { S.t = 0; S.n++; } } else S.t = 0;
      if (Math.random() < dt * 3 && f.onGround && f.pup.alpha > 0.5) FX.add({ type: 'shade', x: f.x + U.rand(-16, 16), y: -2, vx: 0, vy: -30, drag: 2, life: 0.4, size: 6, color: PALE_RGB, fill: BLACK, add: false });
    },
    dashFx(f) { blackBits(f.x, f.y - 30, 6, 200); f.ghosting = 0.14; },
    dashTrail(f) { FX.add({ type: 'shade', x: f.x + U.rand(-15, 15), y: f.y - U.rand(10, 90), vx: -f.facing * 120, vy: -20, drag: 2, life: 0.3, size: 10, color: PALE_RGB, fill: BLACK, add: false }); },
    intro(f, tmp, t) {
      // he stands up out of a shadow on the floor
      SL.samplePose(introKeys, t, tmp);
      f.pup.alpha = U.clamp((t - 0.1) / 0.4, 0, 1);
      f.pup.bladeA = U.clamp((t - 0.7) / 0.3, 0, 1);
      if (f.at(0.1)) blackBits(f.x, -4, 8, 160);
      if (f.at(1.0)) { Au().play('click', 0.6); if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 210, 'Miss me?', PALE, 26); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.5 ? K.iaiB : K.back);
      if (f.at(0.55)) Au().play('click', 0.9);
      if (Math.random() < 0.15) FX.add({ type: 'shade', x: f.x + U.rand(-30, 30), y: -2, vx: 0, vy: -40, drag: 2, life: 0.5, size: 8, color: PALE_RGB, fill: BLACK, add: false });
    },
  };

  SL.Roster.push(NYX);
  SL.NyxKit = { K, BLACK, PALE, PALE_RGB, GLOW_RGB, blackBits, glints, drawShard, blade, cutsOf, release, Cuts };
})();
