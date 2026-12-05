/* Stick Legends — Flaris champion ending: "The Eternal Hearth" */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const F = SL.Roster.find(function (d) { return d.id === 'flaris'; });
  if (!F) return;
  const K = F.K;
  const GOLD = '255,200,90';

  const VILL = [
    C.civ({ body: '#2b2622', rim: '#a89a8c', rimBack: '#6d6259' }),
    C.civ({ body: '#262028', rim: '#b4a3b0', rimBack: '#6e6370' }),
    C.civ({ body: '#20262b', rim: '#9fb0bc', rimBack: '#5f6d78' }),
  ];
  const KID = C.civ({ body: '#2d1f1a', rim: '#ffc79a', rimBack: '#a8724e', width: 4.2, eyeRGB: '255,220,160' });
  const hunch = P(0.32, 0.45, 0.25, 0.9, -0.1, 0.9, 0.1, -0.1, -0.1, -0.05);
  const punch = P(0.2, -0.05, 1.55, 0.05, -0.4, 2.2, 0.55, -0.4, -0.5, -0.15);
  const guard = P(0.12, -0.05, 0.95, 1.7, 0.5, 2.0, 0.55, -0.4, -0.5, -0.15);
  const offer = P(0.35, 0.15, 1.65, 0.1, 0.4, 0.9, 1.4, -1.5, 0.05, -1.65);
  const fistBump = P(0.3, 0.2, 1.4, 0.1, -0.2, 0.6, 1.4, -1.5, 0.05, -1.65);
  const proud = P(-0.04, -0.1, 0.5, 2.3, 0.45, 2.3, 0.2, -0.1, -0.2, -0.08);

  function villageBg(ctx, t, warm, cx) {
    // sky: cold grey-blue -> warm night
    const cold = [[0, '#1b2230'], [0.6, '#46505e'], [1, '#6f7680']];
    const hot = [[0, '#160a24'], [0.55, '#4a1a3a'], [1, '#c2512a']];
    Art.sky(ctx, cold);
    if (warm > 0) { ctx.globalAlpha = warm; Art.sky(ctx, hot); ctx.globalAlpha = 1; }
    if (warm > 0.2) Art.stars(ctx, 7, 80, t, 0, 1280, 0, 300);
    const px = -(cx - 640) * 0.15;
    ctx.save();
    ctx.translate(px, 0);
    Art.ridge(ctx, 31, -100, 1400, 430, 40, 190, 70, warm > 0.5 ? '#2a1424' : '#30363f');
    // volcano behind the village
    ctx.fillStyle = warm > 0.5 ? '#3a1a22' : '#3b4049';
    ctx.beginPath();
    ctx.moveTo(760, 480); ctx.lineTo(980, 210); ctx.lineTo(1060, 214); ctx.lineTo(1300, 480);
    ctx.closePath();
    ctx.fill();
    if (warm > 0) {
      C.bloom(ctx, 1020, 210, 160 * warm, '255,120,40', 0.6 * warm);
    }
    ctx.restore();
    // houses
    ctx.save();
    ctx.translate(-(cx - 640) * 0.5, 0);
    const hs = [[120, 120, 110], [300, 150, 130], [470, 110, 100], [1000, 140, 120], [1180, 120, 110], [1360, 150, 125]];
    hs.forEach(function (h, i) {
      const lit = U.clamp(warm * 3 - i * 0.3, 0, 1);
      C.house(ctx, h[0], 560, h[1], h[2], warm > 0.5 ? '#2b1814' : '#2c3036', warm > 0.5 ? '#170c10' : '#1d2026', '255,190,90', lit);
    });
    ctx.restore();
  }
  function hearth(ctx, x, y, s, fire, t) {
    // stone bowl on a pedestal
    ctx.fillStyle = '#2a2624';
    ctx.fillRect(x - 26 * s, y - 70 * s, 52 * s, 70 * s);
    ctx.fillStyle = '#3a3532';
    ctx.beginPath();
    ctx.moveTo(x - 80 * s, y - 108 * s);
    ctx.lineTo(x + 80 * s, y - 108 * s);
    ctx.quadraticCurveTo(x + 70 * s, y - 64 * s, x, y - 62 * s);
    ctx.quadraticCurveTo(x - 70 * s, y - 64 * s, x - 80 * s, y - 108 * s);
    ctx.fill();
    ctx.fillStyle = '#4b4540';
    ctx.fillRect(x - 86 * s, y - 114 * s, 172 * s, 9 * s);
    ctx.fillRect(x - 40 * s, y - 8 * s, 80 * s, 8 * s);
    if (fire > 0) {
      // flat warm light pool + layered cartoon flames
      ctx.fillStyle = 'rgba(255,150,60,' + 0.16 * fire + ')';
      ctx.beginPath();
      ctx.arc(x, y - 150 * s, 220 * s * (0.6 + 0.4 * fire), 0, Math.PI * 2);
      ctx.fill();
      const cols = ['#e8481a', '#ff9a1f', '#ffe878'];
      for (let L = 0; L < 3; L++) {
        ctx.fillStyle = cols[L];
        const k = 1 - L * 0.28;
        ctx.beginPath();
        ctx.moveTo(x - 76 * s * k, y - 108 * s);
        for (let i = 0; i <= 8; i++) {
          const n = U.noise(t * 5 + i * 2.1 + L);
          const fx = x + (i - 4) * 19 * s * k;
          const h = (60 + 70 * Math.sin(i * 1.3) * Math.sin(i * 1.3)) * s * fire * (0.8 + 0.3 * n) * k;
          ctx.lineTo(fx - 7 * s * k, y - 108 * s - h * 0.4);
          ctx.lineTo(fx + n * 6 * s, y - 108 * s - h);
        }
        ctx.lineTo(x + 76 * s * k, y - 108 * s);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  const shots = [];

  // 1 — the champion on the podium
  shots.push({
    dur: 6,
    cap: 'The Sky Colosseum roared a single name — FLARIS, champion of the Tournament of Legends!',
    init(S) {
      S.f = new C.Actor(F, 1.7).at(640, 452, 1).snap(K.victory);
      S.fw = 0.3;
    },
    update(S, t, dt) {
      S.f.breathe(K.victory, t, 1);
      S.f.update(dt);
      S.fw -= dt;
      if (S.fw <= 0) {
        S.fw = U.rand(0.35, 0.7);
        C.firework(U.rand(150, 1130), U.rand(80, 260), U.pick(['255,120,40', '255,210,90', '255,80,120', '255,255,255']));
        Au().play('boom', 0.2);
      }
      if (Math.random() < dt * 9) C.confetti(0, 1280, -20, 3);
      if (Math.random() < dt * 30) FX.flame(S.f.J.hF.x + U.rand(-8, 8), S.f.J.hF.y - 30, 0.5, 0, -80, 1);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#0b0620'], [0.5, '#2a0f3a'], [1, '#6b1f3a']]);
      Art.stars(ctx, 3, 120, t, 0, 1280, 0, 320);
      const z = 1 + t * 0.03;
      ctx.save();
      C.cam(ctx, 640, 360 - t * 6, z);
      FX.draw(ctx, 0);
      // stadium rim with lights
      ctx.fillStyle = '#140a1c';
      ctx.beginPath();
      ctx.ellipse(640, 640, 980, 380, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 26; i++) {
        const a = Math.PI + (i / 25) * Math.PI;
        const x = 640 + Math.cos(a) * 960, y = 640 + Math.sin(a) * 365;
        C.bloom(ctx, x, y, 24, '255,220,170', 0.5);
      }
      Art.crowd(ctx, 4, -360, 1640, 548, 5, t, 1, ['#22102a', '#2e1434', '#3a1a3c', '#47203f', '#552843']);
      // spotlights
      C.spot(ctx, 200, 280, -0.5 + Math.sin(t * 0.9) * 0.25, 520, 140, '255,230,190', 0.18);
      C.spot(ctx, 1080, 280, 0.5 - Math.sin(t * 0.8) * 0.25, 520, 140, '255,230,190', 0.18);
      C.spot(ctx, 640, -40, 0, 560, 120, '255,200,140', 0.22);
      // podium
      ctx.fillStyle = '#2b1a2c';
      ctx.fillRect(440, 560, 400, 140);
      ctx.fillStyle = '#3e2440';
      ctx.fillRect(540, 452, 200, 110);
      ctx.fillStyle = '#563058';
      ctx.fillRect(540, 452, 200, 8);
      ctx.fillRect(440, 560, 400, 8);
      Art.text(ctx, '1', 640, 532, { size: 56, color: '#ffd36a', stroke: '#2a0f20', sw: 6 });
      S.f.draw(ctx);
      C.heart(ctx, S.f.J.hF.x, S.f.J.hF.y - 26, 15, t, '255,150,60');
      C.fx(ctx);
      ctx.restore();
      Art.vignette(ctx, 0.6);
    },
  });

  // 2 — the road home
  shots.push({
    dur: 6,
    cap: 'But glory was never what he fought for. With the Heart of Legends in hand, he set off for home.',
    init(S) {
      S.f = new C.Actor(F, 1.5).at(380, 560, 1).snap(PO.stand);
      S.leaves = C.makeFall(40, { color: '#ffb36b', wind: -60, speed: 40, sway: 40, alpha: 0.6, petal: true });
    },
    update(S, t, dt) {
      S.f.walk(dt, 95);
      S.f.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#2a1450'], [0.45, '#b2416a'], [0.75, '#ff8a45'], [1, '#ffd27a']]);
      Art.sun(ctx, 820, 440, 150, '#fff3c4', '#ff7a3a', '255,150,60', true, '#ff9a55');
      const cx = S.f.x;
      ctx.save();
      ctx.translate(-(cx - 640) * 0.1, 0);
      Art.ridge(ctx, 12, -100, 1500, 470, 60, 170, 60, '#7a2f4f', 'rgba(255,170,110,0.5)', 2);
      ctx.restore();
      ctx.save();
      ctx.translate(-(cx - 640) * 0.35, 0);
      Art.ridge(ctx, 18, -200, 1800, 530, 30, 120, 50, '#4a1838');
      ctx.restore();
      ctx.save();
      C.cam(ctx, cx + 60, 400, 1.05);
      // cliff path
      ctx.fillStyle = '#220b1e';
      ctx.fillRect(-400, 560, 2400, 300);
      ctx.fillStyle = '#3a1630';
      ctx.fillRect(-400, 556, 2400, 6);
      // grass tufts
      ctx.strokeStyle = '#220b1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = -300; x < 2000; x += 11) {
        const h = 6 + 8 * (0.5 + 0.5 * Math.sin(x * 0.37));
        const sw = Math.sin(t * 2 + x * 0.05) * 3;
        ctx.moveTo(x, 558); ctx.lineTo(x + sw, 558 - h);
      }
      ctx.stroke();
      // long shadow
      ctx.fillStyle = 'rgba(30,5,20,0.45)';
      ctx.beginPath();
      ctx.ellipse(S.f.x - 90, 562, 120, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      S.f.draw(ctx);
      C.heart(ctx, S.f.J.hB.x, S.f.J.hB.y, 6, t, '255,150,60', 0.9);
      C.fx(ctx);
      ctx.restore();
      C.fall(ctx, S.leaves, 1 / 60, t);
      Art.vignette(ctx, 0.5, '40,0,20');
    },
  });

  // 3 — a village without fire
  shots.push({
    dur: 6.5,
    cap: 'Emberfall. Ten years ago its Great Hearth went cold, and the village had known nothing but winter since.',
    init(S) {
      S.f = new C.Actor(F, 1.45).at(-80, 560, 1).snap(PO.stand);
      S.v = [
        new C.Actor(VILL[0], 1.35).at(820, 560, -1).snap(hunch),
        new C.Actor(VILL[1], 1.3).at(1010, 560, -1).snap(hunch),
        new C.Actor(KID, 0.85).at(940, 560, -1).snap(hunch),
        new C.Actor(VILL[2], 1.4).at(1150, 560, -1).snap(hunch),
      ];
      S.ash = C.makeFall(120, { color: '#d9dde2', wind: 30, speed: 55, sway: 25, alpha: 0.7, size: 1.8 });
    },
    update(S, t, dt) {
      if (S.f.x < 520) S.f.walk(dt, 110);
      else S.f.breathe(PO.stand, t, 0.6);
      S.f.update(dt);
      S.v.forEach(function (v, i) {
        if (t > 3 + i * 0.25) v.pose(PO.look, 4);
        else v.breathe(hunch, t + i, 0.6);
        v.update(dt);
      });
    },
    draw(ctx, S, t) {
      villageBg(ctx, t, 0, 640);
      ctx.save();
      C.cam(ctx, 640, 380, 1);
      ctx.fillStyle = '#23272d';
      ctx.fillRect(-200, 560, 1700, 200);
      ctx.fillStyle = '#c8ccd2';
      ctx.globalAlpha = 0.35;
      ctx.fillRect(-200, 558, 1700, 5);
      ctx.globalAlpha = 1;
      hearth(ctx, 690, 560, 1.05, 0, t);
      for (const v of S.v) v.draw(ctx);
      S.f.draw(ctx);
      C.heart(ctx, S.f.J.hB.x, S.f.J.hB.y, 6, t, '255,150,60', 0.9);
      ctx.restore();
      C.fall(ctx, S.ash, 1 / 60, t);
      // cold, desaturated grade
      C.wash(ctx, '120,140,170', 0.18, 'multiply');
      Art.vignette(ctx, 0.65);
    },
  });

  // 4 — rekindling the Great Hearth
  shots.push({
    dur: 7.5,
    cap: 'He gave the Heart of Legends to the flame — and the Great Hearth roared back to life.',
    init(S) {
      S.f = new C.Actor(F, 1.45).at(560, 560, 1).snap(PO.stand);
      S.v = [
        new C.Actor(VILL[0], 1.35).at(860, 560, -1).snap(PO.look),
        new C.Actor(VILL[1], 1.3).at(1040, 560, -1).snap(PO.look),
        new C.Actor(KID, 0.85).at(960, 560, -1).snap(PO.look),
        new C.Actor(VILL[2], 1.4).at(1170, 560, -1).snap(PO.look),
      ];
      S.fire = 0;
      S.warm = 0;
      S.lit = false;
      S.gem = { x: 0, y: 0, a: 1 };
      S.ash = C.makeFall(90, { color: '#d9dde2', wind: 30, speed: 55, sway: 25, alpha: 0.7, size: 1.8 });
      S.phx = -1;
    },
    update(S, t, dt) {
      const f = S.f;
      if (t < 1.1) f.pose(offer, 5);
      else if (t < 1.6) f.pose(offer, 8);
      else f.pose(K.introB || PO.stand, 6);
      f.update(dt);
      // gem floats from his hand into the bowl
      const hand = f.J.hF;
      if (t < 1.2) { S.gem.x = hand.x; S.gem.y = hand.y - 8; }
      else if (t < 1.8) {
        const k = U.ease.inOut((t - 1.2) / 0.6);
        S.gem.x = U.lerp(hand.x, 690, k);
        S.gem.y = U.lerp(hand.y - 8, 560 - 125, k) - Math.sin(k * Math.PI) * 40;
      } else S.gem.a = Math.max(0, 1 - (t - 1.8) * 4);
      if (t > 1.85 && !S.lit) {
        S.lit = true;
        Au().play('boom');
        Au().play('fire');
        Au().play('screech', 0.7);
        FX.fireBurst(690, 440, 60, 520, 1.6);
        FX.ring(690, 440, { r0: 20, r1: 500, life: 0.7, color: '255,180,80', w: 10 });
        S.flash = 1;
        S.phx = 0;
      }
      if (S.lit) {
        S.fire = Math.min(1, S.fire + dt * 1.5);
        S.warm = Math.min(1, S.warm + dt * 0.45);
        S.phx += dt;
        if (Math.random() < dt * 40) FX.flame(690 + U.rand(-60, 60), 440, U.rand(0.8, 1.3), U.rand(-30, 30), U.rand(-300, -150), 1);
        if (Math.random() < dt * 20) FX.add({ type: 'ember', x: 690 + U.rand(-200, 200), y: U.rand(300, 500), vx: U.rand(-30, 30), vy: U.rand(-120, -40), life: 3, size: U.rand(2, 4), color: '255,170,70', layer: 1 });
      }
      if (S.flash) S.flash = Math.max(0, S.flash - dt * 1.6);
      S.v.forEach(function (v, i) {
        if (t > 2.6 + i * 0.2) v.pose(PO.castUp, 6);
        if (t > 2.6 + i * 0.2) v.y = 560 - Math.max(0, Math.sin((t - 2.6) * 7 + i)) * 14;
        v.update(dt);
      });
    },
    draw(ctx, S, t) {
      villageBg(ctx, t, S.warm, 640);
      const sh = S.flash ? (Math.random() - 0.5) * 12 * S.flash : 0;
      ctx.save();
      C.cam(ctx, 660 + sh, 380 + sh - S.warm * 20, 1 + S.warm * 0.05);
      FX.draw(ctx, 0);
      ctx.fillStyle = S.warm > 0.5 ? '#2a1612' : '#23272d';
      ctx.fillRect(-200, 560, 1700, 200);
      hearth(ctx, 690, 560, 1.05, S.fire, t);
      // the phoenix of flame rising out of the hearth
      if (S.phx >= 0 && S.phx < 4.5) {
        const k = S.phx / 4.5;
        const y = 440 - U.ease.out(Math.min(1, S.phx / 2.2)) * 360;
        const a = Math.min(1, S.phx * 3) * (1 - Math.max(0, (k - 0.7) / 0.3));
        SL.FireKit.drawWings(ctx, 690, y, 260 * (0.6 + 0.4 * Math.min(1, S.phx)), Math.sin(S.phx * 6) * 0.35, a * 0.9, 0.2);
        C.bloom(ctx, 690, y, 180, '255,200,100', a * 0.8);
      }
      for (const v of S.v) v.draw(ctx);
      S.f.draw(ctx);
      if (S.gem.a > 0) C.heart(ctx, S.gem.x, S.gem.y, 8, t, '255,150,60', S.gem.a);
      C.fx(ctx);
      ctx.restore();
      if (S.warm < 0.9) C.fall(ctx, S.ash, 1 / 60, t);
      C.wash(ctx, '120,140,170', 0.18 * (1 - S.warm), 'multiply');
      if (S.flash) C.wash(ctx, '255,230,180', S.flash * 0.8);
      Art.vignette(ctx, 0.55);
    },
  });

  // 5 — the festival
  shots.push({
    dur: 7,
    cap: 'That night, for the first time in ten years, Emberfall danced beneath a sky full of lanterns.',
    init(S) {
      S.f = new C.Actor(F, 1.45).at(640, 600, 1).snap(K.idle);
      S.kids = [
        new C.Actor(KID, 0.85).at(470, 600, 1).snap(PO.stand),
        new C.Actor(C.civ({ body: '#28182a', rim: '#ffb3c8', rimBack: '#9c5d72', width: 4.2 }), 0.8).at(800, 600, -1).snap(PO.stand),
        new C.Actor(C.civ({ body: '#1b2230', rim: '#b8e3ff', rimBack: '#5f86a8', width: 4.2 }), 0.82).at(880, 600, -1).snap(PO.stand),
      ];
      S.crowd = [];
      for (let i = 0; i < 9; i++) S.crowd.push(new C.Actor(VILL[i % 3], 1.0).at(80 + i * 140 + (i > 3 ? 120 : 0), 520, i < 5 ? 1 : -1).snap(PO.castUp));
      S.lan = [];
      for (let i = 0; i < 46; i++) S.lan.push({ x: Math.random() * 1500 - 100, y: 400 + Math.random() * 700, s: 0.5 + Math.random() * 0.9, v: 18 + Math.random() * 30, seed: Math.random() * 10 });
      S.next = 1;
      S.balls = [];
    },
    update(S, t, dt) {
      const f = S.f;
      S.next -= dt;
      if (S.next <= 0) {
        S.next = 1.5;
        f.p.snap(K.upper || K.victory);
        f.pose(K.idle, 4);
        S.balls.push({ x: f.x + 20, y: 470, vy: -900, t: 0 });
        Au().play('fireball', 0.6);
      }
      f.update(dt);
      for (const b of S.balls) {
        b.t += dt;
        b.y += b.vy * dt;
        b.vy += 500 * dt;
        FX.flame(b.x + U.rand(-4, 4), b.y, 0.7, 0, 60, 1);
        if (b.t > 0.75 && !b.done) {
          b.done = true;
          C.firework(b.x + U.rand(-200, 200), b.y, U.pick(['255,150,60', '255,220,100', '255,90,120']), 60);
          Au().play('boom', 0.35);
        }
      }
      S.balls = S.balls.filter(function (b) { return !b.done; });
      S.kids.forEach(function (k, i) {
        k.y = 600 - Math.max(0, Math.sin(t * 6 + i * 2)) * 40;
        k.grounded = k.y > 598;
        k.pose(k.grounded ? PO.stand : PO.castUp, 12);
        k.update(dt);
      });
      S.crowd.forEach(function (c, i) {
        c.y = 520 - Math.max(0, Math.sin(t * 5 + i * 1.3)) * 18;
        c.update(dt);
      });
      for (const l of S.lan) { l.y -= l.v * dt; l.x += Math.sin(t * 0.5 + l.seed) * 6 * dt; if (l.y < -40) l.y += 760; }
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#090418'], [0.6, '#2a0f30'], [1, '#6e2a2a']]);
      Art.stars(ctx, 11, 160, t, 0, 1280, 0, 420);
      FX.draw(ctx, 0);
      for (const l of S.lan) if (l.s < 0.9) C.lantern(ctx, l.x, l.y, l.s, t, l.seed);
      ctx.save();
      C.cam(ctx, 640, 380, 1);
      // distant hearth glow and rooftops
      C.house(ctx, 200, 520, 160, 120, '#1d0f12', '#120709', '255,190,90', 1);
      C.house(ctx, 1080, 520, 170, 130, '#1d0f12', '#120709', '255,190,90', 1);
      hearth(ctx, 640, 520, 0.6, 1, t);
      for (const c of S.crowd) c.draw(ctx, { sil: '#1a0c12' });
      ctx.fillStyle = '#1b0d0e';
      ctx.fillRect(-200, 600, 1700, 200);
      // string of festival lights
      ctx.strokeStyle = 'rgba(40,20,20,0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-50, 200);
      ctx.quadraticCurveTo(640, 330, 1330, 200);
      ctx.stroke();
      for (let i = 0; i <= 24; i++) {
        const k = i / 24, x = U.lerp(-50, 1330, k), y = 200 + 2 * k * (1 - k) * 130;
        C.bloom(ctx, x, y + 6, 18, i % 2 ? '255,200,90' : '255,110,60', 0.7 + 0.3 * Math.sin(t * 4 + i));
      }
      for (const k of S.kids) k.draw(ctx);
      S.f.draw(ctx);
      for (const b of S.balls) C.bloom(ctx, b.x, b.y, 40, '255,170,60', 0.9);
      C.fx(ctx);
      ctx.restore();
      for (const l of S.lan) if (l.s >= 0.9) C.lantern(ctx, l.x, l.y, l.s, t, l.seed);
      Art.vignette(ctx, 0.55, '30,0,10');
    },
  });

  // 6 — years later: the dojo
  shots.push({
    dur: 7.5,
    cap: 'Years later, a new generation trains under the Blazing Fist — learning that true fire protects, and never destroys.',
    init(S) {
      S.f = new C.Actor(F, 1.5).at(300, 580, 1).snap(proud);
      S.kids = [0, 1, 2].map(function (i) {
        const d = [KID, C.civ({ body: '#28182a', rim: '#ffb3c8', rimBack: '#9c5d72', width: 4.2 }), C.civ({ body: '#1b2230', rim: '#ffd88a', rimBack: '#a0783a', width: 4.2, eyeRGB: '255,200,120' })][i];
        return new C.Actor(d, i === 2 ? 0.7 : 0.82).at(620 + i * 170, 580, 1).snap(guard);
      });
      S.petals = C.makeFall(50, { color: '#ffc6dc', wind: 40, speed: 40, sway: 40, alpha: 0.85, petal: true });
      S.puff = false;
    },
    update(S, t, dt) {
      const f = S.f;
      const beat = Math.floor(t / 0.6);
      S.kids.forEach(function (k, i) {
        if (t < 3.6) k.pose(beat % 2 ? punch : guard, 18);
        else if (i === 2) k.pose(t < 4.2 ? punch : PO.look, 10);
        else k.pose(PO.look, 6);
        k.update(dt);
      });
      if (t > 3.6 && !S.puff) {
        S.puff = true;
        const J = S.kids[2].J;
        FX.fireBurst(J.hF.x + 10, J.hF.y, 14, 160, 0.5);
        FX.add({ type: 'hot', x: J.hF.x + 10, y: J.hF.y, life: 0.4, size: 30, size1: 50, color: '255,170,60' });
        Au().play('fire', 0.5);
      }
      if (t > 3.6 && t < 4.8) {
        const J = S.kids[2].J;
        if (Math.random() < dt * 30) FX.flame(J.hF.x + 6, J.hF.y - 4, 0.25, 0, -40, 1);
      }
      if (t < 4.4) f.breathe(proud, t, 0.5);
      if (t > 4.4 && f.x < 860) { f.walk(dt, 160); }
      else if (t > 4.4) f.pose(fistBump, 8);
      f.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#ffb7c5'], [0.55, '#ffd6a0'], [1, '#fff1d0']]);
      Art.sun(ctx, 640, 470, 120, '#fffbe8', '#ffc98a', '255,220,160');
      Art.ridge(ctx, 77, -50, 1330, 470, 20, 90, 70, '#d996a6');
      ctx.save();
      C.cam(ctx, 640, 380, 1.02);
      // cherry trees
      for (const tx of [90, 1190]) {
        ctx.strokeStyle = '#4a2a2a';
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tx, 580); ctx.quadraticCurveTo(tx + 20, 450, tx - 10, 330);
        ctx.moveTo(tx + 6, 420); ctx.lineTo(tx + 80, 360);
        ctx.stroke();
        const r = U.rng(tx);
        for (let i = 0; i < 14; i++) {
          ctx.fillStyle = i % 3 ? '#ffb0c8' : '#ffd0de';
          ctx.beginPath();
          ctx.arc(tx + (r() - 0.4) * 220, 320 + (r() - 0.5) * 120, 40 + r() * 30, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // dojo floor
      ctx.fillStyle = '#8a5a3a';
      ctx.fillRect(-200, 580, 1700, 200);
      ctx.fillStyle = '#a97650';
      for (let x = -200; x < 1500; x += 90) ctx.fillRect(x, 580, 2, 200);
      ctx.fillRect(-200, 578, 1700, 5);
      for (const k of S.kids) k.draw(ctx);
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
      C.fall(ctx, S.petals, 1 / 60, t);
      Art.vignette(ctx, 0.35, '90,30,40');
    },
  });

  // 7 — teaser
  shots.push({
    dur: 6,
    cap: '...but far away, beyond the edge of the bracket, new challengers were already watching.',
    init(S) {
      S.f = new C.Actor(F, 1.2).at(470, 540, 1).snap(PO.stand);
    },
    update(S, t, dt) {
      S.f.breathe(PO.stand, t, 0.4);
      S.f.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#14082a'], [0.5, '#7a2448'], [1, '#ff9a4a']]);
      Art.sun(ctx, 640, 520, 230, '#fff0c0', '#ff6a3a', '255,140,60', true, '#d8503e');
      ctx.save();
      C.cam(ctx, 640, 380, 1 + t * 0.015);
      ctx.fillStyle = '#0d0410';
      ctx.beginPath();
      ctx.moveTo(-200, 760); ctx.lineTo(-200, 540); ctx.lineTo(560, 540); ctx.lineTo(620, 600); ctx.lineTo(600, 760);
      ctx.closePath();
      ctx.fill();
      S.f.draw(ctx, { sil: '#0d0410' });
      if (S.f.p.scarf) S.f.p.scarf.draw(ctx, S.f.J.s, 1);
      // a pair of glowing eyes in the dark foreground
      if (t > 3) {
        const a = U.clamp((t - 3) * 1.5, 0, 1) * (Math.sin(t * 9) > 0.97 ? 0.1 : 1);
        ctx.restore();
        ctx.fillStyle = '#05010a';
        ctx.beginPath();
        ctx.moveTo(1280, 720); ctx.lineTo(980, 720); ctx.quadraticCurveTo(1040, 480, 1180, 440); ctx.lineTo(1280, 430);
        ctx.closePath();
        ctx.fill();
        C.bloom(ctx, 1140, 520, 40, '180,90,255', a * 0.9);
        ctx.strokeStyle = 'rgba(230,200,255,' + a + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(1124, 516); ctx.lineTo(1138, 520);
        ctx.moveTo(1148, 520); ctx.lineTo(1162, 516);
        ctx.stroke();
        ctx.save();
      }
      ctx.restore();
      Art.vignette(ctx, 0.6);
    },
  });

  F.ending = { id: 'flaris', title: 'The Eternal Hearth', def: F, music: 'ending', shots };
})();
