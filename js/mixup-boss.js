/* Stick Legends — MIXUP, the way he fights when he's the one waiting for you: the Grand Final of THE MIXUP, and nowhere else.
   None of the moves he has when you pick him. Here it's his own programme, and he does the editing: he draws where he's going to be before
   he's there, he shuts the picture down to the bit he likes, he lets it roll, he drops televisions on you and reaches out of them, and he
   threads the whole stage with one loop of film. Hit him in the middle of any of it and it's called off.
   He starts out hiding behind other people. At two thirds of his health he only ever turns into you, and not often; at one third he stops:
   it's just him, the film comes off his back, there are no frames missing any more, and what you did a second ago gets shown again.
     mixup.js holds the mission and his death. MIXUP's Director runs the fight (Match makes it when o.mix is 'boss'). */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, TAU = Math.PI * 2, PI = Math.PI, INK = SL.INK || '#1c1b1f', sin = Math.sin, cos = Math.cos;
  const KIT = SL.MixKit, { drawNoise, Static, fuzz, infPath, inf, LX, LY, puff, snapAll, stepped, Cast, Still, Prop, lookPool, castL } = KIT, Au = () => SL.Audio, E = U.ease.out;
  const K = Object.assign({}, KIT.K, {
    //          tor    hd     af0   af1   ab0    ab1   lf0   lf1    lb0    lb1
    jabW: P(-0.28, 0.2, -0.9, 2.2, 0.9, 1.6, 0.7, -0.9, -0.35, -0.5), jab: P(0.55, -0.05, 1.62, 0.0, -1.6, 0.3, 1.15, -0.95, -0.9, -0.08),
    spinW: P(0.35, 0.3, 0.9, 1.6, 0.4, 1.9, -0.7, -1.3, 0.3, -0.5), spin: P(-0.95, 0.7, -0.6, 0.4, -2.0, 0.2, 1.75, 0.0, -0.2, -0.35),
    clapW: P(-0.1, -0.15, 1.7, 0.1, -1.7, 0.1, 0.5, -0.5, -0.5, -0.35), clap: P(0.35, 0.15, 1.62, 0.12, 1.35, 0.15, 0.85, -0.9, -0.7, -0.25),
    slamW: P(-0.35, -0.35, 2.95, 0.3, 2.65, 0.4, 0.5, -0.9, -0.4, -0.7), slam: P(0.95, 0.35, 0.95, 0.05, 0.75, 0.1, 1.5, -1.95, -0.55, -1.35),
    view: P(0.06, 0.1, 1.5, 1.15, 1.2, 1.45, 0.45, -0.4, -0.45, -0.25), dial: P(0.12, 0.05, 1.55, 0.25, -0.35, 1.9, 0.45, -0.4, -0.45, -0.25), dial2: P(-0.05, 0.25, 1.25, 0.9, -0.35, 1.9, 0.45, -0.4, -0.45, -0.25),
    pullW: P(-0.18, -0.4, 2.95, 0.1, 2.6, 0.25, 0.3, -0.25, -0.35, -0.2), pull: P(0.6, 0.15, 0.8, 0.5, 0.55, 0.6, 1.05, -1.2, -0.6, -0.4),
    lotus: P(0.0, -0.05, 0.85, 1.55, -0.85, -1.55, 1.75, -2.5, 1.35, -2.45), nova: P(-0.15, -0.35, 2.1, 0.1, -2.1, 0.1, 0.55, -0.5, -0.6, -0.5),
    spent: P(0.42, 0.55, 0.35, 0.35, 0.05, 0.35, 0.75, -0.95, -0.35, -0.55),
  });
  /** where it's going to land: white while there's time, red when there isn't */
  const HOT = '#ff3d55', COLD = '#ffffff', PAPER = '#e9e7e2';
  const stage = (f) => f.mxStage || 1, wallX = (m, x, g) => U.clamp(x, g || 50, m.arena.width - (g || 50)), wave = (m, x, amp) => { if (m.as) m.as.wave = { x, amp, ph: 0, speed: 18, len: 520, decay: 2.8 }; };
  const live = (m) => m.phase === 'fight' && !m.kill;
  /** what he does to you. (Nothing of his gets stopped by a clash) */
  const hit = (f, h) => f.m.addHitbox(Object.assign({ owner: f, element: 'mix', clash: false, stun: 0.42, life: 0.08 }, h));
  const strike = (f, o, h, x) => (f.hp > 0 && o.hp > 0 ? o.takeHit(Object.assign({ element: 'mix', clash: false, stun: 0.4, x }, h), f, o.x + U.clamp(x - o.x, -16, 16), o.y - 60) : null);
  /** the move that made it was called off */
  const off = (e) => e.f.d !== e.d || e.d.off;
  const running = (m, k) => m.ents.some((e) => e.mb === k && !e.dead);
  /** he isn't there any more, and then he's over there */
  function skipTo(f, x, y, face) {
    f.m.addEnt(new Still(f, 0.36)); f.x = x; f.y = y; f.onGround = y >= 0; f.plat = null; f.vx = f.vy = 0; if (face) f.facing = face;
    const p = f.pup; p.skins && (p.skins.length = 0); p.redraw = true; p.trailA.clear(); p.trailB.clear(); p.hist.length = 0; p.resetRoot = true; p.flash = 0.04; f.mxSwap = 0.08;
  }
  function edge(ctx, col, w, path) { ctx.strokeStyle = INK; ctx.lineWidth = w + 5; path(); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; path(); ctx.stroke(); }
  /** arrows running along: dx, dy is the way they point */
  function chevrons(ctx, x, y, dx, dy, n, t, col, z) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); ctx.lineCap = ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) { const u = ((t * 1.8 + i / n) % 1), q = (u - 0.5) * n * 20 * z; ctx.globalAlpha = sin(u * PI); edge(ctx, col, 5 * z, () => { ctx.beginPath(); ctx.moveTo(q - 7 * z, -11 * z); ctx.lineTo(q + 5 * z, 0); ctx.lineTo(q - 7 * z, 11 * z); }); } ctx.restore();
  }

  // =====================================================================
  // STORYBOARD: he draws it first
  // =====================================================================
  const SHOTS = [['jab', 1], ['spin', 1], ['hook', 1], ['a3', 1], ['a4', 1], ['axe', 1]];
  /** one panel: where he'll be, what he'll be doing, and when */
  class Panel {
    constructor(f, x, up, n, at, o) {
      Object.assign(this, { kind: 'fx', layer: 'back', owner: f, f, d: f.d, x, up, n, at, t: 0, dead: false, mb: 'board', hw: 84, hh: up ? 82 : 78, track: null }, o); this.y = up ? -218 : -76; this.dn = f.x > x ? -1 : 1;
      const p = (this.p = new SL.Puppet(f.def, 1)); this.pose = K[SHOTS[n % SHOTS.length][0]]; p.noSkins = true; p.snap(this.pose); this.put();
    }
    put() { const p = this.p; p.place(this.x - this.dn * 26, this.up ? this.y + 60 : 0, this.dn, true); p.resetRoot = true; SL.Puppet.prototype.update.call(p, 0); }
    update(dt, m) {
      this.t += dt; if (!live(m) || m.phase === 'ult' || (!this.gone && off(this))) { this.dead = true; return; } const left = this.at - this.t;
      if (this.gone) { this.gone += dt; if (this.gone > 0.3) this.dead = true; return; }
      if (this.track && left > 0.46) { const o = this.track; this.x = U.damp(this.x, wallX(m, o.x + o.vx * 0.12, 60), 7, dt); this.put(); }
    }
    draw(ctx) {
      const left = this.at - this.t, hot = left < 0.3, k = U.ease.outBack(U.clamp(this.t / 0.14, 0, 1)), g = this.gone ? this.gone / 0.3 : 0, w = this.hw * k * (1 + g * 0.25), h = this.hh * k * (1 - g * 0.9), col = hot ? HOT : COLD; if (h < 2) return;
      ctx.save(); ctx.translate(this.x, this.y); ctx.rotate((this.n % 2 ? 1 : -1) * 0.02 + (hot && !this.gone ? U.rand(-0.012, 0.012) : 0)); ctx.lineJoin = 'miter'; const box = () => { ctx.beginPath(); ctx.rect(-w, -h, w * 2, h * 2); };
      ctx.globalAlpha = (hot ? 0.94 : 0.8) * (1 - g); ctx.fillStyle = this.gone ? '#ffffff' : hot && Math.floor(left * 24) % 2 === 0 ? '#ffd3d8' : PAPER; box(); ctx.fill();
      if (!this.gone) { ctx.save(); box(); ctx.clip(); ctx.strokeStyle = 'rgba(28,27,31,0.16)'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + this.n; ctx.moveTo(cos(a) * 60, sin(a) * 60); ctx.lineTo(cos(a) * 190, sin(a) * 190); } ctx.stroke(); ctx.translate(-this.x, -this.y); ctx.globalAlpha = 0.35 + 0.6 * U.clamp(1 - left / 0.9, 0, 1); SL.drawSil(ctx, this.p.J, INK, 7, ctx.globalAlpha, false); ctx.restore(); }
      ctx.globalAlpha = 1 - g; edge(ctx, col, hot ? 6 : 4, box);
      if (!this.gone) { ctx.globalAlpha = 1; ctx.fillStyle = INK; ctx.fillRect(-w, -h, 34, 34); ctx.fillStyle = col; ctx.font = "italic 30px " + SL.UI.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(this.n + 1), -w + 16, -h + 19); ctx.fillStyle = col; ctx.globalAlpha = 0.9; ctx.fillRect(-w, h - 7, w * 2 * U.clamp(left / this.at, 0, 1), 7); }
      ctx.restore(); ctx.globalAlpha = 1;
    }
  }

  // =====================================================================
  // ASPECT RATIO: the picture gets narrower
  // =====================================================================
  /** two black walls, everywhere except gx either side of gw. e.t counts up to e.wait, and then they're shut */
  class Bars {
    constructor(f, gx, gw, wait) { Object.assign(this, { kind: 'fx', layer: 'back', owner: f, f, d: f.d, gx, gw, wait, t: 0, dead: false, mb: 'ratio' }); }
    update(dt, m) {
      const p0 = this.t; this.t += dt; const { f, gx, gw } = this, A = this.wait; if (!live(m) || m.phase === 'ult' || (this.t < A && off(this))) { this.dead = true; return; }
      if (p0 < A && this.t >= A) {
        const o = m.opp(f), W = m.arena.width + 800; for (const s of [-1, 1]) hit(f, { x: gx + s * (gw + W / 2), y: -400, hw: W / 2 - 8, hh: 420, life: 0.1, dmg: 24, kb: [430, -340], launch: true, heavy: true, guardBreak: true, kbDir: -s });
        m.cam.shake(16); m.hitstop = Math.max(m.hitstop, 0.04); Au().play('thunk', 1.2); Au().play('boom', 0.8); Au().play('clap', 1); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) FX.add({ type: 'pixel', x: gx + s * gw, y: -U.rand(0, 330), vx: -s * U.rand(60, 420), vy: U.rand(-160, 60), ay: 700, life: U.rand(0.3, 0.6), size: U.rand(4, 9), fill: i % 2 ? '#ffffff' : '#111114', add: false }); wave(m, gx, 12); if (Math.abs(o.x - gx) < gw) FX.ring(gx, -60, { r0: 20, r1: gw * 1.2, life: 0.25, color: '255,255,255', w: 6 });
      }
      if (this.t > A + 0.5) this.dead = true;
    }
    draw(ctx, m) {
      const { gx, gw, t } = this, A = this.wait, v = m.cam.view(), u = U.clamp(t / A, 0, 1), shut = t >= A, hot = u > 0.68, out = U.clamp((t - A - 0.24) / 0.26, 0, 1), k = shut ? 1 - out * out : 0.34 * U.ease.inOut(U.clamp(u / 0.8, 0, 1)) + 0.66 * Math.pow(U.clamp((t - A + 0.07) / 0.07, 0, 1), 2), col = hot && !shut ? HOT : COLD, top = v.y0 - 60, bot = v.y1 + 60;
      for (const s of [-1, 1]) {
        const e = gx + s * gw, far = s < 0 ? Math.min(v.x0 - 60, e - 200) : Math.max(v.x1 + 60, e + 200), x = U.lerp(far, e, k), x0 = Math.min(x, far), x1 = Math.max(x, far);
        if (!shut) { ctx.save(); ctx.globalAlpha = 0.1 + 0.2 * u; ctx.fillStyle = hot ? HOT : '#0e0e12'; ctx.fillRect(Math.min(e, x), top, Math.abs(e - x), bot - top); ctx.restore(); }
        ctx.fillStyle = '#0c0c10'; ctx.fillRect(x0, top, x1 - x0, bot - top); if (shut && out < 0.4) drawNoise(ctx, x0, top, x1 - x0, bot - top, 0.14);
        // half the sign on each: shut, you're standing in the middle of it
        ctx.save(); ctx.globalAlpha = shut ? 1 - out : 0.5; ctx.beginPath(); ctx.rect(x0, top, x1 - x0, bot - top); ctx.clip(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 12; ctx.translate(x - s * gw, -190); infPath(ctx, gw * 2.5, 0, TAU, 1.1); ctx.stroke(); ctx.restore();
        ctx.fillStyle = INK; ctx.fillRect(x - 7, top, 14, bot - top); ctx.fillStyle = shut ? '#ffffff' : col; ctx.fillRect(x - 3.5, top, 7, bot - top);
        if (!shut) { ctx.save(); ctx.lineCap = 'square'; for (const y of [-300, -4]) edge(ctx, col, 6, () => { const q = y < -10 ? 1 : -1; ctx.beginPath(); ctx.moveTo(e, y + q * 46); ctx.lineTo(e, y); ctx.lineTo(e - s * 40, y); }); ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 60; ctx.strokeStyle = col; ctx.globalAlpha = 0.8; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(e, -250); ctx.lineTo(e, -54); ctx.stroke(); ctx.restore(); chevrons(ctx, e + s * 72, -70, -s, 0, 3, t, col, 1.15); }
      }
      ctx.globalAlpha = 1;
    }
  }

  // =====================================================================
  // VERTICAL HOLD: it rolls
  // =====================================================================
  const LOW = [-56, 0], HIGH = [-272, -128];
  /** a band of nothing right across the picture: along the floor (jump), or at head height (don't) */
  class Band {
    constructor(f, low, wait) { Object.assign(this, { kind: 'fx', layer: 'front', owner: f, f, d: f.d, low, wait, t: 0, dead: false, mb: 'hold', y0: (low ? LOW : HIGH)[0], y1: (low ? LOW : HIGH)[1] }); }
    update(dt, m) {
      const p0 = this.t, f = this.f, A = this.wait; this.t += dt; if (!live(m) || m.phase === 'ult' || (this.t < A && off(this))) { this.dead = true; return; }
      if (p0 < A && this.t >= A) { const o = m.opp(f), W = m.arena.width; hit(f, { x: W / 2, y: (this.y0 + this.y1) / 2, hw: W, hh: (this.y1 - this.y0) / 2, life: 0.1, dmg: 21, kb: this.low ? [160, -560] : [260, 160], launch: this.low, heavy: true, guardBreak: true, stun: 0.45, kbDir: U.sign(o.x - f.x) || 1 }); m.cam.shake(9); Au().play('mxstatic', 0.8); Au().play('slice', 0.8); if (this.low) for (let i = 0; i < 16; i++) FX.dust(o.x + (i - 8) * 80, 0, 1); }
      if (this.t > A + 0.24) this.dead = true;
    }
    draw(ctx, m) {
      const t = this.t, A = this.wait, u = U.clamp(t / A, 0, 1), on = t >= A, hot = u > 0.62, cam = m.cam, a = cam.toScreen(0, this.y0).y, b = cam.toScreen(0, this.y1).y + (this.low ? 10 : 0), h = b - a, col = hot ? HOT : COLD, g = on ? 1 - U.clamp((t - A - 0.1) / 0.14, 0, 1) : 1; ctx.save(); cam.screen(ctx);
      if (on) {
        // that strip of the picture goes somewhere else
        const T = ctx.getTransform(), cv = ctx.canvas; if (g > 0.4) { try { ctx.drawImage(cv, T.e, T.f + a * T.d, 1280 * T.a, h * T.d, 54 * g, a, 1280, h); } catch (e) { /* off the edge of the picture */ } }
        drawNoise(ctx, 0, a, 1280, h, 0.8 * g); ctx.globalAlpha = g; for (const y of [a, b]) { ctx.fillStyle = INK; ctx.fillRect(0, y - 6, 1280, 12); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, y - 3, 1280, 6); }
      } else {
        const k = U.clamp(t / 0.12, 0, 1); drawNoise(ctx, 0, a, 1280, h, (0.1 + 0.16 * u) * k); ctx.globalAlpha = k * (0.1 + 0.2 * u); ctx.fillStyle = hot ? HOT : INK; ctx.fillRect(0, a, 1280, h);
        const mid = (a + b) / 2, q = h / 2 * (1 - 0.86 * (1 - u)); ctx.globalAlpha = 0.95 * k; for (const y of [a, b]) { ctx.fillStyle = INK; ctx.fillRect(0, y - 4, 1280, 8); ctx.fillStyle = col; ctx.fillRect(0, y - 2, 1280, 4); } ctx.fillStyle = col; ctx.globalAlpha = 0.4 * k; ctx.fillRect(0, mid - q, 1280, 2); ctx.fillRect(0, mid + q, 1280, 2);
        // up: jump it. Down: stay on the floor
        const px = cam.toScreen(m.opp(this.f).x, 0).x; ctx.globalAlpha = 1; for (const s of [-1, 1]) chevrons(ctx, px + s * 92, this.low ? a - 26 : b + 34, 0, this.low ? -1 : 1, 2, t, col, 1.05);
      } ctx.restore();
    }
  }

  // =====================================================================
  // PRIME TIME: televisions
  // =====================================================================
  /** a set, w by h, standing on (0, 0). scr(ctx, w, h) paints the screen, centred */
  function setArt(ctx, w, h, col, scr) {
    ctx.lineJoin = 'round'; const body = () => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-w / 2, -h, w, h, 9); else ctx.rect(-w / 2, -h, w, h); };
    const ant = () => { ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(-w * 0.26, -h - 34); ctx.moveTo(0, -h); ctx.lineTo(w * 0.22, -h - 40); }; ctx.lineCap = 'round'; edge(ctx, col, 3, ant); body(); ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#26262e'; ctx.fill();
    ctx.fillStyle = '#3c3c48'; ctx.fillRect(w * 0.29, -h + 9, w * 0.15, h - 18); ctx.fillStyle = '#e9e9f0'; for (const q of [0.28, 0.5]) { ctx.beginPath(); ctx.arc(w * 0.365, -h * (1 - q), w * 0.045, 0, TAU); ctx.fill(); } ctx.fillRect(w * 0.32, -h * 0.3, w * 0.09, 3); ctx.fillRect(w * 0.32, -h * 0.22, w * 0.09, 3);
    ctx.save(); ctx.translate(-w * 0.09, -h / 2); const sw = w * 0.7, sh = h - 18; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-sw / 2, -sh / 2, sw, sh, 9); else ctx.rect(-sw / 2, -sh / 2, sw, sh); ctx.fillStyle = '#d6d6de'; ctx.fill(); ctx.clip(); scr(ctx, sw, sh); ctx.restore();
  }
  class Telly {
    constructor(f, x, wait, o) { Object.assign(this, { kind: 'fx', layer: 'front', owner: f, f, d: f.d, x, wait, t: 0, dead: false, mb: 'sets', w: 104, h: 82, D: 0, arm: 0.62, L: 235, seed: Math.random() * 9 }, o); }
    update(dt, m) {
      const p0 = this.t, f = this.f, A = this.wait, o = m.opp(f); this.t += dt; const t = this.t, on = (x) => p0 < x && t >= x; if (!live(m) || m.phase === 'ult' || (this.d.off && t < A)) { this.dead = true; return; }
      const ok = m.t > (this.d.busy || 0), onHit = () => { this.d.busy = m.t + 0.75; };   // (one set at a time gets you)
      if (on(A)) { if (ok) hit(f, { onHit, x: this.x, y: -56, hw: 50, hh: 58, dmg: 21, kb: [220, -430], launch: true, heavy: true, kbDir: U.sign(o.x - this.x) || 1 }); m.cam.shake(8); FX.dust(this.x, 0, 8); FX.decal(this.x, 0, 70, 'crack', 5); FX.debris(this.x, 0, 5, '60,60,70'); wave(m, this.x, 9); Au().play('thunk', 0.9); Au().play('shatter', 0.5); }
      if (on(A + 0.2)) { this.D = U.sign(o.x - this.x) || 1; Au().play('mxblip', 0.7, 6); }
      if (on(A + this.arm)) { const D = this.D; if (ok) hit(f, { onHit, x: this.x + D * this.L / 2, y: -46, hw: this.L / 2, hh: 26, life: 0.09, dmg: 18, kb: [420, -180], stun: 0.45, heavy: true, kbDir: D }); Au().play('punch', 0.8); Au().play('whoosh', 0.6); m.cam.shake(4); puff(this.x + D * this.L, -46, 7, 320); }
      if (t > A + this.arm + 0.42) { this.dead = true; puff(this.x, -40, 14, 420); FX.debris(this.x, -30, 5, '60,60,70'); Au().play('crackle', 0.5); }
    }
    draw(ctx) {
      const { x, w, h, t, D } = this, A = this.wait, s = t - A;
      if (s < 0) {
        const u = t / A, hot = u > 0.66, col = hot ? HOT : COLD, k = U.clamp(t / 0.14, 0, 1); ctx.save(); ctx.globalAlpha = (0.08 + 0.2 * u) * k; ctx.fillStyle = col; ctx.fillRect(x - w / 2, -620, w, 620); ctx.globalAlpha = 0.45 * u; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, 5, w * (0.3 + 0.35 * u), 9 * (0.4 + 0.6 * u), 0, 0, TAU); ctx.fill(); ctx.globalAlpha = k; edge(ctx, col, 4, () => { ctx.beginPath(); for (const q of [-1, 1]) { ctx.moveTo(x + q * (w / 2 + 14 * (1 - u)), -26); ctx.lineTo(x + q * (w / 2 + 14 * (1 - u)), 2); ctx.lineTo(x + q * (w / 2 - 20), 2); } }); ctx.restore();
      }
      const fall = U.clamp((s + 0.09) / 0.09, 0, 1), y = s >= 0 ? 0 : -430 * (1 - fall * fall) - (1 - U.ease.outBack(U.clamp(t / 0.22, 0, 1))) * 80 + 4 * sin(t * 26 + this.seed) * (t > A * 0.6 && fall <= 0 ? 1 : 0), armed = s > this.arm - 0.3 && s < this.arm + 0.3, out = s < this.arm - 0.02 ? 0.14 * U.clamp((s - this.arm + 0.3) / 0.2, 0, 1) : s < this.arm + 0.14 ? 1 : Math.max(0, 1 - (s - this.arm - 0.14) / 0.16), hot = s > 0.2 && s < this.arm;
      if (out > 0.02 && D) this.reach(ctx, x + D * 20, -46, D, this.L * out, out > 0.5);
      ctx.save(); ctx.translate(x, y); if (s >= 0) { const q = Math.max(0, 1 - s * 5); ctx.scale(1 + 0.16 * q, 1 - 0.22 * q); } else ctx.rotate(0.05 * sin(t * 7 + this.seed)); if (hot) ctx.rotate(U.rand(-0.02, 0.02)); ctx.globalAlpha = s < 0 ? U.clamp(t / 0.12, 0, 1) : 1;
      setArt(ctx, w, h, hot ? HOT : COLD, (c, W, H) => { if (s < 0.2) { drawNoise(c, -W / 2, -H / 2, W, H, 1); inf(c, 0, 0, W * 0.3, 6, 0, '#0e0e12', false); } else { c.fillStyle = hot && Math.floor(t * 18) % 2 ? '#ffd3d8' : '#f4f4f7'; c.fillRect(-W / 2, -H / 2, W, H); inf(c, D * 6, 0, W * 0.32, 8, 0, '#0e0e12', false); } });
      ctx.restore(); if (armed && !hot && s < this.arm + 0.02) FX.sparks(x + D * 40, -46, 1, '255,255,255', D > 0 ? 0 : PI, 0.6, 300);
    }
    /** his arm, out of the front of it, longer than it should be, in as few drawings as he can get away with */
    reach(ctx, x, y, D, L, full) {
      ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; const n = 4, pts = []; for (let i = 0; i <= n; i++) pts.push([x + D * L * i / n, y + (i % n ? (i % 2 ? -1 : 1) * (full ? 4 : 2) : 0)]); const line = () => { ctx.beginPath(); pts.forEach((q) => ctx.lineTo(q[0], q[1])); }, e = pts[n], F = (r) => { ctx.beginPath(); ctx.arc(e[0], e[1], r, 0, TAU); };
      for (const [c, w, r] of [[INK, 25, 21], ['#ffffff', 19, 18], ['#0e0e12', 11, 13.5]]) { ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = w; line(); ctx.stroke(); F(r); ctx.fill(); } if (full) for (let i = 0; i < 2; i++) drawNoise(ctx, Math.min(x, e[0]) + Math.random() * L * 0.7, y - 15, 46, 30, 0.7); ctx.restore();
    }
  }

  // =====================================================================
  // INFINITE LOOP: one long piece of film
  // =====================================================================
  const reel = (ctx, x, y, R, a, col) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#17171c'; ctx.fill(); ctx.fillStyle = '#f2f2f6'; for (let i = 0; i < 5; i++) { const b = i * TAU / 5; ctx.beginPath(); ctx.arc(cos(b) * R * 0.58, sin(b) * R * 0.58, R * 0.21, 0, TAU); ctx.fill(); } ctx.beginPath(); ctx.arc(0, 0, R * 0.15, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 9; i++) { const b = i * TAU / 9; ctx.moveTo(cos(b) * R * 1.12, sin(b) * R * 1.12); ctx.lineTo(cos(b + 0.2) * R * 1.34, sin(b + 0.2) * R * 1.34); } ctx.stroke(); ctx.restore();
  };
  class Loop {
    constructor(f, x, n, per, dur) { Object.assign(this, { kind: 'fx', layer: 'back', owner: f, f, x, y: -152, W: 440, V: 0.92, n, per, dur, t: 0, dead: false, mb: 'loop', wait: 0.95, u: 0, cd: 0 }); }
    pt(a) { return { x: this.x + LX(a, this.W), y: this.y + LY(a, this.W) * this.V }; }
    ang(i) { return PI / 2 + (this.u + i / this.n) * TAU; }
    update(dt, m) {
      this.t += dt; const f = this.f, o = m.opp(f), s = this.t - this.wait; if (!live(m) || m.phase === 'ult' || f.hp <= 0) { this.dead = true; return; } if (s < 0) return; if (!this.on) { this.on = true; Au().play('whoosh', 1); Au().play('zip', 0.7); m.cam.shake(5); }
      this.u += dt / this.per * Math.min(1, s / 0.5); this.cd -= dt; if (s > this.dur) { this.dead = true; for (let i = 0; i < this.n; i++) { const p = this.pt(this.ang(i)); puff(p.x, p.y, 10, 340); } return; }
      if (this.cd <= 0 && s > 0.12) { const h = o.hurtbox(); for (let i = 0; i < this.n; i++) { const p = this.pt(this.ang(i)); if (Math.abs(p.x - h.x) < h.hw + 27 && Math.abs(p.y - h.y) < h.hh + 27) { const r = strike(f, o, { dmg: 17, kb: [250, -330], launch: true, noCombo: true, kbDir: U.sign(o.x - p.x) || 1, reel: true }, p.x); if (r) { this.cd = 0.75; puff(p.x, p.y, 8, 380); Au().play('slice', 0.7); } break; } } }
    }
    draw(ctx) {
      const { t, W, V } = this, s = t - this.wait, k = E(U.clamp(t / 0.7, 0, 1)), g = s > this.dur - 0.3 ? U.clamp((this.dur - s) / 0.3, 0, 1) : 1, hot = s < 0 && s > -0.32, col = hot ? HOT : COLD; ctx.save(); ctx.translate(this.x, this.y); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
      // the strip itself: thin, so you can see where it goes
      ctx.globalAlpha = (s < 0 ? 0.85 : 0.5) * g; const pa = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; infPath(ctx, W, PI / 2, PI / 2 + TAU * k, V); ctx.stroke(); }; pa(17, INK); pa(12, s < 0 ? '#33333d' : '#24242b'); ctx.setLineDash([11, 9]); ctx.lineDashOffset = -t * 130; pa(5, col); ctx.setLineDash([]); ctx.restore(); ctx.globalAlpha = 1;
      for (let i = 0; i < this.n; i++) {
        const a = this.ang(i); if (s >= 0) { ctx.save(); ctx.translate(this.x, this.y); ctx.lineCap = 'round'; for (let j = 6; j > 0; j--) { ctx.globalAlpha = 0.13 * (7 - j) * g; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 34 * (1 - j / 8); infPath(ctx, W, a - j * 0.07, a - j * 0.07 + 0.08, V); ctx.stroke(); } ctx.restore(); }
        const p = this.pt(a); ctx.globalAlpha = g * U.clamp(t / 0.4, 0, 1); reel(ctx, p.x, p.y, 27 * (s < 0 ? U.ease.outBack(U.clamp((t - 0.25) / 0.3, 0, 1)) : 1) + 0.1, t * 9 + i, s < 0 ? col : '#ffffff'); ctx.globalAlpha = 1;
      }
    }
  }

  // =====================================================================
  // RERUN: you, a second ago
  // =====================================================================
  class Rerun {
    constructor(D, lag, life) { Object.assign(this, { kind: 'fx', layer: 'front', owner: D.b, f: D.b, D, lag, life, t: 0, dead: false, mb: 'rerun', k: 0, q: null }); }
    update(dt, m) {
      this.t += dt; const { D, f } = this, o = D.p; if (!live(m) || f.hp <= 0) { this.dead = true; return; } if (m.phase === 'ult') { this.dead = true; return; } this.q = D.past(this.lag); if (this.t > this.life || this.over) { this.k -= dt * 4; if (this.k <= 0) this.dead = true; return; }
      this.k = Math.min(1, this.k + dt * 1.6); const q = this.q; if (this.k < 1 || !q || o.isHit() || o.inv > 0) return; if (Math.abs(q.x - o.x) < 32 && Math.abs(q.y - o.y) < 74) { const r = strike(f, o, { dmg: 15, kb: [300, -300], launch: true, noCombo: true, kbDir: U.sign(o.x - q.x) || -o.facing, rerun: true }, q.x); if (r) { this.over = true; puff(q.x, q.y - 60, 22, 520); fuzz(m, 0.3, 0.3); Au().play('mxstatic', 0.9); } }
    }
    draw(ctx) {
      const q = this.q; if (!q || this.k <= 0) return; const w = this.D.p.pup.style.width || 6, a = this.k, ok = a >= 1, col = ok ? HOT : COLD, J = q.J; ctx.save(); SL.drawSil(ctx, J, INK, w + 11, a, false); SL.drawSil(ctx, J, col, w + 7, a, false); SL.drawSil(ctx, J, '#f4f4f7', w + 1, a, false);
      const x0 = Math.min(J.hF.x, J.hB.x, J.fF.x, J.fB.x, J.head.x) - 10, x1 = Math.max(J.hF.x, J.hB.x, J.fF.x, J.fB.x, J.head.x) + 10, y0 = J.head.y - 12, y1 = Math.max(J.fF.y, J.fB.y); for (let i = 0; i < 3; i++) drawNoise(ctx, x0, U.lerp(y0, y1, Math.random()), x1 - x0, U.rand(4, 10), 0.75 * a);
      ctx.globalAlpha = a; inf(ctx, J.head.x, J.head.y, 8, 2.4, 0, '#0e0e12', false); ctx.fillStyle = col; ctx.translate(J.head.x, J.head.y - 34); ctx.beginPath(); for (const d of [0, 13]) { ctx.moveTo(6 - d, -8); ctx.lineTo(-6 - d, 0); ctx.lineTo(6 - d, 8); } ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fill(); ctx.restore();
    }
  }
  /** static, running along the floor away from him: jump it */
  class Hiss {
    constructor(f, x, D, reach) { Object.assign(this, { kind: 'fx', layer: 'front', owner: f, f, x, x0: x, y: 0, D, reach, t: 0, dead: false, mb: 'hiss' }); this.hb = hit(f, { attach: this, flip: false, ox: 0, oy: -26, hw: 24, hh: 27, life: 2, dmg: 15, kb: [170, -420], launch: true, kbDir: D }); }
    update(dt, m) { this.t += dt; this.x += this.D * 640 * dt; if (!live(m) || Math.abs(this.x - this.x0) > this.reach || this.x < 0 || this.x > m.arena.width) { this.dead = true; this.hb.dead = true; } else if (Math.random() < dt * 50) puff(this.x, -10, 1, 160); }
    draw(ctx) { const k = U.clamp(this.t / 0.06, 0, 1) * U.clamp((this.reach - Math.abs(this.x - this.x0)) / 70, 0, 1), h = 54 * k, w = 26; if (h < 3) return; for (let i = 0; i < 4; i++) { const q = h * (1 - i * 0.22), x = this.x - this.D * i * 19; ctx.globalAlpha = 1 - i * 0.22; ctx.fillStyle = INK; ctx.fillRect(x - w / 2 - 4, -q - 4, w + 8, q + 6); ctx.fillStyle = '#fff'; ctx.fillRect(x - w / 2 - 1.5, -q - 1.5, w + 3, q + 3); drawNoise(ctx, x - w / 2, -q, w, q, 1); } ctx.globalAlpha = 1; }
  }

  // ---------------- icons ----------------
  const IC = {
    board(c, s) { c.lineWidth = 0.06 * s; c.strokeRect(-0.42 * s, -0.4 * s, 0.36 * s, 0.36 * s); c.strokeRect(0.06 * s, -0.4 * s, 0.36 * s, 0.36 * s); c.fillRect(-0.42 * s, 0.06 * s, 0.36 * s, 0.36 * s); c.beginPath(); c.moveTo(0.08 * s, 0.24 * s); c.lineTo(0.4 * s, 0.24 * s); c.moveTo(0.28 * s, 0.1 * s); c.lineTo(0.42 * s, 0.24 * s); c.lineTo(0.28 * s, 0.38 * s); c.stroke(); },
    ratio(c, s) { c.fillRect(-0.46 * s, -0.4 * s, 0.26 * s, 0.8 * s); c.fillRect(0.2 * s, -0.4 * s, 0.26 * s, 0.8 * s); c.lineWidth = 0.05 * s; c.setLineDash([0.08 * s, 0.07 * s]); c.strokeRect(-0.13 * s, -0.4 * s, 0.26 * s, 0.8 * s); c.setLineDash([]); },
    hold(c, s) { c.lineWidth = 0.06 * s; c.strokeRect(-0.42 * s, -0.34 * s, 0.84 * s, 0.68 * s); c.fillRect(-0.42 * s, 0.1 * s, 0.84 * s, 0.13 * s); c.fillRect(-0.42 * s, -0.2 * s, 0.84 * s, 0.07 * s); },
    sets(c, s) { c.lineWidth = 0.06 * s; c.strokeRect(-0.4 * s, -0.16 * s, 0.62 * s, 0.5 * s); c.beginPath(); c.moveTo(-0.09 * s, -0.16 * s); c.lineTo(-0.26 * s, -0.42 * s); c.moveTo(-0.09 * s, -0.16 * s); c.lineTo(0.08 * s, -0.42 * s); c.stroke(); c.fillRect(-0.1 * s, 0.03 * s, 0.38 * s, 0.11 * s); c.beginPath(); c.arc(0.32 * s, 0.085 * s, 0.11 * s, 0, TAU); c.fill(); },
    loop(c, s) { c.lineWidth = 0.09 * s; infPath(c, 0.42 * s, 0, TAU, 1.15); c.stroke(); for (const x of [-0.26, 0.26]) { c.beginPath(); c.arc(x * s, -0.16 * s, 0.1 * s, 0, TAU); c.fill(); } },
    off(c, s) { c.lineWidth = 0.09 * s; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0.04 * s, 0.3 * s, -PI / 2 + 0.7, PI * 1.5 - 0.7); c.stroke(); c.beginPath(); c.moveTo(0, -0.4 * s); c.lineTo(0, 0); c.stroke(); },
  };

  // =====================================================================
  // THE MOVES
  // =====================================================================
  const abilities = [
    {
      id: 'mbBoard', name: 'Storyboard', cd: 5.4, icon: IC.board, desc: 'He draws where he\'s going to hit you, numbers it, and then does it, in that order.', ai: { range: [0, 900], w: 1.3 }, warn: { t: 0.7, range: 700 },
      start(f, m) {
        const d = f.d, o = f.opp, S = stage(f), n = 2 + S, q = Math.random() < 0.5 ? -1 : 1, off = [0, q * 185, -q * 175, q * 345]; f.vx = 0; d.F = []; d.i = 0; d.n = n; d.gap = [0.3, 0.26, 0.23][S - 1]; d.T = 0.1 + n * 0.12 + 0.4; d.q = []; Au().play('mxblip', 1, 3);
        for (let i = 0; i < n; i++) { const last = i === n - 1; d.q.push({ at: 0.1 + i * 0.12, last, up: S > 1 && i % 2 === 1 && !last, off: last ? 0 : off[i], x0: o.x }); }
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp; if (d.off) return true; while (d.q.length && t >= d.q[0].at) { const q = d.q.shift(), i = d.F.length; d.F.push(m.addEnt(new Panel(f, wallX(m, q.last ? o.x : q.x0 + q.off, 64), q.up, i, d.T + i * d.gap - q.at, { track: q.last ? o : null }))); Au().play('tick', 0.9); Au().play('mxblip', 0.8, 3 + i * 3); }
        if (t < d.T - 0.03) { f.face(); f.pose(K.view, 999); return false; }
        if (d.i < d.n) {
          f.inv = Math.max(f.inv, 0.08); f.grav = 0; f.vx = f.vy = 0; const e = d.F[d.i]; if (t < d.T + d.i * d.gap) return false; const i = d.i++, last = i === d.n - 1, D = e.dn, x = e.x - D * 26, y = e.up ? e.y + 60 : 0, px = f.x, py = f.y;
          skipTo(f, wallX(m, x, 30), y, D); f.pup.snap(e.pose); d.hold = e.pose; e.gone = 0.01; hit(f, { x: e.x, y: e.y, hw: e.hw - 4, hh: e.hh - 2, life: 0.07, dmg: (last ? 24 : 15) * (d.got ? 0.5 : 1), onHit() { d.got = true; }, kb: last ? [420, -620] : [150, -260], launch: last || e.up, heavy: true, guardBreak: last, noCombo: !last && i > 0, stun: 0.4, kbDir: D });
          // the cut from the last panel to this one
          m.addEnt(new Prop((c, p) => { const u = p.t / 0.18; if (u >= 1) return; c.save(); c.lineCap = 'round'; for (const [cc, w] of [[INK, 17], ['#ffffff', 10]]) { c.strokeStyle = cc; c.lineWidth = w * (1 - u); c.beginPath(); c.moveTo(U.lerp(px, x, u), U.lerp(py, y, u) - 62); c.lineTo(x, y - 62); c.stroke(); } c.restore(); }, (p) => { if (p.t > 0.18) p.dead = true; }));
          puff(e.x, e.y, last ? 24 : 12, last ? 700 : 420); m.cam.shake(last ? 13 : 6); Au().play('mxcut', 1, i); Au().play(last ? 'heavy' : 'slash', last ? 1 : 0.7); if (last) { d.end = t; FX.ring(e.x, e.y, { r0: 20, r1: 210, life: 0.3, color: '255,255,255', w: 11 }); wave(m, e.x, 14); } return false;
        }
        f.grav = 1; const s = t - d.end; f.pose(s < 0.24 ? d.hold : K.spent, 999); f.vx = 0; return s > [0.72, 0.64, 0.56][stage(f) - 1];
      },
      cancel(f) { f.grav = 1; f.d.off = true; },
    },
    {
      id: 'mbRatio', name: 'Aspect Ratio', cd: 9.5, icon: IC.ratio, desc: 'The sides of the picture come in. There\'s only room for you in the middle.', ai: { range: [0, 1200], w: 1, cond: (f) => !running(f.m, 'loop') && !running(f.m, 'sets') }, warn: { t: 1, range: 1400 },
      start(f, m) { const d = f.d, S = stage(f); f.vx = 0; d.R = []; d.n = S; d.next = 0.12; d.gw = [132, 122, 112][S - 1]; d.gx = f.opp.x; d.last = 0; Au().play('charge', 0.7); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width; if (d.off) return true; f.vx = 0;
        if (d.R.length < d.n && t >= d.next) { const i = d.R.length, tell = [1.08, 0.94, 0.86][i] - 0.03 * (stage(f) - 1), g = d.gw + 30; let s = Math.random() < 0.5 ? -1 : 1, off = U.rand(210, 330), x = o.x + s * off; if (x < g || x > W - g) x = o.x - s * off; d.gx = U.clamp(x, g, W - g); d.R.push(m.addEnt(new Bars(f, d.gx, d.gw, tell))); d.shut = t + tell; d.next = d.shut + 0.2; Au().play('zip', 0.6); Au().play('mxblip', 0.8, 8 - i); }
        const c = t >= d.shut ? K.clap : t > d.shut - 0.09 ? K.clap : K.clapW; f.pose(d.R.length === d.n && t > d.shut + 0.35 ? K.spent : c, 999); if (o.x !== f.x) f.face(); return d.R.length === d.n && t > d.shut + 0.86;
      },
      cancel(f) { f.d.off = true; },
    },
    {
      id: 'mbHold', name: 'Vertical Hold', cd: 9, icon: IC.hold, desc: 'He lets the picture roll. Jump the bar along the floor. Don\'t jump the one that isn\'t.', ai: { range: [0, 1200], w: 1, cond: (f) => !running(f.m, 'loop') }, warn: { t: 0.8, range: 1400, jump: true },
      start(f) { const d = f.d, S = stage(f); f.vx = 0; d.H = []; let at = 0.9, low = Math.random() < 0.6, run = 0; for (let i = 0; i < 2 + S; i++) { d.H.push({ at, low }); at += low ? 0.86 : [0.62, 0.56, 0.5][S - 1]; run++; if (run > 1 || Math.random() < 0.68) { low = !low; run = 0; } } d.end = d.H[d.H.length - 1].at; Au().play('mxstatic', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, L = 0.66; if (d.off) return true; f.vx = 0; f.face(); for (const q of d.H) if (!q.up && t >= q.at - L) { q.up = true; m.addEnt(new Band(f, q.low, L)); Au().play('mxblip', 0.9, q.low ? 2 : 11); } const n = d.H.filter((q) => t > q.at - 0.08).length; f.pose(t > d.end + 0.3 ? K.spent : n % 2 ? K.dial2 : K.dial, 999); return t > d.end + 0.82;
      },
      cancel(f) { f.d.off = true; },
    },
    {
      id: 'mbSets', name: 'Prime Time', cd: 8.5, icon: IC.sets, desc: 'Televisions, from a great height. Then he reaches out of them.', ai: { range: [0, 1300], w: 1.3, setup: true }, warn: { t: 0.7, range: 1400 },
      start(f) { const d = f.d; f.vx = 0; d.n = [3, 4, 6][stage(f) - 1]; d.i = 0; d.s = Math.random() < 0.5 ? -1 : 1; Au().play('charge', 0.8); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, G = [0.26, 0.2, 0.17][stage(f) - 1]; f.vx = 0; f.face(); while (d.i < d.n && t > 0.24 + d.i * G) { const i = d.i++, on = i % 3 === 0; m.addEnt(new Telly(f, wallX(m, on ? o.x + o.vx * 0.32 : o.x + d.s * (i % 2 ? 1 : -1) * U.rand(130, 360), 60), 0.82)); if (on) Au().play('ching', 0.4); Au().play('mxblip', 0.5, i * 2); }
        f.pose(t < 0.24 + 0.8 ? K.pullW : K.pull, 999); if (f.at(1.04)) { m.cam.shake(5); Au().play('snap', 1); } return t > 1.34;
      },
      cancel(f) { f.d.off = true; },
    },
    {
      id: 'mbLoop', name: 'Infinite Loop', cd: 13, icon: IC.loop, desc: 'One piece of film, both ends joined, and you in it.', ai: { range: [0, 1000], w: 1, setup: true, cond: (f) => !running(f.m, 'loop') && !running(f.m, 'ratio') }, warn: { t: 0.9, range: 1100 },
      start(f, m) { f.vx = 0; const S = stage(f), o = f.opp; f.d.film = m.addEnt(new Loop(f, wallX(m, (f.x + o.x * 2) / 3, 470), 1 + S, [3, 2.7, 2.5][S - 1], [5.4, 6, 6.6][S - 1])); Au().play('charge', 0.7); Au().play('tick', 1); },
      update(f, t, dt) { f.vx = 0; f.face(); f.pose(t < 0.82 ? K.lotus : K.nova, 999); if (t < 0.82) { f.grav = 0; f.onGround = false; f.plat = null; f.vy = 0; f.y = -46 * U.ease.inOut(U.clamp(t / 0.3, 0, 1)) + sin(t * 7) * 3; } else f.grav = 1; if (f.at(0.95)) Au().play('snap', 1.1); return t > 1.12; },
      cancel(f) { f.grav = 1; if (f.st < 0.9 && f.d.film) f.d.film.dead = true; },
    },
  ];

  // ---------------- the string: a fist that skips the way there, a heel, him from both sides, and the floor ----------------
  const combo = [
    { dur: 0.36, cancel: 0.21, lunge: 230, keys: [[0, K.jabW], [0.13, K.jabW], [0.14, K.jab], [0.26, K.jab], [0.36, K.idle]], hits: [{ t: 0.135, life: 0.06, ox: 68, oy: -80, hw: 56, hh: 34, dmg: 11, kb: [210, -20], stun: 0.36, clash: false }], trail: 'handF', trailT: [0.12, 0.2], fx(f) { if (f.at(0.135)) { const J = f.pup.J; FX.ring(f.x + f.facing * 92, f.y - 80, { r0: 6, r1: 60, life: 0.18, color: '255,255,255', w: 6, flat: 1.6 }); puff(J.hF.x, J.hF.y, 4, 240); } } },
    { dur: 0.4, cancel: 0.25, lunge: 230, keys: [[0, K.spinW], [0.13, K.spinW], [0.145, K.spin], [0.3, K.spin], [0.4, K.idle]], hits: [{ t: 0.14, life: 0.06, ox: 68, oy: -76, hw: 58, hh: 38, dmg: 12, kb: [180, -30], stun: 0.42, clash: false }], trail: 'footF', trailT: [0.12, 0.24], fx(f) { if (f.at(0.14)) FX.slash(f.x + f.facing * 14, f.y - 74, { r: 92, a0: -0.9, a1: 0.7, dir: f.facing, color: '255,255,255', w: 20, life: 0.16 }); } },
    {
      dur: 0.5, cancel: 0.34, lunge: 80, keys: [[0, K.w3], [0.17, K.w3], [0.185, K.a3], [0.36, K.a3], [0.5, K.idle]], hits: [{ t: 0.18, life: 0.07, ox: 60, oy: -62, hw: 78, hh: 54, dmg: 15, kb: [40, -40], stun: 0.5, heavy: true, clash: false }], trail: 'hands', trailT: [0.14, 0.26],
      fx(f) { const o = f.opp, m = f.m; if (f.at(0.03) && Math.abs(o.x - f.x) < 230 && o.hp > 0) { const D = U.sign(o.x - f.x) || f.facing; m.addEnt(new Cast(f.def, K.a3, U.clamp(o.x + D * 62, 30, m.arena.width - 30), f.y, -D, { from: K.w3, life: 0.4 })); Au().play('mxcut', 0.7, 3); } if (f.at(0.18)) { puff(f.x + f.facing * 60, f.y - 50, 8, 300); m.cam.shake(4); } },
    },
    { dur: 0.92, cancel: 0.8, lunge: 70, keys: [[0, K.slamW], [0.3, K.slamW], [0.32, K.slam], [0.66, K.slam], [0.92, K.idle]], hits: [{ t: 0.32, life: 0.08, ox: 48, oy: -60, hw: 70, hh: 78, dmg: 20, kb: [260, -760], launch: true, heavy: true, guardBreak: true, clash: false }], trail: 'hands', trailT: [0.27, 0.4], fx(f) { const m = f.m; if (f.at(0.03)) { const J = f.pup.J; FX.ring(J.hF.x, J.hF.y, { r0: 64, r1: 8, life: 0.24, color: '255,61,85', w: 4 }); Au().play('mxblip', 0.8, 9); } if (f.at(0.32)) { const x = f.x + f.facing * 40; for (const D of stage(f) > 1 ? [-1, 1] : [f.facing]) m.addEnt(new Hiss(f, x + D * 30, D, 260 + 70 * stage(f))); FX.decal(x, 0, 110, 'crack', 6); m.cam.shake(10); wave(m, x, 14); Au().play('boom', 0.7); Au().play('mxstatic', 0.6); } } },
  ];
  const air = {
    dur: 0.52, cancel: 0.4, grav: 1.5, keys: [[0, K.axeW], [0.13, K.axeW], [0.145, K.axe], [0.52, K.axe]], hits: [{ t: 0.14, life: 0.22, ox: 16, oy: -24, hw: 54, hh: 60, dmg: 20, kb: [220, -360], launch: true, heavy: true, clash: false }], trail: 'footF', trailT: [0.1, 0.4],
    fx(f) { if (f.at(0.14)) { f.vy = Math.max(f.vy, 780); f.m.addEnt(new Still(f, 0.25)); FX.ring(f.x, f.y - 20, { r0: 10, r1: 86, life: 0.2, color: '255,255,255', w: 6, flat: 0.4 }); } },
  };

  // =====================================================================
  // SIGN-OFF: he switches you off
  // =====================================================================
  const HITS = [1.14, 1.36, 1.56, 1.74, 1.9, 2.04, 2.17, 2.29], FACE = 2.44, BACK = 3.02, COLS = 5, ROWS = 3, PICK = [6, 8, 1, 13, 5, 9, 11, 3], BLOWS = ['jab', 'spin', 'a3', 'hook', 'a4', 'slam', 'jab', 'spin'];
  const cell = (i) => { const c = i % COLS, r = Math.floor(i / COLS); return { x: 640 + (c - 2) * 246, y: 360 + (r - 1) * 226, w: 206, h: 178 }; };
  /** the picture as it was, squeezed to w by h of itself */
  function shot(ctx, d) { if (d.shot) return; const T = ctx.getTransform(), c = (d.shot = document.createElement('canvas')); c.width = Math.max(1, Math.round(1280 * T.a)); c.height = Math.max(1, Math.round(720 * T.d)); try { c.getContext('2d').drawImage(ctx.canvas, -T.e, -T.f); } catch (e) { /* nothing to show */ } }
  function drawOff(ctx, c, m) {
    const d = c.d, t = c.t; if (t < 0.56 || t > BACK + 1.1) return; ctx.save(); m.cam.screen(ctx);
    if (t >= BACK + 0.2) {
      // the glass, where he came through it
      const a = 1 - U.clamp((t - BACK - 0.45) / 0.5, 0, 1); if (a > 0 && d.glass) { ctx.globalAlpha = a; ctx.lineCap = ctx.lineJoin = 'round'; for (const [cc, w] of [['rgba(28,27,31,0.85)', 7], ['#ffffff', 3]]) { ctx.strokeStyle = cc; ctx.lineWidth = w; ctx.beginPath(); for (const L of d.glass) L.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke(); } } ctx.restore(); return;
    }
    if (t < 0.92) {
      shot(ctx, d); ctx.fillStyle = '#060608'; ctx.fillRect(0, 0, 1280, 720); const a = U.clamp((t - 0.56) / 0.13, 0, 1), b = U.clamp((t - 0.7) / 0.12, 0, 1), w = 1280 * (1 - b * 0.992), h = Math.max(5, 720 * (1 - a) * (1 - a)); ctx.drawImage(d.shot, 640 - w / 2, 360 - h / 2, w, h); ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.fillRect(640 - w / 2, 360 - h / 2, w, h); const g = 1 - U.clamp((t - 0.82) / 0.1, 0, 1); ctx.globalAlpha = g * a; ctx.beginPath(); ctx.arc(640, 360, 16 * b, 0, TAU); ctx.fill(); ctx.restore(); return;
    }
    if (t >= BACK) { const u = U.clamp((t - BACK) / 0.2, 0, 1), w = 1280 * U.clamp(u / 0.4, 0, 1), h = u < 0.4 ? 6 : 720 * U.ease.out((u - 0.4) / 0.6), x0 = 640 - w / 2, y0 = 360 - h / 2; ctx.fillStyle = '#060608'; ctx.fillRect(0, 0, 1280, y0); ctx.fillRect(0, y0 + h, 1280, 720 - y0 - h); ctx.fillRect(0, y0, x0, h); ctx.fillRect(x0 + w, y0, 1280 - x0 - w, h); ctx.globalAlpha = 1 - u * 0.8; ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, y0, w, h); ctx.restore(); return; }
    // a wall of sets, and you're on all of them
    ctx.fillStyle = '#0a0a0e'; ctx.fillRect(0, 0, 1280, 720); drawNoise(ctx, 0, 0, 1280, 720, 0.07); const V = d.V, z = 1 + 0.05 * U.clamp((t - 0.92) / 1.5, 0, 1) + 0.03 * (d.kick || 0); ctx.translate(640 + U.rand(-7, 7) * (d.kick || 0), 360 + U.rand(-5, 5) * (d.kick || 0)); ctx.scale(z, z); ctx.translate(-640, -360); const all = t >= FACE;
    for (let i = 0; i < COLS * ROWS; i++) {
      const q = cell(i), on = t - 0.92 - ((i * 7) % 15) * 0.013; if (on < 0) continue; const hitN = PICK.indexOf(i), n = d.n - 1, here = !all && hitN >= 0 && hitN === n, dead = !here && hitN >= 0 && hitN < n; ctx.save(); ctx.translate(q.x, q.y); ctx.lineJoin = 'round'; const w = q.w, h = q.h * U.clamp(on / 0.06, 0.03, 1), rr = (g) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-w / 2 - g, -h / 2 - g, w + g * 2, h + g * 2, 12 + g); else ctx.rect(-w / 2 - g, -h / 2 - g, w + g * 2, h + g * 2); };
      rr(13); ctx.fillStyle = here ? '#ffffff' : '#34343f'; ctx.fill(); rr(8); ctx.fillStyle = '#1b1b22'; ctx.fill(); rr(0); ctx.fillStyle = all || dead ? '#121217' : here ? '#ffffff' : ['#d9d6cf', '#cfcfd8', '#e4e1da'][i % 3]; ctx.fill(); ctx.clip();
      if (all) { ctx.translate(-q.x, -q.y); ctx.lineCap = 'round'; const b = 1 - 0.94 * Math.max(0, 1 - Math.abs(t - FACE - 0.34) / 0.05); ctx.save(); ctx.translate(640, 360); ctx.scale(1, b); for (const [cc, lw] of [['rgba(255,255,255,0.22)', 128], ['#ffffff', 74]]) { ctx.strokeStyle = cc; ctx.lineWidth = lw; infPath(ctx, 520, 0, TAU, 1.15); ctx.stroke(); } const a = -t * 5; ctx.fillStyle = HOT; ctx.beginPath(); ctx.arc(LX(a, 520), LY(a, 520) * 1.15, 30, 0, TAU); ctx.fill(); ctx.restore(); ctx.translate(q.x, q.y); } else if (dead) inf(ctx, 0, 0, 54, 13, 0, '#ffffff', false); else {
        ctx.strokeStyle = 'rgba(28,27,31,0.2)'; ctx.lineWidth = 4; ctx.beginPath(); for (let j = 0; j < 7; j++) { const y = -70 + j * 23, x = ((j * 97 + t * 1500 + i * 31) % 420) - 210; ctx.moveTo(x, y); ctx.lineTo(x + 90, y); } ctx.stroke(); const fl = i % 2 ? -1 : 1; ctx.save(); ctx.scale(fl, 1); ctx.translate((here ? 30 : 0) + U.rand(-6, 6) * V.sh, 74 + U.rand(-4, 4) * V.sh); V.p.draw(ctx); ctx.restore(); if (here) { ctx.save(); ctx.scale(fl, 1); ctx.translate(-52, 74); SL.drawSil(ctx, d.H.p.J, '#ffffff', 16, 1, false); d.H.p.draw(ctx); ctx.restore(); }
      }
      drawNoise(ctx, -w / 2, -h / 2, w, h, on < 0.12 ? 0.9 : dead || all ? 0.12 : 0.1 + 0.4 * V.sh * (here ? 1 : 0.4)); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w * 0.1, -h / 2); ctx.lineTo(-w * 0.25, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
  const ultimate = {
    name: 'Sign-Off', kanji: '終映', icon: IC.off, desc: 'He takes hold of the picture and switches it off. In the dark there\'s a wall of televisions with you on every one of them, and he goes from set to set. Then they\'re all him.',
    start(c, m) {
      const f = c.f, o = c.o, D = U.sign(o.x - f.x) || f.facing, d = (c.d = { D, n: 0, kick: 0, glass: null }), mk = (def, z, pose, dir) => { const p = new SL.Puppet(def, z); p.noSkins = true; p.snap(pose); p.place(0, 0, dir, true); p.resetRoot = true; SL.Puppet.prototype.update.call(p, 0); return p; };
      o.setState('ultVictim', true); o.vx = o.vy = 0; d.V = { p: mk(o.def, 1.18, PO.hurt, -1), sh: 0 }; d.H = { p: mk(f.def, 1.18, K.jab, 1) }; m.gradeT.dark = 0.45; Au().play('charge', 0.9); m.addEnt(new Static(m, 99, 0, () => (m.cine === c && c.t < 0.56 ? c.t * 0.35 : -1))); m.addEnt(new Prop((ctx) => drawOff(ctx, c, m), (p) => { if (m.cine !== c) p.dead = true; }));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.D, on = (x) => t - dt < x && t >= x, V = d.V; f.vx = f.vy = 0; if (f.y < 0) f.y = Math.min(0, f.y + 1400 * dt); f.onGround = f.y >= 0; f.facing = D; d.kick = Math.max(0, d.kick - dt * 6); V.sh = Math.max(0, V.sh - dt * 5);
      if (t < 0.56) { f.pose(t < 0.3 ? K.pullW : K.dial, 999); o.pup.set(PO.hurt, 10); if (on(0.3)) { Au().play('click', 1.3); const J = f.pup.J; FX.ring(J.hF.x, J.hF.y, { r0: 4, r1: 80, life: 0.2, color: '255,255,255', w: 7 }); } m.focus = { x: f.x + D * 40, y: -118, z: 1.5, k: 6 }; return false; }
      if (on(0.56)) { Au().play('mxcut', 1.3, 0); Au().play('timestop', 0.6); m.gradeT.dark = 0; }
      if (t < BACK) {
        V.p.update(dt); d.H.p.update(dt); if (on(0.92)) Au().play('mxstatic', 0.7);
        if (d.n < HITS.length && t >= HITS[d.n]) { const n = d.n++; d.H.p.snap(K[BLOWS[n]]); d.H.p.place(0, 0, 1, true); SL.Puppet.prototype.update.call(d.H.p, 0); V.p.set(n % 2 ? PO.hurt2 : PO.hurt, 60); V.p.flash = 0.05; V.sh = 1; d.kick = 1; m.ultHit(c, 11, { stop: 0.02, shake: 5, sfx: n % 2 ? 'punch' : 'heavy' }); Au().play('mxblip', 1, n * 3); }
        if (on(FACE)) { Au().play('mxstatic', 1.2); Au().play('boom', 0.7); d.kick = 1.6; } if (on(FACE + 0.3)) Au().play('click', 1);
        o.y = U.damp(o.y, -120, 9, dt); o.pup.set(PO.launched, 14); f.x = wallX(m, o.x - D * 86, 60); f.pose(K.jabW, 999); m.focus = { x: o.x, y: -180, z: 1.02, k: 12 }; return false;
      }
      if (!d.go) {
        d.go = t; f.x = wallX(m, o.x - D * 70, 60); f.y = 0; f.pup.snap(K.jab); f.pup.resetRoot = true; const r = U.rng(5); d.glass = []; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + r() * 0.3, L = [[640, 340]]; let x = 640, y = 340, b = a; for (let j = 0; j < 6; j++) { b = a + (r() - 0.5) * 0.7; const q = 50 + r() * 90; x += cos(b) * q; y += sin(b) * q; L.push([x, y]); } d.glass.push(L); if (i % 2) d.glass.push([L[2], [L[2][0] + (r() - 0.5) * 150, L[2][1] + (r() - 0.5) * 150]]); }
        Au().play('mxcut', 1.2, 4); Au().play('charge', 0.5);
      }
      const s = t - d.go; m.focus = { x: o.x + D * 40, y: -160, z: 1.02, k: 9 }; if (s < 0.2) { f.pose(K.jab, 999); return false; }
      if (!d.end) { d.end = true; const cc = o.center(); m.impact(cc.x, cc.y, 0.12); m.cam.shake(18); puff(cc.x, cc.y, 44, 1100); FX.ring(cc.x, cc.y, { r0: 20, r1: 380, life: 0.45, color: '255,255,255', w: 18 }); Au().play('shatter', 1.4); Au().play('boom', 1.2); m.ultFinish(c, 124, D * 900, -700); }
      f.pose(s < 0.75 ? K.jab : K.idle, 999); return s > 1.2;
    },
  };

  // =====================================================================
  // THE LOOK OF HIM, AND THE MAN HIMSELF
  // =====================================================================
  const decor = Object.assign({}, KIT.decor, {
    /** the film comes off his back once he stops hiding */
    back(ctx, pup, J, alpha) {
      const n = (pup.fx && pup.fx.film) || 0; if (n > 0.02 && !(pup.flash > 0)) {
        const s = J.s, t = pup.t || 0, w = (34 + 40 * n) * s, x = (J.neck.x * 2 + J.hip.x) / 3 - (J.facing || 1) * 6 * s, y = (J.neck.y * 2 + J.hip.y) / 3 - 8 * s; ctx.save(); ctx.globalAlpha = alpha * Math.min(1, n * 1.6); ctx.translate(x, y); ctx.rotate((J.facing || 1) * 0.12 + 0.05 * sin(t * 2.1)); ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; const vs = 1.45 + 0.1 * sin(t * 3), go = (c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw * s; infPath(ctx, w, 0, TAU, vs); ctx.stroke(); };
        go('rgba(255,255,255,0.3)', 25); go(INK, 18.5); go('#ffffff', 14.5); go('#0e0e12', 11.5); ctx.setLineDash([7.5 * s, 3.5 * s]); ctx.lineDashOffset = -t * 60 * s; go('#f0f0f5', 6.4); ctx.setLineDash([2.2 * s, 3.3 * s]); go('#0e0e12', 1.6); ctx.setLineDash([]); ctx.restore();
      }
      KIT.decor.back(ctx, pup, J, alpha);
    },
  });
  function think(ai, f, o, c) {
    // something different every time, and never two of the same in a row
    if (Math.random() > 0.3 + 0.08 * stage(f)) return false; const L = []; let W = 0;
    f.def.abilities.forEach((a, i) => { if (i === f.mxLast || !ai.ok(i) || (a.ai.cond && !a.ai.cond(f, o))) return; let w = a.ai.w; if (i === 2 && c.dist > 420) w *= 0.5; if (i === 0 && c.dist < 130) w *= 0.6; if (o.state === 'down' || o.state === 'getup') w *= a.ai.setup ? 1.6 : 0.5; L.push([i, (W += w)]); });
    if (!L.length) return false; const r = Math.random() * W, q = L.find((e) => r <= e[1]) || L[0]; f.mxLast = q[0]; ai.press('ab', q[0]); return true;
  }
  const BOSS = {
    id: 'mixup', name: 'MIXUP', title: 'Anyone At All', kanji: '混', element: 'mix', elementRGB: '255,255,255', ghostColor: 'rgb(255,255,255)', ghostA: 0.6, trailRGB: '255,255,255', mxBody: true, noRoster: true, unlock: null, ending: null,
    bio: 'Nobody has ever seen what he looks like when he isn\'t being someone else. He waits at the end of the bracket for whoever came furthest, wearing the face of whoever they were meant to fight, and when the static clears he could be anyone at all.',
    style: { color: '#0e0e12', colorBack: '#060608', glowRGB: '255,255,255', width: 6.2, rim: '#f2f2f2', rimW: 1.3, outline: 3 }, colors: { main: '#232329', light: '#ffffff', dark: '#000000' },
    stats: { hp: 1720, speed: 520, jump: 1060, toughness: 0.86 }, dash: { speed: 1450, dur: 0.17, cd: 0.55, air: 1 },
    ai: { range: [50, 230], abilityRate: 0.7, retreat: 0.1, dashRate: 1.6, counter: 0, think }, poses: { idle: K.idle, cutin: K.cutin, charge: K.w1, portrait: K.portrait, victory: K.victory },
    combo, air, K, decor, abilities, ultimate, dashFx: KIT.dashFx, dashTrail: KIT.dashTrail, jumpFx(f) { puff(f.x, f.y, 5, 160); }, onDealHit() {}, victory: KIT.victory,
    ambient(f, dt) {
      if (!f.pup.mxStepped) { stepped(f.pup, f); f.pup.mxStepped = true; } const X = f.pup.fx || (f.pup.fx = {}); X.film = U.damp(X.film || 0, (stage(f) - 1) / 2, 4, dt); if (!f.m) return; if (f.mxSwap > 0) f.mxSwap -= dt; if (f.mxLook && !KIT.LOOKOK[f.state] && f.m.phase !== 'ko') f.mxLook = null;
    },
    intro(f, tmp, t) {
      // he tries on a few faces before he settles on his own (once it's his turn to be introduced)
      SL.copyPose(tmp, t < 1.05 ? K.hang : K.cutin); if (f.m.phase === 'intro' && f.m.pt < 1.45) return;
      if (t > 0.3 && t < 1.05) { const k = Math.floor(t / 0.11); if (k !== f.mxIK) { f.mxIK = k; const L = lookPool(f); f.mxLook = k % 2 && L.length ? U.pick(L) : null; Au().play('mxblip', 0.6, k); } } else if (f.mxLook) f.mxLook = null;
      if (f.at(0.3)) { fuzz(f.m, 0.9, 0.55); Au().play('mxstatic', 0.9); } if (f.at(1.05)) { const J = f.pup.J; FX.ring(J.head.x, J.head.y, { r0: 8, r1: 130, life: 0.35, color: '255,255,255', w: 6 }); puff(J.head.x, J.head.y, 18, 420); Au().play('charge', 0.8); }
    },
  };

  // =====================================================================
  // THE FIGHT
  // =====================================================================
  const AT = [2 / 3, 1 / 3], STAGE = [{ dmg: 0.95, take: 1.24, cd: 1 }, { dmg: 0.9, take: 1.24, cd: 1.1 }, { dmg: 0.88, take: 1.24, cd: 1.25 }];
  /** by CPU level: which brain he gets (one better than you asked for), and how hard he hits */
  const LEVEL = { easy: ['normal', 0.58], normal: ['hard', 1.04], hard: ['champion', 1.34] };
  /** how long he's himself, and how long he's somebody else, at each stage. (There's no somebody else at the last) */
  const SELF = [9, 20, Infinity], OTHER = [6.5, 6, 0];
  const quiet = (m) => m.phase === 'fight' && !m.cine && !m.lock && !m.timeStop && !m.kill;
  class Director {
    constructor(m) {
      this.m = m; const b = (this.b = m.fighters.find((f) => f.def === BOSS) || m.fighters[1]), lv = LEVEL[(m.o.levels && m.o.levels[b.side]) || 'normal'] || LEVEL.normal; this.p = m.opp(b); this.k = lv[1]; b.mxLevel = lv[0];
      Object.assign(b, { origDef: b.def, mixup: true, hudName: 'MIXUP', draw: SL.Mixup.bossDraw, mxStage: 1, mxLast: -1, mxMarkT: 0, chaosK: {} }); this.stage = 1; this.set(); stepped(b.pup, b); b.pup.mxStepped = true; if (b.ctrl && b !== m.player) b.ctrl = new SL.AIController(b, b.mxLevel);
      m.talk.on = false; m.talkT = 0; this.timer = SELF[0]; this.hist = []; this.rec = []; this.recT = 0; this.rerun = 5; b.mxCore = new Set(Object.keys(b)); b.mxCore.add('mxCore');
    }
    set() { const q = STAGE[this.stage - 1]; Object.assign(this.b.chaosK, q, { dmg: q.dmg * this.k }); }
    /** what you were doing, lag seconds ago */
    past(lag) { const R = this.rec, i = R.length - 1 - Math.round(lag * 30); return i >= 0 ? R[i] : null; }
    update(dt) {
      const { m, b, p } = this; if (m.timeStop) return; const C = b.chaosK, me = b.def === BOSS; if (C.cd > 1) for (let i = 0; i < b.cds.length; i++) if (b.cds[i] > 0) b.cds[i] = Math.max(0, b.cds[i] - dt * (C.cd - 1));
      if (b.mxMarkT > 0) b.mxMarkT -= dt; if (b.mxLook && !KIT.LOOKOK[b.state]) b.mxLook = null; this.shed(dt); this.recT += dt; if (this.recT >= 1 / 30) { this.recT %= 1 / 30; this.rec.push({ J: snapAll(p.pup.J), x: p.x, y: p.y }); if (this.rec.length > 90) this.rec.shift(); }
      // he isn't much of a one for guarding
      if (b.ctrl && b.ctrl.L && b.ctrl !== this.brain) { this.brain = b.ctrl; b.ctrl.L = Object.assign({}, b.ctrl.L, { block: b.ctrl.L.block * 0.4 }); } if (b.hp <= 0 || p.hp <= 0) return;
      if (this.stage < 3 && b.hp / b.maxHp <= AT[this.stage - 1] && quiet(m) && p.state !== 'ultVictim' && p.state !== 'strung' && b.state !== 'ult') { this.rise(); return; }
      // the lower his health, the less he bothers being anybody else
      if (this.stage < 3) { this.timer -= dt; if (this.timer <= 0 && SL.Mixup.canMorph(b) && !m.ents.some((e) => e.mb && !e.dead)) { if (me) this.become(this.stage === 1 ? this.pick() : p.def, OTHER[this.stage - 1]); else this.become(BOSS, SELF[this.stage - 1]); } }
      // and once he's stopped, you get to be somebody else instead
      if (this.stage < 2 || !quiet(m)) return; this.rerun -= dt; if (this.rerun > 0 || running(m, 'rerun') || !me) return; const last = this.stage === 3; this.rerun = last ? 7 : 13; for (const lag of last ? [1, 1.95] : [1.15]) m.addEnt(new Rerun(this, lag, last ? 6.5 : 5)); Au().play('mxblip', 1, 1); Au().play('zip', 0.8); KIT.say(p.x, p.y - 190, 'RERUN', '#ffffff', 28);
    }
    pick() { const P = SL.Mixup.pool(this.m, this.b), F = P.filter((d) => this.hist.indexOf(d) < 0), d = U.pick(F.length ? F : P); this.hist.push(d); if (this.hist.length > 4) this.hist.shift(); return d; }
    become(def, t) { if (def) SL.Mixup.morph(this.b, def); this.timer = t + U.rand(-0.6, 0.6); }
    /** the white light coming off him, whoever he's being */
    shed(dt) { const f = this.b; if (f.hp <= 0 || f.kv) return; if (Math.random() < dt * (7 + 4 * this.stage)) FX.add({ type: 'pixel', x: f.x + U.rand(-28, 28), y: f.y - U.rand(10, 130), vx: U.rand(-15, 15), vy: U.rand(-110, -50), life: U.rand(0.4, 0.8), size: U.rand(3, 6), fill: '#ffffff', add: false }); if (Math.random() < dt * 3) FX.add({ type: 'pixel', x: f.x + U.rand(-24, 24), y: f.y - U.rand(20, 120), vx: 0, vy: 0, life: 0.12, size: U.rand(6, 12), fill: Math.random() < 0.5 ? '#ffffff' : '#0e0e12', add: false }); }
    rise() {
      const { m, b, p } = this; while (this.stage < 3 && b.hp / b.maxHp <= AT[this.stage - 1]) this.stage++; const last = this.stage === 3; b.interrupt(true); this.stop(); b.frozen = b.daze = b.floatT = b.crushT = b.sealed = b.blind = b.mire = 0; b.spin = b.spinV = 0; b.strung = null; b.toFree(); b.buf = null; if (b.def !== BOSS) SL.Mixup.morph(b, BOSS, true); b.mxStage = this.stage; this.set(); this.timer = SELF[this.stage - 1]; this.rerun = 3.5; b.vx = 0; b.inv = Math.max(b.inv, 1); if (last) b.ultUsed = false; for (let i = 0; i < b.cds.length; i++) b.cds[i] = Math.min(b.cds[i], 0.8);
      if (p.state === 'attack' || p.state === 'dash' || p.state === 'ability') { p.interrupt(); p.toFree(); } b.hitbox({ life: 0.1, flip: false, ox: 0, oy: -56, hw: 230, hh: 150, dmg: 6, kb: [780, -260], stun: 0.35, heavy: true, unblockable: true, kbDir: undefined, noSize: true, clash: false }); b.pup.snap(K.nova); const x = b.x, y = b.y - 60;
      // everybody he's been, leaving
      const L = last ? U.shuffle(lookPool().slice()).slice(0, 7) : castL(); L.forEach((d, i) => { const a = -PI * (i + 0.5) / L.length; m.addEnt(new Cast(d, i % 2 ? PO.launched : PO.hurt, x, b.y, cos(a) > 0 ? 1 : -1, { life: 0.75, vx: cos(a) * 900, vy: sin(a) * 620, layer: 'back', air: true })); });
      for (let i = 0; i < 3; i++) FX.ring(x, y, { r0: 14 + i * 8, r1: 380 - i * 70, life: 0.5 - i * 0.05, color: '255,255,255', w: 14 - i * 3 }); puff(x, y, 40, 960); fuzz(m, 0.9, 0.5); wave(m, x, 22); m.hitstop = Math.max(m.hitstop, 0.1); m.cam.shake(18); m.cam.zoomPunch(0.09);
      m.announce(last ? 'JUST ME' : 'FEWER FACES', { size: last ? 100 : 84, life: 1.6, y: 330, grad: [[0, '#ffffff'], [0.5, '#c9c9d1'], [1, '#232329']] }); Au().play('mxstatic', 1.2); Au().play('boom', 1); Au().play('ultStart', 0.7); Au().play('taiko', 1);
    }
    stop() { for (const e of this.m.ents) if (e.mb) { e.dead = true; if (e.hb) e.hb.dead = true; } }
  }
  SL.MixBoss = { def: BOSS, Director };
})();
