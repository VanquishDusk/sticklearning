/* Stick Legends — NYX champion ending: "Everything He Never Said"
   (he wishes every shadow in the world free of whoever it belonged to. Then he goes north, to someone who's been asleep a hundred winters) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'nyx'; });
  const CRY = SL.Roster.find(function (d) { return d.id === 'cryonyx'; });
  if (!D || !CRY || !SL.NyxKit) return;
  const K = D.K, INK = SL.INK, NK = SL.NyxKit, TAU = Math.PI * 2;
  const HOLD = P(0.05, -0.2, 2.2, 0.4, -0.3, 0.6, 0.3, -0.25, -0.3, -0.15);
  const LOOKDOWN = P(0.35, 0.55, 0.6, 1.3, 0.4, 1.4, 0.2, -0.15, -0.2, -0.1);
  const UNEASY = P(0.2, 0.25, 0.5, 1.6, 0.2, 1.7, 0.15, -0.1, -0.15, -0.1);
  const HAND = P(0.05, 0.1, 0.9, 0.6, 0.35, 1.4, 0.2, -0.15, -0.2, -0.1);
  const TALK = P(0.0, 0.05, 1.5, 1.2, 0.5, 1.6, 1.45, -1.45, 1.35, -1.4);
  const civs = ['#b05a3c', '#5d7f99', '#7c8a4a', '#9a6aa0', '#c79a3a', '#4f8f86'];
  // his sister, small, and only her shadow
  const SIS = C.civ({ rim: '#cfd8e6', width: 4.2 });

  /** an actor's shadow, lying on the floor at gy (k<0) or standing up (k>0) */
  function shadow(ctx, a, gy, k, alpha, rim) {
    if (alpha <= 0.01 || Math.abs(k) < 0.02) return;
    ctx.save();
    ctx.translate(a.x, gy); ctx.scale(1, k); ctx.translate(-a.x, -gy);
    const w = a.def.style.width || 5;
    if (rim) SL.drawSil(ctx, a.J, NK.PALE, w + 3, alpha, false);
    SL.drawSil(ctx, a.J, NK.BLACK, w, alpha, false);
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  /** a stand-alone shadow-person: black, with Nyx's pale line round it */
  function shade(ctx, a, alpha) {
    if (alpha <= 0.01) return;
    const w = a.def.style.width || 5;
    SL.drawSil(ctx, a.J, NK.PALE, w + 3, alpha, false);
    SL.drawSil(ctx, a.J, NK.BLACK, w, alpha, false);
    ctx.globalAlpha = 1;
  }
  function stadium(ctx, t) {
    ctx.fillStyle = '#1d1c24'; ctx.fillRect(0, 0, 1280, 720);
    for (let i = 0; i < 5; i++) C.spot(ctx, 200 + i * 220, -20, (i - 2) * 0.14, 700, 130, '235,240,255', 0.18);
    ctx.fillStyle = '#d9d2c2'; ctx.fillRect(0, 600, 1280, 120);
    ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
  }
  function street(ctx, y) {
    ctx.fillStyle = '#1e1b28'; ctx.fillRect(0, 0, 1280, 720);
    Art.stars(ctx, 4, 60, 0, 0, 1280, 0, 300);
    for (let i = 0; i < 9; i++) C.house(ctx, 60 + i * 150, y, 120, 150 + (i * 37) % 70, '#3a3446', '#272233', '255,220,140', 1);
    ctx.fillStyle = '#cfc8ba'; ctx.fillRect(0, y, 1280, 720 - y);
    ctx.fillStyle = INK; ctx.fillRect(0, y - 2, 1280, 4);
    // the streetlamp everyone is standing under
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(640, y); ctx.lineTo(640, y - 330); ctx.lineTo(680, y - 340); ctx.stroke();
    C.bloom(ctx, 684, y - 330, 120, '255,230,170', 0.7);
  }
  function crystal(ctx, x, y, t) {
    const w = 130, h = 290;
    ctx.save();
    ctx.globalAlpha = 0.5; ctx.fillStyle = '#bfe0f7';
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2 - 10, y - h * 0.75); ctx.lineTo(x - 8, y - h); ctx.lineTo(x + w / 2 + 8, y - h * 0.82); ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }
  function cave(ctx) {
    Art.sky(ctx, [[0, '#04101f'], [0.6, '#0b2744'], [1, '#13406a']]);
    const r = U.rng(9);
    ctx.fillStyle = '#0e2a48';
    ctx.beginPath(); ctx.moveTo(0, 0);
    for (let x = 0; x <= 1300; x += 40) ctx.lineTo(x, 60 + r() * 120);
    ctx.lineTo(1300, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0c2238'; ctx.fillRect(0, 600, 1280, 120);
    ctx.fillStyle = 'rgba(170,230,255,0.5)'; ctx.fillRect(0, 598, 1280, 4);
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'NYX won the tournament. Under the stadium lights, everyone cast a shadow on the sand: the crowd, the referees, even the Heart of Legends. He didn\'t cast one at all.',
      init(S) {
        S.a = new C.Actor(D, 1.6).at(640, 600, 1).snap(K.idle);
        S.crowd = civs.map((c, i) => new C.Actor(C.civ({ rim: c }), 0.85).at(110 + i * 200 + (i > 2 ? 160 : 0), 600, i < 3 ? 1 : -1).snap(PO.stand));
      },
      update(S, t, dt) {
        if (t > 0.2 && !S.c) { S.c = true; Au().play('applause', 0.4); }
        S.a.pose(t < 2.0 ? K.sheath : HOLD, 6);
        S.crowd.forEach((c, i) => { c.p.set(t < 2.6 + i * 0.25 ? (Math.floor(t * 6 + i) % 2 ? PO.stand : HOLD) : LOOKDOWN, 8); c.update(dt); });
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        stadium(ctx, t);
        S.crowd.forEach((c) => shadow(ctx, c, 600, -0.32, 0.85));
        S.crowd.forEach((c) => c.draw(ctx));
        S.a.draw(ctx);
        const J = S.a.p.J, up = t > 2.0;
        // the Heart has a shadow; he doesn't
        const hx = up ? J.hF.x : 720, hy = up ? J.hF.y - 26 : 590;
        ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = NK.BLACK; ctx.beginPath(); ctx.ellipse(hx + 10, 606, 22, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
        C.heart(ctx, hx, hy, 20, t, '170,215,250');
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'He wished for every shadow in the world to be free of whoever it belonged to. The Heart of Legends made one small sound, like a sword going back into its sheath.',
      init(S) { S.a = new C.Actor(D, 1.3).at(640, 640, 1).snap(HOLD); },
      update(S, t, dt) {
        S.a.pose(t < 3.3 ? HOLD : K.sheath, 6);
        if (t > 3.3 && !S.k) { S.k = true; Au().play('click', 1.4); FX.iceBurst(S.a.J.hF.x, S.a.J.hF.y - 30, 14, 260, 0.8); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#0b0a10'; ctx.fillRect(0, 0, 1280, 720);
        const k = U.clamp((t - 3.3) / 0.6, 0, 1);
        const J = S.a.p.J;
        C.bloom(ctx, J.hF.x, J.hF.y - 30, 420 * (1 - k) + 40, '200,225,255', 0.7 * (1 - k * 0.7));
        S.a.draw(ctx);
        if (k < 1) C.heart(ctx, J.hF.x, J.hF.y - 30, 24, t, '170,215,250', 1 - k);
        C.fx(ctx);
        C.wash(ctx, '255,255,255', t > 3.3 && t < 3.45 ? 0.5 : 0);
      },
    },
    {
      dur: 8.5,
      cap: 'That night, all over the world, the shadows sat up. They stood, stretched, and walked out of town, and not one of them looked back.',
      init(S) {
        S.civ = civs.slice(0, 5).map((c, i) => new C.Actor(C.civ({ rim: c }), 1.05).at(220 + i * 210, 600, i % 2 ? -1 : 1).snap(PO.stand));
        S.sh = S.civ.map((c, i) => ({ a: new C.Actor(c.def, 1.05).at(c.x, 600, c.f).snap(PO.stand), t0: 1.2 + i * 0.6, k: -0.32 }));
      },
      update(S, t, dt) {
        S.sh.forEach((s, i) => {
          const c = S.civ[i], u = t - s.t0;
          if (u < 0) { s.k = -0.32; s.a.x = c.x; s.a.p.set(PO.stand, 10); }
          else if (u < 0.8) { s.k = U.lerp(-0.32, 1, U.ease.inOut(u / 0.8)); s.a.p.set(PO.stand, 10); }
          else if (u < 1.4) { s.k = 1; s.a.p.set(K.back, 6); }
          else { s.k = 1; s.a.f = i < 2 ? -1 : 1; s.a.walk(dt, 120); }
          if (u > 0 && u < 0.05 && !s.snd) { s.snd = true; Au().play('whoosh', 0.4); }
          c.p.set(u > 0.3 ? (u > 1.4 ? UNEASY : LOOKDOWN) : PO.stand, 8);
          c.update(dt); s.a.update(dt);
        });
      },
      draw(ctx, S, t) {
        street(ctx, 600);
        S.sh.forEach((s) => { if (s.k < 0) shadow(ctx, s.a, 600, s.k, 0.9); });
        S.civ.forEach((c) => c.draw(ctx));
        S.sh.forEach((s) => { if (s.k >= 0) shadow(ctx, s.a, 600, s.k, 1, s.k > 0.6); });
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'Far in the North, Cryonyx was kneeling where he always knelt. He didn\'t turn round. And from inside the ice, something small climbed out of the crystal, and took his shadow by the hand.',
      init(S) {
        S.c = new C.Actor(CRY, 1.3).at(560, 600, 1).snap(PO.kneel);
        S.n = new C.Actor(D, 1.3).at(140, 600, 1).snap(K.idle);
        S.g = new C.Actor(SIS, 0.8).at(780, 600, -1).snap(PO.sit);
        S.na = 0; S.ga = 0;
      },
      update(S, t, dt) {
        S.c.breathe(PO.kneel, t, 0.6); S.c.update(dt);
        S.na = U.clamp(t / 1.2, 0, 1);
        if (t > 1.0 && S.n.x < 380) S.n.walk(dt, 90); else S.n.pose(t < 6.5 ? K.idle : HAND, 5);
        // her shadow sits up inside the ice, then steps out of it, and goes to him
        S.ga = U.clamp((t - 3.0) / 1.0, 0, 1);
        if (t > 3.0 && t < 4.4) S.g.pose(PO.stand, 3);
        if (t > 4.4 && S.g.x > 440) S.g.walk(dt, 110);
        else if (t > 4.4) S.g.pose(HAND, 5);
        if (t > 3.0 && !S.s) { S.s = true; Au().play('tinkle', 0.6); }
        S.n.update(dt); S.g.update(dt);
      },
      draw(ctx, S, t) {
        cave(ctx);
        ctx.save();
        C.cam(ctx, 560, 420, 1.05 + t * 0.01);
        C.bloom(ctx, 780, 440, 280, '120,200,255', 0.4 + 0.08 * Math.sin(t * 2));
        // she's still in there, asleep
        ctx.save(); ctx.globalAlpha = 0.9; S.g.p.draw(ctx, { sil: '#18243a', alpha: S.g.x > 700 ? 0.5 : 0.35 }); ctx.restore();
        crystal(ctx, 780, 600, t);
        shade(ctx, S.g, S.ga);
        S.c.draw(ctx);
        S.n.draw(ctx, { alpha: S.na });
        C.fx(ctx);
        ctx.restore();
      },
    },
    {
      dur: 10,
      cap: 'Nobody in the world has a shadow any more, and at noon everything looks flat and strange. Up on the glacier, two shadows sit and talk, and talk, about everything he never said.',
      init(S) {
        S.n = new C.Actor(D, 0.9).at(600, 520, 1).snap(TALK);
        S.g = new C.Actor(SIS, 0.6).at(680, 520, -1).snap(PO.sit);
      },
      update(S, t, dt) {
        SL.copyPose(S.n.tmp, TALK); S.n.tmp[2] += Math.sin(t * 3) * 0.5; S.n.tmp[1] += Math.sin(t * 1.3) * 0.08; S.n.p.set(S.n.tmp, 6);
        SL.copyPose(S.g.tmp, PO.sit); S.g.tmp[1] += Math.sin(t * 1.9 + 1) * 0.15; S.g.p.set(S.g.tmp, 6);
        S.n.update(dt); S.g.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#0d1628'], [0.55, '#33486a'], [1, '#d4a9a0']]);
        Art.stars(ctx, 12, 90, t, 0, 1280, 0, 300);
        // the glacier, and the long blue drop below it
        ctx.fillStyle = '#dbe9f4';
        ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 560); ctx.lineTo(260, 540); ctx.lineTo(520, 524); ctx.lineTo(820, 524); ctx.lineTo(980, 600); ctx.lineTo(1280, 640); ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        shade(ctx, S.n, 1); shade(ctx, S.g, 1);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'nyx', title: 'Everything He Never Said', def: D, music: 'ending', shots };
})();
