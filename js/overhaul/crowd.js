/* Stick Legends — OVERHAUL, part 4: fights against more than one foe at once.

   A Crowd is a Match with one player and any number of foes. Everything a fighter can do still works in it:
   m.opp() hands an ability whichever foe you're facing, and every blow you throw lands on everybody it touches.
   The ARCADE modes (modes.js) decide who turns up and when. */
(function () {
  'use strict';
  const SL = window.SL, OV = SL.OV;
  if (!OV) return;
  const U = SL.U, FX = SL.FX, UI = SL.UI, Art = SL.Art, INK = SL.INK, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const F = SL.Fighter.prototype, TAU = Math.PI * 2, SKH = SL.SK.head;

  // =====================================================================
  // the mob: nobodies with one trick each
  // =====================================================================
  SL.Elements.grit = {
    rgb: '120,114,104', card: 'ember', sfx: 'punch',
    hit(x, y, p) { FX.dust(x, y, Math.round(2 + 3 * p)); },
    jump(x, y) { FX.dust(x, y, 3); },
    mote(x, y, vx, vy) { FX.add({ type: 'dust', x, y, vx, vy, life: 0.4, size: 8, add: false }); },
  };
  const hit = (t, life, ox, oy, hw, hh, dmg, kb, more) => Object.assign({ t, life, ox, oy, hw, hh, dmg, kb, stun: 0.35, clash: false }, more);
  const ink = (ctx, w) => { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; };

  /** the moment before a blow: a red mark over the head and a ring closing on it. It lands when the ring does (parry it, dodge it) */
  class Warn {
    constructor(f, T, big) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.T = T; this.big = big; this.t = 0; this.dead = false; this.A = f.atk; }
    update(dt) { this.t += dt * OV.pace(this.f); if (this.t >= this.T || this.f.atk !== this.A || this.f.state !== 'attack') this.dead = true; }
    draw(ctx) {
      const f = this.f, k = this.t / this.T, s = f.size || 1, x = f.x, y = f.y - 150 * s, r = (this.big ? 21 : 15) * (this.t < 0.08 ? this.t / 0.08 : 1);
      ctx.save(); ctx.translate(x, y); ink(ctx, 3);
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.closePath();
      ctx.fillStyle = k > 0.72 ? '#fff' : '#d9362b'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = k > 0.72 ? '#d9362b' : '#fff'; ctx.fillRect(-2.2, -r * 0.55, 4.4, r * 0.62); ctx.fillRect(-2.2, r * 0.25, 4.4, 4.4);
      ctx.strokeStyle = '#d9362b'; ctx.lineWidth = 3.5; ctx.globalAlpha = 0.4 + 0.6 * k;
      ctx.beginPath(); ctx.arc(0, 0, r + 34 * (1 - k), 0, TAU); ctx.stroke();
      ctx.restore();
    }
  }
  const warn = (f, T, big) => { f.m.addEnt(new Warn(f, T, big)); Au().play('rim', big ? 0.7 : 0.4); };

  // ---- their poses ----
  const K = {
    idle: P(0.2, -0.1, 0.9, 1.7, 0.5, 1.8, 0.42, -0.6, -0.35, -0.35),
    swingA: P(-0.4, 0.15, -1.7, 1.3, 0.9, 1.3, 0.6, -0.8, -0.6, -0.3), swingB: P(0.6, -0.3, 1.55, 0.05, -1.1, 1.0, 1.0, -1.0, -0.9, -0.12),
    kneeA: P(0.7, -0.4, -1.2, 0.8, -1.5, 0.7, 1.35, -2.2, -0.35, -1.7), kneeB: P(-0.2, 0.1, -0.9, 0.9, 1.4, 1.4, 1.9, -2.3, -0.7, -0.5),
    throwA: P(-0.35, 0.1, 3.6, 0.5, 1.4, 0.3, 0.5, -0.7, -0.5, -0.35), throwB: P(0.55, -0.2, 1.2, 0.1, -0.9, 0.8, 0.9, -0.8, -0.8, -0.2),
    guard: P(0.12, 0.05, 1.35, 0.5, 0.7, 1.5, 0.6, -0.8, -0.5, -0.4), bashA: P(-0.25, 0.1, 0.6, 1.5, 0.3, 1.5, 0.7, -1.0, -0.6, -0.3), bashB: P(0.55, -0.35, 1.5, 0.1, 1.1, 0.7, 1.15, -1.1, -0.95, -0.12),
    slamA: P(-0.35, -0.25, 3.3, 0.2, 3.0, 0.3, 0.6, -0.8, -0.5, -0.4), slamB: P(1.15, 0.2, 0.55, 0.05, 0.4, 0.15, 1.35, -1.9, -0.5, -0.9),
    clapA: P(-0.2, 0.0, 1.9, -0.3, -1.7, 0.4, 0.6, -0.7, -0.6, -0.3), clapB: P(0.5, -0.3, 1.6, 0.35, 1.4, 0.4, 0.9, -0.9, -0.8, -0.2),
    fuse: P(0.25, 0.2, 2.6, 1.6, 2.4, 1.7, 0.7, -1.2, -0.4, -1.0),
  };

  /** a rock (or whatever) through the air: it can be parried straight back */
  function lob(f, o) {
    const q = f.m.player, x = f.x + f.facing * 26, y = f.y - 96 * (f.size || 1), T = U.clamp(Math.abs(q.x - x) / 820, 0.35, 0.85), g = 900;
    f.proj(Object.assign({
      x, y, vx: (q.x + q.vx * 0.12 - x) / T, vy: ((q.y - 58) - y) / T - 0.5 * g * T, gravity: g, r: 13, life: 2.4, dmg: f.ovDmg(26), kb: [260, -160], stun: 0.35, clashable: false, spin: U.rand(-12, 12),
      onDie(p) { FX.debris(p.x, p.y, 6, '120,114,104'); FX.dust(p.x, p.y, 3); },
      render(ctx, p) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * p.spin); ink(ctx, 2.8);
        ctx.beginPath(); ctx.moveTo(-12, 2); ctx.lineTo(-6, -11); ctx.lineTo(6, -10); ctx.lineTo(13, 0); ctx.lineTo(6, 11); ctx.lineTo(-7, 10); ctx.closePath();
        ctx.fillStyle = '#b7afa2'; ctx.fill(); ctx.stroke(); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(1, 0); ctx.lineTo(-3, 7); ctx.stroke();
        ctx.restore();
      },
    }, o));
  }
  /** a wave running along the floor: jump it. o: anything to change about it (col: its colour) */
  function groundWave(f, dir, o) {
    const col = (o && o.col) || '#efeae2';
    f.proj(Object.assign({
      x: f.x + dir * 70, y: -18, vx: dir * 640, vy: 0, r: 20, life: 0.85, dmg: 16, kb: [160, -520], launch: true, stun: 0.4, clashable: false, groundDie: false, kbDir: dir,
      onUpdate(p) { if (Math.random() < 0.6) FX.rockBurst(p.x, -4, 2, 220, 0.8, 0); },
      render(ctx, p) {
        const k = Math.min(1, (p.life - p.t) * 5) * Math.min(1, p.t * 12);
        ctx.save(); ctx.translate(p.x, 0); ctx.scale(dir, k); ink(ctx, 3);
        ctx.beginPath(); ctx.moveTo(-46, 0); ctx.quadraticCurveTo(-10, -14, 6, -48); ctx.quadraticCurveTo(26, -34, 30, 0); ctx.closePath();
        ctx.fillStyle = col; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-14, -6); ctx.quadraticCurveTo(4, -14, 10, -30); ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      },
    }, o));
  }
  OV.groundWave = groundWave;
  /** an explosion: it hurts whoever is in it, whichever side they're on. passive: a card's doing, not a blow of yours */
  function boom(m, x, y, R, you, them, passive) {
    const q = m.player;
    FX.ring(x, y, { r0: 20, r1: R * 1.25, life: 0.35, color: '242,106,27', w: 14 }); FX.ring(x, y, { r0: 10, r1: R * 0.85, life: 0.25, color: '255,255,255', w: 9 });
    FX.fireBurst(x, y, 26, 560, 1.3); FX.debris(x, y, 12, '60,58,64'); FX.rockBurst(x, y, 10, 480, 1, 0);
    if (y > -80) FX.decal(x, 0, 90, 'crack', 5);
    m.cam.shake(14); m.hitstop = Math.max(m.hitstop, 0.05); Au().play('boom', 1);
    const near = (f) => Math.hypot(f.x - x, f.y - 56 * (f.size || 1) - y) < R + 16;
    if (you > 0 && near(q)) q.takeHit({ dmg: you, kb: [460, -460], launch: true, heavy: true, stun: 0.5, spin: 6, x, y, element: 'fire' }, m.nobody, q.x, q.y - 56);
    if (them > 0) for (const e of m.foes()) if (near(e)) e.takeHit({ dmg: them, kb: [560, -520], launch: true, heavy: true, stun: 0.5, spin: 8, x, y, element: 'fire', unblockable: true, blast: true, passive: !!passive }, q, e.x, e.y - 56);
  }
  OV.boom = boom;

  /** one swing: wind up (with the mark), then the blow */
  const swing = (o) => Object.assign({
    ov: 'grunt', cancel: 9, fric: 8,
    fx(f, t) {
      if (f.at(0.02)) warn(f, o.T - 0.02, o.big);
      if (f.at(o.T - 0.05)) { f.face(); if (o.step) f.vx = f.facing * o.step; Au().play('whoosh', 0.5); }
      if (o.then) o.then(f, t);
    },
  }, o);
  const keys = (A, B, T, D) => [[0, K.idle], [0.12, A, U.ease.out], [T - 0.05, A], [T + 0.03, B, U.ease.out], [T + 0.22, B], [D, K.idle]];

  /** a great iron glove on the end of an arm */
  function fist(ctx, J, h, e, col) {
    const s = J.s, a = Math.atan2(h.y - e.y, h.x - e.x);
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(a); if (J.facing < 0) ctx.scale(1, -1); ink(ctx, 2.6 * s);
    ctx.fillStyle = '#2f3138'; ctx.beginPath(); ctx.rect(-11 * s, -7 * s, 8 * s, 14 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-4 * s, -10 * s); ctx.lineTo(11 * s, -10 * s); ctx.quadraticCurveTo(17 * s, -9 * s, 17 * s, -2 * s); ctx.lineTo(17 * s, 5 * s); ctx.quadraticCurveTo(16 * s, 11 * s, 9 * s, 11 * s); ctx.lineTo(-4 * s, 10 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1.8 * s; for (const y of [-4, 1.5]) { ctx.beginPath(); ctx.moveTo(9 * s, y * s); ctx.lineTo(16 * s, y * s); ctx.stroke(); }
    ctx.restore();
  }

  /** hp, dmg: before the wave (or the floor) scales them. ring: how far off they hang about. rest: seconds between goes */
  const KINDS = {
    punk: {
      name: 'PUNK', hp: 70, speed: 400, ring: [120, 210], reach: 86, rest: [0.9, 2.1], col: ['#6f7682', '#565c66'],
      atk: () => (Math.random() < 0.7
        ? swing({ T: 0.44, dur: 0.86, step: 460, keys: keys(K.swingA, K.swingB, 0.44, 0.86), trail: 'handF', trailT: [0.38, 0.56], hits: [hit(0.44, 0.1, 50, -62, 42, 42, 34, [280, 0])] })
        : swing({ T: 0.5, dur: 0.98, step: 380, keys: keys(K.clapA, K.clapB, 0.5, 0.98), trail: 'hands', trailT: [0.44, 0.62], hits: [hit(0.5, 0.1, 46, -66, 46, 44, 46, [430, -320], { launch: true, heavy: true })] })),
      decor: {
        // a strip of cloth tied round the head
        hair(ctx, pup, J) {
          const s = J.s, h = J.head, r = SKH * s, a = Math.atan2(J.fw.y, J.fw.x);
          ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(a); if (J.facing < 0) ctx.scale(1, -1);
          ctx.fillStyle = '#d9362b'; ink(ctx, 1.8 * s);
          ctx.beginPath(); ctx.moveTo(-r * 0.2 - r * 0.8, -r * 0.55); ctx.lineTo(r * 0.92, -r * 0.45); ctx.lineTo(r * 0.98, -r * 0.05); ctx.lineTo(-r * 0.98, -r * 0.12); ctx.closePath(); ctx.fill(); ctx.stroke();
          const w = Math.sin(pup.t * 9) * 3 * s;
          ctx.beginPath(); ctx.moveTo(-r * 0.95, -r * 0.35); ctx.lineTo(-r * 1.9, -r * 0.7 + w); ctx.lineTo(-r * 1.7, -r * 0.1 + w); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        },
      },
    },
    dasher: {
      name: 'DASHER', hp: 52, speed: 620, ring: [210, 330], reach: 330, min: 130, rest: [1.2, 2.4], col: ['#8a6f9e', '#6b557c'], width: 5,
      atk: () => swing({
        T: 0.42, dur: 0.95, fric: 1.6, keys: [[0, K.idle], [0.1, K.kneeA], [0.37, K.kneeA], [0.44, K.kneeB, U.ease.out], [0.72, K.kneeB], [0.95, K.idle]], trail: 'footF', trailT: [0.4, 0.7],
        hits: [hit(0.42, 0.26, 26, -58, 34, 44, 40, [420, -340], { launch: true, heavy: true, once: true })],
        then(f) { if (f.at(0.37)) { f.y -= 2; f.onGround = false; f.vy = -330; f.vx = f.facing * 1080; f.grav = 0.55; f.ghost(0.3); } if (f.onGround && f.st > 0.5) f.vx *= 0.8; },
      }),
      decor: {
        // a long scarf, always streaming out behind
        back(ctx, pup, J) {
          const s = J.s, n = J.neck, f = J.facing, t = pup.t;
          ctx.fillStyle = '#e8b62f'; ink(ctx, 2 * s);
          ctx.beginPath(); ctx.moveTo(n.x, n.y - 3 * s);
          ctx.quadraticCurveTo(n.x - f * 22 * s, n.y - 12 * s + Math.sin(t * 11) * 6 * s, n.x - f * 46 * s, n.y - 2 * s + Math.sin(t * 11 - 1) * 9 * s);
          ctx.lineTo(n.x - f * 44 * s, n.y + 8 * s + Math.sin(t * 11 - 1) * 9 * s);
          ctx.quadraticCurveTo(n.x - f * 20 * s, n.y + 2 * s + Math.sin(t * 11) * 6 * s, n.x, n.y + 6 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        },
      },
    },
    slinger: {
      name: 'SLINGER', hp: 50, speed: 430, ring: [400, 520], reach: 700, min: 190, rest: [2.0, 3.4], col: ['#7f8a4f', '#626b3b'],
      atk: () => swing({ T: 0.55, dur: 1.0, keys: keys(K.throwA, K.throwB, 0.55, 1.0), hits: [], then(f) { if (f.at(0.55)) lob(f); } }),
      decor: {
        // a flat cap
        hair(ctx, pup, J) {
          const s = J.s, r = SKH * s;
          ctx.save(); ctx.translate(J.head.x, J.head.y); ctx.rotate(Math.atan2(J.fw.y, J.fw.x)); if (J.facing < 0) ctx.scale(1, -1);
          ctx.fillStyle = '#4a4f2f'; ink(ctx, 2 * s);
          ctx.beginPath(); ctx.arc(0, -r * 0.25, r * 1.04, Math.PI, 0); ctx.lineTo(r * 1.75, -r * 0.18); ctx.lineTo(r * 1.0, 0); ctx.lineTo(-r * 1.02, -r * 0.05); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        },
      },
    },
    guard: {
      name: 'GUARD', hp: 96, speed: 330, ring: [110, 180], reach: 120, rest: [1.2, 2.4], col: ['#5d7896', '#475d76'], shield: 4,
      atk: () => swing({ T: 0.5, dur: 1.02, step: 760, keys: keys(K.bashA, K.bashB, 0.5, 1.02), hits: [hit(0.5, 0.16, 44, -58, 40, 54, 44, [560, -320], { launch: true, heavy: true })] }),
      poses: { idle: K.guard, runArms: [1.35, 0.5, 0.7, 1.5] },
    },
    bomber: {
      name: 'BOMBER', hp: 44, speed: 560, ring: [150, 260], reach: 150, rest: [0.5, 1.4], col: ['#45434a', '#2f2d33'], fuse: true,
      atk: () => ({
        ov: 'grunt', dur: 1.15, cancel: 9, fric: 3, hits: [], keys: [[0, K.idle], [0.15, K.fuse], [1.15, K.fuse]],
        fx(f, t) {
          if (f.at(0.02)) { warn(f, 1.05, true); Au().play('charge', 0.5); }
          const q = f.m.player; if (t < 0.7) f.vx = U.sign(q.x - f.x) * 260 * (1 - t);
          if (Math.floor(t * (6 + t * 16)) !== Math.floor((t - 0.017) * (6 + t * 16))) { f.pup.flash = 0.05; Au().play('click', 0.4); }
          if (f.at(1.08)) blow(f);
        },
      }),
      decor: {
        // a bomb strapped on its back, the fuse spitting
        back(ctx, pup, J) {
          const s = J.s, f = J.facing, x = (J.neck.x + J.hip.x) / 2 - f * 15 * s, y = (J.neck.y + J.hip.y) / 2 - 4 * s, r = 15 * s;
          ctx.fillStyle = '#d9362b'; ink(ctx, 2.6 * s); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - f * 5 * s, y - 5 * s, 3.4 * s, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x - f * 4 * s, y - r - 9 * s, x - f * 11 * s, y - r - 8 * s); ctx.stroke();
          if (Math.random() < 0.25) FX.add({ type: 'ember', x: x - f * 11 * s, y: y - r - 8 * s, vx: U.rand(-60, 60), vy: U.rand(-90, 10), ay: 500, life: 0.25, size: 3, color: '255,190,70' });
        },
      },
    },
    brute: {
      name: 'BRUTE', hp: 300, speed: 270, ring: [130, 200], reach: 150, rest: [1.0, 2.0], col: ['#9c5a4a', '#7a4437'], width: 8, size: 1.42, heavy: true,
      atk: () => (Math.random() < 0.55
        ? swing({
          big: true, T: 0.78, dur: 1.5, armor: true, keys: keys(K.slamA, K.slamB, 0.78, 1.5), trail: 'hands', trailT: [0.7, 0.9],
          hits: [hit(0.78, 0.1, 58, -30, 62, 56, 78, [420, -620], { launch: true, heavy: true, guardBreak: true })],
          then(f) { if (f.at(0.79)) { for (const d of [-1, 1]) groundWave(f, d, { dmg: f.ovDmg(30) }); FX.rockBurst(f.x + f.facing * 80, -4, 18, 560, 1.2, 0); FX.decal(f.x + f.facing * 80, 0, 130, 'crack', 5); f.m.cam.shake(14); Au().play('quake', 0.9); } },
        })
        : swing({ T: 0.58, dur: 1.15, armor: true, step: 620, keys: keys(K.swingA, K.swingB, 0.58, 1.15), trail: 'handF', trailT: [0.5, 0.72], hits: [hit(0.58, 0.12, 54, -58, 50, 50, 58, [640, -380], { launch: true, heavy: true })] })),
      decor: {
        // iron fists, as big as its head
        back(ctx, pup, J) { fist(ctx, J, J.hB, J.eB, '#4a4d55'); },
        front(ctx, pup, J) { fist(ctx, J, J.hF, J.eF, '#6a6e78'); },
      },
    },
  };
  function blow(f, sent) { if (f.blown) return; f.blown = true; const m = f.m, x = f.x, y = f.y - 50; f.kv = { hide: true }; f.hp = 0; f.setState('ko', true); f.koGround = true; boom(m, x, y, 150, sent ? 0 : f.ovDmg(72), 90); }

  /** the guard's shield: takes blows from in front until it's had enough. A smash, a dive or a parry goes straight through it */
  function shieldParry(f, h, src, m, px, py) {
    if (!(f.shield > 0) || h.blast || h.chip || f.isHit() || f.state === 'attack' && f.st > 0.45) return undefined;
    const side = U.sign((src.x || 0) - f.x) || 1;
    if (side !== f.facing) return undefined;
    const crush = h.guardBreak || h.ov === 'smash' || h.ov === 'fall' || h.ov === 'crater' || h.ov === 'spike' || h.ov === 'launcher' || h.kind === 'blast';
    f.shield -= crush ? 9 : 1;
    if (f.shield > 0) {
      f.vx = -side * 220; f.shieldT = 0.15;
      FX.sparks(px, py, 10, '255,236,170', side > 0 ? 0 : Math.PI, 1.4, 600); Au().play('clang', 0.6);
      m.hitstop = Math.max(m.hitstop, 0.03);
      return 'block';
    }
    // gone: they're wide open behind it
    f.shield = 0; FX.debris(f.x + f.facing * 26, f.y - 58, 14, '93,120,150'); FX.ring(f.x + f.facing * 26, f.y - 58, { r0: 10, r1: 90, life: 0.25, color: '255,255,255', w: 6 });
    Au().play('shatter', 0.8);
    return undefined;
  }
  function shieldDraw(ctx, f) {
    if (!(f.shield > 0) || f.hp <= 0) return;
    const J = f.pup.J, s = J.s, d = J.facing, up = f.isHit() ? 0.6 : 0, x = J.hF.x + d * 8 * s, y = f.y - (54 - 20 * up) * s;
    ctx.save(); ctx.translate(x + (f.shieldT > 0 ? U.rand(-3, 3) : 0), y); ctx.rotate(d * 0.06); ink(ctx, 3 * s);
    ctx.beginPath(); ctx.moveTo(-7 * s, -40 * s); ctx.lineTo(7 * s, -40 * s); ctx.quadraticCurveTo(12 * s, 0, 7 * s, 40 * s); ctx.lineTo(-7 * s, 40 * s); ctx.quadraticCurveTo(-1 * s, 0, -7 * s, -40 * s); ctx.closePath();
    ctx.fillStyle = f.shieldT > 0 ? '#fff' : '#9fb6cf'; ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2 * s; const n = 4 - f.shield; // the cracks say how much of it is left
    if (n > 0) { ctx.beginPath(); ctx.moveTo(-3 * s, -26 * s); ctx.lineTo(4 * s, -16 * s); ctx.lineTo(-1 * s, -6 * s); ctx.stroke(); }
    if (n > 1) { ctx.beginPath(); ctx.moveTo(8 * s, 4 * s); ctx.lineTo(0, 12 * s); ctx.lineTo(6 * s, 24 * s); ctx.stroke(); }
    ctx.restore();
  }

  const stub = (i) => ({ id: 'none' + i, name: '—', cd: 99, icon() {}, desc: '', ai: { range: [0, 0], w: 0 }, update() { return true; } });
  /** a nobody's definition, the same shape as a real fighter's */
  function gruntDef(id, k) {
    const st = swing({ T: 0.4, dur: 0.8, keys: keys(K.swingA, K.swingB, 0.4, 0.8), hits: [hit(0.4, 0.1, 50, -62, 40, 40, 14, [240, 0])] });
    return {
      id: 'mob_' + id, name: k.name, title: '', kanji: '', element: 'grit', elementRGB: '120,114,104', ghostColor: k.col[0], trailRGB: '120,114,104', grunt: id,
      style: { color: k.col[0], colorBack: k.col[1], glowRGB: '160,154,144', width: k.width || 6 }, colors: { main: k.col[0], light: '#eee8dc', dark: k.col[1] },
      stats: { hp: k.hp, speed: k.speed, jump: 1050, toughness: 1 }, dash: { speed: 1100, dur: 0.18, cd: 0.8, air: 1 }, poses: Object.assign({ idle: K.idle }, k.poses),
      ai: { range: [40, 90], abilityRate: 0 }, combo: [st, st, st], air: { dur: 0.4, cancel: 0.3, keys: [[0, PO.jump], [0.4, PO.fall]], hits: [hit(0.1, 0.1, 40, -50, 40, 44, 12, [220, 160])] },
      abilities: [0, 1, 2, 3, 4].map(stub), ultimate: Object.assign(stub(9), { start() {}, update() { return true; } }),
      decor: k.decor || {}, parry: k.shield ? shieldParry : null, overlay: k.shield ? shieldDraw : null,
    };
  }
  const DEFS = {};
  for (const id in KINDS) DEFS[id] = gruntDef(id, KINDS[id]);
  OV.KINDS = KINDS;
  OV.gruntDef = (id) => DEFS[id];

  // ---------------- how a nobody thinks: hang about, wait for a turn, run in and swing ----------------
  class GruntAI {
    constructor(f, k) { this.f = f; this.k = k; this.wait = U.rand(0.6, 1.8); this.off = U.rand(k.ring[0], k.ring[1] + 13 * f.m.foes().length); this.t = Math.random() * 9; this.goT = 0; }
    update(dt) {
      const f = this.f, I = f.in, m = f.m, q = m.player, k = this.k, dx = q.x - f.x, d = Math.abs(dx), dir = U.sign(dx) || 1;
      this.t += dt; this.wait -= dt; if (f.shieldT > 0) f.shieldT -= dt;
      I.mx = 0; I.down = false;
      if (!f.isFree()) { if (f.isHit()) { m.drop(f); this.goT = 0; this.wait = Math.max(this.wait, 0.35); } return; }
      if (q.hp <= 0) return;
      const calm = !q.isHit() && q.state !== 'ult' && !(q.inv > 0.3);
      if (this.goT > 0) {
        // their turn
        this.goT -= dt;
        if (this.goT <= 0 || !calm) { m.drop(f); this.goT = 0; this.wait = U.rand(0.3, 0.8); return; }
        if (d <= k.reach && d >= (k.min || 0) && q.y > -190 && f.onGround) { this.goT = 0; this.wait = U.rand(k.rest[0], k.rest[1]) / m.pace; act(f, k.atk()); return; }
        I.mx = d < (k.min || 0) ? -dir : dir;
        return;
      }
      if (this.wait <= 0 && calm && m.take(f)) { this.goT = 2.6; return; }
      // otherwise: keep a loose ring round you, shuffling about, never all on one spot
      const want = q.x - dir * (this.off + Math.sin(this.t * 1.3) * 34), gap = want - f.x;
      if (d < 74 && k.ring[0] > 100) I.mx = -dir * 0.8;
      else if (Math.abs(gap) > 36) I.mx = U.sign(gap) * (Math.abs(gap) > 260 ? 1 : 0.55);
    }
  }
  function act(f, A) {
    f.buf = null; f.atk = A; f.atkI = 0; f.atkAir = false; f.d = {};
    f.face(); f.grav = 1; f.pup.trailOn = null;
    f.setState('attack', true);
    f.armor = A.armor ? 1 : 0;
  }

  // =====================================================================
  // orbs: what's left behind by whoever you knock out
  // =====================================================================
  class Orb {
    constructor(x, y, type, n) { this.kind = 'orb'; this.layer = 'front'; this.x = x; this.y = Math.min(y, -12); this.vx = U.rand(-240, 240); this.vy = -U.rand(300, 640); this.type = type; this.n = n; this.t = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt;
      const q = m.player, c = q.center(), dx = c.x - this.x, dy = c.y - this.y, d = Math.hypot(dx, dy) || 1;
      if (this.t > 0.4 && (d < 250 || m.calm > 0.3) && q.hp > 0) { const v = Math.min(1500, 420 + this.t * 700); this.vx = U.damp(this.vx, (dx / d) * v, 9, dt); this.vy = U.damp(this.vy, (dy / d) * v, 9, dt); } else {
        this.vy += 1500 * dt; if (this.y > -10 && this.vy > 0) { this.y = -10; this.vy *= -0.5; this.vx *= 0.7; }
      }
      this.x = U.clamp(this.x + this.vx * dt, 16, m.arena.width - 16); this.y += this.vy * dt;
      if (this.t > 0.3 && d < 40 && q.hp > 0) {
        this.dead = true;
        if (this.type === 'hp') { const h = Math.min(q.maxHp - q.hp, Math.round(this.n)); q.hp += h; if (h > 0) FX.text(q.x, q.y - 140, '+' + h, '#2c9b52', 22); } else OV.gain(q, this.n);
        FX.ring(c.x, c.y, { r0: 6, r1: 46, life: 0.2, color: this.type === 'hp' ? '44,155,82' : OV.rgb(q), w: 4 }); Au().play('coin', 0.35);
      } else if (this.t > 14) this.dead = true;
    }
    draw(ctx, m) {
      const hp = this.type === 'hp', b = 1 + 0.12 * Math.sin(this.t * 9);
      if (this.t > 11 && Math.sin(this.t * 24) > 0) return;
      ctx.save(); ctx.translate(this.x, this.y); ctx.scale(b, b); ink(ctx, 2.6);
      ctx.fillStyle = hp ? '#36b160' : m.player.def.colors.main; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      if (hp) { ctx.fillRect(-5.5, -1.7, 11, 3.4); ctx.fillRect(-1.7, -5.5, 3.4, 11); } else { ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(-4.5, 1); ctx.lineTo(-0.5, 1); ctx.lineTo(-2, 6); ctx.lineTo(4.5, -1); ctx.lineTo(0.5, -1); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
  }

  // =====================================================================
  // the match
  // =====================================================================
  class Crowd extends SL.Match {
    /** o: { a: your def, level: 'easy'|'normal'|'hard', life: health as a multiple of their usual, director: (m) => what runs the show { begin(), update(dt), fell(e), hud(ctx), over() }, onEnd } */
    constructor(o) {
      super(Object.assign({ b: DEFS.punk, arena: 'plane', mode: 'crowd', flat: true, player: 0, levels: [o.level, o.level] }, o));
      this.crowd = true;
      this.talk.on = false; this.talkT = 0; this.timerRate = 0; this.timer = 99;
      const q = this.player;
      q.maxHp = q.hp = q.hpGhost = Math.round(q.def.stats.hp * (o.life || 1.2));
      q.x = this.arena.width / 2; q.facing = 1; this.cam.x = q.x;
      // somebody for m.opp() to hand out when there's nobody left: never seen, never hit
      this.nobody = this.fighters[1]; this.nobody.ctrl = null; this.nobody.inv = 1e9;
      this.fighters = [q];
      this.target = null; this.ctxT = null; this.inBox = false; this.splash = false; this.aiming = false;
      /** foes swinging at once, how eager they are, and what the wave does to their health and their blows */
      this.max = 2; this.pace = 1; this.hpMul = 1; this.dmgMul = { easy: 0.65, normal: 1, hard: 1.35 }[o.level] || 1;
      /** the level again, as one step down or up */
      this.lv = { easy: -1, normal: 0, hard: 1 }[o.level] || 0;
      this.turn = new Set(); this.turnT = 0;
      this.kos = 0; this.ultK = 0; this.ultEvery = 20; this.chain = 0; this.calm = 0; this.runT = 0;
      this.D = o.director(this);
    }
    foes() { return this.fighters.filter((f) => f !== this.player && f.hp > 0 && f.state !== 'ko'); }
    opp(f) {
      if (!this.crowd) return super.opp(f);
      if (f !== this.player) return this.player;
      return this.ctxT || this.target || this.nobody;
    }

    // ---------------- who turns up ----------------
    /** one of the mob. o: { x, elite } */
    mob(kind, o) {
      o = o || {};
      const k = KINDS[kind], f = new SL.Fighter(DEFS[kind], 1, this), big = (k.size || 1) * (o.elite ? 1.22 : 1) * (o.small || 1);
      f.grunt = kind; f.elite = !!o.elite; f.kindOf = k; f.noBreak = true;
      f.maxHp = f.hp = f.hpGhost = Math.round(k.hp * this.hpMul * (o.elite ? 2.4 : 1) * (o.hp || 1));
      f.ovDmg = (n) => Math.max(1, Math.round(n * this.dmgMul * (f.elite ? 1.25 : 1)));
      f.dmgMult = 1;
      if (big !== 1) { f.size = big; f.pup.scale = big; }
      if (k.shield) f.shield = k.shield + (o.elite ? 3 : 0);
      f.ctrl = new GruntAI(f, k);
      return this.enter(f, o.x);
    }
    /** somebody from the roster. o: { level, hp (a share of their usual health), size, name } */
    rival(def, o) {
      o = o || {};
      const f = new SL.Fighter(def, 1, this);
      f.rival = true; f.ovDmg = (n) => n;
      f.maxHp = f.hp = f.hpGhost = Math.round(def.stats.hp * (o.hp || 1));
      f.dmgMult = 1; f.rivalK = o.dmg || 1;
      if (o.size) { f.size = o.size; f.pup.scale = o.size; f.giant = true; }
      if (o.name) f.hudName = o.name;
      f.ctrl = this.brain(f, o.level || this.o.level || 'normal');
      if (def.workshop && def.workshop.instant) def.workshop.instant(f, this);
      return this.enter(f, o.x, true);
    }
    /** the usual brain, except that with company around it waits its turn: one of them at a time comes at you in earnest */
    brain(f, level) {
      const m = this, ai = new SL.AIController(f, level), up = ai.update;
      ai.update = function (dt) {
        up.call(this, dt);
        const q = m.player, I = f.in, R = m.fighters.filter((e) => e.rival && e.hp > 0);
        const busy = q.isHit() && m.hitter && m.hitter !== f && m.hitter.hp > 0;
        if (!busy && (R.length < 2 || m.hot === f)) return;
        if (busy || Math.random() < 0.8) { I.attack = I.ult = false; I.ab = -1; }
        if (busy) { I.dash = false; I.mx = Math.abs(q.x - f.x) < 260 ? (q.x > f.x ? -0.7 : 0.7) : 0; }
      };
      return ai;
    }
    enter(f, x, soft) {
      const q = this.player, W = this.arena.width;
      if (x === undefined) { const s = Math.random() < 0.5 ? -1 : 1; x = q.x + s * U.rand(330, 620); if (x < 60 || x > W - 60) x = q.x - s * U.rand(330, 620); }
      f.x = U.clamp(x, 50, W - 50); f.y = -U.rand(760, 1000); f.vy = soft ? 300 : 700; f.onGround = false; f.facing = U.sign(q.x - f.x) || -1;
      f.setState('air', true); f.inv = 0.5; f.cc = 0;
      f.pup.place(f.x, f.y, f.facing, false); f.pup.resetRoot = true; f.pup.update(1 / 60);
      this.fighters.push(f);
      return f;
    }

    // ---------------- taking turns ----------------
    take(f) {
      if (this.turn.has(f)) return true;
      if (this.turnT > 0 || this.turn.size >= this.max) return false;
      // one rock in the air at a time
      if (f.grunt === 'slinger') for (const e of this.turn) if (e.grunt === 'slinger') return false;
      this.turn.add(f); this.turnT = 0.35 / this.pace;
      return true;
    }
    drop(f) { this.turn.delete(f); }

    // ---------------- who you're fighting ----------------
    /** the foe an attack goes for: whoever is nearest the way you're pressing (or facing) */
    aim() {
      const q = this.player, mx = q.in.mx, w = mx ? U.sign(mx) : q.facing;
      let best = null, bs = 1e9;
      for (const e of this.foes()) {
        const dx = e.x - q.x, d = Math.abs(dx);
        let s = d + Math.abs(e.y - q.y) * 0.5;
        if (d > 40 && U.sign(dx) !== w) s += mx ? 420 : 130;
        if (e.state === 'down' || e.state === 'getup' || e.inv > 0.15) s += 170;
        if (!q.onGround && !e.onGround) s -= 90;
        if (e === this.target) s -= 26;
        if (s < bs) { bs = s; best = e; }
      }
      if (best) this.target = best;
      return best;
    }
    pick() {
      const q = this.player, T = this.target, gone = !T || T.hp <= 0 || T.state === 'ko' || this.fighters.indexOf(T) < 0;
      if (gone ? q.state !== 'ability' && q.state !== 'ult' : q.isFree()) { if (!this.aim() && gone) this.target = null; }
      // with two or three of the roster in, the lead changes hands every few seconds
      if (!this.hot || this.hot.hp <= 0 || this.fightT > this.hotT) { const R = this.fighters.filter((e) => e.rival && e.hp > 0); this.hot = R.length ? R[(R.indexOf(this.hot) + 1) % R.length] : null; this.hotT = this.fightT + U.rand(2.4, 4.2); }
      const n = this.nobody;
      n.x = q.x + q.facing * 520; n.y = 0; n.vx = n.vy = 0; n.hp = n.maxHp; n.inv = 1e9; n.state = 'idle'; n.facing = -q.facing; n.buf = null;
    }
    nearest(x, y, not) {
      let b = null, bs = 1e9;
      for (const e of this.foes()) { if (not && not.has(e)) continue; const c = e.center(), s = Math.hypot(c.x - x, (c.y - y) * 0.8); if (s < bs) { bs = s; b = e; } }
      return b;
    }

    // ---------------- things in the air: each keeps to the foe it was meant for, and shots hit whoever they meet ----------------
    addEnt(e) { if (this.crowd && (e.owner || e.f) === this.player) e.ovT = this.ctxT || this.target; return super.addEnt(e); }
    foeFor(e, dt) {
      if ((e.kind === 'proj' || e.kind === 'hazard') && typeof e.x === 'number') {
        const n = this.nearest(e.x + (e.vx || 0) * (dt || 0), (e.y || 0) + (e.vy || 0) * (dt || 0), e.kind === 'proj' ? e.hit : null);
        if (e.target && e.target.hp <= 0 && n) e.target = n;
        return n;
      }
      const T = e.ovT;
      if (T && T.hp > 0 && this.fighters.indexOf(T) >= 0) return T;
      return (e.ovT = typeof e.x === 'number' ? this.nearest(e.x, e.y || 0) : this.target);
    }
    updateEnts(dt) {
      const q = this.player;
      for (let i = this.ents.length - 1; i >= 0; i--) {
        const e = this.ents[i], own = e.owner || e.f;
        if (this.timeStop && !e.dead && own && own !== this.timeStop.f) continue;
        if (!e.dead) {
          const mine = own === q;
          this.ctxT = mine ? this.foeFor(e, dt) : null;
          this.inBox = mine && e.kind === 'proj';
          const skin = SL.Skins.fxOn(own);
          try { e.update(dt, this); } finally { SL.Skins.fxOff(skin); this.ctxT = null; this.inBox = false; }
        }
        if (e.dead) this.ents.splice(i, 1);
      }
    }
    drawEnts(ctx, layer) {
      for (const e of this.ents) {
        if ((e.layer || 'front') !== layer || e.dead) continue;
        this.ctxT = (e.owner || e.f) === this.player && e.ovT ? e.ovT : null;
        const flt = SL.Skins.filterOf(e.owner || e.f);
        if (flt) { ctx.save(); ctx.filter = flt; e.draw(ctx, this); ctx.restore(); } else e.draw(ctx, this);
      }
      this.ctxT = null;
    }

    // ---------------- blows ----------------
    updateHitboxes(dt) {
      const H = this.hitboxes, q = this.player;
      for (let i = H.length - 1; i >= 0; i--) {
        const h = H[i];
        if (this.timeStop && h.owner !== this.timeStop.f) continue;
        h.t += dt;
        if (h.dead || h.t > h.life || (h.owner !== q && h.owner.hp <= 0)) { H.splice(i, 1); continue; }
        this.posHB(h);
      }
      // blades meeting blades: only with somebody from the roster (the mob just gets hit)
      for (let i = 0; i < H.length; i++) {
        const a = H[i];
        if (!a.clash || a.dead || a.t > (a.owner.def.weapon ? 0.1 : 0.06)) continue;
        for (let j = i + 1; j < H.length; j++) {
          const b = H[j];
          if (!b.clash || b.dead || b.t > (b.owner.def.weapon ? 0.1 : 0.06) || (a.owner === q) === (b.owner === q)) continue;
          if (Math.abs(a.x - b.x) < a.hw + b.hw && Math.abs(a.y - b.y) < a.hh + b.hh && !a.owner.isHit() && !b.owner.isHit()) this.meleeClash(a, b);
        }
      }
      for (const h of H) {
        if (h.dead || (this.timeStop && h.owner !== this.timeStop.f)) continue;
        if (h.owner !== q) { this.touch(h, q); continue; }
        const L = this.foes();
        if (L.length > 1) L.sort((a, b) => (a === this.target ? -1 : b === this.target ? 1 : Math.abs(a.x - q.x) - Math.abs(b.x - q.x)));
        for (const e of L) if (!h.dead) this.touch(h, e);
      }
    }
    /** one hitbox against one body */
    touch(h, tg) {
      const last = h.hit.get(tg);
      if (last !== undefined && !(h.multi && this.t - last >= h.multi)) return;
      const over = (b) => b && Math.abs(h.x - b.x) < h.hw + b.hw && Math.abs(h.y - b.y) < h.hh + b.hh;
      let hb = tg.hurtbox(), alt = null;
      if (!over(hb)) { alt = tg.altHurt(); hb = over(alt) ? alt : null; }
      if (!hb) return;
      const mine = h.owner === this.player;
      const px = (Math.max(h.x - h.hw, hb.x - hb.hw) + Math.min(h.x + h.hw, hb.x + hb.hw)) / 2, py = (Math.max(h.y - h.hh, hb.y - hb.hh) + Math.min(h.y + h.hh, hb.y + hb.hh)) / 2;
      tg.hitAlt = alt;
      if (mine) { this.ctxT = tg; this.inBox = true; }
      try {
        const res = tg.takeHit(h, h.owner, px, py);
        h.hit.set(tg, this.t);
        if (res) {
          // whatever the blow does next, it does to the first one it caught
          if (h.onHit && (!mine || !h.ovT || h.ovT === tg)) {
            h.ovT = tg;
            if (mine && this.target !== tg && tg.hp > 0) this.target = tg;
            h.onHit(tg, res, h, this);
          }
          if (h.once) h.dead = true;
          if (h.shared) h.shared.add(tg);
        }
      } finally { tg.hitAlt = null; if (mine) { this.ctxT = null; this.inBox = false; } }
    }
    /** a blow of yours reaches one of them: each has a string of their own, and the count on the screen runs over all of them */
    strike(orig, tg, h, px, py) {
      const q = this.player;
      if (tg === this.nobody) return null;
      const chain = q.combo, string = tg.isHit() && tg.state !== 'blockstun' ? tg.cc || 0 : 0;
      q.combo = tg.grunt ? Math.min(string, 5) : string;
      this.chain = chain;
      const r = orig.call(tg, h, q, px, py);
      const landed = r && r !== 'block';
      if (landed && !h.chip) { tg.cc = q.combo || 1; q.combo = chain + (h.noCombo ? 0 : 1); q.comboShow = 1.8; } else q.combo = chain;
      if (q.combo > q.maxCombo) q.maxCombo = q.combo;
      if (landed) {
        tg.byYou = this.t;
        // big ones don't fly as far
        if (tg.kindOf && tg.kindOf.heavy && tg.state === 'launched') { tg.vy *= 0.78; tg.vx *= 0.6; }
        // an ability that reaches straight for one of them still clips whoever is stood right beside
        if (!this.inBox && !this.splash && !h.blast && this.phase === 'fight') {
          this.splash = true;
          const c = tg.center(), s = Object.assign({}, h, { onHit: null, force: false, attach: null, dmg: Math.max(1, Math.round((h.dmg || 0) * 0.6)) });
          for (const e of this.foes()) if (e !== tg && Math.abs(e.x - c.x) < 100 && Math.abs(e.center().y - c.y) < 100) e.takeHit(s, q, e.x, e.y - 56);
          this.splash = false;
        }
      }
      return r;
    }
    /** no blade locks in a crowd: both just bounce off */
    startLock(a, b, mx, my) {
      for (const f of [a, b]) { f.interrupt(); f.vx = U.sign(f.x - mx) * 420 || 420; f.setState('hurt', true); f.stun = 0.2; }
      FX.hitSpark(mx, my, 1, '255,240,200', 2); FX.sparks(mx, my, 24, '255,255,255', undefined, 0, 1000); this.hitstop = 0.1; this.cam.shake(8); Au().play('clash');
    }

    /** the blows from stopped time all land at once, each on whoever took them */
    endTimeStop() { this.inBox = true; try { super.endTimeStop(); } finally { this.inBox = false; } }

    // ---------------- a frame of the fight ----------------
    updateIntro(dt) {
      const q = this.player;
      if (this.pt === 0) { q.setState('intro', true); Au().play('whoosh'); }
      this.pt += dt;
      this.focus = { x: q.x + 30, y: q.y - 84, z: 1.45, k: 5 };
      q.update(dt);
      if (this.pt < 1.5 && !(this.pt > 0.2 && (SL.Input.hit('confirm') || SL.Input.click()))) return;
      this.focus = null; this.phase = 'fight';
      if (q.state === 'intro') q.setState('idle', true);
      this.D.begin();
    }
    updateFight(dt) {
      this.fightT = (this.fightT || 0) + dt; this.runT += dt; this.turnT -= dt;
      const q = this.player, TS = this.timeStop;
      if (TS) { TS.t += dt; if (TS.t >= TS.dur) this.endTimeStop(); }
      this.pick();
      // you're let off for a moment each time you come out of a beating
      const down = q.isHit();
      if (this.wasDown && !down) q.inv = Math.max(q.inv, 0.35);
      this.wasDown = down;
      for (const f of this.fighters.slice()) { if (this.timeStop && f !== this.timeStop.f) continue; f.update(dt); if (this.phase !== 'fight') return; }
      this.separate();
      this.updateEnts(dt);
      this.updateHitboxes(dt);
      this.bowl();
      this.fallen(dt);
      if (q.comboShow <= 0) q.combo = 0;
      for (const f of this.turn) if (f.hp <= 0 || this.fighters.indexOf(f) < 0 || (f.state !== 'attack' && !(f.ctrl && f.ctrl.goT > 0))) this.turn.delete(f);
      this.calm = this.foes().length ? 0 : this.calm + dt;
      if (q.state === 'ko' || q.hp <= 0) { this.startKO(q); return; }
      this.D.update(dt);
    }
    separate() {
      const q = this.player, W = this.arena.width, L = this.foes();
      for (let i = 0; i < L.length; i++) {
        const a = L[i];
        if (a.passThrough || a.state === 'launched' || a.state === 'strung' || a.state === 'dash') continue;
        const ra = 34 * (a.size || 1);
        if (!q.passThrough && q.state !== 'dash' && q.state !== 'ability') {
          const dx = a.x - q.x;
          if (Math.abs(dx) < ra && Math.abs(a.y - q.y) < 90) { const s = dx === 0 ? 1 : U.sign(dx), push = ra - Math.abs(dx); a.x += s * push * 0.7; q.x -= s * push * 0.3; }
        }
        for (let j = i + 1; j < L.length; j++) {
          const b = L[j], dx = b.x - a.x, r = 27 * ((a.size || 1) + (b.size || 1));
          if (b.passThrough || b.state === 'launched' || b.state === 'strung' || Math.abs(dx) >= r || Math.abs(b.y - a.y) > 60) continue;
          const s = dx === 0 ? (i % 2 ? 1 : -1) : U.sign(dx), push = (r - Math.abs(dx)) * 0.16;
          a.x -= s * push; b.x += s * push;
        }
        a.x = U.clamp(a.x, 26, W - 26);
      }
      q.x = U.clamp(q.x, 26, W - 26);
    }
    /** a body sent flying takes the ones behind it along */
    bowl() {
      const q = this.player;
      for (const a of this.fighters) {
        if (a === q) continue;
        if (a.state !== 'launched' && a.state !== 'ko') { a.bowled = null; continue; }
        const v = Math.abs(a.vx);
        if (v < 380 || !(this.t - a.byYou < 1.6)) continue;
        for (const b of this.fighters) {
          if (b === a || b === q || b.hp <= 0 || b.isHit() || b.inv > 0 || (a.bowled && a.bowled.has(b))) continue;
          if (Math.abs(b.x - a.x) > 26 * ((a.size || 1) + (b.size || 1)) || Math.abs(b.y - a.y) > 86) continue;
          (a.bowled = a.bowled || new Set()).add(b);
          b.takeHit({ dmg: Math.round(10 + v * 0.014 * (a.size || 1)), kb: [v * 0.8, Math.min(-280, a.vy * 0.6)], launch: true, stun: 0.45, spin: 7, kbDir: U.sign(a.vx), x: a.x, unblockable: true, blast: true, ov: 'bowl', element: 'grit' }, q, b.x, b.y - 60);
          a.vx *= 0.75;
        }
      }
    }
    /** the ones who've been knocked out: down they go, and off they go */
    fallen(dt) {
      const q = this.player;
      for (const e of this.fighters.slice()) {
        if (e === q) continue;
        if (e.hp <= 0 && e.state !== 'ko') { e.interrupt(); e.koLaunch((U.sign(e.x - q.x) || 1) * 500, -520); }
        // nobody stays tied up for good if whatever was holding them went wrong
        e.tied = e.state === 'strung' ? (e.tied || 0) + dt : 0;
        if (e.tied > 5) { e.grav = 1; e.toFree(); }
        if (e.state !== 'ko') continue;
        if (!e.fell) {
          e.fell = true; e.fellT = 0; this.kos++; this.drop(e);
          if (e.grunt === 'bomber' && !e.blown) e.lit = true;
          if (q.ultUsed && ++this.ultK >= this.ultEvery) { q.ultUsed = false; this.ultK = 0; Au().play('ching', 1); FX.text(q.x, q.y - 160, 'ULTIMATE BACK', q.def.colors.main, 26); }
          this.D.fell(e);
          OV.tell('ko', q, { e });
          if (e.rival) { this.slow(0.25, 0.7); this.flash('255,255,255', 0.6); this.impact(e.x, e.y - 60, 0.1); this.cam.shake(18); Au().play('ko'); } else { this.cam.shake(5); Au().play('heavy', 0.4); }
        }
        e.fellT += dt;
        // a bomber's bomb goes off wherever it lands
        if (e.lit && (e.koGround || e.fellT > 0.9)) { e.lit = false; blow(e, true); continue; }
        const T = e.rival ? 1.5 : 0.9;
        if (e.fellT > T - 0.3 && !(e.kv && e.kv.hide)) e.kv = { alpha: U.clamp((T - e.fellT) / 0.3, 0, 1) };
        if (e.fellT > T) { FX.dust(e.x, e.y - 10, 5); this.fighters.splice(this.fighters.indexOf(e), 1); for (const h of this.hitboxes) if (h.owner === e) h.dead = true; }
      }
    }
    /** things a KO leaves behind. hp: a share of your health; rush: how much meter */
    spill(e, hp, rush) {
      const q = this.player, n = Math.max(1, Math.round(hp * 25));
      if (hp > 0) for (let i = 0; i < n; i++) this.addEnt(new Orb(e.x, e.y - 50, 'hp', (q.maxHp * hp) / n));
      if (rush > 0) this.addEnt(new Orb(e.x, e.y - 50, 'rush', rush));
    }

    // ---------------- ultimates: one of them stars in it, everybody pays ----------------
    startUlt(f) { this.ultSum = 0; if (f === this.player) { this.aim(); this.ultK = 0; } super.startUlt(f); }
    ultHit(c, dmg, o) {
      const you = c.f === this.player, h0 = c.o.hp;
      // you've half the health of a normal fight, so theirs is half as strong
      super.ultHit(c, you ? dmg : dmg * 0.5 * (c.f.rivalK || 1), o);
      if (you) this.ultSum += Math.max(dmg, h0 - c.o.hp);
    }
    updateUlt(dt) {
      super.updateUlt(dt);
      const c = this.cine; if (!c) return;
      for (const e of this.fighters) if (e !== c.f && e !== c.o) e.visual(dt);
    }
    endUlt() {
      const c = this.cine;
      super.endUlt();
      if (c.f !== this.player) return;
      const d = Math.max(70, Math.round(this.ultSum * 0.75)), q = this.player;
      FX.ring(q.x, q.y - 60, { r0: 40, r1: 900, life: 0.55, color: OV.rgb(q), w: 26 }); FX.ring(q.x, q.y - 60, { r0: 20, r1: 700, life: 0.42, color: '255,255,255', w: 14 });
      this.flash('255,255,255', 0.7); this.cam.shake(24); Au().play('boom', 1);
      for (const e of this.foes()) if (e !== c.o) e.takeHit({ dmg: d, kb: [620, -640], launch: true, heavy: true, stun: 0.6, spin: 9, unblockable: true, blast: true, x: q.x, element: q.def.element }, q, e.x, e.y - 60);
    }

    // ---------------- it's over when you're down ----------------
    startKO(loser) {
      if (loser !== this.player || this.phase === 'ko' || this.phase === 'result') return;
      if (this.D.save && this.D.save(loser)) return;
      if (this.timeStop) { this.timeStop = null; this.gradeT.sat = 0; }
      if (loser.state !== 'ko') { loser.hp = 0; loser.interrupt(); loser.koLaunch(-loser.facing * 500, -520); }
      this.phase = 'ko'; this.pt = 0; this.loser = loser; this.winner = this.foes()[0] || this.nobody; this.winTalk = 0;
      this.koHit(); this.gradeT.sat = 0.7;
      this.announce('K.O.', { size: 190, life: 1.9, grad: [[0, '#ffffff'], [0.45, '#ff6a6a'], [1, '#a30000']] });
      Au().play('ko'); Au().stopMusic(1.2);
      this.D.over();
    }
    updateKO(sdt, dt) {
      this.pt += dt;
      for (const f of this.fighters) f.update(sdt);
      this.updateEnts(sdt); this.hitboxes.length = 0;
      if (this.pt > 2.1) this.enterResult();
    }
    enterResult() {
      this.phase = 'result'; this.rt = 0; this.anns.length = 0; this.focus = { x: this.player.x + 180, y: this.player.y - 100, z: 1.05, k: 3 };
      const c = this.player.def.colors;
      this.resultMenu = new UI.Menu([{ label: 'GO AGAIN', id: 'retry' }, { label: 'PICK ANOTHER FIGHTER', id: 'pick' }, { label: 'QUIT TO TITLE', id: 'menu' }], { x: 990, y: 486, w: 360, h: 48, accent: [c.main, c.dark] });
      Au().playMusic('menu');
    }
    timeUp() {}

    // ---------------- the screen ----------------
    updateCamera(dt) {
      const W = this.arena.width;
      if (this.focus) { const f = this.focus; this.cam.follow(f.x, f.y, f.z, f.k || 6, dt); return; }
      const q = this.player; let lo = q.x, hi = q.x, top = q.y;
      for (const e of this.fighters) if (e !== q && Math.abs(e.x - q.x) < 560 && e.y > -640) { lo = Math.min(lo, e.x); hi = Math.max(hi, e.x); top = Math.min(top, e.y - ((e.size || 1) - 1) * 110); }
      const z = U.clamp(Math.min(1280 / (hi - lo + 560), 720 / (330 - top + 150)), 0.6, 1.02), hw = 640 / z;
      const y = Math.min(-201 / z, top - 150 + 262 / z), x = U.clamp(q.x * 0.55 + ((lo + hi) / 2) * 0.45, hw, W - hw);
      this.cam.follow(x, y, z, 4.5, dt);
    }
    drawIntro() {}
    drawScreenFx(ctx) {
      super.drawScreenFx(ctx);
      if (this.phase !== 'fight' && this.phase !== 'ult') return;
      this.cam.screen(ctx);
      for (const e of this.fighters) {
        if (e === this.player || e.rival || e.hp <= 0 || (e.hp >= e.maxHp && !e.elite)) continue;
        const p = this.cam.toScreen(e.x, e.y - 128 * (e.size || 1)), w = 46 * (e.size || 1);
        ctx.fillStyle = INK; ctx.fillRect(p.x - w / 2 - 2, p.y - 2, w + 4, 9); ctx.fillStyle = '#fff'; ctx.fillRect(p.x - w / 2, p.y, w, 5);
        ctx.fillStyle = '#f2a093'; ctx.fillRect(p.x - w / 2, p.y, w * U.clamp(e.hpGhost / e.maxHp, 0, 1), 5); ctx.fillStyle = e.elite ? '#d99a00' : '#d9362b'; ctx.fillRect(p.x - w / 2, p.y, w * U.clamp(e.hp / e.maxHp, 0, 1), 5);
      }
    }
    drawHUD(ctx) {
      this.cam.screen(ctx);
      if (this.phase === 'result' || (this.phase === 'pick' && !this.paused)) return;
      const q = this.player, tc = SL.Touch && SL.Input.touchMode;
      this.drawYou(ctx, q);
      const R = this.fighters.filter((e) => e.rival && e.hp > 0 && !e.fell);
      if (R.length === 1) this.drawBar(ctx, R[0], 1);
      else R.slice(0, 3).forEach((e, i) => this.slimBar(ctx, e, i));
      if (!SL.Settings.get('hideIcons') && !tc) {
        this.drawAbilities(ctx, q, 0);
        if (q.ultUsed) { const x = 22 + q.cds.length * 49 + 5, h = 48 * (this.ultK / this.ultEvery); ctx.globalAlpha = 0.5; ctx.fillStyle = q.def.colors.main; ctx.fillRect(x, 701 - h, 48, h); ctx.globalAlpha = 1; }
      }
      if (q.combo >= 2 && q.comboShow > 0) {
        const pop = 1 + Math.max(0, q.comboShow - 1.55) * 2;
        ctx.save(); ctx.globalAlpha = Math.min(1, q.comboShow * 2); ctx.translate(150, 220); ctx.scale(pop, pop); ctx.transform(1, 0, -0.15, 1, 0, 0);
        UI.title(ctx, String(q.combo), 0, 0, 72, { color: q.def.colors.main }); Art.text(ctx, 'HITS', 0, 30, { size: 28, color: INK, stroke: '#fff', sw: 5, italic: true });
        ctx.restore();
      }
      this.D.hud(ctx);
      for (const fn of OV.drawHud) { this.cam.screen(ctx); ctx.save(); fn(ctx, this); ctx.restore(); }
    }
    /** your own bar, as in any fight, except that here the ultimate comes back */
    drawYou(ctx, q) {
      const text = Art.text, spent = 'ULTIMATE BACK IN ' + (this.ultEvery - this.ultK) + ' KO' + (this.ultEvery - this.ultK === 1 ? '' : 'S');
      Art.text = (c, str, ...r) => text.call(Art, c, str === 'ULTIMATE SPENT' ? spent : str, ...r);
      try { this.drawBar(ctx, q, 0); } finally { Art.text = text; }
    }
    /** two or three of the roster at once: their bars stack */
    slimBar(ctx, f, i) {
      const w = 330, h = 15, x = 1164 - w, y = 32 + i * 40;
      UI.slant(ctx, x, y, w, h, 7, '#fff'); ctx.save(); UI.slant(ctx, x, y, w, h, 7); ctx.clip();
      ctx.fillStyle = '#f2a093'; ctx.fillRect(x + w * (1 - U.clamp(f.hpGhost / f.maxHp, 0, 1)), y, w, h); ctx.fillStyle = f.def.colors.main; ctx.fillRect(x + w * (1 - U.clamp(f.hp / f.maxHp, 0, 1)), y, w, h); ctx.restore();
      UI.slant(ctx, x, y, w, h, 7, null, INK, 2.5);
      Art.text(ctx, SL.nameOf(f), 1160, y + 34, { size: 20, italic: true, align: 'right', color: INK, stroke: '#fff', sw: 4 });
      UI.portrait(ctx, f.def, 1190, y + 14, 17, this.t, true);
    }
    drawResult(ctx) { this.D.result(ctx, U.ease.out(U.clamp(this.rt / 0.5, 0, 1))); }
  }
  OV.Crowd = Crowd;

  // ---------------- the handful of things a fighter does differently in one ----------------
  const isYou = (f) => f.m && f.m.crowd && f === f.m.player;
  const face0 = F.face;
  F.face = function () {
    const m = this.m;
    if (!isYou(this) || m.aiming || this.state === 'ability') { face0.call(this); return; }
    if (this.state === 'dash') { this.facing = U.sign(this.vx) || this.facing; return; }
    // you turn the way you press; stood still, you turn to whoever is nearest
    const mx = this.in.mx, o = m.target;
    if (mx) this.facing = U.sign(mx);
    else if (o && o.hp > 0 && Math.abs(o.x - this.x) > 4 && Math.abs(o.x - this.x) < 460) this.facing = o.x > this.x ? 1 : -1;
  };
  for (const k of ['startAttack', 'startAbility']) {
    const f0 = F[k];
    F[k] = function (i) {
      const m = this.m;
      if (!isYou(this)) { f0.call(this, i); return; }
      const T = m.aim();
      m.aiming = !!T;
      try { f0.call(this, i); } finally { m.aiming = false; }
      if (!T && this.in.mx) this.facing = U.sign(this.in.mx);
      // a swing steps in to reach whoever it's meant for
      const d = T ? Math.abs(T.x - this.x) : 0;
      if (k === 'startAttack' && T && this.state === 'attack' && this.onGround && !this.atkAir && (!this.atk.ov || this.atk.ov === 'launcher') && d > 74 && d < 240 && Math.abs(T.y - this.y) < 80) this.vx = this.facing * Math.max(Math.abs(this.vx), Math.min(1150, (d - 60) * 9));
    };
  }
  const cu0 = F.canUlt, uu0 = F.ultUnlocked;
  F.canUlt = function () { return isYou(this) ? !this.ultUsed && this.hp > 0 && this.m.phase === 'fight' && this.m.foes().length > 0 : cu0.call(this); };
  F.ultUnlocked = function () { return isYou(this) ? !this.ultUsed : uu0.call(this); };
  const th0 = F.takeHit;
  F.takeHit = function (h, src, px, py) {
    const m = this.m;
    if (!m.crowd) return th0.call(this, h, src, px, py);
    if (src === m.player && this !== src) {
      // a giant doesn't stop halfway through a swing for a light blow
      const hold = this.giant && !h.launch && !h.heavy && !h.freeze && !(this.armor > 0) && (this.state === 'attack' || this.state === 'ability');
      if (hold) this.armor = 1;
      try { return m.strike(th0, this, h, px, py); } finally { if (hold && (this.state === 'attack' || this.state === 'ability')) this.armor = 0; }
    }
    if (this === m.player && (this.state === 'block' || this.state === 'blockstun')) {
      // with them on every side, your guard turns to meet whatever's coming
      const x = h.kind === 'proj' ? h.x - h.vx * 0.05 : h.attach === src || h.x === undefined ? src.x : h.x;
      this.facing = U.sign(x - this.x) || this.facing;
    }
    const r = th0.call(this, h, src, px, py);
    if (this === m.player && r && r !== 'block') m.hitter = src;
    return r;
  };
  // what the roster's own blows do to you depends on the floor
  OV.power.push((src, tg) => (src.m && src.m.crowd && src.rivalK && tg === src.m.player ? src.rivalK : 1));
})();
