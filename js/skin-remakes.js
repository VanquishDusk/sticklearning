/* Stick Legends — champion skins, second helping. The skins here used to be a new colour and a hat; each one is now
   its own idea with its own shape: something other than a plain round head, a body made of something, and parts that
   move. The moves and the gear they need (bows, cards, wrenches...) stay the fighter's own.
   build() below puts a skin together out of layers, in the order the stickman is drawn */
(function () {
  'use strict';
  const SL = window.SL, INK = SL.INK || '#1c1b1f', TAU = Math.PI * 2, U = SL.U;
  const D = SL.Skins.designs;
  const { inHead, along, T, poly, shape, circling, cape, star, card, check } = SL.SkinKit;

  // ---------------- recolouring somebody's own gear ----------------
  // ctx.filter would do it, but it filters every single stroke (slow) and Safari hasn't got it: so the colours are
  // changed on their way into the canvas instead. Takes the same words a CSS filter does
  const FM = {}, PROBE = document.createElement('canvas').getContext('2d');
  const step = {
    brightness: (c, k) => c.map((v) => v * k), contrast: (c, k) => c.map((v) => (v - 128) * k + 128),
    saturate: ([r, g, b], k) => { const l = 0.213 * r + 0.715 * g + 0.072 * b; return [l + (r - l) * k, l + (g - l) * k, l + (b - l) * k]; },
    grayscale: (c, k) => step.saturate(c, 1 - k),
    sepia: ([r, g, b], k) => [U.lerp(r, 0.393 * r + 0.769 * g + 0.189 * b, k), U.lerp(g, 0.349 * r + 0.686 * g + 0.168 * b, k), U.lerp(b, 0.272 * r + 0.534 * g + 0.131 * b, k)],
    'hue-rotate': ([r, g, b], d) => { const a = d * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); return [
      (0.213 + c * 0.787 - n * 0.213) * r + (0.715 - c * 0.715 - n * 0.715) * g + (0.072 - c * 0.072 + n * 0.928) * b,
      (0.213 - c * 0.213 + n * 0.143) * r + (0.715 + c * 0.285 + n * 0.14) * g + (0.072 - c * 0.072 - n * 0.283) * b,
      (0.213 - c * 0.213 - n * 0.787) * r + (0.715 - c * 0.715 + n * 0.715) * g + (0.072 + c * 0.928 + n * 0.072) * b]; },
  };
  function mapper(filter) {
    if (FM[filter]) return FM[filter];
    const ops = []; filter.replace(/([a-z-]+)\(([-\d.]+)/g, (_, k, v) => { if (step[k]) ops.push([step[k], +v]); });
    let memo = new Map();
    return (FM[filter] = (css) => {
      if (typeof css !== 'string') return css;
      const old = memo.get(css); if (old) return old;
      PROBE.fillStyle = '#000'; PROBE.fillStyle = css; const n = PROBE.fillStyle; let c, a = 1;
      if (n[0] === '#') c = [1, 3, 5].map((i) => parseInt(n.slice(i, i + 2), 16)); else { const q = n.match(/[\d.]+/g).map(Number); c = q.slice(0, 3); a = q[3]; }
      for (const [f, v] of ops) c = f(c, v).map((x) => U.clamp(x, 0, 255));
      const out = 'rgba(' + c.map(Math.round) + ',' + a + ')'; if (memo.size > 3000) memo = new Map(); memo.set(css, out); return out;
    });
  }
  /** draw with every colour put through a CSS-style filter */
  function recolour(ctx, filter, draw) {
    ctx.save();
    if (!filter) { draw(); ctx.restore(); return; }
    const map = mapper(filter), proto = Object.getPrototypeOf(ctx), had = {};
    for (const k of ['fillStyle', 'strokeStyle', 'shadowColor']) {
      had[k] = Object.getOwnPropertyDescriptor(ctx, k); const d = had[k] || Object.getOwnPropertyDescriptor(proto, k);
      Object.defineProperty(ctx, k, { configurable: true, get() { return d.get.call(ctx); }, set(v) { d.set.call(ctx, map(v)); } });
    }
    for (const k of ['createLinearGradient', 'createRadialGradient']) {
      had[k] = Object.getOwnPropertyDescriptor(ctx, k); const make = ctx[k];
      Object.defineProperty(ctx, k, { configurable: true, writable: true, value(...q) { const g = make.apply(ctx, q), add = g.addColorStop; g.addColorStop = (o, c) => add.call(g, o, map(c)); return g; } });
    }
    try { draw(); } finally { for (const k in had) { if (had[k]) Object.defineProperty(ctx, k, had[k]); else delete ctx[k]; } ctx.restore(); }
  }

  // ---------------- helpers ----------------
  const sin = Math.sin, cos = Math.cos;
  /** the same "random" number every time for the same i */
  const rnd = (i) => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  function disc(ctx, x, y, r, fill, lw) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); } }
  function oval(ctx, x, y, rx, ry, a, fill, lw) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (lw) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); } }
  function line(ctx, pts, col, w) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  /** a line with an ink edge */
  function wire(ctx, pts, col, w, e) { line(ctx, pts, INK, w + e); line(ctx, pts, col, w); }
  function rbox(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function fillInk(ctx, fill, lw) { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  /** a tongue of flame: base at x,y, pointing along a */
  function flame(ctx, x, y, a, len, w, col, wob) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, -w); ctx.quadraticCurveTo(len * 0.45, -w * 1.1 + wob, len, wob); ctx.quadraticCurveTo(len * 0.4, w * 1.1 + wob, 0, w); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.restore();
  }
  function glow(ctx, x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  /** a toothed gear */
  function gear(ctx, x, y, r, n, a, fill, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath();
    for (let i = 0; i < n * 4; i++) { const q = i / (n * 4) * TAU, rr = i % 4 < 2 ? r : r * 0.74; ctx.lineTo(cos(q) * rr, sin(q) * rr); }
    ctx.closePath(); fillInk(ctx, fill, 1.2 * s); disc(ctx, 0, 0, r * 0.28, INK); ctx.restore();
  }
  const S4 = { armB: (J) => [[J.sh, J.eB], [J.eB, J.hB]], legB: (J) => [[J.hip, J.kB], [J.kB, J.fB]], legF: (J) => [[J.hip, J.kF], [J.kF, J.fF]], armF: (J) => [[J.sh, J.eF], [J.eF, J.hF]] };
  /** o: tex(ctx, len, s, pup, limb, part, isBack) paints every limb in its own frame (0..len along it, joint to joint);
      torso(ctx, len, s, pup, J) neck to hip (-y is their front); head(ctx, s, pup, J) in the head's frame;
      back / over(ctx, pup, J, s): behind everything / in front of everything. keep: which of their own layers still draw */
  function layers(def, o) {
    const B = def.decor || {}, keep = o.keep || ['mid', 'weapon', 'front'], out = {};
    const own = (k, ctx, pup, J, alpha) => {
      if (keep.indexOf(k) < 0 || !B[k]) return;
      recolour(ctx, o.filter, () => B[k](ctx, pup, J, alpha)); ctx.globalAlpha = alpha;
    };
    const tex = (ctx, pup, J, k, isB) => { if (o.tex && !(pup.flash > 0)) S4[k](J).forEach(([a, b], i) => along(ctx, a, b, J, (l, s) => o.tex(ctx, l, s, pup, k, i, isB))); };
    const safe = (fn) => function (ctx, pup, J, alpha) { ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round'; fn(ctx, pup, J, alpha); ctx.restore(); };
    out.back = safe((ctx, pup, J, alpha) => { if (o.back) o.back(ctx, pup, J, J.s, alpha); ctx.globalAlpha = alpha; own('back', ctx, pup, J, alpha); });
    out.mid = safe((ctx, pup, J, alpha) => { tex(ctx, pup, J, 'armB', true); tex(ctx, pup, J, 'legB', true); if (o.mid) o.mid(ctx, pup, J, J.s, alpha); ctx.globalAlpha = alpha; own('mid', ctx, pup, J, alpha); });
    out.hair = safe((ctx, pup, J, alpha) => {
      tex(ctx, pup, J, 'legF', false);
      if (o.torso) along(ctx, J.neck, J.hip, J, (l, s) => o.torso(ctx, l, s, pup, J));
      ctx.globalAlpha = alpha; if (keep.indexOf('hair') >= 0 && !o.hairOver) own('hair', ctx, pup, J, alpha);
      if (o.head) inHead(ctx, J, (s) => o.head(ctx, s, pup, J, alpha));
      ctx.globalAlpha = alpha; if (o.hairOver) own('hair', ctx, pup, J, alpha);
    });
    out.weapon = safe((ctx, pup, J, alpha) => own('weapon', ctx, pup, J, alpha));
    out.front = safe((ctx, pup, J, alpha) => { tex(ctx, pup, J, 'armF', false); if (o.arm) o.arm(ctx, pup, J, J.s, alpha); ctx.globalAlpha = alpha; own('front', ctx, pup, J, alpha); if (o.over) o.over(ctx, pup, J, J.s, alpha); });
    return out;
  }
  const st = (def, o) => Object.assign({}, def.style, { parts: undefined, rim: undefined }, o);
  /** stripes round a limb */
  const bands = (ctx, l, s, w, n, col, from, tw) => { ctx.fillStyle = col; for (let i = 0; i < n; i++) { const x = l * (from + i * (1 - from) / n); poly(ctx, [x, -w, x + l * 0.5 / n, -w, x + l * 0.5 / n + (tw || 0) * s, w, x + (tw || 0) * s, w]); ctx.fill(); } };
  /** a head that swallows the plain round one */
  const under = (ctx, s, r, fill) => disc(ctx, 0, 0, r * s, fill, 2 * s);

  // =====================================================================
  // GIZ — JACK-IN-THE-BOX: a wind-up toy that's been wound too far. A tin box for hips with its lid still flapping and
  // its crank going round, a steel spring for a middle, and a cracked china face
  // =====================================================================
  D.giz = (def) => {
    const RD = '#d6453d', TL = '#1f9e97', CR = '#fff1d6', YL = '#f4c23c';
    return {
      skinName: 'JACK-IN-THE-BOX', fx: ['20,90,90', '244,194,60', '255,241,214'], fxFilter: null,
      style: st(def, { color: CR, colorBack: '#dccba8', width: 6.4, parts: { armF: CR, armB: '#dccba8', legF: TL, legB: '#15736e', torso: '#3a3a46', head: CR } }),
      colors: { main: RD, light: '#fff1d6', dark: '#1d3f42' },
      decor: layers(def, {
        keep: ['hair', 'weapon', 'front'],
        hairOver: true,
        tex: (ctx, l, s, pup, k, i, b) => { if (k[0] === 'a') bands(ctx, l, s, 3.1 * s, 4, b ? '#a83530' : RD, 0.1, 2.5); else if (i) { ctx.fillStyle = YL; ctx.fillRect(l * 0.72, -3.2 * s, l * 0.1, 6.4 * s); } },
        back(ctx, pup, J, s) {
          // the lid, flapping off the back of the box
          const t = T(pup), a = 0.5 + 0.22 * sin(t * 5);
          along(ctx, J.neck, J.hip, J, (l) => { ctx.translate(l - 12 * s, 13 * s); ctx.rotate(a); rbox(ctx, -3 * s, 0, 5 * s, 25 * s, 1.5 * s); fillInk(ctx, '#a83530', 2 * s); });
        },
        torso(ctx, l, s, pup) {
          const t = T(pup), n = 6;
          // the spring
          ctx.lineCap = 'round';
          for (let i = 0; i < n; i++) { const x = l * (0.08 + i * 0.1); wire(ctx, [x, -6.5 * s, x + 3 * s, 6.5 * s], i % 2 ? '#c9d0da' : '#f1f4f8', 2.2 * s, 2 * s); }
          // the box
          ctx.save(); ctx.translate(l - 12 * s, 0); rbox(ctx, 0, -13 * s, 23 * s, 26 * s, 2 * s); fillInk(ctx, RD, 2.4 * s);
          ctx.strokeStyle = YL; ctx.lineWidth = 2 * s; rbox(ctx, 2.6 * s, -10.4 * s, 17.8 * s, 20.8 * s, 1.5 * s); ctx.stroke();
          star(ctx, 11.5 * s, 0, 7 * s, YL, Math.PI / 2 + sin(t * 2) * 0.3); star(ctx, 11.5 * s, 0, 3.6 * s, CR, Math.PI / 2 + sin(t * 2) * 0.3);
          // the crank
          const a = t * 4.2; wire(ctx, [11 * s, -13 * s, 11 * s, -17 * s, 11 * s + cos(a) * 7 * s, -17 * s], '#c9d0da', 2 * s, 2 * s); disc(ctx, 11 * s + cos(a) * 7 * s, -18.5 * s, 2.8 * s, YL, 1.4 * s);
          ctx.restore();
        },
        head(ctx, s, pup) {
          const t = T(pup), j = sin(t * 6) * 1.4 * s;
          // a frill of a collar
          for (let i = 0; i < 7; i++) { const x = (-13.5 + i * 4.5) * s; poly(ctx, [x - 3 * s, -10 * s, x + 3 * s, -10 * s, x + sin(t * 3 + i) * s, -18.5 * s]); fillInk(ctx, i % 2 ? YL : TL, 1.4 * s); }
          // puffs of hair, front and back
          for (const [x, y, r] of [[-10, 5, 5.4], [-13, -1, 5], [-10.5, -6, 4]]) disc(ctx, x * s, y * s, r * s, TL, 1.8 * s);
          disc(ctx, 0, 0, 10.6 * s, CR, 1.6 * s);
          // the china: a crack, a painted cheek, a star over the eye, a grin a bit too wide
          line(ctx, [-5 * s, 9 * s, -3 * s, 5.5 * s, -5.5 * s, 3 * s, -3.5 * s, 0], '#8d8272', 1 * s);
          star(ctx, 3.8 * s, 3 * s, 4.6 * s, '#3b7de0', t * 0.6); disc(ctx, 3.8 * s, 3 * s, 1.3 * s, INK);
          disc(ctx, 1 * s, -3.2 * s, 2.5 * s, 'rgba(214,69,61,0.65)');
          ctx.beginPath(); ctx.arc(3 * s, -1.6 * s, 7 * s, -2.5, -0.55); ctx.strokeStyle = '#a83530'; ctx.lineWidth = 1.7 * s; ctx.stroke();
          // a little hat on a spring of its own
          wire(ctx, [-1 * s, 10 * s, 2 * s + j * 0.3, 12.5 * s, -3 * s + j * 0.6, 14.5 * s, 1 * s + j, 17 * s], '#e6eaf0', 1.4 * s, 1.6 * s);
          ctx.save(); ctx.translate(j, 0); ctx.rotate(j * 0.03);
          shape(ctx, [-8 * s, 16.5 * s, 7 * s, 16.5 * s, 0, 34 * s], RD, 2 * s); ctx.fillStyle = CR; poly(ctx, [-5.6 * s, 22 * s, 4.8 * s, 22 * s, 3.4 * s, 25.6 * s, -4 * s, 25.6 * s]); ctx.fill();
          disc(ctx, 0, 34 * s, 3.4 * s, YL, 1.6 * s); ctx.restore();
        },
      }),
    };
  };

  // =====================================================================
  // RINGO — CAROUSEL: a whole merry-go-round: a striped canopy with running lights, gilt poles for limbs, and three
  // painted horses going up and down round and round
  // =====================================================================
  function pony(ctx, x, y, s, col, dir, a, top) {
    ctx.save(); ctx.translate(x, y); wire(ctx, [0, top, 0, 9 * s], '#f0c64e', 1.3 * s, 1.4 * s); ctx.scale(dir, 1);
    ctx.beginPath(); ctx.moveTo(-7 * s, -2 * s); ctx.quadraticCurveTo(-2 * s, -4.5 * s, 3 * s, -3.6 * s); ctx.lineTo(6 * s, -9 * s); ctx.lineTo(11 * s, -6 * s); ctx.lineTo(9.6 * s, -3.6 * s); ctx.lineTo(7 * s, -4.2 * s); ctx.lineTo(6 * s, 1 * s);
    ctx.lineTo(9 * s, 5 * s); ctx.lineTo(4 * s, 3 * s); ctx.lineTo(-4 * s, 3 * s); ctx.lineTo(-8 * s, 7 * s); ctx.lineTo(-7 * s, 2 * s); ctx.closePath(); fillInk(ctx, col, 1.5 * s);
    ctx.fillStyle = '#d6394a'; ctx.fillRect(-2.5 * s, -4.4 * s, 4 * s, 4 * s); line(ctx, [-7 * s, -1.5 * s, -10.5 * s, 2 * s], '#f0c64e', 2 * s); line(ctx, [5.6 * s, -8.6 * s, 3.4 * s, -4 * s], '#f0c64e', 1.8 * s); ctx.restore();
  }
  D.ringo = (def) => {
    const RD = '#d6394a', CR = '#fff4dd', GD = '#f0c64e', H = ['#ffffff', '#9fd8ea', '#f7b8c8'];
    const horses = (front) => (ctx, pup, J, s) => { const t = T(pup); circling(ctx, J, pup, front, 3, 1.3, 31, 5, -2, (x, y, i, a) => { const yy = y + sin(t * 4 + i * 2) * 5 * s; pony(ctx, x, yy, s * (front ? 0.95 : 0.8), H[i], sin(a) > 0 ? -1 : 1, a, J.head.y + 12 * -s - yy); }); };
    return {
      skinName: 'CAROUSEL', fx: ['130,24,44', '240,198,78', '255,244,221'], fxFilter: null,
      style: st(def, { color: CR, colorBack: '#dfcfa8', width: 6.4 }), colors: { main: RD, light: '#fff4dd', dark: '#5a1220' },
      decor: layers(def, {
        filter: 'hue-rotate(-25deg) saturate(1.2)',
        tex: (ctx, l, s, pup, k, i, b) => bands(ctx, l, s, 3.1 * s, 4, b ? '#c79a2e' : GD, 0.05, 3),
        torso(ctx, l, s) { bands(ctx, l, s, 3.1 * s, 6, RD, 0, 3); }, back: horses(false), over: horses(true),
        head(ctx, s, pup) {
          const t = T(pup), W = 25 * s;
          // a painted mask, one lash and a rosy cheek
          oval(ctx, 5.4 * s, 0.6 * s, 1.5 * s, 2.5 * s, 0, INK); line(ctx, [6.6 * s, 2.4 * s, 9 * s, 4 * s], INK, 1.1 * s); disc(ctx, 3.4 * s, -4 * s, 2.3 * s, 'rgba(214,57,74,0.7)');
          ctx.beginPath(); ctx.arc(6.6 * s, -4 * s, 2.6 * s, 3.5, 6); ctx.strokeStyle = '#a3243b'; ctx.lineWidth = 1.3 * s; ctx.stroke();
          // the canopy
          const N = 8, pt = (i) => -W + 2 * W * i / N;
          for (let i = 0; i < N; i++) { ctx.beginPath(); ctx.moveTo(0, 32 * s); ctx.lineTo(pt(i), 13 * s); ctx.lineTo(pt(i + 1), 13 * s); ctx.closePath(); ctx.fillStyle = i % 2 ? CR : RD; ctx.fill(); }
          ctx.beginPath(); ctx.moveTo(0, 32 * s); ctx.lineTo(-W, 13 * s); ctx.lineTo(W, 13 * s); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * s; ctx.stroke();
          for (let i = 0; i < N; i++) { ctx.beginPath(); ctx.moveTo(pt(i), 13 * s); ctx.quadraticCurveTo((pt(i) + pt(i + 1)) / 2, 3.5 * s, pt(i + 1), 13 * s); ctx.closePath(); fillInk(ctx, i % 2 ? RD : GD, 1.5 * s); }
          shape(ctx, [-W - 1 * s, 12 * s, W + 1 * s, 12 * s, W + 1 * s, 15.5 * s, -W - 1 * s, 15.5 * s], GD, 1.6 * s);
          for (let i = 0; i <= 8; i++) disc(ctx, pt(i) * 0.97, 13.8 * s, 1.4 * s, (i + Math.floor(t * 6)) % 3 ? '#a8741c' : '#fffce8');
          const w = sin(t * 7) * 1.5 * s; wire(ctx, [0, 31 * s, 0, 41 * s], GD, 1.4 * s, 1.6 * s); shape(ctx, [0, 41 * s, -11 * s, 38 * s + w, 0, 35 * s], RD, 1.4 * s);
        },
      }),
    };
  };

  // =====================================================================
  // ROBYN — THE WILD HUNT: the thing the hunters tell stories about. A stag's skull with green fire in the sockets, great
  // antlers, a cloak of dead leaves and will-o'-the-wisps
  // =====================================================================
  D.robyn = (def) => {
    const FIRE = '#6ef0b0', BONE = '#ece3cd', RGB = '110,240,176';
    const antler = (ctx, s, x, col, k) => { for (const w of [1, 0]) for (const p of [[x, 8, x + 8 * k, 15, x + 17 * k, 21, x + 18 * k, 34], [x + 5 * k, 13, x + 3 * k, 21, x + 6 * k, 27], [x + 11 * k, 17.5, x + 9.5 * k, 26, x + 11.5 * k, 33], [x + 17 * k, 23, x + 25 * k, 28, x + 26 * k, 33]]) line(ctx, p.map((v) => v * s), w ? INK : col, (w ? 5.4 : 3) * s); };
    const wisps = (front) => (ctx, pup, J, s) => { const t = T(pup); circling(ctx, J, pup, front, 5, 0.8, 34, 16, -6, (x, y, i) => { const yy = y + sin(t * 2.6 + i * 1.7) * 9 * s; glow(ctx, x, yy, 7 * s, RGB, 0.55); disc(ctx, x, yy, 1.5 * s, '#eafff4'); }); };
    return {
      skinName: 'THE WILD HUNT', fx: ['16,70,50', RGB, '234,255,244'], fxFilter: 'hue-rotate(170deg) saturate(1.1)',
      style: st(def, { color: '#17231d', colorBack: '#0f1914', glowRGB: RGB, rim: '#3f9f77', rimW: 1 }), colors: { main: '#2b8a62', light: '#d9ffec', dark: '#0f1914' },
      decor: layers(def, {
        keep: ['back', 'weapon', 'front'], filter: 'hue-rotate(95deg) saturate(0.9)',
        tex: (ctx, l, s, pup, k, i) => { if (i) { ctx.strokeStyle = BONE; ctx.lineWidth = 1.5 * s; ctx.beginPath(); for (let j = 0; j < 3; j++) { ctx.moveTo(l * (0.3 + j * 0.2), -3 * s); ctx.lineTo(l * (0.4 + j * 0.2), 3 * s); } ctx.stroke(); } },
        back(ctx, pup, J, s) {
          const t = T(pup), f = J.facing || 1;
          for (let r = 4; r >= 0; r--) for (let i = 0; i < 4; i++) {
            const u = r / 4, x = J.neck.x - f * (2 + i * (3 + u * 5.5) + u * 6) * s + sin(t * 2.6 + r + i) * (1 + u * 3) * s, y = J.neck.y + (2 + r * 13 + i * -2.4) * s, a = 0.35 * f + sin(t * 2.6 + r * 2 + i) * 0.25;
            ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -9 * s); ctx.quadraticCurveTo(8 * s, 0, 0, 12 * s); ctx.quadraticCurveTo(-8 * s, 0, 0, -9 * s); fillInk(ctx, ['#2c4a37', '#3b5b3c', '#5a5430', '#24402f'][(r + i) % 4], 1.4 * s); line(ctx, [0, -6 * s, 0, 9 * s], 'rgba(0,0,0,0.35)', 0.9 * s); ctx.restore();
          }
          wisps(false)(ctx, pup, J, s);
        },
        torso(ctx, l, s) { ctx.strokeStyle = BONE; ctx.lineWidth = 1.7 * s; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(l * (0.22 + i * 0.13), 0, (5.6 - i * 0.6) * s, 2.2, 4.1); ctx.stroke(); } },
        head(ctx, s, pup) {
          const t = T(pup);
          antler(ctx, s, 3, '#c4b28e', 0.85); antler(ctx, s, -3, BONE, -1.1);
          // the skull
          ctx.beginPath(); ctx.moveTo(-10 * s, 2 * s); ctx.quadraticCurveTo(-8 * s, 12 * s, 3 * s, 11 * s); ctx.quadraticCurveTo(9 * s, 9 * s, 12 * s, 3 * s); ctx.lineTo(23 * s, -5 * s); ctx.quadraticCurveTo(24 * s, -10 * s, 18 * s, -10.5 * s); ctx.lineTo(7 * s, -8 * s); ctx.quadraticCurveTo(3 * s, -12 * s, -3 * s, -10 * s); ctx.quadraticCurveTo(-11 * s, -7 * s, -10 * s, 2 * s); ctx.closePath(); fillInk(ctx, BONE, 2 * s);
          line(ctx, [9 * s, -5.4 * s, 20 * s, -8.2 * s], '#8b7c60', 1.1 * s); oval(ctx, 19.6 * s, -5.6 * s, 2.2 * s, 1.1 * s, -0.7, INK); line(ctx, [-4 * s, 9 * s, -1 * s, 5 * s, -3 * s, 2 * s], '#8b7c60', 1 * s);
          disc(ctx, 4.4 * s, 2 * s, 4.4 * s, '#0e1512'); glow(ctx, 4.4 * s, 2 * s, 11 * s, RGB, 0.6); disc(ctx, 4.8 * s, 2 * s, 2.4 * s, FIRE); disc(ctx, 5 * s, 2 * s, 1.1 * s, '#ffffff');
          for (let i = 0; i < 3; i++) flame(ctx, 3 * s, (3 + i) * s, 2.4 + i * 0.2, (9 + 4 * sin(t * 9 + i * 2)) * s, 1.6 * s, i ? 'rgba(' + RGB + ',0.7)' : FIRE, sin(t * 11 + i) * 2 * s);
        }, over: wisps(true),
      }),
    };
  };

  // =====================================================================
  // SOMNI — LULLABY: the man in the moon, asleep on the job. A crescent for a head, the night sky for a body, a blanket of
  // cloud and a baby's mobile. When the nightmare comes the moon goes red and the eye opens
  // =====================================================================
  const cloudAt = (ctx, pts, fill, lw, ink) => { ctx.fillStyle = ink || INK; for (const p of pts) { ctx.beginPath(); ctx.arc(p[0], p[1], p[2] + lw, 0, TAU); ctx.fill(); } ctx.fillStyle = fill; for (const p of pts) { ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.fill(); } };
  const twinkle = (ctx, l, s, pup, k, w) => { const t = T(pup); for (let i = 0; i < 3; i++) { const q = 0.5 + 0.5 * sin(t * 3 + i * 2 + k * 1.3); star(ctx, l * (0.2 + i * 0.3), (rnd(i + k * 3) - 0.5) * w * s, (0.8 + q * 1.4) * s, i % 2 ? '#fff3b8' : '#ffffff', i); } };
  D.somni = (def) => ({
    skinName: 'LULLABY', fx: ['36,40,96', '255,226,140', '255,250,226'], fxFilter: 'hue-rotate(-40deg) saturate(1.2)',
    style: st(def, { color: '#2a3170', colorBack: '#1d2252', glowRGB: '255,226,140', width: 6.6 }), colors: { main: '#3b4496', light: '#fff3c4', dark: '#171b40' },
    decor: layers(def, {
      keep: ['weapon'],
      tex: (ctx, l, s, pup, k, i, b) => twinkle(ctx, l, s, pup, k.charCodeAt(0) + i * 2 + (b ? 5 : 0), 3),
      torso: (ctx, l, s, pup) => twinkle(ctx, l, s, pup, 9, 3),
      back(ctx, pup, J, s) {
        const t = T(pup), f = J.facing || 1, P = [], n = pup.fx.night;
        for (let i = 0; i < 9; i++) { const u = i / 8; P.push([J.neck.x - f * (4 + u * 30) * s, J.neck.y + (2 + u * 34 + sin(t * 2 - i * 0.8) * 3.5 * u) * s, (7 + 4.5 * sin(u * Math.PI)) * s]); if (i > 2) P.push([J.neck.x - f * (1 + u * 17) * s, J.neck.y + (8 + u * 34 + sin(t * 2 - i) * 2.5) * s, 7.5 * s]); }
        cloudAt(ctx, P, n ? '#5a3a56' : '#eef1ff', 1.9 * s); ctx.fillStyle = n ? '#734a68' : '#ffffff'; for (const p of P) { ctx.beginPath(); ctx.arc(p[0] + f * 1.5 * s, p[1] - 2.2 * s, p[2] * 0.62, 0, TAU); ctx.fill(); }
      },
      head(ctx, s, pup) {
        const t = T(pup), n = pup.fx.night, open = n || pup.fx.open, MO = n ? '#d8415a' : '#ffe48f', MD = n ? '#9c2440' : '#e8bd55';
        glow(ctx, 0, 0, 34 * s, n ? '226,60,90' : '255,226,140', 0.4);
        // the moon's face, in profile, looking the way she's looking
        ctx.beginPath(); ctx.arc(0, 1 * s, 17 * s, 0.95, TAU - 0.95); // the back of it
        ctx.quadraticCurveTo(6 * s, -10 * s, 5.4 * s, -7 * s); ctx.quadraticCurveTo(9.5 * s, -6.6 * s, 6.4 * s, -4.2 * s); ctx.quadraticCurveTo(8 * s, -3 * s, 6 * s, -1.6 * s); ctx.lineTo(12 * s, -0.4 * s); ctx.quadraticCurveTo(7 * s, 3 * s, 5 * s, 6 * s); ctx.quadraticCurveTo(5 * s, 11 * s, 17 * s * cos(0.95), 1 * s + 17 * s * sin(0.95)); ctx.closePath(); fillInk(ctx, MO, 2.2 * s);
        for (const [x, y, r] of [[-9, 6, 2.8], [-11, -5, 2], [-4, 11, 1.8], [-5, -10, 2.4]]) disc(ctx, x * s, y * s, r * s, MD);
        if (open) { oval(ctx, 1 * s, 2.6 * s, 3 * s, 3.6 * s, 0, '#fff4ee', 1.4 * s); disc(ctx, 1.9 * s, 2.6 * s, 1.5 * s, '#c40f2e'); } else { ctx.beginPath(); ctx.arc(1 * s, 3.4 * s, 3 * s, Math.PI + 0.3, TAU - 0.2); ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s; ctx.stroke(); line(ctx, [3 * s, 1.4 * s, 4.6 * s, 0.6 * s], INK, 1.1 * s); }
        disc(ctx, 0, -4 * s, 2.2 * s, n ? 'rgba(90,0,20,0.5)' : 'rgba(240,130,110,0.55)');
        // the mobile, hung from the tip
        const sw = sin(t * 1.8) * 2.4 * s, bx = 13 * s; wire(ctx, [8 * s, 14 * s, bx, 21 * s, bx + 8 * s, 21 * s + sw * 0.4], '#c9b27a', 1.4 * s, 1.6 * s); wire(ctx, [bx, 21 * s, bx - 7 * s, 22 * s - sw * 0.4], '#c9b27a', 1.4 * s, 1.6 * s);
        line(ctx, [bx + 8 * s, 21 * s, bx + 8 * s + sw, 12 * s], INK, 0.9 * s); star(ctx, bx + 8 * s + sw, 9.5 * s, 5 * s, INK, sw * 0.1 + Math.PI); star(ctx, bx + 8 * s + sw, 9.5 * s, 3.6 * s, '#ff9fb4', sw * 0.1 + Math.PI);
      },
      over(ctx, pup, J, s) { const t = T(pup), f = J.facing || 1; if (pup.fx.night) return; ctx.font = '900 ' + 9 * s + 'px Rajdhani, sans-serif'; ctx.fillStyle = '#fff3c4'; ctx.strokeStyle = INK; for (let i = 0; i < 2; i++) { const u = (t * 0.45 + i * 0.5) % 1; ctx.globalAlpha *= 1; const x = J.head.x + f * (16 + u * 14) * s + sin(u * 9) * 3 * s, y = J.head.y - (12 + u * 26) * s; ctx.lineWidth = 2.4 * s; ctx.strokeText('z', x, y); ctx.fillText('z', x, y); } },
    }),
  });

  // =====================================================================
  // HUSH — NOBODY: the clothes are there. Whoever is in them isn't: a hat, dark glasses, a scarf and gloves, a coat with
  // nothing in it, and a bandage coming undone off a head you can see straight through
  // =====================================================================
  D.hush = (def) => {
    const COAT = '#8d6f4c', COATD = '#6d5438', LIN = '#f3eee2';
    const ghost = (ctx, pts, s, a) => { ctx.save(); ctx.globalAlpha *= a; line(ctx, pts, '#ffffff', 8 * s); ctx.restore(); ctx.save(); ctx.globalAlpha *= 0.75; ctx.setLineDash([3.4 * s, 4 * s]); for (const o of [-3.8, 3.8]) { for (let i = 0; i + 3 < pts.length; i += 2) { const dx = pts[i + 2] - pts[i], dy = pts[i + 3] - pts[i + 1], L = Math.hypot(dx, dy) || 1; line(ctx, [pts[i] - dy / L * o * s, pts[i + 1] + dx / L * o * s, pts[i + 2] - dy / L * o * s, pts[i + 3] + dx / L * o * s], '#77757f', 1.1 * s); } } ctx.restore(); };
    const glove = (ctx, e, h, s, J) => along(ctx, e, h, J, (l) => { shape(ctx, [l - 8 * s, -4 * s, l - 3 * s, -4.4 * s, l - 3 * s, 4.4 * s, l - 8 * s, 4 * s], '#f8f6f0', 1.4 * s); disc(ctx, l + 0.6 * s, 0, 5 * s, '#ffffff', 1.7 * s); line(ctx, [l - 1 * s, -1.8 * s, l + 2.6 * s, -1.8 * s], '#c8c4ba', 0.9 * s); line(ctx, [l - 1 * s, 1.2 * s, l + 2.6 * s, 1.2 * s], '#c8c4ba', 0.9 * s); });
    const shoe = (ctx, k, f, s, J) => along(ctx, k, f, J, (l) => { ctx.fillStyle = '#3a3a44'; ctx.fillRect(l - 9 * s, -3.6 * s, 7 * s, 7.2 * s); ctx.fillStyle = LIN; ctx.fillRect(l - 9 * s, -3.6 * s, 7 * s, 1.8 * s); ctx.beginPath(); ctx.moveTo(l - 4 * s, 4.6 * s); ctx.lineTo(l + 3 * s, 4.6 * s); ctx.lineTo(l + 3 * s, -10 * s); ctx.quadraticCurveTo(l - 2 * s, -11 * s, l - 3 * s, -4 * s); ctx.closePath(); fillInk(ctx, '#2b2229', 1.6 * s); });
    const sleeve = (ctx, a, b, J, col) => along(ctx, a, b, J, (l, s) => shape(ctx, [-2 * s, -4.6 * s, l * 1.02, -5.4 * s, l * 1.02, 5.4 * s, -2 * s, 4.6 * s], col, 2 * s));
    const wrap = (ctx, a, b, J) => along(ctx, a, b, J, (l, s) => { for (let i = 0; i < 3; i++) wire(ctx, [l * (0.3 + i * 0.16), -4 * s, l * (0.4 + i * 0.16), 4 * s], LIN, 2.4 * s, 1.4 * s); });
    const draw = (ctx, pup, J, alpha) => {
      const s = J.s, t = T(pup), f = J.facing || 1, P = (...a) => a.reduce((o, k) => (o.push(J[k].x, J[k].y), o), []);
      ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
      ghost(ctx, P('sh', 'eB', 'hB'), s, 0.4); ghost(ctx, P('hip', 'kB', 'fB'), s, 0.4); wrap(ctx, J.kB, J.fB, J); shoe(ctx, J.kB, J.fB, s, J); sleeve(ctx, J.sh, J.eB, J, COATD); wrap(ctx, J.eB, J.hB, J); glove(ctx, J.eB, J.hB, s, J);
      // the coat's skirts blow about
      for (const k of [0, 1]) { const w = sin(t * 3.4 + k * 1.3) * 4 * s, x = J.hip.x, y = J.hip.y; shape(ctx, [x + f * 5 * s, y - 6 * s, x - f * 6 * s, y - 6 * s, x - f * (20 - k * 9) * s + w, y + (30 - k * 3) * s, x - f * (10 - k * 11) * s + w * 0.6, y + (33 - k * 5) * s], k ? COAT : COATD, 2 * s); }
      ghost(ctx, P('hip', 'kF', 'fF'), s, 0.4); shoe(ctx, J.kF, J.fF, s, J);
      along(ctx, J.neck, J.hip, J, (l) => {
        shape(ctx, [-2 * s, -7 * s, l + 3 * s, -8 * s, l + 3 * s, 8 * s, -2 * s, 7 * s], COAT, 2.2 * s); shape(ctx, [-1 * s, -5.6 * s, l * 0.52, -3 * s, -1 * s, 1.6 * s], '#26262e', 1.4 * s); // empty inside
        shape(ctx, [-3 * s, -7.4 * s, l * 0.5, -5 * s, l * 0.3, -8.4 * s], '#a98a62', 1.4 * s); shape(ctx, [-3 * s, 4 * s, l * 0.55, -2 * s, l * 0.28, 5 * s], '#a98a62', 1.4 * s);
        ctx.fillStyle = COATD; ctx.fillRect(l * 0.74, -8 * s, 4.4 * s, 16 * s); ctx.strokeRect(l * 0.74, -8 * s, 4.4 * s, 16 * s); ctx.fillStyle = '#e0b13c'; ctx.fillRect(l * 0.74, -7 * s, 4.4 * s, 4 * s);
      });
      // the head that isn't there
      ctx.save(); ctx.globalAlpha *= 0.3; disc(ctx, J.head.x, J.head.y, 11 * s, '#ffffff'); ctx.restore(); ctx.save(); ctx.globalAlpha *= 0.75; ctx.setLineDash([3.4 * s, 4 * s]); ctx.beginPath(); ctx.arc(J.head.x, J.head.y, 11 * s, 0, TAU); ctx.strokeStyle = '#77757f'; ctx.lineWidth = 1.2 * s; ctx.stroke(); ctx.restore();
      inHead(ctx, J, () => {
        // bandage: two turns still on, the rest has come loose
        for (const [y, k] of [[-7, 8], [-2.6, 10.6]]) { ctx.beginPath(); ctx.moveTo(-k * s, y * s + 1.5 * s); ctx.quadraticCurveTo(0, y * s - 2.4 * s, k * s, y * s + 0.5 * s); ctx.strokeStyle = INK; ctx.lineWidth = 5.4 * s; ctx.stroke(); ctx.strokeStyle = LIN; ctx.lineWidth = 3.4 * s; ctx.stroke(); }
        const p = [-10 * s, -1 * s]; for (let i = 1; i < 8; i++) p.push((-10 - i * 4.6) * s, (-1 - i * 1.2 + sin(t * 4 - i * 0.9) * i * 0.9) * s); wire(ctx, p, LIN, 3 * s, 2 * s);
        // the glasses and the hat, both floating
        disc(ctx, 3.2 * s, 2.8 * s, 3.9 * s, '#17161c', 1.4 * s); disc(ctx, 10.4 * s, 2.8 * s, 3.2 * s, '#17161c', 1.4 * s); line(ctx, [-0.6 * s, 3.4 * s, -9.6 * s, 4.4 * s], INK, 1.3 * s); line(ctx, [2 * s, 4.4 * s, 3.8 * s, 1.8 * s], '#8fa6c8', 1.2 * s);
        ctx.save(); ctx.translate(0, (1.6 + sin(t * 2.2) * 1.6) * s); ctx.rotate(0.06 + sin(t * 1.7) * 0.05); oval(ctx, 1 * s, 10 * s, 18 * s, 3.6 * s, 0, '#5b4630', 2 * s); ctx.beginPath(); ctx.moveTo(-10 * s, 10.5 * s); ctx.quadraticCurveTo(-10 * s, 23 * s, -4 * s, 22 * s); ctx.quadraticCurveTo(0, 18.5 * s, 5 * s, 22.5 * s); ctx.quadraticCurveTo(11 * s, 22 * s, 11 * s, 10.5 * s); ctx.closePath(); fillInk(ctx, '#725a3e', 2 * s); shape(ctx, [-10 * s, 10.4 * s, 11 * s, 10.4 * s, 10.9 * s, 14 * s, -10 * s, 14 * s], '#26262e', 1.2 * s); ctx.restore();
      });
      const q = [J.neck.x + f * 4 * s, J.neck.y]; wire(ctx, [q[0] - f * 9 * s, q[1], q[0], q[1] + 1 * s], '#b0303f', 6 * s, 3 * s); wire(ctx, [q[0] - f * 8 * s, q[1], q[0] - f * 18 * s, q[1] + (4 + sin(t * 4) * 3) * s, q[0] - f * 28 * s, q[1] + (3 + sin(t * 4 - 1) * 5) * s], '#b0303f', 5 * s, 3 * s);
      ghost(ctx, P('sh', 'eF', 'hF'), s, 0.4); sleeve(ctx, J.sh, J.eF, J, COAT); wrap(ctx, J.eF, J.hF, J); glove(ctx, J.eF, J.hF, s, J);
      if (pup.flash > 0) SL.drawSil(ctx, J, '#ffffff', 9, alpha * 0.8, false);
      ctx.restore();
    };
    return {
      skinName: 'NOBODY', fx: ['70,54,36', '186,150,104', '255,248,232'], fxFilter: null, style: st(def, { color: '#8d6f4c', colorBack: '#6d5438', glowRGB: '236,236,244', bodyless: true, width: 6.6 }), colors: { main: '#8d6f4c', light: '#f3eee2', dark: '#2e2419' }, decor: { front: draw },
    };
  };

  // =====================================================================
  // DUKO — SAINT AND SINNER: the same split down the middle, but it goes all the way up. One white wing and half a halo,
  // one black wing and a horn
  // =====================================================================
  D.duko = (def) => {
    const W = '#fff3d6', B = '#3b1424', RED = '#e2304a', GD = '#f2c14a';
    const feather = (ctx, x, y, s, f, t) => { const fl = sin(t * 2.4) * 0.12; for (let r = 0; r < 3; r++) for (let i = 5 - r; i >= 0; i--) { const a = -Math.PI / 2 + -f * (0.12 + i * 0.27 + r * 0.12) + f * -fl, L = (46 - i * 4.5 - r * 13) * s; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -3 * s); ctx.quadraticCurveTo(L * 0.6, -6.5 * s, L, 0); ctx.quadraticCurveTo(L * 0.6, 5 * s, 0, 3 * s); ctx.closePath(); fillInk(ctx, r === 1 ? '#fff0c4' : r ? '#ffffff' : '#ffffff', 1.5 * s); ctx.restore(); } };
    const leather = (ctx, x, y, s, f, t) => { const fl = sin(t * 2.4 + 0.6) * 4; const p = [[14, -40 - fl], [36, -30 - fl], [40, -8], [28, 8]]; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + f * p[0][0] * s, y + p[0][1] * s); for (let i = 1; i < 4; i++) { const a = p[i - 1], b = p[i]; ctx.quadraticCurveTo(x + f * (a[0] + b[0]) * 0.4 * s, y + (a[1] + b[1]) * 0.4 * s, x + f * b[0] * s, y + b[1] * s); } ctx.quadraticCurveTo(x + f * 14 * s, y + 2 * s, x, y + 10 * s); ctx.closePath(); fillInk(ctx, '#6d1a30', 2 * s); for (const q of p) line(ctx, [x, y, x + f * q[0] * s, y + q[1] * s], '#2a0c18', 2 * s); };
    return {
      skinName: 'SAINT AND SINNER', fx: ['60,14,30', '242,193,74', '255,246,220'], fxFilter: 'hue-rotate(-75deg) saturate(1.25)',
      style: st(def, { color: B, colorBack: W, glowRGB: '242,193,74' }), colors: { main: '#a3243b', light: '#fff3d6', dark: '#2a0c18' },
      decor: layers(def, {
        keep: ['hair'],
        back(ctx, pup, J, s) { const t = T(pup), f = J.facing || 1; glow(ctx, J.neck.x - f * 14 * s, J.neck.y - 10 * s, 44 * s, '255,236,170', 0.35); glow(ctx, J.neck.x + f * 18 * s, J.neck.y - 6 * s, 34 * s, '226,48,74', 0.28); leather(ctx, J.neck.x, J.neck.y + 5 * s, s * 0.95, f, t); feather(ctx, J.neck.x - f * 2 * s, J.neck.y + 5 * s, s, f, t); },
        tex: (ctx, l, s, pup, k, i, b) => { if (!i) return; if (b) { ctx.fillStyle = GD; ctx.fillRect(l * 0.62, -3.4 * s, l * 0.16, 6.8 * s); } else { ctx.fillStyle = RED; for (let j = 0; j < 3; j++) { poly(ctx, [l * (0.42 + j * 0.17), -3.2 * s, l * (0.5 + j * 0.17), 3.2 * s, l * (0.56 + j * 0.17), 3.2 * s]); ctx.fill(); } } },
        torso(ctx, l, s, pup) { const p = 1 + 0.12 * sin(T(pup) * 5); for (const [c, y] of [[RED, -1], [GD, 1]]) { ctx.beginPath(); ctx.moveTo(l * 0.52, 0); ctx.bezierCurveTo(l * 0.3, y * 7 * s * p, l * 0.14, y * 5 * s * p, l * 0.24, 0); ctx.closePath(); fillInk(ctx, c, 1.3 * s); } },
        head(ctx, s, pup) {
          const t = T(pup);
          // an eye each: gold and calm, red and not
          disc(ctx, -4.6 * s, 2 * s, 1.7 * s, GD); poly(ctx, [2 * s, 4 * s, 8.6 * s, 6 * s, 7.4 * s, 0.6 * s]); ctx.fillStyle = RED; ctx.fill(); disc(ctx, 6.4 * s, 3 * s, 1 * s, '#ffffff');
          // the horn, and the halo cut in half
          ctx.beginPath(); ctx.moveTo(3 * s, 9.6 * s); ctx.quadraticCurveTo(7 * s, 17 * s, 16 * s, 19 * s); ctx.quadraticCurveTo(13 * s, 11 * s, 9 * s, 5.6 * s); ctx.closePath(); fillInk(ctx, '#c3263f', 1.8 * s); line(ctx, [6.6 * s, 11 * s, 9.6 * s, 9 * s], '#6d1a30', 1.3 * s); line(ctx, [9.4 * s, 14.4 * s, 12 * s, 12.6 * s], '#6d1a30', 1.3 * s);
          const y = (18 + sin(t * 2.4)) * s; for (const [c, w] of [[INK, 5.4], [GD, 3.2], ['#fffbe4', 1]]) { ctx.beginPath(); ctx.ellipse(-1 * s, y, 13 * s, 4.4 * s, 0.1, Math.PI * 0.5, Math.PI * 1.5); ctx.strokeStyle = c; ctx.lineWidth = w * s; ctx.lineCap = 'butt'; ctx.stroke(); }
        },
      }),
    };
  };

  // =====================================================================
  // BRAGG — THE TROPHY: he didn't win one, so he became one. A gold cup for a head (handles and all, confetti still coming
  // out of it), a rosette, a king's robe, and marble blocks for boots
  // =====================================================================
  D.bragg = (def) => ({
    skinName: 'THE TROPHY', fx: ['130,85,10', '245,190,50', '255,245,200'], fxFilter: 'sepia(0.6) saturate(2)',
    style: st(def, { color: '#eab93c', colorBack: '#c08a1c', glowRGB: '245,190,50', rim: '#fff1b0', rimW: 1 }), colors: { main: '#d99a1c', light: '#fff1c2', dark: '#6b4a10' },
    decor: layers(def, {
      keep: ['back', 'weapon'],
      tex: (ctx, l, s, pup, k, i, b) => {
        line(ctx, [l * 0.1, -1.4 * s, l * 0.85, -1.4 * s], b ? '#e6bb52' : '#fff3bd', 1.2 * s);
        if (k[0] === 'l' && i) { rbox(ctx, l * 0.68, -7.5 * s, l * 0.36, 15 * s, 1.5 * s); fillInk(ctx, b ? '#c9c4ba' : '#f2eee4', 1.8 * s); line(ctx, [l * 0.74, -6 * s, l * 0.84, 1 * s, l * 0.98, 4 * s], '#a8a298', 1 * s); }
      },
      back(ctx, pup, J, s) { cape(ctx, pup, J, '#a81f38', '#d43a52', 72, 30); },
      torso(ctx, l, s) {
        // ermine round the shoulders, and a rosette with a 1 on it
        for (let i = 0; i < 5; i++) disc(ctx, (0.5 + (i === 2 ? 2 : 0)) * s, (-8 + i * 4) * s, 4 * s, '#fffaf0', 1.4 * s); for (let i = 0; i < 4; i++) { ctx.fillStyle = INK; ctx.fillRect(0, (-6.6 + i * 4) * s, 2.6 * s, 1.2 * s); }
        shape(ctx, [l * 0.5, -2 * s, l * 0.95, -6 * s, l * 0.9, -1 * s], '#2b5fb4', 1.2 * s); shape(ctx, [l * 0.5, 0, l * 0.98, 1 * s, l * 0.88, 5 * s], '#2b5fb4', 1.2 * s);
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; disc(ctx, l * 0.46 + cos(a) * 4.6 * s, -1 * s + sin(a) * 4.6 * s, 2.2 * s, '#3f7be0', 0.9 * s); } disc(ctx, l * 0.46, -1 * s, 4.3 * s, '#ffffff', 1 * s); line(ctx, [l * 0.46 - 2.2 * s, -1 * s, l * 0.46 + 2.2 * s, -1 * s], '#a81f38', 1.7 * s);
      },
      head(ctx, s, pup) {
        const t = T(pup), G = '#f2c446', GDK = '#b07f16';
        // confetti out of the top
        for (let i = 0; i < 9; i++) { const u = (t * 0.55 + i / 9) % 1, x = (rnd(i) - 0.5) * 44 * u, y = 16 + 34 * u - 38 * u * u; ctx.save(); ctx.translate(x * s, y * s); ctx.rotate(t * 4 + i); ctx.globalAlpha *= Math.min(1, (1 - u) * 3); ctx.fillStyle = ['#e2304a', '#3f7be0', '#ffffff', '#3fb36a'][i % 4]; ctx.fillRect(-2 * s, -1.2 * s, 4 * s, 2.4 * s); ctx.restore(); }
        for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 13 * s, 13 * s); ctx.bezierCurveTo(d * 27 * s, 15 * s, d * 24 * s, -5 * s, d * 9 * s, -5 * s); ctx.strokeStyle = INK; ctx.lineWidth = 6 * s; ctx.stroke(); ctx.strokeStyle = d < 0 ? GDK : G; ctx.lineWidth = 3.4 * s; ctx.stroke(); }
        shape(ctx, [-7 * s, -14 * s, 7 * s, -14 * s, 4 * s, -9 * s, -4 * s, -9 * s], GDK, 1.8 * s);
        ctx.beginPath(); ctx.moveTo(-15.5 * s, 16 * s); ctx.bezierCurveTo(-15 * s, -2 * s, -9 * s, -11 * s, 0, -11 * s); ctx.bezierCurveTo(9 * s, -11 * s, 15 * s, -2 * s, 15.5 * s, 16 * s); ctx.closePath(); fillInk(ctx, G, 2.2 * s);
        ctx.beginPath(); ctx.moveTo(-12.5 * s, 14 * s); ctx.bezierCurveTo(-12 * s, 1 * s, -9 * s, -6 * s, -5 * s, -8 * s); ctx.strokeStyle = '#fff6cf'; ctx.lineWidth = 2.6 * s; ctx.stroke();
        oval(ctx, 0, 16 * s, 15.5 * s, 3.4 * s, 0, GDK, 2 * s); oval(ctx, 0, 15.6 * s, 12 * s, 2 * s, 0, '#6b4a10');
        // so pleased with himself
        line(ctx, [0, 8.6 * s, 5 * s, 10.6 * s], INK, 1.9 * s); line(ctx, [8 * s, 9.4 * s, 12 * s, 7.6 * s], INK, 1.9 * s); line(ctx, [0.6 * s, 5 * s, 5 * s, 5 * s], INK, 2.2 * s); line(ctx, [8 * s, 5 * s, 11 * s, 5 * s], INK, 2.2 * s);
        ctx.beginPath(); ctx.moveTo(0, 0.6 * s); ctx.quadraticCurveTo(7 * s, -1.6 * s, 11.6 * s, 2 * s); ctx.quadraticCurveTo(8 * s, -7 * s, 0, 0.6 * s); ctx.closePath(); fillInk(ctx, '#ffffff', 1.4 * s);
        const k = (t * 0.7) % 1; if (k < 0.3) star(ctx, 9 * s, -1 * s, 5.5 * s * sin(k / 0.3 * Math.PI), '#ffffff', t * 3);
      },
    }),
  });

  // =====================================================================
  // TEMPO — THE KNIGHT: the piece itself. A marble horse's head with a black mane, gold in every crack, a chequered cape,
  // and his pawns going round him
  // =====================================================================
  D.tempo = (def) => {
    const gold = (ctx, l, s, k) => { const p = []; for (let i = 0; i < 6; i++) p.push(l * (0.06 + i * 0.18), (rnd(i * 3 + k) - 0.5) * 5.6 * s); line(ctx, p, '#d9a63a', 1.2 * s); line(ctx, [p[4], p[5], p[4] + 4 * s, p[5] > 0 ? -3 * s : 3 * s], '#d9a63a', 0.9 * s); };
    const pawns = (front) => (ctx, pup, J) => circling(ctx, J, pup, front, 4, 1, 34, 8, 0, (x, y, i, a, s) => { ctx.save(); ctx.translate(x, y + sin(a * 2) * 2 * s); const c = i % 2 ? '#26232c' : '#fbf6ea'; shape(ctx, [-4 * s, 7 * s, 4 * s, 7 * s, 2 * s, 1 * s, -2 * s, 1 * s], c, 1.5 * s); disc(ctx, 0, -1.6 * s, 3.4 * s, c, 1.5 * s); ctx.restore(); });
    return {
      skinName: 'THE KNIGHT', fx: ['60,60,70', '217,176,86', '255,252,245'], fxFilter: 'grayscale(1) brightness(1.15)',
      style: st(def, { color: '#f4efe4', colorBack: '#cfc8b9', glowRGB: '255,236,190', width: 6.8 }), colors: { main: '#8d8577', light: '#fffaf0', dark: '#26232c' },
      decor: layers(def, {
        keep: [], tex: (ctx, l, s, pup, k, i, b) => gold(ctx, l, s, k.charCodeAt(0) + i * 7 + (b ? 3 : 0)), torso: (ctx, l, s) => { gold(ctx, l, s, 4); shape(ctx, [-1 * s, -7 * s, 5 * s, -6 * s, 5 * s, 6 * s, -1 * s, 7 * s], '#d9a63a', 1.6 * s); },
        back(ctx, pup, J, s) {
          const t = T(pup), f = J.facing || 1, N = 6, M = 4, P = (u, v) => [J.neck.x - f * (2 + v * (9 + u * 24) + u * 12 + sin(t * 2.6 - u * 3) * 4 * u) * s, J.neck.y + (u * 66 - v * 3 + sin(t * 2.6 - u * 3 - v) * 3 * u) * s];
          const o = []; for (let i = 0; i <= N; i++) o.push(...P(i / N, 0)); for (let i = N; i >= 0; i--) o.push(...P(i / N, 1)); shape(ctx, o, '#fbf6ea', 3 * s); ctx.fillStyle = '#26232c';
          for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) if ((i + j) % 2) { poly(ctx, [...P(i / N, j / M), ...P((i + 1) / N, j / M), ...P((i + 1) / N, (j + 1) / M), ...P(i / N, (j + 1) / M)]); ctx.fill(); }
          pawns(false)(ctx, pup, J);
        },
        head(ctx, s, pup) {
          const IV = '#fbf6ea';
          // the neck and head of the horse
          ctx.beginPath(); ctx.moveTo(-9 * s, -15 * s); ctx.quadraticCurveTo(-17 * s, 4 * s, -6 * s, 17 * s); ctx.lineTo(-4 * s, 26 * s); ctx.lineTo(1.6 * s, 18.5 * s); ctx.lineTo(5 * s, 24.5 * s); ctx.lineTo(6.6 * s, 15.5 * s);
          ctx.quadraticCurveTo(13 * s, 10 * s, 21 * s, -1.6 * s); ctx.quadraticCurveTo(23 * s, -7 * s, 17 * s, -8.4 * s); ctx.quadraticCurveTo(12 * s, -7.4 * s, 9 * s, -3.4 * s); ctx.quadraticCurveTo(4 * s, -4 * s, 3 * s, 0); ctx.quadraticCurveTo(5 * s, -8 * s, 9 * s, -15 * s); ctx.closePath(); fillInk(ctx, IV, 2.3 * s);
          // the mane, carved in steps
          ctx.beginPath(); ctx.moveTo(-3 * s, 21 * s); for (let i = 0; i < 6; i++) { const a = 1.9 + i * 0.34; ctx.lineTo((-3 + cos(a) * 17.5) * s, (3 + sin(a) * 18) * s); ctx.lineTo((-3 + cos(a + 0.22) * 12.6) * s, (3 + sin(a + 0.22) * 13) * s); } ctx.lineTo(-8 * s, -14 * s); ctx.quadraticCurveTo(-9 * s, 4 * s, -1 * s, 15 * s); ctx.closePath(); fillInk(ctx, '#26232c', 1.7 * s);
          line(ctx, [-6 * s, -9 * s, -3 * s, -4 * s, -5 * s, 1 * s, -1 * s, 6 * s], '#d9a63a', 1.3 * s);
          // bridle, eye, nostril
          line(ctx, [6 * s, 14.6 * s, 5 * s, -2.6 * s], '#d9a63a', 2 * s); line(ctx, [5.4 * s, 4 * s, 15 * s, 4.6 * s], '#d9a63a', 1.8 * s); disc(ctx, 5.4 * s, 4 * s, 2.2 * s, '#f2c446', 1 * s);
          oval(ctx, 8.6 * s, 7.6 * s, 2.4 * s, 1.7 * s, -0.5, INK); disc(ctx, 9.2 * s, 8.2 * s, 0.7 * s, '#ffffff'); oval(ctx, 18.4 * s, -3.6 * s, 1.5 * s, 0.9 * s, -0.8, INK); line(ctx, [14 * s, -6 * s, 18.6 * s, -6.4 * s], '#8d8577', 1.1 * s);
        }, over: pawns(true),
      }),
    };
  };

  // =====================================================================
  // RUMBLE — THUNDERHEAD: he finally caught up with the storm and put it on. A thundercloud for a head, raining and
  // flickering, and the seven drums of the sky on a ring behind him
  // =====================================================================
  D.rumble = (def) => ({
    skinName: 'THUNDERHEAD', fx: ['34,42,92', '255,214,90', '255,250,220'], fxFilter: null,
    style: st(def, { color: '#39415f', colorBack: '#2a3049', glowRGB: '255,214,90', width: 7.2 }), colors: { main: '#4a5588', light: '#fff3c0', dark: '#1d2238' },
    decor: layers(def, {
      tex: (ctx, l, s, pup, k, i, b) => { if (i) { wire(ctx, [l * 0.52, -3.6 * s, l * 0.52, 3.6 * s], '#e8b83c', 2.6 * s, 1.6 * s); wire(ctx, [l * 0.74, -3.6 * s, l * 0.74, 3.6 * s], '#e8b83c', 2.6 * s, 1.6 * s); } },
      back(ctx, pup, J, s) {
        const t = T(pup), f = J.facing || 1, cx = J.neck.x - f * 3 * s, cy = J.neck.y + 5 * s, R = 37 * s;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 5 * s; ctx.stroke(); ctx.strokeStyle = '#c8433a'; ctx.lineWidth = 2.8 * s; ctx.stroke();
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI / 2 + (i - 3) * 0.72, x = cx + cos(a) * R, y = cy + sin(a) * R, hit = Math.max(0, 1 - ((t * 2.2 - i * 0.3) % 2.1 + 2.1) % 2.1 * 4), r = (8.6 + hit * 2) * s;
          if (hit > 0.05) glow(ctx, x, y, 22 * s, '255,224,120', 0.7 * hit); disc(ctx, x, y, r, '#b8392f', 2 * s); disc(ctx, x, y, r * 0.76, hit > 0.4 ? '#fffbe0' : '#f3e7c8', 1.1 * s);
          ctx.strokeStyle = '#39415f'; ctx.lineWidth = 1.7 * s; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { const q = k / 3 * TAU + i; ctx.beginPath(); ctx.arc(x + cos(q) * r * 0.27, y + sin(q) * r * 0.27, r * 0.26, q - 2, q + 0.6); ctx.stroke(); }
        }
      },
      torso(ctx, l, s) { shape(ctx, [l * 0.78, -5.4 * s, l * 0.96, -5.6 * s, l * 0.96, 5.6 * s, l * 0.78, 5.4 * s], '#e8b83c', 1.6 * s); shape(ctx, [l * 0.9, -3 * s, l * 1.42, -7 * s, l * 1.34, -1 * s], '#c8433a', 1.5 * s); line(ctx, [0, -4 * s, l * 0.76, 4 * s], '#c8433a', 2.4 * s); },
      head(ctx, s, pup) {
        const t = T(pup), hot = sin(t * 2.7) * sin(t * 7.3 + 1) > 0.55, P = [[-13, 0, 8], [-8, 8, 9], [2, 12, 9.6], [11, 6.5, 8.6], [15, -1, 6.6], [0, 0, 12.5], [-6, -6, 7], [7, -5, 8]].map((p) => [(p[0] + sin(t * 1.6 + p[1]) * 0.6) * s, p[1] * s, p[2] * s]);
        // rain, and a bolt when it flickers
        for (let i = 0; i < 9; i++) { const u = (t * 1.7 + rnd(i)) % 1; line(ctx, [(-15 + i * 3.8) * s, (-10 - u * 30) * s, (-15.6 + i * 3.8) * s, (-15 - u * 30) * s], 'rgba(120,170,235,' + (0.95 - u * 0.8) + ')', 1.5 * s); }
        if (hot) wire(ctx, [-10 * s, -9 * s, -15 * s, -18 * s, -10 * s, -18 * s, -17 * s, -31 * s], '#ffe45c', 2.2 * s, 2.2 * s);
        cloudAt(ctx, P, hot ? '#8f9ad6' : '#646d99', 2 * s); ctx.fillStyle = hot ? '#fff3b0' : '#8a93bd'; for (const p of P.slice(0, 5)) { ctx.beginPath(); ctx.arc(p[0] + 1 * s, p[1] + 2.4 * s, p[2] * 0.58, 0, TAU); ctx.fill(); }
        // the scowl in the cloud
        ctx.fillStyle = '#ffe45c'; poly(ctx, [1 * s, 3 * s, 6 * s, 0.6 * s, 5.4 * s, -2.4 * s, 1.6 * s, -1.6 * s]); ctx.fill(); poly(ctx, [9.6 * s, 0.4 * s, 14 * s, 2 * s, 13.4 * s, -2 * s, 10.4 * s, -2.6 * s]); ctx.fill(); line(ctx, [0, 5 * s, 6.6 * s, 1.8 * s], INK, 2 * s); line(ctx, [9.4 * s, 1.8 * s, 15 * s, 4.4 * s], INK, 2 * s); line(ctx, [4 * s, -7.4 * s, 7 * s, -5.8 * s, 10 * s, -7.4 * s, 13 * s, -6 * s], INK, 1.7 * s);
      },
    }),
  });

  // =====================================================================
  // FERN — FLYTRAP: the one plant in the garden that looks back. A great toothed trap for a head (it opens wide when she
  // swings), thorny vines up every limb and a skirt of leaves
  // =====================================================================
  const leafAt = (ctx, x, y, a, L, w, col, s) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.45, -w, L, 0); ctx.quadraticCurveTo(L * 0.45, w, 0, 0); fillInk(ctx, col, 1.5 * s); line(ctx, [L * 0.1, 0, L * 0.8, 0], 'rgba(0,0,0,0.3)', 1 * s); ctx.restore(); };
  D.fern = (def) => ({
    skinName: 'FLYTRAP', fx: ['110,20,60', '240,80,130', '255,214,226'], fxFilter: null,
    style: st(def, { color: '#4f8f35', colorBack: '#386c26', glowRGB: '240,80,130', width: 6 }), colors: { main: '#3f7a2c', light: '#ffd6e2', dark: '#1e3a16' },
    decor: layers(def, {
      keep: ['front'],
      tex(ctx, l, s, pup, k, i, b) { const p = []; for (let j = 0; j <= 8; j++) p.push(l * j / 8, sin(j * 1.5 + i * 2) * 3.8 * s); line(ctx, p, INK, 3 * s); line(ctx, p, b ? '#6b2a4a' : '#a33a68', 1.7 * s); for (let j = 1; j < 8; j += 2) { const y = p[j * 2 + 1], d = y > 0 ? 1 : -1; shape(ctx, [p[j * 2] - 1.6 * s, y, p[j * 2] + 1.6 * s, y, p[j * 2] + 1 * s, y + d * 4.6 * s], '#e8d9a8', 0.9 * s); } },
      back(ctx, pup, J, s) { const t = T(pup), f = J.facing || 1; for (let i = 0; i < 5; i++) leafAt(ctx, J.hip.x, J.hip.y - 4 * s, Math.PI / 2 + f * (1.35 - i * 0.62) + sin(t * 2.4 + i) * 0.07, (27 - Math.abs(i - 2) * 2) * s, 7.5 * s, i % 2 ? '#3f7a2c' : '#5aa83a', s); },
      torso(ctx, l, s, pup) { const t = T(pup); for (const [a, L] of [[2.3, 17], [-2.3, 17], [1.5, 14], [-1.5, 14]]) leafAt(ctx, 1 * s, 0, a + sin(t * 3 + a) * 0.08, L * s, 5 * s, '#5aa83a', s); },
      head(ctx, s, pup) {
        const t = T(pup), bite = pup.trailOn ? 1 : 0; pup.fx.jaw = U.lerp(pup.fx.jaw || 0, bite, 0.25); const o = 0.42 + 0.1 * sin(t * 2.6) + (pup.fx.jaw || 0) * 0.42;
        const lobe = (d) => {
          ctx.save(); ctx.translate(-8 * s, 0); ctx.scale(1, d); ctx.rotate(o * (d > 0 ? 1 : 0.8));
          for (let i = 0; i < 7; i++) { const x = (6 + i * 4) * s; shape(ctx, [x - 1.8 * s, 1 * s, x + 1.8 * s, 1 * s, x + 1.6 * s, -(6.4 + (i % 2) * 2) * s], '#fff6e0', 1.2 * s); }
          ctx.beginPath(); ctx.moveTo(-3 * s, 0); ctx.bezierCurveTo(-3 * s, 17 * s, 26 * s, 21 * s, 33 * s, 1 * s); ctx.quadraticCurveTo(15 * s, -3 * s, -3 * s, 0); ctx.closePath(); fillInk(ctx, d > 0 ? '#5aa83a' : '#478a2f', 2.3 * s);
          ctx.beginPath(); ctx.moveTo(0, 0.6 * s); ctx.quadraticCurveTo(15 * s, 7.5 * s, 31 * s, 1.6 * s); ctx.quadraticCurveTo(15 * s, -2 * s, 0, 0.6 * s); ctx.closePath(); ctx.fillStyle = '#e8487c'; ctx.fill();
          for (let i = 0; i < 4; i++) disc(ctx, (5 + i * 6) * s, (9.6 + sin(i * 2) * 1.8) * s, 1.3 * s, d > 0 ? '#8fd05e' : '#6bb046'); ctx.restore();
        };
        // the throat, a tongue, then the two halves of the trap
        ctx.beginPath(); ctx.moveTo(-9 * s, 0); ctx.lineTo(20 * s, 20 * s * o); ctx.lineTo(20 * s, -16 * s * o); ctx.closePath(); ctx.fillStyle = '#7a1238'; ctx.fill(); line(ctx, [-4 * s, -1 * s, 8 * s, (-3 + sin(t * 5)) * s, 18 * s, (-1 + sin(t * 5 + 1) * 3) * s], '#ff86ac', 3 * s);
        lobe(-1); lobe(1);
        // two little flowers where the eyes would be
        for (const [x, y, r] of [[-3, 17, 5], [6, 20.5, 4.2]]) { const sw = sin(t * 2.6 + x) * 1.2 * s; wire(ctx, [x * s, (y - 7) * s, x * s + sw, y * s], '#5aa83a', 1.8 * s, 1.8 * s); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 0.4; disc(ctx, x * s + sw + cos(a) * r * 0.7 * s, (y + 2) * s + sin(a) * r * 0.7 * s, r * 0.52 * s, '#ffffff', 1 * s); } disc(ctx, x * s + sw, (y + 2) * s, r * 0.5 * s, '#ffcf3f'); disc(ctx, x * s + sw + 0.9 * s, (y + 2) * s, 1.1 * s, INK); }
      },
    }),
  });

  // =====================================================================
  // VESPER — CATHEDRAL: the bats in the belfry took the windows with them. Wings of stained glass with the light behind
  // them, and a rose window turning behind his head
  // =====================================================================
  D.vesper = (def) => {
    const GL = ['#d8324a', '#2f6fe0', '#f2b632', '#2fae7a', '#8a46d8', '#ff7d4a', '#39b8d8'], LEAD = '#1b1622';
    const wing = (ctx, J, a, el, ha, s, k, t) => {
      const hp = J.hip, mx = (ha.x + hp.x) / 2, my = (ha.y + hp.y) / 2, ex = (el.x + hp.x) / 2, ey = (el.y + hp.y) / 2;
      ctx.save(); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(el.x, el.y); ctx.lineTo(ha.x, ha.y); ctx.quadraticCurveTo(U.lerp(ha.x, el.x, 0.3) + (hp.x - el.x) * 0.15, U.lerp(ha.y, el.y, 0.3) + 6 * s, mx, my); ctx.quadraticCurveTo(ex, ey, hp.x, hp.y); ctx.closePath();
      ctx.strokeStyle = LEAD; ctx.lineWidth = 4.4 * s; ctx.lineJoin = 'round'; ctx.stroke(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fill();
      // panes fanning out from the shoulder, cut across in rings
      const n = 6, A = Math.atan2(ha.y - a.y, ha.x - a.x), B = Math.atan2(hp.y - a.y, hp.x - a.x), w = U.wrapAngle(B - A), R = 48 * s;
      for (let i = -1; i <= n; i++) for (let r = 0; r < 4; r++) { const q0 = A + w * i / n, q1 = A + w * (i + 1) / n, r0 = R * r / 4, r1 = R * (r + 1) / 4, sh = 0.72 + 0.28 * sin(t * 1.6 + i + r * 1.7 + k); ctx.beginPath(); ctx.moveTo(a.x + cos(q0) * r0, a.y + sin(q0) * r0); ctx.lineTo(a.x + cos(q0) * r1, a.y + sin(q0) * r1); ctx.lineTo(a.x + cos(q1) * r1, a.y + sin(q1) * r1); ctx.lineTo(a.x + cos(q1) * r0, a.y + sin(q1) * r0); ctx.closePath(); const al = ctx.globalAlpha; ctx.globalAlpha = al * sh * (k ? 1 : 0.8); ctx.fillStyle = GL[((i + 1) * 3 + r * 2 + k) % 7]; ctx.fill(); ctx.globalAlpha = al; ctx.strokeStyle = LEAD; ctx.lineWidth = 1.7 * s; ctx.stroke(); }
      ctx.restore(); ctx.restore();
    };
    return {
      skinName: 'CATHEDRAL', fx: ['70,30,110', '242,182,50', '255,244,214'], fxFilter: 'hue-rotate(110deg) saturate(1.4)',
      style: st(def, { color: '#2a2233', colorBack: '#1b1622', glowRGB: '242,182,50', rim: '#d9a63a', rimW: 1.1 }), colors: { main: '#6a37a8', light: '#fff0cc', dark: '#1b1622' },
      decor: layers(def, {
        keep: ['hair'],
        back(ctx, pup, J, s) {
          const t = T(pup), f = J.facing || 1, x = J.head.x - f * 2 * s, y = J.head.y - 1 * s, R = 23 * s;
          glow(ctx, x, y, 46 * s, '255,226,150', 0.5); disc(ctx, x, y, R, LEAD, 2 * s);
          for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.25; ctx.beginPath(); ctx.moveTo(x + cos(a - 0.2) * R * 0.5, y + sin(a - 0.2) * R * 0.5); ctx.lineTo(x + cos(a - 0.21) * R * 0.86, y + sin(a - 0.21) * R * 0.86); ctx.arc(x + cos(a) * R * 0.78, y + sin(a) * R * 0.78, R * 0.17, a - 1.2, a + 1.2); ctx.lineTo(x + cos(a + 0.2) * R * 0.5, y + sin(a + 0.2) * R * 0.5); ctx.closePath(); ctx.fillStyle = GL[i % 7]; ctx.fill(); }
          ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.strokeStyle = '#d9a63a'; ctx.lineWidth = 2 * s; ctx.stroke();
          // the tails of his coat are a window too: a pointed arch of it either side, swinging
          for (const k of [1, 0]) {
            const w = sin(t * 2.4 + k) * 0.06; ctx.save(); ctx.translate(J.neck.x - f * 2 * s, J.neck.y + 3 * s); ctx.rotate(f * (0.24 + k * 0.42 + w)); const path = () => { ctx.beginPath(); ctx.moveTo(-3 * s, 0); ctx.quadraticCurveTo(-13 * s, 30 * s, -10 * s, 54 * s); ctx.lineTo(0, 68 * s); ctx.lineTo(10 * s, 54 * s); ctx.quadraticCurveTo(13 * s, 30 * s, 3 * s, 0); ctx.closePath(); };
            path(); ctx.strokeStyle = LEAD; ctx.lineWidth = 5 * s; ctx.stroke(); ctx.save(); ctx.clip();
            for (let r = 0; r < 7; r++) for (let c = 0; c < 3; c++) { const x0 = (-13 + c * 8.7) * s, y0 = r * 10 * s, sk = (c === 1 ? 5 : 0) * s; poly(ctx, [x0, y0 + 5 * s - sk, x0 + 8.7 * s, y0 + sk, x0 + 8.7 * s, y0 + 10 * s + sk, x0, y0 + 15 * s - sk]); ctx.fillStyle = GL[(r * 2 + c * 3 + k * 2) % 7]; const al = ctx.globalAlpha; ctx.fill(); ctx.globalAlpha = al * (0.18 + 0.18 * sin(t * 1.6 + r + c)); ctx.fillStyle = '#fff6d8'; ctx.fill(); ctx.globalAlpha = al; ctx.strokeStyle = LEAD; ctx.lineWidth = 1.7 * s; ctx.stroke(); }
            ctx.restore(); path(); ctx.strokeStyle = '#d9a63a'; ctx.lineWidth = 1.6 * s; ctx.stroke(); ctx.restore();
          }
          wing(ctx, J, J.sh, J.eB, J.hB, s, 0, t);
        },
        mid(ctx, pup, J, s) { wing(ctx, J, J.neck, J.eF, J.hF, s, 1, T(pup)); },
        torso(ctx, l, s) { shape(ctx, [l * 0.12, -1.3 * s, l * 0.12, 1.3 * s, l * 0.32, 1.3 * s, l * 0.32, 3.4 * s, l * 0.42, 3.4 * s, l * 0.42, 1.3 * s, l * 0.8, 1.3 * s, l * 0.8, -1.3 * s, l * 0.42, -1.3 * s, l * 0.42, -3.4 * s, l * 0.32, -3.4 * s, l * 0.32, -1.3 * s], '#f2b632', 1 * s); },
        head(ctx, s, pup) { // a lancet window for a face, lit from inside
          const g = 0.8 + 0.2 * sin(T(pup) * 3); for (const [x, c] of [[2.4, '#f2b632'], [7, '#d8324a']]) { ctx.beginPath(); ctx.moveTo((x - 1.8) * s, -4 * s); ctx.lineTo((x - 1.8) * s, 3 * s); ctx.quadraticCurveTo((x - 1.6) * s, 6 * s, x * s, 8 * s); ctx.quadraticCurveTo((x + 1.6) * s, 6 * s, (x + 1.8) * s, 3 * s); ctx.lineTo((x + 1.8) * s, -4 * s); ctx.closePath(); ctx.fillStyle = c; ctx.save(); ctx.globalAlpha *= g; ctx.fill(); ctx.restore(); ctx.strokeStyle = LEAD; ctx.lineWidth = 0.9 * s; ctx.stroke(); line(ctx, [(x - 1.8) * s, 1 * s, (x + 1.8) * s, 1 * s], LEAD, 0.9 * s); }
        },
      }),
    };
  };

  // =====================================================================
  // TECHMASTER — PRIME TIME: he hijacked so many screens he ended up behind one. An old television for a head, rabbit ears
  // and all, that won't stay on a channel, test-card bars down his limbs, and his plug trailing behind him
  // =====================================================================
  const BARS = ['#f2f2f2', '#f0dc3c', '#3cd6e0', '#48d24a', '#e04ad8', '#e63a3a', '#3a56e6'];
  D.techmaster = (def) => ({
    skinName: 'PRIME TIME', fx: ['34,30,70', '60,214,224', '240,252,255'], fxFilter: null,
    style: st(def, { color: '#2b2836', colorBack: '#1e1c27', glowRGB: '60,214,224', width: 6, hollow: 0 }), colors: { main: '#3a6f9a', light: '#e2fbff', dark: '#1e1c27' },
    decor: layers(def, {
      keep: ['back', 'front'],
      tex: (ctx, l, s, pup, k, i) => { if (i) for (let j = 0; j < 7; j++) { ctx.fillStyle = BARS[j]; ctx.fillRect(l * 0.34 + j * l * 0.075, -3 * s, l * 0.08, 6 * s); } },
      back(ctx, pup, J, s) {
        const t = T(pup), f = J.facing || 1, p = [J.hip.x - f * 2 * s, J.hip.y - 4 * s]; for (let i = 1; i < 9; i++) p.push(J.hip.x - f * (2 + i * 6) * s, J.hip.y + (-4 + i * 4.2 + sin(t * 3.4 - i * 0.8) * i * 0.9) * s); wire(ctx, p, '#3c3a48', 2.4 * s, 2 * s);
        ctx.save(); ctx.translate(p[16], p[17]); ctx.rotate(Math.atan2(p[17] - p[15], p[16] - p[14])); wire(ctx, [6 * s, -2 * s, 11 * s, -2 * s], '#d8dce6', 1.4 * s, 1.4 * s); wire(ctx, [6 * s, 2 * s, 11 * s, 2 * s], '#d8dce6', 1.4 * s, 1.4 * s); rbox(ctx, -1 * s, -4.4 * s, 8 * s, 8.8 * s, 2 * s); fillInk(ctx, '#f2f2f2', 1.6 * s); ctx.restore();
      },
      torso(ctx, l, s, pup) { const t = T(pup); rbox(ctx, l * 0.18, -5 * s, l * 0.5, 10 * s, 1.5 * s); fillInk(ctx, '#17151d', 1.6 * s); for (let i = 0; i < 5; i++) { const h = (0.3 + 0.7 * Math.abs(sin(t * (5 + i) + i * 2))) * 7.6 * s; ctx.fillStyle = BARS[(i + 1) % 7]; ctx.fillRect(l * (0.23 + i * 0.085), 4 * s - h, l * 0.055, h); } },
      head(ctx, s, pup) {
        const t = T(pup), ch = Math.floor(t / 1.7) % 5, u = (t / 1.7) % 1, sw = u < 0.13 || (pup.fx.glitch || 0) > 0.1, x0 = -11 * s, y0 = -10 * s, w = 24 * s, h = 20 * s;
        wire(ctx, [-1 * s, 12 * s, -13 * s, 28 * s], '#c9d0da', 1.6 * s, 1.8 * s); wire(ctx, [1 * s, 12 * s, 9 * s, 31 * s], '#c9d0da', 1.6 * s, 1.8 * s); disc(ctx, -13 * s, 28 * s, 2.5 * s, '#e63a3a', 1.4 * s); disc(ctx, 9 * s, 31 * s, 2.5 * s, '#e63a3a', 1.4 * s); oval(ctx, 0, 13 * s, 6 * s, 3 * s, 0, '#5a4030', 1.6 * s);
        rbox(ctx, -19 * s, -13.5 * s, 35.5 * s, 27 * s, 5 * s); fillInk(ctx, '#a0643a', 2.4 * s); rbox(ctx, -17 * s, -11.5 * s, 31.5 * s, 23 * s, 4 * s); ctx.strokeStyle = '#c98a55'; ctx.lineWidth = 1.2 * s; ctx.stroke();
        disc(ctx, -14.6 * s, 6 * s, 2.4 * s, '#e8dcc0', 1.2 * s); line(ctx, [-14.6 * s, 6 * s, (-14.6 + cos(ch * 1.2) * 2) * s, (6 + sin(ch * 1.2) * 2) * s], INK, 1 * s); disc(ctx, -14.6 * s, 0, 2 * s, '#e8dcc0', 1.2 * s); for (let i = 0; i < 3; i++) line(ctx, [-16.4 * s, (-4.6 - i * 2) * s, -12.8 * s, (-4.6 - i * 2) * s], INK, 0.9 * s);
        // whatever's on
        ctx.save(); rbox(ctx, x0, y0, w, h, 4 * s); ctx.fillStyle = '#10131c'; ctx.fill(); ctx.clip();
        const eyes = (c, dx) => { ctx.fillStyle = c; ctx.fillRect((2 + (dx || 0)) * s, 0, 3 * s, 6 * s); ctx.fillRect((8 + (dx || 0)) * s, 0, 3 * s, 6 * s); };
        if (pup.flash > 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, y0, w, h); }
        else if (sw) for (let i = 0; i < 40; i++) { const q = rnd(i + Math.floor(t * 30) * 41); ctx.fillStyle = q > 0.5 ? '#e6e8f0' : '#555a6a'; ctx.fillRect(x0 + rnd(i * 7 + Math.floor(t * 30)) * w, y0 + q * h, 5 * s, 1.8 * s); }
        else if (ch === 0) { for (let i = 0; i < 7; i++) { ctx.fillStyle = BARS[i]; ctx.fillRect(x0 + i * w / 7, y0, w / 7 + 1, h); } eyes(INK); line(ctx, [3 * s, -5 * s, 10 * s, -5 * s], INK, 2 * s); }
        else if (ch === 1) { const g = ctx.createLinearGradient(0, y0 + h, 0, y0); g.addColorStop(0, '#3b1a6e'); g.addColorStop(0.55, '#ff5fa2'); g.addColorStop(0.56, '#1a1040'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h); disc(ctx, 2 * s, 1 * s, 6 * s, '#ffd23f'); ctx.fillStyle = '#1a1040'; ctx.fillRect(x0, y0, w, h * 0.45); ctx.strokeStyle = '#3cd6e0'; ctx.lineWidth = 0.8 * s; ctx.beginPath(); for (let i = -4; i < 5; i++) { ctx.moveTo(2 * s, -1 * s); ctx.lineTo((2 + i * 6) * s, y0); } for (let i = 0; i < 3; i++) { const y = -1 * s - ((i + t * 1.5 % 1) / 3) ** 2 * 9 * s; ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); } ctx.stroke(); }
        else if (ch === 2) { ctx.fillStyle = '#48d24a'; ctx.fillRect(x0, y0, w, h); eyes('#0d3010', sin(t * 5)); ctx.beginPath(); ctx.arc(6.5 * s, -2 * s, 4.6 * s, Math.PI, TAU); ctx.fillStyle = '#0d3010'; ctx.fill(); }
        else if (ch === 3) { ctx.fillStyle = '#3a56e6'; ctx.fillRect(x0, y0, w, h); disc(ctx, (3 + sin(t * 3) * 3) * s, 1 * s, 7 * s, '#ffffff'); disc(ctx, (5 + sin(t * 3) * 4) * s, 1 * s, 3.4 * s, '#e63a3a'); disc(ctx, (5.6 + sin(t * 3) * 4) * s, 1 * s, 1.6 * s, INK); }
        else { ctx.fillStyle = '#e63a3a'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = '#fff'; poly(ctx, [1 * s, 6 * s, 6 * s, 3.4 * s, 1 * s, 1 * s]); ctx.fill(); poly(ctx, [12 * s, 6 * s, 7.6 * s, 3.4 * s, 12 * s, 1 * s]); ctx.fill(); line(ctx, [1 * s, -5 * s, 4 * s, -3 * s, 7 * s, -5 * s, 10 * s, -3 * s], '#fff', 1.8 * s); }
        ctx.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 0; y < 10; y++) ctx.fillRect(x0, y0 + y * h / 10, w, h / 22); ctx.fillStyle = 'rgba(255,255,255,0.22)'; poly(ctx, [x0, y0 + h, x0 + w * 0.4, y0 + h, x0, y0 + h * 0.4]); ctx.fill(); ctx.restore();
        rbox(ctx, x0, y0, w, h, 4 * s); ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.stroke();
      },
    }),
  });
  Object.assign(SL.SkinKit, { rnd, disc, oval, line, wire, rbox, fillInk, flame, glow, gear, layers, recolour, st, bands, under, cloudAt, twinkle, leafAt });
})();
