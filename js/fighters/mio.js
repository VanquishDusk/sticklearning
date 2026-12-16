/* =====================================================================
   MIO — One Second Later (play)
   The kid from the road. The day Juko won, she chased her ball into the
   traffic and the whole world stopped, and a tall quiet man walked over
   and lifted her onto the curb. She saw the giant made of light tip its
   head goodbye. Something in her saw it too, and it stayed: a little
   spirit of light her own size, called LATER, that always does exactly
   what she did one second ago.
   Small, quick, coral raincoat, pigtails, a red-and-white ball.
   Gimmicks:
   - LATER: every blow she throws, her spirit throws again one second
     later, from wherever she was standing then (at half strength).
   - THE BALL: kick it, head it, trap it. Any of her blows that touch the
     ball send it flying, LATER's included, so a ball that bounces back
     to where she just was gets kicked again.
   - REWIND: she jumps back to where LATER is, and gets back most of what
     she lost in that second.
   - TAG: whoever is IT takes LATER's blows at full strength.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 1.7;
  /** how far behind her LATER runs, and how hard its blows land (and when the foe is IT) */
  const DELAY = 1.0, ECHO_K = 0.5, ECHO_IT = 1.0;
  /** kid-sized */
  const SIZE = 0.84;
  const CORAL = '#e8735a', CORAL_B = '#c2553f', HAIR = '#4a2a1c', CLIP = '#ffd23f', RED = '#e23b3b';
  const SPIRIT = '150,190,255', SPIRIT_HEX = '#96beff';
  const PLAY_RGB = '255,196,92', CORAL_RGB = '240,128,100';
  const KICK = 0, HEADER = 1, REWIND = 2, HOP = 3, TAG = 4;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.05, -0.1, 0.5, 1.2, -0.3, 1.0, 0.25, -0.3, -0.25, -0.2),
    kick0: P(-0.2, -0.05, 1.0, 1.0, -0.8, 0.8, -0.6, -1.2, 0.2, -0.3),
    kick1: P(-0.3, 0.05, 1.3, 0.6, -1.0, 0.6, 1.55, -0.1, -0.15, -0.2),
    header0: P(-0.45, -0.5, 2.4, 0.4, 2.2, 0.4, 0.4, -1.2, -0.3, -1.0),
    header1: P(0.5, 0.55, 0.6, 0.6, -0.8, 0.6, 0.2, -1.0, -0.5, -1.2),
    hopUp: P(0.1, -0.1, 1.9, 0.4, 1.7, 0.4, 0.9, -1.7, 0.05, -0.3),
    hopDown: P(0.2, 0.1, 1.3, 0.6, 1.1, 0.6, 0.15, -0.3, -0.3, -1.4),
    tag0: P(0.5, -0.3, 1.6, 0.0, -1.0, 0.6, 1.0, -1.2, -0.7, -0.5),
    tag1: P(0.2, -0.1, 1.7, 0.1, -0.6, 0.8, 0.6, -0.5, -0.5, -0.3),
    push0: P(-0.1, 0, 0.7, 1.9, 0.6, 2.0, 0.3, -0.4, -0.3, -0.2),
    push1: P(0.35, 0.05, 1.6, 0.1, 1.45, 0.2, 0.6, -0.4, -0.5, -0.1),
    spin0: P(0.1, 0, 2.6, 0.2, -1.2, 0.3, 0.4, -0.4, -0.4, -0.2),
    spin1: P(0.25, 0.05, 0.4, 0.2, 2.5, 0.3, 0.5, -0.4, -0.4, -0.2),
    airA: P(0.3, 0.3, 1.0, 1.8, 0.8, 1.8, 1.5, -2.2, 1.3, -2.1),
    airB: P(0.4, 0.2, 1.4, 0.8, 1.2, 0.8, 0.9, -0.3, 0.5, -0.9),
    stop: P(-0.05, -0.25, 1.62, -0.2, -0.4, 0.5, 0.35, -0.25, -0.3, -0.1),
    wave: P(-0.05, -0.3, 2.8, 0.6, -0.3, 0.6, 0.2, -0.1, -0.2, -0.1),
    look: P(-0.2, -0.6, 0.4, 0.8, -0.3, 0.8, 0.2, -0.1, -0.2, -0.1),
    rewind: P(-0.35, -0.2, -0.7, 0.5, -1.0, 0.5, -0.2, -0.4, -0.6, -0.3),
    hold: P(0.05, -0.1, 0.8, 1.7, 0.7, 1.8, 0.25, -0.3, -0.25, -0.2),
    victory: P(-0.1, -0.3, 2.7, 0.3, 2.6, 0.3, 0.7, -1.5, -0.3, -0.7),
    cutin: P(0, -0.1, 1.62, 0.0, -0.5, 1.0, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.2, 0.1, 0.9, 1.9, 0.7, 2.0, 0.6, -0.9, -0.5, -0.5),
    portrait: P(0.05, -0.1, 0.8, 1.7, 0.7, 1.8, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- the element: play (yellow stars and little bounces) ----------------
  function stars(x, y, n, sp, rgb, layer) {
    for (let i = 0; i < n; i++) FX.add({ type: 'star', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-sp, sp), vy: U.rand(-sp, sp * 0.3), drag: 3, life: U.rand(0.2, 0.42), size: U.rand(7, 13), color: rgb || (Math.random() < 0.6 ? PLAY_RGB : CORAL_RGB), rot: Math.random() * 6, add: false, layer: layer === undefined ? 1 : layer });
  }
  function glints(x, y, n, sp) {
    for (let i = 0; i < n; i++) FX.add({ type: 'glow', x: x + U.rand(-10, 10), y: y + U.rand(-10, 10), vx: U.rand(-sp, sp), vy: U.rand(-sp, sp), drag: 3, life: U.rand(0.25, 0.5), size: U.rand(6, 11), size1: 1, color: SPIRIT });
  }
  SL.Elements.play = {
    rgb: PLAY_RGB, card: 'mote', sfx: 'boing',
    hit(x, y, p) { stars(x, y, Math.round(2 + 4 * p), 120 + 160 * p); if (p > 0.6) FX.ring(x, y, { r0: 8, r1: 56, life: 0.2, color: PLAY_RGB, w: 4 }); },
    jump(x, y) { stars(x, y - 4, 2, 60); },
    mote(x, y, vx, vy) { FX.add({ type: 'star', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 2, life: 0.3, size: 7, color: PLAY_RGB, rot: Math.random() * 6, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.play = function (x, y, vx, vy) {
    if (Math.random() < 0.16) FX.add({ type: 'star', x, y, vx: vx * 0.1, vy: vy * 0.1, drag: 3, life: 0.25, size: U.rand(5, 8), color: PLAY_RGB, rot: Math.random() * 6, add: false });
  };

  // ---------------- the ball ----------------
  function drawBall(ctx, x, y, r, spin, a) {
    ctx.save();
    if (a !== undefined) ctx.globalAlpha = a;
    ctx.translate(x, y); ctx.rotate(spin || 0);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, -0.6, 0.6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, Math.PI - 0.6, Math.PI + 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = CLIP; ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, TAU); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, r * 0.18);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  class Ball {
    constructor(f) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.dead = false;
      this.x = f.x; this.y = -14; this.vx = 0; this.vy = 0; this.r = 14; this.spin = 0;
      this.held = true; this.hot = false; this.hitCD = 0; this.kickCD = 0; this.since = 9; this.hide = false; this.by = null;
    }
    kick(vx, vy, by) {
      this.held = false; this.vx = vx; this.vy = vy; this.hot = true; this.since = 0; this.kickCD = 0.14; this.hitCD = 0; this.by = by;
      Au().play('boing', 0.55);
      FX.ring(this.x, this.y, { r0: 6, r1: 34, life: 0.14, color: by === 'later' ? SPIRIT : PLAY_RGB, w: 3 });
    }
    update(dt, m) {
      const f = this.f, o = f.opp, W = m.arena.width;
      this.since += dt; this.hitCD -= dt; this.kickCD -= dt;
      if (this.hide) return;
      const sp = Math.hypot(this.vx, this.vy);
      const busy = f.state === 'hurt' || f.state === 'launched' || f.state === 'down' || f.state === 'ko' || f.state === 'frozen' || f.state === 'ultVictim';
      if (this.held) {
        if (busy) { this.held = false; this.vx = U.rand(-200, 200); this.vy = -300; return; }
        const J = f.pup.J, dir = f.facing;
        this.x = J.fF.x + dir * 9; this.y = J.fF.y - 11; this.spin += (f.vx || 0) * dt / this.r;
        if (f.onGround) this.y = Math.min(this.y, -this.r);
      } else {
        this.vy += 2300 * dt;
        // LATER's mark: the ball drifts toward whoever is IT
        const M = f.mio;
        if (this.hot && M && M.it > 0 && o.hp > 0) this.vx += U.sign(o.x - this.x) * 700 * dt;
        this.x += this.vx * dt; this.y += this.vy * dt; this.spin += this.vx * dt / this.r;
        if (this.y > -this.r) {
          this.y = -this.r;
          if (this.vy > 0) { this.vy = Math.abs(this.vy) > 160 ? -this.vy * 0.62 : 0; this.vx *= 0.86; if (Math.abs(this.vy) > 200) Au().play('boing', 0.18); }
          this.vx = U.damp(this.vx, 0, 0.9, dt);
        }
        if (this.x < this.r) { this.x = this.r; this.vx = Math.abs(this.vx) * 0.8; }
        if (this.x > W - this.r) { this.x = W - this.r; this.vx = -Math.abs(this.vx) * 0.8; }
        if (sp < 420) this.hot = false;
        // trap it: a slow ball that rolls to her feet sticks there
        if (!busy && sp < 380 && this.since > 0.35 && Math.abs(this.x - (f.x + f.facing * 14)) < 40 && Math.abs(this.y - (f.y - 14)) < 50 && f.state !== 'ult') {
          this.held = true; this.hot = false; Au().play('thunk', 0.25);
        }
      }
      if (m.phase !== 'fight') return;
      // blows that touch it send it flying: hers (LATER's too) at the foe, the foe's just knock it away
      for (const h of m.hitboxes) {
        if (h.dead || h.t > h.life || this.kickCD > 0) continue;
        if (Math.abs(this.x - h.x) > h.hw + this.r || Math.abs(this.y - h.y) > h.hh + this.r) continue;
        if (h.owner === f) {
          const dir = typeof h.kbDir === 'number' ? h.kbDir : (h.attach && h.attach.facing) || f.facing;
          this.kick(dir * (h.ballPow || 980), h.ballVy !== undefined ? h.ballVy : -380, h.echo ? 'later' : 'mio');
          if (h.echo) glints(this.x, this.y, 5, 120);
        } else if (h.owner === o) {
          this.held = false; this.hot = false; this.kickCD = 0.2; this.since = 0;
          this.vx = (U.sign(this.x - o.x) || o.facing) * 640; this.vy = -520;
          Au().play('boing', 0.3);
        }
        break;
      }
      // a hot ball hits the foe, and comes back off them
      if (this.hot && this.hitCD <= 0 && o.hp > 0 && o.state !== 'ultVictim' && o.state !== 'ko') {
        const hb = o.hurtbox();
        const cx = U.clamp(this.x, hb.x - hb.hw, hb.x + hb.hw), cy = U.clamp(this.y, hb.y - hb.hh, hb.y + hb.hh);
        if ((this.x - cx) ** 2 + (this.y - cy) ** 2 <= (this.r + 4) ** 2) {
          const s = Math.hypot(this.vx, this.vy), dir = U.sign(this.vx) || f.facing;
          const res = o.takeHit({ dmg: Math.round(6 + s * 0.011), kb: [dir * 240, -260], stun: 0.42, element: 'play', clash: false, x: this.x, kbDir: dir }, f, this.x, this.y);
          this.hitCD = 0.3;
          if (res) {
            this.vx = -this.vx * 0.42; this.vy = -560; this.hot = false; this.since = 0;
            if (res === 'hit') { stars(this.x, this.y, 6, 200); Au().play('boing', 0.8); }
          }
        }
      }
    }
    draw(ctx) {
      if (this.hide) return;
      // a shadow on the floor
      const h = Math.max(0, -this.y - this.r);
      ctx.fillStyle = 'rgba(0,0,0,' + (0.18 * Math.max(0.2, 1 - h / 300)) + ')';
      ctx.beginPath(); ctx.ellipse(this.x, -2, this.r * Math.max(0.5, 1 - h / 400), 4, 0, 0, TAU); ctx.fill();
      if (this.hot) {
        ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = this.by === 'later' ? SPIRIT_HEX : '#ffd27a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.lineTo(this.x - this.vx * 0.05, this.y - this.vy * 0.05); ctx.stroke(); ctx.restore();
      }
      drawBall(ctx, this.x, this.y, this.r, this.spin);
    }
  }

  // ---------------- LATER: her own size, one second behind ----------------
  function mio(f) {
    if (!f.mio) f.mio = { hist: [], q: [], ball: null, it: 0, echo: { x: f.x, y: f.y, facing: f.facing, hp: f.hp, J: null } };
    return f.mio;
  }
  /** record where she is now, and move LATER to where she was a second ago */
  function trackEcho(f, m) {
    const M = mio(f), H = M.hist, now = m.t;
    H.push({ t: now, x: f.x, y: f.y, facing: f.facing, hp: f.hp, J: SL.snapJ(f.pup.J) });
    while (H.length > 2 && H[1].t <= now - DELAY) H.shift();
    const e = H[0];
    M.echo.x = e.x; M.echo.y = e.y; M.echo.facing = e.facing; M.echo.hp = e.hp; M.echo.J = e.J;
  }
  /** every blow she throws gets queued for LATER */
  function wrapHitbox(f) {
    if (f._mioWrap) return;
    f._mioWrap = true;
    const base = f.hitbox;
    f.hitbox = function (o) {
      const h = base.call(f, o);
      const m = f.m;
      if (m && m.phase === 'fight' && !o.noEcho && (!o.attach || o.attach === f) && (f.state === 'attack' || f.state === 'ability')) {
        const c = Object.assign({}, o);
        delete c.onHit; delete c.attach;
        mio(f).q.push({ at: m.t + DELAY, o: c });
      }
      return h;
    };
  }
  function replay(f, m) {
    const M = mio(f);
    if (m.phase !== 'fight' || f.hp <= 0) { M.q.length = 0; return; }
    while (M.q.length && M.q[0].at <= m.t) {
      const { o } = M.q.shift();
      const k = M.it > 0 ? ECHO_IT : ECHO_K;
      m.addHitbox(Object.assign({}, o, {
        owner: f, attach: M.echo, flip: true, kbDir: M.echo.facing, dmg: Math.max(1, Math.round((o.dmg || 0) * k)),
        clash: false, basic: false, fin: false, echo: true, element: 'play', life: o.life || 0.08,
      }));
      const J = M.echo.J;
      if (J) glints(J.hF.x, J.hF.y, 2, 80);
    }
  }
  /** LATER, drawn behind her: a little figure of light */
  function back(ctx, pup, J, alpha) {
    const e = pup.fx.echo;
    if (e && e.J && e.a > 0.02) {
      ctx.save();
      SL.drawSil(ctx, e.J, SPIRIT_HEX, 10, 0.18 * e.a * alpha);
      SL.drawSil(ctx, e.J, SPIRIT_HEX, 5, 0.55 * e.a * alpha);
      SL.drawSil(ctx, e.J, '#ffffff', 2, 0.5 * e.a * alpha);
      // two little dot eyes
      const s = e.J.s, fw = e.J.facing || 1;
      ctx.globalAlpha = 0.8 * e.a * alpha; ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(e.J.head.x + fw * 4 * s, e.J.head.y - 1 * s, 1.6 * s, 0, TAU); ctx.arc(e.J.head.x + fw * 8.5 * s, e.J.head.y - 1 * s, 1.6 * s, 0, TAU); ctx.fill();
      ctx.restore();
    }
    pigtails(ctx, J, alpha);
  }

  // ---------------- look: pigtails, a star clip, a plaster on her knee ----------------
  function head(ctx, J) { ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y); }
  function pigtails(ctx, J, alpha) {
    const s = J.s;
    ctx.save(); ctx.globalAlpha = alpha; head(ctx, J);
    ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.lineJoin = 'round';
    for (const [y0, k] of [[4, 1], [-3, 0.85]]) {
      ctx.beginPath();
      ctx.moveTo(-9 * s, (y0 + 3) * s);
      ctx.quadraticCurveTo(-22 * s * k, (y0 + 5) * s, -20 * s * k, (y0 - 6) * s);
      ctx.quadraticCurveTo(-15 * s, (y0 - 2) * s, -9 * s, (y0 - 2) * s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = CLIP; ctx.beginPath(); ctx.arc(-10.5 * s, (y0 + 0.5) * s, 2.1 * s, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = HAIR;
    }
    ctx.restore();
  }
  function hair(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.save(); ctx.globalAlpha = alpha; head(ctx, J);
    ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.lineJoin = 'round';
    // a cap of hair with a short fringe
    ctx.beginPath();
    ctx.moveTo(-11 * s, -1 * s);
    ctx.quadraticCurveTo(-12 * s, 12 * s, 0, 12.5 * s);
    ctx.quadraticCurveTo(10 * s, 12 * s, 11 * s, 4 * s);
    ctx.lineTo(7 * s, 6 * s); ctx.lineTo(5 * s, 3 * s); ctx.lineTo(2 * s, 6 * s); ctx.lineTo(-2 * s, 5 * s);
    ctx.quadraticCurveTo(-7 * s, 6 * s, -11 * s, -1 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the star clip
    ctx.fillStyle = CLIP;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 1.7 : 3.8; ctx.lineTo(-3 * s + Math.cos(a) * r * s, 11 * s + Math.sin(a) * r * s); }
    ctx.closePath(); ctx.fill(); ctx.lineWidth = 1.2 * s; ctx.stroke();
    ctx.restore();
  }
  function front(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.save(); ctx.globalAlpha = alpha;
    // a plaster on her front knee
    const a = Math.atan2(J.fF.y - J.kF.y, J.fF.x - J.kF.x);
    ctx.translate(J.kF.x, J.kF.y); ctx.rotate(a);
    ctx.fillStyle = '#f3d9b0'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1 * s;
    ctx.fillRect(1 * s, -3.4 * s, 7 * s, 6.8 * s); ctx.strokeRect(1 * s, -3.4 * s, 7 * s, 6.8 * s);
    ctx.restore();
    // the ball under her arm when she isn't playing with it (menus, portraits)
    if (!pup.fx.inMatch && !pup.fx.noBall) drawBall(ctx, J.hB.x + J.fw.x * 3 * s, J.hB.y - 6 * s, 9 * s, 0.4, alpha);
  }

  // ---------------- entities ----------------
  /** IT: a little tag over the foe's head */
  class ItMark {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.dead = false; this.t = 0; }
    update(dt) { this.t += dt; const M = this.f.mio; if (!M || M.it <= 0) this.dead = true; }
    draw(ctx, m) {
      const o = this.f.opp, M = this.f.mio;
      if (!M || o.hp <= 0) return;
      const k = o.size || 1, x = o.x, y = o.y - 150 * k + Math.sin(this.t * 6) * 4;
      const a = Math.min(1, M.it * 2, this.t * 8);
      ctx.save(); ctx.globalAlpha = a;
      ctx.translate(x, y); ctx.rotate(Math.sin(this.t * 3) * 0.12);
      ctx.fillStyle = CLIP; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.roundRect(-22, -14, 44, 26, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.font = '900 18px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.fillText('IT!', 0, 6);
      ctx.restore();
    }
  }
  /** rewind: a dashed streak back to where she was, with a backwards clock */
  class RewindFx {
    constructor(x0, y0, x1, y1) { this.kind = 'fx'; this.layer = 'back'; this.x0 = x0; this.y0 = y0; this.x1 = x1; this.y1 = y1; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 0.5) this.dead = true; }
    draw(ctx) {
      const a = 1 - this.t / 0.5;
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
      ctx.strokeStyle = SPIRIT_HEX; ctx.lineWidth = 7; ctx.setLineDash([16, 12]); ctx.lineDashOffset = this.t * 240;
      ctx.beginPath(); ctx.moveTo(this.x0, this.y0 - 60); ctx.lineTo(this.x1, this.y1 - 60); ctx.stroke();
      ctx.setLineDash([]);
      // the clock, its hand running backwards
      const cx = this.x1, cy = this.y1 - 150, r = 22;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); const h = -Math.PI / 2 - this.t * 18; ctx.lineTo(cx + Math.cos(h) * r * 0.8, cy + Math.sin(h) * r * 0.8); ctx.stroke();
      ctx.fillStyle = SPIRIT_HEX; ctx.font = '900 16px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.fillText('◀◀', cx, cy + r + 18);
      ctx.restore();
    }
  }

  const ICON = {
    kick: (ctx, s) => { ctx.beginPath(); ctx.arc(0.12 * s, -0.08 * s, 0.24 * s, 0, TAU); ctx.fill(); ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(-0.42 * s, 0.4 * s); ctx.lineTo(-0.16 * s, 0.14 * s); ctx.stroke(); },
    header: (ctx, s) => { ctx.beginPath(); ctx.arc(0, 0.18 * s, 0.18 * s, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0.04 * s, -0.3 * s, 0.13 * s, 0, TAU); ctx.fill(); ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.moveTo(-0.3 * s, -0.42 * s); ctx.lineTo(-0.2 * s, -0.3 * s); ctx.moveTo(0.36 * s, -0.42 * s); ctx.lineTo(0.26 * s, -0.3 * s); ctx.stroke(); },
    rewind: (ctx, s) => { for (const x of [-0.02, 0.32]) { ctx.beginPath(); ctx.moveTo((x - 0.36) * s, 0); ctx.lineTo(x * s, -0.26 * s); ctx.lineTo(x * s, 0.26 * s); ctx.closePath(); ctx.fill(); } },
    hop: (ctx, s) => { ctx.lineWidth = 0.05 * s; for (let i = 0; i < 3; i++) ctx.strokeRect((-0.42 + i * 0.29) * s, (0.1 - (i % 2) * 0.24) * s, 0.24 * s, 0.24 * s); ctx.beginPath(); ctx.arc(0.3 * s, -0.36 * s, 0.07 * s, 0, TAU); ctx.fill(); },
    tag: (ctx, s) => { ctx.lineWidth = 0.06 * s; ctx.strokeRect(-0.34 * s, -0.2 * s, 0.68 * s, 0.4 * s); ctx.font = '900 ' + Math.round(0.3 * s) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('IT', 0, 0.1 * s); },
  };

  function ball(f) { const M = mio(f); return M.ball && !M.ball.dead ? M.ball : null; }

  const abilities = [
    {
      id: 'kick', name: 'Kick', cd: 1.8,
      desc: 'Boots her ball at the foe as hard as she can. It bounces off them and comes back, and any of her blows that touch it send it flying again, LATER\'s too. If the ball has got away from her, she always has another one.',
      icon: ICON.kick,
      ai: { range: [120, 680], w: 1.0, poke: true },
      start(f) {
        f.vx *= 0.2;
        const m = f.m, M = mio(f), b = ball(f);
        // too far away: pop that one, and out comes another
        if (!b || (!b.held && Math.hypot(b.x - f.x, b.y - (f.y - 20)) > 180)) {
          if (b) { b.dead = true; stars(b.x, b.y, 5, 120); Au().play('pop', 0.5); }
          M.ball = m.addEnt(new Ball(f));
        }
      },
      update(f, t, dt) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.1 ? K.kick0 : K.kick1, 34);
        if (f.at(0.1)) { f.hitbox({ ox: 44, oy: -22, hw: 44, hh: 30, dmg: 12, kb: [260, -160], stun: 0.35, ballPow: 1400, ballVy: -420 }); Au().play('whoosh', 0.4); }
        return t >= 0.32;
      },
    },
    {
      id: 'header', name: 'Header', cd: 4,
      desc: 'Jumps straight up and heads it: a foe overhead gets knocked up into the air, and a ball overhead gets spiked down at them off the floor.',
      icon: ICON.header,
      ai: { range: [0, 180], w: 0.7, aa: true },
      start(f) { f.vy = -1150; f.onGround = false; f.vx = f.facing * 120; Au().play('whoosh', 0.5); },
      update(f, t) {
        f.pose(t < 0.18 ? K.header0 : K.header1, 30);
        if (f.at(0.18)) { f.hitbox({ ox: 20, oy: -112, hw: 44, hh: 44, life: 0.12, dmg: 16, kb: [220, -640], launch: true, stun: 0.4, ballPow: 1250, ballVy: 700 }); Au().play('thunk', 0.5); }
        return t >= 0.5;
      },
    },
    {
      id: 'rewind', name: 'Rewind', cd: 9,
      desc: 'Jumps back one second, to wherever LATER is standing, and gets back most of what she lost in that second. LATER forgets everything it was about to do.',
      icon: ICON.rewind,
      ai: { range: [0, 900], w: 0.4, cond: (f) => { const M = mio(f); return M.echo.hp - f.hp > 90; } },
      start(f) {
        const M = mio(f), d = f.d;
        d.to = { x: M.echo.x, y: M.echo.y, facing: M.echo.facing }; d.hp0 = M.echo.hp;
        f.inv = 0.4; f.passThrough = true; f.vx = 0;
        Au().play('timeresume', 0.45);
      },
      update(f, t, dt, m) {
        const d = f.d, M = mio(f);
        f.pose(K.rewind, 30);
        if (t < 0.12) { f.kv = { q: 1, alpha: 1 - t / 0.12 }; f.vx = 0; f.vy = Math.min(f.vy, 0); return false; }
        if (!d.done) {
          d.done = true;
          m.addEnt(new RewindFx(f.x, f.y, d.to.x, d.to.y));
          glints(f.x, f.y - 60, 8, 160);
          f.x = d.to.x; f.y = d.to.y; f.facing = d.to.facing; f.vx = f.vy = 0; f.onGround = f.y >= 0;
          const lost = Math.max(0, d.hp0 - f.hp);
          if (lost > 0) { f.hp = Math.min(f.maxHp, f.hp + Math.round(lost * 0.6)); say(f.x, f.y - 170, '+' + Math.round(lost * 0.6), '#cfe1ff', 26); }
          else say(f.x, f.y - 170, 'REWIND', '#cfe1ff', 24);
          M.hist.length = 0; M.q.length = 0;
          glints(f.x, f.y - 60, 10, 200);
        }
        f.kv = t < 0.24 ? { q: 1, alpha: (t - 0.12) / 0.12 } : null;
        return t >= 0.3;
      },
      cancel(f) { f.kv = null; f.passThrough = false; },
    },
    {
      id: 'hop', name: 'Hopscotch', cd: 5,
      desc: 'Three hops forward on one foot, stamping down on every square; the last one bounces the foe up. LATER plays the same game a second later, so that\'s six.',
      icon: ICON.hop,
      ai: { range: [0, 280], w: 0.9, ground: true },
      ground: true,
      start(f) { f.d.i = -1; f.d.st = -1; f.grav = 0; f.vy = 0; },
      update(f, t, dt) {
        const d = f.d, per = 0.24, i = Math.floor(t / per), u = (t % per) / per;
        if (i >= 3) { f.y = 0; f.vx = U.damp(f.vx, 0, 14, dt); f.pose(K.hopDown, 30); f.grav = 1; return t >= 3 * per + 0.12; }
        if (i !== d.i) { d.i = i; Au().play('whoosh', 0.25); }
        f.vx = f.facing * 380;
        f.y = -Math.sin(u * Math.PI) * 58; f.vy = 0; f.onGround = u > 0.9;
        f.pose(u < 0.55 ? K.hopUp : K.hopDown, 34);
        if (u > 0.82 && d.st !== i) {
          d.st = i;
          const last = i === 2;
          f.hitbox({ ox: 18, oy: -26, hw: 50, hh: 32, dmg: last ? 14 : 9, kb: last ? [200, -520] : [100, -60], launch: last, stun: 0.34, ballPow: 1000, ballVy: -700 });
          FX.dust(f.x + f.facing * 14, 0, 4); Au().play('thunk', 0.4);
        }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'tag', name: 'Tag', cd: 8,
      desc: 'Darts in and tags the foe. Now they\'re IT: for five seconds LATER hits them at full strength, and her ball curves after them.',
      icon: ICON.tag,
      ai: { range: [100, 520], w: 0.8, cond: (f) => !(mio(f).it > 0) },
      start(f) { f.face(); f.passThrough = true; f.vx = 0; },
      update(f, t, dt, m) {
        const M = mio(f);
        if (t < 0.06) { f.pose(K.tag0, 40); return false; }
        if (t < 0.3) {
          f.vx = f.facing * 1150; f.pose(K.tag0, 30);
          if (f.at(0.08)) f.hitbox({
            ox: 36, oy: -60, hw: 40, hh: 50, life: 0.2, dmg: 8, kb: [120, -40], stun: 0.45,
            onHit(tg, res) { if (res === 'hit' || res === 'block') { const fresh = !(M.it > 0); M.it = 5; if (fresh) m.addEnt(new ItMark(f)); say(tg.x, tg.y - 190, 'TAG! YOU\'RE IT!', '#fff2b0', 28); Au().play('ching', 0.7); } },
          });
          return false;
        }
        f.passThrough = false;
        f.vx = U.damp(f.vx, 0, 12, dt); f.pose(K.tag1, 24);
        return t >= 0.45;
      },
      cancel(f) { f.passThrough = false; },
    },
  ];

  // ---------------- ultimate: FIVE SECONDS ----------------
  class Playtime {
    constructor(c, M) {
      this.kind = 'fx'; this.layer = 'front'; this.c = c; this.M = M; this.dead = false; this.t = 0;
      this.later = new SL.Puppet(MIO, SIZE); this.later.snap(K.idle);
      this.sov = SL.StandKit ? new SL.Puppet(SL.StandKit.STAND_DEF, 1.55) : null;
      if (this.sov) { this.sov.snap(SL.StandKit.S.float); this.sovP = SL.StandKit.S.float.slice(); }
      this.marks = []; this.bx = 0; this.by = 0; this.bOn = false; this.sovA = 0;
    }
    update(dt, m) {
      this.t += dt;
      const d = this.c.d;
      if (d.lx !== undefined) { this.later.place(d.lx, 0, d.lf, true); this.later.update(dt); }
      if (this.sov) { this.sov.place(d.sx, d.sy, d.dir, false); this.sov.update(dt); }
      if (m.cine !== this.c) { this.fade = (this.fade || 0) + dt; if (this.fade > 0.5) this.dead = true; }
    }
    draw(ctx, m) {
      const a = this.fade ? Math.max(0, 1 - this.fade / 0.5) : 1, d = this.c.d;
      ctx.save(); ctx.globalAlpha = a;
      if (this.sov && this.sovA > 0.01) {
        SL.drawSil(ctx, this.sov.J, 'rgb(' + SPIRIT + ')', 16, 0.2 * this.sovA * a);
        this.sov.draw(ctx, { alpha: 0.85 * this.sovA * a });
      }
      if (d.lx !== undefined) {
        const J = this.later.J;
        SL.drawSil(ctx, J, SPIRIT_HEX, 10, 0.2 * a);
        SL.drawSil(ctx, J, SPIRIT_HEX, 5, 0.75 * a);
        SL.drawSil(ctx, J, '#ffffff', 2, 0.6 * a);
      }
      for (const k of this.marks) {
        const r = 10 + (k.i % 3) * 3;
        ctx.beginPath();
        for (let j = 0; j < 12; j++) { const ang = k.i * 1.7 + (j / 12) * TAU, rr = j % 2 ? r * 0.45 : r; ctx.lineTo(k.x + Math.cos(ang) * rr, k.y + Math.sin(ang) * rr); }
        ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.fill(); ctx.stroke();
      }
      if (this.bOn) drawBall(ctx, this.bx, this.by, 14, this.t * 14 * (d.dir || 1));
      ctx.restore();
    }
  }
  const ultimate = {
    name: 'Five Seconds',
    kanji: '五秒',
    desc: 'She shouts STOP, and the whole world holds still for her, just like it did for him once. She and LATER kick the ball at the foe five times while they can\'t move, and then someone very tall says hello. When time comes back, all five land at once. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.arc(0, 0, 0.38 * s, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -0.28 * s); ctx.moveTo(0, 0); ctx.lineTo(0.2 * s, 0.1 * s); ctx.stroke(); ctx.font = '900 ' + Math.round(0.26 * s) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('5', 0, 0.32 * s); },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width, M = mio(f);
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const cx = U.clamp((f.x + o.x) / 2, 380, W - 380);
      c.d = { dir, cx, ox: cx + dir * 40, n: -1, sx: cx - dir * 260, sy: -40 };
      if (M.ball) M.ball.hide = true;
      f.pup.fx.echo = null;
      c.d.U = m.addEnt(new Playtime(c, M));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, Pl = d.U;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const mx = d.cx - dir * 190, lx = d.cx + dir * 270;
      if (d.done === undefined) { o.x = U.damp(o.x, d.ox, 8, dt); o.y = U.damp(o.y, 0, 10, dt); o.onGround = true; o.facing = -dir; }
      f.x = U.damp(f.x, mx, 8, dt); f.y = 0; f.facing = dir;
      d.sx = f.x - dir * 70; d.sy = -30 + Math.sin(t * 2) * 6;
      // ---- STOP! ----
      if (t < 0.55) {
        f.pose(K.stop, 18);
        if (cross(0.12)) { say(f.x, -220, 'STOP!', '#ffffff', 46); Au().play('timestop', 1); m.flash('255,255,255', 0.6); m.cam.shake(6); }
        if (t > 0.12) { m.gradeT.sat = 1; o.kv = { q: 1, sil: '#9a9aa2', silA: 0.6 }; o.pup.set(PO.hurt, 30); }
        if (cross(0.3)) { d.lx = lx; d.lf = -dir; glints(lx, -60, 14, 200); Au().play('chime', 0.6); }
        m.focus = { x: d.cx, y: -130, z: 0.95, k: 5 };
        return false;
      }
      // ---- five kicks, back and forth, while nothing else moves ----
      const per = 0.56;
      if (t < 0.55 + per * 5) {
        const i = Math.floor((t - 0.55) / per), u = ((t - 0.55) % per) / per;
        const mine = i % 2 === 0;
        const kx = mine ? f.x + dir * 30 : lx - dir * 30, rx = mine ? lx - dir * 30 : f.x + dir * 30;
        const hx = o.x, hy = -70 - (i % 3) * 18;
        Pl.bOn = true;
        if (u < 0.35) { const k = u / 0.35; Pl.bx = U.lerp(kx, hx, k); Pl.by = U.lerp(-18, hy, k) - Math.sin(k * Math.PI) * 30; }
        else { const k = (u - 0.35) / 0.65; Pl.bx = U.lerp(hx, rx, k); Pl.by = U.lerp(hy, -18, k) - Math.sin(k * Math.PI) * 120; }
        if (i !== d.n) { d.n = i; Au().play('boing', 0.8); FX.ring(kx, -18, { r0: 6, r1: 34, life: 0.14, color: mine ? PLAY_RGB : SPIRIT, w: 3 }); }
        if (u >= 0.35 && d.hit !== i) {
          d.hit = i;
          Pl.marks.push({ x: hx + U.rand(-14, 14), y: hy + U.rand(-10, 10), i });
          m.ultHit(c, 5, { stop: 0.02, shake: 2, sfx: 'thunk', power: 0.4 });
          say(o.x, -200 - i * 8, String(i + 1) + '!', mine ? '#fff2b0' : '#cfe1ff', 34);
        }
        // the kicker follows through, the other one gets ready
        f.pose(mine ? (u < 0.3 ? K.kick1 : K.idle) : (u > 0.72 ? K.kick0 : K.idle), 26);
        Pl.later.set(!mine ? (u < 0.3 ? K.kick1 : K.idle) : (u > 0.72 ? K.kick0 : K.idle), 26);
        m.focus = { x: d.cx + dir * 30, y: -120, z: 1.05, k: 5 };
        return false;
      }
      const t2 = 0.55 + per * 5;
      // ---- someone very tall says hello ----
      if (t < t2 + 1.4) {
        Pl.bOn = true; Pl.bx = U.damp(Pl.bx, f.x + dir * 10, 10, dt); Pl.by = U.damp(Pl.by, -60, 10, dt);
        Pl.sovA = Math.min(1, (t - t2) / 0.4);
        const sp = Pl.sovP;
        if (sp) { sp[1] = t > t2 + 0.6 && t < t2 + 1.1 ? 0.75 : 0; Pl.sov.set(sp, 8); }
        if (cross(t2 + 0.05)) { glints(d.sx, -200, 18, 260); Au().play('shimmer', 0.6); }
        f.facing = t > t2 + 0.3 ? -dir : dir;
        f.pose(t > t2 + 0.5 ? K.wave : K.look, 14);
        Pl.later.set(t > t2 + 0.6 ? K.wave : K.idle, 14);
        if (cross(t2 + 0.6)) say(f.x, -230, 'Hi, mister!', '#ffffff', 28);
        m.focus = { x: f.x - dir * 30, y: -170, z: 1.1, k: 4 };
        return false;
      }
      // ---- and time comes back ----
      if (cross(t2 + 1.4)) {
        m.gradeT.sat = 0; o.kv = null; Pl.sovA = 0; Pl.marks.length = 0;
        f.facing = dir;
        Au().play('timeresume', 1); m.flash('255,255,255', 0.7);
        stars(o.x, -90, 22, 380); glints(o.x, -90, 12, 300);
        m.ultFinish(c, 30, dir * 900, -700);
        d.done = t;
      }
      f.pose(K.victory, 12);
      Pl.later.set(K.victory, 12);
      m.focus = { x: d.cx + dir * 60, y: -130, z: 0.95, k: 4 };
      return d.done !== undefined && t - d.done > 0.8;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 110, trail: 'hands', trailT: [0.04, 0.12],
      keys: [[0, K.push0], [0.07, K.push1, U.ease.out], [0.16, K.push1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 56, oy: -60, hw: 44, hh: 34, dmg: 13, kb: [170, -30], stun: 0.32 }],
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 120, trail: 'hands', trailT: [0.04, 0.16],
      keys: [[0, K.spin0], [0.09, K.spin1, U.ease.out], [0.18, K.spin1], [0.3, K.idle]],
      hits: [{ t: 0.08, life: 0.09, ox: 54, oy: -66, hw: 46, hh: 40, dmg: 15, kb: [200, -60], stun: 0.34 }],
    },
    {
      dur: 0.46, cancel: 0.3, lunge: 150, trail: 'footF', trailT: [0.1, 0.24],
      keys: [[0, K.kick0], [0.12, K.kick0], [0.19, K.kick1, U.ease.out], [0.36, K.kick1], [0.46, K.idle]],
      hits: [{ t: 0.19, life: 0.09, ox: 60, oy: -40, hw: 50, hh: 40, dmg: 24, kb: [380, -520], launch: true, heavy: true, ballPow: 1250, ballVy: -620 }],
      fx(f) { if (f.at(0.19)) { Au().play('whoosh', 0.5); const J = f.pup.J; stars(J.fF.x, J.fF.y, 4, 120); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.8, trail: 'feet', trailT: [0.06, 0.26],
    keys: [[0, K.airA], [0.12, K.airA], [0.18, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.16, life: 0.12, ox: 26, oy: -18, hw: 50, hh: 40, dmg: 20, kb: [260, 120], stun: 0.4, ballPow: 1100, ballVy: 500 }],
    fx(f) { if (f.at(0.16)) Au().play('whoosh', 0.5); },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy || 0, M = mio(f), b = ball(f);
    // lost most of a second's worth of health: take it back
    if (ai.ok(REWIND) && M.echo.hp - f.hp > 110 && r < 0.7) { ai.press('ab', REWIND); return true; }
    // the foe overhead: head them
    if (dy < -70 && Math.abs(c.dx || 0) < 150 && ai.ok(HEADER) && r < 0.6) { ai.press('ab', HEADER); return true; }
    // ball at her feet and a lane to the foe: boot it
    if (b && b.held && dist > 130 && dist < 700 && ai.ok(KICK) && r < 0.65) { ai.press('ab', KICK); return true; }
    // nobody's IT yet
    if (!(M.it > 0) && dist > 110 && dist < 480 && ai.ok(TAG) && r < 0.4) { ai.press('ab', TAG); return true; }
    if (dist < 260 && f.onGround && ai.ok(HOP) && r < 0.35) { ai.press('ab', HOP); return true; }
    // a slow ball nearby that she isn't holding: go and get it
    if (b && !b.held && Math.hypot(b.vx, b.vy) < 300 && Math.abs(b.x - f.x) > 40 && Math.abs(b.x - f.x) < 380 && dist > 180 && r < 0.5) { ai.mx = U.sign(b.x - f.x); ai.moveT = 0.2; return true; }
    if (dist > 220 && dist < 700 && ai.ok(KICK) && r < 0.3) { ai.press('ab', KICK); return true; }
    return false;
  }

  const introKeys = [[0, K.hold], [0.5, K.hold], [0.8, K.kick0], [1.0, K.kick1, U.ease.out], [1.4, K.wave], [1.9, K.idle]];

  const MIO = {
    id: 'mio',
    name: 'MIO',
    title: 'One Second Later',
    kanji: '秒',
    element: 'play',
    elementRGB: PLAY_RGB,
    ghostColor: 'rgb(150,190,255)',
    trailRGB: '255,226,170',
    bio: 'The kid who chased her ball into the road the day Juko won. The world stopped, a tall quiet man lifted her onto the curb, and a giant made of light tipped its head at her. Something of it stayed with her: LATER, a little spirit her own size that does everything she does, exactly one second after she does it.',
    unlock: {
      hint: 'Pledge to Juko before the bracket and watch him win it all. On his walk home, a kid chased a ball into the road. She never forgot the giant made of light.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'juko' && ev.winner === 'juko',
    },
    style: { color: CORAL, colorBack: CORAL_B, glowRGB: CORAL_RGB, width: 4.4 },
    colors: { main: '#e8735a', light: '#ffe3d8', dark: '#6e2a1c' },
    stats: { hp: 1020, speed: 600, jump: 1150 },
    dash: { speed: 1550, dur: 0.16, cd: 0.45, air: 1 },
    ai: { range: [50, 220], abilityRate: 1.3, retreat: 0.2, dashRate: 1.1, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back, hair, front },
    onHurt(f) { const b = ball(f); if (b && b.held) { b.held = false; b.vx = U.rand(-260, 260); b.vy = -380; } },
    ambient(f, dt) {
      f.dmgMult = KIT;
      const m = f.m;
      if (!m) return;
      f.size = SIZE; f.pup.scale = SIZE;
      f.pup.fx.inMatch = 1;
      const M = mio(f);
      wrapHitbox(f);
      trackEcho(f, m);
      replay(f, m);
      if (M.it > 0) M.it -= dt;
      if (f.kv && f.kv.q && f.state !== 'ability') f.kv = null;
      // the ball comes out when the fight starts
      if (m.phase === 'fight' && (!M.ball || M.ball.dead)) M.ball = m.addEnt(new Ball(f));
      if (M.ball && f.state !== 'ult') M.ball.hide = false;
      // LATER fades in once there's a second of her to follow
      const show = f.state !== 'ult' && f.hp > 0 && (m.phase === 'fight' || m.phase === 'intro');
      const e = f.pup.fx.echo || (f.pup.fx.echo = { J: null, a: 0 });
      e.J = M.echo.J; e.a = U.damp(e.a, show ? 1 : 0, 4, dt);
    },
    dashFx(f) { stars(f.x, f.y - 30, 2, 80); },
    jumpFx(f) { stars(f.x, f.y - 4, 2, 60); },
    intro(f, tmp, t) {
      // she bounces the ball once, kicks it up, catches it, waves
      SL.samplePose(introKeys, t, tmp);
      if (f.at(1.0)) { Au().play('boing', 0.6); stars(f.x + f.facing * 40, f.y - 30, 4, 120); }
      if (f.at(1.4) && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 170, 'Wanna play?', '#ffe3d8', 24);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, Math.floor(t * 3) % 2 ? K.victory : K.hold);
      if (f.at(0.3)) { stars(f.x, f.y - 100, 10, 200); Au().play('boing', 0.6); }
    },
  };

  SL.Roster.push(MIO);
  SL.MioKit = { K, drawBall, stars, glints, pigtails, SPIRIT, SPIRIT_HEX, CORAL, CORAL_B, HAIR, CLIP, RED, PLAY_RGB, CORAL_RGB, SIZE };
})();
