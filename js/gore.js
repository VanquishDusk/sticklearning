/* Stick Legends — BLOOD: hits spray it, floors keep it, bodies wear it, and people come apart.
   Everything here hangs off SL.Match / SL.Fighter / SL.FX from the outside; SETTINGS > BLOOD turns it off.
   It keeps its own little particle list (never SL.FX.P), so champion skins can't recolour it. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, TAU = Math.PI * 2, INK = SL.INK;
  const M = SL.Match.prototype, F = SL.Fighter.prototype, Au = () => SL.Audio;
  const RED = ['#cf101d', '#8d0a14'];
  // not everybody is full of the same stuff: [fresh, dried]
  const INSIDE = { glyph: ['#25d45c', '#128238'], sumi: ['#1b1a22', '#0c0b10'], doodle: ['#1b1a22', '#0c0b10'], owner: ['#1b1a22', '#0c0b10'] };
  const juice = (f) => { const d = f && f.def, id = d && ((d.base && d.base.id) || d.id); return INSIDE[id] || RED; };
  const on = () => !SL.Settings.get('noGore');

  let drops = [], gibs = [], stains = [], pools = [], lens = [];
  const WOUNDS = new WeakMap(); // kept off the fighter: MIXUP wipes a fighter's own fields when he changes
  const wounds = (f) => { let w = WOUNDS.get(f); if (!w) WOUNDS.set(f, (w = { marks: [], hands: 0, drip: 0 })); return w; };

  /** a spray of blood from (x, y). dir: -1 | 0 | 1, which way the blow was going; pow: about 1 for a solid hit */
  function spray(x, y, dir, n, pow, col) {
    if (!on()) return;
    for (let i = 0; i < n; i++) {
      // most of it goes with the blow in a fan, some of it just goes everywhere
      const fan = dir && Math.random() < 0.75, a = fan ? U.rand(-0.95, 0.35) : U.rand(-Math.PI, 0), v = U.rand(120, 760) * (0.55 + 0.45 * pow);
      drops.push({ x: x + U.rand(-5, 5), y: y + U.rand(-7, 7), vx: Math.cos(a) * v * (fan ? dir : 1), vy: Math.sin(a) * v - 70, r: U.rand(1.3, 3.4) * (0.75 + 0.35 * pow) * (Math.random() < 0.12 ? 1.7 : 1), z: U.rand(-1, 24), col, t: 0 });
    }
    if (drops.length > 420) drops.splice(0, drops.length - 420);
  }
  function stain(x, z, rx, col) { stains.push({ x, z, rx, ry: rx * U.rand(0.24, 0.36), col, c: Math.random() < 0.4 ? 1 : 0 }); if (stains.length > 420) stains.splice(0, stains.length - 420); }
  function pool(x, R, col) { const q = pools.find((p) => Math.abs(p.x - x) < 46 && p.col === col); if (q) { q.R = Math.min(96, Math.max(q.R + R * 0.12, R)); return; } pools.push({ x, z: U.rand(3, 9), r: 2, R, col, s: Math.random() * 9 }); if (pools.length > 12) pools.shift(); }
  /** a bit of meat or a tooth */
  function bits(x, y, dir, n, col, teeth) { for (let i = 0; i < n; i++) gibs.push({ k: teeth ? 'tooth' : 'meat', x, y, vx: dir * U.rand(60, 460) + U.rand(-130, 130), vy: U.rand(-620, -160), a: U.rand(0, TAU), va: U.rand(-16, 16), r: teeth ? U.rand(2.2, 3.2) : U.rand(3, 7), z: U.rand(0, 20), col, t: 0, life: U.rand(9, 14) }); if (gibs.length > 110) gibs.splice(0, gibs.length - 110); }
  /** on the glass, round the edges so the fight stays readable */
  function glass(n, col) {
    if (!on()) return;
    for (let i = 0; i < n; i++) { const e = Math.random() < 0.5, r = U.rand(12, 38), q = { x: e ? (Math.random() < 0.5 ? U.rand(0, 210) : U.rand(1070, 1280)) : U.rand(0, 1280), y: e ? U.rand(120, 600) : Math.random() < 0.5 ? U.rand(100, 190) : U.rand(560, 700), r, t: 0, life: U.rand(1.1, 1.9), run: U.rand(20, 90), col, b: [] }; for (let j = 0; j < 7; j++) { const a = U.rand(0, TAU), d = r * U.rand(0.8, 1.9); q.b.push([Math.cos(a) * d, Math.sin(a) * d, r * U.rand(0.1, 0.36)]); } lens.push(q); }
    if (lens.length > 26) lens.splice(0, lens.length - 26);
  }

  // ---------------- coming apart ----------------
  const LIMBS = [['sh', 'eF', 'hF', 0], ['sh', 'eB', 'hB', 1], ['hip', 'kF', 'fF', 0], ['hip', 'kB', 'fB', 1], ['neck', 'hip', null, 0]];
  /** their real head, hat and hair and all, cut out of a drawing of them */
  function headOf(f) {
    const J = f.pup.J, s = J.s, R = 34 * s, z = 2, c = document.createElement('canvas'); c.width = c.height = Math.ceil(R * 2 * z);
    const g = c.getContext('2d'), rot = Math.atan2(J.up.x, -J.up.y); g.scale(z, z); g.translate(R, R); g.rotate(-rot); g.beginPath(); g.rect(-R, -R, R * 2, R + 13.5 * s); g.clip(); g.rotate(rot); g.translate(-J.head.x, -J.head.y);
    const a = f.pup.alpha, fl = f.pup.flash; f.pup.alpha = 1; f.pup.flash = 0; f.pup.draw(g); f.pup.alpha = a; f.pup.flash = fl; return { c, R, rot };
  }
  function throwHead(f, dir, pow) {
    const J = f.pup.J, h = headOf(f); gibs.push({ k: 'head', x: J.head.x, y: J.head.y, vx: dir * U.rand(150, 380) * pow, vy: -U.rand(520, 820), a: h.rot, va: dir * U.rand(5, 13), img: h.c, R: h.R, r: 13 * J.s, s: J.s, z: U.rand(6, 18), col: juice(f), t: 0, life: 16, leak: 0.9 });
  }
  /** the whole body goes: every limb on its own way */
  function burst(m, f, dir, pow) {
    const J = f.pup.J, st = f.pup.style, col = juice(f), c = f.center(), s = J.s; pow = pow || 1;
    throwHead(f, dir, pow);
    for (const [a, b, c2, back] of LIMBS) {
      const A = J[a], B = J[b], C = c2 ? J[c2] : null, cx = C ? B.x : (A.x + B.x) / 2, cy = C ? B.y : (A.y + B.y) / 2, pts = [[A.x - cx, A.y - cy], [B.x - cx, B.y - cy]]; if (C) pts.push([C.x - cx, C.y - cy]);
      gibs.push({ k: 'limb', pts, x: cx, y: cy, vx: dir * U.rand(40, 420) * pow + (cx - c.x) * 7, vy: -U.rand(260, 760), a: 0, va: U.rand(-14, 14), w: st.width * s, r: 5 * s, fill: (back && st.colorBack) || st.color || f.def.colors.main, z: U.rand(2, 22), col, t: 0, life: 16, leak: 0.7 });
    }
    bits(c.x, c.y, dir, 11, col); bits(J.head.x, J.head.y, dir, 3, col, true);
    spray(c.x, c.y, dir, 46, 1.7, col); spray(c.x, c.y - 20, 0, 34, 1.4, col); pool(c.x, 74, col);
    f.kv = { hide: true, noShadow: true }; Au().play('splat', 1.2); Au().play('crunch', 1);
  }
  function behead(f, dir) { const h = f.pup.J.neck; throwHead(f, dir, 1); f.kv = { headless: true }; wounds(f).neck = 1.1; spray(h.x, h.y, 0, 22, 1.1, juice(f)); Au().play('splat', 0.9); Au().play('crunch', 0.6); }

  // ---------------- every frame ----------------
  function step(dt) {
    for (const d of drops) { d.t += dt; d.vy += 1950 * dt; d.vx *= 1 - 0.7 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.y >= d.z && d.vy > 0) { d.dead = true; stain(d.x, d.z, d.r * U.rand(1.5, 3.2) * (1 + Math.min(1, Math.abs(d.vx) / 700)), d.col); } else if (d.t > 4) d.dead = true; }
    drops = drops.filter((d) => !d.dead);
    for (const g of gibs) {
      g.t += dt; if (g.still) continue; g.vy += 1900 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.a += g.va * dt;
      if (g.leak && g.t < g.leak && Math.random() < dt * 34) drops.push({ x: g.x, y: g.y, vx: g.vx * 0.3 + U.rand(-50, 50), vy: g.vy * 0.3, r: U.rand(1.4, 3), z: g.z, col: g.col, t: 0 });
      const low = g.z - g.r; if (g.y > low) { g.y = low; if (g.leak && Math.abs(g.vy) > 170) { stain(g.x, g.z, U.rand(8, 16), g.col); } if (Math.abs(g.vy) > 130) { g.vy *= -0.34; g.vx *= 0.6; g.va *= 0.6; } else { g.vy = 0; if (g.k === 'head') { g.vx *= Math.exp(-3 * dt); g.va = g.vx / g.r; } else { g.vx *= Math.exp(-9 * dt); g.va *= Math.exp(-12 * dt); } if (g.k === 'limb') { const e = g.pts[g.pts.length - 1], q = Math.atan2(e[1] - g.pts[0][1], e[0] - g.pts[0][0]) + g.a, off = q - Math.round(q / Math.PI) * Math.PI; g.a -= off * (1 - Math.exp(-14 * dt)); g.va = 0; if (Math.abs(off) > 0.06) continue; } if (Math.abs(g.vx) < 6) { g.still = true; } } }
    }
    gibs = gibs.filter((g) => g.t < g.life);
    for (const p of pools) p.r += (p.R - p.r) * (1 - Math.exp(-1.5 * dt));
    for (const l of lens) l.t += dt; lens = lens.filter((l) => l.t < l.life);
  }
  const fu0 = FX.update, fr0 = FX.reset, dd0 = FX.drawDecals, do0 = FX.drawOverlay;
  FX.update = function (dt) { fu0.call(this, dt); if (drops.length || gibs.length || pools.length || lens.length) step(dt); };
  FX.reset = function () { fr0.call(this); drops = []; gibs = []; stains = []; pools = []; lens = []; };
  /** the floor */
  FX.drawDecals = function (ctx) {
    dd0.call(this, ctx); if (!stains.length && !pools.length) return;
    ctx.save(); const by = new Map(), put = (c) => { let p = by.get(c); if (!p) by.set(c, (p = new Path2D())); return p; };
    for (const p of pools) { const q = put(p.col[1]), r = p.r; for (let i = 0; i < 5; i++) { const a = p.s + i * 1.9, x = p.x + Math.cos(a) * r * 0.5, y = p.z + Math.sin(a) * r * 0.05, w = r * (0.5 + 0.28 * Math.sin(p.s * 3 + i * 2.3)); q.moveTo(x + w, y); q.ellipse(x, y, w, Math.max(1, w * 0.17), 0, 0, TAU); } }
    stains.forEach((s, i) => { const k = stains.length > 380 ? Math.min(1, (i + 8) / 40) : 1, q = put(s.col[s.c]); q.moveTo(s.x + s.rx * k, s.z); q.ellipse(s.x, s.z, s.rx * k, Math.max(0.8, s.ry * k), 0, 0, TAU); });
    // (dried underneath, fresh on top)
    for (const [c, p] of [...by].sort((a, b) => (RED[1] === b[0] ? 1 : 0) - (RED[1] === a[0] ? 1 : 0))) { ctx.fillStyle = c; ctx.fill(p); }
    for (const g of gibs) if (g.still) gib(ctx, g);
    ctx.restore();
  };
  function gib(ctx, g) {
    ctx.save(); ctx.globalAlpha = U.clamp((g.life - g.t) / 0.8, 0, 1); ctx.translate(g.x, g.y); ctx.rotate(g.a); ctx.lineCap = ctx.lineJoin = 'round';
    if (g.k === 'head') { ctx.drawImage(g.img, -g.R, -g.R, g.R * 2, g.R * 2); ctx.fillStyle = g.col[0]; ctx.beginPath(); ctx.ellipse(0, 13 * g.s, 6.5 * g.s, 3.6 * g.s, 0, 0, TAU); ctx.fill(); } else if (g.k === 'limb') {
      const line = () => { ctx.beginPath(); g.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
      ctx.strokeStyle = INK; ctx.lineWidth = g.w + 4; line(); ctx.strokeStyle = g.fill; ctx.lineWidth = g.w; line();
      // the torn end, and a bit of bone
      const p = g.pts[0], q = g.pts[1], l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, ux = (p[0] - q[0]) / l, uy = (p[1] - q[1]) / l; ctx.strokeStyle = '#f3ecdc'; ctx.lineWidth = g.w * 0.42; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + ux * g.w * 1.05, p[1] + uy * g.w * 1.05); ctx.stroke(); ctx.strokeStyle = g.col[0]; ctx.lineWidth = g.w * 1.12; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] - ux * g.w * 0.45, p[1] - uy * g.w * 0.45); ctx.stroke();
    } else { ctx.beginPath(); if (g.k === 'tooth') ctx.rect(-g.r * 0.6, -g.r, g.r * 1.2, g.r * 2); else ctx.ellipse(0, 0, g.r, g.r * 0.66, 0, 0, TAU); ctx.fillStyle = g.k === 'tooth' ? '#fffaf0' : g.col[0]; ctx.strokeStyle = g.k === 'tooth' ? INK : g.col[1]; ctx.lineWidth = 1.6; ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  /** what's in the air */
  function air(ctx) {
    ctx.save(); ctx.lineCap = 'round';
    for (const d of drops) { ctx.strokeStyle = d.col[0]; ctx.lineWidth = d.r * 2; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.vx * 0.02 + 0.01, d.y - d.vy * 0.02); ctx.stroke(); }
    ctx.restore();
  }
  FX.drawOverlay = function (ctx) { do0.call(this, ctx); if (drops.length) air(ctx); for (const g of gibs) if (!g.still) gib(ctx, g); };
  const sf0 = M.drawScreenFx, ri0 = M.renderImpact;
  M.drawScreenFx = function (ctx) {
    sf0.call(this, ctx); if (!lens.length) return; this.cam.screen(ctx); ctx.save(); ctx.lineCap = 'round';
    for (const l of lens) { const a = U.clamp((l.life - l.t) / 0.5, 0, 1), k = Math.min(1, l.t / 0.05); ctx.globalAlpha = a * 0.85; ctx.fillStyle = ctx.strokeStyle = l.col[0]; ctx.beginPath(); ctx.arc(l.x, l.y, l.r * k, 0, TAU); for (const b of l.b) { ctx.moveTo(l.x + b[0] * k + b[2], l.y + b[1] * k); ctx.arc(l.x + b[0] * k, l.y + b[1] * k, b[2], 0, TAU); } ctx.fill(); ctx.lineWidth = l.r * 0.34; ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(l.x, l.y + l.r + l.run * U.ease.out(Math.min(1, l.t / l.life))); ctx.stroke(); }
    ctx.restore();
  };
  // the black and white impact frames keep one colour
  M.renderImpact = function (ctx) { ri0.call(this, ctx); if (drops.length && on()) { this.cam.world(ctx); air(ctx); } };

  // ---------------- on the body ----------------
  const PARTS = [['neck', 'hip', 1], ['neck', 'hip', 1], ['neck', 'hip', 1], ['head', 'head', 1.5], ['head', 'head', 1.5], ['sh', 'eF', 0.9], ['eF', 'hF', 0.8], ['hip', 'kF', 0.9], ['kF', 'fF', 0.8], ['sh', 'eB', 0.8], ['hip', 'kB', 0.8]];
  function mark(f, big) { const w = wounds(f), P = U.pick(PARTS); w.marks.push({ a: P[0], b: P[1], u: U.rand(0.15, 0.9), dx: U.rand(-1, 1), dy: U.rand(-1, 1), r: U.rand(1.9, 3) * P[2] * (big ? 1.3 : 1), run: U.rand(3, 11), head: P[0] === 'head' }); if (w.marks.length > 15) w.marks.shift(); }
  const fd0 = F.draw;
  F.draw = function (ctx) {
    fd0.call(this, ctx); if (!on()) return; const w = WOUNDS.get(this), kv = this.kv; if (!w || (!w.marks.length && !w.hands)) return;
    if (kv && (kv.hide || kv.alpha !== undefined || kv.cuts || kv.sx !== undefined || kv.sy !== undefined || kv.rot || kv.slices || kv.sil)) return;
    if (this.state === 'frozen' || this.iced || this.stoned) return; const J = this.pup.J, s = J.s, col = juice(this), al = this.pup.alpha; if (al < 0.35) return;
    ctx.save(); ctx.globalAlpha = al; ctx.lineCap = 'round'; ctx.fillStyle = ctx.strokeStyle = col[0];
    ctx.beginPath(); for (const q of w.marks) { if (q.head && kv && kv.headless) continue; const A = J[q.a], B = J[q.b], off = q.head ? 7 : 1.6, x = A.x + (B.x - A.x) * q.u + q.dx * off * s, y = A.y + (B.y - A.y) * q.u + q.dy * off * s, r = q.r * s; q.x = x; q.y = y; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); ctx.moveTo(x + (q.dy * 1.5 + 0.45) * r, y + q.dx * 1.5 * r); ctx.arc(x + q.dy * 1.5 * r, y + q.dx * 1.5 * r, r * 0.45, 0, TAU); } ctx.fill();
    ctx.lineWidth = 1.7 * s; ctx.beginPath(); for (const q of w.marks) if (q.x !== undefined && !(q.head && kv && kv.headless)) { ctx.moveTo(q.x, q.y); ctx.lineTo(q.x, q.y + q.run * s); } ctx.stroke();
    // somebody else's, on their knuckles
    if (w.hands > 0.05 && !this.def.weapon) { ctx.fillStyle = w.hcol[0]; for (const h of ['hF', 'hB']) { ctx.beginPath(); ctx.arc(J[h].x, J[h].y, Math.min(1, w.hands) * 4 * s, 0, TAU); ctx.fill(); } }
    ctx.restore();
  };

  // ---------------- when things happen ----------------
  const oh0 = M.onHit;
  M.onHit = function (src, tgt, h, px, py, dmg, kind, sh) {
    oh0.call(this, src, tgt, h, px, py, dmg, kind, sh); if (!on() || !tgt || !tgt.def) return; const col = juice(tgt), dir = U.sign(tgt.x - src.x) || 1, boss = !!tgt.def.boss;
    if (kind === 'chip') { if (Math.random() < 0.4) spray(px, py, dir, 1, 0.5, col); return; }
    const heavy = dmg >= 50 || h.heavy, ko = kind === 'ko', pow = U.clamp(dmg / 45, 0.55, 1.8); spray(px, py, dir, Math.round(U.clamp(4 + dmg * 0.26, 5, 24) * (ko ? 1.7 : 1)), pow, col);
    if (!boss) { mark(tgt, heavy); if (heavy) mark(tgt, true); } if (h.basic) { const w = wounds(src); w.hands = Math.min(1, w.hands + 0.12); w.hcol = col; }
    if (heavy) { bits(px, py, dir, dmg > 80 ? 4 : 2, col); if (!boss && Math.random() < 0.5) { const H = tgt.pup.J.head; bits(H.x, H.y, dir, U.pick([1, 2, 2]), col, true); } Au().play('splat', 0.4); }
    // in a crowd there's nobody to stop and finish them off, so the last blow does it all
    if (ko && this.foes && tgt !== this.player && !(tgt.kv && tgt.kv.hide)) { const r = Math.random(); if (r < (heavy || tgt.rival ? 0.6 : 0.34)) burst(this, tgt, dir, 1); else if (r < 0.78) behead(tgt, dir); }
  };
  const uh0 = M.ultHit;
  M.ultHit = function (c, dmg, o) {
    uh0.call(this, c, dmg, o); if (!on()) return; const p = c.o.center(), col = juice(c.o), fin = o && o.final; spray(p.x + U.rand(-14, 14), p.y + U.rand(-24, 20), fin || Math.random() < 0.6 ? U.sign(c.o.x - c.f.x) || 1 : 0, fin ? 34 : Math.round(U.clamp(5 + dmg * 0.15, 5, 14)), fin ? 1.7 : 1, col);
    if (!c.o.def.boss) mark(c.o, fin); if (fin) { bits(p.x, p.y, U.sign(c.o.x - c.f.x) || 1, 5, col); glass(7, col); Au().play('splat', 0.8); }
  };
  // nobody with a finisher of their own to do it: they just come apart
  const kh0 = M.koHit;
  M.koHit = function () { kh0.call(this); const L = this.loser, w = this.winner; if (!on() || !L || L.def.boss || L === this.boss || (L.kv && L.kv.hide)) return; burst(this, L, w ? U.sign(L.x - w.x) || 1 : 1, 1.15); glass(11, juice(L)); };
  // the finishers: blood whenever one of their blows visibly lands
  const uk0 = M.updateKill;
  M.updateKill = function (dt) {
    const k = this.kill, o = k.o, sh = this.cam.shakeA; k.gcd = (k.gcd || 0) - dt; const fl = Math.max(0, k.gfl || 0); uk0.call(this, dt); if (!on()) return;
    const hit = o.pup.flash > fl + 0.012, thump = this.cam.shakeA > sh + 5 && this.cam.shakeA >= 11; k.gfl = o.pup.flash;
    if ((hit || thump) && k.gcd <= 0 && k.t > 0.1 && !(o.kv && (o.kv.hide || o.kv.alpha < 0.3)) && !o.iced && !o.stoned) {
      k.gcd = 0.07; k.gn = (k.gn || 0) + 1; const p = o.center(), col = juice(o), big = this.cam.shakeA >= 14; spray(p.x, p.y - 10, big ? 0 : U.sign(o.x - k.f.x) || 1, big ? 26 : 12, big ? 1.5 : 1, col); mark(o, true); if (big) { bits(p.x, p.y, U.sign(o.x - k.f.x) || 1, 3, col); glass(k.epic ? 5 : 3, col); }
      if (o.y > -14) pool(o.x, Math.min(80, 26 + k.gn * 7), col);
    }
    if (k.done && !(o.kv && o.kv.hide) && o.y > -14) pool(o.x, 78, juice(o));
  };
  // bleeding: badly hurt people leave a trail, and lying in it makes a puddle
  const vi0 = F.visual;
  F.visual = function (dt) {
    vi0.call(this, dt); const w = WOUNDS.get(this); if (!w || !on() || this.def.boss) return; const kv = this.kv, p = this.hp / this.maxHp; w.hands = Math.max(0, w.hands - dt * 0.03);
    if (w.neck > 0) { w.neck -= dt; const n = this.pup.J.neck; if (Math.random() < dt * 60) spray(n.x, n.y, 0, 2, 0.75, juice(this)); if (this.onGround) pool(this.x, 52, juice(this)); }
    if (kv && kv.hide) return; if (p < 0.35 && Math.random() < dt * (p < 0.15 ? 9 : 4)) { const c = this.center(); drops.push({ x: c.x + U.rand(-8, 8), y: c.y + U.rand(-10, 24), vx: U.rand(-25, 25), vy: 0, r: U.rand(1.3, 2.4), z: U.rand(0, 14), col: juice(this), t: 0 }); }
    if (this.state === 'ko' && this.koGround && this.y > -14) pool(this.x, 66, juice(this)); else if (this.state === 'down' && p < 0.5 && this.y > -14 && Math.random() < dt * 5) stain(this.x + U.rand(-26, 26), U.rand(0, 12), U.rand(5, 12), juice(this));
  };
  SL.Gore = { on, spray, burst, behead, glass, bits, count: () => ({ drops: drops.length, gibs: gibs.length, stains: stains.length, pools: pools.length, lens: lens.length }) };
})();
