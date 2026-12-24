/* Stick Legends — OBELUS champion ending: "One Word" (they give him the book to write his name in, and he finds that he'd sooner write something else) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, OB = SL.Obelus, S = SL.Story, INK = SL.INK, sin = Math.sin, E = U.ease, rnd = SL.Doodle.rnd, GY = 562; if (!OB || !OB.def || !S || !C) return;
  const Au = () => SL.Audio, D = OB.def, K = OB.K, B = OB.PAL, P = SL.P, { line, poly, disc, pen } = S, FELL = (n) => n + 'px ' + S.FONTS.FELL, NOTE = 'italic 30px ' + S.FONTS.FELL, SIC = S.def('sic'), Q = S.sicPoses || {}, back = E.outBack;
  const DESK = P(0.16, 0.24, 0.95, 0.75, -0.3, 0.5, 0.14, -0.08, -0.18, -0.08, 0, 0, 0, 0.1), DOWN = P(0.62, 0.42, 1.05, 0.6, 0.8, 0.5, 1.5, -1.55, 0.2, -1.45, 0, 0, 26, 0.5), SIT = P(-0.02, 0.2, 0.7, 1.0, 0.45, 0.8, 1.45, -1.5, 1.1, -1.62, 0, 0, 40, -0.6), PAT = P(0.18, 0.34, 1.12, 0.3, 0.3, 0.8, 1.45, -1.5, 1.1, -1.62, 0, 0, 40, -0.6);

  const NAMES = []; { const r = U.rng(31); SL.Roster.forEach((d) => { if (d !== D) NAMES.push([d.name, r(), r(), d]); }); }
  /** the page they're all on: everybody who fought in it, in pencil, and room at the foot */
  function paper(ctx, t, o) {
    o = o || {}; ctx.fillStyle = '#fffdf4'; ctx.fillRect(-400, -400, 2080, 1520); for (let y = 66; y < GY - 20; y += 46) line(ctx, [-400, y, 1680, y + 2], 1.6, B.rule); line(ctx, [150, -400, 146, 1100], 2.6, 'rgba(211,16,28,0.4)');
    ctx.textAlign = 'left'; ctx.font = FELL(30); ctx.fillStyle = 'rgba(28,27,31,' + (o.names || 0.13) + ')'; let x = 182, y = 58; for (const [n, a, b, d] of NAMES) { if (SL.Unlocks && SL.Unlocks.isLocked(d)) continue; const w = ctx.measureText(n).width; if (x + w > 1230) { x = 182 + a * 26; y += 46; } if (y > GY - 70) break; ctx.fillText(n, x, y + b * 3); x += w + 34; } void t;
  }
  /** the rule at the foot of a page, which everything that's been taken out is under */
  const foot = (ctx, k) => { line(ctx, [150, GY, U.lerp(150, 1130, k === undefined ? 1 : k), GY + 1], 4, INK); };
  /** a word, written on in ink: k 0..1, and struck out by itself: z 0..1 */
  function word(ctx, s, x, y, size, k, z, a) { if (k <= 0) return; ctx.save(); ctx.font = FELL(size); ctx.textAlign = 'left'; const w = ctx.measureText(s).width; ctx.save(); ctx.beginPath(); ctx.rect(x - 6, y - size, (w + 14) * k, size * 1.5); ctx.clip(); ctx.globalAlpha = (a === undefined ? 1 : a) * (1 - 0.55 * z); ctx.fillStyle = INK; ctx.fillText(s, x, y); ctx.restore(); if (z > 0) line(ctx, [x - 9, y - size * 0.24, U.lerp(x - 9, x + w + 11, E.out(z)), y - size * 0.24 - 5 * z], size * 0.13, B.red); ctx.restore(); return w; }
  /** his brother's collar, and the tag on it */
  function collar(ctx, x, y, s, sw, txt, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const [w, c] of [[17, INK], [10, B.red]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, 62, 27, 0, 0, 7); ctx.stroke(); } ctx.fillStyle = B.band; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(-48, -26, 18, 20); ctx.fill(); ctx.stroke();
    ctx.translate(0, 32); ctx.rotate(sw || 0); pen(ctx, 5, INK); ctx.beginPath(); ctx.arc(0, 4, 7, 0, 7); ctx.stroke(); disc(ctx, 0, 40, 32, B.tag, 4.5, INK); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 40, 24, 3.5, 4.7); ctx.stroke(); if (txt && k > 0) word(ctx, txt, -23.5, 47, 23, k, 0); ctx.restore();
  }
  const him = (Z, x, f, pose, sc) => { Z.o = new C.Actor(D, sc || 1.55).at(x, GY, f).snap(pose); Z.o.update(0); return Z.o; };
  const once = (Z, id, on, fn) => { if (on && !(Z.did || (Z.did = {}))[id]) { Z.did[id] = 1; fn(); } };
  const scratch = (Z, t, on) => { if (on && Math.floor(t * 13) !== Z.sc) { Z.sc = Math.floor(t * 13); Au().play('slice', 0.16, U.rand(1.6, 2.1)); } };
  const TRY = [['Obelus', 420, 206, 1.0], ['The winner', 640, 298, 2.5], ['Me', 500, 390, 3.8], ['I was h', 720, 436, 4.8]];

  const shots = [
    {
      dur: 7, cap: 'OBELUS won. So they opened the book at a clean page, and asked him to write his name in it.',
      init(Z) { him(Z, 330, 1, K.idle); Au().play('chime', 0.5); },
      update(Z, t, dt) { const a = Z.o; if (t < 2.6) { a.walk(dt, 112); } else a.breathe(t < 4.2 ? K.look : DESK, t, 0.8); a.update(dt); },
      draw(ctx, Z, t) {
        paper(ctx, t, { names: 0.11 }); foot(ctx, E.out(U.clamp(t / 1.2, 0, 1))); const X = 865, Y = GY; // the lectern, and the book on it
        poly(ctx, [X - 16, Y - 150, X + 16, Y - 150, X + 24, Y, X - 24, Y], '#8d5a34', 5, INK); poly(ctx, [X - 62, Y, X + 62, Y, X + 46, Y - 18, X - 46, Y - 18], '#6e4224', 5, INK); ctx.save(); ctx.translate(X, Y - 168); ctx.rotate(-0.16); poly(ctx, [-112, 10, 112, 10, 112, 26, -112, 26], B.red, 5, INK); for (const s of [-1, 1]) { ctx.fillStyle = '#fffef9'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(s * 40, -26, s * 106, -8); ctx.lineTo(s * 106, 12); ctx.quadraticCurveTo(s * 40, -8, 0, 14); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); Z.o.draw(ctx); C.fx(ctx);
      },
    },
    {
      dur: 8, cap: 'It didn\'t go very well. The pen has only ever learned to do one thing.', fadeIn: 0.4,
      init(Z) { Z.k = 0; },
      update(Z, t) { TRY.forEach(([w, , , t0], i) => { scratch(Z, t, t > t0 && t < t0 + 0.55); once(Z, 'z' + i, t > t0 + (i === 3 ? 0.5 : 0.85), () => { Au().play('slice', 0.9, 0.8); Au().play('thunk', 0.5); void w; }); }); },
      draw(ctx, Z, t) {
        ctx.save(); const j = TRY.reduce((a, q, i) => { const u = t - q[3] - (i === 3 ? 0.5 : 0.85); return u > 0 && u < 0.25 ? 1 - u / 0.25 : a; }, 0); C.cam(ctx, 640 + 4 * j * sin(t * 90), 330, 1.18 + 0.012 * t); paper(ctx, t, { names: 0.07 }); let nx = 1010, ny = 560;
        TRY.forEach(([s, x, y, t0], i) => { const d = i === 3 ? 0.5 : 0.85, k = U.clamp((t - t0) / (d - 0.25), 0, 1), z = U.clamp((t - t0 - d) / 0.12, 0, 1), sz = 62, w = word(ctx, s, x, y, sz, k, z) || 0; if (t > t0 - 0.3) { if (k < 1) { nx = x + w * k + 4; ny = y - 6 + 7 * sin(t * 50); } else { nx = x + w * U.lerp(1, 1.06, z) + 14; ny = y - 12; } } });
        // his hand, and the pen in it
        Z.x = U.lerp(Z.x === undefined ? nx : Z.x, nx, 0.35); Z.y = U.lerp(Z.y === undefined ? ny : Z.y, ny, 0.35); ctx.translate(Z.x, Z.y); ctx.rotate(0.82 + 0.05 * sin(t * 3)); const s = 1; line(ctx, [116, 12, 236, 60, 420, 40], 52 * s, INK); line(ctx, [116, 12, 236, 60, 420, 40], 42 * s, '#fffdf4'); for (let q = 0; q < 3; q++) line(ctx, [250 + q * 40, 42, 266 + q * 40, 70], 3, 'rgba(70,66,74,0.5)'); poly(ctx, [54, -13, 330, -9, 330, 9, 54, 13], B.shaft, 5, INK); poly(ctx, [42, -15, 66, -16, 66, 16, 42, 15], B.band, 4.5, INK); poly(ctx, [0, 0, 44, -13, 50, 0, 44, 13], B.red, 4.5, INK); line(ctx, [8, 0, 34, 0], 2.4, INK); for (let q = 0; q < 4; q++) { const a = 92 + q * 17; line(ctx, [a, -15, a + 9, 16], 19, INK); line(ctx, [a, -15, a + 9, 16], 12, '#ffffff'); } ctx.restore();
      },
    },
    {
      dur: 8, cap: 'So he turned to the very first page, where somebody had once been written down wrong. And he tried one more word.', fadeIn: 0.4,
      init(Z) { Z.sw = 0; Z.v = 0; },
      update(Z, t, dt) { scratch(Z, t, t > 2.4 && t < 4.2); Z.v += (-Z.sw * 90 - Z.v * 2.2) * dt; Z.sw += Z.v * dt; once(Z, 'j', t > 6.1, () => { Z.v = 3.4; Au().play('chime', 0.6, 2.4); setTimeout(() => Au().play('chime', 0.45, 2.7), 120); }); once(Z, 'g', t > 5.0, () => Au().play('chime', 0.5, 0.8)); },
      draw(ctx, Z, t) {
        ctx.save(); C.cam(ctx, 640, 374, 0.98 + 0.01 * t); paper(ctx, t, { names: 0.05 }); C.bloom(ctx, 640, 380, 300, '255,217,90', 0.45 * U.clamp((t - 4.3) / 1.2, 0, 1)); const k = U.clamp((t - 2.4) / 1.8, 0, 1); collar(ctx, 640, 220, 3.3, Z.sw, 'good', k);
        // the red line that always comes. It thinks about it
        const q = U.clamp((t - 4.35) / 0.35, 0, 1), z = U.clamp((t - 5.0) / 0.6, 0, 1); if (q > 0 && z < 1) { const x = 640 - 66 - 34; line(ctx, [x - 210, 470 - 4, U.lerp(x - 210, x, E.out(q)), 470 - 6], 9 * (1 - z), B.red); }
        if (t < 4.7) { const nx = 640 - 72 + 138 * k, ny = 470 + (k > 0 && k < 1 ? 7 * sin(t * 46) : -4) + 300 * E.out(1 - U.clamp((t - 1.5) / 0.7, 0, 1)) + 60 * U.clamp((t - 4.25) / 0.4, 0, 1); ctx.translate(nx, ny); ctx.rotate(0.95); poly(ctx, [54, -13, 420, -9, 420, 9, 54, 13], B.shaft, 5, INK); poly(ctx, [42, -15, 66, -16, 66, 16, 42, 15], B.band, 4.5, INK); poly(ctx, [0, 0, 44, -13, 50, 0, 44, 13], B.red, 4.5, INK); line(ctx, [8, 0, 34, 0], 2.4, INK); } ctx.restore();
      },
    },
    {
      dur: 8.5, cap: 'He put it down at the foot of the page, where the notes go. And he waited. He\'s very good at waiting.', fadeIn: 0.4,
      init(Z) { him(Z, 470, 1, K.away); if (SIC) Z.d = new C.Actor(SIC, 1.5).at(860, GY, -1).snap(Q.sit || SL.POSES.kneel); Z.a = 0; Z.sw = 0; },
      update(Z, t, dt) {
        const a = Z.o; a.breathe(t < 1.7 ? DOWN : t < 3.2 ? K.away : t < 5.4 ? SIT : t < 6.4 ? SIT : PAT, t, 0.7); a.update(dt); if (!Z.d) return; Z.a = U.clamp((t - 4.0) / 1.5, 0, 1); Z.d.x = 860 - 190 * E.inOut(U.clamp((t - 5.2) / 1.1, 0, 1)); Z.d.alpha = Z.a; Z.d.breathe(t > 5.2 && t < 6.3 ? (Q.prowl || Q.heel) : t > 6.3 ? (Q.sit || Q.heel) : Q.sit, t * 1.4, 1.2); Z.d.update(dt); once(Z, 'n', t > 4.0, () => { Au().play('chime', 0.6, 1.8); }); if (t > 5.2 && t < 6.3 && Math.floor(t * 7) !== Z.st) { Z.st = Math.floor(t * 7); Au().play('chime', 0.22, 2.3 + (Z.st % 2) * 0.3); }
        if (t > 4 && t < 5.5 && Math.random() < dt * 30) FX.add({ type: 'mote', x: 860 + U.rand(-60, 60), y: GY - U.rand(0, 120), vy: -U.rand(20, 80), vx: 0, life: 1, size: 4, size1: 0, color: '211,16,28', add: false });
      },
      draw(ctx, Z, t) {
        ctx.save(); C.cam(ctx, 660, U.lerp(345, 446, E.inOut(U.clamp(t / 3, 0, 1))), U.lerp(1, 1.24, E.inOut(U.clamp(t / 4, 0, 1)))); paper(ctx, t, { names: 0.16 }); foot(ctx);
        if (Z.a < 1) collar(ctx, 700, GY - 34, 0.42 * (1 - Z.a * 0.4), 0, 'good', 1); if (Z.d && Z.a > 0) Z.d.draw(ctx); Z.o.draw(ctx); C.fx(ctx); ctx.restore();
      },
    },
    {
      dur: 8, cap: 'He never did put his name in the book. If you want him he\'s further down.', fadeIn: 0.5,
      init(Z) { him(Z, 960, 1, SIT, 1.35); if (SIC) Z.d = new C.Actor(SIC, 1.3).at(1090, GY, -1).snap(Q.sit || SL.POSES.kneel); Z.n = 0; },
      update(Z, t, dt) { const a = Z.o; a.breathe(((t * 0.35) % 1) < 0.5 ? PAT : SIT, t, 0.8); a.update(dt); if (Z.d) { Z.d.breathe(Q.sit, t * 1.4, 1.2); Z.d.update(dt); } once(Z, 'c', t > 2.6, () => Au().play('chime', 0.7, 0.8)); scratch(Z, t, t > 2.8 && t < 4.4); once(Z, 'j', t > 5.4, () => { Au().play('chime', 0.4, 2.4); setTimeout(() => Au().play('chime', 0.35, 2.7), 120); }); },
      draw(ctx, Z, t) {
        paper(ctx, t, { names: U.lerp(0.16, 0.55, E.inOut(U.clamp(t / 3, 0, 1))) }); foot(ctx); if (Z.d) Z.d.draw(ctx); Z.o.draw(ctx); const s = 'Good boy.', k = U.clamp((t - 2.8) / 1.4, 0, 1); if (t > 2.6) OB.dagger(ctx, 190, GY + 50, 40 * back(U.clamp((t - 2.6) / 0.2, 0, 1)), B.red, 0, 3.4); if (k > 0) { ctx.font = NOTE; ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.fillText(s.slice(0, Math.ceil(s.length * k)), 214, GY + 42); } C.fx(ctx);
      },
    },
  ];
  D.ending = { id: 'obelus', title: 'One Word', def: D, music: 'ending', shots };
  void rnd;
})();
