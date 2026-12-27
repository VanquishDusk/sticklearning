/* Stick Legends — THE GRAND FINAL's looks. The city's emptied out and everybody's here: a stadium at night, all the way
   round and as far as the fight cares to run, the cup in the middle of it, a follow spot on each fighter, and both ends
   holding up cards that make their fighter's character. The cards come down as that fighter's health does.
   On HARD it's the same stadium an hour after it all went wrong: the roof's off, the place is on fire, the cup's cracked,
   the ones still in their seats aren't people, and the thing from behind the city has come to see how it ends.
   arenas.js calls these for the 'final' and 'hardFinal' looks. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, UI = SL.UI, D = SL.Doodle, TAU = Math.PI * 2, ly = SL.Camera.ly, rnd = D.rnd;
  const { sketch, box, fillPoly, man, r01, tiled, cast, main } = SL.Arenas.Page.kit, Looks = SL.Arenas.Looks;
  const { glow, sheet, giant, hands, gaze, since, pinned, path } = Looks.kit;

  // ---------------- colour ----------------
  const rgb = (c) => { const m = /^#([0-9a-f]{6})$/i.exec(c || ''); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : [217, 164, 65]; };
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), css = (a, o) => (o === undefined ? 'rgb(' + a + ')' : 'rgba(' + a + ',' + (+o).toFixed(3) + ')');
  const lum = (a) => (a[0] * 0.3 + a[1] * 0.59 + a[2] * 0.11) / 255;
  /** a fighter's end of the ground: the colour of their cards, what's written on them, and their light */
  function side(f, i) {
    let c = f ? rgb(main(f)) : i ? [200, 60, 70] : [70, 110, 200]; const pale = lum(c) > 0.72; if (lum(c) < 0.16) c = mix(c, [92, 92, 128], 0.42);
    return { f, card: c, ink: pale ? [48, 32, 70] : [255, 250, 238], light: mix(c, [255, 244, 220], 0.6).join(), ch: String((f && f.def.kanji) || '').slice(0, 1), name: f ? String(f.def.name || '') : '' };
  }
  /** what this match needs painting, painted the first time it's drawn */
  function set(st, bad) {
    const C = cast(st), id = (bad ? 'x' : '') + C.map((f) => f.def.id + main(f)).join(); let s = st.ground; if (s && s.id === id) return s;
    const S = [side(C[0], 0), side(C[1] || C[0], 1)]; s = st.ground = { id, S, tifo: [null, null], fw: [], fwT: 0.6, q: [1, 1] }; const N = bad ? NIGHTMARE : NIGHT;
    s.crowd = [0, 1, 2].map((k) => stand(N, k, S, bad)); s.front = [0, 1, 2].map((k) => pit(N, k, S, bad)); s.cup = cup(bad); return s;
  }

  // ---------------- the stands ----------------
  const P1 = 1280, X1 = -416, H = 172, ROWS = 23, COLS = 38, PAD = 24, ROOF = 104;
  const NIGHT = { wall: '#3a2858', step: '#4a3470', aisle: '#6a4d8c', rim: '#241639', heads: ['#8d6fae', '#7a5e9f', '#a585bd', '#6b5191', '#c39ac4', '#94709f'], pit: '#38264f', pit2: '#46305f' };
  const NIGHTMARE = { wall: '#43121a', step: '#571a21', aisle: '#2b0a10', rim: '#1a0509', heads: ['#25080d', '#2e0a10', '#1d0609', '#360d13'], pit: '#22070c', pit2: '#2f0b11' };
  /** the bowl: the top of the stand dips and rises, once round per section. (X1: so there's a section dead centre when the fight starts) */
  const top = (x) => -H - 11 * Math.cos((x / P1) * TAU);
  /** where the roof's come down (hard): how much of the stand's left at x */
  const worn = (x) => { const u = (((x % P1) + P1) % P1) / P1, d = Math.abs(u - 0.5); return d < 0.17 ? 0.54 - 0.22 * Math.cos((d / 0.17) * Math.PI) : 0.84; }, bite = (x) => worn(x) - r01(Math.floor(x / 23), 7) * 0.13;
  /** where the two card stunts go in a section */
  const AT = [96, P1 - 96 - COLS * 7.4];
  function stand(N, k, S, bad) {
    return sheet(P1, H + ROOF + 10, 1.3, (g) => {
      g.translate(0, H + ROOF); const edge = (x) => top(x) * (bad ? bite(x) : 1);
      g.beginPath(); g.moveTo(0, 40); for (let x = 0; x <= P1; x += bad ? 23 : 16) { g.lineTo(x, edge(x) - 5); if (bad) g.lineTo(x + 22.9, edge(x) - 5); } g.lineTo(P1, 40); g.closePath(); g.fillStyle = N.wall; g.fill(); if (bad) { g.strokeStyle = N.rim; g.lineWidth = 5; g.stroke(); } g.save(); g.clip();
      g.strokeStyle = N.step; g.lineWidth = 1.6; for (let r = 0; r <= ROWS; r += 1) { g.beginPath(); for (let x = 0; x <= P1; x += 20) g.lineTo(x, (top(x) * r) / ROWS); g.stroke(); }
      for (let r = ROWS - 1; r >= 0; r--) for (let c = 0; c < 170; c++) {
        const id = c + r * 191, x = c * 7.55 + (r % 2) * 3.7 + rnd(id, 2) * 1.2; if (r01(id, 3) < (bad ? 0.42 : 0.07)) continue; if (S[0].ch && AT.some((a) => x > a - 4 && x < a + COLS * 7.4 + 2) && !bad) continue;
        const up = k && (id + k) % 2 ? 2.4 : 0, y = (top(x) * (r + 0.42)) / ROWS - up, own = r01(id, 5) < 0.2; const col = !bad && own ? css(mix(S[x < P1 / 2 ? 0 : 1].card, [70, 50, 100], 0.25)) : N.heads[Math.floor(r01(id, 4) * N.heads.length)];
        g.fillStyle = col; g.beginPath(); g.arc(x, y - 2.6, 2.1, 0, TAU); g.rect(x - 2.4, y - 0.6, 4.8, 4.2); g.fill(); if (k && r01(id, 6 + k) < 0.3) { g.strokeStyle = col; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x - 3.6, y - 6.4); g.moveTo(x + 2, y); g.lineTo(x + 3.6, y - 6.4); g.stroke(); }
        if (bad && r01(id, 9) < 0.16) { g.fillStyle = '#ff5a3c'; g.fillRect(x - 1.7, y - 3.2, 1.3, 1.3); g.fillRect(x + 0.5, y - 3.2, 1.3, 1.3); }
      }
      // the steps up through them
      g.fillStyle = N.aisle; for (const a of [40, 420, 610, P1 - 440, P1 - 60]) for (let r = 0; r < ROWS * 2; r++) g.fillRect(a - 5, (top(a) * r) / (ROWS * 2) - 2.6, 10, 2);
      if (bad) { g.strokeStyle = N.rim; g.lineWidth = 4; for (const a of [250, 560, 760, 1050]) { g.beginPath(); let x = a, y = 6; g.moveTo(x, y); for (let q = 0; q < 6; q++) { x += rnd(a + q, 3) * 24; y -= 17 + r01(a, q) * 12; g.lineTo(x, y); } g.stroke(); } }
      g.restore(); if (!bad) roof(g, k);
    });
  }
  /** a character in cards, as many of them up as there is health behind it */
  function cards(S, q) {
    const m = document.createElement('canvas'); m.width = COLS; m.height = ROWS; const c = m.getContext('2d', { willReadFrequently: true }); c.font = '900 23px ' + UI.JP; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.ch, COLS / 2, ROWS / 2 + 1.2); const px = c.getImageData(0, 0, COLS, ROWS).data;
    return sheet(COLS * 7.4, H + PAD, 1.6, (g) => { g.translate(0, H + PAD - 0); for (let r = 0; r < ROWS; r++) for (let i = 0; i < COLS; i++) {
      const id = i + r * 53, x = i * 7.4, y = (top(x + 96) * (ROWS - r)) / ROWS, on = px[(r * COLS + i) * 4 + 3] > 105; if (1 - (r + 0.5) / ROWS > q * 1.16 - r01(id, 2) * 0.16) { g.fillStyle = on ? '#8a6cab' : '#5d4585'; g.beginPath(); g.arc(x + 3.6, y + 2.6, 2.1, 0, TAU); g.rect(x + 1.2, y + 4.2, 4.8, 3); g.fill(); continue; } // (that card's down)
      g.fillStyle = css(mix(on ? S.ink : S.card, [30, 16, 56], r01(id, 3) * 0.16 + (on ? 0 : 0.08))); g.fillRect(x + rnd(id, 4) * 0.5, y + rnd(id, 5) * 0.6, 6.9, 6.6);
    } });
  }
  /** a long black flag down over the seats (hard). It's burning, from the bottom, and there's less of it every time they're hit */
  function flag(ctx, S, x, y, q, t) {
    if (!S.ch) return; const w = 178, h = 122, L = Math.max(0.05, q) * h, sway = (k) => Math.sin(t * 1.2 + x * 0.02 + k * 2) * 5 * k, E = []; for (let i = 0; i <= 12; i++) E.push([x + w - (i / 12) * w + sway(L / h), y + L + rnd(i, Math.floor(t * 6) % 5) * 5 + rnd(i, 3) * 9]);
    ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.quadraticCurveTo(x + w + sway(0.3), y + L / 2, E[0][0], E[0][1]); for (const e of E) ctx.lineTo(e[0], e[1]); ctx.quadraticCurveTo(x + sway(0.3), y + L / 2, x, y); ctx.fillStyle = '#14060a'; ctx.fill(); ctx.strokeStyle = '#3d0f16'; ctx.lineWidth = 3; ctx.stroke(); ctx.clip();
    ctx.font = '900 106px ' + UI.JP; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = css(lum(S.card) < 0.3 ? mix(S.card, [225, 205, 200], 0.55) : S.card); ctx.globalAlpha = 0.9; ctx.fillText(S.ch, x + w / 2 + sway(0.5), y + 98); ctx.restore();
    if (q > 0.99) return; ctx.lineJoin = 'round'; path(ctx, E); ctx.strokeStyle = '#ff7a2c'; ctx.lineWidth = 6; ctx.stroke(); path(ctx, E); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2.4; ctx.stroke(); glow(ctx, x + w / 2, y + L, 110, '255,110,40', 0.5);
  }

  // ---------------- the cup ----------------
  /** solid gold, and the handles are two stickmen holding it up. bad: it's been dropped */
  function cup(bad) {
    return sheet(320, 330, 1.6, (g) => {
      const INK = bad ? '#1a0508' : '#2a1636', A = bad ? ['#7d3a22', '#c2662c', '#eda04a'] : ['#c4762f', '#f2b544', '#ffe79a']; g.translate(160, 322); if (bad) { g.rotate(0.1); }
      const ink = (w) => { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
      const men = () => { for (const d of [-1, 1]) for (const p of [0, 1]) { g.strokeStyle = p ? A[1] : INK; g.fillStyle = p ? A[1] : INK; g.lineWidth = p ? 11 : 18; path(g, [[d * 38, -92], [d * 62, -132], [d * 96, -152], [d * 100, -206]]); g.stroke(); path(g, [[d * 60, -92], [d * 84, -116], [d * 96, -152]]); g.stroke(); path(g, [[d * 100, -200], [d * 118, -232], [d * 92, -262]]); g.stroke(); path(g, [[d * 100, -200], [d * 84, -218], [d * 66, -222]]); g.stroke(); g.beginPath(); g.arc(d * 106, -228, p ? 14 : 18, 0, TAU); g.fill(); } };
      g.beginPath(); g.moveTo(-74, 0); g.lineTo(-66, -34); g.lineTo(66, -34); g.lineTo(74, 0); g.closePath(); g.fillStyle = bad ? '#2b0a10' : '#4a2c66'; g.fill(); ink(6); g.fillStyle = A[1]; g.beginPath(); g.rect(-34, -25, 68, 15); g.fill(); ink(3);
      men();
      const bowl = () => { g.beginPath(); g.moveTo(-88, -286); g.bezierCurveTo(-86, -190, -58, -140, -18, -122); g.lineTo(-14, -92); g.bezierCurveTo(-20, -66, -46, -62, -50, -36); g.lineTo(50, -36); g.bezierCurveTo(46, -62, 20, -66, 14, -92); g.lineTo(18, -122); g.bezierCurveTo(58, -140, 86, -190, 88, -286); g.closePath(); };
      bowl(); g.fillStyle = A[1]; g.fill(); g.save(); g.clip(); g.fillStyle = A[0]; g.beginPath(); g.moveTo(34, -290); g.bezierCurveTo(38, -200, 24, -140, 2, -118); g.lineTo(6, -30); g.lineTo(100, -30); g.lineTo(100, -290); g.fill(); g.fillStyle = A[2]; g.beginPath(); g.moveTo(-74, -286); g.bezierCurveTo(-72, -206, -54, -166, -34, -148); g.bezierCurveTo(-50, -176, -56, -220, -54, -286); g.fill();
      if (bad) { g.strokeStyle = INK; g.lineWidth = 6; path(g, [[22, -292], [6, -250], [26, -222], [2, -190], [14, -160], [-8, -130]]); g.stroke(); g.lineWidth = 3.4; path(g, [[26, -222], [54, -204], [58, -176]]); g.stroke(); path(g, [[2, -190], [-26, -178], [-40, -190]]); g.stroke(); } g.restore(); bowl(); ink(6);
      g.beginPath(); g.ellipse(0, -286, 90, 13, 0, 0, TAU); g.fillStyle = bad ? '#2b0a10' : '#8c4a28'; g.fill(); ink(6); g.beginPath(); g.ellipse(0, -289, 84, 9, 0, Math.PI, TAU); g.strokeStyle = A[2]; g.lineWidth = 3; g.stroke();
      if (!bad) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, R = i % 2 ? 14 : 33; g.lineTo(-2 + Math.cos(a) * R, -216 + Math.sin(a) * R); } g.closePath(); g.fillStyle = '#fff6d6'; g.fill(); ink(4.5); }
    });
  }

  // ---------------- the ones at the front ----------------
  const P2 = 1500, PH = 150;
  /** three deep behind the wall, in three drawings: 0 standing about, 1 and 2 beside themselves */
  function pit(N, k, S, bad) {
    return sheet(P2, PH + 10, 1.3, (g) => {
      g.translate(0, PH);
      for (let r = 2; r >= 0; r--) for (let i = 0; i < 33; i++) {
        const id = i + r * 41, x = i * 45.4 + (r % 2) * 22 + rnd(id, 11) * 9 + 6; if (x > P2 - 14 || x < 14 || (bad && r01(id, 12) < 0.34)) continue; const s = 74 + rnd(id, 13) * 5, y = 26 - r * 17, me = S[x < P2 / 2 ? 0 : 1], col = r ? N.pit2 : N.pit, f = x < P2 / 2 ? 1 : -1;
        const pose = k ? ((id + k) % 2 ? 'up' : 'up2') : id % 4 ? 'stand' : 'fold', j = k && (id + k) % 2 ? 9 : 0; man(g, x, y - j, s, pose, f, r === 2 ? css(mix(rgb(N.pit2), rgb(N.step), 0.6)) : col, 0.03, !bad && id % 5 === 0 ? { col: css(mix(me.card, [50, 32, 84], 0.18)), t: k * 0.3 } : null);
        const hy = y - j - s * 0.9; if (bad) { if (r01(id, 14) < 0.75) { g.fillStyle = '#ff6a3e'; g.fillRect(x + f * 2 - 5, hy, 3.6, 3.4); g.fillRect(x + f * 2 + 2, hy, 3.6, 3.4); } } else if (id % 5 === 2) { g.strokeStyle = css(mix(me.card, [50, 32, 84], 0.2)); g.lineWidth = 6; g.beginPath(); g.moveTo(x - 5, hy + 12); g.lineTo(x + 6, hy + 12); g.lineTo(x + 9 * f, hy + 26); g.stroke(); } // (a scarf)
      }
    });
  }
  /** the boards along the front, with it all going round on them */
  function boards(ctx, x0, x1, y, h, t, s, bad) {
    ctx.fillStyle = bad ? '#16050a' : '#1c1030'; ctx.fillRect(x0, y, x1 - x0, h); ctx.fillStyle = bad ? '#5c1a1e' : '#f2b544'; ctx.fillRect(x0, y, x1 - x0, 2.6); ctx.fillRect(x0, y + h - 2.6, x1 - x0, 2.6);
    ctx.font = Math.round(h * 0.62) + 'px ' + UI.PIXEL; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; if (h > 26) ctx.globalAlpha = 0.6; const [A, B] = s.S, W = [[bad ? 'NO MERCY' : 'GRAND FINAL', bad ? '#ff5a3c' : '#ffd76e'], [A.name || 'STICK LEGENDS', css(mix(A.card, [255, 255, 255], 0.35))], ['VS', bad ? '#ff5a3c' : '#ffffff'], [B.name || 'STICK LEGENDS', css(mix(B.card, [255, 255, 255], 0.35))]];
    if (!s.w || s.wh !== h) { s.wh = h; s.w = W.map((q) => ctx.measureText(q[0]).width + h * 1.5); } const T = s.w.reduce((a, b) => a + b, 0); let x = Math.floor((x0 + t * 34) / T) * T - t * 34;
    for (let i = 0; x < x1; i++) { const q = i % 4; if (x + s.w[q] > x0 && !(bad && (Math.floor((x + t * 34) / 60) * 7) % 5 === 0 && Math.floor(t * 9) % 4 === 0)) { ctx.fillStyle = W[q][1]; ctx.fillText(W[q][0], x, y + h * 0.54); ctx.fillRect(x + s.w[q] - h * 0.88, y + h * 0.42, h * 0.2, h * 0.2); } x += s.w[q]; }
    ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1;
  }

  function flame(ctx, x, y, s, t, cols) {
    for (let i = 0; i < 3; i++) { const k = 1 - i * 0.29, f = Math.floor(t * 12) + i * 3, a = rnd(f, x % 97) * 11 * s, b = rnd(f + 7, x % 89) * 7 * s; ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.moveTo(x - 17 * s * k, y); ctx.quadraticCurveTo(x - 27 * s * k, y - 24 * s * k, x - 9 * s * k + b, y - 46 * s * k); ctx.quadraticCurveTo(x - 4 * s * k, y - 40 * s * k, x + a, y - 84 * s * k); ctx.quadraticCurveTo(x + 6 * s * k + a * 0.4, y - 50 * s * k, x + 15 * s * k + b, y - 54 * s * k); ctx.quadraticCurveTo(x + 26 * s * k, y - 22 * s * k, x + 17 * s * k, y); ctx.fill(); }
  }
  const FIRE = ['#e8481a', '#ff9a1f', '#ffe878'], NEAR_P = 2300, NEAR = [{ x: 440, i: 0 }, { x: 1576, i: 1 }];
  /** the lighting towers. hard: they've come down, and what's left is on fire */
  function towers(ctx, cam, t, st, bad, k) {
    cam.layer(ctx, 0.72); const y = ly(556, 0.72), wild = st.hype || 0, LINE = bad ? '#0c0204' : '#160b26', FILL = bad ? '#2c0a10' : '#33214f', s = st.ground;
    tiled(cam, 0.72, NEAR_P, NEAR, 180, (m, x, n) => {
      const h = bad ? 250 - m.i * 70 : 372, w = 44, S = [], me = s.S[(m.i + (n & 1)) % 2]; ctx.save(); ctx.translate(x, y); if (bad) ctx.rotate(m.i ? -0.07 : 0.05);
      fillPoly(ctx, box(-w / 2, -h, 9, h + 8), FILL); fillPoly(ctx, box(w / 2 - 9, -h, 9, h + 8), FILL); S.push(box(-w / 2, -h, 9, h + 8), box(w / 2 - 9, -h, 9, h + 8)); const c = Math.floor(h / 42); for (let q = 0; q < c; q++) S.push([[-w / 2 + 9, -q * 42], [w / 2 - 9, -(q + 1) * 42]], [[w / 2 - 9, -q * 42], [-w / 2 + 9, -(q + 1) * 42]]);
      ctx.strokeStyle = LINE; ctx.lineWidth = 3.4;
      if (!bad) {
        glow(ctx, 0, -h - 22, 190, '255,226,160', 0.5); const p = [[-62, -h - 48], [62, -h - 48], [54, -h + 2], [-54, -h + 2], [-62, -h - 48]]; fillPoly(ctx, p, '#241539'); S.push(p); ctx.stroke(sketch('ft' + m.i, k, S, 1.5));
        for (let q = 0; q < 8; q++) { const lx = -39 + (q % 4) * 26, l = -h - 34 + (q >> 2) * 22; ctx.fillStyle = '#ffeeb8'; ctx.beginPath(); ctx.arc(lx, l, 8.5, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fffdf2'; ctx.beginPath(); ctx.arc(lx - 2, l - 2, 3.4, 0, TAU); ctx.fill(); }
        // a banner in their colours, and a fire that goes up when it's getting good
        const sw = (v) => Math.sin(t * 1.5 + x + v * 2.2) * 6 * v, P = [[-30, -h + 34]]; for (let q = 1; q <= 6; q++) P.push([-30 + sw(q / 6), -h + 34 + q * 24]); P.push([sw(1.1), -h + 200]); for (let q = 6; q >= 0; q--) P.push([30 + sw(q / 6), -h + 34 + q * 24]); path(ctx, P); ctx.closePath(); ctx.fillStyle = css(mix(me.card, [40, 20, 70], 0.16)); ctx.fill(); ctx.stroke(); if (me.ch) { ctx.font = '900 46px ' + UI.JP; ctx.textAlign = 'center'; ctx.fillStyle = css(me.ink); ctx.fillText(me.ch, sw(0.55), -h + 124); }
        const bx = m.i ? -70 : 70, up = U.clamp((wild - 0.3) * 1.8, 0.24, 1.25); glow(ctx, bx, -60 - up * 30, 90 + up * 90, '255,160,60', 0.6); flame(ctx, bx, -42, 0.5 + up * 0.75, t, FIRE); const b = [[bx - 30, -46], [bx + 30, -46], [bx + 17, -18], [bx + 22, 6], [bx - 22, 6], [bx - 17, -18], [bx - 30, -46]]; fillPoly(ctx, b, '#c4762f'); fillPoly(ctx, [[bx + 6, -46], [bx + 30, -46], [bx + 17, -18], [bx + 22, 6], [bx + 6, 6]], '#8c4a28'); ctx.stroke(sketch('fb' + bx, k, [b], 1.4));
      } else {
        S.push([[-w / 2, -h], [-w / 2 - 6, -h - 34]], [[w / 2, -h], [w / 2 + 16, -h - 26]], [[0, -h + 10], [6, -h - 44]]); ctx.stroke(sketch('xt' + m.i, k, S, 2.2)); const a = Math.sin(t * 1.4 + m.i * 2) * 0.16; // the lamps, by the one cable that's left
        ctx.save(); ctx.translate(w / 2 + 14, -h - 24); ctx.rotate(a); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 74); ctx.stroke(); ctx.translate(0, 74); ctx.rotate(0.3 + a); ctx.lineWidth = 3.4; ctx.fillStyle = '#1d070b'; ctx.beginPath(); ctx.rect(-40, 0, 80, 40); ctx.fill(); ctx.stroke(); for (let q = 0; q < 6; q++) { ctx.fillStyle = q === 4 ? '#ff9a5a' : '#3d1016'; ctx.beginPath(); ctx.arc(-24 + (q % 3) * 24, 11 + (q > 2 ? 18 : 0), 7, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.restore();
        glow(ctx, 0, -h - 20, 150, '255,110,40', 0.6); flame(ctx, -6, -h + 16, 0.95, t, FIRE); flame(ctx, m.i ? -54 : 62, 6, 0.8, t + 3, FIRE); fillPoly(ctx, [[-88, 8], [-66, -20], [-30, -12], [-10, -30], [26, -14], [58, -24], [90, 8]], '#1a0509'); ctx.stroke(sketch('xr' + m.i, k, [[[-88, 8], [-66, -20], [-30, -12], [-10, -30], [26, -14], [58, -24], [90, 8]]], 2));
      }
      ctx.restore();
    });
  }

  // ---------------- in the air ----------------
  /** paper coming down, in both colours and gold */
  function confetti(ctx, t, n, S, y0) {
    const C = [css(mix(S[0].card, [255, 255, 255], 0.12)), '#ffd76e', css(mix(S[1].card, [255, 255, 255], 0.12)), '#fff6dc'], B = [[], [], [], []];
    for (let i = 0; i < n; i++) { const sp = 46 + r01(i, 91) * 60, a = t * (2 + r01(i, 92) * 3) + i; B[i % 4].push([((r01(i, 93) * 1500 + Math.sin(t * 0.9 + i) * 34 + t * 12) % 1420) - 70, ((r01(i, 94) * 900 + t * sp) % 800) - 40 + (y0 || 0), 3.4 + r01(i, 95) * 3.4, Math.cos(a), a * 0.6]); }
    B.forEach((l, i) => { ctx.fillStyle = C[i]; ctx.beginPath(); for (const [x, y, s, c, a] of l) { const ux = Math.cos(a) * s, uy = Math.sin(a) * s, vx = -Math.sin(a) * s * 0.7 * c, vy = Math.cos(a) * s * 0.7 * c; ctx.moveTo(x - ux - vx, y - uy - vy); ctx.lineTo(x + ux - vx, y + uy - vy); ctx.lineTo(x + ux + vx, y + uy + vy); ctx.lineTo(x - ux + vx, y - uy + vy); } ctx.fill(); });
  }
  function embers(ctx, t, n, big) {
    for (const p of [0, 1]) { ctx.fillStyle = p ? '#ffd27a' : '#ff7434'; ctx.beginPath(); for (let i = p; i < n; i += 2) { const sp = 60 + r01(i, 96) * 110, x = ((r01(i, 97) * 1500 + Math.sin(t * (0.6 + r01(i, 98)) + i) * 40 + t * 22) % 1420) - 70, y = 760 - ((r01(i, 99) * 900 + t * sp) % 820), s = (1 + r01(i, 95) * 2.2) * big * (0.35 + y / 900); ctx.moveTo(x + s, y); ctx.arc(x, y, s, 0, TAU); } ctx.fill(); }
  }
  /** a light on each of them, from up in the roof, wherever they go */
  function spots(ctx, cam, st, a, up) {
    const s = st.ground; cam.world(ctx); cast(st).forEach((f, i) => {
      const d = i ? 1 : -1, x = f.x, y = Math.min(0, f.y), tx = x + d * 330, ty = -940, g = ctx.createLinearGradient(tx, ty, x, 0), L = s.S[i].light; g.addColorStop(0, 'rgba(' + L + ',0)'); g.addColorStop(0.35, 'rgba(' + L + ',' + a * 0.5 + ')'); g.addColorStop(1, 'rgba(' + L + ',' + a + ')');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(tx - 16, ty); ctx.lineTo(tx + 16, ty); ctx.lineTo(x + 96, y * up); ctx.lineTo(x - 96, y * up); ctx.fill();
    });
  }
  function pools(ctx, st, a) { const s = st.ground; if (!s) return; cast(st).forEach((f, i) => { ctx.save(); ctx.translate(f.x, 15); ctx.scale(1, 0.13); glow(ctx, 0, 0, 170, s.S[i].light, a); ctx.restore(); }); }
  /** both ends keep up with how their fighter's doing */
  function health(s, st, dt) { const C = cast(st); for (const i of [0, 1]) { const f = C[i] || C[0]; s.q[i] = U.damp(s.q[i], f ? U.clamp(f.hp / f.maxHp, 0, 1) : 1, 5, dt); } }
  const rowdy = (st, t) => ((st.hype || 0) > 0.42 ? 1 + (Math.floor(t * 6) % 2) : 0);

  // ---------------- THE GRAND FINAL ----------------
  const FLOOR = { ink: '#150d24', dark: ['#2a1c42', '#3b2a59'], num: '#a07fc4', key: '#ffffff', cut: '#ff4a4a', head: '#ffd76e', shade: '#5a5a86', edge: '#ffcf62' };
  let sky = null, rays = null;
  Looks.final = {
    bg(ctx, cam, t, st) {
      const k = Math.floor(performance.now() / 280) % 3, dt = since(st, t), s = set(st, false), hype = st.hype || 0; health(s, st, dt); cam.screen(ctx); ctx.lineCap = ctx.lineJoin = 'round';
      if (!sky) sky = sheet(640, 360, 1, (g) => { const q = g.createLinearGradient(0, 0, 0, 360); [[0, '#120c2c'], [0.2, '#2c1c56'], [0.42, '#6b3a80'], [0.62, '#d9785f'], [1, '#ffc880']].forEach((c) => q.addColorStop(c[0], c[1])); g.fillStyle = q; g.fillRect(0, 0, 640, 360); g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { g.globalAlpha = 0.25 + r01(i, 31) * 0.6; g.beginPath(); g.arc(r01(i, 32) * 640, r01(i, 33) * 100, 0.4 + r01(i, 34) * 0.7, 0, TAU); g.fill(); } });
      ctx.drawImage(sky, 0, 0, 640, 290, -10, -10, 1300, 596);
      works(ctx, st, s, dt);
      // the lights in the roof, sweeping about over the top of everybody
      for (let i = 0; i < 6; i++) { const x = 60 + i * 232, a = Math.sin(t * 0.37 + i * 1.9) * 0.42, w = 34; ctx.fillStyle = 'rgba(255,232,190,' + (0.055 + 0.05 * hype) + ')'; ctx.beginPath(); ctx.moveTo(x, 236); ctx.lineTo(x + Math.sin(a) * 420 - w, 236 - Math.cos(a) * 420); ctx.lineTo(x + Math.sin(a) * 420 + w, 236 - Math.cos(a) * 420); ctx.fill(); }
      // the stand: the crowd, the cards, and the roof over them
      cam.layer(ctx, 0.16); const y = ly(424, 0.16), im = s.crowd[rowdy(st, t)], one = [{ x: X1, w: P1 }], bob = Math.abs(Math.sin(t * 5)) * 3 * U.clamp((hype - 0.4) * 2, 0, 1);
      const [a, b] = tiled(cam, 0.16, P1, one, 20, (m, x) => {
        ctx.drawImage(im, x, y - H - ROOF, P1 + 0.7, H + ROOF + 10);
        s.S.forEach((S, i) => { if (!S.ch) return; const q = Math.ceil(s.q[i] * 46) / 46; if (!s.tifo[i] || s.tifo[i].q !== q) s.tifo[i] = { q, c: cards(S, q) }; ctx.drawImage(s.tifo[i].c, x + AT[i], y - H - PAD - bob, COLS * 7.4, H + PAD); });
      });
      boards(ctx, a - 30, b + 30, y, 26, t, s, false); ctx.fillStyle = '#5d3c72'; ctx.fillRect(a - 30, y + 26, b - a + 60, 900);
      // the cup, on a plinth of its own, with the light behind it
      cam.layer(ctx, 0.24); const cy = ly(474, 0.24); tiled(cam, 0.24, 1850, [{ x: 246, w: 180 }], 260, (m, x) => {
        glow(ctx, x + 90, cy - 170, 330, '255,214,120', 0.62 + 0.14 * Math.sin(t * 1.7)); if (!rays) rays = sheet(256, 256, 1, (g) => { const q = g.createRadialGradient(128, 128, 10, 128, 128, 128); q.addColorStop(0, 'rgba(255,236,170,0.42)'); q.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = q; for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 128, an - 0.1, an + 0.1); g.fill(); } }); ctx.save(); ctx.translate(x + 90, cy - 190); ctx.rotate(t * 0.09); ctx.drawImage(rays, -300, -300, 600, 600); ctx.restore();
        ctx.fillStyle = '#4b2d68'; ctx.strokeStyle = '#2a1636'; ctx.lineWidth = 3; for (const [w, h, o] of [[116, 60, 0], [88, 26, 60]]) { ctx.beginPath(); ctx.rect(x + 90 - w, cy - o - h, w * 2, h + 40); ctx.fill(); ctx.stroke(); } ctx.fillStyle = '#f2b544'; ctx.fillRect(x + 90 - 114, cy - 52, 228, 5);
        ctx.drawImage(s.cup, x + 90 - 113, cy - 86 - 227, 226, 233); const g = (t * 0.45) % 1.6; if (g < 0.5) { const q = Math.sin((g / 0.5) * Math.PI) * 15, sx = x + 44, sy = cy - 272; ctx.fillStyle = '#fffdf0'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const R = i % 2 ? q * 0.22 : q * 1.4; ctx.lineTo(sx + Math.cos((i * Math.PI) / 4) * R, sy + Math.sin((i * Math.PI) / 4) * R); } ctx.fill(); }
      });
      // the front rows, and the light coming up off the stage
      cam.layer(ctx, 0.4); const py = ly(516, 0.4), [c, d] = tiled(cam, 0.4, P2, [{ x: 0, w: P2 }], 20, (m, x) => { ctx.drawImage(s.front[rowdy(st, t)], x, py - PH + 6, P2 + 0.7, PH + 10); });
      ctx.fillStyle = '#38264f'; ctx.fillRect(c - 30, py + 14, d - c + 60, 900); boards(ctx, c - 30, d + 30, py + 8, 30, -t, s, false);
      cam.screen(ctx); const h = ctx.createLinearGradient(0, 330, 0, 590); h.addColorStop(0, 'rgba(255,196,130,0)'); h.addColorStop(1, 'rgba(255,206,146,0.55)'); ctx.fillStyle = h; ctx.fillRect(-10, 330, 1300, 400);
      towers(ctx, cam, t, st, false, k); spots(ctx, cam, st, 0.3, 1);
    },
    stage(ctx, cam, t, st, W) { SL.Arenas.Page.stage(ctx, cam, t, st, W, FLOOR); pools(ctx, st, 0.55); footlights(ctx, cam, t); },
    front(ctx, cam, t, st) {
      cam.screen(ctx); const s = st.ground, m = st.m, over = m && (m.phase === 'ko' || m.phase === 'result'); if (s) confetti(ctx, t, over ? 130 : 26 + Math.floor((st.hype || 0) * 26), s.S);
      const g = ctx.createRadialGradient(640, 400, 420, 640, 380, 880); g.addColorStop(0, 'rgba(18,8,40,0)'); g.addColorStop(1, 'rgba(18,8,40,0.5)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    },
  };
  /** fireworks, once it's over (and the odd one when it's close) */
  function works(ctx, st, s, dt) {
    const m = st.m, over = m && (m.phase === 'ko' || m.phase === 'result') && !(m.kill && !m.kill.done); s.fwT -= dt * (over ? 1 : (st.hype || 0) > 0.7 ? 0.25 : 0);
    if (s.fwT <= 0) { s.fwT = 0.3 + Math.random() * 0.4; s.fw.push({ x: 120 + Math.random() * 1040, y: 60 + Math.random() * 130, t: 0, s: Math.floor(Math.random() * 99), c: Math.random() < 0.7 ? s.S[Math.floor(Math.random() * 2)].light : '255,215,110' }); }
    for (const f of s.fw) { f.t += dt; const k = f.t / 1.7, R = 128 * (1 - (1 - Math.min(1, k * 1.5)) ** 3); if (k >= 1) continue; ctx.globalAlpha = 1 - k; for (const p of [0, 1]) { ctx.strokeStyle = p ? '#fffbe8' : 'rgb(' + f.c + ')'; ctx.lineWidth = 3.4 * (1 - k) + 0.6; ctx.beginPath(); for (let i = 0; i < 28; i++) if ((i % 3 === 0) === !!p) { const a = (i / 28) * TAU + rnd(f.s, i) * 0.12, q = R * (0.6 + r01(f.s, i) * 0.4), x = f.x + Math.cos(a) * q, y = f.y + Math.sin(a) * q + 80 * k * k; ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * 20 * (1 - k), y - Math.sin(a) * 20 * (1 - k)); } ctx.stroke(); } }
    ctx.globalAlpha = 1; if (s.fw.length) s.fw = s.fw.filter((f) => f.t < 1.7);
  }
  /** the roof: a long lip that follows the bowl round, with lamps along it. (k: which drawing of the crowd it's going on) */
  function roof(g, k) {
    g.fillStyle = '#1d1233'; g.beginPath(); for (let u = 0; u <= P1; u += 20) g.lineTo(u, top(u) - 50); for (let u = P1; u >= 0; u -= 20) g.lineTo(u, top(u) - 14); g.fill();
    g.fillStyle = 'rgba(28,14,54,0.5)'; g.beginPath(); for (let u = 0; u <= P1; u += 20) g.lineTo(u, top(u) - 14); for (let u = P1; u >= 0; u -= 20) g.lineTo(u, top(u) + 22); g.fill(); g.strokeStyle = '#4c3375'; g.lineWidth = 2; g.beginPath(); for (let u = 0; u < P1; u += 40) { g.moveTo(u, top(u) - 48); g.lineTo(u + 20, top(u + 20) - 16); g.lineTo(u + 40, top(u + 40) - 48); } g.stroke();
    g.strokeStyle = '#f2b544'; g.lineWidth = 3; g.beginPath(); for (let u = 0; u <= P1; u += 20) g.lineTo(u, top(u) - 50); g.stroke();
    for (let u = 40; u < P1; u += 80) { glow(g, u, top(u) - 14, 46, '255,232,180', 0.5 + 0.1 * ((u / 80 + k) % 2 | 0)); g.fillStyle = '#fff8e0'; g.fillRect(u - 13, top(u) - 19, 26, 7); }
  }
  /** a row of lamps along the front of the stage, running out from the middle */
  function footlights(ctx, cam, t) {
    const v = cam.view(), a = Math.floor(v.x0 / 52), b = Math.ceil(v.x1 / 52); for (const on of [0, 1]) { ctx.fillStyle = on ? '#fff3c4' : '#8a5f3a'; ctx.beginPath(); for (let i = a; i <= b; i++) if ((((i - Math.floor(t * 5)) % 4) + 4) % 4 === 0 === !!on) { ctx.moveTo(i * 52 + 5, 15); ctx.arc(i * 52, 15, on ? 5 : 3.6, 0, TAU); } ctx.fill(); }
  }

  // ---------------- AND ON HARD ----------------
  const BURNT = { ink: '#0c0305', dark: ['#260a0f', '#381015'], num: '#8c3c36', key: '#ffe3c8', cut: '#ff3b30', head: '#ff8a3c', shade: '#6a4a4e', edge: '#7e1f1c', gone: 0.2 };
  let dusk = null;
  Looks.hardFinal = {
    bg(ctx, cam, t, st) {
      const k = Math.floor(performance.now() / 220) % 3, dt = since(st, t), s = set(st, true), hype = st.hype || 0; health(s, st, dt); cam.screen(ctx); ctx.lineCap = ctx.lineJoin = 'round';
      if (!dusk) dusk = sheet(640, 360, 1, (g) => { const q = g.createLinearGradient(0, 0, 0, 360); [[0, '#16050a'], [0.2, '#4a0f18'], [0.42, '#a32a22'], [0.62, '#ee6a2e'], [1, '#ffb35c']].forEach((c) => q.addColorStop(c[0], c[1])); g.fillStyle = q; g.fillRect(0, 0, 640, 360); });
      ctx.drawImage(dusk, 0, 0, 640, 290, -10, -10, 1300, 596);
      // the sun's gone out behind its head
      cam.layer(ctx, 0.05); const x = pinned(cam, 0.05), y = ly(334, 0.05), R = 134, sy = y - 104, gz = gaze(st, cam, dt); glow(ctx, x, sy, 380, '255,120,50', 0.75);
      for (const [q, col] of [[0, '#ff7a2c'], [1, '#ffe08a']]) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i <= 72; i++) { const a = (i / 72) * TAU + t * 0.05 * (q ? -1 : 1), z = R + (q ? 5 : 16) + (i % 2 ? 0 : (q ? 9 : 34) * (0.45 + r01(i, 21 + q)) * (0.8 + 0.2 * Math.sin(t * 3 + i * 1.7))); ctx.lineTo(x + Math.cos(a) * z, sy + Math.sin(a) * z); } ctx.fill(); }
      ctx.fillStyle = '#5c1018'; ctx.beginPath(); ctx.arc(x, sy, R, 0, TAU); ctx.fill();
      cam.screen(ctx); smoke(ctx, t, k); cam.layer(ctx, 0.05);
      // (its hands go up and down with the top of the wall)
      const zz = (1 + (cam.Z - 1) * 0.05) / (1 + (cam.Z - 1) * 0.16), G = [-322, 330].map((d, i) => { const u = (x + d - cam.x * 0.05) * zz + cam.x * 0.16 - X1, w = ly(436, 0.05) + top(u) * worn(u) + 14; st.grip = st.grip || []; return [x + d, (st.grip[i] = st.grip[i] === undefined ? w : U.damp(st.grip[i], w, 6, dt))]; });
      const it = { s: 1.3, col: '#1b060b', line: '#4b1018', eye: '255,176,60', mouth: 0.42 + 0.58 * U.clamp(hype, 0, 1), grip: G, hands: false }; giant(ctx, x, y + 16, it, gz, t, k);
      // what's left of the stand. It's got hold of it
      cam.layer(ctx, 0.16); const yy = ly(436, 0.16), im = s.crowd[rowdy(st, t)], [a, b] = tiled(cam, 0.16, P1, [{ x: X1, w: P1 }], 20, (m, X) => { ctx.drawImage(im, X, yy - H - ROOF, P1 + 0.7, H + ROOF + 10); });
      cam.layer(ctx, 0.05); hands(ctx, Object.assign({}, it, { line: '#5a141b', grip: it.grip.map(([p, q]) => [p, q + 8]) })); cam.layer(ctx, 0.16);
      tiled(cam, 0.16, P1, [{ x: X1, w: P1 }], 20, (m, X) => { s.S.forEach((S, i) => flag(ctx, S, X + (i ? P1 - 118 - 178 : 118), yy - H + 50, s.q[i], t)); for (const [u, z] of [[372, 0.62], [540, 0.4], [712, 0.5], [902, 0.7]]) { glow(ctx, X + u, yy - 60, 100, '255,120,40', 0.45); flame(ctx, X + u, yy + 2, z, t + u, FIRE); } });
      boards(ctx, a - 30, b + 30, yy, 24, t * 0.6, s, true); ctx.fillStyle = '#5a1719'; ctx.fillRect(a - 30, yy + 24, b - a + 60, 900);
      // the cup. Something's burning in it
      cam.layer(ctx, 0.24); const cy = ly(484, 0.24); tiled(cam, 0.24, 1850, [{ x: 446, w: 180 }], 260, (m, X) => {
        const S = [[-128, 40], [-120, -20], [-86, -44], [-60, -34], [-34, -58], [40, -52], [66, -26], [104, -30], [126, 40]].map(([p, q]) => [X + 90 + p, cy + q]); fillPoly(ctx, S, '#2b0a10'); ctx.strokeStyle = '#140408'; ctx.lineWidth = 3; path(ctx, S); ctx.stroke(); ctx.save(); ctx.translate(X + 84, cy - 24); ctx.rotate(0.2); glow(ctx, 14, -160, 170, '255,140,50', 0.7); flame(ctx, 16, -140, 0.8, t, FIRE); ctx.drawImage(s.cup, -80, -161, 160, 165); ctx.restore(); fillPoly(ctx, [[X - 6, cy + 30], [X + 30, cy - 26], [X + 70, cy - 12], [X + 112, cy - 34], [X + 160, cy + 30]], '#1d070b');
      });
      cam.layer(ctx, 0.4); const py = ly(518, 0.4), [c, d] = tiled(cam, 0.4, P2, [{ x: 0, w: P2 }], 20, (m, X) => { ctx.drawImage(s.front[rowdy(st, t)], X, py - PH + 6, P2 + 0.7, PH + 10); for (const u of [190, 640, 1130]) { ctx.strokeStyle = '#1a0509'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(X + u, py); ctx.lineTo(X + u + 8, py - 96); ctx.stroke(); glow(ctx, X + u + 8, py - 112, 70, '255,130,50', 0.6); flame(ctx, X + u + 8, py - 92, 0.42, t + u, FIRE); } });
      ctx.fillStyle = '#2f0b11'; ctx.fillRect(c - 30, py + 10, d - c + 60, 900); ctx.fillStyle = '#140408'; ctx.fillRect(c - 30, py + 8, d - c + 60, 3);
      cam.screen(ctx); const h = ctx.createLinearGradient(0, 330, 0, 590); h.addColorStop(0, 'rgba(255,120,60,0)'); h.addColorStop(1, 'rgba(255,146,84,0.62)'); ctx.fillStyle = h; ctx.fillRect(-10, 330, 1300, 400);
      towers(ctx, cam, t, st, true, k);
    },
    stage(ctx, cam, t, st, W) {
      SL.Arenas.Page.stage(ctx, cam, t, st, W, BURNT); const v = cam.view();
      // it's split open, and it's hot down there
      for (const p of [0, 1]) { ctx.strokeStyle = p ? '#ffc05a' : '#e8481a'; ctx.lineWidth = p ? 2 : 6; ctx.globalAlpha = p ? 0.6 + 0.3 * Math.sin(t * 2.1) : 0.62; ctx.beginPath(); for (let i = Math.floor(v.x0 / 330) - 1; i <= Math.ceil(v.x1 / 330); i++) { let x = i * 330 + r01(i, 51) * 200, y = 5; ctx.moveTo(x, y); for (let q = 0; q < 6; q++) { x += rnd(i * 9 + q, 52) * 46; y += 13 + r01(i * 9 + q, 53) * 22; ctx.lineTo(x, y); if (q === 2) { const z = x + rnd(i, 54) * 70; ctx.lineTo(z, y + 24); ctx.moveTo(x, y); } } } ctx.stroke(); } ctx.globalAlpha = 1;
    },
    front(ctx, cam, t, st) {
      cam.screen(ctx); embers(ctx, t, 44 + Math.floor((st.hype || 0) * 30), 1.25); const g = ctx.createRadialGradient(640, 390, 390, 640, 380, 850); g.addColorStop(0, 'rgba(20,3,6,0)'); g.addColorStop(1, 'rgba(20,3,6,0.62)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    },
  };
  /** smoke going over, in the same hand as the storm */
  function smoke(ctx, t, k) {
    ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { const x = ((i * 231 + t * (12 + i * 2)) % 1760) - 240, y = 14 + (i * 37) % 62, w = 130 + (i * 53) % 80; ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(28,6,11,0.8)'; ctx.beginPath(); ctx.ellipse(0, 0, w, 40, 0, 0, TAU); ctx.ellipse(w * 0.4, 14, w * 0.5, 34, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#3f0d14'; ctx.stroke(Looks.kit.scribble(i * 5 + 300, k, w * 0.9, 16, 11, 24)); ctx.restore(); }
  }
})();
