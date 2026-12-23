/* Stick Legends — play-mode rewards: win a tournament as a stickman (Normal or Hard) and you earn their
   mark of completion, and a shot at their CHAMPION: the same stickman in the skin, on Hard. Beat them and the skin (a new look:
   hand-made in skin-designs.js, or a new colourway) is yours to wear. Saved in the browser */
(function () {
  'use strict';
  /** see Skins.layers */
  let sheet = null;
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

  const cache = new Map();
  const Skins = (SL.Skins = {
    KEY, GOLD,
    data() { try { return JSON.parse(localStorage.getItem(KEY)) || { won: {}, on: {} }; } catch (e) { return { won: {}, on: {} }; } },
    save(D) { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* private mode */ } },
    /** won a play-mode tournament as this stickman (the mark of completion; the skin is theirs once they beat its champion) */
    has(id) { return !!this.data().won[id]; },
    /** beaten this stickman's champion: only then can the skin be worn */
    crowned(id) { const D = this.data(); return !!(D.won[id] && D.crown && D.crown[id]); },
    /** the skin is won, and its champion is still standing */
    challenge(id) { return this.has(id) && !this.crowned(id); },
    /** beat the champion: the skin goes on straight away. True if it's the first time */
    crown(id) {
      const D = this.data(); D.crown = D.crown || {};
      const first = !D.crown[id];
      D.crown[id] = (D.crown[id] || 0) + 1;
      if (first) { D.on[id] = true; if (D.pick && D.pick[id] === 'classic') delete D.pick[id]; }
      this.save(D);
      return first;
    },
    count() { return Object.keys(this.data().won).length; },
    /** record a win; true if it's the first */
    award(id) {
      const D = this.data();
      const first = !D.won[id];
      D.won[id] = (D.won[id] || 0) + 1;
      this.save(D);
      return first;
    },
    /** won a play-mode tournament as this stickman on HARD: the hard-clear star */
    hard(id) { return !!(this.data().hard || {})[id]; },
    awardHard(id) {
      const D = this.data(); D.hard = D.hard || {};
      const first = !D.hard[id];
      D.hard[id] = (D.hard[id] || 0) + 1;
      // a skin earned on Hard goes on straight away too
      const ex = (this.extra[id] || []).find((x) => x.hard);
      if (first && ex) { D.pick = D.pick || {}; D.pick[id] = ex.key; }
      this.save(D);
      return first;
    },
    /** extra skins beyond the champion one: extra[id] = [{ key, name, hard: earned by a Hard win, design(def) }] */
    extra: {},
    /** an extra skin earned on Hard for this stickman, if they have one: { key, name, ... } */
    hardSkin(id) { return (this.extra[id] || []).find((x) => x.hard) || null; },
    /** every look this stickman can wear right now: 'classic', 'champ', then the extras earned */
    looks(id) {
      const out = ['classic'];
      if (!this.crowned(id)) return out;
      out.push('champ');
      for (const x of this.extra[id] || []) if (x.hard ? this.hard(id) : true) out.push(x.key);
      return out;
    },
    /** the look they wear now */
    current(id) {
      const D = this.data(), L = this.looks(id), p = D.pick && D.pick[id];
      if (p && L.indexOf(p) >= 0) return p;
      return D.on[id] && this.crowned(id) ? 'champ' : 'classic';
    },
    hardCount() { return Object.keys(this.data().hard || {}).length; },
    on(id) { return this.current(id) !== 'classic'; },
    /** K on the select screen: the next look along (classic → champion → the extras → classic) */
    toggle(id) {
      const D = this.data(); if (!this.crowned(id)) return false;
      const L = this.looks(id), next = L[(L.indexOf(this.current(id)) + 1) % L.length];
      D.pick = D.pick || {}; D.pick[id] = next;
      D.on[id] = next !== 'classic';
      this.save(D);
      return next !== 'classic';
    },
    /** the champion version of a fighter: same moves, a new look. A hand-made design (skin-designs.js) if
        they have one, otherwise every colour swung round the wheel */
    skinned(def, key) {
      key = key || 'champ';
      const ck = def.id + ':' + key;
      if (cache.has(ck)) return cache.get(ck);
      const ex = key !== 'champ' && (this.extra[def.id] || []).find((x) => x.key === key);
      const design = ex ? ex.design : this.designs && this.designs[def.id];
      let d;
      if (design) {
        const o = design(def);
        d = Object.assign({}, def, o, {
          style: Object.assign({}, def.style, o.style), colors: Object.assign({}, def.colors, o.colors),
          decor: o.decor || def.decor, skin: 'champ', skinKey: key, base: def,
        });
        if (o.fx) {
          d.fxPal = o.fx;
          d.elementRGB = o.fx[1]; d.trailRGB = o.fx[1]; d.ghostColor = 'rgb(' + o.fx[1] + ')';
          d.style.glowRGB = o.fx[1];
        }
      } else {
        const st = Object.assign({}, def.style, { color: shift(def.style.color), colorBack: shift(def.style.colorBack), glowRGB: shift(def.style.glowRGB) });
        if (def.style.rim) st.rim = shift(def.style.rim);
        const colors = {};
        for (const k in def.colors) colors[k] = shift(def.colors[k]);
        d = Object.assign({}, def, {
          style: st, colors, skin: 'champ', base: def,
          elementRGB: shift(def.elementRGB), trailRGB: def.trailRGB ? shift(def.trailRGB) : def.trailRGB, ghostColor: shift(def.ghostColor),
        });
      }
      cache.set(ck, d);
      return d;
    },
    /** a skin's effect colours: design.fx = [dark, mid, light] ('r,g,b'). c() recolours any colour string to match:
        greys, black and white stay, everything else takes the skin's colour at the same lightness */
    tintOf(def) {
      if (!def || def.skin !== 'champ' || !def.fxPal) return null;
      if (def._tint) return def._tint;
      const pal = def.fxPal.map((c) => c.split(',').map(Number));
      const memo = new Map();
      const c = (col) => {
        if (typeof col !== 'string') return col;
        const hit = memo.get(col); if (hit !== undefined) return hit;
        const p = parse(col);
        let out = col;
        if (p) {
          const [, sat, l] = rgb2hsl(p.v[0], p.v[1], p.v[2]);
          if (sat >= 0.18 && l > 0.06 && l < 0.97) {
            const k = l < 0.5 ? l / 0.5 : (l - 0.5) / 0.5, a = l < 0.5 ? pal[0] : pal[1], b = l < 0.5 ? pal[1] : pal[2];
            const v = [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * k));
            out = p.kind === 'hex' ? '#' + v.map((x) => x.toString(16).padStart(2, '0')).join('') : p.kind === 'rgb' ? 'rgb(' + v.join(',') + ')' : v.join(',');
          }
        }
        memo.set(col, out);
        return out;
      };
      const R = SL.FX_RAMPS || { FIRE: [], FROST: [] };
      // and a filter for whatever they draw by hand (projectiles, overlays): turn their own colour into the skin's
      const b = parse(def.base.elementRGB), m = pal[1];
      let filter = null;
      if (b) {
        const hb = rgb2hsl(b.v[0], b.v[1], b.v[2]), hm = rgb2hsl(m[0], m[1], m[2]);
        if (hb[1] > 0.15) filter = 'hue-rotate(' + Math.round(hm[0] - hb[0]) + 'deg) saturate(' + Math.max(0.3, Math.min(2, hm[1] / hb[1])).toFixed(2) + ')';
      }
      if (def.fxFilter !== undefined) filter = def.fxFilter;   // a design can set its own (null: leave drawn things alone)
      def._tint = { c, fire: R.FIRE.map(c), frost: R.FROST.map(c), filter };
      return def._tint;
    },
    /** while a skinned fighter (or something they own) runs, the effects it spawns take the skin's colours */
    fxOn(who) {
      const FX = SL.FX, prev = FX.tint;
      const f = who && (who.def ? who : who.owner || who.f);
      FX.tint = f && f.def ? this.tintOf(f.def) : null;
      return prev;
    },
    fxOff(prev) { SL.FX.tint = prev || null; },
    filterOf(who) {
      const f = who && (who.def ? who : who.owner || who.f);
      const T = f && f.def && this.tintOf(f.def);
      return T ? T.filter : null;
    },
    /**
     * Draw a list of { flt, draw(ctx) } in order. Whatever shares a filter is drawn onto a sheet of its own first and the
     * sheet is filtered once: filtering every brush stroke by itself costs half a second a frame on a slow machine.
     */
    layers(ctx, list) {
      const cv = ctx.canvas; let i = 0;
      while (i < list.length) {
        const flt = list[i].flt; if (!flt) { list[i++].draw(ctx); continue; }
        const S = sheet || (sheet = document.createElement('canvas')), c = S.getContext('2d');
        if (S.width !== cv.width || S.height !== cv.height) { S.width = cv.width; S.height = cv.height; } else { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S.width, S.height); }
        c.setTransform(ctx.getTransform());
        for (; i < list.length && list[i].flt === flt; i++) { c.save(); list[i].draw(c); c.restore(); }
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = flt; ctx.drawImage(S, 0, 0); ctx.restore();
      }
    },
    /** the skin's name, for the select screen */
    nameOf(def, key) {
      key = key || this.current(def.id);
      if (key === 'classic') return 'CLASSIC';
      const ex = key !== 'champ' && (this.extra[def.id] || []).find((x) => x.key === key);
      if (ex) return ex.name;
      const ds = this.designs && this.designs[def.id]; return ds ? ds(def).skinName : 'CHAMPION';
    },
    /** who you fight for the skin: them in it, under the skin's own name */
    champion(def) {
      const d = this.skinned(def), n = this.nameOf(def, 'champ');
      return Object.assign({}, d, { name: n, title: 'Champion ' + def.name });
    },
    /** what the player actually fights as */
    forPlay(def) { const k = this.current(def.id); return k === 'classic' ? def : this.skinned(def, k); },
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
    /** the hard-clear star: a red five-pointed star with a gold rim */
    hardMark(ctx, x, y, r) {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.fillStyle = '#d8342c'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, r * 0.18);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = GOLD; ctx.lineWidth = Math.max(1, r * 0.12); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '900 ' + Math.round(r * 0.75) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('H', x, y + r * 0.08);
      ctx.restore();
    },
  });
})();
