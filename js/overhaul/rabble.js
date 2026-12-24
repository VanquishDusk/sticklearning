/* =====================================================================
   RABBLE — Everybody at Once 群   (OVERHAUL, part 6: the prize for wave 20 of THE MOB)
   A patchwork stickman made of the whole mob: every limb is a different
   one of them, and they wear a bit of everybody's kit.
   TURNS: every special is one of the mob taking a turn. RABBLE becomes
   them (their body, their speed, their own string of blows) for a few
   seconds, or until the next one steps in.
   CREW: land a special and whoever threw it stays, running along behind.
   The last blow of a string that lands brings the whole crew in on the
   foe. With all five there, the next special is a STAMPEDE.
   Unlock: reach wave 20 in THE MOB.
   To remove RABBLE alone: delete rabble.js and rabble-ending.js and their two lines in index.html.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, OV = SL.OV;
  if (!OV) return;
  const U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, INK = SL.INK;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2, SKH = SL.SK.head, E = U.ease;
  const TMP = new Array(14).fill(0);

  /** the five who take a turn, in the order of the keys */
  const TURN = ['dasher', 'slinger', 'guard', 'bomber', 'brute'];
  const ALL = ['punk'].concat(TURN);
  const FORM_T = 6, CREW_CD = 2.2;

  /** everybody's colours. A skin swaps the whole set (def.RB) */
  const PAL = {
    col: { punk: ['#7d8796', '#5b6474'], dasher: ['#9266bd', '#6c4691'], slinger: ['#93a13d', '#6c762b'], guard: ['#4d82b8', '#355f8c'], bomber: ['#4d4853', '#353039'], brute: ['#bb5a3d', '#8a3b28'] },
    band: '#d9362b', scarf: '#f0bb2e', cap: '#4a4f2f', bomb: '#d9362b', iron: ['#7a7f8a', '#565a64'], shield: '#a9c1da', trim: '#5d7896', rgb: { punk: '125,135,150', dasher: '146,102,189', slinger: '147,161,61', guard: '77,130,184', bomber: '217,54,43', brute: '187,90,61' },
    suit: null,
  };
  const pal = (x) => (x && x.def && x.def.RB) || PAL;
  const WIDTH = { punk: 6, dasher: 5, slinger: 5.8, guard: 6.2, bomber: 6, brute: 8 };
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const ink = (ctx, w) => { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; };

  // =====================================================================
  // poses
  // =====================================================================
  const K = {
    idle: P(0.18, -0.08, 1.0, 1.65, 0.5, 1.9, 0.44, -0.62, -0.36, -0.36),
    jab: P(0.32, -0.22, 1.6, 0.0, 0.4, 1.95, 0.75, -0.75, -0.62, -0.2),
    cross: P(0.52, -0.3, 0.3, 2.0, 1.6, 0.02, 0.95, -0.95, -0.85, -0.14),
    swingA: P(-0.4, 0.15, -1.7, 1.3, 0.9, 1.3, 0.6, -0.8, -0.6, -0.3), swingB: P(0.6, -0.3, 1.55, 0.05, -1.1, 1.0, 1.0, -1.0, -0.9, -0.12),
    clapA: P(-0.2, 0.0, 1.9, -0.3, -1.7, 0.4, 0.6, -0.7, -0.6, -0.3), clapB: P(0.1, -0.35, 2.5, 0.2, 2.3, 0.3, 0.9, -1.0, -0.5, -0.3),
    kneeA: P(0.75, -0.4, -1.2, 0.8, -1.5, 0.7, 1.35, -2.2, -0.35, -1.7), kneeB: P(-0.2, 0.1, -0.9, 0.9, 1.4, 1.4, 1.9, -2.3, -0.7, -0.5),
    knee1: P(0.12, 0.0, 1.5, 1.2, 0.5, 1.8, 1.75, -2.15, -0.28, -0.2), knee2: P(0.25, -0.1, 0.5, 1.8, 1.4, 1.2, -0.3, -0.35, 1.7, -2.1),
    kick: P(-0.55, 0.4, 0.2, 1.1, -0.95, 0.8, 1.72, -0.03, -0.2, -0.12), flip: P(-0.75, 0.35, 0.3, 0.9, -1.0, 0.6, 2.65, -0.04, -0.16, -0.1),
    throwA: P(-0.35, 0.1, 3.6, 0.5, 1.4, 0.3, 0.5, -0.7, -0.5, -0.35), throwB: P(0.55, -0.2, 1.2, 0.1, -0.9, 0.8, 0.9, -0.8, -0.8, -0.2),
    throwLo: P(0.35, -0.15, 0.6, 0.1, -0.9, 0.9, 1.1, -1.4, -0.6, -0.6),
    guard: P(0.12, 0.05, 1.35, 0.5, 0.7, 1.5, 0.6, -0.8, -0.5, -0.4), bashA: P(-0.25, 0.1, 0.6, 1.5, 0.3, 1.5, 0.7, -1.0, -0.6, -0.3), bashB: P(0.55, -0.35, 1.5, 0.1, 1.1, 0.7, 1.15, -1.1, -0.95, -0.12),
    slamA: P(-0.35, -0.25, 3.3, 0.2, 3.0, 0.3, 0.6, -0.8, -0.5, -0.4), slamB: P(1.15, 0.2, 0.55, 0.05, 0.4, 0.15, 1.35, -1.9, -0.5, -0.9),
    fuse: P(0.25, 0.2, 2.6, 1.6, 2.4, 1.7, 0.7, -1.2, -0.4, -1.0), curl: P(0.7, 0.5, 1.6, 1.9, 1.4, 2.0, 1.7, -2.3, 1.3, -2.3),
    press: P(1.45, 0.1, 1.9, 0.2, 1.5, 0.3, -0.2, -0.3, -0.5, -0.2),
    whistle: P(-0.1, -0.2, 1.35, 2.3, -0.5, 1.1, 0.25, -0.2, -0.3, -0.1),
    point: P(0.12, -0.1, 1.6, 0.0, -0.5, 1.3, 0.55, -0.5, -0.55, -0.14),
    cheerA: P(-0.08, -0.3, 2.95, 0.2, 2.7, 0.3, 0.25, -0.2, -0.28, -0.12), cheerB: P(0.12, -0.05, 2.3, 0.9, 2.1, 1.0, 0.75, -1.3, -0.1, -1.0),
    portrait: P(0.06, -0.05, 0.9, 1.7, -0.55, 1.6, 0.25, -0.2, -0.3, -0.1),
    victory: P(-0.1, -0.2, 2.35, 0.2, -2.45, -0.15, 0.5, -0.35, -0.45, -0.12),
    cower: P(0.7, 0.55, 2.3, 2.1, 2.1, 2.2, 1.2, -2.0, -0.3, -1.6), ears: P(0.3, 0.3, 2.5, 2.2, 2.35, 2.2, 0.7, -1.2, -0.35, -0.9),
    shrug: P(-0.04, 0.12, 0.7, 1.1, -0.6, -1.0, 0.2, -0.15, -0.25, -0.1), peek: P(0.7, -0.5, 0.4, 0.4, -0.5, 0.9, 0.6, -0.8, -0.4, -0.5),
    carried: P(-1.2, 0.35, -2.5, 0.2, -1.9, 0.3, 1.9, -0.4, 1.4, -0.3), lift: P(0.05, -0.35, 3.0, 0.25, 2.75, 0.35, 0.4, -0.6, -0.35, -0.4),
    tip: P(0.05, 0.1, 2.35, 1.75, -0.55, 1.6, 0.25, -0.2, -0.3, -0.1),
  };

  // =====================================================================
  // what they wear
  // =====================================================================
  /** draw in the head's own frame: +x is the way it's facing, -y is up */
  function headFrame(ctx, J, fn) {
    ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.rotate(Math.atan2(J.fw.y, J.fw.x)); if (J.facing < 0) ctx.scale(1, -1);
    fn(SKH * J.s, J.s); ctx.restore();
  }
  /** a strip of cloth tied round the head. big: RABBLE's own, with long tails flying (it's how you tell which one is you) */
  function band(ctx, pup, J, B, big) {
    headFrame(ctx, J, (r, s) => {
      const t = pup.t, w = Math.sin(t * 9) * 3 * s, w2 = Math.sin(t * 9 - 1.1) * 5 * s;
      ctx.fillStyle = B.band; ink(ctx, 1.8 * s);
      if (big) {
        for (const [y, l, q] of [[-0.42, 3.5, w2], [-0.2, 2.9, -w2 * 0.8]]) {
          ctx.beginPath(); ctx.moveTo(-r * 0.86, r * (y - 0.12));
          ctx.quadraticCurveTo(-r * 1.8, r * (y - 0.5) + w, -r * l, r * (y - 0.1) + q);
          ctx.lineTo(-r * (l - 0.25), r * (y + 0.32) + q);
          ctx.quadraticCurveTo(-r * 1.7, r * (y - 0.05) + w, -r * 0.86, r * (y + 0.2)); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      } else { ctx.beginPath(); ctx.moveTo(-r * 0.95, -r * 0.35); ctx.lineTo(-r * 1.9, -r * 0.7 + w); ctx.lineTo(-r * 1.7, -r * 0.1 + w); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-r * 1.0, -r * 0.55); ctx.lineTo(r * 0.92, -r * 0.45); ctx.lineTo(r * 0.98, -r * 0.05); ctx.lineTo(-r * 0.98, -r * 0.12); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  }
  /** a flat cap (k: how far it's pushed back) */
  function cap(ctx, J, B, k) {
    headFrame(ctx, J, (r, s) => {
      ctx.rotate(-(k || 0)); ctx.fillStyle = B.cap; ink(ctx, 2 * s);
      const y = k ? -r * 0.42 : -r * 0.25;
      ctx.beginPath(); ctx.arc(0, y, r * 1.02, Math.PI, 0); ctx.lineTo(r * 1.72, y + r * 0.08); ctx.lineTo(r * 1.0, y + r * 0.24); ctx.lineTo(-r * 1.0, y + r * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 1.3 * s; ctx.beginPath(); ctx.arc(r * 0.1, y - r * 0.05, r * 0.72, Math.PI * 1.12, Math.PI * 1.5); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-r * 0.02, y - r * 1.02, 1.5 * s, 0, TAU); ctx.fill();
    });
  }
  /** the skin's hat: a fedora with a band round it. drop: how far down it's pulled */
  function fedora(ctx, J, B, col, tilt) {
    headFrame(ctx, J, (r, s) => {
      ctx.rotate(tilt === undefined ? 0.1 : tilt); ink(ctx, 2 * s); ctx.fillStyle = B.hat;
      ctx.beginPath(); ctx.moveTo(-r * 0.92, -r * 0.5); ctx.quadraticCurveTo(-r * 0.95, -r * 1.6, -r * 0.5, -r * 1.72); ctx.quadraticCurveTo(-r * 0.02, -r * 1.42, r * 0.38, -r * 1.68); ctx.quadraticCurveTo(r * 0.92, -r * 1.5, r * 0.9, -r * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col || B.band; ctx.beginPath(); ctx.moveTo(-r * 0.93, -r * 1.06); ctx.lineTo(r * 0.92, -r * 1.06); ctx.lineTo(r * 0.92, -r * 0.6); ctx.lineTo(-r * 0.92, -r * 0.6); ctx.closePath(); ctx.fill(); ctx.lineWidth = 1.4 * s; ctx.stroke();
      ctx.fillStyle = B.hat; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.ellipse(r * 0.08, -r * 0.44, r * 1.62, r * 0.27, 0.03, 0, TAU); ctx.fill(); ctx.stroke();
    });
  }
  /** a long scarf, always streaming out behind. k: how long */
  function scarf(ctx, pup, J, B, k) {
    const s = J.s * (k || 1), n = J.neck, f = J.facing, t = pup.t;
    ctx.fillStyle = B.scarf; ink(ctx, 2 * J.s);
    ctx.beginPath(); ctx.moveTo(n.x, n.y - 3 * J.s);
    ctx.quadraticCurveTo(n.x - f * 22 * s, n.y - 12 * s + Math.sin(t * 11) * 6 * s, n.x - f * 46 * s, n.y - 2 * s + Math.sin(t * 11 - 1) * 9 * s);
    ctx.lineTo(n.x - f * 44 * s, n.y + 8 * s + Math.sin(t * 11 - 1) * 9 * s);
    ctx.quadraticCurveTo(n.x - f * 20 * s, n.y + 2 * s + Math.sin(t * 11) * 6 * s, n.x, n.y + 6 * J.s); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  /** the turn of it round the neck, in front */
  function collar(ctx, J, B) {
    const s = J.s, n = J.neck; ctx.fillStyle = B.scarf; ink(ctx, 1.8 * s);
    ctx.beginPath(); ctx.ellipse(n.x + J.up.x * -1 * s, n.y - J.up.y * 2 * s, 6.6 * s, 4 * s, Math.atan2(J.fw.y, J.fw.x), 0, TAU); ctx.fill(); ctx.stroke();
  }
  function bombAt(ctx, x, y, r, f, B, spit) {
    ctx.fillStyle = B.bomb; ink(ctx, Math.max(1.6, r * 0.17)); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - f * r * 0.33, y - r * 0.33, r * 0.22, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x - f * r * 0.27, y - r * 1.6, x - f * r * 0.73, y - r * 1.53); ctx.stroke();
    if (spit && Math.random() < spit) FX.add({ type: 'ember', x: x - f * r * 0.73, y: y - r * 1.53, vx: U.rand(-60, 60), vy: U.rand(-90, 10), ay: 500, life: 0.25, size: 3, color: '255,190,70' });
  }
  function packBomb(ctx, pup, J, B) {
    const s = J.s, f = J.facing;
    bombAt(ctx, (J.neck.x + J.hip.x) / 2 - f * 15 * s, (J.neck.y + J.hip.y) / 2 - 4 * s, 15 * s, f, B, pup.lit ? 0.9 : 0.12);
  }
  /** a great iron glove on the end of an arm */
  function fist(ctx, J, h, e, col, k) {
    const s = J.s * (k || 1), a = Math.atan2(h.y - e.y, h.x - e.x);
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(a); if (J.facing < 0) ctx.scale(1, -1); ink(ctx, 2.6 * s);
    ctx.fillStyle = '#2f3138'; ctx.beginPath(); ctx.rect(-11 * s, -7 * s, 8 * s, 14 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-4 * s, -10 * s); ctx.lineTo(11 * s, -10 * s); ctx.quadraticCurveTo(17 * s, -9 * s, 17 * s, -2 * s); ctx.lineTo(17 * s, 5 * s); ctx.quadraticCurveTo(16 * s, 11 * s, 9 * s, 11 * s); ctx.lineTo(-4 * s, 10 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1.8 * s; for (const y of [-4, 1.5]) { ctx.beginPath(); ctx.moveTo(9 * s, y * s); ctx.lineTo(16 * s, y * s); ctx.stroke(); }
    ctx.restore();
  }
  /** a tall shield. n: how many more blows it can take (the cracks say) */
  function shieldShape(ctx, x, y, s, d, B, rot, n, hot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(d, 1); ink(ctx, 3 * s);
    ctx.beginPath(); ctx.moveTo(-7 * s, -40 * s); ctx.lineTo(7 * s, -40 * s); ctx.quadraticCurveTo(13 * s, 0, 7 * s, 40 * s); ctx.lineTo(-7 * s, 40 * s); ctx.quadraticCurveTo(-1 * s, 0, -7 * s, -40 * s); ctx.closePath();
    ctx.fillStyle = hot ? '#fff' : B.shield; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = B.trim; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(6 * s, -14 * s); ctx.lineTo(-1 * s, -4 * s); ctx.moveTo(7 * s, -2 * s); ctx.lineTo(0, 8 * s); ctx.stroke();
    ink(ctx, 2 * s); const c = 4 - (n === undefined ? 4 : n);
    if (c > 0) { ctx.beginPath(); ctx.moveTo(-3 * s, -30 * s); ctx.lineTo(4 * s, -22 * s); ctx.lineTo(-1 * s, -12 * s); ctx.stroke(); }
    if (c > 1) { ctx.beginPath(); ctx.moveTo(8 * s, 10 * s); ctx.lineTo(0, 17 * s); ctx.lineTo(6 * s, 28 * s); ctx.stroke(); }
    if (c > 2) { ctx.beginPath(); ctx.moveTo(-3 * s, 20 * s); ctx.lineTo(3 * s, 8 * s); ctx.lineTo(-1 * s, -2 * s); ctx.stroke(); }
    ctx.restore();
  }
  function heldShield(ctx, pup, J, B) {
    if (pup.shN !== undefined && pup.shN <= 0) return;
    const s = J.s, d = J.facing, hot = pup.shT > 0, a = Math.atan2(J.hip.x - J.neck.x, J.hip.y - J.neck.y);
    shieldShape(ctx, J.hF.x + d * 7 * s + (hot ? U.rand(-3, 3) : 0), J.hF.y + 3 * s, s, d, B, -a * 0.6 + d * 0.06, pup.shN, hot);
  }
  /** the big cross-stitches where one of them ends and the next begins */
  function stitches(ctx, J) {
    const s = J.s, pts = [[J.sh, J.eF, 0.1], [J.hip, J.kF, 0.12], [J.neck, J.hip, 0.08]];
    ctx.save(); ctx.lineCap = 'round';
    for (const [a, b, k] of pts) {
      const x = U.lerp(a.x, b.x, k), y = U.lerp(a.y, b.y, k), an = Math.atan2(b.y - a.y, b.x - a.x), q = 3.6 * s;
      for (const [w, c] of [[2.6 * s, INK], [1.4 * s, '#fff8ea']]) {
        ctx.strokeStyle = c; ctx.lineWidth = w;
        for (const g of [-0.8, 0.8]) { const px = x + Math.cos(an) * q * (0.6 + g * 0.6), py = y + Math.sin(an) * q * (0.6 + g * 0.6), n = an + Math.PI / 2 + g * 0.35; ctx.beginPath(); ctx.moveTo(px - Math.cos(n) * q, py - Math.sin(n) * q); ctx.lineTo(px + Math.cos(n) * q, py + Math.sin(n) * q); ctx.stroke(); }
      }
    }
    ctx.restore();
  }
  /** the skin's suit: a shirt front, a tie and white cuffs on a black body */
  function suitFront(ctx, pup, J, B, tie) {
    const s = J.s, f = J.facing, n = J.neck, h = J.hip, dx = h.x - n.x, dy = h.y - n.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy * f * -1, py = ux * f * -1;
    ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    // px,py points the way they're facing
    const at = (a, b) => [n.x + ux * a * s + px * b * s, n.y + uy * a * s + py * b * s], W = pup.style.width / 2;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(...at(1, -1)); ctx.lineTo(...at(1, W)); ctx.lineTo(...at(15, W)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tie; ctx.beginPath(); ctx.moveTo(...at(1.5, W - 1.6)); ctx.lineTo(...at(1.5, W + 0.9)); ctx.lineTo(...at(13 + Math.sin(pup.t * 5), W + 2.2)); ctx.lineTo(...at(16 + Math.sin(pup.t * 5), W + 0.2)); ctx.lineTo(...at(13, W - 1.4)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 0.9 * s; ctx.stroke();
    ctx.restore();
  }
  function cuff(ctx, h, e, s) {
    const a = Math.atan2(h.y - e.y, h.x - e.x), x = h.x - Math.cos(a) * 3 * s, y = h.y - Math.sin(a) * 3 * s;
    ctx.save(); ctx.lineCap = 'butt'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6.4 * s; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 1.8 * s, y - Math.sin(a) * 1.8 * s); ctx.lineTo(x + Math.cos(a) * 1.2 * s, y + Math.sin(a) * 1.2 * s); ctx.stroke(); ctx.restore();
  }

  /** the boss's overcoat, worn over the shoulders and never on the arms: fur collar, gold lining, and everybody in the mob's colour on the hem */
  function overcoat(ctx, pup, J) {
    const s = J.s, f = J.facing, t = pup.t, n = J.neck, v = U.clamp((pup.vx || 0) / 500, -1, 1), at = (u, r) => { const w = Math.sin(t * 2.6 + u * 3 + r * 2) * 3 * r; return [n.x - f * (2 + u * (10 + r * 21) + w * u) * s - v * r * 24 * s, n.y + (r * (72 - u * 8) - 3 + Math.abs(v) * r * u * -12) * s]; };
    const p = [at(-0.35, 0)]; for (let i = 0; i <= 5; i++) p.push(at(-0.35, i / 5)); for (let i = 0; i <= 5; i++) p.push(at(-0.35 + i * 0.27, 1 + (i % 2) * 0.03)); for (let i = 5; i >= 0; i--) p.push(at(1, i / 5));
    ctx.save(); ctx.lineJoin = 'round'; ctx.beginPath(); p.forEach((q) => ctx.lineTo(q[0], q[1])); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 4.6 * s; ctx.stroke(); ctx.fillStyle = '#4a1626'; ctx.fill(); ctx.clip();
    ctx.strokeStyle = 'rgba(232,189,74,0.55)'; ctx.lineWidth = 1 * s; for (let i = 0; i < 6; i++) { ctx.beginPath(); for (let j = 0; j <= 5; j++) ctx.lineTo(...at(-0.2 + i * 0.22, j / 5)); ctx.stroke(); }
    ctx.strokeStyle = '#e8bd4a'; ctx.lineWidth = 6 * s; ctx.beginPath(); for (let i = 0; i <= 5; i++) ctx.lineTo(...at(-0.35 + i * 0.27, 1)); ctx.stroke(); ctx.restore();
  }
  function furCollar(ctx, pup, J) {
    const s = J.s, f = J.facing, n = J.neck, P = []; for (let i = 0; i < 8; i++) { const a = -0.25 + i / 7 * 3.5; P.push([n.x + Math.cos(a) * 12.5 * s * f, n.y + (3 + Math.sin(a) * 6.5) * s, (5.4 + (i % 2)) * s]); }
    ctx.fillStyle = INK; for (const q of P) { ctx.beginPath(); ctx.arc(q[0], q[1], q[2] + 1.8 * s, 0, TAU); ctx.fill(); } ctx.fillStyle = '#d9cdb8'; for (const q of P) { ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#a5967c'; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round'; ctx.beginPath(); P.forEach((q, i) => { for (const d of [-2, 1.4]) { ctx.moveTo(q[0] + d * s, q[1] - 2 * s); ctx.lineTo(q[0] + (d + (i % 2 ? 1 : -1)) * s, q[1] + 2 * s); } }); ctx.stroke();
  }
  /** a gold skull of a mask, with a grin; and a watch chain with six charms on it, one for each of them */
  function goldMask(ctx, pup, J) {
    headFrame(ctx, J, (r, s) => {
      const hot = pup.trailOn; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.15, -r * 0.55); ctx.lineTo(r * 1.02, -r * 0.5); ctx.quadraticCurveTo(r * 1.14, r * 0.1, r * 0.92, r * 0.36); ctx.lineTo(r * 0.8, r * 0.98); ctx.lineTo(r * 0.12, r * 1.04); ctx.lineTo(-r * 0.08, r * 0.42); ctx.quadraticCurveTo(-r * 0.36, r * 0.05, -r * 0.15, -r * 0.55); ctx.closePath(); ink(ctx, 3.2 * s); ctx.stroke(); ctx.fillStyle = '#e8bd4a'; ctx.fill();
      ctx.fillStyle = '#fff0b4'; ctx.beginPath(); ctx.moveTo(r * 0.05, -r * 0.4); ctx.lineTo(r * 0.36, -r * 0.4); ctx.lineTo(r * 0.02, r * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = INK; for (const [x, w] of [[0.26, 0.25], [0.82, 0.2]]) { ctx.beginPath(); ctx.ellipse(r * x, -r * 0.02, r * w, r * 0.27, 0.12, 0, TAU); ctx.fill(); } ctx.beginPath(); ctx.moveTo(r * 0.52, r * 0.42); ctx.lineTo(r * 0.68, r * 0.42); ctx.lineTo(r * 0.6, r * 0.24); ctx.closePath(); ctx.fill();
      ctx.fillRect(r * 0.12, r * 0.54, r * 0.72, r * 0.34); ctx.fillStyle = '#fff8e6'; for (let i = 0; i < 4; i++) ctx.fillRect(r * (0.15 + i * 0.17), r * 0.58, r * 0.13, r * 0.26);
      ctx.fillStyle = hot ? '#ffffff' : '#ff4a5a'; for (const x of [0.32, 0.86]) { ctx.beginPath(); ctx.arc(r * x, 0, (hot ? 2.2 : 1.5) * s, 0, TAU); ctx.fill(); }
    });
  }
  function charms(ctx, pup, J, B) {
    const s = J.s, f = J.facing, a = { x: J.neck.x + f * 6 * s, y: J.neck.y + 9 * s }, b = { x: J.hip.x + f * 5 * s, y: J.hip.y - 5 * s }, m = { x: (a.x + b.x) / 2 + f * (15 + Math.sin(pup.t * 4) * 2) * s, y: (a.y + b.y) / 2 + 9 * s }, go = () => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(m.x, m.y, b.x, b.y); ctx.stroke(); };
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3.8 * s; go(); ctx.strokeStyle = '#e8bd4a'; ctx.lineWidth = 1.9 * s; ctx.setLineDash([2.4 * s, 1.4 * s]); go(); ctx.setLineDash([]);
    ['punk', 'dasher', 'slinger', 'guard', 'bomber', 'brute'].forEach((k, i) => { const u = 0.14 + i * 0.145, v = 1 - u, x = v * v * a.x + 2 * v * u * m.x + u * u * b.x, y = v * v * a.y + 2 * v * u * m.y + u * u * b.y + 3 * s; ctx.beginPath(); ctx.arc(x, y, 2.3 * s, 0, TAU); ctx.lineWidth = 2.2 * s; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = B.col[k][2]; ctx.fill(); }); ctx.restore();
  }

  /** one of the mob's own kit. me: RABBLE taking their turn (keeps the red headband, tails and all) */
  function decorFor(kind, me) {
    const D = {
      back(ctx, pup, J, a) {
        const B = pal(pup); ctx.globalAlpha = a;
        if (kind === 'dasher') scarf(ctx, pup, J, B);
        if (kind === 'bomber') packBomb(ctx, pup, J, B);
        if (kind === 'brute') fist(ctx, J, J.hB, J.eB, B.iron[1]);
        ctx.globalAlpha = 1;
      },
      hair(ctx, pup, J, a) {
        const B = pal(pup); ctx.globalAlpha = a;
        if (B.suit) { if (me) { band(ctx, pup, J, B, true); if (!(pup.flash > 0)) goldMask(ctx, pup, J); } fedora(ctx, J, B, B.col[kind][2]); } else {
          if (me || kind === 'punk') band(ctx, pup, J, B, me);
          if (kind === 'slinger') cap(ctx, J, B, me ? 0.12 : 0);
        }
        ctx.globalAlpha = 1;
      },
      weapon(ctx, pup, J, a) {
        const B = pal(pup); ctx.globalAlpha = a;
        if (B.suit && !(pup.flash > 0)) suitFront(ctx, pup, J, B, B.col[kind][2]);
        if (kind === 'dasher') collar(ctx, J, B);
        ctx.globalAlpha = 1;
      },
      front(ctx, pup, J, a) {
        const B = pal(pup); ctx.globalAlpha = a;
        if (B.suit && kind !== 'brute') cuff(ctx, J.hF, J.eF, J.s);
        if (kind === 'guard') heldShield(ctx, pup, J, B);
        if (kind === 'brute') fist(ctx, J, J.hF, J.eF, B.iron[0]);
        ctx.globalAlpha = 1;
      },
    };
    return D;
  }
  /** all of them at once: the shield slung on the back, the scarf, one iron fist, the cap over the headband, a bomb on the belt */
  const DECOR = {
    back(ctx, pup, J, a) {
      const B = pal(pup), s = J.s, f = J.facing; ctx.globalAlpha = a;
      const mx = (J.neck.x + J.hip.x) / 2, my = (J.neck.y + J.hip.y) / 2, r = Math.atan2(J.hip.x - J.neck.x, J.hip.y - J.neck.y);
      shieldShape(ctx, mx - f * 9 * s, my + 1 * s, s * 0.66, -f, B, -r + f * 0.2, 3);
      if (B.suit) overcoat(ctx, pup, J); else scarf(ctx, pup, J, B, 0.95);
      fist(ctx, J, J.hB, J.eB, B.iron[1], 0.8);
      ctx.globalAlpha = 1;
    },
    hair(ctx, pup, J, a) {
      const B = pal(pup); ctx.globalAlpha = a;
      band(ctx, pup, J, B, true); if (B.suit && !(pup.flash > 0)) goldMask(ctx, pup, J);
      if (B.suit) fedora(ctx, J, B, B.band, 0.16); else cap(ctx, J, B, 0.2);
      ctx.globalAlpha = 1;
    },
    weapon(ctx, pup, J, a) {
      const B = pal(pup), s = J.s, f = J.facing; ctx.globalAlpha = a;
      if (B.suit && !(pup.flash > 0)) suitFront(ctx, pup, J, B, B.band); else if (!(pup.flash > 0)) stitches(ctx, J);
      if (B.suit) { charms(ctx, pup, J, B); furCollar(ctx, pup, J); } else collar(ctx, J, B);
      const w = Math.sin(pup.t * 5) * 1.2 * s;
      bombAt(ctx, J.hip.x - f * 6 * s + w, J.hip.y + 5 * s, 6.6 * s, f, B, 0.03);
      ctx.globalAlpha = 1;
    },
    front(ctx, pup, J, a) { if (pal(pup).suit) { ctx.globalAlpha = a; cuff(ctx, J.hF, J.eF, J.s); ctx.globalAlpha = 1; } },
  };

  // =====================================================================
  // the others: little extras that run, jump and pile up
  // =====================================================================
  const MDEF = new WeakMap();
  /** a member of the mob, as something a puppet can wear */
  function mobDef(kind, B) {
    let T = MDEF.get(B); if (!T) MDEF.set(B, (T = {}));
    const c = B.col[kind];
    return T[kind] || (T[kind] = { id: 'rabble_' + kind, RB: B, style: { color: c[0], colorBack: c[1], glowRGB: '160,154,144', width: WIDTH[kind] }, colors: { main: c[0], light: '#eee8dc', dark: c[1] }, poses: { idle: kind === 'guard' ? K.guard : K.idle }, decor: decorFor(kind, false) });
  }
  class Mate {
    constructor(kind, B, scale) {
      this.k = kind; this.p = new SL.Puppet(mobDef(kind, B), (scale || 0.8) * (kind === 'brute' ? 1.28 : 1));
      this.x = 0; this.y = 0; this.f = 1; this.vx = 0; this.vy = 0; this.ph = Math.random() * 6; this.t = Math.random() * 6; this.g = true; this.a = 1; this.tmp = new Array(14).fill(0); this.gone = false; this.off = Math.random();
    }
    at(x, y, f) { this.x = x; this.y = y; if (f) this.f = f; this.g = y >= -1; this.p.resetRoot = true; this.p.snap(this.k === 'guard' ? K.guard : K.idle); return this; }
    pose(p, k) { this.p.set(p, k || 14); }
    /** run toward tx at speed v. True once there */
    run(dt, tx, v) {
      const d = tx - this.x, s = Math.min(Math.abs(d), v * dt);
      if (Math.abs(d) > 2) this.f = d > 0 ? 1 : -1;
      this.x += Math.sign(d) * s; this.ph += (dt * v * 0.045) / this.p.scale;
      SL.runPose(this.tmp, this.ph, 1); if (this.k === 'guard') { this.tmp[2] = 1.35; this.tmp[3] = 0.5; }
      this.p.set(this.tmp, 60); this.g = true;
      return Math.abs(d) < 6;
    }
    idle(dt, base) { const b = Math.sin(this.t * 5 + this.off * 6); SL.copyPose(this.tmp, base || (this.k === 'guard' ? K.guard : K.idle)); this.tmp[0] += b * 0.03; this.tmp[3] += b * 0.08; this.tmp[7] -= 0.1 * (b + 1); this.tmp[9] -= 0.08 * (b + 1); this.p.set(this.tmp, 14); }
    /** jumping up and down with their arms in the air */
    cheer(dt, fl) {
      const c = (this.t * 1.9 + this.off) % 1, h = Math.sin(Math.min(1, c / 0.62) * Math.PI);
      this.y = (fl || 0) - Math.max(0, h) * (26 + 22 * this.off); this.g = h < 0.05; this.p.set(h > 0.1 ? K.cheerA : K.cheerB, 20);
    }
    /** in the air until they land. True on the ground */
    fall(dt, fl) { fl = fl || 0; this.vy += 2500 * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.g = false; if (this.y >= fl && this.vy > 0) { this.y = fl; this.vy = 0; this.g = true; return true; } return false; }
    tick(dt) { this.t += dt; this.p.alpha = this.a; this.p.place(this.x, this.y, this.f, this.g); this.p.update(dt); }
    draw(ctx) { if (this.a > 0.01) this.p.draw(ctx); }
  }
  /** any number of them, each doing whatever step(q, dt, m) says. own: somebody else moves it along (a scene the ents don't tick in) */
  class Gang {
    constructor(f, layer, own) { this.kind = 'fx'; this.owner = f; this.layer = layer || 'front'; this.own = !!own; this.L = []; this.t = 0; this.dead = false; this.fn = null; this.over = null; }
    add(kind, x, y, face, scale) { const q = new Mate(kind, pal(this.owner), scale).at(x, y, face); this.L.push(q); return q; }
    update(dt, m) { if (!this.own) this.step(dt, m); }
    step(dt, m) {
      this.t += dt; if (this.fn) this.fn(dt, m);
      for (let i = this.L.length - 1; i >= 0; i--) { const q = this.L[i]; if (q.step) q.step(q, dt, m); q.tick(dt); if (q.gone) this.L.splice(i, 1); }
    }
    draw(ctx, m) { for (const q of this.L) q.draw(ctx); if (this.over) this.over(ctx, m); }
  }
  const poof = (x, y, rgb, n) => { for (let i = 0; i < (n || 8); i++) FX.add({ type: 'smoke', x: x + U.rand(-14, 14), y: y + U.rand(-34, 34), vx: U.rand(-190, 190), vy: U.rand(-150, 60), drag: 3, life: U.rand(0.25, 0.45), size: U.rand(8, 15), size1: 22, color: Math.random() < 0.5 ? rgb : '244,240,232', alpha: 0.9 }); };

  // =====================================================================
  // taking turns
  // =====================================================================
  const rootOf = (d) => (d && (d.rbRoot || (d.id === 'rabble' ? d : null))) || null;
  const FDEF = new WeakMap();
  function formDef(root, id) {
    let T = FDEF.get(root); if (!T) FDEF.set(root, (T = {}));
    if (T[id]) return T[id];
    const S = FORMS[id], B = root.RB || PAL, c = B.col[id];
    return (T[id] = Object.assign({}, root, {
      rbRoot: root, form: id, skinKey: (root.skinKey || '') + '#' + id,
      style: Object.assign({}, root.style, { parts: null, color: c[0], colorBack: c[1], width: WIDTH[id] }),
      ghostColor: c[0], elementRGB: B.rgb[id], trailRGB: B.rgb[id],
      stats: Object.assign({}, root.stats, S.stats), dash: Object.assign({}, root.dash, S.dash),
      poses: Object.assign({}, root.poses, S.poses), ai: Object.assign({}, root.ai, S.ai), bounce: S.bounce || root.bounce,
      combo: S.combo, air: S.air, decor: decorFor(id, true),
    }));
  }
  /** the CPU brain measures its owner's jab once, at the start of the fight: tell it who's fighting now */
  function brain(f) {
    const c = f.ctrl; if (!c || !c.prof) return;
    const j = f.def.combo[0].hits[0];
    c.prof = f.def.ai; c.atkStart = j ? j.t : 0.08; c.reach = j ? j.ox + j.hw + 13 : 170;
  }
  /** become one of them (or 'all': everybody at once again) */
  function become(f, id, T, quiet) {
    const root = rootOf(f.def); if (!root) return;
    const d = id === 'all' ? root : formDef(root, id), was = f.form;
    f.form = id; f.formT = T || FORM_T;
    if (id === 'guard') { f.pup.shN = 4; f.pup.shT = 0; }
    if (f.def === d) return;
    if (f.origDef === undefined) f.origDef = root;
    f.def = d; f.pup.def = d; f.pup.style = d.style; brain(f);
    if (quiet || was === undefined) return;
    f.pup.flash = 0.07;
    poof(f.x, f.y - 56, (root.RB || PAL).rgb[id === 'all' ? 'punk' : id], id === 'all' ? 5 : 9);
    Au().play('pop', id === 'all' ? 0.4 : 0.8);
  }

  // ---------------- blows ----------------
  const hit = (t, life, ox, oy, hw, hh, dmg, kb, more) => Object.assign({ t, life, ox, oy, hw, hh, dmg, kb, stun: 0.42 }, more);
  const seg = (dur, cancel, a, b, t, hits, more) => Object.assign({ dur, cancel, lunge: 90, keys: [[0, a], [Math.max(0, t - 0.03), a], [t + 0.01, b, E.out], [dur * 0.62, b], [dur, K.idle]], hits, trail: 'handF', trailT: [Math.max(0, t - 0.04), t + 0.1] }, more);

  /** a stone, thrown hard. big: the last of the string */
  function pebble(f, o) {
    o = o || {};
    const q = f.opp, x = f.x + f.facing * 26, y = f.y - (o.oy || 88), v = o.v || 1150, dx = Math.max(60, Math.abs(q.x - x)), T = Math.min(0.55, dx / v), r = o.r || 9;
    f.proj(Object.assign({
      x, y, vx: f.facing * v, vy: U.clamp((q.center().y + (o.dy || 0) - y) / T - 450 * T, -520, 620), gravity: 900, r, life: 0.75, dmg: 13, kb: [130, -20], stun: 0.42, basic: true, clashable: true, spin: U.rand(-14, 14),
      onDie(p) { FX.debris(p.x, p.y, o.r ? 7 : 4, '150,142,130'); FX.dust(p.x, p.y, 2); if (o.r) Au().play('crumble', 0.4); },
      render(ctx, p) {
        const s = p.r / 11;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * p.spin); ink(ctx, 2.6);
        ctx.beginPath(); ctx.moveTo(-12 * s, 2 * s); ctx.lineTo(-6 * s, -11 * s); ctx.lineTo(6 * s, -10 * s); ctx.lineTo(13 * s, 0); ctx.lineTo(6 * s, 11 * s); ctx.lineTo(-7 * s, 10 * s); ctx.closePath();
        ctx.fillStyle = '#b7afa2'; ctx.fill(); ctx.stroke(); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-4 * s, -8 * s); ctx.lineTo(1 * s, 0); ctx.lineTo(-3 * s, 7 * s); ctx.stroke();
        ctx.restore();
      },
    }, o));
    Au().play('throw', 0.7);
  }
  /** what a bomb does when it goes off. R: how far; o: the blow */
  function blast(f, x, y, R, o) {
    const m = f.m, k = R / 150;
    FX.ring(x, y, { r0: 20 * k, r1: R * 1.2, life: 0.32, color: '242,106,27', w: 14 * k + 2 }); FX.ring(x, y, { r0: 8, r1: R * 0.8, life: 0.22, color: '255,255,255', w: 9 * k + 1 });
    FX.fireBurst(x, y, Math.round(24 * k), 540 * k + 80, 0.6 + 0.7 * k); FX.debris(x, y, Math.round(10 * k), '60,58,64');
    if (y > -70) { FX.decal(x, 0, 90 * k, 'scorch', 5); FX.rockBurst(x, y, Math.round(8 * k), 420, 0.9, 0); }
    m.cam.shake(4 + 12 * k); Au().play('boom', 0.5 + 0.6 * k);
    if (o) m.addHitbox(Object.assign({ owner: f, x, y, hw: R, hh: R * 0.85, life: 0.08, element: 'grit', clash: false, heavy: true, launch: true, stun: 0.5 }, o));
  }
  /** a little bomb, tossed: goes off on whatever it touches */
  function tossBomb(f, T, o) {
    o = o || {};
    const q = f.opp, B = pal(f), x = f.x + f.facing * 22, y = f.y - 84, d = U.clamp((q.x - x) * f.facing, 70, 420), g = 1700;
    f.proj(Object.assign({
      x, y, vx: (f.facing * d) / T, vy: (-10 - y + Math.min(0, q.y) * 0.8) / T - 0.5 * g * T, gravity: g, r: 10, life: T + 0.7, dmg: 4, kb: [40, -40], stun: 0.3, clashable: false, noCombo: true, basic: true,
      onDie(p, m) { blast(f, p.x, Math.min(p.y, -14), o.R || 66, { dmg: o.pow || 14, kb: o.kbx || [150, -260], launch: !!o.fin, heavy: !!o.fin, basic: true, fin: !!o.fin }); },
      render(ctx, p) { bombAt(ctx, p.x, p.y, 10, f.facing, B, 0.6); },
    }, o));
    Au().play('throw', 0.6);
  }

  const airHit = (keys, h, more) => Object.assign({ dur: 0.42, cancel: 0.28, grav: 0.55, keys, hits: h ? [h] : [] }, more);
  /** every one of them: how they stand, how fast they are, and their own string of blows */
  const FORMS = {
    dasher: {
      stats: { speed: 670, jump: 1180 }, dash: { speed: 1650, dur: 0.17, cd: 0.3, air: 2 }, poses: { runArms: [-1.1, 0.4, -1.4, 0.5] }, ai: { range: [40, 90] }, bounce: 9,
      combo: [
        seg(0.22, 0.1, K.idle, K.knee1, 0.05, [hit(0.05, 0.05, 40, -62, 38, 36, 12, [110, -20])], { trail: 'footF', lunge: 170 }),
        seg(0.22, 0.1, K.knee1, K.knee2, 0.05, [hit(0.05, 0.05, 40, -62, 38, 36, 12, [110, -20])], { trail: 'footB', lunge: 170 }),
        seg(0.28, 0.13, K.kneeA, K.kick, 0.08, [hit(0.08, 0.06, 58, -70, 46, 34, 15, [170, -30])], { trail: 'footF', lunge: 170 }),
        seg(0.26, 0.12, K.knee2, K.knee1, 0.06, [hit(0.06, 0.05, 42, -64, 40, 38, 13, [110, -20])], { trail: 'footF', lunge: 170 }),
        seg(0.5, 0.3, K.kneeA, K.flip, 0.1, [hit(0.1, 0.09, 46, -88, 48, 66, 22, [230, -840], { launch: true, heavy: true })], { trail: 'footF', lunge: 120 }),
      ],
      air: airHit([[0, K.kneeA], [0.07, K.kick, E.out], [0.42, PO.fall]], hit(0.07, 0.16, 48, -46, 48, 40, 17, [220, 260]), { trail: 'footF', trailT: [0.03, 0.2] }),
    },
    slinger: {
      stats: { speed: 545 }, ai: { range: [230, 430], poke: [220, 460] },
      combo: [
        seg(0.3, 0.15, K.throwA, K.throwB, 0.08, [], { lunge: 0, fx(f) { if (f.at(0.08)) pebble(f); } }),
        seg(0.3, 0.15, K.swingA, K.cross, 0.08, [], { lunge: 0, trail: 'handB', fx(f) { if (f.at(0.08)) pebble(f, { oy: 76 }); } }),
        seg(0.3, 0.15, K.throwA, K.throwB, 0.08, [], { lunge: 0, fx(f) { if (f.at(0.08)) pebble(f, { dmg: 14 }); } }),
        seg(0.56, 0.38, K.slamA, K.throwB, 0.15, [], { lunge: 0, trail: 'hands', fx(f) { if (f.at(0.15)) { pebble(f, { r: 17, v: 980, dmg: 26, kb: [420, -520], launch: true, heavy: true, fin: true }); f.m.cam.shake(3); } } }),
      ],
      air: airHit([[0, K.throwA], [0.09, K.throwB, E.out], [0.42, PO.fall]], null, { grav: 0.4, fx(f) { if (f.at(0.09)) pebble(f, { dmg: 15, kb: [150, 200] }); } }),
    },
    guard: {
      stats: { speed: 475 }, poses: { idle: K.guard, runArms: [1.35, 0.5, 0.7, 1.5], block: P(0.05, 0.2, 1.4, 0.7, 1.0, 1.9, 0.6, -0.8, -0.5, -0.4) }, ai: { range: [40, 100] },
      combo: [
        seg(0.27, 0.13, K.guard, K.bashB, 0.06, [hit(0.06, 0.06, 50, -62, 44, 46, 17, [160, -20])], { trail: null, lunge: 170 }),
        seg(0.29, 0.14, K.bashB, K.cross, 0.07, [hit(0.07, 0.06, 56, -78, 44, 34, 18, [150, -20])], { trail: 'handB' }),
        seg(0.54, 0.34, K.bashA, K.bashB, 0.13, [hit(0.13, 0.09, 54, -58, 48, 56, 30, [540, -400], { launch: true, heavy: true })], { trail: null, lunge: 420, fx(f) { if (f.at(0.13)) Au().play('clang', 0.5); } }),
      ],
      air: airHit([[0, K.bashA], [0.09, K.slamB, E.out], [0.42, PO.fall]], hit(0.09, 0.14, 34, -28, 48, 50, 20, [120, 620], { heavy: true })),
    },
    bomber: {
      stats: { speed: 590 }, ai: { range: [130, 290], poke: [130, 320] },
      combo: [
        seg(0.34, 0.18, K.throwA, K.throwLo, 0.09, [], { lunge: 0, fx(f) { if (f.at(0.09)) tossBomb(f, 0.3); } }),
        seg(0.34, 0.18, K.swingA, K.throwLo, 0.09, [], { lunge: 0, fx(f) { if (f.at(0.09)) tossBomb(f, 0.3); } }),
        seg(0.62, 0.42, K.slamA, K.throwB, 0.16, [], { lunge: 0, trail: 'hands', fx(f) { if (f.at(0.16)) tossBomb(f, 0.36, { r: 15, R: 96, pow: 25, kbx: [300, -640], fin: true, render(ctx, p) { bombAt(ctx, p.x, p.y, 15, f.facing, pal(f), 0.8); } }); } }),
      ],
      air: airHit([[0, K.curl], [0.09, K.throwLo, E.out], [0.42, PO.fall]], null, { grav: 0.35, fx(f) { if (f.at(0.09)) tossBomb(f, 0.26, { pow: 17 }); } }),
    },
    brute: {
      stats: { speed: 430, jump: 1000 }, dash: { speed: 1150, dur: 0.22, cd: 0.7, air: 1 }, ai: { range: [50, 120] }, bounce: 3.5, armor: true,
      combo: [
        seg(0.38, 0.2, K.swingA, K.swingB, 0.13, [hit(0.13, 0.07, 50, -58, 44, 44, 23, [240, -20], { stun: 0.5 })], { lunge: 160, fx: heave(0.13) }),
        seg(0.4, 0.21, K.swingB, K.cross, 0.14, [hit(0.14, 0.07, 52, -58, 44, 44, 25, [240, -20], { stun: 0.5 })], { trail: 'handB', lunge: 160, fx: heave(0.14) }),
        seg(0.74, 0.5, K.slamA, K.slamB, 0.24, [hit(0.24, 0.1, 50, -36, 56, 56, 40, [340, -820], { launch: true, heavy: true, guardBreak: true, stun: 0.55 })], { trail: 'hands', lunge: 120, fx(f) { if (f.at(0.24)) { FX.rockBurst(f.x + f.facing * 74, -4, 10, 420, 1, 0); FX.decal(f.x + f.facing * 74, 0, 90, 'crack', 4); f.m.cam.shake(9); Au().play('quake', 0.6); } } }),
      ],
      air: airHit([[0, K.slamA], [0.12, K.press, E.out], [0.7, K.press]], hit(0.12, 0.45, 10, -22, 46, 40, 28, [160, 560], { heavy: true, once: true, stun: 0.55 }), { dur: 0.7, cancel: 0.5, grav: 1.25 }),
    },
  };
  function heave(t) { return (f) => { if (f.at(t)) { f.m.cam.shake(4); Au().play('whoosh', 0.7); } }; }

  // ---------------- everybody at once: a street fighter's string ----------------
  const combo = [
    seg(0.24, 0.11, K.idle, K.jab, 0.05, [hit(0.05, 0.05, 56, -84, 42, 30, 14, [120, -20])]),
    seg(0.26, 0.12, K.jab, K.cross, 0.06, [hit(0.06, 0.05, 60, -84, 44, 32, 16, [140, -20])], { trail: 'handB' }),
    seg(0.34, 0.17, K.swingA, K.swingB, 0.1, [hit(0.1, 0.06, 58, -72, 50, 40, 20, [190, -40])], { lunge: 160 }),
    seg(0.56, 0.36, K.clapA, K.clapB, 0.13, [hit(0.13, 0.08, 46, -92, 52, 64, 27, [230, -860], { launch: true, heavy: true })], { trail: 'hands', fx(f) { if (f.at(0.13)) { const J = f.pup.J; FX.ring((J.hF.x + J.hB.x) / 2, J.hF.y, { r0: 6, r1: 70, life: 0.2, color: '255,255,255', w: 5 }); Au().play('clap', 1); f.m.cam.shake(4); } } }),
  ];
  const air = airHit([[0, K.slamA], [0.09, K.slamB, E.out], [0.42, PO.fall]], hit(0.09, 0.12, 40, -34, 50, 50, 18, [170, 560], { heavy: true }), { trail: 'hands', trailT: [0.04, 0.2] });

  // =====================================================================
  // the crew
  // =====================================================================
  const STRIKE = { punk: K.swingB, dasher: K.kneeB, slinger: K.throwB, guard: K.bashB, bomber: K.clapB, brute: K.slamB };
  class Crew {
    constructor(f) { this.kind = 'fx'; this.layer = 'back'; this.owner = f; this.L = []; this.dead = false; this.t = 0; this.gy = 0; this.cd = 0; this.lost = 0; this.sheet = 1; }
    get n() { return this.L.reduce((s, q) => s + (q.mode !== 'flee'), 0); }
    has(k) { return this.L.some((q) => q.k === k && q.mode !== 'flee'); }
    add(k) {
      const f = this.owner; if (this.has(k)) return;
      const q = new Mate(k, pal(f), 0.72 * (f.size || 1) / (f.rbBig || 1)).at(f.x - f.facing * 14, f.y, f.facing);
      q.mode = 'hop'; q.vx = -f.facing * U.rand(140, 260); q.vy = -U.rand(520, 660); q.y -= 10; this.L.push(q);
      const n = this.n, full = n >= TURN.length;
      say(q.x - f.facing * 40, f.y - 128, full ? 'EVERYBODY\'S HERE!' : n + ' OF 5', full ? '#ffd75a' : '#ffffff', full ? 34 : 22);
      Au().play(full ? 'cheer' : 'pop', full ? 0.8 : 0.6);
    }
    /** a string landed: in they go, one after another */
    pile(o) {
      if (this.cd > 0) return;
      let i = 0;
      for (const q of this.L) if (q.mode === 'follow' || q.mode === 'hop') { q.mode = 'wait'; q.wt = 0.05 + i++ * 0.085; q.o = o; }
      if (i) { this.cd = CREW_CD; if (i > 1) say(this.owner.x, this.owner.y - 178, 'GET \'EM!', '#ffffff', 22 + i * 2); }
    }
    /** knocked off your feet: whoever has been here longest has had enough */
    lose() {
      if (this.lost > 0) return; const q = this.L.find((v) => v.mode !== 'flee'); if (!q) return;
      this.lost = 1.4; this.flee(q);
    }
    flee(q) { const f = this.owner, o = f.opp; q.mode = 'flee'; q.ft = 0; q.f = o && o.x > q.x ? -1 : 1; q.vy = -380; q.vx = q.f * 220; q.y = Math.min(q.y, this.gy) - 2; }
    /** they've all gone off in the stampede */
    empty() { for (const q of this.L) { poof(q.x, q.y - 40, '244,240,232', 3); q.gone = true; } this.L.length = 0; }
    update(dt, m) {
      const f = this.owner, live = m.fighters.indexOf(f) >= 0 && rootOf(f.def);
      if (!live) { for (const q of this.L) poof(q.x, q.y - 40, '244,240,232', 3); this.dead = true; return; }
      this.t += dt; this.cd -= dt; this.lost -= dt;
      if (f.onGround) this.gy = f.y;
      const pl = f.onGround && f.plat, hide = !!m.kill || f.hp <= 0; let i = 0;
      this.sheet = U.damp(this.sheet, m.kill ? 0 : 1, 10, dt);
      for (let j = this.L.length - 1; j >= 0; j--) {
        const q = this.L[j]; q.a = this.sheet;
        if (hide && q.mode !== 'flee' && !m.kill) this.flee(q);
      }
      for (const q of this.L) {
        if (q.mode === 'flee') {
          q.ft += dt; if (!q.g) q.fall(dt, 0); else q.run(dt, q.x + q.f * 900, 620);
          if (!q.g) q.pose(K.cower, 16);
          q.a = Math.min(q.a, U.clamp((1.5 - q.ft) * 3, 0, 1)); if (q.ft > 1.5) q.gone = true;
        } else if (q.mode === 'wait') { q.wt -= dt; q.f = q.o.x > q.x ? 1 : -1; q.pose(PO.crouch, 24); if (q.wt <= 0) { q.mode = 'in'; q.u = 0; q.x0 = q.x; q.y0 = q.y; Au().play('whoosh', 0.35); } } else if (q.mode === 'in') {
          const o = q.o, d = U.sign(o.x - q.x0) || f.facing, tx = o.x - d * 26, ty = Math.min(0, o.y + 14);
          q.u += dt / 0.15; const u = Math.min(1, q.u);
          q.f = d; q.x = U.lerp(q.x0, tx, u); q.y = U.lerp(q.y0, ty, u) - Math.sin(u * Math.PI) * 46; q.g = false; q.pose(K.kneeA, 40);
          if (u >= 1) {
            q.p.snap(STRIKE[q.k]); q.mode = 'out'; q.vx = -d * U.rand(120, 260); q.vy = -U.rand(380, 520);
            if (o.hp > 0 && m.phase === 'fight') m.addHitbox({ owner: f, x: o.x - d * 16, y: o.y - 56, hw: 46, hh: 52, life: 0.05, dmg: q.k === 'brute' ? 9 : 6, kb: [70, -320], stun: 0.36, noCombo: true, clash: false, element: 'grit', crew: true, kbDir: d });
          }
        } else if (q.mode === 'out' || q.mode === 'hop') { if (q.fall(dt, this.gy)) q.mode = 'follow'; q.pose(q.mode === 'out' ? STRIKE[q.k] : PO.jump, 16); } else {
          // trotting along behind
          let tx = f.x - f.facing * (58 + i * 34); if (pl) tx = U.clamp(tx, f.plat.x + 8, f.plat.x + f.plat.w - 8); tx = U.clamp(tx, 22, m.arena.width - 22);
          const d = Math.abs(tx - q.x); q.y = U.damp(q.y, this.gy, 18, dt);
          if (d > 20 || (q.going && d > 8)) { q.going = true; q.run(dt, tx, U.clamp(d * 5, 260, 1100)); } else { q.going = false; q.f = f.facing; q.g = true; if (f.state === 'victory' || m.phase === 'ult' && f.state === 'ult' || this.n >= TURN.length) q.cheer(dt, this.gy); else q.idle(dt); }
        }
        if (q.mode !== 'flee') i++;
        q.tick(dt);
      }
      for (let j = this.L.length - 1; j >= 0; j--) if (this.L[j].gone) this.L.splice(j, 1);
    }
    draw(ctx) { for (let i = this.L.length - 1; i >= 0; i--) this.L[i].draw(ctx); }
  }
  function crewOf(f) {
    if (!f.crew || f.crew.dead || f.m.ents.indexOf(f.crew) < 0) f.crew = f.m.addEnt(new Crew(f));
    return f.crew;
  }

  /** the lot of them, straight through: whoever is standing there gets run over */
  class Stampede {
    constructor(f, dir) {
      this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.dir = dir; this.t = 0; this.dead = false; this.L = []; this.next = 0; this.n = 0; this.done = false; this.v = 1420;
      for (let i = 0; i < 18; i++) {
        const k = i < 5 ? TURN[i] : U.pick(ALL), q = new Mate(k, pal(f), U.rand(0.74, 0.94)).at(f.x - dir * (150 + i * 40 + U.rand(-14, 14)), U.rand(0, 7), dir);
        q.v = this.v * U.rand(0.95, 1.06); q.hp = Math.random() < 0.3; this.L.push(q);
      }
    }
    update(dt, m) {
      const f = this.owner, d = this.dir, o = m.opp(f); this.t += dt; let lo = 1e9, hi = -1e9;
      for (const q of this.L) {
        q.run(dt, q.x + d * 900, q.v); q.f = d; if (q.hp) { q.y = -Math.abs(Math.sin(q.t * 9)) * 34; q.g = q.y > -3; }
        q.a = this.t < 0.12 ? this.t / 0.12 : U.clamp((1.5 - this.t) * 5, 0, 1); q.tick(dt); lo = Math.min(lo, q.x); hi = Math.max(hi, q.x);
      }
      if (Math.random() < dt * 60) FX.dust(U.rand(lo, hi), 0, 2, -d);
      if (this.t < 1.3) m.cam.shake(5);
      this.next -= dt;
      if (this.next <= 0 && !this.done && m.phase === 'fight') {
        this.next = 0.1; const x = (lo + hi) / 2, hw = (hi - lo) / 2 + 12, in1 = o && o.x > lo - 30 && o.x < hi + 30 && o.y > -150;
        const tail = o ? (d > 0 ? o.x - lo : hi - o.x) : 0, last = this.n > 0 && (this.n >= 7 || tail < 230 || !in1);
        const bx = { owner: f, x, y: -48, hw, hh: 62, life: 0.05, element: 'grit', clash: false, noCombo: true, kbDir: d, stam: true };
        m.addHitbox(Object.assign(bx, last ? { dmg: 26, kb: [560, -620], launch: true, heavy: true, stun: 0.55 } : { dmg: 8, kb: [230, -30], stun: 0.4 }));
        if (in1 || last) this.n++; if (last) this.done = true;
        Au().play('land', 0.5);
      }
      if (this.t > 1.5) this.dead = true;
    }
    draw(ctx) { for (const q of this.L) q.draw(ctx); }
  }
  function stampede(f) {
    const C = crewOf(f); C.empty();
    f.m.addEnt(new Stampede(f, f.facing));
    say(f.x, f.y - 200, 'STAMPEDE!', '#ffd75a', 44); f.m.flash('255,255,255', 0.2); Au().play('cheer', 0.9); Au().play('rumble', 1);
  }

  // =====================================================================
  // specials: one turn each
  // =====================================================================
  const H = (f, h) => Object.assign({ element: 'grit', clash: false }, h);
  function step(f, id) { become(f, id); f.vx *= 0.3; if (crewOf(f).n >= TURN.length) stampede(f); }
  const near = (f, i) => { const a = abilities[i].ai.range, d = Math.abs(f.opp.x - f.x); return d >= a[0] && d <= a[1]; };
  /** a special that has landed lets the next one step straight in (or a string, or a jump). 1: it did; 2: over, go on with what was pressed */
  function tag(f, minT) {
    if (!f.d.landed || f.st < minT) return 0;
    if (!f.buf && f.ctrl && f.ctrl.L && f !== f.m.player && !f.d.asked) {
      f.d.asked = true;
      if (Math.random() < f.ctrl.L.abil * 0.4) { const L = [0, 1, 2, 3, 4].filter((i) => i !== f.abI && f.cds[i] <= 0 && f.abilityOK(i) && near(f, i)); if (L.length) f.buf = { a: 'ab', i: U.pick(L), t: 0.2 }; }
    }
    const b = f.buf; if (!b) return 0;
    if (b.a === 'ab' && b.i !== f.abI && f.cds[b.i] <= 0 && f.abilityOK(b.i)) {
      f.buf = null; if (f.ab.cancel) f.ab.cancel(f, f.m); f.grav = 1; f.armor = 0; f.pup.trailOn = null; f.startAbility(b.i);
      return 1;
    }
    return b.a === 'atk' || (b.a === 'jump' && f.jumps > 0) ? 2 : 0;
  }

  const IC = {
    /** a stickman's head and body to hang an icon on */
    line(ctx, s, w, pts) { ctx.lineWidth = w * s; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0] * s, p[1] * s) : ctx.moveTo(p[0] * s, p[1] * s))); ctx.stroke(); },
    dot(ctx, s, x, y, r) { ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, TAU); ctx.fill(); },
  };

  const abilities = [
    {
      id: 'knee', name: 'Flying Knee', cd: 4,
      desc: 'DASHER\'s turn: fast, with double air dashes and a five-hit string of knees and kicks. Comes in flying, knee first, and bounces up off whoever it hits.',
      icon(ctx, s) { IC.dot(ctx, s, 0.02, -0.3, 0.11); IC.line(ctx, s, 0.09, [[-0.02, -0.16], [-0.12, 0.1], [0.2, 0.0], [0.16, 0.26]]); IC.line(ctx, s, 0.09, [[-0.12, 0.1], [-0.34, 0.24]]); IC.line(ctx, s, 0.05, [[-0.44, -0.2], [-0.2, -0.2]]); IC.line(ctx, s, 0.05, [[-0.48, -0.05], [-0.26, -0.05]]); },
      ai: { range: [80, 350], w: 1.1 },
      start(f) { step(f, 'dasher'); Au().play('whoosh', 0.6); },
      update(f, t, dt, m) {
        if (t < 0.11) { f.pose(K.kneeA, 40); f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround) { f.vy *= 0.8; } return false; }
        if (f.at(0.11)) {
          f.face(); const up = f.opp.y < -90; f.onGround = false; f.plat = null; f.y -= 2; f.vy = up ? -620 : -250; f.vx = f.facing * 1200; f.grav = 0.35; f.pup.trailOn = 'footF'; f.ghost(0.25); Au().play('dash', 0.8);
          f.hitbox(H(f, { ox: 30, oy: -60, hw: 38, hh: 48, life: 0.25, dmg: 28, kb: [230, -620], launch: true, stun: 0.45, join: 'dasher' }));
        }
        f.pose(K.kneeB, 40);
        if (f.d.landed && !f.d.up) { f.d.up = true; f.vx = f.facing * 210; f.vy = -520; f.grav = 0.9; f.jumps = Math.max(1, f.jumps); }
        const g = tag(f, 0.2); if (g) return g === 2;
        return t >= 0.42 || (t > 0.2 && f.onGround);
      },
    },
    {
      id: 'rocks', name: 'Rock Throw', cd: 5,
      desc: 'SLINGER\'s turn: three good-sized rocks, one after another. While it lasts, your string is thrown too: pebbles from right across the stage, and a boulder to end on.',
      icon(ctx, s) { IC.line(ctx, s, 0.07, [[-0.4, 0.36], [-0.3, 0.05], [-0.08, -0.1]]); for (const [x, y, r] of [[0.02, -0.18, 0.09], [0.2, -0.26, 0.11], [0.32, -0.02, 0.15]]) IC.dot(ctx, s, x, y, r); },
      ai: { range: [170, 620], w: 1 },
      start(f) { step(f, 'slinger'); },
      update(f, t, dt) {
        if (f.onGround) f.vx = U.damp(f.vx, 0, 10, dt); else f.vy = Math.min(f.vy, 120);
        for (let i = 0; i < 3; i++) if (f.at(0.13 + i * 0.12)) { f.face(); pebble(f, { r: 13, v: 1080, dmg: 13, kb: [120, -60], stun: 0.5, basic: false, join: 'slinger', dy: i ? U.rand(-16, 16) : 0 }); f.pup.snap(K.throwB); }
        const u = ((t - 0.13) % 0.12) / 0.12; f.pose(t < 0.13 || (t < 0.37 && u > 0.45) ? K.throwA : K.throwB, 34);
        const g = tag(f, 0.39); if (g) return g === 2;
        return t >= 0.56;
      },
    },
    {
      id: 'bash', name: 'Shield Bash', cd: 6,
      desc: 'GUARD\'s turn: up goes the shield, then forward behind it, straight through a guard. As long as GUARD is up front the shield stops the next four blows from that side by itself.',
      icon(ctx, s) { ctx.beginPath(); ctx.moveTo(-0.08 * s, -0.36 * s); ctx.quadraticCurveTo(0.2 * s, -0.34 * s, 0.24 * s, -0.2 * s); ctx.lineTo(0.22 * s, 0.12 * s); ctx.quadraticCurveTo(0.14 * s, 0.3 * s, -0.08 * s, 0.4 * s); ctx.closePath(); ctx.fill(); IC.line(ctx, s, 0.06, [[-0.42, -0.14], [-0.2, -0.14]]); IC.line(ctx, s, 0.06, [[-0.46, 0.04], [-0.2, 0.04]]); IC.line(ctx, s, 0.06, [[-0.42, 0.22], [-0.2, 0.22]]); },
      ai: { range: [0, 230], w: 1, gb: true },
      start(f) { step(f, 'guard'); f.armor = 1; Au().play('clang', 0.3); },
      update(f, t, dt, m) {
        if (t < 0.17) { f.vx = U.damp(f.vx, 0, 14, dt); f.pose(K.bashA, 36); return false; }
        if (f.at(0.17)) { f.face(); f.vx = f.facing * 1050; f.ghost(0.2); Au().play('dash', 0.8); FX.dust(f.x, f.y, 7, -f.facing); f.hitbox(H(f, { ox: 44, oy: -58, hw: 40, hh: 56, life: 0.2, dmg: 32, kb: [520, -480], launch: true, heavy: true, guardBreak: true, stun: 0.5, join: 'guard' })); }
        f.vx = U.damp(f.vx, 0, t < 0.36 ? 2.2 : 12, dt); f.pose(K.bashB, 40); if (t > 0.36) f.armor = 0;
        if (f.d.landed && !f.d.hit) { f.d.hit = true; f.vx *= 0.25; Au().play('clang', 1); m.cam.shake(9); }
        const g = tag(f, 0.27); if (g) return g === 2;
        return t >= 0.56;
      },
      cancel(f) { f.armor = 0; },
    },
    {
      id: 'fuse', name: 'Short Fuse', cd: 8,
      desc: 'BOMBER\'s turn: runs at the foe with the fuse lit and goes off (attack sets it off early). It costs a little health; then the next one drops in to carry on. For a while your string is small bombs.',
      icon(ctx, s) { IC.dot(ctx, s, -0.04, 0.12, 0.25); IC.line(ctx, s, 0.06, [[0.08, -0.14], [0.16, -0.26], [0.26, -0.24]]); for (let i = 0; i < 6; i++) { const a = i * 1.047; IC.line(ctx, s, 0.045, [[0.3 + Math.cos(a) * 0.07, -0.26 + Math.sin(a) * 0.07], [0.3 + Math.cos(a) * 0.15, -0.26 + Math.sin(a) * 0.15]]); } },
      ai: { range: [0, 260], w: 0.9 },
      start(f) { step(f, 'bomber'); f.pup.lit = true; f.armor = 1; Au().play('fuse', 0.9); },
      update(f, t, dt, m) {
        const d = f.d;
        if (!d.off) {
          const o = f.opp, w = f === m.player && f.in.mx ? f.in.mx : U.sign(o.x - f.x);
          f.vx = U.damp(f.vx, w * 640, 9, dt); f.facing = U.sign(f.vx) || f.facing; f.runPh += dt * 17;
          SL.runPose(TMP, f.runPh, 1); TMP[2] = 2.6; TMP[3] = 1.4; TMP[4] = 2.4; TMP[5] = 1.5; f.pup.set(TMP, 40);
          if (Math.floor(t * (8 + t * 30)) !== Math.floor((t - dt) * (8 + t * 30))) { f.pup.flash = 0.04; Au().play('click', 0.5); }
          const set = (f.buf && f.buf.a === 'atk') || (f !== m.player && Math.abs(o.x - f.x) < 56 && Math.abs(o.y - f.y) < 90);
          if (t < 0.6 && !(t > 0.12 && set)) return false;
          d.off = true; d.at = t; f.buf = null; f.armor = 0; f.pup.lit = false;
          f.hp = Math.max(1, f.hp - Math.round(f.maxHp * 0.018)); f.hpGhost = Math.max(f.hp, f.hpGhost || 0);
          blast(f, f.x, f.y - 50, 145, { dmg: 54, kb: [430, -760], spin: 8, join: 'bomber' });
          m.hitstop = Math.max(m.hitstop, 0.05); d.fx = f.x;
          // a hat (well, a headband) is all that's left
          FX.add({ type: 'streak', x: f.x, y: f.y - 90, vx: -f.facing * 120, vy: -620, ay: 1200, drag: 0.6, life: 0.7, size: 7, color: '217,54,43', add: false });
        }
        const u = t - d.at;
        f.inv = Math.max(f.inv, 0.06);
        if (u < 0.2) { f.pup.alpha = 0; f.vx = 0; f.vy = 0; f.grav = 0; return false; }
        if (!d.drop) { d.drop = true; f.pup.alpha = 1; f.y = -430; f.x = U.clamp(d.fx - f.facing * 60, 40, m.arena.width - 40); f.vy = 300; f.onGround = false; f.plat = null; f.grav = 1.1; f.pup.resetRoot = true; f.pup.snap(PO.fall); Au().play('whoosh', 0.8); say(f.x, -300, 'NEXT!', '#ffffff', 28); }
        f.vx = U.damp(f.vx, f.in.mx * 380, 8, dt); f.pose(PO.fall, 14);
        const g = tag(f, d.at + 0.32); if (g) return g === 2;
        return u > 0.3 && f.onGround;
      },
      cancel(f) { f.pup.lit = false; f.armor = 0; f.pup.alpha = 1; },
    },
    {
      id: 'slam', name: 'Ground Slam', cd: 9,
      desc: 'BRUTE\'s turn: half as big again, slow, and light blows don\'t stop you. Both iron fists come down: it breaks a guard and sends a wave along the floor each way.',
      icon(ctx, s) { ctx.fillRect(-0.2 * s, -0.36 * s, 0.4 * s, 0.34 * s); ctx.fillRect(-0.14 * s, -0.06 * s, 0.28 * s, 0.16 * s); IC.line(ctx, s, 0.06, [[-0.44, 0.34], [-0.24, 0.2], [-0.1, 0.34], [0.06, 0.18], [0.22, 0.34], [0.44, 0.2]]); },
      ai: { range: [0, 210], w: 1, gb: true, ground: true }, ground: true,
      start(f) { step(f, 'brute'); f.armor = 2; Au().play('charge', 0.5); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        if (t < 0.34) { f.pose(K.slamA, 20); if (f.at(0.1)) Au().play('creak', 0.7); return false; }
        if (f.at(0.34)) {
          f.face(); const x = f.x + f.facing * 82;
          f.hitbox(H(f, { ox: 54, oy: -34, hw: 66, hh: 60, life: 0.08, dmg: 44, kb: [260, -840], launch: true, heavy: true, guardBreak: true, stun: 0.6, join: 'brute' }));
          for (const d of [-1, 1]) OV.groundWave(f, d, { dmg: 18, join: 'brute', vx: d * 760 });
          FX.rockBurst(x, -4, 18, 560, 1.2, 0); FX.decal(x, 0, 140, 'crack', 6); FX.dust(x, 0, 12); m.cam.shake(16); m.hitstop = Math.max(m.hitstop, 0.05); Au().play('quake', 1); Au().play('heavy', 0.8);
        }
        f.pose(K.slamB, 40); if (t > 0.5) f.armor = 0;
        const g = tag(f, 0.46); if (g) return g === 2;
        return t >= 0.78;
      },
      cancel(f) { f.armor = 0; },
    },
  ];

  // =====================================================================
  // the ultimate: everybody in
  // =====================================================================
  /** places in a heap of people: seven along the bottom, two on top */
  const HEAP = [];
  [7, 6, 5, 4, 2].forEach((n, r) => { for (let i = 0; i < n; i++) HEAP.push({ x: (i - (n - 1) / 2) * 36 + (r % 2) * 6, y: -r * 32, r: ((i * 37 + r * 53) % 7 - 3) * 0.34 }); });
  const SPRAWL = [PO.launched, K.curl, K.press, PO.hurt, K.cheerA, PO.down];
  /** jump from wherever they are onto their place in the heap */
  function climb(q, dt, x0, S, T) {
    q.u = (q.u || 0) + dt / T; const u = Math.min(1, q.u);
    if (q.sx === undefined) { q.sx = q.x; q.sy = q.y; }
    q.x = U.lerp(q.sx, x0 + S.x, u); q.y = U.lerp(q.sy, S.y - 6, u) - Math.sin(u * Math.PI) * (70 - S.y * 0.4); q.g = false; q.pose(K.kneeA, 24);
    return u >= 1;
  }
  function heaped(q, S, wob) { SL.copyPose(q.tmp, SPRAWL[(q.id0 || 0) % SPRAWL.length]); q.tmp[10] = S.r + Math.sin(q.t * 13 + q.off * 9) * 0.1 * wob; q.p.set(q.tmp, 16); q.g = false; }

  const ultimate = {
    name: 'Everybody In', kanji: '総出',
    desc: 'One whistle and the whole mob comes over the horizon. They pile onto the foe until there\'s a hill of them, RABBLE climbs up on top to celebrate, and somebody notices that the fuse is lit. Once per match, at 50% health or lower.',
    icon(ctx, s) { for (const [x, y] of [[-0.3, 0.3], [-0.1, 0.3], [0.1, 0.3], [0.3, 0.3], [-0.2, 0.12], [0, 0.12], [0.2, 0.12], [-0.1, -0.06], [0.1, -0.06], [0, -0.26]]) IC.dot(ctx, s, x, y, 0.1); },
    start(c, m) {
      const f = c.f, o = c.o; become(f, 'all', 0.1);
      o.setState('ultVictim', true); o.vx = o.vy = 0; m.gradeT.dark = 0.3;
      c.d = { dir: U.sign(o.x - f.x) || f.facing, n: 0, land: 0, x0: 0, wob: 1, freeze: false };
      const G = (c.d.G = m.addEnt(new Gang(f, 'front'))); G.over = (ctx) => heapOver(ctx, G);
      c.d.x0 = U.clamp(o.x, 190, m.arena.width - 190);
      Au().play('chime', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.dir, at = (q) => t - dt < q && t >= q, x0 = d.x0, top = -5 * 32 - 4;
      f.facing = d.up ? f.facing : D; o.facing = -D;
      if (!d.boom) { o.x = U.damp(o.x, x0, 6, dt); o.y = U.damp(o.y, 0, 9, dt); o.onGround = o.y > -2; }
      // fingers in the mouth, and a whistle
      if (t < 0.85) {
        f.pose(K.whistle, 14); o.pup.set(PO.look, 8);
        if (at(0.3)) { const J = f.pup.J; for (let i = 0; i < 3; i++) FX.ring(J.head.x + D * 14, J.head.y, { r0: 6, r1: 80 + i * 60, life: 0.35 + i * 0.12, color: '255,255,255', w: 4 }); Au().play('chime', 1.3); Au().play('screech', 0.35); }
        if (at(0.55)) { Au().play('rumble', 1); m.cam.shake(4); }
        m.focus = { x: f.x + D * 60, y: -110, z: 1.35, k: 5 }; return false;
      }
      // here they come, from both sides
      if (d.n < HEAP.length && t >= 0.85 + d.n * 0.062) {
        const i = d.n++, S = HEAP[i], s = i % 2 ? 1 : -1, q = d.G.add(i === HEAP.length - 1 ? 'bomber' : i > 12 ? U.pick(ALL.slice(0, 4)) : i % 6 === 5 ? 'brute' : U.pick(ALL), x0 + s * U.rand(760, 900), U.rand(0, 5), -s, U.rand(0.78, 0.92));
        q.id0 = i; q.S = S; q.v = U.rand(1250, 1500);
        q.step = (w, dt2) => {
          if (d.boom) { w.fall(dt2, 40); w.pose(PO.launched, 20); w.tmp2 = (w.tmp2 || 0) + dt2 * w.spin; SL.copyPose(w.tmp, PO.launched); w.tmp[10] = w.tmp2; w.p.set(w.tmp, 40); w.a = U.clamp(1.2 - (t0(c) - d.boomT), 0, 1); return; }
          if (!w.on) { if (!w.jump) { w.run(dt2, x0 + S.x, w.v); if (Math.abs(w.x - x0 - S.x) < 150) w.jump = true; return; } if (climb(w, dt2, x0, S, 0.17)) { w.on = true; d.land++; d.hit = true; } return; }
          w.x = x0 + S.x; w.y = S.y - 6; heaped(w, S, d.freeze ? 0 : 1); if (d.freeze) w.p.k = 0;
        };
      }
      if (d.hit && !d.boom) { d.hit = false; if (d.land % 2 === 0) m.ultHit(c, 10, { stop: 0.012, shake: 6, sfx: d.land % 4 ? 'punch' : 'thunk' }); else Au().play('thunk', 0.6); FX.dust(x0 + U.rand(-90, 90), 0, 2); }
      o.pup.set(d.land > 2 ? PO.down : PO.hurt2, 10);
      if (t < 2.75) { f.pose(t < 1.5 ? K.point : K.cheerB, 12); m.cam.shake(3); m.focus = { x: x0, y: -150, z: 1.0, k: 4 }; return false; }
      // RABBLE goes up to stand on top of it
      if (!d.up) { d.up = true; d.fx = f.x; Au().play('jump', 1); }
      const u = U.clamp((t - 2.75) / 0.42, 0, 1);
      if (!d.boom) { f.x = U.lerp(d.fx, x0, u); f.y = U.lerp(0, top, u) - Math.sin(u * Math.PI) * 120; f.onGround = u >= 1; }
      if (u < 1) { f.pose(PO.jump, 20); m.focus = { x: x0, y: -190, z: 1.05, k: 5 }; return false; }
      if (t < 3.6) { f.y = top - Math.abs(Math.sin((t - 3.17) * 11)) * 20; f.pose(K.cheerA, 20); if (at(3.2)) Au().play('cheer', 1); m.focus = { x: x0, y: -210, z: 1.15, k: 5 }; return false; }
      // ...oh
      if (t < 4.25) {
        if (at(3.6)) { d.freeze = true; d.G.lit = true; Au().play('fuse', 1); m.gradeT.dark = 0.45; say(x0, top - 190, '!', '#ffffff', 60); }
        f.y = top; f.pose(K.peek, 20); m.focus = { x: x0, y: -210, z: 1.45, k: 5 }; return false;
      }
      if (!d.boom) {
        d.boom = true; d.boomT = t; m.gradeT.dark = 0;
        for (const q of d.G.L) { const a = Math.atan2(q.y - 40, q.x - x0 + U.rand(-30, 30)), v = U.rand(700, 1400); q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v * 0.9 - 300; q.spin = U.rand(-16, 16); }
        d.G.lit = false;
        blast(f, x0, -60, 270, null); blast(f, x0 - 60, -120, 150, null); FX.fireBurst(x0, -70, 40, 900, 1.8);
        m.flash('255,240,210', 0.9); m.impact(x0, -80, 0.16); m.cam.shake(28); Au().play('heavy', 1);
        d.vx = -D * 330; d.vy = -760; f.pup.flash = 0.2;
        m.ultFinish(c, 118, D * 620, -900);
      }
      // everybody lands somewhere
      const w = t - d.boomT;
      if (f.y < 0 || d.vy < 0) { d.vy += 2100 * dt; f.x = U.clamp(f.x + d.vx * dt, 40, m.arena.width - 40); f.y = Math.min(0, f.y + d.vy * dt); f.onGround = f.y >= 0; SL.copyPose(TMP, f.onGround ? PO.land : PO.launched); if (!f.onGround) TMP[10] = -w * 11; f.pup.set(TMP, 40); if (f.onGround) { FX.dust(f.x, 0, 8); Au().play('land', 1); f.facing = D; } } else f.pose(w < 1.05 ? PO.land : K.shrug, 10);
      m.focus = { x: (f.x + o.x) / 2, y: -140, z: 0.92, k: 3 };
      if (w > 1.45) { d.G.dead = true; return true; }
      return false;
    },
  };
  const t0 = (c) => c.t;
  /** the fuse at the top of the heap */
  function heapOver(ctx, G) {
    if (!G.lit) return; const q = G.L[G.L.length - 1]; if (!q) return;
    q.p.lit = true; const x = q.x, y = q.y - 70;
    if (Math.random() < 0.8) FX.add({ type: 'ember', x, y, vx: U.rand(-140, 140), vy: U.rand(-220, -30), ay: 700, life: 0.3, size: 5, color: '255,210,90' });
  }

  // =====================================================================
  // THE CPU's plan: whoever isn't here yet goes next
  // =====================================================================
  function think(ai, f, o, c) {
    const C = crewOf(f), L = [], full = C.n >= TURN.length;
    if (Math.random() < 0.3) {
      for (let i = 0; i < 5; i++) {
        if (!ai.ok(i)) continue; const a = abilities[i].ai;
        if (c.dist < a.range[0] || c.dist > a.range[1] || (a.ground && !f.onGround)) continue;
        L.push(i); if (!full && !C.has(TURN[i])) L.push(i, i);
      }
      if (L.length) { ai.press('ab', U.pick(L)); return true; }
    }
    // a thrower who's been closed down backs off, or hits back
    if ((f.form === 'slinger' || f.form === 'bomber') && c.dist < 120 && f.dashCd <= 0 && Math.random() < 0.3) { ai.mx = -c.dir; ai.moveT = 0.25; ai.press('dash'); return true; }
    return false;
  }

  // =====================================================================
  // the fighter
  // =====================================================================
  const c0 = PAL.col;
  const RABBLE = {
    id: 'rabble', name: 'RABBLE', title: 'Everybody at Once', kanji: '群', element: 'grit',
    elementRGB: '207,74,44', ghostColor: 'rgb(207,74,44)', trailRGB: '240,187,46', RB: PAL,
    bio: 'Nobody in a mob ever gets a name. One of them came close to winning a fight once, ran out of breath, and the next one stepped in and carried on. Then the next. Nobody noticed. They sewed themselves one coat, one headband and one entry form, and have been taking turns ever since. They still haven\'t agreed on who is the left arm.',
    unlock: {
      hint: 'Reach wave 20 in THE MOB (ARCADE on the title menu).',
      note: 'Any fighter and any level will do. It\'s yours the moment wave 20 starts.',
      tease: 'Twenty waves, and they keep coming back for more. Some of them have started to talk it over...',
    },
    style: { color: c0.punk[0], colorBack: c0.punk[1], glowRGB: '207,74,44', width: 6.2, parts: { head: c0.punk[0], torso: c0.brute[0], armF: c0.dasher[0], armB: c0.slinger[0], legF: c0.guard[0], legB: c0.bomber[0] } },
    colors: { main: '#cf4a2c', light: '#ffe2c4', dark: '#3a2420' },
    stats: { hp: 1240, speed: 560, jump: 1090, toughness: 0.94 },
    dash: { speed: 1350, dur: 0.18, cd: 0.48, air: 1 },
    ai: { range: [40, 95], abilityRate: 1.0, retreat: 0.08, dashRate: 1.4, counter: 2, think },
    poses: { idle: K.idle, cutin: K.whistle, charge: K.whistle, portrait: K.portrait, victory: K.victory, runArms: [0.9, 1.6, 0.2, 1.8] },
    combo, air, abilities, ultimate, K, decor: DECOR,
    /** GUARD's shield: stops blows from in front by itself, until it's had enough */
    parry(f, h, src, m, px, py) {
      if (f.form !== 'guard' || !(f.pup.shN > 0) || h.chip || f.isHit() || f.state === 'block' || !src || (f.state === 'attack' && f.st > 0.12 && f.st < 0.3)) return undefined;
      const from = h.kind === 'proj' ? h.x - h.vx * 0.05 : src.x, side = U.sign(from - f.x) || 1;
      if (side !== f.facing) return undefined;
      const P0 = f.pup; P0.shN -= h.guardBreak ? 9 : 1; P0.shT = 0.15;
      if (P0.shN <= 0) { P0.shN = 0; FX.debris(f.x + f.facing * 26, f.y - 58, 14, '93,120,150'); Au().play('shatter', 0.7); if (h.guardBreak) return undefined; }
      f.vx = -side * 190; f.inv = Math.max(f.inv, 0.08);
      FX.sparks(px, py, 10, '255,236,170', side > 0 ? 0 : Math.PI, 1.4, 600); Au().play('clang', 0.6); m.hitstop = Math.max(m.hitstop, 0.03);
      if (h.kind !== 'proj' && !src.noStag) src.vx = side * 220;
      return 'block';
    },
    onDealHit(f, o, h, dmg, m) {
      if (h.join) { crewOf(f).add(h.join); if (f.d && f.state === 'ability') f.d.landed = true; }
      if (h.fin && h.basic && !h.crew) crewOf(f).pile(o);
    },
    onHurt(f, src, h) { if (h.launch && f.crew) f.crew.lose(); },
    ambient(f, dt) {
      if (!f.m) { preview(f, dt); return; }
      if (f.form === undefined) { f.form = f.def.form || 'all'; f.formT = 0; f.rbBig = 1; }
      const root = rootOf(f.def), S = FORMS[f.form], P0 = f.pup;
      if (P0.shT > 0) P0.shT -= dt;
      if (P0.lit && f.state !== 'ability') P0.lit = false;
      // done with their turn
      if (f.form !== 'all' && f.m.phase === 'fight') { f.formT -= dt; if (f.formT <= 0 && (f.isFree() || f.state === 'down')) become(f, 'all'); } else if (f.form !== 'all' && f.state === 'victory' && !f.rbKeep) become(f, 'all');
      // BRUTE's size, on top of whatever size they already were (light blows don't stop it mid-swing)
      const was = f.rbBig, want = f.form === 'brute' ? f.rbGrow || 1.36 : 1;
      f.rbBig = Math.abs(want - was) < 0.004 ? want : U.damp(was, want, 13, dt);
      if (f.rbBig !== was) { const k = ((f.size || 1) / was) * f.rbBig; f.size = Math.abs(k - 1) < 0.001 ? 1 : k; P0.scale = f.size; }
      if (S && S.armor && f.state === 'attack') { f.armor = Math.max(f.armor, 1); f.rbArm = true; } else if (f.rbArm) { f.rbArm = false; if (f.state !== 'ability') f.armor = 0; }
      if (f.rbIn && f.state !== 'intro') { f.rbIn.dead = true; f.rbIn = null; P0.alpha = 1; }
      crewOf(f);
      if (f.hp > 0 && root && f.form === 'dasher' && f.state === 'run' && Math.random() < dt * 14) FX.add({ type: 'line', x: f.x - f.facing * 20, y: f.y - U.rand(20, 100), vx: -f.vx * 0.2, rot: f.facing > 0 ? 0 : Math.PI, len: 30, life: 0.14, size: 2.5, color: '255,255,255', add: false });
    },
    dashFx(f) { f.ghost(0.16); },
    /** five of them come running, and jump into the coat */
    intro(f, tmp, t, dt) {
      if (!f.m) { SL.copyPose(tmp, K.idle); return; }
      let G = f.rbIn;
      if (!G || t < G.last) {
        if (G) G.dead = true;
        G = f.rbIn = f.m.addEnt(new Gang(f, 'front', true));
        TURN.forEach((k, i) => { const q = G.add(k, f.x - f.facing * (330 + i * 74), 0, f.facing, 0.8); q.i = i; });
      }
      G.last = t;
      const IN = 0.42;
      for (const q of G.L) {
        const at = IN + q.i * 0.09;
        if (t < at) q.run(dt, f.x - f.facing * 40, 330 + 74 * q.i + 420); else { q.g = false; q.y = -Math.sin(Math.min(1, (t - at) / 0.16) * Math.PI) * 60; q.x = U.damp(q.x, f.x, 22, dt); q.pose(K.kneeA, 30); if (t > at + 0.16) { q.gone = true; poof(f.x, f.y - 60, pal(f).rgb[q.k], 4); f.pup.flash = 0.04; Au().play('pop', 0.5 + q.i * 0.1); } }
      }
      G.step(dt, f.m);
      f.pup.alpha = t < IN + 0.16 ? 0 : 1;
      SL.copyPose(tmp, t < IN + 0.6 ? K.cower : K.victory);
      if (f.at(IN + 0.6)) { f.pup.flash = 0.08; FX.ring(f.x, f.y - 60, { r0: 10, r1: 100, life: 0.3, color: pal(f).suit ? '190,40,66' : '207,74,44', w: 6 }); Au().play('clash', 0.6); }
    },
    victory(f, tmp, t, dt) {
      const hop = Math.abs(Math.sin(t * 5.4));
      SL.copyPose(tmp, t < 0.35 ? K.idle : K.victory); if (t >= 0.35) { tmp[12] -= hop * 18; tmp[7] -= (1 - hop) * 0.35; tmp[9] -= (1 - hop) * 0.35; }
      if (!f.m || !f.at) return;
      cheerUp(f, 9);
      const G = f.rbCheer; if (G) G.step(dt || 1 / 60, f.m);
      if (f.at(0.5)) Au().play('cheer', 0.9);
      if (f.m.fighters && Math.random() < (dt || 0.016) * 26) FX.add({ type: 'petal', x: f.x + U.rand(-330, 330), y: f.y - U.rand(330, 420), vx: U.rand(-40, 40), vy: U.rand(60, 150), life: 3, size: U.rand(4, 7), rot: Math.random() * 6, vr: U.rand(-6, 6), color: U.pick(['217,54,43', '240,187,46', '77,130,184', '147,161,61', '146,102,189', '255,255,255']) });
    },
  };
  /** everybody comes running to jump about round the winner. now: they're already here */
  function cheerUp(f, n, now) {
    if (f.rbCheer) return f.rbCheer;
    const G = (f.rbCheer = f.m.addEnt(new Gang(f, 'back', true))), W = f.m.arena.width, C = f.crew; if (C) C.empty();
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? 1 : -1, r = 104 + Math.floor(i / 2) * 50 + U.rand(-8, 8), q = G.add(ALL[((i >> 1) + (i % 2) * 3 + 1) % 6], U.clamp(f.x + s * (now ? r : 700 + i * 40), -120, W + 120), 0, -s, U.rand(0.76, 0.88));
      q.to = f.x + s * r; q.v = U.rand(760, 980); q.gy = -1 - (i % 3) * 3;
      q.step = (w, dt) => { if (!w.in) { w.y = w.gy; if (w.run(dt, w.to, w.v)) w.in = true; return; } w.f = f.x > w.x ? 1 : -1; w.cheer(dt, w.gy); };
    }
    return G;
  }
  /** on the menus: everybody gets a go at being looked at */
  function preview(S, dt) {
    const p = S.pup || S.p; if (!p || !p.def) return; const root = rootOf(p.def); if (!root) return;
    S.rbT = (S.rbT === undefined ? -2.4 : S.rbT) + dt;
    const n = S.rbT < 0 ? 0 : 1 + (Math.floor(S.rbT / 1.5) % 7), id = n === 0 || n > 5 ? 'all' : TURN[n - 1];
    if (S.rbF === id) return; S.rbF = id;
    if (S.rbScale === undefined) S.rbScale = p.scale;
    const d = id === 'all' ? root : formDef(root, id); p.def = d; p.style = d.style; p.shN = 4; p.flash = 0.07; p.scale = S.rbScale * (id === 'brute' ? 1.12 : 1);
  }

  SL.Roster.push(RABBLE);
  // ---------------- blocking: everybody gets a shield up (guards.js) ----------------
  if (SL.Guards) SL.Guards.set.rabble = {
    p: P(0.22, 0.05, 1.3, 0.6, 1.0, 1.0, 0.95, -1.35, -0.4, -0.85), snd: ['clang', 0.5], cx: 62, firm: 0.5,
    up(g) { Au().play('clang', 0.25); const q = g.at(48, 0); FX.dust(q.x, q.y, 4, g.f.facing); },
    front(c, g, f) {
      const B = pal(f), k = g.k, u = (i) => { const v = Math.max(0, Math.min(1, g.u * 1.5 - i * 0.25)); return v; }, j = (i) => Math.sin(g.t * 7 + i * 2) * 1.2 + (g.n % 3 === i ? -6 * k : 0);
      const arm = (x0, y0, x, y, col) => { c.lineCap = 'round'; for (const [q, w] of [['#1c1b1f', 9], [col, 6]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x) / 2 - 4, (y0 + y) / 2 + 10, x, y); c.stroke(); } };
      const cr = Math.min(3, Math.floor(g.n / 2));
      if (u(2) > 0) { arm(4, -46, 34, -104 * u(2), B.col.slinger[0]); shieldShape(c, 38 + j(2), -110 * u(2), 0.92, 1, B, -1.25, 4 - cr, k > 0.7 && g.n % 3 === 2); }
      if (u(1) > 0) { arm(10, -30, 56, -44, B.col.dasher[0]); shieldShape(c, 62 + j(1), -6 - 42 * u(1), 1.02, 1, B, 0.06, 4 - cr, k > 0.7 && g.n % 3 === 1); }
      arm(12, -40, 38, -52, B.col.punk[0]); shieldShape(c, 42 + j(0), -54 * u(0), 1.2, 1, B, 0.02, 4 - cr, k > 0.7 && g.n % 3 === 0);
    },
    hit(Q) { FX.sparks(Q.x, Q.y, 11, '255,236,170', Q.dir > 0 ? 0 : Math.PI, 1.2, 700 * Q.p); SL.Guards.thr(Q, 'shard', 4, ['93,120,150', '207,74,44'], { s: 6 }); },
  };
  SL.RabbleKit = { K, PAL, pal, Mate, Gang, TURN, ALL, mobDef, bombAt, become, rootOf, formDef, FORMS };

  // =====================================================================
  // the champion skin: MOB BOSS
  // =====================================================================
  const BOSS = {
    suit: true, hat: '#24222b',
    col: { punk: ['#3a3844', '#282630', '#c8313f'], dasher: ['#4a3a62', '#342846', '#e8bd4a'], slinger: ['#3f4736', '#2c3226', '#a3c247'], guard: ['#2f435c', '#203043', '#6fb1ea'], bomber: ['#26232a', '#19171c', '#ff7a2e'], brute: ['#562d32', '#3b1e22', '#f3eee2'] },
    rgb: { punk: '190,40,66', dasher: '226,180,70', slinger: '143,174,63', guard: '111,177,234', bomber: '255,122,46', brute: '190,40,66' },
    band: '#c8313f', scarf: '#f3eee2', cap: '#24222b', bomb: '#e0b13c', iron: ['#e8bd4a', '#b98a2c'], shield: '#2d2a35', trim: '#e0b13c',
  };
  SL.Skins.designs = SL.Skins.designs || {};
  SL.Skins.designs.rabble = () => ({
    skinName: 'MOB BOSS', RB: BOSS,
    style: { color: '#2b2932', colorBack: '#1c1a21', parts: { head: '#34323d', torso: '#2b2932', armF: '#2b2932', armB: '#1f1d25', legF: '#2b2932', legB: '#1f1d25' } },
    colors: { main: '#a3243b', light: '#ffe9c2', dark: '#17151a' },
    fx: ['74,14,30', '200,49,63', '255,214,130'], fxFilter: null,
  });

  // =====================================================================
  // THE KILLS
  // =====================================================================
  const kat = (k, t) => k.pt < t && k.t >= t;
  const span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1);
  const focus = (m, x, y, z, kk) => { m.focus = { x, y, z, k: kk || 5 }; };
  function kfall(f, dt, m) {
    if (f.y < 0 || f.vy < 0) { f.vy += 2600 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y >= 0) { f.y = 0; f.vy = 0; FX.dust(f.x, 0, 5); } } else { f.vx = U.damp(f.vx, 0, 8, dt); f.x += f.vx * dt; }
    f.x = U.clamp(f.x, 60, m.arena.width - 60); f.onGround = f.y >= 0;
  }
  /** a hat on its own, tumbling through the air */
  function looseHat(ctx, x, y, rot, s, B) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const J = { head: { x: 0, y: SKH * s * 0.8 }, fw: { x: 1, y: 0 }, facing: 1, s };
    if (B.suit) fedora(ctx, J, B, B.band, 0); else cap(ctx, J, B, 0); ctx.restore();
  }
  const D8 = [[0, 0], [-30, 0], [30, 0], [-14, -30], [16, -30], [-34, -28], [2, -58], [34, -28], [0, -88]];

  /** the quick one: they land on the foe one at a time... and then somebody notices the fuse */
  function killStep(k, dt, m) {
    const f = k.f, o = k.o, d = k.d, B = pal(f);
    if (kat(k, 0.01)) {
      become(f, 'all', 9); d.dir = U.sign(o.x - f.x) || f.facing; d.n = 0; d.sq = 0; d.x0 = U.clamp(o.x, 150, m.arena.width - 150); d.fx0 = U.clamp(d.x0 - d.dir * 190, 70, m.arena.width - 70);
      d.G = m.addEnt(new Gang(f, 'front')); d.hat = { on: false, x: 0, y: 0, r: 0 };
      d.G.over = (ctx) => {
        if (d.bomb) bombAt(ctx, d.x0, -22, 20, 1, B, 0.9);
        if (d.hat.on) looseHat(ctx, d.hat.x, d.hat.y, d.hat.r, 1, B);
      };
    }
    const D = d.dir; f.facing = D; o.facing = -D;
    if (k.t < 0.7) {
      kfall(o, dt, m); kfall(f, dt, m); if (k.t > 0.15) { f.x = U.damp(f.x, d.fx0, 8, dt); o.x = U.damp(o.x, d.x0, 6, dt); }
      o.pup.set(o.onGround ? PO.kneel : PO.launched, 12); f.pose(K.whistle, 14);
      if (kat(k, 0.35)) { const J = f.pup.J; for (let i = 0; i < 2; i++) FX.ring(J.head.x + D * 14, J.head.y, { r0: 6, r1: 90 + i * 70, life: 0.35 + i * 0.1, color: '255,255,255', w: 4 }); Au().play('chime', 1.3); }
      focus(m, (f.x + o.x) / 2, -120, 1.25, 4); return false;
    }
    o.x = d.x0; o.y = 0; o.onGround = true;
    // down they come
    if (d.n < D8.length && k.t >= 0.7 + d.n * 0.115) {
      const i = d.n++, S = D8[i], q = d.G.add(i === 8 ? 'bomber' : i === 4 ? 'brute' : ALL[i % 6 === 4 ? 0 : i % 6], d.x0 + S[0] + U.rand(-12, 12), -780, i % 2 ? 1 : -1, 0.84);
      q.S = S; q.vy = 700; q.id0 = i; q.vx = 0; q.r0 = U.rand(-2, 2);
      q.step = (w, dt2) => {
        if (d.run) {
          // every man for himself
          if (w.w0 === undefined) { w.w0 = U.rand(0, 0.1); w.s = w.S[0] === 0 ? (w.id0 % 2 ? 1 : -1) : Math.sign(w.S[0]); w.vx = w.s * U.rand(180, 380); w.vy = -U.rand(180, 420); w.f = w.s; }
          w.w0 -= dt2; if (w.w0 > 0) return; if (!w.g) { w.fall(dt2, 0); w.pose(PO.jump, 20); } else w.run(dt2, w.x + w.s * 900, 760); return;
        }
        if (!w.on) {
          w.vy += 2400 * dt2; w.y += w.vy * dt2; w.g = false; SL.copyPose(w.tmp, K.press); w.p.set(w.tmp, 30);
          if (w.y >= w.S[1] - 14) { w.y = w.S[1] - 14; w.on = true; d.sq = Math.min(1, d.sq + 0.125); m.cam.shake(7 + d.n); FX.dust(d.x0 + U.rand(-50, 50), 0, 4); Au().play(w.k === 'brute' ? 'quake' : 'thunk', 0.9); Au().play('punch', 0.4); }
          return;
        }
        w.x = d.x0 + w.S[0]; if (d.oh) { w.p.set(w.id0 === 8 ? K.peek : PO.look, 14); w.p.k = 14; w.g = false; } else heaped(w, { r: ((w.id0 * 37) % 7 - 3) * 0.3 }, 1);
      };
    }
    if (k.t < 2.75) { o.kv.sy = 1 - 0.72 * d.sq; o.kv.sx = 1 + 0.45 * d.sq; o.kv.cy = 0; o.kv.cx = o.x; o.pup.set(d.sq > 0.2 ? PO.down : PO.kneel, 14); }
    if (k.t < 1.85) { f.pose(k.t < 1.2 ? K.point : K.cheerB, 12); focus(m, d.x0 - D * 60, -110, 1.3, 4); return false; }
    // the one on top looks over his shoulder
    if (kat(k, 1.85)) { d.oh = true; for (const q of d.G.L) if (q.k === 'bomber') q.p.lit = true; Au().play('fuse', 1); say(d.x0, -210, '...', '#ffffff', 40); }
    if (k.t < 2.45) { f.pose(K.shrug, 12); focus(m, d.x0, -130, 1.75, 6); if (kat(k, 2.3)) { say(d.x0, -230, '!!', '#ffd75a', 60); Au().play('chime', 0.6); } return false; }
    if (kat(k, 2.45)) { d.run = true; d.bomb = true; for (const q of d.G.L) if (q.k === 'bomber') q.p.lit = false; Au().play('whoosh', 1); }
    if (k.t < 3.05) { f.pose(K.ears, 18); if (k.t > 2.6) f.x = U.damp(f.x, d.fx0 - D * 30, 5, dt); focus(m, d.x0 - D * 50, -110, 1.3, 5); if (Math.floor(k.t * 14) !== Math.floor(k.pt * 14)) Au().play('tick', 0.8); return false; }
    if (kat(k, 3.05)) {
      d.bomb = false; o.kv.hide = true; o.kv.noShadow = true;
      blast(f, d.x0, -40, 210, null); FX.fireBurst(d.x0, -40, 34, 820, 1.7); FX.decal(d.x0, 0, 150, 'scorch', 12);
      m.flash('255,240,210', 0.8); m.impact(d.x0, -50, 0.12); m.cam.shake(26); Au().play('heavy', 1);
      for (let i = 0; i < 16; i++) FX.add({ type: 'smoke', x: d.x0 + U.rand(-50, 50), y: -U.rand(10, 90), vx: U.rand(-160, 160), vy: U.rand(-260, -60), drag: 1.4, life: U.rand(0.9, 1.7), size: U.rand(14, 26), size1: 50, color: '60,58,64', alpha: 0.75 });
      d.hat = { on: true, x: d.x0, y: -70, r: 0, vx: 0, vy: -1120 }; d.G.L.length = 0;
    }
    // all that comes down again is a hat
    const h = d.hat, J = f.pup.J, land = 4.35;
    if (h.on && !h.home) {
      const u = span(k, 3.05, land), hx = J.head.x, hy = J.head.y - 14; h.x = U.lerp(d.x0, hx, E.inOut(u)); h.y = U.lerp(-70, hy, u) - Math.sin(u * Math.PI) * 340; h.r = (1 - u) * 9 * -D;
      if (k.t >= land) { h.home = true; Au().play('pop', 1); FX.ring(hx, hy, { r0: 4, r1: 40, life: 0.2, color: '255,255,255', w: 4 }); }
    }
    if (h.home) { h.x = J.head.x - J.fw.x * 1 + J.up.x * 11; h.y = J.head.y + J.up.y * 11; h.r = Math.atan2(J.fw.y * D, J.fw.x * D) + 0.12 * D; }
    f.pose(k.t < 3.5 ? K.cower : k.t < land ? PO.look : k.t < land + 0.15 ? PO.land : K.tip, 12);
    focus(m, U.lerp(d.x0, f.x, span(k, 3.4, 4.2)), k.t < 3.9 ? -170 : -100, k.t < 3.9 ? 1.0 : 1.5, 4);
    return k.t >= land + 0.95;
  }

  /** the Grand Final: everybody gets a turn, then they put the bombs down */
  function finaleStep(k, dt, m) {
    const f = k.f, o = k.o, d = k.d, B = pal(f), J = f.pup.J;
    if (kat(k, 0.01)) {
      become(f, 'all', 99); f.rbKeep = true;
      d.dir = U.sign(o.x - f.x) || f.facing; d.x0 = U.clamp(o.x, 420, m.arena.width - 420); d.rot = 0; d.vr = 0; d.bombs = []; d.lit = false; d.toss = 0;
      m.gradeT.dark = 0.2;
      // the rest of them, making a ring
      d.G = m.addEnt(new Gang(f, 'back'));
      for (let i = 0; i < 14; i++) {
        const s = i % 2 ? 1 : -1, r = 300 + Math.floor(i / 2) * 46, q = d.G.add(ALL[((i >> 1) + (i % 2) * 3) % 6], U.clamp(d.x0 + s * (980 + i * 26), -200, m.arena.width + 200), -(i % 3) * 3, -s, U.rand(0.76, 0.86));
        q.to = d.x0 + s * r; q.v = U.rand(820, 1000); q.gy = -(i % 3) * 3; q.i = i;
        q.step = (w, dt2) => crowdStep(w, dt2, k, m);
      }
      d.top = m.addEnt(new Gang(f, 'front'));
      d.top.over = (ctx) => { for (const b of d.bombs) if (b.s > 0) bombAt(ctx, b.x, b.y, 17 * b.s, b.x > d.x0 ? 1 : -1, B, d.lit ? 0.5 : 0); if (d.spark) { ctx.fillStyle = '#ffd75a'; ctx.beginPath(); ctx.arc(d.spark.x, d.spark.y, 5 + Math.random() * 4, 0, TAU); ctx.fill(); } };
      Au().play('cheer', 0.8);
    }
    const D = d.dir, x0 = d.x0;
    /** throw the foe about: from where they are to (x, y) over T seconds, along an arc h high */
    const send = (x, y, T, h, vr) => { d.a = { x: o.x, y: o.y, tx: x, ty: y, T, h, t: 0 }; d.vr = vr; };
    if (d.a) { const a = d.a; a.t += dt; const u = Math.min(1, a.t / a.T); o.x = U.lerp(a.x, a.tx, u); o.y = Math.min(0, U.lerp(a.y, a.ty, u) - Math.sin(u * Math.PI) * a.h); o.onGround = o.y >= -1; if (u >= 1) d.a = null; }
    const spin = () => { d.rot += d.vr * dt; SL.copyPose(TMP, PO.launched); TMP[10] = d.rot; o.pup.set(TMP, 30); };
    const smack = (x, y, big) => { o.pup.flash = 0.07; FX.hitSpark(x, y, D, B.suit ? '255,214,130' : '255,236,190', big ? 2 : 1.3); FX.ring(x, y, { r0: 8, r1: big ? 150 : 90, life: 0.24, color: '255,255,255', w: big ? 9 : 6 }); m.cam.shake(big ? 20 : 11); m.hitstop = Math.max(m.hitstop, big ? 0.12 : 0.07); if (big) m.impact(x, y, 0.08); };
    const turn = (id, name) => { become(f, id, 99); say(f.x, f.y - 190, name, '#ffffff', 34); };
    o.facing = -D;
    if (k.t < 0.85) {
      kfall(o, dt, m); kfall(f, dt, m); o.x = U.damp(o.x, x0, 6, dt); f.x = U.damp(f.x, x0 - D * 130, 7, dt); f.facing = D;
      o.pup.set(o.onGround ? PO.kneel : PO.launched, 12); f.pose(k.t < 0.5 ? K.point : K.swingA, 14); focus(m, x0, -130, 1.05, 3); return false;
    }
    // PUNK: one swing, up off the floor
    if (kat(k, 0.85)) { f.x = o.x - D * 62; f.pup.snap(K.clapB); smack(o.x, -80); send(x0 + D * 30, -210, 0.45, 60, -D * 9); Au().play('heavy', 0.8); }
    if (k.t < 1.3) { spin(); f.pose(K.clapB, 20); focus(m, x0, -170, 1.15, 5); return false; }
    // DASHER: up after them, knee first
    if (kat(k, 1.3)) { turn('dasher', 'DASHER!'); d.fx = f.x; d.fy = f.y; f.ghost(0.4); Au().play('dash', 1); }
    if (k.t < 1.5) { const u = span(k, 1.3, 1.5); f.x = U.lerp(d.fx, o.x - D * 26, u); f.y = U.lerp(d.fy, o.y + 16, u); f.onGround = false; f.pose(u < 0.6 ? K.kneeA : K.kneeB, 40); f.ghost(0.1); spin(); focus(m, x0, -210, 1.2, 6); return false; }
    if (kat(k, 1.5)) { f.pup.snap(K.kneeB); smack(o.x, o.y - 50); send(x0 + D * 60, -370, 0.4, 20, -D * 14); f.vx = -D * 260; f.vy = -260; Au().play('punch', 1); }
    if (k.t < 1.95) { spin(); f.vy += 1500 * dt; f.x += f.vx * dt; f.y = Math.min(0, f.y + f.vy * dt); f.onGround = f.y >= 0; f.pose(PO.fall, 14); focus(m, x0, -235, 0.86, 5); return false; }
    // SLINGER: keeps them up there with rocks
    if (kat(k, 1.95)) { f.y = 0; f.onGround = true; turn('slinger', 'SLINGER!'); d.rk = 0; }
    if (k.t < 3.0) {
      f.y = 0; f.onGround = true; f.x = U.damp(f.x, x0 - D * 190, 8, dt); f.facing = D;
      if (d.rk < 7 && k.t >= 2.05 + d.rk * 0.12) { d.rk++; f.pup.snap(K.throwB); Au().play('throw', 0.8); const q = { x: J.hF.x, y: J.hF.y, tx: o.x, ty: o.y - 50, u: 0, r: Math.random() * 6 }; m.addEnt(rockEnt(f, q, () => { smack(o.x + U.rand(-10, 10), o.y - 50); m.hitstop = Math.min(m.hitstop, 0.025); FX.debris(o.x, o.y - 50, 5, '150,142,130'); Au().play('punch', 0.8); d.vr = -d.vr * 1.05; send(x0 + D * U.rand(40, 80), -370 - U.rand(-12, 12), 0.12, 14, d.vr); })); }
      const u = ((k.t - 2.05) % 0.12) / 0.12; f.pose(u > 0.5 ? K.throwA : K.throwB, 34); if (!d.a) o.y += 40 * dt; spin(); focus(m, x0 - D * 20, -235, 0.86, 4); return false;
    }
    // GUARD: up level with them, and bats them down
    if (kat(k, 3.0)) { turn('guard', 'GUARD!'); d.fx = f.x; Au().play('jump', 1); }
    if (k.t < 3.28) { const u = span(k, 3.0, 3.28); f.x = U.lerp(d.fx, o.x - D * 50, u); f.y = U.lerp(0, o.y, E.out(u)); f.onGround = false; f.pose(K.bashA, 24); spin(); focus(m, x0, -240, 0.86, 6); return false; }
    if (kat(k, 3.28)) { f.pup.snap(K.bashB); Au().play('clang', 1.3); smack(o.x, o.y - 40, true); send(x0 + D * 150, 0, 0.2, 0, D * 16); f.vx = -D * 60; f.vy = -200; d.dn = false; }
    if (k.t < 3.75) {
      spin(); f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.pose(K.bashB, 16);
      if (!d.a && !d.dn) { d.dn = true; o.y = 0; FX.rockBurst(o.x, -4, 14, 480, 1, 0); FX.decal(o.x, 0, 100, 'crack', 9); FX.dust(o.x, 0, 14); m.cam.shake(16); Au().play('quake', 0.8); send(x0 + D * 110, 0, 0.24, 46, D * 10); }
      if (d.dn && !d.a) o.pup.set(PO.down, 20); focus(m, x0 + D * 40, -235, 0.86, 5); return false;
    }
    // BRUTE: from a great height
    if (kat(k, 3.75)) { turn('brute', 'BRUTE!'); f.rbGrow = 1.75; d.fx = f.x; d.fy = f.y; Au().play('charge', 0.8); }
    if (k.t < 4.3) { const u = span(k, 3.75, 4.3), v = u < 0.7 ? E.out(u / 0.7) : 1; f.x = U.lerp(d.fx, o.x - D * 66, v); f.y = u < 0.7 ? U.lerp(d.fy, -320, v) : U.lerp(-320, 0, E.in2((u - 0.7) / 0.3)); f.onGround = false; f.pose(K.slamA, 20); o.pup.set(PO.down, 20); focus(m, o.x - D * 30, -235, 0.84, 5); return false; }
    if (kat(k, 4.3)) { f.y = 0; f.onGround = true; f.pup.snap(K.slamB); d.sq = 1; smack(o.x, -30, true); FX.rockBurst(o.x, -4, 34, 820, 1.6, 0); FX.decal(o.x, 0, 240, 'crack', 14); FX.dust(o.x, 0, 26); m.cam.shake(30); m.flash('255,255,255', 0.5); Au().play('quake', 1.4); Au().play('heavy', 1.2); d.bx = o.x; }
    if (d.sq) { const w = Math.min(1, (k.t - 4.3) / 0.1); o.kv.sy = 1 - 0.62 * w; o.kv.sx = 1 + 0.5 * w; o.kv.cx = o.x; o.kv.cy = 0; o.pup.set(PO.down, 30); }
    if (k.t < 4.95) { f.pose(K.slamB, 20); focus(m, d.bx, -120, 1.15, 6); return false; }
    // BOMBER: everybody brings one
    if (kat(k, 4.95)) { f.rbGrow = 0; turn('bomber', 'BOMBER!'); d.bring = true; d.next = 5.05; d.fx = f.x; }
    if (k.t < 6.35) {
      f.x = U.damp(f.x, d.bx - D * 150, 5, dt); f.facing = D; f.pose(k.t < 6.0 ? K.point : K.fuse, 12);
      if (d.bombs.length < 12 && k.t >= d.next) {
        d.next += 0.09; const i = d.bombs.length, r = i < 6 ? 0 : i < 10 ? 1 : 2, n = [6, 4, 2][r], j = i - [0, 6, 10][r], b = { tx: d.bx + (j - (n - 1) / 2) * 35, ty: -16 - r * 29, s: 1, u: 0 }, q = d.G.L.reduce((a, v) => (!a || (v.thr || 0) < (a.thr || 0) ? v : a), null);
        q.thr = (q.thr || 0) + 1; q.act = 0.3; b.x0 = q.x; b.y0 = q.y - 70; b.x = b.x0; b.y = b.y0; d.bombs.push(b);
      }
      for (const b of d.bombs) if (b.u < 1) { b.u = Math.min(1, b.u + dt / 0.3); b.x = U.lerp(b.x0, b.tx, b.u); b.y = U.lerp(b.y0, b.ty, b.u) - Math.sin(b.u * Math.PI) * 150; if (b.u >= 1) { Au().play('thunk', 0.6); FX.dust(b.x, b.ty + 14, 1); } }
      focus(m, d.bx - D * 20, -130, 1.1, 4); return false;
    }
    // one match, and a walk
    if (kat(k, 6.35)) { d.lit = true; become(f, 'all', 99); Au().play('fuse', 1.2); d.f0 = f.x; d.scat = true; }
    if (k.t < 7.35) {
      const u = span(k, 6.35, 7.35); f.facing = -D; f.x = d.f0 - D * 210 * u; f.runPh += dt * 7; SL.walkPose(TMP, f.runPh); f.pup.set(TMP, 40);
      d.spark = { x: U.lerp(d.f0 + D * 20, d.bx - D * 70, u), y: -3 }; if (Math.random() < dt * 60) FX.add({ type: 'ember', x: d.spark.x, y: -4, vx: U.rand(-80, 80), vy: U.rand(-160, -20), ay: 600, life: 0.3, size: 4, color: '255,200,80' });
      if (Math.floor(k.t * 9) !== Math.floor(k.pt * 9)) Au().play('tick', 0.7);
      focus(m, U.lerp(d.bx, f.x, 0.55), -120, 1.15, 3); return false;
    }
    if (kat(k, 7.35)) {
      d.spark = null; d.bombs.length = 0; o.kv.hide = true; o.kv.noShadow = true; d.sq = 0; m.gradeT.dark = 0;
      blast(f, d.bx, -50, 330, null); blast(f, d.bx - 90, -130, 190, null); blast(f, d.bx + 90, -110, 190, null); FX.fireBurst(d.bx, -90, 60, 1200, 2.4); FX.rockBurst(d.bx, -10, 30, 900, 1.8, 0); FX.decal(d.bx, 0, 300, 'scorch', 16);
      for (let i = 0; i < 34; i++) FX.add({ type: 'smoke', x: d.bx + U.rand(-90, 90), y: -U.rand(10, 200), vx: U.rand(-260, 260), vy: U.rand(-420, -90), drag: 1.2, life: U.rand(1.2, 2.4), size: U.rand(20, 40), size1: 80, color: U.pick(['60,58,64', '88,84,90', '242,130,50']), alpha: 0.8 });
      m.flash('255,240,210', 1); m.impact(d.bx, -90, 0.18); m.cam.shake(40); Au().play('boom', 1.5); Au().play('quake', 1.2); Au().play('heavy', 1);
      f.pup.flash = 0.1;
    }
    if (k.t < 8.15) { f.pose(k.t < 7.55 ? PO.hurt2 : K.shrug, 10); f.facing = -D; focus(m, U.lerp(d.bx, f.x, 0.6), -140, 0.95, 4); return false; }
    // and up on everybody's shoulders
    if (kat(k, 8.15)) { d.carry = true; Au().play('cheer', 1.2); d.cx = f.x; }
    if (k.t < 10.6) {
      const w = k.t - 8.75;
      if (w < 0) { f.pose(K.cheerB, 12); f.facing = -D; } else {
        // three good throws
        const c = w % 0.6, u = c / 0.6, n = Math.floor(w / 0.6), on = n < 3; if (n !== d.toss) { d.toss = n; if (on) { Au().play('cheer', 0.8); Au().play('jump', 0.8); C0(f.x); } }
        const lift = Math.min(1, w * 6); f.y = (on ? -92 - Math.sin(u * Math.PI) * 150 : U.lerp(-92, 0, E.in2(U.clamp((w - 1.8) / 0.18, 0, 1)))) * lift; f.onGround = f.y > -1;
        if (on) f.pup.set(K.carried, 16); else f.pose(K.victory, 14);
      }
      if (Math.random() < dt * 40) C1(f.x);
      focus(m, d.cx, -150, 1.15, 3); return false;
    }
    f.y = 0; f.onGround = true; f.rbKeep = false; f.rbGrow = 0;
    // they stay for the photographs
    d.G.own = true; for (const q of d.G.L) { q.in = true; q.gy = q.gy || 0; q.step = (w, dt2) => { w.f = f.x > w.x ? 1 : -1; w.cheer(dt2, w.gy); }; } f.rbCheer = d.G;
    return true;
  }
  const CONF = ['217,54,43', '240,187,46', '77,130,184', '147,161,61', '146,102,189', '255,255,255'];
  const C1 = (x) => FX.add({ type: 'petal', x: x + U.rand(-360, 360), y: -U.rand(380, 460), vx: U.rand(-40, 40), vy: U.rand(80, 170), life: 3.4, size: U.rand(4, 7), rot: Math.random() * 6, vr: U.rand(-6, 6), color: U.pick(CONF) });
  const C0 = (x) => { for (let i = 0; i < 16; i++) FX.add({ type: 'petal', x: x + U.rand(-60, 60), y: -U.rand(90, 140), vx: U.rand(-340, 340), vy: U.rand(-620, -260), ay: 700, drag: 1.2, life: U.rand(1.2, 2.2), size: U.rand(4, 7), rot: Math.random() * 6, vr: U.rand(-9, 9), color: U.pick(CONF) }); };
  /** a rock on its way to somebody who's already been thrown */
  function rockEnt(f, q, then) {
    return { kind: 'fx', layer: 'front', owner: f, dead: false, t: 0, update(dt) { this.t += dt; q.u += dt / 0.13; if (q.u >= 1) { this.dead = true; then(); } }, draw(ctx) { const u = Math.min(1, q.u), x = U.lerp(q.x, q.tx, u), y = U.lerp(q.y, q.ty, u); ctx.save(); ctx.translate(x, y); ctx.rotate(this.t * 14 + q.r); ink(ctx, 2.8); ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-7, -13); ctx.lineTo(7, -12); ctx.lineTo(15, 0); ctx.lineTo(7, 13); ctx.lineTo(-8, 12); ctx.closePath(); ctx.fillStyle = '#b7afa2'; ctx.fill(); ctx.stroke(); ctx.restore(); } };
  }
  /** the ring of them round the finale: run in, cheer, throw a bomb, run for it, come back */
  function crowdStep(w, dt, k, m) {
    const d = k.d, f = k.f;
    if (d.carry) {
      const s = w.i % 2 ? 1 : -1, r = w.i < 6 ? (Math.floor(w.i / 2) + 0.5) * 30 : 120 + Math.floor((w.i - 6) / 2) * 44, tx = d.cx + s * r;
      if (!w.c2) { w.y = w.gy; if (w.run(dt, tx, 1150)) w.c2 = true; return; }
      w.f = d.cx > w.x ? 1 : -1; if (w.i < 6 && k.t < 10.5) { w.y = w.gy; w.g = true; w.pose(f.y < -110 ? K.lift : K.cheerB, 18); } else w.cheer(dt, w.gy); return;
    }
    if (d.scat) { w.y = w.gy; const s = w.x > d.bx ? 1 : -1; if (k.t < 7.3) w.run(dt, w.x + s * 900, 560); else { w.g = true; w.pose(K.cower, 16); } return; }
    if (w.act > 0) { w.act -= dt; w.y = w.gy; w.g = true; w.pose(w.act > 0.2 ? K.throwA : K.throwB, 26); return; }
    if (!w.in) { w.y = w.gy; if (w.run(dt, w.to, w.v)) w.in = true; return; }
    w.f = d.x0 > w.x ? 1 : -1; w.cheer(dt, w.gy);
  }
  const withSkin = (fn) => ({ update(k, dt, m) { const prev = SL.Skins.fxOn(k.f); try { return fn(k, dt, m); } finally { SL.Skins.fxOff(prev); } } });
  SL.Kills = SL.Kills || {};
  SL.Kills.rabble = { kill: withSkin(killStep), finale: withSkin(finaleStep) };

  // =====================================================================
  // the prize: wave 20 of THE MOB
  // =====================================================================
  const WAVE = 20;
  /** a new wave begins (modes.js) */
  OV.mobWave = function (m, w) {
    if (w < WAVE || SL.Unlocks.has(RABBLE.id)) return;
    SL.Unlocks.give(RABBLE.id); m.earned = RABBLE;
    (m.unlockBanners || (m.unlockBanners = [])).push({ d: RABBLE, t: -1.9 });
  };
})();
