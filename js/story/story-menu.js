/* Stick Legends — STORY MODE, part 9: the ledger. Chapter select is a book, and somebody keeps it: E. R. RATA, to begin with.
   Before you've read a chapter her note says what it's about; after, it says how it went, and who has been crossed out.
   Until every mission's been beaten it won't open at all, and it says which ones are left. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, UI = SL.UI, FX = SL.FX, S = SL.Story, K = S.art, INK = SL.INK, RED = S.RED, Dd = SL.Doodle, TAU = Math.PI * 2, sin = Math.sin, Scenes = SL.Scenes, F = S.FONTS, rnd = Dd.rnd;
  const Au = () => SL.Audio, In = () => SL.Input, go = (s) => SL.Game.go(s);
  const flat = (c) => c.name.replace(/\|/g, ' ');
  const NINE = (c) => !!(c && c.nine);

  // ---------------- the desk, and the book on it (drawn once each) ----------------
  const pics = {}, pic = (id, fn) => pics[id] || (pics[id] = K.make(1280, 720, fn, 1.25));
  const line = S.line, poly = S.poly, disc = S.disc;
  function desk(x) {
    x.fillStyle = K.grad(x, 0, 720, [[0, '#4a3226'], [1, '#2a1b16']]); x.fillRect(0, 0, 1280, 720); const r = U.rng(7);
    for (let i = 0; i < 6; i++) { const y = i * 128; x.fillStyle = 'rgba(0,0,0,' + (0.05 + r() * 0.1) + ')'; x.fillRect(0, y, 1280, 128); line(x, [0, y, 1280, y + 1], 3, 'rgba(0,0,0,0.5)'); for (let j = 0; j < 7; j++) { const Y = y + 14 + r() * 104, X = r() * 900; x.strokeStyle = 'rgba(0,0,0,0.16)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.bezierCurveTo(X + 120, Y - 7, X + 240, Y + 8, X + 300 + r() * 200, Y); x.stroke(); } }
    // where a cup's been stood, more than once
    x.strokeStyle = 'rgba(20,10,8,0.35)'; for (const [X, Y, R] of [[62, 108, 40], [78, 122, 40]]) { x.lineWidth = 5; x.beginPath(); x.arc(X, Y, R, 0.4, 5.6); x.stroke(); }
    // her pencil. And a pen, further off, that isn't hers
    x.save(); x.translate(48, 470); x.rotate(-1.3); poly(x, [-100, -7, 84, -7, 108, 0, 84, 7, -100, 7], '#e8b43c', 3); poly(x, [84, -7, 108, 0, 84, 7], '#f1dcb4', 2.4); poly(x, [100, -2.4, 108, 0, 100, 2.4], INK); poly(x, [-100, -7, -118, -7, -118, 7, -100, 7], '#d98aa0', 3); x.restore();
    x.save(); x.translate(1232, 330); x.rotate(1.46); poly(x, [-190, -9, 120, -11, 120, 11, -190, 9], '#1d1b22', 3.4); poly(x, [108, -12, 128, -13, 128, 13, 108, 12], '#d8b04a', 3); poly(x, [128, -11, 150, -13, 178, 0, 150, 13, 128, 11], RED, 3.2); line(x, [138, 0, 172, 0], 2, '#ffd9d6'); disc(x, -190, 0, 9, '#d8b04a', 3); x.restore(); x.fillStyle = RED; for (const [X, Y, R] of [[1212, 528, 7], [1222, 546, 4], [1204, 556, 2.6]]) { x.beginPath(); x.ellipse(X, Y, R, R * 0.8, 0, 0, TAU); x.fill(); }
    x.fillStyle = (() => { const g = x.createRadialGradient(420, 120, 40, 560, 300, 860); g.addColorStop(0, 'rgba(255,214,140,0.34)'); g.addColorStop(0.5, 'rgba(255,190,110,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); return g; })(); x.fillRect(0, 0, 1280, 720);
  }
  /** wherever NULL keeps it: black, and the lines of a bracket with nobody's name on them */
  function slot(x) { x.fillStyle = '#07070a'; x.fillRect(0, 0, 1280, 720); x.strokeStyle = 'rgba(41,211,211,0.22)'; x.lineWidth = 3; for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 90 + i * 180, X = 640 + d * 640; x.beginPath(); x.moveTo(X, y); x.lineTo(X - d * 70, y); x.lineTo(X - d * 70, y + 90); x.lineTo(X, y + 90); x.moveTo(X - d * 70, y + 45); x.lineTo(X - d * 130, y + 45); x.stroke(); } for (let i = 0; i < 260; i++) { x.fillStyle = i % 3 ? 'rgba(41,211,211,0.10)' : 'rgba(255,59,107,0.08)'; x.fillRect(rnd(i, 1) * 640 + 640, rnd(i, 2) * 360 + 360, 4 + Math.abs(rnd(i, 3)) * 46, 2); } }
  const P0 = { l: 108, r: 644, y: 54, w: 528, h: 594 };
  function page(x, l, right) {
    x.fillStyle = '#f8f3e6'; x.fillRect(l, P0.y, P0.w, P0.h); const g = x.createLinearGradient(l, 0, l + P0.w, 0); if (right) { g.addColorStop(0, 'rgba(90,60,30,0.4)'); g.addColorStop(0.09, 'rgba(90,60,30,0)'); } else { g.addColorStop(0.9, 'rgba(90,60,30,0)'); g.addColorStop(1, 'rgba(90,60,30,0.42)'); } x.strokeStyle = 'rgba(90,130,190,0.26)'; x.lineWidth = 1.5; x.beginPath(); for (let y = P0.y + 96; y < P0.y + P0.h - 10; y += 37) { x.moveTo(l, y); x.lineTo(l + P0.w, y); } x.stroke(); x.strokeStyle = 'rgba(211,16,28,0.4)'; x.beginPath(); x.moveTo(l + 46, P0.y); x.lineTo(l + 46, P0.y + P0.h); x.stroke(); x.fillStyle = g; x.fillRect(l, P0.y, P0.w, P0.h);
  }
  function book(x) {
    x.fillStyle = 'rgba(0,0,0,0.42)'; x.beginPath(); x.roundRect(100, 50, 1100, 632, 18); x.fill(); x.fillStyle = '#4c3d6e'; x.beginPath(); x.roundRect(88, 36, 1104, 632, 16); x.fill(); x.strokeStyle = INK; x.lineWidth = 5; x.stroke(); for (const X of [96, 1158]) for (const Y of [44, 628]) { poly(x, X < 640 ? [X, Y, X + 26, Y, X, Y + 32] : [X, Y, X + 26, Y, X + 26, Y + 32], '#d8b04a', 2.4); }
    for (let i = 4; i >= 0; i--) { x.fillStyle = i % 2 ? '#e4dcc8' : '#f1ead9'; x.fillRect(108 - i * 2.4, P0.y + i * 1.4, 1064 + i * 4.8, P0.h); x.strokeStyle = 'rgba(28,27,31,0.25)'; x.lineWidth = 1; x.strokeRect(108 - i * 2.4, P0.y + i * 1.4, 1064 + i * 4.8, P0.h); } page(x, P0.l, false); page(x, P0.r, true); x.fillStyle = '#d9cfb8'; x.fillRect(636, P0.y, 8, P0.h); line(x, [640, P0.y, 640, P0.y + P0.h], 2.4, 'rgba(28,27,31,0.6)');
  }

  // ---------------- a bit of writing in somebody's hand ----------------
  const cache = new Map();
  function write(ctx, text, id, x, y, W, o) { o = o || {}; const v = S.voices[id], key = id + '|' + W + '|' + (o.size || 0) + '|' + text; let L = cache.get(key); if (!L) { L = S.Text.layout(ctx, text, v, W, { size: o.size }); cache.set(key, L); if (cache.size > 60) cache.clear(); } S.Text.draw(ctx, L, x, y, o.shown === undefined ? 9999 : o.shown, o.t || 0, v, { still: true, col: o.col }); return L; }
  /** a name in the list, with a red line through it (k: how much of it so far); back: dots under it, and a word in the margin */
  function gone(ctx, nm, x, y, size, col, k, back, stand) { Dd.title(ctx, nm, x, y, size, { color: col, align: 'left', outer: false }); const w = Dd.width(nm, size); if (k > 0) Dd.rule(ctx, x - 6 - (stand ? 26 : 0), y - size * 0.3, x - 6 + (stand ? -26 + 20 * k : (w + 12) * k), y - size * (stand ? 0.32 : 0.4), 4, RED); if (back) { ctx.fillStyle = '#2c9b52'; for (let i = 0; i < w / 9; i++) { ctx.beginPath(); ctx.arc(x + 4 + i * 9, y + 6, 1.9, 0, TAU); ctx.fill(); } } return w; }

  class Story {
    /** o: { ch: which page to open it at, just: a chapter that's just been finished } */
    constructor(o) {
      o = o || {}; this.t = 0; this.open = S.open() && S.chapters.length > 0; this.D = S.data(); this.reach = S.reach(); this.just = o.just ? S.chapter(o.just) : null; this.jt = 0; const at = this.D.at && S.chapters.findIndex((c) => c.id === this.D.at.ch); this.i = Math.max(0, o.ch ? S.chapters.findIndex((c) => c.id === o.ch) : o.just ? S.chapters.indexOf(this.just) : at >= 0 ? Math.min(at, this.reach) : this.reach); this.turn = 1; this.miss = S.missions(); this.mi = Math.max(0, this.miss.findIndex((m) => !m.done)); this.shown = 0; this.box = []; this.shake = 0; FX.reset(); Au().playMusic('menu');
    }
    get c() { return S.chapters[this.i]; }
    done(c) { return !!this.D.done[c.id]; }
    /** which part you'd be starting at */
    from(c) { const a = this.D.at; return a && a.ch === c.id && a.part > 0 && a.part < c.parts.length ? a.part : 0; }
    begin(part, o) { const c = this.c; Au().play('select'); Au().play('page' in Au() ? 'page' : 'flap', 0.8); go(new S.Run(c, part, o)); }
    /** the scene at the back of this one, if there is one and you've got that far: which part it is */
    back(c) { const i = c.parts.length - 1; return i > 0 && c.parts[i].extra && this.done(c) && !this.just && !this.from(c) ? i : 0; }
    pick(i) { if (i < 0 || i > this.reach || i === this.i) { if (i !== this.i) { Au().play('back', 0.5); this.shake = 0.25; } return; } this.i = i; this.turn = 0; this.shown = 0; this.just = null; Au().play('flap', 0.5, 1.2); }
    update(dt) {
      this.t += dt; this.turn = Math.min(1, this.turn + dt * 4.5); this.shown += dt * 90; this.shake = Math.max(0, this.shake - dt); const I = In(); UI.muteClick(); if (I.hit('back') || (this.backRect && I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, this.backRect))) { I.mouse.clicked = false; Au().play('back'); go(new Scenes.Title()); return; }
      if (!this.open) { this.shut(I); return; }
      // (what she wrote about the last one stays up until it's been read)
      if (this.just) { this.jt += dt; if (this.jt > 0.4 && (I.hit('confirm') || I.hit('mDown') || I.mouse.clicked)) { I.mouse.clicked = false; const k = S.chapters.indexOf(this.just), len = (this.just.after || '').length; if (this.shown < len && len) { this.shown = len + 99; return; } this.just = null; if (k < S.chapters.length - 1) this.pick(k + 1); else Au().play('ui'); } return; }
      if (I.hit('mUp')) this.pick(this.i - 1); if (I.hit('mDown')) this.pick(this.i + 1);
      if (I.mouse.clicked) for (const b of this.box) if (UI.inRect(I.mouse.x, I.mouse.y, b)) { I.mouse.clicked = false; if (b.ch !== undefined) this.pick(b.ch); else this.begin(b.part, b.only && { only: true }); return; }
      if (this.t > 0.25 && I.hit('confirm')) this.begin(this.from(this.c)); else if (I.keyPressed('KeyR') && this.from(this.c)) this.begin(0); else if (I.keyPressed('KeyB') && this.back(this.c)) this.begin(this.back(this.c), { only: true });
    }
    /** it won't open yet */
    shut(I) {
      const n = this.miss.length; if (I.hit('mUp')) { this.mi = (this.mi + n - 1) % n; Au().play('ui', 0.5); } if (I.hit('mDown')) { this.mi = (this.mi + 1) % n; Au().play('ui', 0.5); }
      const off = () => { Au().play('select'); go(new Scenes.Missions(this.miss[this.mi].id)); }; if (I.mouse.moved || I.mouse.clicked) for (const b of this.box) if (UI.inRect(I.mouse.x, I.mouse.y, b)) { if (this.mi !== b.m) { this.mi = b.m; Au().play('ui', 0.5); } if (I.mouse.clicked) { I.mouse.clicked = false; off(); return; } } if (this.t > 0.25 && I.hit('confirm')) off();
    }

    // ---------------- drawing it ----------------
    draw(ctx) {
      this.box.length = 0; const nine = this.open && NINE(this.c); ctx.drawImage(pic(nine ? 'slot' : 'desk', nine ? slot : desk), 0, 0, 1280, 720); if (!this.open) this.drawShut(ctx); else this.drawBook(ctx, nine);
      this.backRect = UI.hint(ctx, In().touchMode ? '◀ BACK' : '[ESC] BACK', 30, 700); if (this.open && !In().touchMode) { ctx.font = '700 16px ' + F.F2; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.fillText('↑ ↓  CHAPTER   ·   ENTER  OPEN IT' + (this.from(this.c) ? '   ·   R  FROM THE TOP' : this.back(this.c) ? '   ·   B  ' + S.name(this.c.parts[this.back(this.c)].extra) + '\'S SCENE' : ''), 640, 704); } UI.drawMute(ctx);
    }
    drawBook(ctx, nine) {
      const D = this.D, L = S.chapters, t = this.t, keep9 = L.findIndex((c) => c.nine), taken = keep9 >= 0 && this.reach >= keep9; ctx.save(); if (this.shake > 0) ctx.translate(sin(this.shake * 60) * 5 * this.shake * 4, 0); ctx.drawImage(pic('book', book), 0, 0, 1280, 720);
      // the bookmark: a small blue mitten
      if (!taken) { line(ctx, [1010, 40, 1012, 52], 3, '#3f8fe0'); S.mitten(ctx, 1012, 648, 1.9, 0.12 * sin(t * 1.5)); line(ctx, [1012, 640, 1012, 652], 4, '#2f6fb0'); }
      // ---- the list
      ctx.textAlign = 'left'; ctx.font = 'italic 700 36px ' + F.FELL; ctx.fillStyle = '#3c3648'; ctx.fillText('The Record', 172, 108); ctx.font = '21px ' + F.NEAT; ctx.fillStyle = '#6a6078'; const by = 'kept by E. R. Rata'; ctx.textAlign = 'right'; ctx.fillText(by, 606, 100); if (taken) { const w = ctx.measureText('E. R. Rata').width; Dd.rule(ctx, 606 - w - 4, 94, 610, 91, 4, RED); ctx.font = '25px ' + F.TERM; ctx.fillStyle = '#0f8f8f'; ctx.fillText('NULL', 606, 124); }
      const y0 = 150, dy = Math.min(37, 484 / Math.max(1, L.length)); L.forEach((c, i) => {
        const y = y0 + i * dy, on = i === this.i, ok = i <= this.reach, dn = this.done(c), r = { x: 112, y: y - dy + 8, w: 516, h: dy, ch: i }; this.box.push(r); if (on) { ctx.globalAlpha = 0.2; Dd.slab(ctx, 160, r.y + 1, 462, dy - 3, c.col); ctx.globalAlpha = 1; const b = 3 * sin(t * 6); poly(ctx, [122 + b, y - 20, 146 + b, y - 9, 122 + b, y + 2], RED, 2.6); }
        if (c.nine && ok) { ctx.fillStyle = '#0a0a0e'; ctx.fillRect(160, r.y + 3, 440 + rnd(i, 3) * 14, dy - 6); }
        ctx.textAlign = 'left'; if (!ok) { ctx.fillStyle = 'rgba(60,54,72,0.34)'; for (let k = 0; k < 13 + (i % 4) * 2; k++) { ctx.beginPath(); ctx.arc(206 + k * 11, y - 7, 2, 0, TAU); ctx.fill(); } ctx.font = '22px ' + F.NEAT; ctx.textAlign = 'right'; ctx.fillText(String(i + 1), 188, y); return; }
        ctx.font = c.nine ? '26px ' + F.TERM : (on ? '700 ' : '') + '26px ' + F.NEAT; ctx.fillStyle = c.nine ? '#9ff3f3' : '#3c3648'; ctx.textAlign = 'right'; ctx.fillText(String(i + 1), 188, y); ctx.textAlign = 'left'; ctx.fillText(flat(c), 206, y, 366);
        const jk = this.just === c ? U.clamp((this.jt - 0.15) / 0.3, 0, 1) : 1; if (dn && jk > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 4.4; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(586, y - 10); ctx.lineTo(593, y - 3); if (jk > 0.4) ctx.lineTo(593 + 14 * jk, y - 3 - 20 * jk); ctx.stroke(); } else if (D.at && D.at.ch === c.id && this.from(c)) { ctx.fillStyle = RED; ctx.font = '19px ' + F.NEAT; ctx.textAlign = 'right'; ctx.fillText('part ' + (D.at.part + 1), 610, y - 2); }
      });
      this.drawPage(ctx, nine); ctx.restore();
    }
    drawPage(ctx, nine) {
      const c = this.c, dn = this.done(c) && (!this.just || this.just === c), k = U.ease.out(this.turn), ink = nine ? '#d6ffff' : '#3c3648', soft = nine ? '#29d3d3' : '#6a6078', hand = nine ? 'slot9' : 'book'; ctx.save(); ctx.beginPath(); ctx.rect(P0.r, P0.y, P0.w + 30, P0.h + 30); ctx.clip();
      if (nine) { ctx.fillStyle = '#0a0a0e'; ctx.beginPath(); ctx.moveTo(P0.r + 6, P0.y); for (let i = 0; i <= 16; i++) ctx.lineTo(P0.r + P0.w - Math.abs(rnd(i, Math.floor(this.t * 7) % 5)) * 9, P0.y + (P0.h * i) / 16); ctx.lineTo(P0.r + 6, P0.y + P0.h); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(41,211,211,0.05)'; for (let y = P0.y; y < P0.y + P0.h; y += 5) ctx.fillRect(P0.r, y, P0.w, 2); }
      ctx.globalAlpha = 0.25 + 0.75 * k; ctx.translate((1 - k) * 40, 0); ctx.save(); ctx.globalAlpha *= nine ? 0.2 : 0.13; ctx.font = '900 330px ' + UI.JP; ctx.textAlign = 'center'; ctx.fillStyle = c.col; ctx.fillText(c.kanji, 960, 500); ctx.restore();
      ctx.textAlign = 'left'; ctx.font = '22px ' + (nine ? F.TERM : F.NEAT); ctx.fillStyle = soft; ctx.fillText('CHAPTER ' + c.n + (c.parts.length > 1 ? '   ·   ' + c.parts.length + ' PARTS' : ''), 706, 96); let s = 54; const nm = flat(c); while (s > 26 && Dd.width(nm, s) > 440) s -= 2; Dd.title(ctx, nm, 704, 150, s, { color: nine ? '#ffffff' : c.col, align: 'left', outer: false });
      let x = 730; for (const id of c.who || []) { const d = S.def(id); if (!d) continue; Dd.face(ctx, d, x, 196, 25); x += 62; } ctx.font = '21px ' + (nine ? F.TERM : F.NEAT); ctx.fillStyle = soft; ctx.fillText('you: ' + (c.who || []).map((id) => S.name(id)).join(', then '), x - 22, 203, 1136 - (x - 22));
      const note = (dn && c.after) || c.note || '', Q = write(ctx, note, hand, 706, 236, 436, { shown: this.shown, size: nine ? 25 : 23.5, col: ink }); let y = 236 + Q.h + 34; const lost = dn ? c.lost || [] : [], won = this.D.won;
      if (lost.length) { let X = 706; const z = lost.length > 4 ? 24 : 30; lost.forEach((q, i) => { const id = typeof q === 'string' ? q : q.id, d = S.def(id), n2 = (q.name || (d ? d.name : String(id).toUpperCase())), w = Dd.width(n2, z); if (X + w > 1146) { X = 706; y += z * 1.45; } else if (q.stand && X > 706) X += 26; const kk = this.just === c ? U.clamp((this.jt - 0.6 - i * 0.3) / 0.16, 0, 1) : 1; if (this.just === c && kk > 0 && !(this.cut > i)) { this.cut = i + 1; Au().play('slash', 0.6, 0.9); } gone(ctx, n2, X, y, z, d && !q.name ? d.colors.main : soft, kk, won && q.back !== 0 && c.lostBack !== 0 && !(q.stays || S.stays[id]), q.stand); X += w + 26; }); }
      // ---- go
      const p = this.from(c), r = { x: 706, y: 548, w: p || this.back(c) ? 268 : 300, h: 46, part: p }, hot = (q) => !In().touchMode && UI.inRect(In().mouse.x, In().mouse.y, q); this.box.push(r); Dd.slab(ctx, r.x + 5, r.y + 5, r.w, r.h, INK); Dd.slab(ctx, r.x, r.y, r.w, r.h, RED); let z = 32; const lb = this.just && this.just.n < S.chapters.length ? 'TURN THE PAGE' : p ? 'GO ON: PART ' + (p + 1) : this.done(c) ? 'READ IT AGAIN' : this.i === 0 ? 'OPEN THE BOOK' : 'TURN THE PAGE'; while (z > 18 && Dd.width(lb, z) > r.w - 46) z--; Dd.title(ctx, lb, r.x + r.w / 2 + 2, r.y + 23 + z * 0.36, z, { color: '#ffffff', outer: false });
      if (p) { const q = { x: 988, y: 551, w: 158, h: 40, part: 0 }; this.box.push(q); Dd.panel(ctx, q.x, q.y, q.w, q.h, 6, hot(q) ? '#ffe9e4' : '#ffffff', INK, 2.6); Dd.title(ctx, 'FROM THE TOP', q.x + q.w / 2, q.y + 27, 20, { color: INK, outer: false }); }
      const e = this.back(c); if (e) { const id = c.parts[e].extra, q = { x: 996, y: 551, w: 150, h: 40, part: e, only: true }; this.box.push(q); Dd.panel(ctx, q.x, q.y, q.w, q.h, 6, hot(q) ? '#16255a' : '#0c0b10', INK, 2.6); Dd.title(ctx, S.name(id) + ' ▸', q.x + q.w / 2, q.y + 27, 20, { color: hot(q) ? '#ffffff' : '#a9cdff', outer: false }); }
      // (stamped on every page, so nobody can say they weren't told)
      ctx.save(); ctx.translate(750, 624); ctx.rotate(-0.05); ctx.globalAlpha *= 0.8; ctx.strokeStyle = nine ? '#29d3d3' : RED; ctx.lineWidth = 3; ctx.strokeRect(-46, -17, 92, 34); ctx.font = '700 23px ' + F.TYPE; ctx.textAlign = 'center'; ctx.fillStyle = nine ? '#29d3d3' : RED; ctx.fillText('HARD', 0, 8); ctx.restore(); ctx.textAlign = 'left'; ctx.font = '20px ' + (nine ? F.TERM : F.NEAT); ctx.fillStyle = soft; ctx.fillText('no mercy in the margins', 812, 631); ctx.restore();
    }
    /** the lid's down, and there's a strap round it with a seal for every mission */
    drawShut(ctx) {
      const t = this.t, M = this.miss, left = M.filter((m) => !m.done).length; ctx.save(); ctx.translate(340, 372); ctx.rotate(-0.045); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(-208, -268, 440, 566, 16); ctx.fill(); ctx.fillStyle = '#e4dcc8'; ctx.beginPath(); ctx.roundRect(-206, -276, 424, 566, 10); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#4c3d6e'; ctx.beginPath(); ctx.roundRect(-220, -284, 424, 566, 14); ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = '#392c56'; ctx.fillRect(-218, -282, 40, 562); ctx.strokeStyle = 'rgba(216,176,74,0.9)'; ctx.lineWidth = 3; ctx.strokeRect(-160, -262, 342, 522); ctx.strokeRect(-152, -254, 326, 506);
      Dd.title(ctx, 'STORY', 10, -150, 92, { color: '#f6e7b8', outer: false }); ctx.font = 'italic 27px ' + F.FELL; ctx.textAlign = 'center'; ctx.fillStyle = '#d8b04a'; ctx.fillText('The Record', 10, -106); ctx.fillText('E. R. R.', 10, 222);
      // the strap
      ctx.fillStyle = '#2a1b16'; ctx.fillRect(-226, -34, 440, 58); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-226, -34, 440, 58); ctx.setLineDash([9, 7]); ctx.strokeStyle = 'rgba(216,176,74,0.55)'; ctx.lineWidth = 2; ctx.strokeRect(-220, -27, 428, 44); ctx.setLineDash([]); const n = M.length; M.forEach((m, i) => { const x = 10 + (i - (n - 1) / 2) * 62, y = -5; if (m.done) { ctx.save(); ctx.translate(x, y); for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 5, d * 3); ctx.rotate(d * 0.24); ctx.beginPath(); ctx.arc(0, 0, 20, d > 0 ? -1.4 : 1.74, d > 0 ? 1.74 : 4.88); ctx.closePath(); ctx.fillStyle = '#7a4a4c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore(); } ctx.restore(); return; } ctx.save(); ctx.translate(x, y); if (i === this.mi) ctx.scale(1.12 + 0.03 * sin(t * 5), 1.12 + 0.03 * sin(t * 5)); ctx.beginPath(); for (let k = 0; k <= 20; k++) { const a = (k / 20) * TAU, R = 23 + 2.4 * rnd(k % 20, i + 3); ctx.lineTo(Math.cos(a) * R, sin(a) * R); } ctx.closePath(); ctx.fillStyle = RED; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.strokeStyle = 'rgba(90,6,12,0.8)'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.fillStyle = '#5a060c'; ctx.fillRect(-7, -2, 14, 11); ctx.beginPath(); ctx.arc(0, -2, 5, Math.PI, 0); ctx.lineWidth = 3; ctx.strokeStyle = '#5a060c'; ctx.stroke(); ctx.restore(); }); ctx.restore();
      // the list of them
      Dd.title(ctx, left === 1 ? 'ONE SEAL LEFT' : left + ' SEALS LEFT', 650, 132, 58, { color: '#ffffff', align: 'left', outer: false }); ctx.font = '700 21px ' + F.F2; ctx.textAlign = 'left'; ctx.fillStyle = '#e8d9c4'; ctx.fillText('It won\'t open until every mission has been beaten.', 652, 166);
      M.forEach((m, i) => { const r = { x: 650, y: 196 + i * 84, w: 540, h: 70, m: i }, on = i === this.mi; this.box.push(r); Dd.slab(ctx, r.x + 6, r.y + 6, r.w, r.h, on ? RED : 'rgba(0,0,0,0.4)'); Dd.slab(ctx, r.x, r.y, r.w, r.h, m.done ? '#d9d2c2' : '#fbf8f1'); const cx = r.x + 42, cy = r.y + 35; if (m.done) { ctx.strokeStyle = '#2c9b52'; ctx.lineWidth = 8; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(cx - 14, cy); ctx.lineTo(cx - 3, cy + 12); ctx.lineTo(cx + 17, cy - 15); ctx.stroke(); } else { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(cx, cy, 17, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); } Dd.title(ctx, m.name, r.x + 80, r.y + 36, 34, { color: m.done ? '#6b6560' : INK, align: 'left', outer: false }); ctx.font = '700 17px ' + F.F2; ctx.textAlign = 'left'; ctx.fillStyle = m.done ? '#2c7a45' : '#8a2a2a'; ctx.fillText(m.done ? 'BEATEN' : m.how, r.x + 82, r.y + 57); if (on && !m.done) { ctx.textAlign = 'right'; ctx.fillStyle = INK; ctx.fillText(In().touchMode ? 'GO ▸' : 'ENTER ▸', r.x + r.w - 26, r.y + 41); } });
    }
  }
  Scenes.Story = Story;
  /** the ones who don't come back, whatever anybody writes in the margin */
  S.stays = { cryonyx: 1, shin: 1, grudu: 1, juko: 1, sic: 1, obelus: 1, errata: 1, rata: 1, bit: 0 };
  /** what the title menu says under STORY */
  S.tag = () => { if (!S.open()) { const M = S.missions(); return 'Sealed · ' + M.filter((m) => m.done).length + ' of ' + M.length + ' missions beaten'; } const D = S.data(); if (D.won) return 'THE RED LINE · stet'; const c = S.chapters[S.reach()]; return c ? 'THE RED LINE · chapter ' + c.n : 'THE RED LINE'; };
})();
