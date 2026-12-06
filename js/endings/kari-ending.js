/* Stick Legends — Kari champion ending: "The Reaping Chain" (the terraced valleys, the landlord's ledger, and the harvest moon) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'kari'; });
  if (!D) return;
  const K = D.K, KK = SL.KariKit, INK = SL.INK, TAU = Math.PI * 2, P = SL.P;
  const STEEL = KK.STEEL, WHEAT = KK.WHEAT;
  const HOLD_UP = P(0.0, -0.25, 1.3, 0.6, 2.9, 0.15, 0.2, -0.1, -0.2, -0.1);
  const BOW = P(0.75, 0.6, 0.6, 0.2, 0.4, 0.3, 0.3, -0.25, -0.3, -0.2);
  const SET_DOWN = P(0.45, 0.35, 0.9, 0.2, 0.3, 0.2, 0.45, -0.5, -0.4, -0.3);
  const SIT = P(0.05, 0.05, 1.0, 1.6, 0.6, 1.8, 1.45, -1.35, 1.35, -1.15);
  const CHEER = P(-0.05, -0.25, 2.7, 0.4, 2.6, 0.5, 0.2, -0.1, -0.2, -0.1);
  const DANCE_A = P(-0.15, -0.2, 2.4, 0.8, 0.6, 1.6, 0.6, -0.9, -0.2, -0.1);
  const DANCE_B = P(0.15, -0.2, 0.6, 1.6, 2.4, 0.8, 0.2, -0.1, -0.6, -0.9);
  const GAPE = P(-0.2, -0.3, 1.6, 1.6, 1.4, 1.8, 0.2, -0.1, -0.2, -0.1);
  const FAT = P(0.05, -0.05, 0.9, 1.5, 0.7, 1.6, 0.2, -0.1, -0.2, -0.1);
  const STAMP = P(0.4, 0.2, 2.2, 0.3, 0.6, 1.5, 0.3, -0.2, -0.3, -0.2);
  const COLS = ['#c96a5a', '#5a8ac9', '#d9a640', '#7a5ab0', '#4f9a6a', '#c95a9a', '#5aa0a0'];

  function sky(ctx, top, bot, horizon) {
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, horizon + 4);
  }
  /** a stalk of wheat: k = 1 standing, 0 cut to stubble */
  function stalk(ctx, x, y, h, lean, k) {
    const top = y - h * k;
    ctx.strokeStyle = '#a98a3a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + lean * 0.3, (y + top) / 2, x + lean, top); ctx.stroke();
    if (k > 0.6) { ctx.fillStyle = '#e8c460'; ctx.beginPath(); ctx.ellipse(x + lean, top - 6, 3.2, 8, lean * 0.03, 0, TAU); ctx.fill(); }
  }
  /** a row of wheat along y, swaying in the wind */
  function wheatRow(ctx, x0, x1, y, h, t, cutTo, gap) {
    for (let x = x0; x <= x1; x += gap || 9) {
      const k = cutTo !== undefined && x < cutTo ? 0.15 : 1;
      stalk(ctx, x, y + ((x * 13) % 7), h * (0.85 + ((x * 7) % 5) * 0.06), Math.sin(t * 1.6 + x * 0.02) * 6, k);
    }
  }
  /** terraced hills: stepped bands, one on top of the next */
  function terraces(ctx, y0, n, cols, t, wheat) {
    for (let i = 0; i < n; i++) {
      const y = y0 + i * 48;
      ctx.fillStyle = cols[i % cols.length]; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-10, 730);
      for (let x = -10; x <= 1290; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.004 + i * 1.3) * 26);
      ctx.lineTo(1290, 730); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (wheat) for (let x = 10 + (i % 2) * 14; x < 1280; x += 28) { const yy = y + Math.sin(x * 0.004 + i * 1.3) * 26; stalk(ctx, x, yy + 6, 14, Math.sin(t * 1.5 + x * 0.03) * 3, 1); }
    }
  }
  /** a heap of hay: a round flat dome */
  function haystack(ctx, x, y, w, h) {
    ctx.fillStyle = '#e2bd5a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w / 2, y - h, x, y - h); ctx.quadraticCurveTo(x + w / 2, y - h, x + w / 2, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#b8933c'; ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + 8, y - h * i * 0.22); ctx.quadraticCurveTo(x, y - h * i * 0.22 - 8, x + w / 2 - 8, y - h * i * 0.22); ctx.stroke(); }
  }
  function moon(ctx, x, y, r) {
    C.bloom(ctx, x, y, r * 3.2, '255,214,140', 1);
    ctx.fillStyle = '#ffe2a0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(214,170,96,0.5)';
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, TAU); ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.12, 0, TAU); ctx.fill();
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'KARI won the tournament. She held the prize up in one hand and kept the sickle in the other, because nobody had told her she was allowed to put it down.',
      init(S) {
        S.k = new C.Actor(D, 1.35).at(640, 488, 1).snap(K.idle);
        S.civ = [0, 1].map((i) => new C.Actor(C.civ({ rim: '#8a8f99' }), 1.05).at(i ? 880 : 400, 560, i ? -1 : 1).snap(SL.POSES.stand));
      },
      update(S, t, dt) {
        S.k.pose(t < 1.2 ? K.idle : t < 4 ? HOLD_UP : K.shoulder, t < 1.2 ? 10 : 6);
        if (t > 1.2 && !S.c1) { S.c1 = true; Au().play('cheer', 0.8); Au().play('chime', 0.6); }
        for (const a of S.civ) { a.pose(t > 1.2 ? CHEER : SL.POSES.stand, 6); a.update(dt); }
        if (t > 1.2 && Math.random() < dt * 30) FX.add({ type: 'petal', x: U.rand(0, 1280), y: -10, vx: U.rand(-30, 30), vy: U.rand(80, 150), life: 5, size: 6, rot: Math.random() * 6, vr: U.rand(-6, 6), color: ['255,90,90', '255,210,80', '120,200,255', STEEL][Math.floor(Math.random() * 4)], add: false, layer: 1 });
        S.k.update(dt);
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
        S.k.draw(ctx);
        const J = S.k.J;
        if (t > 1.2 && t < 4) C.heart(ctx, J.hB.x, J.hB.y - 20, 20, t, STEEL, 1);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'She walked home the long way, along the terraces, past every field she had ever cut. Her family had worked them for six generations. They had never owned one.',
      init(S) { S.k = new C.Actor(D, 0.6).at(-60, 470, 1).snap(K.idle); },
      update(S, t, dt) {
        S.k.walk(dt, 160);
        S.k.y = 470 + Math.sin(S.k.x * 0.004 + 1.3) * 26;
        S.k.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#e88a5a', '#ffd9a0', 420);
        C.bloom(ctx, 1000, 330, 400, '255,190,110', 1);
        ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(1000, 330, 52, 0, TAU); ctx.fill();
        ctx.fillStyle = '#9a7aa0'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, 430); for (let x = -10; x <= 1290; x += 60) ctx.lineTo(x, 330 + Math.abs(Math.sin(x * 0.005)) * -80 + 60); ctx.lineTo(1290, 430); ctx.closePath(); ctx.fill(); ctx.stroke();
        terraces(ctx, 380, 2, ['#c9a24a', '#b8913c'], t, true);
        S.k.draw(ctx);
        terraces(ctx, 520, 4, ['#a8873a', '#97782f', '#866a28', '#755c22'], t, true);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'She set the prize down on the landlord\'s desk, and waited while he counted it twice. Then she took his pen, found her family\'s page in the ledger, and tore it out.',
      init(S) {
        S.k = new C.Actor(D, 1.15).at(440, 600, 1).snap(K.idle);
        S.l = new C.Actor(C.civ({ rim: '#8a5a6a', width: 7 }), 1.3).at(720, 600, -1).snap(FAT);
        S.gem = 1;
      },
      update(S, t, dt) {
        if (t < 1.4) S.k.pose(SET_DOWN, 6);
        else if (t < 4.2) S.k.pose(K.idle, 6);
        else if (t < 4.8) S.k.pose(K.reapA, 12);
        else S.k.pose(K.reapB, 18);
        if (t > 1.1 && !S.put) { S.put = true; Au().play('clack', 0.5); }
        // he counts it. twice.
        S.l.pose(t > 1.6 && t < 4 ? (Math.floor(t * 3) % 2 ? FAT : SET_DOWN) : t > 5 ? GAPE : FAT, 10);
        if (t > 4.8 && !S.torn) {
          S.torn = true;
          Au().play('slice', 0.6); Au().play('whoosh', 0.4);
          for (let i = 0; i < 26; i++) FX.add({ type: 'petal', x: 640 + U.rand(-30, 30), y: 470 + U.rand(-20, 20), vx: U.rand(-260, 260), vy: -U.rand(120, 420), ay: 220, drag: 1.6, life: U.rand(2, 3.2), size: U.rand(5, 8), rot: Math.random() * 6, vr: U.rand(-8, 8), color: '246,240,226', add: false, layer: 1 });
        }
        S.k.update(dt); S.l.update(dt);
      },
      draw(ctx, S, t) {
        // the landlord's office: dark wood, one window, a mountain of ledgers
        ctx.fillStyle = '#6b4a36'; ctx.fillRect(0, 0, 1280, 720);
        ctx.fillStyle = '#5a3d2c'; for (let x = 0; x < 1280; x += 80) ctx.fillRect(x, 0, 6, 600);
        ctx.fillStyle = '#f3c98a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(100, 120, 200, 200); ctx.strokeRect(100, 120, 200, 200);
        ctx.beginPath(); ctx.moveTo(200, 120); ctx.lineTo(200, 320); ctx.moveTo(100, 220); ctx.lineTo(300, 220); ctx.stroke();
        for (let i = 0; i < 9; i++) { ctx.fillStyle = ['#8a3a2e', '#3a5a8a', '#4a6a3a'][i % 3]; ctx.fillRect(960 + (i % 3) * 64, 200 + Math.floor(i / 3) * 90, 56, 80); ctx.strokeRect(960 + (i % 3) * 64, 200 + Math.floor(i / 3) * 90, 56, 80); }
        ctx.fillStyle = '#4a3226'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        S.l.draw(ctx);
        // the desk
        ctx.fillStyle = '#8a5a33'; ctx.fillRect(520, 500, 260, 100); ctx.strokeRect(520, 500, 260, 100);
        ctx.fillStyle = '#7a4e2c'; ctx.fillRect(520, 490, 260, 14); ctx.strokeRect(520, 490, 260, 14);
        // the ledger, open
        ctx.fillStyle = '#f4ecd8'; ctx.lineWidth = 3;
        ctx.fillRect(600, 470, 100, 22); ctx.strokeRect(600, 470, 100, 22);
        ctx.beginPath(); ctx.moveTo(650, 470); ctx.lineTo(650, 492); ctx.stroke();
        if (!S.torn) { ctx.fillStyle = '#fbf6ea'; ctx.save(); ctx.translate(650, 470); ctx.rotate(-0.35 * U.clamp((t - 4.2) / 0.6, 0, 1)); ctx.fillRect(0, -2, 48, 20); ctx.strokeRect(0, -2, 48, 20); ctx.restore(); }
        // the prize on the desk
        if (t > 1.1) C.heart(ctx, 740, 470, 13, t, STEEL, 1);
        S.k.draw(ctx);
        if (t > 4.8) {
          ctx.fillStyle = INK; ctx.font = 'bold 34px "Bangers", Impact, sans-serif'; ctx.textAlign = 'center';
          ctx.globalAlpha = U.clamp((t - 5.2) / 0.4, 0, 1); ctx.fillText('PAID IN FULL', 640, 160); ctx.globalAlpha = 1;
        }
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'The harvest that year was her family\'s own. The neighbours came to help, and stopped to watch instead: she cleared the whole top terrace in a single swing of the chain.',
      init(S) {
        S.k = new C.Actor(D, 1.0).at(640, 560, 1).snap(K.idle);
        S.civ = COLS.slice(0, 4).map((c, i) => new C.Actor(C.civ({ rim: c }), 0.8).at([110, 220, 1060, 1170][i], 640, i < 2 ? 1 : -1).snap(SL.POSES.stand));
        S.cut = 0; S.ang = 0;
      },
      update(S, t, dt) {
        const swing = U.clamp((t - 1.2) / 2.4, 0, 1);
        S.k.pose(t < 1.2 ? K.idle : t < 3.6 ? K.whirl : K.shoulder, t < 3.6 ? 10 : 6);
        S.ang += dt * (t > 1.2 && t < 3.6 ? 14 : 0);
        S.cut = swing;
        if (t > 1.2 && t < 3.6) {
          if (!S.w) { S.w = true; Au().play('whoosh', 0.6); }
          if (Math.random() < dt * 10) Au().play('slice', 0.25);
          const J = S.k.J, r = 300;
          const x = J.hF.x + Math.cos(S.ang) * r, y = J.hF.y + Math.sin(S.ang) * r * 0.25;
          if (Math.random() < dt * 40) KK.chaff(x, 560 + U.rand(-30, 10), 2, Math.cos(S.ang + Math.PI / 2) * 200);
        }
        if (t > 3.6 && !S.ch) { S.ch = true; Au().play('cheer', 0.6); }
        for (const a of S.civ) { a.pose(t > 3.6 ? (Math.floor(t * 4) % 2 ? CHEER : GAPE) : t > 1.6 ? GAPE : SL.POSES.stand, 6); a.update(dt); }
        S.k.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#8ac6ea', '#f2f0d8', 520);
        ctx.fillStyle = '#9cb86a'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, 520); for (let x = -10; x <= 1290; x += 80) ctx.lineTo(x, 420 + Math.sin(x * 0.006) * 40); ctx.lineTo(1290, 520); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c9a24a'; ctx.fillRect(0, 500, 1280, 220); ctx.fillStyle = INK; ctx.fillRect(0, 498, 1280, 4);
        // the wheat falls outward from her, left and right
        const reach = S.cut * 680;
        for (let row = 0; row < 3; row++) {
          const y = 530 + row * 34;
          for (let x = 4 + row * 5; x < 1280; x += 11) {
            const k = Math.abs(x - 640) < reach ? 0.15 : 1;
            stalk(ctx, x, y + ((x * 13) % 7), 54 + row * 6, Math.sin(t * 1.6 + x * 0.02) * 5, k);
          }
        }
        // sheaves
        if (S.cut >= 1) for (const x of [300, 450, 830, 980]) { ctx.fillStyle = '#e2bd5a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 16, 600); ctx.lineTo(x - 6, 540); ctx.lineTo(x + 6, 540); ctx.lineTo(x + 16, 600); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b8473a'; ctx.fillRect(x - 9, 568, 18, 6); }
        S.k.draw(ctx);
        // the sickle on its chain, swinging round her
        if (t > 1.2 && t < 3.6) {
          const J = S.k.J, r = 300;
          const x = J.hF.x + Math.cos(S.ang) * r, y = J.hF.y + 20 + Math.sin(S.ang) * r * 0.25;
          KK.drawChain(ctx, J.hF.x, J.hF.y, x, y, 0, 1.2, 1, t);
          KK.drawSickle(ctx, x, y, S.ang + Math.PI / 2, 1.4, 1, 1);
          ctx.globalAlpha = 0.35; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.ellipse(J.hF.x, J.hF.y + 20, r, r * 0.25, 0, S.ang - 1.4, S.ang); ctx.stroke(); ctx.globalAlpha = 1;
        }
        for (const a of S.civ) a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 8.5,
      cap: 'At the harvest-moon festival the whole valley danced round the stacks till morning. KARI watched from the top of the tallest one, hat over her eyes, sickle across her knees, finally off the clock.',
      init(S) {
        S.k = new C.Actor(D, 0.9).at(640, 352, 1).snap(SIT);
        S.civ = COLS.map((c, i) => ({ a: new C.Actor(C.civ({ rim: c }), 0.7).at(140 + i * 170, 640, i % 2 ? -1 : 1).snap(DANCE_A), ph: i * 0.7 }));
        S.lan = []; for (let i = 0; i < 9; i++) S.lan.push({ x: 60 + i * 145, y: 150 + (i % 3) * 30, seed: i });
      },
      update(S, t, dt) {
        S.k.breathe(SIT, t, 0.6);
        for (const c of S.civ) { c.a.pose(Math.sin(t * 5 + c.ph) > 0 ? DANCE_A : DANCE_B, 8); c.a.x += Math.sin(t * 1.4 + c.ph) * dt * 40; c.a.update(dt); }
        if (t > 4.8 && !S.fw) { S.fw = true; Au().play('boom', 0.4); C.firework(300, 160, '255,210,120', 40); }
        if (t > 5.6 && !S.fw2) { S.fw2 = true; Au().play('boom', 0.4); C.firework(980, 120, STEEL, 40); }
        S.k.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#141a3a', '#3a3460', 560);
        ctx.fillStyle = '#fff6d8';
        for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 3 + i); ctx.fillRect((i * 211) % 1280, (i * 97) % 380, 2, 2); }
        ctx.globalAlpha = 1;
        moon(ctx, 1000, 190, 96);
        ctx.fillStyle = '#2e2a48'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, 560); for (let x = -10; x <= 1290; x += 60) ctx.lineTo(x, 470 + Math.sin(x * 0.005 + 1) * 30); ctx.lineTo(1290, 560); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#6b5a30'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        // a string of lanterns over the field
        ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 130); for (const l of S.lan) ctx.lineTo(l.x, l.y - 12); ctx.lineTo(1280, 140); ctx.stroke();
        for (const l of S.lan) C.lantern(ctx, l.x, l.y + Math.sin(t * 2 + l.seed) * 3, 1, t, l.seed);
        haystack(ctx, 230, 640, 200, 120);
        haystack(ctx, 1060, 640, 220, 130);
        haystack(ctx, 640, 640, 300, 290);
        S.k.draw(ctx);
        for (const c of S.civ) c.a.draw(ctx);
        C.fx(ctx);
      },
    },
  ];

  D.ending = { id: 'kari', title: 'The Reaping Chain', def: D, music: 'ending', shots };
})();
