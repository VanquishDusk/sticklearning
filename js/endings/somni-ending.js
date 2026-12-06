/* Stick Legends — Somni champion ending: "The Sleepwalker" (carried home, bed and all, and a dream that wasn't) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'somni'; });
  if (!D) return;
  const GIANT = SL.Roster.find(function (d) { return d.id === 'grudu'; }) || SL.Roster[0];
  const K = D.K, DK = SL.SomniKit, INK = SL.INK, TAU = Math.PI * 2, P = SL.P;
  const LIL = DK.DREAM;
  const CARRY = [2.75, 0.35, 2.6, 0.4];
  const SHH = P(0.0, 0.05, 0.9, 2.4, 0.4, 0.3, 0.12, -0.05, -0.12, -0.05);
  const BED_SIT = P(0.05, 0.2, 1.4, 0.5, 1.2, 0.6, 1.55, -0.05, 1.5, -0.05);
  const BED_STRETCH = P(-0.1, -0.4, 3.0, 0.1, 2.9, 0.1, 1.55, -0.05, 1.5, -0.05);
  const BED_LOOK = P(0.25, 0.45, 1.1, 1.3, 0.8, 1.2, 1.55, -0.05, 1.5, -0.05);
  const BED_HUG = P(0.6, 0.6, 1.3, 1.9, 1.1, 2.0, 1.4, -1.6, 1.1, -1.5, -Math.PI / 2);

  /** z's drifting up and off to one side: k is any running clock */
  function zz(ctx, x, y, k, s, rgb) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) {
      const u = ((k * 0.6 + i / 3) % 1), a = Math.min(1, u * 5) * (1 - u);
      const sz = (14 + u * 18) * (s || 1);
      ctx.globalAlpha = a; ctx.font = 'italic 900 ' + sz + 'px ' + ((SL.UI && SL.UI.FONT) || 'sans-serif');
      ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText('z', x + u * 50 * (s || 1), y - u * 90 * (s || 1));
      ctx.fillStyle = 'rgb(' + (rgb || '255,255,255') + ')'; ctx.fillText('z', x + u * 50 * (s || 1), y - u * 90 * (s || 1));
    }
    ctx.globalAlpha = 1;
  }
  /** a bed: frame, mattress, pillow; the quilt goes on separately, over whoever's in it */
  function bed(ctx, x, y, w, s) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.lineJoin = 'round';
    ctx.fillStyle = '#8a6a4a';
    ctx.fillRect(x - w / 2 - 10 * s, y - 60 * s, 14 * s, 80 * s); ctx.strokeRect(x - w / 2 - 10 * s, y - 60 * s, 14 * s, 80 * s);
    ctx.fillRect(x + w / 2 - 4 * s, y - 34 * s, 14 * s, 54 * s); ctx.strokeRect(x + w / 2 - 4 * s, y - 34 * s, 14 * s, 54 * s);
    ctx.fillRect(x - w / 2, y, w, 12 * s); ctx.strokeRect(x - w / 2, y, w, 12 * s);
    ctx.fillStyle = '#f4f0fa'; ctx.fillRect(x - w / 2 + 4 * s, y - 12 * s, w - 8 * s, 12 * s); ctx.strokeRect(x - w / 2 + 4 * s, y - 12 * s, w - 8 * s, 12 * s);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x - w / 2 + 34 * s, y - 18 * s, 28 * s, 10 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  /** a patchwork quilt laid over the bed from x0 to x1 */
  function quilt(ctx, x0, x1, y, h, s) {
    const cols = ['#b9a2e0', '#9a78b8', '#e6d8ff', '#c9b4ef'];
    ctx.strokeStyle = INK; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo(x0 + 20 * s, y - h, (x0 + x1) / 2, y - h); ctx.quadraticCurveTo(x1 - 10 * s, y - h, x1 + 6 * s, y + 10 * s); ctx.lineTo(x0, y + 10 * s); ctx.closePath();
    ctx.save(); ctx.clip();
    const n = 6, step = (x1 - x0 + 12 * s) / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = cols[(i + j) % 4]; ctx.fillRect(x0 + i * step, y - h + j * h / 2.5, step + 1, h / 2.5 + 1); }
    ctx.restore(); ctx.stroke();
  }
  function town(ctx, t, lit) {
    const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, '#120c28'); g.addColorStop(1, '#3a2a62'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 524);
    ctx.fillStyle = '#fff6d0'; for (let i = 0; i < 50; i++) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i); ctx.beginPath(); ctx.arc((i * 233) % 1280, (i * 97) % 300, 1 + (i % 3) * 0.6, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff2b8'; ctx.beginPath(); ctx.arc(1080, 110, 50, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1e1540'; ctx.beginPath(); ctx.arc(1102, 96, 44, 0, TAU); ctx.fill();
    for (let i = 0; i < 8; i++) C.house(ctx, 20 + i * 160, 520 - (i % 3) * 14, 120, 110 + (i % 2) * 30, '#4a3d66', '#2b2244', '255,214,140', lit);
    ctx.fillStyle = '#2a2240'; ctx.fillRect(0, 520, 1280, 200); ctx.fillStyle = INK; ctx.fillRect(0, 518, 1280, 4);
  }
  function stands(ctx, t, jump, col) {
    ctx.fillStyle = col || '#c9c2b4'; ctx.fillRect(0, 300, 1280, 260);
    for (let r = 0; r < 5; r++) for (let i = 0; i < 34; i++) {
      const x = i * 40 + (r % 2) * 20, y = 330 + r * 46 + Math.sin(t * 3 + i + r) * jump;
      ctx.fillStyle = ['#8a8f99', '#a2786a', '#6f8a7a', '#7a7294'][(i + r) % 4]; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill();
    }
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'SOMNI won the tournament without waking up once. Forty thousand people cheered for him, in a whisper.',
      init(S) {
        S.s = new C.Actor(D, 1.35).at(640, 560, 1).snap(K.idle);
        S.ref = new C.Actor(C.civ({ rim: '#8a8f99' }), 1.15).at(930, 560, -1).snap(SL.POSES.stand);
      },
      update(S, t, dt) {
        if (t < 2.2) { SL.copyPose(S.s.tmp, K.idle); S.s.tmp[0] += Math.sin(t * 1.4) * 0.12; S.s.tmp[1] += Math.sin(t * 1.1) * 0.15; S.s.p.set(S.s.tmp, 6); }
        else S.s.pose(K.victory, 3);
        S.ref.pose(t > 1.0 ? SHH : SL.POSES.stand, 6);
        if (t > 1.0 && !S.sh) { S.sh = true; Au().play('chime', 0.4); }
        if (t > 2.4 && Math.random() < dt * 4) DK.sparkles(S.s.J.hF.x, S.s.J.hF.y - 20, 1, 20);
        S.s.update(dt); S.ref.update(dt);
      },
      draw(ctx, S, t) {
        const g = ctx.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#46336e'); g.addColorStop(1, '#e9a7b8'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 304);
        stands(ctx, t, 2);
        // the whole crowd going "shhh"
        if (t > 1.2) {
          ctx.font = 'italic 900 20px ' + ((SL.UI && SL.UI.FONT) || 'sans-serif'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          for (let i = 0; i < 9; i++) { const k = (t * 0.7 + i * 0.37) % 1, x = 80 + i * 140 + (i % 2) * 30, y = 330 + (i % 4) * 50 - k * 40; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9; ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText('shhh', x, y); ctx.fillStyle = '#ffffff'; ctx.fillText('shhh', x, y); }
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = '#e6dfd0'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        C.spot(ctx, 640, -40, 0, 640, 220, '255,240,250', 0.3);
        S.ref.draw(ctx);
        S.s.draw(ctx);
        const J = S.s.J;
        if (t > 2.2) C.heart(ctx, J.hF.x, J.hF.y - 20, 18, t, LIL, 1);
        zz(ctx, J.head.x + 20, J.head.y - 30, t, 1.1);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'Nobody had the heart to wake him. So they carried him home, bed and all, right across the city, on tiptoe.',
      init(S) {
        S.c = [0, 1, 2, 3].map((i) => new C.Actor(C.civ({ rim: ['#c96a5a', '#5a8ac9', '#d9a640', '#4f9a6a'][i] }), 0.85).at(-120 - i * 95 + (i > 1 ? -20 : 0), 520, 1).snap(SL.POSES.stand));
        S.s = new C.Actor(D, 0.85).at(0, 0, 1, true).snap(K.flat);
      },
      update(S, t, dt) {
        for (const A of S.c) {
          A.walk(dt, 120);
          A.tmp[2] = CARRY[0]; A.tmp[3] = CARRY[1]; A.tmp[4] = CARRY[2]; A.tmp[5] = CARRY[3];
          // on tiptoe: heels up, careful
          A.tmp[0] = 0.12; A.tmp[1] = -0.1;
          A.p.set(A.tmp, 999); A.update(dt);
        }
        const a = S.c[0].J, b = S.c[3].J;
        S.bx = (S.c[0].x + S.c[3].x) / 2; S.by = Math.min(a.hF.y, b.hF.y) - 4;
        S.s.x = S.bx - 52; S.s.y = S.by - 10;
        S.s.pose(K.flat, 6); S.s.update(dt);
        if (Math.random() < dt * 0.8) Au().play('tick', 0.15);
      },
      draw(ctx, S, t) {
        town(ctx, t, 0.8);
        for (let i = 0; i < 5; i++) C.lantern(ctx, 120 + i * 260, 250 + (i % 2) * 20, 1, t, i);
        const behind = [S.c[1], S.c[3]], front = [S.c[0], S.c[2]];
        for (const A of behind) A.draw(ctx);
        // the bed, held up overhead, with him in it
        bed(ctx, S.bx, S.by, 240, 0.85);
        S.s.draw(ctx);
        quilt(ctx, S.bx - 44, S.bx + 104, S.by - 8, 26, 0.85);
        for (const A of front) A.draw(ctx);
        zz(ctx, S.bx - 70, S.by - 60, t, 1);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'In the dream, it was the greatest final ever fought. The crowd was all sheep, and they went absolutely wild.',
      init(S) {
        S.s = new C.Actor(D, 1.15).at(460, 560, 1).snap(K.pillowA);
        S.s.p.fx.open = true; S.s.p.fx.pillow = 1;
        S.g = new C.Actor(GIANT, 1.7).at(820, 560, -1).snap((GIANT.K && GIANT.K.idle) || PO.stand);
        S.hit = 0;
      },
      update(S, t, dt) {
        S.s.p.fx.open = true; S.s.p.fx.pillow = 1;
        if (t < 1.6) { S.s.pose(K.pillowA, 5); S.s.x = U.damp(S.s.x, 520, 2, dt); S.g.breathe((GIANT.K && GIANT.K.idle) || PO.stand, t, 1.2); }
        else if (t < 2.4) {
          S.s.pose(K.pillowB, 16); S.s.x = U.damp(S.s.x, 640, 8, dt);
          if (!S.hit) { S.hit = 1; Au().play('boom', 0.8); Au().play('cheer', 0.9); DK.feathers(720, 400, 24); DK.sparkles(720, 380, 10, 60); }
          S.g.pose(PO.hurt, 12); S.g.x += 260 * dt;
        } else if (t < 3.4) { S.s.pose(K.pillowC, 6); S.g.pose(PO.down, 8); S.g.x += 120 * dt; }
        else { S.s.pose(K.victory, 5); if (!S.v) { S.v = true; Au().play('applause', 0.8); } if (Math.random() < dt * 8) DK.sparkles(S.s.J.hF.x, S.s.J.hF.y - 10, 1, 30); }
        S.s.update(dt); S.g.update(dt);
      },
      draw(ctx, S, t) {
        const g = ctx.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#ffc6e8'); g.addColorStop(1, '#c9b8ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 564);
        // big soft stars
        for (let i = 0; i < 14; i++) { const x = (i * 211) % 1280, y = 40 + (i * 67) % 200, r = 6 + (i % 3) * 3; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.3 + i); ctx.fillStyle = 'rgba(255,240,170,0.9)'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
        // the stands, full of sheep
        ctx.fillStyle = '#e8dcff'; ctx.fillRect(0, 290, 1280, 270);
        const wild = t > 1.6 ? 1 : 0.2;
        for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) {
          const x = 40 + i * 80 + (r % 2) * 40, hop = Math.abs(Math.sin(t * (6 + (i % 3)) + i * 1.7 + r)) * 22 * wild;
          DK.drawSheep(ctx, x, 330 + r * 60 - hop, 1.0, (i + r) % 2 ? 1 : -1, t + i, false, 1);
        }
        ctx.fillStyle = '#fff7fd'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        // a shining champion, as big as a dream can make one
        S.g.draw(ctx, { sil: '#f5c84c' });
        S.s.draw(ctx);
        if (t > 3.4) { const J = S.s.J; C.heart(ctx, J.hF.x, J.hF.y - 20, 18, t, LIL, 1); }
        if (t > 1.6 && t < 3.0) { ctx.font = 'italic 900 34px ' + ((SL.UI && SL.UI.FONT) || 'sans-serif'); ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const x = 220 + i * 420, y = 270 - Math.sin(t * 5 + i) * 6; ctx.strokeText('BAAA!', x, y); ctx.fillText('BAAA!', x, y); } }
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'In the morning he woke up, stretched, and told the sheep all about the most wonderful dream. Then he noticed the Heart of Legends, sitting at the end of his bed.',
      init(S) {
        S.s = new C.Actor(D, 1.15).at(508, 508, 1, true).snap(K.flat);
        S.bang = 0;
      },
      update(S, t, dt) {
        S.s.p.fx.open = t > 5.0;
        if (t < 1.4) S.s.pose(K.flat, 6);
        else if (t < 2.4) S.s.pose(BED_SIT, 5);
        else if (t < 3.6) { S.s.pose(BED_STRETCH, 4); if (!S.yawn) { S.yawn = true; Au().play('bass', 0.3); } }
        else if (t < 5.0) S.s.pose(BED_SIT, 5);
        else { S.s.pose(BED_LOOK, 8); if (!S.bang) { S.bang = 1; Au().play('clang', 0.4); } }
        S.s.update(dt);
      },
      draw(ctx, S, t) {
        // the bedroom: a window full of morning
        ctx.fillStyle = '#efe2f4'; ctx.fillRect(0, 0, 1280, 560);
        ctx.fillStyle = '#b8e2fa'; ctx.fillRect(820, 110, 260, 220);
        ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(1000, 170, 34, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#7a5c96'; ctx.lineWidth = 10; ctx.strokeRect(820, 110, 260, 220);
        ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(950, 110); ctx.lineTo(950, 330); ctx.stroke();
        C.spot(ctx, 950, 120, 0.55, 600, 200, '255,246,200', 0.35);
        ctx.fillStyle = '#9a78b8'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        ctx.fillStyle = '#d9c8f2'; ctx.beginPath(); ctx.ellipse(980, 560, 180, 16, 0, 0, TAU); ctx.fill();
        // the sheep on the rug, listening politely
        DK.drawSheep(ctx, 1000, 532, 1.6, -1, t * 0.3, false, 1);
        bed(ctx, 560, 520, 300, 1.1);
        // the Heart, on the other pillow
        S.s.draw(ctx);
        quilt(ctx, 520, 716, 510, 34, 1.1);
        C.heart(ctx, 664, 452, 15, t, LIL, 1);
        if (t < 1.4) zz(ctx, 480, 470, t, 1);
        if (S.bang) {
          const k = U.clamp((t - 5.0) * 4, 0, 1), J = S.s.J;
          ctx.font = 'italic 900 ' + Math.round(54 * k) + 'px ' + ((SL.UI && SL.UI.FONT) || 'sans-serif'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeText('!', J.head.x + 6, J.head.y - 50); ctx.fillStyle = '#ffd34e'; ctx.fillText('!', J.head.x + 6, J.head.y - 50);
        }
        C.fx(ctx);
      },
    },
    {
      dur: 8.5,
      cap: 'He looked at it for a long, long time. Then he lay back down, hugged it tight, and went back to sleep, to find out how the dream ended.',
      init(S) { S.s = new C.Actor(D, 1.15).at(508, 508, 1, true).snap(BED_LOOK); S.night = 0; S.lie = 0; },
      update(S, t, dt) {
        S.s.p.fx.open = t < 3.0;
        if (t < 2.6) S.s.pose(BED_LOOK, 6);
        else if (t < 3.4) { S.s.pose(BED_SIT, 5); if (!S.sh) { S.sh = true; Au().play('chime', 0.3); } }
        else { S.s.pose(BED_HUG, 3); S.lie = 1; }
        S.night = U.clamp((t - 4.2) / 2.5, 0, 1);
        if (t > 4 && Math.random() < dt * 2) DK.sparkles(U.rand(100, 1180), U.rand(40, 400), 1, 10);
        S.s.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#efe2f4'; ctx.fillRect(0, 0, 1280, 560);
        const sky = S.night;
        ctx.fillStyle = 'rgb(' + [Math.round(U.lerp(184, 26, sky)), Math.round(U.lerp(226, 20, sky)), Math.round(U.lerp(250, 64, sky))].join(',') + ')'; ctx.fillRect(820, 110, 260, 220);
        if (sky > 0.4) { ctx.fillStyle = 'rgba(255,242,184,' + (sky - 0.4) / 0.6 + ')'; ctx.beginPath(); ctx.arc(1010, 180, 30, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgb(26,20,64)'; ctx.beginPath(); ctx.arc(1024, 170, 26, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = '#7a5c96'; ctx.lineWidth = 10; ctx.strokeRect(820, 110, 260, 220);
        ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(950, 110); ctx.lineTo(950, 330); ctx.stroke();
        ctx.fillStyle = '#9a78b8'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        ctx.fillStyle = '#d9c8f2'; ctx.beginPath(); ctx.ellipse(980, 560, 180, 16, 0, 0, TAU); ctx.fill();
        DK.drawSheep(ctx, 1000, 532, 1.6, -1, t * 0.2, false, 1);
        bed(ctx, 560, 520, 300, 1.1);
        const J = S.s.J;
        S.s.draw(ctx);
        quilt(ctx, S.lie ? 500 : 520, 716, 510, S.lie ? 40 : 34, 1.1);
        if (!S.lie) C.heart(ctx, 664, 452, 15, t, LIL, 1);
        if (S.lie) C.heart(ctx, (J.hF.x + J.hB.x) / 2, (J.hF.y + J.hB.y) / 2 - 4, 13, t, LIL, 1);
        // the room goes dark around him, and the stars come in
        if (sky > 0.01) {
          ctx.fillStyle = 'rgba(14,10,34,' + sky * 0.75 + ')'; ctx.fillRect(0, 0, 1280, 720);
          ctx.fillStyle = '#fff6d0';
          for (let i = 0; i < 40; i++) { ctx.globalAlpha = sky * (0.5 + 0.5 * Math.sin(t * 2 + i)); ctx.beginPath(); ctx.arc((i * 233) % 1280, (i * 97) % 520, 1.2 + (i % 3) * 0.7, 0, TAU); ctx.fill(); }
          ctx.globalAlpha = 1;
          C.bloom(ctx, (J.hF.x + J.hB.x) / 2, (J.hF.y + J.hB.y) / 2, 90, LIL, sky * 0.6);
        }
        if (S.lie) zz(ctx, J.head.x + 10, J.head.y - 30, t, 1.2, sky > 0.5 ? '255,240,200' : '255,255,255');
        C.fx(ctx);
      },
    },
  ];

  D.ending = { id: 'somni', title: 'The Sleepwalker', def: D, music: 'ending', shots };
})();
