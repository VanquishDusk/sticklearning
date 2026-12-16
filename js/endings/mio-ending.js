/* Stick Legends — MIO champion ending: "One Second Later"
   (the kid from the road goes looking for the man who stopped the world for her) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'mio'; });
  const JU = SL.Roster.find(function (d) { return d.id === 'juko'; });
  if (!D || !JU || !SL.MioKit || !SL.StandKit) return;
  const K = D.K, JK = JU.K, INK = SL.INK, MK = SL.MioKit, SK = SL.StandKit;
  const SC = MK.SIZE;
  const OFFER = P(0.15, 0.15, 1.5, 0.4, 1.3, 0.5, 0.25, -0.2, -0.25, -0.1);
  const SIT = P(0.1, 0.1, 0.7, 0.9, 0.5, 1.0, 1.5, -1.45, 1.4, -1.35);
  const SITUP = P(-0.05, -0.2, 0.9, 0.9, 0.5, 1.0, 1.5, -1.45, 1.4, -1.35);
  const KICKA = P(-0.2, 0, 0.9, 0.9, -0.7, 0.7, -0.5, -1.1, 0.2, -0.3);
  const KICKB = P(-0.25, 0.05, 1.2, 0.6, -0.9, 0.6, 1.4, -0.1, -0.15, -0.2);

  /** LATER (or SOVEREIGN) drawn from an actor's joints */
  function spirit(ctx, A, big, a) {
    const J = A.p.J;
    if (big) { SL.drawSil(ctx, J, 'rgb(' + SK.SPIRIT + ')', 16, 0.2 * a); A.draw(ctx, { alpha: 0.85 * a }); return; }
    SL.drawSil(ctx, J, MK.SPIRIT_HEX, 10, 0.2 * a);
    SL.drawSil(ctx, J, MK.SPIRIT_HEX, 5, 0.75 * a);
    SL.drawSil(ctx, J, '#ffffff', 2, 0.6 * a);
  }
  function park(ctx, t, dusk) {
    Art.sky(ctx, [[0, dusk ? '#f0a67c' : '#bfe0f2'], [1, dusk ? '#ffd9a8' : '#eef6f2']]);
    // trees
    for (let i = 0; i < 6; i++) {
      const x = 80 + i * 230 + (i % 2) * 40, y = 560;
      ctx.fillStyle = '#6b4f37'; ctx.fillRect(x - 8, y - 140, 16, 140);
      ctx.fillStyle = dusk ? '#6f8a55' : '#86b36a'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y - 170, 70, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = dusk ? '#8fae6a' : '#a7cf80'; ctx.fillRect(0, 560, 1280, 160);
    ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
    void t;
  }
  function bench(ctx, x, y) {
    ctx.fillStyle = '#8a6a44'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillRect(x - 110, y - 52, 220, 12); ctx.strokeRect(x - 110, y - 52, 220, 12);
    ctx.fillRect(x - 110, y - 92, 220, 10); ctx.strokeRect(x - 110, y - 92, 220, 10);
    ctx.fillStyle = INK; ctx.fillRect(x - 100, y - 40, 8, 40); ctx.fillRect(x + 92, y - 40, 8, 40);
  }

  const shots = [
    {
      dur: 7,
      cap: 'MIO won the tournament. She was the smallest fighter there by a mile. When they handed her the Heart of Legends, she asked if it bounced.',
      init(S) {
        S.a = new C.Actor(D, 1.6 * SC).at(600, 580, 1).snap(K.hold);
        S.l = new C.Actor(D, 1.6 * SC).at(760, 580, -1).snap(K.idle);
      },
      update(S, t, dt) {
        if (t > 0.4 && !S.c) { S.c = true; Au().play('applause', 0.7); }
        S.a.p.fx.noBall = 1;
        S.a.pose(t < 2.5 ? OFFER : Math.floor(t * 3) % 2 ? K.victory : K.hold, 8); S.a.update(dt);
        S.l.pose(t < 3.5 ? K.idle : Math.floor((t - 1) * 3) % 2 ? K.victory : K.hold, 8); S.l.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#2b3350'], [1, '#56617f']]);
        Art.crowd(ctx, 21, -20, 1300, 480, 4, t, 1, ['#3a4260', '#46507a', '#525d86', '#5e6994']);
        ctx.fillStyle = '#6b7390'; ctx.fillRect(0, 580, 1280, 140); ctx.fillStyle = INK; ctx.fillRect(0, 578, 1280, 4);
        C.bloom(ctx, 640, 420, 300, '255,220,180', 0.3);
        spirit(ctx, S.l, false, Math.min(1, t));
        S.a.draw(ctx);
        const J = S.a.p.J;
        C.heart(ctx, (J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) - 18, 16, t, '232,115,90', 1);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', t > 6 ? (t - 6) : 0);
      },
    },
    {
      dur: 8,
      cap: 'She knew exactly what she wanted it for. She went looking for the tall quiet man who had lifted her onto the curb, and found him on a bench in the park.',
      init(S) {
        S.j = new C.Actor(JU, 1.3).at(860, 560, -1).snap(SIT);
        S.a = new C.Actor(D, 1.3 * SC).at(-60, 560, 1).snap(K.idle);
        S.l = new C.Actor(D, 1.3 * SC).at(-160, 560, 1).snap(K.idle);
        S.lx = [];
      },
      update(S, t, dt) {
        S.j.breathe(t > 5.5 ? SITUP : SIT, t, 0.5); S.j.update(dt);
        // she walks in; LATER walks exactly where she walked, a second behind
        S.lx.push({ t, x: S.a.x, J: null });
        if (S.a.x < 600) S.a.walk(dt, 150); else S.a.pose(K.idle, 8);
        S.a.p.fx.noBall = 0;
        S.a.update(dt);
        while (S.lx.length > 1 && S.lx[1].t <= t - 1) S.lx.shift();
        const back = S.lx[0];
        if (back.x < 600 && t > 1) { S.l.x = back.x; S.l.walk(dt, 150); S.l.x = back.x; } else S.l.pose(K.idle, 8);
        S.l.update(dt);
      },
      draw(ctx, S, t) {
        park(ctx, t, false);
        bench(ctx, 860, 560);
        S.j.draw(ctx);
        spirit(ctx, S.l, false, 1);
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'She held out the Heart. "You can have them back," she said. "All the seconds you spent by yourself." Juko didn\'t say anything for a long time.',
      init(S) {
        S.j = new C.Actor(JU, 1.5).at(820, 580, -1).snap(SITUP);
        S.a = new C.Actor(D, 1.5 * SC).at(560, 580, 1).snap(OFFER);
        S.s = new C.Actor(SK.STAND_DEF, 1.5).at(900, 470, -1, false).snap(SK.S.float);
      },
      update(S, t, dt) {
        S.j.breathe(SITUP, t, 0.4); S.j.update(dt);
        S.a.p.fx.noBall = 1;
        S.a.breathe(OFFER, t, 0.5); S.a.update(dt);
        S.s.breathe(SK.S.float, t, 0.6); S.s.update(dt);
        if (t > 1 && !S.c) { S.c = true; Au().play('chime', 0.6); }
      },
      draw(ctx, S, t) {
        park(ctx, t, true);
        bench(ctx, 820, 580);
        spirit(ctx, S.s, true, U.clamp((t - 3.5) / 1.5, 0, 0.7));
        S.j.draw(ctx);
        S.a.draw(ctx);
        const J = S.a.p.J;
        C.heart(ctx, (J.hF.x + J.hB.x) / 2 + 8, Math.min(J.hF.y, J.hB.y) - 14, 16, t, '232,115,90', 1);
        C.fx(ctx);
      },
    },
    {
      dur: 11,
      cap: 'He took her ball instead. They played in the park until it got dark. And one second later, so did the two of light behind them.',
      init(S) {
        S.j = new C.Actor(JU, 1.2).at(880, 600, -1).snap(JK.idle);
        S.a = new C.Actor(D, 1.2 * SC).at(400, 600, 1).snap(K.idle);
        S.l = new C.Actor(D, 1.2 * SC).at(240, 600, 1).snap(K.idle);
        S.s = new C.Actor(SK.STAND_DEF, 1.2).at(1040, 600, -1).snap(JK.idle);
      },
      update(S, t, dt) {
        // they pass it back and forth: every 1.6s one of them kicks
        const per = 1.6, poseAt = (tt, mine) => {
          if (tt < 0) return mine ? K.idle : JK.idle;
          const u = (tt % (per * 2)) / (per * 2), kicker = u < 0.5;
          const k = (u % 0.5) * 2;
          if (mine === kicker) return k < 0.12 ? KICKB : k > 0.85 ? KICKA : (mine ? K.idle : JK.idle);
          return mine ? K.idle : JK.idle;
        };
        S.a.pose(poseAt(t, true), 24); S.a.p.fx.noBall = 1; S.a.update(dt);
        S.j.pose(poseAt(t, false), 24); S.j.update(dt);
        S.l.pose(poseAt(t - 1, true), 24); S.l.update(dt);
        S.s.pose(poseAt(t - 1, false), 24); S.s.update(dt);
        const ball = (tt) => {
          const u = (tt % (per * 2)) / (per * 2), k = (u % 0.5) * 2, from = u < 0.5 ? 430 : 850, to = u < 0.5 ? 850 : 430;
          return { x: U.lerp(from, to, k), y: 588 - Math.sin(k * Math.PI) * 170 };
        };
        S.b = ball(t); S.b2 = t > 1 ? ball(t - 1) : null;
        if (Math.floor(t / per) !== S.k) { S.k = Math.floor(t / per); Au().play('boing', 0.5); }
      },
      draw(ctx, S, t) {
        park(ctx, t, true);
        C.wash(ctx, '20,24,60', U.clamp((t - 3) / 6, 0, 0.55));
        // the two of light, a second behind, a little further back and bigger
        ctx.save(); ctx.translate(640, 600); ctx.scale(1.25, 1.25); ctx.translate(-640, -600 - 20);
        spirit(ctx, S.l, false, 0.9); spirit(ctx, S.s, true, 0.7);
        if (S.b2) { ctx.globalAlpha = 0.6; MK.drawBall(ctx, S.b2.x, S.b2.y - 10, 13, t * 10); ctx.globalAlpha = 1; }
        ctx.restore();
        S.j.draw(ctx); S.a.draw(ctx);
        MK.drawBall(ctx, S.b.x, S.b.y, 11, t * 10);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 9.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'mio', title: 'One Second Later', def: D, music: 'ending', shots };
})();
