/* Stick Legends — champion skins, third helping: the first dozen, done again. They used to be a new colour and
   something on the head; now each is one idea all the way through, with a head that isn't a head and parts that keep
   moving (and know when he's running, falling or swinging). Built with layers() from skin-remakes.js */
(function () {
  'use strict';
  const SL = window.SL, INK = SL.INK || '#1c1b1f', TAU = Math.PI * 2, U = SL.U, PI = Math.PI;
  const D = SL.Skins.designs, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  const { inHead, along, T, poly, shape, circling, star, rnd, disc, oval, line, wire, rbox, fillInk, flame, glow, gear, layers, st, bands, under } = SL.SkinKit;

  // ---------------- what he's doing ----------------
  /** smoothed: run -0.5..1 (forward speed), fall -0.6..1, sw 0..1 (how hard a hand or foot has just been swung), a: an angle that
      goes round, faster the busier he is */
  function mo(pup, J) {
    const t = T(pup), N = J.neck, H = J.hip, rel = (p) => [p.x - H.x, p.y - H.y]; let Z = pup._mo;
    if (!Z || t < Z.t || t - Z.t > 0.5 || Math.hypot(N.x - Z.x, N.y - Z.y) > 260 * J.s) return (pup._mo = { t, x: N.x, y: N.y, vx: 0, vy: 0, run: 0, fall: 0, sw: 0, a: Z ? Z.a : 0, h: rel(J.hF), k: rel(J.fF) });
    const dt = t - Z.t; if (dt < 0.012) return Z;
    const v = (a, b) => U.clamp((a - b) / dt / J.s, -1100, 1100), h = rel(J.hF), k = rel(J.fF), sp = max(Math.hypot(h[0] - Z.h[0], h[1] - Z.h[1]), Math.hypot(k[0] - Z.k[0], k[1] - Z.k[1]) * 0.8) / dt / J.s;
    Z.vx = U.lerp(Z.vx, v(N.x, Z.x), 0.28); Z.vy = U.lerp(Z.vy, v(N.y, Z.y), 0.28); Z.x = N.x; Z.y = N.y; Z.t = t; Z.h = h; Z.k = k;
    Z.run = U.clamp(Z.vx * J.facing / 620, -0.5, 1); Z.fall = U.clamp(Z.vy / 800, -0.6, 1); Z.sw = max(Z.sw * Math.exp(-4.5 * dt), U.clamp((sp - 420) / 600, 0, 1)); Z.a = (Z.a + dt * (1 + 5 * Z.sw + 1.5 * abs(Z.run))) % (TAU * 60);
    return Z;
  }
  /** a sheet of cloth from the shoulders: gives back at(u, v), u 0 (his side) to 1 (the far edge), v 0 (the neck) to 1 (the hem) */
  function cloth(pup, J, Z, o) {
    const s = J.s, f = J.facing, t = T(pup), O = o.from || J.neck, X = O.x - f * (o.dx === undefined ? 2 : o.dx) * s, Y = O.y + (o.dy === undefined ? 1 : o.dy) * s, run = Z.run, fall = Z.fall;
    return (u, v) => {
      const a = (o.a || 0.25) + 0.95 * max(0, run) * (0.5 + 0.5 * v) + 0.3 * min(0, run) + 0.85 * max(0, fall) * v + 0.1 * sin(t * 2.2 - v * 3), L = o.len * v, q = (u - 0.42) * (o.w0 + (o.w1 - o.w0) * v) * 1.5, w = sin(t * 3.4 - v * 4.4 + u * 6.5) * 4 * v * (0.6 + abs(run));
      return [X + f * (-sin(a) * L - q * cos(a) + w * 0.35) * s, Y + (cos(a) * L - q * sin(a) * 0.87 + w * 0.8) * s];
    };
  }
  /** the outline of it. hem(u): how far down it goes there */
  function hemmed(ctx, at, hem, n) {
    n = n || 12; ctx.beginPath(); const go = (u, v) => { const p = at(u, v); ctx.lineTo(p[0], p[1]); };
    for (let i = 0; i <= 5; i++) go(0, i / 5 * hem(0)); for (let i = 1; i <= n; i++) go(i / n, hem(i / n)); for (let i = 4; i >= 0; i--) go(1, i / 5 * hem(1)); ctx.closePath();
  }
  const cell = (ctx, at, u0, v0, u1, v1) => { const a = at(u0, v0), b = at(u1, v0), c = at(u1, v1), d = at(u0, v1); poly(ctx, [a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1]]); };
  /** a jagged spark from one place to another; it jumps 16 times a second */
  function zap(ctx, x0, y0, x1, y1, sd, amp, w, col, pup) {
    const k = Math.floor(T(pup) * 16), n = 6, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1, P = [x0, y0];
    for (let i = 1; i < n; i++) { const u = i / n, j = (rnd(i * 7 + sd * 13 + k * 3) - 0.5) * 2 * amp * sin(u * PI); P.push(x0 + (x1 - x0) * u + nx / L * j, y0 + (y1 - y0) * u + ny / L * j); } P.push(x1, y1);
    line(ctx, P, col, w * 2.4); line(ctx, P, '#ffffff', w);
  }
  const at2 = (a, b, u) => [U.lerp(a.x, b.x, u), U.lerp(a.y, b.y, u)];
  /** a cuff, boot top or bracer: a box over a stretch of the limb */
  const cuff = (ctx, l, s, u0, u1, w, fill, lw) => shape(ctx, [l * u0, -w * s, l * u1, -w * s, l * u1, w * s, l * u0, w * s], fill, (lw || 1.3) * s);

  // =====================================================================
  // JUKO — NIGHTWATCH: SOVEREIGN isn't the only one with a clock. A gold pocket watch for a head, lid open behind it and
  // hands that race when he does; a waistcoat with its chain; the numerals he's collected going round him; and the
  // night itself for a cloak, stars and all, with morning just showing at the hem
  // =====================================================================
  D.juko = (def) => {
    const GD = '#e9bf5a', GL = '#ffe9a8', GK = '#9a6d1e', NV = '#1a2148', NVD = '#111633', IV = '#fbf3dc', NUM = ['XII', 'II', 'IV', 'VI', 'VIII', 'X'];
    const nums = (front) => (ctx, pup, J) => circling(ctx, J, pup, front, 6, 0.9, 40, 10, 2, (x, y, i, a, s) => { ctx.font = '700 ' + (10 * s * (0.85 + 0.2 * sin(a))).toFixed(1) + 'px Georgia, "Times New Roman", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.strokeText(NUM[i], x, y + sin(a * 2 + i) * 3 * s); ctx.fillStyle = front ? GL : GK; ctx.fillText(NUM[i], x, y + sin(a * 2 + i) * 3 * s); });
    const B = def.decor || {};
    return {
      skinName: 'NIGHTWATCH', jkPlain: true, fx: ['58,44,140', '240,200,100', '255,246,214'], fxFilter: null,
      // SOVEREIGN to match: midnight and gold
      jkPal: { skin: '#3b4f9c', skinD: '#222e66', skinL: '#a9bcff', gold: GD, goldD: GK, plate: '#fbf3dc', plateD: '#c9b98c', cloth: '#1a2148', clothD: '#0f1330', eye: '#fff2b0', off: '#3a3e55', white: '#ffffff' },
      style: st(def, { color: NV, colorBack: NVD, glowRGB: '240,200,100', width: 6.4, rim: GD, rimW: 1.1 }), colors: { main: '#3a4fa0', light: '#ffe9a8', dark: NVD },
      decor: layers({ decor: { back: B.back } }, {
        keep: ['back'], over: nums(true),
        back(ctx, pup, J, s) {
          nums(false)(ctx, pup, J); const Z = mo(pup, J), t = T(pup), at = cloth(pup, J, Z, { len: 78, w0: 9, w1: 34 }), hem = (u) => 0.8 + 0.2 * abs(cos(u * PI * 1.5)), p0 = at(0.4, 0), p1 = at(0.4, 1);
          hemmed(ctx, at, hem, 18); const g = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]); g.addColorStop(0, '#0d1130'); g.addColorStop(0.5, '#28307a'); g.addColorStop(0.78, '#7a4a96'); g.addColorStop(1, '#f0a35e'); ctx.strokeStyle = INK; ctx.lineWidth = 4.6 * s; ctx.stroke(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = GD; ctx.lineWidth = 1.7 * s; ctx.stroke();
          for (let i = 0; i < 15; i++) { const p = at(0.1 + rnd(i) * 0.8, 0.14 + rnd(i + 40) * 0.6), k = 0.5 + 0.5 * sin(t * 3 + i * 1.9); star(ctx, p[0], p[1], (1 + 1.7 * k * rnd(i + 9)) * s, '#fffbe6', i); }
          const m = at(0.52, 0.42); disc(ctx, m[0], m[1], 5.4 * s, GL); disc(ctx, m[0] + 2.6 * s * J.facing, m[1] - 1.2 * s, 4.7 * s, '#222a6c');
        },
        tex(ctx, l, s, pup, k, i, b) { if (k[0] === 'a') { if (i) { cuff(ctx, l, s, 0.6, 0.76, 4.4, IV); disc(ctx, l * 0.68, 0, 1.3 * s, GD); disc(ctx, l, 0, 4.7 * s, IV, 1.4 * s); } else gear(ctx, l, 0, 4.6 * s, 8, mo(pup, pup.J).a * (b ? -1.4 : 1.4), GD, s); } else { line(ctx, [l * 0.12, 0, l * (i ? 0.62 : 0.9), 0], b ? GK : GD, 0.9 * s); if (i) { cuff(ctx, l, s, 0.66, 1.08, 4.6, '#0b0d1c'); cuff(ctx, l, s, 0.62, 0.72, 5, GD); } } },
        torso(ctx, l, s, pup) {
          shape(ctx, [0, -5.4 * s, l * 0.9, -5 * s, l * 1.06, -1 * s, l * 0.9, 4 * s, 0, 5 * s], '#31408e', 1.4 * s); shape(ctx, [0, -5 * s, l * 0.36, -1 * s, 0, 3 * s], IV, 1.2 * s); shape(ctx, [l * 0.02, -4 * s, l * 0.2, -5.6 * s, l * 0.14, -1 * s, l * 0.2, 2 * s, l * 0.02, 1.4 * s], '#8a2f56', 1.1 * s);
          for (let i = 0; i < 3; i++) for (const y of [-3, 1]) disc(ctx, l * (0.46 + i * 0.16), y * s, 1.2 * s, GD); const sg = sin(T(pup) * 2.6) * 1.4; ctx.beginPath(); ctx.moveTo(l * 0.62, -3 * s); ctx.quadraticCurveTo(l * 0.98 + sg * s, -8 * s, l * 0.8, 4 * s); ctx.strokeStyle = INK; ctx.lineWidth = 2.8 * s; ctx.stroke(); ctx.strokeStyle = GL; ctx.lineWidth = 1.5 * s; ctx.setLineDash([2.2 * s, 1.1 * s]); ctx.stroke(); ctx.setLineDash([]);
        },
        head(ctx, s, pup, J) {
          const Z = mo(pup, J), t = T(pup), y0 = 1.5 * s, fl = pup.flash > 0;
          // the lid, open behind him, with a moon engraved in it
          ctx.save(); ctx.translate(-17 * s, 7 * s); ctx.rotate(0.35 + 0.12 * sin(t * 2) + Z.run * 0.3); oval(ctx, -5 * s, 0, 8 * s, 15 * s, 0, GK, 2 * s); oval(ctx, -4 * s, 0, 5.8 * s, 12 * s, 0, GD); oval(ctx, -4 * s, 0, 3.4 * s, 6.6 * s, 0, GK); oval(ctx, -2.8 * s, 1 * s, 3 * s, 5.6 * s, 0, GD); ctx.restore(); wire(ctx, [-14 * s, 3 * s, -18 * s, 4 * s], GD, 2.6 * s, 2 * s);
          // the winder, and its ring
          ctx.beginPath(); ctx.arc(0, 24.5 * s, 5.2 * s, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 4.4 * s; ctx.stroke(); ctx.strokeStyle = GD; ctx.lineWidth = 2.2 * s; ctx.stroke(); rbox(ctx, -3.8 * s, 15 * s, 7.6 * s, 6 * s, 1.4 * s); fillInk(ctx, GL, 1.6 * s); for (const x of [-1.6, 0.4, 2.2]) line(ctx, [x * s, 16.4 * s, x * s, 19.8 * s], GK, 0.8 * s);
          disc(ctx, 0, y0, 16 * s, GD, 2.3 * s); ctx.beginPath(); ctx.arc(0, y0, 14.4 * s, 0.6, 2.6); ctx.strokeStyle = GL; ctx.lineWidth = 1.5 * s; ctx.stroke(); disc(ctx, 0, y0, 12.8 * s, fl ? '#ffffff' : IV, 1.5 * s);
          for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 3 ? 10.6 : 9.4; line(ctx, [cos(a) * r * s, y0 + sin(a) * r * s, cos(a) * 11.7 * s, y0 + sin(a) * 11.7 * s], INK, (i % 3 ? 0.9 : 1.9) * s); }
          // the works show through a window in his chin; two eyes, lit
          ctx.save(); ctx.beginPath(); ctx.arc(1.5 * s, y0 - 5.4 * s, 4 * s, 0, TAU); ctx.fillStyle = NVD; ctx.fill(); ctx.clip(); gear(ctx, 0, y0 - 6.4 * s, 3.2 * s, 7, Z.a * 2, GD, s * 0.7); gear(ctx, 4.4 * s, y0 - 3.6 * s, 2.4 * s, 6, -Z.a * 2.6, '#c98a4a', s * 0.7); ctx.restore(); ctx.beginPath(); ctx.arc(1.5 * s, y0 - 5.4 * s, 4 * s, 0, TAU); ctx.strokeStyle = GK; ctx.lineWidth = 1.1 * s; ctx.stroke();
          for (const x of [-1.6, 6.4]) { shape(ctx, [(x - 2.4) * s, y0 + 5 * s, (x + 2.2) * s, y0 + (x < 0 ? 4 : 5) * s, (x + 1.8) * s, y0 + 1.4 * s, (x - 1.6) * s, y0 + 1.6 * s], NV, 0.6 * s); disc(ctx, (x + 0.6) * s, y0 + 3 * s, 0.9 * s, '#9db8ff'); }
          const hand = (a, L, w, c) => { ctx.save(); ctx.translate(0, y0); ctx.rotate(a); shape(ctx, [-2 * s, -w * s, L * 0.6 * s, -w * 1.5 * s, L * s, 0, L * 0.6 * s, w * 1.5 * s, -2 * s, w * s], c, 0.8 * s); ctx.restore(); }; hand(PI / 2 - Z.a * 0.25, 6.6, 0.9, NV); hand(PI / 2 - Z.a * 3, 10.4, 0.7, '#a8323e'); disc(ctx, 0, y0, 1.7 * s, GD, 0.9 * s);
          ctx.beginPath(); ctx.arc(-0.5 * s, y0 + 0.5 * s, 11 * s, 1.9, 2.9); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2 * s; ctx.stroke();
        },
      }),
    };
  };

  // =====================================================================
  // VOLT — PLASMA GLOBE: put a hand on it. A glass ball for a head with lightning crawling round the inside, copper wound
  // round every limb, two coils on his back that won't stop talking to each other, and his flex trailing behind
  // =====================================================================
  D.volt = (def) => {
    const CU = '#d9793a', CUD = '#8f4a1f', BR = '#c9c4d8', V = '#a56bff', DK = '#221a38';
    const tops = (J, s, Z) => { const f = J.facing, p = at2(J.neck, J.hip, 0.2); return [[1.2, 44], [0.42, 62]].map(([a, L]) => { const q = -PI / 2 - f * (a + Z.run * 0.3); return [p[0], p[1], p[0] + cos(q) * L * s, p[1] + sin(q) * L * s, q]; }); };
    return {
      skinName: 'PLASMA GLOBE', fx: ['74,24,170', '176,112,255', '240,228,255'],
      style: st(def, { color: DK, colorBack: '#181228', glowRGB: '176,112,255', width: 6.2, rim: V, rimW: 1.1 }), colors: { main: '#8a4be0', light: '#efe2ff', dark: DK },
      decor: layers(def, {
        back(ctx, pup, J, s) {
          const Z = mo(pup, J), t = T(pup), f = J.facing, C = tops(J, s, Z);
          // the flex
          const h = J.hip, P = [h.x - f * 2 * s, h.y]; for (let i = 1; i < 9; i++) P.push(h.x - f * (2 + i * (4 + 3 * max(0, Z.run))) * s, h.y + (min(30, i * i * 0.75) * (1 - 0.8 * max(0, Z.run)) + sin(t * 4 - i * 0.8) * i * 0.5) * s); wire(ctx, P, '#4a3f66', 2.4 * s, 2.2 * s); const e = P.length - 2; ctx.save(); ctx.translate(P[e], P[e + 1]); ctx.scale(f, 1); rbox(ctx, -9 * s, -3.6 * s, 9 * s, 7.2 * s, 2 * s); fillInk(ctx, BR, 1.5 * s); wire(ctx, [-10 * s, -1.8 * s, -13 * s, -1.8 * s], '#f0c46a', 1.2 * s, 1.4 * s); wire(ctx, [-10 * s, 1.8 * s, -13 * s, 1.8 * s], '#f0c46a', 1.2 * s, 1.4 * s); ctx.restore();
          for (const [x0, y0, x1, y1, a] of C) {
            wire(ctx, [x0, y0, x1, y1], CUD, 6.4 * s, 2.6 * s); ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); const L = Math.hypot(x1 - x0, y1 - y0); for (let q = 12 * s; q < L - 4 * s; q += 2.7 * s) line(ctx, [q, -3 * s, q + 0.8 * s, 3 * s], CU, 1.3 * s); ctx.translate(L, 0); oval(ctx, 0, 0, 3.6 * s, 8.6 * s, 0, BR, 1.8 * s); oval(ctx, 0.9 * s, -2.6 * s, 1.2 * s, 3.6 * s, 0, '#ffffff'); disc(ctx, 4 * s, 0, 2.7 * s, '#f3ecff', 1.4 * s); ctx.restore();
          }
          const q = (t * 1.7) % 1; for (let i = 0; i < 2; i++) zap(ctx, C[0][2], C[0][3], C[1][2], C[1][3], i, 9 * s, 1.1 * s, V, pup); if (q < 0.4 + Z.sw) zap(ctx, C[1][2], C[1][3], J.head.x, J.head.y, 5, 9 * s, 1 * s, V, pup);
        },
        tex(ctx, l, s, pup, k, i, b) {
          if (!i) { for (let q = 0.22; q < 0.86; q += 0.085) line(ctx, [l * q, -3.1 * s, l * q + 0.9 * s, 3.1 * s], b ? CUD : CU, 1.5 * s); for (const u of [0.14, 0.92]) oval(ctx, l * u, 0, 1.8 * s, 5 * s, 0, BR, 1.2 * s); }
          else { const p = 0.5 + 0.5 * sin(T(pup) * 9 + (k === 'armF' ? 0 : 2)); line(ctx, [l * 0.2, 0, l * 0.74, 0], V, 2.4 * s); line(ctx, [l * 0.2, 0, l * 0.74, 0], '#ffffff', (0.7 + 0.8 * p) * s); if (k[0] === 'l') cuff(ctx, l, s, 0.8, 1.08, 4.8, '#3d3160'); else disc(ctx, l, 0, 4.4 * s, '#3d3160', 1.4 * s); }
        },
        torso(ctx, l, s, pup) { cuff(ctx, l, s, 0.02, 0.9, 4.4, '#372b58'); const p = T(pup) * 1.2 % 1; for (let i = 0; i < 4; i++) { ctx.fillStyle = (i / 4 < p) ? '#e8d6ff' : '#5a478c'; ctx.fillRect(l * (0.72 - i * 0.15), -2.4 * s, l * 0.09, 4.8 * s); } oval(ctx, l * 0.94, 0, 2 * s, 5.6 * s, 0, BR, 1.2 * s); },
        over(ctx, pup, J, s) { const Z = mo(pup, J), t = T(pup), h = J.hF, k = Math.floor(t * 9); if (Z.sw > 0.15 || rnd(k) > 0.45) for (let i = 0; i < 2 + 2 * Z.sw; i++) { const a = rnd(k + i * 5) * TAU, r = (11 + 10 * Z.sw) * s; zap(ctx, h.x, h.y, h.x + cos(a) * r, h.y + sin(a) * r, i, 4 * s, 0.9 * s, V, pup); } },
        head(ctx, s, pup, J) {
          const Z = mo(pup, J), t = T(pup), R = 16.5 * s, y0 = 4 * s, k = Math.floor(t * 5);
          shape(ctx, [-9.5 * s, -9 * s, 9.5 * s, -9 * s, 12 * s, -15 * s, -12 * s, -15 * s], '#4a3a78', 1.9 * s); line(ctx, [-9 * s, -12 * s, 9 * s, -12 * s], V, 1.2 * s);
          const g = ctx.createRadialGradient(0, y0, 2 * s, 0, y0, R); g.addColorStop(0, '#8b4ee6'); g.addColorStop(0.55, '#3a1d78'); g.addColorStop(1, '#170d33'); disc(ctx, 0, y0, R, pup.flash > 0 ? '#ffffff' : g, 2.2 * s);
          for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.5 + rnd(i + k) * 0.6, r = R - 1.6 * s, x = cos(a) * r, y = y0 + sin(a) * r; zap(ctx, 0, y0 - 8.4 * s, x, y, i + 11, 5 * s, (0.75 + 0.6 * Z.sw) * s, i % 2 ? '#ff7be0' : '#8f9bff', pup); disc(ctx, x, y, 1.9 * s, '#ffffff'); }
          shape(ctx, [-2.4 * s, y0 - 15.6 * s, 2.4 * s, y0 - 15.6 * s, 1.2 * s, y0 - 9 * s, -1.2 * s, y0 - 9 * s], '#c9c4d8', 1 * s); disc(ctx, 0, y0 - 8.4 * s, 2.2 * s, '#ffffff');
          // the eyes are the two brightest places in it
          for (const [x, w] of [[1.6, 6], [10.4, 4.6]]) shape(ctx, [(x - w * 0.6) * s, y0 + (x < 5 ? 8 : 5) * s, (x + w * 0.6) * s, y0 + (x < 5 ? 5 : 7.4) * s, (x + w * 0.5) * s, y0 + 0.4 * s, (x - w * 0.45) * s, y0 + 0.6 * s], '#ffffff', 1.8 * s);
          ctx.beginPath(); ctx.arc(0, y0, R * 0.82, 1.8, 2.7); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round'; ctx.stroke(); disc(ctx, -R * 0.78, y0 - R * 0.05, 1.2 * s, 'rgba(255,255,255,0.8)');
        },
      }),
    };
  };

  // =====================================================================
  // ECHO — AFTERHOURS: she isn't at the club, she is the club. A mirror ball for a head, turning, throwing beams across the
  // room and spots across the floor, neon cat-ear headphones over the top, speakers for a chest, and flares
  // =====================================================================
  D.echo = (def) => {
    const PK = '#ff4fb0', CY = '#4fe8ff', VI = '#8a5cff', YL = '#ffe66b', DK = '#2a1650', LIT = [PK, CY, VI, YL];
    const beat = (pup) => Math.pow(max(0, 1 - ((T(pup) * 2.1) % 1)), 2);
    return {
      skinName: 'AFTERHOURS', fx: ['120,20,110', '255,79,176', '200,250,255'], fxFilter: null,
      style: st(def, { color: DK, colorBack: '#1d0f3a', glowRGB: '255,79,176', width: 6.2, rim: PK, rimW: 1.4 }), colors: { main: '#e8559c', light: '#ffd1ea', dark: DK },
      decor: layers(def, {
        keep: [],
        back(ctx, pup, J, s, al) {
          const t = T(pup), h = J.head, Z = mo(pup, J);
          // beams off the ball
          for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.55, L = (78 + 20 * Z.sw) * s, w = 0.13, g = ctx.createRadialGradient(h.x, h.y, 10 * s, h.x, h.y, L), rgb = ['255,79,176', '79,232,255', '138,92,255'][i % 3]; g.addColorStop(0, 'rgba(' + rgb + ',0.5)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.x + cos(a - w) * L, h.y + sin(a - w) * L); ctx.lineTo(h.x + cos(a + w) * L, h.y + sin(a + w) * L); ctx.fill(); }
          // and spots going over the floor
          if (pup.grounded) for (let i = 0; i < 9; i++) { const u = ((i / 9 + t * 0.12) % 1), x = pup.x + (u - 0.5) * 170 * s; ctx.globalAlpha = al * sin(u * PI) * 0.85; oval(ctx, x, pup.y + (2 + (i % 3) * 3.4) * s, 6 * s, 1.7 * s, 0, LIT[i % 4]); } ctx.globalAlpha = al;
          // the lead
          const b = J.hip, f = J.facing; ctx.beginPath(); ctx.moveTo(h.x - J.fw.x * 8 * s, h.y - J.fw.y * 8 * s); ctx.bezierCurveTo(h.x - f * 26 * s, h.y + 16 * s, b.x - f * (22 + 14 * max(0, Z.run) + sin(t * 2) * 3) * s, b.y - 14 * s, b.x - f * 5 * s, b.y); ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.stroke(); ctx.strokeStyle = CY; ctx.lineWidth = 1.7 * s; ctx.stroke();
        },
        tex(ctx, l, s, pup, k, i, b) {
          const c = k[0] === 'a' ? CY : PK; if (i && k[0] === 'l') { const w = 9.5, sw = sin(T(pup) * 5 + (b ? 2 : 0)) * 1.2; shape(ctx, [l * 0.12, -3.6 * s, l * 1.02, (-w + sw) * s, l * 1.08, 0, l * 1.02, (w + sw) * s, l * 0.12, 3.6 * s], b ? '#3a2170' : '#4b2c92', 1.6 * s); line(ctx, [l * 0.94, (-w + 1.6 + sw) * s, l * 1, 0, l * 0.94, (w - 1.6 + sw) * s], c, 1.7 * s); for (let q = 0; q < 6; q++) star(ctx, l * (0.36 + 0.09 * q), (rnd(q + 3) - 0.5) * (4 + q * 1.8) * s, (1 + rnd(q)) * s, LIT[q % 4], T(pup) * 2 + q); }
          else { line(ctx, [l * 0.12, 0, l * 0.88, 0], c, 2 * s); line(ctx, [l * 0.12, 0, l * 0.88, 0], '#ffffff', 0.8 * s); if (i) { for (const u of [0.56, 0.72]) cuff(ctx, l, s, u, u + 0.1, 4.4, u < 0.6 ? PK : YL, 1); } }
        },
        torso(ctx, l, s, pup) {
          // the speakers: they jump on the beat
          const b = beat(pup); rbox(ctx, -1 * s, -7.4 * s, l * 1.02, 14 * s, 2.6 * s); fillInk(ctx, '#1b1130', 1.7 * s); rbox(ctx, 0.6 * s, -5.8 * s, l * 1.02 - 3.2 * s, 10.8 * s, 1.8 * s); ctx.strokeStyle = PK; ctx.lineWidth = 1 * s; ctx.stroke();
          for (const [u, r, c] of [[0.22, 3.6, CY], [0.64, 5, PK]]) { disc(ctx, l * u, -0.4 * s, (r + 0.9 * b) * s, '#4a3b74', 1.1 * s); ctx.beginPath(); ctx.arc(l * u, -0.4 * s, (r * 0.72 + 0.9 * b) * s, 0, TAU); ctx.strokeStyle = c; ctx.lineWidth = 1.2 * s; ctx.stroke(); disc(ctx, l * u, -0.4 * s, (r * 0.34 + 0.6 * b) * s, '#ffffff'); }
        },
        arm(ctx, pup, J, s) { disc(ctx, J.hF.x, J.hF.y, 4.6 * s, PK, 1.4 * s); },
        head(ctx, s, pup, J) {
          const t = T(pup), R = 15 * s, y0 = 2.5 * s, n = 7, m = 14, rot = t * 0.9 + mo(pup, J).a * 0.3, b = beat(pup);
          disc(ctx, 0, y0, R, '#1d0f3a', 2.4 * s);
          for (let i = 0; i < n; i++) { const p0 = -PI / 2 + i / n * PI, p1 = p0 + PI / n * 0.9; for (let j = 0; j < m; j++) { const a0 = j / m * TAU + rot + (i % 2) * 0.2, q = ((a0 + PI) % TAU + TAU) % TAU - PI, q1 = q + TAU / m * 0.88; if (q < -1.62 || q1 > 1.75) continue; const X = (p, a) => [sin(U.clamp(a, -PI / 2, PI / 2)) * cos(p) * R, y0 + sin(p) * R], A = X(p0, q), B2 = X(p0, q1), C = X(p1, q1), E = X(p1, q), h = rnd(i * 17 + j * 5 + Math.floor(t * 3 + rnd(i * 9 + j) * 5)), lit = cos(q - 0.5) * cos(p0 - 0.5); ctx.fillStyle = pup.flash > 0 ? '#ffffff' : h > 0.82 ? '#ffffff' : h > 0.45 ? LIT[(i * 3 + j) % 4] : lit > 0.55 ? '#d9cdf5' : lit > 0.1 ? '#8f7cc4' : '#54408c'; poly(ctx, [A[0], A[1], B2[0], B2[1], C[0], C[1], E[0], E[1]]); ctx.fill(); } }
          // a bar of light for eyes
          rbox(ctx, -0.5 * s, y0 - 1 * s, 16.5 * s, 7 * s, 2.6 * s); fillInk(ctx, '#160a2c', 1.6 * s); for (let i = 0; i < 6; i++) { const h = (1 + 3.8 * abs(sin(t * (6 + i * 1.3) + i))) * s; ctx.fillStyle = i % 2 ? PK : CY; ctx.fillRect((1.4 + i * 2.3) * s, y0 + 2.5 * s - h / 2, 1.5 * s, h); }
          // the headphones
          const ear = (x, l) => { shape(ctx, [(x - 5.4) * s, y0 + 13 * s, (x + l) * s, y0 + 27 * s, (x + 5.2) * s, y0 + 13.4 * s], '#2a1650', 2 * s); poly(ctx, [(x - 2.6) * s, y0 + 15 * s, (x + l * 0.8) * s, y0 + (22.6 + b) * s, (x + 2.8) * s, y0 + 15 * s]); ctx.fillStyle = PK; ctx.fill(); }; ear(-8, -4); ear(5.5, 2);
          ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, y0, R + 1.6 * s, 0.35, PI - 0.1); ctx.strokeStyle = INK; ctx.lineWidth = 5.4 * s; ctx.stroke(); ctx.strokeStyle = CY; ctx.lineWidth = 2.4 * s; ctx.stroke();
          oval(ctx, -7.4 * s, y0 - 1 * s, 6.2 * s, 8.8 * s, 0, '#2a1650', 2 * s); ctx.beginPath(); ctx.ellipse(-7.4 * s, y0 - 1 * s, 4 * s, 6.4 * s, 0, 0, TAU); ctx.strokeStyle = CY; ctx.lineWidth = 1.8 * s; ctx.stroke(); star(ctx, -7.4 * s, y0 - 1 * s, (2.6 + 1.6 * b) * s, PK, PI);
        },
      }),
    };
  };

  // =====================================================================
  // ORBIT — ABDUCTION: gravity was never theirs, it's borrowed. A flying saucer for a head with somebody small and green at the
  // controls, a beam coming down out of the bottom of it, and a cow that hasn't worked out what's happening
  // =====================================================================
  D.orbit = (def) => {
    const GR = '#7dff5a', GD = '#2f9a2a', SV = '#cfd6e4', SD = '#7f889c';
    const cow = (ctx, x, y, s, a) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); for (const [q, k] of [[-5, 0], [-2.4, 1], [3, 2], [5.4, 3]]) { const w = sin(a * 5 + k * 2) * 1.6; wire(ctx, [q, 3, q + w, 8], '#f4f0ea', 1.5, 1.8); } wire(ctx, [-8, -2, -11.5, 1 + sin(a * 6) * 2], '#f4f0ea', 0.9, 1.6);
      rbox(ctx, -8, -4.6, 16, 9.4, 4); fillInk(ctx, '#fbf8f2', 1.5); ctx.fillStyle = INK; for (const [q, w, r] of [[-4, -1.6, 2.6], [2.4, 1.6, 2.3], [4, -3, 1.4]]) { ctx.beginPath(); ctx.ellipse(q, w, r * 1.2, r * 0.8, 0.4, 0, TAU); ctx.fill(); } oval(ctx, -1.5, 4.6, 2, 1.2, 0, '#f2a3b0', 0.8);
      rbox(ctx, 6, -8.6, 7.4, 7.4, 2.4); fillInk(ctx, '#fbf8f2', 1.4); rbox(ctx, 10.4, -5.6, 5, 4.6, 1.8); fillInk(ctx, '#f2a3b0', 1.2); disc(ctx, 9.6, -6.2, 1.5, '#ffffff', 0.8); disc(ctx, 9.9, -6, 0.7, INK); line(ctx, [7, -9, 5.4, -11], '#e0c98a', 1.4); line(ctx, [11, -9, 12.2, -11], '#e0c98a', 1.4); disc(ctx, 9.4, 0.2, 1.4, '#e9bf5a', 0.8); ctx.restore();
    };
    const post = (ctx, x, y, s, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); wire(ctx, [0, 0, 0, 9 * s], '#8a5a34', 2 * s, 1.8 * s); rbox(ctx, -5 * s, -5 * s, 10 * s, 6 * s, 2.6 * s); fillInk(ctx, '#d8465a', 1.3 * s); line(ctx, [3 * s, -5 * s, 3 * s, -8.6 * s, 5.4 * s, -8 * s], '#ffd35a', 1.5 * s); ctx.restore(); };
    const junk = (front) => (ctx, pup, J) => circling(ctx, J, pup, front, 2, 0.85, 40, 9, 2, (x, y, i, a, s) => { const w = sin(a * 1.7 + i * 2) * 6 * s; if (i) post(ctx, x, y + w, s * 0.95, T(pup) * 1.3); else cow(ctx, x, y + w, s * 0.95, sin(T(pup) * 0.9) * 0.6 + T(pup) * 0.35); });
    return {
      skinName: 'ABDUCTION', fx: ['20,110,40', '125,255,90', '232,255,220'],
      style: st(def, { color: SV, colorBack: '#a3abbd', glowRGB: '125,255,90', width: 6.2, parts: { armF: SV, legF: SV, torso: SV, armB: '#a3abbd', legB: '#a3abbd', head: SD } }), colors: { main: '#5fae4a', light: '#dcffd0', dark: '#1f3a28' },
      decor: layers(def, {
        filter: 'hue-rotate(-140deg) saturate(0.75) brightness(1.1)', over: junk(true),
        back(ctx, pup, J, s) {
          // the beam: straight down, whatever he's doing
          const h = J.head, t = T(pup), y1 = max(J.hip.y + 44 * s, h.y + 60 * s), g = ctx.createLinearGradient(0, h.y, 0, y1); g.addColorStop(0, 'rgba(140,255,100,0.62)'); g.addColorStop(1, 'rgba(140,255,100,0.04)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(h.x - 9 * s, h.y); ctx.lineTo(h.x + 9 * s, h.y); ctx.lineTo(h.x + 44 * s, y1); ctx.lineTo(h.x - 44 * s, y1); ctx.fill();
          for (let i = 0; i < 4; i++) { const u = 1 - (i / 4 + t * 0.45) % 1; ctx.beginPath(); ctx.ellipse(h.x, U.lerp(h.y, y1, u), U.lerp(9, 44, u) * s, U.lerp(2, 7, u) * s, 0, 0, TAU); ctx.strokeStyle = 'rgba(225,255,205,' + (0.75 * (1 - u) + 0.12).toFixed(2) + ')'; ctx.lineWidth = 1.7 * s; ctx.stroke(); } junk(false)(ctx, pup, J);
        },
        tex(ctx, l, s, pup, k, i, b) { oval(ctx, l * 0.02, 0, 2.2 * s, 4.4 * s, 0, '#39415a'); const n = 3; for (let q = 0; q < n; q++) { const on = (Math.floor(T(pup) * 6) + q + i * 3) % 5 === 0; rbox(ctx, l * (0.24 + q * 0.2), -1.3 * s, l * 0.13, 2.6 * s, 1 * s); ctx.fillStyle = on ? '#f2ffe8' : b ? GD : '#58d43c'; ctx.fill(); } if (i) { if (k[0] === 'l') cuff(ctx, l, s, 0.78, 1.1, 5, '#39415a'); else disc(ctx, l, 0, 4.4 * s, '#39415a', 1.4 * s); } },
        torso(ctx, l, s, pup) { shape(ctx, [0, -5.6 * s, l * 0.5, -5 * s, l * 0.9, -3.8 * s, l * 0.9, 3.8 * s, l * 0.5, 4.6 * s, 0, 5 * s], '#e8edf6', 1.4 * s); disc(ctx, l * 0.32, -1 * s, 3.4 * s, '#1f3a28', 1.1 * s); disc(ctx, l * 0.32, -1 * s, (1.6 + 0.7 * sin(T(pup) * 5)) * s, GR); cuff(ctx, l, s, 0.76, 0.92, 4.6, '#39415a', 1.1); },
        head(ctx, s, pup, J) {
          const t = T(pup), Z = mo(pup, J), fl = pup.flash > 0; ctx.save(); ctx.translate(0, 1 * s); ctx.rotate(sin(t * 2.3) * 0.07 - Z.run * 0.1);
          // the glass, and who's in it
          ctx.beginPath(); ctx.ellipse(0, 3 * s, 14 * s, 18 * s, 0, 0, PI); ctx.closePath(); ctx.fillStyle = '#dff4ff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.3 * s; ctx.stroke();
          const by = (4 + 0.8 * sin(t * 4)) * s, lk = 0.9 + Z.run * 0.8; wire(ctx, [-6.5 * s, 3 * s, (-8 + 2 * sin(t * 5)) * s, 8.6 * s], '#39415a', 1.2 * s, 1.2 * s); disc(ctx, (-8 + 2 * sin(t * 5)) * s, 9 * s, 1.7 * s, '#e2404f', 0.9 * s); wire(ctx, [-3 * s, by, -6.6 * s, 6.4 * s], GD, 1.4 * s, 1.4 * s); shape(ctx, [-4 * s, 2 * s, 4.6 * s, 2 * s, 2.6 * s, by + 2 * s, -2 * s, by + 2 * s], '#4a5f9c', 1.2 * s);
          for (const x of [-2.6, 3]) { wire(ctx, [x * 0.6 * s, by + 10 * s, (x * 1.5 + sin(t * 6 + x)) * s, by + 14 * s], '#6fdc50', 0.9 * s, 1.2 * s); disc(ctx, (x * 1.5 + sin(t * 6 + x)) * s, by + 14.2 * s, 1.2 * s, '#d8ffc0', 0.7 * s); }
          oval(ctx, 0.2 * s, by + 6.4 * s, 6.6 * s, 5.3 * s, 0, '#6fdc50', 1.5 * s); const bl = t % 3.1 < 0.1 ? 0.2 : 1; oval(ctx, (-1.4 + lk) * s, by + 6.2 * s, 1.9 * s, 2.7 * bl * s, 0.25, INK); oval(ctx, (3.3 + lk) * s, by + 6.2 * s, 1.7 * s, 2.7 * bl * s, -0.25, INK); if (bl === 1) { disc(ctx, (-0.9 + lk) * s, by + 7.2 * s, 0.7 * s, '#fff'); disc(ctx, (3.7 + lk) * s, by + 7.2 * s, 0.6 * s, '#fff'); } if (Z.sw > 0.3) oval(ctx, 1.8 * s, by + 2.8 * s, 1.5 * s, 1.1 * s, 0, '#1f3a28');
          ctx.beginPath(); ctx.ellipse(0, 3 * s, 11 * s, 15 * s, 0, 1.9, 2.6); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * s; ctx.stroke();
          // the saucer
          oval(ctx, 0, -7.4 * s, 13 * s, 5.4 * s, 0, '#59637c', 2 * s); oval(ctx, 0, -10.4 * s, 7.4 * s, 2.5 * s, 0, '#d8ffc0', 1.2 * s); oval(ctx, 0, -1 * s, 26 * s, 7.8 * s, 0, fl ? '#ffffff' : SV, 2.3 * s); ctx.save(); ctx.beginPath(); ctx.ellipse(0, -1 * s, 26 * s, 7.8 * s, 0, 0, TAU); ctx.clip(); if (!fl) { ctx.fillStyle = SD; ctx.beginPath(); ctx.ellipse(0, -5.4 * s, 28 * s, 6.4 * s, 0, 0, TAU); ctx.fill(); } ctx.restore(); oval(ctx, 0, 3 * s, 14.4 * s, 3.2 * s, 0, '#39415a', 1.4 * s); line(ctx, [-19 * s, 2.2 * s, -10 * s, 4.4 * s], '#ffffff', 1.4 * s);
          for (let i = 0; i < 9; i++) { const a = PI + (i + (t * 1.4) % 1) / 9 * PI, x = cos(a) * 22 * s, y = (-1 + sin(a) * 4.6) * s; disc(ctx, x, y, (1.5 + 0.9 * abs(sin(a))) * s, ['#ff5a6e', '#ffe15a', GR][(((i - Math.floor(t * 1.4)) % 3) + 3) % 3], 1 * s); } ctx.restore();
        },
      }),
    };
  };

  // =====================================================================
  // MARROW — TYRANT: he found bigger bones. The skull of a tyrannosaur with a light on inside it and a jaw that opens when he
  // swings, the ribs to go with it, claws, a long tail of vertebrae, and the museum's label still tied round one leg
  // =====================================================================
  D.marrow = (def) => {
    const BN = '#f3e6c4', BD = '#cdb789', DK = '#33261e';
    const vert = (ctx, x, y, a, r, s, c) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); shape(ctx, [-r * 0.5, -r, -r * 0.1, -r * 2.3, r * 0.7, -r * 1.9, r * 0.6, -r, r * 0.6, r, -r * 0.5, r], c, 1.5 * s); ctx.restore(); };
    return {
      skinName: 'TYRANT', fx: ['110,50,10', '255,168,60', '255,240,200'], fxFilter: null,
      style: st(def, { color: DK, colorBack: '#241a14', glowRGB: '255,168,60', width: 6.8 }), colors: { main: '#a06a34', light: BN, dark: DK },
      decor: layers(def, {
        keep: ['front'],
        back(ctx, pup, J, s) {
          // the tail
          const Z = mo(pup, J), t = T(pup), f = J.facing; let x = J.hip.x, y = J.hip.y - 1 * s, a = 0.5 - 0.35 * Z.run - 0.6 * Z.fall; const P = []; for (let i = 0; i < 12; i++) { a += -0.075 + sin(t * 3 - i * 0.55) * 0.075 * (1 + Z.sw * 2); const L = (6.6 - i * 0.22) * s; x -= f * cos(a) * L; y += sin(a) * L; P.push([x, y, a, (4.7 - i * 0.32) * s]); }
          line(ctx, [J.hip.x, J.hip.y].concat(...P.map((p) => [p[0], p[1]])), INK, 4.6 * s); for (let i = 11; i >= 0; i--) { const p = P[i]; vert(ctx, p[0], p[1], f > 0 ? -p[2] : p[2], p[3], s, i % 2 ? BN : BD); }
        },
        tex(ctx, l, s, pup, k, i, b) {
          const c = b ? BD : BN, w = i ? 1.5 : 2; ctx.beginPath(); ctx.moveTo(l * 0.12, -w * 1.9 * s); ctx.quadraticCurveTo(l * 0.32, -w * 0.7 * s, l * 0.5, -w * 0.75 * s); ctx.quadraticCurveTo(l * 0.7, -w * 0.7 * s, l * 0.9, -w * 1.9 * s); ctx.quadraticCurveTo(l * 1.02, 0, l * 0.9, w * 1.9 * s); ctx.quadraticCurveTo(l * 0.7, w * 0.7 * s, l * 0.5, w * 0.75 * s); ctx.quadraticCurveTo(l * 0.32, w * 0.7 * s, l * 0.12, w * 1.9 * s); ctx.quadraticCurveTo(0, 0, l * 0.12, -w * 1.9 * s); ctx.fillStyle = c; ctx.fill(); line(ctx, [l * 0.36, 0.6 * s, l * 0.6, 0.3 * s], '#a98f5f', 0.7 * s);
          if (i) { const n = k[0] === 'a' ? 3 : 3, r = k[0] === 'a' ? 8 : 9.5; for (let q = 0; q < n; q++) { ctx.save(); ctx.translate(l * 0.98, 0); ctx.rotate((q - 1) * 0.6 + (k[0] === 'l' ? -1.1 : -0.15)); shape(ctx, [0, -2 * s, r * 0.6 * s, -2.2 * s, r * 1.15 * s, 1.2 * s, r * 0.55 * s, 1.2 * s, 0, 2 * s], c, 1.3 * s); ctx.restore(); } }
        },
        torso(ctx, l, s) {
          // ribs, front and back of him, and the spine they hang from
          for (let i = 0; i < 5; i++) { const x = l * (0.08 + i * 0.15), r = (10.5 - abs(i - 1.4) * 1.5) * s; for (const d of [-1, 0.72]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x - 1 * s, d * r, x + 6.6 * s, d * r * 0.92); ctx.strokeStyle = INK; ctx.lineWidth = 4.2 * s; ctx.stroke(); ctx.strokeStyle = d < 0 ? BN : BD; ctx.lineWidth = 2 * s; ctx.stroke(); } }
          for (let i = 0; i < 6; i++) { rbox(ctx, l * (0.02 + i * 0.16), -2.6 * s, l * 0.13, 5.2 * s, 1.2 * s); fillInk(ctx, BN, 1.1 * s); } shape(ctx, [l * 0.86, -6 * s, l * 1.1, -4 * s, l * 1.12, 4 * s, l * 0.86, 6.4 * s, l * 0.94, 0], BN, 1.4 * s);
        },
        arm(ctx, pup, J, s) { const p = at2(J.kF, J.fF, 0.5), sw = sin(T(pup) * 3) * 0.25 + mo(pup, J).run * -0.8 * J.facing; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(sw); line(ctx, [0, 0, 0, 5 * s], '#c8283c', 1 * s); rbox(ctx, -5.6 * s, 5 * s, 11.2 * s, 7 * s, 1.2 * s); fillInk(ctx, '#fff9e8', 1.2 * s); ctx.fillStyle = INK; ctx.font = '700 ' + (4.4 * s).toFixed(1) + 'px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('No.9', 0, 8.7 * s); ctx.restore(); },
        head(ctx, s, pup, J) {
          const t = T(pup), Z = mo(pup, J), open = 0.1 + 0.05 * sin(t * 2) + 0.62 * Z.sw + 0.12 * max(0, Z.run), fl = pup.flash > 0, B = fl ? '#ffffff' : BN; under(ctx, s, 10.8, DK); glow(ctx, 4 * s, 2 * s, 20 * s, '255,150,40', 0.5);
          const teeth = (P, dir, n, L) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), x = U.lerp(P[0], P[2], u), y = U.lerp(P[1], P[3], u), h = L * (0.75 + 0.5 * rnd(i + 2)); shape(ctx, [(x - 1.5) * s, y * s, (x + 1.5) * s, y * s, (x - 0.3) * s, (y + dir * h) * s], '#fffaf0', 0.9 * s); } };
          // the lower jaw
          ctx.save(); ctx.translate(-7 * s, -4 * s); ctx.rotate(-open); teeth([10, -2.4, 29, -1.6], 1, 7, 4.4); shape(ctx, [-3 * s, 3 * s, 4 * s, -1 * s, 14 * s, -2.6 * s, 30 * s, -1.4 * s, 31.5 * s, -4.4 * s, 27 * s, -7.4 * s, 12 * s, -8 * s, 0, -6.4 * s, -4.6 * s, -2 * s], fl ? '#ffffff' : BD, 2 * s); ctx.restore();
          // the skull
          teeth([3, -3.4, 24, -2.4], -1, 8, 5.4);
          ctx.beginPath(); ctx.moveTo(-14 * s, -7 * s); ctx.lineTo(-15.5 * s, 4 * s); ctx.quadraticCurveTo(-13 * s, 14 * s, -3 * s, 15 * s); ctx.lineTo(3 * s, 16.4 * s); ctx.lineTo(8 * s, 13 * s); ctx.quadraticCurveTo(18 * s, 11.6 * s, 25 * s, 7 * s); ctx.quadraticCurveTo(28.4 * s, 3 * s, 26 * s, -3.4 * s); ctx.lineTo(4 * s, -4.4 * s); ctx.lineTo(-2 * s, -7.6 * s); ctx.lineTo(-7 * s, -4 * s); ctx.closePath(); fillInk(ctx, B, 2.3 * s);
          if (!fl) { ctx.beginPath(); ctx.moveTo(-14 * s, -5 * s); ctx.quadraticCurveTo(-8 * s, 1 * s, -2 * s, -2 * s); ctx.lineTo(25.6 * s, -0.6 * s); ctx.lineTo(25.6 * s, -3 * s); ctx.lineTo(4 * s, -4 * s); ctx.lineTo(-2 * s, -7 * s); ctx.lineTo(-7 * s, -3.6 * s); ctx.fillStyle = BD; ctx.fill(); }
          oval(ctx, -8.6 * s, 4 * s, 3.4 * s, 5 * s, 0.2, DK); oval(ctx, 9.6 * s, 5 * s, 3.8 * s, 2.7 * s, 0.35, DK); oval(ctx, 21 * s, 5 * s, 1.9 * s, 1.5 * s, 0.3, DK); oval(ctx, 0.8 * s, 7.4 * s, 4.7 * s, 4.9 * s, 0, DK, 1 * s);
          disc(ctx, 1.4 * s, 7 * s, (2.6 + 0.5 * sin(t * 8) + Z.sw) * s, '#ff9a2e'); disc(ctx, 1.8 * s, 7.2 * s, 1.3 * s, '#fff3c0'); shape(ctx, [-5 * s, 13.6 * s, 7 * s, 10.6 * s, 7.6 * s, 13 * s, 1 * s, 16.6 * s], B, 1.4 * s); line(ctx, [-12 * s, 9 * s, -9 * s, 11.4 * s, -9.6 * s, 13 * s], '#a98f5f', 0.9 * s); line(ctx, [14 * s, 9.6 * s, 16 * s, 7.6 * s, 18.6 * s, 8 * s], '#a98f5f', 0.8 * s);
        },
      }),
    };
  };

  // =====================================================================
  // SHIN — LION DANCE: the whole team, and he's both ends of it. A great papier-mâché lion's head with eyelids that bat, a mirror
  // on its brow and a mouth that claps, its silk body streaming off his shoulders, and fringe down every limb
  // =====================================================================
  D.shin = (def) => {
    const RD = '#d6263a', RDD = '#98152a', GD = '#ffc530', TL = '#1fa595', FU = '#fff8ea';
    const fluff = (ctx, x0, y0, x1, y1, n, r, s, c) => { for (const k of [0, 1]) { ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, x = U.lerp(x0, x1, u), y = U.lerp(y0, y1, u), q = (r + (k ? 0 : 1.2)) * s; ctx.moveTo(x + q, y); ctx.arc(x, y, q, 0, TAU); } ctx.fillStyle = k ? c || FU : INK; ctx.fill(); } };
    return {
      skinName: 'LION DANCE', fx: ['150,16,30', '255,190,40', '255,246,214'],
      style: st(def, { color: RD, colorBack: RDD, glowRGB: '255,197,48', width: 6.6 }), colors: { main: RD, light: '#ffe7a6', dark: '#5a0c1a' },
      decor: layers(def, {
        back(ctx, pup, J, s) {
          const Z = mo(pup, J), at = cloth(pup, J, Z, { len: 74, w0: 15, w1: 32, a: 0.5 }), C = [RD, GD, TL, '#f0702a'], R = 7;
          // its tail
          const e = at(0.6, 1), w = sin(T(pup) * 6) * 5 * s; wire(ctx, [e[0], e[1], e[0] - J.facing * 8 * s, e[1] - 4 * s + w], GD, 3 * s, 2.4 * s); for (let i = 0; i < 5; i++) disc(ctx, e[0] - J.facing * (9 + cos(i * 1.3) * 3.4) * s, e[1] - 5 * s + w + sin(i * 1.3) * 3.4 * s, 3.6 * s, FU, 1.2 * s);
          for (let r = R; r >= 0; r--) { const v0 = r / (R + 1), hem = (u) => 1 + 0.16 * abs(sin(u * PI * 4)) / (v0 + 0.3), sub = (u, v) => at(u, v0 + v * 0.17); hemmed(ctx, sub, hem, 16); fillInk(ctx, FU, 1.8 * s); hemmed(ctx, (u, v) => at(u, v0 - 0.02 + v * 0.13), hem, 16); ctx.fillStyle = pup.flash > 0 ? '#ffffff' : C[r % 4]; ctx.fill(); for (let i = 0; i < 4; i++) { const p = at(0.14 + i * 0.24, v0 + 0.07); disc(ctx, p[0], p[1], 1.5 * s, C[(r + 1) % 4]); } }
        },
        tex(ctx, l, s, pup, k, i, b) { if (!i) { for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.arc(l * (0.26 + q * 0.24), 0, 2.9 * s, -PI / 2, PI / 2); ctx.strokeStyle = b ? '#c98f1a' : GD; ctx.lineWidth = 1.5 * s; ctx.stroke(); } } else { const y = k[0] === 'a' ? [0.44, 0.7] : [0.2, 0.52, 0.84]; y.forEach((u, q) => { fluff(ctx, l * u, -4 * s, l * u, 4 * s, 3, 2.5, s, [FU, GD, TL][q]); }); if (k[0] === 'l') shape(ctx, [l * 0.92, -4.4 * s, l * 1.12, -5.6 * s, l * 1.16, 4 * s, l * 0.92, 4.4 * s], INK, 1 * s); } },
        torso(ctx, l, s) { shape(ctx, [0, -6 * s, l * 0.84, -5 * s, l * 0.84, 5 * s, 0, 6 * s], TL, 1.5 * s); for (let r = 0; r < 4; r++) for (let q = -1; q < 2; q++) { ctx.beginPath(); ctx.arc(l * (0.2 + r * 0.15), (q * 3.2 + (r % 2) * 1.6) * s, 2 * s, -PI / 2, PI / 2); ctx.strokeStyle = GD; ctx.lineWidth = 1.1 * s; ctx.stroke(); } },
        head(ctx, s, pup, J) {
          const t = T(pup), Z = mo(pup, J), cl = max(0, sin(t * 2.4)) * 0.16, open = 0.16 + cl + 0.55 * Z.sw, bl = t % 2.9 < 0.32 ? abs((t % 2.9) / 0.16 - 1) : 1, fl = pup.flash > 0; ctx.save(); ctx.translate(1 * s, 3 * s); ctx.rotate(sin(t * 2.4) * 0.05);
          // the jaw, with a beard on it
          ctx.save(); ctx.translate(-8 * s, -8 * s); ctx.rotate(-open); for (let i = 0; i < 6; i++) { const x = 8 + i * 3.4, w = sin(t * 7 + i) * 1.4; shape(ctx, [(x - 2) * s, -5 * s, (x + 2) * s, -5 * s, (x + w) * s, (-14 + abs(i - 2.5)) * s], i % 2 ? FU : '#ffd9a0', 1.1 * s); } rbox(ctx, 0, -6.4 * s, 28 * s, 7 * s, 3 * s); fillInk(ctx, RDD, 2 * s); ctx.fillStyle = '#ff7f92'; ctx.fillRect(4 * s, -1.4 * s, 21 * s, 2 * s); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#ffffff'; ctx.fillRect((5 + i * 3.6) * s, -0.6 * s, 2.7 * s, 2.7 * s); } ctx.restore();
          disc(ctx, 4 * s, -7 * s, 8 * s, '#5a0c1a');
          // the fur behind it
          for (let i = 0; i < 9; i++) { const a = 1.25 + i * 0.32, w = sin(t * 5 + i) * 0.6; disc(ctx, cos(a) * 18 * s, sin(a) * (17 + w) * s, 4.8 * s, i % 2 ? GD : FU, 1.6 * s); }
          // the ears, the horn, and the head
          for (const [x, a] of [[-10, 0.5], [-1, 0.2]]) { ctx.save(); ctx.translate(x * s, 15 * s); ctx.rotate(a + sin(t * 9 + x) * 0.12 * (1 + Z.sw * 3)); oval(ctx, 0, 5 * s, 4 * s, 6.6 * s, 0, RD, 1.8 * s); oval(ctx, 0, 4.6 * s, 2 * s, 4.2 * s, 0, '#ffb0a0'); ctx.restore(); }
          ctx.beginPath(); ctx.moveTo(-17 * s, -9 * s); ctx.quadraticCurveTo(-21 * s, 8 * s, -11 * s, 15 * s); ctx.quadraticCurveTo(0, 22 * s, 10 * s, 14 * s); ctx.quadraticCurveTo(13 * s, 10 * s, 13 * s, 6 * s); ctx.quadraticCurveTo(24 * s, 5 * s, 22 * s, -6 * s); ctx.lineTo(-6 * s, -8 * s); ctx.closePath(); fillInk(ctx, fl ? '#ffffff' : RD, 2.4 * s);
          ctx.beginPath(); ctx.moveTo(-14 * s, -6 * s); ctx.quadraticCurveTo(-17 * s, 6 * s, -9 * s, 12 * s); ctx.strokeStyle = GD; ctx.lineWidth = 2 * s; ctx.stroke(); ctx.beginPath(); ctx.arc(-9 * s, -1 * s, 3.4 * s, 0, 5); ctx.stroke(); star(ctx, 5 * s, 16.4 * s, 6 * s, GD, PI); disc(ctx, 5 * s, 16 * s, 3.2 * s, '#e8fbff', 1.2 * s); disc(ctx, 4 * s, 17 * s, 1.1 * s, '#ffffff'); wire(ctx, [-3 * s, 18 * s, -5 * s, 26 * s], TL, 3 * s, 2 * s); disc(ctx, -5 * s, 27 * s, 3.4 * s, '#ff7f3a', 1.4 * s);
          // the eyes: enormous, on stalks of fur, and they bat
          for (const [x, r] of [[-1.6, 5.4], [10, 4.7]]) { disc(ctx, x * s, 6 * s, (r + 1.6) * s, GD, 1.6 * s); disc(ctx, x * s, 6 * s, r * s, '#ffffff', 1 * s); disc(ctx, (x + 1.5) * s, 5.8 * s, r * 0.52 * s, INK); disc(ctx, (x + 2.2) * s, 6.8 * s, r * 0.18 * s, '#ffffff'); if (bl < 1) { ctx.save(); ctx.beginPath(); ctx.arc(x * s, 6 * s, r * s, 0, TAU); ctx.clip(); ctx.fillStyle = TL; ctx.fillRect((x - r) * s, (6 - r + r * 2 * bl) * s, r * 2 * s, r * 2 * s); ctx.restore(); } for (let i = 0; i < 4; i++) line(ctx, [(x - r * 0.7 + i * r * 0.5) * s, (6 + r * 0.95) * s, (x - r + i * r * 0.68) * s, (9 + r * 1.1) * s], TL, 1.7 * s); }
          // the nose, its pompoms, and the top teeth
          disc(ctx, 19.6 * s, 2.6 * s, 4 * s, TL, 1.6 * s); disc(ctx, 20.6 * s, 3.8 * s, 1.2 * s, '#9ff0e0'); for (let i = 0; i < 7; i++) { rbox(ctx, (-0.6 + i * 3.2) * s, -9.4 * s, 2.7 * s, 3.4 * s, 0.6 * s); fillInk(ctx, '#ffffff', 0.8 * s); } fluff(ctx, -7 * s, -6.8 * s, 21.6 * s, -5 * s, 9, 2, s, FU);
          ctx.restore();
        },
      }),
    };
  };

  // =====================================================================
  // KENI — PHARAOH: what was under the dune all along. A gold death mask in a striped headcloth with a cobra on the brow, the
  // winged sun beating over his shoulders, a jewelled collar, a pleated kilt, and three thousand years of bandage coming undone
  // =====================================================================
  D.keni = (def) => {
    const GD = '#f0bb3c', GL = '#ffe695', GK = '#a8741c', BL = '#1f5fae', BLD = '#123a72', TQ = '#2fc2b0', LN = '#efe3c4', LD = '#cbb88c', RD = '#d0452f';
    return {
      skinName: 'PHARAOH', fx: ['140,84,16', '255,200,70', '255,246,206'],
      style: st(def, { color: LN, colorBack: LD, glowRGB: '255,200,70', width: 6.4 }), colors: { main: '#c98f1e', light: '#ffeeb8', dark: BLD },
      decor: layers(def, {
        keep: [],
        back(ctx, pup, J, s) {
          const Z = mo(pup, J), t = T(pup), f = J.facing, p = at2(J.neck, J.hip, 0.1), hx = J.head.x - f * 7 * s, hy = J.head.y - 6 * s + sin(t * 2) * 1.6 * s;
          // bandage ends
          [[J.eB, 5, 1.2], [J.hip, 7, 0], [p2(p), 8, 2.2], [J.kB, 4, 3]].forEach(([o, n, ph]) => { const P = [o.x, o.y]; for (let i = 1; i <= n; i++) P.push(o.x - f * i * (3.4 + 4 * max(0, Z.run)) * s, o.y + (i * 3.6 * (1 - 0.9 * max(0, Z.run)) - 6 * Z.fall * i * 0.5 + sin(t * 5 - i * 0.9 + ph) * (1 + i * 0.6)) * s); ctx.lineCap = 'butt'; wire(ctx, P, ph === 1.2 || ph === 3 ? LD : LN, 3.8 * s, 2.2 * s); });
          // the winged sun
          const bt = sin(t * 2.6) * 0.16 - 0.1 * Z.fall + 0.2 * Z.sw; glow(ctx, hx, hy, 34 * s, '255,214,90', 0.5);
          for (const d of [-1, 1]) for (let r = 2; r >= 0; r--) { const n = 8 - r, c = [GD, TQ, BL][r]; for (let i = n; i >= 0; i--) { const u = i / n, x = d * (12 + u * (34 - r * 7)) * s, y = (-bt * 26 * u * u - 5 * sin(u * PI)) * s, L = (20 - r * 5.4 - 5 * u) * s; ctx.save(); ctx.translate(hx + x, hy + y); ctx.rotate(-d * (0.12 + u * 0.75)); rbox(ctx, -3 * s, 0, 6 * s, L, 2.9 * s); fillInk(ctx, i % 2 && r === 0 ? GL : c, 1.3 * s); ctx.restore(); } }
          disc(ctx, hx, hy, 19 * s, RD, 2.2 * s); ctx.beginPath(); ctx.arc(hx, hy, 16 * s, 0, TAU); ctx.strokeStyle = '#ff9a5c'; ctx.lineWidth = 1.6 * s; ctx.stroke();
        },
        tex(ctx, l, s, pup, k, i, b) {
          ctx.lineCap = 'butt'; for (let q = 0; q < 5; q++) line(ctx, [l * (0.1 + q * 0.18), -3 * s, l * (0.18 + q * 0.18 + (q % 2) * 0.05), 3 * s], '#a08c5c', 0.9 * s);
          if (i && k[0] === 'a') { cuff(ctx, l, s, 0.4, 0.86, 4.8, b ? GK : GD); cuff(ctx, l, s, 0.52, 0.62, 4.6, BL, 0.8); cuff(ctx, l, s, 0.68, 0.76, 4.6, TQ, 0.8); }
          if (i && k[0] === 'l') { cuff(ctx, l, s, 0.7, 0.92, 4.8, b ? GK : GD); disc(ctx, l * 0.81, 0, 1.7 * s, RD, 0.8 * s); shape(ctx, [l * 0.94, -5 * s, l * 1.1, -6 * s, l * 1.12, 4 * s, l * 0.94, 3.4 * s], GK, 1.2 * s); } if (!i && k[0] === 'a') cuff(ctx, l, s, 0.5, 0.66, 4.8, GD);
        },
        torso(ctx, l, s, pup, J) {
          // the kilt, then the collar
          const Z = mo(pup, J), w = sin(T(pup) * 4) * 1.4, run = max(0, Z.run) * 8; shape(ctx, [l * 0.8, -5.6 * s, l * 1.4, (-13 + w) * s, l * 1.5, (-2 + run) * s, l * 1.38, (12 + run + w) * s, l * 0.8, 5.6 * s], '#fffaf0', 1.7 * s); for (let i = 0; i < 6; i++) line(ctx, [l * 0.86, (-4 + i * 1.7) * s, l * 1.38, (-10.6 + i * 4.1 + run * i / 6 + w) * s], LD, 0.9 * s); shape(ctx, [l * 0.84, -4.6 * s, l * 1.58, (-7 + w) * s, l * 1.52, (0 + w) * s, l * 0.84, -0.6 * s], BL, 1.3 * s); for (const u of [1.05, 1.22, 1.4]) line(ctx, [l * u, (-5.2 + w * 0.6) * s, l * u, (-1.4 + w * 0.6) * s], GD, 1.6 * s); cuff(ctx, l, s, 0.76, 0.92, 6, GD); disc(ctx, l * 0.84, -3 * s, 2.2 * s, TQ, 1 * s);
          for (const [r, c] of [[13, GD], [11, BL], [8.8, GD], [7, TQ], [4.8, GD]]) { ctx.beginPath(); ctx.ellipse(-1 * s, -0.4 * s, r * 0.92 * s, r * 0.72 * s, 0, -PI / 2, PI / 2); ctx.closePath(); if (r === 13) fillInk(ctx, c, 1.8 * s); else { ctx.fillStyle = c; ctx.fill(); } } for (let i = 0; i < 6; i++) { const a = -1.25 + i * 0.5; disc(ctx, (-1 + cos(a) * 11) * s, sin(a) * 8.6 * s, 0.9 * s, RD); }
        },
        head(ctx, s, pup, J) {
          const t = T(pup), Z = mo(pup, J), fl = pup.flash > 0, G = fl ? '#ffffff' : GD;
          // the headcloth: striped, flaring out behind, one lappet down the front
          const neme = () => { ctx.beginPath(); ctx.moveTo(8 * s, 11 * s); ctx.quadraticCurveTo(2 * s, 19 * s, -7 * s, 16.6 * s); ctx.quadraticCurveTo(-17 * s, 12 * s, -19 * s, -4 * s); ctx.lineTo((-22 + sin(t * 3)) * s, -17 * s); ctx.lineTo(-9 * s, -20 * s); ctx.lineTo(-2 * s, -14 * s); ctx.lineTo(0, -23 * s); ctx.lineTo(8 * s, -22 * s); ctx.lineTo(7 * s, -8 * s); ctx.closePath(); }; neme(); fillInk(ctx, BL, 2.4 * s); ctx.save(); neme(); ctx.clip(); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(10 * s, 2 * s, (13.5 + i * 4.2) * s, 1.4, 5.2); ctx.strokeStyle = G; ctx.lineWidth = 2.1 * s; ctx.stroke(); } for (let i = 0; i < 4; i++) line(ctx, [-2 * s, (-12.6 - i * 3) * s, 9 * s, (-12 - i * 3) * s], G, 1.6 * s); ctx.restore(); neme(); ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.stroke();
          // the mask
          ctx.beginPath(); ctx.moveTo(-5 * s, 9.6 * s); ctx.quadraticCurveTo(3 * s, 12.4 * s, 12 * s, 9.4 * s); ctx.lineTo(12.6 * s, 3 * s); ctx.lineTo(15.4 * s, -1.6 * s); ctx.lineTo(12.8 * s, -3 * s); ctx.quadraticCurveTo(13 * s, -11 * s, 6 * s, -12.6 * s); ctx.quadraticCurveTo(-4 * s, -12 * s, -6 * s, -1 * s); ctx.closePath(); fillInk(ctx, fl ? '#ffffff' : '#ffd564', 2 * s);
          rbox(ctx, 5.4 * s, -23 * s, 5 * s, 11 * s, 2 * s); fillInk(ctx, BLD, 1.6 * s); for (const y of [-15, -18, -21]) line(ctx, [5.8 * s, y * s, 10 * s, y * s], GD, 1 * s); line(ctx, [6 * s, -7.6 * s, 11 * s, -7.2 * s], '#8a4a1c', 1.6 * s); ctx.beginPath(); ctx.moveTo(-4 * s, 6 * s); ctx.quadraticCurveTo(-1 * s, 2 * s, -3 * s, -7 * s); ctx.strokeStyle = GK; ctx.lineWidth = 1.2 * s; ctx.stroke();
          // painted eyes, lit from inside
          const e = 0.6 + 0.4 * sin(t * 5) + Z.sw; for (const [x, w] of [[2.2, 4.4], [10.4, 2.6]]) { ctx.beginPath(); ctx.moveTo((x - w * 1.35) * s, 1.4 * s); ctx.quadraticCurveTo(x * s, 5.6 * s, (x + w) * s, 1.6 * s); ctx.quadraticCurveTo(x * s, -1.6 * s, (x - w * 1.35) * s, 1.4 * s); ctx.fillStyle = BLD; ctx.fill(); oval(ctx, x * s, 1.7 * s, w * 0.62 * s, 1.5 * s, 0, '#eafff9'); disc(ctx, (x + 0.4) * s, 1.7 * s, 1.1 * s, TQ); glow(ctx, x * s, 1.7 * s, (4 + 3 * e) * s, '120,255,230', 0.24); line(ctx, [(x - w) * s, 5.4 * s, x * s, 6.8 * s, (x + w * 0.9) * s, 5.6 * s], BLD, 1.2 * s); } line(ctx, [-3.4 * s, 1.2 * s, -6 * s, 0.4 * s], BLD, 1.4 * s); line(ctx, [2 * s, -0.6 * s, 1 * s, -4 * s, -1 * s, -4.8 * s], BLD, 1.1 * s);
          // the band, and the cobra
          shape(ctx, [-7.6 * s, 8.4 * s, 12.8 * s, 8 * s, 12 * s, 12 * s, -6 * s, 13 * s], G, 1.6 * s); const w = sin(t * 3) * 1.2, ox = 15 + 4 * Z.sw; wire(ctx, [9 * s, 11 * s, 14 * s, 12 * s, (12.4 + w * 0.4) * s, 17 * s, (ox + w) * s, 22 * s], TQ, 2.8 * s, 2.2 * s); ctx.save(); ctx.translate((13.6 + w * 0.6) * s, 18.6 * s); ctx.rotate(-0.25); oval(ctx, 0, 0, 3.4 * s, 5.2 * s, 0, TQ, 1.5 * s); line(ctx, [-1.4 * s, -1.4 * s, 1.6 * s, -1.4 * s], GD, 1.1 * s); line(ctx, [-1.6 * s, 0.8 * s, 1.8 * s, 0.8 * s], RD, 1.1 * s); ctx.restore(); oval(ctx, (ox + w) * s, 23 * s, 3.4 * s, 2.2 * s, -0.2, TQ, 1.4 * s); disc(ctx, (ox + 1 + w) * s, 23.6 * s, 0.7 * s, '#fff'); if (t % 1.6 < 0.3 || Z.sw > 0.3) line(ctx, [(ox + 3.4 + w) * s, 22.6 * s, (ox + 6.4 + w) * s, 22 * s], RD, 1 * s);
        },
      }),
    };
  };
  const p2 = (a) => ({ x: a[0], y: a[1] });

  // =====================================================================
  // SOLIS — PHOENIX: tomorrow's sun, already up. A firebird: hooked gold beak, a crest that's burning, wings of long feathers that
  // run from white-hot to red and open when he leaves the ground, and three tail plumes with an eye in the end of each
  // =====================================================================
  D.solis = (def) => {
    const C = ['#c8242c', '#f0581e', '#ff9a24', '#ffd24a', '#fff3b8'];
    const feather = (ctx, x, y, a, L, w, c, s, tip) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -w * 0.4); ctx.quadraticCurveTo(L * 0.6, -w * 1.2, L, 0); ctx.quadraticCurveTo(L * 0.6, w * 1.2, 0, w * 0.4); ctx.closePath(); fillInk(ctx, c, 1.5 * s); if (tip) { ctx.beginPath(); ctx.moveTo(L * 0.5, -w * 0.5); ctx.quadraticCurveTo(L * 0.75, -w * 0.6, L * 0.94, 0); ctx.quadraticCurveTo(L * 0.75, w * 0.6, L * 0.5, w * 0.5); ctx.closePath(); ctx.fillStyle = tip; ctx.fill(); } if (L > 16 * s) line(ctx, [w * 0.4, 0, L * 0.72, 0], '#a83a18', 0.8 * s); ctx.restore(); };
    const wing = (ctx, pup, J, s, near) => {
      const Z = mo(pup, J), t = T(pup), f = J.facing, air = pup._pw = U.lerp(pup._pw || 0, pup.grounded ? 0 : 1, 0.1), open = 0.42 + 0.5 * air + 0.25 * Z.sw, flap = sin(t * (3 + 5 * air)) * (0.07 + 0.2 * air), p = at2(J.neck, J.hip, 0.16), x = p[0] - f * 3 * s, y = p[1], K = near ? 1 : 0.84;
      ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); // (behind him is -x now)
      for (let r = 0; r < (near ? 3 : 1); r++) { const n = near ? [8, 6, 4][r] : 7, L = [58, 38, 22][r] * K, w = [5.6, 5, 4.4][r]; for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), a = PI + 0.95 - u * (1.75 * open + 0.3) * 1.15 + flap * (0.4 + u) - (near ? 0 : -0.24) + Z.run * 0.2 * (1 - u) * -1, bx = -cos(0.5 + flap) * u * 17 * s * K, by = -sin(0.9 + flap) * u * 16 * s * K * (0.4 + open); feather(ctx, bx, by, -a + PI * 2, (L * (0.62 + 0.45 * sin(0.5 + u * 2.1)) + sin(t * 9 + i * 2 + r) * 1.4) * s, w * s, C[r], s, C[r + 1 + (i % 2)]); } }
      ctx.restore();
    };
    return {
      skinName: 'PHOENIX', scarf: null, fx: ['160,24,20', '255,120,30', '255,240,170'],
      style: st(def, { color: '#f0702a', colorBack: '#b83a1c', glowRGB: '255,140,40', width: 6.6 }), colors: { main: '#f2902a', light: '#fff0b8', dark: '#7a1a18' },
      decor: layers(def, {
        keep: ['mid', 'front'],
        back(ctx, pup, J, s) {
          const Z = mo(pup, J), t = T(pup), f = J.facing, h = J.hip; glow(ctx, at2(J.neck, h, 0.3)[0] - f * 10 * s, at2(J.neck, h, 0.3)[1], 62 * s, '255,150,40', 0.34);
          // the plumes
          [[0.95, 74, 0], [0.62, 84, 1], [0.25, 70, 2]].forEach(([a0, L, i]) => { const P = [h.x, h.y - 2 * s]; let x = P[0], y = P[1], a = a0 + 0.35 - 0.5 * Z.run - 0.7 * Z.fall; for (let q = 0; q < 9; q++) { a += -0.13 + sin(t * 3 - q * 0.6 + i) * 0.09; x -= f * cos(a) * L / 9 * s; y += sin(a) * L / 9 * s; P.push(x, y); } wire(ctx, P, C[i + 1], 3 * s, 2.2 * s); for (let q = 4; q < 9; q += 2) for (const d of [-1, 1]) feather(ctx, P[q * 2], P[q * 2 + 1], (f > 0 ? PI - a : a) + d * 0.75, (5 + q * 0.7) * s, 2 * s, C[(q + i) % 3 + 1], s * 0.75); oval(ctx, x, y, 8 * s, 5.6 * s, f > 0 ? -a : a, C[i % 2 ? 1 : 0], 1.8 * s); oval(ctx, x, y, 5.4 * s, 3.8 * s, f > 0 ? -a : a, C[3]); disc(ctx, x, y, 2.4 * s, '#2a6fb0', 1 * s); });
          wing(ctx, pup, J, s, false); wing(ctx, pup, J, s, true);
        },
        tex(ctx, l, s, pup, k, i, b) { for (let q = 0; q < 3; q++) { const x = l * (0.2 + q * 0.2); ctx.beginPath(); ctx.moveTo(x, -3 * s); ctx.quadraticCurveTo(x + 6 * s, 0, x, 3 * s); ctx.strokeStyle = b ? '#f0702a' : C[3]; ctx.lineWidth = 1.3 * s; ctx.stroke(); } if (i && k[0] === 'l') for (const q of [-0.65, 0, 0.65]) { ctx.save(); ctx.translate(l * 1.0, 0); ctx.rotate(q - 0.9); shape(ctx, [0, -1.7 * s, 7.4 * s, -1.6 * s, 10 * s, 1.4 * s, 6 * s, 1.4 * s, 0, 1.7 * s], C[3], 1.2 * s); ctx.restore(); } if (k[0] === 'a') for (let q = 0; q < 3; q++) feather(ctx, l * (0.3 + q * 0.24), 2.4 * s, 2.3, (9 - q) * s, 2.4 * s, C[(q + i) % 3], s * 0.8, C[3]); },
        torso(ctx, l, s) { for (let r = 3; r >= 0; r--) for (let q = -1; q < 2; q++) feather(ctx, l * (0.02 + r * 0.17), (q * 3.2 + (r % 2) * 1.2 - 0.6) * s, 0, 9 * s, 2.7 * s, [C[4], C[3], C[2], C[1]][r], s * 0.8); },
        head(ctx, s, pup, J) {
          const t = T(pup), Z = mo(pup, J), fl = pup.flash > 0, open = 0.06 + 0.5 * Z.sw;
          // the crest
          for (let i = 0; i < 6; i++) { const a = 1.35 + i * 0.29 + Z.run * 0.25, L = (25 - abs(i - 2) * 2.4 + sin(t * 10 + i * 2) * 2.4) * s; for (const [k, c, e] of [[1.18, INK, 1.8], [1, C[i % 2], 0], [0.62, C[3], 0], [0.34, C[4], 0]]) flame(ctx, cos(a) * 7 * s, 1 * s + sin(a) * 7 * s, a, L * k, (3.8 * Math.sqrt(k) + e * 0.5) * s, c, sin(t * 9 + i) * 2.4 * s); }
          under(ctx, s, 12.4, fl ? '#ffffff' : C[1]); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 11.6 * s, 0, TAU); ctx.clip(); ctx.fillStyle = C[3]; ctx.beginPath(); ctx.ellipse(7 * s, -2 * s, 9.4 * s, 10 * s, 0.3, 0, TAU); if (!fl) ctx.fill(); ctx.restore(); for (let i = 0; i < 4; i++) feather(ctx, (-5 - i * 0.6) * s, (3 - i * 4.4) * s, PI + 0.25 + i * 0.16, (11 - i) * s, 3 * s, C[i % 2], s * 0.9, C[2]);
          // the beak
          ctx.save(); ctx.translate(8 * s, -2.6 * s); ctx.rotate(-open); shape(ctx, [-1 * s, 1 * s, 9 * s, 0.4 * s, 5.4 * s, -4 * s, -1 * s, -4.6 * s], '#c98a1e', 1.6 * s); ctx.restore(); ctx.beginPath(); ctx.moveTo(6.4 * s, 5.4 * s); ctx.quadraticCurveTo(15 * s, 6.4 * s, 20.6 * s, 0.4 * s); ctx.quadraticCurveTo(22 * s, -3 * s, 20 * s, -7 * s); ctx.quadraticCurveTo(17.6 * s, -2.8 * s, 6.6 * s, -2.8 * s); ctx.closePath(); fillInk(ctx, '#ffc93a', 2 * s); line(ctx, [10 * s, 2.6 * s, 15 * s, 2.2 * s], '#fff3b8', 1.3 * s);
          // the eye
          shape(ctx, [-3 * s, 7.4 * s, 8 * s, 3.8 * s, 6 * s, 0.6 * s, 0, 0.4 * s], '#fffbe6', 1.5 * s); disc(ctx, 3.6 * s, 2.9 * s, 1.9 * s, C[0]); disc(ctx, 4 * s, 3.1 * s, 0.8 * s, INK); line(ctx, [-4.4 * s, 8.6 * s, 8.6 * s, 4.4 * s], INK, 2 * s);
        },
        over(ctx, pup, J, s) { const t = T(pup); for (let i = 0; i < 7; i++) { const u = (t * 0.55 + i / 7) % 1, x = J.hip.x + (rnd(i) - 0.65) * 74 * s * J.facing + sin(t * 3 + i) * 4 * s, y = J.fF.y - u * 104 * s; disc(ctx, x, y, (2.4 * (1 - u) + 0.4) * s, C[2 + i % 3]); } },
      }),
    };
  };

  // =====================================================================
  // SPINDLE — NUTCRACKER: the real thing, straight off the mantelpiece. A great square painted head whose jaw works off a lever in
  // his back (and does crack nuts), a white beard, a bearskin as tall as he can carry, and a coat buttoned up to the chin
  // =====================================================================
  D.spindle = (def) => {
    const RD = '#c41f33', RDD = '#8e1428', GD = '#f0b93a', WH = '#f8f3e6', BK = '#20202c', BU = '#27539c', FL = '#f3c39a';
    return {
      skinName: 'NUTCRACKER', fx: ['120,20,30', '240,186,58', '255,246,220'],
      style: st(def, { color: RD, colorBack: RDD, glowRGB: '240,186,58', width: 6.8, parts: { armF: RD, armB: RDD, legF: WH, legB: '#d4ccba', torso: RD, head: FL } }), colors: { main: RD, light: '#ffe6a8', dark: '#4a0c18' },
      decor: layers(def, {
        back(ctx, pup, J, s) {
          // coat tails, and the lever that works him
          const Z = mo(pup, J), t = T(pup), f = J.facing, ch = pup._ch = max(Z.sw, max(0, sin((t % 3.4 - 0.35) * 5)) * (t % 3.4 > 0.35 && t % 3.4 < 0.98 ? 1 : 0)); for (const k of [0, 1]) { const at = cloth(pup, J, Z, { from: J.hip, len: 30, w0: 7, w1: 13, dx: 1 - k * 3, dy: -8, a: 0.55 - k * 0.3 }); hemmed(ctx, at, (u) => 1 - 0.2 * u, 6); ctx.strokeStyle = INK; ctx.lineWidth = 3.8 * s; ctx.stroke(); ctx.fillStyle = k ? RD : RDD; ctx.fill(); const a = at(0.12, 0.94), b = at(0.88, 0.76); line(ctx, [a[0], a[1], b[0], b[1]], GD, 2 * s); }
          const p = at2(J.neck, J.hip, 0.06), a = 0.55 + ch * 0.6, L = 46 * s; wire(ctx, [p[0] - f * 2 * s, p[1], p[0] - f * (8 + sin(a) * 12) * s, p[1] + 9 * s, p[0] - f * sin(a) * L, p[1] + cos(a) * L], '#9a5a2c', 4.6 * s, 2.6 * s); disc(ctx, p[0] - f * sin(a) * L, p[1] + cos(a) * L, 3.8 * s, GD, 1.6 * s);
        },
        tex(ctx, l, s, pup, k, i, b) {
          if (k[0] === 'l') { if (i) { cuff(ctx, l, s, 0.22, 1.04, 5, BK, 1.5); shape(ctx, [l * 0.86, -5 * s, l * 1.12, -10.6 * s, l * 1.16, 4.8 * s, l * 0.86, 5 * s], BK, 1.5 * s); line(ctx, [l * 0.32, -2.6 * s, l * 0.82, -2.6 * s], '#6a6a80', 1.3 * s); cuff(ctx, l, s, 0.16, 0.28, 5.8, GD, 1.2); disc(ctx, l * 0.22, -5 * s, 1.8 * s, RD, 0.9 * s); } else line(ctx, [l * 0.14, 1.8 * s, l * 0.86, 1.8 * s], GD, 1.4 * s); }
          else if (i) { cuff(ctx, l, s, 0.5, 0.82, 5, BU); cuff(ctx, l, s, 0.44, 0.54, 5.4, GD, 1); for (const u of [0.62, 0.73]) disc(ctx, l * u, -2.6 * s, 1.1 * s, GD); disc(ctx, l * 1.0, 0, 4.7 * s, WH, 1.5 * s); }
          else { ctx.lineCap = 'butt'; for (let q = -3; q < 9; q += 2) line(ctx, [q * s, 4 * s, (q + 0.4) * s, 9.4 * s], b ? '#a8781c' : GD, 1.4 * s); rbox(ctx, -5.4 * s, -6 * s, 15 * s, 11 * s, 4 * s); fillInk(ctx, b ? '#a8781c' : GD, 1.6 * s); line(ctx, [-2 * s, -3 * s, 6 * s, -3 * s], '#ffeeb0', 1.4 * s); }
        },
        torso(ctx, l, s) { shape(ctx, [-1 * s, -7 * s, l * 0.94, -6 * s, l * 1.1, -7.6 * s, l * 1.1, 6.4 * s, l * 0.94, 5.4 * s, -1 * s, 6.4 * s], RD, 1.7 * s); shape(ctx, [l * 0.02, -5.4 * s, l * 0.74, -3.6 * s, l * 0.74, 2.4 * s, l * 0.02, 4.2 * s], BU, 1.2 * s); for (let i = 0; i < 4; i++) { const x = l * (0.12 + i * 0.17), w = 4.6 - i * 0.6; line(ctx, [x, -w * s, x, (w - 1.2) * s], GD, 1.6 * s); disc(ctx, x, -w * s, 1.4 * s, '#ffeeb0', 0.7 * s); disc(ctx, x, (w - 1.2) * s, 1.4 * s, '#ffeeb0', 0.7 * s); } cuff(ctx, l, s, 0.8, 0.94, 6.2, WH); rbox(ctx, l * 0.78, -5 * s, l * 0.18, 5 * s, 1 * s); fillInk(ctx, GD, 1.1 * s); },
        head(ctx, s, pup, J) {
          const t = T(pup), Z = mo(pup, J), cy = t % 3.4, ch = max(Z.sw, cy > 0.35 && cy < 0.98 ? max(0, sin((cy - 0.35) * 5)) : 0), dr = ch * 8.6 * s, fl = pup.flash > 0, F = fl ? '#ffffff' : FL;
          // hair at the back, then the mouth, the nut in it, and the jaw that drops
          for (let i = 0; i < 4; i++) disc(ctx, -12.6 * s, (6 - i * 5) * s, 4.8 * s, WH, 1.6 * s); rbox(ctx, -6 * s, -17 * s, 20 * s, 16 * s, 1 * s); ctx.fillStyle = '#3a0c14'; ctx.fill(); if (cy > 0.45 && cy < 0.92) { oval(ctx, 10 * s, -5.6 * s - dr * 0.45, 4 * s, 3.4 * s, 0.4, '#a8693a', 1.2 * s); line(ctx, [7.4 * s, -5 * s - dr * 0.45, 12.6 * s, -5.6 * s - dr * 0.45], '#6a3a1a', 0.9 * s); } else if (cy >= 0.92 && cy < 1.4) { const u = (cy - 0.92) / 0.48; for (let i = 0; i < 5; i++) shape(ctx, [(12 + u * (8 + i * 4)) * s, (-7 + sin(u * PI) * (4 + i * 3) - u * 12) * s, (15 + u * (8 + i * 4)) * s, (-5 + sin(u * PI) * (4 + i * 3) - u * 12) * s, (13 + u * (9 + i * 4)) * s, (-9 + sin(u * PI) * (4 + i * 3) - u * 12) * s], '#a8693a', 0.8 * s); }
          const y = -7 * s - dr; ctx.beginPath(); ctx.moveTo(-7 * s, y); ctx.lineTo(13.4 * s, y); ctx.quadraticCurveTo(15 * s, y - 9 * s, 9 * s, y - 14 * s); ctx.quadraticCurveTo(3 * s, y - 19 * s, -3 * s, y - 13 * s); ctx.quadraticCurveTo(-9 * s, y - 8 * s, -7 * s, y); fillInk(ctx, WH, 1.9 * s); for (const x of [-1.6, 3.4, 8.4]) { ctx.beginPath(); ctx.moveTo(x * s, y - 5 * s); ctx.quadraticCurveTo((x + 1.6) * s, y - 9 * s, (x + 0.4) * s, y - 12 * s); ctx.strokeStyle = '#c4bda8'; ctx.lineWidth = 1.1 * s; ctx.stroke(); } rbox(ctx, -5.4 * s, y - 3.6 * s, 19 * s, 4 * s, 1 * s); fillInk(ctx, RD, 1.3 * s); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#ffffff'; ctx.fillRect((-3.6 + i * 3.5) * s, y - 1.4 * s, 2.8 * s, 2.2 * s); }
          // the head itself: a block, painted
          rbox(ctx, -12.4 * s, -7 * s, 27 * s, 19 * s, 3 * s); fillInk(ctx, F, 2.3 * s); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#ffffff'; ctx.fillRect((-3.6 + i * 2.95) * s, -7.4 * s, 2.4 * s, 2.8 * s); } line(ctx, [-4.6 * s, -4.4 * s, 13.8 * s, -4.4 * s], INK, 0.9 * s); disc(ctx, 0.4 * s, -1 * s, 2.7 * s, '#ee7f7a');
          ctx.beginPath(); ctx.moveTo(8 * s, -0.4 * s); ctx.quadraticCurveTo(2 * s, -4 * s, -3.4 * s, 0.6 * s); ctx.quadraticCurveTo(-1 * s, -5 * s, 7 * s, -4.4 * s); ctx.quadraticCurveTo(15 * s, -5 * s, 18 * s, 0.4 * s); ctx.quadraticCurveTo(13 * s, -3 * s, 8 * s, -0.4 * s); fillInk(ctx, BK, 1 * s); shape(ctx, [8.6 * s, 6 * s, 16.6 * s, 1.6 * s, 15.6 * s, -0.8 * s, 8 * s, -0.2 * s], F, 1.5 * s);
          for (const [x, r] of [[3.4, 3.4], [11.4, 2.7]]) { oval(ctx, x * s, 6 * s, r * 0.86 * s, r * s, 0, '#ffffff', 1.2 * s); disc(ctx, (x + 0.7) * s, 5.6 * s, r * 0.5 * s, BU); disc(ctx, (x + 1) * s, 6.4 * s, r * 0.18 * s, '#fff'); line(ctx, [(x - r) * s, (10.4 + (x > 5 ? 0 : 0.8)) * s, (x + r) * s, (9.6 + (x > 5 ? 1 : 0)) * s], BK, 1.9 * s); }
          // the bearskin
          ctx.beginPath(); ctx.moveTo(-14 * s, 10 * s); for (let i = 0; i <= 14; i++) { const a = PI - i / 14 * PI, r = 1 + (i % 2) * 0.07; ctx.lineTo((0.6 + cos(a) * 14.6 * r) * s, (15 + sin(a) * 23 * r) * s); } ctx.lineTo(15.6 * s, 10 * s); ctx.closePath(); fillInk(ctx, BK, 2 * s); for (const [x, q] of [[-8, 18], [-3, 27], [3, 21], [8, 28], [-7, 29], [1, 33]]) line(ctx, [x * s, q * s, (x - 1.4) * s, (q - 4) * s], '#4a4a60', 1.4 * s); rbox(ctx, -14.8 * s, 9.4 * s, 31 * s, 4.4 * s, 1.4 * s); fillInk(ctx, GD, 1.6 * s); shape(ctx, [6 * s, 26 * s, 11 * s, 23 * s, 10 * s, 16.4 * s, 6 * s, 14 * s, 2 * s, 16.4 * s, 1 * s, 23 * s], GD, 1.4 * s); star(ctx, 6 * s, 19.6 * s, 3.2 * s, RD, PI); const pw = sin(t * 3) * 1.4 - Z.run * 5; ctx.beginPath(); ctx.moveTo(-9 * s, 24 * s); ctx.quadraticCurveTo((-19 + pw) * s, 32 * s, (-15 + pw) * s, 43 * s); ctx.quadraticCurveTo((-7 + pw * 0.5) * s, 40 * s, -5.4 * s, 27 * s); ctx.closePath(); fillInk(ctx, RD, 1.7 * s); line(ctx, [-7.6 * s, 27 * s, (-13 + pw) * s, 38 * s], '#ff8a8a', 1.1 * s);
        },
      }),
    };
  };

  // =====================================================================
  // MAREN — GOLDFISH BOWL: she's what's in the water. A round glass bowl for a head with one goldfish in it (it looks where she looks,
  // and goes round when she hits something), water that slops as she runs and rises with her tide, weed for a cloak, and reef growing on her
  // =====================================================================
  D.maren = (def) => {
    const W = '#54c7e6', WD = '#1f7fae', DK = '#14506f', CO = '#ff7a6b', CP = '#ffb3a0', KP = '#3f9a5c', KD = '#246b46', OR = '#ff9a2b', SN = '#f1dba6';
    const coral = (ctx, x, y, a, L, s, c, d) => { const q = [x + cos(a) * L, y + sin(a) * L]; if (d) { coral(ctx, q[0], q[1], a - 0.55, L * 0.7, s, c, d - 1); coral(ctx, q[0], q[1], a + 0.5, L * 0.66, s, c, d - 1); } wire(ctx, [x, y, q[0], q[1]], c, (1.6 + d * 0.9) * s, 2 * s); if (!d) disc(ctx, q[0], q[1], 1.5 * s, '#fff0e8', 0.8 * s); };
    const fish = (ctx, x, y, s, d, t, big) => { ctx.save(); ctx.translate(x, y); ctx.scale(d, 1); const w = sin(t * 13) * 1.6; for (const [q, c] of [[0, OR], [1, '#ffd9a0']]) { ctx.beginPath(); ctx.moveTo(-4 * s, 0); ctx.quadraticCurveTo(-9 * s, (6 + w) * s * (q ? 0.6 : 1), (-12 + q * 2) * s, (6.4 + w) * s * (q ? 0.6 : 1)); ctx.quadraticCurveTo(-9 * s, w * 0.4 * s, (-12.4 + q * 2) * s, (-6 + w) * s * (q ? 0.6 : 1)); ctx.quadraticCurveTo(-8 * s, -5 * s * (q ? 0.6 : 1), -4 * s, 0); if (q) { ctx.fillStyle = c; ctx.fill(); } else fillInk(ctx, c, 1.4 * s); } shape(ctx, [-2 * s, 3.6 * s, -3 * s, 7.4 * s, 2.6 * s, 4 * s], OR, 1.2 * s); oval(ctx, 0, 0, 6.6 * s, 4.7 * s, 0, OR, 1.5 * s); oval(ctx, 0.6 * s, -1.6 * s, 4.6 * s, 2.3 * s, 0, '#ffd9a0'); disc(ctx, 3.4 * s, 1 * s, 1.9 * s, '#ffffff', 0.9 * s); disc(ctx, 3.9 * s, 1 * s, 0.95 * s, INK); ctx.beginPath(); ctx.arc(-0.6 * s, 0, 2.4 * s, -1, 1); ctx.strokeStyle = '#d8641a'; ctx.lineWidth = 0.9 * s; ctx.stroke(); line(ctx, [5.8 * s, -1.4 * s, 6.6 * s, (-1.2 + big) * s], INK, 0.9 * s); ctx.restore(); };
    return {
      skinName: 'GOLDFISH BOWL', fx: ['16,80,120', '84,199,230', '232,252,255'],
      style: st(def, { color: W, colorBack: WD, glowRGB: '84,199,230', width: 7, rim: '#e6fbff', rimW: 1.3 }), colors: { main: def.colors.main, light: '#d8f6ff', dark: DK },
      decor: layers(def, {
        keep: ['front'],
        back(ctx, pup, J, s) {
          // weed, all the way down her back
          const Z = mo(pup, J), at = cloth(pup, J, Z, { len: 76, w0: 9, w1: 30, a: 0.3 }); for (let k = 0; k < 6; k++) { const u = [0.1, 0.9, 0.3, 0.7, 0.5, 0.2][k], L = [0.94, 0.84, 1.02, 0.98, 1.08, 0.7][k], A = [], B = []; for (let i = 0; i <= 14; i++) { const v = i / 14 * L, p = at(u + 0.05 * sin(i * 0.9 + k), v), w = (3.8 * sin(min(1, i / 14 + 0.14) * PI * 0.95) + (i % 2 ? 1.9 : 0)) * s; A.push(p[0] - w, p[1]); B.unshift(p[0] + w, p[1]); } const P = A.slice(); for (let i = 0; i < B.length; i += 2) P.push(B[i], B[i + 1]); shape(ctx, P, k % 2 ? KD : KP, 1.6 * s); const m = []; for (let i = 1; i < 13; i++) { const p = at(u + 0.05 * sin(i * 0.9 + k), i / 14 * L); m.push(p[0], p[1]); } line(ctx, m, k % 2 ? '#3f9a5c' : '#8fd08a', 1 * s); }
          const p = at2(J.neck, J.hip, 0.12), f = J.facing; coral(ctx, p[0] - f * 4 * s, p[1], -PI / 2 - f * 1.0, 9 * s, s, CO, 2); coral(ctx, p[0] - f * 4 * s, p[1] + 5 * s, -PI / 2 - f * 1.55, 7 * s, s, '#c86ae0', 1);
        },
        tex(ctx, l, s, pup, k, i, b) {
          // her limbs are full of it
          line(ctx, [l * 0.1, -1.7 * s, l * 0.78, -1.7 * s], 'rgba(255,255,255,0.65)', 1.2 * s); const t = T(pup); for (let q = 0; q < 3; q++) { const u = (t * 0.7 + q / 3 + i * 0.4 + (b ? 0.2 : 0)) % 1; disc(ctx, l * (0.92 - u * 0.8), (sin(t * 4 + q * 2) * 1.2 + 0.7) * s, (0.8 + 0.6 * rnd(q + i * 3)) * s, 'rgba(240,253,255,0.9)'); }
          if (i && k[0] === 'l') { cuff(ctx, l, s, 0.62, 0.78, 5, SN); for (const y of [-2.6, 0.2, 2.8]) disc(ctx, l * 0.7, y * s, 0.8 * s, '#c89a5c'); shape(ctx, [l * 0.8, -4.8 * s, l * 1.1, -8 * s, l * 1.16, 4.6 * s, l * 0.8, 4.8 * s], CO, 1.4 * s); } else if (i) { cuff(ctx, l, s, 0.66, 0.8, 4.9, CO); }
          if (!i && k === 'legF') { for (let q = 0; q < 3; q++) { disc(ctx, l * (0.3 + q * 0.16), -3.4 * s, (2.6 - q * 0.4) * s, ['#f3ead0', CP, '#c86ae0'][q], 1.1 * s); disc(ctx, l * (0.3 + q * 0.16), -3.4 * s, 0.9 * s, DK); } }
        },
        torso(ctx, l, s, pup) { oval(ctx, l * 0.98, 0, 5 * s, 7.6 * s, 0, SN, 1.5 * s); for (let i = -2; i < 3; i++) line(ctx, [l * 0.88, i * 0.9 * s, l * 1.1, i * 2.6 * s], '#c89a5c', 0.9 * s); star(ctx, l * 0.34, -1 * s, 9.2 * s, INK, sin(T(pup) * 1.4) * 0.12); star(ctx, l * 0.34, -1 * s, 7.4 * s, CO, sin(T(pup) * 1.4) * 0.12); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5; disc(ctx, l * 0.34 + cos(a) * 3.4 * s, -1 * s + sin(a) * 3.4 * s, 0.8 * s, '#ffe6d8'); } },
        head(ctx, s, pup, J) {
          const t = T(pup), Z = mo(pup, J), R = 18 * s, y0 = 4 * s, td = pup.fx.tide === undefined ? 0.5 : pup.fx.tide, lv = y0 + (1 + 8.4 * td) * s, fl = pup.flash > 0, tl = U.clamp(-Z.run * 7 + (J.up.x * J.facing) * 8, -8, 8) + sin(t * 3.2) * 1.3;
          rbox(ctx, -9 * s, -17.6 * s, 18 * s, 5 * s, 2 * s); fillInk(ctx, SN, 1.8 * s);
          const bowl = () => { ctx.beginPath(); ctx.arc(0, y0, R, PI / 2 + 0.62, PI / 2 - 0.62 + TAU); ctx.closePath(); }; bowl(); fillInk(ctx, fl ? '#ffffff' : '#e4f8ff', 2.4 * s); ctx.save(); bowl(); ctx.clip();
          if (!fl) {
            ctx.beginPath(); ctx.moveTo(-R, -R); ctx.lineTo(-R, lv - tl * s); for (let i = 0; i <= 10; i++) { const u = i / 10; ctx.lineTo(-R + u * R * 2, lv + ((u - 0.5) * 2 * tl + sin(t * 6 + u * 8) * (0.7 + 1.6 * Z.sw + abs(Z.run))) * s); } ctx.lineTo(R, -R); ctx.closePath(); const g = ctx.createLinearGradient(0, lv, 0, -14 * s); g.addColorStop(0, '#8fe3f7'); g.addColorStop(1, '#2f9ccb'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6 * s; ctx.stroke();
            // sand, a castle, some weed
            ctx.beginPath(); ctx.ellipse(0, -14 * s, 19 * s, 6 * s, 0, 0, TAU); fillInk(ctx, SN, 1.2 * s); for (let i = 0; i < 7; i++) disc(ctx, (-9 + i * 3) * s, (-9.8 + rnd(i) * 1.6) * s, 1.3 * s, [CO, '#ffffff', '#c86ae0', '#ffd34a'][i % 4], 0.6 * s); shape(ctx, [-12 * s, -9 * s, -12 * s, -1 * s, -10.6 * s, -1 * s, -10.6 * s, -2.4 * s, -9 * s, -2.4 * s, -9 * s, -1 * s, -7.4 * s, -1 * s, -7.4 * s, -2.4 * s, -5.8 * s, -2.4 * s, -5.8 * s, -9 * s], '#d9c4ee', 1.2 * s); rbox(ctx, -10.2 * s, -9 * s, 2.6 * s, 3.8 * s, 1.2 * s); ctx.fillStyle = DK; ctx.fill(); for (const x of [10, 12.4]) { const P = []; for (let i = 0; i < 6; i++) P.push((x + sin(t * 2.4 + i * 0.9 + x) * 1.3) * s, (-10 + i * 2.6) * s); wire(ctx, P, KP, 1.5 * s, 1.4 * s); }
            for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1, y = -8 * s + u * (lv + 7 * s); disc(ctx, (4 + sin(u * 9 + i) * 1.6 + i * 1.4) * s, y, (0.8 + 0.4 * i * 0.6) * s, 'rgba(255,255,255,0.85)'); }
            // and who lives there
            const q = t * 0.9 + Z.a * 0.4, sp = Z.sw > 0.25, fx = sp ? cos(Z.a * 4) * 8 : 4 + sin(q) * 3.4, fd = sp ? (sin(Z.a * 4) > 0 ? -1 : 1) : (t % 7.5 > 6.6 ? -1 : 1); fish(ctx, fx * s, min(lv - 5 * s, y0 + (-0.6 + sin(t * 1.7) * 1.4) * s), s * 1.12, fd, t, Z.sw);
          } ctx.restore(); bowl(); ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.stroke();
          oval(ctx, 0, y0 + R * 0.82, 11.6 * s, 2.7 * s, 0, 'rgba(200,240,255,0.9)', 1.8 * s); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, y0, R * 0.84, 2.2, 3.1); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.6 * s; ctx.stroke(); ctx.beginPath(); ctx.arc(0, y0, R * 0.84, 3.3, 3.45); ctx.stroke();
          // it slops out when she's quick
          if (abs(Z.run) > 0.35 || Z.sw > 0.4) for (let i = 0; i < 4; i++) { const u = (t * 2.2 + i / 4) % 1; oval(ctx, (-4 - u * (14 + i * 5)) * s, y0 + R * 0.9 + (sin(u * PI) * (9 + i * 2) - u * 6) * s, 2 * (1 - u * 0.5) * s, 1.5 * (1 - u * 0.5) * s, 0, W, 1 * s); }
        },
      }),
    };
  };

  // =====================================================================
  // SUMI — THOUSAND CRANES: somebody folded him. A paper crane's head on a paper man, every limb creased and lit along the
  // creases, great pleated wings of patterned paper, and a few of the other nine hundred and ninety-nine going round him
  // =====================================================================
  D.sumi = (def) => {
    const P = ['#ffffff', '#ece6d8', '#d2c9b6', '#b3a892'], RD = '#d8322f', RDD = '#a01f24', GD = '#e8b84a', NV = '#26355e';
    const wave = (ctx, pts, c0, c1, s, lw) => { ctx.save(); poly(ctx, pts); ctx.fillStyle = c0; ctx.fill(); ctx.clip(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < pts.length; i += 2) { x0 = min(x0, pts[i]); x1 = max(x1, pts[i]); y0 = min(y0, pts[i + 1]); y1 = max(y1, pts[i + 1]); } const q = 10 * s; ctx.strokeStyle = c1; ctx.lineWidth = 1 * s; ctx.beginPath(); for (let j = 0, y = y0 - q; y < y1 + q; y += q * 0.5, j++) for (let x = x0 - q + (j % 2) * q / 2; x < x1 + q; x += q) for (const r of [0.48, 0.26]) { ctx.moveTo(x - r * q, y); ctx.arc(x, y, r * q, PI, TAU); } ctx.stroke(); ctx.restore(); poly(ctx, pts); ctx.strokeStyle = INK; ctx.lineWidth = lw * s; ctx.lineJoin = 'round'; ctx.stroke(); };
    const facet = (ctx, pts, c) => { poly(ctx, pts); ctx.fillStyle = c; ctx.fill(); };
    const crane = (ctx, x, y, s, d, fl, c) => { ctx.save(); ctx.translate(x, y); ctx.scale(d * s, s); const w = sin(fl) * 7; shape(ctx, [-1, 0, 4, -1, 1, -4 - w, -3, -8 - w], c[1], 1.4); shape(ctx, [-9, -4, -2, 1, 3, 2.6, -3, 3.6], c[0], 1.4); shape(ctx, [1, 2.8, 6, -5.6, 10.6, -4, 6.8, -3.4, 4, 3.6], c[0], 1.4); shape(ctx, [-3, 3, 3, 2.6, -2, -5.6 - w * 1.15, -7, -7.6 - w * 1.15], c[0], 1.4); facet(ctx, [-2, 2, 1.4, 2, -3, -4.4 - w], c[1]); ctx.restore(); };
    const flock = (front) => (ctx, pup, J) => circling(ctx, J, pup, front, 4, 1, 42, 11, -4, (x, y, i, a, s) => crane(ctx, x, y + sin(a * 2 + i * 2) * 7 * s, s * (0.95 + 0.15 * sin(a)), -Math.sign(sin(a)) || 1, T(pup) * 9 + i * 2, [[P[0], P[2]], [RD, RDD], [GD, '#b3832a'], [NV, '#18223e']][i]));
    return {
      skinName: 'THOUSAND CRANES', fx: ['150,20,24', '224,58,48', '255,244,226'], fxFilter: null,
      style: st(def, { color: P[0], colorBack: P[2], glowRGB: '224,58,48', width: 6.6 }), colors: { main: RD, light: '#ffffff', dark: '#22202c' },
      decor: layers(def, {
        keep: ['weapon'], over: flock(true),
        back(ctx, pup, J, s) {
          flock(false)(ctx, pup, J); const Z = mo(pup, J), t = T(pup), f = J.facing, air = pup._pw = U.lerp(pup._pw || 0, pup.grounded ? 0 : 1, 0.1), p = at2(J.neck, J.hip, 0.18), h = J.hip;
          // the tail, folded to a point
          const ta = 0.5 - 0.5 * Z.run - 0.6 * Z.fall + sin(t * 2) * 0.05, tx = h.x - f * cos(ta) * 40 * s, ty = h.y + sin(ta) * 40 * s, nx = sin(ta) * f, ny = cos(ta); shape(ctx, [h.x + nx * 6 * s, h.y + ny * 6 * s, tx, ty, h.x - nx * 6 * s, h.y - ny * 6 * s], P[2], 1.8 * s); facet(ctx, [h.x, h.y, tx, ty, h.x - nx * 5 * s, h.y - ny * 5 * s], P[0]);
          // the wings: pleats, opening off the shoulder
          for (const near of [0, 1]) { const open = (near ? 0.2 : 0.17) + 0.09 * air + 0.05 * Z.sw, fl = sin(t * (2.6 + 4 * air) + near * 0.4) * (0.06 + 0.22 * air), x = p[0] - f * 2 * s, y = p[1], n = 5; for (let i = 0; i < n; i++) { const a = -0.35 + fl + (near ? 0 : 0.35) - Z.run * 0.3, a0 = a + i * open, a1 = a + (i + 1) * open, L = (i2) => [60, 66, 62, 54, 44, 34][i2] * (near ? 1 : 0.88) * s, L0 = L(i), L1 = L(i + 1), Q = [x, y, x - f * cos(a0 - 0.5) * L0, y + sin(a0 - 0.5) * L0, x - f * cos((a0 + a1) / 2 - 0.5) * (L0 + 7 * s), y + sin((a0 + a1) / 2 - 0.5) * (L0 + 7 * s), x - f * cos(a1 - 0.5) * L1, y + sin(a1 - 0.5) * L1]; if (i % 2) shape(ctx, Q, near ? P[0] : P[2], 1.7 * s); else wave(ctx, Q, near ? RD : RDD, near ? '#ffb9a6' : '#d8705c', s, 1.7); facet(ctx, [x, y, Q[2], Q[3], Q[4], Q[5]], 'rgba(40,20,20,0.16)'); } }
        },
        tex(ctx, l, s, pup, k, i, b) {
          const w = i ? 4 : 4.6, c = b ? [P[2], P[3], P[1]] : [P[0], P[2], P[1]], red = k[0] === 'a' ? !i : i; shape(ctx, [-1 * s, -w * 0.5 * s, l * 0.3, -w * 1.15 * s, l * 1.02, -w * 0.62 * s, l * 1.1, 0, l * 1.02, w * 0.62 * s, l * 0.3, w * 1.15 * s, -1 * s, w * 0.5 * s], c[0], 1.7 * s); facet(ctx, [-0.5 * s, 0, l * 0.3, w * 1.02 * s, l * 1, w * 0.5 * s, l * 1.06, 0], c[1]); facet(ctx, [l * 0.3, -w * 1.02 * s, l * 0.52, 0, 0, 0], c[2]); if (red) { wave(ctx, [l * 0.56, -w * 0.95 * s, l * 0.86, -w * 0.72 * s, l * 0.86, w * 0.72 * s, l * 0.56, w * 0.95 * s], b ? RDD : RD, '#ffb9a6', s * 0.6, 1.2); } if (i && k[0] === 'l') shape(ctx, [l * 0.9, -3 * s, l * 1.14, -9 * s, l * 1.16, 3.4 * s, l * 0.9, 3 * s], c[1], 1.4 * s);
        },
        torso(ctx, l, s) { shape(ctx, [-1 * s, -6 * s, l * 0.5, -5 * s, l * 1.08, -7.4 * s, l * 1.12, 6.4 * s, l * 0.5, 4.6 * s, -1 * s, 6 * s], P[0], 1.7 * s); facet(ctx, [-0.4 * s, 5.4 * s, l * 0.5, 4 * s, l * 0.36, -0.4 * s], P[2]); facet(ctx, [l * 0.5, 4 * s, l * 1.08, 5.8 * s, l * 1.02, 0, l * 0.6, 0], P[1]); wave(ctx, [0, -5.6 * s, l * 0.12, -5.6 * s, l * 0.66, 3.4 * s, l * 0.52, 4 * s], RD, '#ffb9a6', s * 0.6, 1.2); wave(ctx, [l * 0.66, -5.6 * s, l * 0.86, -6.2 * s, l * 0.86, 5.2 * s, l * 0.66, 4.8 * s], NV, '#8fa6e0', s * 0.6, 1.3); shape(ctx, [l * 0.7, -5.4 * s, l * 0.56, -9.4 * s, l * 0.76, -8 * s, l * 0.94, -9.6 * s, l * 0.82, -5.4 * s], GD, 1.1 * s); },
        head(ctx, s, pup, J) {
          const t = T(pup), Z = mo(pup, J), fl = pup.flash > 0, open = 0.05 + 0.4 * Z.sw; if (fl) { under(ctx, s, 13, '#ffffff'); }
          // the crest: three folds, pointing back
          for (let i = 0; i < 3; i++) { const a = 2.45 + i * 0.36 + sin(t * 3 + i) * 0.04, L = [25, 28, 22][i] * s, c = [NV, RD, P[1]][i], bx = -4 * s, by = (6 - i * 3) * s; shape(ctx, [bx + 3 * s, by + 5 * s, bx + cos(a) * L, by + sin(a) * L, bx + 2 * s, by - 5 * s], c, 1.7 * s); facet(ctx, [bx + 2 * s, by, bx + cos(a) * L * 0.93, by + sin(a) * L * 0.93, bx + 2 * s, by - 4 * s], 'rgba(0,0,0,0.22)'); }
          // the beak, in two folds
          ctx.save(); ctx.translate(8 * s, -1 * s); ctx.rotate(-open); shape(ctx, [-2 * s, 0.4 * s, 23 * s, -2.4 * s, -1 * s, -5 * s], '#c98f2a', 1.5 * s); ctx.restore(); shape(ctx, [6 * s, 6 * s, 33 * s, -1.6 * s, 6 * s, -2.4 * s], GD, 1.8 * s); facet(ctx, [7 * s, 1.2 * s, 31 * s, -1.6 * s, 7 * s, -1.8 * s], '#c98f2a');
          // the head: one sheet, six creases
          shape(ctx, [-13 * s, 3 * s, -5 * s, 14.4 * s, 6 * s, 13 * s, 14 * s, 3 * s, 9 * s, -6 * s, 1 * s, -13 * s, -10 * s, -10 * s], fl ? '#ffffff' : P[0], 2.2 * s); if (!fl) { facet(ctx, [-12.4 * s, 3 * s, 0, 1 * s, 1 * s, -12.4 * s, -9.6 * s, -9.6 * s], P[2]); facet(ctx, [0, 1 * s, 13.4 * s, 3 * s, 8.8 * s, -5.6 * s, 1 * s, -12.4 * s], P[1]); facet(ctx, [-12.4 * s, 3 * s, -5 * s, 13.6 * s, 0, 1 * s], P[1]); wave(ctx, [-5 * s, 14.4 * s, 6 * s, 13 * s, 9.6 * s, 8.6 * s, 0, 7 * s], RD, '#ffb9a6', s * 0.7, 1.5); line(ctx, [0, 1 * s, 1 * s, -12.4 * s], '#a89c84', 0.8 * s); line(ctx, [-12 * s, 3 * s, 0, 1 * s, 13 * s, 3 * s], '#a89c84', 0.8 * s); }
          // one brushstroke of an eye
          ctx.beginPath(); ctx.moveTo(0.6 * s, 5.8 * s); ctx.quadraticCurveTo(6 * s, 6.4 * s, 9.6 * s, 2 * s); ctx.quadraticCurveTo(5 * s, 3.4 * s, 0.6 * s, 5.8 * s); ctx.fillStyle = INK; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s; ctx.stroke(); disc(ctx, 6.4 * s, 3.4 * s, 1.7 * s, INK); disc(ctx, 6.9 * s, 4 * s, 0.6 * s, '#ffffff');
        },
      }),
    };
  };

  // =====================================================================
  // KARI — SCARECROW: nobody's asked her to stay on the pole. A carved pumpkin for a head with the candle still going, a bent old hat,
  // the crossbar still through her sleeves, a coat that's mostly holes, and crows that were never once scared of her
  // =====================================================================
  D.kari = (def) => {
    const OR = '#f0761e', OD = '#b84a10', OL = '#ff9d3c', CT = '#4a3a5c', CD = '#32263f', ST = '#efc55a', SD = '#c99432', WD = '#8a5a34', BK = '#35324a';
    const tuft = (ctx, x, y, a, s, t, n) => { for (let i = 0; i < n; i++) { const q = a + (i / (n - 1) - 0.5) * 1.5, L = (8 + 5 * rnd(i + 3)) * s; wire(ctx, [x, y, x + cos(q) * L, y + sin(q) * L + sin(t * 5 + i) * 0.8 * s], i % 2 ? ST : SD, 1.7 * s, 1.5 * s); } };
    const crow = (ctx, x, y, s, d, t, up) => { ctx.save(); ctx.translate(x, y); ctx.scale(d * s, s); const w = (sin(t * 13) * 4.4 - 2) * up; if (up) shape(ctx, [-1, -1, 3, -1, 1, -6 - w * 0.9, -6, -9 - w], '#2a2838', 1.3); shape(ctx, [-5, 0, -13, 1 + (up ? 0 : 3), -12, 4 + (up ? 0 : 3), -4, 3], BK, 1.3); oval(ctx, 0, 0.6, 6.4, 4.1, up ? 0 : 0.25, BK, 1.3); disc(ctx, 5.6, -3.4, 3.4, BK, 1.3); shape(ctx, [8, -4.4, 13, -2.6, 8, -1.8], '#f0a93a', 1.1); disc(ctx, 6.6, -4, 1.05, '#ffe45a'); if (up) shape(ctx, [-3, 0, 3, 0, 0, -7 - w * 1.1, -8, -9.6 - w * 1.2], '#5a5674', 1.3); else { shape(ctx, [-5, -1.6, 3, -1, -1, 3.4, -9, 3], '#5a5674', 1.1); line(ctx, [-1, 4.4, -1, 7.4], '#f0a93a', 1.1); line(ctx, [2, 4.4, 2, 7.4], '#f0a93a', 1.1); } ctx.restore(); };
    const birds = (front) => (ctx, pup, J) => circling(ctx, J, pup, front, 3, 1.15, 50, 11, -4, (x, y, i, a, s) => crow(ctx, x, y + sin(a * 2 + i) * 8 * s, s * (0.88 + 0.14 * sin(a)), -Math.sign(sin(a)) || 1, T(pup) + i * 0.2, 1));
    return {
      skinName: 'SCARECROW', fx: ['140,56,10', '255,150,40', '255,236,160'],
      style: st(def, { color: CT, colorBack: CD, glowRGB: '255,150,40', width: 6.8, parts: { armF: CT, armB: CD, legF: '#7a6a4a', legB: '#5c4f36', torso: CT, head: OD } }), colors: { main: '#e07a24', light: '#ffe2a8', dark: '#3a2410' },
      decor: layers(def, {
        keep: ['weapon'],
        back(ctx, pup, J, s) {
          const Z = mo(pup, J), t = T(pup), f = J.facing, p = at2(J.neck, J.hip, 0.1); birds(false)(ctx, pup, J);
          // the pole she came off
          const a = -0.16 - Z.run * 0.12 + sin(t * 1.6) * 0.03, ca = cos(a), sa = sin(a), bx = (x, y) => [p[0] + f * (x * ca - y * sa) * s, p[1] + (x * sa + y * ca) * s], A = bx(-34, 0), B = bx(32, 0), C = bx(-5, -8), E = bx(-5, 58); wire(ctx, [C[0], C[1], E[0], E[1]], '#6e4526', 5 * s, 2.8 * s); wire(ctx, [A[0], A[1], B[0], B[1]], WD, 5 * s, 2.8 * s); line(ctx, [bx(-30, -1)[0], bx(-30, -1)[1], bx(-12, -1)[0], bx(-12, -1)[1]], '#b98554', 1.1 * s); for (const k of [-31, -28.6]) { const q = bx(k, -3), w = bx(k + 0.8, 3); line(ctx, [q[0], q[1], w[0], w[1]], '#e8dcc0', 1.5 * s); }
          // one of them's sitting on it
          const fly = abs(Z.run) > 0.3 || !pup.grounded || Z.sw > 0.4; const q = bx(-24, -10); crow(ctx, q[0], q[1] - (fly ? 7 + 3 * sin(t * 6) : 0) * s, s * 1.05, f, t, fly ? 1 : 0);
          // the coat
          const at = cloth(pup, J, Z, { len: 70, w0: 10, w1: 30, a: 0.2 }), hem = (u) => 0.78 + 0.22 * abs(sin(u * 11 + 1)) * (0.5 + rnd(Math.floor(u * 7)) * 0.6); hemmed(ctx, at, hem, 22); ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.stroke(); ctx.fillStyle = CT; ctx.fill(); for (const [u, v, c, w] of [[0.3, 0.5, '#c8452f', 0.12], [0.68, 0.36, '#4f8a6a', 0.1], [0.6, 0.66, '#e0a63a', 0.13]]) { cell(ctx, at, u - w, v - 0.07, u + w, v + 0.07); fillInk(ctx, c, 1.1 * s); for (const d of [-1, 1]) { const m = at(u + d * w, v); line(ctx, [m[0] - 2 * s, m[1], m[0] + 2 * s, m[1]], '#fff3d0', 0.9 * s); } } for (const [u, v] of [[0.44, 0.72], [0.8, 0.55]]) { const m = at(u, v); oval(ctx, m[0], m[1], 2.6 * s, 1.9 * s, 0.5, INK); }
        },
        tex(ctx, l, s, pup, k, i, b) {
          const t = T(pup); if (i) { tuft(ctx, l * 0.86, 0, 0, s, t, 5); if (k[0] === 'a') { shape(ctx, [l * 0.2, -4 * s, l * 0.88, -5.4 * s, l * 0.96, -2 * s, l * 0.86, 0, l * 0.96, 2.6 * s, l * 0.88, 5.6 * s, l * 0.2, 4 * s], b ? CD : CT, 1.5 * s); disc(ctx, l * 1.02, 0, 3.8 * s, '#d9b981', 1.4 * s); } else { shape(ctx, [l * 0.1, -4 * s, l * 0.86, -5 * s, l * 0.94, 0, l * 0.86, 5 * s, l * 0.1, 4 * s], b ? '#5c4f36' : '#7a6a4a', 1.4 * s); line(ctx, [l * 0.74, -4.8 * s, l * 0.74, 4.8 * s], ST, 1.7 * s); } }
          else if (k[0] === 'l') { cuff(ctx, l, s, 0.5, 0.84, 3.6, b ? '#7a2c20' : '#c8452f', 1.1); for (const q of [-1.8, 1.8]) line(ctx, [l * 0.44, q * s, l * 0.56, q * s], '#fff3d0', 0.9 * s); }
        },
        torso(ctx, l, s, pup) { shape(ctx, [-1 * s, -6 * s, l * 0.9, -5.4 * s, l * 1.18, -8 * s, l * 1.08, -2 * s, l * 1.24, 1 * s, l * 1.08, 7 * s, -1 * s, 5.6 * s], CT, 1.6 * s); shape(ctx, [0, -5 * s, l * 0.66, -2 * s, 0, 2 * s], '#d9b981', 1.2 * s); for (const u of [0.42, 0.62]) disc(ctx, l * u, -3.4 * s, 1.5 * s, ST, 0.9 * s); wire(ctx, [l * 0.84, -6 * s, l * 0.84, 5.6 * s], ST, 2.4 * s, 1.8 * s); const w = sin(T(pup) * 4) * 1.5; wire(ctx, [l * 0.86, -4.6 * s, l * 1.16, (-7 + w) * s], ST, 1.7 * s, 1.5 * s); wire(ctx, [l * 0.86, -4 * s, l * 1.22, (-3.6 + w) * s], ST, 1.7 * s, 1.5 * s); tuft(ctx, l * 0.02, -2 * s, PI, s * 0.7, T(pup), 5); },
        over: birds(true),
        head(ctx, s, pup, J) {
          const t = T(pup), Z = mo(pup, J), fl = pup.flash > 0, k = 0.8 + 0.14 * sin(t * 13) + 0.1 * sin(t * 29) + 0.4 * Z.sw, y0 = 1 * s; glow(ctx, 6 * s, 0, (26 + 6 * k) * s, '255,170,50', 0.42);
          const lobe = (x, w, c, lw) => oval(ctx, x * s, y0, w * s, (14.4 - abs(x) * 0.12) * s, 0, fl ? '#ffffff' : c, lw * s); lobe(-10, 7.6, OD, 2.2); lobe(11, 7.4, OD, 2.2); lobe(-5, 8.6, OR, 2); lobe(7, 8.6, OR, 2); lobe(1, 8.4, OL, 1.6); if (!fl) { ctx.fillStyle = OR; ctx.fillRect(-6 * s, y0 - 9 * s, 16 * s, 18 * s); ctx.beginPath(); ctx.ellipse(-7 * s, y0 + 6 * s, 2 * s, 5 * s, 0.3, 0, TAU); ctx.fillStyle = '#ffc27a'; ctx.fill(); }
          // the face: cut out, lit from inside
          const cut = (p) => { poly(ctx, p.map((v) => v * s)); ctx.lineJoin = 'round'; ctx.strokeStyle = '#5a1e08'; ctx.lineWidth = 3 * s; ctx.stroke(); const g = ctx.createRadialGradient(4 * s, -5 * s, 1 * s, 4 * s, -2 * s, 15 * s); g.addColorStop(0, '#fffbd0'); g.addColorStop(min(1, 0.5 * k), '#ffe04a'); g.addColorStop(1, '#ff8a1e'); ctx.fillStyle = g; ctx.fill(); };
          const o = 2.4 * Z.sw; cut([-5, 8.6, 3, 4.6, 1.6, 1.4, -4, 2]); cut([15, 8.2, 8.4, 4.8, 9.2, 1.6, 14.4, 2.4]); cut([4.6, 1.6, 7.4, 1.6, 6.2, -1]);
          cut([-7, -2.4, -3.4, -4, -1.8, -2.6 - o * 0.2, 0.8, -4.8, 3.2, -3.2 - o * 0.2, 6, -5, 8.6, -3.2 - o * 0.2, 11, -4.4, 13, -2.6, 16.4, -1.6, 14.6, -7 - o * 0.5, 11, -8 - o, 9.6, -6.4 - o, 7, -9.6 - o * 1.3, 4.4, -7 - o, 1.6, -9.4 - o * 1.2, -0.6, -6.8 - o, -3.6, -7.4 - o * 0.7]);
          // the hat, and what's sticking out from under it
          tuft(ctx, -13 * s, 9 * s, PI + 0.5, s, t, 6); tuft(ctx, 13 * s, 10 * s, -0.3, s * 0.7, t, 4); const w = sin(t * 2.4) * 1.6 - Z.run * 6; ctx.beginPath(); ctx.moveTo(-11.4 * s, 13 * s); ctx.quadraticCurveTo(-9 * s, 25 * s, -7 * s, 30 * s); ctx.quadraticCurveTo(-9 * s, 37 * s, (-21 + w) * s, (35 + w * 0.5) * s); ctx.quadraticCurveTo(-8 * s, 44 * s, 1 * s, 34 * s); ctx.quadraticCurveTo(7 * s, 25 * s, 11.4 * s, 13 * s); ctx.closePath(); fillInk(ctx, CD, 2 * s); shape(ctx, [-11.6 * s, 13 * s, 11.6 * s, 13 * s, 10 * s, 18.4 * s, -10.4 * s, 18.4 * s], '#c8452f', 1.4 * s); rbox(ctx, 1 * s, 12.6 * s, 6.4 * s, 6.4 * s, 1 * s); ctx.strokeStyle = INK; ctx.lineWidth = 3.4 * s; ctx.stroke(); ctx.strokeStyle = ST; ctx.lineWidth = 1.8 * s; ctx.stroke(); shape(ctx, [-6 * s, 22 * s, -1 * s, 21.4 * s, 0, 26.6 * s, -5 * s, 27 * s], '#4f8a6a', 1.1 * s);
          ctx.beginPath(); ctx.moveTo(-23 * s, (8 + w * 0.3) * s); ctx.quadraticCurveTo(-10 * s, 15 * s, 2 * s, 14.6 * s); ctx.quadraticCurveTo(14 * s, 15 * s, 24 * s, 8.4 * s); ctx.quadraticCurveTo(12 * s, 9.6 * s, 1 * s, 9.4 * s); ctx.quadraticCurveTo(-11 * s, 9 * s, -23 * s, (8 + w * 0.3) * s); fillInk(ctx, CT, 2 * s);
        },
      }),
    };
  };

  Object.assign(SL.SkinKit, { mo, cloth, hemmed, cell, zap, cuff, at2 });
})();
