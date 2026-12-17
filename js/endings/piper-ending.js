/* Stick Legends — PIPER champion ending: "The Charmer"
   (the street musician plays the Heart of Legends down to the Sunken Floor) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, Art = SL.Art, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'piper'; });
  if (!D || !SL.PiperKit) return;
  const K = D.K, INK = SL.INK, PK = SL.PiperKit;
  const HOLD = P(0.1, 0.1, 1.2, 1.3, 1.0, 1.4, 0.25, -0.2, -0.25, -0.1);
  const PAT = P(0.3, 0.2, 1.4, 0.2, 0.6, 1.6, 0.3, -0.3, -0.3, -0.2);
  const coil = () => SL.Bosses && SL.Bosses.art && SL.Bosses.art.coil;

  function play(A, on) { A.p.fx.play = on ? 1 : 0; }
  /** the Sunken Floor: a pale green hollow, stone spires far off */
  function sunken(ctx, t, dim) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, dim ? '#a9bdb2' : '#d6e4da'); g.addColorStop(0.72, dim ? '#c9cfc3' : '#f3f1e9');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = dim ? '#9fb3a8' : '#c3d3c8';
    for (let i = 0; i < 9; i++) {
      const x = i * 160 + 40, h = 160 + ((i * 7919) % 200);
      ctx.beginPath(); ctx.moveTo(x - 50, 580); ctx.lineTo(x - 20, 580 - h); ctx.lineTo(x - 4, 580 - h - 26); ctx.lineTo(x + 16, 580 - h * 0.8); ctx.lineTo(x + 50, 580); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = dim ? '#b7b6a6' : '#e6e1d0'; ctx.fillRect(0, 580, 1280, 140);
    ctx.fillStyle = INK; ctx.fillRect(0, 578, 1280, 4);
  }
  /** THE COIL, drawn with the ground line at y = 580 */
  function drawCoil(ctx, S, t) {
    const A = coil();
    if (!A || !S.tr) return;
    ctx.save(); ctx.translate(0, 580);
    A.drawSerpent(ctx, S.tr.layout(S.segs || (S.segs = [])), { x: S.H.x, y: S.H.y, ang: S.H.ang, jaw: S.H.jaw || 0, tongue: S.H.tongue || 0, eye: S.H.eye || 'open', t, glow: S.H.glow || 0 }, { t });
    ctx.restore();
  }

  const shots = [
    {
      dur: 7,
      cap: 'PIPER won the tournament. For years she had played her pipe outside the arena for coins. This time the crowd came out to hear her.',
      init(S) { S.a = new C.Actor(D, 1.6).at(640, 580, 1).snap(HOLD); },
      update(S, t, dt) {
        if (t > 0.4 && !S.c) { S.c = true; Au().play('cheer', 0.8); }
        play(S.a, t > 2.4);
        S.a.pose(t < 2.4 ? HOLD : (Math.floor(t * 3) % 2 ? K.play : K.sway), 8); S.a.update(dt);
        if (t > 2.4 && Math.random() < dt * 4) PK.notes(700, 400, 1, 90, 0);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#173a36'], [1, '#2f6f68']]);
        Art.crowd(ctx, 21, -20, 1300, 480, 4, t, 1, ['#24524c', '#2c5f58', '#356c64', '#3f7a70']);
        ctx.fillStyle = '#4f7d74'; ctx.fillRect(0, 580, 1280, 140); ctx.fillStyle = INK; ctx.fillRect(0, 578, 1280, 4);
        C.bloom(ctx, 640, 420, 300, '190,236,222', 0.3);
        S.a.draw(ctx);
        const J = S.a.p.J;
        if (t < 2.4) C.heart(ctx, (J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) - 30, 18, t, '64,168,148', 1);
        else C.heart(ctx, 640, 300 - Math.sin(t) * 6, 18, t, '64,168,148', 1);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', t > 6 ? (t - 6) : 0);
      },
    },
    {
      dur: 8,
      cap: 'She took the Heart of Legends down to the Sunken Floor, where THE COIL had gone under the line and stayed there. She stood at the edge of the hole, and she played.',
      init(S) { S.a = new C.Actor(D, 1.3).at(-80, 580, 1).snap(HOLD); },
      update(S, t, dt) {
        if (S.a.x < 420) { play(S.a, false); S.a.walk(dt, 130); }
        else { play(S.a, true); S.a.pose(Math.floor(t * 2.5) % 2 ? K.play : K.sway, 6); if (!S.s) { S.s = true; Au().play('chime', 0.5); } if (Math.random() < dt * 4) PK.notes(S.a.x + 50, 460, 1, 80, 0); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        sunken(ctx, t, true);
        ctx.fillStyle = 'rgba(28,27,31,0.7)'; ctx.beginPath(); ctx.ellipse(760, 582, 170, 20, 0, 0, Math.PI * 2); ctx.fill();
        S.a.draw(ctx);
        const J = S.a.p.J;
        C.heart(ctx, S.a.x < 420 ? (J.hF.x + J.hB.x) / 2 + 6 : 520, S.a.x < 420 ? Math.min(J.hF.y, J.hB.y) - 22 : 560, 14, t, '64,168,148', 1);
        C.fx(ctx);
      },
    },
    {
      dur: 10,
      cap: 'The floor hummed along. Then, very slowly, the whole of it came up out of the hole, more of it than anyone had ever seen, and it laid its head down on the floor beside her.',
      init(S) {
        S.a = new C.Actor(D, 1.3).at(420, 580, 1).snap(K.play);
        const A = coil();
        S.H = { x: 820, y: 360, ang: -Math.PI / 2, jaw: 0 };
        S.tr = A ? new A.Trail(820, 360, 0, -1) : null;
      },
      update(S, t, dt) {
        const H = S.H;
        play(S.a, t < 6);
        S.a.pose(t < 6 ? (Math.floor(t * 2.5) % 2 ? K.play : K.sway) : PAT, 6); S.a.update(dt);
        if (t < 6 && Math.random() < dt * 4) PK.notes(S.a.x + 50, 460, 1, 80, 0);
        if (t > 1.2 && !S.r) { S.r = true; Au().play('rumble', 0.7); }
        if (t < 3.6) { const u = U.ease.inOut(U.clamp((t - 1.2) / 2.4, 0, 1)); H.x = 820 + Math.sin(u * 3) * 40; H.y = U.lerp(360, -430, u); H.ang = -Math.PI / 2 + Math.sin(t) * 0.1; }
        else { const u = U.ease.inOut(U.clamp((t - 3.6) / 2.4, 0, 1)); H.x = U.lerp(820, 600, u); H.y = U.lerp(-430, -48, u); H.ang = U.lerp(-Math.PI / 2, -Math.PI + 0.12, u); }
        H.tongue = (t % 1.6) < 0.25 ? 1 : 0;
        H.eye = t > 6.4 && t < 9 ? 'shut' : 'open';
        if (S.tr) S.tr.push(H.x, H.y);
        if (t > 6.2 && !S.h) { S.h = true; Au().play('hiss', 0.5); }
      },
      draw(ctx, S, t) {
        sunken(ctx, t, false);
        ctx.fillStyle = 'rgba(28,27,31,0.7)'; ctx.beginPath(); ctx.ellipse(800, 582, 170, 20, 0, 0, Math.PI * 2); ctx.fill();
        drawCoil(ctx, S, t);
        S.a.draw(ctx);
        // the Heart floats over to it, and settles on its brow
        const k = U.ease.inOut(U.clamp((t - 6.3) / 1.6, 0, 1));
        C.heart(ctx, U.lerp(520, S.H.x - 20, k), U.lerp(560, S.H.y + 580 - 70, k), 14, t, '64,168,148', 1);
        C.fx(ctx);
      },
    },
    {
      dur: 11,
      cap: 'Now she plays outside the arena again, every night, with Pip asleep on her shoulders. When she plays, the ground under the whole city hums along, and people come out of their houses to listen.',
      init(S) {
        S.a = new C.Actor(D, 1.3).at(560, 580, 1).snap(K.play);
        const A = coil();
        S.H = { x: -200, y: 120, ang: 0, jaw: 0 };
        S.tr = A ? new A.Trail(-200, 120, 1, 0) : null;
      },
      update(S, t, dt) {
        play(S.a, true);
        S.a.pose(Math.floor(t * 2) % 2 ? K.play : K.sway, 6); S.a.update(dt);
        S.a.p.fx.pipEye = 'shut';
        if (Math.random() < dt * 4) PK.notes(S.a.x + 50, 440, 1, 80, 0);
        if (t > 0.3 && !S.c) { S.c = true; Au().play('chime', 0.5); }
        // far off under the street, a line of spines drifts along in time
        S.H.x = -200 + t * 150; S.H.y = 24 + Math.sin(t * 2) * 8; S.H.ang = Math.sin(t * 2) * -0.1;
        if (S.tr) S.tr.push(S.H.x, S.H.y);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#14223a'], [1, '#3a3a5e']]);
        // a row of houses with warm windows; people at the doors
        for (let i = 0; i < 8; i++) {
          const x = i * 170 - 20, h = 230 + ((i * 37) % 60);
          ctx.fillStyle = i % 2 ? '#2a2f48' : '#323652'; ctx.fillRect(x, 580 - h, 150, h);
          ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(x - 10, 580 - h); ctx.lineTo(x + 75, 580 - h - 60); ctx.lineTo(x + 160, 580 - h); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,214,120,' + (0.75 + 0.2 * Math.sin(t * 2 + i)) + ')';
          ctx.fillRect(x + 22, 580 - h + 40, 34, 40); ctx.fillRect(x + 94, 580 - h + 40, 34, 40);
          ctx.fillStyle = '#ffd678'; ctx.fillRect(x + 60, 500, 30, 80);
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + 75, 520, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x + 72, 526, 6, 30);
        }
        ctx.fillStyle = '#43465e'; ctx.fillRect(0, 580, 1280, 140); ctx.fillStyle = INK; ctx.fillRect(0, 578, 1280, 4);
        // a lamp over her
        ctx.fillStyle = INK; ctx.fillRect(470, 300, 8, 280);
        C.bloom(ctx, 500, 310, 120, '255,214,120', 0.5);
        ctx.fillStyle = '#ffd678'; ctx.beginPath(); ctx.arc(496, 312, 14, 0, Math.PI * 2); ctx.fill();
        drawCoil(ctx, S, t);
        S.a.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 9.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'piper', title: 'The Charmer', def: D, music: 'ending', shots };
})();
