/* Stick Legends — Ringo champion ending: "Never Drop One" (a trophy in the air, a round tent, and one good catch) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'ringo'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, RG = SL.RingoKit, TAU = Math.PI * 2;
  const OLIVE = '#7d8b23', CREAM = '#f4ead2', BRONZE = '#f0be54';
  const KID = C.civ({ rim: '#c95a9a', width: 4.2 });
  const TOSS = P(-0.05, -0.3, 2.9, 0.1, 0.3, 0.4, 0.2, -0.1, -0.2, -0.1);
  const LOOK = P(0.0, -0.45, 1.3, 1.2, 0.3, 0.4, 0.2, -0.1, -0.2, -0.1);
  const SAG = P(0.35, 0.45, 0.2, 0.2, -0.2, 0.2, 0.25, -0.2, -0.25, -0.15);
  const CHEER = P(-0.05, -0.25, 2.7, 0.4, 2.6, 0.5, 0.2, -0.1, -0.2, -0.1);
  const CLAP_A = P(0.05, -0.1, 1.5, 0.9, 1.2, 1.3, 0.42, -0.5, -0.36, -0.3);
  const CLAP_B = P(0.05, -0.1, 1.2, 1.4, 1.0, 1.7, 0.42, -0.5, -0.36, -0.3);

  function plane(ctx, y) {
    ctx.fillStyle = '#f7f5f0';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  function trophy(ctx, x, y, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-13, -14); ctx.lineTo(13, -14); ctx.quadraticCurveTo(12, 4, 0, 6); ctx.quadraticCurveTo(-12, 4, -13, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-14, -6, 5, Math.PI * 0.5, Math.PI * 1.5); ctx.moveTo(14, -11); ctx.arc(14, -6, 5, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.fillRect(-2.5, 5, 5, 7); ctx.strokeRect(-2.5, 5, 5, 7);
    ctx.fillRect(-9, 12, 18, 5); ctx.strokeRect(-9, 12, 18, 5);
    ctx.restore();
  }
  function moneyBag(ctx, x, y, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#d9bf86'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-5, -11); ctx.quadraticCurveTo(-17, 2, -12, 12); ctx.lineTo(12, 12); ctx.quadraticCurveTo(17, 2, 5, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-7, -15); ctx.lineTo(0, -10); ctx.lineTo(7, -15); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 3);
    ctx.restore();
  }
  /** a circle of throws: up from the front hand, over, down into the back hand, then a quick low pass */
  function circle(J, ph, H) {
    const cx = (J.hF.x + J.hB.x) / 2, w = 40 * J.s * J.facing;
    const A = { x: cx + w, y: J.hF.y }, B = { x: cx - w, y: J.hB.y };
    if (ph < 0.75) {
      const u = ph / 0.75;
      return { x: U.lerp(A.x, B.x, u), y: U.lerp(A.y, B.y, u) - 10 - 4 * H * u * (1 - u) };
    }
    const u = (ph - 0.75) / 0.25;
    return { x: U.lerp(B.x, A.x, u), y: U.lerp(B.y, A.y, u) - 8 };
  }
  /** a big round top, striped olive and cream */
  function tent(ctx, x, y, t) {
    const w = 560, h = 170, rh = 230;
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? OLIVE : CREAM;
      ctx.fillRect(x - w / 2 + (i * w) / 8, y - h, w / 8 + 1, h);
    }
    ctx.strokeRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = '#2a2a1c';
    ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.lineTo(x - 40, y - 120); ctx.quadraticCurveTo(x, y - 140, x + 40, y - 120); ctx.lineTo(x + 50, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a0 = Math.PI + (i / 8) * Math.PI, a1 = Math.PI + ((i + 1) / 8) * Math.PI;
      ctx.fillStyle = i % 2 ? CREAM : OLIVE;
      ctx.beginPath(); ctx.moveTo(x, y - h - rh);
      ctx.lineTo(x + Math.cos(a0) * (w / 2 + 20), y - h + Math.sin(a0) * 10);
      ctx.lineTo(x + Math.cos(a1) * (w / 2 + 20), y - h + Math.sin(a1) * 10);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // the scalloped trim
    ctx.fillStyle = BRONZE;
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 20, y - h);
    for (let i = 0; i < 12; i++) { const x0 = x - w / 2 - 20 + (i * (w + 40)) / 12; ctx.quadraticCurveTo(x0 + (w + 40) / 24, y - h + 30, x0 + (w + 40) / 12, y - h); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the pole and the flag: a ring on it, of course
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - h - rh); ctx.lineTo(x, y - h - rh - 60); ctx.stroke();
    ctx.fillStyle = OLIVE;
    ctx.beginPath(); ctx.moveTo(x, y - h - rh - 60); ctx.quadraticCurveTo(x + 30, y - h - rh - 60 + Math.sin(t * 5) * 6, x + 60, y - h - rh - 50); ctx.lineTo(x, y - h - rh - 36); ctx.closePath(); ctx.fill(); ctx.stroke();
    RG.drawRing(ctx, x + 26, y - h - rh - 50, 7, t, 'hoop');
    // bunting out to the pegs
    for (const s of [-1, 1]) {
      const x0 = x, y0 = y - h - rh + 40, x1 = x + s * 620, y1 = y;
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 60, x1, y1); ctx.stroke();
      for (let i = 1; i < 12; i++) {
        const u = i / 12, bx = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * ((x0 + x1) / 2) + u * u * x1, by = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * ((y0 + y1) / 2 + 60) + u * u * y1;
        ctx.fillStyle = ['#d8344f', BRONZE, '#4ab0d8', OLIVE][i % 4];
        ctx.beginPath(); ctx.moveTo(bx - 8, by); ctx.lineTo(bx + 8, by); ctx.lineTo(bx, by + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
  }
  /** the kid's practice toss: up, and then (mostly) down onto the floor */
  function practise(S, t, dt, catchIt) {
    const J = S.k.J;
    if (!S.r) S.r = { st: 'hold', t: 0, x: 0, y: 0, vx: 0, vy: 0, rot: 0, n: catchIt ? 11 : 6 };
    const r = S.r;
    r.t += dt;
    if (r.st === 'hold') {
      r.x = J.hF.x; r.y = J.hF.y - 10; r.rot = 0;
      if (r.t > (catchIt ? 1.0 : 0.3)) { r.st = 'up'; r.t = 0; r.vx = catchIt ? 0 : -60 - r.n * 4; r.vy = catchIt ? -900 : -560; Au().play('whoosh', 0.3); }
    } else if (r.st === 'up') {
      r.vy += 1500 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.rot += dt * 9;
      if (catchIt && r.vy > 0 && r.y >= J.hF.y - 12) {
        r.st = 'caught'; r.t = 0; RG.glint(r.x, r.y, 30); RG.sparks(r.x, r.y, 10); Au().play('ching', 1.1);
      } else if (r.y > 596) {
        r.y = 596; r.vy *= -0.35; r.vx = -140; r.st = 'roll'; r.t = 0; r.n++; Au().play('clack', 0.5);
      }
    } else if (r.st === 'roll') {
      r.vy += 1500 * dt; r.x += r.vx * dt; r.y = Math.min(596, r.y + r.vy * dt); r.rot -= dt * 8; r.vx *= Math.pow(0.2, dt);
      if (r.t > 0.5) { r.st = 'hold'; r.t = 0; }
    } else { r.x = J.hF.x; r.y = J.hF.y - 10; }
    return r;
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'RINGO won the tournament, then juggled the trophy, the prize money and both chakram all the way through the speech.',
      init(S) { S.f = new C.Actor(D, 1.8).at(640, 600, 1).snap(K.jugF); S.f.p.fx.rings = false; S.f.p.fx.giant = 0; },
      update(S, t, dt) {
        if (t > 0.2 && !S.c) { S.c = true; Au().play('cheer', 0.7); }
        const k = Math.floor(t * 6.4);
        S.f.pose(k % 2 ? K.jugF : K.jugB, 14);
        if (k !== S.k) { S.k = k; Au().play('whoosh', 0.15); }
        if (t > 0.4 && Math.random() < dt * 10) FX.add({ type: 'petal', x: U.rand(200, 1080), y: -10, vx: U.rand(-30, 30), vy: U.rand(80, 140), life: 5, size: 6, rot: Math.random() * 6, vr: U.rand(-6, 6), color: U.pick(['255,90,90', '240,190,84', '150,166,40', '255,255,255']), add: false, layer: 1 });
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600);
        S.f.draw(ctx);
        const J = S.f.J;
        for (let i = 0; i < 4; i++) {
          const ph = (t * 1.6 + i / 4) % 1, p = circle(J, ph, 260), a = t * 7 + i;
          if (i === 0) trophy(ctx, p.x, p.y, a * 0.6);
          else if (i === 2) moneyBag(ctx, p.x, p.y, -a * 0.5);
          else RG.drawRing(ctx, p.x, p.y, 15 * 1.8, a * (i === 1 ? 1 : -1), 'chakram');
        }
        C.fx(ctx);
      },
    },
    {
      dur: 6,
      cap: 'He spent the prize money on a circus tent. It was round. Naturally.',
      init(S) { S.f = new C.Actor(D, 1.5).at(640, 600, 1).snap(K.spread); },
      update(S, t, dt) { S.f.breathe(K.spread, t, 1.2); S.f.update(dt); },
      draw(ctx, S, t) {
        ctx.fillStyle = '#e9eef2'; ctx.fillRect(0, 0, 1280, 720);
        ctx.fillStyle = '#d8d2b8'; ctx.fillRect(0, 600, 1280, 120);
        tent(ctx, 640, 600, t);
        ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        S.f.draw(ctx);
      },
    },
    {
      dur: 7,
      cap: 'On opening night a girl asked if she could learn. Ringo handed her one ring. She dropped it eleven times.',
      init(S) {
        S.f = new C.Actor(D, 1.6).at(420, 600, 1).snap(K.jugF); S.f.p.fx.rings = false;
        S.k = new C.Actor(KID, 1.2).at(820, 600, -1).snap(SL.POSES.stand);
      },
      update(S, t, dt) {
        const k = Math.floor(t * 5);
        S.f.pose(k % 2 ? K.jugF : K.jugB, 14);
        const r = practise(S, t, dt, false);
        S.k.pose(r.st === 'up' && r.vy < 0 ? TOSS : r.st === 'up' ? LOOK : r.st === 'roll' ? SAG : SL.POSES.stand, 12);
        S.f.update(dt); S.k.update(dt);
      },
      draw(ctx, S, t) {
        plane(ctx, 600);
        S.f.draw(ctx);
        const J = S.f.J;
        for (let i = 0; i < 3; i++) { const p = circle(J, (t * 1.3 + i / 3) % 1, 180); RG.drawRing(ctx, p.x, p.y, 24, t * 6 + i, 'chakram'); }
        S.k.draw(ctx);
        if (S.r) RG.drawRing(ctx, S.r.x, S.r.y, 16, S.r.rot, 'hoop');
        ctx.fillStyle = INK; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
        if (S.r && S.r.n) ctx.fillText('×' + Math.min(11, S.r.n), 940, 450);
        C.fx(ctx);
      },
    },
    {
      dur: 7,
      cap: 'On the twelfth try, she caught it. He told her it was the best catch he had ever seen. He meant it.',
      init(S) {
        S.f = new C.Actor(D, 1.6).at(480, 600, 1).snap(K.idle);
        S.k = new C.Actor(KID, 1.2).at(760, 600, -1).snap(SL.POSES.stand);
      },
      update(S, t, dt) {
        const r = practise(S, t, dt, true);
        const caught = r.st === 'caught';
        if (caught && !S.c) { S.c = true; S.ct = t; Au().play('cheer', 0.9); C.confetti(300, 1000, 0, 60); }
        S.k.pose(caught ? CHEER : r.st === 'up' && r.vy < 0 ? TOSS : r.st === 'up' ? LOOK : SL.POSES.stand, 12);
        if (caught) {
          const cl = Math.floor((t - S.ct) * 7);
          if (cl !== S.cl && t - S.ct < 2.2) { S.cl = cl; if (cl % 2) Au().play('clack', 0.35); }
          S.f.pose(t - S.ct < 2.2 ? (cl % 2 ? CLAP_B : CLAP_A) : K.victory, 16);
        } else S.f.pose(r.st === 'up' ? LOOK : K.idle, 8);
        S.f.update(dt); S.k.update(dt);
      },
      draw(ctx, S) {
        plane(ctx, 600);
        S.f.draw(ctx);
        S.k.draw(ctx);
        if (S.r) RG.drawRing(ctx, S.r.x, S.r.y, 16, S.r.rot, 'hoop');
        C.fx(ctx);
      },
    },
  ];

  D.ending = { id: 'ringo', title: 'Never Drop One', def: D, music: 'ending', shots };
})();
