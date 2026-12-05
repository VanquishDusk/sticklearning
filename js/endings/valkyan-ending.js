/* Stick Legends — Valkyan champion ending: "The Chooser" (ominous; the writing carries it) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'valkyan'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, VK = SL.ValkKit;

  // the ones she carried away: ink figures with her wings
  const CHOSEN = C.civ({ color: '#2a2224', colorBack: '#1a1416', width: 4.4, decor: { back: VK.drawWings } });
  const FALLEN = C.civ({ rim: '#8c8680', width: 4.4 });

  function plane(ctx, y, sky) {
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  /** a low band of black cloud with a red underside */
  function clouds(ctx, y, t, a) {
    ctx.globalAlpha = a;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 230 + t * 14) % 1500) - 110, w = 160 + (i % 3) * 50;
      ctx.fillStyle = VK.CR_HEX;
      ctx.beginPath(); ctx.ellipse(x, y + 10 + (i % 2) * 18, w, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(x, y + (i % 2) * 18, w, 14, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  /** feathers that drift up instead of down */
  function rising(x, y, n) {
    for (let i = 0; i < n; i++) {
      FX.add({ type: 'feather', x: x + U.rand(-26, 26), y: y + U.rand(-70, 10), vx: U.rand(-30, 30), vy: -U.rand(50, 130), ay: -20, drag: 0.6, life: U.rand(1.4, 2.4), size: U.rand(6, 10), rot: Math.random() * 6, vr: U.rand(-2, 2), color: VK.CR, fill: Math.random() < 0.8 ? INK : VK.CR_HEX, add: false });
    }
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'VALKYAN won. She took the prize in one hand, opened her wings, and flew straight up into the red clouds. The crowd waited for her to come back down.',
      init(S) { S.f = new C.Actor(D, 1.6).at(640, 600, 1).snap(K.idle); S.f.p.fx.wsp = 0.2; S.vy = 0; },
      update(S, t, dt) {
        const fx = S.f.p.fx;
        if (t < 1.2) S.f.breathe(K.idle, t, 1);
        else if (t < 3) S.f.pose(K.raise, 5);
        else S.f.pose(K.flyUp, 6);
        fx.wsp = U.damp(fx.wsp, t > 2.4 ? 1 : 0.2, 5, dt);
        fx.wph = (fx.wph || 0) + dt * (t > 3 ? 13 : 2);
        if (t > 3) {
          if (!S.up) { S.up = true; S.f.grounded = false; Au().play('flap', 1); VK.feathers(S.f.x, 560, 14, 320); FX.dust(S.f.x, 600, 10); }
          S.vy = Math.max(-900, S.vy - 900 * dt);
          S.f.y += S.vy * dt;
        }
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600, '#eee7e2');
        clouds(ctx, 40, t, 0.9);
        S.f.draw(ctx);
        const J = S.f.J;
        if (t > 1.2 && S.f.y > -200) C.heart(ctx, J.hF.x, J.hF.y - 22, 18, t, VK.CR, 1);
        else if (t <= 1.2) C.heart(ctx, 760, 420, 20, t, VK.CR, 1);
        C.fx(ctx);
      },
    },
    {
      dur: 6.5,
      cap: 'She never did. But since that night, soldiers all over the world have sworn the same thing: a red shape, circling high above the battlefield, watching.',
      init(S) {
        S.v = new C.Actor(D, 0.42).at(640, 160, 1, false).snap(K.fly);
        S.a = [[420, 1], [500, -1], [860, 1], [940, -1]].map(function (q) { return new C.Actor(FALLEN, 0.75).at(q[0], 620, q[1]).snap(SL.POSES.idle); });
      },
      update(S, t, dt) {
        const a = t * 0.9, dir = Math.sin(a) > 0 ? -1 : 1;
        S.v.x = 640 + Math.cos(a) * 420;
        S.v.y = 170 + Math.sin(a) * 50;
        S.v.f = dir;
        S.v.pose(K.fly, 6);
        S.v.p.fx.wsp = 1;
        S.a.forEach(function (k, i) {
          const beat = Math.floor(t * 1.6 + i * 0.5) % 2;
          k.pose(i % 2 ? (beat ? SL.POSES.hurt : SL.POSES.block) : (beat ? SL.POSES.push : SL.POSES.idle), 7);
          k.update(dt);
        });
        S.v.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 620, '#e3d6d0');
        clouds(ctx, 30, t * 2, 0.55);
        ctx.fillStyle = '#c9b9b2';
        ctx.beginPath(); ctx.moveTo(0, 620); ctx.lineTo(180, 520); ctx.lineTo(340, 620); ctx.lineTo(760, 540); ctx.lineTo(1080, 620); ctx.lineTo(1280, 560); ctx.lineTo(1280, 620); ctx.closePath(); ctx.fill();
        S.a.forEach(function (k) { k.draw(ctx); });
        S.v.draw(ctx);
      },
    },
    {
      dur: 7,
      cap: 'She only ever lands beside a fighter who is about to fall. She kneels next to them, and she waits. When she leaves again, she never leaves alone.',
      init(S) {
        S.k = new C.Actor(FALLEN, 1.3).at(540, 600, 1).snap(SL.POSES.kneel);
        S.v = new C.Actor(D, 1.3).at(760, -160, -1, false).snap(K.fly);
        S.v.p.fx.wsp = 1;
        S.ka = 1;
      },
      update(S, t, dt) {
        const v = S.v, fx = v.p.fx;
        if (t < 2) {
          v.y = U.damp(v.y, 600, 2.4, dt);
          v.pose(K.fly, 6);
          fx.wph = (fx.wph || 0) + dt * 9;
        } else {
          if (!S.l) { S.l = true; v.y = 600; v.grounded = true; Au().play('flap', 0.6); FX.dust(760, 600, 6); }
          v.pose(t < 4.6 ? SL.POSES.kneel : K.idle, 4);
          fx.wsp = U.damp(fx.wsp, 0.15, 3, dt);
        }
        S.k.pose(t < 3 ? SL.POSES.kneel : SL.POSES.down, 2);
        if (t > 4.2) {
          if (!S.g) { S.g = true; Au().play('flap', 0.5); }
          S.ka = Math.max(0, S.ka - dt * 0.7);
          if (S.ka > 0.05 && Math.random() < dt * 30) rising(S.k.x + 30, 590, 1);
        }
        S.k.alpha = S.ka;
        S.k.update(dt); v.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600, '#ebe3de');
        VK.drawMoon(ctx, 640, 250, 150, 0.95, t);
        S.k.draw(ctx);
        S.v.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'Some say she is building an army for the last war. Nobody knows which side she means to fight on. Nobody has been brave enough to ask.',
      init(S) {
        S.v = new C.Actor(D, 1.5).at(640, 470, 1, false).snap(K.lock);
        S.v.p.fx.wsp = 1;
        S.army = [];
        for (let r = 0; r < 2; r++) {
          for (let i = 0; i < 7; i++) {
            const x = 140 + i * 166 + (r ? 83 : 0);
            if (Math.abs(x - 640) < 110) continue;
            const a = new C.Actor(CHOSEN, r ? 0.62 : 0.8).at(x, r ? 600 : 640, x < 640 ? 1 : -1).snap(SL.POSES.stand);
            a.p.fx.wsp = 0.45;
            a.d = 0.6 + Math.random() * 2.4;
            a.alpha = 0;
            S.army.push(a);
          }
        }
        S.army.sort(function (a, b) { return a.y - b.y; });
      },
      update(S, t, dt) {
        S.v.y = 470 + Math.sin(t * 2.2) * 8;
        S.v.f = t > 4.2 ? -1 : 1;
        S.v.pose(t > 4.2 ? K.spread : K.lock, 4);
        S.v.update(dt);
        S.army.forEach(function (a) {
          if (t > a.d) a.alpha = Math.min(0.92, a.alpha + dt * 1.2);
          a.breathe(SL.POSES.stand, t + a.d, 0.6);
          a.update(dt);
        });
      },
      draw(ctx, S, t) {
        plane(ctx, 640, '#e8dfda');
        VK.drawMoon(ctx, 640, 300, 230, 1, t);
        ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 3);
        S.army.forEach(function (a) { a.draw(ctx); });
        S.v.draw(ctx);
      },
    },
  ];

  D.ending = { id: 'valkyan', title: 'The Chooser', def: D, music: 'ending', shots };
})();
