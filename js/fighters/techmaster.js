/* =====================================================================
   TECHMASTER — The Signal Thief (signal)
   For years he has been hijacking the tournament broadcast for eleven
   seconds at a time, to play a sunset and some slow music and sell
   nothing. Purple, with a hollow head (there is nobody in there, just a
   purple visor floating where a face would be) and a chunky old remote.
   Gimmicks:
   - ACCESS: his specials hack the foe a bar at a time (up to 3, shown as
     signal bars over their head). The more ACCESS, the harder his remote
     works on them; it fades if he leaves them alone.
   - PAUSE: his remote freezes the foe like a paused tape.
   - HIJACK: he downloads the last special the foe used, locks it, and
     plays it straight back at them in purple. Every move in the game can
     end up in his hands.
   - FIREWALL: shots that cross his wall change sides.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 2.35;
  const VIOLET = '#9a3cf0', VIOLET_B = '#7b2ccb', VISOR = '#7424d6', VISOR_L = '#b77dff';
  const PINK = '#ff71ce', CYAN = '#01cdfe', MINT = '#05ffa1', PEACH = '#ffb86b', CASE = '#e8dff5';
  const VIOLET_RGB = '178,92,255', PINK_RGB = '255,113,206', CYAN_RGB = '1,205,254';
  const PING = 0, PAUSE = 1, SURF = 2, WALL = 3, HIJACK = 4;
  const MAX_ACCESS = 3, ACCESS_T = 7;
  const MONO = "bold 15px 'Courier New', Courier, monospace";

  // ---------------- poses ----------------
  const K = {
    idle: P(0.05, -0.05, 1.15, 1.05, 0.35, 0.9, 0.32, -0.35, -0.3, -0.2),
    point: P(0.05, -0.12, 1.62, 0.04, 0.3, 0.8, 0.35, -0.3, -0.35, -0.15),
    click: P(0.12, -0.08, 1.55, 0.0, 0.2, 0.7, 0.4, -0.35, -0.4, -0.15),
    jab0: P(-0.05, 0, 0.6, 2.0, 0.5, 1.2, 0.35, -0.4, -0.35, -0.2),
    jab1: P(0.3, 0, 1.6, 0.0, -0.1, 0.6, 0.55, -0.5, -0.45, -0.15),
    back0: P(0.0, 0, 2.4, 1.5, 0.8, 1.0, 0.3, -0.35, -0.3, -0.2),
    back1: P(0.35, 0.05, 1.35, 0.1, 0.0, 0.7, 0.6, -0.5, -0.5, -0.15),
    kick0: P(-0.25, 0.05, 1.4, 1.2, 0.9, 1.4, 1.0, -1.9, -0.3, -0.2),
    kick1: P(-0.5, 0.15, 0.9, 1.5, 1.6, 1.0, 1.95, -0.05, -0.25, -0.1),
    toss0: P(-0.15, -0.2, 2.8, 0.5, 2.8, 0.5, 0.35, -0.3, -0.3, -0.2),
    toss1: P(0.4, 0.1, 1.4, 0.1, 1.3, 0.2, 0.6, -0.5, -0.45, -0.15),
    plug: P(0.4, 0.1, 1.7, 0.0, -0.4, 0.5, 0.7, -0.6, -0.5, -0.2),
    type: P(0.28, 0.25, 1.15, 0.95, 1.05, 1.05, 0.4, -0.35, -0.35, -0.2),
    wall: P(-0.1, -0.15, 2.0, 0.6, 1.6, 0.5, 0.35, -0.3, -0.3, -0.2),
    airKick: P(0.3, 0.1, 2.0, 0.5, 1.0, 0.8, 1.6, -0.1, 0.3, -1.4),
    cross: P(-0.05, -0.15, 0.9, 2.3, 0.8, 2.3, 0.2, -0.1, -0.25, -0.05),
    victory: P(-0.1, -0.3, 2.9, 0.2, 0.5, 1.2, 0.2, -0.1, -0.25, -0.05),
    lean: P(-0.22, -0.2, 0.35, 0.5, -0.2, 0.4, 0.3, -0.2, -0.2, -0.1),
    bow: P(0.9, 0.5, 0.5, 0.4, 0.3, 0.6, 0.2, -0.1, -0.2, -0.1),
    cutin: P(0.0, -0.15, 1.6, 0.1, 0.4, 1.0, 0.3, -0.2, -0.3, -0.1),
    charge: P(0.15, 0.1, 1.4, 1.0, 1.2, 1.1, 0.6, -0.8, -0.5, -0.4),
    portrait: P(0.05, 0, 0.6, 1.4, 0.3, 0.8, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- the element: signal (pixels, scanlines) ----------------
  function pixels(x, y, n, sp, layer) {
    for (let i = 0; i < n; i++) {
      const r = Math.random();
      FX.add({ type: 'pixel', x: x + U.rand(-10, 10), y: y + U.rand(-10, 10), vx: U.rand(-sp, sp), vy: U.rand(-sp, sp * 0.6), drag: 3, life: U.rand(0.3, 0.65), size: U.rand(3, 7), fill: r < 0.4 ? PINK : r < 0.8 ? CYAN : VIOLET, add: false, layer: layer === undefined ? 1 : layer });
    }
  }
  function scan(x, y, n, w) {
    for (let i = 0; i < n; i++) FX.add({ type: 'line', x: x + U.rand(-w, w), y: y + U.rand(-w * 0.8, w * 0.8), vx: U.rand(-260, 260), rot: 0, len: U.rand(18, 60), size: 2.5, life: U.rand(0.12, 0.26), color: Math.random() < 0.5 ? PINK_RGB : CYAN_RGB, add: false });
  }
  SL.Elements.signal = {
    rgb: VIOLET_RGB, card: 'pixel', sfx: 'click',
    hit(x, y, p) { pixels(x, y, Math.round(3 + 6 * p), 160 + 220 * p); if (p > 0.6) scan(x, y, 3, 30); },
    jump(x, y) { pixels(x, y - 4, 3, 90); },
    mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 2, life: 0.5, size: 4, fill: Math.random() < 0.5 ? PINK : CYAN, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.signal = function (x, y, vx, vy) {
    if (Math.random() < 0.3) FX.add({ type: 'pixel', x, y, vx: vx * 0.1, vy: vy * 0.1, drag: 3, life: 0.35, size: U.rand(2, 4), fill: Math.random() < 0.5 ? PINK : CYAN, add: false });
  };
  // his sounds: a dial-up handshake and an old set switching off
  const A = SL.Audio;
  if (A && A.SFX) {
    A.SFX.modem = function (t, v) {
      v = v || 1;
      A.tone(t, 0.16, { type: 'square', f0: 1270, gain: 0.04 * v, lp: 4000 });
      A.tone(t + 0.16, 0.14, { type: 'square', f0: 2100, f1: 980, gain: 0.04 * v, lp: 4000 });
      A.noise(t + 0.3, 0.3, { type: 'bandpass', f0: 2400, q: 3, gain: 0.12 * v });
    };
    A.SFX.tvoff = function (t, v) {
      v = v || 1;
      A.tone(t, 0.35, { type: 'sine', f0: 15000, f1: 4000, gain: 0.03 * v });
      A.tone(t, 0.2, { type: 'triangle', f0: 400, f1: 60, gain: 0.12 * v });
      A.noise(t, 0.08, { type: 'highpass', f0: 3000, gain: 0.2 * v });
    };
    A.SFX.testtone = function (t, v) {
      v = v || 1;
      A.tone(t, 0.6, { type: 'sine', f0: 1000, gain: 0.07 * v });
    };
    A.SFX.vhs = function (t, v) {
      v = v || 1;
      A.tone(t, 0.5, { type: 'sawtooth', f0: 220, f1: 110, gain: 0.04 * v, lp: 900 });
      A.noise(t, 0.5, { type: 'bandpass', f0: 1200, f1: 400, q: 1, gain: 0.1 * v });
    };
  }

  // ---------------- look: a hollow head, a visor across it, and a remote ----------------
  /** draw in head space: +x forward, +y up, units = head radii */
  function visor(ctx, pup, J, alpha) {
    const s = J.s, R = SL.SK.head * s;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
    const x0 = -R * 0.72, x1 = R * 1.22, y0 = -R * 0.2, y1 = R * 0.46, r = (y1 - y0) / 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1 - r, y0);
    ctx.arc(x1 - r, (y0 + y1) / 2, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x0, y1);
    ctx.closePath();
    ctx.fillStyle = VISOR; ctx.fill();
    ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * s; ctx.stroke();
    // the reflection: a sunset running along the glass
    ctx.save();
    ctx.clip();
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, PINK); g.addColorStop(0.55, VISOR_L); g.addColorStop(1, CYAN);
    ctx.fillStyle = g; ctx.globalAlpha = alpha * 0.9;
    ctx.fillRect(x0, y1 - (y1 - y0) * 0.38, x1 - x0, (y1 - y0) * 0.2);
    ctx.globalAlpha = alpha * 0.22; ctx.fillStyle = '#1a0533';
    for (let yy = y0 + 1.5 * s; yy < y1; yy += 2.6 * s) ctx.fillRect(x0, yy, x1 - x0, 0.6 * s);
    ctx.restore();
    // what passes for eyes: a sliver of light at the front that brightens when the ultimate is ready
    const eg = pup.eyeGlow || 1;
    ctx.globalAlpha = alpha * (eg > 1 ? 1 : 0.85);
    ctx.fillStyle = eg > 1 ? '#ffffff' : PINK;
    ctx.fillRect(x1 - r * 2.3, (y0 + y1) / 2 - 0.7 * s, r * 1.5, 1.6 * s);
    ctx.restore();
  }
  function remote(ctx, hand, elbow, s, lit, t) {
    const a = Math.atan2(hand.y - elbow.y, hand.x - elbow.x);
    s *= 0.72;
    ctx.save();
    ctx.translate(hand.x, hand.y);
    ctx.rotate(a);
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#2b2240'; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(-6 * s, -4.5 * s); ctx.lineTo(20 * s, -4 * s); ctx.quadraticCurveTo(24 * s, 0, 20 * s, 4 * s); ctx.lineTo(-6 * s, 4.5 * s); ctx.closePath();
    ctx.fill(); ctx.stroke();
    const cols = [PINK, CYAN, MINT];
    for (let i = 0; i < 3; i++) { ctx.fillStyle = cols[i]; ctx.fillRect((1 + i * 5) * s, -1.6 * s, 3 * s, 3.2 * s); }
    // the infrared bulb
    ctx.fillStyle = lit ? '#ffffff' : '#c2185b';
    ctx.beginPath(); ctx.arc(21.5 * s, 0, 2 * s, 0, TAU); ctx.fill();
    if (lit) { ctx.globalAlpha *= 0.4; ctx.fillStyle = PINK; ctx.beginPath(); ctx.arc(22 * s, 0, 7 * s, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  const remoteF = (ctx, pup, J, alpha) => { ctx.globalAlpha = alpha; remote(ctx, J.hF, J.eF, J.s, pup.fx.lit > 0, pup.t); ctx.globalAlpha = 1; };
  /** pink and cyan copies a pixel either side of him: when he's glitching */
  const aberr = (ctx, pup, J, alpha) => {
    const g = pup.fx.glitch || 0;
    if (g <= 0) return;
    const d = (2 + g * 3) * J.s;
    ctx.save();
    ctx.translate(-d, 0); SL.drawSil(ctx, J, PINK, 5.6, alpha * 0.55 * Math.min(1, g * 2), false);
    ctx.translate(d * 2, 0); SL.drawSil(ctx, J, CYAN, 5.6, alpha * 0.55 * Math.min(1, g * 2), false);
    ctx.restore();
  };

  // ---------------- ACCESS ----------------
  function addAccess(f, o, n) {
    if (!o || o.hp <= 0) return;
    const was = o.tmAccess || 0;
    o.tmAccess = Math.min(MAX_ACCESS, was + n);
    o.tmAccessT = ACCESS_T;
    if (o.tmAccess > was && !SL.Settings.get('hideCallouts')) FX.text(o.x, o.y - 196, o.tmAccess >= MAX_ACCESS ? 'FULL ACCESS' : 'ACCESS ' + o.tmAccess + '/3', o.tmAccess >= MAX_ACCESS ? PINK : '#e9d6ff', 22);
  }
  function drawBars(ctx, x, y, n, t) {
    ctx.save();
    ctx.lineJoin = 'round';
    for (let i = 0; i < MAX_ACCESS; i++) {
      const h = 7 + i * 5, bx = x - 11 + i * 8;
      ctx.fillStyle = i < n ? (n >= MAX_ACCESS && Math.sin(t * 10) > 0 ? PINK : VIOLET) : '#ffffff';
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.fillRect(bx, y - h, 6, h); ctx.strokeRect(bx, y - h, 6, h);
    }
    ctx.restore();
  }

  // ---------------- the PAUSE casing (see SL.Encase in fighter.js) ----------------
  function osdPause(ctx, x, y) {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillRect(x, y - 12, 5, 14); ctx.strokeRect(x, y - 12, 5, 14);
    ctx.fillRect(x + 8, y - 12, 5, 14); ctx.strokeRect(x + 8, y - 12, 5, 14);
    ctx.font = MONO; ctx.textAlign = 'left'; ctx.lineWidth = 3.5;
    ctx.strokeText('PAUSE', x + 18, y); ctx.fillText('PAUSE', x + 18, y);
  }
  SL.Encase.vhs = {
    draw(ctx, o) {
      const t = o.m.t, J = o.pup.J;
      ctx.save();
      o.pup.draw(ctx, { sil: '#c8b6e6', alpha: 0.42 });
      // tracking lines rolling up through them
      const top = Math.min(J.head.y, J.hF.y, J.hB.y) - 16, bot = o.y + 4, H = bot - top;
      for (let i = 0; i < 3; i++) {
        const yy = bot - ((t * 110 + i * H / 3) % H), jit = U.rand(-4, 4);
        ctx.globalAlpha = 0.55; ctx.fillStyle = '#ffffff'; ctx.fillRect(o.x - 40 + jit, yy, 80, 4);
        ctx.globalAlpha = 0.5; ctx.fillStyle = i % 2 ? PINK : CYAN; ctx.fillRect(o.x - 36 - jit, yy + 4, 72, 1.5);
      }
      ctx.globalAlpha = 1;
      osdPause(ctx, o.x - 34, top - 8);
      ctx.restore();
    },
    on(o) { if (!SL.Settings.get('hideCallouts')) FX.text(o.x, o.y - 160, 'PAUSED', '#e9d6ff', 34); scan(o.x, o.y - 60, 6, 40); Au().play('vhs', 0.8); },
    out(o) { pixels(o.x, o.y - 60, 10, 220); scan(o.x, o.y - 60, 4, 40); Au().play('click', 0.7); },
    shatter(o) { if (!SL.Settings.get('hideCallouts')) FX.text(o.x, o.y - 160, 'UNPAUSED!', PINK, 38); pixels(o.x, o.y - 55, 26, 440); scan(o.x, o.y - 60, 8, 50); Au().play('zap', 0.8); },
  };

  // ---------------- entities ----------------
  /** an infrared beam from the remote: a short dotted pink line */
  class Beam {
    constructor(x0, y0, x1, y1) { this.kind = 'fx'; this.layer = 'front'; this.x0 = x0; this.y0 = y0; this.x1 = x1; this.y1 = y1; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 0.18) this.dead = true; }
    draw(ctx) {
      const a = 1 - this.t / 0.18;
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
      ctx.setLineDash([2, 9]); ctx.lineDashOffset = -this.t * 200;
      ctx.strokeStyle = PINK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(this.x0, this.y0); ctx.lineTo(this.x1, this.y1); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(this.x0, this.y0); ctx.lineTo(this.x1, this.y1); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }
  /** an old CRT set: static (or a sunset) on the screen, rabbit-ear aerials */
  function drawTV(ctx, x, y, w, t, o) {
    o = o || {};
    const h = w * 0.78, x0 = x - w / 2, y0 = y - h;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // aerials
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, w * 0.03);
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x - w * 0.28, y0 - h * 0.42); ctx.moveTo(x, y0); ctx.lineTo(x + w * 0.22, y0 - h * 0.46); ctx.stroke();
    // cabinet
    ctx.fillStyle = o.body || CASE; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, w * 0.04);
    ctx.beginPath(); ctx.roundRect(x0, y0, w, h, w * 0.1); ctx.fill(); ctx.stroke();
    // screen
    const sx = x0 + w * 0.08, sy = y0 + h * 0.1, sw = w * 0.66, sh = h * 0.78;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, w * 0.08); ctx.clip();
    if (o.sunset) drawSunset(ctx, sx, sy, sw, sh, t);
    else {
      ctx.fillStyle = '#2a2236'; ctx.fillRect(sx, sy, sw, sh);
      const cell = Math.max(3, w * 0.045), r = U.rng(Math.floor(t * 24) + Math.round(x));
      for (let yy = sy; yy < sy + sh; yy += cell) for (let xx = sx; xx < sx + sw; xx += cell) { const v = r(); if (v < 0.5) continue; ctx.fillStyle = v < 0.8 ? '#c9c2d6' : v < 0.9 ? PINK : CYAN; ctx.fillRect(xx, yy, cell, cell); }
    }
    if (o.inside) o.inside(ctx, sx, sy, sw, sh);
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#000';
    for (let yy = sy; yy < sy + sh; yy += 4) ctx.fillRect(sx, yy, sw, 1.2);
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, w * 0.03);
    ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, w * 0.08); ctx.stroke();
    // knobs
    ctx.fillStyle = VIOLET;
    for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(x0 + w * 0.86, y0 + h * (0.3 + i * 0.3), w * 0.05, 0, TAU); ctx.fill(); ctx.stroke(); }
    if (o.label) { ctx.font = "bold " + Math.round(w * 0.12) + "px 'Courier New', monospace"; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeText(o.label, sx + 4, sy + w * 0.13); ctx.fillText(o.label, sx + 4, sy + w * 0.13); }
    ctx.restore();
  }
  /** a vaporwave sunset in a box: striped sun, neon grid floor */
  function drawSunset(ctx, x, y, w, h, t) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#2b0f55'); g.addColorStop(0.45, '#a33fbf'); g.addColorStop(0.62, '#ff71ce'); g.addColorStop(0.63, '#1a0b33'); g.addColorStop(1, '#2b0f55');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const hz = y + h * 0.62, cx = x + w / 2, R = Math.min(w, h) * 0.28;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, hz - y); ctx.clip();
    const sg = ctx.createLinearGradient(0, hz - R * 2, 0, hz);
    sg.addColorStop(0, '#fffb96'); sg.addColorStop(1, '#ff6ec7');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, hz - R * 0.35, R, 0, TAU); ctx.fill();
    ctx.fillStyle = '#a33fbf';
    for (let i = 0; i < 5; i++) ctx.fillRect(cx - R, hz - R * 0.6 + i * R * 0.2, R * 2, 1 + i * R * 0.04);
    ctx.restore();
    ctx.strokeStyle = CYAN; ctx.lineWidth = Math.max(1, w * 0.006); ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.moveTo(x, hz); ctx.lineTo(x + w, hz); ctx.stroke();
    for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(cx + i * w * 0.04, hz); ctx.lineTo(cx + i * w * 0.22, y + h); ctx.stroke(); }
    const ph = (t * 0.6) % 1;
    for (let i = 0; i < 6; i++) { const k = (i + ph) / 6, yy = hz + (y + h - hz) * k * k; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  /** thrown sets: one swallows the foe, the other spits them out */
  class TV {
    constructor(f, x, y, vx, vy, label) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.y = y; this.vx = vx; this.vy = vy; this.t = 0; this.dead = false; this.life = 1.4; this.label = label; this.landed = vy === 0 && y >= 0; }
    update(dt) {
      this.t += dt;
      if (!this.landed) {
        this.vy += 2400 * dt; this.x += this.vx * dt; this.y += this.vy * dt;
        if (this.y >= 0) { this.y = 0; this.landed = true; this.vx = this.vy = 0; FX.dust(this.x, 0, 6); Au().play('thunk', 0.6); }
      }
      if (this.t > this.life) { this.dead = true; pixels(this.x, this.y - 30, 12, 200); Au().play('tvoff', 0.4); }
    }
    draw(ctx, m) {
      const pop = Math.min(1, this.t / 0.1), off = this.life - this.t < 0.15 ? (this.life - this.t) / 0.15 : 1;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.scale(pop, pop * off);
      drawTV(ctx, 0, 0, 74, m ? m.t : 0, { label: this.label });
      ctx.restore();
    }
  }
  /** the firewall: a pane of neon grid. Shots that cross it change sides; foes that cross it get scanned */
  class Firewall {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.t = 0; this.life = 4.5; this.dead = false; this.cd = 0; }
    update(dt, m) {
      this.t += dt; if (this.cd > 0) this.cd -= dt;
      if (this.t > this.life || m.phase === 'result') { this.dead = true; pixels(this.x, -80, 14, 200); return; }
      const f = this.f, o = f.opp, H = 170 * Math.min(1, this.t / 0.18);
      for (const e of m.ents) {
        if (e.dead || e.kind !== 'proj' || e.owner === f || e.tmHijacked || !(e instanceof SL.Projectile)) continue;
        if (Math.abs(e.x - this.x) < 22 + (e.r || 10) && e.y > -H - 10 && e.y < 10) hijackShot(e, f, m);
      }
      if (o && o.hp > 0 && m.phase === 'fight' && !m.cine && this.cd <= 0 && o.state !== 'ultVictim' && Math.abs(o.x - this.x) < 26 && o.y > -H) {
        const side = U.sign(o.x - this.x) || -(U.sign(f.x - this.x) || 1);
        this.cd = 0.9;
        const res = o.takeHit({ dmg: 8, kb: [side * 240, -160], stun: 0.28, unblockable: true, element: 'signal', clash: false, x: this.x, kbDir: side }, f, o.x, o.y - 60);
        if (res === 'hit') { addAccess(f, o, 1); scan(o.x, o.y - 60, 6, 40); if (!SL.Settings.get('hideCallouts')) FX.text(o.x, o.y - 170, 'SCANNED', CYAN, 24); Au().play('modem', 0.5); }
      }
    }
    draw(ctx, m) {
      const k = Math.min(1, this.t / 0.18), a = Math.min(1, (this.life - this.t) / 0.3), x = this.x, H = 170 * k, w = 18, t = m ? m.t : 0;
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(255,113,206,0.22)';
      ctx.beginPath(); ctx.moveTo(x - w, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w * 0.7, -H); ctx.lineTo(x - w * 0.7, -H); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = CYAN; ctx.lineWidth = 1.5; ctx.globalAlpha = a * 0.8;
      const ph = (t * 40) % 14;
      for (let yy = -ph; yy > -H; yy -= 14) { ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * w * 0.66, 0); ctx.lineTo(x + i * w * 0.46, -H); ctx.stroke(); }
      ctx.restore();
      ctx.globalAlpha = a;
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x - w, 0); ctx.lineTo(x - w * 0.7, -H); ctx.lineTo(x + w * 0.7, -H); ctx.lineTo(x + w, 0); ctx.stroke();
      ctx.strokeStyle = PINK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x - w, 0); ctx.lineTo(x - w * 0.7, -H); ctx.lineTo(x + w * 0.7, -H); ctx.lineTo(x + w, 0); ctx.stroke();
      ctx.restore();
    }
  }
  /** a shot that crosses his firewall turns round and goes after whoever threw it */
  function hijackShot(e, f, m) {
    const o = f.opp;
    e.tmHijacked = true;
    e.owner = f;
    e.hit = new Map();
    e.t = Math.min(e.t, (e.life || 1.6) * 0.35);
    const sp = Math.max(520, Math.hypot(e.vx, e.vy));
    const dir = U.sign(o.x - e.x) || -U.sign(e.vx) || f.facing;
    e.vx = dir * sp; e.vy = Math.min(0, e.vy) * 0.3;
    e.homing = Math.max(e.homing || 0, 5); e.target = o;
    e.clashable = false;
    // whatever the shot does on a hit or when it dies was written for its thrower: keep it from breaking anything
    const guard = (fn) => fn && function () { try { return fn.apply(this, arguments); } catch (err) { return undefined; } };
    e.onHit = guard(e.onHit); e.onDie = guard(e.onDie); e.onUpdate = guard(e.onUpdate);
    const r0 = e.render;
    e.render = function (ctx, p, mm) {
      if (r0) { try { r0(ctx, p, mm); } catch (err) { /* drawn its own way */ } }
      ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = PINK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, (p.r || 10) + 7, 0, TAU); ctx.stroke();
      ctx.restore();
    };
    pixels(e.x, e.y, 8, 180); scan(e.x, e.y, 3, 20);
    if (!SL.Settings.get('hideCallouts')) FX.text(e.x, e.y - 40, 'HIJACKED', CYAN, 22);
    Au().play('click', 0.8);
  }
  /** the download bar over the foe while he's plugged in */
  class Link {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = o; this.t = 0; this.k = 0; this.dead = false; this.done = false; }
    update(dt) { this.t += dt; if (this.done) { this.fade = (this.fade || 0) + dt; if (this.fade > 0.35) this.dead = true; } if (this.t > 3) this.dead = true; }
    draw(ctx) {
      const f = this.f, o = this.o, J = f.pup.J, a = this.done ? Math.max(0, 1 - this.fade / 0.35) : 1;
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
      // the cable
      const x0 = J.hF.x, y0 = J.hF.y, x1 = o.x, y1 = o.y - 70;
      for (const [c, w] of [[INK, 6], [VIOLET, 3]]) {
        ctx.strokeStyle = c; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo((x0 + x1) / 2, y0 + 40, (x0 + x1) / 2, y1 + 40, x1, y1); ctx.stroke();
      }
      // the bar
      const bx = o.x - 48, by = o.y - 196;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.fillRect(bx, by, 96, 14); ctx.strokeRect(bx, by, 96, 14);
      const g = ctx.createLinearGradient(bx, 0, bx + 96, 0); g.addColorStop(0, PINK); g.addColorStop(1, CYAN);
      ctx.fillStyle = g; ctx.fillRect(bx + 2, by + 2, 92 * U.clamp(this.k, 0, 1), 10);
      ctx.font = MONO; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.lineWidth = 3.5;
      const s = this.done ? 'DOWNLOADED' : 'DOWNLOADING ' + Math.floor(U.clamp(this.k, 0, 1) * 100) + '%';
      ctx.strokeText(s, o.x, by - 6); ctx.fillText(s, o.x, by - 6);
      ctx.restore();
    }
  }

  // ---------------- shots ----------------
  function pingShot(f, m) {
    const J = f.pup.J, x0 = J.hF.x + f.facing * 18, y0 = J.hF.y, o = f.opp, dir = f.facing;
    const oy = o.center().y;
    const vx = dir * 920, vy = U.clamp((oy - y0) * 1.1, -320, 260);
    return f.proj({
      x: x0, y: y0, vx, vy, r: 22, life: 1.15, dmg: 10, kb: [170, -60], stun: 0.3, element: 'signal', groundDie: false,
      render(ctx, p) {
        const a = Math.atan2(p.vy, p.vx), cols = [PINK, VIOLET, CYAN];
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a); ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const r = 8 + i * 8, cx = -i * 10;
          ctx.strokeStyle = INK; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.arc(cx, 0, r, -0.85, 0.85); ctx.stroke();
          ctx.strokeStyle = cols[i]; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(cx, 0, r, -0.85, 0.85); ctx.stroke();
        }
        ctx.restore();
      },
      onUpdate(p) { if (p.y > -10) p.vy = Math.min(p.vy, 0); if (Math.random() < 0.3) FX.add({ type: 'pixel', x: p.x, y: p.y + U.rand(-12, 12), vx: -p.vx * 0.1, vy: 0, drag: 3, life: 0.3, size: 3, fill: Math.random() < 0.5 ? PINK : CYAN, add: false }); },
      onHit(p, tg, res) {
        if (res === 'hit') {
          addAccess(f, tg, 1);
          if (!SL.Settings.get('hideCallouts')) FX.text(tg.x + U.rand(-20, 20), tg.y - 150, (6 + ((Math.random() * 40) | 0)) + ' ms', CYAN, 20);
        }
      },
    });
  }

  // ---------------- HIJACK: running somebody else's move ----------------
  /** moves that can't work in anyone else's hands (they need their owner's own body, partner or board) */
  const NOSTEAL = { 'techmaster:hijack': 1 };
  function stealable(def, i) {
    const ab = def.abilities[i];
    return !!ab && !ab.noSteal && !NOSTEAL[def.id + ':' + ab.id] && typeof ab.update === 'function';
  }
  /** the move to take: the last one they used, or else any of theirs */
  function pickSteal(f, o) {
    if (!o || !o.def) return -1;
    if (f.tmSeen >= 0 && f.tmSeenDef === o.def && stealable(o.def, f.tmSeen)) return f.tmSeen;
    const ok = [];
    o.def.abilities.forEach((ab, i) => { if (stealable(o.def, i)) ok.push(i); });
    return ok.length ? ok[(Math.random() * ok.length) | 0] : -1;
  }
  /** his own look, holding a copy of their props */
  function holoDef(od, me) {
    me = me || TECHMASTER;
    const D = Object.create(me), MD = me.decor || {};
    const OD = od.decor || {};
    const safe = (fn) => fn && function (ctx, pup, J, a) { ctx.save(); try { fn(ctx, pup, J, a * 0.9); } catch (e) { /* that prop didn't come with it */ } ctx.restore(); };
    const back = safe(OD.back);
    // (his own look, whichever skin he's in, holding their props)
    const myBack = MD.back || aberr;
    D.decor = { back: back ? (ctx, pup, J, a) => { myBack(ctx, pup, J, a); back(ctx, pup, J, a); } : myBack, hair: MD.hair || visor, mid: safe(OD.mid), weapon: safe(OD.weapon), front: safe(OD.front) || MD.front || remoteF };
    return D;
  }
  function endPlay(f) {
    f.pup.def = f.def;
    f.pup.fx.glitch = 0;
    if (f.tmDL) f.tmDL.phase = 'over';
  }
  function releaseLink(f) {
    const D = f.tmDL;
    if (D && D.link) { D.link.done = true; D.link = null; }
  }

  const ICON = {
    ping: (ctx, s) => { ctx.lineWidth = 0.09 * s; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-0.3 * s, 0.2 * s, (0.2 + i * 0.18) * s, -1.2, -0.2); ctx.stroke(); } ctx.beginPath(); ctx.arc(-0.3 * s, 0.2 * s, 0.07 * s, 0, TAU); ctx.fill(); },
    pause: (ctx, s) => { ctx.fillRect(-0.28 * s, -0.32 * s, 0.18 * s, 0.64 * s); ctx.fillRect(0.1 * s, -0.32 * s, 0.18 * s, 0.64 * s); },
    tv: (ctx, s) => { ctx.lineWidth = 0.08 * s; ctx.strokeRect(-0.36 * s, -0.18 * s, 0.72 * s, 0.52 * s); ctx.beginPath(); ctx.moveTo(0, -0.18 * s); ctx.lineTo(-0.2 * s, -0.42 * s); ctx.moveTo(0, -0.18 * s); ctx.lineTo(0.18 * s, -0.44 * s); ctx.stroke(); ctx.fillRect(-0.26 * s, -0.08 * s, 0.4 * s, 0.32 * s); },
    wall: (ctx, s) => { ctx.lineWidth = 0.07 * s; ctx.strokeRect(-0.3 * s, -0.38 * s, 0.6 * s, 0.76 * s); for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-0.3 * s, (-0.38 + i * 0.19) * s); ctx.lineTo(0.3 * s, (-0.38 + i * 0.19) * s); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(0, -0.38 * s); ctx.lineTo(0, 0.38 * s); ctx.stroke(); },
    hijack: (ctx, s) => { ctx.lineWidth = 0.09 * s; ctx.beginPath(); ctx.moveTo(-0.4 * s, 0.3 * s); ctx.bezierCurveTo(-0.1 * s, 0.4 * s, -0.2 * s, -0.1 * s, 0.1 * s, -0.1 * s); ctx.stroke(); ctx.fillRect(0.08 * s, -0.24 * s, 0.22 * s, 0.28 * s); ctx.fillRect(0.3 * s, -0.18 * s, 0.12 * s, 0.05 * s); ctx.fillRect(0.3 * s, -0.04 * s, 0.12 * s, 0.05 * s); },
  };

  const abilities = [
    {
      id: 'ping', name: 'Ping', cd: 2.6,
      desc: 'Sends a ping across the stage: three rings of signal that knock the foe back and give him a bar of ACCESS on them. Works in the air.',
      icon: ICON.ping,
      ai: { range: [160, 900], w: 0.9, poke: true },
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.3; } },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.1 ? K.idle : K.point, t < 0.1 ? 26 : 40);
        f.pup.fx.lit = t > 0.1 && t < 0.24 ? 1 : 0;
        if (f.at(0.12)) { pingShot(f, m); Au().play('modem', 0.4); Au().play('click', 0.7); }
        if (t >= 0.34) { f.grav = 1; f.pup.fx.lit = 0; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.fx.lit = 0; },
    },
    {
      id: 'pause', name: 'Pause', cd: 6.5,
      desc: 'Points the remote and presses PAUSE: the foe freezes like a paused tape, longer for every bar of ACCESS (which it uses up). With any ACCESS at all it goes straight through a guard. The next blow un-pauses them, and hits harder for it.',
      icon: ICON.pause,
      ai: { range: [0, 600], w: 0.9, cond: (f, o, d) => (o.tmAccess || 0) >= 1 || d < 240 },
      start(f) { f.vx *= 0.2; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.3; } },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.12 ? K.idle : K.click, t < 0.12 ? 24 : 40);
        f.pup.fx.lit = t > 0.12 && t < 0.24 ? 1 : 0;
        if (f.at(0.13)) {
          const o = f.opp, n = o.tmAccess || 0, J = f.pup.J;
          const tip = { x: J.hF.x + f.facing * 22, y: J.hF.y };
          m.addEnt(new Beam(tip.x, tip.y, o.x, o.y - 70));
          Au().play('click', 1);
          if (Math.abs(o.x - f.x) < 640 && Math.abs(o.y - f.y) < 300 && o.hp > 0) {
            const res = o.takeHit({ dmg: 7, kb: [0, 0], freeze: 0.5 + 0.32 * n, encase: 'vhs', unblockable: n > 0, clash: false, element: 'signal', x: f.x, kbDir: f.facing }, f, o.x, o.y - 70);
            if (res === 'hit' && o.state === 'frozen') o.tmAccess = 0;
          }
        }
        if (t >= 0.36) { f.grav = 1; f.pup.fx.lit = 0; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.fx.lit = 0; },
    },
    {
      id: 'surf', name: 'Channel Surf', cd: 6,
      desc: 'Throws an old TV set at the foe\'s feet. It swallows them (through any guard) and a second set in front of him spits them out on the next channel, straight into a kick. A bar of ACCESS if it lands.',
      icon: ICON.tv,
      ai: { range: [140, 680], w: 0.9, gb: true, ground: true },
      ground: true,
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width;
        if (t < 0.18) { f.pose(K.toss0, 26); return false; }
        if (!d.thrown) {
          d.thrown = true;
          const J = f.pup.J, tx = U.clamp(o.x + o.vx * 0.2, 50, W - 50), ty = 0, x0 = J.hF.x, y0 = J.hF.y - 10, T = 0.24;
          d.tv1 = m.addEnt(new TV(f, x0, y0, (tx - x0) / T, (ty - y0) / T - 0.5 * 2400 * T, 'CH 3'));
          Au().play('throw', 0.8);
        }
        if (t < 0.6) f.pose(K.toss1, 30);
        const tv1 = d.tv1;
        // it lands: anyone standing over it goes in
        if (!d.tried && tv1.landed) {
          d.tried = true;
          if (Math.abs(o.x - tv1.x) < 110 && o.y > -220 && o.hp > 0 && o.state !== 'ultVictim') {
            const res = o.takeHit({ dmg: 8, kb: [0, 0], stun: 1.1, unblockable: true, clash: false, element: 'signal', x: tv1.x, kbDir: f.facing }, f, o.x, o.y - 60);
            if (res === 'hit') { d.caught = true; d.ct = t; Au().play('vhs', 0.9); scan(o.x, o.y - 60, 8, 40); }
          }
          if (!d.caught) tv1.life = Math.min(tv1.life, tv1.t + 0.4);
        }
        if (d.caught && !d.out) {
          // in the set: shrinking into the screen
          const k = U.clamp((t - d.ct) / 0.16, 0, 1);
          o.x = U.damp(o.x, tv1.x, 14, dt); o.y = U.damp(o.y, -20, 14, dt); o.vx = o.vy = 0;
          o.pup.alpha = 1 - k; o.inv = 0.06;
          if (Math.random() < dt * 40) pixels(o.x, o.y - 40, 1, 60);
          if (t - d.ct > 0.3) {
            d.out = true;
            const x2 = U.clamp(f.x + f.facing * 96, 50, W - 50);
            d.tv2 = m.addEnt(new TV(f, x2, 0, 0, 0, 'CH 4'));
            d.tv2.life = 0.9;
            tv1.life = Math.min(tv1.life, tv1.t + 0.05);
            o.x = x2; o.y = 0; o.vx = o.vy = 0; o.onGround = true; o.pup.alpha = 1; o.inv = 0;
            o.stun = Math.max(o.stun, o.st + 0.5);
            pixels(x2, -50, 14, 240); Au().play('teleport', 0.7);
          }
        }
        if (d.out && !d.kicked) {
          f.pose(K.kick0, 30);
          if (t - d.ct > 0.42) {
            d.kicked = true;
            f.hitbox({ ox: 70, oy: -56, hw: 56, hh: 54, life: 0.08, dmg: 22, kb: [520, -540], launch: true, heavy: true, element: 'signal', onHit: (tg, res) => { if (res === 'hit') addAccess(f, tg, 1); } });
            f.pup.fx.glitch = 0.6;
            Au().play('heavy', 0.6);
          }
        }
        if (d.kicked) f.pose(K.kick1, 40);
        if (f.pup.fx.glitch > 0) f.pup.fx.glitch = Math.max(0, f.pup.fx.glitch - dt * 2);
        if (!d.caught && d.tried && t >= 0.62) return true;
        return d.kicked && t - d.ct > 0.75;
      },
      cancel(f) {
        const d = f.d, o = f.opp;
        f.pup.fx.glitch = 0;
        // knocked out of it: the foe falls out of whichever set they were in
        if (d.caught && o) { o.pup.alpha = 1; o.inv = 0; if (!d.out && d.tv1) { o.x = d.tv1.x; o.y = 0; } }
      },
    },
    {
      id: 'wall', name: 'Firewall', cd: 7.5,
      desc: 'Puts up a pane of neon grid in front of him for a few seconds. Any shot that crosses it is HIJACKED: it changes sides and goes back after whoever threw it. A foe who walks through it gets scanned: a shock, and a bar of ACCESS.',
      icon: ICON.wall,
      ai: { range: [0, 900], w: 0.35, ground: true, cond: (f, o, d) => d > 200 },
      ground: true,
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.pose(t < 0.12 ? K.wall : K.point, t < 0.12 ? 26 : 34);
        if (f.at(0.14)) {
          const W = m.arena.width, x = U.clamp(f.x + f.facing * 110, 40, W - 40);
          if (f.tmWall && !f.tmWall.dead) f.tmWall.life = Math.min(f.tmWall.life, f.tmWall.t + 0.01);
          f.tmWall = m.addEnt(new Firewall(f, x));
          pixels(x, -60, 14, 200); scan(x, -80, 6, 40);
          Au().play('laser', 0.6); Au().play('click', 0.6);
        }
        return t >= 0.38;
      },
    },
    {
      id: 'hijack', name: 'Hijack', cd: 9,
      desc: 'Plugs a cable into the foe and downloads the last special they used. They can\'t use it again for a good while, and he plays it straight back at them, in purple. More ACCESS, faster download (with none, a guard keeps the plug out).',
      icon: ICON.hijack,
      ai: { range: [0, 340], w: 0.8, ground: true, cond: (f, o) => pickSteal(f, o) >= 0 && ((o.tmAccess || 0) >= 1 || (o.state !== 'block' && o.state !== 'blockstun')) },
      ground: true,
      start(f) { f.vx = 0; f.tmDL = { phase: 'plug', linked: false, i: -1, S: null }; },
      update(f, t, dt, m) {
        const D = f.tmDL, o = f.opp;
        if (!D) return true;
        if (D.phase === 'plug') {
          f.pose(t < 0.1 ? K.type : K.plug, 28);
          if (f.at(0.12)) {
            const n = o.tmAccess || 0;
            if (Math.abs(o.x - f.x) < 380 && Math.abs(o.y - f.y) < 220 && o.hp > 0) {
              D.need = U.clamp(0.6 - 0.15 * n, 0.15, 0.6);
              const res = o.takeHit({ dmg: 6, kb: [0, 0], stun: D.need + 0.3, unblockable: n > 0, clash: false, element: 'signal', x: f.x, kbDir: f.facing }, f, o.x, o.y - 70);
              D.i = res === 'hit' ? pickSteal(f, o) : -1;
              if (D.i >= 0) {
                D.linked = true; D.t0 = t; o.tmAccess = 0;
                D.link = m.addEnt(new Link(f, o));
                Au().play('modem', 0.9);
              }
            }
          }
          if (D.linked) {
            f.pose(K.type, 20);
            D.link.k = (t - D.t0) / D.need;
            if (Math.random() < dt * 20) pixels(U.lerp(f.x, o.x, Math.random()), -90 + U.rand(-20, 20), 1, 40);
            if (t - D.t0 >= D.need) {
              // got it: their copy is locked, and his plays
              const S = o.def.abilities[D.i];
              D.S = S; D.phase = 'play';
              D.link.k = 1; releaseLink(f);
              o.cds[D.i] = Math.max(o.cds[D.i], S.cd + 3);
              o.abLock = o.abLock || {}; o.abLock[D.i] = VIOLET;
              f.st = 0; f.pst = 0;
              f.d = { chained: true, aiTried: true };
              // it hits as hard as it does when they use it
              D.mult = o.dmgMult > 0 ? o.dmgMult : 1;
              f.pup.def = holoDef(o.def, f.def);
              f.pup.fx.glitch = 0.5;
              m.callout(f, S.name);
              if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 230, 'HIJACKED!', PINK, 32);
              pixels(f.x, f.y - 70, 18, 260); scan(f.x, f.y - 60, 6, 40);
              Au().play('teleport', 0.6);
              try { if (S.start) S.start(f, m); } catch (e) { D.err = true; }
            }
            return false;
          }
          return t >= 0.42;
        }
        if (D.phase === 'play') {
          f.pup.fx.glitch = 0.18 + 0.12 * Math.sin(m.t * 30);
          let done = !!D.err;
          if (!done) { try { done = D.S.update(f, f.st, dt, m); } catch (e) { done = true; D.err = true; } }
          if (D.err && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 200, 'CORRUPTED FILE', CYAN, 24);
          if (f.st > 5) done = true;
          if (done) { if (D.S.cancel && D.err) { try { D.S.cancel(f, m); } catch (e) { /* ignore */ } } endPlay(f); }
          return !!done;
        }
        return true;
      },
      cancel(f, m) {
        const D = f.tmDL;
        if (!D) return;
        releaseLink(f);
        if (D.phase === 'play' && D.S && D.S.cancel) { try { D.S.cancel(f, m); } catch (e) { /* ignore */ } }
        endPlay(f);
      },
      onHitTaken(f, h, src, m, px, py) {
        const D = f.tmDL;
        if (D && D.phase === 'play' && D.S && D.S.onHitTaken) { try { return D.S.onHitTaken(f, h, src, m, px, py); } catch (e) { return undefined; } }
        return undefined;
      },
    },
  ];

  // ---------------- ultimate: BROADCAST TAKEOVER ----------------
  /** colour bars, the vaporwave set and the OSD: drawn in screen space over the stage */
  function drawBars0(ctx) {
    const cols = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
    for (let i = 0; i < 7; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(i * 1280 / 7, 0, 1280 / 7 + 1, 520); }
    const low = ['#0000c0', '#131313', '#c000c0', '#131313', '#00c0c0', '#131313', '#c0c0c0'];
    for (let i = 0; i < 7; i++) { ctx.fillStyle = low[i]; ctx.fillRect(i * 1280 / 7, 520, 1280 / 7 + 1, 60); }
    ctx.fillStyle = '#131313'; ctx.fillRect(0, 580, 1280, 140);
  }
  function osd(ctx, x, y, str, col) {
    ctx.font = "bold 34px 'Courier New', Courier, monospace";
    ctx.textAlign = 'left';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.strokeText(str, x, y);
    ctx.fillStyle = col || '#ffffff'; ctx.fillText(str, x, y);
  }
  /** play-control glyphs drawn by hand (no font needed): 'pause' | 'rew' | 'ff' | 'eject' | 'play' */
  function glyph(ctx, kind, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = col || '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    const tri = (x0, dir) => { ctx.beginPath(); ctx.moveTo(x0, -s / 2); ctx.lineTo(x0 + dir * s * 0.8, 0); ctx.lineTo(x0, s / 2); ctx.closePath(); ctx.fill(); ctx.stroke(); };
    if (kind === 'pause') { ctx.fillRect(0, -s / 2, s * 0.3, s); ctx.strokeRect(0, -s / 2, s * 0.3, s); ctx.fillRect(s * 0.5, -s / 2, s * 0.3, s); ctx.strokeRect(s * 0.5, -s / 2, s * 0.3, s); }
    else if (kind === 'play') tri(0, 1);
    else if (kind === 'ff') { tri(0, 1); tri(s * 0.7, 1); }
    else if (kind === 'rew') { tri(s * 0.8, -1); tri(s * 1.5, -1); }
    else if (kind === 'eject') { ctx.beginPath(); ctx.moveTo(0, s * 0.15); ctx.lineTo(s * 0.5, -s / 2); ctx.lineTo(s, s * 0.15); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(0, s * 0.3, s, s * 0.2); ctx.strokeRect(0, s * 0.3, s, s * 0.2); }
    ctx.restore();
  }
  /** the whole stage as a vaporwave broadcast (screen space), horizon on the floor line */
  function drawSet(ctx, m, a, t) {
    const gy = m.cam.toScreen(0, 0).y;
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, '#1d0b3d'); g.addColorStop(0.55, '#7a2aa8'); g.addColorStop(1, '#ff71ce');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, gy);
    // the sun
    const R = 150, cx = 640, cy = gy - 40;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, gy); ctx.clip();
    const sg = ctx.createLinearGradient(0, cy - R, 0, cy + R * 0.3);
    sg.addColorStop(0, '#fffb96'); sg.addColorStop(1, '#ff6ec7');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    ctx.fillStyle = '#a33fbf';
    for (let i = 0; i < 6; i++) ctx.fillRect(cx - R, cy - R * 0.1 + i * R * 0.17, R * 2, 3 + i * 3);
    // palm trees
    for (const [px, k] of [[140, 1], [1150, -1], [300, 0.7]]) palm(ctx, px, gy, 150 * Math.abs(k), k > 0 ? 1 : -1);
    ctx.restore();
    // the floor: a neon grid running away into the sun
    ctx.fillStyle = '#1a0b33'; ctx.fillRect(0, gy, 1280, 720 - gy);
    ctx.strokeStyle = CYAN; ctx.lineWidth = 2; ctx.globalAlpha = a * 0.85;
    for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(640 + i * 30, gy); ctx.lineTo(640 + i * 150, 720); ctx.stroke(); }
    const ph = (t * 0.8) % 1;
    for (let i = 0; i < 8; i++) { const k = (i + ph) / 8, yy = gy + (720 - gy) * k * k; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(1280, yy); ctx.stroke(); }
    ctx.strokeStyle = PINK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(1280, gy); ctx.stroke();
    ctx.restore();
  }
  function palm(ctx, x, gy, h, dir) {
    ctx.save(); ctx.fillStyle = '#2a0f4a'; ctx.strokeStyle = '#2a0f4a'; ctx.lineCap = 'round';
    ctx.lineWidth = h * 0.07;
    ctx.beginPath(); ctx.moveTo(x, gy); ctx.quadraticCurveTo(x + dir * h * 0.25, gy - h * 0.6, x + dir * h * 0.12, gy - h); ctx.stroke();
    const tx = x + dir * h * 0.12, ty = gy - h;
    ctx.lineWidth = h * 0.05;
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * h * 0.35, ty + Math.sin(a) * h * 0.35 - h * 0.05, tx + Math.cos(a) * h * 0.55, ty + Math.sin(a) * h * 0.2 + h * 0.18); ctx.stroke(); }
    ctx.restore();
  }
  /** an old TV's glass over the whole screen: scanlines and a rounded black bezel */
  function drawBezel(ctx, a) {
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < 720; y += 4) ctx.fillRect(0, y, 1280, 1.5);
    ctx.fillStyle = '#120a1c';
    ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.roundRect(26, 22, 1228, 676, 60); ctx.fill('evenodd');
    ctx.restore();
  }
  class Broadcast {
    constructor(c) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.dead = false; this.t = 0; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c || this.c.d.over > 0.6) this.dead = true; }
    draw(ctx, m) {
      const d = this.c.d, a = d.setA || 0;
      if (a <= 0.01) return;
      m.cam.screen(ctx);
      drawSet(ctx, m, a, m.t);
      m.cam.world(ctx);
    }
  }
  class BroadcastFront {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.dead = false; }
    update(dt, m) { if (m.cine !== this.c || this.c.d.over > 0.6) this.dead = true; }
    draw(ctx, m) {
      const d = this.c.d;
      m.cam.screen(ctx);
      if (d.barsA > 0.01) {
        ctx.save(); ctx.globalAlpha = d.barsA; drawBars0(ctx);
        ctx.fillStyle = '#fff'; ctx.font = "bold 40px 'Courier New', Courier, monospace"; ctx.textAlign = 'center';
        ctx.fillText('WE INTERRUPT THIS BROADCAST', 640, 660);
        ctx.restore();
      }
      if (d.setA > 0.01) {
        drawBezel(ctx, d.setA);
        ctx.save(); ctx.globalAlpha = d.setA;
        if (d.osd) {
          glyph(ctx, d.osd, 80, 148, 34, d.osd === 'ff' || d.osd === 'rew' ? CYAN : '#fff');
          osd(ctx, d.osd === 'rew' ? 150 : 130, 160, d.osdText || '', d.osd === 'ff' || d.osd === 'rew' ? CYAN : '#fff');
        }
        osd(ctx, 1080, 160, 'CH 99', '#fff');
        if (Math.floor(m.t * 2) % 2) { ctx.fillStyle = '#ff3b5c'; ctx.beginPath(); ctx.arc(1062, 148, 9, 0, TAU); ctx.fill(); }
        ctx.font = "bold 22px 'Courier New', Courier, monospace"; ctx.textAlign = 'right'; ctx.fillStyle = PINK;
        ctx.fillText('T E C H M A S T E R   T V', 1200, 650);
        if (d.thanks > 0) { ctx.globalAlpha = Math.min(1, d.thanks * 3) * d.setA; ctx.textAlign = 'center'; ctx.font = "bold 44px 'Courier New', Courier, monospace"; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText('THANK YOU FOR WATCHING', 640, 380); ctx.fillStyle = '#fffb96'; ctx.fillText('THANK YOU FOR WATCHING', 640, 380); }
        ctx.restore();
      }
      m.cam.world(ctx);
    }
  }
  const ultimate = {
    name: 'Broadcast Takeover',
    kanji: '電波ジャック',
    desc: 'He takes over the broadcast. The stage turns into his channel, and his remote has the foe: PAUSE, a beating; REWIND, every blow again backwards; FAST FORWARD, a flurry at sixteen times speed; then EJECT. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.fillRect(-0.36 * s, -0.2 * s, 0.72 * s, 0.5 * s); ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(0, -0.2 * s); ctx.lineTo(-0.22 * s, -0.44 * s); ctx.moveTo(0, -0.2 * s); ctx.lineTo(0.2 * s, -0.44 * s); ctx.stroke(); },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, cx: U.clamp((f.x + o.x) / 2, 300, W - 300), barsA: 0, setA: 0, osd: null, thanks: 0, over: 0, hits: 0 };
      m.addEnt(new Broadcast(c));
      m.addEnt(new BroadcastFront(c));
      Au().play('modem', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const tx = d.cx + dir * 130, fx0 = d.cx - dir * 120;
      // ---- colour bars ----
      if (t < 0.75) {
        d.barsA = t < 0.08 ? t / 0.08 : t > 0.62 ? (0.75 - t) / 0.13 : 1;
        if (cross(0.05)) Au().play('testtone', 0.7);
        o.x = U.damp(o.x, tx, 8, dt); o.y = U.damp(o.y, 0, 10, dt); o.onGround = true; o.pup.set(PO.idle, 8); o.facing = -dir;
        f.x = U.damp(f.x, fx0, 8, dt); f.y = 0; f.facing = dir;
        f.pose(K.point, 20);
        m.focus = { x: d.cx, y: -110, z: 1.05, k: 6 };
        return false;
      }
      d.barsA = 0;
      d.setA = Math.min(1, d.setA + dt * 6);
      m.gradeT.dark = 0;
      // ---- PAUSE: they freeze, and he walks up and lays into them ----
      if (t < 1.75) {
        d.osd = 'pause'; d.osdText = 'PAUSE';
        if (cross(0.8)) { Au().play('click', 1); Au().play('vhs', 0.8); }
        o.pup.set(PO.hurt2, 30);
        f.x = U.damp(f.x, tx - dir * 70, 7, dt); f.facing = dir;
        const ph = Math.floor((t - 0.95) / 0.22);
        if (t > 0.95) f.pose(ph % 2 ? K.jab1 : K.back1, 30); else f.pose(K.click, 20);
        for (let i = 0; i < 4; i++) if (cross(1.0 + i * 0.22)) { d.hits++; m.ultHit(c, 4, { stop: 0.03, shake: 4, sfx: 'hit', power: 0.6 }); pixels(o.x, o.y - 70, 6, 160); }
        m.focus = { x: d.cx + dir * 40, y: -100, z: 1.25, k: 5 };
        return false;
      }
      // ---- REWIND: every blow again, backwards, as they slide back along the tape ----
      if (t < 2.55) {
        d.osd = 'rew'; d.osdText = 'REWIND';
        if (cross(1.75)) Au().play('vhs', 1);
        const u = (t - 1.75) / 0.8;
        o.x = tx + dir * Math.sin(u * Math.PI * 3) * 50; o.y = -Math.abs(Math.sin(u * Math.PI * 3)) * 40;
        SL.copyPose(o._tmp2, PO.hurt); o._tmp2[10] = -u * TAU; o.pup.set(o._tmp2, 30);
        f.pose(Math.floor(t * 12) % 2 ? K.back1 : K.jab1, 40);
        f.pup.fx.glitch = 0.6;
        for (let i = 0; i < 4; i++) if (cross(1.85 + i * 0.17)) { m.ultHit(c, 4, { stop: 0.02, shake: 3, sfx: 'hit', power: 0.5 }); scan(o.x, o.y - 60, 4, 40); }
        m.focus = { x: d.cx + dir * 40, y: -110, z: 1.2, k: 5 };
        return false;
      }
      // ---- FAST FORWARD ×16 ----
      if (t < 3.45) {
        d.osd = 'ff'; d.osdText = 'x16';
        if (cross(2.55)) Au().play('whoosh', 1);
        o.x = U.damp(o.x, tx, 10, dt); o.y = U.damp(o.y, -30, 10, dt);
        o.pup.set(Math.floor(t * 30) % 2 ? PO.hurt : PO.hurt2, 60);
        f.x = tx - dir * 60 + Math.sin(t * 60) * 26; f.ghost(0.2);
        f.pose(Math.floor(t * 24) % 3 === 0 ? K.kick1 : Math.floor(t * 24) % 3 === 1 ? K.jab1 : K.back1, 80);
        f.pup.fx.glitch = 1;
        if (Math.floor(t * 18) !== Math.floor(pt * 18)) { m.ultHit(c, 2, { stop: 0.01, shake: 3, sfx: 'punch', power: 0.4 }); pixels(o.x + U.rand(-20, 20), o.y - 60 + U.rand(-30, 30), 3, 200); }
        m.focus = { x: d.cx + dir * 50, y: -110, z: 1.15, k: 5 };
        return false;
      }
      // ---- EJECT ----
      f.pup.fx.glitch = Math.max(0, (f.pup.fx.glitch || 0) - dt * 2);
      if (cross(3.45)) {
        d.osd = 'eject'; d.osdText = 'EJECT';
        f.x = tx - dir * 70;
        Au().play('clack', 1); Au().play('boom', 0.6);
        m.ultFinish(c, 30, dir * 900, -760);
        m.flash('255,113,206', 0.5);
        pixels(o.x, o.y - 60, 40, 520); scan(o.x, o.y - 60, 12, 80);
      }
      f.pose(t < 3.7 ? K.kick1 : K.cross, t < 3.7 ? 40 : 10);
      if (t > 3.7) d.thanks = t - 3.7;
      if (t > 4.3) { d.setA = Math.max(0, d.setA - dt * 4); d.over = t - 4.3; }
      if (t >= 4.6) { d.setA = 0; d.over = 1; f.pup.fx.glitch = 0; return true; }
      return false;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 120, trail: 'handF', trailT: [0.04, 0.12],
      keys: [[0, K.jab0], [0.07, K.jab1, U.ease.out], [0.16, K.jab1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 60, oy: -66, hw: 44, hh: 34, dmg: 18, kb: [150, -30], stun: 0.32 }],
      fx(f) { if (f.at(0.07)) { Au().play('click', 0.5); f.pup.fx.lit = 1; } if (f.at(0.14)) f.pup.fx.lit = 0; },
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 130, trail: 'handF', trailT: [0.05, 0.14],
      keys: [[0, K.back0], [0.08, K.back1, U.ease.out], [0.19, K.back1], [0.3, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 58, oy: -70, hw: 44, hh: 36, dmg: 20, kb: [210, -50], stun: 0.34 }],
      fx(f) { if (f.at(0.08)) { const J = f.pup.J; pixels(J.hF.x, J.hF.y, 4, 120); } },
    },
    {
      dur: 0.52, cancel: 0.34, lunge: 180, trail: 'footF', trailT: [0.12, 0.28],
      keys: [[0, K.kick0], [0.14, K.kick0], [0.2, K.kick1, U.ease.out], [0.4, K.kick1], [0.52, K.idle]],
      hits: [{ t: 0.2, life: 0.09, ox: 66, oy: -62, hw: 56, hh: 44, dmg: 32, kb: [440, -520], launch: true, heavy: true, onHit: (tg, res, h) => { if (res === 'hit' && h.owner) addAccess(h.owner, tg, 1); } }],
      fx(f, t, dt) {
        if (f.at(0.2)) { f.pup.fx.glitch = 0.7; scan(f.x + f.facing * 70, f.y - 62, 5, 30); Au().play('whoosh', 0.6); }
        if (f.pup.fx.glitch > 0) f.pup.fx.glitch = Math.max(0, f.pup.fx.glitch - dt * 2.5);
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.5, trail: 'footF', trailT: [0.06, 0.24],
    keys: [[0, K.kick0], [0.1, K.kick0], [0.16, K.airKick, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.15, life: 0.1, ox: 44, oy: -36, hw: 54, hh: 44, dmg: 26, kb: [320, -180], stun: 0.4 }],
    fx(f) { if (f.at(0.15)) { Au().play('whoosh', 0.5); pixels(f.x + f.facing * 40, f.y - 36, 4, 140); } },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, acc = o.tmAccess || 0;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // a shot on the way: put the firewall in front of it and send it back
    if (c.proj && f.onGround && ai.ok(WALL) && r < 0.6) { ai.press('ab', WALL); return true; }
    // they've got a good move he can take
    if (dist < 340 && f.onGround && ai.ok(HIJACK) && pickSteal(f, o) >= 0 && (acc >= 1 || r < 0.3)) { ai.press('ab', HIJACK); return true; }
    // with ACCESS, pause them (it goes through a guard) and go in
    if (acc >= 2 && dist < 560 && ai.ok(PAUSE) && r < 0.65) { ai.press('ab', PAUSE); return true; }
    if (guarding && acc >= 1 && ai.ok(PAUSE) && r < 0.6) { ai.press('ab', PAUSE); return true; }
    // a guard and no ACCESS: change their channel instead
    if (guarding && f.onGround && dist > 140 && ai.ok(SURF) && r < 0.5) { ai.press('ab', SURF); return true; }
    // from range: ping them for ACCESS
    if (dist > 240 && acc < MAX_ACCESS && ai.ok(PING) && r < 0.55) { ai.press('ab', PING); return true; }
    // mid range: pull them through the screens into a kick
    if (dist > 200 && dist < 650 && f.onGround && ai.ok(SURF) && r < 0.3) { ai.press('ab', SURF); return true; }
    return false;
  }

  const introKeys = [[0, K.lean], [0.6, K.lean], [0.9, K.point, U.ease.out], [1.25, K.click], [1.6, K.idle]];

  const TECHMASTER = {
    id: 'techmaster',
    name: 'TECHMASTER',
    title: 'The Signal Thief',
    kanji: '奪',
    element: 'signal',
    elementRGB: VIOLET_RGB,
    ghostColor: 'rgb(178,92,255)',
    trailRGB: '255,170,235',
    bio: 'For years he has been hijacking the tournament broadcast for eleven seconds at a time, to show everyone a sunset and play some slow music and sell them nothing. Nobody has seen his face, because there isn\'t one: just a hollow head and a purple visor. Whatever you do in a fight, he\'s taking it.',
    unlock: {
      hint: 'Pledge to Rucket before the bracket and watch him win the whole tournament. If he ever fires everything he owns into the air, every screen goes down, and something else comes back on.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'rucket' && ev.winner === 'rucket',
    },
    style: { color: VIOLET, colorBack: VIOLET_B, glowRGB: VIOLET_RGB, width: 5.6, hollow: 3.6 },
    colors: { main: '#8f35e6', light: '#efdcff', dark: '#3d1470' },
    stats: { hp: 1100, speed: 580, jump: 1150 },
    dash: { speed: 1500, dur: 0.18, cd: 0.5, air: 1 },
    ai: { range: [60, 270], abilityRate: 1.25, retreat: 0.22, dashRate: 1.1, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back: aberr, hair: visor, front: remoteF },
    overlay(ctx, f) {
      // the foe's ACCESS bars, over their head
      const o = f.m && f.opp;
      if (o && (o.tmAccess || 0) > 0 && o.hp > 0 && !o.kv && f.m.phase === 'fight') drawBars(ctx, o.x, o.y - 158, o.tmAccess, f.m.t);
    },
    ambient(f, dt) {
      f.dmgMult = f.tmDL && f.tmDL.phase === 'play' && f.state === 'ability' ? f.tmDL.mult : KIT;
      if (!f.m) return;
      const o = f.opp;
      // he watches what they use: the last special is the one he'll take
      if (o && o.state === 'ability' && o.ab) { const i = o.def.abilities.indexOf(o.ab); if (i >= 0) { f.tmSeen = i; f.tmSeenDef = o.def; } }
      // ACCESS fades a bar at a time if he leaves them alone
      if (o && o.tmAccess > 0) { o.tmAccessT -= dt; if (o.tmAccessT <= 0) { o.tmAccess--; o.tmAccessT = ACCESS_T * 0.5; } }
      // never left holding a copy of their props once the move is over
      if (f.pup.def !== f.def && (f.state !== 'ability' || f.ab !== abilities[HIJACK])) endPlay(f);
      if (f.state !== 'ability' && f.state !== 'attack' && f.state !== 'ult' && f.pup.fx.glitch > 0) f.pup.fx.glitch = Math.max(0, f.pup.fx.glitch - dt * 3);
      if (f.state !== 'ability' && f.state !== 'attack') f.pup.fx.lit = 0;
    },
    dashFx(f) { pixels(f.x, f.y - 60, 8, 160); f.pup.fx.glitch = 0.5; Au().play('teleport', 0.3); },
    jumpFx(f) { pixels(f.x, f.y - 4, 4, 90); },
    intro(f, tmp, t) {
      // he tunes in: flickers in out of static
      SL.samplePose(introKeys, t, tmp);
      f.pup.alpha = t < 0.5 ? (Math.random() < t * 2 ? 1 : 0.2) : 1;
      f.pup.fx.glitch = t < 0.6 ? 1 - t / 0.6 : 0;
      if (f.at(0.05)) { scan(f.x, f.y - 70, 10, 50); Au().play('vhs', 0.6); }
      if (f.at(1.25)) { f.pup.fx.lit = 1; Au().play('click', 0.9); if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 200, 'N O W   P L A Y I N G', '#efdcff', 24); }
      if (f.at(1.45)) f.pup.fx.lit = 0;
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.8 ? K.click : K.cross);
      if (f.at(0.3)) { f.pup.fx.lit = 1; Au().play('click', 0.7); pixels(f.x, f.y - 80, 10, 160); }
      if (f.at(0.45)) f.pup.fx.lit = 0;
    },
  };

  SL.Roster.push(TECHMASTER);
  SL.TechKit = { K, osdPause, Beam, visor, remote, remoteF, aberr, pixels, scan, drawTV, drawSunset, drawSet, drawBezel, drawBars0, glyph, osd, palm, VIOLET, VIOLET_B, VISOR, PINK, CYAN, MINT, PEACH, VIOLET_RGB, PINK_RGB, CYAN_RGB, MONO };
})();
