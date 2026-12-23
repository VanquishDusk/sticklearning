/* =====================================================================
   MASQUE — The One Behind the Curtain (theatre)
   A stagehand who was never once let out in front of the lights. The day
   JUKO stopped the world, one person in the crowd was still moving. She
   looked at the giant behind his back. Then she looked behind her own.
   SOLILOQUY is the other self that was standing there: a stage curtain
   on its feet, with nothing inside it but a face. It has four.
     RAGE 怒     Tantrum: it gets in front of her and hits things
     JOY 喜      Showstopper: a fan of paper streamers, from anywhere
     SORROW 哀   Downpour: a spotlight finds them, and then it rains
     EASE 楽     Slow Dance: she waltzes straight through them
     HER CUE 幕  the whole theatre stops for her while she picks one off
                 the ribs of her parasol, and it's done the long way
   SOFT SPOT: everybody has one feeling they can't take. Find it and they
   drop their guard, HER CUE comes straight back, and it moves.
   One mood that lands runs into another (twice).
   How it's all drawn: masque-art.js. The command menu: masque-menu.js.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, A = SL.MasqueArt, OP = A.PO, INK = SL.INK, TAU = Math.PI * 2, { sin, cos, PI, min, max, abs } = Math;
  const Au = () => SL.Audio;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 0.85;
  const TEAL = '#12707a', TEAL_B = '#0b4b54', GOLD_RGB = '242,169,59', IVORY = '#f8eed9';
  const RAGE = 0, JOY = 1, SORROW = 2, EASE = 3, CUE = 4;
  const LINKS = 2, SPOT_GAP = 14, HUMAN_T = 3.6, CPU_T = 0.6, CPU_REST = 21; // CPU_REST: seconds a CPU leaves between cues, so fighting her isn't all watching
  const MOODS = A.MOODS, quiet = () => SL.Settings.get('hideCallouts');

  // ---------------- poses (the last number turns the parasol in her hand) ----------------
  const K = {
    // it rests on her shoulder, open, and turns
    idle: P(0.04, 0.02, 0.5, 1.8, -0.35, 1.3, 0.3, -0.35, -0.28, -0.2, 0, 0, 0, 0.12),
    block: P(-0.06, 0.12, 1.25, 0.5, 0.95, 1.3, 0.5, -0.65, -0.42, -0.3, 0, 0, 0, -1.42),
    point: P(0.1, -0.05, 1.5, 0.05, -0.5, 1.5, 0.45, -0.35, -0.45, -0.15, 0, 0, 0, -1.4),
    // the string: a poke, the wrong end of a twirl, the drill, and the curtain
    poke0: P(-0.12, 0.05, -0.35, 1.9, 0.6, 1.1, 0.3, -0.5, -0.4, -0.35, 0, 0, 0, -1.4),
    poke1: P(0.42, -0.2, 1.5, 0.04, -0.9, 0.5, 0.85, -0.6, -0.75, -0.1, 0, 0, 0, -1.4),
    twirl0: P(0.3, -0.1, 0.1, 0.6, 0.5, 1.2, 0.6, -0.8, -0.45, -0.4, 0, 0, 0, -1.2),
    twirl1: P(-0.12, -0.25, 2.35, 0.2, -0.8, 0.6, 0.65, -0.45, -0.5, -0.25, 0, 0, 0, -0.9),
    drill0: P(-0.2, 0.1, 0.3, 1.7, 0.5, 1.5, 0.35, -0.75, -0.55, -0.4, 0, 0, 0, -1.85),
    drill1: P(0.36, -0.15, 1.4, 0.12, 1.2, 0.3, 0.95, -0.75, -0.85, -0.12, 0, 0, 0, -1.42),
    lift0: P(0.4, 0.1, 0.5, 0.2, 0.3, 0.3, 0.9, -1.4, -0.2, -1.0, 0, 0, 0, 0.6),
    lift1: P(-0.22, -0.35, 2.9, 0.1, 2.6, 0.15, 0.5, -0.35, -0.5, -0.2, 0, 0, 0, -1.2),
    airA: P(0.2, -0.1, 2.6, 0.3, -0.6, 0.8, 1.2, -1.8, 0.4, -1.3, 0, 0, 0, -1.3),
    airB: P(0.55, -0.1, 0.9, 0.05, -1.2, 0.4, 0.9, -1.4, -0.2, -0.9, 0, 0, 0, -1.4),
    glide: P(-0.06, -0.15, 2.75, 0.25, 0.7, 0.4, 0.35, -0.6, -0.1, -0.5, 0, 0, 0, -1.25),
    // how each of them stands when it's their turn
    rage: P(0.5, -0.3, -0.7, 0.5, -1.1, 0.5, 0.9, -1.2, -0.5, -0.6, 0, 0, 0, 0.9),
    rage2: P(0.62, -0.4, 1.35, 0.1, -1.2, 0.4, 1.1, -1.2, -0.75, -0.2, 0, 0, 0, -0.6),
    joy: P(-0.2, -0.2, 1.7, 0.1, 2.6, 0.3, 0.55, -0.2, -0.45, -0.1, 0, 0, 0, -1.55),
    sorrow: P(0.18, 0.55, 2.5, 0.5, 0.9, 2.1, 0.16, -0.3, -0.14, -0.35, 0, 0, 0, -1.3),
    ease: P(-0.1, 0.12, 2.0, 0.55, -1.35, -0.25, 0.75, -0.2, -0.25, -0.75, 0, 0, 0, -0.35),
    ease2: P(0.12, 0.2, 1.7, 0.3, -1.6, 0.1, -0.35, -0.3, 0.7, -0.5, 0, 0, 0, -1.6),
    snap0: P(0.25, 0.1, 0.55, 1.9, 0.5, 1.7, 0.45, -0.9, -0.35, -0.6, 0, 0, 0, -1.2),
    cue: P(-0.1, -0.3, 2.95, 0.05, 0.35, 1.9, 0.35, -0.2, -0.4, -0.12, 0, 0, 0, -1.4),
    away: P(-0.02, 0.05, 0.55, 1.75, -0.2, 0.2, 0.1, -0.08, -0.12, -0.05, 0, 0, 0, 0.2),
    bow: P(1.05, 0.35, 0.75, 1.7, -1.5, -0.1, 0.2, -0.1, -0.6, -0.35, 0, 0, 0, -2.6),
    cutin: P(0.05, -0.12, 0.6, 1.75, 0.95, 1.6, 0.45, -0.4, -0.4, -0.2, 0, 0, 0, 0.15),
    charge: P(-0.1, -0.35, 2.95, 0.05, 2.7, 0.2, 0.4, -0.25, -0.42, -0.15, 0, 0, 0, -1.4),
    portrait: P(0.02, 0.0, 0.5, 1.8, -0.4, 1.7, 0.12, -0.08, -0.16, -0.08, 0, 0, 0, 0.12),
    victory: P(-0.08, -0.15, 0.55, 1.75, 2.3, 0.5, 0.2, -0.1, -0.35, -0.15, 0, 0, 0, 0.15),
  };
  const MPOSE = [K.rage, K.joy, K.sorrow, K.ease, K.away];

  // ---------------- the element: paper, in whatever colour she's feeling ----------------
  let feel = -1;
  SL.Elements.stage = {
    rgb: GOLD_RGB, card: 'mote', sfx: 'punch',
    hit(x, y, p) { A.paper(x, y, Math.round(4 + 5 * p), 260, feel); FX.add({ type: 'star', x, y, size: 22 + 12 * p, life: 0.12, color: '255,250,235', rot: Math.random() * 6, add: false }); },
    jump(x, y) { A.paper(x, y - 4, 4, 130, -1, 60); },
    mote(x, y, vx, vy) { FX.add({ type: 'petal', x, y, vx: vx * 0.4, vy: vy * 0.4, drag: 2, life: 0.45, size: 5, rot: Math.random() * 6, vr: 8, color: U.pick(MOODS).rgb, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.stage = function (x, y, vx, vy) { if (Math.random() < 0.3) FX.add({ type: 'petal', x, y, vx: vx * 0.1, vy: vy * 0.1, ay: 300, drag: 2, life: 0.4, size: 4, rot: Math.random() * 6, vr: 8, color: Math.random() < 0.5 ? GOLD_RGB : '248,238,217', add: false }); };

  // ---------------- what she wears ----------------
  const pal = (pup) => pup.def.mqPal || A.PAL;
  /** cloth trails behind whatever she's doing: how fast she's going, smoothed */
  function flow(pup) {
    const F = pup.fx; if (F.ft !== pup.t) { const dt = min(0.05, max(0, pup.t - (F.ft === undefined ? pup.t : F.ft))); if (dt > 0) { const s = pup.scale || 1; F.sw = U.damp(F.sw || 0, U.clamp((pup.x - F.lx) / dt / 520 / s, -1.3, 1.3), 9, dt); F.sv = U.damp(F.sv || 0, U.clamp((pup.y - F.ly) / dt / 700 / s, -1, 1), 9, dt); } F.ft = pup.t; F.lx = pup.x; F.ly = pup.y; }
    return { x: F.sw || 0, y: F.sv || 0 };
  }
  function drawParasol(ctx, pup, J, alpha, behind) {
    const F = pup.fx; if (F.noParasol) return; const back = (J.tip.x - J.neck.x) * J.facing < 2 && J.tip.y < J.hip.y; if (back !== behind) return;
    const k = F.open === undefined ? 1 : F.open; ctx.globalAlpha = alpha * (pup.bladeA === undefined ? 1 : pup.bladeA);
    A.parasol(ctx, J.hF.x, J.hF.y, J.tip.x, J.tip.y, J.s, k, (F.spin || 0) + pup.t * 0.9, { pal: pal(pup), face: F.face === undefined ? (back ? 0.62 : 0.4) : F.face, tint: F.mood >= 0 && F.mood < 4 ? MOODS[F.mood].c : undefined }); ctx.globalAlpha = alpha;
  }
  /** the hanging part of a sleeve */
  function sleeve(ctx, J, e, h, w, C, dark) {
    const s = J.s, sx = -w.x * 13 * s, sy = (17 - abs(w.x) * 5 - w.y * 9) * s, mx = U.lerp(e.x, h.x, 0.12), my = U.lerp(e.y, h.y, 0.12), hx = U.lerp(e.x, h.x, 0.84), hy = U.lerp(e.y, h.y, 0.84);
    ctx.beginPath(); ctx.moveTo(mx, my - 3.5 * s); ctx.lineTo(hx, hy - 3.8 * s); ctx.lineTo(hx + sx * 1.1, hy + sy); ctx.quadraticCurveTo((mx + hx) / 2 + sx, (my + hy) / 2 + sy * 1.15, mx + sx * 0.7, my + sy * 0.75); ctx.closePath();
    ctx.fillStyle = dark ? C.ivoryD : C.ivory; ctx.strokeStyle = INK; ctx.lineWidth = 1.9 * s; ctx.lineJoin = 'round'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = C.gold; ctx.lineWidth = 2.4 * s; ctx.beginPath(); ctx.moveTo(U.lerp(mx, hx, 0.92), U.lerp(my, hy, 0.92) - 2 * s); ctx.lineTo(hx + sx * 1.02 - (hx - mx) * 0.08, hy + sy * 0.92); ctx.stroke();
  }
  function back(ctx, pup, J, alpha) {
    const s = J.s, C = pal(pup), w = flow(pup), f = J.facing; ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    drawParasol(ctx, pup, J, alpha, true);
    // the two long tails of her coat
    const t = pup.t; for (const [d, l] of [[1, 33], [0, 38]]) { const x0 = J.hip.x - f * (2 + d * 5) * s, y0 = J.hip.y - 7 * s, ex = x0 - f * (5 + d * 7) * s - w.x * 24 * s + sin(t * 3 + d) * 2 * s, ey = y0 + (l - abs(w.x) * 14 - w.y * 16) * s; ctx.beginPath(); ctx.moveTo(x0 - f * 3 * s, y0); ctx.quadraticCurveTo(U.lerp(x0, ex, 0.3) - f * 5 * s, U.lerp(y0, ey, 0.6), ex - f * 4 * s, ey); ctx.lineTo(ex + f * 5 * s, ey - 4 * s); ctx.quadraticCurveTo(U.lerp(x0, ex, 0.4) + f * 6 * s, U.lerp(y0, ey, 0.5), x0 + f * 7 * s, y0); ctx.closePath(); ctx.fillStyle = d ? C.ivoryD : C.gold; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.9 * s; ctx.stroke(); }
    ctx.restore();
  }
  function mid(ctx, pup, J, alpha) { ctx.save(); ctx.globalAlpha = alpha; sleeve(ctx, J, J.eB, J.hB, flow(pup), pal(pup), true); ctx.restore(); }
  function hair(ctx, pup, J, alpha) {
    const s = J.s, C = pal(pup), w = flow(pup), fl = pup.flash > 0; ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = ctx.lineCap = 'round';
    // the coat: open at the front, a cord round it
    { ctx.save(); const dx = J.hip.x - J.neck.x, dy = J.hip.y - J.neck.y, L = Math.hypot(dx, dy) || 1; ctx.transform(dx / L, dy / L, -dy / L * J.facing, dx / L * J.facing, J.neck.x, J.neck.y); // +x down the body, -y the way she faces
      const q = (x, y) => [x * s, y * s]; ctx.beginPath(); ctx.moveTo(...q(-1.5, 3)); ctx.lineTo(...q(2, 7.4)); ctx.lineTo(...q(L / s + 5, 9.5 + abs(w.x) * 2)); ctx.lineTo(...q(L / s + 7, 0)); ctx.lineTo(...q(L / s + 4, -7.4)); ctx.lineTo(...q(3, -6.4)); ctx.lineTo(...q(-1.5, -2.6)); ctx.closePath(); ctx.fillStyle = fl ? '#ffffff' : C.ivory; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.stroke();
      ctx.strokeStyle = C.gold; ctx.lineWidth = 2.6 * s; ctx.beginPath(); ctx.moveTo(...q(-0.5, 1)); ctx.lineTo(...q(L / s * 0.55, -3.4)); ctx.lineTo(...q(L / s + 4, -4.6)); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 6.6 * s; ctx.beginPath(); ctx.moveTo(...q(L / s * 0.62, 8.4)); ctx.lineTo(...q(L / s * 0.62, -7)); ctx.stroke(); ctx.strokeStyle = fl ? '#ffffff' : C.cloth; ctx.lineWidth = 4 * s; ctx.stroke(); ctx.restore(); }
    // hair: cut short at the back, long at the front, swept over
    ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y); const g = 1; ctx.scale(g, g);
    ctx.beginPath(); ctx.moveTo(8 * s, 9.4 * s); ctx.quadraticCurveTo(2 * s, 16 * s, -7 * s, 12 * s); ctx.quadraticCurveTo(-15 * s, 7 * s, -13.6 * s, -3 * s); ctx.lineTo(-15.5 * s - w.x * J.facing * 3 * s, -9.6 * s); ctx.lineTo(-8 * s, -8.6 * s); ctx.quadraticCurveTo(-7.4 * s, 0, -4 * s, 4.4 * s); ctx.quadraticCurveTo(3 * s, 6.6 * s, 7 * s, 1.4 * s); ctx.lineTo(10.5 * s, -8.4 * s); ctx.quadraticCurveTo(14.6 * s, 2 * s, 8 * s, 9.4 * s); ctx.closePath(); ctx.fillStyle = C.hair; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.stroke();
    ctx.strokeStyle = C.gold; ctx.lineWidth = 1.7 * s; ctx.beginPath(); ctx.moveTo(-1 * s, 13 * s); ctx.quadraticCurveTo(7.6 * s, 9.4 * s, 9.8 * s, 1 * s); ctx.stroke();
    // the face she isn't wearing, tied to the side of her head
    ctx.save(); ctx.translate(-7.5 * s, 3.6 * s); ctx.scale(1, -1); ctx.strokeStyle = C.gold; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(3 * s, 0); ctx.lineTo(-7 * s - w.x * J.facing * 6 * s, 15 * s); ctx.moveTo(3 * s, 0); ctx.lineTo(-11 * s - w.x * J.facing * 7 * s, 11 * s); ctx.stroke(); ctx.rotate(-0.42); A.mask(ctx, 9.2 * s, pup.fx.mood === undefined ? 4 : pup.fx.mood, { t: pup.t, lw: 1.1 * s }); ctx.restore();
    ctx.restore();
  }
  function weapon(ctx, pup, J, alpha) { ctx.save(); drawParasol(ctx, pup, J, alpha, false); ctx.restore(); }
  function front(ctx, pup, J, alpha) { ctx.save(); ctx.globalAlpha = alpha; sleeve(ctx, J, J.eF, J.hF, flow(pup), pal(pup), false); ctx.fillStyle = pup.flash > 0 ? '#ffffff' : pup.style.color; ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * J.s; ctx.beginPath(); ctx.arc(J.hF.x, J.hF.y, 3.4 * J.s, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }

  // ---------------- things on the stage ----------------
  class Ent { constructor(f, layer) { this.kind = 'fx'; this.layer = layer || 'front'; this.f = f; this.t = 0; this.dead = false; } }
  /** SOLILOQUY. It stands where it's put (tx, ty), strikes the pose it's given, and goes when it isn't needed */
  class Self extends Ent {
    constructor(f) { super(f, 'back'); this.x = this.tx = f.x; this.y = this.ty = f.y; this.dir = 1; this.s = this.ts = 1; this.a = 0; this.hold = 0; this.mood = 4; this.pose = A.copyPose(OP.float); this.want = OP.float; this.pk = 16; this.xk = 14; this.H = null; }
    update(dt) {
      this.t += dt; this.hold -= dt; const on = this.hold > 0; this.a = U.damp(this.a, on ? 1 : 0, on ? 22 : 10, dt); if (!on && this.a < 0.02) this.a = 0;
      this.x = U.damp(this.x, this.tx, this.xk, dt); this.y = U.damp(this.y, this.ty - (on ? 0 : 40), this.xk, dt); this.s = U.damp(this.s, this.ts, 12, dt); A.mixTo(this.pose, this.want, 1 - Math.exp(-this.pk * dt));
    }
    draw(ctx) { if (this.a > 0.02) this.H = A.other(ctx, this.x, this.y, { dir: this.dir, s: this.s, a: min(1, this.a * 1.1), mood: this.mood, t: this.t, pose: this.pose, pal: this.f.def.mqPal }); }
    /** step out: o { x, y, dir, s, pose, mood, hold, pk, xk, layer, from } */
    call(o) { const fresh = this.a < 0.12; for (const k of ['dir', 'mood', 'hold', 'pk', 'xk', 'layer']) if (o[k] !== undefined) this[k] = o[k]; if (o.x !== undefined) this.tx = o.x; if (o.y !== undefined) this.ty = o.y; this.ts = o.s || 1; if (o.pose) this.want = o.pose; if (fresh) { this.x = o.from === undefined ? this.tx - this.dir * 40 : o.from; this.y = this.ty; this.s = this.ts * 0.8; A.mixTo(this.pose, OP.float, 1); } return this; }
  }
  /** everything of hers that has to be remembered */
  function mq(f) { return f.mq || (f.mq = { mood: 4, links: 0, rest: 0, book: new WeakMap(), self: null, cue: null, pops: [] }); }
  const rested = (f) => { const l = mq(f).lastCue; return l === undefined || f.m.t - l > CPU_REST; };
  function self(f) { const M = mq(f); if (!M.self || M.self.f !== f || f.m.ents.indexOf(M.self) < 0) { M.self = new Self(f); f.m.addEnt(M.self); } return M.self; }
  function setMood(f, i) { mq(f).mood = i; f.pup.fx.mood = i; feel = i; }

  /** a wide smear in the colour of the mood, with an ink edge */
  class Sweep extends Ent {
    constructor(f, x, y, o) { super(f, o.layer); Object.assign(this, { x, y, R: 90, w: 34, a0: -1.6, a1: 1.2, life: 0.24, flat: 1, dir: f.facing, c: '#fff', rot: 0 }, o); }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const k = this.t / this.life, h = U.ease.out(min(1, k * 2.2)), q = U.ease.in(max(0, k * 1.35 - 0.35)), a = U.lerp(this.a0, this.a1, h), b = U.lerp(this.a0, this.a1, q), n = 16; if (abs(a - b) < 0.02) return;
      ctx.save(); ctx.translate(this.x, this.y); ctx.scale(this.dir, 1); ctx.rotate(this.rot); ctx.scale(1, this.flat); ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i <= n; i++) { const g = U.lerp(b, a, i / n); ctx.lineTo(cos(g) * this.R, sin(g) * this.R); } for (let i = n; i >= 0; i--) { const u = i / n, g = U.lerp(b, a, u), r = this.R - this.w * sin(PI * Math.pow(u, 1.5)) * (1 - k * 0.5); ctx.lineTo(cos(g) * r, sin(g) * r); } ctx.closePath();
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = this.c; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fffaf0'; ctx.beginPath(); for (let i = 5; i <= n; i++) { const g = U.lerp(b, a, i / n); ctx.lineTo(cos(g) * (this.R - 3), sin(g) * (this.R - 3)); } ctx.stroke(); ctx.restore();
    }
  }
  const sweep = (f, x, y, o) => { if (f.m && f.m.addEnt) f.m.addEnt(new Sweep(f, x, y, o)); };

  /** a paper streamer on its way: a head, and the length of it behind */
  function streamerDraw(ctx, p) { const M = MOODS[p.col]; A.streamer(ctx, p.pts.concat([{ x: p.x, y: p.y }]), 9, M.c, M.l); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 16); ctx.fillStyle = M.c; ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = M.d; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 22; i++) { const r = i * 0.36; ctx.lineTo(cos(i * 0.62) * r, sin(i * 0.62) * r); } ctx.stroke(); ctx.restore(); }

  /** a spotlight from somewhere up in the flies. It looks for them, it finds them, and then it rains */
  class Spot extends Ent {
    constructor(f, o) { super(f, 'back'); this.o = o; this.x = f.x + f.facing * 90; this.lock = 0; this.w = 74; this.n = 0; this.drops = []; }
    update(dt, m) {
      this.t += dt; const o = this.o, f = this.f, S = self(f), D = SORROW; if (m.phase !== 'fight' || (!this.lock && f.hp <= 0)) { this.dead = true; return; }
      if (!this.lock) { this.x += U.clamp(o.x - this.x, -620 * dt, 620 * dt); if (this.t > 0.42 && abs(o.x - this.x) < 26 || this.t > 0.7) { this.lock = this.t; Au().play('tick', 0.8); } }
      S.call({ x: this.x, y: -238, dir: f.facing, s: 0.72, pose: this.lock && this.t > this.lock + 0.15 ? OP.weep : OP.pray, mood: D, hold: 0.2, xk: 12, layer: 'front', from: this.x });
      if (this.lock) {
        const u = this.t - this.lock; if (u > 0.17 && u < 0.86) for (let i = 0; i < 3; i++) this.drops.push({ x: this.x + U.rand(-this.w, this.w) * 0.92, y: -260 - U.rand(0, 60), v: U.rand(1150, 1500) });
        if (this.n < 5 && u > 0.24 + this.n * 0.1) { this.n++; feel = D; m.addHitbox({ owner: f, mood: D, x: this.x, y: -90, hw: this.w, hh: 130, life: 0.05, dmg: 8, kb: [16, -10], kbDir: this.x > o.x ? 1 : -1, stun: 0.34, element: 'stage', clash: false, unblockable: false, onHit: (q, r) => { if (r === 'hit') { q.mire = max(q.mire, 1.1); q.mireRGB = MOODS[D].rgb; q.mireFill = MOODS[D].l; } } }); if (this.n % 2) Au().play('splash', 0.5); }
        if (this.n === 5 && u > 0.84) { this.n = 6; m.addHitbox({ owner: f, mood: D, x: this.x, y: -70, hw: this.w + 16, hh: 110, life: 0.07, dmg: 24, kb: [170, -560], kbDir: 'away', launch: true, heavy: true, element: 'stage', clash: false }); FX.ring(this.x, 0, { r0: 20, r1: 150, life: 0.32, color: MOODS[D].rgb, w: 7, flat: 0.25, add: false }); for (let i = 0; i < 12; i++) FX.add({ type: 'streak', x: this.x + U.rand(-50, 50), y: -4, vx: U.rand(-260, 260), vy: U.rand(-560, -200), ay: 1500, drag: 0.4, life: 0.5, size: 4, color: MOODS[D].rgb, add: false }); m.cam.shake(6); Au().play('splash', 1); }
        if (u > 1.15) this.dead = true;
      }
      for (const d of this.drops) { d.y += d.v * dt; if (d.y > -2) { d.x = 1e6; if (Math.random() < 0.5) FX.add({ type: 'line', x: this.x + U.rand(-this.w, this.w), y: -3, vx: U.rand(-90, 90), vy: -U.rand(60, 200), ay: 900, life: 0.2, size: 2, len: 8, rot: -PI / 2, color: MOODS[D].rgb, add: false }); } } this.drops = this.drops.filter((d) => d.x < 1e5);
    }
    draw(ctx) {
      const M = MOODS[SORROW], a = min(1, this.t * 6) * (this.lock ? U.clamp((this.lock + 1.15 - this.t) / 0.2, 0, 1) : 1), w = this.w * (this.lock ? 1 : 0.82 + 0.06 * sin(this.t * 22)); ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round';
      ctx.fillStyle = 'rgba(' + M.rgb + ',0.26)'; ctx.beginPath(); ctx.moveTo(this.x - 18, -760); ctx.lineTo(this.x + 18, -760); ctx.lineTo(this.x + w, 0); ctx.lineTo(this.x - w, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(26,59,115,0.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(this.x - 18, -760); ctx.lineTo(this.x - w, 0); ctx.moveTo(this.x + 18, -760); ctx.lineTo(this.x + w, 0); ctx.stroke();
      ctx.fillStyle = this.lock ? M.l : 'rgba(207,226,255,0.75)'; ctx.strokeStyle = M.d; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(this.x, 1, w, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.lineCap = 'round'; for (const [c, l] of [[INK, 6], [M.c, 3.4]]) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); for (const d of this.drops) { ctx.moveTo(d.x, d.y - 26); ctx.lineTo(d.x, d.y); } ctx.stroke(); } ctx.restore();
    }
  }

  // ---------------- SOFT SPOT ----------------
  /** what she knows about somebody: { weak, tried: [..], until } */
  function book(f, o) { const M = mq(f); let b = M.book.get(o); if (!b) { b = { weak: (Math.random() * 4) | 0, tried: [0, 0, 0, 0], until: 0, n: 0 }; M.book.set(o, b); } if (b.until && f.m && f.m.t > b.until) { b.weak = (b.weak + 1 + ((Math.random() * 3) | 0)) % 4; b.tried = [0, 0, 0, 0]; b.until = 0; } return b; } // found once, it moves: never to the same place
  const shy = (f, b) => f.m && b.until > f.m.t; // it's only just been found: give them a minute
  /** a mood has landed on somebody. Is it the one? */
  function touch(f, o, i, m) {
    const b = book(f, o); if (shy(f, b) || o.hp <= 0) return false;
    if (i !== b.weak) { if (!b.tried[i]) { b.tried[i] = 1; b.note = m.t; } return false; }
    b.tried[i] = 2; b.n++; b.until = m.t + SPOT_GAP; b.found = m.t; mq(f).pops.push({ o, i }); return true;
  }
  /** and what happens when it was (a frame later, so it isn't inside somebody else's blow) */
  class Slip extends Ent { // their composure, coming off
    constructor(f, o, i) { super(f, 'front'); this.i = i; const c = o.center(); this.x = c.x; this.y = c.y - 46; this.vx = -f.facing * 90; this.vy = -430; }
    update(dt) { this.t += dt; this.vy += 900 * dt; this.x += this.vx * dt; this.y += this.vy * dt; if (this.t > 0.9) this.dead = true; }
    draw(ctx) { const k = this.t, z = U.ease.outBack(min(1, k / 0.16)); ctx.save(); ctx.translate(this.x, this.y); ctx.globalAlpha = U.clamp((0.9 - k) / 0.25, 0, 1); for (const d of [-1, 1]) { const q = max(0, k - 0.2) * 90; ctx.save(); ctx.translate(d * q, 0); ctx.rotate(d * q * 0.012); ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(5, -26); ctx.lineTo(-6, -8); ctx.lineTo(6, 12); ctx.lineTo(-3, 60); ctx.lineTo(d * 80, 60); ctx.lineTo(d * 80, -60); ctx.closePath(); ctx.clip(); A.mask(ctx, 26 * z, this.i, { t: this.t }); ctx.restore(); } if (k > 0.1) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4 * (1 - min(1, k / 0.6)); ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(5, -14); ctx.lineTo(-6, -3); ctx.lineTo(6, 8); ctx.lineTo(-2, 30); ctx.stroke(); } ctx.restore(); }
  }
  function slip(f, q, m) {
    const { o, i } = q, M = MOODS[i], c = o.center(); if (o.hp <= 0 || m.phase !== 'fight') return; m.addEnt(new Slip(f, o, i)); FX.text(o.x, o.y - 196, 'SOFT SPOT!', M.c, 44); FX.ring(c.x, c.y, { r0: 14, r1: 150, life: 0.3, color: M.rgb, w: 9, add: false }); A.paper(c.x, c.y, 22, 460, i, 200); m.hitstop = max(m.hitstop, 0.09); m.cam.shake(9); Au().play('shatter', 0.7); Au().play('chime', 0.8);
    const up = o.state === 'launched' || !o.onGround; feel = i; o.takeHit({ dmg: 26, spot: true, kb: up ? [60, -470] : [20, -40], launch: up, stun: 0.95, unblockable: true, element: 'stage', clash: false, x: f.x, kbDir: U.sign(o.x - f.x) || f.facing, noCombo: true }, f, c.x, c.y);
    f.cds[CUE] = 0;
  }

  // ---------------- one mood running into the next ----------------
  const usable = (f, i) => i !== f.abI && f.cds[i] <= 0;
  function linkTo(f, m) {
    const d = f.d, M = mq(f), ab = f.ab; if (d.linked || !d.landed || M.links >= LINKS || f.st < ab.linkAt) return false; let next = -1;
    if (f.ctrl instanceof SL.AIController) { if (d.asked) return false; d.asked = true; if (Math.random() > f.ctrl.L.combo * 1.05) return false; next = pickMood(f, f.opp, true); if (next < 0 && usable(f, CUE)) next = CUE; } else { const b = f.buf; if (!b || b.a !== 'ab' || !usable(f, b.i)) return false; next = b.i; f.buf = null; }
    if (next < 0) return false; d.linked = true; M.links++; if (ab.cancel) ab.cancel(f, m); m.clearHitboxes(f); f.grav = 1; f.passThrough = false; f.pup.trailOn = null; f.startAbility(next); FX.ring(f.x, f.y - 60, { r0: 60, r1: 14, life: 0.18, color: next < 4 ? MOODS[next].rgb : GOLD_RGB, w: 6, add: false }); return true;
  }
  const moody = (i, ab) => { const st = ab.start, up = ab.update; ab.start = (f, m) => { setMood(f, i); f.face(); f.vx *= 0.35; st(f, m); }; ab.update = (f, t, dt, m) => { if (f.d.off) return true; if (linkTo(f, m)) return false; return up(f, t, dt, m); }; return ab; };
  const strike = (f, i, o) => { feel = i; return f.hitbox(Object.assign({ mood: i, clash: false, element: 'stage' }, o)); };

  // ---------------- icons: the four faces, and the curtain ----------------
  const icon = (i) => (ctx, s) => { ctx.save(); ctx.translate(0, i === 0 ? s * 0.08 : 0); A.mask(ctx, s * (i === 0 ? 0.44 : 0.5), i, { ink: INK, lw: s * 0.045 }); ctx.restore(); };
  const cueIcon = (ctx, s) => { const c = ctx.fillStyle; ctx.save(); A.wheel(ctx, s * 0.52, 0.2, { n: 10, a: '#fff', b: c, ink: INK, lw: s * 0.035, hub: c }); ctx.restore(); };
  const ultIcon = (ctx, s) => { ctx.save(); ctx.lineWidth = s * 0.06; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; const c = ctx.fillStyle; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? '#fff' : c; ctx.beginPath(); ctx.moveTo(d * s * (0.5 - i * 0.15), -s * 0.42); ctx.lineTo(d * s * (0.35 - i * 0.15), -s * 0.42); ctx.quadraticCurveTo(d * s * (0.34 - i * 0.08), s * 0.1, d * s * (0.42 - i * 0.05), s * 0.46); ctx.lineTo(d * s * (0.52 - i * 0.05), s * 0.46); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.fillStyle = c; ctx.fillRect(-s * 0.54, -s * 0.52, s * 1.08, s * 0.15); ctx.strokeRect(-s * 0.54, -s * 0.52, s * 1.08, s * 0.15); ctx.restore(); };

  // ---------------- the moves ----------------
  const abilities = [
    moody(RAGE, {
      id: 'rage', name: 'Tantrum', cd: 6,
      desc: 'RAGE. SOLILOQUY shoves past her and swings: one sleeve, the other sleeve, and then both fists straight down through whatever they were guarding with.',
      icon: icon(0), ai: { range: [0, 210], w: 1.15 }, linkAt: 0.64,
      start(f) { const D = f.facing; if (!f.onGround) { f.grav = 0.25; f.vy *= 0.2; } f.d.o = self(f).call({ x: f.x + D * 58, y: f.y, dir: D, s: 1.02, pose: OP.raiseF, mood: RAGE, hold: 0.9, pk: 26, xk: 16, layer: 'back', from: f.x - D * 30 }); Au().play('whoosh', 0.8); },
      update(f, t, dt, m) {
        const d = f.d, S = d.o, D = f.facing; f.vx = U.damp(f.vx, 0, 8, dt); S.tx = f.x + D * (58 + min(t, 0.6) * 60); S.ty = f.y; f.pose(t < 0.12 ? K.rage : t < 0.5 ? K.rage2 : K.rage, 22);
        const hy = -122, px = () => S.x + D * 74;
        if (f.at(0.11)) { S.want = OP.hitF; } if (f.at(0.14)) { strike(f, RAGE, { ox: 128, oy: -78, hw: 92, hh: 62, life: 0.08, dmg: 17, kb: [70, -30], stun: 0.42 }); sweep(f, px() - D * 40, f.y + hy + 20, { R: 92, w: 40, a0: -1.7, a1: 0.7, c: MOODS[0].c }); Au().play('punch', 1.1); m.cam.shake(4); }
        if (f.at(0.27)) { S.want = OP.hitB; } if (f.at(0.31)) { strike(f, RAGE, { ox: 136, oy: -74, hw: 94, hh: 60, life: 0.08, dmg: 17, kb: [60, -40], stun: 0.5 }); sweep(f, px() - D * 40, f.y + hy + 24, { R: 96, w: 40, a0: 1.5, a1: -0.8, c: MOODS[0].c }); Au().play('punch', 1.1); m.cam.shake(4); }
        if (f.at(0.4)) { S.want = OP.over; S.pk = 20; Au().play('whoosh', 0.6); }
        if (f.at(0.53)) { S.want = OP.slam; S.pk = 40; }
        if (f.at(0.57)) { const x = S.x + D * 86; strike(f, RAGE, { ox: 142, oy: -64, hw: 108, hh: 88, life: 0.08, dmg: 34, kb: [330, -600], launch: true, heavy: true, guardBreak: true, spin: 5 }); sweep(f, S.x + D * 20, f.y - 110, { R: 130, w: 60, a0: -2.1, a1: 1.0, life: 0.3, c: MOODS[0].c }); if (f.y > -20) { FX.decal(x, f.y, 60, 'crack', 5); FX.dust(x, f.y, 9); } FX.ring(x, f.y - 8, { r0: 14, r1: 130, life: 0.28, color: MOODS[0].rgb, w: 7, flat: 0.35, add: false }); m.cam.shake(12); Au().play('heavy', 1); }
        if (t < 0.86) return false; f.grav = 1; return true;
      },
      cancel(f) { f.d.off = true; f.grav = 1; if (f.d.o) f.d.o.hold = 0; },
    }),
    moody(JOY, {
      id: 'joy', name: 'Showstopper', cd: 5.2,
      desc: 'JOY. The parasol snaps open and spins, and five paper streamers go off it in a fan, all the way across the stage. Up close they all land on the same person.',
      icon: icon(1), ai: { range: [130, 760], w: 1.0, poke: true }, linkAt: 0.36,
      start(f) { if (!f.onGround) { f.grav = 0.35; f.vy *= 0.3; } self(f).call({ x: f.x - f.facing * 34, y: f.y - 14, dir: f.facing, s: 0.95, pose: OP.show, mood: JOY, hold: 0.75, layer: 'back' }); },
      update(f, t, dt, m) {
        const D = f.facing; f.vx = U.damp(f.vx, 0, 8, dt); f.pose(t < 0.12 ? K.drill0 : K.joy, 30); f.pup.fx.spin = (f.pup.fx.spin || 0) + dt * (t < 0.12 ? 6 : 26); f.pup.fx.face = 0.95;
        if (f.at(0.15)) {
          const J = f.pup.J, x = J.tip.x + D * 6, y = min(J.tip.y, f.y - 40); Au().play('pop', 1); Au().play('whoosh', 0.7); A.paper(x, y, 14, 420, -1, 60); FX.ring(x, y, { r0: 8, r1: 80, life: 0.22, color: MOODS[1].rgb, w: 6, add: false });
          const base = U.clamp(Math.atan2(f.opp.center().y - y, abs(f.opp.x - x) + 60), -0.6, 0.5);
          for (let i = 0; i < 5; i++) { const a = base + (i - 2) * 0.15, v = 900 - abs(i - 2) * 50; feel = JOY; f.proj({ x, y, vx: cos(a) * v * D, vy: sin(a) * v, r: 15, life: 0.86, dmg: 11, kb: [80, -50], stun: 0.34, mood: JOY, col: [0, 2, 1, 3, 0][i], wob: (i - 2) * 1.1, pts: [], noSize: true, clash: false, element: 'stage', onUpdate(p, pdt) { p.vy += cos(p.t * 13 + p.wob) * 1500 * pdt; p.pts.push({ x: p.x, y: p.y }); if (p.pts.length > 13) p.pts.shift(); feel = JOY; }, render: (c, p) => streamerDraw(c, p), onDie(p) { A.paper(p.x, p.y, 7, 240, p.col, 80); } }); }
        }
        if (t < 0.5) return false; f.grav = 1; f.pup.fx.face = undefined; return true;
      },
      cancel(f) { f.d.off = true; f.grav = 1; f.pup.fx.face = undefined; },
    }),
    moody(SORROW, {
      id: 'sorrow', name: 'Downpour', cd: 6.8,
      desc: 'SORROW. A spotlight comes down and goes looking for them, however far away they are. When it stops moving, SOLILOQUY has a cry over it. They come out of it soaked, slow and in the air.',
      icon: icon(2), ai: { range: [170, 900], w: 0.95, setup: false }, linkAt: 0.44,
      start(f) { if (!f.onGround) { f.grav = 0.5; f.vy *= 0.4; } Au().play('chime', 0.5); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 9, dt); f.pose(K.sorrow, 16); f.pup.fx.face = 1.0; if (!f.d.s && t > 0.1) { f.d.s = m.addEnt(new Spot(f, f.opp)); Au().play('whoosh', 0.5); }
        if (t < 0.52) return false; f.grav = 1; f.pup.fx.face = undefined; return true;
      },
      cancel(f) { f.d.off = true; f.grav = 1; f.pup.fx.face = undefined; const s = f.d.s; if (s && !s.lock && !f.d.linked) s.dead = true; },
    }),
    moody(EASE, {
      id: 'ease', name: 'Slow Dance', cd: 6.2,
      desc: 'EASE. One, two, three: she turns on her heel and waltzes right through them. Nothing can touch her on the way, and SOLILOQUY is waiting to spin them off the other side.',
      icon: icon(3), ai: { range: [60, 330], w: 1.05 }, linkAt: 0.62,
      start(f) { f.inv = max(f.inv, 0.1); Au().play('chime', 0.6); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; if (d.dir === undefined) { d.dir = f.facing; d.x0 = f.x; const r = (o.x - f.x) * d.dir; d.far = r > -30 && r < 380 ? r + 96 : 290; d.far = max(200, d.far); }
        const D = d.dir, W = m.arena.width;
        if (t < 0.07) { f.pose(K.ease2, 34); f.vx = 0; return false; }
        if (t < 0.4) { // through
          f.passThrough = true; f.inv = max(f.inv, 0.07); f.grav = 0; f.vy = 0; const u = (t - 0.07) / 0.33, to = U.clamp(d.x0 + D * d.far, 46, W - 46); f.vx = 0; f.x = U.lerp(d.x0, to, U.ease.inOut(u)); f.ghost(0.05); f.pose(Math.floor(u * 6) % 2 ? K.ease : K.ease2, 40); f.facing = Math.floor(u * 6) % 2 ? -D : D; f.pup.fx.spin = (f.pup.fx.spin || 0) + dt * 20;
          if (!d.go) { d.go = true; f.hitbox({ mood: EASE, ox: 0, oy: -62, hw: 66, hh: 66, life: 0.32, multi: 0.1, dmg: 9, kb: [30, -30], kbDir: D, stun: 0.42, element: 'stage', clash: false }); sweep(f, f.x + D * d.far * 0.5, f.y - 40, { R: d.far * 0.52, w: 30, a0: PI, a1: 0, flat: 0.26, life: 0.42, c: MOODS[3].c, dir: D, layer: 'back' }); Au().play('whoosh', 0.9); feel = EASE; }
          if (Math.random() < dt * 60) FX.add({ type: 'petal', x: f.x + U.rand(-24, 24), y: f.y - U.rand(10, 110), vx: -D * 60, vy: U.rand(-60, 60), drag: 1, life: 0.6, size: 6, rot: Math.random() * 6, vr: 7, color: MOODS[3].rgb, add: false }); return false;
        }
        if (!d.arr) { d.arr = true; f.passThrough = false; f.grav = 1; f.vx = D * 60; f.facing = -D; self(f).call({ x: f.x - D * 62, y: f.y, dir: -D, s: 0.98, pose: OP.waltz, mood: EASE, hold: 0.5, pk: 30, layer: 'back', from: f.x + D * 10 }); }
        f.pose(t < 0.62 ? K.ease : K.away, 18); if (f.at(0.47)) self(f).want = OP.hitB;
        if (f.at(0.5)) { strike(f, EASE, { ox: 92, oy: -68, hw: 92, hh: 70, life: 0.08, dmg: 26, kb: [380, -470], launch: true, heavy: true, spin: 9 }); sweep(f, f.x - D * 60, f.y - 74, { R: 112, w: 46, a0: 2.2, a1: -1.0, flat: 0.55, life: 0.3, c: MOODS[3].c, dir: -D }); m.cam.shake(6); Au().play('heavy', 0.7); }
        return t >= 0.74;
      },
      cancel(f) { f.d.off = true; f.grav = 1; f.passThrough = false; },
    }),
    {
      id: 'cue', name: 'Her Cue', cd: 16,
      desc: 'Her parasol goes up and the whole theatre stops for her. The ribs are her commands: pick a mood (its own key, or A / D and J) and SOLILOQUY plays the scene in full before anybody can move. P sits this one out and catches her breath.',
      icon: cueIcon, ai: { range: [0, 900], w: 0.5, setup: false, cond: (f, o) => o.hp > 0 && rested(f) },
      start(f) { f.face(); f.vx *= 0.2; setMood(f, 4); Au().play('tick', 1); if (!f.onGround) { f.grav = 0.2; f.vy = 0; } },
      update(f, t, dt, m) { return f.d.off ? true : cueUpdate(f, t, dt, m); },
      cancel(f) { f.d.off = true; f.grav = 1; f.pup.fx.face = undefined; f.passThrough = false; f.pup.alpha = 1; endCue(f, true); },
    },
  ];

  // ---------------- HER CUE ----------------
  /** the world goes again. dropped: something broke it off, so nothing that hadn't happened yet happens */
  function endCue(f, dropped) {
    const M = mq(f), m = f.m; if (M.cue && m && !m.cine && m.phase === 'fight') m.focus = null; M.cue = null; if (M.set) { for (const e of M.set) e.dead = true; M.set = null; }
    if (m && m.timeStop && m.timeStop.f === f && m.timeStop.cue) { if (dropped) { m.timeStop = null; m.gradeT.sat = 0; for (const o of m.fighters) if (o !== f) o.tsQ = []; } else { m.gradeT.sat = 0; m.endTimeStop(); } }
  }
  function cueUpdate(f, t, dt, m) {
    const d = f.d, M = mq(f), S = self(f), human = m.player === f, fx = f.pup.fx; f.vx = U.damp(f.vx, 0, 12, dt); f.inv = d.ph ? max(f.inv, 0.12) : f.inv;
    if (!d.ph) { // the wind-up: this is where to stop her
      f.pose(t < 0.14 ? K.snap0 : K.cue, 26); if (f.at(0.14)) Au().play('whoosh', 0.8); if (t < 0.27) return false;
      if (m.timeStop || m.phase !== 'fight') return true;
      d.ph = 'menu'; d.t0 = t; m.timeStop = { f, t: 0, dur: 99, cue: true }; m.gradeT.sat = 1; f.buf = null; f.vx = 0; f.vy = 0; Au().play('timestop', 0.6); Au().play('pop', 1); A.paper(f.x, f.y - 120, 20, 420, -1, 100); m.cam.shake(6);
      M.lastCue = m.t; M.cue = { ph: 'menu', t: 0, dur: human ? HUMAN_T : CPU_T, human, sel: startSel(f), pick: -1, foe: f.opp, mx: 0, f }; if (!human) M.cue.want = cpuPick(f);
    }
    const C = M.cue, u = t - d.t0; if (!C) return true; m.gradeT.sat = 1; f.grav = 0; f.vy = 0;
    if (d.ph === 'menu') {
      C.t += dt; f.pose(K.cue, 14); fx.face = 1.1; m.focus = { x: (f.x + C.foe.x) / 2, y: min(-160, C.foe.y - 110), z: 1.05, k: 8 }; const b = f.buf; f.buf = null; let go = -1;
      if (human) {
        const mx = f.in.mx; if (mx && mx !== C.mx && C.t > 0.1) { C.sel = (C.sel + (mx > 0 ? 1 : 3)) % 4; C.nudge = 0.12; Au().play('tick', 0.7); } C.mx = mx; if (!SL.Input.touchMode && SL.Input.mouse && SL.Input.mouse.clicked) f.def.screen.tap(f, SL.Input.mouse); if (C.tap !== undefined) { go = C.tap; C.tap = undefined; }
        if (C.t > 0.16 && b) { if (b.a === 'ab') go = b.i; else if (b.a === 'atk') go = C.sel; }
        if (go < 0 && C.t >= C.dur) go = C.sel;
      } else { if (C.t < C.dur * 0.55) { const q = Math.floor(C.t / 0.11) % 4; if (q !== C.sel) { C.sel = q; Au().play('tick', 0.3); } } else C.sel = C.want < 4 ? C.want : C.sel; if (C.t >= C.dur) go = C.want; }
      if (go < 0) return false; C.pick = go; C.ph = 'cut'; C.t = 0; d.ph = 'cut'; d.t0 = t; if (go < 4) { C.sel = go; setMood(f, go); Au().play('whoosh', 1); Au().play('gong', 0.8); } else Au().play('chime', 0.8); return false;
    }
    if (d.ph === 'cut') { C.t += dt; const L = C.pick < 4 ? (C.human ? 0.62 : 0.44) : 0.2; C.L = L; if (C.t < L) return false; C.ph = 'scene'; C.t = 0; d.ph = 'scene'; d.t0 = t; fx.face = undefined; d.sc = null; M.set = []; return false; }
    if (d.ph === 'scene') {
      if (C.pick >= 4) { f.pose(K.away, 10); if (!d.sc) { d.sc = true; const h = Math.round(f.maxHp * 0.07); f.hp = min(f.maxHp, f.hp + h); FX.text(f.x, f.y - 170, '+' + h, '#46a873', 34); FX.ring(f.x, f.y - 60, { r0: 80, r1: 10, life: 0.4, color: MOODS[3].rgb, w: 6, add: false }); f.cds[CUE] *= 0.75; setMood(f, EASE); } if (u < 0.34) return false; f.grav = 1; endCue(f, false); return true; }
      if (!d.sc) d.sc = { i: C.pick, d: {}, o: C.foe && C.foe.hp > 0 ? C.foe : f.opp }; const sc = d.sc, done = SCENES[sc.i](f, sc, u, dt, m, S); sc.pu = u; if (!done) return false;
      d.ph = 'turn'; d.t0 = t; f.pose(K.away, 12); return false;
    }
    // she turns her back on it, and the world goes again
    f.pose(K.away, 14); const o = d.sc.o; f.facing = -(U.sign(o.x - f.x) || f.facing); if (u < 0.2) return false;
    f.grav = 1; f.facing = U.sign(o.x - f.x) || f.facing; const i = d.sc.i, hits = o.tsQ.length; feel = i; M.over = i; for (const q of m.fighters) if (q !== f && q.tsQ.length) A.paper(q.x, q.y - 60, 26, 560, i, 180); endCue(f, false); M.over = -1; if (hits) { m.cam.shake(16); m.cam.zoomPunch(0.05); m.hitstop = max(m.hitstop, 0.08); } return true;
  }
  /** marks a blow on everybody near a point while they can't do anything about it */
  function mark(f, m, x, y, dmg, r, i) { feel = i; m.addHitbox({ owner: f, x, y: y - 60, hw: r, hh: r, life: 0.03, dmg, kb: [300, -300], element: 'stage', clash: false, mood: i }); }
  const near = (sc, u, x) => (sc.pu === undefined ? -1 : sc.pu) < x && u >= x;
  /** a thing hung in the air until the world goes again */
  class Hung extends Ent { constructor(f, draw, layer) { super(f, layer); this.fn = draw; mq(f).set.push(this); } update(dt, m) { this.t += dt; if (!m.timeStop) this.dead = true; } draw(ctx, m) { this.fn(ctx, this, m); } }

  const SCENES = [
    // RAGE: it doesn't stop at three
    (f, sc, u, dt, m, S) => {
      const o = sc.o, D = sc.d.D || (sc.d.D = U.sign(o.x - f.x) || f.facing), n = 8, L = 0.105; f.pose(Math.floor(u * 12) % 2 ? K.rage : K.rage2, 26); f.facing = D; m.focus = { x: o.x - D * 40, y: min(-150, o.y - 110), z: 1.05, k: 9 };
      S.call({ x: o.x - D * 128, y: o.y + 4, dir: D, s: 1.55, mood: RAGE, hold: 0.4, pk: 44, xk: 20, layer: 'front', from: f.x });
      for (let i = 0; i < n; i++) if (near(sc, u, 0.16 + i * L)) { S.want = i % 2 ? OP.hitB : OP.hitF; mark(f, m, o.x, o.y, 12, 105, RAGE); sweep(f, o.x - D * 56 + U.rand(-14, 14), o.y - U.rand(70, 130), { R: U.rand(96, 130), w: 50, a0: i % 2 ? 1.6 : -1.7, a1: i % 2 ? -0.9 : 0.9, c: MOODS[0].c, dir: D, rot: U.rand(-0.3, 0.3) }); Au().play('punch', 1.1); m.cam.shake(5); }
      const T = 0.16 + n * L; if (near(sc, u, T)) { S.want = OP.over; S.pk = 24; } if (near(sc, u, T + 0.14)) { S.want = OP.slam; S.pk = 50; } if (near(sc, u, T + 0.18)) { mark(f, m, o.x, o.y, 34, 130, RAGE); sweep(f, o.x - D * 70, o.y - 140, { R: 190, w: 90, a0: -2.2, a1: 1.1, life: 0.34, c: MOODS[0].c, dir: D }); FX.decal(o.x, o.y, 90, 'crack', 6); FX.dust(o.x, o.y, 14); m.cam.shake(18); Au().play('heavy', 1.2); }
      return u > T + 0.36;
    },
    // JOY: every streamer in the building, and they all wait for the same second
    (f, sc, u, dt, m, S) => {
      const o = sc.o, d = sc.d, N = 16, c = { x: o.x, y: o.y - 60 }; f.pose(K.joy, 16); f.pup.fx.spin = (f.pup.fx.spin || 0) + dt * 22; m.focus = { x: o.x, y: min(-150, o.y - 100), z: 0.95, k: 9 };
      S.call({ x: o.x + (o.x > f.x ? 1 : -1) * 150, y: o.y - 60, dir: o.x > f.x ? -1 : 1, s: 1.3, pose: OP.show, mood: JOY, hold: 0.4, layer: 'back' });
      if (!d.L) { d.L = []; for (let i = 0; i < N; i++) { const a = -PI * 1.03 + (i / (N - 1)) * PI * 1.06, R = 190 + (i % 3) * 34; d.L.push({ a, R, at: 0.12 + i * 0.042, col: i % 4, k: 0 }); } d.e = m.addEnt(new Hung(f, (ctx) => { for (const s of d.L) { if (s.k <= 0) continue; const q = d.q || 0, r1 = U.lerp(s.R, 26, q), r0 = s.R + 150 * s.k * (1 - q * 0.6), pts = []; for (let j = 0; j <= 10; j++) { const v = j / 10, r = U.lerp(r0, r1, v), w = sin(v * 9 + s.a * 5) * 13 * (1 - v) * (1 - q); pts.push({ x: c.x + cos(s.a) * r - sin(s.a) * w, y: c.y + sin(s.a) * r + cos(s.a) * w }); } A.streamer(ctx, pts, 9, MOODS[s.col].c, MOODS[s.col].l); const e = pts[10]; ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(s.a + PI); ctx.fillStyle = MOODS[s.col].c; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-6, -11); ctx.lineTo(-6, 11); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } })); }
      for (const s of d.L) if (u > s.at) { if (!s.k) Au().play(s.col % 2 ? 'pop' : 'whoosh', 0.35); s.k = min(1, s.k + dt * 9); }
      const T = 0.12 + N * 0.042 + 0.22; if (u > T) d.q = U.ease.in(min(1, (u - T) / 0.12)); if (near(sc, u, T)) Au().play('whoosh', 1.2); if (near(sc, u, T + 0.11)) { for (let i = 0; i < 9; i++) mark(f, m, o.x + U.rand(-10, 10), o.y + U.rand(-26, 26), i ? 13 : 20, 80, JOY); A.paper(c.x, c.y, 30, 520, -1, 60); m.cam.shake(12); Au().play('pop', 1.2); Au().play('heavy', 0.6); }
      return u > T + 0.26;
    },
    // SORROW: the rain stops halfway down, and one drop doesn't
    (f, sc, u, dt, m, S) => {
      const o = sc.o, d = sc.d, M = MOODS[SORROW]; f.pose(K.sorrow, 14); f.pup.fx.face = 1.0; m.focus = { x: o.x, y: min(-170, o.y - 150), z: 0.92, k: 9 };
      S.call({ x: o.x, y: o.y - 272, dir: o.x > f.x ? -1 : 1, s: 0.92, pose: u < 0.3 ? OP.pray : OP.weep, mood: SORROW, hold: 0.4, layer: 'front', from: o.x });
      if (!d.R) { d.R = []; for (let i = 0; i < 90; i++) d.R.push({ x: o.x + U.rand(-520, 520), y: U.rand(-560, -20) + o.y, l: U.rand(16, 36), d: U.rand(0, 0.4) }); d.y = -258;
        m.addEnt(new Hung(f, (ctx) => { const w = 118; ctx.save(); ctx.fillStyle = 'rgba(' + M.rgb + ',0.3)'; ctx.beginPath(); ctx.moveTo(o.x - 26, o.y - 900); ctx.lineTo(o.x + 26, o.y - 900); ctx.lineTo(o.x + w, o.y); ctx.lineTo(o.x - w, o.y); ctx.closePath(); ctx.fill(); ctx.fillStyle = M.l; ctx.strokeStyle = M.d; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(o.x, o.y + 1, w, 13, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }, 'back'));
        m.addEnt(new Hung(f, (ctx, e) => { ctx.save(); ctx.lineCap = 'round'; for (const [c, l] of [[INK, 6], [M.c, 3.4]]) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); for (const r of d.R) { const k = U.clamp((e.t - r.d) / 0.16, 0, 1); if (k <= 0) continue; const y = r.y - (1 - k) * 420; ctx.moveTo(r.x, y - r.l); ctx.lineTo(r.x, y); } ctx.stroke(); } if (d.big > 0 && !d.fell) { const r = 46 * d.big, y = o.y + d.y; ctx.fillStyle = M.c; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(o.x, y - r * 1.9); ctx.bezierCurveTo(o.x + r * 0.4, y - r * 0.9, o.x + r, y - r * 0.4, o.x + r, y + r * 0.1); ctx.arc(o.x, y + r * 0.1, r, 0, PI); ctx.bezierCurveTo(o.x - r, y - r * 0.4, o.x - r * 0.4, y - r * 0.9, o.x, y - r * 1.9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(o.x - r * 0.42, y - r * 0.05, r * 0.14, r * 0.34, 0.3, 0, TAU); ctx.fill(); } ctx.restore(); }, 'front')); }
      if (near(sc, u, 0.08)) Au().play('splash', 0.6); for (let i = 0; i < 5; i++) if (near(sc, u, 0.22 + i * 0.09)) { mark(f, m, o.x, o.y, 10, 110, SORROW); Au().play('splash', 0.3); }
      if (u > 0.35) d.big = min(1, (d.big || 0) + dt * 3.2); if (u > 0.86 && !d.fell) { d.v = (d.v || 0) + 5200 * dt; d.y += d.v * dt; if (d.y > -80) { d.fell = u; mark(f, m, o.x, o.y, 82, 130, SORROW); for (let i = 0; i < 34; i++) { const a = U.rand(-PI, 0); FX.add({ type: 'streak', x: o.x, y: o.y - 70, vx: cos(a) * U.rand(200, 760), vy: sin(a) * U.rand(200, 760), ay: 1300, drag: 0.6, life: 0.6, size: 6, color: Math.random() < 0.3 ? '207,226,255' : M.rgb, add: false }); } FX.ring(o.x, o.y, { r0: 20, r1: 240, life: 0.36, color: M.rgb, w: 10, flat: 0.25, add: false }); m.cam.shake(16); Au().play('splash', 1.3); Au().play('heavy', 0.7); } }
      if (d.fell && u - d.fell > 0.26) { f.pup.fx.face = undefined; return true; } return false;
    },
    // EASE: she dances with somebody who isn't dancing
    (f, sc, u, dt, m, S) => {
      const o = sc.o, d = sc.d, N = 5, L = 0.17, W = m.arena.width; if (d.x0 === undefined) { d.x0 = f.x; d.y0 = f.y; d.s = U.sign(o.x - f.x) || f.facing; } m.focus = { x: o.x, y: min(-130, o.y - 80), z: 1.12, k: 9 };
      S.call({ x: o.x - d.s * 10, y: o.y - 24, dir: d.s, s: 1.35, pose: Math.floor(u / L) % 2 ? OP.waltz : OP.wings, mood: EASE, hold: 0.4, layer: 'back', from: o.x });
      const n = min(N, Math.floor(u / L)), k = (u - n * L) / L;
      if (n < N) { if (d.n !== n) { d.n = n; const sd = d.s * (n % 2 ? -1 : 1); d.a = n ? f.x : d.x0; d.b = U.clamp(o.x + sd * (n === N - 1 ? 120 : 96), 40, W - 40); f.facing = sd; Au().play('whoosh', 0.7); sweep(f, o.x, o.y - 56 - (n % 3) * 16, { R: 128, w: 44, a0: PI * 1.1, a1: -0.4, flat: 0.34 + (n % 2) * 0.2, rot: (n % 2 ? -1 : 1) * 0.35, life: 0.3, c: MOODS[3].c, dir: sd, layer: n % 2 ? 'back' : 'front' }); } f.x = U.lerp(d.a, d.b, U.ease.inOut(min(1, k * 1.2))); f.y = U.damp(f.y, o.onGround ? 0 : o.y, 14, dt); f.ghost(0.06); f.pose(n % 2 ? K.ease : K.ease2, 40); if (k > 0.45 && d.h !== n) { d.h = n; mark(f, m, o.x, o.y, 19, 95, EASE); Au().play('slice', 0.6); m.cam.shake(4); A.paper(o.x, o.y - 60, 8, 260, EASE); } f.pup.fx.spin = (f.pup.fx.spin || 0) + dt * 20; return false; }
      f.y = U.damp(f.y, 0, 20, dt); f.pose(K.bow, 16); S.want = OP.bow; f.facing = U.sign(o.x - f.x) || 1; if (near(sc, u, N * L + 0.16)) { mark(f, m, o.x, o.y, 26, 110, EASE); Au().play('click', 1); } return u > N * L + 0.34;
    },
  ];

  // ---------------- who the CPU thinks they are ----------------
  /** what's worth trying on them: what's known to work, then anything that isn't known not to */
  function pickMood(f, o, link) {
    const b = book(f, o), out = [], dist = abs(o.x - f.x); for (let i = 0; i < 4; i++) { if (link && !usable(f, i)) continue; if (link && f.cds[i] > 0) continue; if (link && ((i === RAGE && dist > 230) || (i === EASE && dist > 340))) continue; out.push([i, shy(f, b) ? 1 : b.tried[i] === 1 ? 0.25 : 1 + b.tried.reduce((s, q) => s + (q === 1 ? 1 : 0), 0)]); }
    if (!out.length) return -1; let r = Math.random() * out.reduce((s, q) => s + q[1], 0); for (const q of out) if ((r -= q[1]) <= 0) return q[0]; return out[0][0];
  }
  const startSel = (f) => { const b = book(f, f.opp); for (let i = 0; i < 4; i++) if (b.tried[i] !== 1) return i; return 0; };
  const cpuPick = (f) => (f.hp / f.maxHp < 0.3 && Math.random() < 0.25 ? 4 : pickMood(f, f.opp, false));

  // ---------------- ultimate: CLOSING NIGHT ----------------
  const FLAT = {}; for (const k in A.PAL) FLAT[k] = '#0b262c'; FLAT.clothL = '#123840'; FLAT.star = '#f2a93b';
  /** the house curtain, right across the screen, with a lamp behind it */
  class House extends Ent {
    constructor(f, o) { super(f, 'front'); this.o = o; this.k = 0; this.lamp = 0; this.act = -1; this.at = 0; this.pose = A.copyPose(OP.float); this.want = OP.float; this.title = 0; this.sx = 0; this.hx = 0; }
    update(dt) { this.t += dt; this.at += dt; A.mixTo(this.pose, this.want, 1 - Math.exp(-30 * dt)); this.hx = U.damp(this.hx, 0, 7, dt); }
    draw(ctx, m) {
      if (this.k <= 0.001) return; const t = this.t, C = this.f.def.mqPal || A.PAL, k = this.k, sg = this.o.x >= this.f.x ? 1 : -1; ctx.save(); m.cam.screen(ctx); ctx.lineJoin = 'round';
      if (k < 0.999) { ctx.fillStyle = 'rgba(7,20,24,' + 0.55 * k + ')'; ctx.fillRect(0, 0, 1280, 720); }
      const half = (d) => { const n = 9, W = 668; ctx.save(); if (d > 0) { ctx.translate(1280, 0); ctx.scale(-1, 1); } for (let i = 0; i < n; i++) { const a = (i / n) * W * k, b = ((i + 1) / n) * W * k, sw = (y) => sin(t * 1.7 + i * 0.6 + y * 0.004) * 7 * (y / 720) * (1.2 - k * 0.8); ctx.beginPath(); ctx.moveTo(a, -10); ctx.quadraticCurveTo(a + sw(360) * 2, 360, a + sw(720) * 2 - (1 - k) * 40, 730); ctx.lineTo(b + sw(720) * 2 - (1 - k) * 40 + 3, 730); ctx.quadraticCurveTo(b + sw(360) * 2 + 3, 360, b + 3, -10); ctx.closePath(); const g = i % 3; ctx.fillStyle = g === 0 ? C.cloth : g === 1 ? C.clothL : C.clothD; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); } const e = W * k, s = sin(t * 1.7 + 5.4) * 9 * (1.2 - k * 0.8); ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(e, -10); ctx.quadraticCurveTo(e + s, 360, e + s * 1.6 - (1 - k) * 40, 730); ctx.stroke(); ctx.strokeStyle = C.gold; ctx.lineWidth = 9; ctx.stroke(); ctx.restore(); }; half(-1); half(1);
      if (this.lamp > 0.01) { // what's going on behind it
        const M = MOODS[this.act], q = this.lamp, col = M ? M.l : '#ffe9bd'; ctx.save(); ctx.globalAlpha = q; ctx.fillStyle = M ? M.c : C.gold; ctx.beginPath(); ctx.ellipse(640, 372, 560 * q, 318 * q, 0, 0, TAU); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(640, 372, 520 * q, 290 * q, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(640, 372, 520 * q, 290 * q, 0, 0, TAU); ctx.clip();
        if (M) { ctx.save(); ctx.translate(640, 372); ctx.fillStyle = 'rgba(' + M.rgb + ',0.32)'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 700, a, a + TAU / 24); ctx.closePath(); ctx.fill(); } ctx.font = '900 360px ' + SL.UI.JP; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(' + M.rgb + ',0.55)'; const z = 1 + 0.5 * max(0, 1 - this.at / 0.14); ctx.scale(z, z); ctx.fillText(M.k, 0, 0); ctx.restore(); }
        ctx.fillStyle = '#0b262c'; ctx.fillRect(0, 604, 1280, 200);
        A.other(ctx, 640 - sg * (210 - this.sx), 610, { dir: sg, s: 1.75, mood: M ? this.act : undefined, t, pose: this.pose, pal: FLAT });
        const o = this.o, sc = 2.3 / (o.size || 1); ctx.translate(640 + sg * (170 + this.hx), 606); ctx.scale(sc, sc); ctx.translate(-o.x, -o.y); if (o.pup) o.pup.draw(ctx, { sil: '#0b262c' }); ctx.restore();
        ctx.save(); ctx.globalAlpha = 0.13 * q; ctx.fillStyle = '#06181c'; for (let i = 0; i < 18; i++) ctx.fillRect(i * 74, 60, 26, 660); ctx.restore();
      }
      // the pelmet, and the footlights
      const y = U.lerp(-150, 0, min(1, k * 1.4)); ctx.fillStyle = C.gold; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, y - 20); ctx.lineTo(1290, y - 20); ctx.lineTo(1290, y + 56); for (let i = 8; i > 0; i--) { const a = i * 162 - 8, b = a - 162; ctx.quadraticCurveTo((a + b) / 2, y + 132, b, y + 56); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.cloth; ctx.beginPath(); ctx.moveTo(-10, y - 20); ctx.lineTo(1290, y - 20); ctx.lineTo(1290, y + 34); for (let i = 8; i > 0; i--) { const a = i * 162 - 8, b = a - 162; ctx.quadraticCurveTo((a + b) / 2, y + 100, b, y + 34); } ctx.closePath(); ctx.fill(); ctx.stroke();
      if (this.title > 0) { const q = this.title; ctx.save(); ctx.translate(640, 372); ctx.rotate(-0.05); ctx.globalAlpha = min(1, q * 2) * U.clamp((this.tEnd || 9) - this.t, 0, 0.15) / 0.15; ctx.scale(U.lerp(1.5, 1, U.ease.out(q)), U.lerp(1.5, 1, U.ease.out(q))); SL.Art.text(ctx, '千秋楽', 0, -34, { size: 118, font: SL.UI.JP, weight: '900', color: C.gold, stroke: INK, sw: 14 }); SL.UI.title(ctx, 'CLOSING NIGHT', 0, 74, 92, { color: C.ivory, outer: false }); ctx.restore(); }
      ctx.restore();
    }
  }
  const ultimate = {
    name: 'Closing Night', kanji: '千秋楽',
    desc: 'The house curtain comes down on the pair of you. The audience only sees the shadows: all four of her moods, one act each. Then it goes up again on SOLILOQUY, four times the size, with somebody between its hands. Once per match, at 50% HP or lower.',
    icon: ultIcon,
    start(c, m) { const f = c.f, o = c.o, W = m.arena.width; endCue(f, true); setMood(f, 4); o.setState('ultVictim', true); o.vx = o.vy = 0; f.grav = 0; c.d = { D: U.sign(o.x - f.x) || f.facing, x: U.clamp(o.x, 300, W - 300), H: m.addEnt(new House(f, o)), S: self(f), n: 0 }; f.facing = c.d.D; Au().play('gong', 1); },
    update(c, dt, m) {
      const { f, o, d, t } = c, D = d.D, H = d.H, S = d.S, cross = (x) => (d.pt === undefined ? -1 : d.pt) < x && t >= x, end = (r) => { d.pt = t; return r; }, cam = (x, y, z, k) => { m.focus = { x, y, z, k: k || 5 }; };
      if (!d.fin) { o.x = U.damp(o.x, d.x, 7, dt); o.y = U.damp(o.y, 0, 12, dt); o.onGround = o.y > -4; o.facing = -D; f.y = U.damp(f.y, 0, 12, dt); f.onGround = true; f.x = U.damp(f.x, U.clamp(d.x - D * 190, 40, m.arena.width - 40), 5, dt); }
      const A0 = 1.35, L = 0.56, A1 = A0 + L * 4;
      if (t < 0.55) { f.pose(K.cue, 14); m.gradeT.dark = 0.6; o.pup.set(PO.look, 8); cam((f.x + o.x) / 2, -120, 1.05); if (cross(0.12)) Au().play('whoosh', 1); H.k = U.ease.inOut(U.clamp((t - 0.12) / 0.4, 0, 1)); return end(false); }
      if (t < A1 + 0.12) {
        H.k = 1; f.pose(K.away, 10); m.gradeT.dark = 0.3; cam(d.x, -130, 0.95); if (cross(0.55)) { Au().play('heavy', 0.8); Au().play('applause', 0.5); m.cam.shake(8); H.tEnd = H.t + 0.66; } H.title = t < A0 ? min(1, (t - 0.55) / 0.22) : 0; H.lamp = U.damp(H.lamp, t > A0 - 0.2 ? 1 : 0, 12, dt); if (cross(A0 - 0.2)) Au().play('click', 1);
        for (let i = 0; i < 4; i++) { const a = A0 + i * L; if (cross(a)) { H.act = i; H.at = 0; setMood(f, i); H.want = [OP.over, OP.show, OP.weep, OP.waltz][i]; H.sx = 0; Au().play('gong', 0.6); }
          for (const [q, p] of [[0.2, [OP.slam, OP.hitF, OP.over, OP.hitB][i]], [0.38, [OP.hitB, OP.hitB, OP.slam, OP.wings][i]]]) if (cross(a + q)) { H.want = p; H.sx = 76; H.hx = 46; m.ultHit(c, 9, { stop: 0.03, shake: 9, sfx: 'punch', power: 0.4 }); o.pup.snap(q > 0.3 ? PO.hurt2 : PO.hurt); }
          if (t > a && t < a + L) H.sx = U.damp(H.sx, 0, 6, dt); }
        o.pup.set(t < A0 ? PO.look : PO.hurt, 7); if (cross(A1)) { H.lamp = 0; H.act = -1; } if (t > A1) H.lamp = 0; return end(false);
      }
      const v = t - A1 - 0.12; H.k = 1 - U.ease.out(U.clamp(v / 0.34, 0, 1));
      S.call({ x: d.x + D * 6, y: 40, dir: -D, s: 2.7, pose: v < 0.62 ? OP.clapA : OP.clapB, mood: 1, hold: d.fin && v > 1.5 ? 0 : 0.4, pk: v < 0.62 ? 12 : 46, layer: 'back', from: d.x }); S.xk = 30;
      if (!d.fin) { if (cross(A1 + 0.14)) { Au().play('whoosh', 1.3); f.pup.snap(K.charge); o.pup.snap(PO.look); } m.gradeT.dark = 0.45; f.pose(v < 0.6 ? K.charge : K.bow, 20); o.pup.set(PO.look, 10); o.y = U.damp(o.y, -120, 6, dt); o.onGround = false; cam(d.x, -250, 0.78, 8); if (v < 0.68) return end(false);
        d.fin = t; m.gradeT.dark = 0; feel = -1; m.ultFinish(c, 84, D * 420, -980); m.impact(d.x, -190, 0.1); for (let i = 0; i < 4; i++) A.paper(d.x + U.rand(-60, 60), -190, 26, 900, i, 260); for (const M of MOODS) FX.ring(d.x, -190, { r0: 20, r1: U.rand(200, 360), life: U.rand(0.3, 0.5), color: M.rgb, w: 10, add: false }); m.cam.shake(26); Au().play('clack', 1.4); Au().play('heavy', 1.3); Au().play('applause', 1); }
      const w = t - d.fin; m.gradeT.dark = 0; f.pose(w < 0.25 ? K.charge : K.bow, 9); cam(U.lerp(d.x, f.x, 0.4), -170, 0.86, 4); if (Math.random() < 0.5) FX.add({ type: 'petal', x: d.x + U.rand(-420, 420), y: -520, vx: U.rand(-40, 40), vy: U.rand(80, 190), life: 2, size: U.rand(5, 8), rot: Math.random() * 6, vr: U.rand(-6, 6), color: U.pick(MOODS).rgb, add: false });
      if (w < 1.15) return end(false); H.dead = true; f.grav = 1; setMood(f, 4); return end(true);
    },
  };

  // ---------------- basic string ----------------
  const combo = [
    { dur: 0.25, cancel: 0.12, lunge: 170, trail: 'blade', trailT: [0.03, 0.1], keys: [[0, K.poke0], [0.05, K.poke1, U.ease.out], [0.15, K.poke1], [0.25, K.idle]], hits: [{ t: 0.05, life: 0.07, ox: 62, oy: -68, hw: 54, hh: 28, dmg: 17, kb: [130, -20], stun: 0.32 }] },
    { dur: 0.29, cancel: 0.14, lunge: 160, keys: [[0, K.twirl0], [0.05, K.twirl0], [0.1, K.twirl1, U.ease.out], [0.19, K.twirl1], [0.29, K.idle]], hits: [{ t: 0.07, life: 0.08, ox: 48, oy: -78, hw: 52, hh: 50, dmg: 18, kb: [110, -60], stun: 0.36 }], fx(f) { if (f.at(0.06)) { sweep(f, f.x + f.facing * 12, f.y - 70, { R: 78, w: 30, a0: 1.4, a1: -1.5, c: A.PAL.gold, life: 0.22 }); Au().play('whoosh', 0.5); } } },
    { dur: 0.38, cancel: 0.25, lunge: 260, open: 1, keys: [[0, K.drill0], [0.07, K.drill0], [0.11, K.drill1, U.ease.out], [0.28, K.drill1], [0.38, K.idle]], hits: [{ t: 0.1, life: 0.06, ox: 62, oy: -66, hw: 50, hh: 42, dmg: 12, kb: [40, -20], stun: 0.4 }, { t: 0.18, life: 0.07, ox: 66, oy: -66, hw: 54, hh: 44, dmg: 15, kb: [130, -60], stun: 0.46 }], fx(f, t, dt) { f.pup.fx.spin = (f.pup.fx.spin || 0) + dt * 34; f.pup.fx.face = 0.22; if (f.at(0.1)) { Au().play('whoosh', 0.7); A.paper(f.x + f.facing * 80, f.y - 66, 5, 220, -1, 40); } } },
    { dur: 0.52, cancel: 0.36, lunge: 120, keys: [[0, K.lift0], [0.13, K.lift0], [0.19, K.lift1, U.ease.out], [0.38, K.lift1], [0.52, K.idle]], hits: [{ t: 0.17, life: 0.1, ox: 74, oy: -96, hw: 66, hh: 86, dmg: 33, kb: [240, -600], launch: true, heavy: true, stun: 0.5 }], fx(f) { if (!f.m || !f.m.addEnt) return; if (f.at(0.03)) self(f).call({ x: f.x + f.facing * 44, y: f.y, dir: f.facing, s: 0.94, pose: OP.slam, mood: mq(f).mood, hold: 0.42, pk: 30, layer: 'front', from: f.x + f.facing * 10 }); if (f.at(0.14)) { self(f).want = OP.upper; Au().play('whoosh', 0.9); } if (f.at(0.17)) { sweep(f, f.x + f.facing * 58, f.y - 96, { R: 112, w: 48, a0: 1.6, a1: -1.6, c: (A.moodOf(mq(f).mood).c), life: 0.28 }); f.m.cam.shake(6); } } },
  ];
  const air = {
    dur: 0.4, cancel: 0.28, grav: 0.6, open: 1, keys: [[0, K.airA], [0.08, K.airA], [0.14, K.airB, U.ease.out], [0.4, PO.fall]], hits: [{ t: 0.1, life: 0.14, ox: 34, oy: -40, hw: 58, hh: 56, dmg: 26, kb: [240, -200], stun: 0.36 }],
    fx(f, t, dt) { f.pup.fx.spin = (f.pup.fx.spin || 0) + dt * 30; if (f.at(0.09)) { sweep(f, f.x + f.facing * 6, f.y - 56, { R: 86, w: 34, a0: -2.3, a1: 1.2, c: A.PAL.gold, life: 0.24 }); Au().play('whoosh', 0.7); } },
  };

  // ---------------- CPU game plan: find out what they can't take, then do it to them ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, b = book(f, o), known = b.tried.indexOf(2) < 0 && b.tried.filter((q) => q === 1).length === 3 ? b.weak : -1, guard = o.state === 'block' || o.state === 'blockstun';
    if (ai.ok(CUE) && rested(f) && dist > 170 && r < 0.3 && !c.threat) { ai.press('ab', CUE); return true; }
    if (known >= 0 && !shy(f, b) && ai.ok(known) && r < 0.6 && (known === RAGE ? dist < 200 : known === EASE ? dist < 330 : dist > 110)) { ai.press('ab', known); return true; }
    if (guard && dist < 200 && ai.ok(RAGE) && r < 0.5) { ai.press('ab', RAGE); return true; }
    if (c.threat && dist < 260 && ai.ok(EASE) && r < 0.4) { ai.press('ab', EASE); return true; }
    if (dist > 260 && ai.ok(SORROW) && r < 0.32) { ai.press('ab', SORROW); return true; }
    if (dist > 200 && dist < 720 && ai.ok(JOY) && r < 0.34) { ai.press('ab', JOY); return true; }
    return false;
  }

  const introKeys = [[0, K.bow], [0.7, K.bow], [1.05, K.cue], [1.4, K.idle]];
  const heldUp = (f) => { const d = SL.Input.down || {}; return f.m.player === f && !!(d.KeyW || d.ArrowUp || d.Space || (SL.Touch && SL.Touch.on() && SL.Touch.up)); };

  const MASQUE = {
    id: 'masque', name: 'MASQUE', title: 'The One Behind the Curtain', kanji: '面', element: 'stage', elementRGB: GOLD_RGB, ghostColor: 'rgb(18,112,122)', trailRGB: GOLD_RGB,
    bio: 'She pulled the ropes in a theatre for eleven years and nobody ever let her out in front of the lights. The day JUKO stopped the world, one person in the crowd was still moving. She looked at the giant standing behind him. Then she looked behind herself. SOLILOQUY had been back there the whole time, holding up the curtain, with everything she had never said on its face.',
    unlock: {
      hint: 'Pledge to Juko before the bracket and watch him win it all, or win it as him. He stopped the whole world for a moment. One person in the crowd was still moving.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'juko' && ev.winner === 'juko',
    },
    style: { color: TEAL, colorBack: TEAL_B, glowRGB: GOLD_RGB, width: 5.4 }, colors: { main: '#12707a', light: '#ffe6b8', dark: '#0a3d45' },
    stats: { hp: 1030, speed: 530, jump: 1060 }, dash: { speed: 1420, dur: 0.18, cd: 0.45, air: 1 }, blade: { len: 50, ang: 1.4 }, bounce: 3,
    ai: { range: [70, 320], abilityRate: 1.1, retreat: 0.2, dashRate: 1.1, aa: 0, antiProj: EASE, counter: EASE, think },
    poses: { idle: K.idle, block: K.block, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory, runArms: [0.5, 1.8, -0.5, 0.9] },
    combo, air, abilities, ultimate, K, decor: { back, mid, hair, weapon, front },
    onDealHit(f, o, h, dmg, m) { const i = h.mood !== undefined ? h.mood : mq(f).over >= 0 && h.force ? mq(f).over : -1; if (f.state === 'ability' && !h.spot && (h.mood === undefined || h.mood === f.abI)) f.d.landed = true; if (i >= 0 && !h.spot) touch(f, o, i, m); },
    ambient(f, dt) {
      f.dmgMult = KIT; if (!f.m) return; const M = mq(f), fx = f.pup.fx, s = f.state, m = f.m; self(f);
      // something ended her cue without telling it (she turned into somebody else, say)
      if (M.cue && (s !== 'ability' || f.abI !== CUE)) endCue(f, true);
      if (M.pops.length && !m.timeStop) for (const q of M.pops.splice(0)) slip(f, q, m);
      if (s === 'ability') M.rest = 0; else if ((M.rest += dt) > 0.45) M.links = 0;
      // paper up or furled
      const glide = s === 'air' && f.vy > 210 && heldUp(f); if (glide) { f.vy = 210; f.pup.set(K.glide, 12); fx.face = 0.75; } else if (M.gl) fx.face = undefined; M.gl = glide;
      if (s !== 'attack' && s !== 'ability' && !glide) { if (M.atk) fx.face = undefined; M.atk = false; } else if (s === 'attack') { if (M.atkI !== f.atk) { fx.face = undefined; M.atkI = f.atk; } M.atk = true; }
      const open = s === 'idle' || s === 'intro' || s === 'victory' || s === 'block' || s === 'blockstun' || s === 'ult' || glide || (s === 'attack' && f.atk && f.atk.open) || (s === 'ability' && (f.abI !== RAGE)); if (s === 'block' || s === 'blockstun') { fx.face = 0.3; M.atk = true; M.atkI = null; }
      fx.open = U.damp(fx.open === undefined ? 1 : fx.open, open ? 1 : 0, 20, dt);
    },
    onHurt(f) { if (f.mq && f.mq.self && f.state === 'ability') f.mq.self.hold = 0; },
    dashFx(f) { A.paper(f.x, f.y - 40, 5, 160, mq(f).mood, 40); },
    jumpFx(f) { A.paper(f.x, f.y - 4, 4, 120, mq(f).mood, 40); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp); if (!f.m || !f.m.addEnt) return; f.pup.alpha = U.clamp((t - 0.35) / 0.12, 0, 1);
      if (t < 1.25) { const S = self(f).call({ x: f.x, y: f.y + 6, dir: f.facing, s: 1.05, pose: t < 0.4 ? OP.weep : OP.show, mood: 4, hold: 0.2, layer: t < 0.4 ? 'front' : 'back', from: f.x }); void S; }
      if (f.at(0.4)) { Au().play('pop', 0.9); A.paper(f.x, f.y - 80, 22, 380, -1); } if (f.at(1.2) && !quiet()) FX.text(f.x, f.y - 190, 'Places, everyone.', '#ffe6b8', 24);
    },
    victory(f, tmp, t) { SL.copyPose(tmp, t < 0.7 ? K.cue : t < 1.7 ? K.bow : K.victory); if (f.at(0.2)) { A.paper(f.x, f.y - 130, 26, 420, -1, 160); Au().play('pop', 0.8); } if (f.m && f.m.addEnt && t < 60) self(f).call({ x: f.x - f.facing * 56, y: f.y, dir: f.facing, s: 1.02, pose: t < 0.7 ? OP.show : t < 1.7 ? OP.bow : OP.float, mood: 1, hold: 0.3, pk: 9, layer: 'back' }); },
  };

  SL.Roster.push(MASQUE);
  SL.MasqueKit = { K, MPOSE, KIT, mq, self, book, shy, setMood, Self, Sweep, sweep, Ent, House, FLAT, CUE, LINKS, HUMAN_T, SPOT_GAP, endCue };
})();
