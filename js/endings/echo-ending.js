/* Stick Legends — Echo champion ending: "The World Sings Back" (kept simple: the writing carries it) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'echo'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, KIT = SL.EchoKit;

  const listen = P(0.05, 0.35, 2.35, 2.05, 2.05, 2.25, 0.1, -0.05, -0.1, -0.05);
  const sing = P(-0.1, -0.35, 2.4, 0.4, -0.6, 0.8, 0.15, -0.1, -0.2, -0.1);
  const PEOPLE = ['#e07a5f', '#5f8fe0', '#7ab55c', '#c9a23a', '#9a6ad0'].map(function (c) { return C.civ({ rim: c, width: 4.4 }); });

  /** the plain paper world with its single black ground line */
  function plane(ctx, y) {
    ctx.fillStyle = '#f7f5f0';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  /** noise: jagged lines (or, as calm -> 1, smooth sine waves) across the sky */
  function noise(ctx, t, calm) {
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    for (let i = 0; i < 5; i++) {
      const y0 = 150 + i * 55;
      ctx.strokeStyle = i % 2 ? 'rgba(255,95,176,0.5)' : 'rgba(28,27,31,0.35)';
      ctx.beginPath();
      for (let x = 0; x <= 1280; x += 16) {
        const jag = Math.sin(x * 0.37 + t * 40 + i * 3) * Math.sin(x * 0.11 + i) * 26;
        const smooth = Math.sin(x * 0.012 + t * 2 + i) * 16;
        const y = y0 + U.lerp(jag, smooth, calm);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  const shots = [
    {
      dur: 6,
      cap: 'ECHO won the tournament with a scream they heard three cities away. Then she bowed, and the crowd went quiet to hear what she would say.',
      init(S) { S.f = new C.Actor(D, 1.8).at(640, 600, -1).snap(K.idle); },
      update(S, t, dt) {
        S.f.pose(t < 2 ? K.victory : t < 3.5 ? K.bob1 : K.idle, 5);
        if (t > 2 && !S.b) { S.b = true; FX.soundBurst(640, 420, 14, KIT.PINK, 1.4); Au().play('beat'); }
        if (Math.random() < dt * 3) KIT.notes(640, 380, 1, 120);
        S.f.update(dt);
      },
      draw(ctx, S) { plane(ctx, 600); S.f.draw(ctx); C.fx(ctx); },
    },
    {
      dur: 7,
      cap: 'She said nothing. She had never told anyone that she hears everything — every heartbeat, every footstep, all at once. The headphones were the only quiet she had ever known.',
      init(S) { S.f = new C.Actor(D, 1.6).at(640, 600, 1).snap(listen); },
      update(S, t, dt) { S.f.breathe(listen, t, 1); S.f.update(dt); },
      draw(ctx, S, t) { plane(ctx, 600); noise(ctx, t, 0); S.f.draw(ctx); },
    },
    {
      dur: 7.5,
      cap: 'With the prize she asked for one thing: a song in the park, for whoever wanted to come. She took the headphones off, and sang into all that noise.',
      init(S) {
        S.f = new C.Actor(D, 1.6).at(640, 600, 1).snap(listen);
        S.ppl = PEOPLE.map(function (d, i) { return new C.Actor(d, 1.2).at(i < 3 ? 180 + i * 110 : 880 + (i - 3) * 130, 600, i < 3 ? 1 : -1).snap(K.idle); });
      },
      update(S, t, dt) {
        S.f.pose(t < 2.5 ? listen : sing, 4);
        S.ppl.forEach(function (p, i) { p.breathe(t > 3 ? K.bob2 : SL.POSES.stand, t + i, t > 3 ? 2 : 1); p.update(dt); });
        if (t > 2.5 && Math.random() < dt * 6) KIT.notes(S.f.J.head.x + 20, S.f.J.head.y, 1, 160);
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600);
        noise(ctx, t, U.clamp((t - 2.5) / 3, 0, 1));
        S.ppl.forEach(function (p) { p.draw(ctx); });
        S.f.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 6,
      cap: 'For the first time in her life, the world was not too loud. It was singing back.',
      init(S) { S.f = new C.Actor(D, 2).at(640, 620, 1).snap(sing); },
      update(S, t, dt) {
        S.f.breathe(sing, t, 1.5);
        if (Math.random() < dt * 10) KIT.notes(U.rand(100, 1180), 640, 1, 220);
        S.f.update(dt);
      },
      draw(ctx, S, t) { plane(ctx, 620); noise(ctx, t, 1); S.f.draw(ctx); C.fx(ctx); },
    },
  ];

  D.ending = { id: 'echo', title: 'The World Sings Back', def: D, music: 'ending', shots };
})();
