/* Stick Legends — particles, glows, shockwaves, slash arcs, decals */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;
  const cache = new Map();

  /** cached radial glow sprite. rgb = "r,g,b" */
  function glow(rgb, hot) {
    const key = rgb + (hot ? '|h' : '');
    let c = cache.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (hot) {
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.18, 'rgba(' + rgb + ',0.95)');
      gr.addColorStop(0.5, 'rgba(' + rgb + ',0.32)');
      gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    } else {
      gr.addColorStop(0, 'rgba(' + rgb + ',1)');
      gr.addColorStop(0.4, 'rgba(' + rgb + ',0.45)');
      gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    cache.set(key, c);
    return c;
  }
  SL.glow = glow;

  function ramp(stops, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, Math.floor(t));
      const f = t - j, a = stops[j], b = stops[j + 1];
      out.push(glow([0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * f)).join(','), false));
    }
    return out;
  }
  let FIRE = null, FROST = null, SMOKE = null;
  const fireSpr = () => FIRE || (FIRE = ramp([[255, 252, 225], [255, 222, 100], [255, 150, 35], [245, 80, 18], [170, 30, 8], [70, 14, 8]], 16));
  const frostSpr = () => FROST || (FROST = ramp([[255, 255, 255], [215, 247, 255], [145, 220, 255], [80, 160, 255], [45, 90, 210]], 12));
  function smokeSpr() {
    if (SMOKE) return SMOKE;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,0.9)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.4)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    SMOKE = c;
    return c;
  }
  // tinted smoke sprites
  const smokeCache = new Map();
  function smokeTint(rgb) {
    let c = smokeCache.get(rgb);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + rgb + ',0.85)');
    gr.addColorStop(0.55, 'rgba(' + rgb + ',0.35)');
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    smokeCache.set(rgb, c);
    return c;
  }
  SL.smokeSprite = smokeSpr;

  const MAX = 2600;

  const FX = (SL.FX = {
    P: [],
    rings: [],
    slashes: [],
    lights: [],
    decals: [],
    texts: [],
    quality: 1,

    reset() {
      this.P.length = 0;
      this.rings.length = 0;
      this.slashes.length = 0;
      this.lights.length = 0;
      this.decals.length = 0;
      this.texts.length = 0;
    },

    add(o) {
      if (this.P.length >= MAX) return null;
      const p = {
        x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, ax: o.ax || 0, ay: o.ay || 0,
        drag: o.drag || 0, life: o.life || 0.6, t: 0,
        size: o.size || 6, size1: o.size1 === undefined ? (o.size || 6) : o.size1,
        color: o.color || '255,255,255', alpha: o.alpha === undefined ? 1 : o.alpha,
        type: o.type || 'glow', add: o.add === undefined ? true : o.add,
        rot: o.rot || 0, vr: o.vr || 0, layer: o.layer === undefined ? 1 : o.layer,
        floor: o.floor, fill: o.fill, seed: Math.random() * 100, len: o.len || 1,
      };
      this.P.push(p);
      return p;
    },

    ring(x, y, o) {
      this.rings.push({ x, y, r0: o.r0 || 10, r1: o.r1 || 120, t: 0, life: o.life || 0.4, color: o.color || '255,255,255', w: o.w || 6, flat: o.flat || 1, add: o.add !== false });
    },
    light(x, y, r, color, life, i) {
      this.lights.push({ x, y, r, color, t: 0, life: life || 0.3, i: i === undefined ? 0.8 : i });
    },
    slash(x, y, o) {
      this.slashes.push({
        x, y, r: o.r || 60, a0: o.a0, a1: o.a1, dir: o.dir || 1, color: o.color || '200,240,255',
        w: o.w || 18, t: 0, life: o.life || 0.28, tilt: o.tilt || 0, flat: o.flat || 1, core: o.core || '255,255,255',
      });
    },
    decal(x, y, w, type, life) {
      if (this.decals.length > 40) this.decals.shift();
      this.decals.push({ x, y, w, type, t: 0, life: life || 8, seed: Math.random() * 1000 });
    },
    text(x, y, str, color, size) {
      this.texts.push({ x, y, str, color: color || '#fff', size: size || 28, t: 0, life: 0.9 });
    },

    update(dt) {
      const P = this.P;
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        p.t += dt;
        if (p.t >= p.life) {
          P[i] = P[P.length - 1];
          P.pop();
          continue;
        }
        if (p.drag) {
          const d = Math.exp(-p.drag * dt);
          p.vx *= d;
          p.vy *= d;
        }
        p.vx += p.ax * dt;
        p.vy += p.ay * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.floor !== undefined && p.y > p.floor) {
          p.y = p.floor;
          p.vy *= -0.32;
          p.vx *= 0.55;
          p.vr *= 0.5;
        }
      }
      const step = (arr) => {
        for (let i = arr.length - 1; i >= 0; i--) {
          arr[i].t += dt;
          if (arr[i].t >= arr[i].life) arr.splice(i, 1);
        }
      };
      step(this.rings);
      step(this.slashes);
      step(this.lights);
      step(this.decals);
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.t += dt;
        t.y -= 40 * dt;
        if (t.t >= t.life) this.texts.splice(i, 1);
      }
    },

    draw(ctx, layer) {
      const P = this.P;
      let add = null;
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        if (p.layer !== layer) continue;
        const k = p.t / p.life;
        if (p.add !== add) {
          ctx.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
          add = p.add;
        }
        const s = p.size + (p.size1 - p.size) * k;
        if (s <= 0.2) continue;
        switch (p.type) {
          case 'fire': {
            const spr = fireSpr();
            const img = spr[Math.min(spr.length - 1, (k * spr.length) | 0)];
            ctx.globalAlpha = p.alpha * (k < 0.08 ? k / 0.08 : 1) * (1 - k * 0.5);
            ctx.drawImage(img, p.x - s, p.y - s, s * 2, s * 2);
            break;
          }
          case 'frost': {
            const spr = frostSpr();
            const img = spr[Math.min(spr.length - 1, (k * spr.length) | 0)];
            ctx.globalAlpha = p.alpha * (1 - k);
            ctx.drawImage(img, p.x - s, p.y - s, s * 2, s * 2);
            break;
          }
          case 'glow': {
            ctx.globalAlpha = p.alpha * (1 - k);
            ctx.drawImage(glow(p.color, false), p.x - s, p.y - s, s * 2, s * 2);
            break;
          }
          case 'hot': {
            ctx.globalAlpha = p.alpha * (1 - k);
            ctx.drawImage(glow(p.color, true), p.x - s, p.y - s, s * 2, s * 2);
            break;
          }
          case 'ember': {
            const fl = 0.6 + 0.4 * Math.sin(p.t * 25 + p.seed);
            ctx.globalAlpha = p.alpha * (1 - k) * fl;
            ctx.drawImage(glow(p.color, true), p.x - s, p.y - s, s * 2, s * 2);
            break;
          }
          case 'spark': {
            const sp = Math.hypot(p.vx, p.vy) + 1;
            const L = Math.min(60, sp * 0.035 * p.len + s);
            ctx.globalAlpha = p.alpha * (1 - k);
            ctx.strokeStyle = 'rgb(' + p.color + ')';
            ctx.lineWidth = Math.max(1, s * 0.35);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - (p.vx / sp) * L, p.y - (p.vy / sp) * L);
            ctx.stroke();
            break;
          }
          case 'smoke': {
            ctx.globalAlpha = p.alpha * (1 - k) * (k < 0.15 ? k / 0.15 : 1);
            ctx.drawImage(smokeTint(p.color), p.x - s, p.y - s, s * 2, s * 2);
            break;
          }
          case 'shard': {
            ctx.globalAlpha = p.alpha * (k > 0.7 ? (1 - k) / 0.3 : 1);
            const c = Math.cos(p.rot), sn = Math.sin(p.rot);
            const pts = [[s, 0], [-s * 0.55, s * 0.32], [-s * 0.3, -s * 0.36]];
            ctx.beginPath();
            for (let j = 0; j < 3; j++) {
              const X = p.x + pts[j][0] * c - pts[j][1] * sn;
              const Y = p.y + pts[j][0] * sn + pts[j][1] * c;
              if (j === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
            }
            ctx.closePath();
            ctx.fillStyle = p.fill || 'rgba(190,240,255,0.85)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.9)';
            ctx.lineWidth = 1;
            ctx.stroke();
            break;
          }
          case 'rock': {
            ctx.globalAlpha = p.alpha * (k > 0.75 ? (1 - k) / 0.25 : 1);
            const c = Math.cos(p.rot), sn = Math.sin(p.rot);
            ctx.beginPath();
            for (let j = 0; j < 5; j++) {
              const a = (j / 5) * Math.PI * 2;
              const rr = s * (0.7 + 0.3 * Math.sin(j * 2.3 + p.seed));
              const X = Math.cos(a) * rr, Y = Math.sin(a) * rr;
              const wx = p.x + X * c - Y * sn, wy = p.y + X * sn + Y * c;
              if (j === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
            }
            ctx.closePath();
            ctx.fillStyle = p.fill || '#2a1c18';
            ctx.fill();
            ctx.strokeStyle = 'rgba(' + p.color + ',0.9)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            break;
          }
          case 'flake': {
            ctx.globalAlpha = p.alpha * (1 - k * k);
            ctx.fillStyle = 'rgb(' + p.color + ')';
            ctx.beginPath();
            ctx.arc(p.x, p.y, s, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'petal': {
            ctx.globalAlpha = p.alpha * (k > 0.8 ? (1 - k) / 0.2 : 1);
            ctx.fillStyle = 'rgb(' + p.color + ')';
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, s, s * 0.5 * Math.abs(Math.sin(p.rot * 1.7)) + 0.6, p.rot, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'line': {
            ctx.globalAlpha = p.alpha * (1 - k);
            ctx.strokeStyle = 'rgb(' + p.color + ')';
            ctx.lineWidth = s;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + Math.cos(p.rot) * p.len, p.y + Math.sin(p.rot) * p.len);
            ctx.stroke();
            break;
          }
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    },

    drawOverlay(ctx) {
      // rings
      for (const r of this.rings) {
        const k = r.t / r.life;
        const e = U.ease.out(k);
        const rad = r.r0 + (r.r1 - r.r0) * e;
        ctx.globalCompositeOperation = r.add ? 'lighter' : 'source-over';
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = 'rgb(' + r.color + ')';
        ctx.lineWidth = Math.max(0.5, r.w * (1 - k * 0.7));
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, rad, rad * r.flat, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // slashes
      for (const s of this.slashes) this.drawSlash(ctx, s);
      // lights
      ctx.globalCompositeOperation = 'lighter';
      for (const l of this.lights) {
        const k = l.t / l.life;
        ctx.globalAlpha = l.i * (1 - k) * (1 - k);
        const r = l.r * (0.8 + 0.4 * k);
        ctx.drawImage(glow(l.color, false), l.x - r, l.y - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      // floating texts
      for (const t of this.texts) {
        const k = t.t / t.life;
        const sc = k < 0.15 ? 0.6 + (k / 0.15) * 0.5 : 1.1 - (k - 0.15) * 0.15;
        ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
        ctx.font = 'italic ' + Math.round(t.size * sc) + 'px Bangers, Impact, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.strokeText(t.str, t.x, t.y);
        ctx.fillStyle = t.color;
        ctx.fillText(t.str, t.x, t.y);
      }
      ctx.globalAlpha = 1;
    },

    drawSlash(ctx, s) {
      const k = s.t / s.life;
      const rev = U.ease.out(U.clamp(k / 0.3, 0, 1));
      const fade = k < 0.3 ? 1 : 1 - (k - 0.3) / 0.7;
      const a0 = s.a0, a1 = s.a0 + (s.a1 - s.a0) * rev;
      const r = s.r * (1 + k * 0.12);
      const N = 20;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(s.dir, 1);
      ctx.rotate(s.tilt);
      ctx.scale(1, s.flat);
      ctx.globalCompositeOperation = 'lighter';
      const draw = (w, col, alpha) => {
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const a = a0 + (a1 - a0) * (i / N);
          const X = Math.cos(a) * r, Y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
        }
        for (let i = N; i >= 0; i--) {
          const f = i / N;
          const a = a0 + (a1 - a0) * f;
          const th = w * Math.pow(Math.sin(Math.PI * Math.min(1, f * 1.15)), 0.7) * (0.4 + 0.6 * f);
          const rr = r - th;
          ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgb(' + col + ')';
        ctx.fill();
      };
      draw(s.w * 1.6, s.color, 0.35 * fade);
      draw(s.w, s.color, 0.8 * fade);
      draw(s.w * 0.4, s.core, 0.95 * fade);
      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    },

    drawDecals(ctx) {
      for (const d of this.decals) {
        const k = d.t / d.life;
        const a = k > 0.7 ? (1 - k) / 0.3 : 1;
        if (d.type === 'scorch') {
          ctx.globalAlpha = 0.75 * a;
          const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.w);
          g.addColorStop(0, 'rgba(10,4,2,0.95)');
          g.addColorStop(0.6, 'rgba(25,8,4,0.6)');
          g.addColorStop(1, 'rgba(25,8,4,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 3, d.w, d.w * 0.16, 0, 0, Math.PI * 2);
          ctx.fill();
          // glowing embers in the crater
          ctx.globalCompositeOperation = 'lighter';
          const heat = Math.max(0, 1 - k * 2.2);
          if (heat > 0) {
            ctx.globalAlpha = heat * 0.8;
            ctx.drawImage(glow('255,110,30', false), d.x - d.w * 0.7, d.y - d.w * 0.12, d.w * 1.4, d.w * 0.3);
          }
          ctx.globalCompositeOperation = 'source-over';
        } else if (d.type === 'frost') {
          ctx.globalAlpha = 0.7 * a;
          const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.w);
          g.addColorStop(0, 'rgba(235,252,255,0.95)');
          g.addColorStop(0.6, 'rgba(160,220,255,0.55)');
          g.addColorStop(1, 'rgba(160,220,255,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 2, d.w, d.w * 0.12, 0, 0, Math.PI * 2);
          ctx.fill();
          // little crystal sparkles
          const r = U.rng(d.seed | 0);
          ctx.strokeStyle = 'rgba(255,255,255,0.8)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const px = d.x + (r() - 0.5) * d.w * 1.4, h = 4 + r() * 12;
            ctx.moveTo(px, d.y);
            ctx.lineTo(px + (r() - 0.5) * 6, d.y - h);
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    },

    // ---------------- presets ----------------
    fireBurst(x, y, n, spd, scale) {
      n = Math.round((n || 20) * this.quality);
      spd = spd || 300;
      scale = scale || 1;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = (0.25 + Math.random() * 0.75) * spd;
        this.add({ type: 'fire', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, ay: -260, drag: 3, life: U.rand(0.3, 0.75), size: U.rand(10, 24) * scale, size1: U.rand(2, 7) * scale });
      }
      for (let i = 0; i < n * 0.6; i++) {
        const a = Math.random() * Math.PI * 2, s = (0.4 + Math.random()) * spd * 1.4;
        this.add({ type: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, ay: 500, drag: 2, life: U.rand(0.25, 0.6), size: U.rand(2, 5), color: '255,200,90' });
      }
      for (let i = 0; i < n * 0.25; i++) {
        this.add({ type: 'smoke', x: x + U.rand(-10, 10) * scale, y: y + U.rand(-10, 10) * scale, vx: U.rand(-60, 60), vy: U.rand(-120, -40), drag: 1.5, life: U.rand(0.8, 1.4), size: 14 * scale, size1: 40 * scale, color: '40,24,20', add: false, alpha: 0.55, layer: 0 });
      }
    },
    flame(x, y, scale, vx, vy, layer) {
      this.add({ type: 'fire', x, y, vx: (vx || 0) + U.rand(-30, 30), vy: (vy || 0) + U.rand(-120, -40), ay: -200, drag: 2, life: U.rand(0.25, 0.55), size: U.rand(8, 16) * (scale || 1), size1: 2, layer: layer === undefined ? 1 : layer });
    },
    embers(x, y, n, spread) {
      for (let i = 0; i < n; i++) {
        this.add({ type: 'ember', x: x + U.rand(-spread, spread), y: y + U.rand(-spread, spread), vx: U.rand(-60, 60), vy: U.rand(-160, -40), drag: 0.8, ay: -40, life: U.rand(0.6, 1.3), size: U.rand(2, 4.5), color: '255,140,40' });
      }
    },
    iceBurst(x, y, n, spd, scale) {
      n = Math.round((n || 16) * this.quality);
      spd = spd || 380;
      scale = scale || 1;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = (0.3 + Math.random() * 0.8) * spd;
        this.add({ type: 'shard', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, ay: 1400, drag: 0.6, life: U.rand(0.5, 1.0), size: U.rand(5, 13) * scale, rot: Math.random() * 6, vr: U.rand(-14, 14), add: false, floor: 0, fill: Math.random() < 0.5 ? 'rgba(200,245,255,0.9)' : 'rgba(120,200,255,0.85)' });
      }
      for (let i = 0; i < n * 0.8; i++) {
        const a = Math.random() * Math.PI * 2, s = Math.random() * spd * 0.6;
        this.add({ type: 'frost', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 3, life: U.rand(0.3, 0.7), size: U.rand(10, 22) * scale, size1: 4 });
      }
      for (let i = 0; i < n * 0.4; i++) {
        this.add({ type: 'smoke', x: x + U.rand(-12, 12), y: y + U.rand(-12, 12), vx: U.rand(-50, 50), vy: U.rand(-40, 10), drag: 1.5, life: U.rand(0.7, 1.2), size: 14 * scale, size1: 38 * scale, color: '200,235,255', add: false, alpha: 0.35, layer: 0 });
      }
    },
    frostMist(x, y, n, spread) {
      for (let i = 0; i < n; i++) {
        this.add({ type: 'frost', x: x + U.rand(-spread, spread), y: y + U.rand(-spread, spread), vx: U.rand(-30, 30), vy: U.rand(-60, 10), drag: 1, life: U.rand(0.4, 0.9), size: U.rand(4, 9), size1: 1 });
      }
    },
    sparks(x, y, n, color, dir, spread, spd) {
      for (let i = 0; i < n; i++) {
        const a = (dir === undefined ? Math.random() * Math.PI * 2 : dir + U.rand(-spread, spread));
        const s = U.rand(0.4, 1) * (spd || 700);
        this.add({ type: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 4, ay: 300, life: U.rand(0.15, 0.4), size: U.rand(3, 6), color: color || '255,255,255', len: 1.4 });
      }
    },
    hitSpark(x, y, dir, rgb, power) {
      power = power || 1;
      this.add({ type: 'hot', x, y, life: 0.16, size: 50 * power, size1: 70 * power, color: rgb });
      this.sparks(x, y, Math.round(8 + 8 * power), '255,255,255', dir > 0 ? 0 : Math.PI, 0.9, 900 * power);
      this.sparks(x, y, Math.round(5 + 6 * power), rgb, dir > 0 ? 0 : Math.PI, 1.3, 600 * power);
      this.ring(x, y, { r0: 6, r1: 50 + 40 * power, life: 0.22, color: rgb, w: 5 });
      // anime star-burst lines
      for (let i = 0; i < 4 + power * 3; i++) {
        const a = Math.random() * Math.PI * 2;
        this.add({ type: 'line', x: x + Math.cos(a) * 12, y: y + Math.sin(a) * 12, rot: a, len: U.rand(40, 90) * power, size: U.rand(2, 4), life: 0.12, color: '255,255,255' });
      }
    },
    dust(x, y, n, dir) {
      for (let i = 0; i < n; i++) {
        this.add({ type: 'smoke', x: x + U.rand(-14, 14), y: y - 4, vx: (dir || U.sign(Math.random() - 0.5)) * U.rand(30, 220), vy: U.rand(-60, -10), drag: 3, life: U.rand(0.35, 0.7), size: U.rand(6, 10), size1: U.rand(16, 26), color: '190,170,150', add: false, alpha: 0.45, layer: 0 });
      }
    },
    steam(x, y, n) {
      for (let i = 0; i < n; i++) {
        this.add({ type: 'smoke', x: x + U.rand(-20, 20), y: y + U.rand(-20, 20), vx: U.rand(-150, 150), vy: U.rand(-200, -40), drag: 2, life: U.rand(0.7, 1.4), size: U.rand(10, 18), size1: U.rand(40, 70), color: '235,240,245', add: false, alpha: 0.6 });
      }
    },
    debris(x, y, n, rgb) {
      for (let i = 0; i < n; i++) {
        this.add({ type: 'rock', x: x + U.rand(-30, 30), y: y - 4, vx: U.rand(-420, 420), vy: U.rand(-850, -300), ay: 2000, life: U.rand(0.7, 1.3), size: U.rand(4, 10), rot: Math.random() * 6, vr: U.rand(-12, 12), add: false, floor: y, color: rgb || '255,120,40', layer: 1 });
      }
    },
  });
})();
