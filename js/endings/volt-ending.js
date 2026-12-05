/* Stick Legends — Volt champion ending: "The Last Delivery" */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'volt'; });
  if (!D) return;
  const K = D.K;
  const YEL = '255,214,40';
  const INK = SL.INK;

  const OFFICIAL = C.civ({ rim: '#7d6a9a', width: 4.8 });
  OFFICIAL.decor = {
    hair(ctx, pup, J, alpha) {
      // a tall ceremonial hat
      const s = J.s, ux = J.up.x, uy = J.up.y;
      ctx.globalAlpha = alpha;
      ctx.save();
      ctx.translate(J.head.x + ux * 8 * s, J.head.y + uy * 8 * s);
      ctx.rotate(Math.atan2(uy, ux) + Math.PI / 2);
      ctx.fillStyle = INK;
      ctx.fillRect(-12 * s, -2 * s, 24 * s, 4 * s);
      ctx.fillRect(-8 * s, -22 * s, 16 * s, 21 * s);
      ctx.fillStyle = '#c9a23a';
      ctx.fillRect(-8 * s, -8 * s, 16 * s, 3 * s);
      ctx.restore();
    },
  };
  const KIDS = [C.civ({ rim: '#e07a5f', width: 4.2 }), C.civ({ rim: '#5f8fe0', width: 4.2 }), C.civ({ rim: '#7ab55c', width: 4.2 })];
  const read = P(0.05, 0.2, 1.3, 1.5, 1.1, 1.6, 0.1, -0.05, -0.1, -0.05);
  const shock = P(-0.2, -0.3, 2.4, 0.6, 2.2, 0.6, 0.15, -0.1, -0.15, -0.05);
  const tap = P(0.05, 0.1, 0.3, 2.4, -0.2, 2.3, 0.1, -0.05, -0.45, -0.6);
  const lookUp = P(-0.15, -0.6, 0.3, 0.3, -0.2, 0.3, 0.12, -0.08, -0.12, -0.05);
  const raise = P(-0.1, -0.5, 2.9, 0.1, 2.7, 0.15, 0.4, -0.3, -0.4, -0.2);
  const sitEdge = P(-0.05, 0.1, 0.4, 0.5, -0.4, 0.4, 1.55, 0.2, 1.4, 0.35);
  const cheer = P(-0.1, -0.4, 2.9, 0.2, 2.6, 0.3, 0.3, -0.3, -0.3, -0.2);
  const flop = P(-0.4, -0.3, 2.4, 0.3, -1.6, 0.4, 1.5, -0.2, 1.3, -0.1);

  /** lattice lightning tower */
  function tower(ctx, x, y, h, lit) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 70, y); ctx.lineTo(x - 16, y - h);
    ctx.moveTo(x + 70, y); ctx.lineTo(x + 16, y - h);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const n = 7;
    for (let i = 0; i < n; i++) {
      const y0 = y - (h * i) / n, y1 = y - (h * (i + 1)) / n;
      const w0 = 70 - (54 * i) / n, w1 = 70 - (54 * (i + 1)) / n;
      ctx.moveTo(x - w0, y0); ctx.lineTo(x + w1, y1);
      ctx.moveTo(x + w0, y0); ctx.lineTo(x - w1, y1);
      ctx.moveTo(x - w1, y1); ctx.lineTo(x + w1, y1);
    }
    ctx.stroke();
    // platform + rod + cradle
    ctx.fillStyle = '#4a4752';
    ctx.fillRect(x - 40, y - h - 10, 80, 12);
    ctx.strokeRect(x - 40, y - h - 10, 80, 12);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y - h - 10); ctx.lineTo(x, y - h - 110);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y - h - 70, 16, 0, Math.PI);
    ctx.stroke();
    if (lit > 0) C.bloom(ctx, x, y - h - 70, 200 * lit, YEL, lit);
    ctx.restore();
  }
  function rain(ctx, t, n, alpha, wind) {
    ctx.strokeStyle = 'rgba(170,190,225,' + alpha + ')';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const r = U.rng(5);
    for (let i = 0; i < n; i++) {
      const sp = 700 + r() * 500, x0 = r() * 1500 - 100, y0 = r() * 760;
      const y = (y0 + t * sp) % 760 - 20, x = ((x0 + t * sp * wind) % 1500 + 1500) % 1500 - 110;
      ctx.moveTo(x, y);
      ctx.lineTo(x + wind * 18, y + 18);
    }
    ctx.stroke();
  }
  function village(ctx, t, lit, festive) {
    const hs = [[120, 130, 110], [300, 150, 130], [470, 120, 100], [810, 140, 120], [990, 120, 110], [1170, 150, 125]];
    hs.forEach(function (h, i) {
      const l = typeof lit === 'number' ? lit : lit[i];
      C.house(ctx, h[0], 560, h[1], h[2], festive ? '#6b5a7a' : '#2c3140', festive ? '#3a2f48' : '#1b1f2a', '255,220,110', l);
    });
    if (festive) {
      // strings of paper lanterns between the houses
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      for (const [a, b] of [[120, 300], [300, 470], [810, 990], [990, 1170]]) {
        ctx.beginPath();
        ctx.moveTo(a, 420);
        ctx.quadraticCurveTo((a + b) / 2, 470, b, 420);
        ctx.stroke();
        for (let k = 1; k < 4; k++) {
          const x = a + ((b - a) * k) / 4, y = 420 + Math.sin((k / 4) * Math.PI) * 25;
          C.lantern(ctx, x, y + 10, 0.8, t, x);
        }
      }
    }
  }

  const shots = [];

  // 1 — gone before the confetti lands
  shots.push({
    dur: 6,
    cap: 'VOLT won the tournament so fast that half the crowd was still cheering for the semifinal.',
    init(S) {
      S.f = new C.Actor(D, 1.7).at(640, 560, -1).snap(K.victory);
      S.roar = false;
    },
    update(S, t, dt) {
      const f = S.f;
      f.breathe(K.victory, t, 0.6);
      if (t > 1.6 && !S.roar) {
        S.roar = true;
        Au().play('cheer');
        Au().play('taiko', 0.8);
        C.confetti(0, 1280, -20, 60);
      }
      if (S.roar && Math.random() < dt * 8) C.confetti(0, 1280, -20, 3);
      if (t > 3.4 && !S.gone) {
        S.gone = true;
        f.alpha = 0;
        FX.arc(f.x, 560, f.x + 30, -600, { life: 0.35, w: 12, branch: 3 });
        FX.boltBurst(f.x, 500, 30, 600, 1.4);
        FX.decal(f.x, 560, 70, 'zap', 8);
        Au().play('thunder', 0.8);
        S.flash = 0.8;
      }
      if (S.flash) S.flash = Math.max(0, S.flash - dt * 2.5);
      if (S.gone && Math.random() < dt * 6) FX.add({ type: 'zap', x: 640 + U.rand(-30, 30), y: 556 - U.rand(0, 20), rot: -Math.PI / 2 + U.rand(-0.8, 0.8), len: U.rand(10, 24), life: 0.08, size: 2, color: YEL });
      f.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#2b2d5c'], [0.5, '#c25a6e'], [1, '#f4a76b']]);
      Art.sun(ctx, 1040, 420, 90, '#ffe9a8', '#ffb35c', '255,200,120', true, '#f4a76b');
      ctx.save();
      C.cam(ctx, 640, 380, 1.1 - t * 0.015);
      Art.crowd(ctx, 12, -400, 1700, 520, 5, t, S.roar ? 1 : 0.3, ['#3a2b45', '#4a3452', '#5a3d5e', '#6a476a', '#7a5276']);
      ctx.fillStyle = '#d9c3a0';
      ctx.fillRect(-300, 560, 1900, 200);
      ctx.fillStyle = INK;
      ctx.fillRect(-300, 556, 1900, 5);
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
      if (S.flash) C.wash(ctx, '255,250,220', S.flash);
    },
  });

  // 2 — the ceremony nobody finished
  shots.push({
    dur: 6.5,
    cap: 'There was a speech. A parade. A golden trophy. He was gone before the first sentence ended.',
    init(S) {
      S.o = new C.Actor(OFFICIAL, 1.5).at(400, 590, 1).snap(read);
      S.f = new C.Actor(D, 1.5).at(860, 590, -1).snap(tap);
      S.heart = true;
      S.note = null;
    },
    update(S, t, dt) {
      const o = S.o, f = S.f;
      if (t < 2.6) {
        o.breathe(read, t, 0.4);
        // tap tap tap
        SL.copyPose(f.tmp, tap);
        f.tmp[9] = -0.6 + Math.abs(Math.sin(t * 9)) * 0.45;
        f.tmp[1] += Math.sin(t * 2) * 0.05;
        f.p.set(f.tmp, 30);
        if (Math.floor(t * 9 / Math.PI) !== Math.floor((t - dt) * 9 / Math.PI)) Au().play('ui');
      } else if (!S.zip) {
        S.zip = true;
        S.heart = false;
        f.alpha = 0;
        FX.arc(860, 520, 640, 500, { life: 0.2, w: 5 });
        FX.arc(640, 500, 1500, 420, { life: 0.25, w: 5, branch: 2 });
        FX.boltBurst(640, 500, 16, 400, 0.9);
        Au().play('zap');
        Au().play('whoosh');
        S.note = { x: 640, y: 470, vy: 30 };
      }
      if (S.zip) {
        o.pose(t < 3.4 ? read : shock, 8);
        if (t > 3.4 && !S.gasp) { S.gasp = true; Au().play('back'); }
        if (S.note) {
          S.note.y = Math.min(586, S.note.y + 40 * dt);
          S.note.x = 640 + Math.sin(t * 3) * 20 * (1 - (S.note.y - 470) / 120);
        }
      }
      o.update(dt);
      f.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#f6e6c4'], [0.6, '#f2d39a'], [1, '#e9b777']]);
      ctx.save();
      C.cam(ctx, 640, 400, 1.15);
      // stage banners
      Art.banner(ctx, 200, 150, 90, 260, '#e8b40f', '#1c1b1f', t, 'bolt');
      Art.banner(ctx, 1080, 150, 90, 260, '#e8b40f', '#1c1b1f', t, 'bolt');
      ctx.fillStyle = '#b08a5a';
      ctx.fillRect(-300, 590, 1900, 200);
      ctx.fillStyle = INK;
      ctx.fillRect(-300, 586, 1900, 5);
      // pedestal + cushion
      ctx.fillStyle = '#7a5a3a';
      ctx.fillRect(610, 500, 60, 90);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.strokeRect(610, 500, 60, 90);
      ctx.fillStyle = '#b8323a';
      ctx.beginPath();
      ctx.ellipse(640, 497, 40, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (S.heart) C.heart(ctx, 640, 470, 9, t, YEL);
      // the scroll
      const o = S.o;
      if (!S.zip || t < 3.4) {
        ctx.fillStyle = '#fff6e0';
        const hx = o.J.hF.x, hy = o.J.hF.y;
        ctx.fillRect(hx - 4, hy - 30, 30, 60);
        ctx.strokeRect(hx - 4, hy - 30, 30, 60);
      }
      S.o.draw(ctx);
      S.f.draw(ctx);
      if (S.note) {
        ctx.save();
        ctx.translate(S.note.x, S.note.y);
        ctx.rotate(Math.sin(t * 3) * 0.3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-16, -11, 32, 22);
        ctx.strokeRect(-16, -11, 32, 22);
        ctx.fillStyle = '#e8b40f';
        ctx.beginPath();
        ctx.moveTo(2, -8); ctx.lineTo(-6, 1); ctx.lineTo(0, 1); ctx.lineTo(-3, 9); ctx.lineTo(7, -2); ctx.lineTo(1, -2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      C.fx(ctx);
      ctx.restore();
    },
  });

  // 3 — across the world in a minute
  const BIOMES = [
    { sky: [[0, '#7fc4ef'], [0.6, '#b8e1f5'], [1, '#e8f6fb']], far: '#8fb98a', near: '#5f9a52', ground: '#4f8a3e' },
    { sky: [[0, '#f29a5a'], [0.6, '#f6c27a'], [1, '#fde3a8']], far: '#3f6f9a', near: '#2f5b86', ground: '#2a6fa8', water: true },
    { sky: [[0, '#151a3a'], [0.6, '#2b3466'], [1, '#4a5a8a']], far: '#3a4470', near: '#d8e2f0', ground: '#e8eef6', snow: true },
  ];
  shots.push({
    dur: 6.2,
    cap: 'He had one last delivery to make. The most important one he had ever carried.',
    init(S) {
      S.f = new C.Actor(D, 1.3).at(0, 580, 1).snap(PO.stand);
      S.bi = 0;
      S.flash = 0;
    },
    update(S, t, dt) {
      const f = S.f;
      f.run(dt, 2600);
      // run pose leans hard forward
      f.p.tgt[0] = 0.75;
      f.update(dt);
      const bi = t < 2 ? 0 : t < 4.1 ? 1 : 2;
      if (bi !== S.bi) { S.bi = bi; S.flash = 0.9; Au().play('zap'); }
      if (S.flash) S.flash = Math.max(0, S.flash - dt * 3);
      FX.arc(f.x - 260, 560 + U.rand(-20, 20), f.x - 20, 540 + U.rand(-30, 10), { life: 0.08, w: 3, jag: 0.12 });
      if (BIOMES[bi].water && Math.random() < 0.8) FX.add({ type: 'flake', x: f.x - 30, y: 580, vx: U.rand(-500, -200), vy: U.rand(-300, -100), ay: 1200, life: 0.5, size: U.rand(2, 4), color: '220,240,255', add: false });
      if (BIOMES[bi].snow && Math.random() < 0.6) FX.add({ type: 'smoke', x: f.x - 20, y: 575, vx: U.rand(-400, -150), vy: U.rand(-80, -20), drag: 2, life: 0.6, size: 10, size1: 30, color: '255,255,255', add: false, alpha: 0.8 });
    },
    draw(ctx, S, t) {
      const B = BIOMES[S.bi], x = S.f.x;
      Art.sky(ctx, B.sky);
      if (S.bi === 2) Art.stars(ctx, 4, 90, t, 0, 1280, 0, 400);
      if (S.bi === 1) Art.sun(ctx, 900, 480, 120, '#fff2b0', '#ffc26a', '255,200,120', true, '#f6c27a');
      // parallax layers
      ctx.save();
      ctx.translate(-((x * 0.05) % 1500), 0);
      Art.ridge(ctx, 11 + S.bi, -100, 3000, 470, 60, 200, 90, B.far);
      ctx.restore();
      ctx.save();
      ctx.translate(-((x * 0.25) % 1500), 0);
      if (B.water) {
        ctx.fillStyle = B.near;
        for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(i * 400, 520, 80, 10, 0, 0, Math.PI * 2); ctx.fill(); }
      } else Art.ridge(ctx, 21 + S.bi, -100, 3000, 540, 30, 110, 60, B.near);
      ctx.restore();
      ctx.save();
      C.cam(ctx, x + 180, 420, 1.05);
      ctx.fillStyle = B.ground;
      ctx.fillRect(x - 1000, 580, 2600, 300);
      ctx.fillStyle = INK;
      ctx.fillRect(x - 1000, 577, 2600, 4);
      // ground details rushing by
      const r = U.rng(3 + S.bi);
      ctx.fillStyle = B.water ? '#d8f0ff' : 'rgba(0,0,0,0.18)';
      for (let i = 0; i < 40; i++) {
        const gx = Math.floor((x - 1000) / 260) * 260 + i * 65 + r() * 30;
        ctx.fillRect(gx, 595 + r() * 60, B.water ? 40 : 18, 3);
      }
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
      // speed lines
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      const rr = U.rng(Math.floor(t * 30));
      for (let i = 0; i < 14; i++) ctx.fillRect(rr() * 1280, rr() * 720, 80 + rr() * 200, 2);
      if (S.flash) C.wash(ctx, '255,250,220', S.flash);
    },
  });

  // 4 — Storm Peak, dark for years
  shots.push({
    dur: 6.5,
    cap: 'Storm Peak. The village he grew up in — its lights dead since the Great Storm wrecked the old tower.',
    init(S) {
      S.f = new C.Actor(D, 1.3).at(1100, 560, -1).snap(PO.stand);
      S.f.alpha = 0;
    },
    update(S, t, dt) {
      const f = S.f;
      if (t > 0.8 && !S.arr) {
        S.arr = true;
        f.alpha = 1;
        f.snap(K.heroLand);
        FX.arc(1100, -100, 1100, 560, { life: 0.3, w: 10, branch: 3 });
        FX.boltBurst(1100, 540, 24, 500, 1.2);
        Au().play('thunder', 0.8);
        S.flash = 0.7;
      }
      if (S.arr) {
        if (t < 1.6) f.pose(K.heroLand, 12);
        else if (f.x > 760) f.walk(dt, 110);
        else f.pose(lookUp, 4);
      }
      if (S.flash) S.flash = Math.max(0, S.flash - dt * 2);
      f.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#14182a'], [0.6, '#252c44'], [1, '#3b4560']]);
      Art.cloud(ctx, 300, 90, 600, 90, '#2c3247', '#2c3247', 3);
      Art.cloud(ctx, 1000, 60, 700, 110, '#262b3e', '#262b3e', 4);
      Art.ridge(ctx, 41, -100, 1400, 470, 80, 220, 80, '#1f2436');
      ctx.save();
      C.cam(ctx, 660, 380, 1.0 + t * 0.01);
      village(ctx, t, 0, false);
      tower(ctx, 650, 560, 330, 0);
      ctx.fillStyle = '#262a36';
      ctx.fillRect(-300, 560, 1900, 220);
      ctx.fillStyle = INK;
      ctx.fillRect(-300, 557, 1900, 4);
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
      rain(ctx, t, 160, 0.55, -0.15);
      if (S.flash) C.wash(ctx, '255,250,220', S.flash);
    },
  });

  // 5 — everything he had
  shots.push({
    dur: 7.5,
    cap: 'So he set the Heart of Legends in the tower... and gave it everything he had.',
    init(S) {
      S.f = new C.Actor(D, 1.0).at(650, 220, 1).snap(PO.stand);
      S.lit = [0, 0, 0, 0, 0, 0];
      S.tw = 0;
      S.flash = 0;
    },
    update(S, t, dt) {
      const f = S.f;
      if (t < 1.0) f.pose(PO.stand, 6);
      else f.pose(raise, 5);
      if (t > 1.0 && t < 3.6) {
        const k = (t - 1) / 2.6;
        if (Math.random() < 0.4 + k) {
          const a = Math.random() * Math.PI * 2, r = U.rand(60, 160);
          FX.arc(650 + Math.cos(a) * r, 160 + Math.sin(a) * r, 650, 150, { life: 0.06, w: 2 + k * 3, jag: 0.3 });
        }
        if (Math.random() < dt * 6) Au().play('crackle', 0.4 + k * 0.6);
      }
      if (t > 3.6 && !S.bolt) {
        S.bolt = true;
        S.flash = 1;
        FX.arc(650, -900, 650, 150, { life: 0.5, w: 26, branch: 5 });
        FX.arc(650, 160, 650, 120, { life: 0.5, w: 12 });
        FX.boltBurst(650, 150, 60, 900, 1.8);
        FX.ring(650, 150, { r0: 20, r1: 600, life: 0.8, color: YEL, w: 10 });
        Au().play('thunder', 1.4);
        Au().play('boom', 0.8);
      }
      if (S.bolt) {
        S.tw = Math.min(1, S.tw + dt * 1.5);
        for (let i = 0; i < 6; i++) {
          const want = U.clamp((t - 4.1 - i * 0.35) * 3, 0, 1);
          if (want > 0 && S.lit[i] === 0) { Au().play('chime'); FX.arc(650, 150, [120, 300, 470, 810, 990, 1170][i], 470, { life: 0.18, w: 3 }); }
          S.lit[i] = want;
        }
      }
      if (S.flash) S.flash = Math.max(0, S.flash - dt * 0.9);
      f.update(dt);
    },
    draw(ctx, S, t) {
      const after = S.bolt ? S.tw : 0;
      Art.sky(ctx, [[0, '#14182a'], [0.6, '#252c44'], [1, '#3b4560']]);
      if (after > 0) { ctx.globalAlpha = after; Art.sky(ctx, [[0, '#1a1f3a'], [0.6, '#3a3f6a'], [1, '#6a6a9a']]); ctx.globalAlpha = 1; }
      Art.ridge(ctx, 41, -100, 1400, 470, 80, 220, 80, '#1f2436');
      const z = S.bolt ? 0.8 : 1.35 - t * 0.05;
      ctx.save();
      C.cam(ctx, 650, S.bolt ? 360 : 230, Math.max(0.8, z));
      village(ctx, t, S.lit, false);
      tower(ctx, 650, 560, 330, after);
      ctx.fillStyle = '#262a36';
      ctx.fillRect(-300, 560, 1900, 220);
      ctx.fillStyle = INK;
      ctx.fillRect(-300, 557, 1900, 4);
      S.f.draw(ctx);
      C.heart(ctx, 650, 150, 7, t, YEL);
      C.fx(ctx);
      ctx.restore();
      if (!S.bolt) rain(ctx, t, 160, 0.55, -0.15);
      else rain(ctx, t, Math.round(160 * (1 - after)), 0.55 * (1 - after), -0.15);
      if (S.flash) C.wash(ctx, '255,252,230', S.flash);
    },
  });

  // 6 — a race he loses on purpose
  shots.push({
    dur: 7.5,
    cap: 'Storm Peak shone again. And for once in his life, Volt was in no hurry at all.',
    init(S) {
      S.kids = KIDS.map(function (k, i) { return new C.Actor(k, 0.85).at(240 + i * 50, 590, 1).snap(PO.stand); });
      S.f = new C.Actor(D, 1.2).at(120, 590, 1).snap(PO.stand);
      S.ph = 0;
    },
    update(S, t, dt) {
      S.kids.forEach(function (k, i) {
        if (k.x < 1000 - i * 30) k.run(dt, 200 + i * 15);
        else k.pose(cheer, 6);
        k.update(dt);
      });
      const f = S.f;
      if (t < 4.6) {
        // jogging *very* slowly, making a show of it
        f.run(dt, 150);
        f.p.tgt[0] = 0.2;
        f.p.tgt[1] = -0.3;
      } else if (!S.flop) {
        S.flop = true;
        Au().play('land');
        FX.dust(f.x, 590, 8);
        Au().play('cheer');
        C.confetti(600, 1200, -20, 40);
      } else f.pose(flop, 8);
      f.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#7fb6e8'], [0.6, '#b2d6f2'], [1, '#f4e6c8']]);
      Art.sun(ctx, 1100, 140, 60, '#fff6c8', '#ffd76a', '255,220,140', false);
      Art.ridge(ctx, 41, -100, 1400, 470, 80, 220, 80, '#8a92b8');
      ctx.save();
      C.cam(ctx, 640, 390, 1.0);
      village(ctx, t, 1, true);
      tower(ctx, 650, 560, 330, 0.5);
      ctx.fillStyle = '#cdbf9e';
      ctx.fillRect(-300, 590, 1900, 220);
      ctx.fillStyle = INK;
      ctx.fillRect(-300, 587, 1900, 4);
      // finish ribbon
      ctx.strokeStyle = '#d9362b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(960, 520);
      if (S.kids[0].x < 960) ctx.lineTo(980, 520);
      else ctx.lineTo(970, 560);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.fillRect(956, 510, 5, 80);
      for (const k of S.kids) k.draw(ctx);
      S.f.draw(ctx);
      C.heart(ctx, 650, 160, 6, t, YEL);
      C.fx(ctx);
      ctx.restore();
    },
  });

  // 7 — epilogue: ...almost no hurry
  shots.push({
    dur: 6.5,
    cap: '...Well. ALMOST no hurry.',
    init(S) {
      S.f = new C.Actor(D, 1.6).at(620, 470, 1).snap(sitEdge);
    },
    update(S, t, dt) {
      const f = S.f;
      if (t < 3.2) f.breathe(sitEdge, t, 0.6);
      else if (t < 3.8) {
        f.pose(PO.stand, 10);
        if (!S.bell) { S.bell = true; Au().play('chime'); }
      } else if (!S.gone) {
        S.gone = true;
        f.alpha = 0;
        FX.arc(f.x, 400, 1600, 200, { life: 0.3, w: 8, branch: 2 });
        FX.boltBurst(f.x, 400, 24, 500, 1.2);
        FX.decal(f.x, 470, 40, 'zap', 6);
        Au().play('zap', 1.2);
        Au().play('whoosh');
      }
      f.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#3b3a78'], [0.45, '#d9708a'], [0.8, '#f8b26a'], [1, '#ffe2a0']]);
      Art.sun(ctx, 640, 640, 140, '#fff4c0', '#ffc070', '255,210,130', true, '#ffe2a0');
      Art.ridge(ctx, 52, -100, 1400, 640, 40, 140, 70, '#5a3d62');
      ctx.save();
      C.cam(ctx, 640, 420, 1.2 + t * 0.02);
      // the top of the tower
      ctx.fillStyle = '#4a4752';
      ctx.fillRect(500, 470, 260, 16);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.strokeRect(500, 470, 260, 16);
      ctx.beginPath();
      ctx.moveTo(530, 486); ctx.lineTo(560, 760);
      ctx.moveTo(730, 486); ctx.lineTo(700, 760);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(720, 470); ctx.lineTo(720, 340);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(720, 380, 16, 0, Math.PI);
      ctx.stroke();
      C.heart(ctx, 720, 368, 6, t, YEL);
      C.bloom(ctx, 720, 368, 120, YEL, 0.5);
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
    },
  });

  D.ending = { id: 'volt', title: 'The Last Delivery', def: D, music: 'ending', shots };
})();
