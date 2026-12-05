/* Stick Legends — Shin champion ending: "The Open Door" (kept simple: the writing carries it) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'shin'; });
  if (!D) return;
  const K = D.K, INK = SL.INK;
  const KIDS = ['#c9a23a', '#5f8fe0', '#7ab55c'].map(function (c) { return C.civ({ rim: c, width: 4.2 }); });

  function plane(ctx, y, sky) {
    ctx.fillStyle = sky || '#f7f5f0';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  /** a small dojo; broken = 0..1, door = open fraction */
  function dojo(ctx, x, y, broken, door) {
    ctx.fillStyle = '#d9d2c2'; ctx.fillRect(x - 150, y - 130, 300, 130);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(x - 150, y - 130, 300, 130);
    // the door
    ctx.fillStyle = INK; ctx.fillRect(x - 34, y - 96, 68, 96);
    ctx.fillStyle = '#f3e7c8'; ctx.fillRect(x - 30, y - 92, 60 * (door || 0), 92);
    // the roof, sagging and split when broken
    ctx.fillStyle = INK;
    ctx.save();
    ctx.translate(x, y - 130);
    ctx.beginPath(); ctx.moveTo(-190, 6); ctx.quadraticCurveTo(-90, -14, 0, -70 + broken * 40); ctx.lineTo(0, -58 + broken * 40); ctx.quadraticCurveTo(-90, -2, -180, 14); ctx.closePath(); ctx.fill();
    ctx.rotate(broken * 0.35);
    ctx.beginPath(); ctx.moveTo(190, 6); ctx.quadraticCurveTo(90, -14, 0, -70); ctx.lineTo(0, -58); ctx.quadraticCurveTo(90, -2, 180, 14); ctx.closePath(); ctx.fill();
    ctx.restore();
    if (broken > 0.5) {
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 60, y - 130); ctx.lineTo(x + 84, y - 70); ctx.lineTo(x + 70, y - 40); ctx.stroke();
    }
  }
  function mountains(ctx, y) {
    ctx.fillStyle = '#d6d1c6';
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(220, y - 260); ctx.lineTo(430, y); ctx.lineTo(700, y - 330); ctx.lineTo(1000, y); ctx.lineTo(1150, y - 200); ctx.lineTo(1280, y); ctx.closePath(); ctx.fill();
  }
  function enso(ctx, x, y, r, p) {
    ctx.strokeStyle = INK; ctx.lineCap = 'round';
    for (let i = 0; i < 40 * p; i++) {
      const a = -1.2 + (i / 40) * Math.PI * 1.85;
      ctx.lineWidth = 9 - (i / 40) * 6;
      ctx.beginPath(); ctx.arc(x, y, r, a, a + 0.09); ctx.stroke();
    }
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'SHIN bowed to the crowd, set the prize down on the stage, and walked out. He had come to test his hands, not to keep anything.',
      init(S) { S.f = new C.Actor(D, 1.7).at(640, 600, 1).snap(K.idle); },
      update(S, t, dt) {
        if (t < 1.4) S.f.pose(K.idle, 6);
        else if (t < 3) S.f.pose(K.bow, 5);
        else S.f.walk(dt, 120);
        if (t > 1.4 && !S.b) { S.b = true; Au().play('bell', 0.6); }
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600);
        ctx.fillStyle = INK; ctx.fillRect(560, 560, 40, 40);
        C.heart(ctx, 580, 528, 18, t, '120,116,108', 1);
        S.f.draw(ctx);
      },
    },
    {
      dur: 6.5,
      cap: 'He climbed back to the mountain dojo where he had trained as a boy. The roof had fallen in. His master\'s sandals were still by the step.',
      init(S) { S.f = new C.Actor(D, 1.1).at(160, 600, 1).snap(K.idle); },
      update(S, t, dt) { if (S.f.x < 560) S.f.walk(dt, 110); else S.f.pose(K.bow, 3); S.f.update(dt); },
      draw(ctx, S) {
        plane(ctx, 600, '#eeebe3');
        mountains(ctx, 600);
        dojo(ctx, 760, 600, 1, 0);
        ctx.fillStyle = INK; ctx.fillRect(700, 592, 14, 6); ctx.fillRect(718, 592, 14, 6);
        S.f.draw(ctx);
      },
    },
    {
      dur: 6.5,
      cap: 'He spent a year rebuilding it, board by board, by hand. When it was finished, he did one thing his master never did. He left the door open.',
      init(S) { S.f = new C.Actor(D, 1.1).at(560, 600, 1).snap(K.stance); S.door = 0; },
      update(S, t, dt) {
        S.f.breathe(t < 3 ? K.stance : K.victory, t, 1);
        if (t > 3) S.door = U.damp(S.door, 1, 2, dt);
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600, '#f3efe6');
        mountains(ctx, 600);
        dojo(ctx, 760, 600, 0, S.door);
        if (S.door > 0.1) { ctx.fillStyle = 'rgba(255,236,190,' + 0.3 * S.door + ')'; ctx.beginPath(); ctx.moveTo(730, 600); ctx.lineTo(790, 600); ctx.lineTo(900, 680); ctx.lineTo(620, 680); ctx.closePath(); ctx.fill(); }
        S.f.draw(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'Students came. Most of them wanted to learn how to hit harder. He taught them how to stand still first.',
      init(S) {
        S.f = new C.Actor(D, 1.4).at(880, 600, -1).snap(K.stance);
        S.k = KIDS.map(function (d, i) { return new C.Actor(d, 0.95).at(360 + i * 140, 600, 1).snap(SL.POSES.stand); });
        S.e = 0;
      },
      update(S, t, dt) {
        S.f.breathe(K.stance, t, 0.5); S.f.update(dt);
        S.k.forEach(function (k, i) { k.breathe(t > 1 + i * 0.5 ? K.stance : SL.POSES.stand, t + i, 1.6); k.update(dt); });
        if (t > 4) S.e = U.damp(S.e, 1, 1.4, dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600);
        if (S.e > 0.01) enso(ctx, 640, 300, 190, S.e);
        S.k.forEach(function (k) { k.draw(ctx); });
        S.f.draw(ctx);
        if (!S.pf) S.pf = C.makeFall(40, { color: '#c9c2b4', petal: true, speed: 40, alpha: 0.8 });
        if (t > 4.6) C.fall(ctx, S.pf, 0, t);
      },
    },
  ];

  D.ending = { id: 'shin', title: 'The Open Door', def: D, music: 'ending', shots };
})();
