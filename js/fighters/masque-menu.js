/* =====================================================================
   MASQUE's commands: how they look.
     - while she fights (and it's you playing her): five little paper tags
       fanned out at her shoulder, with their keys, their cooldowns, and
       what's been found out about whoever she's up against;
     - HER CUE: her parasol, opened right across the screen, with her and
       SOLILOQUY in the middle of it and a command on each rib. The row of
       footlights is the clock;
     - the panel that was picked, sweeping round until it's everything.
   What any of it does is in masque.js (f.mq.cue is the menu's state).
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, UI = SL.UI, Art = SL.Art, A = SL.MasqueArt, MK = SL.MasqueKit, OP = A.PO, INK = SL.INK, TAU = Math.PI * 2, { sin, cos, PI, min, max, abs } = Math;
  const D = SL.Roster.find((d) => d.id === 'masque'), K = D.K, MOODS = A.MOODS, RAD = PI / 180;
  const IV = '#f8eed9', GOLD = '#f2a93b';
  const HUB = { x: 322, y: 372 }, ANG = [-25.5, -8.7, 8.7, 25.5].map((a) => a * RAD), R0 = 292, R1 = 676;
  /** what each of them is called when it's done in full, and what that means */
  const SCENE = [['BREAK A LEG', 'Hit them until it helps'], ['FULL HOUSE', 'Every streamer at once'], ['WATERWORKS', 'One very large tear'], ['LAST WALTZ', 'She leads']];
  const SELF_POSE = [OP.over, OP.show, OP.weep, OP.waltz];
  const REST = { x: 34, y: 640, w: 292, h: 46 };
  const key = (i) => SL.Play.LABEL.ab[i];

  /** a rib of the parasol: a panel that widens toward its rim, lying along +x */
  function rib(ctx, r0, r1, w0, w1) { ctx.beginPath(); ctx.moveTo(r0, -w0 / 2); ctx.lineTo(r1, -w1 / 2); ctx.quadraticCurveTo(r1 - 22, 0, r1, w1 / 2); ctx.lineTo(r0, w0 / 2); ctx.quadraticCurveTo(r0 + 9, 0, r0, -w0 / 2); ctx.closePath(); }
  function cap(ctx, x, y, r, label, fill, ink) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = r * 0.17; ctx.stroke(); Art.text(ctx, label, x, y + r * 0.42, { size: r * 1.18, color: ink || INK }); }
  /** tried and no good / the one / nobody knows yet */
  function verdict(ctx, x, y, r, v, blind) {
    ctx.save(); ctx.translate(x, y); ctx.lineCap = ctx.lineJoin = 'round';
    if (blind || !v) Art.text(ctx, blind ? '–' : '?', 0, r * 0.62, { size: r * 1.8, color: IV, stroke: INK, sw: r * 0.42 });
    else if (v === 1) for (const [c, l] of [[INK, 0.62], [IV, 0.28]]) { ctx.strokeStyle = c; ctx.lineWidth = r * l; ctx.beginPath(); ctx.moveTo(-r * 0.52, -r * 0.52); ctx.lineTo(r * 0.52, r * 0.52); ctx.moveTo(r * 0.52, -r * 0.52); ctx.lineTo(-r * 0.52, r * 0.52); ctx.stroke(); }
    else { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.46 : r; ctx.lineTo(cos(a) * q, sin(a) * q); } ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = r * 0.24; ctx.stroke(); }
    ctx.restore();
  }
  /** what's known, as the menu shows it: once three are ruled out, there's only one left */
  function known(b, blind) { if (blind) return [0, 0, 0, 0]; const v = b.tried.slice(), no = v.filter((q) => q === 1).length; if (no === 3 && v.indexOf(2) < 0) v[b.weak] = 2; return v; }

  // the two of them, big
  let her = null, herDef = null;
  function big(def, sc) { if (!her || herDef !== def) { her = new SL.Puppet(def, sc); her.snap(K.cutin); herDef = def; } her.scale = sc; return her; }
  const lastT = { t: 0 };
  /** she's drawn by hand here, so she needs moving by hand: called once a frame, dt from the menu's own clock */
  function pose(p, k, x, y, dt) { p.set(k, 20); p.place(x, y, 1, true); p.resetRoot = p.resetRoot || false; p.update(U.clamp(dt, 0, 0.05)); }

  const S = {
    /** her menu is up (or the panel that was picked is) */
    on(f) { const C = f.mq && f.mq.cue; return C && (C.ph === 'menu' || C.ph === 'cut') ? C : null; },
    /** a tap or a click on it: true if it landed on a command */
    tap(f, p) {
      const C = this.on(f); if (!C || C.ph !== 'menu' || !C.human) return !!C; if (C.t < 0.12) return true;
      if (p.x < REST.x + REST.w + 10 && p.y > REST.y - 10) { C.tap = 4; return true; }
      const dx = p.x - HUB.x, dy = p.y - HUB.y, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx); if (r > R0 - 40 && r < R1 + 90) { let b = -1, bd = 12 * RAD; ANG.forEach((q, i) => { const g = abs(q - a); if (g < bd) { bd = g; b = i; } }); if (b >= 0) { C.tap = b; return true; } } return true;
    },
    draw(ctx, f, m) {
      const C = f.mq && f.mq.cue; if (!C) return; const dt = C.dw === undefined ? 1 / 60 : max(0, C.t - C.dw) || 0; C.dw = C.t; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; if (C.ph === 'menu') this.menu(ctx, f, m, C, dt); else if (C.ph === 'cut') this.cut(ctx, f, m, C, dt); else this.frame(ctx, C); ctx.restore(); ctx.globalAlpha = 1;
    },

    menu(ctx, f, m, C, dt) {
      const t = C.t, e = U.ease.outBack(U.clamp(t / 0.24, 0, 1)), q = U.clamp(t / 0.18, 0, 1), sel = C.sel, M = MOODS[sel], left = 1 - U.clamp(t / C.dur, 0, 1), b = MK.book(f, f.opp), blind = MK.shy(f, b), know = known(b, blind);
      ctx.fillStyle = 'rgba(6,24,29,' + 0.7 * q + ')'; ctx.fillRect(0, 0, 1280, 720);
      // the parasol
      ctx.save(); ctx.translate(HUB.x, HUB.y); A.wheel(ctx, 640 * e, t * 0.1 + (1 - e) * 1.6, { n: 16, a: '#125f69', b: '#0d4a53', band: '#0a3a42', hub: GOLD, lw: 4 }); ctx.save(); ctx.rotate(-t * 0.2); ctx.strokeStyle = 'rgba(242,169,59,0.85)'; ctx.lineWidth = 7; ctx.setLineDash([26, 18]); ctx.beginPath(); ctx.arc(0, 0, 548 * e, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      // a wash of the mood that's lit
      ctx.globalAlpha = 0.9 * q; ctx.fillStyle = M.c; const w = 9.2 * RAD; C.a = C.a === undefined ? ANG[sel] : U.damp(C.a, ANG[sel], 22, dt); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 628 * e, C.a - w, C.a + w); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(0, 0, 268 * e, 0, TAU); ctx.fillStyle = M.c; ctx.fill(); ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = M.d; ctx.globalAlpha = 0.25; for (let i = 0; i < 16; i += 2) { const a = i * TAU / 16 + t * 0.35; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 262 * e, a, a + TAU / 16); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 0.34; ctx.font = '900 330px ' + UI.JP; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = M.l; ctx.fillText(M.k, -40, -14); ctx.textBaseline = 'alphabetic'; ctx.restore();
      // the two of them
      C.sp = C.sp || A.copyPose(OP.float); A.mixTo(C.sp, SELF_POSE[sel], 1 - Math.exp(-15 * dt)); const up = (1 - U.ease.out(q)) * 260;
      ctx.save(); ctx.beginPath(); ctx.arc(HUB.x, HUB.y, 268, 0, PI); ctx.lineTo(HUB.x - 268, -300); ctx.lineTo(HUB.x + 400, -300); ctx.lineTo(HUB.x + 268, HUB.y); ctx.closePath(); ctx.clip(); A.other(ctx, HUB.x + 66, 738 + up, { s: 2.25, dir: 1, mood: sel, t: t * 1.2 + 2, pose: C.sp, pal: f.def.mqPal }); ctx.restore();
      const p = big(f.def, 3.5); p.fx.mood = sel; p.fx.open = U.damp(p.fx.open === undefined ? 1 : p.fx.open, sel ? 1 : 0, 18, dt); p.fx.face = undefined; p.glow = 0; pose(p, MK.MPOSE[sel], HUB.x - 122, 712 + up * 1.4, dt); ctx.save(); ctx.beginPath(); ctx.rect(-10, -10, 1300, 730); ctx.clip(); p.draw(ctx); ctx.restore();
      // the commands
      const order = [0, 1, 2, 3].filter((i) => i !== sel).concat(sel); for (const i of order) {
        const N = MOODS[i], on = i === sel, z = U.ease.outBack(U.clamp((t - 0.06 - i * 0.035) / 0.2, 0, 1)); if (z <= 0) continue; const v = know[i], ox = (z - 1) * 300 + (on ? 34 + (C.nudge > 0 ? 0 : 0) + sin(t * 7) * 3 : 0), g = on ? 1.14 : 1; ctx.save(); ctx.globalAlpha = min(1, z * 1.5); ctx.translate(HUB.x, HUB.y); ctx.rotate(ANG[i]); ctx.translate(ox, 0);
        ctx.save(); ctx.translate(9, 11); rib(ctx, R0, R1, 58 * g, 118 * g); ctx.fillStyle = 'rgba(4,16,19,0.55)'; ctx.fill(); ctx.restore();
        rib(ctx, R0, R1, 58 * g, 118 * g); ctx.fillStyle = on ? N.c : IV; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = on ? N.d : N.c; ctx.globalAlpha *= on ? 0.28 : 1; ctx.beginPath(); ctx.moveTo(R1 - 128, -90); ctx.lineTo(R1 + 40, -90); ctx.lineTo(R1 + 40, 90); ctx.lineTo(R1 - 104, 90); ctx.closePath(); ctx.fill(); ctx.restore(); rib(ctx, R0, R1, 58 * g, 118 * g); ctx.strokeStyle = INK; ctx.lineWidth = on ? 6 : 4.5; ctx.stroke(); if (on) { ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 2.4; rib(ctx, R0 + 7, R1 - 8, 58 * g - 13, 118 * g - 15); ctx.stroke(); }
        cap(ctx, R0 + 34, 0, on ? 23 : 20, key(i), on ? IV : N.c, on ? INK : '#ffffff');
        ctx.save(); ctx.transform(1, 0, -0.16, 1, 0, 0); Art.text(ctx, N.name, R0 + 68, on ? 6 : 14, { size: on ? 52 : 42, align: 'left', color: on ? '#fffaf0' : INK, stroke: on ? INK : undefined, sw: 9 }); ctx.restore();
        if (on) Art.text(ctx, SCENE[i][1], R0 + 68, 29, { size: 16.5, font: UI.FONT2, weight: '700', align: 'left', color: '#fffaf0' });
        ctx.save(); ctx.translate(R1 - 58, 2); ctx.rotate(-ANG[i] * 0.6); Art.text(ctx, N.k, 0, 25, { size: on ? 78 : 66, font: UI.JP, weight: '900', color: on ? N.l : '#fffaf0', stroke: INK, sw: on ? 9 : 7 }); ctx.restore();
        verdict(ctx, R1 - 138, on ? -16 : 0, v === 2 ? 21 : 15, v, blind); ctx.restore();
      }
      // the heading, and sitting this one out
      ctx.save(); ctx.translate(30 - (1 - U.ease.out(q)) * 500, 62); ctx.rotate(-0.045); UI.slant(ctx, -60, -40, 520, 58, 16, IV, INK, 4); ctx.save(); ctx.transform(1, 0, -0.14, 1, 0, 0); Art.text(ctx, 'WHAT\'S MY MOTIVATION?', 6, 4, { size: 43, align: 'left', color: INK }); ctx.restore(); ctx.restore();
      if (C.human) { const R = REST, y = R.y + (1 - U.ease.out(q)) * 120; ctx.save(); UI.slant(ctx, R.x, y, R.w, R.h, 12, '#0a3a42', INK, 4); UI.slant(ctx, R.x + 5, y + 5, R.w - 10, R.h - 10, 10, null, 'rgba(70,168,115,0.9)', 2); cap(ctx, R.x + 32, y + 23, 15, key(4), '#46a873', '#ffffff'); Art.text(ctx, 'CATCH HER BREATH  +7%', R.x + 58, y + 30, { size: 19, font: UI.FONT2, weight: '700', align: 'left', color: IV }); ctx.restore(); }
      // whoever it's about
      this.foe(ctx, f, C, know, blind, q);
      // the footlights: they go out one by one
      const n = 8, x0 = 984, x1 = 1246; for (let i = 0; i < n; i++) { const x = U.lerp(x0, x1, i / (n - 1)), lit = left * n > i, part = U.clamp(left * n - i, 0, 1), y = 712 + (1 - U.ease.out(q)) * 60; if (lit) { ctx.save(); ctx.globalAlpha = 0.24 * part; ctx.fillStyle = '#ffe7ae'; ctx.beginPath(); ctx.moveTo(x - 9, y - 16); ctx.lineTo(x + 9, y - 16); ctx.lineTo(x + 22, y - 44); ctx.lineTo(x - 22, y - 44); ctx.closePath(); ctx.fill(); ctx.restore(); } ctx.fillStyle = lit ? (left < 0.3 ? '#ff8d5c' : '#ffd668') : '#243d42'; ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(x, y - 6, 15, PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); if (lit) { ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(x - 4, y - 12, 3.4, 0, TAU); ctx.fill(); } }
      if (C.human) Art.text(ctx, SL.Input.touchMode ? 'TAP ONE' : 'A  D  AND  J,  OR ITS OWN KEY', (x0 + x1) / 2, 662, { size: 15, font: UI.FONT2, weight: '700', color: IV, stroke: INK, sw: 4 });
    },

    /** the one it's about to happen to: a card with their face on it, and what she knows */
    foe(ctx, f, C, know, blind, q) {
      const o = C.foe || f.opp; if (!o) return; const x = 1158 + (1 - U.ease.out(q)) * 300, y = 366, def = o.def; ctx.save(); ctx.translate(x, y); ctx.rotate(0.035); ctx.fillStyle = 'rgba(4,16,19,0.55)'; ctx.fillRect(-103 + 8, -132 + 10, 206, 264); ctx.fillStyle = IV; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(-103, -132, 206, 264); ctx.strokeRect(-103, -132, 206, 264); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.strokeRect(-95, -124, 190, 248);
      try { if (!def.boss) UI.portrait(ctx, def, 0, -46, 60, C.t, true); else Art.text(ctx, '!', 0, -20, { size: 90, color: def.colors ? def.colors.main : INK, stroke: INK, sw: 8 }); } catch (e) { /* a face that can't be drawn small */ }
      const nm = SL.nameOf ? SL.nameOf(o) : def.name, sz = min(30, 330 / max(6, nm.length)); Art.text(ctx, nm, 0, 48, { size: sz * 1.12, color: INK }); const h = U.clamp(o.hp / o.maxHp, 0, 1); ctx.fillStyle = '#0a3a42'; ctx.fillRect(-80, 57, 160, 10); ctx.fillStyle = '#e4532f'; ctx.fillRect(-80, 57, 160 * h, 10); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.strokeRect(-80, 57, 160, 10);
      for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(-63 + i * 42, 91); ctx.globalAlpha = know[i] === 1 || blind ? 0.35 : 1; A.mask(ctx, 14, i, { lw: 1.6 }); ctx.restore(); if (know[i]) verdict(ctx, -63 + i * 42 + 10, 101, 8, know[i]); }
      ctx.restore();
    },

    /** the panel that was picked opens until there's nothing else, and there's SOLILOQUY */
    cut(ctx, f, m, C, dt) {
      if (C.pick >= 4) { ctx.fillStyle = 'rgba(6,24,29,' + 0.6 * (1 - U.clamp(C.t / C.L, 0, 1)) + ')'; ctx.fillRect(0, 0, 1280, 720); return; }
      const i = C.pick, M = MOODS[i], t = C.t, k = U.clamp(t / 0.16, 0, 1), out = U.ease.in2(U.clamp((t - (C.L - 0.13)) / 0.13, 0, 1)), half = U.lerp(9.2 * RAD, PI, U.ease.inOut(k));
      // it leaves the way a curtain does
      ctx.beginPath(); const x = U.lerp(-140, 1420, out); ctx.moveTo(x, 0); ctx.lineTo(1300, 0); ctx.lineTo(1300, 720); ctx.lineTo(x - 130, 720); ctx.closePath(); ctx.clip();
      if (k < 1) { ctx.fillStyle = 'rgba(6,24,29,0.7)'; ctx.fillRect(0, 0, 1280, 720); ctx.save(); ctx.translate(HUB.x, HUB.y); A.wheel(ctx, 640, 0.4, { n: 16, a: '#125f69', b: '#0d4a53', band: '#0a3a42', lw: 4 }); ctx.restore(); }
      ctx.save(); ctx.translate(HUB.x, HUB.y); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1500, ANG[i] - half, ANG[i] + half); ctx.closePath(); ctx.fillStyle = M.c; ctx.fill(); ctx.save(); ctx.clip(); ctx.translate(330, -40); ctx.fillStyle = M.d; ctx.globalAlpha = 0.26; for (let j = 0; j < 18; j += 2) { const a = j * TAU / 18 + t * 0.9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1500, a, a + TAU / 18); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 0.5; ctx.font = '900 660px ' + UI.JP; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = M.l; const z = U.lerp(1.35, 1.05, U.ease.out(U.clamp(t / 0.4, 0, 1))); ctx.save(); ctx.scale(z, z); ctx.fillText(M.k, 0, 10); ctx.restore(); ctx.textBaseline = 'alphabetic'; ctx.restore(); if (k < 1) { ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke(); } ctx.restore();
      const s = U.ease.out(U.clamp((t - 0.05) / 0.2, 0, 1)), dr = t * 34; if (s <= 0) return;
      // its face, between its hands
      const hx = 910 + (1 - s) * 420 - dr, hy = 318, wd = U.lerp(70, 300, U.ease.outBack(U.clamp((t - 0.1) / 0.24, 0, 1))); ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.06); A.mask(ctx, 214, i, { t: t + 0.4, glow: '#ffffff' }); A.glove(ctx, -wd, 90, -1.15, 'open', 74, '#ffffff'); ctx.save(); ctx.scale(-1, 1); A.glove(ctx, -wd, 70, -1.15, 'open', 74, '#ffffff'); ctx.restore(); ctx.restore();
      const p = big(f.def, 4.6); p.fx.mood = i; p.fx.open = i ? 1 : 0; pose(p, MK.MPOSE[i], 250 - (1 - s) * 420 + dr, 800, dt); p.draw(ctx);
      // and what it's called
      ctx.save(); ctx.translate(640, 630); ctx.rotate(-0.045); const g = U.ease.out(U.clamp((t - 0.1) / 0.16, 0, 1)); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-760, -58); ctx.lineTo(-760 + 1560 * g, -58); ctx.lineTo(-790 + 1560 * g, 44); ctx.lineTo(-760, 44); ctx.closePath(); ctx.fill(); ctx.fillStyle = GOLD; ctx.fillRect(-760, 50, 1540 * g, 9); ctx.save(); ctx.transform(1, 0, -0.16, 1, 0, 0); ctx.globalAlpha = g; Art.text(ctx, SCENE[i][0], U.lerp(60, 160, g), 30, { size: 104, color: IV }); ctx.restore(); ctx.restore();
    },
    /** while the scene's on: a strip of its colour top and bottom */
    frame(ctx, C) { if (C.pick > 3 || C.pick < 0) return; const M = MOODS[C.pick], q = min(1, C.t * 8); void q; UI.slant(ctx, -40, -14, 1400, 34, 30, M.c, INK, 4); UI.slant(ctx, -60, 700, 1400, 40, 30, M.c, INK, 4); },
  };
  D.screen = S;

  // ---------------- the tags at her shoulder ----------------
  function tags(ctx, f) {
    const m = f.m; if (!m || m.player !== f || m.phase !== 'fight' || f.hp <= 0 || m.timeStop || m.cine || SL.Input.touchMode || SL.Settings.get('hideIcons')) return;
    const M = MK.mq(f), now = m.t, dt = U.clamp(now - (M.tt === undefined ? now : M.tt), 0, 0.05); M.tt = now; const o = f.opp, sd = -f.facing, free = f.isFree(), hit = f.isHit(), crowd = o && U.sign(o.x - f.x) === sd && abs(o.x - f.x) < 190 && abs(o.y - f.y) < 170;
    if (M.tx === undefined || abs(M.tx - f.x) > 260) { M.tx = f.x; M.ty = f.y; M.ts = sd; M.ta = 0; } M.tx = U.damp(M.tx, f.x, 13, dt); M.ty = U.damp(M.ty, f.y, 13, dt); M.ts = U.damp(M.ts, sd, 11, dt); M.ta = U.damp(M.ta, hit ? 0.3 : crowd ? 0.35 : free ? 1 : 0.42, 8, dt); if (M.ta < 0.03) return;
    const b = o ? MK.book(f, o) : null, blind = b && MK.shy(f, b), know = b ? known(b, blind) : [0, 0, 0, 0], R = 78, flip = M.ts < 0 ? -1 : 1, open = abs(M.ts);
    ctx.save(); ctx.translate(M.tx, M.ty - 70); ctx.lineJoin = 'round';
    for (let i = 0; i < 5; i++) {
      const cue = i === 4, N = cue ? { c: '#12707a', name: 'HER CUE', l: '#ffe6b8' } : MOODS[i], cd = f.cds[i], full = f.def.abilities[i].cd, rdy = cd <= 0, a = (-76 + i * 27) * RAD * open, x = cos(a) * R * M.ts, y = sin(a) * R * 1.12; if (rdy && M['r' + i] === false) M['p' + i] = 0.22; M['r' + i] = rdy; if (M['p' + i] > 0) M['p' + i] -= dt; const z = 1 + max(0, M['p' + i] || 0) * 1.4;
      ctx.save(); ctx.globalAlpha = M.ta * (rdy ? 1 : 0.78); ctx.translate(x, y); ctx.rotate(a * 0.42 * flip); ctx.scale(z, z); const W = cue ? 92 : 80, H = 22; // it lies outward from her
      const path = () => { ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(flip * W, -H / 2 - 1); ctx.quadraticCurveTo(flip * (W - 6), 0, flip * W, H / 2 + 1); ctx.lineTo(0, 8); ctx.closePath(); };
      path(); ctx.fillStyle = rdy ? N.c : '#cfc8b8'; ctx.fill(); if (!rdy) { ctx.save(); path(); ctx.clip(); ctx.fillStyle = N.c; ctx.globalAlpha *= 0.55; const q = W * (1 - cd / full); ctx.fillRect(flip > 0 ? 0 : -q, -20, q, 40); ctx.restore(); } path(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.beginPath(); ctx.arc(flip * 12, 0, 9.5, 0, TAU); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); Art.text(ctx, key(i), flip * 12, 5.4, { size: 15, color: INK }); Art.text(ctx, N.name, flip * (cue ? 53 : 48), 5.4, { size: 15, color: '#fffaf0', stroke: INK, sw: 3 }); if (!cue && know[i]) verdict(ctx, flip * (W + 5), 0, know[i] === 2 ? 9 : 6.5, know[i]); ctx.restore();
    }
    ctx.restore();
  }
  D.overlay = function (ctx, f) { tags(ctx, f); };
  SL.MasqueMenu = { SCENE, S, tags, lastT };
})();
