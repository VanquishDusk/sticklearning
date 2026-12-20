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

   Not a playable character (yet): he only exists at the end of THE MIXUP.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK || '#1c1b1f';
  const SKH = (SL.SK && SL.SK.head) || 10.5;
  const STEP = 1 / 11; // his frame rate: eleven drawings a second, like a film with frames missing
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };

  // ---------------- static: the noise that fills the world when he changes ----------------
  let NOISE = null;
  function noiseFrames() {
    if (NOISE) return NOISE;
    NOISE = [];
    for (let k = 0; k < 5; k++) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 144;
      const g = c.getContext('2d'), im = g.createImageData(256, 144), D = im.data;
      for (let i = 0; i < D.length; i += 4) {
        const v = Math.random() < 0.5 ? Math.random() * 80 : 150 + Math.random() * 105;
        D[i] = D[i + 1] = D[i + 2] = v; D[i + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      NOISE.push(c);
    }
    return NOISE;
  }
  /** a rectangle of TV static (screen space), with rolling bars and a tear or two */
  function drawNoise(ctx, x, y, w, h, a) {
    if (a <= 0.01) return;
    const N = noiseFrames(), fr = N[(Math.random() * N.length) | 0];
    ctx.save();
    ctx.globalAlpha = Math.min(1, a);
    ctx.imageSmoothingEnabled = false;
    const sx = Math.random() * 40, sy = Math.random() * 24;
    ctx.drawImage(fr, sx, sy, 216, 120, x, y, w, h);
    // rolling dark bands and bright tears
    ctx.globalAlpha = Math.min(1, a) * 0.5;
    ctx.fillStyle = '#000';
    const roll = (performance.now() / 6) % h;
    ctx.fillRect(x, y + roll, w, h * 0.08);
    ctx.fillRect(x, y + ((roll + h * 0.45) % h), w, h * 0.03);
    for (let i = 0; i < 3; i++) {
      if (Math.random() < 0.5) continue;
      ctx.fillStyle = Math.random() < 0.5 ? '#ffffff' : '#111';
      ctx.fillRect(x, y + Math.random() * h, w, 2 + Math.random() * 6);
    }
    ctx.restore();
  }
  /** static over the stage, under the fighters: lives in the 'back' layer. level(): an optional live level */
  class Static {
    // timed off the match clock, so it fades even while ents aren't being updated (the intro)
    constructor(m, dur, peak, level) { this.kind = 'fx'; this.layer = 'back'; this.mx = true; this.m = m; this.t0 = m.t; this.dur = dur; this.peak = peak; this.level = level || null; this.dead = false; }
    get t() { return this.m.t - this.t0; }
    update() { if (this.t >= this.dur || (this.level && this.level() < 0)) this.dead = true; }
    draw(ctx, m) {
      if (this.t >= this.dur) return;
      const k = this.t / this.dur;
      const a = this.level ? this.level() : this.peak * (k < 0.12 ? 1 : Math.max(0, 1 - (k - 0.12) / 0.88));
      if (a <= 0.01) return;
      ctx.save();
      m.cam.screen(ctx);
      drawNoise(ctx, 0, 0, 1280, 720, a);
      ctx.restore();
    }
  }
  function fuzz(m, dur, peak) { return m.addEnt(new Static(m, dur, peak)); }

  // ---------------- sounds ----------------
  const A = SL.Audio;
  if (A && A.SFX) {
    /** a burst of dead-channel hiss */
    A.SFX.mxstatic = function (t, v) {
      v = v || 1;
      A.noise(t, 0.5, { type: 'highpass', f0: 1400, gain: 0.3 * v, attack: 0.01 });
      A.noise(t, 0.32, { type: 'bandpass', f0: 3200, q: 0.6, gain: 0.22 * v });
      A.tone(t, 0.42, { type: 'square', f0: 58, gain: 0.05 * v, lp: 380 });
      for (let i = 0; i < 5; i++) A.noise(t + Math.random() * 0.3, 0.025, { type: 'highpass', f0: 5200, gain: 0.18 * v });
    };
    /** one frame of a changing channel (n: how far along, for the pitch) */
    A.SFX.mxblip = function (t, v, n) {
      v = v || 1;
      const f = 220 + (n || 0) * 26;
      A.tone(t, 0.05, { type: 'square', f0: f, f1: f * 1.3, gain: 0.04 * v, lp: 3200 });
      A.noise(t, 0.04, { type: 'highpass', f0: 3600, gain: 0.1 * v });
    };
  }

  // ---------------- the infinity sign ----------------
  function infPath(ctx, w) {
    ctx.beginPath();
    for (let i = 0; i <= 56; i++) {
      const a = (i / 56) * TAU, s = Math.sin(a), c = Math.cos(a), d = 1 + s * s;
      const px = (w * c) / d, py = (w * s * c) / d;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }
  /** an ∞ at (x, y), w wide each way, line lw. ink: an ink outline first */
  function inf(ctx, x, y, w, lw, rot, col, ink, alpha) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.globalAlpha *= alpha === undefined ? 1 : alpha;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (ink) { ctx.strokeStyle = INK; ctx.lineWidth = lw + 3.5; infPath(ctx, w); ctx.stroke(); }
    ctx.strokeStyle = col || '#ffffff'; ctx.lineWidth = lw; infPath(ctx, w); ctx.stroke();
    ctx.restore();
  }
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

  // ---------------- his own body ----------------
  const BK = (SL.BringerKit && SL.BringerKit.K) || {};
  const K = {
    // loose and wrong: the head tipped over, the arms just hanging
    idle: P(0.14, 0.42, 0.3, 0.25, -0.12, 0.3, 0.32, -0.28, -0.26, -0.16),
    jab: BK.jab || PO.idle, cross: BK.cross || PO.idle, hookW: BK.hookW || PO.idle, hook: BK.hook || PO.idle,
    upperW: BK.upperW || PO.idle, upper: BK.upper || PO.idle, kick: BK.kick || PO.idle,
    crouch: BK.crouch || PO.idle, air: BK.air || PO.idle, airW: BK.airW || PO.idle, airHam: BK.airHam || PO.idle,
    reach: P(0.1, 0.2, 1.62, 0.0, -0.3, 0.5, 0.5, -0.4, -0.4, -0.25),
    spread: P(0.0, -0.25, 1.75, 0.15, -1.7, 0.15, 0.3, -0.2, -0.3, -0.15),
    hang: P(0.35, 0.8, 0.15, 0.1, -0.05, 0.1, 0.12, -0.1, -0.1, -0.08),
    cutin: P(0.05, 0.5, 1.4, 1.9, -0.2, 0.4, 0.4, -0.35, -0.35, -0.2),
    portrait: P(0.1, 0.4, 0.35, 0.3, -0.1, 0.3, 0.15, -0.05, -0.15, -0.05),
    victory: P(0.0, 0.55, 2.9, 0.25, 0.2, 0.3, 0.15, -0.05, -0.15, -0.05),
  };

  /** a puff of static: black and white pixels */
  function puff(x, y, n, spd, cols) {
    for (let i = 0; i < (n || 10); i++) {
      const a = Math.random() * TAU, sp = U.rand(60, spd || 380);
      const c = cols ? cols[(Math.random() * cols.length) | 0] : Math.random() < 0.5 ? '#ffffff' : '#111114';
      FX.add({ type: 'pixel', x: x + U.rand(-10, 10), y: y + U.rand(-10, 10), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 3, life: U.rand(0.25, 0.55), size: U.rand(4, 9), fill: c, add: false });
    }
  }
  SL.Elements.mix = {
    rgb: '255,255,255', card: 'spark', sfx: 'hit',
    hit(x, y, p) { puff(x, y, Math.round(5 + 6 * p), 420); FX.ring(x, y, { r0: 6, r1: 40 + 30 * p, life: 0.16, color: '255,255,255', w: 4 }); },
    jump(x, y) { puff(x, y, 5, 160); },
    mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx, vy, life: 0.35, size: 6, fill: '#ffffff', add: false }); },
  };

  const ICONS = {
    cut(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.setLineDash([0.08 * s, 0.07 * s]);
      ctx.beginPath(); ctx.moveTo(-0.38 * s, 0.25 * s); ctx.quadraticCurveTo(0, -0.45 * s, 0.38 * s, 0.25 * s); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillRect(-0.42 * s, 0.18 * s, 0.14 * s, 0.14 * s);
      ctx.fillRect(0.28 * s, 0.18 * s, 0.14 * s, 0.14 * s);
    },
    mirror(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.moveTo(0, -0.4 * s); ctx.lineTo(0, 0.4 * s); ctx.stroke();
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.arc(d * 0.2 * s, -0.2 * s, 0.09 * s, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(d * 0.2 * s, -0.1 * s); ctx.lineTo(d * 0.2 * s, 0.15 * s); ctx.lineTo(d * 0.1 * s, 0.35 * s); ctx.moveTo(d * 0.2 * s, 0.15 * s); ctx.lineTo(d * 0.3 * s, 0.35 * s); ctx.stroke();
      }
    },
    noise(ctx, s) {
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i * 7 + j * 3) % 3) ctx.fillRect((-0.4 + i * 0.17) * s, (-0.4 + j * 0.17) * s, 0.13 * s, 0.13 * s);
    },
    inf(ctx, s) { ctx.lineWidth = 0.08 * s; infPath(ctx, 0.38 * s); ctx.stroke(); },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'jumpcut', name: 'Jump Cut', cd: 6,
      desc: 'A missing frame: he breaks into static, and the next thing you see he\'s already behind you, swinging.',
      icon: ICONS.cut,
      ai: { range: [160, 640], w: 1.0 },
      start(f) { Au().play('mxstatic', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (t < 0.1) { f.pose(K.crouch, 22); return false; }
        if (!d.gone) {
          d.gone = true;
          puff(f.x, f.y - 60, 16, 420);
          f.pup.alpha = 0; f.passThrough = true; f.inv = Math.max(f.inv, 0.25);
          fuzz(m, 0.3, 0.45);
        }
        if (t < 0.28) { f.vx = 0; f.vy = Math.min(f.vy, 0); return false; }
        if (!d.back) {
          d.back = true;
          const side = o.facing || 1;
          f.x = U.clamp(o.x - side * 78, 60, m.arena.width - 60);
          if (o.y < -40) { f.y = o.y; f.onGround = false; f.vy = -200; }
          f.face();
          f.pup.alpha = 1; f.passThrough = false;
          puff(f.x, f.y - 60, 14, 380);
          f.pup.flash = 0.06;
          Au().play('teleport', 0.8);
        }
        if (f.at(0.32)) f.hitbox({ ox: 52, oy: -72, hw: 56, hh: 52, dmg: 24, kb: [380, -340], stun: 0.45, heavy: true, life: 0.08 });
        f.pose(t < 0.32 ? K.hookW : K.hook, 40);
        return t > 0.62;
      },
      cancel(f) { f.pup.alpha = 1; f.passThrough = false; },
    },
    {
      id: 'mirror', name: 'Mirror', cd: 18,
      desc: 'He looks at you for a moment too long, a ring of static knocks you back, and he becomes you: your fighter, your moves.',
      icon: ICONS.mirror,
      ai: { range: [0, 900], w: 0.3 },
      start(f) { f.vx = 0; Au().play('charge', 0.6); },
      update(f, t, dt, m) {
        f.pose(K.spread, 14);
        if (t < 0.4) {
          if (Math.random() < dt * 40) { const a = Math.random() * TAU, r = U.rand(70, 130); FX.add({ type: 'pixel', x: f.x + Math.cos(a) * r, y: f.y - 60 + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, life: 0.3, size: 6, fill: Math.random() < 0.5 ? '#fff' : '#111', add: false }); }
          return false;
        }
        if (!f.d.done) {
          f.d.done = true;
          m.addHitbox({ owner: f, x: f.x, y: f.y - 60, hw: 130, hh: 100, life: 0.08, dmg: 12, kb: [460, -220], stun: 0.4, clash: false, element: 'mix' });
          FX.ring(f.x, f.y - 60, { r0: 20, r1: 180, life: 0.3, color: '255,255,255', w: 10 });
          f.mxForce = f.opp.def;
        }
        return t > 0.5;
      },
    },
    {
      id: 'whitenoise', name: 'White Noise', cd: 8,
      desc: 'Static floods out of him in a burst that hits all round him and leaves you seeing snow. Nothing knocks him out of it once it starts.',
      icon: ICONS.noise,
      ai: { range: [0, 170], w: 1.0 },
      start(f) { f.vx = 0; f.armor = 1; Au().play('charge', 0.5); },
      update(f, t, dt, m) {
        if (t < 0.22) {
          f.pose(K.crouch, 20);
          if (Math.random() < dt * 50) { const a = Math.random() * TAU, r = U.rand(80, 150); FX.add({ type: 'pixel', x: f.x + Math.cos(a) * r, y: f.y - 60 + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, life: 0.22, size: 6, fill: Math.random() < 0.5 ? '#fff' : '#111', add: false }); }
          return false;
        }
        if (f.at(0.22)) {
          const cx = f.x, cy = f.y - 60;
          m.addHitbox({ owner: f, x: cx, y: cy, hw: 150, hh: 112, life: 0.1, dmg: 22, kb: [540, -300], stun: 0.55, daze: 1.2, heavy: true, clash: false, element: 'mix' });
          puff(cx, cy, 40, 900);
          FX.ring(cx, cy, { r0: 20, r1: 210, life: 0.34, color: '255,255,255', w: 14 });
          fuzz(m, 0.5, 0.6);
          m.flash('255,255,255', 0.2);
          m.cam.shake(10);
          Au().play('mxstatic', 1); Au().play('boom', 0.5);
        }
        if (t > 0.4) f.armor = 0;
        f.pose(K.spread, 30);
        return t >= 0.6;
      },
      cancel(f) { f.armor = 0; },
    },
  ];

  // ---------------- ultimate: EVERYONE ----------------
  const STRIKES = [K.jab, K.kick, K.cross, K.upper, K.hook, K.kick, K.cross];
  const ultimate = {
    name: 'Everyone',
    kanji: '万象',
    desc: 'The world goes to static. He comes at the foe from every side, a different fighter every time, each one hitting with their own element, and then he\'s himself again and the last blow is his.',
    icon: ICONS.inf,
    start(c, m) {
      const f = c.f, o = c.o;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const pool = lookPool(f).filter((d) => d !== f.def);
      c.d = { n: 0, last: 0, dir: U.sign(o.x - f.x) || f.facing, list: U.shuffle(pool.slice()).slice(0, 7), lvl: 0, big: 0 };
      const d = c.d;
      m.addEnt(new Static(m, 99, 0, () => (m.cine === c ? d.lvl : -1)));
      m.addEnt(new Prop((ctx) => {
        if (d.big <= 0.01) return;
        const J = f.pup.J;
        inf(ctx, J.head.x, J.head.y - 20, 40 + 260 * d.big, 8 + 18 * d.big, 0, '#ffffff', true, Math.min(1, d.big * 1.5));
      }, (p) => { if (m.cine !== c) p.dead = true; }));
      m.gradeT.dark = 0.5;
      Au().play('mxstatic', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.dir;
      o.y = U.damp(o.y, -20, 6, dt);
      if (t < 0.4) {
        d.lvl = t / 0.4 * 0.5;
        f.pose(K.spread, 12);
        o.pup.set(PO.hurt, 10);
        m.focus = { x: (f.x + o.x) / 2, y: -140, z: 1.1, k: 5 };
        return false;
      }
      // from every side, as everyone
      if (t < 2.75) {
        d.lvl = 0.45 + 0.1 * Math.sin(t * 20);
        if (t - d.last >= 0.3 && d.n < d.list.length) {
          d.last = t;
          const who = d.list[d.n], side = d.n % 2 ? -1 : 1;
          d.n++;
          f.mxLook = who;
          f.x = U.clamp(o.x - side * D * 72, 60, m.arena.width - 60);
          f.facing = U.sign(o.x - f.x) || 1;
          f.pup.snap(STRIKES[d.n % STRIKES.length]);
          f.pup.flash = 0.04;
          const cc = o.center();
          const E = SL.Elements[who.element];
          if (E && E.hit) E.hit(cc.x + U.rand(-14, 14), cc.y + U.rand(-24, 20), 1.1);
          puff(f.x, f.y - 60, 8, 300);
          m.ultHit(c, 10, { stop: 0.05, shake: 9, sfx: d.n % 2 ? 'punch' : 'heavy' });
          say(f.x, f.y - 190, who.name, who.colors.light || '#fff', 24);
          Au().play('mxblip', 0.8, d.n * 3);
          o.pup.set(d.n % 2 ? PO.hurt : PO.hurt2, 40);
        }
        m.focus = { x: o.x, y: -130, z: 1.3, k: 6 };
        return false;
      }
      // himself again, and the sign over him swells
      if (t < 3.45) {
        if (f.mxLook) { f.mxLook = null; f.x = U.clamp(o.x - D * 110, 60, m.arena.width - 60); f.facing = D; puff(f.x, f.y - 60, 20, 400); Au().play('charge', 1); }
        d.big = U.ease.out(U.clamp((t - 2.75) / 0.6, 0, 1));
        d.lvl = 0.55 + 0.3 * d.big;
        f.pose(K.reach, 14);
        o.pup.set(PO.hurt2, 20);
        m.focus = { x: (f.x + o.x) / 2, y: -170, z: 1.0, k: 4 };
        return false;
      }
      if (!d.go) {
        d.go = true; d.goT = t;
        d.big = 0; d.lvl = 0;
        const cc = o.center();
        puff(cc.x, cc.y, 50, 1100);
        FX.ring(cc.x, cc.y, { r0: 20, r1: 340, life: 0.5, color: '255,255,255', w: 18 });
        m.flash('255,255,255', 0.9);
        m.impact(cc.x, cc.y, 0.16);
        m.gradeT.dark = 0;
        Au().play('boom', 1.2); Au().play('mxstatic', 1.2);
        m.ultFinish(c, 110, D * 900, -760);
      }
      f.pose(t - d.goT < 0.5 ? K.reach : K.idle, 8);
      m.focus = { x: (f.x + o.x) / 2, y: -120, z: 0.9, k: 3 };
      return t > d.goT + 0.9;
    },
  };

  // ---------------- basic combo ----------------
  const shed = (f, j) => { const J = f.pup.J; puff(J[j].x, J[j].y, 4, 200); };
  const combo = [
    { dur: 0.24, cancel: 0.11, lunge: 80, keys: [[0, K.idle], [0.06, K.jab, U.ease.out], [0.24, K.idle]], hits: [{ t: 0.05, life: 0.05, ox: 58, oy: -84, hw: 42, hh: 30, dmg: 14, kb: [120, -20], stun: 0.32 }], trail: 'handF', trailT: [0.02, 0.1], fx(f) { if (f.at(0.05)) shed(f, 'hF'); } },
    { dur: 0.27, cancel: 0.12, lunge: 80, keys: [[0, K.jab], [0.07, K.cross, U.ease.out], [0.27, K.idle]], hits: [{ t: 0.06, life: 0.05, ox: 62, oy: -84, hw: 44, hh: 32, dmg: 16, kb: [150, -30], stun: 0.34 }], trail: 'handB', trailT: [0.03, 0.11], fx(f) { if (f.at(0.06)) shed(f, 'hB'); } },
    { dur: 0.34, cancel: 0.16, lunge: 70, keys: [[0, K.idle], [0.1, K.kick, U.ease.out], [0.34, K.idle]], hits: [{ t: 0.09, life: 0.06, ox: 64, oy: -56, hw: 54, hh: 36, dmg: 19, kb: [220, -60], stun: 0.36 }], trail: 'footF', trailT: [0.04, 0.14], fx(f) { if (f.at(0.09)) shed(f, 'fF'); } },
    {
      dur: 0.56, cancel: 0.36, lunge: 60, keys: [[0, K.upperW], [0.13, K.upper, U.ease.out], [0.56, K.idle]],
      hits: [{ t: 0.13, life: 0.07, ox: 50, oy: -96, hw: 52, hh: 62, dmg: 25, kb: [260, -860], launch: true, heavy: true }],
      trail: 'handF', trailT: [0.06, 0.2],
      fx(f) { if (f.at(0.13)) { shed(f, 'hF'); f.m.cam.shake(6); Au().play('mxstatic', 0.4); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.28, grav: 0.55,
    keys: [[0, K.airW], [0.09, K.airHam, U.ease.out], [0.42, K.air]],
    hits: [{ t: 0.09, life: 0.12, ox: 44, oy: -30, hw: 52, hh: 50, dmg: 16, kb: [180, 620], stun: 0.4, heavy: true }],
    fx(f, t) { f.pup.trailOn = t > 0.05 && t < 0.2 ? 'handF' : null; if (f.at(0.09)) shed(f, 'hF'); },
  };
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist;
    if (dist > 220 && dist < 640 && ai.ok(0) && r < 0.4) { ai.press('ab', 0); return true; }
    if (dist < 150 && ai.ok(2) && r < 0.35) { ai.press('ab', 2); return true; }
    if (ai.ok(1) && f.hp / f.maxHp < 0.85 && r < 0.06) { ai.press('ab', 1); return true; }
    return false;
  }

  // ---------------- his face: the ∞ ----------------
  const decor = {
    hair(ctx, pup, J, alpha) {
      if (pup.flash > 0) return;
      const s = J.s, t = pup.t || 0;
      ctx.save();
      ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
      ctx.globalAlpha = alpha;
      ctx.beginPath(); ctx.arc(0, 0, SKH * s * 0.98, 0, TAU); ctx.clip();
      const w = 7.6 * s * (1 + 0.04 * Math.sin(t * 5)), lw = 1.7 * s;
      ctx.globalAlpha = alpha * 0.35;
      inf(ctx, 1.6 * s, 0.4 * s, w, lw * 2.6, 0, '#ffffff', false);
      ctx.globalAlpha = alpha;
      inf(ctx, 1.6 * s, 0.4 * s, w, lw, 0, '#ffffff', false);
      ctx.restore();
    },
  };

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
    noRoster: true,
    unlock: null,
    ending: null,
    bio: 'Nobody has ever seen what he looks like when he isn\'t being someone else. He waits at the end of the bracket for whoever came furthest, wearing the face of whoever they were meant to fight, and when the static clears he could be anyone at all.',
    style: { color: '#0e0e12', colorBack: '#060608', glowRGB: '255,255,255', width: 6.2, rim: '#f2f2f2', rimW: 1.3, outline: 3 },
    colors: { main: '#232329', light: '#ffffff', dark: '#000000' },
    stats: { hp: 1720, speed: 520, jump: 1060, toughness: 0.86 },
    dash: { speed: 1450, dur: 0.17, cd: 0.45, air: 1 },
    ai: { range: [40, 160], abilityRate: 1.1, retreat: 0.1, dashRate: 1.6, counter: 3, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.spread, portrait: K.portrait, victory: K.victory },
    combo, air, abilities, ultimate, K, decor,
    dashFx(f) { f.ghost(0.16); puff(f.x, f.y - 60, 8, 260); },
    jumpFx(f) { puff(f.x, f.y, 5, 160); },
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
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.6 ? K.idle : K.victory);
      tmp[1] += Math.sin(t * 2) * 0.2;
    },
  };

  // ---------------- looking like someone else (drawing only) ----------------
  const LOOK = new Map();
  function lookPup(def) {
    let p = LOOK.get(def);
    if (!p) { p = new SL.Puppet(def, 1); LOOK.set(def, p); }
    return p;
  }
  /** who he can look like: everyone you've met (so he never spoils a secret) */
  function lookPool() {
    const L = (SL.Unlocks && SL.Unlocks.available()) || SL.Roster;
    return L.filter((d) => !d.boss && !d.noMix);
  }
  const PROTO_DRAW = SL.Fighter.prototype.draw;
  /** draw f with def's body on f's skeleton */
  function drawAs(ctx, f, def) {
    const real = f.pup, lp = lookPup(def);
    lp.J = real.J; lp.t = real.t; lp.alpha = real.alpha; lp.flash = real.flash; lp.glow = real.glow; lp.eyeGlow = real.eyeGlow;
    lp.x = real.x; lp.y = real.y; lp.facing = real.facing; lp.trailOn = null;
    f.pup = lp;
    try { PROTO_DRAW.call(f, ctx); } finally { f.pup = real; }
  }
  /** the white light round him: an ink haze, then a flickering white rim */
  function aura(ctx, f, t) {
    const J = f.pup.J, w = (f.def.style && f.def.style.width) || 6;
    const flick = 0.7 + 0.3 * Math.sin(t * 23) * Math.sin(t * 7.3);
    SL.drawSil(ctx, J, INK, w + 18, 0.1, false);
    SL.drawSil(ctx, J, '#ffffff', w + 22, 0.16 * flick, false);
    SL.drawSil(ctx, J, '#ffffff', w + 10, 0.6 * flick, false);
  }
  function bossDraw(ctx) {
    const f = this, t = f.m.t, kv = f.kv;
    if (kv && kv.hide) return;
    if (f.hp > 0 && !kv) aura(ctx, f, t);
    const look = f.mxLook;
    if (look) drawAs(ctx, f, look);
    else PROTO_DRAW.call(f, ctx);
    if (!kv && f.hp > 0 && f.def !== MX && !look) mark(ctx, f.pup.J, t, 1);
  }
  function foeDraw(ctx) {
    PROTO_DRAW.call(this, ctx);
    if (this.mxMarkT > 0 && !this.kv) mark(ctx, this.pup.J, this.m.t, Math.min(1, this.mxMarkT));
  }
  /** his frame rate: the puppet only takes a new drawing every STEP seconds */
  function stepped(p) {
    p.update = function (dt) {
      if (!dt) { SL.Puppet.prototype.update.call(this, 0); return; }
      this.mxAcc = (this.mxAcc || 0) + dt;
      if (this.mxAcc < STEP) return;
      const d = this.mxAcc;
      this.mxAcc = 0;
      SL.Puppet.prototype.update.call(this, d);
    };
    return p;
  }

  // ---------------- becoming someone else (for real: their moves, their kit) ----------------
  function canMorph(f) {
    const m = f.m, o = f.opp;
    if (m.phase !== 'fight' || m.cine || m.lock || m.timeStop || m.kill) return false;
    if (f.hp <= 0 || !SL.FREESTATES[f.state] || f.state === 'block') return false;
    if (o && (o.state === 'ultVictim' || o.state === 'strung')) return false;
    return true;
  }
  function morph(f, def) {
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
    if (f.mixup) stepped(p);
    SL.Puppet.prototype.update.call(p, 0);
    f.pup = p;
    f.cds = def.abilities.map(() => 0.8);
    f.maxJumps = def.stats.jumps || 2;
    f.jumps = Math.min(f.jumps, f.maxJumps);
    f.hoverY = def.fly ? def.fly.y : 0;
    f.spdMult = 1; f.takeMult = 1; f.armor = 0; f.grav = 1; f.passThrough = false; f.decoy = null;
    f.ghosts = []; f.ghosting = 0; f.d = {}; f.ab = null; f.abI = -1; f.atk = null; f.buf = null; f.flipT = 0; f.spin = 0;
    f.dashCd = 0.2;
    f.inv = Math.max(f.inv, 0.2);
    f.mxLook = null;
    f.toFree();
    if (f.ctrl && f !== m.player) f.ctrl = new SL.AIController(f, f.mxLevel);
    // the change itself: the world goes to static for a moment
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
        stepped(f.pup);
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
      return SL.Unlocks.available().filter((d) => !d.workshop && !d.boss && !d.noMix && d !== you && d.id !== (you && you.id) && d !== orig);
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
        if (f.mxLook && f.state !== 'ult') f.mxLook = null;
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

  // ---------------- a generic ent for one-off visuals ----------------
  class Prop {
    constructor(draw, update, layer) { this.kind = 'fx'; this.layer = layer || 'front'; this.mx = true; this.t = 0; this.dead = false; this.drawFn = draw; this.updateFn = update; }
    update(dt, m) { this.t += dt; if (this.updateFn) this.updateFn(this, dt, m); }
    draw(ctx, m) { this.drawFn(ctx, this, m); }
  }
  /** a full copy of a skeleton (with the head frame, which decor needs) */
  function snapAll(J) {
    const o = SL.snapJ(J);
    o.up = { x: J.up.x, y: J.up.y }; o.fw = { x: J.fw.x, y: J.fw.y }; o.rot = J.rot || 0;
    return o;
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

  // ---------------- local kill helpers ----------------
  const kat = (k, t) => k.pt < t && k.t >= t;
  const span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1);
  function kfall(f, dt, m) {
    if (f.y < 0 || f.vy < 0) {
      f.vy += 2600 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx = U.damp(f.vx, 0, 1.5, dt);
      if (f.y >= 0) { f.y = 0; f.vy = 0; FX.dust(f.x, 0, 5); }
    } else { f.vx = U.damp(f.vx, 0, 8, dt); f.x += f.vx * dt; }
    f.x = U.clamp(f.x, 60, m.arena.width - 60);
    f.onGround = f.y >= 0;
  }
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

  // ---------------- his kill: you, erased ----------------
  function erase(epic) {
    const T0 = 0.45, T1 = epic ? 2.6 : 1.9, END = epic ? 3.6 : 2.7;
    return {
      update(k, dt, m) {
        const f = k.f, o = k.o, d = k.d, t = k.t;
        faceEach(k);
        kfall(f, dt, m);
        if (kat(k, 0.01)) { m.addEnt(new Static(m, 99, 0, () => (m.kill === k ? d.lvl || 0 : -1))); if (epic) m.gradeT.dark = 0.5; }
        if (t < T0) {
          f.pup.set(K.reach, 12);
          kfall(o, dt, m);
          o.pup.set(PO.hurt, 12);
          d.lvl = t / T0 * 0.4;
          m.focus = { x: (f.x + o.x) / 2, y: -110, z: 1.4, k: 5 };
          return false;
        }
        if (t < T1) {
          const sp = span(k, T0, T1);
          if (kat(k, T0)) Au().play('mxstatic', 1.1);
          f.pup.set(K.reach, 20);
          o.vx = 0; o.vy = 0; o.y = U.damp(o.y, -30, 3, dt); o.onGround = false;
          o.pup.set(Math.floor(t * 14) % 2 ? PO.hurt : PO.hurt2, 30);
          o.kv.slices = 2 + sp * 16;
          o.kv.sil = Math.random() < 0.5 ? '#ffffff' : INK;
          o.kv.silA = sp * (0.4 + Math.random() * 0.6);
          o.kv.shake = 1 + sp;
          d.lvl = 0.4 + 0.4 * sp;
          // pieces of them coming off and going into his hand
          const J = f.pup.J;
          for (const p of bodyPts(o, epic ? 3 : 2)) {
            const dx = J.hF.x - p.x, dy = J.hF.y - p.y;
            FX.add({ type: 'pixel', x: p.x, y: p.y, vx: dx * 2.2, vy: dy * 2.2, drag: 0.5, life: 0.45, size: U.rand(4, 8), fill: Math.random() < 0.6 ? o.def.colors.main : '#ffffff', add: false });
          }
          if (Math.random() < dt * 12) Au().play('mxblip', 0.5, Math.floor(sp * 20));
          if (epic && Math.random() < dt * 6) { const L = lookPool(); if (L.length) f.mxLook = Math.random() < 0.5 ? U.pick(L) : null; }
          m.cam.shake(2 + 4 * sp);
          m.focus = { x: (f.x + o.x) / 2, y: -120, z: 1.4 + 0.2 * sp, k: 5 };
          return false;
        }
        if (kat(k, T1)) {
          f.mxLook = null;
          o.kv.hide = true;
          const c = o.center();
          const cols = [o.def.colors.main, o.def.colors.light || '#fff', '#ffffff', '#111114'];
          puff(c.x, c.y, epic ? 70 : 45, epic ? 1100 : 800, cols);
          FX.ring(c.x, c.y, { r0: 10, r1: epic ? 320 : 200, life: 0.4, color: '255,255,255', w: 12 });
          m.flash('255,255,255', 0.8);
          m.cam.shake(16);
          d.lvl = 0.9;
          Au().play('shatter', 1.2); Au().play('mxstatic', 1.3);
        }
        d.lvl = Math.max(0, (d.lvl || 0) - dt * 1.2);
        f.pup.set(t < T1 + 0.5 ? K.reach : K.victory, 8);
        m.focus = { x: f.x, y: -120, z: 1.1, k: 3 };
        if (t > T1 + 0.4) m.gradeT.dark = 0;
        return t >= END;
      },
    };
  }
  SL.Kills = SL.Kills || {};
  SL.Kills.mixup = { kill: erase(false), finale: erase(true) };

  // ---------------- the record ----------------
  const BKEY = 'sl_mixup_beaten';
  SL.Mixup = {
    def: MX,
    death,
    install(m, mode) { if (mode === 'boss' || mode === 'twist') m.mixer = new Mixer(m, mode); },
    beaten() { try { return localStorage.getItem(BKEY) === '1'; } catch (e) { return false; } },
    markBeaten() { try { localStorage.setItem(BKEY, '1'); } catch (e) { /* private mode */ } },
    lookPool, drawNoise, inf, morph,
  };
})();
