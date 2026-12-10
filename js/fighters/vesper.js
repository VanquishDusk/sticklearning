/* =====================================================================
   VESPER — The Reply (sonar)
   When Echo took her headphones off in the park and sang, the whole world
   sang back. One voice came from a lot further off than the rest: a cave in
   the hills, where somebody else has been hearing everything his whole
   life. Dusky violet, big ears, wings between his arms and his sides.
   Gimmicks:
   - PINGED: his sonar marks the foe for a few seconds. He can hear exactly
     where they are, so his dives home in on them, and his specials go
     straight through their guard.
   - ROOST: he flies up and hangs upside down from the top of the stage,
     out of reach, getting his breath back, and drops on them from there.
   - BITE: every bite heals him a little.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 1.6;
  const DUSK = '#5a4f72', DUSK_B = '#463d5c', WING = '#2f2840', EAR = '#e48fb4';
  const SONAR_RGB = '200,170,255', PINK_RGB = '255,143,190', WHITE = '255,255,255';
  const PING_T = 5, CEIL = -430, HANG_Y = -320;
  const SONAR = 0, ROOST = 1, DIVE = 2, COLONY = 3, REPLY = 4;

  // ---------------- poses ----------------
  const K = {
    idle: P(0.2, -0.05, 0.9, 1.6, 0.7, 1.7, 0.5, -0.6, -0.45, -0.3),
    spread: P(-0.05, -0.15, 2.1, 0.1, 1.9, 0.1, 0.4, -0.4, -0.4, -0.2),
    fold: P(0.2, 0.1, 0.3, 2.6, 0.2, 2.6, 0.5, -0.8, -0.2, -0.6),
    flapUp: P(0.0, -0.1, 2.9, 0.4, 2.8, 0.4, 0.3, -0.6, -0.3, -0.5),
    flapDown: P(0.1, 0.0, 1.3, 0.2, 1.2, 0.2, 0.3, -0.6, -0.3, -0.5),
    hang: P(0.0, 0.2, 0.4, 2.4, 0.3, 2.5, 0.05, -0.05, -0.05, -0.05, Math.PI),
    dive: P(1.2, -0.6, 0.4, 0.3, 0.3, 0.3, 0.3, -0.2, -0.2, -0.2),
    bite: P(0.9, 0.4, 1.5, 1.4, 1.3, 1.5, 0.9, -1.4, 0.4, -1.2),
    claw0: P(-0.1, -0.1, 2.5, 1.2, 0.5, 1.4, 0.5, -0.5, -0.45, -0.2),
    claw1: P(0.4, 0.05, 1.1, 0.2, 0.6, 1.4, 0.65, -0.55, -0.5, -0.15),
    clawB0: P(-0.1, -0.1, 0.4, 1.4, 2.4, 1.2, 0.5, -0.5, -0.45, -0.2),
    clawB1: P(0.4, 0.05, 0.6, 1.4, 1.2, 0.2, 0.65, -0.55, -0.5, -0.15),
    buffet0: P(-0.3, -0.2, 2.9, 0.2, 2.8, 0.2, 0.45, -0.4, -0.4, -0.2),
    buffet1: P(0.45, 0.1, 1.5, 0.0, 1.4, 0.0, 0.8, -0.8, -0.55, -0.15),
    listen: P(0.1, 0.3, 0.7, 2.5, 0.5, 2.6, 0.5, -0.6, -0.45, -0.3),
    scream: P(-0.25, -0.5, 2.3, 0.1, 2.0, 0.1, 0.7, -0.6, -0.6, -0.2),
    airClaw: P(0.6, 0.2, 1.8, 0.2, 1.4, 0.3, 1.2, -1.6, 0.4, -1.2),
    victory: P(-0.1, -0.3, 2.6, 0.1, 2.5, 0.1, 0.3, -0.2, -0.3, -0.15),
    cutin: P(-0.1, -0.2, 2.2, 0.1, 2.0, 0.1, 0.4, -0.4, -0.4, -0.2),
    charge: P(0.3, 0.1, 0.4, 2.4, 0.3, 2.5, 0.7, -0.9, -0.5, -0.5),
    portrait: P(0.1, 0, 0.9, 1.6, 0.7, 1.7, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- the element: sonar (soft violet rings) ----------------
  function ping(x, y, big) {
    for (let i = 0; i < (big ? 3 : 2); i++) FX.ring(x, y, { r0: 6, r1: (big ? 90 : 50) + i * 30, life: 0.22 + i * 0.06, color: i % 2 ? WHITE : SONAR_RGB, w: big ? 5 : 3 });
  }
  SL.Elements.sonar = {
    rgb: SONAR_RGB, card: 'mote', sfx: 'sonic',
    hit(x, y, p) { ping(x, y, p > 0.7); },
    jump(x, y) { ping(x, y - 10, false); },
    mote(x, y, vx, vy) { FX.add({ type: 'line', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 3, life: 0.2, size: 2, len: 10, rot: Math.atan2(vy, vx), color: SONAR_RGB, add: true }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.sonar = function (x, y, vx, vy) {
    if (Math.random() < 0.2) FX.add({ type: 'line', x, y, vx: vx * 0.12, vy: vy * 0.12, drag: 4, life: 0.15, size: 2, len: 10, rot: Math.atan2(vy, vx), color: SONAR_RGB, add: true });
  };

  // ---------------- look: ears, and wings ----------------
  const ears = (ctx, pup, J, alpha) => {
    const s = J.s, f = J.facing, hx = J.head.x, hy = J.head.y, ux = J.up.x, uy = J.up.y, fx = J.fw.x, fy = J.fw.y;
    ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    for (const side of [-1, 1]) {
      const bx = hx + ux * 10 * s + fx * side * 7 * s, by = hy + uy * 10 * s + fy * side * 7 * s;
      const tx = hx + ux * 30 * s + fx * side * 13 * s, ty = hy + uy * 30 * s + fy * side * 13 * s;
      const cx = hx + ux * 12 * s + fx * side * 16 * s, cy = hy + uy * 12 * s + fy * side * 16 * s;
      ctx.fillStyle = side > 0 ? pup.style.color : pup.style.colorBack; ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * s;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = EAR;
      ctx.beginPath(); ctx.moveTo(U.lerp(bx, cx, 0.3), U.lerp(by, cy, 0.3)); ctx.lineTo(U.lerp(tx, bx, 0.25), U.lerp(ty, by, 0.25)); ctx.lineTo(U.lerp(cx, tx, 0.3), U.lerp(cy, ty, 0.3)); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  function wing(ctx, J, sh, el, ha, s, col, alpha) {
    const hip = J.hip;
    ctx.save(); ctx.globalAlpha = alpha * 0.95; ctx.lineJoin = 'round';
    ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * s;
    // scalloped trailing edge from the hand back to the hip
    const mx = (ha.x + hip.x) / 2, my = (ha.y + hip.y) / 2;
    const ex = (el.x + hip.x) / 2, ey = (el.y + hip.y) / 2;
    ctx.beginPath();
    ctx.moveTo(sh.x, sh.y); ctx.lineTo(el.x, el.y); ctx.lineTo(ha.x, ha.y);
    ctx.quadraticCurveTo(U.lerp(ha.x, el.x, 0.3) + (hip.x - el.x) * 0.15, U.lerp(ha.y, el.y, 0.3) + 6 * s, mx, my);
    ctx.quadraticCurveTo(ex, ey, hip.x, hip.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // a finger bone or two through the membrane
    ctx.strokeStyle = 'rgba(255,143,190,0.35)'; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.moveTo(el.x, el.y); ctx.lineTo(mx, my); ctx.moveTo(ha.x, ha.y); ctx.lineTo(U.lerp(mx, hip.x, 0.2), U.lerp(my, hip.y, 0.2)); ctx.stroke();
    ctx.restore();
  }
  const wingB = (ctx, pup, J, alpha) => wing(ctx, J, J.sh, J.eB, J.hB, J.s, '#241f33', alpha);
  const wingF = (ctx, pup, J, alpha) => wing(ctx, J, J.neck, J.eF, J.hF, J.s, WING, alpha);
  function miniBat(ctx, x, y, s, ph, a) {
    const fl = Math.sin(ph) * 0.8;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.fillStyle = WING; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-6 * s, -6 * s * fl - 2 * s, -12 * s, -4 * s * fl); ctx.quadraticCurveTo(-7 * s, 1 * s, -3 * s, 2 * s);
    ctx.lineTo(3 * s, 2 * s);
    ctx.quadraticCurveTo(7 * s, 1 * s, 12 * s, -4 * s * fl); ctx.quadraticCurveTo(6 * s, -6 * s * fl - 2 * s, 0, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = DUSK; ctx.beginPath(); ctx.arc(0, 0.5 * s, 2.6 * s, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ---------------- PINGED ----------------
  const pinged = (f) => { const o = f.opp; return !!(o && o.vPing > 0 && o.vPingBy === f); };
  function mark(f, o, t) {
    if (!o || o.hp <= 0) return;
    const fresh = !(o.vPing > 0 && o.vPingBy === f);
    o.vPing = Math.max(o.vPing || 0, t || PING_T); o.vPingBy = f;
    if (fresh) { const oc = o.center(); FX.text(oc.x, oc.y - 120, 'PINGED', '#e8dcff', 24); Au().play('tinkle', 0.6); }
  }
  /** a bite: damage, and some of it back */
  /** a lump of cave roof to hang from */
  function ledge(ctx, x, y) {
    ctx.save(); ctx.fillStyle = '#3a3448'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 60, y - 30); ctx.lineTo(x + 60, y - 30); ctx.lineTo(x + 50, y); ctx.lineTo(x + 20, y + 8); ctx.lineTo(x - 10, y + 2); ctx.lineTo(x - 45, y + 10); ctx.lineTo(x - 60, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function heal(f, n) {
    if (n <= 0 || f.hp <= 0) return;
    f.hp = Math.min(f.maxHp, f.hp + n);
    FX.text(f.x, f.y - 170, '+' + Math.round(n), '#ffb3d1', 20);
  }

  /** the sonar: a ring that runs out across the whole stage, and marks what it finds */
  class Sonar {
    constructor(f, x, y) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.y = y; this.t = 0; this.dead = false; this.done = false; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, R = this.t * 1100;
      if (!this.done && o && o.hp > 0 && m.phase === 'fight' && !m.cine) {
        const oc = o.center();
        if (Math.hypot(oc.x - this.x, oc.y - this.y) < R) {
          this.done = true;
          mark(f, o);
          o.takeHit({ dmg: 5, chip: true, element: 'sonar', clash: false, unblockable: true }, f, oc.x, oc.y);
          ping(oc.x, oc.y, true);
        }
      }
      if (this.t > 0.8) this.dead = true;
    }
    draw(ctx) {
      const R = this.t * 1100, a = 1 - this.t / 0.8;
      ctx.save(); ctx.globalAlpha = a * 0.8;
      for (let i = 0; i < 3; i++) {
        const r = R - i * 26; if (r <= 0) continue;
        ctx.strokeStyle = i ? 'rgba(' + SONAR_RGB + ',0.7)' : 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4 - i;
        ctx.beginPath(); ctx.arc(this.x, this.y, r, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ---------------- the colony ----------------
  function colonyBat(f, m, i, n) {
    const J = f.pup.J, o = f.opp, ang = (f.facing > 0 ? 0 : Math.PI) + (i - (n - 1) / 2) * 0.5 - 0.6 * (i % 2 ? 1 : -1) * 0.5;
    const sp = 420 + i * 20;
    return f.proj({
      x: J.neck.x + U.rand(-10, 10), y: J.neck.y + U.rand(-10, 10), vx: Math.cos(ang) * sp - f.facing * 60, vy: Math.sin(ang) * sp - 180, r: 16, life: 2.6,
      homing: 9, target: o, dmg: 5, kb: [60, -60], stun: 0.18, element: 'sonar', clashable: false, groundDie: false, ph: Math.random() * 6,
      unblockable: pinged(f), bat: true,
      onUpdate(p, dt) { p.ph += dt * 30; if (p.y > -12) { p.y = -12; p.vy = -Math.abs(p.vy) * 0.6; } },
      render(ctx, p) { miniBat(ctx, p.x, p.y, 1.2, p.ph); },
      onHit(p, tgt) { mark(f, tgt, 2.5); },
      onDie(p) { FX.add({ type: 'line', x: p.x, y: p.y, vx: 0, vy: -60, drag: 2, life: 0.2, size: 2, len: 10, rot: -Math.PI / 2, color: SONAR_RGB, add: true }); },
    });
  }

  const ICON = {
    sonar: (ctx, s) => { ctx.lineWidth = 0.09 * s; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-0.35 * s, 0, (0.2 + i * 0.18) * s, -0.8, 0.8); ctx.stroke(); } },
    roost: (ctx, s) => { ctx.fillRect(-0.45 * s, -0.45 * s, 0.9 * s, 0.1 * s); ctx.beginPath(); ctx.arc(0, 0.1 * s, 0.18 * s, 0, TAU); ctx.fill(); ctx.fillRect(-0.04 * s, -0.36 * s, 0.08 * s, 0.3 * s); },
    dive: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.35 * s, -0.4 * s); ctx.lineTo(0.3 * s, 0.3 * s); ctx.lineTo(0.05 * s, 0.35 * s); ctx.lineTo(0.35 * s, 0.05 * s); ctx.closePath(); ctx.fill(); },
    colony: (ctx, s) => { for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.3 * s, y = (i % 2 ? -0.2 : 0.15) * s; ctx.beginPath(); ctx.moveTo(x - 0.14 * s, y - 0.06 * s); ctx.lineTo(x, y + 0.05 * s); ctx.lineTo(x + 0.14 * s, y - 0.06 * s); ctx.lineTo(x, y - 0.01 * s); ctx.closePath(); ctx.fill(); } },
    reply: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.4 * s, 0); ctx.lineTo(0.4 * s, -0.35 * s); ctx.lineTo(0.4 * s, 0.35 * s); ctx.closePath(); ctx.fill(); },
  };

  const abilities = [
    {
      id: 'sonar', name: 'Sonar', cd: 4.6,
      desc: 'A click too high to hear runs out across the whole stage. Whatever it finds is PINGED for a few seconds: his dives home in on them, and his specials go straight through their guard. Works in the air.',
      icon: ICON.sonar,
      ai: { range: [0, 1400], w: 0.8, cond: (f) => !pinged(f) },
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = 0; f.grav = 0.15; } },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.1 ? K.listen : K.scream, t < 0.1 ? 24 : 40);
        if (f.at(0.12)) { const J = f.pup.J; m.addEnt(new Sonar(f, J.head.x, J.head.y)); Au().play('tinkle', 0.8); Au().play('sonic', 0.4); }
        if (t >= 0.34) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'roost', name: 'Roost', cd: 6,
      desc: 'Flies straight up and hangs upside down from the top of the stage, out of reach, getting his breath back and creeping along until the foe is under him. He sends a sonar from up there, and then he drops on them.',
      icon: ICON.roost,
      ai: { range: [0, 1400], w: 0.45 },
      start(f) { f.d.y0 = f.y; f.onGround = false; Au().play('flap', 0.8); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width;
        f.grav = 0; f.vy = 0;
        if (!d.up) {
          // up
          f.vx = U.damp(f.vx, 0, 6, dt);
          f.y = U.damp(f.y, HANG_Y, 7, dt); f.onGround = false;
          f.pose(Math.floor(t * 12) % 2 ? K.flapUp : K.flapDown, 40);
          if (Math.floor(t * 12) !== Math.floor((t - dt) * 12)) Au().play('flap', 0.4);
          if (f.y < HANG_Y + 14 || t > 0.6) { d.up = true; d.ht = t; f.y = HANG_Y; m.addEnt(new Sonar(f, f.x, CEIL + 40)); Au().play('tinkle', 0.7); }
          return false;
        }
        // hanging: creep along until they're underneath
        const u = t - d.ht;
        f.y = HANG_Y; f.onGround = false;
        const want = U.clamp(o.x, 60, W - 60);
        f.vx = U.clamp((want - f.x) * 3, -260, 260);
        f.facing = U.sign(o.x - f.x) || f.facing;
        const tk = SL.copyPose(f._tmp2, K.hang); tk[1] += Math.sin(u * 3) * 0.1; f.pup.set(tk, 14);
        if (f.hp > 0) f.hp = Math.min(f.maxHp, f.hp + 10 * dt);
        d.hang = true;
        if ((Math.abs(o.x - f.x) < 70 && u > 0.35) || u > 2.0) {
          d.hang = false; f.grav = 1; f.vx = 0;
          // drop straight into a dive
          f.startAbility(DIVE);
          f.d.fromRoost = true;
          return false;
        }
        return false;
      },
      cancel(f) { f.grav = 1; f.d.hang = false; },
    },
    {
      id: 'dive', name: 'Dive Bite', cd: 4,
      desc: 'Folds his wings and drops on the foe like a stone, and bites: a big bite and two little ones, and every one heals him. He homes in on a PINGED foe, and they can\'t guard it. Works in the air.',
      icon: ICON.dive,
      ai: { range: [80, 700], w: 0.9, cond: (f, o, d, dy) => pinged(f) || !f.onGround || Math.random() < 0.4 },
      start(f) { f.d.n = 0; Au().play('whoosh', 0.8); if (f.onGround) { f.vy = -700; f.onGround = false; } },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width;
        f.grav = 0;
        if (d.bt === undefined) {
          const wind = d.fromRoost ? 0.05 : 0.14;
          if (t < wind) { f.vx *= 0.8; f.vy *= 0.8; f.pose(K.fold, 30); return false; }
          // dive: aim at them, and keep aiming if they're PINGED
          const oc = o.center(), J = f.pup.J;
          if (!d.aimed || pinged(f)) {
            d.aimed = true;
            const a = Math.atan2(oc.y - (f.y - 50), oc.x - f.x), sp = d.fromRoost ? 1700 : 1450;
            f.vx = Math.cos(a) * sp; f.vy = Math.sin(a) * sp;
          }
          f.facing = U.sign(f.vx) || f.facing;
          f.armor = 0.05; // committed: a jab won't knock him out of it
          const tk = SL.copyPose(f._tmp2, K.dive); tk[10] = Math.atan2(f.vy, Math.abs(f.vx)) * 0.8; f.pup.set(tk, 30);
          if (Math.random() < dt * 40) FX.add({ type: 'line', x: f.x, y: f.y - 50, vx: -f.vx * 0.1, vy: -f.vy * 0.1, drag: 3, life: 0.15, size: 3, len: 30, rot: Math.atan2(f.vy, f.vx), color: SONAR_RGB, add: true });
          if (f.y > 0) { f.y = 0; f.vy = 0; }
          f.x = U.clamp(f.x, 30, W - 30);
          // the bite
          if (Math.hypot(oc.x - f.x, oc.y - (f.y - 50)) < 70 && o.hp > 0) {
            const res = o.takeHit({ dmg: d.fromRoost ? 18 : 14, kb: [40, -60], stun: 0.5, element: 'sonar', clash: false, unblockable: pinged(f), x: f.x, kbDir: f.facing }, f, oc.x, oc.y);
            d.bt = t; d.bit = !!res;
            if (res) { heal(f, (d.fromRoost ? 18 : 14) * 0.7 * KIT); FX.text(oc.x, oc.y - 120, 'CHOMP!', '#ffb3d1', 26); Au().play('crunch', 0.9); m.hitstop = Math.max(m.hitstop, 0.05); }
            f.vx = 0; f.vy = 0;
          } else if (t > 0.6 || (f.y >= 0 && t > 0.2)) {
            // missed: pull up
            d.bt = t; d.bit = false; f.vy = -500;
          }
          return false;
        }
        const u = t - d.bt;
        f.armor = 0;
        if (d.bit && u < 0.3) {
          // two more nibbles, hanging on
          const oc = o.center();
          f.x = U.damp(f.x, oc.x - f.facing * 30, 14, dt); f.y = U.damp(f.y, oc.y + 50, 14, dt);
          f.pose(K.bite, 40);
          for (let k = 0; k < 2; k++) {
            if (d.n === k && u >= 0.1 + k * 0.1) {
              d.n++;
              const res = o.takeHit({ dmg: 4, kb: [k ? 300 : 20, k ? -420 : -20], launch: k === 1, stun: 0.3, element: 'sonar', clash: false, unblockable: true, x: f.x, kbDir: f.facing }, f, oc.x, oc.y);
              if (res) { heal(f, 2 * KIT); Au().play('crunch', 0.5); }
            }
          }
          return false;
        }
        // flip back up off them
        if (!d.off) { d.off = true; f.vy = -560; f.vx = -f.facing * 360; f.onGround = false; Au().play('flap', 0.6); }
        f.grav = 1;
        f.pose(f.vy < 0 ? K.flapUp : K.flapDown, 20);
        return u >= 0.42 || (f.onGround && u > 0.1);
      },
      cancel(f) { f.grav = 1; f.armor = 0; },
    },
    {
      id: 'colony', name: 'Colony', cd: 6.5,
      desc: 'Opens his wings and a cloud of little bats pours out of them. They swirl round and go for the foe, nipping, and PING whoever they catch. Against a PINGED foe they come through any guard.',
      icon: ICON.colony,
      ai: { range: [150, 1100], w: 0.8, poke: true },
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = 0; f.grav = 0.15; } },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.12 ? K.fold : K.spread, t < 0.12 ? 26 : 40);
        if (f.at(0.14)) { for (let i = 0; i < 6; i++) colonyBat(f, m, i, 6); Au().play('flap', 1); Au().play('screech', 0.25); }
        if (t >= 0.42) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'reply', name: 'Reply', cd: 6,
      desc: 'Cups his ears and listens. Hit him or shoot at him and he screams right back in their face, through any guard: shots near him fly back where they came from, and the foe is PINGED.',
      icon: ICON.reply,
      ai: { range: [0, 260], w: 0.2, stance: true, cond: (f, o) => o.state === 'attack' || o.state === 'dash' || o.state === 'ability' },
      start(f) { f.vx = 0; f.d.open = true; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (d.cT === undefined) {
          f.pose(K.listen, 30);
          if (t >= 0.6) { d.open = false; d.cT = t; d.weak = true; }
          return false;
        }
        const u = t - d.cT;
        f.pose(u < 0.06 ? K.fold : K.scream, 40);
        if (!d.blast && u >= 0.06) {
          d.blast = true;
          const J = f.pup.J, cx = J.head.x, cy = J.head.y;
          const big = !d.weak;
          f.facing = U.sign(o.x - f.x) || f.facing;
          f.hitbox({ ox: big ? 110 : 70, oy: -80, hw: big ? 130 : 70, hh: big ? 90 : 60, life: 0.08, dmg: big ? 22 : 10, kb: big ? [620, -260] : [300, -80], stun: big ? 0.55 : 0.3, launch: big, heavy: big, unblockable: big, element: 'sonar', clash: false });
          if (big) {
            for (const e of m.ents) {
              if (e.dead || e.kind !== 'proj' || e.owner === f) continue;
              if (Math.hypot(e.x - cx, e.y - cy) > 320) continue;
              if (e.homing || e.noReflect) { e.dead = true; continue; }
              e.owner = f; e.vx = -e.vx * 1.2; e.vy = -e.vy * 0.4; e.hit = new Map();
              if (e.dir !== undefined) e.dir = -e.dir;
              if (typeof e.kbDir === 'number') e.kbDir = -e.kbDir;
              ping(e.x, e.y, false);
            }
            mark(f, o);
          }
          for (let i = 0; i < (big ? 5 : 3); i++) FX.add({ type: 'crescent', x: cx + f.facing * (20 + i * 30), y: cy, vx: f.facing * 900, vy: 0, drag: 3, life: 0.3, size: 30 + i * 14, rot: f.facing > 0 ? 0 : Math.PI, color: i % 2 ? SONAR_RGB : WHITE, add: false });
          if (big) { m.cam.shake(10); FX.text(f.x, f.y - 200, 'EEEEEEEE!', '#e8dcff', 30); }
          Au().play('screech', big ? 0.8 : 0.4); Au().play('sonic', big ? 0.8 : 0.4);
        }
        return u >= 0.42;
      },
      onHitTaken(f, h, src, m) {
        const d = f.d;
        if (!d.open || d.cT !== undefined) return undefined;
        if (h.kind === 'proj') { d.open = false; d.cT = f.st; ping(h.x, h.y, false); h.dead = true; return null; }
        if (!src || src === f || Math.abs(src.x - f.x) > 300) return undefined;
        d.open = false; d.cT = f.st;
        m.hitstop = Math.max(m.hitstop, 0.06);
        return null;
      },
    },
  ];

  // ---------------- ultimate: DUSK FLIGHT ----------------
  const ultimate = {
    name: 'Dusk Flight',
    kanji: '夕闇',
    desc: 'The lights go down and the whole colony wakes up. Bats pour in from both sides and carry the foe up into the dark. He drops through the swarm and bites, then screams, and every bat scatters at once.',
    icon: (ctx, s) => { ctx.beginPath(); ctx.arc(0, 0, 0.38 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0.15 * s, -0.08 * s, 0.32 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const bats = [];
      for (let i = 0; i < 90; i++) {
        const side = i % 2 ? 1 : -1;
        bats.push({ x: side > 0 ? W + U.rand(40, 600) : -U.rand(40, 600), y: -U.rand(60, 520), ph: Math.random() * 6, sp: U.rand(900, 1500), a: U.rand(0, TAU), r: U.rand(40, 130), vx: 0, vy: 0, side });
      }
      c.d = { dir, ox: U.clamp(o.x, 260, W - 260), bats, mode: 'in' };
      Au().play('flap', 1); Au().play('screech', 0.4);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 30); };
      m.gradeT.dark = t < 4.0 ? 0.85 : 0.3;
      const oc = { x: o.x, y: o.y - 50 };
      // the swarm
      for (const b of d.bats) {
        b.ph += dt * 28;
        if (d.mode === 'in' || d.mode === 'hold') {
          b.a += dt * (2 + b.r * 0.01) * b.side;
          const tx = oc.x + Math.cos(b.a) * b.r, ty = oc.y + Math.sin(b.a) * b.r * 0.7;
          const k = d.mode === 'in' ? 3 : 8;
          b.x = U.damp(b.x, tx, k, dt); b.y = U.damp(b.y, ty, k, dt);
        } else { b.x += b.vx * dt; b.y += b.vy * dt; }
      }
      // ---- the colony comes in from both sides ----
      if (t < 1.0) {
        o.x = U.damp(o.x, d.ox, 8, dt); o.y = U.damp(o.y, 0, 8, dt); o.pup.set(PO.hurt, 8); o.facing = -dir;
        f.y = U.damp(f.y, HANG_Y, 4, dt); f.onGround = false; f.x = U.damp(f.x, d.ox - dir * 40, 3, dt);
        const tk = SL.copyPose(f._tmp2, K.hang); f.pup.set(tk, 10);
        if (cross(0.2)) say(f.x, -620, 'Wake up, everyone.', '#e8dcff', 26);
        if (Math.floor(t * 6) !== Math.floor(pt * 6)) Au().play('flap', 0.5);
        m.focus = { x: d.ox, y: -260, z: 0.8, k: 4 };
        return false;
      }
      // ---- and carries them up into the dark ----
      if (t < 2.2) {
        d.mode = 'hold';
        const u = (t - 1.0) / 1.2;
        o.x = d.ox; o.y = -260 * U.ease.out(u); o.onGround = false;
        SL.copyPose(o._tmp2, PO.launched); o._tmp2[10] = Math.sin(t * 5) * 0.4; o.pup.set(o._tmp2, 10);
        for (let i = 0; i < 8; i++) if (cross(1.05 + i * 0.13)) m.ultHit(c, 3, { stop: 0.01, shake: 3, sfx: 'crunch', power: 0.4 });
        if (cross(1.9)) {
          // one sweep, and he hears exactly where they are
          m.addEnt(new Sonar(f, f.x, f.y - 80));
          Au().play('tinkle', 1);
        }
        f.pup.set(K.hang, 10);
        m.focus = { x: d.ox, y: -300, z: 0.85, k: 4 };
        return false;
      }
      // ---- he drops through the swarm, and bites ----
      if (t < 2.5) {
        const u = (t - 2.2) / 0.3;
        f.x = U.lerp(f.x, o.x - dir * 30, u); f.y = U.lerp(HANG_Y, o.y + 30, u * u); f.facing = dir;
        f.pose(K.dive, 30);
        m.focus = { x: d.ox, y: -280, z: 0.95, k: 6 };
        return false;
      }
      if (cross(2.5)) {
        m.ultHit(c, 18, { stop: 0.08, shake: 10, sfx: 'crunch', power: 1.2 });
        heal(f, 30);
        say(o.x, o.y - 160, 'CHOMP.', '#ffb3d1', 34);
      }
      if (t < 3.2) {
        f.x = o.x - dir * 30; f.y = o.y + 30; f.pose(K.bite, 30);
        m.focus = { x: d.ox, y: -250, z: 1.1, k: 4 };
        return false;
      }
      // ---- the scream: every bat goes a different way at once ----
      if (cross(3.2)) {
        d.mode = 'out';
        for (const b of d.bats) { const a = Math.atan2(b.y - oc.y, b.x - oc.x); b.vx = Math.cos(a) * b.sp; b.vy = Math.sin(a) * b.sp; }
        m.ultHit(c, 30, { stop: 0.12, shake: 24, sfx: 'screech', power: 2 });
        for (let i = 0; i < 5; i++) FX.ring(o.x, o.y - 50, { r0: 20, r1: 200 + i * 120, life: 0.35 + i * 0.07, color: i % 2 ? SONAR_RGB : WHITE, w: 10 - i * 1.5 });
        m.flash(SONAR_RGB, 0.4);
        Au().play('sonic', 1); Au().play('screech', 0.9);
        say(o.x, o.y - 200, 'EEEEEEEEEEE!', '#e8dcff', 44);
        f.vy = -300; f.vx = -dir * 300;
      }
      f.pose(K.scream, 20);
      if (!c.released) m.ultFinish(c, 22, dir * 460, -620);
      if (t >= 3.8) { d.bats.length = 0; return true; }
      return false;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 130, trail: 'handF', trailT: [0.04, 0.12],
      keys: [[0, K.claw0], [0.07, K.claw1, U.ease.out], [0.16, K.claw1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 56, oy: -66, hw: 42, hh: 36, dmg: 19, kb: [150, -30], stun: 0.32 }],
      fx(f) { if (f.at(0.07)) Au().play('swing', 0.5); },
    },
    {
      dur: 0.28, cancel: 0.14, lunge: 130, trail: 'handB', trailT: [0.05, 0.13],
      keys: [[0, K.clawB0], [0.08, K.clawB1, U.ease.out], [0.18, K.clawB1], [0.28, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 56, oy: -70, hw: 42, hh: 36, dmg: 20, kb: [200, -50], stun: 0.33 }],
      fx(f) { if (f.at(0.08)) Au().play('swing', 0.5); },
    },
    {
      dur: 0.5, cancel: 0.32, lunge: 170, trail: 'hands', trailT: [0.12, 0.28],
      keys: [[0, K.buffet0], [0.14, K.buffet0], [0.2, K.buffet1, U.ease.out], [0.38, K.buffet1], [0.5, K.idle]],
      hits: [{ t: 0.19, life: 0.09, ox: 64, oy: -60, hw: 60, hh: 60, dmg: 32, kb: [420, -580], launch: true, heavy: true }],
      fx(f) { if (f.at(0.19)) { Au().play('flap', 1); FX.dust(f.x + f.facing * 60, f.y, 6, f.facing); if (f.m) f.m.cam.shake(5); } },
    },
  ];
  const air = {
    dur: 0.4, cancel: 0.28, grav: 0.45, trail: 'hands', trailT: [0.06, 0.22],
    keys: [[0, K.claw0], [0.1, K.claw0], [0.15, K.airClaw, U.ease.out], [0.4, PO.fall]],
    hits: [{ t: 0.14, life: 0.1, ox: 40, oy: -44, hw: 54, hh: 46, dmg: 26, kb: [300, -220], stun: 0.4 }],
    fx(f) { if (f.at(0.14)) Au().play('flap', 0.6); },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist;
    const pg = pinged(f);
    // they're PINGED: go and get them
    if (pg && dist < 760 && ai.ok(DIVE) && r < 0.7) { ai.press('ab', DIVE); return true; }
    if (pg && dist > 260 && ai.ok(COLONY) && r < 0.5) { ai.press('ab', COLONY); return true; }
    // they aren't: find them
    if (!pg && ai.ok(SONAR) && r < 0.55) { ai.press('ab', SONAR); return true; }
    // hurt, or they're out of reach: up to the roof for a breather
    if (ai.ok(ROOST) && (f.hp / f.maxHp < 0.55 || dist > 450) && r < 0.35) { ai.press('ab', ROOST); return true; }
    // shots coming: answer them
    if (c.proj && ai.ok(REPLY) && r < 0.5) { ai.press('ab', REPLY); return true; }
    if (dist > 320 && ai.ok(COLONY) && r < 0.3) { ai.press('ab', COLONY); return true; }
    return false;
  }

  const introKeys = [[0, K.hang], [0.6, K.hang], [0.85, K.flapDown], [1.1, K.spread, U.ease.out], [1.5, K.idle]];

  const VESPER = {
    id: 'vesper',
    name: 'VESPER',
    title: 'The Reply',
    kanji: '蝠',
    element: 'sonar',
    elementRGB: SONAR_RGB,
    ghostColor: 'rgb(90,79,114)',
    trailRGB: '232,220,255',
    bio: 'When Echo took her headphones off in the park and sang, the whole world sang back. One voice came from a lot further off than the rest: a cave in the hills, where somebody else has been hearing everything, his whole life, and thought he was the only one. He hangs upside down, sees with his ears, and bites.',
    unlock: {
      hint: 'Pledge to Echo before the bracket and watch her win the whole tournament. If she ever sings for the whole world, somebody a long way off is going to sing back.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'echo' && ev.winner === 'echo',
    },
    style: { color: DUSK, colorBack: DUSK_B, glowRGB: SONAR_RGB, width: 5.6 },
    colors: { main: '#5a4f72', light: '#e8dcff', dark: '#2a2438' },
    stats: { hp: 1150, speed: 440, jump: 1000, jumps: 3 },
    dash: { speed: 1400, dur: 0.18, cd: 0.55, air: 2 },
    ai: { range: [60, 240], abilityRate: 1.25, retreat: 0.2, dashRate: 1.1, aa: 1, counter: REPLY, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back: wingB, mid: wingF, hair: ears },
    onDealHit(f, o, h, dmg) {
      // whatever he hits, he can hear for a moment afterwards
      if (o && o.vPing > 0 && o.vPingBy === f) o.vPing = Math.max(o.vPing, 1.2);
    },
    overlay(ctx, f) {
      const m = f.m; if (!m) return;
      const c = m.cine, d = c && c.f === f && c.d;
      if (d && d.bats) for (const b of d.bats) miniBat(ctx, b.x, b.y, 1.3, b.ph, 0.95);
      // the roof he's hanging from
      if ((f.state === 'ability' && f.d && f.d.hang) || (d && d.bats && d.mode !== 'out' && c.t < 2.2)) {
        ledge(ctx, f.x, CEIL);
      }
      // PINGED: sonar arcs round the foe
      const o = f.opp;
      if (o && o.vPing > 0 && o.vPingBy === f && o.hp > 0 && m.phase === 'fight') {
        const oc = o.center(), ph = (m.t * 2.2) % 1, a = Math.min(1, o.vPing / 0.5);
        ctx.save(); ctx.globalAlpha = a * (1 - ph) * 0.85; ctx.strokeStyle = 'rgb(' + SONAR_RGB + ')'; ctx.lineWidth = 3;
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(oc.x, oc.y, 40 + ph * 40, s > 0 ? -0.7 : Math.PI - 0.7, s > 0 ? 0.7 : Math.PI + 0.7); ctx.stroke(); }
        ctx.restore();
      }
    },
    ambient(f, dt) {
      f.dmgMult = KIT;
      if (!f.m) return;
      const o = f.opp;
      if (o && o.vPing > 0 && o.vPingBy === f) { o.vPing -= dt; if (f.m.phase !== 'fight') o.vPing = 0; }
    },
    dashFx(f) { ping(f.x, f.y - 50, false); Au().play('flap', 0.4); },
    jumpFx(f) { if (!f.onGround) Au().play('flap', 0.4); },
    intro(f, tmp, t) {
      // he drops in from the roof
      SL.samplePose(introKeys, t, tmp);
      f.pup.alpha = U.clamp(t / 0.3, 0, 1);
      if (f.at(0.7)) { Au().play('flap', 0.8); ping(f.x, f.y - 60, true); }
      if (f.at(1.0) && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 210, 'I heard you all the way from home.', '#e8dcff', 22);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.6 ? K.spread : t < 1.3 ? K.scream : K.victory);
      if (f.at(0.6)) { Au().play('tinkle', 0.7); ping(f.x, f.y - 80, true); }
    },
  };

  SL.Roster.push(VESPER);
  SL.VesperKit = { K, ping, miniBat, ledge, wing, wingB, wingF, ears, heal, Sonar, DUSK, DUSK_B, WING, EAR, SONAR_RGB, PINK_RGB, CEIL, HANG_Y };
})();
