/* Stick Legends — BRINGER's moves. (Who he is, what he looks like and how he finishes people: bringer.js.)
   COBALT. It comes up out of the floor in blue crystals and it stays there: up to four of them standing about the arena. Everything
   else he does uses them. They answer his magnet, they feed the coilgun, they go critical one after another, and anybody he throws into
   one goes through it. They also stop whatever's thrown at him; two good blows will break one.
   PLATE: a crystal his magnet calls in grows over his fists. The next few punches have a spear of cobalt on the end of them.
   LOCK (bringer.js): every hit closes the crosshair over the foe; when it shuts, his next special is an EXECUTION. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, TAU = Math.PI * 2, PI = Math.PI, INK = SL.INK || '#1c1b1f';
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
  const Q = SL.BringerKit; if (!Q || !Q.def) return;
  const { def: BR, pal, cobaltBurst, beam, reticle, haloRing, Prop, knuckle, crackle, say, exec, H, grabbable, letGo, heldHit, pin, DANGLE, DANGLE2, ICONS, LOCK_MAX } = Q;
  const Au = () => SL.Audio, E = U.ease;
  const K = Object.assign(Q.K, {
    coilW: P(0.62, 0.05, -1.0, 1.9, 1.35, 0.35, 1.25, -1.6, -0.8, -0.35), slug: P(1.12, -0.35, 1.72, 0.02, -0.75, 0.3, -0.35, -0.35, -0.75, -0.25),
    skid: P(0.3, 0.05, 1.35, 0.5, -0.85, 0.7, 1.2, -0.55, -0.9, -0.25), palm: P(0.1, -0.05, 1.75, -0.05, -0.45, 1.6, 0.6, -0.5, -0.55, -0.3),
    clap: P(0.34, 0.1, 1.5, 0.12, 1.62, 0.02, 0.85, -0.75, -0.65, -0.3), slamW: P(-0.34, -0.25, 3.05, 0.35, 2.95, 0.4, 0.62, -0.6, -0.5, -0.3),
    slam: P(1.0, 0.25, 0.85, 0.02, 0.72, 0.1, 1.45, -1.85, -0.35, -1.2), brood: P(0.42, 0.2, 0.75, 1.75, 0.7, 1.7, 0.85, -1.1, -0.5, -0.6),
    straightW: P(-0.2, 0.05, 1.2, 1.1, -0.9, 2.1, 0.7, -0.55, -0.5, -0.4), straight: P(0.52, 0.02, -0.5, 1.6, 1.62, 0.0, 0.95, -0.75, -0.85, -0.12),
    away: P(-0.02, 0.18, 0.25, 0.4, -0.15, 0.35, 0.16, -0.05, -0.18, -0.05), snapF: P(-0.04, 0.12, 0.3, 0.3, 1.35, 1.25, 0.16, -0.05, -0.18, -0.05),
  });
  const MAX = 4, PMAX = 8;
  const isHim = (f) => ((f.def.base || f.def).id === 'bringer');
  const dress = (f, fn) => { const k = SL.Skins.fxOn(f); try { return fn(); } finally { SL.Skins.fxOff(k); } };

  // =====================================================================
  // COBALT
  // =====================================================================
  /** one crystal standing at (x, y): w half its width, h tall, tipped over by rot. lit: 0..1 */
  function prism(ctx, x, y, w, h, rot, B, lit) {
    if (h < 3) return;
    const X = [-w, -w * 0.3, w * 0.42, w], S = [h * 0.7, h * 0.6, h * 0.65, h * 0.77], ax = w * 0.08, C = [B.c, B.l, B.d];
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(X[0], 2); ctx.lineTo(X[0] * 1.06, -S[0]); ctx.lineTo(ax, -h); ctx.lineTo(X[3] * 1.06, -S[3]); ctx.lineTo(X[3], 2); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(X[i], 2); ctx.lineTo(X[i] * 1.06, -S[i]); ctx.lineTo(ax, -h); ctx.lineTo(X[i + 1] * 1.06, -S[i + 1]); ctx.lineTo(X[i + 1], 2); ctx.closePath(); ctx.fillStyle = C[i]; ctx.fill(); }
    if (lit > 0.02) { ctx.globalAlpha *= min(1, lit); ctx.beginPath(); ctx.moveTo(X[0], 2); ctx.lineTo(X[0] * 1.06, -S[0]); ctx.lineTo(ax, -h); ctx.lineTo(X[3] * 1.06, -S[3]); ctx.lineTo(X[3], 2); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); ctx.globalAlpha /= min(1, lit); }
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = max(1, w * 0.12); ctx.beginPath(); ctx.moveTo(X[1], -h * 0.06); ctx.lineTo(X[1] * 1.06, -S[1]); ctx.lineTo(ax, -h * 0.97); ctx.stroke();
    ctx.restore();
  }
  const LUMP = [[-29, 9, 0.46, -0.52], [27, 10, 0.5, 0.44], [-14, 13, 0.76, -0.2], [15, 12, 0.66, 0.2], [0, 17, 1, 0.03]];
  function lump(ctx, x, y, h, g, B, lit, seed) {
    ctx.save(); ctx.globalAlpha *= 0.55; const r = ctx.createRadialGradient(x, y, 4, x, y, 70); r.addColorStop(0, 'rgba(' + B.rgb + ',0.75)'); r.addColorStop(1, 'rgba(' + B.rgb + ',0)'); ctx.fillStyle = r; ctx.save(); ctx.translate(0, y * 0.7); ctx.scale(1, 0.3); ctx.beginPath(); ctx.arc(x, y, 70, 0, TAU); ctx.fill(); ctx.restore(); ctx.restore();
    const fl = seed > 0.5 ? -1 : 1; for (const [dx, w, k, a] of LUMP) prism(ctx, x + dx * fl, y, w, h * k * g, a * fl, B, lit);
  }
  /** a crystal he's left standing */
  class Ore {
    constructor(f, x, h) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.x = x; this.h = h || 112; this.t = 0; this.hp = 2; this.lit = 1; this.shk = 0; this.dead = false; this.seed = Math.random(); this.seen = new WeakSet(); this.life = 15; }
    update(dt, m) {
      this.t += dt; this.shk = max(0, this.shk - dt * 5); const f = this.f;
      this.lit = U.damp(this.lit, (f.sight || 0) >= LOCK_MAX ? 0.35 + 0.2 * sin(this.t * 8) : 0.02, 6, dt);
      if (m.fighters.indexOf(f) < 0 || !isHim(f) || this.t > this.life) { this.smash(m, 0.4); return; }
      if (Math.random() < dt * 5) FX.add({ type: 'glow', x: this.x + U.rand(-24, 24), y: -U.rand(10, this.h), vy: -40, life: 0.6, size: 12, size1: 2, color: pal(f).rgb });
      if (m.phase !== 'fight' || m.cine) return;
      const o = f.opp; if (!o) return;
      // somebody's been thrown into it
      if (this.t > 0.32 && o.isHit() && o.state !== 'down' && o.state !== 'getup' && o.state !== 'blockstun' && o.hp > 0 && abs(o.vx) > 230 && abs(o.x - this.x) < 26 + abs(o.vx) * dt && o.y > -this.h && m.t - (o.oreAt || -9) > 0.35) {
        o.oreAt = m.t; const back = -U.sign(o.vx); this.smash(m, 1.3);
        o.takeHit({ dmg: 14, kb: [170, -640], kbDir: back, launch: true, heavy: true, noCombo: true, element: 'cobalt', clash: false, x: this.x, stun: 0.5 }, f, o.x, o.y - 56); say(this.x, -this.h - 46, 'SMASH', pal(f).l, 26); m.cam.shake(9); return;
      }
      // it can be broken
      for (const h of m.hitboxes) if (!h.dead && h.owner === o && !this.seen.has(h) && abs(h.x - this.x) < h.hw + 18 && h.y + h.hh > -this.h) { this.seen.add(h); this.chip(m, h.heavy ? 2 : 1); if (this.dead) return; }
      // and it stops what's thrown
      for (const e of m.ents) if (e.kind === 'proj' && !e.dead && e.owner === o && !e.harmless && abs(e.x - this.x) < (e.r || 10) + 20 && e.y > -this.h - 6) { if (e.die) e.die(m, 'clash'); else e.dead = true; this.chip(m, 1); if (this.dead) return; }
    }
    chip(m, n) { this.hp -= n; this.shk = 1; dress(this.f, () => { const B = pal(this.f); if (this.hp <= 0) this.smash(m, 0.7); else { cobaltBurst(this.x, -this.h * 0.5, 4, 0.4, B); Au().play('clang', 0.5); } }); }
    smash(m, p) { if (this.dead) return; this.dead = true; dress(this.f, () => { const B = pal(this.f); for (const y of [0.2, 0.55, 0.85]) cobaltBurst(this.x, -this.h * y, Math.round(3 + 4 * p), 0.4 + p * 0.5, B); if (p > 0.5) Au().play('shatter', 0.8); }); }
    draw(ctx) {
      const B = pal(this.f), left = this.life - this.t, g = E.outBack(min(1, this.t / 0.16)), sx = this.shk > 0 ? sin(this.t * 90) * 4 * this.shk : 0; ctx.save();
      if (left < 2) ctx.globalAlpha = 0.55 + 0.45 * abs(sin(left * 7));
      lump(ctx, this.x + sx, 0, this.h, g, B, max(this.lit, 1 - this.t / 0.2), this.seed);
      if (this.hp < 2) { ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(this.x - 14, -this.h * 0.2); ctx.lineTo(this.x + 4, -this.h * 0.36); ctx.lineTo(this.x - 6, -this.h * 0.52); ctx.lineTo(this.x + 10, -this.h * 0.74); ctx.moveTo(this.x + 4, -this.h * 0.36); ctx.lineTo(this.x + 16, -this.h * 0.3); ctx.stroke(); }
      ctx.restore();
    }
  }
  const ores = (f) => (f.ore = (f.ore || []).filter((q) => !q.dead));
  function plant(f, x, h) {
    const m = f.m, L = ores(f), W = m.arena.width; x = U.clamp(x, 60, W - 60); for (let i = 0; i < 3; i++) for (const q of L) if (abs(q.x - x) < 56) x = U.clamp(q.x + (x < q.x ? -58 : 58), 60, W - 60);
    while (L.length >= MAX) L.shift().smash(m, 0.4);
    const q = m.addEnt(new Ore(f, x, h)); L.push(q); FX.dust(x, 0, 8); FX.decal(x, 0, 96, 'crack', 5); cobaltBurst(x, -12, 6, 0.8, pal(f)); return q;
  }
  function addPlate(f, n) { f.plates = min(PMAX, (f.plates || 0) + n); f.plateT = 0; }

  /** a crack running along the floor, and what comes up at the end of it */
  class Fault {
    constructor(f, x0, dir, tx, ex) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.x = x0; this.dir = dir; this.tx = tx; this.ex = ex; this.t = 0; this.th = -1; this.dead = false; this.up = false; this.P = [[x0, 4]]; }
    update(dt, m) {
      this.t += dt; const f = this.f, B = pal(f);
      if (this.th < 0) {
        const to = abs(this.tx - this.x), st = min(to, 1750 * dt); this.x += this.dir * st;
        if (abs(this.x - this.P[this.P.length - 1][0]) > 20 || to < 2) this.P.push([this.x, 4 + U.rand(-7, 7)]);
        FX.add({ type: 'glow', x: this.x, y: -6, vy: U.rand(-200, -80), life: 0.3, size: 26, size1: 4, color: B.rgb }); if (Math.random() < 0.5) FX.dust(this.x, 0, 1);
        if (to < 2) { this.th = this.t; FX.ring(this.x, 0, { r0: 60, r1: 14, life: 0.1, color: B.lrgb, w: 5, flat: 0.25 }); }
        return;
      }
      if (!this.up && this.t - this.th > 0.085) {
        this.up = true; if (m.phase !== 'fight') return;
        for (const d of this.ex ? [0, -145, 145] : [0]) {
          const x = this.x + d; m.addHitbox({ owner: f, attach: null, x, y: -66, hw: 44, hh: 70, life: 0.1, dmg: this.ex ? 28 : 22, kb: [80, -850], kbDir: this.dir, launch: true, heavy: true, stun: 0.5, element: 'cobalt', clash: false, unblockable: this.ex, ex: this.ex, noCombo: d !== 0 }); plant(f, x);
        }
        m.cam.shake(this.ex ? 15 : 9); Au().play('shatter', 0.9); Au().play('quake', 0.6); if (this.ex) Au().play('heavy', 1);
      }
      if (this.t - this.th > 1.3) this.dead = true;
    }
    draw(ctx) {
      const B = pal(this.f), a = this.th < 0 ? 1 : U.clamp(1.3 - (this.t - this.th), 0, 1); ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (const [w, c] of [[17, 'rgba(' + B.rgb + ',0.35)'], [10, INK], [6, B.c], [2.4, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); this.P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); }
      ctx.restore();
    }
  }
  /** a crystal on its way to his hand, through whoever's standing between them */
  class Called {
    constructor(f, q, i, ex) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.fd = f.d; this.owner = f; this.x0 = this.x = q.x; this.y0 = this.y = -q.h * 0.4; this.i = i; this.ex = ex; this.t = 0; this.d = 0.1 + i * 0.05; this.r = 0; this.dead = false; this.hit = false; this.T = []; }
    update(dt, m) {
      this.t += dt; const f = this.f, B = pal(f), J = f.pup.J, H2 = this.i % 2 ? J.hB : J.hF; if (this.t < this.d) { this.y = this.y0 - 46 * E.out(this.t / this.d); this.r = sin(this.t * 60) * 0.1; return; }
      const u = min(1, (this.t - this.d) / 0.24), k = u * u, X = U.lerp(this.x0, H2.x, k), Y = U.lerp(this.y0 - 46, H2.y, k); this.r = Math.atan2(Y - this.y, X - this.x) + PI / 2; this.x = X; this.y = Y; this.T.push([X, Y]); if (this.T.length > 7) this.T.shift();
      const o = f.opp;
      if (!this.hit && o && m.phase === 'fight' && abs(o.x - X) < 50 && Y > o.y - 135 && Y < o.y + 10) {
        this.hit = true; const c = o.center(), D = this.fd, dmg = this.ex ? 13 : 10; let res;
        if (f.d === D && D.pulled && !D.hit && o.state === 'strung') { res = heldHit(f, o, dmg, { noCombo: true }); if (res !== 'hit') D.pulled = false; }
        else res = o.takeHit({ dmg, kb: [120, -60], kbDir: U.sign(f.x - this.x0) || 1, stun: 0.4, unblockable: this.ex, noCombo: true, element: 'cobalt', clash: false, x: this.x0 }, f, c.x, c.y);
        if (res) cobaltBurst(c.x, c.y, 5, 0.6, B);
      }
      if (u >= 1) { this.dead = true; if (isHim(f)) addPlate(f, 2); knuckle(f, this.i % 2 ? 'hB' : 'hF', 1); cobaltBurst(H2.x, H2.y, 3, 0.4, B); Au().play('clang', 0.55); }
    }
    draw(ctx) { const B = pal(this.f); ctx.save(); ctx.lineCap = 'round'; this.T.forEach((p, i) => { if (!i) return; ctx.strokeStyle = 'rgba(' + B.rgb + ',' + (0.1 * i).toFixed(2) + ')'; ctx.lineWidth = 5 * i; ctx.beginPath(); ctx.moveTo(this.T[i - 1][0], this.T[i - 1][1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); }); ctx.restore(); prism(ctx, this.x, this.y + 26 * (this.t < this.d ? 1 : 0), 14, this.t < this.d ? 78 : 58, this.r, B, 0.3); }
  }
  /** the magnet: lines of force from (x, y) to everything it has hold of */
  function field(ctx, x, y, L, B, t, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.setLineDash([15, 13]); ctx.lineDashOffset = -t * 420;
    for (const p of L) for (const k of [-1, 0, 1]) { const mx = (x + p.x) / 2, my = (y + p.y) / 2 + k * min(110, 26 + abs(p.x - x) * 0.24); for (const [w, c] of [[7, 'rgba(' + B.rgb + ',0.35)'], [2.6, k ? B.c : '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(mx, my, x, y); ctx.stroke(); } }
    ctx.restore();
  }
  /** three coils of light standing in a row. Half of each is behind him, half in front */
  function coils(f, dir) {
    const m = f.m, x0 = f.x, y = f.y - 62, d = f.d, S = { off: -1 }, B = pal(f);
    const half = (front) => (ctx, p) => {
      for (let i = 0; i < 3; i++) {
        const on = U.clamp((p.t - 0.02 - i * 0.06) / 0.07, 0, 1), fd = S.off < 0 ? 1 : max(0, 1 - (p.t - S.off - i * 0.02) / 0.22); if (on <= 0 || fd <= 0) continue; const x = x0 + dir * (74 + i * 78), k = E.outBack(on) * (S.off < 0 ? 1 : 1 + (1 - fd) * 0.7), rx = 15 * k, ry = (70 - i * 5) * k;
        ctx.save(); ctx.globalAlpha = fd; ctx.lineCap = 'butt'; const a0 = front ? -PI / 2 : PI / 2, a1 = a0 + PI; for (const [w, c] of [[17, 'rgba(' + B.rgb + ',0.28)'], [11, INK], [7, B.c], [2.6, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, dir > 0 ? a0 : a0 + PI, dir > 0 ? a1 : a1 + PI); ctx.stroke(); } ctx.restore();
      }
    };
    const upd = (p) => { if (S.off < 0 && (f.d !== d || f.state !== 'ability')) S.off = p.t; if (S.off >= 0 && p.t - S.off > 0.32) p.dead = true; if (S.off < 0 && Math.random() < 0.35) { const i = Math.floor(Math.random() * 3), a = Math.random() * TAU, x = x0 + dir * (74 + i * 78); FX.arc(x + cos(a) * 12, y + sin(a) * 60, x + cos(a + 1) * 12, y + sin(a + 1) * 60, { life: 0.06, w: 2, color: B.lrgb, jag: 0.4 }); } };
    m.addEnt(new Prop(f, half(false), upd, 'back')); m.addEnt(new Prop(f, half(true), upd, 'front')); return S;
  }
  /** somebody inside a crystal: twelve faces that close over them, one after another */
  const GEM = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU - PI / 2; GEM.push([cos(a) * (46 + (i % 3) * 5), sin(a) * (82 + (i % 2) * 8), cos(a + 0.2) * 22, sin(a + 0.2) * 44]); }
  function gem(ctx, x, y, k, crack, B, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.lineJoin = 'round'; const n = GEM.length;
    for (let i = 0; i < n; i++) {
      const on = E.outBack(U.clamp(k * (n + 3) - i, 0, 1)); if (on <= 0) continue; const a = GEM[i], b = GEM[(i + 1) % n], q = 1 + (1 - on) * 0.6; ctx.globalAlpha = 0.86 * min(1, on);
      ctx.beginPath(); ctx.moveTo(a[0] * q, a[1] * q); ctx.lineTo(b[0] * q, b[1] * q); ctx.lineTo(b[2] * q, b[3] * q); ctx.lineTo(a[2] * q, a[3] * q); ctx.closePath(); ctx.fillStyle = [B.l, B.c, B.d, B.d, B.d, B.c, B.c, B.l, B.l][i]; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    const on = U.clamp(k * (n + 3) - n - 1, 0, 1); if (on > 0) { ctx.globalAlpha = 0.62 * on; ctx.beginPath(); GEM.forEach((a, i) => (i ? ctx.lineTo(a[2], a[3]) : ctx.moveTo(a[2], a[3]))); ctx.closePath(); ctx.fillStyle = B.c; ctx.fill(); ctx.globalAlpha = on; ctx.beginPath(); GEM.forEach((a, i) => (i ? ctx.lineTo(a[0], a[1]) : ctx.moveTo(a[0], a[1]))); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-24, -52); ctx.lineTo(-32, -18); ctx.stroke(); }
    if (crack > 0) { ctx.globalAlpha = 1; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; ctx.lineWidth = 4.4 - i * 0.3; ctx.beginPath(); ctx.moveTo(0, 0); let r = 0, b = a; for (let j = 0; j < 4; j++) { r += 22 * crack; b = a + (j % 2 ? 0.24 : -0.2); ctx.lineTo(cos(b) * r * 0.6, sin(b) * r); } ctx.stroke(); } }
    ctx.restore();
  }
  /** blue light, all at once */
  function pulse(f, m, x, y, R, dmg, ex, own) {
    const B = pal(f); if (m.phase === 'fight') m.addHitbox({ owner: f, attach: null, x, y, hw: R, hh: R * 0.8, life: 0.08, dmg, kb: [own ? 520 : 300, own ? -320 : -480], kbDir: undefined, stun: 0.5, heavy: true, launch: !own, guardBreak: own || ex, unblockable: ex, ex, element: 'cobalt', clash: false, rad: true, noCombo: !own });
    FX.ring(x, y, { r0: 16, r1: R * 1.35, life: 0.4, color: B.rgb, w: own ? 18 : 12 }); FX.ring(x, y, { r0: 8, r1: R, life: 0.26, color: '255,255,255', w: 5 }); FX.light(x, y, R * 2.2, B.rgb, 0.32, 1);
    m.addEnt(new Prop(f, (ctx, p) => { const u = p.t / 0.3; if (u >= 1) return; ctx.save(); ctx.globalAlpha = (1 - u) * 0.75; const r = R * (0.5 + 0.7 * E.out(u)), g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, 'rgba(' + B.lrgb + ',0.7)'); g.addColorStop(0.8, 'rgba(' + B.rgb + ',0.5)'); g.addColorStop(1, 'rgba(' + B.rgb + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); }, (p) => { if (p.t > 0.3) p.dead = true; }, 'back'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; FX.add({ type: 'spark', x, y, vx: cos(a) * R * 6, vy: sin(a) * R * 6, drag: 5, life: 0.3, size: 5, color: B.lrgb }); } m.cam.shake(own ? 12 : 7);
  }
  /** one crystal sets off the next, and each gap is half the last */
  class Chain {
    constructor(f, L, ex) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.L = L; this.ex = ex; this.t = 0; this.gap = 0.3; this.n = 0.18; this.i = 0; this.dead = !L.length; }
    update(dt, m) {
      this.t += dt; const q = this.L[this.i]; for (let j = this.i; j < this.L.length; j++) if (!this.L[j].dead) this.L[j].lit = max(this.L[j].lit, 0.5 + 0.5 * sin(this.t * 40)); if (this.t < this.n) return; this.gap = max(0.06, this.gap / 2); this.n = this.t + this.gap; this.i++;
      if (q && !q.dead) { pulse(this.f, m, q.x, -62, this.ex ? 178 : 142, this.ex ? 20 : 15, this.ex, false); Au().play('boom', 0.7); Au().play('zap', 0.7); if (this.ex) q.t = min(q.t, 2); else q.smash(m, 1); }
      if (this.i >= this.L.length) this.dead = true;
    }
    draw() {}
  }

  // =====================================================================
  // THE FIVE
  // =====================================================================
  Object.assign(ICONS, {
    fault(ctx, s) { ctx.lineWidth = 0.05 * s; ctx.lineJoin = 'round'; for (const [x, w, h, a] of [[-0.17, 0.08, 0.42, -0.3], [0.18, 0.08, 0.46, 0.3], [0, 0.12, 0.7, 0]]) { ctx.save(); ctx.translate(x * s, 0.28 * s); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-w * s, 0); ctx.lineTo(-w * s, -h * 0.7 * s); ctx.lineTo(0, -h * s); ctx.lineTo(w * s, -h * 0.7 * s); ctx.lineTo(w * s, 0); ctx.closePath(); ctx.fill(); ctx.restore(); } ctx.beginPath(); ctx.moveTo(-0.42 * s, 0.36 * s); ctx.lineTo(-0.2 * s, 0.3 * s); ctx.lineTo(0, 0.4 * s); ctx.lineTo(0.2 * s, 0.3 * s); ctx.lineTo(0.42 * s, 0.36 * s); ctx.stroke(); },
    coil(ctx, s) { ctx.lineWidth = 0.065 * s; for (const x of [-0.26, 0, 0.26]) { ctx.beginPath(); ctx.ellipse(x * s, 0, 0.08 * s, 0.33 * s, 0, 0, TAU); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-0.45 * s, 0); ctx.lineTo(0.3 * s, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0.48 * s, 0); ctx.lineTo(0.28 * s, -0.13 * s); ctx.lineTo(0.28 * s, 0.13 * s); ctx.closePath(); ctx.fill(); },
    geode(ctx, s) { ctx.lineWidth = 0.055 * s; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; ctx.lineTo(cos(a) * 0.32 * s, sin(a) * 0.43 * s); } ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -0.24 * s); ctx.lineTo(0.15 * s, 0); ctx.lineTo(0, 0.24 * s); ctx.lineTo(-0.15 * s, 0); ctx.closePath(); ctx.fill(); },
    half(ctx, s) { ctx.beginPath(); ctx.arc(0, 0, 0.09 * s, 0, TAU); ctx.fill(); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU - PI / 2; ctx.beginPath(); ctx.arc(0, 0, 0.36 * s, a - 0.5, a + 0.5); ctx.arc(0, 0, 0.16 * s, a + 0.5, a - 0.5, true); ctx.closePath(); ctx.fill(); } ctx.lineWidth = 0.04 * s; ctx.beginPath(); ctx.arc(0, 0, 0.45 * s, 0, TAU); ctx.stroke(); },
  });
  const loose = (f) => { f.passThrough = false; f.grav = 1; f.armor = 0; };
  const abilities = [
    {
      id: 'fault', name: 'Faultline', cd: 4.6,
      desc: 'Both fists into the floor. The crack runs to wherever the foe is and a cobalt crystal comes up under them, and it stays there: up to four can stand at once. Anybody he knocks into one goes through it. EXECUTE: three at a time, straight through a guard.',
      icon: ICONS.fault, ai: { range: [90, 720], w: 1.0, poke: true },
      start(f) { f.vx = 0; f.face(); exec(f); f.armor = 1; Au().play('charge', 0.6); },
      update(f, t, dt, m) {
        const d = f.d, B = pal(f), J = f.pup.J;
        if (t < 0.24) { f.face(); f.pose(K.slamW, 22); if (Math.random() < dt * 14) crackle((J.hF.x + J.hB.x) / 2, (J.hF.y + J.hB.y) / 2, 20, B, 1); return false; }
        if (f.at(0.24)) {
          f.armor = 0; const o = f.opp, gx = f.x + f.facing * 56, to = o ? U.clamp((o.x + o.vx * 0.12 - f.x) * f.facing, 90, 760) : 300;
          f.hitbox(H(f, { ox: 50, oy: -40, hw: 50, hh: 56, life: 0.07, dmg: 12, kb: [140, -260], stun: 0.45, heavy: true, clash: false })); m.addEnt(new Fault(f, gx, f.facing, U.clamp(f.x + f.facing * to, 60, m.arena.width - 60), !!d.ex));
          FX.decal(gx, 0, 110, 'crack', 5); FX.dust(gx, 0, 14); cobaltBurst(gx, -6, 7, 0.9, B); FX.ring(gx, 0, { r0: 10, r1: 120, life: 0.25, color: B.rgb, w: 8, flat: 0.25 }); m.cam.shake(10); Au().play('heavy', 1); Au().play('quake', 0.5);
        }
        f.vx = U.damp(f.vx, 0, 10, dt); f.pose(K.slam, 44); return t >= 0.56;
      },
      cancel(f) { f.armor = 0; },
    },
    {
      id: 'lodestone', name: 'Lodestone', cd: 6,
      desc: 'He opens his hand and he\'s a magnet. The foe comes sliding in, and every crystal standing tears itself out of the floor and flies to his fists, through anyone on the way. Each one PLATES his next punches: a spear of cobalt bursts out of every blow. EXECUTE: he meets them with a straight.',
      icon: ICONS.magnet, ai: { gb: true, range: [120, 580], w: 1.0 },
      start(f) { f.vx = 0; f.face(); exec(f); Au().play('charge', 0.7); },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d, B = pal(f), J = f.pup.J;
        if (f.at(0.02)) { const L = ores(f).slice(); d.L = L; m.addEnt(new Prop(f, (ctx, p) => { if (f.d !== d) return; const a = min(1, p.t / 0.08) * U.clamp((0.5 - p.t) / 0.14, 0, 1), T2 = d.C ? d.C.filter((q) => !q.dead) : L.map((q) => ({ x: q.x, y: -q.h * 0.5 })); if (o && (d.pulled || p.t < 0.16) && abs(o.x - f.x) < 640) T2.push(o.center()); const h = f.pup.J.hF; field(ctx, h.x, h.y, T2, B, p.t, a); }, (p) => { if (p.t > 0.5 || f.state !== 'ability') p.dead = true; })); }
        if (t < 0.14) { f.face(); f.pose(K.palm, 28); return false; }
        if (!d.on) {
          d.on = true; d.ht = t; d.C = (d.L || []).filter((q) => !q.dead).map((q, i) => { q.dead = true; FX.dust(q.x, 0, 8); FX.debris(q.x, 0, 5, '60,90,160'); return m.addEnt(new Called(f, q, i, !!d.ex)); }); if (!d.C.length) addPlate(f, 2);
          FX.ring(J.hF.x, J.hF.y, { r0: 90, r1: 12, life: 0.2, color: B.rgb, w: 7 }); Au().play('zap', 0.9); Au().play('whoosh', 0.9); m.cam.shake(5); const dx = o ? (o.x - f.x) * f.facing : -99;
          if (o && dx > -20) SL.Steady.shrug(f, o, m, 20, 620, 320);
          if (o && grabbable(o, m) && dx > -20 && dx < 600 && abs(o.y - f.y) < 320) { d.pulled = true; d.sx = o.x; d.sy = o.y; o.interrupt(); o.setState('strung', true); o.vx = o.vy = 0; o.grav = 0; o.facing = -f.facing; }
        }
        const h = t - d.ht, n = d.C.length, T0 = 0.24 + 0.05 * n;
        if (d.pulled && !d.hit) {
          if (o.state !== 'strung') { d.pulled = false; return h > 0.3; }
          if (h < T0) { const u = E.in(min(1, h / 0.24)); o.x = U.lerp(d.sx, f.x + f.facing * 72, u); o.y = U.lerp(d.sy, 0, u) - sin(u * PI) * 20; o.vx = o.vy = 0; o.onGround = o.y >= -1; o.pup.set(PO.launched, 26); f.pose(K.pull, 24); if (Math.random() < 0.4) { const c = o.center(); FX.arc(J.hF.x, J.hF.y, c.x, c.y, { life: 0.06, w: 2.4, color: B.lrgb, jag: 0.25 }); } return false; }
          d.hit = true; letGo(o); o.y = 0; o.onGround = true; o.inv = 0; const c = o.center(); f.pup.snap(d.ex ? K.straight : K.clap);
          o.takeHit(H(f, d.ex ? { dmg: 34, kb: [640, -420], launch: true, stun: 0.6, heavy: true, x: f.x, clash: false, force: true } : { dmg: 14, kb: [40, -40], stun: 0.62, x: f.x, clash: false, force: true }), f, c.x, c.y);
          knuckle(f, 'hF', d.ex ? 2 : 1); m.cam.shake(d.ex ? 12 : 7); m.hitstop = max(m.hitstop, d.ex ? 0.09 : 0.04); Au().play(d.ex ? 'heavy' : 'clang', 0.9);
        }
        f.pose(d.hit ? (d.ex ? K.straight : K.clap) : K.pull, 26); return h >= (d.hit ? T0 + (d.ex ? 0.3 : 0.14) : 0.42);
      },
      cancel(f) { letGo(f.opp); },
    },
    {
      id: 'coilgun', name: 'Coilgun', cd: 6,
      desc: 'Three coils of blue light line up in front of him and he fires himself through them, fist first, right across the arena and through whoever\'s there. Every crystal he goes through blows apart and throws him further. EXECUTE: the coils turn round, and he comes back.',
      icon: ICONS.coil, ai: { range: [140, 640], w: 1.1 },
      start(f) { f.vx = 0; f.face(); exec(f); f.armor = 1; Object.assign(f.d, { ph: 0, t0: 0, n: 0 }); Au().play('charge', 0.9); },
      update(f, t, dt, m) {
        const d = f.d, B = pal(f), D = f.facing, J = f.pup.J;
        if (d.ph === 0) {
          const h = t - d.t0; if (!d.S) d.S = coils(f, D); f.vx = U.damp(f.vx, 0, 16, dt); f.vy = 0; f.grav = 0; f.pose(K.coilW, 26); if (Math.random() < dt * 26) crackle(J.hF.x, J.hF.y, 16, B, 1);
          if (h < 0.25) return false;
          d.ph = 1; d.left = 520; d.S.off = 0.25; d.S = null; f.armor = 0; f.inv = max(f.inv, 0.3); f.passThrough = true; f.pup.snap(K.slug); d.n++;
          f.hitbox(H(f, { ox: 26, oy: -62, hw: 66, hh: 48, life: 0.3, dmg: d.n > 1 ? 22 : 25, kb: [430, -480], heavy: true, launch: true, stun: 0.5, clash: false }));
          FX.add({ type: 'arcwave', x: f.x + D * 40, y: f.y - 62, rot: D > 0 ? 0 : PI, len: 2.4, size: 30, size1: 130, life: 0.24, color: B.lrgb, add: false }); FX.dust(f.x, f.y, 16); m.flash(B.rgb, 0.14); m.cam.shake(13); Au().play('laser', 0.9); Au().play('boom', 0.8); Au().play('whoosh', 1); return false;
        }
        if (d.ph === 1) {
          const v = 2900; f.vx = D * v; f.vy = 0; f.grav = 0; d.left -= v * dt; f.ghost(0.12); f.pose(K.slug, 60); const y = f.y - 74;
          FX.add({ type: 'line', x: f.x - D * 60, y: y + U.rand(-34, 34), rot: D > 0 ? 0 : PI, len: 150, life: 0.16, size: U.rand(3, 8), color: Math.random() < 0.5 ? B.rgb : B.lrgb }); FX.add({ type: 'glow', x: f.x, y, life: 0.26, size: 74, size1: 12, color: B.rgb });
          for (const q of ores(f)) if (abs(q.x - f.x) < v * dt * 0.6 + 26) { q.smash(m, 1.4); d.left += 170; f.inv = max(f.inv, 0.12); m.addHitbox({ owner: f, attach: null, x: q.x, y: -60, hw: 92, hh: 80, life: 0.07, dmg: 12, kb: [220, -560], kbDir: D, launch: true, heavy: true, noCombo: true, element: 'cobalt', clash: false, unblockable: !!d.ex }); FX.ring(q.x, -60, { r0: 14, r1: 130, life: 0.24, color: B.rgb, w: 10 }); m.cam.shake(8); }
          const W = m.arena.width; if (d.left > 0 && f.x > 46 && f.x < W - 46) return false; m.clearHitboxes(f); d.ph = 2; d.t2 = t; f.vx = D * 460; loose(f); FX.dust(f.x, 0, 12); Au().play('slide', 0.7);
        }
        const h = t - d.t2; f.vx = U.damp(f.vx, 0, 7, dt); f.pose(K.skid, 26); if (h < 0.2 && f.onGround && Math.random() < 0.6) FX.dust(f.x + D * 20, 0, 1, D);
        if (d.ex && d.n < 2 && h > 0.1) { f.face(); d.ph = 0; d.t0 = t; return false; } return h >= 0.27;
      },
      cancel(f) { loose(f); },
    },
    {
      id: 'geode', name: 'Geode', cd: 7,
      desc: 'A lunging grab that goes through any guard. Cobalt runs down his arm and closes over the foe until they\'re shut inside a crystal; he lets go, winds up, and puts one punch through it. A new crystal comes up right where they\'re about to land. EXECUTE: he just closes his hand, and it caves in from every side.',
      icon: ICONS.geode, ai: { gb: true, range: [0, 175], w: 1.2 },
      start(f) { f.vx = 0; f.face(); exec(f); },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d, B = pal(f), J = f.pup.J, D = f.facing;
        if (!d.held) {
          if (t < 0.1) { f.face(); f.pose(K.crouch, 26); return false; }
          if (t < 0.36) {
            f.pose(K.claw, 30); f.vx = D * 840; f.ghost(0.05); SL.Steady.shrug(f, o, m, 50, 80, 120);
            if (grabbable(o, m) && abs(o.x - f.x) < 82 && abs(o.y - f.y) < 120) {
              d.held = true; d.ht = t; d.k = 0; d.cr = 0; o.interrupt(); o.setState('strung', true); o.vx = o.vy = 0; o.grav = 0; o.facing = -D; f.vx = 0; Au().play('thunk', 1); Au().play('clang', 0.5);
              m.addEnt(new Prop(f, (ctx, p) => { if (d.done || f.d !== d) return; const c = o.center(); gem(ctx, c.x, c.y - 4, d.k, d.cr, B, sin(p.t * 3) * 0.03); if (d.sp) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, u = U.clamp((d.sp - i * 0.045) / 0.07, 0, 1); if (u <= 0) continue; const r = U.lerp(190, 66, E.out(u)); prism(ctx, c.x + cos(a) * r, c.y + sin(a) * r, 11, 74, a - PI / 2, B, 1 - u * 0.7); } }, (p) => { if (d.done || f.d !== d || f.state !== 'ability') p.dead = true; }));
            } return false;
          }
          f.vx = U.damp(f.vx, 0, 7, dt); f.pose(K.idle, 10); return t >= 0.72;
        }
        const h = t - d.ht; if (!d.done && o.state !== 'strung') return true; f.vx = 0;
        if (h < 0.46) {
          f.pose(K.choke, 22); pin(o, 'neck', J.hF.x, J.hF.y + 3, dt, 24); o.pup.set(Math.floor(h * 9) % 2 ? DANGLE2 : DANGLE, 30); d.k = U.clamp((h - 0.06) / 0.38, 0, 1);
          for (const tt of [0.14, 0.32]) if (h - dt < tt && h >= tt) { heldHit(f, o, 8, { stun: 0.6, noCombo: true }); crackle(J.hF.x, J.hF.y, 16, B, 3); Au().play('crunch', 0.4); Au().play('clang', 0.4); } if (Math.random() < 0.5) FX.add({ type: 'glow', x: U.lerp(J.eF.x, J.hF.x, Math.random()), y: J.hF.y, life: 0.2, size: 24, size1: 4, color: B.rgb }); d.gx = o.x; d.gy = o.y; return false;
        }
        if (h < 0.76) {
          if (!d.shut) { d.shut = true; const c = o.center(); FX.ring(c.x, c.y, { r0: 110, r1: 40, life: 0.16, color: '255,255,255', w: 6 }); Au().play('freeze', 0.9); m.cam.shake(5); if (!d.ex) f.vx = -D * 160; }
          d.k = 1; o.x = U.damp(o.x, f.x + D * 82, 10, dt); o.y = d.gy + sin(h * 9) * 3; o.vx = o.vy = 0; o.pup.set(PO.hurt, 8); f.pose(d.ex ? K.grabUp : K.straightW, 18);
          if (d.ex) { d.sp = max(0.001, h - 0.48); if (Math.floor((h - 0.5) / 0.06) !== d.si && h > 0.5) { d.si = Math.floor((h - 0.5) / 0.06); heldHit(f, o, 4, { noCombo: true }); Au().play('thunk', 0.5); m.cam.shake(4); } } return false;
        }
        if (h < 0.86) { if (!d.pun) { d.pun = true; f.pup.snap(d.ex ? K.squeeze : K.straight); m.hitstop = max(m.hitstop, 0.09); m.cam.shake(12); Au().play('heavy', 1.1); Au().play('clang', 0.8); if (!d.ex) knuckle(f, 'hB', 2); } d.cr = min(1, (h - 0.76) / 0.05); f.pose(d.ex ? K.squeeze : K.straight, 40); return false; }
        if (!d.done) {
          d.done = true; letGo(o); o.inv = 0; const c = o.center(); for (let i = 0; i < 3; i++) cobaltBurst(c.x + U.rand(-24, 24), c.y + U.rand(-50, 50), 8, 1.4, B); FX.ring(c.x, c.y, { r0: 20, r1: 190, life: 0.3, color: B.rgb, w: 13 }); m.flash(B.rgb, 0.14); m.cam.shake(15); Au().play('shatter', 1.1);
          plant(f, o.x + D * 210); o.takeHit(H(f, { dmg: 26, kb: [600, -300], kbDir: D, launch: true, heavy: true, stun: 0.5, x: f.x, clash: false, force: true, unblockable: true }), f, c.x, c.y);
        }
        f.pose(d.ex ? K.squeeze : K.straight, 24); return h >= 1.12;
      },
      cancel(f) { letGo(f.opp); f.d.done = true; },
    },
    {
      id: 'halflife', name: 'Half-Life', cd: 8,
      desc: 'He goes critical. Blue light bursts out of him, then out of every crystal standing, one setting off the next, each gap half the last. Whoever it touches is IRRADIATED for 5s: 15% more damage from him, LOCK twice as fast, and a burn that halves every time it bites. EXECUTE: twice the size, and the crystals survive it.',
      icon: ICONS.half, ai: { range: [0, 190], w: 1.0 },
      start(f) { f.vx = 0; exec(f); f.armor = 1; Au().play('charge', 0.9); },
      update(f, t, dt, m) {
        const d = f.d, B = pal(f);
        if (t < 0.28) { f.pose(K.brood, 22); for (const q of ores(f)) q.lit = max(q.lit, 0.4 + 0.4 * sin(t * 60)); if (Math.random() < dt * 60) { const a = Math.random() * TAU, r = U.rand(80, 150); FX.add({ type: 'glow', x: f.x + cos(a) * r, y: f.y - 62 + sin(a) * r, vx: -cos(a) * r * 4, vy: -sin(a) * r * 4, life: 0.24, size: 18, size1: 3, color: B.rgb }); } if (Math.floor(t / 0.05) !== d.g) { d.g = Math.floor(t / 0.05); Au().play('tick', 0.5); } return false; }
        if (f.at(0.28)) { pulse(f, m, f.x, f.y - 62, d.ex ? 235 : 155, d.ex ? 28 : 22, !!d.ex, true); m.flash(B.rgb, 0.18); Au().play('boom', 0.9); Au().play('zap', 1); const L = ores(f).slice().sort((a, b) => abs(a.x - f.x) - abs(b.x - f.x)); if (L.length) m.addEnt(new Chain(f, L, !!d.ex)); }
        if (t > 0.44) f.armor = 0; f.pose(K.nova, 32); return t >= 0.62;
      },
      cancel(f) { f.armor = 0; },
    },
  ];

  // =====================================================================
  // COBALT JUDGEMENT: his halo comes down, and it was a collider all along
  // =====================================================================
  const RX = 420, RY = 66, RYC = -118;
  const ultimate = {
    name: 'Cobalt Judgement', kanji: '蒼滅', icon: ICONS.sight,
    desc: 'His halo comes down off his head and opens out into a ring as wide as the arena. The magnet throws the foe into it and they go round, and round, faster than anyone can see; he stands in the middle, waits for the crosshair to shut, and puts one punch where they\'re going to be. Then he turns his back, and the cobalt does the rest. Once per match, at 50% HP or lower.',
    start(c, m) {
      const f = c.f, o = c.o, B = pal(f), W = m.arena.width, big = !!(o.def && o.def.boss), dir = U.sign(o.x - f.x) || f.facing;
      const d = c.d = { dir, big, cx: big ? o.x : U.clamp((f.x + o.x) / 2, 470, W - 470), a: dir > 0 ? 0 : PI, w: 0, hu: 0, ret: 0, tr: 0, fade: 1, fl: 0, pil: 0, home: 0, n: 0, last: 0 };
      o.setState('ultVictim', true); o.vx = o.vy = 0; m.gradeT.dark = 0.6; m.grade.tint = '120,160,255'; m.gradeT.tintA = 0.22;
      /** the ring, from angle a0 to a1 */
      const arc = (ctx, a0, a1, w, col, k) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(U.lerp(f.pup.J.head.x, d.cx, k), U.lerp(f.pup.J.head.y - 18, RYC, k), U.lerp(11, RX, k), U.lerp(3, RY, k), 0, a0, a1); ctx.stroke(); };
      const ring = (ctx, front, t) => {
        if (d.hu <= 0.01 || d.fade <= 0) return; const k = d.hu, a0 = front ? 0 : PI, w = U.lerp(3, front ? 15 : 10, k); ctx.save(); ctx.globalAlpha = d.fade; ctx.lineCap = 'butt';
        for (const [ww, col] of [[w * 3, 'rgba(' + B.rgb + ',0.25)'], [w + 6, INK], [w, B.c], [w * 0.35, '#ffffff']]) arc(ctx, a0, a0 + PI, ww, col, k);
        // magnets round it, lighting as they go by
        if (k > 0.98) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.13; if ((sin(a) > 0) !== front) continue; const x = d.cx + cos(a) * RX, y = RYC + sin(a) * RY, z = 0.8 + 0.25 * sin(a), hot = d.w > 0 ? max(0, 1 - abs(U.wrapAngle(a - d.a)) * 1.5) : 0; ctx.save(); ctx.translate(x, y); ctx.scale(z, z); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-13, -20, 26, 40, 5); else ctx.rect(-13, -20, 26, 40); ctx.fillStyle = hot > 0.3 ? '#ffffff' : B.d; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = B.l; ctx.fillRect(-7, -3, 14, 6); ctx.restore(); }
        // the streak they've turned into
        if (d.tr > 0.05) { const n = 26; for (let i = 0; i < n; i++) { const a = d.a - d.tr * i / n; if ((sin(a) > 0) !== front) continue; const q = 1 - i / n; for (const [w2, col] of [[34 * q + 6, 'rgba(' + B.rgb + ',' + (0.5 * q).toFixed(2) + ')'], [12 * q + 2, 'rgba(255,255,255,' + (0.85 * q).toFixed(2) + ')']]) { ctx.strokeStyle = col; ctx.lineWidth = w2; ctx.beginPath(); ctx.ellipse(d.cx, RYC, RX, RY, 0, a - d.tr / n - 0.02, a); ctx.stroke(); } } }
        ctx.restore();
      };
      m.addEnt(new Prop(f, (ctx, p) => {
        ring(ctx, false, p.t);
        // what grows where the punch landed
        if (d.fl > 0.01) { const x = d.fx, y = d.fy; ctx.beginPath(); ctx.rect(x - 600, -900, 1200, 903); ctx.clip(); for (let i = 0; i < 15; i++) { const a = -PI / 2 + (i - 7) * 0.4 + sin(i * 7) * 0.08, u = E.outBack(U.clamp(d.fl * 2.2 - (i * 5 % 7) * 0.12, 0, 1)), h = (150 + (i * 53 % 90)) * u; prism(ctx, x + cos(a) * 4, y + sin(a) * 4, 19 + (i % 3) * 5, h, a + PI / 2, B, max(0, d.hot || 0)); } for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2; prism(ctx, x, y, 15, (62 + (i * 31 % 40)) * E.outBack(U.clamp(d.fl * 2.4 - 0.5, 0, 1)), a, B, max(0, d.hot || 0)); } }
      }, (p) => { if (m.cine !== c) { p.dead = true; f.pup._haloUp = false; if (o.kv && o.kv.own === 'brU') o.kv = null; } else f.pup._haloUp = d.hu > 0.02 || d.home > 0; }, 'back'));
      m.addEnt(new Prop(f, (ctx, p) => {
        ring(ctx, true, p.t); if (d.ret > 0.01) reticle(ctx, d.tx, d.ty, min(1, d.ret), B, p.t, 1);
        if (d.home > 0) { const J = f.pup.J, u = E.in(d.home); haloRing(ctx, J.head.x, U.lerp(-620, J.head.y - 18, u), U.lerp(46, 10.5, u), U.lerp(12, 3, u), B, p.t, 1); }
        if (d.pil > 0.01) { const w = 105 * d.pil, x = d.fx, g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(' + B.rgb + ',0)'); g.addColorStop(0.28, 'rgba(' + B.rgb + ',0.8)'); g.addColorStop(0.5, 'rgba(255,255,255,0.96)'); g.addColorStop(0.72, 'rgba(' + B.rgb + ',0.8)'); g.addColorStop(1, 'rgba(' + B.rgb + ',0)'); ctx.fillStyle = g; ctx.fillRect(x - w, -1300, w * 2, 1300); }
      }, (p) => { if (m.cine !== c) p.dead = true; }));
      Au().play('charge', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, B = pal(f), D = d.dir, pt = d.pt || 0, big = d.big; d.pt = t; const cross = (x) => pt < x && t >= x; if (!big) o.facing = -D;
      // the halo opens
      if (t < 0.65) {
        d.hu = E.inOut(U.clamp((t - 0.12) / 0.5, 0, 1)); f.facing = D; f.y = U.damp(f.y, 0, 12, dt); f.x = U.damp(f.x, big ? d.cx - D * 230 : d.cx, 9, dt); f.pose(t < 0.3 ? K.bowHead : K.nova, 16);
        if (!big) { o.x = U.damp(o.x, d.cx + cos(d.a) * RX, 8, dt); o.y = U.damp(o.y, RYC + 58, 8, dt); o.pup.set(PO.launched, 18); } if (cross(0.2)) Au().play('whirr', 0.9); m.focus = { x: d.cx, y: -190, z: 0.88, k: 5 }; return false;
      }
      d.hu = d.hu < 1 ? 1 : d.hu;
      // round, and round
      if (t < 2.75) {
        const u = (t - 0.65) / 2.1; d.w = U.lerp(3.2, 21, u * u); const a0 = d.a; d.a += d.w * dt; d.tr = min(TAU * 0.96, U.lerp(0.3, TAU * 1.1, u * u)); f.facing = D; f.pose(u < 0.72 ? K.nova : K.straightW, 14); if (u >= 0.72) f.y = U.damp(f.y, 0, 9, dt); else f.y = U.damp(f.y, -26, 4, dt);
        if (!big) { const s = sin(d.a), k = 0.86 + 0.16 * s; o.x = d.cx + cos(d.a) * RX; o.y = RYC + s * RY + 58; o.pup.set(Q.rotPose(PO.launched, -D * (d.a * 1.4)), 60); o.kv = { own: 'brU', sx: k, sy: k, cx: o.x, cy: o.y - 58, hide: u > 0.8 }; }
        if (Math.floor(a0 / PI) !== Math.floor(d.a / PI) && d.n < 8) { d.n++; m.ultHit(c, 9, { stop: 0.02, shake: 5 + d.n, sfx: 'zap', power: 0.8 }); if (!big) cobaltBurst(o.x, o.y - 58, 4, 0.7, B); Au().play('whoosh', 0.5 + d.n * 0.06); }
        d.tx = big ? o.center().x : f.x + D * 82; d.ty = big ? o.center().y : -78; d.ret = U.clamp((u - 0.55) / 0.42, 0, 1); if (cross(2.6)) { Au().play('click', 1); say(d.tx, d.ty - 120, 'LOCKED', B.l, 34); } m.focus = { x: d.cx, y: U.lerp(-190, -150, u), z: U.lerp(0.88, 1.0, u), k: 4 }; return false;
      }
      // where they're going to be
      if (!d.hit) {
        d.hit = true; d.t1 = t; if (!big) { o.kv = null; o.x = f.x + D * 88; o.y = -22; o.pup.place(o.x, o.y, o.facing, false); } else { f.x = o.x - D * 120; } f.pup.snap(K.straight); const q = big ? o.center() : { x: o.x + D * 6, y: -84 }; d.fx = q.x + (big ? 0 : D * 14); d.fy = q.y; d.w = 0;
        m.ultHit(c, 42, { stop: 0.12, shake: 24, sfx: 'heavy', power: 2 }); m.impact(q.x, q.y, 0.12); cobaltBurst(q.x, q.y, 14, 1.6, B); FX.ring(q.x, q.y, { r0: 20, r1: 340, life: 0.4, color: B.rgb, w: 18 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cobaltBurst(d.cx + cos(a) * RX, RYC + sin(a) * RY, 3, 0.8, B); } Au().play('clang', 1.1); Au().play('boom', 1); m.cam.zoomPunch(0.1);
      }
      const h = t - d.t1; d.fade = max(0, 1 - h / 0.14); d.tr = 0; d.ret = h < 0.3 ? 1 : max(0, 1 - (h - 0.3) / 0.15); f.y = 0;
      if (!d.gone && !big) { o.x = d.fx - D * 8; o.y = d.fy + 60; o.vx = o.vy = 0; o.pup.set(PO.hurt2 || PO.hurt, 20); }
      if (h < 0.62) { if (d.fl === 0 && h > 0.03) { Au().play('shatter', 1); Au().play('freeze', 1); m.cam.shake(12); } d.fl = U.clamp(h / 0.45, 0, 1); f.pose(h < 0.4 ? K.straight : K.idle, 14); m.focus = { x: d.fx - D * 40, y: -130, z: 1.25, k: 7 }; return false; }
      // he's already walking away
      if (h < 1.5) {
        d.fl = 1; f.facing = -D; f.pose(h < 1.3 ? K.away : K.snapF, 12); d.home = d.home >= 1 ? 1 : U.clamp((h - 0.68) / 0.42, 0, 1); if (h - dt < 1.1 && h >= 1.1) { Au().play('bell', 0.8); FX.ring(f.pup.J.head.x, f.pup.J.head.y - 18, { r0: 8, r1: 70, life: 0.25, color: B.lrgb, w: 4 }); }
        if (h > 0.62 && h < 1.0) f.x -= D * 60 * dt; d.hot = h > 1.25 ? (h - 1.25) * 3 : 0; if (h - dt < 1.36 && h >= 1.36) { Au().play('click', 1.2); crackle(f.pup.J.hB.x, f.pup.J.hB.y, 14, B, 3); } m.focus = { x: d.fx - D * 60, y: -150, z: 1.1, k: 4 }; return false;
      }
      if (!d.gone) {
        if (!d.lit) { d.lit = true; Au().play('laser', 1.2); m.flash(B.rgb, 0.35); } d.pil = U.clamp((h - 1.5) / 0.08, 0, 1); d.hot = 1; if (t - d.last > 0.12) { d.last = t; m.ultHit(c, 9, { stop: 0.02, shake: 12, sfx: 'zap' }); } m.focus = { x: d.fx, y: -190, z: 0.95, k: 6 }; if (h < 1.9) return false;
        d.gone = true; d.t2 = t; d.fl = 0; d.pil = 0; for (let i = 0; i < 7; i++) cobaltBurst(d.fx + U.rand(-110, 110), d.fy + U.rand(-120, 60), 8, 1.6, B); FX.ring(d.fx, d.fy, { r0: 20, r1: 420, life: 0.5, color: B.rgb, w: 20 }); FX.ring(d.fx, d.fy, { r0: 10, r1: 300, life: 0.4, color: '255,255,255', w: 9 }); m.flash('255,255,255', 0.5); m.gradeT.dark = 0; m.gradeT.tintA = 0; Au().play('shatter', 1.2); Au().play('boom', 1.2); m.ultFinish(c, 108, D * 900, -760);
      }
      f.pose(K.away, 10); m.focus = { x: d.fx, y: -140, z: 0.9, k: 3 }; return t > d.t2 + 0.85;
    },
  };

  // =====================================================================
  // fists
  // =====================================================================
  const thud = (f, j, p) => { knuckle(f, j, p); };
  const combo = [
    { dur: 0.24, cancel: 0.11, lunge: 90, keys: [[0, K.straightW], [0.06, K.jab, U.ease.out], [0.24, K.idle]], hits: [{ t: 0.05, life: 0.05, ox: 58, oy: -84, hw: 44, hh: 30, dmg: 11, kb: [120, -20], stun: 0.32 }], trail: 'handF', trailT: [0.02, 0.1], fx(f) { if (f.at(0.05)) thud(f, 'hF', 0); } },
    { dur: 0.27, cancel: 0.12, lunge: 90, keys: [[0, K.jab], [0.07, K.straight, U.ease.out], [0.27, K.idle]], hits: [{ t: 0.06, life: 0.05, ox: 64, oy: -84, hw: 46, hh: 32, dmg: 13, kb: [150, -30], stun: 0.34 }], trail: 'handB', trailT: [0.03, 0.11], fx(f) { if (f.at(0.06)) thud(f, 'hB', 0); } },
    { dur: 0.36, cancel: 0.18, lunge: 80, keys: [[0, K.slamW], [0.09, K.slamW], [0.13, K.smash, U.ease.out], [0.36, K.idle]], hits: [{ t: 0.12, life: 0.06, ox: 58, oy: -70, hw: 52, hh: 56, dmg: 16, kb: [130, -40], stun: 0.42 }], trail: 'handF', trailT: [0.08, 0.17], fx(f) { if (f.at(0.13)) { thud(f, 'hF', 1); const x = f.x + f.facing * 62; FX.dust(x, 0, 7); FX.decal(x, 0, 60, 'crack', 2.5); f.m.cam.shake(5); Au().play('thunk', 0.6); } } },
    {
      dur: 0.56, cancel: 0.36, lunge: 60, keys: [[0, K.upperW], [0.13, K.upper, U.ease.out], [0.56, K.idle]], hits: [{ t: 0.13, life: 0.08, ox: 52, oy: -98, hw: 54, hh: 66, dmg: 21, kb: [250, -860], launch: true, heavy: true }], trail: 'handF', trailT: [0.06, 0.2],
      // the last one brings some of the floor up with it
      fx(f) { if (!f.at(0.13)) return; thud(f, 'hF', 2); f.m.cam.shake(7); Au().play('heavy', 0.7); Au().play('shatter', 0.5); if (isHim(f) && f.m.phase === 'fight') plant(f, f.x + f.facing * 112, 86); },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.28, grav: 0.55, keys: [[0, K.airW], [0.09, K.airHam, U.ease.out], [0.42, K.air]], hits: [{ t: 0.09, life: 0.12, ox: 44, oy: -30, hw: 54, hh: 52, dmg: 18, kb: [180, 620], stun: 0.4, heavy: true }],
    fx(f, t) { f.pup.trailOn = t > 0.05 && t < 0.2 ? 'handF' : null; if (f.at(0.09)) thud(f, 'hF', 1); },
  };
  /** a plated fist landing: a spear of cobalt goes out through them */
  function spear(f, o) {
    const m = f.m, B = pal(f), J = f.pup.J, h = abs(J.hF.x - f.x) > abs(J.hB.x - f.x) ? J.hF : J.hB, D = f.facing, x = h.x, y = h.y, a = Math.atan2(o.center().y - y, max(30, abs(o.x - x))) * 0.5; m.addEnt(new Prop(f, (ctx, p) => { const u = p.t / 0.26; if (u >= 1) return; ctx.save(); ctx.globalAlpha = u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1; const g = E.outBack(min(1, p.t / 0.05)), r = D > 0 ? PI / 2 + a : -PI / 2 - a; prism(ctx, x, y - 9, 8, 74 * g, r - 0.24 * D, B, 1 - u); prism(ctx, x, y + 9, 8, 66 * g, r + 0.26 * D, B, 1 - u); prism(ctx, x - D * 8, y, 13, 122 * g, r, B, 1 - u); ctx.restore(); }, (p) => { if (p.t > 0.26) p.dead = true; }));
    cobaltBurst(x + D * 70, y, 6, 0.8, B); Au().play('shatter', 0.6); m.cam.shake(5);
  }

  // =====================================================================
  // his head for it
  // =====================================================================
  const [FAULT, LODE, COIL, GEODE, HALF] = [0, 1, 2, 3, 4];
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, L = ores(f), n = L.length, full = (f.sight || 0) >= LOCK_MAX, guarding = o.state === 'block' || o.state === 'blockstun', near = L.filter((q) => abs(q.x - o.x) < 150).length, go = (i) => { ai.press('ab', i); return true; };
    if (guarding && dist < 160 && ai.ok(GEODE) && r < 0.6) return go(GEODE);
    if (full) { if (dist < 160 && ai.ok(GEODE) && r < 0.55) return go(GEODE); if (dist > 150 && dist < 560 && ai.ok(COIL) && r < 0.6) return go(COIL); if (dist < 200 && ai.ok(HALF) && r < 0.4) return go(HALF); }
    // enough of them standing near the foe: set them off
    if (near >= 1 && ai.ok(HALF) && r < 0.2 + near * 0.22) return go(HALF);
    if ((o.state === 'attack' || o.state === 'ability') && dist < 140 && ai.ok(HALF) && r < 0.3) return go(HALF);
    if (n >= 2 && dist > 90 && dist < 580 && ai.ok(LODE) && r < 0.45) return go(LODE);
    if (dist > 200 && dist < 560 && ai.ok(LODE) && !(f.plates > 3) && r < 0.25) return go(LODE);
    if (dist > 170 && dist < 620 && ai.ok(COIL) && !c.threat && r < 0.3) return go(COIL);
    if (n < 3 && dist > 110 && dist < 720 && ai.ok(FAULT) && r < 0.35) return go(FAULT);
    if (dist < 130 && ai.ok(GEODE) && r < 0.2) return go(GEODE);
    if (dist > 110 && dist < 420 && f.dashCd <= 0 && !c.threat && r < 0.45) { ai.mx = c.dir; ai.moveT = 0.2; ai.press('dash'); ai.punishT = 0.35; return true; }
    return false;
  }

  // ---------------- putting it on him ----------------
  const was = { ambient: BR.ambient, deal: BR.onDealHit, front: BR.decor.front };
  Object.assign(BR, { combo, air, abilities, ultimate });
  BR.ai.think = think;
  BR.onDealHit = function (f, o, h, dmg, m) {
    was.deal.call(this, f, o, h, dmg, m);
    if (h.rad) o.bHL = { by: f, dmg: 12, gap: 0.9, t: 0.9 };
    if ((f.plates || 0) > 0 && f.state === 'attack' && !h.plate && !h.noCombo && !h.rad) { f.plates--; f.plateT = 0; (f.plateQ = f.plateQ || []).push({ o, t: 0.045, launch: !!h.launch }); }
  };
  BR.ambient = function (f, dt, m) {
    was.ambient.call(this, f, dt, m); m = m || f.m; const o = f.opp;
    // what the fists were wearing, a moment after the fist
    if (f.plateQ && f.plateQ.length) for (let i = f.plateQ.length - 1; i >= 0; i--) { const q = f.plateQ[i]; q.t -= dt; if (q.t > 0) continue; f.plateQ.splice(i, 1); if (m.phase !== 'fight' || q.o.hp <= 0) continue; const c = q.o.center(); spear(f, q.o); q.o.takeHit({ dmg: 8, kb: q.launch ? [220, -780] : [90, -30], stun: 0.4, launch: q.launch, noCombo: true, plate: true, element: 'cobalt', clash: false, x: f.x }, f, c.x, c.y); }
    if (f.plates > 0) { f.plateT = (f.plateT || 0) + dt; if (f.plateT > 9) { f.plates--; f.plateT = 7.5; } } f.pup.fx.plates = f.plates || 0;
    // the half-life of it
    const q = o && o.bHL; if (q && q.by === f) { q.t -= dt; if (m.phase !== 'fight') o.bHL = null; else if (q.t <= 0) { const c = o.center(); o.takeHit({ dmg: q.dmg, chip: true, unblockable: true, kb: [0, 0], element: 'cobalt', clash: false }, f, c.x, c.y); FX.ring(c.x, c.y, { r0: 60, r1: 12, life: 0.16, color: pal(f).rgb, w: 4 }); Au().play('tick', 1); q.dmg = Math.round(q.dmg / 2); q.gap /= 2; q.t = q.gap; if (q.dmg < 1 || q.gap < 0.05) o.bHL = null; } }
  };
  /** crystal grown over his forearms: more of it, the more punches it's good for */
  BR.decor.front = function (ctx, pup, J, alpha) {
    was.front.call(this, ctx, pup, J, alpha); const n = pup.fx && pup.fx.plates; if (!n || pup.flash > 0) return; const B = pal(pup), s = J.s; ctx.save(); ctx.globalAlpha = alpha;
    [[J.eB, J.hB, Math.floor(n / 2)], [J.eF, J.hF, Math.ceil(n / 2)]].forEach(([a, b, k]) => { if (k <= 0) return; const r = Math.atan2(b.y - a.y, b.x - a.x) + PI / 2, z = (0.62 + 0.12 * k) * s, at = (u) => [U.lerp(a.x, b.x, u), U.lerp(a.y, b.y, u)]; for (const [u, w, h, da] of [[0.35, 5, 22, -0.75], [0.35, 5, 22, 0.75], [0.75, 6, 27, -0.42], [0.75, 6, 27, 0.42], [0.8, 8.5, 35, 0]].slice(k > 2 ? 0 : 2)) { const p = at(u); prism(ctx, p[0], p[1], w * z, h * z, r + da, B, 0); } });
    ctx.restore();
  };
  Object.assign(Q, { prism, lump, Ore, ores, plant, gem, pulse, addPlate });
})();
