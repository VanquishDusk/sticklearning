/* Stick Legends — Hush champion ending: "The Silent Act" (a heavy prize, a dry walk home, and one word) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'hush'; });
  if (!D) return;
  const K = D.K, HK = SL.HushKit, INK = SL.INK, TAU = Math.PI * 2, P = SL.P;
  const GOLD = '255,206,90';
  const CHEER = P(-0.05, -0.25, 2.7, 0.4, 2.6, 0.5, 0.2, -0.1, -0.2, -0.1);
  const LAUGH = P(0.35, 0.3, 0.6, 1.8, 0.4, 1.9, 0.3, -0.2, -0.3, -0.2);
  const GAPE = P(-0.2, -0.3, 1.6, 1.6, 1.4, 1.8, 0.2, -0.1, -0.2, -0.1);
  const HUDDLE = P(0.35, 0.3, 2.9, 0.4, 2.8, 0.5, 0.5, -0.6, -0.4, -0.4);
  // staggering under a prize that weighs about as much as a teacup
  const HEAVY_A = P(0.5, 0.3, 2.7, 0.4, 2.6, 0.5, 1.2, -1.6, -0.4, -1.0);
  const HEAVY_B = P(-0.35, -0.2, 2.9, 0.2, 2.8, 0.3, 0.3, -0.9, 0.6, -0.4);
  const UMBRELLA = P(0.05, -0.05, 2.6, 0.5, 0.6, 1.5, 0.3, -0.3, -0.3, -0.2);
  const ROPE_A = P(-0.3, -0.1, 1.5, 0.4, 1.4, 0.6, 0.9, -0.4, -0.6, -0.3);
  const ROPE_B = P(-0.45, -0.15, 1.2, 0.7, 1.1, 0.9, 1.1, -0.2, -0.8, -0.2);
  const KID_ASK = P(-0.05, -0.35, 0.4, 0.2, 2.4, 0.5, 0.2, -0.1, -0.2, -0.1);
  const KNEEL = P(0.25, 0.1, 0.8, 0.5, 0.5, 0.8, 1.6, -1.7, -0.1, -1.6);
  const COLS = ['#c96a5a', '#5a8ac9', '#d9a640', '#7a5ab0', '#4f9a6a', '#c95a9a', '#5aa0a0', '#8a6a4a', '#6a8a5a'];

  function sky(ctx, top, bot, horizon) {
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, horizon + 4);
  }
  /** a row of town houses along the street */
  function street(ctx, y, cols, dark) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const x = i * 170 - 20, h = 210 + (i * 53) % 90;
      ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x, y - h, 160, h); ctx.strokeRect(x, y - h, 160, h);
      ctx.fillStyle = dark ? '#ffd98a' : '#cfe0ee';
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { ctx.fillRect(x + 18 + c * 46, y - h + 26 + r * 66, 28, 38); ctx.strokeRect(x + 18 + c * 46, y - h + 26 + r * 66, 28, 38); }
    }
  }
  /** his hat, upside down on the pavement */
  function hat(ctx, x, y) {
    ctx.fillStyle = '#26262c'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y, 34, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x - 18, y + 16); ctx.lineTo(x + 18, y + 16); ctx.lineTo(x + 22, y); ctx.fill(); ctx.stroke();
  }
  function coin(x, y) { FX.add({ type: 'ember', x, y, vx: U.rand(-40, 40), vy: -U.rand(120, 220), ay: 900, life: 0.5, size: 4, color: GOLD, add: false, layer: 1 }); }
  /** rain: streaks over the whole frame, except where something (invisible) is in the way */
  function rain(ctx, t, ux, uy, ur) {
    ctx.strokeStyle = 'rgba(200,215,235,0.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 220; i++) {
      const x = (i * 97 + t * 160) % 1320 - 20, y = ((i * 131) % 760 + t * 900) % 760 - 40;
      if (ur && Math.abs(x - ux) < ur && y > uy - 20 && y < uy + 160) {
        // the dome turns it aside: it runs off the rim
        continue;
      }
      ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 22);
    }
    ctx.stroke();
  }
  function bubble(ctx, x, y, txt, a) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = 'bold 40px "Bangers", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(txt).width + 50;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, 40, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 20, y + 34); ctx.lineTo(x - 36, y + 70); ctx.lineTo(x + 2, y + 38); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 18, y + 30, 20, 10);
    ctx.fillStyle = INK; ctx.fillText(txt, x, y + 2);
    ctx.restore();
  }

  const shots = [
    {
      dur: 7,
      cap: 'HUSH won the tournament without saying a single word. When they handed him the prize, he staggered under it as if it weighed a ton. It weighed about as much as a teacup.',
      init(S) {
        S.h = new C.Actor(D, 1.35).at(640, 488, 1).snap(K.idle);
        S.civ = [0, 1].map((i) => new C.Actor(C.civ({ rim: '#8a8f99' }), 1.05).at(i ? 880 : 400, 560, i ? -1 : 1).snap(SL.POSES.stand));
      },
      update(S, t, dt) {
        const h = S.h;
        if (t < 1.2) h.pose(K.bow, 8);
        else if (t < 5) {
          // the knees go, the arms shake, he totters left and right
          const w = Math.sin(t * 3.2);
          h.pose(w > 0 ? HEAVY_A : HEAVY_B, 7);
          h.x = 640 + Math.sin(t * 1.6) * 60;
          h.f = Math.cos(t * 1.6) > 0 ? 1 : -1;
          if (Math.floor(t * 1.6) !== Math.floor((t - dt) * 1.6)) Au().play('creak', 0.4);
        } else h.pose(K.flourish, 6);
        if (t > 1.6 && !S.c1) { S.c1 = true; Au().play('cheer', 0.6); }
        if (t > 3.2 && !S.c2) { S.c2 = true; Au().play('applause', 0.6); }
        for (const a of S.civ) { a.pose(t > 1.6 ? (Math.floor(t * 4) % 2 ? LAUGH : CHEER) : SL.POSES.stand, 6); a.update(dt); }
        h.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#7fc2ef', '#e9f5fb', 560);
        ctx.fillStyle = '#c9c2b4'; ctx.fillRect(0, 300, 1280, 260);
        for (let r = 0; r < 5; r++) for (let i = 0; i < 34; i++) {
          const x = i * 40 + (r % 2) * 20, y = 330 + r * 46 + Math.sin(t * 8 + i + r) * (t > 1.6 ? 4 : 1);
          ctx.fillStyle = ['#8a8f99', '#a2786a', '#6f8a7a', '#7a7294'][(i + r) % 4]; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = '#e6dfd0'; ctx.fillRect(0, 560, 1280, 160); ctx.fillStyle = INK; ctx.fillRect(0, 558, 1280, 4);
        ctx.fillStyle = '#f4efe4'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.fillRect(570, 490, 140, 70); ctx.strokeRect(570, 490, 140, 70);
        ctx.fillStyle = INK; ctx.font = 'bold 44px "Bangers", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1', 640, 527);
        for (const a of S.civ) a.draw(ctx);
        S.h.draw(ctx);
        const J = S.h.J;
        if (t > 1.2) C.heart(ctx, (J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) - 16, 18, t, GOLD, 1);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'It poured on the way home. Everybody else ran. HUSH put up an umbrella that nobody could see, and walked the whole way dry.',
      init(S) {
        S.h = new C.Actor(D, 1.0).at(-40, 600, 1).snap(UMBRELLA);
        S.civ = [0, 1, 2].map((i) => ({ a: new C.Actor(C.civ({ rim: COLS[i + 2] }), 0.95).at(1340 + i * 260, 610, -1).snap(HUDDLE), sp: 420 + i * 60 }));
      },
      update(S, t, dt) {
        const h = S.h;
        h.walk(dt, 150);
        // keep the umbrella arm up over the walk cycle
        h.tmp[2] = 2.6; h.tmp[3] = 0.5; h.p.set(h.tmp, 999);
        for (const c of S.civ) { c.a.run(dt, c.sp); c.a.tmp[2] = 2.9; c.a.tmp[4] = 2.8; c.a.p.set(c.a.tmp, 999); c.a.update(dt); }
        if (Math.random() < dt * 3) Au().play('sand', 0.15);
        h.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#4a5160', '#7d8593', 600);
        street(ctx, 600, ['#6a6f7a', '#5f6672', '#727784'], false);
        ctx.fillStyle = '#3d424c'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        // puddles
        ctx.fillStyle = 'rgba(170,190,215,0.35)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(110 + i * 210, 650 + (i % 2) * 30, 70, 8, 0, 0, TAU); ctx.fill(); }
        for (const c of S.civ) c.a.draw(ctx);
        S.h.draw(ctx);
        const J = S.h.J, ux = J.hF.x, uy = J.hF.y - 70;
        rain(ctx, t, ux, uy, 80);
        // the umbrella is only there because the rain says so: drops bounce off its rim
        ctx.save(); ctx.globalAlpha = 0.28; ctx.setLineDash([6, 6]); ctx.strokeStyle = '#f0f4fa'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(ux, uy + 4, 84, 34, 0, Math.PI, 0); ctx.stroke(); ctx.restore();
        if (Math.random() < 0.9) for (let i = 0; i < 3; i++) FX.add({ type: 'ember', x: ux + (Math.random() < 0.5 ? -1 : 1) * U.rand(70, 86), y: uy + 4, vx: U.rand(-60, 60), vy: -U.rand(20, 90), ay: 900, life: 0.3, size: 2.2, color: '220,232,248', add: false, layer: 1 });
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'Next morning he was back on his old street corner, same as every morning for twenty years. Only now there was a gold prize sitting in his hat. People stopped to look at it. Then they stayed to watch.',
      init(S) {
        S.h = new C.Actor(D, 1.05).at(640, 610, 1).snap(K.idle);
        S.civ = [0, 1, 2, 3].map((i) => ({ a: new C.Actor(C.civ({ rim: COLS[i] }), 0.9).at(i < 2 ? -60 - i * 200 : 1340 + (i - 2) * 200, 640, i < 2 ? 1 : -1).snap(SL.POSES.stand), stop: [380, 230, 900, 1060][i] }));
      },
      update(S, t, dt) {
        const h = S.h;
        // pulling himself along an invisible rope, hand over hand
        h.pose(Math.floor(t * 2.4) % 2 ? ROPE_A : ROPE_B, 6);
        h.x = 640 + Math.sin(t * 0.8) * 10;
        for (const c of S.civ) {
          const a = c.a;
          if (Math.abs(a.x - c.stop) > 6) a.walk(dt, 160);
          else { a.f = U.sign(640 - a.x) || 1; a.pose(t > 5.5 ? CHEER : GAPE, 6); }
          a.update(dt);
        }
        if (t > 5.5 && !S.c) { S.c = true; Au().play('applause', 0.4); }
        h.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#a9d3ef', '#f6f1e2', 600);
        street(ctx, 600, ['#d9b48a', '#c99a7a', '#b8c49a', '#e0c9a0'], false);
        ctx.fillStyle = '#9a9488'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        // the lamppost on his corner
        ctx.fillStyle = '#3a3a44'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(470, 330, 12, 280); ctx.strokeRect(470, 330, 12, 280);
        ctx.fillRect(452, 310, 48, 26); ctx.strokeRect(452, 310, 48, 26);
        hat(ctx, 760, 642);
        C.heart(ctx, 760, 626, 12, t, GOLD, 1);
        for (const c of S.civ) c.a.draw(ctx);
        S.h.draw(ctx);
        // the rope, as far as anybody can tell
        const J = S.h.J;
        ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(42,42,48,0.35)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(J.hF.x - 200, J.hF.y + 20); ctx.lineTo(J.hF.x + 240, J.hF.y - 10); ctx.stroke(); ctx.restore();
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'By noon the crowd went round the block. By one o\'clock the whole street was stuck in the same invisible box, patting the same invisible walls, and nobody wanted to get out.',
      init(S) {
        S.h = new C.Actor(D, 1.0).at(640, 600, 1).snap(K.boxB);
        S.civ = COLS.map((c, i) => ({ a: new C.Actor(C.civ({ rim: c }), 0.7 + (i % 3) * 0.06).at(70 + i * 140 + (i >= 4 ? 140 : 0), 610 + (i % 2) * 40, i < 4 ? 1 : -1).snap(SL.POSES.stand), ph: i * 0.9 }));
      },
      update(S, t, dt) {
        const h = S.h, pats = [HK.PAT_A, HK.PAT_B, HK.PAT_C];
        h.pose(pats[Math.floor(t * 3) % 3], 12);
        // the crowd copies him, a beat behind (and badly)
        for (const c of S.civ) {
          const a = c.a;
          a.pose(t < 1.4 ? (Math.floor(t * 4 + c.ph) % 2 ? LAUGH : CHEER) : pats[Math.floor(t * 3 + c.ph) % 3], 10);
          a.update(dt);
        }
        if (t > 1.4 && Math.floor(t * 1.5) !== Math.floor((t - dt) * 1.5)) { Au().play('coin', 0.4); coin(760, 630); }
        if (t > 4.8 && !S.l) { S.l = true; Au().play('cheer', 0.5); }
        h.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#8fc6ea', '#f8efd8', 600);
        street(ctx, 600, ['#d9b48a', '#c99a7a', '#b8c49a', '#e0c9a0'], false);
        ctx.fillStyle = '#9a9488'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        hat(ctx, 760, 642);
        C.heart(ctx, 760, 626, 12, t, GOLD, 1);
        // coins heaped up round the prize
        ctx.fillStyle = 'rgb(' + GOLD + ')'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        for (let i = 0; i < Math.min(9, Math.floor(t * 1.5)); i++) { ctx.beginPath(); ctx.ellipse(742 + (i % 5) * 9, 636 - Math.floor(i / 5) * 4, 5, 2.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
        // a box round every one of them, there and not there
        for (const c of S.civ) HK.outline(ctx, 'box', c.a.x, c.a.y, c.a.p.scale * 0.9, 0, 0.22, { t });
        HK.outline(ctx, 'box', S.h.x, S.h.y, 1, 0, 0.35, { t });
        for (const c of S.civ) c.a.draw(ctx);
        S.h.draw(ctx);
        C.fx(ctx);
      },
    },
    {
      dur: 10,
      cap: 'When the last of them had gone home, a little girl came back to ask whether he ever said anything at all. HUSH thought about it for a long time. Then he knelt down and said one word.',
      init(S) {
        S.h = new C.Actor(D, 1.15).at(700, 610, -1).snap(K.idle);
        S.kid = new C.Actor(C.civ({ rim: '#c95a9a' }), 0.62).at(460, 610, 1).snap(SL.POSES.stand);
      },
      update(S, t, dt) {
        const h = S.h;
        if (t < 2.2) h.pose(K.idle, 6);
        else if (t < 4.4) h.pose(Math.floor(t * 0.8) % 2 ? K.portrait : K.idle, 4); // thinking it over
        else h.pose(KNEEL, 5);
        if (t < 1.2) S.kid.walk(dt, 120); else S.kid.pose(t < 4.4 ? KID_ASK : t < 7 ? GAPE : CHEER, 6);
        if (t > 4.8 && !S.w) { S.w = true; Au().play('chime', 0.5); }
        if (t > 7.2 && !S.b) { S.b = true; Au().play('pluck', 0.6); }
        S.kid.update(dt); h.update(dt);
      },
      draw(ctx, S, t) {
        sky(ctx, '#1e2244', '#5a4a6a', 600);
        street(ctx, 600, ['#3a3a52', '#34344a', '#40405a'], true);
        ctx.fillStyle = '#2e2e38'; ctx.fillRect(0, 600, 1280, 120); ctx.fillStyle = INK; ctx.fillRect(0, 598, 1280, 4);
        // the lamppost, lit, with a pool of light under it
        C.spot(ctx, 600, 312, 0, 330, 200, '255,226,160', 0.3);
        ctx.fillStyle = '#3a3a44'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(594, 320, 12, 290); ctx.strokeRect(594, 320, 12, 290);
        ctx.fillStyle = '#ffe2a0'; ctx.fillRect(576, 300, 48, 26); ctx.strokeRect(576, 300, 48, 26);
        C.bloom(ctx, 600, 312, 120, '255,226,160', 0.8);
        hat(ctx, 860, 642);
        S.kid.draw(ctx);
        S.h.draw(ctx);
        if (t < 4.4 && t > 1.2) { const J = S.kid.J; bubble(ctx, J.head.x + 40, J.head.y - 80, 'DO YOU EVER TALK?', Math.min(1, (t - 1.2) * 4, (4.4 - t) * 4) * 0.9); }
        if (t > 4.9) { const J = S.h.J; bubble(ctx, J.head.x - 30, J.head.y - 90, 'Thanks.', Math.min(1, (t - 4.9) * 3)); }
        C.fx(ctx);
      },
    },
  ];

  D.ending = { id: 'hush', title: 'The Silent Act', def: D, music: 'ending', shots };
})();
