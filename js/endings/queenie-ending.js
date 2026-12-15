/* Stick Legends — QUEENIE champion ending: "Find the Lady"
   (the Lady walks out of the crooked dealer's sleeve, wishes every rigged game honest for a night, and deals face up at Dimmi's table) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'queenie'; });
  const DI = SL.Roster.find(function (d) { return d.id === 'dimmi'; });
  if (!D || !DI || !SL.QueenieKit) return;
  const K = D.K, INK = SL.INK, QK = SL.QueenieKit, TAU = Math.PI * 2;
  const HOLD = P(-0.1, -0.3, 2.7, 0.3, -2.5, -0.3, 0.25, -0.15, -0.25, -0.15);
  const CHEER = P(-0.1, -0.4, 2.7, 0.3, -2.6, -0.3, 0.3, -0.2, -0.3, -0.15);
  const POINT = P(0.2, 0.2, 1.4, 0.1, -0.3, 0.4, 0.25, -0.2, -0.25, -0.1);

  /** the back room: brown walls, one lamp, green felt */
  function room(ctx, t, bright) {
    ctx.fillStyle = bright ? '#6b4a36' : '#2b1d18'; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = bright ? '#5a3c2b' : '#221612'; for (let x = 0; x < 1280; x += 80) ctx.fillRect(x, 0, 4, 600);
    ctx.fillStyle = bright ? '#3d2a20' : '#170f0c'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
    // the lamp and its cone of light
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 120); ctx.stroke();
    ctx.fillStyle = '#2e5a3e'; ctx.beginPath(); ctx.moveTo(590, 150); ctx.lineTo(690, 150); ctx.lineTo(660, 118); ctx.lineTo(620, 118); ctx.closePath(); ctx.fill(); ctx.stroke();
    const g = ctx.createLinearGradient(0, 150, 0, 520);
    g.addColorStop(0, 'rgba(255,228,160,' + (bright ? 0.35 : 0.5) + ')'); g.addColorStop(1, 'rgba(255,228,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(595, 150); ctx.lineTo(685, 150); ctx.lineTo(900, 520); ctx.lineTo(380, 520); ctx.closePath(); ctx.fill();
  }
  function smoke(ctx, t, a) {
    ctx.save(); ctx.globalAlpha = a;
    for (let i = 0; i < 6; i++) {
      const x = 200 + i * 180 + Math.sin(t * 0.4 + i) * 60, y = 120 + (i % 3) * 60;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 160); g.addColorStop(0, 'rgba(200,190,180,0.12)'); g.addColorStop(1, 'rgba(200,190,180,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 160, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  function table(ctx, x, y, w) {
    ctx.fillStyle = INK; ctx.fillRect(x - w / 2 - 6, y - 6, w + 12, 26);
    ctx.fillStyle = '#2e7d4f'; ctx.fillRect(x - w / 2, y, w, 14);
    ctx.fillStyle = INK; ctx.fillRect(x - w / 2 + 30, y + 20, 12, 600 - y - 20); ctx.fillRect(x + w / 2 - 42, y + 20, 12, 600 - y - 20);
  }

  const shots = [
    {
      dur: 7,
      cap: 'QUEENIE won the tournament, and not one fighter could find her when it mattered. She had thirty years of practice at that.',
      init(S) { S.a = new C.Actor(D, 1.6).at(640, 560, 1).snap(K.idle); },
      update(S, t, dt) {
        if (t > 0.6 && !S.c) { S.c = true; Au().play('applause', 0.7); }
        S.a.pose(t < 2.4 ? K.fan : t < 4.6 ? K.victory : K.curtsy, 5);
        S.a.p.fx.bigFan = t < 2.4 ? 1 : 0;
        if (t > 2.4 && !S.r) { S.r = true; Au().play('riffle', 0.8); QK.hearts(700, 300, 14, 260, 1); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#2a1420'], [0.6, '#3a1c2a'], [1, '#4a2434']]);
        Art.crowd(ctx, 9, -20, 1300, 470, 4, t, 0.8, ['#26121c', '#2e1622', '#361a28', '#3e1e2e']);
        ctx.fillStyle = '#c9c0ad'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'She was the Lady in the Find the Lady game in a smoky back room. Nobody ever found her, because she was never on the table. She was up the dealer\'s sleeve.',
      init(S) { S.sw = 0; },
      update(S, t, dt) {
        const i = Math.floor(t / 0.5);
        if (i !== S.i && t < 6) { S.i = i; Au().play('flip', 0.4); }
      },
      draw(ctx, S, t) {
        room(ctx, t, false);
        smoke(ctx, t, 1);
        table(ctx, 640, 520, 700);
        // three cards, shuffling, face down
        const slots = [500, 640, 780], ph = (t / 0.5) % 1, k = Math.floor(t / 0.5) % 3;
        for (let j = 0; j < 3; j++) {
          let x = slots[j], lift = 0;
          if (t < 6 && (j === k || j === (k + 1) % 3)) { const o = j === k ? 1 : -1; x = U.lerp(slots[j], slots[j === k ? (k + 1) % 3 : k], U.ease.inOut(ph)); lift = Math.sin(ph * Math.PI) * 16 * o; }
          QK.card(ctx, x, 496 - Math.max(0, lift), 50, Math.PI / 2 * 0, 'back', t);
        }
        // the dealer's arm coming in from the right, and the Lady peeking out of his cuff
        ctx.fillStyle = '#16100e'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(1280, 330); ctx.lineTo(930, 430); ctx.lineTo(900, 470); ctx.lineTo(940, 500); ctx.lineTo(1280, 440); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e8e0cc'; ctx.beginPath(); ctx.moveTo(930, 430); ctx.lineTo(900, 470); ctx.lineTo(940, 500); ctx.lineTo(965, 470); ctx.closePath(); ctx.fill(); ctx.stroke();
        const peek = t > 4 ? U.ease.out(U.clamp((t - 4) / 0.8, 0, 1)) : 0;
        QK.card(ctx, 960 - 30 * peek, 448 - 6 * peek, 34, -0.5, 'Q', t);
        ctx.fillStyle = '#16100e'; ctx.beginPath(); ctx.moveTo(1280, 345); ctx.lineTo(990, 425); ctx.lineTo(1010, 470); ctx.lineTo(1280, 430); ctx.closePath(); ctx.fill();
        if (peek > 0.5) { ctx.save(); ctx.globalAlpha = peek; ctx.font = "italic 22px Georgia, serif"; ctx.fillStyle = '#ffe0e4'; ctx.textAlign = 'center'; ctx.fillText('(here)', 900, 400); ctx.restore(); }
      },
    },
    {
      dur: 8,
      cap: 'Then Dimmi bought the room and changed the rules: everybody goes home with something. The first night, the old dealer reached up his sleeve and found it empty. She had walked out to win something of her own.',
      init(S) { S.d = new C.Actor(DI, 1.3).at(360, 600, 1).snap(DI.K.idle); S.q = new C.Actor(D, 1.3).at(820, 600, 1).snap(K.idle); },
      update(S, t, dt) {
        S.d.pose(t < 3 ? DI.K.idle : DI.K.shrug || DI.K.idle, 5);
        if (t > 3.5) S.q.walk(dt, 150); else S.q.pose(K.curtsy, 5);
        if (t > 1.2 && !S.s) { S.s = true; FX.text(360, 330, 'Everybody wins tonight.', '#ffffff', 24); Au().play('coin', 0.6); }
        S.d.update(dt); S.q.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, t, true);
        // the new sign
        ctx.fillStyle = '#efe2c4'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(390, 190, 500, 80); ctx.strokeRect(390, 190, 500, 80);
        ctx.fillStyle = '#7a1424'; ctx.font = "bold 26px Georgia, serif"; ctx.textAlign = 'center';
        ctx.fillText('EVERYBODY GOES HOME', 640, 225); ctx.fillText('WITH SOMETHING', 640, 257);
        table(ctx, 640, 520, 520);
        for (let j = 0; j < 3; j++) QK.card(ctx, 560 + j * 80, 496, 46, 0, j === 1 ? 'Q' : 'back', t);
        S.d.draw(ctx); S.q.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'With the Heart of Legends she wished that every rigged game in the world would come up honest, just for one night. Claw machines held on. Coconuts fell off their stands. Everybody won a goldfish.',
      init(S) {
        S.k1 = new C.Actor(C.civ({ rim: '#4f8f86', width: 4 }), 0.85).at(300, 600, 1).snap(PO.stand);
        S.k2 = new C.Actor(C.civ({ rim: '#c79a3a', width: 4 }), 0.85).at(900, 600, -1).snap(PO.stand);
        S.claw = 0;
      },
      update(S, t, dt) {
        S.claw = t;
        S.k1.p.set(t > 3.4 ? CHEER : POINT, 5);
        S.k2.p.set(t > 5.2 ? CHEER : PO.stand, 5);
        if (t > 3.4 && !S.a) { S.a = true; Au().play('jackpot', 0.6); FX.text(300, 360, 'IT HELD ON!', '#ffffff', 26); }
        if (t > 5.2 && !S.b) { S.b = true; Au().play('thunk', 0.8); Au().play('cheer', 0.5); }
        S.k1.update(dt); S.k2.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#24123a'], [1, '#55305e']]);
        // strings of fairground bulbs
        for (let i = 0; i < 26; i++) { const x = i * 52 + 10, y = 70 + Math.sin(i * 0.6) * 18; ctx.fillStyle = (i + Math.floor(t * 4)) % 3 ? '#ffd27a' : '#ff7a8a'; ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#3a2a2a'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        // the claw machine
        ctx.fillStyle = '#d23a52'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(380, 250, 220, 350); ctx.strokeRect(380, 250, 220, 350);
        ctx.fillStyle = 'rgba(190,230,255,0.5)'; ctx.fillRect(400, 270, 180, 200); ctx.strokeRect(400, 270, 180, 200);
        const cy = t < 2 ? 290 + t * 70 : t < 3.4 ? 430 - (t - 2) * 100 : 290;
        ctx.beginPath(); ctx.moveTo(490, 270); ctx.lineTo(490, cy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(475, cy + 18); ctx.lineTo(490, cy); ctx.lineTo(505, cy + 18); ctx.stroke();
        ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(490, t < 2 ? 452 : cy + 26, 14, 0, TAU); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#7ab55c', '#5f8fe0', '#c98f7f', '#9a6ad0', '#ffd27a'][i]; ctx.beginPath(); ctx.arc(420 + i * 32, 456, 12, 0, TAU); ctx.fill(); ctx.stroke(); }
        // the coconut shy
        ctx.fillStyle = '#8a5a3a'; for (let i = 0; i < 3; i++) { ctx.fillRect(740 + i * 70, 440, 10, 160); ctx.strokeRect(740 + i * 70, 440, 10, 160); }
        for (let i = 0; i < 3; i++) {
          const fallen = i === 1 && t > 5.2, y = fallen ? Math.min(588, 426 + (t - 5.2) * 600) : 426;
          ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.arc(745 + i * 70, y, 14, 0, TAU); ctx.fill(); ctx.stroke();
        }
        S.k1.draw(ctx); S.k2.draw(ctx);
        // goldfish in bags
        if (t > 6.5) for (const k of [S.k1, S.k2]) { const J = k.J; ctx.fillStyle = 'rgba(190,230,255,0.7)'; ctx.beginPath(); ctx.arc(J.hF.x, J.hF.y + 14, 11, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff8a3a'; ctx.beginPath(); ctx.ellipse(J.hF.x, J.hF.y + 15, 5, 3, 0, 0, TAU); ctx.fill(); }
        C.fx(ctx);
      },
    },
    {
      dur: 10,
      cap: 'Now she deals at Dimmi\'s table, face up. Every kid finds the Lady, every time. Dimmi says it\'s terrible business. He\'s smiling when he says it.',
      init(S) {
        S.q = new C.Actor(D, 1.25).at(820, 600, -1).snap(K.idle);
        S.d = new C.Actor(DI, 1.2).at(1080, 600, -1).snap(DI.K.idle);
        S.k = new C.Actor(C.civ({ rim: '#5f8fe0', width: 4 }), 0.8).at(420, 600, 1).snap(PO.stand);
        S.f = 0;
      },
      update(S, t, dt) {
        S.q.pose(t < 3 ? K.offer : K.idle, 5);
        S.k.p.set(t < 2.4 ? PO.stand : t < 3.6 ? POINT : CHEER, 6);
        if (t > 3.6) S.f = Math.min(1, S.f + dt * 5);
        if (t > 3.6 && !S.a) { S.a = true; Au().play('flip', 1); Au().play('chime', 0.6); QK.hearts(620, 440, 12, 220, 1); FX.text(420, 360, 'FOUND HER!', '#ffffff', 26); }
        if (t > 6 && !S.b) { S.b = true; FX.text(1080, 300, 'terrible business.', '#ffffff', 22); Au().play('coin', 0.5); }
        S.d.pose(t < 6 ? DI.K.idle : (DI.K.shrug || DI.K.idle), 5);
        S.q.update(dt); S.d.update(dt); S.k.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, t, true);
        table(ctx, 620, 520, 460);
        for (let j = 0; j < 3; j++) QK.card(ctx, 540 + j * 80, 496, 46, 0, j === 1 ? (S.f > 0.5 ? 'Q' : 'back') : 'back', t, j === 1 && S.f > 0 && S.f < 1 ? S.f : undefined);
        S.k.draw(ctx); S.q.draw(ctx); S.d.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'queenie', title: 'Find the Lady', def: D, music: 'ending', shots };
})();
