/* Stick Legends — THE DOODLE KIT: everything the menus are drawn with.
   The whole front end is a stickman animation somebody is still in the middle of drawing: white stage, black ink,
   blood red. The lettering is made out of stick limbs (an I is a stickman), lines wobble from drawing to drawing,
   little ink stickmen brawl along the top of every page, one of them is your cursor, and a timeline with a red
   playhead runs along the bottom. Loaded after ui.js; scenes.js draws with it. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, UI = SL.UI, P = SL.P, PO = SL.POSES, TAU = Math.PI * 2;
  const INK = '#141416', RED = '#e3131c', PAPER = '#ffffff';
  UI.HAND = '"Caveat Brush", Bangers, Impact, sans-serif';
  UI.PIXEL = 'Silkscreen, "Courier New", monospace';
  const D = (SL.Doodle = { INK, RED });

  const now = () => performance.now() / 1000;
  /** which drawing we're on: hand-drawn lines are redrawn a few times a second */
  const boil = () => Math.floor(now() * 7) % 4;
  const rnd = (a, b) => { const v = Math.sin(a * 127.1 + (b || 0) * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
  D.rnd = rnd; D.boil = boil;

  // =====================================================================
  // THE LETTERING: every letter is a few stick limbs (x to the right, y from 0 at the top to 6 at the feet)
  // =====================================================================
  const G = {
    A: '0,6 1.9,0 3.8,6|.8,4 3,4', B: '0,3 2.4,3 3.1,1.5 2.3,0 0,0 0,6 2.6,6 3.5,4.5 2.4,3', C: '3.4,1 2.1,0 .7,.8 0,3 .7,5.2 2.1,6 3.4,5', D: '0,0 0,6 1.8,6 3.5,4.3 3.5,1.7 1.8,0 0,0',
    E: '3.1,0 0,0 0,6 3.2,6|0,3 2.5,3', F: '3.1,0 0,0 0,6|0,3 2.5,3', G: '3.4,1 2.1,0 .7,.8 0,3 .7,5.2 2.1,6 3.5,5 3.5,3.3 2.1,3.3', H: '0,0 0,6|3.5,0 3.5,6|0,3 3.5,3',
    I: '.7,2 .7,6', J: '3,0 3,4.6 1.9,6 .5,5.5 0,4.3', K: '0,0 0,6|3.3,0 0,3.6|1.2,2.6 3.6,6', L: '0,0 0,6 3.1,6', M: '0,6 .2,0 2.3,3.7 4.4,0 4.6,6', N: '0,6 0,0 3.5,6 3.5,0',
    O: '1.9,0 .5,.9 0,3 .5,5.1 1.9,6 3.3,5.1 3.8,3 3.3,.9 1.9,0', P: '0,6 0,0 2.4,0 3.4,1.6 2.4,3.3 0,3.3', Q: '1.9,0 .5,.9 0,3 .5,5.1 1.9,6 3.3,5.1 3.8,3 3.3,.9 1.9,0|2.4,4.2 4,6.3', R: '0,6 0,0 2.4,0 3.4,1.6 2.4,3.2 0,3.2|1.6,3.2 3.6,6',
    S: '3.3,.9 1.9,0 .5,.6 .3,2 1.7,2.9 3.1,3.8 3.2,5.2 1.9,6 0,5.2', T: '0,0 3.8,0|1.9,0 1.9,6', U: '0,0 0,4.5 1.1,6 2.5,6 3.6,4.5 3.6,0', V: '0,0 1.9,6 3.8,0', W: '0,0 1.1,6 2.6,2.2 4.1,6 5.2,0', X: '0,0 3.6,6|3.6,0 0,6', Y: '0,0 1.9,3 3.8,0|1.9,3 1.9,6', Z: '0,0 3.4,0 0,6 3.6,6',
    0: '1.7,0 .4,.9 0,3 .4,5.1 1.7,6 3,5.1 3.4,3 3,.9 1.7,0', 1: '0,1.2 1.4,0 1.4,6', 2: '0,1.2 1.3,0 2.8,.5 3,2 0,6 3.3,6', 3: '0,.5 1.8,0 3,1.2 2.5,2.6 1.2,2.9 2.9,3.6 3.1,5 1.8,6 0,5.4', 4: '2.4,6 2.4,0 0,4.2 3.4,4.2', 5: '3,0 .4,0 .1,2.7 2,2.4 3.2,3.8 2.6,5.5 1.2,6 0,5.3', 6: '2.9,.2 1,1.4 0,4 .8,5.7 2.2,6 3.3,4.7 2.7,3.2 1.3,3 .2,4', 7: '0,0 3.3,0 1.2,6', 8: '1.6,2.8 .4,1.5 1.6,0 2.9,1.5 1.6,2.8 0,4.5 1.6,6 3.3,4.5 1.6,2.8', 9: '3.2,2.5 1.9,3.3 .3,2.6 .2,1 1.5,0 2.9,.6 3.2,2.5 2.6,4.8 1,6',
    '!': '.3,0 .3,3.8|.3,6 .3,6', '?': '0,1.1 1.2,0 2.8,.7 2.7,2 1.4,3 1.4,4|1.4,6 1.4,6', '.': '.2,6 .2,6', ',': '.4,5.7 0,6.9', "'": '.3,0 .1,1.5', '-': '0,3.2 1.9,3.2', '+': '0,3.2 2.6,3.2|1.3,1.9 1.3,4.5', ':': '.2,2 .2,2|.2,5.4 .2,5.4', '/': '2.2,0 0,6', '&': '3.6,6 .6,1.6 1.3,0 2.4,1.1 0,4.2 1,6 2.4,6 3.6,3.8', '×': '0,2 2.4,4.6|2.4,2 0,4.6', '·': '.2,3.2 .2,3.2', '(': '1,-.3 0,1.6 0,4.4 1,6.3', ')': '0,-.3 1,1.6 1,4.4 0,6.3', '"': '0,0 0,1.4|1,0 1,1.4', '…': '0,6 0,6|1.3,6 1.3,6|2.6,6 2.6,6',
    '[': '1.3,-.5 0,-.5 0,6.5 1.3,6.5', ']': '0,-.5 1.3,-.5 1.3,6.5 0,6.5', '†': '1.6,-.2 1.6,6.4|0,1.9 3.2,1.9', '=': '0,2.3 2.4,2.3|0,4.2 2.4,4.2', '>': '0,1.2 2.3,3 0,4.8',
  };
  const GL = {}; for (const c in G) { const S = G[c].split('|').map((s) => s.split(' ').map((q) => q.split(',').map(Number))); GL[c] = { S, w: Math.max(...S.flat().map((q) => q[0])) }; }
  GL.I.head = [0.7, 0.65]; GL.I.w = 1.4; GL['’'] = GL["'"]; GL['“'] = GL['”'] = GL['"']; GL['—'] = GL['–'] = GL['-'];
  const UX = 0.085, UY = 0.118, GAP = 1.95;
  const spells = (s) => { for (const c of s) if (c !== ' ' && !GL[c]) return false; return true; };
  /** how wide the lettering comes out (o.wide stretches it) */
  D.width = function (str, size, wide) { let w = 0; for (const c of String(str).toUpperCase()) w += (c === ' ' ? 1.7 : (GL[c] || GL.O).w) + GAP; return (w - GAP) * UX * size * (wide || 1); };
  const memo = new Map();
  function letters(str, size, wide, k) {
    const key = str + '|' + size.toFixed(1) + '|' + (wide || 1) + '|' + k; let R = memo.get(key); if (R) return R;
    if (memo.size > 700) memo.clear();
    const path = new Path2D(), ux = UX * size * (wide || 1), uy = UY * size, j = Math.min(0.13, 0.05 + 2.4 / size); let x = 0, n = 0;
    for (const c of str) {
      if (c === ' ') { x += (1.7 + GAP); n++; continue; }
      const g = GL[c], dy = rnd(n, 3) * 0.16, rot = rnd(n, 9) * 0.035, cx = x + g.w / 2;
      const at = (q, i) => { const px = x + q[0] - cx, py = q[1] - 6 + dy; return [(cx + px - py * rot * 1.4) * ux - py * uy * 0.09 + rnd(n * 13 + i, k) * j * ux * 1.6, (py + px * rot) * uy + rnd(n * 7 + i, k + 5) * j * uy * 1.6]; };
      let i = 0; for (const s of g.S) s.forEach((q, m) => { const [a, b] = at(q, ++i); m ? path.lineTo(a + (m === 1 && s.length === 2 && s[0][0] === s[1][0] && s[0][1] === s[1][1] ? 0.01 : 0), b) : path.moveTo(a, b); });
      if (g.head) { const [a, b] = at(g.head, 40), r = 0.32 * uy; path.moveTo(a + r, b); path.arc(a, b, r, 0, TAU); }
      x += g.w + GAP; n++;
    }
    R = { path, w: (x - GAP) * ux }; memo.set(key, R); return R;
  }
  /** the page lettering. Same arguments as UI.title, so anything can swap one for the other (y is where the feet go) */
  D.title = function (ctx, str, x, y, size, o) {
    o = o || {}; const s = String(str).toUpperCase(); let fill = o.color || (o.grad ? o.grad[o.grad.length - 1][1] : INK); if (fill === SL.INK) fill = INK;
    ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
    if (size < 25 || !spells(s)) {
      ctx.font = Math.round(size * 1.04) + 'px ' + UI.HAND; ctx.textAlign = o.align || 'center';
      if (o.outer !== false) { ctx.lineWidth = size * (fill === INK ? 0.14 : 0.26); ctx.strokeStyle = PAPER; ctx.strokeText(str, x, y); }
      if (fill !== INK && !/^#f[f0-9a-f]*$/i.test(fill)) { ctx.lineWidth = size * 0.13; ctx.strokeStyle = INK; ctx.strokeText(str, x, y); }
      ctx.fillStyle = fill; ctx.fillText(str, x, y); ctx.restore(); return;
    }
    const L = letters(s, size, o.wide, o.still ? 0 : boil()), lw = size * (o.weight || 0.118), al = o.align || 'center';
    ctx.translate(x - (al === 'center' ? L.w / 2 : al === 'right' ? L.w : 0), y - lw * 0.42);
    if (o.outer !== false) { ctx.strokeStyle = PAPER; ctx.lineWidth = lw + size * (fill === INK ? 0.12 : size < 60 ? 0.17 : 0.21); ctx.stroke(L.path); }
    if (fill !== INK && o.outer !== false) { ctx.strokeStyle = INK; ctx.lineWidth = lw + size * (size < 60 ? 0.065 : 0.1); ctx.stroke(L.path); }
    ctx.strokeStyle = fill; ctx.lineWidth = lw; ctx.stroke(L.path); ctx.restore();
  };

  // =====================================================================
  // PANELS: ruled by hand, so the corners overshoot and the lines never sit quite still
  // =====================================================================
  /** same arguments as UI.slant */
  D.panel = function (ctx, x, y, w, h, sk, fill, stroke, lw) {
    const small = h < 40, k = boil(), sd = Math.round(x * 0.37 + y * 1.3 + w), a = small ? 0.8 : 1.5, q = Math.min(4, (sk || 0) * 0.3);
    const j = (i) => rnd(sd + i, 1) * a + rnd(sd + i, k + 2) * 0.55;
    const C = [[x + q + j(1), y + j(2)], [x + w + j(3), y + j(4)], [x + w - q + j(5), y + h + j(6)], [x + j(7), y + h + j(8)]];
    ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
    if (fill) { ctx.beginPath(); C.forEach((c, i) => (i ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke; ctx.lineWidth = (lw || 2) * 1.05; const ov = small ? 1.5 : h < 100 ? 2.4 : 4; ctx.beginPath();
      for (let i = 0; i < 4; i++) { const A = C[i], B = C[(i + 1) % 4], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, m = j(20 + i) * 0.9; ctx.moveTo(A[0] - ux * ov, A[1] - uy * ov); ctx.quadraticCurveTo((A[0] + B[0]) / 2 - uy * m, (A[1] + B[1]) / 2 + ux * m, B[0] + ux * ov * 0.6, B[1] + uy * ov * 0.6); }
      ctx.stroke();
    }
    ctx.restore();
  };
  /** one swipe of a loaded brush, running dry at the right-hand end */
  D.slab = function (ctx, x, y, w, h, col, grow) {
    const k = boil(), n = 7, g = grow === undefined ? 1 : U.clamp(grow, 0, 1); if (g <= 0) return;
    ctx.save(); ctx.fillStyle = col || INK; ctx.beginPath(); ctx.moveTo(x - 6 + rnd(1, k), y + 3);
    ctx.quadraticCurveTo(x + w * g * 0.5, y - 3 + rnd(2, k), x + w * g - 8, y + 1);
    for (let i = 0; i < n; i++) { const y0 = y + (h * i) / n, out = rnd(i * 3 + Math.round(y * 0.1), 4) * 14 + rnd(i, k) * 2; ctx.lineTo(x + w * g + out, y0 + 1); ctx.lineTo(x + w * g + out - 4, y0 + h / n - 1.6); ctx.lineTo(x + w * g - 12 + rnd(i, 7) * 6, y0 + h / n); }
    ctx.quadraticCurveTo(x + w * g * 0.5, y + h + 3 + rnd(3, k), x - 3, y + h - 1); ctx.lineTo(x - 9 + rnd(4, k), y + h * 0.55); ctx.closePath(); ctx.fill(); ctx.restore();
  };
  /** a straight-ish line, ruled by hand */
  D.rule = function (ctx, x0, y0, x1, y1, lw, col) {
    const k = boil(), n = Math.max(2, Math.round(Math.abs(x1 - x0) / 150)); ctx.save(); ctx.strokeStyle = col || INK; ctx.lineWidth = lw || 4; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0);
    for (let i = 1; i <= n; i++) { const u = i / n; ctx.lineTo(U.lerp(x0, x1, u), U.lerp(y0, y1, u) + (i < n ? rnd(i + y0, 2) * 1.1 + rnd(i, k) * 0.6 : 0)); } ctx.stroke(); ctx.restore();
  };

  // =====================================================================
  // INK PEOPLE
  // =====================================================================
  const inkDef = (col) => ({ style: { color: col, colorBack: col, glowRGB: '0,0,0', width: 7.4 }, poses: {} });
  const MOVES = [
    { a: P(0.05, 0, 0.85, 1.9, 0.5, 1.8, 0.4, -0.4, -0.35, -0.2), b: P(0.3, 0.05, 1.62, 0.05, 0.6, 1.7, 0.55, -0.35, -0.5, -0.1), hit: 0.13, dur: 0.3, reach: 78 },
    { a: P(-0.1, -0.05, 0.6, 1.6, -0.6, 1.4, 0.4, -0.4, -0.4, -0.2), b: P(0.4, 0.1, 0.3, 1.4, 1.6, 0.05, 0.6, -0.4, -0.55, -0.1), hit: 0.13, dur: 0.32, reach: 80 },
    { a: P(-0.3, -0.15, 1.4, 1.2, 0.6, 1.3, 1.7, -2.2, -0.2, -0.2), b: P(-0.5, -0.2, 1.8, 0.6, 1.0, 0.6, 1.75, -0.05, -0.15, -0.15), hit: 0.2, dur: 0.46, reach: 92, big: true },
    { a: P(0.6, 0.2, 0.2, 0.5, -0.4, 1.1, 0.95, -1.3, -0.5, -0.6), b: P(-0.2, -0.3, 2.9, 0.1, -0.5, 0.6, 0.45, -0.3, -0.5, -0.15), hit: 0.2, dur: 0.48, reach: 74, big: true, up: true },
  ];
  const KICK = P(-0.35, -0.1, 1.9, 0.5, -1.0, 0.8, 1.55, -0.02, 0.9, -2.2), LEAN = P(0.02, -0.05, 0.5, 2.2, 0.35, 2.25, 0.14, -0.05, -0.3, 0.25), HOLD = P(0.02, -0.15, 2.75, 0.45, -2.75, -0.45, 0.32, -0.3, -0.32, -0.1), HOLD2 = P(-0.02, -0.1, 2.6, 0.7, -2.6, -0.7, 0.42, -0.5, -0.42, -0.2), CHEER = P(-0.1, -0.2, 2.9, 0.2, 2.6, 0.3, 0.3, -0.25, -0.3, -0.2);
  const TMP = new Array(SL.NP).fill(0);
  /** old animations ran at a dozen drawings a second, and so do these people */
  const STEP = 1 / 15;

  /**
   * a fight that never ends. o: { x0, x1, y (the ground), s (size), n: how many a side, cols: [one side, the other],
   * hero: a real fighter taking all of them on }
   */
  class Brawl {
    constructor(o) { this.o = o; this.men = []; this.drops = []; this.stains = []; this.pops = []; this.acc = 0; this.kos = 0; this.t = 0; for (let i = 0; i < (o.hero ? o.n : o.n * 2); i++) this.add(o.hero ? 1 : i % 2, true); if (o.hero) this.star(o.hero); }
    add(team, first) {
      const o = this.o, side = team ? 1 : -1, d = inkDef((o.cols || [INK, RED])[team] || INK), s = o.s * U.rand(0.92, 1.08), q = { p: new SL.Puppet(d, s), s, team, col: d.style.color, y: o.y, vx: 0, vy: 0, st: 'run', t: 0, cd: U.rand(0.1, 0.8), ph: Math.random() * 6, slot: U.rand(0, o.hero ? 150 : 40), sp: U.rand(190, 270), arm: Math.random() < (o.arms || 0) ? (Math.random() < 0.5 ? 'bat' : 'blade') : null };
      const l = o.hero ? Math.random() < (o.left === undefined ? 0.5 : o.left) : side < 0; q.x = first && !o.hero ? U.rand(o.x0 + 20, o.x1 - 20) : l ? o.x0 - 40 : o.x1 + U.rand(30, o.hero ? 110 : 260); q.f = l ? 1 : -1; this.men.push(q); return q;
    }
    /** a real fighter drops in (the one before them leaps out) */
    star(def) {
      const o = this.o; if (this.hero) { this.hero.st = 'leave'; this.hero.t = 0; this.hero.vy = -1500; } const p = new SL.Puppet(def, o.hs || o.s * 1.5); p.glow = 0.3;
      this.hero = { p, def, s: o.hs || o.s * 1.5, team: 0, hero: true, x: (o.x0 + o.x1) / 2, y: o.y - 620, vx: 0, vy: 300, st: 'drop', t: 0, f: -1, cd: 0, ph: 0, sp: 420, ci: 0 }; this.men.push(this.hero);
    }
    foes(q) { return this.men.filter((m) => m.team !== q.team && m.st !== 'dead' && m.st !== 'leave' && m.st !== 'drop'); }
    /** ink (or blood) everywhere */
    splash(x, y, n, dir, col) { for (let i = 0; i < n; i++) this.drops.push({ x, y, vx: dir * U.rand(40, 420) + U.rand(-120, 120), vy: U.rand(-420, 60), r: U.rand(1.6, 5.2) * Math.sqrt(this.o.s), col: col || RED }); if (this.drops.length > 160) this.drops.splice(0, this.drops.length - 160); }
    hit(q, m, mv) {
      const dir = q.f, big = mv.big, S = this.o.s; m.f = -dir; m.t = 0; this.pops.push({ x: m.x - dir * 8 * S, y: m.y - 66 * m.s, t: 0, big, r: rnd(this.t, 1) });
      if (m.hero) { m.st = 'hurt'; m.vx = dir * 90; this.splash(m.x, m.y - 60 * m.s, 3, dir); return; }
      if (big || (q.hero && Math.random() < 0.4)) { m.st = 'fly'; m.spin = 0; m.vx = dir * U.rand(300, 560) * (0.6 + 0.5 * S); m.vy = (mv.up ? -820 : -480) * (0.55 + 0.45 * S); m.hurtN = (m.hurtN || 0) + (q.hero ? 2 : 1); this.splash(m.x, m.y - 60 * m.s, q.hero ? 14 : 7, dir); } else { m.st = 'hurt'; m.vx = dir * 120; this.splash(m.x, m.y - 66 * m.s, 3, dir); }
    }
    /** somebody poked one of them with the mouse */
    poke(x, y) { for (const m of this.men) if (!m.hero && m.st !== 'dead' && Math.abs(m.x - x) < 34 * m.s && y < m.y + 10 && y > m.y - 125 * m.s) { this.hit({ f: x < m.x ? 1 : -1, hero: true }, m, { big: true, up: true }); return true; } return false; }
    one(q, dt) {
      const o = this.o, p = q.p; q.t += dt; q.cd -= dt; let pose = PO.idle, k = 30, ground = true;
      if (q.st === 'leave') { q.y += q.vy * dt; pose = PO.jump; ground = false; if (q.t > 0.8) q.gone = true; } else if (q.st === 'drop') {
        q.vy += 4200 * dt; q.y += q.vy * dt; pose = PO.fall; ground = false;
        if (q.y >= o.y) { q.y = o.y; q.st = 'land'; q.t = 0; this.pops.push({ x: q.x, y: q.y - 10, t: 0, big: true, r: 0 }); for (const m of this.men) if (!m.hero && Math.abs(m.x - q.x) < 190) this.hit({ f: U.sign(m.x - q.x) || 1, hero: true }, m, { big: true, up: true }); if (o.onLand) o.onLand(); }
      } else if (q.st === 'land') { pose = PO.land; if (q.t > 0.3) { q.st = 'run'; q.t = 0; } } else if (q.st === 'fly') {
        q.vy += 2300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.spin += dt * 9 * (q.vx > 0 ? 1 : -1) * -q.f; SL.copyPose(TMP, PO.launched); TMP[10] = q.spin; pose = TMP; ground = false; k = 60;
        if (q.y >= o.y) { q.y = o.y; q.st = 'down'; q.t = 0; this.splash(q.x, q.y - 6, 4, 0); }
      } else if (q.st === 'down') {
        pose = PO.down; q.vx = U.damp(q.vx, 0, 7, dt); q.x += q.vx * dt; if (q.t > 0.55) { if ((q.hurtN || 0) >= 2 || Math.random() < 0.35) { q.st = 'dead'; q.t = 0; this.kos++; } else { q.st = 'up'; q.t = 0; } }
      } else if (q.st === 'dead') { pose = PO.down; if (q.t > 1.6) q.gone = true; } else if (q.st === 'up') { pose = PO.getup; if (q.t > 0.25) { q.st = 'run'; q.t = 0; q.cd = 0.3; } } else if (q.st === 'hurt') { pose = q.t < 0.12 ? PO.hurt : PO.hurt2; q.x += q.vx * dt; if (q.t > 0.26) { q.st = 'run'; q.t = 0; } } else if (q.st === 'guard') { pose = PO.block; if (q.t > 0.35) { q.st = 'run'; q.t = 0; } } else if (q.st === 'win') { pose = q.hero ? (q.def.K && q.def.K.victory) || CHEER : CHEER; if (q.t > 1.1) { q.st = 'run'; q.t = 0; } } else if (q.st === 'atk') {
        const mv = q.mv; if (mv.keys) { SL.samplePose(mv.keys, Math.min(q.t, mv.dur), TMP); pose = TMP; k = 90; } else { pose = q.t < mv.hit ? mv.a : mv.b; k = 60; } if (q.t < mv.dur * 0.6) q.x += q.f * (mv.lunge || 90) * dt * o.s;
        if (!mv.done && q.t >= mv.hit) {
          mv.done = true; const R = mv.reach * q.s;
          for (const m of this.foes(q)) { const dx = (m.x - q.x) * q.f; if (dx < -14 * q.s || dx > R || Math.abs(m.y - q.y) > 110 * q.s || m.st === 'down' || (m.st === 'fly' && !q.hero)) continue; if (m.st === 'atk' && q.hero ? false : Math.random() < (m.hero ? 0.62 : q.hero ? 0.06 : 0.26) && (m.st === 'run' || m.st === 'guard')) { m.st = 'guard'; m.t = 0; m.f = -q.f; this.pops.push({ x: (m.x + q.x) / 2, y: m.y - 66 * m.s, t: 0, r: 0, dull: true }); } else this.hit(q, m, mv); if (!q.hero) break; }
        }
        if (q.t >= mv.dur) { q.st = 'run'; q.t = 0; q.cd = q.hero ? 0 : U.rand(0.25, 1.1); }
      } else {
        // find somebody, get to them, hit them
        let best = null, bd = 1e9; for (const m of this.foes(q)) { if (m.st === 'down') continue; const dd = Math.abs(m.x - q.x) + (m.st === 'fly' ? 160 : 0); if (dd < bd) { bd = dd; best = m; } }
        if (!best) { if (q.hero || Math.random() < 0.03) { q.st = 'win'; q.t = 0; } } else {
          q.f = U.sign(best.x - q.x) || q.f; const want = (q.hero ? 74 : 62) * q.s;
          if (bd > want) { const back = !q.hero && q.cd > 0.2 && bd < want + 40 + q.slot; if (!back) { q.x += q.f * Math.min(q.sp * (0.55 + 0.45 * o.s) * dt, bd - want * 0.8); q.ph += dt * 15; SL.runPose(TMP, q.ph, 1); pose = TMP; k = 60; } } else if (q.cd <= 0) { q.st = 'atk'; q.t = 0; q.mv = q.hero ? this.heroMove(q) : Object.assign({}, U.pick(MOVES)); if (q.arm) q.mv.reach += 22; }
        }
      }
      if (!q.hero && q.x > o.x1) q.x -= 130 * dt; else if (!q.hero && q.x < o.x0) q.x += 130 * dt; // (keep it where people can see it)
      if (!q.hero && q.st === 'run') for (const m of this.men) if (m !== q && m.team === q.team && m.st === 'run' && Math.abs(m.x - q.x) < 34 * q.s) q.x += (q.x > m.x || (q.x === m.x && q.ph > m.ph) ? 1 : -1) * 60 * dt;
      if (q.hero) q.x = U.clamp(q.x, o.x0 + 150, o.x1 - 130); // the star stays centre stage
      q.x = U.clamp(q.x, o.x0 - 60, o.x1 + 280); p.set(pose, k); p.place(q.x, q.y, q.f, ground); p.update(dt);
    }
    /** a hero fights with their own string, one blow after another */
    heroMove(q) {
      const C = q.def.combo || [], c = C[q.ci++ % Math.max(1, C.length)]; if (!c || !c.keys || !c.keys.every((r) => r[1] && r[1].length)) return Object.assign({}, U.pick(MOVES));
      const h = c.hits && c.hits[0], last = q.ci % C.length === 0; return { keys: c.keys, dur: Math.min(0.75, c.cancel ? c.cancel + 0.08 : c.dur), hit: Math.max(0.05, (h && h.t) || c.dur * 0.4), reach: U.clamp(((h && (h.ox || 60) + (h.hw || 40)) || 100), 96, 190), big: last || !!(h && h.launch), up: !!(h && h.launch), lunge: 160 };
    }
    update(dt) {
      this.acc += Math.min(dt, 0.12); while (this.acc >= STEP) { this.acc -= STEP; this.tick(STEP); }
      for (const p of this.pops) p.t += dt; this.pops = this.pops.filter((p) => p.t < 0.2);
    }
    tick(dt) {
      const o = this.o; this.t += dt; for (const q of this.men.slice()) this.one(q, dt); this.men = this.men.filter((q) => !q.gone);
      for (const team of o.hero || this.hero ? [1] : [0, 1]) { const n = this.men.filter((q) => q.team === team && !q.hero && q.st !== 'dead').length; if (n < o.n && Math.random() < (this.hero ? 0.34 : 0.12)) this.add(team); }
      for (const d of this.drops) { d.vy += 1500 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.y >= o.y) { d.dead = true; this.stains.push({ x: d.x, r: d.r * U.rand(1.2, 2.6), t: 0, col: d.col }); } } this.drops = this.drops.filter((d) => !d.dead);
      for (const s of this.stains) s.t += dt; this.stains = this.stains.filter((s) => s.t < 9).slice(-90);
    }
    draw(ctx) {
      const o = this.o, S = o.s; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
      if (o.clip) { ctx.beginPath(); ctx.rect(o.x0 - 4, o.y - 600, o.x1 - o.x0 + 8, 640); ctx.clip(); }
      for (const s of this.stains) { ctx.globalAlpha = Math.min(1, (9 - s.t) / 3); ctx.fillStyle = s.col; ctx.beginPath(); ctx.ellipse(s.x, o.y + 1, s.r * 1.7, Math.max(1.2, s.r * 0.42), 0, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
      const list = this.men.slice().sort((a, b) => (a.hero ? 1 : 0) - (b.hero ? 1 : 0));
      for (const q of list) {
        const a = q.st === 'dead' ? U.clamp(1.6 - q.t, 0, 1) : 1, J = q.p.J; if (q.hero) { q.p.draw(ctx); continue; }
        SL.drawSil(ctx, J, PAPER, 11.5, a, false); SL.drawSil(ctx, J, q.col, 7.4, a, false);
        if (q.arm && q.st !== 'dead') { const dx = J.hF.x - J.eF.x, dy = J.hF.y - J.eF.y, l = Math.hypot(dx, dy) || 1, ca = Math.cos(-0.9 * J.facing), sa = Math.sin(-0.9 * J.facing), ux = (dx * ca - dy * sa) / l, uy = (dx * sa + dy * ca) / l, L = 48 * q.s; ctx.beginPath(); ctx.moveTo(J.hF.x - ux * 9 * q.s, J.hF.y - uy * 9 * q.s); ctx.lineTo(J.hF.x + ux * L, J.hF.y + uy * L); ctx.strokeStyle = INK; ctx.lineWidth = (q.arm === 'bat' ? 8.5 : 6) * q.s; ctx.stroke(); if (q.arm === 'blade') { ctx.beginPath(); ctx.moveTo(J.hF.x + ux * 7 * q.s, J.hF.y + uy * 7 * q.s); ctx.lineTo(J.hF.x + ux * L, J.hF.y + uy * L); ctx.strokeStyle = '#e9e9ee'; ctx.lineWidth = 2.6 * q.s; ctx.stroke(); } }
      }
      for (const d of this.drops) { ctx.strokeStyle = d.col; ctx.lineWidth = d.r * 1.5; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.vx * 0.022, d.y - d.vy * 0.022); ctx.stroke(); }
      // the impact: a scribbled burst, two drawings long
      for (const p of this.pops) { const f = p.t < 0.09 ? 0 : 1, n = p.big ? 11 : 7, r0 = (f ? 24 : 10) * S, r1 = (p.big ? 62 : 36) * S * (f ? 1.15 : 1); ctx.strokeStyle = p.dull ? '#9a9aa2' : f ? RED : INK; ctx.lineWidth = (p.big ? 4.5 : 3) * Math.sqrt(S); ctx.beginPath(); for (let i = 0; i < n; i++) { const a = p.r * 3 + (i / n) * TAU, z = 0.75 + 0.35 * rnd(i, p.r * 50 + f); ctx.moveTo(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0); ctx.lineTo(p.x + Math.cos(a) * r1 * z, p.y + Math.sin(a) * r1 * z); } ctx.stroke(); }
      ctx.restore();
    }
  }
  D.Brawl = Brawl;

  // =====================================================================
  // YOUR CURSOR: a stickman in a red headband who runs (well, jumps) to whatever you're on
  // =====================================================================
  const guy = { p: null, x: 0, y: 0, u: 1, last: -9, act: 0 };
  function tails(ctx, J, s, t) { const b = -J.facing, hx = J.head.x, hy = J.head.y; ctx.strokeStyle = RED; ctx.lineCap = 'round'; ctx.lineWidth = 4.6 * s; ctx.beginPath(); ctx.moveTo(hx - 12 * s, hy - 3 * s); ctx.lineTo(hx + 12 * s, hy - 3 * s); ctx.stroke(); ctx.lineWidth = 3.4 * s; for (const k of [0, 1]) { const w = Math.sin(t * 9 + k) * 4 * s; ctx.beginPath(); ctx.moveTo(hx + b * 11 * s, hy - 3 * s); ctx.quadraticCurveTo(hx + b * 20 * s, hy - (4 - k * 5) * s + w, hx + b * (28 - k * 5) * s, hy + (k * 7 - 1) * s - w); ctx.stroke(); } }
  /** put the cursor man at (x, y), feet first. He gets there on his own. o: { s, f, on: 'dark' ground needs a white edge } */
  D.cursor = function (ctx, x, y, o) {
    o = o || {}; const g = guy, T = now(), s = o.s || 0.46, dt = U.clamp(T - g.last, 0, 0.05); if (!g.p) { g.p = new SL.Puppet(inkDef(INK), s); g.x = x; }
    if (T - g.last > 0.4) { g.fx = x; g.fy = y - 260; g.x = x; g.y = y - 260; g.tx = x; g.ty = y; g.u = 0; g.p.resetRoot = true; }
    g.last = T; g.p.scale = s; if (Math.abs(g.tx - x) > 2 || Math.abs(g.ty - y) > 2) { const near = Math.hypot(x - g.tx, y - g.ty) < 14; if (near && g.u >= 1) { g.x = x; g.y = y; } else { g.fx = g.x; g.fy = g.y; g.u = 0; } g.tx = x; g.ty = y; }
    let pose = LEAN, k = 20, f = o.f || -1, ground = true;
    if (g.act > 0) { g.act -= dt; pose = KICK; k = 70; ground = false; } else if (g.u < 1) { g.u = Math.min(1, g.u + dt / 0.2); const u = U.ease.inOut(g.u), d = Math.hypot(g.tx - g.fx, g.ty - g.fy); g.x = U.lerp(g.fx, g.tx, u); g.y = U.lerp(g.fy, g.ty, u) - Math.sin(Math.min(1, u) * Math.PI) * Math.min(46, 14 + d * 0.12); if (Math.abs(g.tx - g.fx) > 30) f = U.sign(g.tx - g.fx); pose = g.u < 0.75 ? PO.jump : PO.land; ground = g.u > 0.95; k = 40; g.idle = 0; } else { g.idle = (g.idle || 0) + dt; pose = g.idle < 0.12 ? PO.land : g.idle % 7 > 5.6 ? (Math.floor(g.idle * 5) % 2 ? MOVES[0].b : MOVES[1].b) : LEAN; }
    g.p.set(pose, k); g.p.place(g.x, g.y, f, ground); g.p.update(dt);
    SL.drawSil(ctx, g.p.J, PAPER, 12.5, 1, false); SL.drawSil(ctx, g.p.J, INK, 7.6, 1, false); tails(ctx, g.p.J, s, T);
  };
  /** he holds up the card you're on: x is its middle, y its bottom edge */
  D.hold = function (ctx, x, y, s) {
    s = s || 0.5; const T = now(), g = guy, H = 118 * s, dt = U.clamp(T - g.last, 0, 0.05); if (!g.p) g.p = new SL.Puppet(inkDef(INK), s); if (T - g.last > 0.4) { g.x = x; g.y = y + H; }
    g.last = T; const run = Math.abs(x - g.x) > 6; g.p.scale = s; if (run) { const f = U.sign(x - g.x); g.x += f * Math.min(Math.abs(x - g.x), Math.max(900, Math.abs(x - g.x) * 9) * dt); g.ph = (g.ph || 0) + dt * 24; SL.runPose(TMP, g.ph, 1.1); g.f = f; g.p.set(TMP, 60); } else { g.x = x; g.p.set(Math.floor(T * 5) % 2 ? HOLD : HOLD2, 22); }
    g.y = y + H; g.tx = g.x; g.ty = g.y; g.u = 1; D.rule(ctx, x - 70 * s * 2, y + H + 2, x + 70 * s * 2, y + H + 2, 3.5); g.p.place(g.x, g.y, g.f || 1, true); g.p.update(dt); SL.drawSil(ctx, g.p.J, PAPER, 12.5, 1, false); SL.drawSil(ctx, g.p.J, INK, 7.6, 1, false); tails(ctx, g.p.J, s, T);
  };
  /** he kicks the thing you picked */
  D.kick = () => { guy.act = 0.22; };

  // =====================================================================
  // THE PAGE: ghosts of a flying kick on white, a heading with people fighting on it, the timeline
  // =====================================================================
  let ghosts = null, sheet = null;
  function makeGhosts() {
    const S = [[PO.dash, 90, 700], [PO.crouch, 330, 690], [PO.jump, 560, 560], [KICK, 800, 470], [KICK, 1010, 540], [PO.land, 1190, 700]];
    return S.map(([pose, x, y], i) => { const p = new SL.Puppet(inkDef(INK), 3.1); p.snap(pose); p.place(x, y, 1, i !== 2 && i !== 3 && i !== 4); p.solve(0); return SL.snapJ(p.J); });
  }
  D.page = function (ctx, t, o) {
    o = o || {}; if (!ghosts) { ghosts = makeGhosts(); sheet = document.createElement('canvas'); sheet.width = 1280; sheet.height = 720; const g = sheet.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, 1280, 720); for (const J of ghosts) SL.drawSil(g, J, '#f1f1f4', 7.4, 1, false); }
    // onion skins: every drawing of the move at once, and the one we're on in the page's colour
    const on = Math.floor(t * 5) % 13; ctx.drawImage(sheet, 0, 0, 1280, 720); if (on < ghosts.length) SL.drawSil(ctx, ghosts[on], o.c0 || RED, 7.4, 0.13, false); ctx.globalAlpha = 1;
  };
  let head = null, headT = 0;
  /** UI.portrait for pages with a whole roster on them: each face is redrawn a few times a second, a handful per frame */
  const faces = new Map(); let faceF = 0, faceN = 0;
  D.face = function (ctx, def, x, y, R) {
    const T = now(), z = Math.min(3, Math.max(1, Math.hypot(ctx.getTransform().a, ctx.getTransform().b))), S = Math.ceil((R + 3) * 2 * z), key = def.id + (def.skin || '') + (def.skinKey || '') + '|' + Math.round(R * 4) + '|' + S; let q = faces.get(key);
    if (T - faceF > 0.012) { faceF = T; faceN = 0; }
    if (!q) { if (faces.size > 260) faces.clear(); const c = document.createElement('canvas'); c.width = c.height = S; q = { c, g: c.getContext('2d'), at: -9 }; faces.set(key, q); }
    if (q.at < 0 || (T - q.at > 0.16 && faceN < 6)) { faceN++; q.at = T; q.g.setTransform(1, 0, 0, 1, 0, 0); q.g.clearRect(0, 0, S, S); q.g.setTransform(z, 0, 0, z, 0, 0); UI.portrait(q.g, def, S / z / 2, S / z / 2, R, T, false); }
    ctx.drawImage(q.c, x - S / z / 2, y - S / z / 2, S / z, S / z);
  };
  /** the heading: lettering on a floor, and a fight that carries on from page to page */
  D.header = function (ctx, title, sub, o) {
    o = o || {}; const T = now(); if (!head) { head = new Brawl({ x0: 700, x1: 1150, y: 88, s: 0.46, n: 2, cols: [INK, RED], arms: 0.35 }); for (let i = 0; i < 40; i++) head.tick(STEP); headT = T; }
    head.update(U.clamp(T - headT, 0, 0.1)); headT = T;
    const w = D.width(title, 58), a = Math.max(700, 40 + w + 90); head.o.x0 = a; if (!o.quiet) head.draw(ctx);
    D.title(ctx, title, 42, 80, 58, { align: 'left', outer: false }); D.rule(ctx, 0, 90, 1280, 90, 4.5); ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(18, 84); ctx.lineTo(10, 70); ctx.lineTo(26, 70); ctx.closePath(); ctx.fill();
    if (sub) { ctx.font = '700 15px ' + UI.FONT2; ctx.textAlign = 'left'; ctx.fillStyle = '#6d6d74'; ctx.fillText(sub, 42, 108); }
  };
  /** the strip along the bottom: frames, keyframes, and the playhead */
  D.timeline = function (ctx, t, label, y, h) {
    y = y || 703; h = h || 17; ctx.save(); ctx.fillStyle = INK; ctx.fillRect(0, y, 1280, h + 2); const fw = 10, len = 128, f = Math.floor(t * 12) % len;
    ctx.fillStyle = '#4a4a52'; for (let i = 0; i < len; i++) ctx.fillRect(i * fw, y, 1.5, i % 5 ? 4 : 8);
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < len; i++) if (rnd(i, 41) > 0.72) { ctx.beginPath(); ctx.arc(i * fw + 5, y + h - 5, 2.4, 0, TAU); ctx.fill(); }
    ctx.fillStyle = RED; ctx.fillRect(f * fw + 4, y - 3, 2, h + 5); ctx.fillRect(f * fw, y - 5, 10, 7);
    if (label) { ctx.font = '10px ' + UI.PIXEL; ctx.textAlign = 'right'; const s = label + '   F' + String(f + 1).padStart(3, '0') + '   12 FPS', w = ctx.measureText(s).width; ctx.fillStyle = INK; ctx.fillRect(1272 - w - 12, y + 1, w + 24, h); ctx.fillStyle = '#ffffff'; ctx.fillText(s, 1270, y + 13); }
    ctx.restore();
  };

  /** from one page to the next: a brush full of ink, pushed across by somebody running flat out */
  let runner = null;
  D.wipe = function (ctx, u, out) {
    const T = now(), W = 1480, x = -100 + W * (out ? u : 1 - u); ctx.save(); ctx.fillStyle = INK; ctx.beginPath(); const n = 15, e = [];
    for (let i = 0; i <= n; i++) e.push([x + rnd(i, 17) * 52, (i / n) * 740 - 10]);
    ctx.moveTo(out ? -20 : 1300, -10); for (let i = 0; i < n; i++) { ctx.lineTo(e[i][0], e[i][1]); ctx.lineTo(e[i][0], e[i + 1][1] - 3); } ctx.lineTo(out ? -20 : 1300, 730); ctx.closePath(); ctx.fill();
    if (u > 0.02 && u < 0.99) { if (!runner) runner = new SL.Puppet(inkDef(INK), 1.5); runner.scale = 1.5; SL.runPose(TMP, T * 26, 1.15); runner.set(TMP, 999); runner.place(x + (out ? 46 : -40), 560, 1, true); runner.update(1 / 60); SL.drawSil(ctx, runner.J, PAPER, 11, 1, false); SL.drawSil(ctx, runner.J, INK, 7.6, 1, false); tails(ctx, runner.J, 1.5, T); }
    ctx.restore();
  };

  // =====================================================================
  // MENUS (the title, pause, results, the bracket): UI.Menu, drawn by hand
  // =====================================================================
  const M = UI.Menu.prototype, up0 = M.update;
  M.update = function (dt) { const it = up0.call(this, dt); if (it) D.kick(); return it; };
  M.draw = function (ctx) {
    const n = this.items.length; this.sw = this.sw || []; let guyAt = null; const T = now(), st = U.clamp(T - (this.dt0 || 0), 0, 0.05); this.dt0 = T;
    for (let i = 0; i < n; i++) {
      const it = this.items[i], r = this.rect(i), sel = i === this.i, off = it.disabled; this.sw[i] = U.clamp((this.sw[i] || 0) + (sel ? st * 9 : -st * 13), 0, 1); const k = U.ease.out(this.sw[i]);
      if (!this.bare) D.panel(ctx, r.x, r.y, r.w, r.h, 8, off ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.96)', off ? '#b8b8be' : INK, 2.5);
      if (k > 0.02) { D.slab(ctx, r.x + 5, r.y + 5, r.w - (this.bare ? 14 : 4), r.h, this.accent && !this.bare && this.accent[0] !== '#ff7a2a' ? this.accent[0] : RED, k); D.slab(ctx, r.x, r.y, r.w - (this.bare ? 14 : 4), r.h, INK, k); }
      const left = this.bare, tx = left ? r.x + 20 : r.x + r.w / 2, sub = it.sub && (!this.bare || sel), col = off ? '#a6a6ac' : k > 0.5 ? '#ffffff' : INK; const tight = this.bare && r.h < 40; let s = this.bare && sub ? this.size * (tight ? 0.74 : 0.8) : this.size; while (s > 14 && D.width(it.label, s) > r.w - 44) s--;
      D.title(ctx, it.label, tx, r.y + r.h / 2 + s * 0.36 - (sub ? (tight ? 7.5 : this.bare ? 6 : 8) : 0), s, { color: col, outer: false, align: left ? 'left' : 'center' });
      if (sub) { ctx.font = '700 13px ' + UI.FONT2; ctx.textAlign = left ? 'left' : 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = k > 0.5 ? 'rgba(255,255,255,0.78)' : '#6d6d74'; ctx.fillText(it.sub, tx, r.y + r.h - (tight ? 4.5 : 6)); }
      if (sel) guyAt = this.horizontal || this.bare ? [r.x + r.w - 34, r.y + 2] : [r.x - 30, r.y + r.h];
    }
    if (guyAt) D.cursor(ctx, guyAt[0], guyAt[1], { f: this.horizontal || this.bare ? -1 : 1, s: this.bare ? 0.44 : 0.5 });
  };
  UI.hint = function (ctx, text, x, y, align) {
    ctx.font = '700 17px ' + UI.FONT2; ctx.textAlign = align || 'left'; const w = ctx.measureText(text).width, rx = align === 'right' ? x - w - 12 : align === 'center' ? x - w / 2 - 12 : x - 12;
    const I = SL.Input, r = { x: rx, y: y - 20, w: w + 24, h: 28 }, h = !I.touchMode && UI.inRect(I.mouse.x, I.mouse.y, r); D.panel(ctx, r.x, r.y, r.w, r.h, 4, h ? INK : 'rgba(255,255,255,0.94)', INK, 2); ctx.fillStyle = h ? '#ffffff' : INK; ctx.fillText(text, x, y); return r;
  };
})();
