/* Stick Legends — BRINGER champion ending: "It Rained" (he stands in blood; the ones who lost fall crying, and he swings) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'bringer'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, TAU = Math.PI * 2;
  const GY = 572; // the ground line (high, so the pool shows above the captions)
  const BLOOD = '178,16,34', BLOOD_D = '104,8,20', BONE = '#ece6d6';

  // ---------------- the sky and the pool ----------------
  function sky(ctx, t, k) {
    const g = ctx.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, '#050304');
    g.addColorStop(0.6, '#120709');
    g.addColorStop(1, '#2c0b10');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, GY);
    // a low red moon, half sunk
    ctx.fillStyle = 'rgba(150,26,34,' + (0.3 + 0.2 * (k || 0)) + ')';
    ctx.beginPath(); ctx.arc(1010, GY - 40, 120, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,90,90,0.12)';
    ctx.beginPath(); ctx.arc(1010, GY - 40, 150, Math.PI, 0); ctx.fill();
    // the cloud the losers fall out of
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    for (let i = 0; i < 9; i++) {
      const x = ((i * 173 + t * 14) % 1500) - 110, y = 30 + ((i * 37) % 50);
      ctx.beginPath(); ctx.ellipse(x, y, 190, 46, 0, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#0a0607';
    ctx.fillRect(0, GY, 1280, 720 - GY);
    ctx.fillStyle = INK;
    ctx.fillRect(0, GY - 2, 1280, 4);
  }
  /** the pool: one flat red sheet that grows with every one he breaks, rippling out from his feet */
  function pool(ctx, S, t) {
    const rx = S.pool, ry = Math.max(14, Math.min(48, rx * 0.12));
    ctx.save();
    ctx.fillStyle = 'rgb(' + BLOOD_D + ')';
    ctx.beginPath(); ctx.ellipse(S.px, GY + 12, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgb(' + BLOOD + ')';
    ctx.beginPath(); ctx.ellipse(S.px, GY + 10, rx * 0.93, ry * 0.8, 0, 0, TAU); ctx.fill();
    for (const s of S.splats) {
      ctx.fillStyle = 'rgb(' + (s.d ? BLOOD_D : BLOOD) + ')';
      ctx.beginPath(); ctx.ellipse(s.x, GY + 4 + s.dy, s.r, s.r * 0.12, 0, 0, TAU); ctx.fill();
    }
    // the sheen and the rings
    ctx.strokeStyle = 'rgba(255,120,120,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(S.px - rx * 0.25, GY + 2, rx * 0.4, ry * 0.25, 0, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const k = ((t * 0.45 + i / 3) % 1), r = 30 + k * Math.min(rx, 420);
      ctx.globalAlpha = (1 - k) * 0.5;
      ctx.beginPath(); ctx.ellipse(S.px, GY + 4, r, r * 0.08, 0, 0, TAU); ctx.stroke();
    }
    for (const r of S.rips) {
      if (r.t < 0) continue;
      ctx.globalAlpha = Math.max(0, 1 - r.t / 0.9) * 0.7;
      ctx.beginPath(); ctx.ellipse(r.x, GY + 4, 10 + r.t * 160, (10 + r.t * 160) * 0.08, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------------- the ones who fall ----------------
  // they fall the way people fall: arms up, legs kicking, nothing to hold
  const FALL1 = P(-0.15, -0.55, 2.7, 1.1, 2.35, 1.6, 0.9, -1.3, -0.25, -0.7);
  const FALL2 = P(0.15, -0.35, 2.2, 1.9, 2.8, 0.9, 0.35, -0.5, 0.7, -1.4);
  /** a crying face, drawn on a plain head: screwed-shut eyes, a wailing mouth and tears streaming up */
  const CRY = {
    hair(ctx, pup, J, alpha) {
      const s = J.s, t = pup.t || 0;
      ctx.save();
      ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4 * s;
      // eyes squeezed shut (^ ^ turned upside down: sobbing)
      for (const ex of [2.2, 6.6]) {
        ctx.beginPath(); ctx.moveTo((ex - 1.8) * s, 3.6 * s); ctx.lineTo(ex * s, 2.4 * s); ctx.lineTo((ex + 1.8) * s, 3.6 * s); ctx.stroke();
      }
      // brows up in the middle
      ctx.lineWidth = 1.1 * s;
      ctx.beginPath(); ctx.moveTo(0.8 * s, 5.8 * s); ctx.lineTo(3.4 * s, 6.8 * s); ctx.moveTo(5.4 * s, 6.8 * s); ctx.lineTo(8 * s, 5.8 * s); ctx.stroke();
      // the mouth, wide open
      const m = 1 + 0.25 * Math.sin(t * 17);
      ctx.fillStyle = '#3a0c10';
      ctx.beginPath(); ctx.ellipse(4.6 * s, -3.6 * s, 2.3 * s, 1.9 * s * m, 0, 0, TAU); ctx.fill();
      // tears: falling this fast they stream up off the face
      ctx.strokeStyle = 'rgba(70,150,235,0.95)';
      ctx.lineWidth = 1.5 * s;
      for (const ex of [2.2, 6.6]) {
        ctx.beginPath();
        ctx.moveTo(ex * s, 2.2 * s);
        for (let i = 1; i <= 6; i++) ctx.lineTo((ex + Math.sin(t * 22 + i + ex) * 0.9) * s, (2.2 + i * 3.4) * s);
        ctx.stroke();
      }
      ctx.restore();
    },
  };
  const RIMS = ['#efe8dc', '#f6f1e8', '#e2dbd0', '#fbf6ee', '#e9e2d6'];
  function faller(S, x, side, vy) {
    const rim = RIMS[(Math.random() * RIMS.length) | 0];
    const def = C.civ({ rim, color: rim, colorBack: '#bdb5a8', decor: CRY });
    const sc = U.rand(1.35, 1.55), a = new C.Actor(def, sc).at(x, -60, -side, false).snap(FALL1);
    S.fall.push({ a, s: sc, x, y: -60, vy: vy || 120, side, rot: U.rand(-0.4, 0.4), vr: U.rand(-1.5, 1.5), ph: Math.random() * 6, t: 0, dead: false, cry: 0 });
  }
  function updFallers(S, dt) {
    for (const F of S.fall) {
      if (F.dead) continue;
      F.t += dt;
      F.vy += 1100 * dt;
      F.y += F.vy * dt;
      F.rot += F.vr * dt;
      const tmp = F.a.tmp2 || (F.a.tmp2 = new Array(SL.NP).fill(0));
      SL.copyPose(tmp, Math.sin(F.t * 9 + F.ph) > 0 ? FALL1 : FALL2);
      tmp[10] = F.rot;
      F.a.pose(tmp, 14);
      F.a.at(F.x, F.y, -F.side, false);
      F.a.p.resetRoot = false;
      F.a.update(dt);
      // a tear or two shaken loose
      F.cry -= dt;
      if (F.cry <= 0) {
        F.cry = 0.05;
        const h = F.a.J.head;
        FX.add({ type: 'ember', x: h.x + U.rand(-4, 4), y: h.y, vx: U.rand(-40, 40), vy: F.vy * 0.45, life: 0.45, size: U.rand(1.8, 3), color: '150,205,255', add: false, layer: 0 });
      }
    }
  }
  /** one of them bursts: everything they had, all over the ground and all over him */
  function burst(S, x, y, dir, big) {
    const n = big ? 110 : 80;
    const prev = FX.tint; FX.tint = null;
    for (let i = 0; i < n; i++) {
      const an = (dir === 0 ? -Math.PI / 2 : dir > 0 ? -0.2 : Math.PI + 0.2) + U.rand(-1.6, 1.6), sp = U.rand(160, 820);
      FX.add({ type: 'ember', x: x + U.rand(-8, 8), y: y + U.rand(-10, 10), vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 160, ay: 1500, drag: 0.5, life: U.rand(0.8, 1.6), size: U.rand(3, 10), color: Math.random() < 0.25 ? BLOOD_D : Math.random() < 0.3 ? '232,38,52' : BLOOD, add: false, floor: GY + U.rand(2, 16) });
    }
    // what's left of them: pale bits of stick, spinning off
    for (let i = 0; i < 5; i++) {
      const an = -Math.PI / 2 + U.rand(-1.4, 1.4), sp = U.rand(300, 700);
      FX.add({ type: 'shard', x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, ay: 1700, drag: 0.4, life: U.rand(1.0, 1.5), size: U.rand(7, 12), rot: Math.random() * TAU, vr: U.rand(-18, 18), fill: '#e9e2d6', edge: '#6b0a14', add: false, floor: GY + 6 });
    }
    for (let i = 0; i < 10; i++) {
      const an = Math.random() * TAU, sp = U.rand(200, 560);
      FX.add({ type: 'glow', x, y, vx: Math.cos(an) * sp * 0.3, vy: Math.sin(an) * sp * 0.3, life: 0.5, size: U.rand(30, 60), size1: 90, color: BLOOD_D, add: false, alpha: 0.5 });
    }
    for (let i = 0; i < 6; i++) {
      const an = Math.random() * TAU, sp = U.rand(150, 520);
      FX.add({ type: 'shard', x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 220, ay: 1600, drag: 0.8, life: U.rand(0.8, 1.3), size: U.rand(3, 6), rot: Math.random() * TAU, vr: U.rand(-14, 14), fill: BONE, edge: '#7d7462', add: false, floor: GY + 4 });
    }
    FX.ring(x, y, { r0: 10, r1: big ? 130 : 95, life: 0.24, color: BLOOD, w: 6 });
    FX.ring(x, y, { r0: 6, r1: 60, life: 0.16, color: '120,160,255', w: 3 });
    FX.tint = prev;
    for (let i = 0; i < 5; i++) S.splats.push({ x: x + U.rand(-140, 140), r: U.rand(14, 46), dy: U.rand(-2, 8), d: Math.random() < 0.4 });
    S.rips.push({ x: x + U.rand(-40, 40), t: 0 });
    S.poolTo += big ? 60 : 38;
    S.shake = Math.max(S.shake, big ? 16 : 11);
    S.flash = big ? 0.5 : 0.3;
    Au().play('crunch');
    Au().play('splat');
    if (big) Au().play('boom');
  }

  // ---------------- him: he doesn't move his feet, he just turns and swings ----------------
  const STRIKES = [K.jab, K.cross, K.hook, K.jab, K.cross];
  function bringerUpdate(S, t, dt, reach) {
    const B = S.b;
    let soon = null, soonT = 9;
    for (const F of S.fall) {
      if (F.dead) continue;
      // he hits them at chest height
      const left = (GY - 130 * (B.p.scale / 1.7)) - (F.y - 52 * F.s), tt = left > 0 ? left / Math.max(60, F.vy) : 0;
      if (left <= 0) {
        F.dead = true;
        const up = Math.abs(F.x - S.px) < 60;
        B.f = F.side;
        B.pose(up ? K.upper : STRIKES[S.n % STRIKES.length], 40);
        S.swingT = 0.32;
        S.n++;
        const hx = F.a.J.hip.x, hy = F.a.J.hip.y - 10;
        burst(S, hx, hy, up ? 0 : F.side, S.n % 5 === 0);
        // the knuckles light up cobalt as they land
        FX.add({ type: 'glow', x: hx - F.side * 20, y: hy, life: 0.22, size: 60, size1: 8, color: '90,140,255' });
        continue;
      }
      if (tt < soonT) { soonT = tt; soon = F; }
    }
    S.swingT -= dt;
    if (S.swingT <= 0) {
      if (soon && soonT < 0.22) { B.f = soon.side; B.pose(Math.abs(soon.x - S.px) < 60 ? K.upperW : K.cock, 26); }
      else B.breathe(reach ? K.idle : K.bowHead, t, 0.6);
    }
    B.update(dt);
  }
  function shotState(S, scale) {
    S.px = 640;
    S.b = new C.Actor(D, scale).at(S.px, GY, 1).snap(K.idle);
    S.b.update(0);
    S.fall = []; S.splats = []; S.rips = [];
    S.n = 0; S.shake = 0; S.flash = 0; S.swingT = 0;
  }
  function commonUpdate(S, dt) {
    S.pool = U.damp ? U.damp(S.pool, S.poolTo, 3, dt) : S.pool + (S.poolTo - S.pool) * Math.min(1, dt * 3);
    S.shake = Math.max(0, S.shake - dt * 40);
    S.flash = Math.max(0, S.flash - dt * 2.5);
    for (const r of S.rips) r.t += dt;
    S.rips = S.rips.filter((r) => r.t < 0.9);
    S.fall = S.fall.filter((F) => !F.dead && F.y < 900);
  }
  function scene(ctx, S, t, zoom) {
    ctx.save();
    if (S.shake) ctx.translate(U.rand(-S.shake, S.shake), U.rand(-S.shake, S.shake) * 0.6);
    sky(ctx, t, S.flash);
    if (zoom && zoom !== 1) { ctx.translate(S.px, GY - 80); ctx.scale(zoom, zoom); ctx.translate(-S.px, -(GY - 80)); }
    pool(ctx, S, t);
    // his reflection in it, upside down and dark
    ctx.save();
    ctx.translate(0, GY * 2 + 8);
    ctx.scale(1, -0.35);
    ctx.globalAlpha = 0.25;
    S.b.draw(ctx, { noDecor: true });
    ctx.restore();
    FX.draw(ctx, 0);
    for (const F of S.fall) F.a.draw(ctx);
    S.b.draw(ctx);
    FX.draw(ctx, 1);
    FX.drawOverlay(ctx);
    ctx.restore();
    if (S.flash > 0) C.wash(ctx, BLOOD, S.flash * 0.35);
    // a dark frame round the edges
    const v = ctx.createRadialGradient(640, 380, 260, 640, 380, 820);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.65)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, 1280, 720);
  }
  /** a red rain: thin streaks, heavier as the shot goes on */
  function rain(ctx, S, t, n) {
    ctx.strokeStyle = 'rgba(178,16,34,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sp = 700 + (i % 7) * 90, x = (i * 97.3 + t * 40) % 1300 - 10, y = ((i * 211 + t * sp) % 760) - 40;
      ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 22);
    }
    ctx.stroke();
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'BRINGER won the tournament. Nobody handed him the trophy. Nobody would come close enough to.',
      init(S) { shotState(S, 1.7); S.pool = S.poolTo = 230; },
      update(S, t, dt) {
        commonUpdate(S, dt);
        S.b.breathe(K.bowHead, t, 0.5);
        S.b.update(dt);
        // it drips off his fists
        if (Math.random() < dt * 5) {
          const h = Math.random() < 0.5 ? S.b.J.hF : S.b.J.hB;
          FX.add({ type: 'ember', x: h.x, y: h.y + 4, vy: 40, ay: 1400, life: 1.2, size: U.rand(2.5, 4), color: BLOOD, add: false, floor: GY + 4 });
          S.rips.push({ x: h.x, t: -0.3 });
        }
      },
      draw(ctx, S, t) { scene(ctx, S, t, 1); },
    },
    {
      dur: 9,
      cap: 'Then the sky opened, and it rained the ones who lost. Every fighter he ever beat, falling, crying, calling for someone to catch them.',
      init(S) {
        shotState(S, 1.7); S.pool = S.poolTo = 250;
        S.drop = [1.6, 2.7, 3.5, 4.4, 5.0, 5.9, 6.5, 7.2];
      },
      update(S, t, dt) {
        commonUpdate(S, dt);
        while (S.drop.length && t >= S.drop[0]) {
          S.drop.shift();
          const side = S.n % 2 ? -1 : 1, up = Math.random() < 0.2;
          faller(S, S.px + side * (up ? 30 : U.rand(85, 110)), side, U.rand(80, 200));
        }
        bringerUpdate(S, t, dt, t > 1.2);
        updFallers(S, dt);
      },
      draw(ctx, S, t) { scene(ctx, S, t, 1); },
    },
    {
      dur: 8,
      cap: 'He caught every one of them. Just not the way they hoped.',
      init(S) {
        shotState(S, 1.7); S.pool = S.poolTo = 520;
        S.drop = [];
        for (let i = 0; i < 16; i++) S.drop.push(0.4 + i * 0.42 - (i > 9 ? (i - 9) * 0.08 : 0));
        for (let i = 0; i < 30; i++) S.splats.push({ x: S.px + U.rand(-500, 500), r: U.rand(14, 46), dy: U.rand(-2, 8), d: Math.random() < 0.4 });
      },
      update(S, t, dt) {
        commonUpdate(S, dt);
        while (S.drop.length && t >= S.drop[0]) {
          S.drop.shift();
          const side = Math.random() < 0.5 ? -1 : 1, up = Math.random() < 0.25;
          faller(S, S.px + side * (up ? 30 : U.rand(85, 115)), side, U.rand(250, 420));
        }
        bringerUpdate(S, t, dt, true);
        updFallers(S, dt);
      },
      draw(ctx, S, t) {
        scene(ctx, S, t, 1.28 + Math.min(0.12, t * 0.02));
        rain(ctx, S, t, Math.floor(20 + t * 10));
      },
    },
    {
      dur: 7.5,
      cap: 'When the last of them came down, the red reached the horizon. He stood in the middle of it, fists still dripping, waiting for next year.',
      init(S) {
        shotState(S, 1.55); S.pool = S.poolTo = 1500;
        S.b.snap(K.idle);
        for (let i = 0; i < 60; i++) S.splats.push({ x: U.rand(-100, 1380), r: U.rand(20, 70), dy: U.rand(-2, 30), d: Math.random() < 0.5 });
      },
      update(S, t, dt) {
        commonUpdate(S, dt);
        S.b.breathe(t < 3.5 ? K.bowHead : K.victory, t, 0.5);
        if (t >= 3.5 && !S.up) { S.up = true; Au().play('heavy'); S.shake = 6; }
        S.b.update(dt);
        if (Math.random() < dt * 4) {
          const h = Math.random() < 0.5 ? S.b.J.hF : S.b.J.hB;
          FX.add({ type: 'ember', x: h.x, y: h.y + 4, vy: 40, ay: 1400, life: 1.2, size: U.rand(2.5, 4), color: BLOOD, add: false, floor: GY + 4 });
        }
        if (Math.random() < dt * 3) S.rips.push({ x: U.rand(100, 1180), t: 0 });
      },
      draw(ctx, S, t) {
        scene(ctx, S, t, 1);
        rain(ctx, S, t, Math.max(0, Math.floor(70 - t * 9)));
      },
    },
  ];

  D.ending = { id: 'bringer', title: 'It Rained', def: D, music: 'ending', shots };
})();
