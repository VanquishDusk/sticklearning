/* Stick Legends — battle arenas, drawn in a clean minimalist "flash stickman" style:
   light paper backgrounds, flat colours and simple grey line art, so the fighters pop. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;
  const ly = SL.Camera.ly;
  const INK = SL.INK || '#1c1b1f';

  const Arenas = (SL.Arenas = {
    list: [],
    add(a) { this.list.push(a); return a; },
    get(id) { return this.list.find((a) => a.id === id) || this.list[0]; },
  });

  const BAND = 60; // depth of the walkable top surface below the ground line
  const TAU = Math.PI * 2;

  function wrap(v, span) { return ((v % span) + span) % span; }

  /** fill (and optionally outline) the current path */
  function paint(ctx, fill, line, w) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (line) {
      ctx.strokeStyle = line;
      ctx.lineWidth = w || 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  function flatSky(ctx, top, bottom, split) {
    ctx.fillStyle = top;
    ctx.fillRect(-10, -10, 1300, 740);
    if (bottom) {
      ctx.fillStyle = bottom;
      ctx.fillRect(-10, split || 430, 1300, 740);
    }
  }

  /** jagged hills drawn as one flat shape with a line along the top */
  function hills(ctx, seed, x0, x1, base, hmin, hmax, step, fill, line, lw) {
    const r = U.rng(seed);
    ctx.beginPath();
    ctx.moveTo(x0, base + 900);
    let x = x0;
    while (x <= x1 + step) {
      ctx.lineTo(x, base - U.lerp(hmin, hmax, r()));
      x += step * (0.6 + r() * 0.8);
    }
    ctx.lineTo(x, base + 900);
    ctx.closePath();
    paint(ctx, fill, line, lw);
  }

  /** a crowd of tiny stickmen: they bounce and throw their arms up with the hype */
  function stickCrowd(ctx, seed, x0, x1, y, rows, t, hype, colors) {
    const r = U.rng(seed);
    ctx.lineCap = 'round';
    for (let row = rows - 1; row >= 0; row--) {
      const yy = y - row * 26;
      const col = colors[row % colors.length];
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 3;
      for (let x = x0 + row * 9; x < x1; x += 22 + r() * 10) {
        const ph = r() * 10, sp = 6 + r() * 4, lively = r() < 0.6;
        const jump = Math.max(0, Math.sin(t * sp + ph)) * (1 + hype * 8) * (lively ? 1 : 0.3);
        const hy = yy - jump;
        const up = hype > 0.3 && lively;
        ctx.beginPath();
        ctx.arc(x, hy - 26, 5, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x, hy - 21); ctx.lineTo(x, hy - 6);
        ctx.moveTo(x - 4, hy + 6); ctx.lineTo(x, hy - 6); ctx.lineTo(x + 4, hy + 6);
        if (up) {
          const wv = Math.sin(t * 9 + ph) * 3;
          ctx.moveTo(x - 7 + wv, hy - 30); ctx.lineTo(x, hy - 18); ctx.lineTo(x + 7 - wv, hy - 30);
        } else {
          ctx.moveTo(x - 6, hy - 8); ctx.lineTo(x, hy - 18); ctx.lineTo(x + 6, hy - 8);
        }
        ctx.stroke();
      }
    }
  }

  /** flat little flame (3 tones) */
  function flame(ctx, x, y, s, t) {
    const cols = ['#e8481a', '#ff9a1f', '#ffe878'];
    for (let i = 0; i < 3; i++) {
      const k = 1 - i * 0.3, fl = Math.sin(t * 14 + i + x) * 0.12;
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.moveTo(x - 11 * s * k, y);
      ctx.quadraticCurveTo(x - 12 * s * k, y - 16 * s * k, x + fl * 30 * s, y - 34 * s * k);
      ctx.quadraticCurveTo(x + 12 * s * k, y - 16 * s * k, x + 11 * s * k, y);
      ctx.closePath();
      ctx.fill();
    }
  }

  /** ground strip shared by all arenas: flat top, ink edges, flat front face */
  function ground(ctx, W, top, face, seam) {
    ctx.fillStyle = face;
    ctx.fillRect(-1400, BAND, W + 2800, 1200);
    ctx.fillStyle = top;
    ctx.fillRect(-1400, -30, W + 2800, BAND + 30);
    if (seam) {
      ctx.strokeStyle = seam;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-1400, 14); ctx.lineTo(W + 1400, 14);
      ctx.stroke();
    }
    ctx.fillStyle = INK;
    ctx.fillRect(-1400, -32, W + 2800, 3);
    ctx.fillRect(-1400, BAND - 2, W + 2800, 4);
  }

  /** a floating slab platform: flat fill with an ink outline */
  function slab(ctx, p, fill, under, ink) {
    ctx.beginPath();
    ctx.moveTo(p.x - 6, p.y - 12);
    ctx.lineTo(p.x + p.w + 6, p.y - 12);
    ctx.lineTo(p.x + p.w - 8, p.y + 22);
    ctx.lineTo(p.x + 8, p.y + 22);
    ctx.closePath();
    paint(ctx, under, ink || INK, 3);
    ctx.beginPath();
    ctx.rect(p.x - 6, p.y - 12, p.w + 12, 10);
    paint(ctx, fill, ink || INK, 3);
  }

  // ============================================================
  // SKY COLOSSEUM — the grand tournament stage
  // ============================================================
  Arenas.add({
    id: 'colosseum',
    name: 'Sky Colosseum',
    sub: 'Where legends are crowned',
    width: 2800,
    platforms: [
      { x: 520, y: -230, w: 380 },
      { x: 1900, y: -230, w: 380 },
      { x: 1215, y: -440, w: 370 },
    ],
    theme: ['#e9a15a', '#5a4636'],
    init() { return { hype: 0.2 }; },
    ambient(dt, cam, st) {
      st.hype = Math.max(0.15, st.hype - dt * 0.08);
      if (Math.random() < dt * 4) {
        const v = cam.view();
        SL.FX.add({ type: 'petal', x: U.rand(v.x0 - 200, v.x1), y: v.y0 - 20, vx: U.rand(40, 120), vy: U.rand(50, 110), life: 9, size: U.rand(3, 5), rot: Math.random() * 6, vr: U.rand(-3, 3), color: U.pick(['240,150,170', '232,128,150']), add: false, alpha: 0.9, layer: Math.random() < 0.5 ? 0 : 1 });
      }
    },
    drawBg(ctx, cam, t, st) {
      cam.screen(ctx);
      flatSky(ctx, '#f6efe3', '#f1e6d4', 470);
      // big flat sun
      cam.layer(ctx, 0.03);
      ctx.fillStyle = '#fbdcb4';
      ctx.beginPath();
      ctx.arc(212, ly(300, 0.03), 110, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#f8cb94';
      ctx.beginPath();
      ctx.arc(212, ly(300, 0.03), 78, 0, TAU);
      ctx.fill();
      // drifting line clouds
      cam.layer(ctx, 0.08);
      ctx.strokeStyle = '#d9cbb6';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const x = -1000 + wrap(i * 260 + t * 7, 2340);
        const y = ly(i % 2 ? 260 : 340, 0.08) + Math.sin(i * 2.1) * 30;
        const w = 140 + (i % 3) * 60;
        ctx.beginPath();
        ctx.moveTo(x - w / 2, y);
        ctx.lineTo(x + w / 2, y);
        ctx.moveTo(x - w / 4, y - 12);
        ctx.lineTo(x + w / 3, y - 12);
        ctx.stroke();
      }
      // floating islands with tiny shrines
      cam.layer(ctx, 0.25);
      const r = U.rng(42);
      for (let i = 0; i < 6; i++) {
        const x = -800 + i * 420 + r() * 120, y = ly(400 + r() * 60, 0.25) + Math.sin(t * 0.6 + i) * 6, w = 110 + r() * 90;
        ctx.beginPath();
        ctx.moveTo(x - w / 2, y);
        ctx.lineTo(x + w / 2, y);
        ctx.lineTo(x + w * 0.15, y + w * 0.6);
        ctx.lineTo(x - w * 0.1, y + w * 0.45);
        ctx.closePath();
        paint(ctx, '#e7dccb', '#bfae98', 2);
        ctx.beginPath();
        ctx.rect(x - 16, y - 26, 32, 26);
        ctx.moveTo(x - 28, y - 24); ctx.lineTo(x, y - 44); ctx.lineTo(x + 28, y - 24);
        ctx.closePath();
        paint(ctx, '#e7dccb', '#bfae98', 2);
      }
      // colosseum stands: arches drawn in line art, a crowd of stickmen on top
      cam.layer(ctx, 0.72);
      const top = ly(392, 0.72), bot = ly(620, 0.72);
      stickCrowd(ctx, 7, -900, 3000, top - 2, 3, t, st.hype, ['#b9ab98', '#a8998a', '#978878']);
      ctx.fillStyle = '#e6d9c4';
      ctx.fillRect(-900, top, 3900, bot - top + 400);
      ctx.strokeStyle = '#bba78d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-900, top); ctx.lineTo(3000, top);
      ctx.moveTo(-900, top + 14); ctx.lineTo(3000, top + 14);
      for (let x = -880; x < 3000; x += 120) {
        ctx.moveTo(x + 20, bot + 300);
        ctx.lineTo(x + 20, top + 80);
        ctx.arc(x + 60, top + 80, 40, Math.PI, 0);
        ctx.lineTo(x + 100, bot + 300);
      }
      ctx.stroke();
      // banners: plain flat cloth
      for (let x = -700; x < 3000; x += 480) {
        const sway = Math.sin(t * 1.8 + x * 0.01) * 5;
        ctx.beginPath();
        ctx.moveTo(x - 26, top + 16);
        ctx.lineTo(x + 26, top + 16);
        ctx.lineTo(x + 26 + sway, top + 150);
        ctx.lineTo(x + sway, top + 134);
        ctx.lineTo(x - 26 + sway, top + 150);
        ctx.closePath();
        paint(ctx, Math.round(x / 480) % 2 ? '#e58a7a' : '#8aa6d8', null);
      }
      for (let x = -460; x < 3000; x += 960) {
        ctx.fillStyle = '#9c8a74';
        ctx.fillRect(x - 12, top - 14, 24, 12);
        flame(ctx, x, top - 14, 0.9, t);
      }
    },
    drawStage(ctx, cam, t) {
      cam.world(ctx);
      const W = this.width;
      ground(ctx, W, '#ece0cb', '#cdb999', '#d8c8ad');
      // simple tile ticks
      ctx.strokeStyle = '#d3c2a6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = -1400; x < W + 1400; x += 140) {
        const skew = (x - cam.x) * 0.12;
        ctx.moveTo(x, -28);
        ctx.lineTo(x + skew, BAND - 3);
      }
      ctx.stroke();
      ctx.strokeStyle = '#b6a283';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = -1400; x < W + 1400; x += 160) {
        ctx.moveTo(x, BAND + 50); ctx.lineTo(x + 30, BAND + 30); ctx.lineTo(x + 60, BAND + 50); ctx.lineTo(x + 30, BAND + 70); ctx.closePath();
      }
      ctx.stroke();
      // boundary pillars
      for (const px of [-70, W + 70]) {
        ctx.beginPath();
        ctx.rect(px - 60, -1200, 120, 1170);
        paint(ctx, '#e6d8c0', INK, 3);
        ctx.strokeStyle = '#c4b293';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = -30; i <= 30; i += 30) { ctx.moveTo(px + i, -1180); ctx.lineTo(px + i, -50); }
        ctx.stroke();
        ctx.beginPath();
        ctx.rect(px - 78, -60, 156, 30);
        ctx.rect(px - 78, -1215, 156, 30);
        paint(ctx, '#d9c7a8', INK, 3);
        flame(ctx, px, -1215, 1.6, t);
      }
      // platforms
      for (const p of this.platforms) slab(ctx, p, '#ece0cb', '#cdb999');
    },
    drawFront() {},
  });

  // ============================================================
  // CRIMSON CALDERA — fire domain
  // ============================================================
  const calderaCracks = (function () {
    const r = U.rng(77), out = [];
    for (let i = 0; i < 30; i++) {
      let x = r() * 4200 - 700, y = -22 + r() * (BAND + 10);
      const pts = [[x, y]];
      for (let j = 0; j < 4; j++) {
        x += 20 + r() * 50;
        y += (r() - 0.5) * 20;
        y = U.clamp(y, -24, BAND - 8);
        pts.push([x, y]);
      }
      out.push(pts);
    }
    return out;
  })();

  Arenas.add({
    id: 'caldera',
    name: 'Crimson Caldera',
    sub: 'The volcano never sleeps',
    width: 2800,
    platforms: [
      { x: 480, y: -250, w: 360 },
      { x: 1960, y: -250, w: 360 },
      { x: 1220, y: -470, w: 360 },
    ],
    theme: ['#e8481a', '#4a3a36'],
    init() { return { hype: 0 }; },
    ambient(dt, cam) {
      const v = cam.view();
      if (Math.random() < dt * 14) {
        SL.FX.add({ type: 'ember', x: U.rand(v.x0, v.x1), y: v.y1 + 10, vx: U.rand(-30, 60), vy: U.rand(-200, -90), drag: 0.2, life: U.rand(2.5, 5), size: U.rand(1.5, 3), color: '232,96,30', layer: Math.random() < 0.6 ? 0 : 1 });
      }
      if (Math.random() < dt * 8) {
        SL.FX.add({ type: 'flake', x: U.rand(v.x0, v.x1), y: v.y0 - 10, vx: U.rand(-20, 30), vy: U.rand(40, 80), life: 7, size: U.rand(1, 2.2), color: '120,108,104', add: false, alpha: 0.7, layer: 0 });
      }
    },
    drawBg(ctx, cam, t) {
      cam.screen(ctx);
      flatSky(ctx, '#f4e9e2', '#f1ddd0', 480);
      // volcano in the distance
      cam.layer(ctx, 0.05);
      const vx = -50, base = ly(560, 0.05), peak = ly(210, 0.05);
      // smoke: flat grey puffs rising from the crater
      ctx.fillStyle = '#ddd2cc';
      for (let i = 0; i < 10; i++) {
        const k = wrap(t * 0.05 + i / 10, 1);
        const px = vx + Math.sin(k * 4 + i) * 30 + k * 260, py = peak - 20 - k * 400, r = 18 + k * 80;
        ctx.globalAlpha = 1 - k;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(vx - 900, base + 300);
      ctx.lineTo(vx - 900, base);
      ctx.lineTo(vx - 70, peak);
      ctx.lineTo(vx + 75, peak);
      ctx.lineTo(vx + 900, base);
      ctx.lineTo(vx + 900, base + 300);
      ctx.closePath();
      paint(ctx, '#d6c7c0', '#b8a59c', 3);
      // lava streams: flat orange lines
      ctx.strokeStyle = '#ef7a3a';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (const s of [[-50, -320], [-10, -120], [40, 200], [60, 380]]) {
        ctx.beginPath();
        ctx.moveTo(vx + s[0] * 0.6, peak + 4);
        ctx.quadraticCurveTo(vx + s[1] * 0.5, peak + 140, vx + s[1], base - 20);
        ctx.stroke();
      }
      ctx.fillStyle = '#ef7a3a';
      ctx.fillRect(vx - 70, peak - 4, 145, 8);
      // lava bombs
      for (let i = 0; i < 5; i++) {
        const k = wrap(t * 0.35 + i * 0.21, 1.6);
        if (k > 1) continue;
        ctx.beginPath();
        ctx.arc(vx + (i - 2) * 140 * k, peak - 260 * Math.sin(k * Math.PI), 6, 0, TAU);
        ctx.fill();
      }
      // ridges
      cam.layer(ctx, 0.18);
      hills(ctx, 5, -1200, 1900, ly(540, 0.18), 40, 190, 60, '#e3d4cc', '#c3b0a6', 2.5);
      cam.layer(ctx, 0.33);
      hills(ctx, 9, -1200, 2400, ly(590, 0.33), 30, 150, 70, '#d5c3ba', '#b29d92', 2.5);
      // basalt spires + lavafalls
      cam.layer(ctx, 0.58);
      const r = U.rng(31);
      for (let i = 0; i < 16; i++) {
        const x = -700 + i * 240 + r() * 80, w = 50 + r() * 60, top = ly(310 + r() * 160, 0.58);
        if (i % 3 === 1) {
          const fx = x + w + 24;
          ctx.fillStyle = '#f08a3e';
          ctx.fillRect(fx, top + 40, 14, 900);
          ctx.fillStyle = '#ffc46a';
          for (let k = 0; k < 6; k++) ctx.fillRect(fx + 4, top + 40 + wrap(t * 200 + k * 90, 520), 6, 26);
        }
        ctx.beginPath();
        ctx.moveTo(x, top + 900);
        ctx.lineTo(x, top + 20);
        ctx.lineTo(x + w * 0.3, top);
        ctx.lineTo(x + w * 0.7, top + 8);
        ctx.lineTo(x + w, top + 30);
        ctx.lineTo(x + w, top + 900);
        ctx.closePath();
        paint(ctx, '#c4b0a6', '#9c8579', 2.5);
      }
    },
    drawStage(ctx, cam, t) {
      cam.world(ctx);
      const W = this.width;
      ground(ctx, W, '#d9cac2', '#a8958c', null);
      // column seams on the face
      ctx.strokeStyle = '#968279';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = -1400; x < W + 1400; x += 90) { ctx.moveTo(x, BAND + 2); ctx.lineTo(x + 8, BAND + 600); }
      ctx.stroke();
      // glowing cracks: flat orange line + light core
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const c of calderaCracks) {
        ctx.moveTo(c[0][0], c[0][1]);
        for (let i = 1; i < c.length; i++) ctx.lineTo(c[i][0], c[i][1]);
      }
      ctx.strokeStyle = '#e8601e';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,214,120,' + (0.5 + 0.4 * Math.sin(t * 2.2)) + ')';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // cliffs at the boundaries
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? -20 : W + 20;
        ctx.beginPath();
        ctx.moveTo(x0, -30);
        ctx.lineTo(x0 - side * 10, -300);
        ctx.lineTo(x0 + side * 40, -520);
        ctx.lineTo(x0 + side * 10, -800);
        ctx.lineTo(x0 + side * 70, -1300);
        ctx.lineTo(x0 + side * 900, -1300);
        ctx.lineTo(x0 + side * 900, BAND + 400);
        ctx.lineTo(x0, BAND + 400);
        ctx.closePath();
        paint(ctx, '#bba79d', INK, 3);
        ctx.fillStyle = '#f08a3e';
        ctx.fillRect(x0 + side * 60 - 5, -900, 10, 870);
      }
      // floating basalt platforms
      for (const p of this.platforms) {
        const r = U.rng(p.x | 0);
        ctx.beginPath();
        ctx.moveTo(p.x - 8, p.y - 4);
        let x = p.x + p.w;
        ctx.lineTo(x + 8, p.y - 4);
        while (x > p.x) {
          ctx.lineTo(x, p.y + 16 + r() * 50 * Math.sin(((x - p.x) / p.w) * Math.PI));
          x -= 30;
        }
        ctx.closePath();
        paint(ctx, '#a8958c', INK, 3);
        ctx.beginPath();
        ctx.rect(p.x - 8, p.y - 12, p.w + 16, 9);
        paint(ctx, '#d9cac2', INK, 3);
        ctx.strokeStyle = '#e8601e';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const cx = p.x + 50 + i * (p.w - 100) / 3;
          ctx.moveTo(cx, p.y + 2); ctx.lineTo(cx + 10, p.y + 14); ctx.lineTo(cx - 6, p.y + 26);
        }
        ctx.stroke();
      }
    },
    drawFront() {},
  });

  // ============================================================
  // GLACIER SANCTUM — ice domain under the aurora
  // ============================================================
  Arenas.add({
    id: 'glacier',
    name: 'Glacier Sanctum',
    sub: 'Silent ice beneath the aurora',
    width: 2800,
    platforms: [
      { x: 560, y: -220, w: 360 },
      { x: 1880, y: -220, w: 360 },
      { x: 1220, y: -430, w: 360 },
    ],
    theme: ['#2d8ee6', '#3a4a5c'],
    init() { return { hype: 0 }; },
    ambient(dt, cam) {
      const v = cam.view();
      if (Math.random() < dt * 30) {
        const layer = Math.random() < 0.6 ? 0 : 1;
        SL.FX.add({ type: 'flake', x: U.rand(v.x0 - 200, v.x1 + 100), y: v.y0 - 10, vx: U.rand(-40, 5), vy: U.rand(50, 110) * (layer ? 1.4 : 1), life: 9, size: U.rand(1.4, 2.8) * (layer ? 1.3 : 1), color: '150,190,222', add: false, alpha: 0.9, layer });
      }
    },
    drawBg(ctx, cam, t) {
      cam.screen(ctx);
      flatSky(ctx, '#eef4f8', '#e6f0f6', 470);
      // aurora: a few soft flat ribbons
      cam.layer(ctx, 0.04);
      const ribbons = [['#cdeee0', 0], ['#d6e2f6', 1], ['#e6dbf4', 2]];
      for (const rb of ribbons) {
        const ci = rb[1], y = ly(200 + ci * 34, 0.04);
        ctx.fillStyle = rb[0];
        ctx.beginPath();
        for (let x = -800; x <= 960; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.005 + t * 0.4 + ci * 1.7) * 40);
        for (let x = 960; x >= -800; x -= 40) ctx.lineTo(x, y + 34 + Math.sin(x * 0.005 + t * 0.4 + ci * 1.7) * 40 + Math.sin(x * 0.02 + t) * 6);
        ctx.closePath();
        ctx.fill();
      }
      // moon
      cam.layer(ctx, 0.02);
      ctx.beginPath();
      ctx.arc(288, ly(150, 0.02), 44, 0, TAU);
      paint(ctx, '#ffffff', '#b9cde0', 3);
      // line-art peaks
      cam.layer(ctx, 0.12);
      peaks(ctx, 21, -1000, 1500, ly(520, 0.12), 140, 300, 220, 380, '#e2edf5', '#b3c9dc');
      cam.layer(ctx, 0.28);
      peaks(ctx, 23, -1200, 2200, ly(590, 0.28), 90, 220, 180, 300, '#d4e5f1', '#9fb9d0');
      // crystal clusters
      cam.layer(ctx, 0.6);
      const r = U.rng(55);
      for (let i = 0; i < 14; i++) {
        const x = -700 + i * 260 + r() * 100, base = ly(620, 0.6);
        const n = 2 + Math.floor(r() * 3);
        for (let j = 0; j < n; j++) {
          const h = 120 + r() * 240, w = 26 + r() * 30, cx = x + j * 30 - n * 15, lean = (r() - 0.5) * 0.5;
          const tx = cx + lean * h;
          ctx.beginPath();
          ctx.moveTo(cx - w / 2, base + 200);
          ctx.lineTo(cx - w / 2, base);
          ctx.lineTo(tx - w / 2, base - h);
          ctx.lineTo(tx, base - h - w * 0.8);
          ctx.lineTo(tx + w / 2, base - h);
          ctx.lineTo(cx + w / 2, base);
          ctx.lineTo(cx + w / 2, base + 200);
          ctx.closePath();
          paint(ctx, '#e0eef8', '#a9c6de', 2.5);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx - w * 0.1, base - 10);
          ctx.lineTo(tx - w * 0.1, base - h + 4);
          ctx.stroke();
        }
      }
    },
    drawStage(ctx, cam, t) {
      cam.world(ctx);
      const W = this.width;
      ground(ctx, W, '#e8f3fa', '#a9c9e2', null);
      // frozen lake streaks
      ctx.strokeStyle = '#c4dcee';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = -1400; x < W + 1400; x += 260) {
        const sk = (x - cam.x) * 0.25;
        ctx.moveTo(x + 20, -20); ctx.lineTo(x + 50 + sk * 0.8, BAND - 12);
      }
      ctx.stroke();
      // face cracks
      ctx.strokeStyle = '#86aed0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = -1400; x < W + 1400; x += 180) {
        ctx.moveTo(x, BAND + 2); ctx.lineTo(x - 20, BAND + 90); ctx.lineTo(x + 10, BAND + 200);
        ctx.moveTo(x + 90, BAND + 90); ctx.lineTo(x - 20, BAND + 90);
      }
      ctx.stroke();
      // crystal walls at the boundaries
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? -20 : W + 20;
        for (let i = 5; i >= 0; i--) {
          const h = 700 + i * 120 + (i % 2) * 140, w = 80 + i * 20, cx = x0 + side * (30 + i * 70);
          ctx.beginPath();
          ctx.moveTo(cx - w / 2, -30);
          ctx.lineTo(cx - w / 2 - side * 20, -h);
          ctx.lineTo(cx - side * 20, -h - w * 0.9);
          ctx.lineTo(cx + w / 2 - side * 20, -h);
          ctx.lineTo(cx + w / 2, -30);
          ctx.closePath();
          paint(ctx, i % 2 ? '#cfe5f5' : '#e1eff9', INK, 3);
        }
      }
      // ice slab platforms with icicles
      for (const p of this.platforms) {
        const rr = U.rng(p.x | 0);
        ctx.beginPath();
        for (let x = p.x + 14; x < p.x + p.w - 10; x += 22 + rr() * 16) {
          const h = 14 + rr() * 34;
          ctx.moveTo(x - 6, p.y + 20); ctx.lineTo(x, p.y + 20 + h); ctx.lineTo(x + 6, p.y + 20);
        }
        paint(ctx, '#cfe5f5', '#3d8fd4', 2);
        slab(ctx, p, '#f2f9fd', '#cfe5f5');
      }
    },
    drawFront() {},
  });

  /** flat mountain peaks with a snow cap, outlined in a single soft line colour */
  function peaks(ctx, seed, x0, x1, base, hmin, hmax, wmin, wmax, fill, line) {
    const r = U.rng(seed);
    let x = x0;
    const list = [];
    while (x < x1) {
      const w = U.lerp(wmin, wmax, r()), h = U.lerp(hmin, hmax, r());
      list.push([x, w, h, x + w * (0.4 + r() * 0.2)]);
      x += w * (0.55 + r() * 0.3);
    }
    for (const q of list) {
      const px = q[3], py = base - q[2], w = q[1], h = q[2];
      ctx.beginPath();
      ctx.moveTo(q[0], base + 400);
      ctx.lineTo(q[0], base);
      ctx.lineTo(px, py);
      ctx.lineTo(q[0] + w, base);
      ctx.lineTo(q[0] + w, base + 400);
      ctx.closePath();
      paint(ctx, fill, line, 2.5);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + w * 0.16, py + h * 0.28);
      ctx.lineTo(px + w * 0.06, py + h * 0.22);
      ctx.lineTo(px - w * 0.02, py + h * 0.33);
      ctx.lineTo(px - w * 0.1, py + h * 0.24);
      ctx.closePath();
      paint(ctx, '#ffffff', line, 2);
    }
  }

  Arenas.stickCrowd = stickCrowd;
  Arenas.flame = flame;

  /** render an arena thumbnail into an offscreen canvas (menus) */
  const thumbs = new Map();
  Arenas.thumb = function (id, w, h) {
    const key = id + w + 'x' + h;
    if (thumbs.has(key)) return thumbs.get(key);
    const a = Arenas.get(id);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    const cam = new SL.Camera();
    cam.x = 1400;
    cam.y = -330 / 0.62;
    cam.z = 0.62;
    const sc = Math.max(w / 1280, h / 720);
    cam.base = function (cx) { cx.setTransform(sc, 0, 0, sc, (w - 1280 * sc) / 2, (h - 720 * sc) / 2); };
    try {
      const st = a.init();
      a.drawBg(ctx, cam, 3, st);
      a.drawStage(ctx, cam, 3, st);
      a.drawFront(ctx, cam, 3, st);
    } catch (e) { /* thumbnail is cosmetic */ }
    thumbs.set(key, c);
    return c;
  };
})();
