/* Stick Legends — battle arenas (big, layered, animated) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, Art = SL.Art;
  const ly = SL.Camera.ly;

  const Arenas = (SL.Arenas = {
    list: [],
    add(a) { this.list.push(a); return a; },
    get(id) { return this.list.find((a) => a.id === id) || this.list[0]; },
  });

  const BAND = 60; // depth of the walkable top surface below the ground line

  function wrap(v, span) { return ((v % span) + span) % span; }

  // ============================================================
  // SKY COLOSSEUM — the grand tournament stage at sunset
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
    theme: ['#ff8a5b', '#4b2366'],
    init() { return { hype: 0.2 }; },
    ambient(dt, cam, st) {
      st.hype = Math.max(0.15, st.hype - dt * 0.08);
      if (Math.random() < dt * 7) {
        const v = cam.view();
        SL.FX.add({ type: 'petal', x: U.rand(v.x0 - 200, v.x1), y: v.y0 - 20, vx: U.rand(40, 120), vy: U.rand(50, 110), life: 9, size: U.rand(3, 5), rot: Math.random() * 6, vr: U.rand(-3, 3), color: U.pick(['255,183,206', '255,210,225', '255,160,190']), add: false, alpha: 0.9, layer: Math.random() < 0.5 ? 0 : 1 });
      }
    },
    drawBg(ctx, cam, t, st) {
      cam.screen(ctx);
      Art.sky(ctx, [[0, '#17143a'], [0.3, '#47215f'], [0.55, '#ad3f6c'], [0.76, '#ff8058'], [1, '#ffcf86']]);
      // sun + rays
      cam.layer(ctx, 0.03);
      const sx = 42 + 170, sy = ly(330, 0.03);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.33 + Math.sin(t * 0.2 + i) * 0.04;
        ctx.fillStyle = 'rgba(255,210,160,0.045)';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(a - 0.06) * 1400, sy + Math.sin(a - 0.06) * 1400);
        ctx.lineTo(sx + Math.cos(a + 0.06) * 1400, sy + Math.sin(a + 0.06) * 1400);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      Art.sun(ctx, sx, sy, 92, '#fff6d6', '#ff9a5a', '255,150,90', false);
      // far clouds
      cam.layer(ctx, 0.08);
      for (let i = 0; i < 9; i++) {
        const x = -1000 + wrap(i * 260 + t * 7, 2340);
        const y = ly(i % 2 ? 300 : 390, 0.08) + Math.sin(i * 2.1) * 30;
        Art.cloud(ctx, x, y, 260 + (i % 3) * 80, 70 + (i % 2) * 30, 'rgba(255,190,170,0.5)', 'rgba(140,60,120,0.45)', 100 + i);
      }
      // floating islands with shrines
      cam.layer(ctx, 0.25);
      const r = U.rng(42);
      for (let i = 0; i < 6; i++) {
        const x = -800 + i * 420 + r() * 120, y = ly(400 + r() * 60, 0.25) + Math.sin(t * 0.6 + i) * 6, w = 110 + r() * 90;
        ctx.fillStyle = '#3a1c4a';
        ctx.beginPath();
        ctx.moveTo(x - w / 2, y);
        ctx.lineTo(x + w / 2, y);
        ctx.lineTo(x + w * 0.15, y + w * 0.7);
        ctx.lineTo(x - w * 0.1, y + w * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ff9d7a';
        ctx.fillRect(x - w / 2, y - 3, w, 4);
        // tiny shrine
        ctx.fillStyle = '#2b1238';
        ctx.fillRect(x - 18, y - 30, 36, 28);
        ctx.beginPath();
        ctx.moveTo(x - 30, y - 28); ctx.lineTo(x, y - 48); ctx.lineTo(x + 30, y - 28);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,200,120,0.8)';
        ctx.fillRect(x - 4, y - 20, 8, 12);
      }
      // near clouds
      cam.layer(ctx, 0.4);
      for (let i = 0; i < 7; i++) {
        const x = -900 + wrap(i * 420 + t * 14, 3000);
        Art.cloud(ctx, x, ly(470 + (i % 2) * 40, 0.4), 380, 90, 'rgba(255,170,150,0.55)', 'rgba(110,40,90,0.6)', 300 + i);
      }
      // colosseum stands
      cam.layer(ctx, 0.72);
      const top = ly(392, 0.72), bot = ly(620, 0.72);
      Art.crowd(ctx, 7, -900, 3000, top - 4, 3, t, st.hype, ['#4a2140', '#3a1834', '#2e1229']);
      let g = ctx.createLinearGradient(0, top, 0, bot);
      g.addColorStop(0, '#7c4458');
      g.addColorStop(1, '#3a1a2c');
      ctx.fillStyle = g;
      ctx.fillRect(-900, top, 3900, bot - top + 300);
      ctx.fillStyle = '#9c5a66';
      ctx.fillRect(-900, top - 2, 3900, 10);
      ctx.fillStyle = '#2a0f22';
      for (let x = -880; x < 3000; x += 120) {
        ctx.beginPath();
        ctx.moveTo(x + 18, bot + 200);
        ctx.lineTo(x + 18, top + 70);
        ctx.arc(x + 60, top + 70, 42, Math.PI, 0);
        ctx.lineTo(x + 102, bot + 200);
        ctx.closePath();
        ctx.fill();
      }
      for (let x = -700; x < 3000; x += 480) {
        Art.banner(ctx, x, top + 8, 56, 150, (x / 480) % 2 ? '#b8283a' : '#2a4fb8', '#ffcf6a', t, true);
      }
      for (let x = -460; x < 3000; x += 960) Art.brazier(ctx, x, top - 4, t, 1.2);
    },
    drawStage(ctx, cam, t, st) {
      cam.world(ctx);
      const W = this.width;
      // front face
      let g = ctx.createLinearGradient(0, BAND, 0, BAND + 520);
      g.addColorStop(0, '#6e4a33');
      g.addColorStop(0.2, '#4d3324');
      g.addColorStop(1, '#140c08');
      ctx.fillStyle = g;
      ctx.fillRect(-1400, BAND, W + 2800, 1000);
      // top surface
      g = ctx.createLinearGradient(0, -30, 0, BAND);
      g.addColorStop(0, '#b99168');
      g.addColorStop(0.35, '#e2c294');
      g.addColorStop(1, '#f3dcb0');
      ctx.fillStyle = g;
      ctx.fillRect(-1400, -30, W + 2800, BAND + 30);
      // tile seams (perspective)
      ctx.strokeStyle = 'rgba(110,72,45,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = -1400; x < W + 1400; x += 140) {
        const skew = (x - cam.x) * 0.12;
        ctx.moveTo(x, -30);
        ctx.lineTo(x + skew, BAND);
      }
      ctx.moveTo(-1400, 14); ctx.lineTo(W + 1400, 14);
      ctx.moveTo(-1400, 36); ctx.lineTo(W + 1400, 36);
      ctx.stroke();
      // sunset sheen
      ctx.globalCompositeOperation = 'lighter';
      g = ctx.createLinearGradient(0, -30, 0, BAND);
      g.addColorStop(0, 'rgba(255,140,90,0.25)');
      g.addColorStop(1, 'rgba(255,140,90,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-1400, -30, W + 2800, BAND + 30);
      ctx.globalCompositeOperation = 'source-over';
      // edge + trims
      ctx.fillStyle = '#fff1cf';
      ctx.fillRect(-1400, BAND - 2, W + 2800, 4);
      ctx.fillStyle = '#d9a640';
      ctx.fillRect(-1400, BAND + 16, W + 2800, 5);
      ctx.fillStyle = '#3a2418';
      for (let x = -1400; x < W + 1400; x += 160) {
        ctx.beginPath();
        ctx.moveTo(x, BAND + 50); ctx.lineTo(x + 30, BAND + 30); ctx.lineTo(x + 60, BAND + 50); ctx.lineTo(x + 30, BAND + 70);
        ctx.closePath();
        ctx.fill();
      }
      // boundary pillars
      for (const px of [-70, W + 70]) {
        g = ctx.createLinearGradient(px - 70, 0, px + 70, 0);
        g.addColorStop(0, '#5a3a2a');
        g.addColorStop(0.5, '#c99c6c');
        g.addColorStop(1, '#4a2e20');
        ctx.fillStyle = g;
        ctx.fillRect(px - 60, -1200, 120, 1260);
        ctx.fillStyle = 'rgba(60,30,20,0.35)';
        for (let i = -40; i <= 40; i += 20) ctx.fillRect(px + i - 2, -1200, 4, 1260);
        ctx.fillStyle = '#e8c48a';
        ctx.fillRect(px - 78, -40, 156, 40);
        ctx.fillRect(px - 78, -1210, 156, 30);
        Art.brazier(ctx, px, -1210, t, 1.6);
      }
      // platforms
      for (const p of this.platforms) {
        const cx = p.x + p.w / 2;
        const bob = Math.sin(t * 2 + p.x) * 5;
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.6 + 0.2 * Math.sin(t * 3 + p.x);
        ctx.drawImage(SL.glow('255,200,90', false), cx - 70, p.y + 30 + bob, 140, 110);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#ffd36a';
        ctx.beginPath();
        ctx.moveTo(cx, p.y + 52 + bob); ctx.lineTo(cx + 14, p.y + 80 + bob); ctx.lineTo(cx, p.y + 112 + bob); ctx.lineTo(cx - 14, p.y + 80 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff5d0';
        ctx.beginPath();
        ctx.moveTo(cx, p.y + 52 + bob); ctx.lineTo(cx + 5, p.y + 80 + bob); ctx.lineTo(cx, p.y + 112 + bob);
        ctx.closePath();
        ctx.fill();
        // slab
        g = ctx.createLinearGradient(0, p.y - 12, 0, p.y + 40);
        g.addColorStop(0, '#f6dfb2');
        g.addColorStop(0.25, '#c9a06e');
        g.addColorStop(1, '#5b3b28');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(p.x - 6, p.y - 12);
        ctx.lineTo(p.x + p.w + 6, p.y - 12);
        ctx.lineTo(p.x + p.w - 6, p.y + 26);
        ctx.lineTo(p.x + p.w - 40, p.y + 44);
        ctx.lineTo(p.x + 40, p.y + 44);
        ctx.lineTo(p.x + 6, p.y + 26);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#d9a640';
        ctx.fillRect(p.x + 4, p.y + 8, p.w - 8, 4);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255,210,120,' + (0.45 + 0.35 * Math.sin(t * 3 + p.x)) + ')';
        for (let x = p.x + 30; x < p.x + p.w - 30; x += 46) ctx.fillRect(x, p.y + 20, 22, 3);
        ctx.globalCompositeOperation = 'source-over';
      }
    },
    drawFront(ctx, cam, t) {
      cam.layer(ctx, 1.3);
      ctx.fillStyle = 'rgba(30,10,25,0.85)';
      for (const x of [292, 3348]) {
        ctx.fillRect(x - 70, -1600, 140, 2400);
        ctx.fillStyle = 'rgba(255,150,100,0.25)';
        ctx.fillRect(x + (x < 1000 ? 62 : -70), -1600, 8, 2400);
        ctx.fillStyle = 'rgba(30,10,25,0.85)';
      }
    },
  });

  // ============================================================
  // CRIMSON CALDERA — fire domain
  // ============================================================
  const calderaCracks = (function () {
    const r = U.rng(77), out = [];
    for (let i = 0; i < 46; i++) {
      let x = r() * 4200 - 700, y = -26 + r() * (BAND + 20);
      const pts = [[x, y]];
      for (let j = 0; j < 4; j++) {
        x += 20 + r() * 50;
        y += (r() - 0.5) * 20;
        y = U.clamp(y, -26, BAND - 4);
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
    theme: ['#ff6a1a', '#3a0b0b'],
    init() { return { hype: 0 }; },
    ambient(dt, cam) {
      const v = cam.view();
      if (Math.random() < dt * 22) {
        SL.FX.add({ type: 'ember', x: U.rand(v.x0, v.x1), y: v.y1 + 10, vx: U.rand(-30, 60), vy: U.rand(-200, -90), drag: 0.2, life: U.rand(2.5, 5), size: U.rand(1.5, 3.5), color: '255,120,40', layer: Math.random() < 0.6 ? 0 : 1 });
      }
      if (Math.random() < dt * 8) {
        SL.FX.add({ type: 'flake', x: U.rand(v.x0, v.x1), y: v.y0 - 10, vx: U.rand(-20, 30), vy: U.rand(40, 80), life: 7, size: U.rand(1, 2.2), color: '60,40,36', add: false, alpha: 0.7, layer: 0 });
      }
      for (const p of this.platforms) {
        if (Math.random() < dt * 1.5) {
          SL.FX.add({ type: 'fire', x: p.x + U.rand(40, p.w - 40), y: p.y + 46, vy: 40, ay: 900, life: 0.8, size: 5, size1: 2, layer: 0 });
        }
      }
    },
    drawBg(ctx, cam, t) {
      cam.screen(ctx);
      Art.sky(ctx, [[0, '#0d0306'], [0.42, '#360a0b'], [0.7, '#86200d'], [0.88, '#dd5218'], [1, '#ff9a3c']]);
      // volcano
      cam.layer(ctx, 0.05);
      const vx = 70 - 120, base = ly(560, 0.05), peak = ly(200, 0.05);
      // smoke plume
      for (let i = 0; i < 16; i++) {
        const k = wrap(t * 0.05 + i / 16, 1);
        const px = vx + Math.sin(k * 4 + i) * 30 + k * 260, py = peak - k * 420, r = 30 + k * 140;
        ctx.globalAlpha = (1 - k) * 0.55;
        ctx.drawImage(SL.smokeSprite(), px - r, py - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#1b0606';
      ctx.beginPath();
      ctx.moveTo(vx - 900, base);
      ctx.lineTo(vx - 70, peak);
      ctx.lineTo(vx - 30, peak + 14);
      ctx.lineTo(vx + 30, peak + 10);
      ctx.lineTo(vx + 75, peak);
      ctx.lineTo(vx + 900, base);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 2);
      ctx.drawImage(SL.glow('255,110,30', false), vx - 160, peak - 120, 320, 220);
      ctx.globalAlpha = 1;
      ctx.lineCap = 'round';
      const streams = [[-50, -320, 0.9], [-10, -120, 1], [40, 200, 0.8], [60, 380, 0.7]];
      for (const s of streams) {
        ctx.strokeStyle = 'rgba(255,' + (90 + 40 * Math.sin(t * 3 + s[0])) + ',20,0.75)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(vx + s[0] * 0.6, peak + 8);
        ctx.quadraticCurveTo(vx + s[1] * 0.5, peak + 140, vx + s[1], base - 20);
        ctx.stroke();
      }
      // lava bombs
      for (let i = 0; i < 5; i++) {
        const k = wrap(t * 0.35 + i * 0.21, 1.6);
        if (k > 1) continue;
        const bx = vx + (i - 2) * 140 * k, by = peak - 260 * Math.sin(k * Math.PI);
        ctx.drawImage(SL.glow('255,140,40', true), bx - 10, by - 10, 20, 20);
      }
      ctx.globalCompositeOperation = 'source-over';
      // ridges
      cam.layer(ctx, 0.18);
      Art.ridge(ctx, 5, -1200, 1900, ly(540, 0.18), 40, 190, 60, '#220707', 'rgba(255,90,30,0.55)', 2);
      cam.layer(ctx, 0.33);
      Art.ridge(ctx, 9, -1200, 2400, ly(580, 0.33), 30, 160, 70, '#160404', 'rgba(255,120,40,0.4)', 2);
      // basalt spires + lavafalls
      cam.layer(ctx, 0.58);
      const r = U.rng(31);
      for (let i = 0; i < 16; i++) {
        const x = -700 + i * 240 + r() * 80, w = 50 + r() * 60, top = ly(300 + r() * 160, 0.58);
        ctx.fillStyle = '#0e0403';
        ctx.beginPath();
        ctx.moveTo(x, top + 900);
        ctx.lineTo(x, top + 20);
        ctx.lineTo(x + w * 0.3, top);
        ctx.lineTo(x + w * 0.7, top + 8);
        ctx.lineTo(x + w, top + 30);
        ctx.lineTo(x + w, top + 900);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,90,25,0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.3, top + 30);
        for (let j = 1; j < 6; j++) ctx.lineTo(x + w * (0.3 + (j % 2) * 0.25), top + 30 + j * 40);
        ctx.stroke();
        if (i % 3 === 1) {
          const fx = x + w + 30;
          const lg = ctx.createLinearGradient(0, top, 0, top + 500);
          lg.addColorStop(0, 'rgba(255,200,80,0.95)');
          lg.addColorStop(1, 'rgba(255,60,10,0.2)');
          ctx.fillStyle = lg;
          ctx.fillRect(fx, top + 40, 14, 500);
          ctx.fillStyle = 'rgba(255,240,180,0.6)';
          for (let k = 0; k < 6; k++) {
            const yy = top + 40 + wrap(t * 200 + k * 90, 500);
            ctx.fillRect(fx + 3, yy, 6, 30);
          }
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.5;
          ctx.drawImage(SL.glow('255,90,20', false), fx - 60, top + 30, 134, 520);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    },
    drawStage(ctx, cam, t) {
      cam.world(ctx);
      const W = this.width;
      let g = ctx.createLinearGradient(0, BAND, 0, BAND + 500);
      g.addColorStop(0, '#2a1410');
      g.addColorStop(1, '#060202');
      ctx.fillStyle = g;
      ctx.fillRect(-1400, BAND, W + 2800, 1000);
      // basalt column seams on the face
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = -1400; x < W + 1400; x += 70) { ctx.moveTo(x, BAND); ctx.lineTo(x + 8, BAND + 600); }
      ctx.stroke();
      // lava veins on face
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,100,25,' + (0.55 + 0.25 * Math.sin(t * 2)) + ')';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = -1300; x < W + 1300; x += 330) {
        ctx.moveTo(x, BAND + 10);
        ctx.lineTo(x + 20, BAND + 60);
        ctx.lineTo(x - 10, BAND + 120);
        ctx.lineTo(x + 15, BAND + 200);
      }
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      // top surface
      g = ctx.createLinearGradient(0, -30, 0, BAND);
      g.addColorStop(0, '#2b1612');
      g.addColorStop(0.5, '#4a2a22');
      g.addColorStop(1, '#5c3428');
      ctx.fillStyle = g;
      ctx.fillRect(-1400, -30, W + 2800, BAND + 30);
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.6 + 0.3 * Math.sin(t * 2.2);
      ctx.strokeStyle = 'rgba(255,110,30,' + pulse + ')';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (const c of calderaCracks) {
        ctx.moveTo(c[0][0], c[0][1]);
        for (let i = 1; i < c.length; i++) ctx.lineTo(c[i][0], c[i][1]);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,120,' + pulse * 0.5 + ')';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.globalAlpha = 0.25;
      ctx.drawImage(SL.glow('255,80,20', false), -1400, BAND - 60, W + 2800, 160);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#ff7a2a';
      ctx.fillRect(-1400, BAND - 2, W + 2800, 3);
      // cliffs at boundaries
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? -20 : W + 20;
        ctx.fillStyle = '#120505';
        ctx.beginPath();
        ctx.moveTo(x0, BAND);
        ctx.lineTo(x0 - side * 10, -300);
        ctx.lineTo(x0 + side * 40, -520);
        ctx.lineTo(x0 + side * 10, -800);
        ctx.lineTo(x0 + side * 70, -1300);
        ctx.lineTo(x0 + side * 900, -1300);
        ctx.lineTo(x0 + side * 900, BAND + 400);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,100,30,0.6)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.globalCompositeOperation = 'lighter';
        const lg = ctx.createLinearGradient(0, -900, 0, BAND);
        lg.addColorStop(0, 'rgba(255,160,40,0.9)');
        lg.addColorStop(1, 'rgba(255,50,10,0.6)');
        ctx.fillStyle = lg;
        ctx.fillRect(x0 + side * 60, -900, 10, 960);
        ctx.globalCompositeOperation = 'source-over';
      }
      // floating basalt platforms
      for (const p of this.platforms) {
        const r = U.rng(p.x | 0);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.6;
        ctx.drawImage(SL.glow('255,90,20', false), p.x - 20, p.y + 10, p.w + 40, 110);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#24110d';
        ctx.beginPath();
        ctx.moveTo(p.x - 8, p.y - 10);
        ctx.lineTo(p.x + p.w + 8, p.y - 10);
        let x = p.x + p.w;
        const pts = [];
        while (x > p.x) {
          pts.push([x, p.y + 20 + r() * 60 * Math.sin(((x - p.x) / p.w) * Math.PI)]);
          x -= 30;
        }
        for (const q of pts) ctx.lineTo(q[0], q[1]);
        ctx.lineTo(p.x - 8, p.y + 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#5c3428';
        ctx.fillRect(p.x - 8, p.y - 12, p.w + 16, 8);
        ctx.fillStyle = '#ff7a2a';
        ctx.fillRect(p.x - 8, p.y - 4, p.w + 16, 2);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(255,110,30,' + (0.5 + 0.3 * Math.sin(t * 3 + p.x)) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const cx = p.x + 50 + i * (p.w - 100) / 3;
          ctx.moveTo(cx, p.y + 2);
          ctx.lineTo(cx + 10, p.y + 18);
          ctx.lineTo(cx - 6, p.y + 34);
        }
        ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
      }
    },
    drawFront(ctx, cam) {
      cam.screen(ctx);
      const g = ctx.createLinearGradient(0, 560, 0, 720);
      g.addColorStop(0, 'rgba(255,60,10,0)');
      g.addColorStop(1, 'rgba(255,60,10,0.18)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g;
      ctx.fillRect(0, 560, 1280, 160);
      ctx.globalCompositeOperation = 'source-over';
    },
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
    reflect: true,
    theme: ['#7fdcff', '#061633'],
    init() { return { hype: 0 }; },
    ambient(dt, cam) {
      const v = cam.view();
      if (Math.random() < dt * 40) {
        const layer = Math.random() < 0.6 ? 0 : 1;
        SL.FX.add({ type: 'flake', x: U.rand(v.x0 - 200, v.x1 + 100), y: v.y0 - 10, vx: U.rand(-40, 5), vy: U.rand(50, 110) * (layer ? 1.4 : 1), life: 9, size: U.rand(1.2, 2.8) * (layer ? 1.3 : 1), color: '235,248,255', add: false, alpha: 0.85, layer });
      }
      if (Math.random() < dt * 6) {
        SL.FX.add({ type: 'hot', x: U.rand(v.x0, v.x1), y: U.rand(-40, BAND), life: 0.5, size: 5, size1: 1, color: '170,230,255', layer: 0 });
      }
    },
    drawBg(ctx, cam, t) {
      cam.screen(ctx);
      Art.sky(ctx, [[0, '#01030c'], [0.38, '#061633'], [0.72, '#0d3557'], [1, '#2a7193']]);
      cam.layer(ctx, 0.01);
      Art.stars(ctx, 3, 170, t, -700, 700, -400, 150);
      cam.layer(ctx, 0.02);
      Art.moon(ctx, 28 + 260, ly(160, 0.02), 54, '140,190,255');
      cam.layer(ctx, 0.04);
      Art.aurora(ctx, t, -800, 900, ly(250, 0.04), 210, ['80,255,180', '90,170,255', '190,110,255'], 0.9);
      cam.layer(ctx, 0.12);
      Art.icePeaks(ctx, 21, -1000, 1500, ly(520, 0.12), 140, 300, 220, 380, '#9fc3e6', '#46689a', '#f2fbff');
      cam.layer(ctx, 0.28);
      Art.icePeaks(ctx, 23, -1200, 2200, ly(580, 0.28), 90, 220, 180, 300, '#5f87b8', '#223c66', '#d8efff');
      // crystal clusters
      cam.layer(ctx, 0.6);
      const r = U.rng(55);
      for (let i = 0; i < 14; i++) {
        const x = -700 + i * 260 + r() * 100, base = ly(600, 0.6);
        const n = 2 + Math.floor(r() * 3);
        for (let j = 0; j < n; j++) {
          const h = 120 + r() * 260, w = 26 + r() * 30, cx = x + j * 30 - n * 15, lean = (r() - 0.5) * 0.5;
          const tx = cx + lean * h;
          const g = ctx.createLinearGradient(cx - w, 0, cx + w, 0);
          g.addColorStop(0, 'rgba(70,140,210,0.75)');
          g.addColorStop(0.5, 'rgba(170,230,255,0.75)');
          g.addColorStop(1, 'rgba(40,90,170,0.8)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(cx - w / 2, base);
          ctx.lineTo(tx - w / 2, base - h);
          ctx.lineTo(tx, base - h - w * 0.8);
          ctx.lineTo(tx + w / 2, base - h);
          ctx.lineTo(cx + w / 2, base);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(230,250,255,0.6)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 1.5 + i);
        ctx.drawImage(SL.glow('110,200,255', false), x - 120, base - 300, 240, 340);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    },
    drawStage(ctx, cam, t) {
      cam.world(ctx);
      const W = this.width;
      let g = ctx.createLinearGradient(0, BAND, 0, BAND + 500);
      g.addColorStop(0, '#4f93c8');
      g.addColorStop(0.3, '#1d4f80');
      g.addColorStop(1, '#06162c');
      ctx.fillStyle = g;
      ctx.fillRect(-1400, BAND, W + 2800, 1000);
      ctx.strokeStyle = 'rgba(200,240,255,0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = -1400; x < W + 1400; x += 180) {
        ctx.moveTo(x, BAND); ctx.lineTo(x - 20, BAND + 90); ctx.lineTo(x + 10, BAND + 200);
        ctx.moveTo(x + 90, BAND + 90); ctx.lineTo(x - 20, BAND + 90);
      }
      ctx.stroke();
      // glossy frozen lake surface
      g = ctx.createLinearGradient(0, -30, 0, BAND);
      g.addColorStop(0, '#7fb8df');
      g.addColorStop(0.4, '#bfe6fb');
      g.addColorStop(1, '#e8f8ff');
      ctx.fillStyle = g;
      ctx.fillRect(-1400, -30, W + 2800, BAND + 30);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      for (let x = -1400; x < W + 1400; x += 260) {
        const sk = (x - cam.x) * 0.25;
        ctx.beginPath();
        ctx.moveTo(x, -30); ctx.lineTo(x + 50, -30); ctx.lineTo(x + 90 + sk, BAND); ctx.lineTo(x + 20 + sk, BAND);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(90,150,200,0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const r = U.rng(9);
      for (let i = 0; i < 40; i++) {
        let x = r() * (W + 1600) - 800, y = -20 + r() * (BAND + 10);
        ctx.moveTo(x, y);
        for (let j = 0; j < 3; j++) { x += 20 + r() * 40; y += (r() - 0.5) * 16; ctx.lineTo(x, U.clamp(y, -28, BAND - 2)); }
      }
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-1400, BAND - 2, W + 2800, 3);
      // crystal walls at boundaries
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? -20 : W + 20;
        for (let i = 0; i < 6; i++) {
          const h = 700 + i * 120 + (i % 2) * 140, w = 80 + i * 20, cx = x0 + side * (30 + i * 70);
          g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
          g.addColorStop(0, 'rgba(60,130,200,0.95)');
          g.addColorStop(0.5, 'rgba(190,240,255,0.95)');
          g.addColorStop(1, 'rgba(40,90,160,0.95)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(cx - w / 2, BAND);
          ctx.lineTo(cx - w / 2 - side * 20, -h);
          ctx.lineTo(cx - side * 20, -h - w * 0.9);
          ctx.lineTo(cx + w / 2 - side * 20, -h);
          ctx.lineTo(cx + w / 2, BAND);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(240,252,255,0.8)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      // ice slab platforms with icicles
      for (const p of this.platforms) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.45 + 0.15 * Math.sin(t * 2 + p.x);
        ctx.drawImage(SL.glow('120,210,255', false), p.x - 30, p.y - 30, p.w + 60, 120);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        g = ctx.createLinearGradient(0, p.y - 12, 0, p.y + 28);
        g.addColorStop(0, 'rgba(240,252,255,0.95)');
        g.addColorStop(0.3, 'rgba(160,215,250,0.85)');
        g.addColorStop(1, 'rgba(60,130,200,0.8)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(p.x - 6, p.y - 12);
        ctx.lineTo(p.x + p.w + 6, p.y - 12);
        ctx.lineTo(p.x + p.w, p.y + 24);
        ctx.lineTo(p.x, p.y + 24);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 2;
        ctx.stroke();
        const rr = U.rng(p.x | 0);
        ctx.fillStyle = 'rgba(190,235,255,0.9)';
        ctx.beginPath();
        for (let x = p.x + 14; x < p.x + p.w - 10; x += 22 + rr() * 16) {
          const h = 14 + rr() * 40;
          ctx.moveTo(x - 6, p.y + 24); ctx.lineTo(x, p.y + 24 + h); ctx.lineTo(x + 6, p.y + 24);
        }
        ctx.fill();
      }
    },
    drawFront(ctx, cam) {
      cam.screen(ctx);
      const g = ctx.createLinearGradient(0, 0, 0, 720);
      g.addColorStop(0, 'rgba(120,200,255,0.06)');
      g.addColorStop(1, 'rgba(120,200,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1280, 720);
    },
  });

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
