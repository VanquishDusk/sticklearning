/* Stick Legends — OVERHAUL, part 3b: the CPU fighters use all of it too.

   They have a RUSH meter of their own, filled and spent by the same rules as yours: they rush after somebody they've sent
   flying, and break out of a string that's gone on too long. They parry, they dodge through blows, they wind up smashes
   against a guard, dive, and swing out of a dash. And they know it when they see it: they get out from under a dive, don't
   stand in front of a smash, and go round a guard that keeps parrying them.
   How much of that they do, and how well, depends on the level. The bosses who fight by their own rules are left alone. */
(function () {
  'use strict';
  const SL = window.SL, OV = SL.OV;
  if (!OV || !OV.begin || !OV.choice) return;
  const U = SL.U, FX = SL.FX, A = SL.AIController.prototype;

  /* parry: a clean blow they could see coming. dodge: turning a dash through one into a perfect dodge. dash, dive, smash,
     rush: how fond they are of each. burst: do they break out of this string at all, and hits: how long it has to be.
     fill: how fast the meter fills, next to yours. read: seeing your smash or dive for what it is. habit: noticing the
     same move over and over. bait: letting go of a string because you've a burst ready */
  const SMARTS = {
    easy: { parry: 0, dodge: 0.12, dash: 0.08, dive: 0.12, smash: 0.12, rush: 0.12, burst: 0.35, hits: 10, fill: 0.6, read: 0.3, habit: 0, bait: 0 },
    normal: { parry: 0.07, dodge: 0.3, dash: 0.2, dive: 0.3, smash: 0.3, rush: 0.35, burst: 0.65, hits: 7, fill: 0.85, read: 0.6, habit: 0.6, bait: 0.08 },
    hard: { parry: 0.13, dodge: 0.45, dash: 0.34, dive: 0.45, smash: 0.42, rush: 0.6, burst: 0.9, hits: 5, fill: 1, read: 0.8, habit: 1, bait: 0.2 },
    champion: { parry: 0.17, dodge: 0.5, dash: 0.36, dive: 0.5, smash: 0.45, rush: 0.7, burst: 0, hits: 99, fill: 1, read: 0.9, habit: 0, bait: 0.25 },
  };
  const smarts = (f) => SMARTS[f.champ ? 'champion' : OV.level(f)] || SMARTS.normal;
  OV.smarts = smarts;
  /** a CPU fighter who plays by these rules */
  OV.smart = (f) => !!f && !!f.m && OV.live(f.m) && f !== f.m.player && !f.def.boss && !f.noStag && f.ctrl instanceof SL.AIController;

  const say = (f, s, col) => FX.text(f.x, f.y - 165, s, col || f.def.colors.main, 26);
  const roll = (p) => Math.random() < p;
  /** the meter's as much for getting out of trouble as for making it: hurt, they save it */
  const spare = (f, S) => S.meter >= 100 && (S.meter >= 300 || f.hp > f.maxHp * 0.6 || f.m.crowd || !!f.champ);

  // ---------------- the parry: called as a blow is about to land ----------------
  OV.cpuParry = function (f, h, src) {
    const S = OV.st(f), K = smarts(f);
    if (S.parryCd > 0 || h.unblockable || f.blind > 0 || f.sealed > 0 || f.daze > 0) return false;
    // they have to have been able to see it
    const seen = h.kind === 'proj' ? h.t > 0.22 : (src.state === 'attack' || src.state === 'ability') && src.st > 0.07;
    if (!seen || !roll(K.parry + (S.seen ? 0.03 * K.habit * Math.max(0, (S.seen[S.key] || 0) - 2) : 0))) return false;
    S.parryCd = U.rand(4, 7); return true;
  };

  // ---------------- every frame ----------------
  OV.before.push(function (f, S, dt) {
    if (!OV.smart(f)) return;
    const m = f.m, C = f.ctrl, o = f.opp, K = smarts(f);
    for (const k of ['parryCd', 'smashCd', 'diveCd', 'strikeCd', 'rushCd']) if (S[k] > 0) S[k] -= dt;
    S.wary = Math.max(0, (S.wary || 0) - dt * 0.09);
    if (m.phase !== 'fight' || !o || o.hp <= 0 || f.hp <= 0) return;
    const dx = o.x - f.x, dist = Math.abs(dx), dy = o.y - f.y, dir = U.sign(dx) || 1;
    if (!f.champ) watch(S, o);
    // winding up: when to let go
    if (f.state === 'attack' && f.atk.ov === 'cock') {
      const c = f.d.c || 0, guard = o.state === 'block' || o.state === 'blockstun', open = C.openIn();
      if (dist > 8) f.facing = dir;
      if (open > 0.1) { S.hold = true; return; } // (they're still getting up)
      if ((c >= S.smashTo && (dist < 175 || f.st > 1.5)) || (dist < 135 && !guard && c > 0.35 && roll(dt * 7)) || dist > 360) S.hold = false;
      // thought better of it
      if (c < 0.45 && dist < 130 && (o.state === 'attack' || o.state === 'ability') && f.dashCd <= 0 && roll(dt * 8 * K.dodge)) { f.in.mx = C.mx = -dir; f.buf = { a: 'dash', t: 0.16 }; S.hold = false; }
      return;
    }
    // caught in a string: is this the one they break out of? (made up once a string, and it isn't on the same hit every time)
    if (f.isHit()) {
      S.rushT = 0;
      if (m.crowd || f.champ) return;
      if (S.out === undefined) { S.out = roll(K.burst); S.outAt = K.hits + Math.floor(U.rand(0, 4)); }
      const low = f.hp < f.maxHp * 0.25 ? 2 : 0;
      if (S.out && o.combo >= S.outAt - low && f.state !== 'down' && o.state !== 'ult' && OV.choice(f, S) === 'burst' && roll(dt * 9)) { S.out = false; OV.burst(f); say(f, 'BREAK!', '#ffe08a'); C.next = 0.12; }
      return;
    }
    S.out = undefined;
    // on their way
    if (S.rushT > 0) {
      S.rushT -= dt;
      if (S.rushT <= 0 && dist > 120 && C.openIn() <= 0.12 && OV.choice(f, S) === 'rush') { S.rushCd = U.rand(5, 9); OV.zip(f, S); C.punishT = 0.6; C.blockT = 0; C.next = 0.3; return; }
    }
    // a long string on somebody with a burst ready: step out of it, and let them waste it
    if (f.combo !== S.lastCombo) {
      S.lastCombo = f.combo;
      const T = OV.st(o);
      if (f.combo >= 4 && T.meter >= 200 && !(T.burstCd > 0) && !m.crowd && roll(K.bait)) { C.comboT = 0; f.buf = null; C.mx = -dir; C.moveT = 0.35; C.next = 0.4; }
    }
    // above them: straight down (one thought each time they're up there)
    if (f.onGround) S.up = 0;
    else if (f.state === 'air' && !S.up && !f.def.fly && !(S.diveCd > 0) && f.y < -135 && dy > 120 && f.vy > -260 && Math.abs(dx + o.vx * 0.12 - dir * 14) < 74) {
      S.up = 1;
      if (C.openIn() <= 0.08 && roll(K.dive + (C.divePlan ? 0.5 : 0))) { S.diveCd = U.rand(3, 6); C.chaseT = 0; OV.dive(f); }
      C.divePlan = false;
    }
  });
  /** what they've seen you do lately */
  function watch(S, o) {
    const a = SL.ChampAI && SL.ChampAI.act(o);
    if (!a) { if (o.isFree()) { S.tok = null; S.key = null; } return; }
    if (a[1] === S.tok) return;
    S.tok = a[1]; S.key = a[0];
    if (a[0] === 'd') return;
    const L = S.seen || (S.seen = {}); for (const q in L) if (q !== a[0]) L[q] *= 0.72;
    L[a[0]] = Math.min(5, (L[a[0]] || 0) + 1);
  }
  const lv0 = A.lv;
  A.lv = function () {
    const L = lv0.call(this), f = this.f; if (f.champ || !OV.smart(f)) return L;
    const S = OV.st(f), n = S.key && S.seen ? S.seen[S.key] || 0 : 0, b = smarts(f).habit * U.clamp((n - 2) * 0.09, 0, 0.24);
    return b > 0 ? Object.assign({}, L, { block: Math.min(0.8, L.block + b), dodge: L.dodge + b * 0.4 }) : L;
  };

  // ---------------- a look at the fight ----------------
  function windUp(f, S, to) { S.smashCd = U.rand(5, 9); S.hold = true; S.smashTo = to; f.ctrl.comboT = 0; f.ctrl.blockT = 0; f.in.down = false; OV.begin(f, OV.kit(f.def).cock, false); }
  function look(C, f) {
    const o = f.opp, S = OV.st(f), K = smarts(f);
    if (!o || o.hp <= 0 || !f.isFree() || f.blind > 0) return false;
    if (f.m.crowd && f.m.hot && f.m.hot !== f) return false; // (in a crowd they wait their turn)
    const dx = o.x - f.x, dist = Math.abs(dx), dy = o.y - f.y, dir = U.sign(dx) || 1, open = C.openIn(), ov = o.state === 'attack' && o.atk ? o.atk.ov : null, ground = f.onGround && !f.def.fly;
    // a smash being wound up. Early on a jab stops it; after that nothing light will, and a guard won't hold it
    if (ov === 'cock' && dist < 420) {
      if (C.wind !== o.d) { C.wind = o.d; C.sees = roll(K.read); }
      if (C.sees) {
        const c = o.d.c || 0; C.blockT = 0;
        if (c < 0.3 && dist < C.reach && Math.abs(dy) < 70) { C.melee(0.6); return true; }
        if (dist < 235) {
          C.mx = -dir; C.moveT = 0.35;
          if (f.dashCd <= 0 && roll(0.65)) C.press('dash'); else if (f.jumps > 0 && f.onGround) C.press('jump');
          return true;
        }
        const ab = roll(0.5) ? C.pickAbility(false) : -1; if (ab >= 0 && dist > 200) { C.press('ab', ab); return true; }
        C.mx = 0; C.moveT = 0.15; return true;
      }
    }
    // coming down on their head
    if (ov === 'dive' && dist < 190 && o.y < f.y - 40) {
      if (C.wind !== o.d) { C.wind = o.d; C.sees = roll(K.read); }
      if (C.sees) {
        if (f.dashCd <= 0 && roll(0.55)) { C.mx = -dir; C.moveT = 0.2; C.press('dash'); C.punishT = 0; } else if (f.onGround || f.hovering()) { C.blockT = 0.4; C.mx = 0; C.press('down', true); }
        return true;
      }
    }
    const threat = dist < 230 && (o.state === 'attack' || o.state === 'ability');
    const guard = o.state === 'block' || o.state === 'blockstun', helpless = o.state === 'frozen' || o.daze > 0.5;
    if (ground && !(S.smashCd > 0) && dist < 165 && Math.abs(dy) < 60 && !(threat && !C.recovery(o))) {
      // behind a guard, stuck, or on the way up off the floor: there's time for a big one
      if ((guard && C.guardN >= 1.5 && roll(K.smash)) || (helpless && roll(K.smash * 0.7))) { windUp(f, S, U.rand(0.6, 1)); return true; }
      if (open > 0.45 && open < 1 && roll(K.smash * 0.22)) { windUp(f, S, 0.6); return true; }
    }
    // the last few got parried: no more plain swings into that
    if (S.wary > 0.6 && dist < C.reach + 30 && open <= 0 && !helpless && !o.isHit() && roll(0.3 * S.wary * K.read)) {
      const ab = C.pickAbility(true, 'gb'); if (ab >= 0) { C.press('ab', ab); return true; }
      if (ground && !(S.smashCd > 0) && roll(0.5)) { windUp(f, S, 0.7); return true; }
      C.mx = -dir; C.moveT = U.rand(0.2, 0.35); return true;
    }
    if (open > 0 || threat) return false;
    // from out here
    if (dist > 170 && dist < 400 && Math.abs(dy) < 80 && f.dashCd <= 0 && !(S.strikeCd > 0) && !guard && roll(K.dash * 0.4)) { S.strikeCd = U.rand(2.2, 4.5); S.wantDash = true; C.mx = dir; C.moveT = 0.2; C.press('dash'); return true; }
    if (ground && dist > 80 && dist < 260 && !(S.diveCd > 0) && f.jumps > 0 && roll(K.dive * 0.07)) { C.divePlan = true; C.press('jump'); C.mx = dir; C.moveT = 0.5; return true; }
    // kept at arm's length: that's what the meter's for
    if (!f.m.crowd && dist > 470 && !(S.rushCd > 0) && !(S.rushT > 0) && f.def.ai && f.def.ai.range[1] < 460 && spare(f, S) && roll(K.rush * 0.14)) { S.rushT = 0.05; return true; }
    return false;
  }
  const think0 = A.think;
  A.think = function () { if (OV.smart(this.f) && look(this, this.f)) return; think0.call(this); };

  // ---------------- blows landing, either way ----------------
  OV.landed.push(function (f, tg, h, r, was, m) {
    // the meter fills the way yours does
    if (OV.smart(f)) OV.gain(f, r === 'block' ? 3 : h.passive ? was.dmg * 0.08 : h.chip ? was.dmg * 0.2 : 2 + was.dmg * 0.3);
    if (OV.smart(tg)) OV.gain(tg, r === 'block' ? 5 : was.dmg * 0.22);
    if (!OV.smart(f) || r !== 'hit' || h.chip || h.passive || h.kind === 'proj' || tg !== f.opp) return;
    const C = f.ctrl, S = OV.st(f);
    if (h.ov === 'crater' || h.ov === 'dash') { C.comboT = 0.5; C.comboPress = 0; }
    // sent them flying: go after them
    if (!m.crowd && tg.state === 'launched' && Math.abs(h.kb ? h.kb[0] : 0) > 260 && !(S.rushCd > 0) && !(S.rushT > 0) && spare(f, S) && roll(smarts(f).rush * (h.ov ? 0.7 : 0.4))) S.rushT = U.rand(0.16, 0.26);
  });
  OV.news.push(function (what, f, d) {
    if (OV.smart(f)) {
      if (what === 'parry') { OV.gain(f, 30); say(f, 'PARRY!', '#ffffff'); }
      if (what === 'dodge') { OV.gain(f, 22); say(f, 'TOO SLOW!'); f.ctrl.punishT = 0.45; }
      return;
    }
    if (!OV.human(f)) return;
    if (what === 'parry' && OV.smart(d.src)) OV.st(d.src).wary = Math.min(3, (OV.st(d.src).wary || 0) + 1);
    // you've just rushed in: get a guard up in time, now and then
    if (what === 'rush' && OV.smart(f.opp) && !f.m.crowd) { const e = f.opp, K = smarts(e); if (e.isFree() && roll(K.read * 0.4)) { e.ctrl.blockT = 0.5; e.ctrl.mx = 0; e.ctrl.next = 0.42; } }
  });

  // ---------------- their meter, where you can see it ----------------
  const BAR = OV.RUSH.BAR, UI = SL.UI, INK = SL.INK;
  OV.drawHud.push(function (ctx, m) {
    if (m.crowd || m.phase === 'intro' || m.phase === 'build' || (m.phase === 'ult' && m.cut)) return;
    const f = m.opp(m.player); if (!OV.smart(f)) return;
    const S = OV.st(f), tc = !!SL.Input.touchMode, w = tc ? 60 : 70, h = tc ? 11 : 15, gap = 5, col = f.def.colors.main, y = tc ? 129 : 607, x1 = 1280 - (tc ? 122 : 26);
    for (let i = 0; i < 3; i++) {
      const bx = x1 - w - i * (w + gap), fr = U.clamp((S.meter - i * BAR) / BAR, 0, 1);
      ctx.save(); UI.slant(ctx, bx, y, w, h, 7, 'rgba(255,255,255,0.92)'); ctx.clip(); ctx.fillStyle = fr >= 1 ? col : '#b9b4ab'; ctx.fillRect(bx + w * (1 - fr), y, w * fr, h); ctx.restore();
      UI.slant(ctx, bx, y, w, h, 7, null, INK, 2.5);
    }
  });
})();
