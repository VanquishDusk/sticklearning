/* RABBLE champion ending: "Everybody" (OVERHAUL: goes with rabble.js) */
(function () {
  'use strict';
  const SL = window.SL, KIT = SL.RabbleKit;
  if (!KIT || !SL.Cine) return;
  const U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P, PO = SL.POSES, INK = SL.INK, TAU = Math.PI * 2;
  const Au = () => SL.Audio;
  const D = SL.Roster.find((d) => d.id === 'rabble');
  if (!D) return;
  const { K, PAL, Mate, ALL } = KIT;
  const GY = 556, HZ = 392; // where everybody stands; the horizon
  const GOLD = '#f2b632', GOLD_D = '#c4862a';
  const NAMES = ['MO', 'TINA', 'GUS', 'ODETTE', 'PAT', 'BIG AL', 'JUNE', 'OTIS', 'BEV', 'ROY', 'IVY', 'STAN', 'LOU', 'DOT', 'NED', 'WANDA', 'HAL', 'FAY', 'CLEM', 'RITA', 'SID', 'MAUDE', 'VERN', 'PEG'];
  const ink = (ctx, w) => { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; };

  // ---------------- where it happens ----------------
  /** flat sky, a low sun and a field that runs back to the horizon. k: 0 noon, 1 sunset */
  function field(ctx, t, k) {
    const mix = (a, b) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',') + ')';
    ctx.fillStyle = mix([190, 222, 232], [244, 150, 92]); ctx.fillRect(-1400, -900, 4100, HZ + 900);
    ctx.fillStyle = mix([214, 235, 238], [250, 184, 104]); ctx.fillRect(-1400, HZ - 130, 4100, 130);
    ctx.fillStyle = k > 0.5 ? '#ffe9a8' : '#fffbe6'; ctx.beginPath(); ctx.arc(940, U.lerp(130, HZ - 26, k), U.lerp(48, 92, k), 0, TAU); ctx.fill();
    ctx.fillStyle = k > 0.5 ? 'rgba(255,214,160,0.75)' : 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 9; i++) { const x = -700 + ((i * 331 + t * 9) % 2700), y = 90 + ((i * 67) % 150); ctx.beginPath(); ctx.ellipse(x, y, 84, 17, 0, 0, TAU); ctx.ellipse(x + 40, y - 13, 46, 17, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = mix([150, 178, 122], [150, 96, 78]); ctx.fillRect(-1400, HZ, 4100, 900);
    ctx.fillStyle = mix([169, 195, 136], [176, 114, 84]); ctx.fillRect(-1400, HZ + 58, 4100, 60);
    ctx.fillStyle = INK; ctx.fillRect(-1400, HZ - 1.5, 4100, 3);
  }
  /** one of the far-off ones: a few strokes, jumping */
  function tiny(ctx, x, y, s, c, t, ph) {
    const h = Math.max(0, Math.sin(t * 7 + ph)) * 9 * s, b = y - h, up = h > 2 * s ? 1 : 0.55;
    const go = () => { ctx.beginPath(); ctx.moveTo(x - 6 * s, b); ctx.lineTo(x, b - 22 * s); ctx.lineTo(x + 6 * s, b); ctx.moveTo(x, b - 22 * s); ctx.lineTo(x, b - 44 * s); ctx.moveTo(x - 13 * s, b - (40 + 22 * up) * s); ctx.lineTo(x, b - 41 * s); ctx.lineTo(x + 13 * s, b - (40 + 22 * up) * s); ctx.stroke(); };
    ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 8.4 * s; go();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, b - 53 * s, 10.4 * s, 0, TAU); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 5 * s; go(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, b - 53 * s, 8.6 * s, 0, TAU); ctx.fill();
  }
  /** the crowd going back to the horizon. n: how many rows have turned up; w: half its width */
  function crowd(ctx, t, rows, w, gap) {
    for (let r = 0; r < rows; r++) {
      const k = r / Math.max(1, rows - 1), y = U.lerp(HZ + 8, GY - 26, k * k), s = U.lerp(0.2, 0.92, k * k), st = (gap || 46) * s + 6;
      for (let x = 640 - w, i = 0; x < 640 + w; x += st, i++) tiny(ctx, x + ((i * 7 + r * 13) % 5) * s * 3, y + ((i * 5) % 3) * s, s, PAL.col[ALL[(i * 5 + r * 3 + (i >> 2)) % 6]][(i + r) % 2], t, i * 1.7 + r * 2.3);
    }
  }
  /** a gold cup with a plate on its foot */
  function cup(ctx, x, y, s, rot, plate) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s); ink(ctx, 3);
    ctx.lineWidth = 9; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 20, -72); ctx.bezierCurveTo(d * 46, -78, d * 44, -46, d * 14, -42); ctx.stroke(); }
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 20, -72); ctx.bezierCurveTo(d * 46, -78, d * 44, -46, d * 14, -42); ctx.stroke(); }
    ink(ctx, 3); ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.moveTo(-25, -84); ctx.lineTo(25, -84); ctx.quadraticCurveTo(24, -42, 6, -34); ctx.lineTo(5, -24); ctx.lineTo(-5, -24); ctx.lineTo(-6, -34); ctx.quadraticCurveTo(-24, -42, -25, -84); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.moveTo(-17, -78); ctx.lineTo(-10, -78); ctx.quadraticCurveTo(-10, -54, -5, -46); ctx.quadraticCurveTo(-16, -52, -17, -78); ctx.fill();
    ctx.fillStyle = '#3a2c2a'; ctx.beginPath(); ctx.rect(-20, -24, 40, 24); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GOLD; ctx.fillRect(-14, -18, 28, 12); if (plate) { ctx.fillStyle = GOLD_D; for (let i = 0; i < 3; i++) ctx.fillRect(-11, -16 + i * 3.6, 22 - i * 5, 1.6); }
    ctx.restore();
  }
  /** a word in a bubble, popping up over somebody's head */
  function bubble(ctx, x, y, txt, k, s) {
    if (k <= 0) return; k = Math.min(1, k); const p = 1 + Math.sin(k * Math.PI) * 0.25;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * p * k, s * p * k); ctx.font = '900 26px ' + SL.UI.FONT2; ctx.textAlign = 'center';
    const w = ctx.measureText(txt).width / 2 + 13; ink(ctx, 3); ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(-w, -46); ctx.lineTo(w, -46); ctx.lineTo(w, -10); ctx.lineTo(9, -10); ctx.lineTo(0, 4); ctx.lineTo(-7, -10); ctx.lineTo(-w, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.fillText(txt, 0, -18); ctx.restore();
  }
  /** three steps and a rosette */
  function podium(ctx) {
    ink(ctx, 4);
    for (const [x, w, h, c, n] of [[640, 170, 92, '#cf4a2c', '1'], [488, 134, 54, '#fff8ea', '2'], [792, 134, 38, '#fff8ea', '3']]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.rect(x - w / 2, GY - h, w, h); ctx.fill(); ctx.stroke();
      ctx.fillStyle = n === '1' ? '#fff' : INK; ctx.font = '900 ' + (n === '1' ? 50 : 32) + 'px ' + SL.UI.FONT2; ctx.textAlign = 'center'; ctx.fillText(n, x, GY - h / 2 + (n === '1' ? 17 : 11));
    }
  }
  const HAT = {
    hair(ctx, pup, J, a) {
      ctx.save(); ctx.globalAlpha = a; ctx.translate(J.head.x, J.head.y); ctx.rotate(Math.atan2(J.fw.y, J.fw.x)); if (J.facing < 0) ctx.scale(1, -1);
      const r = SL.SK.head * J.s; ink(ctx, 2.2 * J.s); ctx.fillStyle = '#3b3550';
      ctx.beginPath(); ctx.rect(-r * 0.75, -r * 2.2, r * 1.5, r * 1.55); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#cf4a2c'; ctx.fillRect(-r * 0.7, -r * 1.1, r * 1.4, r * 0.32);
      ctx.fillStyle = '#3b3550'; ctx.beginPath(); ctx.ellipse(0, -r * 0.62, r * 1.45, r * 0.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.restore();
    },
  };
  const host = (s) => new C.Actor(C.civ({ color: '#8f88a3', colorBack: '#6b6480', rim: '#8f88a3', width: 5.4, decor: HAT }), s);
  const HOLD = P(-0.05, 0.05, 1.45, 0.5, 1.25, 0.6, 0.22, -0.16, -0.26, -0.1), ASK = P(0.12, 0.12, 1.5, 0.35, 0.9, 1.7, 0.3, -0.2, -0.3, -0.1), SCRATCH = P(-0.02, 0.25, 2.45, 1.95, -0.3, 0.5, 0.2, -0.15, -0.25, -0.1);
  const mate = (kind, x, y, f, s) => { const q = new Mate(kind, PAL, s).at(x, y, f); q.g = true; return q; };

  const shots = [
    // ---------------- 1. the podium ----------------
    {
      dur: 7, cap: 'They needed a name to put on the cup. Just the one.',
      init(S) {
 S.r = new C.Actor(D, 1.5).at(640, GY - 92, -1).snap(K.idle); S.h = host(1.42).at(400, GY, 1).snap(HOLD); S.t2 = 0;
        S.L = [mate('punk', 1010, GY, -1, 1)];
      },
      update(S, t, dt) {
        S.r.breathe(t < 2.6 ? K.victory : t < 5 ? SCRATCH : K.shrug, t, 1); S.h.breathe(t < 2 ? HOLD : ASK, t, 0.6); S.r.f = t < 5.4 ? -1 : 1;
        S.r.x = 640; S.r.y = GY - 92 - (t < 2 ? Math.abs(Math.sin(t * 5)) * 14 : 0); S.r.grounded = true; S.r.update(dt); S.h.update(dt);
        if (t > 2.1 && !S.a) { S.a = 1; Au().play('pop', 1); } if (t > 5 && S.a < 2) { S.a = 2; Au().play('boing', 0.5); }
        if (Math.random() < dt * 10 && t < 2.4) C.confetti(340, 940, 120, 2);
      },
      draw(ctx, S, t) {
        ctx.save(); C.cam(ctx, 640, U.lerp(372, 396, Math.min(1, t / 5)), U.lerp(1.05, 1.22, U.ease.inOut(U.clamp(t / 5, 0, 1)))); field(ctx, t, 0); podium(ctx);
        S.r.draw(ctx); const J = S.h.J; S.h.draw(ctx); cup(ctx, (J.hF.x + J.hB.x) / 2 + 6, J.hF.y + 6, 1, 0.04 * Math.sin(t * 2));
        bubble(ctx, S.h.J.head.x + 26, S.h.J.head.y - 46, 'NAME?', (t - 2.1) * 5, 1.15); bubble(ctx, S.r.J.head.x + 6, S.r.J.head.y - 26, '...', t < 5 ? (t - 3) * 5 : 1 - (t - 5) * 6, 1.1);
        C.fx(ctx); ctx.restore();
      },
    },
    // ---------------- 2. there were a few ----------------
    {
      dur: 8.5, cap: 'There were a few.',
      init(S) {
 S.r = new C.Actor(D, 1.5).at(640, GY - 92, -1).snap(K.cower); S.h = host(1.42).at(400, GY, 1).snap(HOLD); S.L = []; S.out = false; S.n = 0;
      },
      update(S, t, dt) {
        S.h.breathe(t < 1.1 ? ASK : t < 2.4 ? PO.hurt2 : HOLD, t, 1); S.h.update(dt);
        if (t < 1.1) { S.r.at(640 + U.rand(-3, 3) * t * 3, GY - 92, -1); S.r.p.resetRoot = false; S.r.pose(t < 0.35 ? K.shrug : K.cower, 14); S.r.update(dt); if (Math.floor(t * 12) !== Math.floor((t - dt) * 12)) Au().play('creak', 0.4); }
        if (t >= 1.1 && !S.out) {
          S.out = true; Au().play('pop', 1.4); Au().play('boom', 0.5); Au().play('cheer', 1);
          for (let i = 0; i < 26; i++) FX.add({ type: 'smoke', x: 640 + U.rand(-20, 20), y: GY - 170 + U.rand(-50, 50), vx: U.rand(-420, 420), vy: U.rand(-320, 160), drag: 3, life: U.rand(0.4, 0.8), size: U.rand(14, 24), size1: 40, color: '248,244,236', alpha: 0.95 });
          ALL.forEach((k, i) => { const q = mate(k, 640, GY - 150, i % 2 ? 1 : -1, 1.18), tx = [500, 790, 580, 872, 700, 948][i]; q.vx = (tx - 640) / 0.72; q.vy = -760 - (i % 3) * 60; q.fl = GY; q.name = NAMES[i]; q.nt = 1.95 + i * 0.22; S.L.push(q); });
        }
        // and the rest of them
        while (t > 2.7 + S.n * 0.1 && S.n < 26) { const i = S.n++, s = i % 2 ? 1 : -1, q = mate(ALL[(i * 5 + 1) % 6], 640 + s * (900 + i * 12), GY + 4 + (i % 4) * 9, -s, 1.12); q.to = 640 + s * (330 + (i >> 1) * 74); q.run2 = true; q.name = NAMES[6 + i % 18]; q.nt = 4.1 + i * 0.13; S.L.push(q); }
        for (const q of S.L) {
          if (q.run2) { if (q.run(dt, q.to, 780)) { q.run2 = false; q.fl = q.y; q.land = true; } } else if (!q.land) { q.land = q.fall(dt, q.fl); q.pose(PO.launched, 14); if (q.land) Au().play('land', 0.4); } else { q.f = q.x > 640 ? -1 : 1; q.cheer(dt, q.fl); }
          if (q.name && t > q.nt && !q.said) { q.said = true; if (q.nt < 5.5) Au().play('pop', 0.45); }
          q.tick(dt);
        }
        if (t > 3 && Math.random() < dt * 14) C.confetti(-300, 1600, -60, 3);
      },
      draw(ctx, S, t) {
        const u = U.ease.inOut(U.clamp((t - 2.7) / 3.6, 0, 1)), z = U.lerp(1.22, 0.62, u);
        ctx.save(); C.cam(ctx, 640, U.lerp(396, 362, u), z); field(ctx, t, 0);
        if (t > 2.7) crowd(ctx, t, Math.min(13, Math.floor((t - 2.7) * 4.6)), 1180);
        podium(ctx); if (!S.out) S.r.draw(ctx); const J = S.h.J; S.h.draw(ctx); cup(ctx, (J.hF.x + J.hB.x) / 2 + 6, J.hF.y + 6, 1, 0);
        for (const q of S.L) q.draw(ctx);
        C.fx(ctx);
        for (const q of S.L) { const k = t - q.nt; if (k > 0 && k < 2.6) bubble(ctx, q.p.J.head.x, q.p.J.head.y - 20, q.name, Math.min(k * 6, (2.6 - k) * 6), 0.95 + u * 0.25); }
        ctx.restore();
      },
    },
    // ---------------- 3. hand over hand ----------------
    {
      dur: 7.5, cap: 'So everybody got to hold it for a second. That took until sunset.',
      init(S) {
 S.L = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 17; i++) { const q = mate(ALL[(i * 5 + r * 2) % 6], -20 + i * 82 + r * 40, GY - 6 + r * 26, i % 2 ? 1 : -1, 1.02 + r * 0.14); q.y0 = q.y; q.r = r; S.L.push(q); }
        S.h = host(1.25).at(-200, 400, 1, false).snap(K.carried); S.cx = 120; S.cy = 400; S.last = 0;
      },
      update(S, t, dt) {
        S.cx = U.lerp(60, 1190, U.clamp(t / 7.3, 0, 1)); S.cy = GY - 158 - Math.abs(Math.sin(t * 5.2)) * 24;
        const hx = S.cx - 330;
        for (const q of S.L) {
          const d = Math.min(Math.abs(q.x - S.cx), Math.abs(q.x - hx));
          q.f = S.cx > q.x ? 1 : -1; if (d < 100) { q.y = q.y0; q.pose(K.lift, 14); } else q.cheer(dt, q.y0); q.g = true; q.tick(dt);
        }
        if (Math.floor(t * 5.2 / Math.PI) !== S.last) { S.last = Math.floor(t * 5.2 / Math.PI); Au().play('pop', 0.4); if (S.last % 3 === 0) Au().play('cheer', 0.5); }
        SL.copyPose(S.h.tmp, K.carried); S.h.tmp[2] += Math.sin(t * 9) * 0.4; S.h.tmp[6] += Math.sin(t * 9 + 1) * 0.3; S.h.x = hx; S.h.y = GY - 88 - Math.abs(Math.sin(t * 5.2 + 0.8)) * 20; S.h.grounded = false; S.h.p.resetRoot = true; S.h.p.set(S.h.tmp, 20); S.h.update(dt);
        if (Math.random() < dt * 12) C.confetti(0, 1280, 90, 2);
      },
      draw(ctx, S, t) {
        ctx.save(); C.cam(ctx, 640, 366, 1.04); field(ctx, t, U.lerp(0.55, 1, t / 7.5)); crowd(ctx, t, 9, 760);
        for (const q of S.L) if (!q.r) q.draw(ctx);
        S.h.draw(ctx); cup(ctx, S.cx, S.cy + 32, 1.15, Math.sin(t * 5.2) * 0.22);
        for (const q of S.L) if (q.r) q.draw(ctx);
        C.fx(ctx); ctx.restore(); C.wash(ctx, '255,140,70', 0.1);
      },
    },
    // ---------------- 4. the photograph ----------------
    {
      dur: 8, cap: 'They took one photograph. Nobody checked who had brought the flash.',
      init(S) {
 S.L = []; S.boom = false; S.soot = 0; S.fl = 0;
        const row = (n, y, s, r) => { for (let i = 0; i < n; i++) { const k = r === 2 && i === 3 ? 'bomber' : r === 1 && i === 4 ? 'punk' : ['punk', 'dasher', 'slinger', 'guard', 'punk', 'brute'][(i * 5 + r * 4) % 6], q = mate(k, 640 + (i - (n - 1) / 2) * 88, y, i < n / 2 ? 1 : -1, s); q.r = r; q.i = i; q.y0 = y; S.L.push(q); } };
        row(8, GY - 74, 1.04, 0); row(9, GY - 34, 1.1, 1); row(7, GY + 10, 1.12, 2);
        S.b = S.L.find((q) => q.k === 'bomber'); S.c = S.L.find((q) => q.r === 1 && q.i === 4);
      },
      update(S, t, dt) {
        for (const q of S.L) {
          const base = q === S.c ? K.lift : q.r === 2 ? (q === S.b ? K.portrait : K.cheerB) : (q.i + q.r) % 3 === 0 ? K.victory : (q.i + q.r) % 3 === 1 ? K.cheerA : K.portrait;
          if (t < 3.9) q.pose(base, 12); else if (!S.boom) q.pose(q === S.b ? K.peek : PO.look, 14); else q.pose(t < 5.2 ? PO.hurt2 : q === S.c ? K.lift : K.shrug, t < 5.2 ? 20 : 6);
          if (t > 3.9 && t < 4.7 && q !== S.b) q.f = S.b.x > q.x ? 1 : -1; q.y = q.y0; q.g = true; q.tick(dt);
        }
        if (t > 2.4 && !S.lit) { S.lit = true; S.b.p.lit = true; Au().play('fuse', 0.9); }
        if (t > 3.9 && !S.see) { S.see = true; Au().play('chime', 0.5); }
        if (t > 4.7 && !S.boom) {
          S.boom = true; S.fl = 1; S.b.p.lit = false; Au().play('boom', 1.2); Au().play('snap', 0.8);
          FX.fireBurst(S.b.x, S.b.y - 60, 34, 760, 1.3); for (let i = 0; i < 40; i++) FX.add({ type: 'smoke', x: U.rand(330, 950), y: GY - U.rand(0, 190), vx: U.rand(-60, 60), vy: U.rand(-120, -20), drag: 0.8, life: U.rand(0.9, 1.9), size: U.rand(24, 46), size1: 70, color: '70,66,72', alpha: 0.8 });
          // everybody the same colour at last
          const c = (b) => ({ col: Object.fromEntries(ALL.map((k) => [k, ['#3a363e', '#2a272d']])), band: '#6a3a36', scarf: '#8a7a56', cap: '#2f3028', bomb: '#4a3432', iron: ['#4a4c52', '#3a3c42'], shield: '#6b7179', trim: '#4a4f57', rgb: b.rgb, suit: null }), B = c(PAL);
          for (const q of S.L) { q.p.def = KIT.mobDef(q.k, B); q.p.style = q.p.def.style; }
        }
        S.fl = Math.max(0, S.fl - dt * 1.6);
        if (S.boom && t > 6 && !S.cough) { S.cough = true; for (const q of S.L) if (q.i % 2) FX.add({ type: 'smoke', x: q.p.J.head.x + q.f * 18, y: q.p.J.head.y + 4, vx: q.f * 60, vy: -20, drag: 2, life: 0.9, size: 7, size1: 16, color: '110,106,112', alpha: 0.9 }); Au().play('pop', 0.6); }
      },
      draw(ctx, S, t) {
        ctx.save(); C.cam(ctx, 640, 372, 1.1); field(ctx, t, 1);
        ink(ctx, 4); ctx.fillStyle = '#8a5a3a'; for (const [y, h, w] of [[GY - 74, 74, 760], [GY - 34, 34, 850]]) { ctx.beginPath(); ctx.rect(640 - w / 2, y, w, h); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#a06c46'; }
        for (const r of [0, 1, 2]) { for (const q of S.L) if (q.r === r) q.draw(ctx); if (r === 1) { const J = S.c.p.J; cup(ctx, (J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) + 14, 1.05, S.boom ? 0.18 : 0); } }
        // two holes where the soot missed
        if (S.boom) for (const q of S.L) { const J = q.p.J, h = J.head, s = J.s, bl = Math.sin(t * 3 + q.i * 2) > 0.94 ? 0.15 : 1; ctx.fillStyle = '#fff'; for (const e of [2.4, 6.6]) { ctx.beginPath(); ctx.ellipse(h.x + J.facing * e * s, h.y - 1.5 * s, 1.9 * s, 2.7 * s * bl, 0, 0, TAU); ctx.fill(); } }
        C.fx(ctx); if (S.see && !S.boom) bubble(ctx, S.b.p.J.head.x, S.b.p.J.head.y - 26, '!', (t - 3.9) * 7, 1.3);
        ctx.restore(); C.wash(ctx, '255,250,235', S.fl);
        // the viewfinder
        if (!S.boom) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.lineCap = 'square'; for (const [x, y, a, b] of [[190, 118, 1, 1], [1090, 118, -1, 1], [190, 560, 1, -1], [1090, 560, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x + a * 54, y); ctx.lineTo(x, y); ctx.lineTo(x, y + b * 54); ctx.stroke(); } if (Math.sin(t * 7) > 0) { ctx.fillStyle = '#e5342f'; ctx.beginPath(); ctx.arc(222, 148, 9, 0, TAU); ctx.fill(); } }
      },
    },
    // ---------------- 5. the plate ----------------
    {
      dur: 9, cap: 'There was no room for all of them on the plate. In the end they settled on one name.',
      init(S) { S.n = 0; S.big = 0; S.cut = -1; S.spots = NAMES.map((n, i) => ({ n, x: 400 + (i % 6) * 96 + ((i * 29) % 17) - 8, y: 372 + Math.floor(i / 6) * 34 + ((i * 13) % 9) - 4, r: (((i * 37) % 11) - 5) * 0.022, s: 17 + ((i * 7) % 6) })); },
      update(S, t, dt) {
        while (S.n < S.spots.length && t > 0.7 + S.n * 0.11) { const q = S.spots[S.n++]; for (let i = 0; i < 3; i++) FX.add({ type: 'spark', x: q.x + U.rand(-20, 20), y: q.y, vx: U.rand(-90, 90), vy: U.rand(-160, -20), ay: 500, life: 0.3, size: 3, color: '255,240,190' }); Au().play('tick', 0.5); }
        const i = Math.floor((t - 4.2) / 0.26);
        if (i !== S.cut && i >= 0 && i < 9) { S.cut = i; S.big = i + 1; Au().play('knife', 0.45); Au().play('punch', 0.4); for (let j = 0; j < 9; j++) FX.add({ type: 'spark', x: 392 + i * 62, y: 440 + U.rand(-30, 30), vx: U.rand(-200, 200), vy: U.rand(-320, -60), ay: 800, life: 0.45, size: 4, color: '255,226,130' }); }
        if (t > 6.9 && !S.done) { S.done = true; Au().play('cheer', 1); C.confetti(0, 1280, 60, 60); }
        if (S.done && Math.random() < dt * 16) C.confetti(0, 1280, 60, 2);
      },
      draw(ctx, S, t) {
        const g = 1 + Math.min(0.05, t * 0.006); ctx.save(); C.cam(ctx, 640, 360, g);
        ctx.fillStyle = '#7b3427'; ctx.fillRect(-100, -100, 1480, 920); ctx.fillStyle = '#8c3d2d'; for (let i = 0; i < 9; i++) ctx.fillRect(-60 + i * 170, -100, 84, 920);
        // the foot of the cup, with their things hung on it
        ink(ctx, 7); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(560, 214); ctx.lineTo(590, 90); ctx.lineTo(520, 40); ctx.lineTo(760, 40); ctx.lineTo(690, 90); ctx.lineTo(720, 214); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.moveTo(600, 196); ctx.lineTo(616, 100); ctx.lineTo(632, 100); ctx.lineTo(624, 196); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#3a2c2a'; ctx.beginPath(); ctx.rect(250, 214, 780, 420); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4a3a36'; ctx.fillRect(256, 220, 768, 26);
        ink(ctx, 5); ctx.fillStyle = PAL.band; const w = Math.sin(t * 2) * 5; ctx.beginPath(); ctx.moveTo(566, 150); ctx.lineTo(716, 158); ctx.lineTo(722, 190); ctx.lineTo(560, 184); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (const [a, b] of [[430, 236], [462, 282]]) { ctx.beginPath(); ctx.moveTo(566, 156); ctx.quadraticCurveTo(500, 170 + w, a, b + w); ctx.lineTo(a + 34, b + 16 + w); ctx.quadraticCurveTo(520, 200 + w, 572, 180); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        // the plate
        ink(ctx, 6); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.rect(330, 316, 620, 196); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffdf85'; ctx.fillRect(338, 324, 604, 12);
        ctx.fillStyle = INK; for (const [x, y] of [[350, 344], [930, 344], [350, 496], [930, 496]]) { ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); }
        ctx.textAlign = 'center'; const dim = U.clamp((t - 4.1) * 2, 0, 1);
        for (let i = 0; i < S.n; i++) { const q = S.spots[i]; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.globalAlpha = 1 - 0.62 * dim; ctx.font = '700 ' + q.s + 'px ' + SL.UI.FONT2; ctx.fillStyle = '#7a4c12'; ctx.fillText(q.n, 0, 0); ctx.restore(); }
        ctx.globalAlpha = 1; const word = 'EVERYBODY';
        for (let i = 0; i < S.big; i++) { const k = Math.min(1, (t - 4.2 - i * 0.26) * 8), s = 1.5 - 0.5 * k; ctx.save(); ctx.translate(392 + i * 62, 454); ctx.scale(s, s); ctx.rotate(((i * 5) % 3 - 1) * 0.05); ctx.font = '900 86px ' + SL.UI.FONT2; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffeaa8'; ctx.lineWidth = 10; ctx.strokeText(word[i], 0, 0); ctx.fillStyle = '#54300c'; ctx.fillText(word[i], 0, 0); ctx.restore(); }
        C.fx(ctx); ctx.restore();
      },
    },
  ];

  D.ending = { id: 'rabble', title: 'Everybody', def: D, music: 'ending', shots };
})();
