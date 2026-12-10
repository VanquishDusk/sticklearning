/* Stick Legends — SUPERIOR champion ending: "Nobody Needs Saving Now"
   (she wishes to be the only hero the world will ever need, and then she saves everybody from everything, forever) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'superior'; });
  if (!D || !SL.SuperiorKit) return;
  const K = D.K, INK = SL.INK, SK = SL.SuperiorKit, TAU = Math.PI * 2;
  const CLAP = P(0.1, 0.1, 1.5, 1.4, 1.4, 1.5, 0.15, -0.1, -0.15, -0.1);
  const COWER = P(0.6, 0.6, 2.2, 2.4, 2.0, 2.5, 0.9, -1.6, 0.6, -1.5);
  const WATCH = P(0.25, 0.2, 0.4, 0.3, 0.3, 0.4, 0.9, -1.5, 0.8, -1.4);
  const HOVER = P(0.0, 0.25, 0.3, -1.9, 0.25, -1.9, 0.1, -0.25, -0.1, -0.5);
  const civs = ['#b05a3c', '#5d7f99', '#7c8a4a', '#9a6aa0', '#c79a3a', '#4f8f86'];
  /** other heroes, in their own capes */
  const heroDef = (rim, cape) => Object.assign(C.civ({ rim, decor: { back: SK.cape } }), { scarf: { cape: true, n: 8, seg: 8, w: 26, c1: cape, c2: cape, lift: 1, rim: INK } });

  function city(ctx, y, night, a) {
    ctx.fillStyle = night ? '#1a1622' : '#cfdbe4'; ctx.fillRect(0, 0, 1280, 720);
    const W = ['#c9b7a0', '#b8a89a', '#d4c3a8', '#a99d93', '#c4ad96'];
    for (let i = 0; i < 9; i++) C.house(ctx, 60 + i * 150, y, 120, 160 + (i * 41) % 80, night ? '#2e2836' : W[i % W.length], night ? '#221d2a' : '#7a5248', '255,220,140', a === undefined ? 0.2 : a);
    ctx.fillStyle = night ? '#16121c' : '#bdb4a6'; ctx.fillRect(0, y, 1280, 720 - y);
    ctx.fillStyle = INK; ctx.fillRect(0, y - 2, 1280, 4);
  }
  function eyesAt(ctx, x, y, r, a) {
    ctx.fillStyle = 'rgba(255,60,50,' + 0.3 * a + ')'; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,90,70,' + a + ')';
    ctx.beginPath(); ctx.ellipse(x - r * 1.4, y, r, r * 0.55, 0, 0, TAU); ctx.ellipse(x + r * 1.4, y, r, r * 0.55, 0, 0, TAU); ctx.fill();
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'SUPERIOR won the tournament. She gave a short speech about hope, and then a much longer one about doing as you\'re told.',
      init(S) {
        S.a = new C.Actor(D, 1.7).at(640, 600, 1).snap(K.idle);
        S.crowd = civs.map((c, i) => new C.Actor(C.civ({ rim: c }), 0.8).at(90 + i * 200 + (i > 2 ? 160 : 0), 640, i < 3 ? 1 : -1).snap(CLAP));
      },
      update(S, t, dt) {
        if (t > 0.2 && !S.c) { S.c = true; Au().play('applause', 0.4); C.confetti(200, 1080, 0, 40); }
        S.a.pose(t < 1.2 ? K.idle : t < 3.6 ? K.thumb : K.point, 8);
        if (t > 1.2 && !S.q) { S.q = true; Au().play('chime', 0.7); }
        // the clapping goes on exactly as long as she\'s looking
        S.crowd.forEach((c, i) => { c.p.set(Math.floor(t * 5 + i) % 2 ? CLAP : K.idle, 14); c.update(dt); });
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#efe7d8'; ctx.fillRect(0, 0, 1280, 720);
        for (let i = 0; i < 6; i++) C.spot(ctx, 140 + i * 200, -20, (i - 2.5) * 0.12, 700, 120, '255,190,190', 0.2);
        ctx.fillStyle = '#d8c8aa'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        S.a.draw(ctx);
        S.crowd.forEach((c) => c.draw(ctx));
        const J = S.a.p.J, up = t > 1.2 && t < 3.6;
        C.heart(ctx, up ? J.hF.x : 790, up ? J.hF.y - 26 : 530, 22, t, SK.RED_RGB);
        if (t > 3.6) { ctx.save(); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.font = 'italic 900 40px Bangers, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.strokeText('AND ANOTHER THING...', 640, 150); ctx.fillText('AND ANOTHER THING...', 640, 150); ctx.restore(); }
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'Her wish was to be the only hero the world would ever need. The Heart of Legends granted it the only way it could. All the other heroes, everywhere, simply hung up their capes.',
      init(S) {
        S.a = new C.Actor(D, 1.4).at(640, 620, 1).snap(K.idle);
        S.h = [['#3d7bd6', '#2f8f4a'], ['#d6a23d', '#6a3fd0'], ['#3fb0c4', '#d07a2f'], ['#8a8a8a', '#2f5fd0']].map(([rim, cape], i) => new C.Actor(heroDef(rim, cape), 1.1).at([200, 380, 900, 1080][i], 620, i < 2 ? 1 : -1).snap(K.idle));
      },
      update(S, t, dt) {
        S.a.pose(t < 2 ? K.idle : K.stare, 8);
        S.a.p.fx.eye = U.clamp((t - 2) / 0.6, 0, 1) * (t < 6 ? 1 : 0.6);
        S.h.forEach((h, i) => {
          const t0 = 2.6 + i * 0.8;
          h.alpha = 1 - U.clamp((t - t0) / 0.6, 0, 1);
          if (t > t0 && !h.g) { h.g = true; Au().play('whoosh', 0.4); }
          h.pose(t > t0 - 0.5 ? K.stare : K.idle, 8); h.update(dt);
        });
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        city(ctx, 620, false);
        // hung up: a row of empty capes on a washing line where they stood
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 300); ctx.quadraticCurveTo(640, 340, 1280, 300); ctx.stroke();
        S.h.forEach((h, i) => {
          const k = U.clamp((t - 2.6 - i * 0.8) / 0.6, 0, 1);
          if (k > 0) { const x = 200 + i * 290; ctx.globalAlpha = k; ctx.fillStyle = h.def.scarf.c1; ctx.beginPath(); ctx.moveTo(x - 22, 314); ctx.lineTo(x + 22, 314); ctx.lineTo(x + 34, 400); ctx.lineTo(x - 34, 400); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.stroke(); ctx.globalAlpha = 1; }
          h.draw(ctx);
        });
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'Now she saves everybody from everything. Cats from trees. People from rain. People from going outside at all. Crime fell to zero. So did everything else.',
      init(S) {
        S.a = new C.Actor(D, 1.0).at(-100, 260, 1, false).snap(K.fly);
        S.civ = civs.slice(0, 4).map((c, i) => new C.Actor(C.civ({ rim: c }), 0.9).at(240 + i * 260, 640, i % 2 ? -1 : 1).snap(K.idle));
      },
      update(S, t, dt) {
        // she flies over; down below, everybody goes very still
        S.a.x += 300 * dt; S.a.y = 260 + Math.sin(t * 2) * 10; S.a.p.set(K.fly, 20); S.a.update(dt);
        S.civ.forEach((c, i) => {
          const near = Math.abs(S.a.x - c.x) < 260;
          c.p.set(near ? COWER : K.idle, near ? 14 : 4);
          if (near && !c.s) { c.s = true; Au().play('thunk', 0.25); }
          c.update(dt);
        });
        if (t > 0.3 && !S.w) { S.w = true; Au().play('whoosh', 0.8); }
      },
      draw(ctx, S, t) {
        city(ctx, 640, false, 0.9);
        // a sign, freshly nailed up on every street
        ctx.save(); ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(500, 470, 280, 80); ctx.strokeRect(500, 470, 280, 80);
        ctx.fillStyle = SK.RED; ctx.font = 'italic 900 28px Bangers, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('CURFEW: ALL DAY', 640, 505); ctx.fillStyle = INK; ctx.font = '700 18px Rajdhani, sans-serif'; ctx.fillText('FOR YOUR SAFETY  — S.', 640, 535); ctx.restore();
        ctx.fillStyle = INK; ctx.fillRect(637, 550, 6, 90);
        S.civ.forEach((c) => c.draw(ctx));
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'Every morning at seven she comes on every television in the world and says GOOD MORNING, CITIZENS! in her big friendly voice. Nobody has ever missed a broadcast. Nobody would dare.',
      init(S) {
        S.tv = new C.Actor(D, 1.25).at(640, 470, 1).snap(K.wave);
        S.fam = civs.slice(0, 3).map((c, i) => new C.Actor(C.civ({ rim: c }), 1.1).at(420 + i * 220, 700, 1).snap(WATCH));
      },
      update(S, t, dt) {
        SL.copyPose(S.tv.tmp, K.wave); S.tv.tmp[2] += Math.sin(t * 9) * 0.3; S.tv.p.set(S.tv.tmp, 14); S.tv.update(dt);
        if (t > 0.6 && !S.g) { S.g = true; Au().play('chime', 0.8); }
        S.fam.forEach((c, i) => { SL.copyPose(c.tmp, WATCH); c.tmp[1] += Math.sin(t * 1.3 + i) * 0.02; c.p.set(c.tmp, 6); c.update(dt); });
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#231e29'; ctx.fillRect(0, 0, 1280, 720);
        // the television, and the glow of it on the walls
        C.bloom(ctx, 640, 330, 900, '200,220,255', 0.7);
        ctx.fillStyle = '#121016'; ctx.fillRect(330, 110, 620, 420);
        ctx.save(); ctx.beginPath(); ctx.rect(350, 130, 580, 380); ctx.clip();
        ctx.fillStyle = '#dbe6f0'; ctx.fillRect(350, 130, 580, 380);
        ctx.fillStyle = SK.RED; ctx.fillRect(350, 450, 580, 60);
        ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 34px Bangers, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('GOOD MORNING, CITIZENS!', 640, 492);
        S.tv.draw(ctx);
        ctx.restore();
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(350, 130, 580, 380);
        S.fam.forEach((c) => c.draw(ctx, { sil: '#0e0c12' }));
        C.fx(ctx);
      },
    },
    {
      dur: 9.5,
      cap: 'She is always up there now, just above the clouds, listening. If you\'re ever in trouble, she\'ll be there in a heartbeat. If you\'re the trouble, she\'ll be there sooner.',
      init(S) {
        S.a = new C.Actor(D, 1.5).at(640, 330, 1, false).snap(HOVER);
        S.stars = []; for (let i = 0; i < 110; i++) S.stars.push([Math.random() * 1280, Math.random() * 520, Math.random() * 2 + 0.5, Math.random() * 6]);
      },
      update(S, t, dt) {
        S.a.y = 330 + Math.sin(t * 1.2) * 6;
        SL.copyPose(S.a.tmp, HOVER); S.a.p.set(S.a.tmp, 6);
        S.a.p.fx.eye = t > 5.5 ? 1 : 0;
        if (t > 5.5 && !S.e) { S.e = true; Au().play('charge', 0.5); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#0d0b14'; ctx.fillRect(0, 0, 1280, 720);
        for (const [x, y, r, ph] of S.stars) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + ph); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, r, r); }
        ctx.globalAlpha = 1;
        // the curve of the world below, and the little lights of every city on it
        ctx.fillStyle = '#16304d'; ctx.beginPath(); ctx.arc(640, 2200, 1700, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(120,170,255,0.25)'; ctx.beginPath(); ctx.arc(640, 2200, 1712, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(120,170,255,0.3)'; ctx.stroke();
        ctx.fillStyle = 'rgba(255,220,140,0.85)';
        for (let i = 0; i < 60; i++) { const a = -Math.PI / 2 + (i - 30) * 0.012, r = 1700 - (i % 4) * 25; ctx.fillRect(640 + Math.cos(a) * r, 2200 + Math.sin(a) * r + 6, 2, 2); }
        // and her, a silhouette against it all, except for the eyes
        S.a.draw(ctx, { sil: '#05040a' });
        const J = S.a.p.J;
        eyesAt(ctx, J.head.x + J.fw.x * 7, J.head.y + 2, 4.5, t > 5.5 ? 1 : 0.55);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.3) / 1.2, 0, 1));
      },
    },
  ];

  D.ending = { id: 'superior', title: 'Nobody Needs Saving Now', def: D, music: 'ending', shots };
})();
