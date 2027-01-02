/* =====================================================================
   EPIC FIGHTS, the places (a Settings toggle; the fight itself is epic.js)
   Where you can be knocked to: the badlands, the rooftops, the last
   station, the moon. Each is a look for the plane (arenas.js), in the
   page's own hand, with the page's own floor in its own colours, and has
   the things standing about in it that people get put through.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, D = SL.Doodle, UI = SL.UI, TAU = Math.PI * 2, { sin, cos, min, max, abs, floor } = Math, ly = SL.Camera.ly, Looks = SL.Arenas.Looks, Page = SL.Arenas.Page, { sketch, box, fillPoly, man, r01, tiled, cast, main } = Page.kit;
  const boil = () => floor(performance.now() / 280) % 3;
  /** a drawn thing: filled, then gone round by hand. F: [[points, colour], ...], L: loose lines on top */
  function ob(ctx, key, k, F, line, lw, L) { for (const [q, c] of F) if (c) fillPoly(ctx, q, c); ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(sketch('e' + key, k, F.map((q) => q[0].concat([q[0][0]])).concat(L || []), 2)); }
  const grad = (ctx, cam, S) => { cam.screen(ctx); const g = ctx.createLinearGradient(0, 0, 0, 720); for (const [a, c] of S) g.addColorStop(a, c); ctx.fillStyle = g; ctx.fillRect(-10, -10, 1300, 740); };
  const disc = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const glow = (ctx, x, y, r, rgb, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  const ground = (ctx, a, b, y, c, l) => { ctx.fillStyle = c; ctx.fillRect(a - 60, y, b - a + 120, 900); if (l) { ctx.fillStyle = l; ctx.fillRect(a - 60, y - 1.5, b - a + 120, 3); } };
  /** a flat-bottomed cloud */
  function cloud(ctx, x, y, w, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w, y); for (let i = 0; i < 6; i++) { const a = x - w + (i + 0.5) * (w / 3), r = (w / 4.2) * (0.7 + 0.6 * sin((i + 0.5) * 0.52)); ctx.arc(a, y, r, Math.PI, 0); } ctx.lineTo(x + w, y); ctx.fill(); }
  const list = (P, step, seed, fn) => { const o = []; let x = 0, i = 0; while (x < P - step * 0.55) { i++; const m = fn(i, (n) => r01(seed + i * 7, n)); m.x = x; m.i = i; o.push(m); x += m.w + (m.gap || 0); } return o; };
  /** the people who've followed the fight all the way here */
  function fan(ctx, st, t, x, y, id, s, col, sit) { const h = st.hype || 0, wild = h > 0.35 + r01(id, 8) * 0.4, j = wild ? abs(sin(t * (7 + r01(id, 2) * 3) + id)) * s * 0.2 : 0, C = cast(st), who = C.length ? C[id % C.length] : null; man(ctx, x, y - (sit ? 0 : j), s, sit ? ((floor(t * 2) + id) % 2 ? 'sit' : 'sit2') : wild ? (floor(t * 7 + id) % 4 < 2 ? 'up' : 'up2') : id % 3 ? 'stand' : 'fold', id % 2 ? 1 : -1, col, 0.03, who && !sit && id % 3 === 0 ? { col: main(who), t } : null); }

  const PLACES = {};
  const place = (id, o) => { o.id = id; o.look = 'epic_' + id; PLACES[id] = o; Looks[o.look] = { bg: o.bg, stage: o.stage || ((ctx, cam, t, st, W) => Page.stage(ctx, cam, t, st, W, o.pal)), front: o.front || (() => {}) }; };

  // =====================================================================
  // THE BADLANDS: nobody lives here. That's what it's for
  // =====================================================================
  const mesa = (w, h, r) => [[0, 6], [w * 0.1, -h * 0.34], [w * 0.14, -h * 0.4], [w * (0.2 + r * 0.06), -h * 0.93], [w * 0.25, -h], [w * 0.76, -h], [w * (0.8 - r * 0.05), -h * 0.9], [w * 0.87, -h * 0.42], [w * 0.91, -h * 0.36], [w, 6]];
  const spire = (w, h, r) => [[0, 6], [w * 0.2, -h * 0.28], [w * 0.28, -h * 0.66], [w * 0.1, -h * 0.76], [w * 0.14, -h * 0.94], [w * 0.36, -h], [w * 0.74, -h * 0.98], [w * 0.95, -h * (0.86 - r * 0.05)], [w * 0.84, -h * 0.74], [w * 0.7, -h * 0.62], [w * 0.78, -h * 0.26], [w, 6]];
  const strata = (w, h, n, a, b) => { const o = []; for (let i = 1; i <= n; i++) { const y = -h * (i / (n + 1)); o.push([[w * (a + 0.02 * (i % 2)), y], [w * (a + 0.18 + 0.05 * (i % 3)), y + 3]]); o.push([[w * (b - 0.16), y + 8], [w * b, y + 6]]); } return o; };
  const CF = list(2200, 300, 3, (i, r) => ({ w: 200 + r(1) * 190, h: 80 + r(2) * 170, gap: 20 + r(3) * 110, r: r(4) })), CM = list(2500, 420, 9, (i, r) => ({ w: i % 3 === 1 ? 300 : 120 + r(1) * 70, h: i % 3 === 1 ? 150 + r(2) * 60 : 230 + r(2) * 190, gap: 190 + r(3) * 190, r: r(4), big: i % 3 === 1, n: i })), CN = [{ x: 220, w: 80, kind: 'cactus' }, { x: 1060, w: 190, kind: 'rock' }, { x: 1830, w: 120, kind: 'skull' }];
  place('canyon', {
    name: 'THE BADLANDS', sub: 'nothing out here to break. much', rgb: '226,160,106', dust: '228,188,142', rock: ['#e2a06a', '#c98352', '#8a4c28'],
    pal: { ink: '#3b1c10', dark: ['#522a19', '#643521'], num: '#a87350', key: '#ffeccd', cut: '#ff4a2e', head: '#ffb13d', edge: '#24100a', shade: '#8a6a50' },
    bg(ctx, cam, t, st) {
      const k = boil(); grad(ctx, cam, [[0, '#8fd0dd'], [0.4, '#cfe8dc'], [0.66, '#fdf0cf'], [1, '#fbe0b0']]); cam.layer(ctx, 0.04); const cx = cam.x * 0.04; glow(ctx, cx + 250, ly(210, 0.04), 330, '255,250,220', 0.9); disc(ctx, cx + 250, ly(210, 0.04), 74, '#fffdf0');
      for (let i = 0; i < 6; i++) cloud(ctx, cx + ((i * 331 + t * (5 + i)) % 1900) - 950, ly(120 + ((i * 57) % 170), 0.04), 60 + (i % 3) * 34, 'rgba(255,255,255,0.75)');
      // somebody else's fight, a long way off: two dots, and the rings when they meet
      { const q = t * 0.9, n = floor(q), u = q - n, P = (i) => [cx - 300 + r01(i, 3) * 420, ly(110 + r01(i, 5) * 190, 0.04)], a = P(n), b = P(n + 1), e = min(1, u * 2.6), e2 = e * e * (3 - 2 * e); ctx.lineCap = 'round'; for (const s of [-1, 1]) { const o = (1 - e2) * 130 * s * (e < 1 ? sin(e * Math.PI) : 0), x = U.lerp(a[0], b[0], e2) + o, y = U.lerp(a[1], b[1], e2) + abs(o) * 0.4; ctx.strokeStyle = s < 0 ? '#e2574a' : '#3d6fd6'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (b[0] - a[0]) * 0.07 * (1 - e2) - 2, y - (b[1] - a[1]) * 0.07 * (1 - e2)); ctx.stroke(); } if (u > 0.38 && u < 0.8) { const w = (u - 0.38) / 0.42; ctx.strokeStyle = `rgba(255,255,255,${1 - w})`; ctx.lineWidth = 5 * (1 - w) + 1; ctx.beginPath(); ctx.arc(b[0], b[1], 10 + w * 62, 0, TAU); ctx.stroke(); } }
      cam.layer(ctx, 0.12); let y = ly(486, 0.12); let [a, b] = tiled(cam, 0.12, 2200, CF, 60, (m, x) => { ctx.save(); ctx.translate(x, y); ob(ctx, 'cf' + m.i, k, [[mesa(m.w, m.h, m.r), '#f2cda0']], '#dba877', 2.2, strata(m.w, m.h, 4, 0.16, 0.84)); ctx.restore(); }); ground(ctx, a, b, y, '#f4d6a8', '#dba877');
      cam.layer(ctx, 0.38); y = ly(530, 0.38); [a, b] = tiled(cam, 0.38, 2500, CM, 90, (m, x, n) => {
        ctx.save(); ctx.translate(x, y); const P = m.big ? mesa(m.w, m.h, m.r) : spire(m.w, m.h, m.r), h = m.h, w = m.w; ob(ctx, 'cm' + m.i, k, [[P, '#e6ab74']], '#a8673a', 3, strata(w, h, m.big ? 4 : 6, m.big ? 0.16 : 0.24, m.big ? 0.86 : 0.74)); ctx.save(); ctx.globalAlpha = 0.3; fillPoly(ctx, m.big ? [[w * 0.66, -h], [w * 0.76, -h], [w * 0.8, -h * 0.9], [w * 0.87, -h * 0.42], [w, 4], [w * 0.72, 4]] : [[w * 0.56, -h * 0.98], [w * 0.74, -h * 0.98], [w * 0.95, -h * 0.84], [w * 0.7, -h * 0.62], [w * 0.78, -h * 0.26], [w, 4], [w * 0.6, 4]], '#a04e2a'); ctx.restore(); ctx.restore();
        if (m.big) for (let i = 0; i < 4; i++) fan(ctx, st, t, x + w * (0.34 + i * 0.11), y - h + 1, m.n * 9 + i + n, 48, '#b07a50', i === 1);
      }); ground(ctx, a, b, y, '#edbd86', '#a8673a');
      cam.layer(ctx, 0.7); y = ly(554, 0.7); tiled(cam, 0.7, 2600, CN, 160, (m, x) => {
        ctx.save(); ctx.translate(x, y); if (m.kind === 'cactus') ob(ctx, 'cnc', k, [[[[24, 8], [22, -150], [34, -164], [48, -150], [46, 8]], '#9fb36a'], [[[46, -60], [70, -62], [72, -104], [84, -104], [84, -48], [46, -42]], '#9fb36a'], [[[22, -84], [4, -84], [2, -120], [-10, -120], [-10, -68], [22, -66]], '#9fb36a']], '#4f5d2a', 3.4, [[[32, -140], [32, -10]], [[39, -130], [39, -20]]]);
        else if (m.kind === 'rock') ob(ctx, 'cnr', k, [[[[-10, 8], [6, -46], [52, -82], [110, -74], [160, -36], [188, 8]], '#d48f5a'], [[[110, -74], [160, -36], [188, 8], [122, 8]], '#b8713f']], '#7c4424', 3.6, [[[40, -50], [62, -20]], [[62, -20], [56, 4]]]);
        else { ob(ctx, 'cns', k, [[[[0, 6], [4, -34], [24, -60], [60, -64], [88, -42], [92, -18], [70, -12], [66, 6]], '#fff3dc'], [[[24, -56], [-6, -84], [-20, -74], [6, -40]], '#fff3dc'], [[[72, -56], [104, -84], [116, -72], [88, -38]], '#fff3dc']], '#8a6a4a', 3.4); disc(ctx, 30, -32, 8, '#5c3a22'); disc(ctx, 66, -32, 8, '#5c3a22'); } ctx.restore();
      });
    },
    front(ctx, cam, t) { cam.screen(ctx); ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = ((i * 173 + t * (420 + i * 31) - cam.x * 0.5) % 1500 + 1500) % 1500 - 110, y = 450 + ((i * 47) % 230); ctx.strokeStyle = `rgba(255,226,178,${0.14 + 0.1 * (i % 3)})`; ctx.lineWidth = 2 + (i % 3); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60 + (i % 4) * 26, y + 2); ctx.stroke(); } },
    things: [
      { id: 'spire', w: 120, h: 300, draw(c, k) { ob(c, 'ts', k, [[spire(120, 300, 0.4).map(([x, y]) => [x - 60, y]), '#dc965f']], '#7c4424', 3.4, strata(120, 300, 6, 0.24, 0.74).map((l) => l.map(([x, y]) => [x - 60, y]))); } },
      { id: 'arch', w: 250, h: 210, draw(c, k) { ob(c, 'ta', k, [[[[-125, 6], [-118, -140], [-70, -204], [60, -210], [116, -150], [125, 6], [66, 6], [58, -96], [10, -138], [-40, -120], [-62, 6]], '#dc965f']], '#7c4424', 3.4, [[[-110, -110], [-76, -106]], [[-60, -176], [20, -184]], [[74, -120], [112, -116]], [[-112, -50], [-72, -52]]]); } },
      { id: 'wreck', w: 190, h: 92, draw(c, k) { ob(c, 'tw', k, [[[[-95, -14], [-90, -48], [-40, -54], [-22, -88], [44, -88], [62, -52], [92, -44], [95, -14]], '#a9a08c'], [[[-14, -56], [-4, -78], [14, -78], [14, -56]], '#f7e6c0'], [[[22, -56], [22, -78], [38, -78], [50, -56]], '#f7e6c0']], '#5c4a38', 3.4, [[[18, -50], [18, -18]], [[-70, -34], [-50, -34]]]); for (const x of [-54, 56]) { disc(c, x, -12, 19, '#4a3a2c'); disc(c, x, -12, 8, '#a9a08c'); } } },
    ],
    film: { kind: 'rock', fill: '#dc965f', dark: '#5c2c16', line: '#7c4424' },
  });

  // =====================================================================
  // THE ROOFTOPS: a long way up, at the end of the day
  // =====================================================================
  const RF = list(2000, 110, 21, (i, r) => ({ w: 54 + r(1) * 80, h: 90 + r(2) * 260, gap: -4, top: floor(r(3) * 4) })), RM = list(2400, 260, 33, (i, r) => ({ w: 130 + r(1) * 120, h: i % 3 === 0 ? 120 + r(2) * 40 : 190 + r(2) * 230, gap: 60 + r(3) * 130, flat: i % 3 === 0, n: i, sign: i % 4 === 1 }));
  const NEON = ['闘', '拳', '夜', '楽'];
  place('roofs', {
    name: 'THE ROOFTOPS', sub: 'forty floors up. mind the edge', rgb: '255,170,120', dust: '200,160,190', rock: ['#5a4a86', '#3d3266', '#1b1533'],
    pal: { ink: '#171229', dark: ['#2b2347', '#382d5a'], num: '#8f7fc0', key: '#ffe9c2', cut: '#ff4d6a', head: '#ffb25c', edge: '#0c0918', shade: '#6a5f8c' },
    bg(ctx, cam, t, st) {
      const k = boil(); grad(ctx, cam, [[0, '#3a2c6e'], [0.26, '#8a4d90'], [0.5, '#f0806e'], [0.68, '#ffc27d'], [1, '#ffdca8']]); cam.layer(ctx, 0.04); const cx = cam.x * 0.04, sy = ly(430, 0.04); glow(ctx, cx - 90, sy, 480, '255,236,180', 0.8); disc(ctx, cx - 90, sy, 168, '#fff0c4'); ctx.fillStyle = 'rgba(255,170,110,0.5)'; for (let i = 0; i < 6; i++) ctx.fillRect(cx - 270, sy - 34 + i * 30, 360, 4 + i * 2.4);
      for (let i = 0; i < 7; i++) cloud(ctx, cx + ((i * 287 + t * (6 + i)) % 1900) - 950, ly(70 + ((i * 61) % 210), 0.04), 76 + (i % 3) * 44, i % 2 ? 'rgba(255,190,160,0.5)' : 'rgba(120,70,140,0.35)');
      cam.layer(ctx, 0.12); let y = ly(540, 0.12), [a, b] = tiled(cam, 0.12, 2000, RF, 40, (m, x) => { const { w, h, i } = m, S = [[box(0, -h, w, h + 400), '#a75a8e']]; if (m.top === 1) S.push([box(w * 0.25, -h - 24, w * 0.5, 24), '#a75a8e']); ctx.save(); ctx.translate(x, y); ob(ctx, 'rf' + i, k, S, '#8a4580', 2, m.top === 2 ? [[[w / 2, -h], [w / 2, -h - 56]]] : []); ctx.fillStyle = 'rgba(255,222,150,0.75)'; for (let r = 0; r * 22 + 20 < h + 60; r++) for (let c = 0; c < floor(w / 17); c++) if (r01(i * 31 + r, c) > 0.55) ctx.fillRect(8 + c * 17, -h + 12 + r * 22, 8, 11); ctx.restore(); });
      for (let i = 0; i < 9; i++) cloud(ctx, a + ((i * 239 + t * 9) % (b - a + 400)) - 200, y - 12 + (i % 3) * 22, 110, 'rgba(255,214,176,0.9)'); ctx.fillStyle = 'rgba(255,206,164,0.95)'; ctx.fillRect(a - 60, y + 6, b - a + 120, 800);
      // who's paying for all this
      { cam.layer(ctx, 0.2); const bx = cam.x * 0.2 + ((t * 16) % 1900) - 950, by = ly(150, 0.2) + sin(t * 0.7) * 7; ctx.save(); ctx.translate(bx, by); ob(ctx, 'blimp', k, [[[[86, 34], [70, 54], [-30, 54], [-44, 34]], '#3d3266'], [[[-118, -2], [-158, -34], [-166, 0], [-158, 34]], '#e2574a'], [[[-130, 0], [-90, -32], [-20, -46], [60, -42], [118, -20], [134, 0], [118, 20], [60, 40], [-20, 44], [-90, 30]], '#fff1da']], '#4a2f5e', 3); D.title(ctx, floor(t / 3) % 2 ? 'FIGHT!' : 'LIVE', 2, 14, 42, { color: '#e2574a', outer: false, wide: 1.05 }); ctx.restore(); }
      cam.layer(ctx, 0.38); y = ly(560, 0.38); [a, b] = tiled(cam, 0.38, 2400, RM, 90, (m, x, n) => {
        const { w, h, i } = m; ctx.save(); ctx.translate(x, y); const S = [[box(0, -h, w, h + 500), '#5b3c78'], [box(-7, -h - 9, w + 14, 12), '#6c4a8c']]; if (!m.flat) S.push([box(w * 0.58, -h - 42, w * 0.26, 34), '#5b3c78']); ob(ctx, 'rm' + i, k, S, '#332048', 3, m.flat ? [] : [[[w * 0.25, -h - 9], [w * 0.25, -h - 92]], [[w * 0.14, -h - 60], [w * 0.36, -h - 60]]]);
        for (let r = 0; r * 34 + 30 < h + 40; r++) for (let c = 0; c < floor((w - 16) / 28); c++) { const on = r01(i * 17 + r, c + 3); ctx.fillStyle = on > 0.5 ? (on > 0.9 && floor(t * 2 + r) % 5 === 0 ? '#5f4482' : '#ffd88c') : '#48305f'; ctx.fillRect(14 + c * 28, -h + 18 + r * 34, 15, 20); } if (!m.flat) { disc(ctx, w * 0.25, -h - 94, 4, floor(t * 1.4 + i) % 2 ? '#ff4d5e' : '#7a2c46'); }
        if (m.sign) { const on = sin(t * 9 + i) > -0.94, c = ['#ff5d8f', '#5de0ff', '#ffe066'][i % 3]; ctx.fillStyle = '#21152f'; ctx.fillRect(w - 6, -h + 30, 46, 128); ctx.strokeStyle = on ? c : '#4a3a5c'; ctx.lineWidth = 3; ctx.strokeRect(w - 6, -h + 30, 46, 128); ctx.fillStyle = on ? c : '#4a3a5c'; ctx.font = '900 34px ' + UI.JP; ctx.textAlign = 'center'; for (let q = 0; q < 3; q++) ctx.fillText(NEON[(i + q) % 4], w + 17, -h + 70 + q * 40); }
        ctx.restore(); if (m.flat) for (let q = 0; q < 4; q++) fan(ctx, st, t, x + w * (0.16 + q * 0.22), y - h - 9, i * 9 + q + n, 52, '#2c1a40', q === 2);
      }); ctx.fillStyle = 'rgba(70,40,96,0.55)'; ctx.fillRect(a - 60, y, b - a + 120, 800);
    },
    front(ctx, cam, t) { cam.screen(ctx); const g = ctx.createLinearGradient(0, 430, 0, 600); g.addColorStop(0, 'rgba(255,190,130,0)'); g.addColorStop(1, 'rgba(255,190,130,0.16)'); ctx.fillStyle = g; ctx.fillRect(0, 430, 1280, 170); void t; },
    things: [
      { id: 'tank', w: 130, h: 250, draw(c, k) { ob(c, 'tt', k, [[[[-56, -96], [-60, -204], [60, -204], [56, -96]], '#8a5c8e'], [[[-70, -202], [0, -250], [70, -202]], '#6c4a8c']], '#2a1a3e', 3.4, [[[-50, -96], [-58, 0]], [[50, -96], [58, 0]], [[-54, -50], [54, -50]], [[-54, -50], [50, -96]], [[54, -50], [-50, -96]], [[-58, -130], [57, -130]], [[-59, -168], [59, -168]]]); } },
      { id: 'board', w: 250, h: 250, draw(c, k, t) { ob(c, 'tb', k, [[box(-122, -248, 244, 144), '#2c2046']], '#150e26', 3.6, [[[-90, -104], [-90, 0]], [[90, -104], [90, 0]], [[-90, -6], [90, -100]], [[90, -6], [-90, -100]]]); const on = sin(t * 7) > -0.9; c.strokeStyle = on ? '#5de0ff' : '#3a4a66'; c.lineWidth = 3; c.strokeRect(-110, -236, 220, 120); D.title(c, 'K.O.', 0, -148, 78, { color: on ? '#ff5d8f' : '#5a3a56', outer: false, wide: 1.1 }); } },
      { id: 'ac', w: 150, h: 96, draw(c, k, t) { ob(c, 'tc', k, [[box(-74, -90, 148, 84), '#8d7fae'], [box(-66, -6, 20, 8), '#3d3266'], [box(46, -6, 20, 8), '#3d3266']], '#2a1a3e', 3.4, [[[20, -74], [62, -74]], [[20, -60], [62, -60]], [[20, -46], [62, -46]]]); disc(c, -28, -48, 30, '#4a3c70'); c.strokeStyle = '#cabfe6'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 4; i++) { const a = t * 9 + i * TAU / 4; c.moveTo(-28, -48); c.lineTo(-28 + cos(a) * 24, -48 + sin(a) * 24); } c.stroke(); } },
    ],
    film: { kind: 'tower', fill: '#5b3c78', dark: '#1a1028', line: '#2a1a3e', win: ['#ffd88c', '#48305f'] },
  });

  // =====================================================================
  // THE LAST STATION: under everything. The trains still run
  // =====================================================================
  const TRAIN = 8.5;
  place('station', {
    name: 'THE LAST STATION', sub: 'please stand behind the line', rgb: '150,214,190', dust: '190,200,190', rock: ['#dfe7dd', '#a9bcae', '#3f5a50'],
    pal: { ink: '#15211e', dark: ['#25352f', '#2f433b'], num: '#7fa393', key: '#f4ffe9', cut: '#ff4a3d', head: '#ffcf3d', edge: '#0a1210', shade: '#5f7a6e' },
    bg(ctx, cam, t, st) {
      const k = boil(); cam.screen(ctx); ctx.fillStyle = '#1b2a26'; ctx.fillRect(-10, -10, 1300, 740);
      // the far wall, in tiles
      cam.layer(ctx, 0.3); const y = ly(500, 0.3), P = 1500, L = [{ x: 0, w: P }]; let [a, b] = tiled(cam, 0.3, P, L, 20, (m, x) => {
        ctx.fillStyle = '#e4ebdf'; ctx.fillRect(x, y - 330, P + 1, 330); ctx.strokeStyle = '#c9d4c7'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = 0; i < 12; i++) { ctx.moveTo(x, y - 330 + i * 28); ctx.lineTo(x + P, y - 330 + i * 28); } for (let i = 0; i < 27; i++) for (let r = 0; r < 12; r++) if ((i + r) % 2) { ctx.moveTo(x + i * 56, y - 330 + r * 28); ctx.lineTo(x + i * 56, y - 302 + r * 28); } ctx.stroke(); ctx.fillStyle = '#2f8f74'; ctx.fillRect(x, y - 292, P + 1, 20); ctx.fillRect(x, y - 88, P + 1, 9);
        for (const [u, s, sub] of [[250, '終点', 'THE LAST STATION'], [1010, '零番線', 'LINE 0']]) { ob(ctx, 'sg' + u, k, [[box(x * 0 + u, -262, 250, 74), '#ffffff']].map(([q, c]) => [q.map(([p, r]) => [p, r]), c]).map(([q, c]) => [q.map(([p, r]) => [x + p, y + r]), c]), '#2b4a40', 3); ctx.fillStyle = '#1f4f41'; ctx.textAlign = 'center'; ctx.font = '900 34px ' + UI.JP; ctx.fillText(s, x + u + 125, y - 222); ctx.font = '13px ' + UI.PIXEL; ctx.fillText(sub, x + u + 125, y - 200); }
        for (const [u, c, s] of [[90, '#e2574a', 'FIGHT!'], [600, '#3d6fd6', 'LOST?'], [800, '#f0b03c', 'K.O.'], [1330, '#8a4d90', 'NO EXIT']]) { ctx.fillStyle = c; ctx.fillRect(x + u, y - 250, 92, 130); ctx.strokeStyle = '#2b4a40'; ctx.lineWidth = 3; ctx.strokeRect(x + u, y - 250, 92, 130); man(ctx, x + u + 46, y - 138, 62, u % 3 ? 'kick' : 'up', 1, 'rgba(255,255,255,0.85)', 0); ctx.fillStyle = '#fff'; ctx.font = '12px ' + UI.PIXEL; ctx.textAlign = 'center'; ctx.fillText(s, x + u + 46, y - 126); }
        for (let i = 0; i < 9; i++) { const q = x + 130 + i * 163 + (i % 3) * 14; fan(ctx, st, t, q, y + 1, i * 3 + 1, 54, '#6f8a7e', false); }
      });
      // the edge of their platform, and the rails
      ctx.fillStyle = '#9db0a2'; ctx.fillRect(a - 40, y, b - a + 80, 16); ctx.fillStyle = '#ffcf3d'; ctx.fillRect(a - 40, y + 2, b - a + 80, 4); ctx.fillStyle = '#101a17'; ctx.fillRect(a - 40, y + 16, b - a + 80, 700); ctx.fillStyle = '#5d7068'; ctx.fillRect(a - 40, y + 40, b - a + 80, 4);
      // here it comes
      { const q = (t + 4) % TRAIN, u = q / 2.3; cam.layer(ctx, 0.5); const ty = ly(528, 0.5), c = cam.x * 0.5; if (u < 1) { const W = 620, x0 = c + 1500 - u * (1500 * 2 + W * 4); ctx.save(); for (let i = 0; i < 4; i++) { const x = x0 + i * (W + 10); if (x > c + 1100 || x + W < c - 1100) continue; ob(ctx, 'tr' + (i % 2), k, [[box(0, 0, 1, 1), null]], 'rgba(0,0,0,0)', 1); ctx.fillStyle = '#dfe5ea'; ctx.fillRect(x, ty - 232, W, 222); ctx.fillStyle = '#2f8f74'; ctx.fillRect(x, ty - 92, W, 26); ctx.fillStyle = '#8b979e'; ctx.fillRect(x, ty - 240, W, 12); ctx.fillStyle = '#39474a'; ctx.fillRect(x + 10, ty - 12, W - 20, 16); for (let w = 0; w < 7; w++) { const wx = x + 22 + w * 85; ctx.fillStyle = '#fff3b8'; ctx.fillRect(wx, ty - 200, 64, 88); man(ctx, wx + 32, ty - 92, 76, (w + i) % 3 ? 'stand' : 'up', 1, '#55605e', 0); ctx.fillStyle = '#dfe5ea'; ctx.fillRect(wx - 2, ty - 112, 70, 20); } ctx.strokeStyle = '#2c3a3c'; ctx.lineWidth = 3.4; ctx.strokeRect(x, ty - 232, W, 222); } ctx.restore(); st.rush = 1; } else st.rush = max(0, (st.rush || 0) - 0.02); }
      // pillars, and the lamps
      cam.layer(ctx, 0.7); const py = ly(556, 0.7); [a, b] = tiled(cam, 0.7, 760, [{ x: 120, w: 70 }], 90, (m, x) => { ob(ctx, 'pl', k, [[box(0, -700, 64, 706), '#b9c8bb'], [box(-10, -26, 84, 32), '#8ba394'], [box(0, -210, 64, 46), '#2f8f74']].map(([q, c]) => [q.map(([p, r]) => [x + p, py + r]), c]), '#31473f', 3.4); ctx.fillStyle = 'rgba(40,70,60,0.22)'; ctx.fillRect(x + 42, py - 700, 22, 700); });
      cam.screen(ctx); ctx.fillStyle = '#0f1916'; ctx.fillRect(-10, -10, 1300, 84); for (let i = 0; i < 4; i++) { const x = (((i * 380 - cam.x * 0.7) % 1520) + 1520) % 1520 - 120, on = !(i === 2 && sin(t * 23) > 0.72); ctx.fillStyle = on ? '#fffbe0' : '#56625c'; ctx.fillRect(x, 70, 150, 9); if (on) { const g = ctx.createLinearGradient(0, 78, 0, 560); g.addColorStop(0, 'rgba(255,250,214,0.28)'); g.addColorStop(1, 'rgba(255,250,214,0)'); ctx.fillStyle = g; fillPoly(ctx, [[x, 79], [x + 150, 79], [x + 290, 560], [x - 140, 560]], g); } }
    },
    stage(ctx, cam, t, st, W) { Page.stage(ctx, cam, t, st, W, this.pal || PLACES.station.pal); const v = cam.view(); ctx.fillStyle = '#ffcf3d'; for (let x = floor(v.x0 / 64) * 64; x < v.x1; x += 64) ctx.fillRect(x, 9, 44, 7); },
    things: [
      { id: 'vend', w: 104, h: 176, draw(c, k, t) { ob(c, 'vv', k, [[box(-50, -172, 100, 172), '#e2574a'], [box(-40, -160, 56, 96), '#fff6d8'], [box(-40, -46, 80, 24), '#3a1a18']], '#22332d', 3.4, [[[28, -140], [40, -140]], [[28, -124], [40, -124]]]); for (let i = 0; i < 9; i++) { c.fillStyle = ['#3d6fd6', '#f0b03c', '#2f8f74'][(i + floor(t)) % 3]; c.fillRect(-34 + (i % 3) * 17, -152 + floor(i / 3) * 29, 10, 20); } } },
      { id: 'kiosk', w: 210, h: 190, draw(c, k) { ob(c, 'vk', k, [[box(-100, -128, 200, 128), '#dfe7dd'], [[[-112, -128], [-96, -176], [96, -176], [112, -128]], '#2f8f74'], [box(-82, -110, 164, 54), '#35514a'], [box(-92, -56, 184, 12), '#f7fbf3']], '#22332d', 3.4, [[[-60, -176], [-68, -128]], [[0, -176], [0, -128]], [[60, -176], [68, -128]]]); man(c, 10, -56, 84, 'stand', -1, '#a9bcae', 0); c.fillStyle = '#f7fbf3'; c.fillRect(-92, -56, 184, 12); c.fillStyle = '#dfe7dd'; c.fillRect(-98, -42, 196, 38); } },
      { id: 'column', w: 76, h: 330, draw(c, k) { ob(c, 'vc', k, [[box(-32, -330, 64, 330), '#cad7cb'], [box(-42, -30, 84, 30), '#8ba394'], [box(-42, -338, 84, 22), '#8ba394'], [box(-32, -200, 64, 44), '#2f8f74']], '#22332d', 3.4, [[[-32, -270], [32, -270]], [[-32, -120], [32, -120]], [[-32, -76], [32, -76]], [[0, -120], [0, -76]]]); } },
    ],
    film: { kind: 'tile', fill: '#cad7cb', dark: '#16241f', line: '#22332d', win: ['#ffffff', '#b9c8bb'] },
  });

  // =====================================================================
  // THE MOON: as far as anybody's ever been hit
  // =====================================================================
  const STARS = Array.from({ length: 150 }, (_, i) => [r01(i, 1) * 1500 - 750, r01(i, 2) * 520 - 20, 0.7 + r01(i, 3) * 2.1, r01(i, 4) * 6]), MF = list(2100, 200, 51, (i, r) => ({ w: 220 + r(1) * 200, h: 40 + r(2) * 120, gap: -50, r: r(3) })), MM = [{ x: 60, w: 260, kind: 'dome' }, { x: 560, w: 300, kind: 'hill' }, { x: 1060, w: 200, kind: 'lander' }, { x: 1480, w: 340, kind: 'hill' }, { x: 2010, w: 130, kind: 'dish' }];
  const earth = (ctx, x, y, R, t) => { glow(ctx, x, y, R * 1.7, '120,190,255', 0.6); ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fillStyle = '#3f8fd8'; ctx.fill(); ctx.clip(); ctx.fillStyle = '#6cc07a'; for (let i = 0; i < 9; i++) { const u = (((i * 0.37 + t * 0.004) % 1) * 3.2 - 1.6) * R, v = (r01(i, 6) * 1.7 - 0.85) * R; ctx.beginPath(); for (let j = 0; j < 9; j++) { const a = (j / 9) * TAU, q = R * (0.16 + 0.24 * r01(i * 9 + j, 7)); ctx.lineTo(x + u + cos(a) * q * 1.3, y + v + sin(a) * q); } ctx.fill(); } ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { ctx.lineWidth = R * 0.07; const q = y + (i - 3) * R * 0.27, o = sin(i * 2.3 + t * 0.06) * R * 0.5; ctx.beginPath(); ctx.moveTo(x + o - R * 0.34, q); ctx.quadraticCurveTo(x + o, q - R * 0.09, x + o + R * 0.3, q + R * 0.03); ctx.stroke(); } ctx.fillStyle = 'rgba(8,10,40,0.5)'; ctx.beginPath(); ctx.arc(x + R * 0.42, y + R * 0.3, R * 1.22, 0, TAU); ctx.rect(x + R * 2, y - R * 2, -R * 4, R * 4); ctx.fill('evenodd'); ctx.restore(); ctx.strokeStyle = '#0a0d2c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke(); };
  const stars = (ctx, x, y, t) => { for (const [a, b, r, p] of STARS) { ctx.globalAlpha = 0.5 + 0.5 * sin(t * 1.6 + p); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + a, y + b, r, r); } ctx.globalAlpha = 1; };
  const crater = (ctx, x, y, w, c, l) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.17, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = l; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.17, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke(); };
  place('moon', {
    name: 'THE MOON', sub: 'that was some punch', rgb: '200,206,255', dust: '214,216,236', rock: ['#c6c8da', '#9a9db8', '#4a4d6e'],
    pal: { ink: '#8f92ae', dark: ['#7c7f9d', '#878aa8'], num: '#b9bcd6', key: '#ffffff', cut: '#ff4a5e', head: '#ffd45a', edge: '#eceefb', shade: '#6a6d8c' },
    bg(ctx, cam, t, st) {
      const k = boil(); grad(ctx, cam, [[0, '#070819'], [0.45, '#161a44'], [0.72, '#3a4187'], [1, '#525aa6']]); cam.layer(ctx, 0.03); stars(ctx, cam.x * 0.03, ly(30, 0.03), t); cam.layer(ctx, 0.05); earth(ctx, cam.x * 0.05 + 210, ly(205, 0.05), 116, t);
      { const q = (t * 0.16) % 1; if (q < 0.16) { const u = q / 0.16, x = cam.x * 0.05 - 480 + u * 360, y = ly(60, 0.05) + u * 130; ctx.strokeStyle = `rgba(255,255,255,${sin(u * Math.PI)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 70, y - 26); ctx.stroke(); } }
      cam.layer(ctx, 0.12); let y = ly(494, 0.12), [a, b] = tiled(cam, 0.12, 2100, MF, 60, (m, x) => { ctx.save(); ctx.translate(x, y); ob(ctx, 'mf' + m.i, k, [[[[0, 8], [m.w * 0.2, -m.h * 0.6], [m.w * 0.42, -m.h], [m.w * 0.66, -m.h * 0.8], [m.w, 8]], '#6a6fa6'], [[[m.w * 0.42, -m.h], [m.w * 0.66, -m.h * 0.8], [m.w, 8], [m.w * 0.5, 8]], '#555a92']], '#40457c', 2.4); ctx.restore(); }); ground(ctx, a, b, y, '#7b80b4', '#40457c');
      cam.layer(ctx, 0.38); y = ly(532, 0.38); [a, b] = tiled(cam, 0.38, 2450, MM, 120, (m, x, n) => {
        ctx.save(); ctx.translate(x, y); if (m.kind === 'hill') ob(ctx, 'mh' + m.x, k, [[[[0, 8], [40, -60], [96, -104], [170, -116], [236, -74], [m.w, 8]], '#9a9dc4'], [[[170, -116], [236, -74], [m.w, 8], [190, 8]], '#7f83b2']], '#454a7c', 3, [[[60, -40], [92, -46]], [[120, -84], [150, -88]]]);
        else if (m.kind === 'dome') { ob(ctx, 'md', k, [[[[0, 6], [8, -60], [48, -112], [124, -134], [200, -112], [242, -60], [250, 6]], '#c9e8f4'], [box(104, -58, 44, 64), '#5a5f92']], '#454a7c', 3, [[[8, -60], [242, -60]], [[84, -128], [72, 6]], [[166, -128], [180, 6]]]); for (let i = 0; i < 2; i++) fan(ctx, st, t, 44 + i * 160, 4, i + 3, 58, '#6a6f9e', false); }
        else if (m.kind === 'lander') ob(ctx, 'ml', k, [[[[60, -40], [44, -86], [70, -124], [134, -124], [160, -86], [144, -40]], '#e9e9f4'], [box(56, -46, 92, 16), '#e0b04a'], [[[84, -76], [84, -102], [118, -102], [118, -76]], '#39407a']], '#3a3f6c', 3, [[[62, -34], [22, 2]], [[142, -34], [182, 2]], [[8, 2], [36, 2]], [[168, 2], [196, 2]], [[102, -124], [102, -152]]]);
        else ob(ctx, 'mi', k, [[[[0, -96], [22, -60], [70, -44], [108, -62]], '#e9e9f4']], '#3a3f6c', 3, [[[56, -46], [56, 4]], [[30, 4], [82, 4]], [[54, -80], [76, -118]]]); ctx.restore();
        if (m.kind === 'hill') for (let i = 0; i < 3; i++) { const fx = x + 110 + i * 34, fy = y - 104 + i * 6, j = abs(sin(t * 1.7 + i + n)) * 26 * min(1, 0.3 + (st.hype || 0)); man(ctx, fx, fy - j, 52, i === 1 ? 'up2' : 'up', 1, '#e9ebff', 0); ctx.strokeStyle = '#e9ebff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(fx, fy - j - 46, 12, 0, TAU); ctx.stroke(); }
      }); ground(ctx, a, b, y, '#a3a6ca', '#454a7c'); for (let x = floor(a / 260) * 260; x < b + 200; x += 260) crater(ctx, x + r01(x, 2) * 120, y + 16 + r01(x, 3) * 12, 40 + r01(x, 1) * 30, '#8f93ba', '#5f6496');
    },
    stage(ctx, cam, t, st, W) { Page.stage(ctx, cam, t, st, W, PLACES.moon.pal); const v = cam.view(); for (let x = floor(v.x0 / 420) * 420 - 420; x < v.x1 + 420; x += 420) crater(ctx, x + r01(x, 5) * 200, 20, 60 + r01(x, 6) * 50, 'rgba(70,73,108,0.5)', '#dfe1f4'); },
    things: [
      { id: 'mrock', w: 190, h: 170, draw(c, k) { ob(c, 'zr', k, [[[[-95, 6], [-82, -76], [-38, -138], [22, -166], [72, -118], [95, 6]], '#c6c8da'], [[[22, -166], [72, -118], [95, 6], [34, 6]], '#a5a8c4']], '#43466a', 3.4, [[[-60, -60], [-30, -66]], [[-30, -110], [-8, -106]]]); } },
      { id: 'flag', w: 120, h: 210, draw(c, k, t) { const w = (i) => sin(t * 1.6 + i) * 5; ob(c, 'zf', k, [[box(-44, -208, 8, 210), '#dfe1f4']], '#43466a', 3); fillPoly(c, [[-36, -204], [10, -200 + w(0)], [66, -204 + w(1)], [62, -130 + w(1)], [8, -126 + w(0)], [-36, -130]], '#e2574a'); c.strokeStyle = '#43466a'; c.lineWidth = 3; c.stroke(); man(c, 14, -136 + w(0), 54, 'kick', 1, '#ffffff', 0); } },
      { id: 'rocket', w: 130, h: 320, draw(c, k) { ob(c, 'zk', k, [[[[-40, -30], [-72, 2], [-40, -84]], '#e2574a'], [[[40, -30], [72, 2], [40, -84]], '#e2574a'], [[[-40, -24], [-44, -190], [-24, -270], [0, -318], [24, -270], [44, -190], [40, -24]], '#f4f4fb'], [[[-24, -270], [0, -318], [24, -270]], '#e2574a'], [[[-24, -24], [-30, 0], [30, 0], [24, -24]], '#6a6d8c']], '#43466a', 3.4, [[[-44, -120], [44, -120]]]); disc(c, 0, -196, 19, '#43466a'); disc(c, 0, -196, 14, '#8fd0ff'); } },
    ],
    film: { kind: 'rock', fill: '#b9bcd6', dark: '#3a3d60', line: '#43466a' },
  });

  // home: the city on the page
  PLACES.home = {
    id: 'home', name: 'THE PAGE', sub: 'back where it started', rgb: '190,190,200', dust: '206,206,214', rock: ['#ffffff', '#dcdce2', '#77777f'],
    things: [
      { id: 'shop', w: 230, h: 210, draw(c, k) { ob(c, 'hs', k, [[box(-112, -206, 224, 206), '#ffffff'], [box(-96, -96, 120, 72), '#ededf1'], [box(44, -100, 48, 100), '#e2e2e7'], [box(-112, -206, 224, 46), '#ececf0']], '#8f8f9b', 3, [[[-36, -96], [-36, -24]], [[-96, -60], [24, -60]], [[82, -54], [82, -46]]]); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#f0949a'; c.beginPath(); c.moveTo(-120 + i * 34.3, -142); c.lineTo(-85.7 + i * 34.3, -142); c.lineTo(-85.7 + i * 34.3, -116); c.arc(-102.8 + i * 34.3, -116, 17, 0, Math.PI); c.fill(); } c.strokeStyle = '#8f8f9b'; c.lineWidth = 2.6; c.strokeRect(-120, -142, 240, 26); D.title(c, 'SHOP', 0, -170, 30, { color: '#9a9aa6', outer: false, wide: 1.1 }); } },
      { id: 'car', w: 200, h: 92, draw(c, k) { ob(c, 'hc', k, [[[[-98, -18], [-96, -46], [-52, -54], [-28, -88], [38, -88], [64, -54], [96, -46], [98, -18]], '#ffffff'], [[[-40, -56], [-20, -80], [2, -80], [2, -56]], '#dcdce2'], [[[10, -56], [10, -80], [32, -80], [50, -56]], '#dcdce2']], '#8f8f9b', 3, [[[6, -52], [6, -20]], [[-84, -34], [-70, -34]], [[14, -42], [24, -42]]]); for (const x of [-56, 58]) { disc(c, x, -16, 19, '#77777f'); disc(c, x, -16, 9, '#ffffff'); } } },
      { id: 'hoard', w: 240, h: 240, draw(c, k) { ob(c, 'hb', k, [[box(-118, -238, 236, 132), '#ffffff']], '#8f8f9b', 3, [[[-80, -106], [-80, 0]], [[80, -106], [80, 0]], [[-80, -4], [80, -102]], [[80, -4], [-80, -102]]]); man(c, -66, -116, 96, 'kick', 1, '#b9b9c3', 0); man(c, 62, -116, 96, 'reel', -1, '#f0949a', -0.1); } },
    ],
    film: { kind: 'block', fill: '#ffffff', dark: '#2b2b33', line: '#55555f', win: ['#dcdce2', '#ececf0'] },
  };
  // and the same city on hard, where it's all on fire
  PLACES.scorched = { id: 'scorched', name: 'THE PAGE', sub: 'what is left of it', rgb: '255,120,60', dust: '150,70,60', rock: ['#5a2a30', '#3a171d', '#14060a'], things: [], film: { kind: 'block', fill: '#4a1a22', dark: '#12050a', line: '#16070b', win: ['#ffb04a', '#2c0e14'] } };
  SL.EpicPlaces = { PLACES, earth, stars, cloud, ob, glow, disc, boil };
})();
