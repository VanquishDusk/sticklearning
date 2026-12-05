/* Stick Legends — Rucket champion ending: "Gerald Retires" (kept simple: the writing carries it) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'rucket'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, GK = SL.GunKit;
  const KID = C.civ({ rim: '#e07a5f', width: 4.2 });

  function plane(ctx, y) {
    ctx.fillStyle = '#f7f5f0';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  /** a heap of guns on the floor */
  function pile(ctx, x, y, n) {
    const types = ['pistol', 'shotgun', 'minigun', 'rocket', 'rail', 'grenade', 'bouncer', 'confetti'];
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.translate(x + ((i * 53) % 220) - 110, y - 10 - Math.floor(i / 4) * 16);
      ctx.rotate(((i * 1.7) % 1) - 0.5);
      GK.gunShape(ctx, types[i % types.length], 1.4, 0, false);
      ctx.restore();
    }
  }

  const shots = [
    {
      dur: 6,
      cap: 'RUCKET won the tournament, and celebrated the only way he knew: by firing every gun he owned into the air at once.',
      init(S) { S.f = new C.Actor(D, 1.8).at(640, 600, 1).snap(K.idle); S.y = 0; S.v = 0; },
      update(S, t, dt) {
        // boing, boing, boing
        S.v += 2600 * dt; S.y += S.v * dt;
        if (S.y > 0) { S.y = 0; S.v = -900; Au().play('boing', 0.5); }
        S.f.at(640, 600 + S.y, 1);
        S.f.pose(S.y < -60 ? K.victory : K.cross, 8);
        if (Math.random() < dt * 8) { const J = S.f.J; GK.flash(J.hF.x, J.hF.y - 20, -Math.PI / 2, false); GK.casing(J.hF.x, J.hF.y); Au().play('gun', 0.4); }
        S.f.update(dt);
      },
      draw(ctx, S) { plane(ctx, 600); S.f.draw(ctx); C.fx(ctx); },
    },
    {
      dur: 7,
      cap: 'Then he sat down. Nobody had ever seen him sit down. "I think," he said, "Gerald is tired."',
      init(S) { S.f = new C.Actor(D, 1.7).at(560, 600, 1).snap(P(0.3, 0.3, 0.6, 0.6, 0.4, 0.7, 1.5, -1.6, 1.3, -1.5, 0, 0, 30)); },
      update(S, t, dt) { S.f.update(dt); },
      draw(ctx, S) { plane(ctx, 600); pile(ctx, 780, 600, 12); S.f.draw(ctx); },
    },
    {
      dur: 7,
      cap: 'He spent the prize money on the biggest fireworks factory in the country. Same bangs. Nobody gets hurt. Prettier, too.',
      init(S) { S.f = new C.Actor(D, 1.6).at(640, 600, 1).snap(K.victory); },
      update(S, t, dt) {
        if (Math.random() < dt * 3) {
          const x = U.rand(200, 1080), y = U.rand(120, 320), col = U.pick(['255,111,177', '255,210,58', '74,227,255', '142,224,74']);
          for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; FX.add({ type: 'petal', x, y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, drag: 2, ay: 120, rot: a, life: 1.4, size: 5, color: col, add: false }); }
          Au().play('boom', 0.3);
        }
        S.f.breathe(K.victory, t, 1);
        S.f.update(dt);
      },
      draw(ctx, S) { plane(ctx, 600); S.f.draw(ctx); C.fx(ctx); },
    },
    {
      dur: 6,
      cap: 'He still bounces everywhere. He still names everything. The biggest rocket in the factory is called Gerald II.',
      init(S) { S.f = new C.Actor(D, 1.8).at(560, 600, 1).snap(K.cross); S.k = new C.Actor(KID, 1.2).at(760, 600, -1).snap(SL.POSES.stand); },
      update(S, t, dt) { S.f.breathe(K.cross, t, 1.5); S.k.breathe(SL.POSES.stand, t, 1); S.f.update(dt); S.k.update(dt); },
      draw(ctx, S) { plane(ctx, 600); S.k.draw(ctx); S.f.draw(ctx); },
    },
  ];

  D.ending = { id: 'rucket', title: 'Gerald Retires', def: D, music: 'ending', shots };
})();
