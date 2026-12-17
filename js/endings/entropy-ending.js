/* Stick Legends — ENTROPY champion ending: "Noise"
   (nobody can agree what happened, least of all the scoreboard) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, Art = SL.Art, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'entropy'; });
  if (!D || !SL.EntropyKit) return;
  const K = D.K, INK = SL.INK, EK = SL.EntropyKit, TAU = Math.PI * 2;
  const HOLD = P(0.1, 0.1, 1.2, 1.3, 1.0, 1.4, 0.25, -0.2, -0.25, -0.1);
  const RED = '#ff2a6d', CYAN = '#22e5ff';
  const GLYPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789?#%&@!';
  const hash = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };

  /** TV snow, k = how much */
  function snow(ctx, t, k, x0, y0, w, h) {
    if (k <= 0.01) return;
    const seed = Math.floor(t * 24), B = 16;
    ctx.save(); ctx.globalAlpha = k;
    for (let y = y0 || 0, i = 0; y < (y0 || 0) + (h || 720); y += B) {
      for (let x = x0 || 0; x < (x0 || 0) + (w || 1280); x += B, i++) {
        const v = hash(i, seed);
        ctx.fillStyle = v < 0.02 ? RED : v > 0.98 ? CYAN : 'rgb(' + ((v * 200) | 0) + ',' + ((v * 200) | 0) + ',' + ((v * 210) | 0) + ')';
        ctx.fillRect(x, y, B, B);
      }
    }
    ctx.restore();
  }
  /** scanlines and a split of colour along the frame's edges */
  function crt(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let y = 0; y < 720; y += 4) ctx.fillRect(0, y, 1280, 1);
    const vg = ctx.createRadialGradient(640, 360, 300, 640, 360, 820);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, 1280, 720);
    ctx.restore();
  }
  /** an actor drawn with a red and a cyan ghost either side */
  function split(ctx, a, sep) {
    if (sep > 0.5) {
      ctx.save(); ctx.translate(sep, 0); a.p.draw(ctx, { sil: RED, alpha: 0.6 }); ctx.restore();
      ctx.save(); ctx.translate(-sep, 0); a.p.draw(ctx, { sil: CYAN, alpha: 0.6 }); ctx.restore();
    }
    a.draw(ctx);
  }
  /** text whose letters keep rolling until `lock` (0..1) settles them, left to right */
  function scramble(s, t, lock, seed) {
    let out = '';
    for (let i = 0; i < s.length; i++) {
      if (s[i] === ' ' || i / s.length < lock) { out += s[i]; continue; }
      out += GLYPH[Math.floor(hash(i + seed, Math.floor(t * 20)) * GLYPH.length)];
    }
    return out;
  }
  function label(ctx, s, x, y, size, col, align) {
    ctx.save(); ctx.font = '900 ' + size + 'px ' + SL.UI.FONT; ctx.textAlign = align || 'center';
    ctx.fillStyle = RED; ctx.fillText(s, x + 3, y); ctx.fillStyle = CYAN; ctx.fillText(s, x - 3, y);
    ctx.fillStyle = col || '#ffffff'; ctx.fillText(s, x, y);
    ctx.restore();
  }

  const shots = [
    {
      dur: 7,
      cap: 'ENTROPY won the tournament. Nobody could say how. The replays showed something different every time anyone watched them, and two of the judges are still arguing about whether the final happened at all.',
      init(S) { S.a = new C.Actor(D, 1.6).at(640, 580, 1).snap(HOLD); },
      update(S, t, dt) {
        if (t > 0.2 && !S.c) { S.c = true; Au().play('hiss', 0.6); }
        if (t > 3.2 && !S.d) { S.d = true; Au().play('cheer', 0.7); Au().play('crackle', 0.8); }
        S.a.pose(t < 4 ? HOLD : K.shrug, 8); S.a.update(dt);
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#121019'], [1, '#2c2638']]);
        ctx.fillStyle = '#332d40'; ctx.fillRect(0, 580, 1280, 140); ctx.fillStyle = INK; ctx.fillRect(0, 578, 1280, 4);
        const form = U.clamp((t - 0.6) / 2.6, 0, 1);
        split(ctx, S.a, 26 * (1 - form) + Math.sin(t * 40) * 3 * (1 - form));
        const J = S.a.p.J;
        if (t < 4) EK.drawDie(ctx, (J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) - 34, 22, Math.sin(t * 3) * 0.3, 1 + (Math.floor(t * 6) % 6), 1);
        else C.heart(ctx, 640, 250, 20, t, '170,120,255', 1);
        snow(ctx, t, 1 - U.ease.inOut(form) * 0.95, 0, 0, 1280, 720);
        // the picture rolls while it tunes in
        if (form < 1) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, ((t * 400) % 820) - 100, 1280, 40); }
        C.fx(ctx);
        crt(ctx);
        C.wash(ctx, '0,0,0', t > 6 ? (t - 6) : 0);
      },
    },
    {
      dur: 9,
      cap: 'The bracket board couldn\'t decide either. Every name on it kept changing into some other name, and then, for exactly one second, every slot on the board said the same thing.',
      init(S) {
        S.names = SL.Roster.filter((d) => !d.boss).map((d) => d.name.toUpperCase());
        S.slots = [];
        for (let r = 0; r < 4; r++) {
          const n = 8 >> r;
          for (let i = 0; i < n; i++) S.slots.push({ r, i, n, seed: r * 31 + i * 7 });
        }
      },
      update(S, t) {
        if (Math.floor(t * 8) !== S.tk) { S.tk = Math.floor(t * 8); if (t < 6) Au().play('tick', 0.25); }
        if (t > 5.2 && !S.lock) { S.lock = true; Au().play('jackpot', 0.8); }
        if (t > 6.4 && !S.un) { S.un = true; Au().play('crackle', 0.7); }
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#0b0a0f'; ctx.fillRect(0, 0, 1280, 720);
        label(ctx, 'RESULTS', 640, 120, 50);
        const same = t > 5.2 && t < 6.4;
        for (const s of S.slots) {
          const x = 120 + s.r * 290, h = 440 / s.n, y = 145 + s.i * h + h / 2;
          ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
          ctx.strokeRect(x, y - 17, 240, 34);
          if (s.r < 3) { ctx.beginPath(); ctx.moveTo(x + 240, y); ctx.lineTo(x + 265, y); ctx.lineTo(x + 265, 145 + (s.i >> 1) * (440 / (s.n / 2)) + 220 / (s.n / 2)); ctx.stroke(); }
          let nm;
          if (same) nm = 'ENTROPY';
          else {
            const pick = S.names[Math.floor(hash(s.seed, Math.floor(t * (3 + s.r))) * S.names.length)];
            nm = scramble(pick, t, t > 6.4 ? 0.3 : 0.6, s.seed);
          }
          label(ctx, nm, x + 120, y + 9, 22, same ? '#c8b4ff' : '#ffffff');
        }
        if (same) { ctx.fillStyle = 'rgba(170,120,255,' + 0.25 * (1 - (t - 5.2)) + ')'; ctx.fillRect(0, 0, 1280, 720); }
        crt(ctx);
      },
    },
    {
      dur: 9,
      cap: 'They gave him the Heart of Legends. It wouldn\'t stay a heart while he held it. It was a die, then a clock, then a small bird, then a heart again for a moment. He didn\'t seem to mind.',
      init(S) { S.a = new C.Actor(D, 1.4).at(640, 580, 1).snap(HOLD); S.rib = EK.newRibbons(2); },
      update(S, t, dt) {
        S.a.pose(t < 6.5 ? HOLD : K.shrug, 6); S.a.update(dt);
        EK.stepRibbons(S.rib, dt, 60);
        const form = Math.floor(t / 1.2);
        if (form !== S.form) { S.form = form; Au().play('pop', 0.5); const J = S.a.p.J; EK.chroma((J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) - 40, 10, 200); }
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#1a1622'], [1, '#3d3550']]);
        // the podium
        ctx.fillStyle = '#4a4258'; ctx.fillRect(540, 580, 200, 140); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(540, 580, 200, 140);
        label(ctx, '1', 640, 670, 60);
        ctx.fillStyle = '#2c2638'; ctx.fillRect(0, 640, 540, 80); ctx.fillRect(740, 640, 540, 80);
        EK.drawRibbons(ctx, S.rib, 640, 300, 8, t * 0.4, 0.5, 3, true);
        S.a.draw(ctx);
        const J = S.a.p.J, x = (J.hF.x + J.hB.x) / 2, y = Math.min(J.hF.y, J.hB.y) - 40;
        const form = t < 6.5 ? Math.floor(t / 1.2) % 4 : 0;
        if (form === 0) C.heart(ctx, x, y, 18, t, '170,120,255', 1);
        else if (form === 1) EK.drawDie(ctx, x, y, 20, Math.sin(t * 4) * 0.3, 5, 1);
        else if (form === 2) {
          // a clock that runs backwards
          ctx.save(); ctx.fillStyle = '#f2eefa'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(-t * 8) * 16, y + Math.sin(-t * 8) * 16); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(-t) * 10, y + Math.sin(-t) * 10); ctx.stroke();
          ctx.restore();
        } else {
          // a small bird, flapping
          ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
          const f2 = Math.sin(t * 18) * 12;
          ctx.beginPath(); ctx.moveTo(x - 22, y - f2); ctx.quadraticCurveTo(x - 10, y - 6, x, y); ctx.quadraticCurveTo(x + 10, y - 6, x + 22, y - f2); ctx.stroke();
          ctx.restore();
        }
        C.fx(ctx);
        crt(ctx);
      },
    },
    {
      dur: 11,
      cap: 'Somewhere a long way off, a butterfly flapped its wings. A week later it rained on the other side of the world, exactly where it had always been going to rain. He takes the credit for that sort of thing.',
      init(S) {
        S.a = new C.Actor(D, 1.0).at(760, 420, 1).snap(K.float || K.idle);
        S.rib = EK.newRibbons(3);
        for (let i = 0; i < 400; i++) EK.stepRibbons(S.rib, 1 / 60, 260);
      },
      update(S, t, dt) {
        S.a.pose(t < 4 ? (K.float || K.idle) : t < 6 ? K.reach : K.shrug, 6); S.a.update(dt);
        EK.stepRibbons(S.rib, dt * 0.8, 260);
        if (t > 4 && !S.b) { S.b = true; Au().play('chime', 0.5); }
        if (t > 8.2 && !S.e) { S.e = true; Au().play('crackle', 0.6); }
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#07060c'], [0.7, '#1a1430'], [1, '#2e2050']]);
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        for (let i = 0; i < 80; i++) ctx.fillRect(hash(i, 1) * 1280, hash(i, 2) * 500, 2, 2);
        // the attractor, drawn huge across the sky: it is the shape of a butterfly
        EK.drawRibbons(ctx, S.rib, 640, 330, 13, 0.25 + Math.sin(t * 0.2) * 0.1, 0.9, 4, true);
        // a rooftop
        ctx.fillStyle = '#100e16'; ctx.fillRect(560, 420, 420, 300);
        ctx.fillStyle = '#18151f'; for (let i = 0; i < 4; i++) ctx.fillRect(590 + i * 95, 460, 40, 50);
        ctx.fillStyle = '#0a0910'; ctx.fillRect(0, 560, 560, 160); ctx.fillRect(980, 520, 300, 200);
        S.a.draw(ctx);
        // the butterfly leaves his finger
        if (t > 4) {
          const J = S.a.p.J, u = t - 4;
          const bx = J.hF.x + u * 60 + Math.sin(u * 3) * 30, by = J.hF.y - u * 40 + Math.sin(u * 5) * 12, fl = Math.abs(Math.sin(t * 14));
          ctx.save(); ctx.translate(bx, by);
          for (const sd of [-1, 1]) {
            ctx.fillStyle = sd < 0 ? RED : CYAN;
            ctx.beginPath(); ctx.ellipse(sd * 8 * fl, -4, 9 * fl + 2, 7, sd * 0.5, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.ellipse(sd * 6 * fl, 6, 6 * fl + 1.5, 5, -sd * 0.4, 0, TAU); ctx.fill();
          }
          ctx.fillStyle = '#ffffff'; ctx.fillRect(-1.5, -8, 3, 16);
          ctx.restore();
        }
        C.fx(ctx);
        crt(ctx);
        const k = U.clamp((t - 8.2) / 0.6, 0, 1);
        if (k > 0) {
          snow(ctx, t, k * 0.9, 0, 0, 1280, 720);
          label(ctx, scramble('THE END', t, U.clamp((t - 8.8) / 1.2, 0, 1), 5), 640, 390, 90);
        }
      },
    },
  ];

  D.ending = { id: 'entropy', title: 'Noise', def: D, music: 'ending', shots };
})();
