/* =====================================================================
   SOLIS — The High Noon (sun)
   Keeper of the Dawn Gong on the highest peak in the east. He has rung
   it every morning of his life, and he's fairly sure that's why the sun
   comes up. Cheerful, loud, and very, very bright.

   THE DAY: his sun hangs in the sky over the fight, and it's real: every
   special comes from wherever it is, and moves it on one step.
     DAWN   low, behind him. Fast, flat, and right in the foe's eyes;
     NOON   straight up. Everything comes down, and hits hardest;
     DUSK   low, on the far side. Everything drags the foe back to him;
     NIGHT  under the floor, right below the foe. Things come UP. He hits
            softer, but his specials come back faster.
   So each special is four specials, and the order is the combo.
     MIDNIGHT SUN: land one at dawn, at noon and at dusk of the same day
     and it refuses to set: a few seconds of nothing but noon. (It's
     worn out after that, and the next day is only a day.)
     GLARE: light fills a ring round the foe's head, and so does looking
     into a low sun. Full: BLINDED, no guard.
   ===================================================================== */
(function () {
  'use strict';
  /** how hard his whole kit hits */
  const KIT = 0.78;
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const GOLD = '255,184,48', GOLD_HEX = '#ffb830', SUN = '#ffc93a', CORE = '#fff7d8', RAY = '#ff9a1f';
  const BODY = '#ffefc6', BODY_B = '#f2cf7e';
  const BLIND_T = 1.2, NIGHT_T = 6.5, MID_T = 4.5;
  const DAWN = 0, NOON = 1, DUSK = 2, NIGHT = 3;
  const TMP = new Array(14).fill(0);

  /** the sun at each hour: disc, rays, middle, loose light, how much bigger it is, the wash it puts on the sky */
  const HOURS = [
    { sun: '#ffce5c', ray: '#ff9a7a', core: '#fff6df', rgb: '255,190,110', r: 1, wash: '255,176,120', a: 0.2 },
    { sun: '#ffd23f', ray: '#ff9a1f', core: '#ffffff', rgb: '255,205,70', r: 1.18, wash: '255,226,130', a: 0.13 },
    { sun: '#ff7a35', ray: '#d8323a', core: '#ffd79a', rgb: '255,110,50', r: 1.12, wash: '226,72,52', a: 0.24 },
    { sun: '#ff9a4a', ray: '#a83a5a', core: '#ffe2b0', rgb: '255,150,80', r: 1, wash: '24,22,70', a: 0.5 },
  ];
  const MIDSUN = { sun: '#ffb52e', ray: '#e8302e', core: '#fff3cf', rgb: '255,150,50', r: 1.5, wash: '255,120,60', a: 0.24 };

  // ---------------- light effects ----------------
  /** a four-point glint */
  function glint(x, y, size, rgb) { FX.add({ type: 'flare', x, y, rot: Math.random() * 0.4, life: 0.3, size: size || 18, color: rgb || GOLD, add: false }); }
  /** motes of light thrown out from a point */
  function sparkle(x, y, n, spd, rgb) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(0.4, 1) * (spd || 300);
      FX.add({ type: 'mote', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3, life: U.rand(0.3, 0.6), size: U.rand(2.5, 4.5), rot: Math.random() * 6, vr: U.rand(-10, 10), color: Math.random() < 0.5 ? '255,236,160' : rgb || GOLD, add: false });
    }
  }
  /** a burst of light: a ring, rays and a glint */
  function burst(x, y, r, n, rgb) {
    FX.ring(x, y, { r0: r * 0.15, r1: r, life: 0.28, color: rgb || GOLD, w: 5, add: false });
    for (let i = 0; i < (n || 8); i++) {
      const a = (i / (n || 8)) * TAU + Math.random() * 0.3;
      FX.add({ type: 'line', x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 14, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, drag: 6, rot: a, len: U.rand(18, 30), size: 3, life: 0.22, color: rgb || '255,210,90', add: false });
    }
    glint(x, y, 26);
  }

  /** the sun: a disc with alternating rays, spinning. C: colours of the hour */
  function drawSun(ctx, x, y, r, spin, a, rays, C) {
    if (a <= 0.01) return;
    const n = rays || 12;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y); ctx.rotate(spin || 0);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const ang = (i / (n * 2)) * TAU, rr = i % 2 ? r * 1.08 : r * (i % 4 ? 1.55 : 1.4);
      ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = C ? C.ray : RAY; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, Math.min(5, r * 0.1)); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = C ? C.sun : SUN; ctx.fill(); ctx.stroke();
    ctx.rotate(-(spin || 0));
    ctx.fillStyle = C ? C.core : CORE;
    ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.25, r * 0.45, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // =====================================================================
  // THE DAY
  // =====================================================================
  /** where each hour is on the circle (0 the eastern horizon, half a turn the western one) */
  const SPOT = [0.2, Math.PI / 2, Math.PI - 0.2, Math.PI * 1.5];
  class Day {
    constructor(f) {
      this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.t = 0; this.dead = false;
      this.ph = DAWN; this.a = -0.35; this.goal = SPOT[0]; this.E = 0; this.hits = [false, false, false]; this.mid = 0; this.rest = 0; this.nightT = 0;
      this.x = f.x; this.y = 60; this.cx = null; this.show = 0; this.moon = 0; this.puff = 0; this.lift = 0; this.wash = { a: 0 };
    }
    get C() { return this.mid > 0 ? MIDSUN : HOURS[this.ph]; }
    /** which way the light goes: away from the sun, at somebody */
    dir(o) { return U.sign(o.x - this.x) || this.f.facing; }
    dawn() {
      const f = this.f, o = f.opp; this.ph = DAWN; this.hits = [false, false, false]; this.nightT = 0; this.mid = 0;
      this.E = (o && U.sign(f.x - o.x)) || -f.facing; this.a = -0.4; this.goal = SPOT[0];
      Au().play('bell', 0.35);
    }
    /** one step on */
    step() {
      if (this.mid > 0) return;
      if (this.ph === NIGHT) { this.dawn(); return; }
      if (this.ph === DUSK) {
        if (this.hits[0] && this.hits[1] && this.hits[2] && !(this.rest > 0)) { this.midnight(); return; }
        if (this.rest > 0) this.rest--;
        this.ph = NIGHT; this.nightT = 0; this.goal = SPOT[3]; return;
      }
      this.ph++; this.goal = SPOT[this.ph];
    }
    /** a special of that hour landed */
    landed(ph) {
      if (this.mid > 0 || this.rest > 0 || ph > 2 || this.hits[ph]) return;
      this.hits[ph] = true; this.puff = 1; Au().play('chime', 0.25 + ph * 0.12);
    }
    midnight() {
      const f = this.f; this.mid = MID_T; this.rest = 1; this.ph = NOON; this.goal = SPOT[NOON]; this.puff = 1;
      for (let i = 0; i < 5; i++) f.cds[i] = Math.min(f.cds[i], 1.2);
      FX.text(f.x, f.y - 190, 'MIDNIGHT SUN', '#ffcf5a', 40);
      burst(f.x, f.y - 70, 190, 16); FX.ring(f.x, -4, { r0: 20, r1: 420, life: 0.6, color: MIDSUN.rgb, w: 8, flat: 0.25, add: false });
      f.m.flash('255,214,140', 0.3); f.m.cam.shake(7); Au().play('bell', 1.1); Au().play('fire', 0.5);
    }
    update(dt, m) {
      const f = this.f; this.t += dt;
      if (m.fighters.indexOf(f) < 0 || !f.def.solar) { this.dead = true; return; }
      const o = f.opp || f, V = m.cam.view();
      if (!this.E) this.E = U.sign(f.x - o.x) || -f.facing;
      const mx = (f.x + o.x) / 2; this.cx = this.cx === null ? mx : U.damp(this.cx, mx, 2.5, dt);
      this.a = U.damp(this.a, this.goal, 6, dt);
      // it stays where you can see it
      const rx = U.clamp((V.x1 - V.x0) / 2 - 90, 300, 470), ry = U.clamp(-V.y0 - 200, 235, 380);
      let x = this.cx + this.E * Math.cos(this.a) * rx, y = -Math.sin(this.a) * ry;
      if (this.ph === NIGHT) { this.under = U.damp(this.under === undefined ? this.x : this.under, o.x, 3.2, dt); const k = U.clamp((this.a - 3) / 1.2, 0, 1); x = U.lerp(x, this.under, k); y = Math.min(y, 90); } else this.under = undefined;
      this.x = U.clamp(x, 40, m.arena.width - 40); this.y = y - this.lift;
      // off stage while somebody else's ultimate, or a kill, has it
      const away = this.hide || (m.cine && m.cine.f !== f) || (m.cine && m.cine.f === f) || m.kill || m.phase === 'intro' ? 0 : 1;
      this.show = U.damp(this.show, away, 6, dt); this.puff = Math.max(0, this.puff - dt * 2.4);
      if (!(f.state === 'ability' && f.ab.id === 'eclipse' && !f.d.ring && !f.d.flared)) this.moon = U.damp(this.moon, 0, 9, dt);
      if (m.phase !== 'fight') return;
      if (this.mid > 0) { this.mid -= dt; if (this.mid <= 0) { this.mid = 0; this.hits = [false, false, false]; this.ph = NIGHT; this.nightT = 0; this.goal = SPOT[3]; } } else if (this.ph === NIGHT && !(f.state === 'ability')) { this.nightT += dt; if (this.nightT > NIGHT_T) this.dawn(); }
      // looking into a low sun
      if ((this.ph === DAWN || this.ph === DUSK) && o.hp > 0 && !(o.blind > 0) && (o.glare || 0) < 0.6 && o.facing === U.sign(this.x - o.x) && Math.abs(this.x - o.x) < 900) addGlare(f, o, dt * 0.1);
      if (Math.random() < dt * 9 && this.y < 0) { const a = Math.random() * TAU; FX.add({ type: 'mote', x: this.x + Math.cos(a) * 34, y: this.y + Math.sin(a) * 34, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60 - 20, life: 0.6, size: 3, rot: 0, vr: 6, color: this.C.rgb, add: false }); }
    }
    draw(ctx, m) {
      if (this.show < 0.01) return;
      const V = m.cam.view(), C = this.C, w = V.x1 - V.x0 + 40, W = this.wash, sh = this.show;
      // the colour of the hour, over the whole sky
      const T = C.wash.split(',').map(Number); if (!W.c) W.c = T.slice(); for (let i = 0; i < 3; i++) W.c[i] += (T[i] - W.c[i]) * 0.07; W.a += (C.a + this.moon * 0.3 - W.a) * 0.07;
      const rgb = W.c.map(Math.round).join(',');
      ctx.save(); ctx.beginPath(); ctx.rect(V.x0 - 20, V.y0 - 20, w, -V.y0 + 20); ctx.clip();
      const g = ctx.createLinearGradient(0, V.y0, 0, 0); g.addColorStop(0, 'rgba(' + rgb + ',' + W.a * 0.75 * sh + ')'); g.addColorStop(1, 'rgba(' + rgb + ',' + W.a * 1.5 * sh + ')');
      ctx.fillStyle = g; ctx.fillRect(V.x0 - 20, V.y0 - 20, w, -V.y0 + 20);
      if (this.moon > 0.02) { ctx.globalAlpha = this.moon * 0.35 * sh; ctx.fillStyle = '#14122a'; ctx.fillRect(V.x0 - 20, V.y0 - 20, w, -V.y0 + 20); }
      // the light round it, and long slow rays
      const r = 31 * C.r * (1 + this.puff * 0.25), x = this.x, y = this.y;
      if (y < r * 2) {
        const R = r * 6.5, gl = ctx.createRadialGradient(x, y, r * 0.6, x, y, R); gl.addColorStop(0, 'rgba(' + C.rgb + ',' + 0.55 * sh * (1 - this.moon * 0.7) + ')'); gl.addColorStop(0.35, 'rgba(' + C.rgb + ',' + 0.2 * sh + ')'); gl.addColorStop(1, 'rgba(' + C.rgb + ',0)');
        ctx.globalAlpha = 1; ctx.fillStyle = gl; ctx.fillRect(x - R, y - R, R * 2, R * 2);
        ctx.globalAlpha = 0.1 * sh * (1 - this.moon); ctx.fillStyle = 'rgb(' + C.rgb + ')';
        for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + this.t * 0.09, hw = 0.07 + 0.03 * Math.sin(this.t + i * 2); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - hw) * 900, y + Math.sin(a - hw) * 900); ctx.lineTo(x + Math.cos(a + hw) * 900, y + Math.sin(a + hw) * 900); ctx.closePath(); ctx.fill(); }
        drawSun(ctx, x, y, r, this.t * 0.5, sh, 12, C);
        if (this.moon > 0.01) { ctx.globalAlpha = sh * U.clamp(this.moon * 1.6 - 0.3, 0, 1); ctx.fillStyle = '#1d1a30'; ctx.strokeStyle = '#fff4c8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + (1 - this.moon) * r * 3.2, y, r * 1.06, 0, TAU); ctx.fill(); ctx.stroke(); if (this.moon > 0.9) { ctx.globalAlpha = sh * 0.7; ctx.lineWidth = 8; ctx.strokeStyle = 'rgb(255,226,150)'; ctx.beginPath(); ctx.arc(x, y, r * 1.2 + Math.sin(this.t * 14) * 2, 0, TAU); ctx.stroke(); } }
      }
      ctx.restore();
      // under the floor: the boards glow where it is
      if (this.ph === NIGHT && this.a > 3.4) {
        const k = U.clamp((this.a - 3.4) / 0.9, 0, 1) * sh, p = 0.85 + 0.15 * Math.sin(this.t * 5);
        ctx.save(); ctx.translate(x, 0); ctx.scale(1, 0.24);
        const q = ctx.createRadialGradient(0, 40, 6, 0, 40, 190); q.addColorStop(0, 'rgba(255,240,190,' + 0.95 * k * p + ')'); q.addColorStop(0.3, 'rgba(255,160,70,' + 0.6 * k * p + ')'); q.addColorStop(1, 'rgba(255,120,60,0)');
        ctx.fillStyle = q; ctx.beginPath(); ctx.rect(-200, 0, 400, 260); ctx.fill(); ctx.restore();
        ctx.save(); ctx.globalAlpha = 0.85 * k; ctx.strokeStyle = '#fff2c4'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 24, 2); ctx.lineTo(x + i * 34 + (i % 2 ? 5 : -5), 12); ctx.lineTo(x + i * 48, 24); ctx.stroke(); }
        ctx.globalAlpha = 0.28 * k; ctx.fillStyle = 'rgb(255,190,100)'; ctx.beginPath(); ctx.moveTo(x - 46, 0); ctx.lineTo(x + 46, 0); ctx.lineTo(x + 74, -150); ctx.lineTo(x - 74, -150); ctx.closePath(); const u = ctx.createLinearGradient(0, 0, 0, -150); u.addColorStop(0, 'rgba(255,200,110,1)'); u.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = u; ctx.fill(); ctx.restore();
      }
      // everybody's shadow falls away from it, long when it's low
      if (y < -30 && sh > 0.3) {
        let n = 0;
        for (const f of m.fighters) {
          if (n++ > 3) break; if (!f.pup || (f.kv && f.kv.hide) || f.def.boss || f.y < -420) continue;
          const k = U.clamp(((f.x - x) / -y) * 0.75, -2.6, 2.6), gy = f.plat ? f.plat.y : 0;
          if (gy < 0) continue;
          ctx.save(); ctx.transform(1, 0, -k, -0.17, 0, 0); f.pup.draw(ctx, { sil: '#241a2a', alpha: 0.24 * sh * (1 - this.moon * 0.6) }); ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }
  }
  /** his day (there's always one) */
  function dayOf(f) {
    let D = f.day;
    if (!D || D.dead || D.f !== f || f.m.ents.indexOf(D) < 0) { const old = D && D.f === f ? D : null; D = f.day = f.m.addEnt(new Day(f)); if (old) { D.ph = old.ph; D.goal = SPOT[old.ph]; D.a = old.a; D.E = old.E; D.hits = old.hits; D.mid = old.mid; D.rest = old.rest; } }
    return D;
  }

  // ---------------- GLARE ----------------
  /** light in the foe's eyes: build it up; full = BLINDED */
  function addGlare(f, o, n) {
    if (!f || !o || o === f || o.hp <= 0 || o.blind > 0 || !f.m || f.m.phase !== 'fight') return;
    o.glare = Math.min(1, (o.glare || 0) + n * 0.52 * (o.glareCool > 0 ? 0.3 : 1));
    o.glareT = 3.2;
    if (o.glare >= 1) blindFoe(f, o, BLIND_T);
  }
  function blindFoe(f, o, dur) {
    o.glare = 0;
    o.blind = Math.max(o.blind, dur);
    o.blindX = f.x;
    o.glareCool = dur + 8;
    if (o.state === 'block') o.setState('idle', true);
    const c = o.center();
    burst(c.x, c.y - 30, 110, 12);
    FX.text(o.x, o.y - 165, 'BLINDED!', '#ffe27a', 36);
    if (f.m) { f.m.flash('255,250,220', 0.25); f.m.cam.shake(5); }
    Au().play('chime', 0.8);
  }
  /** glare carried on a blow of the string (a guard only stops some of the light) */
  const G = (n) => function (tg, res, h) { addGlare(h.owner, tg, res === 'block' ? n * 0.6 : n); };
  /** a special's blow: it carries glare, and marks its hour of the day */
  const lit = (f, ph, n, fn) => function (tg, res, h) { if (res !== 'block') dayOf(f).landed(ph); addGlare(f, tg, res === 'block' ? n * 0.6 : n); if (fn) fn(tg, res, h); };
  const plit = (f, ph, n, fn) => function (p, o, res, m) { if (p.owner !== f) return; if (res !== 'block') dayOf(f).landed(ph); addGlare(f, o, res === 'block' ? n * 0.6 : n); if (fn) fn(p, o, res, m); };

  /** the gold ring of glare round the foe's head (and its fade) */
  class Glare {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.t = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt;
      if (m.fighters.indexOf(this.f) < 0 || !this.f.def.solar) { this.dead = true; return; }
      const o = m.opp(this.f);
      if (!o) return;
      if (o.glareT > 0) o.glareT -= dt;
      else if (o.glare > 0) o.glare = Math.max(0, o.glare - dt * 0.35);
      if (o.glareCool > 0) o.glareCool -= dt;
      if (o.blind > 0 && Math.random() < dt * 16) { const c = o.pup.J.head; FX.add({ type: 'mote', x: c.x + U.rand(-16, 16), y: c.y + U.rand(-16, 10), vx: U.rand(-40, 40), vy: -U.rand(30, 90), life: 0.5, size: 3, rot: Math.random() * 6, vr: 8, color: '255,236,160', add: false }); }
    }
    draw(ctx, m) {
      const o = m.opp(this.f);
      if (!o || !(o.glare > 0.01) || o.blind > 0 || o.hp <= 0 || o.kv) return;
      const J = o.pup.J, x = J.head.x, y = J.head.y, r = 20 * J.s, g = o.glare;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * g); ctx.stroke();
      ctx.strokeStyle = g > 0.7 ? '#fff1a8' : SUN; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * g); ctx.stroke();
      ctx.restore();
    }
  }

  // =====================================================================
  // what he wears: a crown that tells the time, bracers, and wraps on his shins
  // =====================================================================
  /** the rayed ring behind his head. In a fight the sun is up in the sky, so its middle is empty; three of its rays are the
      hours of the day: they light up as he lands them, and the one it is now burns */
  function crown(ctx, pup, J, alpha) {
    const show = pup.fx.halo === undefined ? 1 : pup.fx.halo; if (show <= 0.01) return;
    const s = J.s, x = J.head.x - J.fw.x * 5 * s, y = J.head.y - J.fw.y * 5 * s, D = pup.fx.day, t = pup.t, a0 = Math.atan2(J.up.x, -J.up.y);
    ctx.save(); ctx.globalAlpha = alpha * show; ctx.translate(x, y);
    const bl = pup.fx.blaze || 0; if (bl > 0.05) { ctx.globalAlpha = alpha * bl * 0.3; ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(0, 0, 38 * s, 0, TAU); ctx.fill(); ctx.globalAlpha = alpha * show; }
    ctx.rotate(a0); ctx.lineJoin = 'round';
    // nine rays in a fan, open at the bottom
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.5, big = i % 4 === 0, h = big ? (D ? (D.E < 0 ? [0, 1, 2] : [2, 1, 0])[i / 4 + 1] : 1) : -1, now = D && big && (D.mid > 0 || D.ph === h), on = !D || (big && (now || D.hits[h] || D.mid > 0));
      const L = (big ? 13 : 7) + (now ? 2 + Math.sin(t * 9) * 1.6 : 0), w = big ? 4.6 : 3, C = big ? HOURS[h] : null;
      ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-w * s, -18 * s); ctx.lineTo(0, -(18 + L) * s); ctx.lineTo(w * s, -18 * s); ctx.closePath();
      ctx.fillStyle = !big ? '#e0922a' : on ? (now ? C.core : C.sun) : '#8d6a45'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.7 * s; ctx.stroke(); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 18 * s, 0, TAU); ctx.globalAlpha *= 0.4; ctx.fillStyle = D ? D.C.sun : SUN; ctx.fill(); ctx.globalAlpha = alpha * show; ctx.lineWidth = 6 * s; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 3.2 * s; ctx.strokeStyle = D && D.ph === NIGHT && !(D.mid > 0) ? '#b9793a' : '#ffc23d'; ctx.stroke();
    ctx.restore();
    // no match, no sky: the sun is at home
    if (!D) drawSun(ctx, x, y, 11.5 * s, t * 0.8, alpha * show, 10);
    ctx.globalAlpha = 1;
  }
  /** a gold band across a limb. u: how far along */
  function band(ctx, a, b, u0, u1, w, s, c) {
    const x0 = U.lerp(a.x, b.x, u0), y0 = U.lerp(a.y, b.y, u0), x1 = U.lerp(a.x, b.x, u1), y1 = U.lerp(a.y, b.y, u1);
    ctx.lineCap = 'butt'; ctx.strokeStyle = INK; ctx.lineWidth = (w + 2.8) * s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    const dx = (x1 - x0) * 0.12, dy = (y1 - y0) * 0.12; ctx.strokeStyle = c; ctx.lineWidth = w * s; ctx.beginPath(); ctx.moveTo(x0 + dx, y0 + dy); ctx.lineTo(x1 - dx, y1 - dy); ctx.stroke(); ctx.lineCap = 'round';
  }
  /** the mallet for the gong */
  function mallet(ctx, J, k) {
    const s = J.s, dx = J.hF.x - J.eF.x, dy = J.hF.y - J.eF.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, x1 = J.hF.x + ux * 62 * s * k, y1 = J.hF.y + uy * 62 * s * k;
    ctx.strokeStyle = INK; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.moveTo(J.hF.x - ux * 14 * s, J.hF.y - uy * 14 * s); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4.6 * s; ctx.stroke();
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(uy, ux)); ctx.fillStyle = '#c8362f'; ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.roundRect(-13 * s, -20 * s, 26 * s, 40 * s, 9 * s); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffc23d'; ctx.fillRect(-13 * s, -5 * s, 26 * s, 10 * s); ctx.restore();
  }
  const decor = {
    back(ctx, pup, J, alpha) { if (pup.scarf) pup.scarf.draw(ctx, J.s, alpha); crown(ctx, pup, J, alpha); },
    mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; band(ctx, J.eB, J.hB, 0.42, 0.88, 7, J.s, '#d9952c'); band(ctx, J.kB, J.fB, 0.4, 0.9, 7, J.s, '#a8322b'); },
    front(ctx, pup, J, alpha) {
      ctx.globalAlpha = alpha; const s = J.s;
      band(ctx, J.kF, J.fF, 0.4, 0.9, 7.4, s, '#c8402f'); band(ctx, J.neck, J.hip, 0.68, 0.94, 8, s, '#c8402f');
      ctx.fillStyle = '#ffd35a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.arc(U.lerp(J.neck.x, J.hip.x, 0.81) + J.fw.x * 2 * s, U.lerp(J.neck.y, J.hip.y, 0.81) + J.fw.y * 2 * s, 3.6 * s, 0, TAU); ctx.fill(); ctx.stroke();
      band(ctx, J.eF, J.hF, 0.42, 0.88, 7.4, s, '#ffc23d');
      if (pup.fx.mallet > 0.05) mallet(ctx, J, pup.fx.mallet);
      ctx.globalAlpha = 1;
    },
  };

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.04, -0.05, 1.35, 0.75, 0.2, 1.9, 0.5, -0.52, -0.42, -0.3),
    portrait: P(0.02, -0.12, 0.25, 0.4, -0.25, 0.4, 0.12, -0.05, -0.12, -0.05),
    cutin: P(-0.12, -0.42, 2.95, 0.15, 2.7, 0.2, 0.3, -0.2, -0.3, -0.1),
    palmA: P(-0.1, 0.0, 0.55, 1.9, 1.0, 1.4, 0.45, -0.5, -0.4, -0.3),
    palmB: P(0.35, 0.05, 1.65, 0.0, -0.4, 1.2, 0.72, -0.6, -0.5, -0.3),
    crossA: P(0.1, 0.0, 0.9, 1.5, 0.2, 1.8, 0.5, -0.5, -0.4, -0.3),
    crossB: P(0.42, 0.05, 0.3, 1.2, 1.7, 0.0, 0.78, -0.6, -0.52, -0.2),
    wheelA: P(0.3, 0.1, -0.6, 0.8, 1.6, 0.4, -0.2, -0.9, 0.35, -0.6),
    wheelB: P(-0.5, 0.3, 0.3, 0.9, -1.1, 0.4, 2.05, -0.04, -0.12, -0.14),
    noonA: P(-0.35, -0.3, 2.9, 0.5, 2.6, 0.6, 0.6, -0.8, -0.45, -0.3),
    noonB: P(0.5, 0.05, 1.45, 0.0, 1.25, 0.1, 0.95, -0.85, -0.6, -0.3),
    airA: P(-0.1, 0.0, 2.4, 0.8, -1.2, 0.8, 1.2, -1.6, -0.4, -1.0),
    airB: P(0.35, 0.1, 0.8, 0.6, 1.8, 0.5, 1.35, -0.1, -0.5, -1.2),
    dawn: P(0.62, 0.3, 0.4, 0.6, -0.3, 0.6, 1.5, -2.2, -0.4, -1.6),
    rise: P(-0.25, -0.35, 3.0, 0.1, -0.8, 0.6, 1.25, -1.85, -0.3, -0.4),
    noon: P(-0.15, -0.35, 2.4, 0.1, -2.4, 0.1, 0.6, -0.9, -0.5, -0.8),
    call: P(-0.18, -0.4, 2.9, 0.1, 0.2, 1.6, 0.42, -0.35, -0.42, -0.2),
    cast: P(0.36, 0.02, 1.52, 0.02, -0.7, 0.7, 0.85, -0.75, -0.6, -0.15),
    whistle: P(0.05, -0.1, 1.55, 2.2, -0.4, 0.9, 0.35, -0.3, -0.35, -0.2),
    slide: P(-0.95, 0.6, 0.6, 0.4, -1.4, 0.3, 1.42, 0.0, 1.0, -1.9),
    heel: P(-0.12, 0.25, 2.2, 0.4, -2.1, -0.3, 0.12, 0.0, 1.1, -2.1),
    delve: P(0.95, 0.2, 0.55, 0.1, 0.25, 0.2, 1.35, -1.95, -0.25, -1.4),
    heave: P(-0.4, -0.45, 2.75, 0.2, 2.5, 0.25, 0.7, -0.6, -0.55, -0.2),
    haulA: P(0.4, -0.2, 2.1, 0.1, 1.9, 0.1, 0.8, -0.7, -0.5, -0.25),
    haulB: P(-0.5, -0.2, 0.9, 1.6, 0.6, 1.7, 0.9, -0.55, -0.5, -0.7),
    eclipse: P(-0.05, 0.25, 1.9, 2.25, 1.7, 2.35, 0.45, -0.5, -0.4, -0.3),
    flare: P(-0.15, -0.3, 2.3, 0.1, -2.3, 0.1, 0.55, -0.4, -0.45, -0.3),
    swingA: P(-0.45, 0.1, -1.6, -0.5, -0.4, 1.4, 0.9, -1.2, -0.5, -0.9),
    swingB: P(0.55, -0.1, 1.65, 0.05, 0.6, 1.0, 0.7, -0.9, -0.7, -0.5),
    point: P(-0.1, -0.25, 2.75, 0.1, 0.3, 1.0, 0.45, -0.4, -0.4, -0.3),
    pull: P(0.45, 0.1, 1.05, 0.1, 0.4, 1.2, 0.72, -0.6, -0.5, -0.3),
    victory: P(0.0, -0.22, 2.9, 0.3, 2.7, 0.3, 0.15, -0.05, -0.12, -0.05),
    bow: P(0.62, 0.4, 1.25, 1.95, 1.05, 2.05, 0.2, -0.1, -0.15, -0.05),
    stance: P(0.05, -0.1, 1.5, 0.2, 0.3, 1.9, 0.55, -0.5, -0.5, -0.3),
  };

  // =====================================================================
  // things made of light
  // =====================================================================
  /** a ray out of the sun: from its disc to where it lands */
  class Ray {
    constructor(f, x0, y0, x1, y1, w, life, C) { Object.assign(this, { kind: 'fx', layer: 'front', f, owner: f, x0, y0, x1, y1, w, life, C, t: 0, dead: false }); }
    update(dt) { this.t += dt; if (Math.random() < dt * 45) { const u = Math.random(); sparkle(U.lerp(this.x0, this.x1, u), U.lerp(this.y0, this.y1, u), 1, 160, this.C.rgb); } if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const k = this.t / this.life, a = k > 0.65 ? (1 - k) / 0.35 : 1, g = Math.min(1, this.t / 0.05), w = this.w * (k > 0.65 ? a : 1) * (1 + 0.06 * Math.sin(this.t * 70)), dx = this.x1 - this.x0, dy = this.y1 - this.y0, L = Math.hypot(dx, dy) * g;
      ctx.save(); if (this.y1 <= 2 && this.y0 < 0) { ctx.beginPath(); ctx.rect(-1e4, -1e4, 3e4, 1e4 + 3); ctx.clip(); }
      ctx.translate(this.x0, this.y0); ctx.rotate(Math.atan2(dy, dx)); ctx.globalAlpha = a;
      const beam = (h0, h1, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -h0); ctx.lineTo(L, -h1); ctx.lineTo(L, h1); ctx.lineTo(0, h0); ctx.closePath(); ctx.fill(); };
      beam(w * 0.3 + 3, w * 0.62 + 3, INK); beam(w * 0.3, w * 0.62, this.C.ray); beam(w * 0.22, w * 0.44, this.C.sun); beam(w * 0.1, w * 0.2, this.C.core);
      ctx.restore();
      if (g >= 1 && this.y1 > -30) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = this.C.sun; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(this.x1, 0, w * 1.15, w * 0.22, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = this.C.core; ctx.beginPath(); ctx.ellipse(this.x1, 0, w * 0.6, w * 0.1, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    }
  }
  /** a line of blows along a ray, sharing one list of who's been hit */
  function rayHits(f, x0, y0, x1, y1, w, o) {
    const len = Math.hypot(x1 - x0, y1 - y0), N = Math.max(1, Math.ceil(len / 46)), shared = new Map();
    for (let i = 0; i < N; i++) { const u = (i + 0.5) / N; f.hitbox(Object.assign({ attach: null, flip: false, x: U.lerp(x0, x1, u), y: U.lerp(y0, y1, u), hw: Math.max(24, w), hh: Math.max(24, w * 0.8), hit: shared }, o)); }
  }
  /** where a line from the sun through a point comes down */
  function through(S, x, y, m) {
    let dx = x - S.x, dy = y - S.y; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; let len = 1300;
    if (dy > 0.01) len = Math.min(len, -S.y / dy); if (dx > 0.01) len = Math.min(len, (m.arena.width - S.x) / dx); if (dx < -0.01) len = Math.min(len, S.x / -dx);
    return [S.x + dx * len, S.y + dy * len];
  }
  /** a bright mark on the floor: something is about to land (or come up) here */
  class Mark {
    constructor(f, d, w) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.owner = f; this.d = d; this.w = w || 62; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.d.markOff || this.t > 1.2) this.dead = true; }
    draw(ctx) {
      const x = this.d.tx, p = 0.5 + 0.5 * Math.sin(this.t * 16), w = this.w;
      ctx.save(); ctx.globalAlpha = 0.45 + 0.35 * p; ctx.fillStyle = '#ffe08a'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(x, -1, w, w * 0.19, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.ellipse(x, -1, w * Math.min(1, this.t / 0.3) * 0.7, w * 0.1, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
  }

  // ---------------- the hounds ----------------
  /** a hound made of light. ph: gallop, dir, a: tilt */
  function drawDog(ctx, x, y, dir, t, s, C, a, pounce) {
    const g = t * 17, leg = (off) => (pounce ? 0.95 * (off > 1 ? -1 : 1) : Math.sin(g + off) * 0.95);
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); ctx.rotate(a || 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const bob = pounce ? 0 : Math.sin(g * 1 + 0.6) * 3; ctx.translate(0, bob);
    const lines = () => {
      ctx.beginPath(); ctx.moveTo(-24, -4); ctx.quadraticCurveTo(0, -10, 20, -9); ctx.lineTo(31, -20); // back and neck
      for (const [bx, o, back] of [[20, 0], [16, 0.9], [-22, 2.6, 1], [-26, 3.4, 1]]) { const h = leg(o); const kx = bx + Math.sin(h) * 12, ky = -4 + Math.cos(h) * 12; ctx.moveTo(bx, -6); ctx.lineTo(kx, ky); ctx.lineTo(kx + Math.sin(h + (back ? -0.7 : 0.35)) * 12, ky + Math.cos(h + (back ? -0.7 : 0.35)) * 12); }
      ctx.moveTo(-24, -5); ctx.quadraticCurveTo(-38, -10, -45, -20 + Math.sin(g * 0.7) * 6);
    };
    ctx.strokeStyle = INK; ctx.lineWidth = 11; lines(); ctx.stroke(); ctx.strokeStyle = C.sun; ctx.lineWidth = 7; lines(); ctx.stroke();
    // a mane like the sun's rays
    ctx.fillStyle = C.ray; ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); for (let i = 0; i < 18; i++) { const q = (i / 18) * TAU + t * 1.5, r = i % 2 ? 11 : 18; ctx.lineTo(31 + Math.cos(q) * r, -21 + Math.sin(q) * r); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.sun; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(24, -28); ctx.lineTo(27, -39); ctx.lineTo(33, -30); ctx.lineTo(40, -27); ctx.lineTo(53, -23); ctx.lineTo(41, -19.5); ctx.lineTo(50, -13); ctx.lineTo(36, -11); ctx.lineTo(25, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(37, -24, 2.6, 0, TAU); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(37.8, -24, 1.2, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** let one go. i: first or second */
  function hound(f, ph, S, C, i) {
    const m = f.m, o = f.opp, away = S.dir(o), last = i === 1;
    const q = { r: 27, life: 2.2, stun: 0.42, pierce: false, groundDie: false, clashable: true, i, ph, src: f, run: 0, dir: away, dmg: last ? 15 : 11, kb: last ? [160, -640] : [70, -30], launch: last,
      render(ctx, p) { if (p.under) { const w = 34 + Math.sin(p.t * 30) * 4; ctx.fillStyle = '#5a4232'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, 2, w, 13, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.sun; ctx.beginPath(); ctx.ellipse(p.x, 2, w * 0.5, 6, 0, Math.PI, 0); ctx.fill(); return; } drawDog(ctx, p.x, p.y + 4, p.dir, p.t, 1.12, C, U.clamp(Math.atan2(p.vy, Math.abs(p.vx) + 200), -0.9, 0.9), p.air || p.got); },
      onDie(p) { sparkle(p.x, p.y - 10, 10, 320, C.rgb); FX.ring(p.x, p.y - 10, { r0: 6, r1: 46, life: 0.22, color: C.rgb, w: 4, add: false }); },
      onUpdate(p, dt, mm) {
        if (Math.random() < dt * 26) FX.add({ type: 'mote', x: p.x - p.dir * 26, y: p.y - 14, vx: -p.vx * 0.08, vy: U.rand(-40, 20), drag: 3, life: 0.35, size: 3.4, rot: 0, vr: 8, color: C.rgb, add: false });
        const tg = mm.opp(p.owner);
        if (p.got) { // fetch: it has them by the leg, and brings them back
          const g = p.got; p.run += dt; const L = g.hp > 0 && (g.state === 'hurt' || g.state === 'launched'), near = Math.abs(g.x - f.x) < 84;
          if (!L || p.run > 0.55 || near) { p.dead = true; p.onDie(p); return; }
          g.vx = p.dir * 760; if (g.state === 'hurt') g.stun = Math.max(g.stun, g.st + 0.3); p.x = g.x + p.dir * 18; p.y = Math.min(-26, g.y - 26); p.vx = 0; p.vy = 0; return;
        }
        if (p.under) { p.x = U.damp(p.x, tg.x, p.t < 0.34 + i * 0.32 ? 6 : 0, dt); p.y = 70; p.vx = 0; p.vy = 0; if (p.t > 0.46 + i * 0.32) { p.under = false; p.air = true; p.y = -10; p.vy = -960; p.life = p.t + 0.5; FX.dust(p.x, 0, 8); burst(p.x, -10, 70, 6, C.rgb); Au().play('crumble', 0.5); } return; }
        if (p.air) p.vy += 2300 * dt;
        if (p.y >= -26) { p.y = -26; p.vy = 0; if (p.air) { p.air = false; p.dir = U.sign(tg.x - p.x) || p.dir; p.vx = p.dir * 860; p.life = Math.min(p.life, p.t + 0.75); FX.dust(p.x, 0, 5); } if (!p.leapt && Math.abs(tg.x - p.x) < 130 && U.sign(tg.x - p.x) === p.dir) { p.leapt = p.air = true; p.vy = -430; } }
        if (p.x < 20 || p.x > mm.arena.width - 20) p.life = Math.min(p.life, p.t);
      } };
    if (ph === DAWN) Object.assign(q, { x: S.x, y: -26, vx: away * 930, vy: 0, onHit: plit(f, ph, 0.16) });
    else if (ph === NOON) { const x = S.x + (i ? 70 : -70), y = S.y, dx = o.x - x, dy = -40 - y, L = Math.hypot(dx, dy) || 1; Object.assign(q, { x, y, vx: (dx / L) * 1080, vy: (dy / L) * 1080 - 120, air: true, leapt: true, dir: U.sign(dx) || away, dmg: q.dmg + 3, burn: 1, kb: last ? [120, -760] : [50, -260], onHit: plit(f, ph, 0.12) }); } else if (ph === DUSK) { const d = U.sign(f.x - S.x) || away; Object.assign(q, { x: S.x, y: -26, dir: d, vx: d * 980, vy: 0, dmg: last ? 13 : 9, kb: last ? [120, -600] : [420, -20], pierce: !last, onHit: plit(f, ph, 0.08, (p, tg, res) => { if (!last && res === 'hit' && !tg.def.boss) p.got = tg; else if (!last) p.dead = true; }) }); } else Object.assign(q, { x: S.x, y: 70, vx: 0, vy: 0, under: true, leapt: true, dmg: last ? 16 : 12, launch: true, kb: last ? [90, -760] : [30, -430], onHit: plit(f, ph, 0.08) });
    Au().play('whoosh', 0.5); return f.proj(q);
  }

  // ---------------- a rope of plasma ----------------
  class Loop {
    constructor(f, S, d, C) { Object.assign(this, { kind: 'fx', layer: 'front', f, owner: f, S, d, C, t: 0, k: 0, dead: false, out: 0 }); }
    end() { const d = this.d, S = this.S; return d.grab ? [d.grab.x, d.grab.y - 56] : [U.lerp(S.x, d.tx, this.k), U.lerp(S.y, -50, this.k)]; }
    /** a point along it: out of the sun, up and over, and down on them */
    pt(u) { const S = this.S, [x1, y1] = this.end(), L = Math.hypot(x1 - S.x, y1 - S.y), b = (S.y > 0 ? -0.2 : S.y > -200 ? -1 : -0.25) * Math.min(230, 40 + L * 0.42) * Math.sin(u * Math.PI); return [U.lerp(S.x, x1, u) + Math.sin(u * 9 - this.t * 16) * 7 * Math.sin(u * Math.PI), U.lerp(Math.min(S.y, 6), y1, u) + b]; }
    update(dt) { this.t += dt; const d = this.d; if (d.loopOff) { this.out += dt * 6; if (this.out >= 1) this.dead = true; } else this.k = d.struck ? Math.min(1, this.k + dt * 14) : 0.16 + 0.05 * Math.sin(this.t * 14); if (Math.random() < dt * 40) { const [x, y] = this.pt(Math.random()); FX.add({ type: 'fire', x, y, vx: U.rand(-40, 40), vy: U.rand(-60, 0), life: 0.35, size: 12, size1: 3 }); } }
    draw(ctx) {
      const N = 26, q = []; for (let i = 0; i <= N; i++) q.push(this.pt(i / N)); ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 3e4, 1e4 + 3); ctx.clip(); ctx.globalAlpha = 1 - this.out; ctx.lineCap = ctx.lineJoin = 'round';
      const path = () => { ctx.beginPath(); q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); };
      for (const [w, c] of [[25, INK], [19, this.C.ray], [11, this.C.sun], [4, this.C.core]]) { path(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
      const g = this.d.grab; if (g) { ctx.lineWidth = 9; for (let i = 0; i < 2; i++) { ctx.strokeStyle = i ? this.C.sun : INK; ctx.lineWidth = i ? 6 : 11; ctx.beginPath(); ctx.ellipse(g.x, g.y - 58, 24, 9, 0.2, 0, TAU); ctx.ellipse(g.x, g.y - 40, 22, 8, -0.2, 0, TAU); ctx.stroke(); } }
      ctx.restore();
    }
  }
  /** the face of the sun, over whoever is inside it */
  class Inside {
    constructor(f, S, d, C) { Object.assign(this, { kind: 'fx', layer: 'front', f, owner: f, S, d, C, t: 0, a: 0, dead: false }); }
    update(dt) { this.t += dt; this.a = U.damp(this.a, this.d.inside ? 1 : 0, 14, dt); if (!this.d.inside && this.a < 0.03) this.dead = true; }
    draw(ctx) { const S = this.S, r = 66 + Math.sin(this.t * 32) * 4; ctx.save(); ctx.beginPath(); ctx.rect(-1e4, -1e4, 3e4, 1e4 + 2); ctx.clip(); const low = S.y > 0, y = low ? -14 : S.y; drawSun(ctx, S.x, y, r * this.a * (low ? 1.25 : 1), this.t * 2, this.a * (low ? 0.8 : 0.35), 14, this.C); ctx.globalAlpha = this.a * (low ? 0.3 : 0.72); ctx.fillStyle = this.C.sun; ctx.beginPath(); ctx.arc(S.x, y, r * this.a, 0, TAU); ctx.fill(); ctx.restore(); }
  }
  /** the sun coming up through the floor */
  class Break {
    constructor(f, x) { Object.assign(this, { kind: 'fx', layer: 'front', f, owner: f, x, t: 0, dead: false }); }
    update(dt) { this.t += dt; if (this.t > 0.62) this.dead = true; }
    draw(ctx) {
      const u = this.t / 0.62, y = U.lerp(50, -330, U.ease.out(u)), a = u > 0.6 ? (1 - u) / 0.4 : 1, r = U.lerp(52, 40, u), C = HOURS[0];
      ctx.save(); ctx.beginPath(); ctx.rect(this.x - 400, -900, 800, 902); ctx.clip();
      ctx.globalAlpha = a * 0.85; for (const [w, c] of [[74, INK], [66, C.ray], [44, C.sun], [18, C.core]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(this.x - w / 2, 2); ctx.lineTo(this.x + w / 2, 2); ctx.lineTo(this.x + w * 0.36, y); ctx.lineTo(this.x - w * 0.36, y); ctx.closePath(); ctx.fill(); }
      drawSun(ctx, this.x, y, r, this.t * 5, a, 12, C); ctx.restore();
    }
  }

  // ---------------- element ----------------
  SL.Elements.sun = {
    rgb: GOLD, card: 'mote', sfx: 'hit',
    hit(x, y, p) { glint(x, y, 14 + 10 * p); sparkle(x, y, Math.round(2 + 4 * p), 260); if (p > 1) FX.ring(x, y, { r0: 6, r1: 50 * p, life: 0.2, color: GOLD, w: 4, add: false }); },
    jump(x, y) { FX.ring(x, y, { r0: 8, r1: 46, life: 0.25, color: GOLD, w: 3, flat: 0.35, add: false }); sparkle(x, y, 4, 200); },
    mote(x, y, vx, vy) { FX.add({ type: 'mote', x, y, vx, vy, life: 0.4, size: 4, rot: Math.random() * 6, vr: 10, color: '255,226,130', add: false }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.sun = function (x, y, vx, vy) {
      if (Math.random() < 0.5) FX.add({ type: 'mote', x, y, vx: vx * 0.12 + U.rand(-40, 40), vy: vy * 0.12 - U.rand(20, 80), drag: 3, life: U.rand(0.25, 0.45), size: U.rand(2.4, 3.6), rot: Math.random() * 6, vr: U.rand(-10, 10), color: Math.random() < 0.5 ? '255,236,160' : GOLD, add: false });
      if (Math.random() < 0.18) glint(x, y, 12);
    };
  }

  // ---------------- icons ----------------
  const star = (ctx, x, y, r, n) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU, q = i % 2 ? r * 0.62 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); };
  const ICONS = {
    ray(ctx, s) { star(ctx, -0.24 * s, -0.26 * s, 0.24 * s, 8); ctx.beginPath(); ctx.moveTo(-0.12 * s, -0.06 * s); ctx.lineTo(0.02 * s, -0.18 * s); ctx.lineTo(0.48 * s, 0.24 * s); ctx.lineTo(0.2 * s, 0.46 * s); ctx.closePath(); ctx.fill(); },
    dogs(ctx, s) { ctx.beginPath(); for (const [x, y] of [[-0.34, 0.4], [-0.3, -0.02], [-0.38, -0.44], [-0.1, -0.24], [0.1, -0.22], [0.46, 0.02], [0.4, 0.14], [0.12, 0.16], [0.34, 0.26], [0.1, 0.36], [0.02, 0.44]]) ctx.lineTo(x * s, y * s); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0.02 * s, -0.04 * s, 0.055 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; },
    follow(ctx, s) { ctx.lineWidth = 0.09 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0.26 * s, 0.38 * s, Math.PI * 1.08, Math.PI * 1.8); ctx.stroke(); star(ctx, 0.34 * s, 0.02 * s, 0.2 * s, 8); ctx.fillRect(-0.48 * s, 0.32 * s, 0.96 * s, 0.07 * s); ctx.beginPath(); ctx.arc(-0.34 * s, 0.14 * s, 0.1 * s, 0, TAU); ctx.fill(); },
    eclipse(ctx, s) { ctx.beginPath(); ctx.arc(0, 0, 0.36 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0.12 * s, -0.04 * s, 0.32 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; },
    into(ctx, s) { star(ctx, 0.2 * s, -0.2 * s, 0.28 * s, 9); ctx.lineWidth = 0.09 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0.02 * s, -0.36 * s); ctx.quadraticCurveTo(-0.5 * s, -0.4 * s, -0.3 * s, 0.16 * s); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-0.24 * s, 0.28 * s, 0.17 * s, 0.12 * s, 0.3, 0, TAU); ctx.stroke(); },
    gong(ctx, s) { ctx.beginPath(); ctx.arc(-0.06 * s, 0, 0.34 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.arc(-0.06 * s, 0, 0.2 * s, 0, TAU); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; ctx.lineWidth = 0.08 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0.48 * s, 0.46 * s); ctx.lineTo(0.28 * s, -0.02 * s); ctx.stroke(); ctx.fillRect(0.14 * s, -0.16 * s, 0.26 * s, 0.18 * s); },
  };

  // =====================================================================
  // specials: one at every hour
  // =====================================================================
  /** the hour this one is being done at, and its name for that hour */
  function hour(f, names) {
    const S = dayOf(f); f.d.S = S; f.d.ph = S.ph; f.d.C = S.C;
    const c = f.m.callouts[f.m.callouts.length - 1]; if (names && c && c.f === f) c.name = names[S.ph];
    return S;
  }
  /** it's done its work: the sun moves on (once) */
  function spend(f) { const d = f.d; if (d.spent || !d.S) return; d.spent = true; d.S.step(); }
  const DOWN = (o) => o.state === 'down' || o.state === 'getup';

  const abilities = [
    {
      id: 'ray', name: 'Sunray', cd: 4.4,
      desc: 'Calls a ray straight out of the sun, through the foe. DAWN: flat across the whole stage, burning again and again. NOON: one great pillar that drops on a marked spot and launches. DUSK: red light from behind them that shoves them back to him. NIGHT: light bursts up through the floor under them.',
      icon: ICONS.ray,
      warn: { t: 0.24, range: 1200, block: true, jump: true },
      ai: { range: [110, 900], w: 1.0, cond: (f, o) => !DOWN(o) },
      start(f, m) { const S = hour(f, ['First Light', 'High Noon', 'Last Light', 'Ground Light']); f.vx *= 0.2; f.face(); if (!f.onGround) { f.vy = -120; f.grav = 0.15; } S.puff = 1; f.d.tx = f.opp.x; if (S.ph === NOON) m.addEnt(new Mark(f, f.d, 58)); Au().play('charge', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, S = d.S, ph = d.ph, C = d.C, T = ph === NOON ? 0.3 : 0.2;
        f.keys([[0, K.call], [T - 0.06, K.call], [T + 0.03, K.cast, U.ease.out], [0.52, K.cast], [0.66, K.idle]], t, 40);
        if (t < T - 0.08) { f.face(); const c = o.center(); d.tx = U.damp(d.tx, o.x + o.vx * 0.06, 16, dt); d.ty = c.y; if (Math.random() < dt * 40) { const J = f.pup.J; glint(J.hF.x + U.rand(-8, 8), J.hF.y + U.rand(-8, 8), 12, C.rgb); } return false; }
        if (t < T) return false;
        if (!d.fired) {
          d.fired = true; const ty = d.ty === undefined ? -58 : d.ty; Au().play('fire', 0.6); Au().play('zap', 0.35); S.puff = 1;
          if (ph === NOON) {
            const [x1, y1] = [d.tx, 0], x0 = S.x, y0 = S.y; m.addEnt(new Ray(f, x0, y0, x1, y1, 62, 0.42, C)); d.markOff = true;
            rayHits(f, x0, y0, x1, y1, 36, { life: 0.12, dmg: 34, kb: [110, -820], launch: true, heavy: true, burn: 1.6, kbDir: U.sign(x1 - f.x) || f.facing, chipK: 0.3, onHit: lit(f, ph, 0.2) });
            burst(x1, -20, 130, 12, C.rgb); FX.fireBurst(x1, -16, 8, 300, 0.9); FX.decal(x1, 0, 84, 'scorch', 7); m.cam.shake(9); Au().play('boom', 0.6);
          } else if (ph === NIGHT) {
            for (let i = -2; i <= 2; i++) { const x = d.tx + i * 44, y = -(230 - Math.abs(i) * 55); m.addEnt(new Ray(f, d.tx + i * 26, 16, x + i * 10, y, 34 - Math.abs(i) * 6, 0.4 + Math.abs(i) * 0.03, C)); }
            f.hitbox({ attach: null, flip: false, x: d.tx, y: -80, hw: 92, hh: 90, life: 0.1, dmg: 22, kb: [40, -760], launch: true, onHit: lit(f, ph, 0.16) }); FX.dust(d.tx, 0, 12); m.cam.shake(6); Au().play('crumble', 0.6);
          } else {
            const [x1, y1] = through(S, d.tx, ty, m); m.addEnt(new Ray(f, S.x, S.y, x1, y1, ph === DAWN ? 30 : 38, 0.42, C)); const dir = S.dir(o);
            if (ph === DAWN) rayHits(f, S.x, S.y, x1, y1, 26, { life: 0.36, multi: 0.09, dmg: 8, kb: [60, -30], stun: 0.32, kbDir: dir, chipK: 0.3, onHit: lit(f, ph, 0.11) });
            else rayHits(f, S.x, S.y, x1, y1, 30, { life: 0.36, multi: 0.12, dmg: 10, kb: [430, -60], stun: 0.42, kbDir: dir, chipK: 0.3, burn: 1, onHit: lit(f, ph, 0.09) });
            m.cam.shake(4);
          }
        }
        f.vx = 0; f.vy = 0;
        if (t >= 0.5) { spend(f); f.grav = 0.7; }
        return t >= 0.64;
      },
      cancel(f) { f.d.markOff = true; if (f.d.fired) spend(f); },
    },
    {
      id: 'dogs', name: 'Sun Dogs', cd: 6.5,
      desc: 'Whistles, and two hounds of light come out of the sun. DAWN: they race along the floor, one after the other. NOON: they leap down out of the sky. DUSK: the first gets the foe by the leg and FETCHES them back to him, the second tosses them up. NIGHT: they dig, and come up underneath.',
      icon: ICONS.dogs,
      ai: { range: [130, 760], w: 1.05, cond: (f, o) => !DOWN(o) },
      start(f) { const S = hour(f, ['Morning Hounds', 'Falling Hounds', 'Fetch', 'Buried Hounds']); f.vx *= 0.3; f.face(); if (!f.onGround) { f.vy = -120; f.grav = 0.4; } S.puff = 1; f.d.n = 0; Au().play('chime', 0.5); },
      update(f, t) {
        const d = f.d; f.keys([[0, K.whistle], [0.14, K.whistle], [0.2, K.cast, U.ease.out], [0.36, K.cast], [0.46, K.idle]], t, 40);
        if (d.n < 1 && t >= 0.12) { d.n = 1; hound(f, d.ph, d.S, d.C, 0); burst(d.S.x, Math.min(d.S.y, -8), 80, 8, d.C.rgb); }
        if (d.n < 2 && t >= (d.ph === DUSK ? 0.42 : 0.28)) { d.n = 2; hound(f, d.ph, d.S, d.C, 1); }
        if (t >= 0.44) spend(f);
        return t >= 0.48;
      },
      cancel(f) { if (f.d.n) spend(f); },
    },
    {
      id: 'follow', name: 'Follow the Sun', cd: 5.6,
      desc: 'He goes where the sun goes. DAWN: a rising palm that carries him up after the foe. NOON: vanishes into the light and drops heel-first out of the sky on top of them. DUSK: a long slide under them, out the other side, that leaves them staring into the sun. NIGHT: heaves the sun up out of the floor under them, and it\'s morning.',
      icon: ICONS.follow,
      ai: { range: [0, 420], w: 1.25, cond: (f, o, d, dy) => { const p = dayOf(f).ph; return !DOWN(o) && (p === NOON || p === NIGHT ? true : d < (p === DUSK ? 260 : 130) && dy > -200); } },
      start(f, m) { const S = hour(f, ['Sunrise', 'Zenith', 'Sundown', 'Daybreak']); f.face(); f.vx *= 0.2; f.d.tx = f.opp.x; if (S.ph === NIGHT) { m.addEnt(new Mark(f, f.d, 74)); if (!f.onGround) { f.vy = -100; f.grav = 0.3; } } S.puff = 1; Au().play('charge', 0.4); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, ph = d.ph, C = d.C;
        if (ph === DAWN) {
          if (t < 0.11) { f.pose(K.dawn, 40); f.face(); f.vx = Math.abs(o.x - f.x) > 64 ? f.facing * 560 : 0; if (Math.random() < dt * 40) FX.add({ type: 'mote', x: f.x + U.rand(-30, 30), y: f.y - U.rand(2, 10), vx: U.rand(-60, 60), vy: -U.rand(60, 160), life: 0.4, size: 3, rot: 0, vr: 8, color: '255,210,90', add: false }); return false; }
          if (!d.fired) { d.fired = true; f.onGround = false; f.plat = null; f.vy = -1080; f.vx = f.facing * 170; f.hitbox({ ox: 32, oy: -70, hw: 54, hh: 84, life: 0.2, dmg: 23, kb: [100, -1080], launch: true, onHit: lit(f, ph, 0.16) }); FX.ring(f.x, f.y - 4, { r0: 10, r1: 120, life: 0.3, color: C.rgb, w: 5, flat: 0.3, add: false }); sparkle(f.x, f.y - 10, 10, 320); Au().play('whoosh', 1); Au().play('fire', 0.4); }
          f.pose(K.rise, 40); f.pup.trailOn = 'handF'; f.ghost(0.05);
          if (t < 0.38) return false;
          f.pup.trailOn = null; f.vy = Math.max(f.vy, -220); f.jumps = Math.max(1, f.jumps); spend(f); return true;
        }
        if (ph === NOON) {
          if (t < 0.12) { f.pose(K.call, 40); f.pup.alpha = Math.max(0.05, 1 - t / 0.12); return false; }
          if (!d.up) { d.up = true; sparkle(f.x, f.y - 60, 14, 380, C.rgb); f.inv = Math.max(f.inv, 0.26); f.x = U.clamp(o.x + o.vx * 0.12, 50, m.arena.width - 50); f.y = Math.min(o.y - 230, -290); f.onGround = false; f.plat = null; f.vx = 0; f.vy = 0; burst(f.x, f.y - 50, 110, 10, C.rgb); Au().play('chime', 0.5); }
          if (t < 0.3) { f.vy = -20; f.grav = 0; f.pup.alpha = 1; f.pose(K.noon, 40); f.x = U.damp(f.x, U.clamp(o.x, 50, m.arena.width - 50), 8, dt); return false; }
          if (!d.fired) { d.fired = true; f.grav = 0; f.vy = 1650; d.hb = f.hitbox({ ox: 0, oy: -14, hw: 42, hh: 52, life: 0.42, dmg: 27, heavy: true, kb: o.onGround ? [170, -640] : [90, 1150], launch: o.onGround, stun: 0.55, burn: 1, kbDir: undefined, onHit: lit(f, ph, 0.16) }); Au().play('whoosh', 1.1); }
          if (!d.land) {
            f.pose(K.heel, 50); f.ghost(0.06); f.vx = 0; if (Math.random() < dt * 60) FX.add({ type: 'fire', x: f.x + U.rand(-12, 12), y: f.y - U.rand(0, 60), vx: 0, vy: -200, life: 0.3, size: 14, size1: 3 });
            if (!f.onGround && t < 1.1) return false;
            d.land = t; if (d.hb) d.hb.dead = true; if (f.onGround) { f.hitbox({ ox: 0, oy: -20, hw: 118, hh: 26, life: 0.07, dmg: 9, kb: [190, -480], launch: true, kbDir: undefined, onHit: lit(f, ph, 0.08) }); burst(f.x, f.y - 10, 130, 12, C.rgb); FX.fireBurst(f.x, f.y - 10, 8, 340, 0.9); FX.dust(f.x, f.y, 10); m.cam.shake(10); Au().play('boom', 0.6); }
          }
          f.pose(K.dawn, 40); f.vx = 0; if (t > d.land + 0.14) spend(f); return t > d.land + 0.2;
        }
        if (ph === DUSK) {
          if (t < 0.1) { f.pose(K.dawn, 40); f.face(); return false; }
          if (!d.fired) { d.fired = true; d.dir = f.facing; d.x0 = f.x; f.passThrough = true; f.inv = Math.max(f.inv, 0.12); f.hitbox({ ox: 26, oy: -26, hw: 48, hh: 32, life: 0.36, dmg: 24, kb: [-130, -640], launch: true, burn: 1, kbDir: d.dir, onHit: lit(f, ph, 0.3) }); if (!f.onGround) f.vy = 620; Au().play('whoosh', 1); Au().play('fire', 0.5); }
          if (t < 0.44) { f.facing = d.dir; f.vx = d.dir * U.lerp(1250, 620, (t - 0.1) / 0.34); f.pose(K.slide, 50); f.ghost(0.06); f.pup.trailOn = 'footF'; for (let i = 0; i < 2; i++) if (Math.random() < 0.6) FX.add({ type: 'fire', x: f.x - d.dir * U.rand(0, 40), y: f.y - U.rand(2, 14), vx: -d.dir * U.rand(20, 120), vy: -U.rand(20, 120), life: 0.4, size: U.rand(9, 16), size1: 2 }); return false; }
          f.pup.trailOn = null; f.passThrough = false; f.vx *= 0.6; f.face(); f.pose(K.stance, 24); spend(f); return t >= 0.54;
        }
        // night: up it comes
        if (t < 0.26) { f.pose(K.delve, 40); f.face(); if (t < 0.18) d.tx = U.damp(d.tx, o.x + o.vx * 0.08, 16, dt); if (Math.random() < dt * 40) FX.dust(d.tx + U.rand(-50, 50), 0, 1); m.cam.shake(2); return false; }
        if (!d.fired) {
          d.fired = d.markOff = true; m.addEnt(new Break(f, d.tx)); f.hitbox({ attach: null, flip: false, x: d.tx, y: -90, hw: 78, hh: 110, life: 0.16, dmg: 28, kb: [60, -1080], launch: true, heavy: true, burn: 1.4, onHit: lit(f, ph, 0.22) });
          FX.rockBurst(d.tx, -6, 14, 460, 1, 0); FX.fireBurst(d.tx, -20, 12, 420, 1.1); burst(d.tx, -30, 170, 14, C.rgb); m.flash('255,220,150', 0.2); m.cam.shake(12); Au().play('boom', 0.8); Au().play('crumble', 0.8); d.S.hide = true;
        }
        f.pose(K.heave, 40); if (t >= 0.5) { d.S.hide = false; spend(f); } return t >= 0.56;
      },
      cancel(f) { const d = f.d; f.pup.trailOn = null; d.markOff = true; if (d.S) d.S.hide = false; if (d.fired) spend(f); },
    },
    {
      id: 'eclipse', name: 'Eclipse', cd: 12,
      desc: 'The moon slides over his sun and he waits. Shots sink into the dark, and whoever strikes him gets the DIAMOND RING: BLINDED on the spot, and it\'s NOON at once. If nobody bites, the corona flares anyway. The only special that doesn\'t move the day on.',
      icon: ICONS.eclipse,
      ai: { stance: true, range: [0, 240], w: 0.4, cond: (f, o) => o.state === 'attack' || o.state === 'ability' },
      start(f) { hour(f); f.vx = 0; f.face(); f.d.eat = 0; if (!f.onGround) { f.vy = -60; f.grav = 0.25; } Au().play('whoosh', 0.4); },
      update(f, t, dt, m) {
        const d = f.d, S = d.S, WIN = 0.62;
        if (d.ring) { f.pose(K.flare, 40); return t >= d.ring + 0.3; }
        if (t < WIN) {
          S.moon = Math.min(1, t / 0.13); f.pose(K.eclipse, 40);
          for (const e of m.ents) { if (e.kind !== 'proj' || e.dead || e.owner === f) continue; if (Math.abs(e.x - f.x) < 70 && Math.abs(e.y - (f.y - 60)) < 90) { e.dead = true; d.eat++; sparkle(e.x, e.y, 6, 200); Au().play('whoosh', 0.3); } }
          return false;
        }
        if (!d.flared) { d.flared = true; f.hitbox({ ox: 0, oy: -60, hw: 140, hh: 90, life: 0.1, dmg: 13 + d.eat * 4, kb: [380, -320], kbDir: undefined, onHit: G(0.35 + d.eat * 0.15) }); burst(f.x, f.y - 60, 150, 14); m.flash('255,246,214', 0.18); Au().play('chime', 0.6); }
        f.pose(K.flare, 40); return t >= WIN + 0.3;
      },
      onHitTaken(f, h, src, m) {
        const d = f.d, S = d.S;
        if (f.st > 0.62 || d.ring || d.flared) return undefined;
        if (h.kind === 'proj') { h.dead = true; d.eat++; sparkle(h.x, h.y, 6, 200); return null; }
        if (!src || src === f || Math.abs(src.x - f.x) > 220) return undefined;
        // the diamond ring, and noon behind it
        d.ring = f.st; f.facing = U.sign(src.x - f.x) || f.facing; blindFoe(f, src, src.glareCool > 0 ? 0.5 : BLIND_T);
        f.hitbox({ ox: 60, oy: -60, hw: 90, hh: 80, life: 0.08, dmg: 18, kb: [300, -260], stun: 0.6, unblockable: true });
        if (!(S.mid > 0)) { if (S.ph === NIGHT) S.dawn(); S.hits[0] = true; S.ph = NOON; S.goal = SPOT[NOON]; }
        S.puff = 1; glint(S.x, Math.min(S.y, -60), 90, '255,255,255'); const J = f.pup.J; burst(J.head.x, J.head.y, 170, 16);
        if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 228, 'DIAMOND RING', '#ffe27a', 24);
        m.flash('255,255,255', 0.4); m.hitstop = Math.max(m.hitstop, 0.08); f.inv = Math.max(f.inv, 0.35);
        return null;
      },
    },
    {
      id: 'into', name: 'Into the Sun', cd: 11,
      desc: 'A loop of plasma whips out of the sun, ropes the foe and hauls them INSIDE it to cook, then it spits them out. DAWN: skimming back across the floor to him. NOON: straight down out of the sky. DUSK: over to him in a high arc. NIGHT: dragged to the glowing floor, then blown up out of it.',
      icon: ICONS.into,
      warn: { t: 0.38, range: 1000, block: true, jump: true },
      ai: { range: [80, 820], w: 0.95, cond: (f, o) => !DOWN(o) },
      start(f, m) { const S = hour(f); f.vx = 0; f.face(); if (!f.onGround) { f.vy = -100; f.grav = 0.12; } f.d.tx = f.opp.x; S.puff = 1; m.addEnt(new Mark(f, f.d, 60)); m.addEnt(new Loop(f, S, f.d, f.d.C)); Au().play('charge', 0.8); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, S = d.S, ph = d.ph, C = d.C, T = 0.36, IN = 0.46, COOK = 0.42;
        if (t < T) { if (t < T - 0.1) d.tx = U.clamp(U.damp(d.tx, o.x + o.vx * 0.05, 14, dt), 40, m.arena.width - 40); f.face(); f.vx = 0; f.pose(K.call, 30); return false; }
        f.vx = 0; if (f.vy < 0) f.vy = 0;
        if (!d.fired) {
          d.fired = d.struck = d.markOff = true; Au().play('whoosh', 1); Au().play('fire', 0.8);
          f.hitbox({ attach: null, flip: false, x: d.tx, y: -76, hw: 62, hh: 96, life: 0.1, dmg: 12, kb: [0, -330], launch: true, onHit: lit(f, ph, 0.14, (tg, res) => { if (res === 'hit' && !tg.def.boss && tg.state === 'launched') { d.grab = tg; d.g0 = f.st; d.gx = tg.x; d.gy = tg.y; m.addEnt(new Inside(f, S, d, C)); Au().play('zap', 0.5); } }) });
        }
        const g = d.grab;
        if (!g) { f.pose(t < T + 0.12 ? K.haulA : K.idle, 30); if (t > T + 0.16) d.loopOff = true; if (t > T + 0.3) { spend(f); return true; } return false; }
        const u = t - d.g0, cx = S.x, cy = ph === NIGHT ? 0 : Math.min(-4, S.y + 58);
        if (g.hp <= 0 || g.state !== 'launched') { d.loopOff = true; d.inside = false; d.grab = null; spend(f); return true; }
        f.facing = U.sign(cx - f.x) || f.facing;
        const to = (x, y) => { g.vx = U.clamp((x - g.x) / Math.max(dt, 1 / 120), -3200, 3200); g.vy = U.clamp((y - g.y) / Math.max(dt, 1 / 120), -3200, 3200) - 2700 * dt; g.onGround = false; g.bounced = true; };
        if (u < IN) { const k = U.ease.in(u / IN); to(U.lerp(d.gx, cx, k), Math.min(-2, U.lerp(d.gy, cy, k) - Math.sin(k * Math.PI) * 60)); g.spinV = 14; f.pose(u % 0.24 < 0.12 ? K.haulA : K.haulB, 26); return false; }
        if (u < IN + COOK) {
          if (!d.inside) { d.inside = true; d.loopOff = true; d.n = 0; S.puff = 1; m.cam.shake(6); Au().play('fire', 1); }
          to(cx, cy - 2); f.pose(K.heave, 20); S.puff = Math.max(S.puff, 0.7);
          if ((u - IN) / COOK * 4 > d.n) { d.n++; g.inv = 0; f.hitbox({ attach: null, flip: false, x: g.x, y: g.y - 56, hw: 40, hh: 60, life: 0.02, dmg: 7, kb: [0, -320], launch: true, burn: 1.5, unblockable: true, onHit: (tg) => addGlare(f, tg, 0.05) }); FX.fireBurst(cx, Math.min(-20, S.y), 7, 380, 1); }
          return false;
        }
        d.inside = false; const back = U.sign(f.x - g.x) || -f.facing, V = [[720, -300], [90, 1250], [640, -620], [80, -1060]][ph]; g.inv = 0;
        f.hitbox({ attach: null, flip: false, x: g.x, y: g.y - 56, hw: 44, hh: 64, life: 0.03, dmg: 24, kb: V, launch: V[1] < 0, heavy: true, unblockable: true, burn: 2, kbDir: back, onHit: lit(f, ph, 0.12) });
        g.bounced = false; d.grab = null; burst(cx, Math.min(-30, S.y), 190, 16, C.rgb); FX.fireBurst(cx, Math.min(-30, S.y), 16, 520, 1.3); m.flash('255,220,150', 0.18); m.cam.shake(12); Au().play('boom', 0.9); f.pose(K.pull, 40); spend(f);
        return true;
      },
      cancel(f) { const d = f.d; d.markOff = true; d.loopOff = true; d.inside = false; d.grab = null; if (d.fired) spend(f); },
    },
  ];

  // =====================================================================
  // the ultimate: The Dawn Gong
  // =====================================================================
  /** night, and a sun as big as the sky. It rings when it's struck */
  class BigSun {
    constructor(c, d) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.owner = c.f; this.d = d; this.t = 0; this.dead = false; }
    update(dt, m) { this.t += dt; const d = this.d; for (const r of d.rings) r.t += dt; d.jolt = U.damp(d.jolt, 0, 5, dt); if (m.cine !== this.c) { d.night = U.damp(d.night, 0, 5, dt); d.a = U.damp(d.a, 0, 9, dt); if (d.night < 0.02 && d.a < 0.02) this.dead = true; } }
    draw(ctx, m) {
      const d = this.d, V = m.cam.view(), w = V.x1 - V.x0 + 40, h = -V.y0 + 20;
      ctx.save(); ctx.beginPath(); ctx.rect(V.x0 - 20, V.y0 - 20, w, h); ctx.clip();
      ctx.globalAlpha = d.night; const g = ctx.createLinearGradient(0, V.y0, 0, 0); g.addColorStop(0, '#15102c'); g.addColorStop(0.6, U.mix('#3a2450', '#7a2436', d.red)); g.addColorStop(1, U.mix('#c8663c', '#d8382a', d.red)); ctx.fillStyle = g; ctx.fillRect(V.x0 - 20, V.y0 - 20, w, h);
      if (d.a > 0.01) {
        const r = d.sr * (1 + d.jolt * 0.05 * Math.sin(this.t * 46)), x = d.sx + Math.sin(this.t * 60) * d.jolt * 7, y = d.sy, sun = U.mix('#ffc83a', '#ff6a2c', d.red), ray = U.mix('#ff9a2a', '#c8262e', d.red);
        ctx.globalAlpha = d.a * 0.25; ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(x, y, r * 1.75, 0, TAU); ctx.fill();
        drawSun(ctx, x, y, r, this.t * 0.18, d.a, 22, { sun, ray, core: U.mix('#ffe27a', '#ff9a4a', d.red) });
        // a gong's face: the boss in the middle, a rim, and the note running out over it
        ctx.globalAlpha = d.a; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
        ctx.strokeStyle = ray; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, r * 0.84, 0, TAU); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r * 0.4, 0, TAU); ctx.stroke();
        for (const q of d.rings) for (let i = 0; i < 3; i++) { const u = q.t * 1.5 - i * 0.13; if (u <= 0 || u >= 1) continue; ctx.globalAlpha = d.a * (1 - u) * 0.9; ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 16 * (1 - u) + 2; ctx.beginPath(); ctx.arc(x, y, u * r * 1.05, 0, TAU); ctx.stroke(); }
        if (d.crack > 0) { ctx.globalAlpha = d.a; ctx.strokeStyle = '#fffdf0'; ctx.lineWidth = 7; ctx.lineJoin = 'miter'; for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 1; j < 6; j++) { const l = Math.min(d.crack, 1) * r * j / 5, b = a + Math.sin(i * 7 + j * 3) * 0.2; ctx.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); } ctx.stroke(); } }
      }
      ctx.restore(); ctx.globalAlpha = 1;
    }
  }
  const SPREAD = P(-0.1, -0.3, 2.1, 0.2, -2.1, -0.2, 0.55, -0.15, -0.55, -0.15), JOLT = P(0.5, 0.6, 1.5, -0.6, -1.5, 0.6, 1.0, -0.5, -0.2, -0.5);
  const HITS = [2.05, 2.55, 3.05];
  const ultimate = {
    name: 'The Dawn Gong', kanji: '暁鐘',
    desc: 'Night falls, and the sun comes up as big as the sky, with the foe pinned to the middle of it. He takes out his mallet and does what he does every morning: he rings it, once, twice, three times, and then a last time with everything he has.',
    icon: ICONS.gong,
    start(c, m) {
      const d = (c.d = { night: 0, a: 0, sx: 0, sy: 300, sr: 235, rings: [], jolt: 0, red: 0, crack: 0, n: 0 }), f = c.f;
      c.o.setState('ultVictim', true); c.o.vx = c.o.vy = 0; d.dir = U.sign(c.o.x - f.x) || f.facing; d.sx = U.clamp(c.o.x, 420, m.arena.width - 420); m.gradeT.dark = 0.12; m.addEnt(new BigSun(c, d)); Au().play('bell', 0.7);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, pt = d.pt || 0; d.pt = t; const cross = (x) => pt < x && t >= x;
      o.vx = o.vy = 0; const cy = -262, hang = (k) => { o.onGround = false; o.x = U.damp(o.x, d.sx, k, dt); o.y = U.damp(o.y, cy + 58, k, dt); };
      const ring = (dmg, big) => { d.rings.push({ t: 0 }); d.jolt = 1; d.jt = t; m.ultHit(c, dmg, { stop: big ? 0.1 : 0.05, shake: big ? 20 : 12, sfx: 'heavy', power: 1.5 }); Au().play('bell', 1.2); Au().play('boom', 0.5); burst(o.x, o.y - 58, 150, 12); };
      if (t < 0.8) { d.night = U.damp(d.night, 1, 5, dt); f.facing = dir; f.pose(K.bow, 10); f.vx = 0; f.vy = f.onGround ? 0 : f.vy + 1800 * dt; if (!f.onGround) { f.y = Math.min(0, f.y + f.vy * dt); f.onGround = f.y >= 0; } o.pup.set(PO.hurt, 8); m.focus = { x: (f.x + o.x) / 2, y: -170, z: 1, k: 3 }; return false; }
      f.onGround = false;
      if (t < 1.85) {
        if (cross(0.8)) { Au().play('charge', 1); f.onGround = true; }
        d.a = U.damp(d.a, 1, 5, dt); const u = U.clamp((t - 0.8) / 0.95, 0, 1); d.sy = U.lerp(300, cy, U.ease.out(u)); if (u > 0.35) hang(5); f.onGround = true; f.x = U.damp(f.x, d.sx - dir * 330, 5, dt); f.y = U.damp(f.y, 0, 9, dt); f.facing = dir;
        o.facing = -dir; o.pup.set(SPREAD, 7); f.pup.fx.mallet = U.damp(f.pup.fx.mallet || 0, t > 1.3 ? 1 : 0, 10, dt); f.pose(t < 1.3 ? K.cutin : K.swingA, 10); m.focus = { x: d.sx - dir * 40, y: -235, z: 0.86, k: 3 }; return false;
      }
      // three to wake it, from one side and then the other
      if (t < 3.35) {
        hang(12); f.pup.fx.mallet = 1; let i = 0; while (i < 3 && t >= HITS[i] + 0.12) i++; const T = HITS[Math.min(i, 2)], s = i % 2 ? 1 : -1, sd = dir * s;
        const u = U.clamp((t - (T - 0.3)) / 0.3, 0, 1); if (i < 3) { f.facing = -sd; f.x = U.damp(f.x, d.sx + sd * (t < T ? U.lerp(230, 104, u * u) : 104), 22, dt); f.y = U.damp(f.y, cy + 70 - Math.sin(u * Math.PI) * 40, 18, dt); f.pose(t < T - 0.03 ? K.swingA : K.swingB, 55); f.pup.trailOn = 'handF'; f.ghost(0.06); }
        for (let q = 0; q < 3; q++) if (cross(HITS[q])) ring(22 + q * 3, false);
        const j = U.clamp(1 - (t - (d.jt || 0)) / 0.3, 0, 1); SL.copyPose(TMP, d.jt && j > 0.35 ? JOLT : SPREAD); if (f.facing > 0 === o.facing > 0) TMP[0] *= -1; o.pup.set(TMP, 40); m.focus = { x: d.sx, y: -225, z: 0.98, k: 5 }; return false;
      }
      // and one more. Everything he has
      if (t < 4.25) {
        hang(12); d.red = U.damp(d.red, 1, 4, dt); if (cross(3.35)) { Au().play('charge', 1.2); f.pup.trailOn = null; } const u = U.clamp((t - 3.35) / 0.55, 0, 1); f.facing = dir;
        if (t < 4.0) { f.x = U.damp(f.x, d.sx - dir * 330, 7, dt); f.y = U.damp(f.y, cy - 130, 7, dt); f.pose(K.swingA, 12); f.pup.fx.mallet = U.lerp(1, 2.3, u); } else { const v = (t - 4.0) / 0.25; f.x = U.lerp(d.sx - dir * 330, d.sx - dir * 118, v * v); f.y = U.lerp(cy - 130, cy + 66, v * v); f.pose(v > 0.65 ? K.swingB : K.swingA, 60); f.ghost(0.1); f.pup.trailOn = 'handF'; }
        o.pup.set(SPREAD, 12); m.focus = { x: d.sx - dir * 60, y: -270, z: t < 4 ? 0.88 : 0.96, k: 4 }; return false;
      }
      if (cross(4.25)) { ring(24, true); d.crack = 0.05; f.pose(K.swingB, 60); }
      if (t < 4.75) { hang(12); d.crack = U.damp(d.crack, 1.05, 9, dt); d.sr += dt * 30; o.pup.set(JOLT, 30); f.pose(K.swingB, 30); m.cam.shake(5); m.focus = { x: d.sx, y: -230, z: 1.05, k: 6 }; return false; }
      if (cross(4.75)) {
        f.pup.trailOn = null; d.a = 0; d.night = 0.35; m.flash('255,246,214', 0.75); for (let i = 0; i < 3; i++) FX.ring(o.x, o.y - 58, { r0: 40, r1: 420 + i * 130, life: 0.5 + i * 0.12, color: i ? GOLD : '255,255,255', w: 12 - i * 3, add: false });
        FX.fireBurst(o.x, o.y - 58, 26, 760, 1.7); sparkle(o.x, o.y - 58, 40, 900); Au().play('boom', 1.2); Au().play('shatter', 0.7); m.ultFinish(c, 104, dir * 700, -240);
        if (f.day) { f.day.ph = NOON; f.day.goal = f.day.a = SPOT[NOON]; f.day.hits[0] = true; f.day.nightT = 0; }
      }
      f.pup.fx.mallet = U.damp(f.pup.fx.mallet || 0, 0, 5, dt); f.vy = Math.min(900, (f.vy || 0) + 1500 * dt); f.y = Math.min(0, f.y + f.vy * dt); f.onGround = f.y >= 0; f.pose(f.onGround ? K.stance : K.noon, 14); m.focus = null;
      return t >= 5.35;
    },
  };

  // =====================================================================
  // the string: palms, a wheel kick, and a blow with the whole sun behind it
  // =====================================================================
  const combo = [
    { dur: 0.22, cancel: 0.1, lunge: 60, trail: 'handF', trailT: [0.02, 0.1], keys: [[0, K.palmA], [0.06, K.palmB, U.ease.out], [0.22, K.idle]], hits: [{ t: 0.06, life: 0.07, ox: 60, oy: -86, hw: 48, hh: 32, dmg: 16, kb: [170, -50], stun: 0.32, onHit: G(0.07) }] },
    { dur: 0.24, cancel: 0.11, lunge: 60, trail: 'handB', trailT: [0.02, 0.11], keys: [[0, K.crossA], [0.07, K.crossB, U.ease.out], [0.24, K.idle]], hits: [{ t: 0.07, life: 0.07, ox: 60, oy: -86, hw: 50, hh: 34, dmg: 17, kb: [190, -60], stun: 0.34, onHit: G(0.07) }] },
    { dur: 0.32, cancel: 0.16, lunge: 90, trail: 'footF', trailT: [0.04, 0.17], keys: [[0, K.wheelA], [0.09, K.wheelB, U.ease.out], [0.18, K.wheelB], [0.32, K.idle]], hits: [{ t: 0.09, life: 0.08, ox: 56, oy: -80, hw: 54, hh: 46, dmg: 20, kb: [130, -90], stun: 0.42, onHit: G(0.08) }], fx(f) { if (f.at(0.09)) FX.add({ type: 'arcwave', x: f.x + f.facing * 40, y: f.y - 80, rot: f.facing > 0 ? 0 : Math.PI, len: 1.5, size: 34, size1: 66, life: 0.2, color: GOLD, add: false }); } },
    { dur: 0.5, cancel: 0.28, lunge: 60, trail: 'hands', trailT: [0.08, 0.2], keys: [[0, K.noonA], [0.1, K.noonA], [0.14, K.noonB, U.ease.out], [0.36, K.noonB], [0.5, K.idle]], hits: [{ t: 0.14, life: 0.1, ox: 74, oy: -80, hw: 68, hh: 60, dmg: 29, kb: [420, -700], launch: true, heavy: true, sunny: true, onHit: G(0.18) }],
      fx(f) { if (f.at(0.14)) { const J = f.pup.J, S = f.day; burst(J.hF.x + f.facing * 20, J.hF.y, 80, 8); Au().play('fire', 0.4); if (S && S.show > 0.5) { S.puff = 1; f.m.addEnt(new Ray(f, S.x, Math.min(S.y, 14), f.x + f.facing * 74, f.y - 74, 20, 0.2, S.C)); } } } },
  ];
  /** which way the last blow sends them: the way the light goes */
  const SENDS = [[460, -560], [90, -860], [-330, -700], [40, -960]];
  const air = {
    dur: 0.34, cancel: 0.2, grav: 0.4, trail: 'footF', trailT: [0.12, 0.24], keys: [[0, K.airA], [0.07, K.palmB, U.ease.out], [0.15, K.airA], [0.2, K.airB, U.ease.out], [0.34, PO.fall]],
    hits: [{ t: 0.07, life: 0.07, ox: 54, oy: -70, hw: 50, hh: 44, dmg: 12, kb: [120, -240], stun: 0.36, onHit: G(0.06) }, { t: 0.2, life: 0.08, ox: 44, oy: -40, hw: 56, hh: 56, dmg: 14, kb: [200, 260], stun: 0.36, onHit: G(0.06) }],
  };

  // ---------------- the CPU: it reads the sky ----------------
  function think(ai, f, o, c) {
    const S = dayOf(f), ph = S.ph, ok = (i) => f.cds[i] <= 0 && f.abilityOK(i), R = Math.random(), use = (i) => { ai.press('ab', i); return true; };
    const melee = () => { ai.press('attack'); ai.comboT = 0.9; ai.comboPress = 0.12; ai.mx = 0; };
    const dist = Math.abs(o.x - f.x), dir = U.sign(o.x - f.x) || f.facing, dy = o.y - f.y, reel = o.isHit() && !DOWN(o);
    if (o.blind > 0 && o.hp > 0) {
      if (dist <= 100 && Math.abs(dy) < 80) { if (o.blind < 0.7 && R < 0.5) { if (ok(2)) return use(2); if (ok(4)) return use(4); } melee(); return true; }
      if (dist > 200 && ok(4) && R < 0.3) return use(4);
      if (dist < 460 && f.dashCd <= 0) { ai.mx = dir; ai.moveT = 0.25; ai.press('dash'); return true; }
      if (dist > 260 && ok(0) && R < 0.4) return use(0);
      ai.mx = dir; ai.moveT = 0.2; return true;
    }
    // a foe in the air: whatever reaches up there at this hour
    if (!o.onGround && reel && dist < 420) {
      if (!f.onGround && Math.abs(dy) < 110 && dist < 120) { melee(); return true; }
      if ((ph === NOON || S.mid > 0) && ok(2) && R < 0.4) return use(2);
      if (ph !== NIGHT && ok(0) && R < 0.35) return use(0);
      if (ok(4) && dy > -120 && R < 0.3) return use(4);
      if (f.jumps > 0 && dy < -70 && dist < 200 && R < 0.55) { ai.press('jump'); ai.mx = dir; ai.moveT = 0.3; return true; }
    }
    if (reel && o.onGround && dist <= 100 && Math.abs(dy) < 70 && R < 0.85) { melee(); return true; }
    if (reel && o.onGround && dist > 100 && dist < 320 && f.dashCd <= 0 && R < 0.5) { ai.mx = dir; ai.moveT = 0.25; ai.press('dash'); return true; }
    if (S.mid > 0 && !DOWN(o)) { for (const i of [2, 0, 4, 1]) if (ok(i) && R < 0.5) return use(i); }
    // at night: get the sun back up
    if (ph === NIGHT && !DOWN(o) && dist < 700) { if (ok(2) && R < 0.35) return use(2); if (ok(0) && R < 0.2) return use(0); }
    if ((o.glare || 0) > 0.55 && dist > 150 && dist < 800 && R < 0.45) { if (ok(0)) return use(0); if (ok(1)) return use(1); }
    if (o.state === 'block' && dist < 130 && ok(4) && R < 0.2) return use(4);
    return false;
  }

  const introKeys = [[0, K.bow], [0.7, K.bow], [1.0, K.cutin, U.ease.out], [1.4, K.cutin], [1.7, K.stance, U.ease.out]];
  const vicKeys = [[0, K.stance], [0.3, K.victory, U.ease.out], [1.8, K.victory], [2.1, K.bow, U.ease.out], [2.8, K.bow], [3.1, K.stance]];

  const SOLIS = {
    id: 'solis',
    name: 'SOLIS',
    title: 'The High Noon',
    kanji: '陽',
    element: 'sun',
    elementRGB: GOLD,
    ghostColor: 'rgb(255,190,70)',
    trailRGB: GOLD,
    solar: true,
    bio: 'Keeper of the Dawn Gong on the highest peak in the east. He has rung it every morning of his life, and he\'s fairly sure that\'s why the sun comes up. It has started following him around. Loud, kind, impossible to stay cross with, and very, very bright.',
    style: { color: BODY, colorBack: BODY_B, glowRGB: GOLD, width: 6.2 },
    colors: { main: '#f2b33a', light: '#fff4cc', dark: '#8a5a10' },
    stats: { hp: 1420, speed: 510, jump: 1000, toughness: 0.88 },
    dash: { speed: 1350, dur: 0.18, cd: 0.5 },
    scarf: { n: 9, seg: 7, w: 7, c1: '#c8402f', c2: '#ffb02e', lift: 0.6 },
    ai: { range: [70, 300], abilityRate: 1.15, retreat: 0.2, dashRate: 1.1, counter: 3, ender: 2, enderRate: 0.5, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.cutin, portrait: K.portrait, victory: K.victory, runArms: [1.3, 1.0, -0.5, 1.3] },
    combo, air, abilities, ultimate, K, decor,
    onDealHit(f, o, h) { if (h.sunny && !h.sent) { h.sent = true; h.kb = SENDS[f.day ? f.day.ph : 0].slice(); } },
    ambient(f, dt) {
      const fx = f.pup.fx; fx.blaze = U.damp(fx.blaze || 0, 0, 3, dt); if (f.state !== 'ult') fx.mallet = U.damp(fx.mallet || 0, 0, 12, dt);
      if (!f.m) return;
      const S = dayOf(f), mid = S.mid > 0; fx.day = S;
      f.dmgMult = KIT * (mid ? 1.12 : [1, 1.08, 1.04, 0.92][S.ph]); f.spdMult = mid ? 1.12 : S.ph === DAWN ? 1.08 : 1;
      // at night he gets his breath back
      if (S.ph === NIGHT && f.m.phase === 'fight') for (let i = 0; i < f.cds.length; i++) if (f.cds[i] > 0) f.cds[i] = Math.max(0, f.cds[i] - dt * 0.35);
      if (!f.glareFx || f.glareFx.dead || f.glareFx.f !== f) { f.glareFx = new Glare(f); f.m.addEnt(f.glareFx); }
      const o = f.opp; if ((o && o.blind > 0) || mid) fx.blaze = 1;
      if (mid) { f.ghost(0.03); if (Math.random() < dt * 24) FX.flame(f.x + U.rand(-14, 14), f.y - U.rand(20, 110), 0.6, 0, -80); }
      if (Math.random() < dt * 4) FX.add({ type: 'mote', x: f.x + U.rand(-24, 24), y: f.y - U.rand(30, 120), vx: U.rand(-20, 20), vy: -U.rand(30, 70), life: 0.6, size: 2.5, rot: Math.random() * 6, vr: 6, color: S.C.rgb, add: false });
    },
    dashFx(f) { sparkle(f.x, f.y - 60, 5, 260); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.02)) Au().play('bell', 0.7);
      if (f.at(1.0)) { burst(f.x, f.y - 100, 120, 12); f.pup.fx.blaze = 1; Au().play('chime', 0.6); }
    },
    victory(f, tmp, t) {
      SL.samplePose(vicKeys, t % 3.4, tmp);
      if (f.at(0.35) || (t % 3.4 > 0.35 && t % 3.4 - 0.35 < 1 / 60)) { sparkle(f.x, f.y - 120, 8, 260); f.pup.fx.blaze = 1; }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(SOLIS);
  SL.SolisKit = { K, GOLD, GOLD_HEX, SUN, CORE, RAY, HOURS, drawSun, drawDog, glint, sparkle, burst, dayOf, Day, Ray, Loop, band, mallet };
})();
