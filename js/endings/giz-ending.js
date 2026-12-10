/* Stick Legends — GIZ champion ending: "The Greatest Show on Earth"
   (he wishes for the whole world to be his audience, and it is: forever. The worst thing that ever happened to anyone) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'giz'; });
  if (!D || !SL.GizKit) return;
  const K = D.K, INK = SL.INK, GK = SL.GizKit, TAU = Math.PI * 2;
  const HOLD = P(-0.1, -0.3, 2.7, 0.3, -2.5, -0.3, 0.25, -0.15, -0.25, -0.15);
  const UNEASY = P(0.2, 0.25, 0.5, 1.6, 0.2, 1.7, 0.15, -0.1, -0.15, -0.1);
  const TUG = P(0.1, -0.1, 1.9, 2.6, 0.3, 1.0, 0.2, -0.15, -0.25, -0.1);
  const GIGGLE = P(0.45, 0.35, 0.8, 2.3, 0.5, 2.2, 0.2, -0.3, -0.2, -0.3);
  const HOWL = P(-0.35, -0.6, 1.0, 2.4, -0.9, 1.8, 0.25, -0.2, -0.25, -0.2);
  const SEATED = P(0.15, 0.1, 0.5, 1.3, 0.4, 1.4, 1.45, -1.45, 1.35, -1.4);
  const PEDAL = (ph) => P(0.05, -0.1, 1.6, 0.3, -1.4, 0.3, 0.7 + Math.sin(ph) * 0.45, -1.0 - Math.cos(ph) * 0.5, 0.7 - Math.sin(ph) * 0.45, -1.0 + Math.cos(ph) * 0.5);
  const civs = ['#b05a3c', '#5d7f99', '#7c8a4a', '#9a6aa0', '#c79a3a', '#4f8f86', '#a0504f'];
  /** an ordinary person, with a nose */
  const nosed = (rim) => C.civ({ rim, decor: { hair: GK.nose } });

  /** the big top, over everything: stripes fanning down from a peak */
  function stripes(ctx, cx, cy, a, t) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a0 = Math.PI * 0.05 + (i / n) * Math.PI * 0.9, a1 = Math.PI * 0.05 + ((i + 1) / n) * Math.PI * 0.9;
      ctx.fillStyle = i % 2 ? '#fffaf0' : GK.RED;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a0) * 2000, cy + Math.sin(a0) * 2000); ctx.lineTo(cx + Math.cos(a1) * 2000, cy + Math.sin(a1) * 2000); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function street(ctx, y, night, a) {
    ctx.fillStyle = night ? '#241d2b' : '#d9e6ee'; ctx.fillRect(0, 0, 1280, 720);
    if (a) stripes(ctx, 640, -260, a, 0);
    const W = ['#c9b7a0', '#b8a89a', '#d4c3a8', '#a99d93', '#c4ad96'];
    for (let i = 0; i < 9; i++) C.house(ctx, 60 + i * 150, y, 120, 150 + (i * 37) % 70, night ? '#3a2f3f' : W[i % W.length], night ? '#2a2230' : '#8b5a4a', '255,220,140', night ? 1 : 0.2);
    ctx.fillStyle = night ? '#1b1520' : '#cfc6b6'; ctx.fillRect(0, y, 1280, 720 - y);
    ctx.fillStyle = INK; ctx.fillRect(0, y - 2, 1280, 4);
  }
  function unicycle(ctx, x, y, r, ph) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = GK.YELLOW; ctx.beginPath(); ctx.arc(x, y - r, r, 0, TAU); ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = ph + i * Math.PI / 4; ctx.moveTo(x + Math.cos(a) * r, y - r + Math.sin(a) * r); ctx.lineTo(x - Math.cos(a) * r, y - r - Math.sin(a) * r); } ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y - r * 3.1); ctx.stroke();
    ctx.fillStyle = GK.RED; ctx.fillRect(x - 12, y - r * 3.1 - 6, 24, 7); ctx.strokeRect(x - 12, y - r * 3.1 - 6, 24, 7);
    ctx.restore();
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'GIZ won the tournament. Nobody could say where he had come from, or who had let him sign up. When they gave him the Heart of Legends, he honked his nose at it.',
      init(S) {
        S.a = new C.Actor(D, 1.7).at(640, 600, 1).snap(K.idle);
        S.crowd = civs.map((c, i) => new C.Actor(C.civ({ rim: c }), 0.8).at(90 + i * 180 + (i > 2 ? 180 : 0), 640, i < 3 ? 1 : -1).snap(K.idle));
      },
      update(S, t, dt) {
        if (t > 0.2 && !S.c) { S.c = true; Au().play('applause', 0.5); C.confetti(200, 1080, 0, 40); }
        S.a.pose(t < 1.0 ? K.tada : t < 3.2 ? HOLD : t < 4.4 ? K.honk : K.laugh, 8);
        if (t > 3.3 && !S.h) { S.h = true; Au().play('honk', 1); S.a.p.fx.honk = 0.4; }
        // the clapping peters out
        S.crowd.forEach((c, i) => { c.p.set(t < 2.4 + i * 0.2 ? (Math.floor(t * 6 + i) % 2 ? K.tada : K.idle) : UNEASY, 8); c.update(dt); });
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#efe7d8'; ctx.fillRect(0, 0, 1280, 720);
        for (let i = 0; i < 6; i++) C.spot(ctx, 140 + i * 200, -20, (i - 2.5) * 0.12, 700, 120, '255,200,230', 0.22);
        ctx.fillStyle = '#d8c8aa'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        // the podium
        ctx.fillStyle = GK.PURPLE; ctx.fillRect(540, 600, 200, 60); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(540, 600, 200, 60);
        S.a.draw(ctx);
        S.crowd.forEach((c) => c.draw(ctx));
        const J = S.a.p.J, up = t > 1.0 && t < 4.4;
        C.heart(ctx, up ? J.hF.x : 780, up ? J.hF.y - 28 : 520, 22, t, GK.PINK_RGB);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'He wished for the whole world to be his audience. The Heart of Legends thought about it for a long moment, and then it said yes.',
      init(S) { S.a = new C.Actor(D, 1.25).at(640, 640, 1).snap(HOLD); },
      update(S, t, dt) {
        S.a.pose(t < 3.0 ? HOLD : K.tada, 6);
        if (t > 2.8 && !S.s) { S.s = true; Au().play('rev', 0.5); Au().play('creak', 1); }
        if (t > 4.8 && !S.d) { S.d = true; Au().play('thunk', 1); Au().play('applause', 0.8); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        // a canvas sky comes down over the whole city, and pegs itself to the horizon
        street(ctx, 640, false, U.clamp((t - 2.8) / 2.0, 0, 1));
        const k = U.clamp((t - 2.8) / 2.0, 0, 1);
        if (k > 0) {
          ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(640, -260 + (1 - k) * -300); ctx.lineTo(640, 60); ctx.stroke(); ctx.restore();
        }
        S.a.draw(ctx);
        const J = S.a.p.J;
        C.heart(ctx, J.hF.x, J.hF.y - 30, 24, t, GK.PINK_RGB);
        C.bloom(ctx, J.hF.x, J.hF.y - 30, 200 + 120 * U.clamp((t - 2.2) / 1, 0, 1) * (1 - k), '255,120,190', 0.9);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'The next morning, every single person on Earth woke up with a red nose. It doesn\'t come off. People have tried. When you pull it, it honks.',
      init(S) {
        S.civ = civs.slice(0, 5).map((c, i) => new C.Actor(nosed(c), 1.15).at(170 + i * 235, 620, i % 2 ? -1 : 1).snap(UNEASY));
      },
      update(S, t, dt) {
        S.civ.forEach((c, i) => {
          const t0 = 1.0 + i * 0.9, tug = t > t0 && t < t0 + 1.2;
          c.p.set(tug ? (Math.floor((t - t0) * 6) % 2 ? TUG : UNEASY) : UNEASY, 12);
          if (tug && Math.floor((t - t0) * 6) !== Math.floor((t - t0 - dt) * 6) && Math.floor((t - t0) * 6) % 2) { Au().play('honk', 0.6); c.p.fx.honk = 0.12; }
          if (c.p.fx.honk > 0) c.p.fx.honk -= dt;
          c.update(dt);
        });
      },
      draw(ctx, S, t) {
        street(ctx, 620, false, 1);
        S.civ.forEach((c) => c.draw(ctx));
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'Then the laughing started, and it hasn\'t stopped since. Nobody finds anything funny. The governments, the banks and the hospitals are run now by a man on a unicycle, who has never been seen to get off.',
      init(S) {
        S.civ = civs.map((c, i) => new C.Actor(nosed(c), 0.95).at(110 + i * 175, 640, i % 2 ? -1 : 1).snap(GIGGLE));
        S.u = new C.Actor(nosed('#8a4fd8'), 1.0).at(-80, 560, 1, false).snap(PEDAL(0));
        S.ph = 0;
      },
      update(S, t, dt) {
        S.civ.forEach((c, i) => { SL.copyPose(c.tmp, Math.floor(t * 7 + i * 1.7) % 2 ? GIGGLE : HOWL); c.tmp[0] += Math.sin(t * 30 + i) * 0.06; c.p.set(c.tmp, 18); c.update(dt); });
        S.ph += dt * 8;
        S.u.x += 170 * dt * S.u.f; if (S.u.x > 1340) S.u.f = -1; if (S.u.x < -60 && S.u.f < 0) S.u.f = 1;
        S.u.y = 560 + Math.sin(S.ph * 0.5) * 3;
        S.u.p.set(PEDAL(S.ph), 999); S.u.update(dt);
        if (Math.floor(t * 1.4) !== Math.floor((t - dt) * 1.4)) Au().play(Math.random() < 0.5 ? 'honk' : 'boing', 0.35);
      },
      draw(ctx, S, t) {
        street(ctx, 640, false, 1);
        // a sign over the parliament doors, painted over
        ctx.save(); ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(470, 300, 340, 70); ctx.strokeRect(470, 300, 340, 70);
        ctx.fillStyle = GK.RED; ctx.font = 'italic 900 38px Bangers, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('MINISTRY OF FUN', 640, 350); ctx.restore();
        S.civ.forEach((c) => c.draw(ctx));
        unicycle(ctx, S.u.x, 640, 40, S.ph);
        S.u.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 9.5,
      cap: 'It has been eleven years. The show has not ended. Every night, all over the world, eight billion people take their seats, and nobody may leave before the finale. GIZ says the finale is coming soon. He says it every night.',
      init(S) { S.stars = []; for (let i = 0; i < 120; i++) S.stars.push([Math.random() * 1280, Math.random() * 720, Math.random() * 2 + 0.5, Math.random() * 6]); },
      update(S, t) {
        if (t > 1.0 && !S.a) { S.a = true; Au().play('applause', 0.35); }
        if (t > 6.6 && !S.h) { S.h = true; Au().play('honk', 0.5); }
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#0d0b14'; ctx.fillRect(0, 0, 1280, 720);
        for (const [x, y, r, ph] of S.stars) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + ph); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, r, r); }
        ctx.globalAlpha = 1;
        // the Earth, wrapped up in a big top
        const z = 1 + t * 0.025, R = 230 * z, cx = 640, cy = 400;
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
        ctx.fillStyle = '#2f6fb0'; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
        const n = 16;
        for (let i = 0; i < n; i++) {
          const a0 = (i / n) * TAU + t * 0.05, a1 = ((i + 1) / n) * TAU + t * 0.05;
          ctx.fillStyle = i % 2 ? '#fffaf0' : GK.RED;
          ctx.beginPath(); ctx.moveTo(cx, cy - R * 0.98); ctx.lineTo(cx + Math.sin(a0) * R * 1.2, cy + R); ctx.lineTo(cx + Math.sin(a1) * R * 1.2, cy + R); ctx.closePath(); ctx.fill();
        }
        // the night side, with the little lights of eight billion seats
        ctx.fillStyle = 'rgba(10,8,20,0.55)'; ctx.beginPath(); ctx.arc(cx + R * 0.55, cy, R * 1.05, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,220,140,0.85)';
        for (let i = 0; i < 70; i++) { const a = i * 2.39996, r = Math.sqrt(i / 70) * R * 0.95; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (x > cx) ctx.fillRect(x, y, 2.5, 2.5); }
        ctx.restore();
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
        // the flag on top, and on the front of the world, a nose
        ctx.beginPath(); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy - R - 60 * z); ctx.stroke();
        ctx.fillStyle = GK.BLUE; ctx.beginPath(); ctx.moveTo(cx, cy - R - 60 * z); ctx.lineTo(cx + 44 * z, cy - R - 48 * z + Math.sin(t * 3) * 4); ctx.lineTo(cx, cy - R - 36 * z); ctx.closePath(); ctx.fill(); ctx.stroke();
        GK.drawNose(ctx, cx - R * 0.18, cy + R * 0.05, 26 * z * (t > 6.6 && t < 6.9 ? 0.8 : 1));
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.2) / 1.2, 0, 1));
      },
    },
  ];

  D.ending = { id: 'giz', title: 'The Greatest Show on Earth', def: D, music: 'ending', shots };
})();
