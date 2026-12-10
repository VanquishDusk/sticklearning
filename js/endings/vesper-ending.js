/* Stick Legends — VESPER champion ending: "Duet"
   (he wishes that nobody who hears everything ever has to hear it alone. Now there is a concert at the cave every dusk) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'vesper'; });
  const EC = SL.Roster.find(function (d) { return d.id === 'echo'; });
  if (!D || !EC || !SL.VesperKit) return;
  const K = D.K, EK = EC.K, INK = SL.INK, VK = SL.VesperKit, KIT = SL.EchoKit, TAU = Math.PI * 2;
  const COVER = P(0.25, 0.4, 2.6, 2.2, 2.6, 2.2, 0.3, -0.2, -0.3, -0.15, Math.PI);
  const OFFER = P(0.1, 0.1, 1.5, 0.2, 0.3, 0.9, 0.2, -0.15, -0.2, -0.1);
  const SING = P(-0.1, -0.35, 2.4, 0.4, -0.6, 0.8, 0.15, -0.1, -0.2, -0.1);
  const SIT = P(0.15, 0.1, 0.5, 1.3, 0.4, 1.4, 1.45, -1.45, 1.35, -1.4);
  const civs = ['#e07a5f', '#5f8fe0', '#7ab55c', '#c9a23a', '#9a6ad0'];

  function notes(x, y, n, sp) { if (KIT && KIT.notes) KIT.notes(x, y, n, sp); }
  function cave(ctx, t) {
    Art.sky(ctx, [[0, '#2a2040'], [0.6, '#6a4a6e'], [1, '#d98a6a']]);
    Art.stars(ctx, 9, 40, t, 0, 1280, 0, 200);
    ctx.fillStyle = '#3a3040'; ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 380); ctx.lineTo(300, 300); ctx.lineTo(700, 330); ctx.lineTo(1000, 260); ctx.lineTo(1280, 320); ctx.lineTo(1280, 720); ctx.fill();
    // the cave mouth
    ctx.fillStyle = '#141019'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(420, 620); ctx.quadraticCurveTo(440, 360, 640, 350); ctx.quadraticCurveTo(840, 360, 860, 620); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a4a52'; ctx.fillRect(0, 620, 1280, 100); ctx.fillStyle = INK; ctx.fillRect(0, 618, 1280, 4);
  }

  const shots = [
    {
      dur: 7,
      cap: 'VESPER won the tournament, and then hid from the cheering. It was the loudest thing he had ever heard. He hung under the scoreboard with his wings over his ears and waited for it to stop.',
      init(S) {
        S.a = new C.Actor(D, 1.4).at(640, 300, 1, false).snap(COVER);
        S.crowd = civs.map((c, i) => new C.Actor(C.civ({ rim: c }), 0.85).at(120 + i * 260, 660, i < 2 ? 1 : -1).snap(PO.stand));
      },
      update(S, t, dt) {
        SL.copyPose(S.a.tmp, COVER); S.a.tmp[1] += Math.sin(t * 12) * 0.05; S.a.p.set(S.a.tmp, 8);
        if (t > 0.3 && !S.c) { S.c = true; Au().play('applause', 0.9); }
        if (t > 4.5 && !S.q) { S.q = true; FX.text(640, 520, 'too loud too loud too loud', '#d9c9ff', 22); }
        S.crowd.forEach((c, i) => { c.breathe(i % 2 ? EK.victory : PO.stand, t * 3 + i, 2); c.update(dt); });
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#f7f5f0'; ctx.fillRect(0, 0, 1280, 720);
        // the scoreboard
        ctx.fillStyle = '#2a2830'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.fillRect(420, 40, 440, 150); ctx.strokeRect(420, 40, 440, 150);
        ctx.font = 'italic 900 64px Bangers, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#e48fb4'; ctx.fillText('WINNER', 640, 140);
        ctx.fillStyle = INK; ctx.fillRect(0, 658, 1280, 4);
        S.a.draw(ctx);
        S.crowd.forEach((c) => c.draw(ctx));
        // the noise, all of it at once
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          ctx.strokeStyle = i % 2 ? 'rgba(228,143,180,0.5)' : 'rgba(28,27,31,0.3)';
          ctx.beginPath();
          for (let x = 0; x <= 1280; x += 16) { const y = 420 + i * 50 + Math.sin(x * 0.37 + t * 40 + i * 3) * Math.sin(x * 0.11 + i) * 24; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.stroke();
        }
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'Echo found him there. She didn\'t say anything. She knew exactly what it was like. She just took her headphones off and held them out.',
      init(S) {
        S.a = new C.Actor(D, 1.4).at(760, 300, -1, false).snap(COVER);
        S.e = new C.Actor(EC, 1.4).at(-100, 640, 1).snap(EK.idle);
      },
      update(S, t, dt) {
        if (S.e.x < 520) S.e.walk(dt, 160); else S.e.pose(t < 3.6 ? EK.phones : OFFER, 6);
        S.a.p.set(t < 4.8 ? COVER : K.hang, 5);
        if (t > 5.2 && !S.q) { S.q = true; FX.text(760, 200, '...oh.', '#d9c9ff', 28); Au().play('chime', 0.4); }
        if (t > 6.2 && !S.r) { S.r = true; FX.text(760, 160, 'it\'s quiet.', '#d9c9ff', 26); }
        S.a.update(dt); S.e.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#f7f5f0'; ctx.fillRect(0, 0, 1280, 720);
        ctx.fillStyle = '#2a2830'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(560, 40, 440, 150); ctx.strokeRect(560, 40, 440, 150);
        ctx.fillStyle = INK; ctx.fillRect(0, 638, 1280, 4);
        S.e.draw(ctx); S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'With the Heart of Legends he wished that nobody who hears everything would ever have to hear it on their own again.',
      init(S) { S.a = new C.Actor(D, 1.4).at(640, 640, 1).snap(K.victory); },
      update(S, t, dt) {
        S.a.pose(t < 3.2 ? K.listen : K.scream, 6);
        if (t > 3.2 && !S.f) { S.f = true; Au().play('sonic', 0.8); Au().play('chime', 0.8); }
        if (t > 3.2 && Math.random() < dt * 3) { const J = S.a.p.J; VK.ping(J.head.x, J.head.y, true); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#1a1624'; ctx.fillRect(0, 0, 1280, 720);
        const J = S.a.p.J, k = U.clamp((t - 3.2) / 0.6, 0, 1);
        C.bloom(ctx, J.head.x, J.head.y, 160 + 420 * k, VK.SONAR_RGB, 0.35 + 0.6 * k);
        // the rings go out, and further out, faint, others come back
        for (let i = 0; i < 6; i++) {
          const u = ((t - 3.2) * 0.4 + i / 6) % 1;
          if (t < 3.2) break;
          ctx.strokeStyle = 'rgba(' + VK.SONAR_RGB + ',' + (1 - u) * 0.6 + ')'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(J.head.x, J.head.y, 40 + u * 700, 0, TAU); ctx.stroke();
        }
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'Now there is a concert at the cave in the hills every evening, at dusk. She sings, and he sings, and a few thousand bats sing back. People come from all over to not quite hear it.',
      init(S) {
        S.e = new C.Actor(EC, 1.1).at(520, 620, 1).snap(SING);
        S.a = new C.Actor(D, 1.1).at(760, 620, -1).snap(K.scream);
        S.bats = []; for (let i = 0; i < 70; i++) S.bats.push({ x: 640 + U.rand(-120, 120), y: U.rand(380, 600), vx: U.rand(-40, 40), vy: U.rand(-120, -40), ph: Math.random() * 6, d: U.rand(0, 5) });
        S.ppl = civs.slice(0, 4).map((c, i) => new C.Actor(C.civ({ rim: c }), 0.9).at(i < 2 ? 120 + i * 110 : 1060 + (i - 2) * 110, 650, i < 2 ? 1 : -1).snap(PO.stand));
      },
      update(S, t, dt) {
        S.e.breathe(SING, t, 1.5);
        S.a.p.set(Math.sin(t * 2) > 0 ? K.scream : K.listen, 5);
        if (Math.random() < dt * 4) notes(S.e.J.head.x + 20, S.e.J.head.y, 1, 140);
        for (const b of S.bats) {
          if (t < b.d) continue;
          b.ph += dt * 24; b.x += b.vx * dt; b.y += b.vy * dt;
          b.vx += Math.sin(t * 1.4 + b.ph * 0.05) * 60 * dt;
          if (b.y < -40) { b.y = 600; b.x = 640 + U.rand(-120, 120); }
        }
        S.ppl.forEach((p, i) => { p.breathe(EK.bob2, t + i, 2); p.update(dt); });
        S.e.update(dt); S.a.update(dt);
      },
      draw(ctx, S, t) {
        cave(ctx, t);
        for (const b of S.bats) if (t >= b.d) VK.miniBat(ctx, b.x, b.y, 1.4, b.ph, 1);
        S.ppl.forEach((p) => p.draw(ctx));
        S.e.draw(ctx); S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 10,
      cap: 'He still hangs upside down. She still wears the headphones. But they share them now: one ear each, and the same song.',
      init(S) {
        S.e = new C.Actor(EC, 1.2).at(600, 426, 1, false).snap(SIT);
        S.a = new C.Actor(D, 1.2).at(700, 534, -1, false).snap(K.hang);
      },
      update(S, t, dt) {
        S.e.p.set(SIT, 6);
        SL.copyPose(S.a.tmp, K.hang); S.a.tmp[1] += Math.sin(t * 1.5) * 0.1; S.a.p.set(S.a.tmp, 6);
        if (Math.random() < dt * 1.2) notes(650, 330, 1, 60);
        S.e.update(dt); S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#2a2040'], [0.55, '#8a5a78'], [1, '#f0a070']]);
        Art.stars(ctx, 17, 50, t, 0, 1280, 0, 220);
        ctx.fillStyle = '#3a2a40'; ctx.fillRect(0, 560, 1280, 160);
        // the branch: she sits on it, he hangs off it
        ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(200, 390); ctx.quadraticCurveTo(640, 350, 1100, 400); ctx.stroke();
        ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(200, 390); ctx.quadraticCurveTo(640, 350, 1100, 400); ctx.stroke();
        S.e.draw(ctx); S.a.draw(ctx);
        // the cord between them
        const h1 = S.e.J.head, h2 = S.a.J.head;
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(h1.x + 8, h1.y + 6); ctx.quadraticCurveTo((h1.x + h2.x) / 2, Math.max(h1.y, h2.y) + 60, h2.x - 6, h2.y); ctx.stroke();
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'vesper', title: 'Duet', def: D, music: 'ending', shots };
})();
