/* Stick Legends — how NULL ends it. Most days it's Ctrl+X: he puts a box round their head and takes out what's in the box.
   In a Grand Final he saves first, and then he goes back and does it again until he's got one he likes. He keeps all of them. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, A = SL.NullArt, P = SL.P, PO = SL.POSES, INK = SL.INK, { min, max, sin, PI } = Math, E = U.ease, Au = () => SL.Audio, rnd = SL.Doodle.rnd;
  const { K, pal, c3, Bit, smear, burst, still, pixels, tears, marquee, dialog, cursor, label, hexRGB, CYAN, MAG } = A;
  const kat = (k, t) => k.pt < t && k.t >= t, span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1), focus = (m, x, y, z, kk) => { m.focus = { x, y, z, k: kk || 5 }; }, gore = () => SL.Gore && SL.Gore.on();
  const juice = (o) => o.def.inside || (o.def.base && o.def.base.inside) || undefined;
  /** what comes out of them: blood, or (with the blood off) bits of picture */
  const spill = (o, x, y, dir, n, p) => { if (gore()) SL.Gore.spray(x, y, dir, n, p, juice(o)); else for (let i = 0; i < n * 0.4; i++) FX.add({ type: 'pixel', x, y, vx: (dir || U.rand(-0.6, 0.6)) * U.rand(40, 380) * p, vy: -U.rand(80, 560) * p, ay: 1500, floor: 0, life: U.rand(0.5, 1), size: U.rand(4, 9), color: U.pick([CYAN, MAG, hexRGB((o.def.colors && o.def.colors.main) || '#888')]), add: false }); };
  const splat = (v) => { Au().play(gore() ? 'splat' : 'crunch', v); };
  /** both of them on the floor, the loser on their mark */
  function marks(k, dt, m, gap) { const { f, o, d } = k; if (d.x === undefined) { d.dir = U.sign(o.x - f.x) || f.facing || 1; d.x = U.clamp(o.x, 420, m.arena.width - 420); } for (const q of [f, o]) { q.vx = q.vy = 0; if (q === o && d.noY) continue; q.y = U.damp(q.y, 0, 14, dt); if (q.y > -1) q.y = 0; q.onGround = q.y >= -1; } if (!d.noX) o.x = U.damp(o.x, d.x, 9, dt); if (gap) { f.x = U.damp(f.x, d.x - d.dir * gap, 7, dt); f.facing = d.dir; o.facing = -d.dir; } return d; }

  const BW = 300, BH = 280, BX = 150, BY = 226, Z = 2;
  /** a picture of them as they are this second (their feet at BX, BY). headless: with that left out */
  function bake(o, headless) { const c = document.createElement('canvas'); c.width = BW * Z; c.height = BH * Z; const g = c.getContext('2d'), p = o.pup, a = p.alpha, fl = p.flash; g.scale(Z, Z); g.translate(BX - o.x, BY - o.y); p.alpha = 1; p.flash = 0; p.draw(g, { alpha: 1, noHead: !!headless }); p.alpha = a; p.flash = fl; return c; }
  const checks = (ctx, x0, y0, w, h) => { const q = 7; ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, y0, w, h); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip(); ctx.fillStyle = '#c4c6d2'; for (let i = 0; i * q < w; i++) for (let j = 0; j * q < h; j++) if ((i + j) % 2) ctx.fillRect(x0 + i * q, y0 + j * q, q, q); ctx.restore(); };

  // =====================================================================
  // CTRL+X
  // =====================================================================
  const FEEL = P(0.05, 0.0, 2.75, 1.0, 2.55, 1.15, 0.16, -0.1, -0.16, -0.1), PAT = P(0.1, 0.0, 3.0, 0.55, 2.2, 1.5, 0.2, -0.16, -0.14, -0.1), HOLD = P(-0.04, 0.05, 1.7, 0.3, -0.3, 0.8, 0.16, -0.1, -0.18, -0.08);
  function killStep(k, dt, m) {
    const { f, o } = k, d = marks(k, dt, m, 185), t = k.t, D = d.dir, B = pal(f);
    if (kat(k, 0.01)) {
      m.gradeT.dark = 0.12; d.cx = f.x + D * 60; d.cy = -180; d.box = null; d.heads = []; Au().play('crackle', 0.5);
      m.addEnt(new Bit(f, { life: 99, layer: 'front', draw(ctx) {
        const b = d.box; if (d.hole > 0 && b) { ctx.globalAlpha = d.hole; checks(ctx, b.x0, b.y0, b.w, b.h); ctx.globalAlpha = 1; } if (b && d.ba > 0) marquee(ctx, b.x0, b.y0, b.x0 + b.w * d.bk, b.y0 + b.h * d.bk, k.t, d.ba);
        const img = (x, y, r, s, a) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); ctx.drawImage(d.cut, 0, 0, d.cut.width, d.cut.height, -b.w / 2, -b.h / 2, b.w, b.h); ctx.restore(); };
        for (const h of d.heads) img(h.x, h.y, h.r, 1, 1); if (d.cut && d.held > 0) { img(d.cx - 26, d.cy - 26, 0, 1, 0.92 * d.held); marquee(ctx, d.cx - 26 - b.w / 2, d.cy - 26 - b.h / 2, d.cx - 26 + b.w / 2, d.cy - 26 + b.h / 2, k.t, 0.9 * d.held); }
        if (d.key && k.t - d.key.t < 0.75) { const u = k.t - d.key.t; ctx.globalAlpha = U.clamp((0.75 - u) * 4, 0, 1); label(ctx, d.key.s, d.key.x, d.key.y - 16 * E.out(min(1, u * 3)), 30, '#ffffff'); ctx.globalAlpha = 1; } if (k.t < 3.6) cursor(ctx, d.cx, d.cy, 1.9, B, d.down);
      } }));
    }
    focus(m, d.x - D * 50, t < 2.2 ? -120 : -100, t < 2.2 ? 1.5 : 1.3, 4); const J = o.pup.J;
    if (t < 0.95) {
      o.pup.set(t < 0.4 ? PO.hurt2 : PO.stand, 8); f.pose(t < 0.2 ? K.idle : K.point, 12); if (t > 0.42 && !d.box) { const s = J.s, w = 62 * s, h = 62 * s; d.box = { x0: J.head.x - w / 2, y0: J.neck.y + 2 * s - h, w, h }; Au().play('tick', 1.4); d.down = true; }
      const b = d.box; if (b) { b.x0 = J.head.x - b.w / 2; b.y0 = J.head.y - b.h * 0.56; } d.bk = E.inOut(span(k, 0.44, 0.78)); d.ba = b ? 1 : 0; const tx = b ? b.x0 + b.w * d.bk : J.head.x - 38, ty = b ? b.y0 + b.h * d.bk : J.head.y - 48; d.cx = b ? tx : U.damp(d.cx, tx, 12, dt); d.cy = b ? ty : U.damp(d.cy, ty, 12, dt); if (kat(k, 0.8)) { d.down = false; Au().play('tick', 1, 1.3); } return false;
    }
    // it isn't there any more. They haven't noticed
    if (kat(k, 0.95)) {
      const b = d.box; b.x0 = J.head.x - b.w / 2; b.y0 = J.head.y - b.h * 0.56; const c = (d.cut = document.createElement('canvas')); c.width = b.w * 2; c.height = b.h * 2; const g = c.getContext('2d'); g.scale(2, 2); g.beginPath(); g.rect(0, 0, b.w, b.h); g.clip(); g.translate(-b.x0, -b.y0); o.pup.alpha = 1; o.pup.flash = 0; o.pup.draw(g); o.kv = { headless: true }; d.hole = 1; d.held = 1; d.key = { s: 'CTRL+X', t, x: d.x, y: b.y0 - 26 }; Au().play('snap', 1.1); Au().play('slice', 0.9, 1.3); m.hitstop = max(m.hitstop, 0.05);
    }
    d.hole = max(0, 1 - span(k, 1.2, 1.35)); d.ba = max(0, 1 - span(k, 1.15, 1.3)); if (t < 2.32) { d.cx = U.damp(d.cx, f.x + D * 78, 6, dt); d.cy = U.damp(d.cy, -132, 6, dt); f.pose(HOLD, 9); f.pup.tgt[1] = -0.15; }
    if (t < 1.95) { o.pup.set(t < 1.3 ? PO.stand : t < 1.52 ? FEEL : Math.floor(t * 9) % 2 ? PAT : FEEL, t < 1.52 ? 9 : 20); return false; }
    // now they have
    const n = J.neck; if (kat(k, 1.95)) { splat(1.2); Au().play('crunch', 0.7); m.cam.shake(8); spill(o, n.x, n.y, 0, 34, 1.4); }
    if (t < 3.1 && Math.random() < dt * (t < 2.6 ? 70 : 26)) spill(o, n.x, n.y, 0, 3, 1.1 - (t - 1.95) * 0.5); o.pup.set(t < 2.2 ? FEEL : t < 2.55 ? PO.kneel : PO.down, t < 2.55 ? 9 : 7); if (kat(k, 2.72)) { Au().play('land', 0.9); m.cam.shake(5); FX.dust(o.x, 0, 6); }
    // pasted. And again. And again
    const T = [2.35, 2.5, 2.62, 2.73, 2.83, 2.92, 3.0]; T.forEach((q, i) => { if (kat(k, q)) { const x = d.x - D * (96 - i * 34) + rnd(i, 3) * 12; d.heads.push({ x, y: -250 - i * 14, vx: rnd(i, 5) * 70, vy: 60, r: rnd(i, 4) * 0.5, vr: rnd(i, 6) * 6 }); d.key = { s: i ? 'CTRL+V x' + (i + 1) : 'CTRL+V', t, x: d.x - D * 60, y: -262 }; Au().play('tick', 1.3, 1 + i * 0.08); Au().play('snap', 0.5); burst(f, x, -250 - i * 14, 40, { life: 0.16, w: 5 }); d.held = 0; } });
    if (t > 2.32) { d.cx = U.damp(d.cx, d.x - D * (96 - min(6, d.heads.length) * 34), 20, dt); d.cy = U.damp(d.cy, -262, 14, dt); d.down = t < 3.05 && t % 0.12 < 0.06; f.pose(t < 3.1 ? K.point : t < 3.6 ? K.shrug : K.idle, 12); }
    for (const h of d.heads) { const R0 = d.box.h * 0.2; h.vy += 1900 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.r += h.vr * dt; if (h.y > -R0) { h.y = -R0; if (h.vy > 160) { h.vy *= -0.34; Au().play('thunk', 0.25, 1.2); } else h.vy = 0; h.vx *= 0.9; h.vr = (h.vx / R0) * 1; } }
    return t > 3.95;
  }

  // =====================================================================
  // QUICKSAVE
  // =====================================================================
  const TRY = [[1.0, 1.85, 2.15], [2.2, 3.05, 3.35], [3.4, 4.2, 4.5]], COUNT = [4, 5, 7, 11, 18, 29, 41, 58, 73, 88, 98], MT = 4.55, MD = 0.1, ASK = MT + COUNT.length * MD, END = ASK + 1.15;
  /** how they are, u seconds into try n. (It has to run backwards as well, so there's no working it out as it goes) */
  function dead(n, u, k) {
    const { o, d } = k, D = d.dir; if (u <= 0) { o.kv = null; d.head = null; return; }
    if (n === 0) { o.kv = { headless: true }; const q = min(u, 0.86); d.head = { x: d.x + D * 330 * q, y: -104 - 560 * q + 900 * q * q, r: D * 9 * q }; if (d.head.y > -10) d.head.y = -10; o.pup.set(u < 0.3 ? PO.hurt : PO.kneel, 14); } else if (n === 1) { const q = E.out(min(1, u / 0.5)); o.kv = { cuts: [0], sep: 4 + 40 * q, prot: 0.52 * q * q, cx: d.x, cy: -58 }; o.pup.set(PO.stand, 30); } else { const q = E.out(min(1, u / 0.05)); o.kv = { sx: 1 + 1.7 * q, sy: 1 - 0.88 * q, cx: d.x, cy: 0 }; o.pup.set(PO.kneel, 30); }
  }
  function osd(ctx, k, d, B) {
    const t = k.t, s = d.osd; if (!s) return; ctx.save(); ctx.translate(64, 118); label(ctx, s.big, 0, 0, 46, '#ffffff', 'left'); if (s.sm) label(ctx, s.sm, 2, 42, 22, c3(B.cy), 'left'); const rew = s.rew; ctx.lineJoin = 'round'; ctx.restore();
    if (rew) { for (const x of [598, 640]) { ctx.beginPath(); ctx.moveTo(x + 40, 316); ctx.lineTo(x, 344); ctx.lineTo(x + 40, 372); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill(); } for (let i = 0; i < 4; i++) { const y = ((t * 520 + i * 190) % 760) - 20; ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffffff'; for (let j = 0; j < 14; j++) ctx.fillRect(((j * 131 + i * 57) % 1280) + rnd(j, i) * 30, y + (j % 4) * 7, 40 + (j * 37) % 90, 3); ctx.globalAlpha = 0.12; ctx.fillRect(0, y - 4, 1280, 34); } ctx.globalAlpha = 1; }
  }
  function finaleStep(k, dt, m) {
    const { f, o } = k, d = marks(k, dt, m, 0), t = k.t, D = d.dir, B = pal(f), stand = (x) => U.clamp(x, 40, m.arena.width - 40);
    if (kat(k, 0.01)) {
      d.tm = f.pup.pose.slice(); d.osd = { big: 'QUICKSAVE', sm: '' }; d.rain = []; d.pile = []; m.gradeT.dark = 0.35; d.pics = null; Au().play('tick', 1.2);
      m.addEnt(new Bit(f, { life: 99, layer: 'front', draw(ctx) {
        const I = d.pics; if (d.head && I) { ctx.save(); ctx.translate(d.head.x, d.head.y); ctx.rotate(d.head.r); ctx.drawImage(I.head, -40, -40, 80, 80); ctx.restore(); }
        ctx.save(); ctx.beginPath(); ctx.rect(d.x - 1500, -2500, 3000, 2506); ctx.clip(); // (nobody sticks out through the bottom of the floor)
        for (const q of d.pile) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.drawImage(I.all[q.i], -BX, -BY + 62, BW, BH); ctx.restore(); } ctx.restore();
      }, top(ctx) {
        osd(ctx, k, d, B); if (d.ask > 0.01) { ctx.translate(640, 220); ctx.scale(d.ask * 1.1, d.ask * 1.1); dialog(ctx, 'QUICKSAVE', ['Which one do you want to keep?', o.def.name + ' has died 98 times.'], d.yes || 0, 0, k.t, B); if (d.cur) cursor(ctx, U.lerp(230, -78, d.cur), U.lerp(190, 60, d.cur), 1.9, B, d.yes); }
      } }));
    }
    if (t < 1.0) {
      o.pup.set(PO.kneel, 8); f.x = U.damp(f.x, stand(d.x - D * 190), 7, dt); f.facing = D; o.facing = -D; f.pose(t < 0.3 ? K.idle : t < 0.75 ? K.type : K.jabW, 12); if (kat(k, 0.45)) { Au().play('chime', 0.7, 1.4); d.osd.sm = 'saved.'; } focus(m, d.x - D * 60, -120, 1.3, 4);
      if (kat(k, 0.9)) { o.x = d.x; const J = o.pup.J; const H = document.createElement('canvas'); H.width = H.height = 160; const g = H.getContext('2d'); g.scale(2, 2); g.translate(40, 40); g.beginPath(); g.rect(-40, -40, 80, 53); g.clip(); g.translate(-J.head.x, -J.head.y); o.pup.draw(g); d.pics = { head: H, all: [] }; const was = o.pup.pose.slice(); for (const [ps, hl] of [[PO.hurt, true], [PO.launched, false], [PO.hurt2, false], [PO.down, true], [PO.sit, false]]) { o.pup.snap(ps); o.pup.resetRoot = true; o.pup.place(o.x, o.y, o.facing, true); o.pup.update(0); d.pics.all.push(bake(o, hl)); } o.pup.snap(was); o.pup.resetRoot = true; o.pup.update(0); }
      return false;
    }
    d.noX = true; o.x = d.x; const i = TRY.findIndex((q) => t >= q[0] && t < q[2] + 0.05);
    if (t < MT) {
      if (i < 0) { focus(m, d.x, -120, 1.3, 5); return false; } const [a, b, c] = TRY[i], hit = a + 0.16; d.osd = t < b ? { big: 'TRY ' + (i + 1), sm: '' } : { big: 'LOADING', sm: 'quicksave', rew: true }; const nx = d.x - D * [70, -84, 0][i];
      if (kat(k, a)) { still(f, f.pup.J, 0.24, { a: 0.7 }); pixels(f.x, f.y - 60, 10, 260); f.x = stand(nx); f.facing = i === 1 ? -D : D; f.pup.snap([K.upW, K.airCW, K.airCW][i]); Au().play('tick', 1.5); Au().play('dash', 0.7); }
      if (kat(k, hit)) {
        m.hitstop = max(m.hitstop, 0.07); m.cam.shake(16); splat(1.2); Au().play('heavy', 1); if (i === 0) { f.pup.snap(K.up); smear(f, [f.x + D * 20, -10, f.x + D * 100, -60, d.x + D * 40, -230], { w: 32 }); spill(o, d.x, -86, D, 40, 1.6); } else if (i === 1) { f.pup.snap(K.drop); const x = d.x; Au().play('slice', 1.2, 0.7); m.addEnt(new Bit(f, { life: 0.55, draw(ctx, tt, kk) { ctx.globalAlpha = U.clamp((1 - kk) * 3, 0, 1); ctx.translate(x, -60); ctx.rotate(PI / 2); SL.NullKit.drawWindow(ctx, 0, 0, 250, 9, 0, 1, 1, '', '', B); ctx.fillStyle = B.bar; ctx.fillRect(-125, -7, 250, 14); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-125, -7, 250, 14); ctx.fillStyle = B.x; ctx.fillRect(-122, -4, 12, 8); } })); smear(f, [d.x, -260, d.x, 0], { w: 22 }); spill(o, d.x, -60, 1, 30, 1.4); spill(o, d.x, -60, -1, 30, 1.4); } else { f.pup.snap(K.stomp); smear(f, [d.x, -420, d.x, -14], { w: 36 }); FX.decal(d.x, 0, 170, 'crack', 6); FX.dust(d.x, 0, 14); burst(f, d.x, -10, 150); spill(o, d.x, -14, 1, 34, 1.5); spill(o, d.x, -14, -1, 34, 1.5); Au().play('quake', 0.6); }
      }
      if (i === 2 && t < b) { f.y = t < hit ? U.lerp(-520, -26, E.in(span(k, a, hit))) : -16; f.onGround = false; }
      const u = t < b ? t - hit : U.lerp(b - hit, -0.01, E.inOut(U.clamp((t - b) / (c - b), 0, 1))); dead(i, u, k); if (kat(k, b)) { Au().play('timeresume', 0.6); Au().play('whoosh', 0.7, 1.4); } if (t > b && t < c) { f.x = U.damp(f.x, stand(d.x - D * 190), 10, dt); f.y = U.damp(f.y, 0, 12, dt); f.pose(K.undo, 20); if (u > 0) for (let q = 0; q < 1; q++) tears(d.x, -60, 1, 60); } else f.pose(t < hit ? [K.upW, K.airCW, K.airCW][i] : t < hit + 0.3 ? [K.up, K.drop, K.stomp][i] : i === 2 ? K.stomp : K.shrug, 24); if (u <= 0) o.pup.set(PO.kneel, 14); focus(m, d.x, i === 2 ? -110 : -125, 1.36, 6); return false;
    }
    // it gets easier
    if (t < ASK) {
      const n = min(COUNT.length - 1, Math.floor((t - MT) / MD)); d.osd = { big: 'TRY ' + COUNT[n], sm: '' }; if (n !== d.n) { d.n = n; const s = n % 2 ? 1 : -1, pose = [K.jab, K.kick, K.slap, K.up, K.drop, K.stomp][n % 6]; still(f, f.pup.J, 0.3, { a: 0.8 }); f.y = 0; f.x = stand(d.x + s * (n % 6 === 5 ? 0 : 78)); if (n % 6 === 5) f.y = -40; f.facing = -s; f.pup.snap(pose); d.head = null; o.kv = n % 3 === 0 ? { headless: true } : n % 3 === 1 ? { cuts: [rnd(n, 3) * 1.4], sep: 12 + n, prot: 0.2, cx: d.x, cy: -58 } : { sx: 1.5, sy: 0.5, cx: d.x, cy: 0, rot: 0 }; o.pup.snap([PO.hurt, PO.launched, PO.hurt2, PO.kneel][n % 4]); const x = d.x, y = -70; smear(f, [f.x, y - 10, x - s * 90, y + rnd(n, 4) * 60], { w: 22 }); spill(o, x, y, -s, 12, 1.2); m.cam.shake(7); splat(0.6); Au().play('tick', 0.8, 1 + n * 0.05); } focus(m, d.x, -125, 1.36 + 0.08 * span(k, MT, ASK), 6); return false;
    }
    if (kat(k, ASK)) { o.kv = null; d.head = null; f.y = 0; still(f, f.pup.J, 0.3, { a: 0.8 }); f.x = stand(d.x - D * 170); f.facing = D; f.pup.snap(K.idle); Au().play('timeresume', 0.5); Au().play('clang', 0.4); d.osd = null; o.pup.snap(PO.kneel); d.ask = 0; }
    if (t < END) { d.ask = U.damp(d.ask, t < END - 0.16 ? 1 : 0, 18, dt); d.cur = E.inOut(span(k, ASK + 0.35, ASK + 0.8)); if (kat(k, ASK + 0.88)) { d.yes = 1; Au().play('snap', 1.1); Au().play('tick', 1.6); } o.pup.set(t < ASK + 0.6 ? PO.kneel : PO.sit, 6); o.pup.tgt[1] = -0.5; f.pose(t < ASK + 0.5 ? K.portrait : K.point, 9); focus(m, d.x - D * 40, -150, 1.15, 4); return false; }
    // all of them, then
    const ROW = [6, 5, 4, 2]; if (kat(k, END)) { d.osd = { big: 'SAVED.', sm: 'all of them' }; d.ask = 0; f.pose(K.shrug, 10); let n = 0; ROW.forEach((c, r) => { for (let j = 0; j < c; j++, n++) d.rain.push({ i: n % 5, x: d.x + (j - (c - 1) / 2) * 62 + rnd(n, 2) * 14, y1: -16 - r * 24, r: (n % 2 ? 1 : -1) * (PI / 2 + rnd(n, 5) * 0.4), t: END + 0.12 + n * 0.055 }); }); d.on = d.rain.map(() => 0); }
    d.pile = []; d.rain.forEach((q, j) => { const u = (t - q.t) / 0.3; if (u < 0) return; const v = min(1, u); d.pile.push({ i: q.i, x: q.x, y: U.lerp(-1000, q.y1, v * v), r: q.r * (0.4 + 0.6 * v) }); if (u >= 1 && !d.on[j]) { d.on[j] = 1; if (j === 0) { if (gore() && SL.Gore.burst) SL.Gore.burst(m, o, D, 1.1); else { pixels(o.x, -50, 26, 420); o.kv = { hide: true, noShadow: true }; } } if (!o.kv) o.kv = { hide: true, noShadow: true }; splat(0.7); Au().play('land', 0.6); m.cam.shake(9); FX.dust(q.x, 0, 3); spill(o, q.x, q.y1, 0, 9, 1.1); } });
    const top = END + 0.12 + 17 * 0.055 + 0.42; if (t < top) { f.pose(t < END + 0.5 ? K.shrug : K.reach, 9); focus(m, d.x - D * 20, -150, 1.12, 4); return false; }
    if (kat(k, top)) { still(f, f.pup.J, 0.24, { a: 0.7 }); f.x = d.x; f.facing = -D; f.y = -620; f.pup.snap(K.stomp); Au().play('tick', 1.5); } const u = U.clamp((t - top) / 0.24, 0, 1); f.y = U.lerp(-620, -92, u * u); f.onGround = true; d.noY = 1; if (kat(k, top + 0.24)) { Au().play('land', 1); splat(0.9); m.cam.shake(8); } f.pup.resetRoot = u < 1; f.pose(u < 1 ? K.stomp : t < top + 1.1 ? K.sit : K.wave, 12); if (u >= 1) { f.pose(K.sit, 12); if (t > top + 0.7) { f.pup.tgt[2] = 2.7 + 0.3 * sin(t * 9); f.pup.tgt[3] = 0.2; } } focus(m, d.x, -140, 1.2, 3); return t > top + 1.75;
  }
  const skin = (step) => (k, dt, m) => { const q = SL.Skins.fxOn(k.f); try { return step(k, dt, m); } finally { SL.Skins.fxOff(q); } };
  SL.Kills = SL.Kills || {};
  SL.Kills.null = { kill: { update: skin(killStep) }, finale: { update: skin(finaleStep) } };
})();
