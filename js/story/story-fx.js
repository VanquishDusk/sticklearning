/* Stick Legends — STORY MODE, part 5: what ink does. Being crossed out, and the hole it leaves; puddles, splashes, scraps, the margin closing in. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, S = SL.Story, INK = SL.INK, TAU = Math.PI * 2, RED = S.RED, Dd = SL.Doodle, rnd = Dd.rnd;
  const Au = () => SL.Audio;
  const X = (S.fx = {});

  // ---------------- loose ink: drops in the air, and where they land. One of these to a stage ----------------
  class Ink {
    constructor() { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.d = []; this.s = []; this.air = { kind: 'fx', layer: 'front', raw: true, dead: false, update() {}, draw: (c) => this.drops(c) }; }
    add(x, y, vx, vy, r, col) { if (this.d.length < 260) this.d.push({ x, y, vx, vy, r, col, z: U.rand(-1, 9), t: 0 }); }
    update(dt, m) {
      for (const p of this.d) { p.t += dt; p.vy += 1800 * dt; p.vx *= 1 - 0.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > p.z && p.vy > 0 && !(m.pitAt && m.pitAt(p.x))) { p.dead = true; if (p.r > 1.8) this.s.push({ x: p.x, y: p.z, r: p.r * U.rand(1.6, 3), col: p.col, t: 0 }); } else if (p.y > 500) p.dead = true; }
      if (this.d.length) this.d = this.d.filter((p) => !p.dead); if (this.s.length > 150) this.s.splice(0, this.s.length - 150); for (const s of this.s) s.t += dt; while (this.s.length && this.s[0].t > 16) this.s.shift();
    }
    draw(ctx) { for (const s of this.s) { ctx.globalAlpha = U.clamp((16 - s.t) / 3, 0, 1); ctx.fillStyle = s.col; ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, Math.max(1, s.r * 0.3), 0, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
    drops(ctx) { ctx.lineCap = 'round'; for (const p of this.d) { ctx.strokeStyle = p.col; ctx.lineWidth = p.r * 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.022 + 0.01, p.y - p.vy * 0.022); ctx.stroke(); } }
  }
  const here = () => { const s = SL.Game.scene; return s && s.match; };
  X.pool = (m) => { m = m || here(); if (!m) return null; if (!m.inkFx) { m.inkFx = new Ink(); m.ents.push(m.inkFx, m.inkFx.air); } return m.inkFx; };
  /** ink flies. dir: -1 | 0 | 1 */
  X.splat = function (x, y, n, o) { o = o || {}; const P = X.pool(o.m), c = o.col || RED, v = o.v || 1; if (!P) return; for (let i = 0; i < n; i++) { const a = o.dir ? U.rand(-1.0, 0.4) : U.rand(-Math.PI, 0), s = U.rand(120, 720) * v; P.add(x + U.rand(-8, 8), y + U.rand(-8, 8), Math.cos(a) * s * (o.dir || 1), Math.sin(a) * s - 80, U.rand(1.6, 5.2) * (Math.random() < 0.15 ? 1.7 : 1), Array.isArray(c) ? U.pick(c) : c); } };
  /** a puddle opens, and shuts again */
  X.puddle = function (m, x, y, life, w, col) { m.addEnt({ kind: 'fx', layer: 'back', raw: true, dead: false, t: 0, update(dt) { this.t += dt; if (this.t > life) this.dead = true; }, draw(ctx) { const k = Math.min(1, this.t / 0.16, (life - this.t) / 0.24); blot(ctx, x, y + 3, w * U.ease.out(Math.max(0, k)), w * 0.2 * k, col || RED, Math.round(x)); } }); };
  /** a blob with a wandering edge */
  function blot(ctx, x, y, rx, ry, col, sd, t) { if (rx < 1) return; ctx.fillStyle = col; ctx.beginPath(); const n = 14; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, k = 1 + 0.16 * rnd((i % n) * 3 + sd, 7) + (t ? 0.05 * Math.sin(t * 3 + i * 2) : 0), px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.fill(); }
  X.blot = blot;

  // ---------------- bits of paper ----------------
  X.scraps = function (x, y, n, o) {
    o = o || {}; const m = o.m || here(); if (!m) return; const L = []; for (let i = 0; i < n; i++) L.push({ x: x + U.rand(-14, 14), y: y + U.rand(-30, 30), vx: U.rand(-260, 260) * (o.v || 1) + (o.vx || 0), vy: U.rand(-420, -60) * (o.v || 1), a: U.rand(0, TAU), va: U.rand(-6, 6), s: U.rand(5, 13) * (o.s || 1), w: U.rand(0, 6), c: U.pick(o.col || ['#ffffff', '#fbf8f1', '#efe9da']) });
    const life = o.life || 2.4; m.addEnt({ kind: 'fx', layer: 'front', raw: true, dead: false, t: 0, update(dt) { this.t += dt; if (this.t > life) this.dead = true; for (const p of L) { p.vy += 420 * dt; p.vx *= 1 - 1.7 * dt; if (p.vy > 120) p.vy = 120; p.x += (p.vx + Math.sin(this.t * 4 + p.w) * 60) * dt; p.y += p.vy * dt; if (p.y > -2 && !o.air) { p.y = -2; p.vx = p.va = 0; } else p.a += p.va * dt; } }, draw(ctx) { ctx.globalAlpha = U.clamp((life - this.t) / 0.6, 0, 1); ctx.strokeStyle = 'rgba(28,27,31,0.55)'; ctx.lineWidth = 1.3; for (const p of L) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(this.t * 5 + p.w))); ctx.fillStyle = p.c; ctx.beginPath(); ctx.moveTo(-p.s, -p.s * 0.6); ctx.lineTo(p.s * 0.8, -p.s * 0.7); ctx.lineTo(p.s, p.s * 0.5); ctx.lineTo(-p.s * 0.6, p.s * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.globalAlpha = 1; } });
  };

  // ---------------- a red line ----------------
  /** ruled across the world from (x0, y0) to (x1, y1). o: { w, grow: seconds to draw it, life, col } */
  X.rule = function (m, x0, y0, x1, y1, o) {
    o = Object.assign({ w: 9, grow: 0.09, life: 0.7, col: RED }, o); return m.addEnt({ kind: 'fx', layer: 'front', raw: true, dead: false, t: 0, update(dt) { this.t += dt; if (this.t > o.life) this.dead = true; }, draw(ctx) {
      const k = U.clamp(this.t / o.grow, 0, 1), a = U.clamp((o.life - this.t) / 0.25, 0, 1), X1 = U.lerp(x0, x1, k), Y1 = U.lerp(y0, y1, k), n = 5, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1; ctx.globalAlpha = a; ctx.strokeStyle = o.col; ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = o.w; ctx.beginPath(); ctx.moveTo(x0, y0); for (let i = 1; i <= n; i++) { const u = i / n, j = i < n ? rnd(i + x0, 3) * 2.2 : 0; ctx.lineTo(U.lerp(x0, X1, u) + (nx / l) * j, U.lerp(y0, Y1, u) + (ny / l) * j); } ctx.stroke(); ctx.globalAlpha = 1; } });
  };

  // ---------------- what's left where somebody was ----------------
  /** a hole in the page, the shape of whoever was cut out of it */
  class Hole {
    constructor(def, J, o) { if (!J.up) { const dx = J.head.x - J.neck.x, dy = J.head.y - J.neck.y, l = Math.hypot(dx, dy) || 1, f = J.facing || 1; J.up = { x: dx / l, y: dy / l }; J.fw = { x: -J.up.y * f, y: J.up.x * f }; } this.kind = 'fx'; this.layer = (o && o.layer) || 'back'; this.raw = true; this.dead = false; this.def = def; this.J = J; this.t = 0; this.k = 1; this.sd = Math.random() * 99; this.pup = { style: def.style, def, fx: {}, t: 0, flash: 0, J }; Object.assign(this, o); }
    update(dt) { this.t += dt; if (this.shut) { this.k -= dt / this.shut; if (this.k <= 0) this.dead = true; } }
    draw(ctx) {
      const J = this.J, w = (this.def.style.width || 6) + 5, k = this.k, sil = this.def.style.sil, b = (Dd.boil() % 2) * 0.6; ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); ctx.lineJoin = ctx.lineCap = 'round';
      if (sil) { ctx.save(); ctx.shadowColor = 'rgba(28,27,31,0.55)'; ctx.shadowBlur = 4; sil(ctx, this.pup, J, '#ffffff', 1); ctx.restore(); } else { SL.drawSil(ctx, J, 'rgba(120,112,108,0.9)', w + 4.5 + b, k < 1 ? k : 1, false); SL.drawSil(ctx, J, '#ffffff', w, 1, false); }
      ctx.restore();
    }
  }
  X.Hole = Hole;
  /** the two halves of somebody, coming away along the cut */
  class Halves {
    constructor(pup, cx, cy, ang, o) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.p = pup; this.cx = cx; this.cy = cy; this.a = ang; this.t = 0; this.o = o || {}; this.w = 0; }
    update(dt) { this.t += dt; if (this.t > 2.1) this.dead = true; }
    draw(ctx) {
      const t = this.t, T = Math.max(0, t - 0.34), nx = -Math.sin(this.a), ny = Math.cos(this.a), white = U.clamp(t / 0.3, 0, 1); for (const sg of [-1, 1]) {
        const s = Math.min(1, T * 2.6), sep = 5 * white + 26 * U.ease.out(s) + T * 14, r = sg * T * 0.35, fall = sg < 0 ? T * T * 90 : T * T * 160, a = U.clamp((1.9 - t) / 0.7, 0, 1); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.translate(this.cx + nx * sg * sep, this.cy + ny * sg * sep * 0.4 + fall); ctx.rotate(r); ctx.translate(-this.cx, -this.cy);
        ctx.translate(this.cx, this.cy); ctx.rotate(this.a); ctx.beginPath(); if (sg > 0) ctx.rect(-400, 0, 800, 400); else ctx.rect(-400, -400, 800, 400); ctx.clip(); ctx.rotate(-this.a); ctx.translate(-this.cx, -this.cy); const p = this.p, al = p.alpha; p.alpha = a; p.draw(ctx); if (white > 0) p.draw(ctx, { sil: '#ffffff', alpha: a * (0.25 + 0.55 * white) }); p.alpha = al; ctx.restore();
      }
    }
  }
  /** cross somebody out, now. o: { ang, hole: false to leave nothing, quiet } */
  X.cut = function (m, who, o) {
    o = o || {}; const p = who.pup, J = p.J, cx = (J.hip.x + J.neck.x) / 2, cy = (J.hip.y + J.neck.y) / 2, a = o.ang === undefined ? U.pick([-0.5, 0.42, -0.36]) : o.ang, L = o.len || 170; const h = new Hole(who.def, SL.snapJ(J), { layer: 'back' }); if (o.hole !== false) m.ents.push(h); m.ents.push(new Halves(p, cx, cy, a, o)); X.rule(m, cx - Math.cos(a) * L, cy - Math.sin(a) * L, cx + Math.cos(a) * L, cy + Math.sin(a) * L, { w: o.w || 10, life: 0.9 });
    if (!o.quiet) { m.flash('255,255,255', 0.5); m.hitstop = Math.max(m.hitstop, 0.12); m.cam.shake(9); Au().play('slash', 1.1, 0.75); Au().play('taiko', 0.8); } else Au().play('slash', 0.5, 0.9); X.splat(cx, cy, o.quiet ? 5 : 14, { m, col: o.col || RED }); X.scraps(cx, cy, o.quiet ? 5 : 12, { m }); if (who.hide) who.hide(); return h;
  };
  /** in a scene: it takes a moment, and then there's nobody there */
  S.Run.prototype.crossOut = function* (id, o) { o = o || {}; const a = typeof id === 'string' ? this.a(id) : id; if (this.skipping) { a.hide(); if (o.hole !== false) this.match.ents.push(new Hole(a.def, SL.snapJ(a.pup.J), {})); return; } X.cut(this.match, a, o); yield* this.wait(o.t === undefined ? 1.15 : o.t); };
  /** somebody comes back: the hole fills in, and there they are */
  X.fill = function (m, h) { h.shut = 0.5; m.ents.push({ kind: 'fx', layer: 'front', raw: true, dead: false, t: 0, update(dt) { this.t += dt; if (this.t > 0.6) this.dead = true; }, draw(ctx) { SL.drawSil(ctx, h.J, h.def.style.color || INK, (h.def.style.width || 6) + 9 * (1 - this.t / 0.6), U.clamp(this.t * 3, 0, 1) * U.clamp((0.6 - this.t) * 5, 0, 1), false); } }); };

  // ---------------- the margin: the page running out ----------------
  /** everything behind the red line is blank. o: { x, v: how fast it comes, dir: 1 (it chases you to the right) | -1 } */
  class Margin {
    constructor(m, o) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.m = m; this.x = o.x; this.v = o.v; this.dir = o.dir || 1; this.t = 0; this.hurtT = 0; this.near = 0; this.pull = o.pull === undefined ? 620 : o.pull; this.rip = []; }
    update(dt) {
      this.t += dt; const m = this.m, q = m.player; if (m.phase !== 'fight' && !this.always) return; const gap = (q.x - this.x) * this.dir; let v = this.v * (0.85 + 0.15 * Math.sin(this.t * 2.1)); if (gap > this.pull) v += (gap - this.pull) * 1.6; this.x += this.dir * v * dt; this.hurtT -= dt; this.near = U.clamp(1 - gap / 420, 0, 1);
      if (Math.random() < dt * 22) X.scraps(this.x, -U.rand(20, 460), 1, { m, vx: this.dir * 160, life: 1.2, air: true }); if (gap < 14 && this.hurtT <= 0 && q.hp > 0 && m.phase === 'fight') { this.hurtT = 0.7; const d = Math.round(q.maxHp * [0.07, 0.1, 0.13][m.lv + 1]); q.interrupt(); q.takeHit({ dmg: d, kb: [780, -520], launch: true, stun: 0.3, kbDir: this.dir, x: this.x, unblockable: true, force: true, element: q.def.element }, m.nobody, q.x, q.y - 60); m.flash('255,255,255', 0.6); Au().play('slash', 0.8); }
      for (const e of m.foes()) if ((e.x - this.x) * this.dir < 0 && !e.isBoss) { e.hp = 0; X.cut(m, { pup: e.pup, def: e.def }, { quiet: true, hole: false }); e.kv = { hide: true }; e.byYou = 0; }
    }
    draw(ctx, m) {
      const v = m.cam.view(), d = this.dir, y0 = v.y0 - 40, y1 = v.y1 + 40, edge = d > 0 ? v.x0 - 60 : v.x1 + 60, st = 34, k = Dd.boil(); if ((this.x - edge) * d < 0) return; const at = (y, o) => this.x + d * (rnd(Math.floor(y / st) * 3 + Math.floor(this.x / 90), 4) * 15 + rnd(y, k) * 2.4 + o);
      ctx.beginPath(); ctx.moveTo(edge, y0); for (let y = Math.floor(y0 / st) * st; y <= y1 + st; y += st) ctx.lineTo(at(y, 0), y); ctx.lineTo(edge, y1 + st); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = 'rgba(28,27,31,0.35)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); for (let y = Math.floor(y0 / st) * st, i = 0; y <= y1 + st; y += st, i++) { const X0 = at(y, -34); if (i) ctx.lineTo(X0, y); else ctx.moveTo(X0, y); } ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
    }
  }
  X.Margin = Margin;
  X.margin = (m, o) => m.addEnt(new Margin(m, o));
})();
