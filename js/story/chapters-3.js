/* Stick Legends — STORY MODE: THE RED LINE. Chapters 6, 7 and 8.
   6: a hero, and somebody who doesn't blink.   7: a man, his shadow, and what neither of them said.   8: there's a ninth slot, and there were only ever eight names. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, ST = SL.Story, RED = ST.RED, INK = SL.INK, K = ST.art, UI = SL.UI, sin = Math.sin, cos = Math.cos, abs = Math.abs, TAU = Math.PI * 2;
  const { line, disc, pen } = ST, CY = '#29d3d3', BLACK = '#0b0a0f';
  const crowd = (S, text, x, y, o) => S.say('crowd', text, Object.assign({ at: { x, y }, name: '' }, o));
  const once = (S, id, t, o) => { let u = 0; return () => { if (!u) { u = 1; S.bark(id, t, o); } }; };
  const along = (S, L, more) => { let i = 0; return (dt) => { if (i < L.length && S.q.x > L[i][0]) { S.bark(L[i][1], L[i][2], L[i][3]); i++; } if (more) more(dt); }; };
  /** things to say while a fight's going on: [[seconds, id, text], ...] */
  const during = (S, L) => { let i = 0, u = 0; return (dt) => { u += dt; if (i < L.length && u > L[i][0]) { S.bark(L[i][1], L[i][2], L[i][3]); i++; } }; };
  const RAD = { radio: true };

  // =====================================================================
  // 6: ONE HERO
  // =====================================================================
  /** she's a long way off. It gets here all the same */
  const heat = (S, x) => {
    const m = S.m, T = [0.85, 0.7, 0.58][m.lv + 1]; S.snd('charge', 0.35, 1.5);
    ST.ent(m, { T: T + 0.32, update(dt) { this.t += dt; if (this.t > this.T || (!this.done && m.phase !== 'fight')) this.dead = true; if (this.done || this.dead || this.t < T) return; this.done = 1; S.snd('laser', 0.9, 0.7); S.snd('boom', 0.45, 1.2); m.cam.shake(7); FX.fireBurst(x, -12, 12, 360, 1); const q = m.player; if (m.phase === 'fight' && abs(q.x - x) < 64 && q.y > -170 && !(q.inv > 0)) q.takeHit({ dmg: Math.round(q.maxHp * [0.05, 0.075, 0.1][m.lv + 1]), kb: [360, -460], launch: true, heavy: true, stun: 0.3, kbDir: q.x < x ? -1 : 1, x, element: 'fire' }, m.nobody, q.x, q.y - 50); },
      draw(ctx) { const k = this.t / T; ctx.save(); if (k < 1) { ctx.globalAlpha = 0.25 + 0.5 * k; ctx.fillStyle = RED; ctx.beginPath(); ctx.ellipse(x, 3, 62 * U.ease.out(Math.min(1, k * 1.6)), 9, 0, 0, TAU); ctx.fill(); pen(ctx, 3, RED); ctx.setLineDash([16, 14]); ctx.lineDashOffset = -this.t * 240; ctx.beginPath(); ctx.moveTo(x + 560, -760); ctx.lineTo(x, 0); ctx.stroke(); } else { const a = 1 - (this.t - T) / 0.32; for (const d of [-11, 11]) { line(ctx, [x + 560 + d, -760, x + d, 0], 26 * a + 2, 'rgba(255,96,40,0.55)'); line(ctx, [x + 560 + d, -760, x + d, 0], 13 * a + 1, '#ff5a2a'); line(ctx, [x + 560 + d, -760, x + d, 0], 5 * a + 1, '#fff6d0'); } } ctx.restore(); } });
  };
  /** her lights, going over the roofs. L: [{ x0, x1, sp, w }]. Half a second in one and she knows where you are */
  const lights = (S, L) => {
    const m = S.m, st = m.as, R = { see: 0, cool: 0, n: 0 }, SEEN = ['I ##SEE## YOU, LITTLE SHADOW!', 'THERE! ON THE ROOF! A ##VILLAIN!##', 'NOBODY HIDES FROM THEIR OWN ##HERO!##', 'SMILE, CITIZEN! YOU\'RE IN THE ##LIGHT!##']; st.beams.length = 0; L.forEach((q, i) => st.beams.push({ on: true, q, u: q.u === undefined ? i * 2.1 : q.u, x: q.x0, w: q.w || 104, from: i % 2 ? -300 : 300 }));
    const eye = ST.ent(m, { a: 0, update(dt) { this.t += dt; this.a = U.damp(this.a, m.phase === 'fight' && (R.see > 0.02 || R.cool > 0) ? 1 : 0, 12, dt); }, draw(ctx) { if (this.a < 0.03) return; const h = m.player.pup.J.head, x = h.x, y = h.y - 48, hot = R.cool > 0; ctx.save(); ctx.globalAlpha = this.a; disc(ctx, x, y, 21, hot ? RED : INK, 3, '#ffffff'); pen(ctx, 5, hot ? '#ffffff' : '#ffd34d'); ctx.beginPath(); ctx.arc(x, y, 16, -Math.PI / 2, -Math.PI / 2 + TAU * (hot ? 1 : R.see)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.quadraticCurveTo(x, y - 10, x + 10, y); ctx.quadraticCurveTo(x, y + 10, x - 10, y); ctx.fillStyle = '#ffffff'; ctx.fill(); disc(ctx, x, y, 3.4, INK, 0); ctx.restore(); } });
    R.off = () => { for (const b of st.beams) b.on = false; eye.dead = true; };
    R.tick = (dt) => {
      const q = m.player; let lit = 0; for (const b of st.beams) { b.u += dt * (b.q.sp || 0.8) * [0.8, 1, 1.15][m.lv + 1]; b.x = U.lerp(b.q.x0, b.q.x1, 0.5 - 0.5 * cos(b.u)); b.hot = R.cool > 0; if (abs(q.x - b.x) < b.w * 0.9 && q.y > -430) lit = 1; }
      R.cool -= dt; if (R.cool > 0) return; if (lit && !R.was) S.snd('tick', 0.8, 1.4); R.was = lit; R.see = U.clamp(R.see + (lit ? dt / [0.8, 0.55, 0.42][m.lv + 1] : -dt * 0.8), 0, 1); if (R.see < 1) return;
      R.see = 0; R.cool = 5; S.snd('screech', 0.45, 1.2); S.snd('gong', 0.5, 1.3); S.bark('superior', SEEN[R.n++ % SEEN.length], RAD); heat(S, q.x + q.vx * 0.2); S.fork((function* () { for (let i = 0; i < 2; i++) { yield* S.wait(0.55); if (m.phase === 'fight') heat(S, m.player.x + m.player.vx * 0.2); } })()); if (m.foes().length < 5) for (const d of [-1, 1]) m.foe('scrap', { how: 'drop', x: U.clamp(q.x + d * 240, 60, m.arena.width - 60) });
    };
    return R;
  };
  /** a print, held up to look at. draw(ctx, t): what's on it (640 x 400) */
  const photo = function* (S, cap, draw, o) {
    o = o || {}; S.snd('snap', 0.8); yield* S.big({ dur: o.dur || 8, min: o.min || 1.2, step: o.step, draw(ctx, t) {
      const k = U.ease.outBack(U.clamp(t / 0.35, 0, 1)); ctx.fillStyle = '#121018'; ctx.fillRect(-400, -400, 2080, 1520); K.glow(ctx, 640, 340, 620, '255,220,160', 0.16); ctx.save(); ctx.translate(640, 352); ctx.rotate(-0.03 + (1 - k) * 0.25); ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-350, -250, 720, 540); ctx.fillStyle = '#f7f3e8'; ctx.fillRect(-360, -262, 720, 540); ctx.save(); ctx.beginPath(); ctx.rect(-320, -228, 640, 400); ctx.clip(); ctx.translate(-320, -228); draw(ctx, t); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-320, -228, 640, 400); ctx.font = '38px ' + ST.FONTS.NEAT; ctx.textAlign = 'center'; ctx.fillStyle = '#3c3648'; ctx.fillText(cap, 0, 236); ctx.restore(); if (t < 0.22) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - t / 0.22) + ')'; ctx.fillRect(-400, -400, 2080, 1520); }
    } });
  };
  const wall = (x, c1, c2) => { x.fillStyle = c1; x.fillRect(0, 0, 640, 400); x.fillStyle = c2; x.fillRect(0, 330, 640, 70); line(x, [0, 330, 640, 330], 3.4); };
  /** her, shaking hands with a gap. (There's a lady at a desk in the corner. Nobody mentions her) */
  const shake = () => K.make(640, 400, (x) => { wall(x, '#efc964', '#a8703a'); for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(40 + i * 128, 40, 74, 150); pen(x, 3); x.strokeRect(40 + i * 128, 40, 74, 150); } K.likeness(x, 'rata', 'write', 590, 326, 1.05, -1); x.fillStyle = '#7a4a2a'; x.fillRect(536, 274, 120, 62); pen(x, 3.4); x.strokeRect(536, 274, 120, 62); K.likeness(x, 'superior', 'offer', 214, 392, 2.35, 1); K.likeness(x, 'unknown', 'offer', 396, 392, 2.35, -1, {}); }, 1.5);
  const QS = [['q1', '#8a4a3a', 'cross'], ['q2', '#3a5a6a', 'sad'], ['abbot', '#5a7a3a', 'hold'], ['q4', '#7a5a8a', 'stand'], ['q5', '#b07a3a', 'think']];
  const queue = (who) => K.make(640, 400, (x) => { if (who === undefined) { wall(x, '#c9d3dc', '#8f8a94'); x.fillStyle = '#ffffff'; x.font = '700 34px ' + UI.FONT2; x.textAlign = 'center'; for (const [a, b] of [[320, 70]]) { x.fillStyle = '#d3101c'; x.fillRect(a - 150, b - 40, 300, 56); pen(x, 3.4); x.strokeRect(a - 150, b - 40, 300, 56); x.fillStyle = '#ffffff'; x.fillText('NAMES HERE', a, b); } } QS.forEach(([id, c, p], i) => { ST.extra(id, c, { name: id === 'abbot' ? 'MR ABBOT' : 'SOMEBODY' }); if (who === undefined ? i === 2 : i !== 2) return; K.likeness(x, id, p, 90 + i * 116, 392, 2, 1); }); if (who !== undefined) { const X = 90 + 2 * 116; x.fillStyle = '#6a4a2a'; pen(x, 3); x.beginPath(); x.ellipse(X + 6, 392 - 2 * 121, 34, 7, 0, 0, TAU); x.fill(); x.stroke(); x.fillRect(X - 13, 392 - 2 * 121 - 28, 38, 28); x.strokeRect(X - 13, 392 - 2 * 121 - 28, 38, 28); } }, 1.5);
  /** eyelids, over everything. .to: 0 open, 1 shut */
  const lids = (S) => { const L = { k: 0, to: 0, v: 5 }; S.screenFx = (ctx) => { L.k = U.damp(L.k, L.to, L.v, 1 / 60); if (L.k < 0.004) return; const h = 440 * L.k; ctx.fillStyle = '#08070c'; for (const d of [0, 1]) { const Y = (y) => (d ? 720 - y : y); ctx.beginPath(); ctx.moveTo(-400, Y(-400)); ctx.lineTo(1680, Y(-400)); ctx.lineTo(1680, Y(h * 0.5)); ctx.quadraticCurveTo(640, Y(h * 1.3), -400, Y(h * 0.5)); ctx.closePath(); ctx.fill(); } }; L.off = () => { S.screenFx = null; }; return L; };
  /** one drop of black. at(): where it's got to */
  const drop = (S, at, o) => ST.ent(S.m, Object.assign({ s: 1, draw(ctx) { const p = !this.hide && at(); if (!p) return; const s = this.s, x = p.x, y = p.y + 3 * sin(this.t * 2.4) * s; ctx.save(); K.glow(ctx, x, y, 64 * s, '255,255,255', 0.4 + 0.12 * sin(this.t * 3)); ctx.beginPath(); ctx.moveTo(x, y - 18 * s); ctx.bezierCurveTo(x + 3 * s, y - 9 * s, x + 9 * s, y - 4 * s, x + 9 * s, y + 3 * s); ctx.arc(x, y + 3 * s, 9 * s, 0, Math.PI); ctx.bezierCurveTo(x - 9 * s, y - 4 * s, x - 3 * s, y - 9 * s, x, y - 18 * s); ctx.fillStyle = BLACK; ctx.fill(); pen(ctx, 2.2 * s, '#ffffff'); ctx.stroke(); disc(ctx, x - 3 * s, y + 2 * s, 2.2 * s, '#ffffff', 0); ctx.restore(); } }, o));
  const tin = (S, at) => ST.ent(S.m, { draw(ctx) { const p = !this.hide && at(); if (!p) return; ctx.save(); ctx.translate(p.x, p.y); K.rect(ctx, -7, -9, 14, 17, '#3a3844', 2.6); K.rect(ctx, -7, -3, 14, 6, '#ffcf4a', 0); K.rect(ctx, -8, -13, 16, 5, '#8d8894', 2.4); ctx.restore(); } });

  ST.add({
    id: 'hero', name: 'ONE|HERO', kanji: '英', col: '#d8a520', who: ['sikle', 'superior'],
    note: 'Everybody loves a hero. ~~I\'ve got her down for Thursday~~ ==I\'ve always said so.==',
    after: 'One drop of black! I did write that down. ~~Where is it~~ ==Isn\'t that interesting.== And the gentleman\'s other hand is that NULL, everybody says so. ~~I never said~~ ==I said so too.==',
    lost: ['superior'],
    parts: [
      { id: 'a', name: 'A hundred and four', *run(S) {
        yield* S.card();
        const m = S.stage('roofs', { as: 'sikle', x: 560, w: 5600, z: 0.95, pits: [[1290, 1480], [2700, 2900], [4020, 4240]], plats: [[1960, -150, 220], [3340, -150, 230], [4560, -150, 220]], props: [['tank', 330], ['vent', 800], ['aerial', 1160], ['skylight', 1700], ['vent', 2240], ['tank', 2560], ['skylight', 3120], ['aerial', 3700], ['vent', 4440], ['tank', 4960]] }), A = S.a('sikle', { x: 470, f: 1 }); A.hide(); m.as.beams.length = 0; S.wide(700, 0.9).cut(); yield* S.fadeIn(1);
        yield* S.tell('They put the lights out at nine, and everybody stayed in. ~~There was somebody~~ ==There was nobody== up on the roofs that night.');
        yield* S.say('superior', 'GOOD EVENING, CITIZENS! THERE IS ##NOTHING## TO WORRY ABOUT!', RAD);
        yield* S.say('superior', 'PLEASE STAY INDOORS, AND LEAVE YOUR ##NAME## WITH THE NICE LADY AT THE DESK!', RAD); A.show(); A.pose('cross', 300); A.alpha = 0; S.on('sikle', 1.35); yield* S.over1(0.8, (k) => { A.alpha = k; });
        yield* S.act('sikle', 'He\'s been there since eight.');
        yield* S.say('sikle', 'Eleven streets. A hundred and four names. | Gone by morning.'); yield* S.wait(0.3); S.snd('snap', 1); if (!S.skipping) m.flash('255,255,255', 0.5); const H = S.a('shutter', { x: 1060, f: -1, pose: 'crouch' }); A.look(H); S.on(['sikle', 'shutter'], 1.2); yield* S.wait(0.5); H.rest();
        yield* S.say('shutter', 'Got you! Nine years I\'ve been trying, and that\'s ##twice!##', { pose: 'up1' });
        yield* S.say('sikle', 'You\'re loud.');
        yield* S.say('shutter', 'You\'re ##welcome.## You\'re counting them. I\'ve been ##photographing## them.', { pose: 'hips' }); yield* H.walk(690, 240); H.look(A); H.pose('offer');
        yield* S.say('shutter', 'All hundred and four stood in the queue for her desk. I\'ve got the queue. I\'ve got the desk. And I\'ve got ##this.##'); const P1 = S.skipping ? null : shake(); yield* photo(S, 'SUPERIOR greets a friend of the city', (x) => x.drawImage(P1, 0, 0, 640, 400));
        yield* S.say('shutter', 'It\'s not the film. I ##checked## the film.');
        yield* S.say('sikle', 'Somebody\'s been cut out of it.');
        yield* S.say('shutter', 'That\'s what I said! But then there\'d be a hole in the ##photo.## | That isn\'t a hole in a photo. That\'s a photo of a ##hole.##', { pose: 'shock' }); yield* S.wait(0.6);
        yield* S.say('sikle', 'Noted. | Where is she?'); H.rest();
        yield* S.say('shutter', 'Top of the ##Daily Stick.## Forty-one floors up, under her own face. She\'s got every light in the city out looking for somebody, and I don\'t think it\'s me.', { pose: 'pointUp' });
        yield* S.say('sikle', 'Then don\'t stand near me.'); H.pose('salute'); yield* S.wait(0.2);
        yield* S.say('shutter', 'I never ##could!##'); H.f = -1; H.go(-200, 460); yield* S.wait(0.7); S.out('shutter');
        const L1 = lights(S, [{ x0: 860, x1: 1240, sp: 0.95 }, { x0: 1560, x1: 2080, sp: 0.8 }]); yield* S.goTo(1960, { goal: 'STAY OUT OF THE LIGHT', on: true, tick: along(S, [[1180, 'superior', 'IF YOU SEE ANYBODY DISAPPEARING, TELL ##US!## THEN ##YOU## CAN DISAPPEAR!', RAD]], L1.tick) }); L1.off();
        yield* S.wave(['scrap', 'strike', 'scrap', 'caret', 'strike'], { max: 4, at: 2080, w: 1150, on: true, tick: once(S, 'sikle', 'Quietly.') });
        const L2 = lights(S, [{ x0: 2320, x1: 2680, sp: 1.05 }, { x0: 2920, x1: 3420, sp: 0.9, u: 1.4 }]); yield* S.goTo(3300, { on: true, tick: along(S, [[2420, 'sikle', 'Thirty-one. Thirty-two.'], [2960, 'superior', 'REMEMBER! IF YOU CAN READ YOUR OWN NAME, YOU\'RE ON THE ##LIST!##', RAD]], L2.tick) }); L2.off();
        yield* S.wave(['asterisk', 'scrap', { kind: 'strike', elite: true }, 'caret', 'scrap', 'dagger', 'pilcrow'], { max: 5, at: 3420, w: 1150, on: true, tick: during(S, [[2, 'sikle', 'Clean.'], [11, 'superior', 'THAT NOISE IS ##FIREWORKS,## CITIZENS! GO BACK TO ##BED!##', RAD]]) });
        const L3 = lights(S, [{ x0: 3720, x1: 4000, sp: 1.3 }, { x0: 4260, x1: 4640, sp: 1.15, u: 2 }, { x0: 4620, x1: 5000, sp: 1.2, u: 0.4 }]); yield* S.goTo(5080, { on: true, tick: along(S, [[3760, 'sikle', 'A hundred and two. A hundred and three.'], [4400, 'superior', 'THE PERSON ON THE ROOF IS NOT A HERO! THERE\'S ONLY ##ONE,## AND IT\'S ##ME!##', RAD]], L3.tick) }); L3.off(); yield* S.calm(0.1); const a = S.a('sikle'); a.f = 1; a.pose('stand'); S.on('sikle', 1.35); yield* S.wait(0.3);
        yield* S.say('sikle', 'A hundred and four.'); a.jump(520, 1250); S.snd('whoosh', 0.9); yield* S.wait(0.5); yield* S.fadeOut(0.5);
      } },
      { id: 'b', name: 'Forty-one floors', *run(S) {
        const m = S.stage('roofs', { as: 'sikle', x: 700, w: 2800, z: 0.8, props: [['tank', 330], ['vent', 720], ['billboard', 1400], ['vent', 2060], ['aerial', 2360]] }), bill = m.arena.props.find((q) => q.n === 'billboard'), A = S.a('sikle', { x: 380, f: 1 }), P = S.a('superior', { x: 1500, f: 1 }); m.as.beams.length = 0; m.as.beams.push({ on: true, x: 1500, w: 150, from: 260 }); S.cam(1400, -330, 0.72).cut(); yield* S.fadeIn(0.8); yield* S.wait(0.7); S.wide(1330, 0.95, 1.8); yield* A.walk(1080, 200); A.pose('cross');
        yield* S.say('superior', 'AH! A ##FAN!##'); P.look(A);
        yield* S.say('sikle', 'A hundred and four.');
        yield* S.say('superior', 'YOU\'LL HAVE TO SPEAK UP, CITIZEN! IT\'S VERY ##HIGH## UP HERE, BEING ME!', { pose: 'laugh' });
        yield* S.say('sikle', 'They queued up. They gave you their names. Then he had a list.', { pose: 'point' }); P.rest();
        yield* S.say('superior', 'HE CAME TO MY CITY WITH A RED PEN! I SAID, NOT ##MY## CITY! SO HE SAID, WHAT WOULD YOU SUGGEST?');
        yield* S.say('superior', 'AND I MADE A ##SUGGESTION!##', { pose: 'pointUp' }); A.pose('stand'); S.on('sikle', 1.55, { k: 2 }); yield* S.wait(0.7);
        yield* S.say('sikle', 'The stadium. | That was you.'); S.on(['sikle', 'superior'], 1.15); P.pose('wide');
        yield* S.say('superior', 'ROWS A AND B! MY OWN SEATING PLAN! THEY GET IN ##FREE,## THE FRONT TWO ROWS!');
        yield* S.say('sikle', 'They trusted you.');
        yield* S.say('superior', '##EVERYBODY## TRUSTS ME! IT\'S WHAT I\'M ##FOR!##', { pose: 'hips' });
        yield* S.say('sikle', 'And when he gets to your name?');
        yield* S.say('superior', 'MY NAME\'S ON THE ##BUILDING!##', { pose: 'pointUp' }); yield* S.wait(0.4); A.pose('fist'); P.rest(); P.look(A);
        yield* S.say('sikle', 'Don\'t blink.'); P.glow = 1.6; P.pose('fist', 6);
        yield* S.say('superior', 'OH, I ##NEVER## DO!');
        yield* S.meet('superior', 'One city. One hero.', { side: -1 });
        const f = yield* S.duel('superior', { x: 1560, to: 0.04, hp: 1.2, at: 1400, w: 1900, goal: 'A HUNDRED AND FOUR NAMES', tick: during(S, [[5, 'superior', 'FLIGHT! STRENGTH! ##BREAKFAST!##'], [15, 'superior', 'HOLD STILL AND BE ##SAVED!##'], [24, 'sikle', 'Rows A. And B.'], [34, 'superior', 'THEY\'LL PUT UP A ##STATUE!## OF ##ME!##']]) }); void f;
        // she's down, and somebody's come up
        const p = S.a('superior'), a = S.a('sikle'), cx = U.clamp((p.x + a.x) / 2, 1080, 1720); p.at(cx + 130, 0, -1); a.at(cx - 60, 0, 1); p.pose('kneel', 9); a.pose('stand'); S.on(['sikle', 'superior'], 1.3); yield* S.wait(0.6);
        yield* S.say('superior', 'I CAN\'T LOSE ON MY OWN ##ROOF!## WHAT WILL THEY PUT ON THE ##POSTERS?##', { pose: 'plead' }); a.pose(SL.POSES.slashHighW || ST.penPoses.raise, 9); a.glow = 1; yield* S.wait(0.4);
        yield* S.say('sikle', 'A hundred and five.'); yield* S.wait(0.2);
        yield* S.say('unknown', 'No. That one is mine.', { at: { x: 1010, y: 250 } }); const nx = cx + 330; ST.fx.rule(m, 2600, -760, nx, -60, { w: 10, grow: 0.08, life: 0.9 }); S.snd('slash', 1, 0.6); S.shake(9); const N = S.a('unknown', { x: nx, f: -1 }); N.flash(0.2); a.glow = 0; a.rest(); a.back = true; yield* a.leap(-150, 420); a.f = 1; S.on(['sikle', 'unknown'], 1.05); yield* S.wait(0.4); p.f = 1;
        yield* S.say('superior', 'YOU! ##GOOD!## TELL HIM WHOSE CITY THIS IS!', { pose: 'point' });
        yield* S.say('unknown', 'Thank you for the plan. It was very legible.');
        yield* S.say('superior', 'WE HAD A ##DEAL!## ONE CITY! ONE HERO! IT\'S ON THE ##SIGN!##', { pose: 'pointUp' });
        yield* S.say('unknown', 'I did read it. I\'ve read it through twice. It doesn\'t need one.'); yield* S.wait(0.7); yield* ST.herBest(S, p, a, N, cx); p.pose('stand', 5); S.cam(cx + 60, -230, 0.95, 1.5); yield* S.wait(1.1); p.f = -1; yield* S.wait(0.5);
        yield* S.act('superior', 'There\'s somebody at every window in the city. She looks at them, and she puts her hands on her hips.'); p.pose('hips', 9); S.on('superior', 1.5, { k: 1.6 }); yield* S.wait(0.5);
        yield* S.say('superior', 'FEAR NOT, CITI—', { hold: 0.02 }); N.pose(ST.penPoses.done, 60); S.cam(1400, -270, 0.74, 9).cut(); S.fork(S.over1(0.22, (k) => { bill.cut = k; })); S.snd('slash', 1.3, 0.5); S.snd('crumble', 0.9); yield* S.crossOut('superior', { ang: -0.42, t: 0.4, len: 420, w: 14 }); m.as.beams[0].on = false; ST.fx.scraps(1400, -330, 26, { m, air: true }); S.shake(18); yield* S.wait(1.6); N.pose('back', 7);
        // he doesn't look away
        N.at(cx + 330, 0, -1); a.at(cx - 210, 0, 1); a.pose('stand'); S.on(N, 1.5, { k: 1.5 }); const L = lids(S); yield* S.wait(1);
        yield* S.act('unknown', 'Nobody\'s ever said what he looks like. It\'s like looking at a hole in the page. It hurts, and you blink.', { hold: 0 }); L.to = 0.86; L.v = 1.6; yield* S.wait(1.3);
        yield* S.say('sikle', '**Don\'t blink.**', { at: { x: 640, y: 420 }, size: 34 }); L.to = 0; L.v = 9; S.on(N, 1.9, { k: 2 }); yield* S.wait(0.5); const O = S.a('obelus', { x: N.x, f: -1 }); O.pose('back', 300); O.alpha = 0; S.snd('charge', 0.6, 0.5); yield* S.over1(2.4, (k) => { O.alpha = k; N.alpha = 1 - U.clamp((k - 0.6) / 0.4, 0, 1); if (Math.random() < 0.35) FX.add({ type: 'dot', x: O.x + U.rand(-90, 90), y: -U.rand(10, 190), vx: 0, vy: U.rand(-30, 30), life: 0.35, size: 5, size1: 1, color: '12,11,16', add: false }); }); S.out('unknown'); L.off(); S.snd('gong', 0.8, 0.5); yield* S.wait(0.5);
        yield* S.meet('obelus', 'The Editor', { side: -1 }); S.on(['sikle', 'obelus'], 1.15);
        yield* S.say('obelus', 'Oh. You\'re still looking.');
        yield* S.say('sikle', 'I look at things.');
        yield* S.say('obelus', 'They generally blink. It saves us both the trouble.');
        yield* S.say('sikle', 'What are you?');
        yield* S.say('obelus', 'I take out what isn\'t needed. There is such a lot of it. All those years, and nobody ever once took anything out.', { pose: 'pointDown' }); O.rest();
        yield* S.say('sikle', 'Somebody\'s helping you.');
        yield* S.say('obelus', 'I\'ve two hands, and they are both very good. One of them barks. The other one you have met.'); a.pose('fist');
        yield* S.say('sikle', 'Who.');
        yield* S.say('obelus', 'That isn\'t your line.'); O.pose(ST.penPoses.raise, 8); yield* S.wait(0.4);
        const at = yield* S.boss('obelus', ST.bosses.glimpse, { x: O.x, at: 1400, w: 2000, goal: 'LAND ONE CUT', tick: (() => { let n = 0; return (dt, e) => { if (!e.B.onOpen) e.B.onOpen = () => { n++; if (n === 1) { S.bark('sikle', 'He stops to ##read## it.', { hold: 3 }); S.aim('HE ONLY STANDS STILL WHEN HE\'S JUST DRAWN A LINE'); } }; }; })() });
        // it's black
        const s = S.a('sikle'), ox = U.clamp(at.x, 900, 1900), o = S.a('obelus', { x: ox, f: s.x < ox ? -1 : 1 }), sd = s.x < ox ? -1 : 1; o.pup.fx.cut = 1; o.pose('shock', 300); s.at(ox + sd * 240, 0, -sd); s.pose('fist', 200); S.on(['sikle', 'obelus'], 1.25).cut(); yield* S.wait(0.9); o.pose('hat', 5); S.on('obelus', 1.9, { k: 1.8 }); yield* S.wait(1.2); o.pose('hold', 6);
        yield* S.act('obelus', 'He puts a hand up to his face. Then he looks at the hand.');
        yield* S.say('obelus', 'Oh.'); yield* S.wait(0.7);
        yield* S.say('obelus', 'It\'s black. | I had always wondered.'); yield* S.wait(0.6); o.pose('back', 6); let dy = -120, dv = 0, dx = ox + sd * 20; const D = drop(S, () => ({ x: dx, y: dy }), { s: 0.7 }); D.fall = 1; S.fork((function* () { while (dy < -9) { dv += 1500 * S.dt; dy = Math.min(-9, dy + dv * S.dt); yield; } S.snd('splash', 0.4, 1.6); })());
        yield* S.say('obelus', 'Keep it, if you like. I\'ve never found a use for it.'); ST.fx.rule(m, ox, -60, ox - sd * 1300, -840, { w: 8, grow: 0.08, life: 0.9 }); S.snd('slash', 0.8, 1.2); S.out('obelus'); yield* S.wait(1); S.wide(ox, 0.95, 2);
        // what it's for
        const H = S.a('shutter', { x: ox - 900, f: 1 }); yield* H.dashTo(s.x - 120 < ox - 60 && sd < 0 ? s.x - 120 : ox - 150, 640); H.look(ox); H.pose('up1'); S.on([s, H], 1.15);
        yield* S.say('shutter', 'I got it! I got the sign coming down! I got ##him!## I got a ##face!## I got—'); H.pose('write');
        yield* S.say('shutter', '...There\'s something on the print. It\'s splashed. Hang on.'); if (!S.skipping) { const B = queue(), M = queue(1); let snd = 0; yield* photo(S, 'The queue, Tuesday', (x, t) => { x.drawImage(B, 0, 0, 640, 400); const u = U.clamp((t - 1.1) / 0.45, 0, 1), k = U.ease.inOut(U.clamp((t - 1.7) / 1.8, 0, 1)); if (t > 1.1) disc(x, 326, U.lerp(-20, 120, u * u), 11, BLACK, 0); if (u >= 1 && !snd) { snd = 1; S.snd('splash', 0.5, 1.5); S.snd('chime', 0.7, 0.8); } if (k > 0) { x.save(); x.beginPath(); x.rect(262, 60, 130, 340 * k); x.clip(); x.drawImage(M, 0, 0, 640, 400); x.restore(); if (k < 1) for (let i = 0; i < 5; i++) disc(x, 276 + i * 25, 60 + 340 * k + 5 * sin(t * 9 + i), 6 + 3 * sin(i * 2 + t * 5), BLACK, 0); } }, { min: 4.2, dur: 9 }); }
        S.snd('bell', 0.5); yield* crowd(S, 'Hello? | ...Why\'s it so dark?', 250, 560); H.pose('shock');
        yield* S.say('shutter', 'That\'s Mr Abbot! From the ##chip shop!## He was a gap! He was a gap a minute ##ago!##'); s.look(H);
        yield* S.say('sikle', 'Red takes out.');
        yield* S.say('shutter', 'And black puts ##back.##'); yield* S.wait(0.5); s.look(ox); H.look(ox); S.cam(ox + sd * 150, -50, 1.5, 2); yield* S.wait(0.8);
        yield* S.say('sikle', 'How much of it is there?');
        yield* S.say('shutter', 'That. There. On the floor. | That\'s the lot.', { pose: 'pointDown' }); S.on([s, H], 1.25);
        yield* S.say('shutter', 'Film tin. Keeps the light out. Keeps ##anything.##', { pose: 'offer' }); yield* s.walk(ox + sd * 34, 200); s.look(ox); s.pose('crouch', 9); yield* S.wait(0.6); D.hide = true; s.pose('hold', 8); const T = tin(S, () => ({ x: s.pup.J.hF.x + s.f * 5, y: s.pup.J.hF.y - 4 })); S.snd('click', 0.8); H.rest(); yield* S.wait(0.4);
        const E = S.a('rata', { x: ox + 760, f: -1 }); S.wide(ox + 130, 0.95, 2.2); yield* E.walk(ox + 250, 190); s.look(E); H.look(E); S.on([s, E], 1.12);
        yield* S.say('rata', 'Oh, ##there## you are, loves. I came as soon as I\'d ~~written it down~~ ==heard==. That poor woman. ~~Thursday, I said~~ ==Such a shock.==');
        yield* S.say('sikle', 'He\'s got two hands. One\'s the dog. He says I\'ve met the other.');
        yield* S.say('shutter', 'It\'s NULL! It\'s ##got## to be! Every time somebody goes, there he is, stood in the ##gap,## I\'ve got him on—', { hold: 0.05, pose: 'point' });
        yield* S.say('rata', '==Yes.== NULL. ~~Good~~ ==How awful.=='); H.rest(); S.on('sikle', 1.6, { k: 2 }); yield* S.wait(0.7);
        yield* S.say('sikle', 'You answered before she\'d finished.');
        yield* S.say('rata', 'Did I? ~~I\'d read ahead~~ ==I do get ahead of myself.== | And what\'s that you\'ve got in the little tin, love?');
        yield* S.say('sikle', 'Film.'); yield* S.wait(0.6); S.on('rata', 1.7, { k: 1.2 });
        yield* S.act('rata', 'It\'s forty-one floors up to that roof, and the lift\'s been out since Tuesday.'); yield* S.wait(0.3);
        yield* S.act('rata', 'She isn\'t out of breath.'); yield* S.wait(0.7); S.on([s, H], 1.25); s.look(H);
        yield* S.say('shutter', 'So where do you ##keep## a thing like that?');
        yield* S.say('sikle', 'North. With the one man in the world who won\'t tell anybody.'); s.look(9999); yield* S.wait(0.3); T.hide = false; s.jump(560, 1200); S.snd('whoosh', 0.8); yield* S.wait(0.7); s.hide(); T.hide = true; S.on(['shutter', 'rata'], 1.2); E.loop('write'); yield* S.wait(0.9);
        yield* S.say('rata', '~~North.~~ ==Well!== I\'d better be getting along.'); yield* S.fadeOut(0.9);
        yield* S.struck(['superior'], 'FEAR NOT, CITI—');
      } },
      ST.bringer.street,
    ],
  });

  // =====================================================================
  // 7: WHAT HE DIDN'T SAY
  // =====================================================================
  /** ice up to the neck. k: 1 whole .. 0 */
  const iced = (a, o) => { const I = Object.assign({ k: 1 }, o); a.over = (ctx, pup, J) => { if (I.k <= 0.01) return; const x = J.hip.x, top = J.neck.y - 2, k = I.k; ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.4); const Q = [x - 58, 4, x - 66, -46, x - 44, top + 16, x - 24, top + 2, x - 8, top + 12, x + 12, top - 2, x + 36, top + 12, x + 58, -52, x + 70, 4]; K.shape(ctx, Q, 'rgba(140,200,238,0.74)', 4, '#16305f'); K.shape(ctx, [x - 58, 4, x - 66, -46, x - 44, top + 16, x - 24, top + 2, x - 34, 4], 'rgba(222,242,255,0.6)', 0); line(ctx, [x + 20, top + 14, x + 34, -40, x + 26, 0], 2.4, 'rgba(255,255,255,0.8)'); line(ctx, [x - 10, top + 20, x - 2, -34, x - 14, -10], 2, 'rgba(255,255,255,0.55)'); ctx.restore(); }; return I; };
  /** up out of the ice (or down into it): only what's above the line shows */
  const above = (a) => { a.clip = (ctx) => { ctx.beginPath(); ctx.rect(a.x - 260, -700, 520, 703); ctx.clip(); }; return a; };

  ST.add({
    id: 'shadow', name: 'WHAT HE|DIDN\'T SAY', kanji: '影', col: '#6a55c9', who: ['nyx', 'cryonyx'],
    note: 'A man fell out with his own shadow, love. ~~It was ever so easy~~ ==It was ever so sad.== Mind the ice.',
    after: 'Nobody died in that one either. He hasn\'t got a reflection any more, ~~which is two for the price of one~~ ==which must be lonely.== I\'m minding the drop for them. ~~It\'s gone~~ ==It\'s quite safe.==',
    parts: [
      { id: 'a', name: 'Big steps', *run(S) {
        yield* S.card();
        const m = S.stage('lake', { as: 'nyx', x: 640, w: 5000, z: 0.9, pits: [[1960, 2150], [2980, 3210], [3900, 4120]], plats: [[1500, -145, 220], [2990, -140, 170], [4260, -150, 230]], props: [['reeds', 200], ['shard', 760, { k: 0.8 }], ['reeds', 1800], ['shard', 2480, { k: 1 }], ['reeds', 3420], ['shard', 4480, { k: 0.8 }]] }), N = above(S.a('nyx', { x: 620, y: 124, f: 1 })), I = S.a('sikle', { x: 1130, f: -1, pose: 'shock' }), ic = iced(I); S.wide(780, 0.86).cut(); const pr = S.prints('boot', 60, 4900, 13); pr.k = 1; yield* S.fadeIn(1.4); yield* S.wait(0.8);
        yield* S.tell('He never goes further than the lake. ~~I hadn\'t planned on him going further than the lake~~ ==He never has before.=='); S.snd('ice', 0.4, 0.6); yield* S.over1(1.3, (k) => { N.y = 124 * (1 - U.ease.out(k)); }); N.clip = null; N.pose('cross'); S.on('nyx', 1.3, { k: 2 });
        yield* S.say('nyx', 'He\'s gone out. | He didn\'t say where he was going. He didn\'t say he was ##going,## and ##then## he didn\'t say where.');
        yield* S.say('nyx', 'A hundred years I\'ve been fastened to that man\'s feet, and he\'s found a way to ##sneak.##', { pose: 'shrug' }); yield* S.wait(0.3);
        yield* S.say('sikle', 'Over here.', { at: { x: 1130, y: 420 } }); N.rest(); N.f = 1; yield* N.walk(1010, 210); S.on(['nyx', 'sikle'], 1.35); N.pose('lean');
        yield* S.say('nyx', 'Well. You look ##dreadful.##');
        yield* S.say('sikle', 'I\'ve been colder.');
        yield* S.say('nyx', 'No you haven\'t.');
        yield* S.say('sikle', '...No.'); N.pose('stand'); N.look(I); yield* S.wait(0.5);
        yield* S.say('nyx', 'Hang on. I ##know## this ice.', { pose: 'think' });
        yield* S.say('sikle', 'I brought him something to look after. The one man in the world who\'d never tell anybody.');
        yield* S.say('nyx', 'And?', { pose: 'shrug' });
        yield* S.say('sikle', 'He told me something.'); N.pose('shock');
        yield* S.say('nyx', 'He ##said## something? To ##you?##');
        yield* S.say('sikle', 'One word.');
        yield* S.say('nyx', '##Which?##', { pose: 'plead' });
        yield* S.say('sikle', '"Sorry."'); N.pose('stand', 5); S.on('nyx', 1.7, { k: 1.4 }); yield* S.wait(1.5);
        yield* S.say('nyx', '...He\'s never said that to ##me.##', { size: 23 }); yield* S.wait(0.7); S.on(['nyx', 'sikle'], 1.35);
        yield* S.say('nyx', 'What did you bring him?');
        yield* S.say('sikle', 'A drop of something black. | It puts people back.'); yield* S.wait(0.7); N.pose('sad', 6);
        yield* S.say('nyx', 'Oh, you ##idiot.##'); yield* S.wait(0.2);
        yield* S.say('nyx', 'Not you. | ...Well. Also you.', { pose: 'shrug' });
        yield* S.say('sikle', 'Go on. I\'ll keep.');
        yield* S.say('nyx', 'You\'ll keep until ##March.##', { pose: 'laugh' });
        yield* S.say('sikle', 'Noted.'); void ic;
        yield* S.goTo(1760, { goal: 'FOLLOW HIS FOOTPRINTS', on: true, tick: along(S, [[1330, 'nyx', 'Big steps. He\'s hurrying. He ##never## hurries.']]) });
        yield* S.wave(['scrap', 'ellipsis', 'strike', 'scrap', 'ellipsis'], { max: 4, at: 1500, w: 1150, on: true });
        yield* S.goTo(2620, { on: true, tick: along(S, [[1880, 'nyx', 'He fell through, just here. When he was six. I was already under. I said, "well, ##this## is nice."', { hold: 5 }]]) });
        yield* S.wave(['caret', 'strike', 'asterisk', 'ellipsis', 'bracket', 'scrap'], { max: 5, at: 2500, w: 900, on: true, tick: during(S, [[2, 'nyx', 'I\'m having a very bad ##evening,## and you\'re ##punctuation.##']]) }); const sh = S.prints('shoe', 3260, 4900, 24); sh.k = 1;
        yield* S.goTo(3620, { on: true, tick: along(S, [[2780, 'nyx', 'You could have ##asked## me. I\'m literally ##attached## to you.'], [3330, 'nyx', 'Hold on. That\'s ##two## sets of shoes. Whose are ##those?##']]) });
        yield* S.wave([{ kind: 'ellipsis', elite: true }, 'strike', 'dagger', 'strike', 'caret', { kind: 'pilcrow' }, 'asterisk', 'scrap'], { max: 5, at: 3600, w: 1050, on: true });
        yield* S.goTo(4640, { on: true, tick: along(S, [[4220, 'nyx', 'Somebody\'s walking right ##beside## him. That\'s ##my## bit.']]) }); yield* S.calm(0.1); const n = S.a('nyx'); n.f = 1; n.pose('stand'); S.on('nyx', 1.35); yield* S.wait(0.4);
        yield* S.say('nyx', 'Who goes for a walk on a frozen lake in ##those## shoes?', { pose: 'think' }); yield* S.fadeOut(0.8);
      } },
      { id: 'b', name: 'One word', *run(S) {
        const m = S.stage('lake', { as: 'nyx', x: 460, w: 2600, z: 0.85, props: [['reeds', 260], ['shard', 620, { k: 0.8 }], ['reeds', 2200], ['shard', 2380, { k: 1.1 }]] }), C = S.a('cryonyx', { x: 1330, f: 1 }), E = S.a('rata', { x: 1424, f: -1 }), N = S.a('nyx', { x: 180, f: 1 }); C.pose('hold', 300); E.pose('lean', 300); const D = drop(S, () => { const J = C.pup.J; return { x: (J.hF.x + J.hB.x) / 2 + C.f * 4, y: Math.min(J.hF.y, J.hB.y) - 16 }; }); S.wide(1320, 1.02).cut(); yield* S.fadeIn(1.4); S.on(['cryonyx', 'rata'], 1.5, { k: 0.8 }); yield* S.wait(0.8);
        yield* S.say('rata', 'One drop, on the very last letter. That\'s all it\'d take, love. ~~I should know~~ ==I\'ve read it ever so carefully.==');
        yield* S.say('cryonyx', '...');
        yield* S.say('rata', 'She\'d be awake by breakfast. A hundred years is such a ##long## time to be asleep. ~~It\'s so cold~~ ==I should think it\'s cold.=='); N.go(960, 190); S.wide(1180, 1.0, 2); yield* S.until(() => !N.moving, 6);
        yield* S.say('nyx', 'Evening, all. | ##Lovely## shoes.', { pose: 'cross' }); E.pose('shock', 14); C.look(N);
        yield* S.say('rata', 'Oh! ~~Not you~~ ==You made me jump.== I was only keeping him company.'); E.rest();
        yield* S.say('nyx', '##I## keep him company. It\'s a very small job, and it\'s ##mine.##'); yield* S.wait(0.4); E.go(1720, 130); N.rest(); yield* N.walk(1190, 150); S.on(['nyx', 'cryonyx'], 1.4);
        yield* S.say('nyx', 'Show me.'); C.pose('offer', 6); yield* S.wait(0.9); S.on('cryonyx', 2, { k: 2, dx: -30 }); yield* S.wait(1); S.on(['nyx', 'cryonyx'], 1.35);
        yield* S.say('nyx', 'That writes ##once,## you know. One line. Whatever you like, and it ##stays## written.');
        yield* S.say('cryonyx', '...Yes.');
        yield* S.say('nyx', 'There are a hundred thousand people in that white, Cryo. There\'s MANO. There\'s the boy who was never on time. Somebody had a ##dinner## on.', { pose: 'point' }); C.pose('hold', 7); yield* S.wait(0.4);
        yield* S.say('cryonyx', '...She\'s one.'); N.pose('shrug');
        yield* S.say('nyx', 'She\'s ##asleep!## She\'ll keep! It\'s the one thing she\'s ##good## at! Write somebody back who knows how to ##stop## him!');
        yield* S.say('cryonyx', '...No.');
        yield* S.say('nyx', 'Why not?', { pose: 'stand' });
        yield* S.say('cryonyx', '...'); yield* S.wait(0.4);
        yield* S.say('nyx', 'Fine. ##I\'ll## say it. I always do.', { pose: 'hips' });
        yield* S.say('nyx', 'You\'re frightened he\'ll get to the bottom of that list, and there won\'t ##be## a spring. And you promised her one.', { pose: 'stand' }); S.on('cryonyx', 1.7, { k: 1.6 }); yield* S.wait(0.8);
        yield* S.say('cryonyx', '...Stop.');
        yield* S.say('nyx', 'So you\'d have one morning. Everybody in the whole ##world,## for one morning with her in it. And you won\'t even say it out ##loud!##', { pose: 'plead' }); C.pose('fist', 5); S.shake(7); S.snd('ice', 0.9, 0.5); FX.iceBurst(C.x, -4, 14, 360, 0.7);
        yield* S.say('cryonyx', '**Stop.**', { size: 34 }); S.on(['nyx', 'cryonyx'], 1.5, { k: 1.4 }); yield* S.wait(0.7);
        yield* S.say('nyx', 'Say it, and I\'ll get out of your way. That\'s all I\'ve ever wanted. ##One sentence.## I\'d carry that thing up there ##for## you.', { size: 24, pose: 'offer' }); yield* S.wait(1.6);
        yield* S.say('cryonyx', '...', { size: 22 }); yield* S.wait(0.9); N.pose('sad', 5);
        yield* S.say('nyx', '...No. | No, I didn\'t think so.', { size: 23 }); D.hide = true; C.rest(); N.pose('fist', 7);
        yield* S.meet('cryonyx', 'He promised her spring', { side: -1 }); S.out('rata');
        yield* S.duel('cryonyx', { to: 0.04, hp: 1.35, at: 1300, w: 1900, goal: 'TAKE IT OFF HIM', tick: during(S, [[4, 'nyx', 'You could just ##ask!##'], [13, 'nyx', 'I know every move you\'ve ##got!## I was ##under## them!'], [23, 'nyx', 'We did this when we were nine! You ##cried!##'], [32, 'cryonyx', '...Stop ##talking.##'], [36, 'nyx', '##NO!##'], [48, 'nyx', 'You\'re not even ##aiming!## Are you ##aiming?##']]) });
        // he's won, and there's one thing he hasn't said
        yield* S.fadeOut(0.35); FX.reset(); const c = S.a('cryonyx'), n = S.a('nyx'), x0 = U.clamp((c.x + n.x) / 2, 900, 1700); c.at(x0 + 80, 0, -1); n.at(x0 - 80, 0, 1); c.pose('knees', 9); n.pose('stand'); S.on(['nyx', 'cryonyx'], 1.35).cut(); S.fadeK = 2; S.fadeT = 0; let gx = x0, gy = -8, own = false; const D2 = drop(S, () => (own ? { x: n.pup.J.hF.x + n.f * 6, y: n.pup.J.hF.y - 16 } : { x: gx, y: gy })); yield* S.wait(1); n.pose('crouch', 8); yield* S.wait(0.6); own = true; n.pose('hold', 8); S.snd('chime', 0.5, 0.7); yield* S.wait(0.5);
        yield* S.say('nyx', 'There. That\'s mine. And nobody\'s dead, and we can both go home and not ##talk## about it.');
        yield* S.say('cryonyx', '...');
        yield* S.say('nyx', 'All right. Listen. There\'s something I ought to have told you. Back in there, when she dropped that—', { hold: 0.1, pose: 'think' });
        yield* S.say('cryonyx', 'There\'s nobody there.'); n.pose('stand', 7); yield* S.wait(0.6);
        yield* S.say('nyx', '...What?');
        yield* S.say('cryonyx', 'A hundred years. I listened to it. There was never anybody ##there.##'); S.on('cryonyx', 1.8, { k: 1 }); c.pose('kneel', 4); yield* S.wait(0.6);
        yield* S.say('cryonyx', 'It\'s a shadow in the ice. | That\'s all there\'s ever been.'); yield* S.wait(0.5); S.on('nyx', 1.8, { k: 1.4 }); yield* S.wait(1.2);
        yield* S.act('nyx', 'It\'s the longest thing he\'s ever said to anybody.'); yield* S.wait(0.3);
        yield* S.say('nyx', '...', { size: 24 }); yield* S.wait(1.4); const R = S.a('rata', { x: x0 - 760, f: 1 }); S.wide(x0 - 60, 1.05, 1.8); yield* R.walk(x0 - 160, 170);
        yield* S.say('rata', 'Now, now. ~~Perfect~~ ==There\'s no need for that.== Give it here, love. I\'ll mind it till you\'ve both had a sleep.', { pose: 'offer' }); yield* S.wait(0.6); n.pose('offer', 6); n.f = -1; yield* S.wait(0.6); own = false; let had = true; S.fork((function* () { while (had) { gx = R.pup.J.hF.x + R.f * 6; gy = R.pup.J.hF.y - 14; yield; } })());
        yield* S.act('nyx', 'He gives it to her. He doesn\'t look at who he\'s giving it to.'); R.f = -1; R.go(x0 - 900, 210); n.rest(6); n.pose('sad', 5); yield* S.wait(1.4); S.on(['nyx', 'cryonyx'], 1.4, { k: 1 }); n.f = 1; yield* S.wait(0.8);
        yield* S.say('nyx', 'Good night, Cryo.', { size: 22 }); had = false; D2.hide = true; R.hide(); above(n); c.noMirror = true; S.snd('ice', 0.4, 0.5); yield* S.over1(2, (k) => { n.y = 128 * U.ease.in2(k); }); n.hide(); yield* S.wait(1.1);
        c.pose('stand', 4); c.f = 1; S.cam(c.x, -10, 1.35, 0.8); yield* S.wait(2.2); c.f = -1; c.pose('pointDown', 3); yield* S.wait(0.6); c.pose('sad', 4); yield* S.wait(0.9);
        yield* S.say('cryonyx', '...Nyx?', { size: 22 }); yield* S.wait(2.4); S.wide(c.x, 0.8, 0.7);
        yield* S.tell('It was a very clear night. You could see everything in that ice: the moon, and the pines, and the whole of the sky. ~~And that was all~~ ==And that was all.=='); yield* S.wait(0.8); yield* S.fadeOut(1.6);
      } },
    ],
  });

  // =====================================================================
  // 8: THE NINTH SLOT
  // =====================================================================
  /** he saves somebody: a box shuts on them, and then there's nothing in it */
  const save = function* (S, id, T) {
    const a = S.a(id), m = S.m, J = SL.snapJ(a.pup.J), x = a.x, w = a.def.style.width || 6, bits = []; if (S.skipping) { if (a.fighter) S.out(id); else a.hide(); return; } for (let i = 0; i < 34; i++) { const L = [J.hip, J.neck, J.head, J.hF, J.hB, J.eF, J.eB, J.kF, J.kB, J.fF, J.fB], p = L[i % 11], q = L[(i * 7 + 3) % 11], u = Math.random(); bits.push([U.lerp(p.x, q.x, u * 0.5), U.lerp(p.y, q.y, u * 0.5), 5 + Math.random() * 7, Math.random()]); }
    S.snd('zap', 0.6, 1.5); ST.ent(m, { T: 1.3, draw(ctx) { const k = U.ease.out(Math.min(1, this.t / 0.26)), W = U.lerp(480, 122, k), H = U.lerp(540, 178, k), al = U.clamp((1.3 - this.t) * 3, 0, 1); ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = 'rgba(41,211,211,0.13)'; ctx.fillRect(x - W / 2, 2 - H, W, H); pen(ctx, 4, CY); ctx.strokeRect(x - W / 2, 2 - H, W, H); if (this.t > 0.3) { const u = this.t - 0.3; for (const [X, Y, s, r] of bits) { ctx.globalAlpha = al * U.clamp(1.2 - u * (1 + r), 0, 1); ctx.fillStyle = r < 0.6 ? a.def.style.color || INK : CY; ctx.fillRect(X - s / 2 + sin(r * 40) * u * 20, Y - s / 2 - u * (60 + r * 150), s, s); } } ctx.restore(); } }); void w;
    yield* S.wait(0.3); S.snd('crackle', 0.8, 1.2); S.snd('tick', 1); if (a.fighter) S.out(id); else a.hide(); yield* S.wait(T === undefined ? 0.6 : T);
  };
  ST.Run.prototype.boxed = function* (id, T) { yield* save(this, id, T); };
  /** and the other way about: a box, and then there's somebody in it */
  ST.Run.prototype.unboxed = function* (id, x, f, T) {
    const a = this.a(id); a.at(x, 0, f || 1); if (this.skipping) { a.show(); return; } this.snd('tick', 1, 1.3); this.snd('zap', 0.5, 1.7); ST.ent(this.m, { T: 1, draw(ctx) { const k = U.ease.out(Math.min(1, this.t / 0.22)), W = 122 * k, al = U.clamp((1 - this.t) * 2.4, 0, 1); ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = 'rgba(41,211,211,0.13)'; ctx.fillRect(x - W / 2, -176 * k, W, 178 * k); pen(ctx, 4, CY); ctx.strokeRect(x - W / 2, -176 * k, W, 178 * k); ctx.restore(); } }); yield* this.wait(0.22); a.show(); a.flash(0.14); yield* this.wait(T === undefined ? 0.35 : T);
  };
  /** everybody in L has stopped, and so has everything else: it all goes grey */
  const still = (S, L) => { const m = S.m; for (const a of L) { a.layer = 'still'; a.update = () => {}; } return ST.ent(m, { layer: 'back', L, draw(ctx) { for (const a of this.L) { m.cam.world(ctx); a.draw(ctx); } K.grey(ctx, m.as.still); m.cam.world(ctx); } }); };
  /** what's left of one second, stood in the middle of a room */
  const statue = (S, a, st) => { a.layer = 'still'; a.update = () => {}; return ST.ent(S.m, { layer: 'front', draw(ctx) { ctx.save(); if ('filter' in ctx) ctx.filter = 'grayscale(1) brightness(1.15)'; if (st) { SL.drawSil(ctx, st.J, 'rgb(180,190,210)', 30, 0.2, false); st.draw(ctx, { alpha: 0.85 }); } a.draw(ctx); ctx.restore(); } }); };
  /** SOVEREIGN, stood at his shoulder for as long as on() says so */
  const beside = (S, on) => () => { const q = S.q, s = q.stand; if (!s) return; if (!on()) return; s.hold = 0.25; s.front = false; s.tx = q.x - q.facing * 50; s.ty = q.y - 34 + sin(S.t * 2.2) * 5; };

  ST.add({
    id: 'slot', name: 'THE NINTH|SLOT', kanji: '無', col: '#17a0a0', who: ['flaris', 'null', 'juko'],
    note: 'This is the one where it all comes right, love. They catch him, and they stop him, ~~and nobody looks any further~~ ==and that\'s the end of that.==',
    after: 'Present: TEMPO. SOMNI. ~~Present: forty-one others~~ Absent: ==JUKO.== ~~I don\'t like leaving a page like this~~ ~~You weren\'t supposed to see that~~ ~~Who are y~~',
    lost: ['glyph', 'tempo', 'somni', 'juko'],
    parts: [
      { id: 'a', name: 'Four times', *run(S) {
        yield* S.card();
        const BOX = [['maren', 3020, 'reach'], ['digby', 3170, 'back'], ['piper', 3320, 'stand'], ['doodle', 3470, 'shock'], ['orbit', 3620, 'hips'], ['giz', 3770, 'laugh']], m = S.stage('slot', { as: 'flaris', x: 420, w: 4200, z: 0.95, pits: [[1500, 1690], [2480, 2690]], plats: [[1960, -150, 240], [2500, -160, 170]], props: BOX.map(([id, x, pose]) => ['slot', x, { id, k: 0, pose }]) }), F = S.a('flaris', { x: 60, f: 1 }), M = S.a('maren', { x: -60, f: 1 }); S.wide(620, 0.9).cut(); yield* S.fadeIn(1); F.go(520, 190); M.go(390, 190); yield* S.wait(1.6);
        yield* S.tell('Everybody said it was NULL, so they went to get him. There\'s a place underneath the bracket that nobody ever drew. ~~I can\'t see a thing in there~~ ==It\'s ever so dark in there==, so I\'m having to guess.'); yield* S.until(() => !F.moving && !M.moving, 5); S.on(['flaris', 'maren'], 1.3);
        yield* S.say('maren', 'It smells like low tide in here.');
        yield* S.say('flaris', 'IT SMELLS LIKE ##NOTHING!## HOW DOES IT SMELL LIKE ##NOTHING?##', { pose: 'shrug' });
        yield* S.say('maren', 'You\'re shouting.'); F.look(M);
        yield* S.say('flaris', 'I\'M ##ALWAYS## SHOUTING!', { pose: 'hips' });
        yield* S.say('maren', 'You\'re shouting ##quieter.## You\'ve been like it ever since the stadium.'); F.pose('sad', 5); yield* S.wait(0.7);
        yield* S.say('flaris', 'He was still clapping. After.', { size: 23 }); yield* S.wait(0.6); M.pose('stand'); yield* M.walk(446, 120);
        yield* S.say('maren', 'Nine summers I\'ve come second to you. You know what you\'ve never once done? You\'ve never looked round to see if I was still there.');
        yield* S.say('flaris', 'I ##KNEW## YOU WERE!', { pose: 'shrug' });
        yield* S.say('maren', 'I know. | That\'s why I kept coming.', { pose: 'laugh' }); M.pose('hips'); yield* S.wait(0.3);
        yield* S.say('maren', 'First to the end. Loser carries the lamp oil up the lighthouse.');
        yield* S.say('flaris', 'THAT\'S ##FOUR HUNDRED STEPS!##', { pose: 'shock' });
        yield* S.say('maren', 'Better not lose, then.'); S.ally('maren', { dmg: 0.42, ult: true });
        yield* S.goTo(1100, { goal: 'FIND NULL', on: true }); yield* S.wave(['scrap', 'strike', 'caret', 'scrap', 'asterisk'], { max: 4, at: 1100, w: 1150, on: true, tick: during(S, [[2, 'null', 'go home.', { radio: true }], [8, 'flaris', 'I KNEW HE\'D HAVE ##FRIENDS!##']]) });
        yield* S.goTo(2120, { on: true, tick: along(S, [[1420, 'maren', 'Mind the gap! It\'s a ##real## gap!'], [1800, 'null', 'you\'re going to ruin it.', { radio: true }]]) }); yield* S.wave(['strike', 'bracket', 'dagger', 'scrap', { kind: 'pilcrow', elite: false }, 'strike', 'ellipsis', 'caret'], { max: 5, at: 2060, w: 860, on: true, tick: during(S, [[3, 'maren', 'Tide\'s coming ##in,## Flaris!'], [12, 'null', 'eleven minutes past.', { radio: true }]]) });
        yield* S.goTo(2860, { on: true, tick: along(S, [[2600, 'null', 'twelve.', { radio: true }]]) }); yield* S.calm(0.1); const f = S.a('flaris'); f.at(2860, 0, 1); let w = S.a('maren'); w.at(2760, 0, 1); S.wide(3000, 0.95).cut(); yield* S.wait(0.4);
        yield* S.say('maren', 'There! Right at the end! I can ##see## him!', { pose: 'point' });
        yield* S.say('flaris', 'STAY BEHIND ME!');
        yield* S.say('maren', 'Not a chance! RACE YOU TO TH—', { hold: 0.02 }); w.go(3040, 800); yield* S.until(() => w.x > 3010 || !w.moving, 2); w.to = null; w.pose('reach', 60); yield* save(S, 'maren', 0.9); f.pose('stand'); yield* S.wait(0.5);
        yield* S.say('flaris', 'OI! NO ##CHEATING!## WHERE\'D YOU—', { hold: 0.2 }); f.f = -1; S.on('flaris', 1.4, { k: 2 }); yield* S.wait(0.9);
        yield* S.act('flaris', 'He looks round to see if she\'s still there.'); f.pose('shock', 9); yield* S.wait(0.5); yield* S.say('flaris', '**MAREN!**'); const N = S.a('null', { x: 3400, f: -1 }); N.hide(); yield* S.skipTo('null', 3330, { f: -1 }); f.f = 1; S.on(['flaris', 'null'], 1.05); yield* S.wait(0.3);
        yield* S.say('null', 'Got her. | Thirteen minutes past. I\'ve never been ##early## before.');
        yield* S.say('flaris', 'THAT\'S MANO! THAT\'S MAREN! THAT\'S ##EVERYBODY!## I SAID I\'D BURN YOU TO THE ##GROUND!##', { pose: 'point' }); f.glow = 1.7; S.snd('fire', 0.8, 0.8);
        yield* S.say('null', 'Okay. That\'s fair. But if you could just ##listen## for about two minutes—', { hold: 0.2 });
        yield* S.say('flaris', 'NO!', { pose: 'fist' });
        yield* S.say('null', '...No. Nobody ever does. | Loud bit, then.', { pose: 'shrug' }); f.glow = 0; f.rest();
        yield* S.meet('null', 'Slot nine of eight', { side: -1 });
        yield* S.duel('null', { x: 3330, to: 0.05, hp: 1.3, at: 3300, w: 1500, goal: 'BURN HIM TO THE GROUND', tick: during(S, [[4, 'null', 'I\'m trying to ##help!##'], [12, 'flaris', 'GIVE THEM ##BACK!##'], [15, 'null', 'I\'m ##trying## to!'], [25, 'null', 'You\'re stood in the wrong ##place!## Go ##left!##'], [36, 'null', 'It\'s nearly quarter ##past!##']]) });
        const n = S.a('null'), g = S.a('flaris'); n.at(3300, 0, -1); g.at(3170, 0, 1); n.pose('floor', 200); g.pose('fist', 200); g.glow = 1.8; S.on(['flaris', 'null'], 1.25).cut(); yield* S.wait(0.6);
        yield* S.say('flaris', 'THIS IS FOR ##MANO!##', { pose: 'up1' });
        yield* S.say('null', 'Wait. Wait wait wait. | Behind you. Where she was. Look.', { pose: 'plead' }); g.glow = 0; g.pose('stand', 7); g.f = -1; S.cam(3080, null, 1, 3); const pl = ST.ent(m, { draw(ctx) { ctx.save(); ctx.globalAlpha = 0.4 + 0.5 * Math.min(1, this.t); pen(ctx, 5, RED); ctx.setLineDash([20, 15]); ctx.lineDashOffset = -this.t * 200; ctx.beginPath(); ctx.moveTo(3130, -740); ctx.lineTo(2960, 30); ctx.stroke(); ctx.restore(); } }); S.snd('laser', 0.3, 0.5); yield* S.wait(1.1);
        yield* S.say('null', 'Now.', { hold: 0.05 }); pl.dead = true; ST.fx.rule(m, 3130, -740, 2960, 30, { w: 14, grow: 0.06, life: 1.4 }); S.snd('slash', 1.3, 0.55); S.shake(15); if (!S.skipping) m.flash('255,255,255', 0.6); yield* S.wait(1.5);
        yield* S.act('null', 'It goes down through the exact spot where MAREN had been standing. There\'s nothing there for it to cut.'); n.pose('knees', 7); g.f = 1; S.on(['flaris', 'null'], 1.25);
        yield* S.say('null', 'Quarter past.'); yield* S.wait(0.7);
        yield* S.say('flaris', '...What?', { size: 25 });
        yield* S.say('null', 'You can\'t cross out a ##blank.## | So I make them blank. And I put them down here, where he can\'t read it.'); S.wide(3400, 0.86, 1.2); const P = m.arena.props.filter((q) => q.n === 'slot'); for (const p of P) { S.snd('tick', 0.9, 1 + P.indexOf(p) * 0.08); yield* S.over1(0.3, (k) => { p.k = k; }); } yield* S.wait(1); g.pose('shock');
        yield* S.say('flaris', 'THAT\'S MAREN! THAT\'S— THEY\'RE ALL ##HERE!##', { pose: 'point' }); S.on(['flaris', 'null'], 1.2); n.rest(4); g.pose('plead');
        yield* S.say('flaris', 'WHY DIDN\'T YOU ##SAY?##');
        yield* S.say('null', 'I said it ##four times.## | You were on ##fire.##');
        yield* S.say('null', 'Nobody can hear me unless I\'m hitting them. I think it\'s a fault.', { pose: 'shrug' }); yield* S.wait(0.4); g.pose('sad', 6);
        yield* S.say('flaris', 'And Mano?', { size: 24 }); yield* S.wait(0.8); n.pose('hold', 5); const H = S.hands(n.x, -70); H.rate = 0; H.only = -1; H.held = () => ({ x: n.pup.J.hF.x + n.f * 8, y: n.pup.J.hF.y - 8, r: 0.4 }); yield* S.wait(0.5);
        yield* S.say('null', 'I was a minute late. | Somebody\'d turned me off. I have to start again every time. I have to learn who everybody ##is.##', { size: 24 });
        yield* S.say('null', 'I\'m getting faster.', { size: 22 }); yield* S.wait(1);
        yield* S.say('flaris', 'I said I\'d burn you to the ground.', { size: 24 });
        yield* S.say('null', 'People do say that.'); yield* S.wait(0.4); yield* g.walk(3236, 120); g.pose('bow', 6); yield* S.wait(0.5);
        yield* S.say('flaris', 'I\'M ##SORRY!##'); n.pose('stand', 6); yield* S.wait(1);
        yield* S.say('null', '...Nobody\'s said that one before. | Could you hold still a second? I want to save this part.', { size: 24 }); S.snd('chime', 0.5, 1.3); yield* S.wait(0.9); g.pose('fist', 8); n.pose('stand'); H.dead = true;
        yield* S.say('flaris', 'RIGHT! WHO\'S ##REALLY## DOING IT?');
        yield* S.say('null', 'There\'s a man, and there\'s a dog, and there\'s a list. He only does the ##lines.## Somebody has to tell him where.');
        yield* S.say('flaris', 'WHO?');
        yield* S.say('null', 'Not out loud. | GLYPH worked it out. He was writing it down for me, and then he stopped.', { pose: 'think' }); yield* S.fadeOut(0.7);
      } },
      { id: 'b', name: '> it is not nu', *run(S) {
        const m = S.stage('terminal', { as: 'flaris', x: 420, z: 1, props: [['terminal', 950, { lines: ['> if you are reading this i am not', '> here. sorry. long night.', '>', '> CROSSED OUT       IN HER BOOK', '> mano    21:04     mano    20:50', '> volt    04:10     volt    03:55', '> grudu   11:30     grudu   11:00', '> glyph   --:--     glyph   22:15', '>', { t: '> the book is always FIRST', c: '#ffd34d' }, '> it is not nu'], k: 0 }]] }), T = m.arena.props[0], F = S.a('flaris', { x: 150, f: 1 }), N = S.a('null', { x: 60, f: 1 }); S.hole('glyph', 656, 1, 'write'); S.wide(900, 0.96).cut(); yield* S.fadeIn(0.8); yield* S.all(F.walk(560, 210), N.walk(440, 210)); S.cam(900, -150, 1.2, 1.4); yield* S.wait(0.9); F.pose('sad', 6);
        yield* S.act('null', 'He was still typing.'); yield* S.wait(0.3); S.cam(950, -262, 1.55, 2.2); yield* S.until(() => { T.k += 130 * S.dt; if (Math.floor(T.k / 9) !== T.kb) { T.kb = Math.floor(T.k / 9); S.snd('tick', 0.25, 1.6); } return T.k > 330; }, 6); T.k = 400; yield* S.wait(2.2); S.on(['flaris', 'null'], 1.25); F.pose('think');
        yield* S.say('flaris', 'IT IS NOT... NU. | WHAT\'S A ##NU?##');
        yield* S.say('null', 'Me. He got as far as me.'); yield* S.wait(0.5);
        yield* S.say('flaris', 'WHOSE BOOK? WHO\'S ##HER?##', { pose: 'shrug' });
        yield* S.say('null', 'Give me a minute. He\'s left it half done.', { pose: 'think' }); N.rest(); yield* N.walk(676, 260); N.f = 1; N.loop('write'); S.wide(950, 0.9, 2); S.snd('gong', 0.4, 0.7); yield* S.wait(0.4);
        yield* S.say('null', 'They don\'t like it. They\'re coming.'); T.lines = ['> resume', '> she writes it down. THEN he cuts it.', '> who keeps the book:', '>   E. R. RATA', '> take out the full stops', '> take out the spaces', '>   ERRATA', '>', { t: 'errata (n.)', c: '#ffd34d' }, { t: ' a list of the mistakes in a book,', c: '#ffd34d' }, { t: ' and what should be there instead.', c: '#ffd34d' }]; T.k = 0; const all = T.lines.reduce((s, q) => s + (q.t || q).length, 0), stop = all - 108; let k0 = m.kos, tot = 17; const work = () => { const to = Math.min(stop, ((m.kos - k0) / tot) * stop + 8); if (T.k < to) { T.k = Math.min(to, T.k + 60 * S.dt); if (Math.floor(T.k / 4) !== T.kb) { T.kb = Math.floor(T.k / 4); S.snd('tick', 0.2, 1.6); } } };
        const say1 = during(S, [[3, 'null', 'Nearly. Keep hitting things.'], [14, 'flaris', 'WHAT\'S IT ##SAY?##'], [17, 'null', 'It says "take out the spaces".']]), G = S.mind({ x: 676, r: 110, hp: [20, 16, 13][m.lv + 1], name: 'NULL', col: CY, lost: ST.def('null') }); yield* S.wave(['scrap', 'strike', 'scrap', 'caret', 'scrap', 'dagger', 'strike'], { max: 4, at: 900, w: 1700, goal: 'KEEP THEM OFF HIM WHILE HE TYPES', seek: G, on: true, gap: 0.7, tick: (dt) => { work(); say1(dt); } }); G.hp = Math.min(G.max, G.hp + 3); yield* S.wave(['pilcrow', 'strike', 'asterisk', 'scrap', 'bracket', 'strike', 'scrap', { kind: 'caret', elite: true }, 'scrap', 'strike'], { max: 5, at: 900, w: 1700, seek: G, gap: 0.6, tick: work }); G.end();
        const f = S.a('flaris'), n = S.a('null'); f.at(U.clamp(f.x, 620, 1240), 0, 1); f.look(950); n.rest(); S.cam(950, -262, 1.55, 2.4); yield* S.wait(0.6); T.k = stop; yield* S.until(() => { T.k += 42 * S.dt; if (Math.floor(T.k / 4) !== T.kb) { T.kb = Math.floor(T.k / 4); S.snd('tick', 0.3, 1.4); } return T.k > all; }, 5); T.k = all + 9; yield* S.wait(2); S.on(['flaris', 'null'], 1.3); f.pose('shock');
        yield* S.say('flaris', 'THE OLD LADY? WITH THE ##BOOK?## SHE GAVE ME A ##HANKY!##'); n.look(f);
        yield* S.say('null', 'She\'s doing the register tonight. At the theatre. For everybody who\'s ##left.##'); yield* S.wait(0.5);
        yield* S.say('flaris', 'WHAT HAPPENS WHEN THEY SAY "##HERE##"?'); yield* S.wait(0.8);
        yield* S.say('null', '...'); f.f = -1; f.go(-300, 760); n.f = -1; yield* S.wait(0.3); yield* S.skipOut('null'); yield* S.fadeOut(0.5);
      } },
      { id: 'c', name: 'The register', *run(S) {
        const EX = [['e1', '#8a4a3a', 700, 'stand'], ['e2', '#3a6a5a', 1040, 'sad'], ['e3', '#7a5a8a', 1470, 'think'], ['e4', '#b07a3a', 1580, 'cross']]; for (const [id, c] of EX) ST.extra(id, c);
        const m = S.stage('theatre', { as: 'juko', x: 860, w: 2600, z: 0.9, props: [['door', 250], ['seat', 1330, { k: 4 }], ['trunk', 560], ['chess', 1130, { k: 5 }], ['screenp', 2280], ['footlight', 980], ['footlight', 1480], ['footlight', 1980]] }), door = m.arena.props.find((q) => q.n === 'door'), seats = m.arena.props.find((q) => q.n === 'seat'), ch = m.arena.props.find((q) => q.n === 'chess'), J = S.a('juko', { x: 860, f: 1 }), M = S.a('masque', { x: 960, f: 1 }), T = S.a('tempo', { x: 1200, f: -1 }), Z = S.a('somni', { x: 1412, y: -26, f: -1, pose: 'asleep' }); void seats; for (const [id, , x, p] of EX) S.a(id, { x, f: x > 1200 ? -1 : 1, pose: p }); S.wide(1240, 0.86).cut(); yield* S.fadeIn(1);
        yield* S.tell('And that\'s everybody who\'s left, all in the one room. ~~How convenient~~ ==Isn\'t it cosy.=='); S.on(['juko', 'masque', 'tempo'], 1.2); M.pose('wide');
        yield* S.say('masque', 'Places, everyone.'); yield* S.wait(0.6); M.rest();
        yield* S.say('masque', '...There are more places than everyone.'); yield* S.wait(0.3); T.pose('think');
        yield* S.say('tempo', 'You\'re still counting seconds, Juko.');
        yield* S.say('juko', '...Five. It is always five.');
        yield* S.say('tempo', 'You spend them on your own. It\'s the only mistake I\'ve ever seen you make.'); S.on('juko', 1.5, { k: 1.8 }); yield* S.wait(0.7);
        yield* S.say('juko', '...'); S.wide(1560, 0.84, 1.8); const E = S.a('rata', { x: 2480, f: -1 }); yield* E.walk(1990, 200); J.look(E); M.look(E); T.f = 1;
        yield* S.say('rata', 'Only me, loves! I\'ve brought the register. It\'s so nobody gets ~~missed~~ ==lost.==');
        yield* S.say('rata', 'When I say your name, love, you say "here". That\'s all there is to it.'); E.loop('write'); S.a('e3').look(E); S.a('e4').look(E); yield* S.wait(0.4);
        yield* S.say('rata', 'TEMPO.'); S.on('tempo', 1.6, { k: 2 }); T.rest(); yield* S.wait(0.8);
        yield* S.say('tempo', 'So that\'s which square you were on.');
        yield* S.say('rata', 'Just "here", love.', { at: { x: 1180, y: 330 } }); T.pose('offer', 6); yield* S.wait(0.5); ch.k = 2; S.snd('tick', 1, 0.7); yield* S.wait(0.6);
        yield* S.say('tempo', 'Here. | Good game.', { pose: 'stand' }); yield* S.crossOut('tempo', { ang: -0.45, t: 1 }); for (const [id] of EX) S.a(id).pose('shock', 14); M.pose('shock', 14); S.wide(1520, 0.88, 3); yield* S.wait(0.5);
        yield* S.say('rata', 'SOMNI.');
        yield* S.say('somni', '...five more min—', { hold: 0.05 }); yield* S.crossOut('somni', { ang: 0.4, t: 0.9 });
        yield* S.say('rata', '~~Two down~~ ==Very good.== Now then. Who\'s next?'); J.rest(); S.on(['juko', 'rata'], 0.9);
        yield* S.say('juko', 'Stop reading.', { pose: 'point' });
        yield* S.say('rata', 'I can\'t stop ##halfway,## love. It wouldn\'t be tidy. | MASQ—', { hold: 0.1 }); const F = S.a('flaris', { x: 250, f: 1 }), N = S.a('null', { x: 180, f: 1 }); door.open = 1; S.snd('boom', 1); S.shake(12); F.pose('shock', 200); S.wide(700, 0.86, 7); N.go(470, 500); yield* F.dashTo(600, 700);
        yield* S.say('flaris', '**DON\'T SAY "HERE"!**', { pose: 'point' });
        yield* S.say('null', 'It\'s her it\'s her it\'s ##her.##', { pose: 'point' }); S.on('rata', 1.5, { k: 2.2 }); E.pose('stand', 6); E.f = -1; yield* S.wait(1.2); E.pose('hold', 9); S.snd('clap', 0.8, 0.5); yield* S.wait(0.4);
        yield* S.say('rata', 'Oh, ##bother.##'); yield* S.wait(0.3);
        yield* S.say('rata', 'And I was being ever so careful.'); const ex = E.x; for (let i = 0; i < 3; i++) { ST.fx.rule(m, ex - 90 + i * 30, -190 + i * 60, ex + 90 - i * 20, -160 + i * 50, { w: 9, grow: 0.06, life: 0.7 }); S.snd('slash', 0.7, 0.9 + i * 0.15); S.shake(5); yield* S.wait(0.16); } S.out('rata'); const R = S.a('errata', { x: ex, f: -1 }); R.pup.fx.snip = 0; R.pose('cutin', 300); R.flash(0.25); S.snd('clang', 0.9, 1.3); yield* S.wait(0.6);
        yield* S.meet('errata', 'Corrections', { side: -1 }); R.rest(); S.on('errata', 1.4);
        yield* S.say('errata', '~~E. R. Rata, she keeps the book.~~ ==Errata. I ##am## the book.==');
        yield* S.say('errata', 'He does the lines. Somebody\'s got to tell him ##where,## or he\'d never get anything finished.');
        yield* S.say('flaris', 'YOU GAVE ME A ##HANKY!##', { at: { x: 90, y: 480 } });
        yield* S.say('errata', 'You were ##upset.## | Everybody on this page, please. ~~One at a time~~ ==All together.==', { pose: 'cutin' }); S.wide(1320, 0.76, 5); S.fork(S.over1(0.5, (k) => { R.pup.fx.snip = k; })); S.snd('creak', 0.7, 0.6); const O = { x: ex - 70, y: -120 }, wallX = { x: 2100 }, FAN = [-430, -330, -250, -180, -120, -76, -44, -18, -4].map((y, i) => ({ y, o: (i * 37) % 90, w: 7 + (i % 3) * 3 }));
        const reds = ST.ent(m, { a: 0, layer: 'back', draw(ctx) { if (this.off) return; for (const q of FAN) { const X = Math.min(O.x, wallX.x + q.o), u = U.clamp((O.x - X) / (O.x - 200), 0, 1), Y = U.lerp(O.y, q.y, Math.min(1, u * 1.15)); if (O.x - X < 4) continue; line(ctx, [O.x, O.y, X, Y], q.w + 5, 'rgba(255,255,255,0.9)'); K.shape(ctx, [O.x, O.y - q.w / 2, X + 30, Y - q.w / 2, X - 14, Y, X + 30, Y + q.w / 2, O.x, O.y + q.w / 2], RED, 0); } } }); wallX.x = O.x; S.snd('slash', 1.2, 0.6); yield* S.over1(0.3, (k) => { wallX.x = U.lerp(O.x, 1480, k * 0.14); });
        // and he stops it
        J.pose('hat', 40); yield* S.say('juko', 'Sovereign.', { hold: 0.3, size: 30 }); const L = [F, N, R, ...EX.map(([id]) => S.a(id))]; let on = true; J.noMirror = M.noMirror = true; J.fx = beside(S, () => on); S.snd('timestop', 1); const G = still(S, L); m.ents.splice(m.ents.indexOf(reds), 1); m.ents.push(reds); m.as.stillT = 1; m.as.still = 0.3; FX.reset(); if (!S.skipping) { m.flash('255,255,255', 0.6); FX.ring(J.x, -70, { r0: 20, r1: 1500, life: 0.7, color: '200,220,255', w: 14 }); } wallX.x = O.x - 60; S.wide(1240, 0.86, 3); yield* S.wait(1.4); M.rest(); S.on(['juko', 'masque'], 1.4);
        yield* S.say('masque', '...Well. Everybody\'s missed their cue.'); J.look(M);
        yield* S.say('juko', 'You can move.');
        yield* S.say('masque', 'I always could. I didn\'t like to say. You looked so sad.', { pose: 'think' }); yield* S.wait(0.5); M.rest();
        yield* S.say('juko', '...Five seconds.');
        yield* S.say('masque', 'Five of ##whose?##'); yield* S.wait(0.7);
        yield* S.say('juko', '...Ours. | Get them to the door.');
        // carry them out
        const folk = L.filter((a) => a !== R).map((a) => ({ a, out: 0, by: null, p: a.cur().slice() })), W0 = O.x - 60, W1 = 420, v = [50, 64, 78][m.lv + 1]; let held = null, burn = 0, lostOne = false, going = true, wait = 5; const n = folk.length, left = () => folk.filter((q) => !q.out);
        const pick = (q, who) => { q.by = who; const p = q.p.slice(); p[10] = -1.42; p[2] = p[4] = 0.1; p[3] = p[5] = 0.2; p[6] = p[8] = 0.05; p[7] = p[9] = -0.05; p[13] = 0; q.a.pup.snap(p); q.a.pup.resetRoot = true; S.snd('flap', 0.7); }, putDown = (q, x) => { q.by = null; q.a.x = x; q.a.pup.snap(q.p); q.a.pup.resetRoot = true; q.a.pup.place(x, 0, q.a.f, true); q.a.pup.update(1 / 60); }, set = (q, x, y, f) => { q.a.x = x - f * 30; q.a.y = y; q.a.f = f; q.a.pup.place(x - f * 34, y, f, false); q.a.pup.update(1 / 60); }, through = (q) => { q.out = 1; q.by = null; q.a.hide(); S.snd('chime', 0.6, 0.9 + 0.06 * (n - left().length)); FX.ring(250, -70, { r0: 20, r1: 130, life: 0.4, color: '255,240,190', w: 6 }); };
        const D = M; S.fork((function* () { yield* S.wait(0.6); while (going) { const q = left().filter((e) => !e.by && e.a !== N).sort((a, b) => a.a.x - b.a.x)[0]; if (!q) { D.rest(); yield; continue; } q.by = D; D.go(q.a.x, 430); yield* S.until(() => !D.moving || !going, 9); if (!going) break; if (q.by !== D) continue; pick(q, D); q.on = D; D.carry = ST.G.carry; D.go(280, 300); while (D.moving && going) { set(q, D.x, -92, D.f); yield; } D.carry = null; if (going) through(q); } })());
        const T0 = wait + (W0 - W1) / v; let tm = 0; S.screenFx = (ctx) => { if (m.phase !== 'fight') return; const sec = (5 * U.clamp(1 - tm / T0, 0, 1)).toFixed(2), hot = tm / T0 > 0.7; ctx.save(); ctx.textAlign = 'right'; ctx.lineJoin = 'round'; ctx.font = '78px ' + UI.FONT; ctx.lineWidth = 13; ctx.strokeStyle = INK; ctx.strokeText(sec, 660, 284); ctx.fillStyle = hot ? '#ff6b5a' : '#ffd873'; ctx.fillText(sec, 660, 284); ctx.textAlign = 'left'; ctx.font = '700 32px ' + UI.FONT2; ctx.lineWidth = 9; const c = (n - left().length) + ' / ' + n + ' OUT'; ctx.strokeText(c, 684, 280); ctx.fillStyle = '#ffffff'; ctx.fillText(c, 684, 280); ctx.restore(); };
        const side = beside(S, () => on); m.noUlt = m.noTips = true; S.q.noMirror = true; yield* S.hold((dt) => {
          const q = m.player; side(); tm += dt; for (let i = 0; i < 5; i++) q.cds[i] = Math.max(q.cds[i], 9); wait -= dt; if (wait <= 0) wallX.x = Math.max(W1, wallX.x - v * dt); burn -= dt;
          if (!held) { const e = left().filter((e) => !e.on && abs(e.a.x - q.x) < 46).sort((a, b) => abs(a.a.x - q.x) - abs(b.a.x - q.x))[0]; if (e && q.y > -70 && !q.isHit()) { pick(e, q); e.on = q; held = e; if (q.passed === undefined) { q.passed = 1; S.aim('NOW THE DOOR'); } } }
          if (held) { q.x -= q.vx * dt * 0.24; set(held, q.x, q.y - 92, q.facing); if (q.x < 330 && q.y > -60) { through(held); held = null; } }
          if (q.x > wallX.x - 16 && burn <= 0) { burn = 0.8; if (held) { held.on = null; putDown(held, q.x - 90); held = null; } q.interrupt(); q.takeHit({ dmg: Math.round(q.maxHp * [0.05, 0.08, 0.11][m.lv + 1]), kb: [520, -320], launch: true, stun: 0.24, kbDir: -1, x: q.x + 30, unblockable: true, force: true, element: 'ink' }, m.nobody, q.x, q.y - 60); S.snd('slash', 0.7); }
          for (const e of left()) if (!e.on && !lostOne && e.a.x > wallX.x + 14) { lostOne = true; going = false; ST.fx.cut(m, { pup: e.a.pup, def: e.a.def, hide: () => e.a.hide() }, {}); S.lost(e.a.def); return false; }
          const nx = left().filter((e) => !e.on).sort((a, b) => b.a.x - a.a.x)[0]; S.goX = held ? 250 : nx ? nx.a.x : null; return !left().length;
        }, { lim: { x0: 180, x1: 2300 }, goal: 'CARRY THEM TO THE DOOR', calm: 0.3 }); going = false; S.screenFx = null; for (const q of folk) q.a.hide();
        // he counted everybody
        const j = S.a('juko'), k = S.a('masque'); k.carry = null; k.at(330, 0, 1); k.rest(300); j.noMirror = k.noMirror = true; j.at(540, 0, -1); j.pose('stand', 300); j.fx = beside(S, () => on); G.L.length = 0; G.L.push(R); wallX.x = Math.min(wallX.x, 900); S.on(['juko', 'masque'], 1.2).cut(); yield* S.wait(0.7);
        yield* S.say('masque', 'That\'s everybody. I counted them through. That\'s ##everybody,## Juko, come ##on.##'); yield* S.wait(0.6);
        yield* S.act('masque', 'And then she looks at him, and she stops counting.'); const thr = ST.ent(m, { k: 0, layer: 'front', draw(ctx) { const X = U.lerp(O.x, j.x - 26, this.k), Y = -74; line(ctx, [O.x, O.y, X, Y], 10, 'rgba(255,255,255,0.9)'); line(ctx, [O.x, O.y, X, Y], 5.4, RED); } }); S.on('juko', 1.7, { k: 1.4 }); S.snd('slash', 0.4, 0.5); yield* S.over1(0.7, (q) => { thr.k = q; }); yield* S.wait(0.9);
        yield* S.say('masque', 'There\'s a line in you.', { at: { x: 240, y: 330 } }); j.pose('pointDown', 4); yield* S.wait(0.4);
        yield* S.say('juko', '...Yes. | I was standing nearest.');
        yield* S.say('masque', 'Then don\'t ##start## it again.', { at: { x: 240, y: 330 } });
        yield* S.say('juko', 'No. | ...I had not planned to.'); S.on(['juko', 'masque'], 1.3); j.rest(5); yield* S.wait(0.6); j.pose('offer', 6); const st = S.q.stand; if (st) st.f.crownAway = {}; const cr = ST.ent(m, { draw(ctx) { const J2 = this.hers ? k.pup.J : j.pup.J, h = J2.hF; SL.JukoArt.crown(ctx, h.x + (this.hers ? k.f : j.f) * 9, h.y - 10, 17, sin(this.t) * 0.06, 12); } }); S.snd('coin', 0.7, 0.6); yield* S.wait(0.6);
        yield* S.say('juko', 'Hold this for me.'); yield* k.walk(440, 130); k.pose('offer', 7); yield* S.wait(0.5); cr.hers = 1; k.pose('hold', 7); j.rest(6); yield* S.wait(0.4);
        yield* S.say('masque', 'It\'s only a ##second,## Juko. You can\'t ##live## in one.');
        yield* S.say('juko', 'I have had a great many. I spent them all alone.'); yield* S.wait(0.5);
        yield* S.say('juko', '...This one was better.'); yield* S.wait(0.9); S.on('masque', 1.7, { k: 1.5 });
        yield* S.act('masque', 'The mask is smiling. It\'s only painted on.'); yield* S.wait(0.4);
        yield* S.say('masque', 'Goodnight, sweet— | No. I know everybody\'s lines but mine.', { size: 23 }); S.on(['juko', 'masque'], 1.2); k.f = -1; yield* k.walk(262, 110); k.f = 1; yield* S.wait(0.8); k.hide(); cr.dead = true; door.open = 0; S.snd('thunk', 0.8, 0.7); j.f = 1; S.on('juko', 1.3, { k: 0.9 }); yield* S.wait(1.2);
        yield* S.say('juko', 'Sovereign.'); yield* S.wait(0.7);
        yield* S.say('juko', '...Five more minutes.', { size: 24 }); yield* S.wait(1.6); yield* S.fadeOut(1.3);
        // outside, it's only been a second
        const q2 = S.stage('theatre', { as: 'juko', x: 540, w: 2600, z: 0.95, props: [['door', 250], ['seat', 1330, { k: 4 }], ['trunk', 560], ['chess', 1130, { k: 2 }], ['screenp', 2280], ['footlight', 980], ['footlight', 1480], ['footlight', 1980]] }); S.q.kv = { hide: true, noShadow: true }; const stand = st && st.pup, j2 = S.a('juko', { extra: true, x: 540, f: 1 }); j2.pose('hat', 300); j2.pup.resetRoot = true; j2.pup.place(540, 0, 1, true); j2.pup.update(1 / 60); if (stand) { stand.fx.bare = true; stand.place(480, -34, 1, false); stand.update(1 / 60); } statue(S, j2, stand); S.hole('tempo', 1200, -1, 'stand'); S.hole('somni', 1412, -1, 'asleep', -26); const X = S.a('errata', { x: ex, f: -1 }); X.pose('cutin', 300); X.pup.fx.snip = 1; S.wide(1270, 0.78).cut(); S.snd('timeresume', 1); yield* S.fadeIn(0.08); S.fork(S.over1(0.07, (q) => { X.pup.fx.snip = 1 - q; })); S.snd('clang', 1.3, 1.1); S.snd('slice', 1); for (let i = 0; i < 6; i++) ST.fx.rule(q2, O.x, O.y, 160, FAN[i + 1].y, { w: 9, grow: 0.05, life: 0.8 }); S.shake(18); if (!S.skipping) q2.flash('255,255,255', 0.6); yield* S.wait(1.3); X.rest(9);
        yield* S.say('errata', '...Where\'s everybody ##gone?##'); yield* X.walk(680, 250); X.pose('lean', 8); S.on(['errata', j2], 1.4); yield* S.wait(0.6);
        yield* S.say('errata', 'Oh, that\'s ##very## good.'); X.pose('fist', 20); X.pup.fx.snip = 0.9; yield* S.wait(0.2); X.pup.fx.snip = 0.35; S.snd('clang', 1.1, 1.5); FX.sparks(600, -80, 16, '255,240,200'); S.shake(7); yield* S.wait(0.7);
        yield* S.say('errata', '~~Dead.~~ ~~Not dead.~~ ==Well, I\'ve got to put ##something.##==', { pose: 'think' }); X.rest();
        yield* S.say('errata', '"Absent."', { size: 30 }); yield* S.wait(0.4); X.f = 1; yield* S.fadeOut(0.8);
        yield* S.struck(['glyph', 'tempo', 'somni', 'juko'], 'Absent.');
        // the book's got something to say to you
        yield* S.page('And they all went home, and nobody ever ~~found out~~ ==worried== about it again. The End.', { white: true, by: 'book', dur: 8 });
        yield* S.page('...You\'re still there. | You\'ve been reading over my shoulder this ##whole## time, haven\'t you, love?', { white: true, by: 'book', dur: 10 });
        yield* S.page('~~You weren\'t supposed to see that.~~ ==Never mind.== I don\'t think I ever got ##your## name.', { white: true, by: 'book', dur: 10 });
        yield* S.page('When I say it, you say "h', { white: true, by: 'book', dur: 2.6 }); if (!S.skipping) { S.snd('crackle', 0.9, 0.7); S.snd('zap', 0.6, 0.6); } yield* S.big({ dur: 0.7, min: 9, draw(ctx, t) { const u = U.ease.out(Math.min(1, t / 0.5)); ctx.fillStyle = '#f8f3e6'; ctx.fillRect(-400, -400, 2080, 1520); const W = 1500 * u, H = 860 * u; ctx.fillStyle = '#0a0a0e'; ctx.fillRect(640 - W / 2, 360 - H / 2, W, H); pen(ctx, 6, CY); ctx.strokeRect(640 - W / 2, 360 - H / 2, W, H); } });
        yield* S.page('don\'t.', { by: 'slot9', dur: 3, size: 44 });
        yield* S.page('hi. it\'s me now. | i took the book.', { by: 'slot9', dur: 7 });
        yield* S.page('i\'ll write it down properly. what really happens. | promise.', { by: 'slot9', dur: 8 });
      } },
      ST.bringer.caught,
    ],
  });
})();
