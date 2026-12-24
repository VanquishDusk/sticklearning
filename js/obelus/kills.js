/* Stick Legends — how OBELUS ends it. Most days it's one line, ruled once, and a mark after the name.
   In a Grand Final he takes the page they're standing on, and does it properly: a bit at a time, and then a note at the bottom. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, S = SL.Story, OB = SL.Obelus, INK = SL.INK, PO = SL.POSES, { min, max, sin, PI } = Math, E = U.ease, rnd = SL.Doodle.rnd;
  if (!OB || !OB.def) return;
  const { K, pal, Mark, stroke, dagger } = OB, { line, poly } = S, Au = () => SL.Audio, FELL = (n) => n + 'px ' + S.FONTS.FELL;
  const kat = (k, t) => k.pt < t && k.t >= t, span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1), focus = (m, x, y, z, kk) => { m.focus = { x, y, z, k: kk || 5 }; };
  function kfall(f, dt, m) { if (f.y < 0 || f.vy < 0) { f.vy += 2600 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y >= 0) { f.y = 0; f.vy = 0; FX.dust(f.x, 0, 5); } } else { f.vx = U.damp(f.vx, 0, 8, dt); f.x += f.vx * dt; } f.x = U.clamp(f.x, 60, m.arena.width - 60); f.onGround = f.y >= 0; }
  const juice = (o) => (SL.Gore && SL.Gore.on() ? (o.def.inside || null) : null);
  const bleed = (o, x, y, dir, n, p) => { if (SL.Gore && SL.Gore.on()) SL.Gore.spray(x, y, dir, n, p, juice(o) || undefined); };

  /** the top of them, coming off the rest of them along the line */
  function halves(k, m) {
    const f = k.f, o = k.o, d = k.d, cy = -62, a = d.ang, c = Math.cos(a), s = sin(a), low = -d.dir, T = { x: 0, y: 0, r: 0, vx: low * 60, vy: 0, down: false }, L = { r: 0, y: 0 }; o.kv.hide = true;
    m.addEnt(new Mark(f, { life: 99, layer: 'front', step(dt) {
      if (this.t < 0.34) { const u = this.t / 0.34, q = 46 * u * u; T.x = low * c * q; T.y = Math.abs(s) * q; T.r = low * 0.16 * u; } else if (!T.down) { T.vy += 2100 * dt; T.vx = low * 120; T.x += T.vx * dt; T.y += T.vy * dt; T.r += low * 4.2 * dt; if (T.y > 46) { T.y = 46; T.down = true; Au().play('land', 0.9); Au().play('splat', 0.6); FX.dust(d.x + T.x, 0, 7); m.cam.shake(6); bleed(o, d.x + T.x, -12, low, 18, 0.9); } } else T.r = U.damp(T.r, low * 1.62, 10, dt);
      if (this.t > 0.95) { L.r = U.damp(L.r, d.dir * 1.25, 5, dt); L.y = U.damp(L.y, 6, 5, dt); }
    }, draw(ctx) {
      const part = (sg, x, y, r, px, py) => { ctx.save(); ctx.translate(px + x, py + y); ctx.rotate(r); ctx.translate(-px, -py); ctx.beginPath(); const W = 500, nx = -s * sg, ny = c * sg, X = d.x, Y = cy; ctx.moveTo(X - c * W, Y - s * W); ctx.lineTo(X + c * W, Y + s * W); ctx.lineTo(X + c * W + nx * W, Y + s * W + ny * W); ctx.lineTo(X - c * W + nx * W, Y - s * W + ny * W); ctx.closePath(); ctx.clip(); o.pup.alpha = 1; o.pup.draw(ctx); ctx.restore(); };
      part(1, 0, L.y, L.r, d.x, -8); part(-1, T.x, T.y, T.r, d.x, cy);
    } }));
  }

  // ---------------- one line ----------------
  function killStep(k, dt, m) {
    const f = k.f, o = k.o, d = k.d, B = pal(f);
    if (kat(k, 0.01)) {
      d.dir = U.sign(o.x - f.x) || f.facing; d.x = U.clamp(o.x, 300, m.arena.width - 300); d.fx = U.clamp(d.x - d.dir * 190, 60, m.arena.width - 60); d.name = o.def.name; d.cut = -1; d.ang = -0.42 * d.dir; f.pup.fx.hot = 0;
      // their name, over their head
      d.N = m.addEnt(new Mark(f, { life: 99, draw(ctx) {
        const t = k.t - 0.3; if (t < 0) return; const nm = d.name, w1 = U.clamp(t / 0.36, 0, 1); ctx.font = FELL(46); const w = ctx.measureText(nm).width, X = d.x, Y = -196, V = [], x0 = X - w / 2 - 22, x1 = X + w / 2 + 22; for (let i = 0; i <= 8; i++) V.push(U.lerp(x0, x1, i / 8), Y - 44 + rnd(i, 3) * 3); for (let i = 8; i >= 0; i--) V.push(U.lerp(x0, x1, i / 8), Y + 20 + rnd(i, 6) * 4); poly(ctx, V, B.strip, 3.4, INK); line(ctx, [x0 + 8, Y + 8, x1 - 8, Y + 8], 1.6, B.rule);
        const c = E.out(span(k, 1.78, 1.86)); ctx.fillStyle = B.letters; ctx.globalAlpha = 1 - 0.45 * c; ctx.textAlign = 'left'; ctx.fillText(nm.slice(0, Math.ceil(nm.length * w1)), X - w / 2, Y); ctx.globalAlpha = 1; if (c > 0) line(ctx, [x0 + 9, Y - 9, U.lerp(x0 + 9, x1 - 9, c), Y - 18], 9, B.red); const D1 = span(k, 2.75, 2.95); if (D1 > 0) dagger(ctx, x1 + 30, Y + 22, 84 * E.outBack(D1), B.red, 0.08);
      } }));
    }
    const D = d.dir; if (k.t < 1.02) {
      kfall(o, dt, m); kfall(f, dt, m); f.facing = D; o.facing = -D; o.x = U.damp(o.x, d.x, 6, dt); if (k.t > 0.12) f.x = U.damp(f.x, d.fx, 7, dt); o.pup.set(o.onGround ? PO.kneel : PO.launched, 12);
      if (k.t < 0.7) { f.pose(K.write, 14); if (k.t > 0.28) { f.pup.tgt[2] += 0.3 * sin(k.t * 27); f.pup.tgt[3] += 0.2 * sin(k.t * 33); if (Math.floor(k.t * 14) !== Math.floor(k.pt * 14)) Au().play('slice', 0.18, U.rand(1.6, 2.1)); } } else { f.pose(K.lineW, 16); f.pup.fx.hot = span(k, 0.7, 1.0); }
      focus(m, (d.x + d.fx) / 2, -125, 1.32, 4); return false;
    }
    // once
    if (kat(k, 1.02)) {
      const y = -64, L = 1400, c = Math.cos(d.ang), s = sin(d.ang); f.ghost(0.2); f.x = U.clamp(d.x + D * 210, 40, m.arena.width - 40); f.pup.snap(K.lineE); if (f.pup.coat) f.pup.coat.t = -9; o.x = d.x; m.impact(d.x, y, 0.14); m.hitstop = max(m.hitstop, 0.08); m.cam.shake(12); Au().play('slice', 1.3, 0.7); Au().play('dash', 1);
      d.R = m.addEnt(new Mark(f, { life: 2.6, layer: 'front', draw(ctx, t) { const z = k.t > 1.78 ? U.clamp((k.t - 1.78) / 0.35, 0, 1) : 0, w = (z > 0 ? 9 * (1 - z) : 9) + (k.t > 1.7 && k.t < 1.78 ? 12 : 0); if (w < 0.3) return; for (const [g, col] of [[5, INK], [0, k.t > 1.7 && k.t < 1.78 ? '#ffffff' : B.red]]) line(ctx, [d.x - c * L, y - s * L, d.x + c * L, y + s * L], w + g, col); } }));
    }
    // and for a moment nothing's the matter
    if (k.t < 1.78) { f.facing = D; f.pose(K.lineE, 30); o.pup.set(PO.kneel, 10); focus(m, d.x + D * 60, -120, 1.42 + 0.1 * span(k, 1.1, 1.78), 3); return false; }
    if (kat(k, 1.78)) { halves(k, m); m.cam.shake(16); o.pup.flash = 0.06; Au().play('splat', 1); Au().play('crunch', 0.8); OB.ink(f, d.x, -70, 18, 0, 1.5); bleed(o, d.x, -74, D, 40, 1.6); bleed(o, d.x, -60, -D, 26, 1.3); f.pup.fx.hot = 0; }
    const u = k.t - 1.78; if (u < 0.9 && Math.random() < dt * 50) bleed(o, d.x + U.rand(-8, 8), -56, 0, 2, 0.8);
    if (kat(k, 2.75)) { Au().play('thunk', 0.7, 1.5); Au().play('chime', 0.5, 0.8); }
    f.facing = k.t < 2.45 ? D : -D; f.pose(k.t < 2.3 ? K.lineE : k.t < 3.1 ? K.write : K.cap, k.t < 2.3 ? 20 : 9); focus(m, d.x + D * 60, -130, 1.3, 3); return k.t > 3.85;
  }

  // ---------------- the whole of them ----------------
  /** a limb that isn't there any more: it's drawn from the joint to the same joint */
  const GONE = [['eF', 'hF', 'sh'], ['eB', 'hB', 'sh'], ['kF', 'fF', 'hip'], ['kB', 'fB', 'hip']];
  function shorten(o) {
    if (o.pup._obCut) return o.pup._obCut; const L = (o.pup._obCut = []), draw = o.pup.draw; o.pup.draw = function (ctx, q) { const J = this.J, was = []; for (const i of L) { const [a, b, c] = GONE[i]; for (const n of [a, b]) { was.push([n, J[n].x, J[n].y]); J[n].x = J[c].x; J[n].y = J[c].y; } } try { draw.call(this, ctx, q); } finally { for (const [n, x, y] of was) { J[n].x = x; J[n].y = y; } } }; return L;
  }
  function finaleStep(k, dt, m) {
    const f = k.f, o = k.o, d = k.d, B = pal(f);
    if (kat(k, 0.01)) {
      d.dir = U.sign(o.x - f.x) || f.facing; d.x = U.clamp(o.x, 420, m.arena.width - 420); d.fx = d.x - d.dir * 230; d.name = o.def.name; d.words = []; d.k = 0; m.gradeT.dark = 0; d.lost = shorten(o);
      d.P = m.addEnt(new Mark(f, { life: 99, layer: 'back', draw(ctx) {
        const a = E.out(span(k, 0.35, 0.8)); if (a <= 0) return; m.cam.screen(ctx); ctx.globalAlpha = a; ctx.fillStyle = B.pencil ? '#eaf1ff' : '#fffdf4'; ctx.fillRect(0, 0, 1280, 720); for (let y = 58; y < 720; y += 46) line(ctx, [0, y, 1280, y + 2], 1.6, B.rule); line(ctx, [132, 0, 128, 720], 2.6, 'rgba(' + B.rgb + ',0.4)');
        // what he's taken out so far, down the page
        ctx.textAlign = 'left'; ctx.font = FELL(40); const R = d.dir > 0 ? 905 : 176; d.words.forEach((q, i) => { const n = Math.ceil(q.s.length * U.clamp(q.t / 0.16, 0, 1)), y = 196 + i * 58, w = ctx.measureText(q.s).width; ctx.fillStyle = 'rgba(28,27,31,' + (q.t > 0.24 ? 0.45 : 0.95) + ')'; ctx.fillText(q.s.slice(0, n), R, y); const c = E.out(U.clamp((q.t - 0.2) / 0.1, 0, 1)); if (c > 0) line(ctx, [R - 8, y - 11, U.lerp(R - 8, R + w + 8, c), y - 15], 6, B.red); });
      } }));
      // and the bottom of it
      d.F = m.addEnt(new Mark(f, { life: 99, layer: 'front', draw(ctx) { const t = k.t - 4.35; if (t < 0) return; m.cam.screen(ctx); const a = E.out(min(1, t / 0.25)); line(ctx, [430, 552, U.lerp(430, 850, a), 550], 3, INK); const s = d.name + ' was here.', n = Math.ceil(s.length * U.clamp((t - 0.3) / 0.6, 0, 1)); ctx.font = FELL(38); ctx.textAlign = 'left'; const w = ctx.measureText(s).width + 34, x = 640 - w / 2; if (t > 0.18) dagger(ctx, x + 10, 606, 46 * E.outBack(min(1, (t - 0.18) / 0.14)), B.red, 0, 4); ctx.fillStyle = INK; ctx.fillText(s.slice(0, n), x + 34, 600); } }));
      Au().play('chime', 0.6);
    }
    const D = d.dir; for (const q of d.words) q.t += dt; f.facing = D; o.facing = -D;
    if (k.t < 1.0) { kfall(o, dt, m); kfall(f, dt, m); o.x = U.damp(o.x, d.x, 6, dt); f.x = U.damp(f.x, d.fx, 6, dt); o.pup.set(o.onGround ? (k.t < 0.6 ? PO.kneel : PO.hurt2) : PO.launched, 9); f.pose(k.t < 0.7 ? K.look : K.lineW, 12); focus(m, d.x - D * 90, -130, 1.2, 4); return false; }
    // an arm. the other one. a leg
    const CUTS = [[1.0, 0, 'an arm', -0.9, -92], [1.55, 1, 'the other one', 0.75, -88], [2.1, 2, 'a leg', -0.35, -34]];
    for (const [t, i, word, a, y] of CUTS) if (kat(k, t)) {
      d.words.push({ s: word, t: 0 }); const s = i % 2 ? -1 : 1, J = o.pup.J, p = i < 2 ? J.sh : J.hip, sd = s * D, L = 170; f.ghost(0.16); f.x = U.clamp(d.x + sd * 190, 40, m.arena.width - 40); f.pup.snap(i % 2 ? K.down : K.lineE); stroke(f, [d.x - sd * L, y - a * L * sd * 0.6, d.x + sd * L, y + a * L * sd * 0.6], { w: 24, hold: 0.14, fade: 0.26 }); m.impact(d.x, y, 0.07); m.hitstop = max(m.hitstop, 0.09); m.cam.shake(15); o.pup.flash = 0.07; Au().play('slice', 1.2, 0.8); Au().play('heavy', 0.7); OB.ink(f, p.x, p.y, 12, sd, 1.4);
      if (SL.Gore && SL.Gore.on()) SL.Gore.limb(o, i, sd, 1); else OB.sheets(f, p.x, p.y, 6, 1); d.lost.push(i);
    }
    if (k.t < 2.75) {
      const h = k.t < 2.1; SL.copyPose(d.tmp = d.tmp || new Array(SL.NP), h ? PO.hurt2 : PO.kneel); if (!h) { d.tmp[0] = 0.55; d.tmp[1] = 0.5; d.tmp[12] += 4; } d.tmp[11] += sin(k.t * 40) * (h ? 2 : 1); o.pup.set(d.tmp, 14); const at = k.t < 1.55 ? 1 : k.t < 2.1 ? -1 : 1; f.facing = -at * D; f.pose(k.t - (at > 0 && k.t < 1.55 ? 1.0 : k.t < 2.1 ? 1.55 : 2.1) < 0.24 ? (at > 0 ? K.lineE : K.down) : K.lineW, 22); focus(m, d.x, -115, 1.28, 5); for (const i of d.lost) if (Math.random() < dt * 14) { const p = i < 2 ? o.pup.J.sh : o.pup.J.hip; bleed(o, p.x, p.y, 0, 2, 0.6); } return false;
    }
    // what's left of them looks up
    if (k.t < 3.55) { f.facing = -D; if (kat(k, 2.75)) { d.words.push({ s: 'the rest', t: 0 }); Au().play('charge', 0.7); } f.pose(K.raise, 12); f.pup.fx.hot = 1; o.pup.set(PO.kneel, 5); o.pup.tgt[1] = -0.7; o.pup.tgt[0] = -0.12; if (kat(k, 3.2)) { Au().play('whoosh', 1.3, 0.5); const x = d.x; d.D = m.addEnt(new Mark(f, { life: 99, draw(ctx, t) { const u = t < 0.35 ? E.in(t / 0.35) : 1; dagger(ctx, x, U.lerp(-1500, 12, u), 440, B.red, 0, 9); } })); } focus(m, d.x + D * 50, -190, 1.0, 3); return false; }
    if (kat(k, 3.55)) {
      m.impact(d.x, -50, 0.16); m.cam.shake(28); m.flash('255,255,255', 0.35); m.hitstop = max(m.hitstop, 0.12); Au().play('quake', 1); Au().play('heavy', 1); Au().play('splat', 1.2); FX.ring(d.x, 0, { r0: 30, r1: 460, life: 0.5, color: '28,27,31', w: 18, flat: 0.26, add: false }); FX.dust(d.x, 0, 22); FX.decal(d.x, 0, 230, 'crack', 9); OB.ink(f, d.x, -40, 34, 0, 2); if (SL.Gore && SL.Gore.on()) SL.Gore.burst(m, o, D, 1.3, d.lost.slice()); else { OB.sheets(f, d.x, -60, 14, 1.4); o.kv.hide = true; o.kv.noShadow = true; } f.pup.fx.hot = 0;
    }
    f.facing = -D; f.x = U.damp(f.x, d.x + D * 210, 5, dt); f.pose(k.t < 3.9 ? K.raise : k.t < 4.3 ? K.look : k.t < 5.4 ? K.write : K.bow, 8); if (k.t > 4.6 && k.t < 5.25) { f.pup.tgt[2] += 0.2 * sin(k.t * 27); if (Math.floor(k.t * 14) !== Math.floor(k.pt * 14)) Au().play('slice', 0.18, U.rand(1.6, 2.1)); } focus(m, d.x + D * 60, -170, 1.0, 3); return k.t > 6.0;
  }
  const skin = (step) => (k, dt, m) => { const q = SL.Skins.fxOn(k.f); try { return step(k, dt, m); } finally { SL.Skins.fxOff(q); } };
  SL.Kills = SL.Kills || {};
  SL.Kills.obelus = { kill: { update: skin(killStep) }, finale: { update: skin(finaleStep) } };
})();
