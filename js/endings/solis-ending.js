/* Stick Legends — Solis champion ending: "The High Noon" (the Dawn Gong on the highest peak in the east) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'solis'; });
  if (!D) return;
  const K = D.K, SK = SL.SolisKit, INK = SL.INK, TAU = Math.PI * 2, P = SL.P;
  const GOLD = SK.GOLD;
  const HOLD_UP = P(0.0, -0.3, 2.95, 0.1, 2.8, 0.15, 0.2, -0.1, -0.2, -0.1);
  const SIT = P(0.05, 0.05, 1.0, 1.6, 0.8, 1.8, 1.45, -1.35, 1.35, -1.15);
  const STRIKE_A = P(-0.25, -0.1, 2.6, 0.5, 0.4, 1.4, 0.5, -0.5, -0.5, -0.3);
  const STRIKE_B = P(0.45, 0.05, 1.5, 0.1, 0.2, 1.4, 0.8, -0.7, -0.55, -0.3);
  const CHEER = P(-0.05, -0.25, 2.7, 0.4, 2.6, 0.5, 0.2, -0.1, -0.2, -0.1);
  const KID_REACH = P(-0.1, -0.3, 2.6, 0.3, 2.3, 0.4, 0.2, -0.1, -0.2, -0.1);
  const LAUGH = P(-0.3, -0.45, 1.2, 1.6, 0.9, 1.7, 0.25, -0.1, -0.25, -0.1);
  const KID_COLS = ['#c96a5a', '#5a8ac9', '#d9a640', '#7a5ab0', '#4f9a6a', '#c95a9a'];

  function sky(ctx, top, bot, horizon) {
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, horizon + 4);
  }
  function stars(ctx, t, a, n) {
    ctx.fillStyle = '#fff6d8';
    for (let i = 0; i < (n || 60); i++) {
      const x = (i * 211) % 1280, y = (i * 97) % 380, tw = 0.5 + 0.5 * Math.sin(t * 3 + i);
      ctx.globalAlpha = a * (0.3 + 0.7 * tw);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  /** a ridge of mountains: flat, inked */
  function ridge(ctx, y, h, seed, fill) {
    ctx.fillStyle = fill; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-10, 730);
    for (let x = -10; x <= 1300; x += 80) ctx.lineTo(x, y - Math.abs(Math.sin(x * 0.006 + seed)) * h - Math.sin(x * 0.017 + seed * 2) * h * 0.2);
    ctx.lineTo(1300, 730); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  /** the peak with its stair, the gong house on top */
  function peak(ctx, cx, topY, w, rock) {
    ctx.fillStyle = rock || '#9b8f80'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(cx - w, 730); ctx.lineTo(cx - 60, topY + 30); ctx.lineTo(cx - 40, topY); ctx.lineTo(cx + 40, topY); ctx.lineTo(cx + 70, topY + 40); ctx.lineTo(cx + w, 730); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  /** the zig-zag stair up the face of the peak */
  function stair(ctx, pts) {
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    ctx.strokeStyle = '#e9dcc0'; ctx.lineWidth = 4;
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
  }
  /** the stair as a polyline, and a point u (0..1) along it */
  function along(pts, u) {
    let L = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
    let d = U.clamp(u, 0, 1) * L;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i]) { const k = d / seg[i]; return { x: U.lerp(pts[i][0], pts[i + 1][0], k), y: U.lerp(pts[i][1], pts[i + 1][1], k), dir: U.sign(pts[i + 1][0] - pts[i][0]) || 1 }; }
      d -= seg[i];
    }
    const e = pts[pts.length - 1];
    return { x: e[0], y: e[1], dir: 1 };
  }
  /** the gong on its wooden frame */
  function gong(ctx, x, y, s, shake) {
    const j = shake ? Math.sin(shake * 60) * shake * 4 : 0;
    ctx.strokeStyle = INK; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 70 * s, y + 80 * s); ctx.lineTo(x - 70 * s, y - 90 * s); ctx.lineTo(x + 70 * s, y - 90 * s); ctx.lineTo(x + 70 * s, y + 80 * s); ctx.stroke();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.moveTo(x - 70 * s, y + 80 * s); ctx.lineTo(x - 70 * s, y - 90 * s); ctx.lineTo(x + 70 * s, y - 90 * s); ctx.lineTo(x + 70 * s, y + 80 * s); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(x - 20 * s, y - 90 * s); ctx.lineTo(x + j - 14 * s, y - 52 * s); ctx.moveTo(x + 20 * s, y - 90 * s); ctx.lineTo(x + j + 14 * s, y - 52 * s); ctx.stroke();
    ctx.fillStyle = '#d9a23a'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.arc(x + j, y, 50 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#a8741c'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.arc(x + j, y, 34 * s, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#f2c662'; ctx.beginPath(); ctx.arc(x + j, y, 14 * s, 0, TAU); ctx.fill();
  }
  /** a sunflower that turns (look: -1..1) */
  function sunflower(ctx, x, y, s, look, t) {
    ctx.strokeStyle = INK; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + look * 6 * s, y - 30 * s, x + look * 10 * s, y - 52 * s); ctx.stroke();
    ctx.strokeStyle = '#4f8a2e'; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + look * 6 * s, y - 30 * s, x + look * 10 * s, y - 52 * s); ctx.stroke();
    const hx = x + look * 12 * s, hy = y - 56 * s, squash = 0.55 + 0.45 * (1 - Math.abs(look));
    ctx.save(); ctx.translate(hx, hy); ctx.scale(squash, 1);
    ctx.fillStyle = '#ffc93a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + Math.sin(t + x) * 0.05; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 10 * s, Math.sin(a) * 10 * s, 6 * s, 3 * s, a, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#6b4520'; ctx.beginPath(); ctx.arc(0, 0, 7 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** the little gong house roof */
  function roof(ctx, x, y, w) {
    ctx.fillStyle = '#b8473a'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 30, y + 10); ctx.quadraticCurveTo(x - w / 4, y - 6, x, y - 46); ctx.quadraticCurveTo(x + w / 4, y - 6, x + w / 2 + 30, y + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  const STAIR = [[300, 690], [560, 610], [380, 520], [620, 430], [470, 350], [660, 270], [600, 205]];

  const shots = [
    {
      dur: 6.5,
      cap: 'SOLIS won the tournament. He thanked the crowd, the judges, every one of the other fighters, and then, at some length, the sun.',
      init(S) {
        S.s = new C.Actor(D, 1.35).at(640, 488, 1).snap(K.stance);
        S.civ = [];
        const civ = C.civ({ rim: '#8a8f99' });
        for (let i = 0; i < 2; i++) S.civ.push(new C.Actor(civ, 1.05).at(i ? 880 : 400, 560, i ? -1 : 1).snap(PO_IDLE()));
      },
      update(S, t, dt) {
        S.s.pose(t < 1.2 ? K.stance : t < 3.6 ? HOLD_UP : K.bow, t < 1.2 ? 10 : 6);
        if (t > 1.2 && !S.c1) { S.c1 = true; Au().play('cheer', 0.8); Au().play('chime', 0.6); }
        if (t > 3.6 && !S.c2) { S.c2 = true; Au().play('bell', 0.6); }
        for (const a of S.civ) { a.pose(t > 1.2 ? CHEER : PO_IDLE(), 6); a.update(dt); }
        if (t > 1.2 && Math.random() < dt * 30) FX.add({ type: 'petal', x: U.rand(0, 1280), y: -10, vx: U.rand(-30, 30), vy: U.rand(80, 150), life: 5, size: 6, rot: Math.random() * 6, vr: U.rand(-6, 6), color: ['255,90,90', '255,210,80', '120,200,255', GOLD][Math.floor(Math.random() * 4)], add: false, layer: 1 });
        S.s.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#7fc2ef', '#e9f5fb', 560);
        // the sun, enjoying the attention
        const glow = t > 3.6 ? 1 + 0.15 * Math.sin(t * 6) : 1;
        C.bloom(ctx, 1080, 120, 260 * glow, '255,230,140', 1);
        SK.drawSun(ctx, 1080, 120, 46 * glow, t * 0.3, 1, 14);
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
        S.s.draw(ctx);
        const J = S.s.J;
        if (t > 1.2 && t < 3.6) C.heart(ctx, (J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) - 22, 20, t, GOLD, 1);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'Home was a long way east, and a long way up: nine hundred and ninety-nine steps to the Dawn Gong, on the highest peak there is.',
      init(S) { S.s = new C.Actor(D, 0.42).at(300, 690, 1).snap(K.idle); },
      update(S, t, dt) {
        const p = along(STAIR, t / 6.6);
        S.s.x = p.x; S.s.y = p.y; S.s.f = p.dir;
        SL.walkPose(S.s.tmp, t * 7); S.s.p.set(S.s.tmp, 999);
        S.s.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#2c2a52', '#f0a86a', 720);
        stars(ctx, t, 0.6, 40);
        ridge(ctx, 560, 120, 1.3, '#6f6a86');
        peak(ctx, 620, 190, 520);
        stair(ctx, STAIR);
        roof(ctx, 620, 160, 120);
        ctx.fillStyle = '#8a5a33'; ctx.fillRect(570, 165, 8, 30); ctx.fillRect(662, 165, 8, 30);
        S.s.draw(ctx);
        // the prize, strapped to his back, glinting
        const J = S.s.J;
        C.heart(ctx, J.neck.x - S.s.f * 6, J.neck.y + 4, 6, t, GOLD, 1);
        ctx.fillStyle = INK; ctx.font = 'italic 22px "Bangers", Impact, sans-serif'; ctx.textAlign = 'left';
        ctx.fillText((1 + Math.floor(U.clamp(t / 6.6, 0, 1) * 998)) + ' / 999', 40, 60);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'He hung the prize beside the gong, where the first light would find it. Then he sat down to wait for the morning, like every night of his life.',
      init(S) { S.s = new C.Actor(D, 1.2).at(560, 600, -1).snap(SIT); },
      update(S, t, dt) {
        S.s.breathe(SIT, t, 1);
        S.s.update(dt);
        if (t > 5 && !S.c) { S.c = true; Au().play('chime', 0.4); }
      },
      draw(ctx, S, t) {
        const dawn = U.clamp((t - 3) / 4, 0, 1);
        sky(ctx, U.mix('#151230', '#3a3a7a', dawn), U.mix('#2a2450', '#f3a35e', dawn), 600);
        stars(ctx, t, 1 - dawn, 70);
        // the first sliver of light on the horizon
        if (dawn > 0) { C.bloom(ctx, 640, 600, 700 * dawn, '255,190,100', dawn); }
        ridge(ctx, 610, 60, 2.1, '#4a4466');
        ctx.fillStyle = '#7d7266'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        gong(ctx, 860, 450, 1.1, 0);
        // the prize, hung on the frame
        C.heart(ctx, 960, 400, 14, t, GOLD, 1);
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(960, 352); ctx.lineTo(960, 376); ctx.stroke();
        S.s.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'At dawn he rang the gong, and the sun came up. It came up so bright that the whole valley woke at once, and every sunflower for a hundred miles turned round to look at him instead.',
      init(S) { S.s = new C.Actor(D, 1.05).at(560, 380, 1).snap(STRIKE_A); S.shake = 0; S.flowers = []; for (let i = 0; i < 12; i++) S.flowers.push({ x: 800 + i * 40 + (i % 3) * 8, y: 610 - (i % 2) * 26 - Math.floor(i / 4) * 8, s: 1.2 + (i % 4) * 0.1, look: 0.9 }); },
      update(S, t, dt) {
        if (t < 0.9) S.s.pose(STRIKE_A, 8);
        else S.s.pose(STRIKE_B, 30);
        if (t > 0.9 && !S.rung) { S.rung = true; S.shake = 1; Au().play('bell', 1.2); Au().play('boom', 0.5); FX.ring(700, 330, { r0: 20, r1: 600, life: 1.2, color: GOLD, w: 6, add: false }); }
        S.shake = Math.max(0, S.shake - dt * 0.6);
        // the sun answers
        S.sun = U.clamp((t - 1.3) / 2.6, 0, 1);
        if (t > 3.2) for (const fl of S.flowers) fl.look = U.damp(fl.look, -0.9, 2 + (fl.x % 5), dt);
        if (t > 3.4 && !S.c) { S.c = true; Au().play('cheer', 0.5); }
        S.s.update(dt);
      },
      draw(ctx, S, t) {
        const k = S.sun || 0;
        sky(ctx, '#f2a35e', '#ffe9b0', 720);
        const sy = U.lerp(560, 200, U.ease.out(k));
        C.bloom(ctx, 1040, sy, 700 * (0.4 + k), '255,220,120', 1);
        SK.drawSun(ctx, 1040, sy, 90 + 20 * k, t * 0.3, 1, 16);
        // the valley terraces below
        for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#9cc46a', '#86b257', '#73a04a', '#628e3e'][i]; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, 520 + i * 50); ctx.quadraticCurveTo(640, 490 + i * 50 + (i % 2) * 20, 1290, 520 + i * 50); ctx.lineTo(1290, 730); ctx.lineTo(-10, 730); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        // the peak, in the foreground left
        ctx.fillStyle = '#8f8376'; ctx.beginPath(); ctx.moveTo(-10, 730); ctx.lineTo(-10, 400); ctx.lineTo(760, 400); ctx.lineTo(820, 470); ctx.lineTo(780, 730); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.fillRect(-10, 398, 772, 4);
        gong(ctx, 700, 320, 0.9, S.shake);
        for (const fl of S.flowers) if (fl.x > 760) sunflower(ctx, fl.x, fl.y, fl.s, fl.look, t);
        S.s.draw(ctx);
        // the mallet
        const J = S.s.J;
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(J.hF.x, J.hF.y); ctx.lineTo(J.hF.x + (J.hF.x - J.eF.x) * 1.6, J.hF.y + (J.hF.y - J.eF.y) * 1.6); ctx.stroke();
        ctx.fillStyle = '#c94a3a'; ctx.beginPath(); ctx.arc(J.hF.x + (J.hF.x - J.eF.x) * 1.7, J.hF.y + (J.hF.y - J.eF.y) * 1.7, 9, 0, TAU); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
        C.fx(ctx);
      },
    },
    {
      dur: 8.5,
      cap: 'He still rings it every morning. These days there\'s a queue of children on the steps, every one of them hoping today is their turn to wake the sun.',
      init(S) {
        S.s = new C.Actor(D, 0.95).at(470, 560, 1).snap(K.stance);
        S.kids = KID_COLS.map((c, i) => ({ a: new C.Actor(C.civ({ rim: c }), 0.5).at(150 - i * 0, 0, 1).snap(PO_IDLE()), i }));
        S.kids.forEach((k, i) => { k.a.x = 360 - i * 52; k.a.y = 560 + i * 26; });
        S.kid = new C.Actor(C.civ({ rim: '#e08a3a' }), 0.55).at(620, 560, 1).snap(KID_REACH);
      },
      update(S, t, dt) {
        // the smallest one swings with everything they've got
        if (t < 1.6) S.kid.pose(KID_REACH, 6);
        else if (t < 2.0) S.kid.pose(STRIKE_B, 30);
        if (t > 1.7 && !S.rung) { S.rung = true; Au().play('bell', 0.5); S.shake = 0.6; }
        S.shake = Math.max(0, (S.shake || 0) - dt * 0.5);
        S.sun = U.clamp((t - 2.2) / 1.4, 0, 1);
        if (t > 3.6 && !S.ch) { S.ch = true; Au().play('cheer', 0.6); }
        S.s.pose(t < 3.6 ? K.stance : LAUGH, 6);
        for (const k of S.kids) { k.a.pose(t > 3.6 ? CHEER : PO_IDLE(), 5); k.a.update(dt); }
        if (t > 3.6) S.kid.pose(CHEER, 5);
        S.s.update(dt); S.kid.update(dt);
      },
      draw(ctx, S, t) {
        const k = S.sun || 0;
        sky(ctx, '#ffd59a', '#fff1d6', 720);
        // a very small sun, peeking up, as if it had been asked nicely
        const sy = U.lerp(640, 500, U.ease.outBack(k));
        SK.drawSun(ctx, 1080, sy, 40, t * 0.5, 1, 12);
        ctx.fillStyle = '#8f8376'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-10, 730); ctx.lineTo(-10, 560); ctx.lineTo(820, 560); ctx.lineTo(900, 730); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e9dcc0';
        for (let i = 0; i < 6; i++) ctx.fillRect(110 + i * 52 - 30, 560 + i * 26, 60, 6);
        ctx.fillStyle = '#7d7266'; ctx.fillRect(820, 600, 460, 130);
        gong(ctx, 720, 470, 0.8, S.shake || 0);
        for (const kk of S.kids) kk.a.draw(ctx);
        S.s.draw(ctx);
        S.kid.draw(ctx);
        const J = S.kid.J;
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(J.hF.x, J.hF.y); ctx.lineTo(J.hF.x + (J.hF.x - J.eF.x) * 1.6, J.hF.y + (J.hF.y - J.eF.y) * 1.6); ctx.stroke();
        ctx.fillStyle = '#c94a3a'; ctx.beginPath(); ctx.arc(J.hF.x + (J.hF.x - J.eF.x) * 1.7, J.hF.y + (J.hF.y - J.eF.y) * 1.7, 6, 0, TAU); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
        C.fx(ctx);
      },
    },
  ];
  function PO_IDLE() { return SL.POSES.stand; }

  D.ending = { id: 'solis', title: 'The High Noon', def: D, music: 'ending', shots };
})();
