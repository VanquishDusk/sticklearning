/* Stick Legends — ENTROPY's moves. (Who he is: entropy.js. What he looks like: entropy-look.js. The boss: entropy-boss.js.)
   CHAOS. None of it was meant to be a moveset. Whatever his front arm happens to be right now decides what it does; the hole in his
   chest has other people's furniture in it; he can make two places the same place; a die decides what's true for the next few
   seconds; and if it's going badly he falls to bits and is put back together somewhere else.
   WRONG ARM: a new one grows when he uses it and whenever he dashes. The tag at his feet says what he's got.
   (KIT is a multiplier on everything he does, so the numbers here are what lands, divided by it: n(24) is 24.) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, TAU = Math.PI * 2, PI = Math.PI, INK = SL.INK || '#1c1b1f';
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, E = U.ease;
  const Q = SL.EntropyKit, L = SL.EntropyLook, J = SL.Junk; if (!Q || !Q.def) return;
  const { def: EN, KIT, say, ed, addMeter, unravel, Die, RED, CYAN, YEL, VOID_RGB, hsl, drawDie } = Q;
  // (his skin draws all of this its own way: entropy-ink.js)
  const I = SL.EntropyInk, inky = I.on, junk = (f) => (inky(f) ? I.junk : J), rgbs = (f) => (inky(f) ? I.RGB : [RED, CYAN, YEL]), vrgb = (f) => (inky(f) ? I.RGB[0] : VOID_RGB), chroma = (x, y, k, sp, f) => Q.chroma(x, y, k, sp, inky(f) && I.RGB), dieArt = (f) => (inky(f) ? I.die : drawDie), arms = (f) => (inky(f) ? I.arm : L.limb);
  const Au = () => SL.Audio, n = (x) => x / KIT, COL = ['#ff5fa2', '#ffcf3a', '#4cc2d9', '#8a4be0', '#7ee04a', '#ff7a3a'];
  const [ARM, LOST, HOLES, DICE, UNDONE] = [0, 1, 2, 3, 4];
  const K = Object.assign(Q.K, {
    wind: P(-0.3, -0.1, -1.3, 0.6, 1.1, 1.0, 0.75, -0.6, -0.45, -0.4), sock: P(0.55, 0.1, 1.6, 0.0, -0.9, 0.9, 0.95, -0.7, -0.85, -0.15),
    up: P(-0.15, -0.3, 2.9, 0.1, 0.4, 1.4, 0.45, -0.45, -0.4, -0.25), over: P(0.75, 0.25, 0.9, 0.0, -0.7, 0.8, 1.05, -1.1, -0.6, -0.5),
    dig: P(0.25, 0.55, 0.75, 2.35, 0.55, 2.3, 0.55, -0.65, -0.4, -0.4), fling: P(-0.25, -0.35, 1.55, 0.1, 1.2, 0.2, 0.6, -0.5, -0.6, -0.15),
    butt0: P(-0.45, -0.4, -0.7, 1.1, -0.9, 1.0, 0.65, -0.55, -0.4, -0.3), butt1: P(0.6, 0.45, -1.1, 0.4, -1.3, 0.4, 0.9, -0.8, -0.75, -0.2),
    sit: P(-0.1, 0.1, 0.5, 1.4, -0.5, 0.4, 1.5, -1.4, 1.2, -1.5),
  });
  const isHim = (f) => (f.def.base || f.def).id === 'entropy';
  const grabbable = (o, m) => o && !o.noStag && m.phase === 'fight' && o.hp > 0 && o.inv <= 0 && ['ko', 'ultVictim', 'strung', 'frozen', 'down'].indexOf(o.state) < 0;
  const letGo = (o) => { if (!o) return; o.grav = 1; if (o.state === 'strung') { o.toFree(); o.inv = max(o.inv, 0.1); } };

  // ---------------- odds and ends (the boss uses these too) ----------------
  function bits(x, y, k, sp, f) { for (let i = 0; i < k; i++) { const a = Math.random() * TAU, v = U.rand(0.3, 1) * sp; FX.add({ type: 'pixel', x, y, vx: cos(a) * v, vy: sin(a) * v - 80, life: U.rand(0.35, 0.8), size: U.rand(5, 11), fill: U.pick(inky(f) ? I.C3 : COL), add: false }); } }
  /** something with nobody's name on it: its own update and drawing, gone when update says so */
  class Thing { constructor(o) { this.kind = 'fx'; this.layer = 'front'; this.dead = false; this.t = 0; this.owner = null; Object.assign(this, o); } update(dt, m) { this.t += dt; if (this.step && this.step(dt, m)) this.dead = true; } draw(ctx, m) { this.paint(ctx, m); } }
  /** a piece of furniture in four pieces */
  function smash(m, k, x, y, s, vx, f) {
    if (inky(f)) { const [w, h] = J.size(k), Z = I.shards(x, y, (w + h) / 4 * s, vx); m.addEnt(new Thing({ step(dt) { Z.step(dt); return this.t > 0.75; }, paint(ctx) { Z.paint(ctx, U.clamp((0.75 - this.t) / 0.25, 0, 1)); } })); bits(x, y - h * s * 0.5, 9, 420, f); FX.dust(x, y, 8); Au().play('snap', 0.9); Au().play('pop', 0.6); m.cam.shake(8); return; }
    const [w, h] = J.size(k), S = []; for (let i = 0; i < 4; i++) S.push({ x: 0, y: 0, vx: (vx || 0) * 0.4 + (i % 2 ? 1 : -1) * U.rand(120, 340), vy: (i < 2 ? -1 : -0.55) * U.rand(320, 620), r: 0, vr: U.rand(-9, 9) });
    m.addEnt(new Thing({ layer: 'back', step(dt) { for (const q of S) { q.vy += 1900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; } return this.t > 0.75; }, paint(ctx) { const a = U.clamp((0.75 - this.t) / 0.25, 0, 1); S.forEach((q, i) => { const X = i % 2 ? 0 : -w / 2 - 20, Y = i < 2 ? -h - 20 : -h / 2, cx = X + w / 4 + 10, cy = Y + h / 4 + 10; ctx.save(); ctx.globalAlpha = a; ctx.translate(x + q.x + cx * s, y + q.y + cy * s); ctx.rotate(q.r); ctx.scale(s, s); ctx.beginPath(); ctx.rect(-w / 4 - 10, -h / 4 - 10, w / 2 + 20, h / 2 + 20); ctx.clip(); J.draw(ctx, k, -cx, -cy, 0, 1, 0, true); ctx.restore(); }); } }));
    bits(x, y - h * s * 0.5, 9, 420); FX.dust(x, y, 8); Au().play('crunch', 0.8); Au().play('crumble', 0.6); m.cam.shake(8);
  }
  /** a hole with torn edges: points round (x, y) */
  function torn(x, y, rx, ry, t, seed, f) { if (inky(f)) return I.mouth(x, y, rx, ry, t, seed); const A = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, q = 1 + (i % 2 ? 0.1 : -0.07) + 0.07 * sin(t * 9 + i * 2.3 + seed); A.push([x + cos(a) * rx * q, y + sin(a) * ry * q]); } return A; }
  const trace = (ctx, A) => { ctx.beginPath(); A.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
  function rim(ctx, A, w, t, f) { if (inky(f)) { I.rim(ctx, A, w, t); return; } ctx.lineJoin = 'round'; for (const [dx, c] of [[-5, 'rgba(' + RED + ',0.9)'], [5, 'rgba(' + CYAN + ',0.9)']]) { ctx.save(); ctx.translate(dx + sin(t * 23) * 1.5, 0); trace(ctx, A); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); ctx.restore(); } trace(ctx, A); ctx.strokeStyle = INK; ctx.lineWidth = w + 1; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = w * 0.4; ctx.stroke(); }
  const chest = (f) => { const A = f.pup.J; return { x: (A.neck.x + A.hip.x) / 2, y: (A.neck.y + A.hip.y) / 2 }; };
  const rule = (f, id) => (f.ent && f.ent.rules || []).some((r) => r.id === id && !r.dead);

  // =====================================================================
  // 1. WRONG ARM: nine arms, nine moves
  // =====================================================================
  /** the arm itself, borrowed off his shoulder and drawn as big and as long as the move needs. d.A = [x, y from the shoulder (x forward), size, bend] */
  function bigArm(f) {
    const d = f.d; d.hide = true; f.m.addEnt(new Thing({ owner: f, step() { return f.d !== d || f.state !== 'ability' || d.gone; }, paint(ctx) {
      if (!d.A || (f.kv && f.kv.hide)) return; const S = f.pup.J.sh, D = f.facing, [x, y, k, bend] = d.A, c = { x: S.x + x * D, y: S.y + y }, r = Math.hypot(x, y) || 1, b = { x: (S.x + c.x) / 2 - y / r * bend * D, y: (S.y + c.y) / 2 + x / r * bend }; arms(f)(ctx, d.kind, S, b, c, f.pup.J.s * k, D, f.m.t, false, 7);
    } }));
  }
  const armName = (f, k) => (inky(f) && I.NAMES[k]) || (ARMS[k] || ARMS.flesh).n;
  const lerpA = (a, b, u) => a.map((v, i) => U.lerp(v, b[i], u));
  const REST = [22, 34, 1, 10];
  /** wind up to B, hit C at T, hang there, come home */
  const swing = (d, t, T, B, C, hold, dur) => { const go = T - 0.05; d.A = t < go ? lerpA(REST, B, E.out(min(1, t / (go * 0.85)))) : t < T + hold ? lerpA(B, C, E.out2(min(1, (t - go) / 0.05))) : lerpA(C, REST, E.inOut(min(1, (t - T - hold) / max(0.01, dur - T - hold)))); };
  const ARMS = {
    flesh: { n: 'HAYMAKER', r: [0, 250], T: 0.22, D: 0.56, w: K.wind, p: K.sock,
      A(d, t) { swing(d, t, 0.22, [-62, 0, 2, 26], [214, -4, 3.1, 0], 0.13, 0.56); },
      go(f, m) { f.hitbox({ ox: 150, oy: -84, hw: 128, hh: 50, life: 0.1, dmg: n(34), kb: [640, -430], launch: true, heavy: true, stun: 0.5, clash: false }); FX.add({ type: 'arcwave', x: f.x + f.facing * 226, y: f.y - 86, rot: f.facing > 0 ? 0 : PI, len: 2.2, size: 26, size1: 120, life: 0.22, color: inky(f) ? I.RGB[0] : '240,160,143', add: false }); m.cam.shake(9); Au().play('heavy', 1); Au().play('bell', 0.6); } },
    claw: { n: 'SNIP SNIP', r: [0, 150], T: 0.15, D: 0.54, w: K.wind, p: K.sock,
      A(d, t) { if (t < 0.3) swing(d, t, 0.15, [-40, -20, 2, 20], [104, -2, 3, 6], 0.1, 0.36); else swing(d, t - 0.17, 0.15, [30, -44, 2.8, 20], [122, 6, 3.4, 0], 0.09, 0.37); },
      go(f, m) { f.hitbox({ ox: 90, oy: -76, hw: 76, hh: 46, life: 0.07, dmg: n(15), kb: [40, -20], stun: 0.45, guardBreak: true, bleed: 1, clash: false }); Au().play('slice', 0.9); Au().play('clack', 0.8); },
      tick(f, t, dt, m) { if (f.at(0.32)) { f.hitbox({ ox: 102, oy: -76, hw: 82, hh: 50, life: 0.08, dmg: n(22), kb: [380, -340], launch: true, heavy: true, stun: 0.5, bleed: 1, clash: false }); Au().play('slice', 1); Au().play('clang', 0.6); m.cam.shake(6); } } },
    tentacle: { n: 'COME HERE', r: [40, 420], T: 0.17, D: 0.6, w: K.wind, p: K.sock,
      A(d, t, f) {
        const o = f.opp, S = f.pup.J.sh; if (d.got && o) { const c = o.center(); d.A = [(c.x - S.x) * f.facing, c.y - S.y, 2, 22 * sin(t * 30)]; } else swing(d, t, 0.17, [-50, -20, 1.5, 30], [390, 6, 2.1, 30], 0.1, 0.6);
      },
      go(f, m, d) {
        const o = f.opp; Au().play('whoosh', 0.9); if (!o) return; const dx = (o.x - f.x) * f.facing; SL.Steady.shrug(f, o, m, n(26), 430, 180); if (!(dx > -10 && dx < 430 && abs(o.y - f.y) < 190)) return;
        if (grabbable(o, m)) { d.got = true; d.gt = 0; d.sx = o.x; d.sy = o.y; o.interrupt(); o.setState('strung', true); o.vx = o.vy = 0; o.grav = 0; o.facing = -f.facing; Au().play('splat', 0.9); }
      },
      tick(f, t, dt, m, d) {
        if (!d.got || d.out) return; const o = f.opp; if (!o || o.state !== 'strung') { d.got = false; return; } d.gt += dt; const u = E.in2(min(1, d.gt / 0.24)); o.x = U.lerp(d.sx, f.x + f.facing * 74, u); o.y = U.lerp(d.sy, 0, u) - sin(u * PI) * 46; o.vx = o.vy = 0; o.pup.set(PO.launched, 26);
        if (u >= 1) { d.out = true; d.got = false; letGo(o); o.inv = 0; o.y = 0; o.onGround = true; const c = o.center(); f.pup.snap(K.butt1); o.takeHit({ dmg: n(24), kb: [90, -60], stun: 0.6, unblockable: true, clash: false, element: 'chaos', x: f.x }, f, c.x, c.y); m.cam.shake(8); Au().play('bonk', 1); }
      } },
    bone: { n: 'FETCH', r: [40, 560], T: 0.17, D: 0.38, w: K.up, p: K.over,
      A(d, t) { d.A = t < 0.17 ? lerpA(REST, [-30, -52, 1.6, 10], E.out(t / 0.15)) : null; },
      go(f, m) {
        const D = f.facing, x0 = f.x + D * 40, y = f.y - 82, S = f.pup.J.s; let seen = 0; Au().play('throw', 1); Au().play('whoosh', 0.8);
        m.addEnt(new Thing({ owner: f, x: x0, y, step(dt2) {
          const u = this.t / 0.95, back = u > 0.5, px = this.x; this.x = back ? U.lerp(x0 + D * 540, f.x, E.in2((u - 0.5) * 2)) : x0 + D * 540 * E.out2(u * 2); this.y = y - sin(u * PI) * 26; if (Math.random() < 0.3) FX.add({ type: 'line', x: this.x, y: this.y, rot: 0, len: 40, life: 0.12, size: 3, color: inky(f) ? I.RGB[1] : '245,236,211' });
          if (Math.floor(this.t / 0.13) !== this.w) { this.w = Math.floor(this.t / 0.13); Au().play('swing', 0.35); }
          const o = f.opp, want = back ? 2 : 1; if (seen < want && o && m.phase === 'fight' && abs(o.x - this.x) < 52 + abs(this.x - px) && this.y > o.y - 135 && this.y < o.y + 14) { seen = want; const c = o.center(); if (o.takeHit({ dmg: n(17), kb: back ? [300, -300] : [90, -40], kbDir: back ? -D : D, launch: back, stun: 0.5, element: 'chaos', clash: false, x: this.x - (back ? -D : D) * 20 }, f, c.x, c.y)) { Au().play('bonk', 0.9); bits(c.x, c.y, 4, 240, f); } }
          return u >= 1;
        }, paint(ctx) { if (inky(f)) { I.eight(ctx, this.x, this.y, 30 * S, this.t * 20 * D, 6 * S); return; } ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.t * 26 * D); L.limb(ctx, 'bone', { x: -34, y: 0 }, { x: 0, y: -12 }, { x: 34, y: 0 }, S * 2, 1, this.t, false, 0); ctx.restore(); } }));
      } },
    chair: { n: 'HAVE A SEAT', r: [0, 160], T: 0.3, D: 0.62, w: K.up, p: K.over,
      A(d, t) { d.A = t < 0.24 ? lerpA(REST, [-16, -58, 1.3, 6], E.out(min(1, t / 0.14))) : lerpA([-16, -58, 1.3, 6], [62, 34, 1.3, 6], E.in2(min(1, (t - 0.24) / 0.06))); },
      start(f, m, d) { d.jk = U.pick(['chickenchair', 'toilet', 'legtable', 'tv', 'fishbowl']); m.addEnt(new Thing({ owner: f, step() { return f.d !== d || f.state !== 'ability' || d.broke; }, paint(ctx) { const S = f.pup.J.sh, D = f.facing, A = d.A || REST, t = f.st, u = E.outBack(U.clamp((t - 0.05) / 0.13, 0, 1)), k = E.in2(U.clamp((t - 0.24) / 0.06, 0, 1)); junk(f).draw(ctx, d.jk, S.x + (A[0] + 10) * D, S.y + A[1] + 14, D * U.lerp(-0.35, 1.5, k), 1.05 * u, f.m.t); } })); Au().play('creak', 0.8); },
      go(f, m, d) { const x = f.x + f.facing * 92; f.hitbox({ ox: 88, oy: -62, hw: 78, hh: 78, life: 0.08, dmg: n(34), kb: [120, -120], heavy: true, guardBreak: true, daze: 0.95, clash: false }); d.broke = true; smash(m, d.jk, x, 0, 1.05, f.facing * 240, f); FX.decal(x, 0, 70, 'crack', 3); m.cam.shake(10); Au().play('thunk', 1); Au().play('bonk', 1); } },
    scribble: { n: 'SCRIBBLE', r: [0, 230], T: 0.16, D: 0.84, w: K.wind, p: K.sock,
      A(d, t) { swing(d, t, 0.16, [-30, 10, 1.4, 16], [76 + 12 * sin(t * 50), -4 + 14 * cos(t * 43), 1.7, 6], 0.52, 0.84); },
      start(f, m, d) { m.addEnt(new Thing({ owner: f, step() { return f.d !== d || f.state !== 'ability'; }, paint(ctx) {
        const t = f.st, R = 112 * E.out(U.clamp((t - 0.14) / 0.42, 0, 1)) * (t > 0.7 ? max(0, 1 - (t - 0.7) / 0.12) : 1); if (R < 4) return; const x = f.x + f.facing * 142, y = f.y - 76, k = Math.floor(t * 24); if (inky(f)) { I.attractor(ctx, x, y, R * 1.12, t, min(1, 0.35 + t), 4.4); return; } ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
        for (let p = 0; p < 4; p++) for (const [w, c] of [[6.5, '#fffdf6'], [3, ['#2b4fd8', '#e8384f', '#1c1b1f', '#2b4fd8'][p]]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); let px = 0, py = 0; for (let i = 0; i < 24; i++) { const a = i * 2.2 + 2.6 * L.rnd(i + p * 40, k), q = R * (0.3 + 0.75 * L.rnd(i * 3 + p * 17, k + 5)), X = x + cos(a) * q, Y = y + sin(a) * q * 0.86; if (i) ctx.quadraticCurveTo(px, py, (px + X) / 2, (py + Y) / 2); else ctx.moveTo(X, Y); px = X; py = Y; } ctx.stroke(); } ctx.restore();
      } })); },
      go() {},
      tick(f, t, dt, m, d) { const i = Math.floor((t - 0.18) / 0.095); if (t < 0.18 || i > 4 || i === d.i) return; d.i = i; const z = i === 4, R = 64 + i * 14; f.hitbox({ ox: 142, oy: -76, hw: R, hh: R * 0.8, life: 0.05, dmg: n(z ? 14 : 7), kb: z ? [420, -520] : [16, -20], launch: z, heavy: z, stun: 0.34, clash: false }); Au().play(z ? 'bonk' : 'slice', 0.55); } },
    pixel: { n: 'WRONG PIECE', r: [60, 720], T: 0.16, D: 0.46, w: K.up, p: K.up,
      A(d, t) { d.A = t < 0.3 ? lerpA(REST, [26, -62, 1.7, 0], E.outBack(min(1, t / 0.14))) : lerpA([26, -62, 1.7, 0], REST, E.inOut((t - 0.3) / 0.16)); },
      go(f, m) {
        const o = f.opp, G = 32, S = U.pick([[[-1, 0], [0, 0], [1, 0], [0, 1]], [[-1, 0], [0, 0], [1, 0], [1, 1]], [[-1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[-1, 0], [0, 0], [1, 0], [2, 0]]]), col = U.pick(inky(f) ? I.C3 : ['#7ee04a', '#ffcf3a', '#4cc2d9', '#ff5fa2']); Au().play('tick', 1); if (!o) return;
        const x = Math.round((U.clamp(o.x + o.vx * 0.3, 90, m.arena.width - 90)) / G) * G; let row = 17, hit = false, lock = -1;
        m.addEnt(new Thing({ owner: f, step() {
          if (m.phase !== 'fight' && lock < 0) return true; const want = max(0, 17 - Math.floor(this.t / 0.026));
          if (want !== row) { row = want; if (row % 3 === 0) Au().play('tick', 0.4); }
          if (!hit && lock < 0 && abs(o.x - x) < G * 1.7 + 14 && -row * G > o.y - 135 && o.hp > 0) { const c = o.center(); if (o.takeHit({ dmg: n(30), kb: [160, 260], heavy: true, stun: 0.7, crush: 0.3, element: 'chaos', clash: false, x: x }, f, c.x, c.y - 30)) hit = true; }
          if (row === 0 && lock < 0) { lock = this.t; m.cam.shake(10); FX.dust(x, 0, 10); Au().play('thunk', 1); if (hit) say(x, -150, inky(f) ? 'FULL STOP.' : 'LINE!', col, 26); } if (lock >= 0 && this.t - lock > 0.5) { bits(x, -20, 10, 320, f); Au().play('pop', 0.7); return true; } return false;
        }, paint(ctx) {
          if (inky(f)) { // a very big dot
            const a = lock >= 0 ? this.t - lock : 0, q = lock >= 0 ? 0.24 * sin(min(1, a / 0.16) * PI) : 0, R2 = 44, z = lock >= 0 ? max(0, 1 - max(0, a - 0.34) / 0.16) : 1, y = -R2 - min(17, max(0, 17 - this.t / 0.026)) * G * (lock >= 0 ? 0 : 1); if (lock < 0) for (let i = 0; i < 3; i++) I.ring(ctx, x, 0, (R2 + i * 15) * (0.5 + 0.5 * min(1, this.t / 0.3)), 8 + i * 3, 0, I.C3[i], 3, 2.5); else for (let i = 0; i < 3; i++) { const u = E.out2(min(1, a / 0.4)); I.ring(ctx, x, -2, R2 + (50 + i * 34) * u, (10 + i * 5) * (1 - u * 0.6), 0, I.C3[i], 8 * (1.05 - u), 4); }
            if (lock < 0) I.braid(ctx, { x, y: y - 210 }, { x, y: y - R2 * 0.6 }, 26, 1.4, this.t * 30, 5); ctx.save(); ctx.translate(x, y + R2 * q); ctx.scale((1 + q) * z, (1 - q) * z); I.core(ctx, 0, 0, R2, this.t * 2); ctx.restore(); return;
          }
          const cell = (r, a) => { for (const [i, j] of S) { const X = x + (i - 0.5) * G, Y = -(j + 1 + r) * G; ctx.globalAlpha = a; ctx.fillStyle = INK; ctx.fillRect(X - 3, Y - 3, G + 6, G + 6); } for (const [i, j] of S) { const X = x + (i - 0.5) * G, Y = -(j + 1 + r) * G; ctx.fillStyle = col; ctx.fillRect(X, Y, G, G); ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(X + 3, Y + 3, G - 12, 5); ctx.fillRect(X + 3, Y + 3, 5, G - 12); ctx.fillStyle = 'rgba(28,27,31,0.3)'; ctx.fillRect(X + 5, Y + G - 6, G - 5, 6); } ctx.globalAlpha = 1; };
          if (lock < 0) { ctx.save(); ctx.setLineDash([8, 6]); ctx.strokeStyle = col; ctx.lineWidth = 3; for (const [i, j] of S) ctx.strokeRect(x + (i - 0.5) * G + 3, -(j + 1) * G + 3, G - 6, G - 6); ctx.restore(); }
          cell(row, lock >= 0 ? max(0.1, 1 - max(0, this.t - lock - 0.3) / 0.2) : 1);
        } }));
      } },
    stalk: { n: 'LOOK AT ME', r: [90, 900], T: 0.3, D: 0.66, w: K.reach, p: K.reach,
      A(d, t) { const w = 1 + 0.5 * sin(t * 60) * (t < 0.3 ? 0.1 : 0.04); d.A = t < 0.56 ? lerpA(REST, [58, -14, 3.1 * w, 14], E.outBack(min(1, t / 0.2))) : lerpA([58, -14, 3.1, 14], REST, (t - 0.56) / 0.1); },
      start() { Au().play('charge', 0.8); },
      go(f, m, d) {
        const o = f.opp, D = f.facing, S = f.pup.J.sh, x0 = S.x + D * 84, y0 = S.y - 14; let a = D > 0 ? 0 : PI; if (o) { const c = o.center(); a = Math.atan2(c.y - y0, max(40, (c.x - x0) * D)); a = U.clamp(a, -0.9, 0.5); if (D < 0) a = PI - a; } const ux = cos(a), uy = sin(a);
        m.addEnt(new Thing({ owner: f, step() { return this.t > 0.3; }, paint(ctx) { const u = this.t / 0.3, w = 26 * (1 - u) * (1 + 0.2 * sin(this.t * 90)), x1 = x0 + ux * 1500, y1 = y0 + uy * 1500; if (inky(f)) { I.braid(ctx, { x: x0, y: y0 }, { x: x1, y: y1 }, 24 * (1 - u * 0.7), 9, -this.t * 50, max(0.6, 11 * (1 - u))); return; } ctx.save(); ctx.lineCap = 'round'; for (const [k, c] of [[2.2, 'rgba(224,69,122,0.35)'], [1.3, '#e0457a'], [0.55, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = max(0.5, w * k); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); } ctx.restore(); } }));
        Au().play('laser', 1); m.cam.shake(8); FX.light(x0, y0, 180, inky(f) ? I.RGB[0] : '224,69,122', 0.25, 1); if (uy > 0.03) { const X = x0 + ux * (-y0 / uy); FX.decal(X, 0, 40, 'crack', 3); FX.dust(X, 0, 6); }
        if (!o || m.phase !== 'fight') return; const c = o.center(), rx = c.x - x0, ry = c.y - y0, al = rx * ux + ry * uy, off = abs(rx * uy - ry * ux); if (al > -30 && off < 58) { o.takeHit({ dmg: n(28), kb: [460, -330], kbDir: D, launch: true, heavy: true, stun: 0.5, element: 'chaos', clash: false, x: f.x }, f, c.x, c.y); }
      } },
    lamp: { n: 'BRIGHT IDEA', r: [0, 340], T: 0.18, D: 0.56, w: K.wind, p: K.sock,
      A(d, t) { swing(d, t, 0.18, [-10, -34, 1.8, 16], [64, -6, 2.7, 10], 0.22, 0.56); },
      go(f, m) {
        const o = f.opp, D = f.facing, S = f.pup.J.sh, x0 = S.x + D * 80, y0 = S.y - 4, M = [0, 1, 2, 3, 4, 5].map((i) => ({ a: i * 1.3, r: U.rand(60, 260), s: U.rand(3, 6) })); Au().play('click', 1.1); Au().play('chime', 0.6); FX.light(x0 + D * 150, y0, 320, inky(f) ? '255,220,240' : '255,240,160', 0.3, 1);
        m.addEnt(new Thing({ owner: f, step() { return this.t > 0.42; }, paint(ctx) {
          if (inky(f)) { // rings of it, wider and wider, and you have to look
            const z = max(0, 1 - max(0, this.t - 0.2) / 0.22); ctx.save(); ctx.globalAlpha = z; for (let i = 8; i >= 0; i--) { const v = ((i / 9 + this.t * 2.4) % 1) * min(1, this.t / 0.07); I.ring(ctx, x0 + D * 360 * v, y0 - 20 * v, 5 + 34 * v, 16 + 130 * v, 0, I.C3[i % 3], 3 + 6 * v, 4); } I.spiral(ctx, x0 + D * 6, y0, 26, this.t * 5, 5); ctx.restore(); return;
          }
          const a = this.t < 0.05 ? this.t / 0.05 : max(0, 1 - (this.t - 0.18) / 0.24), g = ctx.createLinearGradient(x0, 0, x0 + D * 360, 0); g.addColorStop(0, 'rgba(255,250,214,0.96)'); g.addColorStop(0.55, 'rgba(255,232,130,0.72)'); g.addColorStop(1, 'rgba(255,220,90,0)'); ctx.save(); ctx.globalAlpha = min(1, a); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, y0 - 24); ctx.lineTo(x0 + D * 360, y0 - 170); ctx.lineTo(x0 + D * 360, y0 + 130); ctx.lineTo(x0, y0 + 24); ctx.fill();
          ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (const q of M) { const x = x0 + D * q.r + sin(this.t * 9 + q.a) * 22, y = y0 + cos(this.t * 11 + q.a * 2) * 50, w = 9 * abs(sin(this.t * 40 + q.a)); ctx.beginPath(); ctx.moveTo(x - 8, y - w); ctx.lineTo(x, y); ctx.lineTo(x + 8, y - w); ctx.stroke(); } ctx.restore();
        } }));
        if (!o || m.phase !== 'fight') return; const c = o.center(), dx = (c.x - f.x) * D; if (dx > 0 && dx < 400 && abs(c.y - y0) < 70 + dx * 0.4 && o.takeHit({ dmg: n(20), kb: [160, -30], kbDir: D, stun: 0.62, unblockable: true, element: 'chaos', clash: false, x: f.x }, f, c.x, c.y)) { o.blind = max(o.blind || 0, 1.8); o.blindX = o.x + U.rand(-260, 260); say(c.x, c.y - 110, inky(f) ? 'CAN\'T LOOK AWAY' : 'CAN\'T SEE!', inky(f) ? I.PALE[0] : '#ffcf3a', 24); }
      } },
  };

  // =====================================================================
  // 2. LOST & FOUND: what's in the hole in his chest today
  // =====================================================================
  const BAG = ['piano', 'duck', 'sofa', 'fridge', 'clock', 'cake', 'tv'];
  /** a thing that has come out of him and is on its way to somebody */
  class Found {
    constructor(f, k, x, y) {
      Object.assign(this, { kind: 'fx', layer: 'front', owner: f, f, k, x, y, t: 0, dead: false, r: 0, s: 0.2, D: f.facing, n: 0, cd: 0, b: 0, sq: 0 }); const o = f.opp, m = f.m, tx = o ? o.x + o.vx * 0.25 : f.x + this.D * 300, dx = U.clamp((tx - x) * this.D, 110, 720), T = 0.46, g = this.g = 2300; [this.w, this.h] = J.size(k); this.S = { piano: 1, duck: 0.95, sofa: 0.95, fridge: 0.9, clock: 0.85, cake: 0.9, tv: 0.9 }[k];
      if (k === 'piano') { this.vx = 0; this.vy = -2300; this.st = 'up'; this.tx = U.clamp(tx, 90, m.arena.width - 90); } else if (k === 'sofa') { this.vx = this.D * 980; this.vy = -240; } else if (k === 'duck') { this.vx = this.D * U.clamp(dx / 0.62, 260, 640); this.vy = -640; } else { this.vx = this.D * dx / T; this.vy = (-y - 0.5 * g * T * T) / T; this.vr = this.D * (k === 'cake' ? 0 : 6); }
    }
    hit(o, h) { const c = o.center(); return o.takeHit(Object.assign({ element: 'chaos', clash: false, stun: 0.5, x: this.x - U.sign(this.vx || this.D) * 10 }, h, { dmg: n(h.dmg) }), this.f, c.x, c.y); }
    near(o, pad) { return abs(o.x - this.x) < this.w * this.S * 0.42 + 18 + (pad || 0) && this.y > o.y - 128 && this.y - this.h * this.S < o.y + 4; }
    end(m, v) { this.dead = true; smash(m, this.k, this.x, min(0, this.y), this.S, v === undefined ? this.vx * 0.5 : v, this.f); }
    update(dt, m) {
      this.t += dt; this.cd -= dt; this.sq = max(0, this.sq - dt * 5); this.s = min(this.S, this.s + dt * 7); const o = this.f.opp, live = m.phase === 'fight' && o && o.hp > 0, D = this.D; if (m.phase !== 'fight' && this.t > 0.1) { this.end(m); return; }
      if (this.k === 'piano') {
        if (this.st === 'up') { this.y += this.vy * dt; if (this.y < -1050) { this.st = 'wait'; this.t0 = this.t; this.x = o ? U.clamp(o.x + o.vx * 0.3, 90, m.arena.width - 90) : this.tx; Au().play('whirr', 0.6); } return; }
        if (this.st === 'wait') { if (this.t - this.t0 < 0.3) return; this.st = 'down'; this.y = -1000; }
        const y0 = this.y; this.y += 3700 * dt; this.r = 0.12 * D; if (live && !this.n && abs(o.x - this.x) < 84 && o.y - 118 < this.y && o.y > y0 - 90) { this.n = 1; if (this.hit(o, { dmg: 40, kb: [240, -560], launch: true, heavy: true })) say(o.x, o.y - 170, 'PLONK!', '#ffffff', 34); }
        if (this.y >= 0) { this.y = 0; this.end(m, 0); Au().play('chime', 1); Au().play('bell', 0.7); m.cam.shake(12); Au().play('heavy', 0.9); if (m.as) m.as.wave = { x: this.x, amp: 9, ph: 0, speed: 18, len: 380, decay: 3.2 }; } return;
      }
      this.vy += this.g * (this.k === 'duck' ? 0.8 : 1) * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.r += (this.vr || 0) * dt; const W = m.arena.width; if (this.x < 30 || this.x > W - 30) { if (this.k === 'duck') { this.vx *= -1; this.x = U.clamp(this.x, 30, W - 30); } else { this.end(m); return; } }
      if (this.k === 'duck') {
        this.r = 0.16 * sin(this.t * 9); if (this.y >= 0) { this.y = 0; this.vy = -720; this.b++; this.sq = 1; if (o) this.vx = U.clamp((o.x - this.x) * 1.5, -520, 520); Au().play('honk', 0.8); FX.dust(this.x, 0, 5); if (this.b > 4) { this.end(m); return; } }
        if (live && this.cd <= 0 && this.n < 3 && this.near(o)) { this.cd = 0.4; this.n++; if (this.hit(o, { dmg: 15, kb: [150, -480], launch: true, noCombo: this.n > 1 })) { this.vy = -700; this.sq = 1; Au().play('honk', 1); } } return;
      }
      if (this.k === 'sofa') {
        if (this.y > 0) { this.y = 0; this.vy = 0; } if (Math.random() < 0.7) FX.dust(this.x - D * 60, 0, 1); this.vx = U.damp(this.vx, 0, 0.7, dt); if (live && !this.n && this.near(o, 12)) { this.n = 1; const r = this.hit(o, { dmg: 32, kb: [760, -330], kbDir: D, launch: true, heavy: true }); if (r === 'hit' || r === 'ko') { this.end(m, D * 700); return; } } if (this.t > 1.05) this.end(m); return;
      }
      if (live && !this.n && this.near(o)) {
        this.n = 1; const kd = { kbDir: D }; let r;
        if (this.k === 'fridge') { r = this.hit(o, Object.assign(kd, { dmg: 18, kb: [80, -40], heavy: true, freeze: 1.0 })); Au().play('freeze', 1); } else if (this.k === 'clock') { r = this.hit(o, Object.assign(kd, { dmg: 22, kb: [80, -40], heavy: true, daze: 1.1 })); Au().play('gong', 0.8); if (r === 'hit') say(o.x, o.y - 170, 'BONG', inky(this.f) ? I.PALE[2] : '#ffcf3a', 32); }
        else if (this.k === 'tv') { r = this.hit(o, Object.assign(kd, { dmg: 26, kb: [260, -360], launch: true, heavy: true, shock: 1.4 })); Au().play('zap', 1); for (let i = 0; i < 5; i++) FX.arc(this.x, this.y - 40, this.x + U.rand(-90, 90), this.y - U.rand(0, 130), { life: 0.16, w: 3, color: inky(this.f) ? I.RGB[i % 3] : '180,230,255', jag: 0.4 }); }
        else { r = this.hit(o, Object.assign(kd, { dmg: 16, kb: [120, -60], stun: 0.7 })); if (r === 'hit') { o.blind = max(o.blind || 0, 1.5); o.blindX = o.x + U.rand(-260, 260); say(o.x, o.y - 170, inky(this.f) ? 'DONUT' : 'CAKE', '#ff9ac0', 32); for (let i = 0; i < 12; i++) FX.add({ type: 'clay', x: o.x, y: o.y - 100, vx: U.rand(-260, 260), vy: U.rand(-360, 60), gravity: 1400, life: 0.6, size: U.rand(6, 12), color: i % 2 ? '255,208,220' : '255,240,220', add: false }); } Au().play('splat', 1); }
        if (r) { this.end(m); return; }
      }
      if (this.y >= 0) { this.y = 0; if (this.k === 'fridge' && live && abs(o.x - this.x) < 120 && o.y > -30 && !this.n) { this.n = 1; this.hit(o, { dmg: 10, kb: [60, -20], chill: 2 }); } this.end(m); }
    }
    draw(ctx, m) {
      if (this.st === 'wait' || this.st === 'down') { const u = this.st === 'down' ? 1 : (this.t - this.t0) / 0.3; ctx.fillStyle = 'rgba(40,14,50,' + (0.15 + 0.35 * u).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(this.x, 3, 78 * (0.35 + 0.65 * u), 9, 0, 0, TAU); ctx.fill(); if (this.st === 'wait') return; }
      ctx.save(); const [w, h] = [this.w, this.h], s = this.s, q = this.sq * 0.28, mid = this.k === 'sofa' || this.k === 'piano' || this.k === 'duck' ? 0 : h * s * 0.5; ctx.translate(this.x, this.y - mid); ctx.rotate(this.r); ctx.scale((this.k === 'duck' ? this.D : 1) * (1 + q), 1 - q); junk(this.f).draw(ctx, this.k, 0, mid, 0, s, m.t); ctx.restore();
    }
  }

  // =====================================================================
  // 3. HERE IS THERE: one hole, two places
  // =====================================================================
  const HX = 44, HY = 84, HYC = -76;
  class Holes {
    constructor(f, ax, bx) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.A = { x: ax, y: HYC }; this.B = { x: bx, y: HYC }; this.t = 0; this.life = 5; this.dead = false; this.seen = new WeakSet(); this.cd = 0; this.fcd = 0; this.lim = []; }
    size() { return E.outBack(U.clamp(this.t / 0.2, 0, 1)) * U.clamp((this.life - this.t) / 0.2, 0, 1); }
    update(dt, m) {
      this.t += dt; this.cd -= dt; this.fcd -= dt; const f = this.f, o = f.opp, P2 = [[this.A, this.B], [this.B, this.A]]; for (const l of this.lim) l.t += dt; this.lim = this.lim.filter((l) => l.t < 0.2); if (this.t > this.life || !isHim(f)) { this.dead = true; for (const h of [this.A, this.B]) chroma(h.x, h.y, 8, 240, f); return; }
      if (Math.random() < dt * 14) { const h = U.pick([this.A, this.B]), a = Math.random() * TAU; FX.add({ type: 'pixel', x: h.x + cos(a) * HX, y: h.y + sin(a) * HY, vx: -cos(a) * 90, vy: -sin(a) * 90, life: 0.35, size: 6, color: U.pick(rgbs(f)), add: false }); }
      if (m.phase !== 'fight' || m.cine || this.t < 0.12) return;
      // what he puts in one comes out of the other, pointing back at him
      for (const h of m.hitboxes.slice()) {
        if (h.owner !== f || h.dead || h.holed || this.seen.has(h)) continue; for (const [a, b] of P2) if (abs(h.x - a.x) < h.hw + 20 && abs(h.y - a.y) < h.hh + HY * 0.8) {
          this.seen.add(h); const c = U.sign(o ? o.x - b.x : f.x - b.x) || 1, w = min(100, max(56, h.hw)); m.addHitbox(Object.assign({}, h, { attach: null, flip: false, hit: new Map(), x: b.x + c * w * 0.8, y: b.y, hw: w, hh: max(48, h.hh), life: max(0.07, h.life || 0.08), kbDir: c, holed: true, clash: false }));
          this.lim.push({ h: b, c, t: 0, k: L.state(f.pup)[Math.random() < 0.5 ? 'armF' : 'armB'], w }); FX.ring(b.x, b.y, { r0: 20, r1: 90, life: 0.16, color: vrgb(f), w: 5 }); Au().play('pop', 0.6); break;
        }
      }
      // anything thrown goes through, and it's his when it comes out
      for (const e of m.ents) if (e.kind === 'proj' && !e.dead && !e.harmless && !this.seen.has(e)) for (const [a, b] of P2) if (abs(e.x - a.x) < HX + (e.r || 8) && abs(e.y - a.y) < HY + (e.r || 8)) {
        this.seen.add(e); const was = e.owner; e.owner = f; e.hit = new Map(); e.target = o; const v = max(520, Math.hypot(e.vx, e.vy)), c = o.center(), an = Math.atan2(c.y - b.y, c.x - b.x); e.x = b.x; e.y = b.y; e.vx = cos(an) * v; e.vy = sin(an) * v; if (e.t !== undefined && e.life) e.life = max(e.life, e.t + 1); chroma(a.x, a.y, 6, 200, f); chroma(b.x, b.y, 6, 200, f); Au().play('teleport', 0.6); if (was !== f) say(b.x, b.y - 110, 'MINE NOW', '#c9a6ff', 24); break;
      }
      // he can go through by dashing. They can go through by not looking where they're going
      const hop = (who) => { for (const [a, b] of P2) if (abs(who.x - a.x) < 30 && who.y > -70) { chroma(a.x, a.y, 8, 260, f); chroma(b.x, b.y, 8, 260, f); Au().play('teleport', 0.8); return [a, b]; } return null; };
      if (f.state === 'dash' && this.fcd <= 0) { const h = hop(f); if (h) { this.fcd = 0.5; f.x = U.clamp(h[1].x + (U.sign((o ? o.x : f.x) - h[1].x) || 1) * 34, 40, m.arena.width - 40); f.ghosting = 0; f.pup.place && f.pup.place(f.x, f.y, f.facing, false); } }
      if (o && this.cd <= 0 && o.inv <= 0 && !o.noStag && o.state !== 'strung' && o.state !== 'down' && o.state !== 'getup' && o.state !== 'ultVictim') { const h = hop(o); if (h) { this.cd = 1.1; const s = U.sign(f.x - h[1].x) || 1; o.x = U.clamp(h[1].x + s * 52, 40, m.arena.width - 40); o.y = min(0, o.y); const c = o.center(); o.takeHit({ dmg: n(12), kb: [140, -90], kbDir: s, unblockable: true, daze: 0.7, element: 'chaos', clash: false, x: h[1].x }, f, c.x, c.y); o.pup.place && o.pup.place(o.x, o.y, o.facing, false); say(o.x, o.y - 170, 'WRONG DOOR', '#c9a6ff', 24); } }
    }
    draw(ctx, m) {
      const k = this.size(); if (k <= 0.02 || !ctx.getTransform) return; const M = ctx.getTransform(), t = m.t, ik = inky(this.f);
      for (const [a, b, s] of [[this.A, this.B, 0], [this.B, this.A, 4]]) {
        const pts = torn(a.x, a.y, HX * k, HY * k, t, s, this.f), p = M.transformPoint({ x: a.x, y: a.y }), q = M.transformPoint({ x: b.x, y: b.y }), w = HX * 1.25 * k * M.a, h = HY * 1.25 * k * M.d, cv = ctx.canvas; ctx.save(); trace(ctx, pts); ctx.clip();
        ctx.fillStyle = '#1b1030'; ctx.fillRect(a.x - 90, a.y - 130, 180, 260); ctx.setTransform(1, 0, 0, 1, 0, 0); const sx = U.clamp(q.x - w, 0, cv.width - 2 * w), sy = U.clamp(q.y - h, 0, cv.height - 2 * h); if (q.x > -w && q.x < cv.width + w) ctx.drawImage(cv, sx, sy, 2 * w, 2 * h, p.x - w, p.y - h, 2 * w, 2 * h);
        // the other side of it is inside out
        if (ik) { ctx.setTransform(M); I.inside(ctx, a.x, a.y, HX * k, HY * k, s ? -t : t); } else { ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(p.x - w, p.y - h, 2 * w, 2 * h); } ctx.restore(); rim(ctx, pts, 4, t, this.f);
      }
      const f = this.f; for (const l of this.lim) { const u = sin(min(1, l.t / 0.2) * PI), x = l.h.x + l.c * (l.w * 1.35) * u; arms(f)(ctx, l.k, { x: l.h.x, y: l.h.y }, { x: (l.h.x + x) / 2, y: l.h.y - 12 }, { x, y: l.h.y + 4 }, f.pup.J.s * 1.9, l.c, t, false, 2); }
    }
  }

  // =====================================================================
  // 4. NEW RULES
  // =====================================================================
  const RULES = [null,
    { id: 'moon', name: 'NO WEIGHT', sub: 'what goes up, stays up', dur: 7, col: '#4cc2d9' }, { id: 'twice', name: 'EVERYTHING TWICE', sub: 'and then again', dur: 7, col: '#ff5fa2' }, { id: 'wrong', name: 'WRONG WAY', sub: 'left is right', dur: 5, col: '#ffcf3a' },
    { id: 'lava', name: 'THE FLOOR IS LAVA', sub: 'just for one of you', dur: 5, col: '#ff7a3a' }, { id: 'rain', name: 'RAINING JUNK', sub: 'mind your head', dur: 4, col: '#8a4be0' }, { id: 'any', name: 'ANYTHING GOES', sub: 'oh no', dur: 6, col: '#7ee04a' }];
  /** a rule that's true for the next few seconds */
  class Rule {
    constructor(f, R) { Object.assign(this, R, inky(f) ? I.RULE[R.id] : null, { kind: 'fx', layer: 'back', f, owner: f, t: 0, dead: false, next: 0.2, tick: 0.5, o: null }); }
    turn(o) { // their left is their right
      this.unturn(); if (!o || !o.ctrl) return; const c = o.ctrl, own = Object.prototype.hasOwnProperty.call(c, 'update'), u = c.update; c.update = function (dt) { u.call(this, dt); o.in.mx = -o.in.mx; }; this.undo = () => { if (own) c.update = u; else delete c.update; }; this.o = o;
    }
    unturn() { if (this.undo) this.undo(); this.undo = null; this.o = null; }
    end() { this.dead = true; this.unturn(); }
    update(dt, m) {
      this.t += dt; const f = this.f, o = f.opp; if (this.t > this.dur || m.phase !== 'fight' || !isHim(f) || f.hp <= 0) { this.end(); return; }
      if (this.id === 'moon') { for (const q of [f, o]) if (q && !q.onGround && !(q.floatT > 0) && !(q.hovering && q.hovering()) && !q.noStag && q.state !== 'ult' && q.state !== 'ultVictim' && q.state !== 'strung' && !(q.state === 'ability')) q.vy -= 2700 * 0.44 * (q.grav || 0) * dt; if (Math.random() < dt * 14) { const v = m.cam.view(); FX.add({ type: 'mote', x: U.rand(v.x0, v.x1), y: U.rand(-60, 0), vy: -U.rand(60, 170), life: 1.3, size: U.rand(4, 8), color: inky(f) ? U.pick(I.RGB) : '120,200,230' }); } }
      if (this.id === 'wrong') { if (o !== this.o && o && o.hp > 0) this.turn(o); for (const h of m.hitboxes) if (h.owner === f && !h.wrong && !h.holed) { h.wrong = true; if (o) h.kbDir = U.sign(f.x - o.x) || 1; } }
      if (this.id === 'lava' && this.t > 0.7 && this.t < this.dur - 0.3 && o && !m.cine) { this.tick -= dt; if (this.tick <= 0 && o.onGround && o.y > -4 && o.inv <= 0 && ['ko', 'strung', 'ultVictim', 'down', 'getup'].indexOf(o.state) < 0) { this.tick = 0.45; const c = o.center(); o.takeHit({ dmg: 7, chip: true, unblockable: true, kb: [0, 0], element: 'chaos', clash: false }, f, c.x, o.y - 10); if (inky(f)) { bits(o.x, -10, 7, 260, f); for (let i = 0; i < 2; i++) FX.ring(o.x, -4, { r0: 8, r1: 60 + i * 30, life: 0.3, color: I.RGB[i], w: 5 }); } else for (let i = 0; i < 6; i++) FX.flame(o.x + U.rand(-20, 20), U.rand(-16, 0), 1, U.rand(-60, 60), -120); Au().play('hiss', 0.5); } }
      if (this.id === 'rain') { this.next -= dt; if (this.next <= 0 && this.t < this.dur - 0.8 && o && !m.cine) { this.next = 0.52; drop(f, U.clamp(o.x + o.vx * 0.4 + U.rand(-70, 70), 80, m.arena.width - 80)); } }
    }
    draw(ctx, m) {
      if (this.id !== 'lava') return; const v = m.cam.view(), t = m.t, a = min(1, this.t / 0.5, (this.dur - this.t) / 0.3); if (inky(this.f)) { I.sea(ctx, v, t, max(0, a)); return; } ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, -8, 0, 70); g.addColorStop(0, '#fff2a8'); g.addColorStop(0.14, '#ffb52e'); g.addColorStop(0.5, '#ff5a2a'); g.addColorStop(1, 'rgba(160,20,40,0.9)');
      ctx.beginPath(); ctx.moveTo(v.x0 - 20, 90); const x0 = Math.floor(v.x0 / 30) * 30; for (let x = x0; x <= v.x1 + 30; x += 30) ctx.lineTo(x, -3 + 5 * sin(x * 0.02 + t * 3) + 3 * sin(x * 0.053 - t * 5)); ctx.lineTo(v.x1 + 20, 90); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,170,0.8)'; for (let i = 0; i < 9; i++) { const x = v.x0 + ((i * 173 + 40) % max(1, v.x1 - v.x0)), u = (t * 0.7 + i * 0.37) % 1; ctx.beginPath(); ctx.arc(x, 16 - 12 * u, 6 * sin(u * PI), 0, TAU); ctx.fill(); } ctx.restore();
    }
  }
  /** one piece of somebody's house, from a great height */
  function drop(f, x) {
    const m = f.m, k = U.pick(['toilet', 'tv', 'duck', 'fridge', 'chickenchair', 'floorlamp', 'fishbowl', 'clock', 'legtable']), s = 0.8, w = J.size(k)[0] * s / 2; let y = -1000, hit = false;
    m.addEnt(new Thing({ owner: f, step(dt) { if (m.phase !== 'fight') return true; if (this.t < 0.5) return false; const y0 = y, o = f.opp; y = min(0, y + 3800 * dt); if (!hit && o && abs(o.x - x) < w * 0.86 + 14 && o.y - 112 < y && o.y > y0 - 90) { hit = true; const c = o.center(); if (o.takeHit({ dmg: n(17), kb: [130, -300], stun: 0.4, launch: true, noCombo: true, element: 'chaos', clash: false, x }, f, c.x, c.y)) Au().play('bonk', 1); } if (y < 0) return false; smash(m, k, x, 0, s, 0, f); return true; },
      paint(ctx) { const u = min(1, this.t / 0.5); ctx.fillStyle = 'rgba(40,14,50,' + (0.14 + 0.34 * u).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(x, 3, w * (0.35 + 0.75 * u), 8, 0, 0, TAU); ctx.fill(); if (this.t >= 0.5) junk(f).draw(ctx, k, x, y, 0.4 * U.clamp(-y / 500, 0, 1), s, m.t); } }));
  }
  /** the die has landed */
  Q.rollFace = function (f, die, m) {
    if (m.phase !== 'fight' || !isHim(f)) return; const S = ed(f), R = RULES[die.face], L2 = S.rules = (S.rules || []).filter((r) => !r.dead); while (L2.length >= (S.unravel > 0 ? 2 : 1)) L2.shift().end();
    const r = m.addEnt(new Rule(f, R)); L2.push(r); say(die.x, -120, r.name + '!', r.col, 38); FX.ring(die.x, die.y, { r0: 10, r1: 260, life: 0.4, color: vrgb(f), w: 10 }); chroma(die.x, die.y, 14, 380, f); m.cam.shake(7); Au().play('chime', 0.9); addMeter(f, 10);
    const o = f.opp; if (R.id === 'any') unravel(f); if (R.id === 'moon' && o && o.onGround && SL.FREESTATES[o.state] && !o.noStag) { o.onGround = false; o.plat = null; o.vy = -460; Au().play('whoosh', 0.8); } if (R.id === 'lava') { Au().play('fire', 1); Au().play('rumble', 0.6); } if (R.id === 'wrong') Au().play('reel', 0.8);
  };
  /** the rule card, under the clock */
  EN.screen = { on: () => false, draw(ctx, f, m) {
    const S = f.ent, UI = SL.UI, ik = inky(f), idx = m.fighters.indexOf(f); if (!S || !S.rules || m.cine) return; S.rules.filter((r) => !r.dead).forEach((r, i) => {
      const s = E.outBack(U.clamp(r.t / 0.2, 0, 1)) * U.clamp((r.dur - r.t) / 0.15, 0, 1); if (s <= 0.01) return; ctx.save(); ctx.translate(640, 168 + (i + idx * 2) * 46); ctx.scale(s, s); ctx.rotate(-0.015); ctx.font = 'italic 900 23px ' + (UI ? UI.FONT : 'sans-serif'); const w = ctx.measureText(r.name).width + 74, left = 1 - r.t / r.dur;
      ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2 + 8, -19); ctx.lineTo(w / 2 + 8, -19); ctx.lineTo(w / 2 - 8, 19); ctx.lineTo(-w / 2 - 8, 19); ctx.closePath(); ctx.fillStyle = ik ? '#121018' : '#fffdf6'; ctx.fill(); ctx.save(); ctx.clip(); if (ik) for (let q = 0; q < 3; q++) { ctx.fillStyle = I.C3[q]; ctx.fillRect(-w / 2 - 8, 9 + q * 3.4, (w + 16) * left, 3.4); } else { ctx.fillStyle = r.col; ctx.fillRect(-w / 2 - 8, 13, (w + 16) * left, 8); } ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      dieArt(f)(ctx, -w / 2 + 20, 0, 11, 0.12, RULES.indexOf(RULES.find((q) => q && q.id === r.id)), 0); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = ik ? '#ffffff' : INK; ctx.fillText(r.name, 14, ik ? 5 : 7); ctx.restore();
    });
  } };

  // =====================================================================
  // 5. COME UNDONE: he falls to bits
  // =====================================================================
  const RINGS = [['#ff3d9a', 40], ['#35ec7c', 31], ['#3a9dff', 22]];
  /** (the first shape he ever had: an ink-black stickman with loops coming out of his head) */
  const plain = (f) => !f.def.style.bodyless;
  function loops(ctx, s, t) { ctx.lineCap = 'round'; for (const d of [1, -1]) RINGS.forEach(([c, R], i) => { const a = t * (1.1 + i * 0.4) * d + i * 1.4, r = R * s * (1 + 0.06 * sin(t * 3 + i)); ctx.beginPath(); ctx.ellipse(cos(a) * r * 0.86, sin(a) * r * 0.86, r, r * (0.8 + 0.16 * sin(t * 2 + i)), a, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 5.2 * s; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 3 * s; ctx.stroke(); }); }
  function plainHead(ctx, s, t, op) {
    ctx.beginPath(); ctx.arc(0, 0, 14 * s, 0, TAU); ctx.fillStyle = '#0b0a10'; ctx.fill(); ctx.strokeStyle = '#f7f4ee'; ctx.lineWidth = 3 * s; ctx.setLineDash([17 * s, 4 * s]); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'round';
    RINGS.forEach(([c], a) => { ctx.beginPath(); for (let j = 0; j <= 60; j++) { const u = j / 60, q = -t * 4 + a * TAU / 3 + u * 4.6, r = (op ? 3 + 5 * op : 0) + u * (op ? 5 : 9.6); ctx.lineTo(cos(q) * r * s, sin(q) * r * s); } ctx.strokeStyle = c; ctx.lineWidth = 1.7 * s; ctx.stroke(); });
    for (const [x, y, r] of [[5, -9, 2.6], [-5, -8, 1.9]]) L.dot(ctx, x * s, y * s, r * s, '#ffffff', 1.2 * s);
  }
  function pieces(f) {
    if (plain(f)) { const s = f.pup.J.s, A = f.pup.J, bit = (at, h, i) => ({ at, draw(ctx, t) { L.tube(ctx, [{ x: 0, y: -h * s }, { x: 5 * s, y: 0 }, { x: 0, y: h * s }], 7 * s, '#121018', s, 0); ctx.strokeStyle = RINGS[i % 3][0]; ctx.lineWidth = 1.6 * s; ctx.beginPath(); for (let j = 0; j <= 10; j++) ctx.lineTo((2.4 * sin(j - t * 6) + 5 * sin(j / 10 * PI)) * s, (-h + j * h * 0.2) * s); ctx.stroke(); } }); return [bit(A.eB, 20, 0), bit(A.kB, 22, 1), bit(A.eF, 20, 2), bit(A.kF, 22, 0), bit(A.sh, 20, 1), { at: A.head, draw(ctx, t) { loops(ctx, s * 0.8, t); plainHead(ctx, s, t); } }].map((p, i) => Object.assign(p, { x: p.at.x, y: p.at.y, r: 0, a: i / 6 * TAU })); }
    const S = L.state(f.pup), s = f.pup.J.s, A = f.pup.J, limb = (k, leg, i, at) => ({ at, draw(ctx, t) { L.limb(ctx, k, { x: 0, y: -22 * s }, { x: 5 * s, y: 0 }, { x: 0, y: 22 * s }, s, 1, t, leg, i * 7); } });
    return [limb(S.armB, false, 0, A.eB), limb(S.legB, true, 1, A.kB), limb(S.armF, false, 2, A.eF), limb(S.legF, true, 3, A.kF), { at: A.sh, draw(ctx, t) { L.along(ctx, { x: 0, y: -18 * s }, { x: 0, y: 18 * s }, 1, (k) => L.torso(ctx, k, s, t)); } }, { at: A.head, draw(ctx, t) { ctx.save(); ctx.scale(1, -1); L.head(ctx, s, t, S.head, S.top, { open: 1.3, wide: 1.15 }); ctx.restore(); } }].map((p, i) => Object.assign(p, { x: p.at.x, y: p.at.y, r: 0, a: i / 6 * TAU }));
  }
  function burst(f, d, m) {
    d.st = 1; d.t1 = f.st; f.inv = max(f.inv, 0.62); f.passThrough = true; f.vx = f.vy = 0; f.grav = 0; d.P = pieces(f); f.kv = { own: 'ent5', hide: true, noShadow: true }; d.sx = f.x; const o = f.opp; d.side = o ? U.sign(o.x - f.x) || f.facing : f.facing; const c = chest(f); chroma(c.x, c.y, 16, 420, f); bits(c.x, c.y, 10, 420, f); Au().play('crumble', 0.9); Au().play('clack', 1); Au().play('boing', 0.7);
    m.addEnt(new Thing({ owner: f, step(dt) {
      if (f.d !== d || f.state !== 'ability' || d.st !== 1) return true; const u = min(1, (f.st - d.t1) / 0.52), o2 = f.opp, far = !o2 || abs(o2.x - d.sx) > 620, cx = far ? d.sx + d.side * 300 * u : U.lerp(d.sx, o2.x, E.out(min(1, u * 1.8))), cy = far ? -80 : U.lerp(-70, o2.center().y, min(1, u * 1.8)), R = 30 + 66 * sin(min(1, u * 1.15) * PI);
      d.P.forEach((p, i) => { p.a += dt * (13 + i); const k = u > 0.78 ? (u - 0.78) / 0.22 : 0, X = U.lerp(cx + cos(p.a) * R * 1.2, d.ex === undefined ? cx : d.ex, k), Y = U.lerp(cy + sin(p.a) * R, -62, k); p.x = U.damp(p.x, X, 20, dt); p.y = U.damp(p.y, min(-8, Y), 20, dt); p.r += dt * (9 + i * 2) * (i % 2 ? 1 : -1); }); return false;
    }, paint(ctx) {
      // (in the skin he's one long line, really: all of it comes undone and runs through every piece)
      if (inky(f)) { const n = d.P.length; for (let i = 0; i < 3; i++) { const q = d.P.map((p, j) => ({ x: p.x + 16 * sin(m.t * 13 + j * 2 + i * 2.1), y: p.y + 16 * cos(m.t * 11 + j * 1.7 + i * 2.1) })); ctx.beginPath(); for (let j = 0; j <= n; j++) { const a = q[j % n], b = q[(j + 1) % n]; if (!j) ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2); else ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2); } I.two(ctx, I.C3[i], 4, 3.4); } }
      for (const p of d.P) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); p.draw(ctx, m.t); ctx.restore(); } } }));
  }
  const whole = (f) => { if (f.kv && f.kv.own === 'ent5') f.kv = null; f.passThrough = false; f.grav = 1; };

  const line = (ctx, s, ...a) => { ctx.beginPath(); a.forEach((p, i) => (i ? ctx.lineTo(p[0] * s, p[1] * s) : ctx.moveTo(p[0] * s, p[1] * s))); ctx.stroke(); };
  const abilities = [
    {
      id: 'arm', name: 'Wrong Arm', cd: 3.2,
      desc: 'He hits them with whatever his front arm is right now (the tag at his feet says which). A fist the size of a door, a claw, a tentacle that drags them in, a bone that comes back, a chair, a scribble, a falling block, an eye with a laser in it, a very bright lamp. A new one grows afterwards, and every time he dashes.',
      icon(ctx, s) { ctx.lineWidth = 0.1 * s; line(ctx, s, [-0.42, 0.34], [-0.2, 0.02], [0.02, 0.1]); ctx.save(); ctx.translate(0.2 * s, -0.04 * s); for (const k of [1, -1]) { ctx.save(); ctx.rotate(-0.5 + k * 0.35); ctx.beginPath(); ctx.moveTo(-0.14 * s, 0); ctx.quadraticCurveTo(0.06 * s, k * 0.26 * s, 0.32 * s, k * 0.02 * s); ctx.quadraticCurveTo(0.1 * s, k * 0.05 * s, -0.14 * s, 0); ctx.fill(); ctx.restore(); } ctx.restore(); ctx.beginPath(); ctx.arc(-0.24 * s, -0.28 * s, 0.09 * s, 0, TAU); ctx.fill(); },
      ai: { gb: true, range: [0, 400], w: 1.1 },
      start(f, m) { const d = f.d; f.vx *= 0.2; f.face(); d.kind = L.state(f.pup).armF; d.S = ARMS[d.kind] || ARMS.flesh; d.A = REST; bigArm(f); if (d.S.start) d.S.start(f, m, d); const L2 = m.callouts, q = L2 && L2[L2.length - 1]; if (q && q.f === f) q.name = armName(f, d.kind); Au().play('creak', 0.4); },
      update(f, t, dt, m) {
        const d = f.d, S = d.S; if (t < S.T) f.face(); S.A(d, t, f); f.pose(t < S.T - 0.06 ? S.w : t < S.D - 0.12 ? S.p : K.idle, t < S.T - 0.06 ? 20 : 46); f.vx = U.damp(f.vx, 0, 9, dt); if (f.at(S.T)) { S.go(f, m, d); addMeter(f, 5); } if (S.tick) S.tick(f, t, dt, m, d);
        if (t < S.D || d.got) return false; d.gone = true; L.reroll(f.pup, 'armF'); return true;
      },
      cancel(f) { if (f.d.got) letGo(f.opp); f.d.gone = true; L.reroll(f.pup, 'armF'); },
    },
    {
      id: 'lost', name: 'Lost & Found', cd: 4.8,
      desc: 'He reaches into the hole in his chest and throws whatever he finds. A piano (it comes down again), a duck that bounces after them, a sofa, a fridge that freezes them, a clock that stuns them, a television with a lot of electricity in it, or a cake (he has some first, and gets a little health back).',
      icon(ctx, s) { ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.ellipse(-0.06 * s, 0.24 * s, 0.38 * s, 0.13 * s, 0, 0, TAU); ctx.stroke(); ctx.save(); ctx.rotate(0.22); ctx.fillRect(-0.2 * s, -0.42 * s, 0.4 * s, 0.32 * s); ctx.fillRect(-0.26 * s, -0.16 * s, 0.52 * s, 0.1 * s); ctx.fillRect(-0.18 * s, -0.08 * s, 0.06 * s, 0.26 * s); ctx.fillRect(0.12 * s, -0.08 * s, 0.06 * s, 0.26 * s); ctx.restore(); },
      ai: { range: [120, 640], w: 1.0, poke: true },
      start(f) { const S = ed(f); if (!S.bag || !S.bag.length) S.bag = U.shuffle(BAG.slice()); f.d.k = S.bag.pop(); f.vx *= 0.3; f.face(); Au().play('whirr', 0.6); },
      update(f, t, dt, m) {
        const d = f.d, D = f.facing; f.vx = U.damp(f.vx, 0, 10, dt);
        if (t < 0.24) { f.face(); f.pose(K.dig, 24); if (f.at(0.02)) m.addEnt(new Thing({ owner: f, step() { return this.t > 0.42 || f.d !== d; }, paint(ctx) { const c = chest(f), k = sin(min(1, this.t / 0.42) * PI), A = torn(c.x + f.facing * 6, c.y, 34 * k, 42 * k, m.t, 1, f); trace(ctx, A); ctx.fillStyle = inky(f) ? I.BLK : '#1b1030'; ctx.fill(); rim(ctx, A, 3.4, m.t, f); if (this.t < 0.24) { ctx.save(); trace(ctx, A); ctx.clip(); junk(f).draw(ctx, d.k, c.x + f.facing * 8, c.y + 40, 0.3 * sin(this.t * 40), 0.36, m.t); ctx.restore(); } } })); if (Math.random() < dt * 30) FX.add({ type: 'pixel', x: f.x + U.rand(-20, 40) * D, y: f.y - U.rand(40, 110), vx: U.rand(-90, 90), vy: U.rand(-90, 90), life: 0.3, size: 6, color: U.pick(rgbs(f)), add: false }); return false; }
        if (f.at(0.24)) { const c = chest(f); if (d.k === 'cake') { const h = min(55, f.maxHp - f.hp); f.hp += h; if (h > 0) say(f.x, f.y - 190, '+' + Math.round(h), '#8df08a', 28); Au().play('chomp', 1); } m.addEnt(new Found(f, d.k, c.x + D * 34, c.y + 20)); chroma(c.x + D * 20, c.y, 8, 260, f); Au().play('throw', 1); Au().play('pop', 0.8); f.vx = -D * 150; addMeter(f, 6); m.cam.shake(4); }
        f.pose(d.k === 'piano' ? K.up : K.fling, 34); return t >= 0.5;
      },
      cancel() {},
    },
    {
      id: 'holes', name: 'Here Is There', cd: 9,
      desc: 'Tears a hole next to him and another behind the foe, and for five seconds they\'re the same hole. Any blow he puts into one comes out of the other, so he can hit them from behind; anything thrown into one comes out as his; he can dash through. If they walk into one it spits them out dazed.',
      icon(ctx, s) { ctx.lineWidth = 0.075 * s; for (const x of [-0.29, 0.29]) { ctx.beginPath(); ctx.ellipse(x * s, 0, 0.14 * s, 0.37 * s, 0, 0, TAU); ctx.stroke(); } ctx.lineWidth = 0.1 * s; line(ctx, s, [-0.5, 0], [-0.3, 0]); line(ctx, s, [0.3, 0], [0.12, 0]); ctx.beginPath(); ctx.arc(0.06 * s, 0, 0.09 * s, 0, TAU); ctx.fill(); },
      ai: { range: [90, 620], w: 0.9, setup: true },
      start(f) { f.vx *= 0.3; f.face(); Au().play('charge', 0.4); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt); if (t < 0.17) { f.face(); f.pose(K.rip0, 24); return false; }
        if (f.at(0.17)) { const o = f.opp, D = f.facing, W = m.arena.width, S = ed(f); if (S.holes && !S.holes.dead) S.holes.dead = true; let bx = o ? o.x + D * 118 : f.x + D * 460; if (bx > W - 50 || bx < 50) bx = o ? U.clamp(o.x, 60, W - 60) - D * 118 : W / 2; const ax = U.clamp(f.x + D * 92, 50, W - 50); if (abs(bx - ax) < 150) bx = U.clamp(ax + D * 210, 50, W - 50); if (abs(bx - ax) < 100) bx = ax - D * 260; S.holes = m.addEnt(new Holes(f, ax, bx)); for (const x of [ax, bx]) { chroma(x, HYC, 12, 340, f); FX.ring(x, HYC, { r0: 10, r1: 130, life: 0.28, color: vrgb(f), w: 7 }); } Au().play('slice', 1); Au().play('teleport', 0.9); m.cam.shake(5); addMeter(f, 6); }
        f.pose(K.rip1, 34); return t >= 0.36;
      },
      cancel() {},
    },
    {
      id: 'dice', name: 'New Rules', cd: 10,
      desc: 'Rolls a big die, and whatever comes up is true for a while. 1: nothing weighs much. 2: everything he does happens twice. 3: the foe\'s left is their right, and his blows knock them towards him. 4: the floor is lava, for them. 5: it rains furniture. 6: anything goes, and he UNRAVELS on the spot.',
      icon(ctx, s) { ctx.lineWidth = 0.07 * s; ctx.lineJoin = 'round'; ctx.save(); ctx.rotate(0.2); ctx.strokeRect(-0.32 * s, -0.32 * s, 0.64 * s, 0.64 * s); for (const p of [[-0.16, -0.16], [0.16, -0.16], [0, 0], [-0.16, 0.16], [0.16, 0.16]]) { ctx.beginPath(); ctx.arc(p[0] * s, p[1] * s, 0.065 * s, 0, TAU); ctx.fill(); } ctx.restore(); },
      ai: { range: [170, 760], w: 0.9, setup: true },
      start(f) { f.vx *= 0.3; f.face(); Au().play('dice', 0.6); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt); if (t < 0.15) { f.face(); f.pose(K.toss0, 24); return false; }
        if (f.at(0.15)) { const S = ed(f); let face; do face = 1 + Math.floor(Math.random() * 6); while (face === S.last || (S.unravel > 0 && face === 6)); S.last = face; const h = f.pup.J.hF; m.addEnt(new Die(f, h.x, h.y, f.x + f.facing * 170, face)); Au().play('throw', 0.8); }
        f.pose(K.toss1, 34); return t >= 0.34;
      },
      cancel() {},
    },
    {
      id: 'undone', name: 'Come Undone', cd: 9,
      desc: 'He falls to pieces. Nothing can hit him while he\'s in bits; the bits go and have a bite of the foe, then put themselves back together behind them in a different order, with nearly half the health he lost in the last few seconds. Works as an answer: hit him just as he starts and he\'s already come apart.',
      icon(ctx, s) { ctx.beginPath(); ctx.arc(-0.02 * s, -0.24 * s, 0.13 * s, 0, TAU); ctx.fill(); ctx.lineWidth = 0.1 * s; ctx.lineCap = 'round'; line(ctx, s, [-0.02, 0], [0.02, 0.18]); line(ctx, s, [-0.38, -0.16], [-0.22, 0.02]); line(ctx, s, [0.38, -0.2], [0.24, 0]); line(ctx, s, [-0.3, 0.4], [-0.16, 0.24]); line(ctx, s, [0.34, 0.38], [0.2, 0.28]); },
      ai: { range: [0, 420], w: 0.8, aa: true },
      start(f) { f.vx *= 0.2; Object.assign(f.d, { st: 0, n: 0 }); Au().play('creak', 0.8); },
      onHitTaken(f, h, src, m) { if (f.d.st !== 0 || h.unblockable && h.force) return undefined; burst(f, f.d, m); say(f.x, f.y - 170, 'OOPS', '#ffffff', 30); m.hitstop = max(m.hitstop, 0.05); return 'block'; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; if (d.st === 0) { f.pose(Math.floor(t * 50) % 2 ? K.idle2 : K.shrug, 40); if (t >= 0.13) burst(f, d, m); return false; }
        if (d.st === 1) {
          const u = t - d.t1; f.vx = f.vy = 0; f.inv = max(f.inv, 0.08); const near = o && abs(o.x - d.sx) <= 620, W = m.arena.width;
          if (near && d.n < 4 && u > 0.14 + d.n * 0.075) { const z = d.n++ === 3, c = o.center(); o.takeHit({ dmg: n(z ? 10 : 6), kb: z ? [140, -60] : [10, -10], stun: 0.42, element: 'chaos', clash: false, noCombo: !z, x: d.sx }, f, c.x + U.rand(-16, 16), c.y + U.rand(-24, 24)); Au().play('chomp', 0.7); }
          let ex = near ? o.x + d.side * 86 : d.sx + d.side * 300; if (ex < 45 || ex > W - 45) ex = near ? o.x - d.side * 86 : U.clamp(ex, 45, W - 45); d.ex = ex; if (u < 0.52) return false;
          d.st = 2; d.t2 = t; f.x = ex; f.y = 0; f.onGround = true; f.plat = null; whole(f); f.face(); f.pup.place && f.pup.place(f.x, f.y, f.facing, false); L.reroll(f.pup); f.pup.snap(K.up); f.inv = max(f.inv, 0.14); const S = ed(f), got = (S.hurt || []).reduce((a, q) => a + (m.t - q[0] < 2.8 ? q[1] : 0), 0), heal = Math.round(min(f.maxHp - f.hp, got * 0.4)); S.hurt = []; if (heal > 0) { f.hp += heal; say(f.x, f.y - 190, '+' + heal, '#8df08a', 28); } const c = chest(f); chroma(c.x, c.y, 14, 360, f); FX.ring(c.x, c.y, { r0: 90, r1: 16, life: 0.2, color: vrgb(f), w: 7 }); Au().play('snap', 1); Au().play('pop', 0.9); addMeter(f, 8);
        }
        f.pose(K.shrug, 22); return t - d.t2 >= 0.16;
      },
      cancel(f) { whole(f); f.d.st = 3; },
    },
  ];

  // =====================================================================
  // ALL OF IT
  // =====================================================================
  const W = 1280, H = 720, WL = 0.66, W0 = 0.5, NW = 5, WEND = W0 + WL * NW;
  /** the places they fall through. Each: paint(ctx, t, u, D) on a 1280x720 screen; at(u) = where they are [x, y, size, turn]; hits = when */
  const WORLDS = [
    { // somebody's homework
      sfx: ['slice', 'thunk'], hits: [0.56], at: (u) => [640 + 40 * sin(u * 5), U.lerp(150, 400, u < 0.56 ? E.in2(u / 0.56) : 1 + (u - 0.56) * 0.5), 1.5, u * 3],
      paint(ctx, t, u) {
        ctx.fillStyle = '#fbf7ea'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#c5dbf0'; ctx.lineWidth = 2; ctx.beginPath(); const o = -u * 160; for (let y = o % 40; y < H; y += 40) { ctx.moveTo(0, y); ctx.lineTo(W, y); } for (let x = 0; x < W; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, H); } ctx.stroke(); ctx.strokeStyle = '#f08a8a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(170, 0); ctx.lineTo(170, H); ctx.stroke();
        ctx.fillStyle = '#e8384f'; ctx.font = 'italic 900 150px "Comic Sans MS", cursive, sans-serif'; ctx.textAlign = 'center'; ctx.save(); ctx.translate(1060, 180); ctx.rotate(-0.16); ctx.fillText('F', 0, 50); ctx.strokeStyle = '#e8384f'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, 0, 100, 92, 0.2, 0.3, TAU * 1.04); ctx.stroke(); ctx.restore();
        ctx.fillStyle = '#5f7fae'; ctx.font = '900 44px "Comic Sans MS", cursive, sans-serif'; ctx.fillText('2 + 2 = fish', 390, 170); ctx.fillText('x = him', 330, 590); ctx.strokeStyle = '#2b4fd8'; ctx.lineWidth = 6; ctx.lineCap = 'round'; const k = Math.floor(t * 10); for (let p = 0; p < 3; p++) { ctx.beginPath(); for (let i = 0; i < 40 * min(1, u * 1.7); i++) { const a = i * 0.33 + p * 2; ctx.lineTo(640 + cos(a) * (170 + 18 * L.rnd(i, p + k)), 400 + sin(a) * (120 + 14 * L.rnd(i + 9, p + k))); } ctx.stroke(); }
      },
      over(ctx, t, u) { const k = u < 0.56 ? E.in(u / 0.56) : 1 - (u - 0.56) * 0.5; ctx.save(); ctx.translate(U.lerp(1300, 648, k), U.lerp(-420, 392, k)); ctx.rotate(0.55); ctx.scale(6, 6); J.draw(ctx, 'pencil', 0, 0, 0, 1, t); ctx.restore(); },
    },
    { // the bottom of something
      sfx: ['splash', 'chomp'], hits: [0.62], at: (u) => [U.lerp(420, 560, u), 380 + 26 * sin(u * 7), 1.35, 0.5 + u * 1.6],
      paint(ctx, t, u) {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1f8fb8'); g.addColorStop(0.5, '#0d4a78'); g.addColorStop(1, '#04142c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(190,240,255,0.10)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(120 + i * 230, 0); ctx.lineTo(240 + i * 230, 0); ctx.lineTo(120 + i * 200 + 40 * sin(t + i), H); ctx.lineTo(-60 + i * 200, H); ctx.fill(); }
        ctx.strokeStyle = 'rgba(215,245,255,0.75)'; ctx.lineWidth = 3; for (let i = 0; i < 22; i++) { const y = H - ((t * (120 + i * 13) + i * 97) % (H + 60)), x = (i * 173) % W + 14 * sin(t * 4 + i); ctx.beginPath(); ctx.arc(x, y, 4 + (i % 5) * 4, 0, TAU); ctx.stroke(); }
      },
      over(ctx, t, u) { // a very large fish
        const k = u < 0.62 ? E.in2(u / 0.62) : 1, X = U.lerp(1750, 868, k), op = u < 0.52 ? 0.62 * min(1, u * 4) : 0.62 * max(0, 1 - (u - 0.52) / 0.1), Y = 390; ctx.save(); ctx.translate(X, Y); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 12; const tooth = (x, y, w, h) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w * 0.4, y + h); ctx.closePath(); ctx.fillStyle = '#fffbe8'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); ctx.lineWidth = 12; };
        ctx.beginPath(); ctx.ellipse(230, 0, 330, 270, 0, 0, TAU); ctx.fillStyle = '#4a2f6b'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e0457a'; ctx.beginPath(); ctx.ellipse(20, 0, 200, 170 * (0.2 + op), 0, 0, TAU); ctx.fill();
        for (const s of [-1, 1]) { ctx.save(); ctx.rotate(-s * op * 0.75); ctx.beginPath(); ctx.moveTo(260, 0); ctx.lineTo(-330, 0); ctx.quadraticCurveTo(-360, s * 120, -180, s * 190); ctx.quadraticCurveTo(60, s * 290, 330, s * 230); ctx.closePath(); ctx.fillStyle = s < 0 ? '#5b3a82' : '#4a2f6b'; ctx.fill(); ctx.stroke(); for (let i = 0; i < 7; i++) tooth(-320 + i * 74, 0, 58, -s * (i % 2 ? 58 : 88)); if (s < 0) L.eye(ctx, -70, -150, 62, '#ffcf3a', 1, -0.8, 0.5, 10, null); ctx.restore(); }
        ctx.beginPath(); ctx.moveTo(40, -240); ctx.quadraticCurveTo(-120, -420, -330, -300 + 14 * sin(t * 6)); ctx.stroke(); ctx.fillStyle = 'rgba(255,246,170,0.35)'; ctx.beginPath(); ctx.arc(-340, -286 + 14 * sin(t * 6), 74, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(-340, -286 + 14 * sin(t * 6), 30, 0, TAU); ctx.fill(); ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
      },
    },
    { // quarter to fish
      sfx: ['tick', 'gong'], hits: [0.6], at: (u) => (u < 0.6 ? [640 + 128, 300, 1.4, -0.4] : [768 + (u - 0.6) * 1500, 300 + (u - 0.6) * 260, 1.4, u * 22]),
      paint(ctx, t, u) {
        ctx.fillStyle = '#7a4a24'; ctx.fillRect(0, 0, W, H); const gear = (x, y, r, a, c) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); for (let i = 0; i < 24; i++) { const q = i / 24 * TAU, k = i % 2 ? r : r * 1.16; ctx.lineTo(cos(q - 0.09) * k, sin(q - 0.09) * k); ctx.lineTo(cos(q + 0.09) * k, sin(q + 0.09) * k); } ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.4, 0, TAU); ctx.fillStyle = '#7a4a24'; ctx.fill(); ctx.stroke(); ctx.restore(); };
        gear(120, 150, 170, t * 2, '#c98a3c'); gear(1180, 560, 210, -t * 1.6, '#c98a3c'); gear(1130, 90, 120, t * 3, '#e3b341'); gear(150, 640, 140, -t * 2.4, '#e3b341'); ctx.beginPath(); ctx.arc(640, 360, 344, 0, TAU); ctx.fillStyle = '#fff6dc'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = '#e3b341'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(640, 360, 322, 0, TAU); ctx.stroke();
        ctx.fillStyle = INK; ctx.font = '900 62px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';['7', '3', '?', '12', '12', 'IX', '0', '!', '3', '5', '-1', '8'].forEach((q, i) => { const a = i / 12 * TAU - PI / 2; ctx.fillText(q, 640 + cos(a) * 264, 360 + sin(a) * 264); }); ctx.textBaseline = 'alphabetic';
        const hand = (a, l, w, c) => { ctx.save(); ctx.translate(640, 360); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-40, -w); ctx.lineTo(l * 0.8, -w); ctx.lineTo(l * 0.8, -w * 2.4); ctx.lineTo(l, 0); ctx.lineTo(l * 0.8, w * 2.4); ctx.lineTo(l * 0.8, w); ctx.lineTo(-40, w); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); };
        hand(t * -5, 170, 11, '#8a4be0'); const a1 = -0.44; hand(u < 0.6 ? a1 - TAU * (1 - E.in(u / 0.6)) * 1.1 : a1 + (u - 0.6) * 5, 280, 13, '#e8384f'); ctx.beginPath(); ctx.arc(640, 360, 24, 0, TAU); ctx.fillStyle = INK; ctx.fill();
      },
    },
    { // extra ball
      sfx: ['boing', 'jackpot'], hits: [0.24, 0.46, 0.68], P: [[640, 760], [400, 260], [870, 230], [660, 440], [1060, 660]],
      at(u) { const P2 = this.P, T = [0, 0.24, 0.46, 0.68, 1]; let i = 0; while (i < 3 && u > T[i + 1]) i++; const k = U.clamp((u - T[i]) / (T[i + 1] - T[i]), 0, 1); return [U.lerp(P2[i][0], P2[i + 1][0], k), U.lerp(P2[i][1], P2[i + 1][1], k), 1.05, u * 26]; },
      paint(ctx, t, u) {
        ctx.fillStyle = '#1a0f38'; ctx.fillRect(0, 0, W, H); ctx.lineWidth = 5; for (let i = 0; i < 12; i++) { ctx.strokeStyle = hsl(i * 30 + t * 120, 55, 0.6); ctx.beginPath(); ctx.arc(640, 900, 280 + i * 70, PI * 1.05, PI * 1.95); ctx.stroke(); } ctx.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) ctx.fillRect((i * 211) % W, (i * 97) % H, 4, 4);
        const bump = (x, y, r, c, at) => { const h = max(0, 1 - abs(u - at) * 9), R = r * (1 + 0.24 * h); ctx.save(); ctx.translate(x, y); ctx.fillStyle = c; ctx.globalAlpha = 0.35 + 0.4 * h; ctx.beginPath(); ctx.arc(0, 0, R * 1.5, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = h > 0.3 ? '#ffffff' : c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, R * 0.7, 0, TAU); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); L.eye(ctx, -R * 0.26, -R * 0.12, R * 0.2, '#3d8bff', h > 0.3 ? 3 : 0, 0, 0, 4, null); L.eye(ctx, R * 0.26, -R * 0.12, R * 0.2, '#3d8bff', h > 0.3 ? 3 : 0, 0, 0, 4, null); ctx.beginPath(); ctx.arc(0, R * 0.22, R * 0.2, 0, PI, h > 0.3); ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); };
        bump(330, 200, 92, '#ff5fa2', 0.24); bump(950, 170, 92, '#4cc2d9', 0.46); bump(640, 540, 76, '#ffcf3a', 0.68); bump(130, 520, 60, '#7ee04a', 9); bump(1150, 430, 60, '#ff7a3a', 9); for (const s of [-1, 1]) { ctx.save(); ctx.translate(640 + s * 330, 660); ctx.scale(-s, 1); ctx.rotate(u < 0.12 || abs(u - 0.75) < 0.1 ? -0.4 : 0.35); ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(210, -9); ctx.lineTo(210, 9); ctx.lineTo(0, 26); ctx.closePath(); ctx.fillStyle = '#e8384f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke(); ctx.restore(); }
        ctx.fillStyle = '#ffcf3a'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.font = '900 64px ' + (SL.UI ? SL.UI.FONT : 'sans-serif'); ctx.textAlign = 'center'; const sc = String(Math.floor(u * 9e6 / 7) * 7); ctx.strokeText(sc, 640, 190); ctx.fillText(sc, 640, 190);
      },
    },
    { // everybody's looking, and then him
      sfx: ['screech', 'chomp'], hits: [0.8], at: (u) => [U.lerp(640, 676, u), U.lerp(120, 470, E.in2(min(1, u / 0.8))), U.lerp(1.3, 0.75, u), u * 5, u > 0.8],
      paint(ctx, t, u, f) {
        const old = f && plain(f); ctx.fillStyle = old ? '#17141c' : '#ff8fc4'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = old ? '#231c33' : '#f56fae'; for (let i = 0; i < 9; i++) { ctx.save(); ctx.translate(640, 380); ctx.rotate(i / 9 * TAU + t * 0.4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1000, -150); ctx.lineTo(1000, 150); ctx.fill(); ctx.restore(); }
        const C = old ? [I.C3[0], I.C3[1], I.C3[2], I.C3[0], I.C3[2]] : ['#3d8bff', '#6fae3f', '#8a4be0', '#ff7a3a', '#e8384f'], fy = U.lerp(120, 470, u); for (let i = 0; i < 46; i++) { const x = L.rnd(i, 1) * W, y = L.rnd(i, 2) * H, r = 20 + L.rnd(i, 3) * 38; if (Math.hypot(x - 640, y - 400) < 300) continue; const a = Math.atan2(fy - y, 640 - x), k = E.outBack(U.clamp(u * 5 - i * 0.03, 0, 1)); if (r * k > 6) L.eye(ctx, x, y, r * k, C[i % 5], i % 4 === 1 ? 1 : i % 7 === 2 ? 2 : 0, cos(a), sin(a), 6, null); }
        const op = u < 0.72 ? 1.2 + 1.7 * min(1, u * 1.6) : 0.05, s = 17 * (1 + 0.06 * sin(t * 40) * (u > 0.8 ? 1 : 0)); ctx.save(); ctx.translate(640, 400); if (old) { loops(ctx, s * 0.55, t); plainHead(ctx, s, t, op * 0.6); } else { ctx.scale(1, -1); L.head(ctx, s, t, 0, 1, { open: op, wide: 1.1 }); } ctx.restore();
      },
    },
  ];
  /** which places: the skin has its own */
  const place = (f, i) => (inky(f) && I.WORLDS[i].paint ? I.WORLDS[i] : WORLDS[i]);
  const HEAP = ['sofa', 'piano', 'fridge', 'bath', 'bookcase', 'toilet', 'tv', 'clock', 'duck', 'bed', 'chickenchair', 'wardrobe', 'fishbowl', 'legtable'];
  /** the hole he pulled them into, and where they came out */
  function worlds(c, m) {
    const f = c.f, o = c.o, d = c.d; return new Thing({ owner: f, step() { return m.cine !== c && this.t > 0.05; }, paint(ctx) {
      const t = c.t; if (m.cine !== c) return; const mt = m.t;
      if (t < WEND + 0.18 && t > 0.2) {
        const i = U.clamp(Math.floor((t - W0) / WL), 0, NW - 1), u = U.clamp((t - W0) / WL - i, 0, 1), S = (x, y) => ({ x: 640 + (x - m.cam.x) * m.cam.Z + (m.cam.sx || 0), y: 360 + (y - m.cam.y) * m.cam.Z + (m.cam.sy || 0) });
        const show = (j, v) => { const w = place(f, j), p = WORLDS[j].at(v); ctx.save(); m.cam.screen(ctx); ctx.textBaseline = 'alphabetic'; w.paint(ctx, t, v, f, p); ctx.restore(); if (d.foe && !p[4]) o.draw(ctx); if (w.over) { ctx.save(); m.cam.screen(ctx); w.over(ctx, t, v, p); ctx.restore(); } };
        const cut = (r, x, y, j, v) => { const A = torn(x, y, r, r, mt, j, f); ctx.save(); ctx.save(); m.cam.screen(ctx); trace(ctx, A); ctx.restore(); ctx.clip(); show(j, v); ctx.restore(); ctx.save(); m.cam.screen(ctx); rim(ctx, A, 14, mt, f); ctx.restore(); };
        if (t < W0) { const q = chest(f), s = S(q.x, q.y), r = 1500 * E.in((t - 0.2) / (W0 - 0.2)); cut(max(30, r), s.x, s.y, 0, 0); }
        else if (t < WEND) { show(i, u); if (u > 0.78 && i < NW - 1) { const p = WORLDS[i].at(u); cut(1500 * E.in((u - 0.78) / 0.22) + 20, p[0], p[1], i + 1, 0); } }
        else { const k = (t - WEND) / 0.18, s = S(d.x, -470); cut(max(40, 1400 * (1 - E.out(k))), U.lerp(676, s.x, k), U.lerp(470, s.y, k), NW - 1, 1); }
        return;
      }
      if (t < WEND) return;
      // back in the room: a hole in the sky, and everything he owns coming out of it
      const h = t - WEND, kH = d.fin ? 0 : U.clamp((2.0 - h) / 0.2, 0, 1); if (kH > 0) { const A = torn(d.x, -470, 150 * kH, 44 * kH, mt, 2, f); trace(ctx, A); ctx.fillStyle = inky(f) ? I.BLK : '#1b1030'; ctx.fill(); rim(ctx, A, 6, mt, f); }
      if (!d.fin) for (const q of d.heap) if (q.on) junk(f).draw(ctx, q.k, q.x, q.y, q.r, q.s, mt);
      if (d.on) { ctx.save(); f.draw(ctx); ctx.restore(); }
      if (d.die > 0 && !d.fin) dieArt(f)(ctx, d.x, d.dy, 46 * d.die, d.dr, h > 1.98 ? 6 : 1 + Math.floor(mt * 24) % 6, 1);
    } });
  }
  const ultimate = {
    name: 'All of It', kanji: '混沌',
    desc: 'The hole in his chest opens until there\'s nothing else, and the foe falls through every place that ever went wrong: somebody\'s homework, the bottom of the sea, the inside of a clock, a pinball table, him. They come out of the sky with everything he owns right behind them. Then it all folds up into one die, and it comes up six. Once per match, at 50% HP or lower.',
    icon(ctx, s) { ctx.lineWidth = 0.08 * s; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * 0.32, r = 0.44 * s * i / 60; ctx.lineTo(cos(a) * r, sin(a) * r); } ctx.stroke(); },
    start(c, m) {
      const f = c.f, o = c.o, big = !!(o.def && o.def.boss), WW = m.arena.width; o.setState('ultVictim', true); o.vx = o.vy = 0;
      const d = c.d = { dir: U.sign(o.x - f.x) || f.facing, big, x: big ? o.x : U.clamp(o.x, 420, WW - 420), foe: false, i: -1, die: 0, dr: 0, dy: -70, on: false, heap: [] };
      const pos = [[-150, 0], [-10, 0], [130, 0], [240, 0], [-250, 0], [-80, -88], [60, -92], [170, -84], [-180, -80], [0, -172], [96, -170], [-96, -166], [30, -240], [-40, -250]]; d.heap = HEAP.map((k, i) => ({ k, i, tx: d.x + pos[i][0] + U.rand(-12, 12), ty: pos[i][1], x: d.x, y: -520, r: U.rand(-3, 3), tr: U.rand(-0.3, 0.3) * (pos[i][1] ? 1.5 : 0.5), s: 0.92, at: 0.3 + i * 0.052, on: false }));
      m.addEnt(worlds(c, m)); m.gradeT.dark = 0.35; Au().play('charge', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.dir, pt = d.pt || 0; d.pt = t; const cross = (x) => pt < x && t >= x, big = d.big;
      if (t < W0) {
        f.facing = D; f.y = U.damp(f.y, 0, 12, dt); f.pose(t < 0.22 ? K.charge : K.cutin, 18); if (cross(0.18)) { Au().play('timestop', 0.8); Au().play('screech', 0.6); chroma(f.x, f.y - 70, 24, 500, f); } m.focus = { x: (f.x + o.x) / 2, y: -170, z: 1, k: 6 }; o.pup && o.pup.set(PO.hurt, 18); return false;
      }
      if (t < WEND) {
        m.gradeT.dark = 0; const i = min(NW - 1, Math.floor((t - W0) / WL)), u = (t - W0) / WL - i, w = WORLDS[i]; if (i !== d.i) { d.i = i; Au().play(place(f, i).sfx[0], 1); Au().play('teleport', 0.7); d.h = 0; }
        d.foe = !big; const p = w.at(u); if (!big) { const Z = m.cam.Z, k = p[2] / Z; o.x = m.cam.x + (p[0] - 640) / Z; o.y = m.cam.y + (p[1] - 360) / Z + 58; o.pup.set(w === WORLDS[3] ? PO.hurt2 || PO.hurt : PO.launched, 14); o.kv = { own: 'entU', sx: k, sy: k, rot: p[3], cx: o.x, cy: o.y - 58, noShadow: true }; } m.focus = { x: d.x, y: -190, z: 1, k: 8 };
        while (d.h < w.hits.length && u >= w.hits[d.h]) { d.h++; m.ultHit(c, w.hits.length > 1 ? 7 : 16, { stop: 0.05, shake: 12, sfx: place(f, i).sfx[1], power: 1.4 }); Au().play('heavy', 0.6); } return false;
      }
      // out of the sky
      const h = t - WEND, ph = pt - WEND, at = (x) => ph < x && h >= x; d.foe = false;
      if (h < 0.24) { if (!big) { o.kv = null; o.x = d.x; o.y = U.lerp(-520, 0, E.in2(h / 0.24)); o.pup.set(PO.launched, 30); } f.kv = { own: 'entU', hide: true, noShadow: true }; m.focus = { x: d.x, y: -230, z: 0.86, k: 14 }; return false; }
      if (at(0.24)) { if (!big) { o.y = 0; o.pup.snap && o.pup.snap(PO.down || PO.hurt); } m.ultHit(c, 14, { stop: 0.04, shake: 14, sfx: 'thunk', power: 1.2 }); FX.dust(d.x, 0, 16); FX.decal(d.x, 0, 120, 'crack', 5); }
      if (h < 1.4) {
        if (!big) { o.x = d.x; o.y = 0; o.pup.set(PO.down || PO.hurt, 20); } for (const q of d.heap) { const u = U.clamp((h - q.at) / 0.26, 0, 1); if (u <= 0) continue; if (!q.on) { q.on = true; } const land = q.u < 1 && u >= 1; q.u = u; q.x = U.lerp(d.x, q.tx, E.out2(u)); q.y = U.lerp(-520, q.ty, E.in2(u)); q.r = U.lerp(q.r0 === undefined ? (q.r0 = q.r) : q.r0, q.tr, u); if (land) { Au().play(U.pick(['thunk', 'clack', 'crunch', 'honk', 'clang']), 0.7); m.cam.shake(7); FX.dust(q.tx, q.ty, 3); if (q.i % 3 === 0) m.ultHit(c, 7, { stop: 0.015, shake: 6, sfx: 'thunk', power: 0.6 }); } }
        if (h > 1.02) { d.on = true; f.kv = null; const u = min(1, (h - 1.02) / 0.22); f.x = d.x + 20; f.y = U.lerp(-560, -300, E.in2(u)); f.facing = D; f.pose(u < 1 ? K.float : K.sit, 24); if (at(1.24)) { Au().play('boing', 1); m.cam.shake(8); } } m.focus = { x: d.x, y: -210, z: 0.88, k: 6 }; return false;
      }
      if (!d.fin) {
        const u = U.clamp((h - 1.4) / 0.34, 0, 1), k = E.in(u); if (at(1.42)) { Au().play('reel', 0.9); Au().play('whirr', 1); } for (const q of d.heap) { const a = k * 5 + q.i; q.x = U.lerp(q.tx, d.x + cos(a) * 60 * (1 - k), k); q.y = U.lerp(q.ty, d.dy + 30 + sin(a) * 60 * (1 - k), k); q.r += dt * 16 * k; q.s = 0.92 * (1 - 0.97 * k); if (u >= 1) q.on = false; }
        d.die = E.outBack(U.clamp((h - 1.62) / 0.16, 0, 1)) * (h > 1.98 ? 1.25 + 0.1 * sin(t * 60) : 1); d.dr += dt * (h < 1.95 ? 12 : 0); if (h >= 1.95) d.dr = 0; if (!big) { const q = 1 - 0.95 * k; o.kv = { own: 'entU', sx: q, sy: q, cx: d.x, cy: -60, noShadow: true, hide: k > 0.96 }; }
        const v = U.clamp((h - 1.5) / 0.3, 0, 1); f.x = U.lerp(d.x + 20, d.x - D * 230, v); f.y = U.lerp(-300, 0, E.in2(v)) - sin(v * PI) * 40; f.facing = D; f.pose(v < 1 ? K.float : K.shrug, 16); if (at(1.98)) { Au().play('dice', 1); Au().play('bell', 1); say(d.x, -170, 'SIX.', inky(f) ? I.PALE[0] : '#ffcf3a', 44); } m.focus = { x: d.x - D * 60, y: -130, z: 1.12, k: 6 }; if (h < 2.3) return false;
        d.fin = true; d.on = false; f.kv = null; if (!big) { o.kv = null; o.x = d.x; o.y = -30; } f.y = 0; const x = d.x, y = d.dy; for (const q of HEAP) if (Math.random() < 0.6) smash(m, q, x + U.rand(-60, 60), y, 0.7, U.rand(-900, 900), f); chroma(x, y, 40, 900, f); bits(x, y, 34, 900, f); rgbs(f).concat('255,255,255').forEach((q, i) => FX.ring(x, y, { r0: 12, r1: 440 - i * 70, life: 0.5 - i * 0.05, color: q, w: 16 - i * 3 })); m.flash('255,255,255', 0.45); m.gradeT.dark = 0; Au().play('boom', 1.2); Au().play('jackpot', 1); m.ultFinish(c, 78, D * 940, -820); d.t2 = t;
      }
      f.pose(K.shrug, 12); m.focus = { x: d.x, y: -140, z: 0.9, k: 3 }; return t > d.t2 + 0.8;
    },
  };

  // =====================================================================
  // the ordinary way of hitting people, more or less
  // =====================================================================
  /** in the skin a loop comes off every blow */
  function loop(f, i, at) { if (!inky(f) || !f.at(at)) return; const A = f.pup.J, h = i === 3 ? A.fF : i === 2 ? A.head : i === 1 ? A.hB : A.hF, D = f.facing, x = i === 2 ? A.head.x : i > 2 ? f.x + 30 * D : f.x + 26 * D, y = i > 2 ? f.y - 60 : h.y, T = i === 3 ? 0.34 : 0.26; f.m.addEnt(new Thing({ owner: f, step() { return this.t > T; }, paint(ctx) { I.blow(ctx, i, x, y, min(1, this.t / T), D, 0); } })); }
  const combo = [
    { dur: 0.26, cancel: 0.13, lunge: 110, trail: 'handF', trailT: [0.04, 0.12], keys: [[0, K.jab0], [0.07, K.jab1, E.out], [0.16, K.jab1], [0.26, K.idle]], hits: [{ t: 0.07, life: 0.07, ox: 74, oy: -70, hw: 56, hh: 32, dmg: n(18), kb: [150, -30], stun: 0.32 }], fx(f) { loop(f, 0, 0.06); } },
    { dur: 0.3, cancel: 0.15, lunge: 110, trail: 'handB', trailT: [0.04, 0.16], keys: [[0, K.cross0], [0.09, K.cross1, E.out], [0.2, K.cross1], [0.3, K.idle]], hits: [{ t: 0.09, life: 0.08, ox: 78, oy: -72, hw: 60, hh: 36, dmg: n(20), kb: [150, -40], stun: 0.36 }], fx(f) { loop(f, 1, 0.08); } },
    // his head, on a spring
    { dur: 0.38, cancel: 0.21, lunge: 90, keys: [[0, K.butt0], [0.1, K.butt0], [0.14, K.butt1, E.out], [0.26, K.butt1], [0.38, K.idle]], hits: [{ t: 0.13, life: 0.08, ox: 84, oy: -84, hw: 60, hh: 44, dmg: n(23), kb: [130, -50], stun: 0.44, heavy: true }], fx(f) { loop(f, 2, 0.12); if (f.at(0.12)) Au().play('boing', 0.8); if (f.at(0.14)) bits(f.x + f.facing * 110, f.y - 96, 4, 220, f); } },
    { dur: 0.46, cancel: 0.3, lunge: 140, trail: 'feet', trailT: [0.12, 0.28], keys: [[0, K.spin0], [0.14, K.spin0], [0.2, K.spin1, E.out], [0.36, K.spin1], [0.46, K.idle]], hits: [{ t: 0.19, life: 0.1, ox: 70, oy: -60, hw: 70, hh: 48, dmg: n(33), kb: [320, -760], launch: true, heavy: true }], fx(f) { loop(f, 3, 0.15); if (f.at(0.19)) { chroma(f.x + f.facing * 70, f.y - 60, 10, 260, f); f.m.cam.shake(6); L.reroll(f.pup, 'legF'); } } },
  ];
  const air = { dur: 0.42, cancel: 0.3, grav: 0.8, trail: 'handF', trailT: [0.06, 0.26], keys: [[0, K.airA], [0.12, K.airA], [0.18, K.airB, E.out], [0.42, PO.fall]], hits: [{ t: 0.16, life: 0.12, ox: 50, oy: -20, hw: 58, hh: 48, dmg: n(30), kb: [240, 160], stun: 0.4 }], fx(f) { loop(f, 4, 0.14); } };

  // =====================================================================
  // his idea of a plan
  // =====================================================================
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, S = ARMS[L.state(f.pup).armF] || ARMS.flesh, fits = dist >= S.r[0] && dist < S.r[1] * 0.92, guarding = o.state === 'block' || o.state === 'blockstun', go = (i) => { ai.press('ab', i); return true; }, hurt = (ed(f).hurt || []).reduce((a, q) => a + (f.m.t - q[0] < 2.6 ? q[1] : 0), 0);
    if (ai.ok(UNDONE) && dist < 420 && (hurt > f.maxHp * 0.12 ? r < 0.5 : c.threat && dist < 170 && r < 0.3)) return go(UNDONE);
    if (ai.ok(ARM) && fits && (guarding ? ['claw', 'chair', 'tentacle', 'lamp'].indexOf(L.state(f.pup).armF) >= 0 && r < 0.6 : r < 0.42)) return go(ARM);
    if (ai.ok(HOLES) && dist > 90 && dist < 560 && r < 0.22) return go(HOLES);
    if (ai.ok(DICE) && dist > 170 && r < 0.3) return go(DICE);
    if (ai.ok(LOST) && dist > 120 && dist < 640 && r < 0.36) return go(LOST);
    // not that arm: another one, please
    if (ai.ok(ARM) && !fits && f.dashCd <= 0 && !c.threat && r < 0.3) { ai.mx = c.dir; ai.moveT = 0.2; ai.press('dash'); return true; }
    return false;
  }

  // ---------------- putting it on him ----------------
  const was = { ambient: EN.ambient, deal: EN.onDealHit, hurt: EN.onHurt, dash: EN.dashFx, overlay: EN.overlay };
  Object.assign(EN, { combo, air, abilities, ultimate }); EN.ai.think = think;
  EN.onDealHit = function (f, o, h, dmg, m) { was.deal.call(this, f, o, h, dmg, m); if (!h.echo && !h.noCombo && rule(f, 'twice')) { const q = ed(f).q; if (q.length < 3) q.push({ t: 0.16, o, dmg: max(1, (h.dmg || 6) * 0.5), x: o.x, y: o.y }); } };
  EN.onHurt = function (f, src, h, dmg, m) { was.hurt.call(this, f, src, h, dmg, m); const S = ed(f); (S.hurt = S.hurt || []).push([f.m.t, dmg]); if (S.hurt.length > 40) S.hurt.shift(); };
  EN.dashFx = function (f) { was.dash.call(this, f); L.state(f.pup); L.reroll(f.pup, 'armF'); };
  const win = U.win;
  EN.ambient = function (f, dt, m) {
    was.ambient.call(this, f, dt, m); const pup = f.pup, t = f.st; pup.holdArm = true; pup.fx.arm = pup.fx.neck = null;
    if (f.state === 'ability' && f.d && f.d.hide && !f.d.gone) pup.fx.arm = { armF: { hide: true } };
    else if (f.state === 'attack' && !f.atkAir) { const i = f.atkI; if (i === 0) pup.fx.arm = { armF: { x: 30 * win(t, 0.04, 0.09, 0.14, 0.24) } }; else if (i === 1) pup.fx.arm = { armB: { x: 34 * win(t, 0.05, 0.11, 0.17, 0.28) } }; else if (i === 2) { const k = win(t, 0.11, 0.15, 0.22, 0.34); if (k > 0.02) pup.fx.neck = { x: 58 * k, y: 6 * k }; } }
  };
  /** what's on the end of his arm */
  EN.overlay = function (ctx, f) {
    was.overlay.call(this, ctx, f); const m = f.m; if (!m || m.phase !== 'fight' || m.cine || f.state === 'ko' || (f.kv && f.kv.hide) || SL.Settings.get('hideIcons')) return; const S = L.state(f.pup), A = ARMS[S.armF]; if (!A) return; const up = f.cds[ARM] <= 0, t = f.pup.t || 0, pop = t - (S.pop.armF === undefined ? -9 : S.pop.armF), k = pop < 0.24 && pop >= 0 ? 1 + 0.35 * sin(pop / 0.24 * PI) : 1;
    ctx.save(); ctx.translate(f.x, f.y + 26); ctx.scale(k, k); ctx.font = '900 13px ' + (SL.UI ? SL.UI.FONT : 'sans-serif'); const nm = armName(f, S.armF), ik = inky(f), w = ctx.measureText(nm).width + 16; ctx.globalAlpha = up ? 1 : 0.55; ctx.beginPath(); ctx.moveTo(-w / 2 + 4, -10); ctx.lineTo(w / 2 + 4, -10); ctx.lineTo(w / 2 - 4, 10); ctx.lineTo(-w / 2 - 4, 10); ctx.closePath(); ctx.fillStyle = ik ? '#121018' : up ? '#fffdf6' : '#b9b3c4'; ctx.fill(); ctx.strokeStyle = ik ? I.C3[0] : INK; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = ik ? '#ffffff' : INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(nm, 0, 1); ctx.restore();
  };
  Object.assign(Q, { bits, Thing, smash, ARMS, RULES, Holes, Found, Rule, WORLDS, BAG });
})();
