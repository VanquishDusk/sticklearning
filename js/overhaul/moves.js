/* Stick Legends — OVERHAUL, part 2: the moves every stickman gets on top of their own.

   S + J            launcher. J again (or jump) and you go up after them
   J  J  J          in the air: a three-blow string, and the third one spikes them into the floor
   S + J            in the air: a dive that craters where it lands
   J during a dash  dash strike
   hold J           a charged smash: let go to swing
   tap S            just as a blow lands: parry
   dash             just as a blow lands: time slows down for everybody but you

   Every one of them is played in the fighter's own style (fists, feet or the weapon they carry) and hits as hard as they do. */
(function () {
  'use strict';
  const SL = window.SL, OV = SL.OV;
  if (!OV) return;
  const U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const F = SL.Fighter.prototype;
  const E = U.ease;

  // JUKO strings his own blows together in the air already
  const OWN_AIR = { juko: 1 };
  // CPU fighters whose own strings end in something better
  const OWN_END = { juko: 1, bigsword: 1 };

  // ---------------- the poses: one set for fists, one for feet, one for a weapon ----------------
  const TUCK = P(0.35, -0.15, 0.9, 1.4, 0.4, 1.6, 1.5, -2.1, 0.9, -2.1);
  const POSE = {
    fist: {
      low: P(0.55, -0.3, -0.55, 1.0, 0.7, 1.6, 1.3, -2.1, -0.45, -1.6), up: P(-0.24, -0.35, 3.05, 0.08, -0.7, 1.3, 1.05, -1.7, -0.12, -0.05), after: P(-0.3, -0.4, 3.2, 0.3, -0.6, 1.1, 0.6, -0.9, -0.2, -0.1),
      over: P(-0.5, -0.3, 3.1, 0.45, 2.9, 0.55, 0.9, -1.6, 0.3, -1.5), down: P(0.95, 0.1, 0.7, 0.0, 0.55, 0.1, 0.8, -1.7, -0.4, -1.2),
      dive: P(0.1, -0.25, 3.05, 0.0, -0.4, 1.0, 0.15, -0.5, -0.35, -1.4, 2.55), crater: P(0.95, 0.0, 0.45, 0.05, -1.3, 0.5, 1.45, -2.15, -0.55, -1.5),
      lead: P(0.55, -0.4, -1.0, 1.8, 0.7, 1.5, 1.0, -1.5, -0.7, -0.5), strike: P(0.62, -0.5, 1.62, 0.0, -1.1, 1.1, 1.15, -1.2, -1.0, -0.1),
      cock: P(-0.32, 0.12, -1.25, 1.95, 0.9, 1.4, 0.75, -1.0, -0.65, -0.35), smash: P(0.6, -0.4, 1.6, 0.0, -1.35, 0.9, 1.1, -1.0, -0.95, -0.12),
      trail: 'handF', two: 'hands',
    },
    foot: {
      low: P(0.45, -0.2, 0.9, 1.3, -0.3, 1.2, 1.2, -2.1, -0.2, -1.4), up: P(-0.75, 0.35, 0.3, 0.9, -1.0, 0.6, 2.75, -0.04, -0.16, -0.1), after: P(-0.5, 0.25, 0.4, 1.0, -0.8, 0.7, 1.9, -1.0, -0.2, -0.15),
      over: TUCK, down: P(0.55, 0.0, -0.8, 0.6, -1.1, 0.5, 0.85, -0.04, -0.2, -1.7, Math.PI * 2),
      dive: P(0.3, -0.2, 2.2, 0.5, -1.3, 0.6, 0.3, -0.03, 1.25, -2.15), crater: P(0.4, -0.1, 1.5, 0.4, -1.45, 0.4, 1.35, -2.1, -0.25, -1.9),
      lead: P(0.3, -0.1, 0.8, 1.4, -0.4, 1.4, 1.6, -2.2, -0.3, -0.9), strike: P(-0.62, 0.42, 0.2, 1.1, -0.95, 0.8, 1.7, -0.03, 0.6, -2.1),
      cock: P(0.3, 0.0, 0.9, 1.4, 0.7, 1.5, -0.7, -1.3, 0.35, -0.6), smash: P(-0.6, 0.35, 0.2, 1.1, -1.0, 0.8, 1.68, -0.03, -0.2, -0.12),
      trail: 'footF', two: 'footF',
    },
    arm: {
      low: P(0.5, -0.2, -0.95, 0.15, 0.7, 1.3, 1.15, -1.9, -0.45, -1.3), up: P(-0.18, -0.3, 2.55, 0.08, -0.6, 0.9, 0.9, -1.3, -0.3, -0.1), after: P(-0.28, -0.3, 2.95, 0.25, -0.5, 0.9, 0.6, -0.9, -0.3, -0.1),
      over: P(-0.45, -0.3, 3.4, 0.2, 1.2, 1.2, 0.9, -1.6, 0.2, -1.4), down: P(0.8, 0.05, 0.45, 0.05, -0.7, 0.7, 0.9, -1.5, -0.4, -1.1),
      dive: P(0.6, 0.05, 0.35, 0.05, 0.15, 0.5, 1.15, -2.05, 0.2, -1.7), crater: P(0.75, 0.0, 0.5, 0.08, -0.95, 0.6, 1.4, -2.1, -0.4, -1.6),
      lead: P(0.55, -0.35, -1.25, 0.1, 0.6, 1.3, 1.1, -1.3, -0.8, -0.3), strike: P(0.5, -0.35, 1.9, 0.05, -1.1, 0.6, 1.15, -1.1, -0.95, -0.1),
      cock: P(-0.4, 0.1, 3.5, 0.35, 1.5, 0.9, 0.65, -0.9, -0.6, -0.3), smash: P(0.75, -0.1, 0.95, 0.05, -1.0, 0.7, 1.2, -1.2, -0.9, -0.12),
      trail: 'handF', two: 'handF',
    },
  };

  /** a hit, the way f.hitbox wants it */
  const hit = (t, life, ox, oy, hw, hh, dmg, kb, more) => Object.assign({ t, life, ox, oy, hw, hh, dmg, kb, stun: 0.45 }, more);

  // ---------------- a fighter's kit, worked out from the moves they already have ----------------
  const KIT = new WeakMap();
  function kit(def) { let k = KIT.get(def); if (!k) { k = build(def); KIT.set(def, k); } return k; }
  OV.kit = kit;

  function build(def) {
    const C = def.combo, foot = (a) => /foot|feet/.test(a.trail || ''), last = C[C.length - 1];
    const own = C.reduce((s, c) => s + c.hits.reduce((q, h) => q + (h.dmg || 0), 0), 0) / C.length;
    const k = U.clamp(own / 22, 0.75, 1.3), D = (n) => Math.round(n * k);
    const style = def.weapon || def.blade ? 'arm' : foot(def.air) || foot(last) ? 'foot' : 'fist';
    const S = Object.assign({}, POSE[style]);
    // fighters who draw their own swings don't get a smear on top; a real blade smears along its edge
    const plain = !C.some((c) => c.trail), smear = (t) => (plain ? null : def.blade ? 'blade' : t);
    const tr = smear(S.trail), tr2 = smear(S.two);
    if (style === 'arm' && def.blade) {
      // point it straight at the floor on the way down
      for (const n of ['dive', 'crater']) { S[n] = S[n].slice(); S[n][13] = 0.04 - S[n][2] - S[n][3] - def.blade.ang; }
    }
    const idle = (def.poses && def.poses.idle) || PO.idle;
    const K = { style, k, S };

    K.launcher = {
      ov: 'launcher', dur: 0.46, cancel: 0.24, fric: 7, lunge: 170,
      keys: [[0, S.low], [0.05, S.low], [0.12, S.up, E.out], [0.26, S.after], [0.46, idle]],
      trail: tr, trailT: [0.05, 0.2],
      hits: [hit(0.09, 0.11, 50, -78, 54, 86, D(17), [70, -1010], { launch: true, heavy: true, spin: 5, ov: 'launcher' })],
      fx(f, t) {
        if (f.at(0.05)) { FX.dust(f.x, f.y, 5); FX.ring(f.x + f.facing * 26, f.y - 4, { r0: 8, r1: 60, life: 0.22, color: OV.rgb(f), w: 4, flat: 0.28 }); }
        if (f.at(0.09)) { Au().play('whoosh', 0.9); rise(f); }
        const g = OV.st(f).got;
        // it landed: J goes up after them, and so does jump
        if (g && t > 0.13 && f.buf && (f.buf.a === 'atk' || f.buf.a === 'jump')) chase(f, g, f.buf.a === 'atk');
      },
    };

    // up after them: a leap that ends right beside whoever just got launched
    K.chase = {
      ov: 'chase', dur: 0.34, cancel: 9, grav: 0,
      keys: [[0, PO.jump], [0.06, TUCK], [0.16, PO.fall], [0.34, PO.fall]],
      hits: [],
      fx(f, t, dt) {
        const d = f.d, o = d.o, T = 0.15;
        f.ghost(0.06);
        if (!o || o.hp <= 0) { f.grav = 1; f.toFree(); return; }
        if (t < T) {
          const left = Math.max(dt, T - t);
          f.facing = U.sign(o.x - f.x) || f.facing;
          f.vx = U.clamp((o.x + o.vx * left * 0.5 - f.facing * 54 - f.x) / left, -1700, 1700);
          f.vy = U.clamp((Math.min(-24, o.y + o.vy * left * 0.5 + 12) - f.y) / left, -1900, 900);
          return;
        }
        f.vx *= 0.25; f.vy = Math.min(f.vy, -60); f.grav = 0.3;
        if (d.go) f.startAttack(0); else f.toFree();
      },
    };

    // the first blow in the air is their own; those who only throw things from up there borrow their jab
    const inAir = (c) => {
      const hs = c.hits.length ? c.hits.map((h) => Object.assign({}, h, { kb: [70, -260], launch: false, heavy: false })) : [hit(0.07, 0.08, 52, -72, 48, 40, D(14), [70, -260])];
      return Object.assign({}, c, { ov: 'air', lunge: 0, grav: 0.4, cancel: Math.min(c.cancel, 0.2), dur: Math.max(0.3, Math.min(c.dur, 0.42)), hits: hs });
    };
    K.airJab = inAir(C[0]);
    K.air2 = inAir(C[1] || C[0]);
    K.ownAir = def.air.hits.length > 0;

    K.spike = {
      ov: 'spike', dur: 0.46, cancel: 0.24, grav: 0.35,
      keys: style === 'foot'
        ? [[0, S.over], [0.1, turned(S.over, 4.6)], [0.14, S.down, E.out], [0.32, S.down], [0.46, turned(PO.fall, Math.PI * 2)]]
        : [[0, S.over], [0.08, S.over], [0.13, S.down, E.out], [0.3, S.down], [0.46, PO.fall]],
      trail: tr2, trailT: [0.05, 0.22],
      hits: [hit(0.11, 0.1, 44, -48, 58, 74, D(24), [170, -300], { launch: true, heavy: true, spin: 9, ov: 'spike' })],
      fx(f) { if (f.at(0.02)) SL.AtkFX.windup(f); if (f.at(0.11)) Au().play('whoosh', 1); },
    };

    K.dive = {
      ov: 'dive', dur: 1.6, cancel: 9, fric: 0.001,
      keys: [[0, TUCK], [0.07, TUCK], [0.12, S.dive, E.out], [1.6, S.dive]],
      trail: plain ? null : style === 'foot' ? 'feet' : tr, trailT: [0.1, 1.6],
      hits: [],
      fx(f, t, dt) {
        const d = f.d;
        if (t < 0.09) { f.vx = U.damp(f.vx, 0, 14, dt); f.vy = -70; f.grav = 0; return; }
        if (!d.on) {
          d.on = true; d.y0 = f.y;
          Au().play('whoosh', 1.1);
          FX.ring(f.x, f.y - 50, { r0: 8, r1: 66, life: 0.2, color: '255,255,255', w: 4 });
          f.hitbox({ life: 1.2, ox: 12, oy: -16, hw: 38, hh: 48, dmg: D(11), kb: [90, 400], stun: 0.4, launch: true, heavy: true, once: true, basic: true, ov: 'fall' });
        }
        f.grav = 0; f.vy = 1700; f.vx = f.facing * 210;
        f.ghost(0.05);
        if (f.m.t % 0.04 < dt) FX.add({ type: 'line', x: f.x + U.rand(-26, 26), y: f.y - U.rand(60, 130), vy: 260, rot: Math.PI / 2, len: 50, life: 0.12, size: 3, color: OV.rgb(f), add: false });
      },
    };
    K.crater = {
      ov: 'crater', dur: 0.32, cancel: 0.14, fric: 16, link: 0.16,
      keys: [[0, S.crater], [0.2, S.crater], [0.32, PO.crouch]],
      hits: [hit(0.004, 0.08, 0, -26, 136, 38, D(19), [150, -640], { launch: true, heavy: true, spin: 4, kbDir: undefined, clash: false, ov: 'crater' })],
    };

    K.dash = {
      ov: 'dash', dur: 0.4, cancel: 0.2, fric: 4.5, grav: 0, lunge: 1000, link: 0.24,
      keys: [[0, S.lead], [0.03, S.lead], [0.08, S.strike, E.out], [0.24, S.strike], [0.4, idle]],
      trail: tr, trailT: [0.01, 0.2],
      hits: [hit(0.035, 0.14, 50, -56, 58, 48, D(23), [540, -440], { launch: true, heavy: true, spin: 7, ov: 'dash' })],
      fx(f, t) {
        f.ghost(0.05);
        if (f.at(0.03)) { Au().play('dash', 0.8); FX.ring(f.x + f.facing * 60, f.y - 56, { r0: 8, r1: 70, life: 0.2, color: OV.rgb(f), w: 4, flat: 1.6 }); }
        if (t > 0.18) f.grav = Math.max(f.grav, 0.6);
      },
    };

    // hold J: winding up. Let go and it swings; the longer it was held, the bigger it is
    K.cock = {
      ov: 'cock', dur: 9, cancel: 9, fric: 12,
      keys: [[0, idle], [0.1, S.cock, E.out], [9, S.cock]],
      hits: [],
      fx(f, t, dt) {
        const c = U.clamp((t - 0.05) / CHARGE, 0, 1), J = f.pup.J, rgb = OV.rgb(f), at = style === 'foot' ? J.fF : def.blade ? J.tip : J.hF;
        f.d.c = c;
        // past halfway, a light blow won't stop it
        f.armor = c > 0.45 ? 1 : 0;
        f.pup.tgt[0] += Math.sin(f.m.t * 70) * 0.03 * c; f.pup.tgt[2] += Math.sin(f.m.t * 83) * 0.05 * c;
        if (f.at(0.06)) Au().play('charge', 0.6);
        if (Math.random() < dt * (16 + 40 * c)) {
          const a = Math.random() * 6.28, r = U.rand(40, 80);
          FX.add({ type: 'mote', x: at.x + Math.cos(a) * r, y: at.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, life: 0.24, size: U.rand(3, 5.5), color: rgb, add: false });
        }
        if (c >= 1 && !f.d.full) {
          f.d.full = true; f.pup.flash = 0.12; Au().play('ching', 0.8);
          FX.add({ type: 'flare', x: at.x, y: at.y, rot: 0.3, life: 0.3, size: 70, color: '255,255,255', add: false });
          FX.ring(at.x, at.y, { r0: 6, r1: 80, life: 0.25, color: rgb, w: 5 });
        }
        const b = f.buf;
        // step out of it: dash or jump
        if (b && b.a === 'dash' && f.dashCd <= 0) { f.buf = null; f.armor = 0; f.startDash(); return; }
        if (b && b.a === 'jump' && f.jumps > 0) { f.buf = null; f.armor = 0; f.doJump(); return; }
        if (!OV.held('attack') || t > CHARGE + 0.9) { f.armor = 0; begin(f, swing(c), false); }
      },
    };
    const swing = (c) => ({
      ov: 'smash', dur: 0.56, cancel: 0.34, fric: 5.5, lunge: 420 + 620 * c,
      keys: [[0, S.cock], [0.04, S.cock], [0.1, S.smash, E.out], [0.34, S.smash], [0.56, idle]],
      trail: tr, trailT: [0.03, 0.22],
      hits: [hit(0.075, 0.1, 64 + 14 * c, -60, 56 + 26 * c, 54 + 12 * c, D(36 + 58 * c), [470 + 560 * c, -400 - 170 * c], { launch: true, heavy: true, spin: 9, stun: 0.6, guardBreak: c > 0.5, impact: c >= 1, ov: 'smash', c })],
      fx(f) {
        if (f.at(0.075)) {
          Au().play('heavy', 0.6 + c * 0.5); Au().play('whoosh', 1.1);
          FX.ring(f.x + f.facing * 74, f.y - 58, { r0: 10, r1: 80 + 90 * c, life: 0.26, color: OV.rgb(f), w: 5 + 5 * c, flat: 1.7 });
          f.m.cam.shake(4 + 8 * c); f.ghost(0.12);
          OV.tell('swing', f, { c });
        }
      },
    });
    return K;
  }
  const CHARGE = 0.8;
  function turned(p, r) { const q = p.slice(); q[10] = r; return q; }

  // ---------------- starting them ----------------
  /** play an attack of our own */
  function begin(f, A, air) {
    f.buf = null;
    f.atk = A; f.atkI = f.def.combo.length - 1; f.atkAir = !!air;
    f.d = {};
    f.face();
    f.grav = 1; f.armor = 0; f.pup.trailOn = null;
    f.setState('attack', true);
    const S = OV.st(f);
    S.got = null; S.floatT = 0;
    if (A.lunge) f.vx = f.facing * A.lunge;
    if (air) { f.vy = Math.min(f.vy, 120) * 0.35; f.grav = A.grav === undefined ? 0.45 : A.grav; }
    Au().play('swing');
  }
  OV.begin = begin;
  function chase(f, o, go) {
    f.buf = null;
    if (f.m.crowd) f.m.target = o;
    f.onGround = false; f.plat = null;
    begin(f, kit(f.def).chase, true);
    f.d.o = o; f.d.go = go;
    f.y -= 3; f.vy = -500;
    OV.st(f).air = 0;
    FX.dust(f.x, f.y, 6);
    FX.ring(f.x, f.y - 6, { r0: 10, r1: 74, life: 0.24, color: OV.rgb(f), w: 4, flat: 0.3 });
    Au().play('jump');
    OV.tell('chase', f);
  }
  function dive(f) { begin(f, kit(f.def).dive, false); OV.tell('dive', f); }
  /** a gust of the fighter's own element going up with the blow */
  function rise(f) {
    const el = SL.Elements[f.def.element], x = f.x + f.facing * 52;
    if (el && el.hit) el.hit(x, f.y - 60, 0.5);
    for (let i = 0; i < 4; i++) FX.add({ type: 'line', x: x + U.rand(-24, 24), y: f.y - U.rand(10, 60), vy: -U.rand(500, 900), drag: 3, rot: -Math.PI / 2, len: U.rand(30, 60), life: 0.2, size: 3, color: OV.rgb(f), add: false });
  }

  /** the new moves are yours; a CPU only borrows them for the length of a launcher string */
  function can(f) { return OV.human(f) || (OV.live(f.m) && OV.st(f).auto > 0); }
  /** properly in the air (a flyer cruising at fighting height counts as on their feet) */
  function high(f) { return !f.onGround && (!f.hovering() || f.y < f.def.fly.y - 70); }
  const near = (f, o, r) => Math.abs(o.x - f.x) < r && Math.abs(o.y - f.y) < r;

  const sa0 = F.startAttack;
  F.startAttack = function (i) {
    const f = this;
    if (!can(f)) { if (!cpuEnder(f, i)) sa0.call(f, i); return; }
    const S = OV.st(f), K = kit(f.def), o = f.opp;
    if (high(f)) {
      if (OV.human(f) && f.in.down) { dive(f); return; }
      if (!OWN_AIR[f.def.id]) {
        if (S.air === 1) { S.air = 2; begin(f, K.air2, true); return; }
        if (S.air === 2) { S.air = 3; begin(f, K.spike, true); return; }
        if (S.air === 3 && OV.human(f)) { S.air = 0; dive(f); return; }
        S.air = 1;
        if (!K.ownAir && !o.onGround && near(f, o, 170)) { begin(f, K.airJab, true); return; }
        if (f.hovering()) { begin(f, f.def.air, true); return; }
      }
      sa0.call(f, i);
      return;
    }
    if (OV.human(f) && f.in.down) { begin(f, K.launcher, false); SL.AtkFX.windup(f); return; }
    sa0.call(f, i);
  };

  const jump0 = F.doJump;
  F.doJump = function () { if (can(this)) OV.st(this).air = 0; jump0.call(this); };

  const sd0 = F.startDash;
  F.startDash = function () {
    sd0.call(this);
    if (!OV.live(this.m)) return;
    const S = OV.st(this);
    S.dodged = false;
    // a CPU coming in: now and then it swings out of the dash
    S.cpuDash = !OV.human(this) && !this.d.back && Math.random() < RATE[OV.level(this)][1];
  };
  const du0 = F.dashUpdate;
  F.dashUpdate = function (dt) {
    if (OV.live(this.m)) {
      const f = this, S = OV.st(f), o = f.opp;
      const go = OV.human(f) ? f.buf && f.buf.a === 'atk' && f.st > 0.03 && !f.d.ov : S.cpuDash && f.st > 0.06 && near(f, o, 165) && !(o.inv > 0) && o.state !== 'down';
      if (go) { S.cpuDash = false; begin(f, kit(f.def).dash, high(f)); return; }
    }
    du0.call(this, dt);
  };

  // ---------------- while one is playing ----------------
  const au0 = F.attackUpdate;
  F.attackUpdate = function (dt) {
    const f = this;
    if (!can(f) && !(OV.live(f.m) && f.atk && f.atk.ov)) { au0.call(f, dt); return; }
    const A = f.atk, S = OV.st(f), b = f.buf, t = f.st;
    if (A.ov === 'dive' && f.onGround && f.d.on) { land(f); return; }
    if (b && b.a === 'atk') {
      if (f.atkAir) {
        // the string in the air: a blow, another, and the spike
        if (!OWN_AIR[f.def.id] && A.ov !== 'chase' && t >= Math.min(A.cancel, 0.24)) { f.buf = null; f.startAttack(0); return; }
      } else if (OV.human(f)) {
        const g = S.got;
        if (A.ov === 'dash' && g && t > 0.14 && !g.onGround && near(f, g, 340)) { chase(f, g, true); return; }
        if (A.link ? t >= A.link : !A.ov && f.in.down && t >= A.cancel) { f.buf = null; f.startAttack(0); return; }
      }
    }
    // keep holding J after a jab and it turns into a smash
    if (OV.human(f) && !A.ov && !f.atkAir && f.atkI === 0 && S.hold > 0.2 && t > 0.14) { begin(f, kit(f.def).cock, false); return; }
    if (f.atkAir && A.ov !== 'chase' && A.ov !== 'dash') pull(f, A, t);
    au0.call(f, dt);
    // a blow that landed up there holds the two of you up for a moment
    if (S.floatT > 0 && f.state === 'attack' && f.atkAir) {
      S.floatT -= dt;
      S.floatV += 1100 * dt;
      f.vy = S.floatV; f.vx = U.damp(f.vx, f.facing * 60, 10, dt);
    }
  };
  /** in the air, a swing carries you to them (if they're close, and in no state to argue) */
  function pull(f, A, t) {
    const o = f.opp, h = A.hits[0];
    if (!o || o.def.boss || o.onGround || !o.isHit() || !h || !can(f)) return;
    if (t > A.hits[A.hits.length - 1].t + 0.03 || !near(f, o, 200)) return;
    const tx = o.x - f.facing * U.clamp(h.ox * 0.9, 38, 72), ty = Math.min(-8, o.y - 56 - U.clamp(h.oy, -90, 24));
    f.vx = U.clamp((tx - f.x) * 17, -1200, 1200);
    f.vy = U.clamp((ty - f.y) * 17, -1200, 1200);
  }
  /** a dive arrives */
  function land(f) {
    const m = f.m, big = U.clamp((f.y - (f.d.y0 || 0)) / 260, 0.6, 1.5), rgb = OV.rgb(f), el = SL.Elements[f.def.element];
    m.clearHitboxes(f);
    begin(f, kit(f.def).crater, false);
    f.vx = 0;
    OV.tell('slam', f);
    FX.ring(f.x, f.y - 3, { r0: 16, r1: 190 * big, life: 0.34, color: rgb, w: 8, flat: 0.24 });
    FX.ring(f.x, f.y - 3, { r0: 8, r1: 120 * big, life: 0.24, color: '255,255,255', w: 5, flat: 0.24 });
    FX.rockBurst(f.x, f.y - 4, Math.round(12 * big), 460 * big, 1, f.y);
    if (f.y > -4) FX.decal(f.x, 0, 100 * big, 'crack', 5);
    FX.dust(f.x, f.y, 12);
    if (el && el.hit) for (const s of [-1, 1]) el.hit(f.x + s * 60, f.y - 14, 0.7 * big);
    m.cam.shake(9 + 6 * big);
    m.hitstop = Math.max(m.hitstop, 0.05);
    Au().play('quake', 0.7 * big); Au().play('heavy', 0.7);
  }

  // ---------------- what a blow does once it lands ----------------
  /** how high they still go: every time they're sent back up in the same combo, it's a little less */
  const LIFT = [1, 1, 0.92, 0.8, 0.66, 0.5, 0.38];
  OV.defend.push(function (tg, h) {
    // a body on the floor can be picked up by each of the new moves once in a combo
    if (h.ov && tg.state === 'down' && !tg.def.boss) {
      const T = OV.st(tg);
      if (T.otg[h.ov]) return null;
      T.otg[h.ov] = 1;
    }
    return undefined;
  });
  OV.landed.push(function (f, tg, h, r, was, m) {
    const S = OV.st(f), T = OV.st(tg), boss = !!tg.def.boss;
    if (r === 'block' || boss) { if (r !== 'block' && h.ov) OV.tell(h.ov, f, { tg, h }); return; }
    if (h.attach === f && f.state === 'attack') S.got = tg;
    if (h.ov) OV.tell(h.ov, f, { tg, h, ko: r === 'ko' });
    if (r === 'ko' || tg.state !== 'launched') return;
    if (h.ov === 'launcher' || h.ov === 'crater' || h.ov === 'dash') { T.sent++; tg.vy *= LIFT[Math.min(T.sent, LIFT.length - 1)]; return; }
    if (h.ov === 'spike') { tg.vy = 1500; tg.vx = f.facing * 170; T.spiked = true; S.floatT = 0.2; S.floatV = -240; m.cam.zoomPunch(0.05); return; }
    if (h.ov === 'fall') { tg.vy = 1650; tg.vx = f.vx; return; }
    // the string in the air: they hang there for the next one
    if (f.state === 'attack' && f.atkAir && h.attach === f && was.air && can(f) && !OWN_AIR[f.def.id]) {
      const k = Math.max(0.35, 1 - Math.max(0, f.combo - 7) * 0.08);
      tg.vy = -300 * k; tg.vx = f.facing * 70; tg.spinV *= 0.5;
      S.floatT = 0.26; S.floatV = -190 * k;
    }
  });
  /** a spiked body reaches the floor */
  function slam(tg) {
    const m = tg.m;
    FX.ring(tg.x, tg.y - 3, { r0: 14, r1: 150, life: 0.3, color: '255,255,255', w: 7, flat: 0.24 });
    FX.rockBurst(tg.x, tg.y - 4, 12, 440, 1, tg.y);
    if (tg.y > -4) FX.decal(tg.x, 0, 90, 'crack', 5);
    FX.dust(tg.x, tg.y, 12);
    m.cam.shake(13); m.hitstop = Math.max(m.hitstop, 0.05);
    Au().play('quake', 0.8);
    OV.tell('slammed', m.player, { tg });
  }

  // ---------------- every frame ----------------
  OV.before.push(function (f, S, dt) {
    if (f.onGround || (f.def.fly && !high(f) && f.state !== 'attack')) S.air = 0;
    if (!f.isHit()) { S.sent = 0; S.otg = {}; S.spiked = false; }
    else if (S.spiked && (f.bounced || f.onGround)) { S.spiked = false; slam(f); }
    if (S.counter > 0) S.counter -= dt;
    if (S.witch > 0) S.witch -= dt;
    if (OV.human(f)) {
      S.hold = OV.held('attack') ? S.hold + dt : 0;
      const d = OV.held('down');
      if (S.parryT > 0) S.parryT -= dt;
      S.gap += dt;
      // a fresh tap of guard opens the window. Hammering the key doesn't
      if (d && !S.down) { S.parryT = S.gap > 0.34 ? PARRY : 0; S.gap = 0; }
      S.down = d;
    } else cpu(f, S);
  });
  OV.tick.push(function (m) {
    const P1 = m.player, S = OV.st(P1);
    if (S.witch > 0) { m.grade.sat = Math.max(m.grade.sat, 0.8); if (m.phase === 'fight') P1.ghost(0.05); }
    // whoever got parried pays for it now, once their own move has let go of the frame
    const q = S.reel;
    if (q && m.hitstop <= 0) {
      S.reel = null;
      const s = q.src;
      if (m.phase === 'fight' && s.hp > 0 && s.state !== 'ult' && s.state !== 'ko' && !s.isHit()) {
        s.interrupt();
        if (s.onGround) { s.setState('hurt', true); s.stun = 0.75; s.vx = q.dir * 300; } else s.launch(q.dir * 180, -420, 4);
      }
    }
  });

  // ---------------- parry, and the dodge ----------------
  const PARRY = 0.17;
  OV.defend.push(function (f, h, src, px, py, m) {
    if (!OV.human(f) || src === f || h.force || h.chip || m.phase !== 'fight' || m.timeStop || f.hp <= 0) return undefined;
    const S = OV.st(f);
    // dashing through it, right as it lands
    if (f.state === 'dash' && f.inv > 0) {
      if (S.dodged || f.d.ov) return undefined;
      S.dodged = true;
      f.inv = Math.max(f.inv, 0.34); f.dashCd = 0; f.airDashes = Math.max(1, f.airDashes); f.jumps = Math.max(1, f.jumps);
      S.counter = 1.5; S.counterK = 1.35;
      if (src.def.boss) m.slow(0.45, 0.5); else S.witch = 1.15;
      FX.ring(f.x, f.y - 56, { r0: 20, r1: 210, life: 0.45, color: OV.rgb(f), w: 5 });
      FX.ring(f.x, f.y - 56, { r0: 10, r1: 120, life: 0.3, color: '255,255,255', w: 7 });
      m.flash('255,255,255', 0.25); m.cam.zoomPunch(0.07);
      Au().play('timestop', 0.5);
      OV.tell('dodge', f, { src });
      return null;
    }
    if (f.inv > 0 || S.parryT <= 0 || !(f.isFree() || f.state === 'blockstun')) return undefined;
    // the guard came up just in time
    const dir = U.sign(src.x - f.x) || f.facing;
    S.parryT = 0; S.gap = 9;
    f.inv = Math.max(f.inv, 0.3); f.facing = dir; f.vx = -dir * 60; f.pup.flash = 0.1;
    if (f.state === 'blockstun') f.toFree();
    S.counter = 1.5; S.counterK = 1.5;
    if (h.kind === 'proj') { h.dead = true; bolt(f, h, src, dir); } else if (!src.def.boss && Math.abs(src.x - f.x) < 330) S.reel = { src, dir };
    const x = f.x + dir * 30, y = f.y - 64;
    FX.add({ type: 'star', x, y, size: 58, life: 0.18, color: '255,255,255', rot: 0.2, add: false });
    FX.ring(x, y, { r0: 14, r1: 150, life: 0.3, color: '255,255,255', w: 8 });
    FX.ring(x, y, { r0: 8, r1: 90, life: 0.22, color: OV.rgb(f), w: 6 });
    FX.sparks(x, y, 22, '255,236,170', dir > 0 ? 0 : Math.PI, 1.2, 900);
    m.flash('255,255,255', 0.3); m.hitstop = Math.max(m.hitstop, 0.12); m.slow(0.45, 0.28);
    m.cam.shake(7); m.cam.zoomPunch(0.08);
    Au().play('clang', 1); Au().play('bell', 0.6);
    OV.tell('parry', f, { src });
    return 'block';
  });
  /** a parried shot goes back where it came from, harder */
  function bolt(f, h, src, dir) {
    const c = src.center(), x = f.x + dir * 34, y = f.y - 64, a = Math.atan2(c.y - y, c.x - x), rgb = OV.rgb(f);
    f.proj({
      x, y, vx: Math.cos(a) * 1500, vy: Math.sin(a) * 1500, r: 17, life: 1.4, dmg: Math.round(U.clamp((h.dmg || 10) * 1.5, 14, 80)),
      kb: [300, -240], stun: 0.5, homing: 4, target: src, clashable: false, groundDie: false, ov: 'reflect',
      onUpdate(p) { if (Math.random() < 0.7) FX.add({ type: 'streak', x: p.x, y: p.y + U.rand(-8, 8), vx: -p.vx * 0.15, vy: -p.vy * 0.15, life: 0.16, size: 2.4, len: 40, color: rgb, add: false }); },
      render(ctx, p) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx)); ctx.lineJoin = 'round';
        const k = 1 + 0.12 * Math.sin(p.t * 50);
        ctx.beginPath(); ctx.moveTo(26 * k, 0); ctx.quadraticCurveTo(8, -14 * k, -34, 0); ctx.quadraticCurveTo(8, 14 * k, 26 * k, 0); ctx.closePath();
        ctx.fillStyle = 'rgb(' + rgb + ')'; ctx.strokeStyle = SL.INK; ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(6, 0, 10, 4.5, 0, 0, 6.3); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.restore();
      },
    });
  }
  // the free hit a parry or a dodge earns: the next blow you land is a big one
  OV.power.push(function (src, tg, h) {
    if (!OV.human(src) || h.passive) return 1;
    const S = OV.st(src);
    if (S.counter <= 0 || tg.inv > 0) return 1;
    S.counter = 0;
    OV.tell('counter', src, { tg, h });
    return S.counterK;
  });

  // ---------------- CPU fighters: a launcher string of their own, now and then ----------------
  /** [how often the end of a string turns into a launcher, how often a dash turns into a strike] */
  const RATE = { easy: [0, 0.05], normal: [0.22, 0.18], hard: [0.42, 0.34], showcase: [0.3, 0.3] };
  function cpuEnder(f, i) {
    if (!OV.live(f.m) || f.m.training || f.m.player === f || i !== f.def.combo.length - 1 || high(f) || OWN_END[f.def.id] || f.def.fly) return false;
    if (Math.random() > RATE[OV.level(f)][0]) return false;
    const S = OV.st(f);
    S.auto = 1; S.drop = Math.random() < 0.35 ? 2 : 3;
    begin(f, kit(f.def).launcher, false);
    return true;
  }
  /** it presses the same buttons you would */
  function cpu(f, S) {
    if (!S.auto) return;
    if (f.state !== 'attack' || !f.atk) { S.auto = 0; return; }
    const A = f.atk, t = f.st;
    if (A.ov === 'launcher') { if (S.got && t > 0.2) f.buf = { a: 'atk', t: 0.1 }; return; }
    if (A.ov === 'chase') return;
    if (S.air < S.drop && S.got && t >= Math.min(A.cancel, 0.24)) f.buf = { a: 'atk', t: 0.05 };
  }
})();
