/* Stick Legends — champion skins, second helping, part two (see skin-remakes.js for how build works) */
(function () {
  'use strict';
  const SL = window.SL, INK = SL.INK || '#1c1b1f', TAU = Math.PI * 2, U = SL.U;
  const D = SL.Skins.designs, sin = Math.sin, cos = Math.cos;
  const { inHead, along, T, poly, shape, circling, cape, star, card, check, rnd, disc, oval, line, wire, rbox, fillInk, flame, glow, gear, layers, recolour, st, bands, twinkle, leafAt } = SL.SkinKit;

  // =====================================================================
  // QUEENIE — QUEEN OF SPADES: the whole deck, worn. A great collar of cards fanned out behind her head, a skirt of them
  // in tiers, a tall crown, and half a china mask with a spade over the eye
  // =====================================================================
  const spade = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + r); ctx.bezierCurveTo(x + r * 1.3, y, x + r * 0.7, y - r * 0.9, x, y - r * 0.25); ctx.bezierCurveTo(x - r * 0.7, y - r * 0.9, x - r * 1.3, y, x, y + r); ctx.fill(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r * 0.4, y - r); ctx.lineTo(x - r * 0.4, y - r); ctx.closePath(); ctx.fill(); };
  D.queenie = (def) => ({
    skinName: 'QUEEN OF SPADES', fx: ['30,30,40', '110,120,150', '230,235,250'], fxFilter: 'grayscale(1) brightness(0.9) contrast(1.2)',
    style: st(def, { color: '#25222e', colorBack: '#191720', glowRGB: '200,208,232', rim: '#aab2cc', rimW: 1, width: 5 }), colors: { main: '#5a5f78', light: '#f0f2fb', dark: '#191720' },
    decor: layers(def, {
      filter: 'grayscale(1)',
      back(ctx, pup, J, s) {
        const t = T(pup), f = J.facing || 1;
        inHead(ctx, J, () => { for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.31 + sin(t * 2 + i * 0.5) * 0.02, r = 21 * s; ctx.save(); ctx.translate(cos(a) * r - 2 * s, sin(a) * r - 6 * s); ctx.rotate(a - Math.PI / 2); ctx.fillStyle = i % 2 ? '#25222e' : '#f7f6fb'; rbox(ctx, -6.4 * s, -11 * s, 12.8 * s, 22 * s, 2 * s); fillInk(ctx, ctx.fillStyle, 1.7 * s); spade(ctx, 0, 3 * s, 4 * s, i % 2 ? '#c9cfe4' : '#25222e'); ctx.restore(); } });
        for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(J.hip.x, J.hip.y - 6 * s); ctx.rotate(f * (0.75 - i * 0.3) + sin(t * 2.6 + i) * 0.05); rbox(ctx, -6 * s, 4 * s, 12 * s, 27 * s, 2 * s); fillInk(ctx, i % 2 ? '#3a3646' : '#dcdfec', 1.7 * s); spade(ctx, 0, 23 * s, -4 * s, i % 2 ? '#c9cfe4' : '#25222e'); ctx.restore(); }
      },
      torso(ctx, l, s, pup) {
        const t = T(pup); for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(l - 5 * s, 0); ctx.rotate(-0.55 + i * 0.36 + sin(t * 2.6 + i) * 0.05); rbox(ctx, 1 * s, -5 * s, 21 * s, 10 * s, 2 * s); fillInk(ctx, i % 2 ? '#25222e' : '#f7f6fb', 1.7 * s); ctx.save(); ctx.translate(14 * s, 0); ctx.rotate(Math.PI / 2); spade(ctx, 0, 0, 3.4 * s, i % 2 ? '#c9cfe4' : '#25222e'); ctx.restore(); ctx.restore(); }
        shape(ctx, [l - 8 * s, -5.6 * s, l - 3 * s, -6 * s, l - 3 * s, 6 * s, l - 8 * s, 5.6 * s], '#c62a45', 1.6 * s); line(ctx, [2 * s, -2.8 * s, l * 0.65, 2.4 * s], '#c9cfe4', 1 * s); line(ctx, [2 * s, 2.8 * s, l * 0.65, -2.4 * s], '#c9cfe4', 1 * s);
      },
      head(ctx, s, pup) {
        // hair, the mask, the crown
        ctx.beginPath(); ctx.moveTo(7 * s, 11 * s); ctx.quadraticCurveTo(-12 * s, 16 * s, -13 * s, 0); ctx.lineTo(-14 * s, -14 * s); ctx.lineTo(-4 * s, -12 * s); ctx.quadraticCurveTo(-5 * s, 3 * s, 7 * s, 11 * s); ctx.closePath(); fillInk(ctx, '#0f0e14', 1.7 * s);
        ctx.beginPath(); ctx.arc(0, 0, 10.4 * s, -1.35, 1.35); ctx.quadraticCurveTo(-3 * s, 0, 2.2 * s, -10.2 * s); ctx.closePath(); fillInk(ctx, '#f7f6fb', 1.3 * s);
        spade(ctx, 5 * s, 2 * s, 4.6 * s, '#25222e'); disc(ctx, 5.2 * s, 2.2 * s, 1.2 * s, '#ff5a72'); oval(ctx, 7.4 * s, -5 * s, 2 * s, 1.2 * s, 0.2, '#c62a45');
        shape(ctx, [-9 * s, 9 * s, 9 * s, 9 * s, 13 * s, 25 * s, 6.6 * s, 17.5 * s, 4.6 * s, 29 * s, 0, 18.5 * s, -4.6 * s, 29 * s, -6.6 * s, 17.5 * s, -13 * s, 25 * s], '#c9cfe4', 1.9 * s); ctx.fillStyle = '#f4f6ff'; poly(ctx, [-7.6 * s, 10 * s, -5 * s, 10 * s, -8 * s, 18 * s]); ctx.fill();
        for (const [x, y] of [[13, 25], [4.6, 29], [-4.6, 29], [-13, 25]]) disc(ctx, x * s, y * s, 1.9 * s, '#c62a45', 1.1 * s); spade(ctx, 0, 13 * s, 3.2 * s, '#25222e');
      },
    }),
  });

  // =====================================================================
  // BIRERT — VOXEL: a much earlier model. He's built out of little cubes, a few of which keep coming loose
  // =====================================================================
  const cubeRGB = (c, k) => 'rgb(' + c.map((v) => Math.min(255, Math.round(v * k))) + ')';
  function cube(ctx, x, y, r, c, lw) {
    const h = r * 0.55, q = r * 0.98;
    poly(ctx, [x, y - r, x + q, y - r + h, x + q, y + r - h, x, y + r, x - q, y + r - h, x - q, y - r + h]); ctx.strokeStyle = INK; ctx.lineWidth = lw * 2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = cubeRGB(c, 1.22); poly(ctx, [x, y - r, x + q, y - r + h, x, y - r + 2 * h, x - q, y - r + h]); ctx.fill(); ctx.fillStyle = cubeRGB(c, 0.92); poly(ctx, [x - q, y - r + h, x, y - r + 2 * h, x, y + r, x - q, y + r - h]); ctx.fill(); ctx.fillStyle = cubeRGB(c, 0.64); poly(ctx, [x + q, y - r + h, x, y - r + 2 * h, x, y + r, x + q, y + r - h]); ctx.fill();
  }
  D.birert = (def) => {
    const C = { a: [255, 138, 92], b: [62, 190, 178], c: [255, 206, 92], d: [92, 104, 190], w: [246, 240, 226], k: [48, 46, 62] }, GOLD = [[255, 214, 96], [255, 236, 168], [226, 160, 52]];
    const draw = (ctx, pup, J0, alpha) => {
      const A = SL.BirertArt, X = pup.fx || {}, fl = A.tee(J0), J = A.turn(J0, X.yaw === undefined ? A.YAW * (1 - fl) : A.yawOf(pup) - A.YAW * fl * (X.yk === undefined ? 1 : X.yk), fl);
      const s = J.s, t = T(pup), f = J.facing, w = pup.flash > 0 ? [255, 255, 255] : null, keys = X.keys || 0, gold = X.chrome > 0.5, wf = X.wire || 0; let n = 0; const Q = [];
      // every cube goes in a list with how near it is, and they're drawn from the back
      const put = (x, y, z, r, c, still) => { const i = n++, q = (t * 0.23 + rnd(i)) % 1, o = !still && q > 0.965 ? sin((q - 0.965) / 0.035 * Math.PI) * 6 * s : 0, m = gold ? GOLD[i % 3] : c, d = 0.86 + U.clamp(z / (60 * s), -0.2, 0.2); Q.push([z + y * 0.004, () => cube(ctx, x + (rnd(i + 9) - 0.5) * 2 * o, y - o, r * s, w || m.map((v) => v * d), 1.1 * s)]); };
      const run = (a, b, m, r, cs) => { for (let i = 0; i < m; i++) { const k = (i + 0.5) / m; put(U.lerp(a.x, b.x, k), U.lerp(a.y, b.y, k), U.lerp(a.z, b.z, k), r * U.lerp(a.k, b.k, k), cs[i % cs.length]); } };
      const hot = (c, on) => (on ? C.c : c);
      for (const k of ['B', 'F']) {
        const h = J['h' + k], e = J['e' + k], big = (k === 'F' ? X.fist : X.fistB) || 1;
        run(J['sh' + k], e, 4, 4.8, [C.b, C.b, C.b, hot(C.b, keys > 0)]); run(e, h, 4, 4.7, [hot(C.b, keys > 0), C.b, C.w, C.a]);
        run(J['hi' + k], J['k' + k], 4, 5.3, [C.d, C.d, C.d, hot(C.d, keys > 1)]); run(J['k' + k], J['f' + k], 4, 5.1, [hot(C.d, keys > 1), C.d, C.d, C.k]); put(J['f' + k].x + f * Math.cos(J.yaw) * 6 * s, J['f' + k].y, J['f' + k].z + 2 * s, 4.6, C.k);
        // a big fist's just a lot more cubes
        if (big > 1.15) { const a = Math.atan2(h.y - e.y, h.x - e.x), r = 2.5 * big, cx = h.x + cos(a) * 3 * big * s, cy = h.y + sin(a) * 3 * big * s; for (let i = 0; i < 8; i++) { const u = i & 1 ? 1 : -1, v = i & 2 ? 1 : -1, q = i & 4 ? 1 : -1; put(cx + (u - q * 0.98) * r * 0.5 * s * 0.98, cy + (v * r - (u + q) * r * 0.27) * s * 0.55, h.z + (20 + q + u * 0.5 - v) * s, r * 0.98, i % 3 ? C.a : C.w, true); } }
      }
      const N = J.neck, H = J.hip, wide = 0.55 + 0.6 * Math.abs(sin(J.yaw + fl * 1.57)), tx = H.x - N.x, ty = H.y - N.y, L = Math.hypot(tx, ty) || 1, px = -ty / L * 5 * wide * s, py = tx / L * 5 * wide * s;
      put(U.lerp(N.x, J.head.x, 0.3), U.lerp(N.y, J.head.y, 0.3), 0, 4.6, [255, 214, 170], true);
      for (let i = 4; i >= 0; i--) for (const d of [1, -1]) put(N.x + tx * (0.08 + i * 0.21) + px * d, N.y + ty * (0.08 + i * 0.21) + py * d, (d * 0.6 - i * 0.05) * s, 5, i === 4 ? hot(C.a, keys > 0) : i === 1 ? C.w : C.b);
      ctx.save(); ctx.globalAlpha = alpha * (1 - 0.85 * Math.max(0, wf - 0.15) / 0.85);
      Q.push([J.head.z * 0.3 + 0.8 * s, () => {
        // the head: a block of twenty-odd, with a pixel face that goes round with him
        const u = J.up, v = { x: -u.y * f, y: u.x * f }, at = (a, b) => [J.head.x + (v.x * a + u.x * b) * s, J.head.y + (v.y * a + u.y * b) * s], look = J.yaw + fl * 1.57 + 0.35, m = Q.length;
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const p = at((c - 1.5) * 5.9, (r - 1.35) * 5.7); put(p[0], p[1], 0, 4.7, r === 3 || (r === 2 && c === 0) || sin(look) < -0.25 ? C.a : [255, 214, 170]); } for (const c of [0.4, 2.2]) { const p = at(c * 5.6 - 6.4, 16.4); put(p[0], p[1], 0, 4, C.c); }
        for (const q of Q.splice(m)) q[1](); if (w) return;
        const px2 = (a, b, ww, h, c) => { const p = at(a, b); ctx.save(); ctx.translate(p[0], p[1]); ctx.transform(v.x, v.y, u.x, u.y, 0, 0); ctx.fillStyle = c; ctx.fillRect(-ww / 2 * s, -h / 2 * s, ww * s, h * s); ctx.restore(); };
        for (const g of [0.36, -0.36]) { const z = sin(look + g), a = cos(look + g) * 11; if (z < 0.08) continue; px2(a, 2.2, 5.2 * Math.min(1, z + 0.4), 6.6, '#ffffff'); px2(a + cos(look) * 1.6, 1.6, 3 * Math.min(1, z + 0.4), 5, INK); } if (sin(look) > 0.2) px2(cos(look) * 11, -5.4, 7 * sin(look), 2.4, INK);
      }]);
      circling(ctx, J0, pup, true, 5, 0.9, 32, 9, -6, (x, y, i) => cube(ctx, x, y + sin(t * 3 + i * 2) * 5 * s, (2 + (i % 3) * 0.7) * s, [C.a, C.b, C.c, C.d, C.w][i], 0.9 * s));
      Q.sort((a, b) => a[0] - b[0]); for (const q of Q.slice()) q[1](); ctx.globalAlpha = alpha; if (wf > 0.01) A.cage(ctx, J, wf, '#ffce5c'); ctx.restore();
    };
    const BR = { ramp: ['#1c4a52', '#2c8a82', '#3ebeb2', '#8fe6d2', '#f3fff4'], wire: '#ff8a5c', wrgb: '255,138,92', shard: '62,190,178', joint: ['#fff0c0', '#ffce5c', '#a8701c'] };
    return { skinName: 'VOXEL', BR, fx: ['30,90,90', '62,190,178', '255,226,150'], fxFilter: null, style: st(def, { color: '#3ebeb2', colorBack: '#2c8a82', glowRGB: '62,190,178', bodyless: true, width: 8 }), colors: { main: '#e0673a', light: '#fff0d8', dark: '#302e3e' }, decor: { front: draw } };
  };

  // =====================================================================
  // MASQUE — LIMELIGHT: she finally stood in front of it, and it took. Her head's the stage lamp, doors and all; there are
  // bulbs running round the edge of everything; and SOLILOQUY has had itself done in plum velvet
  // =====================================================================
  D.masque = (def) => {
    const PL = '#7a2c68', PD = '#4a1a45', PLT = '#a94a8c', BR = '#d9a441', LM = '#d6f06a', CRM = '#f6f8dc';
    /** a row of bulbs along a line: every third one's out, and they walk */
    const bulbs = (ctx, x0, y0, x1, y1, n, r, t, s) => { const w = Math.floor(t * 4); for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, on = (i + w) % 3; disc(ctx, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r * s, on ? LM : '#7d8a3c', 0.9 * s); } };
    return {
      skinName: 'LIMELIGHT', fx: ['74,26,69', '196,224,84', '246,248,220'], fxFilter: null,
      mqPal: { cloth: PL, clothD: PD, clothL: PLT, gold: BR, goldD: '#8a5f1c', ivory: CRM, ivoryD: '#d5dba6', paperA: '#c4e054', paperB: CRM, band: PL, lining: '#7f9a2c', liningB: '#cdd59c', inside: '#1f0a1f', star: LM, hair: PD, glove: '#ffffff' },
      style: st(def, { color: '#3a2340', colorBack: '#26162b', glowRGB: '196,224,84', width: 6.8 }), colors: { main: PL, light: '#eef7b4', dark: PD },
      decor: layers(def, {
        keep: ['back', 'mid', 'weapon', 'front'],
        tex: (ctx, l, s, pup, k, i) => { if (k[0] === 'l') bulbs(ctx, l * 0.16, 0, l * 0.86, 0, 4, 1.5, T(pup) + i * 0.75, s); },
        torso(ctx, l, s, pup) {
          // a tailcoat with a lit edge
          ctx.beginPath(); ctx.moveTo(-1.5 * s, 3 * s); ctx.lineTo(2 * s, 7.6 * s); ctx.lineTo(l + 5 * s, 9.6 * s); ctx.lineTo(l + 7 * s, 0); ctx.lineTo(l + 4 * s, -7.6 * s); ctx.lineTo(3 * s, -6.6 * s); ctx.lineTo(-1.5 * s, -2.8 * s); ctx.closePath(); fillInk(ctx, pup.flash > 0 ? '#ffffff' : PL, 1.9 * s);
          shape(ctx, [0, -3.4 * s, l * 0.55, -6.6 * s, l * 0.3, 1.6 * s], CRM, 1.2 * s); bulbs(ctx, 1.5 * s, 1.6 * s, l + 4 * s, -3 * s, 6, 1.7, T(pup), s); bulbs(ctx, l + 5.6 * s, -5.6 * s, l + 5.8 * s, 7.4 * s, 4, 1.5, T(pup) + 0.5, s);
        },
        head(ctx, s, pup, J, alpha) {
          // +x is the way she's looking: the housing, the lens, the four doors, and the light coming out
          const t = T(pup), g = 0.8 + 0.2 * sin(t * 2.6);
          ctx.save(); ctx.globalAlpha = alpha * 0.2 * g; ctx.fillStyle = LM; ctx.beginPath(); ctx.moveTo(12 * s, 8 * s); ctx.lineTo(62 * s, 22 * s); ctx.lineTo(62 * s, -26 * s); ctx.lineTo(12 * s, -9 * s); ctx.closePath(); ctx.fill(); ctx.restore();
          line(ctx, [-4 * s, 0, -4 * s, -16 * s], INK, 5 * s); line(ctx, [-4 * s, 0, -4 * s, -15 * s], BR, 2.6 * s);
          rbox(ctx, -17 * s, -12 * s, 25 * s, 24 * s, 6 * s); fillInk(ctx, '#3a2340', 2.2 * s); for (let i = 0; i < 3; i++) line(ctx, [(-12 + i * 5) * s, 7 * s, (-12 + i * 5) * s, -7 * s], '#241428', 2 * s); line(ctx, [-15 * s, 13.4 * s, 6 * s, 13.4 * s], INK, 4.4 * s); line(ctx, [-15 * s, 13.4 * s, 6 * s, 13.4 * s], BR, 2.2 * s);
          shape(ctx, [8 * s, 11 * s, 20 * s, 19 * s, 21 * s, 15 * s, 9 * s, 6 * s], PLT, 1.7 * s); shape(ctx, [8 * s, -11 * s, 20 * s, -20 * s, 21 * s, -16 * s, 9 * s, -6 * s], PD, 1.7 * s);
          oval(ctx, 8.6 * s, 0, 5.4 * s, 12.4 * s, 0, BR, 2 * s); oval(ctx, 9.6 * s, 0, 4 * s, 9.8 * s, 0, LM, 1.2 * s); oval(ctx, 10 * s, 0, 2.4 * s, 6.2 * s, 0, '#ffffff'); 
          // the face she isn't wearing is clipped to the side
          ctx.save(); ctx.translate(-7 * s, 1.5 * s); ctx.scale(1, -1); ctx.rotate(-0.3); SL.MasqueArt.mask(ctx, 9.6 * s, pup.fx.mood, { lw: 1.3 * s, t }); ctx.restore();
          bulbs(ctx, -16 * s, -15 * s, 5 * s, -15 * s, 5, 1.7, t, s);
        },
      }),
    };
  };

  // =====================================================================
  // MANO — SOCK PUPPET: somebody knitted him. Rows of stitches in four wools, a tuft of yarn hair, woolly mitts, and a loose
  // end that runs all the way back to the ball
  // =====================================================================
  D.mano = (def) => {
    const W = ['#e2574a', '#fff0d8', '#f0b03c', '#3c8f96'];
    const knit = (ctx, l, s, w, off, b) => { const n = Math.max(3, Math.round(l / (3.6 * s))); for (let i = 0; i < n; i++) { const x = l * i / n, d = l / n; ctx.fillStyle = W[Math.floor((i + off) / 2) % 4]; ctx.fillRect(x, -w, d + 0.6, w * 2); ctx.strokeStyle = 'rgba(60,20,20,' + (b ? 0.5 : 0.32) + ')'; ctx.lineWidth = 0.9 * s; ctx.beginPath(); for (const y of [-w * 0.5, w * 0.5]) { ctx.moveTo(x, y - w * 0.45); ctx.lineTo(x + d * 0.75, y); ctx.lineTo(x, y + w * 0.45); } ctx.stroke(); } };
    return {
      skinName: 'SOCK PUPPET', fx: ['110,40,36', '240,176,60', '255,240,216'], fxFilter: null,
      MN: { line: '#2e1210', glove: '#fff3dc', shade: '#eec98a', cuff: '#3c8f96', cuffD: '#27686e', trim: '#f0b03c', stitch: '#d99a4a', hot: '#ffffff', rgb: '240,176,60', pop: '226,87,74', arc: ['#8f2f27', '#f0b03c', '#fff3dc'], text: '#ffe9c4', dog: ['#4a1512', '#f0b03c', '#fff3dc'], hall: ['#1f0b0c', '#5c231f'], rail: '#7a3a2a', sheet: '#fff3dc', sheetD: '#e0b88a', iris: '#3c8f96' },
      style: st(def, { color: W[0], colorBack: '#a83c33', glowRGB: '240,176,60', width: 7.6 }), colors: { main: '#c8443a', light: '#fff0d8', dark: '#4a1c1a' },
      decor: layers(def, {
        keep: ['mid', 'hair', 'front'], hairOver: true,
        tex: (ctx, l, s, pup, k, i, b) => knit(ctx, l, s, 3.8 * s, i * 3 + (k[0] === 'l' ? 2 : 0), b), torso: (ctx, l, s) => knit(ctx, l, s, 3.8 * s, 1),
        back(ctx, pup, J, s) {
          const t = T(pup), f = J.facing || 1, fx = pup.fx, x = J.x === undefined ? pup.x : J.x, gx = x - f * 46 * s, gy = Math.max(pup.y, J.fB.y, J.fF.y) - 7 * s; fx.yx = fx.yx === undefined ? gx : U.lerp(fx.yx, gx, 0.12); if (Math.abs(fx.yx - gx) > 160 * s) fx.yx = gx;
          const p = []; for (let i = 0; i <= 8; i++) { const u = i / 8; p.push(U.lerp(J.fB.x, fx.yx, u), U.lerp(J.fB.y, gy + 6 * s, u) + sin(u * 9 + t * 3) * 3 * s * sin(u * Math.PI)); } wire(ctx, p, W[0], 1.8 * s, 1.7 * s);
          ctx.save(); ctx.translate(fx.yx, gy); ctx.rotate(fx.yx / (8 * s)); disc(ctx, 0, 0, 8.4 * s, W[0], 2 * s); ctx.strokeStyle = '#a83c33'; ctx.lineWidth = 1.3 * s; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 7.6 * s, (2 + i * 2) * s, i * 1.1, 0, Math.PI); ctx.stroke(); } ctx.restore();
        },
        head(ctx, s, pup) {
          const t = T(pup);
          // yarn hair first, then the sock's head in rows, and a felt mouth
          for (let i = 0; i < 9; i++) { const a = 1.0 + i * 0.27, w = sin(t * 3 + i) * 2; wire(ctx, [cos(a) * 9 * s, sin(a) * 9 * s, cos(a) * 16 * s + w * s, sin(a) * 17 * s, (cos(a) * 19 - 3) * s + w * 1.6 * s, (sin(a) * 19 - 3) * s], W[i % 2 ? 2 : 3], 2.4 * s, 1.7 * s); }
          ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 12.4 * s, 0, TAU); fillInk(ctx, W[0], 3 * s); ctx.clip(); ctx.translate(0, 13 * s); ctx.rotate(-Math.PI / 2); knit(ctx, 26 * s, s, 4 * s, 0); ctx.translate(0, 8 * s); knit(ctx, 26 * s, s, 4 * s, 0); ctx.translate(0, -16 * s); knit(ctx, 26 * s, s, 4 * s, 0); ctx.restore();
          ctx.beginPath(); ctx.moveTo(-1 * s, -4.4 * s); ctx.quadraticCurveTo(7 * s, -2.6 * s, 13 * s, -4 * s); ctx.quadraticCurveTo(10 * s, -12 * s, -1 * s, -4.4 * s); ctx.closePath(); fillInk(ctx, '#3a1520', 1.4 * s); oval(ctx, 7 * s, -7 * s, 3 * s, 1.5 * s, -0.1, '#ff8a94');
        },
      }),
    };
  };

  // =====================================================================
  // PIPER — GORGON: she stopped charming them and let them move in. A head of living snakes, a cobra's hood spread behind
  // her, and gold scales
  // =====================================================================
  const snake = (ctx, p, w, col, bel, s, tongue) => {
    const n = p.length; const go = () => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < n - 2; i += 2) ctx.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); ctx.lineTo(p[n - 2], p[n - 1]); };
    ctx.lineCap = 'round'; go(); ctx.strokeStyle = INK; ctx.lineWidth = w + 2.6 * s; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.setLineDash([1.6 * s, 3 * s]); ctx.strokeStyle = bel; ctx.lineWidth = w * 0.45; ctx.stroke(); ctx.setLineDash([]);
    const a = Math.atan2(p[n - 1] - p[n - 3], p[n - 2] - p[n - 4]); ctx.save(); ctx.translate(p[n - 2], p[n - 1]); ctx.rotate(a); if (tongue) { line(ctx, [4 * s, 0, 8 * s, 0, 10.4 * s, 1.8 * s], '#e2304a', 1 * s); line(ctx, [8 * s, 0, 10.4 * s, -1.8 * s], '#e2304a', 1 * s); } oval(ctx, 1.6 * s, 0, w * 1.15, w * 0.82, 0, col, 1.4 * s); disc(ctx, 2.6 * s, -w * 0.34, 0.95 * s, '#ffe45c'); disc(ctx, 2.6 * s, w * 0.34, 0.95 * s, '#ffe45c'); ctx.restore();
  };
  D.piper = (def) => ({
    skinName: 'GORGON', fx: ['18,74,60', '232,184,60', '255,246,206'], fxFilter: 'hue-rotate(-60deg) saturate(1.3)',
    style: st(def, { color: '#2c7a63', colorBack: '#1e5848', glowRGB: '232,184,60', width: 5.4 }), colors: { main: '#23705a', light: '#fff0c0', dark: '#123a30' },
    decor: layers(def, {
      keep: ['weapon', 'front'],
      tex: (ctx, l, s, pup, k, i, b) => { ctx.strokeStyle = b ? '#b88c2a' : '#e8b83c'; ctx.lineWidth = 1.1 * s; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(l * (0.16 + j * 0.17), (j % 2 ? -1.2 : 1.2) * s, 1.9 * s, -1.5, 1.5); ctx.stroke(); } if (i) { ctx.fillStyle = '#e8b83c'; ctx.fillRect(l * 0.76, -3 * s, l * 0.09, 6 * s); } },
      back(ctx, pup, J, s) {
        const t = T(pup), f = J.facing || 1;
        inHead(ctx, J, () => { // the hood
          const k = 1 + 0.04 * sin(t * 2.6); ctx.scale(k, 1); ctx.beginPath(); ctx.moveTo(0, 25 * s); ctx.bezierCurveTo(16 * s, 25 * s, 29 * s, 9 * s, 24 * s, -7 * s); ctx.bezierCurveTo(20 * s, -20 * s, 7 * s, -26 * s, 0, -31 * s); ctx.bezierCurveTo(-7 * s, -26 * s, -20 * s, -20 * s, -24 * s, -7 * s); ctx.bezierCurveTo(-29 * s, 9 * s, -16 * s, 25 * s, 0, 25 * s); ctx.closePath(); fillInk(ctx, '#1e5848', 2.4 * s);
          ctx.beginPath(); ctx.moveTo(0, 20 * s); ctx.bezierCurveTo(12 * s, 20 * s, 21 * s, 8 * s, 18 * s, -5 * s); ctx.bezierCurveTo(14 * s, -16 * s, 5 * s, -20 * s, 0, -26 * s); ctx.bezierCurveTo(-5 * s, -20 * s, -14 * s, -16 * s, -18 * s, -5 * s); ctx.bezierCurveTo(-21 * s, 8 * s, -12 * s, 20 * s, 0, 20 * s); ctx.closePath(); ctx.fillStyle = '#e8c56a'; ctx.fill(); ctx.strokeStyle = '#b88c2a'; ctx.lineWidth = 1.5 * s; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-17 * s + i * 1.3 * s, (6 - i * 6.4) * s); ctx.quadraticCurveTo(0, (1 - i * 6.4) * s, 17 * s - i * 1.3 * s, (6 - i * 6.4) * s); ctx.stroke(); }
          for (const x of [-16.5, 16.5]) { oval(ctx, x * s, 6 * s, 3.6 * s, 5 * s, 0, '#1e5848', 1.2 * s); disc(ctx, x * s, 6 * s, 1.7 * s, '#e2304a'); }
        });
        // a long one down her back
        const p = [J.head.x - f * 6 * s, J.head.y]; for (let i = 1; i < 8; i++) p.push(J.head.x - f * (6 + i * 3.6 + sin(t * 3 - i * 0.9) * 4.4) * s, J.head.y + i * 7.4 * s); snake(ctx, p, 4.6 * s, '#3c9a6a', '#d8f0a0', s, sin(t * 3) > 0.3);
      },
      head(ctx, s, pup) {
        const t = T(pup), C = ['#3c9a6a', '#2f7f8c', '#5aa83a'];
        for (let i = 0; i < 6; i++) { const a = 0.75 + i * 0.44, p = [cos(a) * 8 * s, sin(a) * 8 * s]; for (let j = 1; j < 5; j++) { const r = 8 + j * 4.7, q = a + sin(t * 2.6 + i * 1.9 - j * 0.9) * 0.1 * j + (j - 2) * 0.05; p.push(cos(q) * r * s, sin(q) * r * s); } snake(ctx, p, 3.9 * s, C[i % 3], '#e6f4b0', s, sin(t * 4 + i * 2.4) > 0.5); }
        disc(ctx, 0, 0, 10.4 * s, '#8fc49a', 1.4 * s);
        // a stare you shouldn't meet, and a gold band
        glow(ctx, 5.6 * s, 1.4 * s, 10 * s, '255,228,92', 0.55); for (const x of [3, 8.2]) { oval(ctx, x * s, 1.4 * s, 2.3 * s, 1.8 * s, 0, '#ffe45c', 1 * s); ctx.fillStyle = INK; ctx.fillRect((x - 0.35) * s, 0, 0.8 * s, 2.9 * s); } line(ctx, [0.6 * s, 4.6 * s, 5 * s, 3.2 * s], INK, 1.3 * s); line(ctx, [6.8 * s, 3.2 * s, 10 * s, 4.4 * s], INK, 1.3 * s); line(ctx, [4 * s, -5 * s, 8.4 * s, -4.4 * s], '#7a1f34', 1.6 * s); line(ctx, [-3 * s, -1 * s, -5 * s, -3.6 * s], '#5c9a72', 1.2 * s);
        ctx.beginPath(); ctx.arc(0, 0, 10 * s, 0.5, 2.5); ctx.strokeStyle = INK; ctx.lineWidth = 4.2 * s; ctx.stroke(); ctx.strokeStyle = '#f0c64e'; ctx.lineWidth = 2.5 * s; ctx.stroke(); disc(ctx, 6.6 * s, 7.6 * s, 2 * s, '#e2304a', 1 * s);
      },
    }),
  });

  // =====================================================================
  // DOODLE — ROUGH CUT: her before the ink went on. Blue pencil on white paper, the construction circles still showing, the
  // line redrawn every few frames, and the last two drawings showing through from underneath
  // =====================================================================
  D.doodle = (def) => {
    const BL = '#2f62c9', LB = '#8fb4f2', RD = '#e8604f', o = def.decor || {}, F = 'sepia(1) saturate(5) hue-rotate(185deg) brightness(1.35)';
    const KS = ['head', 'neck', 'sh', 'hip', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB'];
    const CH = [['neck', 'hip'], ['sh', 'eB', 'hB'], ['hip', 'kB', 'fB'], ['hip', 'kF', 'fF'], ['sh', 'eF', 'hF']];
    const pencil = (ctx, P, col, w, sd, s) => { for (let k = 0; k < 2; k++) for (const c of CH) { const p = []; c.forEach((n, i) => p.push(P[n].x + (rnd(sd + k * 31 + i * 7) - 0.5) * 2.6 * s, P[n].y + (rnd(sd + k * 17 + i * 11 + 3) - 0.5) * 2.6 * s)); line(ctx, p, col, w); } ctx.beginPath(); ctx.arc(P.head.x + (rnd(sd) - 0.5) * 2 * s, P.head.y, 10.5 * s, 0, TAU); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
    const draw = (ctx, pup, J, alpha) => {
      const s = J.s, t = T(pup), fr = Math.floor(t * 9), fx = pup.fx, L = fx.onion || (fx.onion = []); ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
      if (fx.onF !== fr) { fx.onF = fr; const q = {}; for (const k of KS) q[k] = { x: J[k].x, y: J[k].y }; L.unshift(q); if (L.length > 4) L.pop(); }
      // the drawings under this one
      if (L[3]) { ctx.globalAlpha = alpha * 0.5; pencil(ctx, L[3], RD, 1.3 * s, 5, s); } if (L[1]) { ctx.globalAlpha = alpha * 0.6; pencil(ctx, L[1], '#4fb56a', 1.3 * s, 9, s); } ctx.globalAlpha = alpha;
      const limb = (c, sd, sh) => { const p = []; c.forEach((n) => p.push(J[n].x, J[n].y)); line(ctx, p, BL, 10.4 * s); line(ctx, p, sh ? '#e3ebfa' : '#ffffff', 7.4 * s); for (let i = 0; i + 3 < p.length; i += 2) along(ctx, { x: p[i], y: p[i + 1] }, { x: p[i + 2], y: p[i + 3] }, J, (l) => { ctx.strokeStyle = BL; ctx.lineWidth = 0.9 * s; ctx.beginPath(); for (const d of [-1, 1]) { ctx.moveTo((rnd(fr + sd) - 0.7) * 3 * s, (d * 4.6 + rnd(fr + sd + d) - 0.5) * s); ctx.lineTo(l + rnd(fr + sd + 2) * 4 * s, (d * 4.6 + rnd(fr + sd + d + 4) - 0.5) * s); } if (sh) for (let x = 3 * s; x < l; x += 4 * s) { ctx.moveTo(x, 3 * s); ctx.lineTo(x + 3 * s, -3 * s); } ctx.stroke(); ctx.setLineDash([2.4 * s, 2.4 * s]); line(ctx, [0, 0, l, 0], LB, 0.9 * s); ctx.setLineDash([]); }); for (const n of c.slice(1)) { ctx.beginPath(); ctx.arc(J[n].x, J[n].y, 4.2 * s, 0, TAU); ctx.strokeStyle = RD; ctx.lineWidth = 0.9 * s; ctx.stroke(); } };
      const own = (k) => { if (!o[k]) return; recolour(ctx, F, () => o[k](ctx, pup, J, alpha)); ctx.globalAlpha = alpha; };
      limb(CH[1], 1, true); limb(CH[2], 2, true); own('mid'); limb(CH[3], 3); limb(CH[0], 4);
      inHead(ctx, J, () => {
        disc(ctx, 0, 0, 12 * s, BL); disc(ctx, 0, 0, 10.6 * s, '#ffffff'); ctx.strokeStyle = BL; ctx.lineWidth = 0.9 * s; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse((rnd(fr + k) - 0.5) * 2 * s, (rnd(fr + k + 5) - 0.5) * 2 * s, (12 + rnd(fr + k * 3)) * s, 11.6 * s, k, 0, TAU); ctx.stroke(); }
        ctx.strokeStyle = RD; ctx.lineWidth = 0.9 * s; ctx.beginPath(); ctx.moveTo(-15 * s, 1 * s); ctx.quadraticCurveTo(0, -1.6 * s, 15 * s, 1 * s); ctx.moveTo(4 * s, -14 * s); ctx.quadraticCurveTo(8 * s, 0, 4 * s, 14 * s); ctx.stroke();
        const m = fx.eye || '', bl = m === 'shut' || (m === '' && (t % 3.4) < 0.1); for (const x of [1.8, 7]) { if (m === 'x') { line(ctx, [(x - 1.8) * s, 1 * s, (x + 1.8) * s, 4.6 * s], BL, 1.5 * s); line(ctx, [(x - 1.8) * s, 4.6 * s, (x + 1.8) * s, 1 * s], BL, 1.5 * s); } else if (bl) line(ctx, [(x - 1.8) * s, 2.6 * s, (x + 1.8) * s, 2.6 * s], BL, 1.5 * s); else { const g = m === 'wide' ? 1.3 : 1; ctx.beginPath(); ctx.ellipse(x * s, 2.8 * s, 1.8 * g * s, 3.4 * g * s, 0, 0, TAU); ctx.strokeStyle = BL; ctx.lineWidth = 1.3 * s; ctx.stroke(); disc(ctx, (x + 0.5) * s, 2.2 * s, 1.1 * g * s, BL); } }
        ctx.beginPath(); if (fx.mouth === 'o') ctx.ellipse(5.4 * s, -5.2 * s, 1.8 * s, 2.3 * s, 0, 0, TAU); else ctx.arc(5 * s, -2 * s, 4.6 * s, Math.PI + 0.3, TAU - 0.2); ctx.strokeStyle = BL; ctx.lineWidth = 1.4 * s; ctx.stroke(); disc(ctx, 11 * s, -0.4 * s, 2 * s, '#ffffff'); ctx.stroke();
        for (let k = 0; k < 2; k++) { const q = (rnd(fr + k * 9) - 0.5) * 1.6; ctx.beginPath(); ctx.moveTo(1 * s, 11 * s); ctx.bezierCurveTo(-1 * s, (19 + q) * s, (9 + q) * s, 21 * s, 8 * s, 15.4 * s); ctx.strokeStyle = BL; ctx.lineWidth = 1.2 * s; ctx.stroke(); }
      });
      own('weapon'); limb(CH[4], 6); own('front');
      // the frame number, pencilled in beside her
      ctx.save(); ctx.translate(J.head.x - (J.facing || 1) * 30 * s, J.head.y - 14 * s); ctx.rotate(-0.12); ctx.font = '700 ' + 9 * s + 'px Rajdhani, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = RD; ctx.fillText('#' + (fr % 240), 0, 3 * s); ctx.beginPath(); ctx.ellipse(0, 0, 13 * s, 7 * s, 0, 0, TAU); ctx.strokeStyle = RD; ctx.lineWidth = 1 * s; ctx.stroke(); ctx.restore();
      if (pup.flash > 0) SL.drawSil(ctx, J, '#ffffff', 8, alpha, false); ctx.restore();
    };
    return { skinName: 'ROUGH CUT', fx: ['32,66,150', '88,140,236', '236,244,255'], fxFilter: F, style: st(def, { color: '#ffffff', colorBack: '#e3ebfa', glowRGB: '88,140,236', bodyless: true, width: 8.4 }), colors: { main: '#2f62c9', light: '#eaf1ff', dark: '#1b2f5e' }, decor: { front: draw } };
  };

  // =====================================================================
  // TETRA — ELEMENTAL: she stopped borrowing. An arm that is fire, an arm that is ice, a leg of lightning and a leg of rock,
  // and a crown with a piece of each
  // =====================================================================
  D.tetra = (def) => ({
    skinName: 'ELEMENTAL', fxFilter: null,
    // the same four, a good deal hotter, colder, brighter and older
    TT: {
      line: '#1d1830', paper: '#f2eeff', paperD: '#cfc8de', rgb: '239,234,248', rock: ['#4a3c30', '#93806a', '#cbb595'], moss: '#7ecb3f',
      fire: ['#e2421e', '#ff9a2a', '#fff3a8', '255,154,42'], ice: ['#3f8fe0', '#8fd6ff', '#f2fcff', '143,214,255'], volt: ['#5b4bb0', '#ffdf3c', '#ffffff', '255,223,60'], earth: ['#5a4632', '#7ecb3f', '#d3f59a', '126,203,63'],
    },
    style: Object.assign({}, def.style, { color: '#efeaf8', colorBack: '#cfc8de', parts: { armF: '#ffb02e', armB: '#bfe9ff', legF: '#2b2440', legB: '#6a5a48', torso: '#efeaf8', head: '#efeaf8' }, width: 6.4 }), colors: { main: '#5b4bb0', light: '#f2eeff', dark: '#24202e' },
    decor: layers(def, {
      keep: ['back', 'hair', 'front'], hairOver: true,
      tex(ctx, l, s, pup, k, i) {
        const t = T(pup);
        if (k === 'armF') { for (let j = 0; j < 5; j++) { const x = l * (0.1 + j * 0.2), q = t * 11 + j * 1.9 + i * 3; flame(ctx, x, 2 * s, 1.9 + 0.25 * sin(q), (11 + 4 * sin(q * 1.3)) * s, 3.4 * s, '#e2421e', sin(q) * 2 * s); flame(ctx, x, -2 * s, -2 + 0.25 * sin(q), (8 + 3 * cos(q)) * s, 3 * s, '#ff7a1c', cos(q) * 2 * s); } ctx.strokeStyle = '#fff3a8'; ctx.lineWidth = 2.6 * s; line(ctx, [0, 0, l, 0], '#fff3a8', 2.6 * s); }
        else if (k === 'armB') { for (let j = 0; j < 4; j++) { const x = l * (0.1 + j * 0.25), d = j % 2 ? 1 : -1; shape(ctx, [x - 2.6 * s, d * 2 * s, x + 2.6 * s, d * 2 * s, x + 3.6 * s, d * (9 + (j % 3) * 2) * s], '#7cc8f6', 1.4 * s); } line(ctx, [l * 0.1, -1 * s, l * 0.8, -1 * s], '#ffffff', 1.6 * s); }
        else if (k === 'legF') { const b = Math.floor(t * 14), p = []; for (let j = 0; j <= 6; j++) p.push(l * j / 6, j % 6 ? (rnd(b + j + i * 5) - 0.5) * 9 * s : 0); line(ctx, p, '#f2c21b', 3 * s); line(ctx, p, '#fffbd0', 1.3 * s); }
        else for (let j = 0; j < 3; j++) { const x = l * (0.18 + j * 0.31), r = (6 - (j % 2)) * s; ctx.save(); ctx.translate(x, 0); ctx.rotate(j + i); shape(ctx, [-r, -r * 0.5, -r * 0.2, -r, r * 0.9, -r * 0.6, r, r * 0.5, 0, r, -r * 0.8, r * 0.6], j % 2 ? '#7d6c57' : '#93806a', 1.6 * s); ctx.fillStyle = '#6fae3f'; poly(ctx, [-r, -r * 0.5, -r * 0.2, -r, r * 0.9, -r * 0.6, 0, -r * 0.25]); ctx.fill(); ctx.restore(); }
      },
      torso(ctx, l, s, pup) { const t = T(pup), C = ['#f26a1b', '#2d8ee6', '#f2c21b', '#4f8a2e']; for (let i = 0; i < 4; i++) { const x = l * (0.2 + i * 0.2), r = 4.4 * s; shape(ctx, [x - r, 0, x, -r, x + r, 0, x, r], C[i], 1.3 * s); ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.35 * sin(t * 4 - i)) + ')'; poly(ctx, [x - r, 0, x, -r, x, 0]); ctx.fill(); } },
      head(ctx, s, pup) {
        // the crown: a rock, an icicle, a flame and a bolt
        const t = T(pup), b = (i) => (1.4 * sin(t * 2.4 + i)) * s;
        ctx.save(); ctx.translate(-11 * s, 12 * s + b(0)); ctx.rotate(0.5); shape(ctx, [-5 * s, -3 * s, -3 * s, 5 * s, 3 * s, 7 * s, 5 * s, 0, 1 * s, -5 * s], '#93806a', 1.6 * s); ctx.fillStyle = '#6fae3f'; poly(ctx, [-3.6 * s, 3 * s, -3 * s, 5 * s, 3 * s, 7 * s, 4 * s, 3 * s]); ctx.fill(); ctx.restore();
        shape(ctx, [-6 * s, 13 * s + b(1), -1 * s, 13 * s + b(1), -4.4 * s, 29 * s + b(1)], '#9adcff', 1.6 * s); line(ctx, [-4.4 * s, 15 * s + b(1), -4.4 * s, 23 * s + b(1)], '#ffffff', 1.2 * s);
        for (const [w, L, c] of [[4.6, 19, '#e2421e'], [3.2, 14, '#ff9a2a'], [1.8, 8, '#fff3a8']]) flame(ctx, 4 * s, 12 * s + b(2), Math.PI / 2 - 0.1, (L + 2 * sin(t * 12)) * s, w * s, c, sin(t * 9) * 2 * s);
        shape(ctx, [11 * s, 10 * s + b(3), 13 * s, 17 * s + b(3), 10 * s, 17 * s + b(3), 16 * s, 27 * s + b(3), 15.4 * s, 19.6 * s + b(3), 18.4 * s, 19.6 * s + b(3)], '#ffdf3c', 1.5 * s);
      },
    }),
  });

  // =====================================================================
  // ENTROPY — STRANGE ATTRACTOR: the first shape he ever had, wound up tighter. An ink-black stickman with a cracked white shell
  // for a head, a spiral turning inside it, and great pink, green and blue loops pouring out of it and falling back in
  // =====================================================================
  D.entropy = (def) => {
    const PINK = '#ff3d9a', GREEN = '#35ec7c', BLUE = '#3a9dff', C3 = [PINK, GREEN, BLUE], PALE = ['#ffc4e0', '#c6ffda', '#c4e2ff'];
    // the rings: which side (1 behind him, -1 in front), how big, colour. Each one passes through the middle of his head
    const LOOPS = [[1, 40, 0], [-1, 32, 2], [1, 28, 1], [-1, 21.5, 0], [1, 17.5, 2], [-1, 13, 1]];
    /** a point on ring i: it leaves the middle of his head at u = 0 and is back there at u = 1. They turn, tip and wobble, each a little behind the last */
    const at = (i, u, t, f, s, off) => {
      const [d, R0] = LOOPS[i], R = R0 * (1 + 0.05 * sin(t * 2.3 + i * 1.7)) * s, a = u * TAU, wob = 1 + 0.018 * sin(a * 3 + t * 3 + i * 2);
      const x = (1 - cos(a)) * R * (0.86 + 0.14 * cos(t * 0.9 + i * 0.5)) * wob, y = sin(a) * R * wob, q = 0.42 + sin(t * 0.7 + (d > 0 ? 0 : 1.6)) * 0.2 + sin(t * 1.5 + i * 0.8) * 0.1 + off;
      return [-f * d * (x * cos(q) + y * sin(q)), -x * sin(q) + y * cos(q)];
    };
    const trace = (ctx, i, t, f, s, off, u0, u1, n) => { ctx.beginPath(); for (let k = 0; k <= n; k++) { const q = at(i, u0 + (u1 - u0) * k / n, t, f, s, off); if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); } };
    return {
      skinName: 'STRANGE ATTRACTOR', elementRGB: '255,61,154', trailRGB: '255,61,154', ghostColor: 'rgb(255,61,154)',
      style: st(def, { bodyless: false, sil: null, color: '#121018', colorBack: '#1f1b29', glowRGB: '255,61,154', rim: '#6d6192', rimW: 1.1, width: 7 }), colors: { main: '#e0267e', light: '#e6fff0', dark: '#121018' },
      decor: layers(def, {
        keep: [],
        back(ctx, pup, J, s, alpha) {
          const t = T(pup), f = J.facing || 1, fast = pup.fx && pup.fx.unravel, w = pup.style.width + 1, still = pup.flash > 0;
          // pink one side of him, blue the other: he never quite lines up with himself
          const jit = (sin(t * 37) > 0.85 || fast ? 4 : 2) * s;
          for (const [c, d] of [[PINK, -jit], [BLUE, jit]]) { ctx.save(); ctx.translate(d, 0); SL.drawSil(ctx, J, c, w, alpha * 0.8, false); ctx.restore(); }
          ctx.globalAlpha = alpha; if (still) return;
          ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.lineCap = ctx.lineJoin = 'round';
          LOOPS.forEach((L, i) => {
            const c = C3[L[2]];
            // its twin, started a hair apart
            trace(ctx, i, t - 0.22, f, s, 0.13, 0, 1, 34); ctx.globalAlpha = alpha * 0.5; ctx.strokeStyle = c; ctx.lineWidth = 1.5 * s; ctx.stroke(); ctx.globalAlpha = alpha;
            trace(ctx, i, t, f, s, 0, 0, 1, 40); ctx.strokeStyle = INK; ctx.lineWidth = 5.2 * s; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 3.1 * s; ctx.stroke();
            // and something bright running round it
            const u = (t * (fast ? 1.1 : 0.55) + i * 0.37) % 1, u0 = Math.max(0, u - 0.24); trace(ctx, i, t, f, s, 0, u0, u, 10); ctx.strokeStyle = PALE[L[2]]; ctx.lineWidth = 2.2 * s; ctx.stroke();
            const q = at(i, u, t, f, s, 0); disc(ctx, q[0], q[1], 3.3 * s, '#ffffff', 1.4 * s);
          });
          ctx.restore();
        },
        // the same three colours wound through the rest of him
        tex(ctx, l, s, pup, k, i, b) {
          if (k === 'armF' && pup.fx.arm && pup.fx.arm.armF && pup.fx.arm.armF.hide) return;
          const t = T(pup), n = (k.charCodeAt(0) + (b ? 1 : 0)) % 3; ctx.save(); if (b) ctx.globalAlpha *= 0.6;
          for (let q = 0; q < 2; q++) { const p = []; for (let j = 0; j <= 10; j++) { const u = j / 10, e = i ? 1 - u : 1; p.push(l * (0.04 + u * 0.86), sin((u + i) * 5 - t * 3 + q * Math.PI) * 2.4 * e * s); } line(ctx, p, C3[(n + q) % 3], 1.4 * s); } ctx.restore();
        },
        torso(ctx, l, s, pup) { const t = T(pup); C3.forEach((c, i) => { const p = []; for (let j = 0; j <= 14; j++) { const u = j / 14; p.push(l * (0.06 + u * 0.86), sin(u * 7 - t * 3 + i * TAU / 3) * 2.7 * s); } line(ctx, p, c, 1.4 * s); }); },
        head(ctx, s, pup) {
          if (pup.flash > 0) return; const t = T(pup), R = 13.4 * s;
          disc(ctx, 0, 0, R, '#0b0a10'); ctx.lineCap = 'round';
          // the spiral
          for (let a = 0; a < 3; a++) { ctx.beginPath(); for (let j = 0; j <= 20; j++) { const u = j / 20, q = -t * 4 + a * TAU / 3 + u * 4.6, r = u * 9.6 * s; if (j) ctx.lineTo(cos(q) * r, sin(q) * r); else ctx.moveTo(0, 0); } ctx.strokeStyle = C3[a]; ctx.lineWidth = 2.5 * s; ctx.stroke(); }
          // the shell: five uneven plates that won't stay put
          ctx.lineCap = 'butt'; let a = 0.35 + sin(t * 0.7) * 0.12;
          [1.5, 0.95, 1.35, 0.8, 1.68].forEach((w, i) => { const out = Math.max(0, sin(t * 1.7 + i * 2.4)) * 1.7 * s, m = a + w / 2, x = cos(m) * out, y = sin(m) * out; for (const [c, lw, g] of [[INK, 5.4, 0.05], ['#f7f4ee', 3.2, 0.13]]) { ctx.beginPath(); ctx.arc(x, y, 12 * s, a + g, a + w - g); ctx.strokeStyle = c; ctx.lineWidth = lw * s; ctx.stroke(); } a += w; });
          // two eyes that can't settle
          const j = Math.floor(t * 3.3), ex = 4.4 + (j % 3) * 0.7, ey = 1 + ((j * 7) % 3) * 0.6;
          disc(ctx, ex * s, ey * s, 2.5 * s, '#ffffff', 1.2 * s); disc(ctx, (ex - 6) * s, (ey + (j % 2 ? 1 : -0.8)) * s, 1.8 * s, '#ffffff', 1.1 * s);
        },
        // now and then a slice of him slips sideways
        over(ctx, pup, J, s, alpha) {
          const t = T(pup); if (pup.flash > 0 || (sin(t * 13.1) + sin(t * 7.7) < 1.6 && !(pup.fx && pup.fx.unravel))) return;
          const n = Math.floor(t * 11), y = J.head.y + (n * 37 % 90) * s, d = (n % 2 ? 1 : -1) * (6 + n % 3 * 3) * s;
          ctx.beginPath(); ctx.rect(J.hip.x - 120 * s, y, 240 * s, (5 + n % 3 * 3) * s); ctx.clip(); ctx.translate(d, 0); SL.drawSil(ctx, J, INK, pup.style.width + 2.6, alpha, false); SL.drawSil(ctx, J, C3[n % 3], pup.style.width, alpha, false);
        },
      }),
    };
  };

  // =====================================================================
  // CHEF — GINGERBREAD: he is what he bakes. Iced biscuit with gumdrop buttons, a whipped-cream hat, a candy cane on his
  // back, and somebody's already had a bite
  // =====================================================================
  D.chef = (def) => ({
    skinName: 'GINGERBREAD', fxFilter: null, fx: ['110,50,24', '255,110,150', '255,244,230'],
    style: st(def, { color: '#b8692f', colorBack: '#92501f', glowRGB: '255,170,190', width: 9 }), colors: { main: '#a4562a', light: '#fff0e2', dark: '#4a2412' },
    decor: layers(def, {
      keep: ['mid', 'front'],
      tex(ctx, l, s, pup, k, i, b) { if (!i) return; const p = []; for (let j = 0; j <= 6; j++) p.push(l * (0.6 + (j % 2 ? 0.12 : 0)), (-3.9 + j * 1.3) * s); line(ctx, p, b ? '#e2d5c4' : '#ffffff', 1.7 * s); const q = p.map((v, j) => (j % 2 ? v : v + l * 0.24)); line(ctx, q, b ? '#e2d5c4' : '#ffffff', 1.7 * s); },
      back(ctx, pup, J, s) {
        const f = J.facing || 1; ctx.save(); ctx.translate((J.neck.x + J.hip.x) / 2, (J.neck.y + J.hip.y) / 2); ctx.scale(f, 1); ctx.rotate(-0.55); ctx.lineCap = 'round'; const go = () => { ctx.beginPath(); ctx.moveTo(0, 28 * s); ctx.lineTo(0, -28 * s); ctx.arc(-8 * s, -28 * s, 8 * s, 0, -Math.PI, true); };
        go(); ctx.strokeStyle = INK; ctx.lineWidth = 9 * s; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6 * s; ctx.stroke(); ctx.lineCap = 'butt'; ctx.setLineDash([5 * s, 5 * s]); ctx.strokeStyle = '#e2304a'; ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      },
      torso(ctx, l, s) { ['#e2304a', '#3fae5a', '#f2b632'].forEach((c, i) => { const x = l * (0.3 + i * 0.23); ctx.beginPath(); ctx.arc(x, 0, 3.5 * s, 0, TAU); fillInk(ctx, c, 1.3 * s); disc(ctx, x - 1 * s, -1 * s, 1 * s, 'rgba(255,255,255,0.85)'); }); shape(ctx, [0, -5 * s, 4 * s, -9 * s, 5 * s, 0, 4 * s, 9 * s, 0, 5 * s], '#ff6f9c', 1.4 * s); },
      head(ctx, s, pup) {
        const t = T(pup);
        // the biscuit, less one bite
        ctx.beginPath(); ctx.arc(0, 0, 12.6 * s, -2.75, 2.35); ctx.lineTo(-7 * s, 6 * s); ctx.arc(-11 * s, 3 * s, 4 * s, 0.9, -0.5, true); ctx.arc(-11 * s, -2 * s, 3.4 * s, 0.6, -0.9, true); ctx.closePath(); disc(ctx, 0, 0, 0, 'transparent');
        ctx.beginPath(); ctx.arc(0, 0, 12.6 * s, 0, TAU); fillInk(ctx, '#c47636', 2.2 * s); ctx.beginPath(); ctx.arc(0, 0, 10 * s, 0.2, TAU + 0.2); ctx.setLineDash([3 * s, 3 * s]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5 * s; ctx.stroke(); ctx.setLineDash([]);
        for (const [x, y, r] of [[-12, -4, 4], [-13, 1.6, 3.4], [-10.6, -8.6, 3]]) disc(ctx, x * s, y * s, r * s, '#7a4320', 1.4 * s); for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; ctx.fillStyle = '#92501f'; ctx.fillRect((-14 - u * 5 - i) * s, (-4 - u * 26) * s, 2.2 * s, 2.2 * s); }
        disc(ctx, 3 * s, 2.6 * s, 2.1 * s, '#ffffff'); disc(ctx, 9 * s, 2.6 * s, 1.9 * s, '#ffffff'); disc(ctx, 3.6 * s, 2.6 * s, 1 * s, INK); disc(ctx, 9.5 * s, 2.6 * s, 0.9 * s, INK); disc(ctx, 0.4 * s, -2.4 * s, 1.9 * s, '#ff8fae');
        ctx.beginPath(); ctx.moveTo(1.6 * s, -4 * s); ctx.quadraticCurveTo(4 * s, -1.6 * s, 6 * s, -3.6 * s); ctx.quadraticCurveTo(8 * s, -1.6 * s, 10.6 * s, -4 * s); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * s; ctx.lineCap = 'round'; ctx.stroke();
        // whipped cream, piped up into a chef's hat
        for (const [y, r] of [[11, 12], [17.5, 10], [23.5, 7.4], [29, 4.4]]) { ctx.beginPath(); ctx.ellipse(0, y * s, r * s, 4.8 * s, 0.14, 0, TAU); fillInk(ctx, '#fffaf2', 2 * s); ctx.beginPath(); ctx.ellipse(-r * 0.2 * s, (y - 1.4) * s, r * 0.7 * s, 2 * s, 0.14, Math.PI, TAU); ctx.strokeStyle = '#e8d8cc'; ctx.lineWidth = 1.3 * s; ctx.stroke(); }
        for (let i = 0; i < 7; i++) { ctx.save(); ctx.translate((rnd(i) - 0.5) * 18 * s * (1 - i * 0.08), (11 + i * 2.6) * s); ctx.rotate(i * 2); ctx.fillStyle = ['#ff5fa2', '#5fc9ff', '#ffd23f', '#7ee07e'][i % 4]; ctx.fillRect(-2 * s, -0.8 * s, 4 * s, 1.6 * s); ctx.restore(); }
        line(ctx, [0, 36 * s, 3 * s, 42 * s, 7 * s, 43 * s], '#3d6a24', 1.5 * s); disc(ctx, 0, 34 * s, 4.2 * s, '#d81b3c', 1.6 * s); disc(ctx, -1.3 * s, 35.4 * s, 1.2 * s, '#ffffff');
        // his stars, on the band
        const n = pup.fx.stars || 0; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 5.6 * s; star(ctx, x, 9 * s, 3.8 * s, INK, Math.PI); star(ctx, x, 9 * s, 2.6 * s, '#ffd24a', Math.PI); }
      },
    }),
  });

  // =====================================================================
  // PUTTY — CLAY CREATURE: somebody left her out and let the kids finish her. One enormous eye, horns, a crooked set of
  // teeth, spots, and plates down the back
  // =====================================================================
  D.putty = (def) => {
    const base = def.decor || {}, GR = '#8ed13f', busy = (pup) => (pup.fx.ball || 0) > 0.5 || Math.abs(pup.fx.sq || 0) > 0.55;
    const clayLump = (ctx, x, y, r, col, s) => { disc(ctx, x, y, r, col, 1.8 * s); ctx.beginPath(); ctx.arc(x - r * 0.25, y + r * 0.25, r * 0.5, 1.2, 2.8); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2 * s; ctx.stroke(); };
    return {
      skinName: 'CLAY CREATURE', fx: ['50,100,30', '255,120,180', '240,255,200'],
      style: Object.assign({}, def.style, { color: GR, colorBack: '#69a82a', glowRGB: '142,209,63', clay: { torso: [GR, '#b8e86a', '#6fb032'], arm: [GR, '#6fb032', '#b8e86a'], leg: ['#7a4fd0', '#9b74ea', '#5f38b0'], skin: [GR, '#b8e86a', '#6fb032'], hair: ['#7a4fd0', '#9b74ea', '#5f38b0'], shoe: ['#ff8fc0', '#ffc0da', '#e86aa0'], tie: ['#ff8fc0', '#ffc0da'] } }),
      colors: { main: '#5f9a24', light: '#f2ffd8', dark: '#274a12' },
      decor: Object.assign({}, base, {
        back(ctx, pup, J, alpha) {
          if (busy(pup)) return; const s = J.s, t = T(pup), f = J.facing || 1; ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
          along(ctx, J.neck, J.hip, J, (l) => { for (let i = 0; i < 4; i++) { const x = l * (0.02 + i * 0.3); ctx.beginPath(); ctx.moveTo(x - 6 * s, 7 * s); ctx.quadraticCurveTo(x - 3 * s, 21 * s, x + 2 * s, 22 * s); ctx.quadraticCurveTo(x + 7 * s, 18 * s, x + 7 * s, 7 * s); ctx.closePath(); fillInk(ctx, i % 2 ? '#ff8fc0' : '#ffb347', 1.9 * s); } });
          const p = []; for (let i = 0; i < 6; i++) p.push(J.hip.x - f * (8 + i * 6) * s, J.hip.y + (-2 + i * 3 - i * i * 0.7 + sin(t * 4 - i) * i * 0.8) * s); for (let i = 0; i < 5; i++) wire(ctx, p.slice(i * 2, i * 2 + 4), GR, (10 - i * 1.6) * s, 3.4 * s); for (let i = 0; i < 5; i++) line(ctx, p.slice(i * 2, i * 2 + 4), GR, (10 - i * 1.6) * s); clayLump(ctx, p[10], p[11], 5.4 * s, '#ff8fc0', s); ctx.restore();
        },
        weapon(ctx, pup, J, alpha) {
          if (busy(pup)) return; ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round'; const t = T(pup), fr = Math.floor(t * 8);
          inHead(ctx, J, (s) => {
            ctx.translate((rnd(fr) - 0.5) * 0.8 * s, 2.5 * s);
            for (const [x, a] of [[-7, 0.42], [6, -0.32]]) { ctx.save(); ctx.translate(x * s, 11 * s); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-4.4 * s, 0); ctx.quadraticCurveTo(-4 * s, 10 * s, 1 * s, 17 * s); ctx.quadraticCurveTo(5 * s, 9 * s, 4.4 * s, 0); ctx.closePath(); fillInk(ctx, '#ffb347', 1.9 * s); for (const y of [4, 8.4]) line(ctx, [-3 * s, y * s, 3 * s, (y + 1) * s], '#d97f22', 1.6 * s); ctx.restore(); }
            const R = 16 * s; ctx.beginPath(); for (let i = 0; i < 18; i++) { const q = i / 18 * TAU, r = R * (1 + (rnd(i + fr * 3) - 0.5) * 0.05); ctx.lineTo(cos(q) * r, sin(q) * r * 0.95); } ctx.closePath(); fillInk(ctx, GR, 2.2 * s); ctx.beginPath(); ctx.arc(-3 * s, 3 * s, 11 * s, 1.7, 3); ctx.strokeStyle = '#c6f07e'; ctx.lineWidth = 2.8 * s; ctx.stroke();
            for (const [x, y, r] of [[-10, -5, 2.8], [-11.6, 2, 2], [-6, -11, 2.2]]) disc(ctx, x * s, y * s, r * s, '#7a4fd0');
            // the eye
            const bl = (t % 3) < 0.14, lx = sin(t * 1.3) * 1.6; clayLump(ctx, 4.4 * s, 3.6 * s, 8.8 * s, '#ffffff', s); if (bl) { disc(ctx, 4.4 * s, 3.6 * s, 8.8 * s, '#6fb032', 1.8 * s); line(ctx, [-3 * s, 2 * s, 4.4 * s, 0, 12 * s, 2 * s], INK, 1.7 * s); } else { disc(ctx, (6.6 + lx) * s, 3.4 * s, 4.8 * s, '#ff8fc0', 1.2 * s); disc(ctx, (7.2 + lx) * s, 3.4 * s, 2.5 * s, INK); disc(ctx, (6 + lx) * s, 5.2 * s, 1.4 * s, '#ffffff'); }
            ctx.beginPath(); ctx.moveTo(-4 * s, -6 * s); ctx.quadraticCurveTo(5 * s, -10.4 * s, 14 * s, -5.4 * s); ctx.quadraticCurveTo(6 * s, -15.6 * s, -4 * s, -6 * s); ctx.closePath(); fillInk(ctx, '#4a1838', 1.6 * s); for (const [x, y, h] of [[-1, -8.4, 4.4], [3.6, -9.8, 6], [8.6, -9, 4]]) shape(ctx, [(x - 1.8) * s, (y - 2) * s, (x + 1.9) * s, (y - 2.2) * s, x * s, (y + h) * s], '#fffbe8', 1.2 * s);
          }); ctx.restore();
        },
      }),
    };
  };

  // =====================================================================
  // ENGINEER — CLOCKWORK: he built the next one himself. A brass automaton with a pressure gauge for a face, a chimney that
  // smokes, gears where his joints were and a key turning in his back
  // =====================================================================
  D.engineer = (def) => {
    const BR = '#c99a3c', BD = '#94691f', CO = '#b0592e';
    return {
      skinName: 'CLOCKWORK', fx: ['90,50,20', '226,160,60', '255,234,180'], fxFilter: 'sepia(0.8) saturate(1.35) hue-rotate(-8deg)',
      style: st(def, { color: BR, colorBack: BD, glowRGB: '255,190,90', width: 6.6 }), colors: { main: '#a5702a', light: '#fdeccb', dark: '#3a2410' },
      decor: layers(def, {
        keep: ['front'],
        tex: (ctx, l, s, pup, k, i, b) => { const t = T(pup), d = b ? '#7a5418' : '#8f6722'; if (i) { ctx.fillStyle = b ? '#7d3d1e' : CO; ctx.fillRect(l * 0.45, -3.3 * s, l * 0.34, 6.6 * s); line(ctx, [l * 0.45, -3 * s, l * 0.45, 3 * s], INK, 1 * s); line(ctx, [l * 0.79, -3 * s, l * 0.79, 3 * s], INK, 1 * s); gear(ctx, 0, 0, 6.4 * s, 8, t * 1.8 * (k[0] === 'a' ? 1 : -1), b ? BD : '#e2b858', s); } else for (const x of [0.35, 0.6]) disc(ctx, l * x, 0, 1.1 * s, d); },
        back(ctx, pup, J, s) {
          const t = T(pup), f = J.facing || 1, x = U.lerp(J.neck.x, J.hip.x, 0.35) - f * 8 * s, y = U.lerp(J.neck.y, J.hip.y, 0.35), w = cos(t * 2.4);
          wire(ctx, [x + f * 6 * s, y, x - f * 7 * s, y], '#d8dce6', 3 * s, 2.4 * s); for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x - f * 11 * s, y + d * 8 * s * w, 5.4 * s, Math.max(1.6, 7.6 * Math.abs(w)) * s, 0, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 5.4 * s; ctx.stroke(); ctx.strokeStyle = '#d8dce6'; ctx.lineWidth = 2.8 * s; ctx.stroke(); }
        },
        torso(ctx, l, s, pup) {
          const t = T(pup); rbox(ctx, l * 0.06, -8.6 * s, l * 0.76, 17.2 * s, 4 * s); fillInk(ctx, BR, 2.2 * s); rbox(ctx, l * 0.16, -6 * s, l * 0.56, 12 * s, 2.6 * s); fillInk(ctx, '#2e2014', 1.5 * s); ctx.save(); rbox(ctx, l * 0.16, -6 * s, l * 0.56, 12 * s, 2.6 * s); ctx.clip(); glow(ctx, l * 0.44, 0, 14 * s, '255,150,50', 0.7); gear(ctx, l * 0.32, -1.4 * s, 6 * s, 9, t * 2.2, '#e2b858', s); gear(ctx, l * 0.58, 2.2 * s, 5 * s, 8, -t * 2.6, CO, s); ctx.restore();
          for (const [x, y] of [[0.1, -7], [0.1, 7], [0.78, -7], [0.78, 7]]) disc(ctx, l * x, y * s, 1 * s, '#fff0b8', 0.7 * s);
        },
        head(ctx, s, pup) {
          const t = T(pup), hot = pup.trailOn ? 1 : 0; pup.fx.gg = U.lerp(pup.fx.gg || 0, hot, 0.12); const n = -0.4 + 2 * (0.25 + 0.1 * sin(t * 3) + 0.65 * pup.fx.gg);
          // the chimney and its smoke
          for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; disc(ctx, (-8 - u * 17) * s, (27 + u * 21) * s, (3 + u * 5) * s, 'rgba(236,232,226,' + 0.85 * (1 - u) + ')'); }
          shape(ctx, [-11.4 * s, 8 * s, -4.6 * s, 10 * s, -4.6 * s, 25 * s, -11.4 * s, 25 * s], CO, 1.9 * s); shape(ctx, [-13 * s, 23 * s, -3 * s, 23 * s, -3 * s, 27 * s, -13 * s, 27 * s], BR, 1.7 * s);
          ctx.beginPath(); ctx.arc(1 * s, 11 * s, 6.4 * s, 0, Math.PI); ctx.closePath(); fillInk(ctx, '#d64a34', 1.7 * s);
          rbox(ctx, -13 * s, -12 * s, 25 * s, 24 * s, 6 * s); fillInk(ctx, BR, 2.3 * s); for (const [x, y] of [[-10, -9], [-10, 9], [-10, 0]]) disc(ctx, x * s, y * s, 1.2 * s, '#fff0b8', 0.8 * s); line(ctx, [-7 * s, -11 * s, -7 * s, 11 * s], BD, 1.4 * s);
          // the gauge
          disc(ctx, 3.4 * s, 0, 10.2 * s, '#e2b858', 1.8 * s); disc(ctx, 3.4 * s, 0, 8 * s, '#fbf5e2', 1.2 * s); ctx.beginPath(); ctx.arc(3.4 * s, 0, 6 * s, -0.55, 0.5); ctx.strokeStyle = '#e2422e'; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'butt'; ctx.stroke(); for (let i = 0; i < 7; i++) { const a = -0.5 + i * 0.7; line(ctx, [(3.4 + cos(a) * 5.4) * s, sin(a) * 5.4 * s, (3.4 + cos(a) * 7) * s, sin(a) * 7 * s], INK, 0.9 * s); }
          const a = 2.7 - n; line(ctx, [3.4 * s, 0, (3.4 + cos(a) * 6) * s, sin(a) * 6 * s], '#c22a1e', 1.7 * s); disc(ctx, 3.4 * s, 0, 1.9 * s, INK); disc(ctx, 0.6 * s, -3 * s, 1.3 * s, INK); disc(ctx, 6.4 * s, -3 * s, 1.3 * s, INK);
        },
      }),
    };
  };

  // =====================================================================
  // BRINGER — WARLORD: lacquered armour, a helmet with a gold crescent wider than he is, a snarling half mask under it, and
  // his banner on his back
  // =====================================================================
  D.bringer = (def) => {
    const LQ = '#a3202e', LD = '#74141f', GD = '#e8b83c', BK = '#1e1b24';
    const plates = (ctx, w, n, h, s, col) => { for (let i = n - 1; i >= 0; i--) { rbox(ctx, i * h, -w - i * 0.6 * s, h * 1.5, (w + i * 0.6 * s) * 2, 1.4 * s); fillInk(ctx, i % 2 ? LD : col || LQ, 1.6 * s); line(ctx, [i * h + h * 1.15, -w * 0.8, i * h + h * 1.15, w * 0.8], GD, 1 * s); } };
    return {
      skinName: 'WARLORD', BR: { c: '#ff6a2a', l: '#ffe2a0', d: '#8f2212', rgb: '255,106,42', lrgb: '255,226,160', face: '#ff6a2a', faceRGB: '255,106,42', faceDot: '#fff0c0', halo: false }, fx: ['90,16,20', '255,106,42', '255,232,170'], fxFilter: null,
      style: st(def, { color: BK, colorBack: '#141219', glowRGB: '255,106,42', rim: '#5a2430', rimW: 1.2 }), colors: { main: LQ, light: '#ffe9c0', dark: '#1e1b24' },
      decor: layers(def, {
        keep: ['front'],
        tex: (ctx, l, s, pup, k, i, b) => { if (!i) return; shape(ctx, [l * 0.16, -4.6 * s, l * 0.82, -4 * s, l * 0.82, 4 * s, l * 0.16, 4.6 * s], b ? LD : LQ, 1.6 * s); for (const x of [0.34, 0.6]) line(ctx, [l * x, -4 * s, l * x, 4 * s], b ? '#a87f22' : GD, 1.1 * s); },
        back(ctx, pup, J, s) {
          // the banner
          const t = T(pup), f = J.facing || 1, x = J.neck.x - f * 8 * s, y = J.neck.y + 16 * s, tx = x - f * 9 * s, ty = y - 88 * s; wire(ctx, [x, y, tx, ty], '#4a3426', 2.4 * s, 2.2 * s); wire(ctx, [tx, ty + 2 * s, tx - f * 22 * s, ty + 2 * s], '#4a3426', 2 * s, 2 * s);
          const P = (u, v) => [U.lerp(tx, x, u * 0.56) - f * (1 + v * 21) * s + sin(t * 4 - u * 3 - v) * 3 * v * s, ty + (3 + u * 50) * s + sin(t * 4 - v * 3) * 2 * v * s], o = []; for (let i = 0; i <= 5; i++) o.push(...P(i / 5, 0)); o.push(...P(0.9, 0.5)); for (let i = 5; i >= 0; i--) o.push(...P(i / 5, 1)); shape(ctx, o, LQ, 2.2 * s);
          const c = P(0.42, 0.5); disc(ctx, c[0], c[1], 8 * s, GD, 1.4 * s); disc(ctx, c[0], c[1] - 2.4 * s, 6 * s, LQ); disc(ctx, c[0], c[1] - 1 * s, 2.4 * s, GD);
        },
        torso(ctx, l, s) { ctx.save(); ctx.translate(l * 0.1, 0); rbox(ctx, 0, -7.6 * s, l * 0.62, 15.2 * s, 3 * s); fillInk(ctx, LQ, 2 * s); for (let i = 1; i < 4; i++) line(ctx, [l * 0.155 * i, -7 * s, l * 0.155 * i, 7 * s], GD, 1.1 * s); disc(ctx, l * 0.3, 0, 3.4 * s, GD, 1.2 * s); ctx.restore(); ctx.save(); ctx.translate(l * 0.74, 0); plates(ctx, 7 * s, 4, 4.6 * s, s); ctx.restore(); wire(ctx, [l * 0.74, -8 * s, l * 0.74, 8 * s], '#f3ead6', 3 * s, 2 * s); },
        head(ctx, s, pup) {
          const t = T(pup), k = pup._lockK || 0;
          // the neck guard, the bowl, the mask
          for (let i = 3; i >= 0; i--) { ctx.beginPath(); ctx.moveTo(2 * s, (4 - i * 3.6) * s); ctx.lineTo((-12 - i * 2.6) * s, (3 - i * 4) * s); ctx.lineTo((-14.4 - i * 2.6) * s, (-2 - i * 4) * s); ctx.lineTo(-1 * s, (-1 - i * 3.4) * s); ctx.closePath(); fillInk(ctx, i % 2 ? LD : LQ, 1.7 * s); }
          disc(ctx, 1 * s, -1 * s, 9.6 * s, '#15131a');
          ctx.beginPath(); ctx.moveTo(-1 * s, -1.4 * s); ctx.lineTo(12.6 * s, -1 * s); ctx.lineTo(14 * s, -4 * s); ctx.lineTo(11 * s, -12 * s); ctx.lineTo(3 * s, -14 * s); ctx.lineTo(-3 * s, -8 * s); ctx.closePath(); fillInk(ctx, '#3a3340', 1.8 * s); ctx.beginPath(); ctx.moveTo(3 * s, -5.6 * s); ctx.quadraticCurveTo(8 * s, -3.4 * s, 13 * s, -5.6 * s); ctx.lineTo(11 * s, -10 * s); ctx.quadraticCurveTo(7 * s, -8 * s, 4 * s, -10 * s); ctx.closePath(); ctx.fillStyle = '#0c0a10'; ctx.fill(); for (let i = 0; i < 4; i++) { shape(ctx, [(4 + i * 2.2) * s, -5 * s, (6 + i * 2.2) * s, -5 * s, (5 + i * 2.2) * s, -7.8 * s], '#fff2d0', 0.7 * s); }
          shape(ctx, [4 * s, -10.4 * s, 5.4 * s, -10 * s, 4 * s, -4.6 * s], GD, 0.9 * s); shape(ctx, [10.6 * s, -10 * s, 11.8 * s, -10 * s, 12.6 * s, -4.6 * s], GD, 0.9 * s);
          glow(ctx, 7 * s, 1.6 * s, (11 + k * 9) * s, '255,106,42', 0.6 + 0.3 * k); for (const [x0, x1, d] of [[2, 6.6, -1], [8.4, 12.4, 1]]) { ctx.fillStyle = k > 0.5 ? '#ffffff' : '#ffb14a'; poly(ctx, [x0 * s, (2 - d) * s, x1 * s, (2 + d) * s, x1 * s, 0, x0 * s, 0]); ctx.fill(); }
          ctx.beginPath(); ctx.moveTo(-13 * s, 3 * s); ctx.quadraticCurveTo(-13 * s, 17 * s, 0, 17 * s); ctx.quadraticCurveTo(12 * s, 16 * s, 12.6 * s, 4 * s); ctx.closePath(); fillInk(ctx, LQ, 2.2 * s); for (const x of [-7, -1, 5]) line(ctx, [x * s, 4.6 * s, x * 0.6 * s, 15.6 * s], LD, 1.4 * s); disc(ctx, 0, 17 * s, 2.6 * s, GD, 1.3 * s); shape(ctx, [-13.6 * s, 2 * s, 15 * s, 3 * s, 20 * s, 1 * s, 15 * s, 6.6 * s, -13.6 * s, 5.6 * s], BK, 1.7 * s);
          // the crescent
          ctx.beginPath(); ctx.moveTo(5 * s, 7 * s); ctx.quadraticCurveTo(26 * s, 12 * s, 25 * s, 38 * s); ctx.quadraticCurveTo(18 * s, 19 * s, 5 * s, 15 * s); ctx.quadraticCurveTo(-9 * s, 18 * s, -17 * s, 36 * s); ctx.quadraticCurveTo(-17 * s, 11 * s, 5 * s, 7 * s); ctx.closePath(); fillInk(ctx, GD, 2 * s); ctx.beginPath(); ctx.moveTo(7 * s, 9.6 * s); ctx.quadraticCurveTo(21 * s, 14 * s, 23.4 * s, 29 * s); ctx.strokeStyle = '#fff0b0'; ctx.lineWidth = 1.5 * s; ctx.stroke(); disc(ctx, 5 * s, 10.6 * s, 3.2 * s, '#e2422e', 1.4 * s);
        },
        arm(ctx, pup, J, s) { along(ctx, J.sh, J.eF, J, () => { ctx.translate(-5 * s, 0); plates(ctx, 7.6 * s, 4, 4.4 * s, s); }); },
      }),
    };
  };

  // =====================================================================
  // BIGSWORD — GRAVEWARDEN: an empty suit of plate that got up again. Blue fire where a head should be, coming out of the
  // visor and the crack in the helm, and a black sword with the same fire along its edge
  // =====================================================================
  D.bigsword = (def) => {
    const PL = '#5d6880', PD = '#3f485c', FR = '90,216,255';
    return {
      skinName: 'GRAVEWARDEN', BS: { iron: '#2b303d', ironD: '#1a1e27', edge: '#8beaff', wrap: '#4a3a5c', cape: '#1a2436', capeL: '#2c3d57', pelt: '#7d8598', plate: PL, glow: FR, hot: '224,250,255' }, fx: ['20,50,90', FR, '226,250,255'], fxFilter: null,
      style: st(def, { color: '#2b3142', colorBack: '#1d212d', glowRGB: FR }), colors: { main: '#3a6f96', light: '#dcf6ff', dark: '#141a26' },
      decor: layers(def, {
        keep: ['back', 'hair', 'weapon', 'front'],
        tex: (ctx, l, s, pup, k, i, b) => { const c = b ? PD : PL; if (k[0] === 'l') { shape(ctx, [l * 0.12, -4.4 * s, l * 0.86, -3.8 * s, l * 0.86, 3.8 * s, l * 0.12, 4.4 * s], c, 1.7 * s); if (i) shape(ctx, [-4 * s, 0, 0, -6.6 * s, 5 * s, -4 * s, 5 * s, 4 * s, 0, 6 * s], b ? '#525c74' : '#8d99b4', 1.6 * s); } else if (i) for (let j = 0; j < 3; j++) shape(ctx, [l * (0.3 + j * 0.2), -4.2 * s, l * (0.48 + j * 0.2), -4.6 * s, l * (0.48 + j * 0.2), 4.6 * s, l * (0.3 + j * 0.2), 4.2 * s], c, 1.4 * s); },
        torso(ctx, l, s, pup) { shape(ctx, [l * 0.02, -7 * s, l * 0.5, -8 * s, l * 0.84, -5 * s, l * 0.84, 5 * s, l * 0.5, 7 * s, l * 0.02, 6.4 * s], PL, 2 * s); const g = 0.6 + 0.3 * sin(T(pup) * 6); ctx.save(); ctx.globalAlpha *= g; line(ctx, [l * 0.14, -4 * s, l * 0.32, 0, l * 0.26, 3 * s, l * 0.56, 1 * s, l * 0.7, -3 * s], '#8beaff', 1.7 * s); ctx.restore(); },
        head(ctx, s, pup) {
          const t = T(pup), fl = (x, y, a, L, w, i) => { const q = sin(t * 10 + i * 1.8); flame(ctx, x * s, y * s, a + q * 0.12, (L + q * 3) * s, w * s, 'rgba(' + FR + ',0.55)', q * 2 * s); flame(ctx, x * s, y * s, a + q * 0.12, (L * 0.62 + q * 2) * s, w * 0.55 * s, '#e0faff', q * s); };
          glow(ctx, 0, 6 * s, 30 * s, FR, 0.5); fl(-3, 10, 1.9, 25, 6, 0); fl(-7, 8, 2.3, 20, 5, 1); fl(1, 11, 1.65, 18, 4.4, 2);
          // the great helm, with a corner of it gone
          ctx.beginPath(); ctx.moveTo(-10.6 * s, -12 * s); ctx.lineTo(-13 * s, 5 * s); ctx.lineTo(-9 * s, 8 * s); ctx.lineTo(-7 * s, 5 * s); ctx.lineTo(-3 * s, 10 * s); ctx.lineTo(0, 7.4 * s); ctx.lineTo(2 * s, 14.6 * s); ctx.quadraticCurveTo(10 * s, 13 * s, 13 * s, 4 * s); ctx.lineTo(15 * s, -2 * s); ctx.lineTo(10 * s, -14 * s); ctx.lineTo(3 * s, -16 * s); ctx.closePath(); fillInk(ctx, PL, 2.4 * s); ctx.beginPath(); ctx.moveTo(-10.6 * s, -12 * s); ctx.lineTo(-13 * s, 5 * s); ctx.lineTo(-9 * s, 8 * s); ctx.lineTo(-7 * s, 5 * s); ctx.lineTo(-5 * s, -13.4 * s); ctx.closePath(); ctx.fillStyle = PD; ctx.fill();
          shape(ctx, [-3 * s, 4.6 * s, 14.4 * s, 2.6 * s, 15 * s, -1.4 * s, -3 * s, -0.6 * s], '#0b0e15', 1.5 * s); for (const [x, i] of [[4, 0], [10.4, 1]]) { glow(ctx, x * s, 1.4 * s, 7 * s, FR, 0.9); oval(ctx, x * s, 1.4 * s, 2.5 * s, 1.3 * s, 0, '#e8fcff'); fl(x + 1, 2.4, 1.9 + i * 0.1, 8, 1.4, i + 4); }
          shape(ctx, [5.6 * s, 14 * s, 8.6 * s, 13 * s, 11.6 * s, -14 * s, 8 * s, -15 * s], '#8d99b4', 1.5 * s); for (let i = 0; i < 3; i++) line(ctx, [0, (-5 - i * 3) * s, 5 * s, (-5.4 - i * 3) * s], INK, 1.5 * s);
          // one horn, and what's left of the other
          ctx.beginPath(); ctx.moveTo(9 * s, 9 * s); ctx.quadraticCurveTo(20 * s, 13 * s, 20 * s, 27 * s); ctx.quadraticCurveTo(12 * s, 21 * s, 4 * s, 13.6 * s); ctx.closePath(); fillInk(ctx, '#d9d2c0', 1.9 * s); shape(ctx, [-13 * s, 5 * s, -12 * s, 0, -19 * s, 3 * s, -17 * s, 6 * s, -19.4 * s, 9 * s], '#b8b09c', 1.7 * s);
        },
        over(ctx, pup, J, s) { const t = T(pup), f = J.facing || 1; for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i / 5) % 1, x = J.hip.x - f * (4 + rnd(i) * 26) * s + sin(t * 3 + i) * 4 * s, y = J.hip.y + (34 - u * 78) * s; ctx.save(); ctx.globalAlpha *= sin(u * Math.PI); glow(ctx, x, y, 6 * s, FR, 0.7); disc(ctx, x, y, 1.3 * s, '#e8fcff'); ctx.restore(); } },
      }),
    };
  };

  // =====================================================================
  // ASTER — ARMILLARY: the instrument they used to chart her with. A little sun inside three turning brass rings, a band of
  // the zodiac round her waist, and a planet on its rounds
  // =====================================================================
  D.aster = (def) => {
    const BR = '#e3b341', BD = '#9a6f1c';
    const hoop = (ctx, r, k, rot, s, w, a0, a1) => { ctx.save(); ctx.rotate(rot); for (const [c, ww] of [[INK, w + 2.2], [k > 0 ? BR : '#c8942c', w], ['#fff0b8', w * 0.3]]) { ctx.beginPath(); ctx.ellipse(0, 0, r * s, Math.max(0.4, Math.abs(k) * r) * s, 0, a0 || 0, a1 === undefined ? TAU : a1); ctx.strokeStyle = c; ctx.lineWidth = ww * s; ctx.stroke(); } ctx.restore(); };
    const belt = (front) => (ctx, pup, J, s) => { const t = T(pup), f = J.facing || 1; ctx.save(); ctx.lineCap = 'butt'; ctx.translate((J.neck.x + J.hip.x) / 2, U.lerp(J.neck.y, J.hip.y, 0.62)); ctx.rotate(-0.24 * f); hoop(ctx, 27, 0.3, 0, s, 4.6, front ? 0 : Math.PI, front ? Math.PI : TAU); for (let i = 0; i < 12; i++) { const a = (i / 12 * TAU + t * 0.6) % TAU; if ((sin(a) > 0) === front) star(ctx, cos(a) * 27 * s, sin(a) * 8.1 * s, 2.2 * s, i % 3 ? BD : '#ffffff', i); } const q = t * 1.5 % TAU; if ((sin(q) > 0) === front) { disc(ctx, cos(q) * 34 * s, sin(q) * 10.5 * s, 4.4 * s, '#4fb3d9', 1.5 * s); disc(ctx, cos(q) * 34 * s - 1.2 * s, sin(q) * 10.5 * s - 1.2 * s, 1.4 * s, '#d8f4ff'); } ctx.restore(); };
    return {
      skinName: 'ARMILLARY', fx: ['90,60,16', '255,206,96', '255,250,224'], fxFilter: 'sepia(0.9) saturate(2.4) hue-rotate(-12deg)',
      style: st(def, { color: '#123048', colorBack: '#0c2236', glowRGB: '255,206,96', rim: BR, rimW: 1.4, width: 5.2 }), colors: { main: '#b8842a', light: '#fff3d0', dark: '#0c2236' },
      decor: layers(def, {
        keep: ['front'], filter: 'sepia(1) saturate(2.4) hue-rotate(-10deg) brightness(1.1)', back: (ctx, pup, J, s) => { glow(ctx, J.head.x, J.head.y, 44 * s, '255,214,110', 0.5); belt(false)(ctx, pup, J, s); },
        tex: (ctx, l, s, pup, k, i, b) => { twinkle(ctx, l, s, pup, k.charCodeAt(0) + i * 5 + (b ? 3 : 0), 2); if (i) disc(ctx, 0, 0, 3.8 * s, b ? BD : BR, 1.4 * s); },
        head(ctx, s, pup) {
          const t = T(pup); ctx.lineCap = 'butt';
          // the axis, the far halves, the sun, the near halves
          wire(ctx, [-9 * s, -20 * s, 9 * s, 22 * s], BD, 2 * s, 2 * s); shape(ctx, [6.4 * s, 22 * s, 11.6 * s, 19.6 * s, 11.4 * s, 28 * s], BR, 1.5 * s);
          const a = cos(t * 1.1), b = cos(t * 0.8 + 1.4), c = 0.34; hoop(ctx, 18, a, 1.17, s, 2.8, Math.PI, TAU); hoop(ctx, 18, b, -0.5, s, 2.8, Math.PI, TAU); hoop(ctx, 18.4, c, -0.4, s, 3.8, Math.PI, TAU);
          for (let i = 0; i < 12; i++) flame(ctx, 0, 0, i / 12 * TAU + t * 0.5, (13.5 + sin(t * 6 + i * 2) * 2) * s, 3 * s, i % 2 ? '#ff9a2e' : '#ffc94a', 0); disc(ctx, 0, 0, 9 * s, '#ffe27a', 1.2 * s); disc(ctx, 1 * s, 1 * s, 6 * s, '#fff6cf'); disc(ctx, 3 * s, 1.6 * s, 1.2 * s, INK); disc(ctx, 6.6 * s, 1.6 * s, 1.1 * s, INK); ctx.beginPath(); ctx.arc(4.8 * s, -0.6 * s, 1.8 * s, Math.PI, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 1 * s; ctx.stroke();
          hoop(ctx, 18, a, 1.17, s, 2.8, 0, Math.PI); hoop(ctx, 18, b, -0.5, s, 2.8, 0, Math.PI); hoop(ctx, 18.4, c, -0.4, s, 3.8, 0, Math.PI);
        }, over: belt(true),
      }),
    };
  };

  // =====================================================================
  // SHUTTER — HIDE AND SEEK: she's been in that bush since Tuesday. A shaggy suit of leaves from head to foot, two eyes in a
  // gap in it, a mushroom, a flower, and a butterfly that hasn't noticed
  // =====================================================================
  D.shutter = (def) => {
    const LV = ['#8db648', '#6f963a', '#b0d062', '#5d8234', '#cfc05c'];
    const shag = (ctx, l, s, t, sd, w, n, L) => { for (let i = 0; i < n; i++) { const x = l * (i + 0.4) / n; for (const d of [-1, 1]) { const q = i * 3 + sd + d; leafAt(ctx, x, d * w * 0.5 * s, d * (0.75 + rnd(q) * 0.5) + sin(t * 2.6 + q) * 0.09, (L + rnd(q + 4) * 5) * s, 2.7 * s, LV[(q + 50) % 5], s * 0.72); } } };
    return {
      skinName: 'HIDE AND SEEK', fx: ['50,70,24', '150,186,80', '244,255,214'], fxFilter: 'sepia(0.6) hue-rotate(40deg) saturate(1.3)',
      style: st(def, { color: '#5c7a32', colorBack: '#445c24', glowRGB: '150,186,80', width: 7 }), colors: { main: '#5a7a30', light: '#f0ffd4', dark: '#26341a' },
      decor: layers(def, {
        keep: ['front'], filter: 'sepia(0.7) hue-rotate(35deg) saturate(1.2)',
        tex: (ctx, l, s, pup, k, i, b) => shag(ctx, l, s, T(pup), k.charCodeAt(0) + i * 5 + (b ? 9 : 0), 5, 3, 8), torso: (ctx, l, s, pup) => shag(ctx, l, s, T(pup), 2, 7, 5, 10),
        back(ctx, pup, J, s) { const t = T(pup), f = J.facing || 1; for (let i = 0; i < 11; i++) leafAt(ctx, J.neck.x - f * 3 * s, J.neck.y + (i % 4) * 7 * s, Math.PI / 2 + f * (0.15 + rnd(i) * 1.1) + sin(t * 2.4 + i) * 0.07, (22 + rnd(i + 3) * 14) * s, 4.4 * s, LV[i % 5], s); },
        head(ctx, s, pup) {
          const t = T(pup); for (let r = 0; r < 2; r++) for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + r * 0.18; if (r && cos(a) > 0.55 && sin(a) < 0.62) continue; leafAt(ctx, cos(a) * (9 - r * 4) * s, sin(a) * (9 - r * 4) * s, a + sin(t * 2.4 + i * 1.7) * 0.1 + (sin(a) > 0 ? 0 : 0.2), (11 + rnd(i + r * 20) * 8) * s, 4.4 * s, LV[(i + r) % 5], s * 0.85); }
          // the gap, and who's in it
          oval(ctx, 6.4 * s, 1 * s, 9.4 * s, 6.4 * s, 0, '#1c2412', 1.6 * s); const bl = (t % 2.7) < 0.12, lx = sin(t * 1.4) * 1.1; for (const x of [3.6, 9.4]) { if (bl) line(ctx, [(x - 2) * s, 1 * s, (x + 2) * s, 1 * s], '#ffffff', 1.4 * s); else { disc(ctx, x * s, 1 * s, 3 * s, '#ffffff'); disc(ctx, (x + lx) * s, 1 * s, 1.6 * s, INK); } }
          // a mushroom, a daisy, a butterfly
          shape(ctx, [-5.6 * s, 13 * s, -2.4 * s, 13 * s, -3 * s, 20 * s, -5 * s, 20 * s], '#fbf3e0', 1.4 * s); ctx.beginPath(); ctx.ellipse(-4 * s, 19.4 * s, 7 * s, 6 * s, 0, 0, Math.PI); ctx.closePath(); fillInk(ctx, '#d8352c', 1.7 * s); for (const [x, y] of [[-6.6, 21.4], [-2.6, 22.8], [-0.4, 20.6]]) disc(ctx, x * s, y * s, 1.1 * s, '#ffffff');
          for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.3; disc(ctx, 8 * s + cos(a) * 3 * s, 12 * s + sin(a) * 3 * s, 1.9 * s, '#ffffff', 0.9 * s); } disc(ctx, 8 * s, 12 * s, 1.9 * s, '#ffcf3f');
          const bx = (3 + sin(t * 0.9) * 13) * s, by = (31 + sin(t * 2.3) * 3) * s, w = Math.abs(sin(t * 11)); for (const d of [-1, 1]) { oval(ctx, bx + d * 3.4 * s * (0.3 + w * 0.7), by + 1.6 * s, 3.6 * s * (0.3 + w * 0.7), 3.6 * s, 0, '#ff9a3e', 1.2 * s); oval(ctx, bx + d * 2.6 * s * (0.3 + w * 0.7), by - 2.4 * s, 2.4 * s * (0.3 + w * 0.7), 2.4 * s, 0, '#ffc45c', 1 * s); } line(ctx, [bx, by - 3 * s, bx, by + 3 * s], INK, 1.5 * s);
        },
      }),
    };
  };

  // =====================================================================
  // SUPERIOR — MONUMENT: the statue he had put up to himself. Weathered stone and moss, a crown of rays with half of them
  // snapped off, red light in the cracks, and a pigeon with no respect
  // =====================================================================
  D.superior = (def) => {
    const S1 = '#b9b5a8', S2 = '#928e82', RD = '#ff4a32';
    const crack = (ctx, l, s, k, t) => { const p = []; for (let i = 0; i < 5; i++) p.push(l * (0.1 + i * 0.2), (rnd(i * 5 + k) - 0.5) * 6 * s); const g = 0.65 + 0.35 * sin(t * 3 + k); line(ctx, p, '#4e2a24', 2.4 * s); ctx.save(); ctx.globalAlpha *= g; line(ctx, p, RD, 1.3 * s); ctx.restore(); };
    return {
      skinName: 'MONUMENT', fx: ['90,20,16', '255,74,50', '255,226,206'],
      style: st(def, { color: S1, colorBack: S2, glowRGB: '255,74,50', width: 7.4 }), colors: { main: '#7d786c', light: '#fff2ea', dark: '#3a2624' },
      decor: layers(def, {
        keep: ['back'], filter: 'grayscale(0.85) brightness(1.5)',
        tex: (ctx, l, s, pup, k, i, b) => { crack(ctx, l, s, k.charCodeAt(0) + k.charCodeAt(3) + i * 3, T(pup)); if (i && k[0] === 'l') { shape(ctx, [l * 0.74, -7 * s, l * 1.06, -8 * s, l * 1.06, 8 * s, l * 0.74, 7 * s], b ? '#7d796e' : '#a39f92', 1.8 * s); ctx.fillStyle = '#7d9a4a'; ctx.fillRect(l * 0.76, -3 * s, l * 0.08, 8 * s); } },
        torso(ctx, l, s, pup) { crack(ctx, l, s, 12, T(pup)); shape(ctx, [0, -8 * s, l * 0.46, -8 * s, l * 0.7, -5 * s, l * 0.7, 5 * s, l * 0.46, 7 * s, 0, 7 * s], S1, 1.9 * s); line(ctx, [l * 0.26, -7 * s, l * 0.3, 0, l * 0.24, 6 * s], S2, 1.5 * s); crack(ctx, l * 0.7, s, 3, T(pup)); disc(ctx, l * 0.1, 5 * s, 2.6 * s, '#7d9a4a'); disc(ctx, l * 0.2, 6 * s, 1.8 * s, '#96b45c'); },
        head(ctx, s, pup) {
          const t = T(pup), L = [15, 17, 8, 18, 6, 16, 12];
          for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.4, r = L[i], c = cos(a), n = sin(a), w = 2.5, br = r < 10; const p = [(c * 10 - n * w) * s, (n * 10 + c * w) * s, (c * 10 + n * w) * s, (n * 10 - c * w) * s]; if (br) p.push((c * (10 + r) + n * 1.8) * s, (n * (10 + r) - c * 1.8) * s, (c * (7 + r)) * s, (n * (7 + r)) * s, (c * (11 + r) - n * 1.8) * s, (n * (11 + r) + c * 1.8) * s); else p.push(c * (10 + r) * s, n * (10 + r) * s); shape(ctx, p, i % 2 ? S2 : S1, 1.7 * s); }
          disc(ctx, 0, 0, 11.4 * s, S1, 2 * s); ctx.beginPath(); ctx.arc(0, 0, 11 * s, 0.35, 2.8); ctx.strokeStyle = INK; ctx.lineWidth = 4.6 * s; ctx.stroke(); ctx.strokeStyle = S2; ctx.lineWidth = 2.6 * s; ctx.stroke();
          // the back of the skull is gone, and it's lit inside
          shape(ctx, [-12 * s, 3 * s, -7 * s, 5 * s, -5 * s, 1 * s, -7.4 * s, -2 * s, -4 * s, -6 * s, -8 * s, -9 * s, -12 * s, -5 * s], '#3a1410', 1.6 * s); glow(ctx, -8.4 * s, -2 * s, 9 * s, '255,74,50', 0.75 + 0.2 * sin(t * 4)); line(ctx, [-5 * s, 1 * s, -1 * s, 3 * s, 0, -1 * s, 3 * s, -3 * s], '#4e2a24', 1.5 * s); for (const x of [3.4, 8.4]) { glow(ctx, x * s, 1.6 * s, 6 * s, '255,60,40', 0.8); oval(ctx, x * s, 1.6 * s, 2.3 * s, 1.2 * s, -0.12, '#ff5a3c', 0.9 * s); disc(ctx, x * s, 1.6 * s, 0.7 * s, '#ffffff'); } line(ctx, [1 * s, 5.4 * s, 10.6 * s, 4.4 * s], S2, 2.2 * s); line(ctx, [4 * s, -6 * s, 9 * s, -5.4 * s], '#6b675c', 1.8 * s); disc(ctx, -2 * s, -9 * s, 1.9 * s, '#7d9a4a');
        },
        over(ctx, pup, J, s) {
          if (pup.trailOn || !pup.grounded) return; // it flies off whenever he does anything
          const t = T(pup), f = J.facing || 1, x = J.head.x + J.up.x * 29 * s - f * 1 * s, y = J.head.y + J.up.y * 29 * s, pk = sin(t * 1.7) > 0.6 ? 0.5 * Math.abs(sin(t * 14)) : 0; ctx.save(); ctx.translate(x, y); ctx.scale(f, 1);
          line(ctx, [-1 * s, 0, -1 * s, 5 * s], '#d9673c', 1.2 * s); line(ctx, [2 * s, 0, 2 * s, 5 * s], '#d9673c', 1.2 * s); ctx.beginPath(); ctx.moveTo(-10 * s, -1 * s); ctx.quadraticCurveTo(-3 * s, -8 * s, 4 * s, -6 * s); ctx.quadraticCurveTo(7 * s, 0, 1 * s, 1.6 * s); ctx.closePath(); fillInk(ctx, '#8d95a8', 1.6 * s); line(ctx, [-7 * s, -2 * s, 0, -3 * s], '#5e667a', 1.6 * s); ctx.translate(4 * s, -7 * s); ctx.rotate(pk); disc(ctx, 1 * s, -1.4 * s, 3 * s, '#5f8a86', 1.5 * s); shape(ctx, [3.6 * s, -2.4 * s, 7 * s, -1 * s, 3.6 * s, -0.2 * s], '#f2b632', 0.9 * s); disc(ctx, 1.8 * s, -2 * s, 0.8 * s, '#ff8a2a'); ctx.restore();
        },
      }),
    };
  };

  // =====================================================================
  // NYX — TOTAL ECLIPSE: day stopped for this. A black disc for a head with the sun's corona streaming out from behind it, a
  // diamond ring of light sliding round the edge, and a cape of the night it brought
  // =====================================================================
  D.nyx = (def) => ({
    skinName: 'TOTAL ECLIPSE', fx: ['80,50,20', '255,206,110', '255,250,230'], fxFilter: 'sepia(1) saturate(2.6) hue-rotate(-6deg)',
    style: st(def, { color: '#0e0c15', colorBack: '#08070d', glowRGB: '255,214,130', rim: '#ffd98a', rimW: 1.3 }), colors: { main: '#b07a26', light: '#fff4d6', dark: '#0e0c15' },
    decor: layers(def, {
      keep: ['weapon'], filter: 'sepia(0.9) saturate(1.8)', tex: (ctx, l, s, pup, k, i, b) => twinkle(ctx, l, s, pup, k.charCodeAt(0) + i * 3 + (b ? 4 : 0), 2),
      back(ctx, pup, J, s) {
        const t = T(pup), f = J.facing || 1, hx = J.head.x, hy = J.head.y;
        // the cape: night sky, torn along the bottom
        const o = [J.neck.x + f * 4 * s, J.neck.y - 2 * s], N = 8; for (let i = 0; i <= N; i++) { const u = i / N, w = sin(t * 2.6 + u * 4) * 4; o.push(J.neck.x - f * (2 + u * 36 + w * u) * s, J.neck.y + ((i % 2 ? 52 : 72) - u * 26 + w) * s); } o.push(J.neck.x - f * 7 * s, J.neck.y - 1 * s); shape(ctx, o, '#17132a', 2.2 * s); ctx.save(); poly(ctx, o); ctx.clip(); glow(ctx, J.neck.x - f * 14 * s, J.neck.y, 48 * s, '255,190,90', 0.4); for (let i = 0; i < 18; i++) disc(ctx, J.neck.x - f * rnd(i) * 40 * s, J.neck.y + (8 + rnd(i + 40) * 58) * s, (0.6 + rnd(i + 9) * 0.9 * (0.7 + 0.3 * sin(t * 4 + i))) * s, '#fff4d6'); ctx.restore();
        // the corona
        glow(ctx, hx, hy, 52 * s, '255,206,110', 0.6); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + sin(t * 0.5 + i) * 0.08, L = (22 + 13 * Math.pow(Math.abs(sin(i * 1.7 + t * 0.6)), 2)) * s; flame(ctx, hx + cos(a) * 8 * s, hy + sin(a) * 8 * s, a, L, 3.6 * s, i % 2 ? 'rgba(255,186,74,0.85)' : 'rgba(255,240,196,0.95)', sin(t * 2 + i * 2) * 3 * s); }
      },
      head(ctx, s, pup) {
        const t = T(pup), a = t * 0.7; disc(ctx, 0, 0, 12.6 * s, '#fffbe8'); disc(ctx, 0, 0, 11.4 * s, '#07060b'); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 11.4 * s, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.arc(-3 * s, -2 * s, 11.4 * s, 0, TAU); ctx.fillStyle = '#12101c'; ctx.fill(); ctx.restore();
        for (const x of [3, 8]) { ctx.fillStyle = '#ffe9b0'; poly(ctx, [(x - 2) * s, 2.6 * s, (x + 1.8) * s, 1.4 * s, (x + 1.4) * s, 0, (x - 1.4) * s, 0.4 * s]); ctx.fill(); }
        const x = cos(a) * 12 * s, y = sin(a) * 12 * s; glow(ctx, x, y, 11 * s, '255,250,226', 0.95); star(ctx, x, y, 7.5 * s, '#ffffff', a); disc(ctx, x, y, 2.6 * s, '#ffffff');
      },
    }),
  });

  // =====================================================================
  // DIGBY — THE MOLE KING: he dug so deep that something down there crowned him. Velvet fur, a star for a nose, spectacles,
  // great pink claws, a crown with the candles still lit and a robe with mud on it
  // =====================================================================
  D.digby = (def) => {
    const F1 = '#5b4740', F2 = '#443430', PK = '#f29aa4';
    const claw = (ctx, e, h, s, J) => along(ctx, e, h, J, (l) => { for (const [y, a] of [[-4, -0.35], [0, 0], [4, 0.35]]) { ctx.save(); ctx.translate(l, y * 0.6 * s); ctx.rotate(a); shape(ctx, [0, -2.4 * s, 12 * s, 0, 0, 2.4 * s], '#fff3e0', 1.5 * s); ctx.restore(); } oval(ctx, l, 0, 5 * s, 5.8 * s, 0, PK, 1.7 * s); });
    const fur = (ctx, l, s, k, b) => { ctx.strokeStyle = b ? '#33261f' : '#7d655b'; ctx.lineWidth = 1.1 * s; ctx.beginPath(); for (let i = 0; i < 7; i++) { const x = l * (0.08 + i * 0.13), y = (rnd(i + k) - 0.5) * 5 * s; ctx.moveTo(x, y); ctx.lineTo(x + 3 * s, y + 1 * s); } ctx.stroke(); };
    return {
      skinName: 'THE MOLE KING', fx: ['90,56,20', '255,190,80', '255,240,206'],
      style: st(def, { color: F1, colorBack: F2, glowRGB: '255,190,80', width: 7.6 }), colors: { main: '#7a5a4c', light: '#ffeccf', dark: '#2c211d' },
      decor: layers(def, {
        tex: (ctx, l, s, pup, k, i, b) => fur(ctx, l, s, k.charCodeAt(0) + i * 3, b), torso: (ctx, l, s) => { fur(ctx, l, s, 2); for (let i = 0; i < 5; i++) disc(ctx, 0, (-8 + i * 4) * s, 3.8 * s, '#fffaf0', 1.4 * s); disc(ctx, 3 * s, -4 * s, 3 * s, '#f0c64e', 1.3 * s); },
        back(ctx, pup, J, s) { cape(ctx, pup, J, '#7a2050', '#5c173c', 74, 32); const f = J.facing || 1; for (let i = 0; i < 6; i++) disc(ctx, J.neck.x - f * (6 + i * 5) * s, J.neck.y + (70 - (i % 2) * 5) * s, (3 - (i % 3) * 0.5) * s, '#4a3326'); },
        mid(ctx, pup, J, s) { claw(ctx, J.eB, J.hB, s, J); }, over(ctx, pup, J, s) { claw(ctx, J.eF, J.hF, s, J); },
        head(ctx, s, pup) {
          const t = T(pup);
          // whiskers, the snout, the star
          ctx.beginPath(); ctx.moveTo(-11 * s, -7 * s); ctx.quadraticCurveTo(-15 * s, 9 * s, 0, 12 * s); ctx.quadraticCurveTo(8 * s, 11 * s, 12 * s, 3 * s); ctx.quadraticCurveTo(17 * s, 0, 20 * s, -2 * s); ctx.quadraticCurveTo(20 * s, -8 * s, 13 * s, -8.4 * s); ctx.quadraticCurveTo(2 * s, -15 * s, -11 * s, -7 * s); ctx.closePath(); fillInk(ctx, F1, 2.2 * s); fur(ctx, 14 * s, s, 5);
          for (const y of [-2, -5, -8]) line(ctx, [12 * s, y * s, 3 * s, (y * 1.5 - 1) * s], '#d8c8bc', 1 * s);
          for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, w = 7 + 1.2 * sin(t * 9 + i * 2); wire(ctx, [20 * s, -4.6 * s, (20 + cos(a) * w * 0.75) * s, (-4.6 + sin(a) * w) * s], PK, 2.2 * s, 1.6 * s); } disc(ctx, 20 * s, -4.6 * s, 3.4 * s, PK); disc(ctx, 20.6 * s, -3.4 * s, 0.8 * s, INK); disc(ctx, 20.6 * s, -5.8 * s, 0.8 * s, INK);
          shape(ctx, [8 * s, -10.6 * s, 10.4 * s, -10 * s, 9.6 * s, -14 * s, 7.8 * s, -14 * s], '#fffbe8', 1.1 * s);
          for (const [x, r] of [[2.6, 4], [10, 3.4]]) { disc(ctx, x * s, 3 * s, r * s, 'rgba(220,240,255,0.92)', 1 * s); ctx.beginPath(); ctx.arc(x * s, 3 * s, r * s, 0, TAU); ctx.strokeStyle = '#f0c64e'; ctx.lineWidth = 1.4 * s; ctx.stroke(); line(ctx, [(x - 1.6) * s, 2.6 * s, (x + 1.6) * s, 2.6 * s], INK, 1.4 * s); }
          // the crown
          shape(ctx, [-12 * s, 8 * s, 8 * s, 10.6 * s, 10 * s, 20 * s, 4.4 * s, 15.4 * s, 0, 22 * s, -4.6 * s, 14.6 * s, -11.6 * s, 18.6 * s], '#f0c64e', 1.9 * s); disc(ctx, -2 * s, 12 * s, 2 * s, '#e2304a', 1.1 * s);
          for (const [x, y] of [[-11.6, 18.6], [0, 22], [10, 20]]) { shape(ctx, [(x - 1.6) * s, y * s, (x + 1.6) * s, y * s, (x + 1.6) * s, (y + 6) * s, (x - 1.6) * s, (y + 6) * s], '#fff6e0', 1.2 * s); glow(ctx, x * s, (y + 10) * s, 9 * s, '255,190,80', 0.55); flame(ctx, x * s, (y + 6) * s, Math.PI / 2, (7.4 + sin(t * 11 + x)) * s, 2 * s, '#ff9a2e', sin(t * 9 + x) * s); flame(ctx, x * s, (y + 6) * s, Math.PI / 2, 4 * s, 1.1 * s, '#fff3a8', 0); }
        },
      }),
    };
  };

  // =====================================================================
  // REVA — GRIZZLY: a lumberjack who met a bear, and won. Red buffalo check, jeans and boots under the whole pelt, head and all.
  // The saw's had the same done to it: a bone bar, claws for a chain, and ears. It leaves claw marks, and it's winter up there
  // =====================================================================
  D.reva = (def) => {
    const FU = '#6b452c', FD = '#4d301e', FL = '#a87850';
    return {
      skinName: 'GRIZZLY', fx: ['110,15,25', '222,52,62', '255,192,192'], fxFilter: null,
      RV: {
        bear: true, claws: true, line: '#2a1220', bar: '#f4ead6', barD: '#d9c6a0', house: '#7d4d2d', houseD: '#543019', houseL: '#bd875a', steel: '#4a3a44', grip: '#2f2430', cord: '#fff4e6', cordB: '#c8283c', hot: '#ff6a52',
        arc: ['#8e1626', '#e8404c', '#ffe9e0'], rgb: '232,64,76', spark: ['255,240,230', '255,96,96'], bark: '#6a4c48', barkD: '#46302f', face: '#f6dfb8', ring: '#c8966a', chip: ['#f6dfb8', '#d9a878', '#a8483f'], leaf: ['#1f4a63', '#33718c', '#f2fbff'],
        sky: ['#17264d', '#3d5f98', '#8fb7d9', '#e6f1f8'], sun: '#fdfdf4', far: ['#7fa6c8', '#5c82ad'], wall: '#3c5c8a', floor: ['#eef6fc', '#a5c1dc'], mist: '236,246,255',
      },
      style: st(def, { color: '#c8283c', colorBack: '#9c1c2d', width: 6.8 }), colors: { main: '#c8283c', light: '#ffd0d6', dark: '#3b0d14' },
      decor: layers(def, {
        keep: ['front'],
        tex(ctx, l, s, pup, k, i, b) { if (k[0] === 'a') { ctx.fillStyle = 'rgba(20,10,14,0.55)'; for (let j = 0; j < 4; j++) ctx.fillRect(l * (0.06 + j * 0.26), -3.3 * s, l * 0.12, 6.6 * s); ctx.fillRect(0, -1 * s, l, 2 * s); } else { ctx.fillStyle = b ? '#2c3a56' : '#3a4c6e'; ctx.fillRect(-1 * s, -3.4 * s, l * (i ? 0.72 : 1.06), 6.8 * s); if (i) { rbox(ctx, l * 0.66, -4.8 * s, l * 0.42, 9.6 * s, 2 * s); fillInk(ctx, b ? '#4d3420' : '#7a5230', 1.7 * s); line(ctx, [l * 0.7, -4 * s, l * 0.7, 4 * s], '#e8d3a8', 1.6 * s); } } },
        back(ctx, pup, J, s) {
          // the pelt, paws and claws still on it
          const t = T(pup), f = J.facing || 1, o = [J.neck.x + f * 5 * s, J.neck.y - 3 * s], N = 12, P = (u, r) => [J.neck.x - f * (3 + u * 28 + sin(t * 2.6 + u * 4) * 3) * s, J.neck.y + (r - u * 20 + sin(t * 2.6 + u * 3) * 2) * s]; for (let i = 0; i <= N; i++) o.push(...P(i / N, i % 2 ? 62 : 70)); for (let i = 5; i >= 0; i--) o.push(J.neck.x - f * (6 + i * 4.6 + (i % 2) * 2) * s, J.neck.y + (-4 + i * 8.6) * s); shape(ctx, o, FD, 2.3 * s);
          ctx.strokeStyle = FU; ctx.lineWidth = 2 * s; ctx.beginPath(); for (let i = 0; i < 12; i++) { const q = P(rnd(i) * 0.85, 18 + rnd(i + 7) * 40); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - f * 2 * s, q[1] + 6 * s); } ctx.stroke();
          for (const u of [0.1, 0.92]) { const q = P(u, 70); oval(ctx, q[0], q[1], 6.4 * s, 5.4 * s, 0, FU, 1.9 * s); for (let i = -1; i < 2; i++) shape(ctx, [q[0] + (i * 3.6 - 1.3) * s, q[1] + 3.4 * s, q[0] + (i * 3.6 + 1.3) * s, q[1] + 3.4 * s, q[0] + (i * 3.6 - f) * s, q[1] + 10 * s], '#fff3e0', 1.1 * s); }
        },
        torso(ctx, l, s) { ctx.fillStyle = 'rgba(20,10,14,0.55)'; for (let j = 0; j < 4; j++) ctx.fillRect(l * (0.08 + j * 0.24), -3.3 * s, l * 0.12, 6.6 * s); ctx.fillRect(0, -1 * s, l * 0.96, 2 * s); wire(ctx, [l * 0.94, -4.6 * s, l * 0.94, 4.6 * s], '#5a3a20', 3 * s, 1.6 * s); for (const y of [-6, 6]) { oval(ctx, l * 0.22, y * s, 6 * s, 4 * s, 0, FU, 1.7 * s); for (let i = -1; i < 2; i++) line(ctx, [l * 0.22 + 4 * s, (y + i * 2) * s, l * 0.22 + 8 * s, (y + i * 2) * s], '#fff3e0', 1.5 * s); } },
        head(ctx, s, pup) {
          const t = T(pup);
          for (const [x, y] of [[-10, 16], [4, 19.5]]) { disc(ctx, x * s, y * s, 5.4 * s, FU, 2 * s); disc(ctx, x * s, y * s, 2.7 * s, FL); }
          // her face, in shade under the jaw
          disc(ctx, 1 * s, -2 * s, 10 * s, '#2e3a55', 1.4 * s); for (const [x0, x1, d] of [[3, 7, -0.6], [8.4, 11, 0.6]]) { ctx.fillStyle = '#ffd45c'; poly(ctx, [x0 * s, (-1 - d) * s, x1 * s, (-1 + d) * s, x1 * s, -3.4 * s, x0 * s, -3.2 * s]); ctx.fill(); } line(ctx, [4 * s, -7.4 * s, 9 * s, -6.6 * s], '#8fa0c4', 1.4 * s);
          ctx.beginPath(); ctx.moveTo(0, 2.6 * s); ctx.quadraticCurveTo(-6 * s, -2 * s, -5 * s, -15 * s); for (let i = 0; i < 6; i++) { ctx.lineTo((-12 - (i % 2) * 4) * s, (-14 + i * 4) * s); } ctx.quadraticCurveTo(-15 * s, 19 * s, 0, 20 * s); ctx.quadraticCurveTo(9 * s, 19.6 * s, 12.6 * s, 13.6 * s); ctx.lineTo(22 * s, 11 * s); ctx.quadraticCurveTo(26 * s, 6 * s, 21 * s, 3 * s); ctx.closePath(); fillInk(ctx, FU, 2.3 * s);
          ctx.beginPath(); ctx.moveTo(11 * s, 11.6 * s); ctx.quadraticCurveTo(24 * s, 12 * s, 23 * s, 6 * s); ctx.quadraticCurveTo(18 * s, 2.6 * s, 10 * s, 4 * s); ctx.closePath(); ctx.fillStyle = FL; ctx.fill(); oval(ctx, 22 * s, 9.6 * s, 3 * s, 2.4 * s, 0, INK); disc(ctx, 6.4 * s, 12.6 * s, 2 * s, INK); disc(ctx, 7 * s, 13.2 * s, 0.7 * s, '#ffffff'); line(ctx, [3 * s, 15.4 * s, 8.6 * s, 14.8 * s], FD, 1.8 * s);
          for (const [x, h] of [[4, 4], [8.4, 3.4], [12.6, 3.4], [16.6, 6]]) shape(ctx, [(x - 1.5) * s, 3.4 * s, (x + 1.5) * s, 3.4 * s, x * s, (3.4 - h) * s], '#fff8ea', 1.2 * s); line(ctx, [-2 * s, 14 * s, -5 * s, 8 * s], '#d98a7a', 1.4 * s); line(ctx, [-5 * s, 15 * s, -8 * s, 9 * s], '#d98a7a', 1.4 * s);
        },
      }),
    };
  };

  // =====================================================================
  // DIMMI — JACKPOT: the house always wins, so he became the house. A slot machine for a head with its reels still turning,
  // bulbs chasing round the sign, an arm on the side, and coins going everywhere
  // =====================================================================
  D.dimmi = (def) => {
    const RD = '#c4203a', GD = '#f2c14a';
    const coin = (ctx, x, y, s, a) => { const w = Math.max(0.25, Math.abs(cos(a))); oval(ctx, x, y, 4.4 * w * s, 4.4 * s, 0, GD, 1.4 * s); if (w > 0.5) { ctx.fillStyle = '#a8741c'; ctx.fillRect(x - 0.8 * s, y - 2.2 * s, 1.6 * s, 4.4 * s); } };
    const coins = (front) => (ctx, pup, J) => circling(ctx, J, pup, front, 6, 1.4, 32, 9, -2, (x, y, i, a, s) => coin(ctx, x, y + sin(a * 2 + i) * 4 * s, s, T(pup) * 6 + i));
    const sym = (ctx, k, s) => {
      if (k === 0) { ctx.beginPath(); ctx.moveTo(-3 * s, 4 * s); ctx.lineTo(3 * s, 4 * s); ctx.lineTo(-0.6 * s, -4.4 * s); ctx.strokeStyle = INK; ctx.lineWidth = 3.6 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.strokeStyle = '#e2203a'; ctx.lineWidth = 2.2 * s; ctx.stroke(); }
      else if (k === 1) { line(ctx, [-1.6 * s, -1 * s, 1 * s, 4 * s, 1.8 * s, -1 * s], '#3d8a2e', 1.1 * s); disc(ctx, -1.7 * s, -2 * s, 2 * s, '#e2203a', 0.9 * s); disc(ctx, 1.9 * s, -2 * s, 2 * s, '#e2203a', 0.9 * s); }
      else if (k === 2) star(ctx, 0, 0, 4.4 * s, '#f0a81b', Math.PI); else if (k === 3) shape(ctx, [0, 4.4 * s, 3 * s, 0, 0, -4.4 * s, -3 * s, 0], '#3f9be0', 1 * s); else { ctx.fillStyle = INK; for (const y of [-2.6, 0, 2.6]) ctx.fillRect(-3 * s, (y - 0.8) * s, 6 * s, 1.7 * s); }
    };
    return {
      skinName: 'JACKPOT', fx: ['120,20,30', '242,193,74', '255,246,214'], fxFilter: null,
      DM: { line: '#2a0c14', paper: '#fff6e6', paperD: '#d9a836', red: '#e2203a', black: '#3b1230', gold: '#f2c14a', goldD: '#a8741c', goldL: '#fff6d0', green: '#17a398', back: '#8f1528', backL: '#f2c14a', arc: ['#5c0d1c', '#f2c14a', '#fff6d0'], rgb: '242,193,74', hat: '#2a0c14', band: '#f2c14a', cuff: '#ffffff', die: '#f2c14a', pip: '#5c0d1c', die1: '#e2203a', chips: ['#fff6e6', '#e2203a', '#3f9be0', '#17a398', '#3b1230'], wall: ['#25103f', '#6a2070'], wallP: '#93349a', felt: ['#b3203f', '#520c24'], feltL: '#ffd98a', lamp: '255,190,120', cab: '#8a2be0', cabD: '#4a1290', slots: true, nohat: true, nocuff: true },
      style: st(def, { color: RD, colorBack: '#8f1528', glowRGB: '242,193,74', width: 6.4, rim: GD, rimW: 1.2 }), colors: { main: RD, light: '#ffe49a', dark: '#4a0c18' },
      decor: layers(def, {
        keep: ['back', 'mid', 'front'], back: coins(false), over: coins(true),
        tex: (ctx, l, s, pup, k, i, b) => { line(ctx, [l * 0.08, 0, l * (i ? 0.7 : 0.94), 0], b ? '#b88c2a' : GD, 1.1 * s); if (i && k[0] === 'a') { ctx.fillStyle = '#ffffff'; ctx.fillRect(l * 0.74, -3.2 * s, l * 0.14, 6.4 * s); } },
        torso(ctx, l, s) { shape(ctx, [0, -4.6 * s, l * 0.62, 0, 0, 3 * s], '#fff6e6', 1.3 * s); shape(ctx, [0, -5.4 * s, l * 0.62, 0, l * 0.24, -5.6 * s], '#2a0c14', 1.2 * s); shape(ctx, [0, 4 * s, l * 0.62, 0, l * 0.24, 5 * s], '#2a0c14', 1.2 * s); shape(ctx, [-1 * s, -6 * s, 5 * s, -6 * s, 2 * s, 0, 5 * s, 6 * s, -1 * s, 6 * s, 2 * s, 0], GD, 1.4 * s); },
        head(ctx, s, pup) {
          const t = T(pup), cy = t % 4.2, pull = cy < 0.5 ? sin(cy / 0.5 * Math.PI) : 0, n = Math.floor(t / 4.2);
          // the arm
          const ay = (13 - pull * 17) * s; wire(ctx, [-15 * s, 0, -21 * s, 0, -22.5 * s, ay], '#d8dce6', 2.4 * s, 2 * s); disc(ctx, -22.5 * s, ay, 4 * s, '#e2203a', 1.7 * s); disc(ctx, -23.6 * s, ay + 1.2 * s, 1.1 * s, '#ffb0b8');
          // the sign on top
          ctx.beginPath(); ctx.moveTo(-14 * s, 12 * s); ctx.quadraticCurveTo(-13 * s, 27 * s, 1.6 * s, 27 * s); ctx.quadraticCurveTo(16 * s, 27 * s, 17 * s, 12 * s); ctx.closePath(); fillInk(ctx, GD, 2.1 * s); ctx.beginPath(); ctx.moveTo(-9.6 * s, 13 * s); ctx.quadraticCurveTo(-9 * s, 22.6 * s, 1.6 * s, 22.6 * s); ctx.quadraticCurveTo(12 * s, 22.6 * s, 12.6 * s, 13 * s); ctx.closePath(); ctx.fillStyle = '#8f1528'; ctx.fill(); star(ctx, 1.6 * s, 17 * s, 4.8 * s, '#fff6d0', Math.PI + sin(t * 3) * 0.3);
          for (let i = 0; i < 9; i++) { const a = 0.1 + i / 8 * (Math.PI - 0.2); disc(ctx, (1.6 + cos(a) * 13) * s, (12.6 + sin(a) * 12.4) * s, 1.4 * s, (i + Math.floor(t * 8)) % 3 ? '#a8741c' : '#ffffff'); }
          // the cabinet and the reels
          rbox(ctx, -16 * s, -14 * s, 35 * s, 27 * s, 4.5 * s); fillInk(ctx, RD, 2.4 * s); rbox(ctx, -14 * s, -12 * s, 31 * s, 23 * s, 3 * s); ctx.strokeStyle = GD; ctx.lineWidth = 1.6 * s; ctx.stroke();
          for (let r = 0; r < 3; r++) {
            const x = (-6.8 + r * 8.6) * s, stop = 1.2 + r * 0.55, w = 7.6 * s, y0 = -4.4 * s, h = 13 * s, hit = [0, 2, 1, 0, 3][n % 5], fin = n % 2 ? (hit + r * 2) % 5 : hit, spin = cy > 0.3 && cy < stop; rbox(ctx, x - w / 2, y0, w, h, 1.4 * s); fillInk(ctx, '#fffaf0', 1.5 * s); ctx.save(); rbox(ctx, x - w / 2, y0, w, h, 1.4 * s); ctx.clip();
            if (pup.flash > 0) { ctx.fillStyle = '#fff'; ctx.fillRect(x - w, y0, w * 2, h); } else if (spin) { const q = t * 13 + r; for (let i = -1; i < 2; i++) { ctx.save(); ctx.translate(x, y0 + h / 2 + (i + 0.5 - q % 1) * 11 * s); sym(ctx, ((Math.floor(q) + i) % 5 + 5) % 5, s * 0.85); ctx.restore(); } } else { const b = cy < stop + 0.2 && cy > 0.3 ? sin((cy - stop) / 0.2 * Math.PI) * 2 * s : 0; ctx.save(); ctx.translate(x, y0 + h / 2 - b); sym(ctx, fin, s * 0.95); ctx.restore(); }
            const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, 'rgba(40,10,10,0.45)'); g.addColorStop(0.3, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,10,10,0.45)'); ctx.fillStyle = g; ctx.fillRect(x - w / 2, y0, w, h); ctx.restore();
          }
          // the tray for a mouth, and what comes out of it
          rbox(ctx, -8 * s, -11 * s, 19 * s, 4.4 * s, 1.6 * s); fillInk(ctx, '#2a0c14', 1.4 * s); if (!(n % 2) && cy > 2.4) for (let i = 0; i < 5; i++) { const u = ((cy - 2.4) * 1.5 + i * 0.2) % 1; coin(ctx, (4 + i * 1.6 + u * 14) * s, (-9 - u * 34 + sin(u * Math.PI) * 13) * s, s * 0.8, t * 9 + i); }
        },
      }),
    };
  };
})();
