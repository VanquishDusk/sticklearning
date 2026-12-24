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
        yield* S.say('nyx', 'Right. | A hundred thousand books, and one ##sister.##'); N.f = -1; N.pose('stand'); yield* S.wait(1.5);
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
        yield* S.say('errata', 'And there was a young woman asleep in the ice, and nobody was ##using## her.', { size: 24 }); yield* S.wait(0.7);
        yield* S.say('nyx', 'So he wrote ##you.## | On ##top## of her.');
        yield* S.say('errata', 'And then there was the stone. Somebody had put "Neve wakes in spring" on it, ever so nicely. And he said, no, that won\'t do. She\'s to ##keep.##'); S.on('errata', 1.8, { k: 1.4 });
        yield* S.say('errata', 'It was only one letter. | He held my hand, because it was ##shaking.##', { size: 23 }); yield* S.wait(1); S.on('nyx', 1.8, { k: 1.6 }); yield* S.wait(0.6);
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
        yield* S.say('neve', 'I had a horrible dream. | I was somebody ##else.## I had a book, and everybody in it kept getting crossed out.'); yield* S.wait(0.5); n.pose('sad', 6); yield* S.wait(0.4);
        yield* S.say('nyx', 'I know. | You\'re up now.'); V.rest(); yield* S.wait(0.4); V.pose('sad', 7);
        yield* S.say('neve', 'I\'ve lost one of my ##mittens.## | He only ever made me the two.');
        yield* S.say('nyx', 'You\'ve got it ##on.##'); V.pose('hold', 9); yield* S.wait(0.9); n.pose('stand', 6);
        yield* S.say('neve', '...Oh.', { size: 24 }); yield* S.wait(0.3);
        // home
        n.noMirror = true; const B = beneath(S, n); B.on = 0; n.f = -1; V.f = -1; n.rest(); V.rest(); n.carry = [0, 0, 0.12, 0.2, -0.62, 0.12]; V.carry = [0, 0, 0.66, 0.1, -0.2, 0.2]; n.pup.resetRoot = V.pup.resetRoot = true; V.at(n.x + 56, 0, -1); S.cam(760, -30, 1.25, 1.2); n.go(660, 78); V.go(716, 78); yield* S.wait(1.3); B.on = 1; yield* S.until(() => !V.moving, 6); V.carry = null; V.pose('pointDown', 7); n.pose('stand', 6); yield* S.wait(0.5);
        yield* S.say('neve', 'Who\'s ##that?##'); S.cam(680, 22, 1.6, 1.3); n.pose('sad', 4); yield* S.wait(2.2);
        yield* S.say('nyx', '...', { size: 24 }); yield* S.wait(0.9);
        yield* S.say('nyx', 'That\'s my brother. | He doesn\'t say much.', { size: 24 }); yield* S.wait(0.5); V.loop('wave'); V.f = -1;
        yield* S.say('neve', 'Hello!'); yield* S.wait(0.8); V.rest(); B.own = ST.LOOPS.wave; yield* S.wait(1.6);
        yield* S.act('nyx', 'It\'s waving. NYX hasn\'t moved.', { dx: 0 }); yield* S.wait(1.8); B.own = null; n.carry = [0, 0, 0.12, 0.2, -0.62, 0.12]; V.carry = [0, 0, 0.66, 0.1, -0.2, 0.2]; n.f = V.f = -1; n.go(-300, 84); V.go(-244, 84); S.wide(720, 0.84, 0.8); yield* S.wait(3.2); yield* S.fadeOut(1.6);
        // and a long way down the mountain
        const L = S.stage('lake', { as: 'nyx', x: 200, w: 2600, z: 0.95, props: [['reeds', 760], ['shard', 1560, { k: 0.8 }], ['reeds', 1800]] }); S.q.kv = { hide: true, noShadow: true }; const Q = S.a('sikle', { x: 1130, f: -1, pose: 'shock' }), T = { k: 1 }; Q.over = (ctx, pup, JJ) => { const k = T.k; if (k <= 0.01) return; const x = JJ.hip.x, top = U.lerp(0, JJ.neck.y - 2, k); ctx.save(); shape(ctx, [x - 58, 4, x - 66, -46 * k, x - 44, top + 16 * k, x - 24, top + 2, x - 8, top + 12 * k, x + 12, top - 2, x + 36, top + 12 * k, x + 58, -52 * k, x + 70, 4], 'rgba(140,200,238,0.74)', 4, '#16305f'); shape(ctx, [x - 58, 4, x - 66, -46 * k, x - 44, top + 16 * k, x - 24, top + 2, x - 34, 4], 'rgba(222,242,255,0.6)', 0); ctx.restore(); }; void L; S.on(Q, 1.25).cut(); yield* S.fadeIn(1.1); yield* S.wait(1.2); S.snd('splash', 0.7, 1.2); S.snd('ice', 0.5, 1.6); yield* S.over1(0.5, (k) => { T.k = 1 - U.ease.in2(k); }); FX.add({ type: 'dot', x: 1130, y: -20, vx: 60, vy: -200, life: 0.6, size: 6, size1: 0, color: '150,208,242', add: false }); for (let i = 0; i < 12 && !S.skipping; i++) FX.add({ type: 'dot', x: 1130 + U.rand(-40, 40), y: -U.rand(6, 40), vx: U.rand(-160, 160), vy: -U.rand(60, 260), life: 0.6, size: 6, size1: 0, color: '150,208,242', add: false }); Q.pose('crouch', 14); yield* S.wait(0.9); Q.pose('stand', 6); yield* S.wait(0.7); Q.pose('hold', 6); yield* S.wait(1);
        yield* S.say('sikle', 'It isn\'t March.'); yield* S.wait(0.5); Q.f = 1; Q.pose('stand', 6); S.wide(1200, 0.86, 1.1); yield* S.wait(1.8); Q.pose('bow', 5); yield* S.wait(1.4);
        yield* S.say('sikle', '...Noted.', { size: 23 }); yield* S.wait(0.9); yield* S.fadeOut(1.1);
        yield* S.struck(['cryonyx'], 'He signed it himself.');
      } },
    ],
  });
  // =====================================================================
  // 12: THE LAST ONE STANDING
  // =====================================================================
  const P0 = SL.P, UPLOOK = P0(-0.06, -0.36, 0.5, 0.5, 0.42, 0.9, 0.2, -0.1, -0.2, -0.08), SWP = P0(0.2, 0.26, 0.66, 0.42, 0.8, 1.42, 0.24, -0.16, -0.22, -0.1), COB = '61,123,255', COBL = '169,205,255';
  const SWEEP = (o, t) => { SL.copyPose(o, SWP); const k = sin(t * 2.5); o[0] += 0.05 * k; o[2] += 0.22 * k; o[4] += 0.12 * k; };
  const hall = (empty) => [['rack', 240], ['scroll', 460, { say: '背' }], ['pillar', 650, { lamp: 1 }], ['gong', 870, { empty }], ['pillar', 1190, { h: 214 }], ['pillar', 1690, { lamp: 1 }], ['gate', 2230]];
  const prop = (S, nm) => S.m.arena.props.find((q) => q.n === nm) || {};
  /** for the petals. lean: where it's been stood */
  const broom = (S, a) => ST.ent(S.m, { layer: 'front', lean: null, draw(ctx) {
    let x0, y0, x1; if (this.lean !== null) { x0 = this.lean; y0 = -132; x1 = this.lean + 30; } else { const J = a.pup.J, L = Math.hypot(J.hF.x - J.hB.x, J.hF.y - J.hB.y) || 1; let dx = (J.hF.x - J.hB.x) / L, dy = (J.hF.y - J.hB.y) / L; if (dy < 0.5) { dx = 0.5 * a.f; dy = 0.87; } x0 = J.hB.x - dx * 30; y0 = J.hB.y - dy * 30; x1 = J.hF.x - (dx * J.hF.y) / dy; }
    const an = Math.atan2(-y0, x1 - x0); line(ctx, [x0, y0, x1, -4], 8, INK); line(ctx, [x0, y0, x1, -4], 4, '#c99a68'); ctx.save(); ctx.translate(x1, 0); ctx.rotate(an - Math.PI / 2); shape(ctx, [-6, -34, 6, -34, 19, 1, -19, 1], '#e2c27a', 3.6); line(ctx, [-8, -25, 8, -25], 3.4, '#a5442f'); for (const u of [-9, -2, 6]) line(ctx, [u * 0.5, -20, u, -2], 1.6, 'rgba(28,27,31,0.5)'); ctx.restore();
  } });
  /** what she was hung up with, or what's left of it */
  const threads = (S, a) => ST.ent(S.m, { layer: 'front', v: 0, px: a.x, draw(ctx) { if (a.gone || this.off) return; const J = a.pup.J; this.v = U.damp(this.v, (a.x - this.px) * 60, 5, 1 / 60); this.px = a.x; [J.hF, J.hB, J.eF, J.eB].forEach((p, i) => { const sx = U.clamp(-this.v * 0.14, -46, 46) + sin(this.t * 2 + i) * 5, y1 = Math.min(p.y + 48 + i * 9, 1); for (const [w, c] of [[5, INK], [2.6, i % 2 ? RED : '#c79bff']]) { pen(ctx, w, c); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + sx * 0.2, (p.y + y1) / 2, p.x + sx, y1); ctx.stroke(); } }); } });
  /** the seven of them, the way she draws them in the air. n: how many are up, broke: how many aren't any more */
  const LOCKS = [
    (x) => shape(x, [-9, 17, -12, -1, -19, -7, -15, -12, -7, -5, -9, -19, -3, -20, -1, -7, 3, -21, 9, -19, 7, -5, 13, -14, 18, -10, 11, 5, 9, 17], '#ffffff', 2.4),
    (x) => { pen(x, 5, '#8fe08a'); x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * 0.36, r = 2 + i * 0.46; x.lineTo(Math.cos(a) * r, sin(a) * r); } x.stroke(); },
    (x) => { const L = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 9 : 21; L.push(Math.cos(a) * r, sin(a) * r); } shape(x, L, '#ffd04a', 2.6); },
    (x, t) => { const k = Math.floor(t * 14); for (const [d, c] of [[-2.4, '#ff3b6b'], [2.4, '#29d3d3'], [0, '#ffffff']]) { const L = []; for (let i = 0; i < 9; i++) L.push(-20 + i * 5 + d, SL.Doodle.rnd(i, k) * 15); line(x, L, 3, c); } },
    (x) => { pen(x, 5, '#ffffff'); x.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, d = 1 + sin(a) * sin(a); x.lineTo((21 * Math.cos(a)) / d, (21 * sin(a) * Math.cos(a)) / d); } x.stroke(); },
    (x) => { line(x, [-15, 15, 14, -14], 4, '#ffffff'); disc(x, 15, -15, 4, null, 2.6, '#ffffff'); pen(x, 2.6, '#ff9be8'); x.beginPath(); x.moveTo(15, -15); x.bezierCurveTo(30, 6, 4, 2, 10, 18); x.stroke(); },
    (x) => { disc(x, 0, 0, 13, null, 4, '#5b95ff'); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; line(x, [Math.cos(a) * 8, sin(a) * 8, Math.cos(a) * 21, sin(a) * 21], 4, '#5b95ff'); } },
  ];
  const locks = (S, X, Y) => ST.ent(S.m, { layer: 'front', n: 0, broke: 0, a: 1, L: LOCKS.map(() => ({ k: 0, b: 0 })), update(dt) {
    this.t += dt; this.a = U.damp(this.a, this.off ? 0 : 1, 4, dt); if (this.off && this.a < 0.02) this.dead = true;
    this.L.forEach((q, i) => { q.k = U.damp(q.k, i < this.n ? 1 : 0, 6, dt); if (i < this.broke && !q.b) { q.b = 0.001; const [x, y] = this.where(i); S.snd('shatter', 0.7, 0.8 + i * 0.08); S.snd('taiko', 0.6, 1 - i * 0.05); S.shake(5); if (!S.skipping) FX.sparks(x, y, 12, '199,155,255', -Math.PI / 2, 3, 340); } if (q.b) q.b += dt; });
  }, where: (i) => [X + (i - 3) * 94, Y + 11 * (i - 3) * (i - 3)], draw(ctx) {
    this.L.forEach((q, i) => {
      if (q.k < 0.02) return; const [x, y] = this.where(i), b = Math.min(1, q.b / 1.1), s = U.ease.outBack(Math.min(1, q.k)), one = (dx, dy, r, a) => { ctx.save(); ctx.globalAlpha = this.a * a; ctx.translate(x + dx, y + dy + 3 * sin(this.t * 1.7 + i)); ctx.rotate(r); ctx.scale(s, s); disc(ctx, 0, 0, 36, 'rgba(22,12,38,0.88)', 8, INK); disc(ctx, 0, 0, 36, null, 4.4, i === 6 ? '#5b95ff' : '#c79bff'); LOCKS[i](ctx, this.t); ctx.restore(); };
      if (!q.b) { one(0, 0, 0, 1); return; } ctx.save(); ctx.globalAlpha = this.a * 0.55; ctx.setLineDash([7, 8]); disc(ctx, x, y + 3 * sin(this.t * 1.7 + i), 36, null, 3, '#8d7ab0'); ctx.setLineDash([]); ctx.restore(); if (b >= 1) return;
      for (const d of [-1, 1]) { ctx.save(); ctx.beginPath(); const e = 80 * d; ctx.moveTo(x + d * b * 30, y - 90 + b * b * 160); ctx.lineTo(x + d * b * 30 - 8, y - 12 + b * b * 160); ctx.lineTo(x + d * b * 30 + 8, y + 10 + b * b * 160); ctx.lineTo(x + d * b * 30, y + 90 + b * b * 160); ctx.lineTo(x + d * b * 30 + e, y + 90 + b * b * 160); ctx.lineTo(x + d * b * 30 + e, y - 90 + b * b * 160); ctx.closePath(); ctx.clip(); one(d * b * 30, b * b * 160, 0, 1 - b); ctx.restore(); }
    });
  } });
  /** the ring that goes in and out with him, and which button it is */
  const breath = (S, a) => ST.ent(S.m, { layer: 'front', k: 0, r: 0, rt: 0, say: '', left: -1, dull: 0, update(dt) { this.t += dt; this.k = U.damp(this.k, this.off ? 0 : 1, 7, dt); this.r = U.damp(this.r, this.rt, 4.4, dt); this.dull = Math.max(0, this.dull - dt * 3); if (this.off && this.k < 0.02) this.dead = true; }, draw(ctx) {
    if (this.k < 0.02) return; const x = a.x, y = a.y - 54, R = 62 + 58 * this.r + (this.dead0 ? 0 : 3 * sin(this.t * 3)); ctx.save(); ctx.globalAlpha = this.k * 0.85; disc(ctx, x, y, R, null, 7, 'rgba(20,16,34,0.55)'); disc(ctx, x, y, R, null, 3, '#fbf5ea'); ctx.globalAlpha = this.k * 0.3; disc(ctx, x, y, 120, null, 2, '#fbf5ea'); ctx.globalAlpha = this.k;
    if (this.say) { const touch = SL.Input.touchMode, T = touch ? 'TAP' : 'J', kw = touch ? 70 : 44, b = this.dead0 ? 0 : 3 * abs(sin(this.t * 6)), Y = y - 172; ctx.font = '700 34px ' + F.FELL; const w = ctx.measureText(this.say).width, X = x - (w + kw + 16) / 2; ctx.globalAlpha = this.k * (this.dead0 ? 0.62 - 0.3 * this.dull : 1); rect(ctx, X, Y - 22 + b, kw, 44, '#fffdf4', 4); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.font = '700 28px ' + UI.FONT2; ctx.fillText(T, X + kw / 2, Y + 10 + b); ctx.font = '700 34px ' + F.FELL; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText(this.say, X + kw + 16, Y + 11); ctx.fillStyle = '#fbf5ea'; ctx.fillText(this.say, X + kw + 16, Y + 11); }
    if (this.left >= 0) for (let i = 0; i < 5; i++) disc(ctx, x + (i - 2) * 22, y - 128, 6, i < this.left ? '#fbf5ea' : 'rgba(20,16,34,0.6)', 3); ctx.restore();
  } });
  /** down, and then not. n: how many breaths it takes. o: { left: how many more times he's got in him, slow } */
  const getUp = function* (S, n, o) {
    o = o || {}; const m = S.m; m.hold(); S.barT = 1; const a = S.a('shin'), stance = a.def.poses.idle; a.to = null; a.air = false; a.y = 0; a.vx = 0; a.pose('lie', 300); S.on(a, 1.5, { k: 5, dy: 22 }); const R = breath(S, a), press = function* () { while (!S.tap() && !S.skipping) yield; }; R.left = o.left === undefined ? -1 : o.left; yield* S.wait(o.slow ? 1.2 : 0.45);
    for (let i = 0; i < n; i++) { R.say = 'BREATHE'; R.rt = 0; yield* press(); R.rt = 1; S.snd('flap', 0.5, 0.5 + 0.05 * i); a.pose(i < n - 1 ? 'floor' : 'knees', o.slow ? 3 : 5); yield* S.wait(o.slow ? 0.9 : 0.36); R.rt = 0; S.snd('whoosh', 0.16, 0.5); yield* S.wait(o.slow ? 0.8 : 0.2); }
    R.say = 'STAND'; yield* press(); R.off = true; a.pose('kneel', 9); yield* S.wait(o.slow ? 0.8 : 0.16); a.pose(stance, o.slow ? 5 : 12); S.snd('taiko', 0.9, 1.1); if (!S.skipping) { FX.dust(a.x, 0, 7); FX.ring(a.x, -4, { r0: 20, r1: 190, life: 0.4, color: '251,245,234', w: 7, flat: 0.3 }); } yield* S.wait(o.slow ? 0.9 : 0.3);
  };
  /** somebody's body, that'll stay how it is */
  const fixed = (a, p) => { a.pose(p || a.def.poses.idle, 300); a.pup.resetRoot = true; a.pup.place(a.x, 0, a.f, true); a.pup.update(1 / 60); a.update = () => {}; return a; };
  /** the sword nobody knows the owner of, stood on its point */
  ST.planted = (ctx, x, top, bot) => { ctx.save(); ctx.translate(x, top); const h = bot - top; rect(ctx, -7, -8, 14, 74, '#5a1a22', 4); for (let i = 0; i < 6; i++) line(ctx, [-6, 4 + i * 10, 6, 10 + i * 10], 2, 'rgba(28,27,31,0.55)'); disc(ctx, 0, -12, 10, '#8d8b93', 4); shape(ctx, [-30, 66, -30, h - 58, 4, h, 26, h - 18, 30, h - 40, 30, 200, 22, 192, 30, 184, 30, 66], '#8e8c96', 5); ctx.save(); ctx.beginPath(); ctx.rect(10, 68, 20, h - 100); ctx.clip(); ctx.fillStyle = '#d9d6de'; ctx.fillRect(12, 68, 9, h - 110); ctx.restore(); line(ctx, [-12, 120, -8, 190], 3, 'rgba(28,27,31,0.3)'); line(ctx, [-4, 240, -9, 290], 3, 'rgba(28,27,31,0.3)'); rect(ctx, -40, 54, 80, 18, '#6b6973', 4.4); for (const X of [-28, 0, 28]) disc(ctx, X, 63, 3, INK); ctx.restore(); };
  /** and where it's been left. r: how far over it leans */
  ST.sword = (S, x, o) => ST.ent(S.m, Object.assign({ layer: 'back', x, y: 0, r: 0.07, draw(ctx) { ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.r); ctx.scale(0.5, 0.5); ST.planted(ctx, 0, -372, 16); ctx.restore(); } }, o));
  const cobalt = (S, x, y, n) => { if (S.skipping) return; FX.ring(x, y, { r0: 14, r1: 200, life: 0.34, color: COB, w: 11 }); FX.ring(x, y, { r0: 8, r1: 120, life: 0.24, color: COBL, w: 6 }); FX.sparks(x, y, n || 14, COBL, -Math.PI / 2, 3, 520); };

  const red = (S, x, y, d, n, pw) => { if (!S.skipping && SL.Gore) SL.Gore.spray(x, y, d, n, pw || 1); };
  /** what he does to people. The head comes off, he has a look at it, and then he closes his hand (BLOOD off: it's only their neck) */
  const wring = function* (S, b, a) {
    const BK = SL.BringerKit, KB = BK.K, gory = !S.skipping && SL.Gore && SL.Gore.on(), hd = { on: 0, sq: 0 }; b.pose(KB.pull, 14); S.snd('creak', 1, 0.8);
    yield* S.over1(0.85, (k) => { b.shake = 1.6 * k; a.shake = 2.4 * k; a.pose(Math.floor(k * 9) % 2 ? BK.DANGLE2 : BK.DANGLE, 30); if (!S.skipping) S.shake(1 + 4 * k); if (k > 0.55 && Math.random() < 0.3) red(S, a.pup.J.neck.x, a.pup.J.neck.y, 0, 2, 0.5); }); b.shake = a.shake = 0;
    if (!gory) { S.snd('crunch', 1.4, 0.7); S.snd('snap', 1); S.shake(16); a.pose('slump', 30); yield* S.wait(0.7); b.pose(KB.flick, 20); a.fly(-40, -40, 0); yield* S.until(() => !a.air, 2); yield* S.wait(0.6); return; }
    const N = a.pup.J.neck, body = { def: a.def, pup: a.pup }, HD = ST.ent(S.m, { layer: 'front', draw(ctx) { if (!hd.on) return; const J = b.pup.J; BK.looseHead(ctx, J.hF.x, J.hF.y - 9 * J.s, body, J.s, hd.sq, hd.sq, 0.08 * sin(this.t * 3) + (hd.sq ? U.rand(-0.05, 0.05) : 0)); disc(ctx, J.hF.x, J.hF.y, 4.4 * J.s, INK, 1.6, '#3d7bff'); } });
    a.kv = { headless: true }; hd.on = 1; red(S, N.x, N.y, 0, 44, 1.5); red(S, N.x, N.y, b.f, 18, 1.2); S.snd('splat', 1.3); S.snd('crunch', 1.1); S.snd('heavy', 0.8, 0.7); S.shake(20); a.fly(b.f * 70, -50, 0); let u = 0; S.fork((function* () { while (u < 1.7) { u += S.dt; const J = a.pup.J; if (Math.random() < 0.55 * (1 - u / 1.7)) red(S, J.neck.x, J.neck.y, 0, 2, 0.8); yield; } })());
    yield* S.wait(0.7); b.pose(KB.hold, 7); S.on(b, 1.9, { k: 3 }); yield* S.wait(1); b.pose(KB.squeeze, 14); S.snd('creak', 1.2, 0.7); yield* S.over1(0.55, (k) => { hd.sq = k; b.shake = 2 * k; }); b.shake = 0; hd.on = 0; HD.dead = true; const h = b.pup.J.hF; red(S, h.x, h.y, 0, 46, 1.6); if (SL.Gore.bits) SL.Gore.bits(h.x, h.y, b.f, 6, ['#cf101d', '#8d0a14'], true); S.snd('crunch', 1.5, 0.8); S.snd('splat', 1.2, 0.8); cobalt(S, h.x, h.y, 12); S.shake(24); yield* S.wait(0.6); b.pose(KB.flick, 30); red(S, h.x, h.y, b.f, 9, 0.8); S.snd('whoosh', 0.6); yield* S.wait(0.6);
  };
  /** nine hundred years of it, sewn across the sky. p: how much of it she's pulled out so far; to: whose hands it's coming down into */
  const seam = (S, o) => ST.ent(S.m, Object.assign({ layer: 'back', p: 0, a: 1, to: null, slack: 0, update(dt) { this.t += dt; if (this.up) this.a = Math.min(1, this.a + dt * 1.4); }, y: (x) => -412 + 30 * sin((x - 500) / 310) + 9 * sin(x / 83), draw(ctx) {
    const x0 = 420, x1 = 2620, X = x0 + (x1 - x0) * this.p, y = this.y; ctx.save(); ctx.globalAlpha = this.a;
    if (this.p > 0.01) { const up = [], dn = []; for (let x = x0; x <= X + 1; x += Math.max(12, (X - x0) / 40)) { const w = 46 * Math.pow(Math.max(0, sin(Math.PI * U.clamp((x - x0) / Math.max(1, X - x0), 0, 1))), 0.6) * Math.min(1, this.p * 1.6) * (1 + 0.1 * sin(x / 31 + this.t * 1.7)); up.push(x, y(x) - w); dn.unshift(x, y(x) + w * 0.86); } const Q = up.concat(dn); shape(ctx, Q, '#1a0a30', 13, 'rgba(199,155,255,0.35)'); shape(ctx, Q, null, 4, '#ff9be8'); for (let i = 0; i < 26; i++) { const x = x0 + ((i + 0.5) / 26) * (x1 - x0); if (x < X - 40) disc(ctx, x, y(x) + 16 * SL.Doodle.rnd(i, 3), 1.3 + 1.1 * abs(sin(this.t * 1.6 + i)), i % 3 ? '#ffffff' : '#c79bff', 0); } }
    for (let i = 0; i < 44; i++) { const x = x0 + (i + 0.5) * ((x1 - x0) / 44); if (x < X) continue; const Y = y(x); for (const [w, c] of [[8, INK], [4, i % 2 ? '#ff9be8' : '#c79bff']]) { line(ctx, [x - 13, Y - 17, x + 13, Y + 17], w, c); line(ctx, [x + 13, Y + 17, x + 37, y(x + 37) - 17], w * 0.6, c); } }
    if (this.to) { const J = this.to.pup.J, top = Math.max(x0 + 8, X); [J.hF, J.hB].forEach((h, i) => { const s = (50 + 30 * i) * (this.slack || 1); for (const [w, c] of [[6.4, INK], [3.2, i ? '#c79bff' : '#ff9be8']]) { pen(ctx, w, c); ctx.beginPath(); ctx.moveTo(top - i * 10, y(top)); ctx.quadraticCurveTo((top + h.x) / 2, (y(top) + h.y) / 2 + s + 5 * sin(this.t * 6 + i), h.x, h.y); ctx.stroke(); } }); for (let i = 0; i < 4 + Math.floor(this.p * 10); i++) { const a = i * 2.4; pen(ctx, 3, i % 2 ? '#ff9be8' : '#c79bff'); ctx.beginPath(); ctx.ellipse(this.to.x + 26 * Math.cos(a), -5 - (i % 5) * 3, 20 + (i % 3) * 8, 5, 0.2 * sin(a), 0, Math.PI * 2); ctx.stroke(); } }
    ctx.restore();
  } }, o));
  /** hand over hand */
  const HAUL = (o, t) => { const A = SL.Kurtora.K.reach, B = SL.Kurtora.K.fist, u = 0.5 + 0.5 * sin(t * 5.2); for (let i = 0; i < SL.NP; i++) o[i] = A[i] + (B[i] - A[i]) * u; };
  /** the same thread, when there's a whole sky of it. L: where it's got hold of him ({ hF, hB, neck, fF, fB }: 0..1, how far down it's come) */
  const strings = (S, k, b) => ST.ent(S.m, { layer: 'front', L: {}, hum: 0, grab(...ids) { for (const i of ids) this.L[i] = this.L[i] || 0.001; S.snd('zip', 0.6, 1.2); S.snd('snap', 0.8, 0.9); }, drop(i) { delete this.L[i]; }, update(dt) { this.t += dt; this.hum = Math.max(0, this.hum - dt * 1.3); for (const i in this.L) this.L[i] = Math.min(1, this.L[i] + dt * 9); }, draw(ctx) {
    const J = b.pup.J, H = k.pup.J, top = S.m.cam.view().y0 - 40, ids = ['hF', 'neck', 'fF', 'hB', 'fB']; let n = 0; ids.forEach((id, i) => {
      const q = this.L[id]; if (!q) return; n++; const p = J[id], X = b.x + (i - 2) * 62, Y = U.lerp(top, p.y, q), x = U.lerp(X, p.x, q), w = (4 + 15 * this.hum) * sin(this.t * 34 + i * 2); for (const [lw, c] of [[7, INK], [3.6, i % 2 ? '#ff9be8' : '#c79bff']]) { pen(ctx, lw, c); ctx.beginPath(); ctx.moveTo(X, top); ctx.quadraticCurveTo((X + x) / 2 + w, (top + Y) / 2, x, Y); ctx.stroke(); } if (q >= 1) { disc(ctx, p.x, p.y, id === 'neck' ? 7 : 6, null, 6, INK); disc(ctx, p.x, p.y, id === 'neck' ? 7 : 6, null, 3, '#ff9be8'); }
    });
    if (n) [H.hF, H.hB].forEach((h, i) => { for (const [lw, c] of [[6, INK], [3, i ? '#ff9be8' : '#c79bff']]) line(ctx, [h.x, h.y, k.x + (i ? -46 : 30), top], lw, c); });
  } });
  /** somebody who hasn't got all of their arms any more. Gives back the set of the ones that are gone ('F', 'B') */
  const maim = (b) => {
    const G = new Set(), d = b.def.decor, p = b.pup, dr = p.draw; p.def = Object.assign({}, b.def, { decor: Object.assign({}, d, { front(x, q, J, a) { if (G.size > 1) return; const h = G.has('F') ? J.hB : G.has('B') ? J.hF : null; d.front(x, q, h ? Object.assign({}, J, { hF: h, hB: h }) : J, a); } }) });
    p.draw = function (x, o) { const J = this.J; for (const g of G) for (const j of ['e' + g, 'h' + g]) { J[j].x = J.sh.x; J[j].y = J.sh.y; } dr.call(this, x, o); }; return G;
  };

  /** halfway through: he stops playing. Then she sews her hand back together, and pulls the rest of the sky down on the end of it */
  const enough = function* (S, k, c, SM) {
    const m = S.m, KB = SL.BringerKit.K, KK = SL.Kurtora.K, x = U.clamp(k.x, 1480, 1660), hd = () => k.pup.J.head; FX.reset(); S.goal = null; k.at(x, 0, 1); c.at(x + 66, 0, -1); k.pose(KK.a1, 300); c.pose(KB.reach, 300); S.on([k, c], 1.85, { dy: -8 }).cut(); S.fadeA = 1; S.fadeK = 6; S.fadeT = 0; S.snd('clang', 1.1, 0.6); S.shake(12); cobalt(S, x + 34, -92, 10); yield* S.wait(0.7);
    yield* S.say('bringer', 'That\'s the hand you ##sewed## it with.'); c.pose(KB.squeeze, 9); S.snd('creak', 1.2, 0.8); yield* S.over1(0.75, (u) => { k.shake = 2.6 * u; c.shake = u; if (!S.skipping) S.shake(1 + 4 * u); }); k.shake = c.shake = 0; { const h = k.pup.J.hF; red(S, h.x, h.y, 0, 26, 1.1); } S.snd('crunch', 1.5, 0.7); S.snd('snap', 1.1); S.shake(16); k.pose('hurt', 50); S.bark('kurtora', '**AAAGH!**', { hold: 0.7, size: 38 }); yield* S.wait(0.75);
    // three, and then the floor
    for (const [i, p] of [KB.hook, KB.slug || KB.straight, KB.hook].entries()) { c.pose(KB.hookW, 60); yield* S.wait(0.09); c.pose(p, 120); const h = hd(); S.snd('heavy', 1.2, 0.85 - 0.08 * i); S.snd('crunch', 0.6, 1.2); red(S, h.x, h.y, i % 2 ? 1 : -1, 16, 1.2); k.pose(i % 2 ? 'shock' : 'hurt', 90); k.x -= 12; c.x -= 12; S.shake(15 + 3 * i); if (!S.skipping) { m.hitstop = 0.05; FX.sparks(h.x, h.y, 8, COBL, Math.PI, 1.4, 420); } yield* S.wait(0.24); }
    c.pose(KB.choke, 60); k.hover = true; k.f = 1; k.pose(SL.BringerKit.DANGLE, 60); k.at(c.x - 54, -40, 1); S.wide(x, 1.18, 6); yield* S.wait(0.3);
    for (let i = 0; i < 3; i++) { c.pose(KB.liftUp, 50); yield* S.over1(0.13, (u) => { k.y = -40 - 60 * u; }); c.pose(KB.slamDown, 100); yield* S.over1(0.06, (u) => { k.y = -100 * (1 - u); }); k.y = 0; k.pose('lie', 300); S.snd('quake', 1, 1 - 0.1 * i); S.snd('heavy', 1.2, 0.7); S.snd('crunch', 1, 0.8); red(S, k.x, -12, -1, 14, 1.2); red(S, k.x, -12, 1, 14, 1.2); S.shake(18 + 5 * i); if (!S.skipping) { m.hitstop = 0.05; FX.rockBurst(k.x, -4, 10 + 4 * i, 460, 0.9, 0); FX.decal(k.x, 0, 110 + 40 * i, 'crack', 40); FX.dust(k.x, 0, 8); } yield* S.wait(0.2); }
    yield* S.wait(0.5); c.pose(KB.liftUp, 14); k.pose(SL.BringerKit.DANGLE2, 20); yield* S.over1(0.3, (u) => { k.y = -70 * u; }); k.hover = false; c.pose(KB.hook, 90); S.snd('whoosh', 1.1, 0.7); S.snd('heavy', 1.2, 0.6); cobalt(S, k.x, -90, 24); S.shake(20); k.fly(-1650, -430, -13); S.wide(1240, 0.98, 5); yield* S.until(() => !k.air || k.x < 1000, 1.4); if (k.x < 990 || S.skipping) k.at(990, 0, 1); k.vx = 0; k.spin = 0; k.air = false; k.y = 0; k.pose('lie', 40); prop(S, 'gong').hit = 1; S.snd('gong', 1.5, 0.75); S.snd('crumble', 0.8); S.shake(18); c.rest(8); yield* S.wait(0.9);
    S.bark('fern', 'Get ##UP!##', { hold: 1 }); yield* S.wait(0.5); let on = true; S.fork((function* () { let u = 0; while (on) { u += S.dt; if (u > 0.62 && c.moving) { u = 0; S.snd('bass', 0.9, 0.45); S.shake(4); if (!S.skipping) FX.ring(c.x, -2, { r0: 10, r1: 130, life: 0.5, color: COB, w: 6, flat: 0.25 }); } yield; } })()); c.go(1380, 112); yield* S.wait(0.8);
    yield* S.say('bringer', 'Nine hundred years I waited for ##this.## | I wanted it to be ##longer.##'); k.f = 1; k.pose('floor', 4); S.on(k, 1.75, { k: 2, dy: 16 }); yield* S.wait(1);
    // her own thread, her own teeth
    yield* S.act('kurtora', 'Her sewing hand won\'t shut. She holds it up and has a look at it.'); k.pose('knees', 6); yield* S.wait(0.3); const pup = k.pup, ST1 = ST.ent(m, { layer: 'front', n: 0, draw(ctx) { if (this.n <= 0) return; const J = pup.J, h = J.hF, e = J.eF, a = Math.atan2(h.y - e.y, h.x - e.x), s = J.s; ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(a); for (let i = 0; i < Math.min(5, this.n); i++) { const X = (3 - i * 4.6) * s; for (const [w, c2] of [[4.2, INK], [2.3, i % 2 ? '#c79bff' : '#ff9be8']]) line(ctx, [X - 1.6 * s, -5 * s, X + 1.6 * s, 5 * s], w * s * 0.8, c2); } ctx.restore(); if (this.n < 5) { const H = J.head; for (const [w, c2] of [[4.6, INK], [2.4, '#ff9be8']]) line(ctx, [h.x, h.y, H.x + 5 * k.f, H.y + 3], w, c2); } } }); k.pose(KK.hush, 9);
    for (let i = 1; i <= 5; i++) { ST1.n = i; S.snd('zip', 0.7, 0.9 + 0.12 * i); k.shake = 1.4; yield* S.wait(0.1); k.shake = 0; yield* S.wait(0.2); } k.pose('kneel', 8); S.snd('snap', 0.6, 1.5); yield* S.wait(0.4);
    yield* S.say('kurtora', 'I\'ve sewn up ##worse.##', { size: 28 }); k.pose('fist', 6); S.snd('taiko', 1, 0.9); yield* S.wait(0.5); S.on([k, c], 1.05, { k: 2.4, dy: -50 });
    yield* S.say('bringer', 'Good. | ##Again.##'); k.pose(KK.raise, 12); SM.to = { pup, get x() { return pup.J.hF.x; } }; SM.slack = 0.5; k.glow = 1.8; S.snd('ultStart', 1.1, 0.7); S.snd('creak', 1.2, 0.5); if (!S.skipping) { FX.ring(k.x, -70, { r0: 20, r1: 380, life: 0.6, color: '199,155,255', w: 15 }); FX.ring(k.x, -70, { r0: 10, r1: 230, life: 0.45, color: '255,155,232', w: 9 }); FX.dust(k.x, 0, 14); } S.shake(12); yield* S.wait(0.7);
    yield* S.say('kurtora', 'You want the one who sewed it ##SHUT?## | ##HERE SHE IS!##', { size: 34, hold: 0.3 }); c.pose(KB.nova, 30); S.snd('boom', 1, 0.8); cobalt(S, c.x, -70, 30); S.shake(18); yield* S.wait(0.5); on = false;
  };

  ST.add({
    id: 'standing', name: 'THE LAST ONE|STANDING', kanji: '背', col: '#2f7bff', who: ['shin', 'kurtora'], nine: true,
    note: 'there\'s a place up north with no roof. i counted who\'s left. it didn\'t take long. | the door\'s open.',
    after: 'the big one\'s dead. kurtora took him to bits. i\'m not sorry. he took bigsword and shin with him. | then the man with the pen did everybody else, in one line. | he couldn\'t get shin. i tried it as well, just now, in here. it won\'t go through him. you can\'t cross out somebody who\'s finished.',
    lost: [{ id: 'bigsword', stand: 1 }, { id: 'shin', stand: 1 }, 'fern', 'sikle', 'masque', 'kurtora', 'nyx', 'solis'],
    parts: [
      { id: 'a', name: 'No roof', *run(S) {
        yield* S.card();
        const m = S.stage('dojo', { as: 'shin', x: 1420, z: 0.95, props: hall(1) }), N = S.a('shin', { x: 1420, f: 1 }), B = broom(S, N); N.loop(SWEEP); S.wide(1420, 0.92).cut(); yield* S.fadeIn(1.2);
        yield* S.tell('there\'s a place up north with no roof, and the door left open. people have started turning up. nobody told them to.'); S.on(N, 1.45, { k: 1.2 }); yield* S.wait(1.6); N.pose(UPLOOK, 5); yield* S.wait(0.6);
        yield* S.say('shin', 'They fall faster than I can sweep.'); yield* S.wait(0.6);
        yield* S.say('shin', 'Good.'); N.loop(SWEEP); yield* S.wait(1.3);
        const V = S.a('scrap', { extra: true, def: ST.markDef('scrap'), x: 2600, f: -1 }); V.go(2130, 170); S.snd('splat', 0.4, 0.8); S.wide(1820, 0.95, 2); yield* S.until(() => !V.moving, 4); N.rest(); yield* S.wait(0.3); B.lean = 1208; yield* N.walk(1780, 190); N.pose('bow', 8); yield* S.wait(0.8); N.rest(); S.on([N, V], 1.15);
        yield* S.say('shin', 'The door\'s open. | You don\'t have to break it.'); V.pose('up', 14); S.snd('screech', 0.5, 1.3); for (let i = 0; i < 4; i++) { ST.fx.puddle(m, 1960 + i * 130, 0, 2, 46); yield* S.wait(0.12); } yield* S.wait(0.4);
        yield* S.say('shin', '...No. | All right.'); S.out('scrap'); m.foe('scrap', { x: 2130, how: 'here' });
        yield* S.wave(['caret', 'scrap', 'strike', 'dagger', 'scrap', 'bracket'], { max: 4, at: 1760, w: 1240, goal: 'SEE THEM OUT', tick: during(S, [[3, 'shin', 'Your balance was wrong.'], [10, 'shin', 'You rushed.']]) });
        // two of them, and one of them's doing the walking
        let n = S.a('shin'); n.f = 1; const k = S.a('kurtora', { x: 2706, f: -1 }), M = S.a('masque', { x: 2764, f: -1 }), T = threads(S, k); S.stitch('kurtora'); k.go(2070, 130); M.go(2136, 130); n.go(1760, 200); S.wide(1960, 0.98, 1.8); S.snd('flap', 0.4, 0.9); yield* S.until(() => !M.moving, 7); k.pose('slouch'); M.rest(); n.f = 1; S.on([k, M, n], 1.12);
        yield* S.say('masque', 'Sorry! Sorry. Is this the one with no ##roof?##'); n.pose(UPLOOK, 6); yield* S.wait(0.9); n.rest();
        yield* S.say('masque', '...Yes. All right.', { pose: 'think' }); M.f = 1; yield* S.wait(0.2);
        yield* S.say('masque', 'There are some people behind us. I don\'t think they\'ve got ##tickets.##'); k.go(760, 120); S.ally('masque', { dmg: 0.4 });
        yield* S.wave(['strike', 'ellipsis', 'scrap', 'dagger', 'pilcrow', 'caret', 'bracket', 'strike', 'asterisk'], { max: 5, at: 1760, w: 1300, goal: 'NOBODY GETS IN WITHOUT WIPING THEIR FEET', tick: during(S, [[4, 'masque', 'Exit\'s ##that## way!'], [12, 'shin', 'Again.']]) });
        // letting somebody down
        yield* S.fadeOut(0.35); FX.reset(); n = S.a('shin'); n.at(1290, 0, 1); n.rest(300); const M2 = S.a('masque'); M2.at(1496, 0, -1); M2.rest(300); k.at(1410, 0, -1); k.pose('slump', 300); S.on([n, k, M2], 1.25).cut(); S.fadeK = 2.4; S.fadeT = 0; yield* S.wait(0.5);
        yield* S.say('masque', 'I found her hung up over an empty house. On about forty ##ropes.##');
        yield* S.say('shin', 'You cut them.');
        yield* S.say('masque', 'Oh, no. You never ##cut## somebody down. They ##fall.## | You let them down a little bit at a time, and you don\'t look at your hands.', { pose: 'hold' }); yield* S.wait(0.3);
        yield* S.say('masque', 'Eleven years I did that. Nobody ever asked me how.', { pose: 'stand' }); S.on('kurtora', 1.7); k.pose('fist', 14); yield* S.wait(0.5);
        yield* S.act('kurtora', 'She has a great deal to say. She\'s had nine days to think of it.'); k.pose('slump', 6); n.pose(UPLOOK, 6); n.f = 1; S.on([n, k], 1.2);
        yield* S.say('shin', 'You can come down now.');
        yield* S.say('masque', '...Me?', { pose: 'shrug' });
        yield* S.say('shin', 'Him. He\'s been on my wall since Tuesday.'); M2.rest(); n.rest(); yield* S.wait(0.4); const I = S.a('sikle', { x: 1620, y: -640, f: -1 }); I.air = true; I.vy = 900; S.snd('whoosh', 0.6); M2.f = 1; yield* S.until(() => I.y >= 0, 2); I.at(1620, 0, -1); I.pose('crouch', 40); S.snd('land', 0.4); M2.pose('shock', 14); S.on([k, I], 1.2); yield* S.wait(0.5); I.pose('stand', 7);
        yield* S.say('sikle', '...Noted.'); M2.go(1560, 90); M2.back = true; yield* S.wait(0.2); I.go(1476, 160); yield* S.until(() => !I.moving, 3); M2.back = false; M2.f = -1; k.f = 1; S.on([k, I], 1.7);
        yield* S.say('sikle', 'Hold still.'); k.pose('shock', 30); I.pose('fist', 24); yield* S.wait(0.35); const h = k.head; S.snd('slice', 1.1, 1.2); S.snd('ching', 0.6, 1.3); if (!S.skipping) { ST.fx.rule(m, h.x - 40, h.y + 10, h.x + 60, h.y - 14, { w: 4, grow: 0.05, life: 0.3, col: '#ffffff' }); ST.fx.scraps(h.x + 8, h.y + 4, 6, { m, air: true, v: 90, col: RED }); } k.over = null; T.off = true; I.pose('stand', 14); yield* S.wait(0.7);
        yield* S.say('sikle', 'Clean.'); k.pose('up', 16); n.pose('shock', 16); M2.pose('shock', 16); S.shake(14); S.snd('scream', 0.4, 1.2); S.snd('boom', 0.5, 1.2); S.wide(1450, 1.05, 9);
        yield* S.say('kurtora', '**NINE DAYS!**', { size: 74 }); S.on('kurtora', 1.45); n.rest(); M2.rest();
        yield* S.say('kurtora', 'Nine ##days## I\'ve hung there like ##washing,## and listened to that man be ##polite!##', { pose: 'point' });
        yield* S.say('kurtora', 'He said ##thank you## to me! With my own ##needle## in his hand!', { pose: 'shrug' }); S.on([n, k], 1.3); k.f = -1;
        yield* S.say('shin', 'Would you like to sit down?'); yield* S.wait(0.6);
        yield* S.say('kurtora', '...Yes.', { size: 24, pose: 'sad' }); k.pose('sit', 7); yield* S.wait(0.8); yield* S.fadeOut(0.5); B.lean = 566;
        // and the rest of them
        k.at(1010, 0, 1); k.pose('sit', 300); M2.at(1120, 0, 1); M2.rest(300); I.at(1690, 0, -1); I.pose('cross', 300); n.at(1880, 0, 1); n.rest(300); const Y = S.a('nyx', { x: 2640, f: -1 }), V2 = S.a('neve', { x: 2692, f: -1 }); V2.pup.fx.both = true; bare(Y); Y.carry = [0, 0, 0.12, 0.2, -0.62, 0.12]; V2.carry = [0, 0, 0.66, 0.1, -0.2, 0.2]; S.wide(2000, 1.02).cut(); S.fadeK = 2; S.fadeT = 0;
        yield* S.tell('they kept coming. he bowed to every one of them.'); Y.go(2030, 92); V2.go(2086, 92); yield* S.until(() => !V2.moving, 8); Y.rest(); V2.rest(); n.pose('bow', 8); S.on([n, Y, V2], 1.25); yield* S.wait(0.9); n.rest(); V2.go(1970, 130); yield* S.until(() => !V2.moving, 3);
        yield* S.say('neve', 'What ##is## this place?');
        yield* S.say('shin', 'It was a school.');
        yield* S.say('neve', 'What did you ##teach?##', { pose: 'think' });
        yield* S.say('shin', 'Standing still.'); V2.pose('hips', 9);
        yield* S.say('neve', 'I\'ve just done a hundred ##years## of that.');
        yield* S.say('nyx', 'She\'s ##very## good at it.', { pose: 'shrug' }); Y.rest(); yield* S.wait(0.3);
        yield* S.say('shin', 'Then I\'d be glad of a lesson.', { pose: 'bow' }); yield* S.wait(0.3); V2.pose('bow', 9); yield* S.wait(1.1); n.rest(); V2.rest(); const E = S.a('fern', { x: 2700, f: -1 }); E.go(2210, 230); S.on([n, V2, Y], 1.1, { dx: 90 });
        yield* S.say('fern', 'Hello! Hello! Is it a ##garden?##'); yield* S.until(() => !E.moving, 4); E.rest();
        yield* S.say('shin', 'Not yet.'); V2.f = 1; V2.pose('offer', 9); const fl = ST.ent(m, { layer: 'front', draw(ctx) { if (this.off) return; const p = V2.pup.J.hF; line(ctx, [p.x, p.y, p.x + V2.f * 3, p.y - 15], 3, '#3f8a45'); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; disc(ctx, p.x + V2.f * 3 + Math.cos(a) * 5.4, p.y - 20 + sin(a) * 5.4, 4, '#ffd23f', 1.8); } disc(ctx, p.x + V2.f * 3, p.y - 20, 3.4, '#8a5a2c', 1.4); } }); yield* S.wait(0.3); E.pose('point', 16); S.on([V2, E, Y], 1.35);
        yield* S.say('fern', 'That\'s ##mine!##');
        yield* S.say('neve', 'A little girl gave it to me. I was having a horrible dream, and she gave me a flower.'); E.pose('up', 14);
        yield* S.say('fern', 'That was ##ME!##'); yield* S.wait(0.4);
        yield* S.say('neve', '...You asked if I was cold.'); E.pose('hold', 7);
        yield* S.say('fern', '##Are## you?'); yield* S.wait(0.7); V2.f = 1; V2.go(1996, 110); yield* S.wait(0.3); fl.off = true; V2.rest(); V2.f = 1; V2.pose('reach', 6); yield* S.wait(0.8);
        yield* S.say('neve', 'No. | Not now.', { size: 24 }); yield* S.wait(0.9); yield* S.fadeOut(0.4);
        Y.at(1280, 0, 1); Y.pose('cross', 300); V2.at(1220, 0, 1); V2.rest(300); E.at(1370, 0, 1); E.rest(300); const O = S.a('solis', { x: 2660, f: -1 }), gb = ST.ent(m, { layer: 'back', draw(ctx) { if (this.off) return; const J = O.pup.J, x = (J.neck.x + J.hip.x) / 2 - O.f * 26, y = (J.neck.y + J.hip.y) / 2 - 8; disc(ctx, x, y, 50, '#d9a441', 5); disc(ctx, x, y, 38, null, 3, '#9a6b20'); disc(ctx, x, y, 15, '#f6d583', 3); } }); S.wide(1960, 1.02).cut(); S.fadeK = 3; S.fadeT = 0; O.go(2020, 210); yield* S.wait(0.6);
        yield* S.say('solis', '**GOOD MORNING!**', { size: 62 }); yield* S.until(() => !O.moving, 5); n.pose('bow', 8); yield* S.wait(0.6); n.rest(); I.f = 1;
        yield* S.say('sikle', 'It\'s the middle of the night.');
        yield* S.say('solis', 'It\'s ##nearly## morning! I\'m ##early!##', { pose: 'hips' }); O.pose('shock', 14);
        yield* S.say('solis', '...You\'ve got a ##frame!## Nobody ##told## me you had a frame!'); O.go(880, 460); S.wide(1200, 0.98, 2.4); yield* S.until(() => !O.moving, 6); gb.off = true; prop(S, 'gong').empty = 0; S.snd('gong', 0.25, 1.5); O.at(952, 0, -1); O.pose('hips'); yield* S.wait(0.5); O.f = 1; S.on([O, k, M2], 1.2, { dx: 60 });
        yield* S.say('masque', 'Do you ##have## to ring that?'); M2.f = -1;
        yield* S.say('solis', 'Every day of my ##life!## If I don\'t ring it, it doesn\'t come ##up!##', { pose: 'pointUp' });
        yield* S.say('sikle', 'Have you ever tried?', { at: { x: 1110, y: 330 } }); O.pose('think', 6); yield* S.wait(1);
        yield* S.say('solis', '...I\'ve never liked to.', { size: 27 }); O.rest(); yield* S.wait(0.5); yield* S.fadeOut(0.4);
        // and one more
        const G = S.a('bigsword', { x: 2660, f: -1 }); n.at(1980, 0, 1); n.rest(300); E.at(1760, 0, 1); E.rest(300); S.wide(2120, 1.05).cut(); S.fadeK = 2; S.fadeT = 0; G.go(2140, 96); S.snd('creak', 0.4, 0.5); yield* S.until(() => !G.moving, 8); G.pose('slouch'); S.on([n, G], 1.3); yield* S.wait(0.5); n.pose('bow', 8); yield* S.wait(0.8); n.rest();
        yield* S.say('bigsword', 'He\'s going to be late.');
        yield* S.say('fern', 'Who is?', { at: { x: 180, y: 380 } });
        yield* S.say('bigsword', 'Rumble.'); yield* S.wait(0.5);
        yield* S.say('bigsword', 'I had thunder behind me the whole way up. Always ten seconds back.'); yield* S.wait(1.1);
        yield* S.say('bigsword', 'Then I didn\'t.'); S.on(G, 1.6, { k: 1.2 }); yield* S.wait(1.3);
        yield* S.say('shin', 'Is it heavy?'); yield* S.wait(1);
        yield* S.say('bigsword', 'Everybody asks. | ...That one was.', { size: 25 }); n.pose('bow', 5); S.on([n, G], 1.3, { k: 1.4 }); yield* S.wait(1.9); n.rest(4); yield* S.wait(0.4); S.wide(1420, 0.66, 0.9); yield* S.wait(1.2);
        yield* S.tell('nine. | that\'s everybody there is.'); yield* S.fadeOut(0.9);
      } },
      { id: 'b', name: 'Seven locks', *run(S) {
        const m = S.stage('dojo', { as: 'shin', x: 2010, z: 0.95, props: hall() }), n = S.a('shin', { x: 2010, f: 1 }), k = S.a('kurtora', { x: 1440, f: -1 }), O = S.a('solis', { x: 952, f: 1 }), G = S.a('bigsword', { x: 1070, f: 1, pose: 'slump' }), E = S.a('fern', { x: 1170, f: 1, pose: 'sit' }), V = S.a('neve', { x: 1240, f: 1, pose: 'sit' }), Y = S.a('nyx', { x: 1320, f: 1 }), M = S.a('masque', { x: 1600, f: -1 }), I = S.a('sikle', { x: 1716, f: -1 }), L = locks(S, 1440, -452); broom(S, n).lean = 566; V.pup.fx.both = true; bare(Y); Y.pose('cross', 300); I.pose('cross', 300); S.wide(1400, 0.92).cut(); yield* S.fadeIn(0.7); yield* S.wait(0.3);
        yield* S.say('kurtora', 'I\'m only going to say this ##once,## because I\'m ##ashamed## of it.', { pose: 'hips' }); S.on('kurtora', 1.35);
        yield* S.say('kurtora', 'Everything\'s got an edge. I\'ve ##seen## it. And on the other side of it there\'s a man with a ##pen.##', { pose: 'pointUp' });
        yield* S.say('kurtora', 'So a few of us put a sky up, where he couldn\'t see through. And we put ##seven locks## on the sky.', { pose: 'wide' }); S.cam(1440, -300, 0.94, 2); for (let i = 1; i < 7; i++) { L.n = i; S.snd('chime', 0.5, 0.8 + i * 0.09); yield* S.wait(0.24); }
        yield* S.say('kurtora', 'One to hold it ##up.## One to tie it ##down.## One to keep the show going, so that nobody\'d look. One to make a ##noise,## so he wouldn\'t hear us. One to go to the door in somebody else\'s ##face.##', { at: { x: 640, y: 512 } });
        yield* S.say('kurtora', 'And one to sew it shut. | That was me. I was the ##good## one.', { at: { x: 640, y: 512 } }); Y.pose('think', 8);
        yield* S.say('nyx', 'That\'s six.', { at: { x: 500, y: 522 } }); yield* S.wait(0.2); L.n = 7; S.snd('bass', 0.7, 0.6); yield* S.wait(0.5);
        yield* S.say('kurtora', 'I can ##count.##', { at: { x: 640, y: 512 } }); Y.pose('cross', 8);
        yield* S.say('masque', 'So what ##happened## to them?', { at: { x: 800, y: 520 } }); k.pose('sad', 5); yield* S.wait(0.6);
        yield* S.say('kurtora', 'Somebody came through here and beat us. All of us. One after another.', { at: { x: 640, y: 512 } }); for (let i = 1; i < 7; i++) { L.broke = i; yield* S.wait(0.3); } yield* S.wait(0.5); S.on(['kurtora', 'masque'], 1.3);
        yield* S.say('kurtora', 'In ##order!## Like a ##list!## I think they thought it was a ##GAME!##', { pose: 'fist' });
        yield* S.say('sikle', 'Who was it.'); S.on('kurtora', 1.6);
        yield* S.say('kurtora', 'I don\'t ##know!## | Every time I looked at them, they were somebody ##else!##', { pose: 'shrug' }); yield* S.wait(0.6);
        yield* S.tell('i know who it was. | i\'m not cross.'); yield* S.wait(0.6); S.wide(1380, 1.05); V.pose('stand', 8);
        yield* S.say('neve', 'What\'s the ##last## one for?'); k.pose('stand', 5); k.f = -1; S.on(['kurtora', 'neve'], 1.3); yield* S.wait(1);
        yield* S.say('kurtora', 'The last one isn\'t for keeping anybody ##out.##', { size: 25 }); L.off = true; S.snd('drum', 0.5, 0.5); yield* S.wait(0.5); S.snd('drum', 0.6, 0.5); m.as.hordeT = 0.62; O.f = 1; O.pose('up1', 12); S.wide(1700, 0.8, 1.6); yield* S.wait(0.9);
        yield* S.say('solis', 'There it is! What did I ##tell## you! ##Look## at that! That\'s a ##sunrise!##'); I.f = 1; I.pose('stand'); S.snd('drum', 0.7, 0.5); yield* S.wait(0.9);
        yield* S.say('sikle', 'That\'s not the sunrise.', { size: 25 }); O.pose('shock', 5); S.snd('drum', 0.8, 0.45); yield* S.wait(0.8); V.go(1950, 190); S.on([n], 1.3, { dx: -30 }); yield* S.until(() => !V.moving, 6); n.f = -1;
        yield* S.say('neve', 'Are you ##frightened?##');
        yield* S.say('shin', 'Yes.'); yield* S.wait(0.4);
        yield* S.say('neve', 'So am I. | What do you ##do?##'); yield* S.wait(0.3);
        yield* S.say('shin', 'Breathe. | Then stand.'); S.on(V, 1.7, { k: 1.6 }); V.f = 1; yield* S.wait(0.4); V.pose('wide', 4); S.snd('flap', 0.3, 0.6); yield* S.wait(0.9); V.pose('stand', 4); yield* S.wait(0.6);
        yield* S.say('neve', 'Like this?');
        yield* S.say('shin', 'Your weight\'s on the wrong foot.'); V.pose(P0(0.02, -0.04, 0.2, 0.3, -0.2, 0.3, 0.26, -0.2, -0.24, -0.12), 6); yield* S.wait(0.7);
        yield* S.say('shin', 'There. | Now nobody can move you.'); S.on([n, V], 1.35);
        yield* S.say('neve', '##Nobody?##');
        yield* S.say('shin', 'Not unless you let them.'); yield* S.wait(0.4); V.go(1230, 260); n.f = 1; Y.pose('stand'); I.go(1860, 300); Y.go(1920, 320); armed(Y); S.wide(1980, 0.9, 1.8); S.snd('drum', 1, 0.45); yield* S.until(() => !Y.moving, 3); Y.f = I.f = 1;
        yield* S.say('nyx', 'How many\'s that?');
        yield* S.say('sikle', 'All of them.'); m.as.hordeT = 0.85; E.pose('stand'); S.ally('nyx', { dmg: 0.42 }); S.ally('sikle', { dmg: 0.42 }); k.go(800, 200); M.go(700, 200);
        yield* S.wave(['scrap', 'strike', 'dagger', 'caret', 'ellipsis', 'bracket', 'scrap', 'strike', 'scrap', 'caret'], { max: 6, at: 1720, w: 1300, swing: 3, goal: 'HOLD THE DOOR', on: true, tick: during(S, [[4, 'solis', 'Ten to ##five!## You\'re doing ##very## well!'], [11, 'neve', 'Wrong ##foot,## Nyx!']]) });
        S.bark('bigsword', '...I\'ll stand up, then.'); yield* S.hold(((u) => (dt) => (u += dt) > 1.5)(0), { lim: { x0: 1070, x1: 2370 }, calm: 0 }); S.ally('bigsword', { dmg: 0.4 });
        yield* S.wave([{ kind: 'pilcrow', elite: true }, 'dagger', 'strike', 'asterisk', 'caret', { kind: 'bracket', elite: true }, 'scrap', 'ellipsis', 'dagger', { kind: 'scrap', elite: true }, 'strike', 'pilcrow'], { max: 7, at: 1720, w: 1300, swing: 3, tick: during(S, [[3, 'bigsword', 'Stand back.'], [12, 'nyx', 'I had a ##bath## booked!'], [22, 'kurtora', 'That\'s ##it!## HIT it! With the ##BIG## one!']]) });
        // and then they all go home
        yield* S.fadeOut(0.3); FX.reset(); const n2 = S.a('shin'), Y2 = S.a('nyx'), I2 = S.a('sikle'); S.a('bigsword'); S.out('bigsword'); const G2 = S.a('bigsword', { extra: true, x: 1590, f: 1 }); n2.at(1800, 0, 1); Y2.at(1690, 0, 1); I2.at(1900, 0, 1); G2.at(1590, 0, 1); for (const a of [n2, Y2, I2]) a.rest(300); G2.pose('slouch', 300); O.at(952, 0, 1); O.rest(300); k.at(1400, 0, 1); k.rest(300); M.at(1300, 0, 1); M.rest(300); V.at(1210, 0, 1); V.rest(300); E.at(1130, 0, 1); E.rest(300); S.wide(1900, 0.86).cut(); S.fadeK = 3; S.fadeT = 0; m.as.hordeT = 0; S.snd('screech', 0.5, 1.5); S.runners(9, 1990, 3100, { col: RED, sp: 560, gap: 40 }); yield* S.wait(1.7);
        yield* S.say('nyx', 'Ha! That\'s ##right!## And ##stay## out!', { pose: 'up1' }); S.on(['kurtora', 'masque'], 1.35); yield* S.wait(0.3);
        yield* S.say('kurtora', 'No. No, no, no.');
        yield* S.say('kurtora', 'They\'re not ##running away.## | They\'re getting out of his ##WAY.##', { pose: 'shock' }); const b = S.a('bringer', { x: 2960, f: -1 }), st = { on: true }, KB = SL.BringerKit.K; S.wide(2230, 0.92, 1.2); S.fork((function* () { let u = 0; while (st.on) { u += S.dt; if (u > 0.62) { u = 0; if (b.moving) { S.snd('bass', 0.9, 0.45); S.shake(4); if (!S.skipping) FX.ring(b.x, -2, { r0: 10, r1: 130, life: 0.5, color: COB, w: 6, flat: 0.25 }); } } yield; } })());
        // one of them isn't running. It's got a letter for him
        const P = S.a('pilcrow', { extra: true, def: ST.markDef('pilcrow'), x: 2420, f: 1 }), LT = ST.ent(m, { layer: 'front', draw(ctx) { if (this.off) return; const h = P.pup.J.hF; ctx.save(); ctx.translate(h.x + 8, h.y - 4); ctx.rotate(-0.1); rect(ctx, -16, -11, 32, 22, '#fffdf4', 3); line(ctx, [-16, -11, 0, 3, 16, -11], 2.4, INK); disc(ctx, 0, 2, 4, RED, 0); ctx.restore(); } }); P.pose('offer', 300); b.go(2500, 118); yield* S.wait(2.4); k.pose('slouch', 4); S.on([P, b], 1.35, { k: 1.4 }); yield* S.until(() => !b.moving, 8); P.pose('bow', 9); yield* S.wait(0.5); P.pose('offer', 9); yield* S.wait(0.6);
        yield* S.act('bringer', 'It\'s got his name on the front, in very good handwriting. He doesn\'t open it.'); b.pose(KB.choke, 40); LT.off = true; if (!S.skipping) ST.fx.scraps(P.x + 20, -80, 5, { m, air: true, v: 70, col: ['#fffdf4'] }); P.y = -40; P.x = b.x - 54; P.pose('shock', 200); S.snd('crunch', 0.8); S.shake(8); yield* S.wait(0.6);
        yield* S.say('bringer', 'Nobody ##sends## for me.'); b.pose(KB.squeeze, 30); yield* S.wait(0.25); S.out('pilcrow'); S.snd('splat', 1.3); S.snd('crunch', 1.2, 0.7); S.shake(16); if (!S.skipping) { ST.fx.splat(b.x - 54, -100, 26, { m, v: 1.3 }); for (let i = 0; i < 4; i++) ST.fx.puddle(m, 2380 + i * 40, 0, 2, 40); } cobalt(S, b.x - 54, -100, 14); yield* S.wait(0.7); b.rest(8);
        yield* S.say('kurtora', '...He\'s ##out.##', { size: 25, at: { x: 330, y: 330 } }); yield* S.meet('bringer', 'The Last One Standing', { side: 1 }); b.go(2230, 118); S.on(['kurtora', 'masque'], 1.4);
        yield* S.say('kurtora', 'That\'s what the last one was for. It wasn\'t to keep that man ##out.## | It was to keep ##him## in.', { pose: 'sad' });
        yield* S.say('kurtora', 'He won the very first tournament there ever was. And then he didn\'t ##stop.## The ones who\'d lost. The judges. Everybody who\'d come to ##watch.##'); yield* S.wait(0.4);
        yield* S.say('masque', '...What ##for?##'); S.on(b, 1.5, { k: 2 }); yield* S.until(() => !b.moving, 5); yield* S.wait(0.5);
        yield* S.say('bringer', 'Every fight ends the same way. | One left.'); yield* S.wait(0.3);
        yield* S.say('bringer', 'I just don\'t stop ##early.##'); S.on([b, I2], 1.05, { k: 2 }); yield* S.wait(0.4);
        yield* S.say('nyx', 'There\'s a man out there rubbing out the whole ##world,## you great lump!', { pose: 'point' });
        yield* S.say('bringer', 'I know. | He\'s taking what\'s ##mine.## He\'ll be last but one.'); Y2.rest(); yield* S.wait(0.3); b.pose(KB.idle, 8);
        yield* S.say('bringer', 'Nine.', { size: 32 }); yield* S.wait(0.3);
        yield* S.say('sikle', 'Don\'t blink.', { pose: 'crouch' });
        // SIKLE. One hand, and he doesn't look
        I2.hide(); S.snd('teleport', 0.7, 1.3); if (!S.skipping) FX.dust(I2.x, 0, 8); yield* S.wait(0.35); b.pose(KB.choke, 40); b.f = 1; I2.show(); I2.at(b.x + 56, -44, -1); I2.pose('shock', 300); S.snd('crunch', 0.8, 1.1); S.snd('clang', 0.6, 1.3); cobalt(S, b.x + 46, -96, 10); S.shake(9); S.on(b, 1.4, { k: 5 }); yield* S.wait(0.9);
        yield* S.say('bringer', 'I ##don\'t.##'); b.pose(KB.slamDown, 40); I2.at(b.x + 60, 0, -1); I2.pose('lie', 300); S.snd('quake', 1); S.snd('crunch', 1); red(S, b.x + 60, -20, 1, 16, 1); S.shake(20); if (!S.skipping) FX.rockBurst(b.x + 60, -4, 12, 440, 0.9, 0); FX.decal(b.x + 60, 0, 90, 'crack', 8); yield* S.wait(0.45); b.pose(KB.liftUp || KB.choke, 20); I2.at(b.x + 40, -60, -1); yield* S.wait(0.25); b.f = -1; b.pose(KB.slug || KB.smash, 60); I2.fly(-2100, -760, 12); S.snd('heavy', 1); S.shake(10); yield* S.wait(0.25); b.rest(8); yield* S.until(() => !I2.air, 2); I2.at(640, 0, 1); I2.pose('lie', 300); S.wide(1900, 0.95, 3);
        // NYX goes the way he always goes
        Y2.pose('crouch', 20); yield* S.wait(0.15); above(Y2); S.snd('teleport', 0.6, 0.6); yield* S.over1(0.22, (u) => { Y2.y = 130 * u; }); Y2.x = b.x - 40; yield* S.wait(0.35); b.pose(KB.smashW, 30); yield* S.wait(0.3); b.pose(KB.smash, 60); S.snd('quake', 1, 1.1); S.snd('shatter', 0.8); S.shake(18); cobalt(S, b.x - 40, -10, 26); FX.rockBurst(b.x - 40, -6, 12, 460, 0.9, 0); Y2.clip = null; Y2.at(b.x - 60, -20, 1); Y2.fly(-1900, -760, 9); yield* S.wait(0.4); b.rest(7); yield* S.until(() => !Y2.air, 2); Y2.at(1090, 0, 1); Y2.pose('lie', 300); bare(Y2); yield* S.wait(0.4);
        // BIGSWORD. He knows how it goes
        S.bark('shin', 'Sikle.', { hold: 0.9 }); n2.back = false; n2.go(706, 330); S.fork((function* () { yield* S.until(() => !n2.moving, 9); if (n2.to === null) { n2.f = -1; n2.pose('kneel', 8); } })()); E.go(1510, 260); S.on([G2, E], 1.4, { k: 2.4 }); yield* S.until(() => !E.moving, 3); E.look(G2); G2.rest(); G2.f = -1; yield* S.wait(0.3);
        yield* S.say('fern', 'Can you ##beat## him?', { pose: 'hold' }); yield* S.wait(0.6);
        yield* S.say('bigsword', 'No.'); yield* S.wait(0.5);
        yield* S.say('bigsword', 'Shut your eyes. | Don\'t open them till somebody says.'); E.f = -1; E.pose('cower', 8); yield* S.wait(0.5); G2.f = 1; G2.go(b.x - 330, 150); S.snd('creak', 0.5, 0.5); S.wide(2060, 1, 1.8); yield* S.until(() => !G2.moving, 6);
        S.bark('bigsword', 'Stand ##back.##'); G2.go(b.x - 96, 520); yield* S.until(() => !G2.moving, 3); G2.f = 1; G2.pose('up1', 26); yield* S.wait(0.3); b.pose(KB.nova, 34); G2.pose('pointDown', 60); S.snd('clang', 1.2, 0.6); S.snd('boom', 0.8, 0.8); cobalt(S, b.x - 60, -110, 22); FX.decal(b.x, 0, 90, 'crack', 6); S.shake(16); S.on([b, G2], 1.4); yield* S.wait(0.9);
        yield* S.say('bringer', 'Heavy.');
        yield* S.say('bigsword', 'Everybody says.'); yield* S.wait(0.2); b.pose(KB.choke, 40); G2.pup.fx.noSword = true; G2.at(b.x - 56, -44, 1); G2.pose(SL.BringerKit.DANGLE, 60); S.snd('crunch', 0.9); S.shake(12); const W = ST.sword(S, b.x - 40, { y: -150, r: 0 }); S.fork((function* () { const x0 = W.x; yield* S.over1(0.62, (u) => { W.x = U.lerp(x0, 2300, u); W.y = -150 * (1 - u) - 250 * sin(Math.PI * u); W.r = 0.07 + Math.PI * 2 * (u - 1); }); W.y = 0; W.r = 0.07; S.snd('slab', 0.9); S.snd('clang', 0.9, 0.6); S.shake(10); if (!S.skipping) FX.rockBurst(2300, -4, 8, 320, 0.7, 0); })()); yield* S.wait(1);
        yield* S.say('bigsword', '...It isn\'t ##mine.## | I only wanted to see how far it went.', { size: 25 }); yield* S.wait(0.4);
        yield* S.say('bringer', 'This far.'); S.on([b, G2], 1.75, { k: 3 }); yield* wring(S, b, G2);
        yield* S.say('bringer', 'Eight.', { size: 32 }); b.rest(6); S.on(E, 1.5, { k: 1.6 }); yield* S.wait(0.9);
        yield* S.say('fern', '...Can I ##look## yet?', { size: 25 }); M.go(1590, 220); yield* S.until(() => !M.moving, 4); M.f = -1; M.pose('hold', 7); yield* S.wait(0.3);
        yield* S.say('masque', 'No, love. | Not yet.', { size: 25 }); yield* S.wait(0.8);
        // and the one who put him in there
        b.go(1800, 128); k.go(1690, 200); M.back = E.back = false; M.go(760, 240); E.go(700, 240); yield* S.until(() => !b.moving, 8); k.f = 1; k.pose('wide', 14); const TH = ST.ent(m, { layer: 'front', k: 0, draw(ctx) { if (this.k <= 0) return; const J = k.pup.J, Z = b.pup.J; [[J.hF, Z.hF], [J.hB, Z.hB], [J.hF, Z.neck], [J.hB, Z.kF], [J.hF, Z.fB]].forEach(([p, q], i) => { const x = U.lerp(p.x, q.x, this.k), y = U.lerp(p.y, q.y, this.k); for (const [w, c] of [[6, INK], [3, i % 2 ? '#ff9be8' : '#c79bff']]) line(ctx, [p.x, p.y, x, y + 3 * sin(this.t * 30 + i)], w, c); }); } }); S.on([b, k], 1.35);
        yield* S.say('kurtora', 'I sewed that door shut ##MYSELF!## I can do it ##AGAIN!##'); S.snd('whoosh', 0.8, 1.4); yield* S.over1(0.14, (u) => { TH.k = u; }); S.snd('zip', 0.7); S.snd('creak', 0.8, 1.3); yield* S.over1(0.8, () => { b.shake = 1.2; }); b.shake = 0;
        yield* S.say('bringer', 'Nine hundred years. | I know what your ##thread## does.'); b.pose(KB.nova, 40); TH.dead = true; S.snd('snap', 1.2); S.snd('snap', 0.9, 1.3); cobalt(S, b.x, -80, 20); S.shake(12); k.pose('shock', 30); yield* S.wait(0.4); b.pose(KB.hookW, 24); yield* S.wait(0.22); b.pose(KB.hook, 90); S.snd('heavy', 1.2, 0.8); S.snd('crunch', 0.9); red(S, k.x, -90, -1, 12, 1); S.shake(16); k.fly(-250, -420, -9); yield* S.until(() => !k.air, 2); yield* S.wait(0.4); b.rest(8);
        yield* S.say('bringer', 'You\'re last. | You can ##watch.##', { size: 30 }); yield* S.wait(0.3); k.pose('floor', 4); S.wide(1420, 1.02, 1.6); b.go(1330, 118); V.go(1200, 80); yield* S.wait(0.4); V.f = 1; V.pose(P0(0.02, 0.06, 0.2, 0.3, -0.2, 0.3, 0.26, -0.2, -0.24, -0.12), 6); yield* S.until(() => !b.moving, 8); S.on([V, b], 1.55, { k: 1.8 }); yield* S.wait(0.5);
        yield* S.act('neve', 'She\'s got her eyes shut. Her weight\'s on the right foot.', { at: { x: 360, y: 318 } }); yield* S.wait(0.4);
        yield* S.say('bringer', 'Quiet ones ##count.##'); b.pose(KB.smashW, 7); S.snd('charge', 0.6, 0.7); yield* S.wait(0.45); n2.rest(300); n2.at(800, 0, 1); n2.pose('dash', 60); S.snd('dash', 1, 0.9); yield* S.over1(0.2, (u) => { n2.x = U.lerp(800, 1258, u); if (!S.skipping) FX.dust(n2.x, 0, 1); }); n2.at(1258, 0, 1); n2.pose('shield', 300); b.pose(KB.smash, 90); S.snd('clang', 1.1, 0.6); S.snd('boom', 0.9, 0.8); S.snd('whoosh', 0.7, 0.8); S.shake(20); cobalt(S, 1284, -100, 22); if (!S.skipping) FX.rockBurst(1258, -4, 14, 460, 0.9, 0); FX.decal(1258, 0, 110, 'crack', 8); S.on([n2, b], 1.45, { k: 5 }); yield* S.wait(1.1); n2.rest(8); b.rest(10); V.go(1010, 160); yield* S.wait(0.4);
        yield* S.say('bringer', 'Move.');
        yield* S.say('shin', 'You can come in. | It\'s only that nobody\'s going to lie down.'); yield* S.wait(0.3);
        yield* S.say('bringer', 'Everybody lies down.'); S.on('kurtora', 1.4); k.f = -1; k.pose('knees', 6);
        yield* S.say('kurtora', 'That was only what I had ##LEFT!## That was a bit of ##string!##', { pose: 'fist' }); const SM = seam(S, { a: 0, up: 1 }); void SM; S.cam(1300, -290, 0.9, 1.8); S.snd('chime', 0.6, 0.5); k.pose('reach', 7); yield* S.wait(1.1);
        yield* S.say('kurtora', 'The rest of my thread\'s up ##THERE!## Nine hundred years, it\'s been holding up that ##SKY!##', { at: { x: 640, y: 470 } }); S.on('kurtora', 1.4);
        yield* S.say('kurtora', 'And the locks are all ##broken!## It isn\'t holding ##ANYTHING!## | I want it ##BACK!##', { pose: 'fist' }); S.on([n2, b], 1.45); yield* S.wait(0.4); n2.f = -1;
        yield* S.say('shin', 'How long?'); S.on('kurtora', 1.5);
        yield* S.say('kurtora', '...Two minutes.', { size: 27, pose: 'sad' }); S.on([n2, b], 1.45); n2.f = 1; yield* S.wait(0.4);
        yield* S.say('bringer', 'I only need ##one.##'); yield* S.wait(0.4);
        yield* S.say('shin', 'I\'ve spent twenty years learning to do one thing.'); n2.pose('bow', 5); yield* S.wait(1.5); n2.pose(n2.def.poses.idle, 8); S.snd('taiko', 0.9, 0.9); yield* S.wait(0.7);
        yield* S.say('bringer', 'Begin.'); st.on = false; yield* S.fadeOut(0.25);
      } },
      { id: 'c', name: 'Two minutes', *run(S) {
        const m = S.stage('dojo', { as: 'shin', x: 1420, z: 0.95, props: hall() }), st = m.as, KB = SL.BringerKit.K, SEAT = [['solis', 952], ['kurtora', 800], ['fern', 716], ['masque', 640], ['neve', 552], ['nyx', 470, 'floor'], ['sikle', 366, 'kneel']]; ST.sword(S, 2300); let n = S.a('shin', { x: 1420, f: 1 }), b = S.a('bringer', { x: 1800, f: -1 });
        for (const [id, x, p] of SEAT) { const a = S.a(id, { x, f: 1 }); if (p) a.pose(p, 300); } S.a('neve').pup.fx.both = true; bare(S.a('nyx')); n.pose(n.def.poses.idle, 300); const KU = S.a('kurtora'), SM = seam(S, { p: 0.03, to: KU }); KU.loop(HAUL); S.wide(1610, 1.02).cut(); yield* S.fadeIn(0.35); yield* S.wait(0.5); let p = 0, falls = 0;
        if (S.fight()) {
          const T = 92, q = S.q, f = m.rival((SL.BringerBoss || { def: 'bringer' }).def, S.stand('bringer', { hp: 1.9, dmg: 1.6, level: 'hard' })), D = SL.BringerBoss ? new SL.BringerBoss.Director(m) : null, LEFT = [1, 0.62, 0.52, 0.46, 0.42, 0.38]; let down = 0, h0 = f.hp;
          const quiet = (fn) => { m.announce = () => {}; try { fn(); } finally { delete m.announce; } }, up = (k) => { if (!D || D.stage >= k || m.cine || m.timeStop) return; D.stage = k; quiet(() => D.rise()); f.ultUsed = false; };
          f.canUlt = function () { return !!D && D.stage === 3 && !this.ultUsed && this.hp > 0 && m.phase === 'fight' && !down; }; if (D) D.p = q; m.target = f; m.lim = { x0: 1050, x1: 2330 }; S.saved = () => { down = down || 0.0001; return true; }; S.aim('STILL BE STANDING IN TWO MINUTES'); S.snd('taiko', 1, 0.8);
          const SAY = [[0.1, 'kurtora', 'You don\'t have to ##BEAT## him! Only keep him ##THERE!##'], [0.24, 'solis', 'A minute and a half!'], [0.36, 'fern', 'Come ##on,## Mister Shin!'], [0.48, 'solis', 'One ##minute!##'], [0.56, 'bringer', 'You\'re only making it ##slower.##'], [0.7, 'solis', 'Half a minute! Don\'t you ##dare## sit down!'], [0.82, 'bringer', '##LIE. DOWN.##'], [0.92, 'kurtora', 'One ##MORE!## There\'s only ##ONE MORE!##']];
          const TALK = [['Down.', 'Again.'], ['Stay there. | I\'ll do the rest of them.', 'You rushed.'], ['Why do you get ##up?##', 'The door was open.'], ['They\'re all watching you ##lose.##', 'Again.'], ['Good. | I like this part.', 'Again.']];
          while (p < 1 && f.hp > 0) {
            if (down) {
              down += S.dt; if (down > 0.85 && ((q.onGround && q.state === 'ko') || down > 2.6)) {
                if (D) D.stop(); falls++; if (falls > 5) { S.saved = null; q.hp = 0; m.startKO(q); while (true) yield; }
                m.hold(); for (const e of m.ents) if (e.arm || e.saw || e.hung) e.dead = true; const a = S.a('shin'), c = S.a('bringer'); a.at(U.clamp(q.x, 1090, 2290), 0, a.f); a.pose('lie', 300); const away = a.x > 1690 ? -1 : 1; c.y = 0; c.air = false; c.rest(300); if (abs(c.x - a.x) < 330) { c.f = -away; c.back = true; c.go(a.x + away * 330, 230); c.f = -away; } else c.look(a);
                S.on(a, 1.5, { k: 6, dy: 22 }); yield* S.say('bringer', TALK[falls - 1][0], { hold: 0.55 }); yield* getUp(S, 1 + Math.floor(falls / 2), { left: 5 - falls }); S.skipping = false; c.back = false; c.to = null; c.look(a); a.look(c); q.hp = q.hpGhost = Math.round(q.maxHp * LEFT[falls]); m.play(); S.barT = 0; q.inv = 1.4; q.ultUsed = q.ultUsed && falls < 3; for (let i = 0; i < f.cds.length; i++) f.cds[i] = Math.max(f.cds[i], 1.2); S.bark('shin', TALK[falls - 1][1]); down = 0;
              } yield; continue;
            }
            if (m.phase === 'fight') { p += S.dt / T + (Math.max(0, h0 - f.hp) / f.maxHp) * 0.55; h0 = f.hp; if (D) quiet(() => D.update(S.dt)); if (p > 0.34) up(2); if (p > 0.67) up(3); st.dawnT = 0.34 * p * p; SM.p = 0.03 + 0.89 * Math.min(1, p); if (SAY.length && p > SAY[0][0]) { const L = SAY.shift(); S.bark(L[1], L[2], { hold: 2.6 }); } } yield;
          }
          S.saved = () => true; q.inv = 9; if (D) D.stop(); q.hp = Math.max(1, q.hp); yield* S.calm(0.1); S.saved = null; q.inv = 0; const L = m.fighters; f.kv = { hide: true, noShadow: true }; if (L.includes(f)) L.splice(L.indexOf(f), 1); m.target = null;
        }
        // one more
        FX.reset(); S.m.ents.forEach((e) => { if (e.arm || e.saw || e.hung) e.dead = true; }); n = S.a('shin'); n.at(1960, 0, -1); n.pose(n.def.poses.idle, 300); b = S.a('bringer', { extra: true, x: 1710, f: 1 }); b.rest(300); st.dawn = st.dawnT = 0.3; SM.p = 0.95; S.on([n, b], 1.3).cut(); S.fadeA = 1; S.fadeK = 3; S.fadeT = 0; yield* S.wait(0.9);
        yield* S.say('bringer', 'Enough.'); yield* S.wait(0.4); b.pose(KB.smashW, 12); S.snd('charge', 0.7, 0.8); yield* S.wait(0.5); b.go(1880, 1700); yield* S.wait(0.08); b.at(1880, 0, 1); b.pose(KB.smash, 90); S.snd('heavy', 1.4, 0.7); S.snd('crunch', 1, 0.7); S.snd('boom', 1, 0.8); S.shake(24); red(S, n.x, -96, 1, 26, 1.2); if (!S.skipping) { m.hitstop = 0.16; FX.rockBurst(1940, -6, 12, 420, 0.9, 0); } cobalt(S, n.x - 10, -70, 30); n.fly(430, -520, 7); S.wide(2060, 1.05, 4); yield* S.until(() => !n.air, 2); n.at(2190, 0, -1); n.pose('lie', 300); yield* S.wait(1.3); b.rest(4);
        yield* S.say('bringer', 'Seven.', { size: 30 }); b.f = -1; yield* S.wait(0.4); b.go(1180, 128); S.cam(1500, null, 0.95, 0.8); for (const id of ['solis', 'fern', 'masque']) { const a = S.a(id); a.back = true; a.go(a.x - 90, 60); a.f = 1; } S.bark('kurtora', 'It\'s ##STUCK!## Come ##ON!##', { hold: 1.4 }); yield* S.wait(1.2);
        yield* S.say('bringer', 'One of you gets to be last. | You can ##choose.##'); yield* S.until(() => !b.moving, 9); S.a('solis').pose('wide', 9); S.on(['bringer', 'solis'], 1.15, { dx: -60, k: 1.4 }); yield* S.wait(0.4); b.pose(KB.claw || KB.cock, 6); yield* S.wait(0.5); const V = S.a('neve'); V.go(880, 190); yield* S.until(() => !V.moving, 4);
        yield* S.say('neve', '**BREATHE!**', { size: 46, pose: 'plead' }); S.wide(2100, 1.1, 1.4); yield* S.wait(1.1); yield* getUp(S, 3, { slow: true }); n.f = -1; S.wide(1700, 0.8, 1.2); b.rest(6); yield* S.wait(0.9); b.f = 1; yield* S.wait(0.6);
        yield* S.say('bringer', '...Eight.'); b.go(2112, 210); S.on([n], 1.35, { dx: -60, k: 0.8 }); yield* S.until(() => !b.moving, 9); yield* S.wait(0.3);
        yield* S.say('bringer', 'You\'re ##dead.## | Lie ##down.##', { size: 30 }); yield* S.wait(0.8); S.on(n, 1.8, { k: 1.2 });
        yield* S.say('shin', 'Breathe.', { size: 24 }); yield* S.wait(1.1);
        yield* S.say('shin', 'Then stand.', { size: 22 }); yield* S.wait(0.8); S.on([n, b], 1.45, { k: 2 }); b.pose(KB.cock, 6); S.snd('charge', 0.8, 0.6); yield* S.wait(0.9);
        // straight through him
        const HOLDS = n.def.poses.idle.slice(); HOLDS[0] = 0.1; HOLDS[2] = 1.05; HOLDS[3] = 0.55; HOLDS[4] = 0.85; HOLDS[5] = 0.75; b.layer = 'back'; b.at(2138, 0, 1); b.pose(KB.jab, 300); S.snd('crunch', 1.5, 0.7); S.snd('splat', 1.3); S.snd('heavy', 1.4, 0.6); S.shake(28); red(S, n.x + 10, -84, 1, 60, 1.7); cobalt(S, n.x + 20, -84, 16); n.shake = 2; yield* S.wait(0.12); n.shake = 0; yield* S.wait(1.7);
        yield* S.say('bringer', 'Seven.', { size: 30 }); yield* S.wait(0.4); const tug = function* (t) { S.snd('creak', 0.8, 0.7); yield* S.over1(t, (k2) => { b.x = 2138 - 5 * abs(sin(k2 * 16)); b.shake = 1.5; }); b.x = 2138; b.shake = 0; }; yield* tug(0.5); yield* S.wait(0.4); n.pose(HOLDS, 5); S.snd('thunk', 0.8, 0.7); S.on([n, b], 1.9, { k: 1.8 }); yield* S.wait(0.9);
        yield* S.say('bringer', '...Let go.'); yield* tug(0.7);
        yield* S.say('shin', 'Now nobody can ##move## you.', { size: 24 }); yield* S.wait(0.5); S.fork(tug(1.2));
        yield* S.say('bringer', '**LET ##GO!##**', { size: 46, hold: 0.1 });
        // the last of it
        S.on(KU, 1.5, { k: 7 }); KU.pose(SL.Kurtora.K.reach, 20); S.snd('creak', 1.2, 1.2); yield* S.over1(0.8, (k2) => { KU.shake = 2.5 * k2; SM.slack = 1 - 0.9 * k2; }); KU.shake = 0; KU.pose(SL.Kurtora.K.down, 60); SM.p = 1; SM.slack = 1; S.snd('snap', 1.4, 0.7); S.snd('slash', 1.2, 0.5); S.snd('thunder', 0.8, 0.7); S.shake(22); S.cam(1300, -200, 0.72, 6); if (!S.skipping) { m.flash('230,200,255', 0.4); for (let i = 0; i < 9; i++) FX.sparks(700 + i * 210, SM.y(700 + i * 210), 8, i % 2 ? '255,155,232' : '199,155,255', Math.PI / 2, 2.4, 420); } yield* S.wait(1.1);
        const O = S.a('solis'), g = prop(S, 'gong'); O.at(952, 0, -1); O.back = false; O.pose('reach', 60); g.hit = 1; S.snd('gong', 1.4, 0.8); S.shake(5); O.f = 1; O.pose('up', 9);
        yield* S.say('solis', '**TIME!**', { size: 74, hold: 0.4 }); KU.pose(SL.Kurtora.K.open, 7); S.on(KU, 1.5, { k: 5 }); KU.glow = 1.6; S.snd('ultStart', 1, 0.7); if (!S.skipping) { FX.ring(KU.x, -60, { r0: 20, r1: 300, life: 0.6, color: '199,155,255', w: 14 }); FX.ring(KU.x, -60, { r0: 10, r1: 190, life: 0.45, color: '255,155,232', w: 8 }); FX.dust(KU.x, 0, 14); } S.shake(9); yield* S.wait(1.3); SM.to = null; KU.rest(5);
        yield* S.say('kurtora', 'Thank you, dear. | You can let ##go## of him now.', { size: 28 }); S.on([n, b], 1.7, { k: 2 }); yield* S.wait(0.8); n.pose(n.def.poses.idle, 2.2); red(S, n.x - 20, -84, -1, 14, 0.9); S.snd('splat', 0.7, 0.8); b.layer = 'front'; b.back = true; b.go(1880, 330); S.wide(1960, 1, 2.6); yield* S.until(() => !b.moving, 3); b.back = false; b.rest(9); yield* S.wait(0.5);
        yield* S.say('bringer', 'He\'s ##dead.##'); KU.go(1420, 170); S.wide(1640, 0.98, 1.6); b.f = -1; yield* S.until(() => !KU.moving, 6); S.on(KU, 1.5, { k: 4 });
        yield* S.say('kurtora', 'He\'s ##STANDING!## | It\'s more than ##YOU\'RE## going to be!', { pose: 'point' }); void V; yield* S.fadeOut(0.25);
      } },
      { id: 'd', name: 'Everybody lies down', *run(S) {
        const m = S.stage('dojo', { as: 'kurtora', x: 1420, z: 0.95, props: hall(), dawn: 0.3 }), BD = (SL.BringerBoss || {}).def || 'bringer', KB = SL.BringerKit.K, KK = SL.Kurtora.K; const n = fixed(S.a('shin', { x: 2190, f: -1 })), k0 = S.a('kurtora', { f: 1 }); ST.sword(S, 2300); let b = S.a('bringer', { x: 1800, f: -1 }); const SM = seam(S, { p: 1 }); void SM; void n;
        for (const [id, x, p] of [['solis', 860], ['neve', 770], ['fern', 690], ['masque', 615], ['nyx', 530, 'slouch'], ['sikle', 440, 'kneel']]) { const a = S.a(id, { x, f: 1 }); if (p) a.pose(p, 300); } S.a('neve').pup.fx.both = true; bare(S.a('nyx')); S.on([k0, b], 1.12).cut(); yield* S.fadeIn(0.3); yield* S.wait(0.7);
        yield* S.say('bringer', 'I already put you ##down.##');
        yield* S.say('kurtora', 'You put down an old woman with a bit of ##STRING!##', { pose: 'hips' }); S.on(b, 1.4);
        yield* S.say('bringer', 'You locked me in the dark because you couldn\'t ##kill## me.'); S.on(k0, 1.6, { k: 1.6 }); k0.pose('sad', 5); yield* S.wait(0.7);
        yield* S.say('kurtora', 'No. | I ##could## have. I couldn\'t face it.', { size: 26 }); yield* S.wait(0.4); S.on(b, 1.4);
        yield* S.say('bringer', 'And now?'); S.on(k0, 1.6, { k: 7 });
        yield* S.say('kurtora', 'Now I\'ve ##MET## you!', { size: 40, pose: 'fist' }); k0.glow = 1.5; S.on([k0, b], 1.05, { k: 3 }); b.pose(KB.nova, 20); S.snd('ultStart', 0.9, 0.8); S.shake(14); cobalt(S, b.x, -70, 24); yield* S.wait(0.4);
        yield* S.say('bringer', '**THEN COME ##ON!##**', { size: 44, hold: 0.2 }); k0.rest();
        const f = m.rival(BD, S.stand('bringer', { hp: 1.4, dmg: 2.35, level: 'hard' })), D = SL.BringerBoss ? new SL.BringerBoss.Director(m) : null; if (D) { D.p = S.q; SL.Steady.off(f); } S.q.dmgMult = 1.35; m.target = f;
        const say = during(S, [[2, 'bringer', '##ONE## LEFT! THERE\'S ALWAYS ##ONE!##'], [9, 'fern', 'That\'s for ##BIGSWORD!##'], [17, 'kurtora', 'Nine hundred years I\'ve felt ##BAD## about you!'], [26, 'bringer', 'HARDER.'], [35, 'masque', 'Don\'t look at his ##hands!##']]);
        yield* S.duel('bringer', { x: 1800, to: 0.52, at: 1560, w: 1240, goal: 'KILL HIM', calm: 0.05, tick(dt) { if (D) { f.chaosK.cd = 1.5; D.update(dt); if (D.stage > 1) SL.Steady.on(f); } say(dt); } }); if (D) D.stop(); for (const e of m.ents) if (e.arm || e.saw || e.hung) e.dead = true;
        yield* enough(S, S.a('kurtora'), S.a('bringer'), SM);
        // nobody's holding anything back now. Nothing makes him flinch, and she's got the whole sky by the ends
        const q = S.q; q.hp = q.hpGhost = Math.max(q.hp, Math.round(q.maxHp * 0.9)); q.ultUsed = false; q.dmgMult = 1.75; f.rivalK = 1.9; f.ultUsed = false; if (D) { D.stage = 2; f.bStage = 2; } let up = 0;
        const say2 = during(S, [[3, 'bringer', '##MORE!##'], [9, 'sikle', 'He isn\'t even ##blocking## any more.'], [17, 'kurtora', 'That was for ##SHIN!##'], [26, 'nyx', '##HIT## him! With ##ANYTHING!##'], [36, 'bringer', '##LIE! DOWN!##'], [46, 'sikle', 'He\'s slowing.'], [58, 'bringer', '##WHY WON\'T YOU##—']]);
        yield* S.duel('bringer', { to: 0.045, at: 1560, w: 1240, goal: 'FINISH IT', ready: 'TO THE DEATH', calm: 0.1, tick(dt) { if (up < 1 && (up += dt) >= 1 && D) { D.stage = 3; D.rise(); SL.Steady.on(f); f.bStage = 3; } if (D) { f.chaosK.cd = 1.45; f.chaosK.take = 1.2; D.update(dt); } say2(dt); } }); SM.to = null;
        if (D) D.stop(); { const L = m.fighters; f.kv = { hide: true, noShadow: true }; if (L.includes(f)) L.splice(L.indexOf(f), 1); m.target = null; S.out('bringer'); } for (const e of m.ents) if (e.arm || e.saw || e.hung) e.dead = true;
        // he's still getting up
        FX.reset(); const k = S.a('kurtora'), I = S.a('sikle'), gory = !S.skipping && SL.Gore && SL.Gore.on(); k.at(1480, 0, 1); k.rest(300); k.glow = 1.2; b = S.a('bringer', { extra: true, x: 1800, f: -1 }); b.pose('kneel', 300); const gone = maim(b), TS = strings(S, k, b); S.on([k, b], 1.2).cut(); S.fadeA = 1; S.fadeK = 3; S.fadeT = 0; yield* S.wait(1);
        yield* S.say('bringer', 'It\'s ##me.## | It\'s always ##me.##'); b.pose('stand', 5); yield* S.wait(0.5); b.pose(KB.nova, 16); S.snd('ultStart', 1, 0.8); S.shake(16); cobalt(S, b.x, -70, 30); S.on(b, 1.5, { k: 3 });
        yield* S.say('bringer', '**I\'M THE LAST ONE ##STANDING!##**', { size: 44, hold: 0.2 }); S.on([k, b], 1.2, { k: 6 }); b.pose(KB.cock, 18); S.snd('charge', 0.8, 0.8); yield* S.wait(0.35); b.go(1596, 1500); yield* S.wait(0.14); b.at(1596, 0, -1); b.pose(KB.jab, 300); TS.L.hF = 0.9; S.snd('snap', 1.3, 0.8); S.snd('clang', 0.9, 0.7); S.shake(18); if (!S.skipping) { FX.ring(1520, -92, { r0: 10, r1: 150, life: 0.3, color: '255,155,232', w: 9 }); FX.dust(1600, 0, 12); } S.on([k, b], 1.75, { k: 8, dy: -10 }); yield* S.over1(0.5, (u) => { b.shake = 2 * (1 - u); }); b.shake = 0; yield* S.wait(0.7);
        // it's stopped about an inch away
        yield* S.say('kurtora', '##No.##', { size: 34 }); yield* S.wait(0.3);
        yield* S.say('bringer', 'I know what your ##thread## does.'); b.pose(KB.nova, 40); cobalt(S, b.x, -80, 24); TS.hum = 1; S.snd('boom', 0.8, 1); S.snd('creak', 1.2, 0.8); S.shake(12); yield* S.over1(0.8, () => { b.shake = 1.6; }); b.shake = 0; yield* S.wait(0.4);
        yield* S.say('kurtora', 'That was ##thread.## | This is the ##SKY.##', { size: 32 }); const SPREAD = P0(0, -0.22, 2.25, 0.12, -2.25, -0.12, 0.62, 0.05, -0.62, -0.05), HANG = P0(0.16, 0.5, 0.35, 0.3, -0.3, 0.2, 0.22, -0.3, -0.18, -0.35), LIES = P0(-1.35, -0.3, 1.2, 0.4, 0.6, 0.6, 1.25, 0.1, 1.5, 0.05), taut = (id) => { TS.grab(id); S.shake(7); };
        k.pose(KK.raise, 22); for (const id of ['hB', 'fF', 'fB', 'neck']) { taut(id); b.shake = 2; yield* S.wait(0.11); } b.shake = 0; b.hover = true; b.pose(SPREAD, 26); S.on([k, b], 1.36, { k: 4, dy: -52 }); S.snd('whoosh', 1, 0.6); yield* S.over1(0.42, (u) => { b.y = -128 * U.ease.out(u); }); S.snd('creak', 1, 0.7); yield* S.wait(0.5);
        // and then she takes him to bits
        const off = function* (A, i, dir, text) {
          yield* S.say('kurtora', text, { size: 32, hold: 0.25, at: { x: 300, y: 300 } }); k.pose(KK.lift, 14); S.snd('creak', 1.3, 0.9 + 0.3 * i); yield* S.over1(0.5, (u) => { b.shake = 3.4 * u; TS.hum = 0.5 * u; if (gory && u > 0.4 && Math.random() < 0.4) red(S, b.pup.J.sh.x, b.pup.J.sh.y, 0, 2, 0.6); }); b.shake = 0; k.pose(KK.down, 70); TS.drop('h' + A); S.shake(22);
          if (gory) { SL.Gore.limb(b, i, dir, 1.5); gone.add(A); const J = b.pup.J.sh; red(S, J.x, J.y, dir, 34, 1.6); m.hitstop = 0.13; S.fork((function* () { let u = 0; while (u < 1.5 && !b.gone) { u += S.dt; const q = b.pup.J.sh; if (Math.random() < 0.6 * (1 - u / 1.5)) red(S, q.x, q.y, dir, 2, 0.9); yield; } })()); } else { S.snd('snap', 1.4, 0.7); S.snd('crunch', 1.2); SPREAD[i ? 4 : 2] *= 0.1; b.pose(SPREAD, 30); }
          S.snd('scream', 0.8, 0.5 + 0.08 * i); S.bark('bringer', i ? '**RRRAAAGH!**' : '**GAAAAH!**', { hold: 0.9 }); yield* S.wait(1.25); k.pose(KK.raise, 12); yield* S.wait(0.3);
        };
        yield* off('F', 0, -1, 'That\'s for the one with the ##SWORD!##'); yield* off('B', 1, 1, 'And ##THAT\'S## for the one with the ##BROOM!##');
        S.wide(1560, 0.98, 3); const slam = function* (i, word) { const h = 210 + 40 * i; k.pose(KK.a4, 40); b.hover = true; b.pose(HANG, 30); S.snd('whoosh', 0.8, 0.8); yield* S.over1(0.24, (u) => { b.y = U.lerp(b.y, -h, u * 0.6); }); S.bark('kurtora', word, { hold: 0.35, size: 40 }); yield* S.wait(0.14); k.pose(KK.down, 80); const y0 = b.y; yield* S.over1(0.09, (u) => { b.y = y0 * (1 - u * u); }); b.y = 0; b.hover = false; b.pose(LIES, 300); S.snd('quake', 1.2, 1 - 0.1 * i); S.snd('crunch', 1.3, 0.8); S.snd('heavy', 1.2, 0.7); S.shake(20 + 6 * i); red(S, b.x, -14, 1, 18, 1.4); red(S, b.x, -14, -1, 18, 1.4); if (!S.skipping) { m.hitstop = 0.07; FX.rockBurst(b.x, -4, 12 + 4 * i, 480, 0.9, 0); if (gory && SL.Gore.bits) SL.Gore.bits(b.x, -16, i % 2 ? 1 : -1, 3, ['#cf101d', '#8d0a14'], i === 1); } FX.decal(b.x, 0, 90 + 26 * i, 'crack', 9); yield* S.wait(0.3); };
        yield* slam(0, '##EVERYBODY!##'); yield* slam(1, '##LIES!##'); yield* slam(2, '##DOWN!##'); yield* S.wait(0.9);
        // she has a look at him
        k.pose(KK.lift, 5); b.hover = true; b.pose(HANG, 6); S.snd('creak', 0.9, 0.6); S.on([k, b], 1.5, { k: 2, dy: -20 }); yield* S.over1(1.3, (u) => { b.y = -64 * U.ease.inOut(u); }); yield* S.wait(0.4);
        yield* S.say('bringer', '...There\'s always... ##one...##', { size: 25 }); yield* S.wait(0.6);
        yield* S.say('kurtora', 'Yes. | It isn\'t ##you.##', { size: 30, at: { x: 330, y: 320 } }); yield* S.wait(0.3); k.pose(KK.open, 5); S.snd('creak', 1.4, 0.6); S.on([k, b], 1.62, { k: 1.5, dy: -20 }); yield* S.over1(1.15, (u) => { b.shake = 5 * u; TS.hum = u; if (!S.skipping) S.shake(2 + 5 * u); if (gory && Math.random() < 0.3 * u) red(S, b.pup.J.neck.x, b.pup.J.neck.y, 0, 2, 0.7); }); b.shake = 0;
        const H0 = b.pup.J.head, hx = H0.x, hy = H0.y - 20, HB = SL.BringerKit.pal({ def: b.def, pup: b.pup }) || null, HL = ST.ent(m, { layer: 'front', x: hx, y: hy, vy: -430, vx: -46, a: 1, r: 0, update(dt) { this.t += dt; if (this.lie) return; this.vy += 1500 * dt; this.x += this.vx * dt; this.y += this.vy * dt; if (this.y > -4 && this.vy > 0) { this.y = -4; S.snd('ching', 0.9, 0.7 + 0.12 * (this.r = this.r + 1)); if (this.vy < 150) { this.lie = 1; this.lt = this.t; } this.vy *= -0.5; this.vx *= 0.7; } }, draw(ctx) { if (this.a <= 0.01 || !HB) return; const w = this.lie ? 1 + 0.5 * sin((this.t - this.lt) * 16) * Math.max(0, 1 - (this.t - this.lt)) : abs(sin(this.t * 9)) + 0.3; SL.BringerKit.haloRing(ctx, this.x, this.y - (this.lie ? 0 : 5), 15, 4.2 * w, HB, this.t, this.a); } }); b.pup._haloUp = true;
        if (gory) { SL.Gore.burst(m, b, 1, 1.5, [0, 1]); red(S, b.x, b.y - 60, -1, 50, 1.7); red(S, b.x, b.y - 60, 1, 60, 1.8); red(S, b.x, b.y - 60, 0, 40, 1.5); SL.Gore.glass(7, ['#cf101d', '#8d0a14']); } else if (!S.skipping) { FX.iceBurst(b.x, b.y - 60, 30, 620, 1); cobalt(S, b.x, b.y - 60, 34); } if (!S.skipping) m.hitstop = 0.2; TS.dead = true; b.hide(); S.snd('snap', 1.4, 0.6); S.snd('boom', 1.2, 0.7); S.snd('splat', 1.4, 0.8); S.shake(32); S.on([k, b], 1.12, { k: 7 }); k.pose(KK.open, 60); yield* S.wait(2.2); k.pose(KK.hush, 4); k.glow = 0.3; yield* S.wait(1);
        // there's still one light on
        S.on(HL, 1.7, { k: 1.6 }); yield* S.until(() => HL.lie, 4); yield* S.wait(0.6); k.go(HL.x - 30, 80); yield* S.until(() => !k.moving, 4); k.f = 1; k.pose(P0(-0.14, 0.4, 0.3, 0.5, -0.5, 0.4, 1.25, -1.75, -0.04, -0.06), 9); yield* S.wait(0.55); k.pose(P0(0.16, 0.45, 0.2, 0.3, -0.6, 0.3, 0.45, -0.2, -0.32, -0.1), 60); HL.dead = true; S.snd('shatter', 1); S.snd('crunch', 1, 1.2); S.shake(10); if (!S.skipping) { FX.sparks(HL.x, -6, 26, COBL, -Math.PI / 2, 2.6, 420); FX.ring(HL.x, -4, { r0: 8, r1: 130, life: 0.4, color: COB, w: 7, flat: 0.3 }); } yield* S.wait(1.4); k.rest(4);
        m.as.dawnT = 1; S.wide(1500, 0.86, 0.6); yield* S.wait(2.2); S.on('solis', 1.35, { k: 1.4 }); yield* S.wait(0.4);
        yield* S.say('solis', '...Good morning.', { size: 25 }); yield* S.wait(1.1); S.wide(1960, 0.95, 0.9); yield* S.wait(1);
        // nearly everybody
        const V = S.a('neve'), V1 = V; V.at(1500, 0, 1); V.go(2116, 260); S.on([n, V], 1.35, { k: 1.2 }); S.bark('neve', 'You ##did## it! You never ##moved!##', { hold: 1.8 }); yield* S.until(() => !V.moving, 6); V1.pose('reach', 6); S.on([n, V1], 1.7, { k: 1.4 }); yield* S.wait(0.8);
        // you can press it as much as you like
        if (!S.skipping) { const R = breath(S, n); R.say = 'BREATHE'; R.dead0 = 1; let u = 0, hits = 0; yield* S.wait(0.3); while (u < 7 && hits < 4 && !S.skipping) { u += S.dt; if (S.tap()) { hits++; u = Math.min(u, 5); R.dull = 1; S.snd('thunk', 0.35, 0.5); } yield; } R.off = true; yield* S.wait(0.9); }
        yield* S.say('neve', 'Shin. | He\'s ##dead.## You can sit down.'); yield* S.wait(1.5); V1.pose('stand', 5); I.at(1980, 0, 1); I.go(2046, 80); S.on([n, V1, I], 1.35, { k: 1 }); yield* S.until(() => !I.moving, 6); I.pose('kneel', 6); yield* S.wait(0.8);
        V1.pose('reach', 6); yield* S.act('neve', 'She holds the back of her hand up to his mouth. She leaves it there a long time.'); yield* S.wait(1); V1.pose('stand', 4);
        yield* S.say('neve', '...He isn\'t ##breathing.##', { size: 25 }); yield* S.wait(1.5);
        yield* S.say('sikle', 'He\'s standing.', { size: 24 }); yield* S.wait(0.8); I.pose('bow', 5); V1.pose('sad', 5); yield* S.wait(1.6);
        const E = S.a('fern'); E.at(2560, 0, -1); E.go(2350, 90); S.on([E], 1.5, { k: 1.4, dx: -30 }); yield* S.until(() => !E.moving, 6); yield* S.wait(0.4);
        yield* S.say('fern', 'He told me to shut my eyes. | So I ##did.##', { size: 25, pose: 'sad' }); yield* S.wait(0.7); E.pose('kneel', 6); S.snd('pluck', 0.6); const FW = ST.ent(m, { layer: 'front', k: 0, update(dt) { this.t += dt; this.k = U.damp(this.k, 1, 2, dt); }, draw(ctx) { for (const [x, h, c] of [[2318, 26, '#ffd23f'], [2334, 19, '#ffffff'], [2285, 21, '#ff9be8']]) { const y = -h * this.k; line(ctx, [x, 0, x + 2, y], 3.4, '#3f8a45'); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; disc(ctx, x + 2 + Math.cos(a) * 5 * this.k, y + sin(a) * 5 * this.k, 3.8 * this.k, c, 1.6); } disc(ctx, x + 2, y, 3 * this.k, '#8a5a2c', 1.2); } } }); void FW; yield* S.wait(1.8); S.wide(2180, 0.8, 0.5); yield* S.wait(2.4); yield* S.fadeOut(1.2);
        yield* S.struck(['bigsword', 'shin'], 'Nobody crossed them out.', { stop: true });
      } },
      { id: 'e', name: 'Eight', *run(S) {
        const m = S.stage('dojo', { as: 'kurtora', x: 2262, w: 3500, z: 0.95, props: hall(), dawn: 1 }), SEAT = [['solis', 1340], ['fern', 1470], ['masque', 1570], ['nyx', 1690], ['sikle', 1830]]; const b = S.a('kurtora', { x: 2262, f: 1 }), n = fixed(S.a('shin', { x: 2186, f: -1 })), V = S.a('neve', { x: 2060, f: 1 }); const SWD = ST.sword(S, 2330);
        for (const [id, x, p] of SEAT) { const a = S.a(id, { x, f: 1 }); if (p) a.pose(p, 300); } V.pup.fx.both = true; bare(S.a('nyx')); b.pose('sit', 300); S.on([b, n], 1.4).cut(); yield* S.fadeIn(1.2); yield* S.wait(1.2);
        yield* S.say('kurtora', 'I could have done that the ##first## time. | I shut a door on him instead, and I told everybody I was being ##kind.##', { size: 25 }); V.go(2400, 120); yield* S.until(() => !V.moving, 5); V.f = -1; S.on([b, V], 1.35, { k: 1.8 }); yield* S.wait(0.5);
        yield* S.say('neve', 'He showed me how to stand.'); yield* S.wait(0.8);
        yield* S.say('kurtora', '...Show me.'); V.pose('stand', 7); yield* S.wait(0.4);
        yield* S.say('neve', 'Breathe. | Then stand.'); V.pose('wide', 4); yield* S.wait(0.8); V.pose('stand', 5); b.pose('stand', 4); yield* S.wait(1);
        yield* S.say('neve', '##Other## foot.'); yield* S.wait(0.5);
        yield* S.say('kurtora', 'I\'m nine hundred years ##old,## dear.', { pose: 'hips' });
        yield* S.say('neve', 'I\'m a hundred and twenty-six. | ##Other## foot.'); yield* S.wait(0.5); b.rest(); const X0 = 2760; ST.fx.rule(m, X0 + 360, -760, X0, -70, { w: 11, grow: 0.09, life: 0.9 }); S.snd('slash', 1, 0.6); S.shake(9); const Q = S.a('obelus', { x: X0, f: -1 }); Q.flash(0.2); S.wide(2500, 1.02, 3); V.pose('shock', 14); yield* S.wait(0.6); V.go(2080, 300); b.pose('fist', 8);
        yield* S.say('obelus', 'Good morning.');
        yield* S.say('obelus', 'I did write to him, you know. I offered him a place.');
        yield* S.say('kurtora', 'And what did he ##say?##'); b.rest(6);
        yield* S.say('obelus', 'He sent back the one who\'d carried it. | Some of him.', { pose: 'think' }); yield* S.wait(0.3);
        yield* S.say('obelus', 'I was rather worried. You\'ve saved me a great deal of ink.', { pose: 'back' });
        yield* S.say('obelus', 'And yet there are still seven of you.', { pose: 'write' }); const I = S.a('sikle'); S.on([I, n], 1.05, { k: 2.4 }); yield* S.wait(0.4);
        yield* S.say('sikle', 'Eight.'); yield* S.wait(0.3);
        yield* S.say('obelus', '...Seven.', { at: { x: 1010, y: 300 } });
        yield* S.say('sikle', 'Count again.'); S.wide(2500, 1.02, 3); Q.pose('raise', 14); yield* S.wait(0.6); Q.pose('done', 40); const cutTo = (x0, x1, y) => { ST.fx.rule(m, x0, y, x1, y + 6, { w: 11, grow: 0.07, life: 1 }); S.snd('slash', 1.1, 0.8); }; cutTo(X0 - 60, 2206, -92); yield* S.wait(0.07); S.snd('clang', 1.2, 0.7); S.shake(12); if (!S.skipping) { FX.sparks(2206, -88, 26, '255,90,80', 0, 1.2, 620); FX.ring(2206, -88, { r0: 8, r1: 120, life: 0.3, color: '211,16,28', w: 7 }); ST.fx.splat(2210, -86, 8, { m, v: 0.7 }); } S.on('shin', 1.7, { k: 5 }); yield* S.wait(1.4); S.on([Q], 1.3);
        yield* S.say('obelus', 'Oh. | He\'s ##finished.##', { pose: 'think' });
        yield* S.say('obelus', 'And so is whoever that ##sword## belonged to. | I can\'t take out what\'s finished, you see. It\'s only ever the ##middles## of people that I can get hold of.'); S.on([Q, b], 1.02);
        yield* S.say('kurtora', 'Then you can leave the pair of them ##alone.##', { pose: 'point' }); yield* S.wait(0.4);
        yield* S.say('obelus', 'Yes. | It\'s the rest of you I came for.', { pose: 'back' }); Q.pose('raise', 12); yield* S.wait(0.4); ST.fx.rule(m, X0, -70, X0 + 420, -760, { w: 11, grow: 0.09, life: 0.7 }); S.snd('slash', 1, 0.6); S.out('obelus'); m.as.hordeT = 1; S.snd('drum', 1, 0.45); S.wide(2700, 0.78, 1.4); yield* S.wait(0.8); S.snd('drum', 1, 0.45); yield* S.wait(0.8);
        yield* S.say('sikle', 'That\'s all of them, this time.'); S.on([n, b], 1.4, { k: 2 }); b.f = -1; yield* S.wait(0.5);
        yield* S.say('kurtora', 'You\'ve done your bit, dear.', { size: 27, pose: 'hold' }); yield* S.wait(0.5); b.f = 1; b.pose('fist', 6); yield* S.wait(0.4);
        yield* S.say('kurtora', '##I\'ll## stand.', { size: 34 }); S.snd('taiko', 1, 0.8); S.snd('ultStart', 0.7);
        const G = S.mind({ x: 2186, r: 74, hp: 14, name: 'SHIN', col: '#fbf5ea', fx: (g) => { S.snd('thunk', 0.8, 0.7); n.pup.flash = 0.1; FX.dust(g.x, 0, 5); }, lost: ST.def('shin') }), W = { at: 2800, w: 1300, seek: G, share: 0.5, swing: 3, on: true }; m.ultEvery = 6; S.q.dmgMult = 1.9;
        yield* S.wave(['scrap', 'scrap', 'strike', 'caret', 'dagger', 'scrap', 'bracket', 'scrap', 'strike', 'asterisk', 'scrap', 'ellipsis', 'caret', 'scrap'], Object.assign({ max: 7, gap: 0.22, goal: 'KEEP HIM STANDING', tick: during(S, [[2.5, 'kurtora', '##Wipe## your ##FEET!##'], [9, 'neve', 'Other ##foot!##']]) }, W));
        S.bark('kurtora', 'Nine days up a ##ROPE!## I have been ##LOOKING FORWARD## to this!', { hold: 2 }); yield* S.wave([{ kind: 'pilcrow', elite: true }, 'dagger', 'dagger', 'strike', 'scrap', 'scrap', 'asterisk', 'pilcrow', 'caret', 'caret', 'scrap', 'bracket', 'strike', 'dagger', 'scrap', 'scrap'], Object.assign({ max: 8, gap: 0.2, tick: during(S, [[8, 'solis', 'Quarter past ##six!## You\'re doing ##very## well!'], [18, 'masque', 'That\'s the best entrance I ever ##saw!##']]) }, W));
        S.bark('kurtora', 'Somebody\'s still ##standing!##', { hold: 2 }); yield* S.wave([{ kind: 'pilcrow', elite: true }, { kind: 'dagger', elite: true }, { kind: 'scrap', elite: true }, { kind: 'strike', elite: true }, 'scrap', 'scrap', 'scrap', 'asterisk', 'asterisk', { kind: 'caret', elite: true }, { kind: 'bracket', elite: true }, 'scrap', 'strike', 'scrap', { kind: 'pilcrow', elite: true }, 'scrap', 'scrap', 'scrap'], Object.assign({}, W, { max: 9, gap: 0.16, on: false, heal: 0 })); G.end();
        // it's very quiet
        yield* S.fadeOut(0.3); FX.reset(); m.as.horde = m.as.hordeT = 0; const b2 = S.a('kurtora'); b2.at(2262, 0, 1); b2.pose('fist', 300); V.at(2090, 0, 1); V.rest(300); S.wide(2300, 0.98).cut(); S.fadeK = 2; S.fadeT = 0; yield* S.wait(1.4); b2.rest(3); S.on([n, b2], 1.45, { k: 1.2 }); yield* S.wait(1.6);
        yield* S.act('kurtora', 'They\'re stood back to back. One of them\'s breathing.'); yield* S.wait(0.6); S.wide(2520, 0.95, 1.6); ST.fx.rule(m, X0 + 360, -760, X0, -70, { w: 11, grow: 0.09, life: 0.9 }); S.snd('slash', 1, 0.6); S.shake(9); const Q2 = S.a('obelus', { x: X0, f: -1 }); Q2.flash(0.2); yield* S.wait(0.7);
        yield* S.say('obelus', 'Four hundred and six. | That was everybody I had.');
        yield* S.say('kurtora', 'Then you can ##go,## can\'t you.', { pose: 'hips' }); yield* S.wait(0.4);
        yield* S.say('obelus', 'No. I think I\'m going to have to do it myself.', { pose: 'think' }); Q2.pose('raise', 10);
        // the mountains, the wall, the floor
        const W0 = ST.ent(m, { layer: 'back', L: [], update(dt) { this.t += dt; for (const q of this.L) q.k = Math.min(1, q.k + dt * 2.6); }, draw(ctx) { const v = m.cam.view(), w = v.x1 - v.x0 + 60; for (const q of this.L) { const X = v.x1 + 30 - w * U.ease.out(q.k); ctx.fillStyle = '#fdfbf5'; ctx.fillRect(X, q.y0, w, q.y1 - q.y0); if (q.k < 1) line(ctx, [X, q.y0, X, q.y1], 12, RED); } if (this.L.length) { ctx.save(); ctx.translate(2230, 0); K.props.gate(ctx, {}); ctx.restore(); SWD.draw(ctx); } } }), take = function* (y0, y1) { Q2.pose('done', 40); W0.L.push({ y0, y1, k: 0 }); S.snd('slash', 1.3, 0.55); S.snd('quake', 0.8, 0.7); S.shake(14); yield* S.wait(0.7); Q2.pose('raise', 10); };
        S.wide(2420, 0.9, 2); yield* S.say('obelus', 'I\'ll start with the sky. I never cared for it.'); yield* take(-900, -250); for (const [id] of SEAT) S.a(id).pose('shock', 9);
        yield* S.say('obelus', 'And the mountains.'); yield* take(-250, -2);
        yield* S.say('obelus', 'And I don\'t think anybody needs the floor.'); yield* take(-2, 500); yield* S.wait(0.3); yield* S.fadeOut(0.5, '#fdfbf5');
        // and this is what there is behind it
        const P = S.stage('blank', { as: 'kurtora', x: 1310, z: 0.95, props: [['gate', 1660]] }), at = [['fern', 960], ['solis', 1045], ['masque', 1130], ['sikle', 1215], ['nyx', 1500]], s2 = fixed(S.a('shin', { x: 1616, f: -1 })), V3 = S.a('neve', { x: 1552, f: -1 }), B3 = S.a('kurtora', { x: 1310, f: -1 }), Q3 = S.a('obelus', { x: 330, f: 1 }); V3.pup.fx.both = true; void B3; ST.sword(S, 1572); for (const [id, x] of at) S.a(id, { x, f: -1 }); bare(S.a('nyx')); S.wide(1160, 0.86).cut(); yield* S.fadeIn(1.2); yield* S.wait(1);
        yield* S.say('neve', 'Where\'s the ##floor?##');
        yield* S.say('masque', 'It\'s only the bit behind the scenery. | There\'s always a bit behind the scenery.', { pose: 'think' }); S.a('masque').rest(); S.wide(640, 0.95, 1.6);
        yield* S.say('obelus', 'That\'s better. You can see everybody.'); Q3.pose('write', 8);
        yield* S.say('obelus', 'Fern. Solis. Masque. Sikle. Kurtora. Nyx.', { size: 30 }); yield* S.wait(0.3);
        yield* S.say('obelus', 'Is there anybody I\'ve missed?', { pose: 'stand' }); S.on(['kurtora', 'sikle'], 1.3); yield* S.wait(0.6);
        yield* S.say('kurtora', 'All of us. | At ##once.##', { pose: 'fist' }); S.on([V3, 'nyx'], 1.55); S.a('nyx').f = 1;
        yield* S.say('nyx', 'Stand behind him. | Stand ##still.##');
        yield* S.say('neve', 'I\'m ##very## good at that.');
        yield* S.say('nyx', 'I know you are.'); S.a('nyx').f = -1; armed(S.a('nyx')); V3.go(1702, 150); yield* S.wait(0.5); S.wide(1150, 0.9, 2); const YELL = [['masque', 'Places, everyone.', 'fist'], ['fern', 'I\'m going to ##PLANT## him!', 'up'], ['solis', '**Good morning!**', 'up'], ['sikle', 'Don\'t blink.', 'crouch'], ['kurtora', '##Begin!##', 'fist']]; for (const [id, t, p] of YELL) { S.on(id, 1.5, { k: 9 }); S.a(id).pose(p, 14); S.snd('taiko', 0.7, 0.9); yield* S.say(id, t, { hold: 0.3 }); }
        const ALL = ['fern', 'solis', 'masque', 'sikle', 'kurtora', 'nyx']; V3.at(1702, 0, -1); V3.pose('stand', 300); S.wide(960, 0.8, 5); S.snd('cheer', 0.4, 0.8); ALL.forEach((id, i) => { const a = S.a(id); a.rest(); a.go(420 + i * 76, 430 + (i % 3) * 60); }); for (let i = 0; i < 4; i++) { S.snd('taiko', 1, 0.8 + i * 0.06); yield* S.wait(0.22); } Q3.pose('raise', 16); yield* S.wait(0.3);
        // one line
        for (const id of ALL) S.a(id).update = () => {}; Q3.pose('done', 90); ST.fx.rule(P, 400, -88, 1606, -82, { w: 15, grow: 0.12, life: 2.6 }); S.snd('slash', 1.6, 0.5); if (!S.skipping) P.flash('255,255,255', 0.7); S.shake(20); yield* S.wait(0.13); S.snd('clang', 1, 0.6); if (!S.skipping) { FX.sparks(1602, -82, 26, '255,90,80', Math.PI, 1.2, 620); FX.ring(1602, -82, { r0: 8, r1: 120, life: 0.3, color: '211,16,28', w: 7 }); } yield* S.wait(1.9);
        S.snd('slash', 1.3, 0.7); S.snd('taiko', 1.2, 0.6); yield* S.all(...ALL.map((id, i) => S.crossOut(id, { t: 0.4, ang: 0.05 - (i % 3) * 0.05, len: 70, w: 6 }))); S.shake(10); yield* S.wait(2.4); S.wide(1000, 0.8, 0.5); yield* S.wait(1.6);
        yield* S.say('obelus', 'There.'); Q3.go(1390, 120); S.cam(1480, null, 1.05, 0.8); yield* S.until(() => !Q3.moving, 12); yield* S.wait(0.5);
        yield* S.say('obelus', 'And one that\'s finished.'); yield* S.wait(0.6); Q3.pose('listen', 5); S.on([V3, s2], 1.6, { k: 1.4 }); yield* S.wait(1.6);
        yield* S.say('obelus', '...Is there somebody there?'); yield* S.wait(1); Q3.pose('write', 7); yield* S.wait(0.6);
        yield* S.say('obelus', 'There\'s a hole in this list.'); yield* S.wait(1.2);
        yield* S.say('obelus', 'No. | Nobody of that name.', { pose: 'stand' }); Q3.go(760, 96); S.wide(1180, 0.82, 0.6); yield* S.until(() => !Q3.moving, 12); Q3.pose('sit', 4); yield* S.wait(1.4);
        yield* S.say('obelus', 'That\'s better.', { size: 25 }); yield* S.wait(1.4);
        yield* S.tell('she held her breath for four minutes. | she\'s had a lot of practice.'); yield* S.fadeOut(1.6, '#fdfbf5');
        yield* S.struck(ALL, 'In one line.', { gap: 0, white: true });
      } },
    ],
  });
  void crowd; void RAD;
})();
