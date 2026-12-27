/* =====================================================================
   Stick Legends — THE BOX
   There's a box on the title screen with a padlock on it, and somebody in
   it. It asks how you'd like to get him out, and gives you three buttons
   and ten seconds. They're all wrong. They're always all wrong. Do nothing
   at all until the time's up, and it opens: it was never locked. That's
   THE DECIDER (js/fighters/dither.js). Nothing else is saved.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, A = SL.DitherArt, E = U.ease, { sin, cos, min, max, abs, PI, floor } = Math, TAU = PI * 2;
  const Au = () => SL.Audio, D = SL.Roster.find((d) => d.id === 'dither'); if (!D || !A) return;
  const { PAL: B, Q, put, box, oval, ink, line, path } = A, BX = '#d9a066', BXD = '#b57f47', BXL = '#eec08a', TIME = 10, GY = 560, CX = 640;
  const locked = () => SL.Unlocks.isLocked(D);

  /** a hole, and somebody's head in it. look -1..1; blink: he ducks */
  function eyes(c, x, y, s, look, shut, wide) { put(c, x, y, 0, s, () => { box(c, -34, -15, 68, 30, 15); c.fillStyle = '#1a1210'; c.fill(); c.save(); box(c, -34, -15, 68, 30, 15); c.clip(); oval(c, look * 13, shut ? 32 : wide ? 5 : 10, 21, 21); c.fillStyle = B.skin; c.fill(); if (!shut) for (const q of [-7, 7]) { oval(c, look * 17 + q, wide ? 0 : 3, wide ? 2.4 : 3.2, wide ? 2.4 : 3.2); c.fillStyle = B.ink; c.fill(); } c.restore(); box(c, -34, -15, 68, 30, 15); c.strokeStyle = B.ink; c.lineWidth = 4; c.stroke(); }); }
  function padlock(c, x, y, s, a, open) { put(c, x, y, a, s, () => { c.beginPath(); c.moveTo(-13, 0); c.lineTo(-13, open ? -22 : -14); c.arc(0, open ? -22 : -14, 13, PI, 0); if (!open) c.lineTo(13, 0); c.strokeStyle = B.ink; c.lineWidth = 13; c.stroke(); c.strokeStyle = B.steel; c.lineWidth = 6.4; c.stroke(); box(c, -22, -5, 44, 36, 6); ink(c, B, B.gold, 4); oval(c, 0, 9, 4.6, 4.6); c.fillStyle = B.ink; c.fill(); path(c, [[-2.6, 9], [2.6, 9], [4, 22], [-4, 22]]); c.fill(); }); }
  /** the box. origin: the middle of its bottom edge. o: { lid 0..1, eyes, shut, look, wide, handle, back } */
  function crate(c, o) {
    const W = 260, H = 210; if (o.lid > 0) { for (const s of [-1, 1]) { const a = s * (0.15 + 1.9 * o.lid); put(c, s * W / 2, -H, 0, 1, () => { path(c, [[0, 0], [-s * W / 2 * cos(a), -W / 2 * abs(sin(a)) * (abs(a) < PI ? 1 : -1)], [-s * W / 2 * cos(a) + 12, -W / 2 * abs(sin(a)) + 10], [12 * -s, 6]]); ink(c, B, BXD, 5); }); } if (o.back) return; }
    if (o.back) return; box(c, -W / 2, -H, W, H, 5); ink(c, B, BX, 6); path(c, [[-W / 2 + 3, -H + 3], [-W / 2 + 34, -H + 3], [-W / 2 + 34, -3], [-W / 2 + 3, -3]]); c.fillStyle = BXD; c.fill(); if (!(o.lid > 0)) { box(c, -W / 2 - 7, -H - 15, W + 14, 32, 4); ink(c, B, BXL, 6); }
    c.fillStyle = 'rgba(255,244,217,0.62)'; c.fillRect(-20, -H + (o.lid > 0 ? 3 : 18), 40, 34); for (const s of [-1, 1]) { oval(c, s * 88 + 10, -34, 7, 7); c.fillStyle = B.ink; c.fill(); oval(c, s * 62 + 10, -28, 5, 5); c.fill(); }
    c.font = '27px ' + SL.UI.HAND; c.textAlign = 'center'; c.fillStyle = 'rgba(21,50,59,0.75)'; c.fillText('THIS WAY UP', 12, -52); if (o.eyes !== false) eyes(c, 10, -126, 1.3, o.look || 0, o.shut, o.wide);
    if (o.handle !== false) { c.beginPath(); c.arc(W / 2 + 6, -104, 24, -PI / 2, PI / 2); c.strokeStyle = B.ink; c.lineWidth = 15; c.stroke(); c.strokeStyle = B.red; c.lineWidth = 7.4; c.stroke(); }
  }

  // =====================================================================
  // THE QUESTION
  // =====================================================================
  const TRY = [
    [['PULL IT', 'pull', ['The handle came off.', 'That was a different handle.']], ['PUSH IT', 'push', ['It came back.', 'It knows the way now.']], ['SHAKE IT', 'shake', ['There were fireworks in there.', 'There were MORE fireworks in there.']]],
    [['KNOCK', 'knock', ['He knocked back.', 'He says there\'s nobody in.']], ['KICK IT', 'kick', ['There\'s a bowling ball in there as well.', 'It hasn\'t got any softer.']], ['ASK NICELY', 'ask', ['He\'d love to. He can\'t decide.', 'He\'s still thinking about it.']]],
  ];
  const ASKS = ['HOW DO YOU GET HIM OUT?', 'NO. HOW DO YOU GET HIM OUT?', 'IT\'S NOT THAT ONE.', 'THERE MUST BE A WAY.', 'HAVE YOU TRIED THE OTHER ONE?', 'YOU DON\'T HAVE TO KEEP PRESSING THEM.', 'REALLY. YOU DON\'T.'];
  class Box {
    constructor() { this.t = 0; this.left = TIME; this.n = 0; this.used = {}; this.hov = -1; this.act = null; this.open = 0; this.x = 0; this.y = 0; this.a = 0; this.handle = true; this.soot = 0; this.said = {}; FX.reset(); Au().playMusic('menu'); this.p = new SL.Puppet(D, 2.5); this.p.place(CX, GY, 1, true); this.p.snap(D.K.idle); }
    set() { return TRY[floor(this.n / 3) % 2]; }
    rect(i) { return { x: 190 + i * 312, y: 606, w: 276, h: 72 }; }
    back() { Au().play('back'); SL.Game.go(new SL.Scenes.Title()); }
    press(i) {
      const q = this.set()[i], k = this.said[q[1]] || 0; this.said[q[1]] = k + 1; this.act = { k: q[1], t: 0, i, say: q[2][k % q[2].length] }; Au().play('select'); this.left = TIME;
    }
    update(dt) {
      const I = SL.Input, o = this; o.t += dt; FX.update(dt); SL.UI.muteClick(); if (o.p) o.p.update(dt);
      if (o.open) return o.out(dt); if (I.hit('back') || (I.mouse.clicked && SL.UI.inRect(I.mouse.x, I.mouse.y, { x: 20, y: 16, w: 130, h: 40 }))) { I.mouse.clicked = false; o.back(); return; }
      if (o.act) { const a = o.act, was = a.t; a.t += dt; o.play(a, was, dt); if (a.t > 2.1) { o.act = null; o.x = o.y = o.a = 0; o.n++; o.left = TIME; o.handle = true; o.soot = 0; } return; }
      if (o.t < 0.5) { I.mouse.clicked = false; return; } const b4 = Math.ceil(o.left); o.left -= dt; if (Math.ceil(o.left) !== b4 && o.left > 0) Au().play('tick', o.left < 4 ? 1 : 0.6); o.hov = -1; for (let i = 0; i < 3; i++) { const r = o.rect(i); if (SL.UI.inRect(I.mouse.x, I.mouse.y, r)) { o.hov = i; if (I.mouse.clicked) { I.mouse.clicked = false; o.press(i); return; } } }
      for (let i = 0; i < 3; i++) for (const c of [['Digit1', 'Numpad1', 'KeyY'], ['Digit2', 'Numpad2', 'KeyU'], ['Digit3', 'Numpad3', 'KeyI']][i]) if (I.pressed[c]) { delete I.pressed[c]; o.press(i); return; }
      // and if you leave it alone
      if (o.left <= 0) { o.left = 0; o.open = 0.001; Au().stopMusic(0.2); }
    }
    /** what goes wrong */
    play(a, was, dt) {
      const o = this, t = a.t, h = (x) => was < x && t >= x, bang = (x, y) => { for (let i = 0; i < 24; i++) { const r = Math.random() * TAU, v = U.rand(200, 700); FX.add({ type: 'star', x, y, vx: cos(r) * v, vy: sin(r) * v, ay: 600, drag: 2, life: U.rand(0.4, 0.8), size: U.rand(10, 22), size1: 3, color: U.pick(['229,83,61', '54,181,156', '255,207,58', '127,77,156']), rot: r }); } }; o.x = o.y = o.a = 0;
      if (a.k === 'pull') { if (t < 0.5) { o.x = 26 * E.out(t / 0.5) + 3 * sin(t * 70); o.a = 0.05; } else { o.x = 26 * Math.exp(-(t - 0.5) * 8) * cos((t - 0.5) * 24); if (h(0.5)) { o.handle = false; o.fly = { x: CX + 170, y: GY - 104, vx: 620, vy: -420, a: 0 }; Au().play('pop', 1); Au().play('snap', 1); } } }
      else if (a.k === 'push') { if (t < 0.45) { o.x = -760 * E.in(t / 0.45); if (h(0.1)) Au().play('slide', 0.9); } else if (t < 0.85) o.x = 1200; else { const u = min(1, (t - 0.85) / 0.35); o.x = U.lerp(860, 0, E.out(u)); if (h(0.85)) Au().play('slide', 0.9); if (h(1.2)) { Au().play('thunk', 1); } o.a = t > 1.2 ? 0.05 * Math.exp(-(t - 1.2) * 8) * sin((t - 1.2) * 30) : -0.04; } }
      else if (a.k === 'shake') { if (t < 0.7) { o.x = 16 * sin(t * 62); o.a = 0.08 * sin(t * 48); if (h(0.05)) Au().play('fuse', 0.9); } else { if (h(0.7)) { Au().play('boom', 1); bang(CX, GY - 120); o.soot = 1; } const u = t - 0.7; o.y = -150 * max(0, sin(min(1, u / 0.42) * PI)); if (h(1.12)) Au().play('thunk', 1); } }
      else if (a.k === 'knock') { for (const x of [0.05, 0.25, 0.95, 1.1, 1.25]) if (h(x)) Au().play('thunk', x < 0.5 ? 0.7 : 1); o.x = t > 0.95 && t < 1.35 ? 5 * sin(t * 90) : 0; }
      else if (a.k === 'kick') { if (h(0.18)) { Au().play('clang', 1); Au().play('thunk', 1); FX.add({ type: 'star', x: CX - 140, y: GY - 40, life: 0.2, size: 70, color: '255,207,58', rot: 1 }); } if (h(0.5)) SL.Settings.get('hideCallouts') || FX.text(CX - 200, GY - 90, 'OW', '#ff9a86', 44); o.x = t > 0.18 ? 6 * Math.exp(-(t - 0.18) * 9) * sin(t * 80) : 0; }
      else if (a.k === 'ask') { for (const x of [0.5, 0.9, 1.3]) if (h(x)) Au().play('tick', 0.8); } void dt;
      if (o.fly) { const q = o.fly; q.vy += 1700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += dt * 10; if (q.y > 900) o.fly = null; }
    }
    /** nobody pressed anything */
    out(dt) {
      const o = this, was = o.open, t = (o.open += dt), h = (x) => was < x && t >= x, I = SL.Input; if (h(1.0)) Au().play('snap', 1); if (h(1.42)) { Au().play('clang', 0.9); } if (h(2.6)) { Au().play('creak', 1); } if (h(3.15)) { Au().play('pop', 1); Au().play('chime', 0.7); for (let i = 0; i < 18; i++) FX.add({ type: 'pixel', x: CX + U.rand(-90, 90), y: GY - 210, vx: U.rand(-300, 300), vy: U.rand(-700, -250), ay: 1300, life: 1, size: U.rand(8, 14), color: U.pick(['229,83,61', '54,181,156', '255,207,58', '127,77,156']), add: false, rot: 1, vr: 8 }); }
      const up = E.out(U.clamp((t - 3.1) / 0.24, 0, 1)); o.p.place(CX, GY - 14 - 118 * up, 1, true); A.cel(o.p, t < 4.3 ? 'think' : t < 5.2 ? 'me' : 'shrug', t < 4.3 ? 0 : t < 5.2 ? t - 4.3 : t - 5.2, true);
      if (!o.gave && (t > 6.8 || (t > 3.6 && (I.hit('confirm') || I.click())))) { o.gave = true; SL.Unlocks.give(D.id); Au().play('ching', 0.8); SL.Flow.reveal([D], () => SL.Game.go(new SL.Scenes.Title())); } I.mouse.clicked = false;
    }
    draw(ctx) {
      const o = this, t = o.t, a = o.act, op = o.open, UI = SL.UI; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1280, 720); ctx.fillStyle = '#fff0c4'; ctx.beginPath(); ctx.moveTo(430, 0); ctx.lineTo(850, 0); ctx.lineTo(1010, GY); ctx.lineTo(270, GY); ctx.closePath(); ctx.fill(); ctx.fillStyle = B.ink; ctx.fillRect(0, GY, 1280, 160);
      // the box, and whoever that is
      const blink = t % 3.1 < 0.12 || (t % 3.1 > 0.24 && t % 3.1 < 0.32), hurry = !a && !op && o.left < 4, look = a ? (a.k === 'ask' ? [-1, 0, 1, 0][floor(a.t * 2.4) % 4] : 0) : o.hov >= 0 ? o.hov - 1 : [0, -1, 0, 1][floor(t / 1.4) % 4];
      put(ctx, CX + o.x, GY + o.y, o.a, 1, () => { const lid = U.clamp((op - 2.6) / 0.5, 0, 1); if (lid > 0) crate(ctx, { lid, back: true }); if (op > 3.0) { put(ctx, -CX - o.x, -GY - o.y, 0, 1, () => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, GY - 206); ctx.clip(); o.p.draw(ctx); ctx.restore(); }); }
        ctx.save(); crate(ctx, { lid: 0.0001 * (lid > 0), eyes: op < 3.0, look, shut: o.soot ? false : blink && !op, wide: hurry || o.soot > 0 || (op > 0 && op < 2.6), handle: o.handle }); ctx.restore(); if (o.soot) { ctx.globalAlpha = 0.28; box(ctx, -130, -210, 260, 210, 5); ctx.fillStyle = B.ink; ctx.fill(); ctx.globalAlpha = 1; }
        if (op < 1.0) padlock(ctx, 0, -196, 1.15, op ? 0.1 * sin(op * 40) * min(1, op) : 0.03 * sin(t * 2)); });
      if (op >= 1.0) { const u = op - 1, y = min(GY - 34, GY - 196 + 900 * u * u); padlock(ctx, CX + 150 * min(1, u / 0.42) * 0.6, y, 1.15, min(1, u / 0.42) * 1.57, true); }
      if (o.fly) put(ctx, o.fly.x, o.fly.y, o.fly.a, 1, () => { ctx.beginPath(); ctx.arc(0, 0, 24, -PI / 2, PI / 2); ctx.strokeStyle = B.ink; ctx.lineWidth = 15; ctx.stroke(); ctx.strokeStyle = B.red; ctx.lineWidth = 7.4; ctx.stroke(); });
      if (a && a.k === 'kick' && a.t < 0.4) put(ctx, CX - 150 + (a.t < 0.18 ? U.lerp(-260, 0, E.in(a.t / 0.18)) : -300 * (a.t - 0.18)), GY - 40, 0, 2.4, () => A.shoe(ctx, B, [0, 0, 0], B.shoeF)); FX.draw(ctx, 0); FX.draw(ctx, 1); FX.drawOverlay(ctx);
      // the question
      ctx.textAlign = 'center'; const Tt = (s, x, y, z, col, lw) => { ctx.font = z + 'px ' + UI.HAND; ctx.lineWidth = lw || 0; if (lw) { ctx.strokeStyle = B.ink; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); };
      if (!op) { const s = ASKS[min(ASKS.length - 1, o.n)]; if (!a) Tt(s, CX, 92, 50, B.ink); const Z = Math.ceil(o.left), k = 1 + (hurry ? 0.16 : 0.05) * max(0, 1 - ((TIME - o.left) % 1) * 5); if (!a) put(ctx, CX, 176, hurry ? 0.03 * sin(t * 50) : 0, k, () => { box(ctx, -62, -44, 124, 80, 12); ink(ctx, B, B.ink, 5); ctx.font = '700 72px "Rajdhani", sans-serif'; ctx.fillStyle = hurry ? '#ff6a4e' : B.gold; ctx.fillText(String(Z).padStart(2, '0'), 0, 22); }); if (!a && hurry) Tt('QUICK!', CX + 150, 190, 36 + 4 * sin(t * 20), B.red); }
      if (a && a.t > 0.55) { const n = floor((a.t - 0.55) * 24), k = [0.5, 1.14, 0.95, 1][min(3, n)]; put(ctx, CX, 128, -0.012, k, () => { ctx.font = '36px ' + UI.HAND; const w = ctx.measureText(a.say).width; box(ctx, -w / 2 - 62, -34, w + 92, 66, 7); ink(ctx, B, '#fffdf4', 5); put(ctx, -w / 2 - 54, 0, 0.1, 1, () => { for (const V of [[[-18, -18], [18, 18]], [[18, -18], [-18, 18]]]) line(ctx, B, V, 16); for (const V of [[[-18, -18], [18, 18]], [[18, -18], [-18, 18]]]) line(ctx, B, V, 9, B.red); }); Tt(a.say, 0, 12, 36, B.ink); }); }
      if (op > 1.7 && op < 4.4) Tt('It was never locked.', CX, op > 3 ? 62 : 110, 52, B.ink); else if (op >= 4.4) Tt(op < 5.4 ? '"Oh. I thought I had to press one."' : '"Is this the station?"', CX, 62, 46, B.ink);
      // the buttons. They're all wrong
      if (!op) for (let i = 0; i < 3; i++) { const r = o.rect(i), on = a ? a.i === i : o.hov === i, q = (a ? o.set() : o.set())[i], dy = a && a.i === i && a.t < 0.12 ? 6 : 0; box(ctx, r.x, r.y + 7, r.w, r.h, 12); ctx.fillStyle = '#071f27'; ctx.fill(); box(ctx, r.x, r.y + dy, r.w, r.h, 12); ink(ctx, B, a ? (on ? B.red : '#56707a') : on ? B.gold : [B.shoeF, B.teal, B.packL][i], 5); ctx.font = '700 34px "Rajdhani", sans-serif'; ctx.fillStyle = on && !a ? B.ink : '#ffffff'; ctx.fillText(q[0], r.x + r.w / 2 + 14, r.y + r.h / 2 + 12 + dy); oval(ctx, r.x + 34, r.y + r.h / 2 + dy, 17, 17); ink(ctx, B, '#ffffff', 4); ctx.font = '700 23px "Rajdhani", sans-serif'; ctx.fillStyle = B.ink; ctx.fillText(String(i + 1), r.x + 34, r.y + r.h / 2 + 8 + dy); }
      if (!op) { ctx.textAlign = 'left'; UI.hint(ctx, SL.Input.touchMode ? '‹ Back' : '[ESC] Back', 32, 42); } UI.drawMute(ctx); void Q; ctx.restore();
    }
  }
  SL.Scenes.DitherBox = Box;

  // =====================================================================
  // ON THE TITLE SCREEN: a small one, off to the side, minding its business
  // =====================================================================
  const TX = 524, TY = 636, ST = { hop: 0, look: 0 };
  SL.DitherBox = {
    title(sc, dt) {
      if (!locked()) return false; const I = SL.Input, r = { x: TX - 40, y: TY - 76, w: 80, h: 86 }, on = SL.UI.inRect(I.mouse.x, I.mouse.y, r); ST.hop = max(0, ST.hop - dt); ST.next = (ST.next === undefined ? 2.5 : ST.next) - dt; if (ST.next < 0) { ST.next = U.rand(4, 7); ST.hop = 0.5; } ST.on = on;
      let go = false; if (I.pressed.KeyB) { delete I.pressed.KeyB; go = true; } if (on && I.mouse.clicked) { I.mouse.clicked = false; go = true; } if (go) { Au().play('select'); SL.Game.go(new Box()); return true; } return false;
    },
    drawTitle(ctx, t) {
      if (!locked()) return; const h = ST.hop > 0 ? abs(sin((ST.hop / 0.5) * PI * 2)) * 8 * (ST.hop / 0.5) : 0, bl = t % 3.4 < 0.13; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; put(ctx, TX, TY - h, (ST.on ? 0.04 * sin(t * 30) : 0) + (h ? 0.05 * sin(t * 40) : 0), ST.on ? 0.285 : 0.265, () => { ctx.save(); ctx.lineWidth = 9; crate(ctx, { look: [0, 1, 0, -1][floor(t / 1.6) % 4], shut: bl, wide: ST.on }); padlock(ctx, 0, -196, 1.3, 0); ctx.restore(); });
      if (ST.on || ST.hop > 0) { ctx.font = '20px ' + SL.UI.HAND; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; const s = ST.on ? (SL.Input.touchMode ? 'let him out?' : 'let him out? (B)') : 'psst'; ctx.strokeText(s, TX + (ST.on ? 14 : 0), TY - 70 - h); ctx.fillStyle = B.ink; ctx.fillText(s, TX + (ST.on ? 14 : 0), TY - 70 - h); } ctx.restore();
    },
  };
  // the locked page in FIGHTERS, and the news when he's out: it's the box
  D.unlock.mark = (ctx, x, y, r, t) => { ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; put(ctx, x, y + r * 0.95, 0, r / 118, () => { crate(ctx, { look: [0, 1, 0, -1][floor(t / 1.4) % 4], shut: t % 3.2 < 0.13 }); padlock(ctx, 0, -196, 1.15, 0.03 * sin(t * 2)); }); ctx.restore(); };
})();
