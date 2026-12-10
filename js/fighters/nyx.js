/* =====================================================================
   NYX — The Black Ice (shade)
   Cryonyx doesn't cast a shadow any more. It got up off the floor one
   night and walked out of the Frozen North on its own, and it took
   everything he never says with it. It looks just like him, the wrong
   way round: black where he's blue, with a pale line where the ink
   should be. Same blade. It talks.
   Gimmick: CUTS. Every blow he lands leaves a thin cut hanging in the foe.
   They don't open... until he SHEATHES, and then every one opens at once.
   He builds his own combos out of the shadow: once a move of his lands he
   can sink out of it into the floor (two SHADOWS to spend; they come
   back), slide under the foe and come up behind them into another one.
   Black ice on the floor makes them slip; a counter stance where all
   you hit is his shadow.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 0.89;
  const BLACK = '#16151b', BLACK_B = '#0e0d12', PALE = '#d4eafa', PALE_RGB = '212,234,250', GLOW_RGB = '150,200,240';
  const CUT_LIFE = 4.5, MAX_CUTS = 9, SHADOWS = 2, SHADOW_T = 3.2;
  const SINK = 1, ICE = 2, HOME = 3, SHEATHE = 4;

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
  /** a move of his has landed: sink out of it into the floor and come up behind them into another one */
  function sinkCancel(f, m) {
    const d = f.d;
    if (!d.landed || d.chained || f.abI === SINK || f.abI === HOME) return false;
    if (f.st < (f.ab.chainAt || 0.1)) return false;
    const S = shadeOf(f);
    if (S.n < 1) return false;
    let next;
    if (f.ctrl instanceof SL.AIController) {
      if (d.aiTried) return false;
      d.aiTried = true;
      if (Math.random() > f.ctrl.L.combo * 1.1) return false;
      next = nextMove(f);
      if (next < 0) return false;
    } else {
      // played by hand: press a move's key once this one lands to sink into it (Shadow Sink's own key: come up with the rising cut)
      const b = f.buf;
      if (!b || b.a !== 'ab') return false;
      const o = f.opp, i = b.i;
      if (i === SINK) next = -1;
      else if (i !== HOME && i !== f.abI && f.cds[i] <= 0 && (i !== ICE || o.onGround)) next = i;
      else return false;
      f.buf = null;
    }
    d.chained = true;
    S.n--;
    if (f.ab.cancel) f.ab.cancel(f, m);
    m.clearHitboxes(f);
    f.grav = 1; f.passThrough = false; f.pup.alpha = 1; f.pup.trailOn = null;
    const keep = f.cds[SINK];
    f.nyxNext = next;
    f.startAbility(SINK);
    f.cds[SINK] = keep;
    return true;
  }
  /** what to come up into: the finisher if there are cuts to open, else something to add more */
  function nextMove(f) {
    const o = f.opp, n = nCuts(f);
    const ok = (i) => i !== SINK && i !== HOME && i !== f.abI && f.cds[i] <= 0 && (i !== ICE || o.onGround);
    if (n >= 4 && ok(SHEATHE)) return SHEATHE;
    for (const i of (o.onGround ? [ICE, 0] : [0])) if (ok(i)) return i;
    if (n >= 2 && ok(SHEATHE)) return SHEATHE;
    return -1;
  }
  /** every move's update goes through here, so it can sink out into the next one */
  function sinkable(ab) {
    const up = ab.update;
    ab.update = function (f, t, dt, m) { if (sinkCancel(f, m)) return false; return up(f, t, dt, m); };
    return ab;
  }

  // ---------------- black ice ----------------
  /** a slick of black ice across the floor: anyone on it slips; Nyx skates */
  class BlackIce {
    constructor(f, x0, dir) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.x0 = x0; this.dir = dir; this.len = 0; this.L = 560; this.t = 0; this.life = 4.4; this.trips = 0; this.tripT = 0; this.dead = false; this.seed = Math.random() * 100; }
    span() { const a = this.x0, b = this.x0 + this.dir * this.len; return [Math.min(a, b), Math.max(a, b)]; }
    on(x) { if (this.t > this.life - 0.3) return false; const s = this.span(); return x > s[0] - 8 && x < s[1] + 8; }
    update(dt, m) {
      this.t += dt;
      const W = m.arena.width;
      this.len = Math.min(this.L, this.L * this.t / 0.32);
      const end = this.x0 + this.dir * this.len;
      if (end < 30 || end > W - 30) this.len = Math.abs(U.clamp(end, 30, W - 30) - this.x0);
      if (this.t < 0.32 && Math.random() < dt * 30) blackBits(this.x0 + this.dir * this.len, -4, 1, 160);
      this.tripT -= dt;
      const f = this.f, o = f.opp;
      if (o && o.hp > 0 && o.onGround && !o.plat && m.phase === 'fight' && this.tripT <= 0 && this.trips < 2 && o.inv <= 0 && this.on(o.x) &&
        o.state !== 'down' && o.state !== 'getup' && o.state !== 'launched' && o.state !== 'frozen' && o.state !== 'strung' && o.state !== 'ultVictim') {
        // feet out from under them: a guard doesn't help on ice
        this.trips++; this.tripT = 1.4;
        const sd = U.sign(o.vx) || -o.facing;
        o.takeHit({ dmg: 12, kb: [80, -460], launch: true, spin: 9, unblockable: true, element: 'shade', clash: false, x: o.x - sd * 20, kbDir: sd }, f, o.x, o.y - 20);
        FX.text(o.x, o.y - 160, 'SLIP!', PALE, 32);
        blackBits(o.x, -4, 6, 220);
        Au().play('ice', 0.6);
      }
      if (this.t > this.life) this.dead = true;
    }
    draw(ctx) {
      const s = this.span(), a = this.t > this.life - 0.5 ? Math.max(0, (this.life - this.t) / 0.5) : 1;
      if (s[1] - s[0] < 2) return;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = BLACK;
      ctx.beginPath();
      ctx.moveTo(s[0], 1); ctx.lineTo(s[0] + 10, -6); ctx.lineTo(s[1] - 10, -6); ctx.lineTo(s[1], 1); ctx.lineTo(s[1] - 6, 5); ctx.lineTo(s[0] + 6, 5); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = PALE; ctx.lineWidth = 1.6; ctx.stroke();
      // the shine on it
      ctx.strokeStyle = 'rgba(' + PALE_RGB + ',0.8)'; ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const u = ((i * 0.173 + this.seed * 0.01 + this.t * 0.05) % 1), x = s[0] + 14 + u * (s[1] - s[0] - 28);
        ctx.beginPath(); ctx.moveTo(x, -3); ctx.lineTo(x + 12, -3); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ---------------- shots ----------------
  function drawShard(ctx, x, y, ang, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s * 0.7, s * 0.32); ctx.lineTo(-s * 0.45, 0); ctx.lineTo(-s * 0.7, -s * 0.32); ctx.closePath();
    ctx.fillStyle = BLACK; ctx.fill();
    ctx.strokeStyle = PALE; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }
  function shard(f, x, y, ang) {
    const sp = 1450;
    return f.proj({
      x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, r: 9, life: 0.9, dmg: 11, kb: [120, -40], stun: 0.26, element: 'shade',
      render(ctx, p) { drawShard(ctx, p.x, p.y, Math.atan2(p.vy, p.vx), 15); },
      onDie(p, mm, why) { blackBits(p.x, p.y, 3, 160); glints(p.x, p.y, 2); if (why === 'ground') FX.decal(p.x, 0, 16, 'crack', 3); },
    });
  }

  const ICON = {
    shards: (ctx, s) => { for (const a of [-0.35, 0, 0.35]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0.45 * s, 0); ctx.lineTo(-0.3 * s, 0.1 * s); ctx.lineTo(-0.3 * s, -0.1 * s); ctx.fill(); ctx.restore(); } },
    sink: (ctx, s) => { ctx.beginPath(); ctx.ellipse(0, 0.28 * s, 0.45 * s, 0.1 * s, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -0.4 * s); ctx.lineTo(0.15 * s, -0.05 * s); ctx.lineTo(-0.15 * s, -0.05 * s); ctx.fill(); ctx.fillRect(-0.05 * s, -0.1 * s, 0.1 * s, 0.3 * s); },
    ice: (ctx, s) => { ctx.fillRect(-0.45 * s, 0.15 * s, 0.9 * s, 0.14 * s); ctx.beginPath(); ctx.moveTo(-0.05 * s, -0.45 * s); ctx.lineTo(0.05 * s, -0.45 * s); ctx.lineTo(0.02 * s, 0.15 * s); ctx.lineTo(-0.02 * s, 0.15 * s); ctx.fill(); },
    home: (ctx, s) => { ctx.beginPath(); ctx.arc(0, -0.25 * s, 0.13 * s, 0, TAU); ctx.fill(); ctx.fillRect(-0.04 * s, -0.12 * s, 0.08 * s, 0.4 * s); ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(0.2 * s, -0.25 * s, 0.13 * s, 0, TAU); ctx.fill(); ctx.fillRect(0.16 * s, -0.12 * s, 0.08 * s, 0.4 * s); ctx.globalAlpha = 1; },
    sheathe: (ctx, s) => { ctx.save(); ctx.rotate(-0.6); ctx.fillRect(-0.45 * s, -0.06 * s, 0.75 * s, 0.12 * s); ctx.fillRect(0.3 * s, -0.12 * s, 0.06 * s, 0.24 * s); ctx.fillRect(0.36 * s, -0.04 * s, 0.12 * s, 0.08 * s); ctx.restore(); },
  };

  const abilities = [
    sinkable({
      id: 'shards', name: 'Black Shards', cd: 3.6,
      desc: 'A flick of the blade throws three shards of black ice at the foe. Every one that sticks is a cut. Works in the air.',
      icon: ICON.shards,
      ai: { range: [200, 820], w: 1.0, poke: true },
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = 0; f.grav = 0.2; } },
      update(f, t, dt, m) {
        const o = f.opp;
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.12 ? K.flick0 : K.flick1, t < 0.12 ? 28 : 40);
        if (f.at(0.13)) {
          const J = f.pup.J, oc = o.center();
          const base = Math.atan2(oc.y - J.tip.y, oc.x - J.tip.x);
          const fwd = f.facing > 0 ? 0 : Math.PI, a0 = fwd + U.clamp(U.wrapAngle(base - fwd), -0.8, 0.8);
          for (const k of [-1, 0, 1]) shard(f, J.tip.x, J.tip.y, a0 + k * 0.11);
          FX.slash(f.x + f.facing * 26, f.y - 76, { r: 64, a0: -1.4, a1: 0.8, dir: f.facing, color: PALE_RGB, w: 12, life: 0.2 });
          Au().play('throw', 0.8); Au().play('ice', 0.5);
        }
        if (t >= 0.42) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    }),
    {
      id: 'sink', name: 'Shadow Sink', cd: 5.5,
      desc: 'Melts into his shadow and slides under the foe where nothing can touch him, then rises behind them with a cut. Once any move of his lands, he can sink out of it into another (two shadows to spend; they come back).',
      icon: ICON.sink,
      ai: { range: [140, 760], w: 0.9, ground: true },
      start(f) {
        f.d.next = f.nyxNext === undefined ? -1 : f.nyxNext;
        f.nyxNext = undefined;
        f.vx *= 0.3;
        Au().play('whoosh', 0.5);
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width;
        // in the air: straight down to the floor first
        if (!d.down) {
          if (!f.onGround && t < 0.5) { f.vy = Math.max(f.vy, 1900); f.pose(K.airB, 20); return false; }
          d.down = true; d.t0 = t; d.side = U.sign(o.x - f.x) || f.facing;
          blackBits(f.x, -4, 5, 160);
          Au().play('ice', 0.4);
        }
        const u = t - d.t0;
        if (!d.arrived) f.inv = Math.max(f.inv, 0.08);
        if (u < 0.14) { f.vx = 0; f.pose(K.sink, 30); f.pup.alpha = 1 - u / 0.14; d.flat = u / 0.14; return false; }
        if (!d.arrived) {
          f.pup.alpha = 0; d.flat = 1;
          const tx = U.clamp(o.x + d.side * 95, 50, W - 50);
          f.passThrough = true;
          f.vx = (U.sign(tx - f.x) || d.side) * 2100;
          if (Math.random() < dt * 40) FX.add({ type: 'shade', x: f.x + U.rand(-20, 20), y: -2, vx: -f.vx * 0.05, vy: -40, drag: 2, life: 0.3, size: 7, color: PALE_RGB, fill: BLACK, add: false });
          if (Math.abs(tx - f.x) < 36 || u > 0.62) {
            d.arrived = true; d.ra = t; f.vx = 0; f.passThrough = false;
            f.x = U.clamp(f.x, 50, W - 50);
            f.facing = U.sign(o.x - f.x) || -d.side;
            blackBits(f.x, -4, 6, 200);
          }
          return false;
        }
        const r = t - d.ra;
        f.facing = U.sign(o.x - f.x) || f.facing;
        // up behind them, straight into the next move
        if (d.next >= 0) {
          if (r < 0.07) { f.pose(K.sink, 30); f.pup.alpha = r / 0.07; d.flat = 1 - r / 0.07; return false; }
          f.pup.alpha = 1; d.flat = 0;
          if (f.cds[d.next] <= 0 && f.abilityOK(d.next)) { FX.text(f.x, f.y - 190, 'BEHIND YOU', PALE, 22); f.startAbility(d.next); return false; }
          d.next = -1;
        }
        // or the rising cut
        if (r < 0.1) { f.pose(K.sink, 30); f.pup.alpha = r / 0.1; d.flat = 1 - r / 0.1; return false; }
        f.pup.alpha = 1; d.flat = 0;
        f.pose(r < 0.2 ? K.raise : K.rise, 36);
        if (!d.h1 && r >= 0.1) {
          d.h1 = true;
          f.hitbox({ ox: 34, oy: -60, hw: 50, hh: 60, life: 0.08, dmg: 14, kb: [60, -300], stun: 0.35, element: 'shade' });
          FX.slash(f.x + f.facing * 20, f.y - 60, { r: 70, a0: 1.6, a1: -1.6, dir: f.facing, color: PALE_RGB, w: 14, life: 0.22 });
          Au().play('slash', 0.9);
        }
        if (!d.h2 && r >= 0.22) {
          d.h2 = true;
          f.hitbox({ ox: 30, oy: -90, hw: 50, hh: 70, life: 0.08, dmg: 18, kb: [200, -820], launch: true, element: 'shade' });
          FX.slash(f.x + f.facing * 16, f.y - 90, { r: 84, a0: 1.2, a1: -2.0, dir: f.facing, color: PALE_RGB, w: 16, life: 0.25 });
          Au().play('slash', 1);
        }
        return r >= 0.55;
      },
      cancel(f) { f.pup.alpha = 1; f.passThrough = false; f.d.flat = 0; },
    },
    sinkable({
      id: 'ice', name: 'Black Ice', cd: 6.5,
      desc: 'Drives the blade into the floor and black ice runs out across it toward the foe. Anyone on it slips and goes down (a guard doesn\'t help on ice); he skates on it.',
      icon: ICON.ice,
      ai: { range: [0, 560], w: 0.9, ground: true, gb: true, cond: (f, o) => o.onGround },
      ground: true,
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.pose(t < 0.1 ? K.raise : K.plant, t < 0.1 ? 24 : 40);
        if (f.at(0.14)) {
          const x = f.pup.J.tip.x;
          f.nyxIce = m.addEnt(new BlackIce(f, x, f.facing));
          blackBits(x, -6, 10, 260); glints(x, -10, 4);
          FX.decal(x, 0, 60, 'crack', 6);
          m.cam.shake(5);
          Au().play('ice', 1); Au().play('rock', 0.6);
        }
        if (t >= 0.5) { f.d.landed = f.d.landed || (f.nyxIce && f.nyxIce.trips > 0); return true; }
        if (f.nyxIce && f.nyxIce.trips > 0) f.d.landed = true;
        return false;
      },
      chainAt: 0.3,
    }),
    {
      id: 'home', name: 'Nobody Home', cd: 6,
      desc: 'Stands perfectly still, hand on the hilt. Hit him and all you hit is his shadow: he\'s already behind you, cutting four times. Shots sink into the shadow and are gone. If nobody bites, he draws anyway.',
      icon: ICON.home,
      ai: { range: [0, 220], w: 0.15, stance: true, cond: (f, o) => o.state === 'attack' || o.state === 'dash' },
      start(f) { f.vx = 0; f.d.open = true; Au().play('click', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (d.cT === undefined) {
          f.pose(K.still, 30);
          if (t >= 0.62) { d.open = false; d.cT = t; d.weak = true; }
          return false;
        }
        const u = t - d.cT;
        if (d.weak) {
          // nobody bit: a quick draw anyway
          f.pose(u < 0.08 ? K.iaiA : K.iaiB, 40);
          if (!d.hit && u >= 0.08) {
            d.hit = true; f.vx = f.facing * 500;
            f.hitbox({ ox: 60, oy: -70, hw: 66, hh: 36, life: 0.08, dmg: 14, kb: [260, -80], stun: 0.35, element: 'shade' });
            FX.slash(f.x + f.facing * 40, f.y - 70, { r: 80, a0: 2.4, a1: -0.4, dir: f.facing, color: PALE_RGB, w: 14, life: 0.2 });
            Au().play('slash', 0.9);
          }
          f.vx = U.damp(f.vx, 0, 10, dt);
          return u >= 0.42;
        }
        // behind them, four cuts
        f.facing = U.sign(o.x - f.x) || f.facing;
        const poses = [K.s1b, K.s2b, K.flurryA, K.flurryB];
        const i = Math.min(3, Math.floor(u / 0.08));
        f.pose(poses[i], 40);
        for (let k = 0; k < 4; k++) {
          if (!d['h' + k] && u >= 0.02 + k * 0.08) {
            d['h' + k] = true;
            const last = k === 3;
            f.hitbox({ ox: 50, oy: -70, hw: 60, hh: 50, life: 0.06, dmg: last ? 16 : 9, kb: last ? [420, -560] : [60, -40], launch: last, stun: 0.4, element: 'shade', unblockable: true, clash: false });
            FX.slash(f.x + f.facing * 36, f.y - 70 + U.rand(-20, 20), { r: 70, a0: (k % 2 ? 1 : -1) * 1.8, a1: (k % 2 ? -1 : 1) * 1.0, dir: f.facing, color: PALE_RGB, w: 13, life: 0.18 });
            Au().play('slash', 0.8);
          }
        }
        return u >= 0.5;
      },
      onHitTaken(f, h, src, m) {
        const d = f.d;
        if (!d.open || d.cT !== undefined) return undefined;
        if (h.kind === 'proj') {
          // it sinks into the shadow and is gone
          h.dead = true;
          FX.add({ type: 'shade', x: h.x, y: h.y, vx: 0, vy: -40, drag: 2, life: 0.4, size: 14, color: PALE_RGB, fill: BLACK, add: false });
          Au().play('ice', 0.4);
          return null;
        }
        if (!src || src === f || Math.abs(src.x - f.x) > 280) return undefined;
        d.open = false; d.cT = f.st;
        // all they hit was his shadow; he's behind them
        const W = m.arena.width;
        FX.add({ type: 'shade', x: f.x, y: f.y - 60, vx: 0, vy: -60, drag: 2, life: 0.5, size: 40, color: PALE_RGB, fill: BLACK, add: false });
        blackBits(f.x, f.y - 60, 8, 200);
        const behind = U.clamp(src.x - (src.facing || 1) * 85, 50, W - 50);
        f.x = behind; f.y = src.y; f.onGround = src.onGround;
        f.facing = U.sign(src.x - f.x) || f.facing;
        f.ghosting = 0.12;
        FX.text(f.x, f.y - 190, 'NOBODY HOME.', PALE, 28);
        Au().play('whoosh', 0.8);
        m.hitstop = Math.max(m.hitstop, 0.06);
        return null;
      },
    },
    sinkable({
      id: 'sheathe', name: 'Sheathe', cd: 3.8,
      desc: 'One more draw-cut, straight through the foe, and he puts the blade away behind them. Click. Every cut he has left in them opens at once: three or more throw them, six or more leave them frozen in black ice.',
      icon: ICON.sheathe,
      ai: { range: [0, 600], w: 0.3, cond: (f) => nCuts(f) >= 3 },
      start(f) { f.vx *= 0.2; if (!f.onGround) { f.vy = 0; f.grav = 0; } },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width;
        if (t < 0.13) { f.pose(K.iaiA, 30); if (!f.onGround) f.vy = 0; return false; }
        if (!d.go) {
          d.go = true; d.dir = f.facing;
          let tx = U.clamp(o.x + d.dir * 110, 50, W - 50);
          if ((tx - f.x) * d.dir > 640) tx = f.x + d.dir * 640;
          if ((tx - f.x) * d.dir < 60) tx = U.clamp(f.x + d.dir * 60, 50, W - 50);
          d.tx = tx;
          f.passThrough = true; f.grav = 0; f.vy = 0;
          f.hitbox({ ox: 20, oy: -64, hw: 80, hh: 46, life: 0.16, dmg: 16, kb: [120, -40], stun: 0.6, attach: f, clash: false, element: 'shade' });
          f.ghosting = 0.2;
          FX.slash(f.x + d.dir * 60, f.y - 66, { r: 120, a0: 2.6, a1: -0.2, dir: d.dir, color: PALE_RGB, w: 10, life: 0.25 });
          Au().play('slash', 1); Au().play('whoosh', 0.7);
        }
        if (!d.arr) {
          f.pose(K.iaiB, 50);
          f.vx = d.dir * 2600;
          if ((d.tx - f.x) * d.dir <= 10 || t > 0.42) { d.arr = true; d.at = t; f.vx = 0; f.x = U.clamp(f.x, 50, W - 50); f.passThrough = false; f.grav = 1; }
          return false;
        }
        const u = t - d.at;
        // his back to them, putting it away, slowly
        f.facing = d.dir;
        f.pose(u < 0.22 ? K.iaiB : K.sheath, 7);
        if (u >= 0.3 && !d.click) {
          d.click = true;
          Au().play('click', 1.2);
          release(f, m);
        }
        return u >= 0.6;
      },
      cancel(f) { f.passThrough = false; f.grav = 1; },
      chainAt: 0.9,
    }),
  ];

  // ---------------- ultimate: LIGHTS OUT ----------------
  const ultimate = {
    name: 'Lights Out',
    kanji: '暗転',
    desc: 'Click: the lights go out. In the dark you can only see the pale line round him, everywhere at once, and every time he shows up there\'s another cut. The lights come back on. He\'s behind them, putting the blade away. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.beginPath(); ctx.arc(0, 0, 0.42 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0.16 * s, -0.08 * s, 0.36 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, ox: U.clamp(o.x, 320, W - 320) };
      cutsOf(f);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || PALE, size || 30); };
      const C = cutsOf(f);
      o.x = U.damp(o.x, d.ox, 10, dt); o.y = U.damp(o.y, 0, 10, dt); o.onGround = true;
      // ---- he puts the blade away. Click ----
      if (t < 0.5) {
        f.x = U.damp(f.x, d.ox - dir * 170, 10, dt); f.y = 0; f.facing = dir;
        f.pose(t < 0.25 ? K.iaiB : K.sheath, 10);
        o.facing = -dir; o.pup.set(PO.idle, 8);
        if (cross(0.1)) say(f.x, -230, 'Lights.', PALE, 30);
        if (cross(0.38)) { Au().play('click', 1.3); Au().play('bass', 0.6); m.grade.dark = m.gradeT.dark = 0.97; }
        m.focus = { x: (f.x + o.x) / 2, y: -110, z: 1.2, k: 5 };
        return false;
      }
      // ---- in the dark: a pale outline, everywhere at once ----
      const N = 12, T0 = 0.55, STEP = 0.15;
      if (t < T0 + N * STEP + 0.1) {
        m.gradeT.dark = 0.97;
        const i = Math.floor((t - T0) / STEP);
        if (i >= 0 && i < N) {
          const ang = i * 2.39996 + 0.3, side = Math.cos(ang) >= 0 ? 1 : -1;
          f.x = d.ox + side * (80 + Math.abs(Math.cos(ang)) * 70);
          f.y = Math.min(0, -Math.abs(Math.sin(ang)) * 140 + 20);
          f.onGround = f.y >= 0;
          f.facing = -side;
          f.pose([K.s1b, K.s2b, K.flurryA, K.flurryB, K.airB][i % 5], 60);
          if (cross(T0 + i * STEP + 0.02)) {
            C.add(1);
            const oc = o.center();
            FX.slash(oc.x, oc.y + U.rand(-30, 30), { r: 90, a0: U.rand(-3, 3), a1: U.rand(-3, 3), dir: -side, color: PALE_RGB, w: 10, life: 0.2 });
            m.ultHit(c, 3, { stop: 0.012, shake: 2, sfx: 'slice', power: 0.4 });
            f.ghosting = 0.06;
          }
        }
        SL.copyPose(o._tmp2, PO.hurt); o._tmp2[1] += Math.sin(t * 13) * 0.2; o.pup.set(o._tmp2, 14);
        m.focus = { x: d.ox, y: -100, z: 1.15, k: 6 };
        return false;
      }
      // ---- stillness. He's behind them, back turned ----
      const T1 = T0 + N * STEP + 0.1;
      if (t < T1 + 0.75) {
        f.x = d.ox + dir * 140; f.y = 0; f.onGround = true; f.facing = dir;
        f.pose(t < T1 + 0.3 ? K.iaiB : K.sheath, 5);
        SL.copyPose(o._tmp2, PO.hurt); o.pup.set(o._tmp2, 6);
        m.focus = { x: d.ox + dir * 70, y: -110, z: 1.35, k: 3 };
        return false;
      }
      // ---- click. The lights come back on ----
      if (cross(T1 + 0.75) || !d.lit) {
        d.lit = true;
        Au().play('click', 1.4);
        m.grade.dark = 0; m.gradeT.dark = 0.3;
        m.flash('255,255,255', 0.6);
        C.burst();
        o.iced = true;
        m.ultHit(c, 34, { stop: 0.14, shake: 18, sfx: 'shatter', power: 2 });
        blackBits(o.x, o.y - 60, 20, 420);
        say(o.x, -260, N + ' CUTS', PALE, 44);
      }
      f.x = d.ox + dir * 140; f.facing = dir;
      f.pose(K.back, 6);
      if (t < T1 + 1.45) { m.focus = { x: d.ox + dir * 70, y: -110, z: 1.25, k: 4 }; return false; }
      if (!c.released) {
        o.iced = false;
        FX.iceBurst(o.x, o.y - 60, 18, 360);
        blackBits(o.x, o.y - 60, 22, 480);
        Au().play('shatter', 1);
        m.ultFinish(c, 24, -dir * 420, -720);
      }
      return t >= T1 + 1.9;
    },
  };

  // ---------------- basic combo ----------------
  const slashFx = (a0, a1, r) => function (f) {
    if (f.at(0.04)) { FX.slash(f.x + f.facing * 26, f.y - 72, { r: r || 64, a0, a1, dir: f.facing, color: PALE_RGB, w: 14, life: 0.22 }); Au().play('slash', 0.9); }
  };
  const combo = [
    {
      dur: 0.25, cancel: 0.12, lunge: 170, trail: 'blade', trailT: [0.0, 0.11],
      keys: [[0, K.s1a], [0.06, K.s1b, U.ease.out], [0.15, K.s1b], [0.25, K.idle]],
      hits: [{ t: 0.04, life: 0.07, ox: 52, oy: -72, hw: 42, hh: 36, dmg: 20, kb: [140, -30], stun: 0.32 }],
      fx: slashFx(-1.7, 0.9),
    },
    {
      dur: 0.27, cancel: 0.13, lunge: 170, trail: 'blade', trailT: [0.0, 0.12],
      keys: [[0, K.s1b], [0.07, K.s2b, U.ease.out], [0.16, K.s2b], [0.27, K.idle]],
      hits: [{ t: 0.05, life: 0.07, ox: 50, oy: -76, hw: 42, hh: 38, dmg: 21, kb: [180, -60], stun: 0.34 }],
      fx: slashFx(1.0, -1.5),
    },
    {
      dur: 0.42, cancel: 0.3, lunge: 330, trail: 'blade', trailT: [0.08, 0.24],
      keys: [[0, K.thrust0], [0.1, K.thrust0], [0.16, K.thrust1, U.ease.out], [0.32, K.thrust1], [0.42, K.idle]],
      hits: [{ t: 0.15, life: 0.1, ox: 74, oy: -70, hw: 62, hh: 26, dmg: 34, kb: [560, -280], heavy: true, stun: 0.5 }],
      fx(f) {
        if (f.at(0.15)) {
          const J = f.pup.J;
          FX.add({ type: 'line', x: J.tip.x, y: J.tip.y, vx: f.facing * 200, vy: 0, drag: 6, life: 0.2, size: 4, len: 60, rot: f.facing > 0 ? 0 : Math.PI, color: PALE_RGB, add: false });
          Au().play('slash', 1);
        }
      },
    },
  ];
  const air = {
    dur: 0.36, cancel: 0.26, grav: 0.5, trail: 'blade', trailT: [0.02, 0.24],
    keys: [[0, K.airA], [0.06, K.airA], [0.24, K.airB], [0.36, PO.fall]],
    hits: [{ t: 0.09, life: 0.14, ox: 22, oy: -62, hw: 54, hh: 54, dmg: 27, kb: [260, -240], stun: 0.35 }],
    fx(f) { if (f.at(0.08)) { FX.slash(f.x + f.facing * 10, f.y - 62, { r: 70, a0: -Math.PI, a1: Math.PI, dir: f.facing, color: PALE_RGB, w: 14, life: 0.24 }); Au().play('slash'); } },
  };

  // ---------------- CPU game plan: get in, stack cuts, put the blade away ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, C = cutsOf(f), n = C.list.length;
    // plenty of cuts in them: click
    if (n >= 5 && ai.ok(SHEATHE) && dist < 600 && r < 0.85) { ai.press('ab', SHEATHE); return true; }
    // they're about to close: use them or lose them
    if (n >= 2 && C.T > CUT_LIFE - 1.1 && ai.ok(SHEATHE) && dist < 600) { ai.press('ab', SHEATHE); return true; }
    // a guard, on the floor: take the floor out from under it
    if ((o.state === 'block' || o.state === 'blockstun') && o.onGround && f.onGround && dist < 460 && ai.ok(ICE) && r < 0.6) { ai.press('ab', ICE); return true; }
    // they keep their distance: under the floor and up behind them
    if (dist > 320 && o.onGround && f.onGround && ai.ok(SINK) && r < 0.3) { ai.press('ab', SINK); return true; }
    if (dist > 260 && ai.ok(0) && r < 0.35) { ai.press('ab', 0); return true; }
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
    stats: { hp: 1150, speed: 470, jump: 1000 },
    blade: { len: 54, ang: 1.35 },
    weapon: 'katana',
    bounce: 4,
    ai: { range: [60, 280], abilityRate: 1.25, retreat: 0.2, dashRate: 1.2, counter: HOME, think },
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
      const d = f.state === 'ability' && f.ab && f.ab.id === 'sink' ? f.d : null;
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
      // he skates on his own ice
      const I = f.nyxIce;
      f.spdMult = I && !I.dead && f.onGround && I.on(f.x) ? 1.4 : 1;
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
  SL.NyxKit = { K, BLACK, PALE, PALE_RGB, GLOW_RGB, blackBits, glints, drawShard, blade, cutsOf, release, Cuts, BlackIce };
})();
