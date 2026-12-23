/* Stick Legends — particles, glows, shockwaves, slash arcs, decals */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;
  const cache = new Map();

  /**
   * Flat-style "glow": a hard-edged disc. hot = solid core, otherwise a faint flat halo.
   * rgb = "r,g,b". Kept as a cached sprite so old call sites keep working.
   */
  function glow(rgb, hot) {
    const key = rgb + (hot ? '|h' : '');
    let c = cache.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(' + rgb + ',' + (hot ? 1 : 0.22) + ')';
    g.beginPath();
    g.arc(32, 32, hot ? 13 : 24, 0, Math.PI * 2);
    g.fill();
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
      out.push('rgb(' + [0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * f)).join(',') + ')');
    }
    return out;
  }
  const FIRE = ramp([[255, 236, 120], [255, 196, 46], [255, 138, 29], [234, 74, 28], [150, 52, 40], [90, 80, 80]], 12);
  const FROST = ramp([[214, 240, 255], [160, 214, 250], [104, 182, 240], [70, 150, 225]], 10);
  SL.FX_RAMPS = { FIRE, FROST };
  function smokeSpr() { return glow('120,120,120', false); }
  SL.smokeSprite = smokeSpr;
  function disc(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const MAX = 2600;

  const FX = (SL.FX = {
    P: [],
    rings: [],
    slashes: [],
    arcs: [],
    lights: [],
    decals: [],
    texts: [],
    quality: 1,

    reset() {
      this.P.length = 0;
      this.rings.length = 0;
      this.slashes.length = 0;
      this.arcs.length = 0;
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
        floor: o.floor, fill: o.fill, edge: o.edge, seed: Math.random() * 100, len: o.len || 1,
        ch: o.ch, flat: 0,
      };
      // a champion skin's colours: whatever the skinned fighter spawns is recoloured to match
      const T = this.tint;
      if (T) {
        p.color = T.c(p.color);
        if (p.fill) p.fill = T.c(p.fill);
        if (p.edge) p.edge = T.c(p.edge);
        if (p.type === 'fire') p.ramp = T.fire;
        else if (p.type === 'frost') p.ramp = T.frost;
      }
      this.P.push(p);
      return p;
    },

    ring(x, y, o) {
      const T = this.tint;
      this.rings.push({ x, y, r0: o.r0 || 10, r1: o.r1 || 120, t: 0, life: o.life || 0.4, color: T ? T.c(o.color || '255,255,255') : o.color || '255,255,255', w: o.w || 6, flat: o.flat || 1, add: o.add !== false });
    },
    light(x, y, r, color, life, i) {
      if (this.tint) color = this.tint.c(color);
      this.lights.push({ x, y, r, color, t: 0, life: life || 0.3, i: i === undefined ? 0.8 : i });
    },
    slash(x, y, o) {
      const T = this.tint;
      this.slashes.push({
        x, y, r: o.r || 60, a0: o.a0, a1: o.a1, dir: o.dir || 1, color: T ? T.c(o.color || '200,240,255') : o.color || '200,240,255',
        w: o.w || 18, t: 0, life: o.life || 0.28, tilt: o.tilt || 0, flat: o.flat || 1, core: o.core || '255,255,255',
      });
    },
    /** a lightning arc between two points that flickers for a moment. o: { life, w, color, jag, branch } */
    arc(x0, y0, x1, y1, o) {
      o = o || {};
      if (this.arcs.length > 60) this.arcs.shift();
      this.arcs.push({ x0, y0, x1, y1, t: 0, life: o.life || 0.14, w: o.w || 4, color: this.tint ? this.tint.c(o.color || '255,214,40') : o.color || '255,214,40', jag: o.jag === undefined ? 0.22 : o.jag, branch: o.branch || 0, rt: 0, pts: null });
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
          // a lump of clay does not bounce: it lands with a splat and stays flat
          if (p.type === 'clay') { p.vx = p.vy = p.ax = p.ay = p.vr = 0; p.flat = p.flat || 0.001; continue; }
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
      step(this.arcs);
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
        if (add === null) { ctx.globalCompositeOperation = 'source-over'; add = true; }
        const s = p.size + (p.size1 - p.size) * k;
        if (s <= 0.2) continue;
        switch (p.type) {
          case 'fire': {
            ctx.globalAlpha = p.alpha * (k > 0.8 ? (1 - k) / 0.2 : 1);
            { const R = p.ramp || FIRE; ctx.fillStyle = R[Math.min(R.length - 1, (k * R.length) | 0)]; }
            disc(ctx, p.x, p.y, s * 0.62);
            break;
          }
          case 'frost': {
            ctx.globalAlpha = p.alpha * (1 - k) * 0.85;
            { const R = p.ramp || FROST; ctx.fillStyle = R[Math.min(R.length - 1, (k * R.length) | 0)]; }
            disc(ctx, p.x, p.y, s * 0.5);
            break;
          }
          case 'glow': {
            ctx.globalAlpha = p.alpha * (1 - k) * 0.3;
            ctx.fillStyle = 'rgb(' + p.color + ')';
            disc(ctx, p.x, p.y, s * 0.5);
            break;
          }
          case 'hot': {
            ctx.globalAlpha = p.alpha * (1 - k) * 0.85;
            ctx.fillStyle = 'rgb(' + p.color + ')';
            disc(ctx, p.x, p.y, s * 0.45);
            break;
          }
          case 'ember': {
            ctx.globalAlpha = p.alpha * (1 - k);
            ctx.fillStyle = 'rgb(' + p.color + ')';
            disc(ctx, p.x, p.y, s * 0.55);
            break;
          }
          case 'star': {
            // comic hit-star
            ctx.globalAlpha = p.alpha * (k < 0.5 ? 1 : (1 - k) * 2);
            ctx.fillStyle = 'rgb(' + p.color + ')';
            ctx.beginPath();
            const n = 9;
            for (let j = 0; j < n * 2; j++) {
              const a = p.rot + (j / (n * 2)) * Math.PI * 2;
              const r = j % 2 ? s * 0.38 : s * (0.85 + 0.3 * Math.sin(p.seed + j));
              const X = p.x + Math.cos(a) * r, Y = p.y + Math.sin(a) * r;
              if (j === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
            }
            ctx.closePath();
            ctx.fill();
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
            ctx.globalAlpha = p.alpha * (1 - k) * 0.55;
            ctx.fillStyle = 'rgb(' + p.color + ')';
            disc(ctx, p.x, p.y, s * 0.6);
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
            ctx.fillStyle = p.fill || '#bfe3fb';
            ctx.fill();
            ctx.strokeStyle = p.edge || '#3d8fd4';
            ctx.lineWidth = 1.2;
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
          case 'glyph': {
            // a single text character (GLYPH): ink-outlined so it reads on any arena
            ctx.globalAlpha = p.alpha * (k > 0.6 ? (1 - k) / 0.4 : 1);
            ctx.save();
            ctx.translate(p.x, p.y);
            if (p.rot) ctx.rotate(p.rot);
            ctx.font = 'bold ' + Math.max(6, s).toFixed(1) + 'px "Courier New", Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = 'rgba(16,18,20,0.95)';
            ctx.lineWidth = Math.max(2, s * 0.2);
            ctx.strokeText(p.ch || '#', 0, 0);
            ctx.fillStyle = p.fill || 'rgb(' + p.color + ')';
            ctx.fillText(p.ch || '#', 0, 0);
            ctx.restore();
            break;
          }
          case 'clay': {
            // a lump of plasticine (PUTTY): round in the air, squashed flat once it lands
            if (p.flat) p.flat = Math.min(1, p.flat + 0.09);
            const fl = p.flat || 0;
            ctx.globalAlpha = p.alpha * (k > 0.85 ? (1 - k) / 0.15 : 1);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(fl ? 0 : p.rot);
            const sx = 1 + fl * 0.75, sy = 1 - fl * 0.62;
            ctx.scale(sx, sy);
            if (fl) ctx.translate(0, -s * 0.5);
            ctx.beginPath();
            {
              // a smooth lumpy outline: curves rounded off through seven wobbled corners
              const n = 7, pt = (j) => { const a = (j / n) * Math.PI * 2, rr = s * (0.86 + 0.14 * Math.sin(j * 2.1 + p.seed) + 0.06 * Math.sin(j * 4.7 + p.seed * 2)); return [Math.cos(a) * rr, Math.sin(a) * rr]; };
              let q0 = pt(n - 1), q1 = pt(0);
              ctx.moveTo((q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2);
              for (let j = 0; j < n; j++) { const A = pt(j), B = pt(j + 1); ctx.quadraticCurveTo(A[0] * 1.12, A[1] * 1.12, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2); }
            }
            ctx.closePath();
            ctx.fillStyle = p.fill || 'rgb(' + p.color + ')';
            ctx.fill();
            ctx.strokeStyle = 'rgba(40,24,30,0.55)';
            ctx.lineWidth = 1.6 / Math.max(sx, sy);
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            ctx.beginPath();
            ctx.ellipse(-s * 0.3, -s * 0.32, s * 0.24, s * 0.13, -0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            break;
          }
          case 'pixel': {
            // a square block of a broken image (NULL)
            ctx.globalAlpha = p.alpha * (k > 0.7 ? (1 - k) / 0.3 : 1);
            ctx.fillStyle = p.fill || 'rgb(' + p.color + ')';
            ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
            ctx.strokeStyle = 'rgba(28,27,31,0.9)';
            ctx.lineWidth = 1.2;
            ctx.strokeRect(p.x - s / 2, p.y - s / 2, s, s);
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
          case 'zap': {
            // short jagged electric arc: ink under, colour on top, re-jittered every frame
            ctx.globalAlpha = p.alpha * (1 - k * 0.5);
            const c = Math.cos(p.rot), sn = Math.sin(p.rot), n = 4;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            const path = () => {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              for (let j = 1; j <= n; j++) {
                const dd = (p.len * j) / n, o = j < n ? (((j * 7 + ((p.t * 60) | 0) * 3 + p.seed * 10) % 10) / 10 - 0.5) * p.len * 0.6 : 0;
                ctx.lineTo(p.x + c * dd - sn * o, p.y + sn * dd + c * o);
              }
            };
            ctx.strokeStyle = '#1c1b1f';
            ctx.lineWidth = s + 2;
            path();
            ctx.stroke();
            ctx.strokeStyle = 'rgb(' + p.color + ')';
            ctx.lineWidth = s;
            path();
            ctx.stroke();
            break;
          }
          case 'arcwave': {
            // a sound-wave arc ")" facing p.rot, growing with the particle size
            ctx.globalAlpha = p.alpha * (1 - k);
            ctx.lineCap = 'round';
            const half = (p.len > 1 ? p.len : 1.3) / 2;
            ctx.strokeStyle = '#1c1b1f';
            ctx.lineWidth = Math.max(2, (1 - k) * 7) + 2.5;
            ctx.beginPath(); ctx.arc(p.x, p.y, s, p.rot - half, p.rot + half); ctx.stroke();
            ctx.strokeStyle = 'rgb(' + p.color + ')';
            ctx.lineWidth = Math.max(2, (1 - k) * 7);
            ctx.beginPath(); ctx.arc(p.x, p.y, s, p.rot - half, p.rot + half); ctx.stroke();
            break;
          }
          case 'note': {
            // a little music note
            ctx.globalAlpha = p.alpha * (k > 0.7 ? (1 - k) / 0.3 : 1);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(Math.sin(p.t * 6 + p.seed) * 0.3);
            ctx.fillStyle = 'rgb(' + p.color + ')';
            ctx.strokeStyle = '#1c1b1f';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(0, 0, s * 0.62, s * 0.45, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(s * 0.55, -s * 0.1); ctx.lineTo(s * 0.55, -s * 1.9); ctx.lineTo(s * 1.2, -s * 1.4); ctx.stroke();
            ctx.restore();
            break;
          }
          case 'knife': {
            // a small flat throwing knife
            ctx.globalAlpha = p.alpha * (k > 0.75 ? (1 - k) / 0.25 : 1);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            SL.drawKnife(ctx, s);
            ctx.restore();
            break;
          }
          case 'feather': {
            // a drifting feather: ink vane with a coloured rim and quill, fluttering as it falls
            ctx.globalAlpha = p.alpha * (k > 0.7 ? (1 - k) / 0.3 : 1);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot + Math.sin(p.t * 7 + p.seed) * 0.55);
            ctx.beginPath();
            ctx.moveTo(-s, 0);
            ctx.quadraticCurveTo(-s * 0.1, -s * 0.46, s, 0);
            ctx.quadraticCurveTo(-s * 0.1, s * 0.34, -s, 0);
            ctx.closePath();
            ctx.fillStyle = p.fill || '#1c1b1f';
            ctx.fill();
            ctx.strokeStyle = 'rgb(' + p.color + ')';
            ctx.lineWidth = Math.max(1, s * 0.13);
            ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-s * 1.25, 0); ctx.lineTo(s * 0.75, 0); ctx.stroke();
            ctx.restore();
            break;
          }
          case 'shade': {
            // a tongue of dark flame: an ink teardrop with a coloured rim, flickering upward
            ctx.globalAlpha = p.alpha * (k > 0.55 ? (1 - k) / 0.45 : 1);
            const w = s * 0.55, h = s * (1.25 + 0.35 * Math.sin(p.t * 22 + p.seed));
            const lean = Math.sin(p.t * 9 + p.seed) * w * 0.5;
            ctx.beginPath();
            ctx.moveTo(p.x + lean, p.y - h);
            ctx.quadraticCurveTo(p.x + w * 1.15, p.y - h * 0.15, p.x, p.y + w * 0.65);
            ctx.quadraticCurveTo(p.x - w * 1.15, p.y - h * 0.15, p.x + lean, p.y - h);
            ctx.closePath();
            ctx.fillStyle = p.fill || '#1c1b1f';
            ctx.fill();
            ctx.strokeStyle = 'rgb(' + p.color + ')';
            ctx.lineWidth = Math.max(1.2, s * 0.16);
            ctx.stroke();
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
          case 'spike': {
            // the impact burst: a jagged star stretched along the blow, ink rim, colour body, white-hot heart
            const pop = k < 0.22 ? U.ease.out(k / 0.22) : 1 + (k - 0.22) * 0.25;
            ctx.globalAlpha = p.alpha * (k > 0.55 ? (1 - k) / 0.45 : 1);
            const n = 11;
            const shape = (sc, inner) => {
              ctx.beginPath();
              for (let j = 0; j < n * 2; j++) {
                const a = (j / (n * 2)) * Math.PI * 2 + p.seed;
                const d = Math.cos(a - p.rot - p.seed), bias = 1 + 1.1 * Math.pow(Math.max(0, d), 3);
                const rr = j % 2 ? s * inner : s * (0.6 + 0.4 * Math.abs(Math.sin(p.seed * 7 + j * 2.3))) * bias;
                const X = Math.cos(a) * rr * sc * pop, Y = Math.sin(a) * rr * sc * pop;
                if (j === 0) ctx.moveTo(p.x + X, p.y + Y); else ctx.lineTo(p.x + X, p.y + Y);
              }
              ctx.closePath();
              ctx.fill();
            };
            ctx.fillStyle = '#1c1b1f';
            shape(1.14, 0.36);
            ctx.fillStyle = 'rgb(' + p.color + ')';
            shape(1, 0.3);
            // the white heart burns out first
            const hk = Math.max(0, 1 - k * 1.8);
            if (hk > 0) { ctx.fillStyle = 'rgb(' + (p.fill || '255,255,255') + ')'; shape(0.58 * (0.5 + hk * 0.5), 0.24); }
            break;
          }
          case 'crescent': {
            // a shock wave: a fat crescent ')' that bows out along p.rot and thins as it grows
            const e = U.ease.out(k);
            const R = p.size + (p.size1 - p.size) * e, th = Math.max(1.5, (p.len || 14) * (1 - k) * (1 - k * 0.3));
            const half = p.vr || 1.1;
            ctx.globalAlpha = p.alpha * (k > 0.5 ? (1 - k) / 0.5 : 1);
            const N = 14;
            const cres = (r, w) => {
              ctx.beginPath();
              for (let j = 0; j <= N; j++) {
                const a = p.rot - half + (2 * half * j) / N;
                ctx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
              }
              for (let j = N; j >= 0; j--) {
                const f = j / N, a = p.rot - half + 2 * half * f;
                const rr = r - w * Math.sin(Math.PI * f);
                ctx.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr);
              }
              ctx.closePath();
              ctx.fill();
            };
            ctx.fillStyle = '#1c1b1f';
            cres(R + 2.5, th + 5);
            ctx.fillStyle = 'rgb(' + p.color + ')';
            cres(R, th);
            ctx.fillStyle = '#ffffff';
            cres(R, th * 0.4);
            break;
          }
          case 'streak': {
            // a speed streak: a thin tapered dart flying along its velocity, ink edge and colour body
            const sp = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / sp, uy = p.vy / sp;
            const L = p.len * (k < 0.3 ? 0.4 + k * 2 : 1 - (k - 0.3) * 1.1), w = s * (1 - k * 0.6);
            if (L <= 1) break;
            ctx.globalAlpha = p.alpha * (k > 0.6 ? (1 - k) / 0.4 : 1);
            const dart = (ww, ll) => {
              ctx.beginPath();
              ctx.moveTo(p.x + ux * ww, p.y + uy * ww);
              ctx.lineTo(p.x - uy * ww, p.y + ux * ww);
              ctx.lineTo(p.x - ux * ll, p.y - uy * ll);
              ctx.lineTo(p.x + uy * ww, p.y - ux * ww);
              ctx.closePath();
              ctx.fill();
            };
            if (!p.fill) { ctx.fillStyle = '#1c1b1f'; dart(w + 1.3, L + 2.5); }
            ctx.fillStyle = 'rgb(' + p.color + ')';
            dart(w, L);
            break;
          }
          case 'flare': {
            // a four-point glint: two crossed needles with a hot centre
            const pop = k < 0.3 ? U.ease.out(k / 0.3) : 1 - (k - 0.3) / 0.7;
            if (pop <= 0) break;
            ctx.globalAlpha = p.alpha;
            const rr = s * pop, w = Math.max(1.2, rr * 0.13);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            const needles = (r, ww) => {
              ctx.beginPath();
              ctx.moveTo(r, 0); ctx.lineTo(0, ww); ctx.lineTo(-r, 0); ctx.lineTo(0, -ww); ctx.closePath();
              ctx.moveTo(0, r * 0.7); ctx.lineTo(ww, 0); ctx.lineTo(0, -r * 0.7); ctx.lineTo(-ww, 0); ctx.closePath();
              ctx.fill();
            };
            ctx.fillStyle = 'rgb(' + p.color + ')';
            needles(rr, w * 1.9);
            ctx.fillStyle = '#ffffff';
            needles(rr * 0.75, w);
            ctx.restore();
            break;
          }
          case 'mote': {
            // a little spinning diamond with an ink rim (spirit light, gravity specks, gold glints...)
            ctx.globalAlpha = p.alpha * (k > 0.6 ? (1 - k) / 0.4 : 1);
            const c = Math.cos(p.rot) * s, sn = Math.sin(p.rot) * s;
            const dia = (g) => {
              ctx.beginPath();
              ctx.moveTo(p.x + c * g, p.y + sn * g);
              ctx.lineTo(p.x - sn * 0.55 * g, p.y + c * 0.55 * g);
              ctx.lineTo(p.x - c * g, p.y - sn * g);
              ctx.lineTo(p.x + sn * 0.55 * g, p.y - c * 0.55 * g);
              ctx.closePath();
              ctx.fill();
            };
            ctx.fillStyle = '#1c1b1f';
            dia(1.45);
            ctx.fillStyle = 'rgb(' + p.color + ')';
            dia(1);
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
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = 'rgb(' + r.color + ')';
        ctx.lineWidth = Math.max(0.5, r.w * (1 - k * 0.7));
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, rad, rad * r.flat, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // lightning arcs
      for (const a of this.arcs) {
        const k = a.t / a.life;
        // re-jag a few times while it lives so it crackles
        if (!a.pts || a.t - a.rt > 0.035) { a.rt = a.t; a.pts = SL.boltPoints(a.x0, a.y0, a.x1, a.y1, a.jag, a.branch); }
        SL.drawBolt(ctx, a.pts, a.w * (1 - k * 0.5), a.color, k > 0.6 ? (1 - k) / 0.4 : 1);
      }
      // slashes
      for (const s of this.slashes) this.drawSlash(ctx, s);
      ctx.globalAlpha = 1;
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
      draw(s.w * 1.15, s.color, 0.85 * fade);
      draw(s.w * 0.35, '255,255,255', 0.9 * fade);
      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    },

    drawDecals(ctx) {
      for (const d of this.decals) {
        const k = d.t / d.life;
        const a = k > 0.7 ? (1 - k) / 0.3 : 1;
        if (d.type === 'crack') {
          // jagged ground cracks radiating from the impact
          ctx.globalAlpha = 0.8 * a;
          ctx.strokeStyle = this.darkFloor ? '#d9d9df' : '#1c1b1f'; // (ink cracks don't show on an ink floor)
          ctx.lineWidth = 2.5;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          let r = d.seed;
          const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
          for (const side of [-1, 1]) {
            for (let b = 0; b < 2; b++) {
              let x = d.x, y = d.y + 2;
              ctx.moveTo(x, y);
              const n = 5, L = d.w * (0.6 + 0.4 * rnd());
              for (let j = 1; j <= n; j++) {
                x = d.x + side * (L * j) / n;
                y = d.y + 2 + (rnd() - 0.5) * 7 + (b ? 4 : -1);
                ctx.lineTo(x, y);
              }
            }
          }
          ctx.stroke();
          ctx.globalAlpha = 0.3 * a;
          ctx.fillStyle = '#5b4632';
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 2, d.w * 0.45, d.w * 0.06, 0, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        ctx.globalAlpha = (d.type === 'scorch' ? 0.35 : d.type === 'zap' ? 0.4 : 0.5) * a;
        ctx.fillStyle = d.type === 'scorch' ? '#3a2f2c' : d.type === 'zap' ? '#e8c21b' : '#9fd2f5';
        ctx.beginPath();
        ctx.ellipse(d.x, d.y + 2, d.w, d.w * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },

    // ---------------- presets ----------------
    /** sound burst: expanding arcs all round plus a few notes */
    soundBurst(x, y, n, rgb, scale) {
      scale = scale || 1;
      rgb = rgb || '255,95,176';
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
        this.add({ type: 'arcwave', x, y, rot: a, len: 1.1, size: 8 * scale, size1: U.rand(50, 90) * scale, life: U.rand(0.25, 0.4), color: rgb, add: false });
      }
      for (let i = 0; i < n * 0.5; i++) {
        const a = Math.random() * Math.PI * 2, sp = U.rand(80, 220) * scale;
        this.add({ type: 'note', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, drag: 2.5, life: U.rand(0.5, 0.9), size: U.rand(6, 9), color: rgb, add: false });
      }
    },
    /** red slash burst: a few crossing slash marks and droplets */
    cutBurst(x, y, n, scale) {
      scale = scale || 1;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = U.rand(150, 420) * scale;
        this.add({ type: 'ember', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, ay: 1100, drag: 1.5, life: U.rand(0.3, 0.6), size: U.rand(2.5, 5) * scale, color: i % 3 ? '196,24,44' : '28,27,31', add: false });
      }
      for (let i = 0; i < Math.max(1, n / 5); i++) {
        const a = Math.random() * Math.PI * 2;
        this.add({ type: 'line', x: x - Math.cos(a) * 30 * scale, y: y - Math.sin(a) * 30 * scale, rot: a, len: 60 * scale, life: 0.14, size: 3, color: '224,40,61', add: false });
      }
    },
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
        this.add({ type: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, ay: 500, drag: 2, life: U.rand(0.25, 0.6), size: U.rand(2, 5), color: '255,150,30' });
      }
      for (let i = 0; i < n * 0.25; i++) {
        this.add({ type: 'smoke', x: x + U.rand(-10, 10) * scale, y: y + U.rand(-10, 10) * scale, vx: U.rand(-60, 60), vy: U.rand(-120, -40), drag: 1.5, life: U.rand(0.8, 1.4), size: 14 * scale, size1: 40 * scale, color: '120,110,108', add: false, alpha: 0.5, layer: 0 });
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
        this.add({ type: 'shard', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, ay: 1400, drag: 0.6, life: U.rand(0.5, 1.0), size: U.rand(5, 13) * scale, rot: Math.random() * 6, vr: U.rand(-14, 14), add: false, floor: 0, fill: Math.random() < 0.5 ? '#d6eefc' : '#8ccaf5' });
      }
      for (let i = 0; i < n * 0.8; i++) {
        const a = Math.random() * Math.PI * 2, s = Math.random() * spd * 0.6;
        this.add({ type: 'frost', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, drag: 3, life: U.rand(0.3, 0.7), size: U.rand(10, 22) * scale, size1: 4 });
      }
      for (let i = 0; i < n * 0.4; i++) {
        this.add({ type: 'smoke', x: x + U.rand(-12, 12), y: y + U.rand(-12, 12), vx: U.rand(-50, 50), vy: U.rand(-40, 10), drag: 1.5, life: U.rand(0.7, 1.2), size: 14 * scale, size1: 38 * scale, color: '170,215,245', add: false, alpha: 0.4, layer: 0 });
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
      this.add({ type: 'star', x, y, life: 0.14, size: 34 * power, size1: 52 * power, color: rgb, rot: Math.random() * 6 });
      this.add({ type: 'star', x, y, life: 0.1, size: 16 * power, size1: 26 * power, color: '255,255,255', rot: Math.random() * 6 });
      this.sparks(x, y, Math.round(5 + 5 * power), '28,27,31', dir > 0 ? 0 : Math.PI, 0.9, 900 * power);
      this.sparks(x, y, Math.round(4 + 4 * power), rgb, dir > 0 ? 0 : Math.PI, 1.3, 600 * power);
      // ink impact lines
      for (let i = 0; i < 3 + power * 2; i++) {
        const a = Math.random() * Math.PI * 2;
        this.add({ type: 'line', x: x + Math.cos(a) * 18, y: y + Math.sin(a) * 18, rot: a, len: U.rand(30, 70) * power, size: U.rand(1.5, 3), life: 0.1, color: '28,27,31' });
      }
    },
    /**
     * a basic attack landing: a jagged burst stretched along the blow, a shock crescent bowing out the far side,
     * speed streaks and sparks thrown the way the blow travels. o: { ang, fin (combo finisher), core, ground }
     */
    impact(x, y, dir, rgb, power, o) {
      o = o || {};
      power = power || 1;
      const ang = o.ang !== undefined ? o.ang : (dir > 0 ? 0 : Math.PI);
      const fin = !!o.fin, P = power * (fin ? 1.35 : 1);
      this.add({ type: 'spike', x, y, rot: ang, life: fin ? 0.2 : 0.15, size: 24 * P, color: rgb, fill: o.core, add: false });
      this.add({ type: 'flare', x, y, rot: ang + 0.4, life: 0.16, size: 46 * P, color: rgb, add: false });
      this.add({ type: 'crescent', x: x - Math.cos(ang) * 14, y: y - Math.sin(ang) * 14, rot: ang, vr: 0.95, life: fin ? 0.26 : 0.18, size: 18 * P, size1: (fin ? 110 : 66) * P, len: (fin ? 20 : 13) * P, color: rgb, add: false });
      // streaks fly on with the blow
      const ns = Math.round((3 + 2.5 * P) * this.quality);
      for (let i = 0; i < ns; i++) {
        const a = ang + U.rand(-0.5, 0.5) * (i % 3 ? 1 : 0.4), sp = U.rand(1000, 1800) * (0.7 + P * 0.3);
        this.add({ type: 'streak', x: x + Math.cos(a) * 20, y: y + Math.sin(a) * 20, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 9, life: U.rand(0.14, 0.22), size: U.rand(1.7, 2.8) * Math.min(1.4, P), len: U.rand(36, 80) * Math.min(1.7, P), color: i % 3 === 2 ? '255,255,255' : rgb, add: false });
      }
      this.sparks(x, y, Math.round(5 + 4 * P), rgb, ang, 0.8, 760 * P);
      this.sparks(x, y, Math.round(3 + 2 * P), '255,255,255', ang, 0.5, 980 * P);
      // a few comic ink ticks around the point of contact
      for (let i = 0; i < 3; i++) {
        const a = ang + Math.PI + U.rand(-1.2, 1.2);
        this.add({ type: 'line', x: x + Math.cos(a) * 26 * P, y: y + Math.sin(a) * 26 * P, rot: a, len: U.rand(14, 30) * P, size: 2.5, life: 0.1, color: '28,27,31', add: false });
      }
      if (!fin) return;
      // the finisher: a second, wider wave, a full manga burst of ink lines and a flash ring
      this.add({ type: 'crescent', x: x - Math.cos(ang) * 24, y: y - Math.sin(ang) * 24, rot: ang, vr: 1.15, life: 0.3, size: 26 * P, size1: 120 * P, len: 9 * P, color: '255,255,255', add: false });
      this.ring(x, y, { r0: 12, r1: 96 * P, life: 0.24, color: rgb, w: 4 });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + U.rand(-0.2, 0.2), r0 = U.rand(70, 95) * P;
        this.add({ type: 'streak', x: x + Math.cos(a) * r0, y: y + Math.sin(a) * r0, vx: Math.cos(a) * 1100, vy: Math.sin(a) * 1100, drag: 14, life: 0.16, size: U.rand(1.4, 2.2), len: U.rand(30, 60) * P, color: '28,27,31', fill: true, add: false });
      }
      if (o.ground !== undefined) this.dust(x, o.ground, 6, dir);
    },
    /** a blow caught on a guard: a bright shield arc facing the attacker, and sparks glancing off it */
    guardSpark(x, y, dir, rgb, power) {
      power = power || 1;
      const ang = dir > 0 ? Math.PI : 0; // faces back toward the attacker
      this.add({ type: 'crescent', x: x - Math.cos(ang) * 30, y, rot: ang, vr: 1.05, life: 0.2, size: 34, size1: 58 * power, len: 12 * power, color: rgb, add: false });
      this.add({ type: 'flare', x, y, rot: 0.6, life: 0.14, size: 38 * power, color: rgb, add: false });
      for (const side of [-1, 1]) this.sparks(x, y, 4, '255,255,255', ang + side * 0.9, 0.35, 700 * power);
      this.sparks(x, y, 5, rgb, ang, 1.2, 520 * power);
    },
    dust(x, y, n, dir) {
      for (let i = 0; i < n; i++) {
        this.add({ type: 'smoke', x: x + U.rand(-14, 14), y: y - 4, vx: (dir || U.sign(Math.random() - 0.5)) * U.rand(30, 220), vy: U.rand(-60, -10), drag: 3, life: U.rand(0.35, 0.7), size: U.rand(6, 10), size1: U.rand(16, 26), color: '160,155,148', add: false, alpha: 0.45, layer: 0 });
      }
    },
    steam(x, y, n) {
      for (let i = 0; i < n; i++) {
        this.add({ type: 'smoke', x: x + U.rand(-20, 20), y: y + U.rand(-20, 20), vx: U.rand(-150, 150), vy: U.rand(-200, -40), drag: 2, life: U.rand(0.7, 1.4), size: U.rand(10, 18), size1: U.rand(40, 70), color: '200,205,210', add: false, alpha: 0.6 });
      }
    },
    /** lightning hit: zaps, sparks and a white star */
    boltBurst(x, y, n, spd, scale) {
      n = Math.round((n || 12) * this.quality);
      spd = spd || 500;
      scale = scale || 1;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        this.add({ type: 'zap', x: x + Math.cos(a) * 8, y: y + Math.sin(a) * 8, rot: a, len: U.rand(18, 46) * scale, life: U.rand(0.06, 0.16), size: U.rand(2, 3.5) * scale, color: Math.random() < 0.3 ? '255,255,255' : '255,214,40', vx: Math.cos(a) * spd * 0.2, vy: Math.sin(a) * spd * 0.2 });
      }
      this.sparks(x, y, Math.round(n * 0.8), '255,226,80', undefined, 0, spd);
      if (scale > 0.9) this.add({ type: 'star', x, y, life: 0.08, size: 20 * scale, size1: 44 * scale, color: '255,246,190', rot: Math.random() * 6 });
    },
    /** earth hit: chunks of rock and a puff of dust */
    rockBurst(x, y, n, spd, scale, floor) {
      n = Math.round((n || 10) * this.quality);
      spd = spd || 420;
      scale = scale || 1;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + U.rand(-1.6, 1.6), s = U.rand(0.35, 1) * spd;
        this.add({ type: 'rock', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: Math.cos(a) * s, vy: Math.sin(a) * s, ay: 2000, life: U.rand(0.5, 1.0), size: U.rand(4, 10) * scale, rot: Math.random() * 6, vr: U.rand(-12, 12), add: false, floor: floor === undefined ? 0 : floor, fill: Math.random() < 0.5 ? '#8a6a48' : '#6b5038', color: '28,27,31' });
      }
      for (let i = 0; i < n * 0.5; i++) {
        this.add({ type: 'smoke', x: x + U.rand(-14, 14) * scale, y: y + U.rand(-10, 10), vx: U.rand(-140, 140), vy: U.rand(-120, -20), drag: 2.5, life: U.rand(0.5, 0.9), size: 10 * scale, size1: 34 * scale, color: '176,150,118', add: false, alpha: 0.5, layer: 0 });
      }
    },
    debris(x, y, n, rgb) {
      for (let i = 0; i < n; i++) {
        this.add({ type: 'rock', x: x + U.rand(-30, 30), y: y - 4, vx: U.rand(-420, 420), vy: U.rand(-850, -300), ay: 2000, life: U.rand(0.7, 1.3), size: U.rand(4, 10), rot: Math.random() * 6, vr: U.rand(-12, 12), add: false, floor: y, color: rgb || '255,120,40', layer: 1 });
      }
    },
  });

  /** jagged lightning polyline from (x0,y0) to (x1,y1) by midpoint displacement; optional side branches */
  SL.boltPoints = function (x0, y0, x1, y1, jag, branch) {
    let pts = [[x0, y0], [x1, y1]];
    let d = Math.hypot(x1 - x0, y1 - y0) * (jag === undefined ? 0.22 : jag);
    for (let it = 0; it < 5 && d > 2; it++) {
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
        const off = (Math.random() - 0.5) * d;
        out.push([(a[0] + b[0]) / 2 - (dy / L) * off, (a[1] + b[1]) / 2 + (dx / L) * off], b);
      }
      pts = out;
      d *= 0.5;
    }
    const res = [pts];
    for (let b = 0; b < (branch || 0); b++) {
      const i = 2 + ((Math.random() * (pts.length - 4)) | 0);
      if (!pts[i]) continue;
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
      const a = Math.atan2(dy, dx) + (Math.random() < 0.5 ? -1 : 1) * U.rand(0.4, 0.9);
      const bl = L * U.rand(0.12, 0.25);
      res.push(SL.boltPoints(pts[i][0], pts[i][1], pts[i][0] + Math.cos(a) * bl, pts[i][1] + Math.sin(a) * bl, 0.3, 0)[0]);
    }
    return res;
  };
  /** draw boltPoints output: ink outline, colour, white core (flat, no glow) */
  SL.drawBolt = function (ctx, lines, w, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const pass = (lw, col) => {
      ctx.strokeStyle = col;
      for (let i = 0; i < lines.length; i++) {
        const L = lines[i];
        ctx.lineWidth = i ? lw * 0.55 : lw;
        ctx.beginPath();
        ctx.moveTo(L[0][0], L[0][1]);
        for (let j = 1; j < L.length; j++) ctx.lineTo(L[j][0], L[j][1]);
        ctx.stroke();
      }
    };
    pass(w + 4, '#1c1b1f');
    pass(w, 'rgb(' + (color || '255,214,40') + ')');
    pass(Math.max(1, w * 0.35), '#ffffff');
    ctx.restore();
  };
})();
