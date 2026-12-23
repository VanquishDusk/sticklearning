/* Stick Legends — OVERHAUL, part 2: the moves every stickman gets on top of their own.

   S + J            in the air: a dive that craters where it lands
   J during a dash  dash strike
   hold J           a charged smash: let go to swing
   tap S            just as a blow lands: parry
   dash             just as a blow lands: perfect dodge, and your next blow is a big one

   Every one of them is played in the fighter's own style (fists, feet or the weapon they carry) and hits as hard as they do. */
(function () {
  'use strict';
  const SL = window.SL, OV = SL.OV;
  if (!OV) return;
  const U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const F = SL.Fighter.prototype;
  const E = U.ease;

  // ---------------- the poses: one set for fists, one for feet, one for a weapon ----------------
  const TUCK = P(0.35, -0.15, 0.9, 1.4, 0.4, 1.6, 1.5, -2.1, 0.9, -2.1);
  const POSE = {
    fist: {
      dive: P(0.1, -0.25, 3.05, 0.0, -0.4, 1.0, 0.15, -0.5, -0.35, -1.4, 2.55), crater: P(0.95, 0.0, 0.45, 0.05, -1.3, 0.5, 1.45, -2.15, -0.55, -1.5),
      lead: P(0.55, -0.4, -1.0, 1.8, 0.7, 1.5, 1.0, -1.5, -0.7, -0.5), strike: P(0.62, -0.5, 1.62, 0.0, -1.1, 1.1, 1.15, -1.2, -1.0, -0.1),
      cock: P(-0.32, 0.12, -1.25, 1.95, 0.9, 1.4, 0.75, -1.0, -0.65, -0.35), smash: P(0.6, -0.4, 1.6, 0.0, -1.35, 0.9, 1.1, -1.0, -0.95, -0.12),
      trail: 'handF',
    },
    foot: {
      dive: P(0.3, -0.2, 2.2, 0.5, -1.3, 0.6, 0.3, -0.03, 1.25, -2.15), crater: P(0.4, -0.1, 1.5, 0.4, -1.45, 0.4, 1.35, -2.1, -0.25, -1.9),
      lead: P(0.3, -0.1, 0.8, 1.4, -0.4, 1.4, 1.6, -2.2, -0.3, -0.9), strike: P(-0.62, 0.42, 0.2, 1.1, -0.95, 0.8, 1.7, -0.03, 0.6, -2.1),
      cock: P(0.3, 0.0, 0.9, 1.4, 0.7, 1.5, -0.7, -1.3, 0.35, -0.6), smash: P(-0.6, 0.35, 0.2, 1.1, -1.0, 0.8, 1.68, -0.03, -0.2, -0.12),
      trail: 'footF',
    },
    arm: {
      dive: P(0.6, 0.05, 0.35, 0.05, 0.15, 0.5, 1.15, -2.05, 0.2, -1.7), crater: P(0.75, 0.0, 0.5, 0.08, -0.95, 0.6, 1.4, -2.1, -0.4, -1.6),
      lead: P(0.55, -0.35, -1.25, 0.1, 0.6, 1.3, 1.1, -1.3, -0.8, -0.3), strike: P(0.5, -0.35, 1.9, 0.05, -1.1, 0.6, 1.15, -1.1, -0.95, -0.1),
      cock: P(-0.4, 0.1, 3.5, 0.35, 1.5, 0.9, 0.65, -0.9, -0.6, -0.3), smash: P(0.75, -0.1, 0.95, 0.05, -1.0, 0.7, 1.2, -1.2, -0.9, -0.12),
      trail: 'handF',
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
    const tr = smear(S.trail);
    if (style === 'arm' && def.blade) {
      // point it straight at the floor on the way down
      for (const n of ['dive', 'crater']) { S[n] = S[n].slice(); S[n][13] = 0.04 - S[n][2] - S[n][3] - def.blade.ang; }
    }
    const idle = (def.poses && def.poses.idle) || PO.idle;
    const K = { style, k, S };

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
        if (!(OV.human(f) ? OV.held('attack') : OV.st(f).hold) || t > CHARGE + (OV.human(f) ? 0.9 : 1.4)) { f.armor = 0; begin(f, swing(c), false); }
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


  // ---------------- starting them ----------------
  /** play an attack of our own */
  function begin(f, A, air) {
    f.buf = null;
    f.atk = A; f.atkI = f.def.combo.length - 1; f.atkAir = !!air;
    f.d = {};
    f.face();
    f.grav = 1; f.armor = 0; f.pup.trailOn = null;
    f.setState('attack', true);
    if (A.lunge) f.vx = f.facing * A.lunge;
    if (air) { f.vy = Math.min(f.vy, 120) * 0.35; f.grav = A.grav === undefined ? 0.45 : A.grav; }
    Au().play('swing');
  }
  OV.begin = begin;
  function dive(f) { begin(f, kit(f.def).dive, false); OV.tell('dive', f); }
  OV.dive = dive;
  /** properly in the air (a flyer cruising at fighting height counts as on their feet) */
  function high(f) { return !f.onGround && (!f.hovering() || f.y < f.def.fly.y - 70); }
  const near = (f, o, r) => Math.abs(o.x - f.x) < r && Math.abs(o.y - f.y) < r;

  const sa0 = F.startAttack;
  F.startAttack = function (i) {
    if (OV.human(this) && this.in.down && high(this)) { dive(this); return; }
    sa0.call(this, i);
  };

  const sd0 = F.startDash;
  F.startDash = function () {
    sd0.call(this);
    if (!OV.live(this.m)) return;
    const S = OV.st(this);
    S.dodged = false;
    // a CPU coming in: now and then it swings out of the dash
    S.cpuDash = !OV.human(this) && !this.d.back && (S.wantDash || Math.random() < (OV.smart(this) ? OV.smarts(this).dash : RATE[OV.level(this)]));
    S.wantDash = false;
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
    if (!OV.live(f.m)) { au0.call(f, dt); return; }
    const A = f.atk, S = OV.st(f), b = f.buf, t = f.st;
    if (A.ov === 'dive' && f.onGround && f.d.on) { land(f); return; }
    // out of a crater or a dash strike, straight into your own string
    if (OV.user(f) && !f.atkAir && A.link && t >= A.link && b && b.a === 'atk') { f.buf = null; f.startAttack(0); return; }
    // keep holding J after a jab and it turns into a smash
    if (OV.human(f) && !A.ov && !f.atkAir && f.atkI === 0 && S.hold > 0.2 && t > 0.14) { begin(f, kit(f.def).cock, false); return; }
    au0.call(f, dt);
  };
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
    const T = OV.st(tg), boss = !!tg.def.boss;
    if (r === 'block' || boss) { if (r !== 'block' && h.ov) OV.tell(h.ov, f, { tg, h }); return; }
    if (h.ov) OV.tell(h.ov, f, { tg, h, ko: r === 'ko' });
    if (r === 'ko' || tg.state !== 'launched') return;
    if (h.ov === 'crater' || h.ov === 'dash') { T.sent++; tg.vy *= LIFT[Math.min(T.sent, LIFT.length - 1)]; return; }
    if (h.ov === 'fall') { tg.vy = 1650; tg.vx = f.vx; return; }
  });
  // ---------------- every frame ----------------
  OV.before.push(function (f, S, dt) {
    if (!f.isHit()) { S.sent = 0; S.otg = {}; }
    if (S.counter > 0) S.counter -= dt;
    if (OV.human(f)) {
      S.hold = OV.held('attack') ? S.hold + dt : 0;
      const d = OV.held('down');
      if (S.parryT > 0) S.parryT -= dt;
      S.gap += dt;
      // a fresh tap of guard opens the window. Hammering the key doesn't
      if (d && !S.down) { S.parryT = S.gap > 0.34 ? PARRY : 0; S.gap = 0; }
      S.down = d;
    }
  });
  OV.tick.push(function (m) {
    // whoever got parried pays for it now, once their own move has let go of the frame
    for (const f of m.fighters) {
      const S = OV.st(f), q = S.reel;
      if (!q || m.hitstop > 0) continue;
      S.reel = null;
      const s = q.src;
      if (m.phase === 'fight' && s.hp > 0 && s.state !== 'ult' && s.state !== 'ko' && !s.isHit()) {
        s.interrupt();
        if (s.onGround) { s.setState('hurt', true); s.stun = q.stun; s.vx = q.dir * 300; } else s.launch(q.dir * 180, -420, 4);
      }
    }
  });

  // ---------------- parry, and the dodge ----------------
  const PARRY = 0.17;
  OV.defend.push(function (f, h, src, px, py, m) {
    if (!OV.user(f) || src === f || h.force || h.chip || m.phase !== 'fight' || m.timeStop || f.hp <= 0) return undefined;
    const S = OV.st(f), you = OV.human(f);
    // dashing through it, right as it lands
    if (f.state === 'dash' && f.inv > 0) {
      if (S.dodged || f.d.ov) return undefined;
      S.dodged = true;
      if (!you && Math.random() > OV.smarts(f).dodge) return undefined;
      f.inv = Math.max(f.inv, 0.34); f.dashCd = 0; f.airDashes = Math.max(1, f.airDashes); f.jumps = Math.max(1, f.jumps);
      S.counter = 1.5; S.counterK = you ? 1.35 : 1.2;
      FX.ring(f.x, f.y - 56, { r0: 20, r1: 210, life: 0.45, color: OV.rgb(f), w: 5 });
      FX.ring(f.x, f.y - 56, { r0: 10, r1: 120, life: 0.3, color: '255,255,255', w: 7 });
      m.flash('255,255,255', 0.25); m.cam.zoomPunch(0.07);
      Au().play('ching', 0.9);
      OV.tell('dodge', f, { src });
      return null;
    }
    if (f.inv > 0 || !(f.isFree() || f.state === 'blockstun') || !(you ? S.parryT > 0 : OV.cpuParry(f, h, src))) return undefined;
    // the guard came up just in time
    const dir = U.sign(src.x - f.x) || f.facing;
    S.parryT = 0; S.gap = 9;
    f.inv = Math.max(f.inv, 0.3); f.facing = dir; f.vx = -dir * 60; f.pup.flash = 0.1;
    if (f.state === 'blockstun') f.toFree();
    S.counter = 1.5; S.counterK = you ? 1.5 : 1.25;
    if (h.kind === 'proj') { h.dead = true; bolt(f, h, src, dir); } else if (!src.def.boss && !src.noStag && Math.abs(src.x - f.x) < 330) S.reel = { src, dir, stun: you ? 0.75 : 0.5 };
    const x = f.x + dir * 30, y = f.y - 64;
    FX.add({ type: 'star', x, y, size: 58, life: 0.18, color: '255,255,255', rot: 0.2, add: false });
    FX.ring(x, y, { r0: 14, r1: 150, life: 0.3, color: '255,255,255', w: 8 });
    FX.ring(x, y, { r0: 8, r1: 90, life: 0.22, color: OV.rgb(f), w: 6 });
    FX.sparks(x, y, 22, '255,236,170', dir > 0 ? 0 : Math.PI, 1.2, 900);
    m.flash('255,255,255', 0.3); m.hitstop = Math.max(m.hitstop, 0.12);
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
    if (!OV.user(src) || h.passive) return 1;
    const S = OV.st(src);
    if (S.counter <= 0 || tg.inv > 0) return 1;
    S.counter = 0;
    OV.tell('counter', src, { tg, h });
    return S.counterK;
  });

  // ---------------- CPU fighters ----------------
  /** how often a CPU's dash turns into a strike */
  const RATE = { easy: 0.05, normal: 0.18, hard: 0.34, showcase: 0.3 };
})();
