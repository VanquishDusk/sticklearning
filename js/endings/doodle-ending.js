/* Stick Legends — DOODLE champion ending: "The Understudy"
   (the cartoon from the margin of the program draws her old boss back in) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, Art = SL.Art, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'doodle'; });
  if (!D || !SL.DoodleKit) return;
  const K = D.K, INK = SL.INK, DK = SL.DoodleKit, TAU = Math.PI * 2;
  const HOLD = P(0.1, 0.1, 1.2, 1.3, 1.0, 1.4, 0.25, -0.2, -0.25, -0.1);
  const KNEEL = P(0.4, 0.3, 1.1, 0.5, 0.9, 0.6, 1.4, -1.5, 0.05, -1.65);
  const HEART = '246,240,226';
  /** CARTOON (his def lives in the boss file, which loads after this one) */
  const toon = () => SL.Bosses && SL.Bosses.art && SL.Bosses.art.owner;

  /** old film: grain, a scratch or two, a dark edge */
  function film(ctx, t) {
    ctx.save();
    const seed = Math.floor(t * 18);
    const r = (i) => { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 40; i++) ctx.fillRect(r(i) * 1280, r(i + 99) * 720, 2, 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 2; i++) { const x = r(i + 300) * 1280; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + r(i + 400) * 8 - 4, 720); ctx.stroke(); }
    const vg = ctx.createRadialGradient(640, 360, 280, 640, 360, 820);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, 1280, 720);
    ctx.restore();
  }
  /** the Main Stage, lights down: curtains, boards, one lamp */
  function stage(ctx, t, lit) {
    ctx.fillStyle = lit ? '#24222a' : '#141318'; ctx.fillRect(0, 0, 1280, 720);
    // the curtains, swagged at the sides and along the top
    for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? 0 : 1280;
      ctx.fillStyle = lit ? '#5a2a30' : '#3a1c22';
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 - sd * 230, 0); ctx.quadraticCurveTo(x0 - sd * 150, 300, x0 - sd * 90, 580); ctx.lineTo(x0, 580); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3;
      for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x0 - sd * i * 44, 0); ctx.quadraticCurveTo(x0 - sd * i * 30, 300, x0 - sd * i * 18, 580); ctx.stroke(); }
    }
    ctx.fillStyle = lit ? '#6a3038' : '#44202a';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1280, 0); ctx.lineTo(1280, 60);
    for (let i = 8; i >= 0; i--) ctx.quadraticCurveTo(i * 160 + 80, 110, i * 160, 60);
    ctx.closePath(); ctx.fill();
    // the boards
    ctx.fillStyle = lit ? '#5a4a3c' : '#3a3028'; ctx.fillRect(0, 580, 1280, 140);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 600 + i * 22); ctx.lineTo(1280, 600 + i * 22); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.fillRect(0, 578, 1280, 4);
  }
  /** a pool of light from above */
  function spot(ctx, x, w, a) {
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, 600);
    g.addColorStop(0, 'rgba(255,246,220,0)'); g.addColorStop(1, 'rgba(255,246,220,' + 0.22 * a + ')');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 40, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + w, 590); ctx.lineTo(x - w, 590); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,220,' + 0.25 * a + ')'; ctx.beginPath(); ctx.ellipse(x, 590, w, 22, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** his bow tie, on the boards */
  function bowTie(ctx, x, y, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = DK.BOW; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sd * 28, -14); ctx.lineTo(sd * 28, 14); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** the giant pencil */
  function pencil(ctx, x, y, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.fillStyle = '#f0d9a8'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-18, -50); ctx.lineTo(18, -50); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-6, -16); ctx.lineTo(6, -16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8b04a'; ctx.fillRect(-18, -330, 36, 280); ctx.strokeRect(-18, -330, 36, 280);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(-6, -330); ctx.lineTo(-6, -50); ctx.moveTo(6, -330); ctx.lineTo(6, -50); ctx.stroke();
    ctx.strokeStyle = INK; ctx.fillStyle = '#c9ccd6'; ctx.fillRect(-19, -362, 38, 32); ctx.strokeRect(-19, -362, 38, 32);
    ctx.fillStyle = '#f2a0b4'; ctx.fillRect(-19, -400, 38, 38); ctx.strokeRect(-19, -400, 38, 38);
    ctx.restore();
  }
  function big(ctx, s, x, y, col, size) {
    ctx.save(); ctx.font = '900 ' + (size || 64) + 'px ' + SL.UI.FONT; ctx.textAlign = 'center';
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText(s, x, y); ctx.fillStyle = col || '#ffd45a'; ctx.fillText(s, x, y);
    ctx.restore();
  }
  function grey(ctx) { ctx.filter = 'grayscale(1)'; }

  const shots = [
    {
      dur: 7,
      cap: 'DOODLE won the tournament. She had been drawn in the margin of every show program, watching from the edge of the page. Now the whole crowd was watching her.',
      init(S) { S.a = new C.Actor(D, 1.6).at(640, 580, 1).snap(HOLD); },
      update(S, t, dt) {
        if (t > 0.4 && !S.c) { S.c = true; Au().play('cheer', 0.8); Au().play('honk', 0.5); }
        S.a.pose(t < 2.6 ? HOLD : (Math.floor(t * 2.5) % 2 ? K.victory : K.idle2), 8); S.a.update(dt);
        if (t > 2.6 && Math.random() < dt * 5) DK.stars(640 + U.rand(-200, 200), 300 + U.rand(-80, 80), 1, 60);
      },
      draw(ctx, S, t) {
        ctx.save(); grey(ctx);
        Art.sky(ctx, [[0, '#1c1b1f'], [1, '#4b4654']]);
        Art.crowd(ctx, 33, -20, 1300, 480, 4, t, 1, ['#2a282e', '#35323a', '#403c46', '#4b4654']);
        ctx.fillStyle = '#6a6670'; ctx.fillRect(0, 580, 1280, 140); ctx.fillStyle = INK; ctx.fillRect(0, 578, 1280, 4);
        ctx.restore();
        spot(ctx, 640, 200, 1);
        S.a.draw(ctx);
        const J = S.a.p.J;
        if (t < 2.6) C.heart(ctx, (J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) - 30, 18, t, HEART, 1);
        else C.heart(ctx, 640, 290 - Math.sin(t) * 6, 18, t, HEART, 1);
        C.fx(ctx);
        film(ctx, t);
        C.wash(ctx, '0,0,0', t > 6 ? (t - 6) : 0);
      },
    },
    {
      dur: 8,
      cap: 'She took the Heart of Legends to the Main Stage after the lights went out. His bow tie was still lying on the boards, right where CARTOON had gone up in smoke. She put the Heart down on it.',
      init(S) { S.a = new C.Actor(D, 1.3).at(-80, 580, 1).snap(HOLD); },
      update(S, t, dt) {
        if (S.a.x < 600) S.a.walk(dt, 140);
        else { S.a.pose(t < 6 ? KNEEL : HOLD, 5); if (!S.s) { S.s = true; S.t0 = t; Au().play('chime', 0.4); } }
        S.a.update(dt);
      },
      draw(ctx, S, t) {
        stage(ctx, t, false);
        spot(ctx, 700, 150, 0.8);
        bowTie(ctx, 720, 572, 1);
        S.a.draw(ctx);
        const J = S.a.p.J, held = !S.s || t < S.t0 + 0.8;
        const k = S.s ? U.ease.inOut(U.clamp((t - S.t0 - 0.8) / 1.2, 0, 1)) : 0;
        const hx = (J.hF.x + J.hB.x) / 2 + 6, hy = Math.min(J.hF.y, J.hB.y) - 22;
        C.heart(ctx, held ? hx : U.lerp(hx, 720, k), held ? hy : U.lerp(hy, 540, k), 14, t, HEART, 1);
        if (k >= 1) C.bloom(ctx, 720, 548, 60 + Math.sin(t * 4) * 8, '255,214,150', 0.4);
        C.fx(ctx);
        film(ctx, t);
      },
    },
    {
      dur: 10,
      cap: 'The Heart began to glow. Then a pencil as big as she was came down out of nowhere and started to draw. It drew a pair of shoes, and two white gloves, and a grin.',
      init(S) {
        S.a = new C.Actor(D, 1.3).at(470, 580, 1).snap(K.idle);
        const A = toon();
        S.b = A ? new C.Actor(A.def, 1.3).at(800, 580, -1).snap(A.Q.idle) : null;
      },
      update(S, t, dt) {
        const A = toon();
        S.a.pose(t < 6.6 ? (t > 2 ? K.wind : K.idle) : (Math.floor(t * 3) % 2 ? K.victory : K.idle2), 6); S.a.update(dt);
        S.a.p.fx.eye = t > 1.5 && t < 6.6 ? 'wide' : '';
        if (S.b && A) {
          S.b.pose(t < 6.4 ? A.Q.idle : t < 7.6 ? A.Q.tada : A.Q.laughA, 8); S.b.update(dt);
          S.b.p.fx.eyeMode = t < 6.4 ? 'shut' : '';
        }
        if (t > 1.6 && !S.p) { S.p = true; Au().play('whoosh', 0.6); }
        if (t > 2.2 && t < 6.2 && Math.floor(t * 6) !== S.sc) { S.sc = Math.floor(t * 6); Au().play('sand', 0.25); }
        if (t > 6.4 && !S.pop) { S.pop = true; Au().play('pop', 1); Au().play('applause', 0.6); DK.stars(800, 380, 14, 300); DK.poof(800, 480, 10); }
      },
      draw(ctx, S, t) {
        stage(ctx, t, t > 6.4);
        spot(ctx, 800, 170, 0.6 + 0.4 * U.clamp((t - 6.4) * 2, 0, 1));
        if (t < 6.4) bowTie(ctx, 800, 572, 1);
        S.a.draw(ctx);
        // the sketch, drawn in from the feet up; then he's really there
        const reveal = U.clamp((t - 2.2) / 4, 0, 1);
        const top = U.lerp(590, 270, reveal);
        if (S.b) {
          if (t < 6.4) {
            ctx.save(); ctx.beginPath(); ctx.rect(560, top, 480, 600 - top); ctx.clip();
            S.b.p.draw(ctx, { sil: '#e8e4dc', alpha: 0.9 });
            ctx.restore();
          } else S.b.draw(ctx);
        }
        if (t > 1.6 && t < 6.6) {
          const u = U.clamp((t - 1.6) / 0.6, 0, 1), zig = Math.sin(t * 22) * 70;
          const px = t < 2.2 ? U.lerp(1300, 800, U.ease.out(u)) : 800 + zig, py = t < 2.2 ? U.lerp(-100, 590, U.ease.out(u)) : top;
          pencil(ctx, px, py, 0.35 + Math.sin(t * 22) * 0.1);
        }
        if (t > 6.5 && t < 9) big(ctx, 'TA-DA!', 800, 230, '#ffd45a', 72);
        C.heart(ctx, 800, t < 6.4 ? 548 : 548 - Math.min(1, (t - 6.4)) * 300, 14, t, HEART, Math.max(0, 1 - (t - 7) * 0.8));
        C.fx(ctx);
        film(ctx, t);
      },
    },
    {
      dur: 11,
      cap: 'Now there are two shows a night on the Main Stage, and nobody can tell any more which of them is the understudy. They take their bows together, and every night the picture irises out on the two of them.',
      init(S) {
        S.a = new C.Actor(D, 1.3).at(560, 580, 1).snap(K.idle);
        const A = toon();
        S.b = A ? new C.Actor(A.def, 1.3).at(740, 580, -1).snap(A.Q.idle) : null;
      },
      update(S, t, dt) {
        const A = toon();
        const bow = t > 2 && t < 6 ? Math.floor((t - 2) * 1.2) % 2 : t >= 6 ? 1 : 0;
        S.a.pose(bow ? K.bow : K.victory, 6); S.a.update(dt);
        if (S.b && A) { S.b.pose(bow ? A.Q.bow : A.Q.tada, 6); S.b.update(dt); }
        if (t > 0.3 && !S.c) { S.c = true; Au().play('applause', 0.8); Au().play('cheer', 0.6); }
        if (t > 7.6 && !S.i) { S.i = true; Au().play('slide', 0.8, -1); }
        if (Math.random() < dt * 3) DK.stars(650 + U.rand(-300, 300), 200 + U.rand(-60, 60), 1, 40);
      },
      draw(ctx, S, t) {
        stage(ctx, t, true);
        ctx.save(); grey(ctx);
        Art.crowd(ctx, 7, -20, 1300, 720, 3, t, 1, ['#141318', '#1c1b1f', '#26232b']);
        ctx.restore();
        spot(ctx, 650, 260, 1);
        if (S.b) S.b.draw(ctx);
        S.a.draw(ctx);
        C.fx(ctx);
        film(ctx, t);
        // the iris closes on them
        const r = U.lerp(1500, 0, U.ease.inOut(U.clamp((t - 7.6) / 1.6, 0, 1)));
        if (r < 1500) {
          ctx.fillStyle = '#050407'; ctx.beginPath(); ctx.rect(-10, -10, 1300, 740); ctx.arc(650, 470, Math.max(0.5, r), 0, TAU, true); ctx.fill('evenodd');
        }
        if (t > 9.3) { ctx.save(); ctx.globalAlpha = U.clamp((t - 9.3) * 3, 0, 1); ctx.font = '900 80px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#f4efe6'; ctx.fillText('THE END', 640, 380); ctx.restore(); }
      },
    },
  ];

  D.ending = { id: 'doodle', title: 'The Understudy', def: D, music: 'ending', shots };
})();
