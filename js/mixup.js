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
    return L.filter((d) => !d.boss && !d.noMix && d.id !== 'mixup');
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
          if (epic && Math.random() < dt * 6) { const L = f.def.mxPlay ? samples() : lookPool(); if (L.length) f.mxLook = Math.random() < 0.5 ? U.pick(L) : null; }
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

  // =====================================================================
  // MIXUP, PLAYABLE: beat him at the end of THE MIXUP and he comes with you.
  // He isn't random any more. Two things make him:
  // - THE MIX: land five DIFFERENT moves in one chain (the basic string counts once, the air attack
  //   once, each special once) and the ∞ over his head closes: INFINITE. Every cooldown comes back at
  //   once, and for a few seconds he hits harder and moves faster. Each new move in the chain also adds
  //   a little damage. Repeating a move adds nothing; getting hit, or a couple of seconds without
  //   landing anything, and the chain drops.
  // - SAMPLES: four of his specials are borrowed, always the same four. For the length of the move he
  //   IS that fighter (VOLT, CRYONYX, KARI, FLARIS), their body and their element, then he's himself.
  // =====================================================================
  const MIXN = 5, CHAIN_T = 2.4, INF_T = 4.5;
  const MXC0 = { face: '#ffffff', glow: '#ffffff', glowRGB: '255,255,255', haze: INK, fill: '#ffffff', ink: INK };
  const palP = (x) => (x && x.def && x.def.MXC) || MXC0;
  const SAMPLES = ['volt', 'cryonyx', 'kari', 'flaris'];
  const sample = (id) => SL.Roster.find((d) => d.id === id && !d.unlock) || SL.Roster.find((d) => d.id === id) || null;
  function samples() { return SAMPLES.map(sample).filter(Boolean); }
  const LOOKOK = { ability: true, ult: true, intro: true };

  // ---------------- the chain ----------------
  function mixOf(f) { return f.mxMix || (f.mxMix = { keys: [], t: 0, inf: 0, pop: 0, lost: 0 }); }
  function inChain(f, k) { const M = f.mxMix; return !!M && M.keys.indexOf(k) >= 0; }
  function addMix(f, k, m) {
    const M = mixOf(f);
    M.t = CHAIN_T;
    if (M.inf > 0 || !k || M.keys.indexOf(k) >= 0) return;
    M.keys.push(k);
    M.pop = 1;
    const J = f.pup.J;
    puff(J.head.x, J.head.y - 36 * J.s, 5, 200);
    Au().play('mxblip', 0.9, M.keys.length * 5);
    if (M.keys.length >= MIXN) infinite(f, m);
  }
  function infinite(f, m) {
    const M = mixOf(f), P = palP(f);
    M.inf = INF_T; M.keys.length = 0; M.t = 0; M.pop = 1.4;
    for (let i = 0; i < f.cds.length; i++) f.cds[i] = 0;
    const c = f.center();
    FX.ring(c.x, c.y, { r0: 20, r1: 240, life: 0.4, color: P.glowRGB, w: 12 });
    puff(c.x, c.y, 34, 820);
    fuzz(m, 0.35, 0.22);
    m.flash('255,255,255', 0.22);
    m.cam.shake(8);
    Au().play('mxstatic', 0.9); Au().play('chime', 0.8);
    say(f.x, f.y - 236, '∞ INFINITE', '#ffffff', 40);
  }

  // ---------------- borrowing a body for one move ----------------
  function wear(f, id) {
    const d = sample(id);
    if (!d) return;
    f.mxLook = d;
    f.mxSwap = 0.1;
    const c = f.center();
    puff(c.x, c.y, 10, 300, ['#ffffff', '#111114', d.colors.main]);
    Au().play('mxblip', 0.7, 9);
    say(f.x, f.y - 200, d.name, d.colors.light || '#ffffff', 22);
  }
  function unwear(f) {
    if (!f.mxLook) return;
    f.mxLook = null;
    f.mxSwap = 0.08;
    puff(f.x, f.y - 60, 6, 220);
  }
  const fin = (f, done) => { if (done) unwear(f); return done; };

  // ---------------- icons ----------------
  const ICONS2 = {
    bolt(ctx, s) {
      ctx.beginPath();
      ctx.moveTo(0.1 * s, -0.45 * s); ctx.lineTo(-0.26 * s, 0.06 * s); ctx.lineTo(-0.02 * s, 0.06 * s);
      ctx.lineTo(-0.12 * s, 0.45 * s); ctx.lineTo(0.28 * s, -0.08 * s); ctx.lineTo(0.03 * s, -0.08 * s);
      ctx.closePath(); ctx.fill();
    },
    flake(ctx, s) {
      ctx.lineWidth = 0.07 * s; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI, c = Math.cos(a), sn = Math.sin(a);
        ctx.beginPath(); ctx.moveTo(-c * 0.42 * s, -sn * 0.42 * s); ctx.lineTo(c * 0.42 * s, sn * 0.42 * s); ctx.stroke();
        for (const e of [-1, 1]) {
          const bx = e * c * 0.26 * s, by = e * sn * 0.26 * s;
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + e * Math.cos(a + 0.7) * 0.12 * s, by + e * Math.sin(a + 0.7) * 0.12 * s);
          ctx.moveTo(bx, by); ctx.lineTo(bx + e * Math.cos(a - 0.7) * 0.12 * s, by + e * Math.sin(a - 0.7) * 0.12 * s); ctx.stroke();
        }
      }
    },
    hook(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.setLineDash([0.06 * s, 0.05 * s]);
      ctx.beginPath(); ctx.moveTo(-0.42 * s, 0.32 * s); ctx.lineTo(0.08 * s, -0.08 * s); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(0.16 * s, -0.04 * s, 0.26 * s, -2.3, 0.6); ctx.arc(0.08 * s, 0.02 * s, 0.18 * s, 0.6, -2.3, true); ctx.closePath(); ctx.fill();
    },
    flame(ctx, s) {
      ctx.beginPath();
      ctx.moveTo(0, -0.46 * s);
      ctx.bezierCurveTo(0.34 * s, -0.1 * s, 0.34 * s, 0.4 * s, 0, 0.42 * s);
      ctx.bezierCurveTo(-0.34 * s, 0.4 * s, -0.34 * s, -0.02 * s, -0.08 * s, -0.16 * s);
      ctx.bezierCurveTo(-0.06 * s, 0.02 * s, 0.04 * s, 0.06 * s, 0.06 * s, -0.04 * s);
      ctx.closePath(); ctx.fill();
    },
  };

  // ---------------- his moves ----------------
  const BKp = (SL.BringerKit && SL.BringerKit.K) || {};
  const KP = { cock: BKp.cock || K.crouch, claw: BKp.claw || K.reach, reach: BKp.reach || K.reach, pull: BKp.pull || K.reach };
  const fresh = (id) => (f) => !inChain(f, id) || Math.random() < 0.3;
  /** a sickle on a chain, out from his hand to d.r */
  function drawChain(ctx, f, d) {
    if (!(d.r > 6) || f.state !== 'ability') return;
    const J = f.pup.J, hx = J.hF.x, hy = J.hF.y, tx = f.x + f.facing * (d.r + 14), ty = f.y - 78;
    const dx = tx - hx, dy = ty - hy, L = Math.hypot(dx, dy) || 1, n = Math.max(2, Math.floor(L / 12)), a = Math.atan2(dy, dx);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = '#a7b3c2'; ctx.lineWidth = 2.2;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      ctx.beginPath(); ctx.ellipse(hx + dx * u, hy + dy * u, i % 2 ? 4.6 : 3.2, i % 2 ? 2.4 : 3.2, a, 0, TAU); ctx.stroke();
    }
    ctx.translate(tx, ty); ctx.scale(f.facing, 1);
    ctx.beginPath(); ctx.arc(-6, 2, 20, -2.1, 0.7); ctx.arc(-12, 6, 15, 0.7, -2.1, true); ctx.closePath();
    ctx.fillStyle = '#e8eef4'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  const abilitiesP = [
    {
      id: 'jumpcut', name: 'Jump Cut', cd: 5,
      desc: 'His own move. A missing frame: he breaks into static, and the next thing you see he\'s behind you (up in the air too, if that\'s where you are), already swinging. The blow pops you up for whatever comes next.',
      icon: ICONS.cut,
      ai: { range: [150, 700], w: 1.0, cond: fresh('jumpcut') },
      start(f) { f.vx = 0; Au().play('mxstatic', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (t < 0.08) { f.pose(K.crouch, 22); f.vy = Math.min(f.vy, 0) * 0.5; return false; }
        if (!d.gone) {
          d.gone = true;
          puff(f.x, f.y - 60, 16, 420);
          f.pup.alpha = 0; f.passThrough = true; f.inv = Math.max(f.inv, 0.22); f.grav = 0;
        }
        if (t < 0.24) { f.vx = 0; f.vy = 0; return false; }
        if (!d.back) {
          d.back = true;
          const side = o.facing || 1;
          f.x = U.clamp(o.x - side * 74, 40, m.arena.width - 40);
          if (o.y < -40) { f.y = o.y; f.onGround = false; f.plat = null; f.vy = 0; f.grav = 0.15; } else { f.y = 0; f.onGround = true; f.plat = null; f.vy = 0; f.grav = 1; }
          f.face();
          f.pup.alpha = 1; f.passThrough = false;
          puff(f.x, f.y - 60, 14, 380);
          f.pup.flash = 0.06; f.mxSwap = 0.08;
          Au().play('teleport', 0.8);
        }
        if (f.at(0.28)) f.hitbox({ ox: 50, oy: -72, hw: 56, hh: 54, dmg: 26, kb: [300, -420], stun: 0.5, heavy: true, life: 0.08, element: 'mix', mxKey: 'jumpcut' });
        f.pose(t < 0.28 ? K.hookW : K.hook, 40);
        if (t > 0.4) f.grav = 1;
        return t > 0.52;
      },
      cancel(f) { f.pup.alpha = 1; f.passThrough = false; f.grav = 1; },
    },
    {
      id: 'circuit', name: 'Short Circuit', cd: 5.5, sample: 'volt',
      desc: 'A sample of VOLT. For a moment he IS Volt, crackling, and he goes through the gap like a power cut: a lightning punch that crosses half the stage, stops dead on whoever it hits, and leaves them shocked. Works in the air too.',
      icon: ICONS2.bolt,
      ai: { range: [110, 380], w: 1.1, cond: fresh('circuit') },
      start(f) { wear(f, 'volt'); f.vx = 0; Au().play('charge', 0.4); },
      update(f, t, dt, m) {
        const d = f.d;
        if (t < 0.1) {
          f.pose(KP.cock, 26); f.vx = 0; f.vy = Math.min(f.vy, 0) * 0.5; f.grav = 0;
          if (Math.random() < dt * 40) FX.add({ type: 'zap', x: f.x + U.rand(-20, 20), y: f.y - U.rand(20, 110), rot: Math.random() * 6.3, len: U.rand(12, 26), life: 0.08, size: 2.5, color: '255,226,80' });
          return false;
        }
        if (!d.go) {
          d.go = true;
          f.ghost(0.3);
          d.hb = f.hitbox({ ox: 36, oy: -70, hw: 52, hh: 50, life: 0.24, dmg: 28, kb: [420, -200], stun: 0.5, shock: 1.6, heavy: true, element: 'lightning', mxKey: 'circuit', onHit: () => { d.stop = true; } });
          Au().play('zap', 1); Au().play('dash', 0.7);
          m.cam.shake(4);
        }
        if (t < 0.32 && !d.stop) {
          f.vx = f.facing * 1750; f.vy = 0; f.grav = 0;
          if (Math.random() < dt * 70) FX.add({ type: 'zap', x: f.x - f.facing * U.rand(0, 70), y: f.y - U.rand(30, 110), rot: Math.random() * 6.3, len: U.rand(18, 36), life: 0.1, size: 3, color: '255,226,80' });
          f.pose(K.cross, 40);
          return false;
        }
        if (!d.end) {
          d.end = true;
          f.vx *= d.stop ? 0.05 : 0.2;
          if (d.hb) d.hb.dead = true;
          const p = f.rel(50, -70);
          FX.ring(p.x, p.y, { r0: 6, r1: 60, life: 0.2, color: '255,226,80', w: 4 });
        }
        f.grav = 1;
        f.pose(K.cross, 18);
        return fin(f, t > (d.stop ? 0.42 : 0.5));
      },
      cancel(f) { f.grav = 1; unwear(f); },
    },
    {
      id: 'coldopen', name: 'Cold Open', cd: 7.5, sample: 'cryonyx',
      desc: 'A sample of CRYONYX. For a moment he IS Cryonyx, and his open palm freezes you solid where you stand (or hang). The next blow shatters the ice and lands harder for it. Short reach.',
      icon: ICONS2.flake,
      ai: { range: [0, 125], w: 1.0, cond: fresh('coldopen') },
      start(f) { wear(f, 'cryonyx'); f.vx = 0; Au().play('ice', 0.5); },
      update(f, t, dt, m) {
        if (!f.onGround) { f.vy = Math.min(f.vy, 60); f.grav = 0.3; }
        if (t < 0.13) {
          f.pose(KP.cock, 24);
          if (Math.random() < dt * 30) { const J = f.pup.J; FX.frostMist(J.hF.x, J.hF.y, 1, 16); }
          return false;
        }
        if (f.at(0.13)) {
          f.hitbox({ ox: 58, oy: -72, hw: 48, hh: 56, life: 0.08, dmg: 18, stun: 0.4, freeze: 1.1, encase: 'ice', element: 'ice', mxKey: 'coldopen' });
          const p = f.rel(70, -72);
          FX.frostMist(p.x, p.y, 8, 40);
          FX.ring(p.x, p.y, { r0: 6, r1: 74, life: 0.22, color: '150,210,255', w: 5 });
          Au().play('freeze', 0.8);
        }
        f.pose(KP.claw, 40);
        if (t > 0.3) f.grav = 1;
        return fin(f, t > 0.42);
      },
      cancel(f) { f.grav = 1; unwear(f); },
    },
    {
      id: 'hook', name: 'Hook & Line', cd: 7, sample: 'kari',
      desc: 'A sample of KARI. For a moment he IS Kari and throws a sickle on a chain right across the stage. If it catches you it drags you back to him, and you\'re still reeling when you get there. A guard knocks it away.',
      icon: ICONS2.hook,
      ai: { range: [170, 450], w: 1.1, cond: (f, o) => o.state !== 'down' && o.state !== 'getup' && fresh('hook')(f) },
      start(f, m) {
        wear(f, 'kari'); f.vx = 0; Au().play('throw', 0.8);
        const d = f.d;
        d.r = 0;
        m.addEnt(new Prop((ctx) => drawChain(ctx, f, d), (p) => { if (f.d !== d || f.state !== 'ability') p.dead = true; }));
      },
      update(f, t, dt, m) {
        const d = f.d, REACH = 450;
        if (!f.onGround) { f.vy = Math.min(f.vy, 60); f.grav = 0.3; }
        if (t < 0.1) { f.pose(K.hookW, 26); return false; }
        if (!d.hb) {
          d.hb = f.hitbox({
            ox: 30, oy: -78, hw: 30, hh: 30, life: 0.6, dmg: 16, stun: 0.8, kb: [0, 0], element: 'chain', mxKey: 'hook', once: true, clash: false,
            onHit: (tg, res) => { d.back = true; if (res === 'hit' && tg.hp > 0 && tg.state !== 'frozen') { d.caught = tg; Au().play('clang', 0.7); } else Au().play('clang', 0.4); },
          });
          Au().play('whoosh', 0.6);
        }
        if (!d.back) {
          d.r = Math.min(REACH, d.r + 2500 * dt);
          if (d.r >= REACH) d.back = true;
        } else {
          d.r = Math.max(0, d.r - 2100 * dt);
          const tg = d.caught;
          if (tg) {
            if (tg.hp <= 0 || !(tg.state === 'hurt' || tg.state === 'launched')) d.caught = null;
            else {
              tg.x = U.clamp(f.x + f.facing * Math.max(66, d.r), 30, m.arena.width - 30);
              tg.vx = 0;
              if (!tg.onGround) tg.vy = Math.min(tg.vy, 40);
              if (tg.state === 'hurt') tg.st = Math.min(tg.st, 0.1);
            }
          }
        }
        if (d.hb) { d.hb.ox = d.r; if (d.back) d.hb.dead = true; }
        f.pose(d.back ? KP.pull : KP.reach, 30);
        if (d.back && d.r <= 0) {
          if (d.caught) { d.caught.vx = 0; d.caught = null; }
          f.grav = 1;
          return fin(f, true);
        }
        return false;
      },
      cancel(f) { f.grav = 1; if (f.d) f.d.caught = null; unwear(f); },
    },
    {
      id: 'encore', name: 'Encore', cd: 6.5, sample: 'flaris',
      desc: 'A sample of FLARIS. For a moment he IS Flaris and goes up in a column of fire: an uppercut that sets you burning and carries him into the air after you, ready for whatever he does next.',
      icon: ICONS2.flame,
      ai: { range: [0, 150], w: 1.0, cond: (f, o, dist, dy) => (dy < -60 || o.state === 'hurt' || o.state === 'frozen' || o.daze > 0) && fresh('encore')(f) },
      start(f) { wear(f, 'flaris'); f.vx = 0; Au().play('fire', 0.6); },
      update(f, t, dt, m) {
        const d = f.d;
        if (t < 0.1) { f.pose(K.upperW, 26); f.vx = 0; f.vy = Math.min(f.vy, 0) * 0.5; f.grav = 0.3; return false; }
        if (!d.up) {
          d.up = true;
          f.vy = -980; f.onGround = false; f.plat = null; f.grav = 0.8; f.vx = f.facing * 120;
          f.hitbox({ ox: 30, oy: -96, hw: 50, hh: 72, life: 0.16, dmg: 30, kb: [160, -980], launch: true, heavy: true, burn: 2.4, element: 'fire', mxKey: 'encore' });
          Au().play('fire', 1); Au().play('whoosh', 0.7);
          FX.ring(f.x, f.y - 8, { r0: 8, r1: 84, life: 0.3, color: '255,140,40', w: 5, flat: 0.35 });
        }
        if (t < 0.42 && Math.random() < dt * 50) FX.flame(f.x + U.rand(-14, 14), f.y - U.rand(10, 120), 0.9, f.vx * 0.2, 60);
        f.pose(K.upper, 30);
        if (t > 0.28) f.grav = 1;
        return fin(f, t > 0.48);
      },
      cancel(f) { f.grav = 1; unwear(f); },
    },
  ];

  // ---------------- ultimate: ALL OF US ----------------
  /** one of the people he borrows from, standing on their own for a moment (a puppet of their own) */
  class Figure {
    constructor(def, x, y, facing) {
      this.kind = 'fx'; this.layer = 'back'; this.mx = true; this.dead = false; this.t = 0;
      this.def = def; this.x = x; this.y = y; this.facing = facing; this.a = 0; this.k = 30;
      this.pose = (def.poses && def.poses.idle) || PO.idle;
      const p = (this.p = new SL.Puppet(def, 1));
      p.snap(this.pose); p.place(x, y, facing, y >= -1); p.resetRoot = true;
      SL.Puppet.prototype.update.call(p, 0);
    }
    update(dt) {
      this.t += dt;
      this.p.set(this.pose, this.k);
      this.p.place(this.x, this.y, this.facing, this.y >= -1);
      this.p.update(dt);
      this.p.glow = 0.6;
    }
    draw(ctx) {
      if (this.a <= 0.01) return;
      const J = this.p.J, w = (this.def.style && this.def.style.width) || 6;
      SL.drawSil(ctx, J, '#ffffff', w + 12, 0.3 * this.a, false);
      this.p.alpha = this.a;
      this.p.draw(ctx);
      if (Math.random() < 0.08) drawNoise(ctx, this.x - 30, this.y - 130, 60, 130, 0.25 * this.a);
    }
  }
  const ultimateP = {
    name: 'All of Us',
    kanji: '皆',
    desc: 'He comes apart into everyone he borrows from. KARI\'s chain catches the foe, CRYONYX freezes them in the air, VOLT goes straight through the ice, FLARIS sends what\'s left up in flames, and then all four fall back into him and the last blow is his: a full ∞.',
    icon: ICONS.inf,
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const D = U.sign(o.x - f.x) || f.facing;
      const d = (c.d = { D, lvl: 0, big: 0, figs: {}, chain: 0 });
      const X = (v) => U.clamp(v, 50, W - 50);
      const spots = { kari: [X(o.x - D * 280), 0], cryonyx: [X(o.x + D * 96), 0], volt: [X(o.x - D * 210), -30], flaris: [X(o.x - D * 30), 0] };
      for (const id of SAMPLES) {
        const def = sample(id);
        if (!def) continue;
        const g = m.addEnt(new Figure(def, f.x, f.y, D));
        g.from = { x: f.x, y: f.y }; g.to = { x: spots[id][0], y: spots[id][1] };
        g.facing = U.sign(o.x - g.to.x) || D;
        d.figs[id] = g;
      }
      m.addEnt(new Static(m, 99, 0, () => (m.cine === c ? d.lvl : -1)));
      m.addEnt(new Prop((ctx) => {
        const kg = d.figs.kari;
        if (kg && d.chain > 0) {
          const J = kg.p.J, cc = o.center();
          ctx.save(); ctx.lineCap = 'round';
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(J.hF.x, J.hF.y); ctx.lineTo(cc.x, cc.y); ctx.stroke();
          ctx.strokeStyle = '#a7b3c2'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(J.hF.x, J.hF.y); ctx.lineTo(cc.x, cc.y); ctx.stroke();
          ctx.restore();
        }
        if (d.big > 0.01) { const J = f.pup.J; inf(ctx, J.head.x, J.head.y - 30, 40 + 220 * d.big, 8 + 16 * d.big, 0, '#ffffff', true, Math.min(1, d.big * 1.5)); }
      }, (p) => { if (m.cine !== c) p.dead = true; }));
      m.gradeT.dark = 0.5;
      Au().play('mxstatic', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.D, G = d.figs;
      const at = (x) => c.t - dt < x && c.t >= x;
      const hitAt = (g, sfx) => { const cc = o.center(); const E = SL.Elements[g.def.element]; if (E && E.hit) E.hit(cc.x + U.rand(-12, 12), cc.y + U.rand(-20, 20), 1.2); say(g.x, g.y - 190, g.def.name, g.def.colors.light || '#fff', 24); Au().play('mxblip', 0.8, 10); m.ultHit(c, 14, { stop: 0.06, shake: 10, sfx }); o.pup.set(Math.random() < 0.5 ? PO.hurt : PO.hurt2, 40); };
      // the foe hangs where they were caught
      if (t < 1.45) o.y = U.damp(o.y, -40, 6, dt);
      // four of them step out of him
      for (const id in G) {
        const g = G[id];
        if (t < 0.5) {
          const k = U.ease.out(U.clamp(t / 0.45, 0, 1));
          g.x = U.lerp(g.from.x, g.to.x, k); g.y = U.lerp(g.from.y, g.to.y, k); g.a = k;
          if (Math.random() < dt * 20) puff(g.x, g.y - 60, 1, 120);
        }
      }
      if (t < 0.5) {
        d.lvl = t / 0.5 * 0.2;
        f.pose(K.spread, 12);
        o.pup.set(PO.hurt, 10);
        if (at(0.05)) { puff(f.x, f.y - 60, 24, 500); Au().play('mxblip', 1, 2); }
        m.focus = { x: (f.x + o.x) / 2, y: -150, z: 1.05, k: 4 };
        return false;
      }
      m.focus = { x: o.x - D * 40, y: -160, z: 1.2, k: 4 };
      d.lvl = 0.16 + 0.05 * Math.sin(t * 18);
      f.pose(K.reach, 10);
      // KARI: the chain
      if (G.kari) {
        const g = G.kari;
        if (t < 0.85) { g.pose = KP.reach; d.chain = t > 0.55 ? 1 : 0; }
        else { d.chain = 0; g.pose = KP.pull; }
        if (at(0.55)) { Au().play('throw', 0.9); }
        if (at(0.62)) { hitAt(g, 'punch'); Au().play('clang', 0.7); }
        if (t > 0.62 && t < 0.85) o.x = U.damp(o.x, U.clamp(g.x + D * 220, 60, m.arena.width - 60), 4, dt);
      }
      // CRYONYX: the cold hand
      if (G.cryonyx) {
        const g = G.cryonyx;
        g.facing = U.sign(o.x - g.x) || g.facing;
        g.pose = t > 0.82 && t < 1.2 ? KP.claw : (g.def.poses && g.def.poses.idle) || PO.idle;
        if (at(0.9)) { o.iced = true; FX.frostMist(o.x, o.y - 60, 14, 50); Au().play('freeze', 1); hitAt(g, 'hit'); }
      }
      // VOLT: straight through the ice
      if (G.volt) {
        const g = G.volt;
        if (t > 1.12 && t < 1.3) {
          const k = (t - 1.12) / 0.18;
          g.x = U.lerp(g.to.x, U.clamp(o.x + D * 220, 50, m.arena.width - 50), k); g.facing = D; g.pose = K.cross;
          if (Math.random() < dt * 80) FX.add({ type: 'zap', x: g.x - D * U.rand(0, 70), y: g.y - U.rand(30, 110), rot: Math.random() * 6.3, len: U.rand(18, 36), life: 0.1, size: 3, color: '255,226,80' });
        }
        if (at(1.12)) Au().play('zap', 1);
        if (at(1.2)) { o.iced = false; FX.iceBurst(o.x, o.y - 55, 16, 340); Au().play('shatter', 0.9); hitAt(g, 'heavy'); m.flash('255,240,180', 0.25); }
      }
      // FLARIS: up in flames
      if (G.flaris) {
        const g = G.flaris;
        if (t > 1.42 && t < 1.75) {
          g.facing = U.sign(o.x - g.x) || D; g.pose = K.upper;
          g.y = U.lerp(0, -190, U.ease.out((t - 1.42) / 0.33));
          o.y = U.damp(o.y, -230, 7, dt);
          if (Math.random() < dt * 60) FX.flame(g.x + U.rand(-14, 14), g.y - U.rand(10, 120), 0.9, 0, 60);
        } else if (t >= 1.75) o.y = U.damp(o.y, -230, 4, dt);
        if (at(1.45)) { Au().play('fire', 1); hitAt(g, 'heavy'); }
      }
      if (t < 1.85) return false;
      // ...and all four fall back into him, and the sign swells
      if (t < 2.6) {
        const k = U.ease.inOut(U.clamp((t - 1.85) / 0.55, 0, 1));
        for (const id in G) {
          const g = G[id];
          if (!g.back) { g.back = { x: g.x, y: g.y }; }
          g.x = U.lerp(g.back.x, f.x, k); g.y = U.lerp(g.back.y, f.y, k); g.a = 1 - k * 0.9;
          if (k >= 1 && !g.dead) { g.dead = true; puff(f.x, f.y - 60, 8, 300, ['#ffffff', '#111114', g.def.colors.main]); Au().play('mxblip', 0.7, 14); }
        }
        d.big = U.ease.out(U.clamp((t - 2.0) / 0.55, 0, 1));
        d.lvl = 0.18 + 0.2 * d.big;
        f.pose(K.spread, 14);
        o.pup.set(PO.hurt2, 20);
        m.focus = { x: (f.x + o.x) / 2, y: -190, z: 1.0, k: 4 };
        return false;
      }
      if (!d.go) {
        d.go = true; d.goT = t;
        for (const id in G) G[id].dead = true;
        d.big = 0; d.lvl = 0; o.iced = false;
        // one missing frame, and he's there
        f.x = U.clamp(o.x - D * 70, 50, m.arena.width - 50); f.y = Math.min(0, o.y + 10); f.facing = D;
        f.pup.snap(K.hook); f.pup.flash = 0.05;
        const cc = o.center();
        puff(cc.x, cc.y, 50, 1100);
        FX.ring(cc.x, cc.y, { r0: 20, r1: 340, life: 0.5, color: '255,255,255', w: 18 });
        m.flash('255,255,255', 0.9);
        m.impact(cc.x, cc.y, 0.16);
        m.gradeT.dark = 0;
        Au().play('boom', 1.2); Au().play('mxstatic', 1.2);
        m.ultFinish(c, 100, D * 900, -760);
      }
      f.pose(t - d.goT < 0.5 ? K.hook : K.idle, 8);
      m.focus = { x: (f.x + o.x) / 2, y: -140, z: 0.9, k: 3 };
      return t > d.goT + 0.8;
    },
  };

  // ---------------- the basic string (as himself) ----------------
  const tag = (k) => (A) => Object.assign({}, A, { hits: A.hits.map((h) => Object.assign({ mxKey: k }, h)) });
  const DMG = [15, 17, 21, 27];
  const comboP = combo.map(tag('combo')).map((A, i) => Object.assign(A, { hits: A.hits.map((h) => Object.assign({}, h, { dmg: DMG[i] || h.dmg })) }));
  const airP = tag('air')(air);
  airP.hits = airP.hits.map((h) => Object.assign({}, h, { dmg: 19 }));
  function thinkP(ai, f, o, c) {
    const r = Math.random(), dist = c.dist;
    // frozen solid: go straight through the ice
    if (o.state === 'frozen' && dist < 380 && ai.ok(1) && r < 0.6) { ai.press('ab', 1); return true; }
    if (o.state === 'frozen' && dist < 140 && ai.ok(4) && r < 0.5) { ai.press('ab', 4); return true; }
    if (dist > 200 && dist < 440 && ai.ok(3) && o.state !== 'down' && o.state !== 'getup' && r < 0.3) { ai.press('ab', 3); return true; }
    if (dist > 220 && dist < 700 && ai.ok(0) && r < 0.18) { ai.press('ab', 0); return true; }
    if (c.dy < -90 && dist < 160 && ai.ok(4) && r < 0.45) { ai.press('ab', 4); return true; }
    return false;
  }
  // ---------------- his face and his light, in his own colours (a skin can change them) ----------------
  const decorP = {
    hair(ctx, pup, J, alpha) {
      if (pup.flash > 0) return;
      const P = palP(pup), s = J.s, t = pup.t || 0;
      ctx.save();
      ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
      ctx.globalAlpha = alpha;
      ctx.beginPath(); ctx.arc(0, 0, SKH * s * 0.98, 0, TAU); ctx.clip();
      const w = 7.6 * s * (1 + 0.04 * Math.sin(t * 5)), lw = 1.7 * s;
      ctx.globalAlpha = alpha * 0.35;
      inf(ctx, 1.6 * s, 0.4 * s, w, lw * 2.6, 0, P.face, false);
      ctx.globalAlpha = alpha;
      inf(ctx, 1.6 * s, 0.4 * s, w, lw, 0, P.face, false);
      ctx.restore();
    },
  };
  const INFCOL = ['#ffe25a', '#8fd0ff', '#b8c4d4', '#ff8a3a'];
  function auraP(ctx, f, t) {
    const J = f.pup.J, P = palP(f), w = (f.def.style && f.def.style.width) || 6, M = mixOf(f);
    const flick = 0.7 + 0.3 * Math.sin(t * 23) * Math.sin(t * 7.3);
    SL.drawSil(ctx, J, P.haze, w + 18, 0.1, false);
    if (M.inf > 0) {
      // everyone he borrows from, all at once, in the light round him
      const col = INFCOL[Math.floor(t * 11) % INFCOL.length];
      SL.drawSil(ctx, J, col, w + 26, 0.22 * flick, false);
      SL.drawSil(ctx, J, P.glow, w + 12, 0.7 * flick, false);
      return;
    }
    SL.drawSil(ctx, J, P.glow, w + 20, (0.1 + 0.02 * M.keys.length) * flick, false);
    SL.drawSil(ctx, J, P.glow, w + 9, (0.45 + 0.05 * M.keys.length) * flick, false);
  }
  /** the ∞ over his head is the chain: it fills, loop by loop, with every new move */
  function infPart(ctx, w, a0, a1) {
    ctx.beginPath();
    const n = 64, i0 = Math.floor(a0 * n), i1 = Math.ceil(a1 * n);
    for (let i = i0; i <= i1; i++) {
      const a = (i / n) * TAU, s = Math.sin(a), c = Math.cos(a), d = 1 + s * s;
      const px = (w * c) / d, py = (w * s * c) / d;
      if (i > i0) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
  }
  function meter(ctx, f, t) {
    const M = mixOf(f), J = f.pup.J, s = J.s, P = palP(f);
    const x = J.head.x, y = J.head.y - 36 * s + Math.sin(t * 3) * 2;
    const k = M.keys.length / MIXN, inf2 = M.inf > 0;
    const pop = 1 + 0.25 * M.pop;
    const w = 12 * s * pop * (inf2 ? 1.15 + 0.08 * Math.sin(t * 14) : 1);
    ctx.save();
    ctx.translate(x + (M.lost > 0 ? U.rand(-3, 3) : 0), y);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (inf2) {
      ctx.globalAlpha = 0.3 + 0.15 * Math.sin(t * 9);
      ctx.fillStyle = P.glow;
      ctx.beginPath(); ctx.ellipse(0, 0, w * 1.9, w * 0.95, 0, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = P.ink; ctx.lineWidth = 6 * s; infPart(ctx, w, 0, 1); ctx.stroke();
    ctx.strokeStyle = 'rgba(128,128,136,0.7)'; ctx.lineWidth = 2.4 * s; infPart(ctx, w, 0, 1); ctx.stroke();
    const fill = inf2 ? 1 : k;
    if (fill > 0) {
      ctx.strokeStyle = inf2 ? INFCOL[Math.floor(t * 11) % INFCOL.length] : P.fill;
      ctx.lineWidth = (inf2 ? 3.4 : 2.8) * s;
      infPart(ctx, w, 0, fill); ctx.stroke();
      if (inf2) { ctx.strokeStyle = P.fill; ctx.lineWidth = 1.4 * s; infPart(ctx, w, 0, 1); ctx.stroke(); }
    }
    ctx.restore();
  }
  /** the cut between two bodies: a few torn strips of static across him */
  function tear(ctx, f, a) {
    const J = f.pup.J, x0 = Math.min(J.hF.x, J.hB.x, J.fF.x, J.fB.x, f.x - 20) - 14, x1 = Math.max(J.hF.x, J.hB.x, J.fF.x, J.fB.x, f.x + 20) + 14;
    const top = J.head.y - 14, bot = f.y + 2;
    for (let i = 0; i < 4; i++) {
      const y = U.lerp(top, bot, Math.random()), h = U.rand(5, 14), dx = U.rand(-10, 10);
      drawNoise(ctx, x0 + dx, y, x1 - x0, h, 0.75 * a);
    }
  }
  function playDraw(ctx) {
    const f = this, t = f.m.t, kv = f.kv, mine = !!f.def.mxPlay;
    if (kv && kv.hide) return;
    if (mine && f.hp > 0 && !kv) auraP(ctx, f, t);
    const look = !kv && f.mxLook;
    if (look) drawAs(ctx, f, look);
    else PROTO_DRAW.call(f, ctx);
    if (mine && !kv && f.mxSwap > 0) tear(ctx, f, Math.min(1, f.mxSwap / 0.08));
    if (mine && !kv && f.hp > 0 && f.m.phase !== 'intro') meter(ctx, f, t);
    if (f.mxMarkT > 0 && !kv) mark(ctx, f.pup.J, t, Math.min(1, f.mxMarkT));
  }
  function ambientP(f, dt, m) {
    m = m || f.m;
    if (!m) return;
    if (!f.pup.mxStepped) { stepped(f.pup); f.pup.mxStepped = true; }
    if (f.draw !== playDraw) f.draw = playDraw;
    const M = mixOf(f);
    if (M.pop > 0) M.pop = Math.max(0, M.pop - dt * 3);
    if (M.lost > 0) M.lost -= dt;
    if (f.mxSwap > 0) f.mxSwap -= dt;
    if (f.mxLook && !LOOKOK[f.state] && m.phase !== 'ko') f.mxLook = null;
    if (M.inf > 0) {
      M.inf -= dt;
      if (M.inf <= 0) { M.inf = 0; puff(f.x, f.y - 60, 10, 260); }
    } else if (M.t > 0) {
      M.t -= dt;
      if (M.t <= 0 && M.keys.length) { M.keys.length = 0; M.lost = 0.35; }
    }
    f.dmgMult = (M.inf > 0 ? 1.2 : 1) * (1 + 0.04 * M.keys.length);
    f.spdMult = M.inf > 0 ? 1.12 : 1;
    // the light coming off him
    if (f.hp > 0 && !f.kv && m.phase !== 'intro') {
      const P = palP(f);
      if (Math.random() < dt * (M.inf > 0 ? 22 : 8)) FX.add({ type: 'pixel', x: f.x + U.rand(-28, 28), y: f.y - U.rand(10, 130), vx: U.rand(-15, 15), vy: U.rand(-110, -50), life: U.rand(0.4, 0.8), size: U.rand(3, 6), fill: M.inf > 0 ? U.pick(INFCOL) : P.glow, add: false });
      if (Math.random() < dt * 2.5) FX.add({ type: 'pixel', x: f.x + U.rand(-24, 24), y: f.y - U.rand(20, 120), vx: 0, vy: 0, life: 0.12, size: U.rand(6, 12), fill: Math.random() < 0.5 ? '#ffffff' : '#0e0e12', add: false });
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
    MXC: MXC0,
    samples: SAMPLES,
    bio: 'Nobody had ever seen what he looks like when he isn\'t being someone else, and since somebody finally beat him at the end of THE MIXUP, neither has he. He still borrows: a bolt from Volt, a cold hand from Cryonyx, Kari\'s chain, Flaris\'s fire. But he only borrows for a second now, and every time he gives it back he\'s a little more himself. Mix it up enough in one go and he stops being anyone at all, and becomes everyone.',
    unlock: {
      hint: 'Beat MIXUP in the Grand Final of THE MIXUP (MISSIONS on the title menu).',
      tease: 'Whoever waits at the end of THE MIXUP could be anyone. Beat him, and he might just come with you...',
      when: (ev) => (ev.type === 'match' && !!ev.mix && ev.loser === 'mixup' && !!ev.you && ev.winner === ev.you) || !!(SL.Mixup && SL.Mixup.beaten()),
    },
    style: { color: '#0e0e12', colorBack: '#060608', glowRGB: '255,255,255', width: 6.2, rim: '#f2f2f2', rimW: 1.3, outline: 3 },
    colors: { main: '#232329', light: '#ffffff', dark: '#000000' },
    stats: { hp: 1420, speed: 530, jump: 1060, toughness: 0.86 },
    dash: { speed: 1450, dur: 0.17, cd: 0.45, air: 1 },
    ai: { range: [40, 150], abilityRate: 1.15, retreat: 0.08, dashRate: 1.6, counter: 3, think: thinkP },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.spread, portrait: K.portrait, victory: K.victory },
    combo: comboP, air: airP, abilities: abilitiesP, ultimate: ultimateP, K, decor: decorP,
    onDealHit(f, o, h, dmg, m) { addMix(f, h.mxKey || (h.basic ? (f.atkAir ? 'air' : 'combo') : null), m); },
    onHurt(f) {
      const M = mixOf(f);
      if (M.inf <= 0 && M.keys.length) { M.keys.length = 0; M.lost = 0.35; }
    },
    ambient: ambientP,
    dashFx(f) { f.ghost(0.16); puff(f.x, f.y - 60, 8, 260); },
    jumpFx(f) { puff(f.x, f.y, 5, 160); },
    intro(f, tmp, t) {
      // he tries on the four he borrows from, one after another, and then he's himself
      SL.copyPose(tmp, t < 1.05 ? K.hang : K.cutin);
      const m = f.m;
      if (!m || (m.phase === 'intro' && m.pt < (f.side ? 1.45 : 0.01))) return;
      if (t > 0.3 && t < 1.05) {
        const k = Math.floor((t - 0.3) / 0.15);
        if (k !== f.mxIK) {
          f.mxIK = k;
          f.mxLook = k < SAMPLES.length ? sample(SAMPLES[k]) : null;
          f.mxSwap = 0.06;
          Au().play('mxblip', 0.6, k * 3);
        }
      } else if (f.mxLook) f.mxLook = null;
      if (f.at(0.3)) { fuzz(m, 0.8, 0.4); Au().play('mxstatic', 0.7); }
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
