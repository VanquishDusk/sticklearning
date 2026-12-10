/* =====================================================================
   FERN — The First Bloom (plant)
   For a hundred years nothing grew in the valley below Mount Kog. Then
   Grudu brought the river home, and the first thing to come up out of the
   mud was her. Spring green, a sprout on her head, one watering can.
   Gimmicks:
   - THE GARDEN: her seeds land in the floor and GROW on their own, a stage
     at a time: seed, sprout (trips whoever walks over it), bud (snaps at
     them), bloom (bursts and throws them sky-high, then goes back to seed).
   - WATERING: her can grows everything near her a stage at once, so she
     decides when the flowers go off.
   - VINES: she can yank a foe across the stage onto whatever is in flower,
     so her own garden finishes her combos for her.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 1.26;
  const GREEN = '#5aa83a', GREEN_B = '#46882c', LEAF = '#8fd15a', LEAF_D = '#3d7a26', PINK = '#f27aa8', TIN = '#8fa3b8', TIN_D = '#5f7286';
  const GREEN_RGB = '120,200,80', PINK_RGB = '242,122,168', WATER_RGB = '120,185,240', SOIL = '#7a5a3c';
  const MAX_PLANTS = 5, GROW_T = 2.4, PLANT_LIFE = 16;
  const STEM = [0, 22, 46, 70];

  // ---------------- poses ----------------
  const K = {
    idle: P(0.05, 0, 0.5, 0.9, 0.3, 0.6, 0.35, -0.35, -0.3, -0.15),
    toss0: P(-0.15, 0, -0.6, 0.4, 0.6, 0.8, 0.5, -0.5, -0.4, -0.2),
    toss1: P(0.3, -0.1, 2.1, 0.1, -0.3, 0.4, 0.7, -0.6, -0.6, -0.1),
    pour: P(0.3, 0.2, 1.5, -0.6, 0.3, 1.3, 0.5, -0.5, -0.45, -0.2),
    swing0: P(-0.1, -0.1, 2.6, 0.6, 0.3, 0.8, 0.45, -0.45, -0.4, -0.2),
    swing1: P(0.35, 0.05, 1.0, 0.1, 0.2, 0.9, 0.6, -0.5, -0.5, -0.15),
    back0: P(0.0, -0.1, -0.3, 0.6, 1.2, 1.2, 0.45, -0.45, -0.4, -0.2),
    back1: P(0.35, 0.0, 1.9, 0.1, 0.6, 1.2, 0.6, -0.5, -0.5, -0.15),
    raise: P(-0.15, -0.25, 3.0, 0.3, 2.8, 0.4, 0.45, -0.4, -0.4, -0.2),
    bonk: P(0.6, 0.2, 1.25, 0.1, 1.1, 0.2, 0.85, -0.85, -0.55, -0.15),
    lash: P(0.25, 0, 1.6, 0.0, 0.2, 0.6, 0.6, -0.5, -0.5, -0.2),
    yank: P(-0.25, -0.1, 1.3, 0.9, 0.5, 1.2, 0.3, -0.2, -0.7, -0.4),
    roots: P(0.05, -0.2, 2.4, 0.3, 2.4, 0.3, 0.75, -0.5, -0.75, -0.5),
    kneel: P(0.4, 0.3, 1.0, 0.6, 0.6, 0.8, 1.4, -1.5, 0.05, -1.65),
    airSpin: P(0.4, 0.2, 1.6, 0.2, 1.4, 0.2, 1.2, -1.6, 0.4, -1.2),
    sprout: P(0.8, 0.5, 0.4, 1.4, 0.3, 1.4, 1.6, -2.4, 1.4, -2.4),
    victory: P(-0.05, -0.25, 2.9, 0.2, 0.5, 1.4, 0.3, -0.2, -0.3, -0.15),
    cutin: P(-0.05, -0.2, 2.2, 0.4, 0.4, 1.2, 0.4, -0.4, -0.4, -0.2),
    charge: P(0.2, 0.1, 1.4, 1.0, 1.0, 1.2, 0.7, -0.9, -0.5, -0.5),
    portrait: P(0.05, 0, 0.7, 1.2, 0.3, 0.8, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- the element: plant (leaves and petals) ----------------
  function leaves(x, y, n, sp, pink) {
    for (let i = 0; i < n; i++) FX.add({ type: 'petal', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-sp, sp), vy: U.rand(-sp * 1.2, sp * 0.3), ay: 500, drag: 2.4, life: U.rand(0.5, 1.0), size: U.rand(3, 6), rot: Math.random() * 6, vr: U.rand(-12, 12), color: pink && Math.random() < 0.6 ? PINK_RGB : GREEN_RGB, add: false, alpha: 1 });
  }
  function drops(x, y, n, dir) {
    for (let i = 0; i < n; i++) FX.add({ type: 'petal', x: x + U.rand(-6, 6), y, vx: dir * U.rand(60, 240), vy: U.rand(-80, 120), ay: 1400, drag: 0.6, life: U.rand(0.35, 0.6), size: U.rand(2, 3.5), rot: Math.PI / 2, vr: 0, color: WATER_RGB, add: false, alpha: 0.9 });
  }
  SL.Elements.plant = {
    rgb: GREEN_RGB, card: 'mote', sfx: 'pluck',
    hit(x, y, p) { leaves(x, y, Math.round(3 + 5 * p), 160 + 160 * p, p > 0.7); },
    jump(x, y) { leaves(x, y - 4, 3, 90, false); },
    mote(x, y, vx, vy) { FX.add({ type: 'petal', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 2, life: 0.5, size: 3, rot: Math.random() * 6, vr: 8, color: GREEN_RGB, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.plant = function (x, y, vx, vy) {
    if (Math.random() < 0.3) FX.add({ type: 'petal', x, y, vx: vx * 0.12, vy: vy * 0.12, drag: 3, life: 0.4, size: 3, rot: Math.random() * 6, vr: 8, color: GREEN_RGB, add: false });
  };

  // ---------------- look: a sprout on her head, and a watering can ----------------
  function leaf(ctx, x, y, ang, L, w, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.5, -w, L, 0); ctx.quadraticCurveTo(L * 0.5, w, 0, 0); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  const sproutHair = (ctx, pup, J, alpha) => {
    const s = J.s, f = J.facing, hx = J.head.x, hy = J.head.y, R = 14 * s, sw = Math.sin((pup.t || 0) * 2.4) * 0.12;
    ctx.globalAlpha = alpha; ctx.lineCap = 'round';
    const tx = hx - J.up.x * 0, ty = hy - R;
    const ex = tx + f * 2 * s, ey = ty - 10 * s;
    ctx.strokeStyle = INK; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(tx, ty + 2 * s); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = LEAF_D; ctx.lineWidth = 2.4 * s; ctx.beginPath(); ctx.moveTo(tx, ty + 2 * s); ctx.lineTo(ex, ey); ctx.stroke();
    leaf(ctx, ex, ey, -Math.PI / 2 - 0.9 + sw, 15 * s, 6 * s, LEAF);
    leaf(ctx, ex, ey, -Math.PI / 2 + 0.9 + sw, 13 * s, 5 * s, LEAF);
    ctx.globalAlpha = 1;
  };
  function can(ctx, hand, elbow, s, f) {
    const a = Math.atan2(hand.y - elbow.y, hand.x - elbow.x) - Math.PI / 2;
    ctx.save(); ctx.translate(hand.x, hand.y); ctx.rotate(a * 0.55); ctx.scale(f, 1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // spout
    ctx.strokeStyle = INK; ctx.lineWidth = 6.5 * s;
    ctx.beginPath(); ctx.moveTo(8 * s, 16 * s); ctx.lineTo(25 * s, 2 * s); ctx.stroke();
    ctx.strokeStyle = TIN_D; ctx.lineWidth = 3.2 * s;
    ctx.beginPath(); ctx.moveTo(8 * s, 16 * s); ctx.lineTo(25 * s, 2 * s); ctx.stroke();
    ctx.fillStyle = TIN_D; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.ellipse(26 * s, 1 * s, 4 * s, 2.6 * s, -0.7, 0, TAU); ctx.fill(); ctx.stroke();
    // handle
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.arc(0, 8 * s, 8 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    // body
    ctx.fillStyle = TIN; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.moveTo(-10 * s, 8 * s); ctx.lineTo(10 * s, 8 * s); ctx.lineTo(11 * s, 27 * s); ctx.lineTo(-11 * s, 27 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-7 * s, 11 * s, 3 * s, 13 * s);
    ctx.restore();
  }
  const canF = (ctx, pup, J, alpha) => { ctx.globalAlpha = alpha; can(ctx, J.hF, J.eF, J.s, J.facing); ctx.globalAlpha = 1; };

  // ---------------- the garden ----------------
  function drawPlant(ctx, p, t) {
    const x = p.x, st = p.stage, k = Math.min(1, p.pop / 0.25), h = U.lerp(STEM[Math.max(0, st - 1)] || 0, STEM[st], k), sw = Math.sin(t * 2 + x * 0.05) * 3;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const a = Math.min(1, (PLANT_LIFE - p.t) / 0.6);
    ctx.globalAlpha = a;
    ctx.fillStyle = SOIL; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, 0, 13, 4, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
    if (st === 0) {
      ctx.fillStyle = '#b48a55'; ctx.beginPath(); ctx.ellipse(x, -4, 4, 3, 0.3, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.restore(); return;
    }
    const tx = x + sw, ty = -h;
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x, -h * 0.5, tx, ty); ctx.stroke();
    ctx.strokeStyle = LEAF_D; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x, -h * 0.5, tx, ty); ctx.stroke();
    const ly = -Math.max(8, h * 0.4), lx = x + sw * 0.4;
    leaf(ctx, lx, ly, -0.5 + sw * 0.03, 10 + st * 4, 4 + st, LEAF);
    leaf(ctx, lx, ly + 3, Math.PI + 0.5 + sw * 0.03, 9 + st * 4, 4 + st, LEAF);
    if (st === 2) {
      ctx.fillStyle = LEAF; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(tx, ty - 6, 7, 10, sw * 0.04, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PINK; ctx.beginPath(); ctx.ellipse(tx, ty - 12, 3.5, 4.5, 0, 0, TAU); ctx.fill();
    } else if (st === 3) {
      const R = 12 * (0.6 + 0.4 * k);
      for (let i = 0; i < 5; i++) {
        const ang = i * TAU / 5 + t * 0.4;
        ctx.fillStyle = PINK; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(tx + Math.cos(ang) * R, ty - 8 + Math.sin(ang) * R, 9, 6, ang, 0, TAU); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#ffd94a'; ctx.beginPath(); ctx.arc(tx, ty - 8, 7, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  class Garden {
    constructor(f) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.list = []; this.dead = false; }
    plant(x, stage, m) {
      const W = m.arena.width;
      x = U.clamp(x, 40, W - 40);
      // too close to another one: that one just grows instead
      const near = this.list.find((p) => Math.abs(p.x - x) < 34);
      if (near) { grow(near, Math.max(1, stage || 0)); return near; }
      if (this.list.length >= MAX_PLANTS) this.list.shift();
      const p = { x, stage: stage || 0, g: 0, t: 0, cd: 0, pop: 0 };
      this.list.push(p);
      FX.dust(x, 0, 3);
      return p;
    }
    update(dt, m) {
      const f = this.f, o = f.opp;
      const live = o && o.hp > 0 && m.phase === 'fight' && !m.cine;
      for (let i = this.list.length - 1; i >= 0; i--) {
        const p = this.list[i];
        p.t += dt; p.pop += dt; if (p.cd > 0) p.cd -= dt;
        if (p.t > PLANT_LIFE) { this.list.splice(i, 1); continue; }
        if (p.stage < 3) { p.g += dt; if (p.g >= GROW_T * (p.stage === 0 ? 0.7 : 1)) grow(p, 1); }
        if (!live || p.cd > 0) continue;
        if (o.state === 'down' || o.state === 'getup' || o.state === 'ultVictim' || o.plat) continue;
        const dx = Math.abs(o.x - p.x), low = o.y > -150, sd = U.sign(o.x - p.x) || -o.facing;
        if (p.stage === 1 && dx < 44 && o.onGround) {
          // a sprout: it catches their ankle
          if (o.takeHit({ dmg: 6, kb: [sd * 60, -300], launch: true, element: 'plant', clash: false, trip: true, garden: true, x: p.x, kbDir: sd }, f, o.x, o.y - 10)) {
            p.cd = 0.8; p.stage = 0; p.g = 0; p.pop = 0; FX.text(o.x, -140, 'TRIP!', '#cfeeb0', 22); Au().play('pluck', 0.7);
          } else p.cd = 0.3;
        } else if (p.stage === 2 && dx < 60 && low) {
          // a bud: it snaps at them
          if (o.takeHit({ dmg: 10, kb: [sd * 120, -80], stun: 0.42, element: 'plant', clash: false, garden: true, x: p.x, kbDir: sd }, f, o.x, o.y - 40)) {
            p.cd = 1.3; leaves(p.x, -40, 4, 120, false); Au().play('snap', 0.8);
          } else p.cd = 0.3;
        } else if (p.stage === 3 && dx < 78 && low) {
          // a flower: it bursts and throws them up
          if (o.takeHit({ dmg: 16, kb: [sd * 60, -820], launch: true, unblockable: true, heavy: true, element: 'plant', clash: false, garden: true, x: p.x, kbDir: sd }, f, o.x, o.y - 40)) {
            p.stage = 0; p.g = 0; p.pop = 0; p.cd = 0.4;
            leaves(p.x, -60, 16, 320, true);
            FX.ring(p.x, -50, { r0: 10, r1: 110, life: 0.3, color: PINK_RGB, w: 6 });
            FX.text(p.x, -170, 'BLOOM!', PINK, 30);
            m.cam.shake(7);
            Au().play('pop', 1); Au().play('pluck', 0.6);
            f.bloomT = 0.5;
          } else p.cd = 0.3;
        }
      }
    }
    draw(ctx, m) { const t = m ? m.t : 0; for (const p of this.list) drawPlant(ctx, p, t); }
  }
  function grow(p, n) {
    const s0 = p.stage;
    p.stage = Math.min(3, p.stage + n);
    p.g = 0;
    if (p.stage !== s0) { p.pop = 0; leaves(p.x, -STEM[p.stage] - 6, 3 + p.stage, 90, p.stage === 3); }
  }
  const gardenOf = (f, m) => {
    if (!f.garden || f.garden.dead || m.ents.indexOf(f.garden) < 0) f.garden = m.addEnt(new Garden(f));
    return f.garden;
  };
  const plants = (f) => (f.garden && !f.garden.dead ? f.garden.list : []);
  /** the best plant to throw someone onto: in flower (or nearly), near them */
  function bestPlant(f, o, R) {
    let best = null, bs = -1;
    for (const p of plants(f)) {
      if (p.stage < 2 || Math.abs(p.x - o.x) > R) continue;
      const sc = p.stage * 1000 - Math.abs(p.x - o.x);
      if (sc > bs) { bs = sc; best = p; }
    }
    return best;
  }

  // ---------------- vines and hedges ----------------
  class Vine {
    constructor(f, o, sx) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = o; this.sx = sx; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 0.95) this.dead = true; }
    draw(ctx) {
      const o = this.o, J = o.pup.J, a = Math.min(1, (0.95 - this.t) / 0.2);
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const pts = [[this.sx, 0], [(this.sx + J.fF.x) / 2, -6], [J.fF.x, J.fF.y], [J.hip.x - 12, J.hip.y + 6], [J.hip.x + 14, J.hip.y - 8], [J.neck.x - 12, J.neck.y + 16], [J.neck.x + 10, J.neck.y + 6]];
      for (const [col, w] of [[INK, 7], [LEAF_D, 3.6]]) {
        ctx.strokeStyle = col; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      }
      for (let i = 2; i < pts.length; i++) leaf(ctx, pts[i][0], pts[i][1], i * 1.3, 9, 4, LEAF);
      ctx.restore();
    }
  }
  class Hedge {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.t = 0; this.life = 4.5; this.dead = false; this.cd = 0; }
    update(dt, m) {
      this.t += dt; if (this.cd > 0) this.cd -= dt;
      if (this.t > this.life || m.phase === 'result') { this.dead = true; leaves(this.x, -50, 10, 160, false); return; }
      const f = this.f, o = f.opp, H = 130 * Math.min(1, this.t / 0.2);
      // shots stick in the thorns
      for (const e of m.ents) {
        if (e.dead || e.kind !== 'proj' || e.owner === f) continue;
        if (Math.abs(e.x - this.x) < 34 + (e.r || 10) && e.y > -H) { e.die(m, 'hit'); leaves(e.x, e.y, 4, 120, false); Au().play('pluck', 0.5); }
      }
      // nobody walks through
      if (o && o.hp > 0 && m.phase === 'fight' && !m.cine && o.y > -H + 20 && Math.abs(o.x - this.x) < 40 && o.state !== 'ultVictim') {
        const side = U.sign(o.x - this.x) || -(U.sign(f.x - this.x) || 1);
        o.x = this.x + side * 40;
        if (o.vx * side < 0) o.vx = 0;
        if (this.cd <= 0 && o.state !== 'down' && o.state !== 'getup') {
          this.cd = 0.7;
          o.takeHit({ dmg: 8, kb: [side * 300, -220], stun: 0.3, element: 'plant', clash: false, unblockable: true, garden: true, x: this.x, kbDir: side }, f, o.x, o.y - 50);
          Au().play('snap', 0.6);
        }
      }
    }
    draw(ctx, m) {
      const k = Math.min(1, this.t / 0.2), a = Math.min(1, (this.life - this.t) / 0.3), x = this.x, H = 130 * k;
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const r = U.rng(Math.round(x));
      for (let i = 0; i < 7; i++) {
        const bx = x + (r() - 0.5) * 40, top = -H * (0.6 + r() * 0.4), bend = (r() - 0.5) * 30;
        ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(bx, 0); ctx.quadraticCurveTo(bx + bend, top * 0.5, bx + bend * 0.4, top); ctx.stroke();
        ctx.strokeStyle = LEAF_D; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(bx, 0); ctx.quadraticCurveTo(bx + bend, top * 0.5, bx + bend * 0.4, top); ctx.stroke();
        // thorns
        ctx.strokeStyle = INK; ctx.lineWidth = 2;
        for (let j = 1; j < 4; j++) { const ty = top * j / 4, tx = bx + bend * 0.5 * (j / 4) * 2 * (1 - j / 8); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + (j % 2 ? 7 : -7), ty - 5); ctx.stroke(); }
        leaf(ctx, bx + bend * 0.4, top, -Math.PI / 2 + (r() - 0.5), 10, 4, LEAF);
      }
      ctx.restore();
    }
  }

  // ---------------- shots ----------------
  function seed(f, m, ax, big) {
    const J = f.pup.J, x0 = J.hF.x, y0 = J.hF.y, g = 1600, vy0 = -520;
    const tf = (-vy0 + Math.sqrt(vy0 * vy0 - 2 * g * Math.min(-10, y0))) / g;
    const vx = U.clamp((ax - x0) / tf, -1300, 1300);
    return f.proj({
      x: x0, y: y0, vx, vy: vy0, gravity: g, r: 9, life: 2, dmg: 5, kb: [80, -40], stun: 0.2, element: 'plant', clashable: false,
      render(ctx, p) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 12);
        ctx.fillStyle = '#b48a55'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 5, 3.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
      },
      onDie(p, mm, why) {
        const o = f.opp;
        const x = why === 'hit' && o ? o.x : p.x;
        if (why === 'ground' || why === 'hit') gardenOf(f, mm).plant(x, big ? 1 : 0, mm);
      },
    });
  }

  const ICON = {
    seed: (ctx, s) => { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse((i - 1) * 0.28 * s, (i % 2 ? -0.1 : 0.1) * s, 0.1 * s, 0.07 * s, 0.4, 0, TAU); ctx.fill(); } },
    can: (ctx, s) => { ctx.fillRect(-0.3 * s, -0.1 * s, 0.42 * s, 0.4 * s); ctx.fillRect(0.1 * s, -0.25 * s, 0.32 * s, 0.08 * s); for (let i = 0; i < 3; i++) ctx.fillRect(0.3 * s + i * 0.06 * s, -0.05 * s + i * 0.12 * s, 0.04 * s, 0.07 * s); },
    vine: (ctx, s) => { ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(-0.4 * s, 0.4 * s); ctx.bezierCurveTo(-0.1 * s, 0.2 * s, 0.3 * s, 0.3 * s, 0.1 * s, -0.1 * s); ctx.bezierCurveTo(-0.1 * s, -0.4 * s, 0.4 * s, -0.4 * s, 0.35 * s, -0.15 * s); ctx.stroke(); },
    hedge: (ctx, s) => { ctx.lineWidth = 0.09 * s; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo((i - 1.5) * 0.18 * s, 0.4 * s); ctx.lineTo((i - 1.5) * 0.2 * s, -0.4 * s); ctx.stroke(); } },
    roots: (ctx, s) => { ctx.beginPath(); ctx.arc(0, -0.15 * s, 0.22 * s, 0, TAU); ctx.fill(); ctx.lineWidth = 0.08 * s; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(0, 0.05 * s); ctx.lineTo(i * 0.35 * s, 0.42 * s); ctx.stroke(); } },
  };

  const abilities = [
    {
      id: 'seed', name: 'Scatter Seed', cd: 3.2,
      desc: 'Throws a handful of seeds round the foe. They plant themselves in the floor and grow: a sprout trips, a bud snaps, and a flower bursts and throws whoever is standing on it into the air. Works in the air.',
      icon: ICON.seed,
      ai: { range: [80, 900], w: 0.9, poke: true },
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.3; } },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.12 ? K.toss0 : K.toss1, t < 0.12 ? 24 : 40);
        if (f.at(0.14)) {
          const o = f.opp, W = m.arena.width, cx = U.clamp(o.x + o.vx * 0.3, 60, W - 60);
          for (let i = -1; i <= 1; i++) seed(f, m, cx + i * 95, false);
          Au().play('throw', 0.7); Au().play('pluck', 0.4);
        }
        if (t >= 0.38) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'water', name: 'Watering Can', cd: 4.2,
      desc: 'Tips the watering can out in front of her: a splash that pushes the foe back, a fresh sprout where it lands, and everything growing near her comes up a whole stage at once.',
      icon: ICON.can,
      ai: { range: [0, 420], w: 0.8, ground: true },
      ground: true,
      start(f) { f.vx = f.facing * 260; },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 8, dt);
        f.pose(t < 0.1 ? K.swing0 : K.pour, t < 0.1 ? 24 : 30);
        const J = f.pup.J;
        if (t > 0.12 && t < 0.42 && Math.random() < dt * 60) drops(J.hF.x + f.facing * 24, J.hF.y + 4, 2, f.facing);
        if (f.at(0.16)) {
          f.hitbox({ ox: 70, oy: -50, hw: 60, hh: 50, life: 0.08, dmg: 12, kb: [380, -120], stun: 0.32, element: 'plant' });
          const G = gardenOf(f, m);
          G.plant(f.x + f.facing * 110, 1, m);
          for (const p of G.list) if (Math.abs(p.x - f.x) < 340) grow(p, 1);
          FX.ring(f.x + f.facing * 90, -10, { r0: 10, r1: 200, life: 0.35, color: WATER_RGB, w: 5, flat: 0.25 });
          Au().play('splat', 0.6); Au().play('chime', 0.4);
        }
        return t >= 0.5;
      },
    },
    {
      id: 'vine', name: 'Vine Lash', cd: 5,
      desc: 'A vine comes up under the foe, wraps them and drags them along the floor (through any guard) onto whatever of hers is in flower. No flowers? It drags them to her.',
      icon: ICON.vine,
      ai: { range: [80, 620], w: 1.0, gb: true },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width;
        if (t < 0.2) { f.pose(K.lash, 30); if (f.at(0.02)) Au().play('whoosh', 0.6); return false; }
        if (!d.tried) {
          d.tried = true;
          const P0 = bestPlant(f, o, 520);
          const sx = P0 ? P0.x : f.x + f.facing * 30;
          if (Math.abs(o.x - f.x) < 640 && o.y > -220 && o.hp > 0) {
            const res = o.takeHit({ dmg: 10, kb: [0, 0], stun: 0.9, element: 'plant', clash: false, unblockable: true, x: o.x, kbDir: U.sign(f.x - o.x) || 1 }, f, o.x, o.y - 40);
            if (res) {
              d.caught = true;
              d.tx = U.clamp(P0 ? P0.x : f.x + f.facing * 95, 40, W - 40);
              m.addEnt(new Vine(f, o, sx));
              FX.text(o.x, o.y - 190, 'TANGLED!', '#cfeeb0', 26);
              leaves(o.x, o.y - 50, 6, 140, false);
              Au().play('snap', 0.9); Au().play('pluck', 0.8);
            }
          }
        }
        f.pose(d.caught ? K.yank : K.lash, 20);
        if (d.caught && t < 0.62) {
          o.x = U.damp(o.x, d.tx, 9, dt); o.vx = 0;
          if (o.y < 0) o.y = U.damp(o.y, 0, 10, dt);
        }
        return t >= 0.66;
      },
    },
    {
      id: 'hedge', name: 'Thornwall', cd: 7,
      desc: 'Grows a thorn hedge out of the floor in front of her. Shots stick in it, and nobody walks through it without getting scratched and shoved back.',
      icon: ICON.hedge,
      ai: { range: [0, 900], w: 0.5, ground: true, cond: (f, o, d) => d > 260 },
      ground: true,
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.pose(t < 0.14 ? K.raise : K.bonk, t < 0.14 ? 24 : 40);
        if (f.at(0.16)) {
          const W = m.arena.width, x = U.clamp(f.x + f.facing * 120, 40, W - 40);
          if (f.hedge && !f.hedge.dead) f.hedge.life = Math.min(f.hedge.life, f.hedge.t + 0.01);
          f.hedge = m.addEnt(new Hedge(f, x));
          FX.dust(x, 0, 8); leaves(x, -40, 8, 160, false);
          m.cam.shake(5);
          Au().play('crumble', 0.5); Au().play('pluck', 0.8);
        }
        return t >= 0.4;
      },
    },
    {
      id: 'roots', name: 'Deep Roots', cd: 9,
      desc: 'Plants her feet and puts her roots down: nothing short of a launch moves her while she does. Everything she has growing comes into full flower at once, and roots burst out of the floor under the foe.',
      icon: ICON.roots,
      ai: { range: [0, 800], w: 0.7, ground: true, cond: (f) => plants(f).length >= 2 },
      ground: true,
      start(f) { f.vx = 0; Au().play('quake', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        f.armor = Math.max(f.armor, 0.1);
        f.pose(t < 0.2 ? K.kneel : K.roots, 14);
        if (Math.random() < dt * 30) leaves(f.x + U.rand(-30, 30), -4, 1, 60, false);
        if (f.at(0.3)) {
          for (const p of plants(f)) if (p.stage < 3) grow(p, 3);
          FX.decal(f.x, 0, 90, 'crack', 6);
          m.cam.shake(6);
          Au().play('chime', 0.7);
        }
        if (f.at(0.5) && o.hp > 0) {
          d.rx = o.x;
          if (o.onGround || o.y > -120) m.addHitbox({ owner: f, x: o.x, y: -60, hw: 70, hh: 70, life: 0.08, dmg: 18, kb: [0, -760], launch: true, heavy: true, element: 'plant', clash: false, kbDir: U.sign(o.x - f.x) || f.facing });
          for (let i = 0; i < 5; i++) FX.add({ type: 'line', x: o.x + (i - 2) * 16, y: 0, vx: 0, vy: -500, drag: 6, life: 0.3, size: 7, len: 50, rot: -Math.PI / 2, color: '90,140,60', add: false });
          FX.dust(o.x, 0, 8); FX.debris(o.x, 0, 6, '122,90,60');
          Au().play('crumble', 0.9); Au().play('heavy', 0.6);
        }
        return t >= 0.8;
      },
    },
  ];

  // ---------------- ultimate: FULL BLOOM ----------------
  function drawTree(ctx, x, H, bloom, t) {
    if (H <= 2) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const top = -H;
    // trunk and branches
    const br = [[0.55, -1, 0.5], [0.7, 1, 0.45], [0.85, -1, 0.35], [0.95, 1, 0.3]];
    for (const [col, w] of [[INK, 1], [SOIL, 0.62]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 34 * w + (col === INK ? 6 : 0);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x - 20, top * 0.5, x, top); ctx.stroke();
      for (const [u, s, L] of br) {
        ctx.lineWidth = 14 * w + (col === INK ? 5 : 0);
        ctx.beginPath(); ctx.moveTo(x, top * u); ctx.quadraticCurveTo(x + s * 60 * L * 3, top * u - 40, x + s * 150 * L * 2, top * u - 90 * L); ctx.stroke();
      }
    }
    // the canopy
    const r = U.rng(5);
    for (let i = 0; i < 16; i++) {
      const cx = x + (r() - 0.5) * 300, cy = top - 20 + (r() - 0.5) * 140, R = 40 + r() * 30;
      ctx.fillStyle = i % 2 ? LEAF : '#6fbf45'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, R * Math.min(1, H / 300), 0, TAU); ctx.fill(); ctx.stroke();
    }
    // and the flowers coming out all over it
    const n = Math.floor(bloom * 30);
    for (let i = 0; i < n; i++) {
      const fx = x + (r() - 0.5) * 320, fy = top - 20 + (r() - 0.5) * 160;
      ctx.fillStyle = PINK; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + t; ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5, 3.5, a, 0, TAU); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#ffd94a'; ctx.beginPath(); ctx.arc(fx, fy, 3.5, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  const ultimate = {
    name: 'Full Bloom',
    kanji: '満開',
    desc: 'She tips the whole can over one seed at the foe\'s feet. A tree comes up under them and carries them into its branches, and flowers all over. She taps the trunk, and every flower goes off at once.',
    icon: (ctx, s) => { for (let k = 0; k < 5; k++) { const a = k * TAU / 5; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 0.22 * s, Math.sin(a) * 0.22 * s, 0.16 * s, 0.1 * s, a, 0, TAU); ctx.fill(); } },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, ox: U.clamp(o.x, 260, W - 260), H: 0, bloom: 0 };
      Au().play('chime', 0.8);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 30); };
      m.gradeT.dark = 0.35; m.grade.tint = '255,230,170'; m.gradeT.tintA = 0.18;
      d.tx = d.ox; d.tree = true;
      // ---- one seed, and the whole can ----
      if (t < 0.8) {
        o.x = U.damp(o.x, d.ox, 8, dt); o.y = U.damp(o.y, 0, 10, dt); o.onGround = true; o.pup.set(PO.idle, 8); o.facing = -dir;
        f.x = U.damp(f.x, d.ox - dir * 110, 6, dt); f.y = 0; f.facing = dir;
        f.pose(t < 0.35 ? K.kneel : K.pour, 14);
        if (cross(0.15)) { leaves(d.ox, -6, 4, 60, false); Au().play('pluck', 0.8); }
        if (t > 0.35) { const J = f.pup.J; if (Math.random() < dt * 60) drops(J.hF.x + dir * 24, J.hF.y + 4, 2, dir); }
        m.focus = { x: d.ox - dir * 50, y: -90, z: 1.3, k: 4 };
        return false;
      }
      // ---- the tree comes up and takes them with it ----
      if (t < 2.2) {
        const u = (t - 0.8) / 1.4;
        d.H = 380 * U.ease.out(Math.min(1, u * 1.3));
        o.x = d.ox; o.y = -d.H + 20; o.onGround = false;
        SL.copyPose(o._tmp2, PO.hurt); o._tmp2[0] += Math.sin(t * 6) * 0.2; o.pup.set(o._tmp2, 10);
        f.pose(K.roots, 10);
        if (cross(0.8)) { m.cam.shake(14); FX.decal(d.ox, 0, 120, 'crack', 8); FX.debris(d.ox, 0, 10, '122,90,60'); Au().play('quake', 1); Au().play('crumble', 1); }
        for (let i = 0; i < 6; i++) if (cross(0.95 + i * 0.2)) { m.ultHit(c, 3, { stop: 0.02, shake: 4, sfx: 'snap', power: 0.5 }); leaves(o.x, o.y - 40, 5, 160, false); }
        m.focus = { x: d.ox, y: -d.H * 0.6 - 60, z: 0.9, k: 4 };
        return false;
      }
      // ---- it flowers all over ----
      if (t < 3.3) {
        d.bloom = Math.min(1, (t - 2.2) / 0.8);
        o.y = -d.H + 20;
        f.pose(K.victory, 8);
        if (Math.random() < dt * 30) leaves(d.ox + U.rand(-150, 150), -d.H + U.rand(-80, 60), 1, 80, true);
        if (cross(2.3)) { say(f.x, -220, 'Ooh!', PINK, 30); Au().play('chime', 1); }
        m.focus = { x: d.ox, y: -d.H + 40, z: 1.0, k: 3 };
        return false;
      }
      // ---- she taps the trunk ----
      if (t < 3.6) {
        f.x = U.damp(f.x, d.ox - dir * 40, 8, dt);
        f.pose(t < 3.45 ? K.swing0 : K.swing1, 30);
        if (cross(3.45)) Au().play('clack', 0.8);
        m.focus = { x: d.ox, y: -200, z: 0.95, k: 4 };
        return false;
      }
      if (cross(3.6) || !d.pop) {
        d.pop = true; d.bloom = 0;
        m.ultHit(c, 36, { stop: 0.12, shake: 24, sfx: 'pop', power: 2 });
        for (let i = 0; i < 6; i++) leaves(d.ox + U.rand(-150, 150), -d.H + U.rand(-80, 60), 10, 420, true);
        FX.ring(o.x, o.y - 40, { r0: 20, r1: 260, life: 0.4, color: PINK_RGB, w: 10 });
        m.flash(PINK_RGB, 0.4);
        Au().play('pop', 1); Au().play('boom', 0.6);
        say(o.x, o.y - 160, 'FULL BLOOM!', PINK, 40);
      }
      d.H = Math.max(0, d.H - dt * 900);
      f.pose(K.victory, 8);
      if (!c.released) m.ultFinish(c, 24, dir * 480, -700);
      if (t >= 4.2) { d.tree = false; return true; }
      return false;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.28, cancel: 0.14, lunge: 120, trail: 'handF', trailT: [0.04, 0.13],
      keys: [[0, K.swing0], [0.07, K.swing1, U.ease.out], [0.17, K.swing1], [0.28, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 58, oy: -64, hw: 44, hh: 36, dmg: 20, kb: [150, -30], stun: 0.33 }],
      fx(f) { if (f.at(0.07)) Au().play('clack', 0.5); },
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 130, trail: 'handF', trailT: [0.05, 0.14],
      keys: [[0, K.back0], [0.08, K.back1, U.ease.out], [0.19, K.back1], [0.3, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 56, oy: -70, hw: 44, hh: 36, dmg: 21, kb: [200, -50], stun: 0.34 }],
      fx(f) { if (f.at(0.08)) { const J = f.pup.J; drops(J.hF.x, J.hF.y, 5, f.facing); Au().play('splat', 0.4); } },
    },
    {
      dur: 0.55, cancel: 0.36, lunge: 190, trail: 'handF', trailT: [0.14, 0.3],
      keys: [[0, K.raise], [0.15, K.raise], [0.22, K.bonk, U.ease.out], [0.42, K.bonk], [0.55, K.idle]],
      hits: [{ t: 0.21, life: 0.09, ox: 62, oy: -56, hw: 54, hh: 56, dmg: 34, kb: [420, -560], launch: true, heavy: true }],
      fx(f) { if (f.at(0.21)) { leaves(f.x + f.facing * 70, f.y - 50, 8, 220, true); Au().play('clang', 0.6); if (f.m) f.m.cam.shake(5); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.5, trail: 'handF', trailT: [0.06, 0.24],
    keys: [[0, K.swing0], [0.1, K.swing0], [0.16, K.airSpin, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.15, life: 0.1, ox: 40, oy: -40, hw: 54, hh: 46, dmg: 27, kb: [320, -200], stun: 0.4 }],
    fx(f) { if (f.at(0.15)) Au().play('clack', 0.6); },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, L = plants(f);
    const guarding = o.state === 'block' || o.state === 'blockstun';
    const flower = bestPlant(f, o, 520);
    // something in flower near them: drag them onto it
    if (flower && flower.stage === 3 && Math.abs(flower.x - o.x) > 70 && o.y > -200 && ai.ok(2) && r < 0.7) { ai.press('ab', 2); return true; }
    // a guard: the vine goes straight through it
    if (guarding && ai.ok(2) && r < 0.5) { ai.press('ab', 2); return true; }
    // shots coming: put a hedge up
    if (c.proj && f.onGround && ai.ok(3) && r < 0.6) { ai.press('ab', 3); return true; }
    // a garden growing near her: water it
    const nearMe = L.filter((p) => Math.abs(p.x - f.x) < 340 && p.stage < 3).length;
    if (nearMe >= 2 && f.onGround && ai.ok(1) && r < 0.6) { ai.press('ab', 1); return true; }
    // a big garden: everything into flower at once
    if (L.length >= 3 && f.onGround && ai.ok(4) && r < 0.4) { ai.press('ab', 4); return true; }
    // not much growing: sow some more
    if (L.length < 3 && ai.ok(0) && r < 0.6) { ai.press('ab', 0); return true; }
    // they're coming in: a hedge between us
    if (dist > 220 && dist < 420 && f.onGround && ai.ok(3) && r < 0.15) { ai.press('ab', 3); return true; }
    return false;
  }

  const introKeys = [[0, K.sprout], [0.5, K.sprout], [0.9, K.idle, U.ease.out], [1.15, K.victory], [1.5, K.idle]];

  const FERN = {
    id: 'fern',
    name: 'FERN',
    title: 'The First Bloom',
    kanji: '芽',
    element: 'plant',
    elementRGB: GREEN_RGB,
    ghostColor: 'rgb(90,168,58)',
    trailRGB: '200,240,160',
    bio: 'For a hundred years nothing grew in the valley below Mount Kog. Then Grudu brought the river home, and the first thing to come up out of the mud was her. She is three weeks old, she has never seen a winter, and she thinks everything is wonderful. One watering can; the floor is her garden.',
    unlock: {
      hint: 'Pledge to Grudu before the bracket and watch him win the whole tournament. If the river ever comes home to his valley, something down there is going to wake up.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'grudu' && ev.winner === 'grudu',
    },
    style: { color: GREEN, colorBack: GREEN_B, glowRGB: GREEN_RGB, width: 5.6 },
    colors: { main: '#4f9a33', light: '#dff3c8', dark: '#2a4f1c' },
    stats: { hp: 1150, speed: 420, jump: 980 },
    dash: { speed: 1300, dur: 0.2, cd: 0.6, air: 1 },
    ai: { range: [60, 260], abilityRate: 1.25, retreat: 0.25, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { hair: sproutHair, front: canF },
    overlay(ctx, f) {
      const c = f.m && f.m.cine, d = c && c.f === f && c.d;
      if (d && d.tree) {
        drawTree(ctx, d.tx, d.H, d.bloom, f.m.t);
        // the foe is up in the branches: draw them again over the leaves so they can be seen
        if (d.H > 60 && c.o && !c.o.kv) c.o.pup.draw(ctx);
      }
    },
    ambient(f, dt) {
      f.dmgMult = KIT;
      if (!f.m) return;
      if (f.bloomT > 0) f.bloomT -= dt;
      if (Math.random() < dt * 1.5 && f.onGround) leaves(f.x + U.rand(-16, 16), f.y - 4, 1, 40, false);
    },
    dashFx(f) { FX.dust(f.x, f.y, 5); leaves(f.x, f.y - 30, 4, 120, false); },
    jumpFx(f) { leaves(f.x, f.y - 4, 4, 90, false); },
    intro(f, tmp, t) {
      // she comes up out of the floor like everything else does
      SL.samplePose(introKeys, t, tmp);
      f.pup.alpha = U.clamp(t / 0.3, 0, 1);
      if (f.at(0.5)) { leaves(f.x, f.y - 20, 8, 140, false); FX.dust(f.x, f.y, 5); Au().play('pluck', 0.8); }
      if (f.at(0.9) && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 200, 'Is it spring?', '#dff3c8', 26);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.9 ? K.pour : K.victory);
      if (f.at(0.2) && f.m) gardenOf(f, f.m).plant(f.x + f.facing * 90, 2, f.m);
      if (f.at(0.85) && f.m) { const G = gardenOf(f, f.m); for (const p of G.list) if (Math.abs(p.x - f.x) < 200) grow(p, 3); Au().play('chime', 0.8); }
    },
  };

  SL.Roster.push(FERN);
  SL.FernKit = { K, leaf, leaves, drops, can, canF, sproutHair, drawPlant, drawTree, GREEN, GREEN_B, LEAF, LEAF_D, PINK, PINK_RGB, GREEN_RGB, WATER_RGB, SOIL, TIN };
})();
