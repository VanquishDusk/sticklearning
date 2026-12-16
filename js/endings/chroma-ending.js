/* Stick Legends — CHROMA champion ending: "Every Colour at Once"
   (the kid who took every colour out of his town gives them back) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'chroma'; });
  if (!D || !SL.ChromaKit) return;
  const K = D.K, INK = SL.INK, CK = SL.ChromaKit;
  const HOLD = P(-0.1, -0.3, 2.7, 0.3, 2.5, 0.4, 0.25, -0.15, -0.25, -0.15);
  const LOOK = P(-0.15, -0.35, 0.1, 0.2, -0.2, 0.2, 0.15, -0.1, -0.12, -0.05);
  const SLUMP = P(0.25, 0.3, 0.2, 0.3, -0.1, 0.4, 0.2, -0.1, -0.15, -0.05);

  /** a rainbow trail behind an actor: snapshots of the body, one colour each */
  function trail(S, dt) {
    S.tr = S.tr || []; S.tk = (S.tk || 0) - dt;
    if (S.tk <= 0) { S.tk = 0.03; S.ti = ((S.ti || 0) + 1) % 7; S.tr.push({ J: SL.snapJ(S.a.p.J), t: 0, c: CK.RAIN_HEX[S.ti] }); }
    for (const g of S.tr) g.t += dt;
    S.tr = S.tr.filter((g) => g.t < 0.35);
  }
  function drawTrail(ctx, S) { for (const g of S.tr || []) SL.drawSil(ctx, g.J, g.c, 6, 0.6 * (1 - g.t / 0.35), false); ctx.globalAlpha = 1; }
  /** the town: houses either grey, or (col: 0..1, left to right) back in colour */
  const WALLS = ['#e9a0a0', '#f0c08a', '#efe08a', '#a9dca0', '#9cc6ef', '#aaa8ea', '#cfa4ea'];
  const ROOFS = ['#c84848', '#d97c2a', '#cbb02c', '#4c9c58', '#3a7fc2', '#5054b8', '#8a4cc0'];
  function town(ctx, col, y) {
    for (let i = 0; i < 8; i++) {
      const x = 90 + i * 160, h = 120 + ((i * 37) % 60), on = col > (x / 1280);
      C.house(ctx, x, y, 110, h, on ? WALLS[i % 7] : '#b9b9bd', on ? ROOFS[i % 7] : '#8e8e93', on ? '255,230,160' : '200,200,205', on ? 1 : 0.2);
    }
    ctx.fillStyle = col > 0.5 ? '#9fcf86' : '#a9a9ad'; ctx.fillRect(0, y, 1280, 720 - y);
    ctx.fillStyle = INK; ctx.fillRect(0, y - 2, 1280, 4);
  }

  const shots = [
    {
      dur: 7,
      cap: 'CHROMA won the tournament. He was so pleased he ran three laps of the arena before anyone could give him the trophy, and the whole crowd went home with rainbows on their faces.',
      init(S) { S.a = new C.Actor(D, 1.4).at(-80, 560, 1).snap(K.idle); },
      update(S, t, dt) {
        if (t > 0.4 && !S.c) { S.c = true; Au().play('cheer', 0.7); Au().play('applause', 0.6); }
        if (t < 4.6) { S.a.f = 1; S.a.run(dt, 760); if (S.a.x > 1380) S.a.x = -100; trail(S, dt); }
        else { if (S.a.x > 1300 || S.a.x < -60) S.a.x = 640; S.a.pose(K.victory, 6); trail(S, dt); }
        if (t > 4.8 && !S.q) { S.q = true; Au().play('shimmer', 0.8); CK.prism(S.a.x, 380, 30, 380); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#8fc6f2'], [1, '#eaf4fb']]);
        Art.crowd(ctx, 5, -20, 1300, 470, 4, t, 0.8, ['#9aa0b4', '#a7aec2', '#b4bacc', '#c2c7d6']);
        ctx.fillStyle = '#e6dfd2'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        drawTrail(ctx, S);
        S.a.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'Back home, in a grey little town, nobody had seen a colour in years. The kid who took them all had been gone a long time. They had stopped expecting him back.',
      init(S) {
        S.ppl = [];
        for (let i = 0; i < 5; i++) S.ppl.push(new C.Actor(C.civ({ rim: '#9b9ba0' }), 0.9 + (i % 2) * 0.1).at(180 + i * 230, 600, i % 2 ? -1 : 1).snap(SLUMP));
      },
      update(S, t, dt) { for (const p of S.ppl) { p.breathe(SLUMP, t + p.x, 0.5); p.update(dt); } },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#9c9ca2'], [1, '#c9c9cd']]);
        town(ctx, 0, 600);
        for (const p of S.ppl) p.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'With the Heart of Legends he wished for the one thing he could never manage by himself: to give them back. Every colour went home, one at a time, red to violet.',
      init(S) { S.a = new C.Actor(D, 1.3).at(640, 600, 1).snap(HOLD); S.col = 0; S.rib = []; },
      update(S, t, dt) {
        S.a.pose(t < 2.5 ? HOLD : K.up, 5);
        if (t > 2.6 && t < 6.6) {
          S.col = U.clamp((t - 2.6) / 4, 0, 1);
          if (Math.random() < dt * 20) S.rib.push({ x: 640, y: 380, tx: U.rand(60, 1220), ty: U.rand(380, 520), t: 0, c: CK.RAIN[(Math.random() * 7) | 0] });
        }
        for (const r of S.rib) r.t += dt;
        S.rib = S.rib.filter((r) => r.t < 0.9);
        if (t > 2.6 && !S.s) { S.s = true; Au().play('prismsweep', 1); Au().play('chime', 0.8); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        const c = S.col;
        Art.sky(ctx, c > 0.5 ? [[0, '#7fbdf0'], [1, '#e6f2fb']] : [[0, '#9c9ca2'], [1, '#c9c9cd']]);
        town(ctx, c * 1.05, 600);
        for (const r of S.rib) {
          const u = U.ease.out(Math.min(1, r.t / 0.6)), x = U.lerp(r.x, r.tx, u), y = U.lerp(r.y, r.ty, u) - Math.sin(u * Math.PI) * 120;
          ctx.globalAlpha = 1 - Math.max(0, r.t - 0.6) / 0.3; ctx.fillStyle = 'rgb(' + r.c + ')';
          ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        const J = S.a.p.J, hx = (J.hF.x + J.hB.x) / 2, hy = (J.hF.y + J.hB.y) / 2 - 24;
        C.bloom(ctx, hx, hy, 200, '255,255,255', t < 2.6 ? 0.5 : 0.8);
        S.a.draw(ctx);
        C.heart(ctx, hx, hy, 22, t, '255,140,190', t < 2.6 ? 1 : Math.max(0, 1 - (t - 2.6)));
        C.fx(ctx);
        C.wash(ctx, '255,255,255', t > 2.6 && t < 2.8 ? 0.6 : 0);
      },
    },
    {
      dur: 10,
      cap: 'He isn\'t quite white any more. He\'s a little bit of every colour, the way a kid is supposed to be. He still runs much too fast. These days, when he does, the whole town runs after him.',
      init(S) {
        S.a = new C.Actor(D, 1.1).at(200, 610, 1).snap(K.idle);
        S.kids = [];
        for (let i = 0; i < 4; i++) S.kids.push(new C.Actor(C.civ({ rim: CK.RAIN_HEX[i * 2] }), 0.85).at(20 - i * 150, 610, 1).snap(K.idle));
      },
      update(S, t, dt) {
        S.a.run(dt, 330); trail(S, dt);
        if (S.a.x > 1400) { S.a.x -= 1900; S.tr = []; }
        for (const k of S.kids) { k.run(dt, 320); if (k.x > 1400) k.x -= 1900; k.update(dt); }
        if (t > 1.5 && !S.l) { S.l = true; Au().play('cheer', 0.5); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#7fbdf0'], [1, '#f1f7fb']]);
        ctx.save(); ctx.globalAlpha = 0.55; for (let i = 0; i < 7; i++) { ctx.strokeStyle = CK.RAIN_HEX[i]; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(640, 760, 620 - i * 14, Math.PI, Math.PI * 2); ctx.stroke(); } ctx.restore();
        town(ctx, 2, 610);
        drawTrail(ctx, S);
        for (const k of S.kids) k.draw(ctx);
        S.a.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'chroma', title: 'Every Colour at Once', def: D, music: 'ending', shots };
})();
