/* Stick Legends — HARD MODE's look: the same page, after whatever happened to it. A storm somebody's scribbling over the
   top of a wrecked city, rain made of ink, the artist's tools snapped off in the floor, and things on the roofs that
   haven't come to cheer: the more the two of you are hurt, the more of them there are. Behind the city, holding on to it,
   something much too big is watching too, and it turns its head to follow you.
   arenas.js calls this for the 'hard' look; the giant's in the hard Grand Final as well (arena-final.js). */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, D = SL.Doodle, TAU = Math.PI * 2, ly = SL.Camera.ly, rnd = D.rnd;
  const { sketch, box, fillPoly, man, r01, tiled, cast } = SL.Arenas.Page.kit;
  const Looks = SL.Arenas.Looks = {};
  const RED = '#ff3b30';
  const path = (ctx, P) => { ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); };
  /** a soft round light, painted once in each colour */
  const lights = new Map();
  function glow(ctx, x, y, r, col, a) {
    let c = lights.get(col); if (!c) { c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, 'rgba(' + col + ',1)'); q.addColorStop(0.3, 'rgba(' + col + ',0.42)'); q.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); lights.set(col, c); }
    const was = ctx.globalAlpha; ctx.globalAlpha = was * U.clamp(a, 0, 1); ctx.drawImage(c, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = was;
  }
  /** something painted once and kept. w x h in its own units, res: how finely */
  function sheet(w, h, res, fn) { const c = document.createElement('canvas'); c.width = Math.ceil(w * res); c.height = Math.ceil(h * res); const g = c.getContext('2d'); g.setTransform(res, 0, 0, res, 0, 0); g.lineCap = g.lineJoin = 'round'; fn(g); return c; }
  /** a pen going round and round: the scribble that fills in shadows and clouds. (s: seed, k: which drawing of it) */
  const loops = new Map();
  function scribble(s, k, rx, ry, n, r) {
    const id = [s, k, rx, ry, n, r].join(); let p = loops.get(id); if (p) return p; p = new Path2D(); const N = n * 9;
    for (let i = 0; i <= N; i++) { const u = i / N, a = (i / 9) * TAU, q = r * (0.7 + 0.5 * r01(s + Math.floor(i / 9), 3)), x = (u * 2 - 1) * rx + Math.cos(a) * q * 1.25 + rnd(s + i, k + 5) * 2, y = rnd(s + Math.floor(i / 9), 8) * ry * Math.sqrt(1 - (u * 2 - 1) ** 2 * 0.8) + Math.sin(a) * q + rnd(s + i, k + 9) * 2; if (i) p.lineTo(x, y); else p.moveTo(x, y); }
    loops.set(id, p); return p;
  }
  /** how badly the fight's going for everybody, 0..1 */
  const hurt = (st) => { const C = cast(st); if (!C.length) return 0.3; let q = 0; for (const f of C) q += 1 - U.clamp(f.hp / f.maxHp, 0, 1); return q / C.length; };

  // ---------------- the one who's watching ----------------
  /** x, y: the bottom of the neck. o: { s size, col, line, eye 'r,g,b', grip: [[x, y], [x, y]] where the hands go, mouth 0..1, hands: false to leave them for later }.
      gz: { x, y } where it's looking, -1..1, and how it's leaning (kept by whoever's drawing it) */
  function giant(ctx, x, y, o, gz, t, k) {
    const s = o.s, br = Math.sin(t * 0.9) * 5 * s; ctx.save(); ctx.translate(x, y + br); ctx.lineCap = ctx.lineJoin = 'round';
    const hx = gz.x * 26 * s, hy = -86 * s + gz.y * 9 * s, G = o.grip.map(([a, b]) => [a - x, b - y - br]);
    ctx.strokeStyle = ctx.fillStyle = o.col;
    path(ctx, [[-128 * s, 34 * s], [0, 0], [128 * s, 34 * s]]); ctx.lineWidth = 64 * s; ctx.stroke();
    path(ctx, [[0, 10 * s], [hx * 0.6, hy * 0.6]]); ctx.lineWidth = 42 * s; ctx.stroke(); path(ctx, [[0, 20 * s], [0, 420 * s]]); ctx.lineWidth = 108 * s; ctx.stroke();
    G.forEach(([gx, gy], i) => { const d = i ? 1 : -1, ex = (gx + d * 128 * s) / 2 + d * 58 * s, ey = Math.min(gy, 34 * s) - 74 * s; ctx.lineWidth = 50 * s; ctx.beginPath(); ctx.moveTo(d * 128 * s, 34 * s); ctx.quadraticCurveTo(d * 150 * s + (ex - d * 150 * s) * 0.5, ey + 26 * s, ex, ey); ctx.lineTo(gx, gy); ctx.stroke(); });
    ctx.beginPath(); ctx.arc(hx, hy, 74 * s, 0, TAU); ctx.fill();
    // filled in by hand, in a hurry
    ctx.strokeStyle = o.line; ctx.lineWidth = 3 * s; ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, 72 * s, 0, TAU); ctx.clip(); ctx.translate(hx, hy); ctx.stroke(scribble(3, k, 66 * s, 58 * s, 16, 24 * s)); ctx.restore();
    ctx.save(); ctx.translate(-70 * s, 26 * s); ctx.stroke(scribble(13, k, 62 * s, 8 * s, 8, 16 * s)); ctx.translate(140 * s, 0); ctx.stroke(scribble(23, k, 62 * s, 8 * s, 8, 16 * s)); ctx.restore();
    // the eyes: two tears in it, and they blink one after the other
    const ex = hx + gz.x * 20 * s, ey = hy + gz.y * 12 * s - 2 * s;
    for (const d of [-1, 1]) {
      const bl = (t + d * 0.05) % 6.3 < 0.16 ? 0.1 : 1, a = ex + d * 27 * s; glow(ctx, a, ey, 62 * s, o.eye, 0.5);
      ctx.fillStyle = 'rgb(' + o.eye + ')'; path(ctx, [[a - d * 17 * s, ey + 7 * s * bl], [a - d * 7 * s, ey - 3 * s * bl], [a + d * 19 * s, ey - 13 * s * bl], [a + d * 12 * s, ey + 8 * s * bl], [a - d * 4 * s, ey + 12 * s * bl]]); ctx.fill();
      ctx.fillStyle = '#fff2e8'; ctx.beginPath(); ctx.arc(a + d * 3 * s + gz.x * 5 * s, ey + 1 * s, 3.6 * s * bl, 0, TAU); ctx.fill();
    }
    if (o.mouth > 0.02) { // a grin with too many teeth in it
      const w = 44 * s, my = hy + 30 * s + gz.y * 8 * s, T = [], B = [], n = 9; for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1, c = -u * u * 17 * s; T.push([ex + u * w, my + c + (i % 2 ? 8 : 0) * s * o.mouth]); B.unshift([ex + u * w, my + c + (6 + (1 - u * u) * 24 + (i % 2 ? 0 : -8)) * s * o.mouth]); }
      ctx.fillStyle = 'rgb(' + o.eye + ')'; path(ctx, T.concat(B)); ctx.fill();
    }
    ctx.restore(); if (o.hands !== false) hands(ctx, o);
  }
  /** its fingers, over the top of whatever it's holding on to */
  function hands(ctx, o) {
    const s = o.s; ctx.lineCap = 'round';
    for (const [i, [gx, gy]] of o.grip.entries()) for (const pass of [0, 1]) for (let q = 0; q < 4; q++) {
      const d = i ? 1 : -1, fx = gx + (q - 1.5) * 21 * s, L = (q === 0 || q === 3 ? 34 : 43) * s; ctx.strokeStyle = pass ? o.col : o.line; ctx.lineWidth = (pass ? 15 : 19) * s;
      ctx.beginPath(); ctx.moveTo(gx + (q - 1.5) * 13 * s, gy - 6 * s); ctx.quadraticCurveTo(fx, gy - 15 * s, fx + d * 2 * s, gy + 8 * s); ctx.lineTo(fx - d * 1 * s, gy + L); ctx.stroke();
    }
  }
  /** it follows the fight about, not very quickly */
  function gaze(st, cam, dt) {
    const g = st.gaze || (st.gaze = { x: 0, y: 0.5 }), C = cast(st), v = cam.view(), f = st.m && st.m.player && st.m.fighters.includes(st.m.player) ? st.m.player : C[0];
    const tx = f ? U.clamp(((f.x - v.x0) / (v.x1 - v.x0)) * 2 - 1, -1, 1) : 0; g.x = U.damp(g.x, tx, 1.7, dt); g.y = U.damp(g.y, f ? U.clamp(1 + f.y / 420, -0.2, 1) : 0.6, 1.7, dt); return g;
  }
  /** seconds since this look was last drawn */
  function since(st, t) { const dt = U.clamp(t - (st.lt === undefined ? t : st.lt), 0, 0.1); st.lt = t; return dt; }
  /** something that stays in the middle of the picture however far the fight runs, and only drifts a bit */
  const pinned = (cam, p) => cam.x * p + U.clamp((1400 - cam.x) * 0.03, -60, 60);

  // ---------------- the city, or what's left ----------------
  const FAR_P = 2300, MID_P = 2700, NEAR_P = 2700;
  const FAR = (() => { const o = []; let x = 0, i = 0; while (x < FAR_P - 70) { i++; const w = 54 + r01(i, 41) * 82, h = 64 + r01(i, 42) * 150; o.push({ i, x, w, h, lean: r01(i, 45) < 0.3 ? rnd(i, 46) * 0.13 : 0, cut: Math.floor(r01(i, 47) * 4) }); x += w + (r01(i, 44) < 0.35 ? 30 + r01(i, 48) * 70 : -4); } return o; })();
  const MID = [
    { kind: 'ruin', x: 2432, w: 250, h: 170, who: [40, 92, 150] }, { kind: 'board', x: 102, w: 250, h: 210 }, { kind: 'heap', x: 402, w: 260, h: 70, who: [70, 130, 180] }, { kind: 'tank', x: 732, w: 130, h: 220, who: [70] },
    { kind: 'ruin', x: 962, w: 290, h: 120, who: [36, 84, 140, 196] }, { kind: 'crane', x: 1402, w: 60, h: 320, who: [150] }, { kind: 'heap', x: 1602, w: 230, h: 54, who: [60, 150] }, { kind: 'ruin', x: 1932, w: 200, h: 214, who: [40, 100] },
  ];
  const NEAR = [{ kind: 'pencil', x: 15 }, { kind: 'knife', x: 440 }, { kind: 'bottle', x: 1260 }, { kind: 'nib', x: 1945 }];
  /** the broken top of a building w wide: some way across, it stops */
  const jag = (i, w, h) => { const P = [[0, 6], [0, -h * (0.72 + r01(i, 1) * 0.28)]], n = 5; for (let q = 1; q < n; q++) P.push([(w * q) / n + rnd(i, q) * 5, -h * (0.66 + r01(i, q + 9) * 0.34)]); P.push([w, -h * (0.6 + r01(i, 2) * 0.4)], [w, 6], [0, 6]); return P; };

  function far(ctx, cam, k) {
    cam.layer(ctx, 0.12); const y = ly(480, 0.12);
    const [a, b] = tiled(cam, 0.12, FAR_P, FAR, 60, (m, x) => {
      const { w, h, i } = m; ctx.save(); ctx.translate(x, y); if (m.lean) ctx.rotate(m.lean); const S = [m.cut === 0 ? box(0, -h, w, h + 6) : jag(i, w, h)];
      if (m.cut === 0) S.push([[w * 0.5, -h], [w * 0.5, -h - 46], [w * 0.62, -h - 60]], [[w * 0.36, -h - 26], [w * 0.64, -h - 30]]); if (m.cut === 2) S.push([[w * 0.3, -h * 0.6], [w * 0.5, -h * 0.44], [w * 0.38, -h * 0.3], [w * 0.6, -h * 0.1]]);
      fillPoly(ctx, S[0], '#7d8894'); ctx.fillStyle = '#6b7683'; const nx = Math.max(2, Math.floor(w / 24)), gx = w / (nx + 0.6); for (let r = 0; r * 26 + 70 < h; r++) for (let c = 0; c < nx; c++) if (r01(i * 31 + r, c) > 0.42) ctx.fillRect(gx * (c + 0.42), -h * 0.62 + 12 + r * 26, gx * 0.46, 12);
      if (r01(i, 50) < 0.4) { ctx.fillStyle = '#e8574c'; ctx.fillRect(gx * 0.42, -h * 0.62 + 12, gx * 0.46, 12); } // somebody's still in
      ctx.strokeStyle = '#5b6673'; ctx.lineWidth = 2.4; ctx.stroke(sketch('hf' + i, k, S, 2.4)); ctx.restore();
    });
    ctx.fillStyle = '#8a949e'; ctx.fillRect(a - 60, y, b - a + 120, 900); ctx.fillStyle = '#5b6673'; ctx.fillRect(a - 60, y - 1, b - a + 120, 3);
  }

  function mid(ctx, cam, st, k, t) {
    cam.layer(ctx, 0.38); const y = ly(528, 0.38), LINE = '#39424d', FILL = '#76818d', DARK = '#616c78', q = hurt(st), cx = cam.x * 0.38; ctx.lineCap = ctx.lineJoin = 'round'; const eyes = [];
    const [a, b] = tiled(cam, 0.38, MID_P, MID, 110, (m, X, n) => {
      ctx.save(); ctx.translate(X, y); const { w, h } = m, S = [], face = (p, c) => { fillPoly(ctx, p, c || FILL); S.push(p); }, key = 'hm' + m.x; let say = null;
      if (m.kind === 'ruin') {
        const J = jag(m.x, w, h); face(J); for (let i = 0; i < Math.floor((w - 40) / 46); i++) { const p = box(20 + i * 46, -h * 0.58, 24, 30); fillPoly(ctx, p, i % 3 === 1 ? '#e8574c' : DARK); S.push(p); }
        for (let i = 2; i < 6; i++) { const e = J[i]; S.push([[e[0], e[1]], [e[0] + 3, e[1] - 22], [e[0] + 13, e[1] - 30]]); } // the iron sticking out of it
        S.push([[w * 0.55, -h * 0.5], [w * 0.66, -h * 0.34], [w * 0.56, -h * 0.2], [w * 0.7, 0]]); face([[w - 10, 4], [w + 8, -26], [w + 34, -30], [w + 52, 4], [w - 10, 4]], DARK);
      } else if (m.kind === 'board') { // it said FIGHT! once
        S.push([[w * 0.2, 0], [w * 0.2, -h * 0.62]], [[w * 0.8, 0], [w * 0.78, -h * 0.3], [w * 0.88, -h * 0.4]], [[w * 0.2, 0], [w * 0.62, -h * 0.3]]); say = true;
      } else if (m.kind === 'tank') {
        ctx.rotate(0.13); S.push([[8, 6], [22, -h * 0.5]], [[w - 8, -4], [w - 22, -h * 0.5]], [[14, -h * 0.2], [w - 20, -h * 0.45]]); face([[8, -h * 0.5], [6, -h * 0.86], [w - 6, -h * 0.86], [w - 8, -h * 0.5], [8, -h * 0.5]]); face([[-2, -h * 0.86], [w / 2, -h], [w + 2, -h * 0.86], [-2, -h * 0.86]], DARK); S.push([[w * 0.4, -h * 0.7], [w * 0.52, -h * 0.6], [w * 0.42, -h * 0.5]]);
      } else if (m.kind === 'crane') {
        face(box(0, -h, 26, h)); for (let i = 0; i < 9; i++) S.push([[0, -h + i * (h / 9)], [26, -h + (i + 1) * (h / 9)]]); face([[-60, -h - 26], [92, -h - 8], [90, -h + 10], [-60, -h - 8], [-60, -h - 26]]); face([[92, -h - 8], [206, -h + 126], [190, -h + 136], [86, -h + 8], [92, -h - 8]]); S.push([[198, -h + 131], [198, -h + 190], [186, -h + 200]]);
      } else { const P = [[0, 4]]; for (let i = 1; i < 9; i++) P.push([(w * i) / 9, -h * Math.sin((i / 9) * Math.PI) * (0.7 + r01(m.x, i) * 0.45)]); P.push([w, 4], [0, 4]); face(P, DARK); S.push([[w * 0.3, -h * 0.5], [w * 0.44, -h * 0.2], [w * 0.62, -h * 0.4]], [[w * 0.5, -h * 0.8], [w * 0.58, -h * 1.5]], [[w * 0.62, -h * 0.8], [w * 0.76, -h * 1.3], [w * 0.8, -h * 1.2]]); }
      ctx.strokeStyle = LINE; ctx.lineWidth = 3; ctx.stroke(sketch(key, k, S, 2.4));
      if (say) { ctx.translate(w * 0.2, -h * 0.62 - 34); ctx.rotate(0.24 + Math.sin(t * 1.1 + n) * 0.022); const P = [[-46, -52], [w - 70, -56], [w - 58, -10], [w - 84, 8], [w - 62, 40], [-44, 58], [-46, -52]]; fillPoly(ctx, P, '#aab3bb'); ctx.stroke(sketch(key + 'b', k, [P], 2.4)); D.title(ctx, 'FIGHT!', 62, 26, 62, { color: '#58626e', outer: false, wide: 1.05 }); ctx.lineWidth = 7; ctx.strokeStyle = RED; ctx.globalAlpha = 0.85; ctx.stroke(sketch(key + 'x', k, [[[-28, -34], [70, 6], [150, 36]], [[-22, 34], [60, 0], [156, -40]]], 5)); ctx.globalAlpha = 1; }
      ctx.restore();
      // they stand about on the wreckage and don't move. There are always more of them than there were
      if (m.who) m.who.forEach((dx, i) => {
        const id = m.x + dx + n * 7, up = q * 1.25 + 0.2 - r01(id, 6); if (up <= 0) return; const top = m.kind === 'heap' ? h * 0.62 : m.kind === 'crane' ? h + 2 : m.kind === 'tank' ? h * 0.93 : h * 0.68, s = 54, wx = X + dx, wy = y - top + (1 - Math.min(1, up * 7)) * 60, f = wx < cx ? 1 : -1;
        ctx.globalAlpha = Math.min(1, up * 7); man(ctx, wx, wy, s, i % 2 ? 'fold' : 'stand', f, '#2b323b', 0.05 + 0.02 * Math.sin(t * 0.8 + id), null); ctx.globalAlpha = 1; if ((t * 0.9 + id) % 5 > 0.15) eyes.push([wx + f * s * 0.075, wy - s * 0.905]);
      });
    });
    ctx.fillStyle = RED; for (const [x, yy] of eyes) { ctx.fillRect(x - 4, yy, 3, 3.4); ctx.fillRect(x + 1.4, yy, 3, 3.4); }
    ctx.fillStyle = '#87919b'; ctx.fillRect(a - 40, y, b - a + 80, 900); ctx.strokeStyle = LINE; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a - 40, y); ctx.lineTo(b + 40, y); ctx.stroke();
  }

  /** what the page was being drawn with */
  function near(ctx, cam, k) {
    cam.layer(ctx, 0.7); const y = ly(554, 0.7), W = '#cfd6dc', G = '#98a3ad';
    tiled(cam, 0.7, NEAR_P, NEAR, 190, (m, x) => {
      ctx.save(); ctx.translate(x, y); const S = [], face = (q, c) => { fillPoly(ctx, q, c || W); S.push(q); };
      if (m.kind === 'pencil') { // snapped. The other half's lying over there
        ctx.save(); ctx.rotate(0.13); face([[0, 14], [-17, -44], [17, -44], [0, 14]], '#e2d2ba'); fillPoly(ctx, [[0, 14], [-6, -8], [6, -8]], '#2b2b33'); face([[-17, -44], [-17, -196], [-9, -178], [-3, -212], [4, -184], [10, -202], [17, -172], [17, -44], [-17, -44]], '#c5473f'); fillPoly(ctx, [[6, -44], [6, -186], [10, -202], [17, -172], [17, -44]], '#a2362f'); ctx.strokeStyle = '#1b1e24'; ctx.lineWidth = 3.6; ctx.stroke(sketch('hn1', k, S, 1.6)); ctx.restore(); S.length = 0;
        ctx.translate(96, -14); ctx.rotate(-0.07); face([[0, -15], [118, -16], [118, 16], [4, 16], [16, 6], [-8, 2], [10, -5], [0, -15]], '#c5473f'); face(box(118, -17, 15, 34), G); face(box(133, -15, 22, 30), '#e2a29d');
      } else if (m.kind === 'knife') { // a craft knife, point first
        ctx.rotate(-0.16); face([[-13, 20], [-13, -120], [13, -120], [13, -26], [-13, 20]], '#eef3f6'); fillPoly(ctx, [[-13, 20], [-13, 4], [13, -42], [13, -26]], '#b4c0ca'); ctx.strokeStyle = '#aeb9c3'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 2; i < 5; i++) { ctx.moveTo(-13, -i * 25 + 14); ctx.lineTo(13, -i * 25 - 10); } ctx.stroke(); face([[-15, -118], [-21, -140], [-21, -262], [-12, -280], [12, -280], [21, -262], [21, -140], [15, -118], [-15, -118]], '#c5473f'); fillPoly(ctx, [[8, -120], [8, -280], [12, -280], [21, -262], [21, -140], [15, -118]], '#a2362f'); face(box(-5, -236, 11, 76), '#39424d'); face(box(-9, -206, 19, 26), '#dfe5ea');
      } else if (m.kind === 'bottle') { // the ink, all over the floor
        fillPoly(ctx, [[-118, 12], [-96, 2], [-40, 0], [60, -3], [150, 1], [186, 12], [-118, 12]], '#14161b'); ctx.translate(-30, -46); ctx.rotate(-1.42); face([[-46, 44], [-48, -34], [-22, -58], [22, -58], [48, -34], [46, 44], [-46, 44]]); fillPoly(ctx, [[4, 42], [6, -40], [22, -56], [46, -34], [44, 42]], '#14161b'); face(box(-26, -84, 52, 26), G); S.push([[-40, 20], [-20, 2], [-30, -14], [-8, -26]]);
      } else { // a pen nib with a leg's worth of handle still on it
        ctx.rotate(0.2); face([[0, 18], [-22, -62], [-13, -104], [13, -104], [22, -62], [0, 18]], '#b9c2ca'); S.push([[0, 16], [0, -54]]); face([[0, -52], [5, -60], [0, -68], [-5, -60], [0, -52]], '#2b2b33'); face([[-14, -102], [-18, -228], [-6, -214], [2, -240], [9, -218], [18, -232], [14, -102], [-14, -102]], '#4b5560');
      }
      ctx.strokeStyle = '#1b1e24'; ctx.lineWidth = 3.6; ctx.stroke(sketch('hn' + m.x, k, S, 1.6)); ctx.restore();
    });
  }

  // ---------------- the weather ----------------
  const CLOUD = (() => { const o = []; for (let i = 0; i < 11; i++) o.push([i * 172 + rnd(i, 61) * 50, 18 + r01(i, 62) * 74, 128 + r01(i, 63) * 74, 26 + r01(i, 64) * 20, 7 + r01(i, 65) * 9]); return o; })();
  /** the storm's a mess of pen strokes, done again four times a second. (kept small: it's soft and it's far away) */
  function clouds(ctx, st, t, k) {
    const s = st.storm || (st.storm = { c: null, at: -1, bolt: null, next: 3 });
    if (s.at !== k) {
      s.at = k; if (!s.c) { s.c = document.createElement('canvas'); s.c.width = 860; s.c.height = 170; } const g = s.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 860, 170); g.setTransform(0.66, 0, 0, 0.66, 0, 0); g.lineCap = g.lineJoin = 'round';
      CLOUD.forEach((c, i) => { const x = ((c[0] + t * c[4]) % 1892) - 296, y = c[1]; g.save(); g.translate(x, y); g.fillStyle = i % 2 ? 'rgba(35,40,49,0.85)' : 'rgba(47,54,64,0.85)'; g.beginPath(); g.ellipse(0, 0, c[2], c[3] + 14, 0, 0, TAU); g.ellipse(-c[2] * 0.4, 16, c[2] * 0.5, c[3], 0, 0, TAU); g.ellipse(c[2] * 0.45, 12, c[2] * 0.44, c[3] * 1.1, 0, 0, TAU); g.fill(); g.strokeStyle = i % 2 ? '#15181e' : '#1f242c'; g.lineWidth = 3.4; g.stroke(scribble(i * 7 + 100, k, c[2] * 0.95, c[3] * 0.6, 15, 24)); g.restore(); });
    }
    ctx.drawImage(s.c, 0, -14, 1303, 258);
  }
  /** a bolt, now and then, a long way off. It lights up its own bit of cloud and nothing else */
  function bolt(ctx, st, t, dt) {
    const s = st.storm; s.next -= dt; if (s.next <= 0) { s.next = 5 + Math.random() * 5; const P = [[160 + Math.random() * 960, 90]]; while (P[P.length - 1][1] < 400) { const [x, y] = P[P.length - 1]; P.push([x + (Math.random() - 0.5) * 78, y + 22 + Math.random() * 34]); } s.bolt = { P, t: 0 }; }
    const b = s.bolt; if (!b) return; b.t += dt; const a = b.t < 0.08 ? 1 : 1 - (b.t - 0.08) / 0.6; if (a <= 0) { s.bolt = null; return; }
    glow(ctx, b.P[0][0], 100, 300, '214,232,255', a * 0.5); ctx.globalAlpha = a; ctx.lineJoin = 'miter'; const n = Math.ceil(b.P.length * Math.min(1, b.t / 0.07)), Q = b.P.slice(0, Math.max(2, n)); path(ctx, Q); ctx.strokeStyle = '#1b1e24'; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = '#f4f9ff'; ctx.lineWidth = 4.5; ctx.stroke(); if (n > 6) { const [x, y] = b.P[4]; path(ctx, [[x, y], [x + 34, y + 30], [x + 26, y + 58], [x + 62, y + 92]]); ctx.lineWidth = 2.6; ctx.stroke(); } ctx.globalAlpha = 1; ctx.lineJoin = 'round';
  }
  function rain(ctx, t, n, a, w) {
    ctx.strokeStyle = 'rgba(20,23,29,' + a + ')'; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < n; i++) { const sp = 820 + r01(i, 71) * 420, y = ((r01(i, 72) * 900 + t * sp) % 860) - 80, x = ((r01(i, 73) * 1500 + Math.floor((r01(i, 72) * 900 + t * sp) / 860) * 337) % 1500) - 60 - y * 0.16, l = 20 + r01(i, 74) * 26; ctx.moveTo(x, y); ctx.lineTo(x - l * 0.16, y + l); } ctx.stroke();
  }

  const FLOOR = { ink: '#101216', dark: ['#20242a', '#2d333b'], num: '#6d7884', key: '#e8eef4', cut: RED, head: RED, shade: '#4b5663', gone: 0.12 };
  Looks.hard = {
    bg(ctx, cam, t, st) {
      const k = Math.floor(performance.now() / 240) % 3, dt = since(st, t); cam.screen(ctx); ctx.lineCap = ctx.lineJoin = 'round';
      const g = ctx.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#353d48'); g.addColorStop(0.32, '#76828e'); g.addColorStop(0.62, '#b7c0c5'); g.addColorStop(1, '#d9dddc'); ctx.fillStyle = g; ctx.fillRect(-10, -10, 1300, 740);
      // it's behind everything, and the storm's round its shoulders
      cam.layer(ctx, 0.05); const x = pinned(cam, 0.05), y = ly(330, 0.05), gz = gaze(st, cam, dt);
      const G = [[x - 372, y + 74], [x + 366, y + 60]];
      const it = { s: 1.12, col: '#414b57', line: '#303944', eye: '255,72,58', grip: G, hands: false }; giant(ctx, x, y, it, gz, t, k);
      G.forEach(([a, b], i) => { ctx.save(); ctx.translate(a - 92, b + 330); const P = [[0, 0], [0, -318 + i * 22], [26, -330], [150, -330], [184, -300 - i * 24], [184, 0]]; fillPoly(ctx, P, '#6d7884'); ctx.fillStyle = '#5f6a77'; for (let q = 0; q < 12; q++) if (r01(q, 90 + i) > 0.35) ctx.fillRect(22 + (q % 4) * 38, -268 + Math.floor(q / 4) * 34, 18, 15); ctx.strokeStyle = '#46515d'; ctx.lineWidth = 2.6; ctx.stroke(sketch('hw' + i, k, [P], 2.4)); ctx.restore(); }); hands(ctx, it);
      cam.screen(ctx); clouds(ctx, st, t, k); bolt(ctx, st, t, dt); rain(ctx, t * 0.8, 40, 0.2, 1.6);
      far(ctx, cam, k); mid(ctx, cam, st, k, t);
      // and the rain coming off the ground, so whoever's fighting stands clear of all of it
      cam.screen(ctx); const h = ctx.createLinearGradient(0, 380, 0, 600); h.addColorStop(0, 'rgba(214,220,222,0)'); h.addColorStop(1, 'rgba(218,223,224,0.62)'); ctx.fillStyle = h; ctx.fillRect(-10, 380, 1300, 350);
      near(ctx, cam, k);
    },
    stage(ctx, cam, t, st, W) {
      SL.Arenas.Page.stage(ctx, cam, t, st, W, FLOOR); const v = cam.view(), a = Math.floor(v.x0 / 90) - 1, b = Math.ceil(v.x1 / 90) + 1;
      // where the drops land
      ctx.strokeStyle = 'rgba(16,18,22,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); const c = [];
      for (let i = a; i <= b; i++) { const T = t * 2.6 + r01(i, 81) * 7, n = Math.floor(T), q = T - n; if (q > 0.34) continue; const x = i * 90 + r01(i, n % 97) * 90, h = q / 0.34; ctx.moveTo(x - 3 - h * 7, -3 - h * 7); ctx.lineTo(x - 5 - h * 10, -5 - h * 11); ctx.moveTo(x + 3 + h * 7, -3 - h * 7); ctx.lineTo(x + 5 + h * 10, -5 - h * 11); c.push([x, h]); } ctx.stroke();
      ctx.strokeStyle = 'rgba(190,202,212,0.4)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (const [x, h] of c) { ctx.moveTo(x + 5 + h * 17, 11); ctx.ellipse(x, 11, 5 + h * 17, 1.5 + h * 3.4, 0, 0, TAU); } ctx.stroke();
    },
    front(ctx, cam, t) {
      cam.screen(ctx); rain(ctx, t, 26, 0.34, 2.3); const g = ctx.createRadialGradient(640, 390, 400, 640, 380, 860); g.addColorStop(0, 'rgba(16,20,27,0)'); g.addColorStop(1, 'rgba(16,20,27,0.5)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    },
  };
  Looks.kit = { glow, sheet, scribble, giant, hands, gaze, since, pinned, hurt, path, jag };
})();
