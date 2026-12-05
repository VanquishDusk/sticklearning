/* Stick Legends — Sikle champion ending: "No Shadow Follows" (kept simple: the writing carries it) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'sikle'; });
  if (!D) return;
  const K = D.K, INK = SL.INK;

  const kneel = P(0.4, 0.4, 1.2, 0.6, 0.3, 0.4, 1.4, -1.5, 0.05, -1.65);
  const ORDER = C.civ({ color: '#2b2930', colorBack: '#3a3840', width: 4.8 });

  function plane(ctx, y, sky) {
    ctx.fillStyle = sky || '#f7f5f0';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  /** draw an actor with a red afterimage trailing behind it */
  function withGhost(ctx, a, dx, alpha) {
    if (alpha > 0.01) {
      ctx.save();
      ctx.translate(dx, 0);
      SL.drawSil(ctx, a.J, 'rgb(224,40,61)', 4, alpha, false);
      ctx.restore();
    }
    a.draw(ctx);
  }

  const shots = [
    {
      dur: 6,
      cap: 'SIKLE did not celebrate. He flipped a knife once, caught it, and was gone before the crowd could cheer.',
      init(S) { S.f = new C.Actor(D, 1.8).at(640, 600, -1).snap(K.idle); },
      update(S, t, dt) {
        S.f.pose(K.victory, 5);
        if (t > 1.5 && !S.k) { S.k = true; FX.add({ type: 'knife', x: S.f.J.hF.x, y: S.f.J.hF.y, vy: -600, ay: 1500, vr: 22, life: 0.8, size: 18, add: false }); Au().play('knife'); }
        if (t > 3.5) S.f.alpha = Math.max(0, S.f.alpha - dt * 4);
        if (t > 3.5 && !S.g) { S.g = true; FX.cutBurst(640, 480, 10, 1); Au().play('teleport'); }
        S.f.update(dt);
      },
      draw(ctx, S, t) { plane(ctx, 600); withGhost(ctx, S.f, 30, t > 3.5 ? 0.6 * S.f.alpha + 0.3 * Math.max(0, 1 - (t - 3.5)) : 0.3); C.fx(ctx); },
    },
    {
      dur: 7,
      cap: 'The Order that raised him was waiting. "The prize belongs to us," they said. "So do you. You were made to be a blade that is never seen."',
      init(S) {
        S.f = new C.Actor(D, 1.6).at(300, 600, 1).snap(K.idle);
        S.o = [0, 1, 2].map(function (i) { return new C.Actor(ORDER, 1.6).at(820 + i * 130, 600, -1).snap(SL.POSES.stand); });
      },
      update(S, t, dt) {
        S.f.breathe(K.idle, t, 1);
        S.o.forEach(function (o, i) { o.breathe(SL.POSES.stand, t + i, 0.5); o.update(dt); });
        S.f.update(dt);
      },
      draw(ctx, S) { plane(ctx, 600, '#e9e3da'); S.o.forEach(function (o) { o.draw(ctx); }); withGhost(ctx, S.f, -24, 0.35); },
    },
    {
      dur: 6.5,
      cap: 'He answered with a single cut — not at them, but through the chain of the Order\'s seal. Then he set the prize at their feet and walked out the front door, where everyone could see him.',
      init(S) {
        S.f = new C.Actor(D, 1.6).at(300, 600, 1).snap(K.idle);
        S.o = [0, 1, 2].map(function (i) { return new C.Actor(ORDER, 1.6).at(820 + i * 130, 600, -1).snap(SL.POSES.stand); });
      },
      update(S, t, dt) {
        if (t > 1 && !S.cut) {
          S.cut = true;
          S.f.x = 1240;
          FX.slash(900, 420, { r: 500, a0: -0.4, a1: 0.4, dir: 1, color: '224,40,61', w: 30, life: 0.5 });
          FX.cutBurst(950, 400, 16, 1.4);
          Au().play('slash');
          Au().play('slice', 1.4);
        }
        S.f.pose(S.cut ? K.turned : K.idle, 8);
        S.o.forEach(function (o, i) { o.pose(S.cut ? SL.POSES.look : SL.POSES.stand, 6); o.update(dt); });
        S.f.update(dt);
      },
      draw(ctx, S, t) { plane(ctx, 600, '#e9e3da'); S.o.forEach(function (o) { o.draw(ctx); }); withGhost(ctx, S.f, -24, 0.35); C.fx(ctx); },
    },
    {
      dur: 7,
      cap: 'At dawn he left his last knife standing in a hill and kept walking. For the first time in his life, no red shadow followed him.',
      init(S) { S.f = new C.Actor(D, 1.4).at(520, 600, 1).snap(kneel); },
      update(S, t, dt) {
        if (t < 2) S.f.pose(kneel, 5);
        else S.f.walk(dt, 70);
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600, '#fbeee4');
        ctx.save();
        ctx.translate(560, 596);
        ctx.rotate(-Math.PI / 2 + 0.15);
        SL.drawKnife(ctx, 26);
        ctx.restore();
        withGhost(ctx, S.f, -30, Math.max(0, 0.4 - t * 0.08));
      },
    },
  ];

  D.ending = { id: 'sikle', title: 'No Shadow Follows', def: D, music: 'ending', shots };
})();
