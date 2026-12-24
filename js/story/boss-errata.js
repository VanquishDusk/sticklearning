/* Stick Legends — STORY MODE: ERRATA. A pair of shears as long as she is, and everything she cuts she does something with.
   She snips (twice, then three times); throws them and stands there cold till they come back; cuts out the bit of the page you're on and pastes it
   on your head; folds a sheet up, snips it, and sends it along the floor hand in hand. Later: the names of everybody she's struck, one at a time,
   and right across the page from one side to the other. She can't bear the cold: anybody who can put ice down (o.frost: whose job that is) can
   have her stuck in it, if you get her to come after you across it.
   o: { frost: an ally's id, turns: { 2: line, 3: line }, names: [ids] } */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, S = SL.Story, K = S.art, INK = SL.INK, P = SL.P, RED = S.RED, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, PAPER = '#fffdf4', { poly, line, disc } = S;
  const Au = () => SL.Audio;
  const Q = (S.shearPoses = {
    wide: P(-0.12, -0.06, 1.25, 0.35, 1.0, 0.75, 0.42, -0.42, -0.42, -0.12), shut: P(0.44, -0.16, 1.5, 0.06, 1.2, 0.5, 0.98, -0.92, -0.76, -0.1), wind: P(-0.35, 0.2, -1.25, 0.5, 0.9, 0.7, 0.5, -0.6, -0.5, -0.15), thrown: P(0.42, 0.0, 1.75, 0.05, -0.9, 0.5, 0.88, -0.84, -0.72, -0.1),
    fold: P(0.2, 0.32, 1.1, 1.35, 0.9, 1.5, 0.16, -0.1, -0.16, -0.06), spread: P(-0.1, -0.08, 1.62, 0.0, -1.42, -0.1, 0.32, -0.22, -0.32, -0.1), up: P(-0.2, -0.3, 2.6, 0.25, 2.3, 0.4, 0.32, -0.24, -0.36, -0.12), duck: P(0.55, -0.1, 0.3, 0.6, 0.1, 0.8, 1.15, -1.8, -0.1, -1.4),
    hang: P(-0.1, 0.25, 0.9, 0.3, 0.7, 0.5, 1.0, -1.7, 0.7, -1.6), plunge: P(0.35, 0.1, 0.55, 0.05, 0.4, 0.2, 0.7, -1.5, 0.3, -1.3), stuck: P(0.75, 0.15, 0.62, 0.15, 0.45, 0.35, 1.0, -1.2, -0.4, -0.65), tug: P(0.35, 0.3, 0.9, 0.1, 0.75, 0.3, 0.8, -1.0, -0.55, -0.4), spin: P(0.02, 0.0, 1.55, 0.0, -1.55, 0.0, 0.24, -0.34, -0.24, -0.34),
  });

  // ---------------- things made out of paper ----------------
  /** one of a string of paper dolls, X along the floor. They've got plaits */
  const doll = (S.doll = (x, X, s, sw, o) => {
    o = o || {}; x.save(); x.translate(X, 0); x.scale(s, 1); const arm = (a) => { line(x, a, 7, INK); line(x, a, 4, PAPER); }; for (const d of [-1, 1]) { arm([d * 5, -47, d * 30, -38 + sw * d * 5]); arm([d * 6, -15, d * 6 + sw * 6, -1]); }
    poly(x, [-18, -13, -7, -53, 7, -53, 18, -13], PAPER, 2.8); line(x, [-13, -20, 13, -20], 1.6, 'rgba(28,27,31,0.35)'); for (const d of [-1, 1]) arm([d * 10, -68, d * 17, -46 + sw * 2]); disc(x, 0, -67, 12.6, PAPER, 2.8); disc(x, -4, -67, 1.7, INK); disc(x, 4.4, -67, 1.7, INK); if (o.red) line(x, [-9, -62, 9, -72], 3, RED); x.restore();
  });
  /** a string of them, hand in hand, off along the floor */
  class Dolls {
    constructor(B, x, d, n, v) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.B = B; this.d = d; this.n = n; this.v = v; this.x = x; this.t = 0; this.w = 0.12; this.hb = B.hit({ at: this, oy: -36, hw: 20, hh: 38, life: 8, dmg: 30, kb: [330, -430], launch: true, stun: 0.44, once: true, kbDir: d }); }
    get len() { return this.n * 58 * this.w; }
    get mid() { return this.x - (this.d * this.len) / 2; }
    update(dt) { this.t += dt; const B = this.B, m = B.m, z = m.lim || { x0: 0, x1: m.arena.width }; this.w = U.damp(this.w, 1, 6, dt); if (this.t > 0.32) this.x += this.d * this.v * dt; const h = this.hb; h.ox = -(this.d * this.len) / 2; h.hw = Math.max(18, this.len / 2 - 12); if (Math.random() < dt * 6) Au().play('flap', 0.12, 1.5); const out = this.d > 0 ? this.x - this.len > z.x1 : this.x + this.len < z.x0; if (out || B.over || m.phase === 'scene') { this.dead = h.dead = true; if (!out) S.fx.scraps(this.mid, -40, 14, { m }); } }
    draw(ctx) { const w = this.w, k = Math.min(1, this.t * 6), z = this.B.m.lim; ctx.save(); if (z) { ctx.beginPath(); ctx.rect(z.x0 - 40, -300, z.x1 - z.x0 + 80, 340); ctx.clip(); } ctx.globalAlpha = k; for (let i = 0; i < this.n; i++) { const X = this.x - this.d * (i + 0.5) * 58 * w, b = this.t > 0.32 ? Math.abs(sin(this.t * 11 + i * Math.PI)) * 6 : 0; ctx.save(); ctx.translate(0, -b); doll(ctx, X, w, sin(this.t * 11 + i * Math.PI), { red: i % 2 }); ctx.restore(); } ctx.restore(); }
  }

  /** a dotted line round a bit of the page: it follows you, it stops, it's cut out. And then it's pasted back somewhere else */
  const W = 176, H = 196;
  class Box {
    constructor(B, T, dmg) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.B = B; this.T = T; this.dmg = dmg; this.t = 0; this.pic = null; const q = B.P; this.x = q.x; this.y = Math.min(q.y - 62, -H / 2 + 12); this.px = this.x; this.py = this.y; this.r = 0; this.hole = 0; const box = this; B.m.addEnt({ kind: 'fx', layer: 'back', raw: true, dead: false, t: 0, update(dt) { if (box.pic) box.hole += dt; if (box.hole > 2.4 || (box.dead && !box.pic)) this.dead = true; }, draw: (ctx) => this.gap(ctx) }); }
    update(dt) {
      const B = this.B, m = B.m, q = B.P; this.t += dt; const u = this.t - this.T; if (u < 0 && (B.over || m.phase === 'scene')) { this.dead = true; return; } if (this.t < this.T * 0.58) { this.x = U.damp(this.x, q.x, 11, dt); this.y = U.damp(this.y, Math.min(q.y - 62, -H / 2 + 12), 11, dt); this.px = this.x; this.py = this.y; } else if (!this.lock) { this.lock = 1; Au().play('tick', 0.8, 0.8); }
      if (u >= 0 && !this.cut) { this.cut = 1; Au().play('slice', 0.9, 1.1); Au().play('clang', 0.4, 1.5); m.cam.shake(6); if (!B.over) B.hit({ at: { x: this.x, y: 0 }, oy: this.y, hw: W / 2 - 10, hh: H / 2 - 8, life: 0.09, dmg: this.dmg, kb: [260, -480], launch: true, heavy: true, stun: 0.46, once: true }); S.fx.scraps(this.x, this.y - H / 2, 6, { m }); }
      if (u > 0.05 && u < 0.92) { const k = U.ease.inOut(Math.min(1, u / 0.6)); if (u < 0.78) this.tx = U.damp(this.tx === undefined ? this.x : this.tx, U.clamp(q.x + q.vx * 0.12, m.lim ? m.lim.x0 + 60 : 0, m.lim ? m.lim.x1 - 60 : 1e5), 9, dt); this.px = U.lerp(this.x, this.tx, k); this.py = U.lerp(this.y, -390, k); this.r = 0.16 * sin(u * 7) * (1 - k * 0.6); if (u >= 0.78 && !this.mk) { this.mk = 1; B.mark(this.px, W / 2, 0.42); } }
      if (u >= 0.92 && !this.down) { this.py += 2600 * dt * Math.min(1, 0.3 + (u - 0.92) * 6); this.r = U.damp(this.r, 0, 16, dt); if (this.py >= -H / 2 + 6) { this.py = -H / 2 + 6; this.down = u; Au().play('thunk', 1, 0.7); Au().play('land', 0.8, 0.8); m.cam.shake(8); FX.dust(this.px, 0, 9); if (!B.over && m.phase === 'fight') B.hit({ at: { x: this.px, y: 0 }, oy: -H / 2, hw: W / 2 - 6, hh: H / 2, life: 0.09, dmg: Math.round(this.dmg * 0.75), kb: [320, -300], launch: true, stun: 0.4, once: true }); } } if (this.down && u > this.down + 0.7) this.dead = true;
    }
    /** what's left behind it: nothing at all, with a dotted line round it */
    gap(ctx) { const h = this.hole; if (!this.pic || h > 2.4) return; ctx.save(); ctx.globalAlpha = U.clamp((2.4 - h) * 2.4, 0, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(this.x - W / 2, this.y - H / 2, W, H); ctx.setLineDash([11, 9]); S.pen(ctx, 3, INK); ctx.strokeRect(this.x - W / 2, this.y - H / 2, W, H); ctx.restore(); }
    draw(ctx) {
      const u = this.t - this.T, x = this.x, y = this.y; if (u < 0) {
        const k = this.t / this.T, L = this.lock; ctx.save(); ctx.globalAlpha = Math.min(1, this.t * 8); for (const [w, c] of [[7, '#ffffff'], [3.6, L ? RED : INK]]) { S.pen(ctx, w, c); ctx.setLineDash([14, 10]); ctx.lineDashOffset = -this.t * 90; ctx.strokeRect(x - W / 2, y - H / 2, W, H); } ctx.setLineDash([]); if (L) { ctx.fillStyle = 'rgba(211,16,28,' + 0.16 * (0.5 + 0.5 * sin(this.t * 34)) + ')'; ctx.fillRect(x - W / 2, y - H / 2, W, H); }
        // the shears going round it, so that you know how long you've got
        const p = k * 2 * (W + H); let sx, sy, a; if (p < W) { sx = x - W / 2 + p; sy = y - H / 2; a = 0; } else if (p < W + H) { sx = x + W / 2; sy = y - H / 2 + p - W; a = Math.PI / 2; } else if (p < 2 * W + H) { sx = x + W / 2 - (p - W - H); sy = y + H / 2; a = Math.PI; } else { sx = x - W / 2; sy = y + H / 2 - (p - 2 * W - H); a = -Math.PI / 2; } S.shears(ctx, sx, sy, a, 0.46, 0.5 + 0.5 * sin(this.t * 40)); ctx.restore(); return;
      }
      if (!this.pic) { const q = ctx.getTransform(), c = document.createElement('canvas'), pw = q.a * W, ph = q.d * H; c.width = Math.max(2, Math.round(pw)); c.height = Math.max(2, Math.round(ph)); try { c.getContext('2d').drawImage(ctx.canvas, q.a * (x - W / 2) + q.e, q.d * (y - H / 2) + q.f, pw, ph, 0, 0, c.width, c.height); } catch (e) { /* off the edge of the screen */ } this.pic = c; }
      const a = this.down ? U.clamp((this.down + 0.7 - u) * 3, 0, 1) : 1; ctx.save(); ctx.globalAlpha = a; ctx.translate(this.px, this.py); ctx.rotate(this.r); ctx.fillStyle = 'rgba(28,27,31,0.28)'; ctx.fillRect(-W / 2 + 7, -H / 2 + 9, W + 4, H + 4); ctx.fillStyle = '#ffffff'; ctx.fillRect(-W / 2 - 5, -H / 2 - 5, W + 10, H + 10); ctx.drawImage(this.pic, -W / 2, -H / 2, W, H); S.pen(ctx, 3, INK); ctx.strokeRect(-W / 2 - 5, -H / 2 - 5, W + 10, H + 10); ctx.restore();
    }
  }

  /** the page has been cut from one side to the other, and the bottom of it's slipped */
  const slip = (S.slip = (m, x0, y0, x1, y1, o) => {
    o = Object.assign({ d: 30, life: 0.8 }, o); m.addEnt({ kind: 'fx', layer: 'front', raw: true, dead: false, t: 0, update(dt) { this.t += dt; if (this.t > o.life) this.dead = true; }, draw(ctx) {
      const e = o.life - 0.22, k = this.t < e ? U.ease.outBack(Math.min(1, this.t / 0.13)) : 1 - U.ease.in2(Math.min(1, (this.t - e) / 0.22)), q = ctx.getTransform(), A = [q.a * x0 + q.c * y0 + q.e, q.b * x0 + q.d * y0 + q.f], B = [q.a * x1 + q.c * y1 + q.e, q.b * x1 + q.d * y1 + q.f], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, far = 6000, s = o.d * q.a * k, nx = ux > 0 ? -uy : uy, ny = Math.abs(ux);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(A[0] - ux * far, A[1] - uy * far); ctx.lineTo(A[0] + ux * far, A[1] + uy * far); ctx.lineTo(A[0] + ux * far + nx * far, A[1] + uy * far + ny * far); ctx.lineTo(A[0] - ux * far + nx * far, A[1] - uy * far + ny * far); ctx.closePath(); ctx.save(); ctx.clip(); ctx.drawImage(ctx.canvas, ux * s + nx * 3 * k, uy * s + ny * 3 * k); ctx.restore(); ctx.lineCap = 'butt'; for (const [w, c] of [[9 * k, 'rgba(28,27,31,0.55)'], [6 * k, '#ffffff']]) { ctx.lineWidth = Math.max(0.01, w * q.a); ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(A[0] - ux * far, A[1] - uy * far); ctx.lineTo(A[0] + ux * far, A[1] + uy * far); ctx.stroke(); } ctx.restore();
    } });
  });

  /** a strip of paper with somebody on it */
  const tag = (S.nameTag = (x, id, X, Y, a, s, red) => { const d = S.def(id), nm = d ? d.name : String(id).toUpperCase(); x.save(); x.translate(X, Y); x.rotate(a); x.scale(s, s); x.font = '700 24px ' + S.FONTS.TYPE; const w = x.measureText(nm).width; poly(x, [-w / 2 - 14, -17, w / 2 + 12, -18, w / 2 + 15, 15, -w / 2 - 12, 17], PAPER, 3.2); x.textAlign = 'center'; x.fillStyle = d ? d.colors.main : INK; x.fillText(nm, 0, 8); if (red > 0) line(x, [-w / 2 - 6, 3, -w / 2 - 6 + (w + 12) * red, -3], 4.4, RED); x.restore(); return w; });

  /** the shears, on their way out and on their way back */
  class Toss {
    constructor(B, o) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.B = B; Object.assign(this, { T: 1.2, R: 640, lo: true }, o); this.t = 0; this.a = 0; this.y1 = this.lo ? -30 : -128; this.y2 = this.back ? (this.lo ? -128 : -30) : this.y1; const z = B.m.lim || { x0: 0, x1: B.m.arena.width }; this.x = this.x0 = B.x + this.d * 60; this.xf = U.clamp(this.x0 + this.d * this.R, z.x0 + 40, z.x1 - 40); this.y = -76; this.leg = 0; B.out = this; this.go(); }
    go() { const B = this.B; if (this.hb) this.hb.dead = true; this.hb = B.hit({ at: this, oy: 0, hw: 58, hh: 25, life: 5, dmg: 34, kb: [360, -340], launch: true, stun: 0.42, once: true, kbDir: this.leg ? -this.d : this.d }); }
    update(dt) {
      const B = this.B; this.t += dt; this.a += this.d * 23 * dt; const u = this.t / this.T; if (B.over || B.m.phase === 'scene') { this.dead = this.hb.dead = true; B.out = null; return; } if (this.home) this.t += dt * 1.4; if (u < 0.5) { const k = U.ease.out(u * 2); this.x = U.lerp(this.x0, this.xf, k); this.y = U.lerp(-76, this.y1, Math.min(1, u * 9)); } else { if (!this.leg) { this.leg = 1; this.go(); } const k = U.ease.in2(Math.min(1, (u - 0.5) * 2)); this.x = U.lerp(this.xf, B.x + B.face * 36, k); this.y = U.lerp(U.lerp(this.y1, this.y2, Math.min(1, (u - 0.5) * 7)), B.y - 76, k * k * k * k); } if (Math.random() < dt * 26) S.fx.scraps(this.x, this.y, 1, { m: B.m, life: 0.8, air: true }); if (Math.floor(this.t * 9) !== this.w) { this.w = Math.floor(this.t * 9); Au().play('whirr', 0.22, 1.2); } if (u >= 1) { this.dead = this.hb.dead = true; B.out = null; B.s = 0.9; B.ts = 0.1; Au().play('clang', 0.7, 1.4); if (B.act && B.act.id === 'toss') B.act.back = 1; }
    }
    draw(ctx) { ctx.save(); ctx.globalAlpha = 0.5; S.pen(ctx, 3, '#ffffff'); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(this.x, this.y, 74 - i * 9, this.a + i * 2.1, this.a + i * 2.1 + 1.1); ctx.stroke(); } ctx.globalAlpha = 1; S.shears(ctx, this.x, this.y, this.a, 1.1, 0.8); ctx.restore(); }
  }

  // ---------------- somebody on your side has put some ice down ----------------
  class Frost {
    constructor(B, x) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.B = B; this.x = x; this.t = 0; this.T = 8; Au().play('ice', 0.7, 0.8); FX.iceBurst(x, -4, 12, 300, 0.6); }
    update(dt) { this.t += dt; const B = this.B; if (this.t > this.T || B.over || B.trans > 0 || B.m.phase === 'scene') { this.dead = true; return; } if (this.t > 0.35 && B.m.phase === 'fight' && Math.abs(B.x - this.x) < 84 && B.y > -40 && !(B.stagT > 0)) { this.dead = true; B.freeze(); } }
    draw(ctx) { const k = U.ease.outBack(Math.min(1, this.t * 3)), a = U.clamp((this.T - this.t) * 2, 0, 1) * (this.t > this.T - 2 ? 0.65 + 0.35 * sin(this.t * 14) : 1), x = this.x; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(190,232,252,0.85)'; ctx.beginPath(); ctx.ellipse(x, 4, 98 * k, 13, 0, 0, TAU); ctx.fill(); S.pen(ctx, 3.4, '#24507f'); ctx.stroke(); for (let i = 0; i < 7; i++) { const X = x - 84 * k + i * 28 * k, h = (14 + 12 * Math.abs(SL.Doodle.rnd(i, 4))) * k; K.shape(ctx, [X - 9, 5, X + SL.Doodle.rnd(i, 7) * 6, -h, X + 9, 5], '#dff4fe', 2.4, '#24507f'); } S.pen(ctx, 3, '#ffffff'); const p = (this.t * 1.3) % 1; ctx.globalAlpha = a * (1 - p) * 0.8; ctx.beginPath(); ctx.ellipse(x, 2, 98 + 34 * p, 13 + 7 * p, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
  }

  class Errata extends S.Boss {
    constructor(f, m, o) { super(f, m, o); this.gates = [0.66, 0.33]; this.names = ['Corrections', 'Cut and paste', 'Errors in the errata']; this.top = 128; this.range = [140, 300]; this.pace = 230; this.turnT = 2.5; this.col = '#6a4a9a'; this.a = 0.5; this.ta = 0.5; this.ka = 12; this.s = 0.1; this.ts = 0.1; this.ks = 14; this.big = 1; this.bigT = 1; this.out = null; this.iceT = 0; this.frostT = 7; this.snipT = 1.4; this.who = this.o.names || ['volt', 'mano', 'tempo', 'somni', 'glyph', 'superior', 'maren', 'rumble', 'juko', 'grudu']; this.wn = 0; }
    /** which way the shears point (0 ahead, down is more), and how wide they're open */
    aim(a, k) { this.ta = a; this.ka = k || 14; }
    open(v, k) { this.ts = v; this.ks = k || 16; }
    always(dt) {
      const f = this.f, F = f.pup.fx, m = this.m; this.a = U.damp(this.a, this.ta, this.ka, dt); this.s = U.damp(this.s, this.ts, this.ks, dt); this.big = U.damp(this.big, this.bigT, 5, dt); F.shA = f.facing > 0 ? this.a : Math.PI - this.a; F.snip = U.clamp(this.s, 0, 1.15); F.shS = this.big; F.noshears = !!this.out || !!this.bare; this.iceT = Math.max(0, this.iceT - dt);
      const ally = this.o.frost && m.phase === 'fight' && !this.over && !(this.trans > 0) && m.fighters.find((e) => e.side === 0 && e !== m.player && e.def.id === this.o.frost && e.hp > 0 && e.state !== 'ko'); if (ally && !(this.stagT > 0)) { this.frostT -= dt; if (this.frostT <= 0) { this.frostT = 13; const z = m.lim || { x0: 0, x1: m.arena.width }; m.addEnt(new Frost(this, U.clamp(ally.x + ally.facing * 70, z.x0 + 150, z.x1 - 150))); if (m.run && !this.told) { this.told = 1; m.run.bark(this.o.frost, '...There. She hates that.', { hold: 2.6 }); } } }
    }
    /** she's walked onto it */
    freeze() { this.cancel(); this.iceT = 2.7; this.stagCd = 7; const f = this.f; this.stagT = 2.7; this.air = false; this.y = 0; this.vy = 0; this.vx = 0; FX.iceBurst(this.x, -30, 30, 620, 0.9); FX.ring(this.x, -60, { r0: 20, r1: 190, life: 0.4, color: '190,232,252', w: 11, add: false }); FX.text(this.x, -186, 'COLD!', '#dff4fe', 46); Au().play('freeze', 1); Au().play('ice', 1, 0.7); this.m.cam.shake(10); f.pup.flash = 0.12; if (this.onCold) this.onCold(); }
    stagger(T) { super.stagger(T || 1.9); }
    reel(dt, t) { this.open(0.7, 9); this.aim(1.15, 8); this.vx = 0; const J = S.G.hugs, T = this.tmp; for (let i = 0; i < SL.NP; i++) T[i] = J[i]; T[0] += 0.05 * sin(this.t * 52); T[1] += 0.05 * sin(this.t * 47 + 1); this.pose(this.iceT > 0 || t > 0.35 ? T : S.shearPoses.wide, 14); if (this.iceT > 0 && Math.random() < dt * 9) FX.add({ type: 'glow', x: this.x + this.face * 18, y: this.y - 104, vx: this.face * 40, vy: -20, size: 15, life: 0.7, color: '225,240,252', add: false, alpha: 0.6 }); if (t <= dt * 1.5 && this.iceT > 0) { this.iceT = 0; FX.iceBurst(this.x, -40, 16, 420, 0.6); Au().play('shatter', 0.7); } }
    cancel() { super.cancel(); if (this.out) this.out.home = 1; this.bare = 0; this.y = Math.min(0, this.y); }
    hurts() { const L = super.hurts(); if (L[0] && (this.out || this.wedged)) { L[0].k = 1.25; L[0].weak = !!this.wedged; } return L; }
    onHurt(n) { if (n > 12) S.fx.scraps(this.x, this.y - 70, 2, { m: this.m, air: true }); }
    idle(dt, still) { this.snipT -= dt; if (this.snipT <= 0) { this.snipT = U.rand(1.1, 2.4); this.s = 0.75; Au().play('slice', 0.14, 1.9); } this.open(0.08, 16); this.aim(0.42 + 0.06 * sin(this.t * 2), 10); super.idle(dt, still || !!this.out); }
    /** a flash of the two blades meeting */
    glint(x, y, a, l) { this.ent({ T: 0.17, draw(ctx) { const k = this.t / 0.17; ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(x, y); ctx.rotate(a); for (const g of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-l, g * 46 * (1 - k)); ctx.quadraticCurveTo(0, g * 22 * (1 - k), l, 0); ctx.quadraticCurveTo(0, g * 6 * (1 - k), -l, g * 30 * (1 - k)); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); } S.pen(ctx, 2.6, INK); ctx.setLineDash([9, 8]); ctx.beginPath(); ctx.moveTo(-l, 0); ctx.lineTo(l * (0.4 + 0.8 * k), 0); ctx.stroke(); ctx.restore(); } }); }
    clip(last, oy) { const d = this.face; this.s = 1; this.open(0, 70); this.hit({ ox: 98 * this.big, oy, hw: 74 * this.big, hh: 40, life: 0.1, dmg: last ? 44 : 27, kb: last ? [540, -370] : [190, 0], launch: last, heavy: last, stun: 0.42 }); this.glint(this.x + d * 104 * this.big, this.y + oy, d > 0 ? this.a : Math.PI - this.a, 80 * this.big); Au().play('slice', 0.9, last ? 0.8 : 1.05); Au().play('clang', 0.35, last ? 1.2 : 1.6); if (last) this.m.cam.shake(5); }

    // ---- when she thinks better of it ----
    turn(n) { this.bigT = n > 2 ? 1.34 : 1.12; this.done1 = 0; const A = this.m.as; if (A && A.coldT !== undefined) A.coldT = n > 2 ? 1 : 0.55; const L = this.o.turns && this.o.turns[n]; if (L && this.m.run) this.m.run.bark('errata', L, { hold: 2.4 }); Au().play('creak', 0.8, 0.6); if (this.out) this.out.home = 1; this.y = 0; this.vy = 0; this.air = false; }
    turning(dt, left) {
      const u = this.turnT - left, z = this.m.lim || { x0: 0, x1: this.m.arena.width }; this.fall(dt); if (u < 1.25) { this.pose(Q.up, 9); this.aim(-1.45, 9); this.open(1, 7); if (Math.random() < dt * 26) S.fx.scraps(this.x + U.rand(-120, 120), -U.rand(120, 260), 1, { m: this.m, air: true }); return; } this.pose(u < 1.7 ? Q.shut : Q.wide, 20); this.aim(0, 20);
      if (!this.done1) { this.done1 = 1; this.s = 1; this.open(0, 60); const up = this.ph > 2, a = up ? -40 : -210, b = up ? -250 : -70; slip(this.m, z.x0, a, z.x1, b, { d: 46, life: 1.1 }); Au().play('slice', 1.2, 0.6); Au().play('clang', 1, 0.8); Au().play('taiko', 0.8); this.m.cam.shake(15); this.m.flash('255,255,255', 0.5); for (let i = 0; i < 6; i++) S.fx.scraps(U.lerp(z.x0, z.x1, (i + 0.5) / 6), U.lerp(a, b, (i + 0.5) / 6), 8, { m: this.m, air: true, v: 1.2 }); this.hit({ oy: -70, hw: 130, hh: 80, life: 0.1, dmg: 16, kb: [620, -360], launch: true, stun: 0.36 }); }
    }
    // ---- and when there's nothing left to correct ----
    dying(dt, t) {
      const m = this.m; if (t <= dt * 1.5) { m.slow(0.3, 0.9); m.flash('255,255,255', 0.7); m.cam.shake(18); Au().play('ko'); if (this.out) this.out.dead = true; this.out = null; this.bare = 1; S.fx.scraps(this.x, -70, 26, { m, v: 1.3 }); const x0 = this.x + this.face * 40, x1 = U.clamp(this.x - this.face * 210, 120, m.arena.width - 120); m.addEnt((this.lost = { kind: 'fx', layer: 'back', raw: true, dead: false, t: 0, x: x0, update(dt2) { this.t += dt2; if (this.t >= 1 && !this.in) { this.in = 1; Au().play('thunk', 1); m.cam.shake(6); FX.dust(x1, 0, 6); } }, draw(ctx) { const k = Math.min(1, this.t), X = U.lerp(x0, x1, k), Y = U.lerp(-80, -74, k) - 330 * sin(Math.PI * k), w = this.in ? 0.12 * sin(this.t * 30) * Math.max(0, 1.6 - this.t) : 0; S.shears(ctx, X, Y, k < 1 ? k * 14 + 0.4 : Math.PI / 2 + 0.1 + w, 1.2, k < 1 ? 0.6 : 0.2); } })); }
      this.fall(dt); this.pose(t < 0.5 ? S.G.shock : S.G.knees, 9); if (t > 1.7) this.over = true;
    }
    over2(ctx) {
      if (this.iceT <= 0) return; const x = this.x, k = Math.min(1, (2.7 - this.iceT) * 9), top = -84, sh = 1.4 * sin(this.t * 60) * (this.iceT < 0.7 ? 1 : 0); ctx.save(); ctx.translate(sh, 0); ctx.globalAlpha = Math.min(1, k); K.shape(ctx, [x - 54 * k, 5, x - 62 * k, -40, x - 42, top + 14, x - 24, top, x - 6, top + 14, x + 14, top - 6, x + 36, top + 12, x + 56 * k, -46, x + 66 * k, 5], 'rgba(150,208,242,0.72)', 4, '#16305f'); K.shape(ctx, [x - 54 * k, 5, x - 62 * k, -40, x - 42, top + 14, x - 24, top, x - 32, 5], 'rgba(228,246,255,0.65)', 0); line(ctx, [x + 20, top + 14, x + 32, -36, x + 24, 0], 2.4, 'rgba(255,255,255,0.85)'); ctx.restore();
    }
  }

  Errata.prototype.moves = {
    /** snip, snip */
    snip: { dur: 2.4, w: 3.8, max: 350, rest: 0.38, start(B, a) { a.L = [0.46, 0.84, 1.18].slice(0, B.ph > 1 ? 3 : 2); a.dur = a.L[a.L.length - 1] + 0.6; B.warn(0.46); }, run(B, a, t, dt) {
      B.fall(dt); B.slide(dt, 5.5); const n = a.L.filter((T) => t >= T).length, nx = a.L[n], back = nx !== undefined && (!n || t > a.L[n - 1] + 0.13); if (back && t < nx - 0.08) B.look(); if (back) B.open(1, 13); B.aim(n % 2 ? 0.2 : -0.12, 16); B.pose(back ? Q.wide : Q.shut, 22); a.L.forEach((T, i) => { if (!B.at(a, T)) return; const last = i === a.L.length - 1; B.vx = B.face * (last ? 880 : 690); B.clip(last, i % 2 ? -46 : -72); });
    } },
    /** out, and back. She's got nothing to hold on to till it's back */
    toss: { dur: 4, w: 2.7, min: 190, cd: 4.5, rest: 0.4, ok: (B) => !B.out, start(B, a) { B.warn(0.52); a.lo = Math.random() < 0.6; }, run(B, a, t, dt) {
      B.fall(dt); B.slide(dt, 8); if (t < 0.52) { B.look(); B.pose(Q.wind, 14); B.aim(a.lo ? 2.7 : -2.6, 14); B.open(0.9, 12); return; } if (B.at(a, 0.52)) { B.pose(Q.thrown, 200); B.m.addEnt(new Toss(B, { d: B.face, lo: a.lo, back: B.ph > 1, R: 680, T: B.ph > 2 ? 1.05 : 1.2 })); Au().play('whoosh', 1, 0.9); } if (!a.back) { B.pose(t < 0.75 ? Q.thrown : S.G.hugs, t < 0.75 ? 20 : 8); return; } if (!a.fin) { a.fin = t; B.look(); } B.pose(Q.wide, 18); if (t > a.fin + 0.28) { if (B.ph > 2 && !a.again && Math.random() < 0.6) { a.again = 1; a.back = 0; a.fin = 0; a.t = 0.2; a.lo = !a.lo; B.warn(0.32); } else a.dur = t; }
    } },
    /** folded four times, two snips, and shake it out */
    dolls: { dur: 2.2, w: 2.3, min: 120, cd: 7.5, rest: 0.4, start(B) { B.warn(0.9); B.bare = 1; }, run(B, a, t, dt) {
      B.fall(dt); B.slide(dt, 8); if (t < 0.9) { B.look(); B.pose(Q.fold, 12); for (const T of [0.2, 0.42, 0.64]) if (B.at(a, T)) { Au().play('slice', 0.45, 1.6); S.fx.scraps(B.x + B.face * 26, -84, 3, { m: B.m }); } return; } B.pose(Q.spread, 24); if (B.at(a, 0.9)) { const d = B.face, z = B.m.lim || { x0: 0, x1: B.m.arena.width }; Au().play('flap', 0.9, 0.8); B.m.addEnt(new Dolls(B, B.x + d * 34, d, 3 + B.ph, 440)); if (B.ph > 1) { const e = d > 0 ? z.x1 : z.x0; B.later = { t: 0.55, x: e, d: -d }; } if (B.onDolls) B.onDolls(); } if (B.later && (B.later.t -= dt) <= 0) { const L = B.later; B.later = null; Au().play('flap', 0.7, 0.9); B.m.addEnt(new Dolls(B, L.x, L.d, 2 + B.ph, 440)); }
    }, end(B) { B.bare = 0; B.later = null; B.s = 0.8; } },
    /** [ - - - - ] */
    cutout: { dur: 2.2, w: 2.9, cd: 4.6, rest: 0.55, start(B, a) { a.N = B.ph; B.warn(0.85, true); }, run(B, a, t, dt) {
      B.fall(dt); B.slide(dt, 8); B.look(); B.pose(t < 1.0 + (a.N - 1) * 0.6 ? Q.up : Q.wide, 10); B.aim(-0.9 + 0.3 * sin(t * 9), 10); B.open(0.5 + 0.5 * sin(t * 22), 22); for (let i = 0; i < a.N; i++) if (B.at(a, 0.12 + i * 0.62)) B.m.addEnt(new Box(B, 0.86, 40)); a.dur = 1.5 + (a.N - 1) * 0.62;
    } },
    /** straight up, and down on top of you with both points. They stick */
    leap: { dur: 3, w: 2.5, min: 110, max: 760, cd: 3.4, rest: 0.3, start(B) { B.warn(0.5); }, run(B, a, t, dt) {
      const z = B.m.lim || { x0: 0, x1: B.m.arena.width }; if (t < 0.46) { B.pose(Q.duck, 16); B.look(); B.aim(1.0, 12); B.open(0.2); return; } if (B.at(a, 0.46)) { a.x0 = B.x; Au().play('jump', 0.9, 0.8); FX.dust(B.x, 0, 8); }
      if (t < 1.08) { const k = (t - 0.46) / 0.62; if (k < 0.85) a.x1 = U.clamp(B.P.x + B.P.vx * 0.1, z.x0 + 70, z.x1 - 70); B.x = U.lerp(a.x0, a.x1, U.ease.inOut(k)); B.y = -330 * U.ease.out(k); B.air = B.float = true; B.pose(Q.hang, 12); B.aim(1.5, 12); B.open(1, 9); B.look(B.x + (a.x1 > a.x0 ? 90 : -90)); if (k > 0.72 && !a.mk) { a.mk = 1; B.mark(a.x1, 62, 0.34); } return; }
      if (!a.dn) { B.pose(Q.plunge, 24); B.y += 2500 * dt; if (B.y >= 0) { a.dn = t; B.y = 0; B.air = B.float = false; B.vy = 0; B.s = 1; B.open(0, 60); B.m.cam.shake(12); Au().play('slice', 1, 0.7); Au().play('thunk', 1, 0.8); FX.dust(B.x, 0, 12); B.hit({ oy: -46, ox: 0, hw: 66, hh: 60, life: 0.1, dmg: 46, kb: [380, -560], launch: true, heavy: true, stun: 0.5 }); for (const d of [-1, 1]) S.inkWave(B.f, d, { x: B.x + d * 60, vx: d * (560 + 50 * B.lv), life: 0.55 + 0.25 * B.ph, dmg: B.hurt(24) }); B.wedged = 1; } return; }
      B.aim(1.5, 30); const u = t - a.dn, L = [0.95, 0.8, 0.62][B.ph - 1]; B.pose(sin(u * 17) > 0 ? Q.stuck : Q.tug, 16); if (Math.floor(u * 6) !== a.c) { a.c = Math.floor(u * 6); Au().play('creak', 0.25, 1.5); } if (u > L) { B.wedged = 0; Au().play('clang', 0.6, 1.3); a.dur = t; }
    }, end(B) { B.wedged = 0; B.air = B.float = false; if (B.y < 0) B.vy = 0; } },
    /** everybody she's struck so far, one at a time */
    names: { dur: 3.2, from: 2, w: 2.7, min: 150, cd: 6, rest: 0.45, start(B, a) { B.warn(0.75); a.n = 5 + B.ph + B.lv; a.k = 0; a.ids = []; for (let i = 0; i < a.n; i++) a.ids.push(B.who[B.wn++ % B.who.length]); const A = a; B.ent({ T: 9, A, layer: 'front', update(dt) { this.t += dt; if (B.act !== A) this.dead = true; }, draw(ctx) { for (let i = A.k; i < A.n; i++) { const p = B.fan(A, i), g = U.ease.outBack(U.clamp((A.t - 0.1 - i * 0.05) * 4, 0, 1)); if (g > 0) tag(ctx, A.ids[i], U.lerp(B.x, p.x, g), U.lerp(B.y - 90, p.y, g), p.a, 0.86 * g, U.clamp((A.t - 0.35 - i * 0.05) * 5, 0, 1)); } } }); if (B.onNames) B.onNames(); }, run(B, a, t, dt) {
      B.fall(dt); B.slide(dt, 8); B.look(); B.pose(t < 0.8 ? Q.fold : S.G.point, 12); B.aim(0.2, 10); B.open(0.2 + 0.2 * sin(t * 20)); const nx = 0.8 + a.k * 0.19; if (a.k < a.n && t >= nx) { const p = B.fan(a, a.k), q = B.P, id = a.ids[a.k], an = Math.atan2(q.y - 58 - p.y, q.x + q.vx * 0.12 - p.x), v = 860 + 70 * B.lv; a.k++; Au().play('whoosh', 0.45, 1.4); B.shot({ x: p.x, y: p.y, vx: cos(an) * v, vy: sin(an) * v, r: 19, life: 1.7, dmg: 22, kb: [220, -160], stun: 0.32, onUpdate() {}, onDie(o) { S.fx.scraps(o.x, o.y, 5, { m: B.m }); Au().play('flap', 0.3, 1.4); }, render(ctx, o) { const fl = Math.cos(an) < 0; tag(ctx, id, o.x, o.y, fl ? an + Math.PI : an, 0.86, 1); } }); } if (a.k >= a.n && !a.e) { a.e = 1; a.dur = t + 0.35; }
    } },
    /** from one side of the page to the other */
    strip: { dur: 2.7, from: 2, w: 2.3, cd: 7, rest: 0.5, start(B, a) { const z = B.m.lim || { x0: 0, x1: B.m.arena.width }; a.z = z; a.L = [Math.random() < 0.5]; if (B.ph > 2) a.L.push(!a.L[0]); const y = (l) => (l ? [-6, -250] : [-250, -6]); a.y = a.L.map(y); B.warn(0.95, true); a.y.forEach((q, i) => B.ent({ T: 0.95 + i * 0.7, A: a, layer: 'front', update(dt) { this.t += dt; if (this.t > this.T || B.act !== this.A) this.dead = true; }, draw(ctx) { const u = U.clamp((this.t - i * 0.7) / 0.95, 0, 1); if (u <= 0) return; ctx.save(); for (const [w, c] of [[8, '#ffffff'], [4, RED]]) { S.pen(ctx, w, c); ctx.setLineDash([20, 15]); ctx.beginPath(); ctx.moveTo(z.x0, q[0]); ctx.lineTo(z.x1, q[1]); ctx.stroke(); } ctx.setLineDash([]); const X = U.lerp(z.x0, z.x0 + 90, u), a1 = Math.atan2(q[1] - q[0], z.x1 - z.x0); S.shears(ctx, X, U.lerp(q[0], q[1], (X - z.x0) / (z.x1 - z.x0)), a1, 0.9, 0.5 + 0.5 * sin(this.t * 30)); ctx.restore(); } })); }, run(B, a, t, dt) {
      B.fall(dt); B.slide(dt, 8); B.pose(t < 0.9 ? Q.up : Q.shut, 13); B.aim(t < 0.9 ? -1.3 : 0, 14); B.open(t < 0.9 ? 1 : 0, t < 0.9 ? 8 : 50); a.y.forEach((q, i) => { if (!B.at(a, 0.95 + i * 0.7)) return; const z = a.z; B.s = 1; S.ruleHit(B, z.x0, q[0], z.x1, q[1], { dmg: 40, w: 6, th: 21, life: 0.3 }); slip(B.m, z.x0, q[0], z.x1, q[1], { d: i ? -34 : 34, life: 0.62 }); Au().play('slice', 1.1, 0.75); B.m.cam.shake(9); }); a.dur = 1.6 + (a.y.length - 1) * 0.7;
    } },
    /** all of it, then */
    whirl: { dur: 3.4, from: 3, w: 2.6, cd: 9, rest: 1.25, start(B, a) { B.warn(0.7, true); a.nx = 0.72; a.r = 0; }, run(B, a, t, dt) {
      B.fall(dt); if (t < 0.7) { B.look(); B.pose(Q.wind, 12); B.open(1, 10); B.aim(2.7, 12); return; } if (t < 2.75) { const sp = 330 + 60 * Math.min(1, t - 0.7) + 40 * B.lv, d = Math.sign(B.P.x - B.x) || 1; B.vx = U.damp(B.vx, d * sp, 2.4, dt); B.x += B.vx * dt; B.keep(); a.r += dt * 17; B.f.facing = sin(a.r) > 0 ? 1 : -1; B.pose(Q.spin, 30); B.a = B.ta = 0.05 * sin(a.r * 2); B.open(0.6 + 0.4 * sin(t * 30), 30); if (Math.random() < dt * 40) S.fx.scraps(B.x + U.rand(-90, 90), -U.rand(30, 120), 1, { m: B.m, air: true, v: 1.2 }); if (t >= a.nx) { a.nx = t + 0.2; B.hit({ ox: 0, oy: -66, hw: 142, hh: 42, life: 0.1, dmg: 15, kb: [160, -60], stun: 0.3 }); Au().play('slice', 0.4, 1.2); Au().play('whoosh', 0.4, 1.1); } return; }
      if (!a.sp) { a.sp = 1; B.look(); B.hit({ ox: 0, oy: -66, hw: 150, hh: 50, life: 0.1, dmg: 34, kb: [560, -420], launch: true, heavy: true, stun: 0.45 }); } B.slide(dt, 5); B.pose(S.G.brace || Q.stuck, 10); B.aim(1.2, 10); B.open(0.4);
    } },
  };
  Errata.prototype.fan = function (a, i) { const u = a.n > 1 ? i / (a.n - 1) - 0.5 : 0, an = -Math.PI / 2 + u * 2.7, R = 128 + (i % 2) * 34; return { x: this.x + cos(an) * R * 1.25, y: this.y - 92 + sin(an) * R + 5 * sin(this.t * 3 + i), a: u * 0.5 }; };
  S.bosses.errata = Errata;
})();
