/* Stick Legends — STORY MODE: what every boss in it is made of. It runs in place of a fighter's update, draw and getting hit.

   A boss is a list of moves ({ dur, w, min, max, cd, from, run(B, a, t, dt) }), a few words about how it stands and walks, and what it does
   when it's lost enough health to change its mind. It picks a move that suits how far away you are, says so (a red ring closes on it, or
   the ground's marked), does it, and then leaves itself open. Enough damage in a few seconds staggers any of them. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, UI = SL.UI, S = SL.Story, INK = SL.INK, RED = S.RED, F = SL.Fighter.prototype, kit = SL.Bosses.kit, PO = SL.POSES;
  const Au = () => SL.Audio;

  class Boss {
    constructor(f, m, o) {
      this.f = f; this.m = m; this.o = o || {}; f.B = this; this.t = 0; this.x = f.x; this.y = 0; this.vx = 0; this.vy = 0; this.air = false; this.inv = 0; this.trans = 0; this.recent = []; this.stagT = 0; this.stagCd = 4; this.weakT = 0; this.act = null; this.last = null; this.wait = 1; this.ph = 1; this.cds = {}; this.over = false; this.dead = 0; this.top = 130; this.tmp = new Array(SL.NP).fill(0); this.run = 0; this.gates = [0.5]; this.names = []; this.ents = [];
      f.ctrl = null; f.passThrough = true; const B = this;
      f.update = (dt) => B.update(dt); f.draw = (ctx) => B.draw(ctx); f.takeHit = (h, src, px, py) => B.takeHit(h, src, px, py); f.hurtList = () => B.hurts(); f.hurtbox = () => { const r = B.mainHurt(); return { x: r.x, y: r.y, hw: r.hw, hh: r.hh }; }; f.center = () => { const r = B.mainHurt(); return { x: r.x, y: r.y }; };
      f.visual = function (dt) { if (m.phase === 'ult') B.held(dt); else f.pup.update(dt); }; f.launch = () => {}; f.koLaunch = () => { B.cancel(); f.setState('ko', true); }; f.interrupt = () => B.cancel(); f.releaseTS = (src) => kit.releaseBoss(B, src); f.ultUnlocked = f.canUlt = () => false;
    }
    get P() { return this.m.opp(this.f); }
    get d() { return this.P.x - this.x; }
    get lv() { return this.m.lv; }
    // ---------------- getting hit ----------------
    /** the boxes it can be hit in: [{ x, y, hw, hh, k: how much it hurts there, weak }] */
    hurts() { if (this.over || this.f.state === 'ko' || this.gone) return []; const s = this.f.size || 1; return [{ x: this.x, y: this.y - 58 * s, hw: 24 * s, hh: 58 * s, k: 1 }]; }
    mainHurt() { const L = this.hurts(); return L[0] || { x: this.x, y: this.y - 58, hw: 1, hh: 1, k: 1 }; }
    get weakFx() { return this.mainHurt(); }
    takeHit(h, src, px, py) { if (this.guard) { const r = this.guard(h, src, px, py); if (r !== undefined) return r; } const hp = this.f.hp, r = kit.hitBoss(this, h, src, px, py); if (r && this.f.hp < hp) { this.f.pup.flash = 0.07; if (this.onHurt) this.onHurt(hp - this.f.hp, h, src); } if (r === 'ko') this.dead = 0; return r; }
    /** too much, too fast */
    stagger(T) { this.stagT = T || 1.7; this.air = false; this.trip = this.y < -4; FX.text(this.x, this.y - 170, 'STAGGERED!', '#ffffff', 34); Au().play('heavy', 1); this.m.cam.shake(8); }
    cancel() { const a = this.act; this.act = null; if (a && a.M.end) a.M.end(this, a, true); for (const h of this.m.hitboxes) if (h.owner === this.f) h.dead = true; const f = this.f; f.pup.trailOn = null; f.ghosting = 0; }
    // ---------------- a frame ----------------
    update(dt) {
      const f = this.f, m = this.m; this.t += dt; f.pst = f.st; f.st += dt; this.inv = Math.max(0, this.inv - dt); this.stagCd -= dt; this.weakT -= dt; for (const k in this.cds) this.cds[k] -= dt; f.passThrough = true; if (f.hitShake > 0) f.hitShake -= dt; f.hpGhost = f.hp < f.hpGhost ? Math.max(f.hp, f.hpGhost - f.maxHp * 0.35 * dt) : f.hp; if (f.pup.fx && this.always) this.always(dt);
      if (m.phase === 'ult') { this.held(dt); return; } if (this.heldT) { this.x = f.x; this.heldT = 0; this.wait = 0.9; f.kv = null; f.spin = 0; if (this.landed) this.landed(); }
      if (f.state === 'ko' || f.hp <= 0) { this.dead += dt; if (!this.over) this.dying(dt, this.dead); this.sync(dt); return; } if (m.phase === 'ko') { this.idle(dt, true); this.sync(dt); return; }
      if (f.state !== 'idle') { f.state = 'idle'; f.stun = f.frozen = 0; } f.blind = f.floatT = f.crushT = f.sealed = f.burn = f.chill = f.shock = 0;
      if (this.trans > 0) { this.trans -= dt; this.inv = Math.max(this.inv, 0.1); this.turning(dt, this.trans); if (this.trans <= 0) this.wait = 0.35; } else if (this.stagT > 0) { this.stagT -= dt; this.fall(dt); this.reel(dt, this.stagT); if (this.stagT <= 0) { this.wait = 0.25; if (this.up) this.up(); } } else this.fight(dt); this.sync(dt);
    }
    fight(dt) {
      if (this.act) { const a = this.act; a.pt = a.t; a.t += dt; a.M.run(this, a, a.t, dt); if (this.act === a && a.t >= a.dur) this.done(); return; }
      const f = this.f; if (this.ph <= this.gates.length && f.hp <= f.maxHp * this.gates[this.ph - 1]) { this.ph++; this.trans = this.turnT || 1.6; this.m.spill(this.P.x, this.P.y, 0.13); this.turn(this.ph); return; }
      this.idle(dt); this.wait -= dt; if (this.wait <= 0) this.go(this.pick());
    }
    /** start a move now */
    go(id, o) { const M = this.moves[id]; if (!M) return null; this.last = id; this.cds[id] = M.cd || 0; const a = (this.act = Object.assign({ id, M, t: 0, pt: -1, dur: M.dur }, o)); this.look(); if (M.start) M.start(this, a); return a; }
    done() { const a = this.act; this.act = null; this.f.pup.trailOn = null; if (a.M.end) a.M.end(this, a, false); if (a.next) { this.go(a.next); return; } this.wait = (a.M.rest === undefined ? 0.55 : a.M.rest) * [1.6, 1, 0.68][this.lv + 1] * (this.ph > 1 ? 0.85 : 1) * U.rand(0.8, 1.2); }
    pick() {
      const d = Math.abs(this.d), L = []; let sum = 0; for (const id in this.moves) { const M = this.moves[id]; if (!M.w || this.cds[id] > 0 || (M.from || 1) > this.ph || (M.till || 9) < this.ph || d < (M.min || 0) || d > (M.max || 9999) || (M.ok && !M.ok(this))) continue; const w = M.w * (id === this.last ? 0.25 : 1); L.push([id, w]); sum += w; } let r = Math.random() * sum; for (const [id, w] of L) { r -= w; if (r <= 0) return id; } return L.length ? L[0][0] : null;
    }
    at(a, T) { return a.pt < T && a.t >= T; }
    // ---------------- its body ----------------
    look(o) { const x = o === undefined ? this.P.x : o; if (Math.abs(x - this.x) > 4) this.f.facing = x > this.x ? 1 : -1; }
    get face() { return this.f.facing; }
    pose(p, k) { this.f.pup.set(p, k || 16); }
    keys(kf, t, k) { this.f.pup.set(SL.samplePose(kf, t, this.tmp), k || 40); }
    /** along the floor (or through the air); says when it's down */
    fall(dt, g) { if (this.y < 0 || this.vy < 0) { this.vy += (g || 2600) * dt; this.y += this.vy * dt; this.air = true; if (this.y >= 0) { this.y = 0; this.vy = 0; this.air = false; return true; } } return false; }
    slide(dt, fr) { this.x += this.vx * dt; this.vx = U.damp(this.vx, 0, fr === undefined ? 6 : fr, dt); this.keep(); }
    keep() { const z = this.m.lim || { x0: 0, x1: this.m.arena.width }, x = U.clamp(this.x, z.x0 + 50, z.x1 - 50); if (x !== this.x) { this.wall = this.x < x ? -1 : 1; this.x = x; } else this.wall = 0; }
    /** walk (or run) towards x */
    walk(x, sp, dt) { const d = x - this.x, s = Math.sign(d) || 1, st = Math.min(Math.abs(d), sp * dt), run = sp > 380, S1 = this.f.size || 1; this.x += s * st; this.keep(); this.run += ((dt * sp * (run ? 0.045 : 0.072)) / S1) * (s === this.face ? 1 : -1); (run ? SL.runPose : SL.walkPose)(this.tmp, this.run, 1); const A = this.f.def.poses && this.f.def.poses.runArms; if (A) for (let i = 0; i < 4; i++) this.tmp[2 + i] = A[i] + (this.tmp[2 + i] - A[i]) * 0.3; this.pose(this.tmp, 26); return Math.abs(d) < 8; }
    /** between moves: keep about this far off */
    idle(dt, still) { this.look(); const d = Math.abs(this.d), w = this.range || [150, 300]; this.fall(dt); if (still || (d > w[0] && d < w[1])) { this.pose((this.f.def.poses && this.f.def.poses.idle) || PO.idle, 9); return; } const s = d < w[0] ? -1 : 1; this.walk(this.x + s * this.face * 100, (this.pace || 210) * (s > 0 && d > w[1] + 260 ? 2.1 : 1), dt); }
    reel(dt, t) { this.pose(t > 0.35 ? S.G.knees : PO.stand, 12); }
    turning(dt) { this.pose(S.G.wide, 10); }
    turn() {}
    /** it's beaten. When there's nothing left to see, this.over = true */
    dying(dt, t) { if (t <= dt * 1.5) { this.m.slow(0.3, 0.9); this.m.flash('255,255,255', 0.7); this.m.cam.shake(18); Au().play('ko'); } this.fall(dt); this.pose(S.G.knees, 9); if (t > 1.5) this.over = true; }
    /** your ultimate has hold of it */
    held(dt) { if (this.act) this.cancel(); this.heldT = 1; const f = this.f; if (this.puppet !== false) { F.visual.call(f, dt); return; } this.x = U.damp(this.x, U.clamp(f.x, 100, this.m.arena.width - 100), 8, dt); f.pup.place(f.x, f.y, f.facing, false); f.pup.update(dt); this.y = 0; }
    sync(dt) { const f = this.f; f.x = this.x; f.y = this.y; f.onGround = !this.air; f.vx = f.vy = 0; f.pup.place(this.x, this.y, f.facing, !this.air && !this.float); f.pup.scale = f.size || 1; f.pup.update(dt); if (f.ghosting > 0) f.ghosting -= dt; }
    rest(dt) { this.t += dt; this.fall(dt); this.pose((this.f.def.poses && this.f.def.poses.idle) || PO.idle, 9); this.sync(dt); }
    draw(ctx) { if (this.gone) return; F.draw.call(this.f, ctx); if (this.over2) this.over2(ctx); }
    // ---------------- hurting you ----------------
    hurt(n) { return Math.max(1, Math.round(n * this.m.dmgMul)); }
    /** a blow. o: { ox, oy, hw, hh, life, dmg, kb, stun, launch, heavy, at: {x, y} (stays with that instead of the body) } */
    hit(o) { const at = o.at; o = Object.assign({ owner: this.f, attach: this.f, ox: 0, oy: 0, life: 0.1, element: 'ink', clash: false, stun: 0.36, kb: [320, -200] }, o); o.dmg = this.hurt(o.dmg); if (at) { o.attach = at; o.flip = false; } delete o.at; return this.m.addHitbox(o); }
    /** a red ring closes on it: here it comes in T seconds */
    warn(T, big) { S.warn(this.f, T, big); }
    ent(e) { return this.m.addEnt(Object.assign({ kind: 'fx', layer: 'front', raw: true, dead: false, t: 0, f: this.f, update(dt) { this.t += dt; if (this.t > this.T) this.dead = true; }, draw() {} }, e)); }
    /** something coming at you through the air (S.dot, but anything can be drawn) */
    shot(o) { return S.dot(this.f, Object.assign({}, o, { dmg: this.hurt(o.dmg || 24) })); }
    /** the floor's marked where it's about to land */
    mark(x, w, T, y) { this.ent({ layer: 'back', T, draw(ctx) { const k = this.t / T, q = SL.Doodle.boil(); ctx.globalAlpha = 0.25 + 0.5 * k; ctx.fillStyle = RED; ctx.beginPath(); ctx.ellipse(x, (y || 0) + 3, w * (0.4 + 0.6 * U.ease.out(Math.min(1, k * 1.6))), 9, 0, 0, Math.PI * 2); ctx.fill(); S.pen(ctx, 4, RED); ctx.beginPath(); ctx.ellipse(x, (y || 0) + 3, w + SL.Doodle.rnd(q, 2) * 3, 13, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; } }); }
    // ---------------- on the screen ----------------
    bar(ctx) { kit.drawBossBar(ctx, this.f, { color: this.col || RED, sub: this.names[this.ph - 1] || this.f.def.title || '', angry: this.ph > 1, portrait: (c, x, y) => (this.face1 ? this.face1(c, x, y) : head(c, this.f.def, x, y, this.t)) }); }
  }
  const heads = {};
  function head(c, def, x, y, t) { const p = heads[def.id] || (heads[def.id] = new SL.Puppet(def, 2.1)); if (def.id !== p.def.id) return; p.snap((def.poses && def.poses.idle) || PO.idle); p.resetRoot = true; p.place(x, y + 248, -1, true); p.update(1 / 60); c.save(); c.translate(x - p.J.head.x, y + 6 - p.J.head.y + Math.sin(t * 2) * 1.5); p.draw(c); c.restore(); }
  S.Boss = Boss; S.bosses = {}; void INK; void UI;
})();
