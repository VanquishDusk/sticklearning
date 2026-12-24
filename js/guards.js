/* Stick Legends — guards: how each stickman blocks. Everyone has a pose of their own, something of their own to put in
   the way, and their own idea of what happens when it's hit. Only looks and sound: what a block does to the numbers is in
   fighter.js. The guards themselves are in guards-set.js.
   A guard: { p: pose, mv(tmp, g, f): the pose while it's held, back/front(ctx, g, f): drawn behind and in front of them,
              hit(P, g, f): sparks (in the world), up(g, f): as it goes up, tick(g, f, dt), snd: [name, volume, note] }
   Drawing is in their own space: the origin at their feet, +x the way they face, y up the page, 1 = their own size.
   g: { t: seconds held, u: 0..1 how far up it is (it overshoots a touch), k: 1 the moment it's hit .. 0, n: hits taken so far,
        cr: 1 just crushed .. 0, seed, j(name): one of their joints } */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX;
  const Au = () => SL.Audio;
  const { max, min, sin, cos, PI, exp } = Math;
  const UP = 0.15, DOWN = 0.12;
  const tmp = new Array(SL.NP);

  class Guard {
    constructor(f) { this.f = f; this.t = 0; this.w = 0; this.u = 0; this.k = 0; this.n = 0; this.cr = 0; this.on = false; this.seed = 1; this.ht = 9; this.id = ''; }
    /** a joint, in their own space */
    j(n) { const f = this.f, q = f.pup.J[n], s = f.pup.scale || 1; return { x: (q.x - f.x) * f.facing / s, y: (q.y - f.y) / s }; }
    /** a point of theirs, in the world */
    at(x, y) { const f = this.f, s = f.pup.scale || 1; return { x: f.x + x * f.facing * s, y: f.y + y * s }; }
  }
  const set = {};
  const idOf = (f) => { const d = f.def; return d.guardAs || (d.base || d).id; };
  const of = (f) => set[idOf(f)];
  const free = (f) => f.state === 'idle' || f.state === 'run' || f.state === 'air' || f.state === 'land';
  const blocking = (f) => f.state === 'block' || f.state === 'blockstun';
  const stateOf = (f) => f.grd || (f.grd = new Guard(f));

  const G = SL.Guards = {
    set, of, blocking,
    /** every step: how far up it is. It drops the moment they do anything but stand, walk or jump */
    tick(f, dt) {
      const D = of(f), g = f.grd; if (!D || (!g && !blocking(f))) return;
      const S = g || stateOf(f), on = blocking(f), id = idOf(f);
      if (on && (!S.on || S.id !== id)) {
        // held again straight away: it comes back from wherever it had got to
        if (S.w <= 0 || S.id !== id) { S.t = 0; S.n = 0; S.k = 0; S.cr = 0; S.w = 0; S.seed = 1 + Math.floor(Math.random() * 997); }
        S.id = id; S.on = true;
        if (D.up) this.as(f, () => D.up(S, f));
      }
      if (!on && S.on) S.on = false;
      S.w = on ? min(1, S.w + dt / UP) : free(f) ? max(0, S.w - dt / DOWN) : 0;
      const v = S.w - 1; S.u = on ? max(0, 1 + 2.2 * v * v * v + 1.2 * v * v) : S.w * S.w;
      S.t += dt; S.ht += dt; S.k = max(0, S.k - dt / 0.26); S.cr = max(0, S.cr - dt / 0.6);
      if (on && D.tick) this.as(f, () => D.tick(S, f, dt));
    },
    /** what they stand like behind it. Returns false if they have no guard of their own */
    pose(f, dt) {
      const D = of(f); if (!D) return false;
      const S = stateOf(f), b = D.p || (f.def.poses && f.def.poses.block) || SL.POSES.block; SL.copyPose(tmp, b);
      tmp[0] += sin(S.t * 5) * 0.015; tmp[1] += sin(S.t * 5 + 1) * 0.02;
      if (D.mv) D.mv(tmp, S, f);
      // driven back on their heels
      const k = S.k * (D.firm === undefined ? 1 : D.firm);
      tmp[0] -= 0.24 * k; tmp[1] += 0.16 * k; tmp[6] += 0.1 * k; tmp[7] -= 0.34 * k; tmp[8] -= 0.16 * k; tmp[9] -= 0.12 * k; tmp[3] += 0.16 * k; tmp[5] += 0.16 * k;
      if (S.cr > 0) { tmp[0] -= 0.22 * S.cr; tmp[2] += 0.5 * S.cr; tmp[4] -= 0.7 * S.cr; tmp[7] -= 0.35 * S.cr; tmp[9] -= 0.4 * S.cr; }
      f.pup.set(tmp, k > 0.6 ? 46 : D.pk || 30);
      return true;
    },
    /** run fn with the effects it makes in this fighter's own skin colours */
    as(f, fn) { const p = SL.Skins.fxOn(f); try { fn(); } finally { SL.Skins.fxOff(p); } },
    /** a blow landed on it. True: it's been dealt with */
    hit(m, src, f, h, px, py) {
      const D = of(f); if (!D) return false;
      const S = stateOf(f), s = f.pup.scale || 1, p = U.clamp(0.62 + (h.dmg || 10) / 38, 0.7, 1.55);
      if (S.id !== idOf(f)) this.tick(f, 0);
      S.k = 1; S.n++; S.ht = 0; S.w = max(S.w, 0.75);
      if (h.guardBreak) S.cr = 1;
      const P = { x: f.x + f.facing * (D.cx || 50) * s, y: U.clamp(py === undefined ? f.y - 60 * s : py, f.y - 98 * s, f.y - 26 * s), dir: f.facing, p: h.guardBreak ? p * 1.4 : p, n: h.guardBreak ? 2 : 1, src, h };
      FX.add({ type: 'star', x: P.x, y: P.y, life: 0.1, size: 15 * P.p, size1: 27 * P.p, color: '255,255,255', rot: Math.random() * 6 });
      this.as(f, () => D.hit(P, S, f));
      if (D.snd) Au().play(D.snd[0], D.snd[1], D.snd[2]);
      return true;
    },
    draw(ctx, f, layer) {
      const g = f.grd; if (!g || g.w <= 0 || f.kv || !(blocking(f) || free(f))) return;
      const D = of(f); if (!D || !D[layer] || g.id !== idOf(f)) return;
      const flt = D.raw ? null : SL.Skins.filterOf(f), body = (c) => {
        c.save();
        const s = f.pup.scale || 1; c.translate(f.x, f.y); c.scale(f.facing * s, s); c.lineJoin = c.lineCap = 'round';
        // nothing shows through the floor
        if (f.onGround) { c.beginPath(); c.rect(-300, -400, 600, 403); c.clip(); }
        // the whole thing gives a little when it's struck, and reels when it's crushed
        if (!D.still) { const k = g.k * g.k, w = g.cr; c.translate(-7 * k - 6 * w, 0); c.transform(1 - 0.07 * k, 0, 0.05 * k + 0.2 * w, 1, 0, 0); if (g.cr > 0.3) c.translate(sin(g.t * 90) * 2.5 * g.cr, 0); }
        D[layer](c, g, f); c.restore();
      };
      if (flt) SL.Skins.layers(ctx, [{ flt, draw: body }]); else body(ctx);
    },
    /** throw bits off it, back the way the blow came. type: any particle; col: 'r,g,b' or several */
    thr(P, type, n, col, o) {
      o = o || {}; const c = Array.isArray(col) ? col : [col], N = Math.round(n * P.p * P.n);
      for (let i = 0; i < N; i++) {
        const a = (P.dir > 0 ? 0 : PI) + U.rand(-1, 1) * (o.sp === undefined ? 1.15 : o.sp), v = U.rand(0.35, 1) * (o.v || 420) * P.p;
        FX.add({ type, x: P.x + U.rand(-6, 6), y: P.y + U.rand(-1, 1) * (o.h || 16), vx: cos(a) * v, vy: sin(a) * v - (o.up === undefined ? 90 : o.up), ay: o.g === undefined ? 900 : o.g, drag: o.drag || 1.6, life: U.rand(0.32, 0.62) * (o.l || 1),
          size: U.rand(0.7, 1.25) * (o.s || 6), size1: o.s1, color: c[i % c.length], rot: U.rand(0, 6.3), vr: U.rand(-9, 9), len: o.len, alpha: o.a, ch: o.ch ? o.ch[i % o.ch.length] : undefined });
      }
    },
    ring(P, rgb, r, o) { FX.ring(P.x, P.y, Object.assign({ r0: 8, r1: (r || 56) * P.p, life: 0.24, color: rgb, w: 5, add: false }, o)); },
    decay: (S, r) => exp(-S.ht * (r || 6)),
  };
})();
