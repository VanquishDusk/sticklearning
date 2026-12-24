/* Stick Legends — STORY MODE, part 2: lettering. Speech bubbles in everybody's own hand, and the narration along the bottom.

   Inside a line:  ~~struck out~~   ==put in instead==   ##red##   **big**   %%shaking%%   |  a pause */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, S = SL.Story, INK = SL.INK, TAU = Math.PI * 2, RED = S.RED;
  const Dd = SL.Doodle, rnd = Dd.rnd;

  // ---------------- letters ----------------
  const MARK = { '~~': 'cut', '==': 'fix', '##': 'red', '**': 'big', '%%': 'shake' };
  function parse(str) {
    const out = [], on = {}; let wait = 0;
    for (let i = 0; i < str.length; i++) {
      const m = MARK[str.substr(i, 2)]; if (m) { on[m] = !on[m]; i++; continue; }
      if (str[i] === '|') { wait += 0.32; continue; }
      out.push(Object.assign({ c: str[i], wait }, on)); wait = 0;
    }
    return out;
  }
  S.plain = (str) => parse(str).map((q) => q.c).join('');
  const memo = new Map();
  /** how far a letter moves the pen */
  function adv(ctx, font, c) { const k = font + c; let w = memo.get(k); if (w === undefined) { if (ctx.font !== font) ctx.font = font; w = ctx.measureText(c).width; memo.set(k, w); if (memo.size > 6000) memo.clear(); } return w; }
  const fontOf = (v, size, o) => ((o && o.act) || v.italic ? 'italic ' : '') + (v.weight ? v.weight + ' ' : '') + Math.round(size * 10) / 10 + 'px ' + (v.font || S.FONTS.F2);
  const MIXERS = ['flaris', 'kurtora', 'volt', 'grudu', 'glyph', 'superior', 'maren', 'tempo', 'fern', 'null', 'bit', 'shin', 'mano', 'solis'];

  /** lay a line out. v: the voice whose lettering it's in; W: how wide it may get */
  function layout(ctx, str, v, W, o) {
    o = o || {}; const Q = parse(v.upper && !o.act ? str.toUpperCase() : str), size = (o.size || v.size || 25) * (o.k || 1), base = fontOf(v, size, o), out = [], lines = [];
    let word = 0; const looks = {};
    for (const q of Q) {
      if (q.c === ' ') word++;
      let font = base, col = q.red ? (o.hot || v.hot || RED) : null, sz = size;
      if (v.mix && !o.act) { const id = looks[word] || (looks[word] = U.pick(MIXERS)), mv = S.voices[id]; sz = size * 1.02 * (mv.size / 26); font = fontOf(mv, sz); col = col || (mv.fill && lum(mv.col) < 0.42 ? mv.edge : mv.col); if (lum(col) < 0.36) col = U.mix(col, '#ffffff', 0.5); }
      if (q.fix && v.fix) { sz = size * 0.92; font = Math.round(sz * 10) / 10 + 'px ' + v.fix; col = col || '#7a1c2c'; }
      if (q.big) { sz *= 1.45; font = fontOf(v, sz, o); }
      q.font = font; q.col = col; q.w = adv(ctx, font, q.c) + (o.act ? 0 : v.spacing || 0); q.sz = sz;
    }
    // words, then lines
    let line = [], lw = 0, i = 0;
    while (i < Q.length) {
      let j = i, ww = 0; while (j < Q.length && Q[j].c !== ' ') { ww += Q[j].w; j++; }
      if (lw + ww > W && line.length) { lines.push(line); line = []; lw = 0; }
      for (; i < j; i++) { line.push(Q[i]); lw += Q[i].w; }
      if (i < Q.length) { if (line.length) { line.push(Q[i]); lw += Q[i].w; } else Q[i].skip = true; i++; }
    }
    if (line.length) lines.push(line);
    let y = 0, mw = 0, n = 0; const rows = [];
    for (const L of lines) {
      while (L.length && L[L.length - 1].c === ' ') { const g = L.pop(); g.skip = true; }
      const h = Math.max(size, ...L.map((q) => q.sz)) * 1.14; y += h; let x = 0;
      for (const q of L) { q.x = x; q.y = y - h * 0.24; q.line = rows.length; q.n = n++; x += q.w; out.push(q); }
      rows.push({ w: x, h, y }); mw = Math.max(mw, x);
    }
    // the full stop at the end, in red
    if (v.stop && !o.act) for (let k = out.length - 1; k >= 0; k--) { const c = out[k].c; if (c === '.' || c === '?') { out[k].col = RED; out[k].stop = true; break; } if (c !== ' ' && c !== '”') break; }
    return { out, rows, w: mw, h: y, size, n };
  }
  const lum = (h) => { const p = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); return p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11; };

  /** draw what's been said so far. shown: how many letters; t: a clock for the ones that won't hold still */
  function drawText(ctx, L, x, y, shown, t, v, o) {
    o = o || {}; const main = o.col || v.col; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; let font = '';
    const strikes = []; let run = null;
    for (const q of L.out) {
      if (q.n >= shown) break;
      const age = shown - q.n, off = o.center ? (L.w - L.rows[q.line].w) / 2 : 0; let px = x + off + q.x, py = y + q.y;
      if (q.font !== font) ctx.font = font = q.font;
      if (q.shake) { px += rnd(q.n + Math.floor(t * 24), 1) * 2.2; py += rnd(q.n + Math.floor(t * 24), 2) * 2.2; }
      if (v.drift && !o.act) { py += Math.sin(t * 3 + q.n * 0.9) * 3; }
      if (v.glitch && !o.act && rnd(q.n * 7 + Math.floor(t * 9), 5) > 0.93) { ctx.fillStyle = '#ff3b6b'; ctx.fillText(q.c, px + 3, py); ctx.fillStyle = '#29d3d3'; ctx.fillText(q.c, px - 3, py + 1); }
      if (age < 2.5 && !o.still) py -= (2.5 - age) * 2.4;
      ctx.fillStyle = q.col || main;
      if (o.outline) { ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = o.outline; ctx.strokeText(q.c, px, py); }
      ctx.fillText(q.c, px, py);
      if (q.cut) { if (!run || run.line !== q.line) { run = { line: q.line, x0: px, x1: px + q.w, y: py - q.sz * 0.27, n: q.n }; strikes.push(run); } else run.x1 = px + q.w; } else if (q.c !== ' ') run = null;
    }
    ctx.lineCap = 'round'; ctx.strokeStyle = RED; ctx.lineWidth = 3;
    for (const r of strikes) { ctx.beginPath(); ctx.moveTo(r.x0 - 3, r.y + rnd(r.n, 3) * 2); ctx.quadraticCurveTo((r.x0 + r.x1) / 2, r.y + rnd(r.n, 4) * 3, r.x1 + 3, r.y + rnd(r.n, 6) * 2.4); ctx.stroke(); }
  }
  S.Text = { parse, layout, draw: drawText };

  // ---------------- the bubbles ----------------
  const jit = (i, k, a) => rnd(i, k) * a;
  function rect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  /** the outline of a bubble. tail: where the speaker's mouth is ({x, y}) or null */
  const SHAPES = {
    round(ctx, x, y, w, h) { rect(ctx, x, y, w, h, 20); },
    soft(ctx, x, y, w, h) { rect(ctx, x, y, w, h, Math.min(30, h / 2)); },
    box(ctx, x, y, w, h) { const k = Dd.boil(); ctx.beginPath(); ctx.moveTo(x + jit(1, k, 1.4), y + jit(2, k, 1.4)); ctx.lineTo(x + w + jit(3, k, 1.4), y + jit(4, k, 1.4)); ctx.lineTo(x + w + jit(5, k, 1.4), y + h + jit(6, k, 1.4)); ctx.lineTo(x + jit(7, k, 1.4), y + h + jit(8, k, 1.4)); ctx.closePath(); },
    thin(ctx, x, y, w, h) { ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 10, y + h); ctx.lineTo(x, y + h); ctx.closePath(); },
    jag(ctx, x, y, w, h) {
      const k = Dd.boil(), nx = Math.max(4, Math.round(w / 44)), ny = Math.max(2, Math.round(h / 40)), P = [];
      for (let i = 0; i < nx; i++) P.push([x + (w * i) / nx, y], [x + (w * (i + 0.5)) / nx, y - 11 - Math.abs(jit(i, k + 1, 7))]);
      for (let i = 0; i < ny; i++) P.push([x + w, y + (h * i) / ny], [x + w + 13 + Math.abs(jit(i, k + 2, 7)), y + (h * (i + 0.5)) / ny]);
      for (let i = 0; i < nx; i++) P.push([x + w - (w * i) / nx, y + h], [x + w - (w * (i + 0.5)) / nx, y + h + 11 + Math.abs(jit(i, k + 3, 7))]);
      for (let i = 0; i < ny; i++) P.push([x, y + h - (h * i) / ny], [x - 13 - Math.abs(jit(i, k + 4, 7)), y + h - (h * (i + 0.5)) / ny]);
      ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
    },
    drip(ctx, x, y, w, h, t) {
      ctx.beginPath(); ctx.moveTo(x + 16, y); ctx.lineTo(x + w - 16, y); ctx.quadraticCurveTo(x + w, y, x + w, y + 16); ctx.lineTo(x + w, y + h);
      const n = Math.max(3, Math.round(w / 58)); for (let i = 0; i < n; i++) { const a = x + w - (w * i) / n, b = x + w - (w * (i + 1)) / n, d = 5 + (0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.1)) * (i % 2 ? 9 : 17); ctx.bezierCurveTo(a - 3, y + h + d, a - (a - b) * 0.34, y + h + d, a - (a - b) * 0.42, y + h + 2); ctx.quadraticCurveTo(a - (a - b) * 0.7, y + h - 4, b, y + h); }
      ctx.lineTo(x, y + 16); ctx.quadraticCurveTo(x, y, x + 16, y); ctx.closePath();
    },
    paper(ctx, x, y, w, h) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); const n = Math.max(6, Math.round(w / 16));
      for (let i = 1; i < n; i++) ctx.lineTo(x + w - (w * i) / n, y + h + (i % 2 ? 5 : -1) + jit(i, 3, 2.4)); ctx.lineTo(x, y + h); ctx.closePath();
    },
    term(ctx, x, y, w, h) { ctx.beginPath(); ctx.rect(x, y, w, h); },
    pixel(ctx, x, y, w, h) { const p = 5; ctx.beginPath(); ctx.moveTo(x + p * 2, y); for (const [a, b] of [[w - p * 2, 0], [w - p * 2, p], [w - p, p], [w - p, p * 2], [w, p * 2], [w, h - p * 2], [w - p, h - p * 2], [w - p, h - p], [w - p * 2, h - p], [w - p * 2, h], [p * 2, h], [p * 2, h - p], [p, h - p], [p, h - p * 2], [0, h - p * 2], [0, p * 2], [p, p * 2], [p, p], [p * 2, p]]) ctx.lineTo(x + a, y + b); ctx.closePath(); },
    glitch(ctx, x, y, w, h, t) {
      const n = 7, k = Math.floor(t * 11); ctx.beginPath(); const R = []; for (let i = 0; i < n; i++) R.push(rnd(i + k * 3, 9) > 0.72 ? rnd(i, k) * 11 : 0);
      ctx.moveTo(x + R[0], y); for (let i = 0; i < n; i++) { ctx.lineTo(x + w + R[i], y + (h * i) / n); ctx.lineTo(x + w + R[i], y + (h * (i + 1)) / n); }
      for (let i = n - 1; i >= 0; i--) { ctx.lineTo(x + R[i], y + (h * (i + 1)) / n); ctx.lineTo(x + R[i], y + (h * i) / n); } ctx.closePath();
    },
    cloud(ctx, x, y, w, h, t) {
      const n = Math.max(5, Math.round(w / 46)), m = Math.max(2, Math.round(h / 40)); ctx.beginPath(); const A = (cx, cy, r) => { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, TAU); }; ctx.rect(x + 4, y + 4, w - 8, h - 8);
      for (let i = 0; i <= n; i++) { A(x + (w * i) / n, y + 6, 20 + 2 * Math.sin(t + i)); A(x + (w * i) / n, y + h - 6, 20 + 2 * Math.sin(t + i * 2)); } for (let i = 1; i < m; i++) { A(x + 4, y + (h * i) / m, 20); A(x + w - 4, y + (h * i) / m, 20); }
    },
  };

  /** o: { act: it's something they do, not something they say; as: whose words these are; size; k: bigger or smaller; name: what the tag says; hold: seconds, for a line nobody has to press through } */
  class Bubble {
    constructor(id, text, o) {
      this.o = o || {}; this.id = id; this.v = S.voice(id); this.as = this.o.as ? S.voice(this.o.as) : null; this.text = text; this.t = 0; this.c = 0; this.next = 0; this.full = false; this.after = 0; this.out = 0; this.L = null; this.said = 0;
      this.strip = this.v.shape === 'strip' || this.v.shape === 'strip9' || !!this.o.strip;
      this.late = this.o.act ? 0 : this.v.late || 0;
    }
    lay(ctx) {
      if (this.L) return; const f = this.as || this.v, W = this.strip ? 940 : this.o.w || (this.text.length > 110 ? 470 : this.text.length > 60 ? 420 : 350);
      this.L = layout(ctx, this.text, f, W, { act: this.o.act, size: this.o.size, k: (this.o.k || 1) * (this.o.bark ? 0.86 : 1) });
      const nm = this.name(); ctx.font = 'italic 19px ' + S.FONTS.BANG; this.nw = nm ? ctx.measureText(nm).width + 26 : 0;
      this.w = Math.max(this.L.w + 44, this.nw + 30, 86); this.h = this.L.h + 28;
    }
    name() { return this.o.name !== undefined ? this.o.name : this.strip ? '' : this.v.name !== undefined ? this.v.name : S.name(this.id); }
    /** it's all there at once */
    finish() { this.full = true; if (this.L) this.c = this.L.n; }
    update(dt) {
      this.t += dt; if (this.t < this.late) return; if (this.late && !this.thud) { this.thud = true; if (this.v.thump && this.onThud) this.onThud(this.v.thump); }
      if (this.full) { this.after += dt; if (this.L) this.c = Math.max(this.c, this.L.n + 3); return; }
      if (!this.L) return;
      const cps = (this.as || this.v).cps * (this.o.act ? 1.6 : 1) * (this.o.fast || 1); this.next -= dt;
      while (this.next <= 0 && !this.full) {
        const q = this.L.out[this.c]; if (!q) { this.finish(); break; }
        this.c++; const nx = this.L.out[this.c];
        this.next += 1 / cps + (nx ? nx.wait : 0) + ('.!?'.indexOf(q.c) >= 0 && nx && nx.c === ' ' ? 0.2 : q.c === ',' || q.c === ';' || q.c === ':' ? 0.09 : 0);
        if (q.c !== ' ' && !this.o.act && !this.o.mute && this.said++ % (cps > 60 ? 3 : 2) === 0) S.blip(this.o.as || this.id);
        if (this.c >= this.L.n) this.finish();
      }
    }
    /** at: { x, y } on the screen, where their mouth is (null: nobody's there to point at). box: { top, bottom } it has to stay between */
    draw(ctx, at, box) {
      this.lay(ctx); const v = this.v, f = this.as || v, t = this.t - this.late; if (t < 0) return;
      box = box || { top: 92, bottom: 604 }; const a = 1 - U.clamp(this.out / 0.16, 0, 1); if (a <= 0) return;
      const radio = this.o.radio; if (radio) at = null;
      ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = ctx.lineCap = 'round';
      if (this.strip) { this.drawStrip(ctx, t); ctx.restore(); return; }
      const w = this.w, h = this.h, px = at ? at.x : radio && radio.x ? radio.x : 640, py = at ? at.y : radio ? box.top + 66 + h : 520;
      let x = U.clamp(px - w / 2 + (radio ? 0 : this.o.dx || (px < 640 ? 24 : -24)), 26, 1254 - w), y = U.clamp(py - 44 - h, box.top + 16, box.bottom - h);
      // (nowhere above them to put it: beside them, then)
      if (at && y + h > py - 6 && px > x - 30 && px < x + w + 30 && py > box.top) { const side = px < 640 ? 1 : -1; x = U.clamp(side > 0 ? px + 58 : px - 58 - w, 26, 1254 - w); }
      if (this.x === undefined) { this.x = x; this.y = y; } else { this.x += (x - this.x) * 0.2; this.y += (y - this.y) * 0.2; } x = this.x; y = this.y;
      const pop = U.ease.outBack(U.clamp(t / 0.16, 0, 1)), k = 0.7 + 0.3 * pop, cx = U.clamp(px, x + 24, x + w - 24), cy = y + h; ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
      const shape = this.o.act ? 'thin' : f.shape === 'strip' ? 'round' : f.shape === 'quote' ? 'round' : f.shape, fill = this.o.act ? '#fbfaf6' : f.fill || '#ffffff', edge = this.o.act ? '#8d8894' : f.edge;
      if (at && !this.o.act && shape !== 'cloud') {
        const below = py > y + h - 4, bx = below ? cx : px < x ? x + 4 : x + w - 4, by = below ? y + h - 3 : U.clamp(py, y + 18, y + h - 18), tx = U.lerp(bx, px, 0.62), ty = below ? Math.min(py - 6, y + h + 36) : U.lerp(by, py, 0.7), wd = shape === 'thin' ? 5 : 13;
        this.tail = () => { ctx.beginPath(); if (below) { ctx.moveTo(bx - wd, by); ctx.lineTo(tx, ty); ctx.lineTo(bx + wd, by); } else { ctx.moveTo(bx, by - wd); ctx.lineTo(tx, ty); ctx.lineTo(bx, by + wd); } };
      } else this.tail = null;
      if (at && shape === 'cloud') for (let i = 1; i <= 3; i++) { const u = i / 3.6, X = U.lerp(cx, px, u), Y = U.lerp(y + h + 14, py, u); ctx.beginPath(); ctx.arc(X, Y, 12 - i * 2.6, 0, TAU); ctx.fillStyle = edge; ctx.fill(); ctx.beginPath(); ctx.arc(X, Y, 9.4 - i * 2.6, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
      const path = SHAPES[shape] || SHAPES.round;
      if (shape === 'glitch') for (const [dx, c] of [[-5, '#29d3d3'], [5, '#ff3b6b']]) { ctx.globalAlpha = a * 0.8; path(ctx, x + dx, y, w, h, this.t); ctx.fillStyle = c; ctx.fill(); ctx.globalAlpha = a; }
      if (radio) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.globalAlpha = a * (0.35 + 0.65 * Math.abs(Math.sin(this.t * 7 - i * 0.8))); ctx.strokeStyle = edge; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(d < 0 ? x + 6 : x + w - 6, y + h / 2, 24 + i * 15, d < 0 ? Math.PI * 0.8 : -Math.PI * 0.2, d < 0 ? Math.PI * 1.2 : Math.PI * 0.2); ctx.stroke(); ctx.globalAlpha = a; }
      if (this.tail) { this.tail(); ctx.strokeStyle = edge; ctx.lineWidth = shape === 'thin' ? 4 : 7; ctx.stroke(); }
      path(ctx, x, y, w, h, this.t); if (shape === 'cloud') { ctx.strokeStyle = edge; ctx.lineWidth = 6; ctx.stroke(); path(ctx, x, y, w, h, this.t); ctx.fillStyle = fill; ctx.fill(); } else { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = shape === 'thin' ? 2.5 : shape === 'box' ? 4.5 : 3.5; ctx.stroke(); }
      if (this.tail) { this.tail(); ctx.fillStyle = fill; ctx.fill(); }
      if (shape === 'term') { ctx.fillStyle = 'rgba(57,230,106,0.07)'; for (let i = 0; i < h; i += 4) ctx.fillRect(x + 2, y + i, w - 4, 1.6); }
      if (shape === 'paper') { ctx.strokeStyle = 'rgba(211,16,28,0.4)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 13, y + 3); ctx.lineTo(x + 13, y + h - 3); ctx.stroke(); }
      // whose it is
      const nm = this.name(); if (nm && (!this.o.bark || radio)) { const c = this.as ? RED : v.edge === '#ffffff' || v === S.voices.unknown ? INK : v.edge; SL.UI.slant(ctx, x + 14, y - 17, this.nw, 25, 7, c, INK, 2.5); ctx.font = 'italic 19px ' + S.FONTS.BANG; ctx.textAlign = 'center'; ctx.fillStyle = lum(c.length === 7 ? c : '#000000') > 0.66 ? INK : '#ffffff'; ctx.fillText(nm, x + 14 + this.nw / 2, y + 2); }
      drawText(ctx, this.L, x + 22, y + 13, this.c, this.t, f, { act: this.o.act, col: this.o.act ? '#5c5764' : null });
      if (f.cursor && Math.sin(this.t * 9) > 0) { const q = this.L.out[Math.min(this.c, this.L.n) - 1]; if (q) { ctx.fillStyle = f.col; ctx.fillRect(x + 22 + q.x + q.w + 3, y + 13 + q.y - q.sz * 0.62, q.sz * 0.36, q.sz * 0.72); } }
      if (this.as) this.quotes(ctx, x, y, w, h);
      if (this.full && !this.o.hold && !this.o.bark) this.more(ctx, x + w - 20, y + h - 10, this.o.act ? '#8d8894' : f.col);
      ctx.restore();
    }
    /** somebody else's words: red quotation marks, and the brackets he comes in */
    quotes(ctx, x, y, w, h) {
      ctx.fillStyle = RED; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.font = '700 92px ' + S.FONTS.FELL; ctx.textAlign = 'center';
      for (const [c, X, Y] of [['“', x - 8, y + 52], ['”', x + w + 10, y + h + 34]]) { ctx.strokeText(c, X, Y); ctx.fillText(c, X, Y); }
    }
    more(ctx, x, y, col) { const b = Math.abs(Math.sin(this.t * 4.4)) * 4; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 7, y - 6 + b); ctx.lineTo(x + 7, y - 6 + b); ctx.lineTo(x, y + 3 + b); ctx.closePath(); ctx.fill(); }
    drawStrip(ctx, t) {
      const nine = this.v.shape === 'strip9', w = Math.max(420, this.L.w + 96), h = this.L.h + 30, x = 640 - w / 2, y = 690 - h - (this.o.up || 0), k = U.ease.out(U.clamp(t / 0.25, 0, 1)); ctx.translate(0, (1 - k) * 60); ctx.globalAlpha *= k;
      if (nine) { SHAPES.glitch(ctx, x, y, w, h, this.t); ctx.fillStyle = '#0a0a0e'; ctx.fill(); ctx.strokeStyle = '#29d3d3'; ctx.lineWidth = 2; ctx.stroke(); } else {
        ctx.fillStyle = 'rgba(28,27,31,0.28)'; SHAPES.paper(ctx, x + 5, y + 6, w, h); ctx.fill(); SHAPES.paper(ctx, x, y, w, h); ctx.fillStyle = '#f8f3e6'; ctx.fill(); ctx.strokeStyle = '#b9ab8c'; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = 'rgba(90,130,190,0.22)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (const r of this.L.rows) { ctx.moveTo(x + 8, y + 13 + r.y - 1); ctx.lineTo(x + w - 8, y + 13 + r.y - 1); } ctx.stroke(); ctx.strokeStyle = 'rgba(211,16,28,0.5)'; ctx.beginPath(); ctx.moveTo(x + 30, y + 3); ctx.lineTo(x + 30, y + h - 2); ctx.stroke();
      }
      drawText(ctx, this.L, x + 48, y + 13, this.c, this.t, this.v, { still: true });
      if (this.full && !this.o.hold) this.more(ctx, x + w - 18, y + h - 12, this.v.col);
    }
  }
  S.Bubble = Bubble;
})();
