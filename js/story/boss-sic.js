/* Stick Legends — STORY MODE: [sic]. The Editor's dog. He goes for you until his lead runs out (that's when to hit him), shuts his brackets on you,
   and shouts the last thing somebody said: low ones to jump over, high ones to stay under. Later on he's off the lead.
   o: { lead: { x, y }, leash: how long it is, words: [[text, whose lettering], ...], bolt: he does VOLT's dash, only: he never changes his mind } */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, S = SL.Story, INK = SL.INK, P = SL.P, RED = S.RED, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = SL.Doodle.rnd, { line, disc } = S;
  const Au = () => SL.Audio;
  const Q = (S.sicPoses = {
    prowl: P(1.02, -0.72, 0.34, 0.22, -0.06, 0.34, 0.86, -1.5, -0.24, -1.12), coil: P(1.12, -0.9, -0.42, 0.95, -0.75, 0.85, 1.22, -2.05, 0.3, -1.95), lunge: P(1.34, -1.2, 1.78, 0.06, 1.5, 0.16, -0.55, -0.5, -1.0, -0.3), bite: P(1.0, -0.95, 0.9, 0.9, 0.55, 1.1, 0.7, -0.6, -0.9, -0.4),
    yank: P(-0.55, 0.62, 1.42, 0.5, 1.05, 0.9, 0.95, -0.5, 0.45, -0.95), up: P(0.22, -0.25, 2.72, 0.42, -0.42, 0.95, 0.6, -0.9, -0.5, -0.5), down: P(0.95, -0.45, 0.62, 0.12, -0.95, 0.6, 1.02, -1.32, -0.72, -0.35), upB: P(0.3, -0.2, -0.5, 0.8, 2.7, 0.4, 0.5, -0.7, -0.6, -0.4), downB: P(0.98, -0.5, -0.9, 0.6, 0.7, 0.1, 1.05, -1.2, -0.75, -0.3),
    howl: P(-0.34, -0.62, 1.32, 0.95, -1.2, -0.6, 0.5, -0.8, -0.42, -0.4), clap: P(0.35, -0.2, 1.5, 0.2, 1.42, 0.3, 0.6, -0.8, -0.5, -0.3), shut: P(0.55, -0.1, 1.1, 1.25, 0.95, 1.4, 0.7, -0.95, -0.5, -0.35), sit: P(0.3, 0.1, 0.5, 0.3, 0.3, 0.4, 1.35, -2.3, 1.0, -2.2), heel: P(0.55, 0.5, 0.3, 0.3, 0.0, 0.4, 1.0, -1.75, -0.1, -1.6),
  });

  // ---------------- his brackets, a good deal bigger ----------------
  const half = (ctx, x, sd, h, w, a) => { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, 0); ctx.scale(sd, 1); for (const [W, c] of [[27, INK], [18, RED]]) { S.pen(ctx, W, c); ctx.lineJoin = 'miter'; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(w + (W - 18) / 2, 6); ctx.lineTo(0, 6); ctx.lineTo(0, -h); ctx.lineTo(w + (W - 18) / 2, -h); ctx.stroke(); } ctx.restore(); };
  /** they come up either side of you, and shut */
  const clamp = (S.clampAt = (B, x, T, dmg) => {
    const m = B.m, e = { kind: 'fx', layer: 'front', raw: true, dead: false, t: 0, x, update(dt) {
      this.t += dt; if (m.phase === 'scene') this.dead = true; if (this.t < T * 0.55 && m.player.hp > 0) this.x = U.damp(this.x, m.player.x, 4, dt);
      if (this.t >= T && !this.on) { this.on = true; Au().play('crunch', 0.9); Au().play('clang', 0.7, 0.8); m.cam.shake(9); if (!B.over) B.hit({ at: this, oy: -80, hw: 62, hh: 92, life: 0.1, dmg, kb: [60, -560], launch: true, heavy: true, stun: 0.55, once: true, guardBreak: false }); FX.dust(this.x, 0, 8); } if (this.t > T + 0.45) this.dead = true;
    }, draw(ctx) { const u = this.t / T, g = u < 0.72 ? U.lerp(230, 150, U.ease.out(u / 0.72)) + 6 * sin(this.t * 40) * (u > 0.4 ? 1 : 0) : u < 1 ? U.lerp(150, 24, U.ease.in2((u - 0.72) / 0.28)) : 24, a = Math.min(1, this.t * 7) * U.clamp((T + 0.45 - this.t) * 5, 0, 1), h = 178 * U.ease.outBack(Math.min(1, this.t * 4)); half(ctx, this.x - g, 1, h, 38, a); half(ctx, this.x + g, -1, h, 38, a); } }; m.addEnt(e); Au().play('creak', 0.5, 0.7); return e;
  });

  // ---------------- something somebody said ----------------
  /** it comes at you in their own lettering. y: how high off the floor its middle is */
  const word = (S.wordAt = (B, text, who, x, y, d, sp, dmg) => {
    const m = B.m, v = S.voices[who] || S.voice(who), s = 50, col = v.col && v.fill && v.fill !== '#ffffff' ? v.edge : v.col, font = (v.italic ? 'italic ' : '') + (v.weight || 400) + ' ' + s + 'px ' + (v.font || SL.UI.FONT); const str = '\u201c' + text + '\u201d', X = m.game && m.game.ctx ? m.game.ctx : SL.Game.ctx; X.save(); X.font = font; const w = X.measureText(str).width; X.restore();
    const e = { kind: 'fx', layer: 'front', raw: true, dead: false, t: 0, x: x + d * (w / 2 + 40), y, update(dt) { this.t += dt; this.x += d * sp * Math.min(1, 0.25 + this.t * 2) * dt; if (m.phase === 'scene' || B.over) this.out = (this.out || 0) + dt; if (this.out > 0.2 || this.t > 4) { this.dead = true; if (this.hb) this.hb.dead = true; } }, draw(ctx) { const a = Math.min(1, this.t * 6) * (this.out ? Math.max(0, 1 - this.out * 5) : 1); ctx.save(); ctx.globalAlpha = a; ctx.font = font; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.translate(this.x, this.y + 17); let q = -w / 2; ctx.textAlign = 'left'; for (let i = 0; i < str.length; i++) { const c = str[i], cw = ctx.measureText(c).width, yy = 4 * sin(this.t * 9 - i * 0.7), edge = i === 0 || i === str.length - 1; ctx.lineWidth = 13; ctx.strokeStyle = '#ffffff'; ctx.strokeText(c, q, yy); q += cw; void edge; } q = -w / 2; for (let i = 0; i < str.length; i++) { const c = str[i], cw = ctx.measureText(c).width, yy = 4 * sin(this.t * 9 - i * 0.7), edge = i === 0 || i === str.length - 1; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeText(c, q, yy); ctx.fillStyle = edge ? RED : col; ctx.fillText(c, q, yy); q += cw; } ctx.restore(); ctx.globalAlpha = 1; } };
    m.addEnt(e); e.hb = B.hit({ at: e, oy: 0, hw: w / 2 - 6, hh: 20, life: 4, dmg, kb: [300, -300], launch: true, stun: 0.4, once: true, kbDir: d }); return e;
  });

  class Sic extends S.Boss {
    constructor(f, m, o) { super(f, m, o); const q = this.o; this.gates = q.only ? [] : [0.64, 0.32]; this.names = ['As it was written', 'It has been said before', 'Off the lead']; this.top = 128; this.range = [130, 260]; this.pace = 250; this.turnT = 1.9; this.lead = q.lead || null; this.leash = q.leash || 900; this.free = false; this.gal = 0; this.words = q.words || [['they were right THERE', 'crowd'], ['only a minute', 'crowd'], ['oh', 'mano']]; this.wn = 0; f.pup.fx.lead = this.lead ? { x: this.lead.x, y: this.lead.y, tight: 0 } : null; f.pup.fx.free = false; f.pup.fx.loose = 0; }
    always(dt) { const L = this.f.pup.fx.lead; if (L) { const l = Math.hypot(this.x - L.x, this.y - 90 - L.y); L.tight = U.damp(L.tight, U.clamp((l / this.leash - 0.72) / 0.28, 0, 1), 10, dt); } }
    /** how far he can go that way before it's pulled tight */
    reach(d) { const z = this.m.lim || { x0: 0, x1: this.m.arena.width }; let x = d > 0 ? z.x1 - 50 : z.x0 + 50; if (this.lead && !this.free) { const e = this.lead.x + d * this.leash * 0.98; x = d > 0 ? Math.min(x, e) : Math.max(x, e); } return x; }
    /** on all fours */
    walk(x, sp, dt) {
      const d = x - this.x, s = Math.sign(d) || 1, st = Math.min(Math.abs(d), sp * dt); this.x += s * st; this.keep(); this.gal += dt * (6 + sp * 0.021) * (s === this.face ? 1 : -1); const g = this.gal, T = this.tmp, B0 = Q.prowl; for (let i = 0; i < SL.NP; i++) T[i] = B0[i]; const k = U.clamp(sp / 420, 0.35, 1); T[2] += 0.75 * k * sin(g); T[3] += 0.35 * k * (1 + cos(g)); T[4] += 0.75 * k * sin(g + 1.0); T[5] += 0.35 * k * (1 + cos(g + 1.0)); T[6] += 0.7 * k * sin(g + 3.3); T[7] -= 0.4 * k * (1 + cos(g + 3.3)); T[8] += 0.7 * k * sin(g + 4.2); T[9] -= 0.4 * k * (1 + cos(g + 4.2)); T[0] += 0.12 * k * sin(g * 2); this.pose(T, 28); if (Math.floor(g / 3.14) !== this.gs) { this.gs = Math.floor(g / 3.14); if (sp > 240) FX.dust(this.x, 0, 1); } return Math.abs(d) < 8;
    }
    idle(dt, still) { const t = this.t; this.look(); this.fall(dt); const d = Math.abs(this.d), w = this.range; if (still || (d > w[0] && d < w[1])) { const T = this.tmp; for (let i = 0; i < SL.NP; i++) T[i] = Q.prowl[i]; T[0] += 0.05 * sin(t * 3); T[1] += 0.22 * sin(t * 1.7) * sin(t * 6); T[2] += 0.1 * sin(t * 2.3); T[4] += 0.12 * sin(t * 2.9 + 1); this.pose(T, 9); return; } const s = d < w[0] ? -1 : 1; this.walk(this.x + s * this.face * 100, this.pace * (d > 520 ? 2.2 : 1) * (this.free ? 1.25 : 1), dt); }
    reel(dt, t) { this.pose(t > 0.35 ? Q.heel : Q.prowl, 11); this.f.pup.fx.loose = t > 0.3 ? 1 : 0; }
    say(L, hold) { const r = this.m.run; if (r && L) r.bark('sic', L[0], { as: L[1], hold: hold || 1.6 }); }
    next() { return this.words[this.wn++ % this.words.length]; }
    /** the lead goes tight and takes him off his feet */
    yank(a, t) { a.yk = t; this.vx = -Math.sign(this.x - (this.lead ? this.lead.x : this.x + this.face)) * 380 || -this.face * 380; this.vy = -240; this.air = true; const n = this.f.pup.J.neck; FX.ring(n.x, n.y, { r1: 60, life: 0.3, color: '211,16,28', w: 7, add: false }); Au().play('twang', 1, 0.6); Au().play('snap', 0.7, 0.8); this.m.cam.shake(9); for (const h of this.m.hitboxes) if (h.owner === this.f) h.dead = true; this.f.pup.trailOn = null; }
    turn(n) { this.f.pup.fx.loose = 1; Au().play('screech', 0.8, 0.6); this.m.cam.shake(10); if (n === 3) this.freeing = true; const w = this.words[this.words.length - 1]; if (this.o.turns && this.o.turns[n]) this.say(this.o.turns[n], 2); else this.say(w, 2); }
    turning(dt, t) {
      const u = this.turnT - t, sh = sin(this.t * 60) * 0.1; this.fall(dt); const T = this.tmp; for (let i = 0; i < SL.NP; i++) T[i] = Q.howl[i]; T[1] += sh; T[0] += sh * 0.4; this.pose(T, 14); if (Math.random() < dt * 20) S.fx.splat(this.x + U.rand(-30, 30), -100, 2, { m: this.m, v: 0.8 });
      if (u > 0.9 && !this.boom) { this.boom = 1; Au().play('boom', 0.7, 0.7); FX.ring(this.x, -90, { r0: 30, r1: 260, life: 0.45, color: '211,16,28', w: 12, add: false }); this.hit({ oy: -70, hw: 150, hh: 90, life: 0.1, dmg: 24, kb: [620, -380], launch: true, stun: 0.4 }); if (this.freeing) { this.freeing = false; this.free = true; const L = this.f.pup.fx.lead; this.f.pup.fx.lead = null; Au().play('snap', 1.2, 0.5); this.m.flash('255,255,255', 0.5); if (L) this.m.addEnt({ kind: 'fx', layer: 'back', raw: true, dead: false, t: 0, y0: -100, x0: this.x, update(dt2) { this.t += dt2; if (this.t > 1.4) this.dead = true; }, draw(ctx) { const k = U.ease.out(Math.min(1, this.t / 0.6)), a = U.clamp((1.4 - this.t) * 2, 0, 1); ctx.globalAlpha = a; const X = U.lerp(this.x0, L.x, k * 0.7), Y = U.lerp(this.y0, 0, k * k); for (const [w, c] of [[6.4, INK], [3.6, RED]]) { S.pen(ctx, w, c); ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo((X + L.x) / 2, Math.max(Y, L.y) + 60 * sin(this.t * 14) * (1 - k), L.x, L.y); ctx.stroke(); } ctx.globalAlpha = 1; } }); } } if (t < 0.1) { this.boom = 0; this.f.pup.fx.loose = this.free ? 0.6 : 0; }
    }
    cancel() { super.cancel(); this.f.pup.fx.loose = this.free ? 0.6 : 0; }
  }

  Sic.prototype.moves = {
    /** straight at you, on all fours, mouth first; and if there's more of you than there is lead, he finds that out */
    bite: { dur: 3, w: 3.6, min: 110, rest: 0.45, start(B, a) { B.warn(0.55); a.n = 0; }, run(B, a, t, dt) {
      const T0 = a.t0 || 0, u = t - T0, W = a.n ? 0.34 : 0.56; if (a.yk !== undefined) { B.fall(dt); B.slide(dt, 2.4); B.pose(t - a.yk < 0.55 ? Q.yank : Q.heel, 16); if (t - a.yk > 1.15) a.dur = t; return; }
      if (u < W) { B.pose(Q.coil, 16); if (u < W - 0.14) B.look(); B.slide(dt, 9); B.fall(dt); return; }
      if (!a.go) { a.go = 1; a.d = B.face; a.v = 1180 + 90 * B.lv + (B.free ? 140 : 0); B.vy = -330; a.x0 = B.x; a.end = B.reach(a.d); Au().play('whoosh', 1, 0.8); Au().play('screech', 0.4, 0.8); B.f.pup.trailOn = 'hands'; B.f.ghosting = 0.4; a.hb = B.hit({ ox: 44, oy: -62, hw: 50, hh: 40, life: 0.7, dmg: 38, kb: [430, -330], launch: true, heavy: true, stun: 0.46, once: true, kbDir: a.d }); }
      B.fall(dt, 1500); B.x += a.d * a.v * dt; B.keep(); B.pose(u < W + 0.3 ? Q.lunge : Q.bite, 22); const tight = B.lead && !B.free && (a.end - B.x) * a.d <= 0 && Math.abs(a.end - (a.d > 0 ? (B.m.lim || { x1: 1e9 }).x1 - 50 : (B.m.lim || { x0: -1e9 }).x0 + 50)) > 6; if (tight) { B.x = a.end; B.yank(a, t); a.dur = 9; return; }
      if (u > W + 0.52 || B.wall) { if (a.hb) a.hb.dead = true; B.f.pup.trailOn = null; a.n++; a.go = 0; B.vx = a.d * 260; if (a.n < (B.ph > 1 ? 2 : 1) + (B.free ? 1 : 0)) { a.t0 = t + 0.06; a.dur = t + 2.6; } else { a.t0 = t; a.fin = 1; a.dur = t + 0.34; } } if (a.fin) { a.go = 1; }
    }, end(B, a) { if (a.hb) a.hb.dead = true; B.f.pup.trailOn = null; if (!B.air) B.y = Math.min(0, B.y); } },
    /** left, right, left. They're longer than they ought to be */
    rake: { dur: 1.55, w: 3.4, max: 250, rest: 0.4, start(B) { B.warn(0.42); }, run(B, a, t, dt) {
      const L = B.ph > 1 ? [0.42, 0.66, 0.9, 1.2] : [0.42, 0.7, 1.05]; B.fall(dt); B.slide(dt, 7); const n = L.filter((T) => t >= T).length, nx = L[n]; B.pose(nx !== undefined && (n === 0 || t > L[n - 1] + 0.1) ? (n % 2 ? Q.upB : Q.up) : (n - 1) % 2 ? Q.downB : Q.down, 26); B.f.pup.trailOn = n && nx !== undefined ? 'hands' : null;
      L.forEach((T, i) => { if (!B.at(a, T)) return; const last = i === L.length - 1; B.look(); B.vx = B.face * (last ? 560 : 430); B.hit({ ox: 78, oy: -62, hw: 80, hh: 52, life: 0.1, dmg: last ? 40 : 23, kb: last ? [520, -380] : [170, 0], launch: last, heavy: last, stun: 0.4 }); Au().play('slice', 0.7, 0.8 + i * 0.1); const d = B.face, X = B.x + d * 84; B.ent({ T: 0.2, draw(ctx) { const k = this.t / 0.2; ctx.globalAlpha = 0.85 * (1 - k); for (let c = -1; c <= 1; c++) { S.pen(ctx, 6 * (1 - k) + 1, RED); ctx.beginPath(); const s = i % 2 ? -1 : 1; ctx.moveTo(X - d * 50 + c * 16, -64 - s * 56); ctx.quadraticCurveTo(X + d * 40 + c * 18, -70, X + d * 6 + c * 16, -64 + s * 58); ctx.stroke(); } ctx.globalAlpha = 1; } }); });
    } },
    /** [ you ] */
    clamp: { dur: 1.75, w: 2.6, cd: 3.4, rest: 0.4, start(B) { B.warn(0.8, true); }, run(B, a, t, dt) {
      B.fall(dt); B.slide(dt, 8); B.look(); B.pose(t < 0.82 ? Q.clap : Q.shut, t < 0.82 ? 10 : 34); B.f.pup.fx.loose = t < 0.82 ? 0.5 + 0.5 * sin(t * 40) : 0; if (B.at(a, 0.08)) a.c = clamp(B, B.P.x, 0.86, 44); if (B.ph > 1 && B.at(a, 0.75)) { clamp(B, B.P.x + B.P.vx * 0.3, 0.86, 44); a.dur = 2.3; } if (B.free && B.at(a, 1.3)) { clamp(B, B.P.x, 0.86, 44); a.dur = 2.8; }
    }, end(B) { B.f.pup.fx.loose = B.free ? 0.6 : 0; } },
    /** the last thing somebody said: low (over it), high (don't jump) */
    quote: { dur: 1.9, w: 2.6, min: 180, cd: 4, rest: 0.45, start(B, a) { B.warn(0.6); a.lo = Math.random() < 0.6; }, run(B, a, t, dt) {
      B.fall(dt); B.slide(dt, 8); B.pose(t < 0.55 ? Q.coil : Q.howl, 16); B.f.pup.fx.loose = t > 0.5 && t < 1.4 ? 1 : 0; if (t < 0.5) B.look(); const n = B.ph > 1 ? 2 : 1; for (let i = 0; i < n; i++) if (B.at(a, 0.6 + i * 0.62)) { const w = B.next(), lo = i ? !a.lo : a.lo, d = B.face; word(B, w[0], w[1], B.x + d * 20, lo ? -30 : -146, d, 560 + 50 * B.lv + 30 * i, 34); Au().play('screech', 0.5, 0.9 + 0.2 * i); B.m.cam.shake(5); } if (n > 1) a.dur = 2.3;
    }, end(B) { B.f.pup.fx.loose = B.free ? 0.6 : 0; } },
    /** up, and down on top of you with both hands */
    pounce: { dur: 1.9, w: 2.2, min: 150, max: 620, cd: 3, rest: 0.6, start(B) { B.warn(0.5); }, run(B, a, t, dt) {
      if (t < 0.5) { B.pose(Q.coil, 16); B.look(); B.slide(dt, 9); return; } if (B.at(a, 0.5)) { a.x0 = B.x; a.d = B.face; const e = B.reach(a.d); a.x1 = a.d > 0 ? Math.min(e, B.P.x + B.P.vx * 0.2 - 30) : Math.max(e, B.P.x + B.P.vx * 0.2 + 30); Au().play('jump', 0.9, 0.7); B.mark(a.x1 + a.d * 40, 90, 0.62); B.f.ghosting = 0.5; }
      if (t < 1.12) { const k = (t - 0.5) / 0.62; B.x = U.lerp(a.x0, a.x1, k); B.y = -250 * sin(Math.PI * k); B.air = true; B.pose(k < 0.6 ? Q.up : Q.lunge, 14); return; } if (!a.dn) { a.dn = 1; B.y = 0; B.air = false; B.vy = 0; B.m.cam.shake(12); Au().play('rock', 0.9); FX.dust(B.x, 0, 12); B.hit({ ox: 40, oy: -44, hw: 92, hh: 48, life: 0.1, dmg: 44, kb: [400, -520], launch: true, heavy: true, stun: 0.5 }); if (B.ph > 1) for (const d of [-1, 1]) S.inkWave(B.f, d, { x: B.x + d * 90, dmg: B.hurt(24) }); } B.pose(Q.down, 26);
    }, end(B) { if (B.y < 0) B.air = true; } },
    /** he remembers somebody who used to do this */
    bolt: { from: 2, dur: 2.6, w: 3, cd: 5.5, rest: 0.8, ok: (B) => !!B.o.bolt, start(B, a) { B.warn(0.7, true); B.say(B.o.bolt, 1.3); a.n = 0; a.nx = 0.72; }, run(B, a, t, dt) {
      const Y = '255,214,60', m = B.m, N = 3 + (B.free ? 1 : 0) + Math.max(0, B.lv); B.fall(dt); if (t < 0.72) { B.pose(Q.coil, 16); B.look(); B.f.pup.glow = 1; if (Math.random() < dt * 40) FX.sparks(B.x + U.rand(-30, 30), -U.rand(20, 110), 2, Y); if (B.at(a, 0.4)) { a.to = B.P.x; } return; }
      if (a.n < N && t >= a.nx) { a.n++; a.nx = t + 0.36; const z = m.lim || { x0: 0, x1: m.arena.width }, x0 = B.x, d = Math.sign(B.P.x - B.x) || 1; let x1 = U.clamp(B.P.x + d * 230, z.x0 + 60, z.x1 - 60); B.f.facing = d; B.x = x1; B.keep(); B.f.pup.resetRoot = true; B.inv = 0.1; Au().play('zap', 0.9); Au().play('thunder', 0.35, 1.4); m.cam.shake(6); const pts = []; for (let i = 0; i <= 9; i++) pts.push(U.lerp(x0, x1, i / 9), -62 + (i && i < 9 ? rnd(i + a.n * 7, 5) * 38 : 0)); m.addEnt({ kind: 'fx', layer: 'front', raw: true, dead: false, t: 0, update(dt2) { this.t += dt2; if (this.t > 0.3) this.dead = true; }, draw(ctx) { const k = 1 - this.t / 0.3; ctx.globalAlpha = k; line(ctx, pts, 20 * k, 'rgba(' + Y + ',0.55)'); line(ctx, pts, 11 * k + 2, INK); line(ctx, pts, 6 * k + 1.4, '#fff3a8'); ctx.globalAlpha = 1; } }); const w = Math.abs(x1 - x0) / 2; B.hit({ at: { x: (x0 + x1) / 2, y: 0 }, oy: -60, hw: Math.max(40, w), hh: 40, life: 0.08, dmg: 26, kb: [240, -280], launch: a.n === N, stun: 0.34, element: 'lightning', kbDir: d }); if (a.n < N) m.addEnt({ kind: 'fx', layer: 'back', raw: true, dead: false, t: 0, update(dt2) { this.t += dt2; if (this.t > 0.28 || m.phase === 'scene') this.dead = true; }, draw(ctx) { ctx.globalAlpha = 0.5; S.pen(ctx, 4, RED); ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(B.x, -62); ctx.lineTo(B.P.x, -62); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; } }); }
      B.pose(t < a.nx - 0.2 ? Q.lunge : Q.coil, 26); if (a.n >= N) a.dur = Math.min(a.dur, a.nx + 0.3);
    }, end(B) { B.f.pup.glow = 0; } },
  };
  S.bosses.sic = Sic; void disc; void TAU;
})();
