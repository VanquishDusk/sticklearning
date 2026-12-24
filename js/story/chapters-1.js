/* Stick Legends — STORY MODE: THE RED LINE. Chapters 1 and 2.
   1: what was outside the sky stops knocking, and something else comes in.   2: the first day of the new season. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, ST = SL.Story, RED = ST.RED;
  const knock = function* (S, n, v, gap) { for (let i = 0; i < n; i++) { S.snd('drum', v, 0.55); S.snd('thunk', v * 0.7, 0.5); S.shake(3 + v * 6); const w = S.m.as; w.wave = { x: 1400, amp: 12 * v, ph: 0, len: 600, speed: 18, decay: 4 }; yield* S.wait(gap || 0.34); } };
  const UP = { x: 640, y: 250 };

  // =====================================================================
  // 1: SOMETHING KNOCKS
  // =====================================================================
  ST.add({
    id: 'knock', name: 'SOMETHING|KNOCKS', kanji: '裂', col: '#5a22c0', who: ['kurtora'],
    note: 'There was a thing outside the sky, love, and it knocked. This is about the one who sat by the door ~~and never opened it~~ ==and said no.==',
    after: 'She held the sky up for nine hundred years. Now it\'s holding ~~her~~ ==KURTORA==. She\'s still breathing, so I haven\'t put a line through her. Not yet.',
    lost: [{ id: 'eye', name: 'THE ONE WHO KNOCKED', stays: true }],
    parts: [
      { id: 'a', name: 'Nobody\'s in', *run(S) {
        yield* S.card();
        const m = S.stage('court', { as: 'kurtora', x: 1400, eye: 0.25, open: 0.5, z: 0.78 }), st = m.as, K = S.a('kurtora', { x: 1400, f: 1 }); K.loop('write'); S.wide(1400, 0.78).cut(); yield* S.fadeIn(1);
        yield* S.tell('Once there was a thing outside the sky, and it knocked. ~~Nobody~~ ==Somebody== had to sit by the door and say no.');
        yield* knock(S, 2, 0.6, 0.5); S.on('kurtora', 1.4); yield* S.wait(0.5);
        yield* S.say('kurtora', 'Nobody\'s in.');
        yield* knock(S, 3, 0.75, 0.36); st.eyeT = 0.5;
        yield* S.say('kurtora', 'I have a needle in my hand and nine hundred years of practice. **Nobody\'s in.**');
        yield* knock(S, 5, 0.9, 0.24); st.eyeT = 0.8; K.rest(); K.turn(); yield* S.wait(0.3); S.wide(1400, 0.8);
        yield* S.say('kurtora', 'WHAT? What is it? What could you ##possibly## want, that you didn\'t want ##yesterday##?', { pose: 'point' });
        yield* knock(S, 8, 1, 0.14); st.eyeT = 1; yield* S.wait(0.5); K.rest(5);
        yield* S.say('kurtora', '...You\'re not looking at me.'); S.on('kurtora', 1.5);
        yield* S.say('kurtora', 'You\'re looking ##behind you.##', { pose: 'shock' }); S.wide(1400, 0.82); yield* S.wait(0.5);
        yield* S.say('eye', 'hide', { at: UP });
        yield* S.say('kurtora', '...You can ##talk##?', { pose: 'stand' });
        yield* S.say('eye', 'hide  hide  hide', { at: UP }); S.on('kurtora', 1.5);
        yield* S.say('kurtora', 'Nine hundred years I\'ve kept that door shut. You were never trying to get in. | You were trying to get ##away## from—', { hold: 0.05 });
        S.wide(1400, 0.8); yield* S.wait(0.15); S.redSky(); K.pose('shock', 30); yield* S.wait(2.2);
        S.on('kurtora', 1.35, { k: 1.6 }); yield* S.wait(0.9); K.pose('reach', 6);
        yield* S.say('kurtora', '...Hello?');
        yield* S.wait(1.1);
        yield* S.tell('She\'d waited nine hundred years for it to stop. She found she didn\'t care for it.');
        K.rest(); S.wide(1500, 0.86); for (let i = 0; i < 5; i++) { ST.fx.splat(1560 + i * 90, -520, 5, { m, v: 0.4 }); yield* S.wait(0.16); } S.snd('splat', 0.8); ST.fx.puddle(m, 1760, 0, 4, 60); yield* S.wait(0.7); K.look(1760);
        yield* S.say('kurtora', 'Oh, no you don\'t. Not on ##my## floor.', { pose: 'point' });
        S.hints = true; yield* S.wave(['scrap', 'scrap', 'scrap'], { max: 3, at: 1400, w: 1700, goal: 'WHATEVER CAME IN: PUT IT OUT AGAIN', gap: 0.8, on: true });
        S.bark('kurtora', '**Wipe your feet!**'); yield* S.wave(['scrap', 'caret', 'scrap', 'caret', 'scrap'], { max: 4, at: 1400, w: 1700 }); S.hints = false;
        S.on('kurtora', 1.4); yield* S.say('kurtora', 'Look at the state of you. Somebody drew you, and didn\'t care for it, and drew a line through you, and left you ##walking about.##');
        yield* S.say('kurtora', 'I was never finished either. | But nobody ever threw me ##away.##', { pose: 'fist' });
        yield* S.wave(['asterisk', 'scrap', 'caret', { kind: 'scrap', elite: true }, 'asterisk', 'scrap', 'caret'], { max: 4, at: 1400, w: 1700, goal: 'CLEAR THE COURT' });
        S.on('kurtora', 1.3); yield* S.say('kurtora', 'There. | ...That\'s all of you, is it.'); yield* S.wait(0.5); yield* knock(S, 1, 0.9, 0.9); S.snd('slash', 0.7, 0.6);
        yield* S.say('kurtora', 'That wasn\'t ##outside.##', { pose: 'shock' }); yield* S.fadeOut(0.5);
      } },
      { id: 'b', name: 'Nobody drew this', *run(S) {
        const m = S.stage('court', { as: 'kurtora', x: 1200, eye: 0, open: 0.34, z: 0.84 }), K = S.a('kurtora', { x: 1200, f: 1 }); S.redSky(true); S.wide(1440, 0.84).cut(); yield* S.fadeIn(0.6); yield* S.wait(0.4);
        ST.fx.rule(m, 1240, -640, 1700, -60, { w: 11, grow: 0.12, life: 0.9 }); S.snd('slash', 1, 0.6); S.shake(9); const N = S.a('unknown', { x: 1700, y: 0, f: -1 }); N.flash(0.2); yield* S.wait(1.1);
        yield* S.say('kurtora', 'You\'re in my house.');
        yield* S.say('unknown', 'Yes. I shan\'t be long.');
        yield* S.say('kurtora', 'What did you do to it?', { pose: 'pointUp' }); S.on('unknown', 1.45); yield* S.wait(0.3);
        yield* S.say('unknown', 'It was reading over my shoulder. I can\'t work like that.');
        S.on(['kurtora', 'unknown'], 1.1); yield* S.say('kurtora', 'It was ##frightened## of you.', { pose: 'stand' });
        yield* S.say('unknown', 'It had seen my work. I have seen yours. Nine hundred years, one sky, no second draft. It is very ##long##.');
        yield* S.say('kurtora', 'And who are ##you## meant to be? I can see straight through you.', { pose: 'hips' });
        yield* S.say('unknown', 'Nobody has drawn me. Not for a great while. One gets used to it.');
        yield* S.say('kurtora', 'Then nobody\'s going to miss you.', { pose: 'fist' }); K.rest();
        yield* S.meet('unknown', 'Nobody drew this', { side: -1 });
        yield* S.boss('unknown', ST.bosses.unknown, { x: 1700, w: 1900, at: 1400, goal: 'KEEP HIM OUT', stay: true });
        // he's crossed out everything she had
        S.out('unknown'); const u = m.boss; u.gone = false; const x1 = U.clamp(u.x, 700, 2100); u.gone = true; u.kv = { hide: true }; const q = S.q, xk = U.clamp(q.x, 700, 2100), B = S.a('unknown', { extra: true, x: Math.abs(x1 - xk) < 200 ? xk + (xk > 1400 ? -300 : 300) : x1, y: 0 }); const k2 = S.a('kurtora', { x: xk }); k2.pose('knees', 200); B.look(k2); k2.look(B); S.on(['kurtora', 'unknown'], 1.2); yield* S.wait(0.8);
        yield* S.say('kurtora', 'Get up. Get ##up.## It\'s only thread... it\'s only...', { pose: 'plead' }); FX.dust(k2.x + k2.f * 40, -60, 6); S.snd('puff' in SL.Audio ? 'puff' : 'pop', 0.4, 0.6); yield* S.wait(0.6); k2.pose('knees');
        yield* S.say('unknown', 'You held it up very well. It is only that it won\'t be needed.');
        yield* S.say('kurtora', 'You can\'t cross me out. I\'m the ##hem.## Pull me and the whole sky comes down on your head.', { pose: 'kneel' });
        yield* S.say('unknown', 'I know. I can read. That is why you are last.'); B.pose(ST.penPoses.raise, 9); yield* S.wait(0.5); S.snd('slash', 0.7, 1.1);
        const T = S.sewn('kurtora'); S.wide(k2.x, 0.84); k2.pose('shock', 20); yield* S.over1(0.45, (k) => { T.k = k; }); S.snd('twang', 0.8, 0.7); k2.pose('wide', 7); yield* S.over1(1.5, (k) => { k2.y = -330 * U.ease.inOut(k); }); k2.pup.resetRoot = false; S.on('kurtora', 1.25, { dy: 40 });
        yield* S.say('kurtora', 'Somebody! **Anybody!** Bar your doors, he\'s taking the—', { hold: 0.05 }); T.red = 1; S.stitch('kurtora'); S.snd('slash', 1, 1.2); S.shake(6); yield* S.wait(1);
        S.on('unknown', 1.4); yield* S.say('unknown', 'Thank you. That will do.'); B.turn(1); yield* S.wait(0.5); yield* S.say('unknown', 'Have you got all that.'); yield* S.wait(0.3); for (let i = 0; i < 5; i++) { S.snd('thwip' in SL.Audio ? 'thwip' : 'tick', 0.35, 1.6); yield* S.wait(0.12); } yield* S.wait(0.4);
        ST.fx.rule(m, B.x, -60, B.x + 1500, -300, { w: 9, grow: 0.08, life: 0.7 }); S.snd('slash', 0.7, 0.9); B.hide(); yield* S.wait(0.7); yield* S.fadeOut(0.7);
        // the morning
        const c = S.stage('court', { as: 'kurtora', x: 700, eye: 0, open: 0.12, calm: 0.8, z: 0.95, in: 'keep' }); S.redSky(true); const k3 = S.a('kurtora', { x: 700, y: -330, f: 1 }); k3.pose('wide', 200); const T2 = S.sewn('kurtora'); T2.k = T2.red = 1; S.stitch('kurtora'); k3.air = false; S.cam(960, -250, 0.95).cut(); void c;
        const P = [S.prints('boot', 760, 2300, 14), S.prints('claw', 740, 2300, 46), S.prints('shoe', 790, 2300, 74)]; P.forEach((p) => { p.k = 1; }); yield* S.fadeIn(1); S.cam(1500, -120, 1.05, 0.7); yield* S.wait(1.4);
        yield* S.tell('In the morning there were ~~three~~ ==two== sets of footprints in the dust. His, and his dog\'s.'); yield* S.wait(0.3); yield* S.fadeOut(0.8);
      } },
    ],
  });

  // =====================================================================
  // 2: OPENING CEREMONY
  // =====================================================================
  const crowd = (S, text, x, y, o) => S.say('crowd', text, Object.assign({ at: { x, y }, name: '' }, o));
  ST.add({
    id: 'opening', name: 'OPENING|CEREMONY', kanji: '開', col: '#e2431d', who: ['flaris'],
    note: 'The first day of the new season! Everybody\'s here. I\'ve ~~the list~~ ==a list== of everybody who\'s here.',
    after: 'Rows A and B, forty names. I did them all in my best hand. And MANO, front row, seat ~~thirteen~~ ==fourteen==. He clapped for everybody, once. ~~I was sat behind him.~~',
    lost: [{ id: 'rowa', name: 'ROW A' }, { id: 'rowb', name: 'ROW B' }, 'mano'],
    parts: [
      { id: 'a', name: 'The tenth time', *run(S) {
        yield* S.card();
        const m = S.stage('stadium', { as: 'flaris', x: 1120, z: 0.86 }), st = m.as; st.cheer = 0.7; const FL = S.a('flaris', { x: 1120, f: 1 }), MA = S.a('maren', { x: 1480, f: -1 }), SO = S.a('solis', { x: 1300, f: 1 }), MO = S.a('mano', { x: 1790, f: -1 }); MO.loop('clap'); SO.pose('up'); S.wide(1330, 0.86).cut(); yield* S.fadeIn(0.8); S.snd('gong', 1);
        yield* S.say('solis', 'Good morning!');
        yield* S.say('maren', 'It\'s half past four.', { pose: 'hips' });
        yield* S.say('solis', 'Good morning, half past four! Welcome to the first day of the new season!', { pose: 'wide' });
        yield* S.say('solis', 'To open it: the champion of Emberfall! And the lighthouse!', { pose: 'offer' }); SO.go(620, 300); S.on(['flaris', 'maren'], 1.12);
        yield* S.say('maren', 'I\'ve got a name.', { pose: 'cross' });
        yield* S.say('flaris', 'HEY! HEY, EMBERFALL! IS ANYBODY IN FROM EMBERFALL?', { pose: 'up1' }); st.cheer = 1; S.snd('cheer', 0.9); yield* S.wait(0.4); S.on('mano', 1.3);
        yield* S.say('mano', 'GO FLARIS! GO MAREN! GO THE MAN WITH THE GONG!'); S.on(['flaris', 'maren'], 1.12);
        yield* S.say('maren', 'Nine summers we raced across that bay. I came second nine times.');
        yield* S.say('flaris', 'TENTH TIME\'S THE CHARM!', { pose: 'fist' });
        yield* S.say('maren', 'That\'s what you said the other nine.', { pose: 'stand' }); MA.rest(); FL.rest();
        S.hints = true; yield* S.duel('maren', { to: 0.42, hp: 1.1, dmg: [0.4, 0.55, 0.8][m.lv + 1], at: 1300, w: 1500, goal: 'GIVE THEM A SHOW' }); S.hints = false;
        // the front row
        const f = S.a('flaris'), a = S.a('maren'); st.cheer = 0; f.look(a); a.look(f); const M2 = S.a('mano'); M2.rest(); a.pose('listen'); S.on(['flaris', 'maren'], 1.25); yield* S.wait(0.5);
        yield* S.say('maren', 'Wait. | Listen.');
        yield* S.say('flaris', 'I DON\'T HEAR ANYTHING!', { pose: 'shrug' });
        yield* S.say('maren', '...No. | Neither do I.', { pose: 'stand' }); S.wide(1330, 0.86, 3.4); yield* S.wait(0.4); st.cut = 1; S.snd('slash', 1.2, 0.5); S.snd('taiko', 1); S.shake(14); if (!S.skipping) m.flash('255,255,255', 0.6); f.pose('shock', 24); a.pose('shock', 24); yield* S.wait(1.7);
        S.on('mano', 1.45); M2.look(1000); M2.pose('shock'); yield* S.wait(0.4); yield* S.say('mano', 'That\'s... that\'s my ##row.##'); M2.pose('sad');
        yield* S.say('mano', 'I only came down here to see better.', { size: 23 }); S.wide(1330, 0.84); yield* crowd(S, 'They\'re GONE. They were right THERE and they\'re—', 420, 330, { hold: 0.1 });
        st.cut = 2; S.snd('slash', 1.2, 0.6); S.snd('scream', 0.8); S.shake(14); if (!S.skipping) m.flash('255,255,255', 0.5); st.redT = 0.42; S.runners(14, 700, -200, { layer: 'back' }); S.runners(14, 1900, 2900, { layer: 'back' }); yield* S.wait(0.9);
        yield* S.say('maren', 'The water gate! Everybody out by the ##water gate!## Leave your things!', { pose: 'point' }); const so = S.a('solis'); so.go(-300, 430); S.bark('solis', 'THIS WAY! LOVELY MORNING FOR A RUN!');
        yield* S.say('flaris', 'WHAT ##IS## THIS STUFF?', { pose: 'stand' }); ST.fx.puddle(m, 1600, 0, 3, 60); S.snd('splat', 0.9); yield* S.wait(0.5);
        yield* S.say('maren', 'I don\'t know. | It\'s got ##legs.##'); f.rest(); a.rest();
        S.out('solis'); S.ally('maren', { dmg: 0.4 }); const mm = S.has('mano') && S.a('mano'); if (mm) mm.loop('cower' in ST.LOOPS ? 'cower' : 'shiver');
        yield* S.wave(['scrap', 'scrap', 'caret', 'scrap', 'caret'], { max: 4, at: 1300, w: 1900, goal: 'HOLD THEM OFF THE CROWD', on: true, gap: 0.5 }); S.runners(8, 500, -200); S.runners(9, 2000, 2900);
        yield* S.wave(['asterisk', 'strike', 'scrap', 'scrap', 'strike', 'asterisk', { kind: 'caret', elite: true }], { max: 5, at: 1300, w: 1900 });
        const F2 = S.a('flaris'), A2 = S.a('maren'), O2 = S.a('mano', { x: 1790 }); O2.rest(); A2.look(F2); F2.look(A2); S.on(['flaris', 'maren'], 1.2);
        yield* S.say('maren', 'There\'s more of them out in the street. I can hold the gate.');
        yield* S.say('flaris', 'THEN I\'LL DO THE STREET! MEET YOU AFTER! WE\'RE NOT FINISHED!', { pose: 'point' });
        yield* S.say('maren', '...No. We\'re not.', { pose: 'stand' }); A2.go(200, 480); F2.rest(); yield* S.wait(0.5); yield* O2.walk(F2.x + 190, 260); O2.look(F2); F2.look(O2); S.on(['flaris', 'mano'], 1.3);
        yield* S.say('mano', 'Can I come? I\'ve never been any use at one of these. But I\'ve got the hands for it, now.', { pose: 'offer' }); yield* S.act('mano', 'He holds the gloves out. One of them waves.');
        yield* S.say('flaris', 'KEEP UP, THEN!', { pose: 'fist' }); O2.loop('clap'); yield* S.wait(0.8); yield* S.fadeOut(0.5);
      } },
      { id: 'b', name: 'Out in the street', *run(S) {
        const m = S.stage('street', { as: 'flaris', x: 320, w: 5000, z: 0.95, props: [['stall', 700], ['lamp', 1100], ['stall', 1500, { col: '#1787b0', k: 1 }], ['barrel', 1640], ['crate', 1980, { k: 1 }], ['lamp', 2300], ['stall', 2760, { col: '#2f8f5b', k: 2 }], ['crate', 2960], ['bench', 3220], ['lamp', 3500], ['stall', 3900, { col: '#d9539c', k: 3 }], ['barrel', 4060], ['barrel', 4110], ['lamp', 4600]], plats: [[1400, -150, 240], [2660, -160, 260], [3780, -150, 240]] });
        const F0 = S.a('flaris', { x: 320, f: 1 }); S.ally('mano', { x: 200, dmg: 0.4 }); const M0 = S.a('mano', { x: 200, f: 1 }); S.wide(620, 0.95).cut(); S.runners(16, 1500, -200, { sp: 380, gap: 90 }); yield* S.fadeIn(0.5); yield* S.wait(0.5);
        yield* S.say('mano', 'I\'ve never been on ##this## side of it! It\'s LOUD!');
        yield* S.say('flaris', 'YOU SHOULD HEAR IT FROM THE MIDDLE!', { pose: 'up1' }); F0.rest(); M0.rest();
        const say = (id, t) => { let u = 0; return () => { u++; if (u === 1) S.bark(id, t); }; };
        yield* S.goTo(1250, { goal: 'THIS WAY', on: true }); yield* S.wave(['scrap', 'caret', 'scrap', 'ellipsis', 'scrap'], { max: 4, w: 1250, on: true, tick: say('mano', 'DO THE KICK! DO THE KICK AGAIN!') });
        S.runners(7, 2700, 900, { sp: 400 }); yield* S.goTo(2300, { on: true }); yield* S.wave(['strike', 'bracket', 'scrap', 'strike', 'ellipsis', 'bracket'], { max: 4, w: 1300, on: true, tick: say('mano', 'BIG HAND FOR FLARIS, EVERYBODY!') });
        S.bark('flaris', 'IS THERE ANY ##END## TO THESE?'); yield* S.goTo(3480, { on: true }); yield* S.wave(['scrap', 'pilcrow', 'caret', 'scrap', 'asterisk', 'caret'], { max: 4, w: 1350, tick: say('mano', 'THAT ONE\'S GOT NO MANNERS AT ALL!') });
        const a = S.a('flaris'), b = S.a('mano', { x: a.x + (a.x > 3400 ? -170 : 170) }); b.look(a); a.look(b); S.on(['flaris', 'mano'], 1.3); b.loop('clap');
        yield* S.say('mano', 'That\'s the best thing I\'ve ever seen! And I\'ve seen ##all## of them!');
        yield* S.say('flaris', 'YOU\'RE NOT SO BAD YOURSELF! WE\'LL HAVE TO GET YOU ON THE TEAM SHEET!', { pose: 'laugh' });
        yield* S.say('mano', 'Me? | ...I\'d only clap for the other side as well.', { pose: 'shrug' }); a.look(9999); b.look(9999); S.snd('splash', 0.9); S.shake(8); yield* S.wait(0.6); a.pose('shock'); yield* S.wait(0.5); yield* S.fadeOut(0.5);
      } },
      { id: 'c', name: 'It has to go somewhere', *run(S) {
        const m = S.stage('street', { as: 'flaris', x: 900, w: 2600, z: 0.9, props: [['lamp', 300], ['stall', 560, { col: '#2f8f5b', k: 2 }], ['lamp', 2300]] }), F0 = S.a('flaris', { x: 900, f: 1 }), M0 = S.a('mano', { x: 760, f: 1 }); S.wide(1250, 0.88).cut(); for (let i = 0; i < 9; i++) ST.fx.puddle(m, 1080 + i * 84, 0, 60, 46 + (i % 3) * 16); yield* S.fadeIn(0.5); yield* S.wait(0.4);
        yield* S.say('flaris', 'IT\'S ALL RUNNING THE SAME WAY!', { pose: 'pointDown' });
        yield* S.say('mano', 'Flaris... it\'s got ##names## in it. It\'s got their names in it. That\'s ##Doris.## She does the pies.', { pose: 'shock' });
        yield* S.wait(0.2); S.shake(10); S.snd('quake', 0.7); const B = S.a('blot', { x: 1700, extra: true }); B.hide(); const e = ST.ent(m, { draw(ctx) { const k = U.ease.outBack(U.clamp(this.t / 1.2, 0, 1)); ST.fx.blot(ctx, 1700, -90 * k, 104 * (1.4 - 0.4 * k), 92 * k, RED, 4, this.t); ctx.strokeStyle = SL.INK; ctx.lineWidth = 5; ctx.stroke(); } }); yield* S.wait(1.3);
        yield* S.meet('blot', 'It has to go somewhere', { side: -1 });
        yield* S.say('flaris', 'THEN GIVE THEM ##BACK!##', { pose: 'fist' }); F0.rest(); S.out('blot'); yield* M0.walk(420, 420); M0.look(1700); M0.loop('clap');
        e.dead = true; const at = yield* S.boss('blot', ST.bosses.blot, { x: 1700, at: 1500, w: 1900, goal: 'THE BLOT' });
        // and that was for MANO
        const a = S.a('flaris'), b = S.a('mano'); b.at(Math.max(420, a.x - 520), 0, 1); b.rest(); a.pose('up'); S.on('flaris', 1.2); S.snd('cheer', 0.4); yield* S.wait(0.5);
        yield* S.say('flaris', 'AND ##THAT\'S## HOW WE DO IT IN EMBERFALL!'); void at; const x0 = U.clamp(a.x, 800, 1900); a.at(x0, 0, 1); a.pose('hips'); b.at(x0 - 420, 0, 1); b.loop('clap'); yield* b.walk(x0 - 210, 330); S.on(['flaris', 'mano'], 1.25); b.loop('clap');
        yield* S.say('mano', 'YOU WERE IN THE AIR! IT WAS ALL ON FIRE! IT WAS—', { hold: 0.3 });
        // a dashed line, the length of the street, behind FLARIS's back
        const P = ST.ent(m, { layer: 'front', draw(ctx) { ctx.globalAlpha = 0.4 + 0.5 * Math.min(1, this.t); ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.setLineDash([20, 15]); ctx.lineDashOffset = this.t * 200; ctx.beginPath(); ctx.moveTo(x0 - 900, -170); ctx.lineTo(x0 + 900, 10); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; } }); S.snd('laser', 0.3, 0.5); b.pose('shock'); yield* S.wait(0.9);
        yield* S.say('mano', '...Flaris?'); yield* S.say('flaris', 'WHAT? DO I HAVE SOMETHING ON MY—', { hold: 0.05, pose: 'shrug' });
        b.look(a); yield* b.dashTo(x0 - 66, 900); b.pose('brace', 40); S.snd('clap', 1.2, 0.6); S.snd('heavy', 1); S.shake(10); a.fly(640, -420, 6); P.dead = true; yield* S.wait(0.2); ST.fx.rule(m, x0 - 900, -170, x0 + 900, 10, { w: 13, grow: 0.06, life: 1.5 }); S.snd('slash', 1.3, 0.55); if (!S.skipping) m.flash('255,255,255', 0.8); S.shake(16); yield* S.wait(1.3); S.on('mano', 1.6, { k: 2 }); b.pose('stand', 5); yield* S.wait(0.5);
        yield* S.act('mano', 'He looks down. There\'s a red line going in at one side of him and out at the other.');
        yield* S.say('mano', 'Oh.', { size: 22 });
        yield* S.say('mano', 'Did you see that? | ...I was ##in## one.', { size: 23, pose: 'offer' }); yield* S.wait(0.3);
        const H = S.hands(b.x + 8, -66); H.rate = 0; H.a = 0; yield* S.crossOut('mano', { ang: 0.1, t: 0.7 }); H.a = 1; H.rate = 3.4; yield* S.wait(1.3); H.rate = 2.1; a.pose('floor'); yield* S.wait(1.3); H.rate = 1.2; a.look(b); yield* S.say('flaris', 'MANO?', { size: 24 }); H.rate = 0.7; yield* S.wait(1.5); H.rate = 0; H.p = Math.ceil(H.p) + 0.5; yield* S.wait(0.9); H.fall = true; yield* S.wait(1.1);
        a.rest(4); yield* a.walk(b.x + 90, 150); a.pose('knees'); S.on(['flaris', b], 1.35, { k: 1.6 }); yield* S.wait(0.7); yield* S.say('flaris', '**MANO!**', { pose: 'plead' }); a.pose('knees');
        // somebody else is here
        yield* S.skipTo('null', b.x - 150, { f: 1 }); const N = S.a('null'); S.on(['flaris', 'null'], 1.25); yield* S.wait(0.6);
        yield* S.say('null', 'Front row. Seat fourteen. He clapped for me, once. | I hadn\'t finished ##loading.##'); N.pose('pointDown'); yield* N.walk(b.x - 34, 120); N.pose('crouch'); yield* S.wait(0.4); H.held = (sd) => (sd < 0 ? { x: N.pup.J.hF.x + 8, y: N.pup.J.hF.y - 8, r: 0.5 } : null); N.pose('hold');
        yield* S.say('null', 'I\'ll remember him. Promise.');
        yield* S.say('flaris', 'WHO ARE ##YOU?## WHAT DID YOU ##DO?##', { pose: 'fist' });
        yield* S.say('null', 'Nothing. | That\'s the trouble.'); a.f = -1; yield* a.dashTo(b.x - 74, 1100); a.pose('point', 40); S.snd('whoosh', 1); yield* S.skipTo('null', b.x + 330, { f: -1 }); a.pose('stand'); yield* S.wait(0.3); a.look(N);
        yield* S.say('null', 'Don\'t go looking for him. He does it to people who ##look.##'); yield* S.say('null', 'Go home. Turn it all off. If you\'re not on the list he can\'t—', { hold: 0.1 }); H.only = 1; yield* S.skipOut('null'); yield* S.wait(0.7);
        S.on('flaris', 1.5, { k: 1.5 }); a.pose('knees'); yield* S.wait(0.8); yield* S.say('flaris', 'He took his hand.', { size: 23 }); yield* S.say('flaris', 'HE TOOK HIS ##HAND.##', { size: 27 }); a.glow = 1.6; S.snd('fire', 0.8, 0.7); S.shake(6); a.pose('fist', 6);
        yield* S.say('flaris', 'I\'M GOING TO FIND YOU! DO YOU HEAR ME? I\'M GOING TO FIND YOU, AND I\'M GOING TO BURN YOU TO THE **GROUND!**'); yield* S.wait(0.5);
        yield* S.struck(['mano'], 'He clapped for everybody.');
      } },
      ST.bringer.dark,
    ],
  });
  void RED;
})();
