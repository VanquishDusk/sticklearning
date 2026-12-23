/* =====================================================================
   BRINGER — The Cobalt Hand 鈷
   A black stickman with a blue crosshair where his face should be and a
   ring of blue light over his head. Cobalt is a hard metal, a magnet and,
   when it's hot enough, it glows the blue of a reactor pool: he is all
   three. A close-range brute: every blow is built to break something.
   LOCK: every hit he lands tightens the crosshair over the foe. At full
   LOCK his next special is an EXECUTION (it goes through any guard, hits
   30% harder and does something nastier than usual).
   Kill: he tears the foe's head off and crushes it in his hand.
   Grand Final: he holds them up by the throat and beats them until their
   face is a skull, then his halo and his crosshair burn them away with
   blue light until there's nothing left.
   Unlock: win a LAST STAND play-mode tournament (Normal or Hard).
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK || '#1c1b1f';
  const SKH = (SL.SK && SL.SK.head) || 10.5;

  const BLACK = '#1b1a20', BLACK_B = '#111015';
  /** his colours. A skin swaps the whole set (def.BR) */
  const PAL = { c: '#3d7bff', l: '#a9cdff', d: '#1b3fa6', rgb: '61,123,255', lrgb: '169,205,255', face: '#5b95ff', halo: true, ring: null };
  const pal = (x) => (x && x.def && x.def.BR) || PAL;
  const BLOOD = '178,16,34', BLOOD_D = '104,8,20', BONE = '#ece6d6', BONE_RGB = '236,230,214';
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const T = (pup) => pup.t || 0;
  const TMP = new Array(14).fill(0);

  // ---------------- effects ----------------
  /** cobalt breaking: blue crystal chips, sparks and a ring */
  function cobaltBurst(x, y, n, p, B) {
    B = B || PAL;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, sp = U.rand(180, 520) * (0.7 + p * 0.5);
      FX.add({ type: 'shard', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, ay: 1500, drag: 1, life: U.rand(0.35, 0.65), size: U.rand(5, 9) * (0.8 + p * 0.4), rot: Math.random() * TAU, vr: U.rand(-12, 12), fill: 'rgb(' + B.rgb + ')', edge: B.d, add: false, floor: 2 });
    }
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, sp = U.rand(300, 800);
      FX.add({ type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 4, life: U.rand(0.15, 0.3), size: U.rand(3, 6), color: B.lrgb });
    }
    FX.ring(x, y, { r0: 8, r1: 50 + 40 * p, life: 0.18, color: B.rgb, w: 4 + 3 * p });
    FX.light(x, y, 90 + 60 * p, B.rgb, 0.18, 0.7);
  }
  SL.Elements.cobalt = {
    rgb: PAL.rgb, card: 'spark', sfx: 'hit',
    hit(x, y, p) { cobaltBurst(x, y, Math.round(3 + 5 * p), p); },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 46, life: 0.22, color: PAL.rgb, w: 3, flat: 0.35 }); },
    mote(x, y, vx, vy) { FX.add({ type: 'glow', x, y, vx, vy, life: 0.4, size: 16, size1: 2, color: PAL.rgb }); },
  };
  /** blood is never recoloured by a skin */
  function untinted(fn) { const prev = FX.tint; FX.tint = null; try { fn(); } finally { FX.tint = prev; } }
  /** a spray of blood. a: direction (radians), spread, n drops */
  function blood(x, y, n, a, spread, spd) {
    untinted(() => {
      for (let i = 0; i < n; i++) {
        const an = a + U.rand(-spread, spread), sp = U.rand(0.35, 1) * (spd || 420);
        FX.add({ type: 'ember', x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, ay: 1500, drag: 0.6, life: U.rand(0.5, 1.0), size: U.rand(3, 7), color: Math.random() < 0.3 ? BLOOD_D : BLOOD, add: false, floor: 2 });
      }
    });
  }
  function bone(x, y, n, spd) {
    untinted(() => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU, sp = U.rand(150, spd || 520);
        FX.add({ type: 'shard', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, ay: 1600, drag: 0.8, life: U.rand(0.6, 1.1), size: U.rand(3, 6), rot: Math.random() * TAU, vr: U.rand(-14, 14), fill: '#ece6d6', edge: '#7d7462', add: false, floor: 2 });
      }
    });
  }
  /** a blue lightning crackle round a point */
  function crackle(x, y, r, B, n) {
    for (let i = 0; i < (n || 2); i++) {
      const a = Math.random() * TAU, b = a + U.rand(0.6, 1.6);
      FX.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, { life: 0.08, w: 2.2, color: B.lrgb, jag: 0.35 });
    }
  }
  /** a fist lighting up blue as it lands */
  function knuckle(f, j, p) {
    const J = f.pup.J, h = J[j] || J.hF, B = pal(f);
    FX.add({ type: 'glow', x: h.x, y: h.y, life: 0.2, size: 40 + 20 * (p || 0), size1: 8, color: B.rgb });
    if (p) FX.ring(h.x, h.y, { r0: 6, r1: 40 + 20 * p, life: 0.16, color: B.lrgb, w: 3 });
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.22, 0.05, 0.95, 1.45, 0.5, 1.7, 0.5, -0.6, -0.45, -0.35),
    jab: P(0.32, 0.0, 1.62, 0.04, 0.5, 1.8, 0.62, -0.5, -0.5, -0.3),
    cross: P(0.46, 0.05, 0.9, 1.6, 1.66, 0.04, 0.66, -0.4, -0.72, -0.2),
    hookW: P(0.05, 0.0, 0.7, 2.2, 0.6, 1.8, 0.5, -0.5, -0.5, -0.3),
    hook: P(0.42, 0.1, 1.62, 1.05, 0.45, 1.7, 0.62, -0.5, -0.62, -0.2),
    upperW: P(0.58, 0.15, 0.35, 1.4, 0.8, 1.8, 1.05, -1.35, -0.5, -0.55),
    upper: P(-0.22, -0.32, 2.75, 0.32, 0.5, 1.5, 0.4, -0.4, -0.52, -0.2),
    smashW: P(-0.3, -0.2, 2.95, 0.55, 2.85, 0.65, 0.48, -0.42, -0.42, -0.22),
    smash: P(0.78, 0.32, 1.12, 0.18, 1.02, 0.28, 0.95, -1.25, -0.58, -0.5),
    reach: P(0.22, 0.0, 1.57, 0.0, 0.5, 1.8, 0.62, -0.5, -0.52, -0.3),
    cock: P(-0.05, 0.0, 0.6, 2.2, 0.5, 1.9, 0.5, -0.45, -0.55, -0.25),
    claw: P(0.5, 0.05, 1.7, -0.15, -0.2, 1.4, 1.0, -0.4, -0.9, -0.2),
    choke: P(0.05, -0.05, 1.85, -0.25, 0.3, 1.9, 0.45, -0.45, -0.45, -0.25),
    chokeW: P(-0.1, -0.05, 1.85, -0.25, -0.75, 2.3, 0.45, -0.45, -0.48, -0.25),
    chokeP: P(0.28, 0.05, 1.85, -0.25, 1.98, 0.04, 0.55, -0.4, -0.58, -0.2),
    liftUp: P(-0.2, -0.3, 2.95, 0.1, 2.6, 0.4, 0.4, -0.35, -0.45, -0.2),
    slamDown: P(0.85, 0.35, 1.0, 0.05, 0.9, 0.2, 1.0, -1.3, -0.62, -0.5),
    kick: P(-0.35, 0.05, 1.0, 1.4, -0.4, 1.2, 1.62, -0.05, -0.2, -0.15),
    nova: P(-0.22, -0.38, 1.35, 0.1, -1.3, 0.1, 0.65, -0.3, -0.65, -0.3),
    crouch: P(0.5, 0.0, 0.9, 1.7, 0.5, 1.9, 1.3, -2.0, -0.4, -1.5),
    air: P(0.1, 0.0, 1.2, 1.4, 0.5, 1.7, 1.0, -1.5, 0.1, -1.0),
    airW: P(-0.25, -0.1, 2.85, 0.5, 2.7, 0.5, 1.0, -1.5, 0.2, -1.1),
    airHam: P(0.55, 0.2, 0.55, 0.25, 0.45, 0.35, 1.0, -1.5, 0.2, -1.1),
    grabUp: P(0.05, -0.08, 2.1, -0.5, 0.35, 1.7, 0.45, -0.45, -0.45, -0.25),
    pull: P(-0.3, 0.08, 1.75, -0.15, -0.6, 1.3, 0.75, -0.3, -0.62, -0.42),
    hold: P(0.0, -0.08, 2.05, -0.75, 0.35, 1.7, 0.3, -0.3, -0.35, -0.2),
    squeeze: P(0.1, 0.05, 2.0, -0.95, 0.4, 1.8, 0.35, -0.3, -0.4, -0.2),
    flick: P(0.18, 0.12, 0.55, 0.35, 0.4, 1.6, 0.4, -0.4, -0.4, -0.2),
    beam: P(0.1, -0.12, 1.62, 0.0, -0.4, 1.0, 0.65, -0.45, -0.6, -0.3),
    bowHead: P(0.3, 0.55, 0.3, 0.3, -0.2, 0.3, 0.15, -0.05, -0.15, -0.05),
    cutin: P(0.12, 0.0, 1.5, 2.0, 0.4, 1.9, 0.5, -0.5, -0.45, -0.3),
    portrait: P(0.1, 0.0, 0.8, 1.9, 0.4, 2.0, 0.15, -0.05, -0.15, -0.05),
    victory: P(0.0, -0.15, 2.95, 0.25, 0.35, 1.5, 0.15, -0.05, -0.15, -0.05),
  };
  /** someone held up by the throat (or the head): clawing at his hand, legs hanging or kicking */
  const DANGLE = P(-0.05, -0.45, 2.3, 1.5, 2.1, 1.7, 0.2, -0.15, -0.15, -0.05);
  const DANGLE2 = P(-0.1, -0.35, 2.5, 1.3, 1.9, 1.9, 0.6, -0.9, -0.4, -0.2);
  const SNAPPED = P(-0.4, -0.95, 1.2, 0.6, 0.9, 0.8, 0.25, -0.2, -0.2, -0.1);
  const LIMP = P(0.1, 0.4, 0.2, 0.1, -0.1, 0.1, 0.1, -0.1, -0.1, -0.05);

  // ---------------- LOCK and EXECUTION ----------------
  const LOCK_MAX = 100;
  function addLock(f, n) {
    if (f.sight >= LOCK_MAX) return;
    f.sight = Math.min(LOCK_MAX, (f.sight || 0) + n);
    f.sightT = 0;
    if (f.sight >= LOCK_MAX) {
      const o = f.opp, c = o.center(), B = pal(f);
      say(c.x, c.y - 120, 'LOCKED', B.l, 30);
      FX.ring(c.x, c.y, { r0: 90, r1: 30, life: 0.3, color: B.rgb, w: 5 });
      Au().play('click', 1); Au().play('charge', 0.5);
    }
  }
  /** an ability starting at full LOCK becomes an execution */
  function exec(f) {
    if ((f.sight || 0) < LOCK_MAX) return false;
    f.d.ex = true;
    f.sight = 0;
    const B = pal(f), J = f.pup.J;
    say(f.x, f.y - 190, 'EXECUTE', B.l, 40);
    FX.ring(J.head.x, J.head.y, { r0: 10, r1: 130, life: 0.3, color: B.rgb, w: 8 });
    FX.light(J.head.x, J.head.y, 220, B.rgb, 0.3, 1);
    f.m.flash(B.rgb, 0.18);
    Au().play('charge', 1); Au().play('clang', 0.6);
    return true;
  }
  /** a hit from an ability: an execution goes through guards and hits 30% harder */
  function H(f, h) {
    h.element = h.element || 'cobalt';
    if (f.d && f.d.ex) { h.dmg = Math.round(h.dmg * 1.3); h.unblockable = true; h.ex = true; }
    return h;
  }

  // ---------------- grabbing ----------------
  function grabbable(o, m) {
    return !o.noStag && m.phase === 'fight' && o.hp > 0 && o.inv <= 0 && o.state !== 'ko' && o.state !== 'ultVictim' && o.state !== 'strung' && o.state !== 'frozen' && o.state !== 'down';
  }
  function letGo(o) {
    if (!o) return;
    o.grav = 1;
    if (o.state === 'strung') { o.toFree(); o.inv = Math.max(o.inv, 0.1); }
  }
  /** a blow on a foe he's holding: lands through anything, and he keeps hold */
  function heldHit(f, o, dmg, opt) {
    const c = o.center();
    const res = o.takeHit(H(f, Object.assign({ dmg, kb: [0, 0], stun: 0.6, unblockable: true, force: true, clash: false, x: o.x }, opt || {})), f, c.x, c.y);
    if (res === 'hit' && (!opt || !opt.release) && o.hp > 0) { o.setState('strung', true); o.vx = o.vy = 0; }
    return res;
  }
  /** put one of the victim's joints at (x, y) (they follow over a few frames) */
  function pin(o, joint, x, y, dt, kk) {
    const j = o.pup.J[joint];
    if (!j) return;
    const a = Math.min(1, dt * (kk || 18));
    o.x += (x - j.x) * a;
    o.y = Math.min(0, o.y + (y - j.y) * a);
    o.vx = o.vy = 0;
    o.onGround = o.y >= -1;
  }
  function rotPose(base, rot) { SL.copyPose(TMP, base); TMP[10] = rot; return TMP; }

  // ---------------- what's drawn in the world ----------------
  /** the crosshair: four brackets closing in, a ring when it's locked */
  function reticle(ctx, x, y, k, B, t, a) {
    const R = 82 - 42 * k, full = k >= 1;
    ctx.save();
    ctx.globalAlpha = (a === undefined ? 1 : a) * Math.min(1, 0.25 + k);
    ctx.translate(x, y);
    ctx.lineCap = 'round';
    const rot = full ? t * 2.2 : t * 0.9 + (1 - k) * 2;
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? (full ? '#ffffff' : B.c) : 'rgba(' + B.rgb + ',0.3)';
      ctx.lineWidth = pass ? (full ? 2.6 : 2.2) : 7;
      for (let i = 0; i < 4; i++) {
        const a0 = rot + i * (TAU / 4);
        ctx.beginPath(); ctx.arc(0, 0, R, a0 - 0.32, a0 + 0.32); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(Math.cos(a0) * (R - 9), Math.sin(a0) * (R - 9)); ctx.lineTo(Math.cos(a0) * (R + 9), Math.sin(a0) * (R + 9)); ctx.stroke();
      }
    }
    if (full) {
      const pz = 1 + 0.08 * Math.sin(t * 14);
      ctx.strokeStyle = B.c; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, R * 0.55 * pz, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  /** a beam of cobalt light from (x0, y0) to (x1, y1) */
  function beam(ctx, x0, y0, x1, y1, w, B, t) {
    const j = 1 + 0.18 * Math.sin(t * 70) + 0.08 * Math.sin(t * 23);
    ctx.save();
    ctx.lineCap = 'round';
    const line = () => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
    ctx.strokeStyle = 'rgba(' + B.rgb + ',0.28)'; ctx.lineWidth = w * 2.6 * j; line();
    ctx.strokeStyle = 'rgba(' + B.rgb + ',0.9)'; ctx.lineWidth = w * j; line();
    ctx.strokeStyle = 'rgba(' + B.lrgb + ',1)'; ctx.lineWidth = w * 0.55 * j; line();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = w * 0.25; line();
    ctx.fillStyle = 'rgba(' + B.lrgb + ',0.6)';
    ctx.beginPath(); ctx.arc(x0, y0, w * 0.9 * j, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x1, y1, w * 1.4 * j, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** a ring of light (his halo), centred at x, y */
  function haloRing(ctx, x, y, rx, ry, B, t, a) {
    ctx.save();
    ctx.globalAlpha = a === undefined ? 1 : a;
    const w = Math.max(1.5, ry * 0.55);
    ctx.strokeStyle = 'rgba(' + B.rgb + ',0.3)'; ctx.lineWidth = w * 3.2;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = B.c; ctx.lineWidth = w * 1.4;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.75 + 0.25 * Math.sin(t * 5)).toFixed(2) + ')'; ctx.lineWidth = w * 0.5;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  /** the foe's head, torn off: their colour, ink outline, two crossed-out eyes */
  function looseHead(ctx, x, y, o, s, sq, cracks, rot) {
    const st = o.def.style || {}, col = (st.parts && st.parts.head) || (st.bodyless ? o.def.colors.main : st.color) || '#ffffff';
    const R = SKH * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.scale(1 + sq * 0.35, 1 - sq * 0.42);
    ctx.fillStyle = st.rim || INK; ctx.beginPath(); ctx.arc(0, 0, R + 1.6 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
    // the ragged neck, underneath
    ctx.fillStyle = 'rgb(' + BLOOD + ')';
    ctx.beginPath(); ctx.ellipse(0, R * 0.92, R * 0.42, R * 0.2, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round';
    for (const ex of [-3.5, 3.5]) {
      ctx.beginPath(); ctx.moveTo(ex * s - 1.6 * s, -2.6 * s); ctx.lineTo(ex * s + 1.6 * s, -0.4 * s);
      ctx.moveTo(ex * s + 1.6 * s, -2.6 * s); ctx.lineTo(ex * s - 1.6 * s, -0.4 * s); ctx.stroke();
    }
    if (cracks > 0) {
      ctx.globalAlpha = Math.min(1, cracks * 2);
      ctx.strokeStyle = 'rgb(' + BLOOD_D + ')'; ctx.lineWidth = 1.3 * s;
      ctx.beginPath();
      ctx.moveTo(-R * 0.8, -R * 0.4); ctx.lineTo(-R * 0.3, -R * 0.1); ctx.lineTo(-R * 0.45, R * 0.35); ctx.lineTo(0, R * 0.5);
      ctx.moveTo(R * 0.7, -R * 0.6); ctx.lineTo(R * 0.25, -R * 0.2); ctx.lineTo(R * 0.5, R * 0.2);
      ctx.stroke();
    }
    ctx.restore();
  }
  /** the face beaten down to the bone: a skull over their head (k: how far gone), blood first */
  function skull(ctx, J, k, s, a) {
    if (k <= 0.01 || a <= 0.01) return;
    ctx.save();
    ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
    const R = SKH * s;
    // blood on the face first
    ctx.globalAlpha = a * Math.min(1, k * 3);
    ctx.fillStyle = 'rgb(' + BLOOD + ')';
    for (const [x, y, r] of [[4, 2, 3.4], [6, -3, 2.6], [1, -5, 2.2], [7.5, 2.5, 1.8], [-2, 1, 2]]) { ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, TAU); ctx.fill(); }
    // then the bone shows through
    const b = U.clamp((k - 0.25) / 0.75, 0, 1);
    if (b > 0.01) {
      ctx.globalAlpha = a * b;
      ctx.lineJoin = 'round';
      ctx.fillStyle = BONE; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
      ctx.beginPath(); ctx.arc(0, 1 * s, R * 0.98, 0, TAU); ctx.fill(); ctx.stroke();
      // the jaw
      ctx.beginPath(); ctx.moveTo(-1 * s, -5 * s); ctx.lineTo(8.6 * s, -4.2 * s); ctx.lineTo(7.6 * s, -11 * s); ctx.lineTo(0, -11.4 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
      // sockets, nose, teeth
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(4.2 * s, 2.2 * s, 3.1 * s, 3.5 * s, 0.1, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-3 * s, 2.2 * s, 2.1 * s, 3.1 * s, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(7.2 * s, -0.8 * s); ctx.lineTo(5.6 * s, -3.6 * s); ctx.lineTo(8.4 * s, -3.6 * s); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 1 * s;
      ctx.beginPath(); ctx.moveTo(0.5 * s, -7.4 * s); ctx.lineTo(8.1 * s, -7.1 * s);
      for (let x = 1.6; x < 8.2; x += 1.6) { ctx.moveTo(x * s, -5.6 * s); ctx.lineTo(x * s, -9.2 * s); }
      ctx.stroke();
      // cracks, and a last smear of blood on the bone
      ctx.lineWidth = 0.9 * s;
      ctx.beginPath(); ctx.moveTo(-6 * s, 8 * s); ctx.lineTo(-3 * s, 5.5 * s); ctx.lineTo(-4 * s, 3 * s); ctx.moveTo(2 * s, 10 * s); ctx.lineTo(3.5 * s, 6.5 * s); ctx.stroke();
      ctx.globalAlpha = a * b * 0.7;
      ctx.fillStyle = 'rgb(' + BLOOD + ')';
      ctx.beginPath(); ctx.arc(6.5 * s, -6 * s, 2.2 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(-6 * s, -2 * s, 1.6 * s, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  /** random points along a body */
  function bodyPts(o, n) {
    const J = o.pup.J, S = [[J.neck, J.hip], [J.sh, J.eF], [J.eF, J.hF], [J.sh, J.eB], [J.eB, J.hB], [J.hip, J.kF], [J.kF, J.fF], [J.hip, J.kB], [J.kB, J.fB], null];
    const out = [];
    for (let i = 0; i < n; i++) {
      const s = S[(Math.random() * S.length) | 0];
      if (!s) { const a = Math.random() * TAU, r = Math.random() * 10 * J.s; out.push({ x: J.head.x + Math.cos(a) * r, y: J.head.y + Math.sin(a) * r }); continue; }
      const u = Math.random();
      out.push({ x: U.lerp(s[0].x, s[1].x, u), y: U.lerp(s[0].y, s[1].y, u) });
    }
    return out;
  }
  /** a one-off world drawing (owned by him, so a skin colours its effects) */
  class Prop {
    constructor(f, draw, update, layer) { this.kind = 'fx'; this.owner = f; this.layer = layer || 'front'; this.t = 0; this.dead = false; this.drawFn = draw; this.updateFn = update; }
    update(dt, m) { this.t += dt; if (this.updateFn) this.updateFn(this, dt, m); }
    draw(ctx, m) { this.drawFn(ctx, this, m); }
  }
  /** the crosshair over the foe, and their glow while they're irradiated */
  class Sight {
    constructor(f) { this.f = f; this.owner = f; this.kind = 'fx'; this.layer = 'front'; this.dead = false; this.t = 0; this.k = 0; }
    update(dt, m) {
      this.t += dt;
      const f = this.f;
      if (m.fighters.indexOf(f) < 0) { this.dead = true; return; }
      this.k = U.damp(this.k, (f.sight || 0) / LOCK_MAX, 10, dt);
    }
    draw(ctx, m) {
      const f = this.f, o = f.opp, B = pal(f);
      if (!o || o.hp <= 0 || m.kill || m.phase === 'result') return;
      if (o.bRad > 0) SL.drawSil(ctx, o.pup.J, B.c, (o.def.style.width || 6) + 5, Math.min(1, o.bRad) * (0.22 + 0.08 * Math.sin(this.t * 9)), false);
      if (this.k < 0.03 || f.hp <= 0) return;
      const c = o.center();
      reticle(ctx, c.x, c.y - 6, this.k >= 0.995 ? 1 : this.k, B, this.t, 0.9);
    }
  }
  /** blue cobalt crystals bursting up out of the floor in a row */
  class Crystals {
    constructor(f, x0, dir, n, ex) {
      this.f = f; this.owner = f; this.kind = 'fx'; this.layer = 'front'; this.dead = false;
      this.x0 = x0; this.dir = dir; this.n = n; this.ex = ex; this.t = 0; this.spikes = [];
    }
    update(dt, m) {
      this.t += dt;
      const f = this.f, B = pal(f);
      while (this.spikes.length < this.n && this.t >= this.spikes.length * 0.085) {
        const i = this.spikes.length, last = i === this.n - 1;
        const x = this.x0 + this.dir * i * 70, h = 64 + i * 14 + (last && this.ex ? 40 : 0);
        this.spikes.push({ x, h, t: 0, seed: Math.random() * 10 });
        const hb = { owner: f, x, y: -h / 2, hw: 30, hh: h / 2, life: 0.08, dmg: last ? (this.ex ? 18 : 14) : 8, kb: last ? [180, -760] : [120, -420], stun: 0.45, element: 'cobalt', clash: false, kbDir: this.dir, noCombo: !last, launch: last, heavy: last };
        if (this.ex) hb.unblockable = true;
        m.addHitbox(hb);
        FX.dust(x, 0, 5);
        FX.decal(x, 0, 40, 'crack', 4);
        cobaltBurst(x, -10, 4, 0.4, B);
        m.cam.shake(4 + i);
        Au().play('shatter', 0.45);
      }
      for (const s of this.spikes) s.t += dt;
      if (this.spikes.length === this.n && this.spikes.every((s) => s.t > 0.62)) {
        for (const s of this.spikes) cobaltBurst(s.x, -s.h * 0.5, 5, 0.3, B);
        this.dead = true;
      }
    }
    draw(ctx) {
      const B = pal(this.f);
      for (const s of this.spikes) {
        const g = U.ease.outBack(Math.min(1, s.t / 0.08)), fade = s.t > 0.5 ? Math.max(0, 1 - (s.t - 0.5) / 0.12) : 1;
        if (fade <= 0) continue;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(s.x, 0);
        ctx.lineJoin = 'round';
        const spike = (dx, w, h, lean) => {
          ctx.beginPath(); ctx.moveTo(dx - w, 2); ctx.lineTo(dx + lean - w * 0.25, -h * g); ctx.lineTo(dx + lean + w * 0.25, -h * g * 0.96); ctx.lineTo(dx + w, 2); ctx.closePath();
          const gr = ctx.createLinearGradient(0, 0, 0, -h);
          gr.addColorStop(0, B.d); gr.addColorStop(0.5, B.c); gr.addColorStop(1, B.l);
          ctx.fillStyle = gr; ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(dx - w * 0.3, -4); ctx.lineTo(dx + lean - w * 0.1, -h * g * 0.85); ctx.stroke();
        };
        spike(-18, 10, s.h * 0.55, -10);
        spike(16, 9, s.h * 0.45, 8);
        spike(0, 15, s.h, this.dir * 6);
        ctx.restore();
      }
    }
  }

  // ---------------- icons ----------------
  const ICONS = {
    magnet(ctx, s) {
      ctx.lineWidth = 0.14 * s; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.arc(0, -0.02 * s, 0.24 * s, Math.PI, 0, true); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.24 * s, -0.02 * s); ctx.lineTo(-0.24 * s, -0.3 * s); ctx.moveTo(0.24 * s, -0.02 * s); ctx.lineTo(0.24 * s, -0.3 * s); ctx.stroke();
      ctx.lineWidth = 0.05 * s;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, -0.42 * s, (0.06 + i * 0.07) * s, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
    },
    breaker(ctx, s) {
      ctx.beginPath(); ctx.arc(0, -0.12 * s, 0.2 * s, 0, TAU); ctx.fill();
      ctx.fillRect(-0.16 * s, -0.12 * s, 0.32 * s, 0.2 * s);
      ctx.lineWidth = 0.05 * s;
      ctx.beginPath(); ctx.moveTo(-0.38 * s, 0.34 * s); ctx.lineTo(-0.15 * s, 0.22 * s); ctx.lineTo(0, 0.36 * s); ctx.lineTo(0.18 * s, 0.22 * s); ctx.lineTo(0.38 * s, 0.34 * s); ctx.stroke();
      for (const x of [-0.3, 0.3]) { ctx.beginPath(); ctx.moveTo(x * s - 0.05 * s, 0.2 * s); ctx.lineTo(x * s, 0.0); ctx.lineTo(x * s + 0.05 * s, 0.2 * s); ctx.closePath(); ctx.fill(); }
    },
    claw(ctx, s) {
      ctx.lineWidth = 0.07 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0.12 * s, 0.14 * s, 0, TAU); ctx.fill();
      for (let i = 0; i < 4; i++) {
        const x = (-0.21 + i * 0.14) * s;
        ctx.beginPath(); ctx.moveTo(x, 0.05 * s); ctx.quadraticCurveTo(x - 0.02 * s, -0.25 * s, x + 0.08 * s, -0.36 * s); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(0.16 * s, 0.14 * s); ctx.quadraticCurveTo(0.36 * s, 0.05 * s, 0.34 * s, -0.12 * s); ctx.stroke();
    },
    nova(ctx, s) {
      ctx.beginPath(); ctx.arc(0, 0, 0.13 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.arc(0, 0, 0.25 * s, 0, TAU); ctx.stroke();
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.32 * s, Math.sin(a) * 0.32 * s); ctx.lineTo(Math.cos(a) * 0.42 * s, Math.sin(a) * 0.42 * s); ctx.stroke(); }
    },
    rush(ctx, s) {
      for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.4 + i * 0.3; ctx.beginPath(); ctx.arc((-0.24 + i * 0.2) * s, (i % 2 ? -0.1 : 0.1) * s, 0.14 * s, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      ctx.lineWidth = 0.05 * s;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-0.42 * s, (-0.2 + i * 0.2) * s); ctx.lineTo(-0.3 * s, (-0.2 + i * 0.2) * s); ctx.stroke(); }
    },
    sight(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.arc(0, 0.06 * s, 0.24 * s, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -0.26 * s); ctx.lineTo(0, -0.08 * s); ctx.moveTo(0, 0.2 * s); ctx.lineTo(0, 0.38 * s);
      ctx.moveTo(-0.32 * s, 0.06 * s); ctx.lineTo(-0.14 * s, 0.06 * s); ctx.moveTo(0.14 * s, 0.06 * s); ctx.lineTo(0.32 * s, 0.06 * s); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -0.36 * s, 0.22 * s, 0.06 * s, 0, 0, TAU); ctx.stroke();
    },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'lodestone', name: 'Lodestone', cd: 4.5,
      desc: 'Cobalt is a magnet, and so is he. He throws out an open hand and the foe is yanked across the floor (or out of the air) straight onto his fist. EXECUTE: the fist turns into an uppercut that launches them.',
      icon: ICONS.magnet,
      ai: { range: [150, 520], w: 1.3 },
      start(f) { f.vx = 0; exec(f); Au().play('charge', 0.5); },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d, B = pal(f), J = f.pup.J;
        if (!d.held) {
          if (t < 0.2) {
            f.face(); f.pose(K.reach, 24);
            if (Math.random() < dt * 30) {
              const a = U.rand(-0.6, 0.6) + (f.facing > 0 ? 0 : Math.PI), r = U.rand(30, 70);
              FX.add({ type: 'glow', x: J.hF.x + Math.cos(a) * r, y: J.hF.y + Math.sin(a) * r, vx: -Math.cos(a) * 200, vy: -Math.sin(a) * 200, life: 0.25, size: 14, size1: 2, color: B.rgb });
            }
            return false;
          }
          if (!d.tried) {
            d.tried = true;
            const dx = (o.x - f.x) * f.facing;
            if (dx > -20) SL.Steady.shrug(f, o, m, 24, 620, 320);
            if (grabbable(o, m) && dx > -20 && dx < 600 && Math.abs(o.y - f.y) < 320) {
              d.held = true; d.ht = t; d.sx = o.x; d.sy = o.y;
              o.interrupt(); o.setState('strung', true); o.vx = o.vy = 0; o.grav = 0; o.facing = -f.facing;
              say(o.x, o.y - 170, 'COME HERE.', B.l, 26);
              Au().play('zap', 0.9); Au().play('whoosh', 0.9);
            } else {
              FX.ring(J.hF.x + f.facing * 40, J.hF.y, { r0: 10, r1: 70, life: 0.22, color: B.rgb, w: 3, flat: 0.5 });
            }
          }
          if (!d.held) { f.pose(K.idle, 10); return t >= 0.5; }
        }
        const h = t - d.ht;
        if (!d.hit && o.state !== 'strung') { d.held = false; return true; }
        if (h < 0.2) {
          const u = U.ease.in2(h / 0.2);
          o.x = U.lerp(d.sx, f.x + f.facing * 64, u);
          o.y = U.lerp(d.sy, 0, u) - Math.sin(u * Math.PI) * 24;
          o.vx = o.vy = 0; o.onGround = o.y >= -1;
          o.pup.set(PO.launched, 30);
          f.pose(K.cock, 30);
          if (Math.random() < 0.7) { const c = o.center(); FX.arc(J.hF.x, J.hF.y, c.x, c.y, { life: 0.06, w: 2.5, color: B.lrgb, jag: 0.25 }); }
          return false;
        }
        if (!d.hit) {
          d.hit = true;
          letGo(o); o.y = 0; o.onGround = true;
          const c = o.center();
          f.pup.snap(d.ex ? K.upper : K.cross);
          o.takeHit(H(f, { dmg: 30, kb: d.ex ? [300, -920] : [560, -240], stun: 0.6, heavy: true, launch: !!d.ex, x: f.x, clash: false, force: true }), f, c.x, c.y);
          knuckle(f, d.ex ? 'hF' : 'hB', 2);
          m.cam.shake(10); m.hitstop = Math.max(m.hitstop, 0.08);
          Au().play('heavy', 1);
        }
        f.pose(d.ex ? K.upper : K.cross, 30);
        return h >= 0.5;
      },
      cancel(f) { letGo(f.opp); },
    },
    {
      id: 'breaker', name: 'Cobalt Breaker', cd: 5.5,
      desc: 'He raises both fists (light hits won\'t stop him) and brings them down like a hammer: it crushes guards, and a row of cobalt crystals bursts up out of the floor in front of him, the last one launching. EXECUTE: five crystals, and they go through guards.',
      icon: ICONS.breaker,
      ai: { gb: true, range: [0, 240], w: 1.2 },
      start(f) { f.vx = 0; exec(f); f.armor = 1; Au().play('charge', 0.6); },
      update(f, t, dt, m) {
        const d = f.d, B = pal(f), J = f.pup.J;
        if (t < 0.32) {
          f.face(); f.pose(K.smashW, 18);
          if (Math.random() < dt * 40) {
            const a = Math.random() * TAU, r = U.rand(30, 60), hx = (J.hF.x + J.hB.x) / 2, hy = (J.hF.y + J.hB.y) / 2;
            FX.add({ type: 'glow', x: hx + Math.cos(a) * r, y: hy + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, life: 0.25, size: 14, size1: 2, color: B.rgb });
          }
          if (Math.random() < dt * 12) crackle((J.hF.x + J.hB.x) / 2, (J.hF.y + J.hB.y) / 2, 16, B, 1);
          return false;
        }
        if (f.at(0.32)) {
          f.armor = 0;
          f.vx = f.facing * 240;
          f.hitbox(H(f, { ox: 66, oy: -46, hw: 66, hh: 70, life: 0.08, dmg: 32, kb: [360, -460], stun: 0.6, heavy: true, guardBreak: true, clash: false }));
          const gx = f.x + f.facing * 74;
          FX.decal(gx, 0, 120, 'crack', 6);
          FX.dust(gx, 0, 14);
          cobaltBurst(gx, -6, 8, 1, B);
          m.cam.shake(14);
          Au().play('heavy', 1.1); Au().play('quake', 0.6);
          m.addEnt(new Crystals(f, f.x + f.facing * 130, f.facing, d.ex ? 5 : 3, !!d.ex));
        }
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(K.smash, 40);
        return t >= 0.78;
      },
      cancel(f) { f.armor = 0; },
    },
    {
      id: 'rend', name: 'Rend', cd: 6.5,
      desc: 'A lunging grab that goes through any guard. He lifts the foe off the floor by the throat, squeezes, then slams them into the ground and kicks them away. EXECUTE: he picks them back up and slams them down again on the other side of him.',
      icon: ICONS.claw,
      ai: { gb: true, range: [0, 170], w: 1.15 },
      start(f) { f.vx = 0; exec(f); },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d, B = pal(f), J = f.pup.J;
        if (!d.held) {
          if (t < 0.1) { f.face(); f.pose(K.crouch, 26); return false; }
          if (t < 0.36) {
            f.pose(K.claw, 30);
            f.vx = f.facing * 820;
            f.ghost(0.05);
            SL.Steady.shrug(f, o, m, 50, 80, 120);
            if (grabbable(o, m) && Math.abs(o.x - f.x) < 80 && Math.abs(o.y - f.y) < 120) {
              d.held = true; d.ht = t;
              o.interrupt(); o.setState('strung', true); o.vx = o.vy = 0; o.grav = 0; o.facing = -f.facing;
              f.vx = 0;
              say(o.x, o.y - 170, 'GOT YOU.', B.l, 26);
              Au().play('thunk', 1); Au().play('crunch', 0.5);
            }
            return false;
          }
          f.vx = U.damp(f.vx, 0, 7, dt);
          f.pose(K.idle, 10);
          return t >= 0.72;
        }
        const h = t - d.ht;
        if (!d.thrown && o.state !== 'strung') return true;
        f.vx = 0;
        const slams = d.ex ? 2 : 1, s0 = 0.5, per = 0.42, end = s0 + slams * per;
        // up by the throat, and squeezed
        if (h < s0) {
          f.pose(K.choke, 22);
          pin(o, 'neck', J.hF.x, J.hF.y + 3, dt, 24);
          o.pup.set(Math.floor(h * 9) % 2 ? DANGLE2 : DANGLE, 30);
          for (const tt of [0.18, 0.36]) if (h - dt < tt && h >= tt) {
            heldHit(f, o, 8, { stun: 0.6, noCombo: true });
            crackle(J.hF.x, J.hF.y, 14, B, 3);
            m.cam.shake(4);
            Au().play('crunch', 0.6);
          }
          return false;
        }
        // the slams
        if (h < end) {
          const i = Math.floor((h - s0) / per), u = ((h - s0) - i * per) / per;
          if (d.si !== i) {
            d.si = i; d.px = o.x; d.py = o.y; d.slammed = false;
            // the second one goes over his head, onto the floor behind him
            if (i > 0) f.facing = -f.facing;
          }
          if (u < 0.45) {
            const a = U.ease.inOut(u / 0.45);
            o.x = U.lerp(d.px, f.x + f.facing * 58, a);
            o.y = U.lerp(d.py, -190, a);
            o.pup.set(rotPose(PO.launched, -f.facing * a * 1.6), 26);
            f.pose(K.liftUp, 26);
          } else if (u < 0.6) {
            const b = U.ease.in2((u - 0.45) / 0.15);
            o.x = f.x + f.facing * 62;
            o.y = U.lerp(-190, 0, b);
            o.pup.set(rotPose(PO.launched, -f.facing * 1.6), 30);
            f.pose(K.slamDown, 40);
          } else {
            if (!d.slammed) {
              d.slammed = true;
              o.y = 0;
              heldHit(f, o, i ? 18 : 24, { stun: 0.7, heavy: true });
              FX.decal(o.x, 0, 110, 'crack', 6);
              FX.dust(o.x, 0, 16);
              cobaltBurst(o.x, -8, 8, 1, B);
              m.cam.shake(16); m.hitstop = Math.max(m.hitstop, 0.07);
              Au().play('heavy', 1.2); Au().play('quake', 0.7);
            }
            o.pup.set(PO.down, 30);
            f.pose(K.slamDown, 30);
          }
          o.vx = o.vy = 0; o.onGround = o.y >= -1;
          return false;
        }
        // and kicked away
        if (!d.thrown) {
          d.thrown = true;
          letGo(o);
          const c = o.center();
          o.takeHit(H(f, { dmg: 14, kb: [520, -520], launch: true, stun: 0.4, x: f.x, clash: false, force: true, unblockable: true }), f, c.x, c.y);
          Au().play('punch', 1);
        }
        f.pose(K.kick, 30);
        return h >= end + 0.32;
      },
      cancel(f) { letGo(f.opp); },
    },
    {
      id: 'cherenkov', name: 'Cherenkov', cd: 8,
      desc: 'Blue light floods out of him in a ring that hits all round him and knocks the foe away, and leaves them IRRADIATED for 5s: they glow, take 15% more damage from him and fill his LOCK twice as fast. Once it starts, nothing knocks him out of it. EXECUTE: a second, bigger ring.',
      icon: ICONS.nova,
      ai: { range: [0, 190], w: 1.0 },
      start(f) { f.vx = 0; exec(f); f.armor = 1; Au().play('charge', 0.8); },
      update(f, t, dt, m) {
        const d = f.d, B = pal(f);
        if (t < 0.24) {
          f.pose(K.crouch, 20);
          if (Math.random() < dt * 50) {
            const a = Math.random() * TAU, r = U.rand(80, 140);
            FX.add({ type: 'glow', x: f.x + Math.cos(a) * r, y: f.y - 60 + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, life: 0.24, size: 16, size1: 3, color: B.rgb });
          }
          return false;
        }
        const pulse = (n, R) => {
          const cx = f.x, cy = f.y - 60;
          m.addHitbox(H(f, { owner: f, x: cx, y: cy, hw: R, hh: R * 0.75, life: 0.08, dmg: n ? 18 : 24, kb: [560, -300], stun: 0.5, heavy: true, guardBreak: true, clash: false, rad: true }));
          FX.ring(cx, cy, { r0: 20, r1: R * 1.35, life: 0.38, color: B.rgb, w: 16 });
          FX.ring(cx, cy, { r0: 10, r1: R, life: 0.26, color: '255,255,255', w: 5 });
          FX.light(cx, cy, R * 2.4, B.rgb, 0.35, 1);
          for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; FX.add({ type: 'spark', x: cx, y: cy, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, drag: 5, life: 0.3, size: 5, color: B.lrgb }); }
          m.flash(B.rgb, 0.22);
          m.cam.shake(12);
          Au().play('boom', 0.8); Au().play('zap', 1);
        };
        if (f.at(0.24)) pulse(0, 150);
        if (d.ex && f.at(0.5)) pulse(1, 240);
        if (t > 0.42) f.armor = 0;
        f.pose(K.nova, 30);
        return t >= (d.ex ? 0.8 : 0.62);
      },
      cancel(f) { f.armor = 0; },
    },
    {
      id: 'rush', name: 'Cobalt Rush', cd: 7,
      desc: 'He walks into the foe throwing cobalt-plated fists too fast to count, then ends it with a hammer of an uppercut that launches. EXECUTE: twice as many blows, and none of it can be guarded.',
      icon: ICONS.rush,
      ai: { range: [0, 170], w: 1.2 },
      start(f) { exec(f); f.d.n = 0; Au().play('whoosh', 0.8); },
      update(f, t, dt, m) {
        const d = f.d, B = pal(f), N = d.ex ? 12 : 7, step = 0.06, t0 = 0.08, tf = t0 + N * step;
        if (t < tf) {
          f.vx = f.facing * 140;
          if (t >= t0 + d.n * step && d.n < N) {
            d.n++;
            const odd = d.n % 2;
            f.pup.snap(odd ? K.jab : K.cross);
            f.hitbox(H(f, { ox: 58, oy: -80 + U.rand(-14, 14), hw: 46, hh: 34, life: 0.05, dmg: 5, kb: [90, -20], stun: 0.35, noCombo: true, clash: false }));
            const J = f.pup.J, hx = (odd ? J.hF : J.hB);
            FX.add({ type: 'glow', x: hx.x + f.facing * 10, y: hx.y, life: 0.12, size: 34, size1: 6, color: B.rgb });
            FX.add({ type: 'line', x: hx.x - f.facing * 30, y: hx.y, rot: f.facing > 0 ? 0 : Math.PI, len: 40, life: 0.1, size: 3, color: B.lrgb });
            Au().play('punch', 0.5);
          }
          f.pose(d.n % 2 ? K.jab : K.cross, 70);
          return false;
        }
        if (t < tf + 0.12) { f.vx = 0; f.pose(K.upperW, 30); return false; }
        if (!d.fin) {
          d.fin = true;
          f.hitbox(H(f, { ox: 46, oy: -92, hw: 52, hh: 66, life: 0.08, dmg: 28, kb: [240, -920], launch: true, heavy: true, stun: 0.5, clash: false }));
          knuckle(f, 'hF', 2);
          FX.dust(f.x, 0, 8);
          m.cam.shake(10);
          Au().play('heavy', 1);
        }
        f.pup.trailOn = t < tf + 0.3 ? 'handF' : null;
        f.pose(K.upper, 40);
        return t >= tf + 0.46;
      },
      cancel(f) { f.pup.trailOn = null; },
    },
  ];

  // ---------------- ultimate: Cobalt Judgement ----------------
  const ultimate = {
    name: 'Cobalt Judgement',
    kanji: '蒼滅',
    desc: 'His halo lifts off and swells into a giant ring over the foe. He beats them senseless while a crosshair closes on them, holds them up by the throat, and as it LOCKS, a pillar of light comes down out of the halo and a beam from his face burns through them.',
    icon: ICONS.sight,
    start(c, m) {
      const f = c.f, o = c.o, B = pal(f);
      c.d = { n: 0, last: 0, ret: 0, beam: 0, hu: 0, dir: U.sign(o.x - f.x) || f.facing };
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      m.gradeT.dark = 0.55;
      m.grade.tint = '120,160,255'; m.gradeT.tintA = 0.25;
      const d = c.d;
      m.addEnt(new Prop(f, (ctx, p) => {
        const J = f.pup.J;
        // the halo, lifting off his head and swelling over the foe
        if (d.hu > 0.01) {
          const hx = U.lerp(J.head.x, d.rx || o.x, d.hu), hy = U.lerp(J.head.y - 18, -330, d.hu);
          haloRing(ctx, hx, hy, U.lerp(12, 120, d.hu), U.lerp(3.5, 26, d.hu), B, p.t, 1);
        }
        if (d.ret > 0.01) { const cc = o.center(); reticle(ctx, cc.x, cc.y, Math.min(1, d.ret), B, p.t, 1); }
        if (d.beam > 0.01) {
          const cc = o.center(), w = 70 * d.beam;
          ctx.save();
          const g = ctx.createLinearGradient(cc.x - w, 0, cc.x + w, 0);
          g.addColorStop(0, 'rgba(' + B.rgb + ',0)'); g.addColorStop(0.3, 'rgba(' + B.rgb + ',0.75)'); g.addColorStop(0.5, 'rgba(255,255,255,0.95)'); g.addColorStop(0.7, 'rgba(' + B.rgb + ',0.75)'); g.addColorStop(1, 'rgba(' + B.rgb + ',0)');
          ctx.fillStyle = g;
          ctx.fillRect(cc.x - w, -1200, w * 2, 1200);
          ctx.restore();
          beam(ctx, J.head.x + f.facing * 4, J.head.y, cc.x, cc.y, 16 * d.beam, B, p.t);
        }
      }, (p) => { if (m.cine !== c) { p.dead = true; f.pup._haloUp = false; } else f.pup._haloUp = d.hu > 0.02; }));
      Au().play('charge', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, B = pal(f), D = d.dir;
      f.facing = D; o.facing = -D;
      // the halo goes up; he walks in
      if (t < 0.55) {
        d.hu = U.ease.inOut(t / 0.55);
        d.rx = o.x;
        f.pose(K.cutin, 12);
        o.y = U.damp(o.y, 0, 8, dt);
        o.pup.set(PO.hurt, 10);
        if (t > 0.3) { f.x = U.damp(f.x, o.x - D * 70, 12, dt); f.ghost(0.1); }
        m.focus = { x: (f.x + o.x) / 2, y: -150, z: 1.1, k: 5 };
        return false;
      }
      d.hu = 1;
      // the beating, while the crosshair closes
      if (t < 2.3) {
        d.ret = (t - 0.55) / 1.75;
        o.y = U.damp(o.y, 0, 10, dt);
        f.x = U.damp(f.x, o.x - D * 66, 14, dt);
        if (t - d.last >= 0.15) {
          d.last = t; d.n++;
          const P2 = [K.jab, K.cross, K.hook, K.upper, K.cross, K.jab];
          f.pup.snap(P2[d.n % P2.length]);
          m.ultHit(c, 8, { stop: 0.04, shake: 8, sfx: d.n % 3 ? 'punch' : 'heavy' });
          const cc = o.center();
          cobaltBurst(cc.x + U.rand(-12, 12), cc.y + U.rand(-30, 20), 4, 0.5, B);
          o.pup.set(d.n % 2 ? PO.hurt : PO.hurt2, 40);
          o.x += D * 6;
        }
        m.focus = { x: (f.x + o.x) / 2, y: -110, z: 1.4, k: 6 };
        return false;
      }
      // up by the throat
      if (t < 2.9) {
        d.ret = 1;
        f.pose(K.choke, 20);
        const J = f.pup.J;
        pin(o, 'neck', J.hF.x, J.hF.y + 3, dt, 20);
        o.pup.set(Math.floor(t * 9) % 2 ? DANGLE2 : DANGLE, 30);
        if (Math.random() < dt * 20) crackle(J.hF.x, J.hF.y, 14, B, 1);
        if (t - dt < 2.75 && t >= 2.75) { say(o.x, o.y - 220, 'LOCKED.', B.l, 34); Au().play('click', 1); m.flash('255,255,255', 0.3); }
        m.focus = { x: (f.x + o.x) / 2, y: -140, z: 1.5, k: 5 };
        return false;
      }
      // judgement: he steps back and the light comes down
      if (t < 4.1) {
        if (!d.lit) { d.lit = true; f.x -= D * 60; f.ghost(0.2); Au().play('laser', 1.2); Au().play('boom', 0.8); m.flash(B.rgb, 0.5); }
        d.beam = Math.min(1, (t - 2.9) / 0.12);
        f.pose(K.beam, 20);
        o.y = U.damp(o.y, -40, 6, dt);
        o.pup.set(Math.floor(t * 14) % 2 ? PO.hurt2 : DANGLE2, 40);
        if (t - d.last >= 0.2) { d.last = t; m.ultHit(c, 9, { stop: 0.02, shake: 10, sfx: 'zap' }); Au().play('laser', 0.6); }
        if (Math.random() < dt * 40) {
          const cc = o.center();
          FX.add({ type: 'glow', x: cc.x + U.rand(-30, 30), y: cc.y + U.rand(-60, 50), vx: U.rand(-80, 80), vy: U.rand(-300, -120), life: 0.5, size: 22, size1: 3, color: B.lrgb });
        }
        m.focus = { x: (f.x + o.x) / 2, y: -180, z: 1.0, k: 4 };
        return false;
      }
      if (!d.go) {
        d.go = true; d.goT = t;
        d.beam = 0; d.hu = 0; d.ret = 0;
        const cc = o.center();
        cobaltBurst(cc.x, cc.y, 16, 1.5, B);
        FX.ring(cc.x, cc.y, { r0: 20, r1: 320, life: 0.5, color: B.rgb, w: 18 });
        m.flash('255,255,255', 0.8);
        m.impact(cc.x, cc.y, 0.16);
        m.gradeT.dark = 0; m.gradeT.tintA = 0;
        Au().play('boom', 1.2); Au().play('heavy', 1);
        m.ultFinish(c, 110, D * 900, -760);
      }
      f.pose(t - d.goT < 0.6 ? K.beam : K.idle, 8);
      m.focus = { x: (f.x + o.x) / 2, y: -120, z: 0.9, k: 3 };
      return t > d.goT + 1.0;
    },
  };

  // ---------------- basic combo: jab, cross, hook, cobalt uppercut ----------------
  const combo = [
    { dur: 0.24, cancel: 0.11, lunge: 80, keys: [[0, K.idle], [0.06, K.jab, U.ease.out], [0.24, K.idle]], hits: [{ t: 0.05, life: 0.05, ox: 58, oy: -84, hw: 42, hh: 30, dmg: 15, kb: [120, -20], stun: 0.32 }], trail: 'handF', trailT: [0.02, 0.1], fx(f) { if (f.at(0.05)) knuckle(f, 'hF'); } },
    { dur: 0.27, cancel: 0.12, lunge: 80, keys: [[0, K.jab], [0.07, K.cross, U.ease.out], [0.27, K.idle]], hits: [{ t: 0.06, life: 0.05, ox: 62, oy: -84, hw: 44, hh: 32, dmg: 18, kb: [150, -30], stun: 0.34 }], trail: 'handB', trailT: [0.03, 0.11], fx(f) { if (f.at(0.06)) knuckle(f, 'hB'); } },
    { dur: 0.34, cancel: 0.16, lunge: 70, keys: [[0, K.hookW], [0.1, K.hook, U.ease.out], [0.34, K.idle]], hits: [{ t: 0.09, life: 0.06, ox: 60, oy: -80, hw: 52, hh: 38, dmg: 21, kb: [200, -60], stun: 0.36 }], trail: 'handF', trailT: [0.04, 0.14], fx(f) { if (f.at(0.09)) knuckle(f, 'hF', 1); } },
    {
      dur: 0.56, cancel: 0.36, lunge: 60, keys: [[0, K.upperW], [0.13, K.upper, U.ease.out], [0.56, K.idle]],
      hits: [{ t: 0.13, life: 0.07, ox: 50, oy: -96, hw: 52, hh: 62, dmg: 28, kb: [260, -860], launch: true, heavy: true }],
      trail: 'handF', trailT: [0.06, 0.2],
      fx(f) { if (f.at(0.13)) { knuckle(f, 'hF', 2); FX.dust(f.x, 0, 6); f.m.cam.shake(6); Au().play('heavy', 0.7); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.28, grav: 0.55,
    keys: [[0, K.airW], [0.09, K.airHam, U.ease.out], [0.42, K.air]],
    hits: [{ t: 0.09, life: 0.12, ox: 44, oy: -30, hw: 52, hh: 50, dmg: 18, kb: [180, 620], stun: 0.4, heavy: true }],
    fx(f, t) { f.pup.trailOn = t > 0.05 && t < 0.2 ? 'handF' : null; if (f.at(0.09)) knuckle(f, 'hF', 1); },
  };

  // ---------------- CPU game plan: get close, stay close, cash in the LOCK ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    if ((f.sight || 0) >= LOCK_MAX) {
      if (dist < 150 && ai.ok(2) && r < 0.5) { ai.press('ab', 2); return true; }
      if (dist < 160 && ai.ok(4) && r < 0.6) { ai.press('ab', 4); return true; }
      if (dist > 170 && dist < 520 && ai.ok(0) && r < 0.6) { ai.press('ab', 0); return true; }
    }
    // a guard: grab it, or break it
    if (guarding && dist < 150 && (ai.ok(2) || ai.ok(1)) && r < 0.6) { ai.press('ab', ai.ok(2) ? 2 : 1); return true; }
    // crowded: flood the space with light
    if ((o.state === 'attack' || o.state === 'ability') && dist < 140 && ai.ok(3) && r < 0.3) { ai.press('ab', 3); return true; }
    // out of reach: drag them in
    if (dist > 200 && dist < 520 && ai.ok(0) && r < 0.35) { ai.press('ab', 0); return true; }
    if (dist > 110 && dist < 420 && f.dashCd <= 0 && !c.threat && r < 0.3) { ai.mx = c.dir; ai.moveT = 0.2; ai.press('dash'); ai.punishT = 0.35; return true; }
    return false;
  }

  // ---------------- his look: the crosshair face, the halo, the cobalt fists ----------------
  function face(ctx, J, B, t, k, alpha) {
    const s = J.s;
    ctx.save();
    ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
    ctx.globalAlpha = alpha;
    const R = SKH * s, cx = 2.6 * s, cy = 0.6 * s, r = 5.4 * s, pz = 1 + 0.05 * Math.sin(t * 6) + 0.12 * k;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.98, 0, TAU); ctx.clip();
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? B.face : 'rgba(' + (B.faceRGB || B.rgb) + ',0.35)';
      ctx.lineWidth = pass ? 1.3 * s : 3.4 * s;
      ctx.beginPath(); ctx.arc(cx, cy, r * pz, 0, TAU); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - r * 2, cy); ctx.lineTo(cx - r * 0.45, cy); ctx.moveTo(cx + r * 0.45, cy); ctx.lineTo(cx + r * 2, cy);
      ctx.moveTo(cx, cy - r * 2); ctx.lineTo(cx, cy - r * 0.45); ctx.moveTo(cx, cy + r * 0.45); ctx.lineTo(cx, cy + r * 2);
      ctx.stroke();
    }
    ctx.fillStyle = k >= 1 ? '#ffffff' : B.faceDot || B.l;
    ctx.beginPath(); ctx.arc(cx, cy, (1.1 + 0.6 * k) * s, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** the skin's red circle: a ring of red light burning behind his head */
  function redRing(ctx, J, B, t, alpha) {
    const s = J.s, x = J.head.x - J.fw.x * 2.5 * s + J.up.x * 1.5 * s, y = J.head.y - J.fw.y * 2.5 * s + J.up.y * 1.5 * s;
    const R = 17 * s, rgb = B.ringRGB || '255,42,58', pz = 1 + 0.03 * Math.sin(t * 3);
    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(x, y, R * 0.6, x, y, R * 1.9);
    g.addColorStop(0, 'rgba(' + rgb + ',0.35)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 1.9, 0, TAU); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.arc(x, y, R * pz, 0, TAU); ctx.stroke();
    ctx.strokeStyle = B.ring; ctx.lineWidth = 3.6 * s;
    ctx.beginPath(); ctx.arc(x, y, R * pz, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,220,0.85)'; ctx.lineWidth = 1 * s;
    ctx.beginPath(); ctx.arc(x, y, R * pz, 0, TAU); ctx.stroke();
    // four notches turning slowly round it, and a thin inner ring
    ctx.strokeStyle = B.ring; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = t * 0.8 + i * (TAU / 4);
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (R + 3 * s), y + Math.sin(a) * (R + 3 * s)); ctx.lineTo(x + Math.cos(a) * (R + 8 * s), y + Math.sin(a) * (R + 8 * s)); ctx.stroke();
    }
    ctx.globalAlpha = alpha * 0.55; ctx.lineWidth = 0.9 * s;
    ctx.beginPath(); ctx.arc(x, y, R * 0.78, -t * 1.3, -t * 1.3 + TAU * 0.8); ctx.stroke();
    ctx.restore();
  }
  const decor = {
    back(ctx, pup, J, alpha) {
      const B = pal(pup);
      if (B.ring) redRing(ctx, J, B, T(pup), alpha);
    },
    hair(ctx, pup, J, alpha) {
      if (pup.flash > 0) return;
      const B = pal(pup), t = T(pup), k = pup._lockK || 0;
      face(ctx, J, B, t, k, alpha);
      if (B.halo && !pup._haloUp) {
        const s = J.s, bob = Math.sin(t * 2.2) * 1.2 * s;
        const x = J.head.x + J.up.x * (17 * s + bob) - J.fw.x * 1 * s, y = J.head.y + J.up.y * (17 * s + bob) - J.fw.y * 1 * s;
        haloRing(ctx, x, y, 10.5 * s * (1 + 0.15 * k), 2.9 * s, B, t, alpha);
      }
    },
    front(ctx, pup, J, alpha) {
      // cobalt knuckles: both fists glow
      const B = pal(pup), t = T(pup), s = J.s, k = pup._lockK || 0;
      ctx.save();
      ctx.globalAlpha = alpha;
      for (const [h, ph] of [[J.hF, 0], [J.hB, 1.7]]) {
        const r = (3.4 + 0.5 * Math.sin(t * 8 + ph) + k * 1.2) * s;
        ctx.fillStyle = 'rgba(' + B.rgb + ',0.3)'; ctx.beginPath(); ctx.arc(h.x, h.y, r * 2.1, 0, TAU); ctx.fill();
        ctx.fillStyle = B.c; ctx.beginPath(); ctx.arc(h.x, h.y, r, 0, TAU); ctx.fill();
        ctx.fillStyle = B.l; ctx.beginPath(); ctx.arc(h.x, h.y, r * 0.45, 0, TAU); ctx.fill();
      }
      ctx.restore();
    },
  };
  function overlay(ctx, f) {
    if (f.hp <= 0 || f.kv) return;
    // a blue glow all round him, brighter as the LOCK fills
    const B = pal(f), k = (f.sight || 0) / LOCK_MAX, t = f.m.t;
    SL.drawSil(ctx, f.pup.J, B.c, f.def.style.width + 7 + 4 * k, 0.13 + 0.05 * Math.sin(t * 4) + 0.12 * k, false);
    f.pup.draw(ctx, { alpha: 1 });
  }

  const introKeys = [[0, K.bowHead], [0.85, K.bowHead], [1.25, K.cutin, U.ease.out], [1.6, K.cutin]];

  const BRINGER = {
    id: 'bringer',
    name: 'BRINGER',
    title: 'The Cobalt Hand',
    kanji: '鈷',
    element: 'cobalt',
    elementRGB: PAL.rgb,
    ghostColor: 'rgb(61,123,255)',
    trailRGB: PAL.rgb,
    BR: PAL,
    bio: 'Nobody knows where he came from. He was found standing in the crater a falling star of cobalt left in the hills, with a ring of blue light over his head that has never gone out and a crosshair where his face should be. He doesn\'t fight for the Heart and he doesn\'t talk about why he fights. They call him the Bringer because of what he brings to every fight he walks into: the end of it.',
    unlock: {
      hint: 'Win a LAST STAND on Normal or Hard (MISSIONS on the title menu: no healing between fights).',
      tease: 'Something blue is waiting at the end of the bracket. It only shows itself to someone who comes the whole way without resting...',
      when: (ev) => ev.type === 'tourney' && !!ev.last && !ev.chaos && !!ev.you && ev.champion === ev.you && (ev.level === 'normal' || ev.level === 'hard'),
    },
    style: { color: BLACK, colorBack: BLACK_B, glowRGB: PAL.rgb, width: 6.2, rim: '#2b5fd9', rimW: 1.6, outline: 3 },
    colors: { main: '#2b5fd9', light: '#dce9ff', dark: '#0c0b10' },
    stats: { hp: 1420, speed: 530, jump: 1040, toughness: 0.84 },
    dash: { speed: 1400, dur: 0.18, cd: 0.5, air: 1 },
    ai: { range: [30, 90], abilityRate: 1.0, retreat: 0.05, dashRate: 1.8, counter: 3, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.nova, portrait: K.portrait, victory: K.victory, runArms: [1.0, 1.5, 0.3, 1.8] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor,
    overlay,
    onDealHit(f, o, h, dmg, m) {
      if (h.rad) o.bRad = 5;
      addLock(f, (h.noCombo ? 3 : 6 + dmg * 0.4) * (o.bRad > 0 ? 2 : 1));
      // an execution lands like a car crash
      if (h.ex && f.d && !f.d.exHit) {
        f.d.exHit = true;
        const c = o.center();
        m.impact(c.x, c.y, 0.07);
        m.hitstop = Math.max(m.hitstop, 0.12);
        cobaltBurst(c.x, c.y, 12, 1.4, pal(f));
        Au().play('crunch', 1);
      }
    },
    onHurt(f) { f.sightT = 0; },
    ambient(f, dt, m) {
      m = m || f.m;
      if (f.sight === undefined) { f.sight = 0; f.sightT = 0; }
      f.sightT += dt;
      if (f.sightT > 4 && f.sight < LOCK_MAX) f.sight = Math.max(0, f.sight - 10 * dt);
      f.pup._lockK = f.sight / LOCK_MAX;
      const o = f.opp;
      if (o && o.bRad > 0) {
        o.bRad -= dt;
        if (Math.random() < dt * 10 && o.hp > 0) { const c = o.center(); FX.add({ type: 'glow', x: c.x + U.rand(-24, 24), y: c.y + U.rand(-50, 40), vy: U.rand(-90, -40), life: 0.6, size: 16, size1: 2, color: pal(f).rgb }); }
      }
      f.dmgMult = o && o.bRad > 0 ? 1.15 : 1;
      if (!f.sightEnt || f.sightEnt.dead || f.m.ents.indexOf(f.sightEnt) < 0) f.sightEnt = f.m.addEnt(new Sight(f));
      // cobalt light coming off him all the time
      if (f.hp > 0 && !f.kv) {
        const B = pal(f), J = f.pup.J;
        if (Math.random() < dt * 16) FX.add({ type: 'glow', x: f.x + U.rand(-26, 26), y: f.y - U.rand(10, 130), vx: U.rand(-15, 15), vy: U.rand(-110, -50), life: U.rand(0.5, 0.9), size: U.rand(10, 18), size1: 2, color: B.rgb });
        if (Math.random() < dt * 5) FX.add({ type: 'spark', x: f.x + U.rand(-20, 20), y: f.y - U.rand(20, 110), vx: U.rand(-60, 60), vy: U.rand(-260, -120), drag: 3, life: 0.3, size: 3, color: B.lrgb });
        if (Math.random() < dt * (1.2 + 3 * f.pup._lockK)) {
          const pts = [J.hF, J.hB, J.head, J.sh, J.hip, J.kF];
          const a = pts[(Math.random() * pts.length) | 0], b = pts[(Math.random() * pts.length) | 0];
          if (a !== b) FX.arc(a.x, a.y, b.x, b.y, { life: 0.07, w: 1.8, color: B.lrgb, jag: 0.3 });
        }
      }
    },
    dashFx(f) {
      const B = pal(f);
      f.ghost(0.18);
      FX.add({ type: 'glow', x: f.x, y: f.y - 60, life: 0.25, size: 70, size1: 10, color: B.rgb });
      crackle(f.x, f.y - 60, 30, B, 2);
    },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      const B = pal(f), J = f.pup.J;
      if (f.at(0.3)) Au().play('bass', 0.8);
      if (f.at(0.9)) {
        FX.ring(J.head.x, J.head.y, { r0: 8, r1: 120, life: 0.35, color: B.rgb, w: 6 });
        FX.light(J.head.x, J.head.y, 200, B.rgb, 0.3, 1);
        Au().play('charge', 0.9);
      }
      if (f.at(1.25)) { crackle(J.hF.x, J.hF.y, 18, B, 3); Au().play('zap', 0.8); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.8 ? K.idle : K.victory);
      if (f.at && f.at(0.85)) { const J = f.pup.J, B = pal(f); crackle(J.hF.x, J.hF.y, 18, B, 3); Au().play('zap', 0.7); }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(BRINGER);
  SL.BringerKit = { def: BRINGER, K, pal, cobaltBurst, blood, bone, beam, reticle, haloRing, skull, looseHead, Prop, Crystals, knuckle, crackle };

  // =====================================================================
  // THE KILLS
  // =====================================================================
  const kat = (k, t) => k.pt < t && k.t >= t;
  const span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1);
  function kfall(f, dt, m) {
    if (f.y < 0 || f.vy < 0) {
      f.vy += 2600 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx = U.damp(f.vx, 0, 1.5, dt);
      if (f.y >= 0) { f.y = 0; f.vy = 0; FX.dust(f.x, 0, 5); }
    } else { f.vx = U.damp(f.vx, 0, 8, dt); f.x += f.vx * dt; }
    f.x = U.clamp(f.x, 60, m.arena.width - 60);
    f.onGround = f.y >= 0;
  }
  function focus(m, x, y, z, kk) { m.focus = { x, y, z, k: kk || 5 }; }
  /** blink: gone in a flash of blue, there in another */
  function blink(f, x, B) {
    FX.add({ type: 'glow', x: f.x, y: f.y - 60, life: 0.3, size: 110, size1: 10, color: B.rgb });
    FX.ring(f.x, f.y - 60, { r0: 60, r1: 4, life: 0.2, color: B.lrgb, w: 4 });
    f.ghost(0.25);
    f.x = x;
    FX.ring(f.x, f.y - 60, { r0: 4, r1: 80, life: 0.25, color: B.rgb, w: 5 });
    Au().play('teleport', 0.9);
  }
  /** the blood running out of a neck, a pool on the floor, and whatever he's holding */
  function gorePropDraw(k) {
    const f = k.f, o = k.o, d = k.d;
    return (ctx, p) => {
      // the pool
      if (d.pool > 0) {
        ctx.save();
        const w = Math.min(90, d.pool * 70);
        ctx.fillStyle = 'rgb(' + BLOOD_D + ')';
        ctx.beginPath(); ctx.ellipse(d.poolX, 3, w, w * 0.16, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgb(' + BLOOD + ')';
        ctx.beginPath(); ctx.ellipse(d.poolX + 4, 2, w * 0.78, w * 0.11, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      // the stump
      if (o.kv && o.kv.headless && (o.kv.alpha === undefined || o.kv.alpha > 0.05)) {
        const J = o.pup.J, s = J.s;
        ctx.fillStyle = 'rgb(' + BLOOD_D + ')'; ctx.beginPath(); ctx.arc(J.neck.x, J.neck.y, 4.6 * s, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgb(' + BLOOD + ')'; ctx.beginPath(); ctx.arc(J.neck.x + J.up.x * s, J.neck.y + J.up.y * s, 3.2 * s, 0, TAU); ctx.fill();
      }
      // the head in his hand, with his fingers round it
      if (d.head) {
        const J = f.pup.J, s = J.s;
        const hx = J.hF.x + J.up.x * 0 + (J.facing || f.facing) * 2 * s, hy = J.hF.y - SKH * s * 0.55;
        looseHead(ctx, hx, hy, o, s, d.sq || 0, d.sq || 0, Math.sin(p.t * 3) * 0.08 + (d.sq ? U.rand(-0.06, 0.06) : 0));
        const B = pal(f);
        ctx.fillStyle = BLACK; ctx.strokeStyle = B.c; ctx.lineWidth = 1.4 * s;
        ctx.beginPath(); ctx.arc(J.hF.x, J.hF.y, 4.2 * s, 0, TAU); ctx.fill(); ctx.stroke();
        if (d.sq > 0.05) { ctx.globalAlpha = d.sq; ctx.fillStyle = 'rgba(' + B.rgb + ',0.35)'; ctx.beginPath(); ctx.arc(hx, hy, SKH * s * 1.8, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
      }
    };
  }

  /** the quick kill: he tears their head off and crushes it */
  function killStep(k, dt, m) {
    const f = k.f, o = k.o, d = k.d, B = pal(f);
    if (kat(k, 0.01)) {
      d.dir = U.sign(o.x - f.x) || f.facing;
      d.pool = 0; d.poolX = o.x;
      m.addEnt(new Prop(f, gorePropDraw(k), null, 'front'));
      Au().play('bass', 0.9);
    }
    const D = d.dir || f.facing;
    f.facing = D; o.facing = -D;
    const J = f.pup.J;
    // on their knees; his crosshair settles on them
    if (k.t < 0.35) {
      kfall(o, dt, m); kfall(f, dt, m);
      o.pup.set(o.onGround ? PO.kneel : PO.launched, 12);
      f.pose(K.idle, 10);
      focus(m, (f.x + o.x) / 2, -110, 1.3, 4);
      return false;
    }
    if (kat(k, 0.35)) { blink(f, o.x - D * 58, B); f.y = 0; f.vy = 0; }
    // by the head, up off the floor
    if (k.t < 0.7) {
      f.pose(K.grabUp, 20);
      pin(o, 'head', J.hF.x, J.hF.y - 4, dt, 16);
      o.pup.set(DANGLE, 18);
      focus(m, (f.x + o.x) / 2, -120, 1.5, 5);
      return false;
    }
    // and he pulls
    if (k.t < 1.45) {
      const u = span(k, 0.7, 1.45);
      const tmp = SL.copyPose(TMP, K.pull);
      tmp[0] += Math.sin(k.t * 60) * 0.03 * u; tmp[2] += Math.sin(k.t * 47) * 0.04 * u;
      f.pup.set(tmp, 30);
      pin(o, 'head', J.hF.x, J.hF.y - 4, dt, 22);
      o.pup.set(Math.floor(k.t * 10) % 2 ? DANGLE2 : DANGLE, 30);
      if (Math.random() < dt * (6 + 20 * u)) crackle(J.hF.x, J.hF.y, 12, B, 1);
      m.cam.shake(1 + 5 * u);
      if (kat(k, 0.85)) Au().play('creak', 0.9);
      if (kat(k, 1.15)) { Au().play('creak', 1.1); Au().play('crunch', 0.4); }
      if (k.t > 1.1) { const N = o.pup.J.neck; blood(N.x, N.y, 1, -Math.PI / 2, 1.2, 160); }
      focus(m, (f.x + o.x) / 2, -130, 1.6 + 0.2 * u, 5);
      return false;
    }
    // off
    if (kat(k, 1.45)) {
      const N = o.pup.J.neck;
      d.head = true;
      o.kv.headless = true;
      o.vx = D * 170; o.vy = -60;
      d.poolX = o.x;
      blood(N.x, N.y, 40, -Math.PI / 2, 0.7, 700);
      blood(N.x, N.y, 14, D > 0 ? 0 : Math.PI, 0.6, 380);
      m.flash('255,255,255', 0.35);
      m.impact(N.x, N.y, 0.08);
      m.cam.shake(18);
      Au().play('splat', 1.2); Au().play('crunch', 1); Au().play('heavy', 0.7);
    }
    // the body goes down, still pumping
    kfall(o, dt, m);
    o.pup.set(k.t < 1.85 ? PO.kneel : PO.down, k.t < 1.85 ? 12 : 5);
    if (k.t > 1.85) d.poolX = U.damp(d.poolX, o.pup.J.neck.x, 4, dt);
    if (k.t < 3.2) {
      const N = o.pup.J.neck, ux = o.pup.J.up.x, uy = o.pup.J.up.y, rate = Math.max(0, 1 - (k.t - 1.45) / 1.75);
      if (Math.random() < dt * 40 * rate) blood(N.x, N.y, 2, Math.atan2(uy, ux), 0.5, 260 + 260 * rate);
      if (k.t > 1.9) d.pool = Math.min(1.3, d.pool + dt * 0.8);
    }
    if (kat(k, 1.9)) { Au().play('thunk', 0.9); FX.dust(o.x, 0, 6); }
    // he holds it up to his face...
    if (k.t < 2.75) {
      const sq = span(k, 2.2, 2.75);
      d.sq = sq;
      f.pose(sq > 0 ? K.squeeze : K.hold, 14);
      if (sq > 0) {
        const tmp = SL.copyPose(TMP, K.squeeze);
        tmp[2] += Math.sin(k.t * 70) * 0.03; tmp[0] += Math.sin(k.t * 55) * 0.02;
        f.pup.set(tmp, 40);
        if (Math.random() < dt * 30) crackle(J.hF.x, J.hF.y - 10, 16, B, 1);
        if (Math.random() < dt * 20) blood(J.hF.x, J.hF.y, 1, Math.PI / 2, 0.4, 80);
        m.cam.shake(2 + 6 * sq);
      }
      if (kat(k, 2.25)) Au().play('creak', 1.2);
      if (kat(k, 2.55)) Au().play('crunch', 0.6);
      focus(m, f.x + D * 20, -150, 1.8, 4);
      return false;
    }
    // ...and crushes it
    if (kat(k, 2.75)) {
      const hx = J.hF.x, hy = J.hF.y - 8;
      d.head = false; d.sq = 0;
      blood(hx, hy, 36, -Math.PI / 2, Math.PI, 640);
      bone(hx, hy, 12, 560);
      untinted(() => FX.ring(hx, hy, { r0: 6, r1: 90, life: 0.25, color: BLOOD, w: 8, add: false }));
      FX.ring(hx, hy, { r0: 6, r1: 120, life: 0.3, color: B.rgb, w: 6 });
      FX.light(hx, hy, 220, B.rgb, 0.3, 1);
      m.flash(B.rgb, 0.4);
      m.impact(hx, hy, 0.1);
      m.cam.shake(22);
      Au().play('crunch', 1.4); Au().play('splat', 1.2); Au().play('heavy', 1);
    }
    // a closed fist, dripping; a flick of the wrist
    if (k.t < 3.25) {
      f.pose(K.squeeze, 20);
      if (Math.random() < dt * 12) blood(J.hF.x, J.hF.y, 1, Math.PI / 2, 0.2, 60);
      focus(m, f.x, -120, 1.5, 3);
      return false;
    }
    if (kat(k, 3.25)) { blood(J.hF.x, J.hF.y, 10, D > 0 ? 0.3 : Math.PI - 0.3, 0.4, 520); Au().play('whoosh', 0.7); }
    f.pose(k.t < 3.7 ? K.flick : K.idle, k.t < 3.7 ? 30 : 6);
    focus(m, (f.x + o.x) / 2, -110, 1.25, 2.5);
    return k.t >= 4.3;
  }

  /** the Grand Final: beaten down to the bone, then burned away to nothing */
  function finaleStep(k, dt, m) {
    const f = k.f, o = k.o, d = k.d, B = pal(f);
    if (kat(k, 0.01)) {
      d.dir = U.sign(o.x - f.x) || f.facing;
      d.skull = 0; d.n = 0; d.next = 0.85; d.beam = 0; d.hu = 0; d.ret = 0;
      m.gradeT.dark = 0.45; m.grade.tint = '120,160,255'; m.gradeT.tintA = 0.2;
      m.addEnt(new Prop(f, (ctx, p) => {
        const J = o.pup.J, kv = o.kv || {}, a = kv.alpha === undefined ? 1 : kv.alpha;
        skull(ctx, J, d.skull, J.s, a * (1 - Math.min(1, (kv.silA || 0)) * 0.85));
        const FJ = f.pup.J;
        // the halo, risen and swollen
        if (d.hu > 0.01) haloRing(ctx, FJ.head.x, FJ.head.y - 18 - 70 * d.hu, U.lerp(11, 64, d.hu), U.lerp(3, 14, d.hu), B, p.t, 1);
        if (d.ret > 0.01 && a > 0.05) { const c = o.center(); reticle(ctx, c.x, c.y, Math.min(1, d.ret), B, p.t, a); }
        if (d.beam > 0.01) {
          const c = o.center(), hx = FJ.head.x, hy = FJ.head.y - 18 - 70 * d.hu, rx = U.lerp(11, 64, d.hu);
          beam(ctx, hx - rx * 0.8, hy, c.x, c.y - 10, 12 * d.beam, B, p.t);
          beam(ctx, hx + rx * 0.8, hy, c.x, c.y + 10, 12 * d.beam, B, p.t + 0.3);
          beam(ctx, FJ.head.x + f.facing * 4, FJ.head.y, c.x, c.y, 18 * d.beam, B, p.t + 0.6);
        }
      }, () => { f.pup._haloUp = d.hu > 0.02; }, 'front'));
      Au().play('bass', 1);
    }
    const D = d.dir || f.facing, J = f.pup.J;
    f.facing = D;
    if (!d.thrown) o.facing = -D;
    // on their knees, looking up at him
    if (k.t < 0.55) {
      kfall(o, dt, m); kfall(f, dt, m);
      o.pup.set(o.onGround ? PO.kneel : PO.launched, 10);
      f.pose(K.idle, 8);
      d.hu = Math.min(0.25, k.t * 0.5);
      focus(m, (f.x + o.x) / 2, -120, 1.2, 3);
      return false;
    }
    if (kat(k, 0.55)) { blink(f, o.x - D * 60, B); f.y = 0; f.vy = 0; d.hu = 0; Au().play('bass', 1); }
    // by the throat, and the beating
    if (k.t < 3.75) {
      if (k.t < 0.8) { f.pose(K.choke, 22); pin(o, 'neck', J.hF.x, J.hF.y + 3, dt, 18); o.pup.set(DANGLE, 20); focus(m, (f.x + o.x) / 2, -140, 1.6, 5); return false; }
      if (k.t >= d.next && d.n < 12) {
        d.n++;
        d.lastP = k.t;
        d.next = k.t + Math.max(0.15, 0.3 - d.n * 0.013);
        f.pup.snap(K.chokeP);
        const H2 = o.pup.J.head;
        o.pup.flash = 0.06;
        d.skull = Math.min(1, d.n / 10);
        blood(H2.x, H2.y, 7 + d.n, D > 0 ? -0.3 : Math.PI + 0.3, 0.7, 360 + d.n * 20);
        if (d.n > 4) bone(H2.x, H2.y, 2, 300);
        FX.ring(H2.x, H2.y, { r0: 4, r1: 40, life: 0.12, color: B.rgb, w: 4 });
        m.cam.shake(6 + d.n * 0.6);
        m.cam.zoomPunch && m.cam.zoomPunch(0.015);
        Au().play(d.n % 3 === 0 ? 'crunch' : 'punch', 0.8 + d.n * 0.03);
        if (d.n % 4 === 0) Au().play('splat', 0.7);
      }
      const since = k.t - (d.lastP || 0);
      f.pose(since < 0.06 ? K.chokeP : K.chokeW, since < 0.06 ? 80 : 26);
      pin(o, 'neck', J.hF.x, J.hF.y + 3, dt, 24);
      o.pup.set(since < 0.08 ? SNAPPED : DANGLE, since < 0.08 ? 60 : 14);
      if (d.n >= 12 && since > 0.25) d.next = 1e9;
      focus(m, (f.x + o.x) / 2, -150, 1.75, 6);
      if (d.n < 12 || since < 0.35) return false;
    }
    // one last blow sends them across the floor
    if (!d.thrown) {
      d.thrown = true;
      d.skull = 1;
      f.pup.snap(K.chokeP);
      const H2 = o.pup.J.head;
      o.vx = D * 560; o.vy = -320;
      blood(H2.x, H2.y, 26, D > 0 ? -0.2 : Math.PI + 0.2, 0.5, 620);
      bone(H2.x, H2.y, 6, 420);
      m.flash('255,255,255', 0.4);
      m.impact(H2.x, H2.y, 0.09);
      m.cam.shake(18);
      Au().play('heavy', 1.2); Au().play('crunch', 1.2);
      d.tT = k.t;
    }
    const tt = k.t - d.tT;
    if (tt < 1.0) {
      kfall(o, dt, m);
      o.pup.set(o.onGround ? (tt < 0.7 ? PO.down : PO.kneel) : PO.launched, 10);
      f.pose(tt < 0.4 ? K.chokeP : K.idle, 10);
      d.hu = U.ease.inOut(span(k, d.tT + 0.4, d.tT + 1.0));
      if (kat(k, d.tT + 0.45)) Au().play('charge', 1.1);
      focus(m, (f.x + o.x) / 2, -150, 1.05, 3);
      return false;
    }
    // his halo rises, the crosshair finds them, and the light comes
    const L0 = d.tT + 1.0;
    if (k.t < L0 + 0.6) {
      o.pup.set(PO.kneel, 8);
      f.pose(K.beam, 14);
      d.ret = span(k, L0, L0 + 0.55);
      if (kat(k, L0 + 0.55)) { say(o.x, -230, 'LOCKED.', B.l, 34); Au().play('click', 1.2); }
      m.gradeT.dark = 0.45 + 0.2 * d.ret;
      focus(m, (f.x + o.x) / 2, -160, 1.0, 3);
      return false;
    }
    const L1 = L0 + 0.6, L2 = L1 + 1.9;
    if (k.t < L2) {
      if (kat(k, L1 + 0.01)) { m.flash(B.rgb, 0.6); m.impact(o.x, -60, 0.08); Au().play('laser', 1.4); Au().play('boom', 0.9); FX.decal(o.x, 0, 90, 'scorch', 10); }
      d.beam = Math.min(1, (k.t - L1) / 0.1);
      const burn = span(k, L1, L2 - 0.25);
      const kv = o.kv;
      kv.sil = B.c; kv.silA = Math.min(1, burn * 1.6);
      kv.alpha = 1 - span(k, L1 + 0.9, L2 - 0.2);
      o.pup.set(Math.floor(k.t * 16) % 2 ? PO.hurt2 : PO.hurt, 40);
      if (kv.alpha > 0.05) {
        for (const p of bodyPts(o, Math.ceil(dt * 120))) {
          FX.add({ type: 'glow', x: p.x, y: p.y, vx: D * U.rand(60, 260), vy: U.rand(-260, -60), drag: 1.5, life: U.rand(0.5, 1.0), size: U.rand(14, 24), size1: 2, color: B.lrgb });
          if (Math.random() < 0.4) FX.add({ type: 'smoke', x: p.x, y: p.y, vx: D * U.rand(40, 160), vy: U.rand(-140, -30), drag: 1.2, life: U.rand(0.8, 1.4), size: U.rand(3, 6), size1: U.rand(8, 14), color: '40,44,60', add: false, alpha: 0.7, layer: 1 });
        }
      }
      if (Math.floor(k.t * 4) !== d.lz) { d.lz = Math.floor(k.t * 4); Au().play('laser', 0.7); Au().play('crackle', 0.5); }
      m.cam.shake(5);
      f.pose(K.beam, 14);
      focus(m, (f.x + o.x) / 2, -170, 1.05, 3);
      return false;
    }
    // nothing left
    if (kat(k, L2)) {
      d.beam = 0; d.ret = 0;
      o.kv.alpha = 0; o.kv.hide = true; o.kv.noShadow = true;
      FX.ring(o.x, -60, { r0: 10, r1: 260, life: 0.5, color: B.rgb, w: 12 });
      m.flash('255,255,255', 0.6);
      m.gradeT.dark = 0.3;
      Au().play('boom', 1);
    }
    d.hu = Math.max(0, 1 - span(k, L2 + 0.3, L2 + 1.2));
    f.pose(k.t < L2 + 0.5 ? K.beam : K.idle, 6);
    if (Math.random() < dt * 10) FX.add({ type: 'glow', x: o.x + U.rand(-40, 40), y: U.rand(-80, -10), vy: U.rand(-80, -30), life: 1.2, size: 14, size1: 2, color: B.lrgb });
    focus(m, (f.x + o.x) / 2, -130, 1.0, 2);
    return k.t >= L2 + 1.6;
  }
  const withSkin = (step) => ({
    update(k, dt, m) {
      const prev = SL.Skins.fxOn(k.f);
      try { return step(k, dt, m); } finally { SL.Skins.fxOff(prev); }
    },
  });
  SL.Kills = SL.Kills || {};
  SL.Kills.bringer = { kill: withSkin(killStep), finale: withSkin(finaleStep) };
})();
