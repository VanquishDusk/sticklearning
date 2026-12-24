/* Stick Legends — STORY MODE, chapters 11 and 12. One letter that shouldn't be there, and what it costs to take it out; and a door that's been left open for twenty years. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, ST = SL.Story, RED = ST.RED, INK = SL.INK, K = ST.art, UI = SL.UI, sin = Math.sin, abs = Math.abs, { line, disc, pen } = ST, RAD = { radio: true }, F = ST.FONTS, shape = K.shape, rect = K.rect;
  const crowd = (S, text, x, y, o) => S.say('crowd', text, Object.assign({ at: { x, y }, name: '' }, o));
  const once = (S, id, t, o) => { let u = 0; return () => { if (!u) { u = 1; S.bark(id, t, o); } }; };
  const along = (S, L, more) => { let i = 0; return (dt) => { if (i < L.length && S.q.x > L[i][0]) { S.bark(L[i][1], L[i][2], L[i][3]); i++; } if (more) more(dt); }; };
  const during = (S, L) => { let i = 0, u = 0; return (dt) => { u += dt; if (i < L.length && u > L[i][0]) { S.bark(L[i][1], L[i][2], L[i][3]); i++; } }; };

  // =====================================================================
  // 11: ONE LETTER
  // =====================================================================
  const BLUE = '#3f8fe0';
  /** up out of the floor: only what's above the line shows */
  const above = (a) => { a.clip = (ctx) => { ctx.beginPath(); ctx.rect(a.x - 260, -700, 520, 703); ctx.clip(); }; return a; };
  /** ice as far as the ankles. k: how much, j: how hard they're pulling */
  const feet = (S, a) => { const I = { k: 0, j: 0 }; ST.ent(S.m, { layer: 'front', draw(ctx) { if (I.k <= 0.02) return; const x = a.x + (I.j ? U.rand(-I.j, I.j) : 0), k = I.k; ctx.save(); shape(ctx, [x - 48, 5, x - 58, -14 * k, x - 37, -20 * k, x - 31, -48 * k, x - 14, -26 * k, x + 2, -58 * k, x + 15, -27 * k, x + 35, -44 * k, x + 41, -17 * k, x + 56, -12 * k, x + 50, 5], 'rgba(150,208,242,0.88)', 4, '#16305f'); shape(ctx, [x - 48, 5, x - 58, -14 * k, x - 37, -20 * k, x - 31, -48 * k, x - 22, 3], 'rgba(228,245,255,0.75)', 0); line(ctx, [x + 4, -46 * k, x + 8, -18 * k, x + 2, 0], 2.4, 'rgba(255,255,255,0.85)'); line(ctx, [x + 34, -34 * k, x + 28, -10 * k], 2.2, 'rgba(255,255,255,0.7)'); ctx.restore(); } }); return I; };
  /** hands with nothing in them (and the other way about) */
  const bare = (a) => { a.pup.bladeA = 0; a.fx = (q) => { q.pup.bladeA = 0; }; return a; }, armed = (a) => { a.fx = null; a.pup.bladeA = 1; return a; };
  /** the pen he left her. Point down, when a is 0 */
  const nib = (x, X, Y, a, s) => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(s, s); shape(x, [-5, -62, 5, -62, 6, -15, -6, -15], RED, 3); line(x, [-1.6, -56, -2, -22], 1.8, 'rgba(255,255,255,0.65)'); shape(x, [-5.4, -15, 5.4, -15, 1.4, 5, -1.4, 5], '#f6f3ec', 2.6); line(x, [0, -10, 0, 2], 1.4, INK); shape(x, [-5, -62, 5, -62, 3.8, -71, -3.8, -71], INK, 2); x.restore(); };
  /** the mitten, wherever at() says it's got to */
  const mitt = (S, at, o) => ST.ent(S.m, Object.assign({ layer: 'front', draw(ctx) { const p = at(); if (this.off || !p) return; const s = 1.55 * (p.s || 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a || 0); pen(ctx, 13 * s, 'rgba(255,255,255,0.95)'); ctx.beginPath(); ctx.moveTo(0, 2 * s); ctx.lineTo(0.4 * s, 11 * s); ctx.lineTo(4.4 * s, 8 * s); ctx.stroke(); ctx.restore(); ST.mitten(ctx, p.x, p.y, s, p.a || 0, BLUE); } }, o));
  /** card indexes. L: [x, the letter on the front, whose card, what it says]. The card comes up when you walk past; no name, and there's a hole in it */
  const cards = (S, L) => ST.ent(S.m, { layer: 'back', L: L.map(([x, tab, id, note]) => ({ x, tab, id, note, k: 0 })), update(dt) { this.t += dt; for (const c of this.L) { const on = c.hold || abs(S.q.x - c.x) < 240; if (on && !c.on) { S.snd('creak', 0.25, 1.7); S.snd('flap', 0.35, 1.2); } c.on = on; c.k = U.damp(c.k, on ? 1 : 0, 7, dt); } }, draw(ctx) {
    for (const c of this.L) {
      ctx.save(); ctx.translate(c.x, 0); if (c.k > 0.02) { const y = -104 - 92 * U.ease.outBack(Math.min(1, c.k)); shape(ctx, [-98, y, 96, y - 3, 98, -100, -96, -100], '#fbf3e0', 3.6); line(ctx, [-78, y + 4, -78, -102], 2, 'rgba(210,60,60,0.5)'); line(ctx, [-90, y + 44, 90, y + 43], 1.6, 'rgba(60,90,150,0.35)'); line(ctx, [-90, y + 72, 90, y + 71], 1.6, 'rgba(60,90,150,0.35)'); ctx.textAlign = 'left'; const d = c.id && ST.def(c.id); if (c.id) { ctx.font = '700 28px ' + F.TYPE; ctx.fillStyle = d ? d.colors.main : INK; ctx.fillText(d ? d.name : c.id, -70, y + 36); } else { ctx.fillStyle = '#4a3b5c'; ctx.fillRect(-72, y + 11, 112, 30); ctx.setLineDash([6, 5]); pen(ctx, 2, INK); ctx.strokeRect(-72, y + 11, 112, 30); ctx.setLineDash([]); } ctx.font = '22px ' + F.NEAT; ctx.fillStyle = '#4c4660'; ctx.fillText(c.note, -70, y + 66); }
      rect(ctx, -74, -112, 148, 116, '#7a5c4c', 4.6); for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) { rect(ctx, -66 + q * 68, -105 + r * 36, 63, 31, '#93735f', 3); rect(ctx, -48 + q * 68, -99 + r * 36, 27, 9, '#fbf3e0', 1.6); disc(ctx, -34.5 + q * 68, -83 + r * 36, 3.4, '#d8b04a', 1.8); } disc(ctx, 0, -54, 25, '#fbf3e0', 4); ctx.font = '700 34px ' + F.FELL; ctx.textAlign = 'center'; ctx.fillStyle = RED; ctx.fillText(c.tab, 0, -43); ctx.restore();
    }
  } });
  /** what he's writing, on the foot of the ice: n letters of it. Then a stroke through the R, and a line through the rest of it that doesn't stop at the end of the word (cut 0..1, to: how far along it goes) */
  const signed = (S) => ST.ent(S.m, { layer: 'back', n: 0, cut: 0, a: 1, draw(ctx) { if (this.a <= 0) return; ctx.save(); ctx.globalAlpha = this.a; ctx.font = '700 46px ' + UI.HAND; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; const L = 'CRYO'; let x = 1146; for (let i = 0; i < 4; i++) { const w = ctx.measureText(L[i]).width, k = U.clamp(this.n - i, 0, 1); if (k > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - 6, -120, (w + 12) * k, 80); ctx.clip(); const Y = -60 + (i % 2) * 5; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.strokeText(L[i], x, Y); ctx.fillStyle = RED; ctx.fillText(L[i], x, Y); ctx.restore(); } x += w + 3; } ctx.restore(); } });
  const through = (S, W) => ST.ent(S.m, { layer: 'front', r: 0, k: 0, draw(ctx) { if (W.a <= 0) return; ctx.save(); ctx.globalAlpha = W.a; for (const [w, c] of [[11, '#ffffff'], [6, RED]]) { if (this.r > 0) line(ctx, [1106, -2, U.lerp(1106, 1146, this.r), U.lerp(-2, -34, this.r)], w, c); if (this.k > 0) line(ctx, [1132, -62, U.lerp(1132, 1386, this.k), U.lerp(-62, -92, this.k)], w, c); } ctx.restore(); } });
  /** what's under him now. It does what he does, until it doesn't */
  const beneath = (S, a) => { const p = new SL.Puppet(ST.def('cryonyx'), 1); return ST.ent(S.m, { layer: 'back', p, a: 0, on: 1, own: null, o: ST.G.stand.slice(), update(dt) { this.t += dt; this.a = U.damp(this.a, this.on, 2.4, dt); p.bladeA = 0; if (this.own) { this.own(this.o, this.t); p.set(this.o, 9); } else p.set(a.pup.pose, 60); p.place(a.x, a.y, a.f, true); p.update(dt); }, draw(ctx) { if (this.a < 0.02 || a.gone) return; const v = S.m.cam.view(); ctx.save(); ctx.beginPath(); ctx.rect(v.x0 - 10, 2, v.x1 - v.x0 + 20, 400); ctx.clip(); ctx.translate(0, 6); ctx.scale(1, -0.94); p.draw(ctx, { alpha: 0.78 * this.a }); ctx.restore(); } }); };

  ST.add({
    id: 'letter', name: 'ONE|LETTER', kanji: '名', col: '#4f6fd0', who: ['nyx', 'cryonyx'], nine: true,
    note: 'nyx went back for a name. he\'s read nearly every shelf. i don\'t like it in there. it\'s where she wrote us all down.',
    after: 'he signed it himself. i can\'t undo a signature. | i looked. i\'m sorry, nyx.',
    lost: ['cryonyx', 'errata'],
    parts: [
      { id: 'a', name: 'Under N', *run(S) {
        yield* S.card();
        const m = S.stage('archive', { as: 'nyx', x: 420, w: 4700, z: 0.94, plats: [[1180, -150, 240], [2120, -150, 220], [3440, -150, 200]], props: [['ladder', 640], ['books', 1290, { k: 6 }], ['ladder', 1760], ['books', 2260, { k: 4 }], ['list', 3830, { names: ['MANO', 'VOLT', 'GRUDU', 'SUPERIOR', 'GLYPH', 'TEMPO', 'SOMNI', 'JUKO', 'MAREN', 'RUMBLE'], cut: 10 }], ['desk', 4330, { pot: 1 }]] }), N = above(S.a('nyx', { x: 420, y: 126, f: 1 })), X = cards(S, [[880, 'C', 'cryonyx', 'says nothing.'], [1560, 'G', 'grudu', 'mountain.'], [1960, 'L', 'LATE', 'see VOLT.'], [2440, 'M', 'mano', 'clapped.'], [2860, 'N', 'nyx', 'see CRYONYX.'], [3090, 'N', '', 'asleep. see also:']]); N.noMirror = true; S.wide(560, 0.92).cut(); yield* S.fadeIn(1.2);
        yield* S.tell('there\'s a building with everybody in it. nyx found the way in about a week ago. he can get in under a door.'); S.snd('ice', 0.3, 0.6); yield* S.over1(1.2, (k) => { N.y = 126 * (1 - U.ease.out(k)); }); N.clip = null; N.pose('hips'); S.on('nyx', 1.35); yield* S.wait(0.4);
        yield* S.say('nyx', 'Right. | A hundred thousand books, and one little girl.'); N.f = -1; N.pose('stand'); yield* S.wait(1.5);
        yield* S.say('nyx', '...That\'s where ##you\'d## say nothing.', { size: 23 }); N.f = 1; N.pose('sad', 5); yield* S.wait(0.6);
        yield* S.say('nyx', 'I never thought I\'d miss it.', { size: 23 }); N.rest();
        yield* S.goTo(1200, { goal: 'LOOK UNDER N', tick: along(S, [[720, 'nyx', '"Cryonyx. Says nothing." | ...She does do her ##research.##', { hold: 3.4 }]]) }); yield* S.wave(['scrap', 'bracket', 'strike', 'caret', 'dagger', 'scrap'], { max: 4, w: 1200, tick: once(S, 'nyx', 'Oh, good. The ##staff.##') });
        yield* S.goTo(2160, { tick: along(S, [[1400, 'nyx', '"Grudu. ##Mountain."## Well, that\'s fair.', { hold: 2.6 }], [1800, 'nyx', 'Under L, for ##"Late."## Oh, that\'s not ##kind.##', { hold: 3 }]]) }); yield* S.wave(['ellipsis', 'strike', 'dagger', 'asterisk', 'bracket', 'caret', 'pilcrow'], { max: 5, w: 1150, tick: during(S, [[3, 'nyx', '##Shh!## It\'s a ##library!##']]) });
        yield* S.goTo(2830, { tick: along(S, [[2300, 'nyx', '"Mano. Clapped." | ...Is that ##it?##', { hold: 2.8 }], [2690, 'nyx', 'Here\'s ##me!## "See Cryonyx." ...##Charming.##', { hold: 2.6 }]]) }); yield* S.calm(0.3);
        // somebody's got here first
        const n = S.a('nyx'); n.noMirror = true; const C = bare(S.a('cryonyx', { x: 3330, f: 1 })); bare(n); C.noMirror = true; C.pose('hold', 300); X.L[5].hold = 1; const M2 = mitt(S, () => (C.fighter ? null : { x: C.pup.J.hF.x + C.f * 3, y: C.pup.J.hF.y - 4, a: 0.1 })); n.go(3206, 210); n.f = 1; S.on([n, C], 1.2, { dx: -70 }); yield* S.until(() => !n.moving, 5); n.pose('stand'); n.f = 1; yield* S.wait(0.5);
        yield* S.say('nyx', 'Oh.'); yield* S.wait(0.8);
        yield* S.say('nyx', 'You\'re stood in my ##section.##', { pose: 'cross' });
        yield* S.say('cryonyx', '...');
        yield* S.say('nyx', 'I\'m not ##speaking## to you, by the way. It\'s a thing I\'m trying.'); yield* S.wait(0.4);
        yield* S.say('cryonyx', '...How is it.');
        yield* S.say('nyx', 'It\'s ##horrible!## How do you ##stand## it?', { pose: 'shrug' }); n.rest(); yield* S.wait(0.5); C.f = -1; C.pose('offer', 6); S.on(C, 2.2, { k: 2, dx: -40, dy: 12 }); yield* S.wait(1.1);
        yield* S.say('cryonyx', '...There were two.');
        yield* S.say('nyx', 'Two ##what?##');
        yield* S.say('cryonyx', 'She had one on. When I put her in. | ...We looked all day for the other.', { size: 23 }); S.on(n, 1.9, { k: 1.4 }); n.pose('stand', 5); yield* S.wait(1.5);
        yield* S.say('nyx', '...I know where it is.', { size: 23 }); S.on([n, C], 1.4, { dx: -40 }); C.pose('stand', 9); yield* S.wait(0.6);
        yield* S.say('nyx', 'It\'s her ##bookmark.## Your friend with the ledger. She dropped it on the floor right in front of us, and I ##saw## it, and I didn\'t say a word. ##Me!##', { pose: 'hips' });
        yield* S.say('nyx', 'And then I ##did## try to say. On the lake. And you told me there was nobody there.', { pose: 'stand' }); yield* S.wait(0.9);
        yield* S.say('cryonyx', '...I was wrong.'); yield* S.wait(0.6);
        yield* S.say('nyx', 'I\'m going to want that in ##writing.##', { pose: 'cross' }); yield* S.wait(0.3);
        for (let i = 0; i < 3; i++) { S.snd('slice', 0.35, 1.5 + i * 0.05); yield* S.wait(0.24); } n.rest(); C.f = 1; armed(n); armed(C); S.wide(3420, 0.98, 3); yield* S.wait(0.4);
        yield* S.say('nyx', 'What\'s ##that?##');
        yield* S.say('cryonyx', '...Scissors.');
        yield* S.say('nyx', 'Right. When we get in there, let ##me## do the talking.', { pose: 'point' }); C.f = -1;
        yield* S.say('cryonyx', '...');
        yield* S.say('nyx', '##Perfect.## Just like that.'); M2.off = true; n.rest(); C.rest(); X.L[5].hold = 0; S.ally('cryonyx', { dmg: 0.5 });
        yield* S.wave(['strike', 'dagger', 'bracket', 'asterisk', 'strike', { kind: 'pilcrow', elite: true }, 'caret', 'dagger'], { max: 6, at: 3480, w: 1350, goal: 'THE TWO OF YOU', on: true, tick: during(S, [[2.5, 'nyx', 'Shoulder to shoulder! We\'ve not done this since we were ##nine!##', { hold: 2.6 }], [7, 'cryonyx', '...Left.'], [8.4, 'nyx', 'I ##saw## him!'], [16, 'nyx', 'You see? ##Talking!## It\'s ##useful!##']]) });
        yield* S.goTo(4060, { on: true, tick: along(S, [[3760, 'nyx', '...That\'s ##everybody.##', { hold: 2.4 }]]) }); yield* S.calm(0.2);
        // the bookkeeper, without her book
        const n2 = S.a('nyx'), c2 = S.a('cryonyx'), E = S.a('errata', { x: 4338, f: -1 }); E.pup.fx.noshears = true; E.layer = 'back'; E.loop('write'); n2.go(4060, 200); c2.go(3950, 200); S.wide(4200, 1.18, 3); const M3 = mitt(S, () => (E.had ? { x: E.pup.J.neck.x + E.f * 9, y: E.pup.J.neck.y + 16, a: 0.15 } : { x: 4262, y: -92, a: 1.45 }), { layer: E.had ? 'front' : 'front' }); yield* S.until(() => !n2.moving && !c2.moving, 5); n2.f = c2.f = 1; yield* S.wait(0.3);
        yield* S.say('errata', '"M. Mano. ~~Somebody\'s son.~~ ~~Sat in the front row.~~ ==Clapped.=="  That\'ll do.'); E.rest(); E.pose('stand'); yield* S.wait(0.3);
        yield* S.say('errata', 'Oh! It\'s the gentlemen from the ice. ~~Go home~~ ==Do wipe your feet.==');
        yield* S.say('errata', 'You\'ll have to excuse the mess. Somebody\'s gone off with my book. ~~Little thief~~ ==Very naughty.== I\'m having to do ##everybody## again, from memory.', { pose: 'shrug' }); E.rest();
        yield* S.say('nyx', 'We\'re after somebody under N.');
        yield* S.say('errata', 'There\'s only you under N, love. And you\'re a ##see also.##');
        yield* S.say('nyx', 'There\'s a ##hole## in your drawer.', { pose: 'point' });
        yield* S.say('errata', '~~He told me to~~ ==I expect that\'s moths.=='); n2.rest(); c2.go(4170, 120); yield* S.until(() => !c2.moving, 3); c2.pose('pointDown', 6); S.on([c2, E], 1.45); yield* S.wait(0.5);
        yield* S.say('cryonyx', 'Where did you get that.'); E.pose('reach', 14); yield* S.wait(0.25); E.had = 1; S.snd('flap', 0.5, 1.3); E.pose('hugs', 14); c2.pose('stand');
        yield* S.say('errata', 'It\'s only a bookmark. ~~It\'s mine~~ ~~It\'s mine~~ ==I\'ve always had it.==');
        yield* S.say('cryonyx', 'Whose is it.'); yield* S.wait(0.5);
        yield* S.say('errata', '~~I don\'t~~ ~~I don\'t~~ ~~I don\'t~~'); yield* S.wait(0.9); E.pup.fx.noshears = false; E.pup.fx.snip = 0.9; E.pose('cutin', 22); M3.off = true; S.snd('slice', 0.9, 0.8); S.snd('clang', 0.6, 1.5); S.shake(5); c2.at(4130, 0, 1); c2.pose('fist', 14); n2.pose('fist', 12); yield* S.wait(0.5);
        yield* S.say('errata', 'I think you\'d both better go back where I ##put## you.'); yield* S.fadeOut(0.4);
      } },
      { id: 'b', name: 'Corrections', *run(S) {
        const m = S.stage('archive', { as: 'nyx', x: 980, w: 2900, z: 0.92, props: [['ladder', 420], ['books', 700, { k: 6 }], ['ladder', 2320], ['books', 2560, { k: 5 }]] }), N = S.a('nyx', { x: 980, f: 1 }), C = S.a('cryonyx', { x: 850, f: 1 }), E = S.a('errata', { x: 1640, f: -1 }); E.pose('cutin', 300); E.pup.fx.snip = 0.3; N.pose('fist', 300); C.pose('fist', 300); S.wide(1300, 0.95).cut(); yield* S.fadeIn(0.4);
        yield* S.meet('errata', 'She puts things in', { side: -1 }); E.rest(); N.rest(); C.rest(); S.ally('cryonyx', { dmg: 0.5 }); let dolls = 0, cold = 0;
        const at = yield* S.boss('errata', ST.bosses.errata, { x: 1640, at: 1400, w: 1700, goal: 'ERRATA', stay: true, frost: 'cryonyx', turns: { 2: 'You\'re letting the ##cold## in, ~~Cryo~~ ==young man.==', 3: '~~Cryo, tell him to stop~~ ==I shall have to ask you both to leave.==' }, tick: (() => { let asked = 0, w = 0; return (dt, f) => { const B = f && f.B; if (!B) return; if (!B.onDolls) B.onDolls = () => { if (!dolls++) S.bark('nyx', '...They\'ve all got ##plaits.##', { hold: 2.4 }); }; if (!B.onCold) B.onCold = () => { if (!cold++) S.bark('nyx', 'She can\'t ##bear## it! Cryo, put some more ##down!##', { hold: 2.6 }); }; if (B.ph > 1 && !asked) { w += dt; if (w > 3.4) { asked = 1; S.bark('nyx', 'What did she just ##call## you?', { hold: 2.4 }); } } }; })() });
        const f0 = m.boss; if (f0) { f0.gone = true; f0.kv = { hide: true, noShadow: true }; } FX.reset();
        const X = U.clamp(at.x, 620, 2280), sd = S.q.x < X ? -1 : 1, b = S.a('errata', { extra: true, x: X, f: sd }), n = S.a('nyx'), c = S.a('cryonyx'); b.pup.fx.noshears = true; b.noMirror = n.noMirror = c.noMirror = true; bare(n); bare(c); b.pose('knees', 300); c.at(X + sd * 170, 0, -sd); n.at(X + sd * 270, 0, -sd); S.on([b, n], 1.25).cut(); ST.fx.scraps(X, -70, 22, { m, air: true, v: 240, col: '#fffdf4' }); yield* S.wait(1);
        yield* S.say('errata', 'Oh, now look. ~~It hurts~~ ==I\'ve gone all to pieces.=='); const G = { x: X + sd * 20, y: -70, v: -160, h: 0 }, who = { at: 0 }; ST.ent(m, { layer: 'front', update(dt) { this.t += dt; if (!G.h) { G.v += 900 * dt; G.y = Math.min(-5, G.y + G.v * dt); if (G.y < -6) G.x += sd * 60 * dt; } }, draw(ctx) { ctx.save(); ctx.translate(G.x + sd * 26, G.y - 1); ctx.rotate(1.35); line(ctx, [0, 14, 0, -8], 2.6, '#6f8a4a'); for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; disc(ctx, Math.cos(a) * 5, -12 + sin(a) * 5, 4.2, '#e9c86a', 1.8); } disc(ctx, 0, -12, 3, '#a5673a', 1.4); ctx.restore(); } }); const M = mitt(S, () => (who.at === 0 ? { x: G.x, y: G.y - 4, a: 1.4 } : who.at === 1 ? { x: c.pup.J.hF.x + c.f * 3, y: c.pup.J.hF.y - 4, a: 0.1 } : { x: b.pup.J.hF.x - 2, y: b.pup.J.hF.y - 5, a: b.f * -1.2 })), M2 = mitt(S, () => (who.two ? { x: c.pup.J.hB.x + c.f * 3, y: c.pup.J.hB.y - 4, a: -0.1 } : null)); S.snd('flap', 0.5); yield* S.wait(1);
        yield* S.say('errata', 'That\'s my bookmark. ~~Give it~~ ==Might I have it back?=='); c.go(G.x + sd * 40, 110); yield* S.until(() => !c.moving, 4); c.f = -sd; c.pose('kneel', 7); S.on([b, c], 1.75, { k: 1.8 }); yield* S.wait(0.6); who.at = 1; S.snd('flap', 0.3, 1.4); c.pose('cradle', 7); yield* S.wait(0.9); who.two = 1; S.snd('flap', 0.3, 1.2); yield* S.wait(1.1);
        yield* S.say('cryonyx', '...Which hand?', { size: 23 }); yield* S.wait(0.9); b.pose(SL.P(0.16, 0.1, 1.25, 0.25, 0.0, 0.3, 0.36, -1.98, 0.2, -1.8), 9); yield* S.wait(0.5);
        yield* S.act('errata', 'She\'s holding out the left one before she\'s thought about it.'); yield* S.wait(1);
        yield* S.say('cryonyx', '...Neve.', { size: 27 }); yield* S.wait(1.4);
        yield* S.say('errata', '~~Yes?~~ ==There\'s nobody of that name.=='); S.on([b, n], 1.35, { k: 3 }); n.pose('shock', 12);
        yield* S.say('nyx', 'You said ##yes.##'); yield* S.wait(0.3);
        yield* S.say('errata', '~~I didn\'t~~ ==I crossed it out.=='); b.pose('knees', 6); n.pose('stand', 6); yield* S.wait(0.5);
        yield* S.say('errata', 'He can\'t put anything ##in,## you see, love. He can only take out. He wanted somebody who could ##write.##');
        yield* S.say('errata', 'And there was a little girl asleep in the ice, and nobody was using her.', { size: 24 }); yield* S.wait(0.7);
        yield* S.say('nyx', 'So he wrote ##you.## | On ##top## of her.');
        yield* S.say('errata', 'And then there was the stone. Somebody had put "Neve wakes in spring" on it, ever so nicely. And he said, no, that won\'t do. She\'s to ##keep.##'); S.on('errata', 1.8, { k: 1.4 });
        yield* S.say('errata', 'It was only one letter. | He held my hand, because I hadn\'t done an R before.', { size: 23 }); yield* S.wait(1); S.on('nyx', 1.8, { k: 1.6 }); yield* S.wait(0.6);
        yield* S.say('nyx', 'N, E, V, E... | It never said ##never.##', { size: 24 }); yield* S.wait(0.8); S.on([b, n], 1.3); n.pose('up', 12);
        yield* S.say('nyx', 'A hundred ##YEARS!## I ##SAID## there was something the matter with that ##LETTERING!##'); n.pose('stand', 6); S.on([b, c], 1.75, { k: 1.8 }); yield* S.wait(0.4); b.pose(SL.P(0.16, 0.1, 1.25, 0.25, 0.0, 0.3, 0.36, -1.98, 0.2, -1.8), 9); yield* S.wait(0.5); who.at = 2; S.snd('flap', 0.3, 1.5); yield* S.wait(0.8);
        yield* S.say('cryonyx', '...Are you cold?', { size: 23 }); yield* S.wait(0.4);
        yield* S.say('errata', '~~Always.~~ ~~Always.~~ ~~Always.~~'); yield* S.wait(0.8);
        yield* S.say('errata', '~~I\'m sorry~~ ~~I\'m sorry~~ ==I\'m== ...I can\'t find the right word for it.'); yield* S.wait(0.6); S.on([b, n], 1.3); n.go(X + sd * 200, 260); yield* S.until(() => !n.moving, 3); n.f = -sd;
        yield* S.say('nyx', 'Well, then we rub it ##out!## It\'s one ##letter!##', { pose: 'wide' });
        yield* S.say('errata', 'It\'s red, love. Red doesn\'t rub out. You\'d have to ##cross## it out. And it won\'t take a letter all by itself, it never does. It wants a ##name## to go with it.'); n.pose('stand', 7); yield* S.wait(0.7);
        yield* S.say('errata', '~~Mine won\'t do~~ ==Mine isn\'t one.=='); yield* S.wait(0.4); const pn = { k: 0 }; ST.ent(m, { layer: 'front', draw(ctx) { if (!pn.k) return; const h = pn.k === 1 ? { x: b.pup.J.hF.x + b.f * 4, y: b.pup.J.hF.y } : { x: X + sd * 104, y: -84 }; nib(ctx, h.x, h.y + 16, pn.k === 1 ? 0.2 * b.f : 0, 1.05); } }); pn.k = 1; b.pose('offer', 6); S.snd('chime', 0.4, 0.5);
        yield* S.say('errata', 'He left me this one. ~~For when I\'d finished~~ ==For emergencies.=='); c.f = -sd; c.pose('stand', 8); c.go(X + sd * 66, 100); n.go(X + sd * 142, 160); yield* S.until(() => !n.moving && !c.moving, 3); c.f = sd; n.f = -sd; S.on([c, n], 1.75, { k: 1.6 }); yield* S.wait(0.4); pn.k = 2; c.pose('offer', 12); n.pose('offer', 12); S.snd('clang', 0.35, 1.8); yield* S.wait(0.9);
        yield* S.act('nyx', 'They\'ve both got hold of it.'); yield* S.wait(0.5);
        yield* S.say('cryonyx', '...Let go.');
        yield* S.say('nyx', '##You## let go.'); yield* S.wait(1.3); yield* S.fadeOut(1);
      } },
      { id: 'c', name: 'Winner signs', *run(S) {
        const m = S.stage('sanctum', { as: 'nyx', x: 880, z: 0.9, props: [['ice', 1200, { r: 1, red: true }], ['rock', 420, { col: '#9cc9e0' }], ['rock', 2020, { col: '#9cc9e0', f: -1 }]] }), ice = m.arena.props[0], N = S.a('nyx', { x: 880, f: 1 }), C = S.a('cryonyx', { x: 1040, f: -1 }), E = S.a('errata', { x: 1430, f: -1 }); bare(N); bare(C); E.pup.fx.noshears = true; E.layer = 'back'; E.pose('sit', 300); const hers = mitt(S, () => (E.gone ? null : { x: E.pup.J.hF.x, y: E.pup.J.hF.y - 5, a: 0.2 })), P = { x: 960, y: -2, a: 0.12, by: null }; ST.ent(m, { layer: 'front', draw(ctx) { if (P.off) return; if (P.by) { const J = P.by.pup.J; nib(ctx, J.hF.x + P.by.f * 4, J.hF.y + 14, 0.5 * P.by.f, 1); } else nib(ctx, P.x, P.y, P.a, 1.05); } }); S.wide(1130, 0.88).cut(); yield* S.fadeIn(1.4); yield* S.wait(0.5);
        yield* S.tell('they walked back up there, all three of them. it took all night. nobody said anything. | not even nyx.'); S.on([N, C], 1.35, { k: 1.6 }); yield* S.wait(1.1);
        yield* S.say('nyx', 'Well, this is easy. It\'s ##me.##', { pose: 'shrug' });
        yield* S.say('cryonyx', '...No.');
        yield* S.say('nyx', 'You\'ve got a ##coat,## Cryo. She ##knows## you. It\'s you she\'s going to ask for. | I\'m only what\'s left over when somebody turns the lights on.', { pose: 'stand' });
        yield* S.say('cryonyx', '...No.');
        yield* S.say('nyx', 'Nobody\'d even ##notice!##', { pose: 'wide' }); yield* S.wait(0.7);
        yield* S.say('cryonyx', '...I noticed.', { size: 24 }); N.pose('stand', 4); S.on('nyx', 1.75, { k: 1.4 }); yield* S.wait(1.8);
        yield* S.say('nyx', 'Stop that. I can\'t do this if you\'re going to be ##nice.##', { size: 23, pose: 'sad' }); yield* S.wait(0.5); S.on([N, C], 1.4); armed(C); S.snd('slice', 0.4, 1.4); C.pose('fist', 6); yield* S.wait(0.5);
        yield* S.say('cryonyx', '...Winner signs.'); N.pose('stand', 6);
        yield* S.say('nyx', 'What, like when we were ##nine?##');
        yield* S.say('cryonyx', '...Yes.');
        yield* S.say('nyx', 'You ##cried## when we were nine.', { pose: 'hips' });
        yield* S.say('cryonyx', '...So did you.'); yield* S.wait(0.8); N.pose('laugh', 7); yield* S.wait(0.8); armed(N); S.snd('slice', 0.4, 1.2); N.pose('fist', 7);
        yield* S.say('nyx', 'Winner signs.'); yield* S.meet('cryonyx', 'Somebody\'s brother', { side: -1 });
        yield* S.duel('cryonyx', { to: 0.04, hp: 1.3, at: 1200, w: 1900, goal: 'WINNER SIGNS', tick: during(S, [[3, 'nyx', 'You\'re ##trying!## You never ##try!##'], [9, 'cryonyx', '...Good.'], [13, 'nyx', 'Did you just say something ##nice?##'], [21, 'cryonyx', '...Again.'], [28, 'nyx', 'You\'re ##enjoying## this!'], [32, 'cryonyx', '...Yes.'], [40, 'nyx', 'We could have been doing this for a hundred ##years!##'], [52, 'cryonyx', '...Faster.'], [64, 'nyx', 'I\'m ##trying,## you great lump!']]) });
        // he's won. He never wins
        yield* S.fadeOut(0.3); FX.reset(); const c = S.a('cryonyx'), n = S.a('nyx'); n.at(880, 0, 1); c.at(1040, 0, -1); bare(n); bare(c); n.rest(300); c.pose('kneel', 300); const I = feet(S, n), W = signed(S); I.k = 0; S.on([n, c], 1.35).cut(); S.fadeK = 2.4; S.fadeT = 0; yield* S.wait(0.9);
        yield* S.say('nyx', 'I ##won.##', { pose: 'stand' }); yield* S.wait(0.3);
        yield* S.say('nyx', 'I ##WON!## I ##won,## Cryo! I ##NEVER## win! Did you ##SEE## that?', { pose: 'up' }); S.fork(S.over1(1.6, (k) => { I.k = 0.9 * k; }));
        yield* S.say('cryonyx', '...I saw.'); n.pose('hips', 7); yield* S.wait(0.4);
        yield* S.say('nyx', 'Right. | ...Right, then. Winner signs.', { pose: 'stand' }); n.pose('reach', 12); I.j = 2; S.snd('ice', 0.6, 1.3); yield* S.wait(0.45); I.j = 0; n.pose('stand', 9); yield* S.wait(0.4); n.pose('pointDown', 9); S.cam(900, -60, 1.7, 2.4); yield* S.wait(1);
        yield* S.say('nyx', '...Cryo. | Why are my feet ##cold?##', { size: 24 }); S.on([n, c], 1.35, { k: 2 }); c.pose('stand', 5); yield* S.wait(0.9);
        yield* S.say('cryonyx', '...You did win.'); c.go(990, 90); yield* S.until(() => !c.moving, 2); P.by = c; S.snd('slice', 0.4, 1.7); c.pose('hold', 8); yield* S.wait(0.6);
        yield* S.say('cryonyx', 'I cheated.'); yield* S.wait(0.4); n.pose('reach', 14); I.j = 2; S.snd('ice', 0.7, 1.2);
        yield* S.say('nyx', 'No. No, no, ##no.## ##Winner## signs! You ##said!##'); I.j = 0; c.f = -1; S.on('cryonyx', 1.75, { k: 1.4 }); yield* S.wait(0.5);
        yield* S.say('cryonyx', 'You wanted one sentence. On the lake. | ...I\'ve been trying to think of one.'); yield* S.wait(1.4);
        yield* S.say('cryonyx', 'You\'re everything I didn\'t say.', { size: 26 }); yield* S.wait(1.5); n.pose('stand', 4); S.on('nyx', 1.8, { k: 1.3 }); yield* S.wait(1.5);
        yield* S.say('nyx', 'Don\'t you ##dare.## Don\'t you dare get good at this ##now.##', { size: 24, pose: 'sad' }); yield* S.wait(0.5); S.wide(1080, 1.12, 1.6); c.f = 1; c.go(1330, 120); yield* S.wait(1);
        yield* S.say('cryonyx', '...She\'ll need somebody who talks.'); yield* S.until(() => !c.moving, 5); c.f = -1; c.pose(SL.P(0.34, 0.24, 1.35, 0.35, 0.2, 0.4, 1.42, -1.5, 0.05, -1.65), 6); yield* S.wait(0.7);
        // he can pull as hard as he likes
        S.aim('STOP HIM'); I.k = 1; let hits = 0, jt = 0, pose = 0, told = 0; const SAY = ['You can\'t even ##spell!##', 'Cryo, ##PLEASE!##', 'She doesn\'t want ##me!## She wants ##YOU!##']; const key = ST.ent(m, { layer: 'front', k: 0, draw(ctx) { this.k = U.damp(this.k, this.off ? 0 : 1, 8, 1 / 60); if (this.k < 0.02) return; const b0 = abs(sin(this.t * 7)); ctx.save(); ctx.globalAlpha = this.k; ctx.translate(n.x, -196 - 5 * b0); const T = SL.Input.touchMode ? 'TAP' : 'J', w = T.length > 1 ? 66 : 42; rect(ctx, -w / 2, -21 + 3 * b0, w, 42, '#fffdf4', 4); ctx.font = '700 26px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(T, 0, 9 + 3 * b0); ctx.restore(); } });
        while (W.n < 4 && !S.skipping) {
          const dt = S.dt, was = Math.floor(W.n); W.n = Math.min(4, W.n + dt / 2.7); c.shake = 0; jt -= dt; I.j = jt > 0 ? 3 : 0; I.k = Math.min(1, I.k + dt * 0.75);
          if (S.tap()) { hits++; jt = 0.14; I.k = Math.max(0.42, I.k - 0.13); pose ^= 1; n.pose(pose ? 'reach' : 'brace', 30); S.snd('ice', 0.55, 0.9 + Math.random() * 0.5); S.shake(4); FX.iceBurst(n.x + U.rand(-26, 26), -14, 5, 260, 0.45); }
          else if (jt < -0.5) n.pose('reach', 6);
          if (Math.floor(W.n) !== was) { S.snd('tick', 0.5, 0.7); if (SAY[told]) S.bark('nyx', SAY[told], { hold: 1.7 }); told++; } else if (Math.random() < dt * 7) S.snd('tick', 0.12, 1.6 + Math.random() * 0.4); yield;
        }
        key.off = true; W.n = 4; S.goal = null; I.k = 1; I.j = 0; void hits; for (const b of S.barks) b.o.hold = 0; n.pose('plead', 9); yield* S.wait(0.7); S.on([n, c], 1.2, { k: 2 });
        yield* S.say('nyx', 'That\'s only ##HALF## your ##NAME!##'); yield* S.wait(0.7); S.on('cryonyx', 1.7, { k: 1.4, dx: -20 }); yield* S.wait(0.7);
        yield* S.say('cryonyx', '...The rest is yours.', { size: 25 }); yield* S.wait(1.7); S.on('nyx', 1.7, { k: 1.3 }); n.pose('sad', 3); yield* S.wait(2); c.pose('stand', 4); S.cam(1250, -110, 1.45, 1); yield* S.wait(0.9); c.go(1312, 60); yield* S.wait(0.4); c.pose(SL.P(0.04, -0.12, 1.62, 0.22, -0.1, 0.2, 0.1, -0.06, -0.1, -0.05), 4); yield* S.wait(1.4);
        yield* S.say('cryonyx', '...Hello, Neve.', { size: 26 }); yield* S.wait(1.8);
        yield* S.say('nyx', '...Four hundred and two.', { size: 22 }); yield* S.wait(1.2); const Z = through(S, W); S.snd('slash', 0.4, 1.1); yield* S.over1(0.16, (k) => { Z.r = k; }); yield* S.wait(0.8);
        // it takes the letter, and it takes him
        P.off = true; S.snd('slash', 0.5, 0.6); yield* S.over1(0.42, (k) => { Z.k = k; }); c.f = -1; yield* S.wait(1);
        S.snd('ice', 0.4, 1.7); S.fork(S.over1(3, (k) => { c.alpha = Math.max(0, 1 - k * 1.15); if (!S.skipping) for (let i = 0; i < 2; i++) FX.add({ type: 'dot', x: c.x + U.rand(-26, 26), y: -U.rand(4, 128), vx: U.rand(-10, 46), vy: -U.rand(20, 90), life: 2, size: U.rand(2.4, 5), size1: 0, color: Math.random() < 0.5 ? '255,255,255' : '190,228,248', add: false, layer: 1 }); })); c.noMirror = true; yield* S.wait(3.3); c.hide(); I.k = 0; S.snd('shatter', 0.8, 1.1); FX.iceBurst(n.x, -10, 22, 420, 0.8); n.pose('knees', 9); S.shake(4); yield* S.wait(1.6);
        S.fork(S.over1(1.4, (k) => { ice.r = 1 - k; W.a = 1 - k; })); m.as.warmT = 1; S.snd('chime', 0.5, 0.6); S.on('errata', 1.55, { k: 1.4 }); E.pose('stand', 4); yield* S.wait(1.6); E.pose('hold', 5);
        yield* S.say('errata', 'Oh. | ~~I\'m frightened~~ ==It\'s warm.=='); yield* S.wait(0.7);
        yield* S.say('errata', '...It\'s ##warm,## love.', { size: 24 }); S.snd('flap', 0.6, 1.3); hers.off = true; S.fork(S.over1(2.4, (k) => { E.alpha = 1 - k; if (!S.skipping && Math.random() < 0.55) ST.fx.scraps(E.x + U.rand(-18, 18), -U.rand(20, 130), 2, { m, air: true, v: 130, col: '#fffdf4' }); if (!S.skipping && Math.random() < 0.12) S.snd('flap', 0.2, 1.5); })); yield* S.wait(2.7); E.hide(); S.cam(1200, -150, 1.2, 1.2); yield* S.wait(0.7);
        const V = S.a('neve', { x: 1200, y: -96, f: -1 }); V.pup.fx.both = true; V.pose('sad', 300); V.layer = 'front'; ice.empty = true; S.snd('ice', 0.8, 0.6); S.snd('crumble', 0.4, 1.4); yield* S.over1(2.6, (k) => { ice.open = k; V.y = -96 + 52 * U.ease.inOut(k); if (!S.skipping && Math.random() < 0.3) FX.iceBurst(1200 + U.rand(-90, 90), -U.rand(60, 320), 3, 160, 0.9); }); V.pose('think', 5); yield* S.wait(1.1); V.pose('stand', 5); yield* S.wait(0.6); yield* V.leap(-86, 380); V.f = -1; S.on([n, V], 1.35, { k: 1.4 }); yield* S.wait(1);
        yield* S.say('neve', '...Cryo?'); yield* S.wait(1.6); n.pose('stand', 3.4); n.f = -1; yield* S.wait(1.4); n.pose('hat', 5); yield* S.wait(0.8); n.pose('stand', 5); n.f = 1; yield* S.wait(0.7); yield* V.walk(1010, 110);
        yield* S.say('neve', 'You\'re all ##dark.##'); yield* S.wait(1.3);
        yield* S.say('nyx', 'It\'s late. | That\'s all.', { size: 24 }); yield* S.wait(0.5);
        yield* S.say('neve', 'Is it spring?', { pose: 'plead' }); S.wide(1060, 0.86, 1.1); V.rest(); yield* S.wait(2.2);
        yield* S.say('nyx', '...Yeah.', { size: 24 }); yield* S.wait(0.5); S.on([n, V], 1.45, { k: 1.6 });
        yield* S.say('neve', 'You ##talk## more.', { pose: 'hips' });
        yield* S.say('nyx', 'I\'ve been saving it up.'); yield* S.wait(0.4); V.pose('hugs', 6);
        yield* S.say('neve', 'I had a horrible dream. I was a lady with a book, and everybody in it kept getting crossed out.'); yield* S.wait(0.5); n.pose('crouch', 6); yield* S.wait(0.4);
        yield* S.say('nyx', 'I know. | You\'re up now.'); V.rest(); yield* S.wait(0.4); V.pose('sad', 7);
        yield* S.say('neve', 'I lost my ##mitten.##');
        yield* S.say('nyx', 'You\'ve got it ##on.##'); V.pose('hold', 9); yield* S.wait(0.9); V.pose('up', 12);
        yield* S.say('neve', '...##Oh!##'); yield* S.wait(0.3);
        // home
        n.noMirror = true; const B = beneath(S, n); B.on = 0; n.f = -1; V.f = -1; n.rest(); V.rest(); n.carry = [0, 0, 0.12, 0.2, -0.62, 0.12]; V.carry = [0, 0, 1.6, 0.2, -0.2, 0.2]; n.pup.resetRoot = V.pup.resetRoot = true; V.at(n.x + 52, 0, -1); S.cam(760, -30, 1.25, 1.2); n.go(660, 78); V.go(712, 78); yield* S.wait(1.3); B.on = 1; yield* S.until(() => !V.moving, 6); V.carry = null; V.pose('pointDown', 7); n.pose('stand', 6); yield* S.wait(0.5);
        yield* S.say('neve', 'Who\'s ##that?##'); S.cam(680, 22, 1.6, 1.3); n.pose('sad', 4); yield* S.wait(2.2);
        yield* S.say('nyx', '...', { size: 24 }); yield* S.wait(0.9);
        yield* S.say('nyx', 'That\'s my brother. | He doesn\'t say much.', { size: 24 }); yield* S.wait(0.5); V.loop('wave'); V.f = -1;
        yield* S.say('neve', 'Hello!'); yield* S.wait(0.8); V.rest(); B.own = ST.LOOPS.wave; yield* S.wait(1.6);
        yield* S.act('nyx', 'It\'s waving. NYX hasn\'t moved.', { dx: 0 }); yield* S.wait(1.8); B.own = null; n.carry = [0, 0, 0.12, 0.2, -0.62, 0.12]; V.carry = [0, 0, 1.6, 0.2, -0.2, 0.2]; n.f = V.f = -1; n.go(-300, 84); V.go(-248, 84); S.wide(720, 0.84, 0.8); yield* S.wait(3.2); yield* S.fadeOut(1.6);
        // and a long way down the mountain
        const L = S.stage('lake', { as: 'nyx', x: 200, w: 2600, z: 0.95, props: [['reeds', 760], ['shard', 1560, { k: 0.8 }], ['reeds', 1800]] }); S.q.kv = { hide: true, noShadow: true }; const Q = S.a('sikle', { x: 1130, f: -1, pose: 'shock' }), T = { k: 1 }; Q.over = (ctx, pup, JJ) => { const k = T.k; if (k <= 0.01) return; const x = JJ.hip.x, top = U.lerp(0, JJ.neck.y - 2, k); ctx.save(); shape(ctx, [x - 58, 4, x - 66, -46 * k, x - 44, top + 16 * k, x - 24, top + 2, x - 8, top + 12 * k, x + 12, top - 2, x + 36, top + 12 * k, x + 58, -52 * k, x + 70, 4], 'rgba(140,200,238,0.74)', 4, '#16305f'); shape(ctx, [x - 58, 4, x - 66, -46 * k, x - 44, top + 16 * k, x - 24, top + 2, x - 34, 4], 'rgba(222,242,255,0.6)', 0); ctx.restore(); }; void L; S.on(Q, 1.25).cut(); yield* S.fadeIn(1.1); yield* S.wait(1.2); S.snd('splash', 0.7, 1.2); S.snd('ice', 0.5, 1.6); yield* S.over1(0.5, (k) => { T.k = 1 - U.ease.in2(k); }); FX.add({ type: 'dot', x: 1130, y: -20, vx: 60, vy: -200, life: 0.6, size: 6, size1: 0, color: '150,208,242', add: false }); for (let i = 0; i < 12 && !S.skipping; i++) FX.add({ type: 'dot', x: 1130 + U.rand(-40, 40), y: -U.rand(6, 40), vx: U.rand(-160, 160), vy: -U.rand(60, 260), life: 0.6, size: 6, size1: 0, color: '150,208,242', add: false }); Q.pose('crouch', 14); yield* S.wait(0.9); Q.pose('stand', 6); yield* S.wait(0.7); Q.pose('hold', 6); yield* S.wait(1);
        yield* S.say('sikle', 'It isn\'t March.'); yield* S.wait(0.5); Q.f = 1; Q.pose('stand', 6); S.wide(1200, 0.86, 1.1); yield* S.wait(1.8); Q.pose('bow', 5); yield* S.wait(1.4);
        yield* S.say('sikle', '...Noted.', { size: 23 }); yield* S.wait(0.9); yield* S.fadeOut(1.1);
        yield* S.struck(['cryonyx'], 'He signed it himself.');
      } },
    ],
  });
  void crowd; void RAD;
})();
