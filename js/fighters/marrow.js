/* =====================================================================
   MARROW — The Hollow King (bone)
   A gray-olive stickman who bends bone like clay: his own, and anyone
   else's. Every bone ability tears a bone out of his own body (it costs
   him health), and every one that lands, he takes back with interest.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const OLIVE = '124,127,90';
  const BONE = '#ece6d2';
  const BONE_RGB = '236,230,210';

  SL.Elements.bone = {
    rgb: BONE_RGB, card: 'ember', sfx: 'hit',
    hit(x, y, p) { shards(x, y, Math.round(3 + 3 * p), 380); },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 40, life: 0.2, color: OLIVE, w: 3, flat: 0.35 }); },
    mote(x, y, vx, vy) { FX.add({ type: 'glow', x, y, vx, vy, life: 0.4, size: 5, size1: 1, color: BONE_RGB }); },
  };
  /** bone splinters */
  function shards(x, y, n, spd) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + U.rand(-1.4, 1.4), v = U.rand(0.4, 1) * (spd || 400);
      FX.add({ type: 'rock', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: 1500, floor: -2, life: U.rand(0.5, 0.9), size: U.rand(2.5, 5), color: '28,27,31', fill: BONE, add: false, vr: U.rand(-12, 12) });
    }
  }

  // ---------------- drawing kit ----------------
  /** one bone: a shaft with two knobbed ends */
  function drawBone(ctx, x0, y0, x1, y1, w, a) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, k = w * 0.62;
    ctx.globalAlpha = a === undefined ? 1 : a;
    for (const pass of [0, 1]) {
      const o = pass ? 0 : 2.4;
      ctx.fillStyle = pass ? BONE : INK;
      ctx.strokeStyle = pass ? BONE : INK;
      ctx.lineCap = 'round';
      ctx.lineWidth = w + o;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      for (const [x, y] of [[x0, y0], [x1, y1]]) {
        ctx.beginPath(); ctx.arc(x + nx * k, y + ny * k, w * 0.62 + o / 2, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(x - nx * k, y - ny * k, w * 0.62 + o / 2, 0, TAU); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  /** a bone spike growing out of the floor (tip up) */
  function drawSpike(ctx, x, h, w, lean) {
    const tx = x + (lean || 0) * h, ty = -h;
    ctx.lineJoin = 'round';
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 2.5, 2); ctx.lineTo(tx, ty - 3); ctx.lineTo(x + w / 2 + 2.5, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = BONE;
    ctx.beginPath(); ctx.moveTo(x - w / 2, 0); ctx.lineTo(tx, ty); ctx.lineTo(x + w / 2, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(28,27,31,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - w * 0.15, -h * 0.2); ctx.lineTo(x + w * 0.1, -h * 0.28); ctx.moveTo(x - w * 0.1, -h * 0.5); ctx.lineTo(x + w * 0.08, -h * 0.56); ctx.stroke();
  }
  function drawSkull(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(0, 0, r + 2.5, 0, TAU); ctx.fill(); ctx.fillRect(-r * 0.55 - 2.5, r * 0.4, r * 1.1 + 5, r * 0.7 + 2.5);
    ctx.fillStyle = BONE;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.fillRect(-r * 0.55, r * 0.4, r * 1.1, r * 0.7);
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.ellipse(-r * 0.38, r * 0.05, r * 0.26, r * 0.32, 0, 0, TAU); ctx.ellipse(r * 0.38, r * 0.05, r * 0.26, r * 0.32, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /**
   * a colossal skeletal hand rising out of the floor, wrist at (x, wy), s = scale.
   * curl 0 = open, 1 = closed fist. part: 'back' (arm + palm) or 'front' (fingers).
   */
  function drawHand(ctx, x, wy, s, curl, part, a) {
    const w = 9 * s;
    const kn = wy - 62 * s;
    const knuckles = [-33, -11, 11, 33].map((dx) => ({ x: x + dx * s, y: kn + Math.abs(dx) * 0.25 * s }));
    if (part === 'back') {
      // the forearm, coming straight out of the ground
      drawBone(ctx, x - 14 * s, 0, x - 12 * s, wy, w * 1.1, a);
      drawBone(ctx, x + 14 * s, 0, x + 12 * s, wy, w * 1.1, a);
      for (const k of knuckles) drawBone(ctx, x + (k.x - x) * 0.3, wy - 6 * s, k.x, k.y, w * 0.8, a);
      return;
    }
    const segs = [30, 24, 18];
    knuckles.forEach((k, i) => {
      const side = i < 2 ? 1 : -1;
      let ang = -Math.PI / 2 - (i - 1.5) * 0.18, px = k.x, py = k.y;
      for (let j = 0; j < 3; j++) {
        ang += side * curl * 1.05;
        const L = segs[j] * s * (i === 0 || i === 3 ? 0.9 : 1);
        const nx = px + Math.cos(ang) * L, ny = py + Math.sin(ang) * L;
        drawBone(ctx, px, py, nx, ny, w * (0.75 - j * 0.1), a);
        px = nx; py = ny;
      }
    });
    // the thumb, from the side of the wrist
    let ang = -Math.PI / 2 - 1.2, px = x - 34 * s, py = wy - 14 * s;
    for (let j = 0; j < 2; j++) {
      ang += curl * 1.0;
      const nx = px + Math.cos(ang) * 26 * s, ny = py + Math.sin(ang) * 26 * s;
      drawBone(ctx, px, py, nx, ny, w * 0.75, a);
      px = nx; py = ny;
    }
  }

  // ---------------- the blood price ----------------
  /** tear a bone out of himself: costs health (never kills him) */
  function pay(f, n) {
    if (f.hp <= n + 1) return;
    f.hp -= n;
    const J = f.pup.J;
    shards(J.hF.x, J.hF.y, 4, 260);
    FX.text(f.x - f.facing * 20, f.y - 150, '-' + n, '#9ea07a', 20);
    Au().play('crunch', 0.6);
  }

  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.25, 0.25, 0.5, 0.9, -0.1, 1.2, 0.3, -0.4, -0.35, -0.2),
    hunch: P(0.4, 0.35, 0.7, 1.4, 0.3, 1.5, 0.45, -0.6, -0.4, -0.3),
    tear: P(0.15, 0.1, 0.6, 2.3, 1.2, 1.4, 0.3, -0.3, -0.3, -0.2),
    throw: P(0.4, -0.05, 1.75, 0.0, -0.8, 1.2, 0.55, -0.5, -0.5, -0.2),
    wind: P(-0.3, 0.0, -1.2, 1.3, 0.6, 1.0, 0.3, -0.3, -0.4, -0.2),
    claw: P(0.45, 0.1, 1.5, 0.6, -0.5, 1.3, 0.5, -0.5, -0.45, -0.2),
    elbow: P(0.3, 0.05, 0.9, 2.4, -0.4, 1.1, 0.4, -0.4, -0.4, -0.2),
    skewer: P(0.5, -0.05, 1.6, 0.05, -0.9, 1.1, 0.7, -0.6, -0.6, -0.1),
    plunge: P(1.1, 0.5, 0.3, 0.1, 0.4, 0.15, 1.3, -1.9, -0.4, -0.9),
    raise: P(-0.15, -0.35, 2.7, 0.4, 2.4, 0.5, 0.3, -0.25, -0.3, -0.1),
    armor: P(0.1, 0.4, 1.0, 2.4, 0.9, 2.5, 0.5, -0.7, -0.45, -0.5),
    lash: P(0.3, 0.0, 1.9, 0.2, -0.7, 1.1, 0.5, -0.5, -0.5, -0.2),
    air: P(0.2, 0.2, 0.9, 1.2, 0.2, 1.3, 1.1, -1.6, 0.2, -1.2),
    stomp: P(0.3, 0.3, 1.8, 0.8, 1.6, 0.9, 0.2, -0.1, 1.4, -1.9),
    portrait: P(0.2, 0.2, 0.5, 1.1, -0.1, 1.2, 0.1, -0.05, -0.1, -0.05),
    throne: P(0.05, 0.15, 0.8, 0.5, 0.6, 0.4, 1.5, -1.4, 1.4, -1.0),
  };

  // ---------------- entities ----------------
  /** the spine whip: a chain of vertebrae from his hand to the tip */
  class Spine {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.f = f; this.t = 0; this.dead = false; this.len = 0; this.tip = null; }
    update(dt) { this.t += dt; if (this.t > 0.7 || this.f.state !== 'ability') this.dead = true; }
    draw(ctx) {
      const J = this.f.pup.J, x0 = J.hF.x, y0 = J.hF.y, dir = this.f.facing, n = 14;
      const L = this.len, wave = Math.max(0, 1 - this.t * 3);
      let px = x0, py = y0;
      for (let i = 1; i <= n; i++) {
        const u = i / n;
        const x = x0 + dir * L * u, y = y0 + Math.sin(u * 7 + this.t * 30) * 22 * wave * u + (1 - wave) * u * u * 18;
        if (i % 1 === 0) {
          ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, y, 8.5 - u * 2.5, 6.5 - u * 2, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = BONE; ctx.beginPath(); ctx.ellipse(x, y, 6.5 - u * 2.5, 4.6 - u * 2, 0, 0, TAU); ctx.fill();
        }
        px = x; py = y;
      }
      this.tip = { x: px, y: py };
    }
  }
  /** a cage of ribs that grows out of the floor and snaps shut */
  class Ribcage {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.f = f; this.x = x; this.t = 0; this.dead = false; this.close = 0; }
    update(dt, m) {
      this.t += dt;
      const o = this.f.opp, t = this.t;
      if (t < 0.42 && o) this.x = U.clamp(U.damp(this.x, o.x, 9, dt), 80, m.arena.width - 80);
      if (t >= 0.45 && !this.h1) {
        this.h1 = true;
        m.addHitbox({ owner: this.f, x: this.x, y: -70, hw: 88, hh: 85, life: 0.08, dmg: 16, kb: [0, -40], stun: 1.0, element: 'bone', clash: false, steal: 0.6, kbDir: this.f.facing });
        Au().play('crunch', 1);
        shards(this.x, -4, 8, 420);
        FX.dust(this.x, 0, 8);
      }
      if (t >= 1.1 && !this.h2) {
        this.h2 = true;
        m.addHitbox({ owner: this.f, x: this.x, y: -80, hw: 80, hh: 90, life: 0.06, dmg: 40, kb: [120, -820], launch: true, heavy: true, crush: 0.8, element: 'bone', clash: false, steal: 0.6, kbDir: this.f.facing });
        Au().play('heavy', 1);
        Au().play('crunch', 1.2);
        shards(this.x, -80, 14, 600);
        m.cam.shake(12);
      }
      this.close = t < 0.45 ? 0 : t < 0.6 ? (t - 0.45) / 0.15 * 0.55 : t < 1.0 ? 0.55 : t < 1.1 ? 0.55 + (t - 1.0) / 0.1 * 0.45 : 1;
      if (t > 1.6) this.dead = true;
    }
    draw(ctx) {
      const t = this.t, x = this.x;
      if (t < 0.45) {
        // the warning: cracks in the floor
        ctx.globalAlpha = 0.6;
        ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI; ctx.moveTo(x, 0); ctx.lineTo(x + Math.cos(a) * 60 * (t / 0.45), Math.sin(a) * 6); }
        ctx.stroke();
        ctx.globalAlpha = 1;
        return;
      }
      const rise = Math.min(1, (t - 0.45) / 0.12), sink = t > 1.35 ? (t - 1.35) / 0.25 : 0;
      const H = 170 * rise * (1 - sink), a = 1 - sink;
      // the spine down the middle, then five pairs of ribs curving over
      for (let i = 0; i < 5; i++) {
        const hh = H * (0.45 + i * 0.12);
        for (const side of [-1, 1]) {
          const bx = x + side * (70 - i * 4);
          const open = 1 - this.close, cx = x + side * 70 * open;
          ctx.globalAlpha = a;
          ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(bx, 0); ctx.quadraticCurveTo(bx + side * 20, -hh, cx, -hh * 0.98); ctx.stroke();
          ctx.strokeStyle = BONE; ctx.lineWidth = 6.5;
          ctx.beginPath(); ctx.moveTo(bx, 0); ctx.quadraticCurveTo(bx + side * 20, -hh, cx, -hh * 0.98); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
  }
  /** skeletal hands that burst out of the floor and grab the ankles */
  class GraveHands {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.f = f; this.x = x; this.t = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt;
      const o = this.f.opp, t = this.t;
      if (t < 0.3 && o) this.x = U.clamp(U.damp(this.x, o.x, 12, dt), 60, m.arena.width - 60);
      if (t >= 0.32 && !this.hit) {
        this.hit = true;
        const self = this;
        m.addHitbox({ owner: this.f, x: this.x, y: -40, hw: 66, hh: 60, life: 0.08, dmg: 20, kb: [0, 0], stun: 1.25, element: 'bone', clash: false, steal: 0.6, kbDir: this.f.facing, onHit() { self.held = true; } });
        Au().play('crunch', 0.9);
        FX.dust(this.x, 0, 10);
        shards(this.x, -4, 6, 300);
      }
      if (this.held && o && t < 1.5) { o.x = U.damp(o.x, this.x, 10, dt); o.vx = 0; }
      if (t > 1.7) this.dead = true;
    }
    draw(ctx) {
      const t = this.t;
      if (t < 0.32) {
        ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 40);
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.ellipse(this.x, 0, 50 * (t / 0.32), 6, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        return;
      }
      const rise = Math.min(1, (t - 0.32) / 0.1), sink = t > 1.45 ? Math.min(1, (t - 1.45) / 0.25) : 0;
      const k = rise * (1 - sink);
      const curl = this.held ? Math.min(1, (t - 0.38) * 6) * 0.85 : 0.2;
      for (const side of [-1, 1]) {
        const hx = this.x + side * 22;
        drawHand(ctx, hx, -14 * k, 0.55 * k + 0.01, curl, 'back', k);
        drawHand(ctx, hx, -14 * k, 0.55 * k + 0.01, curl, 'front', k);
      }
    }
  }

  // ---------------- icons ----------------
  const icoBone = (ctx, x0, y0, x1, y1, s) => {
    ctx.lineWidth = 0.08 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0 * s, y0 * s); ctx.lineTo(x1 * s, y1 * s); ctx.stroke();
    for (const [x, y] of [[x0, y0], [x1, y1]]) { ctx.beginPath(); ctx.arc(x * s, y * s, 0.07 * s, 0, TAU); ctx.fill(); }
  };
  const ICONS = {
    spear(ctx, s) { icoBone(ctx, -0.38, 0.3, 0.38, -0.3, s); },
    spine(ctx, s) { for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse((-0.38 + i * 0.15) * s, Math.sin(i * 1.3) * 0.12 * s, 0.07 * s, 0.05 * s, 0, 0, TAU); ctx.fill(); } },
    cage(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0.35 * s, (0.2 + i * 0.1) * s, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    },
    hands(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      for (const dx of [-0.2, 0.2]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo((dx + (i - 1) * 0.08) * s, 0.3 * s); ctx.lineTo((dx + (i - 1) * 0.1) * s, -0.15 * s); ctx.stroke(); }
      ctx.fillRect(-0.4 * s, 0.3 * s, 0.8 * s, 0.06 * s);
    },
    armor(ctx, s) { ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.moveTo(0, -0.38 * s); ctx.lineTo(0.32 * s, -0.2 * s); ctx.lineTo(0.26 * s, 0.2 * s); ctx.lineTo(0, 0.38 * s); ctx.lineTo(-0.26 * s, 0.2 * s); ctx.lineTo(-0.32 * s, -0.2 * s); ctx.closePath(); ctx.stroke(); icoBone(ctx, -0.12, 0.12, 0.12, -0.12, s); },
    hand(ctx, s) { for (let i = 0; i < 4; i++) icoBone(ctx, (-0.24 + i * 0.16), 0.1, (-0.28 + i * 0.18), -0.36, s); ctx.fillRect(-0.3 * s, 0.1 * s, 0.6 * s, 0.22 * s); },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'spear', name: 'Bone Spear', cd: 3.2,
      desc: 'Tears a long bone out of his own arm (costs 8 HP) and hurls it. It goes through the foe, and he takes back twice the price.',
      icon: ICONS.spear,
      ai: { range: [140, 760], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 150 },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.face();
        f.pose(t < 0.18 ? K.tear : K.throw, 26);
        if (f.at(0.08)) pay(f, 8);
        if (f.at(0.2)) {
          const c = f.center();
          f.proj({
            x: c.x + f.facing * 30, y: c.y - 16, vx: f.facing * 1350, vy: 0, r: 16, life: 1.0, dmg: 28, kb: [320, -140], stun: 0.4, pierce: true, element: 'bone', steal: 1.0,
            render(ctx, p) { const a = p.t * 18, L = 26; drawBone(ctx, p.x - Math.cos(a) * L, p.y - Math.sin(a) * L, p.x + Math.cos(a) * L, p.y + Math.sin(a) * L, 6); },
          });
          Au().play('whoosh', 0.8);
        }
        return t >= 0.42;
      },
    },
    {
      id: 'spine', name: 'Spine Whip', cd: 5,
      desc: 'Rips out his own spine (costs 10 HP) and lashes it across the arena. It hooks the foe and drags them in for a knee.',
      icon: ICONS.spine,
      ai: { range: [120, 380], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 140 },
      start(f, m) { f.vx = 0; f.d.sp = m.addEnt(new Spine(f)); pay(f, 10); Au().play('crunch', 0.8); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, sp = d.sp;
        f.face();
        if (t < 0.12) { f.pose(K.wind, 24); sp.len = 30; return false; }
        if (!d.hooked) {
          f.pose(K.lash, 30);
          sp.len = Math.min(360, sp.len + dt * 3200);
          if (f.at(0.18)) {
            f.hitbox({ ox: 200, oy: -88, hw: 170, hh: 36, life: 0.1, dmg: 16, kb: [0, 0], stun: 0.7, clash: false, steal: 1.0, onHit() { d.hooked = f.st; } });
            Au().play('whoosh', 1);
          }
          return t >= 0.5;
        }
        // reel them in
        const k = t - d.hooked;
        sp.len = Math.max(40, Math.abs(o.x - f.x) - 10);
        if (k < 0.22) { o.x = U.damp(o.x, f.x + f.facing * 70, 14, dt); o.vx = 0; f.pose(K.wind, 20); return false; }
        f.pose(K.claw, 30);
        if (!d.knee) {
          d.knee = true;
          f.hitbox({ ox: 60, oy: -70, hw: 55, hh: 50, life: 0.07, dmg: 30, kb: [460, -520], launch: true, heavy: true, steal: 0.5 });
          Au().play('heavy', 0.9);
        }
        return k >= 0.45;
      },
    },
    {
      id: 'cage', name: 'Ribcage', cd: 8,
      desc: 'Costs 10 HP. A huge ribcage grows out of the floor around the foe, holds them, then snaps shut and crushes them upward.',
      icon: ICONS.cage,
      ai: { range: [0, 800], w: 1.0, cond: (f, o) => o.onGround || o.y > -100 },
      start(f, m) { f.vx = 0; m.addEnt(new Ribcage(f, f.opp.x)); pay(f, 10); },
      update(f, t, dt, m) {
        f.face();
        f.pose(t < 0.4 ? K.plunge : K.raise, 14);
        if (f.at(0.05)) { FX.dust(f.x + f.facing * 30, 0, 6); Au().play('rock', 0.6); }
        return t >= 0.75;
      },
    },
    {
      id: 'calcify', name: 'Calcify', cd: 11,
      desc: 'Bone plates grow over his body for 5 seconds: he takes 45% less damage, and any blow that lands on him splinters a plate back into the attacker.',
      icon: ICONS.armor,
      ai: { setup: true, range: [0, 500], w: 0.8, cond: (f) => !(f.calc > 0) },
      start(f) { f.vx = 0; Au().play('crunch', 1); },
      update(f, t, dt, m) {
        f.pose(K.armor, 18);
        if (f.at(0.25)) {
          f.calc = 5;
          shards(f.x, f.y - 60, 12, 300);
          FX.ring(f.x, f.y - 60, { r0: 90, r1: 20, life: 0.25, color: BONE_RGB, w: 6 });
          FX.text(f.x, f.y - 175, 'CALCIFY', BONE, 30);
          Au().play('rock', 1);
        }
        return t >= 0.5;
      },
    },
    {
      id: 'hands', name: 'Grave Hands', cd: 7,
      desc: 'Costs 6 HP. Skeleton hands burst out of the floor under the foe and grab their ankles, holding them in place.',
      icon: ICONS.hands,
      ai: { range: [160, 900], w: 1.1, cond: (f, o) => o.onGround },
      start(f, m) { f.vx = 0; m.addEnt(new GraveHands(f, f.opp.x)); pay(f, 6); },
      update(f, t, dt, m) {
        f.face();
        f.pose(t < 0.3 ? K.plunge : K.hunch, 16);
        return t >= 0.55;
      },
    },
  ];

  // ---------------- ultimate: Bone Burial ----------------
  const ultimate = {
    name: 'Bone Burial',
    kanji: '白骨葬',
    desc: 'Plunges his hands into the floor. A colossal skeleton hand bursts out, crushes the foe in its fist, then slams them into a field of bone spikes. Once per match.',
    icon: ICONS.hand,
    start(c, m) {
      const d = (c.d = { wy: 60, curl: 0, spikes: [], last: 0 });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.hx = c.o.x;
      m.gradeT.dark = 0.5;
      const S = 2.1;
      m.addEnt({ kind: 'fx', layer: 'back', dead: false, update() { if (m.cine !== c) this.dead = true; }, draw(ctx) { if (d.wy < 50) drawHand(ctx, d.hx, d.wy, S, d.curl, 'back'); for (const sp of d.spikes) if (sp.h > 1) drawSpike(ctx, sp.x, sp.h, sp.w, sp.lean); } });
      m.addEnt({ kind: 'fx', layer: 'front', dead: false, update() { if (m.cine !== c) this.dead = true; }, draw(ctx) { if (d.wy < 50) drawHand(ctx, d.hx, d.wy, S, d.curl, 'front'); } });
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const dir = U.sign(o.x - f.x) || f.facing;
      f.facing = dir;
      // hands into the floor
      if (t < 0.7) {
        f.pose(K.plunge, 12);
        if (Math.random() < dt * 20) shards(o.x + U.rand(-60, 60), -2, 1, 250);
        m.cam.shake(3 + t * 8);
        if (Math.floor(t * 10) !== d.tk) { d.tk = Math.floor(t * 10); Au().play('rock', 0.5); }
        m.focus = { x: (f.x + o.x) / 2, y: -120, z: 1.1, k: 4 };
        return false;
      }
      // the hand erupts and closes around them
      if (t < 1.4) {
        if (!d.up) { d.up = true; m.cam.shake(22); FX.dust(d.hx, 0, 20); FX.debris(d.hx, 0, 10, OLIVE); Au().play('heavy', 1.3); Au().play('crunch', 1.4); }
        d.wy = U.damp(d.wy, -20, 14, dt);
        d.curl = U.clamp((t - 0.95) / 0.35, 0, 1) * 0.95;
        o.pup.set(PO.hurt, 20);
        m.focus = { x: d.hx, y: -160, z: 1.0, k: 4 };
        return false;
      }
      // lifted high, and squeezed
      if (t < 2.7) {
        d.wy = U.damp(d.wy, -260, 4, dt);
        o.x = d.hx; o.y = d.wy - 30 * 2.1 + 40; o.onGround = false;
        o.pup.set(Math.floor(t * 6) % 2 ? PO.hurt : PO.hurt2, 30);
        f.pose(K.raise, 10);
        if (t > 1.7 && t - d.last > 0.32) { d.last = t; m.ultHit(c, 22, { stop: 0.06, shake: 14, sfx: 'crunch', power: 1.6 }); shards(o.x, o.y - 50, 8, 400); d.curl = 1.05; }
        else d.curl = U.damp(d.curl, 0.95, 10, dt);
        m.focus = { x: (f.x + d.hx) / 2, y: -260, z: 0.95, k: 3 };
        return false;
      }
      // slammed down into a field of spikes
      if (t < 3.0) {
        d.wy = U.damp(d.wy, 10, 22, dt);
        o.x = d.hx; o.y = Math.min(0, d.wy - 22);
        f.pose(K.plunge, 20);
        return false;
      }
      if (!d.slam) {
        d.slam = true;
        d.curl = 0.2;
        m.ultHit(c, 30, { stop: 0.1, shake: 26, sfx: 'heavy', power: 2 });
        FX.decal(d.hx, 0, 120, 'crack', 6);
        FX.dust(d.hx, 0, 24);
        for (let i = 0; i < 9; i++) d.spikes.push({ x: d.hx + (i - 4) * 34 + U.rand(-8, 8), h: 0, th: U.rand(90, 200) * (1 - Math.abs(i - 4) * 0.12), w: U.rand(18, 28), lean: (i - 4) * 0.05, d: Math.abs(i - 4) * 0.05 });
        Au().play('crunch', 1.5);
      }
      d.wy = U.damp(d.wy, 120, 6, dt);
      const st = t - 3.0;
      for (const sp of d.spikes) if (st > sp.d) sp.h = U.damp(sp.h, sp.th, 20, dt);
      f.pose(K.raise, 10);
      if (st > 0.5 && !d.done) {
        d.done = true;
        // one last spike, right under them
        d.spikes.push({ x: d.hx, h: 0, th: 320, w: 36, lean: 0, d: 0.5 });
        m.ultFinish(c, 150, dir * 300, -1250);
        shards(d.hx, -100, 20, 700);
        m.impact(d.hx, -100, 0.14);
      }
      if (st > 1.6) for (const sp of d.spikes) sp.th = 0;
      m.focus = { x: (f.x + d.hx) / 2, y: -170, z: 0.95, k: 3 };
      return st >= 2.2;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.28, cancel: 0.13, lunge: 60,
      keys: [[0, K.idle], [0.07, K.claw, U.ease.out], [0.28, K.idle]],
      hits: [{ t: 0.06, life: 0.07, ox: 60, oy: -78, hw: 52, hh: 42, dmg: 22, kb: [190, -40], stun: 0.32 }],
      trail: 'handF', trailT: [0.03, 0.12],
    },
    {
      dur: 0.3, cancel: 0.14, lunge: 60,
      keys: [[0, K.claw], [0.07, K.elbow, U.ease.out], [0.3, K.idle]],
      trail: 'handF', trailT: [0.03, 0.12],
      hits: [{ t: 0.06, life: 0.07, ox: 56, oy: -90, hw: 50, hh: 44, dmg: 24, kb: [220, -80], stun: 0.32 }],
      fx(f) { if (f.at(0.06)) { const J = f.pup.J; shards(J.eF.x, J.eF.y, 3, 200); } },
    },
    {
      dur: 0.5, cancel: 0.32, lunge: 50,
      keys: [[0, K.wind], [0.1, K.skewer, U.ease.out], [0.5, K.idle]],
      trail: 'handF', trailT: [0.05, 0.16],
      hits: [{ t: 0.1, life: 0.08, ox: 95, oy: -80, hw: 78, hh: 38, dmg: 34, kb: [480, -420], launch: true, heavy: true }],
      fx(f, t) {
        if (f.at(0.1)) { Au().play('crunch', 0.9); f.d.sk = 1; }
        if (t > 0.1 && t < 0.36) f.pup.fx.skewer = 1 - (t - 0.1) / 0.26; else f.pup.fx.skewer = 0;
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.9,
    keys: [[0, K.air], [0.08, K.stomp, U.ease.out], [0.42, K.air]],
    trail: 'feet', trailT: [0.03, 0.16],
    hits: [{ t: 0.08, life: 0.14, ox: 20, oy: 10, hw: 50, hh: 50, dmg: 24, kb: [180, 500], stun: 0.35 }],
  };

  const introKeys = [[0, K.plunge], [0.5, K.plunge], [0.9, K.raise, U.ease.out], [1.4, K.idle]];

  // ---------------- CPU game plan: hold them in place, then make them pay. Every bone costs him, so he spends them well ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy;
    const cheap = f.hp > f.maxHp * 0.08;
    // being pressed: plate up
    if (!(f.calc > 0) && dist < 220 && (c.threat || o.state === 'attack') && ai.ok(3) && r < 0.6) { ai.press('ab', 3); return true; }
    // held by the hands (or reeling on the floor): the ribcage closes on them
    if (cheap && o.state === 'hurt' && o.onGround && o.stun - o.st > 0.4 && dist < 800 && ai.ok(2) && r < 0.65) { ai.press('ab', 2); return true; }
    // grounded at range: grab their ankles first
    if (cheap && o.onGround && dist > 200 && dist < 900 && ai.ok(4) && r < 0.4) { ai.press('ab', 4); return true; }
    // the spine drags a runaway (or a caster) back in for the knee
    if (cheap && dist > 160 && dist < 380 && Math.abs(dy) < 140 && ai.ok(1) && (o.state === 'ability' || c.rec > 0 || r < 0.3)) { ai.press('ab', 1); return true; }
    return false;
  }

  const MARROW = {
    id: 'marrow',
    name: 'MARROW',
    title: 'The Hollow King',
    kanji: '骨',
    element: 'bone',
    elementRGB: OLIVE,
    ghostColor: 'rgb(124,127,90)',
    trailRGB: BONE_RGB,
    bio: 'A soft-spoken bone-setter from nowhere in particular. He bends bone like clay, his own included, and every bone he tears out of himself grows back. He says he entered the tournament to see the finest fighters alive, up close.',
    style: { color: '#7c7f5a', colorBack: '#5e6143', glowRGB: BONE_RGB, width: 6 },
    colors: { main: '#7c7f5a', light: BONE, dark: '#45472f' },
    stats: { hp: 1290, speed: 430, jump: 960 },
    dash: { speed: 1150, dur: 0.2, cd: 0.65, air: 1 },
    ai: { range: [90, 360], abilityRate: 1.4, retreat: 0.2, antiProj: 3, think },
    poses: { idle: K.idle, cutin: K.raise, charge: K.tear, portrait: K.portrait, victory: K.raise, runArms: [0.7, 0.9, -0.2, 1.3] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      hair(ctx, pup, J, alpha) {
        // hollow eye sockets
        const s = J.s, f = J.facing;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(J.head.x + f * 3 * s, J.head.y - 1 * s, 2.6 * s, 3.4 * s, 0, 0, TAU);
        ctx.ellipse(J.head.x + f * 9.5 * s, J.head.y - 1 * s, 2.2 * s, 3.2 * s, 0, 0, TAU);
        ctx.fill();
      },
      front(ctx, pup, J, alpha) {
        const s = J.s;
        // three ribs across the chest
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const u = 0.18 + i * 0.16, x = U.lerp(J.neck.x, J.hip.x, u), y = U.lerp(J.neck.y, J.hip.y, u);
          const L = (9 - i) * s;
          ctx.strokeStyle = INK; ctx.lineWidth = 4.2 * s;
          ctx.beginPath(); ctx.moveTo(x - L, y + 2 * s); ctx.quadraticCurveTo(x, y - 3 * s, x + L, y + 2 * s); ctx.stroke();
          ctx.strokeStyle = BONE; ctx.lineWidth = 2.2 * s;
          ctx.beginPath(); ctx.moveTo(x - L, y + 2 * s); ctx.quadraticCurveTo(x, y - 3 * s, x + L, y + 2 * s); ctx.stroke();
        }
        // the skewer: a bone spike shooting out of his forearm
        const sk = pup.fx.skewer || 0;
        if (sk > 0) {
          const dx = J.hF.x - J.eF.x, dy = J.hF.y - J.eF.y, L = Math.hypot(dx, dy) || 1;
          const len = 90 * Math.min(1, sk * 3) * s;
          drawBone(ctx, J.hF.x, J.hF.y, J.hF.x + (dx / L) * len, J.hF.y + (dy / L) * len, 6 * s, alpha);
        }
        ctx.globalAlpha = 1;
      },
    },
    overlay(ctx, f) {
      if (f.calc > 0) {
        // bone plates over shoulders, chest, hips and shins
        const J = f.pup.J, a = Math.min(1, f.calc * 2);
        const segs = [[J.neck, J.hip, 0.35], [J.sh, J.eF, 0.5], [J.sh, J.eB, 0.5], [J.hip, J.kF, 0.5], [J.kF, J.fF, 0.5], [J.hip, J.kB, 0.5], [J.kB, J.fB, 0.5]];
        for (const [p0, p1, u] of segs) {
          const x = U.lerp(p0.x, p1.x, u), y = U.lerp(p0.y, p1.y, u), ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
          ctx.save();
          ctx.globalAlpha = a;
          ctx.translate(x, y); ctx.rotate(ang);
          ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, 14, 8.5, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = BONE; ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 6, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
      }
    },
    onDealHit(f, o, h, dmg) {
      // the blood price, paid back with interest
      if (h.steal && f.hp > 0) {
        const heal = Math.round(dmg * h.steal);
        f.hp = Math.min(f.maxHp, f.hp + heal);
        if (heal >= 12) FX.text(f.x, f.y - 160, '+' + heal, '#e8e2c8', 22);
        for (let i = 0; i < 3; i++) FX.add({ type: 'glow', x: o.x + U.rand(-20, 20), y: o.y - U.rand(30, 100), vx: (f.x - o.x) * 1.6, vy: -80, life: 0.5, size: 6, size1: 2, color: BONE_RGB });
      }
    },
    onHurt(f, src, h, dmg, m) {
      // calcified: blows splinter a plate back into the attacker
      if (f.calc > 0 && h.kind !== 'proj' && !h.thorn && src && src !== f && Math.abs(src.x - f.x) < 220 && src.hp > 0 && m.t - (f.thornT || -9) > 0.5) {
        f.thornT = m.t;
        const c = src.center();
        shards(c.x, c.y, 6, 380);
        src.takeHit({ dmg: 12, kb: [240, -140], stun: 0.25, element: 'bone', thorn: true, x: f.x, y: f.y - 60, kbDir: U.sign(src.x - f.x) || 1 }, f, c.x, c.y);
      }
    },
    ambient(f, dt) {
      if (f.state !== 'attack') f.pup.fx.skewer = 0;
      if (f.calc > 0) {
        f.calc -= dt;
        f.takeMult = 0.55;
        if (f.calc <= 0 || f.hp <= 0) { f.calc = 0; f.takeMult = 1; shards(f.x, f.y - 60, 10, 300); }
      } else f.takeMult = 1;
    },
    dashFx(f) { shards(f.x, f.y - 10, 3, 200); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.55)) { shards(f.x + f.facing * 30, -2, 10, 400); FX.dust(f.x, 0, 8); Au().play('crunch', 1); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, Math.floor(t / 1.4) % 2 ? K.hunch : K.raise);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(MARROW);
  SL.BoneKit = { drawBone, drawSpike, drawSkull, drawHand, shards, BONE, OLIVE };
})();
