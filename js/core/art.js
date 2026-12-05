/* Stick Legends — reusable procedural painting helpers (skies, mountains, aurora, crowds...) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;

  const Art = (SL.Art = {
    sky(ctx, stops, y0, y1) {
      const g = ctx.createLinearGradient(0, y0 === undefined ? 0 : y0, 0, y1 === undefined ? 720 : y1);
      for (const s of stops) g.addColorStop(s[0], s[1]);
      ctx.fillStyle = g;
      ctx.fillRect(-10, -10, 1300, 740);
    },

    stars(ctx, seed, n, t, x0, x1, y0, y1) {
      const r = U.rng(seed);
      ctx.fillStyle = '#fff';
      for (let i = 0; i < n; i++) {
        const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
        const s = r() * 1.6 + 0.4, ph = r() * 10;
        ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1 + r() * 2) + ph));
        ctx.fillRect(x, y, s, s);
      }
      ctx.globalAlpha = 1;
    },

    /** aurora: soft wavy curtains plus a few shimmering light rays */
    aurora(ctx, t, x0, x1, y, h, colors, alpha) {
      ctx.globalCompositeOperation = 'lighter';
      const step = 28;
      const top = (x, ci) => y - h + Math.sin(x * 0.004 + t * 0.35 + ci * 1.7) * 55 + Math.sin(x * 0.011 - t * 0.6 + ci) * 22 + ci * 30;
      const len = (x) => h * (0.75 + 0.25 * Math.sin(x * 0.006 + t * 0.7));
      colors.forEach(function (c, ci) {
        const g = ctx.createLinearGradient(0, y - h, 0, y + h * 0.3);
        g.addColorStop(0, 'rgba(' + c + ',0)');
        g.addColorStop(0.55, 'rgba(' + c + ',' + 0.3 * alpha + ')');
        g.addColorStop(0.8, 'rgba(' + c + ',' + 0.5 * alpha + ')');
        g.addColorStop(1, 'rgba(' + c + ',0)');
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.moveTo(x0, top(x0, ci));
        for (let x = x0 + step; x <= x1 + step; x += step) ctx.lineTo(x, top(x, ci));
        for (let x = x1 + step; x >= x0; x -= step) ctx.lineTo(x, top(x, ci) + len(x));
        ctx.closePath();
        ctx.fill();
        // rays
        for (let x = x0 + ((ci * 37) % 40); x < x1; x += 40) {
          const k = 0.5 + 0.5 * Math.sin(x * 0.013 + t * 0.9 + ci * 2.2);
          if (k < 0.45) continue;
          ctx.globalAlpha = (k - 0.45) * 1.2;
          const w = 5 + 8 * k;
          ctx.fillRect(x, top(x, ci), w, len(x));
        }
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    },

    moon(ctx, x, y, r, glowRGB) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.55;
      ctx.drawImage(SL.glow(glowRGB || '150,200,255', false), x - r * 4, y - r * 4, r * 8, r * 8);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#bcd8f0');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(120,150,190,0.25)';
      [[0.3, -0.2, 0.22], [-0.35, 0.25, 0.16], [0.1, 0.45, 0.12], [-0.2, -0.45, 0.1]].forEach(function (c) {
        ctx.beginPath();
        ctx.arc(x + c[0] * r, y + c[1] * r, c[2] * r, 0, Math.PI * 2);
        ctx.fill();
      });
    },

    sun(ctx, x, y, r, inner, outer, glowRGB, stripes, skyCol) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.8;
      ctx.drawImage(SL.glow(glowRGB, false), x - r * 4.5, y - r * 4.5, r * 9, r * 9);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      const g = ctx.createLinearGradient(0, y - r, 0, y + r);
      g.addColorStop(0, inner);
      g.addColorStop(1, outer);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (stripes) {
        ctx.fillStyle = skyCol;
        for (let i = 0; i < 6; i++) {
          const yy = y + r * 0.15 + i * r * 0.15;
          ctx.fillRect(x - r, yy, r * 2, 2 + i * 1.6);
        }
      }
    },

    /** jagged mountain ridge silhouette */
    ridge(ctx, seed, x0, x1, base, hmin, hmax, step, fill, rim, rimW) {
      const r = U.rng(seed);
      ctx.beginPath();
      ctx.moveTo(x0, base + 600);
      ctx.lineTo(x0, base - U.lerp(hmin, hmax, r()));
      const pts = [];
      for (let x = x0; x <= x1 + step; x += step * (0.5 + r())) {
        const y = base - U.lerp(hmin, hmax, r());
        pts.push([x, y]);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(x1 + step * 2, base + 600);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (rim) {
        ctx.strokeStyle = rim;
        ctx.lineWidth = rimW || 2;
        ctx.beginPath();
        pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
        ctx.stroke();
      }
      return pts;
    },

    /** snowy peaks with lit + shadow faces */
    icePeaks(ctx, seed, x0, x1, base, hmin, hmax, wmin, wmax, lit, shade, snow) {
      const r = U.rng(seed);
      let x = x0;
      while (x < x1) {
        const w = U.lerp(wmin, wmax, r()), h = U.lerp(hmin, hmax, r());
        const px = x + w * (0.4 + r() * 0.2), py = base - h;
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.moveTo(x, base + 400); ctx.lineTo(x, base); ctx.lineTo(px, py); ctx.lineTo(px + w * 0.05, base + 400);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = lit;
        ctx.beginPath();
        ctx.moveTo(px, py); ctx.lineTo(x + w, base); ctx.lineTo(x + w, base + 400); ctx.lineTo(px - 2, base + 400);
        ctx.closePath(); ctx.fill();
        if (snow) {
          ctx.fillStyle = snow;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + w * 0.16, py + h * 0.28);
          ctx.lineTo(px + w * 0.06, py + h * 0.22);
          ctx.lineTo(px - w * 0.02, py + h * 0.33);
          ctx.lineTo(px - w * 0.1, py + h * 0.24);
          ctx.closePath();
          ctx.fill();
        }
        x += w * (0.55 + r() * 0.3);
      }
    },

    /** soft cloud bank made of overlapping circles */
    cloud(ctx, x, y, w, h, top, bottom, seed) {
      const r = U.rng(seed);
      const g = ctx.createLinearGradient(0, y - h, 0, y + h * 0.4);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      ctx.fillStyle = g;
      ctx.beginPath();
      const n = 7;
      for (let i = 0; i < n; i++) {
        const cx = x - w / 2 + (w * (i + 0.5)) / n + (r() - 0.5) * 20;
        const rr = h * (0.45 + r() * 0.55) * (1 - Math.abs(i - (n - 1) / 2) / n);
        ctx.moveTo(cx + rr, y);
        ctx.arc(cx, y, rr, 0, Math.PI * 2);
      }
      ctx.rect(x - w / 2 + 10, y, w - 20, h * 0.35);
      ctx.fill();
    },

    /** crowd silhouettes */
    crowd(ctx, seed, x0, x1, y, rows, t, hype, colors) {
      const r = U.rng(seed);
      for (let row = 0; row < rows; row++) {
        const yy = y - row * 20;
        ctx.fillStyle = colors[row % colors.length];
        ctx.beginPath();
        for (let x = x0; x < x1; x += 14 + r() * 8) {
          const ph = r() * 10, jump = Math.max(0, Math.sin(t * (6 + r() * 4) + ph)) * (1.5 + hype * 7) * (r() < 0.6 ? 1 : 0.3);
          const hy = yy - jump;
          ctx.moveTo(x + 7, hy - 14);
          ctx.arc(x, hy - 14, 6, 0, Math.PI * 2);
          ctx.rect(x - 7, hy - 8, 14, 22);
          if (hype > 0.35 && r() < 0.25) {
            ctx.rect(x + 4, hy - 26 - jump * 0.5, 3, 16);
          }
        }
        ctx.fill();
      }
    },

    /** vertical banner cloth with sway */
    banner(ctx, x, y, w, h, color, trim, t, emblem) {
      const sway = Math.sin(t * 1.8 + x * 0.01) * 6;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y);
      ctx.lineTo(x + w / 2, y);
      ctx.quadraticCurveTo(x + w / 2 + sway * 0.5, y + h * 0.6, x + w / 2 + sway, y + h);
      ctx.lineTo(x + sway, y + h - 18);
      ctx.lineTo(x - w / 2 + sway, y + h);
      ctx.quadraticCurveTo(x - w / 2 + sway * 0.5, y + h * 0.6, x - w / 2, y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 3;
      ctx.stroke();
      if (emblem) {
        ctx.fillStyle = trim;
        ctx.beginPath();
        const ey = y + h * 0.38;
        ctx.moveTo(x + sway * 0.3, ey - 14);
        ctx.lineTo(x + 11 + sway * 0.3, ey);
        ctx.lineTo(x + sway * 0.3, ey + 14);
        ctx.lineTo(x - 11 + sway * 0.3, ey);
        ctx.closePath();
        ctx.fill();
      }
    },

    /** simple torch / brazier flame drawn with additive glows */
    brazier(ctx, x, y, t, scale) {
      const s = scale || 1;
      ctx.fillStyle = '#2b1a10';
      ctx.beginPath();
      ctx.moveTo(x - 16 * s, y - 16 * s);
      ctx.lineTo(x + 16 * s, y - 16 * s);
      ctx.lineTo(x + 8 * s, y);
      ctx.lineTo(x - 8 * s, y);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const fl = U.noise(t * 6 + i * 3 + x);
        const fy = y - 16 * s - (8 + i * 7) * s - fl * 4;
        const r = (16 - i * 2.4) * s * (1 + fl * 0.2);
        ctx.globalAlpha = 0.7;
        ctx.drawImage(SL.glow(i < 2 ? '255,170,60' : '255,90,20', i < 1), x + fl * 4 * s - r, fy - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 0.35;
      ctx.drawImage(SL.glow('255,140,40', false), x - 90 * s, y - 110 * s, 180 * s, 180 * s);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    },

    vignette(ctx, a, color) {
      const g = ctx.createRadialGradient(640, 360, 250, 640, 360, 820);
      g.addColorStop(0, 'rgba(' + (color || '0,0,0') + ',0)');
      g.addColorStop(1, 'rgba(' + (color || '0,0,0') + ',' + a + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1280, 720);
    },

    /** anime speed lines radiating to a point */
    speedLines(ctx, cx, cy, n, alpha, color, inner) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color || '#fff';
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const w = 0.004 + Math.random() * 0.014;
        const r0 = (inner || 220) + Math.random() * 160, r1 = 1200;
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1);
        ctx.lineTo(cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1);
        ctx.closePath();
      }
      ctx.fill();
      ctx.globalAlpha = 1;
    },

    /** text with heavy outline (anime title style) */
    text(ctx, str, x, y, o) {
      o = o || {};
      const size = o.size || 32;
      ctx.font = (o.italic ? 'italic ' : '') + (o.weight || '') + ' ' + size + 'px ' + (o.font || 'Bangers, Impact, sans-serif');
      ctx.textAlign = o.align || 'center';
      ctx.textBaseline = o.base || 'alphabetic';
      ctx.lineJoin = 'round';
      if (o.shadow) {
        ctx.fillStyle = o.shadow;
        ctx.fillText(str, x + (o.sdx || 4), y + (o.sdy || 4));
      }
      if (o.stroke) {
        ctx.strokeStyle = o.stroke;
        ctx.lineWidth = o.sw || 6;
        ctx.strokeText(str, x, y);
      }
      ctx.fillStyle = o.color || '#fff';
      ctx.fillText(str, x, y);
      if (o.stroke2) {
        ctx.strokeStyle = o.stroke2;
        ctx.lineWidth = o.sw2 || 1.5;
        ctx.strokeText(str, x, y);
      }
      ctx.textBaseline = 'alphabetic';
    },
  });
})();
