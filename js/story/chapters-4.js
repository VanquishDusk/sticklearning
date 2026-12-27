/* Stick Legends — STORY MODE, chapters 9 and 10. A very small place to hide in, and who was holding the door; and somebody who was only ever ten seconds late. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, ST = SL.Story, RED = ST.RED, INK = SL.INK, K = ST.art, UI = SL.UI, sin = Math.sin, abs = Math.abs, { line, disc, pen } = ST, RAD = { radio: true };
  const crowd = (S, text, x, y, o) => S.say('crowd', text, Object.assign({ at: { x, y }, name: '' }, o));
  const once = (S, id, t, o) => { let u = 0; return () => { if (!u) { u = 1; S.bark(id, t, o); } }; };
  const along = (S, L, more) => { let i = 0; return (dt) => { if (i < L.length && S.q.x > L[i][0]) { S.bark(L[i][1], L[i][2], L[i][3]); i++; } if (more) more(dt); }; };
  const during = (S, L) => { let i = 0, u = 0; return (dt) => { u += dt; if (i < L.length && u > L[i][0]) { S.bark(L[i][1], L[i][2], L[i][3]); i++; } }; };
  void crowd; void abs;

  // =====================================================================
  // 9: A SCREEN IN AN ATTIC
  // =====================================================================
  const CURVED = new Set(['bit', 'obelus']), PIX = ST.FONTS.PIX, GOLD = '#ffd04a', SHELL = '#fff6e0', DOT = '#101018';
  /** everybody he's let in is made of the same forty dots as everything else. (The marks aren't. They weren't invited) */
  const dotted = (S) => ST.ent(S.m, { update() { for (const id in S.acts) { const a = S.acts[id]; if (a.pup && !CURVED.has(id)) ST.pixels(a.pup); } for (const f of S.m.fighters) if (f.side === 0) ST.pixels(f.pup); }, draw() {} });
  const eight = (ctx, str, x, y, s, col, al) => { ctx.font = s + 'px ' + PIX; ctx.textAlign = al || 'center'; ctx.lineJoin = 'miter'; ctx.lineWidth = s * 0.34; ctx.strokeStyle = DOT; ctx.strokeText(str, x, y); ctx.fillStyle = col; ctx.fillText(str, x, y); };
  /** money, hung up in the air, and boxes with money in */
  const purse = (S, L) => {
    const C = []; for (const [x, y, n, dx, h] of L) for (let i = 0; i < n; i++) C.push({ x: x + i * dx, y: y - (h ? h * sin((Math.PI * i) / Math.max(1, n - 1)) : 0) }); S.vars.coins = S.vars.coins || 0; let shown = 0;
    return ST.ent(S.m, { layer: 'front', pops: [], update(dt) {
      this.t += dt; const m = S.m, q = m.player; for (const p of this.pops) p.t += dt; this.pops = this.pops.filter((p) => p.t < 0.5); for (const p of m.arena.platforms) if (p.box) p.b = p.hop > 0 ? -22 * sin((Math.PI * (p.hop -= dt)) / 0.18) : 0; if (m.phase !== 'fight') return;
      for (const c of C) if (!c.got && abs(c.x - q.x) < 46 && abs(c.y - (q.y - 62)) < 78) { c.got = 1; S.vars.coins++; shown = 1; ST.say8('coin', 0.7); this.pops.push({ x: c.x, y: c.y, t: 0 }); }
      for (const p of m.arena.platforms) { if (!p.box || q.vy >= 0) continue; const bx = p.x + (p.box - 0.5) * 60; if (abs(q.x - bx) < 42 && q.y - 112 < p.y + 60 && q.y - 60 > p.y + 40) { q.vy = 160; p.hop = 0.18; if (p.used) { ST.say8('thud', 0.6); continue; } p.used = true; S.vars.coins++; shown = 1; ST.say8('coin'); this.pops.push({ x: bx, y: p.y - 26, t: 0, up: 1 }); } }
    }, draw(ctx, m) { for (const c of C) if (!c.got) K.coin(ctx, c.x, c.y + 20, 4, this.t + c.x * 0.003); for (const p of this.pops) K.coin(ctx, p.x, p.y + 20 - (p.up ? 130 * sin(Math.PI * Math.min(1, p.t * 1.7)) : 60 * p.t), 4, this.t * 3); if (!shown || m.phase !== 'fight') return; m.cam.screen(ctx); K.coin(ctx, 1088, 142, 4, this.t); eight(ctx, 'x ' + String(S.vars.coins).padStart(2, '0'), 1116, 138, 28, SHELL, 'left'); m.cam.world(ctx); } });
  };
  /** what's on the other side of the glass: a room at the top of a house, and nobody in it */
  const attic = (S) => { const G = { k: 0, to: 0 }; S.screenFx = (ctx) => { G.k = U.damp(G.k, G.to, 3.2, 1 / 60); if (G.k < 0.004) return; ctx.save(); ctx.beginPath(); ctx.rect(-400, 58 * S.bar, 2080, 720 - 116 * S.bar); ctx.clip(); ctx.globalAlpha = 0.62 * G.k; ctx.fillStyle = '#04040c'; ctx.fillRect(-400, -400, 2080, 1520); ctx.globalAlpha = 0.85 * G.k; ctx.translate(60, 0); const c = '#9fb3ea', shape = K.shape; ctx.strokeStyle = c; line(ctx, [-500, 250, 470, -120, 1500, 300], 7, c); line(ctx, [-400, 604, 1500, 604], 5, c); shape(ctx, [420, 60, 560, 60, 560, 210, 420, 210], '#20305e', 6, c); line(ctx, [490, 60, 490, 210], 5, c); line(ctx, [420, 135, 560, 135], 5, c); disc(ctx, 528, 98, 15, '#dfe8ff', 0); K.glow(ctx, 528, 98, 120, '200,215,255', 0.4);
    // the chair, pushed back; somebody's jumper; a mug
    line(ctx, [590, 604, 604, 470, 742, 470, 756, 604], 11, c); line(ctx, [742, 470, 764, 280], 11, c); line(ctx, [604, 470, 742, 470], 16, c); line(ctx, [748, 420, 712, 420], 9, c); shape(ctx, [712, 268, 800, 262, 812, 360, 836, 430, 816, 438, 790, 372, 784, 400, 726, 402, 712, 350], '#3a4a86', 6, c); shape(ctx, [880, 562, 924, 562, 920, 604, 884, 604], '#2a3a6e', 5, c); ctx.beginPath(); ctx.arc(928, 582, 11, -1.4, 1.4); pen(ctx, 5, c); ctx.stroke(); shape(ctx, [120, 604, 120, 520, 250, 520, 250, 604], '#18224a', 5, c); line(ctx, [120, 548, 250, 548], 3, c); shape(ctx, [150, 520, 158, 470, 236, 470, 240, 520], '#18224a', 5, c); ctx.restore(); }; G.end = () => { S.screenFx = null; }; return G; };
  ST.attic = attic;
  /** he goes on ahead, gaps and all */
  const lead = (S, PITS, x) => {
    const k = (S.vars.lead = (S.vars.lead || 0) + 1), on = () => S.vars.lead === k, B = S.a('bit'); if (S.skipping) { B.at(x, 0, -1); return; }
    S.fork((function* () { B.rest(); for (const p of PITS) if (B.x < p[0] && x > p[1]) { B.go(p[0] - 36, 640); while (B.to) { yield; if (!on()) return; } ST.say8('jump', 0.6); B.jump(p[1] - p[0] + 90, 1100); while (B.air) { yield; if (!on()) return; } B.vx = 0; } B.go(x, 640); while (B.to) { yield; if (!on()) return; } B.f = -1; B.loop('wave'); })());
  };
  /** and here's where he's got to */
  const stop = (S, x, f) => { const B = S.a('bit'); S.vars.lead = (S.vars.lead || 0) + 1; B.at(x, 0, f); B.rest(200); return B; };
  /** WELL DO. It's been stuck like that ever since */
  const well = (S, n) => ST.ent(S.m, { layer: 'back', n: n || 0, x: 640, y: 142, s: 66, cut: 0, draw(ctx, m) { if (this.off || m.phase !== 'scene') return; m.cam.screen(ctx); ctx.save(); const s = 'WELL DONE'.slice(0, Math.floor(this.n)); ctx.font = this.s + 'px ' + PIX; const w = ctx.measureText('WELL DONE').width; ctx.globalAlpha = this.cut ? (Math.floor(this.t * 13) % 7 ? 0.5 : 0.15) : 1; eight(ctx, s, this.x - w / 2, this.y, this.s, this.cut ? '#9fb0dc' : Math.floor(this.t * 6) % 2 ? GOLD : SHELL, 'left'); ctx.restore(); m.cam.world(ctx); } });

  const PITS = [[1260, 1440], [2220, 2400], [3660, 3900]], FLAG = 4980;
  ST.add({
    id: 'continue', name: 'CONTINUE?', kanji: '八', col: '#d98a1f', who: ['null', 'flaris', 'maren'], nine: true,
    note: 'hi. i found a place to hide them. it\'s very small. it\'s very loud. nobody\'s read it in thirty years.',
    after: 'i got the others back in the box. all five. and flaris, he\'s furious. | he gave me his coin. i haven\'t got pockets. i\'m holding it.',
    lost: ['maren', 'bit'],
    parts: [
      { id: 'a', name: 'Go right', *run(S) {
        yield* S.card();
        const m = S.stage('cart', { as: 'null', x: 380, w: 5400, z: 0.98, pits: PITS, plats: [{ x: 840, y: -180, w: 180, box: 2 }, { x: 1680, y: -180, w: 240, box: 3 }, { x: 2640, y: -180, w: 180, box: 2 }, { x: 2880, y: -300, w: 180, box: 1 }, { x: 3720, y: -120, w: 120 }, { x: 4200, y: -180, w: 180, box: 2 }], props: [['pixflag', FLAG]] }), N = S.a('null', { x: 380, y: -760, f: 1 }), F = S.a('flaris', { x: 240, f: 1 }), M = S.a('maren', { x: 480, f: 1 }), EX = [['giz', 40, 'laugh'], ['doodle', 100, 'shock'], ['digby', 160, 'back'], ['piper', -20, 'listen'], ['orbit', 300, 'hips']], P = m.arena.props.find((q) => q.n === 'pixflag'); for (const a of [F, M]) a.hide(); for (const [id, x, p] of EX) S.a(id, { x, f: 1, pose: p }).hide(); dotted(S); S.vars.coins = 0;
        purse(S, [[600, -60, 4, 48], [1262, -190, 5, 44, 60], [1560, -60, 3, 48], [2222, -190, 5, 44, 60], [2670, -230, 3, 54], [2470, -60, 3, 48], [3690, -190, 5, 48, 50], [4020, -60, 4, 48], [4260, -240, 2, 56], [4520, -60, 5, 54]]); m.as.off = 1; S.wide(470, 1.02).cut(); yield* S.fadeIn(0.05);
        yield* S.tell('there\'s a screen in an attic. it\'s been on for thirty years. nobody\'s looking at it.'); S.snd('thunk', 1, 0.7); S.snd('mxstatic', 0.3); yield* S.over1(0.5, (k) => { m.as.off = 1 - U.ease.in2(k); }); m.as.off = 0; ST.say8('warp'); yield* S.wait(0.7);
        N.air = true; N.vy = 200; ST.say8('jump'); yield* S.until(() => !N.air, 2); ST.say8('stomp'); yield* S.wait(0.5); S.on('null', 1.35); N.pose('think');
        yield* S.say('null', 'It\'s all right. You can come out. | It\'s only small.'); N.f = 1; yield* S.unboxed('maren', 480, 1, 0.1); M.go(720, 620); S.wide(600, 1.05, 4); yield* S.until(() => !M.moving, 2); M.pose('shock');
        yield* S.say('maren', '—E E... | Hang on. Where\'s the ##end## gone?', { hold: 0.1 }); N.f = -1; yield* S.unboxed('flaris', 250, 1, 0.3);
        yield* S.say('flaris', '**MAREN!**', { pose: 'up' }); F.rest(); yield* F.dashTo(630, 640); M.f = -1; S.on(['flaris', 'maren'], 1.4); F.pose('hugs', 14); M.pose('hugs', 14); yield* S.wait(1); F.rest(); M.rest(); F.at(610, 0, 1);
        yield* S.say('flaris', 'YOU WENT ##PING!## I LOOKED ROUND AND YOU WEREN\'T ##THERE!##', { pose: 'wide' });
        yield* S.say('maren', 'You looked ##round?##', { pose: 'hips' }); yield* S.wait(0.6); F.pose('slouch');
        yield* S.say('flaris', '...NO.'); yield* S.wait(0.4); F.pose('hold', 9); yield* S.wait(0.5); F.pose('shock', 14);
        yield* S.say('flaris', 'WHAT HAVE YOU DONE TO MY ##HANDS?##'); M.pose('hold', 9);
        yield* S.say('null', 'There\'s only so many dots. Everybody gets about forty.'); S.wide(330, 1.05, 3); S.fork((function* () { for (const [id, x] of EX) { yield* S.unboxed(id, x, 1, 0.1); } })()); yield* S.wait(1.9); S.a('giz').loop('laugh');
        yield* S.say('null', 'That\'s all of them. Nobody\'s read this one in thirty years. He can\'t cross out what he\'s never seen.', { pose: 'shrug' }); N.rest();
        const B = S.a('bit', { x: 1180, f: -1 }); B.pup.fx.face = 'glad'; ST.say8('jump'); S.wide(860, 1, 3); B.go(1000, 520); S.bark('bit', 'HI! HI HI HI!'); yield* S.until(() => !B.moving, 2); for (const a of [F, M, N]) a.f = 1;
        yield* S.meet('bit', 'Eight by eight', { side: -1 }); B.f = -1; B.loop('wave'); S.on(['maren', 'bit'], 1.15);
        yield* S.say('bit', 'I\'M BIT! I\'M THIRTY-ONE PIXELS TALL AND I\'VE NEVER SEEN A CURVE!'); B.rest();
        yield* S.say('bit', 'MIND THE GAP. THERE\'S ALWAYS A GAP.', { pose: 'point' });
        yield* S.say('flaris', 'HOW DO WE GET ##OUT?##');
        yield* S.say('bit', 'YOU GO RIGHT.');
        yield* S.say('flaris', 'AND ##THEN?##', { pose: 'shrug' });
        yield* S.say('bit', '##MORE## RIGHT!', { pose: 'up' }); B.rest(); F.rest(); yield* S.wait(0.4);
        yield* S.say('maren', 'Is that the sea, back there? | It\'s got ##corners.##', { pose: 'point' }); B.pup.fx.face = null;
        yield* S.say('bit', 'DO YOU LIKE IT? I DID THE CORNERS.'); M.rest();
        yield* S.say('maren', 'I think it\'s lovely.'); B.pup.fx.face = 'glad'; ST.say8('coin', 0.5); yield* S.wait(0.7);
        yield* S.say('bit', 'THERE\'S A FLAG AT THE END. IF YOU TOUCH THE FLAG IT PLAYS A ##TUNE.##'); B.pup.fx.face = null;
        yield* S.say('bit', 'AND THEN IT SAYS ##WELL DONE.##'); yield* S.wait(0.6);
        yield* S.say('bit', 'NOBODY\'S SAID WELL DONE IN A LONG TIME.', { pose: 'slouch' }); yield* S.wait(0.5); B.rest(); N.pose('stand');
        yield* S.say('null', '...We could go and touch the flag. We\'ve got time.'); B.pup.fx.face = 'glad'; B.pose('up', 14); ST.say8('jump');
        yield* S.say('bit', 'FOLLOW ME!'); S.ally('flaris', { dmg: 0.4 }); S.ally('maren', { dmg: 0.4 }); lead(S, PITS, 1130);
        yield* S.goTo(1090, { from: 150, pad: 700, on: true, goal: 'GO RIGHT', tick: along(S, [[560, 'bit', 'JUST TOUCH THEM! YOU DON\'T NEED HANDS!'], [800, 'bit', 'HIT THE BOX! FROM UNDERNEATH! WITH YOUR ##HEAD!##'], [960, 'maren', 'Flaris has been practising for this his whole life!']]) }); lead(S, PITS, 1860);
        yield* S.goTo(1760, { from: 300, on: true, tick: along(S, [[1120, 'flaris', 'THERE\'S NO ##BOTTOM## TO IT!'], [1440, 'bit', 'THERE IS! YOU JUST DON\'T COME BACK FROM IT!']]) }); stop(S, S.a('bit').x, 1).go(2080, 520); S.snd('crackle', 0.6, 0.6);
        yield* S.wave(['scrap', 'caret', 'scrap', 'strike', 'scrap', 'strike'], { max: 4, at: 1830, w: 740, on: true, tick: during(S, [[0.6, 'bit', 'BUGS! THERE\'S ALWAYS BUGS!'], [6, 'flaris', 'THEY\'RE NOT EVEN ##SQUARE!##']]) }); { const b = S.a('bit'); b.pose('cower'); }
        yield* S.calm(0.4); let f = S.a('flaris'), w = S.a('maren'), n = S.a('null'), b = stop(S, 2070, -1); b.pose('cower', 200); n.at(1840, 0, 1); f.at(1660, 0, 1); w.at(1740, 0, 1); S.on(['null', 'bit'], 1.2).cut(); yield* S.wait(0.3);
        yield* S.say('null', 'Those aren\'t bugs. Those are ##his.##', { pose: 'pointDown' }); b.rest(); b.pup.fx.face = null; yield* S.wait(0.5); b.f = 1;
        yield* S.say('bit', '...THEY MUST HAVE COME IN WITH YOU.'); yield* S.wait(0.7);
        yield* S.say('null', '...Must have.'); n.rest(); b.f = -1; b.pup.fx.face = 'glad';
        yield* S.say('bit', 'COME ON! IT GETS HARDER!', { pose: 'up' }); S.ally('flaris', { dmg: 0.4 }); S.ally('maren', { dmg: 0.4 }); lead(S, PITS, 2520);
        yield* S.goTo(2600, { from: 1500, on: true, tick: along(S, [[2140, 'flaris', 'WHO DIGS ALL THESE ##HOLES?##'], [2420, 'maren', 'It\'s like swimming! But stupider!']]) }); stop(S, S.a('bit').x, 1).go(3300, 560);
        yield* S.wave(['strike', 'bracket', 'scrap', 'asterisk', 'caret', 'strike', { kind: 'pilcrow' }, 'scrap', 'ellipsis', 'caret'], { max: 5, at: 2980, w: 1100, on: true, tick: during(S, [[2, 'bit', 'THIS ISN\'T EVEN WHERE THE BUGS ##GO!##'], [9, 'maren', 'Stand on the bricks, Flaris!'], [12, 'flaris', 'THEY\'LL ##BURN!##'], [14, 'maren', 'They\'re ##bricks,## Flaris!']]) }); lead(S, PITS, 3590);
        yield* S.goTo(3430, { from: 2300, on: true }); yield* S.calm(0.2); f = S.a('flaris'); w = S.a('maren'); n = S.a('null'); b = stop(S, 3600, 1); n.at(3430, 0, 1); f.at(3240, 0, 1); w.at(3330, 0, 1); b.pup.fx.face = null; S.on(['maren', 'bit'], 1.05).cut(); yield* S.wait(0.6);
        // as far as anybody ever got
        yield* S.say('bit', 'THIS IS AS FAR AS ANYBODY EVER GOT.'); const G = attic(S); G.to = 1; yield* S.wait(1.4); w.pose('point');
        yield* S.say('maren', 'What\'s that? Up there. Behind the sky.');
        yield* S.say('bit', 'THAT\'S NOT THE SKY. THAT\'S THE ##GLASS.## THAT\'S ##OUTSIDE.##'); w.rest(); f.pose('think');
        yield* S.say('flaris', 'IT\'S A ##CHAIR.##'); yield* S.wait(0.4); f.rest();
        yield* S.say('bit', 'THERE USED TO BE A BOY IN IT. HE HAD A HORRIBLE LAUGH.'); b.pup.fx.face = 'glad';
        yield* S.say('bit', 'HE WAS ##TERRIBLE## AT IT. HE FELL DOWN THIS ONE THREE THOUSAND TIMES.'); yield* S.wait(0.4); b.pup.fx.face = null;
        yield* S.say('bit', 'THEN ONE DAY IT SAID ##CONTINUE?## AND HE WENT DOWN FOR HIS TEA.'); yield* S.wait(0.6);
        yield* S.say('maren', 'How long ago was that?');
        yield* S.say('bit', 'IT COUNTS DOWN FROM TEN. | IT\'S ONLY ON NINE.'); yield* S.wait(0.8);
        yield* S.say('bit', 'HE\'S A SLOW EATER.', { pose: 'slouch' }); yield* S.wait(0.9); S.on(['null', 'bit'], 1.3);
        yield* S.say('null', 'You can\'t stop a count, Bit. I\'ve tried. It just goes. | Somebody would have to be ##holding## it.', { pose: 'think' }); b.f = -1; yield* S.wait(0.8); b.f = 1;
        yield* S.say('bit', '...MIND THE GAP.'); G.to = 0; b.rest(); n.rest(); yield* S.wait(0.4); S.ally('flaris', { dmg: 0.4 }); S.ally('maren', { dmg: 0.4 }); lead(S, PITS, 4480);
        yield* S.goTo(4300, { from: 3000, on: true, tick: along(S, [[3560, 'bit', 'NOBODY\'S EVER COME PAST HERE ##WITH## ME BEFORE!'], [3920, 'flaris', '**HA!** THREE THOUSAND AND ##ONE!##'], [4150, 'maren', 'I can see it! I can see the flag!']]) }); yield* S.calm(0.1); G.end();
        // and she finishes what she was saying
        f = S.a('flaris'); w = S.a('maren'); n = S.a('null'); b = stop(S, 4560, -1); n.at(4180, 0, 1); f.at(4390, 0, -1); w.at(4300, 0, 1); S.on(['maren', 'flaris'], 1.25).cut(); yield* S.wait(0.5);
        yield* S.say('maren', 'Flaris. What was I saying? Before the box.');
        yield* S.say('flaris', '"RACE YOU TO TH". | AND THEN YOU WENT ##PING.##', { pose: 'shrug' }); yield* S.wait(0.3);
        yield* S.say('maren', 'That\'s it. | Race you to ##the flag.##', { hold: 0.15 }); w.go(FLAG - 26, 650); f.rest(); f.pose('shock', 20); S.wide(4700, 0.9, 4); yield* S.wait(0.5);
        S.bark('flaris', 'THAT\'S ##CHEATING!## THAT\'S CHEATING ##AGAIN!##'); f.go(FLAG - 330, 560); b.f = 1; b.pup.fx.face = 'glad'; b.loop('cheer'); n.go(4470, 210); yield* S.until(() => w.x > 4770, 3); S.cam(FLAG - 120, null, 1.15, 4); w.to = null; w.pose('stand', 20); w.f = -1; f.to = null; f.at(FLAG - 340, 0, 1); f.pose('stand', 20); yield* S.wait(0.5);
        yield* S.act('maren', 'She stops, just short of it, and looks round to see if he\'s still there.'); yield* S.wait(0.4);
        yield* S.say('maren', '**NINE SUMMERS!**', { pose: 'laugh' }); w.rest(); w.f = 1; b.rest(); b.pup.fx.face = 'hurt'; S.bark('bit', 'WAIT. NO, HANG ON. DON\'T TOUCH THE—', { hold: 1.2 }); yield* w.walk(FLAG - 28, 300); w.pose('up1', 20); yield* S.wait(0.12); ST.say8('coin'); S.fork(S.over1(1.1, (k) => { P.d = 236 * k; })); const W = well(S), tune = [[523, 0.13], [523, 0.13], [659, 0.13], [784, 0.26], [659, 0.13], [1047, 0.2], [988, 0.2]]; for (let i = 0; i < 7; i++) { if (S.skipping) { W.n = 7; break; } ST.beep([[tune[i][0], tune[i][1], 0, 0.1]]); W.n = i + 1; yield* S.wait(tune[i][1] + 0.03); } W.cut = 1;
        yield* S.crossOut('maren', { ang: -0.5, t: 0.7 }); b.pose('shock', 14); n.to = null; n.pose('shock', 14); yield* S.wait(0.9); S.wide(4760, 1.02, 1.6);
        yield* S.say('flaris', 'SHE ##WON!## DID YOU SEE THAT? SHE BEAT ME BY ##MILES!##', { pose: 'up' });
        yield* S.say('flaris', 'NINE SUMMERS! SHE FINALLY— SHE—', { hold: 0.2 }); f.pose('stand', 5); yield* S.wait(0.9); f.pose('sad', 4);
        yield* S.say('flaris', '...Maren?', { size: 24 }); yield* S.wait(0.8);
        ST.fx.rule(m, 4400, -760, 5150, -70, { w: 11, grow: 0.09, life: 0.9 }); S.snd('slash', 1, 0.6); S.shake(9); const O = S.a('obelus', { x: 5150, f: -1 }); O.flash(0.2); O.pose('back', 200); S.wide(4850, 0.95, 4); f.f = 1; n.f = 1; yield* S.wait(0.9);
        yield* S.tell('he\'s the only thing in here with any curves.');
        yield* S.say('obelus', 'Nine summers. I did think that she had earned it. | I let her touch it.'); f.pose('fist', 12);
        yield* S.say('flaris', 'YOU ##LET## HER?');
        yield* S.say('obelus', 'It seemed only polite.'); yield* S.wait(0.5); O.f = -1; b.f = 1; S.wide(4850, 1, 2);
        yield* S.say('obelus', 'Thank you, Bit. That is exactly where you said they would be.'); f.f = -1; n.f = b.x > n.x ? 1 : -1; b.pose('cower', 6); b.pup.fx.face = 'sad'; S.on(['null', 'bit'], 1.35, { k: 1.8 }); yield* S.wait(1.3);
        yield* S.say('null', '...Bit?'); yield* S.wait(0.4); b.rest(20); b.f = 1;
        yield* S.say('bit', 'YOU SAID ##ONE!## YOU SAID YOU ONLY WANTED ##ONE!##', { pose: 'point' }); S.wide(4850, 1, 3);
        yield* S.say('obelus', 'I said that I would start with one.'); f.pose('wide');
        yield* S.say('flaris', 'YOU ##TOLD## HIM? SHE LIKED YOUR ##CORNERS!##'); b.f = -1; b.rest();
        yield* S.say('bit', 'IF THE STORY GETS TO THE END THEY ##SWITCH IT OFF!##');
        yield* S.say('bit', 'HE SAID HE\'D KEEP IT ON THIS PAGE. HE SAID HE\'D HOLD IT ON NINE. ##FOREVER.##'); b.pose('sad'); b.pup.fx.face = 'sad';
        yield* S.say('bit', 'YOU DON\'T KNOW WHAT IT\'S ##LIKE.## WHEN THEY SWITCH YOU OFF.'); S.on('null', 1.55, { k: 2 }); yield* S.wait(0.9);
        yield* S.say('null', '...Yeah, I do. | Every time.'); yield* S.wait(0.8); S.wide(4850, 1, 3); f.f = 1; f.glow = 1.8; S.snd('fire', 1, 0.8); f.pose('fist', 20);
        yield* S.say('flaris', 'I\'LL ##BURN## YOU! I\'LL BURN YOUR ##COAT!## I\'LL BURN EVERY PAGE OF—', { hold: 0.05 }); f.go(5060, 700); O.pose(ST.penPoses.raise, 12); yield* S.wait(0.12); n.pose('reach', 40); f.to = null; f.glow = 0; yield* S.boxed('flaris', 0.3);
        yield* S.say('null', 'Sorry. Sorry sorry.'); n.rest(); O.pose('think', 7); yield* S.wait(0.6);
        yield* S.say('obelus', 'That is really very vexing. Where do you put them.');
        yield* S.say('null', 'Somewhere you can\'t spell.'); O.pose('back', 6); yield* S.wait(0.4);
        yield* S.say('obelus', 'I see. | And who is there to put ##you## there.'); yield* S.wait(1.1);
        yield* S.say('null', '...'); yield* S.say('obelus', 'Quite.'); O.look(b);
        yield* S.say('obelus', 'Tidy him up, would you, Bit. You must have done it before.'); S.on(['null', 'bit'], 1.3); yield* S.wait(0.5);
        yield* S.say('bit', '...A HUNDRED THOUSAND TIMES.'); ST.fx.rule(m, 5150, -60, 5900, -800, { w: 9, grow: 0.08, life: 0.8 }); S.snd('slash', 0.8, 1.2); S.out('obelus'); yield* S.wait(1); b.look(n); b.rest();
        yield* S.say('bit', 'I\'M SORRY. I ##LIKED## YOU. I REALLY DID.');
        yield* S.say('null', 'It\'s okay. I\'d have thought about it.'); b.pup.fx.face = null;
        yield* S.say('bit', 'WOULD YOU?');
        yield* S.say('null', 'For about a minute.'); yield* S.wait(1); b.pup.fx.face = 'mad'; b.pose('fist', 14); n.pose('fist', 14);
        yield* S.say('bit', 'READY?');
        yield* S.say('null', 'Player two.'); yield* S.fadeOut(0.4);
      } },
      { id: 'b', name: 'Three lives', *run(S) {
        const m = S.stage('cart', { as: 'null', x: 980, w: 2400, z: 0.95, props: [['pixflag', 1980, { d: 236 }]] }); S.hole('maren', 1952, 1, 'up1'); dotted(S); const W = well(S, 7); W.cut = 1; const B = S.a('bit', { x: 1380, f: -1 }); B.pup.fx.face = 'mad'; S.wide(1180, 1).cut(); yield* S.fadeIn(0.3); ST.say8('big'); yield* S.wait(0.7); m.noTips = true;
        const at = yield* S.boss('bit', ST.bosses.bit, { x: 1380, at: 1200, w: 1500, goal: 'HE KNOWS FIVE THINGS. HE KNOWS THEM VERY WELL', stay: true, tick: during(S, [[24, 'bit', 'I\'VE GOT TO. YOU SEE THAT I\'VE GOT TO.'], [52, 'null', 'I know. It\'s fine. Mind your head.'], [90, 'bit', 'YOU\'RE QUITE GOOD AT THIS!']]) });
        const f0 = m.boss; if (f0) { f0.gone = true; f0.kv = { hide: true, noShadow: true }; } FX.reset(); const X = U.clamp(at.x, 860, 1560), b = S.a('bit', { extra: true, x: X, f: S.q.x < X ? -1 : 1 }), sd = S.q.x < X ? -1 : 1, n = S.a('null'), fx = b.pup.fx; fx.face = 'sad'; b.pose('knees', 300); n.at(X + sd * 170, 0, -sd); n.pose('stand', 200); m.as.off = 0;
        const C = ST.ent(m, { layer: 'back', n: 9, on: 0, draw(ctx, mm) { if (!this.on) return; mm.cam.screen(ctx); eight(ctx, 'CONTINUE?  ' + this.n, 640, 206, 44, this.n < 4 ? '#ff8a6a' : GOLD); mm.cam.world(ctx); } }), tick = function* (k) { C.n = k; ST.beep([[k < 4 ? 330 : 440, 0.09, 0, 0.12]]); S.snd('thunk', 0.4, 0.8); yield* S.wait(0.5); }; S.on([b, n], 1.25, { dy: -14 }).cut(); yield* S.wait(1);
        yield* S.say('bit', 'YOU ##WON.## | NOBODY\'S EVER WON.'); C.on = 1; ST.beep([[440, 0.09, 0, 0.12]]); yield* S.wait(0.8); yield* tick(8); fx.face = 'hurt'; b.pose('up1', 7); yield* S.wait(0.3);
        yield* S.say('bit', 'IT\'S MOVING. LOOK. HE LET GO OF IT.'); b.pose('knees', 7); fx.face = 'sad'; n.pose('shock'); yield* S.wait(0.2); n.pose('hold', 9);
        const c = S.vars.coins || 23; yield* S.say('null', 'Wait. I\'ve got ' + (c === 1 ? '##one,## look. I\'ve got a coin.' : '##' + c + '.## Look. They were just lying about. I\'ve got ' + c + ' coins.')); yield* tick(7);
        yield* S.say('bit', 'THOSE ARE ONLY POINTS.'); n.pose('stand', 5); yield* S.wait(0.6); yield* tick(6); b.f = 1; b.look(1952);
        yield* S.say('bit', 'I LIKED HER. | SHE SAID IT HAD CORNERS.'); yield* S.wait(0.6); yield* n.walk(X + sd * 92, 120); n.f = -sd; n.pose('crouch', 7); yield* tick(5); b.look(n);
        yield* S.say('null', 'Hold still. I want to save this part.');
        yield* S.say('bit', 'YOU CAN\'T. I\'VE NOT BEEN CROSSED OUT. I\'VE JUST RUN OUT.'); yield* tick(4); b.pose('offer', 7); const coin = ST.ent(m, { draw(ctx) { const J = (this.his ? n : b).pup.J, h = J.hF; K.coin(ctx, h.x + (this.his ? n.f : b.f) * 6, h.y + 2, 3, 0); K.glow(ctx, h.x, h.y - 10, 60, '255,220,120', 0.5); } }); ST.say8('coin', 0.6); yield* S.wait(0.5);
        yield* S.say('bit', 'THIS ONE\'S REAL. I WAS KEEPING IT, IN CASE ANYBODY WANTED A GO.');
        yield* S.say('null', 'Then ##use## it!');
        yield* S.say('bit', 'THE SLOT\'S ON THE ##OUTSIDE.## SOMEBODY OUT THERE\'S GOT TO WANT YOU TO.'); yield* tick(3);
        yield* S.say('null', '##I## want you to.');
        yield* S.say('bit', 'YOU\'RE NOT OUT THERE.'); yield* S.wait(0.7); n.pose('offer', 6); yield* S.wait(0.5); coin.his = 1; ST.say8('coin', 0.4); b.pose('knees', 6); n.pose('hold', 6); yield* S.wait(0.6);
        yield* S.say('bit', 'WILL YOU REMEMBER ME?');
        yield* S.say('null', 'I\'ll remember you. Promise.');
        yield* S.say('bit', 'YOU FORGET EVERYTHING. EVERY TIME.');
        yield* S.say('null', 'I\'ve got a book now.'); yield* S.wait(0.5); yield* tick(2);
        yield* S.say('bit', 'DID I DO IT ALL RIGHT? | I NEVER GOT TO DO THE BIG ONE BEFORE.'); yield* S.wait(0.5); yield* tick(1); S.on([b, n], 1.45, { dy: -10, k: 1.6 }); yield* S.wait(0.4);
        yield* S.say('null', 'Well done, Bit.'); W.cut = 0; W.n = 8; ST.beep([[784, 0.13, 0, 0.1]]); yield* S.wait(0.2); W.n = 9; ST.beep([[1047, 0.45, 0, 0.1]]); fx.face = 'glad'; b.pose('stand', 5); yield* S.wait(1.7); C.n = 0; ST.beep([[220, 0.3, 0, 0.12]]); yield* S.wait(0.7); S.snd('thunk', 1, 0.6); yield* S.over1(0.34, (k) => { m.as.off = k * 0.985; }); yield* S.wait(0.5); m.as.off = 1; S.snd('tick', 0.6, 0.6); yield* S.fadeOut(0.02, '#05040c'); yield* S.wait(1);
        yield* S.struck(['maren'], 'She got there first.');
        yield* S.page('it\'s very quiet when it\'s off. | i didn\'t know it was loud until it stopped.', { by: 'slot9', dur: 8 });
      } },
    ],
  });

  // =====================================================================
  // 10: TEN SECONDS LATER
  // =====================================================================
  /** a long way off, or not. at: where in the world */
  const bolt = (S, at, big) => { const st = S.m.as; st.bolt = big ? 1.5 : 1; st.boltX = U.clamp(S.m.cam.toScreen(at, -300).x, 40, 1240); S.snd('zap', big ? 0.9 : 0.35, big ? 1 : 1.3); if (big && !S.skipping) S.shake(5); };
  const boom = (S, k) => { S.snd('thunder', k || 1, 0.75); S.snd('boom', (k || 1) * 0.7, 0.6); if (!S.skipping) S.shake(9 * (k || 1)); FX.ring(S.a('rumble').x, 0, { r0: 20, r1: 320, life: 0.5, color: '255,225,77', w: 10, flat: 0.25, add: false }); };
  /** everything he was holding on to, all let go of at once, and every one of them gets to the end */
  const LET = [['tell him I was on time.', 'volt'], ['race you to the end!', 'maren'], ['Flaris? That was the best one yet!', 'mano'], ['Good game.', 'tempo'], ['FEAR NOT, CITIZENS!', 'superior'], ['> it is not null', 'glyph'], ['five more minutes.', 'somni'], ['see you tomorrow!', 'crowd'], ['hold my hand.', 'crowd'], ['they were right there. They\'re fine.', 'crowd'], ['wait for me!', 'crowd'], ['it\'s all right, I\'ve got you.', 'crowd'], ['tell her I love her.', 'crowd'], ['mum? I\'m home!', 'crowd'], ['did you leave the door open? Good.', 'crowd']];
  const letGo = (S, x) => ST.ent(S.m, { layer: 'front', T: 16, L: LET.map(([s, by], i) => ({ s, v: ST.voice(by), x: x + 70 + (i % 2 ? 310 : -310) + (((i * 37) % 9) - 4) * 14, d: i * 0.5, z: 30 + ((i * 7) % 5) * 5, r: ((i % 5) - 2) * 0.03, k: 0.8 + ((i * 3) % 5) * 0.09 })), draw(ctx) {
    for (const q of this.L) { const u = this.t - q.d; if (u < 0) continue; const e = U.ease.out(Math.min(1, u / 2.4)), X = U.lerp(x, q.x, e) + 16 * sin(u * 0.9 + q.d * 5), Y = -40 - 120 * e - u * u * 9 * q.k - u * 34, a = Math.min(1, u * 1.6) * U.clamp((9.5 - u) * 0.6, 0, 1); if (a <= 0) continue; const v = q.v, col = v.fill && v.col === '#ffffff' ? v.edge : v.col || INK; ctx.save(); ctx.globalAlpha = a; ctx.translate(X, Y); ctx.rotate(q.r + 0.03 * sin(u)); ctx.scale(0.4 + 0.6 * e, 0.4 + 0.6 * e); ctx.font = (v.italic ? 'italic ' : '') + (v.weight || 400) + ' ' + q.z + 'px ' + (v.font || UI.FONT2); ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,253,244,0.95)'; ctx.strokeText(q.s, 0, 0); ctx.fillStyle = col === '#ffe14d' || col === '#ffd873' ? '#b98a00' : col; ctx.fillText(q.s, 0, 0); ctx.restore(); }
  } });
  /** the pen he's tied up to, stood in the ground */
  const post = (S, x) => ST.ent(S.m, { layer: 'back', draw(ctx) { line(ctx, [x + 26, 14, x - 34, -372], 30, INK); line(ctx, [x + 26, 14, x - 34, -372], 20, RED); line(ctx, [x + 20, -30, x + 27, 18], 14, '#fff6e0'); line(ctx, [x - 30, -340, x - 34, -370], 20, '#8c0a12'); K.shape(ctx, [x - 30, 8, x + 4, -7, x + 40, -11, x + 76, 6, x + 60, 14, x - 16, 14], '#8f6a3f', 3.6); } });

  ST.add({
    id: 'late', name: 'THE THUNDER|IS LATE', kanji: '震', col: '#6b5bb8', who: ['rumble'], nine: true,
    note: 'there\'s been lightning for four days. it\'s always over the next hill. there\'s only one person walking towards it.',
    after: 'he got there. he was late. he got there.',
    lost: ['rumble', 'sic'],
    parts: [
      { id: 'a', name: 'Over the next hill', *run(S) {
        yield* S.card();
        const m = S.stage('plain', { as: 'rumble', x: 360, w: 5400, z: 0.95, dark: 0.35, pits: [[1640, 1830], [3150, 3370]], plats: [[1180, -140, 200], [2300, -150, 240], [3190, -130, 160]], props: [['rock', 150], ['fallen', 700, { say: 'see you tomo', z: 58, r: 0.16 }], ['rock', 1420], ['fallen', 1990, { say: 'Flaris?', by: 'mano', z: 74, r: -0.12, col: '#d9539c' }], ['fallen', 2860, { say: 'wait for', z: 52, r: 0.22 }], ['rock', 3040], ['fallen', 3560, { say: 'RACE YOU TO TH', by: 'maren', z: 56, r: 0.12, col: '#1787b0' }], ['rock', 4040]] }), R = S.a('rumble', { x: 60, f: 1 }); S.wide(620, 0.86).cut(); yield* S.fadeIn(1.1); R.go(420, 130); yield* S.wait(0.7);
        yield* S.tell('it\'s where the words come down, if nobody gets to finish them.'); yield* S.until(() => !R.moving, 4); S.on('rumble', 1.15); yield* S.wait(0.4); bolt(S, 1500); yield* S.wait(0.7); R.pose('think');
        yield* S.say('rumble', 'ONE. | TWO. | THREE. | FOUR.'); yield* S.wait(0.8);
        yield* S.say('rumble', '...THERE\'S NO ##BANG.##', { pose: 'shrug' }); yield* S.wait(0.5); R.rest();
        yield* S.say('rumble', 'THAT\'S ##MY## BIT.'); R.pose('crouch', 20); yield* S.wait(0.35); R.pose('up', 30); boom(S, 1.1); yield* S.wait(0.8); R.rest();
        yield* S.say('rumble', 'SOMEBODY\'S GOT TO.'); yield* R.walk(610, 170); R.look(800); S.cam(760, null, 1.15, 3); R.pose('think'); yield* S.wait(0.4);
        yield* S.say('rumble', '"SEE YOU TOMO". | WHO\'S ##TOMO?##'); yield* S.wait(0.6); R.pose('slouch', 6);
        yield* S.say('rumble', '...OH. | TOMORROW.'); yield* S.wait(0.4); R.rest(); bolt(S, 1700);
        yield* S.say('rumble', 'NOBODY GETS TO FINISH ##ANYTHING## ROUND HERE. | I\'M COMING! HANG ##ON!##', { pose: 'fist' }); R.rest();
        yield* S.goTo(1090, { goal: 'FOLLOW THE LIGHTNING', on: true }); bolt(S, 1900); yield* S.wave(['scrap', 'strike', 'scrap', 'ellipsis', 'caret'], { max: 4, at: 1060, w: 1120, on: true, tick: during(S, [[1.2, 'rumble', 'GET ##OFF!## I\'M IN A HURRY!'], [8, 'rumble', 'I\'M ##ALWAYS## IN A HURRY! IT DOESN\'T ##HELP!##']]) });
        yield* S.goTo(1930, { on: true }); yield* S.calm(0.1); let r = S.a('rumble'); r.at(1910, 0, 1); S.cam(2010, null, 1.15).cut(); r.pose('stand'); yield* S.wait(0.6);
        yield* S.say('rumble', 'THAT\'S MANO.'); yield* S.wait(0.6); r.pose('hat', 6);
        yield* S.say('rumble', 'HE CLAPPED FOR ME ONCE. I WAS LATE FOR IT. | HE ##WAITED.##'); yield* S.wait(0.7); r.rest();
        yield* S.goTo(2480, { on: true, tick: along(S, [[2060, 'rumble', 'ONE... TWO... COME ON, WHERE ##ARE## YOU?']], (() => { let u = 0; return (dt) => { u += dt; if (u > 2.6) { u = 0; bolt(S, S.q.x + 900); } }; })()) }); yield* S.wave(['strike', 'bracket', 'scrap', 'asterisk', { kind: 'pilcrow' }, 'caret', 'strike', 'scrap', 'dagger'], { max: 5, at: 2480, w: 1150, on: true, tick: during(S, [[3, 'rumble', '**BOOM!** ...THAT WAS FOR THE LAST ONE!'], [14, 'rumble', 'HE\'D HAVE BEEN PAST YOU ALREADY! YOU\'D HAVE THOUGHT IT WAS ##WEATHER!##']]) }); yield* S.calm(0.5);
        // somebody else who hasn't put it down
        r = S.a('rumble'); r.at(2480, 0, 1); const G = S.a('bigsword', { x: 3060, f: -1 }), D = ST.ent(m, { layer: 'back', draw(ctx) { const x = Math.min(G.x + 60, 4200); line(ctx, [x, 5, 3140, 5], 9, 'rgba(60,40,24,0.7)'); } }); void D; S.wide(2700, 1, 2).cut(); S.snd('creak', 0.6, 0.5); G.go(2700, 80); yield* S.wait(1.6); r.look(G);
        yield* S.say('rumble', 'WHAT\'S ##THAT?##', { pose: 'point' }); yield* S.until(() => !G.moving, 5); S.on(['rumble', 'bigsword'], 1.2); r.rest();
        yield* S.say('bigsword', 'Sword.');
        yield* S.say('rumble', 'IS IT ##HEAVY?##');
        yield* S.say('bigsword', 'Everybody asks.'); yield* S.wait(0.3);
        yield* S.say('rumble', 'WHERE ARE YOU TAKING IT?');
        yield* S.say('bigsword', 'Somebody carried it before me. I said I\'d see how far it went.');
        yield* S.say('rumble', 'HOW FAR DOES IT ##GO?##');
        yield* S.say('bigsword', 'Couldn\'t say. I\'ve not put it down yet.'); yield* S.wait(0.4);
        yield* S.say('bigsword', 'What\'ve you got?');
        yield* S.say('rumble', '##NOTHING!## LOOK! I\'M NOT CARRYING ANYTHING!', { pose: 'wide' }); yield* S.wait(0.5);
        yield* S.say('bigsword', 'No. | That\'s the heaviest one.'); r.pose('slouch', 5); yield* S.wait(0.9); bolt(S, 3700); G.f = 1; yield* S.wait(0.5); G.f = -1;
        yield* S.say('bigsword', 'You\'re following that.');
        yield* S.say('rumble', 'IT\'S MY ##BROTHER.##', { pose: 'fist' });
        yield* S.say('bigsword', 'Is it?'); yield* S.wait(0.4); r.rest();
        yield* S.say('rumble', '...IT\'S HIS ##LIGHTNING.##');
        yield* S.say('bigsword', 'It stops when you stop. I\'ve been watching it from the hill. | It ##waits## for you.'); yield* S.wait(0.8); r.pose('stand', 5); S.on('rumble', 1.5, { k: 1.6 }); yield* S.wait(0.6);
        yield* S.say('rumble', 'HE NEVER ONCE WAITED FOR ME.', { size: 32 }); yield* S.wait(1); S.on(['rumble', 'bigsword'], 1.2);
        yield* S.say('bigsword', 'There\'s a place north of here with the door left open. No roof. They\'re all going there, what\'s left of them.');
        yield* S.say('rumble', 'I\'LL BE LATE.');
        yield* S.say('bigsword', 'I\'ll tell them.'); G.go(1700, 80); yield* S.wait(1.2); r.f = 1; r.pose('fist', 12); S.snd('drum', 0.8, 0.7);
        yield* S.say('rumble', 'RIGHT. | LET\'S SEE WHO YOU ##ARE,## THEN.'); r.rest();
        yield* S.goTo(3700, { on: true, tick: (() => { let u = 0, k = 0; return (dt) => { u += dt; if (u > 1.7) { u = 0; bolt(S, S.q.x + 700); if (k++ === 1) S.bark('rumble', 'I\'M NOT ##COUNTING## ANY MORE!'); } }; })() }); yield* S.wave(['scrap', 'strike', 'scrap', 'strike', { kind: 'caret', elite: true }, 'bracket', 'scrap', 'asterisk'], { max: 5, at: 3720, w: 1000, on: true, swing: 3 });
        // it's the dog
        const PX = 4780, D0 = S.a('sic', { x: PX - 150, f: -1 }); post(S, PX); D0.pup.fx.lead = { x: PX - 22, y: -230, tight: 0.2 }; D0.pose(ST.sicPoses.sit, 200); let bark = true; S.fork((function* () { while (bark) { if (S.skipping) { yield; continue; } yield* S.wait(1.35); if (!bark || S.skipping) continue; D0.pose(ST.sicPoses.howl, 10); S.bark('sic', 'tell him i was on ti—', { as: 'volt', hold: 0.9 }); bolt(S, PX - 200, true); m.flash('255,250,210', 0.35); yield* S.wait(0.8); if (bark) D0.pose(ST.sicPoses.sit, 9); } })());
        yield* S.goTo(4260, { on: true }); yield* S.calm(0.1); r = S.a('rumble'); r.at(4270, 0, 1); r.pose('stand', 200); S.wide(4500, 1).cut(); yield* S.wait(2.6); r.pose('slouch', 4); yield* S.wait(0.6);
        yield* S.say('rumble', 'IT\'S THE ##DOG.##'); yield* S.wait(1); S.on('rumble', 1.5, { k: 2 });
        yield* S.say('rumble', 'FOUR DAYS. | I\'VE BEEN DOING THE ##THUNDER## FOR A ##DOG.##', { size: 34 }); yield* S.wait(1); bark = false; S.on(['rumble', 'sic'], 1.05); D0.pose(ST.sicPoses.prowl, 9); yield* S.wait(0.4);
        yield* S.say('sic', 'tell him i was on ti—', { as: 'volt' }); r.pose('fist', 14); r.glow = 1.6; S.snd('thunder', 0.7, 0.6);
        yield* S.say('rumble', '**TELL ME ##WHAT?##**', { size: 60 }); D0.pose(ST.sicPoses.coil, 14);
        yield* S.fadeOut(0.25);
      } },
      { id: 'b', name: 'Tell him what', *run(S) {
        const PX = 1500, m = S.stage('plain', { as: 'rumble', x: 1000, w: 3000, z: 0.92, dark: 0.7, props: [['rock', 420], ['fallen', 640, { say: 'is anybody', z: 52, r: 0.15 }], ['fallen', 2230, { say: 'five more min', by: 'somni', z: 50, r: -0.14 }], ['rock', 2520]] }), D = S.a('sic', { x: PX - 60, f: -1 }); post(S, PX); D.pup.fx.lead = { x: PX - 22, y: -230, tight: 0.2 }; D.pose(ST.sicPoses.prowl, 200); m.as.darkT = 0.7; S.wide(1250, 0.95).cut(); yield* S.fadeIn(0.25); yield* S.meet('sic', 'As it was written', { side: -1 }); m.ultEvery = 8;
        const at = yield* S.boss('sic', ST.bosses.sic, { x: PX - 60, at: 1500, w: 1900, goal: 'MAKE HIM FINISH IT', stay: true, lead: { x: PX - 22, y: -230 }, leash: 760, words: [['tell him i was on ti—', 'volt'], ['flaris?', 'mano'], ['good game.', 'tempo'], ['fear not, citi—', 'superior'], ['race you to th—', 'maren'], ['> it is not nu', 'glyph'], ['five more min—', 'somni']], bolt: ['tell him i was on ti—', 'volt'], turns: { 2: ['you idi—', 'kurtora'], 3: ['wait for—', 'crowd'] }, tick: during(S, [[3, 'rumble', 'TELL HIM ##WHAT?##'], [22, 'rumble', 'THAT\'S NOT ##YOURS!## NONE OF THAT\'S ##YOURS!##'], [50, 'rumble', '**FINISH IT!**'], [80, 'rumble', 'HE DIDN\'T SAY "TI"! NOBODY SAYS "##TI##"!']]) });
        const f0 = m.boss; if (f0) { f0.gone = true; f0.kv = { hide: true, noShadow: true }; } FX.reset(); const X = U.clamp(at.x, 800, 2200), d = S.a('sic', { extra: true, x: X, f: S.q.x < X ? -1 : 1 }), sd = S.q.x < X ? -1 : 1, r = S.a('rumble'); d.pup.fx.lead = null; d.pup.fx.loose = 0.3; d.pose('lie', 300); r.at(X + sd * 190, 0, -sd); r.pose('up1', 200); r.glow = 1.6; S.on([d, r], 1.25).cut(); yield* S.wait(1);
        yield* S.say('sic', 'tell him i was on ti—', { as: 'volt' });
        yield* S.say('rumble', 'STOP ##SAYING## IT!', { pose: 'up' }); d.pose(ST.sicPoses.heel, 8); yield* S.wait(0.3);
        yield* S.say('sic', 'tell him i was on ti—', { as: 'volt', size: 23 }); yield* S.wait(0.6); r.glow = 0; r.pose('stand', 5); yield* S.wait(0.7);
        yield* S.say('rumble', '...YOU CAN\'T, CAN YOU. | YOU\'VE ONLY GOT HALF OF IT.', { size: 32 }); yield* S.wait(0.5);
        yield* S.say('rumble', 'HE\'D HAVE GOT IT ALL IN. HE TALKED SO ##FAST.## YOU CUT HIM OFF.'); yield* r.walk(X + sd * 110, 130); r.f = -sd; r.pose('crouch', 7); yield* S.wait(0.4);
        yield* S.say('rumble', 'SO ##FINISH## IT. ON ##WHAT?##'); yield* S.wait(0.4); d.pose(ST.sicPoses.howl, 5); d.shake = 3;
        yield* S.say('sic', 'on ti— | on t— | on ti—', { as: 'volt' }); S.on([d, r], 1.5, { k: 1.4 });
        yield* S.say('rumble', 'COME ON. YOU\'RE NEARLY THERE. COME ##ON.##', { size: 34 }); yield* S.wait(0.4);
        yield* S.say('sic', 'on... | **time.**', { as: 'volt', size: 34 }); d.shake = 0; d.pose(ST.sicPoses.sit, 6); if (!S.skipping) FX.ring(X, -90, { r0: 20, r1: 260, life: 0.8, color: '255,214,60', w: 9, add: false }); S.snd('chime', 0.7, 0.8); yield* S.wait(1.5);
        yield* S.say('rumble', 'ON TIME.', { size: 34 }); yield* S.wait(0.8); r.pose('floor', 6); yield* S.wait(0.4);
        yield* S.say('rumble', '"TELL HIM I WAS ON ##TIME."##', { size: 34 }); yield* S.wait(0.5); r.loop('laugh');
        yield* S.say('rumble', 'HE WAS NEVER ON TIME IN HIS ##LIFE!## ONCE! HE DID IT ##ONCE!## AND HE WANTED ME TO ##KNOW!##'); r.loop('sob'); yield* S.wait(1.7); r.pose('floor', 6); m.as.darkT = 0.3; yield* S.wait(0.6);
        yield* S.act('sic', 'The dog comes over, very low, and puts his head down on the ground next to him.'); d.go(X + sd * 34, 60); d.pose(ST.sicPoses.heel, 5); yield* S.wait(1.4); d.to = null; d.f = sd; S.on([d, r], 1.65, { k: 1.2 });
        yield* S.say('sic', 'was i good.', { size: 24 }); yield* S.wait(0.5);
        yield* S.act('sic', 'It isn\'t in anybody\'s handwriting. It\'s very small. It\'s spelt right.'); yield* S.wait(1.5);
        yield* S.say('rumble', '...YEAH.', { size: 34 }); yield* S.wait(0.6);
        yield* S.say('rumble', 'YEAH. YOU WERE GOOD.', { size: 34 }); r.pose('offer', 5); yield* S.wait(1); m.as.darkT = 0; S.snd('gong', 0.5, 1.4); letGo(S, d.x); S.fork(S.over1(2.6, (k) => { d.alpha = 1 - k; if (Math.random() < 0.5 && !S.skipping) FX.add({ type: 'dot', x: d.x + U.rand(-40, 40), y: -U.rand(10, 90), vx: U.rand(-20, 20), vy: -U.rand(40, 120), life: 1.2, size: 4, size1: 0, color: '211,16,28', add: false }); })); S.cam(d.x, -190, 0.92, 0.8); yield* S.wait(4.2); r.f = 1; r.pose('up1', 3); yield* S.wait(3.4); d.hide();
        yield* S.tell('and all of them got to the end.'); yield* S.wait(1.4);
        // he's come to fetch him
        const ox = r.x + 420, O = S.a('obelus', { x: ox + 420, f: -1 }); O.pose('stand', 200); S.wide(r.x + 220, 0.98, 1.4); r.pose('floor', 5); r.f = 1; O.go(r.x + 230, 105); yield* S.wait(0.8);
        yield* S.act('obelus', 'He walks. It\'s the first time anybody\'s seen him have to.'); yield* S.until(() => !O.moving, 7); S.on(['rumble', 'obelus'], 1.2); O.pose('crouch', 5); yield* S.wait(0.8); O.pose('hold', 5); const col = ST.ent(m, { draw(ctx) { const h = O.pup.J.hF; pen(ctx, 7, INK); ctx.beginPath(); ctx.ellipse(h.x + O.f * 8, h.y + 8, 15, 10, 0.2, 0, 7); ctx.stroke(); pen(ctx, 4, RED); ctx.stroke(); line(ctx, [h.x + O.f * 8, h.y + 18, h.x + O.f * 2, h.y + 46, h.x + O.f * 9, h.y + 64], 4, RED); } }); void col; yield* S.wait(0.7);
        yield* S.say('obelus', 'He was the first mistake that anybody ever made. They wrote him down wrong, and nobody put it right. | I kept him.');
        yield* S.say('rumble', 'WAS HE ##YOURS?##');
        yield* S.say('obelus', 'He was my brother. We were on the same line.'); yield* S.wait(0.8);
        yield* S.say('rumble', '...SO WAS MINE.'); yield* S.wait(1);
        yield* S.say('obelus', 'What did he say. | At the end.');
        yield* S.say('rumble', 'HE ASKED IF HE WAS GOOD.'); S.on('obelus', 1.5, { k: 1.4 }); O.pup.fx.sad = 1; yield* S.wait(1.6);
        yield* S.say('obelus', 'And what did you tell him.'); S.on(['rumble', 'obelus'], 1.2); yield* S.wait(0.4);
        yield* S.say('rumble', 'I TOLD HIM ##YEAH.##'); yield* S.wait(1.5);
        yield* S.say('obelus', 'Thank you.'); yield* S.wait(0.8);
        yield* S.say('rumble', 'YOU COULD\'VE TOLD HIM. ANY TIME. IT\'S ONLY ##ONE WORD.##', { pose: 'shrug' }); yield* S.wait(0.5);
        yield* S.say('obelus', 'I have never been able to put anything in. | I can only take it out.'); yield* S.wait(0.6); O.pup.fx.sad = 0; O.f = 1; O.go(O.x + 170, 100); yield* S.wait(0.9); r.rest(4); r.pose('stand', 4); S.on('rumble', 1.3, { k: 1.4, dx: 30 });
        // and he goes on talking
        yield* S.say('rumble', 'DO YOU KNOW WHAT, THOUGH? HE WAS ON ##TIME.## SO THAT MEANS I WAS ONLY TEN SECONDS.', { pose: 'hips' }); O.to = null; O.f = -1; const J0 = () => r.pup.J, mark = ST.ent(m, { layer: 'front', k: 0, draw(ctx) { if (this.off) return; const J = J0(), x = J.neck.x, y = (J.neck.y + J.hip.y) / 2, k = U.ease.out(Math.min(1, this.t / 0.09)); line(ctx, [x + 210, y - 96, U.lerp(x + 210, x - 210, k), U.lerp(y - 96, y + 96, k)], 9, '#ffffff'); line(ctx, [x + 210, y - 96, U.lerp(x + 210, x - 210, k), U.lerp(y - 96, y + 96, k)], 5, RED); } }); r.rest();
        yield* S.say('rumble', 'AND THAT\'S NOT EVEN ##LATE!## THAT\'S JUST HOW FAR AWAY YOU ##ARE!## THAT\'S JUST WHAT IT ##DOES!##', { pose: 'wide' }); yield* S.wait(0.4); r.rest();
        yield* S.say('rumble', 'I WASN\'T LATE AT ##ALL,## I WAS— ', { hold: 0.3 }); yield* S.wait(0.5); r.pose('pointDown', 6); yield* S.wait(0.9);
        yield* S.say('rumble', '...OH.', { size: 34 }); yield* S.wait(0.7); r.rest();
        yield* S.say('rumble', 'NOW ##THAT\'S## THE LATEST I\'VE EVER—', { hold: 0.05, size: 34 }); mark.off = true; const mute = S.snd; S.snd = () => {}; try { yield* S.crossOut('rumble', { ang: -0.43, t: 0.1 }); } finally { S.snd = mute; } yield* S.wait(1.6);
        yield* S.act('obelus', 'He waits until it\'s quiet.'); yield* S.wait(0.4); ST.fx.rule(m, O.x, -60, O.x + 1300, -840, { w: 8, grow: 0.08, life: 0.9 }); S.out('obelus'); yield* S.wait(1.6); yield* S.fadeOut(1.2); yield* S.wait(1.2); S.snd('thunder', 1.3, 0.6); S.snd('boom', 1, 0.5); yield* S.wait(2.4);
        yield* S.struck(['rumble', 'sic'], 'You could hear it for miles. Ten seconds after.');
      } },
    ],
  });
  void once; void RAD;
})();
