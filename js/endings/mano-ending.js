/* Stick Legends — MANO champion ending: "The Borrowed Hands"
   (the fan in the front row takes the Heart of Legends back to the Hollow) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, Art = SL.Art, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'mano'; });
  if (!D || !SL.ManoKit) return;
  const K = D.K, INK = SL.INK, MK = SL.ManoKit;
  const OFFER = P(0.15, 0.1, 2.2, 0.3, 2.0, 0.4, 0.25, -0.2, -0.25, -0.1);
  const SIT = P(0.05, 0.0, 1.4, 1.0, 1.3, 1.1, 1.5, -1.45, 1.4, -1.35);
  const SITCLAP = P(0.05, -0.15, 1.5, 0.95, 1.35, 1.1, 1.5, -1.45, 1.4, -1.35);
  const LOOKUP = P(-0.2, -0.6, 1.9, 0.5, 1.7, 0.6, 0.25, -0.2, -0.25, -0.1);

  const art = () => SL.Bosses && SL.Bosses.art;
  /** an actor's gloves: pose and size (there's no fight to set them) */
  function gloves(A, pose, k) { const fx = A.p.fx; fx.gpF = fx.gpB = pose; fx.gF = fx.gB = k; }
  function eyes(ctx, x, y, s, t, blink, lx, ly, a, glow) {
    const A = art();
    if (!A) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.translate(x, y); ctx.scale(s, s);
    A.drawEyes(ctx, { t, phase2: false, gloat: 0, stagT: 0, dying: 0, f: { state: 'idle' }, e: { x: 0, y: 0, lx, ly, blink, flash: 0, glow: glow || 0, shake: 0 } });
    ctx.restore();
  }
  /** the Hollow: a pale violet void with slow rings */
  function hollow(ctx, t, dim) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, dim ? '#bfb4d8' : '#e4dcf0'); g.addColorStop(0.7, dim ? '#d9d3e4' : '#f5f2f8');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    ctx.save(); ctx.strokeStyle = 'rgba(122,92,255,0.18)';
    for (let i = 0; i < 4; i++) {
      ctx.lineWidth = 6 - i; ctx.setLineDash([40 + i * 10, 26]); ctx.lineDashOffset = t * (12 + i * 6) * (i % 2 ? -1 : 1);
      ctx.beginPath(); ctx.ellipse(640, 300, 260 + i * 90, 120 + i * 40, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = dim ? '#cfc7de' : '#e9e4f2'; ctx.fillRect(0, 580, 1280, 140);
    ctx.fillStyle = INK; ctx.fillRect(0, 578, 1280, 4);
  }

  const shots = [
    {
      dur: 7,
      cap: 'MANO won the tournament. He had watched every tournament there ever was from the front row. This was the first one he watched from the middle of the ring.',
      init(S) { S.a = new C.Actor(D, 1.6).at(640, 580, 1).snap(K.hold); },
      update(S, t, dt) {
        if (t > 0.4 && !S.c) { S.c = true; Au().play('applause', 0.8); }
        gloves(S.a, 'open', 1.5);
        S.a.pose(t < 2.2 ? K.hold : OFFER, 8); S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#2b2650'], [1, '#5a527f']]);
        Art.crowd(ctx, 33, -20, 1300, 480, 4, t, 1, ['#3a3460', '#463f7a', '#524a86', '#5e5694']);
        ctx.fillStyle = '#6b6590'; ctx.fillRect(0, 580, 1280, 140); ctx.fillStyle = INK; ctx.fillRect(0, 578, 1280, 4);
        C.bloom(ctx, 640, 420, 300, '214,200,255', 0.3);
        S.a.draw(ctx);
        const J = S.a.p.J;
        C.heart(ctx, (J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) - 30, 18, t, '150,120,255', 1);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', t > 6 ? (t - 6) : 0);
      },
    },
    {
      dur: 8,
      cap: 'He didn\'t keep it. He carried the Heart of Legends back to the Hollow, where the Bearer had fallen. The eyes were still there, drifting, shut.',
      init(S) { S.a = new C.Actor(D, 1.3).at(-80, 580, 1).snap(K.hold); },
      update(S, t, dt) {
        gloves(S.a, 'open', 1.3);
        if (S.a.x < 470) S.a.walk(dt, 130); else S.a.pose(K.hold, 8);
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        hollow(ctx, t, true);
        eyes(ctx, 760, 300 + Math.sin(t * 0.8) * 10, 0.8, t, 1, 0, 0, 0.75);
        S.a.draw(ctx);
        const J = S.a.p.J;
        C.heart(ctx, (J.hF.x + J.hB.x) / 2 + 6, Math.min(J.hF.y, J.hB.y) - 22, 14, t, '150,120,255', 1);
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'He held the gloves up to give them back. The eyes opened. They looked at the Heart, and at the gloves, for a long time. Then they looked at him.',
      init(S) { S.a = new C.Actor(D, 1.4).at(470, 580, 1).snap(K.hold); S.hy = 0; },
      update(S, t, dt) {
        gloves(S.a, 'open', 1.4);
        S.a.breathe(t < 2 ? K.hold : t < 6.5 ? OFFER : LOOKUP, t, 0.4); S.a.update(dt);
        if (t > 2.5 && !S.c) { S.c = true; Au().play('chime', 0.6); }
        if (t > 4.6 && !S.d) { S.d = true; Au().play('bell', 0.4); }
      },
      draw(ctx, S, t) {
        hollow(ctx, t, t < 4);
        const blink = 1 - U.clamp((t - 3.4) / 1.2, 0, 1);
        const lx = t < 6.5 ? 0 : -0.7, ly = t < 6.5 ? 0.2 : 0.8;
        const rise = U.clamp((t - 2) / 2.5, 0, 1);
        eyes(ctx, 760, 300 + Math.sin(t * 0.8) * 10, 0.8, t, blink, lx, ly, 0.75 + 0.25 * rise, t > 4.6 && t < 6.5 ? 0.5 : 0);
        S.a.draw(ctx);
        // the Heart floats up out of his hands, toward the eyes
        const J = S.a.p.J, hx = (J.hF.x + J.hB.x) / 2, hy = Math.min(J.hF.y, J.hB.y) - 26;
        C.heart(ctx, U.lerp(hx, 700, U.ease.inOut(rise)), U.lerp(hy, 420, U.ease.inOut(rise)), 16, t, '150,120,255', 1);
        C.fx(ctx);
      },
    },
    {
      dur: 11,
      cap: 'They let him keep the gloves. Now, in the front row of every tournament, there are two seats with his name on them, and one of them is very big. Nobody claps louder.',
      init(S) { S.a = new C.Actor(D, 1.2).at(520, 556, 1).snap(SIT); },
      update(S, t, dt) {
        const clap = Math.floor(t * 5) % 2;
        gloves(S.a, 'open', 1.3);
        S.a.pose(clap ? SITCLAP : SIT, 30); S.a.update(dt);
        if (Math.floor(t * 5) !== S.k) { S.k = Math.floor(t * 5); if (S.k % 2) Au().play('palm', 0.25); }
        if (t > 0.3 && !S.c) { S.c = true; Au().play('applause', 0.7); }
        if (Math.random() < dt * 3) MK.stars(800, 370, 3, 120);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#f2c98a'], [1, '#fbe6c4']]);
        // the arena below, a match going on
        ctx.fillStyle = '#d9cfb8'; ctx.fillRect(0, 300, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 298, 1280, 3);
        Art.crowd(ctx, 7, -20, 1300, 470, 2, t, 0.8, ['#c89a6a', '#b58658', '#d6aa7a', '#a87a4e']);
        // the front row: a bench, a little seat and a very big one
        ctx.fillStyle = '#8a6a44'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.fillRect(300, 520, 680, 16); ctx.strokeRect(300, 520, 680, 16);
        ctx.fillRect(320, 536, 12, 184); ctx.fillRect(948, 536, 12, 184);
        // the big one: the eyes, and a giant pair of gloves clapping
        const A = art(), clap = Math.floor(t * 5) % 2;
        eyes(ctx, 800, 230 + Math.sin(t * 1.3) * 6, 0.62, t, (t % 5) > 4.85 ? 1 : 0, -0.1, 0.6, 1);
        if (A) for (const sd of [-1, 1]) A.drawGlove(ctx, { side: sd, x: 800 + sd * (clap ? 52 : 92), y: 400, rot: sd * (clap ? -1.25 : -1.0), pose: 'open', sc: 0.7 }, false);
        S.a.draw(ctx);
        // the seat card
        ctx.fillStyle = '#ffffff'; ctx.fillRect(470, 542, 110, 26); ctx.strokeRect(470, 542, 110, 26);
        ctx.fillRect(740, 542, 120, 26); ctx.strokeRect(740, 542, 120, 26);
        ctx.fillStyle = INK; ctx.font = '700 16px ' + SL.UI.FONT2; ctx.textAlign = 'center';
        ctx.fillText('MANO', 525, 561); ctx.fillText('MANO (+1)', 800, 561);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 9.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'mano', title: 'The Borrowed Hands', def: D, music: 'ending', shots };
})();
