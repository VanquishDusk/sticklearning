/* Stick Legends — the rest of THE DECIDER: what he hides behind, what he wears when he's champion, how he finishes things (by accident), and what he has to say. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES, E = U.ease, A = SL.DitherArt, KIT = SL.DitherKit, { sin, cos, min, max, abs, PI, floor } = Math, Au = () => SL.Audio;
  const { T, Q, cel, palOf, put, box, oval, ink, line, path, smear } = A;
  const at = (k, t) => k.pt < t && k.t >= t, span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1), say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 30); };
  const focus = (m, x, y, z, kk) => { m.focus = { x, y, z, k: kk || 4 }; }, KNEEL = P(0.4, 0.4, 1.2, 0.6, 0.3, 0.4, 1.4, -1.5, 0.05, -1.65);
  const PANIC = [P(-0.2, -0.4, 2.7, 0.5, 2.4, 0.6, 0.3, -0.4, -0.3, -0.2), P(0.2, -0.3, 2.3, 0.8, 2.8, 0.3, 0.4, -0.3, -0.2, -0.4)], PHEW = P(0.14, 0.25, 0.3, 0.2, 2.5, 1.9, 0.26, -0.08, -0.24, -0.06);
  const stage = (m, k, draw, layer) => m.addEnt({ kind: 'fx', layer: layer || 'front', dead: false, t: 0, update(dt) { this.t += dt; }, draw(ctx) { ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; draw(ctx, k, this.t); ctx.restore(); } });
  const bleed = (o, x, y, n) => { if (SL.Gore && SL.Gore.on()) { SL.Gore.spray(x, y, 1, n, 1.2, o.def.inside || undefined); SL.Gore.spray(x, y, -1, n, 1.2, o.def.inside || undefined); } };
  const crush = (k, m, x) => { k.o.kv.hide = true; k.o.kv.noShadow = true; m.hitstop = 0.08; Au().play('clang', 1.2); Au().play('heavy', 1); Au().play('crunch', 0.9); m.cam.shake(24); FX.dust(x, 0, 22); FX.ring(x, -20, { r0: 20, r1: 210, life: 0.32, color: '255,244,217', w: 9, add: false }); bleed(k.o, x, -8, 26); };

  // =====================================================================
  // THE QUICK ONE: he can't pick. He leaves it. It doesn't leave them
  // =====================================================================
  const KILLS = (SL.Kills = SL.Kills || {});
  KILLS.dither = {
    kill: {
      start(k, m) {
        k.d.fy = -900; stage(m, k, (ctx) => { const t = k.t, d = k.d, B = palOf(k.f.pup); if (d.x === undefined) return;
          if (t < 0.92) { const n = floor(t * 11), g = [3, 6, 0, 8, 4, 2, 7, 1, 5, 3, 6][n % 11], u = (t * 11) % 1, k2 = t > 0.8 ? max(0, 1 - (t - 0.8) * 9) : 1; put(ctx, d.fx, -190, u < 0.3 ? 0.08 : 0, (u < 0.25 ? 1.08 : 1) * k2, () => { KIT.card(ctx, B, g, { plain: true }); put(ctx, 34, -40, 0.1, 1, () => { ctx.font = '38px ' + SL.UI.HAND; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = B.ink; ctx.strokeText('?', 0, 12); ctx.fillStyle = B.gold; ctx.fillText('?', 0, 12); }); }); }
          if (t > 1.5) { const sq = d.land ? max(0, 1 - (t - d.land) * 7) : 0; if (!d.land) { ctx.globalAlpha = 0.3; oval(ctx, d.x, 4, 70 * span(k, 1.5, 1.78), 8); ctx.fillStyle = B.ink; ctx.fill(); ctx.globalAlpha = 1; smear(ctx, [[d.x, d.fy - 420], [d.x, d.fy - 60]], 84, '#fff4d9', 0.6); } put(ctx, d.x, d.fy, 0, [1.5 * (1 + 0.2 * sq), 1.5 * (1 - 0.24 * sq)], () => Q.fridge(ctx, B, t, d.open ? { door: 1 } : undefined)); }
        });
      },
      update(k, dt, m) {
        const f = k.f, o = k.o, d = k.d, t = k.t, p = f.pup; if (d.x === undefined) { d.dir = U.sign(o.x - f.x) || f.facing || 1; d.x = U.clamp(o.x, 460, m.arena.width - 460); m.gradeT.dark = 0; }
        for (const q of [f, o]) { q.vx = q.vy = 0; q.y = U.damp(q.y, 0, 14, dt); if (q.y > -1) q.y = 0; q.onGround = q.y >= -1; } o.x = U.damp(o.x, d.x, 9, dt); o.facing = -d.dir; d.fx = f.x; o.pup.set(t < 1.34 ? KNEEL : t < 1.62 ? PHEW : PO.look, 16);
        if (t < 1.22) { f.x = U.damp(f.x, d.x - d.dir * 130, 6, dt); f.facing = d.dir; cel(p, t < 0.86 ? 'think' : 'shrug', t < 0.86 ? t : t - 0.86, true); } else if (t < 1.98) { f.facing = -d.dir; f.x -= d.dir * 210 * dt; cel(p, 'walk', t); } else { f.facing = t < 2.16 ? -d.dir : d.dir; cel(p, t < 2.16 ? 'bdash' : 'me', t < 2.16 ? 0 : 0.3, true); }
        for (let i = 0; i < 9; i++) if (at(k, i / 11)) Au().play('tick', 0.5); if (at(k, 0.88)) say(f.x, -170, 'I\'LL LEAVE IT.', '#ffffff', 34); if (at(k, 1.5)) Au().play('whoosh', 0.9);
        if (t > 1.5 && !d.land) { d.fy = U.lerp(-900, 0, E.in(span(k, 1.5, 1.78))); if (t >= 1.78) { d.land = t; d.fy = 0; crush(k, m, d.x); } } if (at(k, 2.2)) { d.open = true; Au().play('creak', 0.8); }
        focus(m, d.x - d.dir * 70, -120, t > 1.45 && t < 1.8 ? 1.12 : 1.34, 6); return t >= 2.75;
      },
    },
    // =====================================================================
    // THE FINALE: three doors. It's not any of them
    // =====================================================================
    finale: {
      start(k, m) {
        const d = k.d; d.wy = -1000; d.s = 1; d.A = d.B = d.C = 0; d.fy = -900; d.gl = 0; d.fly = null;
        const wall = (ctx) => {
          const B = palOf(k.f.pup), W = 620, H = 330, t = k.t, dw = 104, dh = 176, X = [-200, 0, 200]; ctx.save(); ctx.translate(d.cx, d.wy); ctx.rotate(d.lean || 0); ctx.scale(d.dir, d.s); const flip = () => { if (d.dir < 0) ctx.scale(-1, 1); };
          // (there's a real hole in it where the last door is, once that's open)
          ctx.beginPath(); ctx.rect(-W / 2, -H, W, H); if (d.C > 0) { ctx.moveTo(X[2] - dw / 2, 0); ctx.lineTo(X[2] - dw / 2, -dh); ctx.lineTo(X[2] + dw / 2, -dh); ctx.lineTo(X[2] + dw / 2, 0); ctx.closePath(); } ctx.fillStyle = d.s < 0 ? '#c9a26c' : B.cream; ctx.fill('evenodd'); ctx.strokeStyle = B.ink; ctx.lineWidth = 6; ctx.stroke();
          if (d.s > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-W / 2 + 3, -H + 3, W - 6, H - dh - 24); ctx.clip(); ctx.fillStyle = B.coat; for (let i = 0; i < 14; i++) ctx.fillRect(-W / 2 + i * 48, -H, 24, H); ctx.restore(); for (let i = 0; i < 15; i++) { oval(ctx, -W / 2 + 26 + i * 40.5, -H + 18, 7, 7); ink(ctx, B, (i + floor(t * 6)) % 3 ? B.gold : B.white, 3); }
            for (let i = 0; i < 3; i++) { const op = [d.A, d.B, d.C][i]; ctx.save(); ctx.translate(X[i], 0); if (i < 2 || op <= 0) { box(ctx, -dw / 2, -dh, dw, dh, 0); ink(ctx, B, op > 0 ? B.ink : [B.red, B.teal, B.pack][i], 5); } if (op > 0 && op < 0.99) { path(ctx, [[-dw / 2, 0], [-dw / 2, -dh], [U.lerp(dw / 2, -dw / 2, op), -dh - 10 * op], [U.lerp(dw / 2, -dw / 2, op), 8 * op]]); ink(ctx, B, [B.red, B.teal, B.pack][i], 5); } if (op <= 0) { oval(ctx, dw / 2 - 15, -84, 6, 6); ink(ctx, B, B.gold, 3); }
              ctx.translate(0, -dh - 30); flip(); oval(ctx, 0, 0, 23, 23); ink(ctx, B, op > 0 ? '#b9b6ad' : B.white, 4.5); ctx.font = '700 32px "Rajdhani", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = B.ink; ctx.fillText('ABC'[i], 0, 11); ctx.restore(); } }
          else { for (const x of [-230, -100, 0, 100, 290]) { path(ctx, [[x, -4], [x, -H + 4]], true); ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 9; ctx.stroke(); } }
          ctx.restore();
          if (d.gl > 0 && d.s > 0.9) put(ctx, d.cx, -92, 0, [-d.dir, 1], () => Q.glove(ctx, B, t, 20 + 150 * d.gl)); if (d.fly) put(ctx, d.fly.x, d.fly.y, 0, 1.7, () => Q.fly(ctx, B, t));
        };
        stage(m, k, (ctx) => { if (d.x !== undefined && d.s >= 0.995) wall(ctx); }, 'back');
        stage(m, k, (ctx) => { if (d.x === undefined) return; const B = palOf(k.f.pup), t = k.t; if (d.s < 0.995) wall(ctx); if (t > 5.0) { const sq = d.land ? max(0, 1 - (t - d.land) * 7) : 0; if (!d.land) smear(ctx, [[d.x, d.fy - 460], [d.x, d.fy - 60]], 92, '#fff4d9', 0.6); put(ctx, d.x, d.fy, 0, [1.6 * (1 + 0.2 * sq), 1.6 * (1 - 0.24 * sq)], () => Q.fridge(ctx, B, t)); } });
      },
      update(k, dt, m) {
        const f = k.f, o = k.o, d = k.d, t = k.t, p = f.pup; if (d.x === undefined) { d.dir = U.sign(o.x - f.x) || f.facing || 1; d.cx = U.clamp(o.x - d.dir * 200, 620, m.arena.width - 620); d.x = d.cx + d.dir * 200; m.gradeT.dark = 0.12; d.wy = -1000; }
        const D = d.dir, go = (x, v) => { const g = x - f.x, s = min(abs(g), v * dt); f.x += U.sign(g) * s; f.facing = U.sign(g) || f.facing; if (abs(g) > 3) { cel(p, 'walk', t * 1.3); return false; } return true; };
        for (const q of [f, o]) { q.vx = q.vy = 0; if (q === o || !d.up) { q.y = U.damp(q.y, 0, 14, dt); if (q.y > -1) q.y = 0; q.onGround = q.y >= -1; } } o.x = U.damp(o.x, d.x, 7, dt); o.facing = -D; o.pup.set(t < 0.75 ? KNEEL : t > 4.62 && t < 5.18 ? PHEW : t > 5.18 ? PO.look : t > 3.5 && t < 4.6 ? PANIC[floor(t * 9) % 2] : KNEEL, 18);
        d.wy = U.lerp(-1000, 0, E.in(span(k, 0.25, 0.6))); if (at(k, 0.6)) { Au().play('boom', 0.9); m.cam.shake(10); FX.dust(d.cx - 260, 0, 10); FX.dust(d.cx + 260, 0, 10); }
        const xa = d.cx - D * 262, xb = d.cx - D * 78, xl = d.cx - D * 372;
        if (t < 0.7) { f.x = U.damp(f.x, xl, 7, dt); f.facing = D; cel(p, t < 0.5 ? 'idle' : 'think', t); }
        else if (t < 1.75) { if (go(xa, 330)) { f.facing = D; cel(p, t < 1.3 ? 'point' : 'think', t < 1.3 ? t - 1.05 : t, true); } if (at(k, 1.22)) { Au().play('creak', 1); d.fly = { x: d.cx - D * 200, y: -90 }; } }
        else if (t < 2.55) { if (go(xb, 430)) { f.facing = D; cel(p, 'point', max(0, t - 2.15), true); } if (at(k, 2.3)) Au().play('creak', 1); }
        else if (t < 3.3) { if (!d.up) { d.up = 1; d.x0 = f.x; Au().play('boing', 1); Au().play('punch', 1); m.cam.shake(10); FX.add({ type: 'star', x: f.x + D * 20, y: -92, life: 0.18, size: 52, color: '255,244,217', rot: 1 }); } const u = span(k, 2.55, 2.95); f.x = U.lerp(d.x0, xl, u); f.y = -120 * sin(u * PI); f.onGround = u >= 1; f.facing = D; if (u < 1) cel(p, 'fly', t, false, -D * D * u * 4); else { f.y = 0; cel(p, t < 3.12 ? 'down' : 'getup', t < 3.12 ? 0.12 : (t - 3.12) * 1.3, true); } if (at(k, 2.95)) { Au().play('thunk', 1); FX.dust(f.x, 0, 8); } }
        else { d.up = 0; f.y = 0; f.onGround = true; const lx = d.cx - D * 330; if (t < 3.86) { if (go(lx, 300)) { f.facing = -D; cel(p, 'shrug', max(0, t - 3.5), true); } } else if (t < 4.62) { f.facing = D; cel(p, 'bdash', 0.02, true); } else if (t < 5.5) { f.facing = D; cel(p, 'think', t); } else cel(p, t < 5.9 ? 'me' : 'cheer', t < 5.9 ? (t - 5.5) : t - 5.9, t < 5.9); if (at(k, 3.5)) say(f.x, -190, 'I GIVE UP.', '#ffffff', 36); }
        d.A = span(k, 1.22, 1.4); d.B = span(k, 2.3, 2.44); d.gl = t < 2.5 ? 0 : t < 2.58 ? (t - 2.5) / 0.08 : max(0, 1 - (t - 2.8) / 0.4); if (t < 2.5) d.gl = 0; d.C = span(k, 3.2, 3.42); if (at(k, 3.2)) Au().play('creak', 0.9);
        if (d.fly) { d.fly.x += D * (60 * sin(t * 5) + 20) * dt; d.fly.y -= (40 + 50 * cos(t * 7)) * dt; }
        // he leans on it. It was never fixed to anything
        if (at(k, 3.8)) { Au().play('creak', 1.1); m.cam.shake(4); } if (t > 3.8) d.s = t < 4.05 ? 1 - 0.03 * span(k, 3.8, 4.05) : U.lerp(0.97, -0.09, E.in(span(k, 4.05, 4.5))); if (at(k, 4.5)) { Au().play('boom', 1); Au().play('thunk', 1); m.cam.shake(10.5); for (let i = -3; i < 4; i++) FX.dust(d.cx + i * 95, 4, 6); }
        if (at(k, 4.72)) say(d.x, -190, 'MISSED.', '#ffffff', 38); if (at(k, 5.0)) Au().play('whoosh', 1); if (t > 5.0 && !d.land) { d.fy = U.lerp(-1000, 0, E.in(span(k, 5.0, 5.3))); if (t >= 5.3) { d.land = t; d.fy = 0; crush(k, m, d.x); } }
        if (at(k, 5.95)) { Au().play('jackpot', 0.9); say(d.cx, -330, 'NONE OF THE ABOVE', '#ffcf3a', 54); KIT.bits(f.x, -110, 22, 520); }
        const z = t < 4 ? 0.98 : t < 5 ? 1.02 : 1.08; focus(m, t < 4.6 ? d.cx - D * 20 : t < 5.45 ? d.x - D * 60 : d.cx - D * 90, -165, z, 5); return t >= 7.1;
      },
    },
  };

  // =====================================================================
  // THE GUARD: he's behind the bag. All of him
  // =====================================================================
  if (SL.Guards) SL.Guards.set.dither = {
    p: P(0.24, 0.3, 1.2, 0.5, 1.0, 0.6, 0.7, -0.9, -0.4, -0.5, 0, -10, 8, 1.3), snd: ['thunk', 0.7, 0.8], cx: 52, firm: 0.4,
    up(g) { Au().play('zip', 0.4); void g; },
    front(c, g, f) { const B = palOf(f.pup), u = min(1, g.u), k = g.k; if (u < 0.05) return; put(c, 25 - 9 * k, -42 + 1.4 * sin(g.t * 4), 0.08 - 0.22 * k + (k > 0.05 ? 0.06 * sin(g.t * 60) * k : 0), [1.72 * u * (1 - 0.14 * k), 1.72 * u * (1 + 0.1 * k)], () => A.pack(c, B, 0, 0, 0, 1, { shut: k > 0.6 })); for (const y of [-52, -31]) put(c, 6 - 9 * k, y, 0, 1, () => { oval(c, 0, 0, 5.4, 4.6); ink(c, B, B.skin, 2.6); }); },
    hit(Pt, g, f) { const N = KIT, i = g.n % 9; N.bits(Pt.x, Pt.y - 20, 5, 300); const q = { x: Pt.x, y: Pt.y - 40, vx: U.rand(-160, 160), vy: -520, a: 0 }; N.prop(f, { life: 0.6, step(dt) { q.vy += 1700 * dt; q.x += q.vx * dt; q.y = min(-8, q.y + q.vy * dt); q.a += dt * 9; }, draw(ctx, t, k) { ctx.globalAlpha *= k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1; put(ctx, q.x, q.y, q.a, 0.72, () => N.PIC[i](ctx, palOf(f.pup))); } }); },
  };

  // =====================================================================
  // THE CHAMPION: marked in red pen. All of him, and everything in the bag (dither-art.js: TICKED OFF)
  // =====================================================================
  const PEN = Object.assign({}, A.PAL, { pen: true, stick: true, edge: '#fffdf8', ink: '#c4141f', legs: '#c4141f', hair: '#c4141f', skin: '#fffefa', skinD: '#f6d9d9', coat: '#ffffff', coatD: '#f6cfd0', coatL: '#ffe3e3', shoeF: '#c4141f', shoeB: '#c4141f', sole: '#ffffff', pack: '#f8c4c6', packD: '#ee9a9e', packL: '#ffe1e1', tape: '#f8c4c6', mouth: '#7c0b14', red: '#ef4a53', redD: '#8e0f17', cream: '#fff6f2', teal: '#ffd3d4', steel: '#ffffff', steelD: '#f3bfc1', wood: '#f0a9ab', fish: '#ffd8d9', fishD: '#ef9599', fishL: '#ffffff', ball: '#d9303a', ballL: '#ff9ca1', box: '#ffe4df', boxD: '#f3b3ae', gold: '#ffb9bb', soot: '#7c0b14' });
  SL.Skins.designs = SL.Skins.designs || {};
  SL.Skins.designs.dither = () => ({ skinName: 'TICKED OFF', DT: PEN, style: { color: '#c4141f', colorBack: '#8e0f17', glowRGB: '196,20,31' }, colors: { main: '#c4141f', light: '#ffb3b5', dark: '#7c0b14' }, fx: ['196,20,31', '255,179,181', '124,11,20'], fxFilter: null });

  // =====================================================================
  // WHAT HE HAS TO SAY. (Mostly, sorry)
  // =====================================================================
  const TD = SL.TalkData; if (!TD) return;
  TD.fighters.dither = {
    temper: 'soft',
    hello: ['Hello, {o}. Is this the queue for the station?', '*THE DECIDER checks the map, then checks {o}, then turns the map the other way up.*', 'Right. So I can hit you, or throw something, or go home. Give me a minute.', 'You look like you know where you\'re going, {o}.'],
    taunt: ['Was that the right one? It felt like the right one.', '*THE DECIDER holds up a fish and a bowling ball, and looks from one to the other.*', 'I\'ve got a very good feeling about the fridge.', 'Don\'t tell me, {o}. I\'ll get it.', 'It\'s never the first thing you think of. Or it always is.'],
    reply: ['I was about to say that.', 'Can I change my answer?', '*THE DECIDER nods, then shakes his head, then does something in between.*'],
    hurt: ['That was the other one, wasn\'t it.', 'Ow. No, that\'s fair.', '*THE DECIDER feels about for his hat. He wasn\'t wearing a hat.*'],
    resolve: {
      QF: ['I only came in to ask the way.', '*THE DECIDER counts what\'s in the bag. He gets a different number.*'],
      SF: ['I\'ve been right twice today. That\'s most of a week.'],
      GF: ['Three doors, one of them\'s the way out. I\'ve thought about it. I\'m nearly sure.', '*THE DECIDER shuts his eyes, turns round once, and points. It\'s at {o}.*'],
    },
    stakes: { SF: ['If I win, somebody has to tell me where the station is. That\'s all I\'m asking.'], GF: ['If I win they\'ll want me to say what I\'d like. I haven\'t slept.'] },
    win: {
      QF: ['Oh! Was that it? Did I do it?', '*THE DECIDER looks behind him to see who won.*'],
      SF: ['I\'d like to say I meant that.'],
      GF: ['*They ask THE DECIDER for a few words. He gives them three, and lets them choose.*', 'I pressed all of them. In the end I just pressed all of them.'],
    },
  };
  const pair = (a, b, open, openMood, mid, midMood) => { TD.pairs[[a, b].sort().join('|')] = { open, openMood, mid, midMood }; };
  pair('dither', 'dimmi', [['dimmi', 'Heads or tails?'], ['dither', '...Is there a third one?']], { dimmi: 'rattled' }, [['dither', 'Can I bet on the edge?'], ['dimmi', 'Nobody has ever bet on the edge. I haven\'t got a price for the edge.']], { dimmi: 'rattled' });
  pair('dither', 'queenie', [['queenie', 'Three cards, sweetheart. Find the lady.'], ['dither', 'Oh no.']], { dither: 'rattled' }, [['dither', 'Middle! Left! No. Middle.'], ['queenie', 'I haven\'t put them down yet.']], null);
  pair('dither', 'tempo', [['tempo', 'I have considered all of your replies. There are three.'], ['dither', 'Could you just tell me which one?']], null, [['tempo', 'That wasn\'t any of the three.'], ['dither', 'I panicked.']], { tempo: 'rattled' });
  pair('dither', 'shin', [['shin', 'A fighter who hesitates has already lost.'], ['dither', 'I\'ve been hesitating since Tuesday. I feel all right.']], null, [['shin', 'You had no plan at all.'], ['dither', 'I had three!']], { shin: 'focused' });
  pair('dither', 'rucket', [['rucket', 'Forty weapons in here. What\'ve you got in yours?'], ['dither', 'A fish. And a fridge, but it\'s for the fish.']], null, [['rucket', 'WHERE do you keep the FRIDGE?'], ['dither', 'At the bottom. It\'s heavy.']], { rucket: 'rattled' });
  pair('dither', 'chef', [['chef', 'And what will you be having?'], ['dither', 'Can you come back to me?']], null, [['chef', 'That fish is FRESH. Who hits a man with a fresh fish?'], ['dither', 'I\'ve got an older one.']], { chef: 'enraged' });
  pair('dither', 'null', [['null', 'P1CK 0N3.'], ['dither', 'They\'re all blank.']], { dither: 'rattled' }, [['null', 'TH4T 0PT10N D03SN\'T 3X1ST.'], ['dither', 'I pressed it, though.']], { null: 'rattled' });
  pair('dither', 'engineer', [['engineer', 'What\'s that rated for?'], ['dither', 'It says ages three and up.']], null, [['engineer', 'You can\'t ride a firework!'], ['dither', 'You can. You can\'t get OFF one.']], { engineer: 'rattled' });
  pair('dither', 'entropy', [['entropy', 'Every choice splits the world in two.'], ['dither', 'That\'s what I\'m worried about.']], null, [['entropy', 'In every other world, that worked.'], ['dither', 'I hope they\'re pleased.']], null);
  pair('dither', 'doodle', [['doodle', 'You\'re drawn funny!'], ['dither', 'They did it one at a time. I think they lost count.']], null, [['doodle', 'I\'ve got an anvil if you need one!'], ['dither', 'No, that\'d be four. I can\'t do four.']], null);
  pair('dither', 'obelus', [['obelus', 'You\'ve left all three in. One generally picks.'], ['dither', 'I know. I know.']], null, [['obelus', 'Which of these did you mean?'], ['dither', 'Can you leave a note?']], { obelus: 'focused' });
  pair('dither', 'flaris', [['flaris', 'Just DO something!'], ['dither', 'I\'m doing it! This is me doing it!']], null, [['flaris', 'Did you set fire to YOURSELF?'], ['dither', 'It was pointing the wrong way. One of us was.']], null);
  void T; void line; void cos;
})();
