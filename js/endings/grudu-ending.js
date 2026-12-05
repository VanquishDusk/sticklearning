/* Stick Legends — Grudu champion ending: "The River Under the Mountain" */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'grudu'; });
  if (!D) return;
  const K = D.K;
  const EK = SL.EarthKit;
  const GREEN = '120,200,90';
  const INK = SL.INK;

  const VILL = [C.civ({ rim: '#c08a5a', width: 4.4 }), C.civ({ rim: '#8a9ac0', width: 4.4 }), C.civ({ rim: '#c0a05a', width: 4.4 })];
  const KID = C.civ({ rim: '#e0905f', width: 4.0 });
  const bow = P(0.95, 0.35, 0.5, 0.6, 0.3, 0.7, 0.3, -0.25, -0.3, -0.15);
  const kneelPress = P(0.75, 0.55, 1.05, 0.3, 0.6, 0.9, 1.4, -1.5, 0.05, -1.65);
  const listen = P(0.55, 0.85, 1.0, 0.3, 0.6, 0.9, 1.4, -1.5, 0.05, -1.65);
  const plant = P(0.7, 0.4, 0.9, 0.4, 0.6, 0.6, 1.0, -1.2, -0.5, -0.6);
  const sitKid = P(-0.05, 0.1, 0.6, 0.6, -0.3, 0.5, 1.5, 0.3, 1.4, 0.4);
  const cheer = P(-0.1, -0.4, 2.9, 0.2, 2.6, 0.3, 0.3, -0.3, -0.3, -0.2);
  const pressHands = P(0.25, -0.05, 1.5, 0.3, 1.4, 0.35, 0.65, -0.7, -0.6, -0.4);

  function valley(ctx, t, green, cx) {
    // dry ochre -> lush
    Art.sky(ctx, [[0, '#e9a65a'], [0.6, '#f3c886'], [1, '#f8e2b4']]);
    if (green > 0) { ctx.globalAlpha = green; Art.sky(ctx, [[0, '#6fb4e0'], [0.6, '#a6d4ee'], [1, '#e6f3f6']]); ctx.globalAlpha = 1; }
    Art.sun(ctx, 1080, 140, 70, '#fff3c0', '#ffd07a', '255,220,140', false);
    const px = -(cx - 640) * 0.1;
    ctx.save();
    ctx.translate(px, 0);
    Art.ridge(ctx, 61, -100, 1500, 430, 120, 300, 110, green > 0.5 ? '#5f7a8a' : '#b07850');
    ctx.restore();
    ctx.save();
    ctx.translate(-(cx - 640) * 0.3, 0);
    Art.ridge(ctx, 62, -100, 1500, 520, 40, 120, 70, green > 0.5 ? '#5f9a52' : '#c49060');
    ctx.restore();
  }
  function deadTree(ctx, x, y, s) {
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + 4 * s, y - 80 * s);
    ctx.moveTo(x + 2 * s, y - 50 * s); ctx.lineTo(x - 26 * s, y - 86 * s);
    ctx.moveTo(x + 4 * s, y - 70 * s); ctx.lineTo(x + 30 * s, y - 104 * s);
    ctx.stroke();
  }
  function liveTree(ctx, x, y, s) {
    ctx.fillStyle = '#6b4a30';
    ctx.fillRect(x - 5 * s, y - 60 * s, 10 * s, 60 * s);
    ctx.fillStyle = '#4f8a2e';
    ctx.beginPath();
    ctx.arc(x, y - 80 * s, 34 * s, 0, Math.PI * 2);
    ctx.arc(x - 24 * s, y - 62 * s, 22 * s, 0, Math.PI * 2);
    ctx.arc(x + 24 * s, y - 62 * s, 22 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  function cracks(ctx, x0, x1, y, seed) {
    const r = U.rng(seed);
    ctx.strokeStyle = 'rgba(28,27,31,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 26; i++) {
      let x = x0 + r() * (x1 - x0), yy = y + 6 + r() * 120;
      ctx.moveTo(x, yy);
      for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 40; yy += (r() - 0.3) * 10; ctx.lineTo(x, yy); }
    }
    ctx.stroke();
  }
  /** the cliff of Mount Kog with its old crack; open: 0..1 */
  function cliff(ctx, x, y, open, glow, t) {
    ctx.fillStyle = '#8a6a48';
    ctx.beginPath();
    ctx.moveTo(x - 520, y);
    ctx.lineTo(x - 470, y - 420);
    ctx.lineTo(x - 300, y - 560);
    ctx.lineTo(x - 40, y - 620);
    ctx.lineTo(x + 260, y - 580);
    ctx.lineTo(x + 480, y - 430);
    ctx.lineTo(x + 560, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // strata
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 1; i < 6; i++) {
      const yy = y - i * 95;
      ctx.moveTo(x - 470 + i * 12, yy);
      ctx.lineTo(x - 150, yy + 12);
      ctx.lineTo(x + 180, yy - 6);
      ctx.lineTo(x + 470 - i * 14, yy + 6);
    }
    ctx.stroke();
    // the crack (widens as it opens)
    const w = 8 + open * 70;
    ctx.fillStyle = glow > 0 ? 'rgb(' + GREEN + ')' : INK;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 600);
    ctx.lineTo(x + 12 + w * 0.2, y - 470);
    ctx.lineTo(x - 8 + w * 0.5, y - 330);
    ctx.lineTo(x + 6 + w * 0.6, y - 170);
    ctx.lineTo(x + w * 0.5, y);
    ctx.lineTo(x - w * 0.5, y);
    ctx.lineTo(x + 6 - w * 0.6, y - 170);
    ctx.lineTo(x - 8 - w * 0.5, y - 330);
    ctx.lineTo(x + 12 - w * 0.2, y - 470);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (glow > 0) C.bloom(ctx, x, y - 200, 260 * glow, GREEN, glow);
  }
  /** flat cartoon water body with wavy top */
  function water(ctx, x0, x1, top, bottom, t, alpha) {
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.fillStyle = '#3d8fd4';
    ctx.beginPath();
    ctx.moveTo(x0, bottom);
    for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, top + Math.sin(x * 0.04 + t * 6) * 4);
    ctx.lineTo(x1, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const x = x0 + ((i * 137 + t * 220) % Math.max(1, x1 - x0));
      const y = top + 14 + (i % 3) * 16;
      ctx.moveTo(x, y);
      ctx.lineTo(x + 30, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const shots = [];

  // 1 — the bow
  shots.push({
    dur: 6,
    cap: 'GRUDU did not cheer. He bowed — to his opponents, and to the stones of the arena.',
    init(S) {
      S.f = new C.Actor(D, 1.7).at(640, 560, -1).snap(K.idle);
    },
    update(S, t, dt) {
      const f = S.f;
      if (t < 1.2) f.pose(K.idle, 5);
      else if (t < 3.2) f.pose(bow, 4);
      else f.pose(K.victory, 5);
      if (t > 3.3 && !S.roar) {
        S.roar = true;
        Au().play('cheer');
        Au().play('taiko', 0.8);
        Au().play('clang', 0.8);
        FX.rockBurst(640, 470, 10, 300, 0.8, 560);
        C.confetti(0, 1280, -20, 60);
      }
      if (S.roar && Math.random() < dt * 8) C.confetti(0, 1280, -20, 3);
      f.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#3d6a8a'], [0.55, '#8ab4c8'], [1, '#e6d2a8']]);
      ctx.save();
      C.cam(ctx, 640, 380, 1.1 - t * 0.015);
      Art.crowd(ctx, 14, -400, 1700, 520, 5, S.roar ? t : 0, S.roar ? 1 : 0, ['#3a4a3a', '#46583e', '#526646', '#5e744e', '#6a8256']);
      ctx.fillStyle = '#c9b08a';
      ctx.fillRect(-300, 560, 1900, 200);
      ctx.fillStyle = INK;
      ctx.fillRect(-300, 556, 1900, 5);
      cracks(ctx, 300, 1000, 560, 4);
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
    },
  });

  // 2 — listening to the earth
  shots.push({
    dur: 6.5,
    cap: 'He pressed the Heart of Legends to the ground, and listened. The mountain had one more request.',
    init(S) {
      S.f = new C.Actor(D, 1.8).at(600, 600, 1).snap(K.idle);
      S.rings = 0;
    },
    update(S, t, dt) {
      const f = S.f;
      if (t < 1.2) f.pose(PO.kneel, 5);
      else if (t < 3) f.pose(kneelPress, 5);
      else f.pose(listen, 3);
      if (t > 1.6 && Math.floor(t * 1.2) !== S.rings) {
        S.rings = Math.floor(t * 1.2);
        FX.ring(f.J.hF.x, 600, { r0: 10, r1: 700, life: 1.6, color: GREEN, w: 5, flat: 0.12 });
        Au().play('quake', 0.25);
      }
      f.update(dt);
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#24302a'], [0.6, '#3a4a3e'], [1, '#56664e']]);
      ctx.save();
      C.cam(ctx, 620, 470, 1.4 + t * 0.02);
      ctx.fillStyle = '#6b5a44';
      ctx.fillRect(-300, 600, 1900, 200);
      ctx.fillStyle = INK;
      ctx.fillRect(-300, 597, 1900, 4);
      S.f.draw(ctx);
      const h = S.f.J.hF;
      C.heart(ctx, h.x + 10, Math.min(h.y + 6, 588), 7, t, GREEN);
      C.fx(ctx);
      ctx.restore();
    },
  });

  // 3 — the dry valley
  shots.push({
    dur: 6.5,
    cap: 'Home was the valley below Mount Kog — dry and cracking since its river vanished a hundred years ago.',
    init(S) {
      S.f = new C.Actor(D, 1.3).at(200, 590, 1).snap(PO.stand);
    },
    update(S, t, dt) {
      S.f.walk(dt, 95);
      S.f.update(dt);
      if (Math.random() < dt * 8) FX.add({ type: 'smoke', x: U.rand(S.f.x - 600, S.f.x + 700), y: U.rand(560, 600), vx: U.rand(60, 160), vy: -10, drag: 0.5, life: 2, size: 30, size1: 80, color: '220,180,130', add: false, alpha: 0.3, layer: 1 });
    },
    draw(ctx, S, t) {
      const x = S.f.x;
      valley(ctx, t, 0, x);
      ctx.save();
      C.cam(ctx, x + 150, 400, 1.05);
      ctx.fillStyle = '#d6a86a';
      ctx.fillRect(x - 1000, 590, 2600, 300);
      ctx.fillStyle = INK;
      ctx.fillRect(x - 1000, 587, 2600, 4);
      // the old dry riverbed
      ctx.fillStyle = '#b88a54';
      ctx.fillRect(x - 1000, 630, 2600, 26);
      cracks(ctx, -200, 1600, 590, 9);
      deadTree(ctx, 80, 590, 1.1);
      deadTree(ctx, 560, 590, 0.9);
      deadTree(ctx, 1040, 590, 1.2);
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
    },
  });

  // 4 — asking the mountain to move
  shots.push({
    dur: 7,
    cap: 'He set the Heart into the mountain’s oldest crack... and asked it, very politely, to move.',
    init(S) {
      S.f = new C.Actor(D, 1.1).at(380, 640, 1).snap(PO.stand);
      S.open = 0;
      S.glow = 0;
      S.shake = 0;
    },
    update(S, t, dt) {
      const f = S.f;
      if (t < 1.6) {
        if (f.x < 600) f.walk(dt, 120);
        else f.pose(pressHands, 6);
      } else if (t < 2.6) {
        f.pose(pressHands, 6);
        S.glow = Math.min(1, (t - 1.6) * 1.5);
        if (!S.set) { S.set = true; Au().play('chime'); }
      } else if (t < 3.3) {
        if (f.x > 470) { f.f = -1; f.walk(dt, 160); } else { f.f = 1; f.pose(K.introB, 8); }
      } else if (t < 3.7) {
        f.f = 1;
        f.pose(K.gp0, 10);
      } else {
        f.pose(K.gp1, 14);
        if (!S.slam) {
          S.slam = true;
          S.shake = 1;
          Au().play('quake', 1.2);
          Au().play('boom', 0.8);
          FX.rockBurst(f.x + 40, 636, 20, 500, 1.2, 640);
          FX.ring(f.x + 40, 640, { r0: 20, r1: 600, life: 0.7, color: GREEN, w: 7, flat: 0.2 });
        }
        S.open = Math.min(1, S.open + dt * 0.5);
        if (Math.random() < dt * 30) FX.add({ type: 'rock', x: 640 + U.rand(-300, 300), y: 640 - U.rand(300, 620), vx: U.rand(-60, 60), vy: U.rand(0, 120), ay: 1600, life: 1.2, size: U.rand(4, 10), rot: Math.random() * 6, vr: 6, add: false, floor: 640, fill: '#8a6a48', color: '28,27,31' });
      }
      S.shake = Math.max(0, S.shake - dt * 0.3);
      f.update(dt);
    },
    draw(ctx, S, t) {
      const sh = S.shake * 8;
      valley(ctx, t, 0, 640);
      ctx.save();
      C.cam(ctx, 640 + U.rand(-sh, sh), 380 + U.rand(-sh, sh), 0.95);
      cliff(ctx, 640, 640, S.open, S.glow, t);
      ctx.fillStyle = '#d6a86a';
      ctx.fillRect(-300, 640, 1900, 200);
      ctx.fillStyle = INK;
      ctx.fillRect(-300, 637, 1900, 4);
      if (S.glow) C.heart(ctx, 640, 520, 7, t, GREEN);
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
    },
  });

  // 5 — the river returns
  shots.push({
    dur: 7.5,
    cap: 'The mountain answered. With a roar, the buried river burst back into the light.',
    init(S) {
      S.f = new C.Actor(D, 1.1).at(470, 640, 1).snap(K.gp1);
      S.flow = 0;
      S.col = 0;
      S.flash = 0;
    },
    update(S, t, dt) {
      const f = S.f;
      if (t > 0.6 && !S.burst) {
        S.burst = true;
        S.flash = 0.8;
        Au().play('boom', 1.2);
        Au().play('crumble', 1);
        for (let i = 0; i < 4; i++) FX.rockBurst(640 + U.rand(-60, 60), 640 - U.rand(100, 500), 14, 700, 1.4, 640);
      }
      if (S.burst) {
        S.flow = Math.min(1, S.flow + dt * 0.6);
        // Grudu raises a stone column under his feet to ride above the water
        if (t > 1.2) {
          if (!S.lift) { S.lift = true; Au().play('rock'); FX.rockBurst(f.x, 636, 10, 300, 0.9, 640); }
          S.col = Math.min(120, S.col + dt * 300);
          f.y = 640 - S.col;
          f.pose(t < 3 ? K.lift : cheer, 6);
        }
        if (Math.random() < dt * 30) FX.add({ type: 'flake', x: 640 + U.rand(-30, 30), y: 640 - U.rand(0, 260), vx: U.rand(-200, 300), vy: U.rand(-300, -60), ay: 1000, life: 0.8, size: U.rand(2, 5), color: '220,240,255', add: false });
      }
      if (S.flash) S.flash = Math.max(0, S.flash - dt * 1.5);
      f.update(dt);
    },
    draw(ctx, S, t) {
      valley(ctx, t, S.flow * 0.6, 640);
      ctx.save();
      C.cam(ctx, 640, 380, 0.95);
      cliff(ctx, 640, 640, 1, S.burst ? 0.4 : 1, t);
      ctx.fillStyle = '#d6a86a';
      ctx.fillRect(-300, 640, 1900, 200);
      ctx.fillStyle = INK;
      ctx.fillRect(-300, 637, 1900, 4);
      if (S.burst) {
        // waterfall out of the crack, spreading along the valley
        const k = S.flow;
        ctx.fillStyle = '#3d8fd4';
        ctx.beginPath();
        ctx.moveTo(620, 380);
        ctx.lineTo(660, 380);
        ctx.lineTo(700 + k * 40, 640);
        ctx.lineTo(580 - k * 40, 640);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const yy = 400 + ((t * 400 + i * 50) % 240);
          ctx.moveTo(630 + i * 3, yy); ctx.lineTo(634 + i * 3, yy + 20);
        }
        ctx.stroke();
        water(ctx, 640 - k * 1000, 640 + k * 1000, 640 - 40 * k, 800, t);
      }
      if (S.col > 0) EK.drawSlab(ctx, S.f.x, 640 - S.col / 2, 70, S.col + 10, 0);
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
      if (S.flash) C.wash(ctx, '235,250,225', S.flash);
    },
  });

  // 6 — terraces
  shots.push({
    dur: 7.5,
    cap: 'The valley bloomed again. And Grudu went back to what he loved most: moving mountains, one terrace at a time.',
    init(S) {
      S.f = new C.Actor(D, 1.2).at(300, 600, 1).snap(K.idle);
      S.v = VILL.map(function (v, i) { return new C.Actor(v, 1.0).at(700 + i * 160, 600, i % 2 ? -1 : 1).snap(plant); });
      S.kid = new C.Actor(KID, 0.8).at(520, 492, 1).snap(sitKid);
      S.walls = [0, 0, 0];
      S.next = 0.6;
      S.wi = 0;
    },
    update(S, t, dt) {
      const f = S.f;
      if (t >= S.next && S.wi < 3) {
        S.next = t + 1.6;
        S.punchT = t;
        S.wi++;
        Au().play('clang', 0.6);
        Au().play('rock');
      }
      if (S.punchT !== undefined && t - S.punchT < 0.6) f.pose(t - S.punchT < 0.2 ? K.gp0 : K.gp1, 12);
      else f.breathe(K.idle, t, 0.6);
      for (let i = 0; i < S.wi; i++) S.walls[i] = Math.min(1, S.walls[i] + dt * 3);
      S.v.forEach(function (v, i) {
        const p = SL.copyPose(v.tmp, plant);
        p[0] += Math.sin(t * 2 + i) * 0.12;
        p[2] += Math.sin(t * 2 + i) * 0.3;
        v.p.set(p, 8);
        v.update(dt);
      });
      S.kid.breathe(sitKid, t * 2, 1.4);
      S.kid.update(dt);
      f.update(dt);
    },
    draw(ctx, S, t) {
      valley(ctx, t, 1, 640);
      ctx.save();
      C.cam(ctx, 640, 380, 1.0);
      // terraces stepping up the hillside
      const tiers = [[0, 600], [1, 540], [2, 480]];
      for (const [i, y] of tiers) {
        ctx.fillStyle = i % 2 ? '#6fae4a' : '#5f9a3e';
        ctx.fillRect(-300 + i * 90, y - 60, 1900, 62);
        ctx.fillStyle = '#7fbf5a';
        for (let x = -280 + i * 90; x < 1600; x += 46) { ctx.beginPath(); ctx.arc(x, y - 58, 6, Math.PI, 0); ctx.fill(); }
      }
      // fresh stone terrace walls raised by Grudu
      for (let i = 0; i < 3; i++) {
        const h = 40 * S.walls[i];
        if (h > 1) EK.drawSlab(ctx, 420 + i * 110, 600 - h / 2, 100, h, 0);
      }
      water(ctx, -300, 1600, 650, 800, t);
      ctx.fillStyle = INK;
      ctx.fillRect(-300, 597, 1900, 4);
      liveTree(ctx, 1120, 480, 1);
      liveTree(ctx, 60, 540, 0.8);
      for (const v of S.v) v.draw(ctx);
      S.kid.draw(ctx);
      S.f.draw(ctx);
      C.fx(ctx);
      ctx.restore();
    },
  });

  // 7 — epilogue: the sprout
  shots.push({
    dur: 6.5,
    cap: 'Strength isn’t how hard you can hit. It’s what you build with it.',
    init(S) { S.grow = 0; },
    update(S, t, dt) {
      S.grow = U.clamp((t - 0.8) / 2.5, 0, 1);
      if (t > 3.6 && !S.bird) { S.bird = true; Au().play('chime'); }
    },
    draw(ctx, S, t) {
      Art.sky(ctx, [[0, '#9fd0ee'], [0.6, '#cfe8f3'], [1, '#f4f6e8']]);
      ctx.save();
      C.cam(ctx, 640, 470, 1.5 + t * 0.03);
      ctx.fillStyle = '#5f9a3e';
      ctx.fillRect(0, 560, 1280, 300);
      water(ctx, 0, 1280, 610, 800, t);
      ctx.fillStyle = INK;
      ctx.fillRect(0, 557, 1280, 4);
      // a mossy rock with the gauntlets resting on it
      EK.drawRock(ctx, 640, 540, 120, 40, 0, 7, '#8d7456');
      EK.gauntlet(ctx, { x: 560, y: 500 }, { x: 580, y: 498 }, 2.2, 1, false);
      EK.gauntlet(ctx, { x: 720, y: 505 }, { x: 700, y: 500 }, 2.2, 1, false);
      // the sprout
      const g = S.grow;
      if (g > 0) {
        ctx.strokeStyle = '#3f7224';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(640, 505);
        ctx.quadraticCurveTo(632, 505 - 30 * g, 642, 505 - 60 * g);
        ctx.stroke();
        ctx.fillStyle = '#6fbf4a';
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(642 + side * 14 * g, 505 - 56 * g, 14 * g, 6 * g, side * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
      // a little bird lands beside it
      if (t > 3.2) {
        const k = U.clamp((t - 3.2) / 0.8, 0, 1);
        const bx = U.lerp(900, 700, U.ease.out(k)), by = U.lerp(380, 470, U.ease.out(k));
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(bx, by, 10, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(bx - 8, by - 6, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8b40f';
        ctx.beginPath();
        ctx.moveTo(bx - 13, by - 7); ctx.lineTo(bx - 19, by - 5); ctx.lineTo(bx - 13, by - 4);
        ctx.fill();
        if (k < 1) {
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.beginPath();
          const fl = Math.sin(t * 30) * 10;
          ctx.moveTo(bx, by); ctx.lineTo(bx + 8, by - 12 - fl);
          ctx.stroke();
        }
      }
      C.bloom(ctx, 642, 470, 60 * g, GREEN, 0.4 * g);
      ctx.restore();
    },
  });

  D.ending = { id: 'grudu', title: 'The River Under the Mountain', def: D, music: 'ending', shots };
})();
