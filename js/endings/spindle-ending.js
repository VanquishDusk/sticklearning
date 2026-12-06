/* Stick Legends — Spindle champion ending: "The Whole Show" (an old theatre, a cut string, and an audience of one) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const D = SL.Roster.find(function (d) { return d.id === 'spindle'; });
  if (!D) return;
  const K = D.K, INK = SL.INK, SK = SL.SpindleKit, PO = SL.POSES, TAU = Math.PI * 2;
  const FOE = SK.FOE;
  /** him, before: just another puppet in the company, with no bar in his hand */
  const OLD = SK.woodDef(SK.WOOD, SK.WOOD_B);
  /** the rest of the company: painted wood, a little faded */
  const COMPANY = ['#c4574e', '#5f86c8', '#d1a94a', '#6aa26c', '#a46cb8'].map(function (c) { return SK.woodDef(SK.mix(c, SK.PINE, 0.35), SK.mix(SK.mix(c, SK.PINE, 0.35), '#000000', 0.2)); });
  const HERO = SK.woodDef('#c94b4b', '#9b3434');
  const SWING = SL.P(-0.4, -0.2, 2.6, 0.4, 0.8, 0.6, 0.6, -0.4, -0.4, -0.2);
  const SWUNG = SL.P(0.45, 0.1, 1.2, 0.05, 0.6, 1.0, 0.7, -0.6, -0.4, -0.3);
  const REACH = SL.P(-0.1, -0.5, 3.0, 0.1, 0.4, 0.3, 0.12, -0.3, 0.02, -0.35);
  const PALMS = SL.P(0.1, 0.45, 1.3, 1.6, 1.0, 1.8, 0.1, -0.1, -0.1, -0.1);

  function room(ctx, floorY, wall, floor) {
    ctx.fillStyle = wall; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = floor; ctx.fillRect(0, floorY, 1280, 720 - floorY);
    ctx.fillStyle = INK; ctx.fillRect(0, floorY - 2, 1280, 4);
  }
  /** the strings a puppet hangs from, up to the crossbar above it */
  function strings(ctx, A, barY, a) {
    const J = A.J, bx = (J.neck.x + J.hip.x) / 2;
    for (const L of ['hF', 'hB', 'fF', 'fB', 'head']) {
      const T = J[L], tx = bx + (T.x - bx) * 0.6;
      SK.thread(ctx, tx, barY, T.x, T.y, 0, a === undefined ? 1 : a, 1.5);
    }
    // the crossbar it all hangs from
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(bx - 34, barY); ctx.lineTo(bx + 34, barY); ctx.stroke();
    ctx.strokeStyle = SK.WOOD; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx - 34, barY); ctx.lineTo(bx + 34, barY); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  /** a loose control bar, falling */
  function cross(ctx, x, y, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r);
    ctx.lineCap = 'round';
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass ? SK.WOOD : INK; ctx.lineWidth = pass ? 4.5 : 8;
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 30); ctx.moveTo(-24, 0); ctx.lineTo(24, 0); ctx.moveTo(-13, 30); ctx.lineTo(13, 30); ctx.stroke();
    }
    ctx.restore();
  }
  /** a little proscenium stage, with its own curtains, around the box V */
  function proscenium(ctx, V, open, t) {
    ctx.fillStyle = '#2a1d1a';
    ctx.fillRect(V.x0 - 40, V.y0 - 50, V.x1 - V.x0 + 80, 50);
    ctx.fillRect(V.x0 - 40, V.y0 - 50, 40, V.y1 - V.y0 + 50);
    ctx.fillRect(V.x1, V.y0 - 50, 40, V.y1 - V.y0 + 50);
    ctx.strokeStyle = SK.GOLD_HEX; ctx.lineWidth = 3;
    ctx.strokeRect(V.x0 - 4, V.y0 - 4, V.x1 - V.x0 + 8, V.y1 - V.y0 + 8);
    ctx.save();
    ctx.beginPath(); ctx.rect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0); ctx.clip();
    SK.drawCurtains(ctx, V, 1, 1 - open, t);
    ctx.restore();
  }
  /** a row of theatre seats, seen from behind */
  function seats(ctx, y, n, h, col) {
    const w = 1400 / n;
    for (let i = 0; i < n; i++) {
      const x = -60 + i * w + (y % 2 ? w / 2 : 0);
      ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + h); ctx.lineTo(x + 6, y + 12);
      ctx.quadraticCurveTo(x + w / 2, y - 8, x + w - 6, y + 12);
      ctx.lineTo(x + w - 6, y + h); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'SPINDLE won the tournament. He didn\'t lift the trophy. He bowed: to the left, to the right, to the cheap seats at the back. It was the one thing he had been carved to do.',
      init(S) { S.f = new C.Actor(D, 1.35).at(640, 590, 1).snap(K.portrait); S.n = 0; },
      update(S, t, dt) {
        // three bows, one to each side of the house
        const b = Math.floor((t - 0.8) / 1.6);
        if (t > 0.8 && b < 3) {
          const u = ((t - 0.8) % 1.6) / 1.6;
          S.f.f = b === 1 ? -1 : 1;
          S.f.pose(u < 0.55 ? K.bow : K.portrait, u < 0.55 ? 7 : 5);
          if (b !== S.n - 1 && u < 0.1) { S.n = b + 1; Au().play('creak', 0.6); if (b === 0) Au().play('applause', 0.9); }
        } else S.f.pose(K.portrait, 4);
        if (Math.random() < dt * 14) FX.add({ type: 'petal', x: U.rand(200, 1080), y: -10, vx: U.rand(-30, 30), vy: U.rand(70, 140), life: 6, size: 6, rot: Math.random() * 6, vr: U.rand(-4, 4), color: Math.random() < 0.5 ? SK.GOLD : '194,58,79', add: false, layer: 1 });
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, 590, '#2b2027', '#4a3a36');
        C.spot(ctx, 640, 0, 0, 600, 200, '255,243,214', 0.35);
        ctx.fillStyle = 'rgba(255,243,214,0.3)'; ctx.beginPath(); ctx.ellipse(640, 592, 210, 22, 0, 0, TAU); ctx.fill();
        SK.drawCurtains(ctx, { x0: 0, x1: 1280, y0: 0, y1: 720 }, 1, 0, t);
        C.heart(ctx, 760, 572, 14, t, SK.GOLD, 1);
        S.f.draw(ctx);
        C.fx(ctx);
        // the crowd's heads along the front of the stage
        ctx.fillStyle = '#16111a';
        for (let i = 0; i < 22; i++) { const x = 20 + i * 60 + (i % 2) * 12, y = 712 - (i % 3) * 8 + Math.sin(t * 6 + i) * 3; ctx.beginPath(); ctx.arc(x, y - 30, 24, 0, TAU); ctx.fill(); ctx.fillRect(x - 30, y - 12, 60, 40); }
      },
    },
    {
      dur: 7.5,
      cap: 'For ninety years he hung in the wings of a little theatre called the Lantern. Every night the script said the wooden man loses. Every night, right on cue, he lost.',
      init(S) {
        S.f = new C.Actor(OLD, 1.15).at(720, 520, -1, false).snap(FOE.DANGLE);
        S.h = new C.Actor(HERO, 1.15).at(560, 520, 1, false).snap(FOE.DANGLE);
        S.fy = 520; S.night = 0; S.hit = -1;
      },
      update(S, t, dt) {
        // the same fight, over and over, faster and faster
        const per = U.lerp(2.0, 0.7, U.clamp(t / 5, 0, 1));
        S.ph = (S.ph || 0) + dt / per;
        const u = S.ph % 1, n = Math.floor(S.ph);
        if (n !== S.hit) { S.hit = n; if (t < 2.2) S.night = n + 1; }
        if (t >= 2.2) S.night = Math.max(S.night, Math.round(3 + 32847 * Math.pow(U.clamp((t - 2.2) / 4.6, 0, 1), 2.6)));
        S.h.pose(u < 0.35 ? SWING : u < 0.55 ? SWUNG : FOE.DANGLE, 14);
        if (u >= 0.4 && !S.down) { S.down = true; Au().play('clack', 0.6); FX.add({ type: 'flare', x: S.f.J.head.x, y: S.f.J.head.y, rot: Math.random(), life: 0.2, size: 20, color: '255,255,255', add: false }); }
        if (u < 0.4) S.down = false;
        S.fy = U.damp(S.fy, u > 0.42 && u < 0.85 ? 556 : 520, 12, dt);
        S.f.pose(u > 0.42 && u < 0.85 ? K.limp : FOE.DANGLE, 12);
        S.f.y = S.fy;
        S.f.update(dt); S.h.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, 610, '#efe2c8', '#d9c6a2');
        const V = { x0: 380, x1: 900, y0: 230, y1: 610 };
        ctx.fillStyle = '#3a2b28'; ctx.fillRect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0);
        ctx.fillStyle = '#6b4f3f'; ctx.fillRect(V.x0, 560, V.x1 - V.x0, 50);
        strings(ctx, S.h, 150); strings(ctx, S.f, 150);
        S.h.draw(ctx); S.f.draw(ctx);
        proscenium(ctx, V, 1, t);
        // night after night
        ctx.fillStyle = INK; ctx.font = 'bold 30px "Bangers", Impact, sans-serif'; ctx.textAlign = 'right';
        ctx.fillText('NIGHT ' + Math.min(32850, S.night).toLocaleString('en-US'), 1220, 110);
        ctx.textAlign = 'left';
        C.fx(ctx);
        C.wash(ctx, '120,84,40', 0.16);
      },
    },
    {
      dur: 7.5,
      cap: 'Then one night, while the house was still clapping, the wooden man reached up and cut his own strings. He kept the bar.',
      init(S) {
        S.p = new C.Actor(OLD, 1.4).at(640, 470, 1, false).snap(K.limp);
        S.f = new C.Actor(D, 1.4).at(640, 590, 1).snap(K.land);
        S.free = false; S.bar = { y: 60, vy: 0, r: 0.3 };
      },
      update(S, t, dt) {
        if (t < 0.1 && !S.a) { S.a = true; Au().play('applause', 0.7); }
        if (!S.free) {
          if (t < 2.0) S.p.pose(K.limp, 6);
          else if (t < 2.5) { S.p.pose(PO.look, 10); if (!S.tw) { S.tw = true; Au().play('creak', 1); } }
          else S.p.pose(REACH, 14);
          if (t > 3.1) {
            S.free = true;
            const J = S.p.J;
            for (const L of ['hF', 'hB', 'fF', 'fB', 'head']) SK.snapBits(J[L].x, J[L].y - 120, J[L].x, J[L].y, 6);
            Au().play('snap', 1.2);
            S.vy = 0;
          }
          S.p.update(dt);
        } else {
          // he drops, lands on his own two feet
          if (!S.landed) {
            S.vy += 2400 * dt;
            S.p.y += S.vy * dt;
            S.p.pose(PO.fall, 10);
            S.p.update(dt);
            if (S.p.y > 590) { S.landed = t; Au().play('clack', 1); FX.dust && FX.dust(640, 590, 8); }
          } else {
            // ...and the bar comes down after him
            S.bar.vy += 1500 * dt; S.bar.y += S.bar.vy * dt; S.bar.r += dt * 3;
            const caught = S.bar.y > S.f.J.hB.y - 10;
            S.f.pose(caught ? (t > S.landed + 1.6 ? K.portrait : K.idle) : K.land, 8);
            if (caught && !S.c) { S.c = true; Au().play('pluck', 1.1); FX.add({ type: 'flare', x: S.f.J.hB.x, y: S.f.J.hB.y, rot: 0, life: 0.3, size: 22, color: SK.GOLD, add: false }); }
            S.f.update(dt);
          }
        }
      },
      draw(ctx, S, t) {
        room(ctx, 590, '#141016', '#221a1e');
        C.spot(ctx, 640, 0, 0, 590, 170, '255,243,214', 0.32);
        ctx.fillStyle = 'rgba(255,243,214,0.25)'; ctx.beginPath(); ctx.ellipse(640, 592, 180, 20, 0, 0, TAU); ctx.fill();
        if (!S.free) { strings(ctx, S.p, 40); S.p.draw(ctx); }
        else if (!S.landed) {
          S.p.draw(ctx);
          for (const L of ['hF', 'hB', 'fF', 'fB']) { const T = S.p.J[L]; SK.thread(ctx, T.x, T.y - 30, T.x, T.y, 0, 0.8, 1.5); }
        } else {
          S.f.draw(ctx);
          if (!S.c) cross(ctx, 655, S.bar.y, S.bar.r);
          // what's left of the strings, swinging over an empty stage
          for (let i = 0; i < 5; i++) { const x = 600 + i * 20, sw = Math.sin(t * 2 + i) * 14; SK.thread(ctx, x, 40, x + sw, 200 + i * 12, 0, 0.8, 1.5); }
        }
        C.fx(ctx);
      },
    },
    {
      dur: 8,
      cap: 'He spent the prize money on the Lantern. Then he went backstage, where the rest of the company still hung on their hooks, and cut them down one by one.',
      init(S) {
        S.p = COMPANY.map(function (d, i) { return { a: new C.Actor(d, 1.05).at(420 + i * 150, 440, -1, false).snap(FOE.DANGLE), free: false, ph: i * 1.3 }; });
        S.f = new C.Actor(D, 1.1).at(140, 600, 1).snap(K.idle);
        S.next = 0;
      },
      update(S, t, dt) {
        const q = S.p[S.next];
        if (q && S.f.x < q.a.x - 90) { S.f.walk(dt, 190); S.cut = 0; }
        else if (q) {
          S.cut = (S.cut || 0) + dt;
          S.f.pose(S.cut < 0.18 ? K.flickA : K.flickB, 26);
          if (S.cut > 0.2 && !q.free) {
            q.free = true; q.vy = 0;
            const J = q.a.J;
            for (const L of ['hF', 'hB', 'fF', 'fB', 'head']) SK.snapBits(J[L].x, J[L].y - 60, J[L].x, J[L].y, 4);
            Au().play('snap', 0.8 + S.next * 0.08);
          }
          if (S.cut > 0.45) S.next++;
        } else S.f.pose(K.portrait, 5);
        S.p.forEach(function (q, i) {
          if (!q.free) { SL.copyPose(S.f.tmp, FOE.DANGLE); S.f.tmp[10] = Math.sin(t * 1.6 + q.ph) * 0.05; q.a.p.set(S.f.tmp, 6); }
          else if (!q.down) {
            q.vy += 2400 * dt; q.a.y += q.vy * dt; q.a.pose(PO.fall, 10);
            if (q.a.y >= 600) { q.a.y = 600; q.down = t; q.a.grounded = true; q.a.p.resetRoot = true; Au().play('clack', 0.8); }
          } else {
            // on its own feet, for the first time: it looks at its hands
            const k = t - q.down;
            q.a.f = -1;
            q.a.pose(k < 0.4 ? PO.land : k < 1.6 ? PALMS : (Math.floor(t * 2 + i) % 2 ? PO.stand : PO.look), 6);
          }
          q.a.update(dt);
        });
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, 600, '#3b2e2a', '#5a463d');
        // the hook rail
        ctx.fillStyle = INK; ctx.fillRect(0, 214, 1280, 10);
        ctx.fillStyle = '#7a6150'; ctx.fillRect(0, 216, 1280, 5);
        for (const q of S.p) {
          if (!q.free) strings(ctx, q.a, 230);
          else { const bx = q.a.x; for (let i = 0; i < 4; i++) SK.thread(ctx, bx - 20 + i * 13, 230, bx - 20 + i * 13 + Math.sin(t * 3 + i) * 6, 290, 0, 0.8, 1.4); }
          q.a.draw(ctx);
        }
        S.f.draw(ctx);
        C.fx(ctx);
        C.wash(ctx, '255,200,140', 0.06);
      },
    },
    {
      dur: 10.5,
      cap: 'Now the Lantern plays every night. No strings, no script. Most nights every seat is empty, and he takes his bow anyway. Tonight one seat is taken. Tonight, he bows to you.',
      init(S) {
        S.c = COMPANY.map(function (d, i) { return new C.Actor(d, 0.8).at(420 + i * 110, 470, i % 2 ? 1 : -1).snap(PO.stand); });
        S.f = new C.Actor(D, 0.95).at(640, 490, 1).snap(K.portrait);
        S.claps = 0; S.shut = 0;
      },
      update(S, t, dt) {
        // the company dances, badly and freely
        S.c.forEach(function (a, i) {
          const j = Math.floor(t * 2.2 + i * 0.7) % 4;
          a.pose(t > 5.2 ? FOE.BOW : FOE.JIG[j], t > 5.2 ? 6 : 9);
          a.update(dt);
        });
        // he steps down to the footlights and bows to the only seat that's taken
        S.f.y = U.damp(S.f.y, t > 2.5 ? 520 : 490, 3, dt);
        S.f.p.scale = U.damp(S.f.p.scale, t > 2.5 ? 1.08 : 0.95, 3, dt);
        S.f.pose(t > 4.6 ? K.bow : K.portrait, t > 4.6 ? 4 : 5);
        if (t > 4.6 && !S.bw) { S.bw = true; Au().play('creak', 0.9); }
        // one person clapping
        if (t > 5.4 && t < 8.6 && t > 5.4 + S.claps * 0.42) { S.claps++; Au().play('clack', 0.55); }
        if (t > 8.8) S.shut = U.damp(S.shut, 1, 2.4, dt);
        S.f.update(dt);
      },
      draw(ctx, S, t) {
        room(ctx, 520, '#1b1418', '#2a2024');
        const V = { x0: 230, x1: 1050, y0: 150, y1: 520 };
        ctx.fillStyle = '#3d2c29'; ctx.fillRect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0);
        ctx.fillStyle = '#6b4f3f'; ctx.fillRect(V.x0, 470, V.x1 - V.x0, 50);
        ctx.fillStyle = 'rgba(255,233,180,0.14)'; ctx.fillRect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0);
        for (const a of S.c) a.draw(ctx);
        S.f.draw(ctx);
        // footlights
        for (let i = 0; i < 9; i++) { const x = V.x0 + 50 + i * 90; C.bloom(ctx, x, 522, 60, '255,214,140', 0.8); ctx.fillStyle = '#ffe3a0'; ctx.beginPath(); ctx.arc(x, 522, 5, 0, TAU); ctx.fill(); }
        proscenium(ctx, V, 1 - S.shut, t);
        C.fx(ctx);
        // the house: rows of empty seats (and yours)
        seats(ctx, 560, 13, 70, '#5a1a28');
        seats(ctx, 611, 12, 70, '#641e2d');
        seats(ctx, 662, 11, 70, '#6e2232');
      },
    },
  ];

  D.ending = { id: 'spindle', title: 'The Whole Show', def: D, music: 'ending', shots };
})();
