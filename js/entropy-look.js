/* Stick Legends — ENTROPY's body: what the noise put together when it tried to be a person.
   Nothing on him was made for him. Every limb came off somebody (or something) else: a boxer's arm, a crab's claw, a chair
   leg, a chicken's leg, an odd sock, a lamp. His chest is a hole with ribs round it and a die where a heart goes, his head
   is two halves of two different heads sewn together, and the eyes went wherever there was room.
   And it never settles: every few seconds one part of him rolls again and comes back as something else.
   The parts are drawn between any three points, so the boss (entropy-boss.js) can also take him to pieces. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, TAU = Math.PI * 2, INK = SL.INK || '#1c1b1f';
  const sin = Math.sin, cos = Math.cos;
  const rnd = (i, k) => { const x = sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return x - Math.floor(x); };

  /** when set, every part is filled with this one colour (silhouettes, a white flash on a hit) */
  let FLAT = null, LINE = null;
  const fc = (c) => FLAT || c;
  const ln = () => LINE || INK;
  function ink(ctx, c, w) { ctx.fillStyle = fc(c); ctx.fill(); ctx.strokeStyle = ln(); ctx.lineWidth = w; ctx.stroke(); }
  function dot(ctx, x, y, r, c, w) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); if (w) ink(ctx, c, w); else { ctx.fillStyle = fc(c); ctx.fill(); } }
  function poly(ctx, p) { ctx.beginPath(); for (let i = 0; i < p.length; i += 2) (i ? ctx.lineTo(p[i], p[i + 1]) : ctx.moveTo(p[i], p[i + 1])); ctx.closePath(); }
  /** a bent tube through the points, inked round the edge */
  function tube(ctx, P, w, c, s, o) {
    const go = () => { ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke(); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = ln(); ctx.lineWidth = w + (o === undefined ? 2.8 : o) * s; go();
    ctx.strokeStyle = fc(c); ctx.lineWidth = w; go();
  }
  /** fn drawn in a frame that starts at a and runs along +x to b (length L); +y is always the same side of him */
  function along(ctx, a, b, f, fn) {
    const dx = b.x - a.x, dy = b.y - a.y; ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(Math.atan2(dy, dx)); if (f < 0) ctx.scale(1, -1); fn(Math.hypot(dx, dy) || 1); ctx.restore();
  }
  const mid = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
  /** an eyeball. kind: 0 round, 1 goat, 2 spiral, 3 cross, 4 a die's pips */
  function eye(ctx, x, y, r, col, kind, lx, ly, lw, lid) {
    dot(ctx, x, y, r, '#fffdf4', lw);
    if (FLAT) return;
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - lw * 0.4, 0, TAU); ctx.clip();
    const px = x + lx * r * 0.42, py = y + ly * r * 0.42; ctx.lineCap = 'round';
    if (kind === 4) { ctx.fillStyle = INK; for (const q of [[-0.4, -0.4], [0.4, -0.4], [0, 0], [-0.4, 0.4], [0.4, 0.4]]) { ctx.beginPath(); ctx.arc(x + q[0] * r, y + q[1] * r, r * 0.15, 0, TAU); ctx.fill(); } } else {
      if (kind !== 3) { dot(ctx, px, py, r * 0.58, col); }
      ctx.fillStyle = ctx.strokeStyle = INK;
      if (kind === 1) { ctx.beginPath(); ctx.ellipse(px, py, r * 0.44, r * 0.16, 0, 0, TAU); ctx.fill(); }
      else if (kind === 2) { ctx.lineWidth = r * 0.13; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 0.62, q = r * 0.035 * i; ctx.lineTo(px + cos(a) * q, py + sin(a) * q); } ctx.stroke(); }
      else if (kind === 3) { ctx.lineWidth = r * 0.24; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(px - r * 0.36, py - r * 0.36); ctx.lineTo(px + r * 0.36, py + r * 0.36); ctx.moveTo(px + r * 0.36, py - r * 0.36); ctx.lineTo(px - r * 0.36, py + r * 0.36); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(px, py, r * 0.28, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - r * 0.12, py + r * 0.14, r * 0.1, 0, TAU); ctx.fill(); }
    }
    if (lid) { ctx.fillStyle = lid; ctx.fillRect(x - r, y + r * 0.35, r * 2, r); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x - r, y + r * 0.35); ctx.lineTo(x + r, y + r * 0.35); ctx.stroke(); }
    ctx.restore();
  }

  // =====================================================================
  // LIMBS. Each is (ctx, a, b, c, s, f, t, leg, seed): root, joint, end, size, facing, time, is it a leg?
  // =====================================================================
  const LIMB = {
    /** somebody's: thick, pink, and not sewn on very well */
    flesh(ctx, a, b, c, s, f, t, leg) {
      tube(ctx, [a, b, c], 7.6 * s, '#f0a08f', s);
      const m = mid(a, b, 0.55); dot(ctx, m.x, m.y, 5.2 * s, '#f0a08f');
      if (!FLAT) along(ctx, a, b, f, (L) => { ctx.strokeStyle = '#7a2f3a'; ctx.lineWidth = 1.2 * s; ctx.beginPath(); const x = L * 0.2; ctx.moveTo(x, -4 * s); ctx.lineTo(x + 1 * s, 4 * s); for (let i = -1; i <= 1; i++) { ctx.moveTo(x - 2 * s, i * 2.6 * s); ctx.lineTo(x + 3 * s, i * 2.6 * s - 0.6 * s); } ctx.stroke(); });
      if (leg) { ctx.save(); ctx.translate(c.x, c.y); ctx.scale(f, 1); ctx.beginPath(); ctx.ellipse(4 * s, -1 * s, 9 * s, 4.4 * s, 0, 0, TAU); ink(ctx, '#f0a08f', 1.5 * s); for (let i = 0; i < 3; i++) dot(ctx, (9 + i * 2.2) * s, (-4 + i * 1.8) * s, 2.1 * s, '#f0a08f', 1.1 * s); ctx.restore(); } else along(ctx, b, c, f, (L) => {
        ctx.beginPath(); ctx.ellipse(L + 2 * s, 0, 6.8 * s, 6 * s, 0, 0, TAU); ink(ctx, '#f0a08f', 1.6 * s);
        if (!FLAT) { ctx.lineWidth = 1.1 * s; ctx.strokeStyle = '#9a4650'; ctx.beginPath(); for (const y of [-2.6, 0.2, 2.8]) { ctx.moveTo(L + 4 * s, y * s); ctx.lineTo(L + 8 * s, y * s); } ctx.stroke(); }
      });
    },
    claw(ctx, a, b, c, s, f, t, leg) {
      const R = '#e4502f', D = '#b5331d';
      if (leg) { tube(ctx, [a, b], 6 * s, R, s); along(ctx, b, c, f, (L) => { poly(ctx, [0, -4 * s, L + 3 * s, 0, 0, 4 * s]); ink(ctx, R, 1.5 * s); }); dot(ctx, b.x, b.y, 4.6 * s, D, 1.4 * s); return; }
      tube(ctx, [a, b, c], 4.6 * s, R, s); dot(ctx, b.x, b.y, 4.4 * s, D, 1.4 * s);
      along(ctx, b, c, f, (L) => {
        const o = 0.2 + 0.16 * Math.abs(sin(t * 5)); ctx.translate(L, 0);
        for (const k of [1, -1]) { ctx.save(); ctx.rotate(k * o); ctx.beginPath(); ctx.moveTo(-3 * s, 0); ctx.bezierCurveTo(0, k * 13 * s, 13 * s, k * (k > 0 ? 13 : 9) * s, (k > 0 ? 19 : 15) * s, k * 1 * s); ctx.quadraticCurveTo(9 * s, k * 3.4 * s, -3 * s, 0); ctx.closePath(); ink(ctx, R, 1.6 * s); ctx.restore(); }
        if (!FLAT) { ctx.fillStyle = '#ffb18f'; ctx.beginPath(); ctx.ellipse(5 * s, 6.6 * s, 3.4 * s, 1.4 * s, 0.1, 0, TAU); ctx.fill(); }
      });
    },
    tentacle(ctx, a, b, c, s, f, t) {
      const n = 13, P = []; for (let i = 0; i <= n; i++) { const u = i / n * 1.24, v = Math.min(1, u), x = (1 - v) * (1 - v) * a.x + 2 * v * (1 - v) * (b.x * 1.35 - (a.x + c.x) * 0.175) + v * v * c.x, y = (1 - v) * (1 - v) * a.y + 2 * v * (1 - v) * (b.y * 1.35 - (a.y + c.y) * 0.175) + v * v * c.y, e = Math.max(0, u - 1) * 50 * s; P.push([x + f * e * cos(t * 3) + sin(t * 4 + i * 0.7) * u * 2.4 * s, y - e * 0.9 * (0.6 + 0.4 * sin(t * 3)), (6 - 4.2 * u / 1.24) * s]); }
      for (const q of P) dot(ctx, q[0], q[1], q[2] + 1.4 * s, LINE || INK); if (FLAT) { for (const q of P) dot(ctx, q[0], q[1], q[2] + 1.4 * s, FLAT); return; }
      ctx.lineCap = 'round'; ctx.strokeStyle = '#2ba596'; for (let i = 1; i < P.length; i++) { ctx.lineWidth = P[i][2] * 2; ctx.beginPath(); ctx.moveTo(P[i - 1][0], P[i - 1][1]); ctx.lineTo(P[i][0], P[i][1]); ctx.stroke(); }
      for (let i = 1; i < P.length - 1; i += 2) dot(ctx, P[i][0] + f * P[i][2] * 0.35, P[i][1] + P[i][2] * 0.35, P[i][2] * 0.4, '#c9f2dc');
    },
    bone(ctx, a, b, c, s, f, t, leg) {
      const W = '#f5ecd3'; tube(ctx, [a, b, c], 3.2 * s, W, s);
      for (const [p, q] of [[a, b], [b, c]]) along(ctx, p, q, f, (L) => { for (const x of [2 * s, L - 2 * s]) for (const y of [-2.2, 2.2]) dot(ctx, x, y * s, 2.7 * s, W, 1.2 * s); ctx.fillStyle = fc(W); ctx.fillRect(2 * s, -1.7 * s, L - 4 * s, 3.4 * s); });
      if (leg) { ctx.save(); ctx.translate(c.x, c.y); ctx.scale(f, 1); for (const y of [-3, -0.4]) { ctx.beginPath(); ctx.moveTo(0, -1.6 * s); ctx.lineTo(11 * s, y * s + 0.8 * s); ctx.strokeStyle = ln(); ctx.lineWidth = 3.8 * s; ctx.stroke(); ctx.strokeStyle = fc(W); ctx.lineWidth = 1.8 * s; ctx.stroke(); } ctx.restore(); } else along(ctx, b, c, f, (L) => {
        for (const y of [-0.5, -0.15, 0.2, 0.62]) { const p = [L, 0, L + 6 * s * cos(y), 6 * s * sin(y), L + 11 * s * cos(y * 0.7), 11 * s * sin(y * 0.7) + 1.4 * s]; for (const [w, k] of [[3.4, ln()], [1.7, fc(W)]]) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.lineTo(p[4], p[5]); ctx.strokeStyle = k; ctx.lineWidth = w * s; ctx.stroke(); } }
      });
    },
    /** the leg of a good chair */
    chair(ctx, a, b, c, s, f, t, leg) {
      for (const [p, q, k] of [[a, b, 1], [b, c, 0.86]]) along(ctx, p, q, f, (L) => {
        const pr = [[0, 3.4], [0.1, 4.6], [0.2, 2.4], [0.3, 5], [0.5, 3.6], [0.72, 5], [0.8, 2.4], [0.9, 4.2], [1, 3]]; ctx.beginPath();
        pr.forEach((e, i) => (i ? ctx.lineTo(e[0] * L, e[1] * k * s) : ctx.moveTo(0, e[1] * k * s))); for (let i = pr.length - 1; i >= 0; i--) ctx.lineTo(pr[i][0] * L, -pr[i][1] * k * s); ctx.closePath(); ink(ctx, '#a9642c', 1.5 * s);
        if (!FLAT) { ctx.fillStyle = '#d6914c'; ctx.fillRect(L * 0.34, 0.6 * s, L * 0.32, 1.5 * s); }
      });
      if (leg) { dot(ctx, c.x, c.y - 1 * s, 4.6 * s, '#e3b341', 1.6 * s); dot(ctx, c.x, c.y - 1 * s, 1.5 * s, INK); } else dot(ctx, c.x, c.y, 5.6 * s, '#a9642c', 1.6 * s);
    },
    /** nobody finished this one */
    scribble(ctx, a, b, c, s, f, t, leg, seed) {
      const k = Math.floor(t * 9) + seed; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const j = (i, m) => (rnd(i, k) - 0.5) * m * s; for (const [w, col] of [[4.4, FLAT || '#fffdf6'], [1.5, FLAT || '#2b4fd8']]) for (let p = 0; p < 3; p++) {
        ctx.strokeStyle = col; ctx.lineWidth = w * s; ctx.beginPath(); ctx.moveTo(a.x + j(p, 4), a.y + j(p + 9, 4)); ctx.quadraticCurveTo((a.x + b.x) / 2 + j(p + 3, 9), (a.y + b.y) / 2 + j(p + 5, 9), b.x + j(p + 1, 5), b.y + j(p + 2, 5)); ctx.quadraticCurveTo((c.x + b.x) / 2 + j(p + 6, 9), (c.y + b.y) / 2 + j(p + 7, 9), c.x + j(p + 4, 5), c.y + j(p + 8, 5)); ctx.stroke();
      }
      ctx.strokeStyle = FLAT || '#2b4fd8'; ctx.lineWidth = 1.5 * s; ctx.beginPath(); for (let i = 0; i < 20; i++) { const q = i * 0.95, r = (2 + rnd(i, k) * 5) * s; ctx.lineTo(c.x + cos(q) * r + (leg ? f * 4 * s : 0), c.y + sin(q) * r * (leg ? 0.55 : 1) - (leg ? 2 * s : 0)); } ctx.stroke();
    },
    pixel(ctx, a, b, c, s, f, t, leg, seed) {
      const q = 5.4 * s, put = []; for (const [p, r] of [[a, b], [b, c]]) for (let i = 0; i <= 4; i++) { const m = mid(p, r, i / 4); put.push([Math.round(m.x / q) * q, Math.round(m.y / q) * q]); }
      const e = put[put.length - 1]; if (leg) put.push([e[0] + f * q, e[1]], [e[0] + f * q * 2, e[1]]); else put.push([e[0] + q, e[1]], [e[0], e[1] + q], [e[0] + q, e[1] + q]);
      const o = 1.5 * s; ctx.fillStyle = ln(); for (const p of put) ctx.fillRect(p[0] - q / 2 - o, p[1] - q / 2 - o, q + o * 2, q + o * 2);
      put.forEach((p, i) => { ctx.fillStyle = fc(['#7ee04a', '#4fb32f', '#b9ff72'][(i + seed + Math.floor(t * 4)) % 3]); ctx.fillRect(p[0] - q / 2, p[1] - q / 2, q + 0.4, q + 0.4); });
    },
    /** it's looking at you */
    stalk(ctx, a, b, c, s, f, t, leg, seed) {
      tube(ctx, [a, b, c], 4 * s, '#a7c94f', s); if (!FLAT) for (const u of [0.35, 0.7]) { const m = mid(a, b, u), n = mid(b, c, u); dot(ctx, m.x, m.y, 1.4 * s, '#6f8f2a'); dot(ctx, n.x, n.y, 1.4 * s, '#6f8f2a'); }
      const k = Math.floor(t * 1.7 + seed); eye(ctx, c.x, c.y, 7.4 * s, '#e0457a', 0, f * (0.5 + 0.4 * sin(k * 3)), sin(k * 7) * 0.7, 1.6 * s, (t * 0.7 + seed) % 1 < 0.05 ? '#a7c94f' : null);
    },
    lamp(ctx, a, b, c, s, f, t) {
      for (const [p, q] of [[a, b], [b, c]]) along(ctx, p, q, f, (L) => { for (const y of [-2.1, 2.1]) { ctx.beginPath(); ctx.moveTo(0, y * s); ctx.lineTo(L, y * s); ctx.strokeStyle = ln(); ctx.lineWidth = 3.2 * s; ctx.stroke(); ctx.strokeStyle = fc('#ffcf3a'); ctx.lineWidth = 1.5 * s; ctx.stroke(); } });
      dot(ctx, b.x, b.y, 3.4 * s, '#ffcf3a', 1.4 * s);
      along(ctx, b, c, f, (L) => {
        ctx.translate(L, 0); if (!FLAT) { ctx.fillStyle = 'rgba(255,240,160,' + (0.34 + 0.1 * (rnd(3, Math.floor(t * 12)) > 0.86 ? -2 : 1)) + ')'; poly(ctx, [6 * s, -7 * s, 34 * s, -19 * s, 34 * s, 19 * s, 6 * s, 7 * s]); ctx.fill(); }
        dot(ctx, 9 * s, 0, 4 * s, '#fff7c9', 1.2 * s); poly(ctx, [-3 * s, -3 * s, 9 * s, -9 * s, 9 * s, 9 * s, -3 * s, 3 * s]); ink(ctx, '#ffcf3a', 1.6 * s);
      });
    },
    // ---- the ones that are only legs ----
    chicken(ctx, a, b, c, s, f) {
      tube(ctx, [b, c], 3.2 * s, '#f39a1f', s); ctx.strokeStyle = ln(); ctx.save(); ctx.translate(c.x, c.y - 1 * s); ctx.scale(f, 1);
      for (const [w, k] of [[4.6, ln()], [2.4, fc('#f39a1f')]]) { ctx.beginPath(); for (const p of [[12, 1], [9, -4], [-7, 1]]) { ctx.moveTo(0, -1 * s); ctx.lineTo(p[0] * s, p[1] * s); } ctx.strokeStyle = k; ctx.lineWidth = w * s; ctx.stroke(); } ctx.restore();
      along(ctx, a, b, f, (L) => { ctx.beginPath(); ctx.moveTo(-4 * s, -5 * s); ctx.bezierCurveTo(L * 0.4, -14 * s, L * 0.9, -9 * s, L + 3 * s, -3 * s); for (let i = 0; i < 4; i++) ctx.lineTo(L + (i % 2 ? -1 : 5) * s, (-2 + i * 2) * s); ctx.bezierCurveTo(L * 0.8, 10 * s, L * 0.3, 12 * s, -4 * s, 5 * s); ctx.closePath(); ink(ctx, '#fff6e2', 1.6 * s); if (!FLAT) { ctx.strokeStyle = '#d9c39a'; ctx.lineWidth = 1.2 * s; ctx.beginPath(); for (const p of [[0.3, -3], [0.55, 1], [0.35, 4], [0.7, -4]]) { ctx.moveTo(L * p[0], p[1] * s); ctx.quadraticCurveTo(L * p[0] + 3 * s, p[1] * s + 2 * s, L * p[0] + 5 * s, p[1] * s); } ctx.stroke(); } });
    },
    sock(ctx, a, b, c, s, f) {
      tube(ctx, [a, b, c], 6.2 * s, '#8a5a3c', s); along(ctx, b, c, f, (L) => { const x0 = L * 0.16; ctx.beginPath(); ctx.rect(x0, -4.6 * s, L - x0, 9.2 * s); ink(ctx, '#ffffff', 1.5 * s); if (!FLAT) { ctx.fillStyle = '#e8384f'; for (let i = 0; i < 3; i++) ctx.fillRect(x0 + (i * 2 + 0.5) * (L - x0) / 6, -4 * s, (L - x0) / 7, 8 * s); } });
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(f, 1); ctx.beginPath(); ctx.moveTo(-6 * s, 2 * s); ctx.lineTo(-6 * s, -7 * s); ctx.lineTo(3 * s, -7 * s); ctx.quadraticCurveTo(14 * s, -5 * s, 14 * s, 2 * s); ctx.closePath(); ink(ctx, '#2d6fe0', 1.7 * s); ctx.fillStyle = fc('#ffffff'); ctx.fillRect(-5.2 * s, -0.2 * s, 18.4 * s, 1.9 * s); ctx.restore();
    },
    hoof(ctx, a, b, c, s, f) {
      tube(ctx, [b, c], 4.4 * s, '#7b5238', s);
      along(ctx, a, b, f, (L) => { ctx.beginPath(); ctx.moveTo(-3 * s, -6 * s); for (let i = 0; i <= 6; i++) ctx.lineTo(L * i / 5, (i % 2 ? -5 : -8.4) * s); for (let i = 6; i >= 0; i--) ctx.lineTo(L * i / 5, (i % 2 ? 5 : 8.4) * s); ctx.closePath(); ink(ctx, '#7b5238', 1.6 * s); });
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(f, 1); poly(ctx, [-4 * s, -8 * s, 4 * s, -8 * s, 9 * s, 2.4 * s, -5 * s, 2.4 * s]); ink(ctx, '#2f2a33', 1.6 * s); ctx.restore();
    },
    spring(ctx, a, b, c, s, f) {
      for (const [w, k] of [[4.6, ln()], [2.2, fc('#aeb9c9')]]) for (const [p, q] of [[a, b], [b, c]]) along(ctx, p, q, f, (L) => { ctx.strokeStyle = k; ctx.lineWidth = w * s; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 1; i < 8; i++) ctx.lineTo(L * i / 8, (i % 2 ? -5.4 : 5.4) * s); ctx.lineTo(L, 0); ctx.stroke(); });
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(f, 1); ctx.beginPath(); ctx.moveTo(-5 * s, 2.4 * s); ctx.lineTo(-5 * s, -9 * s); ctx.lineTo(3.6 * s, -9 * s); ctx.lineTo(4 * s, -4.6 * s); ctx.quadraticCurveTo(13 * s, -4.6 * s, 13 * s, 2.4 * s); ctx.closePath(); ink(ctx, '#c2342c', 1.7 * s); ctx.restore();
    },
  };
  const ARMS = ['flesh', 'claw', 'tentacle', 'bone', 'chair', 'scribble', 'pixel', 'stalk', 'lamp'];
  const LEGS = ['chicken', 'sock', 'hoof', 'spring', 'bone', 'chair', 'tentacle', 'scribble', 'pixel', 'claw', 'flesh'];

  // =====================================================================
  // what he's made of just now (kept on the puppet, so it runs on menus too)
  // =====================================================================
  const SLOTS = ['armF', 'legB', 'head', 'armB', 'legF', 'top'];
  function state(pup) {
    const fx = pup.fx, t = pup.t || 0;
    let E = fx.entB; if (!E) E = fx.entB = { armF: 'flesh', armB: 'claw', legF: 'chicken', legB: 'sock', head: 0, top: 0, ex: ['tentacle', 'stalk'], pop: {}, next: t + 4.5, i: 0 };
    if (t < E.next - 20) E.next = t + 3;
    if (t > E.next && !pup.entHold) { let q = SLOTS[E.i++ % SLOTS.length]; if (q === 'armF' && pup.holdArm) q = 'legF'; reroll(pup, q); E.next = t + (fx.unravel ? 0.35 : pup.def.entBoss ? 1.6 : 3.2) * (0.7 + Math.random() * 0.7); }
    return E;
  }
  /** one part of him comes back as something else (no slot: all of him) */
  function reroll(pup, slot) {
    const E = pup.fx.entB || state(pup), t = pup.t || 0;
    if (!slot) { for (const q of SLOTS) reroll(pup, q); return; }
    const other = (L, not) => U.pick(L.filter((k) => not.indexOf(k) < 0));
    if (slot === 'armF' || slot === 'armB') E[slot] = other(ARMS, [E.armF, E.armB]);
    else if (slot === 'legF' || slot === 'legB') E[slot] = other(LEGS, [E.legF, E.legB]);
    else E[slot] = (E[slot] + 1 + Math.floor(Math.random() * 2)) % 4;
    if (Math.random() < 0.5) E.ex = [other(ARMS, []), other(ARMS, [])];
    E.pop[slot] = t;
  }
  /** a part that has just come back is too big for a moment */
  const popK = (E, slot, t) => { const u = t - (E.pop[slot] === undefined ? -9 : E.pop[slot]); return u < 0 || u > 0.24 ? 1 : 1 + 0.5 * sin(u / 0.24 * Math.PI); };
  /** while he UNRAVELS nothing is quite attached: each part hangs a little off where it should be */
  function drift(pup, i) { if (!pup.fx.unravel) return { x: 0, y: 0 }; const t = pup.t || 0, s = pup.J.s; return { x: sin(t * 5 + i * 2.1) * 5 * s, y: cos(t * 6.3 + i * 1.7) * 5 * s }; }

  function limb(ctx, kind, a, b, c, s, f, t, leg, seed) { ctx.lineJoin = 'round'; (LIMB[kind] || LIMB.flesh)(ctx, a, b, c, s, f, t, !!leg, seed || 0); }
  function part(ctx, pup, J, E, slot, a, b, c, i) {
    const k = popK(E, slot, pup.t || 0), d = drift(pup, i), mv = (p) => ({ x: p.x + d.x, y: p.y + d.y }), R = pup.fx.arm && pup.fx.arm[slot];
    // (his kit borrows an arm now and then: it's being drawn somewhere else, or it's longer than it was)
    if (R) { if (R.hide) return; const L = Math.hypot(c.x - a.x, c.y - a.y) || 1, ux = (c.x - a.x) / L * R.x * J.s, uy = (c.y - a.y) / L * R.x * J.s; b = { x: b.x + ux * 0.5, y: b.y + uy * 0.5 }; c = { x: c.x + ux, y: c.y + uy }; }
    limb(ctx, E[slot], mv(a), mv(b), mv(c), J.s * k, J.facing || 1, (pup.t || 0) + i, i > 1, i * 7);
  }

  // =====================================================================
  // the middle of him: a hole, some ribs, and a die for a heart
  // =====================================================================
  const PIP = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  /** drawn in a frame with the neck at 0 and the hip at x = L */
  function torso(ctx, L, s, t, o) {
    o = o || {}; const k = Math.floor(t * 8), N = 9, up = [], dn = [];
    for (let i = 0; i <= N; i++) { const u = i / N, w = (5.4 + 5.6 * sin(Math.min(1, u * 1.25) * Math.PI) - 1.6 * u) * s; up.push([-3 * s + u * (L + 5 * s), -w - (rnd(i, k) * 1.8) * s]); dn.push([-3 * s + u * (L + 5 * s), w + (rnd(i + 20, k) * 1.8) * s]); }
    ctx.beginPath(); up.concat(dn.reverse()).forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
    ink(ctx, '#1b1030', 2.4 * s); if (FLAT) return; ctx.strokeStyle = '#8a4be0'; ctx.lineWidth = 1.1 * s; ctx.stroke();
    // there's a sky in there
    for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 3 ? 'rgba(255,255,255,' + (0.35 + 0.5 * Math.abs(sin(t * 2 + i))).toFixed(2) + ')' : '#ff7ad9'; ctx.fillRect(L * (0.1 + rnd(i, 4) * 0.8), (rnd(i, 5) - 0.5) * 11 * s, 1.3 * s, 1.3 * s); }
    // ribs, round the front of it
    ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const x = L * (0.2 + i * 0.21), q = [[x, -9 * s + i * s], [x + 5 * s, -2 * s], [x + 2 * s, 8 * s - i * s]]; for (const [w, c] of [[3.6, INK], [2, '#f7eed6']]) { ctx.strokeStyle = c; ctx.lineWidth = w * s; ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]); ctx.stroke(); } }
    // the die: it beats, and never the same number twice
    const bt = (t * 1.6) % 1, z = (4.6 + 1.1 * Math.max(0, 1 - bt * 4)) * s, face = 1 + Math.floor(rnd(Math.floor(t * 1.6), 9) * 6);
    ctx.save(); ctx.translate(L * 0.46, 1.4 * s); ctx.rotate(0.3 + 0.2 * sin(t * 2)); ctx.fillStyle = 'rgba(255,90,140,0.4)'; ctx.beginPath(); ctx.arc(0, 0, z * 1.7, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.rect(-z, -z, z * 2, z * 2); ink(ctx, '#ff4d74', 1.4 * s); ctx.fillStyle = '#ffffff'; for (const p of PIP[face]) { ctx.beginPath(); ctx.arc(p[0] * z * 0.52, p[1] * z * 0.52, z * 0.2, 0, TAU); ctx.fill(); } ctx.restore();
  }

  // =====================================================================
  // the head: two halves of two different ones. The frame: +x forward, +y UP, the middle of the head at 0
  // =====================================================================
  const PINK = '#f28fa2', TEAL = '#3fb8a6', MUST = '#f0b93a';
  const HALVES = [[PINK, TEAL], [MUST, '#9a6be0'], [TEAL, '#ff8d5c'], ['#c8d65a', PINK]];
  /** four ways the eyes can land: [x, y, r, pupil, colour] */
  const EYES = [
    [[6, 3.4, 5.6, 1, '#f0b93a'], [-3.4, 6.6, 3.3, 0, '#3d8bff'], [-7.6, -1, 2.3, 3, '#e8384f'], [1.6, -2.6, 1.7, 0, '#6fae3f']],
    [[3, 5, 6.4, 2, '#8a4be0'], [10, -1.6, 2.6, 0, '#e8384f'], [-7, 1, 3, 1, '#6fae3f']],
    [[8.4, 5.6, 3.8, 0, '#3d8bff'], [0.6, 5.4, 3.8, 0, '#3d8bff'], [-7, 4.4, 3.8, 0, '#3d8bff'], [4.6, -1.4, 2.4, 3, '#e8384f'], [-2.4, -1, 1.8, 0, '#f0b93a']],
    [[5, 2.6, 7, 4, INK], [-6, 6, 2.6, 2, '#ff6b2c'], [-6.4, -2, 2.2, 0, '#8a4be0']],
  ];
  const TOPS = [
    // a horn that lost its partner, and a small hand waving
    (ctx, s, t) => { ctx.beginPath(); ctx.moveTo(-11 * s, 9 * s); ctx.quadraticCurveTo(-17 * s, 20 * s, -8 * s, 28 * s); ctx.quadraticCurveTo(-9 * s, 18 * s, -3 * s, 12 * s); ctx.closePath(); ink(ctx, '#e9dcc0', 1.6 * s); ctx.save(); ctx.translate(5 * s, 12 * s); ctx.rotate(sin(t * 7) * 0.3); tube(ctx, [{ x: 0, y: 0 }, { x: 1 * s, y: 9 * s }], 2.6 * s, '#f0a08f', s, 2.4); dot(ctx, 1.4 * s, 11 * s, 3.4 * s, '#f0a08f', 1.3 * s); for (let i = 0; i < 4; i++) tube(ctx, [{ x: 1.4 * s, y: 12 * s }, { x: (-2.4 + i * 2.6) * s, y: (17 + (i % 3 ? 1.6 : 0)) * s }], 1.7 * s, '#f0a08f', s, 1.8); ctx.restore(); },
    // an antler and an idea
    (ctx, s, t) => { for (const [w, c] of [[5, ln()], [2.6, fc('#a9774a')]]) { ctx.strokeStyle = c; ctx.lineWidth = w * s; ctx.beginPath(); ctx.moveTo(-6 * s, 11 * s); ctx.lineTo(-12 * s, 24 * s); ctx.lineTo(-10 * s, 33 * s); ctx.moveTo(-11 * s, 22 * s); ctx.lineTo(-19 * s, 27 * s); ctx.moveTo(-9 * s, 18 * s); ctx.lineTo(-2 * s, 25 * s); ctx.stroke(); } const on = rnd(1, Math.floor(t * 5)) > 0.35; if (on && !FLAT) dot(ctx, 7 * s, 20 * s, 11 * s, 'rgba(255,236,130,0.4)'); ctx.beginPath(); ctx.rect(4 * s, 11 * s, 6 * s, 4 * s); ink(ctx, '#9aa4b4', 1.3 * s); dot(ctx, 7 * s, 20 * s, 5.4 * s, on ? '#fff0a0' : '#dfe6ee', 1.5 * s); },
    // a fin, and a propeller
    (ctx, s, t) => { ctx.beginPath(); ctx.moveTo(-13 * s, 7 * s); ctx.quadraticCurveTo(-18 * s, 24 * s, -11 * s, 26 * s); ctx.quadraticCurveTo(-5 * s, 20 * s, -1 * s, 12 * s); ctx.closePath(); ink(ctx, '#4a7fd0', 1.6 * s); tube(ctx, [{ x: 5 * s, y: 11 * s }, { x: 5 * s, y: 19 * s }], 1.6 * s, '#9aa4b4', s, 2); const w = cos(t * 26) * 13 * s; for (const k of [1, -1]) { ctx.beginPath(); ctx.ellipse(5 * s + k * w / 2, 20 * s, Math.abs(w) / 2 + 1 * s, 2.4 * s, 0, 0, TAU); ink(ctx, k > 0 ? '#e8384f' : '#ffcf3a', 1.2 * s); } },
    // a flower, and a second, smaller head that isn't happy about it
    (ctx, s, t) => { tube(ctx, [{ x: 6 * s, y: 11 * s }, { x: (8 + sin(t * 2)) * s, y: 21 * s }], 1.6 * s, '#4f9a3a', s, 2); for (let i = 0; i < 6; i++) dot(ctx, (8 + cos(i * TAU / 6 + t) * 4.6) * s, (23 + sin(i * TAU / 6 + t) * 4.6) * s, 3 * s, '#ffffff', 1.1 * s); dot(ctx, 8 * s, 23 * s, 2.8 * s, '#ffcf3a', 1.1 * s); const y = 15 + sin(t * 5) * 0.8; dot(ctx, -8 * s, y * s, 6.6 * s, '#c8d65a', 1.6 * s); if (!FLAT) { dot(ctx, -6 * s, (y + 1.6) * s, 1.3 * s, INK); dot(ctx, -10 * s, (y + 1.6) * s, 1.3 * s, INK); ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.arc(-7.8 * s, (y - 4) * s, 2.4 * s, 0.4, Math.PI - 0.4); ctx.stroke(); } },
  ];
  function skull(k, r, s) { const p = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, q = (r + [1.6, 0.4, -0.6, 1, 2.2, 0.6, -0.4, 1.4, 2.4, 0.8, -0.4, 0, 1.4, 1][i] + (rnd(i, k) - 0.5) * 0.9) * s; p.push([cos(a) * q, sin(a) * q]); } return p; }
  function head(ctx, s, t, face, top, o) {
    o = o || {}; const k = Math.floor(t * 8), R = 13.4, [cA, cB] = HALVES[face % 4]; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.save(); const tk = o.topK || 1; if (tk !== 1) { ctx.translate(0, 10 * s); ctx.scale(tk, tk); ctx.translate(0, -10 * s); } TOPS[top % 4](ctx, s, t); ctx.restore();
    // somebody's ear, at the back
    ctx.beginPath(); ctx.ellipse(-14.4 * s, 0.6 * s, 3.6 * s, 5.2 * s, 0.3, 0, TAU); ink(ctx, cA, 1.6 * s);
    const P = skull(k, R, s), n = P.length; ctx.beginPath(); for (let i = 0; i <= n; i++) { const p = P[i % n], q = P[(i + 1) % n], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; if (i) ctx.quadraticCurveTo(p[0], p[1], x, y); else ctx.moveTo(x, y); } ctx.closePath(); ink(ctx, cA, 2.6 * s); if (FLAT) return;
    ctx.save(); ctx.clip(); poly(ctx, [2.4 * s, 20 * s, -1 * s, 8 * s, 3 * s, 2 * s, -0.6 * s, -5 * s, 2 * s, -20 * s, 24 * s, -20 * s, 24 * s, 20 * s]); ctx.fillStyle = cB; ctx.fill();
    ctx.fillStyle = 'rgba(28,16,40,0.16)'; ctx.beginPath(); ctx.ellipse(-3 * s, -13 * s, 17 * s, 7.4 * s, 0, 0, TAU); ctx.fill();
    for (const q of [[-9, 8.4, 1.6], [-11, 5, 1.1], [10.6, -8, 1.5]]) { ctx.fillStyle = 'rgba(120,30,60,0.35)'; ctx.beginPath(); ctx.arc(q[0] * s, q[1] * s, q[2] * s, 0, TAU); ctx.fill(); } ctx.restore();
    // the seam
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo(1.4 * s, 14 * s); ctx.lineTo(-1 * s, 8 * s); ctx.lineTo(3 * s, 2 * s); ctx.lineTo(-0.6 * s, -5 * s); ctx.lineTo(1.4 * s, -13 * s); for (const q of [[0.2, 11], [0.6, 5.4], [1.4, -1.4], [0.2, -9.4]]) { ctx.moveTo((q[0] - 2.6) * s, (q[1] - 0.6) * s); ctx.lineTo((q[0] + 2.6) * s, (q[1] + 0.6) * s); } ctx.stroke();
    // the mouth: too wide, on a slant, with other people's teeth in it
    const op = (o.open === undefined ? 0.75 + 0.25 * sin(t * 2.2) : o.open), my = -6.4 - 1.2 * op;
    ctx.save(); ctx.translate(2.6 * s, my * s); ctx.rotate(0.2 + 0.06 * sin(t * 3)); ctx.beginPath(); ctx.moveTo(-9.6 * s, 1.6 * s); ctx.quadraticCurveTo(0, 3.6 * s, 9.6 * s, 2.4 * s); ctx.quadraticCurveTo(7 * s, -7.4 * op * s, -1 * s, -6.6 * op * s); ctx.quadraticCurveTo(-8 * s, -5 * op * s, -9.6 * s, 1.6 * s); ctx.closePath(); ctx.fillStyle = '#4a0d2c'; ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = '#ff6f91'; ctx.beginPath(); ctx.ellipse(2 * s, -6 * op * s, 5 * s, 3.4 * op * s, 0, 0, TAU); ctx.fill();
    ctx.lineWidth = 0.8 * s; [[-8, 2.4, 3], [-5.2, 3.2, 4.4], [-1.6, 2.2, 2.4], [1.2, 3.6, 4], [5.2, 2.4, 3.4]].forEach((q, i) => { poly(ctx, i % 2 ? [q[0] * s, 4 * s, (q[0] + q[1]) * s, 4 * s, (q[0] + q[1] * 0.5) * s, (2.4 - q[2]) * s] : [q[0] * s, 4 * s, (q[0] + q[1]) * s, 4 * s, (q[0] + q[1]) * s, (3 - q[2]) * s, q[0] * s, (2.6 - q[2]) * s]); ctx.fillStyle = i === 3 ? '#ffcf3a' : '#fffbe8'; ctx.fill(); ctx.stroke(); });
    for (const q of [[-4.4, 2.6], [3.2, 2.2], [6, 1.8]]) { poly(ctx, [q[0] * s, -8 * op * s, (q[0] + q[1]) * s, -8 * op * s, (q[0] + q[1] * 0.4) * s, (-8 * op + 3.6) * s]); ctx.fillStyle = '#fffbe8'; ctx.fill(); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s; ctx.stroke(); ctx.restore();
    // the eyes, none of them looking the same way
    EYES[face % 4].forEach((e, i) => { const j = Math.floor(t * (1.1 + i * 0.37) + i * 1.7), bl = o.shut || (t * 0.45 + i * 0.31) % 1 < 0.035; eye(ctx, e[0] * s, e[1] * s, e[2] * s * (o.wide || 1), e[4], e[3], sin(j * 3.7 + i) * 0.9, cos(j * 2.3 + i) * 0.8, 1.4 * s, null); if (bl) { ctx.beginPath(); ctx.arc(e[0] * s, e[1] * s, e[2] * s, 0, TAU); ink(ctx, e[0] > 1 ? cB : cA, 1.4 * s); ctx.beginPath(); ctx.moveTo((e[0] - e[2] * 0.8) * s, e[1] * s); ctx.lineTo((e[0] + e[2] * 0.8) * s, e[1] * s); ctx.stroke(); } });
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * s; ctx.beginPath(); const e0 = EYES[face % 4][0]; ctx.moveTo((e0[0] - e0[2]) * s, (e0[1] + e0[2] + 2.6) * s); ctx.lineTo((e0[0] + e0[2] + 1) * s, (e0[1] + e0[2] + 0.4) * s); ctx.stroke();
  }
  const inHead = (ctx, J) => ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);

  // =====================================================================
  // the things that follow him about, on a path that never repeats (a strange attractor)
  // =====================================================================
  const BITS = [
    (ctx, s) => { ctx.beginPath(); ctx.moveTo(-4 * s, -4 * s); ctx.quadraticCurveTo(0, -6 * s, 4 * s, -4 * s); ctx.lineTo(3 * s, 5 * s); ctx.lineTo(1 * s, 1.4 * s); ctx.lineTo(-1 * s, 1.4 * s); ctx.lineTo(-3 * s, 5 * s); ctx.closePath(); ink(ctx, '#fffbe8', 1.3 * s); },                                  // a tooth
    (ctx, s, t) => eye(ctx, 0, 0, 5 * s, '#3d8bff', 0, sin(t * 2), cos(t * 3), 1.3 * s),                                                                                                                                                                                                                     // an eye
    (ctx, s) => { dot(ctx, 0, 0, 4.8 * s, '#e8384f', 1.3 * s); if (!FLAT) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(ctx, q[0] * 1.5 * s, q[1] * 1.5 * s, 0.8 * s, INK); },                                                                                                                  // a button
    (ctx, s, t) => { poly(ctx, [-5 * s, 0, -9.6 * s, -4 * s, -9.6 * s, 4 * s]); ink(ctx, '#ff9a3a', 1.3 * s); ctx.beginPath(); ctx.ellipse(0, 0, 6.4 * s, 3.8 * s, 0, 0, TAU); ink(ctx, '#ff9a3a', 1.3 * s); if (!FLAT) dot(ctx, 3.4 * s, -0.8 * s, 1 * s, INK); },                                               // a fish
    (ctx, s) => { ctx.beginPath(); ctx.moveTo(-4.4 * s, 6 * s); ctx.lineTo(4.4 * s, 6 * s); ctx.lineTo(2 * s, 0); ctx.lineTo(-2 * s, 0); ctx.closePath(); ink(ctx, '#2f2a33', 1.3 * s); dot(ctx, 0, -2.6 * s, 3.2 * s, '#2f2a33', 1.3 * s); if (!FLAT) dot(ctx, -1 * s, -3.4 * s, 0.9 * s, '#fff'); },             // a pawn
    (ctx, s) => { ctx.beginPath(); ctx.rect(-4.4 * s, -6 * s, 8.8 * s, 12 * s); ink(ctx, '#ffffff', 1.3 * s); if (!FLAT) { ctx.fillStyle = '#e8384f'; ctx.font = '900 ' + 9 * s + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('?', 0, 3.4 * s); } },                                                  // a card
  ];
  function orbit(ctx, pup, J, front) {
    const fx = pup.fx, t = pup.t || 0, s = J.s, big = !!pup.def.entBoss, n = big ? 6 : 4; if (!fx.orb) { fx.orb = []; for (let i = 0; i < 6; i++) { const q = [1 + i * 0.4, 1, 20 + i]; for (let k = 0; k < 300 + i * 90; k++) lz(q, 0.006); fx.orb.push(q); } fx.orbT = t; }
    if (!front) { const dt = U.clamp(t - fx.orbT, 0, 0.05) * (fx.unravel ? 2.4 : 1); fx.orbT = t; const k = Math.round(dt * 160); for (const q of fx.orb) for (let i = 0; i < k; i++) lz(q, 0.005); }
    const cx = (J.neck.x + J.hip.x) / 2 - (J.facing || 1) * 6 * s, cy = (J.neck.y + J.hip.y) / 2 - 4 * s, a = t * 0.5, sc = (big ? 3 : 2.5) * s;
    for (let i = 0; i < n; i++) { const q = fx.orb[i], x = q[0] * cos(a) + q[1] * sin(a), z = -q[0] * sin(a) + q[1] * cos(a); if (z > 0 !== !!front) continue; ctx.save(); ctx.translate(cx + x * sc, cy - (q[2] - 25) * sc); ctx.rotate(t * (i % 2 ? 1.4 : -1.1) + i); BITS[i](ctx, s * (0.86 + z * 0.012), t); ctx.restore(); }
  }
  function lz(q, h) { const dx = 10 * (q[1] - q[0]), dy = q[0] * (28 - q[2]) - q[1], dz = q[0] * q[1] - 8 / 3 * q[2]; q[0] += dx * h; q[1] += dy * h; q[2] += dz * h; }

  // =====================================================================
  // putting him together
  // =====================================================================
  const flat = (pup) => { FLAT = pup.flash > 0 ? '#ffffff' : null; };
  /** the boss has two more arms than he should */
  function extra(ctx, pup, J, E) {
    const s = J.s, f = J.facing || 1, t = pup.t || 0, r = { x: J.sh.x - f * 2 * s, y: J.sh.y + 3 * s };
    E.ex.forEach((k, i) => { const a = (i ? 2.5 : 1.75) + sin(t * (1.6 + i * 0.5) + i * 2) * 0.28, b = { x: r.x - f * sin(a) * 23 * s, y: r.y + cos(a) * 23 * s }, a2 = a + 0.9 + sin(t * 2.3 + i) * 0.4; limb(ctx, k, r, b, { x: b.x - f * sin(a2) * 21 * s, y: b.y + cos(a2) * 21 * s }, s * 0.86, -f, t + i * 3, false, i + 3); });
  }
  const decor = {
    back(ctx, pup, J, alpha) {
      flat(pup); const E = state(pup); ctx.save(); ctx.globalAlpha = alpha; if (!pup.entHold) orbit(ctx, pup, J, false);
      if (pup.def.entBoss) extra(ctx, pup, J, E);
      part(ctx, pup, J, E, 'armB', J.sh, J.eB, J.hB, 0); part(ctx, pup, J, E, 'legB', J.hip, J.kB, J.fB, 2); ctx.restore(); FLAT = null;
    },
    mid(ctx, pup, J, alpha) {
      flat(pup); const E = state(pup), s = J.s; ctx.save(); ctx.globalAlpha = alpha;
      part(ctx, pup, J, E, 'legF', J.hip, J.kF, J.fF, 3); tube(ctx, [J.neck, mid(J.neck, J.head, pup.noHead ? 0.35 : 0.8)], 4 * s, '#f0a08f', s);
      along(ctx, J.neck, J.hip, J.facing || 1, (L) => torso(ctx, L, s, pup.t || 0)); ctx.restore(); FLAT = null;
    },
    hair(ctx, pup, J, alpha) {
      if (pup.noHead) return; flat(pup); const E = state(pup), t = pup.t || 0, d = drift(pup, 5), k = popK(E, 'head', t); ctx.save(); ctx.globalAlpha = alpha; ctx.translate(d.x, d.y);
      // a head on a spring
      const n = pup.fx.neck; if (n) { const f = J.facing || 1, x = n.x * J.s * f, y = n.y * J.s; LIMB.spring(ctx, J.neck, { x: J.head.x + x * 0.5, y: J.head.y + y * 0.5 }, { x: J.head.x + x - f * 6 * J.s, y: J.head.y + y }, J.s, f, true); ctx.translate(x, y); }
      inHead(ctx, J);
      const mad = pup.flash > 0 || pup.fx.unravel; head(ctx, J.s * k, t, E.head, E.top, { topK: popK(E, 'top', t), open: mad ? 1.25 : undefined, wide: pup.fx.unravel ? 1.12 : 1 }); ctx.restore(); FLAT = null;
    },
    front(ctx, pup, J, alpha) {
      const E = state(pup); if (pup.def.trailRGB && pup.trailA) { pup.trailA.draw(ctx, pup.def.trailRGB); pup.trailB.draw(ctx, pup.def.trailRGB); }
      flat(pup); ctx.save(); ctx.globalAlpha = alpha; part(ctx, pup, J, E, 'armF', J.sh, J.eF, J.hF, 1); if (!pup.entHold) orbit(ctx, pup, J, true); ctx.restore(); FLAT = null;
    },
  };
  /** the whole of him in one flat colour */
  function sil(ctx, pup, J, color, alpha) {
    const E = pup.fx.entB || state(pup), t = pup.t || 0, f = J.facing || 1, s = J.s; FLAT = LINE = color; ctx.save(); ctx.globalAlpha = alpha;
    try {
      if (pup.def.entBoss) extra(ctx, pup, J, E);
      limb(ctx, E.armB, J.sh, J.eB, J.hB, s, f, t, false, 0); limb(ctx, E.legB, J.hip, J.kB, J.fB, s, f, t, true, 14); limb(ctx, E.legF, J.hip, J.kF, J.fF, s, f, t, true, 21);
      along(ctx, J.neck, J.hip, f, (L) => torso(ctx, L, s, t)); tube(ctx, [J.neck, J.head], 4 * s, color, s); if (!pup.noHead) { ctx.save(); inHead(ctx, J); head(ctx, s, t, E.head, E.top); ctx.restore(); } limb(ctx, E.armF, J.sh, J.eF, J.hF, s, f, t, false, 7);
    } finally { FLAT = LINE = null; ctx.restore(); ctx.globalAlpha = 1; }
  }

  SL.EntropyLook = { ARMS, LEGS, LIMB, BITS, state, reroll, limb, torso, head, inHead, along, eye, dot, tube, ink, decor, sil, rnd };
})();
