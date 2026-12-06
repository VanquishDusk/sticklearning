/* Stick Legends — Maren champion ending: "The Long Swim" (a lighthouse, a bay, and a race she never won) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'maren'; });
  const FL = SL.Roster.find(function (d) { return d.id === 'flaris'; });
  if (!D || !FL) return;
  const K = D.K, FK = FL.K, MK = SL.MarenKit, INK = SL.INK, TAU = Math.PI * 2, P = SL.P;
  const CLAP_A = P(0.05, 0.05, 1.3, 1.9, 1.1, 2.0, 0.15, -0.1, -0.15, -0.1);
  const CLAP_B = P(0.05, 0.05, 1.5, 1.4, 1.35, 1.5, 0.15, -0.1, -0.15, -0.1);
  const CHEER = P(-0.05, -0.3, 2.8, 0.4, 2.6, 0.5, 0.2, -0.1, -0.2, -0.1);
  const POINT = P(0.1, 0.0, 1.6, 0.05, -0.3, 1.1, 0.25, -0.15, -0.2, -0.1);
  const CROUCH = P(0.7, 0.3, 0.6, 0.4, 0.5, 0.4, 1.4, -1.9, 1.0, -1.7);
  const DIVE = P(0.9, 0.5, 2.9, 0.0, 2.8, 0.0, 0.2, -0.1, 0.0, -0.1, 0.6);
  const LOOK = P(0.0, -0.15, 0.6, 0.9, 0.3, 1.0, 0.1, -0.05, -0.1, -0.05);
  const BLUE = '86,178,236';

  /** a swimming stroke: flat in the water, arms turning over, feet kicking */
  function stroke(A, ph, dt) {
    const T = A.tmp;
    SL.copyPose(T, K.swim);
    T[0] = 0.2; T[1] = -0.5;
    T[2] = 1.6 + Math.sin(ph) * 1.7; T[3] = 0.3;
    T[4] = 1.6 + Math.sin(ph + Math.PI) * 1.7; T[5] = 0.3;
    T[6] = 0.2 + Math.sin(ph * 2) * 0.35; T[7] = -0.2;
    T[8] = -0.1 + Math.sin(ph * 2 + Math.PI) * 0.35; T[9] = -0.2;
    T[10] = 1.45;
    A.p.set(T, 999);
    if (Math.random() < dt * 5) MK.splash(A.J.hF.x, A.y - 4, 2, 140, false);
  }
  /** a sea, surface at y, out to the bottom of the frame */
  function sea(ctx, y, t, col, deep) {
    ctx.fillStyle = col; ctx.fillRect(0, y, 1280, 720 - y);
    ctx.fillStyle = deep; ctx.fillRect(0, y + 70, 1280, 720 - y - 70);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const x = ((i * 137 + t * 24) % 1400) - 60, yy = y + 18 + (i * 29) % 140;
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 18, yy - 5, x + 36, yy); ctx.stroke();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) { const yy = y + Math.sin(x * 0.03 + t * 2) * 3; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
    ctx.stroke();
  }
  /** the water in front of a swimmer: covers them below the line */
  function wet(ctx, A, t, col, bottom) {
    const y = A.J.hip.y - 2, x0 = A.x - 110, x1 = A.x + 110;
    ctx.globalAlpha = 0.6; ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(x0, bottom);
    for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, y + Math.sin(x * 0.08 + t * 6) * 2);
    ctx.lineTo(x1, bottom); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  /** the lighthouse: a striped tower with a gallery and a lamp room. Base at (x, y), h tall */
  function lighthouse(ctx, x, y, h, lamp, lampRGB) {
    const w0 = h * 0.16, w1 = h * 0.1, top = y - h;
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - w0, y); ctx.lineTo(x - w1, top); ctx.lineTo(x + w1, top); ctx.lineTo(x + w0, y); ctx.closePath();
    ctx.fillStyle = '#f3efe6'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#c94a44';
    for (let i = 0; i < 3; i++) { const yy = y - h * (0.18 + i * 0.3); ctx.fillRect(x - w0 - 4, yy - h * 0.1, w0 * 2 + 8, h * 0.12); }
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    // gallery and lamp room
    ctx.fillStyle = '#3b3a44'; ctx.fillRect(x - w1 * 1.7, top - 6, w1 * 3.4, 8); ctx.strokeRect(x - w1 * 1.7, top - 6, w1 * 3.4, 8);
    ctx.fillStyle = 'rgba(' + lampRGB + ',' + (0.35 + 0.65 * lamp) + ')';
    ctx.fillRect(x - w1 * 0.8, top - 6 - h * 0.1, w1 * 1.6, h * 0.1);
    ctx.strokeRect(x - w1 * 0.8, top - 6 - h * 0.1, w1 * 1.6, h * 0.1);
    ctx.fillStyle = '#3b3a44';
    ctx.beginPath(); ctx.moveTo(x - w1 * 1.1, top - 6 - h * 0.1); ctx.lineTo(x, top - 6 - h * 0.17); ctx.lineTo(x + w1 * 1.1, top - 6 - h * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (lamp > 0.01) C.bloom(ctx, x, top - 6 - h * 0.05, h * 0.35, lampRGB, lamp);
    return { x, y: top - 6 - h * 0.05 };
  }
  function beam(ctx, x, y, ang, len, rgb, a) {
    if (a <= 0.01) return;
    const g = ctx.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.addColorStop(0, 'rgba(' + rgb + ',' + 0.7 * a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang - 0.07) * len, y + Math.sin(ang - 0.07) * len);
    ctx.lineTo(x + Math.cos(ang + 0.07) * len, y + Math.sin(ang + 0.07) * len);
    ctx.closePath(); ctx.fill();
  }
  function sky(ctx, top, bot, horizon) {
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, horizon + 4);
  }
  /** Emberfall on the far shore: a few roofs on a low headland */
  function emberfall(ctx, x, y, s, lit, roof) {
    ctx.fillStyle = '#5b4a45';
    ctx.beginPath(); ctx.moveTo(x - 260 * s, y); ctx.quadraticCurveTo(x, y - 40 * s, x + 400 * s, y - 10 * s); ctx.lineTo(x + 400 * s, y); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) C.house(ctx, x - 120 * s + i * 70 * s, y - 14 * s - (i % 2) * 6 * s, 46 * s, 34 * s, '#7d6253', roof || '#4a3631', '255,190,110', lit);
  }
  /** a chalkboard on a post, keeping score */
  function board(ctx, x, y, f, m, q) {
    ctx.fillStyle = '#6b5240'; ctx.fillRect(x - 5, y, 10, 120);
    ctx.fillStyle = '#2f3a36'; ctx.fillRect(x - 110, y - 70, 220, 90);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(x - 110, y - 70, 220, 90);
    ctx.fillStyle = '#eef3ea'; ctx.font = 'bold 18px "Bangers", Impact, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('FLARIS', x - 98, y - 46); ctx.fillText('MAREN', x - 98, y - 10);
    ctx.strokeStyle = '#eef3ea'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    const tally = (n, yy) => { for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), j = i % 5, xx = x - 20 + g * 44 + j * 7; if (j === 4) { ctx.beginPath(); ctx.moveTo(xx - 30, yy + 8); ctx.lineTo(xx + 3, yy - 8); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(xx, yy - 9); ctx.lineTo(xx, yy + 9); ctx.stroke(); } } };
    tally(f, y - 46); tally(m, y - 10);
    if (q > 0.01) { ctx.globalAlpha = q; ctx.font = 'bold 30px "Bangers", Impact, sans-serif'; ctx.fillText('?', x + 82, y - 46); ctx.fillText('?', x + 82, y - 10); ctx.globalAlpha = 1; }
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'MAREN won the tournament. The whole Colosseum was chanting her name, and she only looked for one face in it. It was in the front row, clapping louder than anyone.',
      init(S) { S.m = new C.Actor(D, 1.35).at(640, 560, 1).snap(K.portrait); S.fl = new C.Actor(FL, 1.05).at(1030, 558, -1).snap(CLAP_A); S.c = 0; },
      update(S, t, dt) {
        if (t < 0.9) S.m.breathe(K.portrait, t);
        else if (t < 3.6) S.m.pose(K.raise, 6);
        else { S.m.f = 1; S.m.pose(K.victory, 5); }
        if (t > 0.9 && t < 1.0 && !S.cf) { S.cf = true; C.confetti(200, 1080, -20, 60); Au().play('cheer', 0.8); }
        // somebody in the front row, clapping
        if (t > 0.4 + S.c * 0.28 && t < 6) { S.c++; S.fl.pose(S.c % 2 ? CLAP_B : CLAP_A, 30); if (S.c % 2) Au().play('clack', 0.25); }
        if (Math.random() < dt * 10) FX.add({ type: 'petal', x: U.rand(100, 1180), y: -10, vx: U.rand(-30, 30), vy: U.rand(80, 150), life: 6, size: 6, rot: Math.random() * 6, vr: U.rand(-4, 4), color: Math.random() < 0.5 ? BLUE : '255,255,255', add: false, layer: 1 });
        S.m.update(dt); S.fl.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#9fd3f2', '#e9f5fb', 560);
        // the stands, packed
        ctx.fillStyle = '#c9c2b4'; ctx.fillRect(0, 300, 1280, 260);
        for (let r = 0; r < 5; r++) for (let i = 0; i < 34; i++) {
          const x = i * 40 + (r % 2) * 20, y = 330 + r * 46 + Math.sin(t * 8 + i + r) * (t > 0.9 ? 4 : 1);
          ctx.fillStyle = ['#8a8f99', '#a2786a', '#6f8a7a', '#7a7294'][(i + r) % 4]; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = '#e6dfd0'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        C.spot(ctx, 640, -40, 0, 640, 220, '255,250,235', 0.3);
        S.m.draw(ctx);
        if (t > 0.9) { const J = S.m.J; C.heart(ctx, (J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) - 22, 20, t, BLUE, 1); }
        S.fl.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'They grew up on either side of the same bay: Flaris in Emberfall, Maren in the lighthouse on the Salt Coast. Every summer they raced across it. Every summer, he won.',
      init(S) {
        S.m = new C.Actor(D, 0.72).at(150, 560, 1, false); S.fl = new C.Actor(FL, 0.72).at(220, 560, 1, false);
        S.mp = 0; S.fp = 1; S.sum = 1;
      },
      update(S, t, dt) {
        // the race: he's always just ahead
        const race = (A, speed, ph, landX) => {
          if (A.x < landX) { A.x += speed * dt; A.y = 548; A.grounded = false; stroke(A, (S[ph] += dt * 9), dt); return false; }
          return true;
        };
        const fDone = race(S.fl, 230, 'fp', 1090), mDone = race(S.m, 205, 'mp', 1040);
        if (fDone) { S.fl.grounded = true; S.fl.y = 520; S.fl.x = 1110; S.fl.f = -1; S.fl.pose(Math.floor(t * 4) % 2 ? FK.victory : CHEER, 10); if (!S.fw) { S.fw = true; Au().play('cheer', 0.5); } }
        if (mDone) { S.m.y = 548; S.m.grounded = false; SL.copyPose(S.m.tmp, K.swim); S.m.tmp[10] = 0.2; S.m.tmp[2] = 2.6 + Math.sin(t * 9) * 0.3; S.m.p.set(S.m.tmp, 10); if (!S.mw) { S.mw = true; MK.splash(S.m.x, 560, 10, 300); Au().play('whoosh', 0.5); } }
        S.sum = Math.min(9, 1 + Math.floor(t * 1.3));
        S.m.update(dt); S.fl.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#f7b37a', '#fde3b3', 470);
        ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(700, 430, 70, 0, TAU); ctx.fill();
        // the Salt Coast and its lighthouse on the left, Emberfall on the right
        ctx.fillStyle = '#6b6b70'; ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(0, 330); ctx.lineTo(120, 350); ctx.lineTo(200, 470); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        lighthouse(ctx, 70, 345, 190, 0, '255,240,190');
        emberfall(ctx, 1110, 474, 0.9, 0.6);
        ctx.fillStyle = '#b8935f'; ctx.beginPath(); ctx.moveTo(1060, 720); ctx.quadraticCurveTo(1100, 520, 1280, 515); ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
        sea(ctx, 470, t, '#3f93d6', '#2c74b6');
        S.m.draw(ctx); S.fl.draw(ctx);
        wet(ctx, S.m, t, '#3f93d6', 540); wet(ctx, S.fl, t, '#3f93d6', 540);
        C.fx(ctx);
        // the score
        ctx.fillStyle = INK; ctx.font = 'bold 32px "Bangers", Impact, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
        ctx.fillText('SUMMER ' + S.sum, 1230, 104);
        ctx.font = 'bold 24px "Bangers", Impact, sans-serif';
        ctx.fillText('FLARIS ' + S.sum + '  —  MAREN 0', 1230, 138);
      },
    },
    {
      dur: 7.5,
      cap: 'Then one winter the fire in Emberfall went out, and he went away to fight for it. She stayed. She kept the light on. She kept the score.',
      init(S) { S.m = new C.Actor(D, 0.62).at(372, 156, 1).snap(LOOK); },
      update(S, t, dt) {
        S.m.breathe(LOOK, t, 0.6);
        if (Math.random() < dt * 30) FX.add({ type: 'flake', x: U.rand(0, 1280), y: -10, vx: U.rand(-40, 10), vy: U.rand(50, 110), life: 9, size: U.rand(2, 4), rot: 0, vr: U.rand(-2, 2), color: '240,246,255', add: false, layer: 1 });
        S.m.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#101827', '#26334a', 520);
        // the cliff and the tower
        ctx.fillStyle = '#2b2d36'; ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 470); ctx.lineTo(300, 480); ctx.lineTo(520, 560); ctx.lineTo(560, 720); ctx.closePath(); ctx.fill();
        const L = lighthouse(ctx, 330, 490, 330, 1, '255,240,190');
        // a dark Emberfall, far away
        emberfall(ctx, 1080, 522, 0.6, 0, '#2a2226');
        sea(ctx, 520, t, '#1d3b5e', '#152c47');
        beam(ctx, L.x, L.y, 0.12 + Math.sin(t * 0.8) * 0.18, 1100, '255,240,190', 0.9);
        beam(ctx, L.x, L.y, Math.PI - 0.12 - Math.sin(t * 0.8) * 0.18, 500, '255,240,190', 0.4);
        S.m.draw(ctx);
        // her tally, chalked on the tower door
        ctx.fillStyle = '#3b3a44'; ctx.fillRect(310, 430, 40, 60); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(310, 430, 40, 60);
        ctx.strokeStyle = '#eef3ea'; ctx.lineWidth = 1.6;
        for (let i = 0; i < 9; i++) { const xx = 315 + (i % 5) * 6 + Math.floor(i / 5) * 2, yy = 440 + Math.floor(i / 5) * 16; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 10); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(313, 448); ctx.lineTo(341, 441); ctx.stroke();
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'She brought the Heart of Legends home and set it in the lighthouse lamp. Now the light that crosses the bay every night is blue, and it reaches all the way to Emberfall.',
      init(S) { S.m = new C.Actor(D, 0.62).at(372, 156, 1).snap(LOOK); S.lit = 0; },
      update(S, t, dt) {
        if (t < 1.2) S.m.breathe(LOOK, t, 0.6);
        else if (t < 2.4) { S.m.f = -1; S.m.pose(K.raise, 8); }
        else S.m.pose(t < 4 ? K.portrait : K.victory, 5);
        if (t > 2.4 && !S.set) { S.set = true; Au().play('bell', 0.8); FX.ring(330, 120, { r0: 10, r1: 140, life: 0.5, color: BLUE, w: 4, add: false }); }
        S.lit = t > 2.4 ? Math.min(1, S.lit + dt * 2) : 0;
        // across the bay, a small flame waves back
        if (t > 5 && Math.random() < dt * 20) FX.add({ type: 'fire', x: 1120 + Math.sin(t * 5) * 6, y: 492, vx: U.rand(-10, 10), vy: -U.rand(40, 90), life: 0.4, size: 5, size1: 1 });
        S.m.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#18243a', '#3b4d6b', 520);
        ctx.fillStyle = '#2b2d36'; ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 470); ctx.lineTo(300, 480); ctx.lineTo(520, 560); ctx.lineTo(560, 720); ctx.closePath(); ctx.fill();
        const L = lighthouse(ctx, 330, 490, 330, 1, S.lit > 0 ? BLUE : '255,240,190');
        emberfall(ctx, 1080, 522, 0.6, 1, '#4a3631');
        sea(ctx, 520, t, '#1f4672', '#173659');
        const ang = U.lerp(-0.6, 0.06, U.clamp((t - 2.6) / 2.6, 0, 1)) + (t > 5.2 ? Math.sin((t - 5.2) * 0.9) * 0.05 : 0);
        if (t < 2.4) beam(ctx, L.x, L.y, 0.1 + Math.sin(t) * 0.1, 900, '255,240,190', 0.7);
        else beam(ctx, L.x, L.y, ang, 1150, BLUE, S.lit);
        if (S.lit > 0) C.heart(ctx, L.x, L.y + 2, 9, t, BLUE, S.lit);
        else { const J = S.m.J; if (t > 1.2) C.heart(ctx, J.hF.x, J.hF.y - 10, 8, t, BLUE, 1); }
        S.m.draw(ctx);
        // the far shore lights up where the beam lands
        if (t > 4.6) C.bloom(ctx, 1120, 494, 90, BLUE, Math.min(1, (t - 4.6) * 1.5) * 0.8);
        C.fx(ctx);
      },
    },
    {
      dur: 10.5,
      cap: 'The morning after, two champions stood on the old starting rock, and dived. Nobody saw who touched the far shore first. They are still arguing about it.',
      init(S) {
        S.m = new C.Actor(D, 1.05).at(330, 516, 1).snap(K.idle); S.fl = new C.Actor(FL, 1.05).at(425, 516, 1).snap(FK.idle);
        S.q = 0; S.mp = 0; S.fp = 0.5;
      },
      update(S, t, dt) {
        const pair = [[S.m, K, 'mp'], [S.fl, FK, 'fp']];
        if (t < 1.6) { S.m.f = 1; S.fl.f = -1; S.m.pose(t < 0.8 ? K.idle : POINT, 8); S.fl.pose(t < 1.1 ? FK.idle : POINT, 8); }
        else if (t < 2.3) { S.m.f = S.fl.f = 1; S.m.pose(CROUCH, 10); S.fl.pose(CROUCH, 10); }
        else if (t < 2.9) {
          // the dive
          const u = (t - 2.3) / 0.6;
          for (const [A, , k] of pair) {
            if (!A.d0) { A.d0 = A.x; A.grounded = false; Au().play('whoosh', 0.6); }
            A.x = A.d0 + u * 170; A.y = 516 + 52 - Math.sin(u * Math.PI) * 90 + u * 60;
            SL.copyPose(A.tmp, DIVE); A.tmp[10] = 0.6 + u * 1.0; A.p.set(A.tmp, 30);
          }
        } else {
          for (const [A, , k] of pair) {
            if (!A.in) { A.in = true; MK.splash(A.x, 566, 16, 420); Au().play('whoosh', 0.8); }
            A.y = 640; A.x += 190 * dt; stroke(A, (S[k] += dt * 10), dt);
          }
        }
        if (t > 7.4) S.q = Math.min(1, S.q + dt * 2);
        if (t > 7.4 && !S.qs) { S.qs = true; Au().play('clack', 0.8); }
        S.m.update(dt); S.fl.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#bfe4f7', '#f3fbff', 560);
        ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(1050, 140, 60, 0, TAU); ctx.fill();
        emberfall(ctx, 1110, 562, 0.5, 0.2);
        sea(ctx, 560, t, '#4aa3e0', '#3685c8');
        // the starting rock
        ctx.fillStyle = '#8a8579'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(220, 720); ctx.lineTo(240, 540); ctx.quadraticCurveTo(380, 500, 520, 526); ctx.lineTo(560, 720); ctx.closePath(); ctx.fill(); ctx.stroke();
        board(ctx, 112, 470, 9, 0, S.q);
        S.m.draw(ctx); S.fl.draw(ctx);
        wet(ctx, S.m, t, '#4aa3e0', 630); wet(ctx, S.fl, t, '#4aa3e0', 630);
        C.fx(ctx);
      },
    },
  ];

  D.ending = { id: 'maren', title: 'The Long Swim', def: D, music: 'ending', shots };
})();
