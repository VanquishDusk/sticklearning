/* =====================================================================
   BIRERT — Default Material (poly)
   Once NULL won and was finally saved, the ninth slot had room in it for
   one more. NULL did not know how to draw a stickman, so he followed a
   tutorial and MODELLED one: grey, untextured, ball-jointed, lit from the
   top left, and far too solid for a game made of lines. NULL named him
   after the first thing he typed.
   He fights the way you'd edit a scene. GRAB, ROTATE and SCALE change
   where they are, which way they're turned and what size they are, and
   each one that lands sets a KEYFRAME. With all three set he's fully
   RENDERED (chrome), and the next punch or kick moves them along the one
   axis nobody else has: into the screen, off the back wall, and out again
   into the glass at the front.
   EXTRUDE goes round corners. ADD MESH drops a cube, a ball, a cone or a
   ring, and whatever he hits, moves. Dashing goes round people, in depth.
   And anything that lands can be cut short by anything else.
   How he looks: birert-art.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, PO = SL.POSES, INK = SL.INK, A = SL.BirertArt, E = U.ease, { min, max, abs, sin, cos, PI, hypot } = Math, TAU = PI * 2;
  const Au = () => SL.Audio, { K, pal, AX, G, mesh, rot, box3, Bit, polys, wireRing, diamond, readout, axis, gizmo, sweep, crack, card, ICON, TILT, G_LT, POLY_RGB } = A;
  const [GRAB, ROTATE, SCALE, EXTRUDE, MESH] = [0, 1, 2, 3, 4], HURT = { hurt: 1, launched: 1, frozen: 1 }, KINDS = ['cube', 'ball', 'cone', 'ring'], NAMES = { cube: 'CUBE', ball: 'SPHERE', cone: 'CONE', ring: 'TORUS' };
  const quiet = () => SL.Settings.get('hideCallouts');
  /** can he move them about? (not a boss, and not somebody who can't be staggered) */
  const loose = (o) => !o.def.boss && !o.noStag;
  const say = (x, y, s, col, size) => { if (!quiet()) FX.text(x, y, s, col || '#ffffff', size || 26); };
  /** borrow the way somebody's drawn, unless something else has it */
  const borrow = (o, kv) => { kv.br = 1; if (!o.kv || (o.kv.br && !o.kv.hide)) o.kv = kv; }, giveBack = (o, kv) => { if (o.kv === kv) o.kv = null; };
  const live = (o) => HURT[o.state] && o.hp > 0;

  // ---------------- the element: poly (grey shards and voxels) ----------------
  SL.Elements.poly = {
    rgb: POLY_RGB, card: 'pixel', sfx: 'thunk',
    hit(x, y, p) { polys(x, y, Math.round(3 + 5 * p), 140 + 200 * p); if (p > 0.6) wireRing(x, y, 70); },
    jump(x, y) { polys(x, y - 4, 3, 70); },
    mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 3, life: 0.3, size: 4, color: POLY_RGB, fill: G_LT, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.poly = function (x, y, vx, vy) { if (Math.random() < 0.2) FX.add({ type: 'pixel', x, y, vx: vx * 0.1, vy: vy * 0.1, drag: 3, life: 0.25, size: U.rand(3, 5), color: POLY_RGB, fill: G_LT, add: false }); };

  // =====================================================================
  // SMALL TOOLS
  // =====================================================================
  const R = (f, x, y) => [f.x + x * f.facing, f.y + y];
  const hitAt = (f, x, y, hw, hh, o) => f.hitbox(Object.assign({ attach: null, flip: false, x, y, hw, hh, life: 0.07, clash: false }, o));
  /** down, and back up again high enough to carry on with */
  const slam = (f, o, vx) => { if (!loose(o)) return; o.vy = 1650; o.vx = vx; o.bounced = false; o._brB = true; };
  function bounceUp(o, f) { if (!o || !o._brB) return; if (o.state !== 'launched') { if (o.state !== 'ko') o._brB = false; } else if (o.bounced && o.vy < 0) { o._brB = false; o.vy = -860; o.vx *= 0.7; polys(o.x, -6, 8, 260, undefined, pal(f)); FX.decal(o.x, 0, 80, 'crack', 2.2); } }
  /** his arm's not long enough; the cube on the end of it is */
  const fist = (f, t, a, b, k, w) => { f.pup.fx[w || 'fist'] = t < a ? 1 : t < b ? U.lerp(k * 1.25, k, (t - a) / (b - a)) : max(1, k - (t - b) * 22); };

  const stop = (f) => { if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, f.m); f.armor = 0; f.grav = 1; f.passThrough = false; f.pup.trailOn = null; f.pup.alpha = 1; };
  function chain(f, minT) {
    if (!f.d || !f.d.landed || f.st < (minT || 0.05)) return false; const m = f.m; if (!f.buf && f.ctrl && f.ctrl.L && f !== m.player) cpuChain(f); const b = f.buf; if (!b) return false;
    if (b.a === 'jump') { f.buf = null; stop(f); f.onGround = false; f.plat = null; f.vy = -f.def.stats.jump * 0.96; f.jumps = max(0, (f.maxJumps || 2) - 1); f.setState('air', true); wireRing(f.x, f.y - 4, 50, pal(f)); return true; }
    if (b.a === 'ab' && f.cds[b.i] <= 0 && f.abilityOK(b.i) && !(f.state === 'ability' && f.abI === b.i)) { f.buf = null; stop(f); f.startAbility(b.i); return true; }
    if (b.a === 'atk' && f.state === 'ability') { f.buf = null; stop(f); f.setState(f.onGround ? 'idle' : 'air', true); f.startAttack(0); return true; }
    if (b.a === 'dash' && f.dashCd <= 0 && (f.onGround || f.airDashes > 0) && f.state === 'ability') { f.buf = null; stop(f); f.startDash(); return true; }
    if (b.a === 'ult' && f.canUlt()) { f.buf = null; stop(f); m.startUlt(f); return true; }
    return false;
  }
  /** what the CPU does next with somebody it's got: whichever of the three it hasn't set yet, and then it hits them */
  function cpuChain(f) {
    const o = f.opp, L = f.ctrl.L, T = f.brT; if (!T || !live(o) || Math.random() > (L.abil || 0.7) * 0.1) return; const dist = abs(o.x - f.x), high = f.y - o.y, ab = (i) => { f.buf = { a: 'ab', i, t: 0.1 }; }, ok = (i) => f.cds[i] <= 0 && !(f.state === 'ability' && f.abI === i);
    if (T.full()) { if (dist < 135 && f.state === 'ability') f.buf = { a: 'atk', t: 0.1 }; else if (o.state === 'launched' && f.onGround && dist < 170 && high < 260 && f.state === 'attack') f.buf = { a: 'jump', t: 0.1 }; else if (ok(GRAB) && dist > 130) ab(GRAB); return; }
    const C = []; if (ok(GRAB) && !T.k[0] && dist < 480) C.push(GRAB, GRAB); if (ok(ROTATE) && !T.k[1] && dist < 150 && high < 190) C.push(ROTATE, ROTATE); if (ok(SCALE) && !T.k[2] && dist < 210 && high < 220) C.push(SCALE, SCALE); if (ok(EXTRUDE) && dist < 260 && high < 130) C.push(EXTRUDE); if (ok(MESH)) C.push(MESH);
    if (dist < 130 && f.state === 'ability') f.buf = { a: 'atk', t: 0.1 }; if (o.state === 'launched' && f.onGround && dist < 170 && high < 260 && f.state === 'attack' && Math.random() < 0.5) { f.buf = { a: 'jump', t: 0.1 }; return; } if (C.length && Math.random() < 0.75) ab(U.pick(C));
  }

  // =====================================================================
  // LOCATION, ROTATION, SCALE
  // =====================================================================
  /** the panel by his feet: a keyframe for each of the three, and what he's got ready to drop */
  class Panel {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.k = [0, 0, 0]; this.t = 0; this.a = 0; this.x = f.x; this.pop = [0, 0, 0]; this.next = 0; this.go = 0; }
    full() { return this.k[0] && this.k[1] && this.k[2]; }
    key(i) { if (this.k[i]) { this.pop[i] = max(this.pop[i], 0.4); return; } this.k[i] = 1; this.pop[i] = 1; Au().play('tick', 0.9, 0.9 + (this.k[0] + this.k[1] + this.k[2]) * 0.2); const f = this.f; if (this.full()) { Au().play('chime', 0.7, 1.2); wireRing(f.x, f.y - 60, 130, pal(f)); say(f.x, f.y - 176, 'RENDERED', '#ffffff', 26); } }
    take() { this.k = [0, 0, 0]; this.go = 0.35; }
    update(dt, m) { m = m || this.f.m; const f = this.f; this.t += dt; this.x = U.damp(this.x, f.x, 14, dt); this.a = U.damp(this.a, m.phase === 'fight' && f.hp > 0 ? 1 : 0, 12, dt); this.go = max(0, this.go - dt); for (let i = 0; i < 3; i++) this.pop[i] = max(0, this.pop[i] - dt * 4); }
    draw(ctx) {
      if (this.a < 0.03) return; const B = pal(this.f), s = 25, g = 3, n = 4, W = n * s + (n - 1) * g, full = this.full(), C = [AX.x, AX.y, AX.z], I = [ICON.grab, ICON.rotate, ICON.scale]; ctx.save(); ctx.globalAlpha = this.a; ctx.translate(Math.round(this.x), 9);
      ctx.fillStyle = INK; ctx.fillRect(-W / 2 - 6, -4, W + 12, s + 8); ctx.fillStyle = full && sin(this.t * 8) > -0.2 ? B.wire : '#4a4b52'; ctx.fillRect(-W / 2 - 3.5, -1.5, W + 7, s + 3);
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + i * (s + g), on = i < 3 && this.k[i], cd = i === 3 ? this.f.cds[MESH] : 0; ctx.fillStyle = on ? C[i] : i === 3 ? '#2c2d32' : 'rgba(20,20,24,0.55)'; ctx.fillRect(x, 0, s, s); ctx.save(); ctx.translate(x + s / 2, s / 2); const z = 1 + 0.5 * (this.pop[i] || 0); ctx.scale(z, z); ctx.globalAlpha = this.a * (on ? 1 : i === 3 ? (cd > 0 ? 0.35 : 1) : 0.32); ctx.fillStyle = ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'butt'; (i < 3 ? I[i] : ICON[KINDS[this.next]])(ctx, 20); ctx.restore(); ctx.globalAlpha = this.a; if (on) diamond(ctx, x + s - 2, 1, 5.5 + 3 * this.pop[i], '#ffd23d');
      }
      if (this.go > 0) { ctx.globalAlpha = this.a * (this.go / 0.35); ctx.fillStyle = '#ffffff'; ctx.fillRect(-W / 2, 0, W, s); } ctx.restore();
    }
  }

  // =====================================================================
  // THE Z AXIS
  // =====================================================================
  /** what's left on the front of the camera afterwards */
  const lens = (f, x, y, s, life) => f.m.addEnt(new Bit(f, { life: life || 1.7, top(ctx) { crack(ctx, x, y, s, E.out(min(1, this.t / 0.09)), U.clamp((this.life - this.t) / 0.5, 0, 1)); } }));
  /** into the screen, off the back of it, and out at the front */
  class Fly {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; this.o = o; this.t = 0; this.x0 = o.x; this.y0 = min(o.y, 0); this.D = f.facing; this.n = 0; this.pup = new SL.Puppet(o.def, o.pup.scale); this.pup.snap(PO.launched || PO.hurt); this.kv = { hide: true, noShadow: true }; borrow(o, this.kv); o.launch(0, 0); o.inv = 3; this.x = this.x0; this.at = 0; say(o.x, o.y - 190, 'Z AXIS', AX.z, 34); Au().play('whoosh', 1, 0.8); Au().play('heavy', 0.8); f.m.cam.shake(7); }
    blow(dmg, sfx) { const o = this.o, f = this.f, y = o.y; o.inv = 0; const r = o.takeHit({ dmg, kb: [0, 0], launch: true, unblockable: true, clash: false, heavy: true, element: 'poly', x: f.x, kbDir: this.D, tag: 'mesh', noSize: true }, f, o.x, o.y - 60); Au().play(sfx, 1); if (o.hp <= 0) { this.done(true); return r; } o.inv = 3; o.y = y; o.vx = o.vy = 0; return r; }
    done(ko) { const o = this.o; this.dead = true; giveBack(o, this.kv); if (!ko) o.inv = 0; if (ko) { o.y = min(o.y, -200); } }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = this.o, t = (this.t += dt); if (m.phase !== 'fight' || o.hp <= 0 || o.state !== 'launched') { this.done(o.hp <= 0); return; }
      // (they're nowhere on the stage while this is going on, but they'll be coming down just in front of him)
      this.x = U.damp(this.x, U.clamp(f.x + f.facing * 116, 50, m.arena.width - 50), 6, dt); o.x = this.x; o.y = -250; o.vx = o.vy = 0; o.onGround = false; o.plat = null; this.pup.set(t < 0.8 ? PO.launched || PO.hurt : K.splat, 24); this.pup.place(o.x, o.y, -this.D, false); this.pup.flash = o.pup.flash; this.pup.update(dt);
      if (!this.n && t >= 0.34) { this.n = 1; this.blow(10, 'thunk'); m.cam.shake(5); } else if (this.n === 1 && t >= 0.78) { this.n = 2; const p = this.glass(); lens(f, p[0], p[1], 0.95); m.cam.shake(16); Au().play('shatter', 0.9); this.pup.snap(K.splat); this.blow(30, 'heavy'); } else if (this.n === 2 && t >= 1.24) { this.n = 3; Au().play('boing', 0.5, 0.8); }
      if (t >= 1.44 && !this.dead) { this.done(); o.y = -230; if (f.combo >= TIRED) o.launch(f.facing * 460, 60); else { o.launch(f.facing * 30, 420); o._brB = true; } }
    }
    glass() { return [640 - this.D * 40, 330]; }
    /** how far off they are: 0.2 is the back wall, 1 is the stage, 3.3 is your nose */
    where(m) {
      const t = this.t, g = this.glass(), far = m.cam.toScreen(this.x0 + this.D * 60, -215), a = m.cam.toScreen(this.x0, this.y0 - 58), Z = m.cam.Z;
      if (t < 0.34) { const u = E.out(t / 0.34); return [U.lerp(a.x, far.x, u), U.lerp(a.y, far.y, u) - sin(u * PI) * 30, U.lerp(Z, 0.2, u), t * 17, cos(t * 21)]; }
      if (t < 0.42) return [far.x, far.y, 0.2, 5.8, 1]; if (t < 0.78) { const u = (t - 0.42) / 0.36, k = 0.2 * Math.pow(3.3 / 0.2, E.in(u)), v = (k - 0.2) / 3.1; return [U.lerp(far.x, g[0], v), U.lerp(far.y, g[1], v), k, 5.8 + u * 6.8, 0.35 + 0.65 * abs(cos(u * 8))]; }
      if (t < 1.24) { const u = (t - 0.78) / 0.46, q = Math.exp(-u * 7) * 0.22 * cos(u * 26); return [g[0], g[1] + 46 * u * u, 3.3 * (1 + q), 0.05 * sin(u * 5), 1 + q * 0.6]; }
      const u = min(1, (t - 1.24) / 0.2), b = m.cam.toScreen(this.o.x, -288); return [U.lerp(g[0], b.x, u), U.lerp(g[1] + 46, b.y, E.in(u)), U.lerp(3.3, Z, u), u * 2.4, cos(u * 6)];
    }
    draw(ctx, m) {
      m = m || this.f.m; if (this.t >= 0.6) return; const p = this.where(m); m.cam.screen(ctx); if (this.t > 0.33) { const far = p, u = min(1, (this.t - 0.33) / 0.27); ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(far[0], far[1], 16 + 60 * u, 12 + 44 * u, 0, 0, TAU); ctx.stroke(); ctx.restore(); } ctx.save(); ctx.globalAlpha = 0.55 + 0.45 * min(1, p[2]); card(ctx, this, p[0], p[1], p[2], p[4], p[3]); ctx.restore();
      // the axis they're on
      const a = m.cam.toScreen(this.x0, this.y0 - 58), b = m.cam.toScreen(this.x0 + this.D * 60, -215); ctx.save(); ctx.globalAlpha = 0.9 * min(1, (0.6 - this.t) * 6); ctx.strokeStyle = AX.z; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(a.x - (b.x - a.x) * 1.2, a.y - (b.y - a.y) * 1.2); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore(); m.cam.world(ctx);
    }
    top(ctx, m) { if (this.t < 0.6 || this.dead) return; const p = this.where(m); if (this.t > 0.78 && this.t < 1.24) { ctx.save(); ctx.globalAlpha = 0.16; card(ctx, this, p[0] + 16, p[1] + 20, p[2], p[4], p[3], { sil: INK, alpha: 1 }); ctx.restore(); } card(ctx, this, p[0], p[1], p[2], p[4], p[3]); }
  }

  // =====================================================================
  // ADD MESH
  // =====================================================================
  /** whichever's next. They're all real, they're all lit from the top left, and they all go where he hits them */
  const TIRED = 11; // after this many in a row his shapes only knock people away
  class Mesh {
    constructor(f, kind, x, slow) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.f = f; this.g = kind; this.x = x; this.t = 0; this.dead = false; this.vx = 0; this.hitT = 0; this.n = 0; this.yaw = 0.62; this.roll = 0; this.S = { cube: 35, ball: 37, cone: 42, ring: 46 }[kind]; this.wait = kind === 'cone' ? (slow ? 0.36 : 0.13) : slow ? 0.16 : 0; this.fall = kind !== 'cone'; this.y = this.fall ? -700 : this.S * 2.4; this.vy = 1150; this.up = 0; this.on = null; this.kn = 0; }
    get cy() { return this.y - this.S * (this.g === 'ring' ? (this.stand ? 1.2 : 0.35) : 1.02); }
    smash(m) { if (this.dead) return; this.dead = true; if (this.kv) giveBack(this.on, this.kv); polys(this.x, this.cy, 16, 340, undefined, pal(this.f)); Au().play('shatter', 0.5); void m; }
    hit(o, h) { const f = this.f; if (this.hitT > 0 || o.hp <= 0 || o.state === 'ultVictim' || f.m.phase !== 'fight') return null; if (f.combo >= TIRED && live(o) && (h.launch || h.stun > 1)) h = Object.assign({}, h, { kb: [430, -240], launch: true, stun: 0.4 }); // that's enough bouncing
      const r = o.takeHit(Object.assign({ stun: 0.5, element: 'poly', clash: false, tag: 'mesh', x: this.x, kbDir: U.sign(this.vx) || U.sign(o.x - this.x) || f.facing }, h), f, U.clamp(this.x, o.x - 30, o.x + 30), min(-20, this.cy)); if (r) this.hitT = 0.34; return r; }
    touch(o, a, b) { const hb = o.hurtbox(), S = this.S; return abs(hb.x - this.x) < hb.hw + S * (a || 1) && abs(hb.y - this.cy) < hb.hh + S * (b || 1); }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp, W = m.arena.width, S = this.S, g = this.g; this.t += dt; this.layer = this.on || this.fall || this.vx || this.up < 1 && this.g === 'cone' ? 'front' : 'back'; this.hitT = max(0, this.hitT - dt); this.kn = max(0, this.kn - dt); if (m.phase !== 'fight' && m.phase !== 'ult') { this.smash(m); return; } if (this.wait > 0) { this.wait -= dt; if (this.wait > 0) return; } if (this.t > (this.on ? 9 : 6.5)) { this.smash(m); return; }
      const thud = (v) => { m.cam.shake(5 * v); FX.dust(this.x, 0, Math.round(9 * v)); Au().play('heavy', 0.7 * v); Au().play('thunk', 0.8 * v); };
      if (this.on) { // the ring, round somebody
        const q = this.on; if (!live(q) || this.held <= 0) { this.on = null; this.fall = true; this.vy = -200; this.y = min(-4, q.y - 40); return; } this.held -= dt; this.x = q.x; this.y = q.y - 44; this.yaw += dt * 6; return;
      }
      if (g === 'cone' && this.up < 1) { // up out of the floor
        const w = this.up; this.up = min(1, this.up + dt / 0.075); this.y = U.lerp(S * 2.4, 0, E.out(this.up)); if (!w) { thud(0.9); polys(this.x, -8, 10, 340, undefined, pal(f)); } if (this.touch(o, 0.95, 1.3) && o.y > -170) { const r = this.hit(o, { dmg: 13, kb: [10, -900], launch: true, heavy: true }); if (r === 'hit' && loose(o)) o.vx *= 0.3; } return;
      }
      if (this.fall) {
        this.vy += 3400 * dt; this.y += this.vy * dt; this.x += this.vx * dt;
        if (g === 'ring' && this.vy > 0 && !this.n && abs(o.x - this.x) < 62 && this.y > o.y - 74 && this.y < o.y + 30) { this.n = 1; if (loose(o)) { const r = this.hit(o, { dmg: 9, kb: [0, 0], stun: 1.15, kbDir: 1 }); if (r === 'hit' && live(o)) { this.on = o; this.held = SL.vsHuman(f) ? 0.7 : 1.1; if (o.state === 'launched') { o.vx = 0; o.vy = min(o.vy, -330); } else o.vx = 0; say(o.x, o.y - 170, 'PINNED', '#ffffff', 22); Au().play('snap', 1); return; } } else this.hit(o, { dmg: 9 }); }
        else if (g !== 'ring' && this.vy > 300 && this.touch(o)) { const r = this.hit(o, g === 'ball' ? { dmg: 10, kb: [60, -560], launch: true } : { dmg: 14, kb: [40, -330], stun: 0.6, heavy: true }); if (r) { this.vy = g === 'ball' ? -620 : -260; m.cam.shake(4); } }
        if (this.y >= 0) { this.y = 0; if (g === 'ball' && this.vy > 260) { thud(min(1, this.vy / 1800)); this.vy *= -0.5; } else { if (this.vy > 300) thud(1); this.vy = 0; this.fall = false; } }
      }
      if (this.vx) {
        if (!this.fall) this.x += this.vx * dt; this.roll += ((this.vx * dt) / S) * (g === 'cube' ? 0 : 1); if (g !== 'ball') this.vx *= Math.exp(-(g === 'cube' ? 1.5 : 0.8) * dt); else this.vx *= Math.exp(-0.35 * dt); if (!this.fall && Math.random() < dt * 34) FX.dust(this.x - U.sign(this.vx) * S, 0, 1);
        const lo = S + 6, hi = W - S - 6; if (this.x < lo || this.x > hi) { this.x = U.clamp(this.x, lo, hi); m.cam.shake(5); Au().play('thunk', 0.9); if (g === 'ball' || g === 'ring') { this.vx *= -0.9; if (++this.n > 4) { this.smash(m); return; } } else { this.smash(m); return; } }
        if (abs(this.vx) > 260 && this.touch(o, 1, 1.15)) { const r = this.hit(o, g === 'ball' ? { dmg: 11, kb: [90, -640], launch: true } : g === 'ring' ? { dmg: 9, kb: [130, -520], launch: true } : { dmg: 17, kb: [210, -720], launch: true, heavy: true }); if (r) { if (r === 'hit' && this.kn > 0 && g === 'cube') say(o.x, o.y - 180, 'SLIDE!', '#ffffff', 22); if (g === 'ball' && ++this.n < 4) { this.vx *= -0.75; this.fall = true; this.vy = -520; } else if (g !== 'ring' || ++this.n > 2) { this.smash(m); return; } } } if (abs(this.vx) < 70) { this.vx = 0; }
      } else if (g === 'cone' && this.n < 2 && o.state === 'launched' && o.vy > 60 && this.touch(o, 0.8, 1) && loose(o)) { this.n++; const r = this.hit(o, { dmg: 7, kb: [0, -800], launch: true }); if (r) { Au().play('boing', 0.7); this.t = min(this.t, 5); } }
      // whatever he hits, moves
      if (this.kn <= 0 && !(g === 'cone' && this.up < 1)) for (const h of m.hitboxes) { if (h.dead || h.owner !== f || !h.dmg) continue; if (abs(h.x - this.x) < h.hw + S && abs(h.y - this.cy) < h.hh + S) { const D = U.sign(this.x - f.x) || f.facing; this.kn = 0.3; this.hitT = 0; this.vx = D * (g === 'ball' ? 960 : g === 'ring' ? 1080 : 1250); if (g === 'ball') { this.fall = true; this.vy = -430; this.n = 0; } if (g === 'ring') { this.stand = true; this.n = 0; } if (h.launch && g !== 'cone') { this.fall = true; this.vy = min(this.vy, -520); this.vx *= 0.6; } Au().play('punch', 0.8); Au().play('thunk', 0.7); polys(this.x, this.cy, 6, 180, undefined, pal(f)); wireRing(this.x, this.cy, 64, pal(f)); break; } }
    }
    draw(ctx) {
      const f = this.f, B = pal(f), S = this.S, g = this.g, a = this.t > 5.6 && !this.on && Math.floor(this.t * 10) % 2 ? 0.45 : 1, M = G[g], up = g === 'cone' && this.up < 1, sz = g === 'cube' ? S * 0.86 : g === 'cone' ? [S * 0.86, S, S * 0.86] : S;
      // where it's going to be, in wireframe
      if ((this.fall && !this.n && !this.vx && this.y < -60) || this.wait > 0) mesh(ctx, M, this.x, -S * (g === 'ring' ? 0.35 : 1.02), sz, rot(this.yaw + this.t * 2, TILT), B, { wire: true, a: 0.85 }); if (this.wait > 0) return;
      if (up) { ctx.save(); ctx.beginPath(); ctx.rect(this.x - 200, -500, 400, 502); ctx.clip(); }
      const R0 = this.stand ? (() => { const q = rot(0.35, 0.15), c = cos(this.roll), s = sin(this.roll); return (v) => q([v[0] * c - v[2] * s, v[0] * s + v[2] * c, v[1]]); })() : g === 'ball' ? rot(this.yaw, TILT, this.roll) : rot(this.yaw, g === 'ring' ? 0.42 : TILT, this.on ? 0.12 * sin(this.t * 14) : 0);
      if (this.y < -8 && !this.on) { ctx.fillStyle = 'rgba(28,27,31,0.16)'; ctx.beginPath(); ctx.ellipse(this.x, 3, S * 0.9, 6, 0, 0, TAU); ctx.fill(); } mesh(ctx, M, this.x, this.cy, sz, R0, B, { a, sel: this.kn > 0 || this.on, lw: 2.3, edges: this.kn > 0 ? 0.9 : 0 }); if (up) ctx.restore();
    }
  }
  const meshes = (f) => (f.m ? f.m.ents.filter((e) => e instanceof Mesh && e.f === f && !e.dead) : []);

  // =====================================================================
  // THE STRING
  // =====================================================================
  const early = (f, t) => { if (t < f.atk.dur - 0.02 && f.buf && f.buf.a !== 'atk' && f.buf.a !== 'dash' && chain(f, 0.09)) f.atkAir = false; else if (!f.buf && f.d.landed && f.ctrl && f.ctrl.L && f !== f.m.player && chain(f, 0.1)) f.atkAir = false; };
  const combo = [
    // a jab with a cube on the end
    { dur: 0.26, cancel: 0.125, lunge: 130, keys: [[0, K.jab0], [0.055, K.jab1, E.out], [0.15, K.jab1], [0.26, K.idle]], hits: [{ t: 0.055, life: 0.06, ox: 72, oy: -82, hw: 58, hh: 34, dmg: 10, kb: [130, -30], stun: 0.34 }], fx(f, t) { fist(f, t, 0.045, 0.15, 2.5); if (f.at(0.045)) sweep(f, [...R(f, 12, -84), ...R(f, 112, -84)], { w: 18, life: 0.16 }); early(f, t); } },
    // the other hand, and he turns his whole body to get it there
    { dur: 0.3, cancel: 0.15, lunge: 120, keys: [[0, K.hook0], [0.07, K.hook1, E.out], [0.18, K.hook1], [0.3, K.idle]], hits: [{ t: 0.07, life: 0.06, ox: 74, oy: -80, hw: 60, hh: 40, dmg: 12, kb: [150, -40], stun: 0.36 }], fx(f, t) { fist(f, t, 0.06, 0.17, 2.8, 'fistB'); f.pup.fx.yaw = t < 0.07 ? U.lerp(0, 0.7, t / 0.07) : t < 0.13 ? U.lerp(0.7, -1.2, E.out((t - 0.07) / 0.06)) : U.lerp(-1.2, 0, E.inOut(min(1, (t - 0.13) / 0.17))); if (f.at(0.06)) sweep(f, [...R(f, -10, -62), ...R(f, 60, -58), ...R(f, 122, -92)], { w: 24 }); early(f, t); } },
    // round once on the spot with a leg out. Only he can do this one: he's got a back
    { dur: 0.42, cancel: 0.22, lunge: 130, keys: [[0, K.spin0], [0.07, K.spin1, E.out], [0.3, K.spin1], [0.42, K.idle]], hits: [{ t: 0.09, life: 0.05, ox: 66, oy: -72, hw: 66, hh: 40, dmg: 7, kb: [50, -20], stun: 0.36 }, { t: 0.2, life: 0.06, ox: 72, oy: -76, hw: 72, hh: 44, dmg: 9, kb: [150, -50], stun: 0.42 }], fx(f, t) { const u = U.clamp((t - 0.05) / 0.24, 0, 1); f.pup.fx.yk = 1 - sin(u * PI); f.pup.fx.yaw = -TAU * E.out(u); if (u >= 1) f.pup.fx.yaw = 0; if (f.at(0.07)) { const x = f.x, y = f.y - 78; f.m.addEnt(new Bit(f, { life: 0.26, layer: 'back', draw(ctx, tt, k) { ctx.globalAlpha = 1 - k; ctx.strokeStyle = INK; ctx.lineWidth = 14 * (1 - k); ctx.beginPath(); ctx.ellipse(x, y, 104, 26, -0.08 * f.facing, 0, TAU); ctx.stroke(); ctx.strokeStyle = pal(f).ramp[4]; ctx.lineWidth = 8 * (1 - k); ctx.stroke(); } })); } if (f.at(0.18)) Au().play('swing', 0.8, 1.2); early(f, t); } },
    // up the Y axis
    { dur: 0.46, cancel: 0.24, lunge: 90, keys: [[0, K.up0], [0.09, K.up0], [0.13, K.up1, E.out], [0.34, K.up1], [0.46, K.idle]], hits: [{ t: 0.12, life: 0.08, ox: 58, oy: -104, hw: 60, hh: 92, dmg: 17, kb: [70, -960], launch: true, heavy: true }], fx(f, t) { fist(f, t, 0.1, 0.3, 4.2); f.pup.fx.yaw = t < 0.1 ? -0.5 * (t / 0.1) : 0.5 * (1 - min(1, (t - 0.1) / 0.3)); if (f.at(0.11)) { sweep(f, [...R(f, 6, -8), ...R(f, 104, -50), ...R(f, 50, -214)], { w: 34, life: 0.26 }); const p = R(f, 52, 0); f.m.addEnt(new Bit(f, { layer: 'back', life: 0.28, draw(ctx, tt, k) { ctx.globalAlpha = 1 - k; axis(ctx, 'y', p[0], p[1], 0.8); } })); Au().play('heavy', 0.6); f.m.cam.shake(5); } if (t > 0.14) early(f, t); } },
  ];
  const AIRK = [[[0, K.airA], [0.055, K.air1, E.out], [0.36, K.air1]], [[0, K.airA], [0.06, K.air2, E.out], [0.36, K.air2]], [[0, K.air3W], [0.06, K.air3W], [0.1, K.air3, E.out], [0.36, K.air3]]];
  const AIRH = { t: 0.06, life: 0.07, ox: 62, oy: -50, hw: 68, hh: 68, dmg: 8, kb: [50, -430], stun: 0.4, onHit(tg, res, h) { const f = h.owner; if (res !== 'hit' || (f._brA || 0) < 2 || f._brZ) return; slam(f, tg, f.facing * 120); f.m.cam.shake(7); } };
  const air = {
    dur: 0.36, cancel: 0.18, grav: 0.3, keys: AIRK[0], hits: [AIRH],
    fx(f, t) {
      const n = f._brA || 0, X = f.pup.fx; f.keys(AIRK[n], t, 200); if (n === 0) fist(f, t, 0.045, 0.2, 2.8); if (n === 1) { const u = U.clamp((t - 0.02) / 0.2, 0, 1); X.yaw = u < 1 ? -TAU * E.out(u) : 0; } if (n === 2) { fist(f, t, 0.05, 0.24, 5); fist(f, t, 0.05, 0.24, 5, 'fistB'); }
      if (f.at(0.05)) { if (n === 0) sweep(f, [...R(f, 4, -52), ...R(f, 128, -62)], { w: 22, life: 0.17 }); else if (n === 1) sweep(f, [...R(f, 10, 10), ...R(f, 140, -20), ...R(f, 100, -120)], { w: 26 }); else { sweep(f, [...R(f, 24, -190), ...R(f, 130, -120), ...R(f, 84, 30)], { w: 36, life: 0.24 }); Au().play('heavy', 0.6); } }
      const o = f.opp, gap = (o.x - f.x) * f.facing; if (gap > 74) f.vx = f.facing * min(280, (gap - 74) * 8); if (f.d.landed && o.state === 'launched') { const up = f.y - o.y; f.vy = up > 40 ? max(-460, -up * 6) : min(f.vy, 24); }
      if (t >= 0.14 && t < 0.34 && f.d.landed) { if (f.buf && f.buf.a === 'atk' && n < 2) { f.buf = null; f._brA = n + 1; f.startAttack(0); return; } if (f.ctrl && f.ctrl.L && f !== f.m.player && !f.buf && n < 2 && Math.random() < 0.34) { f._brA = n + 1; f.startAttack(0); return; } if (chain(f, 0.1)) f.atkAir = false; }
    },
  };

  // =====================================================================
  // THE FIVE
  // =====================================================================
  /** the time it takes to select somebody: long enough to see, if it's a person */
  const pickT = (f, a, b) => (SL.vsHuman(f) ? b : a);
  const over = (o) => [o.x, o.y - 60];
  /** the handles, on whoever's about to be edited */
  function select(f, mode, T, hot, r) { const o = f.opp; return f.m.addEnt(new Bit(f, { life: T, draw(ctx, t) { const p = over(o); if (hot === 'x') axis(ctx, 'x', p[0], p[1], min(1, t * 12) * 0.8); if (hot === 'y' && mode === 'S') axis(ctx, 'y', p[0], p[1], min(1, t * 12) * 0.8); gizmo(ctx, p[0], p[1], r || 74, mode, E.outBack(min(1, t / 0.1)), hot, t * 9); }, step() { if (f.isHit() || f.hp <= 0 || f.m.phase !== 'fight') this.dead = true; } })); }
  const holdAir = (f, dt) => { if (!f.onGround) { f.vy = U.damp(f.vy, -20, 12, dt); f.grav = 0.12; f.vx = U.damp(f.vx, 0, 6, dt); } else f.vx = U.damp(f.vx, 0, 12, dt); };

  const abilities = [
    {
      id: 'grab', name: 'Grab', cd: 5.6, icon: ICON.grab, ai: { gb: false, range: [120, 480], w: 0.95, poke: true },
      desc: 'Drags them along the X axis and in to him. Hold TOWARDS them and it shoves them to the wall instead, and they come back off it. Sets the LOCATION key. Can be guarded.',
      start(f) { const d = f.d, o = f.opp; d.T = pickT(f, 0.12, 0.28); d.dir = U.sign(o.x - f.x) || f.facing; f.facing = d.dir; select(f, 'G', d.T + 0.02, 'x'); Au().play('tick', 1); Au().play('whirr', 0.4, 1.4); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, D = d.dir, W = m.arena.width; holdAir(f, dt); if (t < d.T) { f.pose(K.grab, 30); return false; }
        if (!d.did) {
          d.did = true; d.away = f.in && f.in.mx === D; const dist = abs(o.x - f.x), ok = dist < 540 && abs(o.y - f.y) < 330 && o.hp > 0 && o.state !== 'ultVictim', res = ok ? o.takeHit({ dmg: 9, kb: [0, -140], launch: loose(o), stun: 0.6, clash: false, element: 'poly', x: f.x, kbDir: D, key: 0 }, f, o.x, o.y - 60) : null; Au().play('whoosh', 0.9);
          if (res === 'hit' && loose(o) && live(o)) {
            const x0 = o.x, y0 = min(o.y, 0), away = d.away, x1 = U.clamp(away ? x0 + D * 560 : f.x + D * 82, 44, W - 44), wall = away && abs(x1 - x0) < 540, T = away ? 0.2 : 0.17, y1 = away ? min(y0, -30) : U.clamp(y0, f.y - 170, f.y - 20) > -30 ? -30 : U.clamp(y0, f.y - 170, f.y - 20), B = pal(f), hp = o.hp; void hp;
            m.addEnt(new Bit(f, { life: T + 0.12, step() { if (this.off) return; if (!live(o) || m.phase !== 'fight') { this.off = 1; this.dead = true; return; } const k = E.inOut(min(1, this.t / T)); o.x = U.lerp(x0, x1, k); o.y = U.lerp(min(y0, -14), y1, k); o.vx = 0; o.vy = -30; o.onGround = false; o.plat = null; if (k >= 1) { this.off = 1; if (away) { m.cam.shake(9); Au().play('heavy', 0.8); FX.dust(o.x, o.y, 8); polys(o.x, o.y - 60, 10, 300, undefined, B); o.launch(-D * (wall ? 620 : 380), -640); if (wall) { const v = [o.vx, o.vy]; o.takeHit({ dmg: 9, kb: [v[0] * -D * -1, v[1]], launch: true, unblockable: true, clash: false, element: 'poly', x: o.x, kbDir: 1, tag: 'mesh' }, f, o.x, o.y - 60); if (o.hp > 0) { o.vx = v[0]; o.vy = v[1]; } } } else { o.vy = -300; o.vx = D * 20; } } },
              draw(ctx, tt) { const p = over(o), a = U.clamp((this.life - tt) / 0.12, 0, 1); axis(ctx, 'x', p[0], p[1], a); for (let i = 1; i < 4; i++) { const k = E.inOut(U.clamp((tt - i * 0.022) / T, 0, 1)), g = SL.snapJ ? o.pup.J : null; if (g && k < 1) { ctx.save(); ctx.translate(U.lerp(x0, x1, k) - o.x, 0); A.wireJ(ctx, g, 0.6 * a * (1 - i * 0.2), B.wire); ctx.restore(); } } gizmo(ctx, p[0], p[1], 74, 'G', a, 'x'); readout(ctx, 'X  ' + ((o.x - x0) / 100).toFixed(2) + ' m', p[0], p[1] - 112, AX.x); } }));
          }
        }
        f.pose(d.away ? K.shove : K.haul, 34); if (t > d.T + 0.13 && chain(f, d.T + 0.13)) return false; return t > d.T + (d.landed ? 0.36 : 0.34);
      },
    },
    {
      id: 'rotate', name: 'Rotate 90', cd: 6.4, icon: ICON.rotate, ai: { range: [0, 150], w: 0.9 },
      desc: 'Spins them on the Y axis and leaves them side-on: just a line, stuck there while he hits them. In the air they hang. Goes through guard. Sets the ROTATION key.',
      start(f) { const d = f.d; d.T = pickT(f, 0.09, 0.22); f.vx = f.facing * 260; select(f, 'R', d.T + 0.02, 'y'); Au().play('tick', 1); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; if (f.onGround) f.vx = U.damp(f.vx, 0, 8, dt); else holdAir(f, dt); f.pose(t < d.T ? K.grab : K.twist, 34);
        if (t >= d.T && !d.did) {
          d.did = true; const hb = o.hurtbox(), ok = abs(hb.x - (f.x + f.facing * 60)) < hb.hw + 92 && abs(hb.y - (f.y - 60)) < hb.hh + 96 && o.hp > 0 && o.state !== 'ultVictim', high = !o.onGround, res = ok ? o.takeHit({ dmg: 9, kb: high ? [0, -200] : [0, 0], stun: 1.15, unblockable: true, clash: false, element: 'poly', x: f.x, kbDir: f.facing, key: 1 }, f, hb.x, hb.y) : null;
          Au().play(res ? 'whirr' : 'whoosh', 1); if (res === 'hit' && loose(o) && live(o)) { m.addEnt(new Turned(f, o, high)); o.vx = 0; if (o.state === 'launched') o.vy = -120; }
        }
        if (chain(f, d.T + 0.12)) return false; return t >= d.T + (d.landed ? 0.32 : 0.42);
      },
    },
    {
      id: 'scale', name: 'Scale', cd: 6.2, icon: ICON.scale, ai: { gb: false, range: [0, 210], w: 0.95 },
      desc: 'Scales them flat as a coin, then lets go: they spring to twice their height and leave the floor. Works in the air. Sets the SCALE key. Can be guarded.',
      start(f) { const d = f.d; d.T = pickT(f, 0.11, 0.26); if (f.onGround) f.vx = f.facing * 220; select(f, 'S', d.T + 0.02, 'y'); Au().play('tick', 1); Au().play('whirr', 0.3, 0.8); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; holdAir(f, dt); f.pose(t < d.T ? K.pinch0 : t < d.T + 0.17 ? K.pinch1 : K.pinch0, 36);
        if (t >= d.T && !d.did) {
          d.did = true; const dx = (o.x - f.x) * f.facing, ok = dx > -40 && dx < 235 && abs(o.y - f.y) < 230 && o.hp > 0 && o.state !== 'ultVictim', res = ok ? o.takeHit({ dmg: 9, kb: [0, 0], stun: 0.6, clash: false, element: 'poly', x: f.x, kbDir: f.facing, key: 2 }, f, o.x, o.y - 60) : null; Au().play(res ? 'boing' : 'whoosh', 0.8, 0.8); if (res === 'hit' && live(o)) { if (loose(o)) m.addEnt(new Squash(f, o)); m.cam.shake(5); }
        }
        if (chain(f, d.T + 0.2)) return false; return t >= d.T + (d.landed ? 0.36 : 0.36);
      },
    },
    {
      id: 'extrude', name: 'Extrude', cd: 3.4, icon: ICON.extrude, ai: { gb: false, range: [90, 270], w: 1, poke: true },
      desc: 'Pulls his fist out into a box two stickmen long. Press again: it turns a corner and goes up, taking them with it. Once more: back over the top, and brings them home.',
      start(f, m) {
        const d = f.d, o = f.opp, D = f.facing, far = (o.x - f.x) * D; f.vx *= 0.2; d.S = []; d.x = f.x + D * 34; d.y = min(-30, f.y - 82); d.T = pickT(f, 0.075, 0.13); d.len = far > 30 && far < 330 ? U.clamp(far - 34, 80, 262) : 230; d.end = 0;
        const B = pal(f); d.bit = m.addEnt(new Bit(f, { life: 6, step(dt2) { if (d.end) { d.end += dt2; if (d.end > 0.13) this.dead = true; } else if (f.state !== 'ability' || f.d !== d) d.end = 0.001; }, draw(ctx) { let rest = d.S.reduce((a, s) => a + s.len * s.k, 0) * (d.end ? 1 - E.in(min(1, d.end / 0.13)) : 1); d.S.forEach((s, i) => { const l = min(s.len * s.k, rest); rest -= l; if (l < 2) return; const w = 30, cx = s.x + (s.dx * l) / 2, cy = s.y + (s.dy * l) / 2; box3(ctx, cx, cy, s.dx ? l + (i ? w : 0) : w, s.dx ? w : l + w, 15, 1, false, B); if (i === d.S.length - 1 && !d.end) { const ex = s.x + s.dx * (l + (i ? w / 2 : 0)), ey = s.y + s.dy * (l + w / 2); ctx.strokeStyle = ctx.fillStyle = B.wire; ctx.lineWidth = 4; ctx.beginPath(); if (s.dx > 0) { ctx.moveTo(ex, ey - 15); ctx.lineTo(ex + 10.5, ey - 24); ctx.lineTo(ex + 10.5, ey + 6); ctx.lineTo(ex, ey + 15); ctx.closePath(); } else if (s.dx < 0) { ctx.moveTo(ex, ey - 15); ctx.lineTo(ex, ey + 15); } else { ctx.moveTo(ex - 15, ey); ctx.lineTo(ex + 15, ey); ctx.lineTo(ex + 25.5, ey - 9); ctx.lineTo(ex - 4.5, ey - 9); ctx.closePath(); } ctx.stroke(); } }); } }));
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, D = f.facing, n = d.S.length, s = d.S[n - 1]; holdAir(f, dt); f.pup.fx.fist = t < d.T ? 3.1 : 1; if (t < d.T) { f.pose(K.jab0, 40); return false; }
        const add = (dx, dy, len, h) => { const p = s ? [s.x + s.dx * s.len, s.y + s.dy * s.len] : [d.x, d.y]; d.S.push({ x: p[0], y: p[1], dx, dy, len, k: 0, t: 0, h }); Au().play('whirr', 0.8, 1 + n * 0.25); Au().play('swing', 0.7); };
        if (!s) { add(D, 0, d.len, { dmg: 12, kb: [150, -60], stun: 0.55 }); return false; }
        s.t += dt; s.k = E.out(min(1, s.t / 0.075)); f.pose([K.extrude, K.extUp, K.extBack][n - 1], 40);
        if (!s.hit && s.t > 0.03) { s.hit = true; const L = s.len, cx = s.x + (s.dx * L) / 2, cy = s.y + (s.dy * L) / 2, hs = [[L / 2 + 24, 34], [78, L / 2 + 60], [L / 2 + 50, 96]][n - 1]; hitAt(f, cx, cy, hs[0], hs[1], Object.assign({ x: cx, y: cy, kbDir: D, onHit(tg, r) { if (r === 'hit' && n === 1 && tg.state === 'launched' && loose(tg)) { tg.vy = -260; tg.vx = D * 60; } } }, s.h)); }
        // round the corner
        const more = n < 3 && s.t > 0.09 && s.t < 0.36, cpu = f.ctrl && f.ctrl.L && f !== m.player && d.landed && live(o) && Math.random() < (f.ctrl.L.abil || 0.7) * 0.2; if (more && ((f.buf && f.buf.a === 'ab' && f.buf.i === EXTRUDE) || cpu)) { if (f.buf && f.buf.i === EXTRUDE) f.buf = null; if (n === 1) add(0, -1, U.clamp(s.y - o.y + 130, 190, 270), { dmg: 10, kb: [10, -760], launch: true, heavy: true }); else { const p = s.y - s.len; add(-D, 0, max(90, d.len - 40), { dmg: 11, kb: [-230, -330], launch: true, heavy: true }); void p; } return false; }
        if (s.t > 0.1 && chain(f, 0.12)) return false; return s.t > (n === 3 ? 0.3 : 0.36);
      },
      cancel(f) { if (f.d && f.d.bit && !f.d.end) f.d.end = 0.001; f.pup.fx.fist = 1; },
    },
    {
      id: 'mesh', name: 'Add Mesh', cd: 4.6, icon: ICON.mesh, ai: { range: [0, 900], w: 0.8 },
      desc: 'A different one each time: a CUBE that slides when hit, a SPHERE that bounces about, a CONE up out of the floor, a TORUS that pins their arms. Whatever he hits, moves.',
      start(f) { f.vx *= 0.3; f.d.T = f.d.quick = 0.09; },
      update(f, t, dt, m) {
        holdAir(f, dt); f.pose(K.summon, 34); const d = f.d; if (t >= d.T && !d.did) { d.did = true; d.landed = true; const T = f.brT, k = KINDS[T ? T.next : 0], o = f.opp; if (T) T.next = (T.next + 1) % 4; const L = meshes(f); if (L.length >= 3) L[0].smash(m); m.addEnt(new Mesh(f, k, U.clamp(o.x + (HURT[o.state] ? o.vx * 0.2 : o.vx * 0.18), 60, m.arena.width - 60), SL.vsHuman(f))); Au().play('tick', 1.2, 0.8); say(f.x, f.y - 172, '+ ' + NAMES[k], '#ffffff', 20); }
        if (d.did && chain(f, d.T + 0.05)) return false; return t >= 0.27;
      },
    },
  ];

  /** side-on: there's nothing to see */
  class Turned {
    constructor(f, o, high) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.f = f; this.o = o; this.t = 0; this.dead = false; this.high = high; this.hp = o.hp; this.T = 1.02; this.kv = { sx: 1, cx: o.x, cy: o.y - 58 }; }
    update(dt, m) {
      m = m || this.f.m; const o = this.o, kv = this.kv, t = (this.t += dt); if (!live(o) || (o.kv && o.kv.hide) || m.phase !== 'fight' || t > this.T || (this.high && t > 0.05 && o.hp < this.hp)) { giveBack(o, kv); this.dead = true; if (live(o) || t > this.T) Au().play('whirr', 0.4); return; } if (t < 0.05) this.hp = o.hp;
      const a = PI * 4.5 * E.out(min(1, t / 0.34)); kv.sx = t < 0.34 ? (abs(cos(a)) < 0.08 ? 0.08 : cos(a)) : t > this.T - 0.12 ? U.lerp(1, 0.07, (this.T - t) / 0.12) : 0.07; kv.cx = o.x; kv.cy = o.y - 58; borrow(o, kv); if (this.high && o.state === 'launched') { o.vx = 0; o.vy = -40 * cos(t * 6); }
    }
    draw(ctx) { const p = over(this.o); gizmo(ctx, p[0], p[1], 76, 'R', min(1, this.t * 9) * min(1, (this.T - this.t) * 8 + 0.01), 'y', this.t < 0.34 ? PI * 4.5 * E.out(this.t / 0.34) : PI / 2); readout(ctx, 'Y  ' + Math.round(this.t < 0.34 ? 810 * E.out(this.t / 0.34) : 90) + '\u00b0', p[0], p[1] - 112, AX.y); }
  }
  /** flat as a coin, and then not */
  class Squash {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.f = f; this.o = o; this.t = 0; this.dead = false; this.go = false; this.high = !o.onGround; this.kv = { sx: 1, sy: 1, cx: o.x, cy: o.y }; }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = this.o, kv = this.kv, t = (this.t += dt); if (!live(o) || (o.kv && o.kv.hide) || m.phase !== 'fight' || t > 0.5) { giveBack(o, kv); this.dead = true; return; } kv.cx = o.x; kv.cy = o.y + (this.go ? -50 : 2);
      if (t < 0.15) { const k = E.out(min(1, t / 0.06)); kv.sy = U.lerp(1, 0.13, k); kv.sx = U.lerp(1, 1.9, k); o.vx = 0; if (o.state === 'launched') o.vy = 0; if (this.high) o.vy = -30; } else {
        if (!this.go) { this.go = true; const r = o.takeHit({ dmg: 9, kb: [20, this.high ? -720 : -950], launch: true, unblockable: true, clash: false, heavy: true, element: 'poly', x: f.x, kbDir: f.facing, tag: 'mesh' }, f, o.x, o.y - 30); if (r === 'hit') { Au().play('boing', 1, 1.2); m.cam.shake(6); FX.dust(o.x, o.y, 8); polys(o.x, o.y - 20, 10, 320, undefined, pal(f)); } }
        const u = (t - 0.15) / 0.35, q = Math.exp(-u * 4.5); kv.sy = 1 + 0.85 * q * cos(u * 13); kv.sx = 1 - 0.42 * q * cos(u * 13);
      } borrow(o, kv);
    }
    draw(ctx) { const o = this.o, kv = this.kv, a = U.clamp((0.42 - this.t) / 0.12, 0, 1); if (a <= 0) return; ctx.globalAlpha = a; axis(ctx, 'y', o.x, o.y, a * 0.8); const w = 34 * kv.sx, h = 122 * kv.sy, y = o.y + 4; ctx.strokeStyle = INK; ctx.lineWidth = 4.6; ctx.strokeRect(o.x - w, y - h, w * 2, h); ctx.strokeStyle = pal(this.f).wire; ctx.lineWidth = 2.2; ctx.strokeRect(o.x - w, y - h, w * 2, h); for (const [x, yy] of [[-1, 0], [1, 0], [-1, 1], [1, 1], [0, 1]]) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(o.x + x * w - 5, y - yy * h - 5, 10, 10); ctx.fill(); ctx.stroke(); } readout(ctx, 'SCALE Y  ' + kv.sy.toFixed(2), o.x, y - h - 26, AX.z); }
  }

  // =====================================================================
  // FULL RENDER
  // =====================================================================
  const spiral = (() => { const W = 8, H = 5, L = []; for (let i = 0; i < W * H; i++) L.push([i % W, Math.floor(i / W)]); L.sort((a, b) => { const q = (p) => { const x = p[0] - 3.5, y = (p[1] - 2) * 1.3; return Math.round(max(abs(x), abs(y)) * 2) * 10 + (Math.atan2(y, x) + PI) / TAU; }; return q(a) - q(b); }); return L; })(), CW = 160, CH = 144;
  /** everything, in three dimensions: the floor, him, and somebody who hasn't got a side */
  class Viewport {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.c = c; this.dead = false; }
    update(dt, m) { m = m || this.c.f.m; if (m.cine !== this.c) this.dead = true; }
    pr(X, Y, Z) { const d = this.c.d, a = d.A, x = X * cos(a) + Z * sin(a), z = -X * sin(a) + Z * cos(a), k = (760 / (760 - min(z, 640))) * (d.zm || 1); return { x: d.cx + x * k, y: (Y + z * 0.3) * k, k, z }; }
    line(ctx, a, b) { let p = null; for (let i = 0; i <= 8; i++) { const u = i / 8, q = this.pr(U.lerp(a[0], b[0], u), 0, U.lerp(a[1], b[1], u)); if (q.z > 420) { p = null; continue; } if (p) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); p = q; } }
    floor(ctx, m) {
      m.cam.screen(ctx); const g = ctx.createRadialGradient(640, 300, 60, 640, 300, 800); g.addColorStop(0, '#5c5d64'); g.addColorStop(1, '#2b2c30'); ctx.fillStyle = g; ctx.fillRect(-60, -60, 1400, 840); m.cam.world(ctx); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(150,152,162,0.4)'; ctx.beginPath(); for (let i = -12; i <= 12; i++) if (i) { this.line(ctx, [i * 110, -1320], [i * 110, 1320]); this.line(ctx, [-1320, i * 110], [1320, i * 110]); } ctx.stroke(); ctx.lineWidth = 2.4; for (const [c, a, b] of [[AX.x, [-1320, 0], [1320, 0]], [AX.y, [0, -1320], [0, 1320]]]) { ctx.strokeStyle = c; ctx.beginPath(); this.line(ctx, a, b); ctx.stroke(); }
    }
    /** the same thing at full quality */
    scene(ctx, m) {
      const cx = this.c.d.cx, h = -228, sun = cx - this.c.d.dir * 210; m.cam.world(ctx); let g = ctx.createLinearGradient(0, h - 620, 0, h); g.addColorStop(0, '#1b1f4e'); g.addColorStop(0.45, '#7a3f8c'); g.addColorStop(0.78, '#ff7a59'); g.addColorStop(1, '#ffd98a'); ctx.fillStyle = g; ctx.fillRect(cx - 1500, h - 1400, 3000, 1402); g = ctx.createRadialGradient(sun, h - 26, 10, sun, h - 26, 420); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(0.13, 'rgba(255,240,180,0.95)'); g.addColorStop(0.16, 'rgba(255,210,130,0.5)'); g.addColorStop(1, 'rgba(255,170,90,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 1500, h - 700, 3000, 700);
      g = ctx.createLinearGradient(0, h, 0, 330); g.addColorStop(0, '#ffc27a'); g.addColorStop(0.16, '#b4567c'); g.addColorStop(1, '#241b45'); ctx.fillStyle = g; ctx.fillRect(cx - 1500, h, 3000, 1200); ctx.beginPath(); for (let i = -9; i < 9; i++) for (let j = -9; j < 9; j++) { if ((i + j) & 1) continue; const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map((p) => this.pr(p[0] * 150, 0, p[1] * 150)); if (q.some((p) => p.z > 600)) continue; ctx.moveTo(q[0].x, q[0].y); for (let n = 1; n < 4; n++) ctx.lineTo(q[n].x, q[n].y); ctx.closePath(); } ctx.fillStyle = 'rgba(20,14,48,0.42)'; ctx.fill(); ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = '#fff1c0'; for (let i = 0; i < 16; i++) { const y = h + 4 + i * i * 1.5, w = 60 - i * 2.4 + 12 * sin(i * 2.3 + this.c.t * 5); ctx.fillRect(sun - w, y, w * 2, 2.6 + i * 0.25); } ctx.restore();
    }
    people(ctx, full) {
      const { f, o, d } = this.c, L = []; if (d.F) { const p = this.pr(d.F.x, d.F.y, d.F.z), vx = d.F.hx * cos(d.A) + d.F.hz * sin(d.A), vz = -d.F.hx * sin(d.A) + d.F.hz * cos(d.A); f.facing = vx < 0 ? -1 : 1; f.pup.facing = f.facing; f.pup.fx.yk = 0; f.pup.fx.yaw = Math.atan2(vz, abs(vx)); L.push({ z: p.z, p, w: f, sx: 1 }); }
      if (d.O) { const p = this.pr(d.O.x, d.O.y, d.O.z), c = -d.dir * cos(d.A); o.pup.facing = o.facing = c < 0 ? -1 : 1; L.push({ z: p.z, p, w: o, sx: max(0.05, abs(cos(d.A))) }); }
      L.sort((a, b) => a.z - b.z); for (const q of L) { const w = q.w, fl = this.pr(w === f ? d.F.x : d.O.x, 0, w === f ? d.F.z : d.O.z); if (full) { ctx.save(); ctx.translate(fl.x, fl.y); ctx.scale(q.sx * q.p.k, -q.p.k * 0.9); ctx.translate(-w.pup.x, -w.pup.y); w.pup.draw(ctx, { alpha: 0.24 }); ctx.restore(); } else { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(fl.x, fl.y + 3, 34 * q.p.k * max(0.3, q.sx), 8 * q.p.k, 0, 0, TAU); ctx.fill(); } }
      for (const q of L) { const w = q.w; w.pup.fx.chrome = full && w === f ? 1 : 0; ctx.save(); ctx.translate(q.p.x, q.p.y); ctx.scale(q.p.k * q.sx, q.p.k); ctx.translate(-w.pup.x, -w.pup.y); w.pup.draw(ctx); if (!full && w === o) w.pup.draw(ctx, { sil: '#a6a9b1', alpha: 0.86 }); if (w === f && d.wire > 0) { f.pup.fx.wire = d.wire; } ctx.restore(); }
    }
    draw(ctx, m) {
      m = m || this.c.f.m; const d = this.c.d, a = d.a; if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; const n = d.tiles || 0; if (n < 40) { this.floor(ctx, m); this.people(ctx, false); }
      if (n > 0) { ctx.save(); m.cam.screen(ctx); if (n < 40) { ctx.beginPath(); for (let i = 0; i < n; i++) ctx.rect(spiral[i][0] * CW, spiral[i][1] * CH, CW + 0.5, CH + 0.5); ctx.clip(); } this.scene(ctx, m); this.people(ctx, true); ctx.restore(); m.cam.screen(ctx); if (n < 40) for (let i = n; i < min(40, n + 4); i++) { const x = spiral[i][0] * CW, y = spiral[i][1] * CH, q = 26; ctx.strokeStyle = INK; for (const w of [8, 4]) { ctx.lineWidth = w; ctx.beginPath(); for (const [X, Y, u, v] of [[x + 5, y + 5, 1, 1], [x + CW - 5, y + 5, -1, 1], [x + 5, y + CH - 5, 1, -1], [x + CW - 5, y + CH - 5, -1, -1]]) { ctx.moveTo(X + u * q, Y); ctx.lineTo(X, Y); ctx.lineTo(X, Y + v * q); } ctx.stroke(); ctx.strokeStyle = pal(this.c.f).wire; } } }
      m.cam.screen(ctx); if (d.label) readout(ctx, d.label, 640, 560, pal(this.c.f).wire); ctx.restore(); m.cam.world(ctx);
    }
    top(ctx, m) { const d = this.c.d, o = this.c.o; if (!d.fly) return; const p = d.fly; if (p.a > 0) { ctx.globalAlpha = p.a; card(ctx, o, p.x, p.y, p.k, p.sx, p.r); } void m; }
  }
  // th: where he is round them. A: where the camera is. (in turns of the head, not of the clock)
  const BLOWS = [{ th: 3.14, A: 0, k: K.jab1, w: K.jab0, b: 1 }, { th: 1.9, A: 0.8, k: K.hook1, w: K.hook0, b: 2 }, { th: 0.5, A: 1.7, k: K.spin1, w: K.spin0 }, { th: -1.2, A: 2.6, k: K.palm, w: K.jab0, b: 1 }, { th: -2.5, A: 3.7, k: K.punt, w: K.spin0 }, { th: 3.14, A: 5.1, k: K.up1, w: K.up0, b: 1 }, { th: 4.4, A: TAU, k: K.air3, w: K.air3W, b: 3, y: -70 }];
  const ultimate = {
    name: 'Full Render', kanji: '描画', icon: ICON.render,
    desc: 'Takes them into his viewport, where there are three dimensions and they\'ve only got two. Then he hits RENDER and kicks them out through the front of the picture. Once per match, at 50% HP or lower.',
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width, dir = U.sign(o.x - f.x) || f.facing; o.setState('ultVictim', true); o.vx = o.vy = 0; c.d = { dir, cx: U.clamp((f.x + o.x) / 2, 420, W - 420), A: 0, a: 0, i: -1, wire: 0, O: null, F: null }; for (const q of meshes(f)) q.smash(m); m.addEnt(new Viewport(c)); Au().play('whirr', 1); Au().play('tick', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.dir, was = d.pt || 0, at = (x) => was < x && t >= x; d.pt = t; f.vx = f.vy = o.vx = o.vy = 0; const X = f.pup.fx;
      const near = d.O && !d.tiles && t < 3.3; d.zm = U.damp(d.zm || 1, near ? 1.4 : 1, 4, dt); m.focus = { x: d.cx, y: near ? -92 : -118, z: near ? 1.62 : 1.16, k: near ? 5 : 4 };
      if (t < 0.55) { f.pose(K.tpose, 14); X.wire = min(1, t * 4); o.pup.set(PO.hurt, 8); o.y = U.damp(o.y, 0, 10, dt); f.y = U.damp(f.y, 0, 10, dt); d.a = U.clamp((t - 0.2) / 0.3, 0, 1); if (at(0.3)) Au().play('whoosh', 0.8); return false; }
      if (!d.O) { d.O = { x: 0, y: 0, z: 0 }; d.F = { x: -D * 90, y: 0, z: 0, hx: D, hz: 0 }; d.kf = { hide: true, noShadow: true }; d.ko = { hide: true, noShadow: true }; X.wire = 0; X.keys = 0; f.x = d.cx - D * 90; o.x = d.cx; f.y = o.y = 0; f.onGround = o.onGround = true; } if (!d.back) { f.kv = d.kf; o.kv = d.ko; f.pup.alpha = o.pup.alpha = 1; }
      const T0 = 0.65, STEP = 0.36, N = BLOWS.length, T1 = T0 + STEP * N; X.fr = (X.fr || 0) + dt * 3;
      if (t < T1) {
        const i = U.clamp(Math.floor((t - T0) / STEP), 0, N - 1), b = BLOWS[i], u = (t - T0 - i * STEP) / STEP; if (i !== d.i) { d.i = i; d.done = false; d.th0 = d.th === undefined ? 3.14 : d.th; d.y0 = d.F.y; let e = b.th - d.th0; e -= Math.round(e / TAU) * TAU; d.th1 = d.th0 + e; Au().play('whoosh', 0.5, 1.2); }
        const v = E.inOut(U.clamp(u / 0.5, 0, 1)), th = (d.th = U.lerp(d.th0, d.th1, v)), r = 92 - 14 * sin(v * PI); d.F.x = cos(th) * r * D; d.F.z = sin(th) * r; d.F.y = U.lerp(d.y0, b.y || 0, v) - 26 * sin(v * PI); d.F.hx = -cos(th) * D; d.F.hz = -sin(th); d.A = U.damp(d.A, b.A + 0.12 * u, 7, dt); f.pup.set(u < 0.5 ? b.w : b.k, u < 0.5 ? 22 : 60); X.fist = b.b & 1 && u > 0.5 && u < 0.9 ? 3.4 : 1; X.fistB = b.b & 2 && u > 0.5 && u < 0.9 ? 3.4 : 1;
        if (u > 0.56 && !d.done) { d.done = true; const last = i === N - 1; m.ultHit(c, last ? 26 : 16, { stop: last ? 0.1 : 0.05, shake: last ? 14 : 7, sfx: last ? 'heavy' : 'punch', power: 0.7 }); SL.copyPose(o._tmp2, i % 2 ? PO.hurt : PO.hurt2); o._tmp2[10] = (i % 2 ? 1 : -1) * 0.2; o.pup.set(o._tmp2, 30); d.O.y = last ? 0 : -14; polys(o.x, -70, 7, 240, undefined, pal(f)); } d.O.y = U.damp(d.O.y, 0, 7, dt); return false;
      }
      X.fist = X.fistB = 1;
      // render
      const T2 = T1 + 0.3, T3 = T2 + 1.2; if (t < T3 + 0.25) {
        d.A = U.damp(d.A, TAU, 8, dt); const u = E.inOut(min(1, (t - T1) / 0.4)); d.F.x = U.lerp(d.F.x, -D * 165, u * 0.3); d.F.z = U.damp(d.F.z, 0, 9, dt); d.F.y = U.damp(d.F.y, 0, 14, dt); d.F.hx = D; d.F.hz = U.damp(d.F.hz, t > T3 ? 0.5 : 1.2, 8, dt); f.pup.set(t < T2 ? K.key : K.tpose, 14); o.pup.set(PO.hurt, 8); if (at(T2)) { Au().play('tick', 1.4); Au().play('whirr', 0.7); }
        d.tiles = U.clamp(Math.floor((t - T2) / 0.029), 0, 40); if (d.tiles !== d.lt && d.tiles) { d.lt = d.tiles; if (d.tiles % 2) Au().play('tick', 0.4, 1 + d.tiles * 0.012); } d.label = d.tiles && d.tiles < 40 ? 'RENDERING   sample ' + Math.round(d.tiles * 3.2) + ' / 128' : d.tiles ? 'RENDER COMPLETE' : null; if (at(T2 + 1.16)) Au().play('chime', 1); return false;
      }
      // and out through the front
      const T4 = T3 + 0.25, TK = T4 + 0.2, TG = TK + 0.34, TP = TG + 0.6, TL = TP + 0.3; d.label = null; if (t < TK) { f.pup.set(K.spin0, 26); d.F.x = U.damp(d.F.x, -D * 84, 14, dt); d.F.hz = 0; return false; }
      const p = this.view(m, d); if (at(TK) || !d.fly) { f.pup.snap(K.punt); d.from = p; d.O = null; d.fly = { x: p.x, y: p.y, k: p.k, r: 0, sx: 1, a: 1 }; Au().play('heavy', 1); Au().play('whoosh', 1, 0.7); m.cam.shake(10); o.pup.snap(PO.launched || PO.hurt); }
      const Q = d.fly, gx = 640 + D * 20, gy = 326; if (t < TG) { const u = E.in((t - TK) / 0.34), k = d.from.k * Math.pow(4.1 / d.from.k, u), v = (k - d.from.k) / (4.1 - d.from.k); Q.k = k; Q.x = U.lerp(d.from.x, gx, v); Q.y = U.lerp(d.from.y, gy, v); Q.r = u * TAU * D; Q.sx = 0.3 + 0.7 * abs(cos(u * 7)); return false; }
      if (at(TG) || !d.smack) { d.smack = true; o.pup.snap(K.splat); lens(f, gx, gy, 1.7, 2.1); m.cam.shake(24); Au().play('shatter', 1.2); Au().play('boom', 0.9); m.ultHit(c, 66, { stop: 0.14, shake: 24, sfx: 'heavy', power: 1.6 }); }
      f.pup.set(t < TP ? K.key : K.tpose, 10); if (t < TP) { const u = (t - TG) / 0.6, q = Math.exp(-u * 8) * 0.2 * cos(u * 30); o.pup.set(K.splat, 30); Q.k = 4.1 * (1 + q); Q.x = gx; Q.y = gy + 60 * u * u; Q.r = 0.05 * sin(u * 5); Q.sx = 1 + q * 0.5; return false; }
      if (!d.back) { d.back = true; d.F = null; X.chrome = 0; giveBack(f, d.kf); if (f.kv === d.kf) f.kv = null; f.x = U.clamp(d.cx - D * 90, 40, m.arena.width - 40); f.facing = D; X.yk = 1; X.yaw = 0; o.x = U.clamp(d.cx + D * 60, 40, m.arena.width - 40); o.y = -420; Au().play('boing', 0.5, 0.7); }
      d.a = max(0, 1 - (t - TP) / 0.28); if (t < TL) { const u = (t - TP) / 0.3, b = m.cam.toScreen(o.x, -58); Q.x = U.lerp(gx, b.x, u); Q.y = U.lerp(gy + 60, b.y, E.in(u)); Q.k = U.lerp(4.1, m.cam.Z, E.out(u)); Q.r = u * 5; Q.sx = cos(u * 9); return false; }
      if (!d.fin) { d.fin = t; d.fly = null; if (o.kv === d.ko) o.kv = null; o.y = -4; o.onGround = false; FX.dust(o.x, 0, 18); FX.decal(o.x, 0, 170, 'crack', 5); polys(o.x, -30, 30, 560, undefined, pal(f)); Au().play('quake', 0.8); m.ultFinish(c, 56, D * 480, -760); }
      m.focus = { x: (f.x + o.x) / 2, y: -140, z: 0.98, k: 4 }; f.pup.set(K.tpose, 10); return t > d.fin + 0.75;
    },
    view(m, d) { const v = Viewport.prototype.pr.call({ c: { d } }, 0, -58, 0), s = m.cam.toScreen(v.x, v.y); return { x: s.x, y: s.y, k: v.k * m.cam.Z }; },
  };

  // =====================================================================
  // THE CPU
  // =====================================================================
  function think(ai, f, o, c) {
    const T = f.brT, r = Math.random(), dist = c.dist, dy = abs(c.dy || 0), go = (i) => { ai.press('ab', i); return true; }; if (!T) return false;
    // something in the way: hit it at them
    for (const q of meshes(f)) { if (q.vx || q.on || q.y < -8 || (q.g === 'cone' && q.up < 1)) continue; const a = q.x - f.x, b = o.x - f.x; if (U.sign(a) !== U.sign(b) || abs(a) > abs(b)) continue; if (abs(a) < 100 && abs(o.y) < 90 && r < 0.5) { f.facing = U.sign(a) || f.facing; ai.press('attack'); ai.comboT = 0.3; ai.comboPress = 0.1; ai.mx = 0; return true; } if (abs(a) < 250 && abs(a) > 90 && ai.ok(EXTRUDE) && r < 0.2) return go(EXTRUDE); }
    if (o.state === 'block' && dist < 140 && ai.ok(ROTATE) && r < 0.35) return go(ROTATE); if (dist < 130 && dy < 110 && ai.ok(ROTATE) && !T.k[1] && r < 0.12) return go(ROTATE); if (dist < 200 && dy < 120 && ai.ok(SCALE) && !T.k[2] && !c.threat && r < 0.13) return go(SCALE);
    if (dist > 180 && dist < 500 && ai.ok(GRAB) && !c.threat && r < 0.12) return go(GRAB); if (dist > 100 && dist < 280 && dy < 70 && ai.ok(EXTRUDE) && r < 0.2) return go(EXTRUDE); if (dist > 140 && ai.ok(MESH) && r < 0.09) return go(MESH); return false;
  }

  // =====================================================================
  // HIM
  // =====================================================================
  const introKeys = [[0, K.tpose], [1.15, K.tpose], [1.4, K.guard, E.out], [1.75, K.idle]];
  const BIRERT = {
    id: 'birert', name: 'BIRERT', title: 'Default Material', kanji: '型', element: 'poly', elementRGB: POLY_RGB, ghostColor: 'rgb(160,163,171)', trailRGB: '214,216,222',
    bio: 'Once NULL won and was finally saved, the ninth slot had room in it for one more. NULL didn\'t know how to draw a stickman, so he followed a tutorial and modelled one. He fights the way you\'d edit a scene: GRAB, ROTATE and SCALE each set a keyframe on you, and with all three set, his next punch sends you down the Z axis.',
    unlock: { hint: 'Get NULL all the way to the top of a tournament: pledge to him, or play as him. Once he\'s saved for good, the ninth slot has room for one more.', when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'null' && ev.winner === 'null' },
    style: { color: A.G_MID, colorBack: A.G_DK, glowRGB: POLY_RGB, width: 8, bodyless: true }, colors: { main: '#a0a3ab', light: '#eceef2', dark: '#3c3e45' },
    stats: { hp: 1080, speed: 530, jump: 1100, toughness: 0.95 }, dash: { speed: 1500, dur: 0.18, cd: 0.52, air: 1 }, ai: { range: [60, 125], abilityRate: 1.0, retreat: 0.12, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory, dash: K.dash },
    combo, air, abilities, ultimate, K, decor: A.DECOR,
    onDealHit(f, o, h) {
      if (f.combo >= 20 && f.state !== 'ult' && loose(o)) { h.kb = [520, -260]; h.launch = true; } // a long one always ends: they're sent off
      const T = f.brT; if (h.key !== undefined && T) T.key(h.key); if (h.tag === 'mesh') return; if (f.d && (f.state === 'attack' || f.state === 'ability')) f.d.landed = true;
      if (h.basic && T && T.full() && !f._brZ) { T.take(); f._brZ = o; }
    },
    ambient(f, dt) {
      const X = f.pup.fx; if (!f.m || !f.maxHp) return; const m = f.m, o = f.opp; if (!f.brT || f.brT.dead || f.brT.m !== m) { f.brT = null; if (m.phase === 'fight' && o) { f.brT = m.addEnt(new Panel(f)); if (f.brT) f.brT.m = m; } }
      const T = f.brT, st = f.state, busy = st === 'attack' || st === 'ability' || st === 'ult' || st === 'dash' || st === 'intro' || st === 'victory'; if (st !== 'attack') f._brA = 0; bounceUp(o, f);
      if (f._brZ) { const q = f._brZ; f._brZ = null; if (m.phase === 'fight' && q.hp > 0) { if (loose(q)) m.addEnt(new Fly(f, q)); else { q.takeHit({ dmg: 40, kb: [0, 0], unblockable: true, clash: false, element: 'poly', x: f.x, tag: 'mesh' }, f, q.x, q.y - 60); wireRing(q.x, q.y - 60, 170, pal(f)); say(q.x, q.y - 200, 'Z AXIS', AX.z, 34); } } }
      if (st !== 'ult') { X.keys = T ? T.k[0] + T.k[1] + T.k[2] : 0; X.chrome = T && T.full() ? 1 : 0; if (st !== 'intro') X.wire = st === 'dash' ? X.wire : max(0, (X.wire || 0) - dt * 6); }
      if (!busy) { X.fist = X.fistB = 1; X.yk = 1; X.yaw = U.damp(X.yaw || 0, 0, 14, dt); } if (f.kv && f.kv.brd && st !== 'dash') f.kv = null; f.dmgMult = f === m.player ? 1.4 : SL.vsHuman(f) ? 1.1 : 1.4;
    },
    /** round them, not through them: he goes in, and comes back out on the other side */
    dashTrail(f) { const k = U.clamp(f.st / 0.18, 0, 1), z = sin(k * PI), s = 1 - 0.3 * z; f.passThrough = true; if (!f.kv || f.kv.brd) f.kv = { brd: 1, sx: s, sy: s, cx: f.x, cy: f.y - 170, alpha: 1 - 0.25 * z }; f.pup.fx.wire = z * 0.75; f.pup.fx.yaw = -1.1 * sin(k * TAU); },
    dashFx(f) { polys(f.x, f.y - 50, 3, 90, undefined, pal(f)); }, jumpFx(f) { polys(f.x, f.y - 4, 3, 70, undefined, pal(f)); },
    intro(f, tmp, t) {
      // he starts out as what everything starts out as
      SL.samplePose(introKeys, t, tmp); if (!f.m) return; const X = f.pup.fx; f.pup.alpha = t < 0.42 ? 0.001 : 1; X.wire = t < 0.95 ? 1 : max(0, 1 - (t - 0.95) * 5); X.yk = 1; X.yaw = t < 1.15 ? -TAU * (1 - E.out(U.clamp((t - 0.42) / 0.73, 0, 1))) : 0;
      if (f.at(0.02)) { const x = f.x, y = f.y; Au().play('tick', 1); f.m.addEnt(new Bit(f, { life: 0.5, draw(ctx, tt) { const k = E.outBack(min(1, tt / 0.16)), z = U.clamp((tt - 0.3) / 0.14, 0, 1); mesh(ctx, G.cube, x, y - 34 - 34 * z, [30 * k * (1 - 0.6 * z), 30 * k * (1 + 1.3 * z), 30 * k * (1 - 0.6 * z)], rot(0.6 + tt * 5, TILT), pal(f), { sel: true, a: 1 - z * z }); } })); } if (f.at(0.36)) Au().play('whirr', 0.8); if (f.at(0.95)) { polys(f.x, f.y - 60, 12, 220, undefined, pal(f)); Au().play('tick', 0.9); wireRing(f.x, f.y - 60, 110, pal(f)); } if (f.at(1.2)) say(f.x, f.y - 200, 'Model loaded.', '#e8e9ee', 24);
    },
    victory(f, tmp, t) { SL.copyPose(tmp, t < 0.5 ? K.guard : K.victory); if (!f.m) return; const X = f.pup.fx; X.yk = 1; X.yaw = t < 0.7 ? 0 : -((t - 0.7) * 1.7) % TAU; X.chrome = t > 0.9 ? 1 : 0; if (f.at(0.9)) { polys(f.x, f.y - 120, 12, 200, undefined, pal(f)); Au().play('chime', 0.7); wireRing(f.x, f.y - 60, 140, pal(f)); } },
  };

  SL.Roster.push(BIRERT);
  SL.BirertKit = Object.assign({ Mesh, Panel, Fly, meshes }, A);
})();
