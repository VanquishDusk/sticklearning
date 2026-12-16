/* Stick Legends — DIGBY champion ending: "The Gravekeeper"
   (he asks for the same prize Marrow did, and does the opposite with it) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'digby'; });
  const MA = SL.Roster.find(function (d) { return d.id === 'marrow'; });
  if (!D || !MA || !SL.DigbyKit) return;
  const K = D.K, MK = MA.K, INK = SL.INK, DK = SL.DigbyKit;
  const NAMES = SL.Roster.filter((d) => d.id !== 'digby' && d.id !== 'marrow').map((d) => d.name);

  function night(ctx, t, ground) {
    Art.sky(ctx, [[0, '#121626'], [1, '#2d3350']]);
    Art.stars(ctx, 7, 70, t, 0, 1280, 0, 400);
    ctx.fillStyle = '#e9e4d0'; ctx.beginPath(); ctx.arc(1080, 120, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ground || '#3a3428'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
  }
  /** a lantern's pool of light, centred on the lantern */
  function pool(ctx, A, r) {
    const J = A.p.J, x = J.hB.x, y = J.hB.y + 12 * J.s;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,190,100,0.35)'); g.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function rows(ctx, n, y, w, k, off) {
    for (let i = 0; i < n; i++) {
      const x = 70 + i * (1180 / (n - 1)) + (off || 0);
      DK.stone(ctx, x, y, w, ['', NAMES[(i * 7 + (off ? 3 : 0)) % NAMES.length]], k);
    }
  }

  const shots = [
    {
      dur: 8,
      cap: 'DIGBY won the tournament. When they brought him the Heart of Legends, he didn\'t touch it. He asked for something else instead: every body Marrow had ever raised. Nobody liked how that sounded.',
      init(S) { S.a = new C.Actor(D, 1.6).at(640, 590, 1).snap(K.lean); },
      update(S, t, dt) {
        if (t > 0.4 && !S.c) { S.c = true; Au().play('applause', 0.35); }
        S.a.p.fx.shovelA = 2.25;
        S.a.breathe(t < 4 ? K.lean : K.cap, t, 0.4); S.a.update(dt);
        if (t > 4 && !S.q) { S.q = true; Au().play('bell', 0.6); }
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#22262f'], [1, '#424752']]);
        Art.crowd(ctx, 13, -20, 1300, 480, 4, t, 0.3, ['#30343d', '#3a3e48', '#444954', '#4e5360']);
        ctx.fillStyle = '#545964'; ctx.fillRect(0, 590, 1280, 130); ctx.fillStyle = INK; ctx.fillRect(0, 588, 1280, 4);
        C.heart(ctx, 900, 470, 18, t, '120,94,66', 1);
        pool(ctx, S.a, 220);
        S.a.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', t > 7 ? (t - 7) : 0);
      },
    },
    {
      dur: 9,
      cap: 'He gave every one of them a proper grave. A name on a stone, a flower, a few words. It took him all winter, and he never once asked anybody for help.',
      init(S) { S.a = new C.Actor(D, 1.2).at(760, 600, -1).snap(K.dig0); S.snow = []; for (let i = 0; i < 90; i++) S.snow.push({ x: Math.random() * 1280, y: Math.random() * 720, v: 30 + Math.random() * 40 }); },
      update(S, t, dt) {
        S.a.p.fx.shovelA = 0;
        S.a.pose(Math.floor(t / 0.4) % 2 ? K.dig0 : K.fling, 14); S.a.update(dt);
        if (Math.floor(t / 0.8) !== S.k) { S.k = Math.floor(t / 0.8); Au().play('spade', 0.6); DK.dirt(700, 600, 6, 120, 260); }
        for (const f of S.snow) { f.y += f.v * dt; f.x += Math.sin(t + f.v) * 10 * dt; if (f.y > 720) { f.y = -10; f.x = Math.random() * 1280; } }
      },
      draw(ctx, S, t) {
        night(ctx, t, '#4a4a52');
        rows(ctx, 8, 560, 40, 0.5, 0);
        rows(ctx, 7, 600, 54, 0.85, 80);
        ctx.save(); ctx.translate(0, 600); DK.mound(ctx, 660, 50, 24, t); ctx.restore();
        pool(ctx, S.a, 240);
        S.a.draw(ctx);
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (const f of S.snow) ctx.fillRect(f.x, f.y, 3, 3);
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'In the spring MARROW came to the gate, for his army. Digby leaned on his shovel. "They\'re sleeping," he said. "Let them be." The ground under Marrow\'s feet wouldn\'t give an inch.',
      init(S) {
        S.a = new C.Actor(D, 1.4).at(520, 600, 1).snap(K.lean);
        S.m = new C.Actor(MA, 1.4).at(960, 600, -1).snap(MK.idle);
      },
      update(S, t, dt) {
        S.a.p.fx.shovelA = 2.25;
        S.a.breathe(K.lean, t, 0.4); S.a.update(dt);
        S.m.breathe(t > 5 && t < 6.5 ? (MK.raise || MK.idle) : MK.idle, t, 0.4); S.m.update(dt);
        if (t > 5 && !S.r) { S.r = true; Au().play('crumble', 0.4); }
      },
      draw(ctx, S, t) {
        night(ctx, t, '#3e3a30');
        rows(ctx, 6, 590, 46, 0.6, -40);
        // the iron gate between them
        ctx.strokeStyle = INK; ctx.lineWidth = 6;
        for (let i = 0; i < 7; i++) { const x = 680 + i * 22; ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x, 380); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 6, 384); ctx.lineTo(x, 368); ctx.lineTo(x + 6, 384); ctx.fill(); }
        ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(670, 420); ctx.lineTo(822, 420); ctx.moveTo(670, 560); ctx.lineTo(822, 560); ctx.stroke();
        pool(ctx, S.a, 230);
        S.a.draw(ctx); S.m.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 11,
      cap: 'Marrow is still out there somewhere. But the cemetery at the edge of the world is full now, and every night an old man walks it with his lantern, saying their names.',
      init(S) { S.a = new C.Actor(D, 1.1).at(-40, 620, 1).snap(K.idle); },
      update(S, t, dt) {
        S.a.p.fx.shovelA = 2.25;
        if (S.a.x < 1320) S.a.walk(dt, 90); S.a.update(dt);
        if (Math.random() < dt * 3) DK.embers(S.a.p.J.hB.x, S.a.p.J.hB.y + 10, 1, 30);
      },
      draw(ctx, S, t) {
        night(ctx, t, '#35322b');
        rows(ctx, 12, 520, 30, 0.35, 0);
        rows(ctx, 10, 570, 40, 0.55, 50);
        rows(ctx, 8, 620, 52, 0.8, 20);
        pool(ctx, S.a, 200);
        S.a.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 9.4) / 1.4, 0, 1));
      },
    },
  ];

  D.ending = { id: 'digby', title: 'The Gravekeeper', def: D, music: 'ending', shots };
})();
