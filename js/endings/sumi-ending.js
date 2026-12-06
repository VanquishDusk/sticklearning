/* Stick Legends — Sumi champion ending: "The Last Stroke" (a wall of other people winning, and one empty space) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'sumi'; });
  if (!D) return;
  const K = D.K, SK = SL.SumiKit, INK = SL.INK, TAU = Math.PI * 2, P = SL.P;
  const HEART = '118,112,156';
  const SIT = P(0.2, 0.25, 1.35, 1.0, 1.0, 1.2, 1.55, -2.5, 1.35, -2.6);
  const KNEEL_UP = P(0.05, -0.05, 2.0, 0.7, 1.0, 1.2, 1.5, -2.8, 1.5, -2.8);
  const KNEEL_DOWN = P(0.35, 0.3, 1.3, 0.6, 0.9, 1.1, 1.5, -2.8, 1.5, -2.8);
  const LOOK_UP = P(-0.05, -0.35, 0.4, 1.0, 0.3, 1.2, 0.12, -0.05, -0.12, -0.05);
  const KID_WALK_ARM = 1.1;

  function wallBg(ctx, floorY, col, plank) {
    ctx.fillStyle = col || '#e9dcc0'; ctx.fillRect(0, 0, 1280, floorY);
    ctx.fillStyle = plank || '#8a6a4a'; ctx.fillRect(0, floorY, 1280, 720 - floorY);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
    for (let x = -40; x < 1320; x += 90) { ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x - 60, 720); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.fillRect(0, floorY - 2, 1280, 4);
  }
  /** a hanging scroll: rods top and bottom, paper between. Returns the paper rect */
  function scroll(ctx, x, y, w, h) {
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w * 0.2, y - 6); ctx.lineTo(x + w / 2, y - 30); ctx.lineTo(x + w * 0.8, y - 6); ctx.stroke();
    ctx.fillStyle = '#d2c3a2'; ctx.fillRect(x - 6, y, w + 12, h);
    ctx.fillStyle = SK.PAPER; ctx.fillRect(x + 6, y + 10, w - 12, h - 24);
    ctx.fillStyle = '#5a3e2a';
    ctx.fillRect(x - 12, y - 6, w + 24, 9); ctx.fillRect(x - 14, y + h - 4, w + 28, 11);
    ctx.lineWidth = 2.4; ctx.strokeRect(x - 12, y - 6, w + 24, 9); ctx.strokeRect(x - 14, y + h - 4, w + 28, 11);
    return { x: x + 6, y: y + 10, w: w - 12, h: h - 24 };
  }
  /** a champion, in ink, in their victory pose */
  function champ(def, s, x, y) {
    const pup = new SL.Puppet(def, s), Kd = def.K || {};
    pup.snap(Kd.victory || def.poses.victory || SL.POSES.stand);
    pup.place(x, y, 1, true); pup.update(0.016);
    return pup;
  }
  function crowdHeads(ctx, t, jump) {
    ctx.fillStyle = '#c9c2b4'; ctx.fillRect(0, 300, 1280, 260);
    for (let r = 0; r < 5; r++) for (let i = 0; i < 34; i++) {
      const x = i * 40 + (r % 2) * 20, y = 330 + r * 46 + Math.sin(t * 8 + i + r) * jump;
      ctx.fillStyle = ['#8a8f99', '#a2786a', '#6f8a7a', '#7a7294'][(i + r) % 4]; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill();
    }
  }
  /** a brush in a hand: handle back along the forearm, wet tip forward */
  function handBrush(ctx, J, s) {
    const e = J.eF, h = J.hF, a = Math.atan2(h.y - e.y, h.x - e.x);
    ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(h.x - Math.cos(a) * 6 * s, h.y - Math.sin(a) * 6 * s); ctx.lineTo(h.x + Math.cos(a) * 14 * s, h.y + Math.sin(a) * 14 * s); ctx.stroke();
    ctx.fillStyle = SK.SUMI_HEX; ctx.beginPath(); ctx.arc(h.x + Math.cos(a) * 17 * s, h.y + Math.sin(a) * 17 * s, 2.6 * s, 0, TAU); ctx.fill();
  }

  // the big painting of shot four: the stands seen from the arena floor, stroke by stroke
  function buildPainting() {
    const strokes = [], dots = [];
    const tiers = [[540, 120, 0.4], [455, 100, 0.95], [375, 80, 1.5], [300, 64, 2.05], [232, 50, 2.6]];
    tiers.forEach(([y, sag, t0], i) => {
      strokes.push({ pts: SK.curve(40, y + sag * 0.3, 640, y - sag, 1240, y + sag * 0.3, 24), w: 16 - i * 2, t0, dur: 0.45 });
      const n = 18 + i * 5;
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) / n, v = 1 - u;
        const x = v * v * 40 + 2 * v * u * 640 + u * u * 1240, yy = v * v * (y + sag * 0.3) + 2 * v * u * (y - sag) + u * u * (y + sag * 0.3);
        dots.push({ x, y: yy - 14 + i * 1.5, r: 9 - i * 1.1, t0: t0 + 0.45 + u * 0.55, arms: (j + i) % 3 === 0 });
      }
    });
    return { strokes, dots };
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'SUMI won the tournament. While forty thousand people cheered, he sat down in the middle of the arena, unrolled a scroll on his knees, and started painting them.',
      init(S) { S.s = new C.Actor(D, 1.4).at(640, 560, 1).snap(K.portrait); S.marks = []; },
      update(S, t, dt) {
        if (t < 1.0) S.s.breathe(K.portrait, t);
        else {
          SL.copyPose(S.s.tmp, SIT); S.s.tmp[2] += Math.sin(t * 7) * 0.25; S.s.tmp[3] += Math.sin(t * 7 + 1) * 0.2; S.s.p.set(S.s.tmp, 10);
          if (Math.random() < dt * 6) S.marks.push({ x: U.rand(-60, 60), y: U.rand(-6, 6), w: U.rand(4, 14) });
        }
        if (t > 0.3 && !S.cf) { S.cf = true; C.confetti(200, 1080, -20, 50); Au().play('cheer', 0.8); }
        S.s.update(dt);
      },
      draw(ctx, S, t) {
        const g = ctx.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#9fd3f2'); g.addColorStop(1, '#e9f5fb'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 304);
        crowdHeads(ctx, t, 4);
        ctx.fillStyle = '#e6dfd0'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        C.spot(ctx, 640, -40, 0, 640, 220, '255,250,235', 0.3);
        S.s.draw(ctx);
        if (t > 1.0) {
          // the scroll across his knees, filling up with tiny people
          const J = S.s.J, kx = (J.kF.x + J.kB.x) / 2, ky = Math.min(J.kF.y, J.kB.y) - 4;
          ctx.save(); ctx.translate(kx + 10, ky); ctx.rotate(-0.08);
          ctx.fillStyle = SK.PAPER; ctx.fillRect(-80, -10, 160, 20); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-80, -10, 160, 20);
          ctx.fillStyle = '#5a3e2a'; ctx.fillRect(-86, -12, 8, 24); ctx.fillRect(78, -12, 8, 24);
          ctx.fillStyle = SK.SUMI_HEX; for (const m of S.marks) { ctx.beginPath(); ctx.arc(m.x, m.y, m.w * 0.22, 0, TAU); ctx.fill(); }
          ctx.restore();
        }
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'At home there is a wall of scrolls: every tournament he ever watched, every champion, every final blow, all painted from the cheap seats. Every one of them is somebody else.',
      init(S) {
        const pool = SL.Roster.filter((d) => !d.unlock && d.id !== 'sumi').slice(0, 8);
        S.pups = pool.map((d, i) => champ(d, 0.9, 160 + i * 190, 404));
        S.s = new C.Actor(D, 1.1).at(1880, 600, -1).snap(LOOK_UP);
        S.cam = 0;
      },
      update(S, t, dt) {
        S.cam = U.lerp(0, 1100, U.ease.inOut(U.clamp(t / 6.5, 0, 1)));
        S.s.breathe(LOOK_UP, t, 0.5);
        S.s.update(dt);
      },
      draw(ctx, S, t) {
        wallBg(ctx, 600);
        ctx.save(); ctx.translate(-S.cam, 0);
        for (let i = 0; i <= S.pups.length; i++) {
          const x = 90 + i * 190, R = scroll(ctx, x, 130, 140, 300);
          const pup = S.pups[i];
          if (pup) {
            // a champion, a little landscape stroke, his seal
            SK.brushLine(ctx, SK.curve(R.x + 6, R.y + R.h - 20, R.x + R.w / 2, R.y + R.h - 34, R.x + R.w - 6, R.y + R.h - 18, 8), 5, 0.5, 1);
            pup.draw(ctx, { sil: SK.SUMI_HEX });
            SK.seal(ctx, R.x + R.w - 14, R.y + 16, 7, 1, 0.05);
          }
        }
        S.s.draw(ctx);
        ctx.restore();
        // a lamp hanging over the end of the wall
        C.bloom(ctx, 1100 - S.cam + 1100, 80, 260, '255,220,160', 0.25);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'There was one space left on the wall. He sat in front of it for three days, and he could not paint himself winning. He had never once seen it from the stands.',
      init(S) { S.s = new C.Actor(D, 1.25).at(560, 600, 1).snap(KNEEL_UP); S.blot = 0; S.drop = -1; },
      update(S, t, dt) {
        // the brush comes up, and hangs there; days go by
        SL.copyPose(S.s.tmp, t < 4.6 ? KNEEL_UP : KNEEL_DOWN); S.s.tmp[2] += Math.sin(t * 1.3) * 0.04; S.s.p.set(S.s.tmp, t < 4.6 ? 4 : 2);
        if (t > 3.0 && S.drop < 0) { S.drop = 0; }
        if (S.drop >= 0 && S.drop < 1) {
          S.drop += dt * 2.2;
          if (S.drop >= 1) { S.blot = 1; SK.splat(S.dx, 598, 4); Au().play('tick', 0.6); }
        }
        S.s.update(dt);
      },
      draw(ctx, S, t) {
        wallBg(ctx, 600, '#e3d4b6');
        // the window: day, night, day, night, day
        const day = 0.5 + 0.5 * Math.cos(t * 1.9), wx = 150, wy = 140;
        ctx.fillStyle = 'rgb(' + [Math.round(U.lerp(26, 160, day)), Math.round(U.lerp(30, 210, day)), Math.round(U.lerp(60, 240, day))].join(',') + ')';
        ctx.fillRect(wx, wy, 180, 220);
        if (day > 0.5) { ctx.fillStyle = 'rgba(255,240,180,' + (day - 0.5) * 2 + ')'; ctx.beginPath(); ctx.arc(wx + 120, wy + 70, 24, 0, TAU); ctx.fill(); }
        else { ctx.fillStyle = 'rgba(255,250,220,' + (0.5 - day) * 2 + ')'; ctx.beginPath(); ctx.arc(wx + 60, wy + 60, 16, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = '#5a3e2a'; ctx.lineWidth = 10; ctx.strokeRect(wx, wy, 180, 220);
        ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(wx + 90, wy); ctx.lineTo(wx + 90, wy + 220); ctx.moveTo(wx, wy + 110); ctx.lineTo(wx + 180, wy + 110); ctx.stroke();
        // the last scroll, empty
        scroll(ctx, 760, 110, 200, 400);
        // a candle burning down
        const ch = U.lerp(70, 14, U.clamp(t / 7, 0, 1)), cx = 1080;
        ctx.fillStyle = '#f4ecd8'; ctx.fillRect(cx - 9, 598 - ch, 18, ch); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(cx - 9, 598 - ch, 18, ch);
        C.bloom(ctx, cx, 588 - ch, 50, '255,200,120', 0.6 + Math.sin(t * 13) * 0.1);
        ctx.fillStyle = '#ffcf6a'; ctx.beginPath(); ctx.ellipse(cx, 588 - ch, 4, 9, 0, 0, TAU); ctx.fill();
        // darkness comes and goes with the window
        ctx.fillStyle = 'rgba(10,8,20,' + (1 - day) * 0.45 + ')'; ctx.fillRect(0, 0, 1280, 720);
        S.s.draw(ctx);
        handBrush(ctx, S.s.J, 1.25);
        // one drop, falling off the brush
        const J = S.s.J, a = Math.atan2(J.hF.y - J.eF.y, J.hF.x - J.eF.x);
        if (S.drop < 0) { S.dx = J.hF.x + Math.cos(a) * 21; S.dy = J.hF.y + Math.sin(a) * 21; }
        if (S.drop >= 0 && S.drop < 1) { const y = U.lerp(S.dy, 598, S.drop * S.drop); ctx.fillStyle = SK.SUMI_HEX; ctx.beginPath(); ctx.ellipse(S.dx, y, 3, 5, 0, 0, TAU); ctx.fill(); }
        if (S.blot) { ctx.fillStyle = SK.SUMI_HEX; ctx.beginPath(); ctx.ellipse(S.dx, 601, 14, 3, 0, 0, TAU); ctx.fill(); }
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'So he painted what he saw from the middle of the arena instead: forty thousand people on their feet. And up in the cheap seats, one kid with a scroll on their knees, painting him.',
      init(S) { S.P = buildPainting(); S.kid = 0; S.sealed = 0; S.bx = 640; S.by = 400; },
      update(S, t, dt) {
        // the brush follows whatever's being painted
        let tx = S.bx, ty = S.by;
        for (const s of S.P.strokes) { const u = (t - s.t0) / s.dur; if (u >= 0 && u <= 1) { const p = s.pts[Math.min(s.pts.length - 1, Math.floor(u * (s.pts.length - 1)))]; tx = p.x; ty = p.y; } }
        for (const d of S.P.dots) { const u = t - d.t0; if (u >= 0 && u < 0.05) { tx = d.x; ty = d.y; } }
        if (t > 4.8 && t < 5.8) { tx = 930; ty = 168; }
        if (t > 6.0) { tx = 1170; ty = 100; }
        S.bx = U.damp(S.bx, tx, 14, dt); S.by = U.damp(S.by, ty, 14, dt);
        S.kid = U.clamp((t - 4.9) / 0.8, 0, 1);
        if (t > 6.4 && !S.sealed) { S.sealed = 1; Au().play('thunk', 0.9); FX.ring(1180, 92, { r0: 10, r1: 70, life: 0.35, color: SK.SEAL_RGB, w: 4, add: false }); }
        if (Math.floor(t * 6) !== S.lastTick && t < 4.6) { S.lastTick = Math.floor(t * 6); if (Math.random() < 0.5) Au().play('swing', 0.15); }
      },
      draw(ctx, S, t) {
        ctx.fillStyle = SK.PAPER; ctx.fillRect(0, 0, 1280, 720);
        ctx.fillStyle = 'rgba(160,130,90,0.08)'; for (let i = 0; i < 40; i++) ctx.fillRect((i * 331) % 1280, (i * 137) % 720, 120, 2);
        for (const s of S.P.strokes) { const u = U.clamp((t - s.t0) / s.dur, 0, 1); if (u > 0) SK.brushLine(ctx, s.pts, s.w, 0.85, u); }
        for (const d of S.P.dots) {
          const u = U.clamp((t - d.t0) / 0.12, 0, 1); if (u <= 0) continue;
          ctx.globalAlpha = 0.9; ctx.fillStyle = SK.SUMI_HEX; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * u, 0, TAU); ctx.fill();
          if (d.arms && u >= 1) { ctx.strokeStyle = SK.SUMI_HEX; ctx.lineWidth = Math.max(1.5, d.r * 0.35); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(d.x - d.r * 1.6, d.y - d.r * 1.8); ctx.lineTo(d.x - d.r * 0.6, d.y + d.r * 0.3); ctx.moveTo(d.x + d.r * 1.6, d.y - d.r * 1.8); ctx.lineTo(d.x + d.r * 0.6, d.y + d.r * 0.3); ctx.stroke(); }
          ctx.globalAlpha = 1;
        }
        // the kid, up in the cheap seats, with their own little scroll
        if (S.kid > 0) {
          const kx = 930, ky = 168;
          ctx.globalAlpha = S.kid;
          ctx.fillStyle = SK.SUMI_HEX; ctx.beginPath(); ctx.arc(kx, ky - 22, 7, 0, TAU); ctx.fill();
          SK.brushLine(ctx, SK.curve(kx, ky - 14, kx + 1, ky - 4, kx, ky + 6, 5), 5, S.kid, 1);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(kx - 14, ky - 2, 28, 7); ctx.strokeStyle = SK.SUMI_HEX; ctx.lineWidth = 1.5; ctx.strokeRect(kx - 14, ky - 2, 28, 7);
          ctx.strokeStyle = 'rgba(' + SK.SEAL_RGB + ',' + 0.7 * S.kid + ')'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(kx, ky - 6, 30 + Math.sin(t * 4) * 2, 0, TAU); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        SK.seal(ctx, 1180, 92, 26, S.sealed, 0.06);
        // the brush
        if (t < 6.4) {
          ctx.save(); ctx.translate(S.bx, S.by); ctx.rotate(-0.5);
          ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(0, -190); ctx.stroke();
          ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 9; ctx.stroke();
          ctx.fillStyle = SK.SUMI_HEX; ctx.beginPath(); ctx.moveTo(-9, -36); ctx.quadraticCurveTo(-8, -8, 0, 0); ctx.quadraticCurveTo(8, -8, 9, -36); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        C.fx(ctx);
      },
    },
    {
      dur: 8.5,
      cap: 'He keeps the Heart of Legends on his desk now, as a paperweight. The kid from the cheap seats comes round on Sundays for lessons. They are already better at hands than he is.',
      init(S) {
        S.s = new C.Actor(D, 1.15).at(950, 600, -1).snap(KNEEL_DOWN);
        S.k = new C.Actor(C.civ({ rim: '#c96a5a' }), 0.8).at(-60, 600, 1).snap(SL.POSES.stand);
      },
      update(S, t, dt) {
        if (t < 2.6) { S.s.f = -1; S.s.breathe(KNEEL_DOWN, t, 0.4); S.k.walk(dt, 220); S.k.tmp[2] = KID_WALK_ARM; S.k.tmp[3] = 1.4; S.k.p.set(S.k.tmp, 999); }
        else if (t < 3.4) { S.k.pose(KNEEL_UP, 8); S.s.pose(K.bow, 6); if (!S.bow) { S.bow = true; Au().play('chime', 0.5); } }
        else {
          SL.copyPose(S.s.tmp, KNEEL_DOWN); S.s.tmp[2] += Math.sin(t * 5) * 0.18; S.s.p.set(S.s.tmp, 8);
          SL.copyPose(S.k.tmp, KNEEL_DOWN); S.k.tmp[2] += Math.sin(t * 6 + 1) * 0.22; S.k.p.set(S.k.tmp, 8);
        }
        S.k.update(dt); S.s.update(dt);
      },
      draw(ctx, S, t) {
        wallBg(ctx, 600);
        // the wall, with the new one at the end of it
        for (let i = 0; i < 3; i++) { const R = scroll(ctx, 70 + i * 170, 120, 120, 250); SK.brushLine(ctx, SK.curve(R.x + 8, R.y + R.h - 30, R.x + R.w / 2, R.y + 40, R.x + R.w - 8, R.y + R.h - 30, 8), 6, 0.35, 1); }
        const R = scroll(ctx, 640, 100, 300, 300);
        for (let r = 0; r < 4; r++) {
          SK.brushLine(ctx, SK.curve(R.x + 6, R.y + R.h - 20 - r * 50, R.x + R.w / 2, R.y + R.h - 50 - r * 50, R.x + R.w - 6, R.y + R.h - 20 - r * 50, 10), 4, 0.8, 1);
          for (let j = 0; j < 10 + r * 2; j++) { ctx.fillStyle = SK.SUMI_HEX; ctx.beginPath(); ctx.arc(R.x + 14 + j * (R.w - 28) / (9 + r * 2), R.y + R.h - 32 - r * 50 - Math.sin((j / (9 + r * 2)) * Math.PI) * 26, 3.4 - r * 0.4, 0, TAU); ctx.fill(); }
        }
        SK.seal(ctx, R.x + R.w - 16, R.y + R.h - 16, 9, 1, 0.06);
        // the low desk, a scroll on it, and the Heart holding it down
        ctx.fillStyle = '#6b4c32'; ctx.fillRect(600, 530, 280, 16); ctx.fillRect(616, 546, 12, 54); ctx.fillRect(852, 546, 12, 54);
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(600, 530, 280, 16);
        ctx.fillStyle = SK.PAPER; ctx.fillRect(625, 522, 230, 8); ctx.strokeRect(625, 522, 230, 8);
        C.heart(ctx, 740, 506, 14, t, HEART, 1);
        S.k.draw(ctx); S.s.draw(ctx);
        if (t > 3.4) handBrush(ctx, S.k.J, 0.8);
        C.fx(ctx);
      },
    },
  ];

  D.ending = { id: 'sumi', title: 'The Last Stroke', def: D, music: 'ending', shots };
})();
