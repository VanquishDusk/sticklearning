/* Stick Legends — FERN champion ending: "One Spring Each"
   (she wishes that everywhere that has ever been dry gets one spring like hers. Then she goes home and helps Grudu with the terraces) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'fern'; });
  const GR = SL.Roster.find(function (d) { return d.id === 'grudu'; });
  if (!D || !GR || !SL.FernKit) return;
  const K = D.K, GK = GR.K, INK = SL.INK, FK = SL.FernKit, TAU = Math.PI * 2;
  const CATCH = P(0.05, -0.35, 1.9, 0.4, 0.5, 1.4, 0.2, -0.15, -0.2, -0.1);
  const HOLD = P(-0.1, -0.3, 2.7, 0.3, -2.5, -0.3, 0.25, -0.15, -0.25, -0.15);
  const SIT = P(0.15, 0.1, 0.5, 1.3, 0.4, 1.4, 1.45, -1.45, 1.35, -1.4);
  const LOOKUP = P(-0.2, -0.55, 0.5, 1.3, 0.4, 1.4, 0.2, -0.15, -0.2, -0.1);
  const civs = ['#b05a3c', '#5d7f99', '#7c8a4a', '#9a6aa0', '#c79a3a', '#4f8f86'];

  /** a row of FernKit plants, drawn on a ground line at gy */
  function bed(ctx, list, gy, t) {
    ctx.save(); ctx.translate(0, gy);
    for (const q of list) if (q.on) FK.drawPlant(ctx, q, t);
    ctx.restore();
  }
  function grow(list, t, dt, x0, speed) {
    for (const q of list) {
      q.pop += dt;
      if (!q.on && t > q.due) { q.on = true; q.pop = 0; }
      if (q.on && q.stage < 3 && t > q.due + (q.stage + 1) * speed) { q.stage++; q.pop = 0; if (Math.random() < 0.3) Au().play('pluck', 0.1, U.rand(-3, 6)); }
    }
  }
  function plants(n, x0, x1, t0, wave, from) {
    const a = [];
    for (let i = 0; i < n; i++) { const x = U.lerp(x0, x1, (i + Math.random() * 0.6) / n); a.push({ x, stage: 0, pop: 0, t: 0, on: false, due: t0 + Math.abs(x - from) / wave }); }
    return a;
  }

  const shots = [
    {
      dur: 7,
      cap: 'FERN won the tournament. She had never heard applause before, and she held her watering can out to catch it, because she thought it was rain.',
      init(S) {
        S.a = new C.Actor(D, 1.6).at(640, 600, 1).snap(K.idle);
        S.crowd = civs.map((c, i) => new C.Actor(C.civ({ rim: c }), 0.9).at(90 + i * 220 + (i > 2 ? 120 : 0), 640, i < 3 ? 1 : -1).snap(PO.stand));
      },
      update(S, t, dt) {
        S.a.pose(t < 1.4 ? K.victory : t < 4.6 ? CATCH : K.idle, 6);
        if (t > 1.2 && !S.c) { S.c = true; Au().play('applause', 0.8); C.confetti(200, 1080, -20, 50); }
        if (t > 4.8 && !S.q) { S.q = true; FX.text(S.a.x + 40, 300, '...it isn\'t wet?', '#ffffff', 32); }
        S.crowd.forEach((c, i) => { c.breathe(i % 2 ? K.victory : PO.stand, t * 3 + i, 2); c.update(dt); });
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#9cc7e8'], [1, '#e8f2e0']]);
        ctx.fillStyle = '#c9c0ad'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        ctx.fillStyle = '#e8e2d2'; ctx.fillRect(520, 600, 240, 40); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(520, 600, 240, 40);
        S.a.draw(ctx);
        S.crowd.forEach((c) => c.draw(ctx));
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'With the Heart of Legends she wished that everywhere that had ever been dry could have one spring, the way her valley did. Just one each. It seemed only fair.',
      init(S) { S.a = new C.Actor(D, 1.4).at(640, 640, 1).snap(HOLD); },
      update(S, t, dt) {
        S.a.pose(t < 3.4 ? HOLD : K.victory, 6);
        if (t > 3.4 && !S.f) { S.f = true; Au().play('chime', 1); FK.leaves(640, 300, 40, 500, true); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#1a2418'; ctx.fillRect(0, 0, 1280, 720);
        const J = S.a.p.J, k = U.clamp((t - 3.4) / 0.6, 0, 1);
        C.bloom(ctx, J.hF.x, J.hF.y - 30, 160 + 420 * k, FK.GREEN_RGB, 0.4 + 0.6 * k);
        S.a.draw(ctx);
        C.heart(ctx, J.hF.x, J.hF.y - 30, 24, t, FK.GREEN_RGB);
        C.fx(ctx);
        C.wash(ctx, '230,255,220', t > 3.4 && t < 3.6 ? 0.5 : 0);
      },
    },
    {
      dur: 8,
      cap: 'It came. Deserts that had not seen rain in a thousand years woke up one morning covered in flowers. Nobody knew who to thank, so they thanked everybody.',
      init(S) {
        S.p = plants(26, 20, 1260, 1.2, 500, 640);
        S.civ = new C.Actor(C.civ({ rim: '#c79a3a' }), 1.0).at(1000, 610, -1).snap(PO.stand);
      },
      update(S, t, dt) {
        grow(S.p, t, dt, 640, 0.45);
        S.civ.p.set(t < 2 ? PO.stand : LOOKUP, 6);
        if (t > 4.2 && !S.q) { S.q = true; FX.text(1000, 380, 'THANK YOU?', '#ffffff', 34); }
        S.civ.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#f2c98a'], [1, '#fbe8c4']]);
        ctx.fillStyle = 'rgba(255,240,190,0.9)'; ctx.beginPath(); ctx.arc(1050, 150, 70, 0, TAU); ctx.fill();
        // dunes
        ctx.fillStyle = '#e2b877'; ctx.beginPath(); ctx.moveTo(0, 520);
        for (let x = 0; x <= 1280; x += 40) ctx.lineTo(x, 520 + Math.sin(x * 0.006) * 40);
        ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.fill();
        const g = U.clamp((t - 1) / 3, 0, 1);
        ctx.fillStyle = '#d9a75e'; ctx.fillRect(0, 610, 1280, 110);
        // the green coming out across the sand from the middle
        ctx.fillStyle = 'rgba(120,190,80,0.75)'; ctx.fillRect(640 - g * 700, 610, g * 1400, 110);
        ctx.fillStyle = INK; ctx.fillRect(0, 608, 1280, 4);
        // a cactus, blooming
        ctx.fillStyle = '#5a9a4a'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(240, 460, 30, 150, 14); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(206, 500, 24, 60, 12); ctx.fill(); ctx.stroke();
        if (t > 3) { ctx.fillStyle = FK.PINK; ctx.beginPath(); ctx.arc(255, 456, 10 * U.clamp(t - 3, 0, 1), 0, TAU); ctx.fill(); ctx.stroke(); }
        bed(ctx, S.p, 610, t);
        S.civ.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'Then she went home to the valley below Mount Kog. Grudu cuts the terraces, and she plants them. He says she talks too much. He has started talking back.',
      init(S) {
        S.g = new C.Actor(GR, 1.2).at(380, 600, 1).snap(GK.idle);
        S.a = new C.Actor(D, 1.0).at(760, 600, -1).snap(K.idle);
        S.p = plants(7, 880, 1240, 0.6, 300, 800);
      },
      update(S, t, dt) {
        grow(S.p, t, dt, 800, 0.5);
        // Grudu lifts a stone into the wall; she waters his feet by mistake
        S.g.p.set(t % 2.4 < 1.2 ? GK.lift : GK.smash, 5);
        if (t % 2.4 < 1.2 && (t - dt) % 2.4 >= 1.2) Au().play('crumble', 0.3);
        S.a.p.set(t < 2.6 ? K.pour : t < 5.2 ? K.victory : K.pour, 6);
        if (t < 2.6 && Math.random() < dt * 20) { const J = S.a.p.J; FK.drops(J.hF.x - 26, J.hF.y + 4, 1, -1); }
        if (t > 2.8 && !S.q) { S.q = true; FX.text(S.a.x, 340, 'and that one\'s a daisy, and that one\'s—', '#ffffff', 24); }
        if (t > 5.4 && !S.r) { S.r = true; FX.text(S.g.x, 300, '...that one is a weed.', '#ffffff', 28); }
        if (t > 6.6 && !S.s) { S.s = true; FX.text(S.a.x, 330, 'WEEDS ARE PEOPLE TOO!', '#ffffff', 28); }
        S.g.update(dt); S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#a9d0ec'], [1, '#e6f2dc']]);
        // Mount Kog, and the river come home
        ctx.fillStyle = '#8a8a7a'; ctx.beginPath(); ctx.moveTo(-40, 560); ctx.lineTo(260, 170); ctx.lineTo(420, 260); ctx.lineTo(620, 560); ctx.fill();
        ctx.fillStyle = '#6aa0c8'; ctx.beginPath(); ctx.moveTo(250, 250); ctx.quadraticCurveTo(300, 420, 520, 560); ctx.lineTo(560, 560); ctx.quadraticCurveTo(340, 420, 280, 250); ctx.fill();
        // terraces, green steps up the hill
        for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#7fb85a' : '#6aa64a'; ctx.fillRect(820 + i * 70, 560 - i * 40, 520, 40); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(820 + i * 70, 560 - i * 40, 520, 40); }
        ctx.fillStyle = '#8f7a5c'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        bed(ctx, S.p, 600, t);
        S.g.draw(ctx); S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 10,
      cap: 'Next month will be her first winter. Somebody told her that plants sleep through it. She has made Grudu promise, very seriously, to wake her up for spring.',
      init(S) {
        S.g = new C.Actor(GR, 0.95).at(560, 545, 1, false).snap(SIT);
        S.a = new C.Actor(D, 0.8).at(650, 531, -1, false).snap(SIT);
        S.snow = C.makeFall(90, { color: '#ffffff', speed: 40, sway: 18, alpha: 0.8 });
      },
      update(S, t, dt) {
        S.g.p.set(SIT, 6);
        SL.copyPose(S.a.tmp, SIT); S.a.tmp[0] += U.clamp((t - 5) / 2, 0, 1) * 0.5; S.a.tmp[1] += U.clamp((t - 5) / 2, 0, 1) * 0.6; S.a.p.set(S.a.tmp, 4);
        if (t > 2.2 && !S.q) { S.q = true; FX.text(650, 330, 'promise?', '#ffffff', 26); }
        if (t > 3.8 && !S.r) { S.r = true; FX.text(560, 320, 'Promise.', '#ffffff', 26); }
        S.g.update(dt); S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#1d2236'], [0.6, '#34405e'], [1, '#56607c']]);
        Art.stars(ctx, 33, 70, t, 0, 1280, 0, 260);
        ctx.fillStyle = '#26303f'; ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 520); ctx.lineTo(420, 480); ctx.lineTo(860, 480); ctx.lineTo(1280, 540); ctx.lineTo(1280, 720); ctx.fill();
        // the rock they sit on
        ctx.fillStyle = '#4a4a52'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(500, 470, 220, 60, 18); ctx.fill(); ctx.stroke();
        S.g.draw(ctx); S.a.draw(ctx);
        C.fall(ctx, S.snow, 0, t);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'fern', title: 'One Spring Each', def: D, music: 'ending', shots };
})();
