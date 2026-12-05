/* Stick Legends — Keni champion ending: "Where the Sand Stopped" (a warm one; the writing carries it) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'keni'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, SK = SL.SandKit;
  const HALT = SL.P(0.05, -0.08, 1.62, 0.05, 0.5, 1.3, 0.2, -0.15, -0.25, -0.1);
  const KIDS = ['#d08a4a', '#5f8fe0', '#c45a7a'].map(function (c) { return C.civ({ rim: c, width: 4 }); });

  function plane(ctx, y, sky, ground) {
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 720);
    if (ground) { ctx.fillStyle = ground; ctx.fillRect(0, y, 1280, 720 - y); }
    ctx.fillStyle = INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  function at(ctx, y, fn) { ctx.save(); ctx.translate(0, y); fn(); ctx.restore(); }
  /** blowing sand streaks across the frame */
  function wind(ctx, t, a, n) {
    ctx.fillStyle = SK.SAND_D;
    for (let i = 0; i < (n || 30); i++) {
      const x = ((i * 157 + t * (500 + (i % 5) * 90)) % 1400) - 60, y = 80 + ((i * 89) % 560);
      ctx.globalAlpha = a * (0.3 + (i % 4) * 0.15);
      ctx.fillRect(x, y, 26 + (i % 3) * 18, 2);
    }
    ctx.globalAlpha = 1;
  }
  function sprout(ctx, x, y, g) {
    if (g <= 0) return;
    const h = 46 * g;
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 4, y - h * 0.5, x, y - h); ctx.stroke();
    ctx.fillStyle = '#6fae4f';
    const l = 13 * Math.min(1, g * 1.4);
    ctx.beginPath(); ctx.ellipse(x - l * 0.7, y - h * 0.8, l, l * 0.45, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + l * 0.7, y - h * 0.95, l, l * 0.45, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'KENI won, and went straight home: to a village at the edge of the desert, where the sand had already swallowed half the houses.',
      init(S) { S.f = new C.Actor(D, 1.2).at(120, 600, 1).snap(K.idle); },
      update(S, t, dt) {
        if (S.f.x < 470) S.f.walk(dt, 120);
        else S.f.pose(t < 5 ? SL.POSES.look : K.idle, 4);
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600, '#f3e8d2');
        wind(ctx, t, 0.6, 22);
        C.house(ctx, 720, 600, 120, 90, '#e0d2b8', INK);
        C.house(ctx, 920, 600, 140, 110, '#e0d2b8', INK);
        C.house(ctx, 1130, 600, 120, 90, '#e0d2b8', INK);
        at(ctx, 600, function () {
          SK.mound(ctx, 760, 1010, 80, 3);
          SK.mound(ctx, 980, 1290, 120, 7);
          SK.mound(ctx, 640, 780, 30, 5);
        });
        S.f.draw(ctx);
      },
    },
    {
      dur: 7,
      cap: 'Everyone told him you can\'t argue with a desert. He sat down in front of the dunes and argued anyway. On the seventh day, the sand stopped.',
      init(S) { S.f = new C.Actor(D, 1.3).at(330, 600, 1).snap(SL.POSES.sit); S.h = 1; },
      update(S, t, dt) {
        if (t < 2.6) S.f.breathe(SL.POSES.sit, t, 0.6);
        else S.f.pose(t < 3.4 ? K.stompA : HALT, 5);
        if (t > 3.4) {
          if (!S.b) { S.b = true; Au().play('sand', 1); SK.sandBurst(420, 590, 16, 360, 1); }
          S.h = U.damp(S.h, 0.25, 1.1, dt);
          if (Math.random() < dt * 20) SK.sandBurst(U.rand(620, 1240), 600 - 200 * S.h * Math.random(), 1, 140, 1);
        }
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600, '#f0e1c4');
        if (S.h > 0.4) wind(ctx, t, (S.h - 0.4) * 1.4, 40);
        at(ctx, 600, function () {
          SK.mound(ctx, 540, 1300, 260 * S.h, 2);
          SK.mound(ctx, 860, 1300, 340 * S.h, 9);
        });
        // seven tally marks for seven days
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        const n = Math.min(7, Math.floor(t * 2.2) + 1);
        for (let i = 0; i < n; i++) { const x = 90 + i * 16 + (i >= 5 ? 14 : 0); ctx.beginPath(); ctx.moveTo(x, 90); ctx.lineTo(x, 130); ctx.stroke(); }
        if (n >= 5) { ctx.beginPath(); ctx.moveTo(84, 124); ctx.lineTo(160, 96); ctx.stroke(); }
        S.f.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 6.5,
      cap: 'He spent the prize on seeds. Where he asked the sand to hold the water, it held. The first green the village had seen in eleven years.',
      init(S) { S.f = new C.Actor(D, 1.2).at(380, 600, 1).snap(SL.POSES.kneel); },
      update(S, t, dt) {
        S.f.pose(t < 2.4 ? SL.POSES.kneel : SL.POSES.stand, 3);
        if (t > 0.6 && !S.b) { S.b = true; Au().play('sand', 0.5); }
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600, '#eef0dc', '#e6d3a8');
        // damp dark sand holding water around each row
        for (let i = 0; i < 10; i++) {
          const x = 500 + i * 72, g = U.clamp((t - 0.8 - i * 0.22) / 1.6, 0, 1);
          ctx.fillStyle = SK.SAND_D; ctx.globalAlpha = 0.5 * Math.min(1, g * 3);
          ctx.beginPath(); ctx.ellipse(x, 606, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#8fc4e6';
          ctx.fillRect(x - 10, 605, 5, 2); ctx.fillRect(x + 6, 607, 4, 2);
          ctx.globalAlpha = 1;
          sprout(ctx, x, 600, g);
        }
        S.f.draw(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'Now the village children race him across the dunes every evening. He always lets them win. Mostly.',
      init(S) {
        S.k = KIDS.map(function (d, i) { return new C.Actor(d, 0.85).at(620 + i * 110, 600, 1).snap(SL.POSES.stand); });
        S.f = new C.Actor(D, 1.1).at(380, 600, 1).snap(K.idle);
        S.sx = 0;
      },
      update(S, t, dt) {
        S.sx += dt * 260;
        S.k.forEach(function (k, i) { k.run(dt, 230 + i * 6); k.x -= (230 + i * 6) * dt; k.x += Math.sin(t * 1.7 + i) * 12 * dt; k.update(dt); });
        const surf = t > 4.6;
        if (surf) {
          if (!S.b) { S.b = true; Au().play('sand', 0.7); }
          S.f.pose(K.land, 6);
          S.f.x = U.damp(S.f.x, 980, 1.6, dt);
          if (Math.random() < dt * 30) SK.sandBurst(S.f.x - 30, 596, 1, 180, -1);
        } else {
          S.f.run(dt, 220);
          S.f.x -= 220 * dt;
        }
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600, '#f4dcb6');
        ctx.fillStyle = '#f0a85a'; ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.arc(1000, 470, 90, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        at(ctx, 600, function () {
          for (let i = 0; i < 4; i++) {
            const x = ((i * 420 - S.sx * 0.5) % 1680 + 1680) % 1680 - 300;
            SK.mound(ctx, x, x + 420, 70 + (i % 2) * 40, i + 1, 0.55);
          }
          if (t > 4.6) SK.mound(ctx, S.f.x - 110, S.f.x + 50, 28, 4);
        });
        S.k.forEach(function (k) { k.draw(ctx); });
        S.f.draw(ctx);
        C.fx(ctx);
      },
    },
  ];

  D.ending = { id: 'keni', title: 'Where the Sand Stopped', def: D, music: 'ending', shots };
})();
