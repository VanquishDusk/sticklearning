/* Stick Legends — OVERHAUL, part 5: the power cards you pick up on THE CLIMB.

   A run keeps its cards in m.deck ({ id: how many }). Nothing here does anything in a match without one.
   To add a card: an entry in CARDS (with a picture), and its effect further down through n(f, id). */
(function () {
  'use strict';
  const SL = window.SL, OV = SL.OV;
  if (!OV) return;
  const U = SL.U, FX = SL.FX, INK = SL.INK, P = SL.P;
  const Au = () => SL.Audio;
  const F = SL.Fighter.prototype, TAU = Math.PI * 2;

  const RARE = { common: { name: 'COMMON', col: '#6f7682', w: 10 }, rare: { name: 'RARE', col: '#2b7fd9', w: 5 }, epic: { name: 'EPIC', col: '#d99a00', w: 1.7 } };

  // ---------------- the pictures: drawn in a box from -40 to 40 ----------------
  const line = (c, ...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); };
  const shape = (c, col, ...p) => { line(c, ...p); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); };
  const disc = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (col) { c.fillStyle = col; c.fill(); } c.stroke(); };
  const star = (c, x, y, n, r0, r1, col, a) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const q = (a || 0) + (i / (n * 2)) * TAU - Math.PI / 2, r = i % 2 ? r1 : r0; c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } c.closePath(); if (col) { c.fillStyle = col; c.fill(); } c.stroke(); };
  /** a tiny stickman: x, feet y, height, colour, arms up? */
  const man = (c, x, y, h, col, up) => {
    const s = h / 40, w = c.lineWidth;
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 5.5;
    line(c, -7, 0, 0, -14, 7, 0); c.stroke(); line(c, 0, -14, 0, -28); c.stroke();
    if (up) { line(c, -10, -36, 0, -26, 10, -36); } else { line(c, -9, -17, 0, -26, 9, -17); } c.stroke();
    c.beginPath(); c.arc(0, -34, 6, 0, TAU); c.fillStyle = col; c.fill(); c.restore(); c.lineWidth = w;
  };
  const heart = (c, x, y, s, col) => { c.beginPath(); c.moveTo(x, y + 22 * s); c.bezierCurveTo(x - 40 * s, y - 4 * s, x - 22 * s, y - 32 * s, x, y - 12 * s); c.bezierCurveTo(x + 22 * s, y - 32 * s, x + 40 * s, y - 4 * s, x, y + 22 * s); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); };
  const shield = (c, col, s) => { c.beginPath(); c.moveTo(0, -34 * s); c.lineTo(28 * s, -24 * s); c.quadraticCurveTo(28 * s, 16 * s, 0, 34 * s); c.quadraticCurveTo(-28 * s, 16 * s, -28 * s, -24 * s); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); };
  const bolt = (c, col, x, y, s) => shape(c, col, x + 6 * s, y - 34 * s, x - 16 * s, y + 4 * s, x - 1 * s, y + 4 * s, x - 8 * s, y + 34 * s, x + 17 * s, y - 8 * s, x + 2 * s, y - 8 * s);
  const RED = '#d9362b', GOLD = '#f2b52c', BLUE = '#4a90e2', GREEN = '#36b160', PALE = '#efeae2';

  const PIC = {
    heavy(c) { shape(c, RED, -26, -14, -18, -26, 24, -26, 30, -16, 30, 12, 20, 26, -18, 26, -28, 14); for (const x of [-8, 6, 20]) { line(c, x, -24, x, -6); c.stroke(); } line(c, -26, 2, 2, 2, 8, 12); c.stroke(); },
    skin(c) { shield(c, '#8fa6bd', 1.05); line(c, 0, -34, 0, 32); c.stroke(); line(c, -28, -8, 28, -8); c.stroke(); },
    heart(c) { heart(c, 0, 4, 1.35, RED); c.fillStyle = '#fff'; c.fillRect(-13, -9, 26, 7); c.fillRect(-3.5, -18.5, 7, 26); },
    feet(c) { shape(c, BLUE, -14, -26, 6, -26, 6, -2, 30, 8, 32, 22, -16, 22); c.lineWidth = 4; for (const y of [-18, -4, 10]) { line(c, -36, y, -22, y); c.stroke(); } },
    leech(c) { c.beginPath(); c.moveTo(0, -34); c.bezierCurveTo(30, 4, 24, 32, 0, 32); c.bezierCurveTo(-24, 32, -30, 4, 0, -34); c.fillStyle = RED; c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(-12, 5, 24, 7); c.fillRect(-3.5, -3.5, 7, 24); },
    battery(c) { shape(c, PALE, -20, -24, 20, -24, 20, 32, -20, 32); shape(c, INK, -8, -32, 8, -32, 8, -26, -8, -26); bolt(c, GOLD, 0, 4, 0.62); },
    fuse(c) { disc(c, 0, 5, 27, '#fff'); shape(c, INK, -6, -34, 6, -34, 6, -26, -6, -26); c.lineWidth = 5; line(c, 0, -10, 0, 5, 12, 12); c.stroke(); c.beginPath(); c.moveTo(0, 5); c.arc(0, 5, 20, -Math.PI / 2, 0.4); c.closePath(); c.fillStyle = 'rgba(74,144,226,.45)'; c.fill(); },
    arms(c) { c.lineWidth = 5; line(c, -38, 6, -30, -8, -22, 8, -14, -8, -6, 8, 2, 0); c.stroke(); c.lineWidth = 4; disc(c, 18, 0, 19, RED); line(c, 8, -4, 20, -4); c.stroke(); shape(c, '#fff', -2, -12, 6, -12, 6, 13, -2, 13); },
    aid(c) { shape(c, '#fff', -32, -18, 32, -18, 32, 28, -32, 28); line(c, -12, -18, -12, -28, 12, -28, 12, -18); c.stroke(); c.fillStyle = GREEN; c.fillRect(-16, 0, 32, 10); c.fillRect(-5, -11, 10, 32); },
    springs(c) { c.lineWidth = 5; line(c, -18, 32, 18, 26, -18, 18, 18, 11, -18, 3, 18, -4); c.stroke(); c.lineWidth = 4; shape(c, GREEN, 0, -38, 20, -18, 8, -18, 8, -6, -8, -6, -8, -18, -20, -18); },
    ender(c) { c.beginPath(); c.arc(0, -6, 26, Math.PI * 0.85, Math.PI * 0.15); c.lineTo(14, 26); c.lineTo(-14, 26); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 11, -4, 7, 8, 0, 0, TAU); c.fill(); } for (const x of [-6, 0, 6]) { line(c, x, 16, x, 26); c.stroke(); } },
    pocket(c) { for (let i = 0; i < 3; i++) shape(c, i ? '#fff' : GOLD, -22 + 4, 14 - i * 21, 28, 14 - i * 21, 22, 28 - i * 21, -28 + 4, 28 - i * 21); },
    quake(c) { c.lineWidth = 5; line(c, -38, 24, 38, 24); c.stroke(); c.lineWidth = 4; for (const s of [-1, 1]) for (const r of [16, 30]) { c.beginPath(); c.moveTo(s * r, 20); c.quadraticCurveTo(s * (r + 2), 0, s * (r - 10), -10 - r * 0.2); c.stroke(); } shape(c, RED, -8, -36, 8, -36, 8, -8, 16, -8, 0, 14, -16, -8, -8, -8); },
    arc(c) { bolt(c, GOLD, 0, 0, 0.95); disc(c, -28, 18, 7, '#fff'); disc(c, 28, -20, 7, '#fff'); disc(c, 26, 22, 7, '#fff'); },
    shade(c) { c.globalAlpha = 0.35; man(c, -14, 32, 62, INK, true); c.globalAlpha = 1; man(c, 10, 32, 66, INK, true); },
    mirror(c) { shield(c, '#fff', 0.72); c.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; line(c, Math.cos(a) * 30, Math.sin(a) * 30, Math.cos(a) * 40, Math.sin(a) * 40); c.stroke(); } line(c, -8, 8, 8, -10); c.stroke(); },
    slowly(c) { shape(c, PALE, -20, -32, 20, -32, 4, 0, 20, 32, -20, 32, -4, 0); shape(c, GOLD, -14, 30, 14, 30, 0, 10); shape(c, GOLD, -10, -18, 10, -18, 0, -2); },
    fire(c) { c.beginPath(); c.moveTo(-22, 30); c.quadraticCurveTo(-32, 2, -10, -12); c.quadraticCurveTo(-8, 0, 0, 0); c.quadraticCurveTo(-6, -22, 10, -36); c.quadraticCurveTo(8, -14, 22, -4); c.quadraticCurveTo(34, 12, 22, 30); c.closePath(); c.fillStyle = '#f26a1b'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-9, 30); c.quadraticCurveTo(-14, 14, 1, 6); c.quadraticCurveTo(15, 16, 10, 30); c.closePath(); c.fillStyle = '#ffe07a'; c.fill(); },
    cold(c) { c.strokeStyle = BLUE; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.save(); c.rotate((i / 3) * Math.PI); line(c, 0, -34, 0, 34); c.stroke(); for (const s of [-1, 1]) { line(c, -10, s * 30, 0, s * 19, 10, s * 30); c.stroke(); } c.restore(); } },
    thorns(c) { star(c, 0, 0, 9, 36, 20, '#7a8a4f'); disc(c, 0, 0, 10, '#fff'); },
    pop(c) { star(c, 0, 0, 10, 38, 22, '#f26a1b', 0.2); star(c, 0, 0, 8, 20, 11, '#ffe07a'); },
    moons(c) { man(c, 0, 26, 50, INK, false); c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 37, 13, -0.3, 0, TAU); c.stroke(); c.lineWidth = 4; disc(c, -34, 10, 9, GOLD); disc(c, 34, -11, 9, GOLD); },
    pins(c) { c.beginPath(); c.moveTo(8, 32); c.quadraticCurveTo(-2, 6, 12, -10); c.quadraticCurveTo(4, -32, 17, -34); c.quadraticCurveTo(30, -32, 23, -10); c.quadraticCurveTo(36, 6, 27, 32); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.fillStyle = RED; c.fillRect(10.5, -13, 14, 5); disc(c, -15, 14, 18, INK); c.fillStyle = '#fff'; for (const q of [[-20, 6], [-11, 5], [-16, 14]]) { c.beginPath(); c.arc(q[0], q[1], 2.6, 0, TAU); c.fill(); } },
    rocket(c) { c.save(); c.rotate(0.7); c.beginPath(); c.moveTo(0, -38); c.quadraticCurveTo(18, -16, 12, 18); c.lineTo(-12, 18); c.quadraticCurveTo(-18, -16, 0, -38); c.fillStyle = '#fff'; c.fill(); c.stroke(); disc(c, 0, -8, 6, BLUE); shape(c, RED, -12, 4, -24, 22, -11, 18); shape(c, RED, 12, 4, 24, 22, 11, 18); shape(c, GOLD, -7, 20, 7, 20, 0, 37); c.restore(); },
    life(c) { heart(c, 0, 2, 1.45, GREEN); c.font = 'italic 34px ' + SL.UI.FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('+1', -1, 9); },
    over(c) { c.beginPath(); c.arc(0, 14, 32, Math.PI, 0); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 14); c.arc(0, 14, 30, -0.9, 0); c.closePath(); c.fillStyle = RED; c.fill(); c.lineWidth = 5; line(c, 0, 14, 20, -7); c.stroke(); disc(c, 0, 14, 5, INK); },
    twice(c) { shape(c, PALE, -30, -26, 8, -30, 14, 20, -24, 24); shape(c, '#fff', -8, -18, 28, -14, 24, 34, -13, 30); c.font = 'italic 30px ' + SL.UI.FONT; c.textAlign = 'center'; c.fillStyle = RED; c.fillText('×2', 7, 19); },
    giant(c) { man(c, 8, 34, 84, INK, true); man(c, -26, 34, 26, RED, false); },
    rage(c) { disc(c, 0, 0, 32, RED); c.lineWidth = 6; line(c, -21, -13, -5, -4); c.stroke(); line(c, 21, -13, 5, -4); c.stroke(); c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 12, 2, 5, 0, TAU); c.fill(); } c.lineWidth = 4; line(c, -14, 19, -7, 13, 0, 19, 7, 13, 14, 19); c.stroke(); },
    half(c) { disc(c, 0, 0, 32, GOLD); c.save(); c.beginPath(); c.rect(2, -40, 40, 80); c.clip(); c.fillStyle = PALE; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill(); c.restore(); line(c, 4, -31, -5, -10, 6, 8, -3, 31); c.stroke(); c.font = 'italic 26px ' + SL.UI.FONT; c.textAlign = 'center'; c.fillStyle = INK; c.fillText('½', 17, 9); },
    encore(c) { star(c, 0, 0, 5, 26, 12, GOLD); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 34, -1.1, 3.6); c.stroke(); shape(c, INK, 8, -40, 26, -28, 7, -20); },
    iron(c) { shape(c, '#6f7682', -34, -18, 34, -18, 22, -4, 12, -4, 12, 12, 24, 28, -24, 28, -12, 12, -12, -4, -24, -4); },
  };

  // ---------------- the cards. max: how many of it a run can hold ----------------
  const CARDS = (OV.CARDS = [
    ['heavy', 'HEAVY HANDS', 'common', 'You hit 15% harder.', 9],
    ['skin', 'THICK SKIN', 'common', 'You take 12% less damage.', 6],
    ['heart', 'BIG HEART', 'common', '+20% max health, and a full heal right now.', 9],
    ['feet', 'QUICK FEET', 'common', 'Run 12% faster and dash more often.', 5],
    ['leech', 'LEECH', 'common', 'Heal 3% of all the damage you do.', 5],
    ['battery', 'BATTERY', 'common', 'The RUSH meter fills 40% faster.', 5],
    ['fuse', 'SHORT FUSE', 'common', 'Abilities come back 20% sooner.', 6],
    ['arms', 'LONG ARMS', 'common', 'Every swing reaches further.', 4],
    ['aid', 'FIRST AID', 'common', 'Heal 12% more after every floor.', 5],
    ['springs', 'SPRINGS', 'common', 'One more jump in the air, and all of them higher.', 3],
    ['ender', 'LAST LAUGH', 'common', '+40% damage to anyone below a third of their health.', 4],
    ['pocket', 'DEEP POCKETS', 'common', 'Start every floor with one more bar of RUSH.', 3],
    ['quake', 'AFTERSHOCK', 'rare', 'Dives, spikes and smashes send waves along the floor.', 4],
    ['arc', 'CHAIN SPARK', 'rare', 'Every 5th hit jumps to the foes around it.', 4],
    ['shade', 'SHADOW', 'rare', 'Your shadow repeats every launcher, spike, smash and dash strike.', 3],
    ['mirror', 'MIRROR', 'rare', 'A parry blasts everyone near you.', 3],
    ['slowly', 'LONG SECOND', 'rare', 'A perfect dodge slows time for much longer.', 3],
    ['fire', 'HOT FEET', 'rare', 'Your dashes leave fire behind.', 4],
    ['cold', 'COLD SNAP', 'rare', 'A full smash freezes everyone it hits.', 3],
    ['thorns', 'THORNS', 'rare', 'Whoever hits you gets most of it back.', 4],
    ['pop', 'POPPERS', 'rare', 'Foes explode when they\'re knocked out.', 4],
    ['moons', 'MOONS', 'rare', 'Two more orbs circle you and hit whoever they touch.', 4],
    ['pins', 'BOWLER', 'rare', 'Bodies you send flying hit twice as hard.', 4],
    ['rocket', 'RUNNING START', 'rare', 'The first blow after a RUSH hits 60% harder.', 4],
    ['life', 'EXTRA LIFE', 'epic', 'The next time you\'d go down, you get back up.', 2],
    ['over', 'OVERCLOCK', 'epic', 'OVERDRIVE lasts 60% longer and hits harder.', 3],
    ['twice', 'DOUBLE TAP', 'epic', 'One ability in three costs no cooldown at all.', 2],
    ['giant', 'GROWTH', 'epic', 'You\'re 20% bigger, and so is everything you do.', 2],
    ['rage', 'RED MIST', 'epic', 'The lower your health, the harder you hit. Up to +80%.', 2],
    ['half', 'HALF PRICE', 'epic', 'RUSH and BURST cost half a bar.', 1],
    ['encore', 'ENCORE', 'epic', 'Your ultimate comes back twice as fast.', 2],
    ['iron', 'IRON NERVE', 'epic', 'Light blows can\'t knock you out of what you\'re doing.', 1],
  ].map(([id, name, rar, text, max]) => ({ id, name, rar, text, max, pic: PIC[id] })));
  OV.RARE = RARE;
  const BY = {}; for (const c of CARDS) BY[c.id] = c;
  OV.card = (id) => BY[id];

  /** the picture, s across */
  OV.cardPic = function (ctx, id, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 80, s / 80);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = ctx.lineCap = 'round'; ctx.textBaseline = 'alphabetic';
    BY[id].pic(ctx);
    ctx.restore();
  };

  /** three different ones you can still use. good: nothing common in it */
  OV.deal = function (m, good) {
    const own = m.player.def.id, pool = CARDS.filter((c) => (m.deck[c.id] || 0) < c.max && !(good && c.rar === 'common') && !(c.id === 'giant' && (own === 'bragg' || own === 'mio' || (own === 'mixup')))), out = [];
    while (out.length < 3 && pool.length) {
      let r = Math.random() * pool.reduce((s, c) => s + RARE[c.rar].w, 0), i = 0;
      while (i < pool.length - 1 && (r -= RARE[pool[i].rar].w) > 0) i++;
      out.push(pool.splice(i, 1)[0].id);
    }
    return out;
  };
  /** how many of a card the fighter you're playing holds */
  const n = (f, id) => (f && f.m && f.m.deck && f === f.m.player && f.m.deck[id]) || 0;
  OV.has = n;
  OV.take = function (m, id) {
    const q = m.player;
    m.deck[id] = (m.deck[id] || 0) + 1;
    if (id === 'heart') { q.maxHp = Math.round(q.maxHp * 1.2); q.hp = q.maxHp; }
    if (id === 'springs') q.maxJumps++;
    if (id === 'encore') { m.ultEvery = Math.max(3, Math.ceil(m.ultEvery / 2)); if (q.ultUsed && m.ultK >= m.ultEvery) { q.ultUsed = false; m.ultK = 0; } }
    if (id === 'giant') { q.size = (q.size || 1) + 0.2; q.pup.scale = q.size; }
  };

  // =====================================================================
  // what they do
  // =====================================================================
  // ---- numbers ----
  OV.might.push((f, S) => {
    if (!f.m.deck) return 1;
    return (1 + 0.15 * n(f, 'heavy')) * (1 + 0.2 * n(f, 'giant')) * (S.od > 0 ? 1 + 0.12 * n(f, 'over') : 1) * (1 + 0.8 * n(f, 'rage') * Math.max(0, 1 - f.hp / f.maxHp));
  });
  OV.power.push((src, tg, h, m) => {
    if (!m.deck) return 1;
    if (tg === m.player) return Math.pow(0.88, n(tg, 'skin'));
    if (src !== m.player) return 1;
    return (tg.hp < tg.maxHp / 3 ? 1 + 0.4 * n(src, 'ender') : 1) * (h.ov === 'bowl' ? 1 + n(src, 'pins') : 1);
  });
  const gk0 = OV.gainK, cost0 = OV.cost, od0 = OV.odTime;
  OV.gainK = (f) => gk0(f) * (1 + 0.4 * n(f, 'battery'));
  OV.cost = (f) => cost0(f) * (n(f, 'half') ? 0.5 : 1);
  OV.odTime = (f) => od0(f) * (1 + 0.6 * n(f, 'over'));
  const sm0 = F.speedMul;
  F.speedMul = function () { return sm0.call(this) * (1 + 0.12 * n(this, 'feet')); };
  const dj0 = F.doJump;
  F.doJump = function () { dj0.call(this); const k = n(this, 'springs'); if (k) this.vy *= 1 + 0.07 * k; };
  const hb0 = F.hitbox;
  F.hitbox = function (o) {
    const k = n(this, 'arms');
    return hb0.call(this, k && o.hw ? Object.assign({}, o, { hw: o.hw * (1 + 0.16 * k), hh: (o.hh || 0) * (1 + 0.08 * k), ox: (o.ox || 0) * (1 + 0.12 * k) }) : o);
  };
  const sa0 = F.startAbility;
  F.startAbility = function (i) {
    sa0.call(this, i);
    const k = n(this, 'twice');
    if (k && Math.random() < 0.18 + 0.16 * k && this.cds[i] > 0.4) { this.cds[i] = 0.4; FX.text(this.x, this.y - 165, 'FREE!', '#d99a00', 28); Au().play('ching', 0.5); }
  };
  const th0 = F.takeHit;
  F.takeHit = function (h, src, px, py) {
    const hold = n(this, 'iron') && !h.launch && !h.heavy && !h.freeze && (this.state === 'attack' || this.state === 'ability') && !(this.armor > 0);
    if (hold) this.armor = 1;
    try { return th0.call(this, h, src, px, py); } finally { if (hold && (this.state === 'attack' || this.state === 'ability')) this.armor = 0; }
  };

  // ---- on the clock ----
  OV.before.push(function (f, S, dt) {
    const m = f.m;
    if (!m.deck || f !== m.player) return;
    const k = n(f, 'fuse');
    if (k) for (let i = 0; i < f.cds.length; i++) if (f.cds[i] > 0) f.cds[i] = Math.max(0, f.cds[i] - dt * 0.25 * k);
    if (n(f, 'feet') && f.dashCd > 0) f.dashCd -= dt * 0.35 * n(f, 'feet');
    // HOT FEET
    if (n(f, 'fire') && f.state === 'dash' && Math.abs(f.x - (S.flameX === undefined ? 1e9 : S.flameX)) > 44) { S.flameX = f.x; m.addEnt(new Flame(f, f.x, f.y)); }
    if (f.state !== 'dash') S.flameX = undefined;
    // MOONS
    if (n(f, 'moons') && !(S.moons && !S.moons.dead && S.moons.f === f && m.ents.indexOf(S.moons) >= 0)) m.addEnt((S.moons = new Moons(f)));
  });
  /** a blow of the cards' own: it doesn't use up a counter, and shields don't stop it */
  const extra = (o) => Object.assign({ passive: true, blast: true, unblockable: true, stun: 0.35 }, o);
  class Flame {
    constructor(f, x, y) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.x = x; this.y = y; this.t = Math.random() * 0.2; this.next = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt; this.next -= dt;
      if (this.t > 1.9) { this.dead = true; return; }
      if (Math.random() < dt * 9) FX.flame(this.x + U.rand(-16, 16), this.y - 6, 0.6, 0, -70);
      if (this.next > 0 || m.phase !== 'fight') return;
      for (const e of m.foes()) if (Math.abs(e.x - this.x) < 34 + 14 * (e.size || 1) && e.y > this.y - 70 && e.y <= this.y + 8) { this.next = 0.3; e.takeHit(extra({ dmg: 5 + 4 * n(this.f, 'fire'), chip: true, burn: 1.5, element: 'fire' }), this.f, e.x, e.y - 30); }
    }
    draw(ctx) {
      const a = Math.min(1, (1.9 - this.t) * 3), t = this.t * 13;
      ctx.save(); ctx.translate(this.x, this.y); ctx.globalAlpha = a;
      for (const [col, k] of [['#e8481a', 1], ['#ff9a1f', 0.68], ['#ffe878', 0.38]]) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-26 * k, 0); ctx.quadraticCurveTo(-24 * k, -22 * k, (-10 + Math.sin(t) * 5) * k, -46 * k); ctx.quadraticCurveTo(-4 * k, -26 * k, (4 + Math.sin(t + 1) * 4) * k, -34 * k); ctx.quadraticCurveTo(22 * k, -24 * k, 26 * k, 0); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }
  class Moons {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.t = 0; this.dead = false; this.hit = new Map(); }
    at(i, k) { const a = this.t * 3.4 + (i / k) * TAU, s = this.f.size || 1; return { x: this.f.x + Math.cos(a) * 88 * s, y: this.f.y - 58 * s + Math.sin(a) * 26 * s, z: Math.sin(a) }; }
    update(dt, m) {
      this.t += dt;
      const k = 2 * n(this.f, 'moons');
      if (!k || this.f.hp <= 0) { this.dead = !k; return; }
      if (m.phase !== 'fight') return;
      for (const e of m.foes()) {
        if (this.t - (this.hit.has(e) ? this.hit.get(e) : -9) < 0.55 || e.state === 'down') continue;
        const b = e.hurtbox();
        for (let i = 0; i < k; i++) {
          const p = this.at(i, k);
          if (Math.abs(p.x - b.x) > b.hw + 12 || Math.abs(p.y - b.y) > b.hh + 12) continue;
          this.hit.set(e, this.t);
          e.takeHit(extra({ dmg: 11, kb: [60, 0], stun: 0.22, noCombo: true, element: 'grit', ov: 'moon' }), this.f, p.x, p.y);
          FX.ring(p.x, p.y, { r0: 6, r1: 34, life: 0.16, color: '242,181,44', w: 4 });
          break;
        }
      }
    }
    draw(ctx) {
      const k = 2 * n(this.f, 'moons');
      for (let i = 0; i < k; i++) {
        const p = this.at(i, k), r = 10 + p.z * 2;
        ctx.fillStyle = '#f2b52c'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x - 3, p.y - 3, 2.6, 0, TAU); ctx.fill();
      }
    }
  }

  // ---- when a blow lands ----
  OV.landed.push(function (src, tg, h, r, was, m) {
    if (!m.deck || r === 'block') return;
    const q = m.player;
    if (tg === q) {
      const k = n(q, 'thorns');
      if (k && src !== m.nobody && src.hp > 0 && !h.chip && was.dmg > 0) {
        const c = src.center();
        FX.arc(q.x, q.y - 60, c.x, c.y, { life: 0.16, w: 5, color: '122,138,79', jag: 0.12 }); FX.sparks(c.x, c.y, 12, '122,138,79');
        src.takeHit(extra({ dmg: Math.max(4, Math.round(was.dmg * 0.7 * k)), kb: [260, -120], ov: 'thorn', element: 'grit' }), q, c.x, c.y);
      }
      return;
    }
    if (src !== q) return;
    const S = OV.st(q), heal = n(q, 'leech');
    if (heal && q.hp > 0) { S.sip = (S.sip || 0) + was.dmg * 0.03 * heal; if (S.sip >= 1) { q.hp = Math.min(q.maxHp, q.hp + Math.floor(S.sip)); S.sip -= Math.floor(S.sip); } }
    if (h.passive || h.chip) return;
    // CHAIN SPARK
    const k = n(q, 'arc');
    if (k && (S.sparks = (S.sparks || 0) + 1) >= 5) {
      S.sparks = 0;
      const c = tg.center(), L = m.foes().filter((e) => e !== tg && Math.hypot(e.x - tg.x, e.y - tg.y) < 460).sort((a, b) => Math.abs(a.x - tg.x) - Math.abs(b.x - tg.x)).slice(0, 1 + k);
      Au().play('zip', 0.8);
      FX.boltBurst(c.x, c.y, 5, 300, 0.7);
      for (const e of L) { const p = e.center(); FX.arc(c.x, c.y, p.x, p.y, { life: 0.22, w: 6, color: '255,205,60', branch: 2 }); e.takeHit(extra({ dmg: 18 + 10 * k, kb: [90, -40], stun: 0.45, shock: 1, ov: 'arc', element: 'grit' }), q, p.x, p.y); }
      if (!L.length && tg.hp > 0) { FX.arc(c.x, c.y - 300, c.x, c.y, { life: 0.22, w: 6, color: '255,205,60', branch: 2 }); tg.takeHit(extra({ dmg: 10 + 8 * k, kb: [40, 0], stun: 0.4, shock: 1, ov: 'arc', element: 'grit' }), q, c.x, c.y); }
    }
  });

  // ---- when you do something worth a word ----
  /** your shadow, a beat behind you */
  class Shade {
    constructor(f, h, k) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.J = SL.snapJ(f.pup.J); this.x0 = f.x; this.h = h; this.x = h.x; this.y = h.y; this.k = k; this.dir = f.facing; this.t = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt;
      if (!this.did && this.t >= 0.2) {
        this.did = true;
        const h = this.h, kb = h.kb || [200, 0];
        if (m.phase === 'fight') m.addHitbox({ owner: this.f, x: this.x, y: this.y, hw: h.hw * 1.15, hh: h.hh * 1.15, life: 0.07, dmg: Math.round((h.dmg || 20) * 0.5 * this.k), kb: [kb[0], kb[1]], launch: h.launch, heavy: true, stun: h.stun, spin: h.spin, kbDir: this.dir, element: this.f.def.element, passive: true, blast: true, unblockable: true, ov: 'shade' });
        FX.ring(this.x, this.y, { r0: 12, r1: 90, life: 0.22, color: '28,27,31', w: 6 }); Au().play('whoosh', 0.7);
      }
      if (this.t > 0.42) this.dead = true;
    }
    draw(ctx) {
      const a = this.t < 0.2 ? 0.25 + this.t * 2 : Math.max(0, 0.65 * (1 - (this.t - 0.2) / 0.22));
      ctx.save(); ctx.translate(-this.dir * 26 * Math.max(0, 1 - this.t / 0.2), 0); SL.drawSil(ctx, this.J, INK, 7, a, !!this.f.def.blade); ctx.restore();
    }
  }
  const SHADED = { launcher: 1, spike: 1, smash: 1, dash: 1 };
  OV.news.push(function (what, f, d) {
    const m = f.m;
    if (!m || !m.deck || f !== m.player) return;
    const S = OV.st(f);
    if (SHADED[what] && n(f, 'shade') && d.h && !d.h.shaded && !d.h.passive) { d.h.shaded = true; m.addEnt(new Shade(f, d.h, n(f, 'shade'))); }
    if (what === 'slam' || (what === 'swing' && d.c > 0.6) || what === 'slammed') {
      const k = n(f, 'quake');
      if (k) for (const s of what === 'swing' ? [f.facing] : [-1, 1]) OV.groundWave(f, s, { x: (d.tg || f).x + s * 60, dmg: 16 + 12 * k, pierce: true, passive: true, blast: true, unblockable: true, ov: 'quake', col: f.def.colors.main });
    }
    if (what === 'parry' && n(f, 'mirror')) {
      const k = n(f, 'mirror'), R = 230 + 40 * k;
      FX.ring(f.x, f.y - 56, { r0: 30, r1: R * 1.2, life: 0.36, color: OV.rgb(f), w: 14 }); m.cam.shake(12); Au().play('sonic', 0.8);
      for (const e of m.foes()) if (Math.hypot(e.x - f.x, e.y - f.y) < R) e.takeHit(extra({ dmg: 30 * k + 10, kb: [560, -430], launch: true, heavy: true, stun: 0.6, spin: 7, x: f.x, ov: 'mirror', element: f.def.element }), f, e.x, e.y - 60);
    }
    if (what === 'dodge' && n(f, 'slowly')) S.witch *= 1 + 0.9 * n(f, 'slowly');
    if (what === 'rush' && n(f, 'rocket')) { S.counter = 1.5; S.counterK = Math.max(S.counterK || 1, 1 + 0.6 * n(f, 'rocket')); }
    if (what === 'ko' && n(f, 'pop') && d.e) m.addEnt(new Fuse(f, d.e, n(f, 'pop')));
  });
  // COLD SNAP has to be on the blow before it lands
  OV.defend.push(function (tg, h, src) { if (h.ov === 'smash' && h.c >= 0.95 && n(src, 'cold')) h.freeze = 1.2 + 0.5 * n(src, 'cold'); return undefined; });
  /** POPPERS: a blink after they go */
  class Fuse {
    constructor(f, e, k) { this.kind = 'fx'; this.f = f; this.e = e; this.k = k; this.t = 0; this.dead = false; }
    update(dt, m) { this.t += dt; if (this.t < 0.16) return; this.dead = true; if (m.phase === 'fight') OV.boom(m, this.e.x, this.e.y - 50, 110 + 15 * this.k, 0, 22 + 16 * this.k, true); }
    draw() {}
  }
  void P;
})();
