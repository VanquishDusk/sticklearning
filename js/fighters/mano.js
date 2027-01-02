/* =====================================================================
   MANO — The Borrowed Hands (unlocked by beating THE BEARER)
   He sat in the front row of every tournament and clapped for everybody,
   winners and losers alike. When THE BEARER fell, its gloves drifted
   down out of the Hollow and fitted themselves onto the only hands in
   the place still applauding. Its eyes came too.

   THE OTHER HAND: they aren't his, and only one of them stays on. Send
   the other off and it waits on the far side of them, copies whatever
   he throws, and slaps them back if they're knocked its way.

   A hand from each side is a clap. Every clap fills a seat in the front
   row (on the floor, under him: eight of them), and CLAP is worth
   whoever's turned up. A full house gives him all his moves back.

     Over There     off it goes, or back it comes with them in it
     Flick          off the end of a finger. It can be flicked back
     High Five      up high; again, down low; again, too slow
     Shadow Dog     two hands can be anything. It fetches
     Clap           everybody

   Anybody who lands a blow on the loose one sends it home, sulking.
   (The hands themselves are in mano-art.js.)
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, PO = SL.POSES, E = U.ease, A = SL.ManoArt, { sin, cos, min, max, abs, PI, hypot, atan2, floor, round } = Math, TAU = PI * 2;
  const Au = () => SL.Audio, { pal, hand, Bit, puff, print, swipe, rays, star, bouquet, hound, pair, seat, ICON, K } = A;
  const V_RGB = '150,120,255', V_HEX = '#9678ff', PINK_RGB = '255,170,225', BODY = '#6a4fd6', BODY_B = '#4c36a8';
  /** how big the gloves are on him */
  const GS = 0.18, OUT = 0.36;
  const OTHER = 0, FLICK = 1, FIVE = 2, DOG = 3, CLAP = 4, FULL = 8;
  const HURT = { hurt: 1, launched: 1, frozen: 1, dazed: 1, stone: 1 };

  // ---------------- the element: hands ----------------
  SL.Elements.hands = {
    rgb: V_RGB, card: 'mote', sfx: 'palm',
    hit(x, y, p) { A.stars(x, y, round(2 + 4 * p), 120 + 180 * p); if (p > 0.6) FX.ring(x, y, { r0: 8, r1: 60, life: 0.2, color: V_RGB, w: 4 }); },
    jump(x, y) { A.stars(x, y - 4, 2, 60); },
    mote(x, y, vx, vy) { FX.add({ type: 'star', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 2, life: 0.3, size: 7, color: V_RGB, rot: Math.random() * 6, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.hands = function (x, y, vx, vy) { if (Math.random() < 0.14) FX.add({ type: 'star', x, y, vx: vx * 0.1, vy: vy * 0.1, drag: 3, life: 0.25, size: U.rand(5, 8), color: V_RGB, rot: Math.random() * 6, add: false }); };

  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#e9e0ff', size || 28); };
  const loose = (o) => !o.def.boss && !o.noStag, live = (o) => HURT[o.state] && o.hp > 0;
  const human = (f) => !!(f.m && f === f.m.player), cpu = (f) => !!(f.ctrl && f.ctrl.L && !human(f));
  const hitAt = (f, x, y, hw, hh, o) => f.hitbox(Object.assign({ attach: null, flip: false, x, y, hw, hh, life: 0.07, clash: false }, o));
  const readyT = (f, a, b) => (SL.vsHuman(f) ? b : a);
  const landed = (f) => { if (f.d && (f.state === 'attack' || f.state === 'ability')) f.d.landed = true; };
  const other = (f) => (f.oh && !f.oh.dead && f.oh.mode !== 'home' ? f.oh : null);

  /** what the gloves on his arms are doing this frame (it wears off by itself) */
  function glove(f, which, pose, k) { const X = f.pup.fx; if (which !== 'B') { X.gpF = pose; X.gkF = k; } if (which !== 'F') { X.gpB = pose; X.gkB = k; } X.gHold = 0.12; }
  function worn(ctx, pup, J, alpha, front) {
    const X = pup.fx, s = J.s, v = front ? X.gF : X.gB, k = v === undefined ? 1 : v; if (k < 0.06) return; const e = front ? J.eF : J.eB, h = front ? J.hF : J.hB, a = atan2(h.y - e.y, h.x - e.x), sc = GS * s * k;
    hand(ctx, h.x + cos(a) * 40 * sc, h.y + sin(a) * 40 * sc, a + PI / 2, sc, (front ? X.gpF : X.gpB) || 'open', pup.def.MN || A.HOUSE, { a: alpha, side: -(J.facing || 1), flash: pup.flash > 0, lw: 2.2 * s * min(1.5, 0.8 + k * 0.2) });
  }

  // =====================================================================
  // ANYTHING INTO ANYTHING
  // =====================================================================
  const stop = (f) => { if (f.state === 'ability' && f.ab && f.ab.cancel) f.ab.cancel(f, f.m); f.armor = 0; f.grav = 1; f.pup.trailOn = null; f.pup.alpha = 1; };
  function chain(f, minT) {
    if (!f.d || !f.d.landed || f.st < (minT || 0.05)) return false; const m = f.m; if (!f.buf && cpu(f)) cpuChain(f); const b = f.buf; if (!b) return false;
    if (b.a === 'jump') { f.buf = null; stop(f); f.onGround = false; f.plat = null; f.vy = -f.def.stats.jump * 0.98; f.jumps = max(0, (f.maxJumps || 2) - 1); f.setState('air', true); FX.dust(f.x, f.y, 4); return true; }
    if (b.a === 'ab' && f.cds[b.i] <= 0 && f.abilityOK(b.i) && (b.i === OTHER || b.i === FIVE || !(f.state === 'ability' && f.abI === b.i))) { f.buf = null; stop(f); f.startAbility(b.i); return true; }
    if (b.a === 'atk' && f.state === 'ability') { f.buf = null; stop(f); f.setState(f.onGround ? 'idle' : 'air', true); f.startAttack(0); return true; }
    if (b.a === 'dash' && f.dashCd <= 0 && (f.onGround || f.airDashes > 0) && f.state === 'ability') { f.buf = null; stop(f); f.startDash(); return true; }
    if (b.a === 'ult' && f.canUlt()) { f.buf = null; stop(f); m.startUlt(f); return true; }
    return false;
  }
  function cpuChain(f) {
    const o = f.opp, L = f.ctrl.L; if (!live(o) || Math.random() > (L.abil || 0.7) * 0.15) return; const dist = abs(o.x - f.x), high = f.y - o.y, n = f.row ? f.row.n : 0, H = other(f), ok = (i) => f.cds[i] <= 0 && f.abilityOK(i) && !(f.state === 'ability' && f.abI === i), ab = (i) => { f.buf = { a: 'ab', i, t: 0.1 }; };
    if (n >= FULL && ok(CLAP) && dist < 300) return ab(CLAP); if (!H && ok(OTHER) && dist < 380) return ab(OTHER); if (n >= 5 && ok(CLAP) && dist < 240 && Math.random() < 0.35) return ab(CLAP);
    if (f.five && f.cds[FIVE] <= 0 && dist < 190 && Math.random() < 0.3) return ab(FIVE);
    if (dist < 130 && high < 130 && f.state === 'ability') { f.buf = { a: 'atk', t: 0.1 }; return; } if (o.state === 'launched' && f.onGround && dist < 170 && high < 280 && Math.random() < 0.55) { f.buf = { a: 'jump', t: 0.1 }; return; }
    const q = []; if (ok(FLICK) && dist < 420 && H) q.push(FLICK); if (ok(FIVE) && dist < 120 && f.onGround && high < 120) q.push(FIVE); if (ok(DOG) && dist < 430) q.push(DOG); if (H && dist > 190 && f.cds[OTHER] <= 0) q.push(OTHER); if (q.length && Math.random() < 0.75) ab(U.pick(q));
  }

  // =====================================================================
  // THE FRONT ROW
  // =====================================================================
  /** how many have turned up. They don't stay for ever */
  class Row {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.n = 0; this.t = 0; this.idle = 0; this.x = f.x; this.a = 0; this.s = new Array(FULL).fill(0); this.hit = 0; this.mine = -9; this.its = -9; this.last = -9; this.full = 0; }
    /** two hands on the same person, inside half a second: that's a clap */
    touch(its) { const t = this.f.m.t; if (its) this.its = t; else this.mine = t; if (abs(this.its - this.mine) < 0.5 && t - this.last > 0.12) { this.its = this.mine = -9; this.clap(); } }
    clap(k) { const was = this.n, m = this.f.m; this.last = m.t; this.n = min(FULL, this.n + (k || 1)); this.idle = 0; this.hit = 1; Au().play('palm', 0.35 + 0.07 * this.n); if (was < FULL && this.n >= FULL) { this.full = 1; this.f.cds[CLAP] = 0; say(this.f.x, this.f.y - 186, 'FULL HOUSE', '#ffe28a', 34); Au().play('applause', 0.7); } }
    take() { const n = this.n; this.n = 0; return n; }
    update(dt, m) {
      m = m || this.f.m; const f = this.f; this.t += dt; this.hit = max(0, this.hit - dt * 5); this.x = U.damp(this.x, f.x, 12, dt); const on = m.phase === 'fight' && f.hp > 0; this.a = U.damp(this.a, on ? 1 : 0, 10, dt); if (!on && m.phase === 'result') this.n = 0; for (let i = 0; i < FULL; i++) this.s[i] = U.damp(this.s[i], i < this.n ? 1 : 0, 14, dt);
      if (on && this.n) { this.idle += dt; if (this.idle > (SL.vsHuman(f) ? 6 : 9)) { this.idle -= 0.35; this.n--; } }
    }
    draw(ctx) { if (this.a < 0.03 || this.f.pup.alpha < 0.1) return; const B = pal(this.f), im = seat(B, 0), hot = this.n >= FULL, g = 31; ctx.save(); ctx.globalAlpha = this.a * (this.idle > 4.5 ? 0.6 + 0.4 * sin(this.t * 14) : 1); for (let i = 0; i < FULL; i++) { const q = [3, 4, 2, 5, 1, 6, 0, 7].indexOf(i), v = this.s[q], x = this.x + (i - (FULL - 1) / 2) * g; if (v < 0.04) continue; const sp = hot ? 15 : 6.5, op = max(0, 0.5 + 0.5 * sin(this.t * sp + i * 0.35)) * (1 - this.hit); pair(ctx, im, x, 37 + (1 - v) * 20 - (hot ? 6 * abs(sin(this.t * 7.5 + i)) : 0) - this.hit * 5, 0.22 * v, op * 0.75); } ctx.restore(); }
  }

  // =====================================================================
  // THE OTHER HAND
  // =====================================================================
  /** when they're knocked its way, it knocks them back. So many times a go */
  const PATS = 3;
  class Other {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.f = f; this.mode = 'home'; this.x = f.x; this.y = f.y - 60; this.vx = 0; this.vy = 0; this.rot = 0; this.sc = GS; this.pose = 'open'; this.t = 0; this.mt = 0; this.pats = 0; this.pt = 0; this.sh = 0; this.fl = 0; this.act = null; this.S = 1; this.mood = 0; this.hold = null; this.seen = new Set(); }
    go(mode) { this.mode = mode; this.mt = 0; }
    /** off the end of his arm */
    send() { const f = this.f, J = f.pup.J; this.x = J.hB.x; this.y = J.hB.y; this.D = f.facing; this.S = -this.D; this.go('go'); this.did = false; this.trav = 0; this.age = 0; this.sc = GS * 1.4; Au().play('whoosh', 0.7); }
    call() { this.go('back'); this.did = false; this.act = null; this.v = 300; Au().play('zip', 0.7); }
    home(quiet) { if (this.mode === 'home') return; this.go('home'); this.act = null; this.hold = null; if (!quiet) { const J = this.f.pup.J; puff(this.f, J.hB.x, J.hB.y, 4, 120); Au().play('pop', 0.5); this.f.pup.fx.gB = 1.9; } }
    /** it's been hit */
    ouch(h) { const f = this.f; this.go('ouch'); this.act = null; this.hold = null; this.vx = (U.sign(f.x - this.x) || 1) * 420; this.vy = -620; this.fl = 0.12; f.cds[OTHER] = max(f.cds[OTHER], 3.2); say(this.x, this.y - 50, 'OW!', '#ffffff', 26); puff(f, this.x, this.y, 8, 260); Au().play('boing', 0.7); if (h) h.handed = true; }
    /** do what he's doing */
    copy(kind, wait) { if (this.mode !== 'out' || (this.act && this.act.t < 0.16)) return; this.act = { k: kind, t: -(wait || 0), did: false }; }
    /** a blow from the far side */
    smack(h, x, y, s) { const f = this.f, o = f.opp, D = this.S, r = o.takeHit(Object.assign({ stun: 0.42, clash: false, element: 'hands', x: o.x - D, kbDir: D, tag: 'hand' }, h), f, x, y); if (r === 'hit' || r === 'ko') { landed(f); print(f, x, y, D * PI / 2 + U.rand(-0.3, 0.3), (s || 0.5) * 0.7, { side: D }); if (f.row) f.row.touch(true); Au().play('palm', 0.6); } else if (r) Au().play('clang', 0.3); return r; }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp, X = f.pup.fx; this.t += dt; this.mt += dt; this.fl = max(0, this.fl - dt); this.sh = max(0, this.sh - dt * 30); this.pt = max(0, this.pt - dt); if (this.mode === 'home') return; if (m.phase !== 'fight' && !this.keep) { this.home(true); return; } if (f.hp <= 0) { this.home(true); return; }
      const oc = o.center(), J = f.pup.J, can = o.hp > 0 && !(o.kv && o.kv.hide); if (!live(o)) this.pats = 0;
      if (this.mode === 'go') {
        const v = 1750; this.x += this.D * v * dt; this.trav += v * dt; const near = abs(oc.x - this.x) < 300 && (oc.x - this.x) * this.D > -40; this.y = U.damp(this.y, near && can ? U.clamp(oc.y, -330, -44) : -78, 16, dt); this.rot = this.D * PI / 2; this.sc = U.damp(this.sc, OUT * 1.25, 14, dt); this.pose = 'fist'; if (Math.random() < dt * 40) puff(f, this.x - this.D * 20, this.y, 1, 60);
        if (!this.did && can && abs(oc.x - this.x) < 46 && abs(oc.y - this.y) < 84) { this.did = true; const r = o.takeHit({ dmg: 11, kb: [60, o.onGround ? -20 : -380], stun: 0.52, clash: false, element: 'hands', x: this.x - this.D * 20, kbDir: this.D, tag: 'out' }, f, oc.x, oc.y); if (r === 'hit') { this.did = 2; landed(f); print(f, oc.x, oc.y, this.rot, 0.55, { side: this.D, pose: 'fist' }); m.hitstop = max(m.hitstop, 0.05); Au().play('punch', 0.7); } }
        const W = m.arena.width, past = (this.x - oc.x) * this.D; if (past > 150 || (this.trav > 430 && past < -260) || this.trav > 900 || this.x < 30 || this.x > W - 30) { this.go('out'); this.sh = 3; if (this.did === 2) this.act = { k: 'push', t: -0.02, did: false }; } return;
      }
      if (this.mode === 'ouch') { this.vy += 1900 * dt; this.x += this.vx * dt; this.y = min(-16, this.y + this.vy * dt); this.rot += dt * 17; this.pose = 'open'; this.sc = U.damp(this.sc, OUT * 0.9, 8, dt); if (this.mt > 0.55) this.call(); return; }
      if (this.mode === 'back') {
        this.v = min(2300, this.v + 7200 * dt); const dx = J.hB.x - this.x, dy = J.hB.y - this.y, d = hypot(dx, dy) || 1, s = this.v * dt; this.S = U.sign(dx) || this.S; this.rot = atan2(dy, dx) + PI / 2 + (this.did ? 0 : 0); this.pose = this.did ? 'fist' : 'claw'; this.sc = U.damp(this.sc, d < 130 ? GS * 1.6 : OUT * 1.5, 12, dt); if (d < 34 + s) { this.home(); return; } this.x += (dx / d) * s; this.y += (dy / d) * s;
        if (!this.did && can && f.cds[OTHER] < 3 && abs(oc.x - this.x) < 52 && abs(oc.y - this.y) < 96) { this.did = true; const gap = abs(f.x - o.x), r = o.takeHit({ dmg: 12, kb: loose(o) ? [U.clamp((gap - 66) / 0.32, 90, 1250), -420] : [80, -20], launch: loose(o), stun: 0.5, unblockable: true, clash: false, element: 'hands', x: o.x - this.S, kbDir: this.S, tag: 'pull' }, f, oc.x, oc.y); if (r === 'hit') { landed(f); if (f.row) f.row.touch(true); Au().play('clack', 0.9); m.hitstop = max(m.hitstop, 0.05); } } return;
      }
      // out there
      this.age += dt; if (this.age > (SL.vsHuman(f) ? 6.5 : 11) && !this.act && !live(o)) { this.call(); this.did = true; return; }
      for (const h of m.hitboxes) if (!h.dead && h.owner === o && h.dmg && !this.seen.has(h) && abs(h.x - this.x) < h.hw + 24 && abs(h.y - this.y) < h.hh + 26) { this.seen.add(h); this.ouch(h); return; }
      for (const e of m.ents) if (e.kind === 'proj' && e.owner === o && !e.dead && !e.harmless && abs(e.x - this.x) < 38 && abs(e.y - this.y) < 44) { if (e.die) e.die(m, 'hit'); this.ouch(); return; }
      const W = m.arena.width, want = U.sign(o.x - f.x) || this.D; if (abs(o.x - f.x) > 60) this.side = want; const sd = this.side || want, near = live(o) ? 128 : 150, tx = U.clamp(o.x + sd * near, 34, W - 34), ty = U.clamp((live(o) ? oc.y - 4 : oc.y - 22) + sin(this.t * 2.6) * 7, -420, -46); this.S = U.sign(o.x - this.x) || -sd;
      const k = live(o) ? 9 : 3.4; let px = tx, py = ty, rot = this.S * PI / 2, pose = 'open', sc = OUT, kk = k; const a = this.act;
      if (a) {
        a.t += dt; const wind = a.t < 0.05; pose = a.k === 'jab' ? 'fist' : 'flat'; sc = OUT * (wind ? 1.15 : 1.45); if (a.t >= 0 && abs(oc.x - this.x) < 330 && abs(oc.y - this.y) < 330) { if (a.k === 'down') { px = oc.x; py = oc.y - (wind ? 120 : 18); rot = PI; } else { px = oc.x - this.S * (wind ? 120 : 26); py = oc.y - 8; if (a.k === 'slap') rot += this.S * (wind ? -0.9 : 0.5); } kk = wind ? 16 : 44; }
        if (!a.did && a.t >= 0.085) { a.did = true; if (can && abs(oc.x - this.x) < 84 && abs(oc.y - this.y) < 100) { const air = !o.onGround; if (a.k === 'down') { if (this.smack({ dmg: 12, kb: [20, 1500], launch: true, heavy: true }, oc.x, oc.y - 30, 0.8) === 'hit' && loose(o)) spike(f, o); } else if (a.k === 'push') { const gap = abs(f.x - o.x); if (this.smack({ dmg: 7, kb: loose(o) ? [U.clamp((gap - 78) / 0.38, 60, 1000), -340] : [90, -20], launch: loose(o) }, oc.x, oc.y, 0.6) === 'hit' && f.row) f.row.clap(); } else this.smack({ dmg: a.k === 'jab' ? 7 : 5, kb: air && loose(o) ? [40, -360] : [a.k === 'jab' ? 120 : 70, -20], noCombo: true }, oc.x, oc.y, a.k === 'jab' ? 0.55 : 0.48); } else Au().play('whoosh', 0.3); }
        if (a.t > 0.2) this.act = null;
      } else if (can && live(o) && loose(o) && o.state !== 'frozen' && this.pats < PATS && this.pt <= 0 && o.vx * -this.S > 190 && abs(oc.x - this.x) < 74 && abs(oc.y - this.y) < 150 && !o._mnDog) { // straight into it
        this.pats++; this.pt = 0.25; const gap = abs(f.x - o.x), y = oc.y; this.y = y; this.x = oc.x - this.S * 30; this.sh = 9; o.inv = 0; const r = this.smack({ dmg: 13, kb: [U.clamp((gap - 72) / 0.44, 110, 1150), -470], launch: true, heavy: true, tag: 'pat', unblockable: true }, oc.x, y, 0.85); if (r === 'hit') { if (f.row) { f.row.clap(); } swipe(f, this.x + this.S * 6, y, 78, -2.2, 0.9, { D: this.S, w: 20, life: 0.24 }); m.hitstop = max(m.hitstop, 0.07); m.cam.shake(6); Au().play('palm', 1); this.pose = 'flat'; this.act = { k: 'slap', t: 0.09, did: true }; }
      } else if (live(o)) pose = o.vx * -this.S > 120 ? 'flat' : 'open';
      else { // left to itself
        const u = (this.t * 0.22) % 1, q = floor(this.t * 0.22) % 4; if (q === 0) { rot = sin(this.t * 9) * 0.35 * (u < 0.5 ? 1 : 0) + (u < 0.5 ? 0 : rot); pose = 'open'; } else if (q === 1) { pose = 'fist'; rot += sin(this.t * 13) * 0.12; } else if (q === 2) { pose = u < 0.6 ? 'thumb' : 'open'; rot = 0; } else { pose = 'point'; rot += sin(this.t * 6) * 0.14; } if (o.state === 'block') pose = 'claw';
      }
      this.x = U.damp(this.x, px, kk, dt); this.y = U.damp(this.y, py, kk, dt); let dr = rot - this.rot; while (dr > PI) dr -= TAU; while (dr < -PI) dr += TAU; this.rot += dr * (1 - Math.exp(-18 * dt)); this.sc = U.damp(this.sc, sc, 18, dt); this.pose = pose; void X;
    }
    draw(ctx) {
      if (this.mode === 'home') return; const f = this.f, B = pal(f); if (this.mode === 'out' && !this.act) { ctx.fillStyle = `rgba(${B.rgb},0.28)`; ctx.beginPath(); ctx.ellipse(this.x, 2, 26, 5, 0, 0, TAU); ctx.fill(); } const fade = this.mode === 'out' && this.age > (SL.vsHuman(f) ? 5.5 : 9.6) ? 0.6 + 0.4 * sin(this.t * 16) : 1;
      if (this.mode === 'go' || this.mode === 'back') { const D = this.mode === 'go' ? this.D : this.S; ctx.fillStyle = B.arc[1]; ctx.globalAlpha = 0.55; for (const i of [-1, 0, 1]) { A.path(ctx, [[this.x - D * 20, this.y + i * 11 - 4], [this.x - D * (110 - abs(i) * 30), this.y + i * 13], [this.x - D * 20, this.y + i * 11 + 4]]); ctx.fill(); } ctx.globalAlpha = 1; }
      hand(ctx, this.x, this.y, this.rot, this.sc, this.pose, B, { a: fade, side: this.S, shake: this.sh, flash: this.fl > 0 });
    }
  }
  /** straight down, and straight back up again */
  const spike = (f, o) => { o._mnB = f; o.vy = 1600; o.bounced = false; };
  function spring(f, o) { if (!o || o._mnB !== f) return; if (o.state !== 'launched') { if (o.state !== 'ko') o._mnB = null; } else if (o.bounced && o.vy < 0) { o._mnB = null; o.vy = -860; o.vx *= 0.5; FX.dust(o.x, 0, 10); FX.decal(o.x, 0, 60, 'crack', 4); puff(f, o.x, -12, 7, 320); f.m.cam.shake(6); Au().play('heavy', 0.6); } }

  // =====================================================================
  // THE STRING
  // =====================================================================
  const early = (f, t) => { if (t > 0.06) chain(f, 0.06); };
  const copy = (f, k, w) => { const H = other(f); if (H) H.copy(k, w); };
  const combo = [
    // a slap
    { dur: 0.28, cancel: 0.13, lunge: 90, keys: [[0, K.s1w], [0.05, K.s1, E.out], [0.17, K.s1], [0.28, K.idle]], hits: [{ t: 0.045, life: 0.07, ox: 62, oy: -78, hw: 54, hh: 44, dmg: 10, kb: [80, -20], stun: 0.38, pr: 1 }], fx(f, t) { glove(f, 'F', 'flat', t < 0.2 ? 1.9 : 1.2); if (f.at(0.035)) { swipe(f, f.x + 12 * f.facing, f.y - 76, 66, -2.2, 0.35, { w: 17, flat: 0.72 }); Au().play('whoosh', 0.5); copy(f, 'slap', 0.05); } early(f, t); } },
    // and the back of it
    { dur: 0.3, cancel: 0.15, lunge: 100, keys: [[0, K.s2w], [0.06, K.s2, E.out], [0.19, K.s2], [0.3, K.idle]], hits: [{ t: 0.055, life: 0.07, ox: 64, oy: -80, hw: 56, hh: 46, dmg: 11, kb: [90, -30], stun: 0.4, pr: -1 }], fx(f, t) { glove(f, 'F', 'flat', t < 0.2 ? 2.1 : 1.2); if (f.at(0.045)) { swipe(f, f.x + 12 * f.facing, f.y - 70, 72, 1.15, -1.0, { w: 19, flat: 0.8 }); Au().play('whoosh', 0.6); copy(f, 'slap', 0.06); } early(f, t); } },
    // both of them, in the chest
    { dur: 0.38, cancel: 0.21, lunge: 150, keys: [[0, K.s3w], [0.08, K.s3w], [0.12, K.s3, E.out], [0.26, K.s3], [0.38, K.idle]], hits: [{ t: 0.11, life: 0.07, ox: 72, oy: -76, hw: 62, hh: 46, dmg: 13, kb: [150, -40], stun: 0.46, both: true, pr: 1 }], fx(f, t) { glove(f, 'both', 'fist', t < 0.11 ? 1 + t * 9 : max(1.2, 2.4 - (t - 0.11) * 4)); if (f.at(0.1)) { Au().play('whoosh', 0.7); rays(f, f.x + f.facing * 84, f.y - 78, 20, 70, 9); copy(f, 'jab', 0.08); } early(f, t); } },
    // and up they go
    { dur: 0.48, cancel: 0.27, lunge: 90, keys: [[0, K.s4w], [0.11, K.s4w], [0.16, K.s4, E.out], [0.34, K.s4], [0.48, K.idle]], hits: [{ t: 0.14, life: 0.09, ox: 54, oy: -98, hw: 64, hh: 92, dmg: 17, kb: [50, -960], launch: true, heavy: true }], fx(f, t) { glove(f, 'F', 'fist', t < 0.14 ? 1.3 + t * 12 : max(1.3, 3.1 - (t - 0.14) * 6)); if (f.at(0.13)) { swipe(f, f.x + 8 * f.facing, f.y - 78, 108, 1.35, -1.75, { w: 28, life: 0.3 }); Au().play('punch', 0.7); Au().play('whoosh', 0.9); f.m.cam.shake(4); } if (t > 0.17) early(f, t); } },
  ];
  const AIRK = [[[0, K.a1w], [0.05, K.a1, E.out], [0.36, K.a1]], [[0, K.a1], [0.05, K.a2, E.out], [0.36, K.a2]], [[0, K.a3w], [0.08, K.a3w], [0.12, K.a3, E.out], [0.36, K.a3]]];
  const AIRH = { t: 0.055, life: 0.07, ox: 54, oy: -56, hw: 70, hh: 70, dmg: 9, kb: [50, -430], stun: 0.4, pr: 1, onHit(tg, res, h) { const f = h.owner; if (res !== 'hit' || (f._mnA || 0) < 2 || !loose(tg)) return; tg.vx = f.facing * 80; if (!f._mnS) { f._mnS = true; spike(f, tg); } else tg.vy = 900; f.m.cam.shake(6); } };
  const air = {
    dur: 0.36, cancel: 0.18, grav: 0.3, keys: AIRK[0], hits: [AIRH],
    fx(f, t) {
      const n = f._mnA || 0, D = f.facing; f.keys(AIRK[n], t, 200); glove(f, n === 2 ? 'both' : 'F', 'flat', n === 2 ? (t < 0.12 ? 1.4 + t * 12 : 2.8) : 2); if (f.at(0.045)) { if (n === 0) swipe(f, f.x + 12 * D, f.y - 62, 76, -2.1, 0.7, { w: 19 }); else if (n === 1) swipe(f, f.x + 10 * D, f.y - 58, 80, 1.5, -1.0, { w: 20 }); else swipe(f, f.x + 8 * D, f.y - 60, 100, -2.4, 1.2, { w: 28, life: 0.3 }); Au().play('whoosh', 0.7); if (n < 2) copy(f, 'slap', 0.05); }
      const o = f.opp, gap = (o.x - f.x) * D; if (gap > 70) f.vx = D * min(300, (gap - 70) * 8); if (f.d.landed && o.state === 'launched') { const up = f.y - o.y; f.vy = up > 40 ? max(-460, -up * 6) : min(f.vy, 24); }
      if (t >= 0.14 && t < 0.34 && f.d.landed) { if (f.buf && f.buf.a === 'atk' && n < 2) { f.buf = null; f._mnA = n + 1; f.startAttack(0); return; } if (cpu(f) && !f.buf && n < 2 && Math.random() < 0.34) { f._mnA = n + 1; f.startAttack(0); return; } if (chain(f, 0.1)) f.atkAir = false; }
    },
  };

  // =====================================================================
  // THE FIVE
  // =====================================================================
  const hang = (f, dt) => { if (!f.onGround) { f.vy = U.damp(f.vy, -10, 12, dt); f.grav = 0.12; f.vx = U.damp(f.vx, 0, 6, dt); } else f.vx = U.damp(f.vx, 0, 12, dt); };
  /** the dog comes from wherever the other hand is, and brings them to him */
  class Dog {
    constructor(f, H) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.dead = false; this.f = f; const c = f.center(); this.back = !!H; this.D = H ? U.sign(f.x - H.x) || -f.facing : f.facing; this.x0 = H ? H.x : c.x; this.x = this.x0 + this.D * 20; this.y = -74; this.t = 0; this.a = 0; this.jaw = 0.25; this.got = null; this.out = 0; this.go = 0; this.H = H; }
    update(dt, m) {
      m = m || this.f.m; const f = this.f, o = f.opp, oc = o.center(); this.t += dt; if (this.out) { this.out += dt; this.a = max(0, 1 - this.out / 0.2); this.jaw = U.damp(this.jaw, 0, 20, dt); if (this.out > 0.2) this.dead = true; return; } this.a = min(1, this.t / 0.1); if (m.phase !== 'fight' || f.hp <= 0) { this.leave(); return; }
      const g = this.got; if (g) { // it's got them
        g.t += dt; this.jaw = 0.16 + 0.1 * sin(this.t * 40); if (o.hp <= 0 || (o.state !== 'launched' && o.state !== 'hurt')) { o._mnDog = null; this.leave(); return; } if (o.hp < g.hp) { o._mnDog = null; this.leave(); return; }
        const D = this.back ? this.D : -this.D, tx = f.x - D * 84, d = (tx - this.x) * D; const v = g.t < 0.16 ? 0 : 860; if (!this.back && g.t >= 0.16) this.face = -1; this.x += D * min(max(0, d), v * dt); this.y = U.damp(this.y, -86, 8, dt); o.x = U.clamp(this.x + (this.face === -1 ? D : this.D) * 62, 24, m.arena.width - 24); o.y = min(-4, this.y + 58 + sin(this.t * 34) * 5); o.vx = o.vy = 0; o.onGround = false; o.plat = null; o.pup.set(PO.launched, 20);
        if (d < 12 || g.t > 1.1) { o._mnDog = null; const gap = (f.x - o.x) * D; o.takeHit({ dmg: 9, kb: [max(0, gap - 70) * 0.9, -760], launch: true, stun: 0.5, unblockable: true, clash: false, element: 'hands', x: o.x - D, kbDir: D, tag: 'dog' }, f, oc.x, oc.y); landed(f); if (f.row) f.row.clap(); puff(f, o.x, o.y - 50, 6, 220); say(this.x, -210, 'GOOD BOY', '#e9e0ff', 24); Au().play('pop', 0.8); this.leave(); } return; }
      const v = 980; this.x += this.D * v * dt; this.go += v * dt; this.jaw = U.damp(this.jaw, abs(oc.x - this.x) < 190 ? 1 : 0.3, 18, dt); this.y = U.damp(this.y, abs(oc.x - this.x) < 260 && o.hp > 0 ? U.clamp(oc.y, -250, -58) : -74, 10, dt);
      if (o.hp > 0 && !(o.kv && o.kv.hide) && abs(this.x + this.D * 60 - oc.x) < 50 && abs(this.y - oc.y) < 92) { const r = o.takeHit({ dmg: 15, kb: loose(o) ? [20, -200] : [120, -40], launch: loose(o), stun: 0.6, clash: false, element: 'hands', x: this.x, kbDir: this.D, tag: 'dog' }, f, oc.x, oc.y); if (r === 'hit') { landed(f); if (f.row && this.back) f.row.touch(true); Au().play('crunch', 0.9); m.hitstop = max(m.hitstop, 0.07); m.cam.shake(6); if (loose(o)) { this.got = { t: 0, hp: o.hp }; o._mnDog = this; this.x = oc.x - this.D * 60; } else this.leave(); } else { if (r) Au().play('clang', 0.5); this.leave(); } return; }
      if (this.go > 760 || this.x < -60 || this.x > m.arena.width + 60) this.leave();
    }
    leave() { if (!this.out) { this.out = 0.0001; if (this.f.opp && this.f.opp._mnDog === this) this.f.opp._mnDog = null; } }
    draw(ctx) {
      const f = this.f, B = pal(f), D = this.face === -1 ? -this.D : this.D, x0 = this.back ? (other(f) ? other(f).x : this.x0) : f.x; ctx.save(); ctx.globalAlpha = this.a; ctx.lineCap = 'round'; const bx = this.x - D * 40, by = this.y + 10, mx = (x0 + bx) / 2, my = max(by, -60) + 34; for (const [w, col] of [[66, B.dog[1]], [56, B.dog[0]]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, -66); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); } ctx.translate(this.x, this.y); ctx.scale(D * 0.98, 0.98); ctx.rotate(-0.05 + 0.05 * sin(this.t * 16)); hound(ctx, this.jaw, this.t, B.dog[0], B.dog[1], B.dog[2]); ctx.restore();
    }
  }
  /** his eyes light it, and this is where the light goes */
  const lamp = (f, life) => f.m.addEnt(new Bit(f, { layer: 'back', life, draw(ctx, t, k) { const P2 = A.eyePts(f.pup.J), e = P2[0], B = pal(f), D = f.facing, g = ctx.createLinearGradient(e.x, 0, e.x + D * 520, 0); g.addColorStop(0, `rgba(${B.rgb},0.5)`); g.addColorStop(1, `rgba(${B.rgb},0)`); ctx.globalAlpha = min(1, t / 0.06) * (1 - E.in(k)); ctx.fillStyle = g; A.path(ctx, [[e.x, e.y - 6], [e.x + D * 520, e.y - 150], [e.x + D * 520, 4], [e.x, e.y + 6]]); ctx.fill(); } }));

  /** the two of them, as big as they need to be, one each side. n: how many clapped */
  function bigClap(f, x, y, n, T) {
    const B = pal(f), S = 0.8 + n * 0.085, full = n >= FULL, life = T + 0.42;
    f.m.addEnt(new Bit(f, { life, draw(ctx, t) { const u = t < T ? 0 : 1, z = t > life - 0.12 ? (life - t) / 0.12 : 1, open = t < T - 0.06 ? 1 - 0.1 * sin(t * 30) : t < T ? 1 - E.in((t - T + 0.06) / 0.06) : max(0, t - T - 0.17) * 2.4; for (const d of [-1, 1]) hand(ctx, x + d * (19 * S + (110 + n * 9) * open), y + 6 * S, d * (0.1 + 0.5 * open), max(0.02, S * z * (t < T ? E.out(min(1, t / 0.08)) : 1)), 'side', B, { side: -d, lw: 4.4, shake: u && t < T + 0.14 ? 4 : 0 }); } }));
    if (full) { const im = seat(B, 0.12); f.m.addEnt(new Bit(f, { layer: 'back', life: T + 1.1, draw(ctx, t, k) { const u = E.out(min(1, t / 0.2)), g = k > 0.78 ? (1 - k) / 0.22 : 1; ctx.globalAlpha = g; for (let r = 0; r < 2; r++) for (let i = -7; i <= 7; i++) pair(ctx, im, x + (i + r * 0.5) * 82, -130 - r * 92 + (1 - u) * 190 + abs(i) * 7, 0.42 - r * 0.06, t < T ? 1 : 0.5 + 0.5 * sin((t - T) * 34 + i * 0.5 + r)); } })); }
  }

  const abilities = [
    {
      id: 'other', name: 'Over There', cd: 2.2, quiet: false, icon: ICON.other, ai: { gb: false, range: [70, 420], w: 1.3, poke: true },
      desc: 'Sends one hand off. It punches them on the way, waits behind them, and copies his blows from that side. Knock them into it and it slaps them back. Press again and it comes home with them in it.',
      start(f) { const d = f.d, H = f.oh; d.back = H && H.mode === 'out'; d.T = readyT(f, 0.06, 0.15); f.vx *= 0.4; },
      update(f, t, dt) {
        const d = f.d, H = f.oh; hang(f, dt); f.pose(t < d.T ? K.send0 : d.back ? K.call : K.send1, 44); if (!d.did && !d.back) glove(f, 'B', 'fist', 1 + t * 9); if (t >= d.T && !d.did) { d.did = true; if (H) { if (d.back) { if (H.mode === 'out') H.call(); } else if (H.mode === 'home') { H.send(); f.cds[OTHER] = 0.14; } else f.cds[OTHER] = 0.3; } } if (d.did && chain(f, d.T + 0.07)) return false; return t > d.T + 0.24;
      },
    },
    {
      id: 'flick', name: 'Flick', cd: 2.6, icon: ICON.flick, ai: { gb: false, range: [90, 820], w: 1, poke: true },
      desc: 'Up close he flicks them off the end of a finger, flat across the floor. Further off it\'s a star, and the other hand will flick it back if it gets that far.',
      start(f) { f.d.T = readyT(f, 0.09, 0.15); f.vx *= 0.3; },
      update(f, t, dt, m) {
        const d = f.d, D = f.facing, B = pal(f); hang(f, dt); f.pose(t < d.T ? K.fk0 : K.fk1, 46); glove(f, 'F', t < d.T ? 'flick0' : 'flick1', t < d.T ? 1.5 + t * 14 : max(1.3, 2.9 - (t - d.T) * 7));
        if (t >= d.T && !d.did) {
          d.did = true; const o = f.opp, J = f.pup.J, gap = (o.x - f.x) * D, x = f.x + D * 70, y = f.y - 84; Au().play('snap', 0.9); rays(f, x + D * 10, y, 14, 56, 8); if (gap > -20 && gap < 138 && abs(o.y - f.y) < 130) f.hitbox({ ox: 74, oy: -76, hw: 72, hh: 74, dmg: 15, kb: [980, -190], launch: true, heavy: true, tag: 'flick', pr: 1 });
          else {
            const H = other(f), oc = o.center(), aim = U.clamp(atan2(oc.y - (J.hF.y - 4), max(80, abs(oc.x - J.hF.x))), -0.6, 0.35);
            f.proj({ x: J.hF.x + D * 26, y: J.hF.y - 4, vx: D * 1350 * cos(aim), vy: 1350 * sin(aim), r: 18, life: 0.75, dmg: 13, kb: [140, o.onGround ? -60 : -380], stun: 0.46, rot: 0, raw: true, tag: 'star', groundDie: false, onUpdate(p, pdt) {
              p.rot += pdt * 14; if (p.y > -14) p.y = -14; if (Math.random() < pdt * 30) puff(f, p.x, p.y, 1, 40); const h = other(f); if (h && h.mode === 'out' && !p.ret && abs(p.x - h.x) < 42 && abs(p.y - h.y) < 190) { p.ret = true; const c = f.opp.center(), a = atan2(c.y - h.y, c.x - h.x); h.y = p.y; p.vx = cos(a) * 1500; p.vy = sin(a) * 1500; p.t = 0; p.hit.clear(); p.dmg = 17; p.kb = [150, -420]; h.sh = 6; h.act = { k: 'slap', t: 0.09, did: true }; print(f, h.x, h.y, h.rot, 0.5, { side: h.S }); Au().play('snap', 1); }
            }, render(ctx, p) { star(ctx, p.x, p.y, p.r * 1.25, p.rot, B); }, onDie(p, mm, why) { if (why !== 'expire') puff(f, p.x, p.y, 6, 180); } }); void H;
          }
        }
        if (d.did && chain(f, d.T + 0.07)) return false; return t > d.T + 0.26;
      },
    },
    {
      id: 'five', name: 'High Five', cd: 4.6, quiet: true, icon: ICON.five, ai: { gb: false, range: [0, 125], w: 1 },
      desc: 'Up high: slaps them into the air. Press again for down low: slaps them into the floor so they bounce. Press again for too slow: he isn\'t there any more, and the back of his hand is.',
      start(f) { const d = f.d, q = f.five; d.n = q ? q.n + 1 : 0; f.m.callout(f, ['High Five', 'Down Low', 'Too Slow'][d.n]); d.T = d.n ? 0.08 : readyT(f, 0.09, 0.19); f.vx = d.n ? f.vx * 0.3 : f.onGround ? f.facing * 190 : f.vx * 0.4; if (d.n === 2) { f.inv = max(f.inv, 0.24); f.five = null; f.cds[FIVE] = 4.6; } else f.five = { n: d.n, t: 1.5 }; },
      update(f, t, dt, m) {
        const d = f.d, D = f.facing, o = f.opp; hang(f, dt);
        if (d.n === 0) { f.pose(t < d.T ? K.hf0 : K.hf1, 46); glove(f, 'F', 'open', t < d.T ? 1.6 + t * 14 : max(1.3, 3.3 - (t - d.T) * 5)); if (t >= d.T && !d.did) { d.did = true; f.cds[FIVE] = 0.16; f.hitbox({ ox: 54, oy: -104, hw: 76, hh: 104, life: 0.08, dmg: 15, kb: [40, -1000], launch: true, heavy: true, tag: 'five', pr: 0 }); swipe(f, f.x + 6 * D, f.y - 74, 112, 1.3, -1.6, { w: 30, life: 0.3 }); Au().play('whoosh', 0.9); m.cam.shake(4); } }
        else if (d.n === 1) { // whichever hand's nearer the top of them
          f.pose(t < d.T ? K.lo0 : K.lo1, 48); glove(f, 'F', 'flat', t < d.T ? 2.2 : max(1.3, 3.2 - (t - d.T) * 6)); if (t >= d.T && !d.did) { d.did = true; f.cds[FIVE] = 0.16; const H = other(f); if (H && H.mode === 'out' && live(o) && abs(o.x - H.x) < 330) { H.act = null; H.copy('down', 0); landed(f); } else { f.hitbox({ ox: 60, oy: -84, hw: 82, hh: 130, life: 0.08, dmg: 14, kb: [30, 1500], launch: true, heavy: true, tag: 'low', pr: 2, onHit(tg, r) { if (r === 'hit' && loose(tg)) spike(f, tg); } }); swipe(f, f.x + 8 * D, f.y - 76, 106, -1.9, 1.1, { w: 30, life: 0.3 }); } Au().play('whoosh', 0.9); } }
        else { // off he goes: under them, and out the other side
          if (!d.set) { d.set = true; d.x0 = f.x; const near = abs(o.x - f.x) < 420; d.x1 = near ? U.clamp(o.x + (U.sign(o.x - f.x) || D) * 86, 40, m.arena.width - 40) : f.x + D * 120; f.passThrough = true; f.ghost(0.2); puff(f, f.x, f.y - 60, 6, 160); } const u = E.out(min(1, t / 0.1)); if (t < 0.12) { f.x = U.lerp(d.x0, d.x1, u); f.pose(K.slow, 50); glove(f, 'F', 'open', 1.2); } else if (!d.did) { d.did = true; f.passThrough = false; f.facing = U.sign(o.x - f.x) || -D; const q = f.facing; f.pup.snap(K.s2w); hitAt(f, f.x + q * 64, min(-50, abs(o.y - f.y) < 260 ? o.y - 50 : f.y - 70), 92, 100, { dmg: 20, kb: [760, -430], launch: true, heavy: true, kbDir: q, tag: 'slow', pr: 1 }); swipe(f, f.x + 10 * q, f.y - 78, 104, 1.9, -1.2, { D: q, w: 32, life: 0.32 }); Au().play('whoosh', 1); m.cam.shake(7); } else { f.pose(t < 0.34 ? K.s2 : K.slow, t < 0.34 ? 50 : 16); glove(f, 'F', t < 0.34 ? 'flat' : 'open', t < 0.34 ? 3 : 1.1); }
        }
        if (d.did && chain(f, (d.n === 2 ? 0.2 : d.T) + 0.09)) return false; return t > (d.n === 2 ? 0.48 : d.T + 0.3);
      },
      cancel(f) { f.passThrough = false; },
    },
    {
      id: 'dog', name: 'Shadow Dog', cd: 6.4, icon: ICON.dog, ai: { gb: false, range: [110, 620], w: 1, poke: true },
      desc: 'His eyes light up, his hands make a dog, and the shadow of it runs out, takes hold of them and brings them back. If the other hand\'s out, it comes from there.',
      start(f) { f.d.T = readyT(f, 0.13, 0.26); f.vx *= 0.2; Au().play('charge', 0.3); },
      update(f, t, dt, m) {
        const d = f.d, H = other(f); hang(f, dt); f.pose(t < d.T ? K.dog0 : K.dog, 34); f.pup.fx.glow = min(1, t / 0.08); glove(f, 'F', 'two', 1.5); if (!H) glove(f, 'B', 'flat', 1.4); if (f.at(0.03)) lamp(f, d.T + 0.34); if (t >= d.T && !d.did) { d.did = true; m.addEnt(new Dog(f, H && H.mode === 'out' ? H : null)); if (H && H.mode === 'out') { H.sh = 5; } Au().play('rumble', 0.6); Au().play('whoosh', 0.7); } if (d.did && chain(f, d.T + 0.12)) return false; return t > d.T + 0.3;
      },
    },
    {
      id: 'clap', name: 'Clap', cd: 3.4, icon: ICON.clap, ai: { gb: true, range: [0, 230], w: 0.6, cond: (f) => !!(f.row && f.row.n >= 3) },
      desc: 'Both hands, as big as they\'ll go, with them in the middle. It breaks guards, and it\'s worth however many are clapping in the front row. All eight and every other move comes back.',
      start(f) { const d = f.d; d.T = readyT(f, 0.13, 0.27); d.n = f.row ? f.row.n : 0; f.vx *= 0.2; const o = f.opp, D = f.facing, gap = (o.x - f.x) * D, H = other(f), R = H ? 340 : 230; d.x = U.clamp(gap > -30 && gap < R ? o.x : f.x + D * 130, 30, f.m.arena.width - 30); d.y = min(-66, (gap > -30 && gap < R ? o.y : f.y) - 62); if (H) H.home(true); bigClap(f, d.x, d.y, d.n, d.T); Au().play('whoosh', 0.6); },
      update(f, t, dt, m) {
        const d = f.d, n = d.n, full = n >= FULL; hang(f, dt); f.armor = t < d.T ? 1 : 0; f.pose(t < d.T ? K.clap0 : K.clap1, t < d.T ? 30 : 54); f.pup.fx.gF = f.pup.fx.gB = 0; glove(f, 'both', 'open', 0); if (t < d.T && live(f.opp)) { const o = f.opp; if (abs(o.x - d.x) < 130) { o.vx = (d.x - o.x) * 6; if (!o.onGround) o.vy = min(o.vy, 30); } }
        if (t >= d.T && !d.did) {
          d.did = true; if (f.row) f.row.take(); hitAt(f, d.x, d.y, 84 + n * 4, 92 + n * 5, { dmg: round(12 + n * 4 + (full ? 12 : 0)), kb: full ? [60, -1060] : [90 + n * 14, -520 - n * 50], launch: true, heavy: true, guardBreak: true, tag: 'clap', life: 0.09, kbDir: f.facing }); rays(f, d.x, d.y - 30, 30 + n * 5, 130 + n * 22, 12 + n); FX.ring(d.x, d.y, { r0: 20, r1: 120 + n * 20, life: 0.3, color: pal(f).rgb, w: 7 }); puff(f, d.x, d.y, 6 + n, 260 + n * 30); Au().play('palm', 1.2); if (n > 3) Au().play('boom', 0.25 + n * 0.06); m.cam.shake(5 + n * 1.3); m.hitstop = max(m.hitstop, 0.05 + n * 0.006); FX.dust(d.x, 0, 6 + n);
          say(d.x, max(-350, d.y - 130 - n * 7), full ? 'STANDING OVATION' : n ? `CLAP ×${n}` : 'CLAP', full ? '#ffe28a' : '#ffffff', full ? 48 : 28 + n * 1.6); if (full) { Au().play('cheer', 0.9); Au().play('applause', 1); bouquet(f, d.x, -330, 34, 420, { w: 260, life: 1.9 }); for (let i = 0; i < 4; i++) f.cds[i] = 0; f.five = null; }
        }
        if (d.did && chain(f, d.T + 0.12)) return false; return t > d.T + 0.36;
      },
      cancel(f) { f.pup.fx.gHold = 0; },
    },
  ];

  // =====================================================================
  // STANDING OVATION: everybody he ever clapped for
  // =====================================================================
  /** when they all come down together. It gets quicker */
  const CL = [1.5, 1.95, 2.33, 2.65, 2.92, 3.14, 3.33, 3.49, 3.62, 3.73], BIG = 4.72;
  const ultimate = {
    name: 'A Big Hand', kanji: '満場', icon: ICON.hall,
    desc: 'The lights go down and the house is full: rows and rows of hands, and nothing on the ends of them. They clap, and they clap faster, and then the two that matter come in from the wings. The front row counts here too. Once per match, at 50% HP or lower.',
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width, D = U.sign(o.x - f.x) || f.facing; for (const e of m.ents) if (e instanceof Dog && e.f === f) e.leave(); if (f.oh) f.oh.home(true); const n = f.row ? f.row.take() : 0; o.setState('ultVictim', true); o.vx = o.vy = 0; f.facing = D; const on = () => m.cine === c;
      const d = (c.d = { D, n, cx: U.clamp((o.x + f.x) / 2, 470, W - 470), a: 0, up: 0, spot: { x: o.x, a: 0 }, eyes: { s: 1.05, a: 0, blink: 1, lx: 0, ly: 0.5 }, g: 620, ga: 0, gs: 1.75, open: () => 1, noHUD: true }); d.ox = d.cx + D * 110;
      d.open = (i, h) => { const t = c.t; if (t < 1.3) return 0.75 + 0.1 * sin(t * 9 + h * 9); if (d.fin) return max(0, 0.45 + 0.45 * sin(t * 30 + h * 7)); if (t > CL[CL.length - 1] + 0.12) return U.lerp(0.1, 1, E.out(U.clamp((t - 3.86) / 0.4, 0, 1))); const late = (h - 0.5) * 0.16 * U.clamp((2.9 - t) / 1.4, 0.1, 1), q = t - late; let a = 9, b = 9; for (const s of CL) { if (s <= q) a = q - s; else { b = s - q; break; } } return U.clamp(min(a * 7, b * 9), 0, 1); };
      m.addEnt(new A.Hall(f, d, on)); m.addEnt(new Bit(f, { life: 1e9, step() { if (!on()) this.dead = true; }, draw(ctx) { if (d.ga <= 0.01) return; const B = pal(f); for (const s of [-1, 1]) hand(ctx, d.ox + s * (34 + d.g), -72 + d.g * 0.05, s * min(0.5, d.g / 620), d.gs, 'side', B, { side: -s, a: d.ga, lw: 7, shake: d.gsh || 0 }); } })); Au().play('clack', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.D, was = d.pt || 0, at = (x) => was < x && t >= x; d.pt = t; f.vx = f.vy = o.vx = o.vy = 0; f.y = U.damp(f.y, 0, 14, dt); f.onGround = f.y > -2; f.facing = D; const fx = d.cx - D * 330; d.gsh = max(0, (d.gsh || 0) - dt * 40);
      if (!d.fin) { d.a = U.clamp(t / 0.35, 0, 1); d.up = U.clamp((t - 0.45) / 0.9, 0, 1); d.spot.a = t > 0.5 ? 1 : 0; d.spot.x = o.x; f.x = U.damp(f.x, fx, 7, dt); o.x = U.damp(o.x, d.ox, 7, dt); if (t < BIG) { o.y = U.damp(o.y, 0, 12, dt); o.facing = -D; } }
      if (at(0.5)) { Au().play('clack', 1.3); say(fx, -215, 'BIG HAND, EVERYBODY!', '#e9e0ff', 32); } if (at(0.7)) Au().play('rumble', 0.5);
      if (t < 1.35) { f.pose(t < 0.45 ? K.idle : K.victory, 12); glove(f, 'both', 'open', 1 + min(0.7, t)); o.pup.set(t < 0.6 ? PO.hurt : K.look, 9); m.focus = { x: d.cx, y: -225, z: 0.9, k: 4 }; return false; }
      if (t < 3.9) { // every one of them's a blow
        for (const [i, s] of CL.entries()) if (at(s)) { Au().play('palm', 0.7 + i * 0.06); d.w = 1; m.cam.shake(2 + i * 0.8); if (i % 2 === 1) m.ultHit(c, 7, { stop: 0.02, shake: 3 + i, sfx: 'palm', power: 0.5 }); for (const q of [-1, 1]) print(f, o.x + q * 44, -74, q * -PI / 2, 0.42 + i * 0.03, { side: q, life: 0.18 }); } const i = CL.findIndex((s) => s > t); o.pup.set(t > 3.8 ? K.look : (i < 0 ? 0 : i) % 2 ? PO.hurt : PO.hurt2 || PO.hurt, 26); const q = CL.some((s) => t >= s && t < s + 0.09); f.pose(q ? K.clap1 : K.clapA, 40); glove(f, 'both', 'flat', 1.5); m.focus = { x: d.cx + D * 20, y: -215, z: 0.94 + (t - 1.35) * 0.05, k: 3 }; return false; }
      if (t < BIG) { // not a sound
        const u = E.out(U.clamp((t - 3.95) / 0.4, 0, 1)); d.ga = U.clamp((t - 3.95) / 0.2, 0, 1); d.g = t < BIG - 0.09 ? U.lerp(700, 265, u) : U.lerp(265, 0, E.in((t - BIG + 0.09) / 0.09)); d.eyes.a = U.clamp((t - 3.95) / 0.25, 0, 1); d.eyes.blink = 1 - U.clamp((t - 4.1) / 0.16, 0, 1); d.eyes.lx = U.clamp((o.x - d.cx) / 300, -1, 1); if (at(4.0)) Au().play('rumble', 0.9); if (at(4.3)) say(o.x, -182, '...', '#ffffff', 40); o.pup.set(K.look, 10); f.pose(t < BIG - 0.08 ? K.clap0 : K.clap1, t < BIG - 0.08 ? 12 : 60); glove(f, 'both', 'open', 2); m.focus = { x: d.ox - D * 40, y: -225, z: 0.9, k: 4 }; return false; }
      if (t < BIG + 0.62) { d.g = 0; d.ga = 1; d.eyes.a = 1; d.eyes.gloat = 1; if (at(BIG)) { m.ultHit(c, 40, { stop: 0.13, shake: 24, sfx: 'heavy', power: 2 }); Au().play('palm', 1.5); Au().play('boom', 1); d.gsh = 16; rays(f, o.x, -130, 70, 420, 22, { life: 0.4 }); FX.ring(o.x, -110, { r0: 30, r1: 420, life: 0.45, color: pal(f).rgb, w: 12 }); puff(f, o.x, -110, 22, 620); FX.dust(o.x, 0, 20); o.kv = { mn: 1, hide: true, noShadow: true }; } f.pose(K.clap1, 20); glove(f, 'both', 'flat', 1.8); m.focus = { x: d.ox - D * 20, y: -210, z: 0.98, k: 5 }; return false; }
      if (!d.fin) { d.fin = t; o.kv = null; o.x = d.ox; o.y = -70; o.onGround = false; Au().play('cheer', 1.2); Au().play('applause', 1.2); bouquet(f, d.cx, -520, 70, 520, { w: 620, h: 60, life: 2.6, rose: 4 }); if (d.n) say(o.x, -320, `+${d.n * 3}`, '#ffe28a', 40); m.ultFinish(c, 72 + d.n * 3, D * 360, -860); }
      const u = t - d.fin; d.g = U.damp(d.g, 560, 7, dt); d.ga = max(0, 1 - u / 0.35); d.spot.x = U.damp(d.spot.x, f.x, 7, dt); d.eyes.gloat = 1; d.a = max(0, 1 - max(0, u - 0.95) / 0.4); f.pose(u < 0.75 ? K.bow : K.wave, 9); glove(f, 'both', 'open', 1.2); m.focus = { x: (f.x + o.x) / 2, y: -190, z: 0.9, k: 4 }; return u > 1.35;
    },
  };

  // =====================================================================
  // THE CPU: send it round the back, and then keep them in the middle
  // =====================================================================
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = abs(c.dy || 0), H = other(f), n = f.row ? f.row.n : 0, go = (i) => { ai.press('ab', i); return true; };
    if (c.threat) return false; if (f.five && f.cds[FIVE] <= 0 && dist < 200 && live(o) && r < 0.12) return go(FIVE);
    if (!H && dist < 430 && ai.ok(OTHER) && r < 0.16) return go(OTHER); if (o.state === 'block' && dist < 300 && H && H.mode === 'out' && f.cds[OTHER] <= 0 && r < 0.3) return go(OTHER); if (o.state === 'block' && dist < 210 && ai.ok(CLAP) && r < 0.3) return go(CLAP);
    if (n >= FULL && dist < 215 && dy < 140 && ai.ok(CLAP) && r < 0.4) return go(CLAP); if (n >= 5 && dist < 200 && ai.ok(CLAP) && r < 0.06) return go(CLAP);
    if (dist < 120 && dy < 90 && f.onGround && ai.ok(FIVE) && r < 0.08) return go(FIVE); if (dist > 130 && dist < 600 && dy < 150 && ai.ok(DOG) && r < 0.08) return go(DOG); if (dist > 200 && dist < 800 && dy < 220 && ai.ok(FLICK) && r < 0.09) return go(FLICK); if (dist < 120 && H && ai.ok(FLICK) && r < 0.08) return go(FLICK);
    return false;
  }

  // =====================================================================
  // HIM
  // =====================================================================
  const introKeys = [[0, K.clapA], [0.16, K.clapB], [0.32, K.clapA], [0.48, K.clapB], [0.64, K.clapA], [0.9, K.look, E.out], [1.45, K.look], [1.62, K.wave, E.out], [1.9, K.idle, E.out]];
  const MANO = {
    id: 'mano', name: 'MANO', title: 'The Borrowed Hands', kanji: '手', element: 'hands', elementRGB: V_RGB, ghostColor: 'rgb(150,120,255)', trailRGB: '214,200,255',
    bio: 'He sat in the front row of every tournament and clapped for everybody, winners and losers alike. When THE BEARER fell, its gloves drifted down out of the Hollow and fitted themselves onto the only hands still applauding. Its eyes came too. One of them stays on him. The other one goes where it likes, and wherever that is, it\'s still trying to clap.',
    unlock: { hint: 'Beat THE BEARER in a boss battle. Its gloves have to go somewhere.', tease: 'A pair of gloves drifts down out of the Hollow...', boss: 'bearer', when: () => false },
    style: { color: BODY, colorBack: BODY_B, glowRGB: V_RGB, width: 5.2 }, colors: { main: '#6a4fd6', light: '#ebe4ff', dark: '#271c5e' },
    stats: { hp: 1180, speed: 560, jump: 1100 }, dash: { speed: 1420, dur: 0.17, cd: 0.5, air: 1 }, ai: { range: [60, 135], abilityRate: 1.2, retreat: 0.1, dashRate: 1.3, aa: 2, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory, runArms: [0.9, 1.3, -0.6, 1.3] },
    combo, air, abilities, ultimate, K,
    decor: { mid(ctx, pup, J, alpha) { worn(ctx, pup, J, alpha, false); }, hair: A.eyes, front(ctx, pup, J, alpha) { worn(ctx, pup, J, alpha, true); } },
    onDealHit(f, o, h) {
      if (f.combo >= 20 && f.state !== 'ult' && loose(o)) { h.kb = [f.combo >= 24 ? 900 : 560, -260]; h.launch = true; } // a long one always ends: they're sent off
      if (h.chip || !h.dmg || h.tag === 'hand' || h.tag === 'pat' || h.tag === 'out' || h.tag === 'pull' || h.tag === 'dog') return; landed(f); if (h.pr !== undefined) { const q = o.center(), D = f.facing; print(f, q.x - D * 8, q.y, h.pr === 0 ? 0 : h.pr === 2 ? PI : D * PI / 2, h.heavy ? 0.58 : 0.36, { side: D * (h.pr || 1), pose: h.both ? 'fist' : 'open' }); } if (!f.row || h.tag === 'clap') return; if (h.both && !other(f)) f.row.clap(); else f.row.touch(false);
    },
    ambient(f, dt) {
      const X = f.pup.fx, st = f.state, m = f.m; if (X.gHold > 0) X.gHold -= dt; else { X.gpF = X.gpB = st === 'idle' || st === 'walk' || st === 'run' || st === 'attack' || st === 'dash' ? 'fist' : 'open'; X.gkF = X.gkB = st === 'block' || st === 'blockstun' ? 1.8 : 1.05; } const H = other(f);
      X.gF = U.damp(X.gF === undefined ? 1 : X.gF, X.gkF === undefined ? 1 : X.gkF, X.gkF === 0 ? 60 : 22, dt); X.gB = H ? 0 : U.damp(X.gB === undefined ? 1 : X.gB, X.gkB === undefined ? 1 : X.gkB, 22, dt); if (st !== 'ability' && st !== 'ult') X.glow = U.damp(X.glow || 0, 0, 8, dt);
      // his eyes: on them, and they wobble when he moves
      const o = f.opp, J = f.pup.J, tx = o ? U.clamp(((o.x - f.x) * f.facing) / 300, -1, 1) * 0.6 : 0, ty = o ? U.clamp((o.y - f.y) / -300, -1, 1) : 0, hx = J.head.x, hy = J.head.y, q = max(dt, 1e-3), vx = X.hx === undefined ? 0 : (hx - X.hx) / q, vy = X.hy === undefined ? 0 : (hy - X.hy) / q; X.hx = hx; X.hy = hy;
      X.evx = (X.evx || 0) + ((tx - (X.ex || 0)) * 120 - (X.evx || 0) * 9 - vx * f.facing * 0.02) * dt; X.evy = (X.evy || 0) + ((ty - (X.ey || 0)) * 120 - (X.evy || 0) * 9 + vy * 0.02) * dt; X.ex = U.clamp((X.ex || 0) + X.evx * dt, -1.2, 1.2); X.ey = U.clamp((X.ey || 0) + X.evy * dt, -1.2, 1.2); X.eyeMode = st === 'down' || st === 'ko' || st === 'launched' || st === 'frozen' ? 'dizzy' : st === 'hurt' ? 'wince' : st === 'victory' ? 'shut' : f.row && f.row.n >= FULL ? 'wide' : '';
      if (!m || !f.maxHp) return;
      if (!f.oh || f.oh.dead || f.oh.m !== m || m.ents.indexOf(f.oh) < 0) { f.oh = f.row = null; if (m.phase === 'fight' && o) { f.oh = m.addEnt(new Other(f)); f.row = m.addEnt(new Row(f)); if (f.oh) f.oh.m = m; } }
      if (st !== 'attack') f._mnA = 0; if (o) { spring(f, o); if (!live(o)) f._mnS = false; } if (f.five && st !== 'ability') { f.five.t -= dt; if (f.five.t <= 0) { f.five = null; f.cds[FIVE] = max(f.cds[FIVE], 3.2); } }
      f.dmgMult = f === m.player ? 1.2 : SL.vsHuman(f) ? 0.88 : 0.93; if (st === 'idle' && f.pup.pose[10]) f.pup.pose[10] = 0;
    },
    dashFx(f) { puff(f, f.x, f.y - 30, 3, 90); }, jumpFx(f) { puff(f, f.x, f.y - 4, 2, 60); },
    intro(f, tmp, t) {
      // clapping; and one of them doesn't stop when he does
      SL.samplePose(introKeys, t, tmp); glove(f, 'both', 'flat', 1.2); const q = floor(t / 0.16); if (t < 0.72 && q !== f._cl) { f._cl = q; if (q % 2 === 0) { Au().play('palm', 0.4); A.stars(f.x + f.facing * 30, f.y - 84, 2, 90); } } if (t > 0.9 && t < 1.6) { glove(f, 'F', 'open', 1.2); glove(f, 'B', t % 0.24 < 0.12 ? 'two' : 'open', 1.5); } else if (t >= 1.6) { glove(f, 'F', 'open', 1.7); } if (f.at(1.62)) say(f.x, f.y - 170, 'Big hand, everybody!', '#e9e0ff', 24);
    },
    victory(f, tmp, t) {
      // claps for everybody. Then it's pointed out to him who won
      const c = t < 1.7, u = floor(t * 7); SL.copyPose(tmp, c ? (u % 2 ? K.clapA : K.clapB) : t < 2.5 ? K.look : t < 4 ? K.victory : floor(t * 7) % 2 ? K.clapA : K.clapB); glove(f, 'both', t > 2.5 && t < 4 ? 'open' : 'flat', t > 2.5 && t < 4 ? 1.7 : 1.25); if (t > 1.7 && t < 2.5) glove(f, 'B', 'point', 1.7); if ((c || t > 4) && u !== f._cl) { f._cl = u; if (u % 2) Au().play('palm', 0.3); } if (!f.m) return; if (f.at(2.5)) { Au().play('applause', 0.8); bouquet(f, f.x, f.y - 300, 26, 380, { w: 170, life: 2.4 }); }
    },
  };

  SL.Roster.push(MANO);
  SL.ManoKit = Object.assign({}, A, { K, glove, V_RGB, V_HEX, PINK_RGB, BODY, BODY_B, GS, Other, Row, Dog, drawStar(ctx, x, y, r, rot, a) { star(ctx, x, y, r, rot, A.HOUSE, a); } });
})();
