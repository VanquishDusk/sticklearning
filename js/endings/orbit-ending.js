/* Stick Legends — Orbit champion ending: "Where the Stars Went" (kept simple: the writing carries it) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'orbit'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, OK = SL.OrbitKit;

  function plane(ctx, y, night) {
    ctx.fillStyle = '#f7f5f0';
    ctx.fillRect(0, 0, 1280, 720);
    if (night) { ctx.fillStyle = 'rgba(28,27,31,' + night + ')'; ctx.fillRect(0, 0, 1280, 720); }
    ctx.fillStyle = INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  const STARS = [];
  for (let i = 0; i < 70; i++) STARS.push({ x: Math.random() * 1280, y: Math.random() * 480, r: 1 + Math.random() * 2.5, p: Math.random() * 6 });
  function stars(ctx, t, a) {
    for (const s of STARS) {
      ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(t * 2 + s.p));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const shots = [
    {
      dur: 6,
      cap: 'ORBIT won the tournament without ever quite touching the ground. They asked for no prize. Only the answer to one question: where did the stars go?',
      init(S) { S.f = new C.Actor(D, 1.8).at(640, 590, -1).snap(K.victory); },
      update(S, t, dt) { S.f.breathe(K.victory, t, 1); S.f.at(640, 590 + Math.sin(t * 2) * 6, -1); S.f.update(dt); },
      draw(ctx, S) { plane(ctx, 600); S.f.draw(ctx); C.fx(ctx); },
    },
    {
      dur: 7,
      cap: 'Nobody knew. The city lights had hidden them for so long that people had stopped looking up. So Orbit took the night into their own hands.',
      init(S) { S.f = new C.Actor(D, 1.6).at(640, 600, 1).snap(K.idle); },
      update(S, t, dt) {
        S.f.pose(t < 2.5 ? K.idle : K.castUp, 4);
        if (t > 2.5 && Math.random() < dt * 20) SL.Elements.gravity.mote(S.f.J.tip.x + U.rand(-30, 30), S.f.J.tip.y + U.rand(-30, 30), U.rand(-60, 60), -120);
        S.f.update(dt);
      },
      draw(ctx, S, t) { const n = U.clamp((t - 2.5) / 3, 0, 0.85); plane(ctx, 600, n); stars(ctx, t, n); S.f.draw(ctx); C.fx(ctx); },
    },
    {
      dur: 7,
      cap: 'One by one, every light in the city went out — gently, the way you close a door on someone sleeping. And everyone looked up.',
      init(S) { S.f = new C.Actor(D, 1.5).at(640, 600, 1).snap(K.castUp); },
      update(S, t, dt) { S.f.breathe(K.castUp, t, 1); S.f.update(dt); },
      draw(ctx, S, t) {
        plane(ctx, 600, 0.85);
        stars(ctx, t, 1);
        ctx.fillStyle = 'rgba(28,27,31,0.9)';
        for (let i = 0; i < 9; i++) { const h = 80 + ((i * 47) % 120), x = 40 + i * 140; ctx.fillRect(x, 598 - h, 90, h); ctx.fillStyle = i < 9 - t * 1.4 ? 'rgba(255,220,120,0.8)' : 'rgba(28,27,31,0.9)'; ctx.fillRect(x + 30, 598 - h + 20, 18, 14); ctx.fillStyle = 'rgba(28,27,31,0.9)'; }
        S.f.draw(ctx);
      },
    },
    {
      dur: 6,
      cap: 'The stars had been there all along. Orbit just helped the world remember how to look.',
      init(S) { S.f = new C.Actor(D, 1.9).at(640, 610, 1).snap(K.idle); },
      update(S, t, dt) { S.f.breathe(K.idle, t, 1); S.f.at(640, 610 - Math.min(40, t * 8), 1); S.f.update(dt); },
      draw(ctx, S, t) { plane(ctx, 620, 0.85); stars(ctx, t, 1); OK.drawOrb(ctx, 1040, 160, 26, t); S.f.draw(ctx); },
    },
  ];

  D.ending = { id: 'orbit', title: 'Where the Stars Went', def: D, music: 'ending', shots };
})();
