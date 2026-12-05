/* Stick Legends — Marrow champion ending: "The Ossuary" (an evil one: the writing carries it) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'marrow'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, BK = SL.BoneKit, TAU = Math.PI * 2;

  // the risen: bone-white stickmen with hollow eyes
  const SKEL = C.civ({
    color: '#e6dfc8', colorBack: '#b9b29a', width: 4.4,
    decor: {
      hair(ctx, pup, J, alpha) {
        const s = J.s, f = J.facing;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(J.head.x + f * 3 * s, J.head.y - 1 * s, 2.4 * s, 3.2 * s, 0, 0, TAU);
        ctx.ellipse(J.head.x + f * 9 * s, J.head.y - 1 * s, 2.0 * s, 3.0 * s, 0, 0, TAU);
        ctx.fill();
      },
    },
  });
  const refuse = P(0.1, 0.05, 1.9, 0.4, -0.2, 1.2, 0.1, -0.05, -0.1, -0.05);

  function plane(ctx, y, sky, floor) {
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = floor || INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  /** a burning skyline far behind */
  function city(ctx, y, t) {
    const xs = [70, 210, 330, 470, 610, 760, 880, 1010, 1150];
    xs.forEach(function (x, i) {
      const h = 80 + ((i * 53) % 70);
      ctx.fillStyle = '#2a1214';
      ctx.fillRect(x - 44, y - h, 88, h);
      ctx.fillStyle = 'rgba(255,120,60,' + (0.35 + 0.25 * Math.sin(t * 7 + i * 2)) + ')';
      ctx.fillRect(x - 22, y - h * 0.7, 12, 14);
      ctx.fillRect(x + 10, y - h * 0.45, 12, 14);
    });
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'MARROW won the tournament. When they brought him the prize, he didn\'t touch it. He asked for something else instead: the bodies of everyone he had beaten.',
      init(S) { S.f = new C.Actor(D, 1.8).at(760, 600, -1).snap(K.idle); },
      update(S, t, dt) {
        S.f.pose(t > 2.4 && t < 4.6 ? refuse : K.idle, 5);
        if (t > 2.4) S.f.f = 1;
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600, '#ece8df');
        C.heart(ctx, 470, 380, 26, t, '200,196,160', t < 2.4 ? 1 : Math.max(0.25, 1 - (t - 2.4) * 0.5));
        S.f.draw(ctx);
      },
    },
    {
      dur: 7,
      cap: 'Nobody understood why. Not until the night the first one stood back up.',
      init(S) {
        S.k = new C.Actor(SKEL, 1.4).at(640, 640, 1).snap(SL.POSES.down);
        S.m = new C.Actor(D, 1.1).at(1000, 600, -1).snap(K.raise);
        S.rise = 0;
      },
      update(S, t, dt) {
        S.m.breathe(K.raise, t, 1); S.m.update(dt);
        if (t > 1.6) {
          if (!S.b) { S.b = true; Au().play('crunch', 1); FX.dust(640, 600, 10); }
          S.rise = U.damp(S.rise, 1, 1.4, dt);
          S.k.y = 640 - 40 * S.rise;
          S.k.pose(t < 3.2 ? SL.POSES.getup : t < 4.6 ? SL.POSES.kneel : SL.POSES.stand, 3);
        }
        S.k.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600, '#1d1c22', '#0b0a0d');
        // a field of graves
        ctx.fillStyle = '#2e2c33';
        for (let i = 0; i < 9; i++) { const x = 90 + i * 140; ctx.fillRect(x - 14, 556, 28, 44); ctx.beginPath(); ctx.arc(x, 556, 14, Math.PI, 0); ctx.fill(); }
        S.m.draw(ctx, { alpha: 0.55 });
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, 1280, 600); ctx.clip();
        S.k.draw(ctx);
        ctx.restore();
        if (t > 5) {
          // the eyes catch the light
          const J = S.k.J, a = Math.min(1, (t - 5) * 2);
          ctx.fillStyle = 'rgba(200,220,150,' + a + ')';
          ctx.beginPath(); ctx.arc(J.head.x + 4 * J.s, J.head.y - 1 * J.s, 2.2, 0, TAU); ctx.arc(J.head.x + 13 * J.s, J.head.y - 1 * J.s, 2, 0, TAU); ctx.fill();
        }
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'Then the second. Then the hundredth. The cities didn\'t fight for long. Nobody can fight an army that gets bigger every time it wins.',
      init(S) {
        S.m = new C.Actor(D, 1.3).at(340, 600, 1).snap(K.idle);
        S.army = [];
        for (let i = 0; i < 14; i++) {
          const a = new C.Actor(SKEL, U.rand(0.85, 1.15)).at(260 - i * 70 - U.rand(0, 40), 600, 1).snap(SL.POSES.stand);
          a.ph = Math.random() * 6; S.army.push(a);
        }
      },
      update(S, t, dt) {
        S.army.forEach(function (a) { a.walk(dt, 120); a.update(dt); });
        S.m.walk(dt, 110); S.m.update(dt);
        if (Math.random() < dt * 8) FX.add({ type: 'glow', x: U.rand(0, 1280), y: U.rand(420, 560), vx: U.rand(-20, 20), vy: U.rand(-90, -40), size: 4, life: 1.6, color: '255,140,70' });
      },
      draw(ctx, S, t) {
        plane(ctx, 600, '#4a1e1c', '#120809');
        city(ctx, 600, t);
        C.fx(ctx);
        S.army.forEach(function (a) { a.draw(ctx); });
        S.m.draw(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'He sits now on a throne built from champions. Every year he holds a new tournament. Every year, the winner joins the throne.',
      init(S) { S.m = new C.Actor(D, 1.4).at(640, 470, 1).snap(K.throne); },
      update(S, t, dt) { S.m.breathe(K.throne, t, 0.6); S.m.update(dt); },
      draw(ctx, S, t) {
        plane(ctx, 620, '#17161b', '#060507');
        ctx.save();
        ctx.translate(0, 620);
        for (let i = -6; i <= 6; i++) BK.drawSpike(ctx, 640 + i * 30, 230 * (1 - Math.abs(i) * 0.1) + (i === 0 ? 70 : 0), 30, i * 0.035);
        for (let i = -4; i <= 4; i++) BK.drawSkull(ctx, 640 + i * 34, -86 - Math.abs(i) * 6, 15, i * 0.1);
        for (let i = -3; i <= 3; i++) BK.drawSkull(ctx, 640 + i * 38 + 19, -40, 16, -i * 0.08);
        ctx.restore();
        S.m.draw(ctx);
        // one empty space left at the top of the pile, waiting
        const a = 0.4 + 0.3 * Math.sin(t * 2);
        ctx.strokeStyle = 'rgba(236,230,210,' + a + ')'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
        ctx.beginPath(); ctx.arc(640, 300, 17, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      },
    },
  ];

  D.ending = { id: 'marrow', title: 'The Ossuary', def: D, music: 'ending', shots };
})();
