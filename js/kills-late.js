/* =====================================================================
   Stick Legends — kills and finales for the four who came late: CHEF, GLYPH, PUTTY, ENGINEER
   (same shape as the ones in kills.js; the quick kills are at the bottom)
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, INK = SL.INK, TAU = Math.PI * 2;
  const Au = () => SL.Audio;
  const KILLS = (SL.Kills = SL.Kills || {});
  const KNEEL = P(0.4, 0.4, 1.2, 0.6, 0.3, 0.4, 1.4, -1.5, 0.05, -1.65);
  const PANIC = [P(-0.2, -0.4, 2.7, 0.5, 2.4, 0.6, 0.3, -0.4, -0.3, -0.2), P(0.2, -0.3, 2.3, 0.8, 2.8, 0.3, 0.4, -0.3, -0.2, -0.4)];
  const BRACE = P(0, -0.2, 1.5, 0.15, -1.5, -0.15, 0.5, -0.4, -0.5, -0.1);
  const SPREAD = P(0, 0, 2.2, 0.25, -2.2, -0.25, 0.42, -0.05, -0.42, -0.05);
  const at = (k, t) => k.pt < t && k.t >= t;
  const span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1);
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 30); };
  const focus = (m, x, y, z, kk) => { m.focus = { x, y, z, k: kk || 4 }; };
  const E = U.ease;
  const colOf = (o) => (o.def.colors && /^#[0-9a-f]{6}$/i.test(o.def.colors.main) ? o.def.colors.main : '#8a8680');
  /** lighter (k > 0) or darker (k < 0) */
  const tone = (hex, k) => { const n = parseInt(hex.slice(1), 16), to = k > 0 ? 255 : 0, a = Math.abs(k); return '#' + [16, 8, 0].map((s) => Math.round(((n >> s) & 255) * (1 - a) + to * a).toString(16).padStart(2, '0')).join(''); };
  /** a near-black fighter still has to read as a shape */
  const body = (o) => { const c = colOf(o), n = parseInt(c.slice(1), 16), l = 0.3 * ((n >> 16) & 255) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255); return l < 70 ? tone(c, 0.4) : c; };
  /** something drawn in the world for as long as the kill (and the pose after it) lasts */
  function stage(m, k, draw, layer) { m.addEnt({ kind: 'fx', layer: layer || 'front', dead: false, t: 0, update(dt) { this.t += dt; }, draw(ctx) { ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK; draw(ctx, k, this.t); ctx.restore(); } }); }
  /** both on the floor, the loser on their mark and the winner at arm's length */
  function marks(k, dt, m, gap) {
    const f = k.f, o = k.o, d = k.d;
    if (d.x === undefined) { d.dir = U.sign(o.x - f.x) || f.facing || 1; d.x = U.clamp(o.x, 460, m.arena.width - 460); m.gradeT.dark = 0.45; }
    for (const q of [f, o]) { q.vx = q.vy = 0; q.y = U.damp(q.y, 0, 14, dt); if (q.y > -1) q.y = 0; q.onGround = q.y >= -1; }
    o.x = U.damp(o.x, d.x, 9, dt); f.x = U.damp(f.x, d.x - d.dir * gap, 6, dt); f.facing = d.dir; o.facing = -d.dir;
    return d;
  }

  // =====================================================================
  // CHEF — today's special
  // =====================================================================
  const FOOD = ['tomato', 'carrot', 'mushroom', 'pepper', 'egg', 'carrot', 'tomato'];
  function pot(ctx, d, k, front) {
    const w = 118, h = 178, x = d.x, y = d.potY, sh = Math.sin(k.t * 46) * (d.boil || 0) * 2.5; ctx.translate(x + sh, y);
    if (!front) { ctx.fillStyle = '#4a4e57'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -h, w, 26, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = d.broth; ctx.beginPath(); ctx.ellipse(0, -h + 8, w - 12, 18, 0, 0, TAU); ctx.fill(); return; }
    ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.strokeStyle = INK; ctx.lineWidth = 17; ctx.beginPath(); ctx.arc(s * (w + 6), -h * 0.66, 19, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#7d828d'; ctx.lineWidth = 9; ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    const G = ctx.createLinearGradient(-w, 0, w, 0); G.addColorStop(0, '#6c717c'); G.addColorStop(0.28, '#dfe3ea'); G.addColorStop(0.5, '#a4a9b4'); G.addColorStop(1, '#565a64'); ctx.fillStyle = G;
    ctx.beginPath(); ctx.moveTo(-w, -h); ctx.quadraticCurveTo(0, -h + 52, w, -h); ctx.lineTo(w - 6, -12); ctx.quadraticCurveTo(0, 14, -w + 6, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(28,27,31,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w + 2, -h + 16); ctx.quadraticCurveTo(0, -h + 68, w - 2, -h + 16); ctx.stroke();
    if (d.lidY !== undefined) { ctx.translate(0, -h + d.lidY); ctx.rotate(Math.sin(k.t * 38) * 0.05 * (d.boil || 0)); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = '#b9bec8'; ctx.beginPath(); ctx.moveTo(-w - 8, 8); ctx.quadraticCurveTo(0, -78, w + 8, 8); ctx.quadraticCurveTo(0, 48, -w - 8, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2c2b30'; ctx.beginPath(); ctx.arc(0, -46, 12, 0, TAU); ctx.fill(); ctx.stroke(); }
  }
  function plate(ctx, d, k) {
    const x = d.x, y = -66, c = d.col; ctx.lineWidth = 4;
    // the table, the plate, and what's on it
    ctx.fillStyle = '#fbf8f1'; ctx.beginPath(); ctx.moveTo(x - 170, y); ctx.lineTo(x + 170, y); ctx.lineTo(x + 188, 0); for (let i = 0; i < 8; i++) ctx.quadraticCurveTo(x + 188 - i * 47 - 23, -16, x + 188 - (i + 1) * 47, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c0341f'; ctx.fillRect(x - 170, y - 6, 340, 9); ctx.strokeRect(x - 170, y - 6, 340, 9);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, y - 14, 124, 17, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = tone(c, -0.25); ctx.beginPath(); ctx.moveTo(x - 86, y - 18); ctx.quadraticCurveTo(x - 80, y - 78, x, y - 82); ctx.quadraticCurveTo(x + 80, y - 78, x + 86, y - 18); ctx.quadraticCurveTo(x, y - 2, x - 86, y - 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = tone(c, 0.18); ctx.beginPath(); ctx.moveTo(x - 60, y - 34); ctx.quadraticCurveTo(x - 50, y - 72, x, y - 74); ctx.quadraticCurveTo(x - 30, y - 56, x - 60, y - 34); ctx.fill();
    for (const [dx, a] of [[-46, -0.5], [44, 0.45]]) { ctx.save(); ctx.translate(x + dx, y - 62); ctx.rotate(a); ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -52); ctx.stroke(); ctx.strokeStyle = '#fbf6ea'; ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = INK; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 6, -55, 7.5, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.restore(); }
    // an apple in the mouth, garnish on the side
    ctx.lineWidth = 3.5; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y - 92, 24, 0, TAU); ctx.fill(); ctx.stroke(); ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 9 - 4, y - 102); ctx.lineTo(x + s * 9 + 4, y - 94); ctx.moveTo(x + s * 9 + 4, y - 102); ctx.lineTo(x + s * 9 - 4, y - 94); ctx.stroke(); }
    ctx.fillStyle = '#d8432c'; ctx.beginPath(); ctx.arc(x, y - 80, 9, 0, TAU); ctx.fill(); ctx.stroke();
    const KIT = SL.ChefKit; if (KIT) { KIT.drawIngr(ctx, 'carrot', x - 96, y - 26, 1.2); KIT.drawIngr(ctx, 'tomato', x + 98, y - 26, 0); }
    if (d.clocheY > -700) { ctx.translate(x, y - 16 + d.clocheY); ctx.lineWidth = 4; const G = ctx.createLinearGradient(-130, 0, 130, 0); G.addColorStop(0, '#8b909b'); G.addColorStop(0.3, '#ffffff'); G.addColorStop(0.6, '#c3c8d2'); G.addColorStop(1, '#747985'); ctx.fillStyle = G; ctx.beginPath(); ctx.arc(0, 0, 130, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e0b85a'; ctx.beginPath(); ctx.arc(0, -138, 11, 0, TAU); ctx.fill(); ctx.stroke(); }
  }
  KILLS.chef = { finale: {
    start(k, m) {
      k.d.potY = 260; k.d.col = body(k.o); k.d.broth = tone(k.d.col, -0.15);
      stage(m, k, (ctx) => { if (k.d.potY < 250 && !k.d.plate) pot(ctx, k.d, k, false); }, 'back');
      stage(m, k, (ctx) => { if (k.d.plate) plate(ctx, k.d, k); else if (k.d.potY < 250) pot(ctx, k.d, k, true); });
    },
    update(k, dt, m) {
      const f = k.f, o = k.o, K = f.def.K, d = marks(k, dt, m, 260), x = d.x, KIT = SL.ChefKit;
      if (at(k, 0.35)) { Au().play('boom', 0.9); m.cam.shake(12); FX.dust(x, 0, 16); }
      d.potY = U.lerp(260, 0, E.out(span(k, 0.3, 0.75)));
      // in they go, and everything else after them
      const t = k.t;
      if (t < 3.5) { o.pup.set(t < 0.4 ? KNEEL : PANIC[Math.floor(t * 7) % 2], 22); o.y = d.potY < 250 ? U.lerp(-150, 0, span(k, 2.7, 3.5)) * E.out(span(k, 0.35, 0.7)) : 0; }
      for (let i = 0; i < 7; i++) if (at(k, 1.0 + i * 0.22)) {
        const J = f.pup.J, x0 = J.hF.x, y0 = J.hF.y, x1 = x + U.rand(-50, 50), kind = FOOD[i]; Au().play('whoosh', 0.35);
        m.addEnt({ kind: 'fx', layer: 'front', dead: false, t: 0, update(q) { this.t += q / 0.5; if (this.t >= 1) { this.dead = true; Au().play('pop', 0.4); FX.sparks(x1, -178, 7, '255,225,170', -Math.PI / 2, 1.4, 340); } }, draw(ctx) { const u = Math.min(1, this.t); if (KIT) { ctx.save(); ctx.translate(U.lerp(x0, x1, u), U.lerp(y0, -178, u) - Math.sin(u * Math.PI) * 170); ctx.scale(1.5, 1.5); KIT.drawIngr(ctx, kind, 0, 0, this.t * 9); ctx.restore(); } } });
      }
      d.boil = span(k, 1.6, 3.4) * (t < 4.7 ? 1 : 0);
      if (t > 0.7 && t < 4.7) {
        for (let i = 0; i < 2; i++) FX.flame(x + U.rand(-100, 100), U.rand(-6, 4), U.rand(0.7, 1.1), U.rand(-20, 20), U.rand(-150, -60));
        if (Math.random() < 0.5) FX.add({ type: 'smoke', x: x + U.rand(-80, 80), y: -190, vx: U.rand(-20, 20), vy: U.rand(-170, -80), drag: 0.6, life: U.rand(0.7, 1.2), size: 12, size1: 40, color: '245,240,232', add: false, alpha: 0.4, layer: 1 });
      }
      if (at(k, 3.45)) o.kv.hide = true;
      if (t > 3.3 && !d.plate) d.lidY = U.lerp(-420, 0, E.in2 ? E.in2(span(k, 3.3, 3.65)) : span(k, 3.3, 3.65));
      if (at(k, 3.65)) { Au().play('clang', 1); m.cam.shake(14); say(x, -300, 'SIMMER!', '#ffe0a0', 38); }
      // the lights go, and dinner's on the table
      if (at(k, 4.7)) { m.flash('255,248,232', 0.8); d.plate = true; d.clocheY = 0; Au().play('chime', 1); m.cam.shake(6); }
      if (d.plate) d.clocheY = U.lerp(0, -760, E.in(span(k, 5.35, 5.8)));
      if (at(k, 5.4)) { Au().play('whoosh', 0.8); }
      if (at(k, 5.55)) { say(x, -260, 'TODAY\'S SPECIAL', '#ffd76a', 46); Au().play('jackpot', 0.7); for (let i = 0; i < 14; i++) FX.add({ type: 'star', x: x + U.rand(-130, 130), y: -110 + U.rand(-50, 40), life: U.rand(0.3, 0.6), size: U.rand(10, 20), color: '255,236,170', rot: Math.random() * 6 }); }
      f.pose(t < 0.35 ? K.point || K.serve : t < 0.9 ? K.serve : t < 2.6 ? ((t - 1) % 0.22 < 0.11 ? K.lobA : K.lobB) : t < 3.3 ? (Math.floor(t * 9) % 2 ? K.shakeA : K.shakeB) : t < 4.7 ? K.victory : t < 5.7 ? K.serve : t < 6.4 ? K.kiss : K.kiss2, 20);
      focus(m, t < 4.7 ? x - d.dir * 90 : x - d.dir * 60, t < 4.7 ? -150 : -120, t < 4.7 ? 1.1 : 1.35);
      return t >= 7.1;
    },
  } };

  // =====================================================================
  // GLYPH — kill -9
  // =====================================================================
  KILLS.glyph = { finale: {
    start(k, m) {
      const d = k.d, nm = (k.o.def.name || 'FOE').toLowerCase().replace(/\s+/g, '_'), pid = 1000 + Math.floor(U.rand(0, 8000));
      d.lines = [[0.7, '$ ps | grep ' + nm], [1.45, pid + '  ' + nm + '  RUNNING'], [2.4, '$ kill -9 ' + pid], [4.6, '[1]+  Killed   ' + nm], [5.3, '$ rm -rf ./' + nm], [6.15, '0 stickmen found.']];
      stage(m, k, (ctx) => { const a = span(k, 0.1, 0.7) * (k.done ? Math.max(0, 1 - k.after * 2) : 1); if (a > 0) { ctx.globalAlpha = a * 0.94; ctx.fillStyle = '#050c08'; ctx.fillRect(-3000, -3000, 9000, 6000); ctx.globalAlpha = a * 0.35; const G = SL.GlyphKit; for (let c = -14; c <= 14; c++) for (let j = 0; j < 7; j++) { const x = (d.x || 0) + c * 58, y = ((k.t * (90 + ((c * c * 37) % 70)) + j * 116 + c * 61) % 812 + 812) % 812 - 800; G.glyphAt(ctx, '01#$%&*+'[Math.abs(c * 7 + j * 3 + Math.floor(k.t * 4)) % 8], x, y, 17, '#1c6b39'); } } }, 'back');
      stage(m, k, (ctx) => {
        const G = SL.GlyphKit; if (!G || k.done) return; const t = k.t, ox = d.x - 330;
        d.lines.forEach(([t0, s], i) => { if (t > t0) G.termLine(ctx, s, ox, -430 + i * 32, 24, /RUNNING/.test(s) ? '#ffb53a' : /Killed|0 stick/.test(s) ? '#ff6a5a' : '#57ff86', Math.floor((t - t0) * 34), Math.floor(t * 4) % 2 === 0 && (i === d.lines.length - 1 || t < d.lines[i + 1][0])); });
        if (d.cells && t < 6.3) { ctx.save(); ctx.translate(d.sx, d.sy); G.drawCells(ctx, d.cells.filter((c) => !c.gone), d.s, d.hue, d.dim, t, t < 3.2 ? 0.06 : 0.3, false); ctx.restore(); }
        // the cursor that eats them, a line at a time
        if (t > 3.3 && t < 4.6 && d.cells) { const y = d.sy + (d.row + 0.5) * G.CH * d.s; ctx.fillStyle = '#ff6a5a'; ctx.globalAlpha = 0.85; ctx.fillRect(d.x - 150, y - 11, 300, 22); }
      });
    },
    update(k, dt, m) {
      const f = k.f, o = k.o, K = f.def.K, d = marks(k, dt, m, 250), t = k.t, G = SL.GlyphKit;
      m.gradeT.dark = 0; o.pup.set(t < 1.4 ? KNEEL : PANIC[Math.floor(t * 5) % 2], 20);
      // printed: they're only text now, twice as big, held up in the light
      if (at(k, 1.45)) {
        m.flash('87,255,134', 0.45); Au().play('zap', 0.9); m.cam.shake(10); d.s = 1.5; d.k = 2.3; o.pup.snap(SPREAD); o.pup.solve(0);
        const J = {}; for (const n of ['head', 'neck', 'sh', 'hip', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) J[n] = { x: (o.pup.J[n].x - o.x) * d.k, y: (o.pup.J[n].y - o.y) * d.k }; J.s = d.s; J.facing = o.facing;
        d.cells = G.raster(J, 'O_O'); d.hue = tone(body(o), 0.45); d.dim = body(o); d.sx = d.x; d.sy = -18; o.kv.hide = true; const js = d.cells.map((c) => c.j); d.j0 = Math.min(...js); d.j1 = Math.max(...js); d.row = d.j0;
      }
      if (t > 3.3 && d.cells) {
        d.row = Math.round(U.lerp(d.j0, d.j1 + 1, span(k, 3.35, 4.55)));
        for (const c of d.cells) if (!c.gone && c.j < d.row) { c.gone = true; G.spray(d.sx + c.i * G.CW * d.s, d.sy + c.j * G.CH * d.s, 2, 260, undefined, c.c); if (Math.random() < 0.3) Au().play('tick', 0.5); }
      }
      if (at(k, 3.3)) { Au().play('bell', 0.5); m.cam.shake(8); }
      if (at(k, 4.6)) { m.flash('255,106,90', 0.4); m.cam.shake(18); Au().play('boom', 0.9); FX.ring(d.x, -100, { r0: 10, r1: 320, life: 0.5, color: '255,106,90', w: 9 }); }
      const typing = d.lines.some(([t0, s]) => t > t0 && t < t0 + s.length / 34); if (typing && Math.random() < dt * 22) Au().play('tick', 0.4);
      f.pose(at(k, 2.4) || (t > 3.05 && t < 3.45) ? K.enter1 : t > 2.85 && t < 3.05 ? K.enter0 : t > 6.2 ? K.victory : t > 4.6 && t < 5.2 ? K.idle : Math.floor(t * 11) % 2 ? K.typeA : K.typeB, 24);
      focus(m, d.x - d.dir * 70, -190, 1.0); return t >= 7.2;
    },
  } };

  // =====================================================================
  // PUTTY — a nice little pot
  // =====================================================================
  KILLS.putty = { finale: {
    start(k, m) {
      const d = k.d, c = body(k.o); d.pal = [c, tone(c, 0.25), tone(c, -0.22)]; d.w = 40; d.h = 38; d.y = 0;
      const eyes = (ctx, x, y, r, dead) => { for (const s of [-1, 1]) { ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(52,26,38,0.8)'; if (dead) { ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x + s * r * 2 - r, y - r); ctx.lineTo(x + s * r * 2 + r, y + r); ctx.moveTo(x + s * r * 2 + r, y - r); ctx.lineTo(x + s * r * 2 - r, y + r); ctx.stroke(); continue; } ctx.fillStyle = '#fbfbf6'; ctx.beginPath(); ctx.arc(x + s * r * 1.5, y, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1d1418'; ctx.beginPath(); ctx.arc(x + s * r * 1.5 + Math.sin(k.t * 9) * r * 0.3, y, r * 0.45, 0, TAU); ctx.fill(); } };
      stage(m, k, (ctx) => {
        const G = SL.PuttyKit, t = k.t, b = Math.floor(t * 6); if (!G || !d.clay) return; const x = d.x;
        if (!d.pot) { G.lump(ctx, x, d.y - d.h, d.w, d.h, d.rot || 0, d.pal, 141, b, 1.4, true); eyes(ctx, x, d.y - d.h * 1.25, Math.min(8, d.h * 0.3), d.dead); }
        else {
          // the wheel, the walls, the hollow, and a flower to finish
          const u = d.up, h = 40 + 92 * u, w = 62 + 14 * u + Math.sin(t * 14) * 2 * (t < 5.0 ? 1 : 0);
          ctx.fillStyle = '#8c6a52'; ctx.strokeStyle = 'rgba(52,26,38,0.88)'; ctx.lineWidth = 4; ctx.fillRect(x - 14, -22, 28, 22); ctx.strokeRect(x - 14, -22, 28, 22); ctx.beginPath(); ctx.ellipse(x, -26, 104, 15, 0, 0, TAU); ctx.fill(); ctx.stroke();
          const n = 5; for (let i = 0; i < n; i++) { const v = i / (n - 1), r = w * (0.72 + 0.36 * Math.sin(v * 2.6 + 0.2)) * (i === n - 1 ? 0.92 : 1); G.lump(ctx, x, -38 - v * (h - 18), r, 19, 0, i % 2 ? [d.pal[1], d.pal[0], d.pal[2]] : d.pal, 160 + i, t < 5.0 ? b + i : 4, 1.4, true); }
          const top = -38 - (h - 18) - 10; ctx.fillStyle = tone(d.pal[0], -0.6); ctx.beginPath(); ctx.ellipse(x, top + 3, w * 0.56 * u + 6, 8 * u + 2, 0, 0, TAU); ctx.fill();
          if (d.bloom > 0) { const g = d.bloom, y1 = top - 88 * g; G.sausage(ctx, { x, y: top + 4 }, { x: x + 4, y: y1 }, 5, 4, 0, ['#5fae4a', '#7cc862', '#468a36'], 171, 3, 1.2); if (g > 0.5) { const p = (g - 0.5) * 2; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; G.lump(ctx, x + 4 + Math.cos(a) * 20 * p, y1 + Math.sin(a) * 20 * p, 12 * p, 9 * p, a, ['#f27aa6', '#ff9cc3', '#e85f95'], 180 + i, 3, 1.2); } G.lump(ctx, x + 4, y1, 11 * p, 11 * p, 0, ['#f6c445', '#ffe08a', '#d9a22c'], 190, 3, 1.2); } }
          eyes(ctx, x, -38 - h * 0.45, 7, true);
        }
      });
    },
    update(k, dt, m) {
      const f = k.f, o = k.o, K = f.def.K, d = marks(k, dt, m, k.t < 3.1 ? 150 : 140), t = k.t, q = Math.floor(t * 7) / 7, x = d.x, G = SL.PuttyKit; f.pup.fx.fps = 7;
      const squish = (n, sp, s) => { G.splat(x, -30, n, sp); Au().play('thunk', s || 0.9); m.cam.shake(6 + n * 0.5); };
      if (t < 0.75) { o.pup.set(KNEEL, 20); f.pose(q < 0.45 ? K.smashA : K.smashB, 60); if (at(k, 0.6)) { o.kv.hide = true; d.clay = true; squish(14, 420, 1); say(x, -190, 'SQUISH!', '#f27aa6', 38); } }
      // up in the air, and the mallet's waiting
      else if (t < 1.75) { const u = (q - 0.75) / 0.98; d.y = -Math.sin(U.clamp(u, 0, 1) * Math.PI) * 300; d.rot = q * 9; d.w = d.h = 38; f.pup.fx.mallet = 1; f.pose(t < 0.95 ? K.lobB : K.malletA, 60); if (at(k, 0.78)) Au().play('whoosh', 0.7); }
      else if (t < 2.7) { d.rot = 0; d.y = 0; f.pose(K.malletB, 60); if (at(k, 1.76)) { d.w = 118; d.h = 11; d.dead = true; squish(30, 640, 1.2); Au().play('boom', 0.9); m.cam.shake(24); m.flash('255,240,246', 0.45); FX.dust(x, 0, 14); say(x, -200, 'SPLAT!', '#f6c445', 56); } }
      // onto the wheel
      else if (t < 5.1) {
        f.pup.fx.mallet = 0; if (at(k, 2.95)) { d.pot = true; d.up = 0; squish(10, 320); }
        if (!d.pot) { d.w = U.lerp(118, 60, span(k, 2.7, 2.95)); d.h = U.lerp(11, 30, span(k, 2.7, 2.95)); }
        d.up = E.inOut(U.clamp((q - 3.2) / 1.7, 0, 1)); f.pose(Math.floor(t * 7) % 2 ? K.pinch : K.lobB, 40); if (Math.random() < dt * 9) { G.splat(x + U.rand(-60, 60), -60, 1, 260); Au().play('tick', 0.3); }
      } else { d.up = 1; d.bloom = E.out(U.clamp((q - 5.35) / 0.7, 0, 1)); f.pose(t < 5.7 ? K.lobB : K.victory, 24); if (at(k, 5.4)) Au().play('pop', 0.8); if (at(k, 5.95)) { Au().play('chime', 1); say(x, -330, 'LOVELY.', '#ffd0e0', 44); for (let i = 0; i < 12; i++) FX.add({ type: 'star', x: x + U.rand(-110, 110), y: -150 + U.rand(-100, 60), life: U.rand(0.3, 0.6), size: U.rand(10, 18), color: '255,220,235', rot: Math.random() * 6 }); } }
      focus(m, x - d.dir * 50, t < 1.76 && t > 0.75 ? -190 : -120, t > 5.1 ? 1.35 : 1.15); return t >= 7.0;
    },
  } };

  // =====================================================================
  // ENGINEER — the crusher
  // =====================================================================
  function wall(ctx, x, s, k, rams) {
    ctx.save(); ctx.translate(x, 0); ctx.scale(s, 1); ctx.lineWidth = 4;
    // the ram behind it, then the plate with its warning stripes
    if (rams) { ctx.fillStyle = '#8f949e'; ctx.fillRect(46, -176, 900, 34); ctx.strokeRect(46, -176, 900, 34); ctx.fillRect(46, -82, 900, 34); ctx.strokeRect(46, -82, 900, 34); ctx.restore(); return; }
    ctx.fillStyle = '#5b606b'; ctx.fillRect(0, -236, 50, 236); ctx.strokeRect(0, -236, 50, 236);
    ctx.save(); ctx.beginPath(); ctx.rect(2, -234, 20, 232); ctx.clip(); ctx.fillStyle = '#f0b429'; ctx.fillRect(0, -236, 24, 236); ctx.fillStyle = '#26252b'; for (let y = -260; y < 20; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(24, y - 20); ctx.lineTo(24, y - 3); ctx.lineTo(0, y + 17); ctx.closePath(); ctx.fill(); } ctx.restore();
    ctx.lineWidth = 2.5; ctx.strokeRect(2, -234, 20, 232); ctx.fillStyle = '#c9ced8'; for (const y of [-212, -118, -24]) { ctx.beginPath(); ctx.arc(36, y, 5.5, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = Math.floor(k.t * 5) % 2 && !k.done ? '#ff5a3c' : '#7a2a1e'; ctx.beginPath(); ctx.arc(25, -248, 12, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function cube(ctx, x, y, d, rot) {
    const c = d.col, r = 40; ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    // a hand that didn't make it in
    ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(20, -r * 2 + 6); ctx.lineTo(27, -r * 2 - 22); ctx.lineTo(16, -r * 2 - 40); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = INK;
    ctx.lineWidth = 4; ctx.fillStyle = c; ctx.fillRect(-r, -r * 2, r * 2, r * 2); ctx.fillStyle = tone(c, 0.22); ctx.beginPath(); ctx.moveTo(-r, -r * 2); ctx.lineTo(r, -r * 2); ctx.lineTo(r - 14, -r * 2 + 12); ctx.lineTo(-r + 12, -r * 2 + 12); ctx.closePath(); ctx.fill(); ctx.fillStyle = tone(c, -0.28); ctx.fillRect(-r, -14, r * 2, 14); ctx.strokeRect(-r, -r * 2, r * 2, r * 2);
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-r, -48); ctx.lineTo(-12, -40); ctx.lineTo(-2, -58); ctx.moveTo(r, -30); ctx.lineTo(10, -34); ctx.lineTo(4, -16); ctx.stroke(); ctx.lineWidth = 3.5; for (const s of [-15, 9]) { ctx.beginPath(); ctx.moveTo(s - 6, -62); ctx.lineTo(s + 5, -51); ctx.moveTo(s + 5, -62); ctx.lineTo(s - 6, -51); ctx.stroke(); }
    if (d.stamp) { ctx.rotate(-0.16); ctx.strokeStyle = '#c22a1c'; ctx.fillStyle = 'rgba(255,248,236,0.92)'; ctx.lineWidth = 3; ctx.fillRect(-35, -36, 70, 24); ctx.strokeRect(-35, -36, 70, 24); ctx.fillStyle = '#c22a1c'; ctx.font = 'bold 19px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SCRAP', 0, -23); }
    ctx.restore();
  }
  KILLS.engineer = { finale: {
    start(k, m) {
      const d = k.d; d.gap = 900; d.col = body(k.o); d.cy = 0; d.my = -900;
      stage(m, k, (ctx) => { if (d.gap < 880) { wall(ctx, d.x - d.gap, -1, k, true); wall(ctx, d.x + d.gap, 1, k, true); } }, 'back');
      stage(m, k, (ctx) => {
        if (d.cubed) cube(ctx, d.x, d.cy, d, d.rot); if (d.gap < 880) { wall(ctx, d.x - d.gap, -1, k); wall(ctx, d.x + d.gap, 1, k); }
        // the magnet
        if (d.my > -800) { const y = d.my, x = d.x; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y - 1200); ctx.lineTo(x, y - 34); ctx.stroke(); ctx.lineWidth = 4; ctx.fillStyle = '#c8402a'; ctx.beginPath(); ctx.rect(x - 58, y - 34, 116, 24); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c9ced8'; ctx.fillRect(x - 58, y - 10, 116, 10); ctx.strokeRect(x - 58, y - 10, 116, 10); }
      });
    },
    update(k, dt, m) {
      const f = k.f, o = k.o, K = f.def.K, d = marks(k, dt, m, k.t < 5.1 ? 330 : 130), t = k.t, x = d.x;
      if (at(k, 0.45)) { Au().play('bell', 0.6); say(f.x, -210, 'STAND CLEAR!', '#ffd76a', 30); }
      // in from both sides: they hold it for a second. only a second
      const near = 62; if (t < 1.3) d.gap = U.lerp(900, near, E.in(span(k, 0.6, 1.3))); else if (t < 3.2) d.gap = near - 14 * span(k, 1.3, 3.2) + Math.sin(t * 40) * 1.5; else if (t < 3.35) d.gap = U.lerp(48, 40, span(k, 3.2, 3.3)); else d.gap = U.lerp(40, 900, E.in(span(k, 4.0, 4.8)));
      if (at(k, 1.3)) { Au().play('clang', 1.1); m.cam.shake(18); FX.dust(x, 0, 12); }
      if (t < 3.2) { o.pup.set(t < 0.6 ? KNEEL : t < 1.2 ? PANIC[Math.floor(t * 7) % 2] : BRACE, 20); if (t > 1.3) { o.kv.shake = 0.5 + span(k, 1.4, 3.2); o.kv.sx = 1 - 0.35 * span(k, 1.4, 3.2); o.kv.sy = 1 + 0.08 * span(k, 1.4, 3.2); m.cam.shake(3); if (Math.random() < dt * 18) { const s = Math.random() < 0.5 ? -1 : 1; FX.sparks(x + s * d.gap, U.rand(-120, -40), 5, '255,220,140', s > 0 ? Math.PI : 0, 1.4, 380); Au().play('tick', 0.4); } } }
      if (at(k, 3.22)) { o.kv.hide = true; d.cubed = true; m.flash('255,236,200', 0.6); m.cam.shake(30); m.cam.zoomPunch(0.12); Au().play('boom', 1.2); Au().play('clang', 1.2); FX.debris(x, -60, 18, '150,150,158'); FX.sparks(x, -90, 30, '255,210,120', -Math.PI / 2, 2.4, 800); FX.ring(x, -70, { r0: 10, r1: 330, life: 0.5, color: '255,210,120', w: 11 }); say(x, -290, 'CRUNCH!', '#ffffff', 60); }
      // up on the magnet, dropped at his feet, stamped
      if (t > 4.3 && t < 5.5) { d.my = U.lerp(-900, -82, E.out(span(k, 4.3, 4.7))); if (at(k, 4.7)) Au().play('clang', 0.8); const up = E.inOut(span(k, 4.8, 5.2)); d.my -= up * 170; d.cy = -up * 170; d.rot = Math.sin(t * 7) * 0.1 * up; }
      if (t >= 5.3) { const u = span(k, 5.3, 5.5); d.my = U.lerp(-252, -900, E.in(span(k, 5.4, 6))); d.cy = -170 * (1 - u * u); d.rot = 0; if (at(k, 5.5)) { Au().play('heavy', 1); m.cam.shake(14); FX.dust(x, 0, 14); } }
      if (at(k, 6.05)) { d.stamp = true; Au().play('thunk', 1.1); m.cam.shake(9); FX.sparks(x, -30, 8, '255,120,90', -Math.PI / 2, 1.6, 320); }
      f.pose(t < 0.6 ? K.command : t < 1.3 ? K.thumbs : t < 3.2 ? (Math.floor(t * 6) % 2 ? K.crankA : K.crankB) : t < 5.1 ? K.command : t < 5.85 ? K.slamA : t < 6.35 ? K.slamB : K.thumbs, 20);
      focus(m, x - d.dir * (t < 5.1 ? 100 : 50), -140, t < 5.1 ? 1.05 : 1.3); return t >= 7.1;
    },
  } };

  // =====================================================================
  // THE QUICK ONES: what they do after any other round, about two seconds each
  // =====================================================================
  /** two crosses for eyes */
  const xx = (ctx, x, y, r, gap, w) => { ctx.lineWidth = w || 3; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(x + s * gap - r, y - r); ctx.lineTo(x + s * gap + r, y + r); ctx.moveTo(x + s * gap + r, y - r); ctx.lineTo(x + s * gap - r, y + r); } ctx.stroke(); };

  // CHEF: one bonk with the pan, three flips, and onto the plate with a pat of butter
  KILLS.chef.kill = {
    start(k, m) {
      const d = k.d, c = body(k.o); d.tool = k.f.pup.fx.tool; d.py = -70; d.rot = 0;
      stage(m, k, (ctx) => {
        const t = k.t, x = d.x; if (t < 0.4) return;
        const pop = E.outBack ? E.outBack(span(k, 0.45, 0.65)) : 1; ctx.lineWidth = 3.5; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, -7, 84 * pop, 11 * pop, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#c9ced8'; ctx.beginPath(); ctx.ellipse(x, -9, 62 * pop, 7 * pop, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = INK;
        // the pancake: edge-on, face-on, edge-on...
        const face = Math.abs(Math.sin(d.rot)), sq = d.sq || 0, rx = 54 + 14 * sq, ry = 9 + 40 * face, y = d.py;
        ctx.save(); ctx.translate(x, y); ctx.lineWidth = 4; ctx.fillStyle = tone(c, -0.3); ctx.beginPath(); ctx.ellipse(0, 6, rx, ry, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = tone(c, 0.25); ctx.beginPath(); ctx.ellipse(0, -1, rx * 0.8, ry * 0.75, 0, 0, TAU); ctx.fill();
        // little hands and feet round the edge, and the face on top
        ctx.fillStyle = c; ctx.lineWidth = 3; for (const s of [-1, 1]) for (const q of [-0.45, 0.5]) { ctx.beginPath(); ctx.ellipse(s * rx * 0.97, q * ry, 11, 7, s * q, 0, TAU); ctx.fill(); ctx.stroke(); }
        ctx.save(); ctx.scale(1, 0.25 + 0.75 * face); xx(ctx, 0, -4, 7, 16, 3.5); ctx.restore();
        if (d.butter !== undefined) { const by = d.butter; ctx.save(); ctx.translate(2, by - 9); ctx.fillStyle = '#ffe27a'; ctx.lineWidth = 3; ctx.fillRect(-14, -13, 28, 14); ctx.strokeRect(-14, -13, 28, 14); ctx.fillStyle = '#fff3bd'; ctx.fillRect(-10, -10, 14, 4); ctx.restore(); }
        ctx.restore();
      });
    },
    update(k, dt, m) {
      const f = k.f, o = k.o, K = f.def.K, d = marks(k, dt, m, 125), t = k.t; m.gradeT.dark = 0;
      f.pup.fx.tool = t < 1.2 ? 'pan' : d.tool; o.pup.set(KNEEL, 20);
      if (at(k, 0.4)) { o.kv.hide = true; Au().play('clang', 1.2); Au().play('heavy', 0.8); m.cam.shake(18); m.flash('255,240,210', 0.4); FX.ring(d.x, -90, { r0: 10, r1: 190, life: 0.3, color: '255,225,160', w: 8 }); FX.sparks(d.x, -90, 16, '255,225,170', -Math.PI / 2, 2.2, 620); say(d.x + d.dir * 165, -170, 'BONK!', '#ffe0a0', 50); }
      if (t > 0.4) { const u = span(k, 0.4, 1.4); d.py = U.lerp(-70, -16, u) - Math.sin(u * Math.PI) * 330; d.rot = u * Math.PI * 5; for (const q of [0.6, 0.8, 1.0, 1.2]) if (at(k, q)) Au().play('whoosh', 0.35); }
      if (at(k, 1.4)) { Au().play('thunk', 1.1); m.cam.shake(10); FX.dust(d.x, 0, 8); }
      d.sq = t > 1.4 ? Math.max(0, 1 - (t - 1.4) / 0.25) : 0;
      if (t > 1.45) d.butter = U.lerp(-420, 0, E.in(span(k, 1.45, 1.75)));
      if (at(k, 1.75)) { Au().play('pop', 0.9); Au().play('chime', 0.7); say(d.x, -150, 'ORDER UP!', '#ffd76a', 40); for (let i = 0; i < 8; i++) FX.add({ type: 'star', x: d.x + U.rand(-80, 80), y: -40 + U.rand(-50, 10), life: U.rand(0.3, 0.5), size: U.rand(8, 16), color: '255,236,170', rot: Math.random() * 6 }); }
      f.pose(t < 0.36 ? K.panA : t < 0.75 ? K.panB : t < 1.4 ? K.wokB : t < 1.8 ? K.serve : t < 2.1 ? K.kiss : K.kiss2, t < 0.75 ? 34 : 18);
      focus(m, d.x - d.dir * 50, t > 0.45 && t < 1.3 ? -190 : -110, t > 0.45 && t < 1.3 ? 1.05 : 1.4, 6); return t >= 2.45;
    },
  };

  // GLYPH: holds down backspace
  KILLS.glyph.kill = {
    start(k, m) {
      const d = k.d; d.nm = (k.o.def.name || 'FOE').toLowerCase().replace(/\s+/g, '_');
      stage(m, k, (ctx) => {
        const G = SL.GlyphKit, t = k.t, fade = k.done ? Math.max(0, 1 - k.after * 1.5) : 1; if (!G || t < 0.3 || !fade) return; ctx.globalAlpha = fade;
        // the line they've become, and the cursor at the end of it
        const left = 1 - span(k, 0.85, 1.75), n = Math.ceil(d.nm.length * left), w = 300; ctx.fillStyle = '#050c08'; ctx.globalAlpha = fade * 0.92; ctx.lineWidth = 3; ctx.fillRect(d.x - w / 2, -258, w, 40); ctx.strokeRect(d.x - w / 2, -258, w, 40); ctx.globalAlpha = fade;
        const s = '> ' + d.nm.slice(0, n) + (Math.floor(t * 6) % 2 || left > 0 && left < 1 ? '█' : ' '); G.termLine(ctx, s, d.x - w / 2 + 16, -231, 24, left < 1 && left > 0 ? '#ff6a5a' : '#57ff86', 99, false);
        if (d.cells && left > 0) {
          ctx.save(); ctx.translate(d.x, -6); G.drawCells(ctx, d.cells.slice(0, d.n), d.s, d.hue, d.dim, t, 0.08, false);
          const c = d.cells[Math.max(0, d.n - 1)]; if (c && t > 0.85) { ctx.fillStyle = '#ff6a5a'; ctx.fillRect(c.i * G.CW * d.s - 3, c.j * G.CH * d.s - 4, G.CW * d.s + 6, G.CH * d.s + 8); } ctx.restore();
        }
      });
    },
    update(k, dt, m) {
      const f = k.f, o = k.o, K = f.def.K, d = marks(k, dt, m, 190), t = k.t, G = SL.GlyphKit; m.gradeT.dark = t < 1.9 ? 0.35 : 0;
      o.pup.set(t < 0.25 ? KNEEL : SPREAD, 24);
      if (at(k, 0.4)) {
        m.flash('87,255,134', 0.4); Au().play('zap', 0.8); m.cam.shake(8); d.s = 0.95; o.pup.snap(PANIC[0]); o.pup.solve(0); const q = 1.35, J = {};
        for (const n of ['head', 'neck', 'sh', 'hip', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) J[n] = { x: (o.pup.J[n].x - o.x) * q, y: (o.pup.J[n].y - o.y) * q }; J.s = d.s; J.facing = o.facing;
        // read like a page: top to bottom, left to right. It goes from the other end
        d.cells = G.raster(J, 'O_O').slice().sort((a, b) => a.j - b.j || a.i - b.i); d.n = d.cells.length; d.hue = tone(body(o), 0.45); d.dim = body(o); o.kv.hide = true;
      }
      if (t > 0.85 && d.cells && d.n > 0) {
        const n = Math.ceil(d.cells.length * (1 - E.in(span(k, 0.85, 1.75))));
        while (d.n > n) { const c = d.cells[--d.n]; if (Math.random() < 0.5) G.spray(d.x + c.i * G.CW * d.s, -6 + c.j * G.CH * d.s, 1, 240, undefined, c.c); if (d.n % 3 === 0) Au().play('tick', 0.5); }
      }
      if (at(k, 1.75)) { Au().play('boom', 0.5); Au().play('bell', 0.5); m.cam.shake(12); m.flash('255,106,90', 0.25); FX.ring(d.x, -70, { r0: 8, r1: 200, life: 0.35, color: '255,106,90', w: 6 }); say(d.x, -110, 'DELETED', '#ff8a7a', 46); }
      f.pose(t < 0.35 ? K.point : t < 0.7 ? (Math.floor(t * 12) % 2 ? K.typeA : K.typeB) : t < 0.82 ? K.enter0 : t < 1.8 ? K.enter1 : K.victory, 24);
      focus(m, d.x - d.dir * 60, -125, 1.3, 6); return t >= 2.45;
    },
  };

  // PUTTY: the animator's own thumb
  const SKIN = ['#eeb793', '#f8d0b0', '#cf8f6c'];
  KILLS.putty.kill = {
    start(k, m) {
      const d = k.d, c = body(k.o); d.pal = [c, tone(c, 0.25), tone(c, -0.22)]; d.ty = -900;
      stage(m, k, (ctx) => {
        const G = SL.PuttyKit, t = k.t, b = Math.floor(t * 7); if (!G) return; const x = d.x;
        if (d.flat) {
          G.lump(ctx, x, -9, 84, 10, 0, d.pal, 141, 3, 1.4, true);
          // the print it leaves
          ctx.strokeStyle = tone(d.pal[0], -0.35); ctx.lineWidth = 1.8; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x, -11, i * 10, i * 1.6, 0, 0, TAU); ctx.stroke(); } ctx.strokeStyle = 'rgba(52,26,38,0.9)'; xx(ctx, x, -14, 5, 58, 3.2);
        }
        if (d.ty > -880) {
          const y = d.ty, tw = d.tw || 0; ctx.save(); ctx.translate(x, y); ctx.rotate(tw);
          G.sausage(ctx, { x: 10, y: -330 }, { x: 0, y: -74 }, 90, 72, 0, SKIN, 152, b, 1.6);
          // (in his good jumper)
          G.lump(ctx, 14, -820, 122, 520, 0, ['#6f9be0', '#93b8f2', '#5681c6'], 153, b, 1.6); G.lump(ctx, 12, -322, 126, 34, 0, ['#93b8f2', '#b4cff8', '#6f9be0'], 154, b, 1.6);
          ctx.strokeStyle = 'rgba(52,26,38,0.55)'; ctx.lineWidth = 3.5; for (const q of [0, 13, 25]) { ctx.beginPath(); ctx.moveTo(-54, -226 + q); ctx.quadraticCurveTo(8, -212 + q, 62, -230 + q); ctx.stroke(); }
          ctx.fillStyle = '#fbe3d2'; ctx.strokeStyle = 'rgba(52,26,38,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, -112); ctx.quadraticCurveTo(-46, -36, 0, -26); ctx.quadraticCurveTo(46, -36, 40, -112); ctx.quadraticCurveTo(0, -132, -40, -112); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-20, -78, 7, 22, 0.1, 0, TAU); ctx.fill();
          ctx.restore();
        }
        // its shadow, growing
        if (t > 0.15 && t < 0.62) { ctx.globalAlpha = 0.3 * span(k, 0.15, 0.6); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, -3, 30 + 70 * span(k, 0.15, 0.6), 9, 0, 0, TAU); ctx.fill(); }
      });
    },
    update(k, dt, m) {
      const f = k.f, o = k.o, K = f.def.K, d = marks(k, dt, m, 230), t = k.t, q = Math.floor(t * 14) / 14, G = SL.PuttyKit, x = d.x; f.pup.fx.fps = 7; m.gradeT.dark = 0;
      o.pup.set(t < 0.25 ? KNEEL : PANIC[Math.floor(t * 9) % 2], 24);
      if (at(k, 0.1)) Au().play('whoosh', 0.6);
      if (t < 0.62) d.ty = U.lerp(-900, -4, E.in(U.clamp((q - 0.28) / 0.29, 0, 1)));
      if (at(k, 0.6)) { d.ty = -4; o.kv.hide = true; d.flat = true; G.splat(x, -20, 26, 620); Au().play('thunk', 1.3); Au().play('boom', 0.7); m.cam.shake(24); m.flash('255,240,246', 0.35); FX.dust(x, 0, 14); say(x - d.dir * 150, -190, 'SQUISH!', '#f27aa6', 54); }
      // a good press, and a twist to be sure
      if (t > 0.62 && t < 1.25) { d.ty = -4; d.tw = Math.sin(q * 19) * 0.07; for (const s of [0.8, 1.02]) if (at(k, s)) { G.splat(x, -14, 7, 320); Au().play('thunk', 0.6); m.cam.shake(8); } }
      if (t > 1.25) { d.tw = 0; d.ty = U.lerp(-4, -900, E.in(U.clamp((q - 1.3) / 0.42, 0, 1))); if (at(k, 1.3)) Au().play('pop', 1); }
      f.pose(t < 0.6 ? K.command || K.wave : t < 1.25 ? (Math.floor(t * 7) % 2 ? K.smashA : K.lobB) : Math.floor(t * 7) % 2 ? K.wave : K.victory, 40);
      focus(m, x - d.dir * 80, t < 1.7 ? -170 : -110, t < 1.7 ? 1.08 : 1.35, 6); return t >= 2.4;
    },
  };

  // ENGINEER: rings for the wrecking ball
  KILLS.engineer.kill = {
    start(k, m) {
      const d = k.d; d.a = -1.9;
      const RL = 430, PY = -490; d.pos = () => ({ x: d.x + d.dir * Math.sin(d.a) * RL, y: PY + Math.cos(d.a) * RL });
      stage(m, k, (ctx) => {
        if (d.x === undefined || k.t < 0.3) return; const p = d.pos(), x0 = d.x, L = Math.hypot(p.x - x0, p.y - PY), n = Math.round(L / 19);
        // the chain
        ctx.lineWidth = 4; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; ctx.save(); ctx.translate(U.lerp(x0, p.x, u), U.lerp(PY, p.y, u)); ctx.rotate(Math.atan2(p.y - PY, p.x - x0)); ctx.fillStyle = '#8f949e'; ctx.beginPath(); ctx.ellipse(0, 0, 13, i % 2 ? 7 : 3.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
        ctx.fillStyle = '#f0b429'; ctx.fillRect(x0 - 900, PY - 34, 1800, 30); ctx.strokeRect(x0 - 900, PY - 34, 1800, 30); ctx.fillStyle = '#26252b'; for (let i = -11; i < 11; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * 80, PY - 4); ctx.lineTo(x0 + i * 80 + 34, PY - 34); ctx.lineTo(x0 + i * 80 + 62, PY - 34); ctx.lineTo(x0 + i * 80 + 28, PY - 4); ctx.closePath(); ctx.fill(); }
        // the ball
        const G = ctx.createRadialGradient(p.x - 22, p.y - 26, 6, p.x, p.y, 66); G.addColorStop(0, '#a9aeb9'); G.addColorStop(0.45, '#5c616c'); G.addColorStop(1, '#2d2f36'); ctx.fillStyle = G; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y, 62, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(-d.dir * d.a); ctx.fillStyle = '#5c616c'; ctx.fillRect(-15, -76, 30, 18); ctx.strokeRect(-15, -76, 30, 18); ctx.restore();
      }, 'back');
    },
    update(k, dt, m) {
      const f = k.f, o = k.o, K = f.def.K, d = k.d, t = k.t, stuck = t > 0.92;
      const ox = o.x, oy = o.y; marks(k, dt, m, 330); m.gradeT.dark = 0;
      if (at(k, 0.05)) { Au().play('bell', 0.7); say(f.x, -200, 'TIMBER!', '#ffd76a', 34); }
      // over his head, through them, up the far side, and back
      if (t < 0.92) d.a = U.lerp(-1.9, 0, E.in(span(k, 0.35, 0.92))); else if (t < 1.4) d.a = 1.25 * E.out(span(k, 0.92, 1.4)); else if (t < 2.05) d.a = U.lerp(1.25, -0.8, E.inOut(span(k, 1.4, 2.05))); else d.a = U.lerp(-0.8, 0.1, E.inOut(span(k, 2.05, 2.6)));
      if (at(k, 0.92)) { m.flash('255,236,200', 0.55); m.cam.shake(30); m.cam.zoomPunch(0.1); Au().play('boom', 1.2); Au().play('clang', 1.2); FX.ring(d.x, -70, { r0: 10, r1: 260, life: 0.4, color: '255,210,120', w: 10 }); FX.sparks(d.x, -70, 24, '255,210,120', d.dir > 0 ? 0 : Math.PI, 1.6, 820); say(d.x, -230, 'WHAM!', '#ffffff', 60); }
      if (stuck) { const p = d.pos(), ps = SL.copyPose(new Array(14).fill(0), SPREAD); const q = Array.isArray(ps) ? ps : SPREAD.slice(); q[10] = -d.a * 0.9; o.x = p.x; o.y = p.y + 58; o.onGround = false; o.pup.set(q, 60); if (at(k, 1.4)) Au().play('whoosh', 0.9); if (Math.random() < dt * 14) FX.debris(p.x, p.y, 1, '150,150,158'); }
      else o.pup.set(t < 0.45 ? KNEEL : PANIC[Math.floor(t * 9) % 2], 22);
      f.pose(t < 0.35 ? K.command : t < 0.9 ? K.jackB : t < 1.5 ? K.think : K.thumbs, 20);
      focus(m, d.x - d.dir * 90, -190, 0.98, 6); return t >= 2.3;
    },
  };
})();
