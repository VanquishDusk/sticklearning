/* =====================================================================
   RUCKET — The Walking Armory (guns)
   A bouncy, chaotic ranged shooter. Triple jump, springs off hard
   landings, and pulls a different gun out of nowhere for every move:
   dual pistols, a shotgun with a recoil that throws him across the
   arena, rocket jumps, a minigun, and a Lucky Draw from the gun box.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const TEAL = '24,169,153';
  const BRASS = '#e8b84a';
  const HALF = Math.PI / 2;

  // ---------------- element ----------------
  SL.Elements.gun = {
    rgb: '255,206,70', card: 'ember', sfx: 'hit',
    hit(x, y, p) { FX.sparks(x, y, Math.round(5 + 4 * p), '255,214,80', undefined, 0, 520); },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 50, life: 0.25, color: TEAL, w: 4, flat: 0.35 }); },
    mote(x, y, vx, vy) { casing(x, y, vx * 0.3, vy * 0.3); },
  };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.1, -0.1, 1.25, 0.95, 0.95, 1.15, 0.42, -0.6, -0.36, -0.32),
    shoot: P(0.12, -0.05, HALF, 0, 0.6, 1.3, 0.5, -0.55, -0.4, -0.3),
    shootB: P(0.12, -0.05, 0.7, 1.2, HALF, 0, 0.5, -0.55, -0.4, -0.3),
    shotgun: P(0.2, -0.05, HALF, 0.05, 1.45, 0.25, 0.6, -0.6, -0.5, -0.3),
    recoil: P(-0.45, 0.3, 2.3, 0.2, 2.1, 0.3, 0.9, -1.2, 0.2, -0.9),
    airShoot: P(0.15, 0.25, 0.15, 0, -0.1, 0.05, 1.1, -1.7, 0.35, -1.1),
    downAim: P(0.4, 0.3, 0.45, 0, 0.3, 0.1, 0.7, -0.9, -0.5, -0.5),
    minigun: P(0.15, -0.1, 1.45, 0.1, 1.3, 0.25, 0.6, -0.65, -0.6, -0.2),
    cock: P(0.0, 0.1, 2.6, 1.6, 1.3, 1.6, 0.3, -0.3, -0.35, -0.2),
    flip: P(0.2, 0, 1.2, 1.2, 1.0, 1.2, 1.5, -2.2, 1.2, -2.0),
    cross: P(0.05, -0.2, 1.1, 2.3, 1.0, 2.4, 0.3, -0.25, -0.3, -0.2),
    victory: P(-0.05, -0.3, 2.9, 0.3, 2.7, 0.3, 0.2, -0.2, -0.45, -0.6),
    cutin: P(0.1, -0.15, HALF, 0, 2.7, 0.4, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.05, -0.2, 2.6, 1.6, 2.5, 1.6, 0.4, -0.5, -0.4, -0.3),
    dash: P(0.6, -0.4, -0.9, 0.5, -1.2, 0.5, 1.0, -1.5, -0.7, -0.5),
    portrait: P(0.05, -0.05, 0.4, 2.1, 0.15, 2.3, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- guns ----------------
  /** draw a gun in local space: +x along the barrel, hand at 0,0 */
  function gunShape(ctx, type, s, t, fl) {
    const R = (x, y, w, h, c) => { ctx.fillStyle = c || INK; ctx.fillRect(x * s, y * s, w * s, h * s); };
    switch (type) {
      case 'shotgun':
        ctx.fillStyle = '#8a5a2b';
        ctx.beginPath(); ctx.moveTo(-24 * s, -3 * s); ctx.lineTo(-6 * s, -7 * s); ctx.lineTo(-6 * s, 1 * s); ctx.lineTo(-24 * s, 5 * s); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.stroke();
        R(-7, -8, 18, 8); R(9, -7, 28, 4); R(14, -3, 13, 4, '#8a5a2b');
        break;
      case 'minigun': {
        R(-16, -13, 28, 17);
        R(-12, -10, 20, 3, 'rgb(' + TEAL + ')');
        const sp = (t * 40) % 3;
        for (let i = 0; i < 3; i++) R(12, -12 + ((i + sp) % 3) * 4.5, 34, 3);
        R(44, -13, 4, 15);
        ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(-6 * s, 10 * s, 6 * s, 0, TAU); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s; ctx.stroke();
        break;
      }
      case 'rocket':
        R(-30, -14, 64, 12);
        R(-18, -14, 6, 12, 'rgb(' + TEAL + ')');
        R(30, -16, 6, 16);
        if (!fl) { ctx.fillStyle = '#e0483a'; ctx.beginPath(); ctx.moveTo(36 * s, -13 * s); ctx.lineTo(44 * s, -8 * s); ctx.lineTo(36 * s, -3 * s); ctx.closePath(); ctx.fill(); }
        R(-4, -2, 5, 8);
        break;
      case 'bigone':
        R(-50, -30, 120, 28);
        R(-30, -30, 10, 28, 'rgb(' + TEAL + ')');
        R(-6, -30, 4, 28, '#ffffff');
        R(66, -36, 16, 40);
        R(-14, -2, 9, 16);
        R(-40, -2, 18, 10, '#8a5a2b');
        break;
      case 'rail': {
        R(-16, -8, 60, 6);
        const glow = 0.5 + 0.5 * Math.sin(t * 30);
        for (let i = 0; i < 4; i++) R(4 + i * 9, -11, 5, 12, fl ? 'rgba(74,227,255,' + (0.6 + 0.4 * glow) + ')' : '#4ae3ff');
        R(-3, -2, 5, 8);
        break;
      }
      case 'grenade':
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(2 * s, -5 * s, 9 * s, 0, TAU); ctx.fill();
        ctx.fillStyle = '#5b7a3a'; ctx.beginPath(); ctx.arc(2 * s, -5 * s, 5 * s, 0, TAU); ctx.fill();
        R(8, -10, 22, 8);
        R(-3, -1, 5, 8);
        break;
      case 'bouncer':
        ctx.fillStyle = '#ff6fb1'; ctx.beginPath(); ctx.ellipse(6 * s, -6 * s, 14 * s, 7 * s, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.stroke();
        R(18, -8, 10, 5, '#ffd23a');
        R(-3, -1, 5, 8);
        break;
      case 'confetti':
        ctx.fillStyle = '#ffd23a';
        ctx.beginPath(); ctx.moveTo(-8 * s, -8 * s); ctx.lineTo(28 * s, -17 * s); ctx.lineTo(28 * s, 7 * s); ctx.lineTo(-8 * s, 2 * s); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.stroke();
        R(4, -10, 4, 10, '#e0483a'); R(14, -13, 4, 16, 'rgb(' + TEAL + ')');
        R(-3, -1, 5, 8);
        break;
      default: // pistol
        R(-4, -7, 19, 6);
        R(-2, -6, 13, 2, 'rgb(' + TEAL + ')');
        R(-3, -2, 6, 9);
    }
  }
  function drawGun(ctx, type, e, h, J, t, fl, scale) {
    if (!type) return;
    const a = Math.atan2(h.y - e.y, h.x - e.x);
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(a);
    if (Math.cos(a) < 0) ctx.scale(1, -1);
    gunShape(ctx, type, J.s * (scale || 1), t, fl);
    ctx.restore();
  }
  /** world position + angle of a hand's muzzle */
  function muzzle(f, hand, len) {
    const J = f.pup.J, e = hand === 'B' ? J.eB : J.eF, h = hand === 'B' ? J.hB : J.hF;
    const a = Math.atan2(h.y - e.y, h.x - e.x);
    const up = Math.cos(a) < 0 ? 1 : -1;
    return { x: h.x + Math.cos(a) * len - Math.sin(a) * 4 * up, y: h.y + Math.sin(a) * len + Math.cos(a) * 4 * up, a };
  }
  /** aim angle (+ = up) from the shoulder to a point, as an arm angle */
  function aimArm(f, tx, ty) {
    const J = f.pup.J;
    const dx = Math.max(40, Math.abs(tx - J.sh.x)), dy = J.sh.y - ty;
    return HALF + U.clamp(Math.atan2(dy, dx), -1.25, 1.25);
  }
  const AIM = new Array(14).fill(0);
  function aimPose(f, base, both) {
    const o = f.opp, c = o.center(), p = SL.copyPose(AIM, base);
    const a = aimArm(f, c.x, c.y);
    p[2] = a; p[3] = 0;
    if (both) { p[4] = a - 0.06; p[5] = 0.05; }
    return p;
  }

  // ---------------- FX helpers ----------------
  function casing(x, y, vx, vy) {
    FX.add({ type: 'rock', x, y, vx: vx || U.rand(-140, -60), vy: vy || U.rand(-380, -220), ay: 1700, rot: Math.random() * 6, vr: U.rand(-25, 25), life: 0.9, size: 3, fill: BRASS, color: '28,27,31', add: false, floor: -2 });
  }
  function flash(x, y, a, big) {
    FX.add({ type: 'star', x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, size: big ? 34 : 16, life: big ? 0.09 : 0.06, color: '255,214,80', rot: Math.random() * 6, add: false });
    FX.add({ type: 'hot', x, y, size: big ? 40 : 18, life: 0.06, color: '255,250,220' });
  }
  function smoke(x, y, n, sz) {
    for (let i = 0; i < n; i++) FX.add({ type: 'smoke', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-60, 60), vy: U.rand(-90, -20), drag: 2, life: U.rand(0.5, 0.9), size: sz || 10, size1: (sz || 10) * 2.6, color: '150,146,140', add: false, alpha: 0.5, layer: 1 });
  }
  /** a fast tracer round */
  function bullet(f, x, y, a, o) {
    return f.proj(Object.assign({
      x, y, vx: Math.cos(a) * 1700, vy: Math.sin(a) * 1700, r: 8, life: 0.8, dmg: 7, kb: [60, -30], stun: 0.18, clashable: false, element: 'gun', kbDir: U.sign(Math.cos(a)) || f.facing,
      render(ctx, p) {
        const sp = Math.hypot(p.vx, p.vy) || 1, L = Math.min(60, p.t * 1700) + 6, ux = p.vx / sp, uy = p.vy / sp;
        ctx.lineCap = 'round';
        for (const [w, c] of [[6, INK], [3.5, '#ffd23a'], [1.4, '#ffffff']]) {
          ctx.strokeStyle = c; ctx.lineWidth = w;
          ctx.beginPath(); ctx.moveTo(p.x - ux * L, p.y - uy * L); ctx.lineTo(p.x, p.y); ctx.stroke();
        }
      },
      onDie(p, m, why) { if (why === 'ground') FX.sparks(p.x, -2, 4, '255,214,80', -HALF, 1.2, 300); },
    }, o || {}));
  }
  function shoot(f, hand, len, o, big) {
    const mz = muzzle(f, hand, len);
    bullet(f, mz.x, mz.y, mz.a, o);
    flash(mz.x, mz.y, mz.a, big);
    const J = f.pup.J, h = hand === 'B' ? J.hB : J.hF;
    casing(h.x, h.y - 4, -f.facing * U.rand(60, 160));
    Au().play('gun', big ? 1.2 : 0.8);
    return mz;
  }
  /** explosion: hurts the foe only, launches, scorches the floor */
  function boom(f, m, x, y, r, dmg, o) {
    m.addHitbox(Object.assign({ owner: f, x, y, hw: r, hh: r * 0.85, life: 0.08, dmg, kb: [420, -640], launch: true, kbDir: 'away', element: 'gun', heavy: true, clash: false }, o || {}));
    FX.fireBurst(x, y, Math.round(r / 6), r * 3.2, r / 80);
    FX.ring(x, y, { r0: 10, r1: r * 1.7, life: 0.3, color: '255,214,80', w: 7 });
    FX.ring(x, y, { r0: 10, r1: r * 1.3, life: 0.25, color: '255,255,255', w: 4 });
    smoke(x, y, 6, r * 0.2);
    if (y > -40) { FX.decal(x, 0, r * 0.8, 'scorch', 6); FX.debris(x, 0, 6, '120,110,100'); }
    m.cam.shake(6 + r * 0.06);
    Au().play('boom', 0.55 + r / 300);
  }

  // ---------------- icons ----------------
  const ICON = (type, sc, x, y) => function (ctx, s) {
    ctx.save();
    ctx.translate((x || 0) * s, (y || 0) * s);
    gunShape(ctx, type, s * (sc || 0.022), 0, false);
    ctx.restore();
  };
  const ICONS = {
    tap(ctx, s) { ICON('pistol', 0.022, -0.2, -0.05)(ctx, s); ICON('pistol', 0.022, 0.05, 0.25)(ctx, s); },
    boom: ICON('shotgun', 0.014, 0.02, 0.1),
    rjump(ctx, s) {
      ICON('rocket', 0.011, 0, 0.12)(ctx, s);
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.moveTo(-0.3 * s, -0.15 * s); ctx.lineTo(-0.3 * s, -0.45 * s); ctx.lineTo(-0.42 * s, -0.33 * s); ctx.moveTo(-0.3 * s, -0.45 * s); ctx.lineTo(-0.18 * s, -0.33 * s); ctx.stroke();
    },
    mini: ICON('minigun', 0.01, -0.05, 0.08),
    lucky(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.strokeRect(-0.32 * s, -0.32 * s, 0.64 * s, 0.64 * s);
      ctx.font = '900 ' + Math.round(0.55 * s) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 0.03 * s);
      ctx.textBaseline = 'alphabetic';
    },
    arsenal(ctx, s) { ICON('pistol', 0.016, -0.3, -0.2)(ctx, s); ICON('shotgun', 0.009, 0.1, -0.25)(ctx, s); ICON('rocket', 0.007, -0.05, 0.12)(ctx, s); ICON('minigun', 0.006, 0.18, 0.32)(ctx, s); },
  };

  // ---------------- projectiles ----------------
  function rocket(f, x, y, a) {
    const o = f.opp;
    return f.proj({
      x, y, vx: Math.cos(a) * 820, vy: Math.sin(a) * 820, r: 14, life: 2.2, dmg: 6, stun: 0.2, element: 'gun', groundDie: true, homing: 1.4, target: o,
      onUpdate(p) {
        const sp = Math.hypot(p.vx, p.vy) || 1;
        if (sp < 1400) { p.vx *= 1.02; p.vy *= 1.02; }
        if (Math.random() < 0.8) FX.add({ type: 'smoke', x: p.x - (p.vx / sp) * 20, y: p.y - (p.vy / sp) * 20, vx: U.rand(-20, 20), vy: U.rand(-20, 20), drag: 2, life: 0.6, size: 8, size1: 22, color: '170,166,160', add: false, alpha: 0.5, layer: 0 });
        FX.add({ type: 'fire', x: p.x - (p.vx / sp) * 18, y: p.y - (p.vy / sp) * 18, life: 0.12, size: 12, size1: 3 });
      },
      render(ctx, p) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = INK; ctx.fillRect(-20, -6, 28, 12);
        ctx.fillStyle = '#e0483a'; ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(20, 0); ctx.lineTo(8, 6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = 'rgb(' + TEAL + ')'; ctx.fillRect(-14, -6, 5, 12);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-20, -6); ctx.lineTo(-27, -11); ctx.lineTo(-20, 0); ctx.lineTo(-27, 11); ctx.lineTo(-20, 6); ctx.fill();
        ctx.restore();
      },
      onDie(p, m) { boom(p.owner, m, p.x, Math.min(p.y, -20), 120, 42); },
    });
  }
  function grenade(f, x, y, vx, vy, fuse) {
    return f.proj({
      x, y, vx, vy, r: 11, gravity: 1700, life: 3, fuse, dmg: 4, stun: 0.15, element: 'gun', groundDie: false, pierce: false, bounces: 0,
      onUpdate(p, dt, m) {
        if (p.y > -10 && p.vy > 0) { p.y = -10; p.vy = -Math.abs(p.vy) * 0.45; p.vx *= 0.6; p.bounces++; Au().play('clang', 0.25); }
        if (p.x < 30 || p.x > m.arena.width - 30) p.vx = -p.vx;
        if (p.t > p.fuse) p.die(m, 'fuse');
      },
      render(ctx, p) {
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, TAU); ctx.fill();
        ctx.fillStyle = '#5b7a3a'; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, TAU); ctx.fill();
        ctx.fillStyle = Math.sin(p.t * (10 + p.t * 30)) > 0 ? '#ff3b2f' : '#ffd23a';
        ctx.beginPath(); ctx.arc(p.x, p.y - 12, 3.5, 0, TAU); ctx.fill();
      },
      onDie(p, m) { boom(p.owner, m, p.x, Math.min(p.y, -24), 95, 28); },
    });
  }
  const BALL_COL = ['#ff6fb1', '#ffd23a', '#4ae3ff', '#8ee04a', '#ff8a3a'];
  function ball(f, x, y, vx, vy, i) {
    return f.proj({
      x, y, vx, vy, r: 13, gravity: 1500, life: 3.4, dmg: 9, kb: [160, -260], stun: 0.25, element: 'gun', groundDie: false, col: BALL_COL[i % BALL_COL.length], clashable: false,
      onUpdate(p, dt, m) {
        if (p.y > -14 && p.vy > 0) { p.y = -14; p.vy = -Math.max(780, Math.abs(p.vy) * 0.95); Au().play('boing', 0.25); }
        const W = m.arena.width;
        if ((p.x < 26 && p.vx < 0) || (p.x > W - 26 && p.vx > 0)) { p.vx = -p.vx; Au().play('boing', 0.2); }
      },
      render(ctx, p) {
        const sq = 1 + Math.max(0, (p.y + 30) / 30) * 0.25;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(sq, 1 / sq);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.fill();
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-4, -4, 4, 0, TAU); ctx.fill();
        ctx.restore();
      },
      onDie(p) { FX.sparks(p.x, p.y, 8, '255,255,255'); },
    });
  }
  /** a straight railgun beam (visual only; the damage is a hitbox) */
  class Beam {
    constructor(x0, y0, x1, y1, w, life, col) { this.kind = 'fx'; this.layer = 'front'; this.x0 = x0; this.y0 = y0; this.x1 = x1; this.y1 = y1; this.w = w; this.life = life; this.t = 0; this.dead = false; this.col = col || '74,227,255'; }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const k = this.t / this.life, w = this.w * (1 - k * 0.7);
      ctx.lineCap = 'round';
      for (const [ww, c] of [[w + 6, INK], [w, 'rgb(' + this.col + ')'], [w * 0.4, '#ffffff']]) {
        ctx.globalAlpha = 1 - k * k;
        ctx.strokeStyle = c; ctx.lineWidth = ww;
        ctx.beginPath(); ctx.moveTo(this.x0, this.y0); ctx.lineTo(this.x1, this.y1); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---------------- abilities ----------------
  const LUCKY = ['rail', 'grenade', 'bouncer', 'confetti'];
  const LUCKY_NAME = { rail: 'RAILGUN!', grenade: 'GRENADE LAUNCHER!', bouncer: 'BOUNCY BALL GUN!', confetti: 'PARTY CANNON!' };

  const abilities = [
    {
      id: 'tap', name: 'Double Tap', cd: 3,
      desc: 'Spring into the air and empty both pistols at the foe, eight shots, hanging on the recoil.',
      icon: ICONS.tap,
      ai: { range: [120, 900], w: 1.2 },
      start(f) {
        f.vx = -f.facing * 120;
        f.vy = f.onGround ? -720 : -300;
        f.onGround = false;
        f.grav = 0.6;
        f.d.n = 0;
        Au().play('boing', 0.6);
      },
      update(f, t, dt) {
        f.face();
        if (t > 0.18) f.grav = 0.12;
        f.pose(aimPose(f, K.shoot, true), 40);
        f.pup.fx.gun = 'pistol';
        f.pup.fx.gun2 = 'pistol';
        if (t > 0.18 && f.d.n < 8 && t >= 0.18 + f.d.n * 0.07) {
          const hand = f.d.n % 2 ? 'B' : 'F';
          f.d.n++;
          shoot(f, hand, 22, { dmg: 10 });
          f.vy = Math.min(f.vy, 0) - 40;
        }
        if (t >= 0.82 || (f.onGround && t > 0.3)) { f.grav = 1; return true; }
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'boom', name: 'Boomstick', cd: 4.5,
      desc: 'A point-blank shotgun blast: seven pellets and a recoil that throws him across the arena.',
      icon: ICONS.boom,
      ai: { range: [0, 320], w: 1.4 },
      start(f) { f.vx = 0; f.pup.fx.gun = 'shotgun'; f.pup.fx.gun2 = null; Au().play('clang', 0.4); },
      update(f, t, dt, m) {
        f.pup.fx.gun = 'shotgun';
        f.pup.fx.gun2 = null;
        if (t < 0.2) { f.pose(aimPose(f, K.shotgun, true), 30); return false; }
        if (f.at(0.2)) {
          const mz = muzzle(f, 'F', 40);
          for (let i = 0; i < 7; i++) bullet(f, mz.x, mz.y, mz.a + (i - 3) * 0.075 + U.rand(-0.02, 0.02), { dmg: 10, life: 0.3, kb: [300, -200], stun: 0.3, r: 12 });
          f.hitbox({ ox: 70, oy: -70, hw: 60, hh: 46, life: 0.06, dmg: 18, kb: [520, -480], launch: true, clash: false });
          flash(mz.x, mz.y, mz.a, true);
          smoke(mz.x, mz.y, 6, 12);
          FX.sparks(mz.x, mz.y, 14, '255,214,80', mz.a, 0.5, 900);
          casing(f.pup.J.hF.x, f.pup.J.hF.y, -f.facing * 140);
          m.cam.shake(9);
          m.cam.zoomPunch(0.04);
          Au().play('shotgun', 1);
          // the recoil: off he goes
          f.vx = -f.facing * 760;
          f.vy = -560;
          f.onGround = false;
          f.flipT = 0;
        }
        f.pose(K.recoil, 18);
        if (t >= 0.62 || (f.onGround && t > 0.35)) return true;
        return false;
      },
    },
    {
      id: 'rjump', name: 'Rocket Jump', cd: 6.5,
      desc: 'Blast the floor to launch himself sky-high, then fire a homing rocket down at the foe.',
      icon: ICONS.rjump,
      ai: { range: [150, 1200], w: 1.0, ground: true },
      ground: true,
      start(f) { f.vx = 0; f.pup.fx.gun = 'rocket'; f.pup.fx.gun2 = null; Au().play('clang', 0.4); },
      update(f, t, dt, m) {
        f.pup.fx.gun = 'rocket';
        f.pup.fx.gun2 = null;
        if (t < 0.16) { f.pose(K.downAim, 30); return false; }
        if (f.at(0.16)) {
          boom(f, m, f.x + f.facing * 26, -14, 70, 16);
          f.vy = -1550;
          f.vx = f.facing * 120;
          f.onGround = false;
          f.inv = 0.2;
          f.pup.fx.loaded = false;
          Au().play('rocket', 0.8);
        }
        if (t < 0.55) { f.pose(K.flip, 16); f.grav = 1; return false; }
        f.grav = 0.12;
        f.vy *= 0.9;
        f.face();
        f.pose(aimPose(f, K.shoot, true), 40);
        if (f.at(0.7)) {
          const mz = muzzle(f, 'F', 44);
          rocket(f, mz.x, mz.y, mz.a);
          flash(mz.x, mz.y, mz.a, true);
          smoke(f.pup.J.hF.x - Math.cos(mz.a) * 40, f.pup.J.hF.y - Math.sin(mz.a) * 40, 6, 10);
          f.vx = -Math.cos(mz.a) * 300;
          f.vy = -Math.sin(mz.a) * 300 - 100;
          Au().play('rocket', 1);
        }
        if (t >= 0.95) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'mini', name: 'Bullet Hell', cd: 8,
      desc: 'Spin up a minigun and hose the foe down. The recoil slowly pushes him back.',
      icon: ICONS.mini,
      ai: { range: [150, 800], w: 0.9, ground: true, cond: (f, o, d, dy) => Math.abs(dy) < 200 },
      ground: true,
      start(f) { f.vx = 0; f.d.n = 0; f.pup.fx.gun = 'minigun'; f.pup.fx.gun2 = null; Au().play('charge', 0.35); },
      update(f, t, dt, m) {
        f.pup.fx.gun = 'minigun';
        f.pup.fx.gun2 = null;
        f.face();
        f.pose(aimPose(f, K.minigun, true), 30);
        if (t < 0.35) { if (Math.random() < 0.4) smoke(f.pup.J.hF.x + f.facing * 40, f.pup.J.hF.y, 1, 5); return false; }
        if (t < 1.5) {
          if (t >= 0.35 + f.d.n * 0.045) {
            f.d.n++;
            const mz = muzzle(f, 'F', 50);
            bullet(f, mz.x, mz.y + U.rand(-3, 3), mz.a + U.rand(-0.06, 0.06), { dmg: 5, stun: 0.18, kb: [70, -10] });
            flash(mz.x, mz.y, mz.a, false);
            if (f.d.n % 2) casing(f.pup.J.hF.x, f.pup.J.hF.y, -f.facing * U.rand(80, 220), U.rand(-480, -260));
            Au().play('gun', 0.6);
          }
          f.vx = -f.facing * 110;
          m.cam.shake(2.5);
          return false;
        }
        smoke(f.pup.J.hF.x + f.facing * 40, f.pup.J.hF.y, 1, 8);
        f.vx = 0;
        return t >= 1.75;
      },
    },
    {
      id: 'lucky', name: 'Lucky Draw', cd: 5.5,
      desc: 'Pull a random gun out of the gun box: railgun, grenade launcher, bouncy ball gun or party cannon.',
      icon: ICONS.lucky,
      ai: { range: [100, 1000], w: 1.1 },
      start(f, m) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.2; }
        let g = U.pick(LUCKY);
        if (g === f.lastLucky) g = U.pick(LUCKY);
        f.lastLucky = g;
        f.d.gun = g;
        f.pup.fx.gun = null;
        f.pup.fx.gun2 = null;
        const J = f.pup.J;
        FX.ring(J.head.x, J.head.y - 50, { r0: 6, r1: 60, life: 0.3, color: TEAL, w: 5 });
        smoke(J.head.x, J.head.y - 40, 5, 8);
        Au().play('chime');
      },
      update(f, t, dt, m) {
        const g = f.d.gun, o = f.opp;
        if (t < 0.18) { f.pose(K.cock, 30); return false; }
        if (f.at(0.18)) { f.pup.fx.gun = g; m.callout(f, LUCKY_NAME[g]); Au().play('clang', 0.5); }
        f.pup.fx.gun = g;
        f.face();
        if (g === 'rail') {
          f.pose(aimPose(f, K.shotgun, true), 30);
          f.pup.fx.loaded = t < 0.62;
          if (t < 0.62) {
            const mz = muzzle(f, 'F', 44);
            if (Math.random() < 0.6) FX.add({ type: 'line', x: mz.x + U.rand(-60, 60), y: mz.y + U.rand(-60, 60), rot: Math.random() * TAU, len: 20, life: 0.1, size: 2, color: '74,227,255', add: false });
            if (f.at(0.2)) Au().play('charge', 0.3);
          }
          if (f.at(0.62)) {
            const mz = muzzle(f, 'F', 44), W = m.arena.width;
            const dx = Math.cos(mz.a), dy = Math.sin(mz.a);
            let L = 1400;
            if (dx > 0.01) L = Math.min(L, (W - 10 - mz.x) / dx); else if (dx < -0.01) L = Math.min(L, (10 - mz.x) / dx);
            if (dy > 0.01) L = Math.min(L, (-4 - mz.y) / dy);
            const x1 = mz.x + dx * L, y1 = mz.y + dy * L;
            // a straight beam: hit the foe if their body is close to the line
            const c = o.center(), u = U.clamp((c.x - mz.x) * dx + (c.y - mz.y) * dy, 0, L);
            const px = mz.x + dx * u, py = mz.y + dy * u;
            if (Math.hypot(c.x - px, c.y - py) < 70) m.addHitbox({ owner: f, x: c.x, y: c.y, hw: 30, hh: 50, life: 0.05, dmg: 44, kb: [520, -260], kbDir: U.sign(dx) || f.facing, guardBreak: true, heavy: true, element: 'gun', clash: false });
            m.addEnt(new Beam(mz.x, mz.y, x1, y1, 22, 0.35));
            FX.sparks(x1, y1, 16, '74,227,255', undefined, 0, 700);
            flash(mz.x, mz.y, mz.a, true);
            m.flash('210,250,255', 0.3);
            m.cam.shake(12);
            f.vx = -f.facing * 520;
            Au().play('zap', 1.2);
            Au().play('shotgun', 0.8);
          }
          if (t >= 0.95) { f.grav = 1; return true; }
        } else if (g === 'grenade') {
          f.pose(aimPose(f, K.shoot, false), 30);
          for (let i = 0; i < 3; i++) if (f.at(0.22 + i * 0.13)) {
            const mz = muzzle(f, 'F', 30), d = Math.abs(o.x - f.x);
            const sp = U.clamp(d * 1.25, 380, 1100) * (0.8 + i * 0.18);
            grenade(f, mz.x, mz.y, f.facing * sp, -620 - i * 80, 1.05 + i * 0.12);
            flash(mz.x, mz.y, mz.a, false);
            Au().play('thunk', 0.9);
          }
          if (t >= 0.75) { f.grav = 1; return true; }
        } else if (g === 'bouncer') {
          f.pose(aimPose(f, K.shoot, false), 30);
          for (let i = 0; i < 5; i++) if (f.at(0.2 + i * 0.08)) {
            const mz = muzzle(f, 'F', 30);
            ball(f, mz.x, mz.y, f.facing * U.rand(520, 820), U.rand(-700, -200), i);
            Au().play('boing', 0.6);
          }
          if (t >= 0.7) { f.grav = 1; return true; }
        } else {
          f.pose(aimPose(f, K.shotgun, true), 30);
          if (f.at(0.38)) {
            const mz = muzzle(f, 'F', 30);
            f.hitbox({ ox: 130, oy: -70, hw: 120, hh: 70, life: 0.08, dmg: 30, kb: [720, -560], launch: true, kbDir: 'facing', clash: false });
            for (let i = 0; i < 60; i++) {
              const a = mz.a + U.rand(-0.45, 0.45), sp = U.rand(300, 1100);
              FX.add({ type: 'petal', x: mz.x, y: mz.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 2.2, ay: 260, rot: Math.random() * 6, vr: U.rand(-10, 10), life: U.rand(1, 1.8), size: U.rand(4, 7), color: U.pick(['255,111,177', '255,210,58', '74,227,255', '142,224,74', '255,138,58']), add: false });
            }
            flash(mz.x, mz.y, mz.a, true);
            smoke(mz.x, mz.y, 4, 10);
            m.cam.shake(10);
            f.vx = -f.facing * 400;
            Au().play('boom', 0.6);
            Au().play('cheer', 0.5);
          }
          if (t >= 0.8) { f.grav = 1; return true; }
        }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.fx.loaded = false; },
    },
  ];

  // ---------------- ultimate: Full Arsenal ----------------
  const ARSENAL = ['pistol', 'shotgun', 'minigun', 'rocket', 'rail', 'pistol', 'grenade', 'shotgun', 'bouncer', 'minigun', 'confetti', 'rail'];
  class Crate {
    constructor(c) {
      this.kind = 'fx'; this.layer = 'back'; this.c = c; this.t = 0; this.dead = false;
      this.x = c.f.x - c.f.facing * 150; this.y = -900; this.open = 0; this.guns = [];
    }
    update(dt, m) {
      this.t += dt;
      if (this.y < 0) { this.y = Math.min(0, this.y + 2600 * dt); if (this.y >= 0) { FX.dust(this.x, 0, 14); FX.debris(this.x, 0, 8, '201,154,91'); m.cam.shake(12); Au().play('heavy'); } }
      const f = this.c.f, o = this.c.o;
      for (const g of this.guns) {
        g.x = U.damp(g.x, g.tx, 7, dt);
        g.y = U.damp(g.y, g.ty + Math.sin(this.t * 3 + g.i) * 6, 7, dt);
        const c = o.center();
        g.a = Math.atan2(c.y - g.y, c.x - g.x);
        g.kick = Math.max(0, g.kick - dt * 8);
      }
      if (this.t > 7) this.dead = true;
    }
    spill(f) {
      const dir = f.facing;
      ARSENAL.forEach((type, i) => {
        const k = i / (ARSENAL.length - 1);
        const ang = Math.PI * (0.15 + 0.7 * k);
        this.guns.push({ type, i, x: this.x, y: -40, tx: f.x - dir * Math.cos(ang) * 260 * (0.7 + (i % 2) * 0.35), ty: -110 - Math.sin(ang) * 300, a: 0, kick: 0 });
      });
    }
    fire(m, g) {
      const c = this.c.o.center();
      const mx = g.x + Math.cos(g.a) * 40, my = g.y + Math.sin(g.a) * 40;
      FX.add({ type: 'line', x: mx, y: my, rot: Math.atan2(c.y + U.rand(-30, 30) - my, c.x - mx), len: Math.hypot(c.x - mx, c.y - my), life: 0.05, size: 3, color: '255,214,80', add: false });
      flash(mx, my, g.a, g.type === 'rocket' || g.type === 'shotgun');
      g.kick = 1;
      if (Math.random() < 0.5) casing(g.x, g.y, U.rand(-120, 120));
    }
    draw(ctx, m) {
      // the crate
      if (this.open < 1) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.globalAlpha = 1 - this.open;
        ctx.fillStyle = '#c99a5b';
        ctx.fillRect(-70, -120, 140, 120);
        ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.strokeRect(-70, -120, 140, 120);
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-70, -120); ctx.lineTo(70, 0); ctx.moveTo(70, -120); ctx.lineTo(-70, 0); ctx.stroke();
        ctx.fillStyle = INK; ctx.font = 'italic 70px ' + SL.UI.FONT; ctx.textAlign = 'center';
        ctx.fillText('?', 0, -34);
        ctx.restore();
      }
      const fake = { s: 1.55 };
      for (const g of this.guns) {
        ctx.save();
        ctx.translate(g.x - Math.cos(g.a) * g.kick * 10, g.y - Math.sin(g.a) * g.kick * 10);
        ctx.rotate(g.a);
        if (Math.cos(g.a) < 0) ctx.scale(1, -1);
        gunShape(ctx, g.type, fake.s, this.t, false);
        ctx.restore();
      }
    }
  }
  class Reticle {
    constructor(o) { this.kind = 'fx'; this.layer = 'front'; this.o = o; this.t = 0; this.dead = false; this.life = 2.6; }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const c = this.o.center(), k = Math.min(1, this.t * 4), r = 90 - 40 * k;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(this.t * 2);
      ctx.globalAlpha = Math.min(1, (this.life - this.t) * 3);
      for (const [w, col] of [[7, INK], [3.5, '#ff3b2f']]) {
        ctx.strokeStyle = col; ctx.lineWidth = w;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.beginPath();
        for (let i = 0; i < 4; i++) { const a = i * HALF; ctx.moveTo(Math.cos(a) * (r - 18), Math.sin(a) * (r - 18)); ctx.lineTo(Math.cos(a) * (r + 18), Math.sin(a) * (r + 18)); }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  const ultimate = {
    name: 'Full Arsenal',
    kanji: '弾幕全開',
    desc: 'A crate of guns drops from the sky and every one opens fire. Then out comes the big one. Once per match.',
    icon: ICONS.arsenal,
    start(c, m) {
      c.d = { last: 0 };
      c.f.grav = 0;
      c.f.pup.fx.gun = 'pistol';
      Au().play('whoosh');
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      // ---- boing, boing, the crate lands ----
      if (t < 0.7) {
        f.facing = dir;
        f.y = -Math.abs(Math.sin((t / 0.35) * Math.PI)) * 110;
        f.onGround = f.y > -2;
        f.pose(f.y < -40 ? K.flip : PO.land, 30);
        if (!d.crate && t > 0.15) { d.crate = m.addEnt(new Crate(c)); Au().play('whoosh'); }
        if (Math.floor(t / 0.35) !== d.b) { d.b = Math.floor(t / 0.35); Au().play('boing', 0.8); }
        m.focus = { x: f.x - dir * 80, y: -220, z: 1.0, k: 5 };
        return false;
      }
      if (!d.open) {
        d.open = true;
        f.y = 0; f.onGround = true;
        d.crate.spill(f);
        d.crate.open = 1;
        FX.debris(d.crate.x, -60, 16, '201,154,91');
        smoke(d.crate.x, -60, 10, 18);
        Au().play('boom', 0.6);
        Au().play('clang', 0.8);
        o.setState('ultVictim', true);
        o.vx = o.vy = 0;
        o.face();
        m.addEnt(new Reticle(o));
      }
      // ---- every gun, all at once ----
      if (t < 1.1) { f.pose(K.cross, 14); m.focus = { x: (f.x + o.x) / 2, y: -220, z: 0.85, k: 4 }; return false; }
      if (t < 2.9) {
        f.pose(aimPose(f, K.shoot, true), 30);
        f.pup.fx.gun = 'pistol'; f.pup.fx.gun2 = 'pistol';
        const G = d.crate.guns;
        for (let i = 0; i < 3; i++) d.crate.fire(m, G[(Math.random() * G.length) | 0]);
        if (Math.random() < 0.5) { const mz = muzzle(f, Math.random() < 0.5 ? 'F' : 'B', 22); flash(mz.x, mz.y, mz.a, false); }
        if (t - d.last >= 0.06) {
          d.last = t;
          m.ultHit(c, 3.5, { stop: 0.008, shake: 4, sfx: 'gun' });
          if (Math.random() < 0.3) Au().play('shotgun', 0.5);
          o.pup.set(SL.copyPose(o._tmp2, Math.random() < 0.5 ? PO.hurt : PO.hurt2), 50);
          o.x = U.clamp(o.x + dir * 30 * dt * 10, 140, W - 140);
        }
        m.focus = { x: (f.x + o.x) / 2, y: -230, z: 0.82, k: 4 };
        m.cam.shake(4);
        return false;
      }
      // ---- THE BIG ONE ----
      if (!d.big) {
        d.big = true;
        for (const g of d.crate.guns) smoke(g.x, g.y, 2, 10);
        d.crate.guns.length = 0;
        f.pup.fx.gun = 'bigone';
        f.pup.fx.gun2 = null;
        smoke(f.x, f.y - 70, 8, 14);
        Au().play('clang', 1);
        Au().play('charge', 0.6);
        m.callout(f, 'THE BIG ONE');
      }
      if (t < 3.5) {
        f.pose(aimPose(f, K.shotgun, true), 30);
        const mz = muzzle(f, 'F', 120);
        if (Math.random() < 0.8) {
          const a = Math.random() * TAU, r = U.rand(60, 120);
          FX.add({ type: 'line', x: mz.x + Math.cos(a) * r, y: mz.y + Math.sin(a) * r, rot: a + Math.PI, len: 30, vx: -Math.cos(a) * 300, vy: -Math.sin(a) * 300, life: 0.2, size: 3, color: '255,214,80', add: false });
        }
        m.focus = { x: f.x + dir * 120, y: f.y - 90, z: 1.3, k: 6 };
        return false;
      }
      if (!d.fire) {
        d.fire = true;
        d.fT = t;
        const mz = muzzle(f, 'F', 120), c2 = o.center();
        m.addEnt(new Beam(mz.x, mz.y, c2.x + dir * 900, c2.y, 90, 0.5, '255,214,80'));
        m.ultFinish(c, 125, dir * 1050, -680);
        m.impact(c2.x, c2.y, 0.14);
        m.flash('255,250,220', 0.9);
        FX.fireBurst(c2.x, c2.y, 30, 700, 1.6);
        FX.ring(c2.x, c2.y, { r0: 20, r1: 360, life: 0.5, color: '255,214,80', w: 12 });
        smoke(mz.x, mz.y, 14, 22);
        m.cam.shake(32);
        m.cam.zoomPunch(0.1);
        Au().play('boom', 1.3);
        Au().play('shotgun', 1.3);
        // the recoil sends him flying (and bouncing)
        f.vx = -dir * 900;
        f.vy = -760;
        f.onGround = false;
        d.bounces = 0;
      }
      // he bounces home
      f.vy += 2700 * dt;
      f.vx = U.damp(f.vx, 0, 1.5, dt);
      f.x = U.clamp(f.x + f.vx * dt, 40, W - 40);
      f.y += f.vy * dt;
      if (f.y >= 0) {
        f.y = 0;
        if (d.bounces < 2 && f.vy > 300) { d.bounces++; f.vy = -f.vy * 0.5; Au().play('boing', 0.8); FX.dust(f.x, 0, 6); }
        else { f.vy = 0; f.onGround = true; }
      }
      f.pose(f.onGround ? K.victory : K.flip, 14);
      f.pup.fx.gun = t < d.fT + 0.6 ? 'bigone' : 'pistol';
      m.focus = { x: (f.x + o.x) / 2, y: -240, z: 0.75, k: 4 };
      return t > d.fT + 1.3 && f.onGround;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.2, cancel: 0.1, lunge: 90,
      keys: [[0, K.idle], [0.05, K.shoot, U.ease.out], [0.2, K.shoot]],
      trail: 'handF', trailT: [0.02, 0.1],
      hits: [{ t: 0.06, life: 0.05, ox: 48, oy: -78, hw: 42, hh: 16, dmg: 13, kb: [120, -20], stun: 0.28 }],
      fx(f) { if (f.at(0.06)) shoot(f, 'F', 22, { dmg: 11 }); },
    },
    {
      dur: 0.22, cancel: 0.11, lunge: 90,
      keys: [[0, K.shoot], [0.05, K.shootB, U.ease.out], [0.22, K.shootB]],
      trail: 'handB', trailT: [0.02, 0.1],
      hits: [{ t: 0.06, life: 0.05, ox: 48, oy: -78, hw: 42, hh: 16, dmg: 13, kb: [140, -20], stun: 0.3 }],
      fx(f) { if (f.at(0.06)) shoot(f, 'B', 22, { dmg: 11 }); },
    },
    {
      dur: 0.5, cancel: 0.32, lunge: 60,
      keys: [[0, K.cock], [0.12, K.cock], [0.15, K.shotgun, U.ease.out], [0.3, K.recoil], [0.5, K.idle]],
      hits: [{ t: 0.15, life: 0.06, ox: 66, oy: -72, hw: 60, hh: 44, dmg: 30, kb: [480, -520], launch: true, heavy: true }],
      fx(f, t) {
        f.pup.fx.gun = 'shotgun';
        f.pup.fx.gun2 = null;
        if (f.at(0.15)) {
          const mz = muzzle(f, 'F', 40);
          flash(mz.x, mz.y, mz.a, true);
          smoke(mz.x, mz.y, 4, 10);
          FX.sparks(mz.x, mz.y, 10, '255,214,80', mz.a, 0.4, 800);
          f.vx = -f.facing * 420;
          f.m.cam.shake(6);
          Au().play('shotgun', 0.9);
        }
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.28, grav: 0.2,
    keys: [[0, K.airShoot], [0.42, K.airShoot]],
    hits: [{ t: 0.06, life: 0.06, ox: 10, oy: 20, hw: 40, hh: 40, dmg: 14, kb: [120, 200], stun: 0.3 }],
    fx(f, t) {
      // shooting straight down keeps him up in the air
      for (const k of [0.06, 0.16, 0.26]) if (f.at(k)) {
        shoot(f, 'F', 22, { dmg: 6 });
        shoot(f, 'B', 22, { dmg: 6 });
        f.vy = Math.min(f.vy, -260);
      }
    },
  };

  const introKeys = [[0, K.flip], [0.4, K.flip], [0.6, PO.land, U.ease.out], [0.8, K.cock], [1.1, K.cutin, U.ease.out], [1.45, K.idle]];

  // ---------------- definition ----------------
  // ---------------- CPU game plan: a gunslinger. Keep them at shooting range, and make them pay for every step closer ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy, dir = c.dir;
    const W = f.m.arena.width, cornered = f.x < 180 || f.x > W - 180;
    // in his face: the boomstick, and the recoil carries him clear
    if (dist < 150 && Math.abs(dy) < 90 && ai.ok(1) && r < 0.7) { ai.press('ab', 1); return true; }
    // cornered with them close: rocket jump out over their head
    if (cornered && dist < 230 && ai.ok(2) && r < 0.6) { ai.press('ab', 2); return true; }
    // rushed with the boomstick down: spring up out of reach and empty both pistols on the way
    if (dist < 220 && U.sign(o.vx) === -dir && Math.abs(o.vx) > 200 && ai.ok(0) && r < 0.5) { ai.press('ab', 0); return true; }
    // too close and nothing ready: dash back out to range
    if (dist < 170 && !cornered && !o.isHit() && f.dashCd <= 0 && r < 0.45) { ai.mx = -dir; ai.moveT = 0.3; ai.press('dash'); return true; }
    // sitting still behind a guard at range: hose it down
    if (o.state === 'block' && dist > 250 && dist < 700 && Math.abs(dy) < 120 && ai.ok(3) && r < 0.6) { ai.press('ab', 3); return true; }
    return false;
  }

  const RUCKET = {
    id: 'rucket',
    name: 'RUCKET',
    title: 'The Walking Armory',
    kanji: '弾',
    element: 'gun',
    elementRGB: TEAL,
    ghostColor: 'rgb(24,169,153)',
    trailRGB: TEAL,
    bio: 'Nobody knows where he keeps them all. He has never walked anywhere in his life — only bounced — and he names every single gun. The minigun is called Gerald.',
    style: { color: '#18a999', colorBack: '#0f8478', glowRGB: TEAL, width: 6.0 },
    colors: { main: '#14998a', light: '#b8f2ea', dark: '#0a4f47' },
    stats: { hp: 1400, speed: 560, jump: 1200, jumps: 3 },
    dash: { speed: 1400, dur: 0.2, cd: 0.5, air: 1 },
    ai: { range: [260, 640], abilityRate: 2.0, retreat: 0.6, dashRate: 1.0, poke: [160, 760], think },
    bouncy: true,
    bounce: 14,
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, dash: K.dash, victory: K.victory, runArms: [1.2, 0.9, 1.0, 1.1] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; drawGun(ctx, pup.fx.gun2 === undefined ? 'pistol' : pup.fx.gun2, J.eB, J.hB, J, pup.t, false); },
      front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; drawGun(ctx, pup.fx.gun === undefined ? 'pistol' : pup.fx.gun, J.eF, J.hF, J, pup.t, pup.fx.loaded); },
    },
    bounceFx(f) { Au().play('boing', 0.5); FX.ring(f.x, f.y, { r0: 6, r1: 60, life: 0.25, color: TEAL, w: 4, flat: 0.3 }); },
    jumpFx(f) { Au().play('boing', 0.6); FX.ring(f.x, f.y - 5, { r0: 6, r1: 50, life: 0.25, color: TEAL, w: 4, flat: 0.35 }); },
    ambient(f) {
      // back to the trusty pistols when he isn't using anything bigger
      if (f.state !== 'ability' && f.state !== 'ult' && !(f.state === 'attack' && f.atk === f.def.combo[2])) { f.pup.fx.gun = 'pistol'; f.pup.fx.gun2 = 'pistol'; f.pup.fx.loaded = false; }
      // he never really stands still: a little hop in his idle
      if (f.state === 'idle' && f.onGround && f.m.phase === 'fight' && Math.random() < 0.012) { f.vy = -380; f.onGround = false; f.setState('air'); }
    },
    dashFx(f) { smoke(f.x, f.y - 20, 4, 8); Au().play('boing', 0.4); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.6)) { Au().play('boing'); FX.dust(f.x, f.y, 6); }
      if (f.at(0.85)) Au().play('clang', 0.6);
      if (f.at(1.1)) { const mz = muzzle(f, 'F', 22); flash(mz.x, mz.y - 30, -HALF, false); Au().play('gun', 0.7); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, Math.floor(t * 2) % 2 ? K.victory : K.cross);
      if (f.at(0.3) || (t > 0.5 && Math.random() < 0.02)) { const J = f.pup.J; flash(J.hF.x, J.hF.y - 20, -HALF, false); casing(J.hF.x, J.hF.y); Au().play('gun', 0.6); }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(RUCKET);
  SL.GunKit = { drawGun, gunShape, casing, flash, smoke };
})();
