/* =====================================================================
   Stick Legends — THE TRAINING ROOM
   Room: what the one across from you does (stand, block, hit back, really fight), who they are, and the rules
   (cooldowns, ultimate, health, speed); the damage numbers; the boxes that hit and get hit. T opens the options,
   R puts you both back in the middle. The choices are remembered.
   And where it happens: an animator's desk, with a stickman half drawn on it.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, INK = SL.INK, TAU = Math.PI * 2;
  const Au = () => SL.Audio, KEY = 'sl-training';

  // ---------------- the options ----------------
  const DEF = { act: 'stand', foe: null, cd: false, ult: true, hp: 'full', speed: 1, boxes: false, list: true };
  const load = () => { let o = {}; try { o = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* private mode */ } return Object.assign({}, DEF, o); };
  const save = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* private mode */ } };
  const ROWS = [
    { k: 'act', name: 'THEY', v: [['stand', 'STAND THERE'], ['block', 'BLOCK'], ['late', 'BLOCK AFTER THE FIRST HIT'], ['jump', 'JUMP'], ['poke', 'WALK UP AND PUNCH'], ['easy', 'FIGHT · EASY'], ['normal', 'FIGHT · NORMAL'], ['hard', 'FIGHT · HARD']] },
    { k: 'foe', name: 'AGAINST', v: () => [[null, 'THE DUMMY']].concat(SL.Unlocks.available().map((d) => [d.id, d.name])) },
    { k: 'cd', name: 'YOUR COOLDOWNS', v: [[false, 'NONE'], [true, 'LIKE A REAL FIGHT']] },
    { k: 'ult', name: 'YOUR ULTIMATE', v: [[true, 'ANY TIME'], [false, 'AT HALF HEALTH']] },
    { k: 'hp', name: 'YOUR HEALTH', v: [['full', 'REFILLS'], ['low', 'STAYS LOW']] },
    { k: 'speed', name: 'SPEED', v: [[1, 'NORMAL'], [0.5, 'HALF'], [0.25, 'QUARTER']] },
    { k: 'boxes', name: 'HIT BOXES', v: [[false, 'OFF'], [true, 'ON']] },
    { k: 'list', name: 'NEW MOVES LIST', v: [[true, 'SHOW'], [false, 'HIDE']], ov: true },
  ];
  const rows = () => ROWS.filter((r) => !r.ov || (SL.OV && SL.OV.drawMoves));
  const vals = (r) => (typeof r.v === 'function' ? r.v() : r.v);

  // ---------------- the one across from you, when they aren't really fighting ----------------
  class Partner {
    constructor(f, room) { this.f = f; this.room = room; this.next = 1; }
    update(dt) {
      const f = this.f, I = f.in, o = f.opp, act = this.room.o.act, free = f.isFree();
      I.mx = 0; I.down = false;
      // (a flier comes down to where you can reach them)
      if (act === 'block') I.down = true;
      else if (act === 'late') I.down = this.room.sinceHit < 1.1 && !f.isHit();
      else if (act === 'jump') { this.next -= dt; if (f.onGround && free && this.next <= 0) { I.jump = true; this.next = 1; } }
      else if (act === 'poke') {
        const d = Math.abs(o.x - f.x), dir = U.sign(o.x - f.x) || 1;
        if (free) this.next -= dt;
        if (d > 84) I.mx = dir;
        else if (free && this.next <= 0 && !(o.inv > 0) && o.state !== 'down') { I.attack = true; this.next = 1.3; }
      }
    }
  }

  // ---------------- the room ----------------
  class Room {
    constructor(m) {
      this.m = m; this.o = load(); this.open = false; this.sel = 0; this.t = 0;
      this.P = m.player; this.E = m.fighters.find((f) => f !== m.player);
      this.was = this.o.foe; this.hpWas = this.E.hp; this.sinceHit = 9;
      this.last = 0; this.dmg = 0; this.hits = 0; this.best = 0; this.on = false; this.ghosts = [];
      if (this.E.def.workshop) this.E.def.workshop.instant(this.E, m);
      this.brain();
    }
    fights() { const a = this.o.act; return a === 'easy' || a === 'normal' || a === 'hard'; }
    brain() {
      const E = this.E; E.ctrl = this.fights() ? new SL.AIController(E, this.o.act) : new Partner(E, this);
    }
    // ---- the numbers ----
    /** they lost n health */
    count(n) {
      if (!this.on) { this.on = true; this.dmg = 0; this.hits = 0; }
      this.dmg += n; if (n > 5 || !this.last) this.last = Math.round(n);
      this.hits = Math.max(this.hits, this.P.combo || 1); this.sinceHit = 0;
      this.best = Math.max(this.best, Math.round(this.dmg));
    }
    /** somebody's health ran out: they're straight back up, but what did it still counts */
    floored(f) { if (f === this.E) { if (this.hpWas > 0) this.count(this.hpWas); f.ultUsed = false; } this.hpWas = this.E.maxHp; }
    before() {
      const P = this.P, o = this.o;
      if (!o.cd) for (let i = 0; i < P.cds.length; i++) P.cds[i] = 0;
      if (o.hp === 'low') { if (P.hp > P.maxHp * 0.4 || P.hp < P.maxHp * 0.2) P.hp = P.hpGhost = Math.round(P.maxHp * 0.4); } else if (P.hp < P.maxHp * 0.3) P.hp = P.maxHp;
      this.hpWas = this.E.hp;
    }
    after(dt) {
      const E = this.E, n = this.hpWas - E.hp; this.hpWas = E.hp; this.sinceHit += dt;
      if (n > 0.01) this.count(n);
      else if (this.on && !E.isHit() && E.state !== 'ultVictim' && this.sinceHit > 0.12 && this.P.state !== 'ult') this.on = false;
      if (!this.o.boxes) { this.ghosts.length = 0; return; }
      for (const g of this.ghosts) g.a -= dt * 5; this.ghosts = this.ghosts.filter((g) => g.a > 0);
      for (const h of this.m.hitboxes) if (!h.dead) this.ghosts.push({ x: h.x, y: h.y, hw: h.hw, hh: h.hh, mine: h.owner === this.P, a: 1 });
    }
    reset() {
      const m = this.m, W = m.arena.width; if (m.phase !== 'fight' || m.cine || m.lock || m.timeStop) return;
      this.m.hitboxes.length = 0; for (const e of m.ents) if (e.kind === 'proj' || e.kind === 'hazard') e.dead = true;
      m.fighters.forEach((f) => {
        const s = f === this.P ? -1 : 1; if (f.interrupt) f.interrupt();
        f.x = W / 2 + s * 170; f.y = 0; f.vx = f.vy = 0; f.onGround = true; f.plat = null; f.facing = -s; f.floatT = 0; f.burn = f.chill = f.shock = f.res = f.cuts = 0; f.iced = f.stoned = false; f.hp = f.hpGhost = f.maxHp; f.combo = 0; f.comboShow = 0; f.toFree();
      });
      this.hpWas = this.E.hp; this.on = false; this.best = 0; this.last = 0; this.dmg = 0; this.hits = 0; Au().play('ui');
    }
    // ---- the options card ----
    /** true: the card's up, and everything else waits */
    update(dt) {
      const m = this.m, I = SL.Input; this.t += dt; if (m.phase !== 'fight' && !this.open) return false;
      const tap = (r) => I.mouse.clicked && r && SL.UI.inRect(I.mouse.x, I.mouse.y, r);
      if (!this.open) {
        if (I.keyPressed('KeyT') || tap(this.optR)) { I.mouse.clicked = false; this.open = true; this.was = this.o.foe; if (SL.Touch) SL.Touch.reset(); Au().play('ui'); return true; }
        if (I.keyPressed('KeyR') || tap(this.resR)) { I.mouse.clicked = false; this.reset(); }
        return false;
      }
      const L = rows(), n = L.length;
      if (I.keyPressed('KeyT') || I.hit('back') || tap(this.doneR) || I.hit('confirm')) { I.mouse.clicked = false; this.close(); return true; }
      if (I.hit('mUp')) { this.sel = (this.sel + n - 1) % n; Au().play('ui', 0.5); }
      if (I.hit('mDown')) { this.sel = (this.sel + 1) % n; Au().play('ui', 0.5); }
      if (I.hit('mLeft')) this.step(L[this.sel], -1);
      if (I.hit('mRight')) this.step(L[this.sel], 1);
      for (let i = 0; i < n; i++) { const r = this.rowR(i); if (I.mouse.moved && SL.UI.inRect(I.mouse.x, I.mouse.y, r)) this.sel = i; if (tap(r)) { I.mouse.clicked = false; this.sel = i; this.step(L[i], I.mouse.x < r.x + 330 ? -1 : 1); } }
      I.mouse.clicked = false; SL.Input.q.length = 0; return true;
    }
    rowR(i) { return { x: 330, y: 166 + i * 50, w: 620, h: 44 }; }
    step(r, d) {
      const V = vals(r), i = Math.max(0, V.findIndex((v) => v[0] === this.o[r.k])); this.o[r.k] = V[(i + d + V.length) % V.length][0]; save(this.o); Au().play('ui');
      if (r.k === 'act') this.brain(); if (r.k === 'hp' && this.o.hp === 'full') this.P.hp = this.P.maxHp;
    }
    close() { this.open = false; SL.Input.q.length = 0; Au().play('back'); if (this.o.foe !== this.was) this.m.finish('retry'); }
    // ---- drawing ----
    boxes(ctx) {
      if (!this.o.boxes) return; ctx.save(); ctx.lineWidth = 2.5;
      const box = (r, c, a) => { if (!r) return; ctx.globalAlpha = a * 0.28; ctx.fillStyle = c; ctx.fillRect(r.x - r.hw, r.y - r.hh, r.hw * 2, r.hh * 2); ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.strokeRect(r.x - r.hw, r.y - r.hh, r.hw * 2, r.hh * 2); };
      for (const f of this.m.fighters) { const c = f.inv > 0 ? '#8a8f9c' : '#1f9d55'; box(f.hurtbox(), c, 0.8); box(f.altHurt(), c, 0.8); if (f.hurtList) for (const r of f.hurtList()) box(r, c, 0.8); }
      for (const g of this.ghosts) box(g, g.mine ? '#e3131c' : '#e0781a', g.a);
      for (const e of this.m.ents) if (e.kind === 'proj' && !e.dead && !e.harmless) { ctx.globalAlpha = 1; ctx.strokeStyle = e.owner === this.P ? '#e3131c' : '#e0781a'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r || 10, 0, TAU); ctx.stroke(); }
      ctx.restore();
    }
    draw(ctx) {
      const m = this.m, UI = SL.UI, Dd = SL.Doodle, tc = !!SL.Input.touchMode; if (m.phase !== 'fight' && !this.open) return; m.cam.screen(ctx); ctx.save();
      // the two buttons, and the numbers
      this.optR = { x: 494, y: 158, w: 140, h: 32 }; this.resR = { x: 646, y: 158, w: 140, h: 32 };
      for (const [r, s] of [[this.optR, tc ? 'OPTIONS' : '[T] OPTIONS'], [this.resR, tc ? 'RESET' : '[R] RESET']]) { UI.slant(ctx, r.x, r.y, r.w, r.h, 7, 'rgba(255,255,255,0.94)', INK, 2.5); ctx.font = '19px ' + UI.HAND; ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(s, r.x + r.w / 2, r.y + 23); }
      const cells = [['LAST HIT', this.last], ['COMBO', this.hits + (this.hits === 1 ? ' HIT' : ' HITS')], ['COMBO DAMAGE', Math.round(this.dmg)], ['BEST', this.best]], w = 112;
      UI.slant(ctx, 640 - w * 2 - 8, 198, w * 4 + 16, 48, 8, 'rgba(255,255,255,0.9)', INK, 2);
      cells.forEach((c, i) => { const x = 640 - w * 2 + w * (i + 0.5); ctx.textAlign = 'center'; ctx.font = '700 11px ' + UI.FONT2; ctx.fillStyle = '#6d6d74'; ctx.fillText(c[0], x, 213); ctx.font = '24px ' + UI.HAND; ctx.fillStyle = i === 2 && this.on ? '#e3131c' : INK; ctx.fillText(String(c[1]), x, 237); });
      ctx.restore(); if (this.open) this.card(ctx, UI, Dd, tc);
    }
    card(ctx, UI, Dd, tc) {
      const L = rows(), h = 130 + L.length * 50; ctx.save(); ctx.fillStyle = 'rgba(28,27,31,0.45)'; ctx.fillRect(0, 0, 1280, 720);
      Dd.panel(ctx, 300, 96, 680, h, 14, '#ffffff', INK, 3.5); Dd.title(ctx, 'TRAINING OPTIONS', 330, 146, 40, { align: 'left', outer: false });
      L.forEach((r, i) => {
        const q = this.rowR(i), on = i === this.sel, V = vals(r), cur = V.find((v) => v[0] === this.o[r.k]) || V[0], cx = q.x + 425; Dd.panel(ctx, q.x, q.y, q.w, q.h, 8, on ? INK : '#f3f1ec', INK, on ? 3 : 1.5);
        ctx.textAlign = 'left'; ctx.font = '700 16px ' + UI.FONT2; ctx.fillStyle = on ? '#c9c5bd' : '#6d6d74'; ctx.fillText(r.name, q.x + 18, q.y + 28);
        ctx.textAlign = 'center'; let s = 23; do { ctx.font = s + 'px ' + UI.HAND; s--; } while (s > 13 && ctx.measureText(cur[1]).width > 300); ctx.fillStyle = on ? '#ffffff' : INK; ctx.fillText(cur[1], cx, q.y + 30);
        for (const d of [-1, 1]) { const x = cx + d * 176, y = q.y + q.h / 2; ctx.fillStyle = on ? '#ff4a50' : '#a0a0a8'; ctx.beginPath(); ctx.moveTo(x + d * 9, y); ctx.lineTo(x - d * 6, y - 10); ctx.lineTo(x - d * 6, y + 10); ctx.closePath(); ctx.fill(); }
      });
      const y = 96 + h - 54, r = (this.doneR = { x: 800, y, w: 150, h: 42 }); Dd.panel(ctx, r.x, r.y, r.w, r.h, 9, '#e3131c', INK, 3); ctx.font = '24px ' + UI.HAND; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('DONE', r.x + r.w / 2, r.y + 29);
      ctx.font = '600 14px ' + UI.FONT2; ctx.textAlign = 'left'; ctx.fillStyle = '#6d6d74'; ctx.fillText(tc ? 'tap the left or right of a row to change it' : '↑ ↓ pick · ← → change · T or ENTER done', 332, y + 26); ctx.restore();
    }
  }

  SL.Training = {
    Room, load,
    /** the fighter you've asked to train against (null: the dummy) */
    foe() { const id = load().foe, d = id && SL.Roster.find((x) => x.id === id); return d && !SL.Unlocks.isLocked(d) ? SL.Skins.forPlay(d) : null; },
  };

  // =====================================================================
  // THE DRAWING BOARD: an animator's desk. A sheet with a punch on it, key by key, and a ruler for a floor
  // =====================================================================
  const CX = 1400, ly = SL.Camera.ly, BLUE = '#7fa9e6', RED = '#ee7f86';
  let sheet = null, desk = null;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function man(ctx, pose, x, y, s, col, a, w) { const p = new SL.Puppet({ style: { color: col, colorBack: col, glowRGB: '0,0,0', width: 6 }, poses: {} }, s); p.snap(pose); p.place(x, y, 1, true); p.solve(0); SL.drawSil(ctx, p.J, col, w, a, false); ctx.globalAlpha = 1; return p.J; }
  function drawSheet() {
    const W = 1900, H = 640, c = mk(W, H), x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round';
    x.fillStyle = 'rgba(60,50,40,0.13)'; x.fillRect(16, 18, W - 20, H - 18); x.fillStyle = '#fffdf8'; x.fillRect(4, 4, W - 22, H - 22); x.strokeStyle = '#cfc8ba'; x.lineWidth = 3; x.strokeRect(4, 4, W - 22, H - 22);
    x.lineWidth = 1.2; x.strokeStyle = '#e3ebf4'; x.beginPath(); for (let i = 40; i < W - 20; i += 40) { x.moveTo(i, 6); x.lineTo(i, H - 20); } for (let j = 40; j < H - 20; j += 40) { x.moveTo(6, j); x.lineTo(W - 20, j); } x.stroke();
    // the peg holes
    x.fillStyle = '#d5cdbd'; for (const [px, w] of [[W / 2 - 330, 64], [W / 2 - 12, 24], [W / 2 + 260, 64]]) { x.beginPath(); x.roundRect ? x.roundRect(px, 20, w, 16, 8) : x.rect(px, 20, w, 16); x.fill(); }
    // a punch: the in-betweens in blue, the keys in pencil, and the arc of the fist in red
    const K = (SL.Roster.find((d) => d.id === 'shin') || SL.Roster[0]).K, seq = [K.idle, K.jab0 || K.idle, K.jab1 || K.idle, K.cross0 || K.idle, K.cross1 || K.idle, K.kick0 || K.idle, K.kick1 || K.idle, K.victory || K.idle].filter(Boolean), base = 500, gap = (W - 300) / (seq.length - 1), arc = [];
    x.strokeStyle = '#b9cdea'; x.lineWidth = 3; x.beginPath(); x.moveTo(60, base + 4); x.lineTo(W - 80, base + 4); x.stroke();
    seq.forEach((p, i) => { const px = 150 + i * gap; if (i) man(x, SL.lerpPose ? mix(seq[i - 1], p) : p, px - gap / 2, base, 1.75, BLUE, 0.28, 5); const J = man(x, p, px, base, 1.95, '#4c4a55', 0.62, 6); arc.push([J.hF.x, J.hF.y]); x.fillStyle = '#8a857a'; x.font = '26px ' + SL.UI.HAND; x.textAlign = 'center'; x.fillText(String(i * 4 + 1), px, base + 46); x.strokeStyle = '#b0a998'; x.lineWidth = 2; x.beginPath(); x.arc(px, base + 37, 21, 0, TAU); x.stroke(); });
    x.strokeStyle = RED; x.lineWidth = 3; x.setLineDash([12, 9]); x.beginPath(); arc.forEach((p, i) => { if (!i) x.moveTo(p[0], p[1]); else { const q = arc[i - 1]; x.quadraticCurveTo((p[0] + q[0]) / 2, Math.min(p[1], q[1]) - 60, p[0], p[1]); } }); x.stroke(); x.setLineDash([]); x.fillStyle = RED; for (const p of arc) { x.beginPath(); x.arc(p[0], p[1], 6, 0, TAU); x.fill(); }
    x.fillStyle = '#d8545c'; x.font = '34px ' + SL.UI.HAND; x.textAlign = 'left'; x.save(); x.translate(1090, 598); x.rotate(-0.03); x.fillText('more weight here!', 0, 0); x.restore(); x.save(); x.translate(96, 596); x.rotate(0.02); x.fillText('hold this 2 frames', 0, 0); x.restore();
    return c;
  }
  const mix = (a, b) => { const o = a.slice ? a.slice() : Array.from(a); for (let i = 0; i < o.length; i++) o[i] = ((a[i] || 0) + (b[i] || 0)) / 2; return o; };
  /** what's lying about on the desk in front of the sheet */
  function drawDesk() {
    const c = mk(2400, 420), x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#a79e8e'; x.lineWidth = 4; const Y = 416;
    const rect = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); x.strokeRect(a, b, w, h); };
    // a mug of pencils
    [[-34, -0.16, '#f4c95c', 200], [-8, 0.04, '#e88a8f', 240], [18, 0.13, '#8fb6ea', 214], [38, 0.24, '#9bcf9d', 182]].forEach(([dx, r, col, h]) => { x.save(); x.translate(330 + dx, Y - 110); x.rotate(r); rect(-9, -h, 18, h, col); x.fillStyle = '#f0dcc0'; x.beginPath(); x.moveTo(-9, -h); x.lineTo(0, -h - 30); x.lineTo(9, -h); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#6b665c'; x.beginPath(); x.moveTo(-3.5, -h - 19); x.lineTo(0, -h - 30); x.lineTo(3.5, -h - 19); x.closePath(); x.fill(); x.restore(); });
    rect(262, Y - 150, 140, 150, '#e6dfd0'); x.beginPath(); x.arc(262, Y - 78, 34, Math.PI / 2, Math.PI * 1.5); x.stroke(); x.fillStyle = '#c9c0ae'; x.fillRect(264, Y - 60, 136, 14);
    // a stack of finished drawings, an eraser, crumpled ones that didn't make it
    for (let i = 0; i < 9; i++) rect(720 + ((i * 37) % 17) - 8, Y - 12 - i * 11, 270, 11, i % 3 ? '#faf7f0' : '#efe9dc'); rect(790, Y - 158, 120, 46, '#f0a3a8'); rect(790, Y - 158, 62, 46, '#9dbbe6');
    for (const [a, r] of [[1180, 38], [1262, 28], [1228, 22]]) { const y = a === 1228 ? Y - 74 : Y - r; x.fillStyle = '#f7f3ea'; x.beginPath(); for (let i = 0; i < 11; i++) { const q = (i / 11) * TAU, d = r * (i % 2 ? 0.86 : 1.06); if (i) x.lineTo(a + Math.cos(q) * d, y + Math.sin(q) * d); else x.moveTo(a + d, y); } x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(a - r * 0.5, y - r * 0.2); x.lineTo(a, y + r * 0.1); x.lineTo(a + r * 0.3, y - r * 0.5); x.stroke(); }
    // the lamp
    x.save(); x.translate(1900, Y); x.fillStyle = '#cfc7b6'; x.beginPath(); x.ellipse(0, -10, 82, 14, 0, 0, TAU); x.fill(); x.stroke(); x.lineWidth = 15; x.beginPath(); x.moveTo(0, -20); x.lineTo(74, -190); x.lineTo(-70, -330); x.stroke(); x.strokeStyle = '#e2dac9'; x.lineWidth = 8; x.stroke(); x.strokeStyle = '#a79e8e'; x.lineWidth = 4; x.fillStyle = '#e88a8f'; x.translate(-70, -330); x.rotate(0.5); x.beginPath(); x.moveTo(-22, -26); x.lineTo(22, -26); x.lineTo(62, 50); x.lineTo(-62, 50); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fff3c0'; x.beginPath(); x.ellipse(0, 52, 56, 12, 0, 0, TAU); x.fill(); x.stroke(); x.restore();
    return c;
  }
  SL.Arenas.add({
    id: 'studio', name: 'The Drawing Board', sub: 'Where a stickman learns to punch', noShow: true, width: CX * 2, platforms: [], theme: ['#7fa9e6', '#1c1b1f'],
    init() { return { hype: 0.1 }; }, ambient() {},
    drawBg(ctx, cam, t) {
      if (!sheet) { sheet = drawSheet(); desk = drawDesk(); } cam.screen(ctx); const g = ctx.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, '#e2d8c6'); g.addColorStop(0.75, '#f3ecdf'); ctx.fillStyle = g; ctx.fillRect(-10, -10, 1300, 740);
      cam.layer(ctx, 0.3); ctx.drawImage(sheet, CX * 0.3 - 950, ly(512, 0.3) - 590);
      cam.layer(ctx, 0.62); const y = ly(550, 0.62), x = CX * 0.62 - 1200; ctx.globalAlpha = 0.75; ctx.drawImage(desk, x, y - 416); ctx.globalAlpha = 1;
      // the lamp's light, falling on the sheet
      const lx = x + 1850, l = ctx.createRadialGradient(lx, y - 270, 10, lx, y - 200, 330); l.addColorStop(0, 'rgba(255,240,180,0.55)'); l.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = l; ctx.fillRect(lx - 340, y - 540, 680, 540);
      cam.screen(ctx); const f = ctx.createLinearGradient(0, 380, 0, 620); f.addColorStop(0, 'rgba(250,246,238,0)'); f.addColorStop(1, 'rgba(250,246,238,0.7)'); ctx.fillStyle = f; ctx.fillRect(0, 380, 1280, 340);
    },
    drawStage(ctx, cam) {
      cam.world(ctx); const v = cam.view(), L = v.x0 - 200, R = v.x1 + 200; ctx.fillStyle = '#efe5d2'; ctx.fillRect(L, 0, R - L, 1400);
      // the ruler: a mark every 20, a number every 100 from the middle
      ctx.fillStyle = '#f6cf6d'; ctx.fillRect(L, 0, R - L, 66); ctx.fillStyle = '#e3b651'; ctx.fillRect(L, 58, R - L, 8); ctx.fillStyle = 'rgba(28,27,31,0.18)'; ctx.fillRect(L, 66, R - L, 7);
      ctx.strokeStyle = '#6b5426'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = Math.floor((L - CX) / 20); i <= (R - CX) / 20; i++) { ctx.moveTo(CX + i * 20, 0); ctx.lineTo(CX + i * 20, i % 5 ? 12 : 25); } ctx.stroke();
      ctx.font = '19px ' + SL.UI.HAND; ctx.textAlign = 'center'; ctx.fillStyle = '#6b5426'; for (let i = Math.ceil((L - CX) / 100); i <= (R - CX) / 100; i++) ctx.fillText(String(Math.abs(i)), CX + i * 100, 46);
      ctx.strokeStyle = '#ddd0b8'; ctx.lineWidth = 2.5; ctx.beginPath(); for (const [y, k] of [[112, 0.3], [176, 1.1], [262, 2.2], [380, 3.4]]) { ctx.moveTo(L, y); for (let x = Math.floor(L / 120) * 120; x <= R + 120; x += 120) ctx.quadraticCurveTo(x + 60, y + Math.sin(x * 0.004 + k) * 7, x + 120, y); } ctx.stroke();
      ctx.fillStyle = INK; ctx.fillRect(L, -2, R - L, 4);
    },
    drawFront() {},
  });
})();
