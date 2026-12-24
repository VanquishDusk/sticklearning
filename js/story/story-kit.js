/* Stick Legends — STORY MODE, part 10: things the scripts bring on with them. A pair of gloves with nobody in them, a red line across the sky,
   people running, somebody who skips frames. Each one is a word a script can use (S.hands, S.skipTo, ...). */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, S = SL.Story, INK = SL.INK, RED = S.RED, Dd = SL.Doodle, rnd = Dd.rnd, R = S.Run.prototype, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const Au = () => SL.Audio, { line, disc, poly } = S;
  /** something with a clock and a picture. e: { update(dt), draw(ctx, m), layer } */
  const ent = (m, e) => { const o = Object.assign({ kind: 'fx', layer: 'front', raw: true, dead: false, t: 0, update(dt) { this.t += dt; if (this.T && this.t > this.T) this.dead = true; } }, e); m.ents.push(o); return o; };
  S.ent = ent;
  /** where the eye is, in the one place that has one */
  S.voices.eye = { size: 27, weight: 600, italic: true, fill: '#2a0d4f', col: '#ffd9f4', edge: '#ff86dc', shape: 'cloud', cps: 7, blip: ['sine', 96, 0.2, 0.1, 0.1, 0.7], name: '' };

  // ---------------- MANO's gloves, afterwards ----------------
  class Hands {
    constructor(run, x, y) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.run = run; this.x = x; this.y = y; this.rate = 3.4; this.p = 0; this.t = 0; this.a = 1; this.L = { x: 0, y: 0, r: 0 }; this.R = { x: 0, y: 0, r: 0 }; this.only = 0; this.vy = 0; }
    update(dt) {
      this.t += dt; const w = Math.floor(this.p); this.p += dt * this.rate; if (Math.floor(this.p) > w) { this.run.snd('clap', 0.8, 0.9 + 0.1 * (this.rate / 3)); this.hit = 0.1; } this.hit = Math.max(0, (this.hit || 0) - dt);
      if (this.fall) { this.vy += 900 * dt; this.y = Math.min(-9, this.y + this.vy * dt); this.lay = U.damp(this.lay || 0, 1, 6, dt); }
    }
    draw(ctx) {
      const A = SL.Bosses && SL.Bosses.art; if (!A) return; const u = this.p % 1, o = (6 + 27 * abs(sin(Math.PI * u))) * (1 - (this.lay || 0)) + 24 * (this.lay || 0), l = this.lay || 0, bob = l ? 0 : 3 * sin(this.t * 2.2);
      for (const sd of [-1, 1]) { if (this.only && this.only !== sd) continue; const h = this.held && this.held(sd), sc = 0.19; ctx.save(); A.drawGlove(ctx, { side: sd, x: h ? h.x : this.x + sd * o, y: h ? h.y : this.y + bob + (sd > 0 ? l * 2 : 0), rot: h ? h.r : U.lerp(sd * -1.05, sd * 1.5, l), pose: 'open', sc, pad: 14, lw: 8.6, alpha: this.a }, false); ctx.restore(); }
    }
  }
  R.hands = function (x, y) { const h = new Hands(this, x, y); this.match.ents.push(h); return h; };

  // ---------------- the red line across the sky over the court ----------------
  R.redSky = function (now) {
    const st = this.match.as, e = ent(this.match, { layer: 'back', t: now ? 9 : 0, draw(ctx, m) {
      const p = SL.Kurtora.riftAt(m.cam, st, -1, -1), q = SL.Kurtora.riftAt(m.cam, st, 1, 1), k = U.clamp(this.t / 0.16, 0, 1), x0 = p.x - 70, y0 = p.y + 22, x1 = q.x + 70, y1 = q.y - 26; m.cam.screen(ctx); Dd.rule(ctx, x0, y0, U.lerp(x0, x1, k), U.lerp(y0, y1, k), 19, RED);
      ctx.lineCap = 'round'; for (let i = 0; i < 13; i++) { const u = (i + 0.5) / 13, n = 0.5 + 0.5 * rnd(i, 4), l = Math.min(1, Math.max(0, this.t - 0.4 - n) * 0.5) * (26 + 120 * n) * (0.85 + 0.15 * sin(this.t + i)), X = U.lerp(x0, x1, u) + rnd(i, 6) * 26, Y = U.lerp(y0, y1, u); if (l < 2) continue; ctx.strokeStyle = RED; ctx.lineWidth = 5 + n * 4; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y + l); ctx.stroke(); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(X, Y + l, 5 + n * 3.4, 0, TAU); ctx.fill(); } m.cam.world(ctx);
    } }); if (!now) { this.snd('slash', 1.2, 0.5); this.snd('taiko', 1); if (!this.skipping) { this.match.flash('255,255,255', 0.75); this.match.cam.shake(16); } } st.eyeT = st.eye = 0; st.openT = 0.34; return e;
  };
  /** sewn to it: threads from up there to her wrists and her shoulders. c: 0..1 how much of them is red */
  R.sewn = function (id) { const a = this.a(id), run = this; const e = ent(this.match, { layer: 'back', k: 0, red: 0, draw(ctx) { const J = a.pup.J; [J.hF, J.hB, J.eF, J.eB, J.neck].forEach((p, i) => { const x0 = p.x + (i - 2) * 90, y0 = -920, k = this.k; for (const [w, c] of [[6, INK], [3.2, i % 2 && this.red ? RED : '#c79bff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + p.x) / 2 + 12 * sin(run.t * 1.4 + i), (y0 + p.y) / 2, U.lerp(x0, p.x, k), U.lerp(y0, p.y, k)); ctx.stroke(); } }); } }); return e; };
  /** stitches across her mouth */
  R.stitch = function (id) { const a = this.a(id); a.over = (ctx, pup, J) => { const s = J.s, u = J.up, f = J.fw, at = (x, y) => [J.head.x + f.x * x * s + u.x * y * s, J.head.y + f.y * x * s + u.y * y * s]; line(ctx, [...at(-3, -5.4), ...at(10, -4.4)], 2.8 * s, RED); for (let i = 0; i < 5; i++) line(ctx, [...at(-2 + i * 2.7, -8.4), ...at(-1 + i * 2.7, -1.6)], 1.9 * s, RED); }; };

  // ---------------- footprints. kind: 'boot' | 'claw' | 'shoe' ----------------
  R.prints = function (kind, x0, x1, y) { const L = [], d = x1 > x0 ? 1 : -1, step = kind === 'boot' ? 62 : kind === 'claw' ? 74 : 40; for (let x = x0, i = 0; (x1 - x) * d > 0; x += d * step, i++) L.push([x + rnd(i, 3) * 5, (y || 12) + (i % 2 ? 7 : 0), i]); return ent(this.match, { layer: 'back', k: 0, update(dt) { this.t += dt; this.k = Math.min(1, this.k + dt * (this.v || 0.9)); }, draw(ctx) { const n = Math.ceil(L.length * this.k); for (let i = 0; i < n; i++) { const [x, Y, j] = L[i]; ctx.save(); ctx.translate(x, Y); ctx.scale(d, 0.55); if (kind === 'claw') { for (let c = -1; c <= 1; c++) line(ctx, [0, 0, 15, c * 11], 4.6, 'rgba(28,8,40,0.75)'); line(ctx, [-22, -12, -28, -12, -28, 12, -22, 12], 3.4, RED); } else if (kind === 'boot') { ctx.fillStyle = 'rgba(28,8,40,0.72)'; ctx.beginPath(); ctx.ellipse(6, 0, 16, 8, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-16, 0, 7, 7, 0, 0, TAU); ctx.fill(); } else { ctx.fillStyle = this.col || 'rgba(76,60,110,0.8)'; ctx.beginPath(); ctx.ellipse(4, 0, 9, 5, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-9, 0, 3.4, 3.4, 0, 0, TAU); ctx.fill(); } ctx.restore(); void j; } } }); };

  // ---------------- somebody who isn't all there ----------------
  /** skips a few frames, and is at x. Their act has to exist already (or be hidden) */
  R.skipTo = function* (id, x, o) {
    o = o || {}; const a = this.a(id); if (this.skipping) { a.at(x, o.y, o.f); a.show(); a.alpha = 1; return; } const was = !a.gone, m = this.match, J0 = was ? SL.snapJ(a.pup.J) : null; this.snd('crackle', 0.5, 1.7); this.snd('zap', 0.3, 0.6); const w = a.def.style.width || 6, y1 = o.y || 0; a.at(x, y1, o.f); a.show(); a.pup.place(x, y1, a.f, true); a.pup.snap(a.cur()); a.pup.update(1 / 60); const J1 = SL.snapJ(a.pup.J);
    ent(m, { T: 0.42, draw(ctx) { const k = 1 - this.t / 0.42, q = Math.floor(this.t * 26); for (const [J, on] of [[J0, was], [J1, true]]) { if (!on) continue; for (const [dx, c] of [[-9, '#29d3d3'], [9, '#ff3b6b']]) { ctx.save(); ctx.translate(dx * k * (1 + rnd(q, 2)), rnd(q, 5) * 3); SL.drawSil(ctx, J, c, w, 0.65 * k, false); ctx.restore(); } } for (let i = 0; i < 6; i++) { const J = J1, X = J.hip.x + rnd(i, q) * 46, Y = J.hip.y + rnd(i, q + 9) * 66 - 8; ctx.fillStyle = i % 2 ? 'rgba(41,211,211,' + 0.7 * k + ')' : 'rgba(12,12,16,' + 0.8 * k + ')'; ctx.fillRect(X, Y, 10 + abs(rnd(i, 3)) * 34, 4 + abs(rnd(i, 7)) * 5); } } });
    for (let i = 0; i < 5; i++) { a.alpha = i % 2 ? 1 : 0.15; yield* this.wait(0.045); } a.alpha = 1;
  };
  /** and is gone */
  R.skipOut = function* (id) { const a = this.a(id); if (this.skipping) { a.hide(); return; } const m = this.match, J0 = SL.snapJ(a.pup.J), w = a.def.style.width || 6; this.snd('crackle', 0.5, 1.4); for (let i = 0; i < 5; i++) { a.alpha = i % 2 ? 0.15 : 0.9; yield* this.wait(0.05); } a.hide(); a.alpha = 1; ent(m, { T: 0.4, draw(ctx) { const k = 1 - this.t / 0.4; for (const [dx, c] of [[-1, '#29d3d3'], [1, '#ff3b6b']]) { ctx.save(); ctx.translate(dx * 26 * (1 - k), 0); SL.drawSil(ctx, J0, c, w, 0.6 * k, false); ctx.restore(); } } }); };

  // ---------------- people, going the other way ----------------
  const COLS = ['#4b4658', '#6a5a74', '#8a4a3a', '#3a5a6a', '#5a6a3a', '#7a6a4a'];
  /** n of them, from x0 to x1. o: { sp, gap: how far apart they set off, col } */
  R.runners = function (n, x0, x1, o) {
    o = o || {}; const d = x1 > x0 ? 1 : -1, L = []; for (let i = 0; i < n; i++) L.push({ x: x0 - d * i * (o.gap || 60) * (0.7 + 0.6 * Math.random()), v: (o.sp || 330) * (0.85 + 0.3 * Math.random()), h: 74 + Math.random() * 18, p: Math.random() * 6, c: o.col || COLS[i % COLS.length], z: Math.random() < 0.4 ? 1 : 0 });
    return ent(this.match, { layer: o.layer || 'back', L, update(dt) { this.t += dt; let n1 = 0; for (const q of L) { if ((x1 - q.x) * d < 0) continue; q.x += d * q.v * dt; q.p += dt * q.v * 0.05; n1++; } if (!n1) this.dead = true; }, draw(ctx) { for (const q of L) { if ((x1 - q.x) * d < 0) continue; run1(ctx, q.x, -q.z * 3, q.h, d, q.p, q.c); } } });
  };
  const run1 = (ctx, x, y, h, d, p, c) => { const s = h / 84, a = sin(p), b = cos(p); ctx.save(); ctx.translate(x, y - abs(b) * 6); ctx.scale(d * s, s); ctx.strokeStyle = c; ctx.lineWidth = 5.6; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(9, -62); const leg = (k, o) => { ctx.moveTo(0, -38); ctx.lineTo(13 * k + 5, -20); ctx.lineTo(13 * k + 5 - (k > 0 ? 3 : 15), -2 - o); }; leg(a, a > 0 ? 0 : 9); leg(-a, -a > 0 ? 0 : 9); ctx.moveTo(8, -58); ctx.lineTo(8 - 11 * a + 6, -44); ctx.lineTo(18 - 11 * a, -50); ctx.moveTo(8, -58); ctx.lineTo(8 + 11 * a + 4, -44); ctx.lineTo(18 + 11 * a, -52); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(14, -72, 9.4, 0, TAU); ctx.fill(); ctx.restore(); };
  S.run1 = run1;

  // ---------------- a word or two of help while somebody's fighting: shows for a bit, then goes ----------------
  /** help that depends on how they're playing: S.tip('J', 'hit them') */
  R.tip = function (keys, text) { if (SL.Input.touchMode && !text) return; this.aim((SL.Input.touchMode ? '' : keys + '   ') + text); };

  // ---------------- the narrator, over black ----------------
  /** words in the middle of an empty page. o: { white: on paper, by } */
  R.page = function* (text, o) { o = o || {}; const by = o.by || S.keeper(this.ch); if (this.skipping) return; const col = o.white ? '#f8f3e6' : '#0c0b10', b = { t: 0, L: null, n: 0 }, v = S.voices[by]; yield* this.big({ dur: o.dur || 9, min: 0.8, step: (dt) => { b.n += dt * 34; }, draw: (ctx, t) => { ctx.fillStyle = col; ctx.fillRect(-400, -400, 2080, 1520); if (!b.L) b.L = S.Text.layout(ctx, text, v, 860, { size: o.size || 34 }); ctx.globalAlpha = Math.min(1, t * 3); S.Text.draw(ctx, b.L, 640 - b.L.w / 2, 360 - b.L.h / 2, b.n, t, v, { still: true, col: o.col || (o.white ? null : '#e8e2f2') }); ctx.globalAlpha = 1; } }); };

  // =====================================================================
  // THINGS THAT ARE IN ONE CHAPTER
  // =====================================================================
  const P = S.art.props, K = S.art, shape = K.shape, rect = K.rect;
  /** a little table with a game on it. q.k: how many pieces are still standing */
  P.chess = (x, q) => { line(x, [-26, 0, 0, -44, 26, 0], 6); line(x, [0, -44, 0, -8], 6); shape(x, [-44, -52, 44, -52, 38, -42, -38, -42], '#8f6a45', 3.6); for (let i = 0; i < 8; i++) rect(x, -36 + i * 9, -57, 9, 5, i % 2 ? '#2a2a30' : '#f6f0e2', 1.4); const L = [[-28, 0], [-15, 1], [-2, 0], [12, 1], [26, 0]], n = q.k === undefined ? 5 : q.k; L.forEach(([X, w], i) => { const c = w ? '#2a2a30' : '#f6f0e2'; if (i >= n) { x.save(); x.translate(X, -60); x.rotate(1.5); shape(x, [-5, 3, -3, -12, 3, -12, 5, 3], c, 2); disc(x, 0, -15, 3.6, c, 2); x.restore(); return; } shape(x, [X - 5, -57, X - 3, -72, X + 3, -72, X + 5, -57], c, 2); disc(x, X, -75, 3.8 + (i === 2 ? 1.4 : 0), c, 2); if (i === 2) line(x, [X, -80, X, -87], 2.4); }); };

  /** somebody was cut out of the page here, and that's all there is: the hole. Stood however they were */
  R.hole = function (id, x, f, pose, y) { const d = S.def(id), p = new SL.Puppet(d, d.tall || 1); p.snap(typeof pose === 'string' ? S.G[pose] : pose || S.G.stand); p.resetRoot = true; p.place(x, y || 0, f || 1, true); p.update(1 / 60); const h = new S.fx.Hole(d, SL.snapJ(p.J), {}); h.x = x; this.match.ents.push(h); return h; };
  /** his brackets come up either side of somebody, and shut (it's only a picture: boss-sic.js has the ones that hurt) */
  S.bracketFx = (m, a, T) => ent(m, { T: T + 0.9, draw(ctx) { const u = this.t / T, g = u < 1 ? U.lerp(210, 30, U.ease.in2(Math.min(1, u))) : 30, al = Math.min(1, this.t * 9) * U.clamp((T + 0.9 - this.t) * 5, 0, 1); ctx.save(); ctx.globalAlpha = al; for (const sd of [-1, 1]) { ctx.save(); ctx.translate(a.x + sd * g, 0); ctx.scale(-sd, 1); for (const [W, c] of [[27, INK], [18, RED]]) { S.pen(ctx, W, c); ctx.lineJoin = 'miter'; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(38 + (W - 18) / 2, 6); ctx.lineTo(0, 6); ctx.lineTo(0, -178); ctx.lineTo(38 + (W - 18) / 2, -178); ctx.stroke(); } ctx.restore(); } ctx.restore(); } });

  // ---------------- the last train out ----------------
  /** x is where its last door is. .v: how fast it's going */
  class Train {
    constructor(run, x) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.run = run; this.x = x; this.v = 0; this.t = 0; this.w = 0; this.puffs = []; this.full = 1; }
    update(dt) { this.t += dt; this.x += this.v * dt; this.w += this.v * dt * 0.045; if (Math.random() < dt * (3 + Math.abs(this.v) * 0.03)) this.puffs.push({ x: this.x + 1012, y: -262, t: 0, r: U.rand(12, 20), vx: -this.v * 0.2 - 20 }); for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y -= 60 * dt; p.r += 22 * dt; } this.puffs = this.puffs.filter((p) => p.t < 1.8); }
    draw(ctx) {
      const X = this.x, j = this.v ? sin(this.t * 34) * 1.2 : 0, y = -14 + j; for (const p of this.puffs) { ctx.globalAlpha = 0.75 * (1 - p.t / 1.8); disc(ctx, p.x, p.y, p.r, '#e9e6f0', 2.4, 'rgba(28,27,31,0.35)'); } ctx.globalAlpha = 1; const wheel = (wx, r) => { disc(ctx, wx, -r + 2, r, '#3a3a4a', 4); for (let i = 0; i < 3; i++) { const a = this.w + (i * Math.PI) / 3; line(ctx, [wx - cos(a) * r * 0.8, -r + 2 - sin(a) * r * 0.8, wx + cos(a) * r * 0.8, -r + 2 + sin(a) * r * 0.8], 2.4, '#c9c9d6'); } disc(ctx, wx, -r + 2, 4, '#c99a3a', 2); };
      for (let c = 0; c < 2; c++) {
        const x0 = X - 60 + c * 392; line(ctx, [x0 + 366, y - 22, x0 + 396, y - 22], 8); rect(ctx, x0, y - 176, 366, 162, c ? '#4f6f8f' : '#8a4a3a', 4); rect(ctx, x0, y - 72, 366, 12, '#f3e3bd', 2.6); shape(ctx, [x0 - 12, y - 176, x0 + 14, y - 200, x0 + 352, y - 200, x0 + 378, y - 176], '#4b4658', 4);
        for (let i = 0; i < 6; i++) { const w = x0 + 78 + i * 47; if (w > x0 + 340) break; rect(ctx, w, y - 158, 36, 62, '#ffe7a0', 3.2); if (this.full && (i * 7 + c * 3) % 5) { ctx.save(); ctx.beginPath(); ctx.rect(w + 1, y - 157, 34, 60); ctx.clip(); const bob = 2 * sin(this.t * 3 + i * 2); disc(ctx, w + 18, y - 122 + bob, 9.5, COLS[(i + c * 2) % COLS.length]); line(ctx, [w + 18, y - 112 + bob, w + 18, y - 84], 6, COLS[(i + c * 2) % COLS.length]); if (i % 2) line(ctx, [w + 18, y - 104 + bob, w + 30, y - 126 + bob], 5, COLS[(i + c * 2) % COLS.length]); ctx.restore(); } }
        rect(ctx, x0 + 16, y - 160, 44, 146, c || this.shut ? '#6b3a2e' : '#2a2430', 3.4); if (!c && !this.shut) line(ctx, [x0 + 12, y - 12, x0 + 66, y - 12], 9, '#4b4658'); for (const w of [54, 108, 262, 316]) wheel(x0 + w, 23);
      }
      const L = X + 724; line(ctx, [L - 6, y - 22, L + 14, y - 22], 8); rect(ctx, L + 8, y - 200, 108, 186, '#3a4a42', 4); rect(ctx, L + 30, y - 176, 58, 54, '#ffe7a0', 3.4); shape(ctx, [L - 6, y - 200, L + 8, y - 220, L + 118, y - 220, L + 132, y - 200], '#4b4658', 4); shape(ctx, [L + 116, y - 146, L + 300, y - 146, L + 326, y - 126, L + 326, y - 62, L + 300, y - 44, L + 116, y - 44], '#4f6b5c', 4); for (const b of [150, 214, 274]) line(ctx, [L + b, y - 144, L + b, y - 46], 4, '#c99a3a'); shape(ctx, [L + 268, y - 146, L + 262, y - 196, L + 250, y - 222, L + 320, y - 222, L + 308, y - 196, L + 302, y - 146], '#3a3a4a', 4); disc(ctx, L + 192, y - 152, 17, '#c99a3a', 3.6); disc(ctx, L + 334, y - 100, 15, '#fff6d6', 3.6); K.glow(ctx, L + 340, y - 100, 150, '255,236,170', 0.5); rect(ctx, L + 10, y - 44, 316, 22, '#3a3a4a', 3.6); shape(ctx, [L + 324, y - 40, L + 372, 0, L + 324, 0], '#4b4658', 3.6); for (const w of [70, 160, 250]) wheel(L + w, w === 250 ? 24 : 34); line(ctx, [L + 70 + cos(this.w) * 18, y - 20 + sin(this.w) * 18, L + 160 + cos(this.w) * 18, y - 20 + sin(this.w) * 18], 7, '#c9c9d6');
    }
  }
  R.train = function (x) { const e = new Train(this, x); this.match.ents.push(e); return e; };

  // ---------------- a letter ----------------
  /** what it says on the front, and what it says when you turn it over */
  R.letter = function* (text, o) {
    o = o || {}; if (this.skipping) return; const v = S.voices[o.by || 'tempo'], b = { n: 0, L: null }; this.snd('flap', 0.8); yield* this.big({ dur: 9, min: 1.1, step: (dt) => { b.n += dt * 14; }, draw(ctx, t) {
      ctx.fillStyle = 'rgba(20,18,28,0.96)'; ctx.fillRect(-400, -400, 2080, 1520); const f = o.turn ? U.clamp(t / 0.5, 0, 1) : 1, sx = o.turn ? cos(Math.PI * (1 - f)) : 1, k = U.ease.out(Math.min(1, t * 4)); ctx.save(); ctx.translate(640, 372 + (o.turn ? 0 : (1 - k) * 260)); ctx.rotate(-0.035 + (o.turn ? 0.06 : 0)); ctx.scale(Math.max(0.02, abs(sx)), 1); poly(ctx, [-330, -210, 326, -216, 332, 206, -324, 214], '#fbf8ee', 6); line(ctx, [-330, 0, 330, -6], 2, 'rgba(28,27,31,0.13)'); line(ctx, [0, -212, 3, 210], 2, 'rgba(28,27,31,0.13)'); if (sx > 0) { if (!b.L) b.L = S.Text.layout(ctx, text, v, 560, { size: o.size || 92 }); if (t > (o.turn ? 0.55 : 0.4)) S.Text.draw(ctx, b.L, -b.L.w / 2, -b.L.h / 2 - 10, b.n - (o.turn ? 8 : 5), t, v, { still: true, col: '#23232a' }); if (!o.turn) { disc(ctx, 262, 150, 31, '#8b6a22', 4); ctx.fillStyle = '#fbf8ee'; ctx.font = '40px ' + S.FONTS.F2; ctx.textAlign = 'center'; line(ctx, [250, 166, 274, 166], 5, '#fbf8ee'); line(ctx, [254, 162, 256, 146, 250, 142, 262, 132, 272, 146, 270, 162], 5, '#fbf8ee'); } } ctx.restore();
      for (let i = 0; i < 46; i++) { const u = (t * 1.7 + i * 0.137) % 1, X = ((i * 173) % 1400) - 60 - u * 60, Y = u * 860 - 70; ctx.strokeStyle = 'rgba(200,205,240,0.2)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - 7, Y + 44); ctx.stroke(); }
    } });
  };

  // ---------------- a clock in the sky ----------------
  /** a number, very big, behind everybody. .n */
  R.count = function (n, o) { o = o || {}; return ent(this.match, { layer: 'back', n, a: 0, at: 9, set(k) { if (k === this.n) return; this.n = k; this.at = 0; }, update(dt) { this.t += dt; this.at += dt; this.a = U.damp(this.a, this.off ? 0 : 1, 6, dt); if (this.off && this.a < 0.02) this.dead = true; }, draw(ctx, m) {
    const p = Math.exp(-this.at * 7), s = 400 * (1 + 0.16 * p); m.cam.screen(ctx); ctx.save(); ctx.translate(640, 300); ctx.globalAlpha = this.a * 0.22; disc(ctx, 0, 0, 232 + 20 * p, null, 13, '#fffbe0'); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(ctx, [cos(a) * 204, sin(a) * 204, cos(a) * 224, sin(a) * 224], 7, '#fffbe0'); } ctx.globalAlpha = this.a * (0.3 + 0.5 * p); ctx.font = 'italic ' + s + 'px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = o.col || '#fffbe0'; ctx.fillText(String(this.n), -12, s * 0.36); ctx.restore(); m.cam.world(ctx); } }); };

  // ---------------- something that mustn't be broken ----------------
  /** o: { x, r, hp, name, col, draw } — give it to a wave as { seek }. Loses you the fight if they get through it */
  R.mind = function (o) {
    const run = this, m = this.match, G = { x: o.x, r: o.r || 96, hp: o.hp || 12, max: o.hp || 12, t: 0, hurt: 0, hit(f) { if (this.dead || m.phase !== 'fight') return; this.hp -= f && f.elite ? 2 : 1; this.hurt = 0.4; run.shake(5); if (o.fx) o.fx(this); else { run.snd('ice', 0.8, 0.8 + 0.4 * (this.hp / this.max)); FX.iceBurst(this.x + U.rand(-60, 60), -U.rand(60, 220), 7, 260, 0.6); } if (o.onHit) o.onHit(this); if (this.hp <= 0) { this.dead = true; run.lost(o.lost || { name: o.name, colors: { main: o.col || '#8fd0ee' } }); } } };
    const was = this.screenFx; this.screenFx = (ctx, t) => { if (was) was(ctx, t); if (G.off || m.phase === 'scene') return; const k = G.hp / G.max, w = 330, x = 640 - w / 2, y = 158; ctx.save(); if (G.hurt > 0) { G.hurt -= 1 / 60; ctx.translate(rnd(Math.floor(t * 40), 1) * 6, 0); } SL.UI.slant(ctx, x - 6, y - 5, w + 12, 24, 8, INK, null); SL.UI.slant(ctx, x, y, w, 14, 6, 'rgba(255,255,255,0.16)', null); if (k > 0) SL.UI.slant(ctx, x, y, w * k, 14, 6, k < 0.34 ? RED : o.col || '#8fd0ee', null); ctx.font = '700 17px ' + SL.UI.FONT2; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText(o.name, 640, y + 38); ctx.fillStyle = '#fff'; ctx.fillText(o.name, 640, y + 38); ctx.restore(); }; G.end = () => { G.off = true; this.screenFx = was || null; }; return G;
  };

  // ---------------- a wall of rock with a way through it, and somebody sat in the way ----------------
  const WALL = [-760, 40, -720, -180, -640, -330, -520, -470, -420, -600, -300, -560, -220, -640, -140, -590, -104, -420, -76, -240, -58, 40], WALR = [58, 40, 80, -230, 118, -410, 150, -610, 260, -660, 380, -590, 520, -640, 660, -520, 800, -430, 960, -250, 1040, 40];
  /** q.k: how much of the gap's been filled in (0..1) */
  P.gap = (x, q, t) => {
    const k = q.k || 0; x.fillStyle = K.grad(x, -620, 0, [[0, '#ffe9b0'], [1, '#fffbea']]); x.beginPath(); x.moveTo(-150, 6); x.lineTo(-150, -600); x.lineTo(150, -600); x.lineTo(150, 6); x.fill(); shape(x, [-150, 4, -60, -34, 40, -20, 150, 4], '#a9d58c'); K.glow(x, 0, -160, 260, '255,240,190', 0.5 * (1 - k));
    if (k > 0) { x.save(); x.beginPath(); x.moveTo(-58, 40); x.lineTo(-76, -240); x.lineTo(-104, -420); x.lineTo(-140, -590); x.lineTo(150, -610); x.lineTo(118, -410); x.lineTo(80, -230); x.lineTo(58, 40); x.closePath(); x.clip(); const y = (1 - U.ease.out(k)) * 660; x.translate(0, y); kogFace(x, t); x.restore(); }
    for (const [L, d] of [[WALL, 1], [WALR, -1]]) { shape(x, L, '#8f9a86', 5); void d; } for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, X = s * (150 + (i * 53) % 640), Y = -60 - ((i * 97) % 380); if (abs(X) > 560 && Y < -260) continue; line(x, [X, Y, X + 30 * s, Y - 16, X + 44 * s, Y + 22], 2.4, 'rgba(28,27,31,0.24)'); } shape(x, [-420, -600, -300, -560, -220, -640, -140, -590, -128, -540, -190, -578, -250, -520, -320, -532, -390, -500, -452, -550], '#fbfdf6', 3.4); shape(x, [150, -610, 260, -660, 380, -590, 520, -640, 566, -600, 480, -560, 390, -530, 300, -560, 226, -540, 142, -560], '#fbfdf6', 3.4);
  };
  /** what he looks like, once he's sat still for long enough */
  const kogFace = (x) => { shape(x, [-190, 60, -170, -200, -150, -430, -60, -620, 60, -640, 160, -430, 180, -200, 200, 60], '#7f8b74', 5); shape(x, [-120, -500, -40, -560, 60, -556, 120, -480, 92, -452, 40, -486, -10, -452, -64, -486], '#6fbf4b', 3.4); line(x, [-58, -330, -40, -318, -20, -326], 7); line(x, [20, -326, 40, -318, 58, -330], 7); line(x, [0, -312, 9, -262, -7, -254], 4.4, 'rgba(28,27,31,0.6)'); line(x, [-30, -212, 0, -206, 30, -212], 5.4, 'rgba(28,27,31,0.8)'); for (let i = 0; i < 9; i++) line(x, [-120 + i * 28, -150 + (i % 3) * 34, -104 + i * 28, -118 + (i % 3) * 34], 2.6, 'rgba(28,27,31,0.3)'); };
  /** the same, stood by itself: the far side of him. q.g: how tall the flower on top has got */
  P.grudu = (x, q, t) => { x.save(); x.scale(1.3, 1.3); shape(x, [-420, 6, -340, -130, -250, -190, -190, -300, 190, -290, 260, -170, 350, -120, 430, 6], '#8f9a86', 4.6); kogFace(x); const g = q.g || 0; if (g > 0) { const w = sin(t * 1.6) * 6; line(x, [0, -636, 2 + w * 0.5, -636 - 22 * g, w, -636 - 42 * g], 6, '#2f6b2a'); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; disc(x, w + cos(a) * 11 * g, -640 - 50 * g + sin(a) * 11 * g, 8 * g, '#ffffff', 2.6); } disc(x, w, -640 - 50 * g, 6.4 * g, '#ffd04a', 2.6); } x.restore(); };
  void Au;
})();
