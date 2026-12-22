/* Stick Legends — GLYPH, The Plain Text.
   A fighter made of nothing but text. There is no body under the characters: every bone is laid on a
   character grid and drawn with the character its slope looks like ( | - / \ ), the fists are o's, the
   head is an emoticon that changes with the fight, and once in a while a character glitches.
   THE PAGE: they write on the stage. Every ability types one giant character. Typing it is an attack, and then
   the character STAYS where it was typed (up to four) and does what it looks like to a foe knocked into it:
     /  slash     a rising cut; the ramp it leaves kicks them back up into the air
     |  pipe      drops behind the foe and knocks them back to GLYPH; whoever is thrown at it bounces off
     >  redirect  GLYPH shoots through them as >>>; the arrow it leaves flings them the way it points
     *  wildcard  thrown; sticks wherever it ends up and goes off when they touch it
   THE LINE: the characters also stand on the prompt under their feet, in the order they were typed.
     ENTER        runs that line: every character on the stage goes at the foe, one after another
   WORDS: two characters typed one after the other can make an operator, which changes the second one when the
   line runs: /* comment, >| tab, >> append, || or, ** glob, |> pipe (see WORDS below). All four different
   characters in one line and it runs as ROOT: amber, harder, and nothing can block it.
   The foe can hit a character to delete it.
   Ultimate (文字, Plain Text): a terminal window opens around the foe, cat prints them as ASCII art,
   rm deletes them character by character... and the segfault that follows throws them back out, hard.
   Unlock: win a HARD play-mode tournament without using a single ability or ultimate (plain moves only). */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;

  const KIT = 2.2;
  const GREEN = '#57ff86', GREEN_D = '#2aa957', GREEN_RGB = '87,255,134';
  const AMBER = '#ffb53a', AMBER_D = '#c27a16', AMBER_RGB = '255,181,58';
  const SCREEN = 'rgba(8,16,11,0.93)', OUT = 'rgba(10,14,12,0.94)';
  const MONO = '"Courier New", Consolas, "Liberation Mono", "DejaVu Sans Mono", monospace';
  /** one character cell (world px at scale 1): the font is sized so its advance matches CW */
  const CW = 8.2, CH = 12.6;
  const NOISE = '#%&@$*+=~?;';
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const hash = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.08, -0.05, 0.85, 1.55, 0.5, 1.45, 0.38, -0.45, -0.34, -0.3),
    typeA: P(0.18, 0.2, 1.05, 1.25, 0.85, 1.3, 0.35, -0.3, -0.35, -0.2),
    typeB: P(0.2, 0.24, 1.15, 1.05, 0.75, 1.45, 0.35, -0.3, -0.35, -0.2),
    point: P(0.12, 0.0, 1.58, 0.06, 0.45, 1.35, 0.42, -0.4, -0.42, -0.2),
    jab0: P(0.05, 0, 0.85, 1.9, 0.5, 1.8, 0.4, -0.4, -0.35, -0.2),
    jab1: P(0.3, 0.05, 1.62, 0.05, 0.6, 1.7, 0.55, -0.35, -0.5, -0.1),
    cross0: P(-0.1, -0.05, 0.6, 1.6, -0.6, 1.4, 0.4, -0.4, -0.4, -0.2),
    cross1: P(0.4, 0.1, 0.3, 1.4, 1.6, 0.05, 0.6, -0.4, -0.55, -0.1),
    kick0: P(-0.3, -0.15, 1.4, 1.2, 0.6, 1.3, 1.7, -2.2, -0.2, -0.2),
    kick1: P(-0.4, -0.2, 1.8, 0.6, 1.0, 0.6, 2.3, -0.05, -0.15, -0.15),
    slash0: P(0.55, 0.2, 0.35, 0.5, -0.4, 1.1, 0.95, -1.3, -0.5, -0.6),
    slash1: P(-0.2, -0.3, 2.75, 0.05, -0.5, 0.6, 0.45, -0.3, -0.5, -0.15),
    call0: P(-0.12, -0.25, 2.9, 0.1, 0.5, 1.4, 0.35, -0.3, -0.35, -0.2),
    call1: P(0.35, 0.15, 1.0, 0.1, 0.4, 1.4, 0.7, -0.7, -0.45, -0.3),
    toss0: P(-0.25, -0.1, -0.9, 0.9, 1.0, 0.8, 0.5, -0.5, -0.4, -0.2),
    toss1: P(0.35, 0.05, 2.0, 0.1, -0.5, 0.8, 0.6, -0.4, -0.55, -0.1),
    enter0: P(-0.2, -0.2, 2.8, 0.7, 0.7, 1.4, 0.4, -0.5, -0.35, -0.3),
    enter1: P(0.75, 0.25, 0.75, 0.05, -0.5, 1.0, 1.1, -1.6, -0.4, -1.0),
    both: P(0.42, 0.05, 1.5, 0.05, 1.68, 0.03, 0.65, -0.4, -0.6, -0.1),
    low0: P(0.35, -0.1, 0.8, 1.6, 0.5, 1.6, 1.3, -2.1, -0.3, -1.3),
    low1: P(-0.15, 0.1, 0.9, 1.4, -0.4, 1.0, 1.3, 0.0, -0.1, -1.5),
    land: P(0.45, 0.2, 0.4, 1.2, 0.2, 1.2, 1.15, -1.8, -0.35, -1.3),
    airA: P(-0.2, -0.3, 2.6, 0.3, 2.2, 0.5, 0.8, -1.4, 0.2, -1.0),
    airB: P(0.5, 0.3, 0.7, 0.0, 0.6, 0.1, 1.3, -0.1, 0.0, -0.8),
    cutin: P(0.15, 0.1, 1.1, 1.2, 0.85, 1.3, 0.4, -0.35, -0.4, -0.2),
    charge: P(0.2, 0.1, -1.0, 1.2, -0.9, 1.1, 0.6, -0.8, -0.4, -0.5),
    portrait: P(0.05, -0.05, 1.1, 2.4, 0.5, 1.9, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.1, -0.25, 2.9, 0.1, 2.5, 0.25, 0.3, -0.3, -0.3, -0.2),
    bow: P(0.6, 0.4, 0.3, 0.6, -0.3, 0.6, 0.2, -0.15, -0.25, -0.1),
  };
  /** the emoticon head: what they look like right now */
  const FACE = { idle: 'o_o', blink: '-_-', look: '>_>', lookL: '<_<', hurt: 'O_o', ko: 'x_x', win: '^_^', ult: '0_0', type: '._.' };

  // ---------------- the text renderer ----------------
  /** the character a line with this slope looks like (screen y points down) */
  function charFor(dx, dy) {
    const a = Math.atan2(Math.abs(dy), Math.abs(dx));
    if (a > 1.15) return '|';
    if (a < 0.42) return '-';
    return (dx > 0) === (dy > 0) ? '\\' : '/';
  }
  /**
   * lay a skeleton onto the character grid. The grid is fixed to the world (like a terminal), so the
   * figure steps from cell to cell as it moves. Returns [{ i, j, c, back }] (cell column, row, character).
   * face: the emoticon (without brackets); br: the brackets ('()' or '[]')
   */
  function raster(J, face, br) {
    const s = J.s || 1, cw = CW * s, ch = CH * s;
    const map = new Map();
    const put = (x, y, c, pri, back) => {
      const i = Math.floor(x / cw), j = Math.floor(y / ch), key = i * 8192 + j;
      const p = map.get(key);
      if (p && p.pri > pri) return;
      if (p) { p.c = c; p.pri = pri; p.back = back; } else map.set(key, { i, j, c, pri, back });
    };
    const seg = (a, b, pri, back) => {
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
      if (L < 0.5) return;
      const c = charFor(dx, dy), n = Math.ceil(L / (Math.min(cw, ch) * 0.45));
      for (let k = 0; k <= n; k++) put(a.x + (dx * k) / n, a.y + (dy * k) / n, c, pri, back);
    };
    seg(J.sh, J.eB, 1, true); seg(J.eB, J.hB, 1, true);
    seg(J.hip, J.kB, 1, true); seg(J.kB, J.fB, 1, true);
    put(J.hB.x, J.hB.y, 'o', 1.5, true);
    seg(J.neck, J.hip, 2, false);
    seg(J.hip, J.kF, 3, false); seg(J.kF, J.fF, 3, false);
    seg(J.sh, J.eF, 4, false); seg(J.eF, J.hF, 4, false);
    put(J.hF.x, J.hF.y, 'o', 5, false);
    // the head: an emoticon, always level (text rows don't tilt)
    if (face) {
      const str = (br || '()')[0] + face + (br || '()')[1];
      const hi = Math.floor(J.head.x / cw), hj = Math.floor(J.head.y / ch), i0 = hi - (str.length >> 1);
      for (let k = 0; k < str.length; k++) put((i0 + k + 0.5) * cw, (hj + 0.5) * ch, str[k], 9, false);
    }
    return Array.from(map.values());
  }
  /** draw characters on cells: an ink outline pass first, then the glowing fill (glitch: chance a cell flickers) */
  function drawCells(ctx, cells, s, col, dim, t, glitch, flat) {
    if (!cells.length) return;
    const cw = CW * s, ch = CH * s;
    ctx.save();
    ctx.font = 'bold ' + (ch * 0.96).toFixed(1) + 'px ' + MONO;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2.6 * s;
    const tb = Math.floor((t || 0) * 9);
    for (const c of cells) {
      c.d = glitch && c.c !== ' ' && hash(c.i, c.j, tb) < glitch ? NOISE[(hash(c.j, c.i, tb + 7) * NOISE.length) | 0] : c.c;
      if (c.d !== ' ' && !flat) ctx.strokeText(c.d, (c.i + 0.5) * cw, (c.j + 0.5) * ch);
    }
    if (flat) { ctx.strokeStyle = col; ctx.lineWidth = 1.6 * s; for (const c of cells) if (c.d !== ' ') ctx.strokeText(c.d, (c.i + 0.5) * cw, (c.j + 0.5) * ch); }
    for (const c of cells) {
      if (c.d === ' ') continue;
      ctx.fillStyle = c.back ? dim : col;
      ctx.fillText(c.d, (c.i + 0.5) * cw, (c.j + 0.5) * ch);
    }
    ctx.restore();
  }
  /** one big outlined character anywhere (thrown letters, # columns) */
  function glyphAt(ctx, c, x, y, size, col, rot) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.font = 'bold ' + size.toFixed(1) + 'px ' + MONO;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = Math.max(2.5, size * 0.2);
    ctx.strokeText(c, 0, 0);
    ctx.fillStyle = col;
    ctx.fillText(c, 0, 0);
    ctx.restore();
  }
  /** a line of terminal text (left-aligned at x), typed up to n characters, with a blinking cursor */
  function termLine(ctx, str, x, y, size, col, n, cursor) {
    ctx.font = 'bold ' + size + 'px ' + MONO;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const shown = str.slice(0, n === undefined ? str.length : n);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = Math.max(2.5, size * 0.22);
    ctx.strokeText(shown, x, y);
    ctx.fillStyle = col;
    ctx.fillText(shown, x, y);
    if (cursor) {
      const w = ctx.measureText(shown).width;
      ctx.fillRect(x + w + 1, y + size * 0.3, size * 0.55, size * 0.14);
    }
  }
  /** a copy of a skeleton scaled by k about (ax, ay) (the ultimate prints the foe big) */
  function scaleJ(J, k, ax, ay) {
    const o = { s: (J.s || 1) * k, facing: J.facing };
    for (const n of ['head', 'neck', 'sh', 'hip', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) o[n] = { x: ax + (J[n].x - ax) * k, y: ay + (J[n].y - ay) * k };
    return o;
  }
  /** a spray of characters flying out (hits, deletions, dissolves) */
  function spray(x, y, n, sp, col, chars) {
    for (let i = 0; i < n; i++) {
      FX.add({ type: 'glyph', ch: (chars || '#%*!@+')[(Math.random() * (chars || '#%*!@+').length) | 0], x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-1, 1) * sp, vy: U.rand(-1.1, 0.4) * sp, ay: 700, drag: 1.5, life: U.rand(0.4, 0.75), size: U.rand(12, 20), rot: U.rand(-0.4, 0.4), vr: U.rand(-5, 5), color: col || GREEN_RGB, add: false });
    }
  }

  SL.Elements.ascii = {
    rgb: GREEN_RGB, card: 'mote', sfx: 'tick',
    hit(x, y, p) { spray(x, y, Math.round(3 + 4 * p), 200 + 140 * p); FX.add({ type: 'glyph', ch: '*', x, y, life: 0.2, size: 30 + 18 * p, size1: 46 + 20 * p, color: '255,255,255', add: false }); },
    jump(x, y) { for (let i = 0; i < 4; i++) FX.add({ type: 'glyph', ch: i % 2 ? '.' : '_', x: x + U.rand(-24, 24), y: y - 4, vx: U.rand(-60, 60), vy: U.rand(-80, -20), life: 0.35, size: 14, color: GREEN_RGB, add: false }); },
    mote(x, y, vx, vy) { FX.add({ type: 'glyph', ch: Math.random() < 0.5 ? '0' : '1', x, y, vx, vy, life: 0.5, size: 13, color: GREEN_RGB, add: false }); },
  };
  // swings shed characters instead of smears
  SL.AtkFX.SHED.ascii = (x, y, vx, vy) => {
    if (Math.random() < 0.55) FX.add({ type: 'glyph', ch: NOISE[(Math.random() * NOISE.length) | 0], x, y, vx: vx * 0.1, vy: vy * 0.1 - 30, drag: 3, life: 0.28, size: 13, color: GREEN_RGB, add: false });
  };

  // ---------------- their state ----------------
  function gs(f) {
    if (!f.gl) f.gl = { cmd: null, out: null, cmdT: 0, line: [], flingT: 0, root: 0, trailT: 0, blink: 2.5 };
    return f.gl;
  }
  /** type a command on the prompt line under their feet (out: an optional second line it prints) */
  function type(f, cmd, out) { const G = gs(f); G.cmd = cmd; G.out = out || null; G.cmdT = 0; Au().play('tick', 0.5); }
  function nameOf(o) {
    const n = ((o && o.def && o.def.name) || 'HELLO').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    return n.slice(0, 7) || 'HELLO';
  }
  const colOf = (pup, root) => {
    const st = pup.style.glyph || {};
    return root || pup.fx.root ? [st.root || AMBER, st.rootD || AMBER_D] : [st.col || GREEN, st.dim || GREEN_D];
  };
  const rgbOf = (f, root) => (root || f.pup.fx.root ? (f.pup.style.glyph && f.pup.style.glyph.rootRGB) || AMBER_RGB : (f.pup.style.glyph && f.pup.style.glyph.rgb) || GREEN_RGB);

  // ---------------- the body ----------------
  function body(ctx, pup, J, alpha) {
    const fx = pup.fx;
    const s = J.s || 1;
    if (fx.hide) {
      fx.cells = [];
      // mid-redirect there's no body at all, just an arrow going somewhere
      if (fx.arrow) {
        const [c1, c2] = colOf(pup), ch = fx.arrow > 0 ? '>' : '<';
        for (let i = 0; i < 4; i++) glyphAt(ctx, ch, J.hip.x - fx.arrow * i * 30, J.hip.y - 14 * s, (54 - i * 7) * s, i ? c2 : c1, 0);
      }
      return;
    }
    // a blow stretches the limb: a line of text can always be longer
    if (fx.ext > 1) {
      const dir = J.facing || pup.facing || 1, k = fx.extK || 'F', o = {};
      if (k === 'F' || k === 'B') o.hF = { x: J.hF.x + dir * fx.ext, y: J.hF.y };
      if (k === 'B') o.hB = { x: J.hB.x + dir * fx.ext, y: J.hF.y + CH * s };
      if (k === 'L') o.fF = { x: J.fF.x + dir * fx.ext, y: J.fF.y };
      J = Object.assign({}, J, o);
    }
    let cells = raster(J, fx.face || FACE.idle, fx.root ? '[]' : '()');
    // the boot-up: rows are printed top to bottom
    if (fx.reveal !== undefined && fx.reveal < 1) {
      let lo = Infinity, hi = -Infinity;
      for (const c of cells) { lo = Math.min(lo, c.j); hi = Math.max(hi, c.j); }
      const row = lo + (hi - lo + 1) * fx.reveal;
      cells = cells.filter((c) => c.j < row || (c.j < row + 1 && hash(c.i, c.j, 3) < row - Math.floor(row)));
    }
    fx.cells = cells;
    let [col, dim] = colOf(pup);
    if (pup.flash > 0) col = dim = '#ffffff';
    // a skin can shade the body in instead of drawing it in lines
    const sg = pup.style.glyph || {};
    if (sg.solid) { sg.solid(ctx, pup, J, alpha, fx); return; }
    ctx.globalAlpha = alpha;
    drawCells(ctx, cells, s, col, dim, pup.t, fx.glitch === undefined ? 0.028 : fx.glitch);
  }
  /** a flat one-colour silhouette (cut-ins, impact frames, locked fighters): the same characters, no glow */
  function sil(ctx, pup, J, color, alpha) {
    if (pup.style.glyph && pup.style.glyph.solid) { SL.drawSil(ctx, J, color, 13, alpha, false); return; }
    const cells = raster(J, FACE.idle, '()');
    ctx.globalAlpha = alpha;
    drawCells(ctx, cells, J.s || 1, color, color, 0, 0, true);
    ctx.globalAlpha = 1;
  }
  /** root: a # prompt over the head */
  function front(ctx, pup, J, alpha) {
    const fx = pup.fx;
    if (!fx.root || fx.hide || (pup.style.glyph && pup.style.glyph.solid)) return;
    const s = J.s || 1, [col] = colOf(pup);
    ctx.globalAlpha = alpha * (0.75 + 0.25 * Math.sin((pup.t || 0) * 8));
    glyphAt(ctx, '#', J.head.x, J.head.y - 26 * s, 20 * s, col, 0);
    ctx.globalAlpha = alpha;
  }

  /** between commands, the prompt shows the line so far and the words in it */
  function lineOverlay(ctx, f, G) {
    const m = f.m;
    if (!m || m.phase !== 'fight' || !G.line.length) return;
    const root = isRoot(G.line), [col, dim] = colOf(f.pup, root), size = 21;
    const str = (root ? '# ' : '$ ') + G.line.map((k) => k.ch).join(' ');
    const x = f.x - (str.length * size * 0.6) / 2, y = f.y + 24;
    ctx.save();
    termLine(ctx, str, x, y, size, col, undefined, (m.t * 2.5) % 1 < 0.55);
    const ws = wordsIn(G.line.map((k) => k.ch)).filter(Boolean).map((w) => w.name);
    if (root) ws.push('root');
    if (ws.length) { const w = ws.join(' + '); termLine(ctx, w, f.x - (w.length * 15 * 0.6) / 2, y + 21, 15, dim, undefined, false); }
    ctx.restore();
  }
  /** the prompt line under their feet */
  function overlay(ctx, f) {
    const G = f.gl;
    if (!G) return;
    if (!G.cmd) { lineOverlay(ctx, f, G); return; }
    const n = Math.floor(G.cmdT * 46), L = G.cmd.length, done = n >= L;
    const fade = done ? U.clamp(1 - (G.cmdT - L / 46 - (G.out ? 1.9 : 1.3)) / 0.3, 0, 1) : 1;
    if (fade <= 0) { G.cmd = null; return; }
    const [col] = colOf(f.pup);
    const size = 14, w = (Math.max(L, G.out ? G.out.length : 0)) * size * 0.6;
    const x = f.x - w / 2, y = f.y + 24;
    ctx.save();
    ctx.globalAlpha = fade;
    const blink = (G.cmdT * 2.5) % 1 < 0.55;
    termLine(ctx, G.cmd, x, y, size, col, n, !G.out && blink);
    if (G.out && done) {
      const n2 = Math.floor((G.cmdT - L / 46) * 30);
      termLine(ctx, G.out, x, y + 17, size, col, Math.min(G.out.length, n2), blink);
    }
    ctx.restore();
  }

  // ---------------- entities ----------------
  // ---------------- the page: characters that stay on the stage ----------------
  const MAXLINE = 4, MARK_LIFE = 15;
  /** what each character is: its box (half sizes, and how far its middle is above its foot) and how often it works */
  const CHARS = {
    '/': { hw: 44, hh: 66, cy: 66, uses: 2 },
    '|': { hw: 24, hh: 98, cy: 98, uses: 2 },
    '>': { hw: 46, hh: 50, cy: 74, uses: 2 },
    '*': { hw: 48, hh: 48, cy: 0, uses: 1 },
  };
  /** two characters in a row that mean something: they change what the second one does when the line runs */
  const WORDS = {
    '/*': { name: 'comment', call: 'COMMENT' },  // the * seals the foe's abilities: they're commented out
    '>|': { name: 'tab', call: 'TAB' },          // the | stops them dead: dazed
    '>>': { name: 'append', call: 'APPEND' },    // the > fires three arrows
    '||': { name: 'or', call: 'OR' },            // two pipes, one from each side: crushes guards
    '**': { name: 'glob', call: 'GLOB' },        // the * goes off twice as wide
    '|>': { name: 'pipe', call: 'PIPE' },        // the > pipes what it takes back to GLYPH: heals
  };
  /** the word each character of the line ends (null if none) */
  function wordsIn(line) { return line.map((c, i) => (i ? WORDS[line[i - 1] + c] || null : null)); }
  const isRoot = (line) => line.length === MAXLINE && new Set(line.map((k) => k.ch)).size === MAXLINE;

  /** a giant character built out of small ones (drawn once per colour, then stamped) */
  const SPR = new Map();
  function sprite(ch, dir, col, dim) {
    const key = ch + dir + col + dim;
    let c = SPR.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = 260; c.height = 460;
    const g = c.getContext('2d'), pts = [];
    g.scale(2, 2); g.translate(65, 115);
    const ln = (x0, y0, x1, y1, k, n) => { for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, k]); };
    if (ch === '/') { const k = dir > 0 ? '/' : '\\'; ln(-38 * dir, 58, 30 * dir, -58, k, 9); ln(-28 * dir, 58, 40 * dir, -58, k, 9); }
    else if (ch === '|') { ln(-5, 90, -5, -90, '|', 13); ln(6, 90, 6, -90, '|', 13); }
    else if (ch === '>') { for (const o of [0, 13]) { ln((-34 + o) * dir, -44, (22 + o) * dir, 0, dir > 0 ? '\\' : '/', 5); ln((-34 + o) * dir, 44, (22 + o) * dir, 0, dir > 0 ? '/' : '\\', 5); } }
    else for (let a = 0; a < 3; a++) { const r = Math.PI / 6 + (a * Math.PI) / 3; ln(-Math.cos(r) * 42, -Math.sin(r) * 42, Math.cos(r) * 42, Math.sin(r) * 42, '*', 6); }
    g.font = 'bold 20px ' + MONO; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = OUT; g.lineWidth = 6;
    for (const q of pts) g.strokeText(q[2], q[0], q[1]);
    pts.forEach((q, i) => { g.fillStyle = i % 3 === 2 ? dim : col; g.fillText(q[2], q[0], q[1]); });
    if (SPR.size > 40) SPR.clear();
    SPR.set(key, c);
    return c;
  }
  function stamp(ctx, ch, dir, x, y, cols, sx, sy, rot) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.scale(sx === undefined ? 1 : sx, sy === undefined ? 1 : sy);
    ctx.drawImage(sprite(ch, dir, cols[0], cols[1]), -65, -115, 130, 230);
    ctx.restore();
  }
  /** a blow that stands on its own on the stage */
  function strike(f, x, y, hw, hh, o) {
    return f.hitbox(Object.assign({ attach: null, flip: false, x, y, hw, hh, life: 0.06, element: 'ascii', stun: 0.42, clash: false, kbDir: f.facing }, o));
  }
  /** the character pops: a big ghost of it, and bits */
  function pop(x, y, ch, rgb, n) {
    FX.add({ type: 'glyph', ch, x, y, life: 0.26, size: 70, size1: 150, color: rgb, add: false, alpha: 0.8 });
    spray(x, y, n || 7, 300, rgb, ch + ch + '.');
  }

  /** one typed character, standing on the stage. (x, y) is its middle */
  class Mark {
    constructor(f, ch, x, y, dir) {
      this.kind = 'fx'; this.layer = 'back'; this.f = f; this.dead = false; this.t = 0;
      this.ch = ch; this.dir = dir; this.show = dir < 0 ? { '/': '\\', '>': '<' }[ch] || ch : ch;
      this.C = CHARS[ch]; this.x = x; this.y = y; this.uses = this.C.uses; this.cool = 0.3; this.bump = 0; this.lent = false;
    }
    over(b) { return Math.abs(this.x - b.x) < this.C.hw + b.hw && Math.abs(this.y - b.y) < this.C.hh + b.hh; }
    /** gone, with bits (why 'bs': the foe deleted it) */
    erase(why) {
      if (this.dead) return;
      this.dead = true;
      spray(this.x, this.y, why === 'bs' ? 12 : 6, 260, rgbOf(this.f), this.show + '.,');
      if (why === 'bs') { say(this.x, this.y - 70, '^H', '#ffffff', 24); Au().play('clack', 0.6); }
    }
    update(dt, m) {
      this.t += dt; this.cool -= dt; this.bump = Math.max(0, this.bump - dt * 5);
      const f = this.f, o = m.opp(f), G = gs(f);
      if (m.phase === 'ko' || m.phase === 'result' || f.hp <= 0 || this.t > MARK_LIFE) { this.erase(); return; }
      if (m.phase !== 'fight') return;
      // the foe can hit a character to delete it, and a pipe stops one shot
      if (this.t > 0.25) {
        for (const h of m.hitboxes) if (h.owner === o && !h.dead && h.dmg && this.over(h)) { this.erase('bs'); return; }
        if (this.ch === '|') for (const e of m.ents) if (e.kind === 'proj' && !e.dead && e.owner === o && e.clashable && this.over({ x: e.x, y: e.y, hw: e.r, hh: e.r })) { e.die(m, 'clash'); this.erase('bs'); return; }
      }
      // GLYPH in the air can push off each of their own characters once
      if (f.onGround) this.lent = false;
      else if (!this.lent && f.jumps < f.maxJumps && f.isFree() && this.over(f.hurtbox())) { this.lent = true; f.jumps++; f.airDashes = Math.max(1, f.airDashes); this.bump = 0.6; Au().play('tick', 0.5); }
      // a foe knocked into it
      if (this.cool > 0 || G.flingT > 0 || (o.state !== 'launched' && o.state !== 'hurt') || o.inv > 0 || !this.over(o.hurtbox())) return;
      this.fling(f, o, m, G);
    }
    fling(f, o, m, G) {
      const c = o.center(), at = (e) => strike(f, c.x, c.y, 60, 70, e);
      if (this.ch === '/') at({ dmg: 7, kb: [150, -860], kbDir: this.dir, launch: true });
      else if (this.ch === '|') {
        if (Math.abs(o.vx) < 110) return;
        // whichever side they came from, that's the side they go back to
        at({ dmg: 8, kb: [430, -470], kbDir: -U.sign(o.vx), launch: true, heavy: true });
      } else if (this.ch === '>') at({ dmg: 7, kb: [980, -230], kbDir: this.dir, launch: true });
      else { strike(f, this.x, this.y, 100, 100, { dmg: 15, kb: [240, -680], kbDir: U.sign(o.x - f.x) || f.facing, launch: true, heavy: true }); boom(f, this.x, this.y, 1); }
      this.cool = 0.45; G.flingT = 0.14; this.bump = 1;
      pop(this.x, this.y, this.show, rgbOf(f), 6);
      Au().play(this.ch === '|' ? 'clack' : 'whoosh', 0.8);
      if (--this.uses <= 0) this.erase();
    }
    draw(ctx) {
      const u = Math.min(1, this.t / 0.09), left = MARK_LIFE - this.t;
      if (left < 2.5 && Math.floor(left * 8) % 2) return;
      let cols = colOf(this.f.pup);
      // one use left: only the dim half of it is still lit
      if (this.uses < this.C.uses) cols = [cols[1], cols[1]];
      const k = 1 + 0.18 * Math.sin(this.bump * Math.PI);
      ctx.save();
      ctx.globalAlpha *= 0.92;
      if (this.ch === '|') stamp(ctx, '|', 1, this.x, this.y - (1 - u) * 260, cols, k, 1);
      else stamp(ctx, this.ch, this.dir, this.x, this.y, cols, k * u, k * u, this.ch === '*' ? this.t * 0.9 : 0);
      ctx.restore();
    }
  }
  /** put a character on the stage and on the line */
  function write(f, ch, x, y, dir) {
    const G = gs(f), m = f.m, W = m.arena.width;
    G.line = G.line.filter((k) => !k.dead);
    // the line is full: the oldest one scrolls off
    while (G.line.length >= MAXLINE) G.line.shift().erase();
    const k = m.addEnt(new Mark(f, ch, U.clamp(x, 40, W - 40), y, dir || 1));
    G.line.push(k);
    G.cmd = null;
    const n = G.line.length, w = n > 1 && WORDS[G.line[n - 2].ch + ch], root = isRoot(G.line);
    if (root) { say(f.x, f.y - 205, 'ROOT', colOf(f.pup, true)[0], 32); Au().play('charge', 0.5); }
    else if (w) say(f.x, f.y - 190, w.call, colOf(f.pup)[0], 26);
    Au().play('tick', 0.8);
    return k;
  }
  const foot = (f, ch) => f.y - CHARS[ch].cy;

  // ---------------- running the line ----------------
  function boom(f, x, y, k, root) {
    const rgb = rgbOf(f, root);
    FX.ring(x, y, { r0: 14, r1: 110 * k, life: 0.28, color: rgb, w: 7 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; FX.add({ type: 'glyph', ch: '*', x, y, vx: Math.cos(a) * 420 * k, vy: Math.sin(a) * 420 * k, drag: 3, life: 0.42, size: 24, size1: 10, color: rgb, add: false }); }
    f.m.cam.shake(5 * k);
    Au().play('boom', 0.5);
  }
  /** a pipe dropped on the foe out of nowhere */
  class Drop {
    constructor(f, x, y, o, root) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.y = y; this.o = o; this.root = root; this.t = 0; this.dead = false; }
    update(dt, m) {
      const a = this.t; this.t += dt;
      if (a < 0.14 && this.t >= 0.14 && m.phase === 'fight') {
        strike(this.f, this.x, this.y - 98, 44, 104, this.o);
        spray(this.x, this.y - 10, 8, 260, rgbOf(this.f, this.root), '|.,'); FX.dust(this.x, this.y, 5); m.cam.shake(6); Au().play('clack', 0.9);
      }
      if (this.t > 0.42) this.dead = true;
    }
    draw(ctx) {
      ctx.save();
      ctx.globalAlpha *= this.t > 0.28 ? Math.max(0, 1 - (this.t - 0.28) / 0.14) : 1;
      stamp(ctx, '|', 1, this.x, this.y - 98 - Math.max(0, 1 - this.t / 0.14) * 420, colOf(this.f.pup, this.root), 1.1, 1.05);
      ctx.restore();
    }
  }
  /** ENTER: the characters go one after another, in the order they were typed */
  class Run {
    constructor(f, line) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.dead = false; this.t = 0; this.i = 0;
      this.root = isRoot(line);
      const ws = wordsIn(line.map((k) => k.ch));
      this.steps = line.map((k, i) => ({ k, ch: k.ch, w: ws[i] && ws[i].name }));
      for (const k of line) { k.cool = 9; k.t = Math.min(k.t, MARK_LIFE - 3); }
    }
    update(dt, m) {
      this.t += dt;
      if (m.phase === 'ko' || m.phase === 'result') { this.dead = true; return; }
      if (m.phase !== 'fight') return;
      while (this.i < this.steps.length && this.t >= 0.1 + this.i * 0.19) {
        const S = this.steps[this.i++];
        // deleted before its turn: that part of the line is just skipped
        if (S.k.dead) continue;
        S.k.dead = true;
        this.go(S, m);
      }
      if (this.i >= this.steps.length) this.dead = true;
    }
    hit(o) { const R = this.root; return Object.assign({ element: 'ascii', unblockable: R, stun: 0.45 }, o, { dmg: Math.round(o.dmg * (R ? 1.25 : 1)) }); }
    shot(S, o) {
      const f = this.f, root = this.root, tg = this.f.opp, c = tg.center();
      const a = Math.atan2(c.y - S.k.y, c.x - S.k.x) + (o.spread || 0), sp = o.sp;
      f.proj(this.hit(Object.assign({
        x: S.k.x, y: S.k.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, target: tg, r: 24, life: 1.1, launch: true, src: f,
        onDie(p, mm, why) { if (why !== 'expire') spray(p.x, p.y, 6, 260, rgbOf(f, root), S.k.show + '.'); },
      }, o)));
    }
    go(S, m) {
      const f = this.f, o = f.opp, k = S.k, root = this.root, cols = colOf(f.pup, root), rgb = rgbOf(f, root);
      const dir = U.sign(o.x - k.x) || k.dir, away = U.sign(o.x - f.x) || f.facing;
      FX.add({ type: 'glyph', ch: k.show, x: k.x, y: k.y, life: 0.2, size: 90, size1: 150, color: '255,255,255', add: false, alpha: 0.7 });
      if (S.w) say(k.x, k.y - 90, WORDS[this.steps[this.steps.indexOf(S) - 1].ch + S.ch].call, cols[0], 30);
      if (S.ch === '/') {
        // spins at them like a blade
        this.shot(S, { sp: 1150, homing: 7, r: 32, dmg: 12, kb: [90, -640], render(ctx, p) { stamp(ctx, '/', 1, p.x, p.y, cols, 0.72, 0.72, p.t * 26); } });
        Au().play('whoosh', 0.8);
      } else if (S.ch === '>') {
        const n = S.w === 'append' ? 3 : 1, pipe = S.w === 'pipe';
        for (let i = 0; i < n; i++) {
          this.shot(S, {
            sp: 1500 - i * 210, homing: 4, spread: (i - (n - 1) / 2) * 0.22, r: 22, dmg: n > 1 ? 9 : 13, kb: [i === n - 1 ? 520 : 120, -330],
            render(ctx, p) { stamp(ctx, '>', 1, p.x, p.y, cols, 0.7, 0.55, Math.atan2(p.vy, p.vx)); },
            onHit(p, tg, res) {
              if (!pipe || res === 'block') return;
              const h = Math.min(f.maxHp - f.hp, Math.round(f.maxHp * 0.05));
              if (h <= 0 || f.hp <= 0) return;
              f.hp += h;
              say(f.x, f.y - 160, '+' + h, '#8dffb0', 28);
              for (let q = 0; q < 10; q++) FX.add({ type: 'glyph', ch: U.pick(['0', '1']), x: tg.x, y: tg.y - 60, vx: (f.x - tg.x) * 2 + U.rand(-60, 60), vy: (f.y - tg.y) * 2 + U.rand(-90, 90), life: U.rand(0.35, 0.5), size: 14, color: rgb, add: false });
            },
          });
        }
        Au().play('zap', 0.5);
      } else if (S.ch === '|') {
        const x = U.clamp(o.x + (o.vx || 0) * 0.12, 40, m.arena.width - 40), y = o.onGround ? o.y : Math.min(0, o.y + 60);
        if (S.w === 'or') for (const sd of [-1, 1]) m.addEnt(new Drop(f, x + sd * 38, y, this.hit({ dmg: 13, kb: [90, -520], kbDir: -sd, launch: true, heavy: true, guardBreak: true }), root));
        else if (S.w === 'tab') m.addEnt(new Drop(f, x, y, this.hit(o.onGround ? { dmg: 14, kb: [0, 0], daze: 1.1, heavy: true } : { dmg: 14, kb: [0, 700], launch: false, heavy: true }), root));
        else m.addEnt(new Drop(f, x, y, this.hit({ dmg: 14, kb: [220, -460], kbDir: -away, launch: true }), root));
      } else {
        const big = S.w === 'glob' ? 1.75 : 1, note = S.w === 'comment';
        const seal = note ? (tg, res) => { if (res === 'block' || tg.sealed > 1) return; tg.sealed = 3; say(tg.x, tg.y - 175, '/* ' + nameOf(tg) + ' */', '#b9c4bd', 30); Au().play('chime', 0.4); } : null;
        strike(f, k.x, k.y, 105 * big, 105 * big, this.hit({ dmg: Math.round(16 * big), kb: [260, -640], kbDir: dir, launch: true, heavy: true, onHit: seal }));
        boom(f, k.x, k.y, big, root);
        // and the pieces go looking for them
        for (let i = 0; i < 4; i++) this.shot(S, { sp: 780, homing: 9, spread: (i - 1.5) * 0.75, r: 13, life: 0.9, dmg: 4, kb: [50, -240], onHit: seal ? (p, tg, res) => seal(tg, res) : undefined, render(ctx, p) { glyphAt(ctx, '*', p.x, p.y, 34, cols[0], p.t * 14); } });
      }
    }
    draw() {}
  }
  // ---------------- ultimate: Plain Text ----------------
  /** the terminal window the foe gets printed in (and deleted from) */
  class Term {
    constructor(c) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.dead = false; this.fade = 0; }
    update(dt, m) { if (m.cine !== this.c) { this.fade += dt; if (this.fade > 0.3) this.dead = true; } }
    draw(ctx) {
      const d = this.c.d;
      if (!d || !(d.win > 0)) return;
      const k = d.win * Math.max(0, 1 - this.fade / 0.3), f = this.c.f;
      const [col, dim] = colOf(f.pup);
      const cx = d.ox, w = 470 * U.ease.out(k), h = 340 * U.ease.out(Math.min(1, k * 1.3)), top = -h - 6;
      if (w < 4) return;
      const gx = d.shake ? U.rand(-6, 6) : 0;
      ctx.save();
      ctx.translate(gx, 0);
      ctx.fillStyle = SCREEN;
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.rect(cx - w / 2, top, w, h); ctx.fill(); ctx.stroke();
      // title bar
      ctx.fillStyle = dim;
      ctx.fillRect(cx - w / 2, top, w, 22);
      if (k > 0.9) {
        ctx.font = 'bold 13px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#06100a';
        ctx.fillText('glyph@valley: ~', cx, top + 11);
        // scanlines
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        for (let y = top + 24; y < -14; y += 4) ctx.fillRect(cx - w / 2 + 2, y, w - 4, 1.5);
        // the session so far
        let y = top + 40;
        for (const L of d.lines) {
          const n = L.t0 === undefined ? L.s.length : Math.floor((this.c.t - L.t0) * (L.cps || 34));
          if (n <= 0) break;
          termLine(ctx, L.s, cx - w / 2 + 12, y, 14, L.col || col, n, false);
          y += 18;
        }
      }
      // the foe, as text
      if (d.cells && d.cells.length) {
        const s = d.s;
        const shown = d.rows === undefined ? d.cells : d.cells.filter((c) => c.j <= d.rows);
        drawCells(ctx, shown.slice(0, shown.length - (d.del || 0)), s, col, dim, this.c.t, d.shake ? 0.3 : 0.04);
      }
      ctx.restore();
    }
  }
  const BIG = 1.65; // how much bigger the foe is printed than they stand
  const ultimate = {
    name: 'Plain Text',
    kanji: '文字',
    desc: 'A terminal window opens around the foe. cat prints them out as ASCII art, rm deletes them one character at a time, and the segfault that follows spits them back out with a crash. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.font = 'bold ' + (0.5 * s).toFixed(1) + 'px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('rm', 0, -0.08 * s); ctx.fillRect(-0.36 * s, 0.24 * s, 0.72 * s, 0.08 * s); },
    start(c, m) {
      const f = c.f, o = c.o, W2 = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const nm = nameOf(o).toLowerCase();
      c.d = { dir, ox: U.clamp(o.x, 420, W2 - 420), win: 0, nm, lines: [], cells: null, del: 0, s: (o.pup.J.s || 1) * BIG, boss: !!(o.def && o.def.boss) };
      m.addEnt(new Term(c));
      f.pup.fx.face = FACE.type;
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const [col] = colOf(f.pup);
      m.gradeT.dark = 0.45;
      o.facing = -dir;
      o.x = U.damp(o.x, d.ox, 8, dt);
      if (!d.boss) o.y = U.damp(o.y, 0, 10, dt);
      f.x = U.damp(f.x, d.ox - dir * 300, 8, dt); f.facing = dir; f.y = 0;
      m.focus = { x: d.ox - dir * 40, y: -175, z: 1.2, k: 4 };
      // ---- the window opens, the command is typed ----
      if (t < 0.5) {
        f.pose(Math.floor(t * 12) % 2 ? K.typeA : K.typeB, 30);
        f.pup.fx.face = FACE.type;
        d.win = U.clamp(t / 0.3, 0, 1);
        o.pup.set(PO.hurt, 20);
        if (cross(0.18)) { d.lines.push({ s: '$ cat ' + d.nm + '.txt', t0: t }); Au().play('tick', 0.6); }
        if (cross(0.05)) Au().play('whirr', 0.6);
        return false;
      }
      // ---- cat: the foe is printed as text, row by row ----
      if (t < 1.35) {
        f.pose(K.point, 20);
        f.pup.fx.face = dir > 0 ? FACE.look : FACE.lookL;
        o.pup.set(PO.hurt, 20);
        if (!d.cells) {
          // a boss stays itself (it's far too big to print), everyone else becomes characters
          if (!d.boss) o.kv = { hide: true };
          d.cells = d.boss ? [] : raster(scaleJ(o.pup.J, BIG, o.x, 0), 'O_o', '()').sort((a, b) => a.j - b.j || a.i - b.i);
          d.lo = d.cells.length ? d.cells[0].j : 0;
          d.hi = d.cells.length ? d.cells[d.cells.length - 1].j : 0;
          spray(o.x, -70, 10, 260, rgbOf(f));
        }
        d.rows = d.lo + (d.hi - d.lo + 1) * U.clamp((t - 0.5) / 0.6, 0, 1);
        if (Math.floor(t * 30) !== Math.floor(pt * 30)) Au().play('tick', 0.25);
        if (cross(0.75) || cross(1.05)) {
          m.ultHit(c, 8, { stop: 0.03, shake: 4, sfx: 'clack', power: 0.5 });
          if (d.boss) spray(o.x, -120, 12, 320, rgbOf(f));
        }
        if (cross(1.2)) { d.rows = undefined; d.lines.push({ s: d.nm + '.txt: ' + d.cells.length + ' chars' }); }
        return false;
      }
      // ---- rm: deleted one character at a time ----
      if (t < 3.0) {
        f.pose(Math.floor(t * 12) % 2 ? K.typeA : K.typeB, 30);
        f.pup.fx.face = FACE.type;
        o.pup.set(PO.hurt, 20);
        if (cross(1.38)) { d.lines.push({ s: '$ rm -f ' + d.nm + '.txt', t0: t }); Au().play('tick', 0.6); }
        if (t >= 1.75) {
          const N = Math.max(1, d.cells.length), u = U.clamp((t - 1.75) / 1.15, 0, 1);
          const want = d.boss ? 0 : Math.floor(N * u);
          while (d.del < want) {
            const cc = d.cells[d.cells.length - 1 - d.del];
            FX.add({ type: 'glyph', ch: cc.c, x: (cc.i + 0.5) * CW * d.s, y: (cc.j + 0.5) * CH * d.s, vx: U.rand(-220, 220), vy: U.rand(-320, -80), ay: 900, life: U.rand(0.4, 0.7), size: 13, size1: 6, rot: 0, vr: U.rand(-9, 9), color: rgbOf(f), add: false });
            d.del++;
          }
          // the blows: eight of them over the deletion
          for (let i = 0; i < 8; i++) {
            if (!cross(1.8 + i * 0.14)) continue;
            m.ultHit(c, 6, { stop: 0.02, shake: 3, sfx: 'clack', power: 0.4 });
            if (d.boss) spray(o.x + U.rand(-60, 60), -100 - U.rand(0, 120), 6, 260, rgbOf(f), 'x#%');
          }
        }
        return false;
      }
      // ---- segfault: the foe comes back all at once, and hard ----
      if (d.done === undefined) {
        f.pose(K.charge, 20);
        f.pup.fx.face = FACE.ult;
        d.shake = t > 3.05;
        if (cross(3.02)) { d.lines.push({ s: 'Segmentation fault (core dumped)', col: '#ff6a5a', t0: t, cps: 90 }); Au().play('zap', 0.8); m.cam.shake(8); }
        if (t >= 3.45) {
          d.done = t;
          d.shake = false;
          if (o.kv && o.kv.hide) o.kv = null;
          d.cells = null;
          spray(o.x, -70, 26, 620, rgbOf(f));
          FX.add({ type: 'glyph', ch: '*', x: o.x, y: -70, life: 0.4, size: 60, size1: 150, color: '255,255,255', add: false });
          m.flash(rgbOf(f), 0.3);
          say(o.x, -260, 'CRASH!', col, 40);
          m.ultFinish(c, 100, dir * 820, -720);
        }
        return false;
      }
      const u = t - d.done;
      d.win = Math.max(0, 1 - u / 0.35);
      f.pose(K.point, 12);
      f.pup.fx.face = FACE.win;
      return u > 0.7;
    },
  };

  // ---------------- abilities: four characters and ENTER ----------------
  const SLASH = 0, PIPE = 1, REDIR = 2, STAR = 3, ENTER = 4;
  const txtIcon = (str, k) => (ctx, s) => { ctx.font = 'bold ' + ((k || 0.46) * s).toFixed(1) + 'px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 0.03 * s); };
  /** the return arrow, drawn by hand (the font may not have one) */
  function retArrow(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y - r * 0.8); ctx.lineTo(x + r, y + r * 0.25); ctx.lineTo(x - r * 0.9, y + r * 0.25);
    ctx.moveTo(x - r * 0.35, y - r * 0.3); ctx.lineTo(x - r * 0.95, y + r * 0.25); ctx.lineTo(x - r * 0.35, y + r * 0.8);
  }
  const abilities = [
    {
      id: 'slash', name: '/  slash', cd: 2.6,
      desc: 'A rising cut, drawn as a giant /. It launches the foe, and the / stays there as a ramp: a foe knocked into it gets kicked back up into the air. Works in the air.',
      icon: txtIcon('/', 0.9),
      ai: { range: [0, 170], w: 1.2 },
      start(f) { f.face(); f.vx = f.facing * 260; },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 8, dt);
        if (!f.onGround) f.vy *= 0.86;
        f.pose(t < 0.1 ? K.slash0 : K.slash1, t < 0.1 ? 34 : 60);
        if (f.at(0.1)) {
          f.hitbox({ ox: 84, oy: -80, hw: 66, hh: 84, life: 0.09, dmg: 15, kb: [110, -780], launch: true, stun: 0.45, element: 'ascii', clash: true });
          write(f, '/', f.x + f.facing * 96, foot(f, '/'), f.facing);
          Au().play('whoosh', 0.8);
        }
        return t >= 0.32;
      },
    },
    {
      id: 'pipe', name: '|  pipe', cd: 3.6,
      desc: 'A tall | drops out of the air just behind the foe and knocks them back toward GLYPH. It stays as a wall: a foe thrown at it bounces off, and it stops one shot.',
      icon: txtIcon('|', 0.9),
      ai: { range: [70, 440], w: 1.1 },
      start(f) { f.face(); f.vx *= 0.2; },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(t < 0.1 ? K.call0 : K.call1, t < 0.1 ? 34 : 50);
        if (f.at(0.1)) {
          const o = f.opp, dir = f.facing, d = o ? (o.x - f.x) * dir : -1;
          const x = f.x + dir * (d > 0 && d < 460 ? d + 40 : 260), y = o && !o.onGround && d > 0 && d < 460 ? Math.min(0, o.y + 50) : f.y;
          write(f, '|', x, y - CHARS['|'].cy, 1);
          f.d.px = U.clamp(x, 40, m.arena.width - 40); f.d.py = y;
        }
        // (it lands a moment later)
        if (f.at(0.18)) {
          const x = f.d.px, y = f.d.py;
          strike(f, x, y - 98, 54, 104, { life: 0.09, dmg: 14, kb: [360, -470], kbDir: -f.facing, launch: true });
          FX.dust(x, y, 6); m.cam.shake(5); Au().play('clack', 0.9);
        }
        return t >= 0.36;
      },
    },
    {
      id: 'redirect', name: '>  redirect', cd: 4.2,
      desc: 'GLYPH turns into >>> and shoots straight through the foe, untouchable on the way. The > left behind flings a foe the way it points, hard enough to splat them on a wall. Hold left or right to choose which way it points.',
      icon: txtIcon('>', 0.8),
      ai: { range: [60, 330], w: 1 },
      start(f) {
        f.face();
        const L = gs(f).line, wall = L.find((k) => !k.dead && k.ch === '|');
        // played by you: whichever way you're holding. The CPU points it at a pipe if there's one to hit
        const mx = f === f.m.player ? f.in.mx : wall ? wall.x - (f.x + f.facing * 170) : 0;
        f.d.ad = U.sign(mx) || f.facing;
      },
      update(f, t, dt, m) {
        const fx = f.pup.fx, dir = f.facing;
        if (t < 0.08) { f.vx = 0; f.pose(K.slash0, 40); if (!f.onGround) f.vy *= 0.7; return false; }
        if (f.at(0.08)) {
          spray(f.x, f.y - 60, 8, 220, rgbOf(f), '#|/\\-_');
          fx.hide = 1; fx.arrow = dir;
          f.passThrough = true;
          f.inv = Math.max(f.inv, 0.22);
          f.hitbox({ ox: 10, oy: -60, hw: 46, hh: 52, life: 0.2, dmg: 14, kb: [230, -520], kbDir: dir, launch: true, stun: 0.45, element: 'ascii' });
          Au().play('whirr', 0.7); Au().play('whoosh', 0.7);
        }
        if (t < 0.28) {
          f.grav = 0; f.vy = 0; f.vx = dir * 1750;
          if (f.at(0.18)) write(f, '>', f.x, foot(f, '>'), f.d.ad);
          return false;
        }
        if (f.at(0.28)) { f.grav = 1; f.passThrough = false; f.vx = dir * 160; fx.hide = 0; fx.arrow = 0; f.face(); spray(f.x, f.y - 60, 5, 180, rgbOf(f), '#|/\\-_'); Au().play('clack', 0.6); }
        f.pose(K.land, 34);
        return t >= 0.4;
      },
      cancel(f) { const fx = f.pup.fx; fx.hide = 0; fx.arrow = 0; f.grav = 1; f.passThrough = false; },
    },
    {
      id: 'star', name: '*  wildcard', cd: 4.8,
      desc: 'Throws a spinning *. It sticks wherever it ends up, in the air or on whoever it hits, and goes off when a foe is knocked into it.',
      icon: txtIcon('*', 0.95),
      ai: { range: [110, 520], w: 1.1 },
      start(f) { f.face(); f.vx *= 0.3; },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.12 ? K.toss0 : K.toss1, t < 0.12 ? 34 : 50);
        if (f.at(0.12)) {
          const J = f.pup.J, dir = f.facing, o = f.opp, d = o ? U.clamp((o.x - f.x) * dir, 140, 520) : 300, T = 0.36;
          const ty = o && !o.onGround ? U.clamp(o.y - 60, -420, -70) : -78;
          f.proj({
            x: J.hF.x, y: J.hF.y, vx: (dir * d) / T, vy: (ty + Math.min(0, f.y) - J.hF.y) / T - 0.5 * 900 * T, gravity: 900, r: 26, life: T, groundDie: false, clashable: true, src: f,
            dmg: 10, kb: [40, -430], kbDir: dir, launch: true, stun: 0.4, element: 'ascii',
            render(ctx, p) { stamp(ctx, '*', 1, p.x, p.y, colOf(p.src.pup), 0.6, 0.6, p.t * 18); },
            onDie(p, mm, why) { if (why === 'clash') { spray(p.x, p.y, 8, 260, rgbOf(p.src), '*.'); return; } if (mm.phase === 'fight' && p.src.hp > 0) write(p.src, '*', p.x, Math.min(-50, p.y), 1); },
          });
          Au().play('whoosh', 0.6);
        }
        return t >= 0.36;
      },
    },
    {
      id: 'enter', name: 'ENTER', cd: 5.5,
      desc: 'Runs the line: every character on the stage goes at the foe, in the order you typed them. Some pairs do more: /* >| >> || ** |>. All four in one line = ROOT: harder, unblockable.',
      icon: (ctx, s) => { ctx.save(); ctx.lineWidth = 0.13 * s; ctx.lineCap = ctx.lineJoin = 'round'; retArrow(ctx, 0, 0, 0.36 * s); ctx.stroke(); ctx.restore(); },
      ai: { range: [0, 720], w: 0.9, cond: (f, o, dist) => { const n = gs(f).line.length; return n >= 4 || (n === 3 && Math.random() < 0.35) || (n === 2 && f.hp < f.maxHp * 0.3) || (n === 0 && dist < 110 && Math.random() < 0.15); } },
      start(f) { f.face(); f.vx *= 0.2; },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        if (!f.onGround) f.vy *= 0.85;
        f.pose(t < 0.12 ? K.enter0 : K.enter1, t < 0.12 ? 34 : 60);
        if (f.at(0.12)) {
          const G = gs(f), L = G.line.filter((k) => !k.dead), dir = f.facing;
          if (L.length) {
            const run = m.addEnt(new Run(f, L));
            if (run.root) { G.root = 0.6 + L.length * 0.19; m.flash(rgbOf(f, true), 0.2); }
            type(f, (run.root ? '# ' : '$ ') + L.map((k) => k.ch).join(''));
            G.line = [];
            Au().play('chime', 0.5);
          } else {
            // a carriage return on an empty line: everything moves over
            f.cds[ENTER] = 2.5;
            f.hitbox({ ox: 72, oy: -62, hw: 58, hh: 56, life: 0.09, dmg: 13, kb: [760, -300], launch: true, stun: 0.4, element: 'ascii', clash: true });
            throwChars(f, 'hF', dir > 0 ? '>>>' : '<<<');
          }
          m.cam.shake(5); Au().play('thunk', 0.7);
          FX.ring(f.x + dir * 40, f.y - 10, { r0: 8, r1: 70, life: 0.22, color: rgbOf(f), w: 5, flat: 0.35 });
        }
        return t >= 0.34;
      },
    },
  ];

  // ---------------- basic combo: - = _ ^ (the blows are lines of text, so they stretch) ----------------
  const reachOut = (f, t, a, b, px, k) => { const fx = f.pup.fx; fx.extK = k; fx.ext = t < a ? 0 : t < b ? px * U.ease.out((t - a) / (b - a)) : Math.max(0, px * (1 - (t - b) / 0.1)); };
  const combo = [
    {
      dur: 0.27, cancel: 0.14, lunge: 60,
      keys: [[0, K.jab0], [0.06, K.jab1, U.ease.out], [0.17, K.jab1], [0.27, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 92, oy: -76, hw: 76, hh: 26, dmg: 10, kb: [110, -30], stun: 0.34 }],
      fx: (f, t) => { reachOut(f, t, 0.03, 0.09, 72, 'F'); },
    },
    {
      dur: 0.3, cancel: 0.16, lunge: 130,
      keys: [[0, K.cross0], [0.08, K.both, U.ease.out], [0.2, K.both], [0.3, K.idle]],
      hits: [{ t: 0.09, life: 0.08, ox: 86, oy: -72, hw: 72, hh: 34, dmg: 12, kb: [130, -50], stun: 0.36 }],
      fx: (f, t) => { reachOut(f, t, 0.05, 0.11, 56, 'B'); },
    },
    {
      dur: 0.32, cancel: 0.18, lunge: 150,
      keys: [[0, K.low0], [0.09, K.low1, U.ease.out], [0.22, K.low1], [0.32, K.idle]],
      hits: [{ t: 0.1, life: 0.08, ox: 86, oy: -22, hw: 78, hh: 26, dmg: 12, kb: [70, -40], stun: 0.42 }],
      fx: (f, t) => { reachOut(f, t, 0.06, 0.12, 50, 'L'); },
    },
    {
      dur: 0.48, cancel: 0.3, lunge: 170,
      keys: [[0, K.kick0], [0.13, K.kick0], [0.19, K.kick1, U.ease.out], [0.36, K.kick1], [0.48, K.idle]],
      hits: [{ t: 0.18, life: 0.1, ox: 80, oy: -74, hw: 62, hh: 60, dmg: 20, kb: [280, -740], launch: true, heavy: true }],
      fx: (f) => { if (f.at(0.18)) throwChars(f, 'fF', '^^^'); },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.26, grav: 0.8,
    keys: [[0, K.airA], [0.1, K.airA], [0.16, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.14, life: 0.12, ox: 52, oy: -28, hw: 60, hh: 52, dmg: 18, kb: [300, 120], stun: 0.4 }],
    fx: (f) => { if (f.at(0.14)) throwChars(f, 'fF', 'vv'); },
  };
  function throwChars(f, joint, str) {
    const p = f.pup.J[joint], dir = f.facing, col = rgbOf(f);
    for (let i = 0; i < str.length; i++) FX.add({ type: 'glyph', ch: str[i], x: p.x + dir * (8 + i * 10), y: p.y, vx: dir * U.rand(300, 420), vy: str[0] === '^' ? -U.rand(200, 320) : str[0] === 'v' ? U.rand(160, 260) : U.rand(-30, 30), drag: 6, life: 0.26, size: 16, color: col, add: false });
  }

  // ---------------- CPU: writes a line, then runs it ----------------
  function think(ai, f, o, c) {
    const L = gs(f).line, n = L.length, r = Math.random();
    if (!n) return false;
    const last = L[n - 1].ch, up = o.state !== 'down' && o.state !== 'getup' && !(o.inv > 0);
    if (up && ai.ok(ENTER) && c.dist < 760 && ((n >= 4 && r < 0.7) || (n === 3 && r < 0.1) || (n === 2 && WORDS[L[0].ch + L[1].ch] && r < 0.15))) { ai.press('ab', ENTER); return true; }
    // three different characters down: go for the fourth, and root
    if (up && n === 3 && Math.random() < 0.35) {
      const miss = ['/', '|', '>', '*'].findIndex((ch) => !L.some((k) => k.ch === ch)), rg = miss >= 0 && new Set(L.map((k) => k.ch)).size === 3 && f.def.abilities[miss].ai.range;
      if (rg && ai.ok(miss) && c.dist >= rg[0] && c.dist <= rg[1]) { ai.press('ab', miss); return true; }
    }
    // finish the word that's been started
    if (up && Math.random() < 0.3) {
      if (last === '/' && ai.ok(STAR) && c.dist > 90 && c.dist < 480) { ai.press('ab', STAR); return true; }
      if (last === '>' && ai.ok(PIPE) && c.dist < 440) { ai.press('ab', PIPE); return true; }
      if (last === '|' && ai.ok(REDIR) && c.dist > 60 && c.dist < 330) { ai.press('ab', REDIR); return true; }
    }
    return false;
  }

  const introKeys = [[0, K.typeA], [0.3, K.typeB], [0.55, K.typeA], [0.8, K.typeB], [1.2, K.point], [1.8, K.idle]];

  const GLYPH = {
    id: 'glyph',
    name: 'GLYPH',
    title: 'The Plain Text',
    kanji: '字',
    element: 'ascii',
    elementRGB: GREEN_RGB,
    ghostColor: 'rgb(87,255,134)',
    ghostA: 0.0001,
    bio: 'Nobody drew GLYPH. They were typed: one character at a time, on an old green screen in the back of the valley\'s library, by someone who never came back to finish. They taught themself to move by rearranging their own characters. They fight to find out who left the cursor blinking.',
    unlock: {
      hint: 'Win a HARD play-mode tournament without using a single ability or ultimate in any of your matches. Plain moves only.',
      tease: 'Somewhere a cursor is blinking... waiting for someone who doesn\'t need specials.',
      when: (ev) => {
        if (ev.type !== 'tourney' || ev.level !== 'hard' || ev.chaos || !ev.you || ev.champion !== ev.you) return false;
        const mine = (ev.matches || []).filter((e) => e.mine);
        return mine.length >= 3 && mine.every((e) => e.mine.ab === 0 && !e.mine.ult);
      },
    },
    style: { color: GREEN, colorBack: GREEN_D, glowRGB: GREEN_RGB, width: 5, bodyless: true, sil, glyph: { col: GREEN, dim: GREEN_D, rgb: GREEN_RGB } },
    colors: { main: '#1f9e4a', light: '#d9ffe4', dark: '#0b2414' },
    stats: { hp: 1000, speed: 640, jump: 1150 },
    dash: { speed: 1560, dur: 0.17, cd: 0.5, air: 1 },
    ai: { range: [60, 260], abilityRate: 1.0, retreat: 0.25, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { mid: body, front },
    overlay,
    ambient(f, dt) {
      const G = gs(f), fx = f.pup.fx, m = f.m;
      if (G.cmd) G.cmdT += dt;
      // the line: whatever got deleted, used up or run is off it
      if (G.line.length) G.line = G.line.filter((k) => !k.dead);
      G.flingT -= dt;
      if (G.root > 0) G.root -= dt;
      if (f.state === 'ko') G.root = 0;
      fx.root = G.root > 0 ? 1 : 0;
      f.dmgMult = KIT;
      if (f.state !== 'attack') fx.ext = 0;
      if (f.state !== 'ability') { fx.arrow = 0; if (f.state !== 'ult') fx.hide = 0; }
      if (fx.root && Math.random() < dt * 8) { const J = f.pup.J; FX.add({ type: 'glyph', ch: U.pick(['#', '$', '!', '1', '0']), x: J.hip.x + U.rand(-26, 26), y: J.hip.y + U.rand(-50, 20), vy: -U.rand(50, 110), life: 0.6, size: 12, color: rgbOf(f), add: false }); }
      // the face
      if (f.state !== 'ult' || !fx.face) {
        G.blink -= dt;
        if (G.blink < -0.12) G.blink = U.rand(1.8, 4);
        const st = f.state;
        fx.face = st === 'ko' ? FACE.ko
          : st === 'victory' ? FACE.win
          : SL.HITSTATES[st] ? FACE.hurt
          : st === 'ability' ? FACE.type
          : st === 'attack' || st === 'dash' ? (f.facing > 0 ? FACE.look : FACE.lookL)
          : st === 'block' || st === 'blockstun' || G.blink < 0 ? FACE.blink
          : FACE.idle;
      }
      if (f.state === 'ult') fx.face = fx.face || FACE.ult;
      fx.glitch = SL.HITSTATES[f.state] ? 0.12 : 0.028;
      // moving fast leaves characters behind
      const fast = f.state === 'dash' || Math.abs(f.vx) > 820;
      G.trailT -= dt;
      if (fast && G.trailT <= 0 && fx.cells && fx.cells.length) {
        G.trailT = 0.03;
        const s = f.pup.J.s || 1, col = rgbOf(f);
        for (let i = 0; i < 4; i++) { const c = U.pick(fx.cells); FX.add({ type: 'glyph', ch: c.c, x: (c.i + 0.5) * CW * s, y: (c.j + 0.5) * CH * s, life: 0.24, size: 13, size1: 9, color: col, add: false, alpha: 0.7 }); }
      }
    },
    dashFx(f) { Au().play('tick', 0.3); },
    jumpFx(f) { SL.Elements.ascii.jump(f.x, f.y); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      const fx = f.pup.fx;
      fx.reveal = U.clamp(t / 0.9, 0, 1);
      if (f.at(0.02)) type(f, '$ ./glyph');
      if (f.at(0.95)) { fx.reveal = undefined; Au().play('chime', 0.5); }
      if (t < 0.9 && Math.floor(t * 20) !== Math.floor((t - 1 / 60) * 20)) Au().play('tick', 0.2);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.5 ? K.typeA : K.victory);
      f.pup.fx.face = FACE.win;
      if (f.at(0.1)) type(f, '$ exit 0');
      if (f.at(0.55)) { const J = f.pup.J; spray(J.head.x, J.head.y - 20, 8, 200, rgbOf(f), '*+!'); Au().play('chime', 0.6); }
    },
  };

  SL.Roster.push(GLYPH);
  SL.GlyphKit = { K, FACE, raster, drawCells, glyphAt, termLine, spray, CW, CH, MONO, GREEN, GREEN_D, AMBER };
})();
