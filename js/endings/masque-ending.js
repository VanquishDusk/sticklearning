/* Stick Legends — MASQUE champion ending: "Curtain Call"
   (the stagehand wins, takes the prize back to a theatre that's been dark for years, and tries to do what she always
   does: pull the rope and stay out of the light. The curtain has other ideas) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, A = SL.MasqueArt, MK = SL.MasqueKit, INK = SL.INK, TAU = Math.PI * 2, { sin, cos, PI, min, max, abs } = Math;
  const Au = () => SL.Audio, D = SL.Roster.find((d) => d.id === 'masque'), JU = SL.Roster.find((d) => d.id === 'juko');
  if (!D || !A || !MK) return;
  const K = D.K, OP = A.PO, CL = A.PAL;
  const OFFER = P(0.05, -0.15, 1.7, 0.5, 1.5, 0.5, 0.25, -0.2, -0.25, -0.1), SHYLY = P(0.12, 0.3, 0.5, 1.6, 0.35, 1.9, 0.12, -0.1, -0.12, -0.08), BACK = P(-0.02, 0.2, 0.55, 1.75, -0.2, 0.3, 0.2, -0.15, -0.25, -0.1);
  const UPA = P(-0.1, -0.3, 2.9, 0.2, 2.7, 0.4, 0.2, -0.2, -0.3, -0.1), UPB = P(0.45, 0.2, 1.1, 1.3, 0.9, 1.5, 0.7, -1.1, -0.3, -0.6), HOLD = P(0, -0.12, 1.75, 0.1, -0.5, 1.2, 0.3, -0.25, -0.3, -0.1);
  const CLAP = [P(0.05, -0.1, 1.3, 0.9, 1.1, 1.0, 0.1, -0.05, -0.1, -0.05), P(0.05, -0.1, 1.0, 1.5, 0.9, 1.5, 0.1, -0.05, -0.1, -0.05)];
  const rnd = (i) => { const q = sin(i * 91.7 + 4.1) * 43758.5; return q - Math.floor(q); };

  /** SOLILOQUY in a shot: glides between poses on its own */
  class Other {
    constructor(x, y, s, dir) { this.x = x; this.y = y; this.s = s; this.dir = dir || 1; this.a = 1; this.t = Math.random() * 4; this.mood = undefined; this.p = A.copyPose(OP.float); }
    pose(w, dt, k) { A.mixTo(this.p, w, 1 - Math.exp(-(k || 5) * dt)); this.t += dt; return this; }
    draw(ctx) { return A.other(ctx, this.x, this.y, { dir: this.dir, s: this.s, a: this.a, mood: this.mood, t: this.t, pose: this.p }); }
  }
  /** a curtain hanging from (x, y), w across and h down, bunched up by k */
  function drape(ctx, x, y, w, h, t, n, hem) {
    n = n || 8; ctx.lineJoin = 'round'; for (let i = 0; i < n; i++) { const a = x + (i / n) * w, b = x + ((i + 1) / n) * w, q = sin(t * 1.2 + i * 0.7) * 5; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.quadraticCurveTo(b + q, y + h * 0.5, b + q * 1.5, y + h); ctx.quadraticCurveTo((a + b) / 2 + q * 1.5, y + h + 10, a + q * 1.5, y + h); ctx.quadraticCurveTo(a + q, y + h * 0.5, a, y); ctx.closePath(); ctx.fillStyle = [CL.clothD, CL.cloth, CL.clothL, CL.cloth][i % 4]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
    if (hem !== false) { ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(x, y + h - 6); ctx.lineTo(x + w, y + h - 6); ctx.stroke(); ctx.strokeStyle = CL.gold; ctx.lineWidth = 9; ctx.stroke(); }
  }
  /** the stage from the front: lit 0..1, k how far the house curtain's across */
  function stage(ctx, t, lit, k) {
    ctx.fillStyle = '#071a1f'; ctx.fillRect(0, 0, 1280, 720); ctx.fillStyle = 'rgb(' + [U.lerp(12, 52, lit), U.lerp(40, 96, lit), U.lerp(48, 98, lit)].map(Math.round).join(',') + ')'; ctx.fillRect(150, 60, 980, 480);
    ctx.fillStyle = 'rgb(' + [U.lerp(30, 150, lit), U.lerp(26, 92, lit), U.lerp(28, 48, lit)].map(Math.round).join(',') + ')'; ctx.beginPath(); ctx.moveTo(150, 520); ctx.lineTo(1130, 520); ctx.lineTo(1240, 600); ctx.lineTo(40, 600); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.lineWidth = 1.5; for (let i = 1; i < 12; i++) { ctx.beginPath(); ctx.moveTo(150 + i * 81.6, 520); ctx.lineTo(40 + i * 100, 600); ctx.stroke(); }
    if (lit > 0.05) for (const [x, a] of [[380, 0.24], [900, -0.24]]) { ctx.save(); ctx.globalAlpha = 0.16 * lit; ctx.fillStyle = '#ffe7ae'; ctx.beginPath(); ctx.moveTo(x - 16, 60); ctx.lineTo(x + 16, 60); ctx.lineTo(x + a * 1000 + 150, 590); ctx.lineTo(x + a * 1000 - 150, 590); ctx.closePath(); ctx.fill(); ctx.restore(); }
    void k;
  }
  /** what's in front of it all: the arch, the pelmet, the footlights */
  function arch(ctx, t, lit, k) {
    const w = U.lerp(150, 520, k); drape(ctx, 110, 60, w, 500, t, 7); ctx.save(); ctx.translate(1280, 0); ctx.scale(-1, 1); drape(ctx, 110, 60, w, 500, t, 7); ctx.restore();
    ctx.fillStyle = '#0b2f36'; ctx.strokeStyle = INK; ctx.lineWidth = 4; for (const x of [-10, 1150]) { ctx.fillRect(x, -10, 140, 630); ctx.strokeRect(x, -10, 140, 630); } ctx.fillStyle = CL.goldD; for (const x of [112, 1150]) ctx.fillRect(x, 0, 18, 620);
    ctx.fillStyle = CL.gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(1290, -20); ctx.lineTo(1290, 66); for (let i = 9; i > 0; i--) { const a = i * 144.5 - 10, b = a - 144.5; ctx.quadraticCurveTo((a + b) / 2, 142, b, 66); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = CL.cloth; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(62 + i * 144.5, 74, 8, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#0d2126'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
    for (let i = 0; i < 13; i++) { const x = 100 + i * 90; ctx.fillStyle = lit > (i % 7) / 7 ? '#ffd668' : '#22393e'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, 600, 15, PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  }
  /** the backs of a lot of heads, and hands going up when they clap */
  function house(ctx, t, n, clap, skip) {
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const x = (i + (r ? 0.5 : 0)) * (1340 / n) - 20, y = 668 + r * 46, up = clap ? abs(sin(t * 7 + rnd(i + r * 40) * 6)) * 12 : 0; if (skip && abs(x - skip) < 74 && r === 0) continue; ctx.fillStyle = r ? '#030d10' : '#06181d'; ctx.beginPath(); ctx.arc(x, y - up, 21, 0, TAU); ctx.fill(); ctx.fillRect(x - 25, y + 18 - up, 50, 90); if (clap) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 9; ctx.lineCap = 'round'; const q = 8 + abs(sin(t * 9 + i)) * 9; ctx.beginPath(); ctx.moveTo(x - 22, y + 24 - up); ctx.lineTo(x - q, y - 30 - up); ctx.moveTo(x + 22, y + 24 - up); ctx.lineTo(x + q, y - 30 - up); ctx.stroke(); } }
  }

  const shots = [
    {
      dur: 7.5,
      cap: 'MASQUE won the tournament. Everybody stood up and cheered. She looked over her shoulder to see who it was for.',
      init(S) { S.a = new C.Actor(D, 1.7).at(560, 590, 1).snap(BACK); S.o = new Other(760, 590, 1.55, -1); S.a.p.fx.open = 1; },
      update(S, t, dt) { if (t > 0.3 && !S.c) { S.c = 1; Au().play('applause', 0.8); } if (t > 4.6 && !S.d) { S.d = 1; Au().play('clack', 0.5); }
        S.a.f = t > 2.2 && t < 5.6 ? 1 : -1; S.a.pose(t < 2.2 ? SHYLY : BACK, 7); S.a.update(dt); S.o.dir = t > 3.4 && t < 4.8 ? 1 : -1; S.o.mood = t > 4.8 ? 1 : undefined; S.o.pose(t > 4.8 ? OP.show : OP.float, dt, 6); },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#12343c'], [1, '#2f6a70']]); Art.crowd(ctx, 21, -20, 1300, 480, 4, t, 1, ['#1c454d', '#26555d', '#31656d', '#3d767d']); ctx.fillStyle = '#c9b48a'; ctx.fillRect(0, 590, 1280, 130); ctx.fillStyle = INK; ctx.fillRect(0, 588, 1280, 4);
        C.bloom(ctx, 640, 420, 320, '255,226,160', 0.28); S.o.draw(ctx); S.a.draw(ctx); C.fx(ctx); C.wash(ctx, '0,0,0', t > 6.7 ? (t - 6.7) * 1.25 : 0);
      },
    },
    {
      dur: 8.5,
      cap: 'She took the Heart of Legends back to a theatre that had been dark for eleven years, and put it where the big lamp used to be.',
      init(S) { S.a = new C.Actor(D, 1.35).at(300, 560, 1).snap(OFFER); S.a.p.fx.open = 0; S.a.p.fx.noParasol = 1; S.k = 0; S.dust = C.makeFall(40, { color: '#ffe7ae', speed: 14, sway: 16, alpha: 0.5, size: 1.6 }); },
      update(S, t, dt) { if (S.a.x < 640) { S.a.walk(dt, 120); S.a.p.set(OFFER, 999); const w = new Array(SL.NP).fill(0); SL.walkPose(w, S.a.ph); const q = OFFER.slice(); for (let i = 6; i < 10; i++) q[i] = w[i]; S.a.p.set(q, 999); } else S.a.pose(t < 4.4 ? OFFER : BACK, 7);
        S.a.update(dt); if (t > 3.6) { S.up = min(1, (S.up || 0) + dt / 1.5); } if (S.up >= 1 && !S.c) { S.c = 1; Au().play('click', 1); Au().play('chime', 0.8); } if (S.c) S.k = min(1, S.k + dt / 0.8); },
      draw(ctx, S, t) {
        stage(ctx, t, S.k, 0); if (S.k > 0) { ctx.save(); ctx.globalAlpha = 0.3 * S.k; ctx.fillStyle = '#ffe7ae'; ctx.beginPath(); ctx.moveTo(610, 170); ctx.lineTo(670, 170); ctx.lineTo(880, 590); ctx.lineTo(400, 590); ctx.closePath(); ctx.fill(); ctx.restore(); }
        // chairs under their sheets
        for (const [x, s] of [[250, 1], [980, 1.1], [1060, 0.8]]) { ctx.fillStyle = S.k > 0.5 ? '#dfe6e0' : '#4f6b70'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 46 * s, 566); ctx.quadraticCurveTo(x - 40 * s, 566 - 100 * s, x - 14 * s, 566 - 104 * s); ctx.quadraticCurveTo(x + 6 * s, 566 - 108 * s, x + 10 * s, 566 - 58 * s); ctx.quadraticCurveTo(x + 48 * s, 566 - 56 * s, x + 50 * s, 566); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        // the lamp that isn't there any more
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(640, 60); ctx.lineTo(640, 128); ctx.stroke(); ctx.fillStyle = CL.goldD; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(606, 178); ctx.lineTo(620, 128); ctx.lineTo(660, 128); ctx.lineTo(674, 178); ctx.closePath(); ctx.fill(); ctx.stroke();
        S.a.draw(ctx); const J = S.a.p.J, q = U.ease.inOut(S.up || 0), hx = U.lerp((J.hF.x + J.hB.x) / 2, 640, q), hy = U.lerp(min(J.hF.y, J.hB.y) - 20, 172, q); C.heart(ctx, hx, hy, 17, t, '242,169,59', 1); if (S.k > 0) C.bloom(ctx, 640, 172, 190 * S.k, '255,226,160', 0.5); C.fall(ctx, S.dust, 0, t); arch(ctx, t, S.k, 0); C.wash(ctx, '0,0,0', t < 0.7 ? 1 - t / 0.7 : t > 7.8 ? (t - 7.8) / 0.7 : 0);
      },
    },
    {
      dur: 9,
      cap: 'On opening night she did what she had always done. She took hold of the rope, and stood where nobody would see her.',
      init(S) { S.a = new C.Actor(D, 1.7).at(420, 610, 1).snap(UPA); S.a.p.fx.noParasol = 1; S.o = new Other(860, 610, 1.9, 1); S.y = 0; },
      update(S, t, dt) {
        // she pulls; nothing goes up. She pulls again
        const pull = t < 1.2 ? 0 : t < 2 ? 1 : t < 2.8 ? 0 : t < 3.6 ? 1 : 0; if (pull && !S.p) Au().play('creak', 0.8); S.p = pull; S.a.pose(t > 5 ? BACK : pull ? UPB : UPA, 7); S.a.update(dt); S.y = U.damp(S.y, pull ? 26 : 0, 6, dt); S.o.mood = t > 5.4 ? 1 : undefined; S.o.dir = t > 4.3 ? -1 : 1; if (t > 4.3 && !S.c) { S.c = 1; Au().play('whoosh', 0.5); } S.o.pose(t > 5.2 ? OP.waltz : OP.float, dt, 5); S.o.x = U.damp(S.o.x, t > 5.2 ? 800 : 860, 3, dt); },
      draw(ctx, S, t) {
        // from the wings: the dark on this side, the light on that one
        ctx.fillStyle = '#0a262c'; ctx.fillRect(0, 0, 1280, 720); const g = ctx.createLinearGradient(760, 0, 1280, 0); g.addColorStop(0, 'rgba(255,214,120,0)'); g.addColorStop(1, 'rgba(255,224,150,0.75)'); ctx.fillStyle = g; ctx.fillRect(700, 0, 580, 720); ctx.fillStyle = '#123840'; ctx.strokeStyle = INK; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.fillRect(40 + i * 74, 90, 58, 520); ctx.strokeRect(40 + i * 74, 90, 58, 520); }
        ctx.fillStyle = '#5a3a24'; ctx.fillRect(0, 610, 1280, 110); ctx.fillStyle = INK; ctx.fillRect(0, 608, 1280, 4);
        // the ropes, and the one she's got
        const J = S.a.p.J; for (const x of [330, 366]) { ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 610); ctx.stroke(); ctx.strokeStyle = '#b99663'; ctx.lineWidth = 4.5; ctx.stroke(); }
        const on = t < 4.9, hx = on ? J.hF.x : 470, hy = on ? J.hF.y : 300; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(470, 0); ctx.quadraticCurveTo(472, hy * 0.5, hx, hy); ctx.lineTo(on ? J.hB.x : 470, on ? J.hB.y : 420); ctx.quadraticCurveTo(462, 480, 476, 560); ctx.stroke(); ctx.strokeStyle = CL.gold; ctx.lineWidth = 5; ctx.stroke();
        const H = S.o.draw(ctx); void H; S.a.draw(ctx); C.fx(ctx); C.wash(ctx, '0,0,0', t < 0.6 ? 1 - t / 0.6 : t > 8.4 ? (t - 8.4) / 0.6 : 0);
      },
    },
    {
      dur: 12,
      cap: 'The curtain never did go up. It took her by the hand, and it went on with her.',
      init(S) { S.a = new C.Actor(D, 1.45).at(1180, 566, -1).snap(HOLD); S.a.p.fx.noParasol = 1; S.o = new Other(1330, 566, 1.55, -1); S.o.mood = 1; S.j = JU ? new C.Actor(JU, 1.25).at(330, 742, 1).snap(CLAP[0]) : null; S.pt = 0; },
      update(S, t, dt) {
        const go = S.a.x > 560; if (go && t > 0.6) { S.a.walk(dt, 150); } else S.a.pose(t > 7 && t < 9 ? K.bow : t >= 9 ? K.victory : BACK, 6); S.a.f = t > 6 ? 1 : -1; S.a.update(dt); S.o.x = U.damp(S.o.x, min(1330, S.a.x + 170), 6, dt); S.o.dir = -1; S.o.pose(t > 7 && t < 9 ? OP.bow : t >= 9 ? OP.show : OP.waltz, dt, 5);
        if (S.j) { S.j.pose(t < 5.6 ? P(0, 0, 0.1, 0.2, -0.1, 0.2, 0.05, -0.05, -0.05, -0.05) : CLAP[Math.floor(t * 5) % 2], t < 5.6 ? 6 : 22); S.j.y = U.damp(S.j.y, t > 5.3 ? 700 : 760, 6, dt); S.j.update(dt); }
        if (t > 5.6 && !S.c) { S.c = 1; Au().play('clack', 0.7); } if (t > 6.6 && !S.d) { S.d = 1; Au().play('applause', 1); Au().play('cheer', 0.6); } if (t > 6.8 && t < 11 && Math.random() < dt * 24) C.confetti(200, 1080, 40, 2);
      },
      draw(ctx, S, t) { stage(ctx, t, 1, 0); ctx.save(); ctx.globalAlpha = 0.26; ctx.fillStyle = '#ffe7ae'; ctx.beginPath(); ctx.ellipse(S.a.x + 80, 566, 230, 26, 0, 0, TAU); ctx.fill(); ctx.restore(); S.o.draw(ctx); S.a.draw(ctx); C.fx(ctx); arch(ctx, t, 1, 0); house(ctx, t, 17, t > 6.6, t > 5.2 ? 330 : 0); if (S.j && t > 5.2) S.j.draw(ctx, { sil: '#0f3d46' }); C.wash(ctx, '0,0,0', t < 0.6 ? 1 - t / 0.6 : 0); },
    },
  ];
  D.ending = { id: 'masque', title: 'Curtain Call', def: D, music: 'ending', shots };
  void max; void cos; void FX;
})();
