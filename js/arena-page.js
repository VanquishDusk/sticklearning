/* Stick Legends — THE PAGE: what the plain stage looks like, drawn with the same ink as the menus (doodle.js).
   The fight's on a page somebody is still in the middle of drawing: the two fighters' characters hang behind it, their
   ink running out as their health does; there's a city roughed in, with people on the roofs who've come to watch; and
   the floor is the animation's timeline. It keeps a record: whoever stood somewhere last has their colour on that frame,
   every blow is a key, and every wound is a red one.
   arenas.js calls this for the 'base' look. Hard mode and the finals share its floor and its people (arena-hard.js and
   arena-final.js); the bosses' places draw themselves. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, UI = SL.UI, D = SL.Doodle, TAU = Math.PI * 2, ly = SL.Camera.ly;
  const INK = '#141416', RED = D.RED, rnd = D.rnd;
  /** 0..1, always the same for the same two numbers */
  const r01 = (a, b) => (rnd(a, b) + 1) / 2;

  // ---------------- ruled by hand ----------------
  const memo = new Map();
  /** a shape's outline, k: which drawing of it (0-2). The corners overshoot; no line's quite straight */
  function sketch(key, k, shapes, j) {
    const id = key + ':' + k; let p = memo.get(id); if (p) return p;
    p = new Path2D(); let n = 0; const w = (s) => rnd(n * 3 + s, 4) * j + rnd(n * 3 + s, 20 + k) * j * 0.35;
    for (const S of shapes) {
      const Q = S.map(([x, y]) => { n++; return [x + w(1), y + w(2)]; });
      for (let i = 0; i + 1 < Q.length; i++) { const [a, b] = Q[i], [c, d] = Q[i + 1], L = Math.hypot(c - a, d - b) || 1, o = Math.min(3.5, L * 0.05), ux = ((c - a) / L) * o, uy = ((d - b) / L) * o; n++; p.moveTo(a - ux, b - uy); p.quadraticCurveTo((a + c) / 2 + w(3), (b + d) / 2 + w(4), c + ux, d + uy); }
    }
    memo.set(id, p); return p;
  }
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
  const fillPoly = (ctx, P, col) => { ctx.fillStyle = col; ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.fill(); };

  // ---------------- the people who've come to watch ----------------
  // [knee, foot] and [elbow, hand] for the two legs and the two arms, from the hip and from the shoulder (a person's 1 tall)
  const MEN = {
    stand: [[-0.05, 0.22], [-0.09, 0.44], [0.05, 0.22], [0.09, 0.44], [-0.1, 0.13], [-0.09, 0.28], [0.1, 0.13], [0.09, 0.28]],
    fold: [[-0.05, 0.22], [-0.09, 0.44], [0.05, 0.22], [0.09, 0.44], [-0.12, 0.13], [0.07, 0.14], [0.12, 0.13], [-0.07, 0.17]],
    up: [[-0.07, 0.22], [-0.13, 0.44], [0.07, 0.22], [0.13, 0.44], [-0.13, -0.1], [-0.15, -0.31], [0.13, -0.1], [0.15, -0.31]],
    up2: [[-0.08, 0.2], [-0.12, 0.42], [0.08, 0.2], [0.12, 0.42], [-0.15, -0.04], [-0.26, -0.22], [0.15, -0.04], [0.26, -0.22]],
    point: [[-0.05, 0.22], [-0.09, 0.44], [0.06, 0.22], [0.1, 0.44], [-0.12, 0.12], [-0.03, 0.22], [0.14, 0], [0.31, -0.03]],
    sit: [[0.17, 0], [0.18, 0.22], [0.13, 0.02], [0.1, 0.24], [-0.1, 0.14], [-0.14, 0.29], [0.08, 0.14], [0.14, 0.27]],
    sit2: [[0.17, 0], [0.24, 0.2], [0.13, 0.02], [0.08, 0.24], [-0.1, 0.14], [-0.14, 0.29], [0.08, 0.14], [0.14, 0.27]],
    jabA: [[-0.12, 0.2], [-0.21, 0.42], [0.1, 0.2], [0.13, 0.43], [-0.08, 0.13], [0.09, 0.08], [0.17, 0.02], [0.34, 0]],
    jabB: [[-0.1, 0.2], [-0.16, 0.43], [0.11, 0.19], [0.17, 0.43], [-0.06, 0.13], [0.1, 0.05], [0.1, 0.12], [0.2, -0.02]],
    kick: [[-0.04, 0.22], [-0.08, 0.44], [0.2, -0.04], [0.42, -0.1], [-0.14, 0.08], [-0.22, 0.22], [0.08, 0.13], [0.17, 0.02]],
    reel: [[0.02, 0.22], [-0.06, 0.44], [0.12, 0.2], [0.17, 0.42], [-0.02, 0.14], [0.13, 0.22], [0.12, 0.07], [0.26, 0.08]],
  };
  /** one little stickman: x, y is where the feet go (or the seat, sitting down) */
  function man(ctx, x, y, s, pose, f, col, lean, flag) {
    const M = MEN[pose], sit = pose === 'sit' || pose === 'sit2', hy = sit ? y - s * 0.02 : y - s * 0.44, sx = x + (lean || 0) * s * f, sy = hy - s * 0.3, X = (q, bx) => bx + q[0] * s * f;
    ctx.strokeStyle = col; ctx.lineWidth = s * 0.085; ctx.beginPath();
    for (const i of [0, 2]) { ctx.moveTo(x, hy); ctx.lineTo(X(M[i], x), hy + M[i][1] * s); ctx.lineTo(X(M[i + 1], x), hy + M[i + 1][1] * s); }
    for (const i of [4, 6]) { ctx.moveTo(sx, sy); ctx.lineTo(X(M[i], sx), sy + M[i][1] * s); ctx.lineTo(X(M[i + 1], sx), sy + M[i + 1][1] * s); }
    ctx.moveTo(x, hy); ctx.lineTo(sx, sy - s * 0.05); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(sx + (lean || 0) * s * 0.25 * f, sy - s * 0.15, s * 0.125, 0, TAU); ctx.fill();
    if (flag) { // a flag for whoever they came to see
      const hx = X(M[7], sx), y0 = sy + M[7][1] * s, wv = Math.sin(flag.t * 7 + x) * s * 0.07; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(hx, y0 + s * 0.12); ctx.lineTo(hx + s * 0.05 * f, y0 - s * 0.55); ctx.stroke();
      const tx = hx + s * 0.05 * f, ty = y0 - s * 0.55; ctx.fillStyle = flag.col; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + s * 0.25 * f, ty + wv, tx + s * 0.52 * f, ty + s * 0.05); ctx.lineTo(tx + s * 0.43 * f, ty + s * 0.17); ctx.lineTo(tx + s * 0.5 * f, ty + s * 0.31); ctx.quadraticCurveTo(tx + s * 0.25 * f, ty + s * 0.27 + wv, tx - s * 0.02 * f, ty + s * 0.27); ctx.fill();
    }
  }

  // ---------------- what's roughed in behind the fight. Every layer repeats, so the page never runs out ----------------
  const FAR_P = 2100, MID_P = 2450, NEAR_P = 2700;
  const FAR = (() => { const o = []; let x = 0, i = 0; while (x < FAR_P - 60) { i++; const w = 58 + r01(i, 1) * 84, h = 70 + r01(i, 2) * 175; o.push({ i, x, w, h, kind: Math.floor(r01(i, 3) * 6), rough: r01(i, 5) < 0.2 }); x += w + (r01(i, 4) < 0.25 ? 40 + r01(i, 6) * 60 : -6); } return o; })();
  const MID = [
    { kind: 'roof', x: 40, w: 230, h: 150, who: [[34, 'sit'], [74, 'sit2'], [150, 'cheer'], [190, 'cheer']] }, { kind: 'board', x: 390, w: 250, h: 214, say: 'FIGHT!' }, { kind: 'crowd', x: 690, n: 9 },
    { kind: 'tank', x: 1030, w: 120, h: 236 }, { kind: 'roof', x: 1230, w: 270, h: 104, duel: true }, { kind: 'crane', x: 1590, w: 60, h: 330 }, { kind: 'crowd', x: 1690, n: 7 }, { kind: 'board', x: 1960, w: 200, h: 170, say: 'K.O.' }, { kind: 'roof', x: 2210, w: 170, h: 196, who: [[30, 'cheer'], [120, 'point']] },
  ];
  const NEAR = [{ kind: 'pencil', x: 180, h: 330, a: 0.07 }, { kind: 'bottle', x: 860, h: 116 }, { kind: 'brush', x: 1390, h: 300, a: -0.09 }, { kind: 'rubber', x: 2060, h: 70 }];
  function tiled(cam, p, P, list, pad, fn) {
    const zp = 1 + (cam.Z - 1) * p, c = cam.x * p, h = 660 / zp, x0 = c - h - pad, x1 = c + h + pad;
    for (let k = Math.floor(x0 / P) - 1; k <= Math.floor(x1 / P) + 1; k++) for (const m of list) { const x = m.x + k * P; if (x < x1 && x + (m.w || 60) + pad > x0) fn(m, x, k); }
    return [c - h, c + h];
  }

  /** who's fighting, for the colours. Two of them, except in a mob (then it's just you) */
  function cast(st) {
    const m = st && st.m, F = m && m.fighters; if (!F || !F.length) return [];
    if (m.o && m.o.mode === 'crowd') return m.player ? [m.player] : [];
    return F.slice(0, 2);
  }
  const main = (f) => (f && f.def.colors && f.def.colors.main) || INK;

  function kanji(ctx, cam, st, dt) {
    const C = cast(st); if (!C.length) return; const m = st.m, slide = U.clamp((cam.x - m.arena.width / 2) * 0.05, -70, 70);
    ctx.save(); ctx.font = '900 400px ' + UI.JP; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    C.forEach((f, i) => {
      const ch = String(f.def.kanji || '').slice(0, 1); if (!ch) return; const x = (C.length === 1 ? 640 : i ? 958 : 322) - slide, y = 498, k = U.clamp(f.hp / f.maxHp, 0, 1);
      const q = st.ink[i] = st.ink[i] === undefined ? k : U.damp(st.ink[i], k, 5, dt), top = y - 340 + 385 * (1 - q);
      ctx.fillStyle = main(f);
      // what's left of their ink, and the empty page above it
      ctx.globalAlpha = 0.05; ctx.fillText(ch, x, y);
      ctx.save(); ctx.beginPath(); ctx.moveTo(x - 260, 720); ctx.lineTo(x - 260, top); for (let j = 1; j <= 8; j++) ctx.lineTo(x - 260 + j * 65, top + (q < 0.995 ? Math.sin(j * 1.7 + st.t * 2) * 5 : -40)); ctx.lineTo(x + 260, 720); ctx.clip(); ctx.globalAlpha = 0.13; ctx.fillText(ch, x, y); ctx.restore();
    });
    ctx.restore();
  }

  function far(ctx, cam, k) {
    cam.layer(ctx, 0.12); const y = ly(478, 0.12), FILL = '#f4f4f6', LINE = '#d6d6dc', WIN = '#e2e2e7';
    const [a, b] = tiled(cam, 0.12, FAR_P, FAR, 40, (m, x) => {
      const { w, h, i } = m, t = m.kind; ctx.save(); ctx.translate(x, y);
      const S = [box(0, -h, w, h + 6)];
      if (m.rough) { // only the construction lines so far, in blue pencil
        S.push([[-14, -h], [w + 14, -h]], [[0, -h - 16], [0, 8]], [[w, -h - 16], [w, 8]], [[0, -h], [w, 0]], [[w, -h], [0, 0]]); ctx.strokeStyle = '#c3daf3'; ctx.lineWidth = 1.6; ctx.stroke(sketch('f' + i, k, S, 2)); ctx.restore(); return;
      }
      fillPoly(ctx, S[0], FILL);
      if (t === 1) { const q = box(w * 0.2, -h - 26, w * 0.6, 26); fillPoly(ctx, q, FILL); S.push(q); } else if (t === 2) S.push([[w * 0.5, -h], [w * 0.5, -h - 52]], [[w * 0.32, -h - 34], [w * 0.68, -h - 34]], [[w * 0.4, -h - 44], [w * 0.6, -h - 44]]);
      else if (t === 3) { const q = [[0, -h], [w * 0.5, -h - 34], [w, -h]]; fillPoly(ctx, q, FILL); S.push(q); } else if (t === 4) { const q = box(w * 0.28, -h - 40, w * 0.36, 28); fillPoly(ctx, q, FILL); S.push(q, [[w * 0.32, -h - 12], [w * 0.32, -h]], [[w * 0.6, -h - 12], [w * 0.6, -h]], [[w * 0.26, -h - 40], [w * 0.46, -h - 54], [w * 0.66, -h - 40]]); }
      ctx.fillStyle = WIN; const nx = Math.max(2, Math.floor(w / 24)), gx = w / (nx + 0.6); for (let r = 0; r * 26 + 40 < h; r++) for (let c = 0; c < nx; c++) if (r01(i * 31 + r, c) > 0.36) ctx.fillRect(gx * (c + 0.42), -h + 16 + r * 26, gx * 0.46, 12);
      ctx.strokeStyle = LINE; ctx.lineWidth = 2.2; ctx.stroke(sketch('f' + i, k, S, 2)); ctx.restore();
    });
    return [a, b, y];
  }

  /** the skyline stands on two brush strokes, one in each colour. Whoever's ahead has the longer one */
  function horizon(ctx, st, x0, x1, y) {
    const C = cast(st), w = x1 - x0; if (C.length < 2) { ctx.fillStyle = '#d6d6dc'; ctx.fillRect(x0 - 40, y - 1, w + 80, 3); return; }
    const u = 0.5 + U.clamp(((st.ink[0] || 0) - (st.ink[1] || 0)) * 0.35, -0.36, 0.36), mx = x0 + w * u; ctx.globalAlpha = 0.5;
    for (const i of [0, 1]) {
      ctx.fillStyle = main(C[i]); const d = i ? -1 : 1, e = i ? x1 + 40 : x0 - 40; ctx.beginPath(); ctx.moveTo(e, y - 5); ctx.lineTo(mx - d * 14, y - 4);
      for (let q = 0; q < 5; q++) { const o = rnd(q * 3 + i, 4) * 16; ctx.lineTo(mx - d * (6 + o), y - 4 + q * 2); ctx.lineTo(mx - d * (26 + o * 0.4), y - 2.8 + q * 2); } ctx.lineTo(e, y + 6); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function mid(ctx, cam, st, k, t) {
    cam.layer(ctx, 0.38); const y = ly(526, 0.38), LINE = '#a9a9b3', FILL = '#ffffff', MAN = '#a0a0ab', hype = st.hype || 0, C = cast(st), f7 = Math.floor(t * 7);
    ctx.lineCap = ctx.lineJoin = 'round';
    const zp = 1 + (cam.Z - 1) * 0.38, hw = 700 / zp, cx = cam.x * 0.38; ctx.fillStyle = '#f3f3f5'; ctx.fillRect(cx - hw, y, hw * 2, 900); ctx.strokeStyle = '#cfcfd6'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - hw, y); ctx.lineTo(cx + hw, y); ctx.stroke();
    /** somebody up there: they bounce when it's getting good */
    const fan = (x, yy, id, s, pose) => {
      const wild = hype > 0.35 + r01(id, 8) * 0.4, j = wild ? Math.abs(Math.sin(t * (7 + r01(id, 2) * 3) + id)) * s * 0.2 * Math.min(1, hype + 0.2) : 0, f = x < cx ? 1 : -1, sit = pose === 'sit' || pose === 'sit2';
      const P = sit ? ((f7 >> 2) + id) % 2 ? 'sit' : 'sit2' : wild ? (f7 + id) % 4 < 2 ? 'up' : 'up2' : pose === 'cheer' ? (id % 3 ? 'stand' : 'fold') : pose, who = C.length ? C[id % C.length] : null;
      man(ctx, x, yy - (sit ? 0 : j), s, P, f, MAN, 0.03, who && !sit && id % 3 === 0 ? { col: main(who), t } : null);
    };
    tiled(cam, 0.38, MID_P, MID, 90, (m, X, n) => {
      const key = 'm' + m.x, sd = m.x + n * 7; if (m.kind === 'crowd') { for (let i = 0; i < m.n; i++) fan(X + i * 33 + rnd(sd + i, 1) * 8, y + 3 + (i % 2) * 5, sd + i, 50 + rnd(sd + i, 2) * 6, 'cheer'); return; }
      ctx.save(); ctx.translate(X, y); const { w, h } = m, S = [], face = (q) => { fillPoly(ctx, q, FILL); S.push(q); }, hatch = [];
      if (m.kind === 'roof') {
        face(box(0, -h, w, h + 4)); face(box(-9, -h - 9, w + 18, 12)); for (let i = 0; i < 9; i++) hatch.push([[w - 6, -h + 14 + i * 17], [w - 34 + rnd(i, 3) * 6, -h + 34 + i * 17]]);
        for (let i = 0; i < Math.floor((w - 60) / 44); i++) if (r01(sd, i) > 0.25) { const q = box(20 + i * 44, -h + 26, 22, 30); S.push(q, [[31 + i * 44, -h + 26], [31 + i * 44, -h + 56]]); }
      } else if (m.kind === 'board') {
        S.push([[w * 0.2, 0], [w * 0.2, -h * 0.45]], [[w * 0.8, 0], [w * 0.8, -h * 0.45]], [[w * 0.2, 0], [w * 0.8, -h * 0.42]], [[w * 0.8, 0], [w * 0.2, -h * 0.42]]); face(box(0, -h, w, h * 0.56));
      } else if (m.kind === 'tank') {
        S.push([[8, 0], [22, -h * 0.5]], [[w - 8, 0], [w - 22, -h * 0.5]], [[14, -h * 0.2], [w - 20, -h * 0.45]], [[w - 14, -h * 0.2], [20, -h * 0.45]]); face([[8, -h * 0.5], [6, -h * 0.86], [w - 6, -h * 0.86], [w - 8, -h * 0.5], [8, -h * 0.5]]); face([[-2, -h * 0.86], [w / 2, -h], [w + 2, -h * 0.86], [-2, -h * 0.86]]);
        for (let i = 1; i < 4; i++) S.push([[8, -h * (0.5 + i * 0.09)], [w - 8, -h * (0.5 + i * 0.09)]]);
      } else { // the crane, and whoever's hanging off it
        face(box(0, -h, 26, h)); for (let i = 0; i < 9; i++) S.push([[0, -h + i * (h / 9)], [26, -h + (i + 1) * (h / 9)]]); face(box(-60, -h - 18, 290, 18)); for (let i = 0; i < 9; i++) S.push([[-60 + i * 32, -h], [-44 + i * 32, -h - 18]]); face(box(-58, -h, 34, 28)); S.push([[196, -h], [196, -h + 92]]);
      }
      ctx.strokeStyle = LINE; ctx.lineWidth = 2.8; ctx.stroke(sketch(key + (m.kind === 'roof' ? n % 3 : ''), k, S, 2.2));
      if (hatch.length) { ctx.strokeStyle = '#dcdce2'; ctx.lineWidth = 2.4; ctx.stroke(sketch(key + 'h', k, hatch, 2)); }
      if (m.say) { D.title(ctx, m.say, w / 2, -h * 0.44 - 22, h * 0.36, { color: '#a9a9b3', outer: false, wide: 1.1 }); ctx.globalAlpha = 0.55; D.slab(ctx, w * 0.16, -h * 0.44 - 17, w * 0.68, 7, RED); ctx.globalAlpha = 1; }
      ctx.restore();
      if (m.who) m.who.forEach(([dx, p], i) => fan(X + dx, y - h - (p === 'sit' || p === 'sit2' ? 10 : 9), sd + i * 5 + 3, 52, p));
      if (m.kind === 'crane') { const a = Math.sin(t * 1.3) * 5; man(ctx, X + 196 + a * 0.5, y - h + 150, 50, 'up', 1, MAN, 0.02 * a); }
      if (m.duel) { // these two have been at it all day
        const q = Math.floor(t * 4 + n * 3) % 8, A = ['jabB', 'jabA', 'jabB', 'reel', 'jabB', 'kick', 'jabB', 'reel'][q], B = ['jabB', 'reel', 'jabB', 'jabA', 'jabB', 'reel', 'jabB', 'kick'][q], s = 56, ry = y - h - 9, bob = q % 2 ? 4 : 0;
        man(ctx, X + 112 + (A === 'reel' ? -10 : bob), ry, s, A, 1, MAN, A === 'reel' ? -0.1 : 0.08); man(ctx, X + 158 - (B === 'reel' ? -10 : bob), ry, s, B, -1, MAN, B === 'reel' ? -0.1 : 0.08);
        if (q % 2) { const hx = X + (A === 'reel' ? 122 : 150), hy = ry - s * 0.72; ctx.strokeStyle = RED; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i < 5; i++) { const an = i * 1.26 + q; ctx.moveTo(hx + Math.cos(an) * 8, hy + Math.sin(an) * 8); ctx.lineTo(hx + Math.cos(an) * 16, hy + Math.sin(an) * 16); } ctx.stroke(); }
      }
    });
  }

  /** the tools, left standing about on the page */
  function near(ctx, cam, k) {
    cam.layer(ctx, 0.7); const y = ly(552, 0.7), LINE = '#7b7b86';
    tiled(cam, 0.7, NEAR_P, NEAR, 160, (m, x) => {
      ctx.save(); ctx.translate(x, y); if (m.a) ctx.rotate(m.a); const h = m.h, S = [], face = (q, c) => { fillPoly(ctx, q, c || '#ffffff'); S.push(q); };
      if (m.kind === 'pencil') { // point down, driven into the floor
        face([[0, 14], [-17, -44], [17, -44], [0, 14]]); fillPoly(ctx, [[0, 14], [-6, -8], [6, -8]], '#55555f'); face(box(-17, -h, 34, h - 44)); fillPoly(ctx, box(5, -h, 12, h - 44), '#ececf0'); S.push([[-6, -h], [-6, -44]], [[5, -h], [5, -44]]); face(box(-18, -h - 16, 36, 16), '#dcdce2'); face([[-17, -h - 16], [-15, -h - 38], [15, -h - 38], [17, -h - 16]], '#f08a8f');
      } else if (m.kind === 'brush') {
        face([[-7, 10], [-10, -h * 0.72], [10, -h * 0.72], [7, 10]]); fillPoly(ctx, [[2, 10], [3, -h * 0.72], [10, -h * 0.72], [7, 10]], '#ececf0'); face(box(-13, -h * 0.72 - 34, 26, 34), '#dcdce2'); const b = -h * 0.72 - 34, q = [[-13, b], [-19, b - 28], [-8, b - 62], [7, b - 86], [10, b - 58], [18, b - 26], [13, b]]; face(q, '#f08a8f'); S.push([[-4, b - 8], [0, b - 50]], [[6, b - 6], [6, b - 40]]);
      } else if (m.kind === 'bottle') {
        face([[-52, 4], [-54, -h * 0.55], [-24, -h * 0.76], [24, -h * 0.76], [54, -h * 0.55], [52, 4]]); fillPoly(ctx, [[-47, 2], [-48, -h * 0.4], [48, -h * 0.44], [47, 2]], '#4a4a54'); face(box(-28, -h, 56, h * 0.24), '#dcdce2'); face(box(-30, -h * 0.36, 60, 24)); ctx.fillStyle = '#7b7b86'; ctx.font = '13px ' + UI.PIXEL; ctx.textAlign = 'center'; ctx.fillText('INK', 0, -h * 0.36 + 17);
      } else {
        ctx.rotate(-0.1); face(box(-66, -h + 6, 132, h)); face(box(-66, -h + 6, 50, h), '#f08a8f'); S.push([[-16, -h * 0.4], [66, -h * 0.4]]);
        ctx.fillStyle = '#dcdce2'; for (let i = 0; i < 7; i++) ctx.fillRect(74 + i * 13, -2 - r01(i, 5) * 6 + i * 0.9, 9, 4);
      }
      ctx.strokeStyle = LINE; ctx.lineWidth = 3.4; ctx.stroke(sketch('n' + m.x, k, S, 1.6)); ctx.restore();
    });
  }

  // ---------------- the timeline ----------------
  const FW = 26, ROW = 24, Y0 = 40;
  const PAGE = { ink: INK, dark: ['#25252b', '#34343b'], num: '#77777f', key: '#ffffff', cut: RED, head: RED };
  SL.Arenas.Page = {
    /** what the other looks draw with too (arena-hard.js, arena-final.js) */
    kit: { sketch, box, fillPoly, man, r01, tiled, cast, main },
    init(m) { return { page: true, m: m || null, t: 0, ink: [], own: new Map(), key: new Set(), cut: new Set(), was: new Map() }; },
    /** the floor keeps up with the fight */
    tick(st, dt) {
      st.t += dt; const m = st.m; if (!m || !m.fighters) return; const C = cast(st);
      for (const f of m.fighters) {
        if (!f || f.hp === undefined) continue; const c = Math.floor(f.x / FW); let w = st.was.get(f); if (!w) { w = { c, hp: f.hp, s: f.state }; st.was.set(f, w); }
        const i = C.indexOf(f); if (i >= 0 && f.y > -6 && f.y < 6) { const col = main(f), a = Math.abs(c - w.c) > 24 ? c : Math.min(c, w.c), b = Math.abs(c - w.c) > 24 ? c : Math.max(c, w.c); for (let q = a; q <= b; q++) st.own.set(q, col); }
        if (f.hp < w.hp - 1) st.cut.add(c); if (f.state !== w.s && (f.state === 'attack' || f.state === 'ability')) st.key.add(c);
        w.c = c; w.hp = f.hp; w.s = f.state;
      }
      if (st.was.size > 60) for (const f of st.was.keys()) if (!m.fighters.includes(f)) st.was.delete(f);
    },
    bg(ctx, cam, t, st) {
      const k = Math.floor(performance.now() / 280) % 3, dt = U.clamp(t - (st.lt === undefined ? t : st.lt), 0, 0.1); st.lt = t;
      cam.screen(ctx); ctx.fillStyle = '#ffffff'; ctx.fillRect(-10, -10, 1300, 740);
      kanji(ctx, cam, st, dt); ctx.lineCap = ctx.lineJoin = 'round';
      const [a, b, y] = far(ctx, cam, k); horizon(ctx, st, a, b, y); mid(ctx, cam, st, k, t); near(ctx, cam, k);
    },
    /** W: how wide the stage is. pal: another look's colours for it (gone: how many of the frames are missing) */
    stage(ctx, cam, t, st, W, pal) {
      const Q = pal || PAGE; cam.world(ctx); const v = cam.view(), L = Math.max(-2000, v.x0 - 120), R = Math.min(W + 2000, v.x1 + 120), wv = st.wave && st.wave.amp >= 0.5 ? st.wave : null;
      // the ink. Its edge is ragged, and a sound can run along it
      ctx.fillStyle = Q.ink; ctx.beginPath(); ctx.moveTo(L, 1600); const sx = wv ? 12 : 36;
      for (let x = Math.floor(L / sx) * sx; x <= R + sx; x += sx) { let y = -1.4 + rnd(Math.round(x / 36), 5) * 1.1; if (wv) { const d = Math.abs(x - wv.x); y += Math.sin(d * 0.045 - wv.ph) * wv.amp * Math.exp(-d / (wv.len || 700)); } ctx.lineTo(x, y); }
      ctx.lineTo(R + sx, 1600); ctx.fill(); if (Q.edge) { ctx.strokeStyle = Q.edge; ctx.lineWidth = 4; ctx.stroke(); }
      // the frames: who was here last, the keys, the blood
      const c0 = Math.floor(L / FW), c1 = Math.ceil(R / FW);
      const cells = (row, pick) => { const y = Y0 + row * (ROW + 5), by = new Map(); for (let c = c0; c <= c1; c++) { if (gone(c, row)) continue; const col = pick(c); if (!by.has(col)) by.set(col, []); by.get(col).push(c); } for (const [col, l] of by) { ctx.fillStyle = col; ctx.beginPath(); for (const c of l) ctx.rect(c * FW, y, FW - 3, ROW); ctx.fill(); } };
      const dark = (c) => (((c % 5) + 5) % 5 === 4 ? Q.dark[1] : Q.dark[0]), gone = Q.gone ? (c, row) => r01(c * 1.7 + 3, row + 11) < Q.gone : () => false;
      cells(0, (c) => { const o = st.own.get(c); return !o || o === INK || o === '#1c1b1f' ? (o && Q.shade) || dark(c) : o; }); cells(1, dark); cells(2, dark);
      const dots = (row, has, col) => { ctx.fillStyle = col; ctx.beginPath(); for (let c = c0; c <= c1; c++) if (has(c)) { const x = c * FW + (FW - 3) / 2, y = Y0 + row * (ROW + 5) + ROW / 2; ctx.moveTo(x + 5, y); ctx.arc(x, y, 5, 0, TAU); } ctx.fill(); };
      dots(1, (c) => st.key.has(c), Q.key); dots(2, (c) => st.cut.has(c), Q.cut);
      ctx.font = '11px ' + UI.PIXEL; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = Q.num; for (let c = Math.floor(c0 / 10) * 10; c <= c1; c += 10) ctx.fillText(String((((c + 100) % 1000) + 1000) % 1000).padStart(3, '0'), c * FW, Y0 - 9);
      // the playhead, at a dozen frames a second
      const n = 64, f = Math.floor(st.t * 12) % n; ctx.fillStyle = Q.head; for (let c = Math.floor(c0 / n) * n + f; c <= c1; c += n) { ctx.fillRect(c * FW + 9, Y0 - 8, 3.5, ROW * 3 + 24); ctx.fillRect(c * FW + 2, Y0 - 14, 17, 10); }
    },
  };
})();
