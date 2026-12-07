/* =====================================================================
   NULL — The Ninth Seed (glitch)
   Every bracket has eight slots. NULL is what lives in the ninth: a
   fighter the tournament started to write and never finished. He skips
   frames, lags, copies and pastes, and rewinds himself, and he is
   afraid of one thing: being forgotten when the game closes.

   DESYNC: he's never quite where he's drawn. Now and then a blow meant
   for him passes straight through (MISS) and he blinks aside.
   BUFFER: he keeps the last few seconds of himself, so Rollback can
   play them backwards and give back part of the health he lost.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const CYAN = '0,214,255', CYAN_HEX = '#00d6ff';
  const MAG = '255,46,151', MAG_HEX = '#ff2e97';
  const BODY = '#e9e7f2', BODY_B = '#b9b5c9';
  const WIN = '#e9e9ef', BAR = '#3b3a4a';
  const TMP = new Array(14).fill(0);
  const HOLD = 50; // frames of himself he keeps (every 0.05s: two and a half seconds)

  // ---------------- glitch effects ----------------
  /** square blocks of a broken image */
  function pixels(x, y, n, spd, cols, size) {
    cols = cols || [CYAN, MAG, '233,231,242'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(0.3, 1) * (spd || 300);
      FX.add({ type: 'pixel', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, ay: 700, floor: 0, drag: 1.5, life: U.rand(0.35, 0.7), size: size || U.rand(4, 8), color: cols[(Math.random() * cols.length) | 0], add: false });
    }
  }
  /** horizontal tear lines */
  function tears(x, y, n, w) {
    for (let i = 0; i < n; i++) FX.add({ type: 'line', x: x + U.rand(-w, w), y: y + U.rand(-w, w), vx: U.rand(-400, 400), vy: 0, rot: 0, len: U.rand(20, 60), size: U.rand(2, 4), life: U.rand(0.08, 0.18), color: Math.random() < 0.5 ? CYAN : MAG, add: false });
  }
  /** a copy of a skeleton's joints, so an afterimage can be drawn later */
  function cloneJ(J) {
    const C = {};
    for (const k in J) C[k] = J[k] && typeof J[k] === 'object' ? { x: J[k].x, y: J[k].y } : J[k];
    return C;
  }
  function shiftJ(J, dx, dy) {
    const C = {};
    for (const k in J) C[k] = J[k] && typeof J[k] === 'object' && k !== 'fw' && k !== 'up' ? { x: J[k].x + dx, y: J[k].y + dy } : J[k];
    return C;
  }
  /** a body in red-and-cyan: the colour fringes of a bad signal */
  function fringe(ctx, J, w, a, off) {
    off = off || 3;
    SL.drawSil(ctx, shiftJ(J, -off, 0), 'rgb(' + MAG + ')', w, a);
    SL.drawSil(ctx, shiftJ(J, off, 0), 'rgb(' + CYAN + ')', w, a);
    ctx.globalAlpha = 1;
  }
  /** an error window: title bar, a warning sign, an OK button */
  function drawWindow(ctx, x, y, w, h, rot, sc, a, title, msg) {
    if (sc <= 0.01 || a <= 0.01) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(sc, sc);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-w / 2 + 5, -h / 2 + 5, w, h);
    ctx.fillStyle = WIN; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = BAR; ctx.fillRect(-w / 2, -h / 2, w, 15);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = MAG_HEX; ctx.fillRect(w / 2 - 14, -h / 2 + 3, 10, 9);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(w / 2 - 12, -h / 2 + 5); ctx.lineTo(w / 2 - 6, -h / 2 + 10); ctx.moveTo(w / 2 - 6, -h / 2 + 5); ctx.lineTo(w / 2 - 12, -h / 2 + 10); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(title || 'ERROR', -w / 2 + 5, -h / 2 + 8);
    // the warning sign
    const tx = -w / 2 + 18, ty = 2;
    ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tx, ty - 11); ctx.lineTo(tx + 10, ty + 7); ctx.lineTo(tx - 10, ty + 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; ctx.fillText('!', tx, ty + 1);
    ctx.textAlign = 'left'; ctx.font = '9px monospace'; ctx.fillText(msg || 'not responding', tx + 15, ty - 2);
    // OK
    ctx.fillStyle = '#d4d3dd'; ctx.fillRect(w / 2 - 34, h / 2 - 17, 26, 12); ctx.strokeRect(w / 2 - 34, h / 2 - 17, 26, 12);
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = 'bold 8px monospace'; ctx.fillText('OK', w / 2 - 21, h / 2 - 11);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  /** a dashed selection box, marching */
  function marquee(ctx, x0, y0, x1, y1, t, a) {
    ctx.globalAlpha = a;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 40;
    ctx.strokeStyle = INK; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    ctx.lineDashOffset = -t * 40 + 7;
    ctx.strokeStyle = '#ffffff'; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(' + CYAN + ',0.12)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { ctx.fillRect(x - 4, y - 4, 8, 8); ctx.strokeRect(x - 4, y - 4, 8, 8); }
    ctx.globalAlpha = 1;
  }
  /** a progress bar with a label over it */
  function progress(ctx, x, y, w, k, label, a) {
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.font = 'bold 15px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.strokeText(label, x, y - 6);
    ctx.fillStyle = INK; ctx.fillText(label, x, y - 6);
    ctx.fillStyle = WIN; ctx.fillRect(x - w / 2, y, w, 18);
    ctx.fillStyle = MAG_HEX; ctx.fillRect(x - w / 2 + 3, y + 3, (w - 6) * U.clamp(k, 0, 1), 12);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(x - w / 2, y, w, 18);
    ctx.globalAlpha = 1;
  }

  /** a dialog box, drawn centred on the origin: a title bar, a line or two, YES, and a NO that won't hold still */
  function dialog(ctx, title, lines, yes, no, t) {
    const W = 420, H = 150 + (lines.length - 1) * 22;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-W / 2 + 8, -H / 2 + 8, W, H);
    ctx.fillStyle = WIN; ctx.fillRect(-W / 2, -H / 2, W, H);
    ctx.fillStyle = BAR; ctx.fillRect(-W / 2, -H / 2, W, 26);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-W / 2, -H / 2, W, H);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(title, -W / 2 + 10, -H / 2 + 13);
    ctx.fillStyle = MAG_HEX; ctx.fillRect(W / 2 - 24, -H / 2 + 5, 17, 16);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 20, -H / 2 + 9); ctx.lineTo(W / 2 - 11, -H / 2 + 17); ctx.moveTo(W / 2 - 11, -H / 2 + 9); ctx.lineTo(W / 2 - 20, -H / 2 + 17); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center';
    lines.forEach((L, i) => { ctx.font = i ? '15px monospace' : 'bold 20px monospace'; ctx.fillText(L, 0, -H / 2 + 58 + i * 24); });
    const by = H / 2 - 34;
    const btn = (x, y, label, hot) => {
      ctx.fillStyle = hot ? MAG_HEX : '#d4d3dd'; ctx.fillRect(x - 48, y - 16, 96, 32);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x - 48, y - 16, 96, 32);
      ctx.fillStyle = hot ? '#ffffff' : INK; ctx.font = 'bold 18px monospace'; ctx.fillText(label, x, y + 1);
    };
    btn(-80, by, 'YES', yes > 0);
    if (no > 0.02) { ctx.globalAlpha *= no; btn(80 + Math.sin(t * 40) * 18 * (1 - no), by + (1 - no) * 30, 'NO', false); ctx.globalAlpha = 1; }
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.06, 0.12, 0.35, 0.9, -0.2, 1.1, 0.3, -0.4, -0.3, -0.25),
    portrait: P(0.02, 0.2, 0.2, 0.3, -0.15, 0.3, 0.1, -0.05, -0.1, -0.05),
    cutin: P(-0.1, -0.3, 2.4, 0.9, 0.2, 2.5, 0.3, -0.2, -0.25, -0.1),
    glitch: P(-0.3, 0.6, 2.1, -1.2, -0.9, 2.2, 0.9, -0.2, -0.6, -1.1),
    jabA: P(-0.05, 0.05, 0.9, 1.9, 0.3, 1.6, 0.4, -0.5, -0.35, -0.3),
    jabB: P(0.3, 0.05, 1.6, 0.0, 0.1, 1.4, 0.6, -0.6, -0.45, -0.3),
    kickA: P(-0.05, 0.0, 0.6, 1.2, -0.4, 1.3, 1.5, -1.9, -0.3, -0.2),
    kickB: P(-0.35, -0.05, 0.4, 1.0, -0.6, 1.2, 1.7, -0.05, -0.25, -0.15),
    elbowA: P(-0.15, 0.0, 0.3, 2.6, -0.3, 1.2, 0.4, -0.5, -0.4, -0.3),
    elbowB: P(0.45, 0.1, 1.5, 2.6, -0.4, 1.0, 0.8, -0.7, -0.5, -0.3),
    burstA: P(-0.2, 0.0, 0.5, 2.0, 0.3, 2.1, 0.5, -0.6, -0.45, -0.3),
    burstB: P(0.4, 0.0, 1.6, 0.05, 1.45, 0.1, 0.85, -0.75, -0.55, -0.3),
    stomp: P(0.1, 0.2, 2.0, 0.5, -1.4, 0.4, 0.2, -0.1, 1.2, -2.0),
    throwA: P(-0.15, 0.0, 2.6, 1.0, 0.0, 1.2, 0.45, -0.5, -0.35, -0.25),
    throwB: P(0.4, 0.05, 1.5, 0.05, -0.2, 1.2, 0.7, -0.7, -0.5, -0.3),
    point: P(0.0, -0.05, 1.7, 0.0, -0.3, 1.0, 0.2, -0.1, -0.2, -0.1),
    type: P(0.25, 0.4, 1.2, 1.4, 1.1, 1.5, 0.15, -0.1, -0.15, -0.1),
    reach: P(-0.1, -0.4, 2.9, 0.1, 2.7, 0.2, 0.3, -0.2, -0.3, -0.1),
    hunch: P(0.5, 0.6, 0.4, 0.4, 0.3, 0.4, 0.3, -0.4, -0.3, -0.3),
    sit: P(-0.05, 0.25, 0.5, 0.5, 0.3, 0.4, 1.45, -1.3, 1.35, -1.1),
    wave: P(0.0, -0.1, 2.9, -0.4, -0.3, 0.3, 0.15, -0.05, -0.12, -0.05),
    victory: P(0.0, -0.25, 2.6, 0.5, 2.5, 0.6, 0.15, -0.05, -0.12, -0.05),
  };

  // ---------------- effects & entities ----------------
  /** Frame Skip's dropped frames: stills of him strung along the path he skipped */
  class Frames {
    constructor(J, x0, x1, w) { this.kind = 'fx'; this.layer = 'back'; this.J = J; this.x0 = x0; this.x1 = x1; this.w = w; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 0.4) this.dead = true; }
    draw(ctx) {
      const a = 1 - this.t / 0.4, n = 5;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), dx = (this.x1 - this.x0) * u;
        const J = shiftJ(this.J, dx, 0);
        fringe(ctx, J, this.w, 0.35 * a, 4);
        SL.drawSil(ctx, J, i % 2 ? '#ffffff' : BODY_B, this.w, 0.55 * a);
      }
      ctx.globalAlpha = 1;
    }
  }
  /** a foe frozen by lag: stuck in place, their image stuttering, a ping counting up over their head */
  class Lag {
    constructor(f, o, dur) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = o; this.dur = dur; this.t = 0; this.dead = false; this.st = 0;
      o.interrupt();
      o.setState('strung', true);
      o.vx = o.vy = 0; o.grav = 0;
      this.x = o.x; this.y = o.y;
      this.pose = o.pup.pose.slice();
      Au().play('tick', 1.2);
    }
    end(m) {
      if (this.dead) return;
      this.dead = true;
      const o = this.o;
      o.grav = 1;
      if (o.state === 'strung') o.toFree();
      pixels(o.x, o.y - 60, 8, 220);
      // the connection catches up, all at once
      if (o.hp > 0 && m && m.phase === 'fight' && !m.cine && o.state !== 'ultVictim') {
        o.takeHit({ dmg: 16, kb: [380, -420], kbDir: U.sign(o.x - this.f.x) || this.f.facing, launch: true, force: true, unblockable: true, element: 'glitch', x: o.x, clash: false }, this.f, o.x, o.y - 60);
        tears(o.x, o.y - 60, 6, 50);
        if (!SL.Settings.get('hideCallouts')) FX.text(o.x, o.y - 170, 'RESYNC', CYAN_HEX, 26);
        Au().play('crunch', 0.8);
      }
    }
    update(dt, m) {
      this.t += dt;
      const o = this.o;
      if (o.state !== 'strung' || o.hp <= 0 || m.phase !== 'fight') { this.end(m); return; }
      o.vx = o.vy = 0;
      this.st -= dt;
      if (this.st <= 0) {
        // a stutter: the image jumps, and a limb or two twitches out of place
        this.st = U.rand(0.08, 0.16);
        o.x = U.clamp(this.x + U.rand(-12, 12), 30, m.arena.width - 30);
        SL.copyPose(TMP, this.pose);
        TMP[2 + ((Math.random() * 8) | 0)] += U.rand(-0.8, 0.8);
        o.pup.snap(TMP);
        tears(o.x, o.y - 60, 2, 40);
        if (Math.random() < 0.5) Au().play('tick', 0.6);
      }
      o.y = this.y;
      if (this.t >= this.dur) this.end(m);
    }
    draw(ctx) {
      const o = this.o, J = o.pup.J;
      fringe(ctx, J, (o.def.style && o.def.style.width) || 6, 0.45, 4 + Math.random() * 3);
      const ms = Math.min(999, Math.round(80 + this.t * 1400));
      ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText('PING ' + ms + 'ms', o.x, o.y - 168);
      ctx.fillStyle = ms > 600 ? MAG_HEX : '#ffd23a'; ctx.fillText('PING ' + ms + 'ms', o.x, o.y - 168);
      // the loading spinner
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + this.t * 8;
        ctx.globalAlpha = 0.2 + (i / 8) * 0.8;
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(o.x + Math.cos(a) * 12, o.y - 140 + Math.sin(a) * 12, 3, 0, TAU); ctx.fill(); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  /** Copy/Paste: the foe is selected, then copies of them are pasted down on top of them */
  class Paste {
    constructor(f, o, n, p) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = o; this.n = n; this.p = p; this.t = 0; this.dead = false;
      this.pose = o.pup.pose.slice(); this.def = o.def; this.copies = []; this.made = 0;
      this.col = (o.def.colors && o.def.colors.main) || '#888888';
      Au().play('tick', 1);
    }
    update(dt, m) {
      this.t += dt;
      const o = this.o, f = this.f;
      if (this.t < 0.45) { this.bx = o.x; this.by = o.y; }
      if (this.t > 0.45 && this.made < this.n && this.t > 0.45 + this.made * 0.26) {
        const p = new SL.Puppet(this.def, 1);
        p.snap(this.pose);
        const x = U.clamp(o.x + U.rand(-16, 16), 40, m.arena.width - 40);
        this.copies.push({ p, x, y: o.y - 700, vy: 1300, face: o.facing || 1 });
        this.made++;
        Au().play('tick', 1.1);
        if (this.made === 1) FX.text(o.x, o.y - 175, 'CTRL+V', CYAN_HEX, 30);
      }
      for (const c of this.copies) {
        if (c.done) continue;
        c.vy += 3400 * dt; c.y += c.vy * dt;
        if (c.y < -140) c.x = U.damp(c.x, U.clamp(o.x, 40, m.arena.width - 40), 9, dt);
        if (c.y >= 0) {
          c.done = true; c.y = 0;
          if (m.phase === 'fight') f.hitbox({ attach: null, flip: false, x: c.x, y: -70, hw: 46, hh: 80, life: 0.08, dmg: Math.round(14 * this.p), kb: [160, -360], kbDir: U.sign(o.x - f.x) || f.facing, stun: 0.45, element: 'glitch' });
          pixels(c.x, -60, 18, 360, [CYAN, MAG, hexRGB(this.col), '233,231,242']);
          FX.dust(c.x, 0, 6);
          m.cam.shake(6);
          Au().play('crunch', 0.7); Au().play('thunk', 0.6);
        }
        c.p.place(c.x, c.y, c.face, true);
        c.p.update(dt);
      }
      if (this.made >= this.n && this.copies.every((c) => c.done)) this.dead = true;
      if (this.t > 3) this.dead = true;
    }
    draw(ctx, m) {
      if (this.t < 0.55) {
        const a = this.t < 0.45 ? Math.min(1, this.t * 8) : 1 - (this.t - 0.45) / 0.1;
        marquee(ctx, this.bx - 46, this.by - 150, this.bx + 46, this.by + 6, this.t, a);
        if (this.t > 0.2) { ctx.font = 'bold 13px monospace'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.globalAlpha = a; ctx.fillText('CTRL+C', this.bx + 50, this.by - 140); ctx.globalAlpha = 1; }
      }
      for (const c of this.copies) {
        if (c.done) continue;
        fringe(ctx, c.p.J, (this.def.style && this.def.style.width) || 6, 0.55, 4);
        c.p.draw(ctx, { sil: this.col, alpha: 0.9 });
      }
    }
  }
  function hexRGB(h) { let x = String(h).replace('#', ''); if (x.length === 3) x = x[0] + x[0] + x[1] + x[1] + x[2] + x[2]; const n = parseInt(x.slice(0, 6), 16); return isNaN(n) ? '136,136,136' : ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); }
  /** Stack Overflow: error windows pile up on the foe until they burst */
  class Popups {
    constructor(f, o, p) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = o; this.p = p; this.t = 0; this.dead = false; this.wins = []; this.N = 5 + Math.round((p - 1) * 4); }
    update(dt, m) {
      this.t += dt;
      const o = this.o, f = this.f;
      if (!this.burst && this.wins.length < this.N && this.t > this.wins.length * 0.12) {
        const w = { dx: U.rand(-70, 70), dy: U.rand(-120, -10), rot: U.rand(-0.14, 0.14), t: 0, msg: U.pick(['not responding', 'stack overflow', 'out of memory', 'fatal: ' + o.def.name.toLowerCase(), 'unknown error', 'please wait...']) };
        this.wins.push(w);
        Au().play('tick', 0.9 + this.wins.length * 0.1);
        if (m.phase === 'fight' && o.state !== 'ko') f.hitbox({ attach: null, flip: false, x: o.x + w.dx, y: o.y - 60 + w.dy * 0.5, hw: 52, hh: 40, life: 0.06, dmg: 5, kb: [0, -20], stun: 0.32, element: 'glitch' });
      }
      for (const w of this.wins) w.t += dt;
      // the stack overflows: every window slams into them at once
      if (!this.burst && this.wins.length >= this.N && this.t > this.N * 0.12 + 0.22) {
        this.burst = this.t;
        if (m.phase === 'fight' && o.state !== 'ko') f.hitbox({ attach: null, flip: false, x: o.x, y: o.y - 60, hw: 70, hh: 90, life: 0.08, dmg: Math.round(22 * this.p), kb: [300, -760], kbDir: U.sign(o.x - f.x) || f.facing, launch: true, heavy: true, element: 'glitch' });
        pixels(o.x, o.y - 60, 30, 480);
        tears(o.x, o.y - 60, 10, 80);
        FX.text(o.x, o.y - 185, 'STACK OVERFLOW', MAG_HEX, 30);
        m.cam.shake(10);
        Au().play('crunch', 1.1); Au().play('boom', 0.5);
      }
      if (this.burst && this.t > this.burst + 0.25) this.dead = true;
      if (!this.burst) { this.x = o.x; this.y = o.y; }
    }
    draw(ctx) {
      const k = this.burst ? (this.t - this.burst) / 0.25 : 0;
      for (const w of this.wins) {
        const sc = Math.min(1, w.t * 9) * (1 - k * 0.8);
        drawWindow(ctx, this.x + w.dx * (1 - k), this.y - 60 + w.dy * (1 - k), 120, 64, w.rot, sc, 1 - k, 'ERROR', w.msg);
      }
    }
  }
  /** the ultimate's screen: a dialog box, then a progress bar, over the dark */
  class Console {
    constructor(m, c, d) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.d = d; this.t = 0; this.dead = false; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c) { this.d.ui = U.damp(this.d.ui, 0, 10, dt); if (this.d.ui < 0.02) this.dead = true; } }
    draw(ctx, m) {
      const d = this.d, V = m.cam.view(), k = (V.x1 - V.x0) / 1280, cx = (V.x0 + V.x1) / 2, cy = V.y0 + (V.y1 - V.y0) * 0.27;
      // the picture tearing: bands of the frame shoved sideways
      if (d.tear > 0.01) {
        for (let i = 0; i < 7; i++) {
          const y = V.y0 + ((i * 131 + Math.floor(this.t * 20) * 57) % 720) * k, h = (6 + (i * 7) % 18) * k;
          ctx.globalAlpha = 0.35 * d.tear;
          ctx.fillStyle = i % 2 ? 'rgb(' + CYAN + ')' : 'rgb(' + MAG + ')';
          ctx.fillRect(V.x0, y, V.x1 - V.x0, h);
        }
        ctx.globalAlpha = 1;
      }
      // the foe, coming apart block by block
      if (d.mode === 'bar' && d.pct > 0 && this.c.o.kv && this.c.o.kv.alpha > 0.02) {
        const J = this.c.o.pup.J, pts = [J.head, J.neck, J.hip, J.eF, J.eB, J.hF, J.hB, J.kF, J.kB, J.fF, J.fB];
        const n = Math.round(4 + d.pct * 26), seed = Math.floor(this.t * 12);
        for (let i = 0; i < n; i++) {
          const q = pts[(i * 7 + seed) % pts.length]; if (!q) continue;
          const h = ((i * 73 + seed * 31) % 97) / 97, s = 5 + h * 9 * (0.5 + d.pct);
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = h < 0.33 ? CYAN_HEX : h < 0.66 ? MAG_HEX : (this.c.o.def.colors && this.c.o.def.colors.main) || '#888';
          ctx.fillRect(q.x + (h - 0.5) * 30 - s / 2, q.y + (((i * 37) % 11) - 5) * 3 - s / 2, s, s);
          ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(q.x + (h - 0.5) * 30 - s / 2, q.y + (((i * 37) % 11) - 5) * 3 - s / 2, s, s);
        }
        ctx.globalAlpha = 1;
      }
      if (d.ui <= 0.01) return;
      ctx.save();
      ctx.translate(cx, cy); ctx.scale(k * d.ui, k * d.ui);
      if (d.mode === 'ask') {
        dialog(ctx, 'NULL.EXE', ['DELETE ' + d.name + '?'], d.yes, d.no, this.t);
      } else if (d.mode === 'bar') {
        progress(ctx, 0, 0, 460, d.pct, d.pct >= 1 ? d.name + ' DELETED' : 'DELETING ' + d.name + '... ' + Math.floor(d.pct * 100) + '%');
      } else if (d.mode === 'err') {
        ctx.fillStyle = INK; ctx.font = 'bold 34px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.strokeText('...RESTORING', 0, 0); ctx.fillText('...RESTORING', 0, 0);
      }
      ctx.restore();
    }
  }

  // ---------------- element ----------------
  SL.Elements.glitch = {
    rgb: CYAN, card: 'mote', sfx: 'hit',
    hit(x, y, p) { pixels(x, y, Math.round(4 + 5 * p), 320); tears(x, y, 2 + Math.round(p * 2), 30); },
    jump(x, y) { pixels(x, y, 6, 200); },
    mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx, vy, life: 0.4, size: 5, color: Math.random() < 0.5 ? CYAN : MAG, add: false }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.glitch = function (x, y, vx, vy) {
      if (Math.random() < 0.45) FX.add({ type: 'pixel', x, y, vx: vx * 0.15 + U.rand(-40, 40), vy: vy * 0.15 + U.rand(-60, 20), drag: 3, life: U.rand(0.2, 0.35), size: U.rand(3, 6), color: Math.random() < 0.5 ? CYAN : MAG, add: false });
      if (Math.random() < 0.12) tears(x, y, 1, 10);
    };
  }

  // ---------------- icons ----------------
  const ICONS = {
    skip(ctx, s) {
      for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.35 + i * 0.3; ctx.fillRect((-0.42 + i * 0.26) * s, -0.3 * s, 0.14 * s, 0.6 * s); }
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.moveTo(0.3 * s, -0.3 * s); ctx.lineTo(0.46 * s, 0); ctx.lineTo(0.3 * s, 0.3 * s); ctx.closePath(); ctx.fill();
    },
    lag(ctx, s) {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.globalAlpha = 0.2 + (i / 8) * 0.8; ctx.beginPath(); ctx.arc(Math.cos(a) * 0.3 * s, Math.sin(a) * 0.3 * s, 0.08 * s, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    },
    paste(ctx, s) {
      ctx.lineWidth = 0.07 * s;
      ctx.strokeRect(-0.4 * s, -0.4 * s, 0.5 * s, 0.6 * s);
      ctx.fillRect(-0.1 * s, -0.2 * s, 0.5 * s, 0.6 * s);
    },
    rewind(ctx, s) {
      for (const o of [0, 0.4]) { ctx.beginPath(); ctx.moveTo((0.04 + o - 0.2) * s, -0.3 * s); ctx.lineTo((-0.36 + o - 0.0) * s, 0); ctx.lineTo((0.04 + o - 0.2) * s, 0.3 * s); ctx.closePath(); ctx.fill(); }
    },
    stack(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      for (let i = 0; i < 3; i++) { const o = (i - 1) * 0.14 * s; ctx.strokeRect(-0.34 * s + o, -0.3 * s + o, 0.5 * s, 0.36 * s); ctx.fillRect(-0.34 * s + o, -0.3 * s + o, 0.5 * s, 0.08 * s); }
    },
    fatal(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      ctx.strokeRect(-0.42 * s, -0.12 * s, 0.84 * s, 0.24 * s);
      ctx.fillRect(-0.36 * s, -0.06 * s, 0.5 * s, 0.12 * s);
      ctx.font = 'bold ' + (0.3 * s) + 'px monospace'; ctx.textAlign = 'center'; ctx.fillText('x_x', 0, -0.24 * s);
    },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'skip', name: 'Frame Skip', cd: 3.6,
      desc: 'Stutters, then the frames in between just... aren\'t there. He\'s on the far side of the foe, and they\'ve been hit by everything along the way.',
      icon: ICONS.skip,
      ai: { range: [60, 420], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 120 },
      start(f) { f.vx = 0; f.face(); f.d.x0 = f.x; Au().play('tick', 1); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (t < 0.16) { f.pose(Math.floor(t * 30) % 2 ? K.glitch : K.idle, 999); if (Math.random() < 0.5) tears(f.x, f.y - 60, 1, 30); return false; }
        if (!d.jumped) {
          d.jumped = true;
          const dir = U.sign(o.x - f.x) || f.facing;
          const x1 = U.clamp(o.x + dir * 90, 40, m.arena.width - 40);
          m.addEnt(new Frames(cloneJ(f.pup.J), 0, x1 - f.x, (f.def.style.width || 6)));
          f.hitbox({ attach: null, flip: false, x: (f.x + x1) / 2, y: f.y - 60, hw: Math.abs(x1 - f.x) / 2 + 20, hh: 70, life: 0.06, dmg: 20, kb: [260, -220], kbDir: -dir, stun: 0.45, element: 'glitch' });
          pixels(f.x, f.y - 60, 10, 260);
          f.x = x1; f.facing = -dir;
          f.pup.snap(K.elbowB);
          pixels(f.x, f.y - 60, 10, 260);
          Au().play('slice', 0.7); Au().play('tick', 1.4);
        }
        f.pose(t < 0.3 ? K.elbowB : K.idle, 20);
        return t >= 0.42;
      },
    },
    {
      id: 'lag', name: 'Lag Spike', cd: 7,
      desc: 'Throws a packet of broken data. Hit, the foe LAGS: stuck where they stand, stuttering, ping climbing, until the connection catches up.',
      icon: ICONS.lag,
      ai: { range: [140, 760], w: 1.0, cond: (f, o, d, dy) => Math.abs(dy) < 160 },
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        f.keys([[0, K.throwA], [0.16, K.throwA], [0.24, K.throwB, U.ease.out], [0.48, K.idle]], t, 40);
        if (f.at(0.24)) {
          const J = f.pup.J, o = f.opp;
          f.proj({
            x: J.hF.x, y: J.hF.y, vx: f.facing * 1050, vy: 0, r: 16, life: 1.0, dmg: 10, kb: [0, 0], stun: 0.3, element: 'glitch', homing: 1.2, target: o,
            onHit(p, tg, res, mm) { if (res === 'hit' && tg.hp > 0 && mm.phase === 'fight') mm.addEnt(new Lag(f, tg, 1.0)); },
            onDie(p) { pixels(p.x, p.y, 8, 200); },
            render(ctx, p) {
              for (let i = 0; i < 6; i++) {
                const k = i / 6, x = p.x - p.vx * 0.03 * k + U.rand(-3, 3), y = p.y + ((i * 7) % 11) - 5;
                ctx.globalAlpha = 1 - k * 0.8;
                ctx.fillStyle = i % 3 === 0 ? CYAN_HEX : i % 3 === 1 ? MAG_HEX : '#ffffff';
                ctx.fillRect(x - 6, y - 6, 12 - k * 4, 12 - k * 4);
                ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(x - 6, y - 6, 12 - k * 4, 12 - k * 4);
              }
              ctx.globalAlpha = 1;
            },
          });
          Au().play('throw', 0.7); Au().play('tick', 1.2);
        }
        return t >= 0.48;
      },
    },
    {
      id: 'paste', name: 'Copy/Paste', cd: 9,
      desc: 'Selects the foe, copies them, and pastes the copies down on top of them, one after another, from a great height.',
      icon: ICONS.paste,
      ai: { range: [80, 900], w: 1.0 },
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        f.keys([[0, K.point], [0.4, K.point], [0.5, K.type, U.ease.out], [0.9, K.type], [1.0, K.idle]], t, 30);
        if (f.at(0.05)) m.addEnt(new Paste(f, f.opp, 3, 1));
        return t >= 1.0;
      },
    },
    {
      id: 'rollback', name: 'Rollback', cd: 12,
      desc: 'Rewinds himself: plays his last few seconds backwards to where he stood, shakes off burns, chills and cuts, and gets back part of the health he lost.',
      icon: ICONS.rewind,
      ai: { setup: true, range: [0, 3000], w: 0, cond: () => false },
      start(f) {
        const d = f.d, R = f.rec || [];
        d.path = R.slice(-HOLD).reverse();
        d.from = d.path.length > 4 ? d.path[d.path.length - 1] : null;
        f.vx = f.vy = 0;
        f.inv = Math.max(f.inv, 0.7);
        Au().play('timeresume', 0.7);
      },
      update(f, t, dt, m) {
        const d = f.d, T = 0.5;
        if (!d.from) { f.pose(K.glitch, 20); return t >= 0.3; }
        if (t < T) {
          const s = d.path[Math.min(d.path.length - 1, Math.floor((t / T) * d.path.length))];
          f.x = s.x; f.y = s.y; f.vx = f.vy = 0; f.facing = s.face; f.onGround = s.y >= -1;
          f.pup.snap(s.pose);
          f.inv = Math.max(f.inv, 0.1);
          if (Math.random() < 0.6) tears(f.x, f.y - 60, 1, 50);
          return false;
        }
        if (!d.done) {
          d.done = true;
          const lost = d.from.hp - f.hp;
          if (lost > 0) {
            const heal = Math.min(160, Math.round(lost * 0.6));
            f.hp = Math.min(f.maxHp, f.hp + heal);
            FX.text(f.x, f.y - 175, '+' + heal + ' ROLLBACK', CYAN_HEX, 28);
          }
          f.burn = 0; f.chill = 0; f.shock = 0; f.cuts = 0; f.res = 0;
          pixels(f.x, f.y - 60, 14, 300);
          Au().play('tick', 1.4);
        }
        f.pose(K.idle, 20);
        return t >= T + 0.18;
      },
    },
    {
      id: 'overflow', name: 'Stack Overflow', cd: 7,
      desc: 'Error windows pop open all over the foe, one after another, each one a little jab, until the stack overflows and they all slam into them at once.',
      icon: ICONS.stack,
      ai: { range: [60, 700], w: 1.0 },
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        f.keys([[0, K.type], [0.6, K.type], [0.7, K.point, U.ease.out], [0.86, K.idle]], t, 30);
        if (f.at(0.06)) m.addEnt(new Popups(f, f.opp, 1));
        if (t < 0.6 && Math.random() < dt * 14) Au().play('tick', 0.4);
        return t >= 0.86;
      },
    },
  ];

  // ---------------- ultimate: FATAL ERROR ----------------
  const ultimate = {
    name: 'FATAL ERROR',
    kanji: '致命',
    desc: 'The picture tears and a box asks DELETE (foe)? He picks YES. A progress bar fills while the foe comes apart block by block... then they are restored, badly.',
    icon: ICONS.fatal,
    start(c, m) {
      const d = (c.d = { ui: 0, tear: 0, mode: 'ask', yes: 0, no: 1, pct: 0, pt: 0, tick: 0, name: c.o.def.name });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.dir = U.sign(c.o.x - c.f.x) || c.f.facing;
      m.gradeT.dark = 0.85;
      m.addEnt(new Console(m, c, d));
      Au().play('crackle', 0.6);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      f.facing = dir; o.facing = -dir; o.vx = o.vy = 0;
      m.focus = { x: (f.x + o.x) / 2, y: -150, z: 1.0, k: 3 };
      // the picture tears...
      d.tear = t < 0.6 ? Math.min(1, t * 3) : U.damp(d.tear, t > 4.3 && t < 4.8 ? 1 : 0.15, 6, dt);
      if (t < 0.6) {
        f.pose(Math.floor(t * 20) % 2 ? K.glitch : K.cutin, 999);
        o.pup.set(PO.look, 8);
        if (Math.random() < dt * 30) tears(U.rand(f.x, o.x), U.rand(-200, -20), 2, 30);
        return false;
      }
      // ...and a box asks the question
      if (t < 1.7) {
        d.ui = U.damp(d.ui, 1, 10, dt);
        f.pose(t < 1.2 ? K.portrait : K.point, 14);
        if (cross(0.62)) Au().play('tick', 1.2);
        if (t > 1.0) d.no = Math.max(0, d.no - dt * 2.2);
        if (cross(1.35)) { d.yes = 1; Au().play('tick', 1.6); Au().play('clang', 0.4); }
        o.pup.set(t > 1.35 ? PO.hurt : PO.look, 8);
        return false;
      }
      // DELETING: every tick, another piece of them goes
      if (t < 3.9) {
        if (cross(1.7)) d.mode = 'bar';
        d.pct = U.clamp((t - 1.75) / 2.0, 0, 1);
        const i = Math.floor(d.pct * 10);
        if (i > d.tick && i <= 10) {
          d.tick = i;
          m.ultHit(c, 9, { stop: 0.02, shake: 5, sfx: 'hit', power: 0.8 });
          const J = o.pup.J;
          pixels(J.hip.x + U.rand(-30, 30), J.hip.y + U.rand(-60, 40), 10, 240, [CYAN, MAG, hexRGB((o.def.colors && o.def.colors.main) || '#888'), '233,231,242']);
          Au().play('tick', 1 + i * 0.05);
        }
        o.kv = o.kv || {};
        o.kv.alpha = 1 - d.pct * 0.95;
        o.kv.shake = 0.6;
        o.pup.set(Math.floor(t * 8) % 2 ? PO.hurt : PO.hurt2, 30);
        o.y = U.damp(o.y, -30, 4, dt); o.onGround = false;
        f.pose(K.type, 10);
        return false;
      }
      // gone. For a moment, nothing...
      if (t < 4.5) {
        if (cross(3.9)) { o.kv.alpha = 0; pixels(o.x, o.y - 60, 30, 420); Au().play('crunch', 1); m.flash('255,255,255', 0.3); }
        f.pose(K.idle, 8);
        return false;
      }
      // ...then RESTORING, and they come back wrong
      if (cross(4.5)) {
        d.mode = 'err'; Au().play('crackle', 1);
        // he skips the frames between here and there
        const x1 = o.x - dir * 84;
        m.addEnt(new Frames(cloneJ(f.pup.J), 0, x1 - f.x, f.def.style.width || 6));
        pixels(f.x, f.y - 60, 10, 240);
        f.x = x1; f.pup.snap(K.burstA);
        pixels(f.x, f.y - 60, 10, 240);
        Au().play('tick', 1.5);
      }
      if (t < 5.1) {
        o.kv.alpha = Math.floor(t * 24) % 2 ? 1 : 0.2;
        o.pup.set(K.glitch, 999);
        f.pose(K.burstA, 14);
        return false;
      }
      if (cross(5.1)) {
        o.kv = null;
        f.pose(K.burstB, 40);
        f.ghost(0.2);
        pixels(o.x, o.y - 60, 40, 600);
        tears(o.x, o.y - 60, 14, 120);
        m.flash(CYAN, 0.45);
        Au().play('boom', 1.1);
        m.ultFinish(c, 130, dir * 900, -800);
        d.ui = 0;
      }
      return t >= 5.6;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      // a jab that arrives a frame early
      dur: 0.24, cancel: 0.11, lunge: 50, trail: 'handF', trailT: [0.02, 0.09],
      keys: [[0, K.jabA], [0.06, K.jabB, U.ease.out], [0.24, K.idle]],
      hits: [{ t: 0.06, life: 0.07, ox: 60, oy: -86, hw: 50, hh: 28, dmg: 13, kb: [180, -40], stun: 0.3 }],
      fx(f) { if (f.at(0.06)) tears(f.pup.J.hF.x, f.pup.J.hF.y, 1, 10); },
    },
    {
      // the same kick, twice: a repeated frame
      dur: 0.36, cancel: 0.2, lunge: 50, trail: 'footF', trailT: [0.05, 0.2],
      keys: [[0, K.kickA], [0.08, K.kickB, U.ease.out], [0.13, K.kickA], [0.18, K.kickB], [0.36, K.idle]],
      hits: [
        { t: 0.08, life: 0.05, ox: 62, oy: -70, hw: 56, hh: 40, dmg: 8, kb: [80, -20], stun: 0.3 },
        { t: 0.18, life: 0.05, ox: 62, oy: -70, hw: 56, hh: 40, dmg: 9, kb: [220, -60], stun: 0.34 },
      ],
      fx(f) { if (f.at(0.13)) { const J = f.pup.J; pixels(J.fF.x, J.fF.y, 4, 160); Au().play('tick', 0.6); } },
    },
    {
      // a blink forward into an elbow
      dur: 0.32, cancel: 0.16, lunge: 110, trail: 'handF', trailT: [0.05, 0.15],
      keys: [[0, K.elbowA], [0.05, K.elbowA], [0.1, K.elbowB, U.ease.out], [0.32, K.idle]],
      hits: [{ t: 0.1, life: 0.08, ox: 52, oy: -84, hw: 52, hh: 40, dmg: 16, kb: [240, -80], stun: 0.36 }],
      fx(f) { if (f.at(0.04)) { pixels(f.x, f.y - 60, 6, 160); f.ghost(0.1); } },
    },
    {
      // a burst of corrupted blocks out of both palms
      dur: 0.5, cancel: 0.32, lunge: 40, trail: 'hands', trailT: [0.06, 0.2],
      keys: [[0, K.burstA], [0.13, K.burstB, U.ease.out], [0.36, K.burstB], [0.5, K.idle]],
      hits: [{ t: 0.13, life: 0.1, ox: 86, oy: -74, hw: 74, hh: 64, dmg: 23, kb: [600, -600], launch: true, heavy: true }],
      fx(f) { if (f.at(0.13)) { const J = f.pup.J; pixels(J.hF.x + f.facing * 30, J.hF.y, 16, 420); tears(J.hF.x, J.hF.y, 4, 40); Au().play('crunch', 0.5); } },
    },
  ];
  const air = {
    // drops straight down, skipping the frames of the fall
    dur: 0.36, cancel: 0.26, grav: 1.6, trail: 'feet', trailT: [0.03, 0.2],
    keys: [[0, K.stomp], [0.36, PO.fall]],
    hits: [{ t: 0.05, life: 0.18, ox: 20, oy: -10, hw: 48, hh: 56, dmg: 18, kb: [160, 420], stun: 0.35 }],
  };

  // ---------------- the CPU ----------------
  /** rolls back after a bad exchange; lags a runner; otherwise fights like everyone else */
  function think(ai, f, o, c) {
    const ok = (i) => f.cds[i] <= 0 && f.abilityOK(i);
    const R = f.rec;
    if (ok(3) && R && R.length >= HOLD) {
      const lost = R[R.length - HOLD].hp - f.hp;
      if (lost > 90 && Math.random() < 0.6) { ai.press('ab', 3); return true; }
    }
    if (ok(1) && c.dist > 320 && Math.abs(c.dy) < 150 && Math.random() < 0.3) { ai.press('ab', 1); return true; }
    return false;
  }

  const introKeys = [[0, K.glitch], [0.5, K.glitch], [0.7, K.hunch], [1.0, K.portrait], [1.3, K.idle]];
  const vicKeys = [[0, K.idle], [0.4, K.victory, U.ease.out], [1.6, K.victory], [1.7, K.glitch], [1.8, K.victory], [2.6, K.wave], [3.2, K.idle]];

  const NULL_DEF = {
    id: 'null',
    name: 'NULL',
    title: 'The Ninth Seed',
    kanji: '欠',
    element: 'glitch',
    elementRGB: CYAN,
    ghostColor: 'rgb(0,214,255)',
    trailRGB: CYAN,
    bio: 'Every bracket has eight slots. NULL lives in the ninth: a fighter the tournament started writing and never finished. He skips frames, lags, copies, rewinds, and is scared of being forgotten when the game closes.',
    unlock: {
      hint: 'Watch a match won by a hair: the winner left with 3% of their health or less. Something in the scoreboard doesn\'t add up.',
      when: (ev) => ev.type === 'match' && ev.hp > 0 && ev.hp <= 0.03,
    },
    style: { color: BODY, colorBack: BODY_B, glowRGB: CYAN, width: 6 },
    colors: { main: '#cfcbe0', light: '#ffffff', dark: '#3b3a4a' },
    stats: { hp: 1060, speed: 540, jump: 1080, toughness: 0.92 },
    dash: { speed: 1500, dur: 0.15, cd: 0.5, air: 1 },
    ai: { range: [60, 280], abilityRate: 1.5, retreat: 0.25, dashRate: 1.2, antiProj: 0, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.type, portrait: K.portrait, victory: K.victory, runArms: [0.9, 1.2, 1.3, 1.5] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      back(ctx, pup, J, alpha) {
        // the colour fringes of a bad signal, worse when he's glitching
        const g = pup.fx.glitch || 0, s = 1 - (pup.fx.solid || 0);
        if (s > 0.01) fringe(ctx, J, 6, (0.4 + 0.4 * g) * alpha * s, (2.5 + g * 5) * s);
      },
    },
    overlay(ctx, f) {
      // stray blocks hanging off him
      const g = f.pup.fx.glitch || 0, J = f.pup.J;
      if (g > 0.3) {
        for (let i = 0; i < 3; i++) {
          const p = [J.head, J.hF, J.hB, J.fF, J.hip][(i + Math.floor(f.m.t * 10)) % 5];
          ctx.fillStyle = i % 2 ? CYAN_HEX : MAG_HEX;
          ctx.fillRect(p.x + U.rand(-10, 10), p.y + U.rand(-10, 10), 6, 6);
        }
      }
      // loading in
      if (f.state === 'intro' && f.st < 0.7) progress(ctx, f.x, f.y - 190, 120, f.st / 0.6, 'LOADING...', 1);
      // the rewind
      if (f.state === 'ability' && f.ab && f.ab.id === 'rollback' && f.st < 0.5) {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        for (const o of [0, 18]) { ctx.beginPath(); ctx.moveTo(f.x + 4 - o, f.y - 196); ctx.lineTo(f.x - 14 - o, f.y - 184); ctx.lineTo(f.x + 4 - o, f.y - 172); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      }
    },
    ambient(f, dt) {
      if (!f.m) return;
      // a glitch now and then (and more while he's busy)
      f.glT = (f.glT || 0) - dt;
      if (f.glT <= 0) { f.glT = U.rand(0.6, 2.4); f.pup.fx.glitch = 1; if (f.m.phase === 'fight' && Math.random() < 0.5) tears(f.x, f.y - 60, 2, 30); }
      f.pup.fx.glitch = Math.max(0, (f.pup.fx.glitch || 0) - dt * 5);
      if (f.state === 'ability' || f.state === 'ult') f.pup.fx.glitch = Math.max(f.pup.fx.glitch, 0.5);
      // the buffer: the last few seconds of himself, for Rollback
      if (f.m.phase === 'fight' && f.state !== 'ult' && !(f.state === 'ability' && f.ab && f.ab.id === 'rollback')) {
        f.recT = (f.recT || 0) + dt;
        if (f.recT >= 0.05) {
          f.recT = 0;
          const R = f.rec || (f.rec = []);
          R.push({ x: f.x, y: f.y, hp: f.hp, face: f.facing, pose: f.pup.pose.slice() });
          if (R.length > HOLD + 10) R.shift();
        }
      }
    },
    /** DESYNC: he's never quite where he's drawn. Now and then a blow just... misses */
    parry(f, h, src, m) {
      const ready = f.state === 'idle' || f.state === 'run' || f.state === 'air' || f.state === 'land' || f.state === 'block';
      if (!ready || h.chip || !src || src === f || Math.random() > 0.13) return undefined;
      const side = Math.random() < 0.5 ? -1 : 1;
      tears(f.x, f.y - 60, 4, 40);
      pixels(f.x, f.y - 60, 6, 160);
      f.x = U.clamp(f.x + side * 46, 40, m.arena.width - 40);
      f.inv = Math.max(f.inv, 0.12);
      f.pup.fx.glitch = 1;
      if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 160, 'MISS', CYAN_HEX, 24);
      Au().play('tick', 1.3);
      return null;
    },
    dashFx(f) { pixels(f.x, f.y - 50, 6, 180); tears(f.x, f.y - 60, 2, 20); Au().play('tick', 0.6); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      f.pup.alpha = t < 0.7 ? (Math.floor(t * 24) % 3 ? 0.25 + t : 0.1) : 1;
      if (f.at(0.02)) Au().play('crackle', 0.5);
      if (f.at(0.7)) { pixels(f.x, f.y - 60, 20, 300); Au().play('tick', 1.5); }
    },
    victory(f, tmp, t) { SL.samplePose(vicKeys, t % 3.6, tmp); },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(NULL_DEF);
  SL.NullKit = { K, CYAN, CYAN_HEX, MAG, MAG_HEX, BODY, BODY_B, pixels, tears, cloneJ, shiftJ, fringe, drawWindow, marquee, progress, dialog, hexRGB, Frames };
})();
