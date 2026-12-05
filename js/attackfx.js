/* Stick Legends — basic-attack VFX: what each element sheds from a swing, the wind-up glint, the impact and the guard spark */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX;

  const rgbOf = (el) => (SL.Elements[el] && SL.Elements[el].rgb) || '255,255,255';
  /** impact colours that differ from the element's own (Shin's ki lands as a splash of ink) */
  const IMPACT = { ki: '28,27,31' };

  /**
   * element flavour thrown off a swing's leading edge. (x, y) is the tip, (vx, vy) its velocity,
   * c the fighter's trail colour. Called a few times a frame while the limb is moving fast
   */
  const SHED = {
    fire(x, y, vx, vy) {
      FX.add({ type: 'fire', x, y, vx: vx * 0.12 + U.rand(-30, 30), vy: vy * 0.12 - U.rand(60, 140), ay: -260, drag: 3, life: U.rand(0.22, 0.4), size: U.rand(10, 18), size1: 2 });
      if (Math.random() < 0.35) FX.add({ type: 'ember', x, y, vx: vx * 0.3 + U.rand(-80, 80), vy: vy * 0.3 - U.rand(40, 160), drag: 2, ay: -80, life: U.rand(0.3, 0.6), size: U.rand(2, 3.5), color: '255,190,60' });
    },
    ice(x, y, vx, vy) {
      FX.add({ type: 'frost', x, y, vx: vx * 0.1, vy: vy * 0.1, drag: 3, life: U.rand(0.25, 0.45), size: U.rand(8, 14), size1: 2 });
      if (Math.random() < 0.3) FX.add({ type: 'flare', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), rot: Math.random(), life: 0.26, size: U.rand(9, 14), color: '140,205,250', add: false });
      if (Math.random() < 0.2) FX.add({ type: 'shard', x, y, vx: vx * 0.25 + U.rand(-60, 60), vy: vy * 0.25 - 80, ay: 1400, life: 0.45, size: U.rand(3, 6), rot: Math.random() * 6, vr: U.rand(-12, 12), add: false, floor: 0, fill: '#d6eefc' });
    },
    lightning(x, y, vx, vy) {
      FX.add({ type: 'zap', x, y, rot: Math.random() * 6.3, len: U.rand(14, 28), life: U.rand(0.05, 0.09), size: 2.6, color: Math.random() < 0.35 ? '255,255,255' : '255,214,40' });
      if (Math.random() < 0.4) FX.add({ type: 'spark', x, y, vx: vx * 0.3 + U.rand(-200, 200), vy: vy * 0.3 + U.rand(-200, 200), drag: 5, life: 0.18, size: 3, color: '255,236,120', len: 1.2 });
    },
    earth(x, y, vx, vy) {
      if (Math.random() < 0.55) FX.add({ type: 'rock', x, y, vx: vx * 0.25 + U.rand(-60, 60), vy: vy * 0.2 - U.rand(60, 180), ay: 1800, life: U.rand(0.35, 0.6), size: U.rand(2, 4.5), rot: Math.random() * 6, vr: U.rand(-12, 12), add: false, floor: 0, fill: Math.random() < 0.5 ? '#8a6a48' : '#6b5038', color: '28,27,31' });
      FX.add({ type: 'smoke', x, y, vx: vx * 0.08, vy: vy * 0.08 - 20, drag: 3, life: U.rand(0.3, 0.5), size: 6, size1: U.rand(16, 24), color: '176,150,118', add: false, alpha: 0.4 });
    },
    sound(x, y, vx, vy) {
      if (Math.random() < 0.5) FX.add({ type: 'arcwave', x, y, rot: Math.atan2(vy, vx), len: 1.4, size: 6, size1: U.rand(22, 34), life: 0.22, color: '255,95,176', add: false });
      if (Math.random() < 0.12) FX.add({ type: 'note', x, y, vx: vx * 0.15 + U.rand(-40, 40), vy: -U.rand(60, 140), drag: 2, life: 0.6, size: 6, color: '255,95,176', add: false });
    },
    blade(x, y, vx, vy, c) {
      const sp = Math.hypot(vx, vy) || 1;
      FX.add({ type: 'streak', x, y, vx: (vx / sp) * 380, vy: (vy / sp) * 380, drag: 6, life: 0.16, size: 1.8, len: U.rand(24, 44), color: Math.random() < 0.5 ? '255,255,255' : c, fill: true, add: false });
      if (Math.random() < 0.15) FX.add({ type: 'flare', x, y, rot: Math.random(), life: 0.18, size: 12, color: c, add: false });
    },
    luck(x, y, vx, vy) {
      FX.add({ type: 'mote', x, y, vx: vx * 0.15 + U.rand(-50, 50), vy: vy * 0.15 - U.rand(20, 90), ay: 300, drag: 2, life: U.rand(0.35, 0.6), size: U.rand(3, 5), rot: Math.random() * 6, vr: U.rand(-14, 14), color: '255,208,72', add: false });
      if (Math.random() < 0.25) FX.add({ type: 'flare', x, y, rot: Math.random(), life: 0.22, size: 12, color: '255,208,72', add: false });
    },
    spirit(x, y, vx, vy) {
      FX.add({ type: 'mote', x, y, vx: vx * 0.08 + U.rand(-30, 30), vy: vy * 0.08 - U.rand(40, 110), drag: 2, life: U.rand(0.35, 0.6), size: U.rand(2.5, 4.5), rot: Math.random() * 6, vr: U.rand(-6, 6), color: '200,220,255', add: false });
      if (Math.random() < 0.4) FX.add({ type: 'hot', x, y, vx: vx * 0.1, vy: vy * 0.1 - 40, drag: 3, life: 0.3, size: U.rand(8, 14), size1: 2, color: '150,190,255' });
    },
    sand(x, y, vx, vy) {
      for (let i = 0; i < 2; i++) FX.add({ type: 'ember', x: x + U.rand(-6, 6), y: y + U.rand(-6, 6), vx: vx * 0.3 + U.rand(-90, 90), vy: vy * 0.25 - U.rand(20, 120), ay: 900, drag: 1.5, life: U.rand(0.3, 0.55), size: U.rand(1.6, 3), color: Math.random() < 0.5 ? '214,178,104' : '170,132,70', add: false });
    },
    bone(x, y, vx, vy) {
      FX.add({ type: 'rock', x, y, vx: vx * 0.25 + U.rand(-60, 60), vy: vy * 0.2 - U.rand(40, 140), ay: 1500, life: U.rand(0.3, 0.5), size: U.rand(2, 3.5), rot: Math.random() * 6, vr: U.rand(-14, 14), add: false, floor: 0, fill: '#efe6d2', color: '28,27,31' });
    },
    gravity(x, y, vx, vy, c) {
      // specks that curl around the swing as if caught in a little well
      const a = Math.random() * Math.PI * 2;
      FX.add({ type: 'mote', x: x + Math.cos(a) * 18, y: y + Math.sin(a) * 18, vx: -Math.sin(a) * 160 + vx * 0.1, vy: Math.cos(a) * 160 + vy * 0.1, ax: -Math.cos(a) * 500, ay: -Math.sin(a) * 500, life: U.rand(0.3, 0.5), size: U.rand(2.5, 4), rot: a, vr: 10, color: c, add: false });
    },
    gun(x, y, vx, vy) {
      FX.add({ type: 'spark', x, y, vx: vx * 0.3 + U.rand(-160, 160), vy: vy * 0.3 + U.rand(-160, 60), ay: 700, drag: 3, life: 0.2, size: 2.6, color: '255,214,80', len: 1.2 });
    },
    ki(x, y, vx, vy) {
      // flicks of ink off a brush
      FX.add({ type: 'ember', x, y, vx: vx * 0.35 + U.rand(-60, 60), vy: vy * 0.3 - U.rand(0, 80), ay: 1000, drag: 1.5, life: U.rand(0.3, 0.5), size: U.rand(2, 4), color: '28,27,31', add: false });
    },
    crimson(x, y, vx, vy) {
      FX.add({ type: 'petal', x, y, vx: vx * 0.15 + U.rand(-60, 60), vy: vy * 0.15 - U.rand(20, 80), ay: 160, drag: 2, life: U.rand(0.4, 0.7), size: U.rand(3.5, 5.5), rot: Math.random() * 6, vr: U.rand(-8, 8), color: Math.random() < 0.6 ? '196,24,64' : '28,27,31', add: false });
    },
  };

  SL.AtkFX = {
    SHED,
    /** each frame of a swing: shed the element's flavour off the smear's leading edge */
    shed(f, dt, pup) {
      const fn = SHED[f.def.element];
      if (!fn || SL.FX.quality < 0.5) return;
      const c = f.def.trailRGB || f.def.elementRGB || rgbOf(f.def.element);
      for (const tr of [(pup || f.pup).trailA, (pup || f.pup).trailB]) {
        const P = tr.pts, n = P.length;
        if (n < 2) continue;
        const a = P[n - 2], b = P[n - 1];
        if (b.t > 0.02) continue;
        const vx = (b.bx - a.bx) / Math.max(dt, 1 / 120), vy = (b.by - a.by) / Math.max(dt, 1 / 120), sp = Math.hypot(vx, vy);
        if (sp < 260) continue;
        const k = Math.min(3, (sp * dt) / 26);
        for (let i = 0; i < k; i++) {
          const u = Math.random();
          fn(a.bx + (b.bx - a.bx) * u, a.by + (b.by - a.by) * u, vx, vy, c);
        }
      }
    },
    /** the moment a blow comes out: a few speed lines peel back off the striking limb (hit or miss) */
    whoosh(f) {
      const tr = f.pup.trailA, P = tr.pts, n = P.length;
      if (n < 2) return;
      const a = P[0], b = P[n - 1];
      let dx = b.bx - a.bx, dy = b.by - a.by;
      const L = Math.hypot(dx, dy);
      if (L < 12) return;
      dx /= L; dy /= L;
      const c = f.def.trailRGB || rgbOf(f.def.element);
      for (let i = 0; i < 3; i++) {
        const off = (i - 1) * 13 + U.rand(-3, 3), back = U.rand(10, 30);
        FX.add({ type: 'streak', x: b.bx - dx * back - dy * off, y: b.by - dy * back + dx * off, vx: -dx * 520, vy: -dy * 520, drag: 6, life: 0.13, size: U.rand(1.3, 2), len: U.rand(30, 56), color: i === 1 ? c : '28,27,31', fill: true, add: false });
      }
    },
    /** the last blow of the string: a glint on the limb about to throw it */
    windup(f) {
      const J = f.pup.J, c = f.def.trailRGB || rgbOf(f.def.element);
      const b = f.def.weapon || f.def.blade, x = b ? U.lerp(J.hF.x, J.tip.x, 0.7) : J.hF.x, y = b ? U.lerp(J.hF.y, J.tip.y, 0.7) : J.hF.y;
      FX.add({ type: 'flare', x, y, rot: 0.3, life: 0.2, size: 30, color: c, add: false });
    },
    /** a basic attack landing */
    hit(m, src, tgt, h, px, py, dmg) {
      const rgb = IMPACT[h.element] || rgbOf(h.element), dir = U.sign(tgt.x - src.x) || src.facing;
      const fin = !!(h.fin || h.launch);
      const power = U.clamp(dmg / 38, 0.75, 1.7);
      // the burst leans the way the blow sends them: launchers point up into the sky
      const kb = h.kb || [200, 0];
      const ang = Math.atan2(U.clamp(kb[1], -900, 600) * (fin ? 0.75 : 0.4), Math.abs(kb[0]) + 200);
      FX.impact(px, py, dir, rgb, power, { ang: dir > 0 ? ang : Math.PI - ang, fin, ground: tgt.onGround ? tgt.y : undefined });
      if (fin) m.cam.zoomPunch(0.035);
    },
    /** a basic attack caught on a guard */
    block(m, src, tgt, h, px, py) {
      FX.guardSpark(px, py, U.sign(tgt.x - src.x) || src.facing, tgt.def.elementRGB || rgbOf(tgt.def.element), U.clamp((h.dmg || 20) / 30, 0.8, 1.4));
    },
  };
})();
