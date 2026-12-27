/* =====================================================================
   THE DECIDER — The Undecided
   He's never won anything on purpose. He's got a bag of junk, and an
   idea. Three ideas. He'll know which one it was in a minute.

   Three of his moves are QUESTIONS, and Y, U and I are the answers:

                      Y on the ground   U in the air     I guarding, or far off
     GET IN           office chair      pogo stick       a very big firework
     HIT IT           a fish            a fly swatter    the fridge
     THROW IT         a bowling ball    a vacuum cleaner a present

   Every question has the same key, so once you know it you know it. Right,
   and it works. Wrong, and it works on him instead. Either way it's marked
   on his answer sheet. TAKE IT BACK runs the last answer backwards and asks
   the question again (what it did to them still happened), and ALL OF THE
   ABOVE is everything on the sheet, at once.

   (He's drawn a frame at a time. All the drawings are in dither-art.js.)
   Unlock: the box on the title screen.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, PO = SL.POSES, E = U.ease, A = SL.DitherArt, { sin, cos, min, max, abs, PI, floor, round } = Math, TAU = PI * 2;
  const Au = () => SL.Audio, { K, S, T, Q, cel, at, palOf, put, box, oval, ink, line, smear } = A;
  const RGB = '238,176,46', IN = 0, HIT = 1, THROW = 2, BACK = 3, ALL = 4;
  const HURT = { hurt: 1, launched: 1, frozen: 1, dazed: 1, stone: 1 };

  // ---------------- the element: bits and bobs ----------------
  const JUNK = ['229,83,61', '54,181,156', '255,207,58', '127,77,156', '95,169,201'];
  const bits = (x, y, n, sp, cols) => { for (let i = 0; i < n; i++) FX.add({ type: 'pixel', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-1, 1) * (sp || 280), vy: U.rand(-1.2, -0.2) * (sp || 280), ay: 1500, life: U.rand(0.4, 0.75), size: U.rand(5, 10), color: U.pick(cols || JUNK), rot: U.rand(0, 6), vr: U.rand(-12, 12), add: false }); };
  SL.Elements.junk = {
    rgb: RGB, card: 'mote', sfx: 'punch',
    hit(x, y, p) { bits(x, y, 2 + round(p * 3), 320); FX.add({ type: 'star', x, y, life: 0.16, size: 22 + 16 * p, color: '255,244,217', rot: Math.random() * 6, alpha: 0.95 }); },
    jump(x, y) { FX.dust(x, y, 4); }, mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx, vy, ay: 900, life: 0.5, size: 6, color: U.pick(JUNK), add: false }); },
  };

  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const loose = (o) => !o.def.boss && !o.noStag, live = (o) => HURT[o.state] && o.hp > 0, seen = (o) => o.hp > 0 && !(o.kv && o.kv.hide);
  const human = (f) => !!(f.m && f === f.m.player), cpu = (f) => !!(f.ctrl && f.ctrl.L && !human(f)), soft = (f) => SL.vsHuman(f);
  const hitAt = (f, x, y, hw, hh, o) => f.hitbox(Object.assign({ attach: null, flip: false, x, y, hw, hh, life: 0.07, clash: false, element: 'junk' }, o));
  const readyT = (f, a, b) => (soft(f) ? b : a);
  const edge = (f, x, r) => U.clamp(x, r, f.m.arena.width - r);
  const strike = (f, o, h) => { const c = o.center(); return o.takeHit(Object.assign({ clash: false, element: 'junk', x: f.x, kbDir: U.sign(o.x - f.x) || f.facing, stun: 0.5 }, h), f, c.x, c.y); };
  const pin = (o, x, y) => { o.x = x; o.y = y; o.vx = o.vy = 0; o.onGround = false; o.plat = null; };
  const hang = (f, dt) => { if (!f.onGround) { f.vy = U.damp(f.vy, -10, 12, dt); f.grav = 0.12; f.vx = U.damp(f.vx, 0, 6, dt); } else f.vx = U.damp(f.vx, 0, 12, dt); };
  const down = (f, o, v) => { if (!loose(o)) return; o.vy = v || 1650; o.vx = f.facing * 80; o.bounced = false; if (o.state === 'launched') o._dtB = f; f.m.cam.shake(6); };
  function spring(f, o) { if (!o || o._dtB !== f) return; if (o.state !== 'launched') { if (o.state !== 'ko') o._dtB = null; } else if (o.bounced && o.vy < 0) { o._dtB = null; o.vy = -840; o.vx *= 0.6; FX.dust(o.x, 0, 10); f.m.cam.shake(6); Au().play('heavy', 0.6); } }
  /** he can hurt himself. He can't knock himself out (he'd have managed it by now) */
  const oops = (f, n) => { const v = min(f.hp - 1, n); if (v > 0) { f.hp -= v; f.d.self = (f.d.self || 0) + v; } f.hitShake = 0.12; };
  const boom = (x, y, s) => { FX.add({ type: 'star', x, y, life: 0.2, size: 60 * s, size1: 120 * s, color: '255,255,255', rot: Math.random() * 6 }); FX.ring(x, y, { r0: 10, r1: 150 * s, life: 0.32, color: '255,207,58', w: 9, add: false }); FX.ring(x, y, { r0: 6, r1: 96 * s, life: 0.26, color: '229,83,61', w: 7, add: false }); for (let i = 0; i < 16 * s; i++) { const a = Math.random() * TAU, v = U.rand(240, 720) * s; FX.add({ type: 'star', x, y, vx: cos(a) * v, vy: sin(a) * v, ay: 700, drag: 2, life: U.rand(0.35, 0.7), size: U.rand(8, 16), size1: 2, color: U.pick(JUNK), rot: a }); } };

  /** something that happens in the world for a bit. step(dt) and draw(ctx, t, k) */
  class Prop {
    constructor(f, o) { this.kind = 'fx'; this.layer = o.layer || 'front'; this.raw = true; this.dead = false; this.f = f; this.t = 0; this.life = o.life; this.S = o.step; this.D = o.draw; this.keep = o.keep; }
    update(dt, m) { m = m || this.f.m; this.t += dt; if (!this.keep && m.phase !== 'fight') { this.gone = (this.gone || 0) + dt; if (this.gone > 0.25) { this.dead = true; return; } } else if (this.S) this.S(dt, m); if (this.t > this.life) this.dead = true; }
    draw(ctx) { ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; if (this.gone) ctx.globalAlpha = max(0, 1 - this.gone * 4); this.D(ctx, this.t, min(1, this.t / this.life)); ctx.restore(); }
  }
  const prop = (f, o) => f.m.addEnt(new Prop(f, o));

  // =====================================================================
  // ANYTHING INTO ANYTHING
  // =====================================================================
  const stop = (f) => { if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, f.m); f.armor = 0; f.grav = 1; f.pup.trailOn = null; f.pup.alpha = 1; };
  function chain(f, minT) {
    if (!f.d || !f.d.landed || f.st < (minT || 0.05)) return false; const m = f.m; if (!f.buf && cpu(f)) cpuChain(f); const b = f.buf; if (!b) return false;
    if (b.a === 'jump') { f.buf = null; stop(f); f.onGround = false; f.plat = null; f.vy = -f.def.stats.jump * 0.94; f.jumps = max(0, (f.maxJumps || 2) - 1); f.setState('air', true); FX.dust(f.x, f.y, 4); return true; }
    if (b.a === 'ab' && f.cds[b.i] <= 0 && f.abilityOK(b.i) && !(f.state === 'ability' && f.abI === b.i)) { f.buf = null; stop(f); f.startAbility(b.i); return true; }
    if (b.a === 'atk' && f.state === 'ability') { f.buf = null; stop(f); f.setState(f.onGround ? 'idle' : 'air', true); f.startAttack(0); return true; }
    if (b.a === 'dash' && f.dashCd <= 0 && (f.onGround || f.airDashes > 0) && f.state === 'ability') { f.buf = null; stop(f); f.startDash(); return true; }
    if (b.a === 'ult' && f.canUlt()) { f.buf = null; stop(f); m.startUlt(f); return true; }
    return false;
  }
  function cpuChain(f) {
    const o = f.opp, L = f.ctrl.L, M = f.dt; if (!M || !live(o) || Math.random() > (L.abil || 0.7) * (soft(f) ? 0.1 : 0.2)) return; if (f.state === 'attack' && !f.atkAir && f.atkI < 2 && o.state === 'hurt') return; const dist = abs(o.x - f.x), high = f.y - o.y, ok = (i) => f.cds[i] <= 0 && f.abilityOK(i) && !(f.state === 'ability' && f.abI === i), ab = (i) => { f.buf = { a: 'ab', i, t: 0.1 }; };
    if (ok(ALL) && M.L.length >= 3 && dist < 620 && Math.random() < 0.5) return ab(ALL); if (ok(BACK) && f.state === 'ability' && M.last && f.m.t - M.last.t < 1.6 && dist < 460 && Math.random() < 0.35) return ab(BACK);
    if (o.state === 'launched' && f.onGround && dist < 170 && high > 40 && high < 280 && Math.random() < (f.state === 'attack' ? 0.4 : 0.5)) { f.buf = { a: 'jump', t: 0.1 }; return; } if (dist < 130 && high < 150 && f.state === 'ability' && Math.random() < 0.7) { f.buf = { a: 'atk', t: 0.1 }; return; }
    const q = [IN, HIT, THROW].filter((i) => ok(i) && (i !== HIT || dist < 190)); if (q.length && Math.random() < 0.8) return ab(U.pick(q)); if (!q.length && o.state === 'launched' && f.onGround && dist < 200 && high > 40 && high < 280) f.buf = { a: 'jump', t: 0.1 };
  }

  // =====================================================================
  // THE QUESTIONS
  // =====================================================================
  const KEYS = () => (SL.Play && SL.Play.LABEL ? SL.Play.LABEL.ab : ['Y', 'U', 'I', 'O', 'P']);
  const ASK = ['HOW DO I GET OVER THERE?', 'WHAT DO I HIT IT WITH?', 'WHAT DO I THROW?'], FAR = [400, 190, 470];
  /** where they are, and so what the answer is: 0 on the ground, 1 in the air, 2 guarding, or a long way off. Near the line, either will do */
  function right(f, q, c) { const o = f.opp, air = o.state === 'launched' || o.y < -56, g = o.state === 'block' || o.state === 'blockstun', d = abs(o.x - f.x); return c === 1 ? air : air ? false : c === 2 ? g || d > FAR[q] - 50 : !g && d < FAR[q] + 60; }
  const best = (f, q) => { for (const c of [1, 0, 2]) if (right(f, q, c)) return c; return 0; };
  const GAD = [['OFFICE CHAIR', 'POGO STICK', 'FIREWORK'], ['FISH', 'FLY SWATTER', 'FRIDGE'], ['BOWLING BALL', 'VACUUM CLEANER', 'PRESENT']];
  /** each of them, small, in the middle of a card */
  const PIC = [
    (c, B) => put(c, 0, 22, 0, 0.54, () => Q.chair(c, B, 0, 0)), (c, B) => put(c, 0, 25, 0.24, 0.6, () => Q.pogo(c, B, 0, 0)), (c, B) => put(c, 6, 3, -0.7, 0.36, () => Q.rocket(c, B, 0, 0)),
    (c, B) => put(c, -21, 9, -0.4, 0.58, () => Q.fish(c, B, 0, 0)), (c, B) => put(c, -21, 21, -0.8, 0.52, () => Q.swat(c, B, 0, 1)), (c, B) => put(c, 0, 25, 0.06, 0.4, () => Q.fridge(c, B, 0)),
    (c, B) => put(c, 0, 0, 0, 1.05, () => Q.ball(c, B, 0, 0)), (c, B) => put(c, 0, 19, 0, 0.8, () => Q.vac(c, B, 0, 0)), (c, B) => put(c, 0, 23, 0, 0.9, () => Q.parcel(c, B, 0, 0)),
  ];
  const HINT = [ // when it's the right one: them standing, them in the air, them behind a guard or miles away
    (c, B) => { line(c, B, [[-13, 6], [13, 6]], 2.2); oval(c, 0, -5, 3, 3); c.fillStyle = B.ink; c.fill(); line(c, B, [[0, -2], [0, 2], [-3, 6]], 2.2); line(c, B, [[0, 2], [3, 6]], 2.2); },
    (c, B) => { line(c, B, [[-13, 6], [13, 6]], 2.2); oval(c, 0, -9, 3, 3); c.fillStyle = B.ink; c.fill(); line(c, B, [[-4, -8], [0, -5], [4, -8]], 2); line(c, B, [[0, -6], [0, -2], [-3, 1]], 2.2); line(c, B, [[0, -2], [3, 1]], 2.2); line(c, B, [[9, 3], [9, -8], [6, -5]], 2); line(c, B, [[9, -8], [12, -5]], 2); },
    (c, B) => { c.beginPath(); c.moveTo(-13, -8); c.lineTo(-3, -8); c.lineTo(-3, 0); c.quadraticCurveTo(-4, 5, -8, 7); c.quadraticCurveTo(-12, 5, -13, 0); c.closePath(); c.fillStyle = B.ink; c.fill(); line(c, B, [[2, 0], [14, 0]], 2.2); line(c, B, [[10, -4], [14, 0], [10, 4]], 2.2); },
  ];
  /** one card. W 76, H 92, middle at 0,0 */
  function card(c, B, g, o) {
    o = o || {}; box(c, -38, -46, 76, 92, 9); ink(c, B, o.out ? '#b9b6ad' : o.fill || '#fffdf4', 3.6); box(c, -32, -34, 64, 56, 5); c.fillStyle = o.out ? '#a9a69d' : o.back || '#ffe9ad'; c.fill(); if (o.out) c.globalAlpha *= 0.45; PIC[g](c, B); if (o.out) c.globalAlpha /= 0.45; if (!o.plain) put(c, 0, 35, 0, 0.92, () => HINT[g % 3](c, B));
    if (o.key) { oval(c, -33, -42, 13, 13); ink(c, B, o.hot ? B.gold : B.pack, 3); c.font = '700 17px "Rajdhani", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.hot || B.pen ? B.ink : '#ffffff'; c.fillText(o.key, -33, -41); c.textBaseline = 'alphabetic'; }
    if (o.out) { line(c, B, [[-26, -28], [26, 16]], 9); line(c, B, [[26, -28], [-26, 16]], 9); line(c, B, [[-26, -28], [26, 16]], 4.6, B.red); line(c, B, [[26, -28], [-26, 16]], 4.6, B.red); }
  }
  const mark = (c, B, ok, k, s) => { c.save(); c.scale((s || 1) * k, (s || 1) * k); if (ok) { line(c, B, [[-22, 0], [-6, 17], [25, -20]], 17); line(c, B, [[-22, 0], [-6, 17], [25, -20]], 9.6, '#4cc48f'); } else { for (const V of [[[-18, -18], [18, 18]], [[18, -18], [-18, 18]]]) line(c, B, V, 17); for (const V of [[[-18, -18], [18, 18]], [[18, -18], [-18, 18]]]) line(c, B, V, 9.6, B.red); } c.restore(); };

  /** the three of them, over his head */
  class Cards {
    constructor(f, q, out) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.q = q; this.t = 0; this.c = -1; this.ct = 0; this.ok = false; this.out = out === undefined ? -1 : out; this.x = f.x; this.y = f.y; }
    at(i) { return [this.x + (i - 1) * 86, max(this.y - 232, -470)]; }
    update(dt, m) { m = m || this.f.m; const f = this.f; this.t += dt; if (this.c < 0) { this.x = U.damp(this.x, edge(f, f.x, 140), 18, dt); this.y = U.damp(this.y, f.y, 18, dt); if (f.state !== 'ability' || m.phase !== 'fight') this.dead = true; } else { this.ct += dt; if (this.ct > 0.75) this.dead = true; } }
    pick(c, ok) { this.c = c; this.ok = ok; this.ct = 0; }
    draw(ctx) {
      const f = this.f, B = palOf(f.pup), Y = KEYS(), hot = this.c < 0 && this.t > 0.42 ? best(f, this.q) : -1; ctx.lineJoin = ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const [x, y] = this.at(i), n = floor(this.t * 24) - i, pop = n < 0 ? 0 : [0.4, 1.16, 0.95, 1][min(3, n)]; if (!pop) continue; let k = pop, a = 0, dy = 0, al = 1; if (this.c >= 0) { const u = this.ct; if (i === this.c) { k = 1.22; dy = -8; al = u > 0.5 ? 1 - (u - 0.5) / 0.25 : 1; if (!this.ok) a = 0.09 * sin(floor(u * 24) * 2) * max(0, 1 - u * 2); } else { dy = 900 * u * u; a = (i - 1 || 0.4) * u * 3; al = max(0, 1 - u * 2.6); } } else if (i === hot && this.t % 0.5 < 0.25) a = (floor(this.t * 16) % 2 ? 1 : -1) * 0.06;
        if (al <= 0.02) continue; ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y + dy); ctx.rotate(a); ctx.scale(k, k); card(ctx, B, this.q * 3 + i, { key: Y[i], hot: i === hot, out: i === this.out }); if (i === this.c && this.ct > 0.04) put(ctx, 14, -6, this.ok ? -0.08 : 0.1, 1, () => mark(ctx, B, this.ok, [1.7, 1.1, 1][min(2, floor((this.ct - 0.04) * 24))], 1.1)); ctx.restore();
      }
      if (this.c < 0 && this.t > 0.06 && !SL.Settings.get('hideCallouts')) { const [, y] = this.at(1); ctx.font = '25px ' + SL.UI.HAND; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.strokeStyle = B.ink; ctx.strokeText(ASK[this.q], this.x, y - 64); ctx.fillStyle = '#ffffff'; ctx.fillText(ASK[this.q], this.x, y - 64); }
    }
  }
  /** what it says when it goes wrong. It's always something */
  const NOPE = [
    ['Four wheels. No plan.', 'The chair had somewhere to be.', 'It\'s an office chair. He\'s not in an office.'], ['Up was the easy part.', 'He remembered to go up. That was all he remembered.', 'What goes up.'], ['There\'s an arrow on it. It says THIS WAY.', 'Light it, and then LET GO.', 'He was standing at the wrong end.'],
    ['The fish had a point.', 'Slapped. By lunch.', 'It\'s not even his fish.'], ['Got it.', 'There was a fly. There still is.', 'Right on the nose.'], ['It was full.', 'He should have taken the milk out first.', 'Lift with your legs, they said.'],
    ['Gravity: still on.', 'That was his good foot.', 'They do give you special shoes.'], ['Other end. OTHER END.', 'It does get right into the corners.', 'Never blow into it. Never.'], ['He never could wait for his birthday.', 'It was addressed to them.', 'To: whoever opens this.'],
  ], LATE = ['Time\'s up.', 'Pens down.', 'He was going to say the middle one.'];
  /** the slip of paper it's written on */
  function slip(f, s) {
    if (SL.Settings.get('hideCallouts')) return; let x = f.x, y = max(f.y - 164, -400); prop(f, { life: 1.5, step(dt) { x = U.damp(x, edge(f, f.x, 220), 6, dt); }, draw(ctx, t) { const B = palOf(f.pup), n = floor(t * 24), k = [0.5, 1.12, 0.96, 1][min(3, n)], al = t > 1.3 ? 1 - (t - 1.3) / 0.2 : 1; ctx.globalAlpha *= max(0, al); ctx.font = '23px ' + SL.UI.HAND; const w = ctx.measureText(s).width; ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.015); box(ctx, -w / 2 - 38, -19, w + 58, 38, 5); ink(ctx, B, '#fffdf4', 3.4); put(ctx, -w / 2 - 34, 0, 0.1, 1, () => mark(ctx, B, false, n < 3 ? 1.4 : 1, 0.62)); ctx.fillStyle = B.ink; ctx.textAlign = 'left'; ctx.fillText(s, -w / 2 - 6, 8); } });
  }
  const note = (f, g, ok) => { const M = f.dt; if (!M) return; M.L.push({ g, ok }); if (M.L.length > 4) M.L.shift(); M.pop = 1; };

  function answer(f, c) {
    const d = f.d, q = d.q, m = f.m, ok = c >= 0 && right(f, q, c); f.face(); d.c = c; d.t1 = f.st; d.ok = ok; d.go = true; d.g = q * 3 + c; if (d.cards) d.cards.pick(c, ok); f.grav = 1; f.armor = 0;
    f.dt.last = { q, c, ok, t: m.t, x: f.x, y: f.y, facing: f.facing, self: 0, d };
    if (c < 0) { slip(f, U.pick(LATE)); Au().play('honk', 0.6); return; }
    note(f, d.g, ok); if (ok) { say(f.x, f.y - 162, GAD[q][c], '#ffcf3a', 30); Au().play('ching', 0.55); for (const i of [IN, HIT, THROW]) if (i !== q) f.cds[i] = max(0, f.cds[i] - 1.2); } else { Au().play('honk', 0.5); slip(f, U.pick(NOPE[d.g])); }
  }
  const GRAB = 0.066;

  // =====================================================================
  // WHAT HAPPENS WHEN HE'S RIGHT. u: seconds since he said so
  // =====================================================================
  const YES = [
    // the office chair. Wheee
    (f, u, dt, m, d) => {
      const o = f.opp, D = f.facing, T0 = readyT(f, GRAB, 0.24), gap = (o.x - f.x) * D; if (u < T0) { cel(f.pup, u < GRAB ? 'grab' : 'chair', u); f.vx *= 0.8; return false; } if (!f.onGround) { f.vy = max(f.vy, 500); }
      if (d.tc === undefined) { cel(f.pup, 'spin', u); f.vx = D * (gap > 90 ? 900 : 260); if (floor(u * 20) !== floor((u - dt) * 20)) FX.dust(f.x - D * 20, f.y, 1, -D); if (f.at(d.t1 + T0)) Au().play('dash', 0.7); if ((gap < 92 && gap > -60 && abs(o.y - f.y) < 130) || u > T0 + 0.52) { d.tc = u; d.n = 0; } return false; }
      const v = u - d.tc, H = [0, 0.075, 0.15, 0.235]; f.vx = v < 0.235 ? D * U.clamp((gap - 56) * 9, -120, 700) : U.damp(f.vx, D * 60, 8, dt); cel(f.pup, v < 0.21 ? 'spin' : 'chairHit', v < 0.21 ? u : v - 0.21, v >= 0.21);
      if (d.n < 4 && v >= H[d.n]) { const last = d.n === 3; d.n++; hitAt(f, f.x + D * (last ? 58 : 20), f.y - 56, last ? 54 : 72, 50, { dmg: last ? 20 : 6, kb: last ? [240, -760] : [40, -10], kbDir: D, launch: last, heavy: last, stun: 0.4, noCombo: !last && d.n > 1, daze: 0 }); Au().play(last ? 'heavy' : 'whoosh', last ? 0.7 : 0.4); if (last) m.cam.shake(7); }
      if (v > 0.27 && chain(f, 0.1)) return false; return v > 0.52;
    },
    // the pogo stick
    (f, u, dt, m, d) => {
      const o = f.opp, T0 = readyT(f, GRAB + 0.05, 0.26); f.face(); if (u < T0) { cel(f.pup, u < GRAB ? 'grab' : 'pogo', u, true); f.vx *= 0.7; if (!f.onGround) hang(f, dt); d.y0 = f.y; return false; } const D = f.facing;
      if (d.th === undefined) { const v = u - T0; if (!d.up) { d.up = 1; Au().play('boing', 0.8); FX.dust(f.x, f.y, 8); f.onGround = false; f.plat = null; f.jumps = max(f.jumps, 1); } f.grav = 0; const ty = max(o.y + 72, -560); f.vy = U.clamp((ty - f.y) * 14, -1900, 500); f.vx = U.clamp((o.x - D * 8 - f.x) * 13, -1200, 1200); cel(f.pup, 'boing', v, true); if ((abs(f.y - ty) < 40 && abs(o.x - f.x) < 60) || v > 0.24) { d.th = u; f.vy = 60; f.vx *= 0.2; hitAt(f, f.x + D * 6, f.y - 118, 64, 66, { dmg: 24, kb: [50, -800], kbDir: D, launch: true, heavy: true, onHit(tg, r) { if (r === 'hit') { Au().play('bonk', 0.9); say(f.x, f.y - 150, 'BOINK', '#ffcf3a', 30); } } }); m.cam.shake(6); } return false; }
      const v = u - d.th; f.grav = 0.32; cel(f.pup, 'bonk', v, true); if (v > 0.08 && chain(f, 0.1)) return false; return v > 0.3;
    },
    // the firework. He's on it
    (f, u, dt, m, d) => {
      const o = f.opp, T0 = readyT(f, 0.14, 0.36), D = f.facing, gap = (o.x - f.x) * D; if (u < T0) { cel(f.pup, u < GRAB ? 'grab' : 'fuse', u); hang(f, dt); if (f.at(d.t1 + GRAB)) Au().play('fuse', 0.7); d.y0 = f.y; return false; }
      if (d.te === undefined) { const v = u - T0; if (v < dt * 1.5) { Au().play('rocket', 0.9); m.cam.shake(6); f.onGround = false; f.plat = null; } f.grav = 0; f.onGround = false; const ty = min(-6, seen(o) && gap > 0 ? min(o.y, 0) + 4 : f.y); f.vy = U.clamp((ty - f.y) * 8, -500, 500); f.vx = D * min(1750, 900 + v * 3400); f.armor = 1; cel(f.pup, 'zoom', u); if (Math.random() < 0.8) FX.add({ type: 'star', x: f.x - D * 80, y: f.y - 50 + U.rand(-10, 10), vx: -D * U.rand(100, 300), vy: U.rand(-80, 80), life: 0.4, size: U.rand(8, 16), size1: 2, color: U.pick(JUNK), rot: v * 9 });
        const wall = f.x < 60 || f.x > m.arena.width - 60; if ((gap < 96 && gap > -40 && abs(o.y - f.y) < 150 && seen(o)) || v > 0.78 || wall) { d.te = u; f.armor = 0; const X = f.x + D * 70, Y = f.y - 54; boom(X, Y, 1.15); Au().play('boom', 1); m.cam.shake(14); hitAt(f, X, Y, 118, 96, { dmg: 34, kb: [380, -640], kbDir: D, launch: true, heavy: true, guardBreak: true, life: 0.09 }); f.vx = -D * 240; f.vy = -700; f.grav = 1; f.spin = 0; } return false; }
      const v = u - d.te; f.grav = 1; cel(f.pup, 'tumble', v); if (v > 0.16 && chain(f, 0.1)) return false; return v > 0.34 || (f.onGround && v > 0.1);
    },
    // the fish. Slap, slap, and one from underneath
    (f, u, dt, m, d) => {
      const o = f.opp, D = f.facing, gap = (o.x - f.x) * D, T0 = readyT(f, GRAB, 0.2), H = [T0, T0 + 0.13, T0 + 0.33]; if (!f.onGround) hang(f, dt); if (u < T0) { cel(f.pup, u < GRAB * 0.7 ? 'grab' : 'fish0', u); f.vx = D * min(500, max(0, gap - 90) * 6); return false; }
      f.vx = u < H[2] ? D * U.clamp((gap - 86) * 9, 0, 620) : U.damp(f.vx, 0, 12, dt); if (u < H[1]) cel(f.pup, 'fish1', u - H[0], true); else if (u < H[1] + 0.12) cel(f.pup, 'fish2', u - H[1], true); else cel(f.pup, 'fish3', u - H[1] - 0.12, true);
      d.n = d.n || 0; if (d.n < 3 && u >= H[d.n]) { const i = d.n++, last = i === 2; hitAt(f, f.x + D * 74, f.y - (last ? 90 : 70), 66, last ? 96 : 52, { dmg: [10, 10, 20][i], kb: last ? [80, -930] : [60, -10], kbDir: D, launch: last, heavy: last, stun: 0.42, onHit(tg, r) { if (r === 'hit') Au().play('splat', last ? 1 : 0.7); } }); Au().play('whoosh', 0.7); if (last) m.cam.shake(8); }
      if (u > H[2] + 0.05 && chain(f, 0.1)) return false; return u > H[2] + 0.3;
    },
    // the swatter. Down they go
    (f, u, dt, m, d) => {
      const o = f.opp, D = f.facing, T0 = readyT(f, GRAB + 0.06, 0.28), gap = (o.x - f.x) * D; if (u < T0) { cel(f.pup, u < GRAB * 0.7 ? 'grab' : 'swat0', u, true); f.grav = 0.1; const ty = min(0, o.y + 40); if (o.y < -90 && loose(o)) { f.onGround = false; f.plat = null; f.vy = U.clamp((ty - f.y) * 16, -1700, 400); } else if (!f.onGround) hang(f, dt); f.vx = D * U.clamp((gap - 80) * 11, -300, 1000); return false; }
      f.grav = 0.25; f.vx = U.damp(f.vx, 0, 12, dt); if (!f.onGround) f.vy = U.clamp(f.vy, -60, 160); cel(f.pup, 'swat1', u - T0, true); if (!d.did) { d.did = 1; Au().play('whoosh', 1); hitAt(f, f.x + D * 84, f.y - 78, 86, 104, { dmg: 24, kb: [60, 1550], kbDir: D, launch: true, heavy: true, onHit(tg, r) { if (r === 'hit') { Au().play('splat', 1); Au().play('thunk', 0.9); say(tg.x, tg.y - 60, 'SPLAT', '#ff9a86', 34); down(f, tg, 1700); } } }); m.cam.shake(7); }
      if (u > T0 + 0.07 && chain(f, 0.1)) return false; return u > T0 + 0.27;
    },
    // the fridge. He only has to push it
    (f, u, dt, m, d) => {
      const T0 = readyT(f, GRAB + 0.1, 0.4), D = f.facing; f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround) { f.vy = max(f.vy, 300); } if (u < T0) { cel(f.pup, u < GRAB ? 'grab' : 'fridge0', u - GRAB); if (f.at(d.t1 + GRAB)) { Au().play('thunk', 0.9); m.cam.shake(5); } return false; }
      cel(f.pup, 'fridge1', u - T0, true); if (!d.did) { d.did = 1; Au().play('slide', 0.9); m.cam.shake(7); fridge(f, f.x + D * 90, D); } if (u > T0 + 0.1 && chain(f, 0.1)) return false; return u > T0 + 0.36;
    },
    // the bowling ball
    (f, u, dt, m, d) => {
      const T0 = readyT(f, GRAB + 0.04, 0.26), D = f.facing; f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround) hang(f, dt); if (u < T0) { cel(f.pup, u < GRAB * 0.6 ? 'grab' : 'ball0', u, true); return false; } cel(f.pup, 'ball1', u - T0, true); if (!d.did) { d.did = 1; Au().play('whoosh', 0.8); roll(f, f.x + D * 56, f.y, D); } if (u > T0 + 0.08 && chain(f, 0.1)) return false; return u > T0 + 0.26;
    },
    // the vacuum cleaner: in one end
    (f, u, dt, m, d) => {
      const o = f.opp, D = f.facing, T0 = readyT(f, GRAB, 0.22), PT = 0.2, X = f.x + D * 60, Y = f.y - 22; if (!f.onGround) hang(f, dt); else f.vx = U.damp(f.vx, 0, 14, dt);
      if (u < T0) { cel(f.pup, u < GRAB * 0.7 ? 'grab' : 'vac0', u); if (f.at(d.t1 + 0.02)) Au().play('charge', 0.7); return false; }
      if (d.r === undefined) { d.r = seen(o) && abs(o.x - f.x) < 700 && abs(o.y - f.y) < 560 ? strike(f, o, { dmg: 8, kb: [30, -200], launch: true, kbDir: -D }) : null; d.x0 = o.x; d.y0 = o.y; d.got = d.r === 'hit' && loose(o); Au().play('slide', 0.8); if (d.r) d.landed = true; const q = () => o.center(); prop(f, { life: PT + 0.05, draw(ctx, t) { const B = palOf(f.pup), a = { x: f.x + D * 62, y: f.y - 76 }, b = d.got ? q() : { x: f.x + D * 460, y: f.y - 190 }, s = floor(t * 24); for (let i = 0; i < 6; i++) { const v = (i / 6 + s * 0.29) % 1, x = U.lerp(b.x, a.x, v), y = U.lerp(b.y, a.y, v), w = (1 - v) * 46 + 9; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(x, y, w * 0.4, w, Math.atan2(b.y - a.y, b.x - a.x), 0, TAU); ctx.strokeStyle = i % 2 ? '#ffffff' : B.steel; ctx.lineWidth = 4; ctx.stroke(); } } }); }
      const v = u - T0; if (v < PT) { cel(f.pup, 'vac1', u); if (d.got) { if (o.state !== 'launched') d.got = false; else { const k = E.in(min(1, v / PT)); pin(o, U.lerp(d.x0, X, k), U.lerp(d.y0, Y, k)); o.pup && (o.pup.rotKick = k * 9); } } return false; }
      if (!d.did) { d.did = 1; Au().play('pop', 1); FX.ring(X, f.y - 66, { r0: 8, r1: 80, life: 0.22, color: '255,255,255', w: 7, add: false }); hitAt(f, X + D * 20, f.y - 64, 74, 86, { dmg: 18, kb: [40, -760], kbDir: D, launch: true, heavy: true }); m.cam.shake(6); } cel(f.pup, 'vac2', v - PT, true); if (v > PT + 0.06 && chain(f, 0.1)) return false; return v > PT + 0.28;
    },
    // the present. Whatever's in it is facing him
    (f, u, dt, m, d) => {
      const T0 = readyT(f, GRAB + 0.05, 0.26), D = f.facing; f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround) hang(f, dt); if (u < T0) { cel(f.pup, u < GRAB * 0.6 ? 'grab' : 'mail0', u, true); return false; } cel(f.pup, 'mail1', u - T0, true); if (!d.did) { d.did = 1; Au().play('whoosh', 0.7); mail(f, f.x + D * 40, f.y - 96, D); } if (u > T0 + 0.1 && chain(f, 0.1)) return false; return u > T0 + 0.3;
    },
  ];

  // ---------------- and off it goes ----------------
  function fridge(f, x, D, o2) {
    const S2 = { x, v: 1150, a: 0.62, hit: 0, sx: 0 }; prop(f, { life: 1.15, step(dt, m) { const t = this.t; S2.a = U.damp(S2.a, PI / 2, 20, dt); S2.v = U.damp(S2.v, 0, S2.hit ? 9 : 2.6, dt); S2.x = edge(f, S2.x + D * S2.v * dt, 40); if (t < 0.55 && Math.random() < 0.6) FX.dust(S2.x - D * 40, 0, 1, -D); const o = f.opp; if (!S2.hit && S2.v > 160 && seen(o) && o.inv <= 0 && abs(o.x - S2.x) < 88 && o.y > -110) { S2.hit = 1; const r = strike(f, o, Object.assign({ dmg: 32, kb: [300, -700], kbDir: D, launch: true, heavy: true, guardBreak: true, x: S2.x - D * 80 }, o2)); if (r) { Au().play('clang', 1); Au().play('heavy', 0.9); m.cam.shake(12); bits(o.x, -60, 10, 420, ['255,244,217', '207,217,222', '255,207,58']); if (f.d) f.d.landed = true; } } },
      draw(ctx, t) { const B = palOf(f.pup), al = t > 0.95 ? 1 - (t - 0.95) / 0.2 : 1; ctx.globalAlpha *= al; if (S2.v > 200) smear(ctx, [[S2.x - D * 260, -34], [S2.x - D * 40, -34]], 54, '#fff4d9', 0.7); ctx.translate(S2.x - D * 62, -37 * sin(S2.a)); ctx.scale(D, 1); ctx.rotate(S2.a); Q.fridge(ctx, B, t); } });
  }
  function roll(f, x, y0, D) {
    const S2 = { x, y: min(0, y0) - 19, vy: 0, v: 1180, a: 0, hit: 0 }; prop(f, { life: 1.1, step(dt, m) { S2.vy += 2600 * dt; S2.y = min(-19, S2.y + S2.vy * dt); if (S2.y >= -19) S2.vy = 0; S2.x += D * S2.v * dt; S2.a += dt * 20; const o = f.opp; if (S2.x < 20 || S2.x > m.arena.width - 20) { this.dead = true; Au().play('thunk', 0.6); bits(S2.x, -20, 6, 260, ['79,95,196', '143,156,240']); return; } if (floor(this.t * 18) !== floor((this.t - dt) * 18)) FX.dust(S2.x - D * 16, 0, 1, -D);
      if (!S2.hit && seen(o) && o.inv <= 0 && abs(o.x - S2.x) < 40 && o.y > -58 && S2.y > -90) { S2.hit = 1; const r = strike(f, o, { dmg: 23, kb: [170, -800], kbDir: D, launch: true, heavy: true, x: S2.x - D * 60 }); if (r === 'hit') { Au().play('thunk', 1); Au().play('clack', 1); m.cam.shake(8); say(o.x, o.y - 160, 'STRIKE!', '#ffcf3a', 36); pins(f, o.x, D); if (f.d) f.d.landed = true; } else if (r === 'block') { S2.v *= 0.2; this.life = this.t + 0.25; } } },
      draw(ctx) { const B = palOf(f.pup); smear(ctx, [[S2.x - D * 120, S2.y], [S2.x, S2.y]], 34, B.ball, 0.75); put(ctx, S2.x, S2.y, 0, 1, () => Q.ball(ctx, B, 0, D * S2.a)); } });
  }
  /** there were pins. There weren't a moment ago */
  function pins(f, x, D) { for (let i = 0; i < 6; i++) { const q = { x: x + U.rand(-30, 30), y: -20, vx: D * U.rand(40, 460), vy: U.rand(-900, -420), a: U.rand(-1, 1), va: U.rand(-16, 16) }; prop(f, { life: 0.75, step(dt) { q.vy += 2200 * dt; q.x += q.vx * dt; q.y = min(-6, q.y + q.vy * dt); q.a += q.va * dt; }, draw(ctx, t, k) { const B = palOf(f.pup); ctx.globalAlpha *= k > 0.75 ? 1 - (k - 0.75) * 4 : 1; put(ctx, q.x, q.y, q.a, 1, () => { ctx.beginPath(); ctx.moveTo(-6, 14); ctx.bezierCurveTo(-13, 0, -5, -6, -5, -14); ctx.bezierCurveTo(-6, -24, 6, -24, 5, -14); ctx.bezierCurveTo(5, -6, 13, 0, 6, 14); ctx.closePath(); ink(ctx, B, '#fffdf4', 2.6); line(ctx, B, [[-4.4, -11], [4.4, -11]], 3, B.red); }); } }); } }
  function mail(f, x, y, D) {
    const o = f.opp, tx = edge(f, seen(o) ? o.x + D * 34 : x + D * 300, 40), T0 = soft(f) ? 0.42 : 0.24, T1 = T0 + (soft(f) ? 0.2 : 0.09), S2 = { x, y, hit: 0 };
    prop(f, { life: T1 + 0.55, step(dt, m) { const t = this.t; if (t < T0) { const k = t / T0; S2.x = U.lerp(x, tx, k); S2.y = U.lerp(y, 0, k) - 130 * sin(k * PI); } else if (!S2.dn) { S2.dn = 1; S2.x = tx; S2.y = 0; Au().play('thunk', 0.8); FX.dust(tx, 0, 5); } if (t >= T1 && !S2.hit) { S2.hit = 1; Au().play('boing', 1); m.cam.shake(9); hitAt(f, tx - D * 44, -66, 84, 74, { dmg: 28, kb: [230, -800], kbDir: -D, launch: true, heavy: true, guardBreak: true, life: 0.1, onHit(tg, r) { if (r === 'hit') Au().play('heavy', 1); } }); } },
      draw(ctx, t) { const B = palOf(f.pup), n = floor(max(0, t - T1) * 24); ctx.globalAlpha *= t > T1 + 0.4 ? max(0, 1 - (t - T1 - 0.4) / 0.15) : 1; if (t >= T1) put(ctx, S2.x, S2.y - 30, 0, [-D, 1], () => { ctx.rotate(-0.42); if (n === 0) smear(ctx, [[0, 0], [120, 0]], 50, B.red, 0.9); Q.glove(ctx, B, t, [96, 78, 66, 72][min(3, n)] + 6 * sin(n)); }); put(ctx, S2.x, S2.y, t < T0 ? D * t * 11 : 0, t > T0 && t < T1 ? [1.06, 0.92] : 1, () => Q.parcel(ctx, B, t, t >= T1 ? 1 : 0)); } });
  }

  // =====================================================================
  // AND WHEN HE ISN'T
  // =====================================================================
  /** his own fault. Take it back, and it never happened */
  const bail = (f) => { const b = f.buf; if (b && b.a === 'ab' && b.i === BACK && f.cds[BACK] <= 0 && f.abilityOK(BACK)) { f.buf = null; stop(f); f.startAbility(BACK); return true; } return false; };
  const flop = (f, x, y, hw, hh, h) => hitAt(f, x, y, hw, hh, Object.assign({ dmg: 5, kb: [160, -320], kbDir: U.sign(f.opp.x - x) || f.facing, stun: 0.4 }, h));
  const NO = [
    (f, u, dt, m, d) => { const D = f.facing; f.vx = U.damp(f.vx, 0, 8, dt); if (!f.onGround) f.vy = max(f.vy, 600); if (u < GRAB) { cel(f.pup, 'grab', u); return false; } const v = u - GRAB; cel(f.pup, 'chairNo', v, true); if (!d.a) { d.a = 1; Au().play('slide', 0.7); let x = f.x + D * 34, vx = 760; prop(f, { life: 0.9, step(dt2) { vx = U.damp(vx, 60, 2.4, dt2); x = edge(f, x + D * vx * dt2, 20); const o = f.opp; if (!this.h && vx > 150 && seen(o) && o.inv <= 0 && abs(o.x - x) < 40 && o.y > -60) { this.h = 1; strike(f, o, { dmg: 5, kb: [120, -20], kbDir: D }); Au().play('thunk', 0.6); vx *= -0.4; } }, draw(ctx, t) { ctx.globalAlpha *= t > 0.7 ? 1 - (t - 0.7) * 5 : 1; put(ctx, x, 0, 0, [D, 1], () => Q.chair(ctx, palOf(f.pup), t, floor(t * 14) % 4)); } }); } if (!d.b && v > 0.18) { d.b = 1; Au().play('thunk', 0.9); m.cam.shake(5); FX.dust(f.x - D * 20, f.y, 6); oops(f, 7); } return v > 0.62; },
    (f, u, dt, m, d) => { if (u < 0.1) { cel(f.pup, u < GRAB ? 'grab' : 'pogo', u, true); f.vx *= 0.7; return false; } const v = u - 0.1; if (!d.a) { d.a = 1; Au().play('boing', 0.9); f.onGround = false; f.plat = null; f.vy = -1500; f.vx = 0; FX.dust(f.x, f.y, 8); } f.vx = 0; if (!d.b) { f.grav = 0.2; cel(f.pup, 'boing', v, true); if (v > 0.13) { d.b = v; Au().play('bonk', 1); m.cam.shake(8); oops(f, 5); f.vy = -60; bits(f.x, f.y - 130, 6, 260, ['255,253,244', '255,207,58']); if (d.cards) d.cards.ct = max(d.cards.ct, 0.5); } return false; } if (!d.c2) { f.grav = 1.5; cel(f.pup, 'bump', v - d.b, true); if (f.onGround) { d.c2 = v; Au().play('splat', 1); m.cam.shake(9); FX.dust(f.x, f.y, 12); oops(f, 5); flop(f, f.x, f.y - 20, 96, 34, { launch: true, kb: [80, -480] }); } return v > 1.6; } f.grav = 1; cel(f.pup, 'pancake', v - d.c2, true); return v - d.c2 > 0.44; },
    (f, u, dt, m, d) => { f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround) hang(f, dt); if (u < GRAB) { cel(f.pup, 'grab', u); return false; } if (u < 0.32) { cel(f.pup, 'fizz', u - GRAB, true); if (!d.a) { d.a = 1; Au().play('fuse', 0.8); } return false; } if (!d.b) { d.b = 1; Au().play('boom', 1); m.cam.shake(14); boom(f.x, f.y - 50, 1); oops(f, 11); flop(f, f.x, f.y - 56, 124, 96, { dmg: 9, kb: [340, -520], launch: true, heavy: true }); for (let i = 0; i < 6; i++) FX.add({ type: 'smoke', x: f.x + U.rand(-30, 30), y: f.y - U.rand(20, 90), vx: U.rand(-60, 60), vy: U.rand(-120, -40), life: U.rand(0.6, 1), size: 14, size1: 36, color: '43,42,48', add: false, alpha: 0.4 }); } f.grav = 1; cel(f.pup, 'soot', u - 0.32, true); return u > 0.8; },
    (f, u, dt, m, d) => { f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround) hang(f, dt); if (u < GRAB) { cel(f.pup, 'grab', u); return false; } const v = u - GRAB; cel(f.pup, 'fishNo', v * 1.15, true); d.n = d.n || 0; const H = [0.13, 0.175, 0.22]; if (d.n < 3 && v > H[d.n]) { d.n++; Au().play('splat', 0.8); oops(f, 3); m.cam.shake(3); FX.add({ type: 'star', x: f.x + f.facing * 4, y: f.y - 96, life: 0.14, size: 26, color: '191,227,239', rot: d.n }); } return v > 0.44; },
    (f, u, dt, m, d) => { f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround) hang(f, dt); if (u < GRAB) { cel(f.pup, 'grab', u); return false; } const v = u - GRAB; cel(f.pup, 'swatNo', v * 1.2, true); if (!d.a && v > 0.195) { d.a = 1; Au().play('splat', 1); Au().play('thunk', 0.6); m.cam.shake(6); oops(f, 7); FX.add({ type: 'star', x: f.x, y: f.y - 96, life: 0.16, size: 40, color: '255,154,134', rot: 1 }); } return v > 0.5; },
    (f, u, dt, m, d) => { f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround) f.vy = max(f.vy, 300); if (u < GRAB) { cel(f.pup, 'grab', u); return false; } const v = u - GRAB; if (v < 0.21) { cel(f.pup, 'fridgeNo', v, true); return false; } if (!d.a) { d.a = 1; Au().play('clang', 1); Au().play('heavy', 1); m.cam.shake(16); FX.dust(f.x - f.facing * 30, f.y, 16); oops(f, 14); f.pup.flash = 0; flop(f, f.x, f.y - 26, 130, 40, { dmg: 7, launch: true, kb: [150, -520] }); } cel(f.pup, 'squash', v - 0.21, true); return v > 0.74; },
    (f, u, dt, m, d) => { f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround) f.vy = max(f.vy, 300); if (u < GRAB) { cel(f.pup, 'grab', u); return false; } const v = u - GRAB; if (v < 0.17) { cel(f.pup, 'ballNo', v * 1.1, true); if (!d.a && v > 0.13) { d.a = 1; Au().play('thunk', 1); m.cam.shake(5); oops(f, 7); } return false; } cel(f.pup, 'hop', v - 0.17); if (f.at(d.t1 + GRAB + 0.3)) Au().play('land', 0.6); return v > 0.56; },
    (f, u, dt, m, d) => { f.vx = U.damp(f.vx, d.b ? -f.facing * 120 : 0, 6, dt); if (!f.onGround) hang(f, dt); if (u < GRAB) { cel(f.pup, 'grab', u); return false; } const v = u - GRAB; cel(f.pup, 'vacNo', v * 1.05, true); if (!d.a && v > 0.08) { d.a = 1; Au().play('slide', 0.8); } if (!d.b && v > 0.27) { d.b = 1; Au().play('pop', 1); oops(f, 6); f.vx = -f.facing * 420; m.cam.shake(5); } return v > 0.55; },
    (f, u, dt, m, d) => { if (!d.b) f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround && !d.b) hang(f, dt); if (u < GRAB) { cel(f.pup, 'grab', u); return false; } const v = u - GRAB; cel(f.pup, 'mailNo', v, true); if (!d.a && v > 0.115) { d.a = 1; Au().play('pop', 0.6); } if (!d.b && v > 0.216) { d.b = 1; Au().play('boing', 1); Au().play('heavy', 0.9); m.cam.shake(9); oops(f, 10); f.grav = 1; f.onGround = false; f.plat = null; f.vx = -f.facing * 420; f.vy = -420; FX.add({ type: 'star', x: f.x, y: f.y - 96, life: 0.18, size: 46, color: '255,244,217', rot: 1 }); } if (d.b) f.grav = 1; return v > 0.62; },
  ];
  /** he never did say */
  const late = (f, u, dt, m, d) => { f.vx = U.damp(f.vx, 0, 10, dt); if (!f.onGround) { f.grav = 1.4; cel(f.pup, 'fall', u); if (!d.a) return u > 1; } if (!d.a && f.onGround) { d.a = max(u, 0.02); Au().play('splat', 0.8); m.cam.shake(6); oops(f, 6); FX.dust(f.x, f.y, 6); } cel(f.pup, 'pancake', u - (d.a || 0), true); return u - (d.a || 0) > 0.42; };

  /** a question */
  const ask = (q, o) => Object.assign({
    quiet: true,
    start(f) { const d = f.d, X = f._dtX; f._dtX = null; d.q = q; d.go = false; d.cards = new Cards(f, q, X && X.q === q ? X.c : -1); d.out = d.cards.out; f.m.addEnt(d.cards); f.face(); const L = f.ctrl && f.ctrl.L; if (cpu(f)) { const mid = live(f.opp); d.wait = soft(f) ? (mid ? 0.16 : 0.34) + U.rand(0, 0.09) : (mid ? 0.03 : 0.12) + U.rand(0, 0.05); d.knows = Math.random() < (L === SL.AI_LEVELS.easy ? 0.5 : L === SL.AI_LEVELS.normal ? 0.76 : 0.82) + (mid ? 0.12 : 0) - (soft(f) ? 0.06 : 0); } Au().play('ui', 0.6); },
    update(f, t, dt, m) {
      const d = f.d; if (d.go) { if (!d.ok && f.st > 0.05 && bail(f)) return false; const n = d.c < 0 ? late(f, t - d.t1, dt, m, d) : (d.ok ? YES : NO)[d.g](f, t - d.t1, dt, m, d); if (n && f.dt.last && f.dt.last.d === d) f.dt.last.self = d.self || 0; return n; }
      hang(f, dt); cel(f.pup, f.onGround ? 'think' : 'hang', t); f.face(); const b = f.buf; let c = -1; if (b && b.a === 'ab' && b.i < 3 && t > 0.001) { f.buf = null; if (b.i !== d.out) c = b.i; else Au().play('honk', 0.4); }
      if (b && b.a === 'dash' && f.dashCd <= 0 && (f.onGround || f.airDashes > 0)) { f.buf = null; f.cds[q] = 0.5; stop(f); f.startDash(); return false; } if (b && b.a === 'ult' && f.canUlt()) { f.buf = null; stop(f); m.startUlt(f); return false; }
      if (human(f)) { const I = SL.Input.mouse; if (I && I.clicked) { const i = tapped(f, I); if (i >= 0 && i !== d.out) { I.clicked = false; c = i; } } if (f._dtTap !== undefined) { if (f._dtTap !== d.out) c = f._dtTap; f._dtTap = undefined; } }
      if (cpu(f) && t >= d.wait) { const w = best(f, q); c = d.knows ? w : U.pick([0, 1, 2].filter((i) => i !== w)); if (c === d.out) c = [0, 1, 2].filter((i) => i !== d.out)[floor(Math.random() * 2)]; }
      if (c >= 0) { answer(f, c); if (d.ok) return YES[d.g](f, 0, dt, m, d); return false; } if (t > 1.7) answer(f, -1); return false;
    },
    cancel(f) { const d = f.d; f.grav = 1; f.armor = 0; if (d.cards && d.cards.c < 0) d.cards.dead = true; const L = f.dt && f.dt.last; if (L && L.d === d) L.self = d.self || 0; },
  }, o);
  /** which card's under the finger */
  function tapped(f, p) { const C = f.d && f.d.cards; if (!C || C.c >= 0 || C.dead || f.state !== 'ability') return -1; const cam = f.m.cam; for (let i = 0; i < 3; i++) { const [x, y] = C.at(i), a = cam.toScreen(x - 42, y - 50), b = cam.toScreen(x + 42, y + 50); if (p.x > a.x && p.x < b.x && p.y > a.y && p.y < b.y) return i; } return -1; }

  // =====================================================================
  // TAKE IT BACK
  // =====================================================================
  const REW = 0.2, takeBack = {
    id: 'takeback', name: 'Take It Back', cd: 6.5, ai: { range: [0, 900], w: 0.01 },
    desc: 'Runs his last answer backwards and asks the question again. What it did to them still counts; what it did to him doesn\'t. If it was wrong, it\'s crossed out. Works in the middle of a mistake, and after a hit.',
    start(f, m) { const d = f.d, M = f.dt, L = M && M.last, H = (M && M.H) || []; d.L = L && m.t - L.t < 3 ? L : null; const T0 = d.L ? d.L.t : m.t - 0.9; d.P = H.filter((h) => h.t >= T0 - 0.02).reverse(); if (d.P.length > 90) d.P = d.P.filter((h, i) => i % 2 === 0); d.x = d.P.length ? d.P[d.P.length - 1].x : f.x; d.heal = d.L ? d.L.self || 0 : 0; if (d.L) d.L.self = 0; f.inv = max(f.inv, 0.34); Au().play('thunk', 0.9); f.vx = f.vy = 0; },
    update(f, t, dt, m) {
      const d = f.d; f.vx = f.vy = 0; f.grav = 0; f.inv = max(f.inv, 0.06); if (t < 0.07) { cel(f.pup, 'slap', t < 0.03 ? 0 : 0.06, true); return false; } if (!d.a) { d.a = 1; Au().play('timeresume', 0.9); if (d.heal) { f.hp = min(f.maxHp, f.hp + d.heal); bits(f.x, f.y - 60, 6, 220, ['76,196,143', '255,255,255']); } }
      const u = (t - 0.07) / REW, P = d.P; if (u < 1 && P.length > 1) { const h = P[min(P.length - 1, floor(u * P.length))]; f.x = h.x; f.y = h.y; f.facing = h.f; f.onGround = h.g; if (h.G) cel(f.pup, h.G, 0, false, h.r); f.ghost(0.05); return false; }
      const h = P[P.length - 1]; if (h) { f.x = h.x; f.y = h.y; f.onGround = h.y > -1 || h.g; } f.grav = 1; if (!f.onGround) f.vy = 0; f.face(); FX.ring(f.x, f.y - 60, { r0: 60, r1: 10, life: 0.2, color: '255,255,255', w: 6, add: false }); if (d.L) { const L = d.L; f.dt.last = null; f._dtX = { q: L.q, c: L.ok ? -1 : L.c }; /* only a wrong one gets crossed out */ f.cds[L.q] = 0; f.startAbility(L.q); return false; } return true;
    },
    cancel(f) { f.grav = 1; },
  };

  // =====================================================================
  // ALL OF THE ABOVE
  // =====================================================================
  const FLY = [(c, B) => put(c, 0, 40, 0, 1, () => Q.chair(c, B, 0, 0)), (c, B) => put(c, 0, 40, 0, 1, () => Q.pogo(c, B, 0, 0)), (c, B) => put(c, 0, 0, 0, 0.7, () => Q.rocket(c, B, 0, 0)), (c, B) => put(c, -34, 0, 0, 1, () => Q.fish(c, B, 0, 0.3)), (c, B) => put(c, -40, 0, 0, 1, () => Q.swat(c, B, 0, 1)), (c, B) => put(c, 0, 60, 0, 0.9, () => Q.fridge(c, B, 0)), (c, B) => Q.ball(c, B, 0, 0), (c, B) => put(c, 0, 20, 0, 1.1, () => Q.vac(c, B, 0, 0)), (c, B) => put(c, 0, 20, 0, 1, () => Q.parcel(c, B, 0, 0))];
  function lob(f, q, i, n, full) {
    const o = f.opp, D = f.facing, x0 = f.x - D * 14, y0 = f.y - 70, T0 = soft(f) ? 0.26 : 0.17, last = i === n - 1, S2 = { x: x0, y: y0, a: 0, hit: 0, vx: 0, vy: 0 }, side = [-1, 1, 0, 1][i % 4]; Au().play('whoosh', 0.5);
    prop(f, { life: T0 + 0.5, step(dt, m) { const t = this.t; S2.a += D * dt * (S2.hit ? 9 : 15); if (t < T0) { const k = E.in(t / T0), c = seen(o) ? o.center() : { x: f.x + D * 260, y: -60 }, X = U.clamp(c.x, f.x - 760, f.x + 760); S2.x = U.lerp(x0, X, k) + side * 60 * sin(k * PI); S2.y = U.lerp(y0, c.y, k) - 190 * sin(k * PI); return; }
      if (!S2.hit) { S2.hit = 1; S2.vx = -D * U.rand(60, 260); S2.vy = -620; const up = last ? (full ? -940 : -780) : -400; hitAt(f, S2.x, S2.y, 78, 80, { dmg: (q.ok ? 14 : 8) + (last && full ? 18 : 0), kb: [last ? 120 : 16, up], kbDir: D, launch: true, heavy: last, stun: 0.5, life: 0.06 }); Au().play(['thunk', 'boing', 'boom', 'splat', 'splat', 'clang', 'thunk', 'pop', 'boing'][q.g], 0.7); m.cam.shake(last ? 11 : 5); bits(S2.x, S2.y, last ? 14 : 6, 380); if (last && full) { boom(S2.x, S2.y, 1.3); say(S2.x, S2.y - 120, 'FULL MARKS', '#ffcf3a', 46); Au().play('jackpot', 0.6); } if (f.d && f.state === 'ability') f.d.landed = true; } S2.vy += 2400 * dt; S2.x += S2.vx * dt; S2.y += S2.vy * dt; },
      draw(ctx, t) { ctx.globalAlpha *= t > T0 + 0.25 ? max(0, 1 - (t - T0 - 0.25) / 0.25) : 1; put(ctx, S2.x, S2.y, S2.a, t < 0.05 ? 0.5 : 1, () => FLY[q.g](ctx, palOf(f.pup))); } });
  }
  /** four wrong in a row takes some doing. It comes from a long way up */
  function none(f) {
    const o = f.opp, S2 = { x: 0, y: -900, v: 0, hit: 0 }, T0 = 0.36; Au().play('whoosh', 1); prop(f, { life: 1.5, step(dt, m) { const t = this.t; if (t < T0) { S2.x = U.damp(S2.x || o.x, o.x, 20, dt); S2.y = U.lerp(-900, -52, E.in(t / T0)); return; } if (!S2.hit) { S2.hit = 1; S2.y = -52; Au().play('boom', 1); Au().play('splat', 1); m.cam.shake(20); FX.dust(S2.x, 0, 24); hitAt(f, S2.x, -90, 190, 130, { dmg: 60, kb: [260, -900], kbDir: f.facing, launch: true, heavy: true, guardBreak: true, unblockable: true, life: 0.1 }); say(S2.x, -300, 'NONE OF THE ABOVE', '#ff9a86', 46); } },
      draw(ctx, t) { const B = palOf(f.pup), n = floor(max(0, t - T0) * 14); ctx.globalAlpha *= t > 1.25 ? 1 - (t - 1.25) * 4 : 1; put(ctx, S2.x - 190, S2.y, 0, t < T0 ? [4.6, 5.2] : n < 1 ? [5.4, 3.6] : [4.8, 4.6], () => Q.fish(ctx, B, t, t < T0 ? 0 : n % 2 ? 0.5 : -0.4)); } });
  }
  const allAbove = {
    id: 'allabove', name: 'All Of The Above', cd: 8, ai: { range: [0, 620], w: 0.01, cond: (f) => !!f.dt && f.dt.L.length >= 3 },
    desc: 'Pulls the cord on the bag. Everything on his answer sheet comes out and lands on them, one after another, up to four. Right answers hit harder, and four out of four is FULL MARKS. Four wrong is something else.',
    start(f) { const d = f.d, M = f.dt; d.A = M ? M.L.slice() : []; if (M) M.L = []; d.n = 0; f.face(); d.full = d.A.length === 4 && d.A.every((q) => q.ok); d.none = d.A.length === 4 && d.A.every((q) => !q.ok); if (!d.A.length) f.cds[ALL] = 1; },
    update(f, t, dt, m) {
      const d = f.d, T0 = readyT(f, 0.12, 0.34), G = soft(f) ? 0.19 : 0.13, N = d.A.length; hang(f, dt); if (t < T0) { cel(f.pup, 'cord', t * (soft(f) ? 0.4 : 1), true); return false; } if (!d.a) { d.a = 1; Au().play('zip', 0.8); }
      if (!N) { if (!d.b) { d.b = 1; slip(f, 'He hasn\'t answered anything yet.'); let x = f.x, y = f.y - 80; prop(f, { life: 1, step(dt2) { x += f.facing * 40 * dt2; y -= 60 * dt2; }, draw(ctx, tt) { put(ctx, x + 10 * sin(tt * 9), y, 0, 1.4, () => Q.fly(ctx, palOf(f.pup), tt)); } }); } cel(f.pup, 'shrug', t - T0, true); return t > T0 + 0.4; }
      if (d.none) { if (!d.b) { d.b = 1; none(f); } cel(f.pup, 'shrug', t - T0, true); return t > T0 + 0.62; }
      if (d.n < N && t >= T0 + d.n * G) { lob(f, d.A[d.n], d.n, N, d.full); d.n++; } const e = T0 + (N - 1) * G + 0.2; cel(f.pup, t < e ? 'duck' : 'peek', t < e ? t : t - e, t >= e); if (t > e + 0.06 && chain(f, 0.1)) return false; return t > e + 0.3;
    },
    cancel(f) { f.grav = 1; },
  };

  const ab3 = [
    ask(IN, { id: 'getin', name: 'Get In', cd: 3.6, ai: { gb: false, range: [120, 760], w: 1 }, desc: 'A question. Y: an OFFICE CHAIR, if they\'re on the ground. U: a POGO STICK, if they\'re in the air. I: a FIREWORK, if they\'re guarding or a long way off. The wrong one happens to him instead.' }),
    ask(HIT, { id: 'hitit', name: 'Hit It', cd: 3.2, ai: { gb: true, range: [0, 170], w: 1.1 }, desc: 'A question. Y: a FISH, on the ground. U: a FLY SWATTER, in the air: down they go, and back up. I: the FRIDGE, if they\'re guarding or out of reach. It slides.' }),
    ask(THROW, { id: 'throwit', name: 'Throw It', cd: 4, ai: { gb: false, range: [160, 720], w: 1 }, desc: 'A question. Y: a BOWLING BALL, along the ground. U: a VACUUM CLEANER, that gets them out of the air and hands them over. I: a PRESENT, guarding or far. It punches them back to him.' }),
  ];
  const abilities = ab3.concat([takeBack, allAbove]);

  // =====================================================================
  // THE STRING
  // =====================================================================
  const early = (f, t) => { if (t > 0.06) chain(f, 0.06); };
  const combo = [
    { dur: 0.27, cancel: 0.14, lunge: 90, keys: [[0, K.j1w], [0.05, K.j1, E.out], [0.16, K.j1], [0.27, K.idle]], hits: [{ t: 0.045, life: 0.07, ox: 50, oy: -70, hw: 46, hh: 42, dmg: 10, kb: [100, -20], stun: 0.36 }], fx(f, t) { cel(f.pup, 'j1', t, true); early(f, t); } },
    { dur: 0.29, cancel: 0.15, lunge: 95, keys: [[0, K.j2w], [0.05, K.j2, E.out], [0.18, K.j2], [0.29, K.idle]], hits: [{ t: 0.05, life: 0.07, ox: 54, oy: -68, hw: 48, hh: 42, dmg: 12, kb: [110, -20], stun: 0.38 }], fx(f, t) { cel(f.pup, 'j2', t, true); early(f, t); } },
    { dur: 0.36, cancel: 0.2, lunge: 60, keys: [[0, K.j3w], [0.07, K.j3w], [0.1, K.j3, E.out], [0.24, K.j3], [0.36, K.idle]], hits: [{ t: 0.075, life: 0.07, ox: 58, oy: -58, hw: 52, hh: 54, dmg: 14, kb: [110, -40], stun: 0.45 }], fx(f, t) { cel(f.pup, 'j3', t, true); early(f, t); } },
    { dur: 0.48, cancel: 0.27, lunge: 100, keys: [[0, K.j4w], [0.1, K.j4w], [0.15, K.j4, E.out], [0.32, K.j4], [0.48, K.idle]], hits: [{ t: 0.1, life: 0.1, ox: 54, oy: -88, hw: 66, hh: 88, dmg: 19, kb: [60, -940], launch: true, heavy: true }], fx(f, t) { cel(f.pup, 'j4', t, true); if (f.at(0.09)) { Au().play('whoosh', 0.9); f.m.cam.shake(4); } if (f.d.landed && !f.d.bong) { f.d.bong = 1; Au().play('thunk', 0.9); bits(f.x + f.facing * 60, f.y - 90, 6, 300); } if (t > 0.17) early(f, t); } },
  ];
  const AIRH = { t: 0.055, life: 0.07, ox: 50, oy: -54, hw: 64, hh: 66, dmg: 11, kb: [50, -430], stun: 0.4, onHit(tg, res, h) { const f = h.owner; if (res !== 'hit' || (f._dtA || 0) < 2 || f._dtS) return; f._dtS = true; Au().play('thunk', 0.9); down(f, tg); } };
  const air = {
    dur: 0.36, cancel: 0.18, grav: 0.3, keys: [[0, K.a1], [0.36, K.a1]], hits: [AIRH],
    fx(f, t) {
      const n = f._dtA || 0; cel(f.pup, ['a1', 'a2', 'a3'][n], t, true); const o = f.opp, gap = (o.x - f.x) * f.facing; if (gap > 70) f.vx = f.facing * min(300, (gap - 70) * 8); if (f.d.landed && o.state === 'launched') { const up = f.y - o.y; f.vy = up > 40 ? max(-460, -up * 6) : min(f.vy, 24); }
      if (t >= 0.14 && t < 0.34 && f.d.landed) { if (f.buf && f.buf.a === 'atk' && n < 2) { f.buf = null; f._dtA = n + 1; f.startAttack(0); return; } if (cpu(f) && !f.buf && n < 2 && Math.random() < 0.22) { f._dtA = n + 1; f.startAttack(0); return; } if (chain(f, 0.1)) f.atkAir = false; }
    },
  };

  // =====================================================================
  // FINAL ANSWER
  // =====================================================================
  const BIG = [2, 3, 5];
  const ultimate = {
    name: 'Final Answer', kanji: '択', icon: (ctx, s) => icon(ctx, s, 4),
    desc: 'One question, three very big answers. He gets it wrong. He takes it back. He gets it wrong again. Then he shuts his eyes and presses all of them. Once per match, at 50% HP or lower.',
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width, dir = U.sign(o.x - f.x) || f.facing; for (const e of m.ents) if ((e instanceof Prop || e instanceof Cards) && e.f === f) e.dead = true; o.inv = 0; o.setState('ultVictim', true); o.vx = o.vy = 0; o._dtB = null; const cx = U.clamp((f.x + o.x) / 2, 470, W - 470), on = () => m.cine === c, d = (c.d = { dir, cx, noHUD: true, X: [0, 0, 0], hot: -1, H: [], R: { on: 0 }, F: { on: 0 }, C: { on: 0 }, btn: 0 });
      m.addEnt(new Prop(f, { layer: 'back', keep: true, life: 1e9, step() { if (!on()) this.dead = true; }, draw(ctx) { const B = palOf(f.pup), t = c.t; for (let i = 0; i < 3; i++) { const n = floor((t - 0.08 - i * 0.12) * 24), k = n < 0 ? 0 : d.off ? max(0, 1 - (t - d.off) * 5) : 1; if (k <= 0.01) continue; const dy = n < 1 ? -420 : n < 2 ? 18 : n < 3 ? -7 : 0, x = d.cx + (i - 1) * 250, hot = d.hot === i || d.hot === 9; put(ctx, x, -330 + dy, hot ? (floor(t * 24) % 2 ? 0.03 : -0.03) : 0, 2.3 * (hot ? 1.1 : 1) * k, () => card(ctx, B, BIG[i], { plain: true, key: 'ABC'[i], hot, out: !!d.X[i] && d.hot !== 9, fill: hot ? '#fffdf4' : '#f1ece0' })); } } }));
      m.addEnt(new Prop(f, { layer: 'front', keep: true, life: 1e9, step() { if (!on()) this.dead = true; }, draw(ctx) { const B = palOf(f.pup), t = c.t, F = d.F, C = d.C, R = d.R; if (F.on) put(ctx, F.x, F.y, F.a || 0, F.s || [4.4, 4.4], () => Q.fish(ctx, B, t, F.b || 0)); if (C.on) put(ctx, C.x, C.y, 0, C.s || [1.9, 1.9], () => Q.fridge(ctx, B, t)); if (R.on) put(ctx, R.x, R.y, R.a, [1.5, 1.5], () => Q.rocket(ctx, B, t, 1)); } }));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.dir, was = d.pt || 0, at2 = (x) => was < x && t >= x, boss = o.def.boss, x0 = d.cx - D * 190, ox = d.cx + D * 120, P = f.pup, F = d.F, C = d.C; d.pt = t; f.vx = f.vy = o.vx = o.vy = 0; m.gradeT.dark = 0.22; o.facing = -D; f.facing = D;
      const og = (y) => { if (!boss) { o.y = y; o.onGround = y > -2; } }, home = (k) => { f.x = U.damp(f.x, x0, k || 10, dt); f.y = U.damp(f.y, 0, 14, dt); if (f.y > -2) f.y = 0; f.onGround = f.y > -2; }, look = (x, y, z, k) => { m.focus = { x, y, z, k: k || 5 }; };
      if (!d.fin && t < 4.1) o.x = U.damp(o.x, ox, 10, dt); if (t < 4.0) og(U.damp(o.y, 0, 14, dt)); if (t < 4) o.pup.set(floor(t * 5) % 2 ? PO.idle : PO.look, 14);
      const rec = () => d.H.push({ x: f.x, y: f.y, G: P.fx.sq, r: P.fx.sqR }), rew = (u) => { const h = d.H[max(0, floor((1 - u) * (d.H.length - 1)))]; if (h) { f.x = h.x; f.y = h.y; f.onGround = h.y > -2; if (h.G) cel(P, h.G, 0, false, h.r); f.ghost(0.05); } };
      const press = (T) => { if (at2(T)) { Au().play('thunk', 1); m.cam.shake(5); say(f.x, f.y - 190, T < 2.4 ? 'TAKE THAT BACK' : 'AND THAT', '#ffffff', 36); } if (at2(T + 0.12)) Au().play('timeresume', 1); };
      if (t < 0.66) { home(); cel(P, 'think', t); if (at2(0.1) || at2(0.22) || at2(0.34)) { Au().play('thunk', 0.7); m.cam.shake(4); } look(d.cx, -215, 0.86); return false; }
      if (t < 1.86) { // A. He's thought about it, and it's A
        if (t < 0.9) { home(); d.hot = 0; cel(P, 'point', t - 0.66, true); if (at2(0.67)) { Au().play('ching', 0.8); say(f.x, -190, 'A.', '#ffcf3a', 44); } look(d.cx, -200, 0.9); d.H.length = 0; return false; }
        const u = t - 0.9; if (at2(0.9)) { Au().play('rocket', 1); m.cam.shake(8); } rec(); if (u < 0.52) { const k = u / 0.52, a = -PI * 1.9 * U.clamp((k - 0.42) / 0.58, 0, 1), lx = k < 0.42 ? U.lerp(x0, d.cx + D * 250, k / 0.42) : d.cx + D * 250 - D * 0 + D * 150 * sin(-a), ly = k < 0.42 ? 0 : -150 * (1 - cos(a)); f.x = lx; f.y = ly; f.onGround = false; cel(P, 'zoom', t, false, k < 0.42 ? 0 : a); if (at2(1.06)) { m.ultHit(c, 13, { stop: 0.05, shake: 12, sfx: 'heavy', power: 0.9 }); o.pup.set(PO.hurt, 60); } if (Math.random() < 0.9) FX.add({ type: 'star', x: f.x - D * 60, y: f.y - 50, life: 0.5, size: U.rand(10, 20), size1: 2, color: U.pick(JUNK), rot: t * 9 }); look(d.cx, -200, 0.86, 6); return false; }
        if (at2(1.42)) { boom(f.x, f.y - 54, 1.6); Au().play('boom', 1); m.cam.shake(16); d.X[0] = 1; d.hot = -1; f.y = 0; f.x = d.cx + D * 330; f.onGround = true; } cel(P, 'soot', u - 0.52, true); look(d.cx + D * 90, -150, 0.98); return false; }
      if (t < 2.24) { press(1.86); if (t < 1.98) cel(P, 'slap', t - 1.86, true); else rew((t - 1.98) / 0.24); look(d.cx, -190, 0.9, 7); return false; }
      if (t < 3.24) { // B, then. Obviously
        if (t < 2.44) { home(20); d.hot = 1; cel(P, 'point', t - 2.24, true); if (at2(2.25)) { Au().play('ching', 0.8); say(f.x, -190, 'B, THEN.', '#ffcf3a', 44); } d.H.length = 0; look(d.cx, -200, 0.9); return false; } rec(); const u = t - 2.44; F.on = 1; F.x = d.cx - D * 0 - 190; F.s = [4.8, 4.8]; F.y = u < 0.2 ? U.lerp(-1000, -60, E.in(u / 0.2)) : -60 - 46 * abs(sin((u - 0.2) * 12)) * max(0, 1 - (u - 0.2) * 1.6); F.b = u < 0.2 ? 0 : floor(u * 16) % 2 ? 0.7 : -0.6; if (u >= 0.2 && u < 0.26) F.s = [5.6, 3.6];
        if (at2(2.64)) { d.X[1] = 1; d.hot = -1; m.ultHit(c, 13, { stop: 0.06, shake: 16, sfx: 'splat', power: 1 }); Au().play('boom', 0.8); FX.dust(d.cx, 0, 24); } for (const T0 of [2.84, 3.02]) if (at2(T0)) { m.ultHit(c, 7, { stop: 0.02, shake: 8, sfx: 'splat', power: 0.6 }); FX.dust(d.cx, 0, 8); } if (u > 0.2) { cel(P, 'pancake', 0.1, true); o.pup.set(PO.down, 60); } else cel(P, 'point', 1, true); look(d.cx, -170, 0.92); return false; }
      if (t < 3.62) { press(3.24); if (t < 3.36) cel(P, 'slap', t - 3.24, true); else { rew((t - 3.36) / 0.24); F.y = U.lerp(-60, -1100, E.in(U.clamp((t - 3.36) / 0.24, 0, 1))); } look(d.cx, -190, 0.9, 7); return false; }
      if (t < 4.1) { F.on = 0; home(20); const n = floor((t - 3.62) * 14); d.hot = n % 4 === 3 ? -1 : n % 4; if (t > 3.94) d.hot = 9; if (n !== d.nn) { d.nn = n; Au().play('tick', 0.8); } cel(P, 'mash', t); if (at2(3.64)) say(f.x, -190, 'ALL OF THEM.', '#ff9a86', 48); if (at2(3.94)) Au().play('jackpot', 0.8); look(d.cx, -210, 0.94); return false; }
      if (!d.fin) { // all of them
        d.off = d.off || t; d.hot = 9; const u = t - 4.1; C.on = u < 0.62; C.x = o.x; if (!d.cy) d.cy = -1100; if (u < 0.16) C.y = U.lerp(-1100, 0, E.in(u / 0.16)); else C.y = 0; C.s = u > 0.16 && u < 0.2 ? [2.2, 1.6] : [1.9, 1.9]; if (at2(4.26)) { m.ultHit(c, 15, { stop: 0.07, shake: 20, sfx: 'clang', power: 1 }); Au().play('heavy', 1); FX.dust(o.x, 0, 26); }
        if (u > 0.16 && u < 0.42) o.pup.set(PO.down, 60); if (u >= 0.36 && u < 0.72) { F.on = 1; F.x = o.x - 60; F.a = -1.35; F.s = [4, 4]; F.y = U.lerp(420, -60, E.out(U.clamp((u - 0.36) / 0.12, 0, 1))) + max(0, u - 0.52) * 1600; F.b = -0.6; } else F.on = 0; if (at2(4.52)) { m.ultHit(c, 11, { stop: 0.05, shake: 14, sfx: 'splat', power: 0.9 }); if (C.on) { C.on = 0; bits(o.x, -120, 24, 800, ['255,244,217', '207,217,222', '255,207,58']); } }
        if (u > 0.42) { const k = U.clamp((u - 0.42) / 0.3, 0, 1); og(u < 0.74 ? U.lerp(0, -230, E.out(k)) : o.y); o.pup.set(PO.launched, 40); }
        if (u < 0.5) { home(); cel(P, u < 0.3 ? 'mash' : 'cheer', u < 0.3 ? t : 0.05); } else if (u < 0.74) { const k = E.in((u - 0.5) / 0.24); f.x = U.lerp(x0 - D * 260, o.x - D * 110, k); f.y = U.lerp(60, -190, k); f.onGround = false; cel(P, 'zoom', t, false, -0.55); } else { const k = (u - 0.74) / 0.42; if (at2(4.84)) { m.ultHit(c, 11, { stop: 0.05, shake: 12, sfx: 'heavy', power: 0.9 }); Au().play('rocket', 1); } f.x += D * 210 * dt; f.y = U.lerp(-190, -520, E.in(k)); cel(P, 'zoom', t, false, -0.75); if (!boss) { o.x = f.x + D * 112; og(f.y - 90); } } look(d.cx + D * 40, u < 0.6 ? -170 : -300, u < 0.6 ? 0.94 : 0.8, 6);
        if (u > 1.16) { d.fin = t; const X = boss ? o.x : f.x + D * 90, Y = boss ? -120 : f.y - 90; for (let i = 0; i < 3; i++) boom(X + (i - 1) * 70, Y + (i % 2 ? -60 : 30), 2 - i * 0.3); Au().play('boom', 1); Au().play('applause', 0.8); m.cam.shake(22); say(X, Y - 130, 'CORRECT', '#ffcf3a', 76); m.addEnt(new Prop(f, { keep: true, life: 0.75, draw(ctx, tt, k) { const B = palOf(P), n = floor(tt * 24); ctx.globalAlpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1; ctx.translate(X, Y); mark(ctx, B, true, [2.4, 1.2, 0.9, 1][min(3, n)], 6); } })); d.vy = -300; m.ultFinish(c, 78, D * 700, -760); } return false; }
      const u = t - d.fin; d.vy += 2100 * dt; f.y = min(0, f.y + d.vy * dt); f.x -= D * 90 * dt * (f.y < 0 ? 1 : 0); f.onGround = f.y >= 0; if (f.y < 0) { cel(P, 'tumble', u); d.ld = t; } else { if (!d.la) { d.la = 1; Au().play('land', 1); FX.dust(f.x, 0, 10); m.cam.shake(5); } const v = t - (d.ld || t); cel(P, v < 0.3 ? 'soot' : 'peek', v < 0.3 ? v : v + 0.1, true); } look((f.x + o.x) / 2, -180, 0.88, 4); return u > 1.35;
    },
  };

  // =====================================================================
  // THE ICONS
  // =====================================================================
  function icon(ctx, s, k) {
    const B = A.PAL; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; const z = s / 60; ctx.scale(z, z);
    if (k < 3) { const G = [[0, 1, 2], [3, 4, 5], [6, 7, 8]][k]; put(ctx, -15, 5, -0.28, 0.46, () => card(ctx, B, G[1], { plain: true })); put(ctx, 15, 5, 0.28, 0.46, () => card(ctx, B, G[2], { plain: true })); put(ctx, 0, -1, 0, 0.56, () => card(ctx, B, G[0], { plain: true, fill: '#ffffff', back: B.gold })); }
    else if (k === 3) { ctx.beginPath(); ctx.arc(0, 2, 18, -2.4, 2.5); ctx.strokeStyle = B.ink; ctx.lineWidth = 13; ctx.stroke(); ctx.strokeStyle = B.gold; ctx.lineWidth = 7; ctx.stroke(); A.path(ctx, [[-24, -22], [-22, 2], [-4, -14]]); ink(ctx, B, B.gold, 3.4); }
    else { put(ctx, 0, 3, 0, 1.1, () => A.pack(ctx, B, 0, 4, 0, 1.15, {})); put(ctx, 15, 14, 0, 0.42, () => mark(ctx, B, true, 1, 1.2)); }
    ctx.restore();
  }
  abilities.forEach((a, i) => { a.icon = (ctx, s) => icon(ctx, s, i); });

  // =====================================================================
  // THE CPU: he does usually get there
  // =====================================================================
  function think(ai, f, o, c) {
    const M = f.dt, r = Math.random(), dist = c.dist, dy = abs(c.dy || 0), go = (i) => { ai.press('ab', i); return true; }; if (!M || c.threat) return false; const air = o.y < -56;
    if (ai.ok(ALL) && M.L.length >= 3 && dist < 640 && r < (live(o) ? 0.3 : 0.05)) return go(ALL); if (o.state === 'block' && f.onGround && dist < 200 && ai.ok(HIT) && r < 0.3) return go(HIT);
    if (dist < 175 && ai.ok(HIT) && dy < 240 && r < (air ? 0.16 : 0.05)) return go(HIT); if (dist > 150 && dist < 760 && ai.ok(IN) && r < (air ? 0.06 : 0.1)) return go(IN); if (dist > 180 && dist < 700 && ai.ok(THROW) && r < 0.09) return go(THROW); return false;
  }

  // =====================================================================
  // HIM
  // =====================================================================
  const run = (f, dt) => { const M = f.dt; M.ph = (M.ph || 0) + dt * U.clamp(abs(f.vx) / f.def.stats.speed, 0.45, 1.15); return M.ph; };
  /** which drawing it is, when he isn't doing anything in particular */
  function pose(f, dt) {
    const p = f.pup, st = f.state, t = f.st; switch (st) {
      case 'idle': cel(p, 'idle', p.t); break; case 'run': cel(p, U.sign(f.vx) !== f.facing ? 'back' : 'run', run(f, dt)); break;
      case 'air': if (f.flipT > 0) cel(p, 'flip', 0.4 - f.flipT, true); else cel(p, f.vy < -120 ? 'up' : 'fall', t, f.vy < -120); break;
      case 'land': cel(p, 'land', t, true); break; case 'block': cel(p, 'block', f.grd ? f.grd.t : t); break; case 'blockstun': cel(p, S.block[1][1]); break; case 'dash': cel(p, f.d.back ? 'bdash' : 'dash', t, true); break;
      case 'hurt': cel(p, f.hurtAlt ? 'hurt2' : 'hurt', t, true); break; case 'launched': case 'ko': if (st === 'ko' && f.onGround) cel(p, 'down', t > 0.6 ? t : 0.12, true); else cel(p, 'fly', t, false, round(f.spin / (PI / 6)) * (PI / 6)); break;
      case 'down': cel(p, 'down', t, true); break; case 'getup': cel(p, 'getup', t * 0.75, true); break; case 'frozen': if (p.fx.sq) cel(p, p.fx.sq, 0, false, p.fx.sqR); break; default: return;
    }
  }
  const introT = [0.72, 1.1, 1.55];
  const DITHER = {
    id: 'dither', name: 'THE DECIDER', title: 'The Undecided', kanji: '択', element: 'junk', elementRGB: RGB, ghostColor: 'rgb(255,213,107)', ghostA: 0.4, trailRGB: '255,213,107',
    bio: 'He only came in to ask for directions. Somebody handed him a number, somebody else rang a bell, and he\'s been trying to work out what he meant to say ever since. There\'s always three ways to do anything. He carries all of them, in the bag, and he\'s tried the other two.',
    unlock: {
      hint: 'There\'s a box on the title screen. He\'s in it. It\'s got three buttons, and they\'re all wrong.', tease: 'There\'s a box on the title screen, and it\'s blinking.',
      note: 'Go and have a look at the box (click it, tap it, or press B on the title screen). It asks you a question. Think about who\'s asking.', when: () => false,
    },
    style: { color: '#eeb02e', colorBack: '#c98613', glowRGB: RGB, width: 7, bodyless: true, sil: A.sil, rig: A.rig }, colors: { main: '#c97f0c', light: '#ffe9ad', dark: '#141416' },
    stats: { hp: 1130, speed: 610, jump: 1130 }, dash: { speed: 1500, dur: 0.17, cd: 0.5, air: 1 }, ai: { range: [50, 130], abilityRate: 0.4, retreat: 0.12, dashRate: 1.25, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory }, combo, air, abilities, ultimate, K,
    decor: { mid: A.mid },
    screen: { on: (f) => f.state === 'ability' && !!f.d.cards && !f.d.go, draw() { /* the cards are out in the world */ }, tap(f, p) { const i = tapped(f, p); if (i < 0) return false; f._dtTap = i; return true; } },
    onDealHit(f, o, h) {
      if (f.combo >= 17 && f.state !== 'ult' && loose(o)) { h.kb = [f.combo >= 20 ? 900 : 560, -260]; h.launch = true; h.daze = 0; o._dtB = null; } // a long one always ends: they're sent off
      if (f.d && (f.state === 'attack' || f.state === 'ability')) f.d.landed = true;
    },
    ambient(f, dt) {
      if (!f.m || !f.maxHp) return; const m = f.m, o = f.opp, M = f.dt && f.dt.m === m ? f.dt : (f.dt = { m, L: [], H: [], last: null, pop: 0 }); pose(f, dt); if (f.state === 'ultVictim' || f.kv) f.pup.fx.sqT = -9; A.rig(f.pup); M.pop = max(0, M.pop - dt * 4);
      if (m.phase === 'fight') { if (f.state !== 'ability' || f.abI !== BACK) { M.H.push({ t: m.t, x: f.x, y: f.y, f: f.facing, g: f.onGround, G: f.pup.fx.sq, r: f.pup.fx.sqR }); if (M.H.length > 200) M.H.shift(); } } if (f.state !== 'attack') { f._dtA = 0; f._dtS = false; }
      if (o) spring(f, o); M.al = U.damp(M.al || 0, m.phase === 'fight' && f.hp > 0 ? 1 : 0, 12, dt); f.dmgMult = f === m.player ? 1.25 : soft(f) ? 0.85 : f.ctrl && f.ctrl.L === SL.AI_LEVELS.hard ? 1.7 : 2.1;
    },
    /** his answer sheet, on the floor in front of him */
    overlay(ctx, f) { const M = f.dt; if (!M || !(M.al > 0.03) || !f.m || f.m.phase !== 'fight') return; ctx.save(); ctx.globalAlpha = M.al; ctx.translate(round(f.x), 23); const k = 1 + M.pop * 0.16; ctx.scale(k, k); ctx.lineJoin = ctx.lineCap = 'round'; const n = M.L.length === 4 && M.L.every((q) => q.ok); if (n && floor((f.m.t || 0) * 6) % 2) { box(ctx, -35, -16, 70, 32, 7); ctx.fillStyle = '#ffcf3a'; ctx.fill(); } Q.sheet(ctx, palOf(f.pup), M.L.map((q) => q.ok)); ctx.restore(); },
    dashFx(f) { bits(f.x - f.facing * 20, f.y - 40, 2, 200); }, jumpFx(f) { SL.Elements.junk.jump(f.x, f.y); },
    intro(f, tmp, t) {
      // he's got a map. It's not a very good one
      SL.copyPose(tmp, K.idle); if (!f.m) return; const p = f.pup; if (f._dtI === undefined || t < 0.03) { f._dtI = f.x; } const x1 = f._dtI, D = f.facing; if (t < introT[0]) { f.x = x1 - D * 150 * (1 - t / introT[0]); cel(p, 'map', t); } else { f.x = x1; if (t < introT[1]) cel(p, 'mapFlip', t - introT[0], true); else if (t < introT[2]) { cel(p, 'bdash', 0.02, true); if (f.at(introT[1])) { Au().play('whoosh', 0.5); const q = { x: f.x + D * 24, y: -60, a: 0 }; f.m.addEnt(new Prop(f, { keep: true, life: 0.9, step(dt) { q.x += D * 70 * dt; q.y = min(-2, q.y + 60 * dt); q.a += dt * 3; }, draw(ctx, tt, k) { ctx.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1; put(ctx, q.x + 14 * sin(tt * 7), q.y, 0.5 * sin(tt * 7), [1, 0.5 + 0.4 * abs(cos(tt * 8))], () => { A.path(ctx, [[-17, -16], [-5, -20], [6, -15], [18, -19], [18, 13], [6, 17], [-5, 12], [-17, 16]]); ink(ctx, A.PAL, A.PAL.cream, 2.8); }); } })); } } else cel(p, 'idle', 0); }
    },
    victory(f, tmp, t) {
      // it must have been somebody behind him
      SL.copyPose(tmp, K.idle); if (!f.m) { SL.copyPose(tmp, K.victory); return; } const p = f.pup, M = T.me; if (t < M) cel(p, 'me', t); else cel(p, 'cheer', t - M); if (f.at(M - 0.14)) Au().play('ching', 0.5); if (t > M && floor((t - M) / T.cheer) !== floor((t - M - 1 / 60) / T.cheer)) Au().play('land', 0.4);
    },
  };
  SL.Roster.push(DITHER);
  SL.DitherKit = { DITHER, K, Prop, prop, Cards, card, mark, bits, boom, slip, say, PIC, FLY, GAD, NOPE, YES, NO, right, best, icon };
  void at;
})();
