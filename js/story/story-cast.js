/* Stick Legends — STORY MODE, part 8: the ones who are only in this. The Editor, his dog, his bookkeeper, and a woman who's been asleep. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, S = SL.Story, INK = SL.INK, P = SL.P, PO = SL.POSES, TAU = Math.PI * 2, RED = S.RED, sin = Math.sin, cos = Math.cos, rnd = SL.Doodle.rnd;
  const pen = S.pen, stub = S.stub, hit = S.hit; S.cast = S.cast || {};
  const poly = (x, p, fill, w, col) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) (i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[i], p[i + 1])); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (w) { pen(x, w, col); x.stroke(); } };
  const line = (x, p, w, col) => { pen(x, w, col); x.beginPath(); for (let i = 0; i < p.length; i += 2) (i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[i], p[i + 1])); x.stroke(); };
  const disc = (x, X, Y, r, fill, w, col) => { x.beginPath(); x.arc(X, Y, Math.max(0.1, r), 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (w) { pen(x, w, col); x.stroke(); } };
  Object.assign(S, { poly, line, disc });
  /** how far a coat is blown back: follows whoever's in it, a little late */
  const drag = (S.drag = (pup, J) => { const L = pup.coat || (pup.coat = { x: J.hip.x, y: J.hip.y, t: pup.t, v: 0, u: 0 }), dt = pup.t - L.t; if (dt > 0) { if (dt > 0.2 || Math.abs(J.hip.x - L.x) > 240) { L.v = L.u = 0; } else { L.v = U.damp(L.v, U.clamp((J.hip.x - L.x) / dt, -900, 900), 8, dt); L.u = U.damp(L.u, U.clamp((J.hip.y - L.y) / dt, -900, 900), 8, dt); } L.x = J.hip.x; L.y = J.hip.y; L.t = pup.t; } return L; });

  /** the parts of a fighter's definition nobody here needs to have an opinion about */
  const person = (o) => {
    if (o.decor && o.decor.back) { const b = o.decor.back; o.decor = Object.assign({}, o.decor, { back(x, pup, J, k) { x.save(); x.globalAlpha = k === undefined ? 1 : k; b.call(this, x, pup, J, k); x.restore(); } }); }
    const st = S.swing({ T: 0.4, dur: 0.8, hits: [hit(0.4, 0.1, 50, -62, 40, 40, 14, [240, 0])] });
    return Object.assign({ title: '', kanji: '', element: 'ink', elementRGB: '211,16,28', ghostColor: o.colors.main, stats: { hp: 1000, speed: 420, jump: 1050, toughness: 1 }, dash: { speed: 1100, dur: 0.18, cd: 0.8, air: 1 }, ai: { range: [40, 90], abilityRate: 0 }, combo: [st, st, st], air: { dur: 0.4, cancel: 0.3, keys: [[0, PO.jump], [0.4, PO.fall]], hits: [] }, abilities: [0, 1, 2, 3, 4].map(stub), ultimate: Object.assign(stub(9), { start() {}, update() { return true; } }) }, o, { poses: Object.assign({ idle: PO.idle }, o.poses) });
  };
  S.person = person;

  // =====================================================================
  // OBELUS: a coat of other people's pages, and no face
  // =====================================================================
  /** lines of writing on a bit of paper, some of them struck out */
  const writing = (x, X, Y, w, n, gap, sk, sd, k) => { for (let i = 0; i < n; i++) { const a = rnd(i + sd, 3), L = w * (0.62 + 0.36 * Math.abs(a)), y = Y + i * gap, x0 = X + sk * i; line(x, [x0, y, x0 + L * 0.42, y + 0.5, x0 + L, y], 1.5 * k, 'rgba(70,66,74,0.6)'); if (Math.abs(rnd(i + sd, 8)) > 0.55) line(x, [x0 - 2, y + 0.4, x0 + L + 2, y - 0.6], 2.4 * k, RED); } };
  function coat(void0) {
    const C = void0 ? { page: '#ffffff', shade: '#ffffff', edge: 'rgba(150,142,136,0.95)', w: 3.4 } : { page: '#fffdf4', shade: '#e6e0d0', edge: INK, w: 3.2 };
    const lapel = (x, pup, J) => {
        // the front of it, open down the middle, and the tie
        const s = J.s, d = J.facing, L = drag(pup, J), n = J.neck, h = J.hip, lag = -L.v * 0.04, t = pup.t, fl = 5 * sin(t * 1.9 + 1); if (void0) { poly(x, [n.x - d * 10 * s, n.y + 2 * s, n.x + d * 11 * s, n.y + 3 * s, h.x + d * 15 * s, h.y, h.x + lag + d * 21 * s, h.y + 42 * s, h.x + lag - d * 22 * s, h.y + 42 * s, h.x - d * 14 * s, h.y], C.page); return; }
        poly(x, [n.x - d * 10 * s, n.y + 1 * s, n.x - d * 2 * s, n.y + 5 * s, h.x - d * 5 * s, h.y - 2 * s, h.x + lag * 0.9 - d * 4 * s + fl * 0.4, h.y + 43 * s, h.x + lag - d * 23 * s + fl * 0.6, h.y + 46 * s, h.x - d * 15 * s, h.y], C.page, C.w * s, C.edge); writing(x, h.x + lag * 0.6 - (d > 0 ? 19 : -3) * s, h.y + 7 * s, 14 * s, 5, 7 * s, lag * 0.06, 11, s);
        const tx = n.x + d * 2 * s, ty = n.y + 7 * s, sw = d * lag * 0.03 + sin(t * 2.2) * 1.2 * s; for (const [w, c] of [[8 * s, INK], [4.6 * s, RED]]) { pen(x, w, c); x.beginPath(); x.moveTo(tx, ty - 1 * s); x.lineTo(tx + sw, ty + 25 * s); x.moveTo(tx - 6.5 * s, ty + 6 * s); x.lineTo(tx + 6.5 * s, ty + 6 * s); x.stroke(); }
      };
    return {
      back(x, pup, J) {
        const s = J.s, d = J.facing, L = drag(pup, J), n = J.neck, h = J.hip, lag = -L.v * 0.05, up = U.clamp(L.u * 0.04, -30, 30), t = pup.t, bx = h.x + lag, by = h.y + 50 * s - Math.abs(lag) * 0.18 - Math.max(0, up), W = 25 * s, fl = 7 * sin(t * 1.7);
        const Q = [n.x - d * 9 * s, n.y + 2 * s, n.x - d * 13 * s, (n.y + h.y) / 2, h.x - d * 16 * s + lag * 0.3, h.y, bx - d * W * 1.15 + fl * 0.6, by - 4 * s]; for (let i = 1; i <= 6; i++) { const u = i / 6; Q.push(bx - d * W * 1.15 + d * W * 2.1 * u + fl * (0.6 - u * 0.4), by + (i % 2 ? 9 : 1) * s + rnd(i, 4) * 3 * s); } Q.push(h.x + d * 12 * s + lag * 0.3, h.y, n.x + d * 6 * s, n.y + 3 * s); poly(x, Q, C.shade, C.w * s, C.edge); if (void0) return;
        x.save(); x.beginPath(); for (let i = 0; i < Q.length; i += 2) (i ? x.lineTo(Q[i], Q[i + 1]) : x.moveTo(Q[i], Q[i + 1])); x.clip(); writing(x, bx - W * 1.0, h.y + 8 * s, W * 1.9, 6, 8 * s, 0, 3, s); line(x, [h.x - d * 4 * s, h.y, bx - d * 5 * s, by + 12 * s], 1.6 * s, 'rgba(28,27,31,0.45)'); x.restore();
      },
      hair(x, pup, J) {
        lapel(x, pup, J); const s = J.s, d = J.facing, H = J.head, u = J.up, fw = J.fw, un = pup.fx.unmask || 0, at = (a, b) => [H.x + fw.x * a * s + u.x * b * s, H.y + fw.y * a * s + u.y * b * s];
        // collar, up round his ears
        const c0 = at(-13, -9), c1 = at(-9, 3), c2 = at(3, -14), c3 = at(10, -7); poly(x, [...c0, ...c1, ...c2], C.page, 2.6 * s, C.edge); poly(x, [...c3, ...at(12, 1), ...c2], C.page, 2.6 * s, C.edge); if (un >= 1) { face1(x, pup, J, at); return; }
        x.save(); if (un > 0) { x.globalAlpha *= 1 - un; } const cx = H.x + fw.x * 3 * s + un * 40 * d, cy = H.y + fw.y * 3 * s + un * 60, a = Math.atan2(u.x, -u.y) + un * 1.6 * d; x.translate(cx, cy); x.rotate(a); x.beginPath(); for (let i = 0; i <= 18; i++) { const q = (i / 18) * TAU, k = 1 + 0.03 * rnd(i % 18, 6), px = cos(q) * 11.4 * k * s, py = sin(q) * 14.6 * k * s - 1 * s; if (i) x.lineTo(px, py); else x.moveTo(px, py); } x.closePath(); x.fillStyle = '#ffffff'; x.fill(); pen(x, C.w * s, C.edge); x.stroke();
        if (!void0) { pen(x, 1.3 * s, 'rgba(28,27,31,0.28)'); x.beginPath(); x.moveTo(-7 * s, -8 * s); x.lineTo(6 * s, -8.6 * s); x.moveTo(-7 * s, 8 * s); x.lineTo(5 * s, 7.4 * s); x.stroke(); pen(x, 3.8 * s, RED); x.beginPath(); x.moveTo(-9.4 * d * s, 5.4 * s); x.lineTo(9.6 * d * s, -5.8 * s); x.stroke(); if (pup.fx.cut) { line(x, [2 * d * s, 1 * s, 9 * d * s, 5 * s], 2.6 * s, INK); for (let i = 0; i < 2; i++) { const g = (pup.t * 0.7 + i * 0.5) % 1; disc(x, (5 + i * 3) * d * s, (4 + g * 20) * s, 1.9 * s * (1 - g * 0.5), INK); } } } x.restore(); if (un > 0) face1(x, pup, J, at);
      },
      weapon(x, pup, J) {
        const f = pup.fx, s = J.s; if (f.nopen) return; const h = J.hF, a = f.penA !== undefined ? f.penA : Math.atan2(J.tip.y - h.y, J.tip.x - h.x), L = (f.penL || 70) * s, B = 50 * s, ca = cos(a), sa = sin(a), T = (l, w) => [h.x + ca * l - sa * w, h.y + sa * l + ca * w]; J.nib = { x: h.x + ca * L, y: h.y + sa * L };
        if (void0) { line(x, [...T(-B, 0), ...T(L, 0)], 6 * s, RED); return; }
        poly(x, [...T(-B, -3.2 * s), ...T(L - 30 * s, -4.6 * s), ...T(L - 30 * s, 4.6 * s), ...T(-B, 3.2 * s)], '#2b2932', 3 * s); poly(x, [...T(L - 38 * s, -5.4 * s), ...T(L - 26 * s, -5.8 * s), ...T(L - 26 * s, 5.8 * s), ...T(L - 38 * s, 5.4 * s)], '#d8b04a', 2.4 * s); poly(x, [...T(L - 26 * s, -5.4 * s), ...T(L - 13 * s, -6.4 * s), ...T(L, 0), ...T(L - 13 * s, 6.4 * s), ...T(L - 26 * s, 5.4 * s)], RED, 2.6 * s); line(x, [...T(L - 18 * s, 0), ...T(L - 2 * s, 0)], 1.4 * s, '#ffd9d6'); disc(x, ...T(-B, 0), 4.4 * s, '#d8b04a', 2.2 * s); line(x, [...T(-B + 8 * s, -1.6 * s), ...T(L - 44 * s, -2.2 * s)], 1.5 * s, 'rgba(255,255,255,0.4)');
      },
    };
  }
  /** the first face anybody ever drew: two dots, and a line that was meant to be a smile */
  function face1(x, pup, J, at) { const s = J.s; disc(x, ...at(3, 0), 12.4 * s, '#fffef6', 3 * s); disc(x, ...at(-0.6, 2.4), 1.8 * s, INK); disc(x, ...at(6.6, 3.2), 2.1 * s, INK); const a = at(-1.6, -3.4), b = at(3.4, -6.8 + (pup.fx.sad || 0) * 5), c = at(8.6, -2.4); pen(x, 2.3 * s, INK); x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(b[0], b[1], c[0], c[1]); x.stroke(); }
  const OP = { idle: P(-0.03, -0.03, 0.34, 0.5, -0.42, 0.55, 0.08, -0.04, -0.1, -0.04, 0, 0, 0, 0.72), talk: P(-0.03, -0.03, 0.34, 0.5, -0.42, 0.55, 0.08, -0.04, -0.1, -0.04, 0, 0, 0, 0.72), lean: P(0.08, 0.1, 0.72, 0.62, -0.3, 0.5, 0.2, -0.08, -0.12, -0.06, 0, 0, 0, -1.2), write: P(0.2, 0.2, 1.2, 0.5, -0.2, 0.4, 0.2, -0.14, -0.2, -0.08, 0, 0, 0, -0.1), raise: P(-0.12, -0.2, 2.5, 0.3, -0.5, 0.6, 0.2, -0.12, -0.3, -0.1, 0, 0, 0, 0.5), cut: P(0.36, 0.1, 1.2, 0.1, -0.9, 0.5, 0.7, -0.6, -0.6, -0.12, 0, 0, 0, 0.1), runArms: [0.4, 0.5, -0.4, 0.6], cutin: P(-0.1, -0.05, 1.9, 0.5, -0.5, 0.6, 0.3, -0.15, -0.3, -0.1, 0, 0, 0, 0.4) };
  const pages = coat(false), blank = coat(true);
  S.cast.obelus = person({ id: 'obelus', tall: 1.2, name: 'OBELUS', title: 'The Editor', kanji: '†', colors: { main: '#d3101c', light: '#ffd9d6', dark: '#6b0a10' }, style: { color: INK, colorBack: '#2b2932', glowRGB: '211,16,28', width: 6.2, parts: { armF: '#fffdf4', armB: '#e6e0d0', legF: INK, legB: '#2b2932', torso: INK, head: INK } }, blade: { len: 70, ang: 0 }, stats: { hp: 3200, speed: 420, jump: 1050, toughness: 1 }, poses: OP, decor: pages });
  /** before anybody's seen him: a hole somebody could have been cut out of, holding a red line */
  S.cast.unknown = person({ id: 'unknown', tall: 1.2, name: '? ? ?', title: 'Nobody drew this', kanji: '？', colors: { main: '#d3101c', light: '#ffffff', dark: '#6b0a10' }, style: { color: '#ffffff', colorBack: '#ffffff', glowRGB: '255,255,255', width: 7, outline: 3.2, rim: 'rgba(150,142,136,0.95)', rimW: 0.1 }, blade: { len: 70, ang: 0 }, stats: { hp: 1600, speed: 420, jump: 1050, toughness: 1 }, poses: OP, decor: blank });

  // =====================================================================
  // [sic]: he was drawn wrong, and nobody put it right
  // =====================================================================
  const claw = (x, h, e, s, t, sd, col) => { const a = Math.atan2(h.y - e.y, h.x - e.x), b = a - 0.5 + 0.12 * sin(t * 2.3 + sd), mx = h.x + cos(b) * 21 * s, my = h.y + sin(b) * 21 * s; for (const [w, c] of [[8 * s, INK], [5 * s, col]]) line(x, [h.x, h.y, mx, my], w, c); disc(x, h.x, h.y, 4.4 * s, col, 2.4 * s); for (let i = -1; i <= 1; i++) { const q = b + 0.55 + i * 0.36 + 0.09 * sin(t * 5 + i + sd); line(x, [mx, my, mx + cos(q) * 10 * s, my + sin(q) * 10 * s, mx + cos(q + 0.7) * 18 * s, my + sin(q + 0.7) * 18 * s], 3.8 * s, INK); } return { x: mx, y: my }; };
  S.cast.sic = person({
    id: 'sic', tall: 1.16, name: '[sic]', title: 'As it was written', kanji: '誤', colors: { main: '#d3101c', light: '#f0d9d9', dark: '#3a1416' }, style: { color: '#3a3640', colorBack: '#26232b', glowRGB: '211,16,28', width: 5.2 }, stats: { hp: 2100, speed: 520, jump: 1050, toughness: 1 },
    poses: { idle: P(0.5, -0.1, 0.42, 0.5, 0.1, 0.6, 0.62, -1.0, -0.1, -0.85), talk: P(0.5, 0.15, 0.42, 0.5, 0.1, 0.6, 0.62, -1.0, -0.1, -0.85), runArms: [0.2, 0.9, 0.5, 1.0], cutin: P(0.4, -0.3, 1.5, 0.7, 0.9, 1.0, 0.7, -1.0, -0.4, -0.6) },
    decor: {
      back(x, pup, J) {
        const s = J.s, t = pup.t, L = pup.fx.lead; J.cB = claw(x, J.hB, J.eB, s, t, 3, '#26232b'); if (L) { const n = J.neck, sag = 30 + 14 * sin(t * 2), tight = L.tight || 0; for (const [w, c] of [[6.4, INK], [3.6, RED]]) { pen(x, w, c); x.beginPath(); x.moveTo(n.x, n.y); x.quadraticCurveTo((n.x + L.x) / 2, Math.max(n.y, L.y) + sag * (1 - tight), L.x, L.y); x.stroke(); } }
      },
      mid(x, pup, J) { const s = J.s, k = J.kB; disc(x, k.x, k.y, 4 * s, '#26232b', 2.2 * s); const n = J.neck, h = J.hip; for (let i = 1; i < 4; i++) { const u = i / 4, X = U.lerp(n.x, h.x, u), Y = U.lerp(n.y, h.y, u); line(x, [X - 7 * s, Y + rnd(i, 2) * 2, X + 7 * s, Y + rnd(i, 5) * 2], 2.4 * s, INK); } },
      hair(x, pup, J) {
        const s = J.s, d = J.facing, H = J.head, u = J.up, fw = J.fw, t = pup.t, at = (a, b) => [H.x + fw.x * a * s + u.x * b * s, H.y + fw.y * a * s + u.y * b * s], gap = 20 + 1.6 * sin(t * 1.4) + (pup.fx.loose || 0) * 9;
        // scribble where the outline went wrong, twice
        pen(x, 1.6 * s, 'rgba(28,27,31,0.7)'); for (let i = 0; i < 2; i++) { x.beginPath(); const c = at(rnd(i, 1) * 3, rnd(i, 2) * 3); x.arc(c[0], c[1], (12 + i * 2) * s, i * 2, i * 2 + 4.6); x.stroke(); }
        // his mouth's in the wrong place, and it's been sewn
        const a = at(1, -6), b = at(9, -3); line(x, [...a, ...b], 2.2 * s, '#ffffff'); for (let i = 0; i < 3; i++) { const p = at(2.5 + i * 2.6, -7 + i), q = at(1.8 + i * 2.6, -2.6 + i); line(x, [...p, ...q], 1.5 * s, '#ffffff'); }
        disc(x, ...at(4, 3), 2.9 * s, '#ffffff', 0); disc(x, ...at(4.8, 3), 1.3 * s, INK); const e = at(9 + 1.5 * sin(t * 1.9), 25 + 2 * cos(t * 1.6)); line(x, [...at(4, 9), ...e], 1.8 * s, INK); disc(x, ...e, 5.6 * s, '#ffffff', 2.2 * s); disc(x, e[0] + fw.x * 1.6 * s, e[1] + fw.y * 1.6 * s, 2 * s, INK);
        if (!pup.fx.free) for (const o of [-1, 1]) { const p = at(o * gap, 0), A = Math.atan2(u.x, -u.y); x.save(); x.translate(p[0], p[1]); x.rotate(A); S.half(x, 0, 0, o * d, 17 * s, 5 * s, 9 * s); x.restore(); }
      },
      front(x, pup, J) { const s = J.s; disc(x, J.kF.x, J.kF.y, 4 * s, '#3a3640', 2.2 * s); disc(x, J.eF.x, J.eF.y, 4 * s, '#3a3640', 2.2 * s); J.cF = claw(x, J.hF, J.eF, s, pup.t, 0, '#3a3640'); },
    },
  });

  // =====================================================================
  // RATA, who keeps the book. ERRATA, who also keeps the book
  // =====================================================================
  const mitten = (S.mitten = (x, X, Y, s, a, col) => { x.save(); x.translate(X, Y); x.rotate(a || 0); poly(x, [-4 * s, 0, 4 * s, 0, 5 * s, 9 * s, 3 * s, 15 * s, -2.6 * s, 15 * s, -5 * s, 9 * s], col || '#3f8fe0', 2 * s); poly(x, [4 * s, 5 * s, 8.6 * s, 6.6 * s, 7.4 * s, 11 * s, 4.4 * s, 10 * s], col || '#3f8fe0', 1.8 * s); line(x, [-4.4 * s, 2.6 * s, 4.4 * s, 2.6 * s], 2.4 * s, '#ffffff'); x.restore(); });
  const ledger = (x, pup, J, back) => { const s = J.s, d = J.facing, h = J.hB, a = -0.18 * d + 0.03 * sin(pup.t * 1.3); if (!back) return; x.save(); x.translate(h.x + d * 5 * s, h.y - 3 * s); x.rotate(a); x.scale(d, 1); poly(x, [-15 * s, -21 * s, 14 * s, -21 * s, 14 * s, 17 * s, -15 * s, 17 * s], '#5a4a7e', 3 * s); poly(x, [-11 * s, -21 * s, -11 * s, 17 * s, -15 * s, 17 * s, -15 * s, -21 * s], '#40345c'); poly(x, [-3 * s, -13 * s, 9 * s, -13 * s, 9 * s, -4 * s, -3 * s, -4 * s], '#f6f0e2', 1.6 * s); line(x, [-1 * s, -9.6 * s, 7 * s, -9.6 * s], 1.4 * s, 'rgba(70,66,74,0.7)'); line(x, [14 * s, -19 * s, 16 * s, -19 * s, 16 * s, 16 * s, 14 * s, 16 * s], 1.6 * s); if (pup.fx.mitten !== false) mitten(x, 5 * s, 16 * s, s * 0.95, 0.14 * sin(pup.t * 1.9)); x.restore(); };
  const rataHead = (x, pup, J, o) => {
    const s = J.s, H = J.head, u = J.up, fw = J.fw, at = (a, b) => [H.x + fw.x * a * s + u.x * b * s, H.y + fw.y * a * s + u.y * b * s];
    if (o.down) { const L = drag(pup, J), lag = -L.v * 0.02, t = pup.t; const a = at(6, 11), b = at(-11, 6), c = at(-13, -10), e = at(-6, -26); poly(x, [...a, ...at(-3, 14), ...b, c[0] + lag * 0.5, c[1], e[0] + lag + 3 * sin(t * 2), e[1], ...at(-7, -8), ...at(-6, 4), ...at(2, 8)], o.hair, 2.6 * s); } else { poly(x, [...at(8, 9), ...at(2, 13), ...at(-6, 11), ...at(-12, 3), ...at(-10, -5), ...at(-7, 3), ...at(-1, 7)], o.hair, 2.6 * s); const b = at(-9, 12); disc(x, ...b, 6.4 * s, o.hair, 2.6 * s); line(x, [...at(-19, 17), ...at(2, 9)], 5 * s, INK); line(x, [...at(-18, 16.6), ...at(1, 9.3)], 2.6 * s, '#e8b43c'); disc(x, ...at(2, 9), 1.6 * s, INK); }
    for (const X of [0.6, 9]) disc(x, ...at(X, 1.6), 4.3 * s, o.lens, 1.9 * s); line(x, [...at(4.2, 1.8), ...at(5.2, 1.8)], 1.7 * s); if (o.eye) disc(x, ...at(9.6, 1.6), 1.5 * s, o.eye); if (!o.eye) for (const X of [1.6, 9.8]) disc(x, ...at(X, 1.2), 1.4 * s, INK);
  };
  const skirt = (x, pup, J, col, line0, len, w) => { const s = J.s, d = J.facing, L = drag(pup, J), h = J.hip, lag = -L.v * 0.03, y = h.y + len * s; poly(x, [h.x - 7 * s, h.y - 12 * s, h.x + 7 * s, h.y - 12 * s, h.x + (w + 1) * s + lag, y, h.x + lag * 1.1 + d * 3 * s, y + 4 * s, h.x - (w + 1) * s + lag, y], col, 3 * s); void line0; };
  S.cast.rata = person({
    id: 'rata', name: 'E. R. RATA', title: 'She writes it all down', kanji: '記', colors: { main: '#8d7fb0', light: '#f0eafa', dark: '#4c4660' }, style: { color: '#8d7fb0', colorBack: '#74679a', glowRGB: '141,127,176', width: 5.8 }, stats: { hp: 1000, speed: 300, jump: 900, toughness: 1 }, poses: { idle: S.G.hold, talk: P(0.05, 0.02, 0.3, 0.5, 0.62, 1.5, 0.08, -0.04, -0.1, -0.04) },
    decor: { mid(x, pup, J) { skirt(x, pup, J, '#6c6090', INK, 34, 15); const s = J.s, n = J.neck, h = J.hip; poly(x, [n.x - 9 * s, n.y + 2 * s, n.x + 9 * s, n.y + 2 * s, U.lerp(n.x, h.x, 0.62) + 9 * s, U.lerp(n.y, h.y, 0.62), h.x, h.y - 5 * s, U.lerp(n.x, h.x, 0.62) - 9 * s, U.lerp(n.y, h.y, 0.62)], '#cfc4e6', 2.6 * s); if (!pup.fx.nobook) ledger(x, pup, J, true); }, hair(x, pup, J) { rataHead(x, pup, J, { hair: '#d9d3e4', lens: 'rgba(255,255,255,0.92)' }); } },
  });
  /** the shears: two blades and a red pair of handles. o: 0 shut .. 1 wide open */
  S.shears = (x, X, Y, a, s, o) => { x.save(); x.translate(X, Y); x.rotate(a); for (const g of [-1, 1]) { x.save(); x.rotate(g * (0.05 + 0.42 * o)); poly(x, [-3 * s, -4 * s * g, 74 * s, -1 * g * s, 80 * s, 0.6 * g * s, 70 * s, 5.4 * g * s, 0, 6 * g * s], '#e4e6ee', 3 * s); line(x, [6 * s, 1.4 * g * s, 66 * s, 2 * g * s], 1.5 * s, 'rgba(28,27,31,0.4)'); line(x, [-2 * s, 0, -20 * s, 6 * g * s], 8 * s, INK); line(x, [-2 * s, 0, -20 * s, 6 * g * s], 4.6 * s, RED); x.beginPath(); x.ellipse(-30 * s, 9 * g * s, 12 * s, 8 * s, 0.3 * g, 0, TAU); pen(x, 8 * s, INK); x.stroke(); pen(x, 4.6 * s, RED); x.stroke(); x.restore(); } disc(x, 0, 0, 4 * s, '#d8b04a', 2.2 * s); x.restore(); };
  S.cast.errata = person({
    id: 'errata', name: 'ERRATA', title: 'Corrections', kanji: '正', colors: { main: '#6a4a9a', light: '#eadfff', dark: '#2a2438' }, style: { color: '#4a3f63', colorBack: '#352c4a', glowRGB: '211,16,28', width: 5.8 }, stats: { hp: 2300, speed: 480, jump: 1050, toughness: 1 }, blade: { len: 60, ang: 0 },
    poses: { idle: P(0.06, 0.02, 0.62, 0.7, -0.4, 0.7, 0.26, -0.24, -0.26, -0.1, 0, 0, 0, 0.5), talk: P(0.0, 0.02, 0.5, 0.5, -0.45, 1.2, 0.12, -0.06, -0.16, -0.06, 0, 0, 0, 0.4), runArms: [0.6, 0.6, -0.4, 0.9], cutin: P(-0.1, -0.1, 2.0, 0.5, -0.5, 1.2, 0.3, -0.15, -0.3, -0.1, 0, 0, 0, 0.4) },
    decor: {
      back(x, pup, J) { const s = J.s, d = J.facing, L = drag(pup, J), n = J.neck, h = J.hip, lag = -L.v * 0.05, t = pup.t; /* a cloak of slips: every one says that something else should be read */ for (let i = 0; i < 7; i++) { const u = i / 6, X = U.lerp(n.x - d * 5 * s, h.x - d * 11 * s, u) - d * 3 * s, Y = U.lerp(n.y + 6 * s, h.y + 16 * s, u), a = (lag * 0.012 * (0.4 + u) - d * 0.32 + 0.13 * sin(t * 2.4 + i * 1.3)), l = (30 + u * 12) * s; x.save(); x.translate(X, Y); x.rotate(-a); poly(x, [-6 * s, 0, 6 * s, 0, 5.4 * s, l, -5.4 * s, l - 3 * s], i % 2 ? '#fffdf4' : '#e6e0d0', 2.2 * s); line(x, [-3 * s, l * 0.4, 3 * s, l * 0.4], 1.4 * s, 'rgba(70,66,74,0.6)'); line(x, [-3 * s, l * 0.62, 2 * s, l * 0.62], 2 * s, RED); x.restore(); } },
      mid(x, pup, J) { skirt(x, pup, J, '#352c4a', INK, 30, 14); }, hair(x, pup, J) { rataHead(x, pup, J, { hair: '#d9d3e4', lens: '#ffd9d6', eye: RED, down: true }); },
      weapon(x, pup, J) { const f = pup.fx; if (f.noshears) return; const h = J.hF, a = f.shA !== undefined ? f.shA : Math.atan2(J.tip.y - h.y, J.tip.x - h.x); S.shears(x, h.x + cos(a) * 20 * J.s, h.y + sin(a) * 20 * J.s, a, J.s * (f.shS || 1), f.snip === undefined ? 0.15 : f.snip); J.nib = { x: h.x + cos(a) * 92 * J.s, y: h.y + sin(a) * 92 * J.s }; },
    },
  });

  // =====================================================================
  // NEVE: twenty-six, for a hundred winters
  // =====================================================================
  const HAIRC = '#cfeaf6';
  const plait = (x, X, Y, lag, len, s) => { for (let i = 0; i <= 7; i++) { const u = i / 7; disc(x, X + lag * u * u + (i % 2 ? 1 : -1) * 0.8 * s, Y + len * u * s, (4.5 - 1.3 * u) * s, HAIRC, 1.9 * s); } const ex = X + lag, ey = Y + (len + 4) * s; line(x, [ex, ey, ex + lag * 0.12, ey + 7 * s], 6 * s, INK); line(x, [ex, ey, ex + lag * 0.12, ey + 6.6 * s], 3.4 * s, HAIRC); disc(x, ex, ey, 3.1 * s, '#3f8fe0', 1.6 * s); };
  // a long winter coat, buttoned over everything, with a belt, and fur along the bottom of it
  const overcoat = (x, pup, J) => {
    const s = J.s, d = J.facing, L = drag(pup, J), n = J.neck, h = J.hip, lag = -L.v * 0.035, y = h.y + 37 * s, w = 18.5 * s, X = h.x + lag; poly(x, [n.x - 7 * s, n.y + 3 * s, n.x + 7 * s, n.y + 3 * s, h.x + 7.5 * s, h.y - 4 * s, X + w, y, X + d * 3 * s, y + 4 * s, X - w, y, h.x - 7.5 * s, h.y - 4 * s], '#9fcfe8', 3 * s);
    line(x, [n.x + d * 2 * s, n.y + 6 * s, h.x + d * 3 * s, h.y, X + d * 5 * s, y + 2 * s], 1.8 * s, 'rgba(28,60,90,0.55)'); line(x, [h.x - 8 * s, h.y - 5 * s, h.x + 8 * s, h.y - 5 * s], 6 * s, INK); line(x, [h.x - 7.4 * s, h.y - 5 * s, h.x + 7.4 * s, h.y - 5 * s], 3.4 * s, '#2f6fa3'); disc(x, h.x + d * 3 * s, h.y - 5 * s, 2.6 * s, '#eef8ff', 1.4 * s);
    const F = []; for (let i = 0; i <= 5; i++) { const u = i / 5; F.push([X - w + 2 * w * u, y + 4 * s * Math.sin(Math.PI * u)]); } for (const [a, b] of F) disc(x, a, b, 4.6 * s, INK); for (const [a, b] of F) disc(x, a, b, 3.2 * s, '#ffffff');
  };
  S.cast.neve = person({
    id: 'neve', tall: 0.97, name: 'NEVE', title: 'His sister', kanji: '雪', colors: { main: '#5b9cc4', light: '#eef8ff', dark: '#2f5f86' }, style: { color: '#234f6e', colorBack: '#1a3d57', glowRGB: '150,214,244', width: 5.8 }, poses: { idle: S.G.stand },
    decor: {
      back(x, pup, J) { const s = J.s, H = J.head, L = drag(pup, J); plait(x, H.x - J.fw.x * 8 * s, H.y - J.fw.y * 8 * s + 5 * s, -L.v * 0.05 - J.facing * 4 * s + 1.5 * sin(pup.t * 1.6), 40, s); },
      hair(x, pup, J) {
        overcoat(x, pup, J); const s = J.s, H = J.head, u = J.up, fw = J.fw, n = J.neck, L = drag(pup, J), at = (a, b) => [H.x + fw.x * a * s + u.x * b * s, H.y + fw.y * a * s + u.y * b * s];
        const C = [[-7, 3], [-2.6, 5], [2.6, 5], [7, 3]]; for (const [a, b] of C) disc(x, n.x + a * s, n.y + b * s, 5.4 * s, INK); for (const [a, b] of C) disc(x, n.x + a * s, n.y + b * s, 4 * s, '#ffffff');
        poly(x, [...at(10, 5), ...at(7, 12), ...at(0, 14.4), ...at(-8, 12), ...at(-13, 4), ...at(-11, -7), ...at(-7, -4), ...at(-4, 4), ...at(3, 8)], HAIRC, 2.6 * s); line(x, [...at(-9, 8), ...at(-2, 10.4)], 1.5 * s, 'rgba(47,111,163,0.6)');
        const p = at(-4, -8); plait(x, p[0] + J.facing * 3 * s, p[1] + 2 * s, -L.v * 0.03 + J.facing * 3 * s + 1.2 * sin(pup.t * 1.6 + 1), 34, s);
        disc(x, ...at(4, 0.8), 1.45 * s, INK); disc(x, ...at(9, 1), 1.45 * s, INK);
      },
      front(x, pup, J) { if (pup.fx.bare) return; const s = J.s; disc(x, J.hF.x, J.hF.y, 4.4 * s, '#3f8fe0', 2 * s); if (pup.fx.both) disc(x, J.hB.x, J.hB.y, 4.4 * s, '#3f8fe0', 2 * s); },
    },
  });
  /** somebody with no name yet. o: { col, hat, id } */
  S.extra = (id, col, o) => S.cast[id] || (S.cast[id] = person(Object.assign({ id, name: (o && o.name) || 'SOMEBODY', colors: { main: col, light: '#ffffff', dark: col }, style: { color: col, colorBack: U.mix ? U.mix(col, '#1c1b1f', 0.25) : col, glowRGB: '0,0,0', width: 6 }, poses: { idle: S.G.stand } }, o)));
  if (!S.G.stance) S.G.stance = null;
})();
