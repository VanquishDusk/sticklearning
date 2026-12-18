/* Stick Legends — GLYPH, The Plain Text.
   A fighter made of nothing but text. There is no body under the characters: every bone is laid on a
   character grid and drawn with the character its slope looks like ( | - / \ ), the fists are o's, the
   head is an emoticon that changes with the fight, and once in a while a character glitches.
   Everything they throw is text too. Their abilities are shell commands, typed out on a prompt line
   under their feet:
     $ echo   prints the foe's own name at them: every letter flies on its own and hits on its own
     $ cp     copies GLYPH: the copy steps out and flying-kicks straight ahead, then crashes into characters
     $ mv     GLYPH comes apart into characters, streams across and reassembles behind the foe, feet first
     $ rm -rf columns of # burst out of the floor one after another, then are deleted
     $ sudo   root for a few seconds: amber text, and nothing they throw can be blocked
   Ultimate (文字, Plain Text): a terminal window opens around the foe, cat prints them as ASCII art,
   rm deletes them character by character... and the segfault that follows throws them back out, hard.
   Unlock: win a HARD play-mode tournament without using a single ability or ultimate (plain moves only). */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;

  const KIT = 4.0;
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
    cpKick: P(-0.35, -0.15, 2.2, 0.4, 1.4, 0.4, 1.62, -0.02, 0.2, -1.6),
    sudo: P(-0.1, -0.25, 2.95, 0.05, 0.5, 1.4, 0.35, -0.3, -0.35, -0.2),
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
    if (!f.gl) f.gl = { cmd: null, out: null, cmdT: 0, sudo: 0, trailT: 0, blink: 2.5, lastAb: 0 };
    return f.gl;
  }
  /** type a command on the prompt line under their feet (out: an optional second line it prints) */
  function type(f, cmd, out) { const G = gs(f); G.cmd = cmd; G.out = out || null; G.cmdT = 0; Au().play('tick', 0.5); }
  function nameOf(o) {
    const n = ((o && o.def && o.def.name) || 'HELLO').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    return n.slice(0, 7) || 'HELLO';
  }
  const colOf = (pup) => {
    const st = pup.style.glyph || {};
    return pup.fx.root ? [st.root || AMBER, st.rootD || AMBER_D] : [st.col || GREEN, st.dim || GREEN_D];
  };
  const rgbOf = (f) => (f.pup.fx.root ? (f.pup.style.glyph && f.pup.style.glyph.rootRGB) || AMBER_RGB : (f.pup.style.glyph && f.pup.style.glyph.rgb) || GREEN_RGB);

  // ---------------- the body ----------------
  function body(ctx, pup, J, alpha) {
    const fx = pup.fx;
    if (fx.hide) { fx.cells = []; return; }
    const s = J.s || 1;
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
    ctx.globalAlpha = alpha;
    drawCells(ctx, cells, s, col, dim, pup.t, fx.glitch === undefined ? 0.028 : fx.glitch);
  }
  /** a flat one-colour silhouette (cut-ins, impact frames, locked fighters): the same characters, no glow */
  function sil(ctx, pup, J, color, alpha) {
    const cells = raster(J, FACE.idle, '()');
    ctx.globalAlpha = alpha;
    drawCells(ctx, cells, J.s || 1, color, color, 0, 0, true);
    ctx.globalAlpha = 1;
  }
  /** root: a # prompt over the head */
  function front(ctx, pup, J, alpha) {
    const fx = pup.fx;
    if (!fx.root || fx.hide) return;
    const s = J.s || 1, [col] = colOf(pup);
    ctx.globalAlpha = alpha * (0.75 + 0.25 * Math.sin((pup.t || 0) * 8));
    glyphAt(ctx, '#', J.head.x, J.head.y - 26 * s, 20 * s, col, 0);
    ctx.globalAlpha = alpha;
  }

  /** the prompt line under their feet */
  function overlay(ctx, f) {
    const G = f.gl;
    if (!G || !G.cmd) return;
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
  /** $ cp: a copy of GLYPH steps out and flying-kicks straight ahead, then crashes into characters */
  class Clone {
    constructor(f) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.dead = false;
      this.facing = f.facing; this.x = f.x; this.y = f.onGround ? 0 : f.y; this.y0 = this.y; this.t = 0; this.hb = null;
      this.pup = new SL.Puppet(f.def, f.pup.scale);
      this.pup.style = f.pup.style;
      this.pup.snap(K.typeB);
      this.pup.place(this.x, this.y, this.facing, true);
      this.pup.update(0);
      this.cells = [];
    }
    update(dt, m) {
      this.t += dt;
      const t = this.t, f = this.f;
      if (m.phase === 'ko' || m.phase === 'ult' || t > 0.78) { this.crash(); return; }
      this.pup.set(t < 0.1 ? K.typeB : K.cpKick, t < 0.1 ? 20 : 40);
      if (t > 0.08 && t < 0.5) this.x = U.clamp(this.x + this.facing * 1250 * dt, 40, m.arena.width - 40);
      const u = U.clamp((t - 0.08) / 0.42, 0, 1);
      this.y = this.y0 - Math.sin(u * Math.PI) * 46;
      this.pup.place(this.x, this.y, this.facing, false);
      this.pup.update(dt);
      if (t > 0.1 && !this.hb && m.phase === 'fight') {
        this.hb = f.hitbox({ attach: this, flip: true, ox: 34, oy: -58, hw: 50, hh: 58, life: 0.4, dmg: 26, kb: [560, -540], kbDir: this.facing, launch: true, heavy: true, stun: 0.5, element: 'ascii', onHit: () => { this.t = Math.max(this.t, 0.6); } });
      }
      if (Math.random() < dt * 30 && this.cells.length) { const c = U.pick(this.cells), s = this.pup.J.s || 1; FX.add({ type: 'glyph', ch: c.c, x: (c.i + 0.5) * CW * s, y: (c.j + 0.5) * CH * s, life: 0.2, size: 12, color: rgbOf(f), add: false }); }
    }
    crash() {
      if (this.dead) return;
      this.dead = true;
      if (this.hb) this.hb.dead = true;
      const s = this.pup.J.s || 1;
      for (const c of this.cells) FX.add({ type: 'glyph', ch: c.c, x: (c.i + 0.5) * CW * s, y: (c.j + 0.5) * CH * s, vx: U.rand(-160, 160) + this.facing * 120, vy: U.rand(-260, -40), ay: 1300, drag: 0.6, life: U.rand(0.45, 0.8), size: 13, rot: 0, vr: U.rand(-8, 8), color: rgbOf(this.f), add: false, floor: 0 });
      Au().play('clack', 0.5);
    }
    draw(ctx) {
      const pup = this.pup, J = pup.J, s = J.s || 1;
      this.cells = raster(J, this.facing > 0 ? FACE.look : FACE.lookL, '{}');
      const [col] = colOf(this.f.pup);
      ctx.save();
      ctx.globalAlpha = this.t > 0.6 ? Math.max(0, 1 - (this.t - 0.6) / 0.18) : 0.92;
      drawCells(ctx, this.cells, s, '#e8fff0', col, this.t, 0.12);
      ctx.restore();
    }
  }
  /** $ rm -rf: columns of # burst out of the floor one after another, then get deleted top-down */
  class RmWave {
    constructor(f, x0, dir) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.dead = false; this.t = 0;
      this.cols = [];
      for (let i = 0; i < 5; i++) {
        const n = 3 + (i % 2) + (i === 4 ? 2 : 0), chars = [];
        for (let k = 0; k < n; k++) chars.push(Math.random() < 0.6 ? '#' : U.pick(['%', '@', '&', '$', '#']));
        this.cols.push({ x: x0 + dir * i * 76, t0: i * 0.075, n, chars, gone: 0, hit: false });
      }
      this.dir = dir;
    }
    update(dt, m) {
      this.t += dt;
      const f = this.f;
      let alive = false;
      for (let i = 0; i < this.cols.length; i++) {
        const c = this.cols[i], u = this.t - c.t0;
        if (u < 0) { alive = true; continue; }
        if (c.x < 20 || c.x > m.arena.width - 20) { c.gone = c.n; continue; }
        if (!c.hit) {
          c.hit = true;
          const last = i === this.cols.length - 1;
          if (m.phase === 'fight') f.hitbox({ attach: null, flip: false, x: c.x, y: -c.n * 9, hw: 30, hh: c.n * 9 + 4, life: 0.1, dmg: last ? 19 : 10, kb: last ? [300, -760] : [60, -430], kbDir: this.dir, launch: true, heavy: last, stun: 0.42, element: 'ascii', clash: false });
          FX.dust(c.x, 0, 3);
          Au().play(last ? 'crunch' : 'clack', 0.45);
        }
        // deleted top-down
        if (u > 0.36 && c.gone < c.n) {
          const want = Math.min(c.n, Math.floor((u - 0.36) / 0.045));
          while (c.gone < want) {
            const k = c.n - 1 - c.gone, y = -(k + 0.5) * 18;
            FX.add({ type: 'glyph', ch: c.chars[k], x: c.x, y, vx: U.rand(-90, 90), vy: U.rand(-160, -40), ay: 900, life: 0.4, size: 18, size1: 4, color: rgbOf(f), add: false });
            c.gone++;
          }
        }
        if (c.gone < c.n) alive = true;
      }
      if (!alive || m.phase === 'ko') this.dead = true;
    }
    draw(ctx) {
      const [col, dim] = colOf(this.f.pup);
      for (const c of this.cols) {
        const u = this.t - c.t0;
        if (u < 0) continue;
        const up = Math.min(c.n, Math.ceil(u / 0.02));
        for (let k = 0; k < up && k < c.n - c.gone; k++) {
          const y = -(k + 0.5) * 18 + (u < 0.06 ? (1 - u / 0.06) * 18 : 0);
          glyphAt(ctx, c.chars[k], c.x, y, 22, k === c.n - c.gone - 1 ? col : dim, 0);
        }
      }
    }
  }
  /** a dissolved GLYPH: a stream of their characters flowing to where they'll reassemble */
  function stream(f, cells, tx, ty, T) {
    const s = f.pup.J.s || 1, col = rgbOf(f);
    for (const c of cells) {
      const x = (c.i + 0.5) * CW * s, y = (c.j + 0.5) * CH * s, d = T * U.rand(0.75, 1);
      const ex = tx + (x - f.x) + U.rand(-6, 6), ey = ty + (y - f.y);
      FX.add({ type: 'glyph', ch: c.c, x, y, vx: (ex - x) / d, vy: (ey - y) / d - 60, ay: 120 / d, life: d, size: 13, color: col, add: false });
    }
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

  // ---------------- abilities: shell commands ----------------
  const txtIcon = (str, k) => (ctx, s) => { ctx.font = 'bold ' + ((k || 0.46) * s).toFixed(1) + 'px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 0.03 * s); };
  const abilities = [
    {
      id: 'echo', name: '$ echo', cd: 3.4,
      desc: 'Prints the foe\'s own name at them. Every letter flies out on its own, wobbling, and every letter is its own hit; the last one knocks them back.',
      icon: txtIcon('$_', 0.5),
      ai: { range: [180, 820], w: 1.1 },
      start(f) {
        f.face(); f.vx *= 0.3;
        const nm = nameOf(f.opp);
        f.d.nm = nm; f.d.n = 0;
        type(f, '$ echo ' + nm);
      },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(t < 0.14 ? K.typeA : K.point, t < 0.14 ? 30 : 40);
        const nm = f.d.nm, N = nm.length, per = Math.max(5, Math.round(38 / N));
        while (f.d.n < N && t >= 0.16 + f.d.n * 0.055) {
          // the letter that flies furthest goes first, so the name reads the right way round in flight
          const k = f.d.n++, last = k === N - 1, dir = f.facing, i = dir > 0 ? N - 1 - k : k, J = f.pup.J, y0 = J.hF.y - 2;
          f.proj({
            x: J.hF.x + dir * 16, y: y0, vx: dir * 940, vy: 0, r: 13, life: 1.0, dmg: last ? per + 10 : per, kb: last ? [400, -360] : [80, -40], kbDir: dir, stun: 0.3, launch: last,
            element: 'ascii', clashable: true, groundDie: false, ch: nm[i], y0, ph: k * 1.1, age: 0, src: f,
            onUpdate(p, dt2) { p.age += dt2; p.y = p.y0 + Math.sin(p.age * 15 + p.ph) * 8; },
            render(ctx, p) { const [col] = colOf(p.src.pup); glyphAt(ctx, p.ch, p.x, p.y, 30, col, Math.sin(p.age * 15 + p.ph) * 0.15); },
            onDie(p, mm, why) { if (why !== 'expire') spray(p.x, p.y, 4, 200, rgbOf(p.src), p.ch + p.ch.toLowerCase() + '.'); },
          });
          Au().play('tick', 0.55 + i * 0.04);
        }
        return t >= 0.16 + N * 0.055 + 0.16;
      },
    },
    {
      id: 'cp', name: '$ cp', cd: 6.0,
      desc: 'Copies GLYPH. The copy steps out of them and flying-kicks straight ahead, then crashes into a pile of characters. GLYPH stays put.',
      icon: txtIcon('cp'),
      ai: { range: [80, 540], w: 1 },
      start(f) { f.face(); f.vx *= 0.2; type(f, '$ cp glyph glyph2'); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(t < 0.12 ? K.typeA : K.typeB, 30);
        if (f.at(0.14)) { m.addEnt(new Clone(f)); Au().play('whoosh', 0.6); Au().play('clack', 0.4); }
        return t >= 0.4;
      },
    },
    {
      id: 'mv', name: '$ mv', cd: 5.0,
      desc: 'GLYPH comes apart into characters, streams across the arena and reassembles behind the foe, landing feet first with a stomp. Can\'t be hit while in pieces.',
      icon: txtIcon('mv'),
      ai: { range: [240, 900], w: 0.9 },
      start(f) {
        f.face();
        const o = f.opp, M = f.m, W = M.arena.width, side = o ? U.sign(o.x - f.x) || f.facing : f.facing;
        let tx = o ? o.x + side * 150 : f.x + side * 380;
        if (tx < 60 || tx > W - 60) tx = o ? o.x - side * 150 : f.x - side * 380;
        f.d.tx = U.clamp(tx, 60, W - 60);
        f.d.ty = o && !o.onGround ? Math.min(0, o.y) : 0;
        type(f, '$ mv glyph ' + (o ? '../' + nameOf(o).toLowerCase() : '..'));
      },
      update(f, t, dt, m) {
        const fx = f.pup.fx;
        f.vx = 0;
        if (t < 0.1) { f.pose(K.typeA, 30); if (!f.onGround) f.vy *= 0.8; return false; }
        if (f.at(0.1)) {
          stream(f, raster(f.pup.J, fx.face || FACE.type, '()'), f.d.tx, f.d.ty, 0.22);
          fx.hide = 1;
          f.inv = Math.max(f.inv, 0.32);
          Au().play('whirr', 0.6);
        }
        if (t < 0.32) { f.grav = 0; f.vy = 0; return false; }
        if (f.at(0.32)) {
          f.x = f.d.tx; f.y = Math.min(f.y, f.d.ty); f.grav = 1; fx.hide = 0;
          f.face();
          f.hitbox({ ox: 0, oy: -50, hw: 78, hh: 64, life: 0.1, dmg: 22, kb: [260, -520], launch: true, stun: 0.45, element: 'ascii' });
          spray(f.x, f.y - 50, 8, 260, rgbOf(f), '#|/\\-_');
          Au().play('clack', 0.7);
        }
        f.pose(K.land, 30);
        return t >= 0.52;
      },
      cancel(f) { f.pup.fx.hide = 0; f.grav = 1; },
    },
    {
      id: 'rm', name: '$ rm -rf', cd: 7.0,
      desc: 'Columns of # burst out of the floor one after another, marching toward the foe and popping them up into the next one; the last column launches. Then every column is deleted.',
      icon: txtIcon('##', 0.44),
      ai: { range: [60, 470], w: 1, ground: true },
      ground: true,
      start(f) { f.face(); f.vx *= 0.2; type(f, '$ rm -rf ./floor'); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(t < 0.14 ? K.typeA : K.land, t < 0.14 ? 30 : 36);
        if (f.at(0.16)) { m.addEnt(new RmWave(f, f.x + f.facing * 70, f.facing)); m.cam.shake(4); }
        return t >= 0.5;
      },
    },
    {
      id: 'sudo', name: '$ sudo', cd: 15.0,
      desc: 'Root for 4.5 seconds: GLYPH turns amber, hits 15% harder, and nothing they throw can be blocked, not even a jab.',
      icon: txtIcon('#', 0.62),
      ai: { range: [0, 360], w: 0.8 },
      start(f) { f.vx *= 0.2; type(f, '$ sudo -s', '[sudo] password: ********'); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        if (t < 0.45) { f.pose(Math.floor(t * 14) % 2 ? K.typeA : K.typeB, 30); return false; }
        if (f.at(0.45)) {
          gs(f).sudo = 4.5;
          const J = f.pup.J;
          say(J.head.x, J.head.y - 80, 'ROOT', AMBER, 30);
          spray(J.head.x, J.head.y, 8, 220, AMBER_RGB, '#$!');
          FX.ring(f.x, f.y - 60, { r0: 20, r1: 130, life: 0.3, color: AMBER_RGB, w: 5 });
          Au().play('charge', 0.6);
        }
        f.pose(K.sudo, 30);
        return t >= 0.7;
      },
    },
  ];

  // ---------------- basic combo: jab, cross, kick (they throw characters) ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 110,
      keys: [[0, K.jab0], [0.07, K.jab1, U.ease.out], [0.16, K.jab1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 68, oy: -72, hw: 50, hh: 34, dmg: 10, kb: [170, -30], stun: 0.32 }],
      fx: (f, t) => { const A = f.atk; if (f.at(A.hits[0].t)) throwChars(f, 'hF', f.facing > 0 ? '>>' : '<<'); },
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 120,
      keys: [[0, K.cross0], [0.09, K.cross1, U.ease.out], [0.2, K.cross1], [0.3, K.idle]],
      hits: [{ t: 0.09, life: 0.08, ox: 72, oy: -72, hw: 54, hh: 36, dmg: 12, kb: [200, -60], stun: 0.34 }],
      fx: (f, t) => { const A = f.atk; if (f.at(A.hits[0].t)) throwChars(f, 'hB', f.facing > 0 ? '=>' : '<='); },
    },
    {
      dur: 0.46, cancel: 0.3, lunge: 150,
      keys: [[0, K.kick0], [0.14, K.kick0], [0.2, K.kick1, U.ease.out], [0.36, K.kick1], [0.46, K.idle]],
      hits: [{ t: 0.19, life: 0.1, ox: 86, oy: -66, hw: 60, hh: 46, dmg: 20, kb: [320, -760], launch: true, heavy: true }],
      fx: (f, t) => { const A = f.atk; if (f.at(A.hits[0].t)) throwChars(f, 'fF', '^^^'); },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.8,
    keys: [[0, K.airA], [0.12, K.airA], [0.18, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.16, life: 0.12, ox: 50, oy: -24, hw: 58, hh: 48, dmg: 18, kb: [240, 160], stun: 0.4 }],
    fx: (f, t) => { if (f.at(0.16)) throwChars(f, 'fF', 'vv'); },
  };
  function throwChars(f, joint, str) {
    const p = f.pup.J[joint], dir = f.facing, col = rgbOf(f);
    for (let i = 0; i < str.length; i++) FX.add({ type: 'glyph', ch: str[i], x: p.x + dir * (8 + i * 10), y: p.y, vx: dir * U.rand(300, 420), vy: str[0] === '^' ? -U.rand(200, 320) : str[0] === 'v' ? U.rand(160, 260) : U.rand(-30, 30), drag: 6, life: 0.26, size: 16, color: col, add: false });
  }

  // ---------------- CPU: plays like a terminal ----------------
  function think(ai, f, o, c) {
    // root: get in close while it lasts
    if (gs(f).sudo > 0 && c.dist > 200 && ai.ok(2) && Math.random() < 0.25) { ai.press('ab', 2); return true; }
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
      // root
      if (G.sudo > 0 && m && m.phase === 'fight') {
        G.sudo -= dt;
        if (G.sudo <= 0) { G.sudo = 0; type(f, '$ exit'); Au().play('tick', 0.5); }
      }
      if (f.state === 'ko') G.sudo = 0;
      fx.root = G.sudo > 0 ? 1 : 0;
      f.dmgMult = KIT * (G.sudo > 0 ? 1.15 : 1);
      if (!f._glyphEmp) {
        // root's privilege: whatever they throw goes straight through a guard
        f._glyphEmp = true;
        const base = f.empower;
        f.empower = function (o) { o = base.call(this, o); if (this.gl && this.gl.sudo > 0) o.unblockable = true; return o; };
      }
      if (fx.root && Math.random() < dt * 8) { const J = f.pup.J; FX.add({ type: 'glyph', ch: U.pick(['#', '$', '!', '1', '0']), x: J.hip.x + U.rand(-26, 26), y: J.hip.y + U.rand(-50, 20), vy: -U.rand(50, 110), life: 0.6, size: 12, color: AMBER_RGB, add: false }); }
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
