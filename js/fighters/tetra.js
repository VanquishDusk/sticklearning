/* Stick Legends — TETRA, The Fourfold.
   A white stickman with one element in each limb: fire in the front arm, ice in the back arm, lightning
   in the front leg, stone in the back leg, and all four in the quarters of her head.
   STANCE: every ability is one element and puts her in it; her basic blows carry that element too.
   MARKS: an elemental hit leaves its mark on the foe. Hit a marked foe with a DIFFERENT element and the
   two react: STEAM (fire+ice), OVERLOAD (fire+volt), MAGMA (fire+earth), SUPERCONDUCT (ice+volt),
   PERMAFROST (ice+earth), MAGNETIZE (volt+earth).
   PRISM: each element that lands lights one of four pips over her head; Prism Burst spends them all,
   and with all four lit it is unblockable.
   Unlock: win a HARD play-mode tournament as each of Flaris, Cryonyx, Volt and Grudu. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;

  const KIT = 2.5;
  const WHITE = '#f6f3ec', WHITE_B = '#dcd7cc', W_RGB = '246,243,236';
  const EL = {
    fire: { rgb: '242,106,27', hex: '#f26a1b', name: 'FIRE', el: 'fire', hero: 'flaris' },
    ice: { rgb: '45,142,230', hex: '#2d8ee6', name: 'ICE', el: 'ice', hero: 'cryonyx' },
    volt: { rgb: '242,194,27', hex: '#f2c21b', name: 'VOLT', el: 'lightning', hero: 'volt' },
    earth: { rgb: '79,138,46', hex: '#4f8a2e', name: 'EARTH', el: 'earth', hero: 'grudu' },
  };
  const ORDER = ['fire', 'ice', 'volt', 'earth'];
  const FLARE = 0, FROST = 1, ARC = 2, BEDROCK = 3, PRISM = 4;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.1, -0.05, 0.75, 1.5, 0.45, 1.4, 0.4, -0.5, -0.35, -0.3),
    idle2: P(0.16, 0.02, 0.9, 1.7, 0.55, 1.6, 0.5, -0.75, -0.42, -0.45),
    jab0: P(0.05, 0, 0.8, 1.9, 0.5, 1.8, 0.4, -0.4, -0.35, -0.2),
    jab1: P(0.3, 0.05, 1.62, 0.05, 0.6, 1.7, 0.55, -0.35, -0.5, -0.1),
    cross0: P(-0.1, -0.05, 0.6, 1.6, -0.6, 1.4, 0.4, -0.4, -0.4, -0.2),
    cross1: P(0.4, 0.1, 0.3, 1.4, 1.6, 0.05, 0.6, -0.4, -0.55, -0.1),
    kick0: P(-0.3, -0.15, 1.4, 1.2, 0.6, 1.3, 1.7, -2.2, -0.2, -0.2),
    kick1: P(-0.45, -0.2, 1.8, 0.6, 1.0, 0.6, 1.62, -0.05, -0.15, -0.15),
    palm0: P(-0.15, -0.1, -0.7, 1.6, 0.6, 1.4, 0.45, -0.4, -0.45, -0.2),
    palm1: P(0.3, 0.05, 1.62, -0.05, 0.3, 1.3, 0.65, -0.45, -0.55, -0.1),
    slam0: P(-0.2, -0.2, 0.9, 1.4, 2.7, 0.3, 0.5, -0.6, -0.4, -0.3),
    slam1: P(0.85, 0.35, 0.7, 0.8, 0.75, 0.05, 1.35, -1.9, -0.45, -1.0),
    crouch: P(0.5, 0.2, 0.6, 1.6, 0.3, 1.6, 1.1, -1.7, -0.3, -1.2),
    bolt: P(1.15, 0.3, -0.7, 0.3, -0.9, 0.3, 0.9, -0.5, -0.7, -0.3),
    land: P(0.3, 0.1, 0.9, 1.0, 0.2, 1.2, 0.8, -1.1, -0.4, -0.7),
    stomp0: P(-0.15, -0.15, 1.3, 1.3, 0.2, 1.1, 0.2, -0.2, 1.75, -2.1),
    stomp1: P(0.4, 0.25, 0.9, 0.9, 0.1, 0.9, 0.55, -0.4, 0.35, -0.15),
    prism0: P(-0.15, -0.15, -0.5, 1.7, -0.7, 1.7, 0.5, -0.5, -0.45, -0.25),
    prism1: P(0.25, 0.05, 1.6, 0.0, 1.5, 0.05, 0.7, -0.55, -0.6, -0.1),
    airA: P(-0.2, -0.3, 2.8, 0.3, 2.2, 0.5, 0.8, -1.4, 0.2, -1.0),
    airB: P(0.5, 0.3, 0.7, 0.0, 0.6, 0.1, 0.9, -1.2, 0.0, -0.8),
    cutin: P(-0.1, -0.3, 2.5, 0.3, 2.3, 0.4, 0.45, -0.35, -0.45, -0.2),
    charge: P(0.2, 0.1, -1.0, 1.2, -0.9, 1.1, 0.6, -0.8, -0.4, -0.5),
    portrait: P(0.05, -0.05, 0.7, 1.9, 0.5, 1.9, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.1, -0.25, 2.9, 0.1, 0.5, 1.4, 0.3, -0.3, -0.3, -0.2),
    float: P(0.0, -0.15, 1.9, 0.6, 1.8, 0.6, 0.9, -1.6, 0.5, -1.2),
    spread: P(-0.05, -0.3, 2.2, 0.1, 2.1, 0.1, 0.6, -0.2, -0.6, -0.2),
    bow: P(0.6, 0.4, 0.3, 0.6, -0.3, 0.6, 0.2, -0.15, -0.25, -0.1),
  };

  // ---------------- the element: all four ----------------
  SL.Elements.tetra = {
    rgb: W_RGB, card: 'mote', sfx: 'chime',
    hit(x, y, p) { const E = SL.Elements[EL[ORDER[(Math.random() * 4) | 0]].el]; if (E && E.hit) E.hit(x, y, p * 0.7); },
    jump(x, y) { for (const k of ORDER) FX.add({ type: 'glow', x: x + U.rand(-14, 14), y, vy: -70, size: 14, size1: 2, life: 0.35, color: EL[k].rgb }); },
    mote(x, y, vx, vy) { FX.add({ type: 'glow', x, y, vx, vy, life: 0.4, size: 12, size1: 2, color: EL[U.pick(ORDER)].rgb }); },
  };
  function burst(k, x, y, p) { const E = SL.Elements[EL[k].el]; if (E && E.hit) E.hit(x, y, p); }
  function motes(k, x, y, n, sp) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(0.3, 1) * (sp || 160);
      FX.add({ type: 'glow', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2, life: U.rand(0.3, 0.6), size: U.rand(8, 14), size1: 1, color: EL[k].rgb });
    }
  }

  // ---------------- her state ----------------
  function td(f) {
    if (!f.tet) f.tet = { st: 'fire', pips: { fire: 0, ice: 0, volt: 0, earth: 0 }, mark: null, rcd: 0, q: [], flash: {}, reacts: 0 };
    return f.tet;
  }
  function pipN(T) { let n = 0; for (const k of ORDER) if (T.pips[k]) n++; return n; }
  /** change stance (with a little flourish when it actually changes) */
  function stance(f, k) {
    const T = td(f);
    if (T.st !== k) {
      T.st = k;
      const J = f.pup.J, L = k === 'fire' ? J.hF : k === 'ice' ? J.hB : k === 'volt' ? J.fF : J.fB;
      motes(k, L.x, L.y, 6, 140);
      Au().play('chime', 0.25);
    }
    f.pup.fx.st = k;
  }

  // ---------------- reactions ----------------
  /** what two different elements do when they meet on the foe (key: the two names, sorted) */
  const REACT = {
    'fire+ice': {
      name: 'STEAM!', col: '#f3f1ec',
      go(f, o, m, c) {
        o.takeHit({ dmg: 9, kb: [80, -120], stun: 0.45, unblockable: true, force: true, element: 'fire', react: true, x: f.x, clash: false }, f, c.x, c.y);
        o.blind = Math.max(o.blind || 0, 1.6); o.blindX = o.x + U.rand(-260, 260);
        FX.steam(c.x, c.y, 16);
        for (let i = 0; i < 14; i++) FX.add({ type: 'smoke', x: c.x + U.rand(-40, 40), y: c.y + U.rand(-50, 40), vx: U.rand(-140, 140), vy: U.rand(-160, -20), drag: 1.5, life: U.rand(0.9, 1.5), size: 16, size1: 46, color: '236,236,240', add: false, alpha: 0.8 });
        Au().play('hiss', 0.9);
      },
    },
    'fire+volt': {
      name: 'OVERLOAD!', col: '#ffb02e',
      go(f, o, m, c) {
        o.takeHit({ dmg: 20, kb: [480, -640], launch: true, heavy: true, unblockable: true, force: true, kbDir: U.sign(o.x - f.x) || f.facing, element: 'fire', react: true, x: f.x, clash: false, spin: 5 }, f, c.x, c.y);
        FX.fireBurst(c.x, c.y, 14, 420, 1.1); FX.boltBurst(c.x, c.y, 10, 520, 1);
        FX.ring(c.x, c.y, { r0: 20, r1: 200, life: 0.4, color: '255,176,46', w: 12 });
        m.cam.shake(10); Au().play('boom', 0.9); Au().play('zap', 0.8);
      },
    },
    'earth+fire': {
      name: 'MAGMA!', col: '#ff6a2a',
      go(f, o, m, c) {
        o.takeHit({ dmg: 10, kb: [120, -200], stun: 0.4, burn: 2.6, unblockable: true, force: true, element: 'fire', react: true, x: f.x, clash: false }, f, c.x, c.y);
        m.addEnt(new Magma(f, U.clamp(o.x, 80, m.arena.width - 80)));
        FX.fireBurst(o.x, -10, 10, 260, 0.9); FX.rockBurst(o.x, -10, 6, 300, 0.7);
        Au().play('fire', 0.8); Au().play('rock', 0.6);
      },
    },
    'ice+volt': {
      name: 'SUPERCONDUCT!', col: '#9fe3ff',
      go(f, o, m, c) {
        o.takeHit({ dmg: 10, kb: [60, 0], freeze: 1.0, unblockable: true, force: true, element: 'ice', react: true, x: f.x, clash: false }, f, c.x, c.y);
        FX.iceBurst(c.x, c.y, 10, 300, 1);
        for (let i = 0; i < 4; i++) FX.arc(c.x + U.rand(-50, 50), c.y + U.rand(-70, 50), c.x + U.rand(-50, 50), c.y + U.rand(-70, 50), { life: 0.25, w: 3, color: '170,230,255' });
        Au().play('freeze', 0.9); Au().play('crackle', 0.6);
      },
    },
    'earth+ice': {
      name: 'PERMAFROST!', col: '#b5d8e8',
      go(f, o, m, c) {
        o.takeHit({ dmg: 14, kb: [100, 0], stun: 0.6, crush: 2.4, chill: 2.4, unblockable: true, force: true, element: 'earth', react: true, x: f.x, clash: false }, f, c.x, c.y);
        FX.rockBurst(c.x, c.y + 40, 8, 280, 0.8); FX.iceBurst(c.x, c.y, 8, 240, 0.8);
        FX.decal(o.x, 0, 90, 'frost', 3);
        Au().play('crumble', 0.7); Au().play('ice', 0.7);
      },
    },
    'earth+volt': {
      name: 'MAGNETIZE!', col: '#d6e04a',
      go(f, o, m, c) {
        const toward = U.sign(f.x - o.x) || -f.facing;
        o.takeHit({ dmg: 12, kb: [Math.min(760, Math.abs(f.x - o.x) * 1.6 + 120), -260], stun: 0.6, shock: 1.6, unblockable: true, force: true, kbDir: toward, element: 'lightning', react: true, x: o.x - toward * 20, clash: false }, f, c.x, c.y);
        const J = f.pup.J;
        for (let i = 0; i < 3; i++) FX.arc(J.fF.x, J.fF.y - 20, c.x, c.y, { life: 0.3, w: 4, color: '214,224,74', branch: 2 });
        FX.rockBurst(c.x, c.y, 5, 200, 0.6);
        Au().play('zap', 0.9); Au().play('whirr', 0.6);
      },
    },
  };
  function react(f, o, a, b, m) {
    if (!o || o.hp <= 0 || o.state === 'ko' || !m || m.phase !== 'fight') return;
    const R = REACT[[a, b].sort().join('+')];
    if (!R) return;
    const c = o.center ? o.center() : { x: o.x, y: o.y - 70 };
    const T = td(f);
    T.reacts++;
    R.go(f, o, m, c);
    say(c.x, c.y - 120, R.name, R.col, 36);
    FX.ring(c.x, c.y, { r0: 10, r1: 150, life: 0.35, color: EL[a].rgb, w: 8 });
    FX.ring(c.x, c.y, { r0: 10, r1: 110, life: 0.3, color: EL[b].rgb, w: 6 });
  }

  // ---------------- entities ----------------
  /** MAGMA: a pool of molten stone on the floor that scorches whoever stands in it */
  class Magma {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.x = x; this.t = 0; this.life = 2.8; this.tick = 0.2; this.dead = false; this.seed = Math.random() * 10; }
    update(dt, m) {
      this.t += dt;
      if (this.t > this.life || m.phase !== 'fight') { this.dead = this.t > this.life || m.phase === 'ko'; if (this.dead) return; }
      this.tick -= dt;
      if (this.tick <= 0 && m.phase === 'fight') {
        this.tick = 0.35;
        this.f.hitbox({ attach: null, flip: false, x: this.x, y: -16, hw: 74, hh: 18, life: 0.06, dmg: 4, kb: [0, 0], chip: true, burn: 1.4, element: 'fire', noEcho: true, clash: false });
      }
      if (Math.random() < dt * 14) FX.add({ type: 'fire', x: this.x + U.rand(-60, 60), y: -4, vy: U.rand(-120, -40), life: 0.4, size: 10, size1: 2 });
    }
    draw(ctx) {
      const t = this.t, k = t < 0.15 ? t / 0.15 : t > this.life - 0.4 ? Math.max(0, (this.life - t) / 0.4) : 1;
      ctx.save();
      ctx.globalAlpha = k;
      ctx.fillStyle = '#3a2a24'; ctx.beginPath(); ctx.ellipse(this.x, 1, 84, 11, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e8501a'; ctx.beginPath(); ctx.ellipse(this.x, 0, 74, 8, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffb02e';
      for (let i = 0; i < 4; i++) { const px = this.x + Math.sin(this.seed + i * 1.9 + t * 1.3) * 50; ctx.beginPath(); ctx.ellipse(px, 0, 10, 3, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  }
  /** FROST LANCE: a row of ice spikes that bursts up out of the floor, one after another */
  class Spikes {
    constructor(f, x0, dir) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.x0 = x0; this.dir = dir; this.t = 0; this.dead = false; this.s = []; this.n = 0; }
    update(dt, m) {
      this.t += dt;
      const f = this.f;
      while (this.n < 5 && this.t >= this.n * 0.055) {
        const i = this.n++, x = this.x0 + this.dir * (i * 82), last = i === 4;
        if (x < 20 || x > m.arena.width - 20) { this.n = 5; break; }
        this.s.push({ x, t: 0, h: last ? 120 : 70 + i * 8, last });
        if (m.phase === 'fight') {
          f.hitbox({ attach: null, flip: false, x, y: last ? -60 : -36, hw: last ? 44 : 38, hh: last ? 60 : 36, life: 0.08, dmg: last ? 12 : 7, kb: last ? [180, -760] : [120, -160], kbDir: this.dir, launch: last, stun: 0.32, chill: last ? 2.2 : 1.3, element: 'ice', tet: 'ice', noEcho: !last });
        }
        FX.iceBurst(x, -20, 3, 160, 0.5);
        Au().play(last ? 'shatter' : 'shard', last ? 0.6 : 0.35);
      }
      for (const s of this.s) s.t += dt;
      if (this.t > 1.1) this.dead = true;
    }
    draw(ctx) {
      for (const s of this.s) {
        const u = s.t < 0.07 ? U.ease.outBack(s.t / 0.07) : s.t > 0.55 ? Math.max(0, 1 - (s.t - 0.55) / 0.25) : 1;
        if (u <= 0) continue;
        const h = s.h * u, w = s.last ? 26 : 18;
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.fillStyle = '#bfe6fb'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(s.x - w, 0); ctx.lineTo(s.x - w * 0.2 + this.dir * 4, -h); ctx.lineTo(s.x + w, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(s.x - w * 0.45, -2); ctx.lineTo(s.x - w * 0.2 + this.dir * 4, -h + 8); ctx.lineTo(s.x - w * 0.05, -2); ctx.closePath(); ctx.fill();
        // two little side shards
        ctx.fillStyle = '#8fcdf1';
        ctx.beginPath(); ctx.moveTo(s.x - w - 6, 0); ctx.lineTo(s.x - w - 14, -h * 0.4); ctx.lineTo(s.x - w + 4, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
  }
  /** BEDROCK: a crack runs along the floor to the target, then a pillar of stone shoots up out of it */
  class Pillar {
    constructor(f, x0, x) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.x0 = x0; this.x = x; this.t = 0; this.dead = false; this.up = false; }
    update(dt, m) {
      this.t += dt;
      const f = this.f;
      if (!this.up && this.t >= 0.16) {
        this.up = true;
        if (m.phase === 'fight') {
          f.hitbox({ attach: null, flip: false, x: this.x, y: -110, hw: 52, hh: 110, life: 0.1, dmg: 17, kb: [90, -1020], kbDir: U.sign(this.x - f.x) || f.facing, launch: true, heavy: true, guardBreak: true, crush: 1.6, element: 'earth', tet: 'earth', spin: 4 });
        }
        FX.rockBurst(this.x, -10, 10, 420, 1); FX.dust(this.x, 0, 12);
        m.cam.shake(9); Au().play('rock', 0.9); Au().play('quake', 0.5);
      }
      if (this.t > 1.3) this.dead = true;
    }
    draw(ctx) {
      const t = this.t;
      // the crack
      const cu = U.clamp(t / 0.16, 0, 1), ca = t > 1 ? Math.max(0, 1 - (t - 1) / 0.3) : 1;
      ctx.save();
      ctx.globalAlpha = ca;
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(this.x0, 0);
      const n = 8;
      for (let i = 1; i <= n; i++) { const u = (i / n) * cu; ctx.lineTo(U.lerp(this.x0, this.x, u), (i % 2 ? -3 : 2) * (i < n ? 1 : 0)); }
      ctx.stroke();
      ctx.restore();
      if (!this.up) return;
      const u = t - 0.16, h = (u < 0.08 ? U.ease.outBack(u / 0.08) : u > 0.75 ? Math.max(0, 1 - (u - 0.75) / 0.3) : 1) * 230;
      if (h <= 1) return;
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.fillStyle = '#8d8478'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(this.x - 40, 0); ctx.lineTo(this.x - 34, -h + 10); ctx.lineTo(this.x - 8, -h); ctx.lineTo(this.x + 30, -h + 14); ctx.lineTo(this.x + 40, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4f8a2e'; ctx.beginPath(); ctx.moveTo(this.x - 34, -h + 10); ctx.lineTo(this.x - 8, -h); ctx.lineTo(this.x + 30, -h + 14); ctx.lineTo(this.x + 26, -h + 24); ctx.lineTo(this.x - 30, -h + 22); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(28,27,31,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(this.x - 10, -h * 0.7); ctx.lineTo(this.x + 6, -h * 0.5); ctx.lineTo(this.x - 4, -h * 0.3); ctx.stroke();
      ctx.restore();
    }
  }
  /** PRISM BURST: four coloured beams that braid into one white one */
  class Beam {
    constructor(f, d) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.d = d; this.dead = false; this.t = 0; }
    update(dt) { this.t += dt; if (this.t > 0.6 || this.d.beamOff) this.dead = true; }
    draw(ctx) {
      const d = this.d, B = d.beam;
      if (!B) return;
      const t = this.t, k = t < 0.05 ? t / 0.05 : Math.max(0, 1 - (t - 0.18) / 0.3), L = B.len, n = Math.max(1, B.n);
      if (k <= 0) return;
      ctx.save();
      ctx.translate(B.x, B.y);
      ctx.scale(B.dir, 1);
      const th = 10 + n * 5;
      ctx.globalAlpha = k;
      // the braid
      for (let i = 0; i < 4; i++) {
        const key = ORDER[i];
        if (!B.lit[key] && B.n > 0) continue;
        ctx.strokeStyle = 'rgb(' + EL[key].rgb + ')'; ctx.lineWidth = 6;
        ctx.beginPath();
        for (let x = 0; x <= L; x += 20) { const y = Math.sin(x * 0.03 + t * 30 + i * 1.57) * th * (1 - x / L * 0.3); if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, -th * 0.45); ctx.lineTo(L, -th * 0.25); ctx.lineTo(L + 14, 0); ctx.lineTo(L, th * 0.25); ctx.lineTo(0, th * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  // ---------------- art ----------------
  function inHead(ctx, J) { ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y); }
  /** the stance she's in: the live one in a match, or a slow cycle through all four on menus */
  function stOf(pup) { return pup.fx.st || ORDER[Math.floor((pup.t || 0) / 1.4) % 4]; }
  /** each element's colour on this puppet (a skin can recolour the limbs, and the head follows) */
  const PART = { fire: 'armF', ice: 'armB', volt: 'legF', earth: 'legB' };
  function colOf(pup, k) { const P2 = pup.style && pup.style.parts; return (P2 && P2[PART[k]]) || EL[k].hex; }
  function back(ctx, pup, J, alpha) {
    const st = stOf(pup);
    SL.drawSil(ctx, J, colOf(pup, st), 11, alpha * 0.12, false);
  }
  /** a head in four quarters: fire and ice on top (front and back), lightning and stone below, a white core */
  function hair(ctx, pup, J, alpha) {
    if (pup.flash > 0) return;
    const s = J.s, R = SL.SK.head * s, st = stOf(pup), t = pup.t || 0;
    ctx.save(); ctx.globalAlpha = alpha; inHead(ctx, J);
    const Q = [['fire', 0, Math.PI / 2], ['ice', Math.PI / 2, Math.PI], ['earth', Math.PI, Math.PI * 1.5], ['volt', Math.PI * 1.5, TAU]];
    for (const [k, a0, a1] of Q) {
      ctx.fillStyle = colOf(pup, k);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0, a1); ctx.closePath(); ctx.fill();
      if (k !== st) { ctx.fillStyle = 'rgba(246,243,236,0.28)'; ctx.fill(); }
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.moveTo(0, -R); ctx.lineTo(0, R); ctx.stroke();
    // the core: a white diamond that glows the stance's colour
    const g = 4.2 * s * (1 + 0.08 * Math.sin(t * 6));
    ctx.fillStyle = colOf(pup, st); ctx.globalAlpha = alpha * 0.45;
    ctx.beginPath(); ctx.moveTo(2 * s, g + 2.4 * s); ctx.lineTo(2 * s + g + 2.4 * s, 0); ctx.lineTo(2 * s, -g - 2.4 * s); ctx.lineTo(2 * s - g - 2.4 * s, 0); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = alpha; ctx.fillStyle = WHITE; ctx.lineWidth = 1.3 * s;
    ctx.beginPath(); ctx.moveTo(2 * s, g); ctx.lineTo(2 * s + g, 0); ctx.lineTo(2 * s, -g); ctx.lineTo(2 * s - g, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** the stance limb burns brighter */
  function front(ctx, pup, J, alpha) {
    const st = stOf(pup), s = J.s, t = pup.t || 0;
    const L = st === 'fire' ? [J.sh, J.eF, J.hF] : st === 'ice' ? [J.sh, J.eB, J.hB] : st === 'volt' ? [J.hip, J.kF, J.fF] : [J.hip, J.kB, J.fB];
    ctx.save();
    ctx.globalAlpha = alpha * (0.3 + 0.12 * Math.sin(t * 9));
    ctx.strokeStyle = colOf(pup, st); ctx.lineWidth = 12 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(L[0].x, L[0].y); ctx.lineTo(L[1].x, L[1].y); ctx.lineTo(L[2].x, L[2].y); ctx.stroke();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(L[2].x, L[2].y, 2.4 * s, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** a small diamond (the pips, the marks) */
  function diamond(ctx, x, y, r, fill, line) {
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.75, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.75, y); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.strokeStyle = line || INK; ctx.lineWidth = 2; ctx.stroke();
  }
  /** over the fight: her four pips, and the mark she's left on the foe */
  function overlay(ctx, f) {
    if (!f.m || f.state === 'ko' || (f.kv && f.kv.hide)) return;
    const T = td(f), J = f.pup.J, t = f.m.t || 0;
    ctx.save();
    const y = J.head.y - 26, full = pipN(T) === 4;
    for (let i = 0; i < 4; i++) {
      const k = ORDER[i], x = J.head.x + (i - 1.5) * 13, lit = T.pips[k];
      const bob = full ? Math.sin(t * 10 + i) * 2 : 0;
      ctx.globalAlpha = lit ? 1 : 0.45;
      diamond(ctx, x, y + bob, lit ? 6 : 4.5, lit ? EL[k].hex : '#f6f3ec', INK);
    }
    const M = T.mark, o = M && M.o;
    if (o && o.state !== 'ko' && o.hp > 0 && !(o.kv && o.kv.hide)) {
      const c = o.center ? o.center() : { x: o.x, y: o.y - 70 };
      const hy = o.pup && o.pup.J && !o.B ? o.pup.J.head.y - 34 : c.y - 120;
      const hx = o.pup && o.pup.J && !o.B ? o.pup.J.head.x : c.x;
      const a = Math.min(1, M.t / 0.6);
      ctx.globalAlpha = a;
      const sp = t * 5;
      diamond(ctx, hx + Math.cos(sp) * 6, hy, 9, EL[M.k].hex, INK);
      ctx.strokeStyle = 'rgba(' + EL[M.k].rgb + ',' + 0.55 * a + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(o.x, (o.B ? 0 : o.y) - 2, 40, 7, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------------- icons ----------------
  const ICON = {
    flare: (ctx, s) => { ctx.beginPath(); ctx.moveTo(0.36 * s, 0); ctx.quadraticCurveTo(0.05 * s, -0.42 * s, -0.4 * s, -0.12 * s); ctx.quadraticCurveTo(-0.1 * s, 0, -0.4 * s, 0.14 * s); ctx.quadraticCurveTo(0.05 * s, 0.42 * s, 0.36 * s, 0); ctx.fill(); },
    frost: (ctx, s) => { for (let i = 0; i < 3; i++) { const x = (-0.3 + i * 0.3) * s, h = (0.3 + i * 0.12) * s; ctx.beginPath(); ctx.moveTo(x - 0.12 * s, 0.32 * s); ctx.lineTo(x, 0.32 * s - h * 1.6); ctx.lineTo(x + 0.12 * s, 0.32 * s); ctx.fill(); } },
    arc: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.1 * s, -0.45 * s); ctx.lineTo(0.22 * s, -0.45 * s); ctx.lineTo(0.02 * s, -0.06 * s); ctx.lineTo(0.26 * s, -0.06 * s); ctx.lineTo(-0.2 * s, 0.48 * s); ctx.lineTo(-0.04 * s, 0.06 * s); ctx.lineTo(-0.28 * s, 0.06 * s); ctx.closePath(); ctx.fill(); },
    bedrock: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.3 * s, 0.4 * s); ctx.lineTo(-0.24 * s, -0.3 * s); ctx.lineTo(0.02 * s, -0.44 * s); ctx.lineTo(0.26 * s, -0.26 * s); ctx.lineTo(0.32 * s, 0.4 * s); ctx.closePath(); ctx.fill(); },
    prism: (ctx, s) => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 0.12 * s, Math.sin(a) * 0.12 * s); ctx.lineTo(Math.cos(a + 0.35) * 0.44 * s, Math.sin(a + 0.35) * 0.44 * s); ctx.lineTo(Math.cos(a - 0.35) * 0.44 * s, Math.sin(a - 0.35) * 0.44 * s); ctx.closePath(); ctx.fill(); } },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'flare', name: 'Flare', cd: 2.4,
      desc: 'FIRE. Thrusts her fire arm and throws a quick fireball straight ahead. It sets the foe burning and leaves a FIRE mark. Her stance turns to fire.',
      icon: ICON.flare,
      ai: { range: [140, 800], w: 0.9, poke: true },
      start(f) { f.vx *= 0.3; f.face(); stance(f, 'fire'); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.1 ? K.palm0 : K.palm1, t < 0.1 ? 28 : 50);
        if (f.at(0.1)) {
          const J = f.pup.J, x = J.hF.x + f.facing * 10, y = J.hF.y;
          f.proj({
            x, y, vx: f.facing * 1180, vy: 0, r: 15, life: 1.0, dmg: 12, kb: [240, -140], stun: 0.36, burn: 1.6, element: 'fire', tet: 'fire', clashable: true,
            onUpdate(p, dt2) { if (Math.random() < dt2 * 50) FX.add({ type: 'fire', x: p.x - p.vx * 0.01, y: p.y + U.rand(-5, 5), vx: -p.vx * 0.1, vy: U.rand(-40, 40), life: 0.25, size: 14, size1: 3 }); },
            render(ctx, p) {
              ctx.fillStyle = '#f26a1b'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
              ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, TAU); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(p.x + U.sign(p.vx) * 3, p.y - 2, 7, 0, TAU); ctx.fill();
            },
            onDie(p, mm, why) { if (why !== 'hit') FX.fireBurst(p.x, p.y, 5, 160, 0.6); },
          });
          Au().play('fireball', 0.7);
        }
        return t >= 0.3;
      },
    },
    {
      id: 'frost', name: 'Frost Lance', cd: 4.2,
      desc: 'ICE. Slaps her ice hand on the floor, and a row of ice spikes bursts up toward the foe, the last one big enough to toss them. Chills, and leaves an ICE mark. Her stance turns to ice.',
      icon: ICON.frost,
      ai: { range: [80, 460], w: 0.9, ground: true },
      ground: true,
      start(f) { f.vx *= 0.2; f.face(); stance(f, 'ice'); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(t < 0.14 ? K.slam0 : K.slam1, t < 0.14 ? 26 : 60);
        if (f.at(0.16)) {
          m.addEnt(new Spikes(f, f.x + f.facing * 70, f.facing));
          FX.iceBurst(f.pup.J.hB.x, 0, 5, 200, 0.6); FX.dust(f.x + f.facing * 40, 0, 4);
          Au().play('ice', 0.8);
        }
        return t >= 0.48;
      },
    },
    {
      id: 'arc', name: 'Arc Step', cd: 4.6,
      desc: 'VOLT. She turns into a bolt of lightning and strikes through the foe, coming out the other side. Shocks, and leaves a VOLT mark. Works in the air. Her stance turns to volt.',
      icon: ICON.arc,
      ai: { range: [100, 440], w: 0.9 },
      start(f) { f.face(); f.vx = 0; stance(f, 'volt'); },
      update(f, t, dt, m) {
        const d = f.d;
        if (t < 0.09) {
          f.vx = 0; if (!f.onGround) f.vy = Math.min(f.vy, 0) * 0.5;
          f.pose(K.crouch, 30);
          if (f.at(0.02)) { Au().play('crackle', 0.7); for (let i = 0; i < 2; i++) FX.arc(f.x + U.rand(-20, 20), f.y - U.rand(20, 110), f.x + U.rand(-30, 30), f.y - U.rand(20, 110), { life: 0.1, w: 2.5, color: EL.volt.rgb }); }
          return false;
        }
        if (!d.go) {
          d.go = true;
          d.x0 = f.x; d.y0 = f.y;
          d.x1 = U.clamp(f.x + f.facing * 450, 50, m.arena.width - 50);
          d.box = { x: f.x, y: f.y - 60 };
          d.hb = f.hitbox({ attach: d.box, flip: false, ox: 0, oy: 0, hw: 34, hh: 58, life: 0.12, dmg: 13, kb: [300, -420], kbDir: f.facing, shock: 1.6, stun: 0.42, element: 'lightning', tet: 'volt' });
          Au().play('zap', 1); Au().play('teleport', 0.4);
        }
        if (t < 0.17) {
          const u = U.clamp((t - 0.09) / 0.08, 0, 1);
          f.x = U.lerp(d.x0, d.x1, U.ease.out(u)); f.vx = 0; f.vy = 0; f.y = d.y0;
          f.inv = Math.max(f.inv, 0.08);
          d.box.x = (d.x0 + f.x) / 2; d.box.y = f.y - 60;
          if (d.hb) d.hb.hw = Math.abs(f.x - d.x0) / 2 + 34;
          f.pose(K.bolt, 60);
          f.ghost(0.12);
          return false;
        }
        if (!d.arced) {
          d.arced = true;
          for (let i = 0; i < 3; i++) FX.arc(d.x0, d.y0 - 40 - i * 25, d.x1, d.y0 - 40 - i * 25, { life: 0.28, w: 6 - i * 1.5, color: i ? EL.volt.rgb : '255,255,255', branch: 2 });
          FX.boltBurst(d.x1, d.y0 - 60, 8, 360, 0.8);
          f.face();
        }
        f.pose(K.land, 20);
        return t >= 0.32;
      },
      cancel(f) { if (f.d && f.d.hb) f.d.hb.dead = true; },
    },
    {
      id: 'bedrock', name: 'Bedrock', cd: 6,
      desc: 'EARTH. Lifts her stone leg (nothing knocks her out of it) and stamps: a crack runs to the foe, and a pillar of stone erupts under them. Breaks a guard, makes them heavy, and leaves an EARTH mark. Her stance turns to earth.',
      icon: ICON.bedrock,
      ai: { range: [0, 520], w: 0.85, ground: true },
      ground: true,
      start(f) { f.vx *= 0.2; f.face(); stance(f, 'earth'); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.armor = t < 0.3 ? 1 : 0;
        f.pose(t < 0.28 ? K.stomp0 : K.stomp1, t < 0.28 ? 18 : 70);
        if (t < 0.24) { const o = f.opp; f.d.tx = U.clamp(o ? o.x : f.x + f.facing * 300, f.x - 520, f.x + 520); }
        if (f.at(0.3)) {
          const tx = U.clamp(f.d.tx, 60, m.arena.width - 60);
          m.addEnt(new Pillar(f, f.x + f.facing * 20, Math.abs(tx - f.x) < 50 ? f.x + f.facing * 70 : tx));
          FX.dust(f.x, 0, 10); m.cam.shake(5); Au().play('quake', 0.6);
        }
        return t >= 0.56;
      },
      cancel(f) { f.armor = 0; },
    },
    {
      id: 'prism', name: 'Prism Burst', cd: 7,
      desc: 'ALL FOUR. Spends every lit pip on one beam: the more pips, the harder and wider it hits, and every lit element rides along. With all four lit it can\'t be blocked and sends them flying. (A pip lights when an element LANDS.)',
      icon: ICON.prism,
      ai: { range: [80, 640], w: 0.7 },
      start(f) {
        f.vx *= 0.2; f.face();
        const T = td(f), lit = Object.assign({}, T.pips);
        f.d.n = pipN(T); f.d.lit = lit;
        for (const k of ORDER) T.pips[k] = 0;
        if (f.d.n === 4) say(f.x, f.y - 200, 'ALL FOUR!', '#ffffff', 34);
      },
      update(f, t, dt, m) {
        const d = f.d, n = d.n;
        f.vx = U.damp(f.vx, 0, 12, dt); if (!f.onGround) f.vy = Math.min(f.vy, 120);
        f.pose(t < 0.22 ? K.prism0 : K.prism1, t < 0.22 ? 20 : 60);
        const J = f.pup.J;
        if (t < 0.22) {
          // the lit elements gather in her hands
          for (const k of ORDER) if (d.lit[k] && Math.random() < dt * 30) {
            const a = Math.random() * TAU;
            FX.add({ type: 'glow', x: J.hF.x + Math.cos(a) * 60, y: J.hF.y + Math.sin(a) * 60, vx: -Math.cos(a) * 280, vy: -Math.sin(a) * 280, life: 0.2, size: 12, size1: 2, color: EL[k].rgb });
          }
          if (f.at(0.02)) Au().play('charge', 0.5);
          return false;
        }
        if (f.at(0.22)) {
          const len = 520 + n * 45, x = (J.hF.x + J.hB.x) / 2 + f.facing * 6, y = (J.hF.y + J.hB.y) / 2;
          d.beam = { x, y, dir: f.facing, len, n, lit: d.lit };
          m.addEnt(new Beam(f, d));
          const h = { attach: null, flip: false, x: x + f.facing * len / 2, y, hw: len / 2, hh: 22 + n * 5, life: 0.1, dmg: 6 + n * 6, kbDir: f.facing, stun: 0.4, element: 'tetra' };
          if (n >= 4) Object.assign(h, { unblockable: true, launch: true, heavy: true, kb: [560, -720], spin: 5 });
          else Object.assign(h, { kb: [220 + n * 60, -140 - n * 60], launch: n >= 3 });
          if (d.lit.fire) h.burn = 1.6;
          if (d.lit.ice) h.chill = 1.6;
          if (d.lit.volt) h.shock = 1.6;
          if (d.lit.earth) h.crush = 1.2;
          f.hitbox(h);
          Au().play('laser', 0.7 + n * 0.1); if (n >= 4) { Au().play('boom', 0.6); m.cam.shake(8); m.flash(W_RGB, 0.2); }
        }
        return t >= 0.5;
      },
      cancel(f) { if (f.d) f.d.beamOff = true; },
    },
  ];

  // ---------------- ultimate: FOUR CORNERS ----------------
  /** the four who came before her, as ghosts in their own colours */
  function ghostPups() {
    return ORDER.map((k) => {
      const def = SL.Roster.find((d) => d.id === EL[k].hero);
      if (!def) return null;
      const p = new SL.Puppet(def, 1);
      p.snap((def.poses && def.poses.idle) || K.idle);
      return { k, p, a: 0, x: 0, y: 0, f: 1 };
    }).filter(Boolean);
  }
  function drawGhost(ctx, g) {
    if (g.a <= 0.01) return;
    SL.drawSil(ctx, g.p.J, EL[g.k].hex, 16, g.a * 0.25, false);
    g.p.draw(ctx, { sil: EL[g.k].hex, alpha: g.a * 0.85 });
  }
  class Corners {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.dead = false; this.fade = 0; }
    update(dt, m) { if (m.cine !== this.c) { this.fade += dt; if (this.fade > 0.3) this.dead = true; } }
    draw(ctx) {
      const d = this.c.d;
      if (!d) return;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - this.fade / 0.3);
      // the square they stand on
      if (d.sq > 0) {
        ctx.strokeStyle = 'rgba(246,243,236,' + 0.5 * d.sq + ')'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]);
        ctx.strokeRect(d.ox - 230, -340, 460, 340);
        ctx.setLineDash([]);
      }
      for (const g of d.gh) drawGhost(ctx, g);
      if (d.beam) {
        const B = d.beam, k = B.k;
        ctx.save(); ctx.translate(B.x, B.y); ctx.scale(B.dir, 1);
        for (let i = 0; i < 4; i++) {
          ctx.globalAlpha = k * 0.9;
          ctx.strokeStyle = EL[ORDER[i]].hex; ctx.lineWidth = 10;
          ctx.beginPath();
          for (let x = 0; x <= B.len; x += 24) { const y = Math.sin(x * 0.02 + this.c.t * 34 + i * 1.57) * 34 * k; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
          ctx.stroke();
        }
        ctx.globalAlpha = k; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, -24 * k); ctx.lineTo(B.len, -16 * k); ctx.lineTo(B.len + 20, 0); ctx.lineTo(B.len, 16 * k); ctx.lineTo(0, 24 * k); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  }
  const STRIKE = [
    // who strikes, when, from which corner (x side, airborne?)
    { k: 'fire', t: 0.75, cx: -1, up: false },
    { k: 'ice', t: 1.15, cx: 1, up: false },
    { k: 'volt', t: 1.55, cx: -1, up: true },
    { k: 'earth', t: 1.95, cx: 1, up: true },
  ];
  const ultimate = {
    name: 'Four Corners',
    kanji: '四方',
    desc: 'She calls the four who came before her. Fire, ice, lightning and stone appear at the four corners around the foe and strike one by one, then fly back into her, and she fires all four at once as one white beam. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { for (let i = 0; i < 4; i++) { const x = (i % 2 ? 0.22 : -0.22) * s, y = (i < 2 ? -0.22 : 0.22) * s; ctx.beginPath(); ctx.moveTo(x, y - 0.17 * s); ctx.lineTo(x + 0.13 * s, y); ctx.lineTo(x, y + 0.17 * s); ctx.lineTo(x - 0.13 * s, y); ctx.closePath(); ctx.fill(); } },
    start(c, m) {
      const f = c.f, o = c.o, W2 = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const ox = U.clamp(o.x, 420, W2 - 420);
      c.d = { dir, ox, gh: ghostPups(), sq: 0, beam: null };
      for (const g of c.d.gh) { const S = STRIKE[ORDER.indexOf(g.k)]; g.x = ox + S.cx * 230; g.y = S.up ? -300 : 0; g.f = -S.cx; }
      m.addEnt(new Corners(c));
      stance(f, 'fire');
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, boss = o.def && o.def.boss;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      m.gradeT.dark = 0.45;
      o.facing = -dir;
      o.x = U.damp(o.x, d.ox, 6, dt);
      if (!boss) o.y = U.damp(o.y, t > 0.5 && t < 2.6 ? -70 : 0, 6, dt);
      const ghost = (g, pose, x, y, kk) => { g.p.set(pose, kk || 20); g.p.place(x, y, g.f, y >= -2); g.p.update(dt); g.x = x; g.y = y; };
      // ---- she calls them: four lights fly to the corners ----
      if (t < 0.7) {
        f.x = U.damp(f.x, d.ox - dir * 380, 6, dt); f.facing = dir; f.y = 0;
        f.pose(t < 0.25 ? K.charge : K.spread, 18);
        o.pup.set(PO.hurt, 20);
        if (cross(0.25)) { Au().play('chime', 0.9); say(f.x, -230, 'All four corners!', '#ffffff', 28); }
        d.sq = U.clamp((t - 0.25) / 0.3, 0, 1);
        for (const g of d.gh) {
          const S = STRIKE[ORDER.indexOf(g.k)];
          g.a = U.clamp((t - 0.3) / 0.3, 0, 1);
          ghost(g, (g.p.def.poses && g.p.def.poses.idle) || K.idle, d.ox + S.cx * 230, S.up ? -300 : 0);
          if (cross(0.3)) { const J = f.pup.J; FX.add({ type: 'glow', x: J.head.x, y: J.head.y, vx: (g.x - J.head.x) * 3.2, vy: (g.y - 120 - J.head.y) * 3.2, drag: 3, life: 0.35, size: 26, size1: 8, color: EL[g.k].rgb }); }
        }
        m.focus = { x: d.ox - dir * 120, y: -180, z: 0.78, k: 4 };
        return false;
      }
      // ---- one by one, each corner strikes ----
      if (t < 2.4) {
        f.pose(K.spread, 14);
        o.pup.set(Math.floor(t * 5) % 2 ? PO.hurt : PO.hurt2 || PO.hurt, 20);
        for (const g of d.gh) {
          const S = STRIKE[ORDER.indexOf(g.k)], hx = d.ox + S.cx * 230, hy = S.up ? -300 : 0;
          const u = (t - S.t + 0.15) / 0.15, back = (t - S.t - 0.12) / 0.2;
          if (u < 0) { ghost(g, (g.p.def.poses && g.p.def.poses.idle) || K.idle, hx, hy); continue; }
          if (u < 1) { ghost(g, S.up ? K.airB : K.jab1, U.lerp(hx, o.x + S.cx * 60, U.ease.in(u)), U.lerp(hy, S.up ? -150 : 0, u), 40); continue; }
          if (back < 1) { ghost(g, S.up ? K.airB : K.cross1, U.lerp(o.x + S.cx * 60, hx, U.ease.out(U.clamp(back, 0, 1))), U.lerp(S.up ? -150 : 0, hy, U.clamp(back, 0, 1)), 30); }
          else ghost(g, K.idle2, hx, hy, 10);
          g.a = Math.max(0.45, g.a - dt * 1.5);
        }
        for (const S of STRIKE) {
          if (!cross(S.t)) continue;
          const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
          m.ultHit(c, 18, { stop: 0.05, shake: 8, sfx: S.k === 'fire' ? 'fire' : S.k === 'ice' ? 'freeze' : S.k === 'volt' ? 'thunder' : 'rock', power: 0.7 });
          burst(S.k, c0.x, c0.y, 1.4);
          say(c0.x, c0.y - 130 - ORDER.indexOf(S.k) * 6, EL[S.k].name + '!', EL[S.k].hex, 34);
          stance(f, S.k);
          if (!boss) {
            if (S.k === 'ice') o.iced = true;
            if (S.k === 'volt') { o.iced = false; FX.iceBurst(c0.x, c0.y, 10, 300, 1); for (let i = 0; i < 3; i++) FX.arc(c0.x + U.rand(-40, 40), -700, c0.x, c0.y, { life: 0.25, w: 5, color: EL.volt.rgb, branch: 2 }); }
            if (S.k === 'earth') o.stoned = true;
          }
          if (S.k === 'fire') { o.burn = Math.max(o.burn || 0, 1.5); FX.ring(c0.x, c0.y, { r0: 10, r1: 160, life: 0.3, color: EL.fire.rgb, w: 10 }); }
        }
        m.focus = { x: d.ox - dir * 60, y: -170, z: 0.8, k: 4 };
        return false;
      }
      // ---- they fly back into her; she glows white ----
      if (t < 3.0) {
        const u = U.clamp((t - 2.4) / 0.4, 0, 1);
        const J = f.pup.J;
        for (const g of d.gh) {
          const S = STRIKE[ORDER.indexOf(g.k)];
          ghost(g, K.float, U.lerp(d.ox + S.cx * 230, J.head.x, U.ease.in(u)), U.lerp(S.up ? -300 : 0, f.y, U.ease.in(u)), 20);
          g.a = (1 - u) * 0.85;
        }
        d.sq = 1 - u;
        if (cross(2.75)) { Au().play('charge', 1); m.flash(W_RGB, 0.25); }
        f.pose(t < 2.75 ? K.spread : K.prism0, 18);
        f.pup.flash = t > 2.75 ? 0.05 : 0;
        if (Math.random() < dt * 40) { const k = U.pick(ORDER); FX.add({ type: 'glow', x: f.x + U.rand(-60, 60), y: f.y - U.rand(20, 150), vx: 0, vy: -80, life: 0.3, size: 16, size1: 2, color: EL[k].rgb }); }
        m.focus = { x: (f.x + o.x) / 2, y: -150, z: 0.85, k: 4 };
        return false;
      }
      // ---- all four, as one ----
      if (d.done === undefined) {
        f.pose(K.prism1, 60);
        const J = f.pup.J;
        const x = (J.hF.x + J.hB.x) / 2, y = (J.hF.y + J.hB.y) / 2;
        d.beam = { x, y, dir, len: Math.abs(o.x - x) + 260, k: U.clamp((t - 3.0) / 0.06, 0, 1) };
        if (cross(3.0)) { Au().play('laser', 1.2); Au().play('boom', 0.8); m.flash('255,255,255', 0.5); say(f.x, -250, 'FOUR CORNERS!', '#ffffff', 40); }
        if (t >= 3.18) {
          d.done = t;
          o.iced = false; o.stoned = false;
          const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
          for (const k of ORDER) burst(k, c0.x, c0.y, 1.2);
          m.ultFinish(c, 106, dir * 900, -760);
        }
        m.focus = { x: (f.x + o.x) / 2, y: -140, z: 0.85, k: 6 };
        return false;
      }
      const u = t - d.done;
      if (d.beam) { d.beam.k = Math.max(0, 1 - u / 0.3); if (d.beam.k <= 0) d.beam = null; }
      f.pose(u < 0.3 ? K.prism1 : K.victory, 12);
      return u > 0.7;
    },
  };

  // ---------------- basic combo (it carries her stance) ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 110, trail: 'handF', trailT: [0.04, 0.12],
      keys: [[0, K.jab0], [0.07, K.jab1, U.ease.out], [0.16, K.jab1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 66, oy: -70, hw: 48, hh: 32, dmg: 10, kb: [170, -30], stun: 0.32 }],
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 120, trail: 'handB', trailT: [0.04, 0.16],
      keys: [[0, K.cross0], [0.09, K.cross1, U.ease.out], [0.2, K.cross1], [0.3, K.idle]],
      hits: [{ t: 0.09, life: 0.08, ox: 68, oy: -72, hw: 52, hh: 36, dmg: 12, kb: [200, -60], stun: 0.34 }],
    },
    {
      dur: 0.46, cancel: 0.3, lunge: 150, trail: 'footF', trailT: [0.14, 0.26],
      keys: [[0, K.kick0], [0.14, K.kick0], [0.2, K.kick1, U.ease.out], [0.36, K.kick1], [0.46, K.idle]],
      hits: [{ t: 0.19, life: 0.1, ox: 86, oy: -60, hw: 60, hh: 44, dmg: 20, kb: [320, -760], launch: true, heavy: true }],
      fx(f) { if (f.at(0.19)) { const T = td(f); const J = f.pup.J; burst(T.st, J.fF.x, J.fF.y, 0.6); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.8, trail: 'feet', trailT: [0.06, 0.26],
    keys: [[0, K.airA], [0.12, K.airA], [0.18, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.16, life: 0.12, ox: 50, oy: -20, hw: 58, hh: 48, dmg: 18, kb: [240, 160], stun: 0.4 }],
  };

  // ---------------- CPU game plan: hunt for reactions ----------------
  function think(ai, f, o, c) {
    const T = td(f), r = Math.random(), dist = c.dist, dy = c.dy || 0;
    const grounded = o.onGround !== false && dy > -60;
    const mk = T.mark && T.mark.o === o && T.rcd <= 0 ? T.mark.k : null;
    const n = pipN(T);
    if (n >= 3 && dist < 600 && Math.abs(dy) < 120 && ai.ok(PRISM) && r < 0.6) { ai.press('ab', PRISM); return true; }
    if (o.state === 'block' && dist < 480 && ai.ok(BEDROCK) && r < 0.6) { ai.press('ab', BEDROCK); return true; }
    const opts = [];
    if (ai.ok(FLARE) && dist > 130 && dist < 800 && Math.abs(dy) < 120) opts.push([FLARE, 'fire']);
    if (ai.ok(FROST) && dist > 60 && dist < 450 && grounded && f.onGround) opts.push([FROST, 'ice']);
    if (ai.ok(ARC) && dist > 110 && dist < 430 && Math.abs(dy) < 100) opts.push([ARC, 'volt']);
    if (ai.ok(BEDROCK) && dist < 520 && grounded && f.onGround) opts.push([BEDROCK, 'earth']);
    if (mk) {
      // a mark is waiting: answer it with a different element
      const good = opts.filter((x) => x[1] !== mk);
      if (good.length && r < 0.75) { ai.press('ab', U.pick(good)[0]); return true; }
    } else if (opts.length && r < 0.32) {
      // nothing marked yet: open with something that sets one up, preferring an element she hasn't lit
      const fresh = opts.filter((x) => !T.pips[x[1]]);
      ai.press('ab', U.pick(fresh.length ? fresh : opts)[0]);
      return true;
    }
    return false;
  }

  const introKeys = [[0, K.idle], [0.3, K.charge], [0.75, K.spread], [1.3, K.cutin], [1.8, K.idle]];

  const TETRA = {
    id: 'tetra',
    name: 'TETRA',
    title: 'The Fourfold',
    kanji: '四',
    element: 'tetra',
    elementRGB: W_RGB,
    ghostColor: 'rgb(246,243,236)',
    trailRGB: '246,243,236',
    bio: 'Every child in the valley grew up watching the four of them fight: Flaris, Cryonyx, Volt and Grudu. She learned all four styles at once, one in each limb, and never picked a favourite. Now she fights like all of them together, and she has found out what happens where two elements meet.',
    unlock: {
      hint: 'Win a HARD play-mode tournament as each of the four elements: Flaris, Cryonyx, Volt and Grudu.',
      tease: 'Fire, ice, lightning and stone are waiting for someone who has mastered all four...',
      progress: () => ORDER.filter((k) => SL.Skins.hard(EL[k].hero)).length + '/4 done',
      when: (ev) => ev.type === 'tourney' && ev.level === 'hard' && !ev.chaos && !!ev.you && ev.champion === ev.you &&
        ORDER.every((k) => EL[k].hero === ev.champion || SL.Skins.hard(EL[k].hero)) && ORDER.some((k) => EL[k].hero === ev.champion),
    },
    style: {
      color: WHITE, colorBack: WHITE_B, glowRGB: W_RGB, width: 5.4,
      parts: { armF: EL.fire.hex, armB: EL.ice.hex, legF: EL.volt.hex, legB: EL.earth.hex, torso: WHITE, head: WHITE },
    },
    colors: { main: '#8a6fd1', light: '#f6f3ec', dark: '#2a2633' },
    stats: { hp: 1070, speed: 610, jump: 1150 },
    dash: { speed: 1550, dur: 0.17, cd: 0.5, air: 1 },
    ai: { range: [60, 260], abilityRate: 0.9, retreat: 0.25, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back, hair, front },
    overlay,
    onDealHit(f, o, h) {
      if (h.react) return;
      const T = td(f);
      let k = h.tet;
      if (k) T.pips[k] = 1;
      else if (f.state === 'attack') {
        // a basic blow carries a little of her stance
        k = T.st;
        if (k === 'fire') o.burn = Math.max(o.burn || 0, 0.8);
        else if (k === 'ice') o.chill = Math.max(o.chill || 0, 0.8);
        else if (k === 'volt') o.shock = Math.max(o.shock || 0, 0.8);
      }
      if (!k) return;
      const M = T.mark;
      if (M && M.o === o && M.k !== k && T.rcd <= 0) { T.q.push({ o, a: M.k, b: k }); T.mark = null; T.rcd = 0.8; }
      else T.mark = { o, k, t: 4.5 };
    },
    ambient(f, dt) {
      f.dmgMult = KIT;
      const T = td(f), m = f.m;
      f.pup.fx.st = T.st;
      T.rcd = Math.max(0, T.rcd - dt);
      if (T.mark) { T.mark.t -= dt; const o = T.mark.o; if (T.mark.t <= 0 || !o || o.hp <= 0 || o.state === 'ko') T.mark = null; }
      while (T.q.length) { const r = T.q.shift(); react(f, r.o, r.a, r.b, m); }
      // the stance limb sheds its element
      if (Math.random() < dt * 6 && f.state !== 'ko') {
        const J = f.pup.J, st = T.st, L = st === 'fire' ? J.hF : st === 'ice' ? J.hB : st === 'volt' ? J.fF : J.fB;
        FX.add({ type: 'glow', x: L.x, y: L.y, vx: U.rand(-30, 30), vy: -60, life: 0.35, size: 10, size1: 1, color: EL[st].rgb });
      }
    },
    dashFx(f) { const T = td(f); motes(T.st, f.x, f.y - 50, 3, 120); },
    jumpFx(f) { SL.Elements.tetra.jump(f.x, f.y); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      const T = td(f);
      const k = ORDER[Math.min(3, Math.floor(t / 0.35))];
      if (t < 1.4) { T.st = k; f.pup.fx.st = k; }
      if (f.at(0.05) || f.at(0.4) || f.at(0.75) || f.at(1.1)) { const J = f.pup.J; burst(T.st, J.head.x, J.head.y - 20, 0.5); }
      if (f.at(1.35)) { Au().play('chime', 0.7); T.st = 'fire'; f.pup.fx.st = 'fire'; }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 1.0 ? K.spread : K.victory);
      const T = td(f);
      T.st = ORDER[Math.floor(t * 3) % 4]; f.pup.fx.st = T.st;
      if (f.at(0.1)) Au().play('chime', 0.6);
    },
  };

  SL.Roster.push(TETRA);
  SL.TetraKit = { K, EL, ORDER, burst, motes, ghostPups, drawGhost, diamond, W_RGB, WHITE };
})();
