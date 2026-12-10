/* =====================================================================
   RUMBLE — The Late Thunder (thunder)
   Volt outran a lightning strike once, and caught it. Nobody ever asked
   what happened to the thunder. It has been chasing its lightning across
   the world ever since, always one beat behind, and it is very, very
   loud about it. Storm grey, built like a cloudbank, two drumsticks.
   Gimmicks:
   - LATE: the thunder always arrives a beat after the flash. Every blow he
     lands is followed, a moment later, by its BOOM (which pops a foe in
     the air back up).
   - THE FLOOR IS HIS DRUM: when he beats it, it RINGS for a moment, and
     anyone thrown down onto a ringing floor BOUNCES back up.
   - ON THE BEAT: a special he starts right as they bounce costs him
     hardly any cooldown and hits harder, so he plays his own combos:
     pop them, catch the bounce, catch the next one...
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 1.4;
  const GREY = '#5d6677', GREY_B = '#4b5363', WOOD = '#d8b27a', WOOD_D = '#a87f48';
  const STORM_RGB = '150,165,195', FLASH_RGB = '255,238,150', WHITE = '255,255,255';
  const LATE = 0.42, RING_T = 1.4, BEAT_T = 0.45, MAX_BOUNCE = 3;

  // ---------------- poses ----------------
  const K = {
    idle: P(0.15, -0.05, 1.2, 1.3, 1.0, 1.5, 0.5, -0.5, -0.45, -0.2),
    raise: P(-0.15, -0.2, 2.9, 0.4, 2.8, 0.5, 0.45, -0.4, -0.4, -0.2),
    beat: P(0.7, 0.3, 0.75, 0.1, 0.65, 0.15, 1.3, -1.9, -0.3, -1.1),
    windR: P(-0.1, -0.1, 2.9, 0.8, 1.2, 1.4, 0.5, -0.5, -0.45, -0.2),
    strikeR: P(0.3, 0.0, 1.2, 0.2, 1.4, 1.6, 0.55, -0.5, -0.45, -0.2),
    windL: P(-0.1, -0.1, 1.3, 1.4, 2.9, 0.8, 0.5, -0.5, -0.45, -0.2),
    strikeL: P(0.3, 0.0, 1.6, 1.6, 1.1, 0.2, 0.55, -0.5, -0.45, -0.2),
    smash: P(0.55, 0.15, 1.25, 0.1, 1.15, 0.15, 0.8, -0.8, -0.55, -0.15),
    rim: P(0.05, -0.1, 1.5, 0.9, 1.7, 1.9, 0.45, -0.5, -0.4, -0.2),
    rimOut: P(0.2, -0.05, 1.6, 0.05, 1.2, 1.7, 0.55, -0.5, -0.45, -0.2),
    point: P(0.0, -0.05, 1.6, 0.0, 0.9, 1.5, 0.45, -0.5, -0.4, -0.2),
    count: P(0.0, -0.05, 1.3, 1.9, 0.9, 1.5, 0.45, -0.5, -0.4, -0.2),
    ball: P(1.4, 0.8, 1.2, 2.6, 1.2, 2.6, 2.6, -2.6, 2.4, -2.6),
    airUp: P(0.3, 0.1, 2.7, 0.4, 2.6, 0.4, 1.1, -1.5, 0.3, -1.3),
    airDown: P(0.6, 0.3, 0.9, 0.1, 0.8, 0.1, 1.1, -1.5, 0.3, -1.3),
    listen: P(0.1, 0.3, 0.6, 2.6, 0.4, 0.3, 0.3, -0.2, -0.3, -0.1),
    victory: P(-0.1, -0.25, 2.7, 0.9, 2.6, 0.9, 0.3, -0.2, -0.3, -0.15),
    cutin: P(-0.15, -0.25, 2.8, 0.6, 2.7, 0.6, 0.5, -0.4, -0.45, -0.2),
    charge: P(0.3, 0.0, 1.6, 1.6, 1.5, 1.7, 0.7, -0.9, -0.5, -0.5),
    portrait: P(0.1, -0.05, 1.2, 1.3, 1.0, 1.5, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- the element: thunder (grey shockwaves, a little lightning) ----------------
  function shock(x, y, big) {
    FX.ring(x, y, { r0: 8, r1: big ? 130 : 70, life: big ? 0.32 : 0.22, color: WHITE, w: big ? 7 : 4 });
    FX.ring(x, y, { r0: 8, r1: big ? 90 : 50, life: big ? 0.26 : 0.18, color: STORM_RGB, w: big ? 5 : 3 });
  }
  function floorRing(x, big) { FX.ring(x, 0, { r0: 10, r1: big ? 260 : 150, life: 0.35, color: STORM_RGB, w: big ? 8 : 5, flat: 0.22 }); FX.dust(x, 0, big ? 10 : 5); }
  SL.Elements.thunder = {
    rgb: STORM_RGB, card: 'mote', sfx: 'heavy',
    hit(x, y, p) { shock(x, y, p > 0.8); FX.sparks(x, y, Math.round(2 + 3 * p), FLASH_RGB); },
    jump(x, y) { floorRing(x, false); },
    mote(x, y, vx, vy) { FX.add({ type: 'smoke', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 2, life: 0.5, size: 8, size1: 18, color: '120,130,150', add: false, alpha: 0.45 }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.thunder = function (x, y, vx, vy) {
    if (Math.random() < 0.25) FX.add({ type: 'line', x, y, vx: vx * 0.15, vy: vy * 0.15, drag: 4, life: 0.16, size: 2.5, len: 12, rot: Math.atan2(vy, vx), color: WHITE, add: false });
  };

  // ---------------- look: two drumsticks, nothing else ----------------
  function stick(ctx, hand, elbow, s) {
    const dx = hand.x - elbow.x, dy = hand.y - elbow.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const x0 = hand.x - ux * 6 * s, y0 = hand.y - uy * 6 * s, x1 = hand.x + ux * 34 * s, y1 = hand.y + uy * 34 * s;
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 7.4 * s;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = WOOD; ctx.lineWidth = 4.4 * s;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = WOOD_D; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.moveTo(x0 + ux * 3 * s - uy * 1.2 * s, y0 + uy * 3 * s + ux * 1.2 * s); ctx.lineTo(x1 - ux * 3 * s - uy * 1.2 * s, y1 - uy * 3 * s + ux * 1.2 * s); ctx.stroke();
  }
  const stickB = (ctx, pup, J, alpha) => { ctx.globalAlpha = alpha; stick(ctx, J.hB, J.eB, J.s); ctx.globalAlpha = 1; };
  const stickF = (ctx, pup, J, alpha) => { ctx.globalAlpha = alpha; stick(ctx, J.hF, J.eF, J.s); ctx.globalAlpha = 1; };

  // ---------------- the floor, his drum ----------------
  /** a ripple running out along the floor both ways from a beat; it pops a grounded foe up as it passes them */
  class Ripple {
    constructor(f, x, opt) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.x = x; this.t = 0; this.dead = false; this.o = opt || {}; this.hit = !this.o.dmg; this.R = this.o.R || 620; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, r = this.R * Math.min(1, this.t / 0.34);
      if (!this.hit && o && o.hp > 0 && o.onGround && !o.plat && m.phase === 'fight' && Math.abs(o.x - this.x) < r + 20 && o.state !== 'down' && o.state !== 'getup') {
        this.hit = true;
        const sd = U.sign(o.x - this.x) || f.facing;
        o.takeHit({ dmg: this.o.dmg, kb: [sd * 110, -700], launch: true, unblockable: true, element: 'thunder', clash: false, x: o.x - sd * 20, kbDir: sd, onBeat: this.o.onBeat }, f, o.x, o.y - 10);
        floorRing(o.x, false);
      }
      if (this.t > 0.5) this.dead = true;
    }
    draw(ctx) {
      const k = Math.min(1, this.t / 0.34), r = this.R * k, a = 1 - Math.max(0, (this.t - 0.25) / 0.25), h = 12 * (1 - k * 0.6);
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const sd of [-1, 1]) {
        const cx = this.x + sd * r;
        ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx - 34, 0); ctx.quadraticCurveTo(cx, -h * 2, cx + 34, 0); ctx.stroke();
        ctx.strokeStyle = 'rgb(' + STORM_RGB + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - 30, -1); ctx.quadraticCurveTo(cx, -h * 2 + 3, cx + 30, -1); ctx.stroke();
      }
      ctx.restore();
    }
  }
  /** while the floor rings it shivers, all the way across */
  class Drumskin {
    constructor(f) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.dead = false; }
    update() {}
    draw(ctx, m) {
      const f = this.f, T = f.drum ? f.drum.T : 0;
      if (T <= 0 || !m) return;
      const W = m.arena.width, a = Math.min(1, T / 0.4) * 0.8, t = m.t;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgb(' + STORM_RGB + ')'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 20; x <= W - 20; x += 12) {
        const y = -2 + Math.sin(x * 0.06 - t * 40) * 2.2 * Math.min(1, T);
        if (x === 20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }
  const drumOf = (f) => f.drum || (f.drum = { T: 0, n: 0 });
  /** beat the floor: it rings, and a ripple runs out from x */
  function beatFloor(f, m, x, opt) {
    const D = drumOf(f);
    if (D.T <= 0) D.n = 0;
    D.T = RING_T;
    if (!f.drumskin || f.drumskin.dead || m.ents.indexOf(f.drumskin) < 0) f.drumskin = m.addEnt(new Drumskin(f));
    m.addEnt(new Ripple(f, x, opt));
    floorRing(x, true);
    m.cam.shake(opt && opt.big ? 12 : 7);
    Au().play('drum', 1, opt && opt.n !== undefined ? opt.n : 0); Au().play('boom', 0.4);
  }

  // ---------------- LATE: the boom catches up ----------------
  function queueBoom(f, dmg) {
    const m = f.m, B = f.booms || (f.booms = []);
    if (B.length >= 6) return;
    const at = m.t + LATE, last = B[B.length - 1];
    // two blows close together: one bigger boom
    if (last && Math.abs(last.at - at) < 0.1) { last.dmg += dmg; last.n++; return; }
    B.push({ at, dmg, n: 1 });
  }
  function boomNow(f, m, b) {
    const o = f.opp;
    if (!o || o.hp <= 0 || m.phase !== 'fight') return;
    const oc = o.center(), sd = U.sign(o.x - f.x) || f.facing;
    shock(oc.x, oc.y, b.n > 1);
    if (b.n > 1 || b.dmg >= 10) FX.text(oc.x + U.rand(-20, 20), oc.y - 110, b.n > 2 ? 'BOOM!!' : 'BOOM!', '#ffffff', 24 + b.n * 4);
    Au().play('boom', 0.35 + 0.1 * b.n); Au().play('thunder', 0.12 + 0.05 * b.n);
    if (o.state === 'down' || o.state === 'getup') { o.takeHit({ dmg: b.dmg, chip: true, element: 'thunder', boom: true }, f, oc.x, oc.y); return; }
    // a foe in the air gets popped back up (not forever)
    const air = !o.onGround && o.state === 'launched' && f.combo < 12;
    o.takeHit(air
      ? { dmg: b.dmg, kb: [sd * 60, -380], launch: true, element: 'thunder', clash: false, boom: true, x: o.x - sd * 10, kbDir: sd }
      : { dmg: b.dmg, kb: [sd * 90, -20], stun: 0.26, element: 'thunder', clash: false, boom: true, x: o.x - sd * 10, kbDir: sd }, f, oc.x, oc.y);
  }

  // ---------------- ON THE BEAT ----------------
  /** a special started right as they bounce: most of its cooldown back, and it hits harder */
  function beatable(ab, i) {
    const st = ab.start;
    ab.start = function (f, m) {
      f.d.k = 1;
      if (f.beatT > 0) {
        f.beatT = 0;
        f.d.k = 1.25; f.d.onBeat = true;
        f.cds[i] = ab.cd * 0.4;
        FX.text(f.x, f.y - 200, 'ON THE BEAT!', '#ffe27a', 30);
        Au().play('drum', 0.7, 5);
      }
      if (st) st(f, m);
    };
    return ab;
  }
  const bd = (f, x) => Math.round(x * (f.d && f.d.k || 1));

  // ---------------- shots ----------------
  function rimshot(f, m) {
    const o = f.opp, J = f.pup.J, x = J.hF.x, y = J.hF.y, oc = o.center();
    const fwd = f.facing > 0 ? 0 : Math.PI, a = fwd + U.clamp(U.wrapAngle(Math.atan2(oc.y - y, oc.x - x) - fwd), -0.7, 0.7);
    const sp = 1500;
    return f.proj({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 20, life: 0.8, dmg: bd(f, 16), kb: [260, -160], stun: 0.34, element: 'thunder',
      render(ctx, p) {
        const ang = Math.atan2(p.vy, p.vx);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang); ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const r = 10 + i * 9, a2 = 0.9 - i * 0.12;
          ctx.strokeStyle = INK; ctx.lineWidth = 6 - i;
          ctx.beginPath(); ctx.arc(-i * 12, 0, r, -a2, a2); ctx.stroke();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 - i * 0.6;
          ctx.beginPath(); ctx.arc(-i * 12, 0, r, -a2, a2); ctx.stroke();
        }
        ctx.restore();
      },
      onDie(p) { shock(p.x, p.y, false); },
    });
  }

  const ICON = {
    tom: (ctx, s) => { ctx.fillRect(-0.45 * s, 0.2 * s, 0.9 * s, 0.12 * s); ctx.save(); ctx.rotate(0.5); ctx.fillRect(-0.05 * s, -0.5 * s, 0.1 * s, 0.6 * s); ctx.restore(); ctx.save(); ctx.rotate(-0.5); ctx.fillRect(-0.05 * s, -0.5 * s, 0.1 * s, 0.6 * s); ctx.restore(); },
    rim: (ctx, s) => { ctx.lineWidth = 0.1 * s; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-0.3 * s + i * 0.18 * s, 0, 0.2 * s + i * 0.1 * s, -0.9, 0.9); ctx.stroke(); } },
    roll: (ctx, s) => { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-0.33 * s + i * 0.22 * s, (i % 2 ? -0.12 : 0.12) * s, 0.09 * s, 0, TAU); ctx.fill(); } },
    count: (ctx, s) => { ctx.fillRect(-0.06 * s, -0.4 * s, 0.12 * s, 0.5 * s); ctx.beginPath(); ctx.arc(0, 0.2 * s, 0.2 * s, 0, TAU); ctx.fill(); },
    ball: (ctx, s) => { ctx.beginPath(); ctx.arc(0, 0, 0.32 * s, 0, TAU); ctx.fill(); ctx.fillRect(-0.48 * s, 0.34 * s, 0.96 * s, 0.08 * s); },
  };

  const abilities = [
    beatable({
      id: 'tom', name: 'Floor Tom', cd: 3.4,
      desc: 'Brings both sticks down on the floor. A ripple runs out across it both ways and pops up anyone standing on it, and the floor RINGS: anyone thrown down onto it in the next moment bounces back up.',
      icon: ICON.tom,
      ai: { range: [0, 600], w: 1.0, ground: true },
      ground: true,
      start(f) { f.vx *= 0.2; },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.16 ? K.raise : K.beat, t < 0.16 ? 22 : 50);
        if (f.at(0.18)) {
          const x = f.x + f.facing * 46;
          beatFloor(f, m, x, { dmg: bd(f, 14), onBeat: f.d.onBeat, n: -2 });
          FX.debris(x, 0, 6, '140,140,150');
        }
        return t >= 0.48;
      },
    }, 0),
    beatable({
      id: 'rim', name: 'Rimshot', cd: 3.2,
      desc: 'CRACK: one stick off the other, and a sharp ring of sound flies straight at the foe. Works in the air.',
      icon: ICON.rim,
      ai: { range: [180, 900], w: 1.0, poke: true },
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = 0; f.grav = 0.2; } },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.1 ? K.rim : K.rimOut, t < 0.1 ? 26 : 50);
        if (f.at(0.11)) { rimshot(f, m); Au().play('rim', 1); m.cam.shake(3); }
        if (t >= 0.36) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    }, 1),
    beatable({
      id: 'roll', name: 'Drumroll', cd: 5,
      desc: 'Charges in and drums on the foe with both sticks, faster and faster, eight beats, then brings both down at once and throws them. Works on a foe in the air.',
      icon: ICON.roll,
      ai: { range: [0, 260], w: 1.0 },
      start(f) { f.d.n = 0; Au().play('whoosh', 0.6); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (t < 0.16) { f.vx = f.facing * 800; f.pose(K.windR, 30); if (!f.onGround) f.vy = Math.min(f.vy, 0) * 0.5; return false; }
        f.vx = U.damp(f.vx, 0, 12, dt);
        if (!f.onGround) { f.vy = 0; f.grav = 0; }
        const u = t - 0.16, beats = 8, gap = 0.055;
        if (u < beats * gap) {
          const i = Math.floor(u / gap);
          f.pose(i % 2 ? K.strikeL : K.strikeR, 70);
          if (i >= d.n) {
            d.n = i + 1;
            // keep them where they are while the roll goes on
            f.hitbox({ ox: 56, oy: -70, hw: 52, hh: 50, life: 0.04, dmg: bd(f, 4), kb: [40, o.onGround ? -10 : -160], stun: 0.3, element: 'thunder', clash: false });
            Au().play('drum', 0.55, 4 + (i % 2) * 2);
          }
          return false;
        }
        const v = u - beats * gap;
        f.pose(v < 0.08 ? K.raise : K.smash, v < 0.08 ? 30 : 60);
        if (!d.big && v >= 0.08) {
          d.big = true;
          f.hitbox({ ox: 60, oy: -60, hw: 60, hh: 60, life: 0.07, dmg: bd(f, 20), kb: [320, -760], launch: true, heavy: true, element: 'thunder', clash: false });
          shock(f.x + f.facing * 60, f.y - 60, true);
          m.cam.shake(9);
          Au().play('drum', 1, -3); Au().play('heavy', 0.8);
        }
        if (v >= 0.34) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    }, 2),
    beatable({
      id: 'count', name: 'One Mississippi', cd: 7,
      desc: 'Points at the foe and counts it out on his fingers, the way you count from the flash to the thunder. A mark on the floor follows them. ONE... TWO... THREE... and the thunder arrives right on the mark, through any guard.',
      icon: ICON.count,
      ai: { range: [220, 1000], w: 0.8 },
      start(f) { f.vx = 0; f.d.mx = f.opp.x; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width;
        const STEP = 0.36;
        d.mx = U.clamp(U.damp(d.mx, o.x, 2.4, dt), 40, W - 40);
        f.facing = U.sign(o.x - f.x) || f.facing;
        if (t < STEP * 3) {
          const i = Math.floor(t / STEP);
          f.pose(i === 0 ? K.point : K.count, 24);
          if (i >= (d.said || 0)) {
            d.said = i + 1;
            if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 200, ['ONE...', 'TWO...', 'THREE...'][i], '#ffffff', 26 + i * 4);
            Au().play('tick', 0.8);
          }
          d.mark = Math.min(1, t / STEP);
          return false;
        }
        if (!d.boom) {
          d.boom = true; d.mark = 0;
          // the thunder, right on the mark
          m.addHitbox({ owner: f, x: d.mx, y: -160, hw: 80, hh: 170, life: 0.08, dmg: bd(f, 34), kb: [0, -900], launch: true, heavy: true, unblockable: true, element: 'thunder', clash: false, kbDir: U.sign(o.x - d.mx) || f.facing });
          for (let i = 0; i < 4; i++) FX.ring(d.mx, -i * 70, { r0: 10, r1: 90 + i * 30, life: 0.3 + i * 0.04, color: i % 2 ? STORM_RGB : WHITE, w: 6 });
          floorRing(d.mx, true);
          FX.decal(d.mx, 0, 90, 'crack', 6);
          FX.add({ type: 'line', x: d.mx, y: -700, vx: 0, vy: 0, life: 0.12, size: 14, len: 700, rot: Math.PI / 2, color: FLASH_RGB, add: true });
          m.flash(FLASH_RGB, 0.25);
          m.cam.shake(14);
          Au().play('thunder', 1); Au().play('boom', 0.8);
        }
        f.pose(K.listen, 12);
        return t >= STEP * 3 + 0.35;
      },
    }, 3),
    beatable({
      id: 'ball', name: 'Rolling Thunder', cd: 7.5,
      desc: 'Curls up into a ball of storm cloud and rolls the length of the stage straight through the foe, then bounces up high and comes down sticks-first on the floor. The floor rings.',
      icon: ICON.ball,
      ai: { range: [200, 900], w: 0.8, ground: true, cond: (f, o, d, dy) => Math.abs(dy) < 140 },
      ground: true,
      start(f) { f.d.ph = 0; Au().play('rumble', 0.8); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width;
        if (t < 0.12) { f.pose(K.ball, 30); return false; }
        if (!d.rolling && !d.up) {
          d.rolling = true; d.r0 = t; d.dir = f.facing; d.dist = 0;
          f.passThrough = true;
        }
        if (d.rolling) {
          const u = t - d.r0;
          f.vx = d.dir * 1500; d.dist += Math.abs(f.vx) * dt;
          const tk = SL.copyPose(f._tmp2, K.ball); tk[10] = u * 22 * d.dir; f.pup.set(tk, 60);
          if (Math.floor(u / 0.08) !== Math.floor((u - dt) / 0.08)) f.hitbox({ ox: 0, oy: -40, hw: 50, hh: 44, life: 0.05, dmg: bd(f, 7), kb: [d.dir * 60, -120], kbDir: d.dir, stun: 0.3, element: 'thunder', clash: false });
          if (Math.random() < dt * 50) FX.add({ type: 'smoke', x: f.x - d.dir * 20 + U.rand(-10, 10), y: -U.rand(10, 70), vx: -d.dir * 80, vy: -20, drag: 2, life: 0.5, size: 16, size1: 36, color: '110,120,140', add: false, alpha: 0.5 });
          const pastFoe = (f.x - o.x) * d.dir > 140;
          if (pastFoe || d.dist > 900 || f.x < 70 || f.x > W - 70 || u > 0.9) {
            d.rolling = false; d.up = true; d.u0 = t;
            f.passThrough = false;
            f.vx = -d.dir * 260; f.vy = -1150; f.onGround = false;
            f.facing = U.sign(o.x - f.x) || -d.dir;
          }
          return false;
        }
        // up, and down sticks-first
        const v = t - d.u0;
        f.facing = U.sign(o.x - f.x) || f.facing;
        if (!f.onGround || v < 0.1) {
          f.pose(f.vy < 0 ? K.airUp : K.airDown, 20);
          if (f.vy > 0) f.vy = Math.max(f.vy, 900);
          return v > 1.6;
        }
        if (!d.land) {
          d.land = true; d.lt = t;
          f.vx = 0;
          f.hitbox({ ox: 30, oy: -40, hw: 110, hh: 50, life: 0.07, dmg: bd(f, 20), kb: [320, -620], launch: true, heavy: true, element: 'thunder', clash: false });
          beatFloor(f, m, f.x, { big: true, n: -5 });
        }
        f.pose(K.beat, 40);
        return t - d.lt >= 0.32;
      },
      cancel(f) { f.passThrough = false; },
    }, 4),
  ];

  // ---------------- ultimate: THUNDER ROLL ----------------
  /** a ring of great drums up in the clouds (only for the ultimate) */
  function drawDrumRing(ctx, x, y, R, a, hit, t) {
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgb(' + STORM_RGB + ')'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const ang = i * TAU / 8 + t * 0.15, dx = x + Math.cos(ang) * R, dy = y + Math.sin(ang) * R, k = hit === i ? 1.25 : 1;
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(ang + Math.PI / 2); ctx.scale(k, k);
      ctx.fillStyle = '#9c4a2c'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 30, 22, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = hit === i ? '#ffffff' : '#efe2c4';
      ctx.beginPath(); ctx.ellipse(0, -2, 22, 15, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  const ultimate = {
    name: 'Thunder Roll',
    kanji: '雷鳴',
    desc: 'The sky goes black and a ring of great drums comes down out of the clouds. He beats them one by one; every beat is a flash, and the floor bounces the foe higher. Then he comes down out of the sky onto them. A white flash. Silence. A long silence. Then the thunder catches up. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.arc(0, 0, 0.38 * s, 0, TAU); ctx.stroke(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ctx.beginPath(); ctx.arc(Math.cos(a) * 0.38 * s, Math.sin(a) * 0.38 * s, 0.1 * s, 0, TAU); ctx.fill(); } },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, ox: U.clamp(o.x, 320, W - 320), ringA: 0, hit: -1 };
      Au().play('rumble', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 30); };
      const RX = d.ox - dir * 60, RY = -470;
      d.rx = RX; d.ry = RY;
      m.gradeT.dark = t < 4.2 ? 0.8 : 0.3;
      o.x = U.damp(o.x, d.ox, 8, dt); o.onGround = o.y >= 0;
      // ---- the drums come down out of the clouds; up he goes ----
      if (t < 0.9) {
        d.ringA = Math.min(1, t / 0.5);
        o.y = U.damp(o.y, 0, 10, dt); o.pup.set(PO.idle, 8); o.facing = -dir;
        if (t < 0.45) { f.pose(K.listen, 10); if (cross(0.1)) say(f.x, -220, 'HERE IT COMES!', '#ffffff', 30); }
        else { f.x = U.lerp(f.x, RX, 0.12); f.y = U.lerp(f.y, RY + 60, 0.12); f.onGround = false; f.pose(K.airUp, 20); }
        if (cross(0.45)) { Au().play('whoosh', 1); floorRing(f.x, true); }
        m.focus = { x: d.ox, y: -260, z: 0.82, k: 4 };
        return false;
      }
      // ---- eight beats: a flash each, and the floor bounces them higher ----
      const NB = 8, B0 = 0.9, BS = 0.3;
      if (t < B0 + NB * BS) {
        const i = Math.floor((t - B0) / BS), u = (t - B0 - i * BS) / BS;
        d.hit = u < 0.35 ? i : -1;
        f.x = RX; f.y = RY + 60; f.onGround = false;
        f.pose(i % 2 ? K.strikeL : K.strikeR, 50);
        // they're thrown up off the floor on every beat, higher each time
        const h = 50 + i * 26;
        o.y = -h * 4 * u * (1 - u);
        SL.copyPose(o._tmp2, PO.launched); o._tmp2[10] = Math.sin(t * 9) * 0.6; o.pup.set(o._tmp2, 20);
        if (cross(B0 + i * BS)) {
          Au().play('drum', 1, -i % 5); Au().play('thunder', 0.3);
          const ang = i * TAU / 8 + t * 0.15;
          FX.add({ type: 'line', x: RX + Math.cos(ang) * 200, y: RY + Math.sin(ang) * 200, vx: 0, vy: 0, life: 0.1, size: 8, len: Math.max(100, -RY), rot: Math.atan2(o.y - RY, o.x - RX - Math.cos(ang) * 200), color: FLASH_RGB, add: true });
          m.flash(FLASH_RGB, 0.18);
          floorRing(o.x, i > 4);
          m.ultHit(c, 4, { stop: 0.02, shake: 4 + i, sfx: 'boom', power: 0.6 });
        }
        d.ringA = 1;
        m.focus = { x: d.ox, y: -240, z: 0.85, k: 4 };
        return false;
      }
      // ---- down out of the sky, sticks first ----
      const T1 = B0 + NB * BS;
      if (t < T1 + 0.3) {
        const u = (t - T1) / 0.3;
        d.ringA = Math.max(0, 1 - u);
        o.y = 0; o.pup.set(PO.hurt, 10);
        f.x = U.lerp(RX, d.ox - dir * 40, u); f.y = U.lerp(RY + 60, -20, u * u); f.onGround = false;
        f.pose(u < 0.4 ? K.airUp : K.airDown, 30);
        m.focus = { x: d.ox, y: -160, z: 0.95, k: 6 };
        return false;
      }
      // ---- impact: a white flash, and silence ----
      if (cross(T1 + 0.3) || !d.hitDown) {
        d.hitDown = true; d.ringA = 0;
        m.flash('255,255,255', 1);
        m.ultHit(c, 10, { stop: 0.05, shake: 6, sfx: 'punch', power: 1 });
        FX.dust(d.ox, 0, 10);
      }
      f.x = d.ox - dir * 50; f.y = 0; f.onGround = true;
      if (t < T1 + 1.5) {
        f.pose(K.beat, 20);
        o.y = 0; o.pup.set(PO.down || PO.hurt, 20);
        if (cross(T1 + 0.9)) say(d.ox, -200, '...', '#ffffff', 40);
        m.focus = { x: d.ox, y: -120, z: 1.25, k: 3 };
        return false;
      }
      // ---- then the thunder catches up ----
      if (cross(T1 + 1.5)) {
        m.ultHit(c, 40, { stop: 0.12, shake: 30, sfx: 'thunder', power: 2.2 });
        Au().play('bass', 1); Au().play('boom', 1);
        for (let i = 0; i < 4; i++) FX.ring(d.ox, -60, { r0: 20, r1: 220 + i * 120, life: 0.35 + i * 0.08, color: i % 2 ? STORM_RGB : WHITE, w: 12 - i * 2 });
        floorRing(d.ox, true); FX.decal(d.ox, 0, 200, 'crack', 10);
        say(d.ox, -280, 'BOOM.', '#ffffff', 64);
      }
      f.pose(t < T1 + 2.1 ? K.listen : K.victory, 10);
      if (t < T1 + 2.1) { m.focus = { x: d.ox, y: -140, z: 1.1, k: 3 }; return false; }
      if (!c.released) m.ultFinish(c, 26, dir * 520, -700);
      return t >= T1 + 2.5;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.28, cancel: 0.14, lunge: 120, trail: 'handF', trailT: [0.04, 0.13],
      keys: [[0, K.windR], [0.07, K.strikeR, U.ease.out], [0.17, K.strikeR], [0.28, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 58, oy: -70, hw: 42, hh: 34, dmg: 20, kb: [150, -30], stun: 0.33 }],
      fx(f) { if (f.at(0.07)) Au().play('drum', 0.5, 7); },
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 130, trail: 'handB', trailT: [0.05, 0.14],
      keys: [[0, K.windL], [0.08, K.strikeL, U.ease.out], [0.19, K.strikeL], [0.3, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 58, oy: -72, hw: 42, hh: 34, dmg: 21, kb: [200, -50], stun: 0.34 }],
      fx(f) { if (f.at(0.08)) Au().play('drum', 0.5, 5); },
    },
    {
      dur: 0.55, cancel: 0.36, lunge: 200, trail: 'hands', trailT: [0.14, 0.3],
      keys: [[0, K.raise], [0.15, K.raise], [0.22, K.smash, U.ease.out], [0.42, K.smash], [0.55, K.idle]],
      hits: [{ t: 0.21, life: 0.09, ox: 64, oy: -56, hw: 56, hh: 56, dmg: 34, kb: [420, -580], launch: true, heavy: true }],
      fx(f, t) { if (f.at(0.21)) { shock(f.x + f.facing * 70, f.y - 50, true); Au().play('drum', 1, -2); if (f.m) f.m.cam.shake(6); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.5, trail: 'hands', trailT: [0.06, 0.24],
    keys: [[0, K.airUp], [0.1, K.airUp], [0.16, K.airDown, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.15, life: 0.1, ox: 34, oy: -40, hw: 54, hh: 46, dmg: 28, kb: [200, 860], stun: 0.4, heavy: true }],
    fx(f) { if (f.at(0.15)) Au().play('drum', 0.8, 0); },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // they just bounced: hit the next one on the beat
    if (f.beatT > 0) {
      if (dist < 260 && ai.ok(2)) { ai.press('ab', 2); return true; }
      if (dist < 520 && ai.ok(0) && f.onGround && f.drum && f.drum.T < 0.6) { ai.press('ab', 0); return true; }
      if (ai.ok(1)) { ai.press('ab', 1); return true; }
      if (dist > 200 && ai.ok(3)) { ai.press('ab', 3); return true; }
    }
    // a guard: count it out, and the thunder goes straight through
    if (guarding && dist > 160 && ai.ok(3) && r < 0.55) { ai.press('ab', 3); return true; }
    // a foe on the floor within reach: beat the drum
    if (o.onGround && dist < 480 && f.onGround && ai.ok(0) && r < 0.4) { ai.press('ab', 0); return true; }
    // far off: roll over there, or crack one at them
    if (dist > 380 && Math.abs(dy) < 120 && f.onGround && ai.ok(4) && r < 0.3) { ai.press('ab', 4); return true; }
    if (dist > 300 && ai.ok(1) && r < 0.3) { ai.press('ab', 1); return true; }
    return false;
  }

  const introKeys = [[0, K.listen], [0.55, K.listen], [0.75, K.raise], [0.95, K.beat, U.ease.out], [1.2, K.beat], [1.4, K.idle]];

  const RUMBLE = {
    id: 'rumble',
    name: 'RUMBLE',
    title: 'The Late Thunder',
    kanji: '轟',
    element: 'thunder',
    elementRGB: STORM_RGB,
    ghostColor: 'rgb(93,102,119)',
    trailRGB: '255,255,255',
    bio: 'Volt outran a lightning strike once, and caught it. Nobody ever asked what happened to the thunder. It has been chasing its lightning across the world ever since, always one beat behind, and it is very, very loud about it. Two drumsticks; the floor is his drum.',
    unlock: {
      hint: 'Pledge to Volt before the bracket and watch him win the whole tournament. Stand him still on the podium long enough, and something that has been chasing him for years might finally catch up.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'volt' && ev.winner === 'volt',
    },
    style: { color: GREY, colorBack: GREY_B, glowRGB: STORM_RGB, width: 7.0 },
    colors: { main: '#55607a', light: '#d5dcea', dark: '#2a2f3b' },
    stats: { hp: 1350, speed: 390, jump: 950, toughness: 0.92 },
    dash: { speed: 1350, dur: 0.2, cd: 0.6, air: 1 },
    ai: { range: [60, 240], abilityRate: 1.2, retreat: 0.1, dashRate: 0.9, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory, runArms: [1.0, 1.4, 0.9, 1.5] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { mid: stickB, front: stickF },
    onDealHit(f, o, h, dmg, m) {
      // every blow has its thunder, and it's always late
      if (!h.boom && !h.bounce && !h.chip && o.hp > 0) queueBoom(f, Math.round(3 + (h.dmg || 0) * 0.22));
    },
    overlay(ctx, f) {
      const c = f.m && f.m.cine, d = c && c.f === f && c.d;
      if (d && d.ringA > 0) drawDrumRing(ctx, d.rx, d.ry, 200, d.ringA, d.hit, f.m.t);
      // One Mississippi: the mark on the floor under them
      if (f.state === 'ability' && f.ab && f.ab.id === 'count' && f.d.mark > 0) {
        const x = f.d.mx, k = f.d.mark;
        ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(' + FLASH_RGB + ',0.9)';
        ctx.beginPath(); ctx.ellipse(x, 0, 70 * k, 9 * k, 0, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 20, 0); ctx.lineTo(x + 20, 0); ctx.moveTo(x, -6); ctx.lineTo(x, 6); ctx.stroke();
        ctx.restore();
      }
    },
    ambient(f, dt) {
      f.dmgMult = KIT;
      if (!f.m) return;
      const m = f.m, o = f.opp, D = drumOf(f);
      if (f.beatT > 0) f.beatT -= dt;
      // the late booms land
      if (f.booms && f.booms.length) {
        if (m.phase !== 'fight') f.booms.length = 0;
        while (f.booms.length && f.booms[0].at <= m.t) boomNow(f, m, f.booms.shift());
      }
      // the floor rings: anything thrown down onto it bounces back up
      if (D.T > 0) {
        D.T -= dt;
        if (o && o.hp > 0 && m.phase === 'fight' && D.n < MAX_BOUNCE) {
          const falling = o.state === 'launched' && !o.onGround && o.vy > 120 && o.y > -30 && !o.plat;
          const landed = o.state === 'down' && o.st < 0.06 && o.y >= 0 && !o.plat && o.prevLaunch;
          if (falling || landed) {
            D.n++;
            const sd = U.sign(o.vx) || -o.facing, oc = o.center();
            o.takeHit({ dmg: 6, kb: [sd * Math.max(80, Math.abs(o.vx) * 0.4), -(860 - D.n * 90)], launch: true, unblockable: true, element: 'thunder', clash: false, bounce: true, x: o.x - sd * 10, kbDir: sd }, f, oc.x, o.y - 10);
            o.y = Math.min(o.y, -2);
            FX.text(o.x, -150, D.n > 1 ? 'BOUNCE x' + D.n + '!' : 'BOUNCE!', '#ffffff', 28 + D.n * 3);
            floorRing(o.x, true);
            Au().play('drum', 1, -4 + D.n * 2);
            m.cam.shake(5);
            f.beatT = BEAT_T;
          }
        }
      }
      if (o) o.prevLaunch = o.state === 'launched';
      if (Math.random() < dt * 2 && f.onGround) FX.add({ type: 'smoke', x: f.x + U.rand(-20, 20), y: -U.rand(0, 10), vx: U.rand(-20, 20), vy: -20, drag: 1, life: 0.9, size: 10, size1: 26, color: '120,130,150', add: false, alpha: 0.25 });
    },
    dashFx(f) { FX.dust(f.x, f.y, 6); shock(f.x, f.y - 50, false); },
    jumpFx(f) { floorRing(f.x, false); },
    intro(f, tmp, t) {
      // late, of course: he turns up after everyone else, and the floor finds out
      SL.samplePose(introKeys, t, tmp);
      f.pup.alpha = U.clamp(t / 0.3, 0, 1);
      if (f.at(0.2) && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 210, 'DID I MISS IT?', '#ffffff', 26);
      if (f.at(0.95) && f.m) { floorRing(f.x, true); f.m.cam.shake(8); Au().play('drum', 1, -3); Au().play('rumble', 0.6); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.5 ? K.beat : t < 1.4 ? K.victory : K.listen);
      if (f.at(0.1)) Au().play('drum', 0.8, -3);
      // ...and a moment later, the thunder
      if (f.at(0.6)) { Au().play('boom', 0.6); Au().play('rumble', 0.5); if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 220, 'BOOM!', '#ffffff', 34); }
    },
  };

  SL.Roster.push(RUMBLE);
  SL.RumbleKit = { K, stick, stickB, stickF, shock, floorRing, drawDrumRing, GREY, GREY_B, WOOD, STORM_RGB, FLASH_RGB };
})();
