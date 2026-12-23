/* Stick Legends — ENTROPY, the boss: who's waiting at the end of every CHAOS RUN.
   He fights like himself (bigger, with two arms too many, and he throws the furniture). But it's his room, so it's his rules:
     - every few seconds a die comes up and something about the fight changes, for BOTH of you: it rains furniture, somebody's
       huge, nothing weighs anything, the floor's lava, there's a hot potato...
     - at two thirds and at one third of his health he comes apart, and so do you: the die picks you somebody else to be
     - for the last third there are two rules at once
   When he goes down every piece of him floats off, and then, for the first time ever, everything is put away.
   Match makes the director when o.chaosBoss is set; the boss is always fighters[1]. The room itself is in js/arena-bosses.js. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, UI = SL.UI, TAU = Math.PI * 2, INK = SL.INK || '#1c1b1f', sin = Math.sin, cos = Math.cos;
  const EN = SL.Roster.find((d) => d.id === 'entropy'), L = SL.EntropyLook, J = SL.Junk, KIT = SL.EntropyKit, PO = SL.POSES; if (!EN || !SL.Mixup) return;
  const Au = () => SL.Audio, K = KIT.K, COL = ['#ff5fa2', '#ffcf3a', '#4cc2d9', '#8a4be0', '#7ee04a', '#ff7a3a'];
  const BIG = 1.16, AT = [2 / 3, 1 / 3];
  const STAGE = [{ dmg: 0.72, take: 1.2, cd: 1 }, { dmg: 0.77, take: 1.16, cd: 1.08 }, { dmg: 0.84, take: 1.12, cd: 1.18 }];

  const mk0 = SL.moodK;
  SL.moodK = function (f, k) { const c = f && f.chaosK, z = f && f.chaosZ; return mk0(f, k) * (c && c[k] !== undefined ? c[k] : 1) * (z && z[k] !== undefined ? z[k] : 1); };

  // ---------------- bits and pieces ----------------
  const say = (x, y, s, c, n) => FX.text(x, y, s, c || '#ffffff', n || 28);
  function bits(x, y, n, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = U.rand(0.3, 1) * sp; FX.add({ type: 'pixel', x, y, vx: cos(a) * v, vy: sin(a) * v - 80, life: U.rand(0.35, 0.8), size: U.rand(5, 11), fill: U.pick(COL), add: false }); } }
  /** something with nobody's name on it: its own update and drawing, gone when update says so */
  class Thing { constructor(o) { this.kind = 'fx'; this.layer = 'front'; this.dead = false; this.t = 0; this.owner = null; Object.assign(this, o); } update(dt, m) { this.t += dt; if (this.step && this.step(dt, m)) this.dead = true; } draw(ctx, m) { this.paint(ctx, m); } }
  /** the room hits you (or him): it counts as the other one's blow */
  function smack(m, f, h, x, y) { const o = m.opp(f); if (!o || f.hp <= 0) return null; h.dmg = Math.round(h.dmg * (f.entBoss ? 1.15 : 0.8)); return f.takeHit(Object.assign({ element: 'chaos', clash: false, stun: 0.4, x, room: true }, h), o, f.x, y === undefined ? f.y - 60 : y); }
  /** a piece of furniture in four pieces */
  function smash(m, k, x, y, s, vx) {
    const [w, h] = J.size(k), Q = []; for (let i = 0; i < 4; i++) Q.push({ x: 0, y: 0, vx: (vx || 0) * 0.4 + (i % 2 ? 1 : -1) * U.rand(120, 340), vy: (i < 2 ? -1 : -0.55) * U.rand(320, 620), r: 0, vr: U.rand(-9, 9) });
    m.addEnt(new Thing({ layer: 'back', step(dt) { for (const q of Q) { q.vy += 1900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; } return this.t > 0.75; }, paint(ctx) { const a = U.clamp((0.75 - this.t) / 0.25, 0, 1); Q.forEach((q, i) => { const X = (i % 2 ? 0 : -w / 2 - 20), Y = (i < 2 ? -h - 20 : -h / 2), cx = X + w / 4 + 10, cy = Y + h / 4 + 10; ctx.save(); ctx.globalAlpha = a; ctx.translate(x + q.x + cx * s, y + q.y + cy * s); ctx.rotate(q.r); ctx.scale(s, s); ctx.beginPath(); ctx.rect(-w / 4 - 10, -h / 4 - 10, w / 2 + 20, h / 2 + 20); ctx.clip(); J.draw(ctx, k, -cx, -cy, 0, 1, 0, true); ctx.restore(); }); } }));
    bits(x, y - h * s * 0.5, 9, 420); FX.dust(x, 0, 8); Au().play('crunch', 0.8); Au().play('crumble', 0.6); m.cam.shake(8);
  }
  const wave = (m, x, a) => { if (m.as) m.as.wave = { x, amp: a, ph: 0, speed: 18, len: 380, decay: 3.2 }; };
  /** neither of them is in the middle of something that mustn't be moved */
  const loose = (f) => f.hp > 0 && !!SL.FREESTATES[f.state] || f.state === 'hurt' || f.state === 'attack' || f.state === 'blockstun';
  const quiet = (m) => m.phase === 'fight' && !m.cine && !m.lock && !m.timeStop && !m.kill;

  // =====================================================================
  // HIS RULES
  // =====================================================================
  const HEAVY = ['sofa', 'piano', 'fridge', 'bath', 'toilet', 'wardrobe', 'bookcase', 'clock', 'bed', 'tv', 'chickenchair', 'legtable', 'desk', 'duck'];
  const RULES = {
    rain: {
      name: 'RAINING FURNITURE', sub: 'mind your head', dur: 9.5, no: ['lava'],
      start(D, q) { q.next = 0.5; q.n = 0; },
      update(D, q, dt) {
        q.next -= dt; if (q.next > 0 || q.t > q.dur - 1.1) return; q.next = U.rand(0.5, 0.85) - 0.1 * D.stage; const m = D.m, tg = q.n++ % 3 === 2 ? D.b : D.p, k = U.pick(HEAVY), s = 0.95, x = U.clamp(tg.x + tg.vx * 0.45 + U.rand(-90, 90), 90, m.arena.width - 90), w = J.size(k)[0] * s / 2, r0 = U.rand(-0.5, 0.5), hit = new Set();
        m.addEnt(new Thing({
          y: -1000,
          step(dt2) {
            if (m.phase !== 'fight') return true; if (this.t < 0.72) return false; const y0 = this.y; this.y += 3900 * dt2; const y = Math.min(0, this.y);
            for (const f of [D.p, D.b]) if (!hit.has(f) && Math.abs(f.x - x) < w * 0.86 + 12 && f.y - 112 * (f.size || 1) < y && f.y > y0 - 90) { hit.add(f); if (smack(m, f, { dmg: 26, kb: [260, -520], launch: true, heavy: true, noCombo: true }, x, y - 30)) say(f.x, f.y - 165, 'BONK!', '#ffe45c', 32); }
            if (y < 0) return false; wave(m, x, 9); smash(m, k, x, 0, s, 0); Au().play('thunk', 1); return true;
          },
          paint(ctx) {
            const u = U.clamp(this.t / 0.72, 0, 1); ctx.fillStyle = 'rgba(40,14,50,' + (0.16 + 0.4 * u).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(x, 3, w * (0.35 + 0.75 * u), 9 * (0.5 + 0.6 * u), 0, 0, TAU); ctx.fill();
            if (this.t < 0.72) { ctx.save(); ctx.translate(x, -26 - 6 * sin(this.t * 24)); ctx.fillStyle = '#e8384f'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-13, -12); ctx.lineTo(13, -12); ctx.lineTo(0, 10); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); } else J.draw(ctx, k, x, Math.min(0, this.y), r0 * U.clamp(-this.y / 500, 0, 1), s, m.t);
          },
        }));
      },
    },
    size: {
      name: 'BIG & SMALL', sub: 'somebody\'s the wrong size', dur: 10,
      ok: (D) => ['bragg', 'rabble'].indexOf((D.p.def.base || D.p.def).id) < 0,   // (they see to that themselves)
      start(D, q) { q.big = Math.random() < 0.5 ? D.p : D.b; q.sw = false; this.set(D, q); },
      set(D, q) { const o = D.m.opp(q.big); q.big.chaosZ = { dmg: 1.22, take: 1.12 }; o.chaosZ = { dmg: 0.86, take: 0.92 }; D.grow(q.big, q.big === D.b ? 1.42 : 1.62); D.grow(o, 0.64); say(q.big.x, q.big.y - 210, 'HUGE!', '#ffcf3a', 36); say(o.x, o.y - 150, 'tiny', '#4cc2d9', 22); for (const f of [q.big, o]) bits(f.x, f.y - 60, 8, 260); Au().play('boing', 1); },
      update(D, q) { if (!q.sw && q.t > q.dur * 0.5) { q.sw = true; q.big = D.m.opp(q.big); this.set(D, q); } },
      end(D) { D.grow(D.p, 1); D.grow(D.b, 1); D.p.chaosZ = D.b.chaosZ = null; },
    },
    moon: {
      name: 'NO WEIGHT', sub: 'everything floats a bit', dur: 9,
      start(D) { D.st.liftT = 1; for (const f of [D.p, D.b]) if (f.onGround && SL.FREESTATES[f.state]) { f.onGround = false; f.plat = null; f.vy = -420; } Au().play('whoosh', 0.8); },
      update(D, q, dt) { for (const f of [D.p, D.b]) if (!f.onGround && !(f.floatT > 0) && !f.hovering() && f.state !== 'ult' && f.state !== 'ultVictim') f.vy -= 2700 * 0.42 * (f.grav || 0) * dt; },
      end(D) { D.st.liftT = 0; Au().play('land', 0.8); },
    },
    tilt: {
      name: 'THE ROOM IS TIPPING', sub: 'jump what slides', dur: 9.5, no: ['lava'],
      start(D, q) { q.dir = Math.random() < 0.5 ? 1 : -1; q.next = 1.1; D.st.tiltT = q.dir * 0.05; Au().play('creak', 1); },
      update(D, q, dt) {
        const m = D.m; if (!q.back && q.t > q.dur * 0.52) { q.back = true; q.dir *= -1; D.st.tiltT = q.dir * 0.05; Au().play('creak', 1); }
        for (const f of [D.p, D.b]) if (f.state !== 'ult' && f.state !== 'ultVictim' && f.state !== 'strung') f.x = U.clamp(f.x + q.dir * (f.onGround ? 135 : 60) * dt * (f.state === 'block' ? 0.4 : 1), 40, m.arena.width - 40);
        q.next -= dt; if (q.next > 0 || q.t > q.dur - 1.8) return; q.next = U.rand(1.35, 1.9); const k = U.pick(['sofa', 'bath', 'bed', 'piano', 'toilet', 'chickenchair', 'duck']), dir = q.dir, s = 0.85, [w, h] = J.size(k), v = m.cam.view(), hit = new Set();
        let x = U.clamp(dir > 0 ? Math.max(v.x0 - 160, 40) : Math.min(v.x1 + 160, m.arena.width - 40), 40, m.arena.width - 40); Au().play('scrape', 0.9);
        m.addEnt(new Thing({
          step(dt2) {
            if (m.phase !== 'fight') return true; x += dir * (430 + this.t * 170) * dt2; if (Math.random() < dt2 * 22) FX.dust(x - dir * w * 0.4, 0, 1);
            for (const f of [D.p, D.b]) if (!hit.has(f) && Math.abs(f.x - x) < w * s * 0.5 + 10 && f.y > -h * s * 0.62) { hit.add(f); const r = smack(m, f, { dmg: 22, kb: [420, -430], kbDir: dir, launch: true, heavy: true, noCombo: true }, x); if (r === 'hit' || r === 'ko') { smash(m, k, x, 0, s, dir * 500); return true; } }
            if (x < 20 || x > m.arena.width - 20 || this.t > 5) { smash(m, k, x, 0, s, 0); return true; } return false;
          },
          paint(ctx) { ctx.fillStyle = 'rgba(40,14,50,0.3)'; ctx.beginPath(); ctx.ellipse(x, 3, w * s * 0.5, 7, 0, 0, TAU); ctx.fill(); J.draw(ctx, k, x, 0, dir * 0.05 + 0.03 * sin(this.t * 30), s, m.t); },
        }));
      },
      end(D) { D.st.tiltT = 0; },
    },
    potato: {
      name: 'HOT POTATO', sub: 'hit them to pass it on', dur: 10,
      start(D, q) { q.f = Math.random() < 0.5 ? D.p : D.b; q.cool = 0.5; q.fuse = 8.2; q.x = q.f.x; q.y = q.f.y - 400; q.dealt = q.f.dmgDealt; q.pop = 0; Au().play('fuse', 0.8); },
      update(D, q, dt) {
        const m = D.m, f = q.f, o = m.opp(f); if (q.done) { if (q.t < q.dur) q.t = q.dur; return; } q.cool -= dt; q.fuse -= dt; q.pop = Math.max(0, q.pop - dt * 4); q.k = Math.floor(q.fuse * (q.fuse < 3 ? 5 : 2)); if (q.k !== q.k0) { q.k0 = q.k; q.pop = 0.5; Au().play('tick', 0.7); }
        const tx = f.x, ty = f.y - 168 * (f.size || 1); q.x = U.damp(q.x, tx, 16, dt); q.y = U.damp(q.y, ty, 16, dt); if (Math.random() < dt * 30) FX.sparks(q.x + 14, q.y - 28, 1, '255,190,80', undefined, 0, 260);
        if (q.cool <= 0 && f.dmgDealt > q.dealt && o.hp > 0 && o.isHit()) { q.f = o; q.cool = 0.45; q.pop = 1; q.dealt = o.dmgDealt; say(o.x, o.y - 200, 'YOURS!', '#ffcf3a', 30); Au().play('boing', 0.9); return; } q.dealt = f.dmgDealt;
        if (q.fuse > 0) return; q.done = true; const x = f.x, y = f.y - 90; f.inv = Math.min(f.inv, 0); smack(m, f, { dmg: 95, kb: [420, -900], launch: true, heavy: true, unblockable: true, noCombo: true, kbDir: f.facing * -1 }, x, y);
        FX.ring(x, y, { r0: 20, r1: 300, life: 0.45, color: '255,160,60', w: 14 }); FX.ring(x, y, { r0: 10, r1: 190, life: 0.3, color: '255,255,255', w: 9 }); for (let i = 0; i < 22; i++) FX.flame(x + U.rand(-50, 50), y + U.rand(-50, 50), 1.5, U.rand(-300, 300), U.rand(-400, 60)); bits(x, y, 14, 700); m.flash('255,230,180', 0.45); m.cam.shake(18); wave(m, x, 14); Au().play('boom', 1.2);
      },
      draw(ctx, D, q) {
        if (q.done) return; const s = 1 + 0.35 * q.pop, hot = q.fuse < 3 ? 0.5 + 0.5 * sin(D.m.t * 9) : 0; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(0.12 * sin(D.m.t * 7)); ctx.scale(s, s); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(8, -20); ctx.quadraticCurveTo(10, -32, 18, -30); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-22, 2); ctx.bezierCurveTo(-26, -20, -6, -27, 8, -21); ctx.bezierCurveTo(25, -15, 28, 8, 17, 17); ctx.bezierCurveTo(4, 27, -20, 22, -22, 2); ctx.fillStyle = hot > 0 ? 'rgb(' + Math.round(201 + 50 * hot) + ',' + Math.round(146 - 80 * hot) + ',' + Math.round(82 - 40 * hot) + ')' : '#c99252'; ctx.fill(); ctx.stroke();
        L.dot(ctx, -7, -4, 6, '#ffffff', 2.4); L.dot(ctx, 9, -4, 6, '#ffffff', 2.4); const lk = sin(D.m.t * 4) * 2; L.dot(ctx, -7 + lk, -4, 2.4, INK); L.dot(ctx, 9 + lk, -4, 2.4, INK); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(1, 14, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(q.x, q.y); ctx.strokeStyle = 'rgba(28,27,31,0.3)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 39, 0, TAU); ctx.stroke(); ctx.strokeStyle = q.fuse < 3 ? '#e8384f' : '#ffb52e'; ctx.beginPath(); ctx.arc(0, 0, 39, -Math.PI / 2, -Math.PI / 2 + TAU * U.clamp(q.fuse / 8.2, 0, 1)); ctx.stroke(); ctx.restore();
      },
    },
    lava: {
      name: 'THE FLOOR IS LAVA', sub: 'get on the furniture', dur: 11, no: ['rain', 'tilt'],
      start(D, q) {
        const m = D.m, cx = U.clamp((D.p.x + D.b.x) / 2, 700, m.arena.width - 700), K2 = U.shuffle(['sofa', 'piano', 'bookcase', 'bed', 'wardrobe', 'fridge', 'bath']); q.P = []; q.burn = [0, 0];
        for (let i = 0; i < 6; i++) { const k = K2[i], s = 1.25, [w, h] = J.size(k), x = cx + (i - 2.5) * 250 + U.rand(-24, 24), W = w * s * 0.92, top = { sofa: 84, piano: 116, bookcase: 182, bed: 60, wardrobe: 194, fridge: 164, bath: 72 }[k] * s, pl = { x: x - W / 2, y: 60, w: W }; q.P.push({ k, s, x, h: top, up: 0, pl, d: i * 0.07 }); m.arena.platforms.push(pl); } Au().play('rumble', 0.9); Au().play('quake', 0.6);
      },
      update(D, q, dt) {
        const m = D.m, out = q.t > q.dur - 1; for (const p of q.P) { p.up = U.clamp(out ? p.up - dt * 1.6 : (q.t - p.d) / 0.7, 0, 1); p.pl.y = 4 - (p.h + 4) * U.ease.inOut(p.up); for (const f of [D.p, D.b]) if (f.plat === p.pl && f.onGround) f.y = p.pl.y; }
        D.st.hotT = q.t > 1.5 && !out ? 1 : 0; if (D.st.hotT < 1 || q.t < 2) return;
        [D.p, D.b].forEach((f, i) => {
          q.burn[i] -= dt; const mine = f === D.b;
          if (f.onGround && f.y > -4 && q.burn[i] <= 0 && f.state !== 'ult' && f.state !== 'ultVictim' && f.state !== 'strung') { q.burn[i] = 0.5; const go = !!SL.FREESTATES[f.state] || f.state === 'hurt' || f.state === 'attack' || f.state === 'dash'; smack(m, f, { dmg: mine ? 9 : 13, chip: true }, f.x, f.y - 6); for (let n = 0; n < 7; n++) FX.flame(f.x + U.rand(-20, 20), U.rand(-20, 0), 1, U.rand(-60, 60), -120); Au().play('hiss', 0.7); if (go) { f.interrupt(); f.toFree(); f.onGround = false; f.plat = null; f.vy = -980; f.jumps = Math.max(f.jumps, 1); f.setState('air', true); say(f.x, f.y - 160, 'HOT!', '#ff8a3a', 26); } }
          // he knows his own room: he comes down on something
          if (mine && !f.onGround && f.state === 'air') { let b = null; for (const p of q.P) if (p.up > 0.8 && (!b || Math.abs(p.x - f.x) < Math.abs(b.x - f.x))) b = p; if (b) f.vx = U.damp(f.vx, U.clamp((b.x - f.x) * 4, -620, 620), 6, dt); }
        });
      },
      end(D, q) { D.st.hotT = 0; const A = D.m.arena.platforms; for (const p of q.P) { p.pl.gone = true; const i = A.indexOf(p.pl); if (i >= 0) A.splice(i, 1); for (const f of [D.p, D.b]) if (f.plat === p.pl) { f.plat = null; if (f.y < -1) f.onGround = false; } } q.P.length = 0; },
      draw(ctx, D, q) { const h = D.st.hot || 0; for (const p of q.P) { if (p.up <= 0) continue; ctx.save(); ctx.beginPath(); ctx.rect(p.x - 220, -460, 440, 461); ctx.clip(); J.draw(ctx, p.k, p.x, (1 - U.ease.inOut(p.up)) * (p.h + 30), 0, p.s, D.m.t); ctx.restore(); } if (h > 0.05) { ctx.fillStyle = 'rgba(255,190,60,' + (0.85 * h).toFixed(2) + ')'; const v = D.m.cam.view(); ctx.beginPath(); ctx.moveTo(v.x0 - 60, 6); for (let x = v.x0 - 60; x < v.x1 + 60; x += 22) ctx.lineTo(x, -7 * h - 6 * h * sin(x * 0.03 + D.m.t * 5) - 4 * h * sin(x * 0.071 - D.m.t * 7)); ctx.lineTo(v.x1 + 60, 6); ctx.fill(); } },
    },
    double: {
      name: 'SEEING DOUBLE', sub: 'only one of him is real', dur: 10,
      start(D, q) { q.C = [{ k: 'mir', a: 1, off: 0 }, { k: 'off', a: 1, off: 290 * (D.b.x > D.p.x ? 1 : -1) }]; q.next = 1.2; for (const c of q.C) bits(this.at(D, c), D.b.y - 60, 10, 300); bits(D.b.x, D.b.y - 60, 10, 300); Au().play('teleport', 1); },
      at(D, c) { return c.k === 'mir' ? 2 * D.p.x - D.b.x : D.b.x + c.off; },
      update(D, q, dt) {
        const m = D.m, b = D.b; for (const c of q.C) { if (c.a <= 0) { c.back = (c.back || 0) - dt; if (c.back <= 0) { c.a = 0.01; } continue; } c.a = Math.min(1, c.a + dt * 3); const x = this.at(D, c); for (const h of m.hitboxes) if (!h.dead && h.owner === D.p && Math.abs(h.x - x) < h.hw + 18 && Math.abs(h.y - (b.y - 58)) < h.hh + 56) { c.a = 0; c.back = 2.6; bits(x, b.y - 60, 20, 520); FX.ring(x, b.y - 60, { r0: 8, r1: 100, life: 0.25, color: '255,255,255', w: 6 }); say(x, b.y - 170, 'NOT HIM', '#c9a6ff', 26); Au().play('pop', 1); break; } }
        q.next -= dt; if (q.next > 0 || !b.isFree() || !quiet(m)) return; q.next = U.rand(1.8, 2.8); const L2 = q.C.filter((c) => c.a > 0.5); if (!L2.length) return; const c = U.pick(L2), x0 = b.x, x = U.clamp(this.at(D, c), 60, m.arena.width - 60); bits(x0, b.y - 60, 8, 240); bits(x, b.y - 60, 8, 240); b.x = x; b.face(); if (c.k === 'off') c.off = x0 - x; Au().play('teleport', 0.6);
      },
      drawBack(ctx, D, q) { const b = D.b; if (b.kv || b.hp <= 0) return; for (const c of q.C) { if (c.a <= 0) continue; const x = this.at(D, c); ctx.save(); ctx.fillStyle = 'rgba(28,27,31,0.2)'; ctx.beginPath(); ctx.ellipse(x, 3, 34, 6, 0, 0, TAU); ctx.fill(); if (c.k === 'mir') { ctx.translate(2 * D.p.x, 0); ctx.scale(-1, 1); } else ctx.translate(c.off, 0); b.pup.draw(ctx, { alpha: c.a * 0.94 }); ctx.restore(); } },
    },
    chairs: {
      name: 'MUSICAL CHAIRS', sub: 'when it stops, you swap', dur: 9.5,
      start(D, q) { q.next = 2.1; q.beat = 0; q.show = 0; },
      update(D, q, dt) {
        const m = D.m; q.show -= dt; q.beat -= dt; if (q.next > 0.35 && q.beat <= 0) { q.beat = 0.26; q.i = (q.i || 0) + 1; Au().play('chime', 0.35, q.i % 8); for (const f of [D.p, D.b]) if (q.i % 2 === (f === D.p ? 0 : 1)) say(f.x + U.rand(-30, 30), f.y - 150, q.i % 3 ? '♪' : '♫', COL[q.i % 6], 30); }
        q.next -= dt; if (q.next > 0) return; if (!quiet(m) || !loose(D.p) || !loose(D.b)) { q.next = 0.05; return; } q.next = U.rand(1.7, 2.5); const p = D.p, b = D.b, X = p.x, Y = p.y, g = p.onGround, pl = p.plat; bits(p.x, p.y - 60, 9, 320); bits(b.x, b.y - 60, 9, 320);
        p.x = b.x; p.y = b.y; p.onGround = b.onGround; p.plat = b.plat; b.x = X; b.y = Y; b.onGround = g; b.plat = pl; for (const f of [p, b]) { if (SL.FREESTATES[f.state]) f.face(); else if (f.state === 'attack') f.facing *= -1; f.inv = Math.max(f.inv, 0.12); f.pup.place(f.x, f.y, f.facing, f.onGround); } q.show = 0.5; Au().play('boing', 0.8); say((p.x + b.x) / 2, -240, 'SWAP!', '#ffffff', 40);
      },
      drawBack(ctx, D, q) { if (q.show > 0) for (const f of [D.p, D.b]) J.draw(ctx, 'chickenchair', f.x, Math.min(0, f.y + 40) + 4, 0, 1.05 * Math.min(1, q.show * 6), D.m.t); },
    },
    cake: {
      name: 'CAKE', sub: 'help yourself', dur: 9.5,
      start(D, q) { q.C = [-1, 0, 1].map((i) => ({ x: U.clamp((D.p.x + D.b.x) / 2 + i * 330 + U.rand(-60, 60), 120, D.m.arena.width - 120), y: -760 - Math.random() * 160, t: Math.random() * 6 })); Au().play('twinkle', 0.8); },
      update(D, q, dt) {
        const m = D.m; for (const c of q.C) { if (c.got) continue; c.y = Math.min(0, c.y + 290 * dt); for (const f of [D.p, D.b]) if (Math.abs(f.x - c.x) < 62 && f.y > c.y - 110 && f.y - 100 < c.y && f.hp > 0 && f.state !== 'ultVictim') { c.got = true; const n = Math.round(f.maxHp * (f === D.p ? 0.055 : 0.02)); f.hp = Math.min(f.maxHp, f.hp + n); say(f.x, f.y - 180, '+' + n, '#7ee04a', 38); say(f.x, f.y - 215, U.pick(['YUM', 'FOUND A FILE IN IT', 'NOT A LIE']), '#ffffff', 22); bits(c.x, c.y - 50, 14, 380); FX.ring(c.x, c.y - 50, { r0: 8, r1: 90, life: 0.3, color: '255,160,190', w: 6 }); Au().play('chomp', 1); Au().play('chime', 0.6); break; } } if (q.C.every((c) => c.got) && q.t < q.dur - 0.3) q.t = q.dur - 0.3; void m;
      },
      drawBack(ctx, D, q) { for (const c of q.C) { if (c.got) continue; const s = 1.05, sw = c.y < 0 ? 0.12 * sin(D.m.t * 2 + c.t) : 0; ctx.save(); ctx.translate(c.x, c.y); if (c.y < 0) { ctx.rotate(sw); ctx.strokeStyle = INK; ctx.lineWidth = 2; for (const [i, k] of [[-1, 0], [1, 1], [0, 2]]) { ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(i * 26, -186 - k * 8); ctx.stroke(); ctx.fillStyle = COL[k]; ctx.beginPath(); ctx.ellipse(i * 26, -206 - k * 8, 17, 21, 0, 0, TAU); ctx.fill(); ctx.stroke(); } } J.draw(ctx, 'cake', 0, 0, 0, s * (c.y < 0 ? 1 : 1 + 0.04 * sin(D.m.t * 5)), D.m.t); ctx.restore(); } },
    },
  };
  const ALL = Object.keys(RULES);

  // =====================================================================
  // HIM
  // =====================================================================
  /** what's nearest */
  const TOSS = {
    id: 'toss', name: 'Redecorate', cd: 4.6, desc: 'Picks up whatever\'s nearest and throws it.', icon: EN.abilities[2].icon, ai: { range: [180, 900], w: 1, poke: true },
    start(f) { f.vx *= 0.2; f.face(); f.d.k = U.pick(HEAVY); },
    update(f, t, dt, m) {
      f.vx = U.damp(f.vx, 0, 12, dt); f.pose(t < 0.3 ? K.toss0 : K.toss1, t < 0.3 ? 22 : 46); const k = f.d.k, s = 0.7;
      if (f.at(0.02)) { const it = f.d; m.addEnt(new Thing({ step: () => f.d !== it || f.st > 0.3 || f.state !== 'ability', paint(ctx) { const H = f.pup.J.hF, u = U.clamp(f.st / 0.16, 0, 1); J.draw(ctx, k, H.x, H.y - 8, -f.facing * 0.3, s * (0.3 + 0.7 * u), m.t); } })); Au().play('creak', 0.6); }
      if (f.at(0.3)) {
        const o = f.opp, x = f.pup.J.hF.x, y = f.pup.J.hF.y - 30, T = U.clamp(Math.abs(o.x - x) / 900, 0.42, 0.8), g = 1500, tx = o.x + o.vx * 0.25; Au().play('throw', 1);
        f.proj({ x, y, vx: (tx - x) / T, vy: ((o.y - 50) - y) / T - g * T / 2, gravity: g, r: 34, life: 3, dmg: 24, kb: [380, -480], stun: 0.45, launch: true, heavy: true, clashable: true, element: 'chaos', render(ctx, p) { J.draw(ctx, k, p.x + sin(p.t * 9) * 0, p.y + J.size(k)[1] * s * 0.5 * cos(p.t * 7 * f.facing), p.t * 7 * f.facing, s, m.t); }, onDie(p) { smash(m, k, p.x, Math.min(0, p.y + 34), s, p.vx * 0.6); } });
      }
      return t >= 0.56;
    },
  };
  const BOSS = Object.assign({}, EN, {
    title: 'The Whole Mess', noRoster: true, entBoss: true, unlock: null, ending: null, stats: Object.assign({}, EN.stats, { hp: 1540 }), abilities: [TOSS].concat(EN.abilities.slice(1)),
    bio: 'You kept being somebody else, match after match, and somewhere under the bracket something noticed. This is the room it all came from. He\'d offer you a chair, but it left.',
    intro(f, tmp, t) { EN.intro(f, tmp, t); for (const k of [0.12, 0.24, 0.36, 0.5, 0.66, 0.9]) if (f.at(k)) { L.reroll(f.pup); bits(f.x + U.rand(-30, 30), f.y - U.rand(30, 120), 4, 260); Au().play('clack', 0.6); if (k === 0.5 && f.m.as && f.m.as.it) f.m.arena.shuffle(f.m.as); } },
  });

  // =====================================================================
  // THE ONE KEEPING SCORE (nobody is)
  // =====================================================================
  class Director {
    constructor(m) {
      this.m = m; this.b = m.fighters.find((f) => f.def === BOSS) || m.fighters[1]; this.p = m.opp(this.b); this.st = m.as || {}; this.rules = []; this.stage = 1; this.wait = 2.6; this.roll = null; this.hist = []; this.re = null; this.size = new Map(); this.t = 0; this.log = [];
      const { b, p } = this; b.origDef = b.def; p.origDef = p.def; b.entBoss = true; b.hudName = null; b.chaosK = Object.assign({}, STAGE[0]); b.chaosZ = p.chaosZ = null; b.size = BIG; b.pup.scale = BIG; p.mxLevel = 'normal'; p.mxMarkT = 0; p.mxLook = null; if (p.size === undefined) p.size = 1;
      // the platforms belong to this match only
      m.arena = Object.assign(Object.create(m.arena), { platforms: [] }); m.talk.on = false; m.talkT = 0;
      p.mxCore = new Set(Object.keys(p)); p.mxCore.add('mxCore');
      m.addEnt(new Thing({ layer: 'back', step: () => false, paint: (ctx) => { if (!m.kill) for (const q of this.rules) if (q.R.drawBack) { ctx.save(); q.R.drawBack(ctx, this, q); ctx.restore(); } } })); m.addEnt(new Thing({ step: () => false, paint: (ctx) => { if (m.kill) return; for (const q of this.rules) if (q.R.draw) { ctx.save(); q.R.draw(ctx, this, q); ctx.restore(); } this.drawRe(ctx); } }));
    }
    update(dt) {
      const { m, b, p } = this; this.t += dt; this.scale(dt); if (m.timeStop) return;
      if (this.st.tilt) m.cam.rot = this.st.tilt * 0.62;
      const C = b.chaosK; if (C.cd > 1) for (let i = 0; i < b.cds.length; i++) if (b.cds[i] > 0) b.cds[i] = Math.max(0, b.cds[i] - dt * (C.cd - 1));
      if (b.hp <= 0 || p.hp <= 0) return;
      if (this.stage < 3 && b.hp / b.maxHp <= AT[this.stage - 1] && quiet(m) && b.state !== 'strung' && p.state !== 'ultVictim') { this.apart(); return; }
      if (this.re) this.rerolling(dt);
      for (let i = this.rules.length - 1; i >= 0; i--) { const q = this.rules[i]; q.t += dt; q.R.update(this, q, dt); if (q.t >= q.dur) { this.rules.splice(i, 1); if (q.R.end) q.R.end(this, q); } }
      if (this.roll) { this.roll.t += dt; if (this.roll.t > 0.95) { const r = this.roll; this.roll = null; this.begin(r.pick); } return; }
      if (this.rules.length || this.re) return; this.wait -= dt; if (this.wait <= 0) this.pick();
    }
    pick(force) {
      const n = this.stage === 3 ? 2 : 1, out = []; const fits = (k) => { const R = RULES[k]; return (!R.ok || R.ok(this)) && out.every((q) => (R.no || []).indexOf(q) < 0 && (RULES[q].no || []).indexOf(k) < 0) && out.indexOf(k) < 0; };
      for (let i = 0; i < n; i++) { let P = ALL.filter((k) => fits(k) && this.hist.indexOf(k) < 0); if (!P.length) P = ALL.filter(fits); const k = force && force[i] ? force[i] : U.pick(P); out.push(k); this.hist.push(k); if (this.hist.length > 5) this.hist.shift(); }
      this.roll = { t: 0, pick: out }; Au().play('dice', 1); L.reroll(this.b.pup); if (this.m.arena.shuffle && this.st.it) this.m.arena.shuffle(this.st);
    }
    begin(L2) { for (const k of L2) { const R = RULES[k], q = { id: k, R, t: 0, dur: R.dur, born: this.t }; this.rules.push(q); this.log.push(k); R.start(this, q); } this.wait = [2.6, 1.9, 1.2][this.stage - 1]; Au().play('clang', 0.8); Au().play('bell', 0.5); this.m.cam.shake(5); this.m.as.hype = 1; }
    clear() { for (const q of this.rules) if (q.R.end) q.R.end(this, q); this.rules.length = 0; this.roll = null; this.grow(this.p, 1); this.grow(this.b, 1); this.p.chaosZ = this.b.chaosZ = null; Object.assign(this.st, { tiltT: 0, hotT: 0, liftT: 0 }); }
    /** make somebody the wrong size: k times what they usually are (some of them have a size of their own) */
    grow(f, k) { const z = this.size.get(f); if (z) z.to = k; else if (k !== 1) this.size.set(f, { base: f.size || 1, k: 1, to: k }); }
    scale(dt) { for (const [f, z] of this.size) { z.k = dt === null ? 1 : U.damp(z.k, z.to, 9, dt); const done = dt === null || (z.to === 1 && Math.abs(z.k - 1) < 0.004); f.size = z.base * (done ? 1 : z.k); f.pup.scale = f.size; if (done) this.size.delete(f); } }
    /** the match is over: everybody back the way they were */
    stop() { this.clear(); this.re = null; this.scale(null); for (const f of [this.p, this.b]) if (f.y < 0 && !f.plat) f.onGround = false; }

    // ---- two thirds, one third ----
    apart() {
      const { m, b, p } = this; while (this.stage < 3 && b.hp / b.maxHp <= AT[this.stage - 1]) this.stage++; this.clear(); this.wait = 1; Object.assign(b.chaosK, STAGE[this.stage - 1]); const x = b.x, y = b.y - 60, last = this.stage === 3;
      if (b.state === 'frozen') { const E = SL.Encase && SL.Encase[b.encase]; if (E && E.out) E.out(b); } b.interrupt(); b.frozen = b.daze = b.floatT = b.crushT = b.mire = b.blind = b.sealed = b.chill = b.shock = 0; b.buf = null; b.spin = b.spinV = 0; b.toFree(); b.vx = 0; b.inv = Math.max(b.inv, 1); if (last) b.ultUsed = false;
      for (let i = 0; i < b.cds.length; i++) b.cds[i] = Math.min(b.cds[i], 1); if (!b.ent) b.ent = { meter: 0, unravel: 0, hist: [], anchor: null, q: [], rolls: 0 }; b.ent.meter = 100; b.ent.unravel = last ? 10 : 7; b.pup.fx.unravel = true; L.reroll(b.pup);
      if (p.state === 'attack' || p.state === 'dash' || p.state === 'ability') { p.interrupt(); p.toFree(); } b.hitbox({ life: 0.1, flip: false, ox: 0, oy: -56, hw: 210, hh: 140, dmg: 5, kb: [760, -260], stun: 0.35, heavy: true, unblockable: true, kbDir: undefined, noSize: true });
      COL.forEach((c, i) => FX.ring(x, y, { r0: 14 + i * 6, r1: 330 - i * 34, life: 0.5 - i * 0.04, color: [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5), 16)].join(','), w: 11 })); bits(x, y, 34, 820); KIT.chroma(x, y, 24, 520); wave(m, x, 16); if (m.arena.shuffle && this.st.it) m.arena.shuffle(this.st);
      m.hitstop = Math.max(m.hitstop, 0.1); m.cam.shake(17); m.cam.zoomPunch(0.09); m.as.hype = 1; m.announce(last ? 'NOTHING HOLDS' : 'HE COMES APART', { size: 74, life: 1.5, y: 330, grad: [[0, '#ffffff'], [0.5, '#ffcf3a'], [1, '#ff5fa2']] }); Au().play('boom', 1); Au().play('screech', 0.4); Au().play('taiko', 1);
      const O = (p.def.base || p.def), P = SL.Unlocks.available().filter((d) => !d.workshop && !d.boss && !d.noMix && d.id !== 'mixup' && d.id !== 'entropy' && d.id !== O.id && this.was(d)); this.re = P.length ? { t: 0, list: U.shuffle(P.slice()).slice(0, 14), i: 0, next: 0 } : null;
    }
    /** nobody you've already been in this fight */
    was(d) { const p = this.p, o = p.origDef.base || p.origDef; this.been = this.been || [o.id]; return this.been.indexOf(d.id) < 0; }
    rerolling(dt) {
      const R = this.re, { m, p } = this; R.t += dt; R.next -= dt; if (R.t < 1.7 && R.next <= 0) { R.i = (R.i + 1) % R.list.length; R.next = 0.06 + 0.22 * Math.pow(R.t / 1.7, 3); Au().play('tick', 0.8); }
      if (R.t < 1.9 || !quiet(m) || p.hp <= 0 || !SL.FREESTATES[p.state] || p.state === 'block') return; const d = R.list[R.i], def = SL.Skins.forPlay(d); this.been.push(d.id); this.re = null; this.size.delete(p);
      SL.Mixup.morph(p, def, true); p.size = p.pup.scale = 1; p.ultUsed = false; p.inv = Math.max(p.inv, 0.6); for (let i = 0; i < p.cds.length; i++) p.cds[i] = 0; const c = p.center();
      bits(c.x, c.y, 34, 640); KIT.chroma(c.x, c.y, 16, 380); FX.ring(c.x, c.y, { r0: 10, r1: 170, life: 0.35, color: def.elementRGB || '255,255,255', w: 9 }); say(p.x, p.y - 200, 'YOU\'RE ' + def.name + ' NOW', def.colors.light || '#fff', 36); m.flash('255,255,255', 0.28); Au().play('jackpot', 0.8); Au().play('clang', 0.8); m.cam.shake(8);
    }
    drawRe(ctx) {
      const R = this.re, p = this.p; if (!R || p.hp <= 0) return; const k = U.ease.outBack(U.clamp(R.t / 0.25, 0, 1)), x = p.x, y = p.y - 215 - 5 * sin(this.t * 5), d = R.list[R.i]; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.06 * sin(this.t * 9) * (R.t < 1.7 ? 1 : 0)); ctx.lineJoin = 'round'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-44, -44, 88, 88, 16); else ctx.rect(-44, -44, 88, 88); ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fill(); for (let i = 0; i < 4; i++) { ctx.fillStyle = COL[i]; ctx.beginPath(); ctx.arc(i % 2 ? 34 : -34, i < 2 ? -34 : 34, 5, 0, TAU); ctx.fill(); } if (d) SL.Doodle.face(ctx, d, 0, 0, 30); ctx.beginPath(); ctx.moveTo(-9, 46); ctx.lineTo(9, 46); ctx.lineTo(0, 60); ctx.closePath(); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
    }
    /** the rule card, under the clock */
    drawHUD(ctx) {
      const R = this.roll, Q = this.rules; if (!R && !Q.length) return; const row = (name, sub, k, col, y, die, rot, left) => {
        const s = U.ease.outBack(U.clamp(k, 0, 1)); if (s <= 0.01) return; ctx.save(); ctx.translate(640, y); ctx.scale(s, s); ctx.rotate(-0.012); ctx.font = 'italic 29px ' + UI.FONT; const w = Math.max(300, ctx.measureText(name).width + 112); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2 + 10, -25); ctx.lineTo(w / 2, -25); ctx.lineTo(w / 2 - 10, 25); ctx.lineTo(-w / 2, 25); ctx.closePath(); ctx.fillStyle = INK; ctx.save(); ctx.translate(4, 5); ctx.globalAlpha = 0.25; ctx.fill(); ctx.restore(); ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fill(); ctx.stroke();
        ctx.save(); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(-w / 2, 18, w * left, 8); ctx.restore(); KIT.drawDie(ctx, -w / 2 + 30, -2, 15, rot, die, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = INK; ctx.fillText(name, 20, sub ? 1 : 10); if (sub) { ctx.font = '700 14px ' + UI.FONT2; ctx.fillStyle = 'rgba(28,27,31,0.72)'; ctx.fillText(sub.toUpperCase(), 20, 14); } ctx.restore();
      };
      if (R) { R.pick.forEach((k, i) => { const u = R.t / 0.95, n = Math.floor(U.ease.out(u) * 13) + i * 3, g = u > 0.84 ? k : ALL[n % ALL.length]; row(RULES[g].name, '', R.t / 0.16 - i * 0.5, COL[i], 190 + i * 62, 1 + n % 6, u < 0.84 ? this.t * 9 : 0, 1); }); return; }
      Q.forEach((q, i) => { const u = q.dur - q.t; row(q.R.name, q.R.sub, u < 0.2 ? u * 5 : 1, u < 2.5 ? '#e8384f' : COL[ALL.indexOf(q.id) % 6], 190 + i * 62, 1 + ALL.indexOf(q.id) % 6, 0, U.clamp(u / q.dur, 0, 1)); });
    }
  }

  // =====================================================================
  // THE END OF HIM: everything floats off, and then it's all put away
  // =====================================================================
  const kat = (k, t) => k.pt < t && k.t >= t, span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1);
  const death = {
    start(k, m) {
      const o = k.o, d = k.d, E = L.state(o.pup), s = 1.32; if (m.mixer && m.mixer.stop) m.mixer.stop(); o.pup.entHold = true; m.gradeT.dark = 0.3; d.P = []; d.F = []; d.cx = U.clamp(o.x, 560, m.arena.width - 560); d.gone = 0; d.t = 0;
      const limb = (kd, leg, i) => ({ kd, leg, i, h: 50, draw(ctx, t) { L.limb(ctx, this.kd, { x: 0, y: -24 * s }, { x: 5 * s, y: 0 }, { x: 0, y: 24 * s }, s, 1, t, leg, i * 7); } });
      d.P.push(limb(E.armB, false, 0), limb(E.ex[0], false, 1), limb(E.legB, true, 2), { h: 40, i: 3, draw(ctx, t) { L.along(ctx, { x: 0, y: -18 * s }, { x: 0, y: 18 * s }, 1, (n) => L.torso(ctx, n, s, t)); } }, { h: 0, i: 4, die: true, draw(ctx) { KIT.drawDie(ctx, 0, 0, 17, 0, 1 + Math.floor(d.t * 14) % 6, 0); if (d.order) { ctx.fillStyle = '#f7f4ef'; ctx.fillRect(-14.5, -14.5, 29, 29); } } },
        { h: 40, i: 5, draw(ctx, t) { ctx.save(); ctx.scale(1, -1); L.head(ctx, s, t, E.head, E.top, { open: d.order ? 0.2 : 1.3, wide: d.order ? 1 : 1.15 }); ctx.restore(); } }, limb(E.legF, true, 6), limb(E.ex[1], false, 7), limb(E.armF, false, 8));
      const FK = U.shuffle(J.keys.slice()).slice(0, 11); FK.forEach((q, i) => d.F.push({ k: q, i, x: d.cx + (i % 2 ? 1 : -1) * 900, y: -120 - Math.random() * 420, r: Math.random() * 6, a: i / 11 * TAU, s: 0.5 }));
      m.addEnt(new Thing({ step: () => m.kill !== k, paint: (ctx) => drawDeath(ctx, k, m) })); Au().play('screech', 0.5); Au().play('rumble', 1);
    },
    update(k, dt, m) {
      const f = k.f, o = k.o, d = k.d, t = k.t, cy = -250; d.t += dt; f.facing = U.sign(d.cx - f.x) || f.facing; if (f.y < 0 || f.vy < 0) { f.vy += 2600 * dt; f.y += f.vy * dt; if (f.y >= 0) { f.y = 0; f.vy = 0; } } f.vx = 0; f.onGround = f.y >= 0; if (Math.abs(f.x - d.cx) < 250) f.x = U.damp(f.x, U.clamp(d.cx - (U.sign(d.cx - f.x) || 1) * 250, 60, m.arena.width - 60), 4, dt); f.pup.set(t < 3.1 ? PO.idle : PO.stand, 10);
      // up off the floor, shaking, coming loose
      if (t < 0.7) { o.vx = o.vy = 0; o.x = U.damp(o.x, d.cx, 5, dt); o.y = U.damp(o.y, cy + 70, 4, dt); o.onGround = false; o.pup.fx.unravel = true; o.pup.set(K.float || PO.launched, 12); if (Math.random() < dt * 22) L.reroll(o.pup, U.pick(['armF', 'armB', 'legF', 'legB', 'head', 'top'])); m.cam.shake(2 + 5 * t); m.focus = { x: d.cx, y: cy + 20, z: 1.15, k: 4 }; return false; }
      if (kat(k, 0.7)) { const Jo = o.pup.J, at = [Jo.eB, Jo.sh, Jo.kB, Jo.hip, Jo.neck, Jo.head, Jo.kF, Jo.sh, Jo.eF]; d.P.forEach((p, i) => { p.x = at[i].x; p.y = at[i].y; p.r = 0; p.a = i / 9 * TAU; }); o.kv.hide = true; o.kv.noShadow = true; bits(d.cx, cy, 40, 800); KIT.chroma(d.cx, cy, 20, 500); m.flash('255,255,255', 0.4); m.cam.shake(14); Au().play('pop', 1); Au().play('boom', 0.7); }
      // everything he ever was, round and round, and the room with it
      if (t < 2.9) {
        const u = span(k, 0.7, 2.6), w = 1.4 + 5.2 * u * u; for (const p of d.P) { p.a += dt * w * (p.i % 2 ? 1 : 0.86); const R = (70 + 120 * u + 26 * sin(t * 3 + p.i * 2)); p.x = U.damp(p.x, d.cx + cos(p.a) * R * 1.25, 9, dt); p.y = U.damp(p.y, cy + sin(p.a) * R * 0.8, 9, dt); p.r += dt * (3 + 7 * u) * (p.i % 2 ? 1 : -1); if (p.kd && Math.random() < dt * (3 + 9 * u)) p.kd = U.pick(p.leg ? L.LEGS : L.ARMS); }
        for (const q of d.F) { q.a += dt * (0.8 + 2.6 * u); const R = 520 - 190 * u + 40 * sin(t * 2 + q.i); q.x = U.damp(q.x, d.cx + cos(q.a) * R, 3 + 5 * u, dt); q.y = U.damp(q.y, cy - 10 + sin(q.a) * R * 0.42, 3 + 5 * u, dt); q.r += dt * (1 + 5 * u) * (q.i % 2 ? 1 : -1); }
        if (m.as.it && Math.floor(t / 0.7) !== d.sh) { d.sh = Math.floor(t / 0.7); m.arena.shuffle(m.as); Au().play('riffle', 0.7); } if (Math.random() < dt * 9) Au().play(U.pick(['clack', 'tick', 'creak', 'boing', 'honk', 'chime']), 0.45); m.cam.shake(1 + 6 * u); m.focus = { x: d.cx, y: cy + 40, z: 0.95 - 0.1 * u, k: 3 }; return false;
      }
      // ...and stop
      if (t < 3.35) { m.focus = { x: d.cx, y: cy + 40, z: 0.9, k: 5 }; return false; }
      if (kat(k, 3.35)) { d.order = true; if (m.as) { m.as.orderT = 1; m.as.tiltT = m.as.liftT = 0; } m.gradeT.dark = 0; m.flash('255,255,255', 0.6); Au().play('snap', 1.2); Au().play('chime', 0.9); Au().play('bell', 0.7); for (const p of d.P) { p.x0 = p.x; p.y0 = p.y; p.r0 = U.wrapAngle(p.r); } for (const q of d.F) { q.x0 = q.x; q.y0 = q.y; q.r0 = U.wrapAngle(q.r); } }
      const e = U.ease.outBack(span(k, 3.35, 3.6)), H = k.d.P; H.forEach((p, i) => { if (p.die && t > 5.05) return; p.x = U.lerp(p.x0, d.cx + (i - 4) * 74, e); p.y = U.lerp(p.y0, cy - 20, e); p.r = p.r0 * (1 - e); }); d.F.forEach((q, i) => { q.x = U.lerp(q.x0, d.cx + (i - 5) * 104, e); q.y = U.lerp(q.y0, cy + 215, e); q.r = q.r0 * (1 - e); });
      // one at a time, from the outside in
      const n = Math.floor((t - 4.05) / 0.1); while (d.gone <= n && d.gone < 8) { const i = d.gone % 2 ? 8 - (d.gone >> 1) : d.gone >> 1, p = H[i]; d.gone++; p.off = true; FX.ring(p.x, p.y, { r0: 8, r1: 62, life: 0.28, color: '255,255,255', w: 6 }); bits(p.x, p.y, 7, 260); Au().play('pop', 0.9); Au().play('chime', 0.4, d.gone); const q1 = d.F[d.gone - 1], q2 = d.F[11 - d.gone]; for (const q of [q1, q2]) if (q && !q.off) { q.off = true; bits(q.x, q.y - 30, 4, 200); } }
      if (kat(k, 5.0)) for (const q of d.F) if (!q.off) { q.off = true; bits(q.x, q.y - 30, 4, 200); }
      // a die with nothing on it, and nobody left to roll it
      if (t > 5.05) { const p = H[4]; if (p.vy === undefined) { p.vy = -160; p.vr = 5; } p.vy += 1500 * dt; p.y += p.vy * dt; p.r += p.vr * dt; if (p.y > -17) { p.y = -17; if (p.vy > 90) { Au().play('clack', U.clamp(p.vy / 500, 0.2, 1)); FX.dust(p.x, 0, 3); } p.vy *= -0.38; p.vr *= 0.4; if (Math.abs(p.vy) < 60) { p.vy = 0; p.r = Math.round(p.r / (Math.PI / 2)) * Math.PI / 2; p.vr = 0; } } m.focus = { x: (d.cx * 2 + f.x) / 3, y: -110, z: 1.25, k: 4 }; } else m.focus = { x: d.cx, y: cy + 60, z: 0.95, k: 4 };
      o.x = d.cx; o.y = 0; return t >= 6.3;
    },
  };
  function drawDeath(ctx, k, m) {
    const d = k.d, t = d.order ? 0 : k.t; if (k.t < 0.7) return; for (const q of d.F) if (!q.off) J.draw(ctx, q.k, q.x + sin(q.r) * J.size(q.k)[1] * q.s * 0.5, q.y + cos(q.r) * J.size(q.k)[1] * q.s * 0.5, q.r, q.s, d.order ? 0 : m.t);
    for (const p of d.P) { if (p.off || p.x === undefined) continue; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); p.draw(ctx, t); ctx.restore(); }
  }

  SL.EntropyBoss = { def: BOSS, death, RULES, Director, install(m) { return (m.mixer = new Director(m)); } };
})();
