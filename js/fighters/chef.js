/* Stick Legends — CHEF, The Head Chef.
   A stickman in a white jacket, a tall hat and a red neckerchief, with a mustache he is proud of.
   THE TICKET: an order ticket hangs over his head with a three-step recipe on it (CHOP, SEAR, BOIL,
   TOSS, SEASON: one ability each). Cook the steps in the order written and the dish is done: ORDER UP!
   He serves it at the foe as a spinning plate, eats a bite himself (heals), and earns a star (up to
   three; every star makes all of his blows hit harder). Cook a step out of order and the dish is
   ruined: the ticket starts over. Every step is still a real attack, right or wrong.
   A ticket goes stale after a while and a fresh one comes in.
   Unlock: win a HARD play-mode tournament as each of his kitchen brigade: Flaris, Sikle, Ringo and Kari. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;

  const KIT = 2.5;
  const JACKET = '#f7f5ef', JACKET_B = '#dad5ca', RED = '#d8432c', RED_RGB = '216,67,44', SKIN = '#efc39b', TROUSER = '#34333b', TROUSER_B = '#4a4852';
  const STEPS = ['chop', 'sear', 'boil', 'toss', 'season'];
  const STEP = {
    chop: { name: 'CHOP', col: '#c9d3dc', rgb: '201,211,220' },
    sear: { name: 'SEAR', col: '#f26a1b', rgb: '242,106,27' },
    boil: { name: 'BOIL', col: '#4aa8e0', rgb: '74,168,224' },
    toss: { name: 'TOSS', col: '#d9a441', rgb: '217,164,65' },
    season: { name: 'SEASON', col: '#9a8f86', rgb: '154,143,134' },
  };
  const TOOL = { chop: 'knife', sear: 'pan', boil: 'pot', toss: 'wok', season: 'shaker' };
  /** what the three steps make (key: the steps, sorted) */
  const DISH = {
    'boil+chop+sear': { name: 'STEW', col: '#9a4a2a', top: '#e08a3c' },
    'chop+sear+toss': { name: 'STIR-FRY', col: '#d9822b', top: '#6cb33f' },
    'chop+sear+season': { name: 'STEAK', col: '#7a2e1e', top: '#6cb33f' },
    'boil+chop+toss': { name: 'NOODLES', col: '#f0d58a', top: '#d8432c' },
    'boil+chop+season': { name: 'SOUP', col: '#e0a23a', top: '#f6f3ec' },
    'chop+season+toss': { name: 'SALAD', col: '#6cb33f', top: '#d8432c' },
    'boil+sear+toss': { name: 'FRIED RICE', col: '#e8c766', top: '#6cb33f' },
    'boil+season+sear': { name: 'CURRY', col: '#d8962a', top: '#f6f3ec' },
    'season+sear+toss': { name: 'OMELETTE', col: '#f6d24a', top: '#6cb33f' },
    'boil+season+toss': { name: 'PASTA', col: '#f0c060', top: '#d8432c' },
  };
  const TICKET_LIFE = 16;
  const CHOP = 0, SEAR = 1, BOIL = 2, TOSS = 3, SEASON = 4;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.1, -0.05, 0.75, 1.5, 0.45, 1.4, 0.4, -0.5, -0.35, -0.3),
    idle2: P(0.16, 0.02, 0.9, 1.7, 0.55, 1.6, 0.5, -0.75, -0.42, -0.45),
    jab0: P(0.05, 0, 0.8, 1.9, 0.5, 1.8, 0.4, -0.4, -0.35, -0.2),
    jab1: P(0.3, 0.05, 1.62, 0.05, 0.6, 1.7, 0.55, -0.35, -0.5, -0.1),
    cross0: P(-0.1, -0.05, 0.6, 1.6, -0.6, 1.4, 0.4, -0.4, -0.4, -0.2),
    cross1: P(0.4, 0.1, 0.3, 1.4, 1.6, 0.05, 0.6, -0.4, -0.55, -0.1),
    kick0: P(-0.3, -0.15, 1.4, 1.2, 0.6, 1.3, 1.7, -2.2, -0.2, -0.2),
    kick1: P(-0.45, -0.2, 1.8, 0.6, 1.0, 0.6, 1.62, -0.05, -0.15, -0.15),
    chopA: P(0.15, 0.05, 2.5, 0.7, 1.1, 1.7, 0.5, -0.5, -0.4, -0.3),
    chopB: P(0.45, 0.2, 1.15, 0.15, 1.1, 1.7, 0.65, -0.7, -0.5, -0.35),
    panA: P(-0.25, -0.15, 2.9, 0.5, 0.6, 1.3, 0.45, -0.4, -0.4, -0.2),
    panB: P(0.55, 0.25, 1.2, 0.1, 0.4, 1.2, 0.8, -1.0, -0.5, -0.3),
    lobA: P(-0.15, -0.05, -0.5, 0.4, 0.5, 1.3, 0.5, -0.6, -0.4, -0.3),
    lobB: P(0.1, -0.1, 2.2, 0.1, 0.6, 1.2, 0.4, -0.3, -0.5, -0.2),
    wokA: P(0.25, 0.1, 1.2, 0.5, 1.0, 1.4, 0.6, -0.8, -0.4, -0.5),
    wokB: P(-0.15, -0.2, 2.1, 0.8, 1.0, 1.3, 0.4, -0.3, -0.4, -0.2),
    shakeA: P(0.05, -0.1, 2.1, 1.5, 1.3, 1.2, 0.45, -0.3, -0.4, -0.2),
    shakeB: P(0.1, -0.05, 1.7, 0.7, 1.5, 0.7, 0.45, -0.3, -0.4, -0.2),
    serve: P(0.15, 0.0, 1.55, 0.25, -0.3, 1.2, 0.35, -0.25, -0.4, -0.1),
    kiss: P(0.0, -0.15, 1.3, 2.7, 0.3, 1.4, 0.35, -0.3, -0.35, -0.2),
    kiss2: P(-0.05, -0.3, 2.3, 0.2, 0.3, 1.4, 0.35, -0.3, -0.35, -0.2),
    crouch: P(0.5, 0.2, 0.6, 1.6, 0.3, 1.6, 1.1, -1.7, -0.3, -1.2),
    airA: P(-0.2, -0.3, 2.8, 0.3, 2.2, 0.5, 0.8, -1.4, 0.2, -1.0),
    airB: P(0.5, 0.3, 0.7, 0.0, 0.6, 0.1, 0.9, -1.2, 0.0, -0.8),
    cutin: P(-0.1, -0.2, 2.4, 0.6, 1.2, 1.6, 0.45, -0.35, -0.45, -0.2),
    charge: P(0.2, 0.1, -1.0, 1.2, -0.9, 1.1, 0.6, -0.8, -0.4, -0.5),
    portrait: P(0.05, -0.05, 1.1, 2.4, 0.5, 1.9, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.1, -0.25, 2.9, 0.1, 0.5, 1.4, 0.3, -0.3, -0.3, -0.2),
    bow: P(0.6, 0.4, 0.3, 0.6, -0.3, 0.6, 0.2, -0.15, -0.25, -0.1),
  };

  // ---------------- the element: the kitchen ----------------
  const FOOD = ['216,67,44', '242,140,40', '108,179,63', '246,210,74', '240,236,228'];
  function bits(x, y, n, sp, cols) {
    for (let i = 0; i < n; i++) {
      FX.add({ type: 'pixel', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-1, 1) * (sp || 260), vy: U.rand(-1.2, -0.2) * (sp || 260), ay: 1500, life: U.rand(0.45, 0.8), size: U.rand(5, 9), color: U.pick(cols || FOOD), add: false });
    }
  }
  SL.Elements.chef = {
    rgb: RED_RGB, card: 'mote', sfx: 'slice',
    hit(x, y, p) { bits(x, y, Math.round(3 + 4 * p), 220 + 120 * p); FX.add({ type: 'star', x, y, life: 0.18, size: 20 + 16 * p, color: '255,240,210', rot: Math.random() * 6, alpha: 0.9 }); },
    jump(x, y) { FX.dust(x, y, 4); },
    mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx, vy, ay: 900, life: 0.5, size: 6, color: U.pick(FOOD), add: false }); },
  };

  // ---------------- his state: the ticket ----------------
  function cd(f) {
    if (!f.chef) { f.chef = { ticket: [], i: 0, tt: 0, stars: 0, served: 0, serveT: 0, pop: 0, wrong: 0, ruined: 0 }; newTicket(f.chef); }
    return f.chef;
  }
  function newTicket(T) {
    const pool = STEPS.slice();
    T.ticket = [];
    for (let i = 0; i < 3; i++) T.ticket.push(pool.splice((Math.random() * pool.length) | 0, 1)[0]);
    T.i = 0; T.tt = 0;
  }
  function dishOf(T) { return DISH[T.ticket.slice().sort().join('+')] || DISH['boil+chop+sear']; }
  function ticketPos(f) { const J = f.pup.J; return { x: J.head.x, y: J.head.y - 100 }; }
  /** he cooks a step: right one ticks the ticket, a wrong one ruins the dish */
  function step(f, k) {
    const T = cd(f);
    if (T.serveT > 0) return;
    const tp = ticketPos(f);
    if (T.ticket[T.i] === k) {
      T.i++; T.pop = 0.3;
      if (T.i >= 3) { T.serveT = 0.34; Au().play('chime', 0.7); }
      else Au().play('tick', 0.6);
    } else {
      T.ruined++;
      T.wrong = 0.5;
      // start over (if that step was the first on the ticket, it still counts as the first)
      T.i = T.ticket[0] === k ? 1 : 0;
      for (let i = 0; i < 6; i++) FX.add({ type: 'smoke', x: tp.x + U.rand(-30, 30), y: tp.y + U.rand(-10, 10), vx: U.rand(-60, 60), vy: U.rand(-90, -30), drag: 1.5, life: U.rand(0.5, 0.8), size: 8, size1: 22, color: '90,86,84', add: false, alpha: 0.7 });
      say(tp.x, tp.y - 26, 'WRONG ORDER!', '#9a8f86', 20);
      Au().play('bonk', 0.4);
    }
  }
  /** ORDER UP: the finished dish flies at the foe on a spinning plate */
  function serve(f, m) {
    const T = cd(f), D = dishOf(T), J = f.pup.J, o = f.opp;
    T.served++;
    const was = T.stars;
    T.stars = Math.min(3, T.stars + 1);
    const heal = Math.round(f.maxHp * 0.05);
    if (f.hp > 0) { f.hp = Math.min(f.maxHp, f.hp + heal); FX.text(f.x, f.y - 190, '+' + heal, '#8fdc6a', 20); }
    const tp = ticketPos(f);
    say(tp.x, tp.y - 62, 'ORDER UP!', '#ffffff', 34);
    say(tp.x, tp.y - 32, D.name, D.col, 24);
    if (T.stars > was) FX.add({ type: 'star', x: tp.x, y: tp.y, life: 0.4, size: 40, color: '255,210,70', rot: 0, alpha: 1 });
    Au().play('jackpot', 0.5); Au().play('whoosh', 0.6);
    const dir = o ? U.sign(o.x - f.x) || f.facing : f.facing;
    f.proj({
      x: J.hF.x + dir * 10, y: J.hF.y - 6, vx: dir * 980, vy: -60, r: 24, life: 1.2, dmg: 20, kb: [420, -620], kbDir: dir, launch: true, heavy: true, stun: 0.5, guardBreak: true,
      element: 'chef', clashable: false, homing: 2.2, target: o, dish: D, spin: 0,
      onUpdate(p, dt2) { p.spin += dt2 * 18; if (Math.random() < dt2 * 30) FX.add({ type: 'glow', x: p.x, y: p.y, vx: -p.vx * 0.1, vy: -40, life: 0.25, size: 10, size1: 2, color: '255,240,210' }); },
      render(ctx, p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.spin) * 0.25); drawDish(ctx, p.dish, 1, Math.cos(p.spin)); ctx.restore(); },
      onHit(p, oo, res) { if (res === 'hit' || res === 'ko') { const c = oo.center ? oo.center() : { x: oo.x, y: oo.y - 70 }; bits(c.x, c.y, 14, 420, [p.dish.col, p.dish.top, '240,236,228']); FX.ring(c.x, c.y, { r0: 10, r1: 130, life: 0.3, color: '255,240,210', w: 8 }); Au().play('clang', 0.7); } },
      onDie(p, mm, why) { if (why !== 'hit') { bits(p.x, p.y, 8, 260); Au().play('shatter', 0.4); } },
    });
    newTicket(T);
  }
  /** a plate with the food on it (w: how round the plate looks while it spins) */
  function drawDish(ctx, D, k, w) {
    const ww = 0.45 + 0.55 * Math.abs(w === undefined ? 1 : w);
    ctx.scale(k, k);
    ctx.lineWidth = 2.5; ctx.strokeStyle = INK;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(0, 6, 30 * ww + 4, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e9e4da';
    ctx.beginPath(); ctx.ellipse(0, 5, 20 * ww + 2, 5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = D.col;
    ctx.beginPath(); ctx.moveTo(-16 * ww, 4); ctx.quadraticCurveTo(-14 * ww, -14, 0, -16); ctx.quadraticCurveTo(14 * ww, -14, 16 * ww, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = D.top;
    ctx.beginPath(); ctx.arc(-4 * ww, -10, 3.5, 0, TAU); ctx.arc(5 * ww, -7, 3, 0, TAU); ctx.fill();
  }

  // ---------------- entities ----------------
  /** BOIL: a puddle of boiling water that scalds whoever stands in it */
  class Scald {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.x = x; this.t = 0; this.life = 2.6; this.tick = 0.15; this.dead = false; this.seed = Math.random() * 10; }
    update(dt, m) {
      this.t += dt;
      if (this.t > this.life || m.phase === 'ko') { this.dead = true; return; }
      this.tick -= dt;
      if (this.tick <= 0 && m.phase === 'fight') {
        this.tick = 0.35;
        this.f.hitbox({ attach: null, flip: false, x: this.x, y: -14, hw: 78, hh: 16, life: 0.06, dmg: 3, kb: [0, 0], chip: true, burn: 1.0, element: 'chef', noEcho: true, clash: false });
      }
      if (Math.random() < dt * 10) FX.add({ type: 'smoke', x: this.x + U.rand(-60, 60), y: -6, vx: U.rand(-20, 20), vy: U.rand(-90, -40), drag: 1, life: U.rand(0.6, 1), size: 8, size1: 24, color: '236,236,240', add: false, alpha: 0.55 });
    }
    draw(ctx) {
      const t = this.t, k = t < 0.15 ? t / 0.15 : t > this.life - 0.4 ? Math.max(0, (this.life - t) / 0.4) : 1;
      ctx.save();
      ctx.globalAlpha = k;
      ctx.fillStyle = '#2f6f99'; ctx.beginPath(); ctx.ellipse(this.x, 1, 86, 10, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#7cc6ee'; ctx.beginPath(); ctx.ellipse(this.x, 0, 76, 7, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const u = (t * 1.6 + i * 0.37 + this.seed) % 1, px = this.x + Math.sin(this.seed + i * 2.3) * 58;
        ctx.globalAlpha = k * (1 - u);
        ctx.beginPath(); ctx.arc(px, -2 - u * 6, 2 + u * 5, Math.PI, TAU); ctx.stroke();
      }
      ctx.restore();
    }
  }
  /** TOSS: everything in the wok comes down on the foe */
  const INGR = ['tomato', 'carrot', 'egg', 'mushroom', 'pepper'];
  function drawIngr(ctx, kind, x, y, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    if (kind === 'tomato') {
      ctx.fillStyle = '#d8432c'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4f8a2e'; ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(0, -6); ctx.lineTo(5, -10); ctx.lineTo(0, -13); ctx.closePath(); ctx.fill();
    } else if (kind === 'carrot') {
      ctx.fillStyle = '#f28c28'; ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(6, -12); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#4f8a2e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(-4, -19); ctx.moveTo(0, -12); ctx.lineTo(4, -19); ctx.stroke();
    } else if (kind === 'egg') {
      ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 12, 0, 0, TAU); ctx.fill(); ctx.stroke();
    } else if (kind === 'mushroom') {
      ctx.fillStyle = '#efe6d6'; ctx.fillRect(-4, -2, 8, 12); ctx.strokeRect(-4, -2, 8, 12);
      ctx.fillStyle = '#a0623a'; ctx.beginPath(); ctx.arc(0, -2, 11, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = '#6cb33f'; ctx.beginPath(); ctx.ellipse(0, 2, 9, 11, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#3d6a24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(2, -15); ctx.stroke();
    }
    ctx.restore();
  }
  class Rain {
    constructor(f, o, n) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = o; this.owner = f; this.t = 0; this.n = 0; this.max = n; this.dead = false; this.x = o ? o.x : f.x + f.facing * 300; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = this.o;
      if (o && o.hp > 0) this.x = U.damp(this.x, o.x, 4, dt);
      while (this.n < this.max && this.t >= 0.22 + this.n * 0.11) {
        const last = this.n === this.max - 1, x = U.clamp(this.x + U.rand(-70, 70) + (o ? o.vx * 0.15 : 0), 40, m.arena.width - 40);
        const kind = last ? 'egg' : INGR[this.n % INGR.length];
        this.n++;
        if (m.phase !== 'fight') continue;
        f.proj({
          x, y: -760, vx: 0, vy: 420, gravity: 1500, r: last ? 18 : 15, life: 2, dmg: last ? 9 : 4, kb: last ? [160, -420] : [40, -60], kbDir: U.sign(x - f.x) || f.facing,
          stun: last ? 0.45 : 0.28, launch: last, element: 'chef', clashable: false, kind2: kind, rot: Math.random() * 6, vr: U.rand(-8, 8), noEcho: !last,
          onUpdate(p, dt2) { p.rot += p.vr * dt2; },
          render(ctx, p) { drawIngr(ctx, p.kind2, p.x, p.y, p.rot); if (p.kind2 === 'egg') { ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.x, -2, 16, 4, 0, 0, TAU); ctx.stroke(); ctx.restore(); } },
          onDie(p, mm, why) {
            if (p.kind2 === 'egg') { for (let i = 0; i < 8; i++) FX.add({ type: 'pixel', x: p.x, y: Math.min(p.y, -6), vx: U.rand(-200, 200), vy: U.rand(-320, -80), ay: 1500, life: 0.5, size: U.rand(4, 8), color: i < 3 ? '246,210,74' : '251,246,234', add: false }); Au().play('pop', 0.6); }
            else bits(p.x, Math.min(p.y, -6), 4, 180);
          },
        });
      }
      if (this.t > 0.22 + this.max * 0.11 + 0.2) this.dead = true;
    }
    draw(ctx) {
      // a shadow where it's all about to land
      if (this.n >= this.max) return;
      ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(this.x, -1, 70, 7, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
  }

  // ---------------- art ----------------
  function inHead(ctx, J) { ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y); }
  function star5(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
  }
  /** the tall white hat, the mustache, and the stars he's earned */
  function hair(ctx, pup, J, alpha) {
    if (pup.flash > 0) return;
    const s = J.s, R = SL.SK.head * s;
    ctx.save(); ctx.globalAlpha = alpha; inHead(ctx, J);
    ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.lineJoin = 'round';
    // the hat: a band, then the puff
    ctx.fillStyle = JACKET;
    ctx.beginPath();
    ctx.moveTo(-R * 0.82, R * 0.55); ctx.lineTo(-R * 0.9, R * 1.25);
    ctx.arc(-R * 0.55, R * 1.75, R * 0.62, Math.PI * 1.1, Math.PI * 0.45, true);
    ctx.arc(0, R * 2.05, R * 0.7, Math.PI * 0.85, Math.PI * 0.15, true);
    ctx.arc(R * 0.55, R * 1.75, R * 0.62, Math.PI * 0.55, -Math.PI * 0.1, true);
    ctx.lineTo(R * 0.82, R * 0.55); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.moveTo(-R * 0.88, R * 1.05); ctx.lineTo(R * 0.88, R * 1.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-R * 0.2, R * 1.4); ctx.lineTo(-R * 0.25, R * 2.1); ctx.moveTo(R * 0.25, R * 1.4); ctx.lineTo(R * 0.25, R * 2.2); ctx.stroke();
    // his stars, on the band
    const n = pup.fx.stars || 0;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = '#ffd24a';
      star5(ctx, (i - (n - 1) / 2) * R * 0.5, R * 0.8, R * 0.22); ctx.fill(); ctx.lineWidth = 1 * s; ctx.stroke();
    }
    // the mustache (two curls under the nose)
    ctx.fillStyle = '#4a2c1c'; ctx.strokeStyle = '#4a2c1c'; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(R * 0.95, -R * 0.2);
    ctx.quadraticCurveTo(R * 1.2, -R * 0.45, R * 1.38, -R * 0.15);
    ctx.moveTo(R * 0.95, -R * 0.2);
    ctx.quadraticCurveTo(R * 0.7, -R * 0.5, R * 0.42, -R * 0.2);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(R * 0.95, -R * 0.2, R * 0.16, 0, TAU); ctx.fill();
    ctx.restore();
    // the red neckerchief, knotted at the throat
    ctx.save(); ctx.globalAlpha = alpha;
    const nx = J.neck.x + J.fw.x * 2.5 * s, ny = J.neck.y + J.fw.y * 2.5 * s;
    ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + J.fw.x * 6 * s - J.up.x * 9 * s, ny + J.fw.y * 6 * s - J.up.y * 9 * s); ctx.lineTo(nx + J.fw.x * 1 * s - J.up.x * 8 * s, ny + J.fw.y * 1 * s - J.up.y * 8 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(nx, ny, 3.4 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** the apron, over the jacket */
  function apron(ctx, pup, J, alpha) {
    if (pup.flash > 0) return;
    const s = J.s;
    const ux = J.hip.x - J.neck.x, uy = J.hip.y - J.neck.y, L = Math.hypot(ux, uy) || 1, dx = ux / L, dy = uy / L;
    const nx = -dy, ny = dx;
    const top = { x: J.neck.x + ux * 0.45, y: J.neck.y + uy * 0.45 }, bot = { x: J.hip.x + dx * 15 * s, y: J.hip.y + dy * 15 * s };
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fbf8f1'; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(top.x + nx * 5 * s, top.y + ny * 5 * s); ctx.lineTo(top.x - nx * 5 * s, top.y - ny * 5 * s);
    ctx.lineTo(bot.x - nx * 9 * s, bot.y - ny * 9 * s); ctx.lineTo(bot.x + nx * 9 * s, bot.y + ny * 9 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the waist tie
    const w = { x: J.neck.x + ux * 0.8, y: J.neck.y + uy * 0.8 };
    ctx.strokeStyle = RED; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.moveTo(w.x - nx * 7 * s, w.y - ny * 7 * s); ctx.lineTo(w.x + nx * 7 * s, w.y + ny * 7 * s); ctx.stroke();
    // two buttons on the jacket above it
    ctx.fillStyle = INK;
    for (const k of [0.18, 0.32]) { ctx.beginPath(); ctx.arc(J.neck.x + ux * k + nx * 2 * s, J.neck.y + uy * k + ny * 2 * s, 1.3 * s, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  /** the tool in his hand, along the forearm */
  function tool(ctx, pup, J, alpha) {
    const kind = pup.fx.tool || 'knife';
    if (kind === 'none') return;
    const s = J.s, e = J.eF, h = J.hF, a = Math.atan2(h.y - e.y, h.x - e.x);
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(h.x, h.y); ctx.rotate(a);
    ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.lineJoin = 'round';
    const hot = pup.fx.hot || 0;
    if (kind === 'knife') {
      ctx.fillStyle = '#5a3a24'; ctx.fillRect(-3 * s, -2.2 * s, 8 * s, 4.4 * s); ctx.strokeRect(-3 * s, -2.2 * s, 8 * s, 4.4 * s);
      ctx.fillStyle = '#dfe6ec';
      ctx.beginPath(); ctx.moveTo(5 * s, -2.5 * s); ctx.lineTo(25 * s, -2 * s); ctx.lineTo(28 * s, 1 * s); ctx.lineTo(5 * s, 4.5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (kind === 'pan' || kind === 'wok') {
      const big = kind === 'wok';
      ctx.fillStyle = '#5a3a24'; ctx.fillRect(-4 * s, -2 * s, 14 * s, 4 * s); ctx.strokeRect(-4 * s, -2 * s, 14 * s, 4 * s);
      const cx = (big ? 26 : 22) * s, r = (big ? 15 : 12) * s;
      ctx.fillStyle = '#2b2a2f';
      ctx.beginPath(); if (big) { ctx.arc(cx, 0, r, -Math.PI * 0.5, Math.PI * 0.5, false); ctx.closePath(); } else ctx.ellipse(cx, 0, r, r, 0, 0, TAU); ctx.fill(); ctx.stroke();
      if (hot > 0) { ctx.globalAlpha = alpha * hot; ctx.fillStyle = '#ff6a2a'; ctx.beginPath(); ctx.ellipse(cx, 0, r * 0.7, r * 0.7, 0, 0, TAU); ctx.fill(); }
    } else if (kind === 'pot') {
      ctx.rotate(-a);
      ctx.fillStyle = '#9aa4ad';
      ctx.beginPath(); ctx.rect(-12 * s, -16 * s, 24 * s, 16 * s); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7cc6ee'; ctx.fillRect(-10 * s, -15 * s, 20 * s, 3 * s);
      ctx.beginPath(); ctx.moveTo(-12 * s, -12 * s); ctx.lineTo(-16 * s, -12 * s); ctx.moveTo(12 * s, -12 * s); ctx.lineTo(16 * s, -12 * s); ctx.stroke();
    } else if (kind === 'shaker') {
      ctx.rotate(-a + Math.PI);
      ctx.fillStyle = '#f6f3ec';
      ctx.beginPath(); ctx.rect(-4.5 * s, -2 * s, 9 * s, 14 * s); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b8bec4'; ctx.beginPath(); ctx.rect(-5 * s, 10 * s, 10 * s, 4 * s); ctx.fill(); ctx.stroke();
    } else if (kind === 'cloche') {
      ctx.rotate(-a);
      ctx.fillStyle = '#d7dde2';
      ctx.beginPath(); ctx.arc(0, 0, 16 * s, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -17 * s, 3 * s, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  /** the pepper mill in the back hand while he seasons */
  function mid(ctx, pup, J, alpha) {
    if (pup.fx.tool !== 'shaker') return;
    const s = J.s;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(J.hB.x, J.hB.y);
    ctx.fillStyle = '#3a2a22'; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.rect(-4 * s, -16 * s, 8 * s, 18 * s); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -17 * s, 3.5 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function front(ctx, pup, J, alpha) { tool(ctx, pup, J, alpha); }

  /** over the fight: the order ticket */
  function overlay(ctx, f) {
    if (!f.m || f.m.kill || f.state === 'ko' || (f.kv && f.kv.hide)) return;
    const T = cd(f), p = ticketPos(f), t = f.m.t || 0;
    const shake = T.wrong > 0 ? Math.sin(t * 60) * 5 * T.wrong : 0, pop = 1 + T.pop * 0.5;
    ctx.save();
    ctx.translate(p.x + shake, p.y); ctx.scale(pop, pop);
    const W = 90, H = 30;
    // the paper
    ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-W / 2, -H / 2); ctx.lineTo(W / 2, -H / 2); ctx.lineTo(W / 2, H / 2);
    for (let i = 0; i <= 9; i++) ctx.lineTo(W / 2 - i * W / 9, H / 2 + (i % 2 ? 3 : 0));
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the clip it hangs from
    ctx.fillStyle = '#9aa4ad'; ctx.fillRect(-6, -H / 2 - 5, 12, 6); ctx.strokeRect(-6, -H / 2 - 5, 12, 6);
    for (let i = 0; i < 3; i++) {
      const k = T.ticket[i], x = (i - 1) * 28, done = i < T.i || T.serveT > 0, cur = i === T.i && T.serveT <= 0;
      if (cur) { ctx.strokeStyle = STEP[k].col; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 10); ctx.strokeRect(x - 12, -12, 24, 24); ctx.globalAlpha = 1; }
      ctx.save(); ctx.translate(x, 0); ctx.fillStyle = done ? '#b9b3a8' : STEP[k].col; ICON[k](ctx, 20); ctx.restore();
      if (done) { ctx.strokeStyle = '#3f9a3a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x - 8, 0); ctx.lineTo(x - 2, 7); ctx.lineTo(x + 9, -8); ctx.stroke(); }
    }
    // how fresh the ticket still is
    const fr = Math.max(0, 1 - T.tt / TICKET_LIFE);
    ctx.fillStyle = fr > 0.3 ? '#3f9a3a' : '#d8432c'; ctx.fillRect(-W / 2 + 4, H / 2 - 5, (W - 8) * fr, 3);
    ctx.restore();
  }

  // ---------------- icons ----------------
  const ICON = {
    chop: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.42 * s, 0.1 * s); ctx.lineTo(0.3 * s, -0.3 * s); ctx.lineTo(0.42 * s, -0.12 * s); ctx.lineTo(-0.2 * s, 0.26 * s); ctx.closePath(); ctx.fill(); ctx.fillRect(-0.46 * s, 0.14 * s, 0.22 * s, 0.24 * s); },
    sear: (ctx, s) => { ctx.beginPath(); ctx.ellipse(0.08 * s, 0.05 * s, 0.3 * s, 0.3 * s, 0, 0, TAU); ctx.fill(); ctx.fillRect(-0.48 * s, 0.0, 0.3 * s, 0.1 * s); ctx.beginPath(); ctx.moveTo(0.08 * s, -0.46 * s); ctx.quadraticCurveTo(0.24 * s, -0.3 * s, 0.08 * s, -0.22 * s); ctx.quadraticCurveTo(-0.06 * s, -0.3 * s, 0.08 * s, -0.46 * s); ctx.fill(); },
    boil: (ctx, s) => { ctx.fillRect(-0.32 * s, -0.08 * s, 0.64 * s, 0.42 * s); ctx.fillRect(-0.42 * s, -0.08 * s, 0.84 * s, 0.08 * s); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc((-0.18 + i * 0.18) * s, -0.26 * s - (i % 2) * 0.1 * s, 0.07 * s, 0, TAU); ctx.fill(); } },
    toss: (ctx, s) => { ctx.beginPath(); ctx.arc(0, 0.06 * s, 0.34 * s, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(-0.14 * s, -0.3 * s, 0.09 * s, 0, TAU); ctx.arc(0.12 * s, -0.42 * s, 0.08 * s, 0, TAU); ctx.fill(); },
    season: (ctx, s) => { ctx.fillRect(-0.16 * s, -0.12 * s, 0.32 * s, 0.5 * s); ctx.beginPath(); ctx.arc(0, -0.12 * s, 0.16 * s, Math.PI, TAU); ctx.fill(); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc((-0.24 + i * 0.16) * s, (-0.4 - (i % 2) * 0.08) * s, 0.04 * s, 0, TAU); ctx.fill(); } },
  };

  // ---------------- abilities: one step each ----------------
  const abilities = [
    {
      id: 'chop', name: 'Chop', cd: 2.4,
      desc: 'Step: CHOP. Three quick knife chops straight ahead, each one a little cut that bleeds. Bits of whatever he was chopping go everywhere.',
      icon: ICON.chop,
      ai: { range: [0, 200], w: 1 },
      start(f) { f.face(); step(f, 'chop'); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, f.facing * 180, 8, dt);
        const ph = Math.floor(t / 0.1);
        f.pose((t % 0.1) < 0.045 ? K.chopA : K.chopB, 60);
        for (let i = 0; i < 3; i++) {
          if (f.at(0.04 + i * 0.1)) {
            f.hitbox({ ox: 70, oy: -66, hw: 50, hh: 40, life: 0.06, dmg: i === 2 ? 8 : 5, kb: i === 2 ? [260, -200] : [80, -20], stun: 0.3, bleed: 1 });
            const J = f.pup.J; bits(J.hF.x + f.facing * 20, J.hF.y + 10, 3, 200);
            Au().play('slice', 0.5 + i * 0.1);
          }
        }
        return ph >= 3 && t >= 0.32;
      },
    },
    {
      id: 'sear', name: 'Sear', cd: 3.6,
      desc: 'Step: SEAR. Brings a red-hot frying pan down on the foe\'s head: a heavy bonk that sets them burning and knocks them up.',
      icon: ICON.sear,
      ai: { range: [0, 190], w: 1 },
      start(f) { f.vx *= 0.3; f.face(); step(f, 'sear'); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, t > 0.16 && t < 0.24 ? f.facing * 260 : 0, 12, dt);
        f.pose(t < 0.18 ? K.panA : K.panB, t < 0.18 ? 22 : 70);
        if (t < 0.18 && Math.random() < dt * 30) { const J = f.pup.J; FX.add({ type: 'fire', x: J.hF.x + U.rand(-14, 14), y: J.hF.y - U.rand(10, 30), vy: -100, life: 0.3, size: 12, size1: 2 }); }
        if (f.at(0.2)) {
          f.hitbox({ ox: 72, oy: -70, hw: 56, hh: 52, life: 0.08, dmg: 14, kb: [320, -560], launch: true, stun: 0.4, burn: 1.8, heavy: true });
          const J = f.pup.J; FX.fireBurst(J.hF.x + f.facing * 26, J.hF.y, 6, 220, 0.7);
          Au().play('clang', 0.8); Au().play('fire', 0.5);
        }
        return t >= 0.46;
      },
    },
    {
      id: 'boil', name: 'Boil', cd: 4.2,
      desc: 'Step: BOIL. Lobs a pot of boiling water in an arc. It splashes whoever it lands on and leaves a scalding puddle on the floor for a while.',
      icon: ICON.boil,
      ai: { range: [140, 680], w: 0.9, ground: true },
      ground: true,
      start(f) { f.vx *= 0.2; f.face(); step(f, 'boil'); const o = f.opp; f.d.tx = o ? o.x + o.vx * 0.35 : f.x + f.facing * 360; },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(t < 0.16 ? K.lobA : K.lobB, t < 0.16 ? 24 : 50);
        f.d.thrown = t >= 0.18;
        if (f.at(0.18)) {
          const J = f.pup.J, x0 = J.hF.x, y0 = J.hF.y - 10;
          const dx = U.clamp(f.d.tx - x0, -680, 680), dx2 = Math.abs(dx) < 120 ? f.facing * 120 : dx, T0 = 0.62, g = 1700;
          f.proj({
            x: x0, y: y0, vx: dx2 / T0, vy: (0 - y0 - 0.5 * g * T0 * T0) / T0, gravity: g, r: 20, life: 1.6, dmg: 10, kb: [180, -260], stun: 0.4, burn: 1.2, element: 'chef', clashable: true, rot: 0,
            onUpdate(p, dt2) { p.rot += dt2 * 10 * U.sign(p.vx); if (Math.random() < dt2 * 30) FX.add({ type: 'glow', x: p.x, y: p.y - 10, vx: U.rand(-40, 40), vy: -60, life: 0.3, size: 8, size1: 1, color: '124,198,238' }); },
            render(ctx, p) {
              ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
              ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.fillStyle = '#9aa4ad';
              ctx.beginPath(); ctx.rect(-15, -12, 30, 22); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#7cc6ee'; ctx.fillRect(-13, -11, 26, 5);
              ctx.beginPath(); ctx.moveTo(-15, -6); ctx.lineTo(-21, -6); ctx.moveTo(15, -6); ctx.lineTo(21, -6); ctx.stroke();
              ctx.restore();
            },
            onDie(p, mm, why) {
              const x = U.clamp(p.x, 60, mm.arena.width - 60);
              mm.addEnt(new Scald(f, x));
              FX.steam(p.x, Math.min(-10, p.y), 10);
              for (let i = 0; i < 12; i++) FX.add({ type: 'glow', x: p.x, y: Math.min(-8, p.y), vx: U.rand(-260, 260), vy: U.rand(-420, -120), ay: 1400, life: 0.5, size: 9, size1: 3, color: '124,198,238' });
              Au().play('hiss', 0.8); Au().play('clang', 0.4);
            },
          });
          Au().play('whoosh', 0.5);
        }
        return t >= 0.4;
      },
    },
    {
      id: 'toss', name: 'Toss', cd: 4.6,
      desc: 'Step: TOSS. Flips the wok so hard everything in it flies up off the screen, then comes raining down on the foe: a tomato, a carrot, a mushroom, a pepper, and an egg last that knocks them over. Works in the air.',
      icon: ICON.toss,
      ai: { range: [0, 820], w: 0.85 },
      start(f) { f.face(); step(f, 'toss'); if (!f.onGround) f.vy = Math.min(f.vy, -200); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.12 ? K.wokA : K.wokB, t < 0.12 ? 30 : 60);
        if (f.at(0.13)) {
          m.addEnt(new Rain(f, f.opp, 5));
          const J = f.pup.J;
          for (let i = 0; i < 5; i++) FX.add({ type: 'pixel', x: J.hF.x + f.facing * 26, y: J.hF.y - 10, vx: U.rand(-80, 80), vy: U.rand(-1300, -900), life: 0.5, size: U.rand(8, 12), color: U.pick(FOOD), add: false });
          for (let i = 0; i < 4; i++) FX.add({ type: 'fire', x: J.hF.x + f.facing * 26 + U.rand(-12, 12), y: J.hF.y - 10, vy: -220, life: 0.3, size: 14, size1: 3 });
          Au().play('whoosh', 0.8); Au().play('fire', 0.4);
        }
        return t >= 0.36;
      },
    },
    {
      id: 'season', name: 'Season', cd: 5.2,
      desc: 'Step: SEASON. Shakes salt and pepper in the foe\'s face. The cloud makes them sneeze, and leaves them blind for a moment: they can\'t guard, and they lose track of him.',
      icon: ICON.season,
      ai: { range: [0, 250], w: 0.85 },
      start(f) { f.vx *= 0.3; f.face(); step(f, 'season'); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(Math.floor(t / 0.07) % 2 ? K.shakeA : K.shakeB, 50);
        const J = f.pup.J;
        if (t < 0.4 && Math.random() < dt * 60) {
          const pep = Math.random() < 0.5;
          FX.add({ type: 'pixel', x: (pep ? J.hB.x : J.hF.x) + f.facing * 8, y: (pep ? J.hB.y - 18 : J.hF.y), vx: f.facing * U.rand(260, 520), vy: U.rand(-80, 80), drag: 2, life: U.rand(0.3, 0.6), size: U.rand(2, 4), color: pep ? '40,36,34' : '250,250,250', add: false });
        }
        if (f.at(0.14)) f.hitbox({ ox: 110, oy: -80, hw: 90, hh: 60, life: 0.14, dmg: 6, kb: [100, -40], stun: 0.6, season: true, unblockable: true });
        if (f.at(0.05) || f.at(0.2)) Au().play('hiss', 0.4);
        return t >= 0.44;
      },
    },
  ];

  // ---------------- ultimate: FULL COURSE ----------------
  class Kitchen {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.dead = false; this.fade = 0; }
    update(dt, m) { if (m.cine !== this.c) { this.fade += dt; if (this.fade > 0.35) this.dead = true; } }
    draw(ctx) {
      const d = this.c.d;
      if (!d) return;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - this.fade / 0.35);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      // the giant plate
      if (d.plate > 0) {
        const k = d.plate, x = d.ox;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(x, -4, 150 * k, 18 * k, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e9e4da'; ctx.beginPath(); ctx.ellipse(x, -6, 100 * k, 10 * k, 0, 0, TAU); ctx.fill();
        if (d.garnish) { ctx.fillStyle = '#6cb33f'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 80 + i * 40, -10, 6, 0, TAU); ctx.fill(); ctx.stroke(); } }
      }
      // the cloche coming down over the plate (and lifting off again)
      if (d.cl !== undefined) {
        const x = d.ox, y = d.cl, R = 120;
        ctx.fillStyle = '#d7dde2';
        ctx.beginPath(); ctx.moveTo(x - R - 14, y); ctx.lineTo(x + R + 14, y); ctx.lineTo(x + R, y - 4); ctx.arc(x, y - 4, R, 0, Math.PI, true); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.globalAlpha *= 0.6;
        ctx.beginPath(); ctx.ellipse(x - R * 0.45, y - R * 0.6, 14, 34, -0.6, 0, TAU); ctx.fill();
        ctx.globalAlpha = Math.max(0, 1 - this.fade / 0.35);
        ctx.fillStyle = '#b8c0c7'; ctx.beginPath(); ctx.arc(x, y - R - 10, 12, 0, TAU); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
  }
  /** the cutting board under the foe, drawn behind the fighters */
  class Board {
    constructor(c) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.dead = false; this.fade = 0; }
    update(dt, m) { if (m.cine !== this.c) { this.fade += dt; if (this.fade > 0.35) this.dead = true; } }
    draw(ctx) {
      const d = this.c.d;
      if (!d || !(d.board > 0)) return;
      const k = d.board, x = d.ox;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - this.fade / 0.35) * k;
      ctx.fillStyle = '#c99a62'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.rect(x - 170, -16, 340, 16); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(28,27,31,0.35)'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x - 150 + i * 60, -12); ctx.lineTo(x - 120 + i * 60, -4); ctx.stroke(); }
      ctx.restore();
    }
  }
  const ultimate = {
    name: 'Full Course',
    kanji: '料理',
    desc: 'The kitchen opens. He chops the foe on a giant cutting board, sears them with a flaming pan, flips them sky-high out of the wok, catches them on a huge plate under a silver cloche, and lifts the lid: served. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.beginPath(); ctx.arc(0, 0.12 * s, 0.38 * s, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.fillRect(-0.48 * s, 0.12 * s, 0.96 * s, 0.1 * s); ctx.beginPath(); ctx.arc(0, -0.3 * s, 0.07 * s, 0, TAU); ctx.fill(); },
    start(c, m) {
      const f = c.f, o = c.o, W2 = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, ox: U.clamp(o.x, 380, W2 - 380), board: 0, plate: 0 };
      m.addEnt(new Board(c));
      m.addEnt(new Kitchen(c));
      f.pup.fx.tool = 'knife';
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, boss = o.def && o.def.boss;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      m.gradeT.dark = 0.35;
      o.facing = -dir;
      o.x = U.damp(o.x, d.ox, 8, dt);
      const fx = d.ox - dir * 120;
      // ---- the kitchen opens: a cutting board slides in under the foe ----
      if (t < 0.5) {
        f.x = U.damp(f.x, fx, 8, dt); f.facing = dir; f.y = 0;
        f.pose(t < 0.25 ? K.cutin : K.chopA, 18);
        o.pup.set(PO.hurt, 20);
        if (!boss) o.y = U.damp(o.y, -16, 10, dt);
        d.board = U.clamp(t / 0.25, 0, 1);
        if (cross(0.1)) { Au().play('clang', 0.7); say(f.x, -240, 'Kitchen\'s open!', '#ffffff', 28); }
        m.focus = { x: (f.x + o.x) / 2, y: -150, z: 0.9, k: 4 };
        return false;
      }
      // ---- chop chop chop ----
      if (t < 1.3) {
        f.pup.fx.tool = 'knife';
        f.x = U.damp(f.x, fx, 8, dt);
        f.pose(Math.floor(t * 14) % 2 ? K.chopA : K.chopB, 70);
        o.pup.set(Math.floor(t * 7) % 2 ? PO.hurt : PO.hurt2 || PO.hurt, 30);
        for (let i = 0; i < 6; i++) {
          if (!cross(0.55 + i * 0.12)) continue;
          const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
          m.ultHit(c, 6, { stop: 0.02, shake: 3, sfx: 'slice', power: 0.4 });
          bits(c0.x, c0.y + 20, 5, 300);
          if (i % 2 === 0) say(c0.x + (i - 2) * 30, c0.y - 110 - i * 8, 'CHOP!', '#dfe6ec', 26);
        }
        m.focus = { x: (f.x + o.x) / 2, y: -140, z: 1.0, k: 5 };
        return false;
      }
      // ---- sear: the pan comes down in flames ----
      if (t < 1.85) {
        f.pup.fx.tool = 'pan'; f.pup.fx.hot = 1;
        f.pose(t < 1.55 ? K.panA : K.panB, t < 1.55 ? 20 : 70);
        if (t < 1.55 && Math.random() < dt * 40) { const J = f.pup.J; FX.add({ type: 'fire', x: J.hF.x + U.rand(-16, 16), y: J.hF.y - U.rand(0, 40), vy: -160, life: 0.35, size: 16, size1: 3 }); }
        if (cross(1.58)) {
          const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
          m.ultHit(c, 14, { stop: 0.08, shake: 10, sfx: 'clang', power: 0.9 });
          FX.fireBurst(c0.x, c0.y, 14, 380, 1.1); o.burn = Math.max(o.burn || 0, 1.5);
          say(c0.x, c0.y - 130, 'SEAR!', '#f26a1b', 34);
          Au().play('fire', 0.8);
        }
        o.pup.set(PO.hurt, 20);
        m.focus = { x: (f.x + o.x) / 2, y: -150, z: 0.95, k: 5 };
        return false;
      }
      // ---- toss: the wok flips them sky-high, and a giant plate is set down underneath ----
      if (t < 2.85) {
        f.pup.fx.tool = 'wok'; f.pup.fx.hot = 0;
        f.pose(t < 1.95 ? K.wokA : K.wokB, 40);
        d.board = Math.max(0, d.board - dt * 4);
        d.plate = U.clamp((t - 2.2) / 0.25, 0, 1);
        if (cross(1.95)) { m.ultHit(c, 10, { stop: 0.04, shake: 6, sfx: 'whoosh', power: 0.6 }); say(f.x, -260, 'TOSS!', '#d9a441', 34); bits(o.x, -60, 10, 500); }
        if (!boss) {
          const u = U.clamp((t - 1.95) / 0.9, 0, 1);
          o.y = -16 - Math.sin(u * Math.PI) * 320;
          o.y = Math.min(o.y, -18);
          const pz = Array.from(PO.fall || PO.hurt); pz[10] = u * TAU * 1.5 * dir;
          o.pup.set(pz, 60);
        } else o.pup.set(PO.hurt, 20);
        m.focus = { x: (f.x + o.x) / 2, y: -220, z: 0.78, k: 4 };
        return false;
      }
      // ---- plated: the cloche comes down ----
      if (t < 3.6) {
        f.pup.fx.tool = 'none';
        f.x = U.damp(f.x, d.ox - dir * 210, 8, dt);
        if (!boss) o.y = U.damp(o.y, -18, 14, dt);
        f.pose(t < 3.2 ? K.serve : K.bow, 16);
        const u = U.clamp((t - 2.85) / 0.25, 0, 1);
        d.cl = U.lerp(-700, -12, U.ease.in(u));
        if (cross(3.1)) { m.cam.shake(10); Au().play('clang', 1); FX.dust(d.ox, 0, 10); }
        o.pup.set(PO.hurt, 20);
        m.focus = { x: (f.x + o.x) / 2, y: -150, z: 0.9, k: 4 };
        return false;
      }
      // ---- the lid comes off: served ----
      if (d.done === undefined) {
        f.pup.fx.tool = 'cloche';
        f.pose(K.kiss2, 30);
        const u = U.clamp((t - 3.6) / 0.25, 0, 1);
        d.cl = U.lerp(-12, -520, U.ease.out(u));
        d.garnish = true;
        if (cross(3.62)) { Au().play('applause', 0.7); Au().play('chime', 0.9); m.flash('255,240,210', 0.3); say(d.ox, -300, 'BON APPÉTIT!', '#ffffff', 40); }
        if (t >= 3.85) {
          d.done = t;
          const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
          bits(c0.x, c0.y, 18, 520);
          FX.add({ type: 'star', x: c0.x, y: c0.y, life: 0.4, size: 90, color: '255,240,210', rot: 0, alpha: 1 });
          m.ultFinish(c, 104, dir * 820, -720);
        }
        m.focus = { x: (f.x + o.x) / 2, y: -170, z: 0.88, k: 5 };
        return false;
      }
      const u = t - d.done;
      d.cl = U.lerp(d.cl, -900, Math.min(1, dt * 6));
      d.plate = Math.max(0, 1 - u / 0.4);
      f.pose(K.kiss2, 12);
      return u > 0.7;
    },
  };

  // ---------------- basic combo: knife, knife, kick ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 110, trail: 'handF', trailT: [0.04, 0.12],
      keys: [[0, K.chopA], [0.07, K.chopB, U.ease.out], [0.16, K.chopB], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 66, oy: -70, hw: 50, hh: 34, dmg: 10, kb: [170, -30], stun: 0.32 }],
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 120, trail: 'handF', trailT: [0.04, 0.16],
      keys: [[0, K.jab0], [0.09, K.jab1, U.ease.out], [0.2, K.jab1], [0.3, K.idle]],
      hits: [{ t: 0.09, life: 0.08, ox: 72, oy: -72, hw: 54, hh: 36, dmg: 12, kb: [200, -60], stun: 0.34 }],
    },
    {
      dur: 0.46, cancel: 0.3, lunge: 150, trail: 'footF', trailT: [0.14, 0.26],
      keys: [[0, K.kick0], [0.14, K.kick0], [0.2, K.kick1, U.ease.out], [0.36, K.kick1], [0.46, K.idle]],
      hits: [{ t: 0.19, life: 0.1, ox: 86, oy: -60, hw: 60, hh: 44, dmg: 20, kb: [320, -760], launch: true, heavy: true }],
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.8, trail: 'feet', trailT: [0.06, 0.26],
    keys: [[0, K.airA], [0.12, K.airA], [0.18, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.16, life: 0.12, ox: 50, oy: -20, hw: 58, hh: 48, dmg: 18, kb: [240, 160], stun: 0.4 }],
  };

  // ---------------- CPU game plan: follow the ticket ----------------
  const IDX = { chop: CHOP, sear: SEAR, boil: BOIL, toss: TOSS, season: SEASON };
  function inRange(k, dist, dy, f, o) {
    const grounded = o.onGround !== false && dy > -80;
    if (k === 'chop') return dist < 210 && Math.abs(dy) < 110;
    if (k === 'sear') return dist < 190 && Math.abs(dy) < 120;
    if (k === 'boil') return dist > 130 && dist < 700 && f.onGround && grounded;
    if (k === 'toss') return dist < 820;
    return dist < 250 && Math.abs(dy) < 110;
  }
  function think(ai, f, o, c) {
    const T = cd(f), r = Math.random(), dist = c.dist, dy = c.dy || 0;
    if (T.serveT > 0) return false;
    const k = T.ticket[T.i];
    if (k && ai.ok(IDX[k]) && inRange(k, dist, dy, f, o) && r < 0.7) { ai.press('ab', IDX[k]); return true; }
    // the next step is cooling down: never ruin the dish, unless the ticket is going stale
    if (T.tt > TICKET_LIFE * 0.8 && T.i === 0 && r < 0.2) {
      for (const s of STEPS) if (ai.ok(IDX[s]) && inRange(s, dist, dy, f, o)) { ai.press('ab', IDX[s]); return true; }
    }
    return false;
  }

  const introKeys = [[0, K.idle], [0.3, K.chopA], [0.55, K.chopB], [0.8, K.chopA], [1.05, K.chopB], [1.4, K.portrait], [1.8, K.idle]];

  const CHEF = {
    id: 'chef',
    name: 'CHEF',
    title: 'The Head Chef',
    kanji: '厨',
    element: 'chef',
    elementRGB: RED_RGB,
    ghostColor: 'rgb(247,245,239)',
    trailRGB: '247,245,239',
    bio: 'He ran the busiest kitchen in the valley for thirty years, and he ran it like a fight: every order on time, every plate perfect. The tournament crowds ate at his place after every final. This year he hung up a sign, CLOSED FOR THE TOURNAMENT, and brought his knives.',
    unlock: {
      hint: 'Win a HARD play-mode tournament as each of his kitchen brigade: Flaris (the stove), Sikle (the knives), Ringo (the plates) and Kari (the harvest).',
      tease: 'Somewhere in the valley a kitchen is short four cooks...',
      progress: () => BRIGADE.filter((id) => SL.Skins.hard(id)).length + '/4 done',
      when: (ev) => ev.type === 'tourney' && ev.level === 'hard' && !ev.chaos && !!ev.you && ev.champion === ev.you &&
        BRIGADE.every((id) => id === ev.champion || SL.Skins.hard(id)) && BRIGADE.includes(ev.champion),
    },
    style: {
      color: JACKET, colorBack: JACKET_B, glowRGB: RED_RGB, width: 5.8,
      parts: { armF: JACKET, armB: JACKET_B, legF: TROUSER, legB: TROUSER_B, torso: JACKET, head: SKIN },
    },
    colors: { main: RED, light: '#fff4e6', dark: '#3a1a14' },
    stats: { hp: 1080, speed: 600, jump: 1120 },
    dash: { speed: 1500, dur: 0.17, cd: 0.5, air: 1 },
    ai: { range: [60, 240], abilityRate: 1.0, retreat: 0.2, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { mid, hair, weapon: apron, front },
    overlay,
    onDealHit(f, o, h) {
      if (h.season) {
        o.blind = Math.max(o.blind || 0, 1.8);
        o.blindX = o.x + U.rand(-280, 280);
        cd(f).sneeze = o;
      }
    },
    ambient(f, dt) {
      const T = cd(f), m = f.m;
      f.dmgMult = KIT * (1 + 0.08 * T.stars);
      f.pup.fx.stars = T.stars;
      // what's in his hand
      const ab = f.state === 'ability' && f.ab ? f.ab.id : null;
      f.pup.fx.tool = ab ? (ab === 'boil' && f.d.thrown ? 'none' : TOOL[ab]) : 'knife';
      f.pup.fx.hot = ab === 'sear' ? 1 : 0;
      T.pop = Math.max(0, T.pop - dt);
      T.wrong = Math.max(0, T.wrong - dt);
      if (T.sneeze) { const o = T.sneeze; T.sneeze = null; const c = o.center ? o.center() : { x: o.x, y: o.y - 70 }; say(c.x, c.y - 120, 'ACHOO!', '#f6f3ec', 30); for (let i = 0; i < 8; i++) FX.add({ type: 'smoke', x: c.x + U.rand(-30, 30), y: c.y - 40 + U.rand(-20, 20), vx: U.rand(-80, 80), vy: U.rand(-60, 20), drag: 1.5, life: 0.8, size: 10, size1: 30, color: '230,228,224', add: false, alpha: 0.7 }); Au().play('pop', 0.5); }
      if (!m || f.state === 'ko') return;
      if (T.serveT > 0) {
        if (m.phase === 'fight') { T.serveT -= dt; if (T.serveT <= 0) { T.serveT = 0; serve(f, m); } }
        return;
      }
      if (m.phase === 'fight') {
        T.tt += dt;
        if (T.tt > TICKET_LIFE) {
          const tp = ticketPos(f);
          if (T.i > 0) say(tp.x, tp.y - 26, 'TOO SLOW!', '#d8432c', 20);
          newTicket(T); T.pop = 0.3; Au().play('tick', 0.4);
        }
      }
    },
    dashFx(f) { bits(f.x, f.y - 50, 2, 120); },
    jumpFx(f) { FX.dust(f.x, f.y, 4); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      f.pup.fx.tool = 'knife';
      if (f.at(0.32) || f.at(0.57) || f.at(0.82) || f.at(1.07)) { const J = f.pup.J; bits(J.hF.x + f.facing * 20, J.hF.y + 10, 3, 200); Au().play('slice', 0.5); }
      if (f.at(1.4)) Au().play('chime', 0.5);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.6 ? K.kiss : K.kiss2);
      f.pup.fx.tool = 'none';
      if (f.at(0.65)) { const J = f.pup.J; FX.add({ type: 'star', x: J.hF.x, y: J.hF.y, life: 0.35, size: 26, color: '255,240,210', rot: 0, alpha: 1 }); Au().play('chime', 0.6); }
    },
  };
  const BRIGADE = ['flaris', 'sikle', 'ringo', 'kari'];

  SL.Roster.push(CHEF);
  SL.ChefKit = { K, drawDish, drawIngr, bits, DISH, STEP, ICON };
})();
