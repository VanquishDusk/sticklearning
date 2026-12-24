/* Stick Legends — STORY MODE: THE RED LINE. Chapters 3, 4 and 5.
   3: a courier who's never been on time, and a letter.   4: a brother, his shadow, and a woman in the ice.   5: a mountain asks somebody to sit down. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, ST = SL.Story, RED = ST.RED, INK = SL.INK, sin = Math.sin;
  const crowd = (S, text, x, y, o) => S.say('crowd', text, Object.assign({ at: { x, y }, name: '' }, o));
  /** say this once, as soon as it's running */
  const once = (S, id, t, o) => { let u = 0; return () => { if (!u) { u = 1; S.bark(id, t, o); } }; };
  /** things to say as you get to places: [[x, id, text], ...] */
  const along = (S, L, more) => { let i = 0; return (dt) => { if (i < L.length && S.q.x > L[i][0]) { S.bark(L[i][1], L[i][2], L[i][3]); i++; } if (more) more(dt); }; };

  // =====================================================================
  // 3: TEN SECONDS
  // =====================================================================
  const S0 = (m) => { m.cam.shake(6); SL.Audio.play('thunk', 0.9, 0.6); };
  /** a telegraph post, over sideways, on top of somebody */
  const beam = (m, x) => ST.ent(m, { x, y: 0, r: 0, v: 0, draw(ctx) { ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(-1.36 + this.r); ctx.translate(0, 0); ST.art.props.post(ctx); ctx.restore(); }, update(dt) { this.t += dt; if (this.away) { if (!this.gone) { this.gone = 1; this.v = -880; } this.v += 2100 * dt; this.y += this.v * dt; this.x -= 700 * dt; this.r -= 3.4 * dt; if (this.y > 2 && this.v > 0) { this.y = 2; this.away = false; this.r = -0.2; this.x -= 40; S0(m); } } } });
  /** RUMBLE keeps up, more or less */
  const behind = (S, id, by, mg) => { const a = S.a(id); let run = false; return () => { const q = S.q, x = Math.max(q.x - by, mg ? mg.x + 130 : 0), pit = S.m.pitAt(a.x, 30); const go = Math.abs(x - a.x) > 26; if (go && !run) { run = true; } if (x > a.x + 6) a.go(x, U.clamp((x - a.x) * 3.4, 240, 760)); else if (!a.moving && run) { a.rest(); run = false; a.f = 1; } a.y = U.damp(a.y, pit ? -86 : 0, pit ? 16 : 11, S.dt); }; };
  /** ONE. TWO. THREE. He's always counted, after lightning */
  const counting = function* (S, from, to, gap) { if (S.skipping) return; const n = to - from + 1; let last = -1; yield* S.big({ dur: n * gap, min: 99, draw(ctx, t) { ctx.fillStyle = '#08080c'; ctx.fillRect(-400, -400, 2080, 1520); const i = Math.min(n - 1, Math.floor(t / gap)), u = (t % gap) / gap, k = i + from; if (i !== last) { last = i; S.snd('taiko', 0.35 + 0.07 * k, 0.75); S.snd('drum', 0.4 + 0.05 * k, 0.6); } const s = 90 + k * 15, W = ['', 'ONE.', 'TWO.', 'THREE.', 'FOUR.', 'FIVE.', 'SIX.', 'SEVEN.', 'EIGHT.', 'NINE.'][k]; ctx.save(); ctx.translate(640 + (u < 0.3 ? U.rand(-1, 1) * k : 0), 390); ctx.scale(1 + 0.1 * Math.exp(-u * 9), 1 + 0.1 * Math.exp(-u * 9)); ctx.globalAlpha = U.clamp((1 - u) * 3, 0, 1); ctx.font = s + 'px ' + ST.FONTS.BANG; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe14d'; ctx.fillText(W, 0, 0); ctx.restore(); } }); };

  ST.add({
    id: 'seconds', name: 'TEN|SECONDS', kanji: '雷', col: '#e0a800', who: ['volt', 'rumble'],
    note: 'VOLT, courier, of Storm Peak. He\'s never been on time for anything in his life, love. ~~He won\'t be now~~ ==We\'ll see.==',
    after: 'He was on time. I\'ve put it next to his name, the minute and everything, so there\'s no arguing about it. RUMBLE wouldn\'t give me the letter. ~~I know what it says~~ ==I said he could keep it.==',
    lost: ['volt'],
    parts: [
      { id: 'a', name: 'A letter for Last Stop', *run(S) {
        yield* S.card();
        const m = S.stage('road', { as: 'volt', x: 300, z: 0.95, w: 3000, props: [['lamp', 1290], ['chess', 1190, { k: 5 }], ['sign', 1760, { say: 'LAST STOP' }], ['fence', 420, { k: 6 }]] }), V = S.a('volt', { x: 60, f: 1 }), T = S.a('tempo', { x: 1258, f: -1 }), R = S.a('rumble', { x: -200, f: 1 }), ch = m.arena.props.find((q) => q.n === 'chess'); S.wide(1120, 0.95).cut(); yield* S.fadeIn(0.9);
        yield* S.tell('By then there was only the one road out of Storm Peak, and only the one train at the end of it.'); T.pose('think');
        yield* V.dashTo(1050, 980); V.pose('slouch'); S.snd('zap', 0.4); FX.dust(V.x, 0, 8); S.on(['volt', 'tempo'], 1.3);
        yield* S.say('volt', 'Sorry! Sorry sorry sorry! I know! The bridge is out, and then the ##other## bridge is out, and then there was a COW, and—');
        yield* S.say('tempo', 'You\'re eleven minutes late. I came out eleven minutes after I said I would.');
        yield* S.say('volt', 'That\'s ##cheating!##', { pose: 'point' });
        yield* S.say('tempo', 'That\'s planning.'); yield* R.dashTo(880, 640); R.pose('slouch'); S.snd('boom', 0.6, 0.8); S.shake(6); S.on(['rumble', 'tempo'], 1.2);
        yield* S.say('rumble', 'WHAT DID I MISS?'); T.rest(); T.look(R); yield* S.wait(1);
        yield* S.say('tempo', '...Nothing yet.'); T.look(V);
        yield* S.say('tempo', 'One letter. It goes to Last Stop.', { pose: 'offer' }); V.pose('offer');
        yield* S.say('volt', 'It weighs ##nothing!## What\'s in it? Who\'s it for? Who do I ask for? Is it a birthday?'); T.rest(); V.pose('hold');
        yield* S.say('tempo', 'You\'ll know. Open it when you get there. | You\'ll have time.');
        yield* S.say('volt', 'I have never had ##time## in my LIFE!', { pose: 'laugh' });
        yield* S.say('rumble', 'HE HASN\'T.'); S.on(['volt', 'tempo'], 1.45); V.rest();
        yield* S.say('volt', 'You\'re doing the face.');
        yield* S.say('tempo', 'I haven\'t got a face.');
        yield* S.say('volt', 'You\'re doing the one where you\'ve seen how it ##goes.## Go on! How does it go?', { pose: 'lean' }); T.pose('think'); yield* S.wait(0.9);
        yield* S.say('tempo', 'I\'ve played it eleven ways. | This is the one where somebody gets on the train.');
        yield* S.say('volt', 'There you go then! That\'s GOOD! Cheer up!', { pose: 'up1' });
        yield* S.say('tempo', 'Go quickly, Volt. | ...Please.', { pose: 'sad' });
        yield* S.say('volt', 'You never say ##please.##', { pose: 'stand' }); yield* S.wait(0.5);
        yield* S.say('volt', 'Come on, come on, come on! First one there wins!', { pose: 'fist' }); V.go(2700, 1100); S.snd('zap', 0.6); S.on('rumble', 1.2, { k: 4 }); R.look(2000); yield* S.say('rumble', 'IT\'S ALWAYS ##YOU!##'); R.go(2700, 620); yield* S.wait(1.1);
        S.on('tempo', 1.5, { k: 1.4 }); T.look(R); yield* S.wait(1.2); T.f = -1; T.pose('think'); yield* S.wait(0.7); ch.k = 4; S.snd('thunk', 0.6, 1.3); yield* S.wait(0.8); T.pose('bow', 4);
        yield* S.say('tempo', 'Good game.'); yield* S.fadeOut(0.7);
        // the road
        const m2 = S.stage('road', { as: 'volt', x: 300, z: 0.95, w: 5200, pits: [[1860, 2060], [3080, 3330]], plats: [[1080, -140, 230], [3120, -132, 170], [4080, -150, 240]], props: [['fence', 640, { k: 6 }], ['rock', 1500], ['sign', 2300, { say: '4 MILES' }], ['crate', 2700, { k: 1 }], ['rock', 3700], ['fence', 4400, { k: 7 }]] }); S.ally('rumble', { x: 150, dmg: 0.42 }); S.a('volt', { x: 300, f: 1 }); S.wide(600, 0.95).cut(); yield* S.fadeIn(0.5);
        yield* S.say('volt', 'What do you think it is? I think it\'s a cheque. I think it\'s a MAP. I\'m not going to look. ...I could just hold it up to the light—', { pose: 'hold' });
        yield* S.say('rumble', 'SHE SAID ##WHEN YOU GET THERE.##', { pose: 'cross' });
        yield* S.say('volt', 'What light, anyway! Ha! Come on!'); S.a('volt').rest(); S.a('rumble').rest();
        yield* S.goTo(980, { goal: 'GET TO LAST STOP', on: true }); yield* S.wave(['strike', 'scrap', 'strike', 'scrap', 'ellipsis'], { max: 4, w: 1250, on: true, tick: once(S, 'volt', 'Oh, they\'re ##FAST!## I like these ones!') });
        yield* S.goTo(2560, { on: true, tick: along(S, [[1500, 'rumble', 'WAIT FOR ME!'], [2100, 'volt', 'Mind the hole! There\'s a hole!'], [2300, 'rumble', 'WHAT HOLE?']]) }); yield* S.wave(['ellipsis', 'caret', 'strike', 'bracket', 'strike', 'caret'], { max: 4, w: 1250, on: true });
        yield* S.goTo(4250, { on: true }); yield* S.wave(['strike', 'strike', 'asterisk', { kind: 'strike', elite: true }, 'scrap', 'asterisk', 'ellipsis'], { max: 5, w: 1300, tick: once(S, 'rumble', 'I HIT ONE! DID YOU SEE? ...YOU\'D ALREADY LEFT.') });
        const v = S.a('volt'), r = S.a('rumble'); r.look(v); v.look(r); S.on(['volt', 'rumble'], 1.25);
        yield* S.say('volt', 'Four miles! We can do four miles! I can do four miles in, I can do it in—', { pose: 'pointUp' });
        yield* S.say('rumble', 'VOLT.');
        yield* S.say('volt', 'What? What? You\'re doing a face now! Everybody\'s doing faces!', { pose: 'shrug' }); r.f = -1; r.pose('point');
        yield* S.say('rumble', 'WHERE\'S THE ROAD?'); v.look(0); v.pose('shock'); S.snd('slash', 1, 0.5); S.shake(12); const M = ST.fx.margin(m2, { x: Math.max(200, Math.min(v.x, r.x) - 1200), v: 420, pull: 1e9 }); M.always = true; S.cam(Math.min(v.x, r.x) - 260, null, 0.86, 3); yield* S.wait(1.5); M.v = 0;
        yield* S.say('volt', '...That was a ##mountain.## That was my ##mountain.##', { size: 24 }); M.v = 260; yield* S.wait(0.5);
        yield* S.say('volt', '**RUN!**', { pose: 'point' }); v.go(6000, 1000); r.go(6000, 620); yield* S.wait(0.6); yield* S.fadeOut(0.4);
      } },
      { id: 'b', name: 'Don\'t look back', *run(S) {
        const m = S.stage('road', { as: 'volt', x: 620, z: 0.92, w: 7400, down: true, pits: [[1500, 1720], [2320, 2600], [3380, 3700], [4380, 4620], [5230, 5560]], plats: [[2380, -128, 150], [3450, -150, 170], [4900, -140, 200], [5310, -128, 160], [6150, -140, 220]], props: [['fence', 900, { k: 5 }], ['crate', 1260, { k: 1 }], ['rock', 2060], ['sign', 2820, { say: '3 MILES' }], ['crate', 3080], ['barrel', 3140], ['sign', 4120, { say: '2 MILES' }], ['rock', 4720], ['sign', 5700, { say: '1 MILE' }], ['fence', 5900, { k: 8 }], ['lamp', 6900]] });
        const F = S.a('volt', { x: 620, f: 1 }), R0 = S.a('rumble', { x: 420, f: 1 }), M = ST.fx.margin(m, { x: -120, v: [290, 330, 360][m.lv + 1] }); S.wide(700, 0.92).cut(); M.always = true; M.v = 90; yield* S.fadeIn(0.35);
        yield* S.say('rumble', 'I ##AM## RUNNING! THIS IS ME ##RUNNING!##', { hold: 0.2 }); F.rest(); M.always = false; M.v = [290, 330, 360][m.lv + 1]; R0.rest();
        // (some of them are stood in the road)
        for (const [k, x] of [['scrap', 1150], ['strike', 1950], ['caret', 2900], ['bracket', 3150], ['scrap', 4000], ['strike', 4180], ['caret', 4860], ['asterisk', 5080], ['scrap', 5860], ['strike', 6260]]) { const e = m.foe(k, { x, how: 'here', hp: 0.7 }); e.ctrl.nap = 420; }
        const keep = behind(S, 'rumble', 250, M); let lag = false;
        yield* S.goTo(6900, { from: 0, pad: 360, goal: 'RUN', tick: along(S, [[900, 'volt', 'Don\'t look back don\'t look back don\'t look—'], [1800, 'rumble', 'I LOOKED BACK!'], [2700, 'volt', 'Why would you ##DO## that!'], [3800, 'rumble', 'IT\'S EATING THE SIGNS!'], [4760, 'volt', 'Nearly! Nearly nearly nearly!'], [5650, 'rumble', 'GO ON! I\'M RIGHT BEHIND YOU!'], [6400, 'volt', 'You always ##say## that!']], () => { if (S.q.x < 5600) { keep(); return; } const r = S.a('rumble'); r.y = U.damp(r.y, S.m.pitAt(r.x, 30) ? -86 : 0, 11, S.dt); if (!lag) { lag = true; r.go(5740, 420); } else if (!r.moving && !r.hp) r.pose('slouch'); M.v = U.damp(M.v, S.q.x - M.x > 900 ? 60 : 300, 3, S.dt); if (M.x > 5380) M.pull = 1e9, M.v = 0; }) });
        yield* S.fadeOut(0.35);
        // for once
        const s = S.stage('station', { as: 'volt', x: 200, z: 0.86, props: [['lamp', 480], ['bench', 830], ['clock', 1130, { h: 8, at: 14 }], ['lamp', 2180]] }), tr = S.train(1270), V = S.a('volt', { x: -40, f: 1 }); S.wide(1180, 0.86).cut(); yield* S.fadeIn(0.4); void s; yield* V.dashTo(1010, 1150); V.pose('slouch'); S.snd('zap', 0.5); FX.dust(V.x, 0, 10); yield* S.wait(0.3);
        yield* S.say('volt', 'I know! I know, I\'m sorry, I\'m late, has it gone? It\'s gone, hasn\'t it, it\'s always g—', { hold: 0.2 }); V.pose('stand'); V.look(1400); yield* S.wait(0.7);
        yield* S.say('volt', '...It\'s ##here.##'); S.on('volt', 1.35, { dy: -50 }); V.pose('pointUp', 6); yield* S.wait(0.4);
        yield* S.say('volt', 'It goes at quarter past. And it\'s only... | It\'s only ##fourteen minutes past.##'); yield* S.wait(0.6); V.pose('shock');
        yield* S.say('volt', 'I\'m ##EARLY.##'); V.f = -1; V.loop('cheer'); S.wide(1000, 0.95);
        yield* S.say('volt', 'RUMBLE! RUMBLE, I\'M ##EARLY!## COME AND LOOK! COME AND LOOK AT THE **CLOCK**—', { hold: 0.2 }); V.rest(); V.pose('stand'); yield* S.wait(1.6);
        yield* S.say('volt', '...Rumble?', { size: 24 }); yield* S.wait(0.5);
        yield* crowd(S, 'Is that everybody? She goes in a minute, son! Get ##on!##', 860, 330); V.look(1400);
        yield* S.say('volt', 'Yeah! No. Hang on. There\'s one more. He\'s right behind me. He\'s ##always## right behind me.');
        yield* S.say('volt', 'Oh! The letter! I\'ve got ##time!## She said I\'d have—', { pose: 'hold' }); yield* S.letter('Run.');
        yield* S.say('volt', 'Run ##where?## I ##ran.## I\'m ##here.##', { pose: 'shrug' }); V.f = -1; V.pose('stand'); S.on('volt', 1.5, { k: 1.4 }); S.snd('thunder', 0.4, 0.6); yield* S.wait(1.5);
        yield* S.say('volt', 'Oh. | She means get ##on.##', { size: 25 }); V.look(1400); yield* S.wait(1);
        yield* S.act('volt', 'He looks at the train. He looks at the clock. He\'s never seen one from this side before.'); V.f = -1; V.pose('fist', 6);
        yield* S.say('volt', 'He\'s only ever ten seconds behind me. | Ten seconds is ##ages.##'); S.wide(700, 0.86, 4); S.snd('zap', 1); S.snd('thunder', 0.5, 1.3); V.go(-300, 1500); if (!S.skipping) S.m.flash('255,250,210', 0.5); ST.ent(S.m, { T: 0.7, draw(ctx) { const k = Math.min(1, this.t * 3), y = Math.min(-52, -110 + 90 * k), x = 960 - 130 * k; ctx.save(); ctx.translate(x, y); ctx.rotate(sin(this.t * 9) * 0.5); ST.poly(ctx, [-13, -9, 13, -9, 13, 9, -13, 9], '#fbf8ee', 2.6); ctx.restore(); } }); yield* S.wait(0.9); yield* S.fadeOut(0.35); void tr;
      } },
      { id: 'c', name: 'Ten seconds', *run(S) {
        const m = S.stage('road', { as: 'volt', x: 1900, z: 0.95, w: 2700, down: true, props: [['fence', 2080, { k: 8 }]] }), V = S.a('volt', { x: 2800, f: -1 }), R = S.a('rumble', { x: 1290, f: -1 }), D = S.a('sic', { x: 700, f: 1 }); V.hide(); D.pup.fx.lead = { x: 60, y: -70, tight: 0 }; const M = ST.fx.margin(m, { x: 300, v: 0, pull: 1e9 }), pole = beam(m, 1300); R.pose('floor', 200); D.pose(ST.sicPoses.prowl, 200); S.wide(1130, 0.95).cut(); yield* S.fadeIn(0.5);
        yield* S.say('rumble', 'GET ##OFF!## IT\'S ONLY A LEG! I\'VE GOT ##ANOTHER## ONE!'); S.on(['sic', 'rumble'], 1.05); D.go(900, 90); D.pose(ST.sicPoses.prowl); yield* S.wait(0.9); D.to = null; D.pose(ST.sicPoses.howl, 9);
        yield* S.say('sic', 'they were right THERE and they\'re—', { as: 'crowd' }); R.look(D);
        yield* S.say('rumble', 'WHO SAID THAT?'); D.pose(ST.sicPoses.prowl); D.at(960, 0, 1); yield* S.wait(0.4); D.pose(ST.sicPoses.howl, 9);
        yield* S.say('sic', 'only a minute, i only left them for a—', { as: 'crowd' });
        yield* S.say('rumble', '...THAT\'S NOT ##YOUR## VOICE.'); D.pose(ST.sicPoses.coil, 14); S.snd('screech', 0.6, 0.7); yield* S.wait(0.55); D.pose(ST.sicPoses.lunge, 30); D.jump(210, 420); yield* S.wait(0.2);
        // and he's back
        S.snd('zap', 1.2); S.snd('thunder', 0.9, 1.4); if (!S.skipping) m.flash('255,250,210', 0.8); S.shake(14); const pts = []; for (let i = 0; i <= 12; i++) pts.push(2400 - i * 118, -64 + (i % 2 ? 24 : -20)); ST.ent(m, { T: 0.4, draw(ctx) { const k = 1 - this.t / 0.4; ctx.globalAlpha = k; ST.line(ctx, pts, 22 * k, 'rgba(255,214,60,0.55)'); ST.line(ctx, pts, 12 * k + 2, INK); ST.line(ctx, pts, 7 * k + 1.4, '#fff3a8'); ctx.globalAlpha = 1; } }); V.at(1150, 0, -1); V.show(); V.pose('fist', 200); D.at(960, -60, 1); D.fly(-620, -380, -7); D.pup.flash = 0.12; yield* S.wait(0.9); D.at(620, 0, 1); D.pose(ST.sicPoses.heel); S.on(['volt', 'rumble'], 1.25);
        yield* S.meet('sic', 'As it was written', { side: -1 });
        yield* S.say('rumble', 'YOU CAME ##BACK?##'); V.look(R);
        yield* S.say('volt', 'I was ##EARLY!## I had ##TIME!## Get up get up get up!', { pose: 'push' }); V.loop('push'); yield* S.wait(0.5); pole.away = true; S.snd('crunch', 0.8); S.shake(8); V.pose('offer', 20); yield* S.wait(0.4); R.at(1240, 0, -1); R.rest(12);
        yield* S.say('volt', 'There\'s a train. It goes in ten seconds. You\'re going to be on it.', { pose: 'point' });
        yield* S.say('rumble', 'WHAT ABOUT ##YOU?##');
        yield* S.say('volt', 'I\'m ##faster## than you!', { pose: 'hips' });
        yield* S.say('rumble', '...THAT\'S TRUE.'); R.go(3000, 640); yield* S.wait(0.8); V.f = -1; D.pose(ST.sicPoses.prowl); S.on(['sic', 'volt'], 1.05); D.go(760, 120); yield* S.wait(0.4);
        yield* S.say('volt', 'Ten seconds. | You\'ve ##no idea## how much I can do in ten seconds.', { pose: 'cross' }); V.rest();
        const C = S.count(10); let u = 0; M.v = 0; m.lim = null; yield* S.boss('sic', ST.bosses.sic, { x: 760, at: 1500, w: 2100, only: true, lead: { x: 60, y: -70 }, leash: 2300, goal: 'KEEP HIM BUSY: TEN SECONDS', tick: (dt, f) => { u += dt; const n = 10 - Math.floor(u / 2.5); if (n < C.n) { S.snd('tick', 1, n < 4 ? 1.3 : 1); if (n < 4) S.snd('taiko', 0.4); C.set(Math.max(0, n)); if (n === 7) S.bark('volt', 'Three whole seconds! Look at that!'); if (n === 4) S.bark('volt', 'I could do this all ##day!##'); if (n === 2) { S.snd('honk', 0.5, 0.45); S.bark('volt', 'That\'s the whistle! That\'s—'); } } f.hp = Math.max(f.hp, Math.round(f.maxHp * 0.36)); if (n <= 0 && !f.B.act) f.B.over = true; } }); C.off = true;
        const v = S.a('volt'), d = S.a('sic', { x: v.x - 420 < 420 ? 420 : v.x - 420, f: 1 }); d.pup.fx.lead = { x: 60, y: -70, tight: 0 }; d.pose(ST.sicPoses.heel, 200); v.look(d); S.on('volt', 1.2); S.snd('honk', 0.9, 0.42);
        yield* S.say('volt', 'And that\'s ##TIME!##', { pose: 'salute' }); v.f = 1; v.go(3200, 1500); S.snd('zap', 0.9); d.pose(ST.sicPoses.coil, 16); yield* S.wait(0.4); d.pose(ST.sicPoses.lunge, 30); d.go(3000, 1000); yield* S.wait(0.35); yield* S.fadeOut(0.25);
        // the platform
        const s = S.stage('station', { as: 'volt', x: 200, z: 0.9, props: [['lamp', 480], ['bench', 830, { note: 1 }], ['clock', 1130, { h: 8, at: 15 }], ['lamp', 2180]] }), tr = S.train(900), r = S.a('rumble', { x: 860, y: -26, f: -1 }), V2 = S.a('volt', { x: 100, f: 1 }); void s; tr.v = 210; r.pose('reach', 200); r.floor = -26; let ride = true; S.fork((function* () { while (ride) { r.x = tr.x + 16; r.y = -26; yield; } })()); S.wide(720, 0.95).cut(); yield* S.fadeIn(0.25); V2.go(2000, 560); S.fork((function* () { while (ride && !S.skipping) { S.cam(U.clamp((V2.x + tr.x) / 2 + 60, 500, 2000), null, 1.02, 5); yield; } })());
        yield* S.say('rumble', 'COME ON! VOLT! **COME ON!**', { hold: 0.15 }); V2.go(tr.x + 420, 520);
        yield* S.say('volt', 'I\'m going to make it! Rumble, I\'m ##actually## going to—', { hold: 0.05 }); V2.to = null; V2.at(tr.x - 66, 0, 1); V2.pose('reach', 40); tr.v = 40; yield* S.wait(0.45);
        // [ him ]
        const X = V2.x; ST.bracketFx(S.m, V2, 0.3); S.snd('creak', 0.6, 0.7); yield* S.wait(0.3); S.snd('crunch', 1.2); S.snd('clang', 1, 0.7); S.shake(16); V2.pose('shock', 60); tr.v = 520; yield* S.wait(0.25); S.bark('rumble', '**VOLT!**'); yield* S.wait(1.5); ride = false; r.hide(); S.cam(X - 40, null, 1.15, 3); const d2 = S.a('sic', { x: X - 210, f: 1 }); d2.pup.fx.lead = { x: X - 1500, y: -60, tight: 0.5 }; d2.pose(ST.sicPoses.shut, 200); tr.v = 900; yield* S.wait(0.8);
        yield* S.act('volt', 'He watches it go. RUMBLE\'s on it.'); V2.pose('stand', 6); yield* S.wait(0.4); V2.f = -1; V2.pose('listen', 9);
        yield* S.say('volt', 'Hey. | You do ##voices.##', { size: 25 }); d2.pose(ST.sicPoses.heel, 7); yield* S.wait(0.6);
        yield* S.say('volt', 'Okay. Okay okay okay. One delivery. It\'s only short.', { size: 25, pose: 'offer' }); S.on('volt', 1.6, { k: 1.4 }); d2.pose(ST.sicPoses.up, 5); yield* S.wait(0.4);
        yield* S.say('volt', 'Tell him I was on ti—', { hold: 0.02 }); d2.pose(ST.sicPoses.down, 40); S.snd('slice', 1.2, 0.7); if (!S.skipping) S.m.flash('255,250,210', 1); yield* S.crossOut('volt', { ang: 0.5, t: 0.5 }); S.snd('thunder', 0.2, 0.5); yield* S.wait(0.9); yield* S.fadeOut(0.05, '#08080c'); yield* S.wait(0.7);
        yield* counting(S, 1, 9, 0.62);
      } },
      { id: 'd', name: 'Thunder', *run(S) {
        const m = S.stage('station', { as: 'rumble', x: 1300, z: 0.95, props: [['lamp', 480], ['bench', 830, { note: 1 }], ['clock', 1130, { h: 8, at: 15 }], ['lamp', 2180]] }), R = S.a('rumble', { x: 1420, y: -900, f: -1 }), D = S.a('sic', { x: 800, f: 1 }), hole = S.hole('volt', 1010, 1, 'offer'); D.pup.fx.lead = { x: -300, y: -60, tight: 0.2 }; D.pose(ST.sicPoses.heel, 200); S.wide(1120, 0.95).cut(); yield* S.fadeIn(0.05); R.air = true; R.vy = 1500; R.pose('wide', 200); yield* S.until(() => R.y >= 0, 2); R.y = 0; R.air = false; S.snd('thunder', 1.3, 0.7); S.snd('boom', 1.3, 0.6); S.snd('quake', 1); S.shake(26); if (!S.skipping) m.flash('255,250,210', 0.9); R.pose('crouch', 60); FX.ring(R.x, 0, { r0: 40, r1: 420, life: 0.5, color: '255,225,77', w: 16, flat: 0.4 }); FX.rockBurst(R.x, -10, 18, 480, 1, 0); yield* S.wait(0.5);
        yield* S.say('rumble', '**TEN!**', { size: 74 }); R.pose('stand'); S.on(['rumble', 'sic'], 1);
        yield* S.say('rumble', 'I GOT OFF. I\'M HERE. WHERE\'S MY BROTHER?', { pose: 'fist' }); D.pose(ST.sicPoses.howl, 8); yield* S.wait(0.3);
        yield* S.say('sic', 'tell him i was on ti—', { as: 'volt' }); R.pose('stand'); yield* S.wait(0.4); S.on('rumble', 1.4);
        yield* S.say('rumble', 'VOLT? WHERE ##ARE## Y—', { pose: 'listen', hold: 0.1 }); yield* S.wait(0.5); R.rest(); R.look(hole.x); S.cam(1010, null, 1.4, 1.6); yield* S.wait(1.7);
        yield* S.act('rumble', 'It\'s raining everywhere on that platform except for one place, and the place is shaped like somebody.'); S.on('rumble', 1.6); yield* S.wait(0.8);
        yield* S.say('rumble', '...Oh.', { size: 26 }); D.pup.fx.lead.tight = 1; D.pose(ST.sicPoses.yank, 30); S.snd('twang', 0.9, 0.6); D.fly(-900, -260, 0); S.wide(1080, 0.92, 4); yield* S.wait(0.7); D.hide();
        yield* S.say('rumble', 'THAT\'S ##HIS.## YOU GIVE THAT ##BACK!## **YOU GIVE THAT BACK!**', { pose: 'point' }); R.glow = 1.4; S.snd('thunder', 1, 0.8); R.loop('cheer'); yield* S.wait(0.4); R.rest(); m.ultEvery = 6; S.q.dmgMult = 1.7;
        const count = (() => { let u = 0, n = 0; return (dt) => { u += dt; if (u > 1.15) { u = 0; n = (n % 10) + 1; if (n === 10) { const q = S.q; S.snd('thunder', 0.8, 0.9); S.shake(12); if (!S.skipping) m.flash('255,250,210', 0.35); FX.ring(q.x, -20, { r0: 40, r1: 520, life: 0.5, color: '255,225,77', w: 15, flat: 0.5 }); FX.text(q.x, -190, 'TEN!', '#ffe14d', 60); m.addHitbox({ owner: q, attach: q, ox: 0, oy: -70, hw: 420, hh: 130, life: 0.12, dmg: 46, kb: [520, -620], launch: true, heavy: true, stun: 0.6, element: q.def.element, clash: false }); } else if (n > 6) FX.text(S.q.x, -165, String(n), '#ffe14d', 24 + n * 2); } }; })();
        yield* S.wave(['scrap', 'scrap', 'strike', 'caret', 'scrap', 'strike', 'bracket', 'scrap'], { max: 6, at: 1300, w: 2200, goal: 'THUNDER', swing: 3, gap: 0.2, on: true, tick: count }); yield* S.wave(['pilcrow', 'scrap', 'strike', 'scrap', 'caret', 'asterisk', 'strike', 'scrap', 'pilcrow'], { max: 6, at: 1300, w: 2200, swing: 3, gap: 0.2, on: true, tick: (() => { const b = once(S, 'rumble', 'IS THAT ##ALL## OF YOU? IS THAT ##IT?##'); return (dt) => { count(dt); b(); }; })() }); yield* S.wave([{ kind: 'pilcrow', elite: true }, 'strike', 'strike', { kind: 'caret', elite: true }, 'scrap', 'scrap', 'asterisk', { kind: 'scrap', elite: true }], { max: 7, at: 1300, w: 2200, swing: 3, gap: 0.2, tick: count });
        // and then it's quiet
        const r = S.a('rumble'); S.wide(1050, 0.95, 1.4); yield* S.wait(0.8); yield* r.walk(1090, 140); r.look(1010); r.pose('knees', 6); S.on('rumble', 1.45, { k: 1.4, dx: -30 }); yield* S.wait(1);
        yield* S.say('rumble', 'VOLT? | ...I\'M HERE.', { size: 27 }); yield* S.wait(1.1);
        yield* S.say('rumble', 'I\'M ONLY TEN SECONDS.', { size: 25 }); yield* S.wait(0.6);
        yield* S.say('rumble', 'I\'M ONLY EVER TEN SECONDS.', { size: 22 }); yield* S.wait(0.8); r.rest(4); yield* r.walk(900, 120); r.look(830); r.pose('crouch', 7); yield* S.wait(0.5); m.arena.props.find((q) => q.n === 'bench').note = 0; r.pose('hold', 7); yield* S.wait(0.5);
        yield* S.letter('Run.'); yield* S.letter('He won\'t. I\'m sorry. T.', { turn: true, size: 72 }); r.pose('sit', 5); S.cam(960, null, 1.1, 0.9); yield* S.wait(1.6);
        yield* S.tell('There was lightning all that night, a long way off. He counted after every one of them.'); S.bark('rumble', 'ONE... TWO... THREE...', { hold: 2.4 }); yield* S.wait(2.6); yield* S.fadeOut(1);
        yield* S.struck(['volt'], 'On time.');
      } },
    ],
  });

  // =====================================================================
  // 4: THE LONG NIGHT
  // =====================================================================
  /** what's under the ice: his own outline, the wrong way up, and it's looking at him */
  const under = (S) => { const m = S.m, a = S.a('nyx', { x: m.player.x, y: 120, alpha: 0 }), e = ST.ent(m, { layer: 'back', a: 1, off: false, update(dt) { this.t += dt; this.a = U.damp(this.a, this.off ? 0 : 1, 5, dt); if (this.off && this.a < 0.02) this.dead = true; else if (!this.off) { a.x = m.player.x + 8; a.y = 128; } }, draw(ctx) {
    const act = S.has('cryonyx') && !S.a('cryonyx').gone ? S.a('cryonyx') : null, pup = act ? act.pup : m.player.pup, y = act ? act.y : m.player.y, k = U.clamp(1 + y / 240, 0, 1) * this.a; if (k <= 0.02) return; ctx.save(); ctx.beginPath(); ctx.rect(pup.J.hip.x - 200, 3, 400, 260); ctx.clip(); ctx.translate(6 * sin(this.t * 1.1), 8); ctx.scale(1, -1); pup.draw(ctx, { sil: '#12101c', alpha: 0.72 * k }); const h = pup.J.head, f = pup.J.facing; ctx.globalAlpha = k; ctx.fillStyle = '#a99bff'; for (const d of [2, 8]) { ctx.beginPath(); ctx.ellipse(h.x + f * d, h.y + 1, 2, 3.2, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1; } }); return e; };

  ST.add({
    id: 'night', name: 'THE LONG|NIGHT', kanji: '氷', col: '#2f8fd0', who: ['cryonyx', 'nyx'],
    note: 'It\'s been night up there for a hundred years. ~~I can\'t bear it~~ ==I don\'t care for the cold==, love, so I shall be quick.',
    after: 'Nobody died in that one! ~~Yet~~ ==Isn\'t that nice.== She isn\'t in my book, the one in the ice. I did look. ~~I looked under N~~ ==I didn\'t know where to look.==',
    parts: [
      { id: 'a', name: 'Four hundred and one', *run(S) {
        yield* S.card();
        const m = S.stage('glacier', { as: 'cryonyx', x: 420, w: 6000, z: 0.95, pits: [[1560, 1780], [2820, 3090], [3980, 4290]], plats: [[1200, -140, 220], [2880, -136, 150], [4040, -150, 180], [4600, -150, 230]], props: [['rock', 900, { col: '#9cc9e0' }], ['rock', 2300, { col: '#9cc9e0', s: 1.2 }], ['tent', 3500], ['rock', 4800, { col: '#9cc9e0' }]] }), C = S.a('cryonyx', { x: 40, f: 1 }); S.wide(480, 0.9).cut(); const pr = S.prints('boot', 20, 400, 13); pr.v = 0.35; yield* S.fadeIn(1.2); const N = under(S); C.go(430, 130); yield* S.wait(1.6);
        yield* S.tell('He walks up there once a season. He stays for an hour. ~~Nobody\'s ever asked him why~~ ==Everybody knows why.== He\'s never told anybody.'); yield* S.until(() => !C.moving, 6); S.on('cryonyx', 1.2, { dy: 40 }); yield* S.wait(0.6);
        yield* S.say('nyx', 'Four hundred and one.');
        yield* S.say('cryonyx', '...');
        yield* S.say('nyx', 'That\'s how many times you\'ve walked up here. I\'ve been ##counting.## There\'s not a lot else to do, underneath.');
        yield* S.say('cryonyx', '...', { pose: 'stand' }); C.f = 1;
        yield* S.say('nyx', 'No, no. Don\'t strain yourself.'); S.a('cryonyx').rest();
        const hush = { u: 0 }; yield* S.goTo(1000, { goal: 'GO AND SEE HER', on: true }); yield* S.wave(['scrap', 'scrap', 'ellipsis', 'scrap'], { max: 3, w: 1200, on: true, tick: once(S, 'cryonyx', '...Quiet. She\'s sleeping.', { hold: 2.6 }) }); void hush;
        yield* S.goTo(2300, { on: true, tick: along(S, [[1240, 'nyx', 'You could try good evening. On ##anybody.## On the ##snow.##'], [1900, 'nyx', 'Mind the gap. ...You\'re welcome.']]) }); yield* S.wave(['bracket', 'ellipsis', 'caret', 'scrap', 'bracket', 'ellipsis'], { max: 4, w: 1250, on: true, tick: once(S, 'nyx', 'Red. In the ##snow.## No manners at all.') });
        yield* S.goTo(3560, { on: true, tick: along(S, [[2600, 'nyx', 'He heard that. He just isn\'t going to answer. That\'s my job.'], [3200, 'nyx', 'You used to ##sing,## you know. Before. You were terrible.']]) }); yield* S.wave(['strike', 'asterisk', 'strike', 'ellipsis', 'scrap', { kind: 'bracket', elite: true }, 'asterisk'], { max: 5, w: 1250, on: true });
        yield* S.goTo(4900, { on: true, tick: along(S, [[4400, 'nyx', 'Nearly there. Have you thought what you\'re going to ##say## to her?'], [4760, 'nyx', '...No. Of course you haven\'t.']]) }); yield* S.calm(0.2); N.off = true;
        // the door
        const c = S.a('cryonyx'); c.f = 1; const n = S.a('nyx', { extra: true, x: c.x + 330, y: 118, f: -1, alpha: 1 }); n.clip = (ctx) => { ctx.beginPath(); ctx.rect(n.x - 200, -500, 400, 503); ctx.clip(); }; S.on(['cryonyx', n], 1.2); S.snd('gong', 0.3, 0.6); yield* S.over1(1.1, (k) => { n.y = 118 * (1 - U.ease.out(k)); }); n.clip = null; n.pose('cross');
        yield* S.say('nyx', 'And here we are. | This is where you get off.');
        yield* S.say('cryonyx', '...Move.');
        yield* S.say('nyx', 'There it is! One word. That\'s the one he brought.', { pose: 'laugh' });
        yield* S.say('nyx', 'You\'ll go in there, and you\'ll stand in front of her for an hour, and you won\'t say a ##thing.## Four hundred times. That isn\'t a visit. That\'s a ##habit.##', { pose: 'point' });
        yield* S.say('nyx', 'Say hello to her. That\'s all. Out loud. Promise me you\'ll say hello, and I\'ll hold the door.', { pose: 'stand' }); yield* S.wait(0.9);
        yield* S.say('cryonyx', '...', { pose: 'sad' }); yield* S.wait(0.5); c.pose('fist', 5); S.snd('chime', 0.4, 0.5);
        yield* S.say('nyx', 'Right. The ##other## way, then.', { pose: 'fist' }); c.rest(); yield* S.meet('nyx', 'Everything he won\'t say', { side: -1 });
        S.stand('nyx'); yield* S.duel('nyx', { x: c.x + 330, to: 0.04, hp: 1.35, at: 5000, w: 1500, goal: 'GET PAST HIM' });
        const a = S.a('nyx'), b = S.a('cryonyx'); a.pose('kneel', 8); b.look(a); a.look(b); S.on(['cryonyx', 'nyx'], 1.3); yield* S.wait(0.7);
        yield* S.say('nyx', 'Ha. You always did hit harder when you\'d nothing to say.');
        yield* S.say('cryonyx', '...', { pose: 'back' }); b.go(b.x + (a.x > b.x ? 700 : 500), 150); b.f = 1; yield* S.wait(1.2); a.look(9999);
        yield* S.say('nyx', 'Go on, then. Go and ##stand## there.', { pose: 'sad' }); yield* S.fadeOut(0.8);
      } },
      { id: 'b', name: 'Nobody touches the ice', *run(S) {
        const m = S.stage('sanctum', { as: 'cryonyx', x: 900, z: 0.85, props: [['ice', 1200, { r: 0.85 }], ['rock', 420, { col: '#9cc9e0' }], ['rock', 2020, { col: '#9cc9e0', f: -1 }]] }), ice = m.arena.props[0], C = S.a('cryonyx', { x: 500, f: 1 }), N = S.a('nyx', { x: 60, f: 1 }); S.wide(1150, 0.82).cut(); yield* S.fadeIn(1.4); yield* C.walk(1000, 130); C.pose('stand'); S.cam(1200, -170, 1.25, 1); yield* S.wait(1.6); S.cam(1200, -34, 2.1, 1.2); yield* S.wait(1.8);
        yield* S.tell('She\'s been in there a hundred years. Somebody wrote what was the matter with her along the bottom, so that nobody\'d forget.'); N.go(720, 160); S.on(['cryonyx', 'nyx'], 1.1); yield* S.wait(1.2); N.pose('cross');
        yield* S.say('nyx', '"Never wakes in spring." | Who writes a thing like that on somebody\'s ##sister?##');
        yield* S.say('cryonyx', '...');
        yield* S.say('nyx', 'There\'s something the matter with the ##lettering.## It\'s bothered me for a hundred years, and I couldn\'t tell you what it is.', { pose: 'think' }); C.pose('kneel', 6); S.on('cryonyx', 1.45, { k: 1.4, dx: 40 }); yield* S.wait(0.6);
        yield* S.say('nyx', 'Go on. One word. She won\'t bite.');
        yield* S.act('cryonyx', 'He breathes in. He breathes out. It hangs in the air in front of him, and it isn\'t a word.'); yield* S.wait(0.4); ST.fx.splat(1180, -360, 14, { m }); S.snd('splat', 0.8); yield* S.wait(0.5); ST.fx.puddle(m, 1090, 0, 4, 44); C.pose('stand', 14); S.wide(1200, 0.82, 4); yield* S.wait(0.4);
        yield* S.say('cryonyx', '...Off.', { pose: 'fist' }); N.go(890, 300); yield* S.wait(0.4);
        yield* S.say('nyx', 'Oh, now, that\'s just ##rude.## | Don\'t read anything into this.', { pose: 'fist' }); C.rest(); N.rest(); S.ally('nyx', { dmg: 0.42 });
        const G = S.mind({ x: 1200, r: 118, hp: [18, 14, 12][m.lv + 1], name: 'THE ICE', col: '#8fd0ee', onHit: (() => { let u = 0; return (g) => { if (!u && g.hp < g.max * 0.75) { u = 1; S.bark('cryonyx', '**Away.**'); } else if (u === 1 && g.hp < g.max * 0.4) { u = 2; S.bark('nyx', 'They\'re going for ##her!## Forget me, get them ##off!##'); } }; })() });
        yield* S.wave(['scrap', 'scrap', 'strike', 'scrap', 'caret'], { max: 4, at: 1200, w: 2100, goal: 'NOTHING TOUCHES THE ICE', seek: G, on: true, gap: 0.9 }); G.hp = Math.min(G.max, G.hp + 3); yield* S.wave(['strike', 'bracket', 'scrap', 'strike', 'asterisk', 'scrap', 'caret', 'pilcrow'], { max: 5, at: 1200, w: 2100, seek: G, on: true, gap: 0.8 }); G.hp = Math.min(G.max, G.hp + 3); yield* S.wave([{ kind: 'caret', elite: true }, 'scrap', 'strike', 'strike', { kind: 'pilcrow', elite: true }, 'scrap', 'asterisk', 'strike'], { max: 5, at: 1200, w: 2100, seek: G, gap: 0.7 }); G.end();
        const c = S.a('cryonyx'), n = S.a('nyx'); c.go(1000, 240); n.go(860, 240); S.wide(1080, 0.95); yield* S.until(() => !c.moving && !n.moving, 6); c.look(1200); n.look(c); n.pose('cross');
        yield* S.say('nyx', 'Not a scratch on her. | You can say thank you.');
        yield* S.say('cryonyx', '...');
        yield* S.say('nyx', 'Close enough.', { pose: 'shrug' });
        // somebody else
        const E = S.a('rata', { x: 60, f: 1 }); S.wide(760, 0.95, 2); yield* E.walk(560, 130); E.loop('shiver'); c.look(E); n.look(E);
        yield* S.say('rata', 'Don\'t get up, loves! Oh, but it\'s ##bitter## in here. ~~I hate~~ ==I don\'t care for== it at all.');
        yield* S.meet('rata', 'Somebody has to write it down', { side: 1 }); E.rest();
        yield* S.say('rata', 'E. R. Rata. I keep the book. Who came, who won, ~~who\'s next~~ ==who\'s missing==.');
        yield* S.say('nyx', 'And who ##is## missing?'); E.loop('write');
        yield* S.say('rata', 'Rows A and B, at the opening. MANO. And VOLT, of Storm Peak; ten seconds, poor lamb.'); E.rest();
        yield* S.say('nyx', 'Missing ##how?##', { pose: 'stand' });
        yield* S.say('rata', 'There\'s a gentleman with a red pen. ~~He\'s ever so tidy~~ ==So they tell me.== And what he crosses out comes off the page.'); yield* S.wait(0.4); S.on('cryonyx', 1.4);
        yield* S.say('cryonyx', '...Can it put back?'); n.pose('shock');
        yield* S.say('nyx', 'That was ##four words.## In a ##row.##');  S.on(['rata', 'cryonyx'], 1.05); n.rest();
        yield* S.say('rata', 'Oh, not red, love. Red only takes out. You\'d want ##black## for that, and there\'s not been a drop of black seen since ~~he~~ ==well. Not for years.==');
        yield* S.say('cryonyx', 'Black.'); yield* S.wait(0.3); E.go(700, 90); yield* S.wait(0.7);
        yield* S.say('rata', 'And who\'s this? Isn\'t she ##still.## Does she wake up?');
        yield* S.say('cryonyx', 'In spring.');
        yield* S.say('rata', 'That isn\'t what it ##says,## love.'); S.on('rata', 1.6, { k: 1.6 }); yield* S.wait(1); E.pup.fx.mitten = false; E.pose('shock', 14); const mit = { x: E.x + 34, y: -70, vy: -60 }; ST.ent(m, { T: 60, draw(ctx) { if (this.off) return; ST.mitten(ctx, mit.x, mit.y, 1, 0.3, '#2f7bff'); }, update(dt) { this.t += dt; if (mit.y < -7) { mit.vy += 900 * dt; mit.y = Math.min(-7, mit.y + mit.vy * dt); } if (E.pup.fx.mitten !== false) { this.off = true; this.dead = true; } } }); S.snd('flap', 0.4); yield* S.wait(0.8);
        yield* S.act('rata', 'Something drops out of the ledger. It\'s one blue mitten. Somebody made it by hand.');
        yield* S.say('rata', 'It\'s only my bookmark! ~~I\'ve always had it~~ ==I couldn\'t tell you where I got it.==', { pose: 'crouch' }); yield* S.wait(0.4); E.pup.fx.mitten = undefined; E.pose('hugs', 9); S.on('nyx', 1.7, { k: 2 }); n.pose('stand'); n.look(E); yield* S.wait(1.2); n.look(1200); S.cam(1200, -150, 1.8, 2); yield* S.wait(1.9); S.on('nyx', 1.7, { k: 2.6 }); yield* S.wait(0.9);
        yield* S.act('nyx', 'NYX opens his mouth.'); yield* S.wait(0.3);
        yield* S.act('nyx', 'And for the first time in his life, he shuts it again.'); S.on(['nyx', 'cryonyx'], 1.3); c.look(n);
        yield* S.say('cryonyx', '...What.');
        yield* S.say('nyx', 'Nothing.'); E.rest(); S.wide(780, 0.95, 2);
        yield* S.say('rata', 'I\'ll leave you to your quiet. I\'ve ever so many names to get through. ~~Mind how you go~~ ==Do wrap up.=='); E.f = -1; E.go(-200, 170); yield* S.wait(1.5); c.look(1200); S.on('cryonyx', 1.4, { k: 1.5, dx: 40 }); c.pose('reach', 4); yield* S.wait(0.9);
        yield* S.say('cryonyx', '...Black.', { size: 21 }); n.look(c);
        yield* S.say('nyx', 'Oh, no. | He hasn\'t got a face, and I ##know## that face.'); yield* S.wait(0.6); S.wide(1120, 0.82, 1.2); c.go(300, 130); c.f = -1; yield* S.wait(1.7); yield* n.walk(1050, 150); n.look(1200); n.pose('back'); yield* S.wait(0.8);
        yield* S.say('nyx', 'He says good night.', { size: 23 }); yield* S.wait(1.1); yield* S.fadeOut(1.2);
      } },
      ST.bringer.court,
    ],
  });

  // =====================================================================
  // 5: THE MOUNTAIN ASKS
  // =====================================================================
  const FLOWERS = [['flower', 380], ['flower', 640, { s: 0.8 }], ['flower', 1010], ['flower', 1530, { s: 1.2 }], ['flower', 2210], ['flower', 2660, { s: 0.9 }], ['flower', 3340], ['flower', 3420, { s: 0.7 }]];
  ST.add({
    id: 'mountain', name: 'THE MOUNTAIN|ASKS', kanji: '山', col: '#4b9b3d', who: ['grudu', 'fern'],
    note: 'It\'s very green, the valley under Mount Kog. ~~It was~~ ==It is.== A slow man lives there, and a little girl who\'s three weeks old.',
    after: 'GRUDU. ~~Deceased.~~ ==Mountain.== The little one waters him every morning, and tells him that it\'s morning. ~~Nobody ever told me~~ ==I don\'t know why that should upset me.==',
    lost: [{ id: 'grudu', stays: true }],
    parts: [
      { id: 'a', name: 'Good morning, everybody', *run(S) {
        yield* S.card();
        const m = S.stage('valley', { as: 'grudu', x: 800, w: 5600, z: 0.95, kog: 0.5, plats: [[1500, -140, 240], [2900, -150, 230], [3900, -140, 230]], props: [...FLOWERS, ['rock', 880, { s: 1.1 }], ['fence', 1160, { k: 7 }], ['rock', 2400], ['sign', 3000, { say: 'THE GAP' }], ['fence', 3600, { k: 6 }], ['rock', 4300]] }), G = S.a('grudu', { x: 820, f: -1 }), F = S.a('fern', { x: 300, f: -1 }); G.pose('sit', 200); S.wide(660, 0.98).cut(); yield* S.fadeIn(1);
        yield* S.say('fern', 'Good morning, hill! Good morning, ##other## hill! Good morning, tree! Good morning, tree\'s friend!', { pose: 'up1' }); F.f = 1; yield* F.walk(650, 230); S.on(['grudu', 'fern'], 1.3);
        yield* S.say('fern', 'Good morning, Grudu!');
        yield* S.say('grudu', 'Hm.');
        yield* S.say('fern', 'That means ##good morning!##', { pose: 'laugh' }); F.rest(); S.cam(1300, -330, 0.72, 1.6); F.f = 1; yield* S.wait(0.7);
        yield* S.say('fern', 'GOOD MORNING, ##MOUNTAIN!##', { pose: 'up' }); yield* S.wait(1.5); S.on(['grudu', 'fern'], 1.25);
        yield* S.say('grudu', 'He heard you.');
        yield* S.say('fern', 'He never says it ##back.##', { pose: 'sad' });
        yield* S.say('grudu', 'He is saying it. He is slow. You will be a tree by the time he has finished.');
        yield* S.say('fern', 'I\'ll ##wait!##', { pose: 'up1' }); yield* S.wait(0.4); G.pose('kneel', 6); S.snd('quake', 0.25, 0.6); S.shake(4); yield* S.wait(1);
        yield* S.say('grudu', 'Little one. Put the can down.');
        yield* S.say('fern', 'Is he asking you something?', { pose: 'crouch' });
        yield* S.say('grudu', 'Yes. | He asks how many.');
        yield* S.say('fern', 'How many ##what?##', { pose: 'shrug' }); G.f = -1; G.pose('stand', 6); F.f = -1; S.wide(500, 0.9, 3); const run = S.runners(16, -80, 2600, { sp: 400, gap: 80 }); void run; yield* S.wait(1.1);
        yield* crowd(S, 'It\'s ##gone!## The Peak, the road, the station! It\'s all just ##gone!##', 330, 330, { hold: 0.4 }); F.loop('wave');
        yield* S.say('fern', 'Hello! Hello! Have a flower! Hello! Are you all going on ##holiday?##');
        yield* crowd(S, 'It\'s gone white, love. Everything\'s gone ##white.##', 420, 330, { hold: 0.4 }); F.rest(); S.on(['grudu', 'fern'], 1.3); F.look(G); G.look(F);
        yield* S.say('fern', 'Is it ##winter?## I\'ve never seen a winter!');
        yield* S.say('grudu', 'No. Winter ends.'); yield* S.wait(0.5);
        yield* S.say('grudu', 'There is a gap in the mountain. It is the only way out of the valley. We will walk behind them.');
        yield* S.say('fern', 'Why ##behind?##');
        yield* S.say('grudu', 'That is where it is coming from.', { pose: 'fist' }); G.rest(); F.rest(); S.ally('fern', { dmg: 0.4 });
        yield* S.wave(['scrap', 'caret', 'scrap', 'scrap', 'caret'], { max: 4, at: 900, w: 1500, goal: 'STAY BEHIND THEM', on: true, tick: once(S, 'fern', 'Those ones don\'t want a flower, Grudu!') });
        S.runners(9, 700, 3300, { sp: 380 }); yield* S.goTo(1900, { on: true, tick: along(S, [[1300, 'fern', 'Good morning! Keep going! Good morning!']]) }); yield* S.wave(['asterisk', 'strike', 'scrap', 'bracket', 'strike', 'asterisk'], { max: 4, w: 1250, tick: once(S, 'grudu', 'Not on the grass.') });
        const g = S.a('grudu'), f = S.a('fern', { x: g.x - 120 }); g.look(f); f.look(g); S.on(['grudu', 'fern'], 1.3);
        yield* S.say('fern', 'Grudu? When it ##is## winter, I go to sleep. Don\'t I?');
        yield* S.say('grudu', 'Yes.');
        yield* S.say('fern', 'And you wake me up after.');
        yield* S.say('grudu', 'In the spring. I promised.');
        yield* S.say('fern', 'What if you ##forget?##', { pose: 'plead' }); yield* S.wait(0.4);
        yield* S.say('grudu', 'I am a slow man, little one. I am not a forgetful one.', { pose: 'offer' }); f.pose('hugs'); yield* S.wait(0.9); g.rest(); f.rest();
        S.runners(10, 1500, 4600, { sp: 390 }); yield* S.goTo(3150, { on: true }); yield* S.wave(['pilcrow', 'scrap', 'ellipsis', 'caret', 'strike', 'scrap', 'ellipsis'], { max: 5, w: 1300, on: true }); yield* S.goTo(4400, { on: true, tick: along(S, [[3600, 'fern', 'There\'s ever so many of them. Is the gap very big?'], [4000, 'grudu', 'It is big enough.']]) }); yield* S.wave(['strike', 'strike', { kind: 'pilcrow', elite: true }, 'asterisk', 'caret', 'scrap', 'strike'], { max: 5, w: 1300 });
        const g2 = S.a('grudu'), f2 = S.a('fern'); f2.at(g2.x - 110, 0, 1); g2.f = 1; S.shake(9); S.snd('slice', 1, 0.5); S.snd('quake', 0.6); yield* S.wait(0.7); f2.pose('shock'); S.on(['grudu', 'fern'], 1.25);
        yield* S.say('fern', 'What was ##that?##'); yield* S.say('grudu', 'Something at the gap.', { pose: 'fist' }); yield* S.fadeOut(0.5);
      } },
      { id: 'b', name: 'A little off the edges', *run(S) {
        const m = S.stage('valley', { as: 'grudu', x: 900, w: 2900, z: 0.88, nokog: true, props: [['gap', 2150], ['flower', 520], ['rock', 300]] }), G = S.a('grudu', { x: 200, f: 1 }), F = S.a('fern', { x: 80, f: 1 }), T = S.a('trimmer', { x: 1720, f: -1 }); T.hide(); let a = 0.4, step = 0; const pic = ST.ent(m, { draw(ctx) { ctx.save(); ctx.translate(1720, 0); ctx.scale(-1, 1); ST.cutter(ctx, { a, eye: [500, -20], red: 1, st: step, ph: this.t * 7 }, this.t); ctx.restore(); } }); S.wide(1500, 0.86).cut(); yield* S.fadeIn(0.6); G.go(900, 260); F.go(760, 260); yield* S.wait(0.4); yield* S.over1(0.4, (k) => { a = 0.4 + 0.9 * k; }); a = 0; S.snd('slice', 1, 0.8); S.shake(10); ST.fx.scraps(1620, -60, 16, { m, air: true }); yield* S.over1(0.5, (k) => { a = 0.8 * k; }); yield* S.over1(0.1, (k) => { a = 0.8 * (1 - k); }); S.snd('slice', 1, 0.9); S.shake(8); ST.fx.scraps(1620, -60, 16, { m, air: true }); yield* S.until(() => !G.moving, 3); S.on(['grudu', 'fern'], 1.1);
        yield* S.say('fern', 'Is that a ##table?##', { pose: 'point' });
        yield* S.say('grudu', 'No.');
        yield* S.say('fern', 'It\'s got a ##face!## Good morning, tab— ', { pose: 'up1', hold: 0.05 }); yield* S.over1(0.18, (k) => { a = 1.2 * k; }); a = 0; S.snd('slice', 1.2, 0.7); S.snd('clang', 1, 0.7); S.shake(14); yield* S.wait(0.3);
        yield* S.meet('trimmer', 'Just a little off the edges', { side: -1 });
        yield* S.say('grudu', 'It is making the valley smaller.');
        yield* S.say('fern', 'But it\'s the ##right size!##', { pose: 'plead' });
        yield* S.say('grudu', 'Yes.', { pose: 'fist' }); G.rest(); F.rest(); pic.dead = true; S.out('trimmer'); S.ally('fern', { dmg: 0.35 }); yield* S.boss('trimmer', ST.bosses.trimmer, { x: 1720, at: 1300, w: 2000, goal: 'THE TRIMMER' });
        const g = S.a('grudu'), f = S.a('fern'); f.at(g.x + (g.x > 1500 ? -130 : 130), 0); f.look(g); g.look(f); S.on(['grudu', 'fern'], 1.3); yield* S.wait(0.5);
        yield* S.say('fern', 'You broke it.'); yield* S.say('grudu', 'It was very sturdy.', { pose: 'bow' }); yield* S.wait(0.4); yield* S.fadeOut(0.5);
      } },
      { id: 'c', name: 'Sitting down', *run(S) {
        const m = S.stage('valley', { as: 'grudu', x: 1500, w: 2900, z: 0.86, nokog: true, props: [['gap', 2150], ['flower', 1350], ['flower', 1700, { s: 0.8 }]] }), gap = m.arena.props[0], G = S.a('grudu', { x: 1820, f: -1 }), F = S.a('fern', { x: 1960, f: -1 }), M = ST.fx.margin(m, { x: 60, v: 0, pull: 1e9 }); M.always = true; S.runners(14, 300, 2140, { sp: 330, gap: 70 }); S.wide(1450, 0.84).cut(); yield* S.fadeIn(0.6); M.v = 40;
        yield* crowd(S, 'There\'s ##more## behind us! There\'s hundreds! They\'ll never get through in time!', 480, 330, { hold: 0.4 }); S.on(['grudu', 'fern'], 1.2);
        yield* S.say('fern', 'It\'s coming, Grudu. The white.');
        yield* S.say('grudu', 'I see it.', { pose: 'fist' }); G.rest(); F.rest(); S.ally('fern', { dmg: 0.4 }); M.always = false; M.v = 26; m.lim = null;
        const people = (() => { let u = 0; return (dt) => { u -= dt; if (u <= 0) { u = 2.1; S.runners(3, Math.max(M.x + 80, 300), 2140, { sp: 340, gap: 90 }); } }; })();
        yield* S.wave(['strike', 'scrap', 'caret', 'scrap', 'strike', 'asterisk', 'scrap', { kind: 'pilcrow', elite: true }, 'strike', 'caret', 'scrap', 'strike'], { max: 6, at: 1250, w: 2300, swing: 3, gap: 0.5, goal: 'UNTIL THEY\'RE ALL THROUGH', tick: people });
        const g = S.a('grudu', { x: 1760 }), f = S.a('fern', { x: 1880 }); g.at(1760, 0, 1); f.at(1900, 0, -1); M.always = true; M.x = Math.max(M.x, 760); M.v = 24; S.runners(7, 1000, 2140, { sp: 330 }); S.wide(1720, 0.9, 2); yield* S.wait(0.6);
        yield* S.say('fern', 'That\'s everybody! That\'s ##nearly## everybody! Come on!', { pose: 'point' }); yield* S.wait(0.3); g.pose('kneel', 6); S.on(['grudu', 'fern'], 1.25); S.snd('quake', 0.3, 0.6); yield* S.wait(1.1);
        yield* S.say('fern', 'What\'s he asking?', { pose: 'crouch' }); yield* S.wait(0.7);
        yield* S.say('grudu', '...If I am tired.');
        yield* S.say('fern', 'Are you?', { pose: 'stand' }); yield* S.wait(0.8);
        yield* S.say('grudu', 'A little.'); g.pose('offer', 6);
        yield* S.say('grudu', 'Hold this. It is the smallest one I have. It will want looking after.');
        yield* S.say('fern', 'Does it like ##water?##', { pose: 'hold' });
        yield* S.say('grudu', 'No.');
        yield* S.say('fern', 'I\'ll give it some anyway.');
        yield* S.say('grudu', 'Hm.'); yield* S.wait(0.3); g.rest();
        yield* S.say('grudu', 'Go through with the others. Do not look back. It is only weather.');
        yield* S.say('fern', 'What are ##you## going to do?'); yield* S.wait(0.5);
        yield* S.say('grudu', 'Sit down.'); f.look(g); g.f = 1; S.wide(2060, 0.92, 1.4); yield* g.walk(2150, 110); g.f = -1; g.pose('sit', 4); S.shake(5); S.snd('rock', 0.6, 0.6); yield* S.wait(0.8); f.go(2050, 200); yield* S.wait(0.6);
        yield* S.say('fern', 'You said you\'d wake me ##up!## You ##promised!## In the spring! You promised ##twice!##', { pose: 'plead' }); yield* S.wait(0.6); S.on('grudu', 1.4, { k: 1.4, dy: -30 });
        yield* S.say('grudu', 'Yes. | It will have to be you that wakes me, instead.'); yield* S.wait(0.8); g.pose('asleep', 2.6); f.loop('sob'); yield* S.wait(1.1); f.rest(); f.go(2150, 260); f.f = 1; yield* S.wait(0.4); f.hide(); S.snd('quake', 0.9, 0.6); S.wide(1900, 0.72, 1); yield* S.over1(3, (k) => { gap.k = k; if (Math.random() < 0.3) { FX.dust(2150 + U.rand(-90, 90), 0, 2); S.shake(5); } }); g.hide(); S.shake(14); S.snd('rock', 1.2, 0.5); yield* S.wait(0.5);
        // it's come through everything else
        M.v = 620; yield* S.until(() => M.x > 1690, 5); M.v = 90; M.x = Math.min(M.x, 1720); S.shake(12); S.snd('slash', 0.9, 0.5); S.snd('screech', 0.5, 0.5); yield* S.wait(0.8); M.v = 0; for (let i = 0; i < 4; i++) { S.shake(7); S.snd('screech', 0.3, 0.5 + i * 0.08); ST.fx.scraps(M.x, -120 - i * 90, 5, { m, air: true }); yield* S.wait(0.34); } yield* S.wait(1);
        yield* S.tell('It had come through the Peak, and the road, and the station. It came up against GRUDU, and it ~~went round~~ ==stopped.=='); yield* S.fadeOut(1.1);
        // the other side of him
        const v = S.stage('valley', { as: 'grudu', x: 700, w: 2400, z: 0.8, nokog: true, dusk: true, props: [['grudu', 1300], ['flower', 760], ['flower', 1900]] }), f3 = S.a('fern', { x: 980, f: 1 }); void v; S.q.kv = { hide: true, noShadow: true }; S.cam(1200, -300, 0.78).cut(); yield* S.fadeIn(1.2); f3.pose('hold'); yield* S.wait(1); S.on('fern', 1.3, { k: 1, dx: 60, dy: -60 }); yield* S.wait(0.8);
        yield* S.say('fern', 'Good morning, Grudu.'); yield* S.wait(2.2);
        yield* S.say('fern', '...That means good morning.', { size: 23 }); f3.pose('pointDown'); for (let i = 0; i < 6; i++) { ST.ent(S.m, { T: 0.8, i, draw(ctx) { ctx.fillStyle = '#6fc6ea'; for (let j = 0; j < 4; j++) { const y = -62 + 62 * Math.min(1, this.t * 2.2 + j * 0.1); ctx.beginPath(); ctx.arc(1030 + j * 7, y, 3, 0, Math.PI * 2); ctx.fill(); } } }); yield* S.wait(0.16); } S.snd('splash', 0.3, 1.5); yield* S.wait(0.6);
        const E = S.a('rata', { x: 300, f: 1 }); S.wide(860, 0.95, 1.6); yield* E.walk(790, 140); E.loop('write'); yield* S.wait(0.4);
        yield* S.say('rata', 'And what was the gentleman\'s name, love?'); f3.f = -1; f3.pose('hold');
        yield* S.say('fern', 'Grudu. | Why are you writing him down?');
        yield* S.say('rata', 'So that he\'s ~~gone~~ ==remembered.==');
        yield* S.say('fern', 'He isn\'t ##gone.## He\'s ##asleep.## It\'s only winter.'); E.rest(); yield* S.wait(0.9);
        yield* S.say('rata', 'It\'s ever so cold, isn\'t it. ~~Being asleep~~ ==I should think.=='); yield* S.wait(0.5);
        yield* S.say('fern', 'Are you cold? Have a flower.', { pose: 'offer' }); yield* S.wait(0.6);
        yield* S.act('rata', 'She doesn\'t seem to know what to do with it. In the end she puts it in the book.');
        yield* S.say('rata', 'I\'ve got to put ##something,## love.'); E.loop('write'); S.snd('slash', 0.3, 1.4); yield* S.wait(1); yield* S.fadeOut(0.9);
        yield* S.struck(['grudu'], 'She wrote him down anyway.');
      } },
    ],
  });
  void RED;
})();
