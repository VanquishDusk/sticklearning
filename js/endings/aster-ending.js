/* Stick Legends — ASTER champion ending: "The Shape in the Stars"
   (the constellation Orbit fell out of puts the Heart of Legends in the hole Orbit left, and goes home) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'aster'; });
  const OR = SL.Roster.find(function (d) { return d.id === 'orbit'; });
  if (!D || !OR || !SL.AsterKit) return;
  const K = D.K, INK = SL.INK, AK = SL.AsterKit, TAU = Math.PI * 2;
  const HOLD = P(-0.1, -0.3, 2.7, 0.3, 2.5, 0.4, 0.25, -0.15, -0.25, -0.15);
  const PLACE = P(0.1, 0.3, 0.9, 1.9, 0.8, 2.0, 0.25, -0.15, -0.25, -0.15);
  const WAVE = P(-0.05, -0.45, 2.9, 0.5, 0.3, 0.4, 0.2, -0.1, -0.2, -0.1);
  const LOOKUP = P(-0.15, -0.6, 0.2, 0.2, -0.2, 0.2, 0.15, -0.1, -0.12, -0.05);

  /** a stickman drawn in stars across the sky, from a (big, invisible) puppet */
  const LINES = [['head', 'neck'], ['neck', 'hip'], ['sh', 'eF'], ['eF', 'hF'], ['sh', 'eB'], ['eB', 'hB'], ['hip', 'kF'], ['kF', 'fF'], ['hip', 'kB'], ['kB', 'fB']];
  function skyFigure(ctx, A, a, t, heart) {
    const J = A.p.J;
    for (const [p, q] of LINES) AK.starLine(ctx, J[p].x, J[p].y, J[q].x, J[q].y, a * 0.45, 2);
    let i = 0;
    for (const k of ['sh', 'eF', 'hF', 'eB', 'hB', 'hip', 'kF', 'fF', 'kB', 'fB']) { i++; AK.drawStar(ctx, J[k].x, J[k].y, 7 * (0.85 + 0.15 * Math.sin(t * 2 + i)), a, AK.STAR_RGB, t * 0.2 + i); }
    AK.drawStar(ctx, J.head.x, J.head.y, 12 * (0.9 + 0.1 * Math.sin(t * 1.5)), a, AK.STAR_RGB, t * 0.15);
    const cx = U.lerp(J.neck.x, J.hip.x, 0.32), cy = U.lerp(J.neck.y, J.hip.y, 0.32);
    if (heart) AK.drawStar(ctx, cx, cy, 11 * (0.9 + 0.1 * Math.sin(t * 4)), a * heart, AK.HEART_RGB, t * 0.3);
    else { ctx.save(); ctx.globalAlpha = a * 0.6; ctx.strokeStyle = 'rgba(214,226,255,0.8)'; ctx.lineWidth = 2; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(cx, cy, 12, 0, TAU); ctx.stroke(); ctx.restore(); }
  }
  function night(ctx, t, a) {
    Art.sky(ctx, [[0, '#070a1e'], [0.6, '#121a3d'], [1, '#1d2752']]);
    Art.stars(ctx, 13, 180, t, 0, 1280, 0, 560);
    if (a) { ctx.fillStyle = 'rgba(7,10,30,' + a + ')'; ctx.fillRect(0, 0, 1280, 720); }
  }
  /** the city skyline, with its lights going out from left to right (out: 0..1) */
  function city(ctx, out, y) {
    const r = U.rng(4);
    for (let i = 0; i < 14; i++) {
      const w = 70 + r() * 40, h = 90 + r() * 170, x = i * 96 - 20;
      ctx.fillStyle = '#0d1026'; ctx.fillRect(x, y - h, w, h);
      for (let wy = y - h + 14; wy < y - 16; wy += 26) for (let wx = x + 10; wx < x + w - 14; wx += 22) {
        const lit = r() < 0.55 && x / 1280 > out;
        if (lit) { ctx.fillStyle = 'rgba(255,214,120,0.85)'; ctx.fillRect(wx, wy, 10, 12); }
      }
    }
    ctx.fillStyle = '#080a1a'; ctx.fillRect(0, y, 1280, 720 - y);
  }

  const shots = [
    {
      dur: 7,
      cap: 'ASTER won the tournament. When the crowd asked where she had come from, she just pointed up. There was a hole in the middle of her chest, exactly the shape of a star.',
      init(S) { S.a = new C.Actor(D, 1.6).at(640, 560, 1).snap(K.idle); },
      update(S, t, dt) {
        if (t > 0.6 && !S.c) { S.c = true; Au().play('applause', 0.7); }
        S.a.pose(t < 2.6 ? K.idle : K.reach, 5);
        if (t > 2.8 && !S.q) { S.q = true; Au().play('chime', 0.6); FX.text(760, 210, 'Up there.', '#dfe6ff', 28); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        night(ctx, t);
        Art.crowd(ctx, 7, -20, 1300, 470, 4, t, 0.7, ['#121735', '#171d40', '#1c2449', '#222b55']);
        ctx.fillStyle = '#2a2f4a'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'Years ago a star fell out of her and landed in somebody\'s back garden. It grew up into Orbit. The night Orbit switched the city lights off and everybody looked up, she could finally see all the way down.',
      init(S) {
        S.big = new C.Actor(D, 5.2).at(700, 560, -1).snap(K.idle);
        S.o = new C.Actor(OR, 0.7).at(250, 470, 1).snap(LOOKUP);
      },
      update(S, t, dt) {
        // as the last lights go out she leans down to look
        const lean = U.ease.inOut(U.clamp((t - 4.5) / 2.5, 0, 1));
        const p = K.idle.slice(); p[0] = -0.02 + lean * 0.55; p[1] = -0.12 + lean * 0.5;
        S.big.p.set(p, 3);
        S.o.p.set(LOOKUP, 4);
        if (t > 5.5 && !S.c) { S.c = true; Au().play('chime', 0.7); }
        S.big.update(dt); S.o.update(dt);
      },
      draw(ctx, S, t) {
        night(ctx, t);
        const out = U.clamp((t - 0.5) / 4, 0, 1.1);
        skyFigure(ctx, S.big, 0.25 + 0.75 * U.clamp(out, 0, 1), t, 0);
        city(ctx, out, 560);
        // the rooftop Orbit stands on
        ctx.fillStyle = '#0d1026'; ctx.fillRect(170, 470, 170, 250); ctx.strokeStyle = '#1f2550'; ctx.lineWidth = 3; ctx.strokeRect(170, 470, 170, 250);
        S.o.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'With the Heart of Legends she did not wish for anything. She just put it in the hole where her star used to be. It fit.',
      init(S) { S.a = new C.Actor(D, 1.5).at(640, 640, 1).snap(HOLD); S.h = 0; },
      update(S, t, dt) {
        S.a.pose(t < 3 ? HOLD : PLACE, 4);
        if (t > 4.2) { S.h = Math.min(1, S.h + dt * 1.2); S.a.p.fx.heart = S.h; }
        if (t > 4.2 && !S.f) { S.f = true; Au().play('chime', 1); AK.sparkle(640, 360, 30, 400, 1); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#080b20'; ctx.fillRect(0, 0, 1280, 720);
        Art.stars(ctx, 21, 90, t, 0, 1280, 0, 720);
        const J = S.a.p.J, cx = U.lerp(J.neck.x, J.hip.x, 0.32), cy = U.lerp(J.neck.y, J.hip.y, 0.32);
        const k = U.clamp((t - 3) / 1.2, 0, 1), hx = U.lerp((J.hF.x + J.hB.x) / 2, cx, U.ease.inOut(k)), hy = U.lerp((J.hF.y + J.hB.y) / 2 - 30, cy, U.ease.inOut(k));
        C.bloom(ctx, hx, hy, 160 + 300 * S.h, AK.HEART_RGB, 0.3 + 0.5 * S.h);
        S.a.draw(ctx);
        if (S.h < 1) C.heart(ctx, hx, hy, 22 * (1 - S.h * 0.7), t, AK.HEART_RGB, 1 - S.h);
        C.fx(ctx);
        C.wash(ctx, '255,220,230', t > 4.2 && t < 4.4 ? 0.5 : 0);
      },
    },
    {
      dur: 10,
      cap: 'Then she went home. Look up on a clear night, and you\'ll find her: a stickman in stars, with a red one in the middle. Orbit waves at her most nights. She waves back.',
      init(S) {
        S.big = new C.Actor(D, 4.6).at(760, 520, -1).snap(K.idle);
        S.o = new C.Actor(OR, 0.75).at(260, 520, 1).snap(LOOKUP);
      },
      update(S, t, dt) {
        S.o.p.set(t > 3 && t < 7 ? WAVE : LOOKUP, 4);
        S.big.p.set(t > 4.5 && t < 8.5 ? WAVE : K.idle, 2);
        S.big.update(dt); S.o.update(dt);
      },
      draw(ctx, S, t) {
        night(ctx, t);
        skyFigure(ctx, S.big, 1, t, 1);
        ctx.fillStyle = '#0a0d22'; ctx.beginPath(); ctx.moveTo(0, 560); ctx.quadraticCurveTo(320, 500, 700, 560); ctx.quadraticCurveTo(1000, 600, 1280, 540); ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
        S.o.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'aster', title: 'The Shape in the Stars', def: D, music: 'ending', shots };
})();
