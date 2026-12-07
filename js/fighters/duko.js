/* =====================================================================
   DUKO — The Other Half (duality)
   Green on one side, purple on the other, split right down the middle,
   head included. Born as two and woke up as one, and the other half
   never left: THE OTHER, their mirror image, always stands on the far
   side of whoever they're fighting, the same distance away, doing
   everything they do backwards.
   A projectile fighter with very few hands-on moves. Every shot they
   throw, the Other throws back from behind: a guard can only face one
   of them. A green half and a purple half landing together make the
   foe WHOLE (a yin-yang burst on top). A blow or a shot that lands on
   the Other shatters it for a few seconds.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2, HALF = Math.PI / 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does (tuned against the whole roster) */
  const KIT = 2.15;
  const GREEN = '#2fb35a', GREEN_D = '#1b7438', GREEN_L = '#cdf3d9', GREEN_RGB = '47,179,90';
  const PURPLE = '#8b34b8', PURPLE_D = '#521f70', PURPLE_L = '#ecd5f8', PURPLE_RGB = '139,52,184';
  /** how long the Other stays broken */
  const DOWN_T = 4.5;
  /** a green half and a purple half this close together make the foe WHOLE */
  const WHOLE_WIN = 0.45, WHOLE_CD = 1.3;
  const col = (h) => (h === 'p' ? PURPLE : GREEN);
  const rgb = (h) => (h === 'p' ? PURPLE_RGB : GREEN_RGB);

  // ---------------- element ----------------
  SL.Elements.duality = {
    rgb: GREEN_RGB, card: 'mote', sfx: 'palm',
    hit(x, y, p) {
      for (let i = 0; i < 4 + 4 * p; i++) {
        const a = Math.random() * TAU, v = U.rand(200, 480);
        FX.add({ type: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, drag: 4, life: U.rand(0.16, 0.3), size: 2.6, color: i % 2 ? PURPLE_RGB : GREEN_RGB, len: 1.2 });
      }
    },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 46, life: 0.25, color: Math.random() < 0.5 ? GREEN_RGB : PURPLE_RGB, w: 4, flat: 0.35 }); },
    mote(x, y, vx, vy) { FX.add({ type: 'spark', x, y, vx: vx * 0.4, vy: vy * 0.4, drag: 2, life: 0.6, size: 2.6, color: Math.random() < 0.5 ? GREEN_RGB : PURPLE_RGB, len: 1.2 }); },
  };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.02, -0.05, 0.8, 1.35, 0.55, 1.45, 0.35, -0.45, -0.3, -0.25),
    ready: P(-0.12, 0.02, 0.25, 2.3, 1.0, 1.4, 0.45, -0.5, -0.4, -0.3),
    push: P(0.16, -0.05, 1.6, 0.08, 0.55, 1.45, 0.55, -0.55, -0.45, -0.3),
    pushB: P(0.18, -0.05, 0.6, 1.5, 1.6, 0.08, 0.55, -0.55, -0.45, -0.3),
    both: P(0.22, -0.05, 1.55, 0.12, 1.42, 0.2, 0.6, -0.6, -0.5, -0.3),
    raise: P(-0.12, -0.25, 2.8, 0.3, 2.6, 0.4, 0.35, -0.4, -0.35, -0.25),
    lunge: P(0.45, 0.05, 1.7, 0.05, 1.5, 0.1, 1.0, -1.1, -0.7, -0.4),
    crouch: P(0.35, 0.1, -0.4, 0.6, -0.6, 0.6, 1.1, -1.7, 0.4, -1.4),
    dash: P(0.6, -0.3, -0.8, 0.4, -1.0, 0.4, 1.0, -1.4, -0.7, -0.5),
    airPush: P(0.3, 0.2, 0.9, 0.1, 0.8, 0.2, 1.0, -1.4, 0.3, -1.0),
    catch: P(0.05, 0, 1.4, 0.6, 0.6, 1.3, 0.4, -0.5, -0.35, -0.3),
    still: P(0, -0.1, 1.2, 2.05, 1.1, 2.15, 0.3, -0.4, -0.3, -0.3),
    cutin: P(0.05, -0.15, 1.6, 0.1, -0.3, 0.6, 0.35, -0.35, -0.3, -0.2),
    charge: P(-0.1, -0.25, 2.5, 1.0, 2.4, 1.1, 0.4, -0.45, -0.4, -0.3),
    victory: P(-0.05, -0.2, 2.9, 0.25, 0.4, 1.3, 0.3, -0.35, -0.35, -0.25),
    bow: P(0.75, 0.4, 0.4, 0.5, -0.3, 0.6, 0.3, -0.3, -0.35, -0.2),
    portrait: P(0.05, -0.05, 0.4, 1.6, 0.15, 1.8, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- drawing ----------------
  /** one half of a yin-yang (a magatama), bulb at +y, radius R, the dot in the other colour */
  function magatama(ctx, R, fill, dot) {
    ctx.beginPath();
    ctx.arc(0, 0, R, -HALF, HALF, false);
    ctx.arc(0, R / 2, R / 2, HALF, HALF * 3, false);
    ctx.arc(0, -R / 2, R / 2, HALF, -HALF, true);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (dot) { ctx.fillStyle = dot; ctx.beginPath(); ctx.arc(0, R / 2, R / 6, 0, TAU); ctx.fill(); }
  }
  /** a whole yin-yang at x, y: green and purple, ink rim */
  function yinyang(ctx, x, y, R, rot, a, sep) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    sep = sep || 0;
    ctx.fillStyle = INK;
    if (!sep) { ctx.beginPath(); ctx.arc(0, 0, R + 3, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(sep, 0); magatama(ctx, R, GREEN, PURPLE); ctx.restore();
    ctx.save(); ctx.translate(-sep, 0); ctx.rotate(Math.PI); magatama(ctx, R, PURPLE, GREEN); ctx.restore();
    ctx.restore();
  }
  /** a thrown half: a magatama leading with its bulb, ink rim, a pale core */
  function drawHalf(ctx, x, y, R, ang, h, spin) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang - HALF + (spin || 0));
    ctx.save(); ctx.scale(1.16, 1.16); magatama(ctx, R, INK); ctx.restore();
    magatama(ctx, R, col(h), h === 'p' ? PURPLE_L : GREEN_L);
    ctx.restore();
  }
  /** their head is split like a yin-yang: front colour, back colour, along an S down the middle */
  function hair(ctx, pup, J, alpha) {
    const st = pup.style, s = J.s, hx = J.head.x, hy = J.head.y, R = SL.SK.head * s;
    const ux = J.up.x, uy = J.up.y, ang = Math.atan2(uy, ux), back = st.colorBack || st.color, fw = J.fw;
    // the torso is split too: a stripe of the back colour down its back edge
    const w = st.width * s;
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.strokeStyle = back;
    ctx.lineWidth = w * 0.45;
    ctx.beginPath();
    ctx.moveTo(J.neck.x - fw.x * w * 0.26, J.neck.y - fw.y * w * 0.26);
    ctx.lineTo(J.hip.x - fw.x * w * 0.26, J.hip.y - fw.y * w * 0.26);
    ctx.stroke();
    // the back half of the head, cut along an S
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    // local: +x = up the head, +y = toward the back (flipped by facing)
    const by = -(fw.x * -uy + fw.y * ux) >= 0 ? 1 : -1;
    ctx.scale(1, by);
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI, false);
    ctx.arc(-R / 2, 0, R / 2, Math.PI, 0, false);
    ctx.arc(R / 2, 0, R / 2, Math.PI, TAU, true);
    ctx.closePath();
    ctx.fillStyle = back;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(-R, 0);
    ctx.arc(-R / 2, 0, R / 2, Math.PI, 0, false);
    ctx.arc(R / 2, 0, R / 2, Math.PI, TAU, true);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // ---------------- FX helpers ----------------
  function sparks(x, y, n, h, spd) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(200, 520) * (spd || 1);
      FX.add({ type: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, drag: 4, life: U.rand(0.16, 0.32), size: 2.6, color: h ? rgb(h) : i % 2 ? PURPLE_RGB : GREEN_RGB, len: 1.2 });
    }
  }
  function glint(x, y, sz, h) { FX.add({ type: 'flare', x, y, size: sz || 22, life: 0.16, color: h === 'p' ? '236,213,248' : h === 'g' ? '205,243,217' : '255,255,255', rot: Math.random() * 6, add: false }); }
  /** glass: the Other breaking */
  function shards(x, y, n) {
    for (let i = 0; i < n; i++) {
      FX.add({ type: 'line', x: x + U.rand(-20, 20), y: y - U.rand(10, 140), vx: U.rand(-380, 380), vy: U.rand(-520, -60), ay: 1800, life: U.rand(0.5, 0.9), size: 3, len: U.rand(10, 22), rot: Math.random() * 6, vr: U.rand(-14, 14), color: i % 2 ? PURPLE_RGB : GREEN_RGB, add: false, layer: 1 });
    }
    for (let i = 0; i < 8; i++) FX.add({ type: 'star', x: x + U.rand(-24, 24), y: y - U.rand(20, 140), size: U.rand(10, 18), life: U.rand(0.2, 0.35), color: '255,255,255', rot: Math.random() * 6, add: false });
  }

  // ---------------- THE OTHER ----------------
  /** the Other's puppet definition: the same body with the colours the other way round */
  let OTHER_DEF = null;
  function other(f) {
    if (!f.other) {
      const pup = new SL.Puppet(OTHER_DEF, 1);
      pup.glow = 0;
      pup.snap(K.idle);
      f.other = { f, pup, x: f.x, y: f.y, face: -f.facing, a: 0, up: true, downT: 0, manual: false, seam: 0, seamX: f.x, ent: null, gone: false };
    }
    return f.other;
  }
  /** where the Other wants to be: mirrored across the foe */
  function mirrorX(f) {
    const o = f.opp, W = f.m.arena.width;
    if (!o) return f.x;
    const dx = o.x - f.x, D = U.clamp(Math.abs(dx), 70, 420);
    return U.clamp(o.x + (U.sign(dx) || f.facing) * D, 40, W - 40);
  }
  /** is the Other there to help? */
  function ready(f) { const s = f.other; return !!s && s.up && !s.gone && s.a > 0.4; }
  function shatter(f, why) {
    const s = other(f);
    if (!s.up) return;
    s.up = false;
    s.downT = DOWN_T;
    shards(s.x, s.y, 22);
    FX.ring(s.x, s.y - 70, { r0: 10, r1: 90, life: 0.3, color: PURPLE_RGB, w: 5 });
    if (f.m && f.m.phase === 'fight' && why !== 'quiet') FX.text(s.x, s.y - 170, 'SHATTERED!', PURPLE_L, 28);
    Au().play('shatter', 0.8);
  }
  function reform(f) {
    const s = other(f);
    s.up = true;
    s.a = 0;
    s.x = mirrorX(f);
    s.y = f.y;
    FX.ring(s.x, s.y - 70, { r0: 70, r1: 6, life: 0.3, color: GREEN_RGB, w: 4 });
    FX.ring(s.x, s.y - 70, { r0: 90, r1: 10, life: 0.36, color: PURPLE_RGB, w: 3 });
    Au().play('chime', 0.6);
  }
  /** a flash of the mirror: a faint seam down through the foe */
  function seam(f) { const s = other(f), o = f.opp; s.seam = 1; s.seamX = o ? o.x : f.x; }
  function tickOther(f, dt) {
    const s = other(f), m = f.m;
    if (!m) return;
    s.f = f;
    if (!s.ent || s.ent.m !== m || s.ent.dead) { s.ent = m.addEnt(new OtherView(s)); s.ent.m = m; }
    const o = f.opp;
    const dead = f.hp <= 0 || f.state === 'ko';
    if (dead && s.up && m.phase !== 'intro') { shatter(f, 'quiet'); s.downT = 999; }
    if (!s.up) {
      s.downT -= dt;
      if (s.downT <= 0 && !dead && m.phase === 'fight') reform(f);
    }
    // the foe's ultimate: Duko is off in the foe's world, so the Other waits it out
    const theirUlt = m.phase === 'ult' && m.cine && m.cine.f !== f;
    if (!s.manual) {
      const intro = f.state === 'intro';
      s.x = U.damp(s.x, mirrorX(f), intro ? 2.4 : 11, dt);
      s.y = U.damp(s.y, f.y, 14, dt);
      s.face = U.sign((o ? o.x : f.x) - s.x) || -f.facing;
      s.pup.set(f.pup.pose, 40);
      const want = s.up && !theirUlt && !dead ? 0.9 : 0;
      s.a = U.damp(s.a, want, want > s.a ? (intro ? 3 : 6) : 10, dt);
    } else if (!s.up) s.a = U.damp(s.a, 0, 10, dt);
    s.pup.place(s.x, s.y, s.face, s.y >= -1);
    s.pup.update(dt);
    s.seam = Math.max(0, s.seam - dt * 2.2);
    // keep it in the shot while it's there
    f.camX = s.a > 0.3 && m.phase !== 'intro' ? s.x : null;
    // a blow (or a shot) from the foe that lands on it breaks it
    if (m.phase === 'fight' && s.up && s.a > 0.5 && o && !s.manual) {
      const bx = s.x, by = s.y - 70, bw = 20, bh = 70;
      for (const h of m.hitboxes) {
        if (h.dead || h.owner !== o) continue;
        if (Math.abs(h.x - bx) < h.hw + bw && Math.abs(h.y - by) < h.hh + bh) { shatter(f, 'box'); return; }
      }
      for (const e of m.ents) {
        if (e.kind !== 'proj' || e.dead || e.owner !== o || e.harmless) continue;
        const cx = U.clamp(e.x, bx - bw, bx + bw), cy = U.clamp(e.y, by - bh, by + bh), r = e.r || 10;
        if ((e.x - cx) * (e.x - cx) + (e.y - cy) * (e.y - cy) <= r * r) { shatter(f, 'proj'); return; }
      }
    }
  }
  /** draws the Other behind the fighters (and the mirror seam when it flashes) */
  class OtherView {
    constructor(s) { this.kind = 'fx'; this.layer = 'back'; this.s = s; this.dead = false; }
    update() {}
    draw(ctx) {
      const s = this.s;
      if (s.seam > 0.02) {
        ctx.save();
        ctx.globalAlpha = s.seam * 0.5;
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(s.seamX, 10); ctx.lineTo(s.seamX, -330); ctx.stroke();
        ctx.globalAlpha = s.seam * 0.8;
        ctx.setLineDash([10, 8]);
        ctx.strokeStyle = PURPLE; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(s.seamX, 10); ctx.lineTo(s.seamX, -330); ctx.stroke();
        ctx.restore();
      }
      drawOther(ctx, s);
    }
  }
  function drawOther(ctx, s, alpha) {
    const a = (alpha === undefined ? 1 : alpha) * s.a;
    if (a < 0.02) return;
    const J = s.pup.J;
    // a mirror's sheen round it
    SL.drawSil(ctx, J, PURPLE_L, 6 + 8, a * 0.35, false);
    s.pup.draw(ctx, { alpha: a });
    // and a glassy glint that runs down it now and then
    const t = (s.f && s.f.m ? s.f.m.t : 0) % 3.2;
    if (t < 0.4) {
      const yy = J.head.y - 20 + (t / 0.4) * 170;
      ctx.save();
      ctx.globalAlpha = a * 0.45 * Math.sin((t / 0.4) * Math.PI);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(s.x - 22, yy + 10); ctx.lineTo(s.x + 22, yy - 10); ctx.stroke();
      ctx.restore();
    }
  }
  /** a hand of the Other's, in world space */
  function oHand(s, which) { const J = s.pup.J; return which === 'B' ? J.hB : J.hF; }

  // ---------------- WHOLE: both halves landing together ----------------
  class Whole {
    constructor(x, y, R) { this.kind = 'fx'; this.layer = 'front'; this.x = x; this.y = y; this.R = R || 46; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 0.6) this.dead = true; }
    draw(ctx) {
      const k = this.t < 0.12 ? U.ease.outBack(this.t / 0.12) : 1, a = this.t < 0.4 ? 1 : 1 - (this.t - 0.4) / 0.2;
      yinyang(ctx, this.x, this.y, this.R * k, this.t * 9, a * 0.95);
    }
  }
  function duo(f) { return f.duo || (f.duo = { g: -9, p: -9, cd: -9 }); }
  /** every hit Duko deals is a green half or a purple half: both together = WHOLE */
  function noteHalf(f, o, h, m) {
    if (!h || !h.half || h.whole) return;
    const D = duo(f), t = m.t;
    if (h.half === 'g') D.g = t; else D.p = t;
    if (Math.abs(D.g - D.p) <= WHOLE_WIN && t - D.cd > WHOLE_CD && o.hp > 0) {
      D.cd = t;
      D.g = D.p = -9;
      const c = o.center();
      m.addEnt(new Whole(c.x, c.y, 50));
      FX.ring(c.x, c.y, { r0: 20, r1: 120, life: 0.3, color: GREEN_RGB, w: 7 });
      FX.ring(c.x, c.y, { r0: 10, r1: 150, life: 0.36, color: PURPLE_RGB, w: 5 });
      sparks(c.x, c.y, 16, null, 1.4);
      if (!SL.Settings.get('hideCallouts')) FX.text(c.x, c.y - 120, 'WHOLE!', '#ffffff', 36);
      Au().play('bell', 0.7);
      Au().play('chime', 0.8);
      m.cam.shake(6);
      // the burst: neither side's guard covers it
      o.takeHit({ dmg: 12, kb: [140, -420], stun: 0.42, kbDir: U.sign(o.x - f.x) || f.facing, unblockable: true, element: 'duality', whole: true, x: c.x, y: c.y, clash: false }, f, c.x, c.y);
    }
  }

  // ---------------- projectiles ----------------
  /** throw a half from (x, y) at the foe. h: 'g' (Duko's) or 'p' (the Other's) */
  function half(f, h, x, y, o) {
    o = o || {};
    const c = f.opp.center();
    let a = o.ang !== undefined ? o.ang : Math.atan2(c.y - y, c.x - x);
    const sp = o.speed || 1050;
    return f.proj(Object.assign({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 15, life: 1.3, dmg: 9, kb: [80, -40], stun: 0.26, element: 'duality', half: h,
      homing: 1.4, target: f.opp, spin: 0, R: 13,
      onUpdate(p, dt) {
        p.spin += dt * 8;
        if (Math.random() < 0.6) FX.add({ type: 'glow', x: p.x - p.vx * 0.012, y: p.y - p.vy * 0.012, life: 0.22, size: 7, size1: 1, color: rgb(p.half) });
      },
      render(ctx, p) { drawHalf(ctx, p.x, p.y, p.R, Math.atan2(p.vy, p.vx), p.half, Math.sin(p.spin) * 0.4); },
      onDie(p, m, why) { if (why !== 'expire') { sparks(p.x, p.y, 5, p.half, 0.8); glint(p.x, p.y, 14, p.half); } },
    }, o));
  }
  /** a pair: Duko's green half from their hand, and the Other's purple one from behind (if it's there) */
  function pair(f, o) {
    o = o || {};
    const J = f.pup.J, hand = o.hand === 'B' ? J.hB : J.hF;
    half(f, 'g', hand.x, hand.y, o.g || o.all);
    if (ready(f)) {
      const s = f.other, hh = oHand(s, o.hand);
      half(f, 'p', hh.x, hh.y, o.p || o.all);
      glint(hh.x, hh.y, 18, 'p');
      seam(f);
    } else if (o.solo) {
      // on their own: a second green one, a beat later and higher
      half(f, 'g', hand.x, hand.y - 6, Object.assign({}, o.g || o.all, { ang: Math.atan2(f.opp.center().y - 90 - hand.y, f.opp.x - hand.x), homing: 2.4 }));
    }
    glint(hand.x, hand.y, 18, 'g');
    Au().play('palm', 0.5);
    Au().play('chime', 0.35);
  }

  /** PENDULUM: a heavy two-tone orb that swings between Duko and the Other, through the foe each time */
  function pendulum(f) {
    const J = f.pup.J, h = J.hF;
    const legs = ready(f) ? 3 : 2;
    return f.proj({
      x: h.x, y: h.y, vx: 0, vy: 0, r: 21, life: 4, dmg: 8, kb: [90, -50], stun: 0.3, pierce: true, clashable: false, groundDie: false, element: 'duality',
      leg: 0, legs, half: 'g', rot: 0, solo: legs === 2, tx: 0, ty: 0,
      onUpdate(p, dt, m) {
        const s = f.other, o = f.opp;
        // where this leg is headed: the Other's hand, or Duko's
        const toOther = p.leg % 2 === 0;
        let tx, ty;
        if (toOther) {
          if (!p.solo && s && s.up) { const hh = oHand(s, 'F'); tx = hh.x; ty = hh.y; }
          else { if (!p.tx) { p.tx = o.x + (U.sign(o.x - f.x) || f.facing) * 240; p.ty = f.pup.J.hF.y; } tx = p.tx; ty = p.ty; }
        } else { const hh = f.pup.J.hF; tx = hh.x; ty = hh.y; }
        const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
        const v = 1250 + p.leg * 250;
        p.vx = (dx / d) * v; p.vy = (dy / d) * v;
        p.rot += dt * 9 * (p.half === 'g' ? 1 : -1);
        if (Math.random() < 0.8) FX.add({ type: 'glow', x: p.x + U.rand(-8, 8), y: p.y + U.rand(-8, 8), life: 0.3, size: 10, size1: 1, color: rgb(p.half) });
        if (d < 30) {
          p.leg++;
          p.tx = 0;
          if (p.leg >= p.legs) { p.die(m, 'done'); return; }
          // caught, and sent straight back the other way
          p.hit.clear();
          p.half = p.leg % 2 ? 'p' : 'g';
          if (p.solo) p.half = 'g';
          if (p.leg === p.legs - 1) { p.dmg = 15; p.kb = [380, -520]; p.launch = true; p.heavy = true; }
          glint(p.x, p.y, 26, p.half);
          Au().play('palm', 0.7);
          Au().play('whoosh', 0.5);
          if (toOther && s) seam(f);
        }
      },
      render(ctx, p) {
        // the heavy orb: the colour it was last thrown with, the other colour's dot in the middle
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 25, 0, TAU); ctx.fill();
        ctx.fillStyle = col(p.half); ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill();
        ctx.fillStyle = p.half === 'g' ? PURPLE : GREEN; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 15, -2.4, -1.2); ctx.stroke();
        ctx.restore();
      },
      onDie(p, m) { sparks(p.x, p.y, 10, p.half); glint(p.x, p.y, 30, p.half); Au().play('palm', 0.6); },
    });
  }

  /** ECLIPSE: a green sun from Duko, a purple moon from the Other. Where they meet, they go off */
  class Eclipse {
    constructor(f) {
      this.kind = 'hazard'; this.layer = 'front'; this.f = f; this.owner = f; this.t = 0; this.dead = false;
      const J = f.pup.J, s = f.other;
      this.orbs = [{ h: 'g', x: (J.hF.x + J.hB.x) / 2, y: J.head.y - 60, r: 0 }];
      if (ready(f)) { const SJ = s.pup.J; this.orbs.push({ h: 'p', x: (SJ.hF.x + SJ.hB.x) / 2, y: SJ.head.y - 60, r: 0 }); }
      this.phase = 'grow'; this.mx = 0; this.my = 0; this.bt = 0; this.rot = 0;
    }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, c = o.center();
      this.rot += dt * (this.phase === 'implode' ? 14 : 3);
      if (this.phase === 'grow') {
        // held overhead, growing
        const J = f.pup.J, g = this.orbs[0];
        g.x = (J.hF.x + J.hB.x) / 2; g.y = J.head.y - 56; g.r = Math.min(30, this.t * 70);
        if (this.orbs[1]) { const s = f.other, SJ = s.pup.J, q = this.orbs[1]; q.x = (SJ.hF.x + SJ.hB.x) / 2; q.y = SJ.head.y - 56; q.r = g.r; }
        if (this.t > 0.5) { this.phase = 'drift'; Au().play('whoosh', 0.6); }
        return;
      }
      if (this.phase === 'drift') {
        // they drift in at the foe from both sides (and toward each other)
        for (const b of this.orbs) {
          const other = this.orbs.length > 1 ? this.orbs[b.h === 'g' ? 1 : 0] : null;
          const tx = other ? (c.x + other.x) / 2 * 0.3 + c.x * 0.7 : c.x, ty = c.y - 10;
          const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1;
          const v = Math.min(520 + this.t * 220, 900);
          b.x += (dx / d) * v * dt; b.y += (dy / d) * v * dt;
          if (Math.random() < 0.5) FX.add({ type: 'glow', x: b.x + U.rand(-14, 14), y: b.y + U.rand(-14, 14), life: 0.35, size: 12, size1: 1, color: rgb(b.h) });
        }
        const A = this.orbs[0], B = this.orbs[1];
        const met = B ? Math.hypot(A.x - B.x, A.y - B.y) < 40 : Math.hypot(A.x - c.x, A.y - c.y) < 40;
        if (met || this.t > 3) {
          this.phase = 'implode'; this.bt = 0;
          this.mx = B ? (A.x + B.x) / 2 : A.x; this.my = B ? (A.y + B.y) / 2 : A.y;
          Au().play('charge', 0.8);
        }
        return;
      }
      if (this.phase === 'implode') {
        this.bt += dt;
        for (const b of this.orbs) { b.x = U.damp(b.x, this.mx, 14, dt); b.y = U.damp(b.y, this.my, 14, dt); }
        // it draws them in
        if (m.phase === 'fight' && o.state !== 'ko' && o.state !== 'ultVictim' && o.state !== 'frozen' && Math.abs(c.x - this.mx) < 260 && Math.abs(c.y - this.my) < 220) o.x += U.clamp(this.mx - c.x, -1, 1) * 220 * dt;
        if (Math.random() < 0.9) { const a = Math.random() * TAU, r = U.rand(80, 150); FX.add({ type: 'spark', x: this.mx + Math.cos(a) * r, y: this.my + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, drag: 0, life: 0.22, size: 2.4, color: Math.random() < 0.5 ? GREEN_RGB : PURPLE_RGB, len: 1.4 }); }
        if (this.bt > 0.32) this.boom(m);
      }
    }
    boom(m) {
      const f = this.f, x = this.mx, y = this.my, both = this.orbs.length > 1;
      this.dead = true;
      const R = both ? 120 : 84;
      if (m.phase === 'fight') m.addHitbox({ owner: f, attach: null, flip: false, x, y, hw: R, hh: R * 0.9, life: 0.08, dmg: both ? 32 : 20, kb: [420, -700], launch: true, heavy: true, kbDir: 'away', element: 'duality', unblockable: both, clash: false, half: both ? null : 'g' });
      m.addEnt(new Whole(x, y, both ? 80 : 50));
      for (let i = 0; i < 3; i++) FX.ring(x, y, { r0: 20 + i * 10, r1: R * (1.2 + i * 0.4), life: 0.32 + i * 0.06, color: i === 1 ? '255,255,255' : i ? PURPLE_RGB : GREEN_RGB, w: 10 - i * 2 });
      sparks(x, y, 30, null, 2);
      m.flash('255,255,255', both ? 0.4 : 0.2);
      m.cam.shake(both ? 16 : 9);
      m.hitstop = Math.max(m.hitstop, 0.05);
      if (both && !SL.Settings.get('hideCallouts')) FX.text(x, y - 140, 'ECLIPSE!', '#ffffff', 40);
      Au().play('boom', both ? 1 : 0.6);
      Au().play('bell', 0.8);
    }
    draw(ctx) {
      if (this.phase === 'implode' && this.orbs.length > 1) {
        const k = this.bt / 0.32;
        yinyang(ctx, this.mx, this.my, 34 + k * 10, this.rot, 1, (1 - k) * 18);
        return;
      }
      for (const b of this.orbs) {
        if (b.r < 1) continue;
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 3, 0, TAU); ctx.fill();
        ctx.fillStyle = col(b.h); ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
        // sun has a ring of rays, the moon a crescent bite
        ctx.save();
        ctx.translate(b.x, b.y);
        if (b.h === 'g') {
          ctx.rotate(this.rot);
          ctx.strokeStyle = GREEN_L; ctx.lineWidth = 3;
          for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (b.r + 6), Math.sin(a) * (b.r + 6)); ctx.lineTo(Math.cos(a) * (b.r + 14), Math.sin(a) * (b.r + 14)); ctx.stroke(); }
        } else {
          ctx.fillStyle = PURPLE_D; ctx.beginPath(); ctx.arc(b.r * 0.35, -b.r * 0.2, b.r * 0.72, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  // ---------------- icons ----------------
  const ICONS = {
    comets(ctx, s) {
      ctx.save(); ctx.translate(-0.18 * s, 0); ctx.rotate(-HALF); magatama(ctx, 0.2 * s, '#fff'); ctx.lineWidth = 0.05 * s; ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(0.18 * s, 0); ctx.rotate(HALF); magatama(ctx, 0.2 * s, INK); ctx.restore();
    },
    pend(ctx, s) {
      ctx.lineWidth = 0.05 * s;
      ctx.beginPath(); ctx.arc(0, -0.05 * s, 0.38 * s, 0.35, Math.PI - 0.35); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0.3 * s, 0.13 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.38 * s, 0.05 * s); ctx.lineTo(-0.3 * s, 0.22 * s); ctx.moveTo(0.38 * s, 0.05 * s); ctx.lineTo(0.3 * s, 0.22 * s); ctx.stroke();
    },
    cross(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.moveTo(-0.4 * s, -0.12 * s); ctx.lineTo(0.4 * s, 0.12 * s); ctx.moveTo(0.4 * s, -0.12 * s); ctx.lineTo(-0.4 * s, 0.12 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.4 * s, 0.12 * s); ctx.lineTo(0.26 * s, 0.16 * s); ctx.moveTo(-0.4 * s, 0.12 * s); ctx.lineTo(-0.26 * s, 0.16 * s); ctx.stroke();
      ctx.setLineDash([0.06 * s, 0.05 * s]); ctx.beginPath(); ctx.moveTo(0, -0.42 * s); ctx.lineTo(0, 0.42 * s); ctx.stroke(); ctx.setLineDash([]);
    },
    clap(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 0.42 * s, 0.25 * s); ctx.lineTo(k * 0.12 * s, -0.05 * s); ctx.lineTo(k * 0.12 * s, -0.35 * s); ctx.stroke(); }
      ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -HALF + (i - 2) * 0.45; ctx.moveTo(Math.cos(a) * 0.2 * s, -0.05 * s + Math.sin(a) * 0.2 * s); ctx.lineTo(Math.cos(a) * 0.32 * s, -0.05 * s + Math.sin(a) * 0.32 * s); } ctx.stroke();
    },
    eclipse(ctx, s) {
      ctx.beginPath(); ctx.arc(-0.08 * s, 0, 0.3 * s, 0, TAU); ctx.lineWidth = 0.05 * s; ctx.stroke();
      ctx.beginPath(); ctx.arc(0.1 * s, 0, 0.3 * s, 0, TAU); ctx.fill();
    },
    ult(ctx, s) {
      ctx.save(); ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.arc(0, 0, 0.4 * s, 0, TAU); ctx.stroke();
      ctx.rotate(0); magatama(ctx, 0.4 * s, INK); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0.2 * s, 0.07 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -0.2 * s, 0.07 * s, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
    },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'comets', name: 'Twin Comets', cd: 2.4,
      desc: 'Duko flicks a green half at the foe, and the Other flicks a purple one from behind them at the same moment. Guard one, eat the other. (Works in the air.)',
      icon: ICONS.comets,
      ai: { range: [140, 950], w: 1.4 },
      start(f) { f.vx = 0; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.25; } Au().play('charge', 0.25); },
      update(f, t) {
        f.face();
        if (t < 0.13) { f.pose(K.ready, 30); return false; }
        if (f.at(0.13)) pair(f, { solo: true });
        f.pose(K.push, 30);
        if (t >= 0.4) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'pend', name: 'Pendulum', cd: 6.5,
      desc: 'A heavy orb thrown through the foe to the Other, who throws it back through them to Duko, who throws it through once more: three hits from alternating sides, the last one launching.',
      icon: ICONS.pend,
      ai: { range: [160, 800], w: 1.1, ground: true, cond: (f, o, d, dy) => Math.abs(dy) < 160 },
      ground: true,
      start(f) { f.vx = 0; Au().play('charge', 0.4); },
      update(f, t) {
        f.face();
        if (t < 0.2) { f.pose(K.ready, 24); return false; }
        if (f.at(0.2)) { pendulum(f); seam(f); Au().play('whoosh', 0.8); }
        f.pose(K.push, 26);
        return t >= 0.48;
      },
    },
    {
      id: 'cross', name: 'Crossing', cd: 6,
      desc: 'Duko and the Other run straight through the foe at each other and swap places, each cutting as they pass. On their own, Duko just runs through them.',
      icon: ICONS.cross,
      ai: { range: [0, 380], w: 0.8, ground: true },
      ground: true,
      start(f) {
        const s = other(f), o = f.opp;
        f.vx = 0;
        f.d.x0 = f.x;
        f.d.both = ready(f);
        f.d.sx0 = s.x;
        f.d.tx = f.d.both ? s.x : U.clamp(o.x + (U.sign(o.x - f.x) || f.facing) * 170, 40, f.m.arena.width - 40);
        f.d.side = U.sign(f.x - o.x) || -f.facing;
        if (f.d.both) s.manual = true;
        Au().play('charge', 0.3);
      },
      update(f, t, dt, m) {
        const s = other(f), o = f.opp, d = f.d;
        if (t < 0.12) {
          f.pose(K.crouch, 26);
          if (d.both) { s.pup.set(K.crouch, 26); s.face = U.sign(o.x - s.x) || s.face; }
          return false;
        }
        if (t < 0.36) {
          const u = U.ease.inOut((t - 0.12) / 0.24);
          f.passThrough = true;
          f.inv = Math.max(f.inv, 0.06);
          f.ghost(0.1);
          f.x = U.lerp(d.x0, d.tx, u);
          f.facing = U.sign(d.tx - d.x0) || f.facing;
          f.pose(K.dash, 30);
          if (d.both) { s.x = U.lerp(d.sx0, d.x0, u); s.face = U.sign(d.x0 - d.sx0) || s.face; s.pup.set(K.dash, 30); }
          if (Math.random() < 0.8) FX.add({ type: 'streak', x: f.x - f.facing * U.rand(20, 60), y: f.y - U.rand(30, 110), vx: f.facing * 200, vy: 0, len: U.rand(30, 60), life: 0.14, size: 3, color: GREEN_RGB });
          // through them: a cut from each side as each passes
          const side = U.sign(f.x - o.x) || d.side;
          if (!d.cut && side !== d.side) {
            d.cut = true;
            const c = o.center();
            if (m.phase === 'fight') {
              o.takeHit({ dmg: 11, kb: [180, -260], stun: 0.4, kbDir: -side, element: 'duality', half: 'g', x: d.x0, y: c.y, clash: false }, f, c.x, c.y);
              if (d.both) o.takeHit({ dmg: 11, kb: [180, -420], stun: 0.42, kbDir: side, element: 'duality', half: 'p', x: d.sx0, y: c.y, clash: false, unblockable: true }, f, c.x, c.y);
            }
            FX.add({ type: 'crescent', x: c.x, y: c.y, rot: 0.3, size: 20, size1: 80, len: 10, vr: 1, life: 0.18, color: GREEN_RGB, add: false });
            if (d.both) { FX.add({ type: 'crescent', x: c.x, y: c.y, rot: Math.PI + 0.3, size: 20, size1: 80, len: 10, vr: 1, life: 0.18, color: PURPLE_RGB, add: false }); seam(f); }
            m.cam.shake(6);
            Au().play('slash', 0.9);
          }
          return false;
        }
        f.passThrough = false;
        f.face();
        f.pose(K.catch, 16);
        if (d.both) { s.manual = false; }
        return t >= 0.5;
      },
      cancel(f) { f.passThrough = false; if (f.other) f.other.manual = false; },
    },
    {
      id: 'clap', name: 'Clap', cd: 5,
      desc: 'Their one real hands-on move: Duko lunges in with a palm while the Other lunges in from behind, and they clap the foe between them. Nothing guards both sides at once. It launches.',
      icon: ICONS.clap,
      ai: { range: [0, 220], w: 1.3, ground: true },
      ground: true,
      start(f) { f.vx = 0; f.d.both = ready(f); Au().play('charge', 0.3); },
      update(f, t, dt, m) {
        f.face();
        if (t < 0.1) { f.pose(K.ready, 30); return false; }
        if (t < 0.22) {
          f.pose(K.lunge, 40);
          f.vx = f.facing * 820;
          return false;
        }
        if (f.at(0.22)) {
          const both = f.d.both && ready(f);
          f.vx = f.facing * 120;
          f.hitbox({ ox: 54, oy: -78, hw: 52, hh: 46, life: 0.07, dmg: both ? 24 : 17, kb: both ? [60, -880] : [380, -560], launch: true, heavy: true, stun: 0.5, unblockable: both, clash: !both, half: both ? null : 'g' });
          const J = f.pup.J, x = J.hF.x + f.facing * 14, y = J.hF.y;
          glint(x, y, 30, 'g');
          if (both) {
            const SJ = f.other.pup.J;
            glint(SJ.hF.x, SJ.hF.y, 30, 'p');
            for (const [cc, rr] of [[GREEN_RGB, 0], [PURPLE_RGB, Math.PI]]) FX.add({ type: 'crescent', x: x + f.facing * 20, y, rot: rr + (f.facing > 0 ? 0 : Math.PI), size: 18, size1: 70, len: 10, vr: 0.8, life: 0.16, color: cc, add: false });
            FX.ring(x + f.facing * 20, y, { r0: 10, r1: 90, life: 0.25, color: '255,255,255', w: 6 });
            if (!SL.Settings.get('hideCallouts')) FX.text(x + f.facing * 20, y - 90, 'CLAP!', '#ffffff', 34);
            seam(f);
          }
          m.cam.shake(both ? 9 : 5);
          Au().play('palm', 1);
          Au().play('punch', both ? 0.9 : 0.5);
        }
        f.pose(K.both, 20);
        return t >= 0.5;
      },
    },
    {
      id: 'eclipse', name: 'Eclipse', cd: 9.5,
      desc: 'Duko holds up a green sun, the Other holds up a purple moon, and they drift in at the foe from both sides. Where they meet they make a yin-yang that pulls everything in, then goes off.',
      icon: ICONS.eclipse,
      ai: { range: [120, 900], w: 1.0, ground: true },
      ground: true,
      start(f, m) { f.vx = 0; f.d.e = m.addEnt(new Eclipse(f)); Au().play('charge', 0.7); seam(f); },
      update(f, t) {
        f.face();
        f.pose(t < 0.5 ? K.raise : K.push, t < 0.5 ? 14 : 26);
        return t >= 0.72;
      },
      cancel(f) { if (f.d.e && f.d.e.phase === 'grow') f.d.e.dead = true; },
    },
  ];

  // ---------------- ultimate: Yin and Yang ----------------
  /** the world split down the foe: purple night on one side, green day on the other */
  class Split {
    constructor(c) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.t = 0; this.dead = false; this.a = 0; this.x = c.o.x; this.yy = null; this.close = false; }
    update(dt) {
      this.t += dt;
      this.a = U.damp(this.a, this.close ? 0 : 1, this.close ? 4 : 5, dt);
      if (this.close && this.a < 0.02) this.dead = true;
    }
    draw(ctx) {
      const a = this.a, c = this.c, gSide = U.sign(c.f.x - this.x) || -1;
      if (a < 0.01) return;
      ctx.save();
      ctx.globalAlpha = a * 0.22;
      ctx.fillStyle = GREEN; ctx.fillRect(gSide > 0 ? this.x : this.x - 4000, -3000, 4000, 4000);
      ctx.globalAlpha = a * 0.3;
      ctx.fillStyle = PURPLE_D; ctx.fillRect(gSide > 0 ? this.x - 4000 : this.x, -3000, 4000, 4000);
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(this.x, 200); ctx.lineTo(this.x, -2000); ctx.stroke();
      ctx.restore();
      if (this.yy) yinyang(ctx, this.yy.x, this.yy.y, this.yy.R, this.yy.rot, this.yy.a, this.yy.sep);
    }
  }
  const ultimate = {
    name: 'Yin and Yang',
    kanji: '陰陽',
    desc: 'The world splits down the middle. Duko and the Other bat the foe back and forth between them, faster and faster, toss them up into a giant yin-yang, and strike from both sides at once. Once per match.',
    icon: ICONS.ult,
    start(c, m) {
      const f = c.f, o = c.o, s = other(f);
      c.d = { last: 0, n: 0 };
      if (!s.up) { s.up = true; s.downT = 0; }
      s.manual = true;
      s.a = Math.max(s.a, 0.2);
      c.d.split = m.addEnt(new Split(c));
      c.d.cx = o.x;
      c.d.dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      Au().play('bell', 1);
      Au().play('whoosh');
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, s = other(f), dir = d.dir, cx = d.cx;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      s.a = U.damp(s.a, 0.95, 6, dt);
      const SX = cx + dir * 250, DX = cx - dir * 250;
      // ---- the world splits; both halves walk in to arm's length ----
      if (t < 0.7) {
        f.x = U.damp(f.x, DX, 5, dt); f.y = U.damp(f.y, 0, 10, dt); f.facing = dir;
        s.x = U.damp(s.x, SX, 5, dt); s.y = f.y; s.face = -dir;
        f.pose(K.raise, 12); s.pup.set(K.raise, 12);
        o.x = U.damp(o.x, cx, 6, dt); o.y = U.damp(o.y, 0, 8, dt);
        o.pup.set(PO.hurt, 10);
        m.gradeT.dark = 0.35;
        m.focus = { x: cx, y: -150, z: 0.95, k: 4 };
        if (cross(0.35)) { Au().play('chime', 1); m.flash('255,255,255', 0.3); }
        return false;
      }
      // ---- back and forth, faster and faster ----
      if (t < 3.1) {
        const T = t - 0.7;
        // each swing is shorter than the last
        const per = (n) => Math.max(0.13, 0.42 * Math.pow(0.82, n));
        let acc = 0, n = 0;
        while (acc + per(n) < T) { acc += per(n); n++; }
        const u = (T - acc) / per(n);
        const fromD = n % 2 === 0;
        const ax = fromD ? DX + dir * 50 : SX - dir * 50, bx = fromD ? SX - dir * 50 : DX + dir * 50;
        o.x = U.lerp(ax, bx, u);
        o.y = -60 - Math.sin(u * Math.PI) * 50;
        o.onGround = false;
        o.facing = fromD ? -dir : dir;
        SL.copyPose(o._tmp2, n % 2 ? PO.hurt : PO.hurt2); o._tmp2[10] = (fromD ? 1 : -1) * 0.4; o.pup.set(o._tmp2, 40);
        if (n !== d.n) {
          d.n = n;
          const h = fromD ? 'g' : 'p';
          m.ultHit(c, 7, { stop: 0.02, shake: 5, sfx: 'palm', power: 0.9 });
          const hx = fromD ? DX + dir * 50 : SX - dir * 50;
          glint(hx, -100, 30, h);
          FX.ring(hx, -100, { r0: 10, r1: 70, life: 0.2, color: rgb(h), w: 5 });
          sparks(hx, -100, 8, h);
          Au().play('chime', 0.3 + Math.min(0.6, n * 0.05));
        }
        // whoever just swung follows through; the other gets ready to catch
        const swingD = n % 2 === 0;
        f.pose(swingD ? K.push : K.ready, 40);
        s.pup.set(swingD ? K.ready : K.push, 40);
        f.x = DX; s.x = SX;
        m.focus = { x: cx, y: -140, z: 0.95, k: 4 };
        m.cam.shake(1.5 + n * 0.2);
        return false;
      }
      // ---- up they go, into a giant yin-yang ----
      const sp = d.split;
      if (cross(3.1)) { o.vy = -1300; Au().play('whoosh', 1); sp.yy = { x: cx, y: -300, R: 10, rot: 0, a: 0, sep: 0 }; }
      if (t < 4.0) {
        if (o.vy !== 0 || o.y < -1) { o.vy += 1700 * dt; o.y = Math.max(-330, o.y + o.vy * dt); if (o.y <= -330) o.vy = 0; }
        o.x = U.damp(o.x, cx, 8, dt);
        SL.copyPose(o._tmp2, PO.launched); o._tmp2[10] = t * 3; o.pup.set(o._tmp2, 30);
        const yy = sp.yy;
        yy.a = U.damp(yy.a, 0.92, 6, dt); yy.R = U.damp(yy.R, 170, 4, dt); yy.rot += dt * (1 + (t - 3.1) * 3); yy.y = -300;
        // both halves leap up to meet them
        if (cross(3.45)) { d.jy = 0; d.jv = -1250; Au().play('whoosh', 0.8); }
        if (t > 3.45) { d.jv += 2200 * dt; d.jy = Math.max(-300, d.jy + d.jv * dt); if (d.jy <= -300) d.jv = 0; }
        const jy = t > 3.45 ? d.jy : 0;
        f.y = jy; s.y = jy;
        f.x = U.damp(f.x, cx - dir * 90, 6, dt); s.x = U.damp(s.x, cx + dir * 90, 6, dt);
        f.pose(t > 3.45 ? K.ready : K.crouch, 20); s.pup.set(t > 3.45 ? K.ready : K.crouch, 20);
        m.gradeT.dark = 0.5;
        m.focus = { x: cx, y: -260, z: 0.85, k: 4 };
        return false;
      }
      // ---- and both sides at once ----
      if (cross(4.0)) {
        const cc = o.center();
        m.ultFinish(c, 130, dir * 900, -820);
        m.impact(cc.x, cc.y, 0.16);
        m.flash('255,255,255', 0.9);
        for (let i = 0; i < 3; i++) FX.ring(cc.x, cc.y, { r0: 30, r1: 260 + i * 90, life: 0.4 + i * 0.08, color: i === 1 ? '255,255,255' : i ? PURPLE_RGB : GREEN_RGB, w: 14 - i * 3 });
        sparks(cc.x, cc.y, 40, null, 2.2);
        m.cam.shake(32);
        m.cam.zoomPunch(0.12);
        Au().play('boom', 1.2); Au().play('bell', 1); Au().play('palm', 1);
        if (!SL.Settings.get('hideCallouts')) FX.text(cc.x, cc.y - 170, 'WHOLE', '#ffffff', 64);
        d.fT = t;
        d.fv = 0;
      }
      // the yin-yang comes apart, the world comes back together, and they float down
      const yy = sp.yy, k = U.clamp((t - 4.0) / 0.6, 0, 1);
      yy.sep = k * 240; yy.a = 0.92 * (1 - k); yy.rot += dt * 6;
      if (k > 0.3) sp.close = true;
      d.fv += 2600 * dt;
      f.y = Math.min(0, f.y + d.fv * dt); s.y = f.y;
      f.onGround = f.y >= 0;
      f.pose(f.onGround ? K.victory : K.both, 14); s.pup.set(f.onGround ? K.victory : K.both, 14);
      m.gradeT.dark = 0.2;
      m.focus = { x: cx, y: -200, z: 0.8, k: 4 };
      if (t > d.fT + 1.3 && f.onGround) { s.manual = false; return true; }
      return false;
    },
  };

  // ---------------- basic combo: only two blows, and the Other strikes back from behind ----------------
  /** when Duko's blow is close enough to land, the Other's mirror of it lands from behind */
  function echo(f, dmg, kb) {
    if (!ready(f)) return;
    const s = f.other, o = f.opp;
    if (Math.abs(s.x - o.x) > 120 || Math.abs(s.y - o.y) > 90) return;
    const SJ = s.pup.J;
    f.hitbox({ attach: null, flip: false, x: s.x + s.face * 50, y: s.y - 78, hw: 42, hh: 26, life: 0.05, dmg, kb: kb || [60, -20], kbDir: s.face, stun: 0.28, clash: false, half: 'p' });
    glint(SJ.hF.x, SJ.hF.y, 18, 'p');
  }
  const combo = [
    {
      dur: 0.28, cancel: 0.14, lunge: 80,
      keys: [[0, K.ready], [0.07, K.push, U.ease.out], [0.28, K.push]],
      trail: 'handF', trailT: [0.02, 0.12],
      hits: [{ t: 0.07, life: 0.05, ox: 52, oy: -80, hw: 44, hh: 20, dmg: 12, kb: [130, -20], stun: 0.3, half: 'g' }],
      fx(f) { if (f.at(0.07)) { echo(f, 5); Au().play('palm', 0.5); } },
    },
    {
      dur: 0.5, cancel: 0.3, lunge: 70,
      keys: [[0, K.pushB], [0.06, K.ready], [0.14, K.both, U.ease.out], [0.32, K.both], [0.5, K.idle]],
      trail: 'hands', trailT: [0.1, 0.2],
      hits: [{ t: 0.14, life: 0.06, ox: 60, oy: -78, hw: 56, hh: 40, dmg: 22, kb: [460, -460], launch: true, heavy: true, half: 'g' }],
      fx(f, t) {
        if (f.at(0.14)) {
          echo(f, 8, [120, -300]);
          const J = f.pup.J;
          glint((J.hF.x + J.hB.x) / 2, (J.hF.y + J.hB.y) / 2, 26, 'g');
          f.m.cam.shake(5);
          Au().play('palm', 0.9);
        }
      },
    },
  ];
  const air = {
    dur: 0.44, cancel: 0.3, grav: 0.25,
    keys: [[0, K.ready], [0.1, K.airPush, U.ease.out], [0.44, K.airPush]],
    hits: [],
    fx(f) {
      if (f.at(0.1)) {
        const o = f.opp, c = o.center(), J = f.pup.J;
        const a = Math.atan2(Math.max(c.y - J.hF.y, 60), c.x - J.hF.x);
        pair(f, { all: { dmg: 8, speed: 1150, homing: 0.8, ang: a } });
        f.vy = Math.min(f.vy, -220);
      }
    },
  };

  const introKeys = [[0, K.still], [0.5, K.still], [0.9, K.raise, U.ease.out], [1.2, K.push, U.ease.out], [1.45, K.idle]];

  // ---------------- CPU game plan: stand off, keep the foe between Duko and the Other ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy, dir = c.dir;
    const W = f.m.arena.width, cornered = f.x < 180 || f.x > W - 180;
    const both = ready(f);
    // in Duko's face: clap them (from both sides, if the Other's there)
    if (dist < 150 && Math.abs(dy) < 90 && ai.ok(3) && r < (both ? 0.75 : 0.45)) { ai.press('ab', 3); return true; }
    // cornered or rushed down: cross through them and swap sides
    if ((cornered || (dist < 200 && U.sign(o.vx) === -dir && Math.abs(o.vx) > 200)) && dist < 300 && Math.abs(dy) < 120 && ai.ok(2) && r < 0.6) { ai.press('ab', 2); return true; }
    // too close and nothing ready: dash back out
    if (dist < 150 && !cornered && !o.isHit() && f.dashCd <= 0 && r < 0.45) { ai.mx = -dir; ai.moveT = 0.3; ai.press('dash'); return true; }
    // a guard can only face one way: shoot at it from both
    if (o.state === 'block' && both && dist > 140 && ai.ok(0) && r < 0.7) { ai.press('ab', 0); return true; }
    // a foe standing still (or sitting behind their guard) gets an eclipse
    if ((o.state === 'block' || (o.state === 'idle' && Math.abs(o.vx) < 40)) && dist > 200 && ai.ok(4) && r < 0.5) { ai.press('ab', 4); return true; }
    // the Other's gone: keep well back until it comes back
    if (!both && dist < 300 && !cornered && r < 0.25) { ai.mx = -dir; ai.moveT = 0.35; return true; }
    return false;
  }

  const DUKO_STYLE = { color: GREEN, colorBack: PURPLE, glowRGB: GREEN_RGB, width: 6.0 };
  const DUKO = {
    id: 'duko',
    name: 'DUKO',
    title: 'The Other Half',
    kanji: '双',
    element: 'duality',
    elementRGB: GREEN_RGB,
    ghostColor: 'rgb(139,52,184)',
    trailRGB: GREEN_RGB,
    bio: 'Born as two and woke up as one. The other half never left: it stands in the mirror, on the far side of whoever Duko is fighting, and does everything Duko does the other way round. They have never once agreed on anything except who to hit.',
    unlock: {
      hint: 'Pledge to a fighter before the bracket, and see them all the way to the Grand Final. Win or lose the final: both halves count.',
      // the bet's fighter wins a semifinal (or turns up in the final at all)
      when: (ev) => ev.type === 'match' && !!ev.bet && ((ev.semi && ev.winner === ev.bet) || (ev.final && (ev.winner === ev.bet || ev.loser === ev.bet))),
    },
    style: DUKO_STYLE,
    colors: { main: GREEN, light: GREEN_L, dark: PURPLE_D },
    stats: { hp: 1600, speed: 520, jump: 1080 },
    dash: { speed: 1350, dur: 0.2, cd: 0.55, air: 1 },
    ai: { range: [240, 620], abilityRate: 2.0, retreat: 0.5, dashRate: 1.0, poke: [160, 560], think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, dash: K.dash, victory: K.victory, runArms: [1.0, 1.3, 0.8, 1.4] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { hair },
    onDealHit(f, o, h, dmg, m) { noteHalf(f, o, h, m); },
    ambient(f, dt) {
      f.dmgMult = KIT;
      tickOther(f, dt);
    },
    dashFx(f) { FX.ring(f.x, f.y - 60, { r0: 50, r1: 6, life: 0.2, color: PURPLE_RGB, w: 3 }); },
    jumpFx(f) { FX.ring(f.x, f.y - 5, { r0: 6, r1: 46, life: 0.25, color: GREEN_RGB, w: 4, flat: 0.35 }); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.5)) {
        // the Other steps out of them
        const s = other(f);
        s.x = f.x; s.y = f.y; s.a = 0.2;
        FX.ring(f.x, f.y - 70, { r0: 10, r1: 90, life: 0.3, color: PURPLE_RGB, w: 5 });
        Au().play('chime', 0.8);
      }
      if (f.at(1.2)) { const J = f.pup.J; glint(J.hF.x, J.hF.y, 26, 'g'); Au().play('palm', 0.6); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 1.2 ? K.victory : K.bow);
      if (f.at(0.3)) { const J = f.pup.J; glint(J.hF.x, J.hF.y, 20, 'g'); Au().play('chime', 0.5); }
    },
  };
  OTHER_DEF = Object.assign({}, DUKO, { id: 'duko-other', style: { color: PURPLE, colorBack: GREEN, glowRGB: PURPLE_RGB, width: 6.0 }, decor: { hair }, trailRGB: PURPLE_RGB });

  SL.Roster = SL.Roster || [];
  SL.Roster.push(DUKO);
  SL.DukoKit = { other, tickOther, drawOther, yinyang, magatama, drawHalf, shatter, reform, glint, sparks, shards, mirrorX, ready, K, GREEN, PURPLE, GREEN_RGB, PURPLE_RGB, GREEN_L, PURPLE_L, PURPLE_D, GREEN_D, OTHER_DEF };
})();
