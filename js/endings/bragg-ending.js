/* Stick Legends — BRAGG champion ending: "The Right Size" (the story of the win gets bigger every time he tells it, and so does he) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'bragg'; });
  if (!D || !SL.BraggKit) return;
  const K = D.K, INK = SL.INK, BK = SL.BraggKit, TAU = Math.PI * 2;
  const HOLD = P(-0.05, -0.25, 2.6, 0.5, 0.3, 0.5, 0.2, -0.1, -0.2, -0.1);
  const LISTEN = P(0.1, 0.3, 0.4, 0.5, -0.3, 0.6, 0.15, -0.1, -0.15, -0.1);
  const LOOKUP = P(-0.12, -0.7, 0.35, 0.3, -0.3, 0.3, 0.15, -0.1, -0.15, -0.1);
  const CLAP = P(0.05, 0.1, 1.5, 1.2, 1.3, 1.3, 0.15, -0.1, -0.15, -0.1);
  const SIT = P(0.25, 0.15, 0.7, 0.9, 0.4, 0.9, 1.5, -1.6, 1.4, -1.5, 0, 0, 34);
  const SHRUG = P(0.0, 0.2, 0.9, 2.2, -0.9, 2.2, 0.15, -0.1, -0.15, -0.1);
  const civs = ['#b05a3c', '#5d7f99', '#7c8a4a', '#9a6aa0', '#c79a3a'];

  function tavern(ctx, y) {
    ctx.fillStyle = '#5a3d27'; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#4a311f';
    for (let x = 0; x < 1280; x += 90) ctx.fillRect(x, 0, 6, y);
    ctx.fillStyle = '#3b2717'; ctx.fillRect(0, y, 1280, 720 - y);
    ctx.fillStyle = INK; ctx.fillRect(0, y - 2, 1280, 4);
    // a beam across the top, a lamp hanging off it
    ctx.fillStyle = '#2e1e12'; ctx.fillRect(0, 60, 1280, 28);
  }
  function hills(ctx, y, night) {
    ctx.fillStyle = night ? '#1d2236' : '#bfe0f0'; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = night ? '#2a3150' : '#9cc58a';
    ctx.beginPath(); ctx.moveTo(0, y);
    for (let x = 0; x <= 1280; x += 40) ctx.lineTo(x, y - 60 - Math.sin(x * 0.006) * 40 - Math.sin(x * 0.017) * 14);
    ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
    ctx.fillStyle = night ? '#232a44' : '#7fae6e'; ctx.fillRect(0, y, 1280, 720 - y);
    ctx.fillStyle = INK; ctx.fillRect(0, y - 2, 1280, 4);
  }
  function starry(ctx, t, n) {
    for (let i = 0; i < n; i++) {
      const x = (i * 197.3) % 1280, y = (i * 83.7) % 360, a = 0.4 + 0.4 * Math.sin(t * 2 + i);
      ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 2.5, 2.5);
    }
    ctx.globalAlpha = 1;
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'BRAGG won the tournament. Nobody was more surprised than BRAGG, though he told everybody he had known all along.',
      init(S) { S.a = new C.Actor(D, 1.7).at(640, 600, 1).snap(K.idle); },
      update(S, t, dt) {
        if (t > 0.2 && !S.c) { S.c = true; Au().play('cheer', 0.8); C.confetti(200, 1080, 0, 80); }
        S.a.pose(t < 0.9 ? K.idle : t < 3.4 ? HOLD : K.flex, t < 3.4 ? 8 : 6);
        if (t > 3.4 && !S.f) { S.f = true; Au().play('boing', 0.6); BK.stars(640, 300, 8); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#f2f4f7'; ctx.fillRect(0, 0, 1280, 720);
        for (let i = 0; i < 6; i++) C.spot(ctx, 140 + i * 200, -20, (i - 2.5) * 0.12, 700, 120, '255,236,170', 0.3);
        ctx.fillStyle = '#e1e4ea'; ctx.fillRect(0, 600, 1280, 120);
        ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        S.a.draw(ctx);
        const J = S.a.p.J, up = t > 0.9 && t < 3.4;
        C.heart(ctx, up ? J.hF.x : 760, up ? J.hF.y - 28 : 520, 22, t, BK.CYAN_RGB);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'On the road home he told the story in every tavern. Every time, the final got longer, the other fighter got meaner, and BRAGG got a little bit bigger.',
      init(S) {
        S.a = new C.Actor(D, 1.5).at(420, 600, 1).snap(K.point);
        S.crowd = civs.map((c, i) => new C.Actor(C.civ({ rim: c }), 1.25).at(700 + i * 110, 600, -1).snap(LISTEN));
      },
      update(S, t, dt) {
        // each beat of the story, a bit taller
        const beat = Math.floor(t / 1.3);
        if (beat !== S.beat) {
          S.beat = beat;
          if (beat > 0) { Au().play('boing', 0.35 + beat * 0.05); BK.stars(S.a.x, 600 - 190 * S.a.p.scale / 1.5, 4); }
        }
        S.a.p.scale = U.damp(S.a.p.scale, 1.5 + beat * 0.16, 6, dt);
        S.a.pose([K.point, K.self, K.flex, K.wave, K.show, K.flex][beat % 6], 7);
        S.crowd.forEach((c, i) => {
          const leanBack = U.clamp((S.a.p.scale - 1.6) / 0.6, 0, 1);
          SL.copyPose(c.tmp, LISTEN); c.tmp[0] -= leanBack * 0.25; c.tmp[1] -= leanBack * (0.3 + 0.1 * i);
          c.p.set(c.tmp, 5);
          c.update(dt);
        });
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        tavern(ctx, 600);
        C.bloom(ctx, 640, 120, 380, '255,190,110', 0.9 + 0.05 * Math.sin(t * 9));
        ctx.fillStyle = INK; ctx.fillRect(637, 88, 6, 20); ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(640, 116, 12, 0, TAU); ctx.fill();
        for (const c of S.crowd) c.draw(ctx);
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'By the tenth town he was taller than the tavern. By the twentieth, taller than the hills. People came from miles around just to look up at him.',
      init(S) {
        S.a = new C.Actor(D, 2.2).at(760, 560, -1).snap(K.flex);
        S.crowd = civs.concat(civs).map((c, i) => new C.Actor(C.civ({ rim: c }), 0.42).at(150 + i * 46 + (i % 3) * 9, 600, 1).snap(LOOKUP));
      },
      update(S, t, dt) {
        S.a.p.scale = U.lerp(2.2, 5.4, U.ease.inOut(U.clamp(t / 5.5, 0, 1)));
        S.a.pose(t < 2.5 ? K.flex : K.wave, 5);
        if (t > 0.5 && Math.floor(t * 1.4) !== Math.floor((t - dt) * 1.4)) Au().play('quake', 0.3);
        S.crowd.forEach((c, i) => { c.p.set(Math.sin(t * 3 + i) > 0.6 ? CLAP : LOOKUP, 8); c.update(dt); });
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        hills(ctx, 600, false);
        C.house(ctx, 1060, 600, 90, 70, '#e8dcc6', '#a4553a', '255,220,140', 0);
        C.house(ctx, 1180, 600, 70, 56, '#e8dcc6', '#7b4a36', '255,220,140', 0);
        S.a.draw(ctx);
        // a tavern by his ankle, for scale
        C.house(ctx, 920, 600, 110, 86, '#d9c3a2', '#8a4632', '255,220,140', 1);
        for (const c of S.crowd) c.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'Up there it was very quiet. Nobody could hear him tell it any more. So his wish for the Heart of Legends was a small one: to be the right size.',
      init(S) { S.a = new C.Actor(D, 5.4).at(640, 640, 1).snap(K.idle); },
      update(S, t, dt) {
        S.a.pose(t < 2.6 ? LOOKUP : HOLD, 4);
        if (t > 2.8 && !S.w) { S.w = true; Au().play('chime', 1); Au().play('bell', 0.6); }
        if (t > 3.4) S.a.p.scale = U.damp(S.a.p.scale, 1.6, 0.9, dt);
        if (t > 3.0 && Math.random() < dt * 30) {
          const J = S.a.p.J, a = Math.random() * TAU, r = U.rand(30, 160);
          FX.add({ type: 'spark', x: J.hF.x + Math.cos(a) * r, y: J.hF.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 2, vy: -Math.sin(a) * r * 2, drag: 0, life: 0.4, size: 3, color: BK.CYAN_RGB, len: 1.4, layer: 1 });
        }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        hills(ctx, 640, true);
        starry(ctx, t, 70);
        S.a.draw(ctx);
        if (t > 2.6) { const J = S.a.p.J; C.heart(ctx, J.hF.x, J.hF.y - 20 * S.a.p.scale / 2, 26, t, BK.CYAN_RGB); }
        C.fx(ctx);
        C.wash(ctx, '255,255,255', U.clamp((t - 5.6) / 1.2, 0, 1));
      },
    },
    {
      dur: 8,
      cap: 'These days he is exactly as tall as he is. When kids ask if he really won the tournament, he thinks about it, and says: "Me? Nah." Then he tells them about the bear.',
      init(S) {
        S.a = new C.Actor(D, 1.6).at(500, 600, 1).snap(SIT);
        S.kids = ['#e08a3a', '#5aa0c8', '#c85a8a'].map((c, i) => new C.Actor(C.civ({ rim: c, decor: { hair: null } }), 0.95).at(780 + i * 90, 600, -1).snap(SIT));
      },
      update(S, t, dt) {
        S.a.pose(t < 3.2 ? SIT : t < 4.6 ? SHRUG : K.wide, 5);
        if (t > 3.2 && !S.s) { S.s = true; Au().play('sputter', 0.5); }
        if (t > 4.6) {
          // the bear story: arms out, a little bit bigger than he was a moment ago
          S.a.p.scale = U.damp(S.a.p.scale, 1.75, 1.5, dt);
          if (!S.b) { S.b = true; Au().play('boing', 0.5); }
        }
        S.kids.forEach((k, i) => { k.p.set(t > 4.6 && Math.sin(t * 4 + i * 2) > 0.3 ? CLAP : SIT, 8); k.update(dt); });
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        hills(ctx, 600, true);
        starry(ctx, t, 50);
        // the campfire
        C.bloom(ctx, 660, 580, 420, '255,170,80', 0.9 + 0.1 * Math.sin(t * 11));
        ctx.fillStyle = '#5b3a22'; ctx.fillRect(620, 588, 80, 10);
        for (let i = 0; i < 3; i++) { const h = 40 + 10 * Math.sin(t * 13 + i * 2); ctx.fillStyle = i === 1 ? '#ffd36a' : '#ff8a3a'; ctx.beginPath(); ctx.moveTo(636 + i * 16, 590); ctx.quadraticCurveTo(644 + i * 16, 590 - h, 652 + i * 16, 590); ctx.fill(); }
        S.a.draw(ctx);
        for (const k of S.kids) k.draw(ctx);
        if (t > 3.3 && t < 4.6) { ctx.globalAlpha = U.clamp((t - 3.3) * 4, 0, 1) * U.clamp((4.6 - t) * 4, 0, 1); ctx.font = 'italic 40px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText('"Me? Nah."', 500, 300); ctx.globalAlpha = 1; }
        C.fx(ctx);
      },
    },
  ];

  D.ending = { id: 'bragg', title: 'The Right Size', def: D, music: 'ending', shots };
})();
