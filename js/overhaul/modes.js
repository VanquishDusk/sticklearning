/* Stick Legends — OVERHAUL, part 6: ARCADE, on the title screen.

   THE CLIMB  floor after floor of fights, and a power card after every one of them. How high can you get?
   THE MOB    wave after wave, for points. The more stylish you fight, the more every KO is worth.

   Both run in one long Crowd match (crowd.js). The class here decides who turns up, keeps the score and draws its own bits. */
(function () {
  'use strict';
  const SL = window.SL, OV = SL.OV;
  if (!OV || !OV.Crowd) return;
  const U = SL.U, FX = SL.FX, UI = SL.UI, Art = SL.Art, INK = SL.INK, TAU = Math.PI * 2;
  const Au = () => SL.Audio, In = () => SL.Input;
  const go = (s) => SL.Game.go(s);
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

  // ---------------- the higher you climb, the stranger the sky ----------------
  Object.assign(SL.Arenas.LOOKS, {
    ovClouds: {
      sky: [[0, '#8cc3ea'], [0.46, '#c5e3f5'], [0.7, '#fff3df']], far: '#ffffff', farL: '#d6e6f0', mid: '#f4fafd', midS: '#b4cddd', midL: '#cfe0ea', near: '#e6f1f7', nearS: '#93b3c7', floor: '#fbf6ec', floorL: '#e0d9cb', line: INK,
      sun: { y: 300, r: 74, c: ['255,250,224', '255,226,150'] }, birds: true,
    },
    ovNight: {
      sky: [[0, '#1c2447'], [0.4, '#3a4a7c'], [0.7, '#7c8dbd']], far: '#4a5a8c', farL: '#394876', mid: '#35416c', midS: '#222b4d', midL: '#2b365d', near: '#2a3357', nearS: '#141a33', floor: '#d9deef', floorL: '#b3bcd9', line: INK,
      sun: { y: 260, r: 84, c: ['240,244,255', '184,197,232'], moon: true }, embers: '225,232,255', vig: 0.35,
    },
    ovVoid: {
      sky: [[0, '#0b0818'], [0.4, '#2a1650'], [0.7, '#7a3f9e']], far: '#4d2872', farL: '#371a56', mid: '#2f1649', midS: '#190a2b', midL: '#241038', near: '#200e33', nearS: '#0a0412', floor: '#e4d6f0', floorL: '#c3addb', line: INK,
      sun: { y: 330, r: 150, c: ['255,190,240', '150,80,220'], moon: true }, rays: '230,150,255', embers: '255,210,255', spires: true, glow: '220,120,255', braziers: true, vig: 0.5,
    },
  });
  /** draw something of the base game's with a few of its words changed. list: [[pattern, new text]] */
  function reword(ctx, list, draw) {
    const own = CanvasRenderingContext2D.prototype.fillText;
    ctx.fillText = function (s, ...r) { for (const [a, b] of list) if (typeof s === 'string' && a.test(s)) s = s.replace(a, b); own.call(this, s, ...r); };
    try { draw(); } finally { delete ctx.fillText; }
  }
  /** how much harder it gets with every floor (or wave): the mob's health and blows, and the roster's. k: a share of everybody's health to start from */
  const UP = { climb: { hp: 1.1, dmg: 1.1, rhp: 1.07, rdmg: 1.065 }, mob: { k: 0.55, hp: 1.04, dmg: 1.06, rhp: 1.03, rdmg: 1.04 } };
  const LOOK = ['base', 'ovClouds', 'hard', 'ovNight', 'final', 'ovVoid', 'hardFinal'];

  // =====================================================================
  // what the two have in common
  // =====================================================================
  /** best so far: OV.data()[mode] = { easy, normal, hard } */
  const bestOf = (mode, level) => ((OV.data()[mode] || {})[level] || 0);
  function record(mode, level, v) {
    const b = OV.data()[mode] || {};
    if (v <= (b[level] || 0)) return false;
    b[level] = v; OV.save({ [mode]: b });
    return true;
  }
  /** who can turn up: everybody you've got, minus the one you're playing and the ones who don't work as a crowd */
  function rivals(m, big) {
    const own = m.player.def.base ? m.player.def.base.id : m.player.def.id, no = { mixup: 1 };
    if (big) { no.bragg = 1; no.mio = 1; }
    return U.shuffle(SL.Unlocks.available().filter((d) => d.id !== own && !no[d.id]));
  }
  const LV = { easy: 0, normal: 1, hard: 2 };

  const OFTEN = { punk: 7, dasher: 4, slinger: 2, bomber: 3, guard: 3, brute: 1 };

  class Show {
    constructor(m) {
      this.m = m; this.queue = []; this.next = 0; this.t = 0; this.cap = 5; this.banner = null; this.pops = []; this.hurt = 0;
      this.dmg0 = m.dmgMul; this.best = 0; this.fresh = false;
    }
    /** let them in a few at a time */
    feed(dt) {
      this.next -= dt;
      if (this.next > 0 || !this.queue.length) return;
      const m = this.m, L = m.foes();
      if (L.length >= this.cap) return;
      const q = this.queue.shift();
      if (q.def) { const f = m.rival(q.def, q); if (q.giant) f.giant = true; } else m.mob(q.kind, q);
      this.next = q.def ? 0.4 : L.length < 4 ? 0.09 : U.rand(0.15, 0.4);
    }
    left() { return this.queue.length + this.m.foes().length; }
    harder(U1, n) { const k = U1.k || 1; this.m.hpMul = k * Math.pow(U1.hp, n - 1); this.m.dmgMul = this.dmg0 * Math.pow(U1.dmg, n - 1); this.rhp = k * Math.pow(U1.rhp, n - 1); this.rdmg = this.dmg0 * Math.pow(U1.rdmg, n - 1); }
    say(big, sub, col) { this.banner = { big, sub, col, t: 0 }; Au().play('taiko', 0.7); }
    /** the kinds of nobody who turn up this far in. A mob is mostly punks */
    pool(n, at) { const L = []; for (const k in at) if (n >= at[k]) for (let i = 0; i < OFTEN[k]; i++) L.push(k); return L; }
    tick(dt) { this.t += dt; if (this.banner && (this.banner.t += dt) > 1.7) this.banner = null; }
    hex(ctx, big, label, sub) {
      const x = 640, y = 50;
      ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + Math.PI / 6; ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 36); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      Art.text(ctx, String(big), x, y + 15, { size: String(big).length > 2 ? 32 : 42, color: INK });
      Art.text(ctx, label, x, y + 56, { size: 18, font: UI.FONT2, weight: '700', color: INK, stroke: '#fff', sw: 4 });
      if (sub) Art.text(ctx, sub, x, 172, { size: 16, font: UI.FONT2, weight: '700', color: '#6b665e', stroke: '#fff', sw: 4 });
    }
    drawBanner(ctx) {
      const b = this.banner; if (!b) return;
      const a = Math.min(1, b.t / 0.12) * Math.min(1, (1.7 - b.t) / 0.25), inn = 1 - U.ease.out(U.clamp(b.t / 0.22, 0, 1)), y = 262;
      ctx.save(); ctx.globalAlpha = a;
      UI.slant(ctx, -40 - inn * 700, y - 66, 1360, 104, 30, 'rgba(28,27,31,0.92)'); UI.slant(ctx, -40 + inn * 700, y + 42, 1360, 7, 3, b.col);
      ctx.translate(640 - inn * 260, y); UI.title(ctx, b.big, 0, b.sub ? 0 : 14, 72, { color: '#fff', outer: false });
      if (b.sub) { ctx.font = '700 21px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = b.col; ctx.fillText(b.sub, 0, 26); }
      ctx.restore();
    }
    result(ctx, k) {
      const m = this.m, q = m.player, S = OV.st(q), x = 44 - (1 - k) * 240, y = 120, w = 640, c = q.def.colors;
      ctx.save(); ctx.globalAlpha = k;
      UI.slant(ctx, x + 8, y + 8, w, 470, 22, c.main); UI.slant(ctx, x, y, w, 470, 22, 'rgba(255,255,255,0.97)', INK, 4);
      UI.portrait(ctx, q.def, x + 88, y + 78, 48, m.t, false);
      Art.text(ctx, this.NAME, x + 156, y + 50, { size: 20, font: UI.FONT2, weight: '700', align: 'left', color: '#8e897f' });
      UI.title(ctx, this.head(), x + 154, y + 110, 62, { align: 'left', color: c.main });
      if (this.fresh) { ctx.save(); ctx.translate(x + w - 104, y + 62); ctx.rotate(0.12); const z = 1 + 0.05 * Math.sin(m.t * 7); ctx.scale(z, z); UI.slant(ctx, -72, -24, 144, 46, 10, '#d9362b', INK, 3); Art.text(ctx, 'NEW BEST!', 0, 9, { size: 27, italic: true, color: '#fff' }); ctx.restore(); } else Art.text(ctx, 'BEST  ' + this.bestText(), x + w - 40, y + 50, { size: 18, font: UI.FONT2, weight: '700', align: 'right', color: '#8e897f' });
      const cells = [['KNOCKED OUT', m.kos], ['BEST COMBO', q.maxCombo + ' HITS'], ['TIME', clock(m.runT)], ['STYLE', OV.RANKS[S.peak]], ['PARRIES', S.parries], ['DODGES', S.dodges]];
      cells.forEach((q2, i) => {
        const cx = x + 118 + (i % 3) * 200, cy = y + 176 + Math.floor(i / 3) * 82;
        Art.text(ctx, q2[0], cx, cy, { size: 15, font: UI.FONT2, weight: '700', color: '#8e897f' });
        Art.text(ctx, String(q2[1]), cx, cy + 36, { size: 34, italic: true, color: i === 3 ? OV.RANK_COL[S.peak] : INK });
      });
      this.more(ctx, x + 30, y + 318, w - 60);
      ctx.restore();
      m.resultMenu.draw(ctx);
    }
    more() {}
    hud() {}
    fell() {}
    over() {}
    between() {}
  }

  // =====================================================================
  // THE MOB
  // =====================================================================
  const WORTH = { punk: 100, dasher: 130, slinger: 130, bomber: 120, guard: 170, brute: 500 }, COST = { punk: 1, dasher: 1.4, slinger: 1.4, bomber: 1.3, guard: 1.8, brute: 5 };
  const RANKX = [1, 1.25, 1.5, 2, 2.5, 3, 4];

  class Mob extends Show {
    constructor(m) {
      super(m);
      this.NAME = 'THE MOB'; this.wave = 0; this.score = 0; this.shown = 0; this.pop = 0; this.gap = 0; this.level = m.o.level; this.best = bestOf('mob', this.level);
    }
    head() { return fmt(this.score); }
    bestText() { return fmt(this.best); }
    begin() { this.start(); }
    start() {
      const m = this.m, w = ++this.wave, big = w % 5 === 0;
      this.harder(UP.mob, w); m.max = Math.max(1, Math.min(5, 2 + Math.floor(w / 3)) + m.lv); m.pace = Math.min(2.2, 1.1 + 0.06 * w) * (1 + 0.18 * m.lv);
      this.cap = Math.min(14, 6 + Math.floor(w * 0.7)); this.q0 = m.player.hp;
      const P = this.pool(w, { punk: 1, dasher: 2, bomber: 3, slinger: 4, guard: 5, brute: 7 });
      let b = 7 + w * 1.9; const L = [];
      if (big) {
        // every fifth wave somebody comes in person
        if (w % 10 === 0) { L.push({ def: rivals(m, true)[0], hp: 0.5 * this.rhp, level: this.level, giant: true, size: 1.4, dmg: 0.8 * this.rdmg }); } else L.push({ kind: 'brute', elite: true });
        b *= 0.7;
      }
      while (b > 0) { const k = U.pick(P); b -= COST[k]; L.push({ kind: k, elite: w > 6 && Math.random() < 0.08 }); }
      const first = big ? L.shift() : null; U.shuffle(L); if (first) L.splice(2, 0, first);
      this.queue = L; this.next = 0.5; this.gap = 0;
      if (OV.mobWave) OV.mobWave(m, w);
      this.say('WAVE ' + w, big ? (w % 10 === 0 ? 'SOMEBODY BIG IS COMING' : 'A BIG ONE IS COMING') : L.length + ' TO KNOCK OUT', m.player.def.colors.light || '#fff');
    }
    mult() { return RANKX[OV.st(this.m.player).rank]; }
    fell(e) {
      const v = Math.round(((e.rival ? 2000 : WORTH[e.grunt] * (e.elite ? 2.5 : 1)) * (1 + this.wave * 0.04) * this.mult()) / 10) * 10;
      this.add(v, e.x, e.y - 130);
      const r = Math.random();
      if (e.rival) this.m.spill(e, 0.35, 100); else if (e.grunt === 'brute') this.m.spill(e, 0.12, 40); else if (r < 0.13) this.m.spill(e, 0.045, 0); else if (r < 0.23) this.m.spill(e, 0, 18);
    }
    add(v, x, y) { this.score += v; this.pop = 1; FX.text(x, y, '+' + fmt(v), '#d99a00', 24); if (record('mob', this.level, this.score)) this.fresh = true; }
    update(dt) {
      this.feed(dt);
      const m = this.m, q = m.player;
      if (this.left() > 0) { this.gap = 0; return; }
      if (!this.gap) {
        const bonus = 200 * this.wave, clean = q.hp >= this.q0;
        this.add(bonus, q.x, q.y - 180); if (clean) this.add(bonus * 2, q.x, q.y - 215);
        const h = Math.min(q.maxHp - q.hp, Math.round(q.maxHp * 0.06)); q.hp += h;
        this.say('WAVE CLEARED', '+' + fmt(bonus) + (clean ? '   ·   NOT A SCRATCH  +' + fmt(bonus * 2) : ''), '#7fe0a0'); Au().play('cheer', 0.7);
      }
      this.gap += dt;
      if (this.gap > 1.4) this.start();
    }
    tick(dt) { super.tick(dt); this.shown = this.shown + 1 >= this.score ? this.score : U.damp(this.shown, this.score, 9, dt); this.pop = Math.max(0, this.pop - dt * 4); }
    hud(ctx) {
      const m = this.m;
      this.hex(ctx, this.wave, 'WAVE', this.left() ? this.left() + ' LEFT' : '');
      const R = m.fighters.some((e) => e.rival && e.hp > 0), y = R ? 168 : 62, k = this.mult(), r = OV.st(m.player).rank, z = 1 + this.pop * 0.12;
      Art.text(ctx, 'SCORE', 1218, y - 26, { size: 16, font: UI.FONT2, weight: '700', align: 'right', color: '#6b665e', stroke: '#fff', sw: 4 });
      ctx.save(); ctx.translate(1218, y + 14); ctx.scale(z, z); UI.title(ctx, fmt(this.shown), 0, 0, 46, { align: 'right', color: INK }); ctx.restore();
      ctx.save(); ctx.translate(1218, y + 44); UI.title(ctx, '×' + k, 0, 0, 28, { align: 'right', color: OV.RANK_COL[r] }); ctx.restore();
      if (this.best) Art.text(ctx, this.score >= this.best ? 'NEW BEST' : 'BEST ' + fmt(this.best), 1160, y + 42, { size: 16, font: UI.FONT2, weight: '700', align: 'right', color: '#6b665e', stroke: '#fff', sw: 4 });
      this.drawBanner(ctx);
    }
    more(ctx, x, y, w) {
      Art.text(ctx, 'YOU GOT TO WAVE ' + this.wave, x + w / 2, y + 44, { size: 34, italic: true, color: INK });
      Art.text(ctx, 'fight stylish: every rank makes a KO worth more, up to ×4 at SSS', x + w / 2, y + 78, { size: 16, font: UI.FONT2, weight: '700', color: '#8e897f' });
    }
  }

  // =====================================================================
  // THE CLIMB
  // =====================================================================
  /** floors with a catch */
  const TWIST = [
    { from: 4, name: 'BOMB SQUAD', kinds: ['bomber'], count: 0.9 },
    { from: 4, name: 'RUSH HOUR', kinds: ['dasher'], count: 0.9 },
    { from: 6, name: 'TINY TERRORS', kinds: ['punk', 'dasher'], count: 1.6, o: { small: 0.62, hp: 0.5 } },
    { from: 7, name: 'SHIELD WALL', kinds: ['guard', 'guard', 'slinger'], count: 0.7 },
    { from: 7, name: 'ROCK SLIDE', kinds: ['slinger', 'slinger', 'punk'], count: 0.9 },
    { from: 9, name: 'HEAVYWEIGHTS', kinds: ['brute'], count: 0.24 },
    { from: 9, name: 'GLASS FLOOR', sub: 'EVERYBODY HITS TWICE AS HARD', glass: true, count: 1 },
    { from: 12, name: 'THE CROWD', kinds: ['punk'], count: 2.1, o: { hp: 0.6 }, cap: 12 },
  ];
  function planOf(n) {
    const k = n % 5;
    if (k === 0) return { kind: 'giant', name: 'GIANT' };
    if (k === 3) return n < 12 ? { kind: 'duel', name: 'DUEL' } : { kind: 'duo', name: n < 22 ? 'TWO ON ONE' : 'THREE ON ONE' };
    const T = TWIST.filter((t) => n >= t.from);
    if (T.length && (k === 4 || (k === 2 && n > 6) || (k === 1 && n > 15))) { const t = U.pick(T); return Object.assign({ kind: 'mob' }, t); }
    return { kind: 'mob', name: 'KNOCK THEM OUT', count: 1 };
  }

  class Climb extends Show {
    constructor(m) {
      super(m);
      m.deck = {};
      this.NAME = 'THE CLIMB'; this.floor = 0; this.level = m.o.level; this.best = bestOf('climb', this.level); this.swaps = 1; this.done = 0; this.hand = []; this.sel = 1; this.pt = 0; this.met = [];
    }
    head() { return 'FLOOR ' + this.floor; }
    bestText() { return 'FLOOR ' + this.best; }
    begin() { this.start(1); }
    start(n) {
      const m = this.m, q = m.player, P = (this.plan = planOf(n)), L = [];
      this.floor = n; this.done = 0; m.phase = 'fight';
      if (n > 1 && record('climb', this.level, n)) this.fresh = true;
      if (OV.climbFloor) OV.climbFloor(m, n);
      this.harder(UP.climb, n); m.max = Math.max(1, Math.min(5, 2 + Math.floor(n / 4)) + m.lv); m.pace = Math.min(2.2, 1.05 + 0.05 * n) * (1 + 0.18 * m.lv);
      this.cap = P.cap || Math.min(12, 6 + Math.floor(n / 3));
      m.glass = !!P.glass;
      const lv = ['easy', 'normal', 'hard'][U.clamp(LV[this.level] - 1 + (n >= 8 ? 1 : 0) + (n >= 18 ? 1 : 0), 0, 2)];
      const who = (big) => { const R = rivals(m, big), F = R.filter((d) => this.met.indexOf(d.id) < 0), d = (F.length ? F : R)[0]; this.met.push(d.id); if (this.met.length > 14) this.met.shift(); return SL.Skins.has(d.id) && Math.random() < 0.5 ? SL.Skins.forPlay(d) : d; };
      const rh = this.rhp, rd = this.rdmg, foes = Math.min(34, 9 + Math.round(n * 1.1));
      let sub = P.sub;
      if (P.kind === 'duel') { const d = who(); L.push({ def: d, hp: 0.5 * rh, level: lv, dmg: rd }); sub = 'VS ' + d.name; } else if (P.kind === 'duo') { const N = n < 22 ? 2 : 3; for (let i = 0; i < N; i++) L.push({ def: who(), hp: (N === 2 ? 0.34 : 0.27) * rh, level: lv, dmg: 0.8 * rd }); sub = L.map((q2) => q2.def.name).join('  ·  '); } else if (P.kind === 'giant') {
        const d = who(true);
        L.push({ def: d, hp: 0.72 * rh, level: lv, size: 1.55, giant: true, dmg: 1.15 * rd, name: 'GIANT ' + d.name }); sub = d.name + ', BUT BIGGER';
        for (let i = 0; i < Math.floor(n / 5); i++) L.push({ kind: 'punk' });
      } else {
        const K = P.kinds || this.pool(n, { punk: 1, dasher: 2, slinger: 4, bomber: 6, guard: 7, brute: 9 }), N = Math.max(2, Math.round(foes * (P.count || 1)));
        for (let i = 0; i < N; i++) { const k = U.pick(K); L.push(Object.assign({ kind: k, elite: n > 5 && !P.o && Math.random() < 0.09 }, P.o)); }
        if (!sub) sub = N + ' TO KNOCK OUT';
      }
      this.queue = L; this.next = 0.7; this.total = L.length;
      const S = OV.st(q), k = OV.has(q, 'pocket');
      if (k) OV.gain(q, (k * 100) / OV.gainK(q));
      S.counter = 0;
      this.say('FLOOR ' + n, P.kind === 'mob' && P.name !== 'KNOCK THEM OUT' ? P.name + '  ·  ' + sub : sub, q.def.colors.light || '#fff');
    }
    fell(e) {
      if (e.rival) this.m.spill(e, e.giant ? 0.22 : 0.1, 60);
      else if (e.grunt === 'brute') this.m.spill(e, 0.07, 30);
      else { const r = Math.random(); if (r < 0.1) this.m.spill(e, 0.035, 0); else if (r < 0.2) this.m.spill(e, 0, 16); }
      if (!this.left() && !this.done) this.m.cam.zoomPunch(0.1);
    }
    update(dt) {
      const m = this.m, q = m.player;
      this.feed(dt);
      if (this.left() > 0) { this.done = 0; return; }
      if (!this.done) {
        const heal = 0.15 + 0.12 * OV.has(q, 'aid'), h = Math.min(q.maxHp - q.hp, Math.round(q.maxHp * heal));
        q.hp += h; if (h > 0) FX.text(q.x, q.y - 150, '+' + h, '#2c9b52', 30);
        if (this.plan.kind === 'giant') this.swaps++;
        this.say('FLOOR CLEARED', h > 0 ? '+' + h + ' HEALTH' : null, '#7fe0a0'); Au().play('cheer', 0.7); Au().play('ching', 0.8);
      }
      this.done += dt;
      if ((this.done > 1.5 && (q.onGround || q.def.fly) && !q.isBusy() && !q.isHit()) || this.done > 5) this.deal();
    }

    // ---- between floors: pick a card, go up ----
    deal() {
      const m = this.m;
      this.hand = OV.deal(m, this.plan.kind === 'giant');
      if (!this.hand.length) { this.rise(); return; }
      m.phase = 'pick'; this.pt = 0; this.sel = 1; this.took = -1; this.banner = null; this.quiet = 0;
      m.target = null; m.hitboxes.length = 0; m.player.combo = 0;
      In().q.length = 0;
      Au().play('card', 1);
    }
    rect(i) { const n = this.hand.length, w = 272, g = 30; return { x: 640 - (n * w + (n - 1) * g) / 2 + i * (w + g), y: 196, w, h: 366 }; }
    swapRect() { return { x: 520, y: 640, w: 240, h: 42 }; }
    take(i) {
      if (this.took >= 0 || !this.hand[i]) return;
      this.took = i; this.tt = 0; this.sel = i;
      const m = this.m, q = m.player;
      OV.take(m, this.hand[i]);
      Au().play('jackpot', 0.5); Au().play('select');
      FX.ring(q.x, q.y - 56, { r0: 10, r1: 180, life: 0.5, color: '255,255,255', w: 10 }); FX.ring(q.x, q.y - 56, { r0: 10, r1: 130, life: 0.4, color: OV.rgb(q), w: 8 });
    }
    rise() { const m = this.m; m.phase = 'rise'; this.pt = 0; this.up = false; m.player.setState('air', true); m.player.onGround = false; Au().play('sonic', 0.8); FX.rockBurst(m.player.x, -4, 14, 460, 1, 0); FX.dust(m.player.x, 0, 12); m.cam.shake(9); }
    between(dt) {
      const m = this.m, q = m.player, I = In();
      this.pt += dt;
      if (m.phase === 'pick') {
        q.update(dt); m.updateEnts(dt);
        if (this.took >= 0) { this.tt += dt; if (this.tt > 0.5) this.rise(); return; }
        // somebody still hammering J from the fight shouldn't take a card by accident: it only counts after a pause
        const calm = (this.quiet += dt) > 0.4, J = I.keyPressed('KeyJ') || I.keyPressed('KeyZ') || I.keyPressed('Space');
        if (J) this.quiet = 0;
        if (this.pt < 0.42) { I.mouse.clicked = false; return; }
        const n = this.hand.length;
        if (I.hit('mLeft')) { this.sel = (this.sel + n - 1) % n; Au().play('ui', 0.6); }
        if (I.hit('mRight')) { this.sel = (this.sel + 1) % n; Au().play('ui', 0.6); }
        for (let i = 0; i < n; i++) {
          const on = UI.inRect(I.mouse.x, I.mouse.y, this.rect(i));
          if (on && I.mouse.moved && this.sel !== i) { this.sel = i; Au().play('ui', 0.6); }
          if ((on && I.mouse.clicked) || I.keyPressed('Digit' + (i + 1))) { I.mouse.clicked = false; this.take(i); return; }
        }
        if (this.swaps > 0 && (I.keyPressed('KeyR') || (I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, this.swapRect())))) { I.mouse.clicked = false; this.swaps--; this.hand = OV.deal(m, this.plan.kind === 'giant'); this.pt = 0.1; Au().play('card', 1); return; }
        if ((J && calm) || I.hit('confirm')) this.take(this.sel);
        return;
      }
      // up through the ceiling: a leap, the next floor slides past, and down onto it
      const t = this.pt;
      m.updateEnts(dt);
      if (t < 0.5) { q.vy = -1000 - t * 6400; q.y += q.vy * dt; q.vx = 0; q.ghost(0.08); q.st += dt; q.visual(dt); } else if (!this.up) {
        this.up = true;
        m.ents.length = 0; m.hitboxes.length = 0; FX.reset();
        m.as.look = LOOK[Math.floor(this.floor / 5) % LOOK.length];
        q.x = m.arena.width / 2; q.y = -900; q.vy = 900; q.vx = 0; m.cam.x = q.x; Au().play('whoosh', 1);
      } else if (t > 0.62) {
        q.vy = 1500; q.y += q.vy * dt; q.visual(dt);
        if (q.y >= 0) {
          q.y = 0; q.vy = 0; q.onGround = true; q.jumps = q.maxJumps; q.setState('land', true);
          FX.ring(q.x, -3, { r0: 14, r1: 170, life: 0.3, color: OV.rgb(q), w: 8, flat: 0.24 }); FX.rockBurst(q.x, -4, 12, 420, 1, 0); FX.dust(q.x, 0, 12); m.cam.shake(12); Au().play('quake', 0.7);
          In().q.length = 0;
          this.start(this.floor + 1);
        }
      }
      m.focus = t < 0.5 ? { x: q.x, y: Math.max(q.y - 60, -760), z: 0.95, k: 9 } : null;
    }
    save(q) {
      // EXTRA LIFE
      const m = this.m;
      if (!OV.has(q, 'life')) return false;
      m.deck.life--;
      q.interrupt(); q.hp = Math.round(q.maxHp * 0.5); q.spin = 0; q.grav = 1; q.koGround = false; q.onGround = q.y >= -1; q.toFree(); q.inv = 2.2;
      FX.ring(q.x, q.y - 56, { r0: 20, r1: 420, life: 0.55, color: '54,177,96', w: 18 }); m.flash('255,255,255', 0.8); m.hitstop = 0.18; m.cam.shake(16);
      for (const e of m.foes()) if (Math.abs(e.x - q.x) < 420) e.takeHit({ dmg: 40, kb: [640, -520], launch: true, heavy: true, stun: 0.6, spin: 8, unblockable: true, blast: true, passive: true, x: q.x, element: q.def.element }, q, e.x, e.y - 60);
      FX.text(q.x, q.y - 170, 'EXTRA LIFE!', '#2c9b52', 40); Au().play('jackpot', 0.8); Au().play('boom', 0.8);
      return true;
    }
    /** the cards you hold, small, in a row */
    held(ctx, x, y, s, per, dir) {
      const D = this.m.deck, L = OV.CARDS.filter((c) => D[c.id] > 0);
      L.forEach((c, i) => {
        const cx = x + dir * (i % per) * (s + 5), cy = y + Math.floor(i / per) * (s + 5);
        UI.slant(ctx, cx - s / 2, cy - s / 2, s, s, s * 0.12, '#fff', OV.RARE[c.rar].col, 2.5);
        OV.cardPic(ctx, c.id, cx, cy, s * 0.72);
        if (D[c.id] > 1) Art.text(ctx, '×' + D[c.id], cx + s * 0.42, cy + s * 0.52, { size: s * 0.5, italic: true, align: 'right', color: INK, stroke: '#fff', sw: 4 });
      });
      return L.length;
    }
    hud(ctx) {
      const m = this.m, L = this.left();
      this.hex(ctx, this.floor, m.phase === 'fight' && this.plan.kind !== 'mob' ? this.plan.name : 'FLOOR', L > 1 ? L + ' LEFT' : '');
      const R = m.fighters.filter((e) => e.rival && e.hp > 0).length;
      this.held(ctx, R ? 1240 : 1204, R > 1 ? 60 + R * 40 : R ? 150 : 32, 34, 12, -1);
      this.drawBanner(ctx);
    }
    /** drawn over everything: the cards, and the floor going by */
    cover(ctx) {
      const m = this.m, q = m.player;
      if (m.phase === 'rise') {
        // a storey passing: its underside, the slab, its floor
        const u = U.clamp((this.pt - 0.3) / 0.42, 0, 1); if (u <= 0 || u >= 1) return;
        const y = -900 + u * 1900;
        ctx.fillStyle = INK; ctx.fillRect(0, y, 1280, 800); ctx.fillStyle = q.def.colors.main; ctx.fillRect(0, y + 14, 1280, 10); ctx.fillRect(0, y + 776, 1280, 10);
        UI.title(ctx, 'FLOOR ' + (this.floor + 1), 640, y + 450, 170, { color: '#fff', outer: false });
        return;
      }
      if (m.phase !== 'pick') return;
      const k = U.ease.out(U.clamp(this.pt / 0.35, 0, 1)), out = this.took >= 0 ? U.clamp(this.tt / 0.4, 0, 1) : 0, a = k * (1 - out);
      ctx.fillStyle = 'rgba(246,242,234,' + 0.8 * a + ')'; ctx.fillRect(0, 0, 1280, 720);
      ctx.save(); ctx.globalAlpha = a;
      UI.title(ctx, 'FLOOR ' + this.floor + ' CLEARED', 640, 92, 68, { color: q.def.colors.main });
      ctx.font = '700 20px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText('Take one. You keep it for the rest of the climb.', 640, 128);
      ctx.restore();
      this.hand.forEach((id, i) => {
        const on = i === this.sel, r = this.rect(i), inn = 1 - U.ease.out(U.clamp((this.pt - i * 0.07) / 0.3, 0, 1)), won = this.took === i;
        ctx.save();
        ctx.globalAlpha = won ? 1 - out * out : 1 - out;
        ctx.translate(r.x + r.w / 2, r.y + r.h / 2 + inn * 520 - (on ? 12 : 0) + (won ? 0 : out * 90));
        if (won) ctx.scale(1 + out * 0.25, 1 + out * 0.25);
        drawCard(ctx, id, m.deck[id] || 0, on, m.t, won); ctx.restore();
      });
      ctx.save(); ctx.globalAlpha = a;
      const touch = In().touchMode, s = this.swapRect();
      if (this.swaps > 0) {
        UI.slant(ctx, s.x, s.y, s.w, s.h, 10, '#fff', INK, 2.5);
        const tx = touch ? s.x + 30 : OV.drawKeys(ctx, ['R'], s.x + 20, s.y + s.h / 2, 22) + 10;
        ctx.font = '700 17px ' + UI.FONT2; ctx.textAlign = 'left'; ctx.fillStyle = INK; ctx.fillText('SWAP THEM ALL  (' + this.swaps + ')', tx, s.y + 27);
      }
      if (!touch) { ctx.font = '700 16px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = '#6b665e'; ctx.fillText('A D  choose   ·   J / ENTER  take   ·   or press 1 2 3, or click', 640, 612); }
      this.held(ctx, 46, 676, 36, 12, 1);
      ctx.restore();
    }
    more(ctx, x, y, w) {
      const D = this.m.deck, L = OV.CARDS.filter((c) => D[c.id] > 0);
      Art.text(ctx, L.length ? 'YOUR CARDS' : 'NO CARDS YET: CLEAR A FLOOR TO PICK ONE', x + w / 2, y + 2, { size: 15, font: UI.FONT2, weight: '700', color: '#8e897f' });
      const s = L.length > 20 ? 38 : 48, per = Math.floor(w / (s + 5));
      this.held(ctx, x + w / 2 - ((Math.min(L.length, per) - 1) * (s + 5)) / 2, y + 18 + s / 2, s, per, 1);
    }
    /** on the pause screen: what you hold, and (while they still fit) what each one does */
    paused(ctx) {
      const D = this.m.deck, L = OV.CARDS.filter((c) => D[c.id] > 0), x = 878, y = 132, told = L.length < 8, cols = told ? 1 : 2, rows = Math.max(1, Math.ceil(L.length / cols)), step = told ? 36 : Math.min(24, 252 / rows);
      UI.slant(ctx, x, y, 372, 46 + rows * step, 10, 'rgba(255,255,255,0.96)', INK, 2.5);
      Art.text(ctx, 'YOUR CARDS', x + 22, y + 28, { size: 22, italic: true, align: 'left', color: INK });
      ctx.textAlign = 'left';
      if (!L.length) { ctx.font = '600 14px ' + UI.FONT2; ctx.fillStyle = '#77726a'; ctx.fillText('clear a floor to pick your first one', x + 20, y + 58); }
      L.forEach((c, i) => {
        const cx = x + 30 + Math.floor(i / rows) * 172, cy = y + (told ? 55 : 51) + (i % rows) * step;
        OV.cardPic(ctx, c.id, cx, cy, told ? 27 : 20);
        ctx.font = '700 14px ' + UI.FONT2; ctx.fillStyle = OV.RARE[c.rar].col; ctx.fillText(c.name + (D[c.id] > 1 ? ' ×' + D[c.id] : ''), cx + (told ? 24 : 17), cy + (told ? -2 : 5));
        if (told) { ctx.font = '600 13px ' + UI.FONT2; ctx.fillStyle = INK; ctx.fillText(c.text, cx + 24, cy + 13, 300); }
      });
    }
  }
  /** one card, centred on 0,0 */
  function drawCard(ctx, id, have, on, t, won) {
    const c = OV.card(id), R = OV.RARE[c.rar], w = 272, h = 366, x = -w / 2, y = -h / 2;
    ctx.lineJoin = 'round';
    ctx.fillStyle = on ? R.col : 'rgba(28,27,31,0.18)'; ctx.fillRect(x + 9, y + 9, w, h);
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = R.col; ctx.fillRect(x, y, w, 36);
    if (c.rar === 'epic') { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, 36); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; const sx = x + ((t * 170) % (w + 160)) - 80; UI.slant(ctx, sx, y, 46, 36, 18, 'rgba(255,255,255,0.45)'); ctx.restore(); }
    ctx.strokeStyle = INK; ctx.lineWidth = on ? 5 : 3; ctx.strokeRect(x, y, w, h); ctx.beginPath(); ctx.moveTo(x, y + 36); ctx.lineTo(x + w, y + 36); ctx.stroke();
    Art.text(ctx, R.name, 0, y + 25, { size: 17, font: UI.FONT2, weight: '700', color: '#fff' });
    ctx.fillStyle = '#f3efe7'; ctx.beginPath(); ctx.arc(0, y + 126, 66, 0, TAU); ctx.fill();
    const b = on ? 1 + 0.04 * Math.sin(t * 6) : 1;
    OV.cardPic(ctx, id, 0, y + 126, 100 * b * (won ? 1.1 : 1));
    UI.title(ctx, c.name, 0, y + 232, c.name.length > 12 ? 31 : 36, { color: INK, outer: false });
    ctx.font = '700 18px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = '#4a4640';
    let ln = '', yy = y + 262;
    for (const wd of c.text.split(' ')) { const q = ln ? ln + ' ' + wd : wd; if (ctx.measureText(q).width > w - 40 && ln) { ctx.fillText(ln, 0, yy); ln = wd; yy += 22; } else ln = q; }
    ctx.fillText(ln, 0, yy);
    // how many of it you have, and how many you can
    if (c.max > 1) for (let i = 0; i < c.max; i++) { const px = (i - (c.max - 1) / 2) * 17, py = y + h - 20; ctx.fillStyle = i < have ? R.col : '#fff'; ctx.strokeStyle = i < have ? INK : '#b9b4ab'; ctx.lineWidth = 2; ctx.fillRect(px - 5, py - 5, 10, 10); ctx.strokeRect(px - 5, py - 5, 10, 10); }
  }

  // ---------------- what a Crowd needs to know about all that ----------------
  const C = OV.Crowd.prototype, up0 = C.update, rn0 = C.render, dp0 = C.drawPause;
  C.update = function (dt) {
    up0.call(this, dt);
    if (this.paused || this.phase === 'result') return;
    this.D.tick(dt);
    if ((this.phase === 'pick' || this.phase === 'rise') && this.hitstop <= 0) this.D.between(dt);
  };
  C.render = function (ctx) { rn0.call(this, ctx); if (!this.paused && this.D.cover) { this.cam.screen(ctx); this.D.cover(ctx); UI.drawMute(ctx); } };
  C.drawPause = function (ctx) {
    // here the ultimate is there from the start, and it comes back
    const back = 'back after ' + this.ultEvery + ' KOs', u = this.player.def.ultimate, was = u.desc;
    u.desc = String(was || '').replace(/\s*Once per match[^.]*\./, '');
    try { reword(ctx, [[/at 50% health or lower/, back], [/ONCE PER MATCH/, back.replace('back after', 'BACK AFTER')]], () => dp0.call(this, ctx)); } finally { u.desc = was; }
    if (!this.showMoves && this.D.paused) this.D.paused(ctx);
  };
  // GLASS FLOOR
  OV.power.push((src, tg, h, m) => (m.glass ? 2 : 1));

  // =====================================================================
  // starting one
  // =====================================================================
  const MODES = {
    climb: { name: 'THE CLIMB', kanji: '塔', col: '#2b7fd9', title: 'ONE FLOOR AT A TIME', make: Climb, life: 1.25, sub: 'every floor you clear earns you a power card · your health carries over', blurb: ['Fight your way up, floor by floor.', 'Pick a power card after every one of them', 'and see how far your build takes you.'], best: (v) => 'FLOOR ' + v },
    mob: { name: 'THE MOB', kanji: '群', col: '#d9362b', title: 'YOU AGAINST ALL OF THEM', make: Mob, life: 1.3, sub: 'wave after wave · the better your style, the more every KO is worth', blurb: ['Wave after wave of stickmen, all at once.', 'Fight with style: the higher your rank,', 'the more every knockout is worth.'], best: fmt },
  };
  function play(mode, def, level) {
    const M = MODES[mode];
    const m = new OV.Crowd({
      a: SL.Skins.forPlay(def), level, life: M.life, director: (q) => new M.make(q),
      onEnd(r) {
        const on = () => { if (r.action === 'retry') play(mode, def, level); else if (r.action === 'pick') go(new Pick(mode)); else go(new SL.Scenes.Title()); };
        // somebody new turned up during the run: they get their moment first
        if (m.earned) go(new SL.Scenes.NewChallenger(m.earned, on)); else on();
      },
    });
    const s = Object.create(SL.Scenes.Battle.prototype);
    s.match = m;
    go(s);
  }
  OV.play = play;

  // ---------------- who are you taking in? (the usual fighter select) ----------------
  class Pick extends SL.Scenes.PlaySelect {
    constructor(mode) { super(); this.mode = mode; }
    layout() { super.layout(); this.trainRect = { x: -900, y: 0, w: 10, h: 10 }; }
    train() { Au().play('back'); }
    reopen() { const m = this.mode; return () => new Pick(m); }
    start() {
      const d = this.def() || U.pick(this.list);
      try { const P0 = JSON.parse(localStorage.getItem('sl_play')) || {}; P0.id = this.def() ? d.id : null; P0.level = this.level; localStorage.setItem('sl_play', JSON.stringify(P0)); } catch (e) { /* private mode */ }
      Au().play('select'); Au().play('clash');
      play(this.mode, d, this.level);
    }
    update(dt) {
      const I = In(), b = this.backRect;
      if (I.hit('back') || (b && I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, b))) { I.mouse.clicked = false; Au().play('back'); go(new Arcade(this.mode)); return; }
      super.update(dt);
    }
    draw(ctx) {
      // the same page, with its one line about tournaments swapped for ours
      const M = MODES[this.mode];
      reword(ctx, [[/^win a tournament.*/, M.name + ' · ' + M.sub], [/^WIN ON NORMAL.*/, 'NO CHAMPION SKIN YET'], [/^WIN ON HARD FOR.*/, '']], () => super.draw(ctx));
      const v = bestOf(this.mode, this.level);
      Art.text(ctx, v ? 'BEST  ' + M.best(v) : 'NO RECORD YET', 760, 566, { size: 26, italic: true, align: 'left', color: v ? M.col : '#9a958c', stroke: '#fff', sw: 5 });
    }
  }

  // ---------------- ARCADE: the two of them ----------------
  class Arcade {
    constructor(sel) {
      this.t = 0; this.ids = ['climb', 'mob']; this.sel = Math.max(0, this.ids.indexOf(sel)); this.data = OV.data();
      this.who = U.shuffle(SL.Unlocks.available().slice())[0];
      this.men = [];
      for (let i = 0; i < 9; i++) { const d = i ? OV.gruntDef(U.pick(['punk', 'dasher', 'slinger', 'guard', 'punk'])) : SL.Skins.forPlay(this.who), p = new SL.Puppet(d, 0.62 + (i ? U.rand(0, 0.16) : 0.1)); this.men.push({ p, d, ph: Math.random() * 6, off: i }); }
      this.hero = new SL.Puppet(SL.Skins.forPlay(this.who), 0.62); this.tmp = new Array(14).fill(0);
      FX.reset(); Au().playMusic('menu');
    }
    rect(i) { return { x: 152 + i * 502, y: 124, w: 474, h: 470 }; }
    pick() { Au().play('select'); go(new Pick(this.ids[this.sel])); }
    update(dt) {
      this.t += dt;
      const I = In(), b = this.backRect;
      UI.muteClick(); FX.update(dt);
      if (I.hit('back') || (b && I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, b))) { I.mouse.clicked = false; Au().play('back'); go(new SL.Scenes.Title()); return; }
      if (I.hit('mLeft') || I.hit('mRight')) { this.sel = 1 - this.sel; Au().play('ui', 0.5); }
      for (let i = 0; i < 2; i++) {
        if (!UI.inRect(I.mouse.x, I.mouse.y, this.rect(i))) continue;
        if (I.mouse.moved && this.sel !== i) { this.sel = i; Au().play('ui', 0.5); }
        if (I.mouse.clicked) { I.mouse.clicked = false; if (this.sel === i) { this.pick(); return; } this.sel = i; Au().play('ui'); }
      }
      if (this.t > 0.2 && I.hit('confirm')) { this.pick(); return; }
      // the little people on the cards
      const run = (p, x, y, f, ph, amp) => { SL.runPose(this.tmp, ph, amp); p.set(this.tmp, 30); p.place(x, y, f, true); p.glow = 0.3; p.update(dt); };
      const r1 = this.rect(1), t = this.t, A = this.sel === 1 ? 1 : 0.45;
      for (const q of this.men) { q.ph += dt * 12 * A; run(q.p, q.off ? r1.x + 150 - q.off * 25 + Math.sin(t * 1.4 + q.off) * 10 + (q.off % 2) * 26 : r1.x + 352 + Math.sin(t * 1.1) * 14, r1.y + 252, 1, q.ph, 1); }
      const r0 = this.rect(0), u = (t * (this.sel === 0 ? 0.55 : 0.25)) % 1;
      SL.copyPose(this.tmp, u < 0.5 ? SL.POSES.jump : SL.POSES.land); this.hero.set(this.tmp, 16); this.hero.place(r0.x + 237 + Math.sin(t * 0.7) * 30, r0.y + 206 - Math.sin(Math.min(1, u * 2) * Math.PI) * 58, 1, u >= 0.5); this.hero.glow = 0.3; this.hero.update(dt);
    }
    art(ctx, id, r) {
      ctx.save(); ctx.beginPath(); ctx.rect(r.x + 4, r.y + 4, r.w - 8, 262); ctx.clip();
      const M = MODES[id], cx = r.x + r.w / 2, t = this.t;
      ctx.fillStyle = '#f3efe7'; ctx.fillRect(r.x, r.y, r.w, 270);
      ctx.font = '900 210px ' + UI.JP; ctx.textAlign = 'center'; ctx.fillStyle = M.col; ctx.globalAlpha = 0.14; ctx.fillText(M.kanji, cx, r.y + 212); ctx.globalAlpha = 1;
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      if (id === 'climb') {
        // storeys going by, a card lit on each
        const v = (t * (this.sel === 0 ? 46 : 20)) % 118;
        for (let i = -1; i < 4; i++) {
          const y = r.y + i * 118 + v - 24;
          ctx.fillStyle = '#fff'; ctx.fillRect(cx - 168, y, 336, 12); ctx.strokeRect(cx - 168, y, 336, 12);
          const q = OV.CARDS[(i + 40 - Math.floor((t * (this.sel === 0 ? 46 : 20)) / 118) + 4000) % OV.CARDS.length], x = cx + (i % 2 ? 118 : -118);
          ctx.fillStyle = '#fff'; ctx.fillRect(x - 24, y - 66, 48, 62); ctx.strokeRect(x - 24, y - 66, 48, 62); ctx.fillStyle = OV.RARE[q.rar].col; ctx.fillRect(x - 22, y - 64, 44, 9);
          OV.cardPic(ctx, q.id, x, y - 30, 36);
        }
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 176, r.y); ctx.lineTo(cx + s * 176, r.y + 270); ctx.stroke(); }
        this.hero.draw(ctx);
      } else {
        ctx.beginPath(); ctx.moveTo(r.x, r.y + 252); ctx.lineTo(r.x + r.w, r.y + 252); ctx.stroke();
        ctx.strokeStyle = 'rgba(28,27,31,0.25)'; ctx.lineWidth = 3;
        for (let i = 0; i < 7; i++) { const x = r.x + r.w - ((t * (260 + i * 60) + i * 170) % (r.w + 120)), y = r.y + 60 + i * 26; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 70, y); ctx.stroke(); }
        for (let i = this.men.length - 1; i >= 0; i--) this.men[i].p.draw(ctx);
      }
      ctx.restore();
    }
    draw(ctx) {
      SL.Scenes.bg(ctx, this.t, { c0: MODES.climb.col, c1: MODES.mob.col });
      UI.title(ctx, 'ARCADE', 40, 80, 52, { align: 'left' });
      ctx.fillStyle = INK; ctx.fillRect(40, 92, 120, 5);
      ctx.font = '700 17px ' + UI.FONT2; ctx.textAlign = 'left'; ctx.fillStyle = '#77726a'; ctx.fillText('no brackets, no clock: just you, for as long as you last', 176, 98);
      this.ids.forEach((id, i) => {
        const r = this.rect(i), M = MODES[id], on = i === this.sel, cx = r.x + r.w / 2;
        ctx.save(); if (on) ctx.translate(0, -6);
        ctx.fillStyle = on ? M.col : 'rgba(28,27,31,0.14)'; ctx.fillRect(r.x + 9, r.y + 9, r.w, r.h);
        ctx.fillStyle = '#fff'; ctx.fillRect(r.x, r.y, r.w, r.h);
        this.art(ctx, id, r);
        ctx.strokeStyle = INK; ctx.lineWidth = on ? 5 : 3; ctx.strokeRect(r.x, r.y, r.w, r.h); ctx.beginPath(); ctx.moveTo(r.x, r.y + 266); ctx.lineTo(r.x + r.w, r.y + 266); ctx.stroke();
        UI.title(ctx, M.name, cx, r.y + 324, 58, { color: M.col });
        ctx.font = '700 17px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = INK;
        M.blurb.forEach((s, j) => ctx.fillText(s, cx, r.y + 354 + j * 21));
        const B = this.data[id] || {}, L = SL.Play.LEVELS.filter((l) => B[l]);
        ctx.fillStyle = on ? INK : '#8e897f'; ctx.fillRect(r.x + 2, r.y + r.h - 44, r.w - 4, 42);
        ctx.font = '700 17px ' + UI.FONT2; ctx.fillStyle = '#fff'; ctx.fillText(L.length ? 'BEST   ' + L.map((l) => l.toUpperCase() + ' ' + M.best(B[l])).join('   ·   ') : 'NO RECORD YET', cx, r.y + r.h - 17);
        ctx.restore();
      });
      ctx.font = '700 16px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = '#6b665e';
      if (!In().touchMode) ctx.fillText('A D  choose   ·   ENTER  go', 640, 640);
      this.backRect = UI.hint(ctx, In().touchMode ? '◀ BACK' : '[ESC] BACK', 30, 690);
      UI.drawMute(ctx);
    }
  }
  OV.Arcade = Arcade;

  // ---------------- the button on the title screen (only while the overhaul is on) ----------------
  const T = SL.Scenes.Title.prototype, tu0 = T.update;
  T.update = function (dt) {
    const M = this.menu;
    if (M && !M.ovArcade && OV.on() && SL.Play.hasKeyboard()) {
      M.ovArcade = true;
      const at = M.items.findIndex((q) => q.id === 'missions') + 1;
      M.items.splice(at, 0, { label: 'ARCADE', sub: 'The Climb · The Mob', id: 'ovArcade' });
      if (M.i >= at) M.i++;
      const mu0 = M.update;
      M.update = function (d) { const it = mu0.call(this, d); if (it && it.id === 'ovArcade') { go(new Arcade()); return null; } return it; };
    }
    tu0.call(this, dt);
  };
})();
