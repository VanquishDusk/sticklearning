/* BIT champion ending: "Player One" (OVERHAUL: goes with bit.js) */
(function () {
  'use strict';
  const SL = window.SL, KIT = SL.BitKit;
  if (!KIT || !SL.Cine) return;
  const U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P, PO = SL.POSES, INK = SL.INK, TAU = Math.PI * 2;
  const Au = () => SL.Audio;
  const { BIT: D, BASE: B, K, S8, TILES, put, write, show, frame, shards, hard, sprite } = KIT;
  const GY = 556, [K0, R0, G0, W0] = B.c;
  const ink = (ctx, w) => { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; };
  const TWO = Object.assign({}, D, { BT: { id: 'p2', c: [K0, G0, R0, W0], rgb: [B.rgb[0], B.rgb[2], B.rgb[1], B.rgb[3]] } });

  // ---------------- the little screen: 160 by 120 ----------------
  const SW = 160, SH = 120, SX = 486, SY = 246, SS = 1.75;
  let cv = null, g = null;
  /** paint the picture on the television. fn(g) draws it, at one pixel to the pixel */
  function screen(ctx, fn) {
    if (!cv) { cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; g = cv.getContext('2d'); g.imageSmoothingEnabled = false; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = K0; g.fillRect(0, 0, SW, SH); if (fn) fn(g);
    hard(ctx, () => ctx.drawImage(cv, SX, SY, SW * SS, SH * SS));
    ctx.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 0; y < SH; y += 2) ctx.fillRect(SX, SY + y * SS, SW * SS, SS * 0.7);
  }
  /** the stage he's been on all this time. s: how far along; gaps: where the floor isn't */
  function stage(g, s, gaps) {
    for (let i = 0; i < 26; i++) { g.fillStyle = B.c[i % 4 ? 3 : 2]; g.fillRect((((i * 47 - s * 0.2) % 168) + 168) % 168, (i * 31) % 70, 1, 1); }
    for (let i = 0; i < 5; i++) { const x = (((i * 58 - s * 0.45) % 260) + 260) % 260 - 60; g.fillStyle = R0; const h = 24 + (i % 3) * 8; for (let r = 0; r < h; r += 4) g.fillRect(Math.round(x) + r, 96 - r - 4, h * 2 - r * 2, 4); }
    const c0 = Math.floor(s / 8); for (let i = -1; i < 22; i++) { const c = c0 + i, q = c * 8; if (gaps.some((w) => q >= w[0] && q < w[1])) continue; for (let r = 0; r < 3; r++) put(g, TILES[r ? 0 : 1], B, Math.round(q - s), 96 + r * 8, { p: 1, ax: 0, ay: 0 }); }
  }
  const little = (def) => { const p = new SL.Puppet(def || D, 1), tmp = new Array(SL.NP).fill(0); return { p, ph: 0, x: 50, y: 96, f: 1, run(dt, v) { this.ph += dt * (v || 15); SL.runPose(tmp, this.ph, 1); p.set(tmp, 70); }, pose(q, k) { p.set(q, k || 20); }, tick(dt, air) { p.place(0, 0, this.f, !air); p.update(dt); }, draw(g) { show(g, frame(p), Math.round(this.x), Math.round(this.y), 1); } }; };

  // ---------------- the attic ----------------
  /** o: on (the glow), scr (what's showing), lamp (how much light comes up the hatch), dust */
  function attic(ctx, t, o) {
    ctx.fillStyle = '#1f1517'; ctx.fillRect(-900, -600, 3400, 1500);
    // boards, beams, a round window with the moon in it
    ctx.fillStyle = '#2a1c1d'; for (let i = 0; i < 24; i++) if (i % 2) ctx.fillRect(-300 + i * 86, -200, 84, GY + 200);
    ctx.fillStyle = '#e9e2cf'; ctx.beginPath(); ctx.arc(196, 210, 78, 0, TAU); ctx.fill(); ctx.fillStyle = '#26304a'; ctx.beginPath(); ctx.arc(196, 210, 68, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(214, 196, 26, 0, TAU); ctx.fill(); ctx.fillStyle = '#26304a'; ctx.beginPath(); ctx.arc(226, 190, 22, 0, TAU); ctx.fill(); ctx.fillStyle = '#e9e2cf'; ctx.fillRect(192, 138, 8, 144); ctx.fillRect(124, 206, 144, 8);
    ctx.fillStyle = '#3b2627'; ink(ctx, 4); for (const f of [-1, 1]) { ctx.beginPath(); ctx.moveTo(640, -60); ctx.lineTo(640 + f * 60, -60); ctx.lineTo(640 + f * 820, 420); ctx.lineTo(640 + f * 820, 480); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#35221f'; ctx.fillRect(-900, GY, 3400, 500); ctx.fillStyle = '#48302a'; ctx.fillRect(-900, GY, 3400, 9); ctx.fillStyle = INK; ctx.fillRect(-900, GY - 2, 3400, 4); ctx.fillStyle = '#2a1a18'; for (let i = 0; i < 16; i++) ctx.fillRect(-500 + i * 150, GY + 10, 4, 400);
    // things nobody needs
    ink(ctx, 4); for (const [x, w, h, c] of [[60, 130, 96, '#6d4a34'], [84, 92, 70, '#7d573c'], [290, 104, 78, '#5d3f30'], [1010, 120, 88, '#6d4a34']]) { const y = c === '#7d573c' ? GY - 96 : GY; ctx.fillStyle = c; ctx.beginPath(); ctx.rect(x, y - h, w, h); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c9a26a'; ctx.fillRect(x + w / 2 - 8, y - h + 2, 16, h - 4); }
    if (o.on) { const r = ctx.createRadialGradient(640, 350, 40, 640, 350, 560); r.addColorStop(0, 'rgba(255,226,170,' + 0.34 * o.on + ')'); r.addColorStop(1, 'rgba(255,226,170,0)'); ctx.fillStyle = r; ctx.fillRect(0, -300, 1280, 1200); }
    // the hatch
    ctx.fillStyle = '#120c0d'; ctx.fillRect(1150, GY - 3, 128, 12); if (o.lamp) { ctx.fillStyle = 'rgba(255,224,150,' + 0.5 * o.lamp + ')'; ctx.beginPath(); ctx.moveTo(1154, GY); ctx.lineTo(1274, GY); ctx.lineTo(1360, -100); ctx.lineTo(1060, -100); ctx.fill(); ctx.fillStyle = '#ffe7a8'; ctx.fillRect(1152, GY - 2, 124, 10); }
    // the television on its crate
    ink(ctx, 5); ctx.fillStyle = '#6d4a34'; ctx.beginPath(); ctx.rect(474, 492, 352, 64); ctx.fill(); ctx.stroke(); ctx.lineWidth = 3; for (const x of [560, 650, 740]) { ctx.beginPath(); ctx.moveTo(x, 494); ctx.lineTo(x, 554); ctx.stroke(); }
    ink(ctx, 6); ctx.beginPath(); ctx.moveTo(640, 216); ctx.lineTo(566, 112); ctx.moveTo(652, 216); ctx.lineTo(748, 120); ctx.stroke(); ctx.fillStyle = '#d8cfc0'; for (const [x, y] of [[566, 112], [748, 120]]) { ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); }
    ink(ctx, 6); ctx.fillStyle = '#7b4a33'; ctx.beginPath(); ctx.roundRect(450, 212, 400, 284, 18); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#935c40'; ctx.beginPath(); ctx.roundRect(458, 219, 384, 14, 7); ctx.fill();
    ctx.fillStyle = '#141014'; ctx.beginPath(); ctx.roundRect(SX - 14, SY - 14, SW * SS + 28, SH * SS + 28, 16); ctx.fill();
    ink(ctx, 4); ctx.fillStyle = '#d8cfc0'; for (const y of [270, 326]) { ctx.beginPath(); ctx.arc(812, y, 15, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(812, y); ctx.lineTo(812 + Math.cos(y) * 11, y + Math.sin(y) * 11); ctx.stroke(); } ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(800, 376 + i * 14); ctx.lineTo(826, 376 + i * 14); ctx.stroke(); }
    screen(ctx, o.scr); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(SX, SY); ctx.lineTo(SX + 150, SY); ctx.lineTo(SX + 60, SY + 210); ctx.lineTo(SX, SY + 210); ctx.fill();
    // the box it plugs into, and two pads
    ink(ctx, 4); ctx.beginPath(); ctx.moveTo(400, 538); ctx.bezierCurveTo(430, 500, 440, 556, 474, 530); ctx.stroke(); ctx.fillStyle = '#d8cfc0'; ctx.beginPath(); ctx.roundRect(296 + 20, 518, 92, 38, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = R0; ctx.fillRect(320, 540, 84, 8); ctx.fillStyle = '#6f675e'; ctx.fillRect(330, 522, 56, 7);
    if (!o.noCart) put(ctx, KIT.CART, B, 358, 526, { p: 3.5 });
    if (o.dust > 0) { ctx.globalAlpha = o.dust; ctx.fillStyle = '#b9ab98'; ctx.beginPath(); ctx.moveTo(446, 212); for (let i = 0; i <= 16; i++) ctx.lineTo(446 + i * 25.5, 204 - Math.abs(Math.sin(i * 2.1)) * 9); ctx.lineTo(854, 214); ctx.closePath(); ctx.fill(); ctx.fillRect(316, 512, 92, 6); ctx.globalAlpha = 1; }
    // motes
    ctx.fillStyle = 'rgba(255,236,200,0.5)'; for (let i = 0; i < 26; i++) ctx.fillRect(((i * 173 + t * 11 * (1 + (i % 3))) % 1300), 130 + ((i * 97 + Math.sin(t + i) * 14) % 400), 3, 3);
  }
  const pads = (ctx, a, b) => { ink(ctx, 3.5); const c = (x) => { ctx.beginPath(); ctx.moveTo(x - 14, GY - 4); ctx.bezierCurveTo(x - 60, GY + 26, 430, GY + 18, 390, GY - 6); ctx.stroke(); }; if (a) { c(560); put(ctx, KIT.PAD, B, 560, GY + 2, { p: 4.5 }); } if (b) { c(700); put(ctx, KIT.PAD, B, 700, GY + 8, { p: 4.5 }); } };

  // ---------------- outside ----------------
  const curve = (x) => 470 - Math.sin((x - 180) / 330) * 84 - Math.sin(x / 141) * 14;
  const stepY = (x) => Math.round(curve(x) / 14) * 14;
  function hills(ctx, t) {
    ctx.fillStyle = '#f0b169'; ctx.fillRect(-900, -600, 4400, 1600); ctx.fillStyle = '#f6c98a'; ctx.fillRect(-900, 200, 4400, 900);
    ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(930, 246, 150, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,243,214,0.35)'; ctx.beginPath(); ctx.arc(930, 246, 196, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff8e8'; for (let i = 0; i < 7; i++) { const x = -300 + ((i * 410 + t * 12) % 2600), y = 70 + (i * 53) % 130; ctx.beginPath(); ctx.arc(x, y, 30, 0, TAU); ctx.arc(x + 38, y - 14, 38, 0, TAU); ctx.arc(x + 82, y, 28, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#d98d56'; ctx.beginPath(); ctx.moveTo(-900, 1000); for (let x = -900; x <= 3400; x += 20) ctx.lineTo(x, 430 - Math.sin(x / 270 + 1) * 66); ctx.lineTo(3400, 1000); ctx.fill();
    ctx.fillStyle = '#a83d2b'; ink(ctx, 6); ctx.beginPath(); ctx.moveTo(-900, 1100); for (let x = -900; x <= 3400; x += 12) ctx.lineTo(x, curve(x)); ctx.lineTo(3400, 1100); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c4543c'; for (let i = 0; i < 40; i++) { const x = -800 + i * 105; ctx.beginPath(); ctx.arc(x, curve(x) + 62 + (i % 3) * 44, 14, 0, TAU); ctx.fill(); }
  }
  function cup(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s); for (const [w, c] of [[11, INK], [5, G0]]) { ctx.strokeStyle = c; ctx.lineWidth = w; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 22, -76); ctx.bezierCurveTo(d * 54, -82, d * 50, -46, d * 14, -42); ctx.stroke(); } }
    ink(ctx, 3.5); ctx.fillStyle = G0; ctx.beginPath(); ctx.moveTo(-28, -88); ctx.lineTo(28, -88); ctx.quadraticCurveTo(26, -42, 6, -34); ctx.lineTo(5, -22); ctx.lineTo(18, -14); ctx.lineTo(18, 0); ctx.lineTo(-18, 0); ctx.lineTo(-18, -14); ctx.lineTo(-5, -22); ctx.lineTo(-6, -34); ctx.quadraticCurveTo(-26, -42, -28, -88); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffeec4'; ctx.beginPath(); ctx.moveTo(-19, -82); ctx.lineTo(-11, -82); ctx.quadraticCurveTo(-11, -56, -5, -48); ctx.quadraticCurveTo(-18, -54, -19, -82); ctx.fill(); ctx.restore();
  }
  const COIN = [['.KKKK.', 'KGGGGK', 'KGWGGK', 'KGWGGK', 'KGWGGK', 'KGGGGK', '.KKKK.'], ['.KKK.', 'KGWGK', 'KGWGK', 'KGWGK', 'KGWGK', 'KGWGK', '.KKK.'], ['KKK', 'KWK', 'KWK', 'KWK', 'KWK', 'KWK', 'KKK']];
  const coin = (ctx, x, y, t, p) => put(ctx, COIN[[0, 1, 2, 1][Math.floor(t * 9) % 4]], B, x, y, { p: p || 3.5, ay: 0.5 });

  const REACH = P(0.1, 0.1, 1.5, 0.3, 0.9, 1.5, 0.35, -0.25, -0.3, -0.12), SIT = P(-0.06, 0.12, 0.95, 0.85, 0.85, 0.95, 1.5, -1.75, 1.35, -1.6), BLOW = P(0.5, -0.1, -0.5, 0.4, -0.7, 0.4, 0.4, -0.4, -0.35, -0.2), LOOKDN = P(0.1, 0.5, 1.2, 0.9, 1.1, 1.0, 0.2, -0.12, -0.22, -0.1), SHAKE = P(-0.08, -0.2, 2.5, 0.5, 2.3, 0.6, 0.25, -0.2, -0.3, -0.15);
  const tick = (S, n, t, fn) => { S.ev = S.ev || {}; if (t >= n && !S.ev[n]) { S.ev[n] = true; fn(); } };

  const shots = [
    // ---------------- 1. the whole world ----------------
    {
      dur: 7.6, cap: 'For a long time this was the whole world. It was two hundred and fifty-six pixels wide.',
      init(S) { S.b = little(); S.s = 0; S.n = 99997; S.w = 0; S.vy = 0; S.b.p.snap(K.idle); },
      update(S, t, dt) {
        // run, jump, run, and there is always the second gap
        const b = S.b; S.w += dt; const w = S.w;
        if (w < 1.62) {
          S.s += 105 * dt; if (w > 0.52 && w < 0.52 + dt * 1.5) { S.vy = -190; S8.jump(0.5); } if (w > 1.28 && w < 1.28 + dt * 1.5) { S.vy = -150; S8.jump(0.5); }
          b.y += S.vy * dt; S.vy += 560 * dt; const fall = w > 1.46; if (b.y >= 96 && !fall) { b.y = 96; S.vy = 0; } if (b.y < 95) b.pose(K.hop, 30); else b.run(dt, 16); b.p.fx.face = fall ? 'hurt' : null; b.tick(dt, b.y < 95);
        } else if (w < 2.0) { b.y += 190 * dt; b.pose(K.winA, 30); b.p.fx.face = 'hurt'; b.tick(dt, true); if (!S.d) { S.d = true; S8.die(0.6); } } else if (w < 2.42) S.card = true; else { S.w = 0; S.s = 0; S.d = S.card = false; S.vy = 0; b.y = 96; b.p.fx.face = null; S.n++; }
      },
      draw(ctx, S, t) {
        ctx.save(); C.cam(ctx, U.lerp(640, 632, t / 7.6), U.lerp(372, 356, U.ease.inOut(t / 7.6)), U.lerp(1.02, 1.95, U.ease.inOut(U.clamp(t / 7, 0, 1))));
        attic(ctx, t, { on: 1, dust: 1, scr: (g) => { if (S.card) { write(g, 'TRY', 80, 40, 2, W0); write(g, S.n + 1, 80, 58, 2, G0); return; } stage(g, S.s, [[92, 118], [172, 236]]); S.b.draw(g); write(g, 'TRY ' + S.n, 6, 6, 1, W0, { align: 'left' }); } }); pads(ctx, 1, 1);
        C.fx(ctx); ctx.restore(); C.wash(ctx, '0,0,0', U.clamp(1 - t * 1.6, 0, 1));
      },
    },
    // ---------------- 2. nobody there ----------------
    {
      dur: 7.4, cap: 'One night it asked if anybody wanted to continue, and nobody said anything.',
      init(S) { S.b = little(); S.b.x = 70; S.b.p.snap(K.idle); },
      update(S, t, dt) {
        const b = S.b; S.n = Math.max(0, 5 - Math.floor(t / 0.42)); if (S.n !== S.l) { S.l = S.n; S8.say(0.8, S.n); }
        if (t < 3.3) { b.pose(t > 2.4 ? K.shrug : K.idle, 14); b.f = t > 1.2 && t < 2 ? -1 : 1; b.p.fx.face = t > 2.4 ? 'sad' : null; } else if (t < 4.05) { b.p.fx.face = null; b.f = 1; b.x = Math.min(140, b.x + 95 * dt); b.run(dt, 13); } else if (t < 5.4) { b.pose(t % 0.44 < 0.2 ? K.jab : K.wind, 34); tick(S, 4.3, t, () => { S8.thud(0.8); S.hit = 0.12; }); tick(S, 4.74, t, () => { S8.thud(1); S.hit = 0.12; }); tick(S, 5.18, t, () => { S8.thud(1.2); S.hit = 0.12; }); } else if (t < 6.2) { b.f = -1; b.x = Math.max(66, b.x - 100 * dt); b.run(dt, 14); } else { b.f = 1; b.p.fx.face = 'mad'; b.x += 210 * dt; if (b.x > 112) { b.y -= 60 * dt; b.pose(K.kick, 30); } else b.run(dt, 24); tick(S, 6.7, t, () => { S8.boom(1); S8.warp(1); S.hit = 0.5; }); }
        S.hit = (S.hit || 0) - dt; b.tick(dt, b.y < 95);
      },
      draw(ctx, S, t) {
        const sh = S.hit > 0 ? Math.sin(t * 90) * 1.2 : 0; ctx.save(); C.cam(ctx, 632 + sh, 360, 2.8);
        attic(ctx, t, { on: 1, dust: 1, scr: (g) => { stage(g, 170, []); write(g, 'CONTINUE?', 80, 16, 2, S.n ? W0 : R0); write(g, S.n, 80, 33, 3, S.n > 2 ? G0 : R0); S.b.draw(g); if (S.hit > 0) { g.fillStyle = W0; for (let i = 0; i < 9; i++) g.fillRect(154 + (i % 3) * 2, 66 + i * 4 + ((i * 7) % 3), 3, 2); } } });
        ctx.restore(); if (t > 6.7) C.wash(ctx, '255,255,255', U.clamp((t - 6.75) * 2.2, 0, 1));
      },
    },
    // ---------------- 3. to the right of it ----------------
    {
      dur: 6.6, cap: 'So he went to see what was to the right of it.',
      init(S) { S.a = new C.Actor(D, 1).at(780, 430, 1, false).snap(K.kick); S.vy = -520; S.vx = 300; for (let i = 0; i < 3; i++) shards(790, 370, 16, B.rgb.slice(1), 620, { up: 160, p: { floor: GY } }); S8.boom(0.7); },
      update(S, t, dt) {
        const a = S.a, x = a.p.fx;
        if (!S.land) { S.vy += 1700 * dt; a.x += S.vx * dt; a.y += S.vy * dt; a.grounded = false; a.pose(t < 0.25 ? K.kick : PO.launched, 16); if (a.y >= GY) { a.y = GY; S.land = t; S8.thud(1); FX.dust(a.x, GY, 8); } } else {
          a.grounded = true; const w = t - S.land; if (w < 0.6) a.pose(PO.down, 20); else if (w < 1) a.pose(PO.getup, 14); else if (w < 2.2) { a.breathe(LOOKDN, t, 1); x.face = null; } else if (w < 3.1) { a.f = -1; a.breathe(K.idle, t, 1); } else { a.f = 1; x.face = 'glad'; a.run(dt, 330); if (Math.floor(t * 7) !== Math.floor((t - dt) * 7)) S8.tick(0.6); }
        }
        a.update(dt);
      },
      draw(ctx, S, t) {
        const u = U.ease.inOut(U.clamp((t - 3.9) / 2.4, 0, 1)); ctx.save(); C.cam(ctx, U.lerp(760, 1010, u), 372, U.lerp(1.3, 1.05, U.clamp(t / 2, 0, 1)));
        attic(ctx, t, { on: 1, dust: 1, lamp: 0.5, scr: (g) => { stage(g, 170, []); write(g, 'PLAYER 1', 80, 20, 2, W0); if (Math.floor(t * 3) % 2) write(g, '?', 80, 38, 3, R0); g.fillStyle = K0; for (let i = 0; i < 12; i++) g.fillRect(150 - (i * 5) % 14, 54 + i * 4, 12, 5); } }); pads(ctx, 1, 1);
        S.a.draw(ctx); C.fx(ctx); ctx.restore(); C.wash(ctx, '255,255,255', U.clamp(0.9 - t * 3, 0, 1));
      },
    },
    // ---------------- 4. curves ----------------
    {
      dur: 7, cap: 'There were curves out there. He took them one step at a time.',
      init(S) { S.a = new C.Actor(D, 0.95).at(120, stepY(120), 1).snap(K.idle); },
      update(S, t, dt) {
        const a = S.a; if (t < 5.1) { a.f = 1; a.run(dt, 190); const y = stepY(a.x); if (y !== a.y) { S8.tick(0.8); a.y = y; } } else { a.breathe(t < 6 ? K.hold : K.idle, t, 1); a.p.fx.face = 'glad'; } a.update(dt); a.p.fx.bits = Math.min(8, Math.floor(t * 1.3));
      },
      draw(ctx, S, t) {
        const a = S.a; ctx.save(); C.cam(ctx, U.lerp(560, 790, U.ease.inOut(U.clamp(t / 6, 0, 1))), 336, 1.06); hills(ctx, t);
        // what the hill looks like to him
        ctx.fillStyle = G0; for (let x = 100; x < a.x + 10; x += 14) { const y = stepY(x), c = curve(x); ctx.globalAlpha = U.clamp(1 - (a.x - x) / 560, 0, 1); ctx.fillStyle = INK; ctx.fillRect(x - 2, Math.min(y, c) - 2, 18, Math.abs(c - y) + 16); ctx.fillStyle = Math.floor(x / 14) % 2 ? G0 : W0; ctx.fillRect(x, Math.min(y, c), 14, Math.abs(c - y) + 12); } ctx.globalAlpha = 1;
        a.draw(ctx); C.fx(ctx); ctx.restore();
      },
    },
    // ---------------- 5. the prize ----------------
    {
      dur: 6.8, cap: 'He won a very large cup. There was a coin in the bottom of it, and that was the bit he wanted.',
      init(S) { S.a = new C.Actor(D, 1.5).at(600, GY - 96, 1).snap(K.hold); S.cx = 640; S.cv = 0; S.gone = false; S8.win(1); Au().play('cheer', 0.8); },
      update(S, t, dt) {
        const a = S.a; a.p.fx.face = t < 2 || t > 4 ? 'glad' : null;
        if (t < 2) a.breathe(K.hold, t, 1); else if (t < 3.5) { a.breathe(SHAKE, t, 1); a.x = 600 + Math.round(Math.sin(t * 34)) * 4; if (Math.floor(t * 10) !== Math.floor((t - dt) * 10)) S8.tick(1.2); } else { a.x = 600; a.breathe(t < 4.3 ? REACH : K.hold, t, 1); }
        tick(S, 3.45, t, () => { S.co = { x: 662, y: GY - 230, vy: -260, n: 0 }; S8.coin(1); });
        if (S.co && !S.co.got) { const c = S.co; c.vy += 1200 * dt; c.y += c.vy * dt; if (c.y > GY - 160 && t > 3.9) { c.got = true; S8.coin(1.2); } }
        tick(S, 4.4, t, () => { S.gone = true; S.cr = 0; S.cv = -240; Au().play('thunk', 0.8); }); if (S.gone) { S.cr += dt * 4; S.cv += 1300 * dt; S.cy = Math.min(0, (S.cy === undefined ? -190 : S.cy) + S.cv * dt); if (S.cy >= 0 && !S.cl) { S.cl = true; Au().play('clang', 0.9); } if (S.cl) S.cr = Math.min(S.cr, 1.7); }
        if (t < 3 && Math.random() < dt * 16) C.confetti(300, 980, 80, 2); a.update(dt);
      },
      draw(ctx, S, t) {
        ctx.save(); C.cam(ctx, 640, U.lerp(360, 384, t / 6.8), 1.14); ctx.fillStyle = '#f4e3c4'; ctx.fillRect(-900, -600, 3400, 1600); ctx.fillStyle = '#ecd3a6'; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + t * 0.06; ctx.beginPath(); ctx.moveTo(620, 330); ctx.lineTo(620 + Math.cos(a) * 1500, 330 + Math.sin(a) * 1500); ctx.lineTo(620 + Math.cos(a + 0.17) * 1500, 330 + Math.sin(a + 0.17) * 1500); ctx.fill(); }
        ctx.fillStyle = '#a83d2b'; ctx.fillRect(-900, GY, 3400, 600); ctx.fillStyle = INK; ctx.fillRect(-900, GY - 3, 3400, 6); ink(ctx, 5); for (const [x, w, h, n] of [[600, 190, 96, '1'], [430, 150, 58, '2'], [770, 150, 40, '3']]) { ctx.fillStyle = n === '1' ? G0 : W0; ctx.beginPath(); ctx.rect(x - w / 2, GY - h, w, h); ctx.fill(); ctx.stroke(); write(ctx, n, x, GY - h + 12, n === '1' ? 10 : 5, INK); }
        const J = S.a.J, hold = !S.gone; if (hold && t < 2) cup(ctx, (J.hF.x + J.hB.x) / 2 + (t < 2 ? 8 : 0), Math.min(J.hF.y, J.hB.y) + 6, 1.5, 0); S.a.draw(ctx);
        if (hold && t >= 2) cup(ctx, (J.hF.x + J.hB.x) / 2 + 6, (J.hF.y + J.hB.y) / 2 - 70, 1.5, Math.PI * 0.92 + Math.sin(t * 34) * 0.08); if (S.gone) cup(ctx, 640 + U.clamp((t - 4.4) * 260, 0, 270), GY + (S.cy || 0) - (S.cl ? 20 : 40), 1.5, S.cr);
        if (S.co && !S.co.got) coin(ctx, S.co.x, S.co.y, t, 4); if (S.co && S.co.got) coin(ctx, J.hF.x + 4, J.hF.y - 20, t, 4.5); C.fx(ctx); ctx.restore();
      },
    },
    // ---------------- 6. anybody ----------------
    {
      dur: 10.5, cap: 'Then he went back, in case anybody wanted a go.',
      init(S) { S.b = little(); S.c = little(TWO); S.b.x = 44; S.c.x = -30; S.b.p.snap(K.idle); S.c.p.snap(K.idle); S.k = new C.Actor(C.civ({ color: '#e8d8c0', colorBack: '#b8a58c', width: 6 }), 0.86).at(1330, GY, -1).snap(PO.idle); S.s = 170; S.dust = 1; S.a = new C.Actor(D, 1).at(420, GY, -1).snap(REACH); },
      update(S, t, dt) {
        const b = S.b, k = S.k, a = S.a;
        // the coin goes in, and so does he
        if (t < 1.1) { a.f = -1; a.breathe(REACH, t, 1); a.p.fx.item = 'coin'; a.update(dt); tick(S, 0.75, t, () => { S8.coin(1.2); a.p.fx.item = null; }); } else if (!S.in) { a.f = 1; a.x += 420 * dt; a.y = GY - Math.sin(U.clamp((t - 1.1) / 0.5, 0, 1) * Math.PI * 0.62) * 230; a.grounded = false; a.pose(K.hop, 24); a.update(dt); if (t > 1.6) { S.in = true; S8.warp(1); shards(a.x, a.y - 40, 26, B.rgb.slice(1), 520, { p: { floor: GY } }); } }
        // somebody heard it
        if (t > 2.6) { S.lamp = Math.min(1, (S.lamp || 0) + dt * 3); }
        if (t > 3.1 && t < 4.75) k.walk(dt, k.x > 720 ? 370 : 0); else if (t >= 4.75 && t < 5.7) { k.pose(BLOW, 12); tick(S, 4.95, t, () => { Au().play('whoosh', 0.8); for (let i = 0; i < 40; i++) FX.add({ type: 'smoke', x: U.rand(450, 850), y: U.rand(196, 214), vx: U.rand(-420, -80), vy: U.rand(-90, 20), drag: 1.6, life: U.rand(0.6, 1.3), size: U.rand(8, 16), size1: 34, color: '185,171,152', alpha: 0.7 }); }); } else if (t >= 5.7) { k.x = U.damp(k.x, 716, 8, dt); k.pose(SIT, 9); if (t > 6.4) { k.tmp && SL.copyPose(k.tmp, SIT); } } else k.pose(PO.idle, 10);
        k.y = t > 5.7 ? GY : GY + Math.max(0, (k.x - 1190) * 0.8); k.update(dt); if (t > 4.95) S.dust = Math.max(0, S.dust - dt * 2.4);
        // two of them
        tick(S, 6.5, t, () => { S8.power(1); S.go = true; }); if (S.go) { S.s += 100 * dt; S.c.x = Math.min(98, S.c.x + 170 * dt); const j = (q, o) => { const w = (t * 1.1 + o) % 1, h = w < 0.45 ? Math.sin((w / 0.45) * Math.PI) * 22 : 0; q.y = 96 - h; if (h > 1) q.pose(K.hop, 30); else q.run(dt, 16); q.p.fx.face = 'glad'; q.tick(dt, h > 1); }; j(b, 0); j(S.c, 0.4); if (Math.floor(t * 1.1) !== Math.floor((t - dt) * 1.1)) S8.jump(0.4); if (Math.floor(t * 1.1 + 0.4) !== Math.floor((t - dt) * 1.1 + 0.4)) S8.jump(0.5); } else { b.pose(S.in && t < 2.4 ? K.winA : K.idle, 16); b.f = 1; b.tick(dt); }
      },
      draw(ctx, S, t) {
        const u = U.ease.inOut(U.clamp((t - 6.6) / 3.2, 0, 1)); ctx.save(); C.cam(ctx, U.lerp(700, 648, u), U.lerp(372, 366, u), U.lerp(1.02, 1.6, u));
        attic(ctx, t, { on: 1, dust: S.dust, lamp: S.lamp, scr: (g) => { stage(g, S.s, []); if (S.in) S.b.draw(g); if (S.go) S.c.draw(g); if (S.go) write(g, '2 PLAYERS', 80, 16, 2, Math.floor(t * 4) % 2 ? W0 : G0); else if (S.in) write(g, 'CONTINUE?', 80, 16, 2, W0); else { write(g, 'CONTINUE?', 80, 16, 2, W0); write(g, '1', 80, 33, 3, R0); } } });
        pads(ctx, 1, t < 6.1); if (!S.in) S.a.draw(ctx); if (t > 2.9) { ctx.save(); if (S.k.x > 1130) { ctx.beginPath(); ctx.rect(0, -400, 1700, GY + 398); ctx.clip(); } S.k.draw(ctx); ctx.restore(); } if (t > 6.1) { const J = S.k.J; put(ctx, KIT.PAD, B, (J.hF.x + J.hB.x) / 2 - 6, (J.hF.y + J.hB.y) / 2 + 8, { p: 4 }); }
        C.fx(ctx); ctx.restore(); if (t > 9.7) C.wash(ctx, '0,0,0', U.clamp((t - 9.7) * 1.3, 0, 1));
      },
    },
  ];
  D.ending = { id: 'bit', title: 'Player One', def: D, music: 'ending', shots };
})();
