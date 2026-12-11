/* Stick Legends — TECHMASTER champion ending: "Eleven Minutes"
   (he wishes for every screen in the world, for eleven minutes, and shows everyone a sunset. Nothing else happens) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, C = SL.Cine, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'techmaster'; });
  if (!D || !SL.TechKit) return;
  const K = D.K, INK = SL.INK, TK = SL.TechKit, TAU = Math.PI * 2;
  const HOLD = P(-0.1, -0.3, 2.7, 0.3, -2.5, -0.3, 0.25, -0.15, -0.25, -0.15);
  const SIT = P(0.15, 0.1, 0.5, 1.3, 0.4, 1.4, 1.45, -1.45, 1.35, -1.4);
  const SLOUCH = P(0.35, 0.25, 0.2, 0.9, 0.1, 0.9, 1.45, -1.45, 1.35, -1.4);
  const LEAN_IN = P(0.4, 0.15, 0.6, 1.6, 0.5, 1.6, 1.45, -1.45, 1.35, -1.4);
  const civs = ['#b05a3c', '#5d7f99', '#7c8a4a', '#9a6aa0', '#c79a3a', '#4f8f86'];

  /** a tall stadium screen showing a picture (or static) */
  function bigScreen(ctx, x, y, w, h, t, mode) {
    ctx.save();
    ctx.fillStyle = '#1b1726'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.fillRect(x - 8, y - 8, w + 16, h + 16); ctx.strokeRect(x - 8, y - 8, w + 16, h + 16);
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (mode === 'sunset') TK.drawSunset(ctx, x, y, w, h, t);
    else if (mode === 'bars') { ctx.save(); ctx.translate(x, y); ctx.scale(w / 1280, h / 720); TK.drawBars0(ctx); ctx.restore(); }
    else {
      const cell = 6, r = U.rng(Math.floor(t * 20) + x);
      ctx.fillStyle = '#2a2236'; ctx.fillRect(x, y, w, h);
      for (let yy = y; yy < y + h; yy += cell) for (let xx = x; xx < x + w; xx += cell) { const v = r(); if (v < 0.5) continue; ctx.fillStyle = v < 0.85 ? '#c9c2d6' : v < 0.93 ? TK.PINK : TK.CYAN; ctx.fillRect(xx, yy, cell, cell); }
    }
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#000';
    for (let yy = y; yy < y + h; yy += 4) ctx.fillRect(x, yy, w, 1.5);
    ctx.restore();
  }
  /** a night-time city block: every window has the same small sunset in it */
  function city(ctx, t, lit) {
    const r = U.rng(41);
    for (let i = 0; i < 9; i++) {
      const bw = 110 + r() * 60, bx = i * 150 - 30 + r() * 20, bh = 220 + r() * 300, by = 600 - bh;
      ctx.fillStyle = i % 2 ? '#211a33' : '#1b1529'; ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(bx, by, bw, bh);
      for (let yy = by + 18; yy < 580; yy += 34) for (let xx = bx + 12; xx < bx + bw - 22; xx += 30) {
        const on = r() < 0.75;
        if (!on) { ctx.fillStyle = '#2c2440'; ctx.fillRect(xx, yy, 18, 20); continue; }
        const k = U.clamp((t - lit - (xx + yy) * 0.0006) * 3, 0, 1);
        ctx.fillStyle = k > 0.5 ? '#ff8fd6' : '#6a7fa8';
        ctx.fillRect(xx, yy, 18, 20);
        if (k > 0.5) { ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.arc(xx + 9, yy + 13, 5, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#3c1d5c'; ctx.fillRect(xx, yy + 13, 18, 7); }
      }
    }
  }
  /** a living room at night, lit only by the set */
  function room(ctx, glow) {
    ctx.fillStyle = '#17121f'; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = 'rgba(255,140,210,' + (0.12 * glow).toFixed(3) + ')'; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#231b30'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
    // a window with the city in it
    ctx.fillStyle = '#0e0b18'; ctx.fillRect(90, 130, 220, 200); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(90, 130, 220, 200);
    ctx.beginPath(); ctx.moveTo(200, 130); ctx.lineTo(200, 330); ctx.moveTo(90, 230); ctx.lineTo(310, 230); ctx.stroke();
  }

  const shots = [
    {
      dur: 7,
      cap: 'TECHMASTER won the tournament. Nobody saw him walk to the podium. Every screen in the stadium cut to a sunset, and when the picture came back, he was already standing on it.',
      init(S) {
        S.a = new C.Actor(D, 1.5).at(640, 600, 1).snap(K.idle);
        S.crowd = civs.map((c, i) => new C.Actor(C.civ({ rim: c }), 0.85).at(90 + i * 220 + (i > 2 ? 120 : 0), 650, i < 3 ? 1 : -1).snap(PO.stand));
      },
      update(S, t, dt) {
        const on = t > 2.6;
        S.a.alpha = on ? 1 : 0;
        if (on && !S.c) { S.c = true; Au().play('click', 1); Au().play('applause', 0.7); TK.pixels(640, 470, 30, 300, 0); }
        if (t > 0.4 && !S.v) { S.v = true; Au().play('vhs', 0.8); }
        S.a.pose(t < 4.2 ? K.cross : K.victory, 6);
        if (t > 4.2 && !S.k) { S.k = true; S.a.p.fx.lit = 1; Au().play('click', 0.8); }
        if (S.a.p.fx.lit > 0) S.a.p.fx.lit = Math.max(0, S.a.p.fx.lit - dt * 4);
        S.crowd.forEach((c, i) => { c.breathe(i % 2 ? K.victory : PO.stand, t * 3 + i, 2); c.update(dt); });
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#120d22'], [0.6, '#241a3c'], [1, '#33264f']]);
        const mode = t < 0.4 ? 'static' : t < 2.6 ? 'sunset' : t < 2.9 ? 'static' : 'sunset';
        bigScreen(ctx, 70, 60, 330, 190, t, mode);
        bigScreen(ctx, 470, 40, 340, 200, t, mode);
        bigScreen(ctx, 880, 60, 330, 190, t, mode);
        Art.crowd(ctx, 7, -20, 1300, 560, 3, t, t > 2.6 ? 0.8 : 0.1, ['#1a1428', '#221a34', '#2a2040']);
        ctx.fillStyle = '#c9c0ad'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        ctx.fillStyle = '#e8e2d2'; ctx.fillRect(520, 600, 240, 40); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(520, 600, 240, 40);
        S.a.draw(ctx);
        S.crowd.forEach((c) => c.draw(ctx));
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'With the Heart of Legends he didn\'t wish for money, or power, or a face. He wished for every screen in the world. Just for eleven minutes.',
      init(S) { S.a = new C.Actor(D, 1.4).at(640, 640, 1).snap(HOLD); },
      update(S, t, dt) {
        S.a.pose(t < 3.4 ? HOLD : K.victory, 6);
        if (t > 3.4 && !S.f) { S.f = true; Au().play('modem', 1); TK.pixels(640, 300, 60, 600, 0); }
        S.a.p.fx.glitch = t > 3.4 && t < 4.2 ? 1 - (t - 3.4) / 0.8 : 0;
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#140c22'; ctx.fillRect(0, 0, 1280, 720);
        const J = S.a.p.J, k = U.clamp((t - 3.4) / 0.6, 0, 1);
        C.bloom(ctx, J.hF.x, J.hF.y - 30, 160 + 420 * k, TK.VIOLET_RGB, 0.4 + 0.6 * k);
        S.a.draw(ctx);
        C.heart(ctx, J.hF.x, J.hF.y - 30, 24, t, TK.VIOLET_RGB);
        C.fx(ctx);
        C.wash(ctx, '255,200,240', t > 3.4 && t < 3.6 ? 0.5 : 0);
      },
    },
    {
      dur: 8,
      cap: 'At nine o\'clock that night, every screen on Earth showed the same thing: a sunset, and a slow song. No logo. No message. No advert at the end.',
      init(S) {},
      update(S, t, dt) {
        if (t > 1.2 && !S.c) { S.c = true; Au().play('click', 0.8); Au().play('chime', 0.6); }
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#0d0a18'], [0.7, '#1c1530'], [1, '#2a1f44']]);
        Art.stars(ctx, 12, 60, t, 0, 1280, 0, 240);
        city(ctx, t, 1.2);
        ctx.fillStyle = '#120e1c'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        // a phone held up in the street, showing the same sunset
        if (t > 1.6) {
          ctx.save(); ctx.translate(980, 520); ctx.rotate(-0.08);
          ctx.fillStyle = '#16121e'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(-40, -80, 80, 150, 10); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.roundRect(-33, -70, 66, 126, 6); ctx.save(); ctx.clip(); TK.drawSunset(ctx, -33, -70, 66, 126, t); ctx.restore();
          ctx.restore();
        }
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'It was the most watched broadcast in history, and nothing happened in it. People called it the calmest eleven minutes of their lives. A few of them cried, and couldn\'t say why.',
      init(S) {
        S.a = new C.Actor(C.civ({ rim: '#5d7f99' }), 1.6).at(430, 512, 1, false).snap(SIT);
        S.b = new C.Actor(C.civ({ rim: '#c79a3a' }), 1.35).at(590, 518, 1, false).snap(SIT);
      },
      update(S, t, dt) {
        S.a.p.set(t < 3 ? LEAN_IN : SLOUCH, 3);
        S.b.p.set(t < 4.4 ? SIT : SLOUCH, 3);
        if (t > 5.0 && !S.q) { S.q = true; FX.text(470, 250, '...huh.', '#ffffff', 34); }
        S.a.update(dt); S.b.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, 1);
        // the set, across the room
        ctx.fillStyle = '#2a2034'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(870, 500, 260, 60, 8); ctx.fill(); ctx.stroke();
        TK.drawTV(ctx, 1000, 500, 300, t, { sunset: true });
        ctx.fillStyle = '#3a2a2a'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(300, 430, 420, 110, 18); ctx.fill(); ctx.stroke();
        S.a.draw(ctx); S.b.draw(ctx);
        ctx.fillStyle = '#4a3434'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(280, 500, 460, 64, 16); ctx.fill(); ctx.stroke();
        // the glow off the screen on their faces
        C.bloom(ctx, 960, 380, 520, '255,140,210', 0.35);
        C.fx(ctx);
      },
    },
    {
      dur: 10,
      cap: 'Nobody found him afterwards. The visor turned up on the podium, on its own. There had never been anybody under it. Late at night, now and then, an old set somewhere still shows a sunset for eleven seconds.',
      init(S) {},
      update(S, t, dt) {
        if (t > 1.0 && !S.on) { S.on = true; Au().play('click', 0.7); }
        if (t > 6.5 && !S.off) { S.off = true; Au().play('tvoff', 0.9); }
      },
      draw(ctx, S, t) {
        const on = t > 1.0 && t < 6.5;
        room(ctx, on ? 1 : 0);
        ctx.fillStyle = '#2a2034'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(470, 470, 340, 90, 8); ctx.fill(); ctx.stroke();
        TK.drawTV(ctx, 640, 470, 300, t, {
          sunset: on,
          inside(c, sx, sy, sw, sh) {
            if (on) return;
            c.fillStyle = '#07040c'; c.fillRect(sx, sy, sw, sh);
            if (t > 6.5) {
              const k = U.clamp((t - 6.5) / 0.5, 0, 1);
              c.globalAlpha = 1 - k; c.fillStyle = '#ffffff';
              c.beginPath(); c.arc(sx + sw / 2, sy + sh / 2, 6, 0, TAU); c.fill(); c.globalAlpha = 1;
            }
          },
        });
        // the visor, left on top of the set
        ctx.save(); ctx.translate(640, 216);
        ctx.fillStyle = TK.VISOR; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-44, -12, 88, 22, 11); ctx.fill(); ctx.stroke();
        ctx.fillStyle = TK.PINK; ctx.fillRect(-36, 0, 50, 3); ctx.fillStyle = TK.CYAN; ctx.fillRect(14, 0, 20, 3);
        ctx.restore();
        if (on) C.bloom(ctx, 640, 330, 360, '255,140,210', 0.3);
        C.fx(ctx);
        C.wash(ctx, '0,0,0', U.clamp((t - 8.6) / 1.3, 0, 1));
      },
    },
  ];

  D.ending = { id: 'techmaster', title: 'Eleven Minutes', def: D, music: 'ending', shots };
})();
