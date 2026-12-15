/* =====================================================================
   ASTER — The Shape in the Stars (star)
   The constellation Orbit fell out of. For years she has hung over the
   city, a stickman picked out in stars with a hole in the middle where one
   used to be. When Orbit turned the city lights off and everybody looked
   up, she looked back down, saw where her missing star had got to, and came
   down to see for herself. Deep navy, stars on every joint, faint chart
   lines down her limbs, and an empty ring in the middle of her chest.
   Gimmicks:
   - she leaves STARS hanging in the air (up to five): flicked, left at both
     ends of a Shooting Star, spilled by the Ladle, dropped by her combo.
   - CONNECT THE DOTS draws a line through all of them, from her hand, in
     the order she put them up: every line the foe is standing in hurts.
   - TWINKLE puts her inside whichever star is nearest the foe.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 2.5;
  const NAVY = '#26306b', NAVY_B = '#1b2252', RIM = '#8ea4ff', PALE = '#dfe6ff';
  const STAR_RGB = '214,226,255', GLOW_RGB = '140,165,255', GOLD_RGB = '255,226,150', HEART_RGB = '255,90,110';
  const STAR = 0, SHOOT = 1, CONNECT = 2, TWINKLE = 3, LADLE = 4;
  const MAXSTARS = 5;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };

  // ---------------- poses ----------------
  const K = {
    idle: P(-0.02, -0.12, 0.6, 0.9, -0.5, 0.8, 0.3, -0.4, -0.25, -0.3),
    flick0: P(-0.1, 0, -0.4, 1.9, 0.3, 1.2, 0.3, -0.35, -0.3, -0.2),
    flick1: P(0.15, 0, 1.7, 0.1, -0.6, 0.6, 0.4, -0.4, -0.35, -0.2),
    point: P(0.05, -0.25, 2.25, 0.05, -0.8, 0.5, 0.3, -0.3, -0.3, -0.2),
    pointDown: P(0.35, 0.3, 0.9, 0.05, -0.5, 0.6, 0.5, -0.6, -0.4, -0.3),
    crouch: P(0.45, -0.2, -0.6, 0.8, -1.0, 0.8, 1.25, -2.05, -0.35, -1.55),
    streak: P(0.1, -0.2, 2.9, 0.1, 2.7, 0.2, -0.3, -0.1, -0.5, -0.2, 1.3),
    spread: P(0, -0.15, 2.2, 0.1, -2.2, -0.1, 0.5, -0.05, -0.5, -0.05),
    dive: P(0.2, 0.2, 2.6, 0.3, -2.0, 0.4, 0.75, -0.05, -0.3, -1.6),
    knee: P(-0.2, -0.2, 2.6, 0.3, -1.2, 0.6, 1.9, -2.2, -0.2, -0.1),
    palm0: P(-0.05, 0, 0.3, 1.6, 0.5, 1.6, 0.35, -0.4, -0.35, -0.2),
    palm1: P(0.3, 0.05, 1.55, 0.05, 0.2, 1.2, 0.55, -0.5, -0.45, -0.15),
    back0: P(0.0, 0, 2.6, 1.2, 0.5, 1.4, 0.3, -0.35, -0.3, -0.2),
    back1: P(0.35, 0.05, 1.2, 0.1, 0.1, 0.9, 0.6, -0.5, -0.5, -0.15),
    kick0: P(-0.2, -0.1, 1.2, 0.8, -1.2, 0.8, 1.4, -2.0, -0.2, -0.2),
    kick1: P(-0.4, -0.15, 1.5, 0.3, -1.8, 0.3, 1.75, -0.05, -0.25, -0.1),
    airA: P(0.1, 0, 2.2, 0.3, -1.6, 0.4, 0.4, -1.6, -0.4, -1.2),
    airB: P(0.2, 0.1, 1.8, 0.4, -1.2, 0.4, 1.7, -0.1, -0.3, -1.5),
    cup: P(0.1, 0.25, 0.9, 1.5, 0.8, 1.6, 0.3, -0.3, -0.3, -0.2),
    offer: P(-0.1, -0.5, 2.85, 0.2, 2.7, 0.3, 0.25, -0.2, -0.25, -0.1),
    reach: P(-0.1, -0.45, 2.95, 0.05, 0.3, 0.6, 0.3, -0.2, -0.3, -0.1),
    pull: P(0.45, 0.2, 1.0, 0.1, 0.8, 0.2, 0.6, -0.7, -0.5, -0.3),
    kneel: P(0.3, 0.2, 0.9, 1.5, 0.8, 1.6, 1.4, -1.5, 0.05, -1.65),
    sitLook: P(-0.15, -0.55, -0.6, 0.3, -0.9, 0.3, 1.45, -1.3, 1.35, -1.1),
    victory: P(-0.1, -0.4, 2.6, 0.3, -2.4, -0.2, 0.45, -0.1, -0.45, -0.1),
    cutin: P(0.05, -0.25, 2.25, 0.05, -0.8, 0.5, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.15, 0.1, 1.2, 1.4, 1.0, 1.6, 0.6, -0.8, -0.5, -0.4),
    portrait: P(0.0, -0.05, 0.6, 0.9, -0.5, 0.8, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- the element: star (white points, a little gold) ----------------
  function sparkle(x, y, n, sp, layer, rgb) {
    for (let i = 0; i < n; i++) FX.add({ type: 'star', x: x + U.rand(-10, 10), y: y + U.rand(-10, 10), vx: U.rand(-sp, sp), vy: U.rand(-sp, sp * 0.5), drag: 3, life: U.rand(0.25, 0.55), size: U.rand(7, 15), color: rgb || (Math.random() < 0.75 ? STAR_RGB : GOLD_RGB), rot: Math.random() * 6, add: true, layer: layer === undefined ? 1 : layer });
  }
  SL.Elements.star = {
    rgb: STAR_RGB, card: 'star', sfx: 'twinkle',
    hit(x, y, p) { sparkle(x, y, Math.round(3 + 5 * p), 120 + 180 * p); if (p > 0.6) FX.ring(x, y, { r0: 8, r1: 60, life: 0.22, color: STAR_RGB, w: 4 }); },
    jump(x, y) { sparkle(x, y - 4, 2, 60); },
    mote(x, y, vx, vy) { FX.add({ type: 'star', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 2, life: 0.4, size: 7, color: STAR_RGB, rot: Math.random() * 6, add: true }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.star = function (x, y, vx, vy) {
    if (Math.random() < 0.22) FX.add({ type: 'star', x, y, vx: vx * 0.1, vy: vy * 0.1, drag: 3, life: 0.3, size: U.rand(5, 9), color: STAR_RGB, rot: Math.random() * 6, add: true });
  };
  // her sounds: little glass pings, and a long bright sweep for a line being drawn
  const A = SL.Audio;
  if (A && A.SFX) {
    A.SFX.twinkle = function (t, v) {
      v = v || 1;
      const f = 2000 + Math.random() * 900;
      A.tone(t, 0.16, { type: 'sine', f0: f, f1: f * 1.04, gain: 0.05 * v });
      A.tone(t + 0.05, 0.2, { type: 'sine', f0: f * 1.5, f1: f * 1.52, gain: 0.035 * v });
    };
    A.SFX.starline = function (t, v) {
      v = v || 1;
      A.tone(t, 0.22, { type: 'triangle', f0: 700, f1: 2100, gain: 0.05 * v });
      A.noise(t, 0.18, { type: 'highpass', f0: 4500, gain: 0.08 * v });
    };
  }

  // ---------------- drawing a star ----------------
  /** a four-point star with a soft halo at (x, y), radius r */
  function drawStar(ctx, x, y, r, a, rgb, rot, halo) {
    if (a <= 0.01 || r <= 0.2) return;
    rgb = rgb || STAR_RGB;
    ctx.save();
    ctx.globalAlpha *= a;
    if (halo !== false) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
      g.addColorStop(0, 'rgba(' + rgb + ',0.55)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4 + (rot || 0), rr = i % 2 ? r * 0.3 : r; ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); }
    ctx.closePath();
    // a thin navy edge, so a star still shows up against a pale sky
    if (r > 4) { ctx.strokeStyle = 'rgba(38,48,107,0.7)'; ctx.lineWidth = Math.max(1, r * 0.14); ctx.lineJoin = 'round'; ctx.stroke(); }
    ctx.fill();
    ctx.restore();
  }
  /** a line of light between two points */
  function starLine(ctx, ax, ay, bx, by, a, w) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + GLOW_RGB + ',0.45)'; ctx.lineWidth = (w || 3) * 3.4;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,244,255,0.95)'; ctx.lineWidth = w || 3;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.restore();
  }

  // ---------------- look: stars on every joint, and a gap in the chest ----------------
  const JOINT_R = { hF: 3.6, hB: 3.2, eF: 2.6, eB: 2.4, kF: 2.6, kB: 2.4, fF: 3.0, fB: 2.8, sh: 2.8, hip: 2.8 };
  /** a faint glow of nebula behind her */
  function nebula(ctx, pup, J, alpha) {
    const s = J.s, t = pup.t || 0;
    const cx = (J.neck.x + J.hip.x) / 2, cy = (J.neck.y + J.hip.y) / 2;
    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 80 * s);
    g.addColorStop(0, 'rgba(120,140,255,0.16)'); g.addColorStop(1, 'rgba(120,140,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 80 * s, 0, TAU); ctx.fill();
    // a few specks of dust drifting round her
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) {
      const a = i * 1.7 + t * (0.3 + i * 0.05), r = (40 + i * 9) * s;
      ctx.globalAlpha = alpha * (0.3 + 0.3 * Math.sin(t * 3 + i * 2));
      ctx.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, 1.6 * s, 1.6 * s);
    }
    ctx.restore();
  }
  /** the chest: where her missing star used to be (pup.fx.heart fills it, for the ending) */
  function chestGap(ctx, J, s, t, fx) {
    const x = U.lerp(J.neck.x, J.hip.x, 0.32), y = U.lerp(J.neck.y, J.hip.y, 0.32);
    if (fx.heart) {
      const k = Math.min(1, fx.heart);
      drawStar(ctx, x, y, 6 * s * k * (0.9 + 0.1 * Math.sin(t * 4)), 1, HEART_RGB, t * 0.3);
      ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = 'rgb(' + HEART_RGB + ')';
      ctx.beginPath(); ctx.arc(x, y, 2.2 * s, 0, TAU); ctx.fill(); ctx.restore();
      return;
    }
    ctx.save();
    ctx.fillStyle = '#0c1030'; ctx.beginPath(); ctx.arc(x, y, 5.2 * s, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(' + STAR_RGB + ',' + (0.55 + 0.25 * Math.sin(t * 2)).toFixed(3) + ')'; ctx.lineWidth = 1.2 * s;
    ctx.setLineDash([1.8 * s, 2.2 * s]);
    ctx.beginPath(); ctx.arc(x, y, 5.2 * s, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  /** star-chart lines down every limb, a star on each joint, a bright one for a face */
  function chart(ctx, pup, J, alpha) {
    const s = J.s, t = pup.t || 0;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(200,214,255,0.6)'; ctx.lineWidth = 1.1 * s;
    ctx.beginPath();
    ctx.moveTo(J.hB.x, J.hB.y); ctx.lineTo(J.eB.x, J.eB.y); ctx.lineTo(J.sh.x, J.sh.y); ctx.lineTo(J.eF.x, J.eF.y); ctx.lineTo(J.hF.x, J.hF.y);
    ctx.moveTo(J.fB.x, J.fB.y); ctx.lineTo(J.kB.x, J.kB.y); ctx.lineTo(J.hip.x, J.hip.y); ctx.lineTo(J.kF.x, J.kF.y); ctx.lineTo(J.fF.x, J.fF.y);
    ctx.moveTo(J.neck.x, J.neck.y); ctx.lineTo(J.hip.x, J.hip.y);
    ctx.stroke();
    chestGap(ctx, J, s, t, pup.fx);
    let i = 0;
    for (const k in JOINT_R) { i++; const p = J[k]; drawStar(ctx, p.x, p.y, JOINT_R[k] * s * (0.82 + 0.18 * Math.sin(t * 5 + i * 1.3)), 1, STAR_RGB, t * 0.4 + i, i % 3 === 0); }
    // her face: one bright star, a little forward of the middle of her head
    const hx = J.head.x + J.fw.x * 2.5 * s, hy = J.head.y + J.fw.y * 2.5 * s;
    drawStar(ctx, hx, hy, 5.2 * s * (0.9 + 0.1 * Math.sin(t * 3)), 1, STAR_RGB, t * 0.25);
    ctx.restore();
  }

  // ---------------- the stars she leaves hanging ----------------
  /** a star in the air. It flies a little way when flicked (and stings anyone in the way), then hangs */
  class Star {
    constructor(f, x, y, vx, vy, dmg) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.y = y; this.vx = vx || 0; this.vy = vy || 0;
      this.t = 0; this.life = 9; this.dead = false; this.fly = this.vx || this.vy ? 0.3 : 0; this.dmg = dmg || 0; this.hitDone = false;
      this.out = 0; this.rot = Math.random() * 6; this.ph = Math.random() * 6;
    }
    /** finish it off with a little flare (pop) or let it fade (quiet) */
    pop(big) { if (this.out > 0) return; this.out = 0.001; sparkle(this.x, this.y, big ? 10 : 5, big ? 240 : 120); }
    update(dt, m) {
      this.t += dt; this.m = m;
      if (this.out > 0) { this.out += dt; if (this.out > 0.25) this.dead = true; return; }
      if (this.fly > 0) {
        this.fly -= dt;
        this.x += this.vx * dt; this.y += this.vy * dt;
        const k = Math.exp(-5 * dt); this.vx *= k; this.vy *= k;
        this.y = Math.min(this.y, -26); this.x = U.clamp(this.x, 24, m.arena.width - 24);
        if (Math.random() < dt * 30) FX.add({ type: 'star', x: this.x, y: this.y, vx: -this.vx * 0.1, vy: -this.vy * 0.1, drag: 3, life: 0.25, size: 6, color: STAR_RGB, rot: Math.random() * 6, add: true });
        const o = this.f.opp;
        if (this.dmg && !this.hitDone && m.phase === 'fight' && o.hp > 0 && o.state !== 'ultVictim') {
          const hb = o.hurtbox();
          if (Math.abs(this.x - hb.x) < hb.hw + 12 && Math.abs(this.y - hb.y) < hb.hh + 12) {
            this.hitDone = true;
            o.takeHit({ dmg: this.dmg, kb: [150, -60], stun: 0.28, element: 'star', x: this.x - (U.sign(this.vx) || this.f.facing) * 20, kbDir: U.sign(this.vx) || this.f.facing }, this.f, this.x, this.y);
          }
        }
      }
      if (m.phase !== 'fight' && m.phase !== 'ult' && m.phase !== 'ko') this.pop(false);
      if (this.t > this.life) this.pop(false);
    }
    draw(ctx, m) {
      const pin = Math.min(1, this.t * 8), a = this.out > 0 ? 1 - this.out / 0.25 : this.t > this.life - 1 ? (this.life - this.t) * (Math.floor(this.t * 10) % 2 ? 1 : 0.5) : 1;
      const r = 11 * (pin < 1 ? 1.8 - pin * 0.8 : 1) * (0.85 + 0.15 * Math.sin(this.t * 6 + this.ph)) * (this.out > 0 ? 1 + this.out * 4 : 1);
      drawStar(ctx, this.x, this.y, r, a, STAR_RGB, this.rot + this.t * 0.6);
    }
  }
  /** her live stars, oldest first */
  function stars(f) {
    const m = f.m;
    f.stars = (f.stars || []).filter((s) => !s.dead && s.out <= 0 && (!m || m.ents.indexOf(s) >= 0));
    return f.stars;
  }
  function addStar(f, m, x, y, vx, vy, dmg) {
    const list = stars(f);
    const s = m.addEnt(new Star(f, U.clamp(x, 24, m.arena.width - 24), Math.min(y, -26), vx, vy, dmg));
    list.push(s);
    while (list.length > MAXSTARS) list.shift().pop(false);
    Au().play('twinkle', 0.45);
    return s;
  }
  /** test a line from (ax, ay) to (bx, by) against a box; returns the first point inside, or null */
  function segHits(ax, ay, bx, by, hb, pad) {
    const L = Math.hypot(bx - ax, by - ay), n = Math.max(2, Math.ceil(L / 12));
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = ax + (bx - ax) * u, y = ay + (by - ay) * u;
      if (Math.abs(x - hb.x) <= hb.hw + pad && Math.abs(y - hb.y) <= hb.hh + pad) return { x, y };
    }
    return null;
  }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, u = U.clamp(((px - ax) * dx + (py - ay) * dy) / L2, 0, 1);
    return Math.hypot(px - (ax + dx * u), py - (ay + dy * u));
  }

  /** Connect the Dots: the line, drawn star to star, hurting anyone it runs through */
  class Lines {
    constructor(f, pts, list) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.pts = pts; this.list = list; this.t = 0; this.seg = 0; this.hitN = 0; this.dead = false; this.per = 0.07; this.ft = -1; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp, n = this.pts.length - 1;
      const want = Math.min(n, Math.floor(this.t / this.per) + 1);
      while (this.seg < want) {
        const i = this.seg++, a = this.pts[i], b = this.pts[i + 1];
        Au().play('starline', 0.5);
        if (m.phase === 'fight' && o.hp > 0 && o.state !== 'ultVictim') {
          const p = segHits(a.x, a.y, b.x, b.y, o.hurtbox(), 14);
          if (p) {
            const big = this.hitN >= 2;
            const res = o.takeHit({ dmg: 13, kb: big ? [300, -520] : [120, -90], stun: 0.36, launch: big, element: 'star', x: (a.x + b.x) / 2 - (U.sign(b.x - a.x) || f.facing) * 30, kbDir: U.sign(b.x - a.x) || f.facing }, f, p.x, p.y);
            if (res) { this.hitN++; sparkle(p.x, p.y, 8, 220); }
            if (res === 'hit' && this.hitN === 3) say(o.x, o.y - 190, 'CONSTELLATION!', PALE, 30);
          }
        }
        if (i + 1 < this.pts.length && this.list[i]) this.list[i].lit = true;
      }
      if (this.seg >= n && this.ft < 0) {
        this.ft = this.t;
        for (const s of this.list) s.pop(true);
        Au().play('chime', 0.5);
      }
      if (this.ft >= 0 && this.t - this.ft > 0.35) this.dead = true;
    }
    draw(ctx) {
      const a = this.ft >= 0 ? Math.max(0, 1 - (this.t - this.ft) / 0.35) : 1, n = this.pts.length - 1;
      for (let i = 0; i < n; i++) {
        const k = U.clamp((this.t - i * this.per) / this.per, 0, 1);
        if (k <= 0) break;
        const p = this.pts[i], q = this.pts[i + 1];
        starLine(ctx, p.x, p.y, p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k, a, 3);
      }
    }
  }

  /** The Ladle: seven stars drawn on the floor around the foe, and then it scoops */
  const LADLE_PTS = [[-62, -4], [62, -4], [70, -64], [-70, -64], [-112, -98], [-170, -118], [-232, -126]];
  const LADLE_LINES = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]];
  class Ladle {
    constructor(f, x, dir) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.dir = dir; this.t = 0; this.dead = false; this.scoop = -1; this.hitDone = false; }
    pt(i) {
      const p = LADLE_PTS[i];
      // once it scoops, the bowl swings up round the end of the handle
      let x = p[0] * this.dir, y = p[1];
      if (this.scoop >= 0) {
        const k = U.ease.out(Math.min(1, this.scoop / 0.22)), ang = -this.dir * 1.15 * k;
        const hx = LADLE_PTS[6][0] * this.dir, hy = LADLE_PTS[6][1], dx = x - hx, dy = y - hy;
        x = hx + dx * Math.cos(ang) - dy * Math.sin(ang); y = hy + dx * Math.sin(ang) + dy * Math.cos(ang);
      }
      return { x: this.x + x, y };
    }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp;
      if (m.phase !== 'fight' && this.scoop < 0) { this.dead = true; return; }
      const n = Math.min(7, Math.floor(this.t / 0.06) + 1);
      if (n !== this.n) { this.n = n; Au().play('twinkle', 0.3); }
      if (this.t >= 0.75 && this.scoop < 0) {
        this.scoop = 0;
        Au().play('starline', 1); Au().play('whoosh', 0.7);
        const inBowl = Math.abs(o.x - this.x) < 82 && o.y > -140;
        if (inBowl && o.hp > 0 && o.state !== 'ultVictim') {
          const res = o.takeHit({ dmg: 22, kb: [this.dir * -120, -1150], stun: 0.6, launch: true, heavy: true, unblockable: true, clash: false, element: 'star', x: this.x, kbDir: -this.dir }, f, o.x, o.y - 40);
          if (res === 'hit') { say(o.x, o.y - 200, 'SCOOPED!', PALE, 30); m.cam.shake(6); }
        }
        sparkle(this.x, -40, 14, 300);
      }
      if (this.scoop >= 0) {
        this.scoop += dt;
        // it spills two of its stars as it goes
        if (this.scoop > 0.24 && !this.spilt) {
          this.spilt = true;
          if (m.phase === 'fight') for (const i of [2, 3]) { const p = this.pt(i); addStar(f, m, p.x, p.y - 30); }
        }
        if (this.scoop > 0.5) this.dead = true;
      }
    }
    draw(ctx) {
      const a = this.scoop >= 0 ? Math.max(0, 1 - Math.max(0, this.scoop - 0.25) / 0.25) : 1, n = this.n || 0;
      const warn = this.scoop < 0 && Math.floor(this.t * 10) % 2 ? 1 : 0.75;
      for (const [i, j] of LADLE_LINES) { if (i >= n || j >= n) continue; const p = this.pt(i), q = this.pt(j); starLine(ctx, p.x, p.y, q.x, q.y, a * 0.8 * warn, 2.4); }
      for (let i = 0; i < n; i++) { const p = this.pt(i); drawStar(ctx, p.x, p.y, 8 * (0.85 + 0.15 * Math.sin(this.t * 8 + i)), a, STAR_RGB, this.t + i); }
    }
  }

  const ICON = {
    star: (ctx, s) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 0.12 : 0.42; ctx.lineTo(Math.cos(a) * r * s, Math.sin(a) * r * s); } ctx.closePath(); ctx.fill(); },
    shoot: (ctx, s) => { ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(-0.42 * s, 0.3 * s); ctx.lineTo(0.18 * s, -0.12 * s); ctx.stroke(); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 0.07 : 0.2; ctx.lineTo(0.24 * s + Math.cos(a) * r * s, -0.18 * s + Math.sin(a) * r * s); } ctx.closePath(); ctx.fill(); },
    connect: (ctx, s) => { const P2 = [[-0.38, 0.3], [-0.1, -0.2], [0.18, 0.1], [0.4, -0.32]]; ctx.lineWidth = 0.06 * s; ctx.beginPath(); P2.forEach((p, i) => (i ? ctx.lineTo(p[0] * s, p[1] * s) : ctx.moveTo(p[0] * s, p[1] * s))); ctx.stroke(); for (const p of P2) { ctx.beginPath(); ctx.arc(p[0] * s, p[1] * s, 0.08 * s, 0, TAU); ctx.fill(); } },
    twinkle: (ctx, s) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.4, r = i % 2 ? 0.1 : 0.3; ctx.lineTo(-0.12 * s + Math.cos(a) * r * s, -0.1 * s + Math.sin(a) * r * s); } ctx.closePath(); ctx.fill(); ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.moveTo(0.05 * s, 0.08 * s); ctx.lineTo(0.38 * s, 0.4 * s); ctx.stroke(); },
    ladle: (ctx, s) => { const P2 = [[-0.12, 0.3], [0.32, 0.3], [0.36, 0.0], [-0.16, 0.0], [-0.26, -0.16], [-0.34, -0.3], [-0.44, -0.36]]; ctx.lineWidth = 0.05 * s; ctx.beginPath(); P2.forEach((p, i) => (i ? ctx.lineTo(p[0] * s, p[1] * s) : ctx.moveTo(p[0] * s, p[1] * s))); ctx.moveTo(-0.12 * s, 0.3 * s); ctx.lineTo(-0.16 * s, 0); ctx.stroke(); for (const p of P2) { ctx.beginPath(); ctx.arc(p[0] * s, p[1] * s, 0.06 * s, 0, TAU); ctx.fill(); } },
  };

  /** where Connect the Dots would run right now: her hand, then the stars in the order she put them up */
  function path(f) {
    const J = f.pup.J, out = [{ x: J.hF.x, y: J.hF.y }];
    for (const s of stars(f)) out.push({ x: s.x, y: s.y });
    return out;
  }
  function nearestStar(f, x, y) {
    let best = null, bd = 1e9;
    for (const s of stars(f)) { const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = s; } }
    return best;
  }

  const abilities = [
    {
      id: 'star', name: 'Star Seed', cd: 1.6,
      desc: 'Flicks a star off her fingertip. It stings anyone it flies through, then stops and hangs there, twinkling, for nine seconds. She can keep five up at once: the sixth puts the oldest out.',
      icon: ICON.star,
      ai: { range: [0, 420], w: 0.9, poke: true },
      start(f) { f.vx *= 0.4; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.4; } },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.08 ? K.flick0 : K.flick1, t < 0.08 ? 30 : 40);
        if (f.at(0.08)) {
          const J = f.pup.J;
          addStar(f, m, J.hF.x + f.facing * 10, J.hF.y, f.facing * 1300, f.onGround ? -260 : 120, 10);
          sparkle(J.hF.x, J.hF.y, 4, 120);
        }
        if (t >= 0.26) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'shoot', name: 'Shooting Star', cd: 4.2,
      desc: 'Becomes a shooting star for a moment and streaks straight through the foe, hitting on the way. She leaves a star where she set off and another where she stops.',
      icon: ICON.shoot,
      ai: { range: [120, 520], w: 0.9 },
      start(f, m) { f.vx = 0; f.d.x0 = f.x; f.d.y0 = f.y; },
      update(f, t, dt, m) {
        const d = f.d, W = m.arena.width;
        if (t < 0.1) {
          f.pose(K.crouch, 30); f.vx = 0;
          if (!f.onGround) { f.vy = 0; f.grav = 0; }
          return false;
        }
        if (!d.go) {
          d.go = true; f.passThrough = true; f.grav = 0; f.vy = 0;
          f.face();
          addStar(f, m, f.x, f.y - 70);
          f.hitbox({ ox: 30, oy: -60, hw: 50, hh: 44, life: 0.24, dmg: 18, kb: [380, -220], stun: 0.42, element: 'star' });
          Au().play('starline', 1); Au().play('whoosh', 0.8);
        }
        if (t < 0.34) {
          f.vx = f.facing * 1500; f.vy = 0;
          f.pose(K.streak, 40);
          for (let i = 0; i < 2; i++) FX.add({ type: 'star', x: f.x - f.facing * U.rand(10, 60), y: f.y - 60 + U.rand(-14, 14), vx: -f.facing * U.rand(40, 160), vy: U.rand(-40, 40), drag: 3, life: U.rand(0.3, 0.5), size: U.rand(6, 12), color: Math.random() < 0.8 ? STAR_RGB : GOLD_RGB, rot: Math.random() * 6, add: true });
          if (f.x < 40 || f.x > W - 40) d.wall = true;
          return false;
        }
        if (!d.end) { d.end = true; f.vx = f.facing * 200; f.passThrough = false; f.grav = 1; addStar(f, m, f.x, f.y - 70); }
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.pose(K.spread, 22);
        return t >= 0.5;
      },
      cancel(f) { f.passThrough = false; f.grav = 1; },
    },
    {
      id: 'connect', name: 'Connect the Dots', cd: 5,
      desc: 'Draws a line of light from her hand through every star she has up, in the order she put them there. Every line the foe is standing in hits them, and the third one launches. It uses the stars up.',
      icon: ICON.connect,
      ai: { range: [0, 900], w: 0.6, cond: (f) => stars(f).length >= 2 },
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.3; } },
      update(f, t, dt, m) {
        const d = f.d;
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(K.point, 26);
        if (f.at(0.12)) {
          const list = stars(f).slice(), pts = path(f);
          if (list.length) { d.L = m.addEnt(new Lines(f, pts, list)); d.end = 0.12 + list.length * 0.07 + 0.08; f.stars = []; }
          else {
            // nothing to connect: just a flare off her fingertip
            const J = f.pup.J; sparkle(J.hF.x, J.hF.y, 8, 200);
            f.hitbox({ ox: 46, oy: -100, hw: 40, hh: 40, life: 0.08, dmg: 8, kb: [160, -80], stun: 0.3, element: 'star' });
            Au().play('twinkle', 0.8); d.end = 0.34;
          }
        }
        if (t >= Math.max(0.36, d.end || 0)) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'twinkle', name: 'Twinkle', cd: 4.5,
      desc: 'Goes out like a star and comes back on inside whichever of her stars is nearest the foe, already kicking. With no stars up, she comes out of the sky right over them.',
      icon: ICON.twinkle,
      ai: { range: [160, 1000], w: 0.8 },
      start(f) { f.vx = 0; f.passThrough = true; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width;
        if (t < 0.12) {
          const k = 1 - t / 0.12;
          f.kv = { q: 1, sx: k, sy: k };
          f.vx = 0; if (!f.onGround) { f.vy = 0; f.grav = 0; }
          f.pose(K.spread, 30);
          if (f.at(0.02)) { Au().play('twinkle', 0.9); sparkle(f.x, f.y - 60, 6, 140); }
          return false;
        }
        if (!d.jumped) {
          d.jumped = true;
          const s = nearestStar(f, o.x, o.y - 60);
          let tx, ty;
          if (s) { tx = s.x; ty = s.y; s.pop(true); f.stars = stars(f).filter((q) => q !== s); }
          else { tx = o.x - (U.sign(o.x - f.x) || f.facing) * 30; ty = -260; }
          f.x = U.clamp(tx, 30, W - 30); f.y = Math.min(0, ty + 60); f.onGround = f.y >= 0;
          f.facing = U.sign(o.x - f.x) || f.facing;
          sparkle(f.x, f.y - 60, 10, 220);
          Au().play('chime', 0.4);
        }
        if (t < 0.22) { const k = (t - 0.12) / 0.1; f.kv = { q: 1, sx: k, sy: k }; f.pose(K.spread, 30); return false; }
        f.kv = null; f.passThrough = false;
        if (!d.atk) {
          d.atk = true; d.air = !f.onGround;
          f.face();
          if (d.air) {
            const dx = o.x - f.x;
            f.vx = U.clamp(dx / 0.35, -700, 700); f.vy = 1300; f.grav = 1;
            f.hitbox({ ox: 18, oy: -20, hw: 46, hh: 52, life: 0.4, dmg: 20, kb: [320, -320], stun: 0.45, launch: true, element: 'star' });
          } else {
            f.vx = f.facing * 260; f.vy = -500; f.onGround = false;
            f.hitbox({ ox: 34, oy: -70, hw: 44, hh: 50, life: 0.12, dmg: 18, kb: [260, -560], stun: 0.45, launch: true, element: 'star' });
          }
          Au().play('whoosh', 0.7);
        }
        f.pose(d.air ? K.dive : K.knee, 34);
        if (f.onGround && t > 0.3 && !d.land) { d.land = t; FX.dust(f.x, 0, 6); f.vx = 0; }
        return (d.land !== undefined && t - d.land > 0.12) || t > 1.1;
      },
      cancel(f) { f.kv = null; f.passThrough = false; f.grav = 1; },
    },
    {
      id: 'ladle', name: 'The Ladle', cd: 10,
      desc: 'Picks out seven stars on the floor in the shape of a ladle, with the bowl right under the foe. A moment later it scoops: anyone still in the bowl goes straight up, guard or no guard. It spills two stars on the way.',
      icon: ICON.ladle,
      ai: { setup: true, range: [100, 760], w: 0.6, ground: true, cond: (f, o) => o.onGround },
      ground: true,
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.pose(K.pointDown, 24);
        if (f.at(0.16)) {
          const o = f.opp, W = m.arena.width;
          const dir = U.sign(o.x - f.x) || f.facing;
          m.addEnt(new Ladle(f, U.clamp(o.x, 90, W - 90), dir));
          Au().play('chime', 0.5);
        }
        return t >= 0.4;
      },
    },
  ];

  // ---------------- ultimate: DRAW YOUR CONSTELLATION ----------------
  const UJ = ['head', 'sh', 'eF', 'hF', 'eB', 'hB', 'hip', 'kF', 'fF', 'kB', 'fB'];
  const UL = [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6], [6, 7], [7, 8], [6, 9], [9, 10]];
  /** the night: a sky full of stars, and the stars and lines on the foe */
  class Night {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.dead = false; this.t = 0; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c) this.dead = true; }
    draw(ctx, m) {
      const d = this.c.d, o = this.c.o, J = o.pup.J, a = d.skyA || 0;
      if (a > 0.01) {
        m.cam.screen(ctx);
        ctx.save(); ctx.globalAlpha = a;
        SL.Art.stars(ctx, 31, 160, m.t, 0, 1280, 0, 560);
        ctx.restore();
        m.cam.world(ctx);
      }
      const pts = UJ.map((k) => J[k]);
      for (let i = 0; i < Math.min(d.lines || 0, UL.length); i++) { const [p, q] = UL[i]; starLine(ctx, pts[p].x, pts[p].y, pts[q].x, pts[q].y, d.lineA === undefined ? 1 : d.lineA, 3); }
      for (let i = 0; i < Math.min(d.n || 0, pts.length); i++) drawStar(ctx, pts[i].x, pts[i].y, (i === 0 ? 11 : 8) * (0.85 + 0.15 * Math.sin(m.t * 7 + i)), d.lineA === undefined ? 1 : d.lineA, STAR_RGB, m.t + i);
    }
  }
  const ultimate = {
    name: 'Draw Your Constellation',
    kanji: '星座',
    desc: 'Night falls. A star lands on every joint of the foe, one at a time, and every line she draws between them hurts. Then she hangs the whole picture up in the sky... and pulls it back down. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { const P2 = [[0, -0.4], [0, -0.1], [-0.3, -0.2], [0.3, -0.2], [0, 0.15], [-0.22, 0.42], [0.22, 0.42]]; ctx.lineWidth = 0.05 * s; ctx.beginPath(); for (const [i, j] of [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [4, 6]]) { ctx.moveTo(P2[i][0] * s, P2[i][1] * s); ctx.lineTo(P2[j][0] * s, P2[j][1] * s); } ctx.stroke(); for (const p of P2) { ctx.beginPath(); ctx.arc(p[0] * s, p[1] * s, 0.07 * s, 0, TAU); ctx.fill(); } },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, cx: U.clamp((f.x + o.x) / 2, 300, W - 300), n: 0, lines: 0, skyA: 0 };
      for (const s of stars(f)) s.pop(false);
      m.addEnt(new Night(c));
      Au().play('chime', 0.8);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const ox = d.cx + dir * 110;
      // ---- night falls ----
      if (t < 0.6) {
        m.gradeT.dark = Math.min(0.85, t * 1.6); d.skyA = Math.min(1, t * 1.8);
        o.x = U.damp(o.x, ox, 8, dt); o.y = U.damp(o.y, 0, 10, dt); o.onGround = true; o.pup.set(PO.hurt, 8); o.facing = -dir;
        f.x = U.damp(f.x, d.cx - dir * 120, 8, dt); f.y = U.damp(f.y, 0, 10, dt); f.facing = dir;
        f.pose(K.reach, 12);
        m.focus = { x: d.cx, y: -110, z: 1.1, k: 6 };
        return false;
      }
      m.gradeT.dark = 0.85; d.skyA = 1;
      // ---- a star on every joint ----
      if (t < 1.95) {
        const n = Math.min(UJ.length, Math.floor((t - 0.6) / 0.12) + 1);
        if (n !== d.n) {
          d.n = n;
          const p = o.pup.J[UJ[n - 1]];
          m.ultHit(c, 3, { stop: 0.03, shake: 3, sfx: 'twinkle', power: 0.4 });
          sparkle(p.x, p.y, 5, 160);
          SL.copyPose(o._tmp2, n % 2 ? PO.hurt : PO.hurt2); o._tmp2[10] = (n % 2 ? 1 : -1) * 0.12; o.pup.set(o._tmp2, 20);
        }
        f.pose(n % 2 ? K.point : K.flick1, 26);
        m.focus = { x: o.x, y: -100, z: 1.3, k: 6 };
        return false;
      }
      // ---- and the lines between them ----
      if (t < 2.95) {
        const n = Math.min(UL.length, Math.floor((t - 1.95) / 0.09) + 1);
        if (n !== d.lines) { d.lines = n; m.ultHit(c, 2, { stop: 0.02, shake: 2, sfx: 'starline', power: 0.35 }); }
        o.pup.set(K.spread, 6);
        f.pose(K.point, 16);
        m.focus = { x: o.x, y: -100, z: 1.25, k: 5 };
        return false;
      }
      // ---- she hangs it up in the sky ----
      if (t < 3.75) {
        if (cross(2.95)) { Au().play('chime', 1); Au().play('whoosh', 0.6); }
        const k = U.ease.inOut(U.clamp((t - 2.95) / 0.7, 0, 1));
        o.y = -330 * k; o.onGround = false; o.vy = 0;
        o.pup.set(K.spread, 8);
        f.pose(K.offer, 10);
        m.focus = { x: (f.x + o.x) / 2, y: -230, z: 0.95, k: 4 };
        return false;
      }
      // ---- and pulls it back down ----
      if (cross(3.75)) { f.pup.snap(K.pull); Au().play('whoosh', 1); }
      f.pose(t < 4.1 ? K.pull : K.victory, 14);
      if (t < 3.92) { o.y = U.lerp(-330, 0, U.ease.in(U.clamp((t - 3.75) / 0.17, 0, 1))); o.pup.set(K.spread, 8); }
      if (cross(3.92)) {
        o.y = 0;
        m.flash('220,230,255', 0.8);
        Au().play('boom', 0.8); Au().play('chime', 1);
        m.ultFinish(c, 30, dir * 760, -760);
        sparkle(o.x, -60, 30, 520);
        FX.ring(o.x, -20, { r0: 20, r1: 220, life: 0.4, color: STAR_RGB, w: 8 });
        d.lineA = 1;
      }
      if (d.lineA !== undefined) d.lineA = Math.max(0, d.lineA - dt * 3);
      if (t > 4.0) { m.gradeT.dark = Math.max(0, 0.85 - (t - 4.0) * 1.4); d.skyA = Math.max(0, 1 - (t - 4.0) * 1.6); }
      m.focus = { x: d.cx, y: -120, z: 1.0, k: 4 };
      return t >= 4.8;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 120, trail: 'handF', trailT: [0.04, 0.12],
      keys: [[0, K.palm0], [0.07, K.palm1, U.ease.out], [0.16, K.palm1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 60, oy: -72, hw: 44, hh: 34, dmg: 18, kb: [150, -30], stun: 0.32 }],
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 130, trail: 'handF', trailT: [0.05, 0.14],
      keys: [[0, K.back0], [0.08, K.back1, U.ease.out], [0.19, K.back1], [0.3, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 58, oy: -76, hw: 44, hh: 36, dmg: 20, kb: [210, -50], stun: 0.34 }],
    },
    {
      dur: 0.5, cancel: 0.32, lunge: 160, trail: 'footF', trailT: [0.1, 0.26],
      keys: [[0, K.kick0], [0.12, K.kick0], [0.2, K.kick1, U.ease.out], [0.38, K.kick1], [0.5, K.idle]],
      hits: [{ t: 0.2, life: 0.09, ox: 74, oy: -96, hw: 54, hh: 46, dmg: 30, kb: [420, -500], launch: true, heavy: true }],
      fx(f, t, dt, m) {
        // the finisher leaves a star where it landed
        if (f.at(0.2)) { const J = f.pup.J; Au().play('whoosh', 0.6); sparkle(J.fF.x, J.fF.y, 5, 140); if (f.m) addStar(f, f.m, J.fF.x + f.facing * 30, J.fF.y - 20); }
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.5, trail: 'footF', trailT: [0.06, 0.24],
    keys: [[0, K.airA], [0.1, K.airA], [0.16, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.15, life: 0.1, ox: 44, oy: -36, hw: 54, hh: 44, dmg: 26, kb: [320, -180], stun: 0.4 }],
    fx(f) { if (f.at(0.15)) Au().play('whoosh', 0.5); },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = Math.abs(c.dy || 0), list = stars(f), oc = o.center();
    // the foe is standing in the picture: draw it
    if (list.length >= 2 && ai.ok(CONNECT)) {
      const P2 = path(f);
      let near = 0;
      for (let i = 0; i < P2.length - 1; i++) if (segDist(oc.x, oc.y, P2[i].x, P2[i].y, P2[i + 1].x, P2[i + 1].y) < 60) near++;
      if (near >= 1 && r < 0.75) { ai.press('ab', CONNECT); return true; }
      if (list.length >= 4 && r < 0.3) { ai.press('ab', CONNECT); return true; }
    }
    // a star right by them: come out of it
    if (dist > 220 && ai.ok(TWINKLE)) {
      const s = nearestStar(f, oc.x, oc.y);
      if (s && Math.hypot(s.x - oc.x, s.y - oc.y) < 240 && r < 0.5) { ai.press('ab', TWINKLE); return true; }
    }
    if (dist > 140 && dist < 760 && f.onGround && o.onGround && ai.ok(LADLE) && r < 0.3) { ai.press('ab', LADLE); return true; }
    if (dist > 130 && dist < 520 && dy < 160 && ai.ok(SHOOT) && r < 0.35) { ai.press('ab', SHOOT); return true; }
    if (list.length < 4 && dist > 150 && ai.ok(STAR) && r < 0.5) { ai.press('ab', STAR); return true; }
    if (dist > 400 && ai.ok(TWINKLE) && r < 0.2) { ai.press('ab', TWINKLE); return true; }
    return false;
  }

  const introKeys = [[0, K.offer], [0.6, K.offer], [1.0, K.spread, U.ease.out], [1.5, K.idle]];

  const ASTER = {
    id: 'aster',
    name: 'ASTER',
    title: 'The Shape in the Stars',
    kanji: '星',
    element: 'star',
    elementRGB: GLOW_RGB,
    ghostColor: 'rgb(140,165,255)',
    trailRGB: '214,226,255',
    bio: 'The constellation Orbit fell out of. For years she hung over the city with a hole in her chest where a star used to be. The night Orbit switched the lights off and everybody looked up, she looked back down, saw where her star had got to, and came down to see for herself.',
    unlock: {
      hint: 'Pledge to Orbit before the bracket and watch them win it all. Orbit fell out of the night sky as a child. Something up there noticed.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'orbit' && ev.winner === 'orbit',
    },
    style: { color: NAVY, colorBack: NAVY_B, glowRGB: GLOW_RGB, width: 4.8, rim: RIM, rimW: 1.6 },
    colors: { main: '#3b4ab0', light: PALE, dark: '#11163a' },
    stats: { hp: 1300, speed: 540, jump: 1150 },
    dash: { speed: 1500, dur: 0.17, cd: 0.5, air: 1 },
    ai: { range: [60, 240], abilityRate: 1.3, retreat: 0.3, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back: nebula, front: chart },
    ambient(f, dt) {
      f.dmgMult = KIT;
      if (f.kv && f.kv.q && f.state !== 'ability') f.kv = null;
    },
    dashFx(f) { sparkle(f.x, f.y - 60, 3, 100); },
    jumpFx(f) { sparkle(f.x, f.y - 4, 2, 70); },
    intro(f, tmp, t) {
      // she comes down out of the sky like a star falling, and lands softly
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.05)) { Au().play('twinkle', 0.8); }
      if (t < 0.6 && Math.random() < 0.5) FX.add({ type: 'star', x: f.x + U.rand(-30, 30), y: f.y - U.rand(0, 140), vx: 0, vy: -60, drag: 2, life: 0.4, size: U.rand(6, 11), color: STAR_RGB, rot: Math.random() * 6, add: true });
      if (f.at(0.6)) { sparkle(f.x, f.y - 70, 12, 220); Au().play('chime', 0.6); }
      if (f.at(1.0) && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 200, 'Hello, down here.', PALE, 24);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.5 ? K.offer : K.victory);
      if (f.at(0.5)) { sparkle(f.x, f.y - 120, 14, 220); Au().play('chime', 0.7); }
    },
  };

  SL.Roster.push(ASTER);
  SL.AsterKit = { K, drawStar, starLine, sparkle, chestGap, STAR_RGB, GLOW_RGB, GOLD_RGB, HEART_RGB, NAVY, PALE, UJ, UL };
})();
