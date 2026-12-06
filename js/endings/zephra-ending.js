/* Stick Legends — Zephra champion ending: "The Open Sky" (the windy cliffs of Highreach, and the biggest kite ever made) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'zephra'; });
  if (!D) return;
  const K = D.K, ZK = SL.ZephraKit, INK = SL.INK, TAU = Math.PI * 2, P = SL.P;
  const GREEN = ZK.GUST;
  const HOLD_UP = P(0.0, -0.2, 2.9, 0.1, 2.7, 0.2, 0.2, -0.1, -0.2, -0.1);
  const HANG = P(0.05, -0.2, 2.95, 0.05, 2.8, 0.1, 0.45, -0.7, -0.15, -0.5);
  const LEAN = P(-0.4, -0.15, 1.5, 0.15, 1.3, 0.25, 0.65, -0.2, -0.45, -0.35);
  const TIE = P(0.6, 0.35, 1.3, 0.7, 1.1, 0.8, 1.4, -1.9, 0.7, -1.7);
  const HIPS = P(-0.05, -0.15, -0.3, 2.4, -0.35, 2.5, 0.2, -0.1, -0.2, -0.1);
  const KID_HOLD = P(0.0, -0.25, 2.2, 0.3, 1.9, 0.4, 0.15, -0.1, -0.15, -0.1);
  const KID_HANG = P(0.0, -0.15, 2.95, 0.05, 2.85, 0.1, 0.3, -0.5, -0.2, -0.4);
  const KID_COLS = ['#c96a5a', '#5a8ac9', '#d9a640', '#7a5ab0', '#4f9a6a'];

  function sky(ctx, top, bot, horizon) {
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, horizon + 4);
  }
  /** a soft flat cloud, drifting */
  function cloud(ctx, x, y, s, a) {
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 30 * s, 0, TAU); ctx.arc(x + 34 * s, y - 14 * s, 36 * s, 0, TAU); ctx.arc(x + 72 * s, y, 28 * s, 0, TAU);
    ctx.rect(x, y - 4 * s, 72 * s, 30 * s);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  /** a diamond kite with a bowed tail streaming off along tailAng. Returns the tail's end */
  function kite(ctx, x, y, s, rot, c1, c2, t, tailAng, tailStep, wave) {
    // the tail first, so the kite sits over it
    const n = 7, step = tailStep || 16 * s, pts = [];
    let px = x - Math.sin(rot) * 48 * s, py = y + Math.cos(rot) * 48 * s;
    pts.push([px, py]);
    for (let i = 1; i <= n; i++) {
      const w = Math.sin(t * 6 - i * 0.9) * (wave || 7 * s);
      px += Math.cos(tailAng) * step - Math.sin(tailAng) * w * 0.3; py += Math.sin(tailAng) * step + Math.cos(tailAng) * w * 0.3 + w * 0.4;
      pts.push([px, py]);
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    for (let i = 2; i <= n; i += 2) {
      const p = pts[i];
      ctx.fillStyle = i % 4 ? c1 : c2;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] - 6 * s, p[1] - 5 * s); ctx.lineTo(p[0] - 6 * s, p[1] + 5 * s); ctx.closePath();
      ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 6 * s, p[1] - 5 * s); ctx.lineTo(p[0] + 6 * s, p[1] + 5 * s); ctx.closePath();
      ctx.fill(); ctx.lineWidth = 1.4 * s; ctx.stroke();
    }
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    const T = [0, -40 * s], R = [30 * s, -10 * s], B = [0, 48 * s], L = [-30 * s, -10 * s];
    ctx.fillStyle = c1;
    ctx.beginPath(); ctx.moveTo(T[0], T[1]); ctx.lineTo(R[0], R[1]); ctx.lineTo(0, -10 * s); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(B[0], B[1]); ctx.lineTo(L[0], L[1]); ctx.lineTo(0, -10 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath(); ctx.moveTo(T[0], T[1]); ctx.lineTo(L[0], L[1]); ctx.lineTo(0, -10 * s); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(B[0], B[1]); ctx.lineTo(R[0], R[1]); ctx.lineTo(0, -10 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.moveTo(T[0], T[1]); ctx.lineTo(R[0], R[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(L[0], L[1]); ctx.closePath(); ctx.stroke();
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); ctx.moveTo(T[0], T[1]); ctx.lineTo(B[0], B[1]); ctx.moveTo(L[0], L[1]); ctx.lineTo(R[0], R[1]); ctx.stroke();
    ctx.restore();
    return pts[n];
  }
  /** a kite string, sagging a little */
  function string(ctx, x0, y0, x1, y1, sag) {
    ctx.strokeStyle = 'rgba(40,40,50,0.7)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + (sag || 30), x1, y1); ctx.stroke();
  }
  /** the cliffs: grass on top, rock face dropping to the sea on the right of edgeX */
  function cliff(ctx, edgeX, topY, rock, grass) {
    ctx.fillStyle = rock || '#8c8174';
    ctx.beginPath(); ctx.moveTo(-10, 730); ctx.lineTo(-10, topY); ctx.lineTo(edgeX, topY); ctx.lineTo(edgeX + 30, topY + 70); ctx.lineTo(edgeX + 10, topY + 150); ctx.lineTo(edgeX + 50, 730); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = grass || '#7cbf6a';
    ctx.beginPath(); ctx.moveTo(-10, topY - 6); ctx.lineTo(edgeX + 4, topY - 6); ctx.lineTo(edgeX + 10, topY + 12); ctx.lineTo(-10, topY + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  /** Highreach: a few white houses with steep roofs along the cliff top */
  function town(ctx, x, y, s, lit) {
    for (let i = 0; i < 5; i++) C.house(ctx, x + i * 64 * s, y - (i % 2) * 8 * s, 46 * s, 40 * s, '#f1ece2', ['#c45b4a', '#4f7fae', '#d9a640'][i % 3], '255,220,150', lit);
  }
  function blowAcross(dt, rate, y0, y1, rgb) {
    if (Math.random() < dt * rate) FX.add({ type: 'streak', x: -40, y: U.rand(y0, y1), vx: U.rand(700, 1100), vy: U.rand(-40, 40), life: 1.6, size: 1.6, len: U.rand(40, 80), color: rgb || '255,255,255', fill: true, add: false, alpha: 0.7, layer: 1 });
  }
  function leafAcross(dt, rate, y0, y1) {
    if (Math.random() < dt * rate) FX.add({ type: 'petal', x: -20, y: U.rand(y0, y1), vx: U.rand(260, 420), vy: U.rand(-40, 60), life: 5, size: U.rand(4, 6), rot: Math.random() * 6, vr: U.rand(-6, 6), color: Math.random() < 0.5 ? '120,190,90' : '232,196,80', add: false, layer: 1 });
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'ZEPHRA won the tournament. They tried to stand her on the podium for the ceremony. In the end it took two officials and a rope.',
      init(S) {
        S.z = new C.Actor(D, 1.3).at(640, 400, 1, false).snap(K.spread);
        const civ = C.civ({ rim: '#8a8f99' });
        S.a = new C.Actor(civ, 1.1).at(430, 560, 1).snap(LEAN);
        S.b = new C.Actor(civ, 1.1).at(850, 560, -1).snap(LEAN);
      },
      update(S, t, dt) {
        S.z.y = 392 + Math.sin(t * 2.2) * 10;
        S.z.x = 640 + Math.sin(t * 1.3) * 14;
        S.z.pose(t < 2.2 ? K.spread : K.victory, 5);
        if (t > 0.6 && !S.cf) { S.cf = true; Au().play('cheer', 0.8); Au().play('whoosh', 0.5); }
        // the officials dig their heels in
        const tug = Math.sin(t * 2.2);
        S.a.x = 430 + tug * 6; S.b.x = 850 - tug * 6;
        S.a.pose(LEAN, 6); S.b.pose(LEAN, 6);
        // confetti, blown sideways
        if (t > 0.6 && Math.random() < dt * 40) FX.add({ type: 'petal', x: U.rand(-60, 300), y: U.rand(-20, 300), vx: U.rand(300, 520), vy: U.rand(40, 120), life: 4, size: 6, rot: Math.random() * 6, vr: U.rand(-8, 8), color: ['255,90,90', '255,210,80', '120,200,255', GREEN][Math.floor(Math.random() * 4)], add: false, layer: 1 });
        blowAcross(dt, 8, 60, 520);
        S.z.update(dt); S.a.update(dt); S.b.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#9fd3f2', '#e9f5fb', 560);
        ctx.fillStyle = '#c9c2b4'; ctx.fillRect(0, 300, 1280, 260);
        for (let r = 0; r < 5; r++) for (let i = 0; i < 34; i++) {
          const x = i * 40 + (r % 2) * 20, y = 330 + r * 46 + Math.sin(t * 8 + i + r) * (t > 0.6 ? 4 : 1);
          ctx.fillStyle = ['#8a8f99', '#a2786a', '#6f8a7a', '#7a7294'][(i + r) % 4]; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = '#e6dfd0'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        // the podium she's meant to be standing on
        ctx.fillStyle = '#f4efe4'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.fillRect(570, 490, 140, 70); ctx.strokeRect(570, 490, 140, 70);
        ctx.fillStyle = INK; ctx.font = 'bold 44px "Bangers", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1', 640, 527);
        C.spot(ctx, 640, -40, 0, 640, 220, '255,250,235', 0.3);
        // the ropes, from the officials' hands to her ankles
        const J = S.z.J, A = S.a.J, B = S.b.J;
        string(ctx, (A.hF.x + A.hB.x) / 2, (A.hF.y + A.hB.y) / 2, J.fB.x, J.fB.y, 26);
        string(ctx, (B.hF.x + B.hB.x) / 2, (B.hF.y + B.hB.y) / 2, J.fF.x, J.fF.y, 26);
        S.a.draw(ctx); S.b.draw(ctx);
        S.z.draw(ctx);
        if (t > 2.2) C.heart(ctx, J.hF.x, J.hF.y - 20, 18, t, GREEN, 1);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'Highreach sits on cliffs so windy that children fly kites before they can walk. Zephra builds kites big enough to fly her. The wind has blown her off the edge a hundred times, and never once let her fall.',
      init(S) {
        S.kids = [0, 1, 2].map((i) => new C.Actor(C.civ({ rim: KID_COLS[i] }), 0.6).at(110 + i * 120, 470, 1).snap(KID_HOLD));
        S.z = new C.Actor(D, 0.95).at(520, 470, 1).snap(HOLD_UP);
        S.up = false; S.vx = 0; S.vy = 0;
      },
      update(S, t, dt) {
        S.kids.forEach((k, i) => { k.breathe(KID_HOLD, t + i, 0.6); k.update(dt); });
        blowAcross(dt, 10, 40, 460);
        leafAcross(dt, 3, 200, 460);
        if (t < 2.4) S.z.breathe(HOLD_UP, t, 0.5);
        else {
          // the gust: up and away, off the edge
          if (!S.up) { S.up = true; S.z.grounded = false; Au().play('whoosh', 0.9); ZK.gust(S.z.x, S.z.y - 120, 12, 0, 0.3, 900); ZK.leaves(S.z.x, S.z.y - 10, 8, 300); }
          S.vx = U.damp(S.vx, 105, 1.5, dt); S.vy = U.damp(S.vy, -55, 1.2, dt);
          S.z.x += S.vx * dt; S.z.y += S.vy * dt + Math.sin(t * 3) * 0.4;
          SL.copyPose(S.z.tmp, HANG); S.z.tmp[6] += Math.sin(t * 5) * 0.35; S.z.tmp[8] -= Math.sin(t * 5) * 0.35; S.z.p.set(S.z.tmp, 8);
          if (t > 3.6 && !S.laugh) { S.laugh = true; Au().play('chime', 0.5); }
        }
        S.z.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#7fc3ee', '#e4f4fb', 600);
        cloud(ctx, ((t * 30) % 1500) - 160, 120, 1.2); cloud(ctx, ((t * 22 + 700) % 1500) - 160, 220, 0.8);
        // the sea far below
        ctx.fillStyle = '#4f9fd8'; ctx.fillRect(0, 600, 1280, 120);
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
        for (let i = 0; i < 10; i++) { const x = ((i * 151 + t * 30) % 1400) - 60, y = 620 + (i * 31) % 90; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y - 4, x + 28, y); ctx.stroke(); }
        cliff(ctx, 600, 470);
        town(ctx, 10, 470, 0.7, 0.2);
        // the children's kites
        S.kids.forEach((k, i) => {
          const J = k.J, kx = k.x + 150 + i * 30 + Math.sin(t * 1.4 + i) * 20, ky = 170 + i * 40 + Math.sin(t * 2 + i * 2) * 14;
          string(ctx, J.hF.x, J.hF.y, kx, ky + 20, 40);
          kite(ctx, kx, ky, 0.6, 0.5 + Math.sin(t * 2 + i) * 0.12, ['#ff6a5a', '#ffd34e', '#6ab0ff'][i], '#ffffff', t + i, 0.5);
          k.draw(ctx);
        });
        // her kite, the big one, held over her head
        const J = S.z.J, hx = (J.hF.x + J.hB.x) / 2, hy = Math.min(J.hF.y, J.hB.y);
        kite(ctx, hx, hy - 52, 1.25, S.up ? 0.35 + Math.sin(t * 2) * 0.08 : 0.1, '#4fb487', '#fff4dc', t, S.up ? 2.6 : 1.9);
        S.z.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'She brought the Heart of Legends home and did the only sensible thing with it. She built the biggest kite Highreach had ever seen, and tied the Heart to the end of its tail.',
      init(S) { S.z = new C.Actor(D, 1.05).at(770, 540, 1).snap(TIE); S.tied = 0; S.hx = 830; S.hy = 500; },
      update(S, t, dt) {
        if (t < 3.2) { S.z.f = 1; SL.copyPose(S.z.tmp, TIE); S.z.tmp[2] += Math.sin(t * 9) * 0.15; S.z.tmp[4] -= Math.sin(t * 9) * 0.15; S.z.p.set(S.z.tmp, 12); }
        else if (t < 3.9) { if (!S.done) { S.done = true; Au().play('bell', 0.7); FX.ring(820, 470, { r0: 6, r1: 90, life: 0.5, color: GREEN, w: 3, add: false }); } S.z.pose(K.idle, 6); }
        else { S.z.f = -1; S.z.x = U.damp(S.z.x, 960, 2, dt); S.z.breathe(HIPS, t, 0.4); }
        S.tied = t > 3.2 ? 1 : 0;
        if (Math.random() < dt * 3) FX.add({ type: 'mote', x: U.rand(0, 1280), y: U.rand(80, 520), vx: U.rand(-10, 10), vy: -U.rand(4, 14), life: 3, size: 2, color: '255,240,170', add: true, layer: 1 });
        S.z.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#2c3e66', '#e9a77a', 540);
        ctx.fillStyle = '#ffe1a0'; ctx.beginPath(); ctx.arc(1080, 520, 60, 0, TAU); ctx.fill();
        cloud(ctx, 160, 140, 0.9, 0.5); cloud(ctx, 860, 90, 0.7, 0.4);
        // the workshop yard: a big wooden frame and the kite propped against it
        ctx.fillStyle = '#6c7d55'; ctx.fillRect(0, 540, 1280, 180); ctx.fillStyle = INK; ctx.fillRect(0, 538, 1280, 4);
        ctx.strokeStyle = '#6b5240'; ctx.lineWidth = 10; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(250, 540); ctx.lineTo(330, 90); ctx.moveTo(560, 540); ctx.lineTo(450, 90); ctx.stroke();
        // the tail runs out along the ground to where she's tying the Heart on
        const end = kite(ctx, 390, 270, 4.2, 0.0, '#4fb487', '#fff4dc', t * 0.3, 0.06, 62, 6);
        const hx = end[0], hy = end[1];
        C.lantern(ctx, 1170, 470, 1.2, t, 3);
        S.z.draw(ctx);
        C.heart(ctx, S.tied ? hx : (S.z.J.hF.x + S.z.J.hB.x) / 2, S.tied ? hy : (S.z.J.hF.y + S.z.J.hB.y) / 2 - 6, 16, t, GREEN, 1);
        if (S.tied) C.bloom(ctx, hx, hy, 70, GREEN, 0.5);
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'Now it hangs over the cliffs day and night, glowing green, and the wind over Highreach never once drops. The kites never come down.',
      init(S) {
        S.z = new C.Actor(D, 0.9).at(300, 500, 1).snap(LEAN);
        S.kids = [0, 1, 2, 3].map((i) => new C.Actor(C.civ({ rim: KID_COLS[i + 1] }), 0.55).at(470 + i * 95, 500, 1).snap(KID_HOLD));
        S.ky = 520;
      },
      update(S, t, dt) {
        S.ky = U.damp(S.ky, 150, 0.7, dt);
        SL.copyPose(S.z.tmp, LEAN); S.z.tmp[0] -= 0.08 * Math.sin(t * 2); S.z.p.set(S.z.tmp, 6);
        S.kids.forEach((k, i) => { k.breathe(KID_HOLD, t + i, 0.6); k.update(dt); });
        if (t > 0.3 && !S.lift) { S.lift = true; Au().play('whoosh', 0.8); }
        if (t > 3 && !S.glow) { S.glow = true; Au().play('chime', 0.7); }
        blowAcross(dt, 14, 30, 480, GREEN);
        leafAcross(dt, 4, 100, 470);
        S.z.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#8fd0f4', '#f1fafc', 520);
        cloud(ctx, ((t * 40) % 1500) - 160, 90, 1.0); cloud(ctx, ((t * 26 + 800) % 1500) - 160, 260, 0.7);
        ctx.fillStyle = '#4f9fd8'; ctx.fillRect(0, 520, 1280, 200);
        cliff(ctx, 1000, 500);
        town(ctx, 30, 500, 0.6, 0);
        // the children's kites rise with it
        S.kids.forEach((k, i) => {
          const J = k.J, kx = k.x + 220 + Math.sin(t * 1.2 + i) * 30, ky = Math.max(130 + i * 50, S.ky + 140 + i * 30) + Math.sin(t * 2 + i) * 12;
          string(ctx, J.hF.x, J.hF.y, kx, ky + 20, 40);
          kite(ctx, kx, ky, 0.55, 0.5, ['#ff6a5a', '#ffd34e', '#6ab0ff', '#ff9ad0'][i], '#ffffff', t + i, 0.6);
          k.draw(ctx);
        });
        // the great kite, and the Heart on its tail
        const kx = 760 + Math.sin(t * 0.7) * 30, ky = S.ky + Math.sin(t * 1.3) * 10;
        const J = S.z.J;
        string(ctx, J.hF.x, J.hF.y, kx - 30, ky + 40, 70);
        const end = kite(ctx, kx, ky, 2.2, 0.45 + Math.sin(t * 1.1) * 0.06, '#4fb487', '#fff4dc', t, 0.9);
        C.bloom(ctx, end[0], end[1], 110 + Math.sin(t * 3) * 10, GREEN, 0.55 + 0.25 * U.clamp(t - 3, 0, 1));
        C.heart(ctx, end[0], end[1], 14, t, GREEN, 1);
        S.z.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 9,
      cap: 'Nobody in Highreach gets blown off the cliffs any more. Now they all step off on purpose, and she goes first.',
      init(S) {
        S.z = new C.Actor(D, 0.85).at(-120, 300, 1, false).snap(K.glide);
        S.f = [0, 1, 2, 3, 4].map((i) => ({ a: new C.Actor(C.civ({ rim: KID_COLS[i] }), 0.5).at(-260 - i * 150, 330 + (i % 3) * 70 - (i % 2) * 40, 1, false).snap(KID_HANG), c: ['#ff6a5a', '#ffd34e', '#6ab0ff', '#ff9ad0', '#9ae07a'][i], ph: i * 1.7 }));
      },
      update(S, t, dt) {
        S.z.x += 190 * dt; S.z.y = 300 + Math.sin(t * 1.6) * 24;
        SL.copyPose(S.z.tmp, t < 5 ? K.glide : K.spread); S.z.tmp[6] += Math.sin(t * 4) * 0.2; S.z.p.set(S.z.tmp, 6);
        for (const k of S.f) {
          k.a.x += 185 * dt; k.a.y += Math.sin(t * 1.6 + k.ph) * 0.4;
          SL.copyPose(k.a.tmp, KID_HANG); k.a.tmp[6] += Math.sin(t * 5 + k.ph) * 0.3; k.a.tmp[8] -= Math.sin(t * 5 + k.ph) * 0.3; k.a.p.set(k.a.tmp, 8);
          k.a.update(dt);
        }
        if (t > 4.6 && !S.cheer) { S.cheer = true; Au().play('cheer', 0.5); ZK.gust(S.z.x, S.z.y, 10, 0, 0.4, 700); }
        blowAcross(dt, 18, 20, 560);
        leafAcross(dt, 5, 60, 540);
        S.z.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#5fb3ea', '#fde6c0', 720);
        ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.arc(1040, 560, 80, 0, TAU); ctx.fill();
        cloud(ctx, ((t * 60) % 1600) - 200, 140, 1.4, 0.9); cloud(ctx, ((t * 45 + 900) % 1600) - 200, 480, 1.1, 0.8);
        cloud(ctx, ((t * 80 + 400) % 1600) - 200, 620, 1.8, 1);
        for (const k of S.f) {
          const J = k.a.J, hx = (J.hF.x + J.hB.x) / 2, hy = Math.min(J.hF.y, J.hB.y);
          kite(ctx, hx, hy - 34, 0.75, 0.3 + Math.sin(t * 2 + k.ph) * 0.08, k.c, '#ffffff', t + k.ph, 2.7);
          k.a.draw(ctx);
        }
        S.z.draw(ctx);
        C.fx(ctx);
      },
    },
  ];

  D.ending = { id: 'zephra', title: 'The Open Sky', def: D, music: 'ending', shots };
})();
