/* Stick Legends — MIXUP champion ending: "Plus One" (he stands in the static until it turns into a garden, and his ∞ becomes a +) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, C = SL.Cine;
  const Au = () => SL.Audio;
  const MX = SL.Mixup;
  const D0 = SL.Roster.find(function (d) { return d.id === 'mixup'; });
  if (!D0 || !MX) return;
  const K = D0.K, INK = SL.INK, TAU = Math.PI * 2;
  const GY = 600;
  const SKH = (SL.SK && SL.SK.head) || 10.5;

  // ---------------- his face: ∞ (k = 0) flattens to a dash, then the dash grows a cross-stroke: + (k = 1) ----------------
  const FACE = { k: 0, jit: 0 };
  function facePath(ctx, w, h) {
    ctx.beginPath();
    for (let i = 0; i <= 56; i++) {
      const a = (i / 56) * TAU, s = Math.sin(a), c = Math.cos(a), d = 1 + s * s;
      const px = (w * c) / d, py = (h * w * s * c) / d;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
  }
  function drawFace(ctx, s, lw, col, k) {
    const w0 = 7.6 * s;
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (k < 0.5) {
      const e = k / 0.5, w = w0 * (1 - 0.22 * e);
      facePath(ctx, w, 1 - U.ease.inOut(e));
      ctx.stroke();
    } else {
      const e = U.ease.outBack(Math.min(1, (k - 0.5) / 0.5)), w = w0 * 0.78;
      ctx.beginPath();
      ctx.moveTo(-w, 0); ctx.lineTo(w, 0);
      ctx.moveTo(0, -w * e); ctx.lineTo(0, w * e);
      ctx.stroke();
    }
  }
  const decor = {
    hair(ctx, pup, J, alpha) {
      // only the shots drive the change: anywhere else (the closing card) he already wears the +
      const k = pup.ownFace ? U.clamp(FACE.k, 0, 1) : 1;
      const s = J.s, j = pup.ownFace && FACE.jit > 0 && Math.random() < 0.5 ? U.rand(-1.5, 1.5) * s : 0;
      ctx.save();
      // held level whatever his head is doing, so the + reads as a + and never an ×
      ctx.transform(J.fw.x >= 0 ? 1 : -1, 0, 0, -1, J.head.x, J.head.y);
      ctx.beginPath(); ctx.arc(0, 0, SKH * s * 0.98, 0, TAU); ctx.clip();
      ctx.translate(1.6 * s + j, 0.4 * s);
      ctx.globalAlpha = alpha * 0.35;
      drawFace(ctx, s, 1.7 * s * 2.6, '#ffffff', k);
      ctx.globalAlpha = alpha;
      drawFace(ctx, s, 1.7 * s, '#ffffff', k);
      ctx.restore();
    },
  };
  // the def he's shown with: himself, with the face above
  const D = Object.assign({}, D0, { decor, K: Object.assign({}, K, { victory: K.spread }) });

  // the faces he can't stop wearing, at first
  const LOOKS = ['volt', 'cryonyx', 'kari', 'flaris', 'grudu', 'echo'].map(function (id) { return SL.Roster.find(function (d) { return d.id === id; }); }).filter(Boolean);

  // ---------------- the garden ----------------
  const COLS = ['#e84a5f', '#ffd166', '#7ec8e3', '#c77dff', '#ff8fab', '#ffffff', '#f6a04d'];
  const FLOWERS = [];
  for (let i = 0; i < 46; i++) {
    const dy = Math.pow(Math.random(), 1.6) * 100;
    FLOWERS.push({ x: U.rand(20, 1260), dy, h: U.rand(30, 70) * (0.8 + dy / 220), col: COLS[i % COLS.length], n: 5 + (i % 2), r: U.rand(6, 10) * (0.85 + dy / 260), sway: Math.random() * 6, born: 0 });
  }
  FLOWERS.sort(function (a, b) { return a.dy - b.dy; });
  const BLADES = [];
  for (let i = 0; i < 260; i++) BLADES.push({ x: Math.random() * 1290, dy: Math.random() * 110, h: U.rand(8, 22), ph: Math.random() * 6 });
  BLADES.sort(function (a, b) { return a.dy - b.dy; });

  function gardenBg(ctx, t, light) {
    const g = ctx.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, '#cfe6f2');
    g.addColorStop(1, '#f7f1df');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, GY);
    // a soft sun
    C.bloom(ctx, 1020, 150, 300, '255,226,140', 0.8 + 0.4 * (light || 0));
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(1020, 150, 44, 0, TAU); ctx.fill();
    // far hills
    ctx.fillStyle = '#b9d9a6';
    ctx.beginPath(); ctx.moveTo(0, GY);
    for (let x = 0; x <= 1280; x += 40) ctx.lineTo(x, GY - 60 - Math.sin(x * 0.006 + 1) * 34 - Math.sin(x * 0.017) * 12);
    ctx.lineTo(1280, GY); ctx.fill();
    ctx.fillStyle = '#9fcb8a';
    ctx.beginPath(); ctx.moveTo(0, GY);
    for (let x = 0; x <= 1280; x += 40) ctx.lineTo(x, GY - 26 - Math.sin(x * 0.009 + 3) * 18);
    ctx.lineTo(1280, GY); ctx.fill();
    // the lawn
    const gg = ctx.createLinearGradient(0, GY, 0, 720);
    gg.addColorStop(0, '#7dbb63');
    gg.addColorStop(1, '#4e8f43');
    ctx.fillStyle = gg;
    ctx.fillRect(0, GY, 1280, 720 - GY);
    ctx.fillStyle = INK;
    ctx.fillRect(0, GY - 2, 1280, 3);
  }
  function grow(f, t) { return U.clamp((t - f.born) / 1.3, 0, 1); }
  /** grass and flowers; front: only the ones in front of him (further down the lawn) */
  function garden(ctx, t, front) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#3f7a37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const b of BLADES) {
      if ((b.dy > 30) !== front) continue;
      const y = GY + b.dy, sw = Math.sin(t * 1.8 + b.ph) * 3;
      ctx.moveTo(b.x, y); ctx.quadraticCurveTo(b.x + sw * 0.5, y - b.h * 0.6, b.x + sw, y - b.h);
    }
    ctx.stroke();
    for (const f of FLOWERS) {
      if ((f.dy > 30) !== front) continue;
      const g = grow(f, t);
      if (g <= 0) continue;
      const y = GY + f.dy, h = f.h * U.ease.out(g), sw = Math.sin(t * 1.6 + f.sway) * 4 * g;
      const tx = f.x + sw, ty = y - h;
      ctx.strokeStyle = '#2f6b2c';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(f.x, y); ctx.quadraticCurveTo(f.x + sw * 0.3, y - h * 0.5, tx, ty); ctx.stroke();
      // a leaf
      if (g > 0.3) {
        ctx.fillStyle = '#4f9a45';
        ctx.beginPath(); ctx.ellipse(f.x + sw * 0.2 + 6, y - h * 0.4, 7 * g, 3 * g, -0.6, 0, TAU); ctx.fill();
      }
      // the bloom opens last
      const o = U.clamp((g - 0.55) / 0.45, 0, 1);
      if (o <= 0) { ctx.fillStyle = '#4f9a45'; ctx.beginPath(); ctx.arc(tx, ty, 3.5, 0, TAU); ctx.fill(); continue; }
      const r = f.r * U.ease.outBack(o);
      ctx.fillStyle = f.col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < f.n; i++) {
        const a = (i / f.n) * TAU + f.sway;
        ctx.beginPath(); ctx.ellipse(tx + Math.cos(a) * r * 0.7, ty + Math.sin(a) * r * 0.7, r * 0.62, r * 0.4, a, 0, TAU); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = f.col === '#ffd166' ? '#e07a2f' : '#ffd166';
      ctx.beginPath(); ctx.arc(tx, ty, r * 0.38, 0, TAU); ctx.fill(); ctx.stroke();
    }
  }
  /** butterflies: two flapping triangles each */
  function flutter(ctx, t, n) {
    for (let i = 0; i < n; i++) {
      const x = 200 + ((i * 260 + t * (30 + i * 9)) % 1000), y = 360 + Math.sin(t * 1.3 + i * 2) * 70 + i * 22;
      const fl = Math.abs(Math.sin(t * 14 + i));
      ctx.fillStyle = COLS[(i * 3) % COLS.length];
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sd * 9 * fl, y - 7); ctx.lineTo(x + sd * 7 * fl, y + 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
  }

  /** the one that grows for him: up from the lawn to just under his open hand */
  function bigFlower(ctx, S, t) {
    const g = U.clamp((t - 2.9) / 2.2, 0, 1);
    if (g <= 0) return;
    const x = S.m.x + S.m.f * 92, y = GY + 4, top = GY - 128, h = (y - top) * U.ease.out(g);
    const sw = Math.sin(t * 1.4) * 3 * g, tx = x + sw, ty = y - h;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2f6b2c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 10, y - h * 0.5, tx, ty); ctx.stroke();
    ctx.fillStyle = '#4f9a45';
    if (g > 0.25) { ctx.beginPath(); ctx.ellipse(x - 12, y - h * 0.35, 13 * g, 5 * g, 0.5, 0, TAU); ctx.fill(); }
    const o = U.clamp((g - 0.6) / 0.4, 0, 1);
    if (o <= 0) { ctx.beginPath(); ctx.arc(tx, ty, 6, 0, TAU); ctx.fill(); return; }
    const r = 20 * U.ease.outBack(o);
    C.bloom(ctx, tx, ty, r * 5, '255,240,180', o * 0.8);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + t * 0.2;
      ctx.beginPath(); ctx.ellipse(tx + Math.cos(a) * r * 0.75, ty + Math.sin(a) * r * 0.75, r * 0.6, r * 0.3, a, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(tx, ty, r * 0.36, 0, TAU); ctx.fill(); ctx.stroke();
  }

  // ---------------- the static ----------------
  /** the dead channel he's been standing in; hole: a clearing (x, y, r) where the garden shows through */
  function noise(ctx, a, hole) {
    ctx.save();
    if (hole && hole.r > 0) {
      ctx.beginPath();
      ctx.rect(0, 0, 1280, 720);
      // a wobbly clearing, not a perfect circle
      for (let i = 0; i <= 40; i++) {
        const an = -(i / 40) * TAU, rr = hole.r * (1 + 0.07 * Math.sin(an * 5 + hole.t * 2) + 0.04 * Math.sin(an * 11 - hole.t * 3));
        const px = hole.x + Math.cos(an) * rr, py = hole.y + Math.sin(an) * rr * 0.75;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.clip('evenodd');
    }
    ctx.fillStyle = '#16161a';
    ctx.fillRect(0, 0, 1280, 720);
    MX.drawNoise(ctx, 0, 0, 1280, 720, a);
    ctx.restore();
  }
  /** a dark hollow round him so he reads against the snow */
  function hollow(ctx, x, y, r, a) {
    const g = ctx.createRadialGradient(x, y, 10, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,' + a + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  /** every so often he's someone else for a frame */
  function glimpses(S, dt, rate) {
    S.gT -= dt;
    if (S.look) { S.lookT -= dt; if (S.lookT <= 0) S.look = null; }
    if (S.gT <= 0 && rate > 0) {
      S.gT = U.rand(0.5, 1.1) / rate;
      if (LOOKS.length) {
        const d = LOOKS[(Math.random() * LOOKS.length) | 0];
        S.look = S.lk[d.id] || (S.lk[d.id] = new C.Actor(d, S.m.p.scale));
        S.lookT = U.rand(0.07, 0.14);
        Au().play('mxblip', 0.5, (Math.random() * 8) | 0);
      }
    }
    if (S.look) {
      S.look.at(S.m.x, S.m.y, S.m.f);
      S.look.p.set(S.m.p.pose, 999);
      S.look.update(dt);
    }
  }
  function him(S, scale, x) {
    S.m = new C.Actor(D, scale).at(x || 640, GY, 1).snap(K.idle);
    S.m.p.ownFace = true;
    S.m.update(0);
    S.lk = {}; S.gT = 0.4; S.look = null; S.lookT = 0;
  }
  function drawHim(ctx, S) {
    if (S.look) {
      S.look.draw(ctx);
      // and the noise tears through whoever it was
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 4; i++) ctx.fillRect(S.m.x - 70, S.m.y - U.rand(0, 200), 140, U.rand(2, 6));
    } else S.m.draw(ctx);
  }

  const shots = [
    {
      dur: 6.5,
      cap: 'MIXUP won. Or someone wearing him did. When the last match was over he was still standing in the static, flickering through faces that weren\'t his.',
      init(S) { FACE.k = 0; him(S, 1.7); Au().play('mxstatic', 0.6); },
      update(S, t, dt) {
        S.m.breathe(K.idle, t, 0.6);
        S.m.update(dt);
        glimpses(S, dt, 1.3);
        if (Math.random() < dt * 1.2) Au().play('mxstatic', 0.25);
      },
      draw(ctx, S) {
        noise(ctx, 0.95);
        hollow(ctx, 640, 470, 260, 0.75);
        drawHim(ctx, S);
        C.fx(ctx);
      },
    },
    {
      dur: 9.5,
      cap: 'But under the noise, something had been growing. Every face he stopped wearing left a little room.',
      init(S) {
        FACE.k = 0; him(S, 1.7);
        for (const f of FLOWERS) f.born = 99;
      },
      update(S, t, dt) {
        S.m.breathe(t < 4 ? K.idle : K.portrait, t, 0.6);
        S.m.update(dt);
        glimpses(S, dt, Math.max(0, 1.2 - t * 0.2));
        // the clearing opens from his feet; a flower comes up wherever it reaches
        const r = 1150 * U.ease.inOut(U.clamp((t - 0.8) / 8.4, 0, 1));
        S.hole = { x: 640, y: GY, r, t };
        for (const f of FLOWERS) {
          if (f.born < 99) continue;
          const dx = f.x - 640, dy = (f.dy) / 0.75;
          if (Math.sqrt(dx * dx + dy * dy) < r * 0.92) { f.born = t; if (Math.random() < 0.3) Au().play('click', 0.3); }
        }
        if (r > 40 && Math.random() < dt * 10) {
          const an = Math.random() * TAU;
          FX.add({ type: 'pixel', x: 640 + Math.cos(an) * r, y: GY + Math.sin(an) * r * 0.75, vx: U.rand(-20, 20), vy: U.rand(-60, -20), life: 0.6, size: U.rand(3, 6), fill: Math.random() < 0.5 ? '#ffffff' : '#9fcb8a', add: false });
        }
      },
      draw(ctx, S, t) {
        gardenBg(ctx, t);
        garden(ctx, t, false);
        drawHim(ctx, S);
        garden(ctx, t, true);
        C.fx(ctx);
        noise(ctx, 0.95, S.hole);
      },
    },
    {
      dur: 7.5,
      cap: 'Flowers came up where the static used to be. Nobody\'s colours. Just their own.',
      init(S) {
        FACE.k = 0; him(S, 1.6, 560);
        for (const f of FLOWERS) f.born = -10;
        S.petal = C.makeFall(46, { color: '#ffb3c6', speed: 40, wind: 26, sway: 30, petal: true, alpha: 0.85 });
      },
      update(S, t, dt) {
        // he walks a few steps, stops, and holds out a hand; a flower grows up to meet it
        if (t < 2.4) S.m.walk(dt, 70);
        else S.m.pose(t < 3.0 ? K.idle : K.reach, 4);
        S.m.update(dt);
        if (t > 3.3 && !S.bloomed) { S.bloomed = true; Au().play('chime', 0.5); }
      },
      draw(ctx, S, t) {
        gardenBg(ctx, t);
        garden(ctx, t, false);
        bigFlower(ctx, S, t);
        S.m.draw(ctx);
        garden(ctx, t, true);
        flutter(ctx, t, 4);
        C.fall(ctx, S.petal, 0, t);
        C.fx(ctx);
      },
    },
    {
      dur: 7.5,
      cap: 'And the sign on his face, the one that meant forever, everyone, all at once, finally settled into something smaller.',
      fadeIn: 0.4,
      init(S) {
        FACE.k = 0; him(S, 1.7);
        for (const f of FLOWERS) f.born = -10;
        S.petal = C.makeFall(30, { color: '#ffb3c6', speed: 40, wind: 26, sway: 30, petal: true, alpha: 0.85 });
        S.done = false;
      },
      update(S, t, dt) {
        S.m.breathe(K.idle, t, 0.4);
        S.m.update(dt);
        // a last fizz of static, then the ∞ lies down flat... and stands back up as a +
        FACE.jit = t > 1.6 && t < 2.6 ? 1 : 0;
        FACE.k = U.clamp((t - 2.4) / 2.6, 0, 1);
        if (t > 1.6 && !S.fz) { S.fz = true; Au().play('mxstatic', 0.4); }
        if (FACE.k >= 1 && !S.done) {
          S.done = true;
          Au().play('chime');
          const h = S.m.J.head;
          FX.ring(h.x, h.y, { r0: 8, r1: 90, life: 0.5, color: '255,255,255', w: 3 });
          for (let i = 0; i < 14; i++) { const a = Math.random() * TAU; FX.add({ type: 'glow', x: h.x, y: h.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.6, size: 10, size1: 1, color: '255,255,255' }); }
        }
      },
      draw(ctx, S, t) {
        const h = S.m.J.head, z = 2.7 + t * 0.04;
        ctx.save();
        ctx.translate(640, 330);
        ctx.scale(z, z);
        ctx.translate(-h.x, -h.y);
        gardenBg(ctx, t);
        garden(ctx, t, false);
        S.m.draw(ctx);
        // the static clings to his head while it changes
        if (FACE.jit) { ctx.save(); ctx.beginPath(); ctx.arc(h.x, h.y, 22, 0, TAU); ctx.clip(); MX.drawNoise(ctx, h.x - 40, h.y - 40, 80, 80, 0.35); ctx.restore(); }
        C.fx(ctx);
        ctx.restore();
        C.fall(ctx, S.petal, 0, t);
      },
    },
    {
      dur: 7,
      cap: 'Not infinite anymore. Just plus one: himself. It turned out that was plenty.',
      init(S) {
        FACE.k = 1; FACE.jit = 0; him(S, 2.0);
        S.m.snap(K.idle);
        for (const f of FLOWERS) f.born = -10;
        S.petal = C.makeFall(70, { color: '#ffb3c6', speed: 46, wind: 30, sway: 34, petal: true, alpha: 0.85 });
      },
      update(S, t, dt) {
        S.m.breathe(t < 1.6 ? K.idle : K.spread, t, 0.8);
        S.m.update(dt);
        if (Math.random() < dt * 6) FX.add({ type: 'glow', x: U.rand(0, 1280), y: U.rand(300, 600), vx: U.rand(-10, 10), vy: U.rand(-30, -10), life: 2.5, size: 6, size1: 1, color: '255,240,190' });
      },
      draw(ctx, S, t) {
        gardenBg(ctx, t, 0.5);
        garden(ctx, t, false);
        S.m.draw(ctx);
        garden(ctx, t, true);
        flutter(ctx, t, 6);
        C.fall(ctx, S.petal, 0, t);
        C.fx(ctx);
      },
    },
  ];

  D0.ending = { id: 'mixup', title: 'Plus One', def: D, music: 'ending', shots };
})();
