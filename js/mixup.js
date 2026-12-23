/* =====================================================================
   THE MIXUP — a mission, and the one waiting at the end of it.
   A run like any other, except nobody stays who they are: at half health
   every foe breaks into static and comes back as someone else. And in the
   Grand Final it isn't who the bracket says. It's MIXUP.

   MIXUP 混: a black stickman with a white infinity sign where his face
   should be and a white aura that never sits still. He moves like a
   film with frames missing. He can be anyone: every few seconds he
   breaks into static and comes back as another fighter, moves and all,
   and the lower his health gets the less he can hold one shape.
   He's a boss, but he's still a stickman: he can be hit, stunned,
   knocked down and juggled like anybody else.
   When he goes down he turns into everyone, one after another, faster
   and faster, and then shatters and falls in on himself.

   His body, moves, ultimate and kills are in js/mixup-kit.js. Here: the
   mission, the boss, his death, and the MIXUP you get to play once you've
   beaten him.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK || '#1c1b1f';
  const KIT = SL.MixKit;
  const { drawNoise, Static, fuzz, inf, K, puff, snapAll, stepped, decor, lookPup, lookPool, Prop, AB, ultimate, combo, air, kat, span, kfall, drawAs, drawHim, aura, LOOKOK, say } = KIT;

  /** the little ∞ that floats over his head whoever he is (so you can always tell it's him) */
  function mark(ctx, J, t, a) {
    const s = J.s, x = J.head.x, y = J.head.y - 34 * s + Math.sin(t * 3) * 2;
    const j = Math.random() < 0.12 ? U.rand(-3, 3) : 0;
    ctx.save();
    ctx.globalAlpha = a * (0.25 + 0.15 * Math.sin(t * 9));
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(x, y, 20 * s, 10 * s, 0, 0, TAU); ctx.fill();
    ctx.restore();
    inf(ctx, x + j, y, 11 * s, 2.6 * s, 0, '#ffffff', true, a);
  }

  // ---------------- the boss ----------------
  /** what goes on round him every frame, boss or not */
  function tick(f, dt) {
    if (f.mxSwap > 0) f.mxSwap -= dt;
    if (f.mxLook && !LOOKOK[f.state] && f.m.phase !== 'ko') f.mxLook = null;
  }
  /** his own low frame rate wherever he's drawn: in a fight, or standing on a menu */
  function frames(f) { if (!f.pup.mxStepped) { stepped(f.pup, f); f.pup.mxStepped = true; } }
  const landed = (f, h) => { if (f.state === 'ability' && f.ab && h.mxKey === f.ab.id) f.d.landed = true; };
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist;
    if (dist > 200 && dist < 640 && ai.ok(0) && r < 0.35) { ai.press('ab', 0); return true; }
    if (dist < 280 && dist > 60 && ai.ok(2) && r < 0.35) { ai.press('ab', 2); return true; }
    if (dist > 160 && dist < 600 && ai.ok(3) && r < 0.2) { ai.press('ab', 3); return true; }
    if (ai.ok(1) && f.hp / f.maxHp < 0.85 && r < 0.06) { ai.press('ab', 1); return true; }
    return false;
  }
  const slower = (a, cd) => Object.assign({}, a, { cd });

  const MX = {
    id: 'mixup',
    name: 'MIXUP',
    title: 'Anyone At All',
    kanji: '混',
    element: 'mix',
    elementRGB: '255,255,255',
    ghostColor: 'rgb(255,255,255)',
    ghostA: 0.6,
    trailRGB: '255,255,255',
    mxBody: true,
    noRoster: true,
    unlock: null,
    ending: null,
    bio: 'Nobody has ever seen what he looks like when he isn\'t being someone else. He waits at the end of the bracket for whoever came furthest, wearing the face of whoever they were meant to fight, and when the static clears he could be anyone at all.',
    style: { color: '#0e0e12', colorBack: '#060608', glowRGB: '255,255,255', width: 6.2, rim: '#f2f2f2', rimW: 1.3, outline: 3 },
    colors: { main: '#232329', light: '#ffffff', dark: '#000000' },
    stats: { hp: 1720, speed: 520, jump: 1060, toughness: 0.86 },
    dash: { speed: 1450, dur: 0.17, cd: 0.45, air: 1 },
    ai: { range: [40, 160], abilityRate: 1.1, retreat: 0.1, dashRate: 1.6, counter: 0, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.w1, portrait: K.portrait, victory: K.victory },
    combo, air, K, decor,
    abilities: [slower(AB.jumpcut, 6.5), AB.mirror, slower(AB.quick, 8), slower(AB.smash, 9), slower(AB.eight, 9.5)],
    ultimate: Object.assign({}, ultimate, { name: 'Everyone', kanji: '万象' }),
    dashFx: KIT.dashFx, dashTrail: KIT.dashTrail,
    jumpFx(f) { puff(f.x, f.y, 5, 160); },
    onDealHit(f, o, h) { landed(f, h); },
    ambient(f, dt) { frames(f); if (f.m) tick(f, dt); },
    intro(f, tmp, t) {
      // he tries on a few faces before he settles on his own (once it's his turn to be introduced)
      SL.copyPose(tmp, t < 1.05 ? K.hang : K.cutin);
      if (f.m.phase === 'intro' && f.m.pt < 1.45) return;
      if (t > 0.3 && t < 1.05) {
        const k = Math.floor(t / 0.11);
        if (k !== f.mxIK) {
          f.mxIK = k;
          const L = lookPool(f);
          f.mxLook = k % 2 && L.length ? U.pick(L) : null;
          Au().play('mxblip', 0.6, k);
        }
      } else if (f.mxLook) f.mxLook = null;
      if (f.at(0.3)) { fuzz(f.m, 0.9, 0.55); Au().play('mxstatic', 0.9); }
      if (f.at(1.05)) {
        const J = f.pup.J;
        FX.ring(J.head.x, J.head.y, { r0: 8, r1: 130, life: 0.35, color: '255,255,255', w: 6 });
        puff(J.head.x, J.head.y, 18, 420);
        Au().play('charge', 0.8);
      }
    },
    victory: KIT.victory,
  };

  function bossDraw(ctx) {
    const f = this, t = f.m.t, kv = f.kv;
    if (kv && kv.hide) return;
    if (f.def === MX) { drawHim(ctx, f, false); return; }
    if (f.hp > 0 && !kv) aura(ctx, f, t);
    if (f.mxLook) drawAs(ctx, f, f.mxLook); else SL.Fighter.prototype.draw.call(f, ctx);
    if (!kv && f.hp > 0 && !f.mxLook) mark(ctx, f.pup.J, t, 1);
  }
  function foeDraw(ctx) {
    SL.Fighter.prototype.draw.call(this, ctx);
    if (this.mxMarkT > 0 && !this.kv) mark(ctx, this.pup.J, this.m.t, Math.min(1, this.mxMarkT));
  }

  // ---------------- becoming someone else (for real: their moves, their kit) ----------------
  function canMorph(f) {
    const m = f.m, o = f.opp;
    if (m.phase !== 'fight' || m.cine || m.lock || m.timeStop || m.kill) return false;
    if (f.hp <= 0 || !SL.FREESTATES[f.state] || f.state === 'block') return false;
    if (o && (o.state === 'ultVictim' || o.state === 'strung')) return false;
    return true;
  }
  function morph(f, def, plain) {
    const m = f.m, old = f.def, oldPup = f.pup;
    f.interrupt();
    m.clearHitboxes(f);
    for (const h of m.hitboxes) if (h.owner === f) h.dead = true;
    // whatever the old one had going (summons, props, shots in the air) goes with it
    for (const e of m.ents) {
      if (e.dead || e.mx || (e.owner !== f && e.f !== f)) continue;
      if (typeof e.x === 'number' && typeof e.y === 'number') puff(e.x, e.y, 5, 200);
      e.dead = true;
    }
    // and so does everything the old one kept on him
    for (const k of Object.keys(f)) if (!f.mxCore.has(k)) delete f[k];
    f.def = def;
    const p = new SL.Puppet(def, 1);
    p.snap(oldPup.pose);
    p.place(f.x, f.y, f.facing, f.onGround);
    p.resetRoot = true;
    if (f.mixup) { stepped(p, f); p.mxStepped = true; }
    SL.Puppet.prototype.update.call(p, 0);
    f.pup = p;
    f.cds = def.abilities.map(() => 0.8);
    f.maxJumps = def.stats.jumps || 2;
    f.jumps = Math.min(f.jumps, f.maxJumps);
    f.hoverY = def.fly ? def.fly.y : 0;
    f.spdMult = 1; f.takeMult = 1; f.dmgMult = 1; f.armor = 0; f.grav = 1; f.passThrough = false; f.decoy = null;
    f.ghosts = []; f.ghosting = 0; f.d = {}; f.ab = null; f.abI = -1; f.atk = null; f.buf = null; f.flipT = 0; f.spin = 0;
    f.dashCd = 0.2;
    f.inv = Math.max(f.inv, 0.2);
    f.mxLook = null;
    f.toFree();
    if (f.ctrl && f !== m.player) f.ctrl = new SL.AIController(f, f.mxLevel);
    // the change itself: the world goes to static for a moment
    if (plain) return;   // (somebody else's doing: they make their own fuss about it)
    const c = f.center();
    fuzz(m, f.mixup ? 0.7 : 0.85, f.mixup ? 0.55 : 0.65);
    puff(c.x, c.y, 18, 460, ['#ffffff', '#111114', old.colors.main, def.colors.main]);
    FX.ring(c.x, c.y, { r0: 10, r1: 120, life: 0.25, color: '255,255,255', w: 6 });
    m.flash('255,255,255', 0.22);
    m.cam.shake(6);
    p.flash = 0.1;
    Au().play('mxstatic', 1);
    say(f.x, f.y - 210, def === MX ? 'MIXUP' : def.name, def === MX ? '#ffffff' : def.colors.light || '#fff', 30);
    f.mxMarkT = 3;
    // the fight's dialogue was written for who they were
    if (m.talk && m.talk.recast) m.talk.recast();
  }

  /** runs a MIXUP match: 'twist' (the foe breaks into someone else at half health) or 'boss' (MIXUP himself) */
  class Mixer {
    constructor(m, mode) {
      this.m = m;
      this.mode = mode;
      const cpu = m.fighters.find((x) => x !== m.player) || m.fighters[1];
      const f = (this.f = mode === 'boss' ? m.fighters.find((x) => x.def === MX) || cpu : cpu);
      f.origDef = f.def;
      f.mxLevel = (m.o.levels && m.o.levels[f.side]) || 'normal';
      f.mxMarkT = 0;
      this.hist = [f.def];
      if (mode === 'boss') {
        f.mixup = true;
        f.hudName = 'MIXUP';
        f.draw = bossDraw;
        stepped(f.pup, f); f.pup.mxStepped = true;
        m.talk.on = false;
        m.talkT = 0;
        this.timer = U.rand(4, 5.5);
      } else {
        f.draw = foeDraw;
        this.done = false;
      }
      f.mxCore = new Set(Object.keys(f));
      f.mxCore.add('mxCore');
    }
    pool() {
      const f = this.f, m = this.m, you = m.player && (m.player.def.base || m.player.def);
      const orig = f.origDef.base || f.origDef;
      return SL.Unlocks.available().filter((d) => !d.workshop && !d.boss && !d.noMix && d.id !== 'mixup' && d !== you && d.id !== (you && you.id) && d !== orig);
    }
    pick() {
      const P = this.pool().filter((d) => this.hist.indexOf(d) < 0);
      // now and then he's himself for a while
      if (this.mode === 'boss' && this.f.def !== MX && Math.random() < 0.18) return MX;
      const d = U.pick(P.length ? P : this.pool());
      this.hist.push(d);
      if (this.hist.length > 4) this.hist.shift();
      return d;
    }
    update(dt) {
      const f = this.f, m = this.m;
      if (f.mxMarkT > 0) f.mxMarkT -= dt;
      if (this.mode === 'boss') {
        if (f.mxLook && !LOOKOK[f.state]) f.mxLook = null;
        this.ambient(dt);
        if (f.mxForce && canMorph(f)) { const d = f.mxForce; f.mxForce = null; morph(f, d); this.timer = Math.max(this.timer, 5); return; }
        this.timer -= dt;
        // the lower his health, the less he can hold one shape
        if (this.timer <= 0 && canMorph(f)) {
          morph(f, this.pick());
          const k = U.clamp(f.hp / f.maxHp, 0, 1);
          this.timer = 2.6 + 7.4 * k + U.rand(-0.8, 0.8);
        }
      } else if (!this.done && f.hp > 0 && f.hp / f.maxHp <= 0.5 && canMorph(f)) {
        this.done = true;
        morph(f, this.pick());
        m.announce('MIXUP!', { size: 90, life: 1.2, y: 250, grad: [[0, '#ffffff'], [0.5, '#c9c9d1'], [1, '#232329']] });
      }
    }
    /** the white aura, whoever he's being */
    ambient(dt) {
      const f = this.f;
      if (f.hp <= 0 || f.kv) return;
      if (Math.random() < dt * 9) FX.add({ type: 'pixel', x: f.x + U.rand(-28, 28), y: f.y - U.rand(10, 130), vx: U.rand(-15, 15), vy: U.rand(-110, -50), life: U.rand(0.4, 0.8), size: U.rand(3, 6), fill: '#ffffff', add: false });
      if (Math.random() < dt * 3) FX.add({ type: 'pixel', x: f.x + U.rand(-24, 24), y: f.y - U.rand(20, 120), vx: 0, vy: 0, life: 0.12, size: U.rand(6, 12), fill: Math.random() < 0.5 ? '#ffffff' : '#0e0e12', add: false });
    }
  }

  /** one of everyone he's been, peeling off him and drifting away */
  class Echo {
    constructor(def, J, vx, vy) { this.kind = 'fx'; this.layer = 'back'; this.mx = true; this.def = def; this.J = snapAll(J); this.vx = vx; this.vy = vy; this.x = 0; this.y = 0; this.t = 0; this.life = 0.7; this.dead = false; }
    update(dt) { this.t += dt; this.x += this.vx * dt; this.y += this.vy * dt; this.vx *= 1 - 2 * dt; this.vy *= 1 - 2 * dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const lp = lookPup(this.def), keep = lp.J;
      ctx.save();
      ctx.translate(this.x, this.y);
      lp.J = this.J; lp.alpha = 0.55 * (1 - this.t / this.life); lp.flash = 0; lp.glow = 0.3;
      lp.draw(ctx);
      lp.J = keep;
      ctx.restore();
    }
  }

  // ---------------- his death: helpers ----------------
  function bodyPts(o, n) {
    const J = o.pup.J, S = [[J.neck, J.hip], [J.sh, J.eF], [J.eF, J.hF], [J.sh, J.eB], [J.eB, J.hB], [J.hip, J.kF], [J.kF, J.fF], [J.hip, J.kB], [J.kB, J.fB], null];
    const out = [];
    for (let i = 0; i < n; i++) {
      const s = S[(Math.random() * S.length) | 0];
      if (!s) { const a = Math.random() * TAU, r = Math.random() * 12 * J.s; out.push({ x: J.head.x + Math.cos(a) * r, y: J.head.y + Math.sin(a) * r }); continue; }
      const u = Math.random();
      out.push({ x: U.lerp(s[0].x, s[1].x, u), y: U.lerp(s[0].y, s[1].y, u) });
    }
    return out;
  }
  const faceEach = (k) => { k.f.facing = U.sign(k.o.x - k.f.x) || k.f.facing; k.o.facing = -k.f.facing; };

  // ---------------- his death: everyone, then nothing ----------------
  const death = {
    start(k, m) {
      const o = k.o, d = k.d;
      o.mxLook = null;
      const L = lookPool();
      d.list = U.shuffle(L.slice());
      d.i = 0; d.next = 0.5; d.lvl = 0; d.crack = 0; d.shards = []; d.core = 0; d.cracks = null;
      m.addEnt(new Static(m, 99, 0, () => (m.kill === k && !d.off ? d.lvl : -1)));
      m.addEnt(new Prop((ctx) => drawDeath(ctx, k), (p) => { if (m.kill !== k) p.dead = true; }));
      m.gradeT.dark = 0.45;
      Au().play('mxstatic', 1);
    },
    update(k, dt, m) {
      const f = k.f, o = k.o, d = k.d, t = k.t;
      faceEach(k);
      kfall(f, dt, m);
      f.pup.set(t < 3.5 ? PO.idle : PO.stand, 10);
      // he hangs in the air, held up by nothing
      o.vx = 0; o.vy = 0;
      o.y = U.damp(o.y, -46, 4, dt);
      o.onGround = false;
      if (t < 0.5) {
        o.pup.set(K.hang, 8);
        d.lvl = t;
        m.focus = { x: o.x, y: o.y - 70, z: 1.3, k: 4 };
        return false;
      }
      // everyone he's ever been, faster and faster
      if (t < 2.95) {
        const sp = span(k, 0.5, 2.7);
        d.lvl = 0.2 + 0.35 * sp;
        const tmp = o._tmp2;
        SL.copyPose(tmp, K.spread);
        tmp[1] += Math.sin(t * 31) * 0.3; tmp[0] += Math.sin(t * 17) * 0.1;
        o.pup.set(tmp, 30);
        if (t >= d.next && d.list.length) {
          d.next = t + U.lerp(0.17, 0.035, sp);
          const def = d.list[d.i++ % d.list.length];
          o.mxLook = def;
          o.pup.flash = 0.02;
          const a = Math.random() * TAU, v = U.rand(90, 220);
          m.addEnt(new Echo(def, o.pup.J, Math.cos(a) * v, Math.sin(a) * v * 0.6 - 30));
          Au().play('mxblip', 0.7, d.i);
          if (Math.random() < 0.3) puff(o.x, o.y - 60, 4, 260);
        }
        m.cam.shake(1 + 5 * sp);
        m.focus = { x: o.x, y: o.y - 70, z: 1.3 + 0.25 * sp, k: 4 };
        return false;
      }
      // himself, one last time: still, and cracking
      if (t < 3.55) {
        if (kat(k, 2.95)) {
          o.mxLook = o.def === MX ? null : MX;
          d.lvl = 0.12;
          m.flash('255,255,255', 0.5);
          Au().play('mxstatic', 1.2);
          Au().play('freeze', 0.8);
          d.cracks = makeCracks(o);
        }
        d.crack = span(k, 3.0, 3.45);
        if (Math.random() < dt * 14) Au().play('crackle', 0.5);
        m.focus = { x: o.x, y: o.y - 70, z: 1.6, k: 6 };
        return false;
      }
      // he shatters, and every piece falls back in on him
      if (kat(k, 3.55)) {
        o.kv.hide = true;
        const c = o.center();
        d.cx = c.x; d.cy = c.y;
        for (const p of bodyPts(o, 80)) {
          const a = Math.atan2(p.y - c.y, p.x - c.x) + U.rand(-0.4, 0.4), sp = U.rand(320, 980);
          d.shards.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: Math.random() * TAU, vr: U.rand(-14, 14), s: U.rand(5, 12), w: Math.random() < 0.3 });
        }
        d.core = 1;
        d.lvl = 0.7;
        m.flash('255,255,255', 0.85);
        m.cam.shake(22);
        m.impact(c.x, c.y, 0.12);
        Au().play('shatter', 1.4); Au().play('mxstatic', 1.3);
      }
      if (t < 4.6) {
        const pull = span(k, 3.75, 4.35);
        d.lvl = Math.max(0.12, 0.7 - (t - 3.55) * 1.2);
        for (let i = d.shards.length - 1; i >= 0; i--) {
          const s = d.shards[i];
          if (t > 3.75) {
            const dx = d.cx - s.x, dy = d.cy - s.y, dist = Math.hypot(dx, dy) || 1, acc = 9000 * (0.3 + pull);
            s.vx += (dx / dist) * acc * dt; s.vy += (dy / dist) * acc * dt;
            s.vx *= 1 - 4 * dt; s.vy *= 1 - 4 * dt;
            if (dist < 14 + 30 * pull) { d.shards.splice(i, 1); d.core = Math.min(1.6, d.core + 0.015); continue; }
          } else { s.vx *= 1 - 3 * dt; s.vy *= 1 - 3 * dt; }
          s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt;
        }
        m.focus = { x: d.cx, y: d.cy, z: 1.4, k: 5 };
        return false;
      }
      // the last of him: the sign folds up and is gone
      if (kat(k, 4.6)) {
        d.shards.length = 0;
        d.gone = true;
        d.off = true;
        FX.ring(d.cx, d.cy, { r0: 10, r1: 360, life: 0.5, color: '255,255,255', w: 14 });
        puff(d.cx, d.cy, 30, 900);
        m.flash('255,255,255', 0.9);
        m.cam.shake(16);
        m.gradeT.dark = 0;
        Au().play('boom', 1); Au().play('chime', 0.6);
      }
      m.focus = { x: (f.x + d.cx) / 2, y: -120, z: 1.0, k: 3 };
      return t >= 5.4;
    },
  };
  /** jagged white cracks spreading out from his chest over the body */
  function makeCracks(o) {
    const J = o.pup.J, c = { x: (J.neck.x + J.hip.x) / 2, y: (J.neck.y + J.hip.y) / 2 }, out = [];
    const ends = [J.head, J.hF, J.hB, J.fF, J.fB, J.eF, J.kB];
    for (const e of ends) {
      const pts = [{ x: c.x, y: c.y }], n = 6;
      for (let i = 1; i <= n; i++) pts.push({ x: U.lerp(c.x, e.x, i / n) + U.rand(-5, 5), y: U.lerp(c.y, e.y, i / n) + U.rand(-5, 5) });
      out.push(pts);
    }
    return out;
  }
  function drawDeath(ctx, k) {
    const d = k.d, o = k.o, t = k.t;
    if (d.cracks && d.crack > 0 && !(o.kv && o.kv.hide)) {
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const pts of d.cracks) {
        const n = Math.max(1, Math.floor(pts.length * d.crack));
        for (const [col, w] of [[INK, 5.5], ['#ffffff', 2.8]]) {
          ctx.strokeStyle = col; ctx.lineWidth = w;
          ctx.beginPath();
          for (let i = 0; i <= n && i < pts.length; i++) (i ? ctx.lineTo(pts[i].x, pts[i].y) : ctx.moveTo(pts[i].x, pts[i].y));
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    if (d.shards && d.shards.length) {
      ctx.save();
      for (const s of d.shards) {
        const c = Math.cos(s.r), sn = Math.sin(s.r), pts = [[s.s, 0], [-s.s * 0.55, s.s * 0.4], [-s.s * 0.3, -s.s * 0.45]];
        ctx.beginPath();
        pts.forEach((q, i) => { const X = s.x + q[0] * c - q[1] * sn, Y = s.y + q[0] * sn + q[1] * c; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
        ctx.closePath();
        ctx.fillStyle = s.w ? '#ffffff' : '#0e0e12'; ctx.fill();
        ctx.strokeStyle = s.w ? INK : '#ffffff'; ctx.lineWidth = 1.4; ctx.stroke();
      }
      ctx.restore();
    }
    // the sign he leaves behind, hanging where his heart was, folding up as the pieces go in
    if (d.core > 0 && !d.gone && o.kv && o.kv.hide) {
      const pull = span(k, 3.75, 4.55);
      const w = (26 + 14 * Math.sin(t * 30)) * (1 - pull * 0.85) * Math.min(1.4, d.core);
      ctx.save();
      ctx.translate(d.cx + (Math.random() < 0.2 ? U.rand(-3, 3) : 0), d.cy);
      ctx.scale(1, 1 - 0.6 * pull);
      inf(ctx, 0, 0, w, 4 + 3 * (1 - pull), 0, '#ffffff', true, 1);
      ctx.restore();
    }
  }

  SL.Kills = SL.Kills || {};
  SL.Kills.mixup = { kill: KIT.kill, finale: KIT.finale };

  // =====================================================================
  // MIXUP, PLAYABLE: beat him at the end of THE MIXUP and he comes with you.
  // =====================================================================
  const mixOf = KIT.mixOf;
  function thinkP(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, inf2 = mixOf(f).inf > 0 ? 1.6 : 1;
    if (dist > 200 && dist < 560 && ai.ok(3) && o.state !== 'down' && o.state !== 'getup' && r < 0.3 * inf2) { ai.press('ab', 3); return true; }
    if (dist > 220 && dist < 700 && ai.ok(0) && r < 0.18 * inf2) { ai.press('ab', 0); return true; }
    if (c.dy < -90 && dist < 260 && ai.ok(4) && r < 0.4 * inf2) { ai.press('ab', 4); return true; }
    if ((o.state === 'block' || o.state === 'blockstun') && dist < 500 && ai.ok(2) && r < 0.35) { ai.press('ab', 2); return true; }
    return false;
  }
  function playDraw(ctx) {
    const f = this;
    if (f.def.mxPlay) drawHim(ctx, f, true); else SL.Fighter.prototype.draw.call(f, ctx);
    if (f.mxMarkT > 0 && !f.kv) mark(ctx, f.pup.J, f.m.t, Math.min(1, f.mxMarkT));
  }
  function ambientP(f, dt, m) {
    frames(f);
    m = m || f.m;
    if (!m) return;
    if (f.draw !== playDraw) f.draw = playDraw;
    tick(f, dt);
    const M = mixOf(f), C = KIT.pal(f);
    if (M.pop > 0) M.pop = Math.max(0, M.pop - dt * 3);
    if (M.lost > 0) M.lost -= dt;
    if (M.eT > 0) M.eT -= dt;
    if (M.inf > 0) {
      if (m.phase === 'fight') M.inf -= dt;
      if (M.inf <= 0) { M.inf = 0; KIT.mpuff(f, f.x, f.y - 60, 10, 260); }
    } else if (M.t > 0 && m.phase === 'fight') {
      M.t -= dt;
      if (M.t <= 0 && M.keys.length) { M.keys.length = 0; M.lost = 0.35; }
    }
    f.dmgMult = (M.inf > 0 ? 1.12 : 1) * (1 + 0.03 * M.keys.length);
    f.spdMult = M.inf > 0 ? 1.12 : 1;
    // the light coming off him
    if (f.hp > 0 && !f.kv && m.phase !== 'intro') {
      if (Math.random() < dt * (M.inf > 0 ? 22 : 8)) FX.add({ type: 'pixel', x: f.x + U.rand(-28, 28), y: f.y - U.rand(10, 130), vx: U.rand(-15, 15), vy: U.rand(-110, -50), life: U.rand(0.4, 0.8), size: U.rand(3, 6), fill: M.inf > 0 ? U.pick(KIT.INFCOL) : C.glow, add: false });
      if (Math.random() < dt * 2.5) FX.add({ type: 'pixel', x: f.x + U.rand(-24, 24), y: f.y - U.rand(20, 120), vx: 0, vy: 0, life: 0.12, size: U.rand(6, 12), fill: U.pick(C.pix), add: false });
    }
  }

  const MXP = {
    id: 'mixup',
    name: 'MIXUP',
    title: 'Anyone At All',
    kanji: '混',
    element: 'mix',
    elementRGB: '255,255,255',
    ghostColor: 'rgb(255,255,255)',
    ghostA: 0.6,
    trailRGB: '255,255,255',
    mxPlay: true,
    mxBody: true,
    MXC: KIT.MXC0,
    bio: 'Nobody had ever seen what he looks like when he isn\'t being someone else, and since somebody finally beat him at the end of THE MIXUP, neither has he. So he skips that part. He skips most parts: the step, the swing, the bit where you see it coming. What\'s left is the good frames, one straight after another. String enough of them together and he stops being anyone at all, and becomes everyone.',
    unlock: {
      hint: 'Beat MIXUP in the Grand Final of THE MIXUP (MISSIONS on the title menu).',
      tease: 'Whoever waits at the end of THE MIXUP could be anyone. Beat him, and he might just come with you...',
      when: (ev) => (ev.type === 'match' && !!ev.mix && ev.loser === 'mixup' && !!ev.you && ev.winner === ev.you) || !!(SL.Mixup && SL.Mixup.beaten()),
    },
    style: { color: '#0e0e12', colorBack: '#060608', glowRGB: '255,255,255', width: 6.2, rim: '#f2f2f2', rimW: 1.3, outline: 3 },
    colors: { main: '#232329', light: '#ffffff', dark: '#000000' },
    stats: { hp: 1240, speed: 545, jump: 1080, toughness: 0.88 },
    dash: { speed: 1450, dur: 0.17, cd: 0.45, air: 1 },
    ai: { range: [40, 150], abilityRate: 1.15, retreat: 0.08, dashRate: 1.6, counter: 0, aa: 4, think: thinkP },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.w1, portrait: K.portrait, victory: K.victory },
    combo, air, ultimate, K, decor,
    abilities: [AB.jumpcut, AB.quick, AB.smash, AB.splice, AB.eight],
    onDealHit(f, o, h, dmg, m) {
      if (h.mxEcho || !h.mxKey) return;
      landed(f, h);
      KIT.addMix(f, h.mxKey, m);
      KIT.chorus(f, o, m);
    },
    onHurt(f) {
      const M = mixOf(f);
      if (M.inf <= 0 && M.keys.length) { M.keys.length = 0; M.lost = 0.35; }
    },
    ambient: ambientP,
    dashFx: KIT.dashFx, dashTrail: KIT.dashTrail,
    jumpFx(f) { KIT.mpuff(f, f.x, f.y, 5, 160); },
    intro: KIT.intro,
    victory: KIT.victory,
  };
  SL.Roster = SL.Roster || [];
  SL.Roster.push(MXP);

  // ---------------- the record ----------------
  const BKEY = 'sl_mixup_beaten';
  SL.Mixup = {
    def: MX,
    play: MXP,
    death,
    install(m, mode) { if (mode === 'boss' || mode === 'twist') m.mixer = new Mixer(m, mode); },
    beaten() { try { return localStorage.getItem(BKEY) === '1'; } catch (e) { return false; } },
    markBeaten() { try { localStorage.setItem(BKEY, '1'); } catch (e) { /* private mode */ } },
    lookPool, drawNoise, inf, morph,
  };
})();
