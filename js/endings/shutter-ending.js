/* Stick Legends — SHUTTER champion ending: "The Clear Shot"
   (she wishes every lost photograph home to whoever is in it. Her own wall is four thousand red blurs and one clear picture she won't sell) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'shutter'; });
  const SI = SL.Roster.find(function (d) { return d.id === 'sikle'; });
  if (!D || !SI || !SL.ShutterKit) return;
  const K = D.K, INK = SL.INK, SK = SL.ShutterKit, TAU = Math.PI * 2;
  const HOLD = P(-0.1, -0.3, 2.7, 0.3, -2.5, -0.3, 0.25, -0.15, -0.25, -0.15);
  const HIDE = P(0.15, 0.2, 1.35, 2.15, 1.2, 2.2, 0.3, -0.25, -0.3, -0.15);
  const AWK = P(0.05, 0.15, 0.2, 0.6, 0.1, 0.7, 0.25, -0.15, -0.3, -0.1);
  const STEP = P(0.25, 0.2, 0.3, 0.6, 0.2, 0.7, 1.45, -1.45, 1.35, -1.4);
  const LOOK = P(0.25, 0.35, 0.9, 1.1, 0.8, 1.1, 1.45, -1.45, 1.35, -1.4);
  const KIDSHOOT = P(0.05, 0.05, 1.35, 2.15, 1.2, 2.2, 0.3, -0.25, -0.3, -0.15);

  /** a photo of a red blur: what eleven years of trying to photograph Sikle looks like */
  function blur(ctx, x, y, w, h, seed) {
    const r = U.rng(seed);
    ctx.fillStyle = r() < 0.5 ? '#e9e3d6' : '#dcd6ca'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(190,40,40,0.75)';
    const yy = y + h * (0.3 + r() * 0.4), x0 = x + r() * w * 0.4;
    ctx.fillRect(x0, yy - 2, w * (0.4 + r() * 0.5), 3 + r() * 3);
    ctx.fillStyle = 'rgba(190,40,40,0.35)'; ctx.fillRect(x0 - 4, yy - 5, w * 0.6, 9);
    ctx.strokeStyle = 'rgba(28,27,31,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
  }
  /** a clear photo of Sikle, standing still, looking right at the camera */
  function clear(ctx, x, y, w, h, t) {
    ctx.fillStyle = '#fbfaf5'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillRect(x - 6, y - 6, w + 12, h + 22); ctx.strokeRect(x - 6, y - 6, w + 12, h + 22);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = '#d9d2c4'; ctx.fillRect(x, y, w, h);
    SL.UI.portrait(ctx, SI, x + w / 2, y + h * 0.6, w * 0.36, t, false);
    ctx.restore();
    ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
  }
  /** the press pit at the edge of a stage: cameras going off */
  function pops(S, dt, rate) {
    S.pops = (S.pops || []).filter((q) => (q.t += dt) < q.life);
    if (Math.random() < dt * rate) { S.pops.push({ x: U.rand(40, 1240), y: U.rand(560, 700), r: U.rand(30, 80), t: 0, life: U.rand(0.12, 0.25) }); if (Math.random() < 0.4) Au().play('shutter', U.rand(0.15, 0.35)); }
  }
  function drawPops(ctx, S) {
    for (const q of S.pops || []) {
      const a = 1 - q.t / q.life;
      ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,248,225,0.55)'); g.addColorStop(1, 'rgba(255,248,225,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  const shots = [
    {
      dur: 7,
      cap: 'SHUTTER won the tournament. For once every camera in the stadium was pointed at her. She had never been on that side of the lens, and she had no idea what to do with her hands.',
      init(S) { S.a = new C.Actor(D, 1.6).at(640, 560, 1).snap(K.idle); },
      update(S, t, dt) {
        pops(S, dt, t < 5.5 ? 26 : 6);
        if (t > 0.6 && !S.c) { S.c = true; Au().play('applause', 0.7); }
        S.a.pose(t < 2 ? K.idle : t < 3.6 ? AWK : HIDE, 6);
        if (t > 4.1 && !S.k) { S.k = true; S.a.p.fx.flash = 1; Au().play('flashpop', 0.8); FX.text(720, 230, '...say cheese?', '#ffffff', 28); }
        if (S.a.p.fx.flash > 0) S.a.p.fx.flash = Math.max(0, S.a.p.fx.flash - dt * 3);
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#1c1830'], [0.6, '#2c2446'], [1, '#3b2f57']]);
        Art.crowd(ctx, 5, -20, 1300, 470, 4, t, 0.8, ['#1d1728', '#241c32', '#2c223c', '#33284a']);
        ctx.fillStyle = '#c9c0ad'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        ctx.fillStyle = '#e8e2d2'; ctx.fillRect(520, 560, 240, 40); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(520, 560, 240, 40);
        S.a.draw(ctx);
        drawPops(ctx, S);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'With the Heart of Legends she wished that every photograph that had ever been lost (in fires, in floods, down the backs of drawers) would turn up again on the doorstep of whoever was in it.',
      init(S) { S.a = new C.Actor(D, 1.4).at(640, 640, 1).snap(HOLD); },
      update(S, t, dt) {
        S.a.pose(t < 3.4 ? HOLD : K.victory, 6);
        if (t > 3.4 && !S.f) { S.f = true; Au().play('flashpop', 1); Au().play('chime', 0.8); SK.sparkle(640, 300, 40, 500, 1); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#1e1414'; ctx.fillRect(0, 0, 1280, 720);
        const J = S.a.p.J, k = U.clamp((t - 3.4) / 0.6, 0, 1);
        C.bloom(ctx, J.hF.x, J.hF.y - 30, 160 + 420 * k, SK.CORAL_RGB, 0.4 + 0.6 * k);
        S.a.draw(ctx);
        C.heart(ctx, J.hF.x, J.hF.y - 30, 24, t, SK.CORAL_RGB);
        C.fx(ctx);
        C.wash(ctx, '255,250,235', t > 3.4 && t < 3.6 ? 0.6 : 0);
      },
    },
    {
      dur: 8,
      cap: 'Millions of them. Weddings. First days at school. Dogs that had been gone for years. All over the world, people sat down on their front steps and cried at pictures of themselves.',
      init(S) {
        S.a = new C.Actor(C.civ({ rim: '#5d7f99' }), 1.3).at(470, 600, 1, false).snap(STEP);
        S.b = new C.Actor(C.civ({ rim: '#c79a3a' }), 1.0).at(900, 600, -1, false).snap(STEP);
        const r = U.rng(9);
        S.falls = []; for (let i = 0; i < 34; i++) S.falls.push({ x: r() * 1280, y: -60 - r() * 900, v: 50 + r() * 60, rot: r() * 6, vr: (r() - 0.5) * 2, seed: (r() * 1e4) | 0, sw: r() * 6 });
      },
      update(S, t, dt) {
        for (const q of S.falls) { q.y += q.v * dt; q.rot += q.vr * dt; if (q.y > 560) { q.y = 560; q.v = 0; q.vr = 0; } }
        S.a.p.set(t < 2.4 ? STEP : LOOK, 4);
        S.b.p.set(t < 3.6 ? STEP : LOOK, 4);
        if (t > 5.0 && !S.q) { S.q = true; FX.text(470, 330, 'that\'s my mum...', '#ffffff', 26); }
        S.a.update(dt); S.b.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#f2c9a0'], [1, '#f7e2c8']]);
        // a terrace of front doors
        for (let i = 0; i < 5; i++) {
          const x = i * 270 - 20;
          ctx.fillStyle = ['#b9867a', '#9fa7b3', '#c4a77c', '#a3b59a', '#b8949e'][i]; ctx.fillRect(x, 220, 260, 340);
          ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, 220, 260, 340);
          ctx.fillStyle = '#5a3d34'; ctx.fillRect(x + 90, 400, 70, 140); ctx.strokeRect(x + 90, 400, 70, 140);
          ctx.fillStyle = '#d9d2c4'; ctx.fillRect(x + 70, 540, 110, 20); ctx.strokeRect(x + 70, 540, 110, 20);
          ctx.fillStyle = '#e9e4d8'; ctx.fillRect(x + 40, 270, 60, 70); ctx.fillRect(x + 160, 270, 60, 70); ctx.strokeRect(x + 40, 270, 60, 70); ctx.strokeRect(x + 160, 270, 60, 70);
        }
        ctx.fillStyle = '#8f8a80'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        // photographs, coming down like snow
        for (const q of S.falls) {
          ctx.save(); ctx.translate(q.x + Math.sin(t + q.sw) * 14, q.y); ctx.rotate(q.rot);
          ctx.fillStyle = '#fbfaf5'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.fillRect(-11, -13, 22, 26); ctx.strokeRect(-11, -13, 22, 26);
          const r = U.rng(q.seed); ctx.fillStyle = ['#7fa8c9', '#c98f7f', '#9ec48f', '#d8c27a'][(r() * 4) | 0]; ctx.fillRect(-8, -10, 16, 16);
          ctx.restore();
        }
        S.a.draw(ctx); S.b.draw(ctx);
        if (t > 2.4) { const J = S.a.J; SK.polaroid(ctx, J.hF.x + 4, J.hF.y - 16, 26, null, 1, t, -0.1); }
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'Her flat is still one whole wall of red blurs: four thousand of them, floor to ceiling. In the middle there is one clear one. Sikle on the podium, standing still for once, looking right at her.',
      init(S) { S.a = new C.Actor(D, 1.3).at(300, 640, 1).snap(K.idle); S.z = 1; },
      update(S, t, dt) {
        S.a.pose(t < 3 ? K.idle : K.hold, 4);
        S.z = 1 + U.ease.inOut(U.clamp((t - 2.5) / 4.5, 0, 1)) * 0.9;
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.save();
        C.cam(ctx, U.lerp(640, 700, (S.z - 1) / 0.9), U.lerp(360, 300, (S.z - 1) / 0.9), S.z);
        ctx.fillStyle = '#d8cdb8'; ctx.fillRect(-200, -200, 1700, 1100);
        ctx.fillStyle = '#8a6f56'; ctx.fillRect(-200, 640, 1700, 300); ctx.fillStyle = INK; ctx.fillRect(-200, 638, 1700, 4);
        // the wall
        let n = 0;
        for (let y = 40; y < 600; y += 34) for (let x = 420; x < 1260; x += 40) { n++; if (Math.abs(x - 700) < 70 && Math.abs(y - 300) < 76) continue; blur(ctx, x, y, 34, 28, n); }
        clear(ctx, 650, 238, 100, 112, t);
        S.a.draw(ctx);
        ctx.restore();
        C.fx(ctx);
      },
    },
    {
      dur: 10,
      cap: 'Every paper in the country offered to buy it, and she said no. It isn\'t news, she said. It\'s just somebody standing still. Then a kid at the gate asked to take her picture. It came out blurry. She\'s keeping it.',
      init(S) {
        S.a = new C.Actor(D, 1.4).at(820, 600, -1).snap(K.idle);
        S.k = new C.Actor(C.civ({ rim: '#4f8f86', width: 4 }), 0.85).at(400, 600, 1).snap(PO.stand);
      },
      update(S, t, dt) {
        S.a.pose(t < 1.6 ? K.idle : t < 5 ? AWK : K.hold, 5);
        S.k.p.set(t < 1.4 ? PO.stand : t < 5.4 ? KIDSHOOT : PO.stand, 6);
        S.a.p.fx.camB = false;
        if (t > 1.0 && !S.q) { S.q = true; FX.text(400, 400, 'can I take your picture?', '#ffffff', 24); }
        if (t > 3.6 && !S.f) { S.f = true; S.flash = 1; Au().play('flashpop', 0.8); Au().play('shutter', 0.8); }
        if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 2.5);
        if (t > 5) S.a.p.fx.camB = true;
        if (t > 6.4 && !S.r) { S.r = true; FX.text(820, 330, '...perfect.', '#ffffff', 30); }
        S.a.update(dt); S.k.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#8fb8dc'], [1, '#e8eef0']]);
        // the stadium gate behind them
        ctx.fillStyle = '#b8b0a2'; ctx.fillRect(200, 200, 880, 400); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(200, 200, 880, 400);
        ctx.fillStyle = '#4a4552'; ctx.beginPath(); ctx.moveTo(520, 600); ctx.lineTo(520, 380); ctx.arc(640, 380, 120, Math.PI, 0); ctx.lineTo(760, 600); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#6b6575'; ctx.lineWidth = 4;
        for (let x = 540; x < 760; x += 28) { ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x, 300); ctx.stroke(); }
        ctx.fillStyle = '#c9c0ad'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        S.k.draw(ctx);
        // the kid has her camera
        if (t > 1.4 && t < 5.4) { const J = S.k.J; SK.camera(ctx, J.hF.x, J.hF.y - 4, 0.85, 1, { flash: S.flash }); }
        S.a.draw(ctx);
        // the picture: a coral smear
        if (t > 5) {
          const J = S.a.J, w = 46, x = J.hF.x - 8, y = J.hF.y - 30;
          SK.polaroid(ctx, x, y, w, null, 1, t, 0.06);
          ctx.save(); ctx.translate(x, y - w * 0.1); ctx.rotate(0.06);
          ctx.fillStyle = 'rgba(228,95,76,0.75)'; ctx.fillRect(-w * 0.34, -3, w * 0.62, 7);
          ctx.fillStyle = 'rgba(228,95,76,0.35)'; ctx.fillRect(-w * 0.38, -7, w * 0.7, 15);
          ctx.fillStyle = 'rgba(239,226,196,0.9)'; ctx.fillRect(-w * 0.22, -13, w * 0.42, 5);
          ctx.restore();
        }
        C.fx(ctx);
        C.wash(ctx, '255,255,255', S.flash > 0 ? S.flash * 0.6 : 0);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'shutter', title: 'The Clear Shot', def: D, music: 'ending', shots };
})();
