/* Stick Legends — Juko champion ending: "Five Seconds" (kept simple: the writing carries it) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'juko'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, KIT = SL.StandKit;
  const KID = C.civ({ rim: '#e07a5f', width: 4 });

  function plane(ctx, y, grey) {
    ctx.fillStyle = grey ? '#cfcdd2' : '#f7f5f0';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  /** SOVEREIGN behind an actor */
  function spirit(S, x, y, f, pose) {
    if (!S.sp) S.sp = { pup: new SL.Puppet(KIT.STAND_DEF, 1.2 * (S.sc || 1)), a: 0, front: false };
    S.sp.pup.place(x, y, f, false);
    S.sp.pup.set(pose || KIT.S.float, 6);
    return S.sp;
  }

  const shots = [
    {
      dur: 6,
      cap: 'JUKO won the tournament without saying a word. When the reporters asked how, the giant of light behind him just looked at them until they stopped asking.',
      init(S) { S.sc = 1.6; S.f = new C.Actor(D, 1.6).at(700, 600, -1).snap(K.idle); },
      update(S, t, dt) {
        S.f.breathe(t < 3 ? K.idle : K.pose1, t, 1);
        const sp = spirit(S, 780, 560 + Math.sin(t * 2) * 6, -1);
        sp.a = U.clamp(t - 0.5, 0, 1);
        sp.pup.update(dt);
        S.f.update(dt);
      },
      draw(ctx, S) { plane(ctx, 600); KIT.drawStand(ctx, S.sp); S.f.draw(ctx); },
    },
    {
      dur: 7,
      cap: 'Nobody knew what it cost. Every second he stopped, he spent alone — in a grey world of statues, in a silence nobody else would ever hear.',
      init(S) { S.f = new C.Actor(D, 1.4).at(200, 600, 1).snap(K.idle); S.drops = []; for (let i = 0; i < 70; i++) S.drops.push({ x: U.rand(0, 1280), y: U.rand(0, 590) }); },
      update(S, t, dt) { S.f.walk(dt, 60); S.f.update(dt); },
      draw(ctx, S) {
        plane(ctx, 600, true);
        ctx.strokeStyle = 'rgba(28,27,31,0.35)'; ctx.lineWidth = 2;
        ctx.beginPath(); for (const d of S.drops) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3, d.y + 14); } ctx.stroke();
        S.f.draw(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'On the walk home, a kid chased a ball into the road. The world stopped. Juko walked over, lifted the kid onto the curb, and put the ball in their hands.',
      init(S) { S.f = new C.Actor(D, 1.4).at(300, 600, 1).snap(K.idle); S.k = new C.Actor(KID, 0.8).at(820, 600, 1).snap(SL.POSES.stand); S.kx = 820; },
      update(S, t, dt) {
        if (t < 0.4) { S.k.x += 200 * dt; S.k.walk(dt, 0); }
        if (t > 0.4 && !S.stop) { S.stop = true; Au().play('timestop', 0.8); }
        if (t > 0.8 && S.f.x < S.k.x - 60) S.f.walk(dt, 160);
        else if (t > 0.8 && t < 5) S.f.pose(K.summon, 8);
        if (t > 3 && t < 5) S.k.x = U.damp(S.k.x, 1000, 3, dt);
        if (t > 5 && !S.go) { S.go = true; Au().play('timeresume', 0.8); }
        S.f.update(dt); S.k.update(dt);
      },
      draw(ctx, S, t) {
        const grey = t > 0.4 && t < 5;
        plane(ctx, 600, grey);
        ctx.fillStyle = '#9a9aa2'; ctx.fillRect(980, 588, 300, 12);
        S.f.draw(ctx);
        S.k.draw(ctx, grey ? { sil: '#8f8f96' } : undefined);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(S.k.x + 26, 560, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e07a5f'; ctx.beginPath(); ctx.arc(S.k.x + 26, 560, 8, 0, Math.PI * 2); ctx.fill();
      },
    },
    {
      dur: 6,
      cap: 'When time moved again, the kid saw only a tall, quiet man walking away — and for a moment, a giant made of light, tipping its head goodbye.',
      init(S) { S.sc = 1.8; S.f = new C.Actor(D, 1.8).at(560, 620, 1).snap(K.idle); },
      update(S, t, dt) {
        S.f.walk(dt, 50);
        const sp = spirit(S, S.f.x - 70, 580, -1, P(0.05, 0.5, 1.1, 1.9, 1.0, 2.0, 0.25, -0.5, -0.2, -0.6));
        sp.a = t < 3.5 ? U.clamp(t - 1, 0, 1) : U.clamp(4.5 - t, 0, 1);
        sp.pup.update(dt);
        S.f.update(dt);
      },
      draw(ctx, S) { plane(ctx, 620); KIT.drawStand(ctx, S.sp); S.f.draw(ctx); },
    },
  ];

  D.ending = { id: 'juko', title: 'Five Seconds', def: D, music: 'ending', shots };
})();
