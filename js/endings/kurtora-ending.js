/* Stick Legends — KURTORA champion ending: "One Stitch" (she goes home, which is the sky, and something on the other side of it knocks) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, KZ = SL.Kurtora, INK = SL.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos; if (!KZ || !KZ.play) return;
  const Au = () => SL.Audio, D = KZ.play, K = KZ.K, Q = KZ.kit, P = SL.P, V = KZ.C, GY = 562, SX = 640, SY = 190, EN = SL.Roster.find((d) => d.id === 'entropy');
  const LEAN = P(-0.05, 0.3, 0.95, 2.15, 0.25, 1.5, 1.5, -1.45, 1.3, -1.6), LOOKUP = P(-0.12, -0.55, 0.3, 1.6, -0.45, 1.5, 0.14, -0.1, -0.16, -0.12), JUMP = P(-0.3, -0.1, 1.7, 1.5, 1.2, 1.9, 0.5, -0.9, 0.1, -1.0), WORK = P(-0.08, -0.5, 2.5, 0.55, 2.15, 0.85, 0.16, -0.12, -0.2, -0.16);

  const STARS = []; { const r = U.rng(12); for (let i = 0; i < 150; i++) STARS.push([r() * 1280, r() * 560, 0.7 + r() * 1.7, r() * 6]); }
  function night(ctx, t, warm) {
    const g = ctx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#120a2a'); g.addColorStop(0.65, '#2d1660'); g.addColorStop(1, '#6a3aa8'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#ffffff'; for (const s of STARS) { ctx.globalAlpha = 0.35 + 0.5 * Math.abs(sin(t * 0.9 + s[3])); ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; if (warm) C.bloom(ctx, SX, SY + 30, 420, '255,150,225', warm);
    // what's left of the court: broken columns, and a floor somebody has swept
    for (const [x, h, w, c] of [[90, 270, 46, '#1f1145'], [250, 150, 40, '#24144f'], [1010, 200, 42, '#24144f'], [1170, 320, 50, '#1f1145']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w / 2, GY); ctx.lineTo(x - w / 2, GY - h); ctx.lineTo(x - w * 0.12, GY - h - 16); ctx.lineTo(x + w * 0.1, GY - h + 8); ctx.lineTo(x + w / 2, GY - h - 7); ctx.lineTo(x + w / 2, GY); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(160,107,255,0.4)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillRect(x - w * 0.75, GY - 14, w * 1.5, 14); }
    const f = ctx.createLinearGradient(0, GY, 0, 720); f.addColorStop(0, '#2a1458'); f.addColorStop(1, '#120a2a'); ctx.fillStyle = f; ctx.fillRect(0, GY, 1280, 120); ctx.fillStyle = V.rim; ctx.fillRect(0, GY - 2, 1280, 3);
  }
  /** the mended place: a scar with thread across it. gap 0..1: how far one stitch has been let out in the middle, and what's looking through it */
  function seam(ctx, t, gap, o) {
    o = o || {}; const W = 820, at = (u) => [SX + (u - 0.5) * W, SY + 26 * sin(u * 7) - 30 * (u - 0.5)], G = gap || 0; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
    if (o.knock > 0.01) C.bloom(ctx, SX, SY, 260 * o.knock + 60, V.prgb, 0.8 * o.knock);
    for (const [w, c] of [[15, '#0b0812'], [5, '#8a45f2']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 40; i++) ctx.lineTo(...at(i / 40)); ctx.stroke(); }
    if (G > 0.01) { ctx.save(); ctx.translate(SX, SY + 5); const rx = 104, ry = 54 * G; ctx.beginPath(); ctx.moveTo(-rx, 0); ctx.quadraticCurveTo(0, -ry * 2, rx, 0); ctx.quadraticCurveTo(0, ry * 2, -rx, 0); ctx.closePath(); ctx.fillStyle = '#0b0812'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = V.pink; ctx.stroke(); ctx.save(); ctx.clip(); if (o.eye > 0.02) Q.it(ctx, 0, 2, 54, t, o.eye, o.look || 0); ctx.restore(); ctx.restore(); }
    for (let i = 0; i < 21; i++) { const u = (i + 0.5) / 21; if (G > 0.01 && Math.abs(u - 0.5) < 0.13) continue; const [x, y] = at(u), z = i % 2 ? 1 : -1; for (const [w, c] of [[7, '#0b0812'], [3.2, i % 3 ? '#ffffff' : '#ffc4ee']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - 9 * z, y - 19); ctx.lineTo(x + 9 * z, y + 19); ctx.stroke(); } } ctx.restore();
  }
  const her = (S, x, f, pose, sc) => { S.k = new C.Actor(D, sc || 1.5).at(x, GY, f).snap(pose); S.k.update(0); return S.k; };
  /** a knock: a glow, a thump, and dust off the stitches */
  function knock(S, t, times) { S.kn = Math.max(0, (S.kn || 0) - 0.05); for (const x of times) if (t >= x && !(S.did || (S.did = {}))[x]) { S.did[x] = 1; S.kn = 1; Au().play('thunk', 1); for (let i = 0; i < 10; i++) FX.add({ type: 'mote', x: SX + U.rand(-260, 260), y: SY + U.rand(-10, 20), vy: U.rand(20, 120), vx: U.rand(-20, 20), life: 0.9, size: U.rand(3, 6), color: i % 2 ? V.prgb : V.lrgb, add: false }); } return S.kn; }

  const shots = [
    {
      dur: 7, cap: 'KURTORA won. Then she went home, which was the sky, and checked the stitches. Every one of them had held.',
      init(S) { her(S, 250, 1, K.idle); Au().play('chime', 0.5); },
      update(S, t, dt) { const a = S.k; if (t < 3) { a.x += 128 * dt; a.pose(K.glide, 9); a.y = GY - 9 - 3 * sin(t * 4); a.grounded = false; a.p.fx.flare = 0.3; } else { a.y = U.damp(a.y, GY, 6, dt); a.breathe(LOOKUP, t, 1); } a.update(dt); },
      draw(ctx, S, t) { night(ctx, t); seam(ctx, t); S.k.draw(ctx); C.fx(ctx); },
    },
    {
      dur: 7.5, cap: 'And then something on the other side of it knocked. It had been knocking since before there was a floor. In all that time, nobody had ever asked it what it wanted.',
      init(S) { her(S, 634, 1, LOOKUP); },
      update(S, t, dt) { knock(S, t, [1.0, 1.45, 3.6, 4.05]); const a = S.k, j = t > 1.0 && t < 2.4; if (j) { const u = U.clamp((t - 1.0) / 0.5, 0, 1); a.y = GY - 50 * sin(u * Math.PI); a.pose(JUMP, 24); a.p.fx.flare = 1; a.p.fx.rage = 1; } else { a.y = GY; a.breathe(t < 1 ? LOOKUP : t < 3.6 ? K.fist : LOOKUP, t, 1); a.p.fx.flare = 0; } a.update(dt); },
      draw(ctx, S, t) { night(ctx, t); ctx.save(); if (S.kn > 0) ctx.translate(sin(t * 80) * 4 * S.kn, 0); seam(ctx, t, 0, { knock: S.kn }); ctx.restore(); S.k.draw(ctx); C.fx(ctx); },
    },
    {
      dur: 8, cap: 'So she undid one stitch. Just the one. And asked.', fadeIn: 0.4,
      init(S) { her(S, 640, 1, WORK, 1.5); S.k.y = 470; S.k.grounded = false; },
      update(S, t, dt) { const a = S.k; a.y = 470 + 6 * sin(t * 1.8); a.x = U.damp(a.x, t > 3.4 ? 500 : 600, 2, dt); a.p.fx.hand = t < 3 ? 0.8 : 0.2; a.breathe(t < 3 ? WORK : LOOKUP, t, 1); a.update(dt); if (t > 2.3 && !S.sn) { S.sn = 1; Au().play('snap', 0.8); Au().play('tinkle', 0.6, 5); Q.pop(SX, SY + 6, 12, 260); } if (t > 3.6 && !S.op) { S.op = 1; Au().play('rumble', 0.4); } S.g = U.ease.inOut(U.clamp((t - 2.4) / 1.4, 0, 1)); S.e = U.clamp((t - 3.6) / 1.2, 0, 1); },
      draw(ctx, S, t) { ctx.save(); C.cam(ctx, 610, 320, 1.5 + t * 0.02); night(ctx, t, 0.4 * (S.e || 0)); const bl = t > 5.6 && t < 5.75 ? 0.15 : 1; seam(ctx, t, S.g || 0, { eye: (S.e || 0) * bl, look: -0.32 * U.clamp((t - 4.4) / 0.8, 0, 1) }); S.k.draw(ctx); C.fx(ctx); ctx.restore(); },
    },
    {
      dur: 9, cap: 'It only wanted to see what all the noise was.',
      init(S) { her(S, 870, -1, K.sit, 1.35); S.k.p.fx.throne = 1; if (EN) { S.e = new C.Actor(EN, 1.35).at(330, GY, 1).snap(EN.K && EN.K.idle || SL.POSES.idle); } S.j = 0; },
      update(S, t, dt) { const a = S.k; a.p.fx.throne = 1; a.breathe(t < 5 ? K.sit : LEAN, t, 0.8); a.update(dt); if (S.e) { SL.copyPose(S.e.tmp, SL.POSES.idle); S.e.tmp[2] = 1.5 + 0.5 * sin(t * 9); S.e.tmp[3] = 0.9; S.e.tmp[4] = 1.5 + 0.5 * sin(t * 9 + 3.1); S.e.tmp[5] = 0.9; S.e.p.set(S.e.tmp, 30); S.e.update(dt); } const n = Math.floor(t / 0.42); if (n !== S.n) { S.n = n; Au().play(['clack', 'tinkle', 'thunk', 'clack'][n % 4], 0.35, n % 8); } },
      draw(ctx, S, t) {
        night(ctx, t, 0.5); const q = (t * 0.32) % 1, jx = -0.55; seam(ctx, t, 1, { eye: 1 * (((t * 0.4) % 1) < 0.05 ? 0.15 : 1), look: jx + 0.12 * sin(t * 4.6) }); if (S.e) {
          S.e.draw(ctx); // everything he owns, up in the air and round again
          const x0 = 330 + 40; for (let i = 0; i < 6; i++) { const u = (q * 3 + i / 6) % 1, x = x0 + cos(Math.PI * (1 - u)) * 78, y = GY - 150 - sin(Math.PI * u) * 190; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 4 + i); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillStyle = ['#ff5a6a', '#ffd23f', '#3ddc84', '#4cc9f0', '#ff8fd8', '#f4f1e8'][i]; ctx.beginPath(); if (i % 3 === 0) ctx.rect(-13, -13, 26, 26); else if (i % 3 === 1) ctx.arc(0, 0, 14, 0, TAU); else { ctx.moveTo(0, -16); ctx.lineTo(15, 11); ctx.lineTo(-15, 11); ctx.closePath(); } ctx.stroke(); ctx.fill(); ctx.restore(); }
        } S.k.draw(ctx); C.fx(ctx);
      },
    },
    {
      dur: 8, cap: 'So now it watches. She keeps a chair under the gap, in case it has any questions. It has so many questions.',
      init(S) { her(S, 662, 1, LEAN, 1.75); S.k.p.fx.throne = 1; S.bub = []; },
      update(S, t, dt) { const a = S.k; a.p.fx.throne = 1; a.breathe(LEAN, t * 0.7, 0.8); a.p.fx.held = 0; a.update(dt); if (Math.floor(t / 0.7) !== S.n && t > 1) { S.n = Math.floor(t / 0.7); S.bub.push({ t: 0, x: SX + U.rand(-90, 90), s: U.rand(26, 46), r: U.rand(-0.3, 0.3) }); Au().play('tinkle', 0.35, S.n % 9); } for (const b of S.bub) b.t += dt; },
      draw(ctx, S, t) {
        ctx.save(); C.cam(ctx, 640, 350, 1.06); night(ctx, t, 0.6); seam(ctx, t, 1, { eye: ((t * 0.31) % 1) < 0.05 ? 0.15 : 0.85, look: 0.05 * sin(t) }); S.k.draw(ctx); ctx.textAlign = 'center'; for (const b of S.bub) { const a = Math.min(1, b.t * 4) * (1 - U.clamp((b.t - 1.4) / 0.7, 0, 1)); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.translate(b.x + 14 * sin(b.t * 3 + b.r * 9), SY + 60 + b.t * 46); ctx.rotate(b.r); ctx.font = '900 ' + b.s + 'px ' + SL.UI.FONT; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0); ctx.fillStyle = S.bub.indexOf(b) % 2 ? '#ff9ae4' : '#ffffff'; ctx.fillText('?', 0, 0); ctx.restore(); } C.fx(ctx); ctx.restore();
      },
    },
  ];
  D.ending = { id: 'kurtora', title: 'One Stitch', def: D, music: 'ending', shots };
})();
