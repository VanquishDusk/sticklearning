/* Stick Legends — TEMPO champion ending: "Simultaneous Exhibition" (she plays the whole city at once; every king goes over but one) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'tempo'; });
  if (!D || !SL.TempoKit) return;
  const K = D.K, INK = SL.INK, TK = SL.TempoKit, TAU = Math.PI * 2;
  const HOLD = P(-0.05, -0.25, 2.6, 0.5, 0.3, 0.5, 0.2, -0.1, -0.2, -0.1);
  const PONDER = P(0.15, 0.35, 0.5, 2.6, -0.3, 0.6, 0.15, -0.1, -0.15, -0.1);
  const SLUMP = P(0.55, 0.6, 0.3, 0.4, -0.2, 0.4, 0.15, -0.1, -0.15, -0.1);
  const LAUGH = P(-0.1, -0.35, 0.9, 2.4, -0.5, 1.6, 0.15, -0.1, -0.15, -0.1);
  const KIDUP = P(-0.05, -0.2, 2.8, 0.3, -0.3, 0.6, 0.15, -0.1, -0.15, -0.1);
  const civs = ['#b05a3c', '#5d7f99', '#7c8a4a', '#9a6aa0', '#c79a3a', '#4f8f86'];

  function hall(ctx, y, night) {
    ctx.fillStyle = night ? '#2a2230' : '#efe7d8'; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = night ? '#241c29' : '#e4d8c2';
    for (let x = 40; x < 1280; x += 220) ctx.fillRect(x, 0, 60, y);
    ctx.fillStyle = night ? '#1d1622' : '#d8c8aa'; ctx.fillRect(0, y, 1280, 720 - y);
    // the floor is a chessboard too
    ctx.fillStyle = night ? 'rgba(0,0,0,0.2)' : 'rgba(122,74,42,0.18)';
    for (let i = 0; i < 16; i++) for (let r = 0; r < 3; r++) if ((i + r) % 2 === 0) ctx.fillRect(i * 80 + r * 0, y + r * 40, 80, 40);
    ctx.fillStyle = INK; ctx.fillRect(0, y - 2, 1280, 4);
  }
  /** a little table with a board on it, and its pieces */
  function table(ctx, x, y, w, pcs) {
    ctx.fillStyle = '#6b4126'; ctx.fillRect(x - w / 2, y, w, 12);
    ctx.fillRect(x - w / 2 + 10, y + 12, 8, 600 - y - 12); ctx.fillRect(x + w / 2 - 18, y + 12, 8, 600 - y - 12);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x - w / 2, y, w, 12);
    // the board, edge on: one row of squares
    const sq = w * 0.8 / 8;
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? TK.IVORY : TK.WALNUT; ctx.fillRect(x - w * 0.4 + i * sq, y - 5, sq, 5); }
    for (const p of pcs || []) TK.drawPiece(ctx, p.t, x + p.x * w * 0.4, y - 5 - (p.y || 0), p.h || 26, p.d || 1, p.a === undefined ? 1 : p.a, p.c || (p.w ? TK.IVORY : TK.EBONY), p.tilt || 0);
  }
  function setOf(i) {
    return [{ t: 'k', x: -0.45, w: true }, { t: 'q', x: -0.2, w: true }, { t: 'n', x: 0.15 + (i % 2) * 0.1 }, { t: 'k', x: 0.6 }];
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'TEMPO won the tournament. She shook her last opponent\'s hand and said "good game", and meant it. She had been playing chess the whole time. Nobody else had noticed.',
      init(S) { S.a = new C.Actor(D, 1.7).at(640, 600, 1).snap(K.idle); },
      update(S, t, dt) {
        if (t > 0.2 && !S.c) { S.c = true; Au().play('cheer', 0.7); C.confetti(200, 1080, 0, 60); }
        S.a.pose(t < 0.9 ? K.idle : t < 3.6 ? HOLD : K.bow, t < 3.6 ? 8 : 5);
        if (t > 3.6 && !S.b) { S.b = true; Au().play('bell', 0.6); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        hall(ctx, 600, false);
        for (let i = 0; i < 6; i++) C.spot(ctx, 140 + i * 200, -20, (i - 2.5) * 0.12, 700, 120, '255,236,170', 0.25);
        S.a.draw(ctx);
        const J = S.a.p.J, up = t > 0.9 && t < 3.6;
        C.heart(ctx, up ? J.hF.x : 760, up ? J.hF.y - 28 : 520, 22, t, TK.WALNUT_RGB);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'She stayed in the city a week and took on everybody at once: forty boards in a long row, and she walked the line making one move at each.',
      init(S) {
        S.a = new C.Actor(D, 1.15).at(70, 650, 1).snap(K.idle);
        S.civ = civs.map((c, i) => new C.Actor(C.civ({ rim: c }), 1.05).at(170 + i * 190, 600, -1).snap(PONDER));
        S.pcs = civs.map((_, i) => setOf(i));
        S.seg = -1;
      },
      update(S, t, dt) {
        const seg = Math.floor(t / 1.3), u = t % 1.3, x0 = 170 + (seg - 1) * 190 + 50, x1 = 170 + seg * 190 + 50;
        if (seg < civs.length && u < 0.75) { S.a.f = 1; S.a.x = U.lerp(seg ? x0 : 70, x1, u / 0.75); SL.walkPose(S.a.tmp, t * 9); S.a.p.set(S.a.tmp, 999); }
        else S.a.pose(seg < civs.length ? K.place : K.still, 14);
        if (seg !== S.seg && seg < civs.length) S.seg = seg;
        if (seg < civs.length && u >= 0.9 && u - dt < 0.9) {
          // one move: her queen steps up the board
          const q = S.pcs[seg][1]; q.x += 0.3; Au().play('clack', 0.7);
        }
        S.civ.forEach((c, i) => { SL.copyPose(c.tmp, PONDER); c.tmp[1] += Math.sin(t * 1.5 + i) * 0.1; c.p.set(c.tmp, 6); c.update(dt); });
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        hall(ctx, 600, false);
        S.civ.forEach((c, i) => { c.draw(ctx); table(ctx, 170 + i * 190 + 60, 520, 150, S.pcs[i]); });
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'One by one, all the way down the row, the kings went over.',
      init(S) {
        S.a = new C.Actor(D, 1.15).at(1180, 650, -1).snap(K.still);
        S.civ = civs.map((c, i) => new C.Actor(C.civ({ rim: c }), 1.05).at(110 + i * 180, 600, -1).snap(PONDER));
        S.pcs = civs.map((_, i) => { const s = setOf(i); s[1].x += 0.3; return s; });
      },
      update(S, t, dt) {
        S.civ.forEach((c, i) => {
          const at = 0.8 + i * 0.75, k = S.pcs[i][3];
          if (t >= at && !k.over) { k.over = true; Au().play('tick', 0.9); }
          if (k.over) k.tilt = U.damp(k.tilt || 0, Math.PI / 2, 9, dt), k.y = 0;
          c.p.set(k.over && t > at + 0.25 ? SLUMP : PONDER, 6);
          c.update(dt);
        });
        S.a.pose(t < 5.4 ? K.still : K.bow, 5);
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        hall(ctx, 600, false);
        S.civ.forEach((c, i) => { c.draw(ctx); table(ctx, 110 + i * 180 + 60, 520, 150, S.pcs[i]); });
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'All but the last board. A little kid had sat down there with no idea how any of the pieces moved, and had stood the knight on top of the king, to see if it could ride it.',
      init(S) {
        S.kid = new C.Actor(C.civ({ rim: '#e08a3a' }), 0.8).at(720, 600, -1).snap(K.idle);
        S.a = new C.Actor(D, 1.5).at(420, 600, 1).snap(K.think);
        S.pcs = [{ t: 'p', x: -0.7, w: true, h: 40 }, { t: 'k', x: 0.25, h: 52 }, { t: 'n', x: 0.25, y: 50, h: 44, d: -1 }, { t: 'p', x: 0.7, h: 40 }];
      },
      update(S, t, dt) {
        S.kid.pose(t > 1.2 && t < 3.4 ? KIDUP : K.idle, 8);
        if (t > 1.2 && !S.k) { S.k = true; Au().play('boing', 0.5); }
        S.pcs[2].tilt = Math.sin(t * 3) * 0.12;
        S.a.pose(t < 3.2 ? K.think : t < 4.4 ? PONDER : LAUGH, 6);
        if (t > 4.4 && !S.l) { S.l = true; Au().play('chime', 0.8); }
        S.kid.update(dt); S.a.update(dt);
      },
      draw(ctx, S, t) {
        hall(ctx, 600, false);
        S.kid.draw(ctx);
        table(ctx, 640, 470, 300, S.pcs);
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'Her wish for the Heart of Legends was a game she couldn\'t see the end of. She spent the rest of the week teaching the kid. She reckons it\'ll be ten years before the kid beats her. She can\'t wait.',
      init(S) {
        S.kid = new C.Actor(C.civ({ rim: '#e08a3a' }), 0.8).at(720, 600, -1).snap(PONDER);
        S.a = new C.Actor(D, 1.5).at(440, 600, 1).snap(K.think);
        S.pcs = [{ t: 'r', x: -0.75, w: true, h: 40 }, { t: 'k', x: -0.45, w: true, h: 44 }, { t: 'q', x: 0.0, h: 44 }, { t: 'n', x: 0.4, h: 40 }, { t: 'k', x: 0.75, h: 44 }];
        S.mv = 0;
      },
      update(S, t, dt) {
        // they take turns: her move, then a long think on the other side, then the kid's
        const turn = Math.floor(t / 1.6);
        if (turn !== S.mv) {
          S.mv = turn;
          const p = S.pcs[turn % 2 ? 3 : 2];
          p.x = U.clamp(p.x + (turn % 2 ? -0.15 : 0.12) * (turn % 4 < 2 ? 1 : -1), -0.85, 0.85);
          Au().play('clack', 0.5);
        }
        S.a.pose(turn % 2 ? K.think : K.place, 6);
        S.kid.pose(turn % 2 ? KIDUP : PONDER, 6);
        S.a.update(dt); S.kid.update(dt);
      },
      draw(ctx, S, t) {
        hall(ctx, 600, true);
        C.bloom(ctx, 640, 300, 520, '255,200,120', 0.9 + 0.04 * Math.sin(t * 7));
        ctx.fillStyle = INK; ctx.fillRect(637, 0, 6, 250); ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(640, 262, 16, 0, TAU); ctx.fill();
        S.kid.draw(ctx);
        table(ctx, 640, 470, 300, S.pcs);
        C.heart(ctx, 760, 430, 14, t, TK.WALNUT_RGB);
        S.a.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '255,255,255', U.clamp((t - 6.6) / 1.2, 0, 1));
      },
    },
  ];

  D.ending = { id: 'tempo', title: 'Simultaneous Exhibition', def: D, music: 'ending', shots };
})();
