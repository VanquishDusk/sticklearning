/* Stick Legends — BOSS 2: THE COIL (10 skins).
   A serpent far longer than the stage is wide, that swims under the ground line as if it were water.
   It rears out of the floor like a cobra, lunges, bursts up beneath you, skims across with only its
   spines showing, spits venom that pools on the floor, and splits the ground into spikes.
   Its head is the weak spot. Hit the body where it arches out of the ground, too. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Bosses = SL.Bosses, KIT = Bosses.kit;
  const Au = () => SL.Audio;
  const INK = SL.INK || '#1c1b1f', TAU = Math.PI * 2;

  const K = 5;                       // its blows, scaled to stickman health (harder than the Bearer's)
  const N = 34, SP = 24;             // body segments, and how far apart
  const LEN = N * SP;
  const REST_Y = -215, DEEP = 230, SKIM = 40;
  const HS = 1.15;                   // head size
  const C_RGB = '64,168,148', HOT_RGB = '255,120,50', VEN_RGB = '170,214,60';
  const BODY = '#2f6f68', BODY_D = '#1f4d48', BELLY = '#efe4c8', SCUTE = '#d2c29c', SPIKE = '#173a36', EYE = '#ffc21a', MAW = '#7a1f2a';
  const rad = (i) => 38 - 26 * Math.pow(i / (N - 1), 1.3);
  const ease = (k) => k * k * (3 - 2 * k);

  // =====================================================================
  // ITS STAGE: a pale green hollow, with stone spires far off
  // =====================================================================
  const plane = SL.Arenas.get('plane');
  SL.Arenas.add({
    id: 'coil',
    name: 'The Sunken Floor',
    sub: 'Something moves under the line',
    width: 1640,
    platforms: [],
    theme: ['#bfd3c8', '#1c1b1f'],
    noShow: true,
    init() { return { hype: 0.3 }; },
    ambient(dt, cam, st) { plane.ambient(dt, cam, st); },
    drawBg(ctx, cam, t, st) {
      cam.screen(ctx);
      const hot = st && st.angry ? st.angry : 0;
      const g = ctx.createLinearGradient(0, 0, 0, 720);
      g.addColorStop(0, hot > 0.01 ? KIT.mix('#d6e4da', '#ecd5c6', hot) : '#d6e4da');
      g.addColorStop(0.72, '#f3f1e9');
      ctx.fillStyle = g;
      ctx.fillRect(-10, -10, 1300, 740);
      // far spires, two depths
      for (const [p, col, base] of [[0.1, '#c3d3c8', 470], [0.25, '#b2c4b8', 520]]) {
        cam.layer(ctx, p);
        ctx.fillStyle = col;
        const zp = 1 + (cam.Z - 1) * p, L = cam.x * p - 700 / zp, R = cam.x * p + 700 / zp;
        for (let x = Math.floor(L / 170) * 170; x < R; x += 170) {
          const h = 140 + ((x * 7919) % 1000 + 1000) % 1000 / 1000 * 220, w = 46 + (((x * 104729) % 30) + 30) % 30;
          const yb = SL.Camera.ly(base, p);
          ctx.beginPath(); ctx.moveTo(x - w, yb); ctx.lineTo(x - w * 0.4, yb - h); ctx.lineTo(x - w * 0.1, yb - h - 26); ctx.lineTo(x + w * 0.3, yb - h * 0.8); ctx.lineTo(x + w, yb); ctx.closePath(); ctx.fill();
        }
      }
      // a slow ripple in the air, like heat over water
      cam.screen(ctx);
      ctx.strokeStyle = 'rgba(64,168,148,0.12)'; ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        for (let x = 0; x <= 1280; x += 20) { const y = 520 + i * 26 + Math.sin(x * 0.012 + t * (0.6 + i * 0.1) + i) * 6; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.stroke();
      }
    },
    drawStage(ctx, cam, t, st) { plane.drawStage.call(this, ctx, cam, t, st); },
    drawFront() {},
  });

  SL.Elements.coil = {
    rgb: C_RGB, card: 'mote', sfx: 'crunch',
    hit(x, y, p) { FX.sparks(x, y, Math.round(4 + 6 * p), C_RGB); },
    jump() {},
    mote(x, y, vx, vy) { FX.add({ type: 'glow', x, y, vx, vy, drag: 3, life: 0.4, size: 8, size1: 1, color: C_RGB }); },
  };

  // =====================================================================
  // THE BODY: a trail of where the head has been, and the segments laid along it
  // =====================================================================
  class Trail {
    constructor(x, y, dx, dy) { this.p = []; for (let d = 0; d <= LEN + 60; d += 8) this.p.push({ x: x - dx * d, y: y - dy * d }); }
    push(x, y) {
      const p = this.p;
      p[0].x = x; p[0].y = y;
      if (Math.hypot(x - p[1].x, y - p[1].y) >= 6) p.unshift({ x, y });
      // keep only as much as the body covers
      let d = 0;
      for (let i = 1; i < p.length; i++) {
        d += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
        if (d > LEN + 80) { p.length = i + 1; break; }
      }
    }
    /** the body away from the head sags back down onto the floor (it can't hold itself up in the air for long) */
    sag(dt) {
      const p = this.p;
      let d = 0;
      for (let i = 1; i < p.length; i++) {
        d += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
        if (d > 280 && p[i].y < -24) p[i].y = Math.min(-24, p[i].y + 240 * dt);
      }
    }
    /** N points, SP apart along the trail, starting at the head */
    layout(out) {
      const p = this.p;
      let i = 0, acc = 0, seg = 0;
      out[0] = { x: p[0].x, y: p[0].y };
      for (seg = 1; seg < N; seg++) {
        const want = seg * SP;
        while (i < p.length - 1) {
          const L = Math.hypot(p[i + 1].x - p[i].x, p[i + 1].y - p[i].y);
          if (acc + L >= want) { const k = L > 0 ? (want - acc) / L : 0; out[seg] = { x: U.lerp(p[i].x, p[i + 1].x, k), y: U.lerp(p[i].y, p[i + 1].y, k) }; break; }
          acc += L; i++;
        }
        if (i >= p.length - 1) { const q = p[p.length - 1]; out[seg] = { x: q.x, y: q.y + (want - acc) }; }
      }
      return out;
    }
  }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push({ x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x, y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y });
    }
    return out;
  }

  // =====================================================================
  // DRAWING
  // =====================================================================
  /** the head, facing +x in its own space: jaw 0..1, eye 'open' | 'dizzy' | 'shut' */
  function drawHead(ctx, x, y, ang, o) {
    ctx.save();
    ctx.translate(x + (o.shake ? U.rand(-o.shake, o.shake) : 0), y + (o.shake ? U.rand(-o.shake, o.shake) : 0));
    ctx.rotate(ang);
    if (Math.cos(ang) < 0) ctx.scale(1, -1);
    ctx.scale(o.s || HS, o.s || HS);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const ja = (o.jaw || 0) * 0.8, body = o.flash > 0 ? '#9fd3c6' : BODY;
    // the inside of the mouth, then the lower jaw
    if (ja > 0.02) {
      ctx.fillStyle = MAW;
      ctx.beginPath(); ctx.moveTo(-34, 6); ctx.lineTo(92, 6); ctx.lineTo(-34 + Math.cos(ja) * 108, 10 + Math.sin(ja) * 108); ctx.closePath(); ctx.fill();
    }
    ctx.save();
    ctx.translate(-34, 10); ctx.rotate(ja);
    ctx.fillStyle = body; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(110, -4); ctx.quadraticCurveTo(118, 4, 106, 12); ctx.quadraticCurveTo(44, 30, 0, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = BELLY; ctx.beginPath(); ctx.moveTo(10, 16); ctx.quadraticCurveTo(50, 24, 100, 11); ctx.lineTo(96, 6); ctx.quadraticCurveTo(50, 16, 12, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.lineWidth = 2;
    for (const fx of [74, 94]) { ctx.beginPath(); ctx.moveTo(fx - 5, -4); ctx.lineTo(fx, -16); ctx.lineTo(fx + 5, -4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
    // the tongue
    if (o.tongue > 0.05) {
      const L = 46 * o.tongue;
      ctx.strokeStyle = '#d8344a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(84, 8); ctx.lineTo(84 + L, 10); ctx.lineTo(84 + L + 12, 2); ctx.moveTo(84 + L, 10); ctx.lineTo(84 + L + 12, 18); ctx.stroke();
    }
    // the crest
    ctx.fillStyle = SPIKE; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    for (const [bx, tx, ty] of [[-44, -84, -66], [-20, -58, -80], [4, -28, -78]]) {
      ctx.beginPath(); ctx.moveTo(bx - 12, -34); ctx.lineTo(tx, ty); ctx.lineTo(bx + 14, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // the skull
    ctx.fillStyle = body; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-58, -4);
    ctx.bezierCurveTo(-62, -46, 0, -54, 40, -38);
    ctx.bezierCurveTo(72, -28, 94, -20, 98, -2);
    ctx.lineTo(97, 8); ctx.lineTo(-30, 12);
    ctx.bezierCurveTo(-50, 14, -60, 8, -58, -4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // its lip, scales, nostril
    ctx.strokeStyle = BELLY; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-26, 7); ctx.lineTo(92, 4); ctx.stroke();
    ctx.strokeStyle = BODY_D; ctx.lineWidth = 2.5;
    ctx.beginPath(); for (const sx of [-40, -22, -4]) { ctx.moveTo(sx, -30); ctx.quadraticCurveTo(sx + 8, -22, sx + 16, -30); } ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(84, -10, 4, 2.5, -0.3, 0, TAU); ctx.fill();
    // upper fangs
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    const fl = 12 + 8 * (o.jaw || 0);
    for (const fx of [66, 82]) { ctx.beginPath(); ctx.moveTo(fx - 5, 6); ctx.lineTo(fx, 6 + fl); ctx.lineTo(fx + 5, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    // the eye under a heavy brow
    const ex = 24, ey = -15;
    if (o.glow > 0) { ctx.fillStyle = 'rgba(' + (o.angry ? '255,70,50' : '255,200,40') + ',' + 0.45 * o.glow + ')'; ctx.beginPath(); ctx.arc(ex, ey, 18 + 10 * o.glow, 0, TAU); ctx.fill(); }
    ctx.fillStyle = o.angry ? '#ff4433' : EYE; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(ex, ey, 13, 10, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (o.eye === 'dizzy') {
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < 24; i++) { const a = i * 0.5 + (o.t || 0) * 9, r = i * 0.42; ctx.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r); }
      ctx.stroke();
    } else if (o.eye === 'shut') {
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(ex, ey, 14, 11, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex - 12, ey); ctx.quadraticCurveTo(ex, ey + 5, ex + 12, ey); ctx.stroke();
    } else {
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex + 2, ey, 2.6, 8.5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex - 5, ey - 4, 2.4, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.moveTo(2, -30); ctx.lineTo(46, o.angry ? -20 : -27); ctx.lineTo(42, o.angry ? -12 : -19); ctx.lineTo(6, -22); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /** the whole serpent: S = segments (head first), H = the head's state. Only what's above the ground line shows */
  function drawSerpent(ctx, S, H, o) {
    const n = S.length;
    // holes where it goes in and out of the ground
    const holes = [];
    for (let i = 0; i < n - 1; i++) {
      const a = S[i], b = S[i + 1];
      if ((a.y < 0) !== (b.y < 0)) { const k = a.y / (a.y - b.y); holes.push({ x: U.lerp(a.x, b.x, k), r: rad(i) + 16 }); }
    }
    if (H.y < 0 && S[1] && S[1].y >= 0) { /* covered above */ }
    for (const h of holes) {
      ctx.fillStyle = 'rgba(28,27,31,0.55)';
      ctx.beginPath(); ctx.ellipse(h.x, 1, h.r, 9, 0, 0, TAU); ctx.fill();
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(-4000, -4000, 9000, 4000); ctx.clip();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // the tube: an ink pass, then the scales
    for (let pass = 0; pass < 2; pass++) {
      for (let i = n - 1; i >= 1; i--) {
        const r = rad(i);
        ctx.strokeStyle = pass ? (o.flash > 0 ? '#9fd3c6' : BODY) : INK;
        ctx.lineWidth = 2 * r + (pass ? 0 : 8);
        ctx.beginPath(); ctx.moveTo(S[i].x, S[i].y); ctx.lineTo(S[i - 1].x, S[i - 1].y); ctx.stroke();
      }
    }
    // belly on the underside, spots and spines on the back
    for (let i = 1; i < n; i++) {
      const a = S[i], b = S[i - 1], r = rad(i);
      let tx = b.x - a.x, ty = b.y - a.y; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
      let nx = -ty, ny = tx; if (ny < 0) { nx = -nx; ny = -ny; }
      ctx.strokeStyle = BELLY; ctx.lineWidth = r * 0.75;
      ctx.beginPath(); ctx.moveTo(a.x + nx * r * 0.52, a.y + ny * r * 0.52); ctx.lineTo(b.x + nx * r * 0.52, b.y + ny * r * 0.52); ctx.stroke();
      ctx.strokeStyle = SCUTE; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(a.x + nx * r * 0.2 + tx * 4, a.y + ny * r * 0.2 + ty * 4); ctx.lineTo(a.x + nx * r * 0.86 + tx * 4, a.y + ny * r * 0.86 + ty * 4); ctx.stroke();
      if (i % 3 === 0) {
        ctx.fillStyle = o.angry ? 'rgba(' + HOT_RGB + ',' + (0.55 + 0.35 * Math.sin(o.t * 6 + i)) + ')' : BODY_D;
        ctx.beginPath(); ctx.ellipse(a.x - nx * r * 0.32, a.y - ny * r * 0.32, r * 0.32, r * 0.2, Math.atan2(ty, tx), 0, TAU); ctx.fill();
      }
    }
    // spines along the back: when it swims just under the floor, these are all that shows
    ctx.fillStyle = SPIKE; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (let i = 2; i < n - 2; i += 2) {
      const a = S[i + 1], b = S[i - 1], c = S[i], r = rad(i);
      let tx = b.x - a.x, ty = b.y - a.y; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
      let ux = -ty, uy = tx; if (uy > 0) { ux = -ux; uy = -uy; }
      const bx = c.x + ux * r * 0.8, by = c.y + uy * r * 0.8, hl = r * 0.34 + 4, tip = r * 0.5 + 22;
      ctx.beginPath(); ctx.moveTo(bx - tx * hl, by - ty * hl); ctx.lineTo(bx + ux * tip - tx * hl * 1.4, by + uy * tip - ty * hl * 1.4); ctx.lineTo(bx + tx * hl, by + ty * hl); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    drawHead(ctx, H.x, H.y, H.ang, H);
    ctx.restore();
    // a lip of broken ground in front of every hole
    for (const h of holes) {
      ctx.fillStyle = '#c9bfa9'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(h.x + s * (h.r - 22), 2); ctx.lineTo(h.x + s * (h.r - 4), -9); ctx.lineTo(h.x + s * (h.r + 10), 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
  }

  function glob(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#b6db4a'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, r * (1 + 0.12 * Math.sin(t * 30)), r * (1 - 0.12 * Math.sin(t * 30)), 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ecffb0'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.25, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function rock(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#7f948a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, rr = r * (0.75 + 0.25 * Math.sin(i * 2.7)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a8bbb1'; ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.25, r * 0.25, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // =====================================================================
  // ITS MOVES (in its own seconds; it runs faster once it's furious)
  // =====================================================================
  const ACT = {};
  ACT.lunge = {
    w: 3, p2w: 2.4,
    update(B, a, dt) {
      const P = B.P, h = B.h, R = B.rest;
      if (!a.strike) {
        B.toward(R.x - R.d * 30, -300, 280, dt);
        B.jaw = U.damp(B.jaw, 0.85, 6, dt); B.look = 1; B.glow = Math.min(1, a.t / 0.5);
        if (B.cross(a, 0.05)) Au().play('sand', 0.8);
        if (a.t < 0.6) return false;
        const d = U.sign(P.x - h.x) || R.d;
        a.d = d; a.strike = true;
        a.tx = U.clamp(P.x + d * 70, 70, B.W - 70);
        if (Math.abs(a.tx - h.x) > 700) a.tx = h.x + d * 700;
        a.bite = { x: h.x, y: h.y };
        a.hb = B.hit(a.bite, { hw: 74, hh: 52, life: 3, dmg: 18 * K, kb: [520, -420], kbDir: d, launch: true, stun: 0.5, heavy: true });
        Au().play('whoosh', 1); B.look = 0; B.glow = 0;
      }
      if (!a.landed) {
        B.jaw = 1;
        const done = B.toward(a.tx, -54, 2100, dt);
        a.bite.x = h.x + a.d * 40; a.bite.y = h.y;
        if (done) {
          a.landed = a.t; a.hb.dead = true; B.jaw = 0;
          B.m.cam.shake(14); FX.dust(h.x + a.d * 60, 0, 14); FX.debris(h.x + a.d * 60, 0, 8, '120,140,130');
          Au().play('crunch', 1); Au().play('heavy', 0.7);
        }
        return false;
      }
      // its head is in the dirt: hit it now
      if (a.t < a.landed + 1.0) { B.stuck = true; B.look = 0; return false; }
      B.stuck = false;
      return B.retStep(a, dt);
    },
  };
  ACT.breach = {
    w: 2.5, p2w: 3,
    start(B, a) { a.n = B.phase2 ? 2 : 1; a.st = 'dive'; },
    update(B, a, dt) {
      const P = B.P, h = B.h;
      if (a.st === 'dive') { if (B.diveStep(a, dt)) { a.st = 'track'; a.t0 = a.t; } return false; }
      if (a.st === 'track') {
        // under the floor, right under you: the ground cracks wherever it is
        B.toward(U.clamp(P.x, 80, B.W - 80), DEEP, 760, dt);
        B.rumble(dt, 9);
        const lt = a.t - a.t0, dur = 0.95;
        a.mark = { x: h.x, k: Math.min(1, lt / dur) };
        if (lt > dur) { a.st = 'lock'; a.t0 = a.t; a.bx = h.x; Au().play('rumble', 1); }
        return false;
      }
      if (a.st === 'lock') {
        a.mark = { x: a.bx, k: 1, fast: true };
        B.rumble(dt, 16);
        if (a.t - a.t0 > 0.32) {
          a.st = 'burst'; a.mark = null;
          a.bite = { x: a.bx, y: h.y };
          a.hb = B.hit(a.bite, { hw: 66, hh: 100, life: 3, dmg: 22 * K, kb: [300, -1050], launch: true, unblockable: true, heavy: true, stun: 0.6 });
          FX.dust(a.bx, 0, 24); FX.debris(a.bx, 0, 14, '120,140,130'); B.m.cam.shake(18);
          Au().play('boom', 0.8); Au().play('crumble', 1); Au().play('screech', 0.5);
        }
        return false;
      }
      if (a.st === 'burst') {
        B.jaw = 1;
        a.bite.x = h.x; a.bite.y = h.y;
        if (B.toward(a.bx, -560, 2400, dt)) {
          a.hb.dead = true;
          // over the top and back down, in a great arch you can hit
          const d = a.bx < B.W / 2 ? 1 : -1;
          a.path = [{ x: a.bx + d * 60, y: -640 }].concat(bez({ x: a.bx + d * 60, y: -640 }, { x: a.bx + d * 260, y: -720 }, { x: a.bx + d * 420, y: -300 }, { x: a.bx + d * 430, y: DEEP }, 18));
          a.pi = 0; a.st = 'arc';
        }
        return false;
      }
      if (a.st === 'arc') {
        B.jaw = U.damp(B.jaw, 0, 4, dt);
        if (B.follow(a, 1500, dt)) {
          if (--a.n > 0) { a.st = 'track'; a.t0 = a.t; return false; }
          a.ret = { st: 'under' }; a.st = 'ret';
        }
        return false;
      }
      return B.retStep(a, dt);
    },
  };
  ACT.skim = {
    w: 2, p2w: 2,
    start(B, a) { a.st = 'dive'; },
    update(B, a, dt) {
      const P = B.P, h = B.h, W = B.W;
      if (a.st === 'dive') {
        if (B.diveStep(a, dt)) { a.st = 'edge'; a.d = P.x < W / 2 ? -1 : 1; a.ex = a.d < 0 ? W - 60 : 60; a.d = a.d < 0 ? -1 : 1; }
        return false;
      }
      if (a.st === 'edge') {
        if (B.toward(a.ex, DEEP, 1400, dt)) { a.st = 'warn'; a.t0 = a.t; }
        return false;
      }
      if (a.st === 'warn') {
        // at the edge of the stage the floor shakes: it's coming along the ground
        const dir = a.ex < W / 2 ? 1 : -1;
        a.warn = { x: a.ex < W / 2 ? 34 : W - 34, d: dir, y: -40 };
        B.toward(a.ex, SKIM + 20, 300, dt);
        B.rumble(dt, 12);
        if (Math.random() < dt * 20) FX.dust(a.ex + U.rand(-30, 30), 0, 2);
        if (a.t - a.t0 > 0.75) {
          a.st = 'run'; a.warn = null; a.dir = dir;
          a.fin = { x: h.x, y: -34 };
          a.hb = B.hit(a.fin, { hw: 92, hh: 40, life: 9, dmg: 16 * K, kb: [420, -720], kbDir: dir, launch: true, stun: 0.5 });
          Au().play('rumble', 1); Au().play('sand', 1);
        }
        return false;
      }
      if (a.st === 'run') {
        const sp = B.phase2 ? 1450 : 1150, tx = a.dir > 0 ? W - 60 : 60;
        h.y = U.damp(h.y, SKIM, 12, dt);
        const done = B.toward(tx, h.y, sp, dt);
        a.fin.x = h.x;
        if (Math.random() < dt * 40) FX.dust(h.x + U.rand(-20, 20), 0, 1, -a.dir);
        if (Math.random() < dt * 14) FX.debris(h.x, 0, 1, '150,160,150');
        SL.Arenas.wave(B.m.as, h.x, 7, { len: 160, speed: 22, decay: 3 });
        if (done) { a.hb.dead = true; a.st = 'ret'; a.ret = { st: 'under' }; }
        return false;
      }
      return B.retStep(a, dt);
    },
  };
  ACT.spit = {
    w: 2, p2w: 1.8,
    start(B, a) { a.n = B.phase2 ? 5 : 3; },
    update(B, a, dt) {
      const R = B.rest, P = B.P, h = B.h;
      B.look = 1;
      const per = B.phase2 ? 0.2 : 0.26;
      if (a.t < 0.55 + a.n * per) {
        B.toward(R.x + R.d * 40, -330, 320, dt);
        B.jaw = a.t < 0.45 ? U.damp(B.jaw, 0.9, 5, dt) : 0.5 + 0.5 * Math.abs(Math.sin(a.t * 14));
        if (B.cross(a, 0.05)) Au().play('sand', 0.6);
      }
      for (let i = 0; i < a.n; i++) {
        if (!B.cross(a, 0.55 + i * per)) continue;
        const d = U.sign(P.x - h.x) || R.d;
        const x = h.x + d * 90, y = h.y + 12;
        const tx = U.clamp(P.x + (i - (a.n - 1) / 2) * 95 + U.rand(-20, 20), 40, B.W - 40), T = 0.72, g = 1700;
        const vx = (tx - x) / T, vy = (0 - y - 0.5 * g * T * T) / T;
        B.f.proj({
          x, y, vx, vy, gravity: g, r: 14, life: 3, dmg: 8 * K, kb: [180, -300], stun: 0.3, element: 'coil', groundDie: true,
          render(ctx, p) { glob(ctx, p.x, p.y, 15, p.t); },
          onDie(p, m, why) { if (why === 'ground') B.puddle(p.x); },
        });
        Au().play('splat', 0.7);
        FX.sparks(x, y, 4, VEN_RGB);
      }
      if (a.t >= 0.55 + a.n * per) { B.jaw = U.damp(B.jaw, 0, 6, dt); return B.toward(R.x + R.d * 70, REST_Y, 360, dt) && a.t > 0.75 + a.n * per; }
      return false;
    },
  };
  ACT.spikes = {
    w: 1.8, p2w: 2,
    start(B, a) { a.n = B.phase2 ? 9 : 6; },
    update(B, a, dt) {
      const R = B.rest, P = B.P, h = B.h;
      if (!a.slam) {
        B.toward(R.x - R.d * 10, -310, 260, dt); B.jaw = U.damp(B.jaw, 0.4, 5, dt); B.look = 1; B.glow = Math.min(1, a.t / 0.45);
        if (a.t < 0.45) return false;
        a.slam = true; a.d = U.sign(P.x - h.x) || R.d; a.sx = h.x + a.d * 150;
        B.look = 0; B.glow = 0;
      }
      if (!a.hitT) {
        if (B.toward(a.sx, -50, 1700, dt)) {
          a.hitT = a.t; B.jaw = 0;
          B.m.cam.shake(14); FX.dust(h.x + a.d * 40, 0, 12); Au().play('quake', 0.9); Au().play('heavy', 0.6);
          // the floor splits into spikes, marching away from it toward you
          for (let i = 0; i < a.n; i++) {
            const x = h.x + a.d * (130 + i * 108);
            if (x < 30 || x > B.W - 30) break;
            B.spikes.push({ x, t: -(0.1 + i * 0.13), te: 0.38 });
          }
        }
        return false;
      }
      if (a.t < a.hitT + 0.5 + a.n * 0.13) { B.stuck = true; return false; }
      B.stuck = false;
      return B.toward(R.x + R.d * 70, REST_Y, 520, dt);
    },
  };
  ACT.roar = {
    w: 0, p2w: 1.6,
    update(B, a, dt) {
      const R = B.rest, P = B.P;
      B.look = 1;
      if (a.t < 1.6) { B.toward(R.x + R.d * 20, -390, 300, dt); B.jaw = a.t < 0.6 ? U.damp(B.jaw, 0.4, 4, dt) : 1; }
      if (B.cross(a, 0.6)) {
        B.m.cam.shake(22); B.m.flash('255,160,110', 0.3);
        FX.ring(B.h.x, B.h.y, { r0: 30, r1: 420, life: 0.5, color: HOT_RGB, w: 10 });
        Au().play('screech', 1); Au().play('quake', 1);
        a.xs = U.shuffle([P.x].concat([0, 1, 2, 3, 4, 5, 6].map(() => U.rand(60, B.W - 60)))).map((x) => U.clamp(x, 50, B.W - 50));
        a.marks = [];
      }
      if (a.xs) {
        a.xs.forEach((x, i) => {
          const t0 = 0.75 + i * 0.13;
          if (B.cross(a, t0)) a.marks.push({ x, t: 0 });
          if (B.cross(a, t0 + 0.6)) {
            B.f.proj({
              x, y: -860, vx: 0, vy: 1400, r: 20, life: 1.3, dmg: 10 * K, kb: [220, -420], stun: 0.35, element: 'coil', groundDie: true, rot: Math.random() * 6,
              render(ctx, p) { rock(ctx, p.x, p.y, 24, p.rot + p.t * 4); },
              onDie(p) { FX.debris(p.x, -4, 5, '127,148,138'); FX.dust(p.x, 0, 3); Au().play('rock', 0.5); },
            });
          }
        });
        for (const mk of a.marks) mk.t += dt;
        a.marks = a.marks.filter((mk) => mk.t < 0.8);
      }
      if (a.t > 1.6) { B.jaw = U.damp(B.jaw, 0, 5, dt); return B.toward(R.x + R.d * 70, REST_Y, 360, dt) && a.t > 0.75 + 8 * 0.13 + 0.9; }
      return false;
    },
    draw(ctx, B, a) {
      for (const mk of a.marks || []) {
        const k = mk.t / 0.6;
        ctx.strokeStyle = 'rgba(217,54,43,' + (0.4 + 0.5 * Math.sin(mk.t * 30)) + ')'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(mk.x, 0, 44 * Math.min(1, k + 0.3), 9, 0, 0, TAU); ctx.stroke();
      }
    },
  };

  // =====================================================================
  // THE COIL ITSELF
  // =====================================================================
  class Coil {
    constructor(f, m) {
      this.f = f; this.m = m; this.W = m.arena.width;
      this.P = m.opp(f);
      this.t = 0;
      const x0 = this.W / 2 + 260;
      this.h = { x: x0, y: DEEP + 80 };
      this.trail = new Trail(this.h.x, this.h.y, 0, -1);
      this.S = this.trail.layout([]);
      this.rest = { x: x0, d: -1 };
      this.ang = -Math.PI / 2; this.look = 0; this.jaw = 0; this.glow = 0; this.tongue = 0; this.flash = 0; this.shake = 0;
      this.act = null; this.last = null; this.wait = 1.1;
      this.phase2 = false; this.trans = 0; this.inv = 0;
      this.recent = []; this.stagT = 0; this.stagCd = 6; this.weakT = 0;
      this.dying = 0; this.stuck = false;
      this.spikes = []; this.puddles = [];
      this.sync(0);
    }
    // ---- moving the head (the body follows its path) ----
    toward(x, y, sp, dt) {
      const h = this.h, dx = x - h.x, dy = y - h.y, d = Math.hypot(dx, dy), st = sp * dt;
      if (d <= st) { h.x = x; h.y = y; this.trail.push(h.x, h.y); return true; }
      h.x += (dx / d) * st; h.y += (dy / d) * st;
      this.trail.push(h.x, h.y);
      return false;
    }
    follow(a, sp, dt) {
      const h = this.h;
      let st = sp * dt;
      while (st > 0 && a.pi < a.path.length) {
        const q = a.path[a.pi], dx = q.x - h.x, dy = q.y - h.y, d = Math.hypot(dx, dy);
        if (d <= st) { h.x = q.x; h.y = q.y; st -= d; a.pi++; } else { h.x += (dx / d) * st; h.y += (dy / d) * st; st = 0; }
        this.trail.push(h.x, h.y);
      }
      return a.pi >= a.path.length;
    }
    /** into the ground head first, in an arch like a diving dolphin */
    diveStep(a, dt) {
      if (this.h.y > 60) return true;
      if (!a.dpath) {
        const h = this.h;
        let d = U.sign(h.x - this.rest.x) || this.rest.d;
        if (h.x + d * 300 > this.W - 60 || h.x + d * 300 < 60) d = -d;
        a.dpath = { path: bez({ x: h.x, y: h.y }, { x: h.x + d * 150, y: h.y - 70 }, { x: h.x + d * 290, y: -40 }, { x: h.x + d * 270, y: 150 }, 16).concat([{ x: h.x + d * 250, y: DEEP }]), pi: 0 };
        Au().play('whoosh', 0.6);
      }
      const done = this.follow(a.dpath, 1100, dt);
      if (done) { FX.dust(this.h.x, 0, 8); Au().play('sand', 0.7); }
      return done;
    }
    /** under the floor to a new spot near you, and up out of it */
    retStep(a, dt) {
      const R = a.ret || (a.ret = { st: 'dive' });
      if (R.st === 'dive') { if (this.diveStep(R, dt)) R.st = 'under'; return false; }
      if (R.st === 'under') {
        if (!R.hole) R.hole = this.pickHole();
        this.rumble(dt, 6);
        if (this.toward(R.hole.x - R.hole.d * 30, 170, 1150, dt)) {
          const x = R.hole.x, d = R.hole.d;
          R.path = bez({ x: x - d * 30, y: 170 }, { x: x - d * 10, y: -30 }, { x: x - d * 50, y: -190 }, { x: x + d * 70, y: REST_Y }, 16);
          R.pi = 0; R.st = 'up';
          FX.dust(x, 0, 14); FX.debris(x, 0, 6, '120,140,130'); Au().play('crumble', 0.8); this.m.cam.shake(6);
        }
        return false;
      }
      if (R.st === 'up') {
        this.jaw = U.damp(this.jaw, 0.3, 4, dt);
        if (this.follow(R, 1250, dt)) { this.rest = R.hole; return true; }
        return false;
      }
      return true;
    }
    pickHole() {
      const P = this.P;
      let s = Math.random() < 0.5 ? -1 : 1;
      let x = P.x + s * U.rand(320, 460);
      if (x < 170 || x > this.W - 170) { s = -s; x = P.x + s * U.rand(320, 460); }
      x = U.clamp(x, 170, this.W - 170);
      return { x, d: U.sign(P.x - x) || -s };
    }
    rumble(dt, amp) {
      const h = this.h;
      SL.Arenas.wave(this.m.as, h.x, amp, { len: 150, speed: 20, decay: 4 });
      if (Math.random() < dt * 10) FX.dust(h.x + U.rand(-30, 30), 0, 1);
    }
    puddle(x) {
      const p = { x, t: 0, life: 2.6 };
      this.puddles.push(p);
      p.hb = this.hit({ x, y: -12 }, { hw: 54, hh: 16, life: p.life, multi: 0.5, dmg: 3 * K, kb: [90, -160], stun: 0.2, element: 'coil' });
      FX.sparks(x, -6, 6, VEN_RGB);
    }
    cross(a, t) { return a.pt < t && a.t >= t; }
    hit(at, o) { return this.m.addHitbox(Object.assign({ owner: this.f, attach: at, flip: false, ox: 0, oy: 0, element: 'coil', clash: false }, o)); }
    /** the parts you can hit: the head (its weak spot), and the body wherever it's out of the ground */
    hurts() {
      if (this.f.state === 'ko' || (this.f.kv && this.f.kv.hide)) return [];
      const out = [], h = this.h;
      if (h.y < 10) out.push({ x: h.x + Math.cos(this.ang) * 18, y: h.y - 6, hw: 74, hh: 48, k: 1.5, ref: this, weak: true });
      for (let i = 3; i < N; i += 3) { const s = this.S[i]; if (s.y < -8) { const r = rad(i); out.push({ x: s.x, y: s.y, hw: r + 6, hh: r + 6, k: 0.5, ref: this }); } }
      return out;
    }
    mainHurt() {
      const L = this.hurts(), h = this.h;
      if (!L.length) return { x: h.x, y: Math.min(h.y, -10), hw: 1, hh: 1, k: 1, ref: this };
      if (L[0].weak && (this.stagT > 0 || this.stuck)) return L[0];
      const P = this.P;
      return L.slice().sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y + 60) - Math.hypot(b.x - P.x, b.y - P.y + 60))[0];
    }
    get weakFx() { return { x: this.h.x, y: this.h.y }; }
    sync(dt) {
      const f = this.f, h = this.h;
      f.x = U.clamp(h.x, 40, this.W - 40); f.y = Math.min(h.y + 60, -20);
      f.facing = this.P.x < f.x ? -1 : 1;
      f.onGround = true; f.vx = f.vy = 0;
      f.pup.place(f.x, f.y, f.facing, true);
      if (dt) f.pup.update(dt);
    }
    cancel() {
      this.act = null;
      for (const hb of this.m.hitboxes) if (hb.owner === this.f) hb.dead = true;
      this.puddles.length = 0; this.spikes.length = 0;
      this.stuck = false; this.glow = 0;
    }
    stagger() {
      this.stagT = 3.0; this.dz = null;
      FX.text(this.h.x, this.h.y - 120, 'STAGGERED!', '#ffffff', 48);
      this.m.cam.shake(12); Au().play('crumble', 0.8);
    }
    takeHit(h, src, px, py) { return KIT.hitBoss(this, h, src, px, py); }
    releaseTS(src) { KIT.releaseBoss(this, src); }
    // ---- per frame ----
    update(dt) {
      const f = this.f, m = this.m;
      this.P = m.opp(f);
      this.t += dt;
      f.pst = f.st; f.st += dt;
      f.passThrough = true;
      this.inv = Math.max(0, this.inv - dt);
      this.stagCd -= dt; this.weakT -= dt;
      this.flash = Math.max(0, this.flash - dt);
      if (m.as) m.as.angry = U.damp(m.as.angry || 0, this.phase2 ? 1 : 0, 2, dt);
      this.updateHazards(dt);
      if (f.state === 'ko') this.updateDeath(dt);
      else if (m.phase === 'intro') this.updateIntro(dt);
      else if (m.phase === 'ult') { this.updateHeld(dt); return; }
      else if (m.phase !== 'fight') this.updateGloat(dt);
      else {
        if (f.state !== 'idle') { f.state = 'idle'; f.stun = 0; f.frozen = 0; }
        f.blind = 0; f.floatT = 0; f.crushT = 0; f.sealed = 0;
        this.updateFight(dt);
        if (!(this.act && this.act.st === 'arc')) this.trail.sag(dt);
      }
      this.pose(dt);
      this.sync(dt);
    }
    visual(dt) {
      if (this.m.phase === 'ult') { this.updateHeld(dt); return; }
      this.pose(dt);
      this.f.pup.update(dt);
    }
    /** where the body lies, and which way the head points */
    pose(dt) {
      this.trail.layout(this.S);
      const S = this.S, along = Math.atan2(S[0].y - S[2].y, S[0].x - S[2].x);
      const d = this.P.x < this.h.x ? -1 : 1;
      const face = d > 0 ? 0.12 : Math.PI - 0.12;
      let diff = Math.atan2(Math.sin(face - along), Math.cos(face - along));
      const want = along + diff * this.look;
      diff = Math.atan2(Math.sin(want - this.ang), Math.cos(want - this.ang));
      this.ang += diff * Math.min(1, dt * 12);
      this.tongue = Math.max(0, this.tongue - dt * 3);
      if (this.look > 0.5 && !this.act && Math.random() < dt * 0.5) this.tongue = 1;
    }
    updateHazards(dt) {
      for (const p of this.puddles) p.t += dt;
      this.puddles = this.puddles.filter((p) => p.t < p.life);
      for (const s of this.spikes) {
        const prev = s.t;
        s.t += dt * (this.phase2 ? 1.3 : 1);
        if (prev < s.te && s.t >= s.te) {
          this.hit({ x: s.x, y: -70 }, { hw: 34, hh: 72, life: 0.12, dmg: 14 * K, kb: [260, -820], kbDir: U.sign(this.P.x - s.x) || 1, launch: true, stun: 0.5 });
          FX.debris(s.x, 0, 5, '23,58,54'); Au().play('slash', 0.5); Au().play('rock', 0.4);
        }
      }
      this.spikes = this.spikes.filter((s) => s.t < s.te + 0.75);
    }
    updateHeld(dt) {
      const f = this.f, h = this.h;
      this.t += dt;
      if (this.act) this.cancel();
      this.stuck = false;
      // wherever the ultimate puts "it", the head goes (dragged up out of the ground if it has to be)
      const tx = U.clamp(f.x, 80, this.W - 80), ty = U.clamp(f.y - 60, -520, -90);
      h.x = U.damp(h.x, tx, 9, dt); h.y = U.damp(h.y, ty, 9, dt);
      this.trail.push(h.x, h.y);
      this.look = 0.6; this.jaw = U.damp(this.jaw, 0.3, 4, dt);
      this.pose(dt);
      f.pup.place(f.x, f.y, f.facing, false);
      f.pup.update(dt);
      this.wait = 0.8;
      this.afterUlt = true;
    }
    updateIntro(dt) {
      const pt = this.m.pt, h = this.h;
      if (pt < 1.5) return;
      if (!this.introA) {
        this.introA = { pi: 0, path: bez({ x: h.x, y: h.y }, { x: h.x, y: 60 }, { x: h.x + 40, y: -200 }, { x: h.x - 70, y: REST_Y }, 18) };
        FX.dust(h.x, 0, 20); FX.debris(h.x, 0, 10, '120,140,130'); this.m.cam.shake(14); Au().play('crumble', 1); Au().play('rumble', 1);
      }
      if (pt < 1.7) { this.rumble(dt, 14); return; }
      this.look = pt > 2.1 ? 1 : 0;
      if (this.follow(this.introA, 1500, dt)) {
        if (pt > 2.2 && pt < 2.75) {
          this.jaw = 1; this.shake = 3;
          if (!this.roared) { this.roared = true; Au().play('screech', 0.9); this.m.cam.shake(16); FX.ring(h.x, h.y, { r0: 30, r1: 300, life: 0.45, color: C_RGB, w: 8 }); }
        } else { this.jaw = U.damp(this.jaw, 0, 6, dt); this.shake = 0; }
      }
    }
    updateFight(dt) {
      const m = this.m, h = this.h;
      if (this.afterUlt) {
        // an ultimate left it wherever it was put: go back under and come up somewhere new
        this.afterUlt = false;
        if (!(this.f.hp <= 0)) { this.act = { id: '_return', t: 0, pt: 0, ret: { st: 'dive' } }; }
      }
      // fury: halfway down, the cracks along its back catch fire
      if (!this.phase2 && this.f.hp <= this.f.maxHp * 0.5) {
        this.phase2 = true; this.trans = 1.7; this.inv = 1.7;
        this.cancel();
        m.flash('255,150,90', 0.5); m.cam.shake(18);
        m.announce('IT\'S FURIOUS', { size: 90, life: 1.6, grad: [[0, '#ffffff'], [1, '#e0572a']] });
        Au().play('ultStart', 1); Au().play('screech', 1);
        this.act = { id: '_return', t: 0, pt: 0, ret: h.y > 0 ? { st: 'under' } : { st: 'dive' }, rage: true };
      }
      if (this.trans > 0) {
        this.trans -= dt;
        // it gets itself somewhere it can be seen, then rears and screams
        const a = this.act;
        if (a && a.id === '_return') {
          a.pt = a.t; a.t += dt * 1.6;
          if (this.retStep(a, dt * 1.6)) this.act = null;
          this.trans = Math.max(this.trans, 0.6);
        } else {
          const R = this.rest;
          this.toward(R.x + R.d * 30, -360, 400, dt); this.jaw = 1; this.shake = 4; this.look = 1;
          if (this.trans <= 0) { this.shake = 0; this.wait = 0.4; }
        }
        return;
      }
      // dazed: the head flops onto the floor for a few seconds
      if (this.stagT > 0) {
        this.stagT -= dt;
        if (!this.dz) {
          const d = this.rest.d;
          this.dz = { up: h.y > -20, pi: 0, path: h.y > -20 ? bez({ x: h.x, y: h.y }, { x: h.x, y: -40 }, { x: h.x + d * 30, y: -200 }, { x: h.x + d * 90, y: -120 }, 10) : [] };
        }
        if (this.dz.pi < this.dz.path.length) this.follow(this.dz, 1600, dt);
        else this.toward(U.clamp(h.x, 80, this.W - 80), -46, 700, dt);
        this.jaw = 0.35; this.look = 0; this.stuck = true;
        if (this.stagT <= 0) {
          this.stuck = false; this.wait = 0.4; Au().play('sand', 0.7);
          this.rest = { x: this.holeX(), d: U.sign(this.P.x - this.holeX()) || 1 };
        }
        return;
      }
      const sp = this.phase2 ? 1.3 : 1;
      this.glow = U.damp(this.glow, 0, 5, dt);
      if (this.act) {
        const a = this.act;
        a.pt = a.t; a.t += dt * sp;
        let done = false;
        try { done = a.id === '_return' ? this.retStep(a, dt * sp) : ACT[a.id].update(this, a, dt * sp); } catch (err) { done = true; this.err = err; }
        if (done) {
          this.act = null; this.stuck = false; this.look = 1;
          this.wait = this.phase2 ? U.rand(0.25, 0.55) : U.rand(0.55, 0.95);
        }
      } else {
        // resting: reared up out of its hole, swaying, watching you
        const R = this.rest;
        if (h.y > 20) { this.act = { id: '_return', t: 0, pt: 0, ret: { st: 'under' } }; return; }
        this.toward(R.x + R.d * 70 + Math.sin(this.t * 1.6) * 10, REST_Y + Math.sin(this.t * 2.1) * 8, 160, dt);
        this.look = 1; this.jaw = U.damp(this.jaw, 0, 5, dt);
        if (this.P.hp > 0) { this.wait -= dt; if (this.wait <= 0) this.pick(); }
      }
    }
    /** where the body goes into the ground, counting from the head */
    holeX() {
      const S = this.S;
      for (let i = 0; i < N - 1; i++) if (S[i].y < 0 && S[i + 1].y >= 0) return U.clamp(U.lerp(S[i].x, S[i + 1].x, 0.5), 120, this.W - 120);
      return U.clamp(this.h.x, 120, this.W - 120);
    }
    force(id) { this.cancel(); this.last = id; this.act = { id, t: 0, pt: 0 }; if (ACT[id].start) ACT[id].start(this, this.act); }
    pick() {
      const opts = Object.keys(ACT).map((id) => ({ id, w: (this.phase2 ? ACT[id].p2w : ACT[id].w) * (id === this.last ? 0.25 : 1) })).filter((o) => o.w > 0);
      let r = Math.random() * opts.reduce((s, o) => s + o.w, 0), id = opts[0].id;
      for (const o of opts) { r -= o.w; if (r <= 0) { id = o.id; break; } }
      this.last = id;
      this.act = { id, t: 0, pt: 0 };
      if (ACT[id].start) ACT[id].start(this, this.act);
    }
    updateGloat(dt) {
      if (this.m.winner !== this.f) return;
      const R = this.rest, h = this.h;
      if (h.y > 20) { if (!this.gl) this.gl = { ret: { st: 'under' } }; this.retStep(this.gl, dt); return; }
      this.toward(R.x + R.d * 70 + Math.sin(this.t * 3) * 24, REST_Y - 30 + Math.sin(this.t * 6) * 10, 300, dt);
      this.look = 1; this.jaw = 0.4 + 0.4 * Math.sin(this.t * 10);
      if (Math.random() < dt * 1.5) { this.tongue = 1; Au().play('sand', 0.3); }
    }
    updateDeath(dt) {
      const h = this.h, prev = this.dying;
      this.dying += dt;
      this.act = null; this.stuck = false;
      if (this.dying < 1.3) {
        this.toward(U.clamp(h.x, 200, this.W - 200), -400, 700, dt);
        this.jaw = 1; this.shake = Math.min(8, this.dying * 8); this.look = 0;
        if (Math.floor(this.dying * 7) !== Math.floor(prev * 7)) { FX.sparks(h.x + U.rand(-40, 40), h.y + U.rand(-30, 30), 8, C_RGB); Au().play('crackle', 0.5); }
        return;
      }
      if (prev < 1.3) {
        this.shake = 0; this.dead = true;
        this.m.flash('255,255,255', 0.8); this.m.cam.shake(22);
        FX.ring(h.x, h.y, { r0: 30, r1: 320, life: 0.5, color: C_RGB, w: 10 });
        FX.text(h.x, h.y - 130, 'THE COIL SINKS', '#ffffff', 46);
        Au().play('boom', 1); Au().play('screech', 0.7);
        const d = h.x < this.W / 2 ? 1 : -1;
        this.deathPath = { pi: 0, path: bez({ x: h.x, y: h.y }, { x: h.x + d * 160, y: h.y - 40 }, { x: h.x + d * 300, y: -40 }, { x: h.x + d * 320, y: 200 }, 16).concat([{ x: h.x + d * 320 - d * 900, y: 320 }]) };
      }
      // it slides back under the line, and doesn't come up again
      this.jaw = U.damp(this.jaw, 0.2, 3, dt);
      this.follow(this.deathPath, 520, dt);
      if (Math.random() < dt * 10) FX.dust(this.holeX(), 0, 1);
    }
    // ---- drawing ----
    draw(ctx) {
      const f = this.f;
      if (f.kv && f.kv.hide) return;
      // venom on the floor
      for (const p of this.puddles) {
        const a = Math.min(1, p.t * 6, (p.life - p.t) * 2);
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(170,214,60,0.75)'; ctx.strokeStyle = 'rgba(90,120,20,0.9)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(p.x, 2, 54, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 3; i++) { const bx = p.x + Math.sin(p.t * 3 + i * 2) * 30, by = -4 - ((p.t * 40 + i * 13) % 26); ctx.fillStyle = 'rgba(200,240,90,' + 0.6 * (1 - ((p.t * 40 + i * 13) % 26) / 26) + ')'; ctx.beginPath(); ctx.arc(bx, by, 4, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
      const a = this.act;
      if (a && a.mark) {
        const mk = a.mark, al = 0.35 + 0.55 * Math.abs(Math.sin(this.t * (mk.fast ? 30 : 12)));
        ctx.strokeStyle = 'rgba(217,54,43,' + al + ')'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(mk.x, 0, 50 + 40 * mk.k, 11, 0, 0, TAU); ctx.stroke();
        // cracks spreading from it
        ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath();
        for (const s of [-1, 1]) { ctx.moveTo(mk.x, 0); ctx.lineTo(mk.x + s * 30 * mk.k, -4); ctx.lineTo(mk.x + s * 55 * mk.k, 2); ctx.lineTo(mk.x + s * 80 * mk.k, -2); }
        ctx.stroke();
      }
      if (a && a.warn) {
        const wn = a.warn, al = 0.4 + 0.6 * Math.abs(Math.sin(this.t * 16));
        ctx.save(); ctx.globalAlpha = al;
        ctx.fillStyle = '#d9362b'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.translate(wn.x + wn.d * 40, wn.y); ctx.scale(wn.d, 1);
        ctx.beginPath(); ctx.moveTo(-30, -22); ctx.lineTo(10, -22); ctx.lineTo(10, -38); ctx.lineTo(44, 0); ctx.lineTo(10, 38); ctx.lineTo(10, 22); ctx.lineTo(-30, 22); ctx.closePath();
        ctx.fill(); ctx.stroke(); ctx.restore();
      }
      if (a && ACT[a.id] && ACT[a.id].draw) ACT[a.id].draw(ctx, this, a);
      // spike tells
      for (const s of this.spikes) {
        if (s.t < 0 || s.t >= s.te) continue;
        ctx.strokeStyle = 'rgba(217,54,43,' + (0.4 + 0.5 * Math.abs(Math.sin(s.t * 30))) + ')'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(s.x, 0, 34, 8, 0, 0, TAU); ctx.stroke();
      }
      // the serpent (with a little sway in its neck while it rests)
      const bob = !this.act && this.stagT <= 0 && this.f.state !== 'ko' ? Math.sin(this.t * 2.4) * 5 : 0;
      const S = bob ? this.S.map((s, i) => ({ x: s.x, y: s.y + bob * Math.max(0, 1 - i / 7) })) : this.S;
      const H = {
        x: S[0].x, y: S[0].y, ang: this.ang, jaw: this.jaw, tongue: this.tongue, glow: this.glow, flash: this.flash, angry: this.phase2, t: this.t, shake: this.shake,
        eye: this.stagT > 0 || this.dead ? 'dizzy' : 'open',
      };
      drawSerpent(ctx, S, H, { angry: this.phase2, t: this.t, flash: this.flash });
      // the spikes, over everything on the floor
      for (const s of this.spikes) {
        if (s.t < s.te) continue;
        const u = s.t - s.te, k = u < 0.08 ? u / 0.08 : u > 0.55 ? Math.max(0, 1 - (u - 0.55) / 0.2) : 1, hgt = 150 * k;
        if (hgt < 1) continue;
        ctx.fillStyle = SPIKE; ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(s.x - 30, 2); ctx.lineTo(s.x - 6, -hgt); ctx.lineTo(s.x + 4, -hgt * 0.82); ctx.lineTo(s.x + 30, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(s.x - 18, 0); ctx.lineTo(s.x - 6, -hgt * 0.9); ctx.lineTo(s.x - 8, 0); ctx.closePath(); ctx.fill();
      }
      if (this.stagT > 0) {
        for (let i = 0; i < 3; i++) { const a2 = this.t * 4 + (i * TAU) / 3; KIT.star(ctx, this.h.x + Math.cos(a2) * 70, this.h.y - 80 + Math.sin(a2) * 14, 11, this.t * 6, false); }
      }
    }
  }

  // =====================================================================
  // THE COIL as a "fighter" the match can hold
  // =====================================================================
  const COIL_DEF = Object.assign({}, KIT.tmpl, {
    id: 'coil', name: 'THE COIL', title: 'Beneath the Line', kanji: '蛇', element: 'coil', elementRGB: C_RGB,
    colors: { main: '#2f8f7f', light: '#d8efe6', dark: '#173a36' },
    stats: { hp: 4400, speed: 0, jump: 0 },
    abilities: [], parry: null, ambient: null, onHurt: null, onDealHit: null, altHurt: null, unlock: null,
    intro: null, victory: null, fly: null, decor: {},
    bio: 'The ground line was only ever the surface. It is longer than the stage is wide, and it has been swimming under every fight you\'ve watched.',
  });
  COIL_DEF.boss = {
    ultK: 2.2,
    install(f, m) { KIT.installBoss(f, m, new Coil(f, m)); },
    camera(f, m, dt) { m.cam.follow(m.arena.width / 2, -258, 0.78, 4, dt); },
    drawBar(ctx, f) {
      const B = f.B;
      KIT.drawBossBar(ctx, f, {
        color: B && B.phase2 ? '#e0572a' : '#2f8f7f', angry: B && B.phase2,
        sub: B && B.phase2 ? 'FURIOUS · HIT ITS HEAD' : 'BOSS · ITS HEAD IS THE WEAK SPOT',
        portrait(ctx, x, y) { ctx.fillStyle = '#d8efe6'; ctx.fillRect(x - 50, y - 50, 100, 100); drawHead(ctx, x - 10, y + 10, 0, { s: 0.55, jaw: 0.2, angry: B && B.phase2 }); },
      });
    },
  };

  /** a still serpent for the boss list: rearing out of the floor, with one coil arching up behind it */
  function previewSegs() {
    const tr = new Trail(0, 0, 0, -1);
    tr.p = [];
    const pts = [{ x: 80, y: -270 }]
      .concat(bez({ x: 80, y: -270 }, { x: -60, y: -250 }, { x: 40, y: -90 }, { x: -10, y: 40 }, 20))
      .concat(bez({ x: -10, y: 40 }, { x: -60, y: 140 }, { x: -140, y: 120 }, { x: -170, y: 0 }, 12))
      .concat(bez({ x: -170, y: 0 }, { x: -200, y: -150 }, { x: -290, y: -150 }, { x: -320, y: 40 }, 14))
      .concat([{ x: -330, y: 200 }]);
    // densify
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6)); for (let k = 0; k < n; k++) tr.p.push({ x: U.lerp(a.x, b.x, k / n), y: U.lerp(a.y, b.y, k / n) }); }
    tr.p.push(pts[pts.length - 1]);
    return tr.layout([]);
  }
  let PREV = null;
  Bosses.add({
    id: 'coil', name: 'THE COIL', title: 'Beneath the Line', need: 10, arena: 'coil', def: COIL_DEF,
    reward: 'piper',
    blurb: 'A serpent longer than the stage is wide, swimming under the ground line. It rears out of the floor and lunges, bursts up right beneath you, skims across with only its spines showing, spits venom that pools on the floor, and splits the ground into spikes. Furious at half health. Its head is the weak spot, and it\'s open every time it bites the dirt.',
    preview(ctx, x, y, s, t, locked) {
      PREV = PREV || previewSegs();
      ctx.save(); ctx.translate(x, y + 150 * s); ctx.scale(s, s);
      if (locked) ctx.filter = 'brightness(0)';
      ctx.fillStyle = INK; ctx.fillRect(-420, -1.5, 840, 4);
      const S = PREV.map((p, i) => ({ x: p.x, y: p.y + Math.sin(t * 2.4) * 5 * Math.max(0, 1 - i / 7) }));
      drawSerpent(ctx, S, { x: S[0].x, y: S[0].y, ang: 0.1, jaw: 0.15 + 0.15 * Math.sin(t * 1.3), tongue: (t % 3) < 0.4 ? 1 : 0, eye: 'open', t }, { t });
      ctx.restore();
    },
  });
  Bosses.FUTURE = [15];
  Bosses.art.drawSerpentHead = drawHead;
  // for anything that borrows the Coil's look (Piper's ultimate, her kill)
  Bosses.art.coil = { drawSerpent, drawHead, Trail, bez, rad, glob, rock, N, SP, HS, C_RGB, VEN_RGB, BODY, BODY_D, BELLY, SCUTE, SPIKE, EYE, MAW };
})();
