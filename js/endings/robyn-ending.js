/* Stick Legends — Robyn champion ending: "Encore" (a stage, a missing arrow, a weathervane, and an apple) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine, P = SL.P;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'robyn'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, RK = SL.RobynKit, TAU = Math.PI * 2;
  const WINE = '214,72,120';
  const KID = C.civ({ rim: '#5a8ac9', width: 4.2 });
  const SIT = P(0.25, 0.3, 0.7, 0.9, 0.5, 1.1, 1.5, -1.6, 1.3, -1.5, 0, 0, 30);
  const SHADE = P(-0.06, -0.5, 0.35, 1.25, -0.5, 2.0, 0.42, -0.55, -0.36, -0.3);
  const FLINCH = P(-0.15, 0.3, 1.2, 2.2, 1.0, 2.3, 0.3, -0.3, -0.3, -0.2);
  const CHEER = P(-0.05, -0.25, 2.7, 0.4, 2.6, 0.5, 0.2, -0.1, -0.2, -0.1);

  function plane(ctx, y) {
    ctx.fillStyle = '#f7f5f0';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = INK;
    ctx.fillRect(0, y - 2, 1280, 4);
  }
  /** a little theatre: dark wings, drapes, boards */
  function stage(ctx, t) {
    ctx.fillStyle = '#2a2230';
    ctx.fillRect(0, 0, 1280, 720);
    C.spot(ctx, 640, -20, 0, 640, 250, '255,244,214', 0.55);
    ctx.fillStyle = '#e9dcc4';
    ctx.fillRect(0, 600, 1280, 120);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
    for (let y = 620; y < 720; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? 0 : 1280;
      ctx.fillStyle = 'rgb(' + WINE + ')'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 - s * 250, 0);
      ctx.quadraticCurveTo(x0 - s * 170, 300, x0 - s * (200 + Math.sin(t * 1.3) * 6), 600);
      ctx.lineTo(x0, 600); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 3;
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x0 - s * i * 55, 0); ctx.quadraticCurveTo(x0 - s * (i * 40 + 10), 300, x0 - s * i * 48, 600); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgb(' + WINE + ')'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1280, 0); ctx.lineTo(1280, 60);
    for (let x = 1280; x >= 0; x -= 80) ctx.quadraticCurveTo(x - 40, 100, x - 80, 60);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  /** a rose thrown from the stalls: a stem and a bud */
  function rose(ctx, r) {
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.a);
    ctx.strokeStyle = '#3f7a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 26); ctx.stroke();
    ctx.fillStyle = '#d8344f'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -3, 7, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** a target board on a wooden easel */
  function board(ctx, x, y, R) {
    ctx.lineCap = 'round';
    for (const [w, c] of [[9, INK], [5, RK.WOOD]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - R * 0.7, y + R * 1.6); ctx.lineTo(x - R * 0.2, y); ctx.moveTo(x + R * 0.7, y + R * 1.6); ctx.lineTo(x + R * 0.2, y); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) { ctx.fillStyle = RK.RINGS[i]; ctx.beginPath(); ctx.arc(x, y, R * (1 - i * 0.19), 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke();
  }
  function apple(ctx, x, y) {
    ctx.fillStyle = '#d8344f'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 2, y - 14); ctx.stroke();
    ctx.fillStyle = '#5fa04a'; ctx.beginPath(); ctx.ellipse(x + 6, y - 12, 5, 2.5, -0.4, 0, TAU); ctx.fill();
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'ROBYN won the tournament with an arrow fired over her shoulder, blindfolded. She took eleven bows. The crowd would have stayed for twelve.',
      init(S) { S.f = new C.Actor(D, 1.8).at(640, 600, 1).snap(K.idle); S.roses = []; S.n = -1; },
      update(S, t, dt) {
        if (t > 0.3 && !S.c) { S.c = true; Au().play('applause', 0.8); }
        const n = Math.floor((t - 0.4) / 0.95), ph = ((t - 0.4) % 0.95) / 0.95;
        if (t > 0.4 && n !== S.n) { S.n = n; S.f.f = n % 3 === 1 ? -1 : 1; }
        S.f.pose(t > 0.4 && ph < 0.55 ? K.curtsy : K.idle, 9);
        if (t > 0.6 && Math.random() < dt * 2.4) S.roses.push({ x: U.rand(380, 900), y: -20, vx: U.rand(-40, 40), vy: U.rand(160, 260), a: U.rand(0, 6), va: U.rand(-5, 5), done: false });
        for (const r of S.roses) {
          if (r.done) continue;
          r.vy += 500 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt;
          if (r.y > 592) { r.y = 592; r.done = true; r.a = Math.PI / 2 + U.rand(-0.3, 0.3); }
        }
        if (t > 0.5 && Math.random() < dt * 14) FX.add({ type: 'petal', x: U.rand(300, 980), y: -10, vx: U.rand(-30, 30), vy: U.rand(70, 130), life: 5, size: 5, rot: Math.random() * 6, vr: U.rand(-5, 5), color: U.pick([WINE, '216,52,79', '255,214,224']), add: false, layer: 1 });
        S.f.update(dt);
      },
      draw(ctx, S, t) { stage(ctx, t); for (const r of S.roses) rose(ctx, r); S.f.draw(ctx); C.fx(ctx); },
    },
    {
      dur: 6.5,
      cap: 'That night she counted her arrows. Forty-nine. She counted them again. She had brought fifty.',
      init(S) { S.f = new C.Actor(D, 1.7).at(470, 600, 1).snap(SIT); S.f.p.fx.quiver = false; S.k = 0; },
      update(S, t, dt) {
        const k = Math.min(49, Math.floor(t * 13));
        if (k !== S.k && k % 7 === 0) Au().play('tick', 0.3);
        S.k = k;
        if (t > 4.3 && !S.g) { S.g = true; Au().play('creak', 0.4); }
        const tmp = SL.copyPose(new Array(SL.NP).fill(0), SIT);
        tmp[1] = t > 4.3 ? 0.55 : 0.3 + Math.sin(t * 13) * 0.04;
        S.f.pose(tmp, 8);
        S.f.update(dt);
      },
      draw(ctx, S) {
        plane(ctx, 600);
        // the empty quiver, tipped over
        ctx.save(); ctx.translate(360, 588); ctx.rotate(-1.35); RK.quiverShape(ctx, 1.5); ctx.restore();
        // forty-nine of them, stood in rows in the floor
        for (let i = 0; i < S.k; i++) {
          const x = 600 + (i % 10) * 28 + (Math.floor(i / 10) % 2) * 14, y = 600 - Math.floor(i / 10) * 0.01;
          RK.drawArrow(ctx, x, y + 3, Math.PI / 2 + Math.sin(i * 7.3) * 0.08, 1, 'shaft', true);
        }
        // and the gap where the fiftieth goes
        if (S.k >= 49) {
          ctx.strokeStyle = 'rgba(42,31,38,0.45)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(600 + 9 * 28 + 14, 598); ctx.lineTo(600 + 9 * 28 + 14, 530); ctx.stroke(); ctx.setLineDash([]);
        }
        S.f.draw(ctx);
      },
    },
    {
      dur: 6.5,
      cap: 'She found the last one the next morning, three towns over, straight through a weathervane. Nobody has ever worked out how.',
      init(S) { S.f = new C.Actor(D, 1.6).at(420, 600, 1).snap(SHADE); },
      update(S, t, dt) { S.f.breathe(SHADE, t, 1); S.f.update(dt); },
      draw(ctx, S, t) {
        ctx.fillStyle = '#d8e8f2'; ctx.fillRect(0, 0, 1280, 720);
        ctx.fillStyle = '#ffffff';
        for (const [x, y, r] of [[200, 120, 40], [250, 110, 52], [300, 124, 36], [980, 90, 34], [1030, 80, 46]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#cfd8b8'; ctx.fillRect(0, 600, 1280, 120);
        C.house(ctx, 860, 600, 300, 200, '#efe6d6', '#8a4a3a', '255,220,150', 0);
        ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        // the weathervane, stuck mid-swing; the arrow through it doesn't move at all
        const vx = 860;
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(vx, 290); ctx.lineTo(vx, 190); ctx.stroke();
        ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(vx - 26, 250); ctx.lineTo(vx + 26, 250); ctx.moveTo(vx, 238); ctx.lineTo(vx, 262); ctx.stroke();
        ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = INK; ctx.textAlign = 'center';
        ctx.fillText('N', vx, 232); ctx.fillText('E', vx + 34, 255); ctx.fillText('W', vx - 34, 255); ctx.fillText('S', vx, 276);
        const wob = Math.sin(t * 2) * 0.03;
        ctx.save(); ctx.translate(vx, 200); ctx.rotate(wob);
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(-30, -14); ctx.lineTo(-30, 14); ctx.closePath(); ctx.fill();
        ctx.fillRect(-32, -2.5, 70, 5);
        ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(48, -16); ctx.lineTo(48, 16); ctx.closePath(); ctx.fill();
        ctx.restore();
        RK.drawArrow(ctx, vx + Math.cos(0.3) * 34, 196 + Math.sin(0.3) * 34, 0.3, 1.2, 'plain', true);
        S.f.draw(ctx);
      },
    },
    {
      dur: 7,
      cap: 'Now she runs a travelling trick-shot show. The front row is free. Every apple sits on a volunteer\'s head. Nobody has ever been hit.',
      init(S) {
        S.f = new C.Actor(D, 1.6).at(300, 600, 1).snap(K.idle);
        S.k = new C.Actor(KID, 1.2).at(900, 600, -1).snap(SL.POSES.stand);
        S.ax = null; S.stuck = false;
      },
      update(S, t, dt) {
        const fx = S.f.p.fx;
        if (t < 1.2) { fx.draw = 0; fx.nock = null; S.f.pose(K.nock, 8); }
        else if (t < 2.4) {
          fx.nock = 'plain'; fx.draw = Math.min(1, (t - 1.2) / 0.8);
          S.f.pose(RK.bowPose(null, K.drawn, fx.draw, Math.PI / 2 - 0.05), 14);
          if (!S.cr) { S.cr = true; Au().play('creak', 0.5); }
        } else {
          if (!S.shot) {
            S.shot = true; fx.nock = null; fx.draw = 0;
            const J = S.f.J; S.ax = J.hF.x + 30; S.ay = J.hF.y;
            Au().play('twang', 0.9);
          }
          S.f.pose(t < 3.6 ? K.loose : K.curtsy, 8);
        }
        const H = S.k.J.head;
        if (!S.by && H.y > 200) S.by = H.y - 26;
        if (S.ax !== null && !S.stuck) {
          S.ax += 2400 * dt;
          S.ay = U.lerp(S.ay, S.by, Math.min(1, dt * 16));
          if (S.ax >= H.x - 4) S.apple = true;
          if (S.ax >= 1060) { S.ax = 1060; S.stuck = true; Au().play('thunk', 1); RK.splinters(1060, S.ay, 8); Au().play('cheer', 0.8); C.confetti(700, 1100, 0, 50); }
        }
        S.k.pose(S.stuck && t > 3.3 ? CHEER : S.shot && t < 3.3 ? FLINCH : SL.POSES.stand, 10);
        S.f.update(dt); S.k.update(dt);
      },
      draw(ctx, S) {
        plane(ctx, 600);
        board(ctx, 1084, S.by || 470, 56);
        S.k.draw(ctx);
        const H = S.k.J.head;
        if (!S.apple) apple(ctx, H.x, H.y - 26);
        if (S.ax !== null) {
          RK.drawArrow(ctx, S.ax, S.ay, 0, 1.3, 'plain', true);
          if (S.apple) apple(ctx, S.ax - 16, S.ay);
        }
        S.f.draw(ctx);
        C.fx(ctx);
      },
    },
  ];

  D.ending = { id: 'robyn', title: 'Encore', def: D, music: 'ending', shots };
})();
