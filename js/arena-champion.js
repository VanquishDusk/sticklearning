/* Stick Legends — THE HALL OF CHAMPIONS: where you fight your own champion skin.
   A marble hall open to the evening: a moon, a statue of the very champion you've come to beat, banners and lantern
   light in their colours, and a floor polished to a mirror, because the one across from you is you. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, TAU = Math.PI * 2;
  const INK = SL.INK || '#1c1b1f', W = 2800, CX = W / 2;
  const ly = SL.Camera.ly;
  const Au = () => SL.Audio;

  // ---------------- colour ----------------
  function rgb(c) {
    let m = /^#([0-9a-f]{6})$/i.exec(c || '');
    if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
    m = /(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(c || '');
    return m ? [+m[1], +m[2], +m[3]] : [217, 164, 65];
  }
  const mixA = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const css = (a, o) => (o === undefined ? 'rgb(' + a.join(',') + ')' : 'rgba(' + a.join(',') + ',' + (+o).toFixed(3) + ')');
  const lum = (a) => (a[0] * 0.3 + a[1] * 0.59 + a[2] * 0.11) / 255;
  /** the champion's own colour, kept bright enough to glow and strong enough to dye a banner */
  function palette(def) {
    const tr = rgb(def && (def.trailRGB || def.elementRGB)), mn = rgb(def && def.colors && def.colors.main), lt = rgb(def && def.colors && def.colors.light);
    const sat = (a) => Math.max(...a) - Math.min(...a);
    let c = sat(mn) >= sat(tr) ? mn : tr;
    if (sat(c) < 26) c = lum(lt) > 0.4 && sat(lt) > 26 ? lt : [214, 170, 92];   // black, white and grey champions get gold
    let glow = c; while (lum(glow) < 0.62) glow = mixA(glow, [255, 255, 255], 0.18);
    let dye = c; while (lum(dye) > 0.42) dye = mixA(dye, [40, 14, 40], 0.14);
    return { glow, dye };
  }

  // ---------------- the statue ----------------
  const GOLD = [[58, 38, 78], [138, 84, 96], [214, 148, 96], [255, 222, 158], [255, 247, 222]];
  /** the champion cast in gold, once per match: the real puppet with all their gear, re-coloured by how light each pixel is */
  function castStatue(def) {
    const w = 460, h = 520, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    try {
      const p = new SL.Puppet(def, 2.55), up = SL.P(-0.04, -0.22, 3.02, 0.05, -0.35, 1.5, 0.3, -0.12, -0.3, -0.06);
      p.snap(up); p.place(w / 2, h - 14, 1, true);
      for (let i = 0; i < 30; i++) { p.set(up, 20); p.place(w / 2, h - 14, 1, true); p.update(1 / 60); }
      p.draw(x);
      const D = x.getImageData(0, 0, w, h), d = D.data;
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const yy = Math.floor(i / 4 / w) / h, l = Math.min(0.999, Math.max(0, lum([d[i], d[i + 1], d[i + 2]]) * 0.62 + 0.3 - yy * 0.22)), q = l * (GOLD.length - 1), k = Math.floor(q), m = mixA(GOLD[k], GOLD[k + 1], q - k);
        d[i] = m[0]; d[i + 1] = m[1]; d[i + 2] = m[2]; d[i + 3] = d[i + 3] > 90 ? 255 : d[i + 3];
      }
      x.putImageData(D, 0, 0);
    } catch (e) { return null; }
    return c;
  }

  // ---------------- pieces ----------------
  const STARS = (function () { const r = U.rng(41), o = []; for (let i = 0; i < 90; i++) o.push([r() * 1280, r() * r() * 330, 0.6 + r() * 1.5, r() * 6]); return o; })();
  const CLOUDS = (function () { const r = U.rng(8), o = []; for (let i = 0; i < 9; i++) o.push([r() * 1900, 250 + r() * 170, 170 + r() * 260, 8 + r() * 14, 3 + r() * 6]); return o; })();
  const HILLS = (function () { const r = U.rng(19), o = []; for (let i = 0; i <= 44; i++) o.push(18 + r() * 54 + (i % 7 === 3 ? 60 + r() * 40 : 0)); return o; })();

  /** the sky and its ribbons of light: soft, slow things, so they're painted small and only now and then */
  function sky(st, t) {
    if (!st.sky) { st.sky = document.createElement('canvas'); st.sky.width = 650; st.sky.height = 370; st.skyT = -9; }
    if (Math.abs(t - st.skyT) < 0.07) return st.sky;
    st.skyT = t;
    const P = st.P, ctx = st.sky.getContext('2d'); ctx.setTransform(0.5, 0, 0, 0.5, 5, 5);
    let g = ctx.createLinearGradient(0, 0, 0, 720);
    [[0, [38, 32, 82]], [0.26, [92, 66, 132]], [0.46, [184, 112, 148]], [0.62, [246, 170, 142]], [0.76, [255, 228, 180]]].forEach((s, i) => g.addColorStop(s[0], css(mixA(s[1], P.glow, i === 0 ? 0.05 : i < 3 ? 0.13 : 0.08))));
    ctx.fillStyle = g; ctx.fillRect(-10, -10, 1300, 740);
    // ribbons of light in the champion's colour
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); const y0 = 70 + i * 52, top = [];
      for (let x = -20; x <= 1300; x += 44) { const y = y0 + Math.sin(x * 0.0052 + t * 0.22 + i * 1.9) * 40 + Math.sin(x * 0.013 - t * 0.31 + i) * 13; top.push([x, y]); ctx.lineTo(x, y); }
      for (let k = top.length - 1; k >= 0; k--) ctx.lineTo(top[k][0], top[k][1] + 66 + 34 * Math.sin(top[k][0] * 0.009 + t * 0.4 + i * 2)); ctx.closePath();
      g = ctx.createLinearGradient(0, y0 - 40, 0, y0 + 140); g.addColorStop(0, css(P.glow, 0)); g.addColorStop(0.45, css(P.glow, 0.17 + 0.1 * st.hype)); g.addColorStop(1, css(P.glow, 0)); ctx.fillStyle = g; ctx.fill();
    }
    return st.sky;
  }
  /** the moon and its glow, painted once a match */
  function moon(P) {
    const R = 186, S = R * 6, c = document.createElement('canvas'); c.width = c.height = S; const ctx = c.getContext('2d'); ctx.translate(S / 2, S / 2);
    let g = ctx.createRadialGradient(0, 0, R * 0.6, 0, 0, R * 2.9); g.addColorStop(0, css(mixA(P.glow, [255, 240, 205], 0.6), 0.6)); g.addColorStop(0.4, css(P.glow, 0.24)); g.addColorStop(1, css(P.glow, 0)); ctx.fillStyle = g; ctx.fillRect(-S / 2, -S / 2, S, S);
    g = ctx.createLinearGradient(0, -R, 0, R); g.addColorStop(0, '#fffdf2'); g.addColorStop(1, css(mixA([255, 214, 160], P.glow, 0.25))); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(226,170,140,0.2)'; for (const k of [[-84, -52, 34], [70, -96, 20], [104, 30, 36], [-112, 48, 22], [-20, -132, 15]]) { ctx.beginPath(); ctx.arc(k[0], k[1], k[2], 0, TAU); ctx.fill(); }
    return c;
  }
  /** a fluted marble column standing on y, h tall */
  function column(ctx, x, y, w, h, C, line) {
    const b = w * 0.32, cap = h - w * 0.62;
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, C[0]); g.addColorStop(0.34, C[1]); g.addColorStop(1, C[2]);
    ctx.fillStyle = g; ctx.strokeStyle = C[3]; ctx.lineWidth = line; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - w * 0.5, y - b); ctx.lineTo(x - w * 0.43, y - cap); ctx.lineTo(x + w * 0.43, y - cap); ctx.lineTo(x + w * 0.5, y - b); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.globalAlpha *= 0.35; ctx.beginPath();
    for (const k of [-0.26, -0.09, 0.09, 0.26]) { ctx.moveTo(x + w * k, y - b); ctx.lineTo(x + w * k * 0.88, y - cap); } ctx.stroke(); ctx.globalAlpha /= 0.35;
    ctx.beginPath(); ctx.rect(x - w * 0.68, y - b * 0.55, w * 1.36, b * 0.55); ctx.rect(x - w * 0.58, y - b, w * 1.16, b * 0.45);
    ctx.rect(x - w * 0.56, y - cap - w * 0.2, w * 1.12, w * 0.2); ctx.fill(); ctx.stroke();
    // a gilded capital
    ctx.fillStyle = C[4]; ctx.beginPath(); ctx.rect(x - w * 0.74, y - h, w * 1.48, w * 0.24); ctx.moveTo(x - w * 0.52, y - cap - w * 0.2); ctx.lineTo(x - w * 0.72, y - h + w * 0.24); ctx.lineTo(x + w * 0.72, y - h + w * 0.24); ctx.lineTo(x + w * 0.52, y - cap - w * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  /** a long banner that stirs, with the champion's sign on it */
  function banner(ctx, x, y, w, h, t, P, sign) {
    const sw = (k) => Math.sin(t * 1.3 + x * 0.01 + k * 2.4) * 9 * k;
    ctx.beginPath(); ctx.moveTo(x - w / 2, y);
    for (let i = 1; i <= 8; i++) ctx.lineTo(x - w / 2 + sw(i / 8), y + h * i / 8);
    ctx.lineTo(x + sw(1.1), y + h + w * 0.42);
    for (let i = 8; i >= 0; i--) ctx.lineTo(x + w / 2 + sw(i / 8), y + h * i / 8);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, css(mixA(P.dye, [30, 16, 48], 0.35))); g.addColorStop(1, css(mixA(P.dye, [255, 190, 150], 0.14)));
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#e2b25a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#f5d48c'; ctx.textAlign = 'center'; ctx.font = '900 ' + Math.round(w * 0.6) + 'px ' + SL.UI.JP; ctx.fillText(sign, x + sw(0.42), y + h * 0.46);
    ctx.fillStyle = '#c99442'; ctx.fillRect(x - w / 2 - 9, y - 5, w + 18, 8);
  }
  /** a paper lantern hanging on a thread */
  function lantern(ctx, x, y, r, t, P, len) {
    const a = Math.sin(t * 0.9 + x) * 0.06; ctx.save(); ctx.translate(x, y - len); ctx.rotate(a);
    ctx.strokeStyle = 'rgba(70,40,80,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len - r); ctx.stroke(); ctx.translate(0, len);
    const k = 0.86 + 0.14 * Math.sin(t * 3.1 + x * 3), g = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 4.6);
    g.addColorStop(0, css(P.glow, 0.5 * k)); g.addColorStop(1, css(P.glow, 0)); ctx.fillStyle = g; ctx.fillRect(-r * 4.6, -r * 4.6, r * 9.2, r * 9.2);
    ctx.fillStyle = css(mixA(P.glow, [255, 246, 214], 0.45)); ctx.strokeStyle = '#6b3f4e'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.86, r, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.4, r, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#c99442'; ctx.fillRect(-r * 0.42, -r - 3, r * 0.84, 5); ctx.fillRect(-r * 0.42, r - 2, r * 0.84, 5); ctx.restore();
  }
  /** a laurel wreath: n leaves up each side of a circle of radius r */
  function laurel(ctx, r, n, len, fill, line) {
    ctx.fillStyle = fill; ctx.strokeStyle = line; ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + s * (0.16 + i / n * 2.5);
      for (const o of [-1, 1]) { ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a + s * Math.PI / 2 + o * s * 0.5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0); ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0); ctx.fill(); ctx.stroke(); ctx.restore(); }
    }
  }

  /** is x (in layer p's own coordinates) within w of the screen? */
  const seen = (cam, p, x, w) => Math.abs(x - cam.x * p) < 660 / (1 + (cam.Z - 1) * p) + w;

  const FAR = ['#a77f9f', '#e6c0bd', '#b48aa6', '#7d5b85', '#e0b070'], NEAR = ['#b79aae', '#fff0e2', '#c9a4b0', '#54385f', '#eec06a'];

  SL.Arenas.add({
    id: 'champion',
    name: 'Hall of Champions',
    sub: 'Only one of you walks out in the skin',
    width: W, platforms: [], theme: ['#c98a8e', INK], noShow: true,
    init(m) {
      const def = (m && m.o && m.o.b) || SL.Skins.skinned(SL.Roster[0]);
      return { hype: 0.3, m: m || null, P: palette(def), sign: def.kanji || '王', statue: castStatue(def), rip: [], fw: [], fwT: 0.3, was: [] };
    },
    ambient(dt, cam, st) {
      st.hype = Math.max(0.2, (st.hype || 0) - dt * 0.08);
      const wv = st.wave; if (wv) { wv.ph += dt * (wv.speed || 14); wv.amp = U.damp(wv.amp, 0, wv.decay || 2.5, dt); }
      for (const r of st.rip) r.t += dt;
      while (st.rip.length && st.rip[0].t > 0.9) st.rip.shift();
      for (const f of st.fw) f.t += dt;
      while (st.fw.length && st.fw[0].t > 1.9) st.fw.shift();
      const m = st.m; if (!m) return;
      // the floor answers their feet: a ring where someone lands, small ones as they run
      (m.fighters || []).forEach((f, i) => {
        const w = st.was[i] || (st.was[i] = { g: true, s: 0 });
        if (f.onGround && !w.g) st.rip.push({ x: f.x, t: 0, r: 120 });
        if (f.onGround && Math.abs(f.vx) > 150) { w.s += Math.abs(f.vx) * dt; if (w.s > 95) { w.s = 0; st.rip.push({ x: f.x, t: 0, r: 52 }); } }
        w.g = f.onGround;
      });
      // and when it's over, the sky goes up
      if ((m.phase === 'ko' || m.phase === 'result') && !(m.kill && !m.kill.done)) {
        st.fwT -= dt;
        if (st.fwT <= 0) { st.fwT = U.rand(0.35, 0.75); st.fw.push({ x: U.rand(150, 1130), y: U.rand(90, 300), t: 0, s: Math.random() * 99 | 0, c: Math.random() < 0.55 ? st.P.glow : [255, 222, 150] }); Au().play('thunk', 0.25); }
      }
    },
    drawBg(ctx, cam, t, st) {
      const P = st.P; cam.screen(ctx);
      let g; ctx.drawImage(sky(st, t), -10, -10, 1300, 740);
      ctx.fillStyle = '#fff';
      for (const s of STARS) { ctx.globalAlpha = (0.35 + 0.5 * Math.abs(Math.sin(t * 0.8 + s[3]))) * (1 - s[1] / 340); ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      // fireworks, behind everything that's built
      for (const f of st.fw) {
        const k = f.t / 1.9, R = 150 * U.ease.out(Math.min(1, k * 1.5)), r = U.rng(f.s + 3); ctx.lineCap = 'round';
        for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + r() * 0.2, q = R * (0.55 + r() * 0.45), x = f.x + Math.cos(a) * q, y = f.y + Math.sin(a) * q + 90 * k * k; ctx.globalAlpha = Math.max(0, 1 - k) * 0.9; ctx.strokeStyle = i % 3 ? css(f.c) : '#fffbe8'; ctx.lineWidth = 3 * (1 - k) + 0.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * 22 * (1 - k), y - Math.sin(a) * 22 * (1 - k) - 6 * k); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
      // the moon, dead centre, with a gilded wreath of light turning round it
      cam.layer(ctx, 0.05);
      const mx = CX * 0.05, my = ly(318, 0.05), R = 186;
      const mo = st.moon || (st.moon = moon(P)); ctx.drawImage(mo, mx - R * 3, my - R * 3);
      ctx.save(); ctx.translate(mx, my); ctx.strokeStyle = 'rgba(255,240,205,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, R + 26, 0, TAU); ctx.stroke(); ctx.lineWidth = 7; ctx.setLineDash([3, 21]); ctx.lineDashOffset = -t * 5; ctx.beginPath(); ctx.arc(0, 0, R + 40, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      // long flat clouds
      cam.screen(ctx);
      for (const c of CLOUDS) { const x = ((c[0] + t * c[4]) % 1900) - 320; ctx.fillStyle = 'rgba(255,226,206,0.34)'; ctx.beginPath(); ctx.ellipse(x, c[1], c[2], c[3], 0, 0, TAU); ctx.ellipse(x + c[2] * 0.3, c[1] - c[3] * 0.8, c[2] * 0.45, c[3] * 0.9, 0, 0, TAU); ctx.fill(); }
      // hills across the water
      cam.layer(ctx, 0.14);
      const hx = CX * 0.14, hy = ly(486, 0.14);
      ctx.fillStyle = css(mixA([176, 122, 156], P.glow, 0.12)); ctx.beginPath(); ctx.moveTo(hx - 1100, hy); HILLS.forEach((h, i) => ctx.lineTo(hx - 1100 + i * 50, hy - h)); ctx.lineTo(hx + 1100, hy); ctx.closePath(); ctx.fill();
      g = ctx.createLinearGradient(0, hy, 0, hy + 150); g.addColorStop(0, '#ffe3b8'); g.addColorStop(0.5, css(mixA([238, 170, 152], P.glow, 0.1))); g.addColorStop(1, '#c78a9c'); ctx.fillStyle = g; ctx.fillRect(hx - 1500, hy, 3000, 700);
      ctx.fillStyle = 'rgba(255,250,228,0.75)'; for (let i = 0; i < 13; i++) { const w = (70 - i * 2.5) * (0.6 + 0.4 * Math.sin(t * 1.6 + i * 1.7)); ctx.fillRect(hx - w / 2 + Math.sin(i * 5) * 12, hy + 4 + i * 6, w, 2.2); }
      // the champion, in gold, on their plinth
      cam.layer(ctx, 0.26);
      const sx = CX * 0.26, sy = ly(538, 0.26);
      g = ctx.createLinearGradient(sx - 120, 0, sx + 120, 0); g.addColorStop(0, '#9a7096'); g.addColorStop(0.4, '#f0cdc2'); g.addColorStop(1, '#a67c9c'); ctx.fillStyle = g; ctx.strokeStyle = '#6d4a78'; ctx.lineWidth = 2;
      for (const b of [[150, 30, 0], [122, 20, 30], [92, 74, 50], [110, 12, 124]]) { ctx.beginPath(); ctx.rect(sx - b[0], sy - b[2] - b[1], b[0] * 2, b[1]); ctx.fill(); ctx.stroke(); }
      ctx.save(); ctx.translate(sx, sy - 87); ctx.scale(0.62, 0.62); laurel(ctx, 38, 7, 19, '#e8bb62', '#8a5a4c'); ctx.fillStyle = '#7a4a62'; ctx.font = '900 40px ' + SL.UI.JP; ctx.textAlign = 'center'; ctx.fillText(st.sign, 0, 13); ctx.restore();
      if (st.statue) ctx.drawImage(st.statue, sx - 146, sy - 136 - 326, 292, 330);
      // the colonnade: two wings of arches, open in the middle, banners and lanterns between them
      cam.layer(ctx, 0.42);
      const cx = CX * 0.42, cy = ly(546, 0.42), H = 372, S = 176;
      for (const s of [-1, 1]) {
        for (let i = 5; i >= 0; i--) {
          const x = cx + s * (292 + i * S), n = x + s * S; if (!seen(cam, 0.42, (x + n) / 2, S)) continue;
          if (i < 5) {
            ctx.fillStyle = '#d3a9b2'; ctx.strokeStyle = '#7d5b85'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x, cy - H + 2); ctx.lineTo(n, cy - H + 2); ctx.lineTo(n - s * 18, cy - H + 2); ctx.bezierCurveTo(n - s * 24, cy - H - 74, x + s * 24, cy - H - 74, x + s * 18, cy - H + 2); ctx.lineTo(x, cy - H + 2); ctx.lineTo(x, cy - H - 82); ctx.lineTo(n, cy - H - 82); ctx.lineTo(n, cy - H + 2); ctx.closePath(); ctx.fill('evenodd'); ctx.stroke();
            if (i % 2 === 0) banner(ctx, (x + n) / 2, cy - H - 36, 62, 176, t, P, st.sign); else lantern(ctx, (x + n) / 2, cy - H + 66, 19, t, P, 110);
          }
        }
        for (let i = 5; i >= 0; i--) if (seen(cam, 0.42, cx + s * (292 + i * S), 40)) column(ctx, cx + s * (292 + i * S), cy, 34, H, FAR, 2);
        // the entablature along the top, with a gold line in it
        const a = cx + s * 268, b = cx + s * (292 + 5 * S + 30); ctx.fillStyle = '#ecc9c2'; ctx.strokeStyle = '#7d5b85'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(Math.min(a, b), cy - H - 112, Math.abs(b - a), 32); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e0b070'; ctx.fillRect(Math.min(a, b) + 3, cy - H - 98, Math.abs(b - a) - 6, 5);
      }
      // a low step where the hall ends and the water begins
      ctx.fillStyle = '#e4bdb8'; ctx.fillRect(cx - 1500, cy - 10, 3000, 400); ctx.fillStyle = '#7d5b85'; ctx.fillRect(cx - 1500, cy - 11, 3000, 2); ctx.fillStyle = '#e0b070'; ctx.fillRect(cx - 1500, cy - 5, 3000, 3);
      // evening haze, so whoever is fighting stands clear of all of it
      cam.screen(ctx); g = ctx.createLinearGradient(0, 330, 0, 600); g.addColorStop(0, 'rgba(255,232,206,0)'); g.addColorStop(1, 'rgba(255,236,212,0.62)'); ctx.fillStyle = g; ctx.fillRect(0, 330, 1280, 390);
      // four great columns, close up, with fire bowls between them
      cam.layer(ctx, 0.74);
      const nx = CX * 0.74, ny = ly(556, 0.74);
      for (const s of [-1, 1]) for (const d of [560, 1180]) {
        if (!seen(cam, 0.74, nx + s * (d - 60), 200)) continue;
        column(ctx, nx + s * d, ny, 74, 620, NEAR, 2.8);
        const bx = nx + s * (d - 118), by = ny - 92;
        g = ctx.createRadialGradient(bx, by - 26, 4, bx, by - 26, 130); g.addColorStop(0, css(P.glow, 0.5 + 0.08 * Math.sin(t * 9 + d))); g.addColorStop(1, css(P.glow, 0)); ctx.fillStyle = g; ctx.fillRect(bx - 130, by - 156, 260, 260);
        for (let i = 0; i < 3; i++) { const q = 1 - i * 0.3, fl = Math.sin(t * 11 + i + d * s) * 5; ctx.fillStyle = [css(mixA(P.glow, P.dye, 0.45)), css(P.glow), '#fff8de'][i]; ctx.beginPath(); ctx.moveTo(bx - 21 * q, by); ctx.quadraticCurveTo(bx - 23 * q, by - 30 * q, bx + fl, by - 62 * q); ctx.quadraticCurveTo(bx + 23 * q, by - 30 * q, bx + 21 * q, by); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = '#d9a24e'; ctx.strokeStyle = '#54385f'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(bx - 34, by - 5); ctx.lineTo(bx + 34, by - 5); ctx.quadraticCurveTo(bx + 24, by + 20, bx + 6, by + 22); ctx.lineTo(bx + 6, by + 78); ctx.lineTo(bx + 22, by + 92); ctx.lineTo(bx - 22, by + 92); ctx.lineTo(bx - 6, by + 78); ctx.lineTo(bx - 6, by + 22); ctx.quadraticCurveTo(bx - 24, by + 20, bx - 34, by - 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    },
    drawStage(ctx, cam, t, st) {
      const P = st.P, m = st.m, v = cam.view(), L = v.x0 - 200, R = v.x1 + 200; cam.world(ctx);
      let g = ctx.createLinearGradient(0, 0, 0, 230); g.addColorStop(0, '#fde3c8'); g.addColorStop(0.45, css(mixA([226, 172, 172], P.glow, 0.12))); g.addColorStop(1, css(mixA([140, 98, 142], P.glow, 0.1)));
      ctx.fillStyle = g; ctx.fillRect(L, 0, R - L, 1400);
      // the moon in the floor
      const gx = cam.x; ctx.save(); ctx.translate(gx, 0); ctx.scale(1, 0.55); g = ctx.createRadialGradient(0, 40, 10, 0, 40, 330); g.addColorStop(0, 'rgba(255,252,232,0.7)'); g.addColorStop(1, 'rgba(255,246,220,0)'); ctx.fillStyle = g; ctx.fillRect(-340, 0, 680, 400); ctx.restore();
      // and the columns
      for (const s of [-1, 1]) for (const d of [560, 1180]) { const x = cam.x + (CX * 0.74 + s * d - cam.x * 0.74) * (1 + (cam.Z - 1) * 0.74) / cam.Z; g = ctx.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, 'rgba(255,240,226,0.55)'); g.addColorStop(1, 'rgba(255,240,226,0)'); ctx.fillStyle = g; ctx.fillRect(x - 40, 0, 80, 200); }
      // the tiles
      ctx.strokeStyle = 'rgba(128,84,128,0.26)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let x = Math.floor(L / 200 - 4) * 200; x <= R + 800; x += 200) { ctx.moveTo(x, 2); ctx.lineTo(x + (x - cam.x) * 1.8, 900); }
      for (const y of [22, 62, 128, 236, 420]) { ctx.moveTo(L, y); ctx.lineTo(R, y); } ctx.stroke();
      // the seal set into the middle of the floor
      ctx.save(); ctx.translate(CX, 92); ctx.scale(1, 0.2);
      ctx.strokeStyle = 'rgba(214,158,78,0.9)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 300, 0, TAU); ctx.stroke();
      laurel(ctx, 236, 11, 74, 'rgba(226,176,96,0.75)', 'rgba(150,94,80,0.5)');
      ctx.fillStyle = css(P.dye, 0.5); ctx.font = '900 250px ' + SL.UI.JP; ctx.textAlign = 'center'; ctx.fillText(st.sign, 0, 88); ctx.restore();
      // the two of you, upside down in it
      if (m && m.fighters && !m.kill && !m.cine) {
        ctx.save(); ctx.beginPath(); ctx.rect(L, 2, R - L, 400); ctx.clip();
        for (const f of m.fighters) {
          if (f.kv || !f.pup) continue; const a = U.clamp(1 + f.y / 420, 0, 1) * 0.34; if (a < 0.02) continue;
          ctx.save(); ctx.scale(1, -0.72); try { f.pup.draw(ctx, { alpha: a }); } catch (e) { /* only a reflection */ } ctx.restore();
        }
        ctx.globalAlpha = 1; ctx.restore();
      }
      // rings on the floor
      for (const r of st.rip) { const k = r.t / 0.9; ctx.strokeStyle = 'rgba(255,252,236,' + (0.75 * (1 - k)).toFixed(2) + ')'; ctx.lineWidth = 3 * (1 - k) + 0.5; ctx.beginPath(); ctx.ellipse(r.x, 9, 14 + r.r * U.ease.out(k), 3 + r.r * 0.12 * U.ease.out(k), 0, 0, TAU); ctx.stroke(); }
      // the edge: a gold inlay under the black line everybody stands on
      ctx.fillStyle = '#e2ae5c'; ctx.fillRect(L, 2, R - L, 4);
      const wv = st.wave; ctx.fillStyle = ctx.strokeStyle = INK;
      if (!wv || wv.amp < 0.5) { ctx.fillRect(L, -1.5, R - L, 4); return; }
      ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath();
      for (let x = Math.floor(L / 12) * 12; x <= R; x += 12) { const d = Math.abs(x - wv.x); ctx.lineTo(x, Math.sin(d * 0.045 - wv.ph) * wv.amp * Math.exp(-d / (wv.len || 700)) + 0.5); }
      ctx.stroke();
    },
    drawFront(ctx, cam, t, st) {
      const P = st.P; cam.screen(ctx);
      // petals and gold dust on the air
      const r = U.rng(29);
      for (let i = 0; i < 26; i++) {
        const sp = 22 + r() * 34, x = ((r() * 1500 + t * (18 + r() * 26) + Math.sin(t * 0.7 + i) * 30) % 1460) - 90, y = ((r() * 800 + t * sp) % 800) - 40, s = 3.4 + r() * 4, a = t * (0.6 + r()) + i;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(a * 1.3)));
        ctx.globalAlpha = 0.8; ctx.fillStyle = i % 3 === 0 ? '#ffe2a0' : css(mixA(P.glow, [255, 238, 232], i % 2 ? 0.55 : 0.15)); ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s, s * 1.2, 0); ctx.quadraticCurveTo(0, s, -s, 0); ctx.fill(); ctx.restore();
      }
      ctx.globalAlpha = 1;
      const g = ctx.createRadialGradient(640, 400, 380, 640, 380, 860); g.addColorStop(0, 'rgba(40,16,56,0)'); g.addColorStop(1, 'rgba(40,16,56,0.42)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    },
  });
})();
