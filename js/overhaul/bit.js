/* =====================================================================
   BIT — Eight by Eight 八   (OVERHAUL, part 7: the prize for floor 15 of THE CLIMB)
   A stickman drawn on a grid, in four colours, three frames at a time.
   BRICKS: his moves leave real bricks on the stage. You can stand on them,
   and everything else he does gets something out of them: the ball breaks
   them and speeds up, the big mouth eats them and grows, a foe who is
   knocked into them gets hurt. Six in a row clear, and blow up.
   BITS: every brick used up is a square on his scarf. Eight make a byte:
   POWER UP for a few seconds.
   Unlock: reach floor 15 in THE CLIMB.
   To remove BIT alone: delete bit.js, bit-kills.js and bit-ending.js and their three lines in index.html.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, OV = SL.OV;
  if (!OV) return;
  const U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2, E = U.ease;
  /** one of his pixels, in the world; a brick is eight of them across; a line is six bricks */
  const PX = 3.5, CELL = 28, LINE = 6, POWER_T = 6.5, KIT = 1.07;

  /** black, brick, gold, white: that's all there is. A skin swaps the set (def.BT) */
  const BASE = { id: 'a', c: ['#000000', '#a83d2b', '#e1a243', '#ffffff'], rgb: ['0,0,0', '168,61,43', '225,162,67', '255,255,255'] };
  const pal = (f) => (f && ((f.def && f.def.BT) || f.BT)) || BASE;

  // =====================================================================
  // pixels
  // =====================================================================
  const CH = { K: 0, R: 1, G: 2, W: 3 };
  const SPR = new WeakMap();
  /** a sprite written out in letters (K R G W, anything else is see-through) as a little canvas */
  function sprite(rows, B, swap) {
    let M = SPR.get(rows); if (!M) SPR.set(rows, (M = {}));
    const key = B.id + (swap || ''); if (M[key]) return M[key];
    const w = Math.max(...rows.map((r) => r.length)), cv = document.createElement('canvas'); cv.width = w; cv.height = rows.length;
    const g = cv.getContext('2d');
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { let k = CH[r[x]]; if (k === undefined) continue; if (swap) k = swap.charCodeAt(k) - 48; g.fillStyle = B.c[k]; g.fillRect(x, y, 1, 1); } });
    return (M[key] = cv);
  }
  const hard = (ctx, fn) => { const s = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; fn(); ctx.imageSmoothingEnabled = s; };
  /** draw one, its middle bottom on x, y. o: p pixel size, flip, rot, ax/ay the anchor (0..1), swap */
  function put(ctx, rows, B, x, y, o) {
    o = o || {}; const cv = sprite(rows, B, o.swap), p = o.p || PX, ax = o.ax === undefined ? 0.5 : o.ax, ay = o.ay === undefined ? 1 : o.ay;
    hard(ctx, () => {
      if (o.flip || o.rot) { ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1); ctx.drawImage(cv, -cv.width * p * ax, -cv.height * p * ay, cv.width * p, cv.height * p); ctx.restore(); } else ctx.drawImage(cv, Math.round(x / p) * p - Math.round(cv.width * ax) * p, Math.round(y / p) * p - Math.round(cv.height * ay) * p, cv.width * p, cv.height * p);
    });
  }

  // ---------------- letters: five by five ----------------
  const FONT = {
    A: [14, 17, 31, 17, 17], B: [30, 17, 30, 17, 30], C: [15, 16, 16, 16, 15], D: [30, 17, 17, 17, 30], E: [31, 16, 30, 16, 31], F: [31, 16, 30, 16, 16], G: [15, 16, 19, 17, 15], H: [17, 17, 31, 17, 17], I: [31, 4, 4, 4, 31],
    J: [7, 1, 1, 17, 14], K: [17, 18, 28, 18, 17], L: [16, 16, 16, 16, 31], M: [17, 27, 21, 17, 17], N: [17, 25, 21, 19, 17], O: [14, 17, 17, 17, 14], P: [30, 17, 30, 16, 16], Q: [14, 17, 21, 18, 13], R: [30, 17, 30, 18, 17],
    S: [15, 16, 14, 1, 30], T: [31, 4, 4, 4, 4], U: [17, 17, 17, 17, 14], V: [17, 17, 17, 10, 4], W: [17, 17, 21, 27, 17], X: [17, 10, 4, 10, 17], Y: [17, 10, 4, 4, 4], Z: [31, 2, 4, 8, 31],
    0: [14, 19, 21, 25, 14], 1: [4, 12, 4, 4, 14], 2: [30, 1, 14, 16, 31], 3: [30, 1, 14, 1, 30], 4: [18, 18, 31, 2, 2], 5: [31, 16, 30, 1, 30], 6: [14, 16, 30, 17, 14], 7: [31, 1, 2, 4, 4], 8: [14, 17, 14, 17, 14], 9: [14, 17, 15, 1, 14],
    '?': [30, 1, 6, 0, 4], '!': [4, 4, 4, 0, 4], '-': [0, 0, 14, 0, 0], '.': [0, 0, 0, 0, 4], x: [0, 10, 4, 10, 0], ':': [0, 4, 0, 4, 0], '/': [1, 2, 4, 8, 16], '+': [0, 4, 14, 4, 0], '>': [8, 12, 14, 12, 8], '*': [10, 31, 31, 14, 4], ' ': [0, 0, 0, 0, 0],
  };
  const textW = (s, p) => (s.length * 6 - 1) * p;
  /** write something in pixels, centred on x with its top at y. o: ink (an outline), align */
  function write(ctx, str, x, y, p, col, o) {
    o = o || {}; str = String(str); const w = textW(str, p); let x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2; x0 = Math.round(x0); y = Math.round(y);
    const pass = (dx, dy) => { for (let i = 0; i < str.length; i++) { const g = FONT[str[i]] || FONT[str[i].toUpperCase()] || FONT['?']; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (g[r] & (16 >> c)) { let n = 1; while (c + n < 5 && g[r] & (16 >> (c + n))) n++; ctx.fillRect(x0 + (i * 6 + c) * p + dx, y + r * p + dy, n * p, p); c += n; } } };
    if (o.ink) { ctx.fillStyle = o.ink; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) pass(a * p, b * p); if (o.drop) pass(p, 2 * p); }
    ctx.fillStyle = col; pass(0, 0);
  }

  // ---------------- the grid a body is painted on ----------------
  const N = 112, CX = 56, CY = 88;
  class Grid {
    constructor() { this.d = new Uint8Array(N * N); }
    clear() { this.d.fill(0); }
    set(x, y, c) { if (x >= 0 && y >= 0 && x < N && y < N) this.d[y * N + x] = c + 1; }
    get(x, y) { return x >= 0 && y >= 0 && x < N && y < N ? this.d[y * N + x] : 0; }
    box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
    /** a line of square stamps, w across */
    line(a, b, w, c) {
      let x = a[0], y = a[1]; const dx = Math.abs(b[0] - x), dy = -Math.abs(b[1] - y), sx = x < b[0] ? 1 : -1, sy = y < b[1] ? 1 : -1, o = w >> 1; let e = dx + dy;
      for (let g = 0; g < 200; g++) { this.box(x - o, y - o, w, w, c); if (x === b[0] && y === b[1]) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x += sx; } if (e2 <= dx) { e += dx; y += sy; } }
    }
    /** a limb, inked first and then coloured in */
    limb(pts, w, c) { for (let i = 1; i < pts.length; i++) this.line(pts[i - 1], pts[i], w + 2, 0); for (let i = 1; i < pts.length; i++) this.line(pts[i - 1], pts[i], w, c); }
    /** stamp a lettered sprite with its point (ax, ay) on (x, y). f: which way it faces, a: turned by (in steps) */
    stamp(rows, x, y, ax, ay, f, a) {
      const h = rows.length, w = rows[0].length;
      if (!a) { for (let r = 0; r < h; r++) for (let c = 0; c < rows[r].length; c++) { const k = CH[rows[r][c]]; if (k !== undefined) this.set(x + (c - ax) * f, y + r - ay, k); } return; }
      const R = Math.ceil(Math.hypot(w, h)), co = Math.cos(a), si = Math.sin(a);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const u = (i * co + j * si) * f, v = -i * si + j * co, c = Math.round(u + ax), r = Math.round(v + ay); if (r < 0 || r >= h || c < 0 || c >= rows[r].length) continue; const k = CH[rows[r][c]]; if (k !== undefined) this.set(x + i, y + j, k); }
    }
    /** a line one pixel wide round everything */
    rim(c) {
      const d = this.d, add = [];
      for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (!d[i] && (d[i - 1] || d[i + 1] || d[i - N] || d[i + N])) add.push(i); }
      for (const i of add) d[i] = c + 1;
    }
  }
  const G = new Grid();
  const HEXV = {}; const rgba = (h) => HEXV[h] || (HEXV[h] = (255 << 24) | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16));
  const IMG = new ImageData(N, N), I32 = new Uint32Array(IMG.data.buffer);
  /** put the grid on a canvas. map: which colour each of the four comes out as */
  function flush(Q, B, map) {
    const d = G.d; let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let i = 0; i < d.length; i++) { const k = d[i]; if (!k) { I32[i] = 0; continue; } I32[i] = rgba(B.c[map ? map[k - 1] : k - 1]); const x = i % N, y = (i / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (!Q.cv) { Q.cv = document.createElement('canvas'); Q.cv.width = Q.cv.height = N; Q.g = Q.cv.getContext('2d'); }
    Q.g.putImageData(IMG, 0, 0); Q.b = x1 < x0 ? null : [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; Q.d = Q.d || new Uint8Array(N * N); Q.d.set(d);
  }
  /** a body's canvas on the stage: its feet at x, y, p to the pixel */
  function show(ctx, Q, x, y, p) { const b = Q.b; if (!b) return; hard(ctx, () => ctx.drawImage(Q.cv, b[0], b[1], b[2], b[3], x + (b[0] - CX) * p, y + (b[1] - CY) * p, b[2] * p, b[3] * p)); }

  // =====================================================================
  // what he looks like
  // =====================================================================
  const HEAD = [
    '..KKKKKKKK..',
    '.KGGGGGGGGK.',
    'KGGGGGGGGGGK',
    'KGGWWWWWWWWK',
    'KGWWWKWWKWWK',
    'KGWWWKWWKWWK',
    'KGWWWKWWKWWK',
    'KGWWWWWWWWWK',
    'KGGWWWWWWWWK',
    '.KGGWWWWWWK.',
    '..KKKKKKKK..'];
  const face = (a, b, c, d) => HEAD.map((r, i) => (i === 4 ? a : i === 5 ? b : i === 6 ? c : i === 7 ? d || r : r));
  const FACES = {
    idle: HEAD,
    blink: face('KGWWWWWWWWWK', 'KGWWWWWWWWWK', 'KGWWKKWKKWWK'),
    mad: face('KGWKWWWWWKWK', 'KGWWKWWWKWWK', 'KGWWKWWWKWWK'),
    hurt: face('KGWKWKWKWKWK', 'KGWWKWWWKWWK', 'KGWKWKWKWKWK', 'KGWWWWKWWWWK'),
    glad: face('KGWWWWWWWWWK', 'KGWWKWWWKWWK', 'KGWKWKWKWKWK', 'KGWWWRRRWWWK'),
    sad: face('KGWWWWWWWWWK', 'KGWKKKWKKKWK', 'KGWWWWWWWWWK', 'KGWWWKKKWWWK'),
  };
  /** the plume on his hood: three frames of it */
  const PLUME = [['.KKKK...', 'KRRRRK..', 'KRRKRRK.', '.KKKRRK.', '...KRRRK', '....KKKK'], ['KKKK....', 'RRRRKK..', 'KKRRRRK.', '..KKRRK.', '...KRRRK', '....KKKK'], ['........', 'KKKKK...', 'RRRRRKK.', 'KKKRRRRK', '...KRRRK', '....KKKK']];
  const BOOT = ['KKKK.', 'KRRKK', 'KRRRK', 'KKKKK'];
  /** the head of him when he's nothing but a mouth. 0 shut .. 2 wide */
  function maw(open, big) {
    const r = Math.round(10 + big * 5), a = [0.03, 0.3, 0.62][open], W = r * 2 + 1, hx = -Math.round(r * 0.72), out = [];
    /** the top (or bottom) jaw at a point in its own frame: along from the hinge, and away from the bite */
    const jaw = (u, v, up) => {
      const L = r - hx, H = up ? r : Math.round(r * 0.62), b = Math.round(r * 0.3);
      if (v >= 0) { if (u < -b || u > L || v > H || (u > L - 2 && v > H - 2) || (u < -b + 2 && v > H - 2)) return '.'; if (v < 1 && u > r * 0.42) return 'K'; if (up) { const ex = u - Math.round(L * 0.58), ey = v - Math.round(r * 0.42); if (ex >= -1 && ex <= 2 && ey >= 0 && ey <= 3 && !(ey === 3 && ex > 0)) return 'K'; } return (up && v > H * 0.66) || u < r * 0.42 ? 'G' : 'W'; }
      // teeth
      const k = ((Math.round(u) % 5) + 5) % 5, d = 3.4 - Math.abs(k - 2) * 1.3; return u > r * 0.5 && u < L - 1 && -v <= d ? 'W' : '.';
    };
    const C = Math.cos(a * 1.2), S = Math.sin(a * 1.2), c2 = Math.cos(a * 0.6), s2 = Math.sin(a * 0.6), T = Math.round(r * 2), g = [];
    for (let y = -T; y <= r + 5; y++) { const row = []; for (let x = -r - 12; x <= r + 6; x++) { const X = x - hx, up = jaw(X * C - y * S * 1, -(X * S + y * C), true), dn = jaw(X * c2 + y * s2, -X * s2 + y * c2 - 1, false); let k = up !== '.' ? up : dn; if (k === '.' && open && X > -2) { const an = Math.abs(Math.atan2(y, X + 1)), d = Math.hypot(X, y); if (an < a * 1.2 + 0.1 && d < r * 0.95) k = d < r * 0.75 && y > -1 ? 'R' : 'K'; } row.push(k); } g.push(row); }
    const e = (y, x) => g[y] && g[y][x] && g[y][x] !== '.';
    g.forEach((row, y) => out.push(row.map((k, x) => (k !== '.' ? k : e(y - 1, x) || e(y + 1, x) || e(y, x - 1) || e(y, x + 1) ? 'K' : '.')).join('')));
    out.r = r; out.ax = r + 12; out.ay = T; return out;
  }
  const MAWS = {};
  const mawAt = (o, b) => { b = Math.min(5, Math.round(b * 4)); return MAWS[o + ':' + b] || (MAWS[o + ':' + b] = maw(o, b / 4)); };

  const PAD = ['KKKKKKKK', 'KWKWWRRK', 'KKKKWWWK', 'KWKWRRWK', 'KKKKKKKK'];
  const SWORD = ['....KKKKKKKKK.', '.KKKKWWWWWWWWK', 'KRRKGWWWWWWWWK', '.KKKKWWWWWWWWK', '....KKKKKKKKK.'];
  const PADDLE = ['KKKK', 'KWWK', 'KGGK', 'KRRK', 'KRRK', 'KRRK', 'KRRK', 'KGGK', 'KWWK', 'KKKK'];
  const CART = ['.KKKKKKKKK.', 'KGGGGGGGGGK', 'KGKKKKKKKGK', 'KGKRRRWWKGK', 'KGKRWRRWKGK', 'KGKKKKKKKGK', 'KGGGGGGGGGK', 'KGKGKGKGKGK', '.KWKWKWKWK.'];
  const POGO = ['..KK..', '.KGGK.', '.KGGK.', '.KGGK.', '.KKKK.', 'KWWWWK', '.KKKK.', 'KWWWWK', '.KKKK.', 'KRRRRK', 'KRRRRK', '.KKKK.'];
  const SHIP = [
    '.....KKKK.....................',
    '....KRRRRK....................',
    '....KRRRRRK...................',
    '.....KRRRRRK..................',
    'KKK..KGGGGGGKKKKKKKKK.........',
    'KRRK.KWWWWWWWWWWWWWWWKKKK.....',
    'KRRRKGWWWWWWWWWWWWWWWWGGGKKK..',
    'KRRRGGWWKWWKWWKWWWWWWGGGGGRRKK',
    'KRRRGGGWWWWWWWWWWWWWGGGGGGRRRK',
    'KRRRKGGGGGGGGGGGGGGGGGGGGGKKK.',
    'KRRK.KKRRRRRKKKKKKKKKKKKKK....',
    'KKK..KRRRRRK..................',
    '....KRRRRRK...................',
    '....KKKKKK....................'];
  const FLAME = [['KK....', '.KGKK.', 'KWWGGK', '.KGKK.', 'KK....'], ['......', '..KKK.', '.KWGGK', '..KKK.', '......']];
  const TILES = [
    ['KKKKKKKK', 'KWWWWWRK', 'KWRRRRRK', 'KWRRRRRK', 'KWRRRRRK', 'KWRRRRRK', 'KRRRRRRK', 'KKKKKKKK'],
    ['KKKKKKKK', 'KWWWWWGK', 'KWGGGGGK', 'KWGGGGGK', 'KWGGGGGK', 'KWGGGGGK', 'KGGGGGGK', 'KKKKKKKK'],
    ['KKKKKKKK', 'KWWWWWWK', 'KWRRRRWK', 'KWRWWRWK', 'KWRWWRWK', 'KWRRRRWK', 'KWWWWWWK', 'KKKKKKKK'],
    ['KKKKKKKK', 'KGGGGGGK', 'KGWWWWGK', 'KGWKKWGK', 'KGWKKWGK', 'KGWWWWGK', 'KGGGGGGK', 'KKKKKKKK'],
  ];
  const HOT = ['KKKKKKKK', 'KWWWWWWK', 'KWWWWWWK', 'KWWWWWWK', 'KWWWWWWK', 'KWWWWWWK', 'KWWWWWWK', 'KKKKKKKK'];

  /** joints onto the grid */
  function onGrid(pup, J) { const p = PX * J.s; return (q) => [Math.round((q.x - pup.x) / p) + CX, Math.round((q.y - pup.y) / p) + CY]; }
  const step8 = (a) => { const q = Math.PI / 8, r = Math.round(a / q); return Math.abs(r) < 1.5 ? 0 : r * q; };
  /** how far over the head has gone */
  const tiltOf = (J) => step8(Math.atan2(J.up.x, -J.up.y));

  /** the classic look */
  function hero(pup, J, q) {
    const f = J.facing, fx = pup.fx, hip = q(J.hip), nk = q(J.neck), sh = q(J.sh), t = pup.t;
    const boot = (k) => { const a = q(J[k]); G.stamp(BOOT, a[0], a[1], 1, 2, f, 0); };
    G.limb([hip, q(J.kB), q(J.fB)], 2, 2); boot('fB');
    G.limb([sh, q(J.eB), q(J.hB)], 2, 2); const hb = q(J.hB); G.box(hb[0] - 2, hb[1] - 2, 5, 5, 0); G.box(hb[0] - 1, hb[1] - 1, 3, 3, 3);
    G.limb([hip, q(J.kF), q(J.fF)], 2, 2); boot('fF');
    G.limb([nk, hip], 4, 1);
    const bx = Math.round((nk[0] + hip[0] * 3) / 4), by = Math.round((nk[1] + hip[1] * 3) / 4); G.box(bx - 2, by, 4, 1, 2); G.box(bx - 2 + (f > 0 ? 2 : 1), by - 1, 1, 2, 3);
    const h = q(J.head), a = tiltOf(J), H = FACES[fx.face] || (t % 3.1 < 0.12 ? FACES.blink : HEAD);
    const ph = PLUME[Math.floor(t * 7) % 3], ox = Math.sin(a), oy = -Math.cos(a);
    G.stamp(ph, h[0] + Math.round(ox * 5 + f * oy * 2), h[1] + Math.round(oy * 5 - f * ox * 2), 6, 5, f, a);
    if (!fx.noHead) G.stamp(H, h[0], h[1], f > 0 ? 5 : 6, 6, f, a);
    if (fx.held) fx.held(G, q, J, f, 0);
    G.limb([sh, q(J.eF), q(J.hF)], 2, 2); const hf = q(J.hF); G.box(hf[0] - 2, hf[1] - 2, 5, 5, 0); G.box(hf[0] - 1, hf[1] - 1, 3, 3, 3);
    if (fx.item) item(fx.item, q, J, f);
  }
  /** what's in his hand */
  function item(k, q, J, f) {
    const h = q(J.hF), dx = J.hF.x - J.eF.x, dy = J.hF.y - J.eF.y, a = Math.atan2(dy, dx * f) * f;
    if (k === 'sword') { G.stamp(SWORD, h[0], h[1], 2, 2, f, step8(a)); G.box(h[0] - 1, h[1] - 1, 3, 3, 3); } else if (k === 'pad') G.stamp(PAD, h[0], h[1] - 1, 3, 2, f, 0);
    else if (k === 'paddle') G.stamp(PADDLE, h[0] + f * 3, h[1], 2, 5, f, 0);
    else if (k === 'cart') G.stamp(CART, h[0] + f * 2, h[1] - 3, 5, 5, f, 0);
    else if (k === 'coin') { G.box(h[0] - 1 + f * 3, h[1] - 5, 3, 5, 0); G.box(h[0] + f * 3, h[1] - 4, 1, 3, 2); }
  }
  /** nothing but a mouth on two little legs */
  function chomper(pup, J) {
    const fx = pup.fx, f = J.facing, o = fx.chew === undefined ? Math.floor(pup.t * 14) % 3 : fx.chew, M = mawAt(o, fx.big || 0), r = M.r, st = Math.floor(pup.t * 16) % 2, y = CY - Math.round(r * 0.62) - 4 - (o === 2 ? Math.round(r * 0.45) : o === 1 ? Math.round(r * 0.2) : 0);
    for (const s of [0, 1]) { const u = s === st; G.limb([[CX + (s ? 4 : -4), CY - 7], [CX + (s ? 4 : -4) + (u ? f * 2 : -f), CY - (u ? 4 : 2)]], 2, 2); G.stamp(BOOT, CX + (s ? 4 : -4) + (u ? f * 2 : -f), CY - (u ? 3 : 1), 1, 2, f, 0); }
    const pl = PLUME[Math.floor(pup.t * 9) % 3]; G.stamp(pl, CX - f * Math.round(r * 0.35), y - r - (o === 2 ? Math.round(r * 0.3) : o), 6, 5, f, 0);
    G.stamp(M, CX, y, M.ax, M.ay, f, 0);
  }

  const POWERS = [[0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2]];
  /** his picture right now: drawn afresh twenty times a second, and no faster */
  function frame(pup) {
    const Q = pup._bt || (pup._bt = { t: -9 }), fx = pup.fx, B = pal(pup), key = (pup.flash > 0 ? 'f' : '') + pup.facing + (fx.item || '') + (fx.chomp ? 'c' + (fx.big || 0) : '') + (fx.face || '') + B.id + (fx.star ? 's' + (Math.floor(pup.t * 7) % 3) : '') + (pup.glow > 0.7 ? Math.floor(pup.t * 3) % 2 : '') + (fx.held ? 'h' : '') + (fx.fr || '');
    if (Q.cv && Q.key === key && pup.t - Q.t < 0.05 && pup.t >= Q.t) return Q;
    Q.t = pup.t; Q.key = key; G.clear();
    const J = pup.J, q = onGrid(pup, J);
    if (fx.chomp) chomper(pup, J); else (B.paint || hero)(pup, J, q);
    if (pup.glow > 0.7 && Math.floor(pup.t * 3) % 2) G.rim(2);
    flush(Q, B, pup.flash > 0 ? [0, 3, 3, 3] : fx.star ? POWERS[Math.floor(pup.t * 7) % 3] : null);
    return Q;
  }
  const at = (v, p) => Math.round(v / p) * p;
  function drawBody(ctx, pup, J, alpha) {
    const Q = frame(pup), p = PX * J.s, sn = J.s < 2, fx = pup.fx; if (!Q.b) return;
    ctx.globalAlpha = alpha; const x = sn ? at(pup.x, p) : pup.x, y = sn ? at(pup.y, p) : pup.y;
    // drawn in from the top, a row at a time (the way in)
    if (fx.boot !== undefined && fx.boot < 1) { const b = Q.b, h = Math.max(1, Math.round(b[3] * fx.boot)); hard(ctx, () => { ctx.drawImage(Q.cv, b[0], b[1] + b[3] - h, b[2], h, x + (b[0] - CX) * p, y + (b[1] + b[3] - h - CY) * p, b[2] * p, h * p); ctx.fillStyle = pal(pup).c[3]; ctx.fillRect(x - 14 * p, y + (b[1] + b[3] - h - 1 - CY) * p, 28 * p, p); }); return; }
    show(ctx, Q, x, y, p);
  }
  /** one flat colour (impact frames, tints) */
  function sil(ctx, pup, J, color, alpha) {
    const Q = frame(pup), p = PX * J.s; if (!Q.b) return; const [bx, by, bw, bh] = Q.b, d = Q.d, x0 = at(pup.x, p), y0 = at(pup.y, p);
    ctx.globalAlpha = alpha; ctx.fillStyle = color;
    for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) if (d[y * N + x]) { let n = 1; while (x + n < bx + bw && d[y * N + x + n]) n++; ctx.fillRect(x0 + (x - CX) * p, y0 + (y - CY) * p, n * p, p + 0.3); x += n; }
    ctx.globalAlpha = 1;
  }
  /** the scarf: a chain of squares that goes where he's been. Two of cloth, and one for every bit he has */
  function scarf(ctx, pup, J, alpha) {
    if (pup.fx.chomp || pup.fx.noScarf || (pup.fx.boot !== undefined && pup.fx.boot < 1)) return;
    const B = pal(pup), s = J.s, p = PX * s, n = 2 + (pup.fx.bits || 0), gap = p * 2.6, L = pup._sc || (pup._sc = []), t = pup.t, dt = pup._st === undefined ? 0 : U.clamp(t - pup._st, 0, 0.05); pup._st = t;
    const ax = J.neck.x - J.fw.x * 2 * s, ay = J.neck.y + 1 * s, f = J.facing;
    if (!L.length || Math.abs(L[0].x - ax) > 400 * s) { L.length = 0; for (let i = 0; i < 11; i++) L.push({ x: ax - f * (i + 1) * gap, y: ay + i * 2 * s }); }
    let hx = ax, hy = ay;
    for (let i = 0; i < 11; i++) {
      const q = L[i]; q.x += (-f * 46 * s) * dt; q.y += (30 + Math.sin(t * 7 - i * 0.8) * 70) * s * dt;
      let dx = q.x - hx, dy = q.y - hy; const d = Math.hypot(dx, dy) || 1; if (d > gap) { q.x = hx + (dx / d) * gap; q.y = hy + (dy / d) * gap; } hx = q.x; hy = q.y;
    }
    ctx.globalAlpha = alpha; const c = pup.fx.star ? [1, 2, 3] : null, m = Math.floor(t * 7);
    for (let pass = 0; pass < 2; pass++) for (let i = n - 1; i >= 0; i--) {
      const q = L[i], w = i < 2 ? 3 : 2, x = at(q.x, p), y = at(q.y, p);
      if (!pass) { ctx.fillStyle = B.c[0]; ctx.fillRect(x - (w / 2 + 1) * p, y - (w / 2 + 1) * p, (w + 2) * p, (w + 2) * p); } else { ctx.fillStyle = B.c[c ? c[(i + m) % 3] : i < 2 ? 1 : i % 2 ? 3 : 2]; ctx.fillRect(x - (w / 2) * p, y - (w / 2) * p, w * p, w * p); }
    }
  }
  const DECOR = { back(ctx, pup, J, a) { scarf(ctx, pup, J, a); }, weapon(ctx, pup, J, a) { drawBody(ctx, pup, J, a); if (pup.fx.over) pup.fx.over(ctx, pup, J, a); } };

  // ---------------- anybody at all, in four colours ----------------
  let dmC = null, dmG = null;
  /** somebody else's body, turned into one of his sprites. p: how much of the world one pixel covers */
  function demake(pup, B, p) {
    const Q = pup._dm || (pup._dm = { t: -9 }); if (Q.cv && Math.abs(pup.t - Q.t) < 0.07 && Q.p === p && Q.id === B.id) return Q;
    Q.t = pup.t; Q.p = p; Q.id = B.id;
    if (!dmC) { dmC = document.createElement('canvas'); dmC.width = dmC.height = N; dmG = dmC.getContext('2d', { willReadFrequently: true }); }
    dmG.setTransform(1, 0, 0, 1, 0, 0); dmG.clearRect(0, 0, N, N); dmG.save(); dmG.setTransform(1 / p, 0, 0, 1 / p, CX - pup.x / p, CY - pup.y / p);
    const a = pup.alpha, fl = pup.flash; pup.alpha = 1; pup.flash = 0; try { pup.draw(dmG); } catch (e) { /* somebody too strange to draw small */ } pup.alpha = a; pup.flash = fl; dmG.restore();
    const im = dmG.getImageData(0, 0, N, N).data, C = B.c.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
    for (let i = 0; i < N * N; i++) {
      const o = i * 4; if (im[o + 3] < 120) { G.d[i] = 0; continue; }
      const r = im[o], g = im[o + 1], b = im[o + 2], l = (r * 3 + g * 5 + b * 2) / 10, mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx - mn;
      // greys go by how light they are; colours are always one of the two that aren't black or white
      G.d[i] = l < 46 && sat < 90 ? 1 : l > 206 && sat < 60 ? 4 : sat < 34 ? (l < 92 ? 1 : l < 150 ? 2 : l < 200 ? 3 : 4) : l > 128 ? 3 : 2;
    }
    G.rim(0); flush(Q, B, null); return Q;
  }

  // =====================================================================
  // the noises it all makes: square waves
  // =====================================================================
  const lastB = {};
  /** notes: [frequency, seconds, slide to, volume, wave] one after another */
  function beep(name, notes, v) {
    const A = Au(); if (!A.ready || A.muted) return; let t = A.ctx.currentTime; if (lastB[name] && t - lastB[name] < 0.04) return; lastB[name] = t;
    try { for (const [f0, d, f1, g, w] of notes) { if (f0) A.tone(t, d * 1.05, { type: w || 'square', f0, f1: f1 || undefined, gain: (g || 0.07) * (v || 1), attack: 0.002, lp: 7000 }); t += d; } } catch (e) { /* no sound */ }
  }
  const S8 = {
    blip: (v, k) => beep('blip', [[520 + (k || 0) * 60, 0.05]], v), tick: (v) => beep('tick', [[300, 0.03, 0, 0.05]], v),
    jump: (v) => beep('jump', [[240, 0.16, 760, 0.06]], v), stomp: (v, k) => beep('stomp', [[420 + (k || 0) * 110, 0.05], [210 + (k || 0) * 60, 0.09, 120]], v),
    coin: (v) => beep('coin', [[880, 0.05], [1175, 0.05], [1568, 0.12]], v), bit: (v, k) => beep('bit', [[700 + (k || 0) * 95, 0.04], [1050 + (k || 0) * 95, 0.05]], v),
    shoot: (v) => beep('shoot', [[1500, 0.09, 260, 0.04]], v), thud: (v) => { beep('thud', [[130, 0.12, 48, 0.12, 'triangle'], [70, 0.06, 40, 0.06]], v); if (v !== 0) Au().play('thunk', 0.5 * (v || 1)); },
    clear: (v) => beep('clear', [[523, 0.05], [659, 0.05], [784, 0.05], [1047, 0.05], [1319, 0.16]], v), power: (v) => beep('power', [[392, 0.05], [523, 0.05], [659, 0.05], [523, 0.05], [659, 0.05], [784, 0.05], [1047, 0.2]], v),
    chomp: (v, k) => beep('chomp', k ? [[330, 0.05, 180], [160, 0.04]] : [[180, 0.05, 330], [380, 0.04]], v), die: (v) => beep('die', [[660, 0.09, 520], [520, 0.09, 380], [380, 0.09, 250], [250, 0.09, 150], [150, 0.3, 50]], v),
    ball: (v, k) => beep('ball', [[440 + Math.min(12, k || 0) * 45, 0.05]], v), boom: (v) => { beep('boom', [[120, 0.08, 60, 0.1], [90, 0.1, 40, 0.1], [60, 0.16, 28, 0.1]], v); Au().play('boom', 0.6 * (v || 1)); },
    warp: (v) => beep('warp', [[900, 0.04], [500, 0.04], [1100, 0.04], [420, 0.04], [1300, 0.04], [300, 0.12, 90]], v), say: (v, k) => beep('say', [[260 + (k || 0) * 40, 0.04, 0, 0.05]], v), over: (v) => beep('over', [[392, 0.16], [330, 0.16], [262, 0.16], [196, 0.42]], v), win: (v) => beep('win', [[523, 0.09], [523, 0.05], [523, 0.05], [659, 0.12], [587, 0.09], [784, 0.3]], v),
  };

  // =====================================================================
  // little things that fly about
  // =====================================================================
  /** a handful of loose pixels */
  function shards(x, y, n, cols, v, o) {
    for (let i = 0; i < n; i++) { const a = o && o.a !== undefined ? o.a + U.rand(-(o.w || 0.6), o.w || 0.6) : U.rand(0, TAU), s = U.rand(0.25, 1) * v; FX.add(Object.assign({ type: 'pixel', x: x + U.rand(-6, 6), y: y + U.rand(-6, 6), vx: Math.cos(a) * s, vy: Math.sin(a) * s - (o && o.up || 0), ay: 1500, floor: 0, life: U.rand(0.4, 0.9), size: PX * U.pick([1.4, 2, 2, 3]), color: U.pick(cols), add: false }, o && o.p)); }
  }
  /** a word or a score that hops up and is gone */
  class Pop {
    constructor(f, x, y, txt, o) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.x = x; this.y = y; this.s = String(txt); this.t = 0; this.dead = false; this.p = 3.5; this.life = 0.75; this.col = 3; Object.assign(this, o); }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) { const B = pal(this.owner), y = this.y - Math.min(5, Math.floor(this.t * 18)) * 8; if (this.life - this.t < 0.2 && Math.floor(this.t * 24) % 2) return; write(ctx, this.s, this.x, y, this.p, B.c[this.hot ? 2 + (Math.floor(this.t * 12) % 2) : this.col], { ink: B.c[0] }); }
  }
  const pop = (f, x, y, s, o) => f.m.addEnt(new Pop(f, x, y, s, o));

  /** a still of him, fading in steps: what a dash leaves behind */
  class Still {
    constructor(f, life) { this.kind = 'fx'; this.layer = 'back'; this.owner = f; this.t = 0; this.life = life || 0.24; this.dead = false; const Q = frame(f.pup); this.x = f.x; this.y = f.y; this.s = f.pup.scale; this.b = Q.b; if (!Q.b) { this.dead = true; return; } this.cv = document.createElement('canvas'); this.cv.width = Q.b[2]; this.cv.height = Q.b[3]; this.cv.getContext('2d').drawImage(Q.cv, Q.b[0], Q.b[1], Q.b[2], Q.b[3], 0, 0, Q.b[2], Q.b[3]); }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) { if (!this.cv) return; const p = PX * this.s, k = Math.floor((this.t / this.life) * 3); ctx.globalAlpha = [0.7, 0.45, 0.2][k] || 0; hard(ctx, () => ctx.drawImage(this.cv, at(this.x, p) + (this.b[0] - CX) * p, at(this.y, p) + (this.b[1] - CY) * p, this.b[2] * p, this.b[3] * p)); ctx.globalAlpha = 1; }
  }

  // ---------------- bits, and what eight of them do ----------------
  class Bit {
    constructor(f, x, y, i) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.x0 = x; this.y0 = y; this.t = -i * 0.05; this.dead = false; this.h = U.rand(40, 110); }
    update(dt) { this.t += dt; const f = this.owner, u = Math.min(1, this.t / 0.34); if (u >= 1) { this.dead = true; if (f.m.fighters.indexOf(f) < 0 || f.hp <= 0) return; f.bits = Math.min(8, (f.bits || 0) + 1); S8.bit(0.7, f.bits); if (f.bits >= 8 && !(f.starT > 0)) powerUp(f); } }
    draw(ctx) { if (this.t < 0) return; const f = this.owner, u = Math.min(1, this.t / 0.34), x = at(U.lerp(this.x0, f.x, u * u), PX), y = at(U.lerp(this.y0, f.y - 84, u * u) - Math.sin(u * Math.PI) * this.h, PX), B = pal(f); ctx.fillStyle = B.c[0]; ctx.fillRect(x - 2 * PX, y - 2 * PX, 4 * PX, 4 * PX); ctx.fillStyle = B.c[Math.floor(this.t * 20) % 2 ? 3 : 2]; ctx.fillRect(x - PX, y - PX, 2 * PX, 2 * PX); }
  }
  function gain(f, n, x, y) { if (!isBit(f) || f.starT > 0) return; for (let i = 0; i < n; i++) f.m.addEnt(new Bit(f, x + U.rand(-12, 12), y + U.rand(-10, 10), i)); }
  function powerUp(f) {
    f.starT = POWER_T; S8.power(1); pop(f, f.x, f.y - 172, 'POWER UP!', { p: 5, hot: true, life: 1.1 });
    FX.ring(f.x, f.y - 58, { r0: 10, r1: 120, life: 0.3, color: pal(f).rgb[2], w: 8 }); shards(f.x, f.y - 60, 14, pal(f).rgb.slice(1), 520, { up: 140 });
  }
  const isBit = (f) => !!(f && f.def && f.def.bitty);

  // =====================================================================
  // the bricks
  // =====================================================================
  let pid = 5e6;
  const colOf = (x) => Math.floor(x / CELL);
  class Bricks {
    constructor(f) { this.kind = 'fx'; this.layer = 'back'; this.owner = f; this.m = f.m; this.L = []; this.at = new Map(); this.runs = []; this.gone = false; this.t = 0; this.crash = 0; }
    // however they go (he turned into somebody else, a new floor), there's nothing left to stand on
    get dead() { return this.gone; }
    set dead(v) { this.gone = v; if (v) this.clear(); }
    clear() { for (const q of this.L) this.off(q); this.L.length = 0; this.at.clear(); this.runs.length = 0; }
    get plats() { return this.m.arena.platforms; }
    get(c, r) { return this.at.get(c * 64 + r); }
    top(c) { let r = 0; for (const q of this.L) if (q.c === c && q.r >= r) r = q.r + 1; return r; }
    add(c, r, col) {
      const A = this.m.arena;
      // (a stage without terrain shares one list of platforms between every match: this one gets its own)
      if (!this.m.terrain && !this.m.btPlats) { this.m.btPlats = true; this.m.arena = Object.assign(Object.create(A), { platforms: (A.platforms || []).slice() }); }
      if (this.get(c, r) || r > 8) return null;
      const q = { c, r, col, t: 0, dy: 0, plat: null, seed: Math.random() }; this.L.push(q); this.at.set(c * 64 + r, q);
      if (this.L.length > 30) this.pop(this.L.find((v) => !v.run), true);
      this.sort(); return q;
    }
    /** only the top of a pile is somewhere to stand */
    sort() {
      for (const q of this.L) {
        const open = !this.get(q.c, q.r + 1), y = -(q.r + 1) * CELL;
        if (q.plat && (!open || q.plat.y !== y)) { this.off(q); }
        if (open && !q.plat) { q.plat = { id: pid++, x: q.c * CELL, y, w: CELL, gone: false, brick: true }; this.plats.push(q.plat); }
      }
    }
    off(q) { if (!q.plat) return; q.plat.gone = true; const i = this.plats.indexOf(q.plat); if (i >= 0) this.plats.splice(i, 1); q.plat = null; }
    /** take one away; the ones above drop. quiet: it just went, nobody gets anything for it */
    pop(q, quiet, v) {
      if (!q || q.gone) return; q.gone = true; this.off(q); this.L.splice(this.L.indexOf(q), 1); this.at.delete(q.c * 64 + q.r);
      const x = (q.c + 0.5) * CELL, y = -(q.r + 0.5) * CELL, B = pal(this.owner);
      shards(x, y, quiet ? 4 : 8, [B.rgb[q.col === 1 || q.col === 3 ? 2 : 1], B.rgb[3], B.rgb[0]], v || 420, { up: 160 });
      if (!quiet) gain(this.owner, 1, x, y);
      for (const w of this.L.filter((w) => w.c === q.c && w.r > q.r).sort((a, b) => a.r - b.r)) { this.at.delete(w.c * 64 + w.r); w.r--; w.dy -= CELL; this.at.set(w.c * 64 + w.r, w); }
      this.sort();
    }
    /** the one at a point, or anywhere in a box */
    hit(x, y) { return y < 0 ? this.get(colOf(x), Math.floor(-y / CELL)) : null; }
    inBox(x, y, hw, hh) { return this.L.filter((q) => Math.abs((q.c + 0.5) * CELL - x) < hw + CELL / 2 && Math.abs(-(q.r + 0.5) * CELL - y) < hh + CELL / 2); }
    /** any row of six or more goes off */
    lines() {
      const rows = {}; for (const q of this.L) if (!q.run) (rows[q.r] || (rows[q.r] = [])).push(q);
      for (const r in rows) {
        const R = rows[r].sort((a, b) => a.c - b.c); let s = 0;
        for (let i = 1; i <= R.length; i++) if (i === R.length || R[i].c !== R[i - 1].c + 1) { if (i - s >= LINE) { const run = { L: R.slice(s, i), t: 0, r: +r }; run.L.forEach((q) => (q.run = run)); this.runs.push(run); S8.clear(1); } s = i; }
      }
    }
    burst(run) {
      const L = run.L.filter((q) => !q.gone); if (!L.length) return; const f = this.owner, m = this.m, x0 = Math.min(...L.map((q) => q.c)) * CELL, x1 = (Math.max(...L.map((q) => q.c)) + 1) * CELL, x = (x0 + x1) / 2, y = -(L[0].r + 0.5) * CELL, B = pal(f), o = f.opp;
      if (m.phase === 'fight') {
        m.addHitbox({ owner: f, x, y: y - 14, hw: (x1 - x0) / 2 + 44, hh: 62, life: 0.07, dmg: 40 + 5 * (L.length - LINE), kb: [300, -860], launch: true, heavy: true, guardBreak: true, stun: 0.6, clash: false, element: '8-bit', kbDir: o ? U.sign(o.x - x) || 1 : 1, line: true });
        this.said = (this.said || 0) + 1; pop(f, x, y - 76, this.said > 1 ? this.said + ' LINES!' : 'LINE!', { p: 6, hot: true, life: 1 }); this.saidT = 0.6;
      }
      m.cam.shake(13); m.hitstop = Math.max(m.hitstop, 0.06); S8.boom(0.9);
      FX.add({ type: 'line', x, y, rot: 0, len: x1 - x0 + 260, life: 0.16, size: 16, color: B.rgb[3], add: false });
      for (const q of L) shards((q.c + 0.5) * CELL, y, 5, B.rgb.slice(1), 700, { up: 200 });
      gain(f, Math.min(6, L.length), x, y); for (const q of L.slice()) this.pop(q, true, 640);
    }
    wipe() { this.dead = true; }
    update(dt, m) {
      const f = this.owner; this.t += dt; this.crash -= dt; if (this.saidT > 0 && (this.saidT -= dt) <= 0) this.said = 0;
      if (m.fighters.indexOf(f) < 0 || !isBit(f)) { for (const q of this.L.slice()) this.pop(q, true); this.wipe(); return; }
      if (m.kill || m.phase === 'ult') { if (this.L.length && this.t > (this.next || 0)) { this.next = this.t + 0.03; this.pop(this.L[this.L.length - 1], true); } if (m.phase !== 'ult' || m.kill) return; }
      for (const q of this.L.slice()) { q.t += dt; if (q.dy < 0) q.dy = Math.min(0, q.dy + 900 * dt); if (q.t > 15 && !q.run) this.pop(q, true); }
      for (const R of this.runs.slice()) { R.t += dt; if (R.t > 0.42) { this.runs.splice(this.runs.indexOf(R), 1); this.burst(R); this.lines(); } }
      const o = f.opp; if (!o || m.phase !== 'fight') return;
      // knocked into a pile of them: they go through it, and it hurts
      if (this.crash <= 0 && o.hp > 0 && (o.state === 'launched' || o.state === 'hurt') && Math.abs(o.vx) > 300) {
        const d = U.sign(o.vx), L = this.inBox(o.x + d * 14, o.y - 52, 12, 46).filter((q) => !q.run);
        if (L.length) {
          this.crash = 0.5; for (const q of L.slice(0, 4)) this.pop(q, false, 560);
          o.takeHit({ dmg: 8 + 3 * Math.min(4, L.length), chip: true, element: '8-bit' }, f, o.x, o.y - 50); o.vx *= 0.35; o.vy = Math.min(o.vy, -360); o.onGround = false; o.plat = null; if (o.state === 'hurt') o.launch(o.vx, -360, 6);
          pop(f, o.x, o.y - 150, 'CRASH!', { p: 4 }); S8.thud(1); m.cam.shake(9);
        }
      }
      // the other side can break them too, with anything heavy
      for (const h of m.hitboxes) if (h.owner !== f && (h.heavy || h.launch) && !h.dead) for (const q of this.inBox(h.x, h.y, h.hw - 6, h.hh - 6)) if (!q.run) this.pop(q, true);
    }
    draw(ctx) {
      const B = pal(this.owner);
      for (const q of this.L) {
        if (q.t > 13 && Math.floor(q.t * 9) % 2) continue;
        const hot = q.run && Math.floor(q.run.t * 14) % 2 === 0; put(ctx, hot ? HOT : TILES[q.col], B, q.c * CELL, -(q.r + 1) * CELL + Math.round(q.dy / PX) * PX, { ax: 0, ay: 0 });
      }
    }
  }
  function bricksOf(f) { if (!f.bk || f.bk.dead || f.m.ents.indexOf(f.bk) < 0) { if (f.bk && !f.bk.dead) f.bk.wipe(); f.bk = f.m.addEnt(new Bricks(f)); } return f.bk; }

  /** the seven shapes, all lying on their widest side: [column, row up] */
  const SHAPES = [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]]];
  const COLS = [2, 0, 1, 3, 1, 0, 2];
  const wide = (S) => Math.max(...S.map((q) => q[0])) + 1;
  /** a piece on its way down: it follows the foe (or your left and right), then drops */
  class Piece {
    constructor(f, i, o) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.i = i; this.S = SHAPES[i]; this.w = wide(this.S); this.t = 0; this.dead = false; this.aim = 0.4; this.st = 0; this.y = -470; this.hit = false; Object.assign(this, o); const q = f.opp; this.c = this.home(q ? q.x : f.x + f.facing * 200); }
    home(x) { return Math.round(x / CELL - this.w / 2); }
    floor() { const K = bricksOf(this.owner); let r = 0; for (const [c, h] of this.S) if (!this.S.some((v) => v[0] === c && v[1] < h)) r = Math.max(r, K.top(this.c + c) - h); return r; }
    /** where it would fit best near here: next to what's already down */
    fit(o) {
      const K = bricksOf(this.owner), c0 = this.c; let best = c0, bs = -1;
      for (const d of [0, -1, 1, -2, 2]) {
        this.c = c0 + d; if (o && (o.x < (this.c - 0.6) * CELL || o.x > (this.c + this.w + 0.6) * CELL)) continue;
        const r = this.floor(), low = this.S.filter((q) => q[1] === 0).map((q) => q[0] + this.c); let n = low.length, a = Math.min(...low) - 1, b = Math.max(...low) + 1; while (K.get(a--, r)) n++; while (K.get(b++, r)) n++;
        const s = n - r * 0.6 - Math.abs(d) * 0.2; if (s > bs) { bs = s; best = this.c; }
      }
      this.c = best;
    }
    update(dt, m) {
      const f = this.owner, o = f.opp; this.t += dt; if (m.phase !== 'fight' || m.fighters.indexOf(f) < 0) { if (m.phase !== 'intro') this.dead = true; return; }
      if (this.t < this.aim) {
        this.st -= dt;
        if (this.st <= 0) { const me = f === m.player && f.in.mx; if (me) this.steer = true; if (this.steer) { if (me) { this.c += U.sign(f.in.mx); S8.tick(0.6); } this.st = 0.055; } else if (o) { const w = this.home(o.x + o.vx * 0.12); if (w !== this.c) { this.c += U.clamp(w - this.c, -3, 3); S8.tick(0.4); } this.st = 0.05; } }
        this.y = -470 + Math.floor(this.t * 12) * 10; return;
      }
      if (!this.go) { this.go = true; if (!this.steer) this.fit(o); this.base = this.floor(); Au().play('whoosh', 0.5); }
      this.y += 2700 * dt; const land = -this.base * CELL;
      if (!this.hit && o && o.hp > 0) for (const [c, r] of this.S) { const x = (this.c + c + 0.5) * CELL, y = this.y - (r + 0.5) * CELL; if (Math.abs(o.x - x) < CELL / 2 + 15 && Math.abs(o.y - 56 - y) < 70) { this.hit = true; m.addHitbox({ owner: f, x: (this.c + this.w / 2) * CELL, y, hw: (this.w * CELL) / 2 + 6, hh: 70, life: 0.05, dmg: this.dmg || 26, kb: [170, -430], launch: true, heavy: true, stun: 0.5, clash: false, element: '8-bit', kbDir: U.sign(o.x - (this.c + this.w / 2) * CELL) || f.facing }); break; } }
      if (this.y >= land) {
        this.dead = true; const K = bricksOf(f), x = (this.c + this.w / 2) * CELL; for (const [c, r] of this.S) K.add(this.c + c, this.base + r, COLS[this.i]); K.lines();
        S8.thud(1); m.cam.shake(8); FX.dust(x - this.w * 12, land, 4, -1); FX.dust(x + this.w * 12, land, 4, 1);
      }
    }
    draw(ctx) {
      const B = pal(this.owner), y = this.t < this.aim ? this.y : at(this.y, PX);
      if (this.t < this.aim) { const b = this.floor(); ctx.globalAlpha = 0.55; ctx.strokeStyle = B.c[0]; ctx.lineWidth = PX; for (const [c, r] of this.S) ctx.strokeRect((this.c + c) * CELL + 2, -(b + r + 1) * CELL + 2, CELL - 4, CELL - 4); ctx.globalAlpha = 1; } else { ctx.globalAlpha = 0.3; ctx.fillStyle = B.c[COLS[this.i] === 1 ? 2 : 1]; for (let i = 0; i < this.w; i++) ctx.fillRect((this.c + i) * CELL + 8, y - 210, 12, 150); ctx.globalAlpha = 1; }
      for (const [c, r] of this.S) put(ctx, TILES[COLS[this.i]], B, (this.c + c) * CELL, y - (r + 1) * CELL, { ax: 0, ay: 0 });
    }
  }
  /** the next shape out of the bag */
  function nextShape(f) { if (!f.bag || !f.bag.length) f.bag = U.shuffle([0, 1, 2, 3, 4, 5, 6, 0]); return f.bag.pop(); }

  // =====================================================================
  // the ball
  // =====================================================================
  const BALL = ['.KKK.', 'KWWWK', 'KWWGK', 'KWGGK', '.KKK.'], BALLH = ['.KKKKK.', 'KGGGGGK', 'KGWWWRK', 'KGWWWRK', 'KGWWRRK', 'KGRRRRK', '.KKKKK.'];
  class Ball {
    constructor(f, x, y, vx, vy) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.x = x; this.y = y; this.v = 760; const d = Math.hypot(vx, vy) || 1; this.vx = vx / d; this.vy = vy / d; this.t = 0; this.pow = 0; this.n = 0; this.cd = 0; this.mine = 0.25; this.dead = false; this.out = true; this.tr = []; }
    turn(dx, dy) { const d = Math.hypot(dx, dy) || 1; this.vx = dx / d; this.vy = dy / d; if (Math.abs(this.vx) < 0.35) { this.vx = 0.35 * (U.sign(this.vx) || 1); const k = Math.hypot(this.vx, this.vy); this.vx /= k; this.vy /= k; } }
    blip() { S8.ball(0.7, this.n + this.pow); }
    /** every bounce leans it towards whoever it's due at next, so it comes back instead of wandering off */
    lean(o) { this.blip(); const f = this.owner, q = this.out ? o : f; if (!q) return; const dx = q.x - this.x, dy = q.y - 60 - this.y, d = Math.hypot(dx, dy) || 1, sx = U.sign(this.vx) || 1, sy = U.sign(this.vy) || 1; let vx = this.vx * 0.5 + (dx / d) * 0.6, vy = this.vy * 0.5 + (dy / d) * 0.6; if (U.sign(vx) !== sx) vx = sx * 0.3; if (U.sign(vy) !== sy) vy = sy * 0.25; this.turn(vx, vy); }
    update(dt, m) {
      const f = this.owner; this.t += dt; this.cd -= dt; this.mine -= dt;
      if (m.phase !== 'fight' || m.fighters.indexOf(f) < 0 || this.t > 7.5) { this.dead = true; shards(this.x, this.y, 5, pal(f).rgb.slice(1), 260); return; }
      this.tr.push([this.x, this.y]); if (this.tr.length > 7) this.tr.shift();
      const V = m.cam.view(), W = m.arena.width, x0 = Math.max(26, V.x0 + 26), x1 = Math.min(W - 26, V.x1 - 26), y0 = Math.max(V.y0 + 90, -440), K = bricksOf(f), o = f.opp, n = Math.max(1, Math.ceil((this.v * dt) / 10)), s = (this.v * dt) / n;
      for (let i = 0; i < n; i++) {
        this.x += this.vx * s; const bx = K.hit(this.x + U.sign(this.vx) * 8, this.y); if (bx && !bx.run) { this.brick(K, bx); this.vx = -this.vx; this.x += this.vx * s * 2; }
        this.y += this.vy * s; const by = K.hit(this.x, this.y + U.sign(this.vy) * 8); if (by && !by.run) { this.brick(K, by); this.vy = -this.vy; this.y += this.vy * s * 2; }
        if (this.x < x0 && this.vx < 0) { this.vx = -this.vx; this.x = x0; this.lean(o); } if (this.x > x1 && this.vx > 0) { this.vx = -this.vx; this.x = x1; this.lean(o); }
        if (this.y > -9 && this.vy > 0) { this.vy = -this.vy; this.y = -9; this.lean(o); } if (this.y < y0 && this.vy < 0) { this.vy = -this.vy; this.lean(o); }
        // off the foe
        if (o && o.hp > 0 && this.cd <= 0 && o.inv <= 0) {
          const b = o.hurtbox(); if (Math.abs(this.x - b.x) < b.hw + 10 && Math.abs(this.y - b.y) < b.hh + 10) {
            const D = U.sign(this.vx) || 1, big = this.smash; this.cd = 0.34; this.smash = false;
            m.addHitbox(Object.assign({ owner: f, x: this.x, y: this.y, hw: 14, hh: 14, life: 0.04, element: '8-bit', clash: false, kbDir: D, x0: this.x }, big ? { dmg: 24 + this.pow, kb: [420, -520], launch: true, heavy: true, stun: 0.5 } : { dmg: Math.min(17, 9 + this.pow), kb: [150, -40], stun: 0.36, noCombo: true }));
            this.v = Math.max(700, this.v * (big ? 0.62 : 0.96)); this.x = b.x - D * (b.hw + 12); this.turn(-D, U.rand(-0.9, -0.15)); this.n++; this.out = false; pop(f, this.x, this.y - 40, 50 * Math.min(8, this.n), { p: 3 }); this.blip();
          }
        }
        // back to him: off the paddle, or whatever he happens to be swinging
        if (this.mine <= 0 && f.hp > 0 && !f.isHit() && Math.abs(this.x - f.x) < 38 && this.y > f.y - 128 && this.y < f.y + 6) {
          this.out = true; const c = o ? o.center() : { x: f.x + f.facing * 300, y: -60 }, sw = f.state === 'attack' && f.st < 0.32; this.mine = 0.3; this.pow = Math.min(9, this.pow + 1); this.v = Math.min(1250, this.v * 1.09);
          this.x = f.x + (U.sign(c.x - f.x) || 1) * 40; f.btPad = 0.18; f.btPadY = this.y;
          if (sw || f.state === 'dash') { this.smash = true; this.v = 1650; this.pow = Math.min(9, this.pow + 1); this.turn(c.x - this.x, c.y - this.y); pop(f, f.x, f.y - 160, 'SMASH!', { p: 4, hot: true }); S8.shoot(1.4); m.cam.shake(7); m.hitstop = Math.max(m.hitstop, 0.05); FX.ring(this.x, this.y, { r0: 6, r1: 70, life: 0.2, color: pal(f).rgb[3], w: 6 }); } else { this.turn(c.x - this.x, (c.y - this.y) * 1.2 - 60); S8.ball(1, 6 + this.pow); }
        }
      }
    }
    brick(K, q) { K.pop(q, false); this.pow = Math.min(9, this.pow + 1); this.n++; this.v = Math.min(1250, this.v * 1.07); this.blip(); }
    draw(ctx) {
      const B = pal(this.owner); this.tr.forEach((q, i) => { ctx.globalAlpha = 0.12 + i * 0.07; ctx.fillStyle = B.c[this.smash || this.pow > 4 ? 1 : 2]; const s = PX * (1 + Math.floor(i / 3)); ctx.fillRect(at(q[0], PX) - s, at(q[1], PX) - s, s * 2, s * 2); }); ctx.globalAlpha = 1;
      put(ctx, this.smash || this.pow > 4 ? BALLH : BALL, B, this.x, this.y, { ay: 0.5 });
    }
  }

  // =====================================================================
  // poses, and the ordinary blows
  // =====================================================================
  const K = {
    idle: P(0.07, 0, 0.75, 1.55, 0.15, 1.65, 0.34, -0.42, -0.3, -0.22),
    jab: P(0.22, -0.12, 1.55, 0.04, -0.5, 1.7, 0.6, -0.55, -0.5, -0.15), wind: P(-0.12, 0.05, -0.7, 1.7, 0.9, 1.4, 0.4, -0.5, -0.45, -0.3), stab: P(0.34, -0.2, 1.52, 0.0, -1.1, 0.4, 0.85, -0.75, -0.7, -0.08),
    kickA: P(-0.05, 0, 0.8, 1.4, -0.4, 1.2, 1.25, -2.0, -0.12, -0.25), kick: P(-0.38, 0.25, 0.4, 0.9, -0.9, 0.6, 1.62, -0.03, -0.12, -0.12), upA: P(0.42, -0.1, 0.1, 1.9, -0.5, 1.2, 1.0, -1.7, -0.3, -1.2), up: P(-0.08, -0.35, 3.05, 0.03, -0.7, 0.9, 1.15, -1.8, 0.1, -0.5),
    pad: P(0.08, 0.2, 0.8, 1.35, 0.6, 1.5, 0.2, -0.15, -0.22, -0.1), padHit: P(0.14, 0.3, 0.95, 1.1, 0.75, 1.3, 0.3, -0.3, -0.25, -0.15), serveA: P(-0.15, -0.35, 2.6, 0.3, 1.9, 0.4, 0.3, -0.2, -0.4, -0.2), serveB: P(0.3, 0, 1.45, 0.1, -0.9, 0.6, 0.75, -0.6, -0.6, -0.1),
    pogoA: P(0.1, 0.1, 1.2, 1.4, 1.1, 1.5, 1.2, -1.9, 1.0, -1.8), pogo: P(0.0, 0.15, 0.85, 1.0, 0.7, 1.1, 0.12, -0.04, -0.06, -0.04), stomp: P(0.05, 0.2, 2.4, 0.4, -2.3, -0.3, 0.35, -0.35, 0.2, -0.45), hop: P(0.0, -0.1, 2.9, 0.1, -0.6, 1.3, 1.4, -2.1, 0.3, -1.0),
    sit: P(0.02, 0, 1.15, 0.6, 1.0, 0.7, 1.45, -1.35, 1.3, -1.25), blow: P(0.16, 0.22, 1.25, 1.35, 0.9, 1.7, 0.2, -0.15, -0.25, -0.1), jam: P(1.0, 0.2, 0.5, 0.02, -0.6, 0.6, 1.25, -1.8, -0.5, -0.9), hold: P(-0.05, -0.25, 2.95, 0.05, -0.2, 1.4, 0.15, -0.1, -0.15, -0.1),
    star: P(0, 0, 1.85, 0.12, -1.85, -0.12, 0.5, -0.06, -0.5, -0.06),
    winA: P(-0.05, -0.22, 3.05, 0, -0.35, 1.6, 0.16, -0.1, -0.16, -0.1), winB: P(0.22, 0.1, 0.5, 2.1, 0.2, 1.9, 0.95, -1.6, -0.2, -1.25), portrait: P(0.05, -0.05, 1.0, 1.5, -0.3, 1.5, 0.3, -0.25, -0.3, -0.15), shrug: P(-0.08, 0.15, 1.1, 1.2, -1.1, -1.2, 0.15, -0.1, -0.15, -0.1),
  };
  const hit = (t, life, ox, oy, hw, hh, dmg, kb, more) => Object.assign({ t, life, ox, oy, hw, hh, dmg, kb, stun: 0.42 }, more);
  const seg = (dur, cancel, a, b, t, hits, more) => { const fx = more && more.fx, it = more && more.item; return Object.assign({ dur, cancel, lunge: 90, keys: [[0, a], [Math.max(0, t - 0.03), a], [t + 0.005, b, E.out], [dur * 0.62, b], [dur, K.idle]], hits, trail: 'handF', trailT: [Math.max(0, t - 0.04), t + 0.1] }, more, { fx(f, tt, dt) { f.pup.fx.item = it && tt < dur * 0.8 ? it : null; if (f.at(t)) S8.tick(1.2); if (fx) fx(f, tt, dt); } }); };
  const combo = [
    seg(0.23, 0.1, K.idle, K.jab, 0.05, [hit(0.05, 0.05, 52, -82, 42, 30, 14, [115, -20])]),
    seg(0.3, 0.14, K.wind, K.stab, 0.07, [hit(0.07, 0.06, 78, -76, 58, 26, 17, [150, -20])], { item: 'sword', lunge: 150, fx(f) { if (f.at(0.07) && f.starT > 0) beam(f); } }),
    seg(0.32, 0.16, K.kickA, K.kick, 0.09, [hit(0.09, 0.06, 56, -66, 48, 40, 18, [170, -40])], { trail: 'footF', lunge: 170 }),
    seg(0.58, 0.34, K.upA, K.up, 0.13, [hit(0.13, 0.09, 40, -100, 50, 66, 27, [170, -880], { launch: true, heavy: true })], { lunge: 130, fx(f) {
      // up, and a brick comes out
      if (f.at(0.13)) { f.d.x = f.x + f.facing * 52; S8.jump(0.7); } if (f.at(0.2) && f.d.brick) { const B = bricksOf(f), c = colOf(f.d.x), q = B.add(c, B.top(c), 3); if (q) { q.dy = -CELL * 1.5; S8.coin(0.7); B.lines(); } }
    } }),
  ];
  /** what the sword does while he's powered up */
  const BEAM = ['...KKKKKK...', '.KKWWWWWWKK.', 'KWWWWGGWWWWK', '.KKWWWWWWKK.', '...KKKKKK...'];
  function beam(f) { S8.shoot(1); f.proj({ x: f.x + f.facing * 70, y: f.y - 78, vx: f.facing * 1300, r: 13, life: 0.8, dmg: 12, kb: [160, -20], stun: 0.35, noCombo: true, clashable: true, render(ctx, p) { put(ctx, BEAM, pal(f), p.x, p.y, { ay: 0.5, flip: p.vx < 0 }); } }); }
  const air = { dur: 0.62, cancel: 0.5, grav: 1.2, trail: null, trailT: [9, 9], keys: [[0, K.pogoA], [0.06, K.pogo, E.out], [0.62, K.pogo]], hits: [hit(0.06, 0.5, 6, -2, 32, 36, 15, [70, 340], { stun: 0.45, once: true })],
    fx(f, t) {
      f.pup.fx.pogo = true; const B = bricksOf(f), q = f.vy > 0 && t > 0.05 ? B.hit(f.x, f.y + 10) || B.hit(f.x + 14, f.y + 10) || B.hit(f.x - 14, f.y + 10) : null;
      if (f.d.pogo || (q && !q.run)) { if (q && !f.d.pogo) B.pop(q, false); S8.jump(1); FX.dust(f.x, f.y, 3); f.y -= 4; f.vy = q && !f.d.pogo ? -900 : -690; f.onGround = false; f.plat = null; f.jumps = Math.max(1, f.jumps); f.toFree(); f.vy = Math.min(f.vy, -690); }
    } };

  // =====================================================================
  // specials: five old games
  // =====================================================================
  const near = (f, x, y) => { const o = f.opp; return o && o.hp > 0 && Math.abs(o.x - f.x) < x && Math.abs(o.y - f.y) < y; };
  /** flat on their feet for a moment: what a stomp does to somebody */
  class Squash {
    constructor(f, o, k) { this.kind = 'fx'; this.owner = f; this.o = o; this.t = 0; this.k = k; this.dead = false; this.kv = {}; }
    update(dt, m) { this.t += dt; const o = this.o, w = Math.floor(Math.min(1, this.t / 0.34) * 4) / 4, s = this.k * (1 - w); if (this.t > 0.34 || m.phase !== 'fight' || o.hp <= 0 || (o.kv && o.kv !== this.kv)) { this.dead = true; if (o.kv === this.kv) o.kv = null; return; } o.kv = this.kv; this.kv.sy = 1 - s; this.kv.sx = 1 + s * 0.7; this.kv.cx = o.x; this.kv.cy = o.y; }
    draw() {}
  }
  const SCORE = [100, 200, 400, 800];
  function leap(f, d, t, T) { const o = f.opp; Object.assign(d, { ph: 1, t0: t, T, x: f.x, y: f.y, h: Math.max(60, 150 - Math.max(0, f.y - o.y) * 0.2) }); f.onGround = false; f.plat = null; f.facing = U.sign(o.x - f.x) || f.facing; S8.jump(1); f.buf = null; }

  class Dots {
    constructor(f, dir, len) { this.kind = 'fx'; this.layer = 'back'; this.owner = f; this.L = []; this.t = 0; this.dead = false; this.y = f.y; for (let i = 0; i < Math.floor(len / 42); i++) this.L.push({ x: f.x + dir * (66 + i * 42), i, big: i === Math.floor(len / 42) - 1 }); }
    update(dt, m) { this.t += dt; const f = this.owner, on = f.state === 'ability' && f.pup.fx.chomp; if (this.t > 1.6 || !this.L.length || m.phase !== 'fight') this.dead = true; if (!on) { if (this.t > 0.3) this.dead = true; return; } const r = 40 + (f.pup.fx.big || 0) * 20; this.L = this.L.filter((q) => { if (Math.abs(q.x - f.x) > r) return true; S8.chomp(0.6, q.i % 2); return false; }); }
    draw(ctx) { const B = pal(this.owner), y = at(this.y - 40, PX); for (const q of this.L) { if (this.t < q.i * 0.012) continue; const s = q.big && Math.floor(this.t * 8) % 2 ? 4 : 2, x = at(q.x, PX); ctx.fillStyle = B.c[0]; ctx.fillRect(x - (s / 2 + 1) * PX, y - (s / 2 + 1) * PX, (s + 2) * PX, (s + 2) * PX); ctx.fillStyle = B.c[2]; ctx.fillRect(x - (s / 2) * PX, y - (s / 2) * PX, s * PX, s * PX); } }
  }

  const drawShip = (ctx, x, y, f, t, B, rot) => { put(ctx, FLAME[Math.floor(t * 16) % 2], B, x - f * 15 * PX, y, { ay: 0.5, ax: f > 0 ? 1 : 0, flip: false, rot: 0 }); put(ctx, SHIP, B, x, y, { ay: 0.5, flip: f < 0, rot: rot || 0 }); };
  /** the ship once he's jumped out of it */
  class Wreck {
    constructor(f, x, y, o) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.x = x; this.y = y; this.f = f.facing; this.t = 0; this.dead = false; this.tgt = o; this.vx = this.f * 200; this.vy = -60; }
    update(dt, m) {
      const f = this.owner, o = this.tgt; this.t += dt; if (m.phase !== 'fight') { this.dead = true; return; }
      const c = o && o.hp > 0 ? o.center() : { x: this.x + this.f * 200, y: 0 }, d = Math.hypot(c.x - this.x, c.y - this.y) || 1, v = Math.min(1500, 300 + this.t * 3600); if (this.t < 0.45) { this.vx = U.damp(this.vx, ((c.x - this.x) / d) * v, 12, dt); this.vy = U.damp(this.vy, ((c.y - this.y) / d) * v, 12, dt); }
      this.x += this.vx * dt; this.y += this.vy * dt; if (Math.random() < 0.7) shards(this.x - this.f * 30, this.y, 1, pal(f).rgb.slice(1, 3), 90);
      if (d < 46 || this.y > -14 || this.t > 1.4) { this.dead = true; this.y = Math.min(this.y, -14); bang(f, this.x, this.y, 108, { dmg: 34, kb: [360, -700], kbDir: o ? U.sign(o.x - this.x) || this.f : this.f }); }
    }
    draw(ctx) { drawShip(ctx, this.x, this.y, this.f, this.t, pal(this.owner), Math.round(Math.atan2(this.vy, this.vx * this.f) / 0.39) * 0.39 * this.f); }
  }
  /** an explosion made of squares: three frames of it. It breaks bricks */
  const boom = (n) => [0, 1, 2].map((fr) => {
    const o = [], c = (n - 1) / 2, k = n / 26;
    for (let y = 0; y < n; y++) {
      let r = '';
      for (let x = 0; x < n; x++) {
        const dx = (x - c) / k, dy = (y - c) / k, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), lob = Math.abs(Math.sin(a * 4 + fr * 0.5)) * 2.2, e = [8.5, 12.4, 12.4][fr] - (2.2 - lob), v = Math.sin(x * 12.9 + y * 78.2 + fr * 9) * 43758, nz = v - Math.floor(v);
        if (d > e) { r += '.'; continue; }
        if (fr === 0) r += d > e - 1.2 / k ? 'K' : d > e - 3 ? 'G' : 'W';
        else if (fr === 1) r += d > e - 1.2 / k ? 'K' : d > e - 3.4 ? 'R' : d > e - 5.6 ? 'G' : d > 3.6 ? 'W' : d > 2.4 ? 'G' : '.';
        else r += d < 6.5 || nz < 0.3 + (13 - d) * 0.05 ? '.' : nz < 0.55 ? 'K' : nz < 0.85 ? 'R' : 'G';
      }
      o.push(r);
    }
    return o;
  });
  const BOOM = boom(26), BOOM2 = boom(50);
  class Boom { constructor(f, x, y, R) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.x = x; this.y = y; this.R = R; this.t = 0; this.dead = false; } update(dt) { this.t += dt; if (this.t > 0.33) this.dead = true; } draw(ctx) { const big = this.R > 80; put(ctx, (big ? BOOM2 : BOOM)[Math.min(2, Math.floor(this.t / 0.11))], pal(this.owner), this.x, this.y, { ay: 0.5, p: Math.max(PX, at((this.R * 2.3) / (big ? 50 : 26), PX / 2)) }); } }
  function bang(f, x, y, R, o) {
    const m = f.m; m.addEnt(new Boom(f, x, y, R)); shards(x, y, 18, pal(f).rgb.slice(1), 760, { up: 200 }); m.cam.shake(5 + R * 0.09); S8.boom(1); if (y > -80) FX.decal(x, 0, R * 0.7, 'scorch', 4);
    if (!o) return; m.addHitbox(Object.assign({ owner: f, x, y, hw: R * 0.95, hh: R * 0.9, life: 0.07, element: '8-bit', clash: false, launch: true, heavy: true, stun: 0.5 }, o));
    const B = f.bk; if (B && !B.dead) for (const q of B.inBox(x, y, R * 0.8, R * 0.8)) if (!q.run) B.pop(q, false);
  }

  const pic = (rows) => (ctx, s) => { const w = rows[0].length, p = (0.92 * s) / Math.max(w, rows.length); for (let r = 0; r < rows.length; r++) for (let c = 0; c < w; c++) if (rows[r][c] === '#') ctx.fillRect((c - w / 2) * p, (r - rows.length / 2) * p, p * 1.03, p * 1.03); };
  const abilities = [
    {
      id: 'stomp', name: 'Head Stomp', cd: 4.5,
      desc: 'Jumps on the foe\'s head. Press attack or jump again as he bounces off to land another: 100, 200, 400, and 800 for the fourth. A guard doesn\'t help.',
      icon: pic(['..###....', '..####...', '..###....', '..#####..', '.........', '.#######.', '#########', '#.##.##.#', '.#######.']),
      ai: { range: [0, 360], w: 1.1, gb: true },
      start(f) { f.d.n = 0; f.d.ph = 0; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; f.passThrough = true;
        if (d.ph === 0) { f.vx = U.damp(f.vx, 0, 14, dt); f.pose(PO.crouch, 40); if (t < 0.07) return false; leap(f, d, t, 0.34); }
        if (d.ph === 1) {
          const u = Math.min(1, (t - d.t0) / d.T), low = o.state === 'down' ? 22 : 96, gx = U.clamp(o.x, d.x - 440, d.x + 440); f.x = U.lerp(d.x, gx, u); f.y = Math.min(0, U.lerp(d.y, Math.min(-4, o.y - low), u) - Math.sin(u * Math.PI) * d.h); f.vx = f.vy = 0; f.grav = 0; f.onGround = false;
          f.pose(u < 0.55 ? K.hop : K.stomp, 34); if (u < 1) return false;
          if (o.hp > 0 && o.inv <= 0 && Math.abs(o.x - f.x) < 50) {
            const n = d.n++, last = n === 3; d.ph = 2; d.t0 = t; f.grav = 1; f.vy = last ? -760 : -600; f.vx = 0; d.ask = false;
            m.addHitbox(Object.assign({ owner: f, x: o.x, y: o.y - 74, hw: 34, hh: 44, life: 0.03, element: '8-bit', clash: false, kbDir: f.facing, unblockable: true }, last ? { dmg: 30, kb: [200, -860], launch: true, heavy: true, stun: 0.6 } : { dmg: [15, 14, 16][n], kb: [12, 0], stun: 0.62 }));
            if (o.onGround) m.addEnt(new Squash(f, o, last ? 0.7 : 0.55)); pop(f, o.x + 30, o.y - 130, SCORE[n], { p: 4, hot: last }); S8.stomp(1, n); m.cam.shake(last ? 13 : 6); m.hitstop = Math.max(m.hitstop, last ? 0.09 : 0.05); FX.ring(o.x, o.y - 92, { r0: 6, r1: last ? 110 : 60, life: 0.2, color: pal(f).rgb[3], w: 6, flat: 0.4 });
            f.jumps = Math.max(1, f.jumps); f.airDashes = Math.max(1, f.airDashes);
          } else { d.ph = 3; d.t0 = t; f.grav = 1.1; f.vy = 240; }
          return false;
        }
        const w = t - d.t0;
        if (d.ph === 2) {
          f.vx = U.damp(f.vx, f.in.mx * 260, 8, dt); f.pose(K.hop, 26);
          if (d.n < 4 && w > 0.1 && o.hp > 0 && o.inv <= 0) {
            const b = f.buf, me = f === m.player; if (!me && !d.ask && w > 0.16) { d.ask = true; d.go = Math.random() < (f.ctrl && f.ctrl.L ? 0.35 + f.ctrl.L.combo * 0.45 : 0.6); }
            if ((b && (b.a === 'atk' || b.a === 'jump')) || (!me && d.go)) { d.go = false; leap(f, d, t, 0.26); return false; }
          }
          return w > 0.42 || (w > 0.1 && f.onGround);
        }
        f.pose(PO.fall, 20); return f.onGround || w > 0.6;
      },
      cancel(f) { f.passThrough = false; },
    },
    {
      id: 'drop', name: 'Falling Bricks', cd: 3.6,
      desc: 'Works a control pad: a piece appears over the foe and drops on them. Hold left or right to steer it yourself. The bricks stay on the stage; fill a row of six and the whole row blows up.',
      icon: pic(['...###...', '...#.#...', '...###...', '.........', '######...', '#.##.#...', '######...', '###.#####', '#.#.#.##.']),
      ai: { range: [0, 760], w: 1.35 },
      start(f) { f.pup.fx.item = 'pad'; f.m.addEnt(new Piece(f, nextShape(f))); S8.blip(1); },
      update(f, t, dt) { if (f.onGround) f.vx = U.damp(f.vx, 0, 10, dt); else f.vy = Math.min(f.vy, 160); f.pose(t % 0.12 < 0.06 ? K.pad : K.padHit, 40); return t >= 0.34; },
      cancel(f) { f.pup.fx.item = null; },
    },
    {
      id: 'ball', name: 'Paddle Ball', cd: 7,
      desc: 'Serves a ball that bounces off everything: walls, floor, foes, bricks. Every brick it breaks and every return makes it faster and harder. It comes off his paddle by itself; hit it with an attack or a dash to smash it.',
      icon: pic(['####.####', '#..#.#..#', '####.####', '.........', '.....##..', '.....##..', '...#.....', '.#.......', '..######.']),
      ai: { range: [60, 700], w: 1.1, cond: (f) => !(f.ball && !f.ball.dead) },
      start(f) { f.pup.fx.item = 'paddle'; },
      update(f, t, dt, m) {
        if (f.onGround) f.vx = U.damp(f.vx, 0, 10, dt); else f.vy = Math.min(f.vy, 140);
        f.pose(t < 0.13 ? K.serveA : K.serveB, 36);
        if (f.at(0.15)) { f.face(); const o = f.opp, c = o.center(), x = f.x + f.facing * 44, y = f.y - 74; if (f.ball) f.ball.dead = true; f.ball = m.addEnt(new Ball(f, x, y, c.x - x, (c.y - y) * 0.6 + U.pick([-90, 70]))); S8.ball(1.2, 9); FX.ring(x, y, { r0: 4, r1: 46, life: 0.18, color: pal(f).rgb[3], w: 5 }); }
        return t >= 0.32;
      },
      cancel(f) { f.pup.fx.item = null; },
    },
    {
      id: 'chomp', name: 'Big Mouth', cd: 7,
      desc: 'Turns into a head with teeth and eats along a line of dots, foe included. Bricks on the way are eaten too, and each one makes him bigger and the last bite worse. Hold the other way to turn round once.',
      icon: pic(['..#####..', '.#######.', '####.####', '#######..', '#####....', '#####..#.', '#######..', '.#######.', '..#####..']),
      ai: { range: [70, 480], w: 1 },
      start(f) { const d = f.d; f.pup.fx.big = 0; d.eat = 0; d.dir = f.facing; d.chew = 0; f.armor = 1; f.m.addEnt(new Dots(f, d.dir, 560)); S8.warp(0.7); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, fx = f.pup.fx; f.pose(K.idle, 20);
        if (t < 0.12) { f.vx = U.damp(f.vx, 0, 14, dt); return false; }
        if (!fx.chomp) { fx.chomp = true; f.pup.flash = 0.05; shards(f.x, f.y - 50, 8, pal(f).rgb.slice(1), 300); }
        if (!d.on) {
          if (!d.turned && f.in.mx && U.sign(f.in.mx) !== d.dir && t > 0.2 && f === m.player) { d.turned = true; d.dir = -d.dir; m.addEnt(new Dots(f, d.dir, 420)); d.t1 = t; }
          f.facing = d.dir; f.vx = d.dir * 860; if (!f.onGround) { f.vy = Math.min(f.vy, 220); f.grav = 0.7; }
          const B = f.bk; if (B && !B.dead) for (const q of B.inBox(f.x + d.dir * 24, f.y - 50, 20, 44)) if (!q.run) { B.pop(q, false); d.eat++; fx.big = Math.min(1.25, d.eat * 0.25); S8.chomp(1, d.eat % 2); pop(f, f.x, f.y - 130 - fx.big * 40, 50 * d.eat, { p: 3 }); }
          if (near(f, 58 + fx.big * 26, 96) && o.inv <= 0) {
            m.addHitbox({ owner: f, x: o.x, y: o.y - 50, hw: 26, hh: 40, life: 0.03, dmg: 12, kb: [20, 0], stun: 0.7, element: '8-bit', clash: false, kbDir: d.dir, chompin: true, onHit(tg, res) { if (res === 'block') { d.over = true; f.vx = -d.dir * 260; } else if (res !== 'ko') d.on = true; } }); d.try = t; d.wait = true;
          }
          if (d.wait && !d.on && t > d.try + 0.05) d.wait = false;
          if (d.over) { fx.chomp = false; return true; }
          if (t - (d.t1 || 0.12) > 0.62) { fx.chomp = false; return true; }
          return false;
        }
        // got them: chew, chew, and out
        if (d.t2 === undefined) d.t2 = t; const w = t - d.t2, i = Math.floor(w / 0.13); f.vx = d.dir * 120; fx.chew = Math.floor(w / 0.065) % 2 ? 0 : 2; f.inv = Math.max(f.inv, 0.05);
        if ((o.state === 'hurt' || o.state === 'launched') && o.hp > 0) { o.x = U.damp(o.x, f.x + d.dir * (34 + fx.big * 20), 26, dt); o.y = U.damp(o.y, f.y - 6, 20, dt); o.vx = o.vy = 0; }
        if (i > d.chew && i < 3) { d.chew = i; S8.chomp(1.2, i % 2); m.cam.shake(5); shards(o.x, o.y - 60, 6, [pal(f).rgb[1], pal(f).rgb[3]], 420, { up: 120 }); m.addHitbox({ owner: f, x: o.x, y: o.y - 50, hw: 30, hh: 50, life: 0.03, dmg: 8, kb: [10, 0], stun: 0.5, noCombo: true, element: '8-bit', clash: false, kbDir: d.dir }); }
        if (w < 0.4) return false;
        const n = 18 + d.eat * 5; m.addHitbox({ owner: f, x: o.x, y: o.y - 50, hw: 40, hh: 60, life: 0.04, dmg: n, kb: [460, -600], launch: true, heavy: true, stun: 0.55, element: '8-bit', clash: false, kbDir: d.dir }); if (d.eat) pop(f, o.x, o.y - 150, 'x' + d.eat, { p: 5, hot: true }); S8.stomp(1.2, 1); m.cam.shake(10 + d.eat * 2); m.hitstop = Math.max(m.hitstop, 0.06);
        fx.chomp = false; f.pup.flash = 0.05; f.vx = -d.dir * 160; return true;
      },
      cancel(f) { f.armor = 0; f.pup.fx.chomp = false; f.pup.fx.chew = undefined; },
    },
    {
      id: 'ship', name: 'Star Ship', cd: 12,
      desc: 'Climbs into a little ship and flies it: left and right to steer, guard to go lower. It fires by itself, attack lets off a missile. When time is up (or on a second press) he bails out and the ship goes into the foe.',
      icon: pic(['....#....', '...###...', '...#.#...', '..#####..', '#.#####.#', '#########', '##.###.##', '#..###..#', '...#.#...']),
      ai: { range: [120, 640], w: 0.8 },
      start(f) { f.d.sx = f.x - f.facing * 460; f.d.sy = -520; f.armor = 1; f.d.hold = -1; S8.warp(1); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, B = pal(f), me = f === m.player; f.passThrough = true; f.pose(t < 0.24 ? K.hop : K.sit, 30);
        if (t < 0.34) { const u = t / 0.34; d.sx = U.damp(d.sx, f.x, 12, dt); if (f.at(0.08)) { d.y0 = f.y; f.onGround = false; f.plat = null; } if (t > 0.08) f.y = U.lerp(d.y0 === undefined ? f.y : d.y0, -230, U.clamp((t - 0.08) / 0.26, 0, 1)); d.sy = U.lerp(-520, -254, E.out(u)); f.vx = f.vy = 0; f.grav = 0; f.pup.fx.ship = d; return false; }
        const c = o.center(), dx = c.x - f.x; f.grav = 0; f.onGround = false; f.armor = 0;
        const w = me ? f.in.mx : Math.abs(dx) > 330 ? U.sign(dx) : Math.abs(dx) < 130 ? -U.sign(dx || 1) : Math.sin(t * 3 + f.side * 2) * 0.6; f.vx = U.damp(f.vx, w * 640, 7, dt); f.vy = U.clamp(((me && f.in.down ? -130 : -232) + Math.sin(t * 5) * 8 - f.y) * 7, -500, 500); f.facing = U.sign(dx) || f.facing; f.x = U.clamp(f.x, 60, m.arena.width - 60);
        d.sx = f.x + f.facing * 8; d.sy = f.y - 24; f.pup.fx.ship = d; d.cd = (d.cd || 0) - dt; d.mc = (d.mc === undefined ? 0.35 : d.mc) - dt;
        const nx = f.x + f.facing * 58, ny = f.y - 20, a = Math.atan2(c.y - ny, c.x - nx);
        if (d.cd <= 0) { d.cd = 0.13; S8.shoot(0.6); f.proj({ x: nx, y: ny, vx: Math.cos(a) * 1250, vy: Math.sin(a) * 1250, r: 7, life: 0.8, dmg: 3, chip: true, clashable: false, render(ctx, p) { const g = p.t * 20 | 0; ctx.fillStyle = B.c[0]; const x = at(p.x, PX), y = at(p.y, PX); ctx.fillRect(x - 3 * PX, y - 2 * PX, 6 * PX, 4 * PX); ctx.fillStyle = B.c[g % 2 ? 2 : 3]; ctx.fillRect(x - 2 * PX, y - PX, 4 * PX, 2 * PX); } }); }
        const b = f.buf, fire = me ? b && b.a === 'atk' : d.mc <= 0; if (fire && d.mc <= 0) { f.buf = null; d.mc = 0.55; S8.jump(0.8); f.proj({ x: nx, y: ny + 8, vx: Math.cos(a) * 780, vy: Math.sin(a) * 780, homing: 3.2, target: o, r: 11, life: 1.1, dmg: 17, kb: [170, -260], stun: 0.45, noCombo: true, clashable: true, onDie(p) { m.addEnt(new Boom(f, p.x, p.y, 34)); shards(p.x, p.y, 6, B.rgb.slice(1), 380); }, onUpdate(p) { const k = f.bk && !f.bk.dead && f.bk.hit(p.x, p.y); if (k && !k.run) { f.bk.pop(k, false); p.die(m, 'hit'); } }, render(ctx, p) { put(ctx, MISSILE, B, p.x, p.y, { ay: 0.5, rot: Math.round(Math.atan2(p.vy, p.vx) / 0.39) * 0.39 }); } }); }
        const again = me && b && b.a === 'ab' && b.i === f.abI && t > 0.6;
        if (t < 2.9 && !again) return false;
        // out he gets
        f.buf = null; f.pup.fx.ship = null; m.addEnt(new Wreck(f, f.x, f.y - 24, o)); f.grav = 1; f.vy = -520; f.vx = -f.facing * 240; f.jumps = Math.max(1, f.jumps); f.passThrough = false; f.pup.snap(K.hop); S8.jump(1); return true;
      },
      cancel(f, m) { f.armor = 0; f.passThrough = false; if (f.pup.fx.ship) { f.pup.fx.ship = null; if (f.y < -60) { m.addEnt(new Boom(f, f.x, f.y - 30, 60)); shards(f.x, f.y - 40, 14, pal(f).rgb.slice(1), 520); S8.boom(0.5); } } },
    },
  ];
  const MISSILE = ['KKK......', '.KRKKKK..', 'KGWWWWRK.', 'KGWWWWRRK', 'KGWWWWRK.', '.KRKKKK..', 'KKK......'];

  // =====================================================================
  // the fighter
  // =====================================================================
  const EL = (SL.Elements = SL.Elements || {});
  EL['8-bit'] = { rgb: BASE.rgb[1], hit(x, y, p) { shards(x, y, Math.round(4 * p), BASE.rgb.slice(1), 380); }, jump(x, y) { shards(x, y, 4, BASE.rgb.slice(2), 200); }, mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx, vy, life: 0.4, size: PX * 2, color: U.pick(BASE.rgb.slice(1)), add: false }); }, card: 'pixel' };

  const BIT = {
    id: 'bit', bitty: true, name: 'BIT', title: 'Eight by Eight', kanji: '八', element: '8-bit',
    elementRGB: BASE.rgb[1], ghostColor: 'rgb(225,162,67)', ghostA: 0, trailRGB: BASE.rgb[2], BT: null,
    bio: 'He is thirty-one pixels tall and has never seen a curve. He spent a very long time on a screen in somebody\'s attic, running to the right, dying, and starting again. One night the screen stayed on and nobody was holding the controls, so he walked off the edge of it. He only knows how to do about five things. He has done each of them a hundred thousand times.',
    unlock: {
      hint: 'Reach floor 15 in THE CLIMB (ARCADE on the title menu).',
      note: 'Any fighter and any level will do. He\'s yours the moment floor 15 starts.',
      tease: 'Something is climbing the tower ahead of you. It leaves square footprints, and it only ever goes to the right.',
    },
    style: { color: '#a83d2b', colorBack: '#7c2a1d', glowRGB: '225,162,67', width: 6, bodyless: true, sil },
    colors: { main: '#a83d2b', light: '#ffe7bd', dark: '#1a0d0a' },
    stats: { hp: 1180, speed: 585, jump: 1130, toughness: 1 },
    dash: { speed: 1420, dur: 0.17, cd: 0.45, air: 1 },
    ai: { range: [40, 100], abilityRate: 1.05, retreat: 0.1, dashRate: 1.3, counter: 0 },
    poses: { idle: K.idle, cutin: K.hold, charge: K.blow, portrait: K.portrait, victory: K.winA, runArms: [1.2, 1.5, -0.8, 1.4] },
    combo, air, abilities, ultimate: null, K, decor: DECOR,
    onDealHit(f, o, h) {
      if (f.state === 'attack' && f.atkAir && h.basic) f.d.pogo = true;
      if (h.basic && h.fin) f.d.brick = true;
      if (h.basic && !f.atkAir && o.hp > 0 && f.combo > 1 && f.combo < 9) pop(f, o.x + U.rand(-10, 30), o.y - 128, f.combo * 10, { p: 3, life: 0.5 });
    },
    dashFx(f) { f.m.addEnt(new Still(f, 0.3)); S8.blip(0.5, 5); f.d.st = 0; f.d.touch = false; },
    dashTrail(f, dt) {
      f.d.st = (f.d.st || 0) + dt; if (f.d.st > 0.05) { f.d.st = 0; f.m.addEnt(new Still(f, 0.3)); }
      if (f.starT > 0 && !f.d.touch && near(f, 46, 80)) { f.d.touch = true; f.hitbox({ ox: 16, oy: -56, hw: 44, hh: 56, life: 0.05, dmg: 16, kb: [320, -420], launch: true, stun: 0.45, clash: false }); S8.stomp(1, 2); }
    },
    ambient(f, dt) {
      if (!f.m) return; const P0 = f.pup, fx = P0.fx, m = f.m;
      f.dmgMult = KIT * (f.starT > 0 ? 1.15 : 1); f.spdMult = f.starT > 0 ? 1.22 : 1;
      if (f.bits === undefined) f.bits = 0; fx.bits = f.bits;
      if (f.bk && !f.bk.dead && m.ents.indexOf(f.bk) < 0) f.bk.wipe();
      if (f.state !== 'ability' && !fx.lock) { fx.chomp = false; fx.chew = undefined; fx.ship = null; if (f.state !== 'attack' && f.state !== 'ult' && f.state !== 'victory') fx.item = null; }
      if (f.state === 'ability' && f.ab && f.ab.id === 'stomp') fx.item = null;
      fx.pogo = f.state === 'attack' && f.atkAir;
      if (f.state !== 'intro') fx.boot = undefined;
      if (!fx.lock) fx.face = f.isHit() || f.hp <= 0 ? 'hurt' : f.state === 'victory' ? 'glad' : f.state === 'attack' || f.state === 'dash' || fx.star ? 'mad' : null;
      // powered up: light blows don't stop him, and it runs down a square at a time
      fx.star = f.starT > 0;
      if (f.starT > 0) { if (m.phase === 'fight') f.starT -= dt; f.bits = Math.ceil(Math.max(0, f.starT / POWER_T) * 8); f.armor = Math.max(f.armor, 1); f.btArm = true; if (Math.random() < dt * 14) shards(f.x, f.y - U.rand(10, 110), 1, pal(f).rgb.slice(1), 120); if (f.starT <= 0) { f.bits = 0; f.armor = 0; f.btArm = false; S8.die(0.35); } }
      if (f.btPad > 0) f.btPad -= dt;
    },
    /** his paddle when the ball comes back, the pogo stick under him, the ship round him */
    overlay(ctx, f) {
      const B = pal(f), fx = f.pup.fx, s = f.pup.scale;
      if (f.state === 'intro' && f.btReady > 0.97 && f.btReady < 1.9 && (f.btReady < 1.6 || Math.floor(f.btReady * 16) % 2)) write(ctx, 'READY!', f.x, f.y - 176 - Math.min(4, Math.floor((f.btReady - 0.97) * 20)) * 4, 5, B.c[3], { ink: B.c[0] });
      if (f.btPad > 0) put(ctx, PADDLE, B, f.x + f.facing * 34, U.clamp(f.btPadY, f.y - 104, f.y - 18), { ay: 0.5, flip: f.facing < 0 });
      if (fx.pogo) put(ctx, POGO, B, f.x, f.y + 14, { p: PX * s });
      const d = fx.ship; if (d && d.sx !== undefined) drawShip(ctx, d.sx, d.sy, f.facing, f.pup.t, B, U.clamp(f.vx / 640, -1, 1) * 0.0);
    },
    /** drawn onto the stage a row at a time */
    intro(f, tmp, t) {
      SL.copyPose(tmp, t < 1.15 ? K.idle : Math.floor(t * 5) % 2 ? K.winA : K.winB); const fx = f.pup.fx; if (!f.m) return;
      fx.boot = U.clamp((t - 0.15) / 0.8, 0, 1); if (fx.boot > 0 && fx.boot < 1 && Math.floor(t * 18) !== Math.floor((t - 1 / 60) * 18)) S8.say(0.8, Math.floor(fx.boot * 12));
      if (f.at(0.97)) { S8.coin(1); f.pup.flash = 0.08; } f.btReady = t;
    },
    victory(f, tmp, t, dt) {
      const w = Math.floor(t * 4) % 2; SL.copyPose(tmp, t < 0.25 ? K.idle : w ? K.winA : K.winB); if (t >= 0.25 && w) tmp[12] -= 16;
      if (!f.m || !f.at) return; if (f.at(0.3)) S8.win(1);
      if (f.at(0.3) || f.at(1.2) || f.at(2.1)) for (const s of [-1, 1]) { const x = f.x + s * U.rand(90, 190), y = f.y - U.rand(210, 290); f.m.addEnt(new Boom(f, x, y, 42)); shards(x, y, 16, pal(f).rgb.slice(1), 420); }
      if (t > 0.5 && t < 2 && Math.floor(t * 12) !== Math.floor((t - (dt || 0.016)) * 12)) { S8.tick(1); f.btTally = (f.btTally || 0) + 1; if (f.btTally % 4 === 1) pop(f, f.x + U.rand(-40, 40), f.y - 160, Math.ceil(f.btTally / 4) * 100, { p: 4 }); }
    },
  };
  SL.Roster.push(BIT);
  SL.BitKit = { BIT, BASE, PX, CELL, N, CX, CY, K, pal, G, sprite, put, write, textW, hard, show, frame, demake, S8, beep, shards, pop, Pop, Boom, bang, TILES, HOT, SHAPES, COLS, CART, SHIP, MISSILE, BALL, BALLH, PADDLE, PAD, FACES, HEAD, PLUME, BOOT, mawAt, FLAME, BOOM, drawShip, at, Bricks, bricksOf, Piece, Ball, isBit, flush, step8, tiltOf, item, drawBody, powerUp, gain };

  // =====================================================================
  // the prize: floor 15 of THE CLIMB
  // =====================================================================
  const FLOOR = 15;
  /** a new floor begins (modes.js) */
  OV.climbFloor = function (m, n) {
    if (n < FLOOR || SL.Unlocks.has(BIT.id)) return;
    SL.Unlocks.give(BIT.id); m.earned = BIT;
    (m.unlockBanners || (m.unlockBanners = [])).push({ d: BIT, t: -1.9 });
  };
  // been up there already? then he's been yours all along
  try { const B = OV.data().climb || {}; if (Object.keys(B).some((k) => B[k] >= FLOOR)) SL.Unlocks.give(BIT.id); } catch (e) { /* nothing saved */ }
})();
