/* Stick Legends — BIRERT champion ending: "Default Material"
   (the model NULL built uses the Heart of Legends to render NULL, properly, so he can't be forgotten) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'birert'; });
  const NU = SL.Roster.find(function (d) { return d.id === 'null'; });
  if (!D || !NU || !SL.BirertKit) return;
  const K = D.K, INK = SL.INK, BK = SL.BirertKit;
  const HOLD = P(-0.1, -0.3, 2.7, 0.3, 2.5, 0.4, 0.25, -0.15, -0.25, -0.15);
  const TYPE = P(0.3, 0.2, 1.0, 1.4, 0.8, 1.5, 1.45, -1.3, 1.35, -1.1);
  const LOOK = P(-0.1, -0.25, 0.4, 0.6, -0.2, 0.6, 0.15, -0.1, -0.12, -0.05);

  /** a frame on the wall, with a picture of NULL in it (k: how much of it has rendered) */
  function frame(ctx, x, y, w, h, k, A) {
    ctx.fillStyle = '#6b5236'; ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
    ctx.fillStyle = '#efe9dc'; ctx.fillRect(x, y, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    A.draw(ctx);
    // unrendered buckets are dark
    const n = 16, cols = 4, bw = w / cols, bh = h / 4;
    for (let i = Math.floor(k * n); i < n; i++) { ctx.fillStyle = '#2c2d32'; ctx.fillRect(x + (i % cols) * bw, y + Math.floor(i / cols) * bh, bw + 1, bh + 1); }
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(x - 10, y - 10, w + 20, h + 20);
  }

  const shots = [
    {
      dur: 7,
      cap: 'BIRERT won the tournament. He accepted the trophy in a perfect T-pose, which nobody had asked for, and held it there until they turned the lights off.',
      init(S) { S.a = new C.Actor(D, 1.6).at(640, 580, 1).snap(K.idle); },
      update(S, t, dt) {
        if (t > 0.5 && !S.c) { S.c = true; Au().play('applause', 0.6); }
        S.a.pose(t < 2 ? K.idle : K.tpose, 6);
        if (t > 2 && !S.q) { S.q = true; Au().play('click', 1); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#2a2b31'], [1, '#4a4c55']]);
        Art.crowd(ctx, 9, -20, 1300, 480, 4, t, 0.7, ['#3a3c44', '#43454e', '#4c4f58', '#565962']);
        ctx.fillStyle = '#5c5f68'; ctx.fillRect(0, 580, 1280, 140); ctx.fillStyle = INK; ctx.fillRect(0, 578, 1280, 4);
        C.bloom(ctx, 640, 420, 300, '255,255,255', 0.25);
        S.a.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', t > 6 ? (t - 6) : 0);
      },
    },
    {
      dur: 9,
      cap: 'NULL made him. He didn\'t know how to draw a stickman, so he followed a tutorial: one week, forty-one crashes, and a cube he never managed to delete. He named him after the first thing he typed.',
      init(S) {
        S.n = new C.Actor(NU, 1.1).at(340, 560, 1).snap(TYPE);
        S.b = new C.Actor(D, 1.3).at(840, 560, -1).snap(K.tpose);
      },
      update(S, t, dt) {
        S.n.breathe(TYPE, t, 0.6); S.n.update(dt);
        S.b.p.fx.wire = t < 5 ? 1 : 0;
        S.b.update(dt);
        if (Math.floor(t * 3) !== S.k) { S.k = Math.floor(t * 3); if (t < 5) Au().play('click', 0.3); }
        if (t > 5 && !S.d) { S.d = true; Au().play('chime', 0.6); BK.polys(840, 420, 12, 200); }
      },
      draw(ctx, S, t) {
        BK.grid(ctx, t * 0.2, 1);
        BK.box3(ctx, 1080, 560, 90, 90, 45, 1);
        if (t < 5) BK.wireJ(ctx, S.b.p.J, 1, BK.WIRE);
        else S.b.draw(ctx);
        S.n.draw(ctx);
        // the name he typed
        ctx.save(); ctx.font = '700 22px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
        const name = 'birert'.slice(0, Math.max(0, Math.min(6, Math.floor((t - 6) * 4))));
        if (t > 6) ctx.fillText('name: ' + name + (Math.floor(t * 3) % 2 ? '_' : ''), 840, 300);
        ctx.restore();
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'With the Heart of Legends, BIRERT didn\'t ask for anything for himself. He rendered NULL: one picture, at full quality, so nobody could ever say again that he wasn\'t really there.',
      init(S) {
        S.b = new C.Actor(D, 1.35).at(330, 600, 1).snap(HOLD);
        S.n = new C.Actor(NU, 1.2).at(830, 560, -1).snap(LOOK);
        S.k = 0;
      },
      update(S, t, dt) {
        S.b.pose(t < 2.5 ? HOLD : K.extrude, 5); S.b.update(dt);
        S.n.breathe(LOOK, t, 0.5); S.n.update(dt);
        if (t > 2.8) { const k = U.clamp((t - 2.8) / 4, 0, 1); if (Math.floor(k * 16) !== Math.floor(S.k * 16)) Au().play('tick', 0.5); S.k = k; }
        if (t > 6.9 && !S.d) { S.d = true; Au().play('chime', 1); }
      },
      draw(ctx, S, t) {
        BK.grid(ctx, 0.3, 1);
        frame(ctx, 650, 150, 360, 440, S.k, S.n);
        ctx.save(); ctx.font = '700 15px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
        ctx.fillText(S.k >= 1 ? 'RENDER COMPLETE' : 'RENDERING... ' + Math.round(S.k * 100) + '%', 830, 630);
        ctx.restore();
        const J = S.b.p.J, hx = (J.hF.x + J.hB.x) / 2, hy = (J.hF.y + J.hB.y) / 2 - 24;
        if (t < 2.8) { C.bloom(ctx, hx, hy, 160, '255,166,61', 0.4); }
        S.b.draw(ctx);
        if (t < 2.8) C.heart(ctx, hx, hy, 22, t, '255,166,61', 1);
        C.fx(ctx);
      },
    },
    {
      dur: 10,
      cap: 'NULL hung it on the wall of the ninth slot, where everyone can see it. BIRERT stands beside it in a T-pose whenever anybody visits. Nobody has told him he doesn\'t have to.',
      init(S) {
        S.b = new C.Actor(D, 1.1).at(880, 600, -1).snap(K.tpose);
        S.n = new C.Actor(NU, 1.0).at(300, 600, 1).snap(LOOK);
        S.pic = new C.Actor(NU, 0.95).at(640, 470, 1).snap(LOOK);
      },
      update(S, t, dt) {
        S.b.pose(K.tpose, 6); S.b.update(dt);
        S.n.breathe(LOOK, t, 0.6); S.n.update(dt); S.pic.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#26262c'], [1, '#3a3b44']]);
        ctx.fillStyle = '#4a4c55'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        frame(ctx, 540, 200, 200, 280, 1, S.pic);
        C.bloom(ctx, 640, 340, 260, '255,255,255', 0.15);
        S.n.draw(ctx); S.b.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'birert', title: 'Default Material', def: D, music: 'ending', shots };
})();
