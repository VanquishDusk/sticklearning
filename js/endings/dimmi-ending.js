/* Stick Legends — Dimmi champion ending: "Everybody Goes Home" (kept simple: the writing carries it) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'dimmi'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, KIT = SL.DiceKit;

  const deal = P(0.25, 0.25, 1.2, 0.5, 1.0, 0.7, 0.1, -0.05, -0.1, -0.05);
  const PEOPLE = ['#5f8fe0', '#7ab55c', '#c9a23a', '#9a6ad0'].map(function (c) { return C.civ({ rim: c, width: 4.4 }); });

  function plane(ctx, y, dim) {
    ctx.fillStyle = dim ? '#2a2628' : '#f7f5f0';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = dim ? '#0e0d0f' : INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  function table(ctx, x, y, w) {
    ctx.fillStyle = INK; ctx.fillRect(x - w / 2 - 4, y - 4, w + 8, 22);
    ctx.fillStyle = '#2e7d4f'; ctx.fillRect(x - w / 2, y, w, 14);
    ctx.fillStyle = INK; ctx.fillRect(x - w / 2 + 20, y + 14, 10, 600 - y - 14); ctx.fillRect(x + w / 2 - 30, y + 14, 10, 600 - y - 14);
  }

  const shots = [
    {
      dur: 6,
      cap: 'DIMMI won the tournament on a coin flip. People swore he rigged it. He swore he didn\'t. By the end, even he wasn\'t sure.',
      init(S) { S.f = new C.Actor(D, 1.8).at(640, 600, 1).snap(K.idle); S.coin = 0; },
      update(S, t, dt) {
        S.f.pose(t < 1.2 ? K.toss : K.victory, 6);
        if (t > 1 && Math.random() < dt * 30) FX.add({ type: 'star', x: U.rand(100, 1180), y: -20, vy: U.rand(200, 420), size: 12, life: 2.4, color: '255,206,84', rot: Math.random() * 6 });
        if (t > 1.2 && !S.b) { S.b = true; Au().play('jackpot', 0.8); }
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600);
        S.f.draw(ctx);
        const ct = Math.min(t, 1.2), y = 330 - (ct * 700 - ct * ct * 520);
        KIT.drawCoin(ctx, 680, y, 18, t * 30);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'He spent the prize money on one thing: the smoky back room where he grew up dealing cards. The room where nobody ever left a winner.',
      init(S) { S.f = new C.Actor(D, 1.5).at(520, 600, 1).snap(deal); },
      update(S, t, dt) { S.f.breathe(deal, t, 1); S.f.update(dt); },
      draw(ctx, S, t) {
        plane(ctx, 600, true);
        ctx.fillStyle = 'rgba(255,220,150,0.12)';
        ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(420, 600); ctx.lineTo(860, 600); ctx.closePath(); ctx.fill();
        table(ctx, 700, 480, 300);
        for (let i = 0; i < 4; i++) KIT.drawCard(ctx, 620 + i * 44, 472, (i - 1.5) * 0.1, 1.2, null);
        S.f.draw(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'He kept the tables. He changed one rule: everybody goes home with something. The first night, the line went around the block.',
      init(S) {
        S.f = new C.Actor(D, 1.4).at(640, 600, 1).snap(K.snap);
        S.ppl = PEOPLE.map(function (d, i) { return new C.Actor(d, 1.2).at(-80 - i * 140, 600, 1).snap(SL.POSES.stand); });
      },
      update(S, t, dt) {
        S.f.breathe(K.snap, t, 1);
        S.ppl.forEach(function (p, i) {
          if (p.x < 520 - i * 10 || p.x > 700) p.walk(dt, 150); else { p.x += 150 * dt; p.walk(dt, 150); }
          if (Math.abs(p.x - 640) < 4 && !p.got) { p.got = true; Au().play('chip', 0.7); FX.add({ type: 'star', x: p.x, y: 430, vy: -80, size: 14, life: 0.6, color: '255,206,84', rot: 0 }); }
          p.update(dt);
        });
        S.f.update(dt);
      },
      draw(ctx, S) {
        plane(ctx, 600);
        S.ppl.forEach(function (p) { p.draw(ctx); if (p.got) KIT.drawChip(ctx, p.J.hF.x, p.J.hF.y, 8, '#d8323c', 0.5); });
        S.f.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 6,
      cap: 'He still flips the coin every morning. He just stopped looking at how it lands.',
      init(S) { S.f = new C.Actor(D, 2).at(640, 620, 1).snap(K.toss); },
      update(S, t, dt) { S.f.pose(t < 1 ? K.toss : K.idle, 4); S.f.update(dt); },
      draw(ctx, S, t) {
        plane(ctx, 620);
        S.f.draw(ctx);
        const y = 300 - t * 260;
        if (y > -40) KIT.drawCoin(ctx, 690, y, 20, t * 18);
      },
    },
  ];

  D.ending = { id: 'dimmi', title: 'Everybody Goes Home', def: D, music: 'ending', shots };
})();
