/* Stick Legends — OVERHAUL, part 3: the RUSH meter, the style rank, and what the screen shows of both.

   RUSH (H, also E / Q / F / V, or the RUSH button on a touch screen):
     one bar    out of anything you're doing and straight to them, ready to go again
     one bar    while you're being hit: burst free
     all three  with nobody in reach of a combo: OVERDRIVE. Faster, harder, cooldowns twice as quick, and RUSH costs nothing

   STYLE climbs from D to SSS while you mix things up, and drops when you're hit or let up. The higher it is, the faster the meter fills. */
(function () {
  'use strict';
  const SL = window.SL, OV = SL.OV;
  if (!OV) return;
  const U = SL.U, FX = SL.FX, UI = SL.UI, Art = SL.Art, INK = SL.INK;
  const Au = () => SL.Audio;
  const F = SL.Fighter.prototype, M = SL.Match.prototype;

  const BAR = 100, MAX = 300, OD = 8;
  const KEYS = ['KeyH', 'KeyE', 'KeyQ', 'KeyF', 'KeyV'];
  OV.RUSH = { KEYS, BAR, MAX, OD };
  /** what one use costs, and how long OVERDRIVE runs (the power cards change both) */
  OV.cost = () => BAR;
  OV.odTime = () => OD;

  // ---------------- the button ----------------
  const pc0 = SL.PlayerController.prototype.update;
  SL.PlayerController.prototype.update = function (dt) {
    const f = this.f;
    if (OV.human(f)) {
      const now = performance.now(), take = (q, mine) => { for (let i = q.length - 1; i >= 0; i--) if (mine(q[i])) { if (now - q[i].t < 300) OV.st(f).rushQ = 0.24; q.splice(i, 1); } };
      take(SL.Input.q, (e) => KEYS.indexOf(e.code) >= 0);
      if (SL.Touch) take(SL.Touch.q, (e) => e.a === 'rush');
    }
    pc0.call(this, dt);
  };

  // ---------------- earning it ----------------
  /** how much quicker the meter fills at each rank */
  const LIFT = [1, 1.1, 1.25, 1.4, 1.6, 1.85, 2.2];
  function gain(f, n) {
    const S = OV.st(f);
    if (S.od > 0 || !OV.human(f)) return;
    const was = Math.floor(S.meter / BAR);
    S.meter = Math.min(MAX, S.meter + n * (OV.gainK ? OV.gainK(f) : 1));
    if (Math.floor(S.meter / BAR) > was) { S.barPop = 1; Au().play('ching', 0.35); }
  }
  OV.gain = gain;

  // ---------------- spending it ----------------
  /** what the button would do this instant: 'rush' | 'burst' | 'drive' | null */
  function choice(f, S) {
    const m = f.m, s = f.state;
    if (m.phase !== 'fight' || m.lock || f.hp <= 0 || (m.timeStop && m.timeStop.f !== f)) return null;
    if (s === 'ult' || s === 'ultVictim' || s === 'ko' || s === 'lock' || s === 'down' || s === 'getup') return null;
    if (f.d && f.d.ov === 'zip' && s === 'dash') return null;
    if (f.isHit()) return S.burstCd <= 0 && (S.meter >= OV.cost(f) || S.od > 0) ? 'burst' : null;
    const o = f.opp, busy = s === 'attack' || s === 'ability' || (o && o.isHit() && o.state !== 'getup' && o.state !== 'ko');
    if (S.od > 0) return S.zipCd > 0 ? null : 'rush';
    if (!busy && S.meter >= MAX) return 'drive';
    return S.meter >= OV.cost(f) ? 'rush' : null;
  }
  OV.choice = choice;

  function zip(f, S) {
    const m = f.m;
    if (m.crowd) m.aim();
    const o = f.opp, boss = !!o.def.boss;
    if (S.od <= 0) S.meter -= OV.cost(f);
    S.zipCd = 0.32; S.air = 0; S.floatT = 0;
    f.interrupt();
    f.buf = null; f.blind = 0;
    const c = o.center(), dir = U.sign(c.x - f.x) || f.facing, dist = Math.abs(c.x - f.x);
    // where to come out: right beside them, at their height (a boss is met on the floor)
    f.facing = dir;
    f.setState('dash', true);
    f.d = { dir, back: false, ov: 'zip', o, boss, T: U.clamp(dist / 3600, 0.1, 0.26), x0: f.x, y0: f.y };
    f.inv = Math.max(f.inv, 0.24); f.grav = 0; f.onGround = false; f.plat = null;
    if (!boss && o.state === 'launched') { o.vy = Math.min(o.vy, -240); o.vx *= 0.3; }
    f.ghost(0.34);
    const rgb = OV.rgb(f);
    FX.ring(f.x, f.y - 56, { r0: 12, r1: 96, life: 0.24, color: rgb, w: 6 });
    FX.ring(f.x, f.y - 56, { r0: 6, r1: 60, life: 0.18, color: '255,255,255', w: 4 });
    for (let i = 0; i < 7; i++) FX.add({ type: 'line', x: f.x + dir * U.rand(0, 60), y: f.y - U.rand(16, 104), vx: dir * U.rand(700, 1300), drag: 4, rot: dir > 0 ? 0 : Math.PI, len: U.rand(50, 110), life: 0.2, size: U.rand(2, 4), color: i % 2 ? rgb : '255,255,255', add: false });
    m.slow(0.4, 0.09); m.cam.zoomPunch(0.05); m.cam.shake(4);
    Au().play('zip', 1); Au().play('dash', 1);
    OV.tell('rush', f);
  }
  const du0 = F.dashUpdate;
  F.dashUpdate = function (dt) {
    const f = this, d = f.d;
    if (d.ov !== 'zip') { du0.call(f, dt); return; }
    const o = d.o, left = Math.max(dt, d.T - f.st), W = f.m.arena.width;
    const c = d.boss ? o.center() : o, tx = U.clamp(c.x - d.dir * (d.boss ? 96 : 56), 30, W - 30), ty = d.boss ? 0 : Math.min(0, o.y);
    f.grav = 0;
    f.vx = (tx - f.x) / left; f.vy = (ty - f.y) / left;
    if (f.st < d.T) return;
    // there: everything's back in hand
    f.x = tx; f.y = ty; f.vx = d.dir * 60; f.vy = ty < -6 ? -150 : 0;
    f.onGround = ty >= -2 && !f.def.fly;
    if (f.onGround) f.y = 0;
    f.jumps = f.maxJumps; f.airDashes = Math.max(1, (f.def.dash && f.def.dash.air) || 1); f.dashCd = 0;
    f.toFree();
    if (f.m.crowd) f.facing = d.dir; else f.face();
    FX.ring(f.x, f.y - 56, { r0: 8, r1: 70, life: 0.2, color: OV.rgb(f), w: 5 });
  };

  /** out of whatever has hold of you, and everybody close by goes flying */
  function burst(f, free) {
    const m = f.m, S = OV.st(f);
    if (!free && S.od <= 0) S.meter -= OV.cost(f);
    S.burstCd = 7; S.bursts++;
    for (const o of m.crowd ? m.foes() : [m.opp(f)]) {
      if (!o.def.boss) {
        if (o.state === 'ability' || o.state === 'attack' || o.state === 'dash') { o.interrupt(); o.toFree(); }
        o.inv = Math.min(o.inv, 0);
      } else if (f.state === 'strung' || f.state === 'frozen') o.interrupt();
    }
    if (f.state === 'frozen') { const EN = SL.Encase[f.encase]; if (EN && EN.out) EN.out(f); }
    f.interrupt();
    f.frozen = f.daze = f.floatT = f.crushT = f.mire = f.blind = f.sealed = f.chill = f.shock = 0;
    f.buf = null; f.spin = f.spinV = 0;
    f.toFree();
    f.vx = 0; if (!f.onGround) f.vy = -320;
    f.jumps = Math.max(1, f.jumps); f.airDashes = Math.max(1, f.airDashes); f.dashCd = 0;
    f.inv = 0.8;
    f.hitbox({ life: 0.1, flip: false, ox: 0, oy: -56, hw: 160, hh: 120, dmg: 12, kb: [680, -470], stun: 0.6, launch: true, heavy: true, unblockable: true, kbDir: undefined, ov: 'burst' });
    const rgb = OV.rgb(f);
    FX.ring(f.x, f.y - 56, { r0: 20, r1: 230, life: 0.36, color: rgb, w: 12 });
    FX.ring(f.x, f.y - 56, { r0: 10, r1: 170, life: 0.28, color: '255,255,255', w: 8 });
    FX.sparks(f.x, f.y - 56, 34, rgb, undefined, 0, 1100);
    m.flash('255,255,255', 0.45); m.hitstop = Math.max(m.hitstop, 0.1); m.cam.shake(13); m.cam.zoomPunch(0.1);
    if (m.speed) m.speed(0.3, f.x, f.y - 56);
    Au().play('boom', 0.9); Au().play('sonic', 0.7);
    OV.tell('burst', f);
  }
  OV.burst = burst;

  function overdrive(f, S) {
    const m = f.m, rgb = OV.rgb(f);
    S.od = OV.odTime(f); S.meter = MAX;
    f.inv = Math.max(f.inv, 0.7);
    f.hitbox({ life: 0.1, flip: false, ox: 0, oy: -56, hw: 170, hh: 120, dmg: 10, kb: [560, -420], stun: 0.6, launch: true, heavy: true, kbDir: undefined, ov: 'wave' });
    FX.ring(f.x, f.y - 56, { r0: 20, r1: 300, life: 0.5, color: rgb, w: 14 });
    FX.ring(f.x, f.y - 56, { r0: 10, r1: 200, life: 0.36, color: '255,255,255', w: 9 });
    FX.rockBurst(f.x, f.y - 4, 12, 420, 1, f.y);
    m.flash(rgb, 0.4); m.impact(f.x, f.y - 60, 0.1); m.hitstop = Math.max(m.hitstop, 0.14); m.cam.shake(15); m.cam.zoomPunch(0.16);
    m.announce('OVERDRIVE', { size: 104, life: 0.95, y: 270, grad: [[0, f.def.colors.main]] });
    Au().play('ultStart', 0.7); Au().play('charge', 1);
    OV.tell('drive', f);
  }

  // OVERDRIVE itself
  const sm0 = F.speedMul;
  F.speedMul = function () {
    let k = sm0.call(this);
    if (OV.human(this)) { const S = OV.st(this); if (S.od > 0) k *= 1.25; if (S.witch > 0) k *= 1.1; }
    return k;
  };
  /** everything that makes your blows heavier, ultimates included */
  OV.might = [(f, S) => (S.od > 0 ? 1.18 : 1)];
  function might(f) { const S = OV.st(f); let k = 1; for (const fn of OV.might) k *= fn(f, S) || 1; return k; }
  OV.power.push((src) => (OV.human(src) ? might(src) : 1));
  const uh0 = M.ultHit;
  M.ultHit = function (c, dmg, o) { return uh0.call(this, c, OV.human(c.f) ? dmg * might(c.f) : dmg, o); };

  // ---------------- every frame ----------------
  OV.before.push(function (f, S, dt) {
    if (S.burstCd > 0) S.burstCd -= dt;
    if (S.zipCd > 0) S.zipCd -= dt;
    if (!OV.human(f)) {
      // the best of the CPU fighters burst out of a long string, once
      const P = f.m.player;
      if (!f.def.boss && !S.bursts && !f.m.training && !f.m.crowd && OV.level(f) === 'hard' && (f.state === 'hurt' || f.state === 'launched') && P.combo >= 9 && P.state !== 'ult' && Math.random() < dt * 2.5) burst(f, true);
      return;
    }
    if (S.rushQ > 0) {
      S.rushQ -= dt;
      const c = choice(f, S);
      if (c) { S.rushQ = 0; S.used = 1; if (c === 'rush') zip(f, S); else if (c === 'burst') burst(f); else overdrive(f, S); } else if (S.rushQ <= 0 && f.m.phase === 'fight' && S.meter < OV.cost(f) && S.od <= 0) { S.shake = 0.3; Au().play('back', 0.6); }
    }
    if (f.m.training && S.od <= 0) S.meter = Math.min(MAX, S.meter + dt * 40);
    if (S.od > 0) {
      S.od -= dt;
      S.meter = Math.max(0, (S.od / OV.odTime(f)) * MAX);
      for (let i = 0; i < f.cds.length; i++) if (f.cds[i] > 0) f.cds[i] = Math.max(0, f.cds[i] - dt * 1.2);
      f.ghost(0.05);
      const rgb = OV.rgb(f);
      if (Math.random() < dt * 40) FX.add({ type: 'hot', x: f.x + U.rand(-20, 20), y: f.y - U.rand(0, 100), vx: U.rand(-20, 20), vy: -U.rand(90, 240), drag: 1, life: U.rand(0.25, 0.45), size: U.rand(12, 22), size1: 2, color: rgb, layer: 0 });
      if (S.od <= 0) { S.od = 0; S.meter = 0; Au().play('back', 0.7); FX.ring(f.x, f.y - 56, { r0: 60, r1: 10, life: 0.25, color: rgb, w: 4 }); }
    }
    style(f, S, dt);
  });

  // ---------------- style ----------------
  const RANKS = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
  const NEED = [0, 90, 210, 360, 540, 740, 940], TOP = 1100;
  const COL = ['#8e897f', '#2b7fd9', '#2c9b52', '#d99a00', '#f26a1b', '#d9362b', '#a326d9'];
  OV.RANKS = RANKS; OV.RANK_COL = COL;
  /** the tricks worth a mention, and what each is worth */
  const TRICK = {
    launcher: ['LAUNCHER', 26], spike: ['SPIKE', 34], fall: null, crater: ['CRATER', 26], dash: ['DASH STRIKE', 22], smash: ['SMASH', 34], reflect: ['SENT IT BACK', 50],
    parry: ['PARRY', 60], dodge: ['PERFECT DODGE', 60], counter: ['COUNTER', 26], rush: ['RUSH', 16], burst: ['BURST', 12], drive: ['OVERDRIVE', 40], chase: null, dive: null, wave: null,
    wall: ['WALL BOUNCE', 26], bowl: ['BOWLED OVER', 18],
  };
  function rankOf(p) { let i = 0; while (i < NEED.length - 1 && p >= NEED[i + 1]) i++; return i; }
  function add(f, S, tag, n) {
    // the same thing over and over is worth less each time
    let k = 1;
    for (const t of S.tags) if (t === tag) k *= 0.62;
    S.tags.push(tag); if (S.tags.length > 7) S.tags.shift();
    S.pts = Math.min(TOP, S.pts + n * Math.max(0.12, k));
    S.time = 1.3;
  }
  OV.addStyle = (f, tag, n) => add(f, OV.st(f), tag, n);
  function style(f, S, dt) {
    const m = f.m;
    if (S.time > 0) S.time -= dt;
    else if (m.phase === 'fight') S.pts = Math.max(0, S.pts - (24 + S.rank * 13) * dt * (f.opp && f.opp.isHit() ? 0.4 : 1));
    const r = rankOf(S.pts);
    if (r > S.rank) { S.pop = 1; Au().play(r >= 5 ? 'cheer' : 'ching', r >= 5 ? 0.6 : 0.3 + r * 0.06); if (r > S.peak) S.peak = r; }
    S.rank = r;
    if (S.combo !== f.combo && f.combo > (S.best || 0)) S.best = f.combo;
    S.combo = f.combo;
  }
  OV.gainK = (f) => LIFT[OV.st(f).rank];

  OV.news.push(function (what, f, d) {
    if (!OV.human(f)) return;
    const S = OV.st(f), t = TRICK[what];
    if (what === 'parry') { S.parries++; gain(f, 45); }
    if (what === 'dodge') { S.dodges++; gain(f, 35); }
    learn(what, S, d);
    if (!t) return;
    add(f, S, what, t[1]);
    const L = S.log[0];
    if (L && L.s === t[0]) { L.n++; L.t = 0.05; } else { S.log.unshift({ s: t[0], t: 0, n: 1 }); if (S.log.length > 4) S.log.pop(); }
  });

  OV.landed.push(function (f, tg, h, r, was, m) {
    const P = m.player;
    if (tg === P) {
      const S = OV.st(P);
      if (r === 'block') { gain(P, 5); return; }
      gain(P, was.dmg * 0.22);
      if (!h.chip) { S.pts = Math.max(0, S.pts * 0.72 - 40); S.time = 0; }
      return;
    }
    if (f !== P) return;
    const S = OV.st(P), dmg = was.dmg;
    if (r === 'block') { gain(P, 3); return; }
    S.sum = (m.crowd ? m.chain > 0 : P.combo > 1) ? S.sum + dmg : dmg;
    if (S.sum > S.dealt) S.dealt = S.sum;
    gain(P, h.passive ? dmg * 0.08 : h.chip ? dmg * 0.2 : 2 + dmg * 0.3);
    number(m, was.px, was.py, dmg, h, f);
    if (h.chip || h.passive) return;
    const tag = h.ov || (h.kind === 'proj' ? 'proj' : P.state === 'ability' ? 'ab' + P.abI : P.state === 'attack' ? (P.atkAir ? 'air' : 'c' + P.atkI) : 'x');
    // one swing through a whole crowd counts in full once, and a little for everybody else it caught
    if (S.lastH === h) { if (!TRICK[tag]) S.pts = Math.min(TOP, S.pts + 3); return; }
    S.lastH = h;
    if (!TRICK[tag]) add(P, S, tag, 9 + dmg * 0.35);
  });
  const ws0 = M.onWallSplat;
  M.onWallSplat = function (f, side) { ws0.call(this, f, side); if (OV.live(this) && f !== this.player && this.player.combo > 0) OV.tell('wall', this.player); };
  const uh1 = M.ultHit;
  M.ultHit = function (c, dmg, o) {
    const f = c.f, h0 = c.o.hp, n0 = f.combo, r = uh1.call(this, c, dmg, o);
    if (OV.human(f)) {
      const S = OV.st(f), d = Math.max(0, h0 - c.o.hp), p = c.o.center();
      S.sum = n0 > 0 ? S.sum + d : d; if (S.sum > S.dealt) S.dealt = S.sum;
      S.pts = Math.min(TOP, S.pts + 14); S.time = 2;
      number(this, p.x + U.rand(-24, 24), p.y - 30, d, { heavy: d > 60 }, f);
    }
    return r;
  };

  // ---------------- damage numbers ----------------
  const NUMS = new WeakMap();
  function number(m, x, y, dmg, h, f) {
    if (!(dmg > 0) || x === undefined) return;
    let N = NUMS.get(m); if (!N) { N = []; NUMS.set(m, N); }
    if (h.chip || h.noCombo) { const L = N[N.length - 1]; if (L && L.chip && L.t < 0.3) { L.n += dmg; L.t = Math.min(L.t, 0.12); return; } }
    const big = U.clamp(dmg / 60, 0, 1);
    // one swing through a whole crowd: one number, for all of it
    if (m.crowd) for (const q of N) if (q.h === h && q.t < 0.1) { q.n += dmg; q.size = Math.min(60, q.size + 6); q.x += (x - q.x) * 0.3; return; }
    if (N.length > 26) N.shift();
    N.push({ h, x, y: y - 26, vx: U.rand(-60, 60), vy: -U.rand(190, 260), t: 0, n: dmg, chip: !!(h.chip || h.noCombo), size: h.chip ? 17 : 22 + big * 26, col: h.ov === 'smash' || h.heavy || big > 0.6 ? f.def.colors.main : INK });
  }
  OV.tick.push(function (m, dt) {
    const N = NUMS.get(m), S = OV.st(m.player);
    if (N) for (let i = N.length - 1; i >= 0; i--) { const n = N[i]; n.t += dt; n.x += n.vx * dt; n.y += n.vy * dt; n.vy += 560 * dt; if (n.t > 0.75) N.splice(i, 1); }
    for (const k of ['pop', 'barPop', 'shake']) if (S[k] > 0) S[k] = Math.max(0, S[k] - dt * (k === 'pop' ? 3 : 2.4));
    for (let i = S.log.length - 1; i >= 0; i--) { S.log[i].t += dt; if (S.log[i].t > 1.5) S.log.splice(i, 1); }
    if (tip) tip.t += dt;
  });
  OV.drawOver.push(function (ctx, m) {
    const N = NUMS.get(m);
    if (!N) return;
    for (const n of N) {
      const p = m.cam.toScreen(n.x, n.y), k = n.t < 0.08 ? 1.5 - n.t * 6 : 1;
      ctx.globalAlpha = n.t > 0.5 ? Math.max(0, 1 - (n.t - 0.5) / 0.25) : 1;
      Art.text(ctx, String(n.n), p.x, p.y, { size: n.size * k, italic: true, color: n.col, stroke: '#fff', sw: 5 });
    }
  });

  // ---------------- the screen ----------------
  const touch = () => !!SL.Input.touchMode;
  /** keys drawn as key caps: ['S', '+', 'J']. Longer entries are written out. Gives back where it ended (draw = false: only measure) */
  function drawKeys(ctx, list, x, y, s, draw) {
    ctx.save();
    ctx.textAlign = 'center'; ctx.lineWidth = 2; ctx.strokeStyle = INK;
    for (const k0 of list) {
      const k = k0 === 'S' && touch() ? '▼' : k0, cap = k.length === 1 && k !== '+' && k !== '›';
      ctx.font = '700 ' + Math.round(s * (cap ? 0.78 : 0.8)) + 'px ' + UI.FONT2;
      const w = cap ? s : ctx.measureText(k).width;
      if (draw !== false) {
        if (cap) { ctx.fillStyle = '#fff'; ctx.fillRect(x, y - s / 2, w, s); ctx.strokeRect(x, y - s / 2, w, s); }
        ctx.fillStyle = INK; ctx.fillText(k, x + w / 2, y + s * 0.28);
      }
      x += w + s * 0.25;
    }
    ctx.restore();
    return x - s * 0.25;
  }
  OV.drawKeys = drawKeys;

  /** three bars: over your ability row, or up under your name when the touch controls sit there */
  function drawMeter(ctx, m, f, S) {
    const tc = touch(), w = tc ? 60 : 70, h = tc ? 11 : 15, gap = 5, col = f.def.colors.main, t = m.t, c = choice(f, S), od = S.od > 0;
    const x = (tc ? 122 : 26) + (S.shake > 0 ? Math.sin(S.shake * 60) * 5 : 0), y = tc ? 129 : 607;
    for (let i = 0; i < 3; i++) {
      const bx = x + i * (w + gap), fr = U.clamp((S.meter - i * BAR) / BAR, 0, 1), pop = S.barPop > 0 && Math.floor(S.meter / BAR) - 1 === i ? S.barPop : 0;
      ctx.save();
      UI.slant(ctx, bx, y, w, h, 7, 'rgba(255,255,255,0.92)'); ctx.clip();
      ctx.fillStyle = od ? (Math.sin(t * 24 - i) > 0 ? '#ffffff' : col) : fr >= 1 ? col : '#b9b4ab';
      ctx.fillRect(bx, y, w * fr, h);
      if (fr >= 1 && !od) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(bx + ((t * 0.9 + i * 0.2) % 1.6) * (w + 40) - 30, y, 12, h); }
      if (pop) { ctx.fillStyle = 'rgba(255,255,255,' + pop + ')'; ctx.fillRect(bx, y, w, h); }
      ctx.restore();
      UI.slant(ctx, bx, y, w, h, 7, null, INK, 2.5);
    }
    // what the button does right now
    const word = od || c === 'drive' ? 'OVERDRIVE' : c === 'burst' ? 'BURST' : c === 'rush' ? 'RUSH' : null, hot = od || c === 'drive' || c === 'burst';
    if (!word) return;
    let lx = x + 3 * (w + gap) + 8;
    ctx.save();
    ctx.globalAlpha = hot ? 0.78 + 0.22 * Math.sin(t * 16) : 0.85;
    if (!tc) lx = drawKeys(ctx, ['H'], lx, y + h / 2, 18) + 6;
    Art.text(ctx, word, lx, y + h / 2 + 6, { size: 17, font: UI.FONT2, weight: '700', align: 'left', color: hot ? col : INK, stroke: '#fff', sw: 4 });
    ctx.restore();
  }
  function drawStyle(ctx, m, f, S) {
    // the combo's damage, under its count
    if (f.combo >= 2 && f.comboShow > 0 && S.sum > 0) {
      ctx.globalAlpha = Math.min(1, f.comboShow * 2);
      Art.text(ctx, S.sum + ' DAMAGE', 142, 281, { size: 18, font: UI.FONT2, weight: '700', color: INK, stroke: '#fff', sw: 4 });
      ctx.globalAlpha = 1;
    }
    if (S.pts > 12) {
      const r = S.rank, x = 146, y = 366, lo = NEED[r], hi = r < NEED.length - 1 ? NEED[r + 1] : TOP, k = U.clamp((S.pts - lo) / (hi - lo), 0, 1);
      const j = r >= 4 ? (r - 3) * 0.9 : 0, pop = 1 + S.pop * 0.55;
      ctx.save();
      ctx.globalAlpha = Math.min(1, S.pts / 40);
      ctx.translate(x + U.rand(-j, j), y + U.rand(-j, j)); ctx.scale(pop, pop); ctx.transform(1, 0, -0.15, 1, 0, 0);
      UI.title(ctx, RANKS[r], 0, 0, 66 + r * 3, { color: COL[r] });
      ctx.restore();
      ctx.globalAlpha = Math.min(1, S.pts / 40);
      UI.slant(ctx, x - 48, y + 10, 96, 9, 4, 'rgba(255,255,255,0.9)');
      ctx.save(); UI.slant(ctx, x - 48, y + 10, 96, 9, 4); ctx.clip(); ctx.fillStyle = COL[r]; ctx.fillRect(x - 48, y + 10, 96 * k, 9); ctx.restore();
      UI.slant(ctx, x - 48, y + 10, 96, 9, 4, null, INK, 2);
      ctx.globalAlpha = 1;
    }
    S.log.forEach((L, i) => {
      const a = L.t > 1.1 ? Math.max(0, 1 - (L.t - 1.1) / 0.4) : 1, inn = U.ease.out(U.clamp(L.t / 0.12, 0, 1));
      ctx.globalAlpha = a;
      Art.text(ctx, L.s + (L.n > 1 ? ' ×' + L.n : ''), 60 + (1 - inn) * -40, 406 + i * 22, { size: 18, italic: true, align: 'left', color: i ? '#4a4640' : f.def.colors.main, stroke: '#fff', sw: 4 });
    });
    ctx.globalAlpha = 1;
  }
  OV.drawHud.push(function (ctx, m) {
    const f = m.player, S = OV.st(f);
    if (m.phase === 'intro' || m.phase === 'build' || (m.phase === 'ult' && m.cut)) return;
    drawMeter(ctx, m, f, S);
    if (m.phase === 'fight' || m.phase === 'ult') { drawStyle(ctx, m, f, S); drawTip(ctx, m); }
    if (m.training && !m.paused) OV.drawMoves(ctx, 890, 128, 372, true);
  });

  // ---------------- teaching it: one tip a fight, until you've done the thing ----------------
  const MOVES = [
    { id: 'launcher', keys: ['S', '+', 'J'], s: 'launch them. J again: go up after them' },
    { id: 'spike', keys: ['J', 'J', 'J'], s: 'in the air: string, then a spike', tip: 'in the air: the third blow spikes them into the floor' },
    { id: 'crater', keys: ['S', '+', 'J'], s: 'in the air: dive', tip: 'in the air: dive down on them' },
    { id: 'dash', keys: ['K', '›', 'J'], s: 'dash strike' },
    { id: 'smash', keys: ['hold', 'J'], s: 'wind up a smash', tip: 'wind up a smash, let go to swing' },
    { id: 'parry', keys: ['tap', 'S'], s: 'as a blow lands: parry it' },
    { id: 'dodge', keys: ['K'], s: 'as a blow lands: time slows', tip: 'dash right as a blow lands: time slows down for them' },
    { id: 'rush', keys: ['H'], s: 'cancel any move, rush in (1 bar)', tip: 'cancel anything you\'re doing and rush straight to them (1 bar)' },
    { id: 'burst', keys: ['H'], s: 'while being hit: break free (1 bar)' },
    { id: 'drive', keys: ['H'], s: 'with 3 bars, standing clear: OVERDRIVE', tip: 'with all 3 bars, standing clear of them: OVERDRIVE' },
  ];
  let seen = null, tip = null;
  const known = () => seen || (seen = OV.data().seen || {});
  function learn(what) {
    if (tip && tip.id === what && !tip.done) { tip.done = true; tip.t = Math.max(tip.t, 1); tip.end = tip.t + 1.1; }
    if (!MOVES.some((q) => q.id === what) || known()[what]) return;
    seen[what] = 1;
    OV.save({ seen });
  }
  function drawTip(ctx, m) {
    if (m.phase !== 'fight' || m.training) return;
    if (!tip || tip.m !== m) {
      const next = MOVES.find((q) => !known()[q.id]);
      tip = { m, id: next && next.id, mv: next, t: 0, end: 13 };
    }
    if (!tip.mv) return;
    const a = Math.min(U.clamp((tip.t - 0.9) / 0.3, 0, 1), U.clamp((tip.end - tip.t) / 0.4, 0, 1));
    if (a <= 0) return;
    const keys = tip.mv.keys, txt = tip.mv.tip || tip.mv.s, y = 662;
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = '700 17px ' + UI.FONT2;
    const kw = drawKeys(ctx, keys, 0, 0, 23, false), w = kw + ctx.measureText(txt).width + 56, x = 640 - w / 2;
    UI.slant(ctx, x, y - 19, w, 38, 10, tip.done ? '#2c9b52' : 'rgba(255,255,255,0.95)', INK, 2.5);
    drawKeys(ctx, keys, x + 21, y, 23);
    ctx.font = '700 17px ' + UI.FONT2; ctx.textAlign = 'left'; ctx.fillStyle = tip.done ? '#fff' : INK; ctx.fillText(txt, x + kw + 34, y + 6);
    ctx.restore();
  }
  /** the list of new moves (the pause screen; and in TRAINING, ticked off as you do them) */
  OV.drawMoves = function (ctx, x, y, w, ticks) {
    const h = 42 + MOVES.length * 25, D = known();
    ctx.save();
    UI.slant(ctx, x, y, w, h, 10, ticks ? 'rgba(255,255,255,0.86)' : 'rgba(255,255,255,0.96)', INK, 2.5);
    Art.text(ctx, 'NEW MOVES', x + 22, y + 28, { size: 22, italic: true, align: 'left', color: INK });
    MOVES.forEach((q, i) => {
      const yy = y + 50 + i * 25, ok = ticks && D[q.id];
      drawKeys(ctx, q.keys, x + 16, yy, 18);
      ctx.textAlign = 'left'; ctx.font = '700 14px ' + UI.FONT2; ctx.fillStyle = ok ? '#2c9b52' : INK; ctx.fillText(q.s, x + 88, yy + 5);
      if (ok) { ctx.strokeStyle = '#2c9b52'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x + w - 30, yy - 1); ctx.lineTo(x + w - 25, yy + 5); ctx.lineTo(x + w - 15, yy - 8); ctx.stroke(); }
    });
    ctx.restore();
  };
  const pause0 = M.drawPause;
  M.drawPause = function (ctx) {
    pause0.call(this, ctx);
    if (OV.live(this) && !this.showMoves) OV.drawMoves(ctx, 30, 132, 372, false);
  };

  // ---------------- the result screen: how stylish it was ----------------
  const res0 = M.drawResult;
  M.drawResult = function (ctx) {
    res0.call(this, ctx);
    if (!OV.live(this)) return;
    const S = OV.st(this.player), k = U.ease.out(U.clamp((this.rt - 0.35) / 0.4, 0, 1)), r = S.peak;
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k;
    const x = 14 - (1 - k) * 120, y = 624, w = 610, h = 86;
    UI.slant(ctx, x, y, w, h, 14, 'rgba(255,255,255,0.97)', INK, 3);
    Art.text(ctx, 'STYLE', x + 74, y + 22, { size: 14, font: UI.FONT2, weight: '700', color: '#8e897f' });
    UI.title(ctx, RANKS[r], x + 74, y + 74, r > 5 ? 46 : 52, { color: COL[r] });
    const cells = [['BEST COMBO', this.player.maxCombo + ' HITS'], ['BIGGEST', S.dealt + ' DMG'], ['PARRIES', S.parries], ['DODGES', S.dodges]];
    cells.forEach((c, i) => {
      const cx = x + 204 + i * 112;
      Art.text(ctx, c[0], cx, y + 32, { size: 14, font: UI.FONT2, weight: '700', color: '#8e897f' });
      Art.text(ctx, String(c[1]), cx, y + 66, { size: 26, italic: true, color: INK });
    });
    ctx.restore();
  };

  // ---------------- the RUSH button on a touch screen ----------------
  const T = SL.Touch;
  if (T) {
    const B = { id: 'rush', r: 31, x: 1241, y: 517 };
    const hit0 = T.hit, draw0 = T.draw;
    T.hit = function (p, f) {
      const m = f && f.m;
      if (m && OV.live(m) && Math.hypot(p.x - B.x, p.y - B.y) < B.r + 9) return Object.assign({}, B);
      return hit0.call(this, p, f);
    };
    T.draw = function (ctx, m) {
      draw0.call(this, ctx, m);
      if (!OV.live(m)) return;
      const f = m.player, S = OV.st(f), c = choice(f, S), hot = c === 'burst' || c === 'drive' || S.od > 0, on = !!c || S.od > 0, col = f.def.colors.main;
      const pushed = Object.values(this.held).some((h) => h.id === 'rush'), an = this.anim.rush0, now = performance.now();
      let k = hot ? 1 + 0.05 * Math.sin(m.t * 14) : 1, ring = -1;
      if (an) { const sd = (now - an.down) / 1000; if (pushed) k = 1 - 0.14 * Math.min(1, sd / 0.05); if (sd < 0.28) ring = sd / 0.28; }
      ctx.save(); ctx.translate(B.x, B.y);
      if (ring >= 0) { ctx.globalAlpha = 0.6 * (1 - ring); ctx.strokeStyle = col; ctx.lineWidth = 4 * (1 - ring) + 1; ctx.beginPath(); ctx.arc(0, 0, B.r * (1 + 0.45 * U.ease.out(ring)), 0, 6.3); ctx.stroke(); }
      ctx.scale(k, k);
      ctx.globalAlpha = on ? (pushed ? 0.95 : 0.75) : 0.42;
      ctx.fillStyle = hot ? col : '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, B.r, 0, 6.3); ctx.fill(); ctx.stroke();
      // the meter runs round the rim
      ctx.strokeStyle = hot ? '#fff' : col; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, B.r - 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (S.meter / MAX)); ctx.stroke();
      ctx.fillStyle = hot ? '#fff' : on ? INK : '#8e897f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'italic 24px ' + UI.FONT; ctx.fillText('H', 0, -4);
      ctx.font = '700 10px ' + UI.FONT2; ctx.fillText(c === 'burst' ? 'BURST' : c === 'drive' ? 'DRIVE' : 'RUSH', 0, 13);
      ctx.restore();
    };
  }
})();
