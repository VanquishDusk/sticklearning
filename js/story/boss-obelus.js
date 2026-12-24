/* Stick Legends — STORY MODE: OBELUS. The one with the red pen, and this time he means it.

   He's never been able to put anything on a page: he can only take things off one. So he finds a sentence there was nothing wrong with, up
   along the top, and crosses words out of it one after another until what's left is something he wants. And then it's so:
     The sky was full of lanterns that year, and not one of them fell.   ->   The sky fell.
   Hit him hard enough while he's at it and a row of dots comes up under the line. Then it stands as it was written, and THAT's so instead.

   Obelus   o: { lines: which sentences, in what order; forms: [[share of his health, id], ...]: he crosses you out, and you get up as somebody
            else; onForm(id, i); say: { 2: line, 3: line }: what he says when he changes his mind }
   Dagger   what he is underneath: the mark itself, four times as tall as you. o: { share, until, seg }: from this much of his health to that
            much, and how angry. When it's got there B.over is true; B.next(until) and he's off again */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, S = SL.Story, K = S.art, INK = SL.INK, P = SL.P, RED = S.RED, Dd = SL.Doodle, rnd = Dd.rnd, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, { poly, line, disc } = S, Q = S.penPoses, E = S.Editor.prototype, GREEN = '#2c9b52', BLACK = '#0c0b10';
  const Au = () => SL.Audio, zone = (B) => B.m.lim || { x0: 0, x1: B.m.arena.width };

  // =====================================================================
  // A SENTENCE, along the top of the page. What's between ~~ and ~~ is what he means to take out
  // =====================================================================
  const font = (n) => Math.round(n * 10) / 10 + 'px ' + S.FONTS.FELL;
  /** o: { T: how long he takes over it, need: how much it takes to stop him, wait, hold, y, size, onTrue(), onStet() } */
  class Sentence {
    constructor(m, text, o) {
      Object.assign(this, { kind: 'fx', layer: 'front', raw: true, dead: false, m, t: 0, k: 0, got: 0, gk: 0, state: 'cut', st: 0, T: 4.2, need: 1e9, x: 724, y: 186, size: 35, wait: 0.55, hold: 1.7, nx: 0 }, o);
      this.L = S.Text.parse(text).map((q) => ({ c: q.c, cut: !!q.cut })); this.n = this.L.filter((q) => q.cut).length || 1;
    }
    hit(n) { if (this.state === 'cut') this.got += n; }
    to(s) { this.state = s; this.st = 0; }
    update(dt) {
      this.t += dt; this.st += dt; this.gk = U.damp(this.gk, U.clamp(this.got / this.need, 0, 1), 12, dt);
      if (this.state === 'cut') {
        if (this.got >= this.need) { this.gk = 1; this.to('stet'); if (this.onStet) this.onStet(); return; } if (this.stop || this.t < this.wait) return;
        this.k = Math.min(1, this.k + dt / this.T); if (this.t > this.nx) { this.nx = this.t + 0.13; Au().play('slice', 0.13, U.rand(1.7, 2.1)); } if (this.k >= 1) { this.to('true'); if (this.onTrue) this.onTrue(); }
      } else if (this.state === 'off') { if (this.st > 0.25) this.dead = true; } else if (this.st > this.hold + 0.4) this.dead = true;
    }
    /** where every letter goes; and where the ones that are left go afterwards */
    lay(ctx) {
      this.laid = true; const put = (L, size, cx, y, W) => {
        ctx.font = font(size); const rows = [[]]; let w = 0, i = 0; while (i < L.length) { let j = i, ww = 0; while (j < L.length && L[j].c !== ' ') { L[j].w = ctx.measureText(L[j].c).width; ww += L[j].w; j++; } if (w + ww > W && rows[rows.length - 1].length) { rows.push([]); w = 0; } const R = rows[rows.length - 1]; for (; i < j; i++) { R.push(L[i]); w += L[i].w; } if (i < L.length) { L[i].w = size * 0.26; R.push(L[i]); w += L[i].w; i++; } }
        let a = 1e9, b = 0; rows.forEach((R, r) => { while (R.length && R[R.length - 1].c === ' ') R.pop(); const rw = R.reduce((s, q) => s + q.w, 0); let x = cx - rw / 2; a = Math.min(a, x); b = Math.max(b, x + rw); for (const q of R) { q.x = x; q.y = y + r * size * 1.1; q.r = r; x += q.w; } }); return { n: rows.length, a, b };
      };
      this.R = put(this.L, this.size, this.x, this.y, 980); const kept = []; for (const q of this.L) { if (q.cut) continue; const z = kept[kept.length - 1]; if (q.c === ' ' && (!z || z.c === ' ')) continue; if ('.,?!'.indexOf(q.c) >= 0 && z && z.c === ' ') kept.pop(); kept.push({ c: q.c, q }); }
      this.R2 = put(kept, this.size * 1.75, 640, this.y + 20, 1180); for (const k of kept) { k.q.X = k.x; k.q.Y = k.y; }
    }
    draw(ctx) {
      if (!this.laid) this.lay(ctx); const st = this.st, s = this.size, T = this.state === 'true', G = this.state === 'stet'; ctx.save(); this.m.cam.screen(ctx); ctx.globalAlpha = this.state === 'off' ? U.clamp(1 - st / 0.25, 0, 1) : this.state === 'cut' ? U.clamp(this.t / 0.18, 0, 1) : U.clamp((this.hold + 0.4 - st) / 0.4, 0, 1); ctx.translate(0, -70 * (1 - U.ease.outBack(U.clamp(this.t / 0.3, 0, 1))));
      // the strip of page it's written on. When it comes true the strip goes red
      const z = T ? U.ease.out(U.clamp(st / 0.22, 0, 1)) : 0, A = this.R, B = this.R2, lh = s * 1.1, x0 = U.lerp(A.a, B.a, z) - 34, x1 = U.lerp(A.b, B.b, z) + 34, y0 = this.y - s * 1.02 - z * s * 0.55, y1 = this.y + U.lerp((A.n - 1) * lh + s * 0.58, (B.n - 1) * s * 1.92 + s * 0.98, z), N = 26, V = []; for (let i = 0; i <= N; i++) V.push(U.lerp(x0, x1, i / N), y0 + rnd(i, 3) * 3); for (let i = N; i >= 0; i--) V.push(U.lerp(x0, x1, i / N), y1 + (i % 2 ? 5 : -1) + rnd(i, 6) * 3);
      ctx.save(); ctx.translate(5, 7); poly(ctx, V, 'rgba(28,27,31,0.22)'); ctx.restore(); poly(ctx, V, G ? '#fffbe6' : z > 0 ? U.mix('#fffef9', RED, z) : '#fffef9', 3, INK); if (!T) for (let r = 0; r < A.n; r++) line(ctx, [x0 + 8, this.y + r * lh + 9, x1 - 8, this.y + r * lh + 9], 1.4, 'rgba(90,140,205,0.4)');
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = font(s); const far = this.k * this.n, runs = []; let c = 0, run = null;
      for (const q of this.L) {
        const on = q.cut && c++ < far; if (q.c === ' ' || q.x === undefined) continue; if (on) { if (!run || run.r !== q.r) runs.push((run = { r: q.r, x0: q.x, x1: q.x + q.w, y: q.y })); else run.x1 = q.x + q.w; } else if (!q.cut) run = null;
        if (T && q.cut) { const u = st, a = U.clamp(1 - u / 0.9, 0, 1); if (a <= 0) continue; ctx.save(); ctx.globalAlpha *= a; ctx.translate(q.x + rnd(q.x, 2) * 90 * u, q.y + (rnd(q.x, 4) - 0.6) * 120 * u + 760 * u * u); ctx.rotate(rnd(q.x, 7) * 5 * u); ctx.fillStyle = INK; ctx.fillText(q.c, 0, 0); ctx.restore(); continue; }
        if (T) { const k = U.ease.outBack(U.clamp(st / 0.3, 0, 1)), m = 1 + 0.75 * k, j = st < 0.5 ? rnd(q.x + Math.floor(st * 30), 5) * 5 * (0.5 - st) : 0; ctx.save(); ctx.translate(U.lerp(q.x, q.X, k) + j, U.lerp(q.y, q.Y, k) + j); ctx.scale(m, m); ctx.fillStyle = U.mix(INK, '#ffffff', U.clamp(st / 0.2, 0, 1)); ctx.fillText(q.c, 0, 0); ctx.restore(); continue; }
        ctx.fillStyle = on && !G ? 'rgba(28,27,31,0.5)' : INK; ctx.fillText(q.c, q.x, q.y - (G ? Math.max(0, sin(st * 9 - q.x * 0.008)) * 7 * U.clamp(1 - st, 0, 1) : 0));
      }
      if (!T) {
        const w = G ? U.clamp(1 - st / 0.25, 0, 1) : 1; if (w > 0) { runs.forEach((r, i) => { const y = r.y - s * 0.27; S.pen(ctx, 5.4 * w, RED); ctx.beginPath(); ctx.moveTo(r.x0 - 5, y + rnd(r.x0, 3) * 2.4); ctx.quadraticCurveTo((r.x0 + r.x1) / 2, y + rnd(r.x0, 4) * 4, r.x1 + 4, y + rnd(r.x0, 6) * 2.6); ctx.stroke(); if (i === runs.length - 1 && !G && this.k < 1) { ctx.save(); ctx.translate(r.x1 + 5, y); ctx.rotate(-0.9 + 0.12 * sin(this.t * 40)); poly(ctx, [0, 0, 12, -6, 26, -7, 26, 7, 12, 6], RED, 2.4); poly(ctx, [26, -7, 34, -7, 34, 7, 26, 7], '#d8b04a', 2.4); line(ctx, [36, 0, 74, 0], 13, INK); ctx.restore(); } }); }
        // dots under it: somebody would rather it stayed
        if (this.gk > 0.01) { const all = []; for (let r = 0; r < A.n; r++) { const R = this.L.filter((q) => q.r === r && q.c !== ' '); if (!R.length) continue; const a = R[0].x, b = R[R.length - 1].x + R[R.length - 1].w; for (let X = a + 3; X < b; X += 13) all.push([X, this.y + r * lh + 13]); } const n = Math.ceil(all.length * this.gk); ctx.fillStyle = GREEN; for (let i = 0; i < n; i++) { const p = G ? 1 + 0.6 * Math.max(0, sin(st * 9 - all[i][0] * 0.008)) * U.clamp(1 - st, 0, 1) : i > n - 3 ? 1.35 : 1; ctx.beginPath(); ctx.arc(all[i][0], all[i][1], 3.5 * p, 0, TAU); ctx.fill(); } }
      }
      ctx.restore();
    }
  }
  S.Sentence = Sentence;
  S.sentence = (m, text, o) => m.addEnt(new Sentence(m, text, o));

  // =====================================================================
  // WHAT COMES TRUE
  // =====================================================================
  /** something that goes on for a while; there's only ever one of these at a time */
  const on = (B, o) => (B.spell = B.ent(Object.assign({ update(dt) { this.t += dt; const off = B.over || B.m.phase === 'scene' || B.trans > 0; if (!off && this.step) this.step(this.t, dt); if (this.t > this.T || off) { this.dead = true; if (B.spell === this) B.spell = null; if (this.end) this.end(); } } }, o)));
  /** something nice: run into it, and it does you good */
  const gift = (B, x, o) => { const m = B.m; B.ent(Object.assign({ x, y: -50, T: 7, k: 0.035, rgb: '255,190,90', update(dt) { this.t += dt; if (this.move) this.move(this.t, dt); const q = m.player; if (this.t > this.T || m.phase === 'scene') { this.dead = true; return; } if (this.t > 0.25 && m.phase === 'fight' && q.hp > 0 && abs(q.x - this.x) < 46 && abs(q.y - 58 - this.y) < 88) { this.dead = true; m.heal(q, this.k); FX.ring(this.x, this.y, { r0: 8, r1: 66, life: 0.3, color: this.rgb, w: 6 }); FX.sparks(this.x, this.y, 8, this.rgb); Au().play('ching', 0.5, 1.2); } } }, o)); };
  /** where it's going to be ruled, whatever he's doing meanwhile */
  const dashes = (B, pts, T, w) => B.ent({ T, layer: 'back', update(dt) { this.t += dt; if (this.t > T || B.over || B.m.phase === 'scene') this.dead = true; }, draw(ctx) { const k = this.t / T; ctx.save(); ctx.globalAlpha = 0.4 + 0.5 * k; S.pen(ctx, (w || 4) * (0.7 + 0.5 * k), RED); ctx.setLineDash([18, 14]); ctx.lineDashOffset = -this.t * 260; ctx.beginPath(); for (let i = 0; i < pts.length; i += 2) (i ? ctx.lineTo(pts[i], pts[i + 1]) : ctx.moveTo(pts[i], pts[i + 1])); ctx.stroke(); ctx.restore(); } });
  const mini = (x, X, Y, s, r, col) => { x.save(); x.translate(X, Y); x.rotate(r || 0); x.scale(s, s); K.dagger(x, 1, 0, col || RED, 11); x.restore(); };
  S.miniDagger = mini;

  // ---- the sky ----
  const puffs = (x, X, Y, k) => { x.fillStyle = '#ffffff'; for (const [a, b, r] of [[-15, 0, 11], [0, -7, 15], [16, 0, 10]]) { x.beginPath(); x.arc(X + a * k, Y + b * k, r * k, 0, TAU); x.fill(); } };
  const slab = (B, x, T, w) => {
    const m = B.m, sd = Math.floor(Math.random() * 99), h = w * U.rand(0.85, 1.2), N = []; for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU, k = 1 + 0.17 * rnd(i + sd, 3); N.push(cos(a) * w * k * 0.62, sin(a) * h * k * 0.5); } const O = N.map((v) => v * 1.15); B.mark(x, w * 0.6, T);
    B.ent({ T: T + 1, update(dt) { this.t += dt; if (B.m.phase === 'scene') this.dead = true; if (this.t < T) return; this.dead = true; if (B.over || m.phase !== 'fight') return; B.hit({ at: { x, y: 0 }, oy: -50, hw: w * 0.6, hh: 66, life: 0.1, dmg: 32, kb: [300, -420], launch: true, heavy: true, stun: 0.42, once: true }); m.cam.shake(6); Au().play('crumble', 0.6); Au().play('thunk', 0.7, 0.8); S.fx.scraps(x, -30, 10, { m, v: 1.3, s: 1.6, col: ['#8cc4ee', '#6fb0e4', '#ffffff', '#b9dcf6'] }); FX.dust(x, 0, 6); },
      draw(ctx) { const u = U.clamp((this.t - T + 0.46) / 0.46, 0, 1); if (u <= 0) return; ctx.save(); ctx.translate(x, U.lerp(-940, -h * 0.36, u * u)); ctx.rotate(rnd(sd, 5) * 0.5 * (1 - u) + 0.14 * rnd(sd, 2)); poly(ctx, O, '#ffffff', 3.6, INK); poly(ctx, N, sd % 4 ? '#7dbbea' : '#5f9fdd'); ctx.clip(); puffs(ctx, rnd(sd, 8) * 14, 6 + rnd(sd, 9) * 10, w / 62); ctx.restore(); } });
  };
  const lantern = (x, X, Y, t, sd, a) => { x.save(); x.globalAlpha = a; K.glow(x, X, Y, 74, '255,196,96', 0.75); x.translate(X, Y); x.rotate(0.12 * sin(t * 1.8 + sd)); line(x, [0, -30, 0, -21], 3); poly(x, [-15, -21, 15, -21, 21, -3, 14, 17, -14, 17, -21, -3], '#ffb03e', 3.2); poly(x, [-6, -17, 6, -17, 8, -3, 5, 13, -5, 13, -8, -3], '#ffe9a8'); line(x, [-15, -21, 15, -21], 4.4); line(x, [-14, 17, 14, 17], 4.4); line(x, [-4, 19, -5, 30], 2.4, RED); line(x, [4, 19, 5, 30], 2.4, RED); x.restore(); };
  S.lantern = lantern;

  // ---- the dark ----
  /** what you can see by: a bit round you, and whatever's red */
  const nightfall = (B, T) => {
    const m = B.m, was = m.as.nightT || 0; m.as.nightT = 1; B.dark = 1; on(B, { T, end() { m.as.nightT = was; B.dark = 0; }, draw(ctx) {
      const k = U.clamp(this.t * 2.2, 0, 1) * U.clamp((T - this.t) * 2, 0, 1), q = m.player, p = m.cam.toScreen(q.x, q.y - 60), z = m.cam.z; ctx.save(); m.cam.screen(ctx); const g = ctx.createRadialGradient(p.x, p.y, 90 * z, p.x, p.y, 380 * z); g.addColorStop(0, 'rgba(10,8,20,0)'); g.addColorStop(0.45, 'rgba(10,8,20,' + 0.6 * k + ')'); g.addColorStop(1, 'rgba(10,8,20,' + 0.955 * k + ')'); ctx.fillStyle = g; ctx.fillRect(-400, -400, 2080, 1520); m.cam.world(ctx); if (B.over || B.gone || !k) { ctx.restore(); return; }
      const J = B.f.pup.J, n = J.nib; ctx.globalAlpha = k * (B.inv > 0.3 ? 0.3 : 1); if (n) { line(ctx, [U.lerp(J.hF.x, n.x, 0.62), U.lerp(J.hF.y, n.y, 0.62), n.x, n.y], 11, RED); K.glow(ctx, n.x, n.y, 60, '211,16,28', 0.7); } line(ctx, [J.neck.x, J.neck.y + 8, J.neck.x + 2, J.neck.y + 34], 5, RED); line(ctx, [J.head.x - 10, J.head.y + 6, J.head.x + 10, J.head.y - 6], 5, RED); ctx.restore();
    } });
  };
  /** the four hundred steps, and what's at the top of them */
  const lighthouse = (B, sweeps) => {
    const m = B.m, z = zone(B), X = z.x0 - 260, Y = -640, one = 1.5; let hit = -1; on(B, { T: one * sweeps, layer: 'front', step(t) { const i = Math.floor(t / one), at = this.at(t); if (hit < i && abs(at - B.x) < 80 && m.phase === 'fight') { hit = i; const h = B.takeHit({ dmg: 62, force: true, heavy: true, element: 'water' }, m.player, B.x, B.y - 70); if (h) { FX.hitSpark(B.x, B.y - 70, 1, '255,240,190', 2.4); B.vx = 0; Au().play('fire', 0.6, 1.4); } } if (Math.floor(t / one) !== this.w) { this.w = Math.floor(t / one); Au().play('rumble', 0.4, 1.6); Au().play('whoosh', 0.7, 0.5); } },
      at(t) { return U.lerp(z.x0 - 120, z.x1 + 160, U.ease.inOut((t % one) / one)); }, draw(ctx) { const at = this.at(this.t), a = sin(Math.PI * U.clamp(this.t / (one * sweeps), 0, 1)); ctx.save(); const g = ctx.createLinearGradient(X, Y, at, 0); g.addColorStop(0, 'rgba(255,244,200,' + 0.9 * a + ')'); g.addColorStop(1, 'rgba(255,236,160,' + 0.42 * a + ')'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(at - 120, 6); ctx.lineTo(at + 120, 6); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.8 * a; ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.ellipse(at, 4, 124, 15, 0, 0, TAU); ctx.fill(); ctx.restore(); } });
  };

  // ---- two of him ----
  class Twin {
    constructor(B, T) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.B = B; this.T = T; this.t = 0; this.c = 9; this.n = 0; this.f = 1; const d = S.cast.obelus; this.p = new SL.Puppet(d, d.tall); this.p.snap(Q.raise); this.p.resetRoot = true; this.x = B.x; B.spell = this; Au().play('teleport', 0.8, 0.6); }
    update(dt) {
      const B = this.B, m = B.m, z = zone(B), q = B.P, p = this.p; this.t += dt; if (this.t > this.T || B.over || m.phase === 'scene' || B.trans > 0) { this.dead = true; if (B.spell === this) B.spell = null; S.fx.scraps(this.x, -70, 14, { m }); return; } if (m.phase !== 'fight') { p.update(dt); return; } this.c += dt;
      if (this.c > 2.1) { this.c = 0; this.n++; const s = B.x > q.x ? -1 : 1, x0 = this.x; let x = q.x + s * U.rand(270, 400); if (x < z.x0 + 60 || x > z.x1 - 60) x = q.x - s * U.rand(270, 400); this.x = U.clamp(x, z.x0 + 60, z.x1 - 60); this.f = q.x > this.x ? 1 : -1; p.resetRoot = true; S.fx.rule(m, x0, -60, this.x, -60, { w: 5, grow: 0.06, life: 0.4 }); Au().play('slash', 0.35, 1.4); this.hi = this.n % 3 === 0; const y = this.hi ? -128 : -56; this.y1 = y; this.x1 = U.clamp(this.x + this.f * 620, z.x0 + 60, z.x1 - 60); this.go = 0; }
      if (this.c > 0.3 && !this.go) { this.go = 1; dashes(B, [this.x + this.f * 40, this.y1, this.x1, this.y1], 0.72, 5); Au().play('rim', 0.4); } if (this.c > 1.02 && this.go === 1) { this.go = 2; S.ruleHit(B, this.x, this.y1, this.x1, this.y1, { dmg: 30, th: 22, kbDir: this.f }); this.x = this.x1; p.resetRoot = true; }
      p.set(this.go === 2 ? (this.c < 1.45 ? Q.done : S.G.back) : Q.raise, this.go === 2 ? 60 : 14); p.place(this.x, 0, this.f, true); p.scale = S.cast.obelus.tall; p.update(dt);
    }
    draw(ctx) { const a = Math.min(1, this.t * 4, (this.T - this.t) * 3); ctx.save(); this.p.alpha = 0.82 * a; this.p.draw(ctx); this.p.draw(ctx, { sil: '#ffffff', alpha: 0.42 * a }); ctx.restore(); }
  }
  /** hands, along the bottom. All two of them, and then everybody else's */
  const applause = (B) => {
    const m = B.m, q = m.player; Au().play('applause', 1); if (q.ultUsed) { q.ultUsed = false; m.ultK = 0; FX.text(q.x, q.y - 160, 'ULTIMATE BACK', q.def.colors.main, 28); } else m.heal(q, 0.1);
    on(B, { T: 3.2, draw(ctx) { const k = U.ease.out(U.clamp(this.t * 3, 0, 1)) * U.clamp((3.2 - this.t) * 2.5, 0, 1); ctx.save(); m.cam.screen(ctx); for (let i = 0; i < 17; i++) { const X = 20 + i * 78 + rnd(i, 2) * 22, Y = 748 - 74 * k - abs(sin(this.t * 7 + i)) * 12, g = 8 + 15 * abs(sin(this.t * 13 + i * 1.7)); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(X, Y, 24 + rnd(i, 4) * 4, 0, TAU); ctx.fill(); ctx.fillRect(X - 34, Y + 22, 68, 90); for (const d of [-1, 1]) { line(ctx, [X + d * 30, Y + 44, X + d * 34, Y - 6, X + d * g, Y - 36], 12); disc(ctx, X + d * g, Y - 38, 9, INK); } } ctx.restore(); } });
  };

  // ---- it rained ----
  /** a row of them all the way across, and one gap. Get in it */
  const row = (B, gap, T, w) => {
    const m = B.m, z = zone(B), L = []; for (let x = z.x0 + 24; x < z.x1; x += 58) if (abs(x - gap) > w / 2) L.push(x); B.ent({ T: T + 1.2, draw(ctx) {
      const u = this.t - T, v = m.cam.view(), top = Math.min(-560, v.y0 + 190); if (u < 0) { const k = this.t / T; ctx.save(); ctx.globalAlpha = 0.14 + 0.22 * k; ctx.fillStyle = RED; ctx.fillRect(z.x0, -4, gap - w / 2 - z.x0, 10); ctx.fillRect(gap + w / 2, -4, z.x1 - gap - w / 2, 10); ctx.globalAlpha = 0.5 + 0.5 * k; S.pen(ctx, 5, GREEN); for (const d of [-1, 1]) { const X = gap + d * w / 2; ctx.beginPath(); ctx.moveTo(X, -30); ctx.lineTo(X, 5); ctx.lineTo(X - d * 22, 5); ctx.stroke(); } ctx.restore(); }
      for (const x of L) { const y = u < 0 ? top + rnd(x + Math.floor(this.t * 20), 3) * 3 * (this.t / T) : U.lerp(top, 0, Math.min(1, (u / 0.16) * (u / 0.16))); ctx.globalAlpha = u < 0 ? U.clamp(this.t * 5, 0, 1) : U.clamp((1.2 - u) * 3, 0, 1); mini(ctx, x, y + 8, 0.17, 0.05 * rnd(x, 6)); } ctx.globalAlpha = 1;
    }, update(dt) { this.t += dt; if (this.t > this.T || m.phase === 'scene') { this.dead = true; return; } if (this.t < T + 0.14 || this.did) return; this.did = 1; Au().play('thunk', 1, 0.8); Au().play('shard', 0.5, 0.8); m.cam.shake(8); if (B.over || m.phase !== 'fight') return; for (const [a, b] of [[z.x0 - 60, gap - w / 2], [gap + w / 2, z.x1 + 60]]) if (b > a) B.hit({ at: { x: (a + b) / 2, y: 0 }, oy: -70, hw: (b - a) / 2, hh: 80, life: 0.08, dmg: 34, kb: [180, -420], launch: true, stun: 0.42, once: true }); } });
  };
  S.daggerRow = row;
  const bloom = (x, X, k, sd, t) => { const c = ['#e2504c', '#f0a51e', '#7a5cd0', '#e07ab8'][sd % 4], h = 44 * k; x.save(); x.translate(X, 0); x.rotate(0.06 * sin(t * 2 + sd)); line(x, [0, 0, 2, -h], 4.4, '#2f7a3a'); poly(x, [0, -h * 0.35, 14 * k, -h * 0.62, 4 * k, -h * 0.2], '#4ca454', 2.2); if (k > 0.55) { const r = 9 * U.clamp((k - 0.55) / 0.45, 0, 1); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + sd; disc(x, 2 + cos(a) * r, -h + sin(a) * r, r * 0.72, c, 2); } disc(x, 2, -h, r * 0.6, '#ffe9a0', 2); } x.restore(); };
  S.bloom = bloom;

  // ---- the floor ----
  const floorless = (B, T) => {
    const m = B.m, A = m.arena, z = zone(B), W = 250, x = U.clamp(m.player.x, z.x0 + 190, z.x1 - 190), L = [x]; for (const d of [-1, 1]) { const X = x + d * U.rand(470, 540); if (X > z.x0 + 150 && X < z.x1 - 150) L.push(X); } const H = L.map((c) => ({ x0: c - W / 2, x1: c + W / 2, shut: true })), warn = 0.95; Au().play('creak', 0.8, 0.7);
    on(B, { T, layer: 'back', step(t) { if (t > warn && !this.open) { this.open = 1; for (const p of H) { p.shut = false; A.pits.push(p); for (let i = 0; i < 3; i++) S.fx.scraps(U.lerp(p.x0, p.x1, (i + 0.5) / 3), -6, 5, { m, air: true, v: 1.2 }); } Au().play('slice', 1, 0.7); Au().play('crumble', 0.8); m.cam.shake(12); } }, end() { for (const p of H) { const i = A.pits.indexOf(p); if (i >= 0) A.pits.splice(i, 1); } if (this.open) { Au().play('thunk', 0.8); m.cam.shake(5); } },
      draw(ctx) { if (this.open) { if (this.t > T - 1.2) { ctx.globalAlpha = 0.5 + 0.5 * sin(this.t * 24); for (const p of H) line(ctx, [p.x0, 0, p.x1, 0], 5, INK); ctx.globalAlpha = 1; } return; } const k = this.t / warn; for (const p of H) { ctx.save(); ctx.globalAlpha = 0.18 + 0.3 * k; ctx.fillStyle = RED; ctx.fillRect(p.x0, -4, W, 14); ctx.globalAlpha = 1; for (const [w, c] of [[8, '#ffffff'], [4.4, RED]]) { S.pen(ctx, w, c); ctx.setLineDash([16, 11]); ctx.lineDashOffset = -this.t * 110; ctx.strokeRect(p.x0, -7, W, 60); } ctx.restore(); S.shears(ctx, U.lerp(p.x0, p.x1, k), -8, 0, 0.5, 0.5 + 0.5 * sin(this.t * 36)); } } });
  };
  /** swept, every morning */
  const petals = (B) => { const m = B.m, L = [], z = zone(B); for (let i = 0; i < 46; i++) L.push({ x: z.x0 - 200 - Math.random() * 900, y: -Math.random() * 420, v: U.rand(620, 900), w: Math.random() * 6, c: U.pick(['#f7b6c8', '#ffd7e0', '#f08fb0']) }); let h = 0; Au().play('whoosh', 1, 0.5); on(B, { T: 3.4, step(t, dt) { h += dt; if (h > 0.3) { h = 0; m.heal(m.player, 0.012); } for (const p of L) { p.x += p.v * dt; p.y += sin(this.t * 5 + p.w) * 60 * dt; } if (!(B.stagT <= 0)) B.x = Math.min(z.x1 - 60, B.x + 150 * dt); }, draw(ctx) { for (const p of L) { ctx.save(); ctx.translate(p.x, Math.min(-4, p.y)); ctx.rotate(p.w + this.t * 4); ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, 11, 5.4, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(120,40,70,0.5)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore(); } } }); };

  // ---- these two are about you ----
  /** nobody's looking: so nothing's keeping the camera on it, or the lights on */
  const unread = (B, T) => { const m = B.m; let a = Math.random() * 6; B.camera = (dt) => { if (!B.spell || !B.spell.unread) { B.camera = null; return false; } a += dt; const z = 0.66, q = m.player, hw = 640 / z; m.cam.follow(U.clamp(q.x + 330 * sin(a * 0.8), hw, Math.max(hw, m.arena.width - hw)), -201 / z + 26 * sin(a * 1.3), z, 1.6, dt); return true; }; on(B, { T, unread: 1, step() { m.hudK = 0; }, draw(ctx) { const k = U.clamp(this.t * 1.5, 0, 1) * U.clamp((T - this.t) * 2, 0, 1), f = 0.42 + 0.2 * sin(this.t * 2.2); ctx.save(); m.cam.screen(ctx); const g = ctx.createRadialGradient(640, 380, 200, 640, 380, 820); g.addColorStop(0, 'rgba(20,18,26,' + f * 0.5 * k + ')'); g.addColorStop(1, 'rgba(20,18,26,' + 0.9 * k + ')'); ctx.fillStyle = g; ctx.fillRect(-400, -400, 2080, 1520); ctx.restore(); } }); };
  /** it's being shut, with you in it */
  const closing = (B, T) => {
    const m = B.m, z0 = m.lim ? { x0: m.lim.x0, x1: m.lim.x1 } : { x0: 0, x1: m.arena.width }, c = (z0.x0 + z0.x1) / 2, w = (z0.x1 - z0.x0) / 2, L = (m.lim = { x0: z0.x0, x1: z0.x1 }); Au().play('creak', 1, 0.5);
    on(B, { T, shut: 0, step(t) { this.shut = U.ease.inOut(U.clamp(t / 2.4, 0, 1)) * U.clamp((T - t) * 2, 0, 1); const h = U.lerp(w, 350, this.shut); L.x0 = c - h; L.x1 = c + h; m.lim = L; }, end() { L.x0 = z0.x0; L.x1 = z0.x1; }, draw(ctx) {
      const v = m.cam.view(), k = this.shut; for (const d of [-1, 1]) { const X = d < 0 ? L.x0 : L.x1, F = d < 0 ? v.x0 - 60 : v.x1 + 60, b = 70 * k; if ((F - X) * d < 0) continue; const g = ctx.createLinearGradient(X, 0, X + d * 260, 0); g.addColorStop(0, '#e9e2d0'); g.addColorStop(0.2, '#fffdf6'); g.addColorStop(1, '#efe8d8'); ctx.beginPath(); ctx.moveTo(F, v.y0 - 40); ctx.lineTo(X + d * b, v.y0 - 40); ctx.quadraticCurveTo(X - d * b * 0.6, (v.y0 + v.y1) / 2, X + d * b, v.y1 + 40); ctx.lineTo(F, v.y1 + 40); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); S.pen(ctx, 5); ctx.stroke(); ctx.save(); ctx.clip(); for (let y = -700; y < 120; y += 44) line(ctx, [X, y, F, y + 1], 2, 'rgba(90,140,205,0.32)'); ctx.restore(); }
    } });
  };

  /** the sentences. cut: what happens when he's done; stet: when he isn't let */
  const LINES = (S.LINES = {
    sky: { text: 'The sky ~~was full of lanterns that year, and not one of them~~ fell.', cut(B) { on(B, { T: 4.9, n: 0, nx: 0.25, step(t) { const z = zone(B), q = B.P; if (t < this.nx || t > 4) return; this.nx = t + 0.33; this.n++; slab(B, U.clamp(this.n % 3 ? q.x + q.vx * 0.5 + U.rand(-60, 60) : q.x + U.rand(-420, 420), z.x0 + 40, z.x1 - 40), 0.82, U.rand(84, 128)); } }); }, stet(B) { const z = zone(B); for (let i = 0; i < 8; i++) { const x = U.lerp(z.x0 + 80, z.x1 - 80, (i + 0.5) / 8) + U.rand(-30, 30), t0 = Math.random() * 1.2, sd = i * 1.7; gift(B, x, { T: 8, y: 60, k: 0.03, move(t) { this.y = 40 - Math.max(0, t - t0) * 72; this.x = x + 16 * sin(t * 1.3 + sd); }, draw(ctx) { lantern(ctx, this.x, this.y, this.t, sd, U.clamp((this.t - t0) * 2, 0, 1) * U.clamp((8 - this.t) * 1.4, 0, 1)); } }); } } },
    dark: { text: 'It was ~~never~~ dark ~~at Maren\'s end of the bay~~.', cut(B) { nightfall(B, 8.5); Au().play('thunk', 0.8, 0.5); }, stet(B) { lighthouse(B, 2); } },
    two: { text: 'There were ~~hundreds of people in there, but only~~ two of ~~them ever clapped for~~ him.', cut(B) { B.m.addEnt(new Twin(B, 9.6)); }, stet: applause },
    rain: { text: 'It rained ~~for a week in the valley, and the flowers came up like little green~~ daggers.', cut(B) { let g = B.P.x; on(B, { T: 5.8, n: 0, step(t) { if (this.n > 3 || t < 0.1 + this.n * 1.38) return; this.n++; const z = zone(B), s = Math.random() < 0.5 ? -1 : 1, d = U.rand(150, 330) * (g + s * 330 > z.x1 - 120 || g + s * 330 < z.x0 + 120 ? -s : s); g = U.clamp(g + d, z.x0 + 110, z.x1 - 110); row(B, g, 1.12, 190); Au().play('rim', 0.6); } }); }, stet(B) { const z = zone(B); for (let i = 0; i < 7; i++) { const x = U.lerp(z.x0 + 60, z.x1 - 60, (i + 0.5) / 7) + U.rand(-40, 40), t0 = i * 0.09; gift(B, x, { T: 8, y: -34, k: 0.03, rgb: '120,200,110', draw(ctx) { bloom(ctx, this.x, U.ease.outBack(U.clamp((this.t - t0) * 2.4, 0, 1)) * U.clamp((8 - this.t) * 2, 0, 1), i, this.t); } }); } } },
    floor: { text: 'The floor was ~~swept every morning, even when everybody had~~ gone.', cut(B) { floorless(B, 8.4); }, stet: petals },
    reading: { text: 'There was nobody ~~he\'d rather have been~~ reading ~~to~~.', cut(B) { unread(B, 8); }, stet(B) { B.m.heal(B.P, 0.14); B.m.flash('255,250,220', 0.5); } },
    shut: { text: 'You were ~~never~~ going to stop reading~~, were you?~~', cut(B) { closing(B, 9); }, stet(B) { B.m.heal(B.P, 0.1); B.m.flash('255,250,220', 0.5); } },
  });

  // =====================================================================
  // HIM
  // =====================================================================
  /** what's been written all over the page behind you by the time he's angry */
  const NOTES = ['no', 'cut', 'why?', 'who is this', 'weak', 'no', 'not needed', 'again?', 'cut', 'see me', 'whose?', 'NO', 'delete', 'no', 'cut', 'too long'];
  const scrawl = (S.scrawl = (m, i0, n) => { for (let j = 0; j < n; j++) { const i = i0 + j, X = m.arena.width * (0.08 + 0.84 * ((i * 0.381) % 1)), Y = -150 - 420 * ((i * 0.618) % 1), t0 = j * 0.13; m.addEnt({ kind: 'fx', layer: 'back', raw: true, dead: false, t: 0, update(dt) { this.t += dt; }, draw(ctx) { const k = U.ease.out(U.clamp((this.t - t0) / 0.4, 0, 1)); if (k <= 0) return; ctx.save(); const p = 0.62; m.cam.layer(ctx, p); ctx.translate(X * p + 180, Y); ctx.rotate(rnd(i, 3) * 0.22); ctx.globalAlpha = 0.34; const w = NOTES[i % NOTES.length], s = 44 + 22 * abs(rnd(i, 5)); ctx.font = 'italic ' + s + 'px ' + S.FONTS.FELL; ctx.textAlign = 'center'; const W = ctx.measureText(w).width / 2 + 20; ctx.save(); ctx.beginPath(); ctx.rect(-W, -s * 1.2, W * 2 * k, s * 2); ctx.clip(); ctx.fillStyle = RED; ctx.fillText(w, 0, 0); ctx.restore(); S.pen(ctx, 4, RED); if (i % 3 === 0) { ctx.beginPath(); ctx.ellipse(0, -s * 0.3, W + 12, s * 0.8, 0.05, 0.4, 0.4 + TAU * 1.06 * k); ctx.stroke(); } else if (i % 3 === 1) { ctx.beginPath(); ctx.moveTo(-W, s * 0.3); ctx.lineTo(-W + 2 * W * k, s * 0.24); ctx.moveTo(-W + 8, s * 0.44); ctx.lineTo(-W + 8 + 2 * (W - 8) * k, s * 0.38); ctx.stroke(); } ctx.restore(); } }); } });

  class Obelus extends S.Editor {
    constructor(f, m, o) {
      super(f, m, o); this.gates = o.gates || [0.68, 0.36]; this.names = o.names || ['He only takes things out', 'He\'s started on the rest of it', 'He can\'t find where it stops']; this.turnT = 2.1; this.col = '#8d0d16'; this.lines = o.lines || ['sky', 'rain', 'dark', 'two', 'floor']; this.li = 0; this.fi = 0; this.sent = null; this.spell = null; this.dark = 0; this.bled = 0; this.cds.erase = o.erase === undefined ? 9 : o.erase; this.range = [200, 400]; if (o.erase !== undefined) this.moves = Object.assign({}, this.moves, { erase: Object.assign({}, this.moves.erase, { from: 1 }) });
    }
    /** in the dark you can only see what's red, so that's all in front of it */
    ent(e) { if (this.dark && e.layer === 'back') e.layer = 'front'; return super.ent(e); }
    onHurt(n, h, src) { if (this.sent) this.sent.hit(n); this.bled += n; if (n > 9) S.fx.splat(this.x + U.rand(-10, 10), this.y - 74, n > 40 ? 9 : 4, { m: this.m, col: BLACK, dir: src && src.x < this.x ? 1 : -1 }); if (this.ph > 1) this.f.pup.fx.cut = 1; }
    cancel() { const a = this.act; super.cancel(); this.y = 0; this.vy = 0; this.air = false; this.float = false; this.f.pup.fx.penA = undefined; if (this.sent && this.sent.state === 'cut' && a && a.id === 'erase') this.sent.to('off'); this.sent = null; if (this.f.kv && this.f.kv.hide) this.f.kv = null; }
    pick() { if (this.force) { const f = this.force; this.force = null; return f; } return super.pick(); }
    /** the angrier he is, the less he waits, and the harder he leans on it */
    done() { super.done(); this.wait *= [0.95, 0.78, 0.6][this.ph - 1] || 0.6; }
    hurt(n) { return super.hurt(n * [1.06, 1.16, 1.26][this.ph - 1]); }
    fight(dt) { const L = this.o.forms; if (L && !this.act && this.fi < L.length && this.f.hp <= this.f.maxHp * L[this.fi][0] && !(this.ph <= this.gates.length && this.f.hp <= this.f.maxHp * this.gates[this.ph - 1])) { this.go('out'); return; } super.fight(dt); }
    always(dt) { if (this.ph > 1 && !this.over && Math.random() < dt * (this.ph > 2 ? 5 : 2)) S.fx.pool(this.m).add(this.x + U.rand(-8, 8), this.y - 90, U.rand(-40, 40), 0, U.rand(1.6, 3), BLACK); }
    // ---- he changes his mind ----
    turn(n) { const L = this.o.say && this.o.say[n]; if (L && this.m.run) this.m.run.bark('obelus', L, { hold: 2.2 }); this.done1 = 0; this.y = 0; if (this.lines.length) this.force = 'erase'; Au().play('screech', 0.35, 0.7); }
    turning(dt, left) { const u = this.turnT - left; this.look(); if (u < 1.1) { this.pose(u < 0.35 ? S.G.hurt : Q.up, 9); if (u < 0.5 && Math.random() < dt * 40) S.fx.splat(this.x, this.y - 90, 2, { m: this.m, col: BLACK }); return; } this.pose(Q.done, 22); if (!this.done1) { this.done1 = 1; const m = this.m, z = zone(this); scrawl(m, (this.ph - 2) * 8, 8); for (let i = 0; i < 4; i++) S.fx.rule(m, z.x0, -60 - i * 130, z.x1, -90 - i * 130 + rnd(i, 3) * 60, { w: 6 + i, grow: 0.12, life: 0.7 }); m.cam.shake(14); m.flash('255,255,255', 0.5); Au().play('slash', 1.2, 0.6); Au().play('taiko', 0.9); this.hit({ oy: -70, hw: 150, hh: 90, life: 0.1, dmg: 14, kb: [640, -340], launch: true, stun: 0.34 }); } }
    reel(dt, t) { super.reel(dt, t); if (Math.random() < dt * 16) S.fx.pool(this.m).add(this.x + U.rand(-10, 10), this.y - 60, U.rand(-90, 90), -60, U.rand(2, 4), BLACK); }
    // ---- it stands as it was written ----
    beaten(L) { const m = this.m; this.sent = null; this.cancel(); m.flash('255,250,220', 0.6); m.cam.shake(12); m.hitstop = Math.max(m.hitstop, 0.1); Au().play('gong', 0.7, 1.4); Au().play('ching', 1); L.stet(this); this.stagger(2.3); this.stagCd = 9; this.recent = []; if (this.o.onStet) this.o.onStet(L); }
    dying(dt, t) {
      const m = this.m; if (t <= dt * 1.5) { m.slow(0.3, 0.9); m.flash('255,255,255', 0.7); m.cam.shake(18); Au().play('ko'); this.f.pup.fx.cut = 1; this.f.pup.fx.nopen = true; this.y = 0; S.fx.splat(this.x, -80, 34, { m, col: BLACK, v: 1.2 }); } this.fall(dt); this.pose(t < 0.45 ? S.G.shock : S.G.knees, 9); if (Math.random() < dt * 14) S.fx.pool(m).add(this.x + U.rand(-10, 10), this.y - 70, U.rand(-60, 60), -40, U.rand(2, 4.4), BLACK); if (t > 1.7) this.over = true;
    }
    over2(ctx) { if (this.over || this.y < -2) return; if (this.m.pitAt(this.x)) line(ctx, [this.x - 52, 2, this.x + 52, 1], 8, RED); }
  }

  /** a footnote: it lands, it stands there a moment, it goes off */
  const note = (B, x0, y0, x, fly, T) => { const m = B.m; B.mark(x, 54, T); B.ent({ T: T + 0.5, draw(ctx) { const k = Math.min(1, this.t / fly), X = U.lerp(x0, x, k), Y = U.lerp(y0, 4, k) - 190 * sin(Math.PI * k) * (1 - k * 0.4), u = this.t - T; if (u < 0) { const b = k >= 1 && this.t % 0.2 < 0.1 && this.t > T - 0.5; mini(ctx, X, Y, 0.2, k < 1 ? (1 - k) * 9 : 0.04 * sin(this.t * 40), b ? '#ffffff' : RED); return; } const a = 1 - u / 0.4; if (a <= 0) return; ctx.globalAlpha = a; ctx.fillStyle = RED; poly(ctx, [x - 48 * a, 0, x - 26 * a, -210, x, -250, x + 26 * a, -210, x + 48 * a, 0], RED); poly(ctx, [x - 20 * a, 0, x - 9 * a, -190, x + 9 * a, -190, x + 20 * a, 0], '#ffffff'); ctx.globalAlpha = 1; }, update(dt) { this.t += dt; if (this.t > this.T || m.phase === 'scene') { this.dead = true; return; } if (this.t < T || this.did) return; this.did = 1; if (B.over || m.phase !== 'fight') return; B.hit({ at: { x, y: 0 }, oy: -90, hw: 46, hh: 100, life: 0.12, dmg: 30, kb: [200, -480], launch: true, stun: 0.42, once: true }); S.fx.splat(x, -6, 9, { m }); m.cam.shake(4); Au().play('slash', 0.6, 1.3); } }); };

  Obelus.prototype.moves = Object.assign({}, E.moves, {
    notes: { dur: 1.35, w: 2.3, min: 130, cd: 6, rest: 0.45, start(B) { B.warn(0.45); }, run(B, a, t) { B.pose(t < 0.45 ? Q.up : Q.done, t < 0.45 ? 14 : 34); if (!B.at(a, 0.45)) return; Au().play('whoosh', 0.6, 1.3); const n = 2 + B.ph, z = zone(B), q = B.P; for (let i = 0; i < n; i++) note(B, B.x + B.face * 40, -130, U.clamp(q.x + q.vx * 0.3 + (i - (n - 1) / 2) * 168 + U.rand(-26, 26), z.x0 + 30, z.x1 - 30), 0.36 + i * 0.04, 0.95 + i * 0.09); } },
    /** the mark that means "take this out": in, once round, and off the other side */
    loop: { dur: 2.3, w: 2.4, min: 150, max: 700, cd: 7, rest: 0.6, start(B, a) {
      const z = zone(B), q = B.P, d = B.face, cx = U.clamp(q.x + q.vx * 0.2, z.x0 + 180, z.x1 - 180), r = 104, x1 = U.clamp(cx + d * 420, z.x0 + 60, z.x1 - 60), L = []; for (let i = 0; i <= 8; i++) L.push([U.lerp(B.x, cx, i / 8), -50 + 6 * sin(i)]); for (let i = 1; i <= 16; i++) { const g = (i / 16) * TAU; L.push([cx + d * sin(g) * r * 1.15, -50 - r + cos(g) * r]); } for (let i = 1; i <= 7; i++) L.push([U.lerp(cx, x1, i / 7), -50 + 6 * sin(i * 2)]); a.L = L; a.i = 0; B.warn(0.72, true); dashes(B, L.flat(), 0.76, 5);
    }, run(B, a, t, dt) {
      const L = a.L; if (t < 0.76) { B.pose(Q.raise, 14); return; } const k = Math.min(1, (t - 0.76) / 0.5), n = Math.floor(k * (L.length - 1)); if (!a.got) { a.got = new Set(); a.x0 = B.x; Au().play('slash', 1, 0.8); Au().play('whoosh', 0.8, 1.2); const pts = L; B.ent({ T: 1.15, draw(ctx) { const kk = Math.min(1, this.t / 0.5), m1 = Math.max(1, Math.floor(kk * (pts.length - 1))); ctx.globalAlpha = U.clamp((1.15 - this.t) * 3, 0, 1); S.pen(ctx, 11, RED); ctx.beginPath(); pts.slice(0, m1 + 1).forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.globalAlpha = 1; } }); }
      while (a.i < n) { a.i++; const p = L[a.i], got = a.got, h = B.hit({ at: { x: p[0], y: 0 }, oy: p[1], hw: 30, hh: 30, life: 0.1, dmg: 40, kb: [380, -440], launch: true, heavy: true, stun: 0.45, kbDir: B.face }); h.lineOf = got; h.onHit = () => { if (got.size) return; got.add(1); for (const z of B.m.hitboxes) if (z.lineOf === got) z.dead = true; }; if (got.size) h.dead = true; B.x = p[0]; B.y = Math.min(0, p[1] + 50); B.f.pup.resetRoot = true; }
      B.air = B.y < 0; B.pose(Q.done, 60); if (k >= 1) { B.y = 0; B.air = false; } void dt;
    }, end(B) { B.y = 0; B.air = false; } },
    /** two strokes, and you're where they meet */
    cross: { dur: 1.75, w: 2.2, cd: 5, rest: 0.45, start(B, a) { const q = B.P; a.x = q.x + q.vx * 0.12; a.y = Math.min(-70, q.y - 58); B.warn(0.62); const r = 250; a.S = [[a.x - r, a.y - r * 0.8, a.x + r, a.y + r * 0.8], [a.x + r, a.y - r * 0.8, a.x - r, a.y + r * 0.8]].map((s) => { if (s[3] > 0) { const k = (0 - s[1]) / (s[3] - s[1]); s[2] = U.lerp(s[0], s[2], k); s[3] = 0; } return s; }); for (const s of a.S) S.plan(B, ...s, 0.74, 5); }, run(B, a, t) { B.pose(t < 0.62 ? Q.raise : t < 0.8 ? Q.done : t < 0.92 ? Q.up : Q.done, 24); a.S.forEach((s, i) => { if (B.at(a, 0.64 + i * 0.2)) { S.ruleHit(B, ...s, { dmg: 32, w: 11, th: 14, life: 0.8 }); B.m.cam.shake(5); } }); } },

    /** he picks a sentence, and starts taking words out of it */
    erase: { from: 2, dur: 99, w: 7, cd: 14, rest: 0.35, ok: (B) => !B.spell && B.lines.length > 0, start(B, a) {
      const m = B.m, z = zone(B), q = B.P, far = q.x < (z.x0 + z.x1) / 2 ? z.x1 - 120 : z.x0 + 120, L = (a.L = LINES[B.lines[B.li++ % B.lines.length]]); B.jumpTo(far, 0); B.look(); B.last = 'erase'; const s = (B.sent = a.s = S.sentence(m, L.text, { T: [4.4, 3.7][Math.min(1, Math.max(0, B.ph - 2))], need: B.f.maxHp * (B.o.need || 0.042) })); s.onStet = () => { a.held = 1; }; s.onTrue = () => { a.cut = 1; }; Au().play('flap', 0.8, 0.8);
      // a line down the page between you and him: over it, or through it
      a.F = []; const n = B.ph > 2 ? 2 : 1; for (let i = 0; i < n; i++) { const x = U.lerp(B.x, q.x, n > 1 ? 0.32 + i * 0.34 : 0.5); if (abs(x - q.x) < 110) continue; dashes(B, [x, -128, x, 0], 0.5, 4); a.F.push(x); }
    }, run(B, a, t) {
      const m = B.m, s = a.s; if (B.at(a, 0.5)) for (const x of a.F) { S.fx.rule(m, x, -128, x, 0, { w: 10, grow: 0.08, life: s.T + 0.2 }); B.hit({ at: { x, y: 0 }, oy: -60, hw: 10, hh: 60, life: s.T, dmg: 22, kb: [330, -300], launch: true, stun: 0.36, multi: 0.9 }); Au().play('slash', 0.5, 1.2); }
      if (a.held) { a.held = 0; B.beaten(a.L); return; }
      if (a.cut) { if (a.cut === 1) { a.cut = 2; a.t0 = t; B.sent = null; for (const h of m.hitboxes) if (h.owner === B.f) h.dead = true; B.pose(Q.done, 200); m.cam.shake(16); m.flash('211,16,28', 0.28); Au().play('taiko', 1.1, 0.7); Au().play('boom', 0.7, 0.7); a.L.cut(B); if (B.o.onCut) B.o.onCut(a.L); } if (t > a.t0 + 0.7) a.dur = t; return; }
      const w = S.G.write; B.pose(P(-0.05, -0.28, 2.15 + 0.12 * sin(t * 21), 0.35 + 0.1 * sin(t * 17), w[4], w[5], 0.18, -0.1, -0.24, -0.08), 20); B.look(); B.f.pup.fx.penA = B.face > 0 ? -1.0 + 0.1 * sin(t * 23) : Math.PI + 1.0 + 0.1 * sin(t * 23); B.f.glowing = 1;
    }, end(B, a) { B.f.pup.fx.penA = undefined; B.sent = null; for (const h of B.m.hitboxes) if (h.owner === B.f && h.multi) h.dead = true; void a; } },

    /** he crosses you out. It ought to have worked */
    out: { dur: 2.4, run(B, a, t) {
      const m = B.m, q = m.player, z = zone(B); B.inv = 0.4; if (B.at(a, 0.02)) { const d = q.x - z.x0 > z.x1 - q.x ? -1 : 1; B.jumpTo(U.clamp(q.x + d * 340, z.x0 + 70, z.x1 - 70), 0); B.look(); a.d = B.face; B.warn(0.8, true); B.ent({ T: 0.86, layer: 'back', draw(ctx) { const k = this.t / 0.86; ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * k; S.pen(ctx, 6 + 3 * k, RED); ctx.setLineDash([20, 14]); ctx.lineDashOffset = -this.t * 300; ctx.beginPath(); ctx.moveTo(B.x + a.d * 40, -60); ctx.lineTo(q.x + a.d * 230, U.lerp(-60, q.y - 40, 1)); ctx.stroke(); ctx.restore(); } }); }
      if (t < 0.86) { B.pose(Q.raise, 14); if (t > 0.5) q.inv = Math.max(q.inv, 0.4); return; }
      if (!a.cut) { if (q.hp <= 0) { a.dur = t; return; } a.cut = t; a.at = q.x; q.interrupt(); q.setState('hurt', true); q.stun = 0.62; q.vx = q.vy = 0; q.inv = 1.6; B.pose(Q.done, 200); S.fx.rule(m, B.x, -60, q.x + a.d * 230, q.y - 40, { w: 13, grow: 0.05, life: 0.7 }); S.fx.cut(m, { pup: q.pup, def: q.def }, { ang: a.d * 0.3 }); q.kv = { hide: true, noShadow: true }; B.x = U.clamp(q.x + a.d * 230, z.x0 + 60, z.x1 - 60); B.f.pup.resetRoot = true; a.who = B.o.forms[B.fi][1]; return; }
      const u = t - a.cut; B.pose(u < 0.5 ? Q.done : S.G.back, 12); if (u > 0.55 && !a.up) { a.up = 1; B.fi++; q.kv = null; if (B.o.onForm) B.o.onForm(a.who, B.fi - 1); } if (u > 1.25) a.dur = t;
    }, end(B, a) { const q = B.m.player; if (q.kv && q.kv.hide) q.kv = null; void a; } },
  });
  S.bosses.obelus = Obelus;

  // =====================================================================
  // THE MARK AT THE BOTTOM OF THE PAGE. x and h are where the arms cross; the point's L further down the way it's leaning
  // =====================================================================
  const KD = 0.74, L = 446 * KD, UP = 154 * KD;
  /** a sheet of somebody's writing, some of it struck out */
  const sheet = (x, w, h, sd) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h); for (let i = 0; i < h / 13 - 1; i++) { const a = abs(rnd(i + sd, 3)), n = w * (0.5 + 0.4 * a); line(x, [7, 12 + i * 13, 7 + n, 12 + i * 13], 1.8, 'rgba(70,66,74,0.55)'); if (rnd(i + sd, 8) > 0.35) line(x, [4, 12 + i * 13, 12 + n, 11 + i * 13], 3, RED); } };
  /** all of it, upright, with the crossing at the origin. q: { t, sway: how far the coat's blown, un: 0..1 the mask's off, hot, cut } */
  const mark = (S.bigMark = (x, q) => {
    const t = q.t, w = q.sway || 0; // the coat, hung over the arms like something in a field
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const X = d * (92 - i * 27), a = 0.08 * sin(t * 1.7 + i * 1.3 + d) + w * 0.012 * (1 + i * 0.25) + d * 0.05; x.save(); x.translate(X, 6); x.rotate(a); x.translate(d > 0 ? -26 : -22, 0); const h = 150 + 26 * i + 9 * sin(t * 2 + i); x.beginPath(); x.moveTo(0, 0); x.lineTo(48, 0); x.lineTo(52, h - 12); for (let j = 1; j < 6; j++) x.lineTo(52 - j * 9, h + (j % 2 ? 5 : -9) + rnd(j + i, 4) * 5); x.lineTo(-2, h - 10); x.closePath(); x.save(); x.clip(); sheet(x, 60, h + 12, i * 7 + d * 3); if (i < 2) { x.fillStyle = 'rgba(60,40,40,' + (0.2 - i * 0.07) + ')'; x.fillRect(-6, 0, 70, h + 20); } x.restore(); S.pen(x, 4); x.stroke(); x.restore(); }
    x.save(); x.scale(KD, KD); x.translate(0, 446); K.dagger(x, 1, 0, q.hot ? '#ff5a52' : RED, 8); x.restore(); line(x, [-4, 34, -2, L - 60], 5, 'rgba(255,255,255,0.35)'); line(x, [-70, -8, -30, -10], 4, 'rgba(255,255,255,0.35)');
    // his collar and his tie, for what they're worth
    poly(x, [-40, 26, -52, -6, -20, 26], '#fffdf4', 4); poly(x, [40, 26, 52, -6, 20, 26], '#fffdf4', 4); poly(x, [-7, 34, 7, 34, 11, 92 + 3 * sin(t * 2), 0, 106 + 3 * sin(t * 2), -11, 92 + 3 * sin(t * 2)], INK, 3, INK);
    // black, out of where it was cut
    for (let i = 0; i < 4; i++) { const g = (t * 0.5 + i * 0.27) % 1, X = [-12, 8, -3, 15][i]; line(x, [X, 26, X + 1, 26 + 60 * g], 5 * (1 - g * 0.5), BLACK); disc(x, X + 1, 28 + 60 * g + 90 * g * g, 5 * (1 - g * 0.4), BLACK); }
    const un = q.un || 0; if (un < 1) { x.save(); x.globalAlpha *= 1 - un; x.translate(0, un * 90); x.rotate(0.04 * sin(t * 1.3) + un * 1.2); x.beginPath(); for (let i = 0; i <= 22; i++) { const a = (i / 22) * TAU, k = 1 + 0.03 * rnd(i % 22, 6); x[i ? 'lineTo' : 'moveTo'](cos(a) * 37 * k, sin(a) * 46 * k - 6); } x.closePath(); x.fillStyle = '#ffffff'; x.fill(); S.pen(x, 5); x.stroke(); line(x, [-31, 13, 31, -25], 11, RED); line(x, [6, 6, 20, 26], 5, BLACK); line(x, [-18, -24, -4, -10, -12, 4], 3, BLACK); x.restore(); }
    if (un > 0) { x.save(); x.globalAlpha *= un; disc(x, 0, -6, 38, '#fffef6', 5); disc(x, -12, -12, 5, INK); disc(x, 11, -14, 5.6, INK); S.pen(x, 5); x.beginPath(); x.moveTo(-15, 8); x.quadraticCurveTo(1, 22 - (q.sad || 0) * 18, 17, 5); x.stroke(); x.restore(); }
  });

  S.cast.dagger = S.person({ id: 'dagger', name: 'OBELUS', title: 'The mark at the bottom of the page', kanji: '†', colors: { main: RED, light: '#ffd9d6', dark: '#6b0a10' }, style: { color: INK, colorBack: '#2b2932', glowRGB: '211,16,28', width: 6.2, bodyless: true, sil(ctx, pup, J, c, a) { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(J.hip.x - 26, J.hip.y - 380, 52, 420); ctx.globalAlpha = 1; } }, stats: { hp: 4300, speed: 420, jump: 900, toughness: 1 } });
  S.voices.dagger = Object.assign({}, S.voices.obelus, { size: 34, fill: '#1a1216', col: '#ffffff', edge: RED, blip: ['sine', 82, 0.1, 0.18, 0.02, 0.9], name: 'OBELUS' });

  class Dagger extends S.Boss {
    constructor(f, m, o) {
      super(f, m, o); this.puppet = false; this.h = L + 20; this.rot = 0; this.th = this.h; this.tr = 0; this.kx = 3; this.kh = 6; this.kr = 9; this.sway = 0; this.px = this.x; this.stuck = 0; this.gates = []; this.names = ['The mark at the bottom of the page']; this.top = 470; this.col = RED; this.seg = o.seg || 0; this.until = o.until === undefined ? -1 : o.until; this.wait = 0.9; this.stagCd = 6; this.grow = o.grow ? 0 : 1; if (o.share) f.hp = f.hpGhost = Math.round(f.maxHp * o.share);
    }
    next(until, seg) { this.until = until; this.seg = seg === undefined ? this.seg + 1 : seg; this.over = false; this.wait = 0.7; this.stagT = 0; this.act = null; }
    /** l along it: 0 is where the arms cross, L is the point */
    pt(l) { return { x: this.x - sin(this.rot) * l, y: -this.h + cos(this.rot) * l }; }
    hurts() { if (this.over || this.f.state === 'ko' || this.gone) return []; const c = abs(cos(this.rot)), s = abs(sin(this.rot)), soft = this.stuck > 0 || this.stagT > 0, out = []; for (const l of [0, L * 0.86, L * 0.62, L * 0.36, -UP * 0.6]) { const p = this.pt(l); if (p.y > 60) continue; out.push({ x: p.x, y: p.y, hw: 26 + 34 * s, hh: 26 + 40 * c, k: l === 0 ? (soft ? 1.6 : 1.15) : soft ? 1.15 : 0.9, weak: l === 0 && soft }); } return out; }
    mainHurt() { const l = this.hurts(); return l[1] || l[0] || { x: this.x, y: -60, hw: 1, hh: 1, k: 1 }; }
    get weakFx() { return { x: this.x, y: -this.h }; }
    crown() { return { x: this.x, y: -this.h - UP - 30 }; }
    mouth() { return { x: this.x + 30, y: -this.h - 10 }; }
    /** all of him, and you */
    camera(dt) { const m = this.m, q = m.player, z = 0.8, hw = 640 / z, L1 = m.lim, W = m.arena.width, x0 = L1 ? Math.max(0, L1.x0 - 60) : 0, x1 = L1 ? Math.min(W, L1.x1 + 60) : W, x = q.x * 0.6 + this.x * 0.4; m.cam.follow(x1 - x0 < hw * 2 ? U.clamp((x0 + x1) / 2, hw, W - hw) : U.clamp(x, x0 + hw, x1 - hw), -201 / z, z, 4.5, dt); return true; }
    keep() { const z = zone(this), x = U.clamp(this.x, z.x0 + 70, z.x1 - 70); this.wall = x === this.x ? 0 : 1; this.x = x; }
    onHurt(n) { if (n > 9) { const w = this.hurts()[1] || { x: this.x, y: -80 }; S.fx.splat(w.x, Math.min(-10, w.y), 4, { m: this.m, col: BLACK }); } }
    always(dt) { if (this.grow < 1) this.grow = Math.min(1, this.grow + dt * 1.6); const v = dt > 0 ? (this.x - this.px) / dt : 0; this.px = this.x; this.sway = U.damp(this.sway, U.clamp(-v * 0.05, -46, 46), 6, dt); this.stuck = Math.max(0, this.stuck - dt); }
    drive(dt, x) { if (x !== undefined) this.x = U.damp(this.x, x, this.kx, dt); this.keep(); this.h = U.damp(this.h, this.th, this.kh, dt); this.rot = U.damp(this.rot, this.tr, this.kr, dt); }
    to(h, r, kh, kr) { this.th = h; this.tr = r; this.kh = kh || 6; this.kr = kr || 9; }
    idle(dt, still) { const q = this.P, d = q.x - this.x; if (abs(this.rot) > Math.PI) this.rot -= Math.sign(this.rot) * TAU; this.look(); this.to(L + 26 + 13 * sin(this.t * 2.2), 0.08 * sin(this.t * 1.4) - 0.0002 * d); this.kx = 1.5 + 0.2 * this.seg; this.drive(dt, still ? this.x : q.x - Math.sign(d || 1) * 170); }
    fight(dt) { if (this.f.hp <= this.f.maxHp * this.until) { this.cancel(); this.f.hp = Math.max(1, Math.round(this.f.maxHp * this.until)); this.over = true; return; } super.fight(dt); }
    reel(dt) { this.to(L - 60, 0.32 * this.face + 0.05 * sin(this.t * 9), 7, 6); this.drive(dt); }
    stagger(T) { super.stagger(T || 2); this.trip = false; }
    cancel() { super.cancel(); this.stuck = 0; }
    held(dt) { if (this.act) this.cancel(); this.heldT = 1; const f = this.f; this.x = U.damp(this.x, U.clamp(f.x, 160, this.m.arena.width - 160), 8, dt); this.to(L + 20 + U.clamp(-f.y, 0, 160), 0.2 * sin(this.t * 13), 8, 12); this.h = U.damp(this.h, this.th, 8, dt); this.rot = U.damp(this.rot, this.tr, 12, dt); this.y = 0; }
    rest(dt) { this.t += dt; if (this.always) this.always(dt); if (this.pose1) this.pose1(dt); else { this.to(L + 26 + 13 * sin(this.t * 2.2), 0.06 * sin(this.t * 1.4)); this.kh = 4; this.drive(dt); } this.sync(dt); }
    sync(dt) { this.y = 0; super.sync(dt); }
    dying(dt, t) { const m = this.m; if (t <= dt * 1.5) { m.slow(0.3, 0.9); m.flash('255,255,255', 0.7); m.cam.shake(22); Au().play('ko'); S.fx.splat(this.x, -this.h, 40, { m, col: BLACK, v: 1.4 }); } this.to(L - 40, 0.06 * sin(t * 30) * Math.max(0, 1 - t), 6, 20); this.drive(dt); if (t > 1.4) this.over = true; }
    /** the blade, all the way along: o goes to B.hit. It moves with him */
    edge(o, l0, l1) { const B = this, got = new Set(), n = 5, L1 = []; for (let i = 0; i < n; i++) { const l = U.lerp(l0 === undefined ? L * 0.96 : l0, l1 === undefined ? L * 0.1 : l1, i / (n - 1)), at = { get x() { return B.pt(l).x; }, get y() { return B.pt(l).y; } }, h = this.hit(Object.assign({ at, hw: 40, hh: 24, life: 0.1, dmg: 40, kb: [460, -420], launch: true, heavy: true, stun: 0.45 }, o)); h.lineOf = got; h.onHit = () => { if (got.size) return; got.add(1); for (const z of B.m.hitboxes) if (z.lineOf === got) z.dead = true; }; L1.push(h); } return L1; }
    draw(ctx) {
      if (this.gone) return; const v = this.m.cam.view(); ctx.save(); if (this.f.hitShake > 0) ctx.translate(U.rand(-5, 5), U.rand(-4, 4)); const under = -this.h + L * Math.max(0, cos(this.rot)); if (under > 0) { ctx.beginPath(); ctx.rect(v.x0 - 200, -3000, v.x1 - v.x0 + 400, 3005); ctx.clip(); } else S.fx.blot(ctx, this.x, 4, 70 * U.clamp(1 + under / 500, 0.3, 1), 9, 'rgba(28,27,31,0.18)', 3);
      ctx.translate(this.x, -this.h); ctx.rotate(this.rot); if (this.grow < 1) { const g = U.ease.outBack(this.grow); ctx.scale(g, g); } mark(ctx, { t: this.t, sway: this.sway, un: this.un, sad: this.sad, hot: this.f.pup.flash > 0 }); ctx.restore(); if (this.over2) this.over2(ctx);
    }
    face1(c, x, y) { c.save(); c.translate(x, y + 4); c.scale(0.56, 0.56); mark(c, { t: this.t, un: this.un }); c.restore(); }
  }

  Dagger.prototype.moves = {
    /** up, over your head, and down. It takes some getting out again */
    stab: { dur: 5, w: 3.4, cd: 2.6, rest: 0.3, start(B, a) { a.n = 0; a.t0 = 0; B.warn(0.9, true); Au().play('whoosh', 0.8, 0.5); }, run(B, a, t, dt) {
      const u = t - a.t0, q = B.P, T = a.n ? 0.62 : 0.95; if (u < T) { B.to(L + 330, 0, 9, 14); B.kx = u < T - 0.2 ? 9 : 0; if (u < T - 0.22) a.x = q.x + q.vx * 0.16; B.drive(dt, a.x); if (!a.mk && u > T * 0.35) { a.mk = 1; B.ent({ T: T * 0.65, layer: 'back', draw(ctx) { const k = this.t / (T * 0.65), x = B.x; ctx.globalAlpha = 0.25 + 0.5 * k; ctx.fillStyle = RED; ctx.beginPath(); ctx.ellipse(x, 3, 70 * k + 14, 11, 0, 0, TAU); ctx.fill(); S.pen(ctx, 4, RED); ctx.beginPath(); ctx.ellipse(x, 3, 84, 15, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; } }); } return; }
      if (!a.dn) { B.h -= 3600 * dt; B.rot = 0; if (!a.hb) a.hb = B.hit({ at: { get x() { return B.x; }, get y() { return Math.min(0, B.pt(L).y); } }, oy: -60, hw: 40, hh: 90, life: 0.5, dmg: 46, kb: [420, -520], launch: true, heavy: true, stun: 0.5, once: true }); if (B.h <= L - 96) { B.h = L - 96; a.dn = t; a.hb.dead = true; const m = B.m; m.cam.shake(17); Au().play('quake', 0.9); Au().play('thunk', 1.1, 0.6); S.fx.splat(B.x, -6, 20, { m }); S.fx.scraps(B.x, -10, 14, { m, v: 1.3 }); FX.dust(B.x, 0, 14); for (const d of [-1, 1]) S.inkWave(B.f, d, { x: B.x + d * 50, vx: d * (600 + 40 * B.seg), life: 1.6, dmg: B.hurt(26) }); const more = B.seg > 1 && a.n < (B.seg > 3 ? 2 : 1); a.stay = more ? 0.3 : 1.55; if (!more) B.stuck = a.stay; } return; }
      B.to(L - 96, 0.05 * sin(t * 30) * (sin(t * 5) > 0 ? 1 : 0.2), 20, 30); B.drive(dt); if (t > a.dn + a.stay) { Au().play('snap', 0.6, 0.7); if (B.seg > 1 && a.n < (B.seg > 3 ? 2 : 1)) { a.n++; a.t0 = t; a.dn = 0; a.hb = null; a.mk = 0; B.warn(0.55); a.dur = t + 5; } else a.dur = t; }
    } },
    /** flat along the floor, or flat over your head, from one side to the other. Later on: and back */
    mow: { dur: 4.4, w: 3, cd: 5, rest: 0.5, start(B, a) { const z = zone(B); a.d = B.x < (z.x0 + z.x1) / 2 ? 1 : -1; a.lo = Math.random() < 0.6; a.n = 0; a.t0 = 0; a.set = 0; B.warn(1.0, true); }, run(B, a, t, dt) {
      const z = zone(B), u = t - a.t0, y = a.lo ? 30 : 168, x0 = a.d > 0 ? z.x0 + 60 : z.x1 - 60, x1 = a.d > 0 ? z.x1 - 60 : z.x0 + 60, T = a.n ? 0.75 : 1.05; if (!a.set) { a.set = 1; dashes(B, [z.x0, -y, z.x1, -y], T, 7); }
      if (u < T) { B.to(y, -a.d * Math.PI / 2, 9, 11); B.x = U.damp(B.x, x0 - a.d * 30, 8, dt); B.h = U.damp(B.h, B.th, 9, dt); B.rot = U.damp(B.rot, B.tr, 11, dt); return; }
      if (!a.hb) { a.hb = B.edge({ hw: 48, hh: a.lo ? 20 : 24, life: 2, kbDir: a.d, dmg: 40 }, L * 0.98, -UP * 0.6); Au().play('whoosh', 1.1, 0.7); Au().play('slash', 0.9, 0.6); B.m.cam.shake(6); } B.h = y; B.rot = -a.d * Math.PI / 2; B.x += a.d * (1500 + 60 * B.seg) * dt; if (a.lo && Math.random() < 0.7) FX.dust(B.pt(L).x, 0, 1); if (Math.random() < 0.5) S.fx.scraps(B.x, -y, 1, { m: B.m, air: true, life: 0.9 });
      if ((B.x - x1) * a.d > 0) { for (const h of a.hb) h.dead = true; B.x = x1; a.hb = null; if (a.n < (B.seg > 3 ? 2 : B.seg > 0 ? 1 : 0)) { a.n++; a.t0 = t; a.d *= -1; a.lo = B.seg > 2 ? Math.random() < 0.5 : !a.lo; a.set = 0; B.warn(0.7); a.dur = t + 4; } else a.dur = t; }
    }, end(B, a) { if (a.hb) for (const h of a.hb) h.dead = true; } },
    /** round, and round, and things come off him */
    spin: { dur: 3.1, w: 2.6, cd: 7, rest: 0.7, start(B) { B.warn(0.7, true); Au().play('creak', 0.8, 0.6); }, run(B, a, t, dt) {
      if (t < 0.7) { B.to(300, -0.7 * B.face, 7, 8); B.drive(dt); return; } if (t > 2.6) { B.to(L + 26, Math.round(B.rot / TAU) * TAU, 5, 7); B.drive(dt); if (B.at(a, 2.64)) B.stuck = 0.5; return; }
      B.rot += (a.dir = a.dir || B.face) * dt * 12.5; B.h = U.damp(B.h, 292, 5, dt); B.x = U.damp(B.x, B.P.x, 1.2, dt); B.keep(); a.nx = a.nx || 0.75; if (t > a.nx) { a.nx = t + 0.42; a.r = (a.r || 0) + 0.34; Au().play('swing', 0.7, 0.8); const n = 7 + Math.min(3, B.seg); for (let i = 0; i < n; i++) { const g = (i / n) * TAU + a.r, sp = 400 + 14 * B.seg; B.shot({ x: B.x + cos(g) * 90, y: -B.h + sin(g) * 90, vx: cos(g) * sp, vy: sin(g) * sp, r: 13, life: 2.2, dmg: 20, kb: [240, -260], launch: true, render(ctx, p) { mini(ctx, p.x, p.y, 0.13, Math.atan2(p.vy, p.vx) - Math.PI / 2); }, onDie() {}, onUpdate() {} }); } }
      if (!a.hb || a.hb[0].t > 0.3) a.hb = B.edge({ hw: 34, hh: 34, life: 0.32, dmg: 34, once: true }, L * 0.95, L * 0.2);
    }, end(B, a) { if (a.hb) for (const h of a.hb) h.dead = true; } },
    /** a line of them, right across, and one gap in it */
    rows: { from: 1, dur: 4.6, w: 2.4, cd: 9, rest: 0.4, ok: (B) => B.seg > 0, start(B, a) { a.g = B.P.x; a.n = 0; B.warn(0.5); }, run(B, a, t, dt) { B.to(L + 190, 0.1 * sin(t * 6), 5, 8); B.drive(dt); const N = B.seg > 3 ? 4 : 3; if (a.n < N && t > 0.2 + a.n * 1.15) { a.n++; const z = zone(B), s = Math.random() < 0.5 ? -1 : 1; let g = a.g + s * U.rand(170, 320); if (g < z.x0 + 110 || g > z.x1 - 110) g = a.g - s * U.rand(170, 320); a.g = U.clamp(g, z.x0 + 110, z.x1 - 110); row(B, a.g, 1.0, 184); Au().play('rim', 0.6); } if (a.n >= N && t > 0.2 + N * 1.15 + 0.5) a.dur = t; } },
    /** ruled both ways at once: stand in one of the gaps */
    lattice: { dur: 2.6, w: 2.3, cd: 8, rest: 0.6, ok: (B) => B.seg > 1, start(B, a) { const z = zone(B), n = 5, W = (z.x1 - z.x0) / n, o = Math.random() * W, d = Math.random() < 0.5 ? 1 : -1; a.L = []; for (let i = -2; i < n + 2; i++) { const x = z.x0 + o + i * W; a.L.push([x - d * 380, -760, x + d * 0, 0]); } a.L = a.L.filter((s) => s[2] > z.x0 - 40 && s[2] < z.x1 + 40); if (B.seg > 3) a.L2 = a.L.map((s) => [2 * s[2] - s[0] + W / 2, -760, s[2] + W / 2, 0]); for (const s of a.L) dashes(B, s, 0.95, 6); B.warn(0.95, true); }, run(B, a, t, dt) { B.to(L + 150, 0.3 * sin(t * 3), 6, 7); B.drive(dt); const go = (S1) => { for (const s of S1) S.ruleHit(B, ...s, { dmg: 34, w: 12, th: 15, life: 0.6 }); B.m.cam.shake(9); Au().play('slash', 1, 0.7); }; if (B.at(a, 0.95)) { go(a.L); if (a.L2) for (const s of a.L2) dashes(B, s, 0.8, 6); else a.dur = 1.7; } if (a.L2 && B.at(a, 1.75)) go(a.L2); } },
    /** the coat comes open */
    pages: { dur: 2.2, w: 2.2, min: 0, cd: 6, rest: 0.4, start(B) { B.warn(0.5); }, run(B, a, t, dt) {
      B.to(L + 60, 0.18 * sin(t * 22), 6, 14); B.drive(dt); a.nx = a.nx || 0.5; a.n = a.n || 0; if (t > a.nx && a.n < 5 + Math.min(4, B.seg)) { a.nx = t + 0.17; a.n++; const s = a.n % 2 ? 1 : -1, q = B.P; Au().play('flap', 0.4, 1.3); B.shot({ x: B.x + s * 80, y: -B.h + 60, vx: s * U.rand(240, 420), vy: U.rand(-420, -160), r: 17, life: 3, dmg: 20, kb: [220, -200], sd: a.n, onUpdate(p, d2) { d2 = d2 || 1 / 60; p.age = (p.age || 0) + d2; if (p.age > 0.45 && !p.set) { const g = Math.atan2(q.y - 56 - p.y, q.x - p.x); p.vx = U.damp(p.vx, cos(g) * 560, 4.5, d2); p.vy = U.damp(p.vy, sin(g) * 560, 4.5, d2); if (p.age > 1.05) p.set = 1; } }, onDie(p) { S.fx.scraps(p.x, p.y, 4, { m: B.m, air: true }); }, render(ctx, p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx) + 0.3 * sin((p.age || 0) * 14)); ctx.scale(1, 0.6 + 0.4 * abs(sin((p.age || 0) * 9 + p.sd))); ctx.translate(-20, -15); sheet(ctx, 40, 30, p.sd); S.pen(ctx, 3); ctx.strokeRect(0, 0, 40, 30); ctx.restore(); } }); }
    } },
  };
  S.bosses.dagger = Dagger;
})();
