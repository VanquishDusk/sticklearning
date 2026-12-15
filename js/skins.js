/* Stick Legends — play-mode rewards: win a tournament as a stickman (Normal or Hard) and you earn their
   CHAMPION skin (a new colourway and a little gold crown) and a mark of completion. Saved in the browser */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;
  const KEY = 'sl_play_wins_v1';
  const GOLD = '#f2b81f', INK = SL.INK || '#1c1b1f';

  // ---- colour helpers: every colour in the def gets the same twist ----
  function rgb2hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l];
    const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  }
  function hsl2rgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    if (!s) return [l, l, l].map((v) => Math.round(v * 255));
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255));
  }
  /** the skin's twist: colours swing round the wheel; greys and blacks turn gold */
  function twist(r, g, b) {
    const [h, s, l] = rgb2hsl(r, g, b);
    if (s < 0.15) return hsl2rgb(43, 0.78, 0.3 + l * 0.5);
    return hsl2rgb(h + 150, Math.min(1, s * 1.05), l);
  }
  function parse(c) {
    if (typeof c !== 'string') return null;
    let m = c.match(/^#([0-9a-f]{6})$/i);
    if (m) return { kind: 'hex', v: [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) };
    m = c.match(/^#([0-9a-f]{3})$/i);
    if (m) return { kind: 'hex', v: [0, 1, 2].map((i) => parseInt(m[1][i] + m[1][i], 16)) };
    m = c.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (m) return { kind: 'rgb', v: [+m[1], +m[2], +m[3]] };
    m = c.match(/^(\d+),\s*(\d+),\s*(\d+)$/);
    if (m) return { kind: 'trip', v: [+m[1], +m[2], +m[3]] };
    return null;
  }
  function shift(c) {
    const p = parse(c);
    if (!p) return c;
    const v = twist(p.v[0], p.v[1], p.v[2]);
    if (p.kind === 'hex') return '#' + v.map((x) => x.toString(16).padStart(2, '0')).join('');
    if (p.kind === 'rgb') return 'rgb(' + v.join(',') + ')';
    return v.join(',');
  }

  /** a little gold crown, sat on top of the head (and whatever hat is up there) */
  function crown(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
    ctx.lineJoin = 'round';
    ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s;
    const y0 = 12.5 * s, w = 8.5 * s, h = 8 * s;
    ctx.beginPath();
    ctx.moveTo(-w, y0); ctx.lineTo(-w - 1 * s, y0 + h); ctx.lineTo(-w / 2, y0 + h * 0.55); ctx.lineTo(0, y0 + h * 1.15);
    ctx.lineTo(w / 2, y0 + h * 0.55); ctx.lineTo(w + 1 * s, y0 + h); ctx.lineTo(w, y0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0453a';
    ctx.beginPath(); ctx.arc(0, y0 + 3 * s, 1.6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  const cache = new Map();
  const Skins = (SL.Skins = {
    KEY, GOLD,
    data() { try { return JSON.parse(localStorage.getItem(KEY)) || { won: {}, on: {} }; } catch (e) { return { won: {}, on: {} }; } },
    save(D) { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* private mode */ } },
    /** won a play-mode tournament as this stickman (the mark of completion, and the skin) */
    has(id) { return !!this.data().won[id]; },
    count() { return Object.keys(this.data().won).length; },
    /** record a win; true if it's the first */
    award(id) {
      const D = this.data();
      const first = !D.won[id];
      D.won[id] = (D.won[id] || 0) + 1;
      if (first) D.on[id] = true;   // a fresh skin goes on straight away
      this.save(D);
      return first;
    },
    on(id) { const D = this.data(); return !!D.won[id] && !!D.on[id]; },
    toggle(id) { const D = this.data(); if (!D.won[id]) return false; D.on[id] = !D.on[id]; this.save(D); return D.on[id]; },
    /** the champion version of a fighter: same moves, new colours, a crown */
    skinned(def) {
      if (cache.has(def.id)) return cache.get(def.id);
      const st = Object.assign({}, def.style, { color: shift(def.style.color), colorBack: shift(def.style.colorBack), glowRGB: shift(def.style.glowRGB) });
      if (def.style.rim) st.rim = shift(def.style.rim);
      const colors = {};
      for (const k in def.colors) colors[k] = shift(def.colors[k]);
      const hair = def.decor && def.decor.hair;
      const decor = Object.assign({}, def.decor, { hair(ctx, pup, J, alpha) { if (hair) hair(ctx, pup, J, alpha); crown(ctx, pup, J, alpha); } });
      const d = Object.assign({}, def, {
        style: st, colors, decor, skin: 'champ', base: def,
        elementRGB: shift(def.elementRGB), trailRGB: def.trailRGB ? shift(def.trailRGB) : def.trailRGB, ghostColor: shift(def.ghostColor),
      });
      cache.set(def.id, d);
      return d;
    },
    /** what the player actually fights as */
    forPlay(def) { return this.on(def.id) ? this.skinned(def) : def; },
    /** the mark of completion: a gold rosette with a tick */
    mark(ctx, x, y, r) {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, r * 0.18);
      ctx.beginPath();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.8 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, r * 0.22); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - r * 0.38, y + r * 0.02); ctx.lineTo(x - r * 0.08, y + r * 0.32); ctx.lineTo(x + r * 0.42, y - r * 0.3); ctx.stroke();
      ctx.restore();
    },
  });
})();
