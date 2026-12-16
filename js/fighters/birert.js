/* =====================================================================
   BIRERT — Default Material (poly)
   Once NULL won and was finally saved, the ninth slot had room in it for
   one more. NULL did not know how to draw a stickman, so he followed a
   tutorial and MODELLED one: grey, untextured, ball-jointed, lit from the
   top left, and far too solid for a game made of lines. NULL named him
   after the first thing he typed. BIRERT is the only fighter here with a
   third dimension, and he uses it.
   Gimmicks:
   - he's drawn in 3D: shaded limbs, ball joints, an egg of a head.
   - Z-STEP: he steps INTO the screen, out of everybody's reach, walks
     round behind the foe in the background, and steps back out on the far
     side of them.
   - the DEFAULT CUBE he drops stays on the floor; hit it and it slides.
   - ROTATE turns the foe edge-on: a stickman seen from the side is a
     line, and a line can't do much for a second.
   - KEYFRAME: set a pose; use it again and he tweens straight back to it,
     through anything in the way.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const SK = SL.SK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 2.2;
  const G_HI = '#f1f2f5', G_LT = '#d3d5db', G_MID = '#a0a3ab', G_DK = '#666870', G_DEEP = '#45474e';
  const POLY_RGB = '170,174,184', WIRE = '#ffa63d', WIRE_RGB = '255,166,61';
  const ZSTEP = 0, EXTRUDE = 1, CUBE = 2, ROTATE = 3, KEY = 4;
  const LX = -0.6, LY = -0.8; // the light: top left, in world space
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const JN = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip'];

  // ---------------- poses ----------------
  const K = {
    idle: P(0.06, -0.05, 0.35, 1.7, -0.3, 1.6, 0.4, -0.5, -0.35, -0.35),
    guard: P(0.12, 0.05, 0.6, 2.2, 0.2, 2.3, 0.5, -0.6, -0.45, -0.4),
    jab0: P(0.1, 0, 0.5, 2.1, -0.2, 1.8, 0.5, -0.6, -0.4, -0.3),
    jab1: P(0.3, 0.05, 1.6, 0.05, -0.4, 1.7, 0.65, -0.6, -0.5, -0.25),
    hook0: P(-0.05, 0, -0.5, 1.8, 0.3, 1.9, 0.4, -0.5, -0.4, -0.3),
    hook1: P(0.35, 0.1, 1.3, 0.9, -0.5, 1.5, 0.7, -0.7, -0.55, -0.2),
    spin0: P(0.1, 0, 1.0, 1.2, -1.0, 1.2, 0.9, -1.6, -0.3, -0.4),
    spin1: P(-0.3, -0.15, 1.6, 0.4, -1.9, 0.4, 1.7, -0.05, -0.3, -0.2),
    airA: P(0.15, 0, 1.4, 1.2, -1.2, 1.0, 1.3, -2.0, -0.4, -1.1),
    airB: P(0.4, 0.2, 1.9, 0.4, -1.5, 0.4, 0.9, -0.05, -0.2, -1.5, 0.3),
    push: P(0.35, 0.05, 1.55, 0.05, 1.4, 0.05, 0.8, -0.6, -0.6, -0.2),
    extrude: P(0.25, 0, 1.57, 0, -0.6, 1.4, 0.7, -0.5, -0.55, -0.2),
    summon: P(-0.1, -0.35, 2.8, 0.2, 2.6, 0.3, 0.35, -0.3, -0.3, -0.2),
    grab: P(0.3, 0.1, 1.5, 0.3, 1.2, 0.5, 0.6, -0.6, -0.5, -0.3),
    twist: P(0.1, 0, 1.0, 1.5, 0.6, 1.7, 0.5, -0.6, -0.4, -0.3),
    key: P(-0.05, -0.1, 2.3, 0.6, -0.8, 1.2, 0.3, -0.4, -0.3, -0.25),
    tpose: P(0, 0, 1.57, 0, -1.57, 0, 0.12, 0, -0.12, 0),
    step: P(0.05, 0, 0.6, 1.4, -0.6, 1.4, 0.7, -0.9, -0.5, -0.5),
    palm: P(0.4, 0.05, 1.6, 0.0, -0.8, 1.0, 0.9, -0.6, -0.8, -0.1),
    kneel: P(0.3, 0.2, 0.9, 1.5, 0.8, 1.6, 1.4, -1.5, 0.05, -1.65),
    sit: P(0.15, -0.2, 0.7, 1.4, 0.5, 1.4, 1.5, -1.4, 1.3, -1.2),
    wave: P(-0.05, -0.3, 2.9, 0.9, -0.3, 1.4, 0.35, -0.4, -0.3, -0.2),
    victory: P(-0.05, -0.2, 1.57, 0, -1.57, 0, 0.12, 0, -0.12, 0),
    cutin: P(0.25, 0, 1.57, 0, -0.6, 1.4, 0.7, -0.5, -0.55, -0.2),
    charge: P(0.15, 0.1, 1.2, 1.4, 1.0, 1.6, 0.6, -0.8, -0.5, -0.4),
    portrait: P(0.02, -0.05, 0.35, 1.7, -0.3, 1.6, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- the element: poly (grey shards and voxels) ----------------
  function polys(x, y, n, sp, layer) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(0.3, 1) * sp;
      FX.add({ type: 'pixel', x: x + U.rand(-6, 6), y: y + U.rand(-6, 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, ay: 900, floor: 0, drag: 1.2, life: U.rand(0.35, 0.7), size: U.rand(4, 9), color: POLY_RGB, fill: [G_HI, G_LT, G_MID, G_DK][i % 4], add: false, layer: layer === undefined ? 1 : layer });
    }
  }
  function wireRing(x, y, r) { FX.ring(x, y, { r0: 6, r1: r || 60, life: 0.22, color: WIRE_RGB, w: 2 }); }
  SL.Elements.poly = {
    rgb: POLY_RGB, card: 'pixel', sfx: 'thunk',
    hit(x, y, p) { polys(x, y, Math.round(3 + 5 * p), 140 + 200 * p); if (p > 0.6) wireRing(x, y, 70); },
    jump(x, y) { polys(x, y - 4, 3, 70); },
    mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 3, life: 0.3, size: 4, color: POLY_RGB, fill: G_LT, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.poly = function (x, y, vx, vy) {
    if (Math.random() < 0.2) FX.add({ type: 'pixel', x, y, vx: vx * 0.1, vy: vy * 0.1, drag: 3, life: 0.25, size: U.rand(3, 5), color: POLY_RGB, fill: G_LT, add: false });
  };

  // ---------------- drawing in 3D ----------------
  /** a shaded cylinder from a to b, w wide, lit from the top left */
  function cyl(ctx, ax, ay, bx, by, w, s, white) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    let px = -dy / L, py = dx / L;
    if (px * LX + py * LY < 0) { px = -px; py = -py; }
    ctx.strokeStyle = INK; ctx.lineWidth = w + 2.6 * s;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    if (white) { ctx.strokeStyle = '#ffffff'; }
    else {
      const mx = (ax + bx) / 2, my = (ay + by) / 2, h = w / 2;
      const g = ctx.createLinearGradient(mx + px * h, my + py * h, mx - px * h, my - py * h);
      g.addColorStop(0, G_LT); g.addColorStop(0.22, G_HI); g.addColorStop(0.5, G_MID); g.addColorStop(0.85, G_DK); g.addColorStop(1, G_DEEP);
      ctx.strokeStyle = g;
    }
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  /** a shaded ball (rx/ry, rotated rot), with a highlight */
  function ball(ctx, x, y, rx, s, white, ry, rot) {
    ry = ry || rx;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, rx + 1.3 * s, ry + 1.3 * s, 0, 0, TAU); ctx.fill();
    if (white) ctx.fillStyle = '#ffffff';
    else {
      // the light is fixed in the world, so turn it back into this ball's frame
      const c = Math.cos(-(rot || 0)), sn = Math.sin(-(rot || 0)), lx = LX * c - LY * sn, ly = LX * sn + LY * c;
      const g = ctx.createRadialGradient(lx * rx * 0.45, ly * ry * 0.45, 0, 0, 0, Math.max(rx, ry) * 1.05);
      g.addColorStop(0, G_HI); g.addColorStop(0.35, G_LT); g.addColorStop(0.75, G_MID); g.addColorStop(1, G_DK);
      ctx.fillStyle = g;
    }
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** an axis-aligned box: the front face centred at (cx, cy), w x h, with depth d running up and to the right */
  function box3(ctx, cx, cy, w, h, d, a, wire) {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, dx = d * 0.7, dy = -d * 0.6;
    ctx.save(); ctx.globalAlpha *= a === undefined ? 1 : a; ctx.lineJoin = 'round';
    const top = () => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1 + dx, y0 + dy); ctx.lineTo(x0 + dx, y0 + dy); ctx.closePath(); };
    const side = () => { ctx.beginPath(); ctx.moveTo(x1, y0); ctx.lineTo(x1 + dx, y0 + dy); ctx.lineTo(x1 + dx, y1 + dy); ctx.lineTo(x1, y1); ctx.closePath(); };
    const front = () => { ctx.beginPath(); ctx.rect(x0, y0, w, h); };
    if (wire) {
      ctx.strokeStyle = WIRE; ctx.lineWidth = 2;
      top(); ctx.stroke(); side(); ctx.stroke(); front(); ctx.stroke();
      ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x0 + dx, y0 + dy); ctx.lineTo(x0 + dx, y1 + dy); ctx.lineTo(x1 + dx, y1 + dy); ctx.moveTo(x0 + dx, y1 + dy); ctx.lineTo(x0, y1); ctx.stroke(); ctx.setLineDash([]);
    } else {
      ctx.fillStyle = G_HI; top(); ctx.fill();
      ctx.fillStyle = G_DK; side(); ctx.fill();
      const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, G_LT); g.addColorStop(1, G_MID);
      ctx.fillStyle = g; front(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      top(); ctx.stroke(); side(); ctx.stroke(); front(); ctx.stroke();
    }
    ctx.restore();
  }
  /** a stickman in wireframe: thin bones and a square on every vertex */
  function wireJ(ctx, J, a, col) {
    const s = J.s;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col || WIRE; ctx.lineWidth = 1.4 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [p, q] of [['neck', 'hip'], ['sh', 'eF'], ['eF', 'hF'], ['sh', 'eB'], ['eB', 'hB'], ['hip', 'kF'], ['kF', 'fF'], ['hip', 'kB'], ['kB', 'fB'], ['neck', 'head']]) { ctx.moveTo(J[p].x, J[p].y); ctx.lineTo(J[q].x, J[q].y); }
    ctx.stroke();
    // the head as a low-poly ring
    ctx.beginPath(); for (let i = 0; i <= 8; i++) { const ang = i / 8 * TAU; ctx.lineTo(J.head.x + Math.cos(ang) * SK.head * s, J.head.y + Math.sin(ang) * SK.head * s); } ctx.stroke();
    ctx.fillStyle = col || WIRE;
    for (const k of ['hip', 'neck', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) ctx.fillRect(J[k].x - 1.8 * s, J[k].y - 1.8 * s, 3.6 * s, 3.6 * s);
    ctx.restore();
  }
  /** a keyframe diamond */
  function diamond(ctx, x, y, r, fill) {
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath();
    ctx.fillStyle = fill || '#ffd23d'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  }

  // ---------------- look: the whole body, rendered ----------------
  const LIMB = 8.2, JOINT = 4.6;
  function limb(ctx, J, a, b, c, s, wh, w) {
    cyl(ctx, J[a].x, J[a].y, J[b].x, J[b].y, (w || LIMB) * s, s, wh);
    cyl(ctx, J[b].x, J[b].y, J[c].x, J[c].y, (w || LIMB) * 0.9 * s, s, wh);
    ball(ctx, J[b].x, J[b].y, JOINT * s, s, wh);
  }
  function hand(ctx, J, k, s, wh) { ball(ctx, J[k].x, J[k].y, 4.4 * s, s, wh, 3.6 * s, 0); }
  function foot(ctx, J, kk, ff, s, wh) {
    const f = J.facing, x = J[ff].x, y = J[ff].y, dx = J[ff].x - J[kk].x, dy = J[ff].y - J[kk].y, ang = Math.atan2(dy, dx) - f * Math.PI / 2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(f * 4 * s, 0, 8.6 * s, 4.4 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = wh ? '#ffffff' : G_MID; ctx.beginPath(); ctx.ellipse(f * 4 * s, 0, 7.4 * s, 3.2 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = wh ? '#ffffff' : G_LT; ctx.beginPath(); ctx.ellipse(f * 4 * s, -1 * s, 5.4 * s, 1.6 * s, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function mid(ctx, pup, J, alpha) {
    const s = J.s, wh = pup.flash > 0;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round';
    limb(ctx, J, 'sh', 'eB', 'hB', s, wh); hand(ctx, J, 'hB', s, wh);
    limb(ctx, J, 'hip', 'kB', 'fB', s, wh, 9.4); foot(ctx, J, 'kB', 'fB', s, wh);
    ctx.restore();
  }
  function front(ctx, pup, J, alpha) {
    const s = J.s, wh = pup.flash > 0, t = pup.t || 0;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round';
    // torso: chest, a ball at the waist, pelvis
    const wx = U.lerp(J.neck.x, J.hip.x, 0.62), wy = U.lerp(J.neck.y, J.hip.y, 0.62);
    const cx = U.lerp(J.neck.x, J.hip.x, 0.08), cy = U.lerp(J.neck.y, J.hip.y, 0.08);
    cyl(ctx, cx, cy, wx, wy, 15 * s, s, wh);
    ball(ctx, wx, wy, 5.2 * s, s, wh);
    cyl(ctx, U.lerp(J.neck.x, J.hip.x, 0.8), U.lerp(J.neck.y, J.hip.y, 0.8), J.hip.x, J.hip.y, 13 * s, s, wh);
    ball(ctx, J.hip.x, J.hip.y, 5 * s, s, wh);
    // front leg
    limb(ctx, J, 'hip', 'kF', 'fF', s, wh, 9.4); foot(ctx, J, 'kF', 'fF', s, wh);
    // neck and head: an egg, a little longer than it is wide, with a seam down the face
    cyl(ctx, J.neck.x, J.neck.y, U.lerp(J.neck.x, J.head.x, 0.6), U.lerp(J.neck.y, J.head.y, 0.6), 5 * s, s, wh);
    const rot = Math.atan2(J.up.y, J.up.x) + Math.PI / 2;
    ball(ctx, J.head.x, J.head.y, SK.head * 0.92 * s, s, wh, SK.head * 1.1 * s, rot);
    if (!wh) {
      ctx.strokeStyle = 'rgba(69,71,78,0.45)'; ctx.lineWidth = 0.9 * s;
      ctx.beginPath(); ctx.ellipse(J.head.x, J.head.y, SK.head * 0.92 * s * 0.55, SK.head * 1.1 * s, rot, -Math.PI / 2 * J.facing - 1.2, -Math.PI / 2 * J.facing + 1.2); ctx.stroke();
      // a hard little specular dot
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.ellipse(J.head.x + LX * 5 * s, J.head.y + LY * 5.5 * s, 2.2 * s, 1.4 * s, -0.6, 0, TAU); ctx.fill();
    }
    // shoulder and the front arm
    ball(ctx, J.sh.x, J.sh.y, 5 * s, s, wh);
    limb(ctx, J, 'sh', 'eF', 'hF', s, wh); hand(ctx, J, 'hF', s, wh);
    // wireframe overlay (while he's in the background, or tweening)
    const wf = pup.fx.wire || 0;
    if (wf > 0.01) wireJ(ctx, J, wf, WIRE);
    // the extruded arm
    const ex = pup.fx.ext || 0;
    if (ex > 0.5) {
      const h = 22 * s, len = ex, f = J.facing, x0 = J.hF.x, cxx = x0 + f * len / 2;
      box3(ctx, cxx, J.hF.y, len, h, 12 * s, 1);
    }
    void t;
    ctx.restore();
  }

  // ---------------- the moves ----------------
  /** the default cube: dropped from the sky, sits on the floor, and slides when he hits it */
  class Cube {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.y = -640; this.vy = 600; this.vx = 0; this.t = 0; this.dead = false; this.S = 70; this.fall = true; this.hitT = 0; this.out = 0; this.bounces = 0; this.spin = 0; }
    box() { return { x: this.x, y: this.y - this.S / 2, hw: this.S / 2, hh: this.S / 2 }; }
    shatter(m) { if (this.out) return; this.out = 0.001; polys(this.x, this.y - 30, 18, 320); Au().play('shatter', 0.6); }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, W = m.arena.width, S = this.S;
      if (this.out) { this.out += dt; if (this.out > 0.05) this.dead = true; return; }
      if (m.phase !== 'fight' && m.phase !== 'ult') { this.shatter(m); return; }
      if (this.hitT > 0) this.hitT -= dt;
      if (this.fall) {
        this.vy += 3400 * dt; this.y += this.vy * dt;
        if (this.y >= 0) {
          this.y = 0; this.fall = false; this.vy = 0;
          m.cam.shake(5); FX.dust(this.x, 0, 10); Au().play('heavy', 0.8); Au().play('thunk', 0.8);
        }
      } else if (this.vx) {
        // sliding: it skids along the floor and stops at the walls
        this.x += this.vx * dt; this.vx *= Math.exp(-1.6 * dt);
        this.spin += dt * 0;
        if (Math.random() < dt * 30) FX.dust(this.x - Math.sign(this.vx) * S / 2, 0, 1);
        if (this.x < S / 2 + 10 || this.x > W - S / 2 - 10) { this.x = U.clamp(this.x, S / 2 + 10, W - S / 2 - 10); this.shatter(m); return; }
        if (Math.abs(this.vx) < 80) this.vx = 0;
      }
      // anyone it lands on, or slides into
      const danger = (this.fall && this.vy > 400) || Math.abs(this.vx) > 300;
      if (danger && this.hitT <= 0 && o.hp > 0 && o.state !== 'ultVictim' && m.phase === 'fight') {
        const hb = o.hurtbox(), b = this.box();
        if (Math.abs(hb.x - b.x) < hb.hw + b.hw && Math.abs(hb.y - b.y) < hb.hh + b.hh) {
          const dir = this.vx ? Math.sign(this.vx) : (U.sign(o.x - this.x) || f.facing);
          const res = o.takeHit(this.vx ? { dmg: 16, kb: [dir * 0 + 380, -560], stun: 0.5, launch: true, heavy: true, element: 'poly', x: this.x, kbDir: dir } : { dmg: 18, kb: [260, -200], stun: 0.55, heavy: true, element: 'poly', x: this.x, kbDir: dir }, f, hb.x, b.y);
          if (res) {
            this.hitT = 0.4;
            if (res === 'hit') say(o.x, o.y - 200, this.vx ? 'SLIDE!' : 'DEFAULT CUBE!', '#e8e9ee', 26);
            if (this.vx) { this.shatter(m); return; }
            if (this.fall) { this.y = Math.min(this.y, hb.y - hb.hh); this.vy = -300; }
          }
        }
      }
      // his blows knock it along the floor
      if (!this.fall && !this.vx) {
        const b = this.box();
        for (const h of m.hitboxes) {
          if (h.dead || h.owner !== f || !h.dmg) continue;
          if (Math.abs(h.x - b.x) < h.hw + b.hw && Math.abs(h.y - b.y) < h.hh + b.hh) {
            this.vx = (U.sign(this.x - f.x) || f.facing) * 1250;
            Au().play('punch', 0.8); Au().play('thunk', 0.7); polys(this.x, this.y - 35, 6, 160);
            wireRing(this.x, this.y - 35, 60);
            break;
          }
        }
      }
      if (this.t > 6) this.shatter(m);
    }
    draw(ctx) {
      const S = this.S, blink = this.t > 5 && Math.floor(this.t * 10) % 2 ? 0.5 : 1;
      if (this.fall && this.y < -40) {
        // a wireframe preview on the floor where it's going to land
        box3(ctx, this.x, -S / 2, S, S, S * 0.5, 0.7, true);
      }
      box3(ctx, this.x, this.y - S / 2, S, S, S * 0.5, blink);
    }
  }
  function cubes(f) { const m = f.m; return m ? m.ents.filter((e) => e instanceof Cube && e.f === f && !e.dead && !e.out) : []; }

  /** Rotate: the foe turned edge-on for a moment (drawn as a line) */
  class Flat {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.o = o; this.t = 0; this.dead = false; this.kv = { q: 1, sx: 1 }; }
    update(dt, m) {
      this.t += dt;
      const o = this.o, kv = this.kv;
      const end = this.t > 1.25 || !o.isHit() && this.t > 0.2 || o.state === 'ultVictim' || o.hp <= 0 || m.phase !== 'fight';
      if (end) {
        if (o.kv === kv) o.kv = null;
        if (!this.endT) { this.endT = this.t; Au().play('whirr', 0.4); }
        this.dead = true; return;
      }
      const k = this.t < 0.14 ? 1 - U.ease.out(this.t / 0.14) * 0.92 : this.t > 1.1 ? 0.08 + 0.92 * (this.t - 1.1) / 0.15 : 0.08;
      kv.sx = k; kv.cx = o.x; kv.cy = o.y - 58;
      if (!o.kv || o.kv.q) o.kv = kv;
    }
    draw(ctx) {
      const o = this.o, a = Math.min(1, this.t * 6) * 0.9;
      // a rotate gizmo round them
      ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 2.4;
      const cx = o.x, cy = o.y - 60, r = 74;
      ctx.strokeStyle = 'rgb(76,200,90)'; ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.25, r, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgb(230,70,70)'; ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.2, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgb(70,120,240)'; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, this.t / 0.14) * 0.25); ctx.stroke();
      ctx.restore();
    }
  }

  /** Keyframe: a wireframe copy of him where he set it, with a diamond over its head */
  class Key {
    constructor(f) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.J = SL.snapJ(f.pup.J); this.x = f.x; this.y = f.y; this.facing = f.facing; this.t = 0; this.life = 6; this.dead = false; this.used = false; }
    update(dt, m) { this.t += dt; if (this.t > this.life || this.used || (m.phase !== 'fight' && m.phase !== 'ult')) this.dead = true; }
    draw(ctx) {
      const a = Math.min(1, this.t * 6) * (this.t > this.life - 1 ? (Math.floor(this.t * 10) % 2 ? 1 : 0.4) : 1);
      wireJ(ctx, this.J, 0.85 * a, WIRE);
      ctx.save(); ctx.globalAlpha = a; diamond(ctx, this.J.head.x, this.J.head.y - 30, 8); ctx.restore();
    }
  }
  function keyOf(f) { const m = f.m; if (!m) return null; const k = f.key; return k && !k.dead && m.ents.indexOf(k) >= 0 ? k : null; }

  const ICON = {
    zstep: (ctx, s) => { ctx.lineWidth = 0.07 * s; ctx.strokeRect(-0.36 * s, -0.1 * s, 0.4 * s, 0.4 * s); ctx.globalAlpha = 0.5; ctx.strokeRect(-0.1 * s, -0.36 * s, 0.4 * s, 0.4 * s); ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(-0.16 * s, 0.1 * s); ctx.lineTo(0.1 * s, -0.16 * s); ctx.stroke(); },
    extrude: (ctx, s) => { ctx.fillRect(-0.42 * s, -0.12 * s, 0.7 * s, 0.24 * s); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(-0.42 * s, -0.12 * s); ctx.lineTo(-0.3 * s, -0.24 * s); ctx.lineTo(0.4 * s, -0.24 * s); ctx.lineTo(0.28 * s, -0.12 * s); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; },
    cube: (ctx, s) => { ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.moveTo(0, -0.4 * s); ctx.lineTo(0.36 * s, -0.2 * s); ctx.lineTo(0.36 * s, 0.22 * s); ctx.lineTo(0, 0.42 * s); ctx.lineTo(-0.36 * s, 0.22 * s); ctx.lineTo(-0.36 * s, -0.2 * s); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(-0.36 * s, -0.2 * s); ctx.lineTo(0, 0); ctx.lineTo(0.36 * s, -0.2 * s); ctx.moveTo(0, 0); ctx.lineTo(0, 0.42 * s); ctx.stroke(); ctx.globalAlpha = 1; },
    rotate: (ctx, s) => { ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.ellipse(0, 0, 0.12 * s, 0.4 * s, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 0.4 * s, 0.1 * s, 0, 0, TAU); ctx.stroke(); },
    key: (ctx, s) => { ctx.beginPath(); ctx.moveTo(0, -0.36 * s); ctx.lineTo(0.36 * s, 0); ctx.lineTo(0, 0.36 * s); ctx.lineTo(-0.36 * s, 0); ctx.closePath(); ctx.fill(); },
  };

  const abilities = [
    {
      id: 'zstep', name: 'Z-Step', cd: 5,
      desc: 'Steps INTO the screen, where nothing in this flat little world can touch him, walks round behind the foe in the background, and steps back out on the far side of them with an open palm.',
      icon: ICON.zstep,
      ai: { range: [60, 520], w: 0.9 },
      start(f) { f.vx = 0; f.passThrough = true; f.inv = 0.7; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width, fx = f.pup.fx;
        f.inv = Math.max(f.inv, t < 0.5 ? 0.1 : 0);
        // in: smaller, foggier, up the screen a little
        const depth = t < 0.12 ? U.ease.out(t / 0.12) : t < 0.5 ? 1 : 1 - U.ease.in(Math.min(1, (t - 0.5) / 0.1));
        const sc = 1 - 0.24 * depth;
        f.kv = { q: 1, sx: sc, sy: sc, cx: f.x, cy: f.y - 120, sil: '#c3c6cf', silA: 0.45 * depth, alpha: 1 - 0.3 * depth };
        fx.wire = 0.6 * depth;
        if (f.at(0.01)) { Au().play('whirr', 0.6); wireRing(f.x, f.y - 60, 70); }
        if (t < 0.12) { f.pose(K.step, 26); f.vx = 0; if (!f.onGround) { f.vy = 0; f.grav = 0; } return false; }
        if (t < 0.5) {
          // round behind them
          if (d.tx === undefined) { const side = U.sign(o.x - f.x) || f.facing; d.tx = U.clamp(o.x + side * 95, 40, W - 40); if (Math.abs(d.tx - o.x) < 60) d.tx = U.clamp(o.x - side * 95, 40, W - 40); }
          d.tx = U.lerp(d.tx, U.clamp(o.x + (U.sign(d.tx - o.x) || 1) * 95, 40, W - 40), 0.1);
          f.x = U.damp(f.x, d.tx, 9, dt); f.vx = 0; f.grav = 0; f.vy = 0;
          SL.walkPose(f._tmp2, t * 14); f.pup.set(f._tmp2, 20);
          f.facing = U.sign(d.tx - f.x) || f.facing;
          return false;
        }
        if (!d.out) {
          d.out = true; f.grav = 1; f.passThrough = false;
          f.face();
          f.hitbox({ ox: 44, oy: -74, hw: 50, hh: 50, life: 0.1, dmg: 18, kb: [300, -200], stun: 0.5, element: 'poly' });
          Au().play('whoosh', 0.7); Au().play('thunk', 0.5);
          polys(f.x, f.y - 60, 6, 160);
        }
        f.pose(K.palm, 40);
        if (t >= 0.74) { f.kv = null; fx.wire = 0; return true; }
        return false;
      },
      cancel(f) { f.kv = null; f.passThrough = false; f.grav = 1; f.pup.fx.wire = 0; },
    },
    {
      id: 'extrude', name: 'Extrude', cd: 2.4,
      desc: 'Pulls his fist straight out along its own length, a solid grey box as long as two stickmen, and pulls it back in. Anything at the end of it is pushed away hard.',
      icon: ICON.extrude,
      ai: { range: [120, 330], w: 1, poke: true },
      start(f) { f.vx *= 0.2; },
      update(f, t, dt, m) {
        const fx = f.pup.fx;
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(t < 0.08 ? K.jab0 : K.extrude, 40);
        const out = t < 0.08 ? 0 : t < 0.16 ? U.ease.out((t - 0.08) / 0.08) : t < 0.3 ? 1 : 1 - U.ease.in(Math.min(1, (t - 0.3) / 0.1));
        fx.ext = 250 * out * f.pup.J.s;
        if (f.at(0.1)) {
          Au().play('whirr', 0.7); Au().play('punch', 0.5);
          f.hitbox({ ox: 150, oy: -88, hw: 128, hh: 22, life: 0.12, dmg: 20, kb: [520, -160], stun: 0.42, element: 'poly' });
        }
        if (t >= 0.44) { fx.ext = 0; return true; }
        return false;
      },
      cancel(f) { f.pup.fx.ext = 0; },
    },
    {
      id: 'cube', name: 'Default Cube', cd: 7,
      desc: 'Drops a big grey cube out of the sky on top of the foe. It stays on the floor for a few seconds: hit it with anything and it slides off across the stage into whoever is in the way.',
      icon: ICON.cube,
      ai: { range: [100, 900], w: 0.8 },
      start(f) { f.vx *= 0.3; },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(K.summon, 26);
        if (f.at(0.14)) {
          const o = f.opp, W = m.arena.width;
          for (const c of cubes(f)) c.shatter(m);
          m.addEnt(new Cube(f, U.clamp(o.x + o.vx * 0.25, 60, W - 60)));
          Au().play('click', 0.8);
        }
        return t >= 0.36;
      },
    },
    {
      id: 'rotate', name: 'Rotate 90', cd: 9,
      desc: 'Grabs the foe and turns them a quarter turn on the spot, so they face into the screen. A stickman seen side-on is just a line, and a line can\'t do much: they\'re stuck for a second while he hits them. Goes through guard.',
      icon: ICON.rotate,
      ai: { range: [0, 140], w: 0.9, ground: false },
      start(f) { f.vx = f.facing * 260; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        f.vx = U.damp(f.vx, 0, 8, dt);
        f.pose(t < 0.1 ? K.grab : K.twist, 34);
        if (f.at(0.1)) {
          const hb = o.hurtbox(), reach = Math.abs(hb.x - (f.x + f.facing * 50)) < hb.hw + 60 && Math.abs(hb.y - (f.y - 60)) < hb.hh + 50;
          if (reach && o.hp > 0 && o.state !== 'ultVictim') {
            const res = o.takeHit({ dmg: 8, kb: [10, 0], stun: 1.15, unblockable: true, clash: false, element: 'poly', x: f.x, kbDir: f.facing }, f, hb.x, hb.y);
            if (res === 'hit') { d.ok = true; m.addEnt(new Flat(f, o)); Au().play('whirr', 1); say(o.x, o.y - 200, 'ROTATE 90°', '#e8e9ee', 24); o.vx = 0; }
          }
          if (!d.ok) Au().play('whoosh', 0.4);
        }
        return t >= (d.ok ? 0.3 : 0.5);
      },
    },
    {
      id: 'key', name: 'Keyframe', cd: 7,
      desc: 'First press: sets a keyframe, a wireframe copy of himself exactly where he is. Press it again within six seconds and he tweens straight back to it, smooth as anything, hitting whatever is in the way.',
      icon: ICON.key,
      ai: { range: [0, 900], w: 0.6 },
      start(f, m) {
        const k = keyOf(f);
        if (!k) {
          f.d.set = true;
          f.key = m.addEnt(new Key(f));
          f.cds[KEY] = 0.6;
          Au().play('click', 0.9); Au().play('tick', 0.6);
        } else { f.d.k = k; f.d.x0 = f.x; f.d.y0 = f.y; f.passThrough = true; f.inv = 0.5; }
      },
      update(f, t, dt, m) {
        const d = f.d, fx = f.pup.fx;
        if (d.set) { f.pose(K.key, 30); f.vx = U.damp(f.vx, 0, 10, dt); return t >= 0.2; }
        const k = d.k, u = U.ease.inOut(Math.min(1, t / 0.32));
        f.grav = 0; f.vy = 0; f.vx = 0;
        f.x = U.lerp(d.x0, k.x, u); f.y = Math.min(0, U.lerp(d.y0, k.y, u)); f.onGround = f.y >= 0;
        f.facing = k.facing;
        fx.wire = 1 - u * 0.5;
        f.pup.set(SL.lerpPose(f._tmp2, K.step, K.key, u), 30);
        if (Math.random() < dt * 40) f.ghosts.push({ J: SL.snapJ(f.pup.J), t: 0, col: WIRE, life: 0.3 });
        if (f.at(0.01)) {
          Au().play('whirr', 1);
          f.hitbox({ ox: 0, oy: -60, hw: 46, hh: 60, life: 0.32, dmg: 17, kb: [Math.abs(k.x - d.x0) > 10 ? 320 : 120, -560], kbDir: U.sign(k.x - d.x0) || f.facing, stun: 0.5, launch: true, element: 'poly' });
        }
        if (t >= 0.32) {
          if (!d.done) { d.done = true; k.used = true; f.passThrough = false; f.grav = 1; polys(f.x, f.y - 60, 8, 180); Au().play('tick', 0.8); fx.wire = 0; }
          f.pose(K.key, 30);
          return t >= 0.42;
        }
        return false;
      },
      cancel(f) { f.passThrough = false; f.grav = 1; f.pup.fx.wire = 0; },
    },
  ];

  /** a 3D viewport, in screen space: a dark backdrop and a grid floor seen from angle ang */
  function grid(ctx, ang, a, W, H) {
    W = W || 1280; H = H || 720;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = '#3a3b40'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H * 0.42, 50, W / 2, H * 0.42, W * 0.6); g.addColorStop(0, 'rgba(90,92,100,0.8)'); g.addColorStop(1, 'rgba(30,31,35,0.9)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const hy = H / 2, cx = W / 2;
    ctx.lineWidth = 1;
    for (let i = -12; i <= 12; i++) {
      for (const axis of [0, 1]) {
        const a0 = ang + axis * Math.PI / 2, ux = Math.cos(a0), uy = Math.sin(a0);
        const pts = [];
        for (let j = -12; j <= 12; j++) {
          const X = i * ux - j * uy, Z = i * uy + j * ux + 14;
          if (Z >= 0.5) pts.push({ x: cx + X / Z * 520, y: hy + 512 / Z });
        }
        if (pts.length < 2) continue;
        ctx.strokeStyle = i === 0 ? (axis ? 'rgba(110,170,80,0.8)' : 'rgba(200,80,80,0.8)') : 'rgba(120,122,130,0.5)';
        ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---------------- ultimate: FULL RENDER ----------------
  /** the viewport: a dark grid floor that swings round as the camera orbits, and the render buckets */
  class Viewport {
    constructor(c) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.dead = false; this.t = 0; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c) this.dead = true; }
    draw(ctx, m) {
      const d = this.c.d, a = d.vpA || 0, o = this.c.o;
      if (a > 0.01) {
        m.cam.screen(ctx);
        grid(ctx, d.orbit || 0, a);
        m.cam.world(ctx);
      }
      // the render buckets: squares round the foe, filling in one by one
      if (d.buckets) {
        const cx = d.bx, cy = d.by, n = d.buckets, sz = 52;
        ctx.save(); ctx.lineWidth = 2;
        for (let i = 0; i < 12; i++) {
          const gx = (i % 4) - 2, gy = Math.floor(i / 4) - 1.5, x = cx + gx * sz, y = cy + gy * sz;
          if (i < n - 1) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y, sz, sz); }
          if (i === n - 1 || i === n) {
            ctx.strokeStyle = WIRE; const c = 12;
            ctx.beginPath();
            ctx.moveTo(x, y + c); ctx.lineTo(x, y); ctx.lineTo(x + c, y);
            ctx.moveTo(x + sz - c, y); ctx.lineTo(x + sz, y); ctx.lineTo(x + sz, y + c);
            ctx.moveTo(x + sz, y + sz - c); ctx.lineTo(x + sz, y + sz); ctx.lineTo(x + sz - c, y + sz);
            ctx.moveTo(x + c, y + sz); ctx.lineTo(x, y + sz); ctx.lineTo(x, y + sz - c);
            ctx.stroke();
          }
        }
        // progress bar
        const k = Math.min(1, n / 12);
        ctx.fillStyle = 'rgba(20,20,24,0.85)'; ctx.fillRect(cx - 110, cy - 150, 220, 26);
        ctx.fillStyle = WIRE; ctx.fillRect(cx - 106, cy - 146, 212 * k, 18);
        ctx.font = '700 13px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
        ctx.fillText(k >= 1 ? 'RENDER COMPLETE' : 'RENDERING... ' + Math.round(k * 100) + '%', cx, cy - 132);
        ctx.restore();
        void o;
      }
    }
  }
  const ultimate = {
    name: 'Full Render',
    kanji: '描画',
    desc: 'Pulls the foe out of the 2D world into his viewport. Every blow is from a new camera angle as the view orbits round them; then he hits RENDER, and the last one lands at full quality. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.lineWidth = 0.06 * s; for (let i = 0; i < 4; i++) ctx.strokeRect((-0.4 + (i % 2) * 0.42) * s, (-0.4 + Math.floor(i / 2) * 0.42) * s, 0.38 * s, 0.38 * s); ctx.fillRect(-0.4 * s, -0.4 * s, 0.38 * s, 0.38 * s); },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, cx: U.clamp((f.x + o.x) / 2, 300, W - 300), orbit: 0, vpA: 0, hits: 0 };
      m.addEnt(new Viewport(c));
      Au().play('whirr', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const ox = d.cx + dir * 70;
      // ---- into the viewport ----
      if (t < 0.6) {
        d.vpA = Math.min(1, t * 2.2);
        o.x = U.damp(o.x, ox, 8, dt); o.y = U.damp(o.y, 0, 10, dt); o.onGround = true; o.pup.set(PO.hurt, 8); o.facing = -dir;
        f.x = U.damp(f.x, d.cx - dir * 80, 8, dt); f.y = 0; f.facing = dir;
        f.pose(K.tpose, 10); f.pup.fx.wire = Math.min(1, t * 3);
        o.kv = o.kv && !o.kv.q ? o.kv : { q: 1, sil: '#a6a9b1', silA: Math.min(0.9, t * 2) };
        m.focus = { x: d.cx, y: -100, z: 1.15, k: 6 };
        return false;
      }
      f.pup.fx.wire = 0;
      // ---- six blows, each from a new angle: the camera orbits (the grid swings, and they swap sides) ----
      if (t < 2.7) {
        const i = Math.min(5, Math.floor((t - 0.6) / 0.35));
        if (i !== d.i) {
          d.i = i;
          // the cut: the view swings 60 degrees, and he's somewhere else round them
          d.orbit = i * Math.PI / 3;
          const side = i % 2 ? 1 : -1;
          f.x = ox + side * dir * 76; f.y = i === 4 ? -80 : 0; f.onGround = f.y >= 0; f.facing = U.sign(o.x - f.x) || dir;
          f.pup.snap([K.jab1, K.hook1, K.spin1, K.palm, K.airB, K.extrude][i]);
          d.hitAt = t + 0.08; Au().play('click', 0.7);
          m.flash('255,255,255', 0.12);
        }
        if (d.hitAt && t >= d.hitAt) {
          d.hitAt = 0;
          m.ultHit(c, 6, { stop: 0.05, shake: 5, sfx: 'punch', power: 0.6 });
          const oc = o.center(); polys(oc.x, oc.y, 8, 220); wireRing(oc.x, oc.y, 80);
          SL.copyPose(o._tmp2, d.i % 2 ? PO.hurt : PO.hurt2); o._tmp2[10] = (d.i % 2 ? 1 : -1) * 0.18; o.pup.set(o._tmp2, 26);
        }
        if (d.i === 4) { f.y = U.damp(f.y, 0, 6, dt); }
        o.x = U.damp(o.x, ox, 10, dt); o.y = U.damp(o.y, -24, 8, dt); o.onGround = false; o.vx = o.vy = 0;
        o.kv = o.kv && !o.kv.q ? o.kv : { q: 1, sil: '#a6a9b1', silA: 0.9 };
        m.focus = { x: ox, y: -90, z: 1.3, k: 8 };
        return false;
      }
      // ---- RENDER: buckets fill in round the foe ----
      if (t < 3.9) {
        if (cross(2.7)) { f.y = 0; f.onGround = true; f.x = ox - dir * 150; f.facing = dir; Au().play('whirr', 0.8); d.bx = o.x; d.by = o.y - 60; }
        d.buckets = Math.min(12, Math.floor((t - 2.7) / 0.09) + 1);
        if (d.buckets !== d.lb) { d.lb = d.buckets; Au().play('tick', 0.5); }
        // as each bucket finishes, the grey drains off them
        o.kv = o.kv && !o.kv.q ? o.kv : { q: 1, sil: '#a6a9b1', silA: 0.9 * (1 - d.buckets / 12) };
        o.pup.set(PO.hurt, 8); o.x = U.damp(o.x, ox, 10, dt);
        f.pose(K.charge, 16);
        m.focus = { x: (f.x + o.x) / 2, y: -100, z: 1.15, k: 5 };
        return false;
      }
      // ---- full quality ----
      if (cross(3.9)) {
        if (o.kv && o.kv.q) o.kv = null;
        d.buckets = 0;
        f.pup.snap(K.extrude); f.pup.fx.ext = 0;
        Au().play('whoosh', 1);
      }
      f.pose(K.extrude, 40);
      f.pup.fx.ext = Math.min(1, (t - 3.9) / 0.08) * 220 * f.pup.J.s * (t < 4.4 ? 1 : Math.max(0, 1 - (t - 4.4) * 6));
      if (cross(3.98)) {
        m.flash('255,255,255', 0.9);
        Au().play('boom', 0.9); Au().play('heavy', 1);
        m.ultFinish(c, 32, dir * 820, -700);
        polys(o.x, -60, 30, 520);
        wireRing(o.x, -60, 200);
        say(o.x, -260, 'RENDERED.', '#ffffff', 30);
      }
      if (t > 4.1) d.vpA = Math.max(0, 1 - (t - 4.1) * 2.5);
      m.focus = { x: d.cx, y: -110, z: 1.0, k: 4 };
      if (t >= 4.7) { f.pup.fx.ext = 0; return true; }
      return false;
    },
  };

  // ---------------- basic combo: jab, hook, and a spin on the Y axis ----------------
  const combo = [
    {
      dur: 0.24, cancel: 0.12, lunge: 110, trail: 'handF', trailT: [0.04, 0.12],
      keys: [[0, K.jab0], [0.07, K.jab1, U.ease.out], [0.15, K.jab1], [0.24, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 60, oy: -82, hw: 44, hh: 32, dmg: 17, kb: [150, -30], stun: 0.32 }],
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 120, trail: 'handF', trailT: [0.05, 0.14],
      keys: [[0, K.hook0], [0.08, K.hook1, U.ease.out], [0.19, K.hook1], [0.3, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 56, oy: -82, hw: 46, hh: 36, dmg: 20, kb: [200, -50], stun: 0.34 }],
    },
    {
      // a full turn round his own vertical axis, the leg out the whole way: the one move only he can do
      dur: 0.5, cancel: 0.34, lunge: 150, trail: 'footF', trailT: [0.1, 0.3],
      keys: [[0, K.spin0], [0.1, K.spin0], [0.18, K.spin1, U.ease.out], [0.4, K.spin1], [0.5, K.idle]],
      hits: [{ t: 0.2, life: 0.1, ox: 70, oy: -88, hw: 60, hh: 44, dmg: 30, kb: [440, -460], launch: true, heavy: true }],
      fx(f, t) {
        const u = U.clamp((t - 0.06) / 0.3, 0, 1), ang = U.ease.inOut(u) * TAU;
        f.kv = u > 0 && u < 1 ? { q: 1, sx: Math.cos(ang) * 0.85 + (Math.cos(ang) >= 0 ? 0.15 : -0.15), cx: f.x, cy: f.y - 58 } : null;
        if (f.at(0.2)) Au().play('whoosh', 0.7);
      },
    },
  ];
  const air = {
    dur: 0.44, cancel: 0.3, grav: 0.55, trail: 'footF', trailT: [0.06, 0.24],
    keys: [[0, K.airA], [0.1, K.airA], [0.16, K.airB, U.ease.out], [0.44, PO.fall]],
    hits: [{ t: 0.15, life: 0.1, ox: 46, oy: -30, hw: 54, hh: 46, dmg: 26, kb: [300, -120], stun: 0.42 }],
    fx(f) { if (f.at(0.15)) Au().play('whoosh', 0.5); },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = Math.abs(c.dy || 0), m = f.m;
    // a cube between him and the foe: hit it into them
    for (const cb of cubes(f)) {
      if (cb.fall || cb.vx) continue;
      const toCube = cb.x - f.x, toFoe = o.x - f.x;
      if (Math.sign(toCube) === Math.sign(toFoe) && Math.abs(toCube) < Math.abs(toFoe) && Math.abs(toCube) < 110 && Math.abs(o.y) < 80) {
        f.facing = Math.sign(toCube) || f.facing;
        ai.press('attack'); ai.comboT = 0.3; ai.comboPress = 0.1; ai.mx = 0; return true;
      }
      if (Math.sign(toCube) === Math.sign(toFoe) && Math.abs(toCube) < Math.abs(toFoe) && Math.abs(toCube) < 300 && ai.ok(EXTRUDE) && r < 0.6) { ai.press('ab', EXTRUDE); return true; }
    }
    // a keyframe set: tween back through them when they're between him and it
    const k = keyOf(f);
    if (k && ai.ok(KEY)) {
      const between = (o.x - f.x) * (k.x - o.x) > 0 && Math.abs(o.y - k.y) < 120;
      if (between && r < 0.7) { ai.press('ab', KEY); return true; }
      if (f.hp < f.maxHp * 0.5 && f.isHit && r < 0.1) { ai.press('ab', KEY); return true; }
    }
    if (dist < 130 && o.onGround && ai.ok(ROTATE) && r < 0.4) { ai.press('ab', ROTATE); return true; }
    if (dist > 120 && dist < 320 && dy < 80 && ai.ok(EXTRUDE) && r < 0.45) { ai.press('ab', EXTRUDE); return true; }
    if (dist > 140 && dist < 520 && ai.ok(ZSTEP) && r < 0.35) { ai.press('ab', ZSTEP); return true; }
    if (dist > 160 && ai.ok(CUBE) && !cubes(f).length && r < 0.4) { ai.press('ab', CUBE); return true; }
    if (!k && ai.ok(KEY) && dist > 200 && r < 0.25) { ai.press('ab', KEY); return true; }
    void m;
    return false;
  }

  const introKeys = [[0, K.tpose], [0.9, K.tpose], [1.2, K.guard, U.ease.out], [1.6, K.idle]];

  const BIRERT = {
    id: 'birert',
    name: 'BIRERT',
    title: 'Default Material',
    kanji: '型',
    element: 'poly',
    elementRGB: POLY_RGB,
    ghostColor: 'rgb(160,163,171)',
    trailRGB: '214,216,222',
    bio: 'Once NULL won and was finally saved, the ninth slot had room in it for one more. NULL didn\'t know how to draw a stickman, so he followed a tutorial and modelled one: grey, ball-jointed, lit from the top left, and far too solid for a game made of lines. He named him after the first thing he typed.',
    unlock: {
      hint: 'Get NULL all the way to the top of a tournament: pledge to him, or play as him. Once he\'s saved for good, the ninth slot has room for one more.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'null' && ev.winner === 'null',
    },
    style: { color: G_MID, colorBack: G_DK, glowRGB: POLY_RGB, width: 7 },
    colors: { main: '#a0a3ab', light: '#eceef2', dark: '#3c3e45' },
    stats: { hp: 1250, speed: 520, jump: 1100 },
    dash: { speed: 1450, dur: 0.18, cd: 0.55, air: 1 },
    ai: { range: [70, 230], abilityRate: 1.2, retreat: 0.25, dashRate: 0.9, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { mid, front },
    ambient(f, dt) {
      f.dmgMult = KIT;
      if (f.kv && f.kv.q && f.state !== 'ability' && f.state !== 'attack') f.kv = null;
      if (f.state !== 'ability' && f.state !== 'ult') { f.pup.fx.wire = 0; f.pup.fx.ext = 0; }
    },
    dashFx(f) { polys(f.x, f.y - 50, 3, 90); },
    jumpFx(f) { polys(f.x, f.y - 4, 3, 70); },
    intro(f, tmp, t) {
      // he loads in: a wireframe in a T-pose, then the shading, then a guard
      SL.samplePose(introKeys, t, tmp);
      f.pup.fx.wire = t < 0.9 ? 1 : Math.max(0, 1 - (t - 0.9) * 4);
      if (f.at(0.05)) Au().play('whirr', 0.8);
      if (f.at(0.9)) { polys(f.x, f.y - 60, 10, 200); Au().play('click', 0.8); }
      if (f.at(1.2) && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 200, 'Model loaded.', '#e8e9ee', 24);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.5 ? K.guard : K.victory);
      if (f.at(0.5)) { polys(f.x, f.y - 120, 12, 200); Au().play('click', 0.7); }
    },
  };

  SL.Roster.push(BIRERT);
  SL.BirertKit = { K, grid, Cube, cyl, ball, box3, wireJ, diamond, polys, wireRing, G_HI, G_LT, G_MID, G_DK, G_DEEP, WIRE, WIRE_RGB, POLY_RGB };
})();
