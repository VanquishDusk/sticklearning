/* Stick Legends — TETRA champion ending: "The Fifth Door"
   (the girl with a little of every element, and the four teachers who never knew about each other) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, Art = SL.Art, C = SL.Cine, P = SL.P, FX = SL.FX;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'tetra'; });
  if (!D || !SL.TetraKit) return;
  const K = D.K, INK = SL.INK, TK = SL.TetraKit, EL = TK.EL, ORD = TK.ORDER, TAU = Math.PI * 2;
  const HOLD = P(0.1, 0.1, 1.2, 1.3, 1.0, 1.4, 0.25, -0.2, -0.25, -0.1);
  const HEART = TK.W_RGB;
  const hero = (k) => SL.Roster.find((d) => d.id === EL[k].hero);
  const idleOf = (def) => (def.poses && def.poses.idle) || K.idle;

  /** a four-colour diamond, the kind on her face */
  function gem(ctx, x, y, r, t, a) {
    ctx.save(); ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3) * 0.05);
    const Q = [[0, -1, 1, 0], [1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1]];
    ORD.forEach((k, i) => {
      const q = Q[i];
      ctx.fillStyle = EL[k].hex;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(q[0] * r, q[1] * r); ctx.lineTo(q[2] * r, q[3] * r); ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
    ctx.fillStyle = TK.WHITE; ctx.beginPath(); ctx.moveTo(0, -r * 0.3); ctx.lineTo(r * 0.3, 0); ctx.lineTo(0, r * 0.3); ctx.lineTo(-r * 0.3, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function big(ctx, s, x, y, col, size) {
    ctx.save(); ctx.font = '900 ' + (size || 64) + 'px ' + SL.UI.FONT; ctx.textAlign = 'center';
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeText(s, x, y); ctx.fillStyle = col || '#ffffff'; ctx.fillText(s, x, y);
    ctx.restore();
  }
  function floor(ctx, col) { ctx.fillStyle = col; ctx.fillRect(0, 580, 1280, 140); ctx.fillStyle = INK; ctx.fillRect(0, 578, 1280, 4); }

  const shots = [
    {
      dur: 7,
      cap: 'TETRA won the tournament. Fire, ice, lightning and stone each had a champion already. She had a little of all four and all of none, and people had always told her that came to the same thing as nothing.',
      init(S) { S.a = new C.Actor(D, 1.6).at(640, 580, 1).snap(HOLD); },
      update(S, t, dt) {
        if (t > 0.4 && !S.c) { S.c = true; Au().play('cheer', 0.8); Au().play('chime', 0.6); }
        S.a.pose(t < 2.8 ? HOLD : K.victory, 8); S.a.update(dt);
        if (t > 2.8 && !S.b) { S.b = true; for (const k of ORD) TK.motes(k, 640, 300, 10, 260); Au().play('charge', 0.4); }
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#17151c'], [1, '#3a3546']]);
        Art.crowd(ctx, 44, -20, 1300, 480, 4, t, 1, ['#26232e', '#302c3a', '#3a3546', '#454052']);
        floor(ctx, '#4e4858');
        // four coloured lights sweep in from the corners and meet on her
        const meet = U.ease.inOut(U.clamp((t - 0.5) / 2.2, 0, 1));
        ORD.forEach((k, i) => {
          const sx = i % 2 ? 1180 : 100, ang = (i % 2 ? 1 : -1) * U.lerp(0.9, 0.55, meet) + Math.sin(t * 1.3 + i) * 0.04 * (1 - meet);
          C.spot(ctx, sx, -20, ang, 760, 120, EL[k].rgb, 0.35);
        });
        S.a.draw(ctx);
        const J = S.a.p.J;
        if (t < 2.8) gem(ctx, (J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) - 34, 26, t, 1);
        else { C.heart(ctx, 640, 260 - Math.sin(t) * 6, 20, t, HEART, 1); gem(ctx, 640, 260 - Math.sin(t) * 6, 14, t, 0.9); }
        C.fx(ctx);
        C.wash(ctx, '0,0,0', t > 6 ? (t - 6) : 0);
      },
    },
    {
      dur: 9,
      cap: 'So, one at a time, she had asked each of them to teach her. Flaris taught her to burn, Cryonyx to wait, Volt to move first and Grudu to stand still. None of them knew about the other three.',
      init(S) {
        S.panels = ORD.map((k, i) => {
          const def = hero(k);
          const a = new C.Actor(D, 0.9).at(i * 320 + 90, 540, 1).snap(K.idle);
          const b = def ? new C.Actor(def, 0.9).at(i * 320 + 235, 540, -1).snap(idleOf(def)) : null;
          return { k, a, b, def };
        });
      },
      update(S, t, dt) {
        S.panels.forEach((p, i) => {
          const on = t > i * 1.6 + 0.3;
          const swing = Math.floor(t * 2.2 + i) % 2;
          const kpose = [K.palm1, K.cross1, K.jab1, K.stomp1][i], kprep = [K.palm0, K.cross0, K.jab0, K.stomp0][i];
          p.a.pose(on ? (swing ? kpose : kprep) : K.idle, 10); p.a.update(dt);
          if (p.b) { const dp = p.def.poses || {}; p.b.pose(on ? (swing ? (dp.idle2 || dp.idle || K.idle2) : (dp.idle || K.idle)) : idleOf(p.def), 8); p.b.update(dt); }
          if (on && !p.s) { p.s = true; Au().play(i === 0 ? 'fire' : i === 1 ? 'freeze' : i === 2 ? 'zap' : 'quake', 0.5); }
          if (on && Math.random() < dt * 10) { const J = p.a.p.J; FX.add({ type: 'glow', x: J.hF.x, y: J.hF.y, vx: U.rand(-40, 40), vy: -60, life: 0.4, size: 12, size1: 2, color: EL[p.k].rgb }); }
        });
      },
      draw(ctx, S, t) {
        ctx.fillStyle = '#0d0c10'; ctx.fillRect(0, 0, 1280, 720);
        S.panels.forEach((p, i) => {
          const x = i * 320, y = 0;
          const on = U.clamp((t - i * 1.6) / 0.5, 0, 1);
          ctx.save();
          ctx.beginPath(); ctx.rect(x + 5, y + 5, 310, 710); ctx.clip();
          const g = ctx.createLinearGradient(0, y, 0, y + 720);
          g.addColorStop(0, 'rgba(' + EL[p.k].rgb + ',' + 0.55 * on + ')'); g.addColorStop(1, 'rgba(' + EL[p.k].rgb + ',' + 0.15 * on + ')');
          ctx.fillStyle = '#1b1a20'; ctx.fillRect(x, y, 320, 720);
          ctx.fillStyle = g; ctx.fillRect(x, y, 320, 720);
          ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, 540, 320, 180);
          ctx.fillStyle = INK; ctx.fillRect(x, 538, 320, 4);
          ctx.globalAlpha = on;
          if (p.b) p.b.draw(ctx);
          p.a.draw(ctx);
          ctx.globalAlpha = 1;
          ctx.font = '900 40px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,' + 0.85 * on + ')';
          ctx.fillText(EL[p.k].name, x + 160, 150);
          ctx.restore();
        });
        C.fx(ctx);
      },
    },
    {
      dur: 10,
      cap: 'After the final, all four teachers came to congratulate her, and that is how they found out about each other. Nobody said anything for a long time. Then Grudu started laughing, and after that nobody could stop.',
      init(S) {
        S.a = new C.Actor(D, 1.3).at(640, 600, 1).snap(K.idle);
        const spots = { fire: [250, 600, 1], ice: [1030, 600, -1], volt: [420, 470, 1], earth: [860, 470, -1] };
        S.h = ORD.map((k) => { const def = hero(k); const s = spots[k]; return def ? { k, def, a: new C.Actor(def, s[1] < 500 ? 1.05 : 1.25).at(s[0], s[1], s[2]).snap(idleOf(def)) } : null; }).filter(Boolean);
      },
      update(S, t, dt) {
        const laugh = t > 6;
        S.a.pose(t < 3 ? K.idle : t < 6 ? K.bow : (Math.floor(t * 3) % 2 ? K.victory : K.idle2), 6); S.a.update(dt);
        for (const h of S.h) {
          const dp = h.def.poses || {};
          // they glance at each other; then they all crack up
          if (t > 1.2 && t < 6) h.a.f = Math.floor(t * 0.9 + ORD.indexOf(h.k)) % 2 ? 1 : -1;
          else h.a.f = h.a.x < 640 ? 1 : -1;
          h.a.pose(laugh ? (Math.floor(t * 4 + ORD.indexOf(h.k)) % 2 ? (dp.victory || K.victory) : (dp.idle2 || dp.idle || K.idle2)) : idleOf(h.def), 8);
          h.a.update(dt);
        }
        if (t > 6 && !S.l) { S.l = true; Au().play('cheer', 0.5); for (const k of ORD) TK.motes(k, 640, 330, 12, 320); }
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#2b2734'], [1, '#5c5568']]);
        floor(ctx, '#6a6474');
        // the four of them stand on the corners of a square, with her in the middle
        ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]);
        ctx.beginPath(); ctx.moveTo(250, 600); ctx.lineTo(420, 470); ctx.lineTo(860, 470); ctx.lineTo(1030, 600); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
        for (const h of S.h) if (h.a.y < 500) h.a.draw(ctx);
        S.a.draw(ctx);
        for (const h of S.h) if (h.a.y >= 500) h.a.draw(ctx);
        if (t > 1.5 && t < 5.5) big(ctx, '...', 640, 250, '#ffffff', 60);
        if (t > 6.2 && t < 9.5) big(ctx, 'HA HA HA!', 640, 220, '#ffd45a', 70);
        C.fx(ctx);
      },
    },
    {
      dur: 11,
      cap: 'Now the four schools share one courtyard. In the middle of it is a fifth door with no colour on it at all, and anyone can knock. She teaches whoever turns up, a little of everything, which is a great deal more than nothing.',
      init(S) {
        S.a = new C.Actor(D, 1.0).at(640, 600, 1).snap(K.idle);
        S.kids = [];
        for (let i = 0; i < 4; i++) {
          const def = U.pick(SL.Roster.filter((d) => !d.boss && d.id !== 'tetra'));
          S.kids.push({ a: new C.Actor(def, 0.7).at(-60 - i * 110, 600, 1).snap(idleOf(def)), def, stop: 400 - i * 70 });
        }
      },
      update(S, t, dt) {
        S.a.pose(t < 5 ? K.idle : t < 7 ? K.spread : K.bow, 6); S.a.update(dt);
        for (const kd of S.kids) {
          if (kd.a.x < kd.stop) kd.a.walk(dt, 150);
          else kd.a.pose(idleOf(kd.def), 8);
          kd.a.update(dt);
        }
        if (t > 5 && !S.s) { S.s = true; Au().play('chime', 0.7); for (const k of ORD) TK.motes(k, 640, 470, 10, 220); }
      },
      draw(ctx, S, t) {
        Art.sky(ctx, [[0, '#8fb3d6'], [1, '#f2e6cf']]);
        // four houses in the four colours, a white one in the middle
        const H = [[150, 'fire'], [370, 'ice'], [910, 'volt'], [1130, 'earth']];
        for (const [x, k] of H) C.house(ctx, x, 580, 170, 140, '#efe7d8', EL[k].hex, '255,230,170', 0.3);
        C.house(ctx, 640, 580, 210, 170, '#f6f3ec', '#d9d3c6', '255,240,200', 0.6);
        // the fifth door
        ctx.fillStyle = '#f6f3ec'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(610, 500, 60, 80); ctx.strokeRect(610, 500, 60, 80);
        gem(ctx, 640, 470, 16, t, 1);
        floor(ctx, '#cfc6b4');
        for (const kd of S.kids) kd.a.draw(ctx);
        S.a.draw(ctx);
        C.fx(ctx);
        const k = U.clamp((t - 8.4) / 1.2, 0, 1);
        if (k > 0) {
          C.wash(ctx, '13,12,16', k);
          ctx.save(); ctx.globalAlpha = k;
          gem(ctx, 640, 300, 40, t, k);
          ctx.font = '900 80px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#f6f3ec'; ctx.fillText('THE END', 640, 450);
          ctx.restore();
        }
      },
    },
  ];

  D.ending = { id: 'tetra', title: 'The Fifth Door', def: D, music: 'ending', shots };
})();
