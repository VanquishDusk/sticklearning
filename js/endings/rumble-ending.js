/* Stick Legends — RUMBLE champion ending: "Right On Time"
   (he wishes never to be late again. Now the thunder comes first, everywhere, and Volt can't sneak up on anybody) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'rumble'; });
  const VOLT = SL.Roster.find(function (d) { return d.id === 'volt'; });
  if (!D || !VOLT || !SL.RumbleKit) return;
  const K = D.K, VK = VOLT.K, INK = SL.INK, RK = SL.RumbleKit, TAU = Math.PI * 2;
  const HOLD = P(-0.1, -0.3, 2.7, 0.3, -2.5, -0.3, 0.25, -0.15, -0.25, -0.15);
  const LOOKUP = P(-0.2, -0.55, 0.5, 1.3, 0.4, 1.4, 0.2, -0.15, -0.2, -0.1);
  const BRELLA = P(-0.1, -0.3, 2.6, 0.5, 0.4, 1.4, 0.2, -0.15, -0.2, -0.1);
  const WAVE = P(0.0, -0.1, 2.7, 0.6, 0.4, 1.4, 0.2, -0.15, -0.2, -0.1);
  const SLUMP = P(0.35, 0.4, 0.4, 0.3, 0.3, 0.4, 0.3, -0.25, -0.3, -0.15);
  const SEATED = P(0.15, 0.1, 0.5, 1.3, 0.4, 1.4, 1.45, -1.45, 1.35, -1.4);
  const civs = ['#b05a3c', '#5d7f99', '#7c8a4a', '#9a6aa0', '#c79a3a', '#4f8f86'];

  function umbrella(ctx, x, y, r, col, k) {
    if (k <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, 1);
    ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function rain(ctx, t, n, alpha) {
    if (alpha <= 0) return;
    ctx.strokeStyle = 'rgba(170,190,225,' + alpha + ')'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    const r = U.rng(5);
    for (let i = 0; i < n; i++) {
      const sp = 700 + r() * 500, x0 = r() * 1500 - 100, y0 = r() * 760;
      const y = (y0 + t * sp) % 760 - 20, x = ((x0 + t * sp * 0.15) % 1500 + 1500) % 1500 - 110;
      ctx.moveTo(x, y); ctx.lineTo(x + 3, y + 18);
    }
    ctx.stroke();
  }
  function clouds(ctx, y, col) {
    ctx.fillStyle = col;
    const r = U.rng(3);
    for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(i * 100 + r() * 40, y + r() * 30, 60 + r() * 40, 0, TAU); ctx.fill(); }
  }
  function street(ctx, y, storm) {
    Art.sky(ctx, [[0, storm ? '#59606e' : '#b9c7d6'], [1, storm ? '#8a909a' : '#e4ecf2']]);
    clouds(ctx, 30, storm ? '#454b57' : '#c9d2dc');
    for (let i = 0; i < 9; i++) C.house(ctx, 60 + i * 150, y, 120, 150 + (i * 37) % 70, ['#c9b7a0', '#b8a89a', '#d4c3a8', '#a99d93'][i % 4], '#8b5a4a', '255,220,140', 0.2);
    ctx.fillStyle = storm ? '#a8a69e' : '#cfc6b6'; ctx.fillRect(0, y, 1280, 720 - y);
    ctx.fillStyle = INK; ctx.fillRect(0, y - 2, 1280, 4);
  }
  /** the late BOOM as a word, shaking */
  function boom(ctx, x, y, t, t0, size) {
    const u = t - t0;
    if (u < 0 || u > 1.2) return;
    ctx.save(); ctx.globalAlpha = Math.min(1, (1.2 - u) * 3);
    ctx.translate(x + U.rand(-4, 4) * (1 - u), y);
    ctx.scale(1 + 0.25 * Math.max(0, 0.2 - u) * 5, 1 + 0.25 * Math.max(0, 0.2 - u) * 5);
    ctx.font = 'italic 900 ' + size + 'px Bangers, Impact, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeText('BOOM!', 0, 0);
    ctx.fillStyle = '#ffffff'; ctx.fillText('BOOM!', 0, 0);
    ctx.restore();
  }

  const shots = [
    {
      dur: 7,
      cap: 'RUMBLE won the tournament. He turned up to the ceremony forty minutes late, and everybody had gone home. They had left the Heart of Legends on the podium for him, with a note.',
      init(S) { S.a = new C.Actor(D, 1.5).at(-80, 600, 1).snap(K.idle); },
      update(S, t, dt) {
        if (S.a.x < 520) S.a.run(dt, 520);
        else S.a.pose(t < 3.4 ? K.listen : t < 4.6 ? K.count : K.point, 7);
        if (S.a.x >= 520 && !S.w) { S.w = true; Au().play('land', 0.6); }
        if (t > 3.4 && !S.q) { S.q = true; FX.text(S.a.x, 330, 'WHAT DID I MISS?', '#ffffff', 40); Au().play('rim', 0.6); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#16161d'; ctx.fillRect(0, 0, 1280, 720);
        C.spot(ctx, 700, -20, 0, 700, 180, '235,240,255', 0.2);
        ctx.fillStyle = '#4a4740'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        // somebody else's confetti, swept into a corner
        const r = U.rng(7);
        for (let i = 0; i < 60; i++) { ctx.fillStyle = ['#e85d4a', '#f2c21b', '#6aa8e8', '#ffffff'][i % 4]; ctx.fillRect(900 + r() * 260, 606 + r() * 20, 5, 3); }
        ctx.fillStyle = '#3c3a46'; ctx.fillRect(620, 540, 160, 60); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(620, 540, 160, 60);
        C.heart(ctx, 700, 510, 18, t, '255,238,150', 0.9);
        ctx.save(); ctx.translate(746, 536); ctx.rotate(0.12); ctx.fillStyle = '#fffaf0'; ctx.fillRect(-14, -10, 28, 20); ctx.strokeRect(-14, -10, 28, 20);
        ctx.fillStyle = INK; ctx.fillRect(-9, -4, 18, 2); ctx.fillRect(-9, 1, 12, 2); ctx.restore();
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'He wished he would never be late for anything ever again. The Heart of Legends rumbled, and THEN it lit up. It had never done it that way round before.',
      init(S) { S.a = new C.Actor(D, 1.3).at(640, 640, 1).snap(HOLD); },
      update(S, t, dt) {
        S.a.pose(t < 3.6 ? HOLD : K.victory, 6);
        if (t > 2.6 && !S.r) { S.r = true; Au().play('thunder', 1); Au().play('rumble', 0.8); }
        if (t > 3.6 && !S.f) { S.f = true; Au().play('zap', 0.8); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.save();
        const sh = t > 2.6 && t < 3.4 ? (3.4 - t) * 14 : 0;
        ctx.translate(U.rand(-sh, sh), U.rand(-sh, sh));
        ctx.fillStyle = '#1b1d26'; ctx.fillRect(-20, -20, 1320, 760);
        const J = S.a.p.J, k = U.clamp((t - 3.6) / 0.5, 0, 1);
        C.bloom(ctx, J.hF.x, J.hF.y - 30, 160 + 380 * k, '255,238,150', 0.4 + 0.6 * k);
        S.a.draw(ctx);
        C.heart(ctx, J.hF.x, J.hF.y - 30, 24, t, '255,238,150');
        ctx.restore();
        boom(ctx, 640, 200, t, 2.6, 90);
        C.fx(ctx);
        C.wash(ctx, '255,255,255', t > 3.6 && t < 3.8 ? 0.6 : 0);
      },
    },
    {
      dur: 8,
      cap: 'Now the thunder comes first, all over the world. People hear it, look up, and get their umbrellas out in good time. Nobody has been caught in the rain since.',
      init(S) {
        S.civ = civs.slice(0, 5).map((c, i) => ({ a: new C.Actor(C.civ({ rim: c }), 1.05).at(150 + i * 240, 620, i % 2 ? -1 : 1).snap(PO.stand), col: c }));
      },
      update(S, t, dt) {
        if (t > 1.2 && !S.b) { S.b = true; Au().play('thunder', 0.9); Au().play('rumble', 0.6); }
        if (t > 4.0 && !S.l) { S.l = true; Au().play('zap', 0.6); }
        S.civ.forEach((c, i) => {
          const tu = 1.6 + i * 0.12, tb = 2.4 + i * 0.15;
          if (t < 1.2) { c.a.walk(dt, 50); if (c.a.x > 1240) c.a.f = -1; if (c.a.x < 40) c.a.f = 1; }
          else c.a.p.set(t < tu ? PO.stand : t < tb ? LOOKUP : BRELLA, 8);
          c.u = U.clamp((t - tb) / 0.3, 0, 1);
          c.a.update(dt);
        });
      },
      draw(ctx, S, t) {
        const sh = t > 1.2 && t < 1.9 ? (1.9 - t) * 10 : 0;
        ctx.save(); ctx.translate(U.rand(-sh, sh), U.rand(-sh, sh));
        street(ctx, 620, t > 1.2);
        S.civ.forEach((c) => { c.a.draw(ctx); const J = c.a.p.J; umbrella(ctx, J.hF.x, J.hF.y - 8, 52, c.col, c.u); if (c.u > 0.5) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(J.hF.x, J.hF.y - 8); ctx.lineTo(J.hF.x, J.hF.y + 10); ctx.stroke(); } });
        if (t > 4.0 && t < 4.3) { ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(980, -10); ctx.lineTo(940, 120); ctx.lineTo(990, 160); ctx.lineTo(930, 330); ctx.stroke(); }
        rain(ctx, t, 220, U.clamp((t - 4.4) / 0.6, 0, 0.8));
        ctx.restore();
        boom(ctx, 640, 180, t, 1.2, 100);
        C.fx(ctx);
        C.wash(ctx, '255,255,255', t > 4.0 && t < 4.15 ? 0.5 : 0);
      },
    },
    {
      dur: 8,
      cap: 'Volt has not managed to surprise anybody since. Wherever he is going, the thunder gets there first and tells them.',
      init(S) {
        S.v = new C.Actor(VOLT, 1.15).at(-200, 620, 1).snap(VK.dash);
        S.p = new C.Actor(C.civ({ rim: '#9a6aa0' }), 1.1).at(900, 620, -1).snap(PO.stand);
        S.r = new C.Actor(D, 1.15).at(-120, 620, 1).snap(K.idle);
      },
      update(S, t, dt) {
        if (t > 0.6 && !S.b) { S.b = true; Au().play('thunder', 0.9); }
        // the neighbour turns round before he's even there
        S.p.p.set(t < 1.1 ? PO.stand : WAVE, 8); if (t > 1.1) S.p.f = -1;
        if (t > 1.4 && !S.h) { S.h = true; FX.text(S.p.x, 380, 'HI, VOLT.', '#ffffff', 34); }
        if (t > 1.6 && t < 2.1) { S.v.x += 1900 * dt; S.v.p.set(VK.dash, 30); if (!S.z) { S.z = true; Au().play('zap', 0.8); } }
        else if (t >= 2.1) { S.v.x = Math.min(S.v.x, 770); S.v.p.set(t < 2.5 ? VK.heroLand : SLUMP, 8); }
        if (t > 4.2 && S.r.x < 560) S.r.walk(dt, 150); else if (t > 4.2) S.r.pose(WAVE, 6);
        S.v.update(dt); S.p.update(dt); S.r.update(dt);
      },
      draw(ctx, S, t) {
        street(ctx, 620, false);
        // the door he was going to knock on
        ctx.fillStyle = '#6a4a3a'; ctx.fillRect(950, 500, 70, 120); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(950, 500, 70, 120);
        if (t > 1.6 && t < 2.1) { ctx.strokeStyle = 'rgba(242,194,27,0.8)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(S.v.x - 300, 560); ctx.lineTo(S.v.x - 20, 560); ctx.stroke(); }
        S.p.draw(ctx); S.v.draw(ctx); S.r.draw(ctx);
        boom(ctx, 900, 230, t, 0.6, 80);
        C.fx(ctx);
      },
    },
    {
      dur: 10,
      cap: 'Some nights they sit on the roof at Storm Peak and watch the storms come in: the light and the sound together, right on time. Volt says it is the most annoying thing that ever happened to him. He hasn\'t asked him to leave.',
      init(S) {
        S.v = new C.Actor(VOLT, 0.95).at(600, 452, 1, false).snap(SEATED);
        S.r = new C.Actor(D, 0.95).at(690, 452, 1, false).snap(SEATED);
        S.bolts = [1.6, 4.4, 7.0];
      },
      update(S, t, dt) {
        for (const b of S.bolts) if (t > b && t - dt <= b) { Au().play('thunder', 0.5); Au().play('zap', 0.3); }
        SL.copyPose(S.r.tmp, SEATED); S.r.tmp[2] += Math.sin(t * 2) * 0.2; S.r.p.set(S.r.tmp, 6);
        S.v.p.set(SEATED, 6);
        S.v.update(dt); S.r.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#0d1020'], [0.6, '#262c45'], [1, '#3a3f5c']]);
        Art.stars(ctx, 21, 80, t, 0, 1280, 0, 260);
        // the storm, far out over the valley: flash and boom together
        let fl = 0;
        for (const b of S.bolts) {
          const u = t - b;
          if (u > 0 && u < 0.25) {
            fl = Math.max(fl, 1 - u / 0.25);
            const x = 200 + ((b * 337) % 900);
            ctx.strokeStyle = 'rgba(255,246,200,' + (1 - u / 0.25) + ')'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(x, 80); ctx.lineTo(x - 20, 170); ctx.lineTo(x + 14, 200); ctx.lineTo(x - 10, 330); ctx.stroke();
          }
        }
        clouds(ctx, 70, 'rgba(60,66,90,0.9)');
        if (fl > 0) C.wash(ctx, '255,246,200', fl * 0.25);
        // the mountain, the village with its lights on, and the tower
        ctx.fillStyle = '#1a1d2a';
        ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 540); ctx.lineTo(380, 470); ctx.lineTo(640, 470); ctx.lineTo(900, 480); ctx.lineTo(1280, 560); ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 6; i++) C.house(ctx, 90 + i * 210 + (i > 2 ? 60 : 0), 640, 110, 90, '#2c3140', '#1b1f2a', '255,220,110', 1);
        ctx.fillStyle = '#2c3140'; ctx.fillRect(560, 452, 170, 18); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(560, 452, 170, 18);
        S.v.draw(ctx); S.r.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'rumble', title: 'Right On Time', def: D, music: 'ending', shots };
})();
