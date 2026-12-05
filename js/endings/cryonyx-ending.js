/* Stick Legends — Cryonyx champion ending: "The Hundred-Winter Thaw" */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'cryonyx'; });
  if (!D) return;
  const K = D.K;
  const BLUE = '120,205,255';

  // his little sister
  const SIS = C.civ({ body: '#101a2e', bodyBack: '#18243a', rim: '#ffd3ef', rimBack: '#a87ca0', eye: '#ffffff', eyeRGB: '255,210,240', glowRGB: '255,180,230', width: 4.3 });
  SIS.decor = {
    hair(ctx, pup, J, alpha) {
      const s = J.s, f = J.facing, t = pup.t;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#e9f6ff';
      ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const sw = Math.sin(t * 2 + i) * 3 * s + (pup.fx.wind || 0) * s;
        ctx.lineWidth = (5 - i * 0.5) * s;
        ctx.beginPath();
        ctx.moveTo(J.head.x - f * (2 + i) * s, J.head.y - (8 - i) * s);
        ctx.quadraticCurveTo(J.head.x - f * (16 + i * 2) * s + sw, J.head.y + 4 * s, J.head.x - f * (12 + i * 3) * s + sw * 2, J.head.y + (26 + i * 3) * s);
        ctx.stroke();
      }
      // flower clip
      ctx.fillStyle = '#ff9ccf';
      ctx.beginPath();
      ctx.arc(J.head.x - f * 6 * s, J.head.y - 9 * s, 3 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    },
  };
  const sleep = P(0.0, 0.35, 0.95, 1.9, 0.6, 2.0, 0.06, -0.06, -0.06, -0.04);
  const palmUp = P(0.05, -0.15, 1.45, -0.6, -0.2, 0.3, 0.3, -0.25, -0.3, -0.15, 0, 0, 0, -1.4);
  const offerUp = P(0.25, -0.35, 2.3, 0.1, -0.2, 0.3, 1.4, -1.5, 0.05, -1.65, 0, 0, 0, -1.6);
  const kneelHug = P(0.4, 0.35, 1.35, 1.3, 1.15, 1.5, 1.4, -1.5, 0.05, -1.65, 0, 0, 0, -1.7);
  const sisKneel = P(0.25, 0.4, 1.2, 1.4, 1.0, 1.6, 1.4, -1.5, 0.05, -1.65);
  const sitLean = P(-0.18, -0.4, 0.2, 0.4, -0.5, 0.3, 1.45, -1.3, 1.35, -1.1, 0, 0, 0, -1.4);

  function cave(ctx, t, warm) {
    Art.sky(ctx, [[0, '#04101f'], [0.6, '#0b2744'], [1, '#13406a']]);
    if (warm > 0) { ctx.globalAlpha = warm; Art.sky(ctx, [[0, '#2a1838'], [0.6, '#5a3a6a'], [1, '#ffb7a0']]); ctx.globalAlpha = 1; }
    // hanging icicles and crystal walls
    const r = U.rng(9);
    ctx.fillStyle = warm > 0.5 ? '#3c2c4c' : '#0e2a48';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let x = 0; x <= 1300; x += 40) ctx.lineTo(x, 60 + r() * 120);
    ctx.lineTo(1300, 0);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      const x = i < 5 ? 40 + i * 60 : 1240 - (i - 5) * 60;
      SL.IceKit.drawCrystal(ctx, x, 600, 50 + r() * 30, 160 + r() * 220, (r() - 0.5) * 40, 0.75);
    }
  }

  const shots = [];

  // 1 — silence, then the roar
  shots.push({
    dur: 6,
    cap: 'For one heartbeat, the Colosseum fell silent... then it erupted. CRYONYX stood alone at the summit.',
    init(S) {
      S.f = new C.Actor(D, 1.7).at(640, 560, -1).snap(K.idle);
      S.snow = C.makeFall(90, { color: '#eaf6ff', wind: -15, speed: 50, sway: 20, alpha: 0.85, size: 2 });
      S.roar = false;
    },
    update(S, t, dt) {
      const f = S.f;
      if (t < 1.2) f.pose(K.sheath, 5);
      else f.pose(K.victory, 6);
      if (t > 1.2 && t < 1.25 && !S.click) { S.click = true; Au().play('block'); FX.frostMist(f.x, f.y - 70, 10, 30); }
      f.p.bladeA = t < 1.2 ? 1 : 1;
      f.update(dt);
      if (t > 2.4 && !S.roar) {
        S.roar = true;
        Au().play('cheer');
        Au().play('taiko', 0.8);
        S.flash = 0.7;
        C.confetti(0, 1280, -20, 60);
      }
      if (S.roar && Math.random() < dt * 8) C.confetti(0, 1280, -20, 3);
      if (S.flash) S.flash = Math.max(0, S.flash - dt * 2);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#050c1c'], [0.55, '#0f2a4a'], [1, '#2f5f8a']]);
      Art.stars(ctx, 21, 120, t, 0, 1280, 0, 300);
      Art.aurora(ctx, t, 0, 1280, 200, 160, ['80,255,200', '120,160,255'], 0.5);
      const z = 1.1 - t * 0.02;
      ctx.save();
      C.cam(ctx, 640, 380, z);
      ctx.fillStyle = '#081524';
      ctx.beginPath();
      ctx.ellipse(640, 660, 1000, 360, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      const hype = S.roar ? 1 : 0;
      Art.crowd(ctx, 8, -400, 1700, 520, 5, S.roar ? t : 0, hype, ['#0c1a2c', '#10213a', '#152a46', '#1a3352', '#203d60']);
      C.spot(ctx, 640, -60, 0, 640, 130, '200,235,255', 0.22);
      ctx.fillStyle = '#0d2238';
      ctx.fillRect(-300, 560, 1900, 200);
      ctx.fillStyle = 'rgba(220,245,255,0.6)';
      ctx.fillRect(-300, 556, 1900, 5);
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
      C.fall(ctx, S.snow, 1 / 60, t);
      if (S.flash) C.wash(ctx, '230,248,255', S.flash * 0.6, 'lighter');
      Art.vignette(ctx, 0.6);
    },
  });

  // 2 — the prize, and a silent exit
  shots.push({
    dur: 6.5,
    cap: 'He spoke not a single word. He took the Heart of Legends... and simply walked away.',
    init(S) {
      S.f = new C.Actor(D, 1.7).at(560, 560, 1).snap(K.idle);
      S.gy = -60;
    },
    update(S, t, dt) {
      const f = S.f;
      if (t < 2.8) {
        f.pose(palmUp, 6);
        const hand = f.J.hF;
        S.gy = U.damp(S.gy, hand.y - 18, 1.6, dt);
        S.gx = hand.x;
        if (Math.random() < dt * 20) FX.add({ type: 'frost', x: S.gx + U.rand(-30, 30), y: S.gy + U.rand(-30, 30), vy: -20, life: 0.6, size: 6, size1: 1 });
      } else if (t < 3.4) {
        f.pose(K.idle, 8);
        if (!S.grab) { S.grab = true; Au().play('chime'); FX.iceBurst(S.gx, S.gy, 14, 200, 0.6); }
      } else {
        if (f.f !== -1) { f.f = -1; Au().play('whoosh', 0.4); }
        f.walk(dt, 90);
      }
      f.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#050c1c'], [0.55, '#0f2a4a'], [1, '#2f5f8a']]);
      Art.aurora(ctx, t, 0, 1280, 220, 160, ['80,255,200', '120,160,255'], 0.45);
      ctx.save();
      C.cam(ctx, 600, 420, 1.25);
      Art.crowd(ctx, 8, -400, 1700, 520, 5, t, 0.8, ['#0c1a2c', '#10213a', '#152a46', '#1a3352', '#203d60']);
      // light beam from the heavens
      if (t < 3) C.spot(ctx, S.gx || 600, -300, 0, 900, 90, '200,240,255', 0.25 * (1 - Math.max(0, t - 2.4) / 0.6));
      ctx.fillStyle = '#0d2238';
      ctx.fillRect(-300, 560, 1900, 200);
      ctx.fillStyle = 'rgba(220,245,255,0.6)';
      ctx.fillRect(-300, 556, 1900, 5);
      S.f.draw(ctx);
      if (t < 2.9) C.heart(ctx, S.gx || 600, S.gy, 9, t, BLUE);
      else C.heart(ctx, S.f.J.hB.x, S.f.J.hB.y, 5, t, BLUE, 0.8);
      C.fx(ctx);
      ctx.restore();
      Art.vignette(ctx, 0.6);
    },
  });

  // 3 — the blizzard march
  const tmpW = new Array(SL.NP).fill(0);
  shots.push({
    dur: 6,
    cap: 'North. Past the edge of every map, through storms no traveller had ever survived...',
    init(S) {
      S.f = new C.Actor(D, 1.4).at(380, 580, 1).snap(PO.stand);
      S.snowA = C.makeFall(200, { color: '#e8f4ff', wind: -620, speed: 140, sway: 40, alpha: 0.75, streak: true });
      S.snowB = C.makeFall(60, { color: '#ffffff', wind: -900, speed: 200, sway: 60, alpha: 0.9, size: 2.5 });
      S.prints = [];
    },
    update(S, t, dt) {
      const f = S.f;
      f.ph += (dt * 70 * 0.072) / f.p.scale;
      SL.walkPose(tmpW, f.ph);
      tmpW[0] += 0.42;
      tmpW[1] -= 0.25;
      tmpW[2] = 1.1; tmpW[3] = 1.2; // arm shielding the face
      f.p.set(tmpW, 999);
      f.x += 70 * dt;
      f.update(dt);
      if (Math.sin(f.ph) * Math.sin(f.ph - dt * 5) < 0) S.prints.push({ x: f.x, a: 1 });
      for (const p of S.prints) p.a -= dt * 0.25;
      if (Math.random() < dt * 30) FX.add({ type: 'smoke', x: U.rand(0, 1400), y: U.rand(420, 640), vx: -U.rand(300, 600), life: 1.6, size: U.rand(60, 120), size1: 140, color: '220,235,255', alpha: 0.25, add: false, layer: 1 });
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#0a1626'], [0.6, '#30465e'], [1, '#7f93a8']]);
      ctx.globalAlpha = 0.35;
      Art.aurora(ctx, t, 0, 1280, 160, 120, ['90,255,200'], 0.6);
      ctx.globalAlpha = 1;
      const cx = S.f.x;
      ctx.save();
      ctx.translate(-(cx - 640) * 0.1, 0);
      Art.icePeaks(ctx, 5, -100, 1500, 470, 120, 280, 160, 280, '#5c7894', '#3c556e', '#dbe9f5');
      ctx.restore();
      ctx.save();
      C.cam(ctx, cx + 80, 400, 1.1);
      ctx.fillStyle = '#c9d9e8';
      ctx.fillRect(cx - 1200, 580, 2600, 300);
      ctx.fillStyle = 'rgba(120,150,180,0.35)';
      for (const p of S.prints) {
        if (p.a <= 0) continue;
        ctx.globalAlpha = p.a;
        ctx.beginPath();
        ctx.ellipse(p.x, 584, 9, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
      C.fall(ctx, S.snowA, 1 / 60, t);
      C.fall(ctx, S.snowB, 1 / 60, t);
      C.wash(ctx, '200,225,255', 0.12, 'lighter');
      Art.vignette(ctx, 0.7, '10,20,40');
    },
  });

  // 4 — the sanctum
  shots.push({
    dur: 7,
    cap: '...to the Sanctum of Eternal Ice, where his little sister had slept, sealed in crystal, for a hundred winters.',
    init(S) {
      S.f = new C.Actor(D, 1.4).at(200, 600, 1).snap(PO.stand);
      S.s = new C.Actor(SIS, 1.05).at(760, 470, -1, false).snap(sleep);
    },
    update(S, t, dt) {
      const f = S.f;
      if (f.x < 560) f.walk(dt, 100);
      else if (t < 5) f.pose(PO.kneel, 4);
      else f.pose(offerUp, 4);
      f.update(dt);
      S.s.y = 470 + Math.sin(t * 1.2) * 4;
      S.s.update(dt);
      if (Math.random() < dt * 10) FX.add({ type: 'flake', x: U.rand(300, 1100), y: U.rand(100, 300), vx: U.rand(-10, 10), vy: U.rand(20, 50), life: 4, size: U.rand(1, 2.5), color: '220,245,255', add: true, layer: 1 });
    },
    draw(ctx, S, t) {
      cave(ctx, t, 0);
      ctx.save();
      C.cam(ctx, 640 + t * 8, 400, 1.05 + t * 0.012);
      ctx.fillStyle = '#0c2238';
      ctx.fillRect(-200, 600, 1700, 200);
      ctx.fillStyle = 'rgba(170,230,255,0.5)';
      ctx.fillRect(-200, 598, 1700, 4);
      C.bloom(ctx, 760, 420, 300, '120,200,255', 0.45 + 0.1 * Math.sin(t * 2));
      S.s.draw(ctx);
      drawPillar(ctx, 760, 600, 0, t, 0);
      S.f.draw(ctx);
      C.heart(ctx, S.f.J.hF.x, S.f.J.hF.y - 10, 7, t, BLUE, 0.9);
      C.fx(ctx);
      ctx.restore();
      Art.vignette(ctx, 0.6, '0,10,30');
    },
  });

  // the crystal prison around the sister: cracks (0..1) and shards when broken
  function drawPillar(ctx, x, y, cracks, t, glowK) {
    const w = 150, h = 330;
    ctx.globalAlpha = 0.5;
    const g = ctx.createLinearGradient(x - w, y - h, x + w, y);
    g.addColorStop(0, 'rgba(235,252,255,0.8)');
    g.addColorStop(0.5, 'rgba(120,200,255,0.35)');
    g.addColorStop(1, 'rgba(60,140,230,0.8)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x - w / 2 - 12, y - h * 0.75);
    ctx.lineTo(x - 10, y - h);
    ctx.lineTo(x + w / 2 + 8, y - h * 0.82);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - h); ctx.lineTo(x - 20, y);
    ctx.moveTo(x - w / 2 - 12, y - h * 0.75); ctx.lineTo(x + 30, y - h * 0.4);
    ctx.stroke();
    if (cracks > 0) {
      const r = U.rng(42);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,240,200,0.95)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        let px = x - 10 + (r() - 0.5) * 30, py = y - h * 0.48 + (r() - 0.5) * 40;
        const a = r() * Math.PI * 2;
        const steps = 6;
        ctx.moveTo(px, py);
        for (let k = 0; k < steps * cracks; k++) {
          px += Math.cos(a + (r() - 0.5) * 1.2) * 22;
          py += Math.sin(a + (r() - 0.5) * 1.2) * 22;
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
      C.bloom(ctx, x - 10, y - h * 0.48, 140 + 260 * cracks, '255,240,210', 0.4 + 0.6 * cracks * glowK);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // 5 — the thaw
  shots.push({
    dur: 8,
    cap: 'The curse shattered. And for the first time in a century, warmth returned to the North.',
    init(S) {
      S.f = new C.Actor(D, 1.4).at(600, 600, 1).snap(offerUp);
      S.s = new C.Actor(SIS, 1.05).at(760, 470, -1, false).snap(sleep);
      S.cr = 0;
      S.broken = false;
      S.warm = 0;
      S.flash = 0;
      S.petals = C.makeFall(60, { color: '#ffc6dc', wind: 20, speed: 45, sway: 40, alpha: 0.9, petal: true });
    },
    update(S, t, dt) {
      const f = S.f, s = S.s;
      if (!S.broken) {
        S.cr = U.clamp((t - 0.6) / 2.2, 0, 1);
        if (Math.random() < dt * 8 * S.cr) Au().play('ice', 0.3);
        if (t > 3 ) {
          S.broken = true;
          S.flash = 1;
          Au().play('shatter', 1.2);
          Au().play('boom', 0.6);
          Au().play('chime');
          for (let i = 0; i < 70; i++) {
            const a = Math.random() * Math.PI * 2, sp = U.rand(200, 900);
            FX.add({ type: 'shard', x: 750 + U.rand(-60, 60), y: 430 + U.rand(-150, 150), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, ay: 1200, life: U.rand(0.8, 1.6), size: U.rand(6, 16), rot: Math.random() * 6, vr: U.rand(-12, 12), add: false, floor: 600 });
          }
          FX.ring(750, 430, { r0: 30, r1: 700, life: 0.9, color: '255,245,220', w: 12 });
          s.grounded = false;
          S.svy = 0;
        }
        f.pose(offerUp, 4);
      } else {
        S.warm = Math.min(1, S.warm + dt * 0.5);
        // she sinks gently to her knees
        if (!s.grounded) {
          S.svy += 500 * dt;
          s.y = Math.min(600, s.y + S.svy * dt);
          s.pose(PO.fall, 6);
          if (s.y >= 600) { s.grounded = true; s.pose(sisKneel, 6); }
        }
        if (t > 4.6) {
          if (f.x < 690) f.walk(dt, 120);
          else f.pose(kneelHug, 5);
          s.pose(t > 5.4 ? P(0.35, 0.3, 1.3, 1.4, 1.1, 1.6, 1.4, -1.5, 0.05, -1.65) : sisKneel, 5);
        } else f.pose(PO.kneel, 3);
        if (Math.random() < dt * 14) FX.add({ type: 'glow', x: U.rand(200, 1100), y: U.rand(200, 600), vy: -20, life: 2.5, size: U.rand(6, 12), size1: 0, color: '255,220,180', alpha: 0.6, layer: 1 });
      }
      if (S.flash) S.flash = Math.max(0, S.flash - dt * 0.9);
      f.update(dt);
      s.update(dt);
    },
    draw(ctx, S, t) {
      cave(ctx, t, S.warm);
      if (S.broken) {
        // light rays streaming through the ceiling
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) {
          C.spot(ctx, 200 + i * 180, -40, 0.25 + Math.sin(t * 0.6 + i) * 0.06, 800, 70, '255,225,190', 0.12 * S.warm);
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      const sh = S.flash > 0.6 ? (Math.random() - 0.5) * 16 * S.flash : 0;
      ctx.save();
      C.cam(ctx, 700 + sh, 410 + sh, S.broken ? 1.2 + S.warm * 0.1 : 1.1 + S.cr * 0.08);
      ctx.fillStyle = S.warm > 0.5 ? '#3a2c40' : '#0c2238';
      ctx.fillRect(-200, 600, 1700, 200);
      if (S.warm > 0) {
        // grass and flowers spreading
        const r = U.rng(3);
        for (let i = 0; i < 90; i++) {
          const x = r() * 1500 - 100;
          if (Math.abs(x - 720) > S.warm * 800) continue;
          ctx.fillStyle = i % 4 ? '#5fae6a' : '#ffb0d2';
          ctx.beginPath();
          ctx.arc(x, 600, i % 4 ? 5 : 3.5, Math.PI, 0);
          ctx.fill();
        }
      }
      if (!S.broken) C.bloom(ctx, 760, 420, 300, '120,200,255', 0.45);
      S.s.draw(ctx);
      if (!S.broken) drawPillar(ctx, 760, 600, S.cr, t, 1);
      S.f.draw(ctx);
      if (!S.broken) C.heart(ctx, U.lerp(S.f.J.hF.x, 750, Math.min(1, S.cr * 2)), U.lerp(S.f.J.hF.y - 10, 430, Math.min(1, S.cr * 2)), 7, t, BLUE, 1 - S.cr * 0.5);
      C.fx(ctx);
      ctx.restore();
      if (S.warm > 0.3) C.fall(ctx, S.petals, 1 / 60, t);
      if (S.flash) C.wash(ctx, '255,250,235', S.flash);
      Art.vignette(ctx, 0.5, S.warm > 0.5 ? '40,10,30' : '0,10,30');
    },
  });

  // 6 — spring under the aurora
  shots.push({
    dur: 7,
    cap: 'And for the first time that anyone could remember... the Frozen Edge smiled.',
    init(S) {
      S.f = new C.Actor(D, 1.25).at(600, 560, 1).snap(sitLean);
      S.s = new C.Actor(SIS, 0.95).at(660, 560, 1).snap(PO.sit);
      S.fl = [];
      for (let i = 0; i < 40; i++) S.fl.push({ x: Math.random() * 1400 - 60, y: 600 + Math.random() * 100, c: U.pick(['#ffb0d2', '#fff0a0', '#b8e0ff', '#ffffff']) });
      S.motes = C.makeFall(40, { color: '#d8ffe8', wind: 10, speed: -15, sway: 30, alpha: 0.6, size: 1.6 });
    },
    update(S, t, dt) {
      S.f.breathe(sitLean, t, 0.4);
      S.f.update(dt);
      const lean = SL.copyPose(new Array(SL.NP), PO.sit);
      lean[0] = -0.25 - Math.min(0.25, t * 0.05);
      lean[1] = -0.5;
      S.s.pose(lean, 2);
      S.s.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#030a1a'], [0.55, '#0b2142'], [1, '#1d4a5a']]);
      Art.stars(ctx, 33, 200, t, 0, 1280, 0, 450);
      Art.aurora(ctx, t, 0, 1280, 260, 220, ['90,255,180', '120,180,255', '255,140,220'], 0.85);
      Art.moon(ctx, 1080, 120, 34);
      Art.icePeaks(ctx, 8, -50, 1330, 520, 80, 200, 140, 260, '#2c4a66', '#1c3048', '#cfe4f5');
      ctx.save();
      C.cam(ctx, 640 - t * 4, 400, 1.12);
      // grassy hill
      ctx.fillStyle = '#183a2c';
      ctx.beginPath();
      ctx.moveTo(-200, 760);
      ctx.lineTo(-200, 600);
      ctx.quadraticCurveTo(620, 520, 1500, 610);
      ctx.lineTo(1500, 760);
      ctx.closePath();
      ctx.fill();
      for (const f of S.fl) {
        ctx.fillStyle = f.c;
        ctx.beginPath();
        ctx.arc(f.x, f.y - 30 + Math.sin(t + f.x) * 1.5, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // the sword, planted
      ctx.save();
      ctx.translate(480, 568);
      ctx.rotate(0.12);
      const g = ctx.createLinearGradient(0, -110, 0, 0);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#7fd0ff');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-3, 0); ctx.lineTo(-3, -95); ctx.lineTo(0, -110); ctx.lineTo(4, -95); ctx.lineTo(4, 0);
      ctx.fill();
      ctx.fillStyle = '#1c2c44';
      ctx.fillRect(-12, -96, 24, 5);
      ctx.fillRect(-3, -128, 7, 32);
      ctx.restore();
      C.bloom(ctx, 480, 520, 60, BLUE, 0.4);
      S.f.p.bladeA = 0;
      S.f.draw(ctx);
      S.s.draw(ctx);
      C.fx(ctx);
      ctx.restore();
      C.fall(ctx, S.motes, 1 / 60, t);
      Art.vignette(ctx, 0.55, '0,10,25');
    },
  });

  // 7 — epilogue
  shots.push({
    dur: 6,
    cap: 'Some fight for glory. Some fight for a crown. He fought to bring someone home.',
    init(S) {
      S.petal = { x: 760, y: -20 };
    },
    update(S, t, dt) {
      if (S.petal.y < 438) { S.petal.y += 60 * dt; S.petal.x = 640 + Math.sin(t * 1.6) * 40 * (1 - S.petal.y / 440); }
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#ffd6e0'], [0.6, '#cfe8ff'], [1, '#f6fbff']]);
      Art.icePeaks(ctx, 2, -50, 1330, 560, 60, 200, 160, 300, '#bcd6ee', '#94b4d4', '#ffffff');
      ctx.save();
      C.cam(ctx, 640, 470, 1.6 + t * 0.03);
      ctx.fillStyle = '#f4f9ff';
      ctx.fillRect(0, 560, 1280, 300);
      // the blade, planted point-down in fresh snow
      C.bloom(ctx, 640, 480, 120, BLUE, 0.35);
      const g = ctx.createLinearGradient(0, 446, 0, 566);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#7fd0ff');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(634, 446); ctx.lineTo(647, 446); ctx.lineTo(647, 566); ctx.lineTo(634, 566);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillRect(636, 448, 3, 118);
      // guard + wrapped hilt
      ctx.fillStyle = '#1c2c44';
      ctx.fillRect(618, 438, 45, 8);
      ctx.fillRect(635, 378, 11, 60);
      ctx.strokeStyle = '#8fdcff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let y = 384; y < 436; y += 8) { ctx.moveTo(635, y); ctx.lineTo(646, y + 5); }
      ctx.stroke();
      ctx.fillStyle = '#f4f9ff';
      ctx.fillRect(560, 562, 160, 8);
      ctx.restore();
      ctx.save();
      C.cam(ctx, 640, 470, 1.6 + t * 0.03);
      // sakura petal drifting down onto the guard
      ctx.fillStyle = '#ff9fc4';
      ctx.beginPath();
      ctx.ellipse(S.petal.x, S.petal.y, 6, 3.2, t * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      Art.vignette(ctx, 0.35, '120,140,170');
    },
  });

  D.ending = { id: 'cryonyx', title: 'The Hundred-Winter Thaw', def: D, music: 'ending', shots };
})();
