/* Stick Legends — STORY MODE, part 7: THE STAGES, and what they're built with.

   Every place is ink over a few flat washes of colour, a different few for each chapter, and nothing in any of them is ever this red:
   that's the pen's. A stage is a sky, some layers that repeat (drawn once and kept), a floor with holes in it, and whatever's stood about.

     S.stages.road({ w: 5200, pits: [[1800, 2040]], plats: [[2300, -150, 260]], props: [['post', 900]] })   a stage to fight on */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, UI = SL.UI, S = SL.Story, INK = SL.INK, TAU = Math.PI * 2, RED = S.RED, ly = SL.Camera.ly, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const K = (S.art = {}), rnd = SL.Doodle.rnd; S.stages = {};

  // =====================================================================
  // THE KIT
  // =====================================================================
  K.make = (w, h, fn, res) => { const c = document.createElement('canvas'), r = res || 1; c.width = Math.ceil(w * r); c.height = Math.ceil(h * r); const x = c.getContext('2d'); x.scale(r, r); x.lineJoin = x.lineCap = 'round'; fn(x); c.W = w; c.H = h; return c; };
  // (pictures are kept for the last few sets only)
  const sets = []; let cur = null;
  K.open = (id) => { let s = sets.find((q) => q.id === id); if (s) sets.splice(sets.indexOf(s), 1); else s = { id, img: {} }; sets.push(s); while (sets.length > 3) sets.shift(); cur = s; return s; };
  K.pic = (set, key, w, h, fn, res) => set.img[key] || (set.img[key] = K.make(w, h, fn, res));
  K.grad = (ctx, y0, y1, st) => { const g = ctx.createLinearGradient(0, y0, 0, y1); for (const s of st) g.addColorStop(s[0], s[1]); return g; };
  K.sky = (ctx, st, y1) => { ctx.fillStyle = K.grad(ctx, 0, y1 || 600, st); ctx.fillRect(-10, -10, 1300, 740); };
  K.glow = (ctx, x, y, r, rgb, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  const pen = (x, w, col) => { x.strokeStyle = col || INK; x.lineWidth = w; x.lineJoin = x.lineCap = 'round'; };
  const path = (x, p, shut) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) (i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[i], p[i + 1])); if (shut !== false) x.closePath(); };
  /** a flat shape with an ink edge */
  const shape = (x, p, fill, w, col) => { path(x, p); if (fill) { x.fillStyle = fill; x.fill(); } if (w) { pen(x, w, col); x.stroke(); } };
  const rect = (x, X, Y, w, h, fill, lw, col) => shape(x, [X, Y, X + w, Y, X + w, Y + h, X, Y + h], fill, lw, col);
  const line = (x, p, w, col) => { pen(x, w, col); path(x, p, false); x.stroke(); };
  const disc = (x, X, Y, r, fill, w, col) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (w) { pen(x, w, col); x.stroke(); } };
  Object.assign(K, { pen, path, shape, rect, line, disc });
  /** a wandering line that meets itself: u 0..1 -> -1..1 */
  const wander = (sd, n, rough) => { const r = U.rng(sd), H = []; let m = 0; for (let k = 1; k <= n; k++) { const a = (0.4 + r()) / Math.pow(k, rough || 0.9); m += a; H.push([k, a, r() * TAU]); } return (u) => H.reduce((s, q) => s + q[1] * sin(TAU * q[0] * u + q[2]), 0) / m; };
  K.wander = wander;
  /** hills, mountains, dunes: a filled skyline that repeats every w */
  K.ridge = (x, w, h, base, amp, sd, n, fill, lw, col, rough) => { const f = wander(sd, n, rough), P = [0, h + 8]; for (let i = 0; i <= w; i += Math.max(6, w / 260)) P.push(i, base - f(i / w) * amp); P.push(w, base - f(1) * amp, w, h + 8); path(x, P); x.fillStyle = fill; x.fill(); if (lw) { pen(x, lw, col); path(x, P.slice(2, -2), false); x.stroke(); } return (X) => base - f(((X % w) + w) / w % 1) * amp; };
  /** the same thing again at the other end, so the join never shows */
  K.wrap = (x, w, X, r, fn) => { for (const d of [0, w, -w]) if (X + d > -r && X + d < w + r) { x.save(); x.translate(X + d, 0); fn(x); x.restore(); } };
  /** hatching: a few quick strokes of shade */
  K.hatch = (x, X, Y, w, h, n, col, lw, sd) => { pen(x, lw || 1.6, col); x.beginPath(); for (let i = 0; i < n; i++) { const u = i / n, a = rnd(i + (sd || 0), 3) * 4; x.moveTo(X + w * u + a, Y + h * 0.05 * rnd(i, 7)); x.lineTo(X + w * u + a - h * 0.42, Y + h * (0.8 + 0.2 * rnd(i, 5))); } x.stroke(); };
  K.cloud = (x, X, Y, s, sd, fill, lw, col) => { const r = U.rng(sd), B = []; for (let i = 0; i < 7; i++) B.push([X + (i - 3) * 26 * s, Y - (9 - abs(i - 3) * 2.6) * s * (0.8 + r() * 0.9), (17 + r() * 15 - abs(i - 3) * 2) * s]); if (lw) { x.fillStyle = col || INK; for (const b of B) { x.beginPath(); x.arc(b[0], b[1], b[2] + lw, 0, TAU); x.fill(); } } x.fillStyle = fill; for (const b of B) { x.beginPath(); x.arc(b[0], b[1], b[2], 0, TAU); x.fill(); } };
  K.pine = (x, X, Y, s, fill, lw, snow) => { rect(x, X - 3 * s, Y - 14 * s, 6 * s, 16 * s, INK); for (let i = 0; i < 4; i++) { const w = (30 - i * 6.4) * s, y = Y - (10 + i * 21) * s; shape(x, [X - w, y, X - w * 0.4, y - 16 * s, X, y - 36 * s, X + w * 0.4, y - 16 * s, X + w, y, X + w * 0.35, y - 4 * s, X, y + 1 * s, X - w * 0.35, y - 4 * s], fill, lw); if (snow) shape(x, [X - w * 0.5, y - 14 * s, X, y - 35 * s, X + w * 0.5, y - 14 * s, X + w * 0.2, y - 18 * s, X, y - 13 * s, X - w * 0.2, y - 18 * s], snow); } };
  K.tree = (x, X, Y, s, sd, fill, lw, shade) => { const r = U.rng(sd); shape(x, [X - 6 * s, Y + 2, X - 4 * s, Y - 44 * s, X - 16 * s, Y - 66 * s, X, Y - 50 * s, X + 14 * s, Y - 70 * s, X + 5 * s, Y - 42 * s, X + 8 * s, Y + 2], '#6b4a34', lw); const B = [[-24, -78, 24], [0, -98, 30], [26, -80, 25], [4, -72, 26], [-8, -88, 24]].map((b) => [X + b[0] * s, Y + b[1] * s, (b[2] + r() * 5) * s]); x.fillStyle = INK; for (const b of B) { x.beginPath(); x.arc(b[0], b[1], b[2] + lw, 0, TAU); x.fill(); } x.fillStyle = fill; for (const b of B) { x.beginPath(); x.arc(b[0], b[1], b[2], 0, TAU); x.fill(); } x.fillStyle = shade; for (const b of B.slice(0, 4)) { x.beginPath(); x.arc(b[0] - b[2] * 0.2, b[1] + b[2] * 0.3, b[2] * 0.62, 0.2, 2.6); x.fill(); } };
  /** somebody small, a long way off. up: arms in the air */
  K.man = (x, X, Y, s, up, col, lw) => { pen(x, lw || s * 0.09, col); x.beginPath(); x.moveTo(X - s * 0.1, Y); x.lineTo(X, Y - s * 0.44); x.lineTo(X + s * 0.1, Y); x.moveTo(X, Y - s * 0.44); x.lineTo(X, Y - s * 0.78); const a = up ? -0.3 : 0.26; x.moveTo(X - s * (up ? 0.2 : 0.14), Y - s * 0.72 + s * a); x.lineTo(X, Y - s * 0.72); x.lineTo(X + s * (up ? 0.2 : 0.14), Y - s * 0.72 + s * a); x.stroke(); x.fillStyle = col; x.beginPath(); x.arc(X, Y - s * 0.9, s * 0.13, 0, TAU); x.fill(); };
  /** a house front. o: { wall, roof, win, lit, lw, line, beam } */
  K.house = (x, X, Y, w, h, sd, o) => {
    const r = U.rng(sd), lw = o.lw || 3, L = o.line || INK, T = Y - h, k = r(); rect(x, X, T, w, h + 6, o.wall, lw, L); const rh = 34 + r() * 30; if (k < 0.55) shape(x, [X - 12, T + 3, X + w / 2, T - rh, X + w + 12, T + 3], o.roof, lw, L); else if (k < 0.8) shape(x, [X - 12, T + 3, X + 10, T - rh * 0.7, X + w - 10, T - rh * 0.7, X + w + 12, T + 3], o.roof, lw, L); else { rect(x, X - 7, T - 10, w + 14, 14, o.roof, lw, L); }
    if (r() < 0.6) rect(x, X + w * 0.68, T - rh * 0.8 - 8, 15, 30, o.wall, lw, L); if (o.beam && k < 0.8) { line(x, [X, T + h * 0.36, X + w, T + h * 0.36], 4, o.beam); line(x, [X + 4, T + h * 0.36, X + w * 0.3, T + 4], 3, o.beam); line(x, [X + w - 4, T + h * 0.36, X + w * 0.7, T + 4], 3, o.beam); }
    const n = Math.max(1, Math.floor(w / 46)), rows = Math.max(1, Math.floor((h - 60) / 56)); for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const wx = X + (w / n) * (i + 0.5) - 10, wy = T + 18 + j * 56, on = r() < (o.lit === undefined ? 0.3 : o.lit); rect(x, wx, wy, 20, 28, on ? o.win : o.dark || '#4a4658', lw * 0.8, L); line(x, [wx + 10, wy, wx + 10, wy + 28], 1.6, L); if (o.shut) { rect(x, wx - 9, wy - 1, 8, 30, o.shut, lw * 0.6, L); rect(x, wx + 21, wy - 1, 8, 30, o.shut, lw * 0.6, L); } }
    if (h > 90) { const dx = X + w * (0.2 + r() * 0.5); rect(x, dx, Y - 48, 26, 50, o.door || o.roof, lw * 0.8, L); disc(x, dx + 20, Y - 24, 2, L); }
  };

  // ---------------- layers that go on for ever ----------------
  /** draw a repeating picture at depth p with its foot at screen height y */
  K.tile = (ctx, cam, c, p, y, drift, under) => { cam.layer(ctx, p); const zp = 1 + (cam.Z - 1) * p, hw = 680 / zp, W = c.W, dx = drift || 0, x0 = cam.x * p - hw - dx, x1 = cam.x * p + hw - dx, Y = ly(y, p) - c.H; for (let i = Math.floor(x0 / W); i * W < x1; i++) ctx.drawImage(c, i * W + dx, Y, W + 0.6, c.H); if (under) { ctx.fillStyle = under; ctx.fillRect(cam.x * p - hw, Y + c.H - 1, hw * 2, 900); } };
  /** the visible stretch of the world */
  K.span = (cam, pad) => { const v = cam.view(); return [v.x0 - (pad || 60), v.x1 + (pad || 60), v.y0, v.y1]; };

  // ---------------- weather: worked out from the clock, so there's nothing to keep ----------------
  const W = {
    rain(ctx, t, k, o) { ctx.strokeStyle = o.col || 'rgba(225,230,255,0.42)'; for (const [n, len, sp, w, sl] of [[46, 40, 1500, 1.5, 0.2], [26, 74, 2150, 2.4, 0.2]]) { ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i < n * k; i++) { const x = ((i * 397.3 + t * -sp * sl) % 1460 + 1460) % 1460 - 60, y = ((i * 211.7 + t * sp) % 900) - 120; ctx.moveTo(x, y); ctx.lineTo(x - len * sl, y + len); } ctx.stroke(); } },
    snow(ctx, t, k, o) { ctx.fillStyle = o.col || '#ffffff'; for (let i = 0; i < 80 * k; i++) { const s = 1.4 + (i % 5) * 0.8, x = ((i * 173.3 + t * (o.wind || -30) * (0.6 + s * 0.3) + sin(t * 0.8 + i) * 26) % 1340 + 1340) % 1340 - 30, y = ((i * 97.7 + t * (34 + s * 22)) % 780) - 30; ctx.globalAlpha = 0.45 + 0.1 * (i % 5); ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; },
    petals(ctx, t, k, o) { const C = o.cols || ['#f7b6c8', '#ffd7e0', '#f08aa8']; for (let i = 0; i < 26 * k; i++) { const x = ((i * 233.1 + t * (50 + (i % 4) * 16) + sin(t + i) * 40) % 1400 + 1400) % 1400 - 50, y = ((i * 131.7 + t * (38 + (i % 5) * 12)) % 800) - 40, a = t * (1 + (i % 3)) + i; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, 0.4 + 0.6 * abs(sin(a * 1.3))); ctx.fillStyle = C[i % C.length]; ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.4, 0, 0, TAU); ctx.fill(); ctx.restore(); } },
    confetti(ctx, t, k, o) { const C = o.cols || ['#e2431d', '#1787b0', '#e0a800', '#2f8f5b', '#d9539c', '#6a55c9']; for (let i = 0; i < 46 * k; i++) { const x = ((i * 233.1 + sin(t * 0.9 + i) * 60) % 1340 + 1340) % 1340 - 30, y = ((i * 131.7 + t * (70 + (i % 5) * 22)) % 800) - 40, a = t * (3 + (i % 3)) + i; ctx.save(); ctx.translate(x, y); ctx.rotate(a * 0.6); ctx.scale(1, abs(sin(a)) + 0.1); ctx.fillStyle = C[i % C.length]; ctx.fillRect(-5, -3.4, 10, 6.8); ctx.restore(); } },
    paper(ctx, t, k, o) { for (let i = 0; i < 20 * k; i++) { const x = ((i * 293.1 + t * (o.wind || 60) + sin(t * 0.7 + i) * 50) % 1400 + 1400) % 1400 - 50, y = ((i * 151.7 + t * (o.up ? -36 : 44) * (0.7 + (i % 4) * 0.25)) % 800 + 800) % 800 - 40, a = t * 0.8 * (1 + (i % 3) * 0.4) + i; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, 0.3 + 0.7 * abs(sin(a * 1.4))); ctx.fillStyle = o.col || '#fffdf6'; ctx.strokeStyle = 'rgba(28,27,31,0.35)'; ctx.lineWidth = 1; const s = 6 + (i % 4) * 3; ctx.beginPath(); ctx.moveTo(-s, -s * 0.7); ctx.lineTo(s, -s * 0.6); ctx.lineTo(s * 0.8, s * 0.7); ctx.lineTo(-s * 0.9, s * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } },
    embers(ctx, t, k, o) { ctx.fillStyle = o.col || '#ff8a3c'; for (let i = 0; i < 40 * k; i++) { const x = ((i * 233.1 + sin(t * 1.1 + i) * 40 + t * 24) % 1340 + 1340) % 1340 - 30, y = 740 - ((i * 131.7 + t * (50 + (i % 5) * 26)) % 800), s = 1.2 + (i % 4) * 0.8; ctx.globalAlpha = 0.4 + 0.5 * abs(sin(t * 3 + i)); ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; },
    dust(ctx, t, k, o) { ctx.fillStyle = o.col || '#fff6dc'; for (let i = 0; i < 36 * k; i++) { const x = ((i * 233.1 + sin(t * 0.3 + i) * 60 + t * 6) % 1340 + 1340) % 1340 - 30, y = ((i * 131.7 + sin(t * 0.4 + i * 2) * 40 - t * 5) % 760 + 760) % 760 - 20; ctx.globalAlpha = 0.14 + 0.3 * abs(sin(t * 0.7 + i)); ctx.beginPath(); ctx.arc(x, y, 1.4 + (i % 4) * 0.7, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; },
  };
  K.weather = W;

  // =====================================================================
  // A STAGE
  // =====================================================================
  /** spec: { w, sky(ctx,t,st,cam), layers: [{ p, y, w, h, draw(x), drift, res, when(st) }], mid(ctx,cam,t,st), ground: { top, body: [stops], line, lw, tile: { w, h, draw(x) }, side, pit(ctx,p,t,st) },
      plat(ctx,p,t,st), front(ctx,cam,t,st), weather: [name, how much, opts], init(st,o), tick(m,dt,st), mirror } */
  K.define = (id, spec) => {
    S.stages[id] = (o) => {
      o = Object.assign({}, spec.opts, o); const set = K.open(spec.set || id), G = spec.ground, tint = o.mood || '';
      const A = {
        id, width: o.w || spec.w || 2400, theme: spec.theme || ['#ffffff', INK], zoom: o.zoomOut || spec.zoom, o, spec, pits: (o.pits || []).map((p) => (Array.isArray(p) ? { x0: p[0], x1: p[1], shut: p[2] } : p)), platforms: (o.plats || []).map((p) => (Array.isArray(p) ? { x: p[0], y: p[1], w: p[2] } : p)), props: (o.props || []).map((q) => (Array.isArray(q) ? Object.assign({ n: q[0], x: q[1], y: 0 }, q[2]) : q)),
        init(m) { const st = { m, t: 0, hype: 0, o, A, props: A.props }; if (spec.init) spec.init(st, o); A.st = st; return st; },
        ambient(dt, cam, st) { st.t += dt; if (spec.ambient) spec.ambient(dt, cam, st); },
        tick(m, dt) { if (spec.tick) spec.tick(m, dt, A.st); },
        drawBg(ctx, cam, t, st) {
          cam.screen(ctx); spec.sky(ctx, t, st, cam); spec.layers.forEach((L, i) => { if (L.when && !L.when(st)) return; if (L.live) { L.live(ctx, cam, t, st); return; } const c = K.pic(set, i + tint, L.w, L.h, (x) => L.draw(x, L.w, L.h, tint), L.res || 1); if (L.a !== undefined) ctx.globalAlpha = L.a; K.tile(ctx, cam, c, L.p, L.y, (L.drift || 0) * t, L.under); ctx.globalAlpha = 1; });
          if (spec.mid) spec.mid(ctx, cam, t, st); cam.world(ctx); this.stuff(ctx, cam, t, st, true);
        },
        /** whatever's stood about */
        stuff(ctx, cam, t, st, back) { const [x0, x1] = K.span(cam, 340); for (const q of A.props) { if (q.x < x0 || q.x > x1 || !!q.front === back || q.gone) continue; const f = P[q.n]; if (!f) continue; ctx.save(); ctx.translate(q.x, q.y || 0); if (q.s || q.f) ctx.scale((q.s || 1) * (q.f || 1), q.s || 1); f(ctx, q, t, st); ctx.restore(); } },
        drawStage(ctx, cam, t, st) {
          cam.world(ctx); const [x0, x1, , yb] = K.span(cam), P0 = A.pits.filter((p) => !p.shut && p.x1 > x0 && p.x0 < x1).sort((a, b) => a.x0 - b.x0); if (G) {
            const B = yb + 60; for (const p of P0) { if (G.pit) G.pit(ctx, p, t, st, B); else { ctx.fillStyle = G.hole || K.grad(ctx, 0, 420, [[0, 'rgba(18,16,24,0.55)'], [0.5, '#141218'], [1, '#0a090c']]); ctx.fillRect(p.x0, 0, p.x1 - p.x0, B); } }
            let a = x0; const runs = []; for (const p of P0) { if (p.x0 > a) runs.push([a, p.x0, a > x0, true]); a = p.x1; } if (a < x1) runs.push([a, x1, P0.length > 0 && a > x0, false]);
            const T = G.tile && K.pic(set, 'floor' + tint, G.tile.w, G.tile.h, (x) => { for (const dx of [-G.tile.w, G.tile.w, 0]) { x.save(); x.translate(dx, 0); G.tile.draw(x, G.tile.w, G.tile.h, tint); x.restore(); } }, G.tile.res || 1), body = typeof G.body === 'function' ? G.body(st, tint) : G.body;
            for (const [l, r, cl, cr] of runs) {
              // (the ends of a floor are torn, not cut)
              ctx.save(); ctx.beginPath(); ctx.moveTo(l, 0); ctx.lineTo(r, 0); if (cr) for (let i = 1; i <= 14; i++) ctx.lineTo(r + rnd(i + r, 2) * 8 - i * (G.lean || 1.5), i * 34); ctx.lineTo(r - (cr ? 20 : 0), B); ctx.lineTo(l + (cl ? 20 : 0), B); if (cl) for (let i = 14; i >= 1; i--) ctx.lineTo(l + rnd(i + l, 2) * 8 + i * (G.lean || 1.5), i * 34); ctx.closePath(); ctx.fillStyle = K.grad(ctx, 0, G.deep || 260, body); ctx.fill(); if (cl || cr) { pen(ctx, 3.4); ctx.stroke(); }
              if (T) { ctx.clip(); for (let i = Math.floor(l / T.W); i * T.W < r; i++) ctx.drawImage(T, i * T.W, 0, T.W + 0.5, T.H); } ctx.restore();
            }
            if (G.over) G.over(ctx, cam, t, st, runs); if (G.line !== null) { ctx.fillStyle = G.line || INK; for (const [l, r] of runs) ctx.fillRect(l, -(G.lw || 4) / 2, r - l, G.lw || 4); }
          }
          for (const p of A.platforms) if (!p.gone && p.x < x1 && p.x + p.w > x0) (spec.plat || plank)(ctx, p, t, st); if (spec.over) spec.over(ctx, cam, t, st);
        },
        drawFront(ctx, cam, t, st) { cam.world(ctx); this.stuff(ctx, cam, t, st, false); cam.screen(ctx); const w = o.weather || spec.weather; if (w) W[w[0]](ctx, t, w[1] || 1, w[2] || {}); if (spec.front) spec.front(ctx, cam, t, st); },
      };
      if (spec.mirror) A.reflect = (ctx, cam, st, m) => mirror(ctx, cam, m, spec.mirror, A); return A;
    };
  };
  function plank(ctx, p) { shape(ctx, [p.x, p.y, p.x + p.w, p.y, p.x + p.w - 10, p.y + 20, p.x + 10, p.y + 20], '#b98a5a', 3.6); line(ctx, [p.x + 14, p.y + 10, p.x + p.w - 16, p.y + 9], 1.6, 'rgba(28,27,31,0.5)'); }
  /** everybody, upside down in the floor. o: { a, col: draw them as this silhouette instead } */
  function mirror(ctx, cam, m, o) {
    if (!m || !m.fighters) return; cam.world(ctx); ctx.save(); const [x0, x1] = K.span(cam); ctx.beginPath(); ctx.rect(x0, 2, x1 - x0, 420); ctx.clip(); const one = (f) => { if (!f.pup || f.gone || f.noMirror || (f.kv && f.kv.hide)) return; const y = f.y, al = U.clamp(1 + y / 420, 0, 1) * (o.a || 0.25) * (f.alpha === undefined ? 1 : f.alpha); if (al < 0.02) return; ctx.save(); ctx.translate(0, 6); ctx.scale(1, -0.92); f.pup.draw(ctx, o.col ? { sil: o.col, alpha: al } : { alpha: al }); ctx.restore(); };
    for (const f of m.fighters) if (!f.act && f.pup) one(f); for (const a of m.actors || []) one(a); ctx.restore();
  }
  K.mirror = mirror;

  // =====================================================================
  // THINGS THAT ARE STOOD ABOUT. P.name(ctx, q, t, st), at the origin
  // =====================================================================
  const P = (K.props = {
    post(x) { line(x, [0, 2, 2, -330], 15); line(x, [0, 2, 2, -330], 9, '#7d6a5c'); line(x, [-52, -296, 54, -300], 11); line(x, [-52, -296, 54, -300], 6, '#7d6a5c'); for (const X of [-44, -18, 22, 46]) { line(x, [X, -300, X, -313], 7); line(x, [X, -300, X, -313], 3.4, '#cfe3e6'); } },
    lamp(x, q, t) { line(x, [0, 2, 0, -190], 11); line(x, [0, 2, 0, -190], 6, '#4b4658'); shape(x, [-14, -190, 14, -190, 19, -228, -19, -228], q.off ? '#5b5668' : '#ffe7a0', 3.4); shape(x, [-24, -228, 24, -228, 0, -248], '#4b4658', 3.4); if (!q.off) K.glow(x, 0, -208, 130, '255,224,140', 0.4 + 0.05 * sin(t * 9 + q.x)); },
    stall(x, q) { const c = q.col || '#d98b2b', c2 = q.col2 || '#fff4dc'; line(x, [-74, 0, -74, -138], 9); line(x, [74, 0, 74, -138], 9); rect(x, -82, -62, 164, 62, '#b98a5a', 3.6); for (let i = 0; i < 5; i++) line(x, [-66 + i * 33, -58, -66 + i * 33, -4], 1.6, 'rgba(28,27,31,0.45)'); for (let i = 0; i < 6; i++) { const X = -96 + i * 32; shape(x, [X + 8, -168, X + 40 - (i > 2 ? 0 : 0), -168, X + 32, -128, X + 16, -118, X, -128], i % 2 ? c : c2, 3); } line(x, [-90, -168, 98, -168], 5); for (let i = 0; i < 4; i++) disc(x, -52 + i * 35, -72, 10, ['#d9539c', '#e0a800', '#2f8f5b', '#1787b0'][(i + (q.k || 0)) % 4], 3); },
    crate(x, q) { const s = 58; rect(x, -s / 2, -s, s, s, '#b98a5a', 3.6); line(x, [-s / 2 + 4, -s + 4, s / 2 - 4, -4], 3); line(x, [s / 2 - 4, -s + 4, -s / 2 + 4, -4], 3); rect(x, -s / 2 + 5, -s + 5, s - 10, s - 10, null, 2); if (q.k) { x.save(); x.translate(6, -s - 24); x.rotate(0.12); rect(x, -23, -23, 46, 46, '#c99a68', 3.4); line(x, [-18, 0, 18, 0], 2); x.restore(); } },
    barrel(x) { shape(x, [-22, 0, -29, -32, -22, -66, 22, -66, 29, -32, 22, 0], '#8f6a45', 3.6); line(x, [-27, -18, 27, -18], 4); line(x, [-27, -48, 27, -48], 4); },
    fence(x, q) { for (let i = 0; i < (q.k || 5); i++) { const X = i * 30, a = rnd(i + q.x, 3) * 0.08; x.save(); x.translate(X, 0); x.rotate(a); rect(x, -5, -62 + rnd(i, 2) * 5, 10, 64, '#c9a27a', 3); x.restore(); } line(x, [-12, -44, (q.k || 5) * 30 - 18, -42], 6); line(x, [-12, -44, (q.k || 5) * 30 - 18, -42], 2.6, '#c9a27a'); },
    sign(x, q) { line(x, [0, 0, 2, -104], 10); line(x, [0, 0, 2, -104], 5, '#8f6a45'); shape(x, [-64, -132, 58, -136, 82, -114, 58, -90, -62, -92], '#e6cfa4', 3.6); x.save(); if (q.f < 0) x.scale(-1, 1); x.font = '700 22px ' + UI.FONT2; x.fillStyle = INK; x.textAlign = 'center'; x.fillText(q.say || '', q.f < 0 ? 0 : 0, -105); x.restore(); },
    rock(x, q) { const c = q.col || '#8d8a92'; shape(x, [-54, 2, -46, -30, -22, -52, 12, -46, 40, -28, 56, 2], c, 3.6); line(x, [-22, -52, -12, -26, -20, -4], 2, 'rgba(28,27,31,0.5)'); line(x, [12, -46, 20, -22], 2, 'rgba(28,27,31,0.5)'); },
    bench(x, q) { rect(x, -62, -34, 124, 9, '#8f6a45', 3.4); rect(x, -62, -66, 124, 9, '#8f6a45', 3.4); for (const X of [-50, 50]) { line(x, [X, -30, X, 0], 6); line(x, [X, -30, X - 3, -68], 5); } if (q.note) shape(x, [2, -36, 30, -39, 34, -46, 6, -44], '#fbf8ee', 2.4); },
    clock(x, q, t) { line(x, [0, 0, 0, -170], 13); line(x, [0, 0, 0, -170], 7, '#4b4658'); disc(x, 0, -204, 36, '#fffdf4', 5); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(x, [cos(a) * 28, -204 + sin(a) * 28, cos(a) * 32, -204 + sin(a) * 32], 2.4); } const m = q.at !== undefined ? (q.at / 60) * TAU : q.stop ? -0.25 : q.run ? t * 3 : t * 0.1, h = q.at !== undefined ? ((q.h || 0) / 12) * TAU + m / 12 : q.stop ? -2.1 : m / 12; line(x, [0, -204, sin(m) * 24, -204 - cos(m) * 24], 3); line(x, [0, -204, sin(h) * 15, -204 - cos(h) * 15], 4.4); disc(x, 0, -204, 3.4, RED); },
    tent(x, q) { const c = q.col || '#c9b48a'; shape(x, [-96, 2, 0, -132, 96, 2], c, 4); shape(x, [-20, 2, 0, -132, 30, 2], '#5b4b34', 3.4); line(x, [-96, 2, -122, 8], 3); line(x, [96, 2, 122, 8], 3); line(x, [0, -132, 0, -150], 5); shape(x, [0, -150, 26, -143, 0, -136], q.flag || '#2f6b2a', 2.4); },
    fire(x, q, t) { K.glow(x, 0, -26, 150, '255,170,70', 0.42 + 0.06 * sin(t * 11)); for (const [w, h, c] of [[24, 62, '#e8641c'], [15, 42, '#ffb93c'], [8, 24, '#fff1b0']]) { const j = sin(t * 13 + w) * 5, H = h * (0.9 + 0.14 * sin(t * 17 + w)); x.beginPath(); x.moveTo(-w, -4); x.quadraticCurveTo(-w * 1.1, -H * 0.5, j, -H); x.quadraticCurveTo(w * 1.1, -H * 0.45, w, -4); x.closePath(); x.fillStyle = c; x.fill(); if (w === 24) { pen(x, 3); x.stroke(); } } line(x, [-28, 0, 26, -10], 11); line(x, [-28, 0, 26, -10], 6, '#6b4a34'); line(x, [28, 0, -24, -9], 11); line(x, [28, 0, -24, -9], 6, '#6b4a34'); },
    flower(x, q, t) { const w = sin(t * 1.6 + q.x) * 4; line(x, [0, 0, w * 0.5, -16, w, -30], 3.2, '#2f6b2a'); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3; disc(x, w + cos(a) * 6, -32 + sin(a) * 6, 5, q.col || '#f7d23c', 1.6); } disc(x, w, -32, 4, '#fff8dc', 1.6); },
    grave(x, q) { shape(x, [-24, 2, -24, -48, -16, -64, 0, -70, 16, -64, 24, -48, 24, 2], q.col || '#a9a6b0', 3.6); if (q.say) { x.font = '700 15px ' + UI.FONT2; x.textAlign = 'center'; x.fillStyle = INK; x.fillText(q.say, 0, -36); } },
    /** somebody waiting, sat or stood: { col, sit, up, cut: only a hole left of them } */
    folk(x, q, t) { const s = q.h || 84, up = q.up && sin(t * 8 + q.x) > 0; if (q.cut) { K.man(x, 0, 0, s, q.up, 'rgba(120,112,108,0.9)', s * 0.1 + 6); K.man(x, 0, 0, s, q.up, '#ffffff', s * 0.1 + 2); return; } const y = q.up ? -abs(sin(t * 7 + q.x)) * 9 : 0; if (q.sit) { const b = sin(t * 1.7 + q.x) * 1.2; pen(x, 5.4, q.col || '#4b4658'); x.beginPath(); x.moveTo(-6, -s * 0.12); x.lineTo(8 + b * 0.4, -s * 0.44 + b); x.moveTo(-6, -s * 0.12); x.lineTo(20, -s * 0.3); x.lineTo(26, 0); x.moveTo(8, -s * 0.4 + b); x.lineTo(22, -s * 0.26); x.stroke(); disc(x, 14 + b * 0.5, -s * 0.56 + b, 9.4, q.col || '#4b4658'); return; } K.man(x, 0, y, s, up, q.col || '#4b4658', 5.4); if (q.hat) shape(x, [-13, y - s * 0.95, 13, y - s * 0.95, 0, y - s * 1.2], q.hat, 2); },
  });

  // =====================================================================
  // 1: THE UNSEALED COURT, as she left it
  // =====================================================================
  S.stages.court = (o) => {
    o = o || {}; const A = SL.Arenas.get('unsealed'), B = Object.assign({}, A, { width: A.width, platforms: [], pits: [], o }); B.init = (m) => { const st = A.init(m); st.open = st.openT = o.open === undefined ? 0.62 : o.open; st.eye = st.eyeT = o.eye === undefined ? 0.8 : o.eye; st.calm = o.calm || 0; st.seal = o.seal || 0; st.wild = 0; B.st = st; return st; };
    B.ambient = (dt, cam, st) => { const h = st.m.hitstop; A.ambient(dt, cam, st); void h; if (o.shook) st.k = U.damp(st.k, 0.7, 2, dt); }; return B;
  };

  // =====================================================================
  // 2: THE STADIUM, on the first day; the street outside it; and what's left of it
  // =====================================================================
  const HATS = ['#e2431d', '#1787b0', '#e0a800', '#2f8f5b', '#d9539c', '#6a55c9', '#4b4658', '#4b4658', '#4b4658'];
  /** a row of the stands. mode: 0/1 (two drawings of cheering) | 2: nobody, any more */
  const row = (set, r, mode) => K.pic(set, 'row' + r + mode, 1500, 96, (x) => {
    const G = U.rng(40 + r), n = 34; for (let i = 0; i < n; i++) { const X = (i + 0.5) * (1500 / n) + (G() - 0.5) * 14, s = 58 + G() * 9, up = (i + mode) % 2 === 0, c = HATS[Math.floor(G() * HATS.length)]; if (mode === 2) { K.man(x, X, 92, s, i % 3 === 0, 'rgba(110,102,98,0.75)', 9.6); K.man(x, X, 92, s, i % 3 === 0, '#ffffff', 6.4); continue; } K.man(x, X, 92 - (up ? 5 : 0), s, up, c, 5); if (i % 5 === 0 && up) { line(x, [X + 13, 92 - s * 1.05, X + 15, 92 - s * 1.42], 2.6); shape(x, [X + 15, 92 - s * 1.42, X + 38, 92 - s * 1.36, X + 15, 92 - s * 1.2], c); } }
    if (mode === 2) { pen(x, 8, RED); x.beginPath(); x.moveTo(0, 50); for (let i = 1; i <= 24; i++) x.lineTo((i / 24) * 1500, 50 + (i < 24 ? rnd(i + r, 3) * 2.4 : 0)); x.stroke(); }
  }, 1.25);
  const stands = (ctx, cam, t, st) => {
    const set = cur, wild = st.hype || 0, f = Math.floor(t * (4 + wild * 5)) % 2; for (let r = 2; r >= 0; r--) { const p = 0.46 + (2 - r) * 0.045, y = 338 + (2 - r) * 56, cut = st.cut > r, bob = cut ? 0 : -abs(sin(t * (5 + wild * 4) + r)) * (2 + wild * 7); K.tile(ctx, cam, K.pic(set, 'step' + r, 1500, 70, (x) => { rect(x, -10, 8, 1520, 70, ['#e7c48d', '#ddb57b', '#d2a669'][2 - r], 3.4); for (let i = 0; i < 15; i++) line(x, [i * 100 + 40, 12, i * 100 + 40, 64], 1.4, 'rgba(28,27,31,0.25)'); x.font = '30px ' + UI.FONT; x.fillStyle = INK; for (let i = 0; i < 5; i++) x.fillText('ABC'[r], i * 300 + 130, 46); }), p, y + 66); K.tile(ctx, cam, row(set, r, cut ? 2 : f), p, y + bob + 3); }
  };
  K.stands = stands;
  const bowl = { p: 0.3, y: 352, w: 1700, h: 260, draw(x, w, h) { rect(x, -10, 60, w + 20, h, '#f1d3a2', 4); for (let i = 0; i < 17; i++) { const X = i * 100 + 50; x.beginPath(); x.moveTo(X - 32, 190); x.lineTo(X - 32, 124); x.arc(X, 124, 32, Math.PI, 0); x.lineTo(X + 32, 190); x.closePath(); x.fillStyle = '#b98654'; x.fill(); pen(x, 3); x.stroke(); K.hatch(x, X - 20, 110, 44, 70, 5, 'rgba(28,27,31,0.3)', 1.6, i); } rect(x, -10, 48, w + 20, 20, '#ffe9c2', 3.4); for (let i = 0; i < 9; i++) { const X = i * 189 + 60, c = HATS[i % 6]; line(x, [X, 50, X, 0], 4); shape(x, [X, 0, X + 44, 9, X, 20], c, 2.6); } } };
  const sunny = (ctx, t) => { K.sky(ctx, [[0, '#ffcf6b'], [0.45, '#ffe6a8'], [1, '#fff6df']], 520); ctx.save(); ctx.translate(960, 96); ctx.rotate(t * 0.03); ctx.fillStyle = 'rgba(255,255,255,0.32)'; for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1100, -80); ctx.lineTo(1100, 80); ctx.fill(); } ctx.restore(); disc(ctx, 960, 96, 58, '#fffdf0', 4); };
  const stoneTile = { w: 640, h: 220, draw(x) { for (let r = 0; r < 4; r++) { const y = 26 + r * 44; line(x, [0, y, 640, y], 1.8, 'rgba(28,27,31,0.22)'); for (let i = 0; i < 5; i++) { const X = i * 128 + (r % 2) * 64 + 20; line(x, [X, y, X - 12, y + 44], 1.8, 'rgba(28,27,31,0.2)'); } } for (let i = 0; i < 12; i++) line(x, [i * 53 + 10, 8 + (i % 3) * 3, i * 53 + 26, 8 + (i % 3) * 3], 1.8, 'rgba(28,27,31,0.35)'); } };
  K.define('stadium', {
    set: 'stadium', w: 2600, theme: ['#ffcf6b', INK], init(st, o) { st.cut = o.cut || 0; st.red = o.red || 0; st.redT = st.red; }, ambient(dt, cam, st) { st.red = U.damp(st.red, st.redT, 1.6, dt); st.hype = U.damp(st.hype, st.cheer || 0, 2, dt); },
    sky(ctx, t, st) { sunny(ctx, t); if (st.red > 0.01) { ctx.globalAlpha = st.red; K.sky(ctx, [[0, '#f5d9d3'], [0.6, '#fdf1ec'], [1, '#ffffff']]); ctx.globalAlpha = 1; } },
    layers: [bowl, { live: stands }, { p: 0.62, y: 536, w: 1200, h: 84, res: 1.25, under: '#e2c793', draw(x, w) { rect(x, -10, 6, w + 20, 90, '#c4552d', 4); rect(x, -10, 6, w + 20, 12, '#fff1d2', 3); for (let i = 0; i < 4; i++) { const X = i * 300; shape(x, [X + 40, 24, X + 260, 24, X + 252, 70, X + 48, 70], i % 2 ? '#fff6e0' : '#ffcf6b', 3); x.font = '32px ' + UI.FONT; x.textAlign = 'center'; x.fillStyle = INK; x.fillText(i % 2 ? 'OPENING DAY' : 'STICK LEGENDS', X + 150, 58); } } }],
    mid(ctx, cam, t, st) { if (st.red < 0.02) return; cam.screen(ctx); ctx.fillStyle = 'rgba(196,40,40,' + 0.16 * st.red + ')'; ctx.fillRect(0, 0, 1280, 720); },
    ground: { body: (st) => (st && st.red > 0.5 ? [[0, '#d8232c'], [0.25, '#a30f1a'], [1, '#4f060c']] : [[0, '#f0d6a6'], [0.2, '#dfbd86'], [1, '#a77d4c']]), tile: stoneTile, over(ctx, cam, t, st) { if (st.red < 0.05) return; const [x0, x1] = K.span(cam); ctx.fillStyle = 'rgba(214,28,38,' + 0.92 * st.red + ')'; ctx.fillRect(x0, 0, x1 - x0, 400); ctx.strokeStyle = 'rgba(255,255,255,' + 0.5 * st.red + ')'; ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i < 16; i++) { const x = x0 + (((i * 283 + t * (12 + (i % 5) * 7)) % (x1 - x0)) + (x1 - x0)) % (x1 - x0), y = 18 + (i % 6) * 26; ctx.moveTo(x, y); ctx.lineTo(x + 50 + (i % 3) * 26, y); } ctx.stroke(); } },
    front(ctx, cam, t, st) { if (st.red < 0.5 && !st.o.still) W.confetti(ctx, t, 0.7, {}); }, mirror: { a: 0.16 },
  });
  const bunting = (ctx, cam, t, p, y, n, cols) => { cam.layer(ctx, p); const zp = 1 + (cam.Z - 1) * p, hw = 700 / zp, c = cam.x * p, Y = ly(y, p), D = 260; for (let i = Math.floor((c - hw) / D); i * D < c + hw; i++) { const x0 = i * D, sag = 46 + 6 * sin(t * 1.4 + i); pen(ctx, 2.6); ctx.beginPath(); ctx.moveTo(x0, Y); ctx.quadraticCurveTo(x0 + D / 2, Y + sag * 2, x0 + D, Y); ctx.stroke(); for (let j = 1; j < n; j++) { const u = j / n, X = x0 + D * u, yy = Y + 4 * sag * u * (1 - u), w = sin(t * 3 + i + j) * 4; shape(ctx, [X - 11, yy - 1, X + 11, yy - 1, X + w, yy + 25], cols[(j + i * n + 900) % cols.length], 2.4); } } };
  K.bunting = bunting;
  const cobbles = { w: 720, h: 200, draw(x) { const r = U.rng(9); pen(x, 2, 'rgba(28,27,31,0.28)'); for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { const X = i * 48 + (j % 2) * 24 + r() * 6, Y = 14 + j * 24 + r() * 4; x.beginPath(); x.ellipse(X, Y, 19 + r() * 3, 8 + r() * 2, 0, 0, TAU); x.stroke(); } } };
  const TOWN = { day: { wall: ['#ffe6bf', '#f7cfa0', '#f2dcc0', '#fbd3b0'], roof: ['#c4552d', '#a8442c', '#d47a3a'], win: '#fff6cf', lit: 0.75, shut: '#2f8f5b', beam: '#8f5a34', dark: '#7a5a5a' }, white: { wall: ['#fbf8f1', '#f5efe4', '#fffdf8'], roof: ['#e7ddd0', '#d9cfc2'], win: '#ffffff', lit: 0, shut: '#d9d2c4', beam: '#b7ab9c', dark: '#ffffff' } };
  const houses = (T, sd, lo, hi) => (x, w, h) => { const r = U.rng(sd); let X = 6; while (X < w - 90) { const W0 = Math.min(w - X - 6, 92 + r() * 90), H = lo + r() * (hi - lo); K.house(x, X, h - 4, W0, H, Math.floor(r() * 999), { wall: U.pick.call ? T.wall[Math.floor(r() * T.wall.length)] : '#fff', roof: T.roof[Math.floor(r() * T.roof.length)], win: T.win, lit: T.lit, shut: r() < 0.5 ? T.shut : null, beam: r() < 0.6 ? T.beam : null, dark: T.dark }); X += W0 + (r() < 0.25 ? 26 : 2); } };
  K.houses = houses; K.TOWN = TOWN;
  K.define('street', {
    w: 5200, theme: ['#ff9a6b', INK], sky(ctx, t) { K.sky(ctx, [[0, '#7a4b8a'], [0.34, '#e8786a'], [0.66, '#ffb877'], [1, '#ffe4b0']], 560); disc(ctx, 250, 330, 74, '#fff0b8'); K.glow(ctx, 250, 330, 330, '255,236,170', 0.5); },
    layers: [{ p: 0.1, y: 470, w: 1500, h: 190, a: 0.75, draw(x, w, h) { const r = U.rng(5); x.fillStyle = '#a85a6c'; let X = 0; while (X < w) { const W0 = 50 + r() * 70, H = 50 + r() * 110; x.fillRect(X, h - H, W0 + 2, H); if (r() < 0.4) { x.beginPath(); x.moveTo(X, h - H); x.lineTo(X + W0 / 2, h - H - 34); x.lineTo(X + W0, h - H); x.fill(); } X += W0; } } }, { p: 0.34, y: 508, w: 1700, h: 330, a: 1, draw(x, w, h) { houses({ wall: ['#c98a72', '#b97a6a', '#d29a7c'], roof: ['#7e3f45', '#8f4a45'], win: '#ffe7a0', lit: 0.6, beam: '#7a4238', dark: '#7a4a58' }, 21, 150, 250)(x, w, h); } }, { live(ctx, cam, t) { bunting(ctx, cam, t, 0.5, 200, 8, ['#e2431d', '#ffcf6b', '#1787b0', '#fff6e0']); } }, { p: 0.6, y: 548, w: 2000, h: 350, res: 1.25, under: '#c99468', draw(x, w, h) { houses(TOWN.day, 33, 190, 290)(x, w, h); } }, { live(ctx, cam, t) { bunting(ctx, cam, t, 0.8, 120, 9, ['#2f8f5b', '#ffcf6b', '#d9539c', '#fff6e0', '#e2431d']); } }],
    ground: { body: [[0, '#d9a878'], [0.2, '#b9835a'], [1, '#6b4634']], tile: cobbles }, weather: ['confetti', 0.35],
  });

  // =====================================================================
  // 3: THE ROAD in a storm, and the station at the end of it
  // =====================================================================
  const stormSky = (ctx, t, st) => { K.sky(ctx, [[0, '#23233a'], [0.4, '#4b4b70'], [0.75, '#8d88a6'], [1, '#c9c2cf']], 560); if (st.bolt > 0) { const k = st.bolt, r = U.rng(Math.floor(st.boltX)); ctx.globalAlpha = 0.5 * k; K.glow(ctx, st.boltX, 120, 520, '255,250,220', 0.8); ctx.globalAlpha = k; for (const [w, c] of [[9, 'rgba(255,240,170,0.6)'], [3.4, '#ffffff']]) { pen(ctx, w, c); const q = U.rng(Math.floor(st.boltX)); ctx.beginPath(); let x = st.boltX, y = -10; ctx.moveTo(x, y); while (y < 430) { y += 28 + q() * 34; x += (q() - 0.5) * 84; ctx.lineTo(x, y); } ctx.stroke(); } ctx.globalAlpha = 1; void r; } };
  const stormTick = (dt, cam, st) => { st.bolt = Math.max(0, (st.bolt || 0) - dt * 2.6); st.boltT = (st.boltT === undefined ? 2 : st.boltT) - dt; if (st.boltT <= 0) { st.boltT = U.rand(3.5, 7.5) * (st.o.calm ? 3 : 1); st.bolt = 1; st.boltX = U.rand(140, 1140); if (!st.m.run || !st.m.run.skipping) SL.Audio.play('thunder', 0.35, 0.8); } };
  const thunderheads = { p: 0.06, y: 330, w: 1900, h: 330, drift: -9, draw(x, w) { const r = U.rng(3); for (let i = 0; i < 9; i++) K.wrap(x, w, i * 211 + r() * 60, 260, (c) => K.cloud(c, 0, 90 + r() * 60, 2.3 + r() * 1.4, 7 + i, '#3a3a58', 0)); for (let i = 0; i < 8; i++) K.wrap(x, w, i * 237 + 90, 260, (c) => K.cloud(c, 0, 150 + (i % 3) * 26, 2.0, 27 + i, '#55557c', 3.4, '#23233a')); } };
  const wires = (ctx, cam, t, st) => { const p = 0.62; cam.layer(ctx, p); const zp = 1 + (cam.Z - 1) * p, hw = 720 / zp, c = cam.x * p, Y = ly(548, p), D = 470; for (let i = Math.floor((c - hw) / D) - 1; i * D < c + hw; i++) { const X = i * D, dead = st.o.down && i % 3 === 0; ctx.save(); ctx.translate(X, Y); if (dead) ctx.rotate(0.16); P.post(ctx); ctx.restore(); if (!dead) for (const o of [-44, -18, 22, 46]) { pen(ctx, 2); ctx.beginPath(); ctx.moveTo(X + o, Y - 313); ctx.quadraticCurveTo(X + D / 2 + o, Y - 232 + sin(t * 2.2 + i + o) * 9, X + D + o, Y - 313); ctx.stroke(); } } };
  const mud = { w: 900, h: 240, draw(x) { const r = U.rng(15); for (let i = 0; i < 9; i++) { const X = r() * 860 + 20, Y = 20 + r() * 60, w = 40 + r() * 60; x.fillStyle = 'rgba(210,214,240,0.42)'; x.beginPath(); x.ellipse(X, Y, w, 5 + r() * 5, 0, 0, TAU); x.fill(); line(x, [X - w * 0.5, Y - 1, X + w * 0.2, Y - 1], 1.8, 'rgba(255,255,255,0.7)'); } for (let i = 0; i < 40; i++) { const X = r() * 900; line(x, [X, 4 + r() * 90, X + 10 + r() * 18, 5 + r() * 90], 1.6, 'rgba(28,27,31,0.3)'); } } };
  const tufts = (col) => (ctx, cam, t, st, runs) => { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); for (const [l, r] of runs) for (let i = Math.ceil(l / 58); i * 58 < r; i++) { if (abs(rnd(i, 3)) < 0.35) continue; const X = i * 58 + rnd(i, 1) * 20, w = sin(t * 2.4 + i) * 3; for (let j = -1; j <= 1; j++) { ctx.moveTo(X + j * 5, 0); ctx.quadraticCurveTo(X + j * 7, -8, X + j * 10 + w, -13 - rnd(i, j) * 4); } } ctx.stroke(); };
  K.tufts = tufts;
  K.define('road', {
    w: 6400, theme: ['#4b4b70', INK], ambient: stormTick, sky: stormSky,
    layers: [thunderheads, { p: 0.13, y: 470, w: 1600, h: 240, draw(x, w, h) { K.ridge(x, w, h, 110, 70, 12, 6, '#5d5d80', 3.4, '#2f2f4a', 0.6); } }, { p: 0.28, y: 520, w: 1900, h: 240, under: '#4a4f63', draw(x, w, h) { const g = K.ridge(x, w, h, 140, 40, 31, 5, '#4a4f63', 3.6); const r = U.rng(6); for (let i = 0; i < 22; i++) { const X = r() * w; K.wrap(x, w, X, 60, (c) => K.pine(c, 0, g(X) + 6, 0.55 + r() * 0.4, '#343a4c', 2.4)); } } }, { live: wires }],
    ground: { body: [[0, '#7d7568'], [0.14, '#5f574f'], [1, '#2b2730']], tile: mud, over: tufts('#4a5a44') }, weather: ['rain', 1],
  });
  K.define('station', {
    w: 2600, theme: ['#4b4b70', INK], ambient: stormTick, sky: stormSky,
    layers: [thunderheads, { p: 0.13, y: 470, w: 1600, h: 240, under: '#5d5d80', draw(x, w, h) { K.ridge(x, w, h, 120, 60, 18, 6, '#5d5d80', 3.4, '#2f2f4a', 0.6); } }, { live(ctx, cam, t, st) { const p = 0.6; cam.layer(ctx, p); const c = K.pic(cur, 'hall', 1500, 420, (x) => {
      rect(x, 120, 120, 1260, 306, '#a8826a', 4); for (let r = 0; r < 12; r++) for (let i = 0; i < 22; i++) if (U.rng(r * 31 + i)() > 0.55) rect(x, 128 + i * 57 + (r % 2) * 26, 128 + r * 25, 42, 16, null, 1.4, 'rgba(28,27,31,0.22)'); shape(x, [80, 124, 180, 40, 1320, 40, 1420, 124], '#4b4658', 4); for (let i = 0; i < 6; i++) { const X = 210 + i * 200; x.beginPath(); x.moveTo(X, 424); x.lineTo(X, 236); x.arc(X + 46, 236, 46, Math.PI, 0); x.lineTo(X + 92, 424); x.closePath(); x.fillStyle = i === 2 ? '#3a3448' : '#ffe7a0'; x.fill(); pen(x, 4); x.stroke(); line(x, [X + 46, 190, X + 46, 424], 3); line(x, [X, 300, X + 92, 300], 3); }
      shape(x, [560, 60, 940, 60, 932, 108, 568, 108], '#fff6e0', 4); x.font = '40px ' + UI.FONT; x.textAlign = 'center'; x.fillStyle = INK; x.fillText('LAST STOP', 750, 99); }, 1.25); ctx.drawImage(c, 1300 * p - 750, ly(552, p) - 420, 1500, 420); } }],
    ground: { body: [[0, '#b4a698'], [0.12, '#8d8078'], [0.16, '#4b4452'], [1, '#231f2b']], deep: 300, tile: { w: 600, h: 200, draw(x) { for (let i = 0; i < 5; i++) line(x, [i * 120, 2, i * 120 - 10, 34], 2, 'rgba(28,27,31,0.4)'); rect(x, 0, 6, 600, 7, '#f0c23c'); line(x, [0, 35, 600, 35], 3.4); for (let i = 0; i < 10; i++) rect(x, i * 60 + 8, 96, 40, 12, '#6b4a34', 2.4); line(x, [0, 92, 600, 92], 7); line(x, [0, 92, 600, 92], 3, '#c9c9d6'); line(x, [0, 112, 600, 112], 7); line(x, [0, 112, 600, 112], 3, '#c9c9d6'); } } }, weather: ['rain', 0.8], mirror: { a: 0.12 },
  });

  // =====================================================================
  // 4: THE GLACIER, and what's at the top of it
  // =====================================================================
  let veil = null; const veils = () => veil || (veil = ['64,220,190', '90,150,255', '170,110,255'].map((c) => K.make(4, 200, (x) => { x.fillStyle = K.grad(x, 0, 200, [[0, 'rgba(' + c + ',0)'], [0.6, 'rgba(' + c + ',0.35)'], [0.84, 'rgba(' + c + ',0.9)'], [1, 'rgba(' + c + ',0)']]); x.fillRect(0, 0, 4, 200); })));
  const aurora = (ctx, t, k, y0) => { const V = veils(); ctx.globalCompositeOperation = 'lighter'; for (let b = 0; b < 3; b++) for (let i = 0; i < 92; i++) { const u = i / 91, x = -20 + u * 1330, y = y0 + 60 * sin(u * 5 + t * 0.22 + b * 1.7) + 26 * sin(u * 11 - t * 0.3 + b) + b * 26, h = 150 + 60 * sin(u * 7 + t * 0.5 + b * 2) + 16 * sin(u * 60 + t * 1.3); ctx.globalAlpha = 0.24 * k * (0.62 + 0.24 * sin(u * 17 + t * 1.1 + b) + 0.14 * sin(u * 71 - t * 1.7)); ctx.drawImage(V[b], x, y - h, 15.2, h + 30); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; };
  K.aurora = aurora;
  const stars = (ctx, t, n, h, col) => { const r = U.rng(12); ctx.fillStyle = col || '#ffffff'; for (let i = 0; i < n; i++) { const x = r() * 1280, y = r() * h, s = 1 + r() * 1.8; ctx.globalAlpha = 0.35 + 0.6 * abs(sin(t * (0.4 + r()) + i)); ctx.fillRect(x, y, s, s); } ctx.globalAlpha = 1; };
  K.stars = stars;
  const peaks = (sd, fill, lit, line0, base, amp) => (x, w, h) => { const r = U.rng(sd); for (let i = 0; i < 9; i++) { const X = (i + r() * 0.5) * (w / 9), H = amp * (0.55 + r() * 0.6), W0 = 110 + r() * 90, sk = (r() - 0.5) * 60; K.wrap(x, w, X, 260, (c) => { shape(c, [-W0, h + 6, -W0 * 0.42, h - base - H * 0.52, sk - 12, h - base - H * 0.86, sk, h - base - H, W0 * 0.36, h - base - H * 0.6, W0 * 0.52, h - base - H * 0.44, W0, h + 6], fill, 3.4, line0); shape(c, [sk, h - base - H, W0 * 0.36, h - base - H * 0.6, W0 * 0.12, h - base - H * 0.5, W0 * 0.2, h - base - H * 0.2, sk * 0.2, h - base - H * 0.44], lit); c.fillStyle = lit; }); } };
  const iceTile = { w: 800, h: 260, draw(x) { const r = U.rng(44); for (let i = 0; i < 13; i++) { let X = r() * 780, Y = 6 + r() * 30; const p = [X, Y]; for (let j = 0; j < 4; j++) { X += (r() - 0.4) * 60; Y += 14 + r() * 30; p.push(X, Y); } line(x, p, 1.8, 'rgba(255,255,255,0.65)'); } for (let i = 0; i < 16; i++) { const X = r() * 780, w = 20 + r() * 50; line(x, [X, 9 + r() * 14, X + w, 8 + r() * 14], 3, 'rgba(255,255,255,0.8)'); } } };
  const icePlat = (ctx, p) => { const n = Math.floor(p.w / 26), q = [p.x, p.y, p.x + p.w, p.y, p.x + p.w - 6, p.y + 15]; for (let i = n; i >= 0; i--) q.push(p.x + 8 + (i / n) * (p.w - 16), p.y + 16 + (i % 2 ? 12 + abs(rnd(i, 3)) * 20 : 4)); shape(ctx, q, '#a9dcf5', 3.6); line(ctx, [p.x + 6, p.y + 3, p.x + p.w - 8, p.y + 3], 5, '#ffffff'); };
  K.icePlat = icePlat;
  K.define('glacier', {
    w: 6000, theme: ['#0f2350', INK], sky(ctx, t) { K.sky(ctx, [[0, '#0a1636'], [0.45, '#17366f'], [0.8, '#4a86b8'], [1, '#bfe3f2']], 580); stars(ctx, t, 60, 330); aurora(ctx, t, 1, 190); },
    layers: [{ p: 0.1, y: 470, w: 1700, h: 330, draw: peaks(4, '#3c6fa3', '#7fb3d9', '#1b3a6b', 20, 250) }, { p: 0.26, y: 520, w: 1900, h: 300, draw: peaks(9, '#7db9dc', '#d9f1fb', '#24507f', 6, 210) }, { p: 0.5, y: 552, w: 1700, h: 210, res: 1.2, under: '#cfeaf6', draw(x, w, h) { const g = K.ridge(x, w, h, 130, 26, 8, 4, '#cfeaf6', 3.8, '#24507f'); const r = U.rng(77); for (let i = 0; i < 15; i++) { const X = r() * w, s = 0.7 + r() * 0.5; K.wrap(x, w, X, 70, (c) => K.pine(c, 0, g(X) + 8, s, '#2f5f86', 3, '#f3fbff')); } } }],
    ground: { body: [[0, '#e9f8ff'], [0.12, '#a5d8f0'], [0.45, '#4f97c6'], [1, '#143a6b']], tile: iceTile, pit(ctx, p, t, st, B) { ctx.fillStyle = K.grad(ctx, 0, 360, [[0, '#2f6fa3'], [1, '#06122e']]); ctx.fillRect(p.x0, 0, p.x1 - p.x0, B); } }, plat: icePlat, weather: ['snow', 1, { wind: -90 }], mirror: { a: 0.2 },
  });
  /** somebody small, asleep standing up, a long way into the ice */
  K.neve = (x, s, a) => {
    x.save(); x.globalAlpha *= a; x.scale(s, s); const D = '#1f4f78', H = '#2f6fa3'; line(x, [-6, 12, -6, 27], 5, D); line(x, [6, 12, 6, 27], 5, D);
    shape(x, [-21, 15, -9, -24, -9, -62, 9, -62, 9, -24, 21, 15, 0, 19], '#5b9cc4', 2.6, D); line(x, [-9, -26, 9, -26], 4, D); for (let i = 0; i < 6; i++) disc(x, -20 + i * 8, 16 + 2 * sin((i / 5) * Math.PI), 4, '#a9d8ee');
    line(x, [-8, -57, -15, -40, 3, -35], 5, D); line(x, [8, -57, 15, -40, -3, -33], 5, D); disc(x, 4, -35, 5, '#2f7bff', 1.6, D); disc(x, 0, -77, 12.5, D);
    for (const g of [-1, 1]) { for (let i = 0; i < 7; i++) disc(x, g * (12 + 3 * sin(i * 0.5)), -72 + i * 7.4, 4 - i * 0.18, H, 1.4, D); } shape(x, [-13, -74, -12, -87, 0, -92, 12, -87, 13, -74, 7, -84, 0, -86, -7, -84], H, 1.6, D); for (const X of [-7, 0, 7]) disc(x, X, -62, 4.4, '#a9d8ee');
    for (const g of [-1, 1]) line(x, [g * 5.4 - 2.8, -76.4, g * 5.4 - 1, -75, g * 5.4 + 1, -75, g * 5.4 + 2.8, -76.4], 1.7, '#cfeaf6'); x.restore();
  };
  /** the block she's in. q: { open: 0..1 (it's coming apart), r: how much of the red R you can see, dark } */
  P.ice = (x, q, t, st) => {
    const g = q.open || 0, glow = 0.35 + 0.1 * sin(t * 1.2); K.glow(x, 0, -190, 330, '150,225,255', glow * (1 - g * 0.6)); if (g < 1) { x.save(); x.globalAlpha = 1 - g; shape(x, [-112, 4, -126, -150, -92, -330, -34, -396, 38, -384, 100, -318, 124, -140, 108, 4], 'rgba(150,214,244,0.86)', 5, '#1f4f78'); if (!q.empty) { x.save(); x.translate(0, -96); K.neve(x, 1.35, 0.72 + 0.1 * sin(t * 0.8)); x.restore(); } for (const p of [[-92, -330, -46, -210, -60, -60], [100, -318, 60, -230, 74, -90], [-34, -396, -10, -330], [38, -384, 24, -320, 60, -230]]) line(x, p, 2.6, 'rgba(255,255,255,0.75)'); shape(x, [-104, -140, -84, -300, -66, -320, -76, -130], 'rgba(255,255,255,0.4)'); x.restore(); }
    // the words cut into the foot of it. One letter's red, and it's smaller than the others, and it was put in after
    shape(x, [-196, 4, -186, -44, 186, -44, 196, 4], '#cfeaf6', 4, '#1f4f78'); x.font = '700 27px ' + S.FONTS.FELL; x.textAlign = 'left'; const A = 'NEVE', B = ' WAKES IN SPRING', wA = x.measureText(A).width, wR = 15, wB = x.measureText(B).width, X = -(wA + wR + wB) / 2; x.fillStyle = '#1f4f78'; x.fillText(A, X, -12); x.fillText(B, X + wA + wR, -12); const k = q.r === undefined ? 1 : q.r; if (k > 0) { x.globalAlpha = k; x.fillStyle = q.red ? RED : '#7a3350'; x.font = 'italic 700 23px ' + S.FONTS.FELL; x.fillText('R', X + wA - 1, -14); if (q.red) { line(x, [X + wA + 2, -4, X + wA + 7, -11, X + wA + 12, -4], 2.4, RED); } x.globalAlpha = 1; } void st;
  };
  const vault = (x, w, h) => { for (let i = 0; i < 5; i++) { const X = (i + 0.5) * (w / 5); x.fillStyle = '#4f97c6'; x.beginPath(); x.moveTo(X - w / 10, 0); x.lineTo(X - 60, h); x.lineTo(X + 60, h); x.lineTo(X + w / 10, 0); x.closePath(); x.fill(); shape(x, [X - 46, h + 6, -30 + X, h * 0.46, X - 74, 0, X + 74, 0, X + 30, h * 0.46, X + 46, h + 6], '#8fc9e6', 4, '#24507f'); line(x, [X - 12, h, X - 8, h * 0.44, X - 26, 0], 3, 'rgba(255,255,255,0.7)'); line(x, [X + 18, h, X + 14, h * 0.5, X + 40, 0], 2, 'rgba(36,80,127,0.5)'); } for (let i = 0; i < 26; i++) { const X = i * (w / 26) + 10, H = 40 + abs(rnd(i, 5)) * 120; shape(x, [X - 13, -4, X + 13, -4, X + 1, H], '#cfeaf6', 2.6, '#24507f'); } };
  K.define('sanctum', {
    w: 2400, theme: ['#17366f', INK], init(st, o) { st.warm = o.warm || 0; st.warmT = st.warm; }, ambient(dt, cam, st) { st.warm = U.damp(st.warm, st.warmT, 0.8, dt); },
    sky(ctx, t, st) { K.sky(ctx, [[0, '#0b1d45'], [0.5, '#1f4f86'], [1, '#6fb1d6']], 600); if (st.warm > 0.01) { ctx.globalAlpha = st.warm; K.sky(ctx, [[0, '#8fb6d9'], [0.45, '#f3c9b5'], [1, '#fff1d9']], 600); ctx.globalAlpha = 1; } },
    layers: [{ p: 0.22, y: 540, w: 1500, h: 520, a: 0.6, draw: vault }, { live(ctx, cam, t, st) { cam.screen(ctx); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = 160 + i * 250 - ((cam.x * 0.3) % 250), a = 0.05 + 0.035 * sin(t * 0.7 + i * 2); ctx.fillStyle = st.warm > 0.5 ? 'rgba(255,220,170,' + a * 1.6 + ')' : 'rgba(170,230,255,' + a + ')'; ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x + 90, -10); ctx.lineTo(x - 60, 620); ctx.lineTo(x - 260, 620); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; } }, { p: 0.55, y: 566, w: 1500, h: 580, res: 1.2, under: '#4f97c6', draw: vault }],
    ground: { body: [[0, '#e9f8ff'], [0.12, '#a5d8f0'], [0.45, '#4f97c6'], [1, '#143a6b']], tile: iceTile }, plat: icePlat, weather: ['snow', 0.3, { wind: 8 }], mirror: { a: 0.3 },
  });

  // =====================================================================
  // 5: THE VALLEY, the mountain, and the gap
  // =====================================================================
  const green = (ctx, t, st) => { const e = st.o.dusk; K.sky(ctx, e ? [[0, '#4a5a9a'], [0.4, '#e59a7a'], [0.75, '#ffd08a'], [1, '#fff0c4']] : [[0, '#79c4e8'], [0.5, '#c5e8f2'], [1, '#fdfbe6']], 560); disc(ctx, e ? 330 : 1010, e ? 330 : 130, 46, '#fffbe0', 0); K.glow(ctx, e ? 330 : 1010, e ? 330 : 130, 240, '255,248,200', 0.6); };
  /** Mount Kog: if you look at it for long enough there's a face */
  const kog = (x, w, h) => { shape(x, [60, h + 6, 190, h - 170, 268, h - 236, 330, h - 372, 420, h - 402, 486, h - 372, 540, h - 250, 640, h - 176, 790, h + 6], '#8f9a86', 4); shape(x, [330, h - 372, 420, h - 402, 486, h - 372, 520, h - 296, 476, h - 318, 448, h - 292, 410, h - 326, 372, h - 296, 348, h - 316, 306, h - 306], '#fbfdf6', 3.4); line(x, [372, h - 246, 404, h - 238], 5, 'rgba(28,27,31,0.5)'); line(x, [446, h - 240, 478, h - 248], 5, 'rgba(28,27,31,0.5)'); line(x, [424, h - 236, 432, h - 196, 418, h - 190], 3, 'rgba(28,27,31,0.35)'); line(x, [394, h - 158, 424, h - 152, 458, h - 160], 4, 'rgba(28,27,31,0.4)'); K.hatch(x, 540, h - 220, 120, 150, 9, 'rgba(28,27,31,0.25)', 2, 4); K.hatch(x, 240, h - 160, 90, 110, 7, 'rgba(28,27,31,0.2)', 2, 14); };
  const hills = (sd, base, amp, fill, n, sc, leaf, shade) => (x, w, h) => { const g = K.ridge(x, w, h, base, amp, sd, 4, fill, 3.6); const r = U.rng(sd + 1); for (let i = 0; i < n; i++) { const X = r() * w, s = sc * (0.8 + r() * 0.5); K.wrap(x, w, X, 90, (c) => K.tree(c, 0, g(X) + 6, s, i + sd, leaf, 3, shade)); } for (let i = 0; i < 26; i++) { const X = r() * w, Y = g(X) + 24 + r() * 60; line(x, [X, Y, X + 12 + r() * 20, Y - 3], 2, 'rgba(28,27,31,0.18)'); } };
  const grass = { w: 900, h: 260, draw(x) { const r = U.rng(61); for (let i = 0; i < 22; i++) { const X = r() * 880, Y = 30 + r() * 170, s = 5 + r() * 12; x.fillStyle = 'rgba(60,42,28,0.35)'; x.beginPath(); x.ellipse(X, Y, s, s * 0.7, r(), 0, TAU); x.fill(); } path(x, [0, 0, 900, 0, 900, 14], true); x.fillStyle = '#6fbf4b'; x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 45; i++) x.lineTo(i * 20, i % 2 ? 24 + r() * 8 : 12); x.lineTo(900, 0); x.closePath(); x.fill(); pen(x, 2.4, 'rgba(28,27,31,0.55)'); x.beginPath(); for (let i = 0; i <= 45; i++) (i ? x.lineTo(i * 20, i % 2 ? 26 : 12) : x.moveTo(0, 12)); x.stroke(); } };
  const turf = (ctx, p) => { const n = Math.floor(p.w / 24), q = [p.x, p.y, p.x + p.w, p.y]; for (let i = n; i >= 0; i--) q.push(p.x + (i / n) * p.w, p.y + 16 + (i === 0 || i === n ? 0 : 14 + 12 * abs(rnd(i, 5)))); shape(ctx, q, '#8a6238', 3.6); rect(ctx, p.x - 3, p.y - 2, p.w + 6, 13, '#6fbf4b', 3.2); };
  K.define('valley', {
    w: 5600, theme: ['#c5e8f2', INK], sky: green,
    layers: [{ p: 0.05, y: 300, w: 1700, h: 200, drift: 6, draw(x, w) { const r = U.rng(8); for (let i = 0; i < 7; i++) K.wrap(x, w, i * 243 + r() * 80, 160, (c) => K.cloud(c, 0, 70 + r() * 70, 1.1 + r() * 0.7, 3 + i, '#ffffff', 2.6, 'rgba(28,27,31,0.35)')); } }, { live(ctx, cam, t, st) { if (st.o.nokog) return; const p = 0.1; cam.layer(ctx, p); ctx.drawImage(K.pic(cur, 'kog', 860, 420, (x) => kog(x, 860, 420), 1.4), (st.o.kog === undefined ? 0.5 : st.o.kog) * st.A.width * p - 430, ly(500, p) - 420, 860, 420); } }, { p: 0.16, y: 500, w: 1500, h: 190, draw: hills(3, 110, 34, '#a9d58c', 12, 0.36, '#7fb765', 'rgba(47,107,42,0.35)') }, { p: 0.34, y: 530, w: 1800, h: 320, draw: hills(7, 220, 36, '#8cc868', 10, 0.72, '#5cae4a', 'rgba(47,107,42,0.5)') }, { p: 0.56, y: 556, w: 1900, h: 370, res: 1.2, under: '#7bbd55', draw: hills(13, 290, 22, '#7bbd55', 7, 1.15, '#4b9b3d', 'rgba(35,85,32,0.55)') }],
    ground: { body: [[0, '#a87a48'], [0.3, '#8a6238'], [1, '#4b3524']], tile: grass, over: tufts('#3f8a35') }, plat: turf, weather: ['petals', 0.5, { cols: ['#ffffff', '#fff3b8', '#d6f0b0'] }],
  });
})();
