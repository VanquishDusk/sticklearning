/* Stick Legends — BOSS 3, THE LAST ONE: CARTOON, The Owner (15 skins).
   The cartoon who owns the tournament. A giant yellow stickman with a hollow ring for a head,
   two googly eyes rattling around inside it, an antenna with a red bobble, a bow tie, two buttons
   and a pair of white gloves. He fights the way cartoons do: TOON FORCE.
   - Opening act: a mallet out of nowhere, anvils from the sky, a boxing glove on a spring, cream
     pies, and a dash so fast his legs turn into a wheel.
   - Second act (60%): portable holes, bundles of dynamite, and a giant eraser that rubs out the floor.
   - Final act (25%): the picture goes black and white. He reaches out of the stage and grabs YOUR
     health bar, and he closes the picture down to a circle round himself.
   - Cartoons don't stay down: the first time you finish him, he gets back up for an ENCORE.
   He blocks with a frying pan now and then. His head is the weak spot; it's a long way up. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Bosses = SL.Bosses, KIT = Bosses.kit, ART = Bosses.art;
  const Au = () => SL.Audio;
  const P = SL.P, PO = SL.POSES;
  const INK = SL.INK || '#1c1b1f', TAU = Math.PI * 2;

  const DK = 6;             // his blows, scaled to stickman health (the hardest there is)
  const SZ = 1;             // the same size as you: it's not his size that makes him dangerous
  const HP = 5800;
  const YEL = '#f2c94a', YEL_B = '#d6a932', Y_RGB = '255,214,90', BOW = '#ef6a45', BOBBLE = '#dd3b4e';
  const CAM = { x: 820, y: -258, z: 0.78 };
  const say = (x, y, s, col, size) => FX.text(x, y, s, col || '#ffffff', size || 30);
  const ease = (k) => k * k * (3 - 2 * k);
  const clamp = U.clamp;

  // =====================================================================
  // HIS STAGE: the main stage at night. A huge moon, purple mountains, and the crowd
  // =====================================================================
  const STARS = (function () { const r = U.rng(77), o = []; for (let i = 0; i < 170; i++) o.push([r() * 1280, r() * 360, 0.8 + r() * 1.6, r() * 6]); return o; })();
  const CROWD = ['#45c27e', '#e45d93', '#ee9a3e', '#efeaf4', '#a274e0', '#e0473e', '#3fb6b4', '#5d82e0', '#d6b04e', '#8c6a4c', '#b9e04e', '#f07ac8', '#7fd3f0'];
  const SEATS = (function () {
    const r = U.rng(31), rows = [];
    for (let row = 0; row < 3; row++) {
      const L = [];
      for (let x = -900; x < 2200; x += 44 + r() * 10) L.push({ x: x + row * 19, c: CROWD[Math.floor(r() * CROWD.length)], ph: r() * 6, arms: r() < 0.7 ? 1 : r() < 0.6 ? 0 : 2 });
      rows.push(L);
    }
    return rows;
  })();
  /** a point in a parallax layer (depth p) that sits at screen (X, Y) when the camera is at rest */
  function L(p, X, Y) { const zp = 1 + (CAM.z - 1) * p; return { x: CAM.x * p + (X - 640) / zp, y: CAM.y * p + (Y - 360) / zp, s: 1 / zp }; }
  function mixc(a, b, k) { return KIT.mix(a, b, clamp(k, 0, 1)); }
  function hills(ctx, p, base, amp, seed, col) {
    const A = L(p, -300, base), B = L(p, 1580, base);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(A.x, A.y + 400 * A.s);
    for (let X = -300; X <= 1580; X += 20) {
      const q = L(p, X, base);
      const h = amp * (0.55 * Math.sin(X * 0.006 + seed) + 0.3 * Math.sin(X * 0.017 + seed * 2.3) + 0.15 * Math.sin(X * 0.041 + seed * 0.7));
      ctx.lineTo(q.x, q.y - Math.max(0, h + amp * 0.35) * q.s);
    }
    ctx.lineTo(B.x, B.y + 400 * B.s); ctx.closePath(); ctx.fill();
  }
  /** a spectator: a little stick figure in one colour (arms: 0 up in a V, 1 out, 2 one up) */
  function fan(ctx, x, y, s, c, arms, bob) {
    const hy = y - 26 * s - bob;
    ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
    ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.arc(x, hy, 4.6 * s, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2.6 * s; ctx.beginPath();
    ctx.moveTo(x, hy + 4.6 * s); ctx.lineTo(x, y - 9 * s - bob);
    ctx.moveTo(x - 6 * s, y - bob * 0.3); ctx.lineTo(x, y - 9 * s - bob); ctx.lineTo(x + 6 * s, y - bob * 0.3);
    const sy = hy + 9 * s;
    if (arms === 0) { ctx.moveTo(x - 9 * s, sy - 10 * s); ctx.lineTo(x, sy); ctx.lineTo(x + 9 * s, sy - 10 * s); }
    else if (arms === 1) { ctx.moveTo(x - 10 * s, sy + 4 * s); ctx.lineTo(x, sy); ctx.lineTo(x + 10 * s, sy + 4 * s); }
    else { ctx.moveTo(x - 8 * s, sy + 6 * s); ctx.lineTo(x, sy); ctx.lineTo(x + 5 * s, sy - 12 * s); }
    ctx.stroke();
  }
  const plane = SL.Arenas.get('plane');
  SL.Arenas.add({
    id: 'owner',
    name: 'The Main Stage',
    sub: 'Opening night, every night',
    width: 1640,
    platforms: [],
    theme: ['#2a1f55', '#ffffff'],
    noShow: true,
    init() { return { hype: 0.4, angry: 0, mono: 0, splats: [], iris: null, fakeWin: null }; },
    ambient(dt, cam, st) {
      st.hype = Math.max(0.3, (st.hype || 0) - dt * 0.1);
      if (st.splats) { for (const s of st.splats) s.t += dt; st.splats = st.splats.filter((s) => s.t < s.life); }
      if (st.fakeWin) st.fakeWin.t += dt;
    },
    drawBg(ctx, cam, t, st) {
      const red = (st && st.angry) || 0, hype = (st && st.hype) || 0;
      cam.screen(ctx);
      const g = ctx.createLinearGradient(0, 0, 0, 600);
      g.addColorStop(0, mixc('#090820', '#14061a', red));
      g.addColorStop(0.5, mixc('#1d1645', '#3a1230', red));
      g.addColorStop(1, mixc('#43307a', '#6e2346', red));
      ctx.fillStyle = g; ctx.fillRect(-10, -10, 1300, 740);
      for (const [x, y, r, ph] of STARS) { ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + ph)); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, r, r); }
      ctx.globalAlpha = 1;
      // the moon, huge and soft, up on the right
      cam.layer(ctx, 0.03);
      const M = L(0.03, 1010, 118);
      const mc = red > 0.5 ? '255,200,180' : '255,242,205';
      const hal = ctx.createRadialGradient(M.x, M.y, 10 * M.s, M.x, M.y, 270 * M.s);
      hal.addColorStop(0, 'rgba(' + mc + ',0.95)'); hal.addColorStop(0.16, 'rgba(' + mc + ',0.75)'); hal.addColorStop(0.3, 'rgba(' + mc + ',0.36)');
      hal.addColorStop(0.55, 'rgba(' + mc + ',0.12)'); hal.addColorStop(1, 'rgba(' + mc + ',0)');
      ctx.fillStyle = hal; ctx.beginPath(); ctx.arc(M.x, M.y, 270 * M.s, 0, TAU); ctx.fill();
      const md = ctx.createRadialGradient(M.x - 8 * M.s, M.y - 8 * M.s, 2, M.x, M.y, 40 * M.s);
      md.addColorStop(0, 'rgba(255,255,250,1)'); md.addColorStop(0.6, 'rgba(255,250,232,0.85)'); md.addColorStop(1, 'rgba(255,246,220,0)');
      ctx.fillStyle = md; ctx.beginPath(); ctx.arc(M.x, M.y, 40 * M.s, 0, TAU); ctx.fill();
      // the mountains, two ranges
      cam.layer(ctx, 0.08);
      hills(ctx, 0.08, 300, 70, 1.3, mixc('#2f2462', '#3e1a4a', red));
      cam.layer(ctx, 0.16);
      hills(ctx, 0.16, 318, 46, 4.1, mixc('#231a4c', '#2e1238', red));
      // the stands: a dark wall with three rows of fans
      cam.layer(ctx, 0.45);
      const T = L(0.45, 0, 318), B = L(0.45, 0, 500), x0 = L(0.45, -300, 0).x, x1 = L(0.45, 1580, 0).x;
      ctx.fillStyle = mixc('#100e2b', '#180a20', red); ctx.fillRect(x0, T.y, x1 - x0, B.y - T.y + 400);
      ctx.fillStyle = 'rgba(120,100,220,0.22)'; ctx.fillRect(x0, T.y, x1 - x0, 3);
      const rowsY = [366, 410, 454];
      for (let r = 0; r < 3; r++) {
        const Y = L(0.45, 0, rowsY[r]).y, s = (0.92 + r * 0.06) * T.s;
        ctx.fillStyle = 'rgba(110,95,200,0.16)'; ctx.fillRect(x0, Y + 3 * s, x1 - x0, 3);
        for (const seat of SEATS[r]) {
          if (seat.x < x0 - 20 || seat.x > x1 + 20) continue;
          const jump = hype > 0.6 ? Math.max(0, Math.sin(t * 9 + seat.ph)) * 7 * (hype - 0.4) : Math.max(0, Math.sin(t * 2 + seat.ph)) * 1.2;
          fan(ctx, seat.x, Y, s, seat.c, hype > 0.6 && seat.arms === 1 && Math.sin(t * 3 + seat.ph) > 0 ? 0 : seat.arms, jump);
        }
      }
    },
    drawStage(ctx, cam, t, st) {
      cam.world(ctx);
      const v = cam.view(), Lx = v.x0 - 300, Rx = v.x1 + 300, red = (st && st.angry) || 0;
      // a glow along the back of the stage
      const gl = ctx.createLinearGradient(0, -90, 0, 0);
      gl.addColorStop(0, 'rgba(150,120,255,0)'); gl.addColorStop(1, red > 0.5 ? 'rgba(255,120,150,0.32)' : 'rgba(170,150,255,0.32)');
      ctx.fillStyle = gl; ctx.fillRect(Lx, -90, Rx - Lx, 90);
      // the floor: dark, with a glowing grid running toward you
      const fg = ctx.createLinearGradient(0, 0, 0, 500);
      fg.addColorStop(0, mixc('#1a1540', '#2a1030', red)); fg.addColorStop(1, '#07061a');
      ctx.fillStyle = fg; ctx.fillRect(Lx, 0, Rx - Lx, 1400);
      ctx.strokeStyle = red > 0.5 ? 'rgba(255,140,170,0.32)' : 'rgba(165,145,255,0.34)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = Math.floor((Lx - 300) / 120) * 120; x <= Rx + 300; x += 120) { ctx.moveTo(x, 2); ctx.lineTo(x + (x - cam.x) * 2.2, 900); }
      for (const y of [18, 46, 90, 156, 250, 400]) { ctx.moveTo(Lx, y); ctx.lineTo(Rx, y); }
      ctx.stroke();
      // the erased stretch: nothing there at all, just a hole in the picture
      const E = st && st.erase;
      if (E && E.k > 0.01) {
        const w = (E.x1 - E.x0) * E.k, cx = (E.x0 + E.x1) / 2;
        ctx.save();
        ctx.fillStyle = '#05040d';
        ctx.beginPath(); ctx.moveTo(cx - w / 2, -3);
        for (let y = 0; y <= 900; y += 30) ctx.lineTo(cx - w / 2 + Math.sin(y * 0.11 + 1) * 6 + y * 0.6 * (cx - w / 2 - cam.x) / 400, y);
        for (let y = 900; y >= 0; y -= 30) ctx.lineTo(cx + w / 2 + Math.sin(y * 0.13) * 6 + y * 0.6 * (cx + w / 2 - cam.x) / 400, y);
        ctx.closePath(); ctx.fill();
        // pencil scribble round the edge where it's being rubbed out (or drawn back in)
        ctx.strokeStyle = 'rgba(240,235,255,0.5)'; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) { const sx = cx + (i % 2 ? 1 : -1) * w / 2; ctx.moveTo(sx - 8, -2 + i * 3); ctx.lineTo(sx + 8, -6 + i * 4); }
        ctx.stroke();
        ctx.restore();
      }
      // the edge of the stage: a bright line with a soft glow
      ctx.fillStyle = red > 0.5 ? 'rgba(255,150,170,0.35)' : 'rgba(190,170,255,0.38)';
      ctx.fillRect(Lx, -7, Rx - Lx, 14);
      ctx.fillStyle = '#f2eeff';
      if (E && E.k > 0.01) {
        const w = (E.x1 - E.x0) * E.k, cx = (E.x0 + E.x1) / 2;
        ctx.fillRect(Lx, -1.5, cx - w / 2 - Lx, 3.5); ctx.fillRect(cx + w / 2, -1.5, Rx - cx - w / 2, 3.5);
      } else ctx.fillRect(Lx, -1.5, Rx - Lx, 3.5);
    },
    /** over everything (under the HUD): old film, the iris, cream pie on the lens, a fake banner */
    drawFront(ctx, cam, t, st) {
      if (!st) return;
      cam.screen(ctx);
      if (st.mono > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = Math.min(1, st.mono) * 0.92;
        ctx.fillStyle = 'hsl(0,0%,50%)'; ctx.fillRect(0, 0, 1280, 720);
        ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = Math.min(1, st.mono) * 0.25;
        ctx.fillStyle = '#c9a36a'; ctx.fillRect(0, 0, 1280, 720);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, st.mono);
        // grain and scratches
        const r = U.rng(Math.floor(t * 24));
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        for (let i = 0; i < 60; i++) ctx.fillRect(r() * 1280, r() * 720, 1.5, 1.5);
        ctx.fillStyle = 'rgba(20,16,10,0.22)';
        for (let i = 0; i < 40; i++) ctx.fillRect(r() * 1280, r() * 720, 2, 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.2;
        for (let i = 0; i < 2; i++) { const x = r() * 1280; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + r() * 8 - 4, 720); ctx.stroke(); }
        const vg = ctx.createRadialGradient(640, 360, 300, 640, 360, 820);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,6,0,0.55)');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, 1280, 720);
        ctx.restore();
      }
      const I = st.iris;
      if (I && I.r < 1500) {
        ctx.save();
        ctx.fillStyle = '#050407';
        ctx.beginPath(); ctx.rect(-10, -10, 1300, 740); ctx.arc(I.x, I.y, Math.max(1, I.r), 0, TAU, true); ctx.fill('evenodd');
        ctx.strokeStyle = 'rgba(255,214,90,' + (0.3 + 0.3 * Math.sin(t * 10)) + ')'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(I.x, I.y, Math.max(1, I.r), 0, TAU); ctx.stroke();
        ctx.restore();
      }
      for (const s of st.splats || []) {
        const a = s.t < s.life - 0.6 ? 1 : (s.life - s.t) / 0.6;
        ctx.save(); ctx.globalAlpha = a * 0.96; ctx.translate(s.x, s.y + s.t * 18);
        ctx.fillStyle = '#fbf6ec'; ctx.strokeStyle = 'rgba(28,27,31,0.35)'; ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 14; i++) { const ang = (i / 14) * TAU, rr = s.r * (0.75 + 0.35 * Math.sin(i * 2.7 + s.seed)); ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr * 0.85); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        for (let i = 0; i < 4; i++) { const dx = (i - 1.5) * s.r * 0.4; ctx.beginPath(); ctx.ellipse(dx, s.r * 0.7 + s.t * 30 * (0.5 + i * 0.2), 8, 16 + s.t * 20, 0, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#e8492f'; ctx.beginPath(); ctx.arc(s.r * 0.1, -s.r * 0.2, s.r * 0.12, 0, TAU); ctx.fill();
        ctx.restore();
      }
      const F = st.fakeWin;
      if (F) {
        const k = U.ease.outBack(Math.min(1, F.t / 0.4)), torn = F.torn ? Math.min(1, (F.t - F.torn) / 0.8) : 0;
        if (torn < 1) {
          ctx.save(); ctx.translate(640, 250);
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * torn * 140, torn * torn * 600); ctx.rotate(side * torn * 0.7);
            ctx.beginPath(); ctx.rect(side < 0 ? -700 : 0, -200, 700, 400); ctx.clip();
            ctx.scale(k, k);
            SL.UI.title(ctx, 'YOU WIN!', 0, 0, 120, { color: '#ffd45a' });
            ctx.restore();
          }
          ctx.restore();
        }
      }
    },
  });
  void plane;

  SL.Elements.owner = {
    rgb: Y_RGB, card: 'mote', sfx: 'bonk',
    hit(x, y, p) { FX.sparks(x, y, Math.round(4 + 6 * p), Y_RGB); if (p > 0.5) FX.add({ type: 'star', x, y: y - 10, size: 22, life: 0.3, color: '255,255,255', rot: Math.random() * 6, add: false }); },
    jump() {},
    mote(x, y, vx, vy) { FX.add({ type: 'star', x, y, vx, vy, drag: 3, life: 0.35, size: 8, color: Y_RGB, rot: Math.random() * 6, add: false }); },
  };

  // =====================================================================
  // DRAWING: him (a stickman puppet, big) and everything he pulls out of nowhere
  // =====================================================================
  const Q = {
    idle: P(0.06, -0.05, 0.55, 1.2, 0.35, 1.1, 0.3, -0.45, -0.3, -0.3),
    idle2: P(0.12, 0.05, 0.75, 1.45, 0.5, 1.35, 0.5, -0.8, -0.42, -0.5),
    reach: P(0.15, 0.1, -1.3, 0.9, -1.5, 0.7, 0.35, -0.35, -0.3, -0.2),
    hold: P(0.05, -0.1, 1.3, 1.2, 1.1, 1.3, 0.3, -0.3, -0.3, -0.2),
    up: P(-0.25, -0.35, 2.95, 0.1, 2.8, 0.2, 0.45, -0.6, -0.3, -0.4),
    slam: P(0.95, 0.35, 0.8, 0.0, 0.7, 0.1, 1.15, -1.7, -0.5, -0.9),
    point: P(-0.1, -0.45, 2.95, 0.05, 0.5, 1.3, 0.3, -0.3, -0.3, -0.2),
    crank: P(0.45, 0.15, 1.3, 1.9, 0.7, 1.7, 1.2, -1.6, -0.35, -1.2),
    crank2: P(0.45, 0.15, 0.9, 2.3, 0.7, 1.7, 1.2, -1.6, -0.35, -1.2),
    punch: P(0.35, 0.05, 1.62, 0.0, 0.4, 1.4, 0.7, -0.5, -0.55, -0.1),
    wind: P(-0.25, -0.15, -2.2, 0.6, 0.8, 1.2, 0.3, -0.3, -0.4, -0.2),
    toss: P(0.35, 0.1, 1.9, 0.2, 0.3, 1.3, 0.5, -0.4, -0.5, -0.1),
    run: P(0.85, -0.5, -1.1, 0.4, -1.4, 0.5, 1.0, -1.5, -0.8, -0.4),
    dive: P(1.45, 0.4, 2.6, 0.1, 2.5, 0.2, 0.2, -0.1, -0.3, -0.1),
    sign: P(0.0, -0.25, 2.5, 0.6, 2.3, 0.7, 0.3, -0.3, -0.3, -0.2),
    reachUp: P(-0.25, -0.55, 3.05, 0.0, 0.5, 1.4, 0.2, -0.25, -0.45, -0.2),
    laughA: P(-0.35, -0.55, 0.6, 1.9, 0.5, 2.0, 0.3, -0.3, -0.3, -0.2),
    laughB: P(0.4, 0.45, 0.6, 1.9, 0.5, 2.0, 0.4, -0.5, -0.3, -0.3),
    tada: P(-0.1, -0.25, 2.3, 0.4, 2.1, 0.5, 0.45, -0.35, -0.45, -0.2),
    bow: P(0.95, 0.45, 0.4, 0.3, -0.5, 0.4, 0.15, -0.1, -0.2, -0.1),
    pan: P(0.1, 0.1, 1.45, 0.5, 0.5, 1.4, 0.45, -0.5, -0.4, -0.25),
    panHit: P(0.45, 0.2, 0.7, 0.1, 0.4, 1.4, 0.7, -0.6, -0.55, -0.1),
    erase: P(0.6, 0.35, 0.9, 0.5, 0.8, 0.6, 1.1, -1.6, -0.3, -1.0),
    plunge: P(0.9, 0.4, 1.0, 0.2, 0.9, 0.3, 1.1, -1.7, -0.4, -1.0),
    hop: P(0.1, -0.2, 2.2, 0.6, 2.0, 0.7, 1.1, -1.8, 0.5, -1.4),
    lever: P(0.3, 0.1, 1.2, 0.3, 1.1, 0.4, 0.6, -0.6, -0.4, -0.3),
    lever2: P(0.6, 0.3, 0.4, 0.2, 0.3, 0.3, 0.8, -1.0, -0.4, -0.5),
  };
  const TMP = PO.idle.slice();

  function head(ctx, J) { ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y); }
  /** the glow round him, behind everything */
  function back(ctx, pup, J, alpha) {
    if (pup.fx.noGlow) return;
    SL.drawSil(ctx, J, '#ffd45a', 18, alpha * 0.1, false);
    SL.drawSil(ctx, J, '#ffd45a', 11, alpha * 0.16, false);
  }
  /** a white glove on a hand, fingers out along the forearm (the Bearer's own glove, small) */
  function glove(ctx, pup, J, alpha, front) {
    if (!ART) return;
    const fx = pup.fx, s = J.s, e = front ? J.eF : J.eB, h = front ? J.hF : J.hB;
    const a = Math.atan2(h.y - e.y, h.x - e.x), sc = 0.16 * s * (front ? fx.gF || 1 : fx.gB || 1);
    ART.drawGlove(ctx, {
      side: -(J.facing || 1), x: h.x + Math.cos(a) * 34 * sc, y: h.y + Math.sin(a) * 34 * sc, rot: a + Math.PI / 2,
      pose: (front ? fx.gpF : fx.gpB) || 'fist', sc, alpha, pad: Math.max(9, 2.6 / sc), lw: Math.max(4, 1.6 / sc), flash: pup.flash > 0 ? 1 : 0,
      cuff: front ? '#f2c94a' : '#d6a932',
    }, false);
  }
  function mid(ctx, pup, J, alpha) { glove(ctx, pup, J, alpha, false); }
  /** the bow tie and the buttons, then the front glove */
  function front(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    // buttons
    for (const k of [0.32, 0.55]) {
      const x = U.lerp(J.neck.x, J.hip.x, k) + J.fw.x * 2.2 * s, y = U.lerp(J.neck.y, J.hip.y, k) + J.fw.y * 2.2 * s;
      ctx.fillStyle = '#fbf6ec'; ctx.strokeStyle = INK; ctx.lineWidth = 0.8 * s;
      ctx.beginPath(); ctx.arc(x, y, 2.1 * s, 0, TAU); ctx.fill(); ctx.stroke();
    }
    // bow tie, just under the chin
    const bx = J.neck.x - J.up.x * 1.5 * s + J.fw.x * 1.5 * s, by = J.neck.y - J.up.y * 1.5 * s + J.fw.y * 1.5 * s;
    const ux = J.fw.x, uy = J.fw.y, vx = J.up.x, vy = J.up.y;
    const pt = (a, b) => [bx + ux * a * s + vx * b * s, by + uy * a * s + vy * b * s];
    ctx.fillStyle = BOW; ctx.strokeStyle = '#fbf0e0'; ctx.lineWidth = 1.1 * s;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(...pt(0, 0)); ctx.lineTo(...pt(side * 7, 3.6)); ctx.lineTo(...pt(side * 7, -3.6)); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(bx, by, 1.6 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
    glove(ctx, pup, J, alpha, true);
  }
  /** inside the ring: two googly eyes; on top, the antenna with its red bobble */
  function eyes(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx, t = pup.t || 0;
    ctx.save(); ctx.globalAlpha = alpha; head(ctx, J);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // the antenna
    const sw = Math.sin(t * 3) * 1.2 + (fx.aSw || 0);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2 * s;
    ctx.beginPath(); ctx.moveTo(-1 * s, 10 * s); ctx.quadraticCurveTo((-4 + sw * 0.4) * s, 16 * s, (-2 + sw) * s, 21 * s); ctx.stroke();
    ctx.strokeStyle = YEL; ctx.lineWidth = 1.7 * s;
    ctx.beginPath(); ctx.moveTo(-1 * s, 10 * s); ctx.quadraticCurveTo((-4 + sw * 0.4) * s, 16 * s, (-2 + sw) * s, 21 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(255,90,110,0.35)'; ctx.beginPath(); ctx.arc((-2 + sw) * s, 23 * s, 4.6 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = BOBBLE; ctx.strokeStyle = INK; ctx.lineWidth = 0.9 * s;
    ctx.beginPath(); ctx.arc((-2 + sw) * s, 23 * s, 2.9 * s, 0, TAU); ctx.fill(); ctx.stroke();
    // the eyes, rattling round inside the ring
    const mode = fx.eyeMode || '', lx = clamp(fx.ex || 0, -1, 1), lyy = clamp(fx.ey || 0, -1, 1);
    for (const [x, y, r] of [[-1.2, 0.4, 5.0], [5.4, 1.2, 5.3]]) {
      ctx.fillStyle = '#fbfaf5'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3 * s;
      ctx.beginPath(); ctx.ellipse(x * s, y * s, r * s, r * 1.12 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
      if (mode === 'x') {
        ctx.lineWidth = 1.1 * s; ctx.beginPath();
        ctx.moveTo((x - 2.2) * s, (y - 2.2) * s); ctx.lineTo((x + 2.2) * s, (y + 2.2) * s); ctx.moveTo((x - 2.2) * s, (y + 2.2) * s); ctx.lineTo((x + 2.2) * s, (y - 2.2) * s); ctx.stroke();
        continue;
      }
      if (mode === 'dizzy') {
        ctx.lineWidth = 0.8 * s; ctx.beginPath();
        for (let i = 0; i < 20; i++) { const a = i * 0.6 + t * 10, rr = i * 0.17 * s; ctx.lineTo(x * s + Math.cos(a) * rr, y * s + Math.sin(a) * rr); }
        ctx.stroke();
        continue;
      }
      if (mode === 'shut') { ctx.lineWidth = 1.1 * s; ctx.beginPath(); ctx.arc(x * s, (y - 1) * s, 2.4 * s, 0.3, Math.PI - 0.3); ctx.stroke(); continue; }
      const big = mode === 'wide' ? 0.75 : mode === 'mad' ? 1.15 : 1;
      const px = (x + 1 + lx * 1.8) * s, py = (y + lyy * 1.9) * s;
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(px, py, 2.0 * s * big, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px - 0.55 * s, py + 0.6 * s, 0.5 * s, 0, TAU); ctx.fill();
      if (mode === 'mad') { ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo((x - 3.5) * s, (y + 5.2) * s); ctx.lineTo((x + 3.5) * s, (y + 4.2 - (x > 2 ? 1.5 : -1.5)) * s); ctx.stroke(); }
    }
    ctx.restore();
  }

  // ---- the props ----
  function mallet(ctx, x, y, ang, k, flash) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
    ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.fillStyle = '#9a6a3c'; ctx.beginPath(); ctx.rect(-7, -150, 14, 160); ctx.fill(); ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#c98d4f';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-62, -206, 124, 70, 14) : ctx.rect(-62, -206, 124, 70); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a5530';
    for (const sx of [-50, 42]) { ctx.beginPath(); ctx.rect(sx, -206, 8, 70); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-30, -198, 50, 8);
    ctx.restore();
  }
  function anvil(ctx, x, y, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#3a3f4c'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(30, -18); ctx.lineTo(18, -22); ctx.lineTo(22, -44); ctx.lineTo(62, -50); ctx.lineTo(70, -70);
    ctx.lineTo(-40, -70); ctx.quadraticCurveTo(-78, -66, -96, -52); ctx.quadraticCurveTo(-64, -50, -26, -44); ctx.lineTo(-20, -22); ctx.lineTo(-32, -18); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6b7282'; ctx.fillRect(-38, -66, 100, 6);
    ctx.font = '900 18px ' + SL.UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = '#9aa0ae'; ctx.fillText('1 TON', 14, -28);
    ctx.restore();
  }
  function spring(ctx, x0, y0, x1, y1, n) {
    const dx = x1 - x0, dy = y1 - y0, L2 = Math.hypot(dx, dy) || 1, nx = -dy / L2, ny = dx / L2;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [w, c] of [[9, INK], [4.5, '#c9ccd6']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0);
      for (let i = 1; i < n; i++) { const k = i / n, sd = i % 2 ? 1 : -1; ctx.lineTo(x0 + dx * k + nx * 16 * sd, y0 + dy * k + ny * 16 * sd); }
      ctx.lineTo(x1, y1); ctx.stroke();
    }
    ctx.restore();
  }
  function boxGlove(ctx, x, y, ang, k) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
    ctx.fillStyle = '#e0383a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.ellipse(10, 0, 44, 36, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(18, -26, 18, 12, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbf6ec'; ctx.beginPath(); ctx.rect(-46, -22, 18, 44); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(24, -6, 12, 6, -0.4, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function pie(ctx, x, y, rot, k) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = '#c9ccd6'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(20, 10); ctx.lineTo(-20, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbf6ec'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-24, -18, -8, -16); ctx.quadraticCurveTo(0, -24, 10, -16); ctx.quadraticCurveTo(26, -16, 26, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8492f'; ctx.beginPath(); ctx.arc(2, -22, 5, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function tnt(ctx, x, y, fuse, t) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    for (const dx of [-14, 0, 14]) { ctx.fillStyle = '#d8392e'; ctx.beginPath(); ctx.rect(dx - 7, -44, 14, 44); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#2b2b2b'; ctx.fillRect(-22, -30, 44, 6);
    ctx.fillStyle = '#f4ead2'; ctx.font = '900 9px ' + SL.UI.FONT2; ctx.textAlign = 'center'; ctx.fillText('TNT', 0, -10);
    // the fuse, burning down
    const L2 = 34 * fuse;
    ctx.strokeStyle = '#3a2e22'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -44); ctx.quadraticCurveTo(10, -44 - L2 * 0.6, 4, -44 - L2); ctx.stroke();
    if (fuse > 0) {
      const sx = 4, sy = -44 - L2;
      ctx.fillStyle = 'rgba(255,200,80,0.6)'; ctx.beginPath(); ctx.arc(sx, sy, 7 + Math.sin(t * 40) * 2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(sx, sy, 3, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  function pan(ctx, x, y, ang, k) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.fillStyle = '#3a3a40'; ctx.beginPath(); ctx.rect(-6, 0, 12, 70); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.ellipse(0, -46, 50, 50, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a4a52'; ctx.beginPath(); ctx.ellipse(0, -46, 38, 38, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-12, -60, 12, 6, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function eraser(ctx, x, y, ang, k) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.fillStyle = '#e8b04a'; ctx.beginPath(); ctx.rect(-12, -170, 24, 150); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c9ccd6'; ctx.beginPath(); ctx.rect(-14, -22, 28, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2a0b4'; ctx.beginPath(); ctx.rect(-14, -2, 28, 34); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function sign(ctx, x, y, text, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.fillStyle = '#9a6a3c'; ctx.fillRect(-6, 0, 12, 150); ctx.strokeRect(-6, 0, 12, 150);
    ctx.fillStyle = '#f4ead2'; ctx.beginPath(); ctx.rect(-120, -80, 240, 90); ctx.fill(); ctx.stroke();
    ctx.font = '900 46px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(text, 0, -18);
    ctx.restore();
  }
  function flag(ctx, x, y, t) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -120); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -118);
    for (let i = 0; i <= 8; i++) ctx.lineTo(i * 10, -118 + Math.sin(t * 10 + i * 0.8) * 5);
    for (let i = 8; i >= 0; i--) ctx.lineTo(i * 10, -76 + Math.sin(t * 10 + i * 0.8) * 5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function hole(ctx, x, w, k) {
    if (k <= 0.01) return;
    ctx.save();
    ctx.fillStyle = '#030208'; ctx.strokeStyle = 'rgba(170,150,255,0.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, 2, w * k, 13 * k, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function bird(ctx, x, y, t, i) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#7fd3f0'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(-10, -10 - Math.sin(t * 20 + i) * 4); ctx.lineTo(4, -4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb13d'; ctx.beginPath(); ctx.moveTo(8, -1); ctx.lineTo(14, 1); ctx.lineTo(8, 3); ctx.fill();
    ctx.restore();
  }

  // =====================================================================
  // HIS MOVES (in his own seconds: every act he goes faster)
  // =====================================================================
  const ACT = {};
  /** big wooden mallet, out of nowhere: a marker on the floor, then down it comes. Twice, later on */
  ACT.mallet = {
    w: 3, p2w: 2.2, p3w: 2, near: true,
    start(B, a) { a.n = B.phase >= 2 ? 2 : 1; a.k = 0; a.st = 'go'; },
    update(B, a, dt) {
      const P2 = B.P;
      if (a.st === 'go') {
        // get close first
        const tx = P2.x - B.facing * 170;
        B.face();
        if (Math.abs(B.x - P2.x) > 250 && a.t < 0.9) { B.walkTo(tx, 520, dt); return false; }
        a.st = 'pull'; a.t0 = a.t; B.face();
      }
      const u = a.t - a.t0;
      if (a.st === 'pull') {
        B.pose(u < 0.18 ? Q.reach : Q.up, u < 0.18 ? 18 : 12);
        if (u > 0.16 && !a.got) { a.got = true; B.prop = { id: 'mallet', k: 0 }; Au().play('pop', 0.9); FX.add({ type: 'smoke', x: B.x - B.facing * 40, y: -200, size: 40, life: 0.4 }); }
        if (B.prop) B.prop.k = Math.min(1, B.prop.k + dt * 8);
        if (u > 0.16) a.mark = { x: clamp(B.x + B.facing * 150, 60, B.W - 60), k: Math.min(1, (u - 0.16) / 0.4), wide: true };
        if (u >= 0.62) { a.st = 'slam'; a.t0 = a.t; }
        return false;
      }
      if (a.st === 'slam') {
        B.pose(Q.slam, 40);
        if (u >= 0.06 && !a.hit) {
          a.hit = true;
          const x = a.mark.x;
          B.hit({ x, y: -70 }, { hw: 105, hh: 85, life: 0.08, dmg: 20 * DK, kb: [380, -300], kbDir: B.facing, stun: 0.6, heavy: true, flat: true });
          B.m.cam.shake(16); FX.dust(x, 0, 18); FX.ring(x, -10, { r0: 20, r1: 200, life: 0.3, color: Y_RGB, w: 8 });
          for (let i = 0; i < 6; i++) FX.add({ type: 'star', x: x + U.rand(-90, 90), y: -40 - U.rand(0, 60), vx: U.rand(-300, 300), vy: U.rand(-400, -100), drag: 2, life: 0.5, size: 14, color: Y_RGB, rot: Math.random() * 6, add: false });
          Au().play('bonk', 1); Au().play('boom', 0.6);
          a.mark = null;
        }
        if (u >= 0.5) {
          a.n--;
          if (a.n > 0) { a.st = 'pull'; a.t0 = a.t - 0.2; a.hit = false; B.face(); return false; }
          a.st = 'rest'; a.t0 = a.t;
        }
        return false;
      }
      // the mallet rests on the floor a moment: he's open
      B.pose(Q.slam, 10);
      if (u > 0.35) { if (B.prop) { B.prop = null; FX.add({ type: 'smoke', x: B.x + B.facing * 150, y: -60, size: 40, life: 0.4 }); Au().play('pop', 0.5); } }
      return u > 0.55;
    },
    cancel(B) { B.prop = null; },
  };
  /** he points up and whistles: a shadow follows you about, and then an anvil */
  ACT.anvil = {
    w: 2.2, p2w: 2, p3w: 2, far: true,
    start(B, a) { a.n = B.phase === 1 ? 1 : B.phase === 2 ? 2 : 3; a.i = 0; a.drops = []; Au().play('slide', 0.8, 1); say(B.x, -230, 'HEADS UP!', '#ffd45a', 34); },
    update(B, a, dt) {
      const P2 = B.P;
      B.face(); B.pose(Q.point, 10); B.fx.gpF = 'point';
      // each drop: track (0.85s), lock, fall (0.32s), sit there a moment
      const track = B.phase >= 3 ? 0.65 : 0.85;
      if (a.i < a.n && a.t >= a.i * 0.55) {
        a.drops.push({ x: P2.x, t: 0, st: 'track', y: -1100 });
        a.i++;
      }
      for (const d of a.drops) {
        d.t += dt;
        if (d.st === 'track') { d.x = U.damp(d.x, clamp(P2.x, 60, B.W - 60), 9, dt); if (d.t > track) { d.st = 'fall'; d.t = 0; Au().play('slide', 0.7, -1); } }
        else if (d.st === 'fall') {
          d.y = U.lerp(-1100, 0, Math.min(1, (d.t / 0.32) * (d.t / 0.32)));
          if (d.t >= 0.32) {
            d.st = 'sit'; d.t = 0; d.y = 0;
            B.hit({ x: d.x, y: -50 }, { hw: 68, hh: 60, life: 0.08, dmg: 22 * DK, kb: [120, -200], kbDir: U.sign(P2.x - d.x) || 1, stun: 0.7, heavy: true, flat: true, unblockable: true });
            B.m.cam.shake(14); FX.dust(d.x, 0, 14); Au().play('clang', 1); Au().play('boom', 0.5);
          }
        } else if (d.st === 'sit' && d.t > 1.0) { d.st = 'gone'; FX.add({ type: 'smoke', x: d.x, y: -40, size: 50, life: 0.4 }); Au().play('pop', 0.4); }
      }
      return a.i >= a.n && a.drops.every((d) => d.st === 'gone' || (d.st === 'sit' && d.t > 0.3));
    },
    floor(ctx, B, a) {
      for (const d of a.drops || []) {
        if (d.st === 'gone') continue;
        const k = d.st === 'track' ? 0.6 + 0.3 * Math.sin(B.t * 16) : d.st === 'fall' ? 0.6 + d.t : 1;
        ctx.fillStyle = 'rgba(0,0,0,' + (0.25 + 0.3 * Math.min(1, k)) + ')';
        ctx.beginPath(); ctx.ellipse(d.x, 2, 62, 10, 0, 0, TAU); ctx.fill();
        if (d.st === 'track') { ctx.strokeStyle = 'rgba(255,90,90,' + (0.4 + 0.4 * Math.sin(B.t * 18)) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(d.x, 2, 72, 13, 0, 0, TAU); ctx.stroke(); }
      }
    },
    draw(ctx, B, a) { for (const d of a.drops || []) if (d.st === 'fall' || d.st === 'sit') anvil(ctx, d.x, d.y, 1.05); },
    cancel(B, a) { if (a.drops) a.drops.length = 0; },
  };
  /** crank, crank, crank: a boxing glove on a spring right across the stage (low: jump it) */
  ACT.spring = {
    w: 2.5, p2w: 2, p3w: 2, far: true,
    start(B, a) { a.n = B.phase >= 2 ? 2 : 1; a.st = 'wind'; a.t0 = 0; B.face(); },
    update(B, a, dt) {
      const P2 = B.P, u = a.t - a.t0;
      if (a.st === 'wind') {
        B.face();
        B.pose(Math.floor(a.t * 10) % 2 ? Q.crank : Q.crank2, 30);
        if (Math.floor(a.t * 10) !== Math.floor((a.t - dt) * 10)) Au().play('tick', 0.5);
        if (u >= 0.5) {
          a.st = 'out'; a.t0 = a.t;
          const air = P2.y < -60;
          const sx = B.x + B.facing * 50, sy = air ? -150 : -46;
          a.s = { x: sx, y: sy };
          const tx = air ? P2.x : B.x + B.facing * 1200, ty = air ? P2.y - 50 : -46;
          const L2 = Math.min(1250, Math.hypot(tx - sx, ty - sy));
          const an = Math.atan2(ty - sy, tx - sx);
          a.e = { x: sx, y: sy, an, L: L2, d: 0 }; a.box = { x: sx, y: sy };
          a.hb = B.hit(a.box, { hw: 46, hh: 40, life: 1, dmg: 16 * DK, kb: [560, -380], kbDir: B.facing, stun: 0.5, launch: true, heavy: true });
          Au().play('boing', 1); Au().play('whoosh', 0.6);
        }
        return false;
      }
      if (a.st === 'out') {
        B.pose(Q.punch, 40);
        const e = a.e, ox = e.x, oy = e.y;
        e.d = u < 0.17 ? U.ease.out(u / 0.17) : u < 0.42 ? 1 : Math.max(0, 1 - (u - 0.42) / 0.22);
        e.x = a.s.x + Math.cos(e.an) * e.L * e.d; e.y = a.s.y + Math.sin(e.an) * e.L * e.d;
        // the glove covers everything it went past this frame (it moves faster than a body is wide)
        a.box.x = (ox + e.x) / 2; a.box.y = (oy + e.y) / 2;
        if (a.hb) { a.hb.hw = 46 + Math.abs(e.x - ox) / 2; a.hb.hh = 40 + Math.abs(e.y - oy) / 2; }
        if (u > 0.42 && a.hb) { a.hb.dead = true; a.hb = null; }
        if (u >= 0.66) {
          a.n--;
          if (a.n > 0) { a.st = 'wind'; a.t0 = a.t + 0.25; return false; }
          return true;
        }
      }
      return false;
    },
    draw(ctx, B, a) {
      if (a.st !== 'out' || !a.e) return;
      const e = a.e;
      if (e.d < 0.02) return;
      spring(ctx, a.s.x, a.s.y, e.x - Math.cos(e.an) * 40, e.y - Math.sin(e.an) * 40, Math.max(4, Math.round(e.L * e.d / 40)));
      boxGlove(ctx, e.x, e.y, e.an, 1);
    },
    cancel(B, a) { if (a.hb) a.hb.dead = true; },
  };
  /** a stack of cream pies: three of them, lobbed. One in the face and you can't see a thing */
  ACT.pies = {
    w: 2, p2w: 1.4, p3w: 1.2, far: true,
    start(B, a) { a.n = B.phase >= 3 ? 4 : 3; a.i = 0; B.prop = { id: 'pies', k: 1 }; Au().play('pop', 0.7); },
    update(B, a, dt) {
      const P2 = B.P;
      B.face();
      const step = 0.3, k = (a.t - 0.25) / step;
      if (a.t < 0.25) { B.pose(Q.hold, 14); return false; }
      B.pose(Math.floor(k) % 2 ? Q.toss : Q.wind, 30);
      if (a.i < a.n && a.t >= 0.25 + a.i * step + 0.12) {
        a.i++;
        const J = B.f.pup.J, sx = J.hF.x, sy = J.hF.y;
        const tx = P2.x + (P2.vx || 0) * 0.35 + U.rand(-40, 40) + (a.i - 2) * 70, T = 0.75;
        const vx = (tx - sx) / T, vy = (-30 - sy - 0.5 * 1600 * T * T) / T;
        B.f.proj({
          x: sx, y: sy, vx, vy, gravity: 1600, r: 26, life: 2, dmg: 6 * DK, kb: [120, -120], stun: 0.35, element: 'owner', clashable: false, rot: 0,
          onUpdate(p, pdt) { p.rot += pdt * 6; },
          render(ctx, p) { pie(ctx, p.x, p.y, p.rot, 1.2); },
          onHit(p, o, res, m) {
            if (res !== 'hit') return;
            o.blind = Math.max(o.blind || 0, 2.2); o.blindX = o.x;
            const st = m.as; if (st && st.splats) st.splats.push({ x: 640 + U.rand(-260, 260), y: 330 + U.rand(-120, 120), r: U.rand(110, 160), t: 0, life: 2.6, seed: Math.random() * 6 });
            say(o.x, o.y - 170, 'SPLAT!', '#fbf6ec', 36); Au().play('splat', 1);
          },
          onDie(p, m, why) { if (why === 'ground') { FX.add({ type: 'smoke', x: p.x, y: -10, size: 30, life: 0.3, color: '250,246,236' }); Au().play('splat', 0.5); } },
        });
        Au().play('throw', 0.6);
      }
      if (a.i >= a.n && a.t > 0.25 + a.n * step + 0.2) { B.prop = null; return true; }
      return false;
    },
    cancel(B) { B.prop = null; },
  };
  /** his legs turn into a wheel, and then he isn't there any more: he's on the other side */
  ACT.zip = {
    w: 2, p2w: 2.4, p3w: 2.4,
    start(B, a) { a.st = 'wind'; a.n = B.phase >= 3 ? 2 : 1; B.face(); Au().play('zip', 0.6); },
    update(B, a, dt) {
      if (a.st === 'wind') {
        B.face(); B.pose(Q.run, 20); B.wheel = Math.min(1, a.t / 0.3);
        if (Math.random() < dt * 30) FX.dust(B.x - B.facing * 30, 0, 1, -B.facing);
        if (a.t >= 0.55) {
          a.st = 'go'; a.d = B.facing; a.from = B.x;
          a.to = clamp(B.P.x + a.d * 420, 90, B.W - 90);
          if (Math.abs(a.to - B.x) < 500) a.to = clamp(B.x + a.d * 900, 90, B.W - 90);
          a.body = { x: B.x, y: -70 };
          a.hb = B.hit(a.body, { hw: 50, hh: 70, life: 2, dmg: 15 * DK, kb: [640, -520], kbDir: a.d, launch: true, stun: 0.5, heavy: true });
          B.after.push({ x: B.x, t: 0, J: B.snapJ() });
          Au().play('zip', 1); Au().play('whoosh', 0.8);
        }
        return false;
      }
      if (a.st === 'go') {
        const dx = a.to - B.x, sp = 2600 * dt, x0 = B.x;
        B.x += Math.sign(dx) * Math.min(Math.abs(dx), sp);
        a.body.x = (x0 + B.x) / 2; if (a.hb) a.hb.hw = 50 + Math.abs(B.x - x0) / 2;
        B.pose(Q.run, 30);
        if (Math.random() < dt * 60) FX.dust(B.x - a.d * 40, 0, 1, -a.d);
        if (Math.abs(a.to - B.x) < 2) {
          a.st = 'brake'; a.t0 = a.t; if (a.hb) a.hb.dead = true;
          FX.dust(B.x, 0, 10, a.d); Au().play('creak', 0.6);
        }
        return false;
      }
      // brakes on, skid, and maybe back again
      B.wheel = Math.max(0, B.wheel - dt * 4);
      B.pose(Q.idle, 10);
      if (a.t - a.t0 > 0.3) {
        a.n--;
        if (a.n > 0) { a.st = 'wind'; a.t = 0.25; B.face(); return false; }
        B.wheel = 0;
        return true;
      }
      return false;
    },
    cancel(B, a) { B.wheel = 0; if (a.hb) a.hb.dead = true; },
  };
  /** a portable hole, flung under your feet; he goes down one of his own and comes up out of yours */
  ACT.hole = {
    w: 0, p2w: 2.4, p3w: 2,
    start(B, a) { a.st = 'throw'; B.face(); Au().play('whoosh', 0.6); },
    update(B, a, dt) {
      const P2 = B.P, H = B.holes;
      if (a.st === 'throw') {
        B.pose(a.t < 0.15 ? Q.wind : Q.toss, 30);
        if (a.t >= 0.15 && !a.h) {
          a.h = { x: B.x + B.facing * 60, tx: clamp(P2.x + (P2.vx || 0) * 0.3, 80, B.W - 80), k: 0.3, w: 78, life: 2.4, t: 0, trap: true };
          H.push(a.h); Au().play('throw', 0.7);
        }
        if (a.h) { a.h.x = U.damp(a.h.x, a.h.tx, 9, dt); a.h.k = Math.min(1, a.h.k + dt * 3); }
        if (a.t >= 0.6) { a.st = 'dive'; a.t0 = a.t; a.mine = { x: B.x, tx: B.x, k: 0, w: 70, life: 1.4, t: 0 }; H.push(a.mine); Au().play('slide', 0.8, -1); }
        return false;
      }
      const u = a.t - a.t0;
      if (a.st === 'dive') {
        a.mine.k = Math.min(1, u * 5);
        B.pose(Q.dive, 20);
        if (u > 0.2) B.sink = Math.min(1, (u - 0.2) / 0.25);
        if (u >= 0.5) { a.st = 'under'; a.t0 = a.t; B.hide = true; }
        return false;
      }
      if (a.st === 'under') {
        if (u >= (B.phase >= 3 ? 0.3 : 0.45)) {
          // up out of the hole under you (or where you were)
          a.st = 'up'; a.t0 = a.t;
          B.x = a.h.x; B.hide = false; B.sink = 1; B.face();
          B.hit({ x: B.x, y: -110 }, { hw: 60, hh: 110, life: 0.12, dmg: 16 * DK, kb: [200, -1000], kbDir: B.facing, launch: true, heavy: true, stun: 0.5 });
          Au().play('boing', 1); FX.dust(B.x, 0, 12); say(B.x, -250, 'BOO!', '#ffd45a', 40);
        }
        return false;
      }
      B.sink = Math.max(0, B.sink - dt * 5);
      B.pose(u < 0.3 ? Q.up : Q.idle, 20);
      if (u > 0.35) { a.h.life = Math.min(a.h.life, a.h.t + 0.3); a.mine.life = Math.min(a.mine.life, a.mine.t + 0.2); }
      return u > 0.6;
    },
    cancel(B) { B.hide = false; B.sink = 0; },
  };
  /** "CATCH!": lit dynamite, three or four bundles across the floor. Find the gap */
  ACT.tnt = {
    w: 0, p2w: 2, p3w: 2, far: true,
    start(B, a) { a.n = B.phase >= 3 ? 4 : 3; a.i = 0; say(B.x, -230, 'CATCH!', '#ff8a5a', 36); B.prop = { id: 'tnt', k: 1 }; },
    update(B, a, dt) {
      const P2 = B.P;
      B.face();
      const step = 0.16;
      B.pose(Math.floor(a.t / step) % 2 ? Q.toss : Q.wind, 30);
      if (a.i < a.n && a.t >= 0.2 + a.i * step) {
        const gap = a.n === 4 ? 200 : 230, base = clamp(P2.x, 140 + gap, B.W - 140 - gap);
        const xs = a.n === 4 ? [-1.5, -0.5, 0.5, 1.5] : [-1, 0, 1];
        const tx = clamp(base + xs[a.i] * gap + U.rand(-30, 30), 60, B.W - 60);
        const J = B.f.pup.J;
        B.tnts.push({ x: J.hF.x, y: J.hF.y, tx, t: 0, fl: 0.5, life: 1.55 + a.i * 0.05, vy: -700 });
        a.i++;
        Au().play('throw', 0.5); Au().play('fuse', 0.5);
      }
      if (a.i >= a.n && a.t > 0.2 + a.n * step + 0.15) { B.prop = null; return true; }
      return false;
    },
    cancel(B) { B.prop = null; },
  };
  /** a giant pencil, eraser end down: he rubs the floor out from under you */
  ACT.erase = {
    w: 0, p2w: 1.6, p3w: 2,
    start(B, a) { a.st = 'go'; },
    update(B, a, dt) {
      const P2 = B.P, st = B.m.as;
      if (a.st === 'go') {
        const tx = clamp(P2.x - B.facing * 260, 80, B.W - 80);
        B.face();
        if (Math.abs(B.x - tx) > 40 && a.t < 0.7) { B.walkTo(tx, 560, dt); return false; }
        a.st = 'rub'; a.t0 = a.t;
        a.cx = clamp(P2.x, 220, B.W - 220);
        st.erase = { x0: a.cx - 190, x1: a.cx + 190, k: 0 };
        B.prop = { id: 'eraser', k: 1 };
        Au().play('sand', 0.8);
        return false;
      }
      const u = a.t - a.t0, E = st.erase;
      if (a.st === 'rub') {
        B.pose(Math.floor(a.t * 12) % 2 ? Q.erase : Q.plunge, 30);
        B.eraseAt = { x: a.cx + Math.sin(a.t * 20) * 160, y: -10 };
        if (Math.random() < dt * 40) FX.add({ type: 'smoke', x: B.eraseAt.x, y: -6, vx: U.rand(-80, 80), vy: U.rand(-160, -60), size: 10, life: 0.4, color: '242,160,180' });
        if (E) E.k = clamp((u - 0.35) / 0.25, 0, 1);
        if (u > 0.6) { a.st = 'hold'; a.t0 = a.t; B.prop = null; B.eraseAt = null; say(a.cx, -200, 'ERASED!', '#f2a0b4', 34); }
        return false;
      }
      if (a.st === 'hold') {
        B.pose(Q.laughA, 10);
        if (u > (B.phase >= 3 ? 2.2 : 1.8)) { a.st = 'draw'; a.t0 = a.t; B.prop = { id: 'pencil', k: 1 }; Au().play('sand', 0.5); }
        return false;
      }
      // he draws it back in
      B.pose(Q.erase, 20);
      if (E) E.k = Math.max(0, 1 - u / 0.4);
      if (u > 0.45) { st.erase = null; B.prop = null; return true; }
      return false;
    },
    cancel(B) { B.prop = null; B.eraseAt = null; if (B.m.as) B.m.as.erase = null; },
  };
  /** the fourth wall: he reaches right out of the picture and takes hold of YOUR health bar */
  ACT.grab = {
    w: 0, p2w: 0, p3w: 1.8,
    start(B, a) { a.st = 'reach'; a.dmg0 = B.f.hp; say(B.x, -250, 'MIND IF I...?', '#ffd45a', 32); Au().play('slide', 0.8, 1); },
    update(B, a, dt) {
      const P2 = B.P;
      B.pose(Q.reachUp, 14); B.fx.gpF = a.st === 'reach' ? 'open' : 'fist';
      B.grab = B.grab || { k: 0, hold: 0 };
      const G = B.grab;
      if (a.st === 'reach') {
        G.k = Math.min(1, a.t / 0.45);
        if (G.k >= 1) { a.st = 'hold'; a.t0 = a.t; Au().play('clack', 1); B.m.cam.shake(6); }
        return false;
      }
      const u = a.t - a.t0;
      if (a.st === 'hold') {
        G.hold = u;
        // knock him off it: a few good hits and he lets go
        if (a.dmg0 - B.f.hp >= B.f.maxHp * 0.025) { a.st = 'drop'; a.t0 = a.t; say(B.x, -240, 'OW! OW!', '#ffffff', 36); Au().play('honk', 0.7); return false; }
        if (u >= 1.5) {
          a.st = 'rip'; a.t0 = a.t;
          const chunk = Math.round(P2.maxHp * 0.12);
          if (P2.hp > 1) { P2.hp = Math.max(1, P2.hp - chunk); P2.hpGhost = Math.max(P2.hpGhost, P2.hp); }
          B.m.flash('255,214,90', 0.35); B.m.cam.shake(10);
          say(P2.x, P2.y - 190, '-' + chunk + ' HP', '#ff6a6a', 40);
          Au().play('crunch', 1); Au().play('chomp', 0.8);
          G.bite = 1;
        }
        return false;
      }
      G.k = Math.max(0, G.k - dt * 3);
      if (a.st === 'rip' && u < 0.6) { B.pose(Q.laughA, 10); G.k = Math.max(0.3, G.k); }
      return u > 0.6 && G.k <= 0;
    },
    cancel(B) { if (B.grab) B.grab.k = 0; B.grab = null; },
  };
  /** "THE END?": the picture closes down to a circle round him. Out in the dark, you get hurt */
  ACT.iris = {
    w: 0, p2w: 0, p3w: 1.6,
    start(B, a) { a.st = 'close'; B.prop = { id: 'sign', k: 1 }; Au().play('slide', 1, -1); B.m.as.iris = { x: 640, y: 360, r: 1600 }; a.tick = 0; },
    update(B, a, dt) {
      const P2 = B.P, m = B.m, I = m.as.iris;
      const c = m.cam.toScreen(B.x, B.y - 70);
      if (I) { I.x = c.x; I.y = c.y; }
      const close = 2.4, hold = 1.6;
      if (a.t < close) {
        B.pose(Q.sign, 12);
        if (I) I.r = U.lerp(900, 210, ease(a.t / close));
        // he walks toward you while it closes
        if (a.t > 0.6) { B.face(); B.walkTo(P2.x - B.facing * 150, 160, dt); B.pose(Q.sign, 12); }
      } else if (a.t < close + hold) {
        B.prop = null;
        if (!a.sw) { a.sw = true; B.prop = { id: 'mallet', k: 1 }; a.sm = a.t; }
        const v = a.t - a.sm;
        B.face();
        B.pose(v < 0.5 ? Q.up : Q.slam, v < 0.5 ? 12 : 40);
        if (v < 0.5) a.mark = { x: clamp(B.x + B.facing * 150, 60, B.W - 60), k: v / 0.5, wide: true };
        if (v >= 0.56 && !a.hit) {
          a.hit = true; const x = a.mark.x; a.mark = null;
          B.hit({ x, y: -70 }, { hw: 105, hh: 85, life: 0.08, dmg: 20 * DK, kb: [380, -300], kbDir: B.facing, stun: 0.6, heavy: true, flat: true });
          B.m.cam.shake(16); FX.dust(x, 0, 18); Au().play('bonk', 1); Au().play('boom', 0.6);
        }
      } else {
        B.prop = null;
        B.pose(Q.bow, 10);
        if (I) I.r = U.lerp(210, 1600, ease((a.t - close - hold) / 0.6));
        if (a.t > close + hold + 0.6) { m.as.iris = null; return true; }
      }
      // out in the dark: it hurts
      if (I && a.t > 0.4) {
        const ps = m.cam.toScreen(P2.x, P2.y - 60);
        const out = Math.hypot(ps.x - I.x, ps.y - I.y) > I.r;
        a.tick -= dt;
        if (out && a.tick <= 0 && P2.hp > 1 && P2.state !== 'ko') {
          a.tick = 0.3;
          P2.hp = Math.max(1, P2.hp - 3 * DK); P2.pup.flash = 0.06;
          FX.text(P2.x, P2.y - 150, 'OFF-SCREEN!', '#ff6a6a', 22);
          Au().play('tick', 0.6);
        }
      }
      return false;
    },
    cancel(B) { B.prop = null; if (B.m.as) B.m.as.iris = null; },
  };

  // =====================================================================
  // CARTOON HIMSELF
  // =====================================================================
  class Owner {
    constructor(f, m) {
      this.f = f; this.m = m; this.W = m.arena.width;
      this.P = m.opp(f);
      this.t = 0;
      this.x = this.W / 2 + 260; this.y = 0; this.vy = 0; this.facing = -1;
      this.act = null; this.last = null; this.wait = 0.9;
      this.phase = 1; this.encore = false; this.trans = 0; this.inv = 0;
      this.recent = []; this.stagT = 0; this.stagCd = 6; this.weakT = 0;
      this.dying = 0; this.fake = 0; this.revived = false;
      this.prop = null; this.wheel = 0; this.hide = false; this.sink = 0; this.after = [];
      this.holes = []; this.tnts = [];
      this.flatT = 0; this.sootT = 0; this.panCd = 4; this.panT = 0;
      this.ref = { flash: 0 };
      this.fx = f.pup.fx;
      this.scale = SZ;
      f.pup.scale = SZ; f.size = SZ;
      f.pup.glow = 0;
      this.layers = [new Layer(this, 'back'), new Layer(this, 'front')];
      for (const L2 of this.layers) m.addEnt(L2);
      this.sync(0);
    }
    // ---- helpers ----
    face() { this.facing = U.sign(this.P.x - this.x) || this.facing; }
    pose(p, k) { this.f.pup.set(p, k); }
    walkTo(x, sp, dt) {
      const dx = x - this.x;
      if (Math.abs(dx) < 8) return true;
      this.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt);
      this.x = clamp(this.x, 70, this.W - 70);
      SL.walkPose(TMP, this.t * 9 * (sp / 400));
      this.pose(TMP, 16);
      return false;
    }
    cross(a, t) { return a.pt < t && a.t >= t; }
    hit(at, o) { return this.m.addHitbox(Object.assign({ owner: this.f, attach: at, flip: false, ox: 0, oy: 0, element: 'owner', clash: false }, o)); }
    snapJ() { const J = this.f.pup.J, o = { s: J.s }; for (const k of ['head', 'neck', 'hip', 'sh', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) o[k] = { x: J[k].x, y: J[k].y }; return o; }
    get sp() { return this.encore ? 1.45 : this.phase === 3 ? 1.3 : this.phase === 2 ? 1.15 : 1; }
    /** the parts you can hit: the head (weak spot, a long way up), the body, the legs */
    hurts() {
      const f = this.f;
      if (f.state === 'ko' || this.hide || this.fake > 0 || (f.kv && f.kv.hide)) return [];
      const J = f.pup.J, s = J.s;
      const fx = (J.fF.x + J.fB.x) / 2, fy = Math.max(J.fF.y, J.fB.y);
      return [
        { x: J.head.x, y: J.head.y, hw: 16 * s, hh: 16 * s, k: 1.5, ref: this.ref, weak: true },
        { x: (J.neck.x + J.hip.x) / 2, y: (J.neck.y + J.hip.y) / 2, hw: 18 * s, hh: Math.abs(J.neck.y - J.hip.y) / 2 + 6 * s, k: 1, ref: this.ref },
        { x: (J.hip.x + fx) / 2, y: (J.hip.y + fy) / 2, hw: 18 * s, hh: Math.abs(fy - J.hip.y) / 2 + 2 * s, k: 0.85, ref: this.ref },
      ];
    }
    mainHurt() {
      const L2 = this.hurts();
      if (!L2.length) return { x: this.x, y: this.y - 140, hw: 1, hh: 1, k: 1, ref: this.ref };
      if (this.stagT > 0) return L2[0];
      const P2 = this.P;
      return L2.slice().sort((a, b) => Math.hypot(a.x - P2.x, a.y - P2.y + 60) - Math.hypot(b.x - P2.x, b.y - P2.y + 60))[0];
    }
    sync(dt) {
      const f = this.f;
      f.x = this.x; f.y = this.y; f.facing = this.facing;
      f.onGround = this.y >= -1; f.vx = f.vy = 0;
      f.pup.scale = this.scale;
      f.pup.place(this.x, this.y + this.sink * 160 * this.scale, this.facing, this.y >= -1);
      if (dt) f.pup.update(dt);
    }
    cancel() {
      if (this.act && ACT[this.act.id].cancel) ACT[this.act.id].cancel(this, this.act);
      this.act = null;
      for (const h of this.m.hitboxes) if (h.owner === this.f) h.dead = true;
      this.prop = null; this.wheel = 0; this.hide = false; this.sink = 0; this.eraseAt = null;
      this.tnts.length = 0; this.holes = this.holes.filter((h) => !h.trap);
      if (this.grab) this.grab = null;
      if (this.m.as) { this.m.as.iris = null; }
    }
    // ---- getting hit ----
    takeHit(h, src, px, py) {
      if (this.fake > 0 || this.trans > 0) return null;
      // the frying pan: if he's free and you swing at him up close, sometimes it's there
      if (!this.act && this.stagT <= 0 && this.panCd <= 0 && src === this.P && h.kind !== 'proj' && !h.unblockable && this.m.phase === 'fight' && Math.random() < (this.phase >= 2 ? 0.4 : 0.25)) {
        this.panCd = this.phase >= 3 ? 3.2 : this.phase >= 2 ? 4 : 5.5;
        this.panT = 0.55; this.face();
        FX.text(this.x, -210, 'CLANG!', '#ffffff', 40); Au().play('clang', 1);
        FX.hitSpark(px, py, 1, '255,255,255', 1.6);
        this.m.hitstop = Math.max(this.m.hitstop, 0.08);
        src.vx = (U.sign(src.x - this.x) || 1) * 380;
        return 'block';
      }
      const r = KIT.hitBoss(this, h, src, px, py);
      if (r === 'ko' && !this.revived) { this.f.setState('idle', true); this.f.hp = 1; this.startFake(); return 'hit'; }
      return r;
    }
    releaseTS(src) { KIT.releaseBoss(this, src); }
    stagger() {
      this.stagT = 2.8;
      FX.text(this.x, -220, 'DIZZY!', '#ffffff', 48);
      this.m.cam.shake(12); Au().play('slide', 0.8, -1); Au().play('boing', 0.6);
    }
    get weakFx() { const J = this.f.pup.J; return { x: J.head.x, y: J.head.y }; }
    /** cartoons don't stay down: down he goes, a banner says you've won, and he tears it in half */
    startFake() {
      this.cancel();
      this.revived = true; this.fake = 0.001; this.inv = 99;
      this.m.as.fakeWin = null;
      Au().play('ko', 0.7); this.m.flash('255,255,255', 0.6); this.m.cam.shake(18);
    }
    canRevive() { return !this.revived; }
    // ---- per frame ----
    update(dt) {
      const f = this.f, m = this.m;
      this.P = m.opp(f);
      this.t += dt;
      f.pst = f.st; f.st += dt;
      f.passThrough = true;
      this.inv = Math.max(0, this.inv - dt);
      this.stagCd -= dt; this.weakT -= dt; this.panCd -= dt; this.panT = Math.max(0, this.panT - dt);
      this.ref.flash = Math.max(0, this.ref.flash - dt);
      if (this.ref.flash > 0) f.pup.flash = 0.05;
      if (m.as) {
        m.as.angry = U.damp(m.as.angry || 0, this.phase >= 2 || this.encore ? 1 : 0, 2, dt);
        m.as.mono = U.damp(m.as.mono || 0, this.phase >= 3 && f.state !== 'ko' ? (this.encore ? 0.55 : 1) : 0, 1.5, dt);
      }
      // back to full size after someone's ultimate shrank him
      this.scale = U.damp(this.scale, SZ, 3, dt);
      // after an ultimate threw him into the air, he comes back down
      if (this.y < 0 && m.phase === 'fight' && !(this.act && this.act.air)) { this.vy += 2600 * dt; this.y = Math.min(0, this.y + this.vy * dt); if (this.y >= 0) { this.vy = 0; FX.dust(this.x, 0, 10); Au().play('land', 1); } }
      this.x = clamp(this.x, 60, this.W - 60);
      this.updateHazards(dt);
      this.updateFoe(dt);
      for (const A of this.after) A.t += dt;
      this.after = this.after.filter((A) => A.t < 0.6);
      if (f.state === 'ko') this.updateDeath(dt);
      else if (m.phase === 'intro') this.updateIntro(dt);
      else if (m.phase === 'ult') { this.updateHeld(dt); return; }
      else if (m.phase !== 'fight') this.updateGloat(dt);
      else {
        if (f.state !== 'idle') { f.state = 'idle'; f.stun = 0; f.frozen = 0; }
        f.blind = 0; f.floatT = 0; f.crushT = 0; f.sealed = 0; f.kv = null;
        this.updateFight(dt);
      }
      this.updateLook(dt);
      this.sync(dt);
    }
    visual(dt) {
      if (this.m.phase === 'ult') { this.updateHeld(dt); return; }
      this.f.pup.update(dt);
    }
    /** someone's ultimate has him: he shrinks down to something it can hold (cartoons do that) */
    updateHeld(dt) {
      const f = this.f;
      this.t += dt;
      if (this.act) this.cancel();
      this.scale = U.damp(this.scale, SZ, 6, dt);
      this.x = f.x; this.y = Math.min(0, f.y); this.facing = f.facing;
      this.fx.eyeMode = 'dizzy';
      f.pup.scale = this.scale;
      f.pup.place(f.x, f.y, f.facing, f.y >= -1);
      f.pup.update(dt);
      this.wait = 0.9;
    }
    updateLook(dt) {
      const fx = this.fx, P2 = this.P, J = this.f.pup.J;
      fx.ex = U.damp(fx.ex || 0, clamp((P2.x - J.head.x) * this.facing / 300, -1, 1), 8, dt);
      fx.ey = U.damp(fx.ey || 0, clamp((J.head.y - (P2.y - 60)) / 300, -1, 1), 8, dt);
      if (this.stagT > 0) fx.eyeMode = 'dizzy';
      else if (this.f.state === 'ko' || this.fake > 0 && this.fake < 1.9) fx.eyeMode = 'x';
      else if (this.phase >= 3 || this.encore) fx.eyeMode = 'mad';
      else fx.eyeMode = '';
      if (!this.act || !this.act.keepGlove) { fx.gpF = this.prop ? 'fist' : 'open'; fx.gpB = this.prop ? 'fist' : 'open'; }
    }
    /** what he's done to you: flattened like a pancake, or covered in soot */
    updateFoe(dt) {
      const P2 = this.P;
      if (this.flatT > 0) {
        this.flatT -= dt;
        const k = this.flatT > 0.3 ? 1 : this.flatT / 0.3;
        if (!P2.kv || P2.kv.own === 'owner') P2.kv = { own: 'owner', sx: 1 + 0.6 * k, sy: 1 - 0.7 * k, cx: P2.x, cy: P2.y };
        if (this.flatT <= 0 && P2.kv && P2.kv.own === 'owner') P2.kv = null;
      }
      if (this.sootT > 0) {
        this.sootT -= dt;
        if (!P2.kv || P2.kv.own === 'owner') P2.kv = Object.assign(P2.kv || { own: 'owner' }, { sil: '#1c1b1f', silA: Math.min(0.85, this.sootT) });
        if (this.sootT <= 0 && P2.kv && P2.kv.own === 'owner' && this.flatT <= 0) P2.kv = null;
        if (Math.random() < dt * 8) FX.add({ type: 'smoke', x: P2.x + U.rand(-10, 10), y: P2.y - U.rand(40, 110), vy: -40, size: 12, life: 0.5, color: '60,60,60' });
      }
      if (P2.state === 'ko') { if (P2.kv && P2.kv.own === 'owner') P2.kv = null; this.flatT = this.sootT = 0; }
      // a hitbox of his with flat: true squashes you when it lands
      const st = this.m.as;
      // falling through the floor: a hole that's open under your feet, or the stretch he rubbed out
      if (P2.onGround && P2.state !== 'ko' && P2.hp > 0 && this.m.phase === 'fight' && !P2.fellT) {
        let fall = null;
        for (const h of this.holes) if (h.trap && h.k > 0.8 && Math.abs(P2.x - h.x) < h.w * 0.75) fall = { x: h.x, w: h.w };
        const E = st && st.erase;
        if (E && E.k > 0.9 && P2.x > E.x0 + 10 && P2.x < E.x1 - 10) fall = { x: (E.x0 + E.x1) / 2, w: (E.x1 - E.x0) / 2 + 60 };
        if (fall) this.drop(P2, fall);
      }
      if (P2.fellT) {
        P2.fellT -= dt;
        if (P2.fellT <= 0) {
          P2.fellT = 0;
          if (P2.kv && P2.kv.own === 'fell') P2.kv = null;
          P2.y = -1100; P2.vy = 300; P2.onGround = false;
          FX.text(P2.x, -560, 'LOOK OUT BELOW!', '#ffd45a', 26);
          Au().play('slide', 0.8, -1);
        } else { P2.y = 0; P2.vx = 0; P2.vy = 0; }
      }
    }
    /** you fall down a hole: out of the bottom of the picture, back in at the top */
    drop(P2, fall) {
      P2.takeHit({ dmg: 14 * DK, kb: [0, 0], stun: 0.3, unblockable: true, element: 'owner', x: P2.x }, this.f, P2.x, P2.y - 40);
      const side = P2.x < fall.x ? -1 : 1;
      const lx = clamp(fall.x + side * (fall.w + 40), 60, this.W - 60);
      P2.launch(0, 0, 0);
      P2.x = lx; P2.fellT = 0.55; P2.kv = { own: 'fell', hide: true };
      FX.text(fall.x, -120, 'FELL THROUGH!', '#ffffff', 30);
      Au().play('slide', 1, -1); Au().play('whoosh', 0.6);
    }
    updateHazards(dt) {
      const m = this.m;
      for (const h of this.holes) { h.t += dt; if (h.t > h.life) h.k = Math.max(0, h.k - dt * 5); }
      this.holes = this.holes.filter((h) => h.t <= h.life || h.k > 0);
      for (const d of this.tnts) {
        d.t += dt;
        if (!d.landed) {
          d.x = U.damp(d.x, d.tx, 5, dt); d.vy += 2200 * dt; d.y += d.vy * dt;
          if (d.y >= 0) { d.y = 0; d.landed = true; Au().play('land', 0.4); }
        }
        d.fuse = Math.max(0, 1 - d.t / d.life);
        if (d.t >= d.life && !d.boom) {
          d.boom = true;
          this.hit({ x: d.x, y: -70 }, { hw: 115, hh: 110, life: 0.1, dmg: 20 * DK, kb: [420, -820], kbDir: U.sign(this.P.x - d.x) || 1, launch: true, heavy: true, soot: true, unblockable: true });
          FX.ring(d.x, -60, { r0: 20, r1: 180, life: 0.35, color: '255,170,60', w: 10 });
          for (let i = 0; i < 10; i++) FX.add({ type: 'fire', x: d.x + U.rand(-60, 60), y: -U.rand(10, 120), vx: U.rand(-200, 200), vy: U.rand(-300, -60), size: U.rand(20, 36), life: 0.5 });
          FX.add({ type: 'smoke', x: d.x, y: -80, size: 110, life: 0.8, color: '70,60,60' });
          say(d.x, -230, 'KABOOM!', '#ffb13d', 40);
          m.cam.shake(14); Au().play('boom', 1);
        }
      }
      this.tnts = this.tnts.filter((d) => !d.boom);
    }
    updateIntro(dt) {
      const m = this.m, pt = m.pt;
      this.x = this.W / 2 + 260; this.facing = -1;
      if (pt < 0.9) { this.hide = true; this.sink = 1; this.holes.length = 0; if (pt > 0.3) this.holes.push({ x: this.x, tx: this.x, k: Math.min(1, (pt - 0.3) * 3), w: 90, life: 2, t: 0 }); }
      else {
        this.hide = false;
        this.sink = Math.max(0, 1 - (pt - 0.9) * 5);
        if (pt - dt < 0.9) { Au().play('boing', 1); FX.dust(this.x, 0, 12); say(this.x, -260, 'TA-DA!', '#ffd45a', 50); }
        this.pose(pt < 1.9 ? Q.tada : pt < 2.5 ? Q.bow : Q.idle, 12);
        if (pt > 1.9 && pt - dt <= 1.9) Au().play('honkhonk', 0.7);
        for (const h of this.holes) h.life = Math.min(h.life, h.t + 0.2);
      }
    }
    updateFight(dt) {
      const m = this.m, P2 = this.P;
      // his acts: the second at 60%, the last at 25%
      if (!this.revived) {
        if (this.phase === 1 && this.f.hp <= this.f.maxHp * 0.6) this.nextAct(2);
        else if (this.phase === 2 && this.f.hp <= this.f.maxHp * 0.25) this.nextAct(3);
      }
      if (this.fake > 0) { this.updateFake(dt); return; }
      if (this.trans > 0) { this.updateTrans(dt); return; }
      // dizzy: he sits down with birds round his head, and his head is in reach
      if (this.stagT > 0) {
        this.stagT -= dt;
        this.pose(PO.sit, 10);
        this.fx.aSw = Math.sin(this.t * 6) * 3;
        if (this.stagT <= 0) { this.wait = 0.4; Au().play('boing', 0.6); }
        return;
      }
      if (this.panT > 0) { this.pose(this.panT > 0.3 ? Q.pan : Q.panHit, 30); this.prop = { id: 'pan', k: 1 }; if (this.panT - dt <= 0.3 && this.panT > 0.3 - dt) this.panHit(); if (this.panT <= dt) this.prop = null; return; }
      const sp = this.sp;
      if (this.act) {
        const a = this.act;
        a.pt = a.t; a.t += dt * sp;
        let done = false;
        try { done = ACT[a.id].update(this, a, dt * sp); } catch (err) { done = true; this.err = err; }
        if (done) {
          if (ACT[a.id].cancel) ACT[a.id].cancel(this, a);
          this.act = null;
          this.wait = this.encore ? U.rand(0.2, 0.45) : this.phase === 3 ? U.rand(0.3, 0.6) : this.phase === 2 ? U.rand(0.45, 0.8) : U.rand(0.8, 1.25);
        }
      } else if (P2.hp > 0) {
        this.wait -= dt;
        // between acts: keep a stage distance, bouncing
        const want = 330, d = P2.x - this.x;
        this.face();
        if (Math.abs(d) < want - 80 || Math.abs(d) > want + 220) this.walkTo(clamp(P2.x - Math.sign(d || 1) * want, 90, this.W - 90), 300, dt);
        else this.pose(Math.floor(this.t * 3) % 2 ? Q.idle : Q.idle2, 6);
        if (this.wait <= 0) this.pick();
      }
    }
    panHit() {
      const P2 = this.P;
      if (Math.abs(P2.x - this.x) < 170) {
        this.hit({ x: this.x + this.facing * 80, y: -70 }, { hw: 70, hh: 70, life: 0.08, dmg: 8 * DK, kb: [420, -300], kbDir: this.facing, daze: 0.7, heavy: true });
        Au().play('bonk', 1);
      }
    }
    nextAct(n) {
      this.cancel();
      this.phase = n; this.trans = n === 2 ? 1.8 : 2.2; this.inv = this.trans;
      this.holes.length = 0; this.tnts.length = 0;
      const m = this.m;
      m.flash(n === 2 ? '255,120,110' : '255,255,255', 0.5); m.cam.shake(16);
      if (n === 2) m.announce('INTERMISSION\'S OVER', { size: 74, life: 1.8, grad: [[0, '#ffffff'], [1, '#ff6a5a']] });
      else m.announce('THE FINAL ACT', { size: 90, life: 2.0, grad: [[0, '#ffffff'], [1, '#ffd45a']] });
      Au().play('ultStart', 1); Au().play('cheer', 0.8);
      if (m.as) m.as.hype = 1;
    }
    updateTrans(dt) {
      this.trans -= dt;
      // he pulls a lever out of nowhere and the lights change
      this.face();
      this.prop = { id: 'lever', k: 1 };
      this.pose(this.trans > 0.9 ? Q.lever : Q.lever2, 10);
      if (this.trans < 0.9 && this.trans + dt >= 0.9) { Au().play('clack', 1); Au().play('boom', 0.6); this.m.cam.shake(10); }
      if (this.trans <= 0) { this.prop = null; this.wait = 0.4; }
    }
    updateFake(dt) {
      const m = this.m, st = m.as;
      const pf = this.fake; this.fake += dt;
      const T = this.fake;
      this.inv = 99;
      if (T < 1.0) { this.pose(T < 0.35 ? PO.hurt : PO.down, T < 0.35 ? 20 : 8); if (pf < 0.35 && T >= 0.35) { Au().play('land', 1); FX.dust(this.x, 0, 16); m.cam.shake(8); } }
      else if (T < 2.3) {
        this.pose(PO.down, 8);
        if (pf < 1.0 && T >= 1.0) { st.fakeWin = { t: 0 }; Au().play('cheer', 1); Au().play('applause', 0.8); if (st) st.hype = 1; }
      } else if (T < 3.2) {
        // he sits up, reaches into the picture, and tears it in half
        this.pose(T < 2.7 ? PO.getup : Q.reachUp, 14); this.fx.gpF = 'claw';
        if (pf < 2.7 && T >= 2.7) { if (st.fakeWin) st.fakeWin.torn = st.fakeWin.t; Au().play('slice', 1); Au().play('crunch', 0.8); say(this.x, -250, 'NOT SO FAST!', '#ffd45a', 44); }
      } else if (T < 4.2) {
        this.pose(Q.tada, 12);
        const k = Math.min(1, (T - 3.2) / 0.8);
        this.f.hp = Math.max(1, Math.round(this.f.maxHp * 0.3 * k)); this.f.hpGhost = this.f.hp;
        if (pf < 3.2 && T >= 3.2) {
          this.encore = true; if (st) st.hype = 1;
          m.announce('ENCORE!', { size: 120, life: 2.0, grad: [[0, '#ffffff'], [0.5, '#ffd45a'], [1, '#ff8a3d']] });
          Au().play('ultStart', 1); Au().play('boing', 1); Au().play('cheer', 1);
          m.flash('255,214,90', 0.5);
        }
      } else {
        this.fake = 0; this.inv = 0.3; st.fakeWin = null; this.wait = 0.3;
        this.f.hp = Math.round(this.f.maxHp * 0.3); this.f.hpGhost = this.f.hp;
        this.phase = 3; this.stagCd = 4;
      }
    }
    /** start a given move now (testing) */
    force(id) { this.cancel(); this.last = id; this.act = { id, t: 0, pt: 0 }; if (ACT[id].start) ACT[id].start(this, this.act); }
    pick() {
      const ph = this.phase, d = Math.abs(this.P.x - this.x);
      const opts = Object.keys(ACT).map((id) => {
        const A = ACT[id];
        let w = ph === 1 ? A.w : ph === 2 ? A.p2w : A.p3w;
        if (id === this.last) w *= 0.2;
        if (A.near && d > 600) w *= 0.6;
        if (A.far && d < 200) w *= 0.6;
        if (id === 'grab' && this.P.hp < this.P.maxHp * 0.15) w *= 0.3;
        return { id, w };
      }).filter((o) => o.w > 0);
      let r = Math.random() * opts.reduce((s, o) => s + o.w, 0), id = opts[0].id;
      for (const o of opts) { r -= o.w; if (r <= 0) { id = o.id; break; } }
      this.last = id;
      const a = (this.act = { id, t: 0, pt: 0 });
      if (ACT[id].start) ACT[id].start(this, a);
    }
    updateGloat(dt) {
      if (this.m.winner !== this.f) return;
      this.pose(Math.floor(this.t * 6) % 2 ? Q.laughA : Q.laughB, 20);
      if (Math.floor(this.t * 1.2) !== Math.floor((this.t - dt) * 1.2)) Au().play('honkhonk', 0.5);
      this.prop = null;
    }
    updateDeath(dt) {
      const prev = this.dying;
      this.dying += dt;
      const T = this.dying;
      this.act = null; this.prop = null;
      if (this.m.as) this.m.as.iris = null;
      if (T < 0.9) {
        // he spins like a top
        this.facing = Math.floor(T * 14) % 2 ? 1 : -1;
        this.pose(PO.hurt, 20);
        if (Math.floor(T * 8) !== Math.floor(prev * 8)) Au().play('whoosh', 0.4);
      } else if (T < 2.3) {
        this.pose(PO.down, 8);
        if (prev < 0.9 && T >= 0.9) { Au().play('land', 1); FX.dust(this.x, 0, 18); this.m.cam.shake(10); }
        if (prev < 1.3 && T >= 1.3) Au().play('slide', 0.8, -1);
      } else if (!this.popped) {
        this.popped = true;
        FX.add({ type: 'smoke', x: this.x, y: -60, size: 160, life: 0.9, color: '255,240,200' });
        for (let i = 0; i < 14; i++) FX.add({ type: 'star', x: this.x + U.rand(-120, 120), y: -U.rand(20, 200), vx: U.rand(-300, 300), vy: U.rand(-500, -100), drag: 2, life: 0.8, size: 16, color: Y_RGB, rot: Math.random() * 6, add: false });
        this.m.flash('255,255,255', 0.8); this.m.cam.shake(20);
        FX.text(this.x, -240, 'CARTOON FALLS', '#ffffff', 50);
        Au().play('pop', 1); Au().play('boom', 1);
      }
    }
    // ---- drawing ----
    /** floor-level things (under the fighters): holes, shadows, the tells */
    drawFloor(ctx) {
      for (const h of this.holes) hole(ctx, h.x, h.w, h.k);
      const a = this.act;
      if (a && ACT[a.id].floor) ACT[a.id].floor(ctx, this, a);
      if (a && a.mark) {
        const mk = a.mark, w = mk.wide ? 130 : 80;
        ctx.strokeStyle = 'rgba(255,80,80,' + (0.35 + 0.5 * Math.abs(Math.sin(this.t * 14))) + ')'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(mk.x, 2, w * (0.5 + 0.5 * mk.k), 12, 0, 0, TAU); ctx.stroke();
      }
      for (const d of this.tnts) {
        ctx.strokeStyle = 'rgba(255,140,60,' + (0.2 + 0.4 * Math.abs(Math.sin(this.t * (10 + (1 - d.fuse) * 20)))) + ')'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(d.x, 2, 115, 13, 0, 0, TAU); ctx.stroke();
      }
    }
    draw(ctx) {
      const f = this.f;
      if (f.kv && f.kv.hide) return;
      // afterimages where he zipped off from
      for (const A of this.after) {
        const J = A.J, al = 1 - A.t / 0.6;
        ctx.save(); ctx.globalAlpha = al * 0.6; ctx.strokeStyle = YEL; ctx.lineWidth = 5 * J.s; ctx.lineCap = 'round'; ctx.setLineDash([10, 10]);
        ctx.beginPath(); ctx.moveTo(J.neck.x, J.neck.y); ctx.lineTo(J.hip.x, J.hip.y); ctx.moveTo(J.hip.x, J.hip.y); ctx.lineTo(J.fF.x, J.fF.y); ctx.moveTo(J.hip.x, J.hip.y); ctx.lineTo(J.fB.x, J.fB.y); ctx.stroke();
        ctx.beginPath(); ctx.arc(J.head.x, J.head.y, 10.5 * J.s, 0, TAU); ctx.stroke();
        ctx.restore();
      }
      if (this.popped) {
        // all that's left is the bow tie
        ctx.save(); ctx.translate(this.x, -10);
        ctx.fillStyle = BOW; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sd * 26, -12); ctx.lineTo(sd * 26, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
        return;
      }
      if (this.hide) return;
      const J = f.pup.J;
      // sinking into a hole: only what's above the floor shows
      ctx.save();
      if (this.sink > 0) { ctx.beginPath(); ctx.rect(-5000, -5000, 10000, 5002); ctx.clip(); }
      // legs as a wheel while he zips
      if (this.wheel > 0.05) {
        const cx = J.hip.x, cy = (J.hip.y + Math.max(J.fF.y, J.fB.y)) / 2 + 6, r = 26 * J.s;
        ctx.save(); ctx.globalAlpha = this.wheel;
        ctx.strokeStyle = 'rgba(242,201,74,0.7)'; ctx.lineWidth = 7;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, r - i * 8, this.t * 30 + i, this.t * 30 + i + 4.5); ctx.stroke(); }
        ctx.restore();
      }
      f.pup.draw(ctx, { alpha: 1 });
      // what he's holding
      const p = this.prop, dir = this.facing;
      if (p) {
        const h = J.hF, ang = Math.atan2(J.hF.y - J.sh.y, J.hF.x - J.sh.x) + Math.PI / 2;
        const k = 0.75 * this.scale;
        if (p.id === 'mallet') mallet(ctx, h.x, h.y, ang, (p.k === undefined ? 1 : p.k) * 1.05 * k, false);
        else if (p.id === 'pies') { for (let i = 0; i < 3; i++) pie(ctx, h.x, h.y - 10 - i * 18, 0, 1.2 * k); }
        else if (p.id === 'tnt') tnt(ctx, h.x, h.y + 10, 0.6, this.t);
        else if (p.id === 'pan') pan(ctx, h.x, h.y, ang - Math.PI / 2 * dir * 0.2, 1.2 * k);
        else if (p.id === 'eraser') eraser(ctx, this.eraseAt ? this.eraseAt.x : h.x, this.eraseAt ? this.eraseAt.y + 30 : h.y + 120, Math.PI, 1.3 * k);
        else if (p.id === 'pencil') { ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(Math.PI); eraser(ctx, 0, -120, 0, 1.2 * k); ctx.fillStyle = '#f4d6a0'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -210); ctx.lineTo(14, -210); ctx.lineTo(0, -250); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
        else if (p.id === 'sign') sign(ctx, (J.hF.x + J.hB.x) / 2, Math.min(J.hF.y, J.hB.y) - 60, 'THE END?', 0.8 * k);
        else if (p.id === 'lever') {
          const bx = this.x + dir * 90;
          ctx.save(); ctx.fillStyle = '#5a5f6e'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(bx - 40, -70, 80, 70); ctx.strokeRect(bx - 40, -70, 80, 70);
          ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(bx, -60); ctx.lineTo(h.x, h.y); ctx.stroke();
          ctx.lineWidth = 5; ctx.strokeStyle = '#c9ccd6'; ctx.beginPath(); ctx.moveTo(bx, -60); ctx.lineTo(h.x, h.y); ctx.stroke();
          ctx.fillStyle = '#e0383a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(h.x, h.y, 14, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
        }
      }
      ctx.restore();
      const a = this.act;
      if (a && ACT[a.id].draw) ACT[a.id].draw(ctx, this, a);
      // dizzy: birds round his head
      if (this.stagT > 0) for (let i = 0; i < 3; i++) { const an = this.t * 4 + (i * TAU) / 3; bird(ctx, J.head.x + Math.cos(an) * 30, J.head.y - 22 + Math.sin(an) * 7, this.t, i); }
      // the white flag, when he's really done for
      if (f.state === 'ko' && this.dying > 1.2 && !this.popped) flag(ctx, J.hF.x, J.hF.y, this.t);
    }
    /** over the HUD: his arm, reaching out of the picture for your health bar */
    drawGrab(ctx) {
      const G = this.grab;
      if (!G || G.k <= 0.01) return;
      const m = this.m, J = this.f.pup.J, P2 = this.P;
      const sh = m.cam.toScreen(J.sh.x, J.sh.y);
      const fr = clamp(P2.hp / P2.maxHp, 0, 1);
      const tx = 116 + 460 * fr, ty = 43;
      const x = U.lerp(sh.x, tx, G.k), y = U.lerp(sh.y, ty, G.k);
      ctx.save(); ctx.lineCap = 'round';
      const cx = (sh.x + x) / 2 + 60, cy = Math.min(sh.y, y) + 60;
      for (const [w, c] of [[16, INK], [10, YEL]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.quadraticCurveTo(cx, cy, x, y); ctx.stroke(); }
      if (ART) ART.drawGlove(ctx, { side: 1, x, y, rot: Math.atan2(y - cy, x - cx) + Math.PI / 2, pose: G.k >= 1 && !G.bite ? 'fist' : 'open', sc: 0.42, shake: G.hold > 1 ? 3 : 0 }, false);
      ctx.restore();
    }
  }
  /** draws the floor-level layer (behind the fighters) or the front layer of his things */
  class Layer {
    constructor(B, layer) { this.kind = 'fx'; this.layer = layer; this.B = B; this.dead = false; }
    update() {}
    draw(ctx) {
      const B = this.B;
      if (this.layer === 'back') { B.drawFloor(ctx); return; }
      for (const d of B.tnts) tnt(ctx, d.x, d.y, d.fuse, B.t);
    }
  }

  // a hit of his with flat: or soot: does its gag on you when it lands
  const hb0 = SL.Fighter && SL.Fighter.prototype.takeHit;
  if (hb0 && !SL.Fighter.prototype._ownerGag) {
    SL.Fighter.prototype._ownerGag = true;
    SL.Fighter.prototype.takeHit = function (h, src, px, py) {
      const r = hb0.call(this, h, src, px, py);
      if (r === 'hit' && h && src && src.B instanceof Owner) {
        if (h.flat) { src.B.flatT = 1.1; FX.text(this.x, this.y - 140, 'FLAT!', '#ffffff', 30); Au().play('boing', 0.7); }
        if (h.soot) { src.B.sootT = 1.8; }
      }
      return r;
    };
  }

  // =====================================================================
  // CARTOON as a "fighter" the match can hold
  // =====================================================================
  const OWNER_DEF = Object.assign({}, KIT.tmpl, {
    id: 'owner', name: 'CARTOON', title: 'The Owner', kanji: '主', element: 'owner', elementRGB: Y_RGB,
    colors: { main: '#f2c94a', light: '#fff4cf', dark: '#6a4a10' },
    style: { color: YEL, colorBack: YEL_B, glowRGB: Y_RGB, width: 5, hollow: 3.4, outline: 2.8 },
    stats: { hp: HP, speed: 0, jump: 0 },
    abilities: [], parry: null, ambient: null, onHurt: null, onDealHit: null, altHurt: null, unlock: null,
    intro: null, victory: null, fly: null, scarf: null, blade: null,
    decor: { back, mid, hair: eyes, front },
    poses: { idle: Q.idle },
    bio: 'Somebody had to build the stage, hang the moon, and fill the seats. He owns the tournament, every fighter in it is on his poster, and he has never once lost on his own stage. Cartoons don\'t.',
  });
  OWNER_DEF.boss = {
    ultK: 2.0,
    install(f, m) {
      const B = new Owner(f, m);
      KIT.installBoss(f, m, B);
      const kl = f.koLaunch;
      f.koLaunch = function (vx, vy) { if (B.canRevive()) { this.setState('idle', true); this.hp = 1; B.startFake(); return; } kl.call(this, vx, vy); };
    },
    camera(f, m, dt) { m.cam.follow(m.arena.width / 2, -258, 0.78, 4, dt); },
    drawBar(ctx, f, m) {
      const B = f.B;
      KIT.drawBossBar(ctx, f, {
        color: B && B.encore ? '#ff8a3d' : B && B.phase >= 2 ? '#e23b3b' : '#e2b02e', angry: B && B.phase >= 2,
        sub: !B ? 'BOSS' : B.encore ? 'ENCORE · HE GOT BACK UP' : B.phase === 3 ? 'THE FINAL ACT · HIT THE HEAD' : B.phase === 2 ? 'SECOND ACT · HIT THE HEAD' : 'THE FINAL BOSS · HIS HEAD IS THE WEAK SPOT',
        portrait(ctx, x, y) {
          ctx.fillStyle = '#241a4e'; ctx.fillRect(x - 50, y - 50, 100, 100);
          ctx.strokeStyle = YEL; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y + 6, 26, 0, TAU); ctx.stroke();
          ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 4, y - 20); ctx.quadraticCurveTo(x - 10, y - 32, x - 6, y - 40); ctx.stroke();
          ctx.fillStyle = BOBBLE; ctx.beginPath(); ctx.arc(x - 6, y - 42, 5, 0, TAU); ctx.fill();
          for (const [ex, r] of [[-6, 11], [9, 10]]) { ctx.fillStyle = '#fbfaf5'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x + ex, y + 6, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + ex + 3, y + 8, 4, 0, TAU); ctx.fill(); }
        },
      });
      if (B) B.drawGrab(ctx);
    },
  };

  let PUP = null;
  Bosses.add({
    id: 'owner', name: 'CARTOON', title: 'The Owner', need: 15, arena: 'owner', def: OWNER_DEF, final: true, reward: 'doodle',
    blurb: 'The final boss. CARTOON owns the tournament, and he fights with TOON FORCE: a mallet out of nowhere, anvils from the sky, a glove on a spring, cream pies, portable holes, dynamite, an eraser that rubs out the floor. In the final act he grabs your health bar and closes the picture down round himself. He blocks with a frying pan. And cartoons don\'t stay down.',
    preview(ctx, x, y, s, t, locked) {
      if (!PUP) { PUP = new SL.Puppet(OWNER_DEF, 1); PUP.snap(Q.tada); }
      const p = PUP;
      p.fx.ex = Math.sin(t * 1.3) * 0.7; p.fx.ey = 0.2; p.fx.gpF = p.fx.gpB = 'open';
      p.set(Math.floor(t * 1.5) % 2 ? Q.tada : Q.idle, 4);
      p.place(0, 0, 1, true); p.update(1 / 60);
      ctx.save(); ctx.translate(x + 10 * s, y + 178 * s); ctx.scale(s * 2.15, s * 2.15);
      if (locked) ctx.filter = 'brightness(0)';
      p.draw(ctx, { alpha: 1 });
      ctx.restore();
    },
  });
  Bosses.FUTURE = [];
  Bosses.art.owner = { Q, def: OWNER_DEF, mallet, anvil, pie, tnt, pan, sign, flag, hole, spring, boxGlove, eyes, YEL, Y_RGB, BOW, BOBBLE };
  Bosses.OWNER_ACT = ACT;
})();
