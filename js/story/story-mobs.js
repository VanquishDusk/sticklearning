/* Stick Legends — STORY MODE, part 6: THE MARKS. What a red pen leaves crawling about: proofreader's marks with legs, and the odd
   crossed-out sketch of somebody. Each has one trick, and says so before it does it (a red ring closes on whoever's about to swing). */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, S = SL.Story, INK = SL.INK, P = SL.P, PO = SL.POSES, TAU = Math.PI * 2, RED = S.RED, SKH = SL.SK.head;
  const Au = () => SL.Audio, sin = Math.sin, cos = Math.cos;

  SL.Elements.ink = {
    rgb: '211,16,28', card: 'ember', sfx: 'splat', hit(x, y, p) { S.fx.splat(x, y, Math.round(3 + 3 * p)); }, jump(x, y) { FX.dust(x, y, 3); }, mote(x, y, vx, vy) { FX.add({ type: 'ember', x, y, vx, vy, life: 0.4, size: 5, color: '211,16,28' }); },
  };
  const pen = (ctx, w, col) => { ctx.strokeStyle = col || INK; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; };
  /** a thick stroke with an ink edge: pts in world units */
  function limb(ctx, pts, w, col, e) { for (const [lw, c] of [[w + (e || 6), INK], [w, col || RED]]) { pen(ctx, lw, c); ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); } }
  /** an eye that watches you */
  function eye(ctx, x, y, r, f, shut) {
    const q = f && f.m && f.m.player, dx = q ? q.x - x : 1, dy = q ? q.y - 60 - y : 0, l = Math.hypot(dx, dy) || 1; pen(ctx, 2.6); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y, r, r * (shut === undefined ? 1 : shut), 0, 0, TAU); ctx.fill(); ctx.stroke(); if (shut !== undefined && shut < 0.3) return;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + (dx / l) * r * 0.42, y + (dy / l) * r * 0.42, r * 0.46, 0, TAU); ctx.fill();
  }
  const blink = (t, sd) => { const k = (t * 0.6 + sd) % 2.4; return k < 0.12 ? 0.12 : 1; };

  // ---------------- the moment before a blow ----------------
  class Ring {
    constructor(f, T, big) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.f = f; this.T = T; this.big = big; this.t = 0; this.dead = false; this.A = f.isBoss ? f.B.act : f.atk; }
    update(dt) { this.t += dt; const f = this.f; if (this.t >= this.T || (f.isBoss ? f.B.act !== this.A : f.atk !== this.A || f.state !== 'attack')) this.dead = true; }
    draw(ctx) {
      const f = this.f, k = this.t / this.T, s = f.size || 1, B = f.isBoss && f.B, x = B && B.crown ? B.crown().x : f.x, y = B ? (B.crown ? B.crown().y : f.y - B.top * s) - 26 : f.y - (f.def.mark.top || 118) * s - 26, r = this.big ? 17 : 12, rr = r + 34 * (1 - k), b = SL.Doodle.boil(); pen(ctx, 7, '#fff'); const loop = () => { ctx.beginPath(); for (let i = 0; i <= 15; i++) { const a = -1.9 + (i / 14) * TAU, q = rr * (1 + 0.05 * SL.Doodle.rnd(i, b)) + (i > 13 ? 4 : 0); if (i) ctx.lineTo(x + cos(a) * q, y + sin(a) * q); else ctx.moveTo(x + cos(a) * q, y + sin(a) * q); } ctx.stroke(); };
      loop(); pen(ctx, 3.6, RED); loop(); ctx.fillStyle = k > 0.74 ? '#fff' : RED; pen(ctx, 3); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = k > 0.74 ? RED : '#fff'; ctx.fillRect(x - 2.3, y - r * 0.6, 4.6, r * 0.7); ctx.fillRect(x - 2.3, y + r * 0.28, 4.6, 4.6);
    }
  }
  const warn = (S.warn = (f, T, big) => { f.m.addEnt(new Ring(f, T, big)); Au().play('rim', big ? 0.7 : 0.4); });

  const hit = (t, life, ox, oy, hw, hh, dmg, kb, more) => Object.assign({ t, life, ox, oy, hw, hh, dmg, kb, stun: 0.35, clash: false, element: 'ink' }, more);
  /** one swing: wind up (with the ring), then the blow. T: when it lands */
  const swing = (o) => Object.assign({ ov: 'grunt', cancel: 9, fric: 8, hits: [], keys: [[0, K.idle], [9, K.idle]], fx(f, t, dt) { if (f.at(0.02)) warn(f, o.T - 0.02, o.big); if (f.at(o.T - 0.05)) { f.face(); if (o.step) f.vx = f.facing * o.step; Au().play('whoosh', 0.5); } if (o.then) o.then(f, t, dt); } }, o);
  const K = { idle: P(0.24, 0.1, 0.5, 1.0, 0.1, 1.1, 0.36, -0.55, -0.3, -0.3), guard: P(0.12, 0.05, 1.35, 0.5, 0.7, 1.5, 0.6, -0.8, -0.5, -0.4), a: P(-0.45, 0.2, -1.9, 0.9, -2.2, 0.8, 0.6, -0.8, -0.6, -0.3), b: P(0.75, -0.2, 1.5, 0.1, 1.2, 0.25, 1.05, -1.0, -0.9, -0.12), c: P(-0.3, 0.1, 2.9, 0.5, 2.6, 0.6, 0.5, -0.7, -0.5, -0.3), d: P(0.9, 0.1, 0.8, 0.1, 0.6, 0.2, 1.2, -1.5, -0.6, -0.6), bash: P(0.55, -0.35, 1.5, 0.1, 1.1, 0.7, 1.15, -1.1, -0.95, -0.12), pull: P(-0.25, 0.1, 0.6, 1.5, 0.3, 1.5, 0.7, -1.0, -0.6, -0.3) };
  const keys = (A, B, T, D) => [[0, K.idle], [0.12, A, U.ease.out], [T - 0.05, A], [T + 0.03, B, U.ease.out], [T + 0.22, B], [D, K.idle]];
  const hurt = (f, n) => Math.max(1, Math.round(n * f.m.dmgMul * (f.elite ? 1.25 : 1)));
  /** a shot in red ink */
  function dot(f, o) {
    return f.proj(Object.assign({ element: 'ink', r: 12, life: 2.6, dmg: hurt(f, 22), kb: [230, -120], stun: 0.32, clashable: false, onDie(p) { S.fx.splat(p.x, p.y, 7); Au().play('splat', 0.3); }, onUpdate(p, dt) { if (Math.random() < dt * 24) S.fx.pool(f.m).add(p.x, p.y, U.rand(-30, 30), 0, 1.8, RED); },
      render(ctx, p) { ctx.fillStyle = RED; pen(ctx, 3); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.35, p.r * 0.24, 0, TAU); ctx.fill(); } }, o));
  }
  S.dot = dot;
  /** a wave of ink along the floor: jump it */
  function wave(f, dir, o) {
    f.proj(Object.assign({ element: 'ink', x: f.x + dir * 70, y: -18, vx: dir * 620, vy: 0, r: 20, life: 0.9, dmg: hurt(f, 26), kb: [160, -520], launch: true, stun: 0.4, clashable: false, groundDie: false, kbDir: dir, onUpdate(p) { if (Math.random() < 0.5) S.fx.pool(f.m).add(p.x, -20, U.rand(-80, 80), -U.rand(80, 300), U.rand(2, 4), RED); },
      render(ctx, p) { const k = Math.min(1, (p.life - p.t) * 5) * Math.min(1, p.t * 12); ctx.save(); ctx.translate(p.x, 2); ctx.scale(dir, k); pen(ctx, 3.4); ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(-16, -12, 4, -54); ctx.quadraticCurveTo(12, -40, 26, -46); ctx.quadraticCurveTo(20, -24, 34, 0); ctx.closePath(); ctx.fillStyle = RED; ctx.fill(); ctx.stroke(); ctx.restore(); } }, o));
  }
  S.inkWave = wave;

  // =====================================================================
  // THEM. top: how tall they stand; ring: how far off they hang about; rest: seconds between goes
  // =====================================================================
  const who = (pup) => pup.who || null;
  const M = (S.marks = {
    /** somebody who was drawn, and then wasn't wanted */
    scrap: {
      name: 'SCRAP', hp: 66, speed: 390, ring: [110, 200], reach: 88, rest: [0.9, 2.1], col: ['#a39d94', '#837d75'], width: 5, body: true,
      atk: () => (Math.random() < 0.66 ? swing({ T: 0.46, dur: 0.9, step: 460, keys: keys(K.a, K.b, 0.46, 0.9), trail: 'hands', trailT: [0.4, 0.58], hits: [hit(0.46, 0.1, 50, -62, 44, 42, 32, [280, 0])] }) : swing({ T: 0.54, dur: 1.0, step: 380, keys: keys(K.c, K.d, 0.54, 1.0), trail: 'hands', trailT: [0.48, 0.66], hits: [hit(0.54, 0.1, 46, -52, 46, 50, 42, [430, -320], { launch: true, heavy: true })] })),
      decor: {
        back(ctx, pup, J) { const s = J.s, h = J.head, b = SL.Doodle.boil(); pen(ctx, 1.6 * s, 'rgba(120,112,104,0.75)'); for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(h.x + SL.Doodle.rnd(b, i) * 2, h.y + SL.Doodle.rnd(b, i + 5) * 2, (13 + i * 2.6) * s, i, i + 5.4); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(J.neck.x + 3, J.neck.y); ctx.lineTo(J.hip.x - 3, J.hip.y + 4); ctx.moveTo(J.neck.x - 16 * s, J.neck.y + 6 * s); ctx.lineTo(J.neck.x + 16 * s, J.neck.y + 4 * s); ctx.stroke(); },
        front(ctx, pup, J) { const s = J.s, h = J.head, c = { x: (J.neck.x + J.hip.x) / 2, y: (J.neck.y + J.hip.y) / 2 }, b = SL.Doodle.boil(), j = (i) => SL.Doodle.rnd(i, b) * 1.6 * s; for (const [w, col] of [[7 * s, INK], [4 * s, RED]]) { pen(ctx, w, col); ctx.beginPath(); ctx.moveTo(h.x - 14 * s + j(1), h.y - 13 * s); ctx.lineTo(c.x + 17 * s, c.y + 15 * s + j(2)); ctx.moveTo(h.x + 15 * s, h.y - 12 * s + j(3)); ctx.lineTo(c.x - 17 * s + j(4), c.y + 14 * s); ctx.stroke(); } },
      },
    },
    /** ^ : it walks on its own two ends, and comes down point first */
    caret: {
      name: 'CARET', hp: 50, speed: 560, ring: [200, 320], reach: 330, min: 110, rest: [1.2, 2.4], top: 92, eyeH: 74,
      atk: () => swing({
        T: 0.46, dur: 1.15, fric: 2, hits: [hit(0.62, 0.42, 8, -40, 30, 50, 38, [340, -300], { launch: true, heavy: true, once: true })],
        then(f, t) { const d = f.d; if (f.at(0.42)) { const q = f.opp, dx = U.clamp(q.x + q.vx * 0.15 - f.x, -420, 420); f.y -= 2; f.onGround = false; f.vy = -840; f.vx = dx / 0.66; f.grav = 1; d.up = 1; Au().play('jump', 0.6); } if (d.up && f.vy > 0 && !d.down) { d.down = 1; f.vy = 620; } if (d.up && f.onGround && t > 0.6) { f.vx = 0; if (!d.stick) { d.stick = t; Au().play('thunk', 0.7); f.m.cam.shake(3); S.fx.splat(f.x, -4, 5); } } },
      }),
      paint(ctx, pup, f, s) {
        const x = pup.x, y = pup.y, d = pup.facing, t = pup.t, A = f && f.state === 'attack' ? f.d : null, st = f ? f.st : 0, H = 84 * s; let sq = 1, sp = 24, w = 0; if (f) { if (f.state === 'run' || f.state === 'walk') w = sin(t * 15) * 13; else if (f.state === 'attack' && !A.up) { sq = 1 - 0.34 * U.ease.out(Math.min(1, st / 0.3)); sp = 36; } }
        ctx.save(); ctx.translate(x, y); if (f && (f.isHit() || f.state === 'ko')) ctx.rotate(f.spin * 0.5 - 0.35 * d); if (A && A.up && !A.stick) { ctx.translate(0, -44 * s); ctx.rotate(d * U.lerp(0.5, Math.PI - 0.25, U.clamp((st - 0.42) / 0.36, 0, 1))); ctx.translate(0, 44 * s); sp = 13; } else if (A && A.stick) { ctx.translate(0, -30 * s); ctx.rotate(Math.PI + d * 0.2 + sin((st - A.stick) * 40) * 0.12 * Math.max(0, 1 - (st - A.stick) * 4)); ctx.translate(0, 44 * s); sp = 15; }
        const top = -H * sq, b = f && f.state === 'idle' ? sin(t * 6) * 3 : 0, F = f && f.pup.flash > 0 ? '#fff' : RED; limb(ctx, [[-(sp - w) * s, 0], [0, top + b], [(sp + w) * s, 0]], 13 * s, F, 6 * s); eye(ctx, d * 3 * s, top + b + 19 * s, 8 * s, f, blink(t, 0.3)); ctx.restore();
      },
    },
    /** * : runs up to you and goes off, footnotes everywhere */
    asterisk: {
      name: 'ASTERISK', hp: 40, speed: 520, ring: [150, 260], reach: 150, rest: [0.5, 1.4], top: 74, fuse: true,
      atk: () => ({ ov: 'grunt', dur: 1.2, cancel: 9, fric: 3, hits: [], keys: [[0, K.idle], [9, K.idle]], fx(f, t) { if (f.at(0.02)) { warn(f, 1.05, true); Au().play('charge', 0.5); } const q = f.opp; if (t < 0.7) f.vx = U.sign(q.x - f.x) * 260 * (1 - t); if (Math.floor(t * (6 + t * 16)) !== Math.floor((t - 0.017) * (6 + t * 16))) { f.pup.flash = 0.05; Au().play('click', 0.4); } if (f.at(1.08)) burst(f); } }),
      paint(ctx, pup, f, s) {
        const x = pup.x, t = pup.t, A = f && f.state === 'attack', g = A ? 1 + 0.55 * Math.min(1, f.st / 1.05) + sin(f.st * 60) * 0.05 : 1, r = 33 * s * g, y = pup.y - 37 * s - (f && f.onGround && !A ? Math.abs(sin(t * 7)) * 7 : 0); pup.roll = (pup.roll || 0) + (f ? f.vx : 0) * 0.0006 + (f && f.isHit() ? 0.2 : 0); const F = f && f.pup.flash > 0 ? '#fff' : RED;
        ctx.save(); ctx.translate(x, y); ctx.rotate(pup.roll); for (const [w, c] of [[19 * s, INK], [12.5 * s, F]]) { pen(ctx, w, c); ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ctx.moveTo(0, 0); ctx.lineTo(cos(a) * r, sin(a) * r); } ctx.stroke(); } ctx.restore(); eye(ctx, x, y, 11 * s * g, f, A ? 1 : blink(t, 1.1));
      },
    },
    /** … : three dots, and it's always about to say something */
    ellipsis: {
      name: 'ELLIPSIS', hp: 46, speed: 400, ring: [380, 500], reach: 720, min: 170, rest: [1.9, 3.2], top: 92, shoots: true,
      atk: () => swing({ T: 0.5, dur: 1.45, then(f) { const d = f.d; [0.5, 0.74, 0.98].forEach((T, i) => { if (!f.at(T)) return; d['g' + i] = 1; const q = f.opp, x = f.x + (i - 1) * 27 * f.facing, y = f.y - 62, a = Math.atan2(q.y - 58 - y, q.x - x), v = 560; dot(f, { x, y, vx: cos(a) * v, vy: sin(a) * v, r: 11 }); Au().play('pop', 0.7, 0.8 + i * 0.15); f.vx = -f.facing * 90; }); } }),
      paint(ctx, pup, f, s) { const t = pup.t, d = pup.facing, A = f && f.state === 'attack' ? f.d : {}, hurtK = f && f.isHit() ? 1 : 0, F = f && f.pup.flash > 0 ? '#fff' : RED; for (let i = 0; i < 3; i++) { const g = A['g' + i] ? U.clamp((f.st - (0.5 + i * 0.24)) * 1.6, 0, 1) : 1, r = 13.5 * s * g, x = pup.x + (i - 1) * 30 * s * d + hurtK * sin(t * 40 + i * 2) * 5, y = pup.y - 62 * s + sin(t * 4.4 - i * 0.9) * 9 * s + (f && f.state === 'down' ? 44 : 0); if (r < 1) continue; ctx.fillStyle = F; pen(ctx, 3); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke(); if (i === 1) eye(ctx, x, y, r * 0.6, f, blink(t, 0.7)); } },
    },
    /** [ ] : hides behind one half of itself */
    bracket: {
      name: 'BRACKET', hp: 92, speed: 330, ring: [110, 180], reach: 124, rest: [1.2, 2.4], shield: 4, col: ['#4a4552', '#332f3a'], width: 6, body: true, top: 124,
      atk: () => swing({ T: 0.54, dur: 1.1, step: 760, keys: keys(K.pull, K.bash, 0.54, 1.1), hits: [hit(0.54, 0.16, 44, -58, 42, 54, 42, [520, -320], { launch: true, heavy: true })] }), poses: { idle: K.guard, runArms: [1.35, 0.5, 0.7, 1.5] },
      decor: { back(ctx, pup, J) { const s = J.s, x = (J.neck.x + J.hip.x) / 2 - J.facing * 17 * s, y = (J.neck.y + J.hip.y) / 2; half(ctx, x, y - 4 * s, -J.facing, 34 * s, 7 * s); } }, front: true,
    },
    /** — : a line somebody drew through something. It goes on being drawn */
    strike: {
      name: 'STRIKE', hp: 48, speed: 470, ring: [300, 430], reach: 560, min: 150, rest: [1.4, 2.6], top: 92,
      atk: () => swing({
        T: 0.62, dur: 1.2, fric: 1.4, hits: [hit(0.62, 0.3, 10, -58, 62, 15, 38, [420, -260], { launch: true, heavy: true, once: true })],
        then(f, t) { if (f.at(0.03)) f.m.addEnt(aimLine(f, 0.58)); if (f.at(0.6)) { f.vx = f.facing * 1750; f.ghost(0.3); f.inv = 0.28; Au().play('slash', 0.7, 1.2); S.fx.rule(f.m, f.x - f.facing * 20, -58, f.x + f.facing * 560, -58, { w: 5, grow: 0.28, life: 0.7 }); } if (t > 0.9) f.vx *= 0.86; },
      }),
      paint(ctx, pup, f, s) { const t = pup.t, d = pup.facing, st = f ? f.st : 0, A = f && f.state === 'attack', dn = f && (f.state === 'down' || (f.state === 'ko' && f.onGround)), y = pup.y - (dn ? 8 : 58 * s) + (A || dn ? 0 : sin(t * 3.4) * 6), L = (A && st > 0.6 && st < 0.95 ? 96 : 52) * s, a = f && f.isHit() && !dn ? f.spin + 0.4 : A && st < 0.6 ? -d * 0.02 + sin(st * 70) * 0.03 * (st / 0.6) : sin(t * 2.2) * 0.09, F = f && f.pup.flash > 0 ? '#fff' : RED; ctx.save(); ctx.translate(pup.x, y); ctx.rotate(a); limb(ctx, [[-L, 0], [L, 0]], 13 * s, F, 6 * s); eye(ctx, d * L * 0.62, 0, 8.4 * s, f, blink(t, 0.2)); ctx.restore(); },
    },
    /** ¶ : the end of the paragraph */
    pilcrow: {
      name: 'PILCROW', hp: 300, speed: 270, ring: [130, 200], reach: 160, rest: [1.0, 2.0], size: 1.36, heavy: true, top: 126,
      atk: () => (Math.random() < 0.6
        ? swing({ big: true, T: 0.92, dur: 1.7, armor: true, fric: 6, hits: [hit(0.92, 0.12, 14, -30, 76, 60, 66, [420, -620], { launch: true, heavy: true, guardBreak: true })], then(f, t) { if (f.at(0.44)) { f.y -= 2; f.onGround = false; f.vy = -700; f.vx = U.clamp(f.opp.x - f.x, -300, 300) * 1.7; f.grav = 1; f.d.hop = 1; } if (f.at(0.9)) { f.vx = 0; if (!f.onGround) { f.y = f.m.pitAt(f.x) ? f.y : 0; f.vy = 400; } for (const d of [-1, 1]) wave(f, d); FX.rockBurst(f.x, -4, 14, 520, 1.1, 0); FX.decal(f.x, 0, 130, 'crack', 5); S.fx.splat(f.x, -10, 16); f.m.cam.shake(13); Au().play('quake', 0.9); } } })
        : swing({ T: 0.62, dur: 1.25, armor: true, step: 640, hits: [hit(0.62, 0.14, 54, -52, 52, 56, 52, [640, -380], { launch: true, heavy: true })], then(f, t) { f.d.kick = U.clamp((t - 0.5) / 0.12, 0, 1) * U.clamp((1.05 - t) / 0.2, 0, 1); f.d.back = U.clamp(t / 0.3, 0, 1) * U.clamp((0.6 - t) / 0.1, 0, 1); } })),
      paint(ctx, pup, f, s0) {
        const s = s0 * 1.02, t = pup.t, d = pup.facing, D = f && f.state === 'attack' ? f.d : {}, run = f && f.state === 'run', w = run ? sin(t * 9) : 0, F = f && f.pup.flash > 0 ? '#fff' : RED, dn = f && (f.state === 'down' || (f.state === 'ko' && f.onGround)); ctx.save(); ctx.translate(pup.x, pup.y); if (f && f.isHit()) ctx.rotate(dn ? -d * 1.45 : f.spin - d * 0.3); else ctx.rotate(d * (-(D.back || 0) * 0.3 + (D.kick || 0) * 0.25)); /* (never mirrored: it has to read as what it is) */ const b = run ? Math.abs(w) * 4 : sin(t * 3) * 2;
        const kick = D.kick || 0, bk = D.back || 0, crouch = f && f.state === 'attack' && !kick && f.st < 0.44 && !bk ? U.ease.out(Math.min(1, f.st / 0.35)) * 13 : 0;
        const lb = d > 0 ? -9 : 15, lf = d > 0 ? 15 : -9; limb(ctx, [[lb * s, (-62 + crouch) * s - b], [(lb - d * (4 + w * 10)) * s, -2 * s]], 14 * s, F, 6 * s); limb(ctx, [[lf * s, (-62 + crouch) * s - b], [(lf + d * (2 + w * 10 + kick * 50 - bk * 18)) * s, (-2 - kick * 34 - bk * 16) * s]], 14 * s, F, 6 * s);
        // the great blind bowl of its head
        const y = (-84 + crouch) * s - b; pen(ctx, 3.4); ctx.beginPath(); ctx.moveTo(22 * s, y - 28 * s); ctx.lineTo(-2 * s, y - 28 * s); ctx.arc(-6 * s, y, 28 * s, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(22 * s, y + 28 * s); ctx.closePath(); ctx.fillStyle = F; ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.fillRect(3 * s, y - 27 * s, 4 * s, 54 * s); ctx.restore(); eye(ctx, pup.x + (-10 + d * 5) * s, pup.y + (dn ? -20 * s : y), 10.5 * s, f, blink(t, 1.7));
      },
    },
    /** † : comes down on you from above, and has to work itself loose */
    dagger: {
      name: 'DAGGER', hp: 84, speed: 480, ring: [170, 270], reach: 420, rest: [1.1, 2.2], top: 116,
      atk: () => (Math.random() < 0.55
        ? swing({ T: 0.86, dur: 1.9, fric: 2, hits: [hit(0.86, 0.12, 0, -46, 26, 60, 54, [260, -560], { launch: true, heavy: true })], then(f, t) { const d = f.d, q = f.opp; if (f.at(0.3)) { d.gone = 1; S.fx.puddle(f.m, f.x, 0, 0.5, 34); Au().play('teleport', 0.5); } if (t > 0.3 && t < 0.62) { f.x = U.damp(f.x, q.x + q.vx * 0.1, 16, 1 / 60); f.vx = 0; f.inv = 0.05; } if (f.at(0.62)) { d.up = 1; d.gone = 0; } if (f.at(0.86)) { d.stuck = 1; Au().play('thunk', 1); f.m.cam.shake(7); S.fx.splat(f.x, -4, 9); FX.decal(f.x, 0, 60, 'crack', 4); } } })
        : swing({ T: 0.44, dur: 1.2, fric: 3, hits: [hit(0.44, 0.1, 52, -60, 52, 34, 30, [160, 0]), hit(0.66, 0.1, 58, -60, 56, 34, 30, [160, 0]), hit(0.92, 0.12, 62, -56, 62, 44, 42, [460, -340], { launch: true, heavy: true })], then(f) { for (const T of [0.4, 0.62, 0.88]) if (f.at(T)) { f.face(); f.vx = f.facing * 520; f.d.cut = f.st; f.d.n = (f.d.n || 0) + 1; Au().play('slash', 0.5); } } })),
      paint(ctx, pup, f, s) {
        const t = pup.t, d = pup.facing, D = f && f.state === 'attack' ? f.d : {}, st = f ? f.st : 0, F = f && f.pup.flash > 0 ? '#fff' : RED, dn = f && (f.state === 'down' || (f.state === 'ko' && f.onGround)); if (D.gone) return; let a = 0.1 * d + sin(t * 2.6) * 0.06, y = -12 + sin(t * 3.1) * 5, x = 0; if (f && f.isHit()) a = dn ? -d * 1.5 : f.spin + 0.5; if (f && f.state === 'run') a = d * 0.42;
        if (D.up) { const u = U.clamp((st - 0.62) / 0.24, 0, 1); y = U.lerp(-330, 14, u * u); a = D.stuck ? sin(st * 26) * 0.1 * (st > 1.35 ? 1 : 0.3) : 0; } else if (D.cut !== undefined && st - D.cut < 0.2) { const u = (st - D.cut) / 0.2, up = D.n % 2; a = d * U.lerp(up ? -0.6 : 2.4, up ? 2.3 : -0.4, U.ease.out(u)); x = d * 22; y = -30; } else if (f && f.state === 'attack' && st < 0.4) a = -d * 0.7 * Math.min(1, st / 0.25);
        ctx.save(); ctx.translate(pup.x + x, pup.y + y); ctx.translate(0, -62 * s); ctx.rotate(a); ctx.translate(0, 62 * s); pen(ctx, 3.4); ctx.beginPath(); ctx.moveTo(0, 4 * s); ctx.lineTo(-10 * s, -26 * s); ctx.lineTo(-9 * s, -74 * s); ctx.lineTo(9 * s, -74 * s); ctx.lineTo(10 * s, -26 * s); ctx.closePath(); ctx.fillStyle = F; ctx.fill(); ctx.stroke(); limb(ctx, [[-27 * s, -76 * s], [27 * s, -76 * s]], 12 * s, F, 6 * s); limb(ctx, [[0, -80 * s], [0, -101 * s]], 12 * s, F, 6 * s); eye(ctx, 0, -76 * s, 9 * s, null, blink(t, 0.9)); ctx.restore();
      },
    },
  });
  /** half of a square bracket. o: which way it opens */
  function half(ctx, x, y, o, h, w, k) { k = k || 13; for (const [lw, c] of [[w + 6, INK], [w, RED]]) { pen(ctx, lw, c); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.beginPath(); ctx.moveTo(x - o * k, y - h); ctx.lineTo(x, y - h); ctx.lineTo(x, y + h); ctx.lineTo(x - o * k, y + h); if (lw > w) ctx.lineCap = 'square'; ctx.stroke(); } }
  S.half = half;
  /** a dashed line: where it's about to go */
  function aimLine(f, T) { return { kind: 'fx', layer: 'back', raw: true, dead: false, t: 0, A: f.atk, update(dt) { this.t += dt; if (this.t > T || f.atk !== this.A || f.state !== 'attack') this.dead = true; }, draw(ctx) { ctx.save(); ctx.globalAlpha = 0.35 + 0.5 * (this.t / T); pen(ctx, 3, RED); ctx.setLineDash([16, 13]); ctx.lineDashOffset = -this.t * 220 * f.facing; ctx.beginPath(); ctx.moveTo(f.x + f.facing * 50, -58); ctx.lineTo(f.x + f.facing * 600, -58); ctx.stroke(); ctx.restore(); } }; }
  function burst(f, sent) {
    if (f.blown) return; f.blown = true; const m = f.m, x = f.x, y = f.y - 44, q = m.player; f.kv = { hide: true }; f.hp = 0; f.setState('ko', true); f.koGround = true; FX.ring(x, y, { r0: 14, r1: 170, life: 0.32, color: '211,16,28', w: 14 }); FX.ring(x, y, { r0: 8, r1: 110, life: 0.24, color: '255,255,255', w: 8 }); S.fx.splat(x, y, 34, { v: 1.3 }); m.cam.shake(11); m.hitstop = Math.max(m.hitstop, 0.04); Au().play('boom', 0.8); Au().play('splat', 1);
    const near = (e) => Math.hypot(e.x - x, e.y - 56 * (e.size || 1) - y) < 150; if (!sent) for (const p of m.pals()) if (near(p)) p.takeHit({ dmg: hurt(f, 58), kb: [460, -460], launch: true, heavy: true, stun: 0.5, spin: 6, x, y, element: 'ink' }, f, p.x, p.y - 56);
    for (const e of m.foes()) if (e !== f && near(e)) e.takeHit({ dmg: 80, kb: [560, -520], launch: true, heavy: true, stun: 0.5, spin: 8, x, y, element: 'ink', unblockable: true, blast: true }, q, e.x, e.y - 56);
    if (!sent) for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.08 + 0.168 * i), v = 420; dot(f, { x, y, vx: cos(a) * v, vy: sin(a) * v - 120, gravity: 900, r: 8, dmg: hurt(f, 14) }); }
  }

  // ---------------- the bracket's front half: takes blows from in front until it's had enough ----------------
  function shieldParry(f, h, src, m, px, py) {
    if (!(f.shield > 0) || h.blast || h.chip || f.isHit() || (f.state === 'attack' && f.st > 0.5)) return undefined; const side = U.sign((src.x || 0) - f.x) || 1; if (side !== f.facing) return undefined; const crush = h.guardBreak || h.ov === 'smash' || h.ov === 'fall' || h.ov === 'crater' || h.kind === 'blast'; f.shield -= crush ? 9 : 1;
    if (f.shield > 0) { f.vx = -side * 220; f.shieldT = 0.15; FX.sparks(px, py, 10, '255,236,170', side > 0 ? 0 : Math.PI, 1.4, 600); Au().play('clang', 0.6); m.hitstop = Math.max(m.hitstop, 0.03); return 'block'; } f.shield = 0; S.fx.splat(f.x + f.facing * 26, f.y - 58, 16); FX.ring(f.x + f.facing * 26, f.y - 58, { r0: 10, r1: 90, life: 0.25, color: '255,255,255', w: 6 }); Au().play('shatter', 0.8); return undefined;
  }
  function shieldDraw(ctx, f) { if (!(f.shield > 0) || f.hp <= 0) return; const J = f.pup.J, s = J.s, d = J.facing, x = J.hF.x + d * 10 * s + (f.shieldT > 0 ? U.rand(-3, 3) : 0), y = f.y - (f.isHit() ? 40 : 58) * s; half(ctx, x, y, d, 46 * s, 10 * s); eye(ctx, x, y - 14 * s, 8 * s, f); const n = 4 - f.shield; pen(ctx, 2.4 * s, '#fff'); if (n > 0) { ctx.beginPath(); ctx.moveTo(x - 5 * s, y + 6 * s); ctx.lineTo(x + 5 * s, y + 12 * s); ctx.stroke(); } if (n > 1) { ctx.beginPath(); ctx.moveTo(x + 5 * s, y + 18 * s); ctx.lineTo(x - 5 * s, y + 25 * s); ctx.stroke(); } }

  // ---------------- a mark's definition, the same shape as a real fighter's ----------------
  const stub = (i) => ({ id: 'none' + i, name: '—', cd: 99, icon() {}, desc: '', ai: { range: [0, 0], w: 0 }, update() { return true; } });
  function markDef(id, k) {
    const st = swing({ T: 0.4, dur: 0.8, keys: keys(K.a, K.b, 0.4, 0.8), hits: [hit(0.4, 0.1, 50, -62, 40, 40, 14, [240, 0])] }), col = k.col || [RED, '#8f0b14'];
    return {
      id: 'mark_' + id, name: k.name, title: '', kanji: '', element: 'ink', elementRGB: '211,16,28', ghostColor: RED, trailRGB: '211,16,28', mark: k, grunt: id, style: { color: col[0], colorBack: col[1], glowRGB: '211,16,28', width: k.width || 6, bodyless: !k.body, sil: k.body ? null : (ctx, pup, J, c, a) => { ctx.globalAlpha = a; ctx.fillStyle = c; const x = J.hip.x, y = J.hip.y; ctx.beginPath(); ctx.ellipse(x, y - 4 * J.s, 26 * J.s, 40 * J.s, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } },
      colors: { main: col[0], light: '#ffd9d6', dark: col[1] }, stats: { hp: k.hp, speed: k.speed, jump: 1050, toughness: 1 }, dash: { speed: 1100, dur: 0.18, cd: 0.8, air: 1 }, poses: Object.assign({ idle: K.idle }, k.poses), ai: { range: [40, 90], abilityRate: 0 },
      combo: [st, st, st], air: { dur: 0.4, cancel: 0.3, keys: [[0, PO.jump], [0.4, PO.fall]], hits: [hit(0.1, 0.1, 40, -50, 40, 44, 12, [220, 160])] }, abilities: [0, 1, 2, 3, 4].map(stub), ultimate: Object.assign(stub(9), { start() {}, update() { return true; } }),
      decor: k.body ? k.decor || {} : { mid(ctx, pup, J, a) { ctx.globalAlpha = a; k.paint(ctx, pup, who(pup), J.s); ctx.globalAlpha = 1; } }, parry: k.shield ? shieldParry : null, overlay: k.shield ? shieldDraw : null,
    };
  }
  const DEFS = {}; for (const id in M) DEFS[id] = markDef(id, M[id]);
  S.markDef = (id) => DEFS[id];

  /** one of them's had it */
  S.unmark = function (m, e) {
    const x = e.x, y = e.y - 52 * (e.size || 1), k = e.grunt; if (k === 'asterisk' && !e.blown && !e.fellIn) { burst(e, true); } else if (!e.fellIn && !e.blown) { S.fx.splat(x, y, e.elite || (e.kindOf && e.kindOf.heavy) ? 34 : 17, { m, dir: Math.random() < 0.6 ? U.sign(e.vx) : 0, col: k === 'scrap' ? [RED, '#77716a'] : RED }); if (k === 'scrap') S.fx.scraps(x, y, 7, { m }); FX.ring(x, y, { r0: 8, r1: e.elite ? 110 : 64, life: 0.22, color: '211,16,28', w: 6 }); m.cam.shake(e.elite ? 9 : 4); Au().play('splat', 0.7); }
    e.kv = { hide: true, noShadow: true }; if (e.byYou !== undefined && m.phase === 'fight') { const q = m.player, need = 1 - q.hp / q.maxHp; if (e.elite || (e.kindOf && e.kindOf.heavy)) m.spill(x, y, 0.13); else if (Math.random() < 0.12 + need * 0.3) m.spill(x, y, 0.045); }
  };

  // ---------------- how a mark thinks: hang about, wait for a turn, run in and swing ----------------
  class MarkAI {
    constructor(f, k) { this.f = f; this.k = k; this.wait = U.rand(0.6, 1.8); this.off = U.rand(k.ring[0], k.ring[1] + 13 * f.m.foes().length); this.t = Math.random() * 9; this.goT = 0; this.nap = 0; }
    update(dt) {
      const f = this.f, I = f.in, m = f.m, q = f.opp, k = this.k, dx = q.x - f.x, d = Math.abs(dx), dir = U.sign(dx) || 1; this.t += dt; this.wait -= dt; if (f.shieldT > 0) f.shieldT -= dt; I.mx = 0; I.down = false;
      if (!f.isFree()) { if (f.isHit()) { m.drop(f); this.goT = 0; this.wait = Math.max(this.wait, 0.35); this.nap = 0; } return; } if (q.hp <= 0) return;
      // (asleep by the road until you come near)
      if (this.nap) { if (d < this.nap || f.hp < f.maxHp) this.nap = 0; else return; }
      // (it's come for something, and it isn't you. f.seek: { x, r: how near it has to be, hit(f) })
      const K2 = f.seek; if (K2 && !K2.dead && (d > 130 || this.goT > 0) && f.onGround) {
        const g = K2.x - f.x, near = Math.abs(g) < (K2.r || 90); if (!near) { I.mx = U.sign(g) * 0.8; this.at = 0; } else if ((this.at = (this.at || 0) + dt) > 0.7 / m.pace) { this.at = -0.5; f.facing = U.sign(g) || 1; f.setState('attack', true); f.atk = swing({ T: 0.3, dur: 0.7, keys: keys(K.a, K.b, 0.3, 0.7), hits: [], fx(e) { if (e.at(0.3) && !K2.dead) K2.hit(e); } }); f.atkI = 0; f.d = {}; f.buf = null; } return;
      }
      const calm = !q.isHit() && q.state !== 'ult' && !(q.inv > 0.3);
      if (this.goT > 0) {
        this.goT -= dt; if (this.goT <= 0 || !calm) { m.drop(f); this.goT = 0; this.wait = U.rand(0.3, 0.8); return; }
        if (d <= k.reach && d >= (k.min || 0) && q.y > -230 && f.onGround) { this.goT = 0; this.wait = U.rand(k.rest[0], k.rest[1]) / m.pace; act(f, k.atk(f)); return; } I.mx = d < (k.min || 0) ? -dir : dir;
      } else if (this.wait <= 0 && calm && d < 900 && m.take(f)) { this.goT = 2.6; return; } else { const want = q.x - dir * (this.off + sin(this.t * 1.3) * 34), gap = want - f.x; if (d < 74 && k.ring[0] > 100) I.mx = -dir * 0.8; else if (Math.abs(gap) > 36) I.mx = U.sign(gap) * (Math.abs(gap) > 260 ? 1 : 0.55); }
      // (holes: over it if you're on the other side, otherwise not one step further)
      if (I.mx && f.onGround) { const h = m.pitAt(f.x + U.sign(I.mx) * 62); if (h) { const far = U.sign(I.mx) > 0 ? q.x > h.x1 : q.x < h.x0; if (far && h.x1 - h.x0 < 330 && this.goT > 0) { f.vy = -900; f.onGround = false; f.vx = U.sign(I.mx) * (h.x1 - h.x0 + 150) / 0.66; f.setState('air', true); } else I.mx = 0; } }
      else if (I.mx && !f.onGround && m.pitAt(f.x)) I.mx = U.sign(f.vx) || I.mx;
    }
  }
  S.MarkAI = MarkAI;
  function act(f, A) { f.buf = null; f.atk = A; f.atkI = 0; f.atkAir = false; f.d = {}; f.face(); f.grav = 1; f.pup.trailOn = null; if (A.hits.length) A.hits = A.hits.map((h) => Object.assign({}, h, { dmg: hurt(f, h.dmg) })); f.setState('attack', true); f.armor = A.armor ? 1 : 0; }
  S.act = act; S.swing = swing; S.hit = hit; S.hurt = hurt; S.eye = eye; S.limb = limb; S.pen = pen; S.markPoses = K; S.stub = stub;
})();
