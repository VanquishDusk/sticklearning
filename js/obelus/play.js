/* Stick Legends — OBELUS, the fighter: yours once you've read STORY MODE through to the end.

   THE SENTENCE. There's a line of writing about the foe hanging over their head. Every different move that lands crosses one more word
   out of it (the same move twice is only a ditto), and when enough of it's gone, what's left comes true:
     It isn't true that VOLT FELL down.          -> VOLT FELL.        thrown at the floor so hard they come back up
     VOLT left at once and never CAME BACK.      -> VOLT CAME BACK.   dragged in from wherever they'd got to, and popped up
     Nobody here ever said that VOLT STOPPED.    -> VOLT STOPPED.     held where they are, in mid-air if that's where it was
     It can't be VOLT that just LOST.            -> VOLT LOST.        that's the one that hurts
   Leave them alone and the words come back. Get knocked off his feet and one of them does.
   THE FOOTNOTE. A dagger, left wherever it stops (or in whoever it hits). While it's there he can be there, in the middle of anything.
   And anything that lands can be cut short by anything else: that's where the different moves come from. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, S = SL.Story, OB = SL.Obelus, INK = SL.INK, { min, max, abs, sin, cos, PI } = Math, TAU = PI * 2, E = U.ease;
  if (!OB) return;
  const { K, pal, Mark, stroke, dagger, ICONS } = OB, { line, poly } = S, rnd = SL.Doodle.rnd, Au = () => SL.Audio;
  const quiet = () => SL.Settings.get('hideCallouts');
  /** can he move them about? (not a boss, and not somebody who can't be staggered) */
  const loose = (o) => !o.def.boss && !o.noStag;
  const HURT = { hurt: 1, launched: 1, frozen: 1 };

  // =====================================================================
  // THE SENTENCE
  // =====================================================================
  const NEED = 5, HOLD = 5.5;
  // (capitals stay)
  const LINES = [
    { id: 'fell', w: 'It isn\'t true that {o} FELL down.' },
    { id: 'back', w: '{o} left at once and never CAME BACK.' },
    { id: 'stop', w: 'Nobody here ever said that {o} STOPPED.' },
    { id: 'lost', w: 'It can\'t be {o} that just LOST.' },
  ];
  const SIZE = 23;
  class Sentence {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.i = 0; this.t = 0; this.x = null; this.a = 0; this.write(); }
    write() {
      const o = this.f.opp, L = LINES[this.i % LINES.length]; this.id = L.id; this.name = o.def.name; this.o = o; this.state = 'on'; this.st = 0; this.used = {}; this.n = 0; this.hold = 0; this.laid = false; this.dit = 0; this.pop = 0;
      this.W = L.w.split(' ').map((q) => { const nm = q === '{o}', p = q.replace(/[.,]/g, ''), keep = nm || (p === p.toUpperCase() && p.length > 1); return { s: nm ? this.name : q, keep, k: 0, cut: false }; });
    }
    /** a blow of his landed */
    hit(tag) {
      if (this.state !== 'on') return; this.hold = HOLD; if (this.used[tag]) { this.dit = 0.4; return; }
      this.used[tag] = 1; const L = this.W.filter((w) => !w.keep && !w.cut); if (!L.length) return; const w = L[0]; w.cut = true; w.tag = tag; this.n++; this.pop = 1; Au().play('slice', 0.32, 1.1 + this.n * 0.14); if (this.n >= NEED) { this.state = 'due'; this.st = 0; }
    }
    /** a word comes back */
    stet(why) { if (this.state !== 'on' || !this.n) return; const L = this.W.filter((w) => w.cut), w = L[L.length - 1]; w.cut = false; w.dots = 1; delete this.used[w.tag]; this.n--; if (why) Au().play('pluck', 0.4, 1.3); }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp; this.t += dt; this.st += dt; this.pop = max(0, this.pop - dt * 6); this.dit = max(0, this.dit - dt); if (!o) return;
      if (o !== this.o || o.def.name !== this.name) { const u = this.used, n = this.n; this.write(); this.used = u; const L = this.W.filter((w) => !w.keep); for (let i = 0; i < n && i < L.length; i++) L[i].cut = true; this.n = n; Object.keys(u).forEach((t, i) => { if (L[i]) L[i].tag = t; }); }
      for (const w of this.W) { w.k = U.damp(w.k, w.cut ? 1 : 0, 26, dt); if (w.dots) w.dots = max(0, w.dots - dt * 1.6); }
      const c = o.center(), tx = c.x, ty = min(o.y - 206, c.y - 146); if (this.x === null) { this.x = tx; this.y = ty; } this.x = U.damp(this.x, tx, 11, dt); this.y = U.damp(this.y, this.state === 'true' ? min(ty, this.y) : ty, 11, dt); /* (once it's so it stays up there: whoever it's about doesn't) */
      const show = m.phase === 'fight' && o.hp > 0 && f.hp > 0; this.a = U.damp(this.a, show ? 1 : 0, 12, dt); if (m.phase !== 'fight') return;
      if (this.state === 'on') { if (this.n) { this.hold -= dt; if (this.hold <= 0) { this.hold = 1.1; this.stet(); } } } else if (this.state === 'due') {
        // (whoever it's about has to be there to have it happen to them)
        if (this.st > 0.1 && (!(o.inv > 0) || this.st > 2.4) && o.state !== 'down' && o.state !== 'getup' && o.state !== 'ultVictim' && !m.cine) { this.state = 'true'; this.st = 0; for (const w of this.W) if (!w.keep) w.fx = [U.rand(-150, 150), U.rand(-330, -90), U.rand(-6, 6)]; comeTrue(f, o, this.id, m); }
      } else if (this.st > 1.35) { this.i++; this.write(); }
    }
    draw(ctx) {
      if (this.a < 0.03 || this.x === null) return; const f = this.f, B = pal(f), T = this.state === 'true', z = T ? E.outBack(U.clamp(this.st / 0.2, 0, 1)) : 0, s = SIZE, W = this.W, m = f.m;
      ctx.save(); const wr = this.state === 'on' && this.st < 0.3 ? this.st / 0.3 : 1; ctx.font = s + 'px ' + S.FONTS.FELL; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      if (!this.laid) { let x = 0; const sp = s * 0.27; for (const w of W) { w.w = ctx.measureText(w.s).width; w.x = x; x += w.w + sp; } this.w0 = x - sp; const L = W.filter((w) => w.keep); x = 0; L.forEach((w, i) => { w.s2 = i === L.length - 1 && !/\.$/.test(w.s) ? w.s + '.' : w.s; const ww = ctx.measureText(w.s2).width; w.X = x; x += ww + sp; }); this.w1 = x - sp; this.laid = true; }
      const out = T ? U.clamp((1.35 - this.st) / 0.25, 0, 1) : 1, g = 1.62, w0 = U.lerp(this.w0, this.w1 * g, z), sh = this.state === 'due' ? sin(this.t * 90) * 2.4 : T && this.st < 0.3 ? sin(this.st * 120) * 6 * (0.3 - this.st) / 0.3 : 0;
      // kept on the screen, whoever's over by the edge of it
      const half = w0 / 2 + 16, v = m.cam, vw = v && v.z ? 640 / v.z : 900; let X = this.x; if (v && v.x !== undefined) X = U.clamp(X, v.x - vw + half + 6, v.x + vw - half - 6); let Y = this.y; if (v && v.y !== undefined && v.z) Y = max(Y, v.y - 360 / v.z + 186 / v.z);
      ctx.translate(X + sh, Y); ctx.globalAlpha = this.a * out; ctx.scale(U.lerp(0.4, 1, wr), 1);
      const y0 = -s * 0.98 - z * 11, y1 = s * 0.44 + z * 11, V = [], N = 10; for (let i = 0; i <= N; i++) V.push(U.lerp(-half, half, i / N), y0 + rnd(i, 3) * 2); for (let i = N; i >= 0; i--) V.push(U.lerp(-half, half, i / N), y1 + (i % 2 ? 3 : -1) + rnd(i, 6) * 2);
      ctx.save(); ctx.translate(3, 5); poly(ctx, V, 'rgba(28,27,31,0.2)', T ? 7 : 0, INK); ctx.restore(); poly(ctx, V, T ? INK : B.strip, 2.6, T ? '#ffffff' : INK); if (!T) line(ctx, [-half + 5, 5.5, half - 5, 5.5], 1.2, B.rule);
      const L0 = -this.w0 / 2, L1 = -this.w1 * g / 2;
      for (const w of W) {
        if (T) {
          if (w.keep) { const x = U.lerp(L0 + w.x, L1 + w.X * g, z), k = U.lerp(1, g, z); ctx.save(); ctx.translate(x, U.lerp(0, 5, z)); ctx.scale(k, k); ctx.fillStyle = w.s === this.name ? '#ffffff' : B.hot; ctx.fillText(w.s2, 0, 0); ctx.restore(); } else { const u = this.st, a = U.clamp(1 - u / 0.6, 0, 1); if (a > 0) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(L0 + w.x + w.fx[0] * u, w.fx[1] * u + 620 * u * u); ctx.rotate(w.fx[2] * u); ctx.fillStyle = B.letters; ctx.fillText(w.s, 0, 0); ctx.restore(); } } continue;
        }
        ctx.globalAlpha = this.a * (1 - 0.5 * w.k); ctx.fillStyle = w.keep ? B.red : B.letters; ctx.fillText(w.s, L0 + w.x, 0); ctx.globalAlpha = this.a; if (w.k > 0.02) { const y = -s * 0.27; line(ctx, [L0 + w.x - 3, y + 1, U.lerp(L0 + w.x - 3, L0 + w.x + w.w + 3, w.k), y - 1.5], 4.2 + 3 * this.pop * (w.k < 0.98 ? 1 : 0), B.red); }
        if (w.dots > 0) { ctx.fillStyle = B.dot; ctx.globalAlpha = this.a * min(1, w.dots * 2); for (let x = 3; x < w.w; x += 8) { ctx.beginPath(); ctx.arc(L0 + w.x + x, 9.5, 2.1, 0, TAU); ctx.fill(); } }
      }
      // the same again: it doesn't count
      if (!T && this.dit > 0 && !quiet()) { ctx.globalAlpha = this.a * min(1, this.dit * 6); ctx.font = 'italic 17px ' + S.FONTS.FELL; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = B.strip; ctx.strokeText('ditto', half - 6, y1 + 15); ctx.fillStyle = B.wr; ctx.fillText('ditto', half - 6, y1 + 15); }
      ctx.restore();
    }
  }

  // ---------------- and then it's so ----------------
  const soft = (f) => (f.m && f === f.m.player ? 1 : SL.vsHuman(f) ? 0.7 : 0.8);
  /** something of his lands on them from nowhere in particular */
  const strike = (f, o, h) => { const c = o.center(); return o.takeHit(Object.assign({ unblockable: true, clash: false, element: f.def.element, x: f.x, kbDir: f.facing, tag: 'true', noCombo: true }, h, { dmg: Math.round(h.dmg * soft(f)) }), f, c.x, c.y); };
  function comeTrue(f, o, id, m) {
    const c = o.center(), B = pal(f), D = U.sign(o.x - f.x) || f.facing; f.pup.fx.hot = 1; Au().play('thunk', 1, 0.7); Au().play('heavy', 0.8); m.cam.shake(9); m.hitstop = max(m.hitstop, 0.07); OB.ink(f, c.x, c.y, 8, 0, 1.2); FX.ring(c.x, c.y, { r0: 14, r1: 130, life: 0.24, color: '28,27,31', w: 8, add: false });
    if (id === 'fell') {
      const r = strike(f, o, { dmg: 30, kb: [30, -760], launch: true, heavy: true }); if (r !== 'hit' || !loose(o)) return; if (o.y < -90) { o.vy = 1700; bounce(o); return; } o.vy = -820;
      m.addEnt(new Mark(f, { life: 0.24, draw() {}, end() { if (o.state !== 'launched' || o.hp <= 0) return; o.vy = 1700; o.vx *= 0.3; bounce(o); Au().play('whoosh', 0.9); } }));
    } else if (id === 'back') {
      if (!loose(o)) { strike(f, o, { dmg: 30, kb: [0, 0], stun: 0.4 }); return; } const x0 = o.x, y0 = o.y, r = strike(f, o, { dmg: 22, kb: [0, -300], launch: true }); if (r !== 'hit') return; const by = f.facing;
      m.addEnt(new Mark(f, { life: 0.2, layer: 'back', step() { if (o.state !== 'launched' || o.hp <= 0) return; const k = E.inOut(min(1, this.t / 0.17)), tx = U.clamp(f.x + by * 86, 40, m.arena.width - 40); o.x = U.lerp(x0, tx, k); o.y = min(-4, U.lerp(y0, f.y - 40, k)); o.vx = 0; o.vy = -120; if (this.t > 0.17 && !this.d) { this.d = 1; o.vy = -640; o.vx = by * 30; } }, draw(ctx) { ctx.globalAlpha = 0.8; line(ctx, [x0, y0 - 58, o.x, o.y - 58], 9, INK); line(ctx, [x0, y0 - 58, o.x, o.y - 58], 5, B.red); } })); Au().play('whoosh', 1);
    } else if (id === 'stop') {
      const T = SL.vsHuman(f) ? 0.55 : 0.95, r = strike(f, o, { dmg: 18, kb: [0, 0], freeze: T, encase: 'stopped' }); if (r !== 'hit' || !loose(o) || o.state !== 'frozen') return; const x = o.x, y = o.y;
      m.addEnt(new Mark(f, { life: T + 0.1, draw() {}, step() { if (o.state !== 'frozen') { this.dead = true; return; } if (y < -6) { o.x = x; o.y = y; o.vy = 0; o.onGround = false; } o.vx = 0; } }));
    } else {
      m.impact(c.x, c.y, 0.09); const x = o.x, y = o.y; m.addEnt(new Mark(f, { life: 0.5, draw(ctx, t, k) { const u = min(1, t / 0.06); ctx.globalAlpha = U.clamp((1 - k) * 3, 0, 1); dagger(ctx, x, U.lerp(y - 520, y + 6, u), 168, B.red); } })); FX.ring(x, y, { r0: 20, r1: 210, life: 0.32, color: '28,27,31', w: 12, flat: 0.3, add: false }); FX.dust(x, 0, 12); m.cam.shake(16); Au().play('thunk', 1);
      strike(f, o, { dmg: 72, kb: [330, -680], launch: true, heavy: true, stun: 0.6 });
    }
  }
  /** held where they were when it was written */
  SL.Encase = SL.Encase || {};
  SL.Encase.stopped = {
    draw(ctx, o) { const B = pal(o.opp && (o.opp.def.OB || (o.opp.def.base || o.opp.def).id === 'obelus') ? o.opp : null), t = o.m.t, c = o.center(), s = o.size || 1; ctx.save(); ctx.translate(c.x, c.y); ctx.scale(s, s); o.pup.draw && 0; const k = 1 + 0.02 * sin(t * 18); for (const d of [-1, 1]) for (const [w, col] of [[15, INK], [9.5, B.red]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.beginPath(); ctx.moveTo(d * 13, -78 * k); ctx.lineTo(d * 13, 76 * k); ctx.stroke(); } ctx.restore(); },
    on(o) { Au().play('clang', 0.6); FX.ring(o.x, o.y - 58, { r0: 90, r1: 20, life: 0.18, color: '211,16,28', w: 6, add: false }); },
    out() { Au().play('pluck', 0.6, 0.8); }, shatter(o) { FX.sparks(o.x, o.y - 58, 12, '211,16,28', 0, 6, 420); Au().play('snap', 0.9); },
  };
  /** down, and back up again high enough to carry on with */
  function bounce(o) { if (!loose(o)) return; o.bounced = false; o._obB = true; }
  function bounceUp(o) { if (o && o._obB) { if (o.state !== 'launched') { if (o.state !== 'ko') o._obB = false; } else if (o.bounced && o.vy < 0) { o._obB = false; o.vy = -900; o.vx *= 0.7; FX.decal(o.x, 0, 90, 'crack', 2.5); } } }

  // =====================================================================
  // ANYTHING THAT LANDS CAN BE CUT SHORT
  // =====================================================================
  const stop = (f) => { if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, f.m); f.armor = 0; f.grav = 1; f.passThrough = false; f.pup.trailOn = null; };
  function chain(f, minT) {
    if (!f.d || !f.d.landed || f.st < (minT || 0.05)) return false; const m = f.m; if (!f.buf && f.ctrl && f.ctrl.L && f !== m.player) cpuChain(f); const b = f.buf; if (!b) return false;
    if (b.a === 'jump') { f.buf = null; stop(f); f.onGround = false; f.plat = null; f.vy = -f.def.stats.jump * 0.96; f.jumps = max(0, (f.maxJumps || 2) - 1); f.setState('air', true); FX.ring(f.x, f.y, { r0: 6, r1: 46, life: 0.22, color: pal(f).rgb, w: 3, flat: 0.35, add: false }); return true; }
    if (b.a === 'ab' && f.cds[b.i] <= 0 && f.abilityOK(b.i) && !(f.state === 'ability' && f.abI === b.i && !(b.i === 0 && f.obU > 0) && !(b.i === 3 && f.obN))) { f.buf = null; stop(f); f.startAbility(b.i); return true; }
    if (b.a === 'atk' && f.state === 'ability') { f.buf = null; stop(f); f.setState(f.onGround ? 'idle' : 'air', true); f.startAttack(0); return true; }
    if (b.a === 'ult' && f.canUlt()) { f.buf = null; stop(f); m.startUlt(f); return true; }
    return false;
  }
  const [LINE, CARET, BRACK, NOTE, BAR] = [0, 1, 2, 3, 4], TAGS = [['line'], ['caret'], ['brack'], ['note', 'there'], ['bar']];
  /** what the CPU does next with somebody in the air: whatever the sentence hasn't had yet */
  function cpuChain(f) {
    const o = f.opp, L = f.ctrl.L, Q = f.obS; if (!Q || !HURT[o.state] || Math.random() > (L.abil || 0.7) * (SL.vsHuman(f) ? 0.17 : 0.19)) return; const dist = abs(o.x - f.x), high = f.y - o.y, C = [];
    for (let i = 0; i < 5; i++) { if (f.cds[i] > 0 || !f.abilityOK(i) || i === BAR) continue; if (f.state === 'ability' && f.abI === i && !(i === LINE && f.obU > 0) && !(i === NOTE && f.obN)) continue; if (i === CARET && (dist > 130 || abs(high) > 110)) continue; if (i === BRACK && dist > 460) continue; const tag = i === NOTE ? (f.obN ? 'there' : 'note') : i === LINE && f.obU > 0 ? 'line2' : TAGS[i][0]; if (!Q.used[tag]) C.push(i, i); else if (dist > 150) C.push(i); }
    if (dist < 130 && f.state === 'ability') f.buf = { a: 'atk', t: 0.1 }; if (o.state === 'launched' && f.onGround && dist < 170 && f.state === 'attack' && Math.random() < 0.55) { f.buf = { a: 'jump', t: 0.1 }; return; } if (C.length && Math.random() < 0.75) f.buf = { a: 'ab', i: U.pick(C), t: 0.1 };
  }

  // =====================================================================
  // THE STRING
  // =====================================================================
  const nib = (f) => f.pup.J.nib || f.pup.J.tip || f.pup.J.hF;
  const R = (f, x, y) => { const p = f.rel(x, y); return [p.x, p.y]; };
  const early = (f, t) => { if (t < f.atk.dur - 0.02 && f.buf && f.buf.a !== 'atk' && f.buf.a !== 'dash' && chain(f, 0.09)) f.atkAir = false; };
  const combo = [
    { dur: 0.25, cancel: 0.12, lunge: 120, keys: [[0, K.pokeW], [0.05, K.poke, E.out], [0.17, K.poke], [0.25, K.idle]], hits: [{ t: 0.05, life: 0.06, ox: 78, oy: -80, hw: 66, hh: 34, dmg: 11, kb: [130, -30], stun: 0.34 }], fx(f, t) { if (f.at(0.045)) stroke(f, [...R(f, 22, -84), ...R(f, 158, -80)], { w: 13, grow: 0.04 }); early(f, t); } },
    { dur: 0.27, cancel: 0.13, lunge: 100, keys: [[0, K.downW], [0.055, K.down, E.out], [0.18, K.down], [0.27, K.idle]], hits: [{ t: 0.055, life: 0.06, ox: 76, oy: -74, hw: 64, hh: 56, dmg: 12, kb: [130, -30], stun: 0.36 }], fx(f, t) { if (f.at(0.045)) stroke(f, [...R(f, 24, -150), ...R(f, 124, -112), ...R(f, 128, -22)], { w: 19 }); early(f, t); } },
    { dur: 0.3, cancel: 0.15, lunge: 100, keys: [[0, K.down], [0.065, K.back, E.out], [0.2, K.back], [0.3, K.idle]], hits: [{ t: 0.06, life: 0.06, ox: 78, oy: -80, hw: 66, hh: 58, dmg: 14, kb: [160, -40], stun: 0.42 }], fx(f, t) { if (f.at(0.05)) stroke(f, [...R(f, 30, -20), ...R(f, 134, -56), ...R(f, 122, -158)], { w: 19 }); early(f, t); } },
    { dur: 0.46, cancel: 0.24, lunge: 70, keys: [[0, K.riseW], [0.08, K.riseW], [0.14, K.rise, E.out], [0.34, K.rise], [0.46, K.idle]], hits: [{ t: 0.12, life: 0.08, ox: 66, oy: -96, hw: 62, hh: 80, dmg: 18, kb: [90, -960], launch: true, heavy: true }], fx(f, t) { if (f.at(0.11)) { stroke(f, [...R(f, 14, -4), ...R(f, 150, -40), ...R(f, 74, -226)], { w: 27, grow: 0.07, hold: 0.09, fade: 0.2 }); const p = f.rel(70, -120); OB.ink(f, p.x, p.y, 3, f.facing, 1); Au().play('heavy', 0.6); } if (t > 0.14) early(f, t); } },
  ];
  const AIRH = { t: 0.06, life: 0.07, ox: 62, oy: -52, hw: 68, hh: 66, dmg: 11, kb: [50, -430], stun: 0.4, tag: 'air', onHit(tg, res, h) { const f = h.owner; if (res !== 'hit' || (f._obA || 0) < 2 || !loose(tg)) return; tg.vy = 1550; tg.vx = f.facing * 130; bounce(tg); f.m.cam.shake(7); } };
  const AIRK = [[[0, K.airW], [0.05, K.airA, E.out], [0.36, K.airA]], [[0, K.airA], [0.055, K.airB, E.out], [0.36, K.airB]], [[0, K.airW], [0.06, K.airC, E.out], [0.36, K.airC]]];
  const air = {
    dur: 0.36, cancel: 0.18, grav: 0.3, keys: [[0, K.airW], [0.05, K.airA, E.out], [0.36, K.airA]], hits: [AIRH],
    fx(f, t) {
      const n = f._obA || 0; f.keys(AIRK[n], t, 60); if (f.at(0.045)) { if (n === 0) stroke(f, [...R(f, 6, -128), ...R(f, 128, -92), ...R(f, 122, -8)], { w: 17 }); else if (n === 1) stroke(f, [...R(f, 10, 0), ...R(f, 140, -30), ...R(f, 96, -150)], { w: 17 }); else { stroke(f, [...R(f, 58, -196), ...R(f, 88, 34)], { w: 27, hold: 0.09 }); Au().play('heavy', 0.6); } }
      const o = f.opp, gap = (o.x - f.x) * f.facing; if (gap > 74) f.vx = f.facing * min(280, (gap - 74) * 8); if (f.d.landed) { const up = f.y - o.y; f.vy = up > 40 ? max(-460, -up * 6) : min(f.vy, 24); }
      if (t >= 0.14 && t < 0.34 && f.d.landed) { if (f.buf && f.buf.a === 'atk' && n < 2) { f.buf = null; f._obA = n + 1; f.startAttack(0); return; } if (f.ctrl && f.ctrl.L && f !== f.m.player && !f.buf && n < 2 && Math.random() < 0.5) { f._obA = n + 1; f.startAttack(0); return; } if (chain(f, 0.1)) f.atkAir = false; }
    },
  };

  // =====================================================================
  // THE FIVE
  // =====================================================================
  /** ruled right through somebody: it's there a moment, and then it pulls tight */
  function ruled(f, x0, y0, x1, y1, o, got) {
    const B = pal(f), m = f.m, a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); m.addEnt(new Mark(f, { life: 0.42, draw(ctx, t) {
      const k = E.out(min(1, t / 0.07)), z = U.clamp((t - 0.24) / 0.18, 0, 1), w = t < 0.2 ? 8 + 3 * sin(t * 60) : 20 * (1 - z); if (w < 0.4) return; ctx.translate(x0, y0); ctx.rotate(a); const L = l * k, A = L * z * 0.5; for (const [g, c] of [[5, INK], [0, t > 0.19 && t < 0.25 ? '#ffffff' : B.red]]) line(ctx, [A, rnd(3, x0 | 0) * 2, L * 0.5, 0, L - A, rnd(5, x0 | 0) * 2], w + g, c);
    }, step() {
      // (whoever it went through hangs there until it does)
      if (!got.hit || this.d || o.hp <= 0) return; if (this.t < 0.2) { if (HURT[o.state] && loose(o)) { o.vx *= 0.8; if (!o.onGround) o.vy = min(o.vy, -30); } return; } this.d = 1; if (m.phase !== 'fight' || !HURT[o.state]) return; const c = o.center(); OB.ink(f, c.x, c.y, 5, 0, 1.3); Au().play('slice', 0.9, 0.7); m.cam.shake(6); strike(f, o, { dmg: 13, kb: [40, -600], launch: true, heavy: true, tag: got.tag, x: c.x });
    } }));
  }
  /** everything he leaves sticking out of the page */
  class Note {
    constructor(f, x, y, host) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.x = x; this.y = y; this.host = host; this.t = 0; this.life = 7; if (host) { this.ox = (x - host.x) * 0.3; this.oy = U.clamp(y - host.y, -86, -40); } }
    gone() { if (this.dead) return; this.dead = true; if (this.f.obN === this) this.f.obN = null; }
    update(dt, m) { m = m || this.f.m; this.t += dt; const h = this.host; if (h) { this.x = h.x + this.ox; this.y = h.y + this.oy; if (h.hp <= 0) { this.gone(); return; } } if (m.phase === 'kill' || m.phase === 'result' || this.f.hp <= 0) { this.gone(); return; } if (this.t > this.life) { this.gone(); this.f.cds[NOTE] = max(this.f.cds[NOTE], 2.2); FX.ring(this.x, this.y - 20, { r0: 24, r1: 4, life: 0.2, color: pal(this.f).rgb, w: 3, add: false }); } }
    draw(ctx) {
      const B = pal(this.f), left = this.life - this.t, bl = left < 1.6 && sin(this.t * 22) > 0.2, k = E.outBack(min(1, this.t / 0.14)), y = this.y; ctx.save(); if (!this.host) { ctx.globalAlpha = 0.28; ctx.fillStyle = B.red; ctx.beginPath(); ctx.ellipse(this.x, y > -30 ? 0 : y + 6, 26 + 3 * sin(this.t * 5), 6, 0, 0, TAU); ctx.fill(); } ctx.globalAlpha = bl ? 0.35 : 1;
      dagger(ctx, this.x, y + 5, 78 * k, B.red, this.host ? -0.5 * this.f.facing : 0.06 * sin(this.t * 3), 4.5);
      // its number, and a hair's width of a line back to him
      const g = this.f.center(); ctx.globalAlpha = 0.22; ctx.setLineDash([3, 9]); ctx.lineDashOffset = -this.t * 40; line(ctx, [this.x, y - 40, g.x, g.y], 2, B.red); ctx.restore();
    }
  }
  const abilities = [
    {
      id: 'strike', name: 'Strike Through', cd: 5.4, icon: ICONS.line, ai: { gb: false, range: [70, 430], w: 1.1 },
      desc: 'He goes through them with the pen out, on the ground or in the air, and leaves them hanging off a ruled line until it pulls tight. Press it again straight after and he comes back the other way. Strike Through counts as two different moves.',
      start(f) {
        const o = f.opp, d = f.d, again = f.obU > 0; d.again = again; f.obU = 0; const dir = U.sign(o.x - f.x) || f.facing, gap = abs(o.x - f.x); if (again) f.facing = dir; d.dir = f.facing; d.x0 = f.x; d.y0 = f.y; const near = dir === d.dir && gap < 560; d.len = near ? U.clamp(gap + 140, 230, 500) : 330;
        d.y1 = near && gap < 520 ? U.clamp(o.y, f.y - 200, f.y + 200) : f.y; if (d.y1 > -10) d.y1 = max(f.y, min(0, d.y1)); if (f.onGround && abs(d.y1 - f.y) < 24) d.y1 = f.y; f.vx = f.vy = 0; f.grav = 0; f.passThrough = true; d.w = again ? 0.05 : 0.1; d.got = { tag: again ? 'line2' : 'line' }; if (!again) f.cds[LINE] = 0.2;
      },
      update(f, t, dt, m) {
        const d = f.d, T = 0.12, w = d.w; f.vx = 0; if (t < w) { f.vy = 0; f.pose(K.lineW, 40); return false; }
        if (f.at(w)) { f.ghost(0.2); Au().play('dash', 0.9); Au().play('slice', 0.7); const B = pal(f), o = f.opp; f.hitbox({ life: T + 0.02, ox: 24, oy: -60, hw: 64, hh: 62, dmg: 17, kb: [0, o.onGround ? 0 : -60], stun: 0.5, clash: false, tag: d.got.tag, onHit(tg, res) { if (res === 'hit') { d.got.hit = true; tg.vx = 0; } } }); void B; }
        if (t < w + T) {
          const k = E.out((t - w) / T), W = m.arena.width, px = f.x; f.x = U.clamp(d.x0 + d.dir * d.len * k, 36, W - 36); f.y = U.lerp(d.y0, d.y1, k); f.vy = 0; if (f.y < -4 && abs(d.y1 - d.y0) > 1) { f.onGround = false; f.plat = null; } f.pose(K.lineD, 80); if (Math.random() < dt * 30) { const p = nib(f); OB.ink(f, p.x, p.y, 1, -d.dir, 0.5); } void px; return false;
        }
        if (!d.done) { d.done = true; ruled(f, d.x0 + d.dir * 26, d.y0 - 66, f.x + d.dir * 40, f.y - 66, f.opp, d.got); if (!d.again) { f.obU = 1.15; f.cds[LINE] = 0; } f.passThrough = false; f.grav = f.onGround ? 1 : 0.35; f.vx = d.dir * 90; f.vy = f.onGround ? 0 : -90; if (f.y > -4) { f.y = 0; } }
        f.pose(K.lineE, 26); if (chain(f, w + T + 0.04)) return false; return t > w + T + (f.d.landed ? 0.2 : 0.26);
      },
      cancel(f) { f.passThrough = false; f.grav = 1; if (!f.d.done && !f.d.again) f.cds[LINE] = 4.2; },
    },
    {
      id: 'caret', name: 'Caret', cd: 4.6, icon: ICONS.caret, ai: { range: [0, 128], w: 1.0 },
      desc: 'The mark that means put something in here. On the ground it comes up under them and they go up with it, high enough to follow. In the air he draws it upside down, and they go into the floor and bounce.',
      start(f) { f.vx *= 0.3; f.face(); f.d.air = !f.onGround; if (f.d.air) { f.vy = min(f.vy, 0) * 0.3 - 60; f.grav = 0.2; } Au().play('swing', 0.7); },
      update(f, t, dt, m) {
        const d = f.d, B = pal(f); if (!d.air) f.vx = U.damp(f.vx, 0, 12, dt); if (t < 0.09) { f.pose(d.air ? K.airW : K.riseW, 44); return false; }
        if (f.at(0.09)) {
          const s = f.facing, x = f.x + s * 72, y = d.air ? f.y + 8 : 0 + f.y, H = d.air ? -1 : 1, A = d.air ? [x - s * 58, y - 150, x, y + 16, x + s * 58, y - 150] : [x - s * 64, y + 2, x, y - 178, x + s * 64, y + 2]; stroke(f, A.slice(0, 4), { w: 23, grow: 0.05, hold: 0.13, fade: 0.18 }); stroke(f, A.slice(2), { w: 23, grow: 0.09, hold: 0.1, fade: 0.2 }); void H; void B; m.cam.shake(6); Au().play('heavy', 0.7); if (!d.air) FX.dust(x, f.y, 9); OB.ink(f, x, y - 90, 3, 0, 1.1);
          f.hitbox(d.air ? { life: 0.09, ox: 64, oy: -40, hw: 72, hh: 86, dmg: 24, kb: [60, -300], launch: true, heavy: true, tag: 'caret', clash: false, onHit(tg, res) { if (res !== 'hit' || !loose(tg)) return; tg.vy = 1650; tg.vx = f.facing * 60; bounce(tg); f.vy = -330; } } : { life: 0.09, ox: 72, oy: -86, hw: 68, hh: 96, dmg: 24, kb: [40, -1010], launch: true, heavy: true, tag: 'caret', clash: false });
        }
        f.pose(d.air ? K.airC : K.rise, 50); if (chain(f, 0.17)) return false; return t > (d.air ? 0.4 : 0.46);
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'brackets', name: 'Square Brackets', cd: 7.5, icon: ICONS.brackets, ai: { gb: false, range: [130, 480], w: 0.9, poke: true },
      desc: 'Two brackets open either side of wherever they are, close on them, and bring them to him. They can be guarded, or walked out of while they\'re still open.',
      start(f, m) { f.vx = 0; f.face(); if (!f.onGround) { f.vy = -80; f.grav = 0.15; } const o = f.opp, dx = (o.x - f.x) * f.facing, there = dx > -30 && dx < 620; f.d.B = m.addEnt(new Brackets(f, there ? o : null, there ? o.x : f.x + f.facing * 280, there ? o.y : f.y)); Au().play('charge', 0.4); },
      update(f, t) { f.pose(t < 0.27 ? K.call : K.shut, 30); if (f.d.landed && chain(f, 0.36)) return false; return t > (f.d.landed ? 0.62 : 0.5); },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'footnote', name: 'Footnote', cd: 5, icon: ICONS.note, ai: { gb: false, range: [90, 640], w: 1.2, poke: true },
      desc: 'A dagger. It stays wherever it stops, in the floor, in the air or in them, for seven seconds. Press it again and he\'s there instead of here, cutting upwards, in the middle of whatever he was doing. Both halves count as different moves.',
      start(f, m) {
        const d = f.d, N = f.obN; f.vx *= 0.2; if (N && !N.dead) {
          const o = f.opp, h = N.host; d.go = true; f.inv = max(f.inv, 0.14); OB.blotOut(f, f.x, f.y); let x = N.x, y = min(0, N.y + (h ? 60 : 0)); if (h) { const s = U.sign(h.x - f.x) || f.facing; x = h.x + s * 58; y = h.y; } else if (y > -56) y = 0;
          f.x = U.clamp(x, 36, m.arena.width - 36); f.y = y; f.plat = null; f.onGround = y > -3; if (f.onGround) f.y = 0; f.vx = 0; f.vy = 0; f.grav = 0.1; f.facing = U.sign(o.x - f.x) || f.facing; N.gone(); f.cds[NOTE] = 5; OB.blotOut(f, f.x, f.y, true); OB.sheets(f, f.x, f.y - 60, 4, 0.8); Au().play('dash', 0.8); Au().play('snap', 0.7); f.pup.snap(K.riseW); if (f.pup.coat) f.pup.coat.t = -9;
        } else { f.face(); f.cds[NOTE] = 0.24; if (!f.onGround) { f.vy = -120; f.grav = 0.25; } Au().play('swing', 0.8); }
      },
      update(f, t, dt, m) {
        const d = f.d; if (d.go) {
          f.vx = 0; if (t < 0.05) { f.pose(K.riseW, 90); return false; } if (f.at(0.05)) { stroke(f, [...R(f, -10, 6), ...R(f, 146, -24), ...R(f, 70, -212)], { w: 25, grow: 0.06, hold: 0.08 }); f.hitbox({ life: 0.09, ox: 40, oy: -70, hw: 88, hh: 92, dmg: 21, kb: [50, -800], launch: true, heavy: true, tag: 'there', clash: false }); Au().play('slice', 0.9); m.cam.shake(5); if (!f.onGround) f.vy = -240; } f.pose(K.rise, 60); if (chain(f, 0.13)) return false; return t > 0.36;
        }
        if (t < 0.07) { f.pose(K.throwW, 60); return false; }
        if (f.at(0.07)) {
          const o = f.opp, h = f.pup.J.hB, c = o.center(), s = f.facing, dx = (c.x - h.x) * s, a = dx > 20 && dx < 700 ? U.clamp(Math.atan2(c.y - 4 - h.y, dx), -0.75, 0.6) : f.onGround ? 0 : 0.25, v = 1750, B = pal(f); Au().play('whoosh', 0.8);
          f.proj({ x: h.x + s * 14, y: h.y, vx: cos(a) * v * s, vy: sin(a) * v, r: 16, life: 0.27, dmg: 10, kb: [70, -60], stun: 0.42, tag: 'note', raw: true, element: f.def.element, render(ctx, p) { ctx.globalAlpha = 0.45; line(ctx, [p.x - p.vx * 0.045, p.y - p.vy * 0.045, p.x, p.y], 6, B.red); ctx.globalAlpha = 1; dagger(ctx, p.x + cos(a) * 26 * s, p.y + sin(a) * 26, 74, B.red, Math.atan2(p.vy, p.vx) - PI / 2, 4.5); }, onHit(p, o2, res) { if (res === 'hit') p.in = o2; else if (res) p.off = true; },
            onDie(p, mm, why) { if (mm.phase !== 'fight' || f.hp <= 0) return; if (f.obN) f.obN.gone(); let x = U.clamp(p.x, 40, mm.arena.width - 40), y = p.y; if (p.in && why === 'hit') { f.obN = mm.addEnt(new Note(f, x, y, p.in)); } else { if (p.off || y > -30) y = 0; f.obN = mm.addEnt(new Note(f, x, y, null)); Au().play('thunk', 0.5, 1.5); if (y > -5) FX.dust(x, 0, 4); } f.cds[NOTE] = min(f.cds[NOTE], 0.05); } });
        }
        f.pose(K.throwE, 50); if (chain(f, 0.12)) return false; return t > 0.27;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'redact', name: 'No Record', cd: 6.5, icon: ICONS.bar, ai: { def: true, range: [0, 190], w: 0.55 },
      desc: 'He holds the pen up and waits. Whatever hits him in that half a second didn\'t happen: it\'s crossed out, and he\'s behind them. If nobody does, or you press attack, a black bar comes down instead, straight through a guard.',
      start(f) { f.vx = 0; f.face(); if (!f.onGround) { f.vy = -60; f.grav = 0.12; } f.pup.fx.hot = 1; Au().play('charge', 0.5, 1.4); },
      onHitTaken(f, h, src, m, px, py) {
        const d = f.d; if (d.c || d.bar || f.st > 0.52) return d.c ? 'block' : undefined; d.c = { t: 0, src }; f.st = 0.001; f.pst = 0; f.inv = max(f.inv, 0.3); m.hitstop = max(m.hitstop, 0.12); m.cam.shake(9); const B = pal(f); FX.ring(px, py, { r0: 10, r1: 120, life: 0.28, color: B.rgb, w: 9, add: false }); Au().play('clang', 0.9); Au().play('slice', 0.8);
        const nm = src.state === 'ability' && src.ab ? src.ab.name : src.state === 'attack' ? 'A hit' : 'That'; OB.struck(f, f.x - f.facing * 84, f.y - 128, nm, 32); stroke(f, [px - 90, py + 26, px + 90, py - 26], { w: 20, hold: 0.16 }); if (src.stun !== undefined && !src.noStag && src === f.opp && abs(src.x - f.x) < 260 && !src.def.boss) { src.vx = 0; } return 'block';
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, B = pal(f); if (d.c) {
          if (t < 0.1) { f.pose(K.ward, 60); return false; }
          if (!d.c.at) { d.c.at = 1; OB.blotOut(f, f.x, f.y); const s = U.sign(o.x - f.x) || f.facing; if (abs(o.x - f.x) < 720) { f.x = U.clamp(o.x + s * 62, 36, m.arena.width - 36); f.y = min(0, o.y); f.onGround = f.y > -3; f.plat = null; f.vy = 0; } f.facing = U.sign(o.x - f.x) || -s; OB.blotOut(f, f.x, f.y, true); f.pup.snap(K.downW); if (f.pup.coat) f.pup.coat.t = -9; d.t0 = t; f.d.landed = false; Au().play('dash', 0.8); }
          const u = t - d.t0; if (u < 0.06) return false; if (!d.cut) { d.cut = 1; stroke(f, [...R(f, -20, -168), ...R(f, 160, -110), ...R(f, 116, 4)], { w: 30, hold: 0.1, fade: 0.24 }); f.hitbox({ life: 0.09, ox: 52, oy: -72, hw: 92, hh: 88, dmg: 34, kb: [70, -700], launch: true, heavy: true, tag: 'bar', clash: false, unblockable: true }); m.cam.shake(9); Au().play('heavy', 0.9); } f.pose(K.down, 60); if (chain(f, d.t0 + 0.14)) return false; return u > 0.42;
        }
        if (!d.bar) { if (!f.onGround) f.vx = U.damp(f.vx, 0, 8, dt); f.pose(K.ward, 40); const go = f.buf && f.buf.a === 'atk' && t > 0.06; if (t > 0.5 || go) { if (go) f.buf = null; d.bar = t; f.pup.fx.hot = 0; } if (Math.random() < dt * 14) { const p = nib(f); OB.ink(f, p.x, p.y, 1, 0, 0.12); } return false; }
        const u = t - d.bar; if (u < 0.12) { f.pose(K.slamW, 40); return false; }
        if (!d.hit) {
          d.hit = 1; const s = f.facing, x = f.x + s * 108, y = f.y; f.hitbox({ life: 0.08, ox: 108, oy: -58, hw: 104, hh: 66, dmg: 27, kb: [90, -120], stun: 0.62, heavy: true, guardBreak: true, tag: 'bar', clash: false }); m.cam.shake(10); Au().play('heavy', 1); Au().play('thunk', 0.9, 0.7); FX.dust(x, y, 10);
          const W = []; for (let i = 0; i < 3; i++) W.push([-96 + rnd(i, 4) * 4, 192 + rnd(i, 7) * 8]); m.addEnt(new Mark(f, { life: 0.5, draw(ctx, tt, k) { const g = min(1, tt / 0.05), a = U.clamp((1 - k) * 2.6, 0, 1); ctx.globalAlpha = a; ctx.translate(x, y - 62 - (1 - g) * 90); for (let i = 0; i < 3; i++) { ctx.fillStyle = INK; ctx.fillRect(W[i][0], -46 + i * 34, W[i][1] * (0.4 + 0.6 * g), 27); } } }));
        }
        f.pose(K.slam, 50); if (chain(f, d.bar + 0.18)) return false; return u > 0.5;
      },
      cancel(f) { f.grav = 1; f.pup.fx.hot = 0; },
    },
  ];
  /** [ them ] */
  class Brackets {
    constructor(f, o, x, y) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.o = f.opp; this.on = !!o; this.x = x; this.y = y; this.t = 0; this.w = 132; this.s = 'open'; this.st = 0; }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = this.o; this.t += dt; this.st += dt; if (m.phase !== 'fight') { this.dead = true; return; } const OPEN = SL.vsHuman(f) ? 0.34 : 0.25;
      if (this.s === 'open') {
        if (f.isHit() || f.hp <= 0) { this.to('off'); return; } if (this.on && this.t < OPEN - 0.1) { this.x = U.damp(this.x, o.x, 14, dt); this.y = U.damp(this.y, o.y, 14, dt); } this.w = 132 + 10 * sin(this.t * 30); if (this.t < OPEN) return;
        Au().play('clang', 0.6); Au().play('snap', 0.8); if (abs(o.x - this.x) < 92 && abs(o.y - this.y) < 120 && o.hp > 0) { const c = o.center(), r = o.takeHit({ dmg: Math.round(20 * soft(f)), kb: [0, o.onGround ? 0 : -60], stun: 0.72, heavy: false, clash: false, element: f.def.element, x: f.x, kbDir: f.facing, tag: 'brack' }, f, c.x, c.y); m.cam.shake(6); if (r === 'hit' && loose(o)) { this.to('got'); this.x0 = o.x; this.y0 = o.y; return; } } this.to('shut'); return;
      }
      if (this.s === 'got') { this.w = U.damp(this.w, 48, 30, dt); if (!HURT[o.state] || f.isHit() || o.hp <= 0) { this.to('off'); return; } const k = E.inOut(U.clamp((this.st - 0.06) / 0.2, 0, 1)), dir = U.sign(this.x0 - f.x) || f.facing, tx = U.clamp(f.x + dir * min(94, abs(this.x0 - f.x)), 40, m.arena.width - 40), up = this.y0 < -20 || !f.onGround, ty = up ? min(-30, f.y - 26) : this.y0; o.x = U.lerp(this.x0, tx, k); o.vx = 0; if (up) { o.y = U.lerp(this.y0, ty, k); o.vy = 0; o.onGround = false; } this.x = o.x; this.y = o.y; if (this.st > 0.3) { if (up && o.state === 'launched') o.vy = -430; this.to('off'); } return; }
      if (this.s === 'shut') { this.w = U.damp(this.w, 26, 34, dt); if (this.st > 0.22) this.dead = true; return; } this.w += dt * 300; if (this.st > 0.16) this.dead = true;
    }
    to(s) { this.s = s; this.st = 0; }
    draw(ctx) {
      const B = pal(this.f), a = this.s === 'open' ? U.clamp(this.t / 0.08, 0, 1) * 0.92 : this.s === 'got' ? 1 : U.clamp(1 - this.st / (this.s === 'shut' ? 0.22 : 0.16), 0, 1), hot = this.s === 'got' && this.st < 0.06; ctx.save(); ctx.globalAlpha = a; ctx.translate(this.x, this.y - 60); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; const h = 84, q = 28; if (this.s === 'open') { ctx.setLineDash([]); ctx.globalAlpha = a * 0.16; ctx.fillStyle = B.red; ctx.fillRect(-this.w, -h, this.w * 2, h * 2); ctx.globalAlpha = a; }
      for (const d of [-1, 1]) for (const [w, c] of [[19, INK], [12, hot ? '#ffffff' : B.red]]) { const e = w === 19 ? 3.5 : 0; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(d * (this.w - q - e), -h); ctx.lineTo(d * this.w, -h); ctx.lineTo(d * this.w, h); ctx.lineTo(d * (this.w - q - e), h); ctx.stroke(); } ctx.restore();
    }
  }

  // =====================================================================
  // NOBODY OF THAT NAME
  // =====================================================================
  const FONT = (n) => n + 'px ' + S.FONTS.FELL;
  /** the whole page, with them on it. Behind everybody */
  class Page {
    constructor(c) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.c = c; this.f = c.f; this.t = 0; this.k = 0; this.off = 0; this.L = []; this.w = 0; this.name = c.o.def.name; this.ins = 0; this.fall = 0; }
    update(dt) { this.t += dt; if (this.off) { this.k = max(0, this.k - dt * 3.2); if (!this.k) this.dead = true; } else this.k = min(1, this.k + dt * 5); if (this.fall) this.fall += dt; for (const l of this.L) l.t += dt; }
    draw(ctx) {
      const B = pal(this.f), m = this.f.m, k = E.out(this.k); if (k < 0.02) return; ctx.save(); m.cam.screen(ctx); ctx.globalAlpha = k; ctx.fillStyle = B.pencil ? '#eaf1ff' : '#fffdf4'; ctx.fillRect(0, 0, 1280, 720); for (let y = 66; y < 720; y += 46) line(ctx, [0, y, 1280, y + 2], 1.6, B.rule); line(ctx, [132, 0, 128, 720], 2.6, 'rgba(' + B.rgb + ',0.4)');
      // their name, written as large as it'll go
      const nm = this.name; let fs = 250; ctx.font = FONT(fs); let w = ctx.measureText(nm).width; if (w > 1060) { fs = Math.floor(fs * 1060 / w); ctx.font = FONT(fs); w = ctx.measureText(nm).width; } const x0 = 640 - w / 2, y = 300 + fs * 0.3; this.box = { x0, x1: x0 + w, y: y - fs * 0.27, fs }; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; let x = x0, i = 0; const n = nm.length * this.w;
      for (const ch of nm) { const cw = ctx.measureText(ch).width; if (i < n) { const u = max(0, this.fall - 0.02 * i), a = U.clamp(1 - u * 1.6, 0, 1); if (a > 0) { ctx.save(); ctx.globalAlpha = k * a; ctx.translate(x + cw / 2 + rnd(i, 3) * 160 * u, y + (rnd(i, 5) - 0.5) * 160 * u + 900 * u * u); ctx.rotate(rnd(i, 8) * 3 * u); ctx.fillStyle = B.pencil ? '#1c2a4e' : INK; ctx.globalAlpha *= 0.9; ctx.fillText(ch, -cw / 2, 0); ctx.restore(); } } x += cw; i++; }
      for (const l of this.L) { const u = E.out(min(1, l.t / 0.07)), a = this.fall ? U.clamp(1 - (this.fall - 0.3) * 3, 0, 1) : 1; if (a <= 0) continue; ctx.globalAlpha = k * a; line(ctx, [l.x0, l.y0, U.lerp(l.x0, l.x1, u), U.lerp(l.y0, l.y1, u)], l.w, B.red); }
      if (this.ins > 0) { ctx.globalAlpha = k * min(1, this.ins * 2); ctx.textAlign = 'center'; ctx.fillStyle = B.red; ctx.font = FONT(104); ctx.fillText('Nobody of that name', 640, 330); line(ctx, [250, 366, U.lerp(250, 1030, min(1, this.ins)), 362], 5, B.red); }
      ctx.restore();
    }
  }
  const ultimate = {
    name: 'Nobody of That Name', kanji: '†', icon: ICONS.ult, pose: 'raise',
    desc: 'He writes their name as large as the page will take it, and then he crosses it out, thoroughly. What he puts there instead has a dagger after it.',
    start(c, m) { const { f, o, d } = c; o.setState('ultVictim', true); d.P = m.addEnt(new Page(c)); d.dir = U.sign(o.x - f.x) || f.facing; f.facing = d.dir; d.x = loose(o) ? U.clamp(f.x + d.dir * 300, 260, m.arena.width - 260) : o.x; d.x0 = o.x; d.y0 = o.y; m.gradeT.dark = 0; o.vx = o.vy = 0; f.y = 0; d.fx = f.x; d.n = 0; Au().play('chime', 0.5); },
    update(c, dt, m) {
      const { f, o, d } = c, t = c.t, B = pal(f), at = (a) => t - dt < a && t >= a, P = d.P, mv = loose(o); m.focus = { x: d.x - d.dir * 70, y: -150, z: 1.12, k: 5 };
      if (!c.released && mv && t < 3.0) { const k = E.inOut(min(1, t / 0.45)); o.x = U.lerp(d.x0, d.x, k); o.y = U.lerp(d.y0, -92, k) + 5 * sin(t * 3) * k; o.onGround = false; o.pup.set(SL.POSES.launched, 6); }
      // it goes on a letter at a time
      if (t < 1.05) { P.w = U.clamp((t - 0.3) / 0.62, 0, 1); f.vx = 0; f.pose(K.write, 14); f.pup.tgt[2] += 0.35 * sin(t * 26); f.pup.tgt[3] += 0.25 * cos(t * 31); if (t > 0.3 && Math.floor(t / 0.075) !== d.sc) { d.sc = Math.floor(t / 0.075); Au().play('slice', 0.2, U.rand(1.6, 2.1)); } return false; } P.w = 1;
      if (t < 1.3) { f.pose(K.lineW, 26); f.pup.fx.hot = (t - 1.05) / 0.25; return false; }
      const cut = (y0, y1, w, dmg, big) => { const b = P.box || { x0: 200, x1: 1080, y: 300 }; P.L.push({ x0: d.n % 2 ? b.x1 + 40 : b.x0 - 40, x1: d.n % 2 ? b.x0 - 40 : b.x1 + 40, y0: b.y + y0, y1: b.y + y1, w, t: 0 }); d.n++; const x = o.x, s = d.n % 2 ? d.dir : -d.dir; if (mv) { f.x = x + s * 170; f.facing = -s; f.y = o.y + 34; f.ghost(0.14); f.pup.snap(K.lineD); } const cc = o.center(); stroke(f, [cc.x - s * 210, cc.y + y0 * 0.5, cc.x + s * 210, cc.y + y1 * 0.5], { w: big ? 26 : 15, hold: 0.05 }); m.ultHit(c, dmg, { stop: big ? 0.1 : 0.03, shake: big ? 18 : 8, sfx: 'slice', power: big ? 1.8 : 1 }); if (big) { m.impact(cc.x, cc.y, 0.1); Au().play('heavy', 1); } o.pup.set(d.n % 2 ? SL.POSES.hurt : SL.POSES.launched, 40); };
      if (at(1.3)) cut(14, -12, 34, 46, true); const T = [1.62, 1.72, 1.82, 1.91, 1.99, 2.06, 2.12], Y = [[-70, 60], [60, -74], [-34, -48], [52, 40], [-84, 86], [82, -88], [0, 6]]; T.forEach((q, i) => { if (at(q)) cut(Y[i][0], Y[i][1], 15 + i * 2, 13, i === 6); });
      if (t < 2.3) { f.pose(K.lineD, 40); return false; }
      if (at(2.3)) { P.fall = 0.01; if (mv) { f.x = U.clamp(d.x - d.dir * 210, 40, m.arena.width - 40); f.facing = d.dir; } f.y = 0; f.pup.snap(K.raise); OB.blotOut(f, f.x, 0, true); Au().play('crumble', 0.5); } P.ins = U.clamp((t - 2.42) / 0.3, 0, 1); if (at(2.45)) Au().play('slice', 0.4, 1.8);
      // and a mark after it
      if (t < 3.0) { f.pose(K.raise, 14); f.pup.fx.hot = 1; if (at(2.72)) { const y = o.y; d.D = m.addEnt(new Mark(f, { life: 1.2, draw(ctx, tt, k) { const u = tt < 0.28 ? E.in(tt / 0.28) : 1, x = d.D.ox; ctx.globalAlpha = U.clamp((1 - k) * 4, 0, 1); dagger(ctx, x, U.lerp(-1500, 8, u), 620, B.red, 0, 9); } })); d.D.ox = o.x; void y; Au().play('whoosh', 1.2, 0.6); } return false; }
      if (!d.fin) { d.fin = true; f.pose(K.slam, 60); m.impact(o.x, o.y - 50, 0.13); FX.ring(o.x, 0, { r0: 30, r1: 420, life: 0.45, color: B.rgb, w: 22, flat: 0.28, add: false }); FX.decal(o.x, 0, 220, 'crack', 6); FX.dust(o.x, 0, 22); OB.ink(f, o.x, -30, 26, 0, 1.8); Au().play('quake', 0.8); m.ultFinish(c, 150, d.dir * 620, -820); d.t = t; P.off = 1; }
      f.pose(K.slam, 20); m.focus = { x: (f.x + o.x) / 2, y: -140, z: 0.95, k: 4 }; f.pup.fx.hot = 0; return t > d.t + 0.9;
    },
  };

  // =====================================================================
  // THE CPU: whatever hasn't been crossed out yet
  // =====================================================================
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, N = f.obN, Q = f.obS; const go = (i) => { ai.press('ab', i); return true; }; if (N && !N.dead) { const away = abs(N.x - o.x); if (ai.ok(NOTE) && away < 120 && (dist > 170 || HURT[o.state] || o.state === 'attack') && r < 0.24) return go(NOTE); if (c.threat && dist < 160 && away > 260 && r < 0.05) return go(NOTE); }
    if (f.obU > 0 && dist < 420 && r < 0.3) return go(LINE); if ((o.state === 'attack' || o.state === 'ability') && dist < 170 && ai.ok(BAR) && r < 0.09) return go(BAR); if (o.state === 'block' && dist < 200 && ai.ok(BAR) && r < 0.3) return go(BAR);
    if (dist > 200 && dist < 640 && ai.ok(NOTE) && !N && r < 0.2) return go(NOTE); if (dist > 150 && dist < 480 && ai.ok(BRACK) && !c.threat && r < 0.16) return go(BRACK); if (dist > 120 && dist < 430 && ai.ok(LINE) && r < 0.16) return go(LINE); if (dist < 120 && o.onGround && f.onGround && ai.ok(CARET) && r < 0.14) return go(CARET); void Q; return false;
  }

  // =====================================================================
  // HIM
  // =====================================================================
  const B0 = OB.PAL, introK = [[0, K.away], [0.35, K.look], [0.62, K.raise, E.out], [0.95, K.raise], [1.12, K.down, E.out], [1.5, K.down], [1.8, K.idle]];
  const OBELUS = {
    id: 'obelus', name: 'OBELUS', title: 'The Footnote', kanji: '†', element: 'ink', elementRGB: B0.rgb, ghostColor: B0.red, trailRGB: B0.rgb,
    bio: 'There\'s a sentence over whoever he\'s fighting. Every DIFFERENT move that lands crosses a word out of it. Cross out five and what\'s left comes true: they FALL, they COME BACK, they STOP or they LOSE. Then he writes another. He used to take whole people out. Somebody put six dots under him, and now he only does the notes.',
    unlock: {
      hint: 'Read STORY MODE through to the end.', tease: 'Somebody has been leaving notes at the bottom of the page...', note: 'He\'s yours the next time you see the title screen, and anybody who has finished the story already has him.',
      mark: OB.lockedMark, owed: () => !!(SL.Story.data && SL.Story.data().won), when: () => !!(SL.Story.data && SL.Story.data().won),
    },
    style: { color: INK, colorBack: '#2b2932', glowRGB: B0.rgb, width: 6.2, parts: { armF: '#fffdf4', armB: '#e6e0d0', legF: INK, legB: '#2b2932', torso: INK, head: INK } },
    colors: { main: B0.red, light: '#ffd9d6', dark: '#6b0a10' }, stats: { hp: 1020, speed: 545, jump: 1090, toughness: 1 }, dash: { speed: 1300, dur: 0.18, cd: 0.55, air: 1 }, blade: { len: 66, ang: 0 },
    ai: { range: [60, 118], abilityRate: 0.85, retreat: 0.1, dashRate: 1.1, counter: BAR, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.raise, portrait: K.look, victory: K.bow, runArms: [0.4, 0.5, -0.4, 0.6] },
    combo, air, abilities, ultimate, K, decor: OB.DECOR,
    onDealHit(f, o, h) { if (f.d && (f.state === 'ability' || f.state === 'attack')) f.d.landed = true; const Q = f.obS, tag = h.tag || (h.basic ? (h.fin ? 'end' : 'string') : null); if (Q && tag && tag !== 'true') Q.hit(tag); },
    onHurt(f, src, h) { if (h.launch && f.obS) f.obS.stet(true); },
    dashFx(f) { OB.ink(f, f.x, f.y - 50, 4, -(f.d.dir || f.facing), 0.6); },
    jumpFx(f) { OB.sheets(f, f.x, f.y - 10, 2, 0.5); },
    ambient(f, dt) {
      if (!f.m || !f.maxHp) return; const m = f.m, o = f.opp; if (!f.obS || f.obS.dead) { f.obS = null; if (m.phase === 'fight' && o) f.obS = m.addEnt(new Sentence(f)); } if (f.state !== 'attack') f._obA = 0; bounceUp(o); if (f.obU > 0) { f.obU -= dt; if (f.obU <= 0) { f.obU = 0; f.cds[LINE] = max(f.cds[LINE], 4.2); } }
      // (the sentence goes where the name of the move would: up close there's only room for one of them)
      if (m.callouts && f.obS && o && abs(o.x - f.x) < 330) for (const q of m.callouts) if (q.f === f && f.obS.a > 0.3) q.t = 99;
      const X = f.pup.fx; if (X.hot > 0 && f.state !== 'ability' && f.state !== 'ult') X.hot = max(0, X.hot - dt * 2.5); const soft1 = SL.vsHuman(f); f.dmgMult = f === f.m.player ? 1 : soft1 ? 0.8 : 0.83;
    },
    intro(f, tmp, t) {
      SL.samplePose(introK, t, tmp); if (!f.m) return; if (f.at(0.02)) f.pup.alpha = 1;
      if (f.at(1.0)) { const o = f.opp, x = f.x + f.facing * 86, y = f.y - 92; stroke(f, [x - f.facing * 50, y - 70, x + f.facing * 62, y - 20, x + f.facing * 40, y + 88], { w: 24, hold: 0.24, fade: 0.3 }); OB.ink(f, x, y, 9, f.facing, 1); OB.sheets(f, f.x, f.y - 60, 6, 1); Au().play('slice', 0.8, 0.8); void o; }
    },
    victory(f, tmp, t) {
      const V = [[0, K.idle], [0.35, K.write], [1.1, K.write], [1.45, K.look], [2.4, K.look], [2.9, K.bow], [3.8, K.bow], [4.4, K.idle]]; SL.samplePose(V, t % 9, tmp); if (t % 9 > 0.35 && t % 9 < 1.1) { tmp[2] += 0.22 * sin(t * 24); tmp[3] += 0.16 * cos(t * 29); }
      if (!f.m || !f.at) return; if (f.at(0.45)) { const o = f.opp, x = f.x + f.facing * 118, y = f.y - 150, B = pal(f), nm = o && o.def ? o.def.name : ''; Au().play('slice', 0.25, 1.9); f.m.addEnt(new Mark(f, { life: 6, layer: 'back', draw(ctx, tt, k) { ctx.globalAlpha = U.clamp((1 - k) * 8, 0, 1); const s = nm + ' †', n = Math.ceil(s.length * min(1, tt / 0.6)); ctx.translate(x, y); ctx.font = FONT(38); ctx.textAlign = f.facing > 0 ? 'left' : 'right'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = B.strip; const q = f.facing > 0 ? s.slice(0, n) : s.slice(0, n); ctx.strokeText(q, 0, 0); ctx.fillStyle = B.red; ctx.fillText(q, 0, 0); } })); }
    },
  };
  SL.Roster.push(OBELUS);
  Object.assign(OB, { def: OBELUS, Sentence, Note, Brackets, LINES, NEED, comeTrue, strike, bounce, loose });
})();
