/* Stick Legends — Duko champion ending: "The Reflection" (one wish, to be one person, and the wrong one wakes up) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'duko'; });
  if (!D || !SL.DukoKit) return;
  const K = D.K, INK = SL.INK, DK = SL.DukoKit, TAU = Math.PI * 2;
  const OTHER = DK.OTHER_DEF;
  const HOLD = P(-0.05, -0.25, 2.5, 0.6, 0.3, 0.5, 0.2, -0.1, -0.2, -0.1);
  const LOOK = P(0.12, 0.5, 0.95, 1.35, 0.75, 1.5, 0.3, -0.3, -0.3, -0.25);
  const WAKE = P(0.45, 0.45, 0.5, 0.4, 0.2, 0.4, 1.4, -1.5, 0.05, -1.65);
  const WAVE = P(0.0, -0.1, 2.8, 0.9, 0.3, 0.4, 0.2, -0.1, -0.2, -0.1);
  const REACH = P(0.12, -0.15, 1.75, 0.15, 0.6, 1.3, 0.35, -0.35, -0.3, -0.25);

  function room(ctx, y, dark) {
    ctx.fillStyle = dark ? '#221c2b' : '#f3f0f6';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = dark ? '#191520' : '#e4dfe8';
    ctx.fillRect(0, y, 1280, 720 - y);
    ctx.fillStyle = dark ? '#3a3046' : INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  /** a tall standing mirror, seen face on: the glass is x0..x1, y0..floor */
  function glass(ctx, x0, x1, y0, y1, t) {
    ctx.fillStyle = '#e8eef1';
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 16;
    const s = ((t * 40) % 600) - 150;
    for (const o of [0, 60]) { ctx.beginPath(); ctx.moveTo(x0 + s + o, y1); ctx.lineTo(x0 + s + o + 160, y0); ctx.stroke(); }
    ctx.restore();
  }
  function frame(ctx, x0, x1, y0, y1) {
    ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    ctx.lineWidth = 3; ctx.strokeStyle = '#8a7f6a';
    ctx.strokeRect(x0 + 7, y0 + 7, x1 - x0 - 14, y1 - y0 - 14);
    ctx.fillStyle = INK; ctx.fillRect(x0 - 16, y1 - 6, 32, 10); ctx.fillRect(x1 - 16, y1 - 6, 32, 10);
  }
  /** what's in the mirror: drawn inside the glass only, a little paler */
  function inGlass(ctx, x0, x1, y0, y1, fn) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    ctx.globalAlpha = 0.85;
    fn();
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#cfe0e6'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.restore();
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'DUKO won the tournament. There were two of them on the podium: one at each handle of the prize, and neither one would let go first.',
      init(S) {
        S.a = new C.Actor(D, 1.6).at(560, 600, 1).snap(K.idle);
        S.b = new C.Actor(OTHER, 1.6).at(720, 600, -1).snap(K.idle);
      },
      update(S, t, dt) {
        if (t > 0.2 && !S.c) { S.c = true; Au().play('cheer', 0.7); C.confetti(200, 1080, 0, 70); }
        const up = t > 0.8;
        S.a.pose(up ? HOLD : K.idle, 8);
        S.b.pose(up ? HOLD : K.idle, 8);
        // they tug it, very slightly, each their own way
        const tug = up ? Math.sin(t * 2.4) * 6 : 0;
        S.a.x = 560 - tug; S.b.x = 720 - tug;
        S.a.update(dt); S.b.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, 600, false);
        ctx.globalAlpha = 0.1; ctx.fillStyle = DK.GREEN; ctx.fillRect(0, 0, 640, 600); ctx.fillStyle = DK.PURPLE; ctx.fillRect(640, 0, 640, 600); ctx.globalAlpha = 1;
        S.a.draw(ctx); S.b.draw(ctx);
        const ha = S.a.J.hF, hb = S.b.J.hF, up = t > 0.8;
        const x = up ? (ha.x + hb.x) / 2 : 640, y = up ? Math.min(ha.y, hb.y) - 26 : 470;
        C.heart(ctx, x, y, 22, t, t % 2 < 1 ? DK.GREEN_RGB : DK.PURPLE_RGB);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'They were two once, before they were born. Every morning since, one of them got up and the other one stayed in the mirror. They never did agree which was which.',
      init(S) {
        S.a = new C.Actor(D, 1.7).at(470, 600, 1).snap(K.idle);
        S.b = new C.Actor(OTHER, 1.7).at(890, 600, -1).snap(K.idle);
        S.lag = [];
      },
      update(S, t, dt) {
        // Duko goes through the morning routine; the mirror does it too, a beat late
        const ph = Math.floor(t / 1.4) % 4, pose = [K.idle, REACH, K.raise, K.ready][ph];
        S.a.breathe(pose, t, 1);
        S.lag.push(pose);
        if (S.lag.length > 14) S.lag.shift();
        S.b.breathe(S.lag[0], t, 1);
        S.a.update(dt); S.b.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, 600, false);
        const x0 = 690, x1 = 1090, y0 = 230;
        glass(ctx, x0, x1, y0, 600, t);
        inGlass(ctx, x0, x1, y0, 600, () => S.b.draw(ctx));
        frame(ctx, x0, x1, y0, 600);
        S.a.draw(ctx);
      },
    },
    {
      dur: 7,
      cap: 'Duko had one wish for the Heart of Legends. Not glory, not gold. Just to be one person, all the way through, for once in their life.',
      init(S) {
        S.a = new C.Actor(D, 1.6).at(380, 600, 1).snap(K.idle);
        S.b = new C.Actor(OTHER, 1.6).at(900, 600, -1).snap(K.idle);
      },
      update(S, t, dt) {
        if (t < 3.2) { S.a.walk(dt, 70); S.b.walk(dt, 70); }
        else { S.a.pose(REACH, 6); S.b.pose(REACH, 6); }
        if (t > 3.2 && !S.r) { S.r = true; Au().play('chime', 0.9); }
        if (t > 4.4 && !S.s) { S.s = true; Au().play('bell', 0.9); }
        if (t > 3.4 && Math.random() < dt * 30) {
          const a = Math.random() * TAU, r = U.rand(60, 240);
          FX.add({ type: 'spark', x: 640 + Math.cos(a) * r, y: 380 + Math.sin(a) * r, vx: -Math.cos(a) * r * 2, vy: -Math.sin(a) * r * 2, drag: 0, life: 0.4, size: 3, color: Math.random() < 0.5 ? DK.GREEN_RGB : DK.PURPLE_RGB, len: 1.4, layer: 1 });
        }
        S.a.update(dt); S.b.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, 600, true);
        const glow = U.clamp((t - 3.2) / 3.2, 0, 1);
        C.bloom(ctx, 640, 380, 300 + glow * 900, '255,255,255', 0.5 + glow);
        S.a.draw(ctx); S.b.draw(ctx);
        C.heart(ctx, 640, 380 + Math.sin(t * 2) * 6, 26, t, t % 1.2 < 0.6 ? DK.GREEN_RGB : DK.PURPLE_RGB);
        C.fx(ctx);
        C.wash(ctx, '255,255,255', U.clamp((t - 5.2) / 1.6, 0, 1));
      },
    },
    {
      dur: 7,
      cap: 'When the light went down there was only one Duko, standing where the two of them had been. They looked down at their hands. The hands were purple.',
      init(S) { S.a = new C.Actor(OTHER, 1.8).at(640, 600, 1).snap(WAKE); },
      update(S, t, dt) {
        S.a.pose(t < 2.2 ? WAKE : t < 3.4 ? K.idle : LOOK, t < 2.2 ? 4 : 5);
        if (t > 3.4 && t < 5.5) { SL.copyPose(S.a.tmp, LOOK); S.a.tmp[2] += Math.sin(t * 2) * 0.15; S.a.p.set(S.a.tmp, 6); }
        if (t > 3.5 && !S.c) { S.c = true; Au().play('chime', 0.5); }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, 600, false);
        S.a.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '255,255,255', 1 - U.clamp(t / 1.4, 0, 1));
      },
    },
    {
      dur: 8,
      cap: 'In the mirror, a green face looked back. It smiled first. Neither of them has ever been sure which one is the reflection.',
      init(S) {
        S.a = new C.Actor(OTHER, 1.7).at(470, 600, 1).snap(K.idle);
        S.b = new C.Actor(D, 1.7).at(890, 600, -1).snap(K.idle);
      },
      update(S, t, dt) {
        // the one in the glass waves first; the one outside catches up
        const wave = (A, from) => { SL.copyPose(A.tmp, WAVE); A.tmp[3] = 0.9 + Math.sin((t - from) * 9) * 0.5; A.p.set(A.tmp, 14); };
        if (t > 2.2) wave(S.b, 2.2); else S.b.breathe(K.idle, t, 1);
        if (t > 3.1) wave(S.a, 3.1); else S.a.breathe(t > 2.4 ? LOOK : K.idle, t, 1);
        if (t > 2.2 && !S.c) { S.c = true; Au().play('chime', 0.7); }
        S.a.update(dt); S.b.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, 600, false);
        const x0 = 690, x1 = 1090, y0 = 230;
        glass(ctx, x0, x1, y0, 600, t);
        inGlass(ctx, x0, x1, y0, 600, () => S.b.draw(ctx));
        frame(ctx, x0, x1, y0, 600);
        S.a.draw(ctx);
        if (t > 6) {
          const a = U.clamp((t - 6) / 0.8, 0, 1);
          DK.yinyang(ctx, 1180, 110, 34, t * 0.6, a * 0.9, 0);
        }
      },
    },
  ];

  D.ending = { id: 'duko', title: 'The Reflection', def: D, music: 'ending', shots };
})();
