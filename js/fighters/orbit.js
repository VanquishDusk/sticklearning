/* =====================================================================
   ORBIT — The Pull of Stars (gravity)
   A violet staff fighter who bends gravity: drags the foe in, throws them
   weightless into the air, slams them flat, and keeps little moons in orbit.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const VIO = '123,82,224';
  const VIO_L = '196,176,255';

  // ---------------- element ----------------
  SL.Elements.gravity = {
    rgb: VIO, card: 'ember', sfx: 'heavy',
    hit(x, y, p) {
      FX.ring(x, y, { r0: 60 * p + 20, r1: 6, life: 0.22, color: VIO, w: 4 });
      for (let i = 0; i < 4 + 3 * p; i++) {
        const a = Math.random() * TAU, r = U.rand(40, 80);
        FX.add({ type: 'line', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, rot: a + Math.PI, len: 22, vx: -Math.cos(a) * 260, vy: -Math.sin(a) * 260, life: 0.2, size: 3, color: VIO, add: false });
      }
    },
    jump(x, y) { FX.ring(x, y, { r0: 50, r1: 6, life: 0.25, color: VIO, w: 3, flat: 0.35 }); },
    mote(x, y, vx, vy) { FX.add({ type: 'glow', x, y, vx, vy, life: 0.4, size: 6, size1: 1, color: VIO_L }); },
  };

  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by, staffTwist)
  const K = {
    idle: P(0.12, -0.08, 0.55, 0.9, -0.2, 0.7, 0.45, -0.5, -0.4, -0.2, 0, 0, 0, -0.9),
    s1a: P(-0.1, -0.1, -0.6, 1.4, -0.3, 0.7, 0.4, -0.5, -0.35, -0.25, 0, 0, 0, 0.4),
    s1b: P(0.4, -0.1, 1.5, 0.1, 0.8, 0.6, 0.75, -0.55, -0.6, -0.1, 0, 0, 0, -0.5),
    s2a: P(-0.2, -0.2, 2.9, 0.3, 2.2, 0.6, 0.4, -0.4, -0.4, -0.2, 0, 0, 0, 0.3),
    s2b: P(0.55, 0.1, 0.9, 0.1, 0.5, 0.4, 0.9, -0.8, -0.6, -0.2, 0, 0, 0, -1.2),
    s3a: P(0.3, -0.2, 1.2, 0.4, -0.6, 0.5, 1.1, -1.8, -0.4, -1.2, 0, 0, 0, 0.6),
    s3b: P(0.2, 0, 1.6, 0.0, -1.0, 0.3, 1.3, -1.9, 0.9, -1.7, Math.PI, 0, 0, 0.6),
    s3c: P(0.2, 0, 1.6, 0.0, -1.0, 0.3, 1.3, -1.9, 0.9, -1.7, TAU, 0, 0, 0.6),
    s3d: P(-0.1, -0.3, 2.8, 0.1, 1.4, 0.5, 0.6, -0.5, -0.5, -0.2, 0, 0, 0, -0.4),
    airA: P(0.1, 0, 2.4, 0.3, -1.0, 0.4, 1.2, -1.6, 0.4, -1.4, 0, 0, 0, 0.5),
    airB: P(0.1, 0, 1.0, 0.1, -1.4, 0.3, 1.2, -1.6, 0.4, -1.4, TAU, 0, 0, 0.5),
    cast: P(0.25, -0.1, 1.55, 0.0, 1.35, 0.2, 0.6, -0.5, -0.5, -0.2, 0, 0, 0, -1.4),
    castUp: P(-0.1, -0.35, 2.95, 0.1, 2.6, 0.3, 0.3, -0.3, -0.3, -0.2, 0, 0, 0, -1.5),
    slam: P(0.6, 0.25, 0.3, 0.1, 0.4, 0.3, 1.0, -1.3, -0.5, -0.6, 0, 0, 0, -1.5),
    pull0: P(0.3, -0.1, 1.6, 0.0, -0.4, 0.6, 0.7, -0.5, -0.6, -0.2, 0, 0, 0, -1.4),
    pull1: P(-0.35, 0.1, 0.4, 1.6, -0.6, 0.6, 0.3, -0.5, -0.1, -0.4, 0, 0, 0, -0.8),
    float: P(0.0, -0.2, 1.9, 0.8, 1.7, 0.9, 0.6, -1.2, 0.2, -0.9, 0, 0, 0, -1.2),
    lock: P(0.3, -0.1, 1.9, 0.6, 1.4, 1.0, 0.85, -0.75, -0.6, -0.2, 0, 0, 0, -0.2),
    victory: P(-0.05, -0.25, 2.7, 0.2, -0.3, 0.5, 0.15, -0.1, -0.15, -0.08, 0, 0, 0, -1.5),
    cutin: P(0.05, -0.15, 1.5, 1.0, 1.3, 1.2, 0.3, -0.3, -0.3, -0.2, 0, 0, 0, -1.0),
    portrait: P(0.05, -0.05, 0.4, 1.0, -0.2, 0.5, 0.1, -0.05, -0.1, -0.05, 0, 0, 0, -1.2),
  };

  // ---------------- drawing ----------------
  /** the staff: held mid-shaft, a dark rod with a small violet star at each end */
  function drawStaff(ctx, pup, J, alpha) {
    const a = pup.bladeA * alpha;
    if (a <= 0.02) return;
    const s = J.s, hx = J.hF.x, hy = J.hF.y, tx = J.tip.x, ty = J.tip.y;
    const dx = tx - hx, dy = ty - hy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const bx = hx - ux * 44 * s, by = hy - uy * 44 * s;
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    if (pup.fx.glow) {
      ctx.globalAlpha = a * 0.3;
      ctx.strokeStyle = 'rgb(' + VIO + ')';
      ctx.lineWidth = 11 * s;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.globalAlpha = a;
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2 * s;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = 'rgb(' + VIO_L + ')';
    ctx.lineWidth = 1.3 * s;
    ctx.beginPath(); ctx.moveTo(hx + ux * 8 * s, hy + uy * 8 * s); ctx.lineTo(tx - ux * 6 * s, ty - uy * 6 * s); ctx.stroke();
    for (const [x, y, r] of [[tx, ty, 6.5], [bx, by, 4]]) {
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, (r + 2) * s, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgb(' + VIO + ')'; ctx.beginPath(); ctx.arc(x, y, r * s, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  /** a gravity orb: ink rim, violet body, a black core */
  function drawOrb(ctx, x, y, r, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(' + VIO + ',0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * (1.6 + i * 0.35), r * (0.5 + i * 0.12), t * (1 + i * 0.6) + i, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgb(' + VIO + ')'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** particles streaming inward toward a point */
  function inflow(x, y, n, R) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, r = U.rand(R * 0.6, R);
      FX.add({ type: 'line', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, rot: a + Math.PI, len: 18, vx: -Math.cos(a) * r * 2.6, vy: -Math.sin(a) * r * 2.6, life: 0.32, size: 2.5, color: Math.random() < 0.5 ? VIO : '28,27,31', add: false });
    }
  }
  /** move the foe toward a point (not during ultimates or KO) */
  function tug(o, x, y, k, dt, vert) {
    if (o.hp <= 0 || o.state === 'ultVictim' || o.state === 'ult' || o.state === 'ko' || o.inv > 0) return;
    const dx = x - o.x;
    o.x += U.clamp(dx, -k * dt, k * dt);
    if (vert && !o.onGround) o.vy = U.damp(o.vy, U.clamp((y - o.y) * 3, -400, 400), 4, dt);
  }

  // ---------------- icons ----------------
  const ICONS = {
    orb(ctx, s) {
      ctx.lineWidth = 0.05 * s;
      ctx.beginPath(); ctx.ellipse(0, 0, 0.42 * s, 0.14 * s, -0.4, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 0.2 * s, 0, TAU); ctx.fill();
    },
    zerog(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.arc(0, 0.05 * s, 0.13 * s, 0, TAU); ctx.fill();
      for (const r of [0.26, 0.4]) { ctx.beginPath(); ctx.arc(0, 0.05 * s, r * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    },
    crush(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      for (const x of [-0.22, 0, 0.22]) {
        ctx.beginPath(); ctx.moveTo(x * s, -0.4 * s); ctx.lineTo(x * s, 0.1 * s); ctx.lineTo((x - 0.08) * s, 0); ctx.moveTo(x * s, 0.1 * s); ctx.lineTo((x + 0.08) * s, 0); ctx.stroke();
      }
      ctx.fillRect(-0.4 * s, 0.25 * s, 0.8 * s, 0.1 * s);
    },
    moons(ctx, s) {
      ctx.lineWidth = 0.04 * s;
      ctx.beginPath(); ctx.arc(0, 0, 0.32 * s, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 0.12 * s, 0, TAU); ctx.fill();
      for (let i = 0; i < 3; i++) { const a = i * TAU / 3 - 0.5; ctx.beginPath(); ctx.arc(Math.cos(a) * 0.32 * s, Math.sin(a) * 0.32 * s, 0.09 * s, 0, TAU); ctx.fill(); }
    },
    pull(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.moveTo(0.4 * s, 0); ctx.lineTo(-0.3 * s, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.3 * s, 0); ctx.lineTo(-0.12 * s, -0.16 * s); ctx.moveTo(-0.3 * s, 0); ctx.lineTo(-0.12 * s, 0.16 * s); ctx.stroke();
      ctx.beginPath(); ctx.arc(0.36 * s, 0, 0.1 * s, 0, TAU); ctx.fill();
    },
    collapse(ctx, s) {
      ctx.lineWidth = 0.05 * s;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, (0.18 + i * 0.1) * s, i, i + 4); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 0, 0.12 * s, 0, TAU); ctx.fill();
    },
  };

  // ---------------- entities ----------------
  /** a violet column that marks where gravity is about to slam down */
  class Column {
    constructor(f, x) { this.kind = 'hazard'; this.layer = 'back'; this.f = f; this.x = x; this.t = 0; this.dead = false; this.slow = SL.vsHuman(f); this.hitT = this.slow ? 0.72 : 0.5; this.hit = false; }
    update(dt, m) {
      this.t += dt;
      const o = this.f.opp;
      if (this.t < this.hitT - (this.slow ? 0.3 : 0)) this.x = U.damp(this.x, o.x, 3, dt);
      if (!this.hit && this.t >= this.hitT) {
        this.hit = true;
        m.addHitbox({ owner: this.f, x: this.x, y: -260, hw: 62, hh: 270, life: 0.08, dmg: 34, kb: [60, 1200], stun: 0.6, crush: 3.2, guardBreak: true, element: 'gravity', clash: false, heavy: true, kbDir: 'away' });
        FX.ring(this.x, -4, { r0: 20, r1: 190, life: 0.35, color: VIO, w: 7, flat: 0.25 });
        FX.decal(this.x, 0, 90, 'crack', 6);
        FX.debris(this.x, 0, 10, '123,82,224');
        FX.dust(this.x, 0, 14);
        m.cam.shake(14);
        Au().play('quake', 0.8);
        Au().play('heavy', 0.8);
      }
      if (this.t > this.hitT + 0.35) this.dead = true;
    }
    draw(ctx) {
      const tel = this.t < this.hitT, k = tel ? this.t / this.hitT : 1 - (this.t - this.hitT) / 0.35;
      const w = tel ? 40 + 30 * k : 70 * k;
      ctx.globalAlpha = tel ? 0.15 + 0.15 * k : 0.55 * k;
      ctx.fillStyle = 'rgb(' + VIO + ')';
      ctx.fillRect(this.x - w, -900, w * 2, 900);
      ctx.globalAlpha = tel ? 0.7 : k;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = -1; i <= 1; i++) {
        const x = this.x + i * w * 0.55, y = ((this.t * (tel ? 600 : 2400) + i * 120) % 500) - 520;
        ctx.moveTo(x, y); ctx.lineTo(x, y + 60);
        ctx.moveTo(x - 10, y + 48); ctx.lineTo(x, y + 60); ctx.lineTo(x + 10, y + 48);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  /** three little moons that orbit Orbit, eat projectiles and bump the foe */
  class Moons {
    constructor(f) { this.kind = 'hazard'; this.layer = 'front'; this.f = f; this.t = 0; this.dead = false; this.life = 6; this.moons = [0, 1, 2].map((i) => ({ a: i * TAU / 3, alive: true, x: f.x, y: f.y })); }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, c = f.center();
      for (const mo of this.moons) {
        if (!mo.alive) continue;
        mo.a += dt * 3.4;
        mo.x = c.x + Math.cos(mo.a) * 82;
        mo.y = c.y + Math.sin(mo.a) * 50;
        // eat enemy shots
        for (const e of m.ents) {
          if (e.dead || e.kind !== 'proj' || e.owner === f) continue;
          if (Math.hypot(e.x - mo.x, e.y - mo.y) < 22 + (e.r || 10)) { e.dead = true; this.pop(mo, m); break; }
        }
        if (!mo.alive) continue;
        // bump the foe
        const hb = o.hurtbox();
        if (o.hp > 0 && Math.abs(mo.x - hb.x) < hb.hw + 14 && Math.abs(mo.y - hb.y) < hb.hh + 14 && o.inv <= 0 && m.phase === 'fight') {
          m.addHitbox({ owner: f, x: mo.x, y: mo.y, hw: 22, hh: 22, life: 0.05, dmg: 14, kb: [360, -260], stun: 0.35, element: 'gravity', clash: false, kbDir: 'away' });
          this.pop(mo, m);
        }
      }
      if (this.t > this.life || this.moons.every((mo) => !mo.alive) || f.hp <= 0) this.dead = true;
    }
    pop(mo, m) {
      mo.alive = false;
      FX.ring(mo.x, mo.y, { r0: 30, r1: 4, life: 0.2, color: VIO, w: 4 });
      FX.sparks(mo.x, mo.y, 6, VIO_L);
      Au().play('clang', 0.4);
    }
    draw(ctx) {
      const c = this.f.center(), fade = Math.min(1, (this.life - this.t) * 2);
      ctx.globalAlpha = 0.25 * fade;
      ctx.strokeStyle = 'rgb(' + VIO + ')';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(c.x, c.y, 82, 50, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = fade;
      for (const mo of this.moons) {
        if (!mo.alive) continue;
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(mo.x, mo.y, 13, 0, TAU); ctx.fill();
        ctx.fillStyle = '#d9d0f5'; ctx.beginPath(); ctx.arc(mo.x, mo.y, 10, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(' + VIO + ',0.6)'; ctx.beginPath(); ctx.arc(mo.x + 3, mo.y - 2, 3, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }
  /** the tether drawn from the staff to the foe */
  class Tether {
    constructor(f, life) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.t = 0; this.life = life; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const J = this.f.pup.J, c = this.f.opp.center(), k = this.t / this.life;
      ctx.globalAlpha = 1 - k * k;
      ctx.lineCap = 'round';
      for (const [w, col] of [[7, INK], [3.5, 'rgb(' + VIO + ')']]) {
        ctx.strokeStyle = col; ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(J.tip.x, J.tip.y);
        const n = 10;
        for (let i = 1; i <= n; i++) {
          const u = i / n, wob = Math.sin(u * Math.PI) * Math.sin(this.t * 40 + u * 9) * 10;
          ctx.lineTo(U.lerp(J.tip.x, c.x, u), U.lerp(J.tip.y, c.y, u) + wob);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'orb', name: 'Graviton Orb', cd: 5,
      desc: 'Launch a slow orb of gravity that drags the foe toward it, then implodes and throws them upward.',
      icon: ICONS.orb,
      ai: { range: [160, 900], w: 1.2 },
      start(f) { f.vx = 0; Au().play('charge', 0.3); },
      update(f, t, dt, m) {
        f.pose(t < 0.18 ? K.castUp : K.cast, 30);
        f.pup.fx.glow = 1;
        if (t < 0.18) inflow(f.pup.J.tip.x, f.pup.J.tip.y, 1, 60);
        if (f.at(0.18)) {
          const J = f.pup.J, o = f.opp;
          f.proj({
            x: J.tip.x + f.facing * 20, y: f.y - 80, vx: f.facing * 620, vy: 0, r: 26, life: 1.6, pierce: true, clashable: false, groundDie: false,
            dmg: 6, stun: 0.25, kb: [40, -40], kbDir: 'away',
            onUpdate(p, dt2) {
              p.vx *= Math.pow(0.45, dt2);
              const tc = o.center();
              const dx = p.x - tc.x, dy = p.y - tc.y, d = Math.hypot(dx, dy);
              if (d < 380) tug(o, p.x, p.y, (SL.vsHuman(p.owner) ? 330 : 520) * (1 - d / 420), dt2, true);
              if (Math.random() < 0.5) inflow(p.x, p.y, 1, 90);
              if (p.t > 1.2 || (p.t > 0.35 && d < 70)) p.die(m, 'implode');
            },
            render(ctx, p) { drawOrb(ctx, p.x, p.y, 15 + Math.sin(p.t * 20) * 1.5, p.t * 2); },
            onDie(p, m2) {
              p.owner.m.addHitbox({ owner: p.owner, x: p.x, y: p.y, hw: 115, hh: 110, life: 0.08, dmg: 36, kb: [120, -880], launch: true, float: 1.6, element: 'gravity', clash: false, kbDir: 'away' });
              FX.ring(p.x, p.y, { r0: 140, r1: 4, life: 0.25, color: VIO, w: 8 });
              FX.ring(p.x, p.y, { r0: 6, r1: 170, life: 0.35, color: VIO_L, w: 5 });
              FX.sparks(p.x, p.y, 14, VIO_L, undefined, 0, 600);
              m2.cam.shake(9);
              Au().play('boom', 0.6);
            },
          });
          Au().play('whoosh', 0.8);
        }
        if (t >= 0.45) { f.pup.fx.glow = 0; return true; }
        return false;
      },
      cancel(f) { f.pup.fx.glow = 0; },
    },
    {
      id: 'zerog', name: 'Zero-G', cd: 7,
      desc: 'A pulse that switches gravity off. The foe floats helplessly upward, and Orbit drifts up to spike them back down.',
      icon: ICONS.zerog,
      ai: { range: [0, 230], w: 1.3 },
      start(f) { f.vx = 0; f.armor = 0.3; Au().play('charge', 0.4); },
      update(f, t, dt, m) {
        f.pose(t < 0.2 ? K.cast : K.castUp, 26);
        f.pup.fx.glow = 1;
        if (t < 0.2) inflow(f.x, f.y - 60, 2, 140);
        if (f.at(0.2)) {
          f.hitbox({ ox: 30, oy: -60, hw: 175, hh: 110, life: 0.08, dmg: 20, kb: [160, -640], launch: true, float: 2.6, clash: false, kbDir: 'away' });
          FX.ring(f.x, f.y - 60, { r0: 10, r1: 240, life: 0.4, color: VIO, w: 8 });
          FX.ring(f.x, f.y - 60, { r0: 10, r1: 180, life: 0.32, color: VIO_L, w: 4 });
          for (let i = 0; i < 14; i++) FX.add({ type: 'arcwave', x: f.x, y: f.y - 60, rot: (i / 14) * TAU, len: 0.3, vx: 0, life: 0.5, size: 90 + i * 4, size1: 230, color: VIO, add: false });
          f.floatT = 2;
          m.cam.shake(8);
          m.flash(VIO_L, 0.2);
          Au().play('sonic', 0.8);
          Au().play('bass', 0.5);
        }
        const o = f.opp;
        if (t < 0.45) return false;
        // follow up: drift after the floating foe and spike them back down
        if (f.at(0.45)) { f.d.chase = o.floatT > 0 && o.hp > 0; if (f.d.chase) { f.grav = 0; Au().play('whoosh'); } }
        if (!f.d.chase) { f.pup.fx.glow = 0; f.floatT = 0.4; return true; }
        f.face();
        if (t < 0.66) {
          f.pose(K.s2a, 24);
          const c = o.center();
          f.x = U.damp(f.x, c.x - f.facing * 70, 14, dt);
          f.y = U.damp(f.y, Math.min(0, o.y - 50), 14, dt);
          f.vx = 0; f.vy = 0; f.onGround = false;
          if (Math.random() < 0.6) SL.Elements.gravity.mote(f.x, f.y - 50, -f.facing * 100, 0);
          return false;
        }
        f.pose(K.s2b, 40);
        if (f.at(0.67)) {
          f.hitbox({ ox: 60, oy: -60, hw: 70, hh: 70, life: 0.08, dmg: 30, kb: [140, 1100], stun: 0.5, heavy: true, clash: false, crush: 1.5 });
          FX.slash(f.x + f.facing * 30, f.y - 70, { r: 84, a0: -2.6, a1: 0.6, dir: f.facing, color: VIO, w: 20, life: 0.28 });
          f.m.cam.shake(9);
          Au().play('swing');
          Au().play('heavy', 0.6);
        }
        if (t >= 0.85) { f.grav = 1; f.pup.fx.glow = 0; return true; }
        return false;
      },
      cancel(f) { f.pup.fx.glow = 0; f.grav = 1; },
    },
    {
      id: 'crush', name: 'Crush', cd: 7.5,
      desc: 'Mark the foe with a column of heavy gravity that slams down, crushing guards and pinning them heavy.',
      icon: ICONS.crush,
      ai: { gb: true, range: [120, 1100], w: 1.1 },
      start(f) { f.vx = 0; Au().play('charge', 0.3); },
      update(f, t, dt, m) {
        f.pose(t < 0.3 ? K.castUp : K.slam, t < 0.3 ? 20 : 40);
        f.pup.fx.glow = 1;
        if (f.at(0.06)) m.addEnt(new Column(f, f.opp.x));
        if (t >= 0.6) { f.pup.fx.glow = 0; return true; }
        return false;
      },
      cancel(f) { f.pup.fx.glow = 0; },
    },
    {
      id: 'moons', name: 'Little Moons', cd: 11,
      desc: 'Three small moons orbit Orbit for 6s. Each one eats a projectile or slams into the foe.',
      icon: ICONS.moons,
      ai: { setup: true, range: [0, 9999], w: 0.9, cond: (f) => !f.moons || f.moons.dead },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.pose(K.castUp, 24);
        if (f.at(0.15)) {
          if (f.moons && !f.moons.dead) f.moons.dead = true;
          f.moons = m.addEnt(new Moons(f));
          FX.ring(f.x, f.y - 60, { r0: 10, r1: 110, life: 0.3, color: VIO, w: 5 });
          Au().play('chime');
        }
        return t >= 0.32;
      },
    },
    {
      id: 'pull', name: 'Event Horizon', cd: 6,
      desc: 'A gravity tether yanks the foe across the arena straight into a staff smash. Goes through guards.',
      icon: ICONS.pull,
      ai: { gb: true, range: [180, 650], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 260 },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        const o = f.opp;
        f.face();
        // against a person the wind-up is longer, with the line of it showing, so a jump or a dash beats it
        const lag = SL.vsHuman(f) ? 0.22 : 0;
        if (t < 0.16 + lag) {
          f.pose(K.pull0, 30); f.pup.fx.glow = 1;
          if (lag && Math.random() < 0.6) { const J = f.pup.J, u = Math.random(), c = o.center(); FX.add({ type: 'glow', x: U.lerp(J.tip.x, c.x, u), y: U.lerp(J.tip.y, c.y, u), vx: (J.tip.x - c.x) * 0.6, vy: 0, life: 0.25, size: 7, size1: 1, color: VIO }); }
          return false;
        }
        f.pup.fx.glow = 0; t -= lag;
        if (f.at(0.16 + lag)) {
          const d = Math.abs(o.x - f.x);
          if (d < (lag ? 600 : 700) && Math.abs(o.y - f.y) < (lag ? 90 : 280)) {
            const c = o.center();
            f.d.hooked = true;
            m.addEnt(new Tether(f, 0.32));
            m.addHitbox({ owner: f, x: c.x, y: c.y, hw: 34, hh: 60, life: 0.05, dmg: 8, kb: [200, -120], stun: 0.6, kbDir: -U.sign(o.x - f.x), unblockable: true, element: 'gravity', clash: false });
            Au().play('zap', 0.5);
            Au().play('whoosh', 0.8);
          } else { FX.ring(f.pup.J.tip.x, f.pup.J.tip.y, { r0: 40, r1: 4, life: 0.2, color: VIO, w: 3 }); }
        }
        // reel the hooked foe in
        if (f.d.hooked && t < 0.4 && (o.state === 'hurt' || o.state === 'launched') && o.hp > 0) {
          o.x = U.damp(o.x, f.x + f.facing * 80, 14, dt);
          o.vx = 0;
          if (!o.onGround) o.y = U.damp(o.y, Math.min(0, f.y), 10, dt);
        }
        if (t < 0.36) { f.pose(K.pull1, 26); return false; }
        f.pose(K.s2b, 40);
        if (f.at(0.38 + lag)) {
          f.hitbox({ ox: 58, oy: -70, hw: 64, hh: 56, life: 0.08, dmg: f.d.hooked ? 30 : 20, kb: [520, -520], launch: true, heavy: true, clash: false });
          FX.slash(f.x + f.facing * 30, f.y - 74, { r: 80, a0: -1.9, a1: 1.0, dir: f.facing, color: VIO, w: 18, life: 0.26 });
          Au().play('swing');
        }
        return t >= 0.62;
      },
      cancel(f) { f.pup.fx.glow = 0; },
    },
  ];

  // ---------------- ultimate: Gravitational Collapse ----------------
  class BlackHole {
    constructor(x, y) { this.kind = 'fx'; this.layer = 'back'; this.x = x; this.y = y; this.t = 0; this.r = 0; this.tr = 70; this.dead = false; this.ang = 0; }
    update(dt) { this.t += dt; this.ang += dt * (2 + this.t); this.r = U.damp(this.r, this.tr, 5, dt); if (this.tr <= 0 && this.r < 1) this.dead = true; }
    draw(ctx) {
      const r = this.r;
      if (r < 0.5) return;
      ctx.save();
      ctx.translate(this.x, this.y);
      // accretion rings
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = i % 2 ? 'rgba(' + VIO + ',0.6)' : 'rgba(28,27,31,0.45)';
        ctx.lineWidth = 6 - i;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * (2.2 + i * 0.5), r * (0.55 + i * 0.12), this.ang * (i % 2 ? -0.4 : 0.3) - 0.2, 0, TAU);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgb(' + VIO + ')'; ctx.beginPath(); ctx.arc(0, 0, r + 8, 0, TAU); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  const ultimate = {
    name: 'Gravitational Collapse',
    kanji: '重力崩壊',
    desc: 'Open a black hole that drags the foe into orbit around it, crush it down to a single point, then let it go supernova. Once per match.',
    icon: ICONS.collapse,
    start(c, m) { c.d = { last: 0 }; c.f.vx = c.f.vy = 0; Au().play('bass', 0.8); },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      f.facing = dir;
      f.pup.fx.glow = 1;
      const bx = U.clamp((f.x + o.x) / 2 + dir * 120, 260, W - 260), by = -300;
      // ---- open the hole ----
      if (t < 0.6) {
        f.y = U.lerp(0, -70, t / 0.6);
        f.pose(K.castUp, 16);
        if (!d.bh) {
          d.bh = m.addEnt(new BlackHole(bx, by));
          d.bx = bx;
          o.setState('ultVictim', true);
          o.vx = o.vy = 0;
          d.ox = o.x; d.oy = o.y;
          m.gradeT.dark = 0.8;
          Au().play('charge', 0.6);
        }
        inflow(d.bx, by, 3, 260);
        m.focus = { x: d.bx, y: -230, z: 0.85, k: 4 };
        return false;
      }
      // ---- the foe spirals in ----
      if (t < 2.6) {
        const k = (t - 0.6) / 2;
        const R = U.lerp(240, 70, k), a = Math.PI + (t - 0.6) * (4 + k * 6) * -dir;
        const ix = Math.min(1, (t - 0.6) * 2.5);
        o.x = U.lerp(d.ox, d.bx + Math.cos(a) * R, ix);
        o.y = U.lerp(d.oy, by + 58 + Math.sin(a) * R * 0.55, ix);
        const p = SL.copyPose(o._tmp2, Math.floor(t * 8) % 2 ? PO.hurt : PO.hurt2);
        p[10] = (t - 0.6) * 9 * dir;
        o.pup.set(p, 30);
        f.pose(K.float, 10);
        f.y = -70 + Math.sin(t * 3) * 6;
        inflow(d.bx, by, 3, 300);
        if (Math.random() < dt * 20) FX.add({ type: 'rock', x: d.bx + U.rand(-500, 500), y: by + U.rand(-200, 300), vx: 0, vy: 0, life: 0.6, size: U.rand(3, 7), color: '28,27,31', fill: '#5b4a7a', add: false });
        if (t - d.last >= 0.13) {
          d.last = t;
          m.ultHit(c, 4.5, { stop: 0.01, shake: 4, sfx: Math.random() < 0.5 ? 'hit' : 'heavy' });
        }
        d.bh.tr = 70 + k * 20;
        m.cam.rot = Math.sin(t * 2) * 0.02;
        m.focus = { x: d.bx, y: by + 40, z: 0.9 + k * 0.25, k: 4 };
        return false;
      }
      // ---- collapse to a point ----
      if (t < 3.15) {
        if (!d.col) {
          d.col = true;
          d.bh.tr = 0;
          Au().play('charge', 1);
          m.gradeT.dark = 0.95;
        }
        o.x = U.damp(o.x, d.bx, 10, dt);
        o.y = U.damp(o.y, by + 58, 10, dt);
        o.pup.set(SL.copyPose(o._tmp2, PO.hurt2), 30);
        f.pose(K.slam, 18);
        inflow(d.bx, by, 4, 200);
        m.focus = { x: d.bx, y: by, z: 1.4, k: 6 };
        return false;
      }
      // ---- supernova ----
      if (!d.nova) {
        d.nova = true;
        d.nT = t;
        m.gradeT.dark = 0;
        o.x = d.bx; o.y = by + 58;
        m.ultFinish(c, 125, dir * 600, -900);
        m.impact(d.bx, by, 0.16);
        m.flash('255,255,255', 1);
        FX.ring(d.bx, by, { r0: 10, r1: 520, life: 0.6, color: VIO, w: 14 });
        FX.ring(d.bx, by, { r0: 10, r1: 380, life: 0.5, color: '255,255,255', w: 8 });
        FX.ring(d.bx, by, { r0: 10, r1: 240, life: 0.4, color: '28,27,31', w: 6 });
        FX.sparks(d.bx, by, 40, VIO_L, undefined, 0, 1100);
        for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; FX.add({ type: 'line', x: d.bx, y: by, rot: a, len: 60, vx: Math.cos(a) * 1500, vy: Math.sin(a) * 1500, life: 0.4, size: 4, color: i % 2 ? VIO : '28,27,31', add: false }); }
        m.cam.shake(30);
        m.cam.zoomPunch(0.1);
        Au().play('boom', 1.3);
        Au().play('bass', 1);
      }
      f.y = U.damp(f.y, 0, 5, dt);
      f.pose(t < d.nT + 0.6 ? K.castUp : K.victory, 10);
      m.focus = { x: (f.x + d.bx) / 2, y: -230, z: 0.75, k: 4 };
      if (t > d.nT + 1.1) { f.y = 0; f.pup.fx.glow = 0; return true; }
      return false;
    },
  };

  // ---------------- basic combo (staff) ----------------
  const swingFx = (a0, a1, r) => function (f) {
    if (f.at(0.05)) { FX.slash(f.x + f.facing * 28, f.y - 72, { r: r || 70, a0, a1, dir: f.facing, color: VIO, w: 16, life: 0.24 }); Au().play('swing'); }
  };
  const combo = [
    {
      dur: 0.28, cancel: 0.14, lunge: 140, trail: 'blade', trailT: [0.0, 0.12],
      keys: [[0, K.s1a], [0.07, K.s1b, U.ease.out], [0.16, K.s1b], [0.28, K.idle]],
      hits: [{ t: 0.05, life: 0.07, ox: 56, oy: -72, hw: 48, hh: 36, dmg: 25, kb: [160, -30], stun: 0.32 }],
      fx: swingFx(-1.6, 0.9),
    },
    {
      dur: 0.32, cancel: 0.16, lunge: 140, trail: 'blade', trailT: [0.0, 0.14],
      keys: [[0, K.s2a], [0.09, K.s2b, U.ease.out], [0.2, K.s2b], [0.32, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 56, oy: -66, hw: 46, hh: 46, dmg: 27, kb: [220, -40], stun: 0.36 }],
      fx: swingFx(-2.6, 0.5, 80),
    },
    {
      dur: 0.55, cancel: 0.38, lunge: 200, trail: 'blade', trailT: [0.06, 0.34],
      keys: [[0, K.s3a], [0.08, K.s3a], [0.2, K.s3b], [0.32, K.s3c], [0.55, K.s3d]],
      hits: [{ t: 0.16, life: 0.12, ox: 40, oy: -70, hw: 66, hh: 60, dmg: 40, kb: [300, -760], launch: true, heavy: true, spin: 7, float: 1.2 }],
      fx(f, t) {
        if (f.at(0.1)) {
          FX.slash(f.x + f.facing * 30, f.y - 70, { r: 84, a0: -Math.PI * 0.9, a1: Math.PI * 1.05, dir: f.facing, color: VIO, w: 20, life: 0.32 });
          Au().play('swing');
        }
        if (f.at(0.18)) FX.ring(f.x + f.facing * 40, f.y - 70, { r0: 10, r1: 110, life: 0.3, color: VIO, w: 4 });
      },
    },
  ];
  const air = {
    dur: 0.38, cancel: 0.28, grav: 0.5, trail: 'blade', trailT: [0.02, 0.26],
    keys: [[0, K.airA], [0.06, K.airA], [0.26, K.airB], [0.38, PO.fall]],
    hits: [{ t: 0.1, life: 0.14, ox: 22, oy: -62, hw: 60, hh: 58, dmg: 28, kb: [280, -280], stun: 0.35 }],
    fx(f) { if (f.at(0.08)) { FX.slash(f.x + f.facing * 10, f.y - 62, { r: 76, a0: -Math.PI, a1: Math.PI, dir: f.facing, color: VIO, w: 16, life: 0.26 }); Au().play('swing'); } },
  };

  const introKeys = [[0, K.float], [0.5, K.float], [0.8, K.castUp, U.ease.out], [1.1, K.cutin], [1.4, K.idle]];

  // ---------------- definition ----------------
  // ---------------- CPU game plan: gravity is a leash. Pull them in, float them up, slam them down ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy, dir = c.dir;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // weightless and drifting: go up after them
    if (o.floatT > 0 && !o.onGround && o.isHit() && dist < 300 && f.jumps > 0 && r < 0.7) { ai.juggle(dir); return true; }
    // close: switch gravity off
    if (dist < 200 && Math.abs(dy) < 120 && ai.ok(1) && r < 0.4) { ai.press('ab', 1); return true; }
    // out at range: the tether yanks them in for the staff, guard or no guard
    if (dist > 220 && dist < 640 && Math.abs(dy) < 260 && ai.ok(4) && (guarding || c.rec > 0 || r < 0.35)) { ai.press('ab', 4); return true; }
    // a turtle: the column comes down straight through the guard
    if (guarding && dist > 120 && ai.ok(2) && r < 0.6) { ai.press('ab', 2); return true; }
    // moons up before going in
    if (ai.ok(3) && (!f.moons || f.moons.dead) && dist > 250 && r < 0.3) { ai.press('ab', 3); return true; }
    return false;
  }

  const ORBIT = {
    id: 'orbit',
    name: 'ORBIT',
    title: 'The Pull of Stars',
    kanji: '重',
    element: 'gravity',
    elementRGB: VIO,
    ghostColor: 'rgb(123,82,224)',
    trailRGB: VIO,
    bio: 'Fell out of the night sky as a child and has never quite agreed with gravity since. Calm, curious, and always a little bit floating. Fights to find out where the stars went.',
    style: { color: '#7b52e0', colorBack: '#5d3bb8', glowRGB: VIO, width: 6.0 },
    colors: { main: '#7b52e0', light: '#e2d8ff', dark: '#3e2685' },
    stats: { hp: 930, speed: 500, jump: 1080 },
    blade: { len: 62, ang: 1.35 },
    weapon: 'staff',
    ai: { range: [140, 460], abilityRate: 1.6, retreat: 0.35, antiProj: 3, think },
    bounce: 3,
    poses: { lock: K.lock, idle: K.idle, cutin: K.cutin, charge: K.castUp, portrait: K.portrait, victory: K.victory, runArms: [-0.5, 0.7, 0.3, 1.4] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { weapon: drawStaff },
    ambient(f, dt) {
      const p = f.pup;
      f.dmgMult = SL.vsHuman(f) ? 0.8 : 1;
      if (f.state !== 'intro' && p.bladeA < 1) p.bladeA = Math.min(1, p.bladeA + dt * 3);
      // Orbit's feet never quite touch the floor
      if (Math.random() < dt * 3 && f.onGround) FX.add({ type: 'glow', x: f.x + U.rand(-14, 14), y: f.y - 2, vy: U.rand(-40, -15), life: 0.6, size: 4, size1: 1, color: VIO_L });
    },
    dashFx(f) { FX.ring(f.x, f.y - 60, { r0: 60, r1: 6, life: 0.22, color: VIO, w: 4 }); Au().play('whoosh', 0.6); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      tmp[12] = t < 0.7 ? -50 * (1 - t / 0.7) : 0;
      f.pup.bladeA = U.clamp((t - 0.6) / 0.3, 0, 1);
      if (f.at(0.75)) { FX.ring(f.x, f.y - 2, { r0: 10, r1: 90, life: 0.35, color: VIO, w: 5, flat: 0.3 }); Au().play('chime'); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, K.victory);
      tmp[12] = -10 - Math.sin(t * 2) * 6;
      if (Math.random() < 0.2) SL.Elements.gravity.mote(f.x + U.rand(-90, 90), f.y - U.rand(0, 160), 0, -30);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(ORBIT);
  SL.OrbitKit = { drawOrb, VIO };
})();
