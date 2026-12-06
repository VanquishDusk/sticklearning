/* Stick Legends — NULL champion ending: "The Save File" (a ninth slot, a progress bar, and someone who remembers) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'null'; });
  if (!D) return;
  const K = D.K, NK = SL.NullKit, INK = SL.INK, TAU = Math.PI * 2, P = SL.P;
  const HANDS = P(0.25, 0.55, 1.2, 1.5, 1.0, 1.6, 0.12, -0.08, -0.12, -0.06);
  const HOP = P(-0.1, -0.3, 2.7, 0.4, 2.5, 0.5, 0.9, -1.2, 0.6, -1.0);
  const SITWAVE = P(-0.05, -0.1, 2.9, -0.5, 0.3, 0.4, 1.45, -1.3, 1.35, -1.1);
  const BX = 380, BY = 40, SLOT9 = BY + 8 * 46 + 66;
  const CAST = ['flaris', 'cryonyx', 'volt', 'grudu', 'echo', 'sikle', 'rucket', 'orbit'];

  function grid(ctx, bg, line, t) {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
    ctx.strokeStyle = line; ctx.lineWidth = 1;
    for (let x = (t * 10) % 40; x < 1280; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 720); ctx.stroke(); }
    for (let y = 0; y < 720; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  }
  /** a slot of the bracket: a box with a name in it, dotted if it isn't really there */
  function slot(ctx, x, y, w, h, name, col, dotted, a, t) {
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.fillStyle = dotted ? 'rgba(255,255,255,0.06)' : '#f2f1f6';
    ctx.fillRect(x, y, w, h);
    ctx.lineWidth = 3; ctx.strokeStyle = dotted ? '#e9e7f2' : INK;
    if (dotted) { ctx.setLineDash([8, 7]); ctx.lineDashOffset = -t * 20; }
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);
    if (!dotted) { ctx.fillStyle = col; ctx.fillRect(x, y, 12, h); ctx.strokeRect(x, y, 12, h); }
    ctx.fillStyle = dotted ? '#e9e7f2' : INK; ctx.font = 'bold 22px "Bangers", Impact, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(name, x + 24, y + h / 2 + 1);
    ctx.globalAlpha = 1;
  }
  /** the bracket: eight slots on the left joined into a tree, and maybe a ninth under them */
  function bracket(ctx, t, nine, nineName, nineA) {
    const x = BX, w = 210, h = 38, gap = 46, y0 = BY;
    ctx.strokeStyle = '#e9e7f2'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const d = SL.Roster.find((r) => r.id === CAST[i]);
      slot(ctx, x, y0 + i * gap, w, h, d ? d.name : '?', d ? d.colors.main : '#888', false, 1, t);
    }
    // the tree
    ctx.strokeStyle = '#e9e7f2'; ctx.lineWidth = 3;
    const tier = (n, xx, yy, step, w2) => {
      const out = [];
      for (let i = 0; i < n; i += 2) {
        const a = yy[i], b = yy[i + 1], m = (a + b) / 2;
        ctx.beginPath(); ctx.moveTo(xx, a); ctx.lineTo(xx + w2, a); ctx.lineTo(xx + w2, b); ctx.lineTo(xx, b); ctx.moveTo(xx + w2, m); ctx.lineTo(xx + w2 + step, m); ctx.stroke();
        out.push(m);
      }
      return out;
    };
    let ys = []; for (let i = 0; i < 8; i++) ys.push(y0 + i * gap + h / 2);
    ys = tier(8, x + w, ys, 40, 40); ys = tier(4, x + w + 80, ys, 40, 40); ys = tier(2, x + w + 160, ys, 40, 40);
    // the crown at the end of it
    C.heart(ctx, x + w + 290, ys[0], 16, t, '233,231,242', 1);
    if (nine) slot(ctx, x, SLOT9, w, h, nineName, NK.CYAN_HEX, nine === 'dotted', nineA, t);
    return { x, y: SLOT9, w, h };
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'NULL won the tournament. The crowd went quiet, all of them trying to remember who he was. When they handed him the trophy, it fell straight through his hands.',
      init(S) { S.n = new C.Actor(D, 1.35).at(640, 590, 1).snap(K.portrait); S.hy = -60; S.hv = 0; S.b = 0; },
      update(S, t, dt) {
        const J = S.n.J;
        if (t < 1.6) S.n.pose(K.reach, 6);
        else if (t < 3.2) S.n.pose(HANDS, 6);
        else S.n.pose(K.hunch, 4);
        // the trophy comes down... and keeps going
        if (t > 0.2) { S.hv += 900 * dt; S.hy += S.hv * dt; }
        if (S.hy > 572) { S.hy = 572; if (S.b < 3) { S.hv = -S.hv * 0.4; S.b++; Au().play('clang', 0.5 - S.b * 0.12); } else S.hv = 0; }
        if (t > 0.9 && t < 1.3 && !S.thru) { S.thru = true; NK.pixels(J.hF.x, J.hF.y, 12, 200); NK.tears(J.hF.x, J.hF.y, 4, 30); Au().play('tick', 1.3); S.n.p.fx.glitch = 1; }
        S.n.p.fx.glitch = Math.max(0, (S.n.p.fx.glitch || 0) - dt * 2);
        S.n.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#2b2a35'; ctx.fillRect(0, 0, 1280, 720);
        ctx.fillStyle = '#3a3846'; ctx.fillRect(0, 590, 1280, 130); ctx.fillStyle = INK; ctx.fillRect(0, 588, 1280, 4);
        C.spot(ctx, 640, -40, 0, 640, 240, '233,231,242', 0.35);
        ctx.fillStyle = 'rgba(233,231,242,0.25)'; ctx.beginPath(); ctx.ellipse(640, 592, 230, 22, 0, 0, TAU); ctx.fill();
        S.n.draw(ctx);
        C.heart(ctx, 640 + 40, S.hy, 18, t, '255,210,58', 1);
        C.fx(ctx);
        // the crowd, not sure what they're looking at
        for (let i = 0; i < 20; i++) {
          const x = 20 + i * 66 + (i % 2) * 14, y = 716 - (i % 3) * 9;
          ctx.fillStyle = '#16151c'; ctx.beginPath(); ctx.arc(x, y - 30, 24, 0, TAU); ctx.fill(); ctx.fillRect(x - 30, y - 12, 60, 40);
          if (i % 4 === 1 && t > 2) { ctx.fillStyle = '#e9e7f2'; ctx.font = 'bold 26px "Bangers", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('?', x, y - 70 + Math.sin(t * 3 + i) * 4); }
        }
      },
    },
    {
      dur: 8,
      cap: 'Every bracket has eight slots. He lived in the ninth: a fighter somebody started making once and never finished, waiting in the gaps between rounds where nobody looks.',
      init(S) { S.n = new C.Actor(D, 0.9).at(BX + 170, SLOT9 - 2 + 52 * 0.9, -1, false).snap(K.sit); },
      update(S, t, dt) {
        SL.copyPose(S.n.tmp, K.sit); S.n.tmp[7] = -1.3 + Math.sin(t * 4) * 0.35; S.n.tmp[9] = -1.1 + Math.sin(t * 4 + 1.5) * 0.35; S.n.p.set(S.n.tmp, 12);
        S.n.p.fx.glitch = Math.random() < dt * 3 ? 1 : Math.max(0, (S.n.p.fx.glitch || 0) - dt * 4);
        S.n.update(dt);
      },
      draw(ctx, S, t) {
        grid(ctx, '#15172b', 'rgba(120,130,200,0.12)', t);
        const fl = Math.floor(t * 9) % 7 === 0 ? 0.35 : 0.9;
        bracket(ctx, t, 'dotted', '???', fl);
        S.n.draw(ctx, { alpha: fl });
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'Each time the game closed, he went with it. Each time it opened, he started again from nothing. So he fought, to get his name written down somewhere it would stay.',
      init(S) { S.n = new C.Actor(D, 1.2).at(640, 560, 1).snap(K.idle); S.att = 4206; S.c = -1; },
      update(S, t, dt) {
        const per = 2.4, u = (t % per) / per, c = Math.floor(t / per);
        if (c !== S.c) { S.c = c; S.att += 1 + c * 3; S.gone = false; }
        if (u < 0.5) { S.n.alpha = 1; S.n.pose(u < 0.25 ? K.idle : K.burstB, 10); }
        else if (u < 0.62) { if (!S.gone) { S.gone = true; NK.pixels(640, 480, 30, 360); Au().play('crunch', 0.6); } S.n.alpha = 0; }
        else { S.n.alpha = Math.floor(t * 20) % 2 ? 0.2 + (u - 0.62) * 2 : 0.05; S.n.pose(K.glitch, 999); }
        S.u = u;
        S.n.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#0b0b0f'; ctx.fillRect(0, 0, 1280, 720);
        ctx.fillStyle = '#1a1a22'; ctx.fillRect(0, 560, 1280, 160);
        S.n.draw(ctx);
        C.fx(ctx);
        ctx.font = 'bold 30px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (S.u >= 0.5 && S.u < 0.62) { ctx.fillStyle = '#ff2e97'; ctx.fillText('GAME CLOSED', 640, 300); }
        if (S.u >= 0.62) { ctx.save(); ctx.translate(640, 300); ctx.scale(1.4, 1.4); NK.progress(ctx, 0, 0, 300, (S.u - 0.62) / 0.38, 'LOADING...', 1); ctx.restore(); }
        ctx.fillStyle = '#e9e7f2'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'right';
        ctx.fillText('ATTEMPT #' + S.att.toLocaleString('en-US'), 1230, 70);
      },
    },
    {
      dur: 8,
      cap: 'Winning wrote it down. The bar crawled. It stuck at ninety-nine percent for one long, horrible second. Then it said SAVED, and for the first time, it was true.',
      init(S) { S.n = new C.Actor(D, 1.4).at(640, 590, 1).snap(K.portrait); S.k = 0; S.sv = 0; },
      update(S, t, dt) {
        // the bar: steady, then stuck, then done
        S.k = t < 3.2 ? U.clamp((t - 0.5) / 2.6, 0, 0.99) : t < 4.4 ? 0.99 : 1;
        if (t > 3.2 && t < 4.4 && Math.random() < dt * 3) Au().play('tick', 0.6);
        if (S.k >= 1 && !S.done) { S.done = true; Au().play('bell', 1); Au().play('cheer', 0.4); FX.ring(640, 470, { r0: 20, r1: 260, life: 0.6, color: '255,255,255', w: 5, add: false }); }
        S.sv = S.done ? Math.min(1, S.sv + dt * 1.2) : 0;
        S.n.p.fx.solid = S.sv;
        S.n.p.fx.glitch = S.done ? 0 : (Math.random() < dt * 4 ? 1 : Math.max(0, (S.n.p.fx.glitch || 0) - dt * 4));
        if (t < 4.4) S.n.breathe(K.portrait, t);
        else if (t < 5.6) S.n.pose(HANDS, 5);
        else S.n.pose(Math.floor((t - 5.6) * 2.4) % 2 ? HOP : K.victory, 10);
        S.n.y = 590 - (t > 5.6 && Math.floor((t - 5.6) * 2.4) % 2 ? 26 : 0);
        S.n.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#d9d6e2'; ctx.fillRect(0, 0, 1280, 720);
        grid(ctx, 'rgba(0,0,0,0)', 'rgba(60,58,74,0.08)', t);
        ctx.fillStyle = '#c4c0d1'; ctx.fillRect(0, 590, 1280, 130); ctx.fillStyle = INK; ctx.fillRect(0, 588, 1280, 4);
        // his shadow, only once he's really there
        if (S.sv > 0) { ctx.fillStyle = 'rgba(28,27,31,' + 0.3 * S.sv + ')'; ctx.beginPath(); ctx.ellipse(640, 592, 60, 10, 0, 0, TAU); ctx.fill(); }
        S.n.draw(ctx);
        ctx.save(); ctx.translate(640, 130); ctx.scale(1.5, 1.5);
        NK.progress(ctx, 0, 0, 480, S.k, S.k >= 1 ? 'SAVED' : 'SAVING... ' + Math.floor(S.k * 100) + '%', 1);
        ctx.restore();
        C.fx(ctx);
      },
    },
    {
      dur: 10.5,
      cap: 'Now every bracket has a ninth slot, and his name is in it. He sits up there between rounds and watches. Close the game if you like. He\'ll still be here, and he\'ll remember you.',
      init(S) { S.n = new C.Actor(D, 0.9).at(BX + 170, SLOT9 - 2 + 52 * 0.9, -1, false).snap(K.sit); S.n.p.fx.solid = 1; },
      update(S, t, dt) {
        const waving = t > 2 && t < 6.5;
        SL.copyPose(S.n.tmp, waving ? SITWAVE : K.sit);
        if (waving) S.n.tmp[3] = -0.5 + Math.sin(t * 9) * 0.5;
        S.n.tmp[7] = -1.3 + Math.sin(t * 3) * 0.3; S.n.tmp[9] = -1.1 + Math.sin(t * 3 + 1.5) * 0.3;
        S.n.p.set(S.n.tmp, 12);
        S.n.update(dt);
      },
      draw(ctx, S, t) {
        grid(ctx, '#15172b', 'rgba(120,130,200,0.12)', t);
        bracket(ctx, t, 'solid', 'NULL', 1);
        S.n.draw(ctx);
        C.fx(ctx);
        ctx.fillStyle = '#e9e7f2'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText('NULL.SAV' + (Math.floor(t * 2) % 2 ? '_' : ' '), 1220, 520);
      },
    },
  ];

  D.ending = { id: 'null', title: 'The Save File', def: D, music: 'ending', shots };
})();
