/* =====================================================================
   EPIC FIGHTS (a Settings toggle, on by default)
   Show, not rules: nothing in here does a point of damage.
   - whoever's sent flying goes THROUGH what's standing in the way, leaves
     a wake behind them and a crater where they come down
   - now and then a blow lands so well that it takes the fight somewhere
     else: through three buildings, one more for the road, and down into the
     next place (epic-places.js)
   Take the two files out and the game's the same without them: everything
   else asks for m.epic first.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, { PLACES, earth, stars, cloud, glow, boil } = SL.EpicPlaces, Au = () => SL.Audio, TAU = Math.PI * 2, { sin, cos, min, max, abs, floor, random } = Math, { r01 } = SL.Arenas.Page.kit;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(','), ease = (u) => { u = U.clamp(u, 0, 1); return u * u * (3 - 2 * u); }, flung = (f) => f.state === 'launched' || f.state === 'ko';
  /** the least a fight goes on before it can go anywhere else, in seconds: to begin with, and between two */
  const FIRST = 12, AGAIN = 20, SLOT = 500;

  /** bits of whatever that was */
  function chunks(x, y, w, h, n, P, vx, up) {
    for (let i = 0; i < n; i++) FX.add({ type: 'rock', x: x + U.rand(-w / 2, w / 2), y: y + U.rand(-h / 2, h / 2), vx: vx * U.rand(0.1, 1) + U.rand(-190, 190), vy: U.rand(-1, 0.15) * (up || 620), ay: 2100, life: U.rand(0.7, 1.3), size: U.rand(5, 15), rot: random() * 6, vr: U.rand(-14, 14), add: false, floor: 0, fill: P[floor(random() * 2)], color: rgb(P[2]) });
  }
  const puff = (x, y, w, n, c, s) => { for (let i = 0; i < n; i++) FX.add({ type: 'smoke', x: x + U.rand(-w, w), y: y - random() * 30, vx: U.rand(-1, 1) * 260 * (s || 1), vy: U.rand(-130, -10), drag: 2.2, life: U.rand(0.6, 1.3), size: 16 * (s || 1), size1: 62 * (s || 1), color: c, add: false, alpha: 0.75 }); };

  /** the air getting out of the way: a bow shock in front of them, and a wake behind */
  function wake(ctx, x, y, a, k, t, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round'; const L = 250 * k;
    for (let i = 0; i < 7; i++) { const o = (i - 3) * 13, l = L * (0.45 + 0.55 * r01(i, floor(t * 24))) * (1 - abs(i - 3) * 0.13); ctx.strokeStyle = i % 2 ? '#ffffff' : col; ctx.globalAlpha = 0.85 - abs(i - 3) * 0.14; ctx.lineWidth = 6.5 - abs(i - 3) * 1.3; ctx.beginPath(); ctx.moveTo(-26, o); ctx.lineTo(-26 - l, o * 0.55); ctx.stroke(); }
    for (let i = 0; i < 2; i++) { const r = 62 + i * 20 + sin(t * 50 + i) * 3; ctx.globalAlpha = (0.75 - i * 0.32) * min(1, k); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7 - i * 3; ctx.beginPath(); ctx.ellipse(-r * 0.42, 0, r, r * 0.92, 0, -1.05, 1.05); ctx.stroke(); } ctx.restore();
  }

  /** where somebody came down */
  class Crater {
    constructor(x, w, P, dark) { this.kind = 'fx'; this.layer = 'back'; this.raw = true; this.x = x; this.w = w; this.P = P; this.dark = dark; this.t = 0; this.life = 11; this.sd = random() * 99; const s = this.sd; this.R = Array.from({ length: 9 }, (_, i) => [(i / 8) * 2 - 1, r01(i, s), r01(i, s + 3)]); }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const { w, P, R } = this, k = min(1, this.t / 0.07), a = min(1, (this.life - this.t) / 1.5); ctx.save(); ctx.globalAlpha = a; ctx.translate(this.x, 2); ctx.lineJoin = 'round';
      // split ground, running out from it
      ctx.strokeStyle = P[2]; ctx.lineWidth = 3.4; ctx.beginPath(); for (const [u, b, c] of R) { const e = abs(u); let x = u * w * 0.9, y = 6 + b * 12; ctx.moveTo(x, y); for (let i = 0; i < 3; i++) { x += (u < 0 ? -1 : 1) * w * (0.16 + 0.1 * b) * (0.5 + e) * k; y += (i % 2 ? -1 : 1) * (4 + c * 9); ctx.lineTo(x, y); } } ctx.stroke();
      ctx.fillStyle = P[2]; ctx.beginPath(); ctx.ellipse(0, 9, w * k, 17, 0, 0, TAU); ctx.fill(); ctx.fillStyle = P[1]; ctx.globalAlpha = a * 0.55; ctx.beginPath(); ctx.ellipse(0, 14, w * 0.74 * k, 10, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = a;
      // and slabs of it stood on end round the edge
      for (const [u, b, c] of R) { if (abs(u) < 0.3) continue; const s = (17 + b * 30) * k, x = u * w * (0.94 + c * 0.14), l = u * 0.6; ctx.save(); ctx.translate(x, 7); ctx.rotate(l); ctx.fillStyle = P[0]; ctx.strokeStyle = P[2]; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(-s * 0.55, 6); ctx.lineTo(-s * 0.34, -s * 0.8); ctx.lineTo(s * 0.16, -s); ctx.lineTo(s * 0.55, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = P[1]; ctx.beginPath(); ctx.moveTo(s * 0.02, -s * 0.7); ctx.lineTo(s * 0.16, -s + 3); ctx.lineTo(s * 0.5, 5); ctx.lineTo(s * 0.1, 5); ctx.fill(); ctx.restore(); }
      ctx.restore();
    }
  }

  // =====================================================================
  // something big to go through. Cut open where they've been through it
  // =====================================================================
  function mass(ctx, F, T, px, dir, t) {
    const { x, w, h, sd } = T, L = x - w / 2, R = x + w / 2, top = -h; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = F.line; ctx.lineWidth = 4;
    const sh = T.hit ? sin(t * 80) * max(0, 0.3 - (t - T.hit)) * 26 : 0; ctx.translate(sh, 0); ctx.fillStyle = F.fill; ctx.beginPath();
    if (F.kind === 'rock') { ctx.moveTo(L - 40, 60); for (let i = 0; i <= 9; i++) ctx.lineTo(L + 34 * (r01(i, sd) - 0.5) + (i > 7 ? 26 : 0), 60 - ((h + 60) * i) / 9); for (let i = 9; i >= 0; i--) ctx.lineTo(R + 34 * (r01(i, sd + 5) - 0.5) - (i > 7 ? 30 : 0), 60 - ((h + 60) * i) / 9); ctx.lineTo(R + 40, 60); } else ctx.rect(L, top, w, h + 60);
    ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 0.16; ctx.fillStyle = F.dark; ctx.fillRect(R - w * 0.24, top + 4, w * 0.24 - 3, h + 50); ctx.globalAlpha = 1;
    if (F.kind === 'rock') { ctx.lineWidth = 3; for (let i = 1; i < 15; i++) { const y = -((h * i) / 15) + r01(i, sd) * 20, a = r01(i, sd + 2); ctx.beginPath(); ctx.moveTo(L + 18 + a * w * 0.3, y); ctx.lineTo(L + 60 + a * w * 0.7, y + 5); ctx.stroke(); } }
    else if (F.kind === 'tile') { ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.strokeStyle = F.win[1]; ctx.beginPath(); for (let y = top + 40; y < 40; y += 40) { ctx.moveTo(L + 3, y); ctx.lineTo(R - 3, y); } for (let i = 1; i < w / 70; i++) { ctx.moveTo(L + i * 70, top); ctx.lineTo(L + i * 70, 50); } ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = '#2f8f74'; ctx.fillRect(L + 2, -560, w - 4, 34); ctx.fillRect(L + 2, -150, w - 4, 16); }
    else for (let r = 0; r * 74 + 60 < h; r++) for (let c = 0; c < floor((w - 30) / 62); c++) { const v = r01(r * 13 + c, sd); ctx.fillStyle = v > 0.42 ? F.win[0] : F.win[1]; ctx.fillRect(L + 24 + c * 62, top + 34 + r * 74, 38, 46); ctx.lineWidth = 2; ctx.strokeStyle = F.line; ctx.strokeRect(L + 24 + c * 62, top + 34 + r * 74, 38, 46); }
    if (T.hit) {
      // the way through: dark inside, floors and all, as far as they've got
      const a = dir > 0 ? L : R, b = U.clamp(px + dir * 46, L, R), out = abs(b - (dir > 0 ? R : L)) < 1, y = T.y, n = max(2, floor(abs(b - a) / 34)), up = [], dn = []; for (let i = 0; i <= n; i++) { const X = a + ((b - a) * i) / n, f = i === 0 || (i === n && out) ? 1.5 : 1; up.push([X, y - (66 + 30 * r01(i, sd + 7)) * f]); dn.push([X, y + (62 + 30 * r01(i, sd + 8)) * f]); }
      ctx.fillStyle = F.dark; ctx.strokeStyle = F.line; ctx.lineWidth = 5; ctx.beginPath(); up.forEach(([p, q]) => ctx.lineTo(p, q)); if (!out) ctx.lineTo(b + dir * 34, y); dn.reverse().forEach(([p, q]) => ctx.lineTo(p, q)); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (F.kind !== 'rock') { ctx.save(); ctx.clip(); ctx.strokeStyle = F.fill; ctx.globalAlpha = 0.4; ctx.lineWidth = 9; ctx.beginPath(); for (let i = 0; i < 4; i++) { const X = L + (w * (i + 0.5)) / 4; ctx.moveTo(X, y - 120); ctx.lineTo(X + dir * 12, y - 34); ctx.moveTo(X + 20, y + 110); ctx.lineTo(X - dir * 8 + 20, y + 40); } ctx.moveTo(L, y + 66); ctx.lineTo(R, y + 66); ctx.stroke(); ctx.restore(); }
      ctx.lineWidth = 4; ctx.strokeStyle = F.line; ctx.beginPath(); for (let i = 0; i < 7; i++) { const g = (i / 6 - 0.5) * 2.7; let p = a + dir * 26, q = y + sin(g) * 86; ctx.moveTo(p, q); for (let j = 0; j < 3; j++) { p += dir * (18 + 34 * r01(i, j)) * cos(g); q += sin(g) * (40 + 34 * r01(i, j + 4)) + (j % 2 ? 12 : -12); ctx.lineTo(p, q); } } ctx.stroke();
    }
    ctx.restore();
  }

  // =====================================================================
  // THE TRIP: from here to there, the hard way. About two and a half seconds
  // =====================================================================
  const V = 2500, TW = [880, 1900, 2920], HIT = 1.5, GONE = 1.78, UP = 0.95, FALL = 0.5;
  class Trip {
    constructor(E, src, tgt, to) {
      const m = (this.m = E.m); Object.assign(this, { E, src, tgt, to, t: 0, leg: 'through', from: E.place(), dir: U.sign(tgt.vx) || U.sign(tgt.x - src.x) || 1, x0: tgt.x, y0: min(-150, tgt.y), sx: src.x, space: to.id === 'moon' });
      const W = m.arena.width; this.tx = U.clamp(tgt.x, 420, W - 420); m.phase = 'epic'; m.talk.interrupt(); m.hitboxes.length = 0; m.callouts.length = 0; m.focus = null; for (const e of m.ents) if (e.kind === 'proj' || e.kind === 'hazard') e.dead = true;
      for (const f of [src, tgt]) { f.interrupt(); f.buf = null; f.vx = f.vy = 0; f.floatT = f.crushT = 0; f.grav = 1; f.onGround = false; f.plat = null; f.setState('epic', true); } tgt.facing = -this.dir; src.facing = this.dir; tgt.y = this.y0; tgt.spin = 0; src.pup.alpha = 0;
      this.T = TW.map((d, i) => ({ x: this.x0 + this.dir * (d + 210), w: 380 + (i % 2) * 90, h: 980 + i * 120, sd: 3 + i * 11 + floor(random() * 50), hit: 0, out: 0, y: 0 })); this.cam(1); m.cam.shake(12); m.as.hype = 1; Au().play('heavy'); Au().play('whoosh');
    }
    cam(k) { const c = this.m.cam, f = this.tgt; c.z = 0.84; c.punch *= 0.8; c.x = U.lerp(c.x, f.x + this.dir * 170, k); c.y = U.lerp(c.y, -372, k); }
    reel(f, a) { const P = SL.copyPose(f._tmp, SL.POSES.launched); P[10] = a; f.pup.set(P, 40); f.pup.place(f.x, f.y, f.facing, false); }
    update(dt) {
      const p0 = this.t, { m, src, tgt, dir } = this, t = (this.t += dt), on = (x) => p0 < x && t >= x; this.T0 = (this.T0 || 0) + dt;
      if (this.leg === 'through') {
        const F = this.from.film;
        if (t < HIT) { tgt.x = this.x0 + dir * V * t; tgt.y = U.lerp(this.y0, -345, ease(t / 0.35)) + sin(t * 9) * 12; this.reel(tgt, sin(t * 14) * 0.35); } else { tgt.x += dir * 700 * dt; tgt.y += (this.space ? -2900 : 2700) * dt; this.reel(tgt, (t - HIT) * 20); }
        for (const T of this.T) { const a = T.x - (dir * T.w) / 2, b = T.x + (dir * T.w) / 2; if (!T.hit && (tgt.x - a) * dir > -30) { T.hit = m.t; T.y = tgt.y - 54; this.smash(a, T.y, F, 15); } else if (T.hit && !T.out && (tgt.x - b) * dir > 0) { T.out = 1; this.smash(b, T.y, F, 19, 1); } }
        // and after them comes the one who did it
        if (on(HIT)) this.hy = tgt.y;
        if (t > 0.8) { const u = ease((t - 0.8) / (HIT - 0.84)), w = U.lerp(-1000, this.space ? -46 : -58, u), h = this.space ? U.lerp(10, 104, u) : U.lerp(-150, -96, u); src.pup.alpha = 1; if (t < HIT + 0.1) { src.x = tgt.x + dir * w; src.y = (t < HIT ? tgt.y : this.hy) + h; } const wind = t > HIT - 0.14; src.pose(t >= HIT ? this.blow(1) : wind ? this.blow(0) : (src.def.poses || {}).dash || SL.POSES.dash, t >= HIT ? 70 : 24); src.visual(dt); }
        if (on(0.82)) Au().play('whoosh');
        if (on(HIT)) { const x = tgt.x, y = tgt.y - 56; FX.hitSpark(x, y, dir, src.def.elementRGB, 2.4); FX.ring(x, y, { r0: 20, r1: 330, life: 0.35, color: '255,255,255', w: 12 }); m.impact(x, y, 0.07); m.hitstop = 0.11; m.cam.shake(24); m.cam.zoomPunch(0.16); tgt.pup.flash = 0.1; Au().play('heavy'); Au().play('boom', 0.8); }
        tgt.pup.update(dt); if (t < HIT) this.cam(min(1, dt * 22)); else if (this.space) m.cam.y = U.lerp(m.cam.y, tgt.y, min(1, dt * 6)); if (t >= GONE) this.next(this.space ? 'up' : 'fall');
      } else if (this.leg === 'up') {
        tgt.x = this.tx + dir * 60 * sin(t); tgt.y = -3000 - t * 2600; this.reel(tgt, t * 11); tgt.pup.update(dt); m.cam.x = tgt.x; m.cam.y = tgt.y + 40; m.cam.z = 0.9; if (t >= UP) this.next('fall');
      } else {
        const u = min(1, t / FALL), k = 1 - u; tgt.x = this.tx - dir * 900 * k; tgt.y = -1650 * k; this.reel(tgt, 0.5 + u * 9); tgt.pup.update(dt); m.cam.z = 0.84; m.cam.x = U.lerp(tgt.x, this.tx, 0.4 + 0.6 * u); m.cam.y = min(-240, tgt.y + 60); if (t >= FALL) this.land();
      }

    }
    /** how this one hits: the last blow of their own string, wound up and then thrown */
    blow(i) { const C = this.src.def.combo, c = C && C[C.length - 1], K = c && c.keys; return K ? K[i ? min(1, K.length - 1) : 0][1] : SL.POSES.dash; }
    smash(x, y, F, n, out) { const m = this.m, P = [F.fill, F.win ? F.win[1] : F.dark, F.line]; chunks(x, y, 50, 150, n, P, this.dir * (out ? 2300 : 900), 800); puff(x, y + 20, 30, 6, this.from.dust, 1.3); FX.ring(x, y, { r0: 20, r1: 190, life: 0.28, color: '255,255,255', w: 8, flat: 0.5 }); m.cam.shake(out ? 11 : 17); Au().play('crumble', 0.9); Au().play(out ? 'crunch' : 'heavy', 0.7); }
    next(leg) { this.leg = leg; this.t = 0; FX.reset(); const m = this.m; if (leg === 'fall') this.E.move(this.to); m.flash('255,255,255', 0.75); Au().play('whoosh'); if (leg === 'up') { this.src.pup.alpha = 0; } }
    land() {
      const { m, src, tgt, dir, E, to } = this, W = m.arena.width; m.phase = 'fight'; E.trip = null; E.last = E.ft; src.pup.alpha = 1;
      tgt.x = this.tx; tgt.y = 0; tgt.onGround = true; tgt.facing = -dir; tgt.vx = dir * 120; tgt.bounced = true; tgt.spin = 0; tgt.setState('down', true);
      src.x = U.clamp(this.tx - dir * 340, 60, W - 60); src.y = -700; src.vx = 0; src.vy = 700; src.facing = dir; src.onGround = false; src.plat = null; src.setState('air', true); for (const f of [src, tgt]) { f.pup.place(f.x, f.y, f.facing, true); f.buf = null; }
      if (m.terrain) for (const p of m.terrain.props.slice()) if (abs(p.x - this.tx) < p.w / 2 + 130) m.terrain.breakProp(p, null, U.sign(p.x - this.tx) || 1);
      E.crater(this.tx, 150); chunks(this.tx, -20, 200, 30, 26, to.rock, 0, 1150); puff(this.tx, 0, 110, 16, to.dust, 1.5); FX.ring(this.tx, -4, { r0: 30, r1: 420, life: 0.5, color: '255,255,255', w: 12, flat: 0.22 }); m.cam.shake(28); m.hitstop = 0.1; E.card = { t: 0, to }; Au().play('boom'); Au().play('crumble'); Au().play('cheer', 0.6);
    }
    render(ctx) {
      const { m, src, tgt, dir, leg, t } = this, cam = m.cam, A = m.arena, T = m.t;
      if (leg === 'up') this.space0(ctx); else { A.drawBg(ctx, cam, T, m.as); A.drawStage(ctx, cam, T, m.as); }
      cam.world(ctx); if (leg === 'through') for (const q of this.T) { const v = cam.view(); if (q.x + q.w > v.x0 && q.x - q.w < v.x1) mass(ctx, this.from.film, q, tgt.x, dir, T); }
      // everything else is a blur
      if (leg === 'through' && t < HIT + 0.05) { cam.screen(ctx); ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const s = 3600 + r01(i, 2) * 2600, x = ((((r01(i, 1) * 2200 - dir * this.T0 * s) % 2200) + 2200) % 2200) - 460, y = 20 + r01(i, 3) * 680, l = 180 + r01(i, 4) * 260; ctx.globalAlpha = 0.5; ctx.strokeStyle = i % 3 ? '#ffffff' : this.from.film.line; ctx.lineWidth = 2 + (i % 4); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y); ctx.stroke(); } ctx.globalAlpha = 1; }
      cam.world(ctx); FX.draw(ctx, 0); const c = '#' + 'ffffff', a = leg === 'up' ? -Math.PI / 2 : leg === 'fall' ? Math.atan2(1650, 900 * dir) : t < HIT ? (dir > 0 ? 0 : Math.PI) : Math.atan2(this.space ? -2900 : 2700, 700 * dir);
      wake(ctx, tgt.x, tgt.y - 54, a, leg === 'through' ? 1.25 : 1.7, T, leg === 'fall' ? '#ffb04a' : tgt.def.colors.main || c); if (leg === 'fall') glow(ctx, tgt.x, tgt.y - 54, 150, '255,190,90', 0.7);
      if (leg === 'through') glow(ctx, tgt.x, tgt.y - 54, 120, '255,255,255', 0.5);
      tgt.draw(ctx); if (leg === 'through' && t > 0.8) { cam.world(ctx); if (t < HIT) wake(ctx, src.x, src.y - 54, dir > 0 ? 0 : Math.PI, 1, T, src.def.colors.main || c); src.draw(ctx); } cam.world(ctx); FX.draw(ctx, 1); cam.screen(ctx); this.bars(ctx);
    }
    /** out through the top of the sky */
    space0(ctx) {
      const u = this.t / UP, T = this.m.t, cam = this.m.cam; cam.screen(ctx); const g = ctx.createLinearGradient(0, 0, 0, 720), q = ease(u * 1.5), mix = (a, b) => 'rgb(' + a.map((v, i) => floor(U.lerp(v, b[i], q))).join(',') + ')'; g.addColorStop(0, mix([70, 120, 200], [7, 8, 25])); g.addColorStop(1, mix([196, 226, 246], [30, 36, 84])); ctx.fillStyle = g; ctx.fillRect(-10, -10, 1300, 740);
      ctx.save(); ctx.translate(640, 0); ctx.globalAlpha = q; stars(ctx, 0, 60 + u * 160, T); ctx.restore(); ctx.globalAlpha = 1; for (let i = 0; i < 9; i++) { const y = -500 + r01(i, 2) * 700 + u * 2600 - i * 110; if (y < 900) cloud(ctx, r01(i, 1) * 1300, y, 150 + r01(i, 3) * 170, 'rgba(255,255,255,0.85)'); }
      earth(ctx, 640 - this.dir * 90, 1010 - u * 90, 620 - u * 250, T); glow(ctx, 640 + this.dir * 250, 90 + u * 30, 90 + u * 130, '220,224,255', 0.8); ctx.fillStyle = '#d9dbea'; ctx.beginPath(); ctx.arc(640 + this.dir * 250, 90 + u * 30, 30 + u * u * 60, 0, TAU); ctx.fill();
    }
    bars(ctx) { ctx.fillStyle = '#0b0a10'; ctx.fillRect(-10, -10, 1300, 62); ctx.fillRect(-10, 668, 1300, 62); }
  }

  // =====================================================================
  class Epic {
    constructor(m) { this.m = m; this.ft = 0; this.last = -99; this.trips = 0; this.at = null; this.visit = 0; this.gone = new Set(); this.pend = null; this.trip = null; this.card = null; this.pv = [0, 0]; this.stats = { smashed: 0, craters: 0, trips: 0 }; this.can = m.o.arena === 'plane' && !m.training && !m.mixer && !m.o.champ && !m.boss; this.max = 2; this.home = m.look; this.bag = []; }
    place() { return this.at || (/^hard/.test(this.m.as.look) ? PLACES.scorched : PLACES.home); }
    /** what's standing about: not in the Grand Final's own arena, which is full already */
    props() { return this.can && (this.at || this.m.as.look === 'base') ? this.place().things : null; }
    /** a blow's landed. A big one might be the one */
    hit(src, tgt, h, dmg, kind) {
      const big = (h.dmg || 0) >= 42 || h.heavy || dmg >= 46; if (!big || !tgt || !src || src === tgt) return; if (h.launch || kind === 'ko') { const d = U.sign(tgt.x - src.x) || 1; puff(tgt.x, tgt.y - 10, 26, 4, this.place().dust, 0.9); FX.ring(tgt.x - d * 20, tgt.y - 56, { r0: 16, r1: 170, life: 0.26, color: '255,255,255', w: 7, flat: 2.2 }); if (src.onGround && src.y > -4) { this.crack = (this.crack || 0) + 1; FX.decal(src.x, 0, 90, 'crack', 5); } }
      if (kind === 'hit' && tgt.state === 'launched') this.pend = { src, tgt, t: 0 };
    }
    ult(c) { if (c.o.hp > 0) this.pend = { src: c.f, tgt: c.o, t: 0, ult: 1 }; }
    crater(x, w) { const C = this.m.ents.filter((e) => e instanceof Crater && !e.dead); if (C.length > 4) C[0].t = max(C[0].t, C[0].life - 1.4); if (C.some((c) => abs(c.x - x) < (c.w + w) * 0.55 && c.w >= w)) return; this.stats.craters++; this.m.addEnt(new Crater(x, w, this.at ? this.at.rock : this.place().id === 'scorched' ? PLACES.scorched.rock : ['#e9e9ee', '#bdbdc6', '#33323a'])); }
    /** the next one along: never the same twice, and the Grand Final always comes home */
    pick() { if (this.m.final && this.at) return Object.assign({}, PLACES.home, { look: this.home, name: this.m.final ? 'THE GRAND FINAL' : PLACES.home.name }); if (!this.bag.length) this.bag = ['canyon', 'roofs', 'station', 'moon'].sort(() => random() - 0.5); let id = this.bag.pop(); if (Epic.next) { id = Epic.next; Epic.next = null; } return PLACES[id]; }
    move(to) { const m = this.m; if (!this.at) this.home = m.as.look; this.at = to.id === 'home' ? null : to; this.visit++; this.gone.clear(); m.as.look = to.id === 'home' ? this.home : to.look; for (const e of m.ents) if (e instanceof Crater) e.dead = true; this.trips++; this.stats.trips++; }
    go(src, tgt, to) { this.pend = null; this.trip = new Trip(this, src, tgt, to || this.pick()); }
    ready(p) { const m = this.m, { src, tgt } = p; return this.can && !m.mixer && !m.crowd && this.trips < this.max && this.ft > FIRST && this.ft - this.last > AGAIN && !m.timeStop && !m.lock && !m.cine && !m.cut && !m.kill && tgt.state === 'launched' && !tgt.onGround && tgt.floatT <= 0 && tgt.hp > 0 && src.hp > 0 && src.isFree() && !src.kv && !tgt.kv && abs(tgt.vx) > 180 && abs(tgt.x - src.x) > (p.ult ? 90 : 170); }
    update(dt) {
      // (somebody else has changed the scenery: a new floor of the climb)
      const m = this.m; if (this.at && m.as.look !== this.at.look) { this.at = null; this.trips = 0; this.visit++; this.gone.clear(); }
      if (this.card && (this.card.t += dt) > 2.2) this.card = null; if (m.phase === 'fight') this.ft += dt; else if (m.phase !== 'ko') return;
      if (this.pend && m.phase === 'fight') { const p = this.pend; p.t += dt; if (p.tgt.state !== 'launched' || p.t > 0.9) this.pend = null; else if (p.t > 0.2 && this.ready(p)) { this.go(p.src, p.tgt); return; } }
      if (m.kill && !m.kill.done) return; const P = this.props();
      m.fighters.forEach((f, i) => {
        const pv = this.pv[i]; this.pv[i] = f.onGround ? 0 : f.vy; if (!flung(f)) return;
        // down they come
        if (pv > 760 && f.y > -3 && (f.onGround || f.vy < 0)) { const w = U.clamp(46 + (pv - 760) * 0.07 + abs(f.vx) * 0.03, 46, 110); this.crater(f.x, w); chunks(f.x, -8, w, 16, 9, this.place().rock, f.vx * 0.5, 620); puff(f.x, 0, w * 0.6, 5, this.place().dust); m.cam.shake(9); Au().play('crumble', 0.55); }
        if (!P || (abs(f.vx) < 380 && abs(f.vy) < 820)) return; const k0 = floor((f.x - 260) / SLOT), y = f.y - 56;
        for (let k = k0; k <= k0 + 2; k++) { const q = this.slot(k, P); if (!q || this.gone.has(k) || abs(f.x - q.x) > q.T.w * 0.42 || y < -q.T.h) continue; this.smash(k, q, f); }
      });
    }
    /** what stands in one stretch of ground (nothing, sometimes) */
    slot(k, P) { const s = k * 3 + this.visit * 17; if (r01(s, 1) < 0.16) return null; return { x: (k + 0.5) * SLOT + (r01(s, 2) - 0.5) * 200, T: P[(((k + this.visit) % 3) + 3) % 3] }; }
    smash(k, q, f) {
      this.gone.add(k); this.stats.smashed++; const m = this.m, P = this.place(), d = U.sign(f.vx) || 1, h = q.T.h; chunks(q.x, -h * 0.55, q.T.w * 0.7, h * 0.8, 17, P.rock, d * 620, 760); puff(q.x, -h * 0.3, q.T.w * 0.4, 8, P.dust, 1.2); FX.ring(q.x, f.y - 56, { r0: 14, r1: 130, life: 0.28, color: '255,255,255', w: 7, flat: 1.5 });
      if (m.terrain) m.terrain.say(q.x, -h - 24, 'CRASH!', '#ffffff', 34); else if (!SL.Settings.get('hideClash')) FX.text(q.x, -h - 24, 'CRASH!', '#ffffff', 34); m.cam.shake(12); m.hitstop = max(m.hitstop, 0.04); Au().play('crumble', 0.85); Au().play('heavy', 0.6);
    }
    /** behind everybody, on the floor */
    draw(ctx) {
      const P = this.props(), m = this.m; if (!P) return; const v = m.cam.view(), K = boil(), R = this.place().rock;
      for (let k = floor((v.x0 - 150) / SLOT) - 1; k <= (v.x1 + 150) / SLOT; k++) {
        const q = this.slot(k, P); if (!q || q.x + 150 < v.x0 || q.x - 150 > v.x1) continue; ctx.save(); ctx.translate(q.x, 0); const w = q.T.w;
        if (this.gone.has(k)) { // what's left of it
          ctx.fillStyle = R[0]; ctx.strokeStyle = R[2]; ctx.lineWidth = 3; ctx.lineJoin = 'round'; for (let i = 0; i < 6; i++) { const s = 14 + r01(k, i) * 20, x = (i / 5 - 0.5) * w * 0.95; ctx.fillStyle = R[i % 2]; ctx.beginPath(); ctx.moveTo(x - s, 3); ctx.lineTo(x - s * 0.5, -s * (0.7 + r01(k, i + 9) * 0.6)); ctx.lineTo(x + s * 0.4, -s * 0.9); ctx.lineTo(x + s, 3); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        } else q.T.draw(ctx, K, m.t); ctx.restore();
      }
    }
    /** and the wake of anybody going fast enough */
    drawBack(ctx) { const m = this.m; if (m.kill && !m.kill.done) return; for (const f of m.fighters) { const s = Math.hypot(f.vx, f.vy); if (!flung(f) || f.onGround || s < 620 || (f.kv && f.kv.hide)) continue; wake(ctx, f.x, f.y - 54, Math.atan2(f.vy, f.vx), U.clamp((s - 420) / 700, 0.35, 1.2), m.t, f.def.colors.main || '#ffffff'); } }
    /** where you've ended up */
    drawCard(ctx) {
      const c = this.card; if (!c) return; const k = ease(c.t / 0.22) * ease((2.2 - c.t) / 0.25), D = SL.Doodle, UI = SL.UI; ctx.save(); ctx.translate(640, 226); ctx.transform(1, 0, -0.16, 1, 0, 0); ctx.globalAlpha = k; const w = 620 * k; ctx.fillStyle = '#14131a'; ctx.fillRect(-w / 2, -42, w, 74); ctx.fillStyle = '#e3131c'; ctx.fillRect(-w / 2, 32, w, 6); D.title(ctx, c.to.name, 0, 6, 46, { color: '#ffffff', outer: false, wide: 1.06 }); ctx.fillStyle = '#d5d3df'; ctx.font = '700 15px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillText(c.to.sub, 0, 25); ctx.restore();
    }
    render(ctx) { this.trip.render(ctx); }
  }
  /** is it on for this fight? */
  SL.Epic = { Epic, Crater, next: (id) => { Epic.next = id; }, make(m) { const o = m.o; return SL.Settings.get('noEpic') || m.boss || m.crowd || o.mode === 'story' || o.mode === 'crowd' || o.noEpic ? null : new Epic(m); } };
})();
