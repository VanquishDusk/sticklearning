/* =====================================================================
   RINGO — The Juggler (twin chakrams)
   A street juggler who has never once dropped anything. A bouncy,
   chaotic mid-range thrower: triple jump, springs off hard landings,
   and two bronze chakrams that always come back to his hands, cutting
   on the way out AND on the way back. Ricochets off the floor, a
   spinning point-blank whirl, a ring he rides up into the sky, a
   cascade of rings, and a Ring Toss pulled at random from his prop
   bag: hula hoop, saw blade, frisbee or life ring.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const HALF = Math.PI / 2;
  const INK = SL.INK;
  const OLIVE = '150,166,40';
  /** balance: a flat damage multiplier on everything the kit does (tuned against the whole roster) */
  const KIT = 1.6;
  const BRONZE_RGB = '240,190,84';
  const BRONZE = '#d29a3a', BRONZE_D = '#8a5a1e', EDGE = '#f1ead8', WRAP = '#5a3a22', BEANIE = '#e0a634', BEANIE_B = '#f4ead2';
  const PARTY = ['255,111,177', '255,210,58', '74,227,255', '142,224,74', '255,138,58'];
  const RING_R = 15;

  // ---------------- element ----------------
  SL.Elements.ring = {
    rgb: BRONZE_RGB, card: 'mote', sfx: 'slice',
    hit(x, y, p) {
      FX.sparks(x, y, Math.round(5 + 4 * p), BRONZE_RGB, undefined, 0, 520);
      cres(x, y, Math.random() * 6, 26 + 14 * p, 0.14);
    },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 50, life: 0.25, color: OLIVE, w: 4, flat: 0.35 }); },
    mote(x, y, vx, vy) { FX.add({ type: 'spark', x, y, vx: vx * 0.4, vy: vy * 0.4, drag: 2, life: 0.6, size: 2.6, color: BRONZE_RGB, len: 1.2 }); },
  };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.08, -0.08, 0.55, 1.15, 0.3, 1.35, 0.42, -0.55, -0.36, -0.3),
    windF: P(-0.12, 0.05, -1.3, 1.2, 0.6, 1.2, 0.5, -0.5, -0.4, -0.3),
    throwF: P(0.25, -0.05, 1.7, 0.15, 0.5, 1.2, 0.6, -0.6, -0.5, -0.3),
    windB: P(-0.12, 0.05, 0.8, 1.2, -1.3, 1.2, 0.5, -0.5, -0.4, -0.3),
    throwB: P(0.25, -0.05, 0.7, 1.1, 1.7, 0.15, 0.6, -0.6, -0.5, -0.3),
    spread: P(-0.05, -0.1, 2.0, 0.2, -2.0, -0.2, 0.55, -0.5, -0.45, -0.3),
    cross: P(0.3, 0.05, 1.0, 1.9, 1.2, 1.8, 0.75, -0.8, -0.55, -0.3),
    airThrow: P(0.15, 0.25, 0.4, 0.1, 0.25, 0.2, 1.1, -1.7, 0.35, -1.1),
    downThrow: P(0.45, 0.3, 0.35, 0.05, 0.25, 0.15, 0.7, -0.9, -0.5, -0.5),
    overhead: P(-0.12, -0.3, 2.75, 0.35, 2.55, 0.45, 0.45, -0.35, -0.45, -0.2),
    jugF: P(0.04, -0.3, 2.2, 0.7, 0.7, 1.6, 0.42, -0.5, -0.36, -0.3),
    jugB: P(0.04, -0.3, 0.7, 1.6, 2.2, 0.7, 0.42, -0.5, -0.36, -0.3),
    recoil: P(-0.45, 0.3, 2.3, 0.2, 2.1, 0.3, 0.9, -1.2, 0.2, -0.9),
    flip: P(0.2, 0, 1.2, 1.2, 1.0, 1.2, 1.5, -2.2, 1.2, -2.0),
    victory: P(-0.05, -0.3, 2.9, 0.3, 2.7, 0.3, 0.2, -0.2, -0.45, -0.6),
    cutin: P(0.1, -0.15, 1.7, 0.1, 2.7, 0.4, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.05, -0.2, 2.6, 1.6, 2.5, 1.6, 0.4, -0.5, -0.4, -0.3),
    dash: P(0.6, -0.4, -0.9, 0.5, -1.2, 0.5, 1.0, -1.5, -0.7, -0.5),
    portrait: P(0.05, -0.05, 0.4, 1.6, 0.15, 1.8, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- rings ----------------
  /** a ring in local space, centred on 0,0 */
  function ringShape(ctx, r, rot, type, t) {
    ctx.rotate(rot || 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    switch (type) {
      case 'hoop': {
        ctx.strokeStyle = INK; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        const cols = ['#ff6fb1', '#ffd23a', '#4ae3ff', '#8ee04a'];
        ctx.lineWidth = 4;
        for (let i = 0; i < 8; i++) { ctx.strokeStyle = cols[i % 4]; ctx.beginPath(); ctx.arc(0, 0, r, (i / 8) * TAU, ((i + 1) / 8) * TAU); ctx.stroke(); }
        break;
      }
      case 'saw': {
        ctx.fillStyle = '#d7dbe2'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU, rr = i % 2 ? r * 0.84 : r; ctx.lineTo(Math.cos(a) * rr + (i % 2 ? 0 : Math.cos(a + HALF) * r * 0.12), Math.sin(a) * rr + (i % 2 ? 0 : Math.sin(a + HALF) * r * 0.12)); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8f96a2'; ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r * 0.12, 0, TAU); ctx.fill();
        break;
      }
      case 'frisbee':
        ctx.fillStyle = '#ff8a3a'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ffd23a'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0.4, 2.6); ctx.stroke();
        break;
      case 'life': {
        const w = r * 0.42;
        ctx.strokeStyle = INK; ctx.lineWidth = w + 4;
        ctx.beginPath(); ctx.arc(0, 0, r - w / 2, 0, TAU); ctx.stroke();
        ctx.lineWidth = w;
        for (let i = 0; i < 8; i++) { ctx.strokeStyle = i % 2 ? '#f6f2ea' : '#e0483a'; ctx.beginPath(); ctx.arc(0, 0, r - w / 2, (i / 8) * TAU, ((i + 1) / 8) * TAU); ctx.stroke(); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r - w, 0, TAU); ctx.stroke();
        break;
      }
      default: {
        // the chakram: a flat bronze ring with a sharpened edge, a leather wrap and little teeth
        const ri = r * 0.6;
        ctx.fillStyle = INK;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          ctx.moveTo(Math.cos(a) * (r - 1), Math.sin(a) * (r - 1));
          ctx.lineTo(Math.cos(a + 0.26) * (r + r * 0.28), Math.sin(a + 0.26) * (r + r * 0.28));
          ctx.lineTo(Math.cos(a + 0.4) * (r - 1), Math.sin(a + 0.4) * (r - 1));
        }
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, r + 1.5, 0, TAU);
        ctx.arc(0, 0, ri - 1.5, 0, TAU, true);
        ctx.fill();
        ctx.fillStyle = BRONZE;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, TAU);
        ctx.arc(0, 0, ri, 0, TAU, true);
        ctx.fill();
        ctx.strokeStyle = EDGE; ctx.lineWidth = Math.max(1, r * 0.1);
        ctx.beginPath(); ctx.arc(0, 0, r - r * 0.1, 0, TAU); ctx.stroke();
        ctx.strokeStyle = WRAP; ctx.lineWidth = r - ri - 1;
        ctx.beginPath(); ctx.arc(0, 0, (r + ri) / 2, -0.55, 0.55); ctx.stroke();
        ctx.strokeStyle = BRONZE_D; ctx.lineWidth = Math.max(1, r * 0.08);
        ctx.beginPath(); ctx.arc(0, 0, ri + r * 0.08, 0.9, TAU - 0.9); ctx.stroke();
      }
    }
  }
  /** draw a ring at x,y; flat: {a, k} tilts it like a spinning plate seen at an angle */
  function drawRing(ctx, x, y, r, rot, type, flat) {
    ctx.save();
    ctx.translate(x, y);
    if (flat) { ctx.rotate(flat.a); ctx.scale(1, flat.k); }
    ringShape(ctx, r, rot, type);
    ctx.restore();
  }
  /** is this hand's ring in the hand (not out flying)? */
  function held(fx, hand) { const p = hand === 'B' ? fx.outB : fx.outF; return !(p && !p.dead); }
  /** a ring held at the hand: the hand grips the band, the ring sits out past it */
  function heldRing(ctx, pup, J, hand, alpha) {
    const fx = pup.fx;
    if (fx.rings === false || !held(fx, hand)) return;
    const e = hand === 'B' ? J.eB : J.eF, h = hand === 'B' ? J.hB : J.hF;
    const a = Math.atan2(h.y - e.y, h.x - e.x), r = RING_R * J.s;
    ctx.globalAlpha = alpha;
    drawRing(ctx, h.x + Math.cos(a) * r * 0.78, h.y + Math.sin(a) * r * 0.78, r, pup.t * (fx.spin || 1.5) * (hand === 'B' ? -1 : 1), 'chakram');
    ctx.globalAlpha = 1;
  }
  /** his head: a mustard knit beanie with a fat pompom, and a hoop earring */
  function hair(ctx, pup, J, alpha) {
    const s = J.s, t = pup.t;
    const fx0 = J.fw.x, fy0 = J.fw.y, ux = J.up.x, uy = J.up.y, H = 10.5 * s, hx = J.head.x, hy = J.head.y;
    const ang = Math.atan2(uy, ux);
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // the earring
    ctx.strokeStyle = INK; ctx.lineWidth = 3.6 * s;
    const ex = hx - ux * 7 * s - fx0 * 1 * s, ey = hy - uy * 7 * s - fy0 * 1 * s;
    ctx.beginPath(); ctx.arc(ex, ey + 3 * s, 3.2 * s, 0, TAU); ctx.stroke();
    ctx.strokeStyle = BRONZE; ctx.lineWidth = 1.8 * s; ctx.stroke();
    // the pompom, bobbing on top
    const sw = Math.sin(t * 9) * 1.6 * s;
    const px = hx + ux * (H + 7 * s) - fx0 * (2 * s + sw), py = hy + uy * (H + 7 * s) - fy0 * (2 * s + sw);
    ctx.fillStyle = BEANIE_B; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.arc(px, py, 5 * s, 0, TAU); ctx.fill(); ctx.stroke();
    // the dome
    ctx.fillStyle = BEANIE;
    ctx.beginPath(); ctx.arc(hx, hy, H + 2 * s, ang - 1.72, ang + 1.72); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(28,27,31,0.35)'; ctx.lineWidth = 1.2 * s;
    for (const k of [-0.9, -0.3, 0.3, 0.9]) {
      ctx.beginPath(); ctx.moveTo(hx + Math.cos(ang + k) * (H - 1 * s), hy + Math.sin(ang + k) * (H - 1 * s)); ctx.lineTo(hx + Math.cos(ang + k * 0.75) * 4 * s, hy + Math.sin(ang + k * 0.75) * 4 * s); ctx.stroke();
    }
    // the turned-up brim
    const b1x = hx + Math.cos(ang - 1.55) * (H + 2.6 * s), b1y = hy + Math.sin(ang - 1.55) * (H + 2.6 * s);
    const b2x = hx + Math.cos(ang + 1.55) * (H + 2.6 * s), b2y = hy + Math.sin(ang + 1.55) * (H + 2.6 * s);
    for (const [w, c] of [[6.8 * s, INK], [4.4 * s, BEANIE_B]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(b1x + ux * 1.5 * s, b1y + uy * 1.5 * s); ctx.quadraticCurveTo(hx + ux * 4.5 * s, hy + uy * 4.5 * s, b2x + ux * 1.5 * s, b2y + uy * 1.5 * s); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  /** the giant ring of the finale, held overhead between both hands */
  function giantRing(ctx, pup, J, alpha) {
    const g = pup.fx.giant || 0;
    if (g <= 0.01) return;
    const cx = (J.hF.x + J.hB.x) / 2, cy = (J.hF.y + J.hB.y) / 2 - RING_R * J.s * 2.6 * g;
    ctx.globalAlpha = alpha;
    drawRing(ctx, cx, cy, RING_R * J.s * 3.4 * g, pup.t * 4, 'chakram');
    ctx.globalAlpha = 1;
  }

  // ---------------- FX helpers ----------------
  function sparks(x, y, n, dir, spd) {
    for (let i = 0; i < n; i++) {
      const a = dir === undefined ? Math.random() * TAU : dir + U.rand(-0.6, 0.6), v = U.rand(220, 560) * (spd || 1);
      FX.add({ type: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, drag: 4, life: U.rand(0.16, 0.3), size: 2.6, color: Math.random() < 0.4 ? '255,246,200' : BRONZE_RGB, len: 1.3 });
    }
  }
  /** a bronze cut: a crescent that bows out along rot */
  function cres(x, y, rot, r, life) { FX.add({ type: 'crescent', x, y, rot, size: r * 0.3, size1: r, len: 10, vr: 1.2, life: life || 0.18, color: BRONZE_RGB, add: false }); }
  function puff(x, y, n, sz) {
    for (let i = 0; i < n; i++) FX.add({ type: 'smoke', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-60, 60), vy: U.rand(-90, -20), drag: 2, life: U.rand(0.5, 0.9), size: sz || 10, size1: (sz || 10) * 2.6, color: '160,156,140', add: false, alpha: 0.5, layer: 1 });
  }
  function glint(x, y, sz) { FX.add({ type: 'flare', x, y, size: sz || 22, life: 0.14, color: '255,240,200', rot: Math.random() * 6, add: false }); }
  /** a thrown ring's blur: a faint arc trailing behind it */
  function blur(ctx, p, r) {
    const sp = Math.hypot(p.vx, p.vy);
    if (sp < 300) return;
    const ux = p.vx / sp, uy = p.vy / sp;
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = 'rgb(' + BRONZE_RGB + ')';
    ctx.lineWidth = r * 0.5;
    ctx.beginPath(); ctx.moveTo(p.x - ux * r * 2.5, p.y - uy * r * 2.5); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // ---------------- projectiles ----------------
  /** throw a hand's chakram: it cuts on the way out, turns, and cuts again on the way back to his hand */
  function chakram(f, hand, a, o) {
    o = o || {};
    const fx = f.pup.fx, key = hand === 'B' ? 'outB' : 'outF';
    // a ring still out there snaps straight back first
    const old = fx[key];
    if (old && !old.dead) old.die(f.m, 'recall');
    const J = f.pup.J, h = hand === 'B' ? J.hB : J.hF;
    const sp = o.speed || 1350;
    const p = f.proj(Object.assign({
      x: h.x, y: h.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 18, life: 1.8, dmg: 8, kb: [110, -40], stun: 0.24, pierce: true, clashable: false, groundDie: false, element: 'ring',
      hand, out: 0.22, drag: 2.2, rot: 0, sc: 1, back: false, bounce: 0.6, kbDir: U.sign(Math.cos(a)) || f.facing,
      onUpdate(p, dt, m) {
        p.rot += dt * 26 * (p.hand === 'B' ? -1 : 1);
        if (!p.back && p.t > p.out) { p.back = true; p.hit.clear(); p.kbDir = -p.kbDir; Au().play('whirr', 0.3); }
        if (p.back) {
          const JJ = p.owner.pup.J, hh = p.hand === 'B' ? JJ.hB : JJ.hF;
          const dx = hh.x - p.x, dy = hh.y - p.y, d = Math.hypot(dx, dy) || 1;
          const v = Math.min(2400, 800 + (p.t - p.out) * 4200);
          p.vx = U.damp(p.vx, (dx / d) * v, 9, dt);
          p.vy = U.damp(p.vy, (dy / d) * v, 9, dt);
          if (d < 34 || p.t > p.life - 0.05) { p.die(m, 'catch'); return; }
        } else {
          const k = Math.max(0, 1 - p.drag * dt);
          p.vx *= k; p.vy *= k;
        }
        if (p.y > -16 && p.vy > 0) { p.y = -16; p.vy = -Math.abs(p.vy) * p.bounce; sparks(p.x, -4, 4, -HALF, 0.8); Au().play('clang', 0.25); }
        const W = m.arena.width;
        if ((p.x < 24 && p.vx < 0) || (p.x > W - 24 && p.vx > 0)) { p.vx = -p.vx; sparks(p.x, p.y, 4); Au().play('clang', 0.25); }
      },
      render(ctx, p) { blur(ctx, p, RING_R * p.sc); drawRing(ctx, p.x, p.y, RING_R * p.sc, p.rot, 'chakram'); },
      onDie(p, m, why) {
        if (fx[key] === p) fx[key] = null;
        if (why === 'catch') { Au().play('ching', 0.5); glint(p.x, p.y, 16); }
        else if (why === 'recall') glint(p.x, p.y, 20);
      },
    }, o));
    fx[key] = p;
    Au().play('whirr', 0.5);
    return p;
  }
  /** throw from the hand toward the foe, but no steeper than lim either side of level */
  function throwAngle(f, hand, lim) {
    const J = f.pup.J, h = hand === 'B' ? J.hB : J.hF, c = f.opp.center();
    const a = Math.atan2(c.y - h.y, Math.max(40, Math.abs(c.x - h.x)));
    const k = U.clamp(a, -(lim || 0.4), lim || 0.4);
    return f.facing > 0 ? k : Math.PI - k;
  }
  /** snap both rings back into his hands (for moves that need them both) */
  function recall(f) {
    for (const k of ['outF', 'outB']) { const p = f.pup.fx[k]; if (p && !p.dead) p.die(f.m, 'recall'); }
  }
  /** a burst of rings: hurts the foe only, launches */
  function burst(f, m, x, y, r, dmg) {
    m.addHitbox({ owner: f, x, y, hw: r, hh: r * 0.85, life: 0.08, dmg, kb: [420, -640], launch: true, kbDir: 'away', element: 'ring', heavy: true, clash: false });
    for (let i = 0; i < 3; i++) FX.ring(x, y, { r0: 10 + i * 8, r1: r * (1.1 + i * 0.35), life: 0.25 + i * 0.06, color: i === 1 ? '255,255,255' : BRONZE_RGB, w: 8 - i * 2 });
    sparks(x, y, 22, undefined, 1.5);
    for (let i = 0; i < 6; i++) cres(x + U.rand(-r, r) * 0.5, y + U.rand(-r, r) * 0.5, Math.random() * 6, U.rand(30, 50), 0.18);
    if (y > -40) { FX.decal(x, 0, r * 0.7, 'scorch', 5); FX.debris(x, 0, 6, '150,140,110'); }
    m.cam.shake(6 + r * 0.06);
    Au().play('slash', 0.8);
    Au().play('boom', 0.45 + r / 400);
  }
  /** a big ring flung from on high: it homes down and bursts */
  function bigRing(f, x, y, a) {
    return f.proj({
      x, y, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, r: 30, life: 2.2, dmg: 6, stun: 0.2, element: 'ring', groundDie: true, homing: 1.5, target: f.opp, rot: 0, clashable: false,
      onUpdate(p, dt) {
        const sp = Math.hypot(p.vx, p.vy) || 1;
        if (sp < 1400) { p.vx *= 1.02; p.vy *= 1.02; }
        p.rot += dt * 22;
        if (Math.random() < 0.7) FX.add({ type: 'spark', x: p.x + U.rand(-20, 20), y: p.y + U.rand(-20, 20), vx: -p.vx * 0.2, vy: -p.vy * 0.2, drag: 3, life: 0.25, size: 2.4, color: BRONZE_RGB, len: 1.2 });
      },
      render(ctx, p) { blur(ctx, p, 32); drawRing(ctx, p.x, p.y, 32, p.rot, 'chakram'); },
      onDie(p, m) { burst(p.owner, m, p.x, Math.min(p.y, -20), 112, 40); },
    });
  }
  /** one of the cascade's extra rings: straight and fast, no return */
  function flyRing(f, x, y, a, o) {
    return f.proj(Object.assign({
      x, y, vx: Math.cos(a) * 1300, vy: Math.sin(a) * 1300, r: 12, life: 0.8, dmg: 5, kb: [70, -10], stun: 0.18, clashable: false, element: 'ring', rot: 0, kbDir: U.sign(Math.cos(a)) || f.facing, wob: Math.random() * 6,
      onUpdate(p, dt) { p.rot += dt * 30; p.vy += Math.sin(p.t * 22 + p.wob) * 400 * dt; },
      render(ctx, p) { drawRing(ctx, p.x, p.y, 10, p.rot, 'chakram'); },
      onDie(p, m, why) { if (why === 'ground') sparks(p.x, -4, 4, -HALF, 0.8); },
    }, o || {}));
  }

  /** the hula hoop, spinning round the foe's waist */
  class Hooped {
    constructor(o) { this.kind = 'fx'; this.layer = 'front'; this.o = o; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 1.2 || (this.t > 0.1 && this.o.state !== 'hurt')) { this.dead = true; Au().play('boing', 0.4); } }
    draw(ctx) {
      const o = this.o, x = o.x + Math.sin(this.t * 22) * 8, y = o.y - 52 + Math.cos(this.t * 22) * 4;
      drawRing(ctx, x, y, 38, this.t * 9, 'hoop', { a: Math.sin(this.t * 22) * 0.12, k: 0.22 });
    }
  }
  function hoop(f, x, y) {
    const o = f.opp, T = 0.75, dx = o.x + o.vx * 0.25 - x;
    return f.proj({
      x, y, vx: dx / T, vy: -900, gravity: 1800, r: 30, life: 2, dmg: 12, kb: [40, -20], stun: 1.05, element: 'ring', groundDie: false, clashable: false, rot: 0, rolling: false,
      onUpdate(p, dt, m) {
        p.rot += dt * (p.rolling ? p.vx / 40 : 10);
        if (p.y > -38 && p.vy > 0) {
          p.y = -38;
          if (!p.rolling) { p.rolling = true; p.vy = -260; p.vx = (U.sign(p.vx) || f.facing) * 520; Au().play('boing', 0.5); }
          else p.vy = 0;
        }
        const W = m.arena.width;
        if ((p.x < 30 && p.vx < 0) || (p.x > W - 30 && p.vx > 0)) p.vx = -p.vx;
      },
      render(ctx, p) { drawRing(ctx, p.x, p.y, 36, p.rot, 'hoop', p.rolling ? null : { a: 0, k: 0.35 }); },
      onHit(p, o, res, m) {
        if (res !== 'hit') return;
        m.addEnt(new Hooped(o));
        FX.text(o.x, o.y - 150, 'HOOPED!', '#ffd1ea', 32);
        Au().play('boing', 0.9);
      },
    });
  }
  function saw(f, x, y) {
    const dir = f.facing;
    return f.proj({
      x, y, vx: dir * 700, vy: 500, gravity: 2400, r: 22, life: 1.6, dmg: 6, kb: [40, -20], stun: 0.3, pierce: true, element: 'ring', groundDie: false, clashable: false, rot: 0, n: 0, last: 0,
      onUpdate(p, dt, m) {
        p.rot += dt * 30 * dir;
        if (p.y > -24) { p.y = -24; p.vy = 0; p.vx = U.damp(p.vx, dir * 980, 6, dt); if (Math.random() < 0.8) sparks(p.x - dir * 14, -4, 2, dir > 0 ? Math.PI + 0.5 : -0.5, 0.8); if (Math.random() < 0.15) Au().play('saw', 0.3); }
        // it grinds: hit again every tenth of a second, five times, the last one throws them
        if (p.hit.size && p.t - p.last > 0.1 && p.n < 5) { p.hit.clear(); }
        const W = m.arena.width;
        if (p.x < 20 || p.x > W - 20) p.die(m, 'wall');
      },
      onHit(p, o, res) {
        p.last = p.t;
        p.n++;
        sparks(p.x, p.y, 6, undefined, 1.2);
        if (p.n === 4) { p.dmg = 16; p.kb = [380, -560]; p.launch = true; p.heavy = true; }
        if (p.n >= 5) p.pierce = false;
      },
      render(ctx, p) { drawRing(ctx, p.x, p.y, 24, p.rot, 'saw'); },
      onDie(p) { sparks(p.x, p.y, 12); Au().play('clang', 0.5); },
    });
  }
  function frisbee(f, x, y) {
    const o = f.opp;
    return f.proj({
      x, y, vx: f.facing * 760, vy: -300, r: 22, life: 2.2, dmg: 24, kb: [300, -420], launch: true, stun: 0.4, element: 'ring', groundDie: true, clashable: false, rot: 0, dive: false,
      onUpdate(p, dt) {
        p.rot += dt * 18;
        if (!p.dive) {
          // glide up and over to hang above them...
          const tx = o.x, ty = Math.min(-200, o.y - 220);
          p.vx = U.damp(p.vx, (tx - p.x) * 3.2, 3, dt);
          p.vy = U.damp(p.vy, (ty - p.y) * 3.2, 3, dt);
          if (p.t > 0.75) { p.dive = true; Au().play('whoosh', 0.7); }
        } else {
          // ...then drop on them
          const c = o.center(), dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy) || 1;
          p.vx = U.damp(p.vx, (dx / d) * 1500, 8, dt);
          p.vy = U.damp(p.vy, (dy / d) * 1500, 8, dt);
        }
      },
      render(ctx, p) { drawRing(ctx, p.x, p.y, 24, p.rot, 'frisbee', { a: Math.atan2(p.vy, p.vx) * 0.2, k: 0.4 }); },
      onDie(p, m, why) { if (why === 'ground') { sparks(p.x, -4, 6, -HALF); Au().play('clack', 0.6); } },
    });
  }
  function lifeRing(f, x, y) {
    const o = f.opp, dx = o.x - x;
    return f.proj({
      x, y, vx: U.clamp(dx / 0.9, -900, 900), vy: -760, gravity: 1700, r: 28, life: 2.6, dmg: 16, kb: [220, -520], stun: 0.3, pierce: true, element: 'ring', groundDie: false, clashable: false, rot: 0, bounces: 0,
      onUpdate(p, dt, m) {
        p.rot += dt * p.vx / 30;
        if (p.y > -30 && p.vy > 0) {
          p.y = -30;
          p.bounces++;
          if (p.bounces > 3) { p.die(m, 'done'); return; }
          p.vy = -Math.max(600, Math.abs(p.vy) * 0.85);
          p.hit.clear();
          FX.dust(p.x, 0, 4);
          Au().play('boing', 0.6);
        }
        const W = m.arena.width;
        if ((p.x < 30 && p.vx < 0) || (p.x > W - 30 && p.vx > 0)) { p.vx = -p.vx; Au().play('boing', 0.4); }
      },
      render(ctx, p) {
        const sq = 1 + Math.max(0, (p.y + 50) / 50) * 0.2;
        ctx.save(); ctx.translate(p.x, p.y); ctx.scale(sq, 1 / sq);
        drawRing(ctx, 0, 0, 30, p.rot, 'life');
        ctx.restore();
      },
      onDie(p) { FX.dust(p.x, 0, 6); },
    });
  }

  // ---------------- icons ----------------
  const ICON = (type, sc, x, y) => function (ctx, s) {
    ctx.save();
    ctx.translate((x || 0) * s, (y || 0) * s);
    ctx.scale(s / 60, s / 60);
    ringShape(ctx, (sc || 0.3) * 60, 0.3, type);
    ctx.restore();
  };
  const ICONS = {
    tap(ctx, s) {
      ICON('chakram', 0.18, -0.15, -0.12)(ctx, s); ICON('chakram', 0.18, 0.18, 0.12)(ctx, s);
      ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.moveTo(-0.38 * s, 0.38 * s); ctx.lineTo(-0.15 * s, 0.1 * s); ctx.lineTo(0.0, 0.38 * s); ctx.stroke();
    },
    boom(ctx, s) {
      ICON('chakram', 0.2, 0, 0)(ctx, s);
      ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.arc(0, 0, 0.4 * s, -2.4, 0.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.37 * s, 0.15 * s); ctx.lineTo(0.37 * s, 0.32 * s); ctx.lineTo(0.22 * s, 0.22 * s); ctx.stroke();
    },
    rjump(ctx, s) {
      ICON('chakram', 0.3, 0, 0.12)(ctx, s);
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.moveTo(0, -0.18 * s); ctx.lineTo(0, -0.45 * s); ctx.lineTo(-0.12 * s, -0.33 * s); ctx.moveTo(0, -0.45 * s); ctx.lineTo(0.12 * s, -0.33 * s); ctx.stroke();
    },
    mini(ctx, s) { for (let i = 0; i < 4; i++) ICON('chakram', 0.13, -0.28 + i * 0.19, -0.15 + (i % 2) * 0.28)(ctx, s); },
    lucky(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.strokeRect(-0.32 * s, -0.32 * s, 0.64 * s, 0.64 * s);
      ctx.font = '900 ' + Math.round(0.55 * s) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 0.03 * s);
      ctx.textBaseline = 'alphabetic';
    },
    full(ctx, s) {
      ICON('chakram', 0.38, 0, 0)(ctx, s);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ICON('chakram', 0.09, Math.cos(a) * 0.36, Math.sin(a) * 0.36)(ctx, s); }
    },
  };

  // ---------------- abilities ----------------
  const TOSS = ['hoop', 'saw', 'frisbee', 'life'];
  const TOSS_NAME = { hoop: 'HULA HOOP!', saw: 'SAW BLADE!', frisbee: 'FRISBEE!', life: 'LIFE RING!' };

  const abilities = [
    {
      id: 'tap', name: 'Ricochet', cd: 3,
      desc: 'Spring into the air and skip both rings off the floor, four times, so they bounce up into the foe and come back for more.',
      icon: ICONS.tap,
      ai: { range: [120, 760], w: 1.2 },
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
        const hand = f.d.n % 2 ? 'B' : 'F';
        f.pose(f.d.n % 2 ? K.throwB : K.throwF, 26);
        if (t > 0.18 && f.d.n < 4 && t >= 0.18 + f.d.n * 0.14) {
          f.d.n++;
          // aim at the floor halfway there, so it skips up into them
          const J = f.pup.J, h = hand === 'B' ? J.hB : J.hF, o = f.opp;
          const mx = (h.x + o.x) / 2, a = Math.atan2(0 - h.y, mx - h.x);
          chakram(f, hand, a, { dmg: 10, speed: 1500, out: 0.3, bounce: 0.9, drag: 0.8, stun: 0.26 });
          f.vy = Math.min(f.vy, 0) - 50;
        }
        if (t >= 0.82 || (f.onGround && t > 0.3)) { f.grav = 1; return true; }
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'boom', name: 'Spin Cycle', cd: 4.5,
      desc: 'Both rings out at arm\'s length and he spins like a top: three cuts, the last one launching, and the spin flings him clear.',
      icon: ICONS.boom,
      ai: { range: [0, 260], w: 1.4 },
      start(f) { f.vx = 0; f.d.face0 = f.facing; recall(f); Au().play('whirr', 0.8); },
      update(f, t, dt, m) {
        f.pup.fx.spin = 14;
        // turn about, turn about: the facing flips to sell the spin
        const ph = Math.floor(t / 0.07);
        if (t < 0.36) f.facing = ph % 2 ? -f.d.face0 : f.d.face0;
        f.pose(K.spread, 30);
        if (Math.random() < 0.7) {
          const J = f.pup.J;
          cres(f.x, f.y - 70, Math.random() * 6, 70, 0.1);
          sparks(J.hF.x, J.hF.y, 1);
        }
        for (let i = 0; i < 3; i++) if (f.at(0.08 + i * 0.12)) {
          const last = i === 2;
          f.hitbox({ ox: 0, oy: -70, hw: 82, hh: 54, life: 0.06, dmg: last ? 20 : 9, kb: last ? [520, -480] : [80, -60], launch: last, stun: 0.3, kbDir: 'away', clash: false, heavy: last });
          Au().play('slash', last ? 1 : 0.6);
        }
        if (f.at(0.36)) {
          // and away he goes, still spinning
          f.facing = f.d.face0;
          f.vx = -f.facing * 760;
          f.vy = -560;
          f.onGround = false;
          f.flipT = 0;
          m.cam.shake(8);
          Au().play('whoosh', 1);
        }
        if (t >= 0.36) { f.pup.fx.spin = 1.5; f.pose(K.recoil, 18); }
        if (t >= 0.76 || (f.onGround && t > 0.5)) return true;
        return false;
      },
      cancel(f) { f.pup.fx.spin = 1.5; if (f.d.face0) f.facing = f.d.face0; },
    },
    {
      id: 'rjump', name: 'Ring Rider', cd: 6.5,
      desc: 'Slam a ring into the floor and ride it sky-high, then hurl a giant homing ring down at the foe.',
      icon: ICONS.rjump,
      ai: { range: [150, 1200], w: 1.0, ground: true },
      ground: true,
      start(f) { f.vx = 0; recall(f); Au().play('whirr', 0.5); },
      update(f, t, dt, m) {
        if (t < 0.16) { f.pose(K.downThrow, 30); return false; }
        if (f.at(0.16)) {
          burst(f, m, f.x + f.facing * 20, -16, 70, 16);
          FX.ring(f.x, -4, { r0: 20, r1: 110, life: 0.3, color: OLIVE, w: 6, flat: 0.3 });
          f.vy = -1550;
          f.vx = f.facing * 120;
          f.onGround = false;
          f.inv = 0.2;
          Au().play('boing', 1);
        }
        if (t < 0.55) { f.pose(K.flip, 16); f.grav = 1; return false; }
        f.grav = 0.12;
        f.vy *= 0.9;
        f.face();
        f.pup.fx.giant = t < 0.7 ? Math.min(0.5, (t - 0.55) * 4) : 0;
        f.pose(t < 0.7 ? K.overhead : K.throwF, 30);
        if (f.at(0.7)) {
          const J = f.pup.J, c = f.opp.center(), x = (J.hF.x + J.hB.x) / 2, y = J.head.y - 30;
          bigRing(f, x, y, Math.atan2(c.y - y, c.x - x));
          f.vx = -f.facing * 260;
          f.vy = -200;
          Au().play('whirr', 1);
          Au().play('whoosh', 0.8);
        }
        if (t >= 0.95) { f.grav = 1; f.pup.fx.giant = 0; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.fx.giant = 0; },
    },
    {
      id: 'mini', name: 'Cascade', cd: 8,
      desc: 'He always has more rings. A juggler\'s cascade of them, hurled at the foe as fast as his hands can go; it slowly pushes him back.',
      icon: ICONS.mini,
      ai: { range: [150, 720], w: 0.9, ground: true, cond: (f, o, d, dy) => Math.abs(dy) < 200 },
      ground: true,
      start(f) { f.vx = 0; f.d.n = 0; Au().play('charge', 0.3); },
      update(f, t, dt, m) {
        f.face();
        if (t < 0.3) {
          // where are they all coming from?
          f.pose(Math.floor(t * 12) % 2 ? K.jugF : K.jugB, 30);
          if (Math.random() < 0.4) glint(f.x + U.rand(-30, 30), f.y - U.rand(120, 180), 12);
          return false;
        }
        if (t < 1.45) {
          if (t >= 0.3 + f.d.n * 0.055) {
            const hand = f.d.n % 2 ? 'B' : 'F';
            f.d.n++;
            const J = f.pup.J, h = hand === 'B' ? J.hB : J.hF;
            flyRing(f, h.x, h.y + U.rand(-3, 3), throwAngle(f, hand, 0.3) + U.rand(-0.04, 0.04));
            if (f.d.n % 3 === 0) Au().play('whirr', 0.35);
          }
          f.pose(f.d.n % 2 ? K.throwB : K.throwF, 40);
          f.vx = -f.facing * 100;
          m.cam.shake(1.5);
          return false;
        }
        f.vx = 0;
        f.pose(K.idle, 20);
        return t >= 1.65;
      },
    },
    {
      id: 'lucky', name: 'Ring Toss', cd: 5.5,
      desc: 'Pull a random ring out of the prop bag: a hula hoop that traps, a saw blade that runs along the floor, a frisbee that drops on them, or a bouncing life ring.',
      icon: ICONS.lucky,
      ai: { range: [100, 1000], w: 1.1 },
      start(f, m) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.2; }
        let g = U.pick(TOSS);
        if (g === f.lastLucky) g = U.pick(TOSS);
        f.lastLucky = g;
        f.d.toss = g;
        const J = f.pup.J;
        FX.ring(J.head.x, J.head.y - 50, { r0: 6, r1: 60, life: 0.3, color: OLIVE, w: 5 });
        puff(J.head.x, J.head.y - 40, 4, 8);
        Au().play('chime');
      },
      update(f, t, dt, m) {
        const g = f.d.toss;
        f.face();
        if (t < 0.18) { f.pose(K.windF, 30); f.pup.fx.toss = null; return false; }
        if (f.at(0.18)) { f.pup.fx.toss = g; m.callout(f, TOSS_NAME[g]); Au().play('clang', 0.4); }
        if (t < 0.34) { f.pose(g === 'saw' ? K.downThrow : K.windF, 26); return false; }
        if (f.at(0.34)) {
          f.pup.fx.toss = null;
          const J = f.pup.J, x = J.hF.x, y = J.hF.y;
          if (g === 'hoop') hoop(f, x, y);
          else if (g === 'saw') saw(f, x, y);
          else if (g === 'frisbee') frisbee(f, x, y);
          else lifeRing(f, x, y);
          f.vx = -f.facing * 120;
          Au().play(g === 'saw' ? 'saw' : 'throw', 0.9);
        }
        f.pose(K.throwF, 26);
        if (t >= 0.7) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.fx.toss = null; },
    },
  ];

  // ---------------- ultimate: Full Circle ----------------
  /** a fountain of rings that become a gyroscope of blades around the foe */
  class Carousel {
    constructor(c, n) {
      this.kind = 'fx'; this.layer = 'front'; this.c = c; this.t = 0; this.dead = false; this.phase = 'juggle';
      const f = c.f;
      this.rings = [];
      for (let i = 0; i < n; i++) this.rings.push({ i, x: f.x + U.rand(-300, 300), y: -900 - i * 70, rot: Math.random() * 6, th: (i / n) * TAU, w: U.rand(7, 11) * (i % 2 ? 1 : -1), tilt: U.rand(-1.2, 1.2), flat: U.rand(0.25, 0.55), R: U.rand(72, 124), al: 1, gone: false, kick: 0 });
      this.mx = 0; this.my = 0;
    }
    update(dt, m) {
      this.t += dt;
      const f = this.c.f, o = this.c.o, n = this.rings.length;
      const c = o.center();
      for (const g of this.rings) {
        if (g.gone) continue;
        g.rot += dt * 20;
        let tx, ty, k;
        if (this.phase === 'juggle') {
          // a juggler's shower over his head
          const th = this.t * 5 + (g.i / n) * TAU;
          tx = f.x + Math.cos(th) * 90; ty = f.y - 190 - Math.max(0, Math.sin(th)) * 190; k = 6;
        } else if (this.phase === 'orbit') {
          g.th += g.w * dt;
          const lx = Math.cos(g.th) * g.R, ly = Math.sin(g.th) * g.R * g.flat;
          tx = c.x + lx * Math.cos(g.tilt) - ly * Math.sin(g.tilt);
          ty = c.y + lx * Math.sin(g.tilt) + ly * Math.cos(g.tilt);
          k = 14;
        } else {
          tx = this.mx; ty = this.my; k = 9;
          if (Math.hypot(g.x - tx, g.y - ty) < 30) { g.gone = true; glint(tx, ty, 18); Au().play('ching', 0.25); continue; }
        }
        g.x = U.damp(g.x, tx, k, dt);
        g.y = U.damp(g.y, ty, k, dt);
      }
      if (this.t > 7) this.dead = true;
    }
    draw(ctx) {
      for (const g of this.rings) {
        if (g.gone) continue;
        const orbit = this.phase === 'orbit';
        drawRing(ctx, g.x, g.y, 14, g.rot, 'chakram', orbit ? { a: g.tilt + g.th * 0.1, k: 0.55 + 0.45 * Math.abs(Math.sin(g.th)) } : null);
      }
    }
  }
  /** the giant ring in flight: out through them, and back to his hands */
  class Giant {
    constructor(f, x, y, dir) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.y = y; this.vx = dir * 3000; this.dir = dir; this.t = 0; this.rot = 0; this.dead = false; this.back = false; }
    update(dt, m) {
      this.t += dt;
      this.rot += dt * 24;
      const W = m.arena.width, f = this.f;
      if (!this.back) {
        this.vx -= this.dir * 5200 * dt;
        if (U.sign(this.vx) !== this.dir || this.x < 60 || this.x > W - 60) { this.back = true; Au().play('whirr', 0.8); }
      } else {
        const J = f.pup.J, tx = (J.hF.x + J.hB.x) / 2, ty = (J.hF.y + J.hB.y) / 2 - 40, dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy) || 1;
        const v = Math.min(2600, 600 + this.t * 1800);
        this.vx = (dx / d) * v; this.y += (dy / d) * v * dt;
        if (d < 50) { this.dead = true; this.caught = true; }
      }
      this.x += this.vx * dt;
      if (Math.random() < 0.8) FX.add({ type: 'streak', x: this.x - U.sign(this.vx) * U.rand(40, 120), y: this.y + U.rand(-50, 50), vx: this.vx * 0.2, vy: 0, len: U.rand(40, 80), life: 0.18, size: 3, color: BRONZE_RGB });
    }
    draw(ctx) { drawRing(ctx, this.x, this.y, 54, this.rot, 'chakram'); }
  }

  const ultimate = {
    name: 'Full Circle',
    kanji: '輪舞',
    desc: 'He juggles, and the sky pours rings into the juggle until they spin round the foe in a gyroscope of blades. Then he joins them all into the big one, and it comes back. Once per match.',
    icon: ICONS.full,
    start(c, m) {
      c.d = { last: 0 };
      c.f.grav = 0;
      recall(c.f);
      Au().play('whoosh');
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      // ---- boing, boing, and the rings start falling ----
      if (t < 0.7) {
        f.facing = dir;
        f.y = -Math.abs(Math.sin((t / 0.35) * Math.PI)) * 110;
        f.onGround = f.y > -2;
        f.pose(f.y < -40 ? K.flip : PO.land, 30);
        if (!d.car && t > 0.1) { d.car = m.addEnt(new Carousel(c, 14)); Au().play('whoosh'); }
        if (Math.floor(t / 0.35) !== d.b) { d.b = Math.floor(t / 0.35); Au().play('boing', 0.8); }
        m.focus = { x: f.x - dir * 40, y: -240, z: 0.95, k: 5 };
        return false;
      }
      if (!d.open) {
        d.open = true;
        f.y = 0; f.onGround = true;
        o.setState('ultVictim', true);
        o.vx = o.vy = 0;
        o.face();
        f.pup.fx.rings = false;
      }
      // ---- the juggle ----
      if (t < 1.3) {
        f.pose(Math.floor(t * 10) % 2 ? K.jugF : K.jugB, 30);
        if (Math.floor(t * 10) !== d.j) { d.j = Math.floor(t * 10); Au().play('ching', 0.3); }
        m.focus = { x: (f.x + o.x) / 2, y: -230, z: 0.85, k: 4 };
        return false;
      }
      // ---- and away they all go, round and round them ----
      if (d.car.phase === 'juggle') { d.car.phase = 'orbit'; Au().play('whirr', 1); m.callout(f, 'ROUND AND ROUND'); }
      if (t < 2.9) {
        f.pose(Math.floor(t * 8) % 2 ? K.throwF : K.throwB, 30);
        if (t - d.last >= 0.06) {
          d.last = t;
          m.ultHit(c, 3.5, { stop: 0.008, shake: 4, sfx: 'slice' });
          if (Math.random() < 0.3) Au().play('whirr', 0.4);
          const cc = o.center();
          cres(cc.x + U.rand(-40, 40), cc.y + U.rand(-50, 50), Math.random() * 6, U.rand(30, 50), 0.12);
          o.pup.set(SL.copyPose(o._tmp2, Math.random() < 0.5 ? PO.hurt : PO.hurt2), 50);
        }
        m.focus = { x: (f.x + o.x) / 2, y: -230, z: 0.82, k: 4 };
        m.cam.shake(2.5);
        return false;
      }
      // ---- THE BIG ONE ----
      if (!d.big) {
        d.big = true;
        const J = f.pup.J;
        d.car.phase = 'merge';
        d.car.mx = f.x; d.car.my = J.head.y - 60;
        Au().play('charge', 0.6);
        m.callout(f, 'THE BIG ONE');
      }
      if (t < 3.55) {
        const left = d.car.rings.filter((g) => !g.gone).length;
        d.car.mx = f.x; d.car.my = f.pup.J.head.y - 60;
        f.pup.fx.giant = U.clamp(1 - left / 14, 0.15, 1);
        f.pose(K.overhead, 24);
        m.focus = { x: f.x + dir * 60, y: f.y - 150, z: 1.15, k: 6 };
        return false;
      }
      if (!d.fire) {
        d.fire = true;
        d.fT = t;
        for (const g of d.car.rings) g.gone = true;
        f.pup.fx.giant = 0;
        const c2 = o.center();
        d.giant = m.addEnt(new Giant(f, f.x + dir * 40, c2.y, dir));
        m.ultFinish(c, 125, dir * 1050, -680);
        m.impact(c2.x, c2.y, 0.14);
        m.flash('255,246,220', 0.9);
        for (let i = 0; i < 3; i++) FX.ring(c2.x, c2.y, { r0: 20, r1: 220 + i * 80, life: 0.4 + i * 0.08, color: i === 1 ? '255,255,255' : BRONZE_RGB, w: 12 - i * 3 });
        sparks(c2.x, c2.y, 30, undefined, 2);
        m.cam.shake(32);
        m.cam.zoomPunch(0.1);
        Au().play('slash', 1.3);
        Au().play('boom', 1);
        // the throw spins him round and off his feet
        f.vx = -dir * 500;
        f.vy = -760;
        f.onGround = false;
        d.bounces = 0;
      }
      f.vy += 2700 * dt;
      f.vx = U.damp(f.vx, 0, 1.5, dt);
      f.x = U.clamp(f.x + f.vx * dt, 40, W - 40);
      f.y += f.vy * dt;
      if (f.y >= 0) {
        f.y = 0;
        if (d.bounces < 2 && f.vy > 300) { d.bounces++; f.vy = -f.vy * 0.5; Au().play('boing', 0.8); FX.dust(f.x, 0, 6); }
        else { f.vy = 0; f.onGround = true; }
      }
      // it comes back, of course: caught, and split back into two
      if (d.giant && d.giant.caught && !d.caught) {
        d.caught = true;
        f.pup.fx.rings = true;
        glint(f.pup.J.hF.x, f.pup.J.hF.y, 30); glint(f.pup.J.hB.x, f.pup.J.hB.y, 30);
        Au().play('ching', 1); Au().play('ching', 0.7);
      }
      f.pose(f.onGround ? (d.caught ? K.victory : K.overhead) : K.flip, 14);
      m.focus = { x: (f.x + o.x) / 2, y: -240, z: 0.75, k: 4 };
      if (t > d.fT + 1.9 && !d.caught) { d.caught = true; f.pup.fx.rings = true; }
      return t > d.fT + 1.3 && f.onGround && d.caught;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.22, cancel: 0.11, lunge: 90,
      keys: [[0, K.windF], [0.06, K.throwF, U.ease.out], [0.22, K.throwF]],
      trail: 'handF', trailT: [0.02, 0.1],
      hits: [{ t: 0.06, life: 0.05, ox: 50, oy: -78, hw: 44, hh: 18, dmg: 13, kb: [120, -20], stun: 0.28 }],
      fx(f) { if (f.at(0.06)) chakram(f, 'F', throwAngle(f, 'F', 0.3), { dmg: 7 }); },
    },
    {
      dur: 0.24, cancel: 0.12, lunge: 90,
      keys: [[0, K.windB], [0.06, K.throwB, U.ease.out], [0.24, K.throwB]],
      trail: 'handB', trailT: [0.02, 0.1],
      hits: [{ t: 0.06, life: 0.05, ox: 50, oy: -78, hw: 44, hh: 18, dmg: 13, kb: [140, -20], stun: 0.3 }],
      fx(f) { if (f.at(0.06)) chakram(f, 'B', throwAngle(f, 'B', 0.3), { dmg: 7 }); },
    },
    {
      dur: 0.5, cancel: 0.32, lunge: 70,
      keys: [[0, K.spread], [0.1, K.spread], [0.16, K.cross, U.ease.out], [0.3, K.cross], [0.5, K.idle]],
      trail: 'hands', trailT: [0.1, 0.18],
      hits: [{ t: 0.15, life: 0.06, ox: 64, oy: -72, hw: 62, hh: 50, dmg: 30, kb: [480, -520], launch: true, heavy: true }],
      fx(f, t) {
        if (t < 0.02) recall(f);
        if (f.at(0.15)) {
          const J = f.pup.J;
          cres(f.x + f.facing * 60, f.y - 72, f.facing > 0 ? 0.6 : 2.5, 90, 0.16);
          sparks((J.hF.x + J.hB.x) / 2, (J.hF.y + J.hB.y) / 2, 10, f.facing > 0 ? 0 : Math.PI);
          f.vx = -f.facing * 300;
          f.m.cam.shake(6);
          Au().play('slash', 1);
          Au().play('ching', 0.5);
        }
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.28, grav: 0.2,
    keys: [[0, K.airThrow], [0.42, K.airThrow]],
    hits: [{ t: 0.06, life: 0.06, ox: 10, oy: 20, hw: 40, hh: 40, dmg: 14, kb: [120, 200], stun: 0.3 }],
    fx(f, t) {
      // flinging the rings down keeps him up in the air
      for (const [k, hand] of [[0.06, 'F'], [0.16, 'B'], [0.26, 'F']]) if (f.at(k)) {
        chakram(f, hand, f.facing > 0 ? 1.0 : Math.PI - 1.0, { dmg: 6, speed: 1300, out: 0.2, bounce: 0.8 });
        f.vy = Math.min(f.vy, -260);
      }
    },
  };

  const introKeys = [[0, K.flip], [0.4, K.flip], [0.6, PO.land, U.ease.out], [0.8, K.jugF], [0.95, K.jugB], [1.1, K.jugF], [1.25, K.cutin, U.ease.out], [1.55, K.idle]];

  // ---------------- definition ----------------
  // ---------------- CPU game plan: a juggler. Keep them at ring's reach, and make them pay for every step closer ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy, dir = c.dir;
    const W = f.m.arena.width, cornered = f.x < 180 || f.x > W - 180;
    // in his face: spin cycle, and the spin flings him clear
    if (dist < 140 && Math.abs(dy) < 90 && ai.ok(1) && r < 0.7) { ai.press('ab', 1); return true; }
    // cornered with them close: ride a ring out over their head
    if (cornered && dist < 230 && ai.ok(2) && r < 0.6) { ai.press('ab', 2); return true; }
    // rushed: spring up and skip both rings into them
    if (dist < 220 && U.sign(o.vx) === -dir && Math.abs(o.vx) > 200 && ai.ok(0) && r < 0.5) { ai.press('ab', 0); return true; }
    // too close and nothing ready: dash back out to ring's reach
    if (dist < 150 && !cornered && !o.isHit() && f.dashCd <= 0 && r < 0.45) { ai.mx = -dir; ai.moveT = 0.3; ai.press('dash'); return true; }
    // sitting behind a guard at range: bury it in rings
    if (o.state === 'block' && dist > 220 && dist < 640 && Math.abs(dy) < 120 && ai.ok(3) && r < 0.6) { ai.press('ab', 3); return true; }
    return false;
  }

  const RINGO = {
    id: 'ringo',
    name: 'RINGO',
    title: 'The Juggler',
    kanji: '輪',
    element: 'ring',
    elementRGB: OLIVE,
    ghostColor: 'rgb(150,166,40)',
    trailRGB: OLIVE,
    bio: 'A street juggler who has never once dropped anything: not a ring, not a plate, not a conversation. Everything he throws comes back to him. He swears that includes the money he lent his cousin, and he is still waiting.',
    style: { color: '#7d8b23', colorBack: '#5f6a18', glowRGB: OLIVE, width: 6.0 },
    colors: { main: '#7d8b23', light: '#e3ebb0', dark: '#3b430c' },
    stats: { hp: 1680, speed: 560, jump: 1200, jumps: 3 },
    dash: { speed: 1400, dur: 0.2, cd: 0.5, air: 1 },
    ai: { range: [220, 560], abilityRate: 2.0, retreat: 0.55, dashRate: 1.0, poke: [140, 620], think },
    bouncy: true,
    bounce: 14,
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, dash: K.dash, victory: K.victory, runArms: [1.2, 1.0, 1.0, 1.2] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      hair,
      mid(ctx, pup, J, alpha) { heldRing(ctx, pup, J, 'B', alpha); },
      front(ctx, pup, J, alpha) {
        heldRing(ctx, pup, J, 'F', alpha);
        giantRing(ctx, pup, J, alpha);
        const g = pup.fx.toss;
        if (g) {
          const e = J.eF, h = J.hF, a = Math.atan2(h.y - e.y, h.x - e.x), r = (g === 'hoop' ? 30 : 22) * J.s;
          ctx.globalAlpha = alpha;
          drawRing(ctx, h.x + Math.cos(a) * r * 0.8, h.y + Math.sin(a) * r * 0.8, r, pup.t * 3, g);
          ctx.globalAlpha = 1;
        }
      },
    },
    bounceFx(f) { Au().play('boing', 0.5); FX.ring(f.x, f.y, { r0: 6, r1: 60, life: 0.25, color: OLIVE, w: 4, flat: 0.3 }); },
    jumpFx(f) { Au().play('boing', 0.6); FX.ring(f.x, f.y - 5, { r0: 6, r1: 50, life: 0.25, color: OLIVE, w: 4, flat: 0.35 }); },
    ambient(f) {
      const fx = f.pup && f.pup.fx;
      if (!fx) return;
      f.dmgMult = KIT;
      if (fx.outF && fx.outF.dead) fx.outF = null;
      if (fx.outB && fx.outB.dead) fx.outB = null;
      if (f.state !== 'ult') { fx.rings = true; fx.giant = 0; }
      if (f.state !== 'ability') { fx.toss = null; if (f.state !== 'ult') fx.spin = 1.5; }
      // he never really stands still: a little hop in his idle
      if (f.state === 'idle' && f.onGround && f.m && f.m.phase === 'fight' && Math.random() < 0.012) { f.vy = -380; f.onGround = false; f.setState('air'); }
    },
    dashFx(f) { puff(f.x, f.y - 20, 4, 8); Au().play('boing', 0.4); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.6)) { Au().play('boing'); FX.dust(f.x, f.y, 6); }
      for (const k of [0.8, 0.95, 1.1]) if (f.at(k)) Au().play('ching', 0.5);
      if (f.at(1.25)) { const J = f.pup.J; glint(J.hF.x, J.hF.y, 26); Au().play('whirr', 0.7); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, Math.floor(t * 4) % 2 ? K.jugF : K.jugB);
      if (f.at(0.3) || (t > 0.5 && Math.random() < 0.02)) { const J = f.pup.J; glint(J.hF.x, J.hF.y - 20, 16); Au().play('ching', 0.4); }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(RINGO);
  SL.RingoKit = { drawRing, ringShape, glint, sparks };
})();
