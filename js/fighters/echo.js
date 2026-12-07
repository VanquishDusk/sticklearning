/* =====================================================================
   ECHO — The Living Song (sound)
   A mid-range sound controller. Every sound she makes leaves RESONANCE
   in the foe (pink rings round their head); Crescendo detonates it.
   She can counter anything with Echo Chamber, and leave a Reverb
   double behind that repeats every attack she makes a beat later.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const PINK = '255,95,176';
  const LITE = '255,190,222';
  const DELAY = 0.4; // how far behind Echo her Reverb double plays

  // ---------------- element ----------------
  SL.Elements.sound = {
    rgb: PINK, card: 'flake', sfx: 'sonic',
    hit(x, y, p) { FX.soundBurst(x, y, Math.round(4 + 3 * p), PINK, 0.7 + p * 0.2); Au().play('sonic', 0.5); },
    jump(x, y) { FX.soundBurst(x, y, 5, PINK, 0.6); },
    mote(x, y, vx, vy) { FX.add({ type: 'note', x, y, vx, vy, life: 0.45, size: 7, color: PINK, add: false }); },
  };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.08, -0.05, 0.7, 1.45, -0.2, 1.6, 0.35, -0.45, -0.3, -0.25),
    palm0: P(0.12, -0.05, 0.6, 2.0, 0.2, 1.8, 0.45, -0.6, -0.35, -0.3),
    palm1: P(0.35, -0.1, 1.57, 0.05, -0.5, 0.9, 0.72, -0.5, -0.55, -0.1),
    kick0: P(-0.2, 0, 0.8, 1.2, -0.8, 0.8, 1.2, -1.8, -0.1, -0.2),
    kick1: P(-0.5, 0.2, -0.3, 0.6, 1.2, 0.8, 2.0, -0.1, -0.15, -0.1),
    clap0: P(-0.15, -0.25, 2.4, 0.2, -2.0, 0.2, 0.4, -0.4, -0.4, -0.2),
    clap1: P(0.4, -0.1, 1.5, 0.1, 1.62, 0.1, 0.85, -0.7, -0.6, -0.1),
    airShout0: P(-0.2, -0.3, 2.2, 0.4, -1.6, 0.4, 1.2, -1.9, 0.3, -1.2),
    airShout: P(0.55, 0.45, 0.6, 0.5, -0.7, 0.5, 0.9, -1.4, 0.2, -0.9),
    phones: P(0.05, 0.15, 2.35, 2.05, 2.05, 2.25, 0.3, -0.3, -0.3, -0.2),
    counter: P(0.12, 0.35, 2.3, 2.05, 2.0, 2.25, 0.65, -1.0, -0.5, -0.55),
    inhale: P(-0.35, -0.5, 1.0, 1.2, 0.6, 1.4, 0.3, -0.3, -0.4, -0.2),
    scream: P(0.5, -0.35, -0.9, 0.3, -1.25, 0.3, 0.75, -0.4, -0.75, -0.2),
    wide: P(-0.1, -0.35, 2.5, 0.1, -2.5, 0.1, 0.35, -0.3, -0.35, -0.2),
    clapUp: P(-0.05, -0.45, 2.95, 0.0, 2.85, 0.15, 0.3, -0.3, -0.3, -0.2),
    step: P(0.1, 0, 1.2, 0.6, -1.0, 0.6, 0.9, -1.2, -0.6, -0.3),
    bob1: P(0.25, 0.3, 1.0, 1.6, -0.4, 1.6, 0.6, -0.9, -0.4, -0.5),
    bob2: P(-0.05, -0.3, 2.35, 2.05, 0.3, 1.4, 0.3, -0.3, -0.3, -0.2),
    victory: P(-0.05, -0.3, 3.0, 0.1, 2.05, 2.25, 0.2, -0.2, -0.45, -0.6),
    cutin: P(0.1, -0.2, 2.35, 2.05, -0.5, 1.0, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.05, 0.25, 2.35, 2.05, 2.05, 2.25, 0.55, -0.8, -0.45, -0.45),
    dash: P(0.85, -0.5, -1.0, 0.3, -1.3, 0.4, 1.05, -1.5, -0.8, -0.45),
    portrait: P(0.05, -0.05, 0.4, 2.1, 0.15, 2.3, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- FX helpers ----------------
  /** arcs flying out of the head (screams) or a hand */
  function waves(x, y, dir, n, spd, spread, life, size1) {
    for (let i = 0; i < n; i++) {
      const a = (dir > 0 ? 0 : Math.PI) + U.rand(-spread, spread);
      const sp = spd * U.rand(0.8, 1.2);
      FX.add({ type: 'arcwave', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: a, len: 1.2, size: 10, size1: size1 || 60, life: life || 0.35, color: Math.random() < 0.3 ? LITE : PINK, add: false });
    }
  }
  function notes(x, y, n, spd) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + U.rand(-1.2, 1.2), s = U.rand(0.4, 1) * (spd || 160);
      FX.add({ type: 'note', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 2, life: U.rand(0.5, 0.9), size: U.rand(6, 9), color: Math.random() < 0.5 ? PINK : LITE, add: false });
    }
  }
  function headOf(src) {
    if (src.pup) return { x: src.pup.J.head.x, y: src.pup.J.head.y };
    return { x: src.x + src.facing * 6, y: src.y - 94 };
  }

  // ---------------- the Reverb double ----------------
  // Echo keeps a short history of her own body; the double draws her body from DELAY seconds ago
  // at its own spot, and every attack she makes is queued to play again from there.
  function record(f) {
    const H = f.echoHist || (f.echoHist = []);
    H.push({ t: f.m.t, x: f.x, y: f.y, facing: f.facing, J: SL.snapJ(f.pup.J) });
    while (H.length > 50) H.shift();
  }
  class Reverb {
    constructor(f, m) {
      this.kind = 'echo';
      this.layer = 'back';
      this.f = f;
      this.x = f.x;
      this.y = f.y;
      this.facing = f.facing;
      this.t = 0;
      this.life = 6;
      this.q = [];
      this.dead = false;
      this.fxT = 0;
    }
    queue(fn) { this.q.push({ at: this.t + DELAY, fn }); }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp;
      if (o && Math.abs(o.x - this.x) > 6) this.facing = o.x > this.x ? 1 : -1;
      for (let i = this.q.length - 1; i >= 0; i--) {
        if (this.t >= this.q[i].at) {
          const e = this.q.splice(i, 1)[0];
          if (m.phase === 'fight') e.fn(this);
        }
      }
      if (this.fxT > 0) { this.fxT -= dt; wailFx(this, dt, m); }
      if (Math.random() < dt * 3) FX.add({ type: 'arcwave', x: this.x, y: this.y - 60, rot: Math.random() * TAU, len: 1.4, size: 30, size1: 70, life: 0.5, color: PINK, add: false, layer: 0, alpha: 0.5 });
      if (this.t > this.life || f.hp <= 0 || m.phase === 'ko' || m.phase === 'result') this.end();
    }
    end() {
      if (this.dead) return;
      this.dead = true;
      FX.soundBurst(this.x, this.y - 60, 8, PINK, 0.8);
      if (this.f.reverb === this) this.f.reverb = null;
    }
    /** the double's joints: Echo's body from DELAY ago, moved (and mirrored) to the double */
    joints(m) {
      const H = this.f.echoHist;
      if (!H || !H.length) return null;
      const want = m.t - DELAY;
      let e = H[0];
      for (const h of H) { if (h.t <= want) e = h; else break; }
      const mir = this.facing * e.facing;
      const J = { s: e.J.s, facing: this.facing };
      for (const n of SL.JN) {
        const j = e.J[n];
        J[n] = { x: this.x + (j.x - e.x) * mir, y: this.y + (j.y - e.y) };
      }
      return J;
    }
    draw(ctx, m) {
      const J = this.joints(m);
      if (!J) return;
      const fade = Math.min(1, this.t * 4, (this.life - this.t) * 2);
      const pulse = 0.5 + 0.08 * Math.sin(this.t * 10);
      SL.drawSil(ctx, J, '#1c1b1f', 8.6, pulse * fade * 0.6, false);
      SL.drawSil(ctx, J, 'rgb(' + LITE + ')', 6, pulse * fade * 1.4, false);
      drawPhones(ctx, J, fade * 0.8, false);
      ctx.globalAlpha = 1;
    }
  }
  /** run an attack now from Echo, and again a beat later from her double */
  function both(f, fn) {
    fn(f);
    if (f.reverb && !f.reverb.dead) f.reverb.queue(fn);
  }
  /** a hitbox that belongs to whoever (Echo or her double) is performing */
  function hb(f, src, o) {
    if (src === f) return f.hitbox(o);
    const h = Object.assign({ owner: f, attach: src, flip: true, life: 0.08, element: 'sound' }, o);
    if (h.kbDir === undefined || h.kbDir === 'facing') h.kbDir = src.facing;
    return f.m.addHitbox(f.empower(h));
  }
  /** a basic combo hit made by Echo is copied to the double */
  function copyHit(f, h, vis) {
    if (!f.reverb || f.reverb.dead) return;
    f.reverb.queue(function (src) {
      hb(f, src, Object.assign({ clash: false }, h));
      if (vis) vis(src);
      Au().play('swing', 0.5);
    });
  }

  // ---------------- icons ----------------
  const ICONS = {
    pulse(ctx, s) {
      ctx.lineWidth = 0.09 * s;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-0.35 * s, 0, (0.22 + i * 0.2) * s, -0.8, 0.8); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(-0.38 * s, 0, 0.1 * s, 0, TAU); ctx.fill();
    },
    wail(ctx, s) {
      ctx.beginPath(); ctx.arc(-0.25 * s, 0, 0.2 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.07 * s;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.02 * s, -0.08 * s); ctx.lineTo(0.48 * s, -0.36 * s); ctx.moveTo(-0.02 * s, 0.08 * s); ctx.lineTo(0.48 * s, 0.36 * s); ctx.stroke();
      for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(0, 0, (0.28 + i * 0.16) * s, -0.5, 0.5); ctx.stroke(); }
    },
    chamber(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      ctx.beginPath(); ctx.arc(0, 0.06 * s, 0.32 * s, Math.PI, 0); ctx.stroke();
      ctx.fillRect(-0.42 * s, -0.02 * s, 0.17 * s, 0.32 * s);
      ctx.fillRect(0.25 * s, -0.02 * s, 0.17 * s, 0.32 * s);
      ctx.beginPath(); ctx.moveTo(-0.1 * s, 0.42 * s); ctx.lineTo(0.1 * s, 0.22 * s); ctx.lineTo(0.1 * s, 0.42 * s); ctx.stroke();
    },
    reverb(ctx, s) {
      ctx.beginPath(); ctx.arc(-0.2 * s, -0.25 * s, 0.11 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.08 * s;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.2 * s, -0.12 * s); ctx.lineTo(-0.2 * s, 0.15 * s); ctx.lineTo(-0.34 * s, 0.42 * s); ctx.moveTo(-0.2 * s, 0.15 * s); ctx.lineTo(-0.06 * s, 0.42 * s); ctx.stroke();
      ctx.globalAlpha *= 0.45;
      ctx.beginPath(); ctx.arc(0.22 * s, -0.25 * s, 0.11 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0.22 * s, -0.12 * s); ctx.lineTo(0.22 * s, 0.15 * s); ctx.lineTo(0.08 * s, 0.42 * s); ctx.moveTo(0.22 * s, 0.15 * s); ctx.lineTo(0.36 * s, 0.42 * s); ctx.stroke();
      ctx.globalAlpha /= 0.45;
    },
    crescendo(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      ctx.beginPath(); ctx.moveTo(-0.45 * s, 0); ctx.lineTo(0.45 * s, -0.3 * s); ctx.moveTo(-0.45 * s, 0); ctx.lineTo(0.45 * s, 0.3 * s); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0.12 * s, 0.05 * s, 0.13 * s, 0.09 * s, -0.4, 0, TAU); ctx.fill();
    },
    encore(ctx, s) {
      ctx.beginPath(); ctx.ellipse(-0.12 * s, 0.25 * s, 0.17 * s, 0.12 * s, -0.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0.28 * s, 0.15 * s, 0.17 * s, 0.12 * s, -0.4, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.08 * s;
      ctx.beginPath(); ctx.moveTo(0.02 * s, 0.23 * s); ctx.lineTo(0.02 * s, -0.38 * s); ctx.lineTo(0.42 * s, -0.48 * s); ctx.lineTo(0.42 * s, 0.13 * s); ctx.stroke();
    },
  };

  // ---------------- projectiles / helpers ----------------
  /** Sonic Pulse: a fast ring of sound that passes through and leaves resonance */
  function pulse(f, src, i) {
    const air = src.pup ? !f.onGround : src.y < -2;
    const x = src.x + src.facing * 40, y = src.y - 72;
    const ang = air ? 0.35 : 0;
    f.proj({
      x, y, vx: src.facing * 900 * Math.cos(ang), vy: 900 * Math.sin(ang), r: 24, life: 1.2,
      dmg: 15, kb: [90, -40], stun: 0.3, res: 1, pierce: true, groundDie: true, element: 'sound', kbDir: src.facing,
      dir: src.facing, ang,
      render(ctx, p) {
        const a0 = p.dir > 0 ? p.ang : Math.PI - p.ang;
        const grow = 1 + Math.min(1, p.t * 2) * 0.6;
        ctx.save();
        ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          const r = (14 + k * 11) * grow, bx = p.x - Math.cos(a0) * 26, by = p.y - Math.sin(a0) * 26;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 8 - k * 1.5;
          ctx.beginPath(); ctx.arc(bx, by, r, a0 - 0.85, a0 + 0.85); ctx.stroke();
          ctx.strokeStyle = k === 1 ? 'rgb(' + LITE + ')' : 'rgb(' + PINK + ')';
          ctx.lineWidth = 5 - k * 1.2;
          ctx.beginPath(); ctx.arc(bx, by, r, a0 - 0.85, a0 + 0.85); ctx.stroke();
        }
        ctx.restore();
      },
      onUpdate(p) { if (Math.random() < 0.3) FX.add({ type: 'note', x: p.x, y: p.y + U.rand(-20, 20), vx: -p.vx * 0.1, vy: -40, life: 0.4, size: 5, color: PINK, add: false }); },
      onDie(p, m, why) { if (why !== 'expire') FX.soundBurst(p.x, p.y, 5, PINK, 0.6); },
    });
    FX.ring(x, y, { r0: 6, r1: 40, life: 0.18, color: PINK, w: 4 });
    Au().play('sonic', 0.7 + i * 0.1);
  }

  /** the scream's visuals, from Echo or the double */
  function wailFx(src, dt, m) {
    const h = headOf(src);
    if (Math.random() < 0.85) waves(h.x + src.facing * 12, h.y + 4, src.facing, 1, 900, 0.32, 0.32, 80);
    if (Math.random() < 0.4) FX.add({ type: 'line', x: h.x + src.facing * U.rand(40, 260), y: h.y + U.rand(-50, 60), rot: src.facing > 0 ? 0 : Math.PI, len: U.rand(40, 90), life: 0.12, size: 3, color: PINK, add: false });
    m.cam.shake(2.2);
  }

  const pulseKeys = [[0, K.palm0], [0.08, K.palm1, U.ease.out], [0.18, K.palm0], [0.26, K.palm1, U.ease.out], [0.38, K.palm1], [0.5, K.idle]];
  const crescKeys = [[0, K.idle], [0.18, K.wide, U.ease.out], [0.3, K.wide], [0.38, K.clapUp, U.ease.in2], [0.7, K.clapUp], [0.82, K.idle]];

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'pulse', name: 'Sonic Pulse', cd: 2.8,
      desc: 'Three quick palm-pushes fire rings of sound that pass through the foe. Each one leaves Resonance.',
      icon: ICONS.pulse,
      ai: { range: [150, 950], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 140 },
      start(f) {
        f.vx *= 0.3;
        if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.2; }
      },
      update(f, t, dt) {
        f.keys(pulseKeys, t);
        for (let i = 0; i < 3; i++) if (f.at(0.08 + i * 0.13)) both(f, (src) => pulse(f, src, i));
        if (t >= 0.5) { f.grav = 1; return true; }
      },
    },
    {
      id: 'wail', name: 'Banshee Wail', cd: 6.5,
      desc: 'Scream point-blank: a cone of sound that goes through guards, hits again and again and pushes the foe away.',
      icon: ICONS.wail,
      ai: { gb: true, range: [0, 300], w: 1.25, cond: (f, o, d, dy) => Math.abs(dy) < 160 },
      start(f) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.1; }
        Au().play('charge', 0.25);
      },
      update(f, t, dt, m) {
        if (t < 0.18) { f.pose(K.inhale, 30); return false; }
        if (f.at(0.18)) {
          both(f, (src) => {
            hb(f, src, { ox: 150, oy: -74, hw: 150, hh: 82, life: 0.75, multi: 0.12, dmg: 9, kb: [420, -60], stun: 0.26, res: 1, unblockable: true, clash: false });
            if (src !== f) src.fxT = 0.75;
            SL.Arenas.wave(m.as, src.x, 12, { len: 500 });
            Au().play('scream', 1);
          });
          m.speed(0.25, f.x, f.y - 90, 'rgb(' + PINK + ')');
        }
        f.pose(K.scream, 40);
        f.vx = -f.facing * 50;
        wailFx(f, dt, m);
        if (t >= 0.95) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'chamber', name: 'Echo Chamber', cd: 8,
      desc: 'Hold the headphones and listen. Projectiles are thrown back; any other hit is answered with a sonic boom.',
      icon: ICONS.chamber,
      ai: { stance: true, range: [0, 260], w: 0.35 },
      start(f) {
        f.vx = 0;
        f.d.open = true;
        Au().play('sonic', 0.6);
      },
      update(f, t, dt, m) {
        const d = f.d;
        if (d.cT === undefined) {
          f.pose(K.counter, 40);
          if (Math.random() < 0.6) FX.add({ type: 'arcwave', x: f.x, y: f.y - 60, rot: Math.random() * TAU, len: 1.6, size: 70, size1: 40, life: 0.2, color: PINK, add: false });
          if (t >= 0.62) { d.open = false; f.pose(K.idle, 20); }
          return t >= 0.85;
        }
        // countered: a short boom pose, then free
        const k = t - d.cT;
        f.pose(k < 0.08 ? K.counter : K.wide, 40);
        if (k >= 0.45) { f.grav = 1; return true; }
        return false;
      },
      onHitTaken(f, h, src, m, px, py) {
        const d = f.d;
        if (!d.open || d.cT !== undefined) return undefined;
        if (h.kind === 'proj') {
          if (h.homing || h.noReflect) {
            h.dead = true;
            FX.soundBurst(h.x, h.y, 8, PINK, 0.9);
          } else {
            // the sound turns it round: it's hers now
            h.owner = f;
            h.vx = -h.vx * 1.15;
            h.vy = -h.vy * 0.4;
            h.hit = new Map();
            if (h.dir !== undefined) h.dir = -h.dir;
            if (typeof h.kbDir === 'number') h.kbDir = -h.kbDir;
            h.x += U.sign(h.vx) * 24;
            FX.soundBurst(h.x, h.y, 8, PINK, 0.9);
            FX.ring(h.x, h.y, { r0: 10, r1: 80, life: 0.25, color: PINK, w: 5 });
          }
          FX.text(f.x, f.y - 160, 'REFLECT!', '#ffd1ea', 30);
          Au().play('sonic', 1.2);
          Au().play('block');
          m.hitstop = Math.max(m.hitstop, 0.06);
          return null;
        }
        // anything else: answered with a boom
        d.cT = f.st;
        d.open = false;
        f.inv = 0.55;
        f.face();
        f.hitbox({ ox: 0, oy: -60, hw: 135, hh: 95, life: 0.1, dmg: 48, kb: [560, -640], kbDir: 'away', launch: true, res: 2, unblockable: true, flip: false, clash: false });
        FX.soundBurst(f.x, f.y - 60, 16, PINK, 1.5);
        FX.ring(f.x, f.y - 60, { r0: 20, r1: 220, life: 0.35, color: PINK, w: 9 });
        FX.ring(f.x, f.y, { r0: 10, r1: 180, life: 0.35, color: '255,255,255', w: 5, flat: 0.25 });
        FX.text(f.x, f.y - 170, 'COUNTER!', '#ffd1ea', 38);
        SL.Arenas.wave(m.as, f.x, 22);
        m.flash('255,200,230', 0.35);
        m.hitstop = Math.max(m.hitstop, 0.12);
        m.cam.shake(12);
        m.cam.zoomPunch(0.06);
        Au().play('bass', 0.7);
        Au().play('sonic', 1.3);
        return null;
      },
      cancel(f) { f.d.open = false; },
    },
    {
      id: 'reverb', name: 'Reverb Double', cd: 13,
      desc: 'Leave an echo of herself on the spot for 6s. It repeats every attack she makes, a beat later.',
      icon: ICONS.reverb,
      ai: { setup: true, range: [0, 1500], w: 0.9, cond: (f) => !f.reverb || f.reverb.dead },
      start(f) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.2; }
      },
      update(f, t, dt, m) {
        f.pose(t < 0.2 ? K.phones : K.step, 30);
        if (f.at(0.2)) {
          if (f.reverb) f.reverb.end();
          f.reverb = m.addEnt(new Reverb(f, m));
          FX.soundBurst(f.x, f.y - 60, 12, PINK, 1.1);
          FX.ring(f.x, f.y, { r0: 10, r1: 140, life: 0.4, color: PINK, w: 6, flat: 0.25 });
          notes(f.x, f.y - 100, 6);
          Au().play('sonic', 1);
          Au().play('beat', 0.6);
          // she slips away from her double
          f.vx = -f.facing * 620;
          f.ghost(0.2);
        }
        if (t > 0.2) f.vx = U.damp(f.vx, 0, 6, dt);
        if (t >= 0.5) { f.grav = 1; return true; }
      },
    },
    {
      id: 'crescendo', name: 'Crescendo', cd: 8,
      desc: 'Clap overhead: all Resonance in the foe detonates at once. 3+ stacks leave them DAZED, 4+ launch.',
      icon: ICONS.crescendo,
      ai: { gb: true, range: [0, 1600], w: 2.2, cond: (f, o) => o.res >= 3 || (o.res >= 2 && o.resT < 1.2) },
      start(f) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.2; }
      },
      update(f, t, dt, m) {
        f.keys(crescKeys, t);
        const o = f.opp;
        if (f.at(0.38)) {
          const J = f.pup.J;
          FX.soundBurst((J.hF.x + J.hB.x) / 2, (J.hF.y + J.hB.y) / 2, 8, PINK, 0.9);
          Au().play('beat', 0.8);
          Au().play('sonic', 1.1);
          // rings close in on the foe
          const c = o.center();
          for (let i = 0; i < 3; i++) FX.ring(c.x, c.y, { r0: 230 - i * 50, r1: 20, life: 0.22 + i * 0.04, color: PINK, w: 5 });
        }
        if (f.at(0.55)) {
          const n = o.res, c = o.center();
          o.res = 0;
          const big = n >= 4;
          m.addHitbox({
            owner: f, x: c.x, y: c.y, hw: 50 + n * 6, hh: 70, life: 0.06, dmg: 16 + n * 19, element: 'sound', kbDir: 'away',
            kb: big ? [360, -820] : [240, -140], launch: big, heavy: n >= 3, daze: n >= 3 && !big ? 0.95 : 0, stun: 0.35, unblockable: true, clash: false,
          });
          FX.soundBurst(c.x, c.y, 6 + n * 4, PINK, 0.8 + n * 0.25);
          FX.ring(c.x, c.y, { r0: 10, r1: 60 + n * 40, life: 0.3, color: '255,255,255', w: 4 + n });
          if (n >= 3) {
            SL.Arenas.wave(m.as, c.x, 10 + n * 5);
            m.flash('255,200,230', 0.25);
            m.cam.shake(6 + n * 3);
            Au().play('bass', 0.4 + n * 0.12);
          }
          Au().play('sonic', 1.4);
        }
        if (t >= 0.82) { f.grav = 1; return true; }
      },
    },
  ];

  // ---------------- ultimate: Final Encore ----------------
  class EncoreStage {
    constructor(c, layer) {
      this.kind = 'fx';
      this.layer = layer;
      this.c = c;
      this.t = 0;
      this.dead = false;
      this.pulse = 0;
      this.bubble = 0;
    }
    update(dt) {
      this.t += dt;
      this.pulse = Math.max(0, this.pulse - dt * 3);
      if (this.t > 6) this.dead = true;
    }
    draw(ctx, m) {
      const c = this.c, f = c.f, o = c.o, d = c.d;
      if (this.layer === 'back') {
        // a wall of equalizer bars behind the fight, jumping on every beat
        const cx = (f.x + o.x) / 2, n = 26, w = 34, gap = 10;
        const amp = d.fin ? Math.max(0, 1 - (c.t - d.finT) * 1.5) : 1;
        for (let i = 0; i < n; i++) {
          const x = cx + (i - n / 2) * (w + gap);
          const hgt = (60 + 220 * Math.abs(Math.sin(i * 1.7 + this.t * 3)) * (0.35 + this.pulse) + (d.scream ? 160 * Math.abs(Math.sin(i * 0.9 + this.t * 18)) : 0)) * amp;
          if (hgt < 4) continue;
          ctx.fillStyle = INK;
          ctx.fillRect(x - 3, -hgt - 3, w + 6, hgt + 3);
          ctx.fillStyle = i % 2 ? 'rgb(' + PINK + ')' : 'rgb(' + LITE + ')';
          ctx.fillRect(x, -hgt, w, hgt);
        }
        return;
      }
      if (this.bubble > 0.01) {
        const cc = o.center(), r = (90 + this.pulse * 30) * this.bubble;
        ctx.globalAlpha = 0.18 * this.bubble;
        ctx.fillStyle = 'rgb(' + PINK + ')';
        ctx.beginPath(); ctx.arc(cc.x, cc.y, r, 0, TAU); ctx.fill();
        ctx.globalAlpha = this.bubble;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(cc.x, cc.y, r, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgb(' + PINK + ')';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cc.x, cc.y, r, 0, TAU); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  const ultimate = {
    name: 'Final Encore',
    kanji: '絶唱',
    desc: 'Trap the foe in a sound bubble, hit on every beat, then the loudest scream ever heard. Once per match.',
    icon: ICONS.encore,
    start(c, m) {
      const f = c.f;
      c.d = { beat: 0 };
      f.grav = 0;
      if (f.reverb) f.reverb.end();
      c.d.back = m.addEnt(new EncoreStage(c, 'back'));
      c.d.front = m.addEnt(new EncoreStage(c, 'front'));
      Au().play('beat', 0.8);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      // ---- headphones on: the music starts ----
      if (t < 0.6) {
        f.pose(K.phones, 16);
        m.focus = { x: f.x, y: f.y - 80, z: 1.4, k: 6 };
        m.gradeT.dark = 0.75;
        if (Math.random() < dt * 12) notes(f.x, f.y - 110, 1, 120);
        return false;
      }
      // ---- the bubble ----
      if (!d.grab) {
        d.grab = true;
        d.oy = o.y;
        o.setState('ultVictim', true);
        o.vx = o.vy = 0;
        FX.soundBurst(o.x, o.y - 60, 14, PINK, 1.2);
        Au().play('sonic', 1.2);
      }
      d.front.bubble = U.damp(d.front.bubble, d.fin ? 0 : 1, 8, dt);
      if (t < 2.3) {
        // four beats; she nods along, every beat slams the bubble
        const k = U.clamp((t - 0.6) / 0.5, 0, 1);
        o.y = U.lerp(d.oy, Math.min(d.oy, 0) - 150, U.ease.out(k));
        o.onGround = false;
        o.x = U.clamp(o.x, 160, W - 160);
        const b = Math.floor((t - 0.7) / 0.4);
        if (t >= 0.7 && b !== d.beat - 1 && b < 4) {
          d.beat = b + 1;
          f.pup.snap(b % 2 ? K.bob2 : K.bob1);
          m.ultHit(c, 15, { stop: 0.04, shake: 10, sfx: 'beat' });
          Au().play('beat', 1.3);
          d.back.pulse = 1;
          d.front.pulse = 1;
          const cc = o.center();
          FX.soundBurst(cc.x, cc.y, 10, PINK, 1.1);
          FX.ring(cc.x, cc.y, { r0: 40, r1: 200, life: 0.3, color: '255,255,255', w: 6 });
          SL.Arenas.wave(m.as, o.x, 26, { len: 900 });
          m.cam.zoomPunch(0.05);
          o.pup.set(SL.copyPose(o._tmp2, b % 2 ? PO.hurt : PO.hurt2), 40);
        }
        f.pose(d.beat % 2 ? K.bob1 : K.bob2, 10);
        m.focus = { x: (f.x + o.x) / 2, y: -200, z: 0.95, k: 5 };
        return false;
      }
      // ---- the breath ----
      if (t < 2.85) {
        if (!d.breath) { d.breath = true; Au().play('charge', 0.5); m.slow(0.7, 0.3); }
        f.pose(K.inhale, 10);
        m.gradeT.dark = 0.9;
        m.focus = { x: f.x + dir * 40, y: f.y - 90, z: 1.55, k: 7 };
        for (let i = 0; i < 2; i++) {
          const a = Math.random() * TAU, r = U.rand(120, 200), h = f.pup.J.head;
          FX.add({ type: 'line', x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r, rot: a + Math.PI, len: 50, vx: -Math.cos(a) * 300, vy: -Math.sin(a) * 300, life: 0.2, size: 3, color: LITE, add: false });
        }
        return false;
      }
      // ---- THE SCREAM ----
      if (!d.scream) {
        d.scream = true;
        d.sT = t;
        d.last = t;
        f.facing = dir;
        Au().play('scream', 1.6);
        Au().play('bass', 1);
        m.flash('255,220,240', 0.6);
        m.speed(0.8, f.x, f.y - 90, 'rgb(' + PINK + ')');
      }
      if (t < d.sT + 0.85) {
        f.pose(K.scream, 40);
        const h = f.pup.J.head;
        for (let i = 0; i < 3; i++) waves(h.x + dir * 14, h.y + 4, dir, 1, 1300, 0.28, 0.4, 150);
        if (Math.random() < 0.7) FX.add({ type: 'line', x: h.x + dir * U.rand(60, 700), y: h.y + U.rand(-90, 90), rot: dir > 0 ? 0 : Math.PI, len: U.rand(80, 160), life: 0.12, size: 4, color: PINK, add: false });
        if (t - d.last >= 0.1) { d.last = t; m.ultHit(c, 8, { stop: 0.015, shake: 8, sfx: 'sonic' }); }
        o.x = U.clamp(o.x + dir * 320 * dt, 120, W - 120);
        o.pup.set(PO.launched, 20);
        SL.Arenas.wave(m.as, f.x, 46, { len: 1200, speed: 22 });
        m.cam.shake(9);
        m.focus = { x: (f.x + o.x) / 2, y: -230, z: 0.85, k: 5 };
        return false;
      }
      if (!d.fin) {
        d.fin = true;
        d.finT = t;
        m.ultFinish(c, 135, dir * 950, -720);
        m.impact(o.x, o.y - 60, 0.14);
        m.flash('255,255,255', 0.9);
        FX.soundBurst(o.x, o.y - 60, 30, PINK, 2);
        FX.ring(o.x, o.y - 60, { r0: 20, r1: 420, life: 0.55, color: PINK, w: 12 });
        FX.ring(o.x, o.y - 60, { r0: 10, r1: 260, life: 0.4, color: '255,255,255', w: 7 });
        SL.Arenas.wave(m.as, o.x, 70, { len: 1500, speed: 18, decay: 1.6 });
        m.cam.shake(30);
        m.cam.zoomPunch(0.1);
        m.gradeT.dark = 0;
        Au().play('boom', 1.1);
        Au().play('bass', 1.3);
      }
      // headphones down, a little bow
      f.pose(t < d.finT + 0.4 ? K.scream : K.victory, 6);
      if (Math.random() < dt * 8) notes(f.x, f.y - 120, 1, 100);
      m.focus = { x: (f.x + o.x) / 2, y: -230, z: 0.8, k: 4 };
      return t > d.finT + 1.1;
    },
  };

  // ---------------- basic combo ----------------
  const visPalm = (src) => { const h = headOf(src); waves(src.x + src.facing * 50, h.y + 24, src.facing, 2, 260, 0.2, 0.25, 40); };
  const visKick = (src) => FX.slash(src.x + src.facing * 30, src.y - 64, { r: 54, a0: 2.2, a1: -0.6, dir: src.facing, color: PINK, w: 12, life: 0.2 });
  const visClap = (src) => {
    const x = src.x + src.facing * 64, y = src.y - 72;
    waves(x, y, src.facing, 6, 700, 0.5, 0.35, 90);
    FX.ring(x, y, { r0: 10, r1: 90, life: 0.25, color: PINK, w: 6 });
    notes(x, y - 20, 3);
    Au().play('beat', 0.8);
    Au().play('sonic', 0.8);
  };
  const visShout = (src) => {
    const h = headOf(src);
    for (let i = 0; i < 4; i++) {
      const a = (src.facing > 0 ? 0.9 : Math.PI - 0.9) + U.rand(-0.3, 0.3);
      FX.add({ type: 'arcwave', x: h.x, y: h.y + 10, vx: Math.cos(a) * 700, vy: Math.sin(a) * 700, rot: a, len: 1.2, size: 10, size1: 60, life: 0.3, color: PINK, add: false });
    }
  };
  const combo = [
    {
      dur: 0.22, cancel: 0.11, lunge: 160, trail: 'handF', trailT: [0.02, 0.12],
      keys: [[0, K.palm0], [0.06, K.palm1, U.ease.out], [0.13, K.palm1], [0.22, K.idle]],
      hits: [{ t: 0.06, life: 0.06, ox: 44, oy: -72, hw: 30, hh: 20, dmg: 23, kb: [150, -30], stun: 0.3 }],
      fx(f) { if (f.at(0.06)) { visPalm(f); copyHit(f, this.hits[0], visPalm); } },
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 200, trail: 'footF', trailT: [0.05, 0.18],
      keys: [[0, K.kick0], [0.1, K.kick1, U.ease.out], [0.2, K.kick1], [0.3, K.idle]],
      hits: [{ t: 0.1, life: 0.07, ox: 46, oy: -62, hw: 38, hh: 30, dmg: 27, kb: [200, -60], stun: 0.34, res: 1 }],
      fx(f) { if (f.at(0.1)) { visKick(f); copyHit(f, this.hits[0], visKick); } },
    },
    {
      dur: 0.5, cancel: 0.32, lunge: 120, trail: 'hands', trailT: [0.05, 0.2],
      keys: [[0, K.clap0], [0.12, K.clap0], [0.15, K.clap1, U.ease.in2], [0.36, K.clap1], [0.5, K.idle]],
      hits: [{ t: 0.15, life: 0.08, ox: 72, oy: -70, hw: 62, hh: 50, dmg: 42, kb: [640, -260], heavy: true, res: 1 }],
      fx(f, t, dt) {
        if (f.at(0.15)) {
          visClap(f);
          copyHit(f, this.hits[0], visClap);
          SL.Arenas.wave(f.m.as, f.x + f.facing * 60, 10, { len: 400 });
          f.m.cam.shake(5);
        }
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.4,
    keys: [[0, K.airShout0], [0.1, K.airShout, U.ease.out], [0.42, K.airShout]],
    hits: [{ t: 0.1, life: 0.14, ox: 46, oy: 10, hw: 52, hh: 56, dmg: 26, kb: [260, 260], stun: 0.34, res: 1 }],
    fx(f, t) {
      if (f.at(0.1)) { visShout(f); copyHit(f, this.hits[0], visShout); Au().play('sonic', 0.7); }
      if (t > 0.1 && t < 0.24) visShout(f);
    },
  };

  const introKeys = [[0, K.phones], [0.6, K.phones], [0.8, K.bob1, U.ease.out], [1.0, K.bob2], [1.2, K.cutin, U.ease.out], [1.45, K.idle]];

  /** black over-ear headphones: a band over the top of the head and a cup over the ear */
  function drawPhones(ctx, J, alpha, flash) {
    const s = J.s, hx = J.head.x, hy = J.head.y;
    const up = Math.atan2(J.head.y - J.neck.y, J.head.x - J.neck.x);
    const fx = J.facing || 1;
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4 * s;
    ctx.beginPath(); ctx.arc(hx, hy, 12.6 * s, up - 1.25, up + 1.25); ctx.stroke();
    // the cup sits a little behind the centre of the head
    const ux = Math.cos(up), uy = Math.sin(up), bx = -uy * fx, by = ux * fx; // bx,by: forward
    const cx = hx - bx * 4.2 * s - ux * 1 * s, cy = hy - by * 4.2 * s - uy * 1 * s;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(up + Math.PI / 2);
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.ellipse(0, 0, 4.4 * s, 7 * s, 0, 0, TAU); ctx.fill();
    // a thin pink rim on the back of the cup
    ctx.strokeStyle = flash ? '#ffffff' : '#ff5fb0';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); ctx.ellipse(0, 0, 4.4 * s, 7 * s, 0, fx > 0 ? Math.PI * 0.6 : -Math.PI * 0.4, fx > 0 ? Math.PI * 1.4 : Math.PI * 0.4); ctx.stroke();
    ctx.restore();
  }

  // ---------------- definition ----------------
  // ---------------- CPU game plan: build the resonance, set it all off, then play the dazed foe like an instrument ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // full of resonance: set it all off at once
    if (ai.ok(4) && (o.res >= 3 || (o.res >= 2 && o.resT < 1.2)) && r < 0.85) { ai.press('ab', 4); return true; }
    // the echo double first: every attack after it lands twice
    if (ai.ok(3) && dist < 450 && (!f.reverb || f.reverb.dead) && r < 0.3) { ai.press('ab', 3); return true; }
    // a guard up close, or someone rushing her: the scream goes straight through it and blows them back out
    const rushing = dist < 200 && U.sign(o.vx) === -c.dir && Math.abs(o.vx) > 200;
    if ((guarding || rushing) && dist < 280 && Math.abs(dy) < 160 && ai.ok(1) && r < 0.65) { ai.press('ab', 1); return true; }
    // crowded with nothing ready: slip back out to where the rings work
    if (dist < 130 && !o.isHit() && !ai.ok(1) && f.dashCd <= 0 && r < 0.35) { ai.mx = -c.dir; ai.moveT = 0.3; ai.press('dash'); return true; }
    // build it up from range: rings of sound that pass through them
    if (dist > 150 && dist < 900 && Math.abs(dy) < 140 && o.res < 3 && ai.ok(0) && r < 0.5) { ai.press('ab', 0); return true; }
    return false;
  }

  const ECHO = {
    id: 'echo',
    name: 'ECHO',
    title: 'The Living Song',
    kanji: '響',
    element: 'sound',
    elementRGB: PINK,
    ghostColor: 'rgb(255,150,200)',
    trailRGB: PINK,
    bio: 'Born hearing everything: every heartbeat, every footstep three streets away. The headphones keep the noise out. Take them off and she gives it all back at once.',
    style: { color: '#f064a8', colorBack: '#cf4689', glowRGB: PINK, width: 6.0 },
    colors: { main: '#e8559c', light: '#ffd1ea', dark: '#8a1f55' },
    stats: { hp: 1420, speed: 540, jump: 1080 },
    dash: { speed: 1500, dur: 0.2, cd: 0.45, air: 1 },
    ai: { range: [90, 340], abilityRate: 1.5, retreat: 0.3, dashRate: 1.2, counter: 2, antiProj: 2, think },
    bounce: 8,
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, dash: K.dash, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      hair(ctx, pup, J, alpha) { drawPhones(ctx, J, alpha, pup.flash > 0); },
    },
    jumpFx(f) { FX.soundBurst(f.x, f.y - 5, 6, PINK, 0.6); },
    ambient(f, dt) {
      record(f);
      if ((f.state === 'idle' || f.state === 'run') && Math.random() < dt * 0.8) notes(f.x + f.facing * 10, f.y - 120, 1, 60);
    },
    dashFx(f) { FX.soundBurst(f.x, f.y - 55, 6, PINK, 0.6); Au().play('sonic', 0.4); },
    dashTrail(f) {
      if (Math.random() < 0.7) FX.add({ type: 'arcwave', x: f.x - f.d.dir * 20, y: f.y - 60 + U.rand(-25, 25), rot: f.d.dir > 0 ? Math.PI : 0, len: 1.4, size: 16, size1: 40, life: 0.25, color: PINK, add: false, layer: 0 });
    },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.6)) { Au().play('beat', 0.7); notes(f.x, f.y - 110, 4); }
      if (f.at(1.0)) { Au().play('beat', 0.9); FX.soundBurst(f.x, f.y - 60, 10, PINK, 1); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, Math.floor(t * 2.5) % 2 ? K.victory : K.bob2);
      if (Math.random() < 0.12) notes(f.x, f.y - 130, 1, 120);
      if (f.at(0.3)) { FX.soundBurst(f.x, f.y - 80, 12, PINK, 1); Au().play('beat'); }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(ECHO);
  SL.EchoKit = { drawPhones, notes, PINK, LITE };
})();
