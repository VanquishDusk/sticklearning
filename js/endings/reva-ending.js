/* Stick Legends — Reva champion ending: "Timberline" (a storm, a very busy week, and a bench) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'reva'; });
  if (!D) return;
  const K = D.K, RK = SL.RevaKit, INK = SL.INK, TAU = Math.PI * 2, P = SL.P;
  const SAW = RK.SAW_RGB;
  const CHEER = P(-0.05, -0.25, 2.7, 0.4, 2.6, 0.5, 0.2, -0.1, -0.2, -0.1);
  const GAPE = P(-0.2, -0.3, 1.6, 1.6, 1.4, 1.8, 0.2, -0.1, -0.2, -0.1);
  const POINT = P(0.0, -0.1, 1.6, 0.0, 0.4, 0.3, 0.2, -0.1, -0.2, -0.1);
  const LOOK = P(-0.1, -0.35, 1.1, 0.6, 0.5, 1.4, 0.3, -0.3, -0.35, -0.2);
  const DOZE = P(0.35, 0.7, 0.7, 0.3, 0.35, 0.4, 1.5, -1.6, 1.4, -1.5);
  const COLS = ['#c96a5a', '#5a8ac9', '#d9a640', '#7a5ab0', '#4f9a6a', '#c95a9a', '#5aa0a0'];
  const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  function sky(ctx, top, bot, horizon) {
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, horizon + 4);
  }
  /** a pine, standing (or a stump, if felled) */
  function pine(ctx, x, y, h, col, stump) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.fillStyle = '#6e4a2e';
    if (stump) { ctx.fillRect(x - 7, y - 14, 14, 14); ctx.strokeRect(x - 7, y - 14, 14, 14); ctx.fillStyle = '#e7c992'; ctx.beginPath(); ctx.ellipse(x, y - 14, 7, 3, 0, 0, TAU); ctx.fill(); ctx.stroke(); return; }
    ctx.fillRect(x - 6, y - h * 0.25, 12, h * 0.25); ctx.strokeRect(x - 6, y - h * 0.25, 12, h * 0.25);
    for (let i = 0; i < 3; i++) {
      const y0 = y - h * (0.2 + i * 0.24), w = h * (0.3 - i * 0.06);
      ctx.fillStyle = col || (i % 2 ? '#2f6b45' : '#285c3c');
      ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.lineTo(x, y0 - h * 0.36); ctx.lineTo(x + w, y0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  /** a felled trunk lying at an angle (from x,y, length L) */
  function trunk(ctx, x, y, L, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = '#7a5232'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillRect(0, -9, L, 18); ctx.strokeRect(0, -9, L, 18);
    ctx.fillStyle = '#2f6b45';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(L * (0.45 + i * 0.18), -9); ctx.lineTo(L * (0.6 + i * 0.18), -34); ctx.lineTo(L * (0.62 + i * 0.18), 26); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  /** a timber cabin: roof caved in (broken) or neat and new */
  function cabin(ctx, x, y, w, h, wall, broken, fresh) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = wall; ctx.fillRect(x - w / 2, y - h, w, h); ctx.strokeRect(x - w / 2, y - h, w, h);
    ctx.strokeStyle = 'rgba(30,24,20,0.35)'; ctx.lineWidth = 1.5;
    for (let yy = y - h + 12; yy < y; yy += 12) { ctx.beginPath(); ctx.moveTo(x - w / 2, yy); ctx.lineTo(x + w / 2, yy); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = fresh ? '#c98a4a' : '#7a3e2e';
    ctx.beginPath();
    if (broken) { ctx.moveTo(x - w / 2 - 14, y - h); ctx.lineTo(x - w * 0.1, y - h - h * 0.5); ctx.lineTo(x + w * 0.05, y - h - h * 0.15); ctx.lineTo(x + w * 0.2, y - h - h * 0.3); ctx.lineTo(x + w / 2 + 14, y - h); }
    else { ctx.moveTo(x - w / 2 - 14, y - h); ctx.lineTo(x, y - h - h * 0.55); ctx.lineTo(x + w / 2 + 14, y - h); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a3226'; ctx.fillRect(x - 12, y - 38, 24, 38); ctx.strokeRect(x - 12, y - 38, 24, 38);
    ctx.fillStyle = broken ? '#3a3a44' : '#ffd98a'; ctx.fillRect(x + w * 0.2, y - h * 0.7, 18, 16); ctx.strokeRect(x + w * 0.2, y - h * 0.7, 18, 16);
  }
  /** the footbridge over the creek: planks along a span, some missing */
  function bridge(ctx, x0, x1, y, have) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    const n = 14, w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      if (have < 1 && (i % 3 === 1 || (i > 5 && i < 9)) && i / n > have) continue;
      ctx.fillStyle = (i % 2) ? '#a8784a' : '#9a6c40';
      ctx.fillRect(x0 + i * w, y, w - 2, 12); ctx.strokeRect(x0 + i * w, y, w - 2, 12);
    }
    ctx.beginPath(); ctx.moveTo(x0, y - 30); ctx.quadraticCurveTo((x0 + x1) / 2, y - (have >= 1 ? 22 : 4), x1, y - 30); ctx.stroke();
    ctx.fillStyle = '#7a5232';
    for (const px of [x0, x1]) { ctx.fillRect(px - 5, y - 34, 10, 60); ctx.strokeRect(px - 5, y - 34, 10, 60); }
  }
  function sawdust(x, y, n, vx) {
    for (let i = 0; i < n; i++) FX.add({ type: 'ember', x: x + U.rand(-6, 6), y: y + U.rand(-6, 6), vx: (vx || 0) + U.rand(-160, 160), vy: -U.rand(60, 260), ay: 700, life: U.rand(0.4, 0.8), size: U.rand(2, 3.6), color: '231,201,146', add: false, layer: 1 });
  }
  function zz(ctx, x, y, t) {
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.5 + i / 3) % 1;
      ctx.globalAlpha = Math.sin(u * Math.PI);
      ctx.font = 'bold ' + Math.round(16 + u * 16) + 'px "Bangers", Impact, sans-serif';
      ctx.fillText('z', x + u * 40 + Math.sin(u * 6) * 6, y - u * 80);
    }
    ctx.globalAlpha = 1;
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'REVA won the tournament. She took the prize in her one good hand, gave the crowd a rev with the other, and was out of the arena before the confetti hit the floor.',
      init(S) {
        S.r = new C.Actor(D, 1.35).at(640, 488, 1).snap(K.idle);
        S.civ = [0, 1].map((i) => new C.Actor(C.civ({ rim: '#8a8f99' }), 1.05).at(i ? 880 : 400, 560, i ? -1 : 1).snap(SL.POSES.stand));
      },
      update(S, t, dt) {
        const r = S.r;
        r.p.fx.run = 1; r.p.fx.hot = t > 1.2 && t < 3.4 ? 1 : 0;
        if (t < 1.2) r.pose(K.jitter, 14);
        else if (t < 3.4) r.pose(Math.floor(t * 6) % 2 ? K.victory : K.revA, 18);
        else { r.f = 1; r.run(dt, 1300); }
        r.y = 488 - (t > 1.2 && t < 3.4 ? Math.abs(Math.sin(t * 12)) * 16 : 0);
        if (t > 1.2 && !S.c1) { S.c1 = true; Au().play('cheer', 0.8); Au().play('rev', 0.9); }
        if (t > 3.4 && !S.go) { S.go = true; Au().play('whoosh', 0.8); for (let i = 0; i < 10; i++) RK.puff(r.x, 470, 1, true); }
        if (t > 1.2 && t < 3.4 && Math.random() < dt * 8) { const J = r.J; RK.sparks(J.hF.x + 30, J.hF.y, 2); }
        for (const a of S.civ) { a.pose(t > 1.2 ? (t > 3.6 ? GAPE : CHEER) : SL.POSES.stand, 6); a.update(dt); }
        if (t > 3.8 && Math.random() < dt * 40) FX.add({ type: 'petal', x: U.rand(0, 1280), y: -10, vx: U.rand(-30, 30), vy: U.rand(80, 150), life: 5, size: 6, rot: Math.random() * 6, vr: U.rand(-6, 6), color: ['255,90,90', '255,210,80', '120,200,255', SAW][Math.floor(Math.random() * 4)], add: false, layer: 1 });
        r.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#7fc2ef', '#e9f5fb', 560);
        ctx.fillStyle = '#c9c2b4'; ctx.fillRect(0, 300, 1280, 260);
        for (let r = 0; r < 5; r++) for (let i = 0; i < 34; i++) {
          const x = i * 40 + (r % 2) * 20, y = 330 + r * 46 + Math.sin(t * 8 + i + r) * (t > 1.2 ? 4 : 1);
          ctx.fillStyle = ['#8a8f99', '#a2786a', '#6f8a7a', '#7a7294'][(i + r) % 4]; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = '#e6dfd0'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        ctx.fillStyle = '#f4efe4'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.fillRect(570, 490, 140, 70); ctx.strokeRect(570, 490, 140, 70);
        ctx.fillStyle = INK; ctx.font = 'bold 44px "Bangers", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1', 640, 527);
        for (const a of S.civ) a.draw(ctx);
        S.r.draw(ctx);
        const J = S.r.J;
        if (t < 3.4) C.heart(ctx, J.hB.x, J.hB.y - 18, 18, t, SAW, 1);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'Home was Timberline, a mill town up in the pines. The night before she got back, a storm had come through and knocked half of it flat.',
      init(S) { S.r = new C.Actor(D, 0.95).at(-60, 600, 1).snap(K.idle); },
      update(S, t, dt) {
        const r = S.r;
        r.p.fx.run = 0.3; r.p.fx.hot = 0;
        if (t < 1.6) r.run(dt, 520);
        else if (t < 4.6) { r.pose(t < 3 ? LOOK : GAPE, 8); r.f = t < 2.4 ? 1 : t < 3.2 ? -1 : 1; }
        else r.pose(Math.floor(t * 8) % 2 ? K.jitter : K.revA, 20);
        if (t > 4.6 && !S.r1) { S.r1 = true; Au().play('rev', 1); r.p.fx.run = 1; }
        if (t > 4.6) { r.p.fx.run = 1; r.p.fx.hot = 1; if (Math.random() < dt * 10) { const J = r.J; RK.puff(J.eF.x, J.eF.y, 1, false); } }
        if (Math.random() < dt * 14) FX.add({ type: 'petal', x: 1300, y: U.rand(80, 500), vx: -U.rand(300, 500), vy: U.rand(-40, 60), life: 4, size: 5, rot: Math.random() * 6, vr: U.rand(-8, 8), color: ['90,120,70', '120,90,50'][i2(t)], add: false, layer: 1 });
        r.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#5a6474', '#a9adb4', 470);
        // the hills, ragged with pines
        ctx.fillStyle = '#3f5546'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, 480); for (let x = -10; x <= 1290; x += 60) ctx.lineTo(x, 380 + Math.sin(x * 0.006) * 40); ctx.lineTo(1290, 480); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 16; i++) { const x = 30 + i * 82, y = 400 + Math.sin(x * 0.006) * 40; pine(ctx, x, y, 90 + (i % 3) * 14, '#2c4a38', i % 4 === 1); }
        ctx.fillStyle = '#6f7d5a'; ctx.fillRect(0, 470, 1280, 250); ctx.fillStyle = INK; ctx.fillRect(0, 468, 1280, 4);
        // the creek
        ctx.fillStyle = '#5c7f9a'; ctx.fillRect(820, 560, 260, 160); ctx.strokeRect(820, 560, 260, 160);
        bridge(ctx, 800, 1100, 548, 0);
        cabin(ctx, 220, 560, 170, 90, '#a87a52', true);
        trunk(ctx, 140, 470, 220, 0.32);
        cabin(ctx, 560, 560, 150, 84, '#9a7048', true);
        trunk(ctx, 620, 452, 170, 2.6);
        S.r.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'She didn\'t sleep. She didn\'t sit down. In one week she cleared every road, rebuilt the bridge, put new roofs on the school and the bakery, and carved the mayor a new front door. He hadn\'t asked.',
      init(S) {
        S.r = new C.Actor(D, 0.95).at(200, 600, 1).snap(K.grind);
        S.mayor = new C.Actor(C.civ({ rim: '#6a5a8a', width: 6 }), 1.0).at(1180, 600, -1).snap(SL.POSES.stand);
        S.day = -1;
      },
      update(S, t, dt) {
        const r = S.r, day = Math.min(6, Math.floor(t / 1.05));
        // each day she's somewhere else, flat out
        const spot = [200, 560, 950, 300, 640, 1000, 1110][day];
        if (day !== S.day) { S.day = day; Au().play('saw', 0.9); r.f = U.sign(spot - r.x) || 1; }
        r.x = U.damp(r.x, spot, 9, dt);
        r.p.fx.run = 1; r.p.fx.hot = 1;
        r.pose(Math.floor(t * 10) % 2 ? K.grind : day % 2 ? K.chopB : K.thrustB, 30);
        if (Math.random() < dt * 36) { const J = r.J; sawdust(J.hF.x + r.f * 40, J.hF.y, 1, r.f * 80); }
        if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) Au().play('saw', 0.45);
        S.mayor.pose(day >= 6 ? GAPE : SL.POSES.stand, 6); S.mayor.update(dt);
        r.update(dt);
      },
      draw(ctx, S, t) {
        const day = Math.max(0, S.day);
        sky(ctx, '#86b9dc', '#e9f1ee', 470);
        ctx.fillStyle = '#4a6a50'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, 480); for (let x = -10; x <= 1290; x += 60) ctx.lineTo(x, 380 + Math.sin(x * 0.006) * 40); ctx.lineTo(1290, 480); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 16; i++) { const x = 30 + i * 82, y = 400 + Math.sin(x * 0.006) * 40; pine(ctx, x, y, 90 + (i % 3) * 14, '#2c5a3e', i % 4 === 1); }
        ctx.fillStyle = '#7f9a62'; ctx.fillRect(0, 470, 1280, 250); ctx.fillStyle = INK; ctx.fillRect(0, 468, 1280, 4);
        ctx.fillStyle = '#5c7f9a'; ctx.fillRect(820, 560, 260, 160); ctx.strokeRect(820, 560, 260, 160);
        // the week, one job at a time
        bridge(ctx, 800, 1100, 548, day >= 2 ? 1 : 0);
        cabin(ctx, 220, 560, 170, 90, '#a87a52', day < 3, day >= 3);
        if (day < 0 + 1) trunk(ctx, 140, 470, 220, 0.32);
        cabin(ctx, 560, 560, 150, 84, '#9a7048', day < 4, day >= 4);
        if (day < 1) trunk(ctx, 620, 452, 170, 2.6);
        // the mayor's house, with its brand-new (carved) door
        cabin(ctx, 1180, 470, 120, 76, '#b08a5a', false, day >= 6);
        if (day >= 5) { ctx.fillStyle = '#c98a4a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(1168, 432, 24, 38); ctx.strokeRect(1168, 432, 24, 38); ctx.beginPath(); ctx.arc(1180, 446, 6, 0, TAU); ctx.stroke(); }
        S.mayor.draw(ctx);
        S.r.draw(ctx);
        // the day, flipping over on a calendar card
        ctx.save(); ctx.translate(1140, 110); ctx.rotate(-0.06);
        ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(-56, -44, 112, 88); ctx.strokeRect(-56, -44, 112, 88);
        ctx.fillStyle = '#c0392b'; ctx.fillRect(-56, -44, 112, 22); ctx.strokeRect(-56, -44, 112, 22);
        ctx.fillStyle = INK; ctx.font = 'bold 40px "Bangers", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(DAYS[day], 0, 14);
        ctx.restore();
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'The prize bought the old sawmill a new engine. When the whistle blew for the first shift, the whole town turned out to cheer, and REVA revved right along with it.',
      init(S) {
        S.r = new C.Actor(D, 1.0).at(380, 610, 1).snap(K.idle);
        S.civ = COLS.map((c, i) => new C.Actor(C.civ({ rim: c }), 0.82).at([90, 170, 250, 820, 920, 1020, 1120][i], 640, i < 3 ? 1 : -1).snap(SL.POSES.stand));
        S.wheel = 0;
      },
      update(S, t, dt) {
        const r = S.r;
        S.wheel += dt * (t > 1.4 ? 3 : 0.3);
        if (t > 1.4 && !S.wh) { S.wh = true; Au().play('screech', 0.5); Au().play('cheer', 0.7); }
        if (t > 1.4 && t < 3.4 && Math.random() < dt * 20) FX.add({ type: 'smoke', x: 790 + U.rand(-8, 8), y: 150, vx: U.rand(-20, 40), vy: -U.rand(60, 140), life: 1.6, size: U.rand(14, 26), color: '245,245,245', add: false, layer: 1 });
        if (Math.random() < dt * 4) FX.add({ type: 'smoke', x: 700, y: 120, vx: U.rand(10, 40), vy: -U.rand(30, 60), life: 2.4, size: U.rand(18, 30), color: '120,120,128', add: false, layer: 1 });
        r.p.fx.run = 1; r.p.fx.hot = t > 1.4 ? 1 : 0;
        r.pose(t < 1.4 ? K.idle : Math.floor(t * 5) % 2 ? K.victory : K.revA, 16);
        r.y = 610 - (t > 1.4 ? Math.abs(Math.sin(t * 10)) * 14 : 0);
        if (t > 1.6 && !S.r1) { S.r1 = true; Au().play('rev', 1); }
        for (let i = 0; i < S.civ.length; i++) { const a = S.civ[i]; a.pose(t > 1.4 ? (Math.floor(t * 4 + i) % 2 ? CHEER : GAPE) : SL.POSES.stand, 6); a.update(dt); }
        r.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#9ccbe8', '#f4efe0', 500);
        for (let i = 0; i < 16; i++) { const x = 30 + i * 82, y = 470 + Math.sin(x * 0.006) * 20; pine(ctx, x, y, 110 + (i % 3) * 16, '#2c5a3e', false); }
        ctx.fillStyle = '#8a7a5a'; ctx.fillRect(0, 500, 1280, 220); ctx.fillStyle = INK; ctx.fillRect(0, 498, 1280, 4);
        // the mill: a big barn, a stack, and a water wheel
        ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.fillStyle = '#8a4a36'; ctx.fillRect(520, 290, 360, 260); ctx.strokeRect(520, 290, 360, 260);
        ctx.fillStyle = '#5a3426'; ctx.beginPath(); ctx.moveTo(500, 294); ctx.lineTo(700, 200); ctx.lineTo(900, 294); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4a4a52'; ctx.fillRect(686, 110, 30, 110); ctx.strokeRect(686, 110, 30, 110);
        ctx.fillStyle = '#d8c39a'; ctx.fillRect(560, 340, 280, 44); ctx.strokeRect(560, 340, 280, 44);
        ctx.fillStyle = INK; ctx.font = 'bold 34px "Bangers", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('TIMBERLINE MILL', 700, 364);
        ctx.fillStyle = '#3a2a22'; ctx.fillRect(650, 440, 100, 110); ctx.strokeRect(650, 440, 100, 110);
        // the whistle
        ctx.fillStyle = '#c9a24a'; ctx.fillRect(782, 160, 16, 40); ctx.strokeRect(782, 160, 16, 40);
        // the wheel
        ctx.save(); ctx.translate(940, 470); ctx.rotate(S.wheel);
        ctx.fillStyle = '#7a5232'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(80, 0); ctx.stroke(); ctx.fillStyle = '#a8784a'; ctx.fillRect(70, -10, 22, 20); ctx.strokeRect(70, -10, 22, 20); }
        ctx.restore();
        for (const a of S.civ) a.draw(ctx);
        S.r.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'Then, for the first time anyone in Timberline could remember, REVA sat down. She\'d carved the bench herself, out of the last tree the storm took. She was asleep before the saw stopped ticking.',
      init(S) {
        S.r = new C.Actor(D, 1.15).at(640, 600, 1).snap(K.sit);
        S.ff = []; for (let i = 0; i < 18; i++) S.ff.push({ x: U.rand(0, 1280), y: U.rand(300, 600), ph: Math.random() * 6 });
      },
      update(S, t, dt) {
        const r = S.r;
        // the engine winds down: putt... putt...... putt
        r.p.fx.hot = 0; r.p.fx.run = Math.max(0, 0.9 - t * 0.2);
        const doze = t > 4.6;
        if (doze) r.breathe(DOZE, t * 0.6, 1.4); else r.breathe(K.sit, t, 0.6);
        if (t < 4.5 && Math.floor(t * 1.2) !== Math.floor((t - dt) * 1.2)) { Au().play('sputter', 0.5 - t * 0.08); const J = r.J; RK.puff(J.eF.x, J.eF.y, 2, false); }
        r.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#2a2a52', '#e8946a', 470);
        ctx.fillStyle = '#ffd6a0';
        for (let i = 0; i < 40; i++) { ctx.globalAlpha = (0.3 + 0.4 * Math.sin(t * 2 + i)) * U.clamp(t / 4, 0, 1); ctx.fillRect((i * 211) % 1280, (i * 97) % 260, 2, 2); }
        ctx.globalAlpha = 1;
        for (let i = 0; i < 18; i++) { const x = 10 + i * 74, y = 470 + Math.sin(x * 0.006) * 16; pine(ctx, x, y, 140 + (i % 3) * 30, '#1e2e2a', false); }
        ctx.fillStyle = '#2e3a2e'; ctx.fillRect(0, 470, 1280, 250); ctx.fillStyle = INK; ctx.fillRect(0, 468, 1280, 4);
        // the bench, carved, still fresh
        const J = S.r.J, sy = J.hip.y + 10, x = S.r.x;
        ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.fillStyle = '#c98a4a';
        ctx.fillRect(x - 150, sy, 300, 18); ctx.strokeRect(x - 150, sy, 300, 18);
        ctx.fillRect(x - 150, sy - 70, 300, 16); ctx.strokeRect(x - 150, sy - 70, 300, 16);
        ctx.fillStyle = '#a8703a';
        for (const lx of [-130, 112]) { ctx.fillRect(x + lx, sy + 18, 18, 600 - sy - 18); ctx.strokeRect(x + lx, sy + 18, 18, 600 - sy - 18); ctx.fillRect(x + lx, sy - 54, 18, 54); ctx.strokeRect(x + lx, sy - 54, 18, 54); }
        // a little heart carved into the back rail, with an "R"
        ctx.fillStyle = INK; ctx.font = 'bold 14px "Bangers", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('R', x + 70, sy - 62);
        // sawdust and offcuts round the legs
        ctx.fillStyle = '#e7c992'; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse(x - 190 + i * 28, 600 + (i % 3) * 3, 10, 3, 0, 0, TAU); ctx.fill(); }
        S.r.draw(ctx);
        // fireflies
        for (const f of S.ff) { const a = 0.5 + 0.5 * Math.sin(t * 3 + f.ph); C.bloom(ctx, f.x + Math.sin(t + f.ph) * 20, f.y + Math.cos(t * 0.7 + f.ph) * 14, 12, '255,230,120', a * U.clamp(t / 3, 0, 1)); }
        if (t > 5) zz(ctx, J.head.x + 20, J.head.y - 20, t);
        C.fx(ctx);
      },
    },
  ];
  function i2(t) { return Math.floor(t * 7) % 2; }

  D.ending = { id: 'reva', title: 'Timberline', def: D, music: 'ending', shots };
})();
