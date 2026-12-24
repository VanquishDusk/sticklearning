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
  void FX; void Au; void disc; void poly;
})();
