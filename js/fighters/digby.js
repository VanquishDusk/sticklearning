/* =====================================================================
   DIGBY — The Gravekeeper (grave)
   Forty years he kept the cemetery at the edge of Marrow's kingdom.
   When Marrow won the tournament and the dead started standing back up,
   everyone else ran. Digby picked up his shovel and his lantern and went
   to work: somebody has to put them back.
   An old stooped stickman, earth brown, flat cap, a grey beard, a shovel
   in one hand and a lantern swinging from the other.
   Gimmicks:
   - THE SHOVEL: he fights with it, and he digs with it. He can dig an
     OPEN GRAVE in the stage that stays there, and a foe who steps in is
     stuck to the waist. He can BURY a foe he gets hold of.
   - DIG DOWN: he goes under the floor (you can see the mound moving)
     and comes up underneath them.
   - THE LANTERN: swung on its chain, it burns. Below 40% health it burns
     brighter (NIGHT SHIFT), and so does everything he hits.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 2.9;
  const BROWN = '#6f5b45', BROWN_B = '#54432f', CAP = '#3b3328', BEARD = '#c9c4b8', BRASS = '#c9a24a', WOOD = '#8a6a44', STEEL = '#9aa1a8';
  const DIRT = '#5a4633', DIRT_L = '#7a6249', DIRT_D = '#2e2419';
  const DIRT_RGB = '120,94,66', LAMP_RGB = '255,186,84';
  const TOSS = 0, DIG = 1, GRAVE = 2, LAMP = 3, BURY = 4;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.22, 0.05, 0.9, 1.0, -0.2, 0.7, 0.3, -0.35, -0.25, -0.2),
    dig0: P(0.5, 0.2, 0.9, 0.2, 0.7, 0.5, 0.5, -0.6, -0.4, -0.4),
    dig1: P(0.75, 0.3, 0.35, 0.1, 0.4, 0.3, 0.7, -1.0, -0.4, -0.5),
    fling: P(-0.15, -0.15, 2.3, 0.3, -0.5, 0.7, 0.35, -0.3, -0.45, -0.2),
    poke0: P(0.1, 0, 0.6, 1.8, -0.3, 0.8, 0.3, -0.35, -0.3, -0.2),
    poke1: P(0.4, 0.05, 1.6, 0.0, -0.4, 0.6, 0.6, -0.45, -0.5, -0.15),
    swing0: P(-0.15, 0, -0.9, 1.2, -0.5, 0.8, 0.35, -0.35, -0.35, -0.2),
    swing1: P(0.35, 0.05, 1.7, 0.2, -0.4, 0.6, 0.55, -0.4, -0.45, -0.15),
    slam0: P(-0.3, -0.2, 2.9, 0.2, -0.4, 0.8, 0.35, -0.3, -0.4, -0.2),
    slam1: P(0.7, 0.3, 1.1, 0.1, -0.5, 0.5, 0.8, -1.0, -0.5, -0.3),
    lamp0: P(-0.1, -0.1, 0.8, 1.0, -1.4, 0.2, 0.35, -0.35, -0.35, -0.2),
    lamp1: P(0.2, 0, 0.7, 1.0, 1.6, 0.0, 0.5, -0.4, -0.4, -0.2),
    lamp2: P(-0.2, -0.3, 0.6, 1.0, 3.0, 0.0, 0.4, -0.3, -0.4, -0.2),
    grab: P(0.4, 0.05, 1.5, 0.3, 1.2, 0.4, 0.55, -0.5, -0.5, -0.2),
    pat: P(0.6, 0.2, 1.2, 0.2, -0.3, 0.6, 0.6, -0.6, -0.4, -0.3),
    rise: P(-0.1, -0.2, 2.7, 0.1, -0.6, 0.6, 0.7, -1.0, -0.4, -0.6),
    airA: P(0.2, 0.1, 2.7, 0.2, -0.6, 0.6, 0.6, -1.1, -0.3, -0.9),
    airB: P(0.4, 0.2, 0.3, 0.1, -0.6, 0.6, 0.9, -1.2, -0.3, -0.9),
    lean: P(0.15, 0.1, 1.2, 0.6, -0.3, 0.7, 0.2, -0.15, -0.2, -0.1),
    cap: P(0.25, 0.35, 0.9, 1.0, 1.0, 2.4, 0.25, -0.2, -0.25, -0.15),
    victory: P(0.0, -0.15, 1.2, 0.6, 2.4, 0.2, 0.25, -0.2, -0.25, -0.15),
    cutin: P(0.1, -0.05, 1.3, 0.4, 2.0, 0.3, 0.3, -0.3, -0.3, -0.2),
    charge: P(0.4, 0.15, 0.6, 0.2, 0.5, 0.4, 0.6, -0.8, -0.4, -0.4),
    portrait: P(0.2, 0.05, 0.9, 1.0, -0.2, 0.7, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- the element: grave (dirt, and the lantern's light) ----------------
  function dirt(x, y, n, sp, up) {
    for (let i = 0; i < n; i++) FX.add({ type: 'hot', x: x + U.rand(-10, 10), y: y + U.rand(-6, 6), vx: U.rand(-sp, sp), vy: -U.rand(up * 0.4, up), ay: 1800, floor: 0, life: U.rand(0.4, 0.7), size: U.rand(3, 6), size1: 2, color: Math.random() < 0.5 ? DIRT_RGB : '90,70,50', add: false });
  }
  function embers(x, y, n, sp) {
    for (let i = 0; i < n; i++) FX.add({ type: 'glow', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-sp, sp), vy: U.rand(-sp, sp * 0.3) - 40, drag: 3, life: U.rand(0.3, 0.6), size: U.rand(5, 10), size1: 1, color: LAMP_RGB });
  }
  SL.Elements.grave = {
    rgb: DIRT_RGB, card: 'mote', sfx: 'thunk',
    hit(x, y, p) { dirt(x, y, Math.round(3 + 5 * p), 160 + 120 * p, 260 + 200 * p); if (p > 0.6) FX.ring(x, y, { r0: 8, r1: 56, life: 0.2, color: DIRT_RGB, w: 4 }); },
    jump(x, y) { dirt(x, y - 2, 3, 80, 160); },
    mote(x, y, vx, vy) { FX.add({ type: 'glow', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 2, life: 0.35, size: 7, size1: 1, color: LAMP_RGB }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.grave = function (x, y, vx, vy) {
    if (Math.random() < 0.15) FX.add({ type: 'hot', x, y, vx: vx * 0.1, vy: vy * 0.1, ay: 1200, floor: 0, life: 0.4, size: 3, size1: 2, color: DIRT_RGB, add: false });
  };
  // his sounds: a spade biting into earth, and the lantern's chain
  const A = SL.Audio;
  if (A && A.SFX) {
    A.SFX.spade = function (t, v) {
      v = v || 1;
      A.noise(t, 0.09, { type: 'lowpass', f0: 900, gain: 0.32 * v });
      A.tone(t, 0.06, { type: 'triangle', f0: 180, f1: 90, gain: 0.12 * v });
    };
  }

  // ---------------- look: flat cap, beard, shovel, lantern ----------------
  function head(ctx, J) { ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y); }
  function hair(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    ctx.save(); head(ctx, J);
    // a grey beard
    ctx.fillStyle = BEARD; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(10.5 * s, -1 * s); ctx.quadraticCurveTo(12 * s, -12 * s, 3 * s, -15 * s);
    ctx.quadraticCurveTo(-4 * s, -11 * s, -5 * s, -5 * s); ctx.quadraticCurveTo(2 * s, -6 * s, 10.5 * s, -1 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the flat cap, its peak out front
    ctx.fillStyle = CAP;
    ctx.beginPath();
    ctx.moveTo(-11.5 * s, 3 * s); ctx.quadraticCurveTo(-10 * s, 14 * s, 1 * s, 13 * s);
    ctx.quadraticCurveTo(10 * s, 12.5 * s, 12 * s, 7 * s); ctx.lineTo(18 * s, 5 * s); ctx.quadraticCurveTo(14 * s, 2.5 * s, 9 * s, 4 * s);
    ctx.quadraticCurveTo(-2 * s, 2.5 * s, -11.5 * s, 3 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  /** the lantern: a brass box with a lit glass, hung from his back hand (or out on its chain) */
  function lantern(ctx, x, y, s, t, bright, alpha) {
    ctx.save(); ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    const r = (34 + 10 * bright + Math.sin(t * 9) * 3) * s;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,200,110,' + (0.5 + 0.25 * bright) + ')'); g.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
    ctx.fillStyle = bright > 0.5 ? '#fff0c0' : '#ffd88a';
    ctx.fillRect(x - 5 * s, y - 6 * s, 10 * s, 12 * s);
    ctx.fillStyle = BRASS;
    ctx.fillRect(x - 6.5 * s, y - 9 * s, 13 * s, 3 * s); ctx.strokeRect(x - 6.5 * s, y - 9 * s, 13 * s, 3 * s);
    ctx.fillRect(x - 6.5 * s, y + 6 * s, 13 * s, 3 * s); ctx.strokeRect(x - 6.5 * s, y + 6 * s, 13 * s, 3 * s);
    ctx.strokeRect(x - 5 * s, y - 6 * s, 10 * s, 12 * s);
    ctx.beginPath(); ctx.moveTo(x, y - 6 * s); ctx.lineTo(x, y + 6 * s); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - 11.5 * s, 3 * s, Math.PI, 0); ctx.stroke();
    ctx.restore();
  }
  function lampPos(pup, J) {
    const fx = pup.fx, s = J.s;
    if (fx.chain) { const a = fx.chainA || 0; return { x: J.hB.x + Math.cos(a) * fx.chain * s, y: J.hB.y + Math.sin(a) * fx.chain * s, hx: J.hB.x, hy: J.hB.y }; }
    const sw = Math.sin(pup.t * 2.4) * 2 * s;
    return { x: J.hB.x + sw, y: J.hB.y + 12 * s, hx: J.hB.x, hy: J.hB.y };
  }
  function mid(ctx, pup, J, alpha) {
    if (pup.fx.noLamp) return;
    const s = J.s, L = lampPos(pup, J);
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s;
    ctx.setLineDash(pup.fx.chain ? [3 * s, 2 * s] : []);
    ctx.beginPath(); ctx.moveTo(L.hx, L.hy); ctx.lineTo(L.x, L.y - 12 * s); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    lantern(ctx, L.x, L.y, s, pup.t, pup.fx.bright || 0, alpha);
  }
  /** the shovel in his front hand: a wooden handle with a T-grip, and a steel blade */
  function shovel(ctx, pup, J, alpha) {
    if (pup.fx.noShovel) return;
    const s = J.s, fx = pup.fx;
    let a = Math.atan2(J.hF.y - J.eF.y, J.hF.x - J.eF.x) + (fx.shovelA || 0) * (J.facing || 1);
    const c = Math.cos(a), sn = Math.sin(a);
    const x0 = J.hF.x - c * 12 * s, y0 = J.hF.y - sn * 12 * s, x1 = J.hF.x + c * 34 * s, y1 = J.hF.y + sn * 34 * s;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = WOOD; ctx.lineWidth = 2.6 * s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    // T-grip
    ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(x0 - sn * 4 * s, y0 + c * 4 * s); ctx.lineTo(x0 + sn * 4 * s, y0 - c * 4 * s); ctx.stroke();
    // the blade
    ctx.translate(x1, y1); ctx.rotate(a);
    ctx.fillStyle = fx.hot ? '#ffcf8a' : STEEL; ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.moveTo(-1 * s, -5 * s); ctx.lineTo(13 * s, -6.5 * s); ctx.quadraticCurveTo(20 * s, 0, 13 * s, 6.5 * s); ctx.lineTo(-1 * s, 5 * s); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** the tip of the shovel blade, for hit effects */
  function bladeTip(f) {
    const J = f.pup.J, s = J.s, a = Math.atan2(J.hF.y - J.eF.y, J.hF.x - J.eF.x) + (f.pup.fx.shovelA || 0) * (J.facing || 1);
    return { x: J.hF.x + Math.cos(a) * 46 * s, y: J.hF.y + Math.sin(a) * 46 * s };
  }

  // ---------------- graves ----------------
  function mound(ctx, x, w, h, t) {
    ctx.save();
    ctx.fillStyle = DIRT; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - w, 0);
    for (let i = 0; i <= 10; i++) { const u = i / 10, xx = x - w + u * w * 2, yy = -Math.sin(u * Math.PI) * h - (i % 2 ? 2 : 0) * (h > 10 ? 1 : 0); ctx.lineTo(xx, yy); }
    ctx.lineTo(x + w, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = DIRT_L;
    for (let i = 0; i < 6; i++) { const u = ((i * 0.37 + 0.1) % 1), xx = x - w * 0.8 + u * w * 1.6, yy = -Math.sin((xx - x + w) / (2 * w) * Math.PI) * h * 0.6; ctx.beginPath(); ctx.arc(xx, yy, 2.5, 0, TAU); ctx.fill(); }
    ctx.restore();
    void t;
  }
  function cross(ctx, x, y, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = WOOD; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillRect(-3, -40, 6, 40); ctx.strokeRect(-3, -40, 6, 40);
    ctx.fillRect(-12, -32, 24, 6); ctx.strokeRect(-12, -32, 24, 6);
    ctx.restore();
  }
  /** a headstone, with words on it */
  function stone(ctx, x, y, w, lines, a) {
    ctx.save(); ctx.globalAlpha = a === undefined ? 1 : a;
    const h = w * 1.3;
    ctx.fillStyle = '#a7a39b'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y - h + w / 2); ctx.arc(x, y - h + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w / 2, y); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4b4842'; ctx.textAlign = 'center';
    (lines || []).forEach((l, i) => { ctx.font = (i === 0 ? '900 ' : '700 ') + Math.round(w * (i === 0 ? 0.2 : 0.16)) + 'px ' + SL.UI.FONT2; ctx.fillText(l, x, y - h + w * 0.55 + i * w * 0.24); });
    ctx.restore();
  }
  /** a foe stuck in the ground: earth piled up to their chest */
  SL.Encase.grave = {
    draw(ctx, o) {
      const k = o.size || 1, J = o.pup.J, top = Math.min(J.hip.y + 6 * k, o.y - 40 * k);
      ctx.save();
      const w = 46 * k, h = o.y - top;
      ctx.translate(0, o.y); mound(ctx, o.x, w, h, o.m.t);
      cross(ctx, o.x + w + 10, 0, 0.6);
      ctx.restore();
    },
    on(o) { dirt(o.x, o.y - 20, 12, 200, 380); Au().play('spade', 0.9); },
    out(o) { dirt(o.x, o.y - 20, 10, 220, 400); Au().play('crumble', 0.5); },
    shatter(o) { dirt(o.x, o.y - 30, 18, 300, 520); Au().play('crumble', 0.8); },
  };
  /** an open grave in the floor: whoever walks into it is stuck to the waist */
  class Grave {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.x = x; this.t = 0; this.dead = false; this.life = 7; this.fill = 0; this.w = 54; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp;
      if (this.done) { this.fill += dt; if (this.fill > 0.4) this.dead = true; return; }
      if (this.t > this.life || m.phase !== 'fight') { this.done = true; return; }
      if (this.t < 0.25) return;
      if (o.hp > 0 && o.onGround && o.y > -4 && Math.abs(o.x - this.x) < this.w - 10 && o.state !== 'frozen' && o.state !== 'ultVictim' && o.state !== 'ko' && !(o.inv > 0)) {
        const res = o.takeHit({ dmg: 14, kb: [0, 0], freeze: 1.0, encase: 'grave', unblockable: true, clash: false, element: 'grave', x: this.x, kbDir: f.facing }, f, o.x, -30);
        if (res) { o.x = this.x; say(this.x, -170, 'IN YOU GO', '#e8d8bc', 28); this.done = true; }
      }
    }
    draw(ctx, m) {
      const a = this.done ? Math.max(0, 1 - this.fill / 0.4) : Math.min(1, this.t * 6), k = Math.min(1, this.t * 4);
      ctx.save(); ctx.globalAlpha = a;
      // the hole
      ctx.fillStyle = DIRT_D; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(this.x, 4, this.w * k, 10 * k, 0, 0, TAU); ctx.fill(); ctx.stroke();
      // the earth that came out of it, and a marker
      mound(ctx, this.x + this.w + 18, 22, 14 * k, m.t);
      cross(ctx, this.x - this.w - 8, 0, 0.7 * k);
      // a warning glint as long as it's open
      ctx.globalAlpha = a * (0.3 + 0.2 * Math.sin(this.t * 6));
      ctx.fillStyle = 'rgba(255,186,84,1)'; ctx.font = '900 18px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.fillText('✝', this.x, -18);
      ctx.restore();
    }
  }
  /** the mound of earth moving under the floor while he digs toward them */
  class Burrow {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.t = 0; this.dead = false; this.on = true; }
    update(dt) { this.t += dt; if (!this.on) { this.out = (this.out || 0) + dt; if (this.out > 0.3) this.dead = true; } else if (Math.random() < dt * 30) dirt(this.f.x, -4, 1, 80, 160); }
    draw(ctx, m) {
      const a = this.on ? 1 : Math.max(0, 1 - this.out / 0.3);
      ctx.save(); ctx.globalAlpha = a; mound(ctx, this.f.x, 34, 16 + Math.sin(this.t * 30) * 2, m.t); ctx.restore();
    }
  }

  const ICON = {
    toss: (ctx, s) => { for (const [x, y, r] of [[0.15, -0.2, 0.14], [0.32, 0.02, 0.09], [-0.02, 0.05, 0.08]]) { ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, TAU); ctx.fill(); } ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.moveTo(-0.42 * s, 0.4 * s); ctx.quadraticCurveTo(-0.3 * s, -0.1 * s, 0.05 * s, -0.3 * s); ctx.stroke(); },
    dig: (ctx, s) => { ctx.beginPath(); ctx.arc(0, 0.28 * s, 0.36 * s, Math.PI, 0); ctx.fill(); ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.moveTo(0, -0.1 * s); ctx.lineTo(0, -0.44 * s); ctx.moveTo(-0.12 * s, -0.3 * s); ctx.lineTo(0, -0.44 * s); ctx.lineTo(0.12 * s, -0.3 * s); ctx.stroke(); },
    grave: (ctx, s) => { ctx.beginPath(); ctx.ellipse(0, 0.22 * s, 0.4 * s, 0.12 * s, 0, 0, TAU); ctx.fill(); ctx.fillRect(-0.04 * s, -0.42 * s, 0.08 * s, 0.5 * s); ctx.fillRect(-0.17 * s, -0.3 * s, 0.34 * s, 0.08 * s); },
    lamp: (ctx, s) => { ctx.fillRect(-0.16 * s, -0.18 * s, 0.32 * s, 0.44 * s); ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.arc(0, -0.26 * s, 0.1 * s, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0.04 * s, 0.38 * s, -2.4, -0.7); ctx.stroke(); },
    bury: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.42 * s, 0.32 * s); ctx.quadraticCurveTo(0, -0.2 * s, 0.42 * s, 0.32 * s); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(0, -0.2 * s, 0.11 * s, 0, TAU); ctx.fill(); },
  };

  /** a clod of earth, thrown */
  function clod(f, m, x, y, vx, vy) {
    return f.proj({
      x, y, vx, vy, r: 14, life: 1.2, gravity: 1700, dmg: 10, kb: [160, -80], stun: 0.32, element: 'grave',
      onHit(p, o, res) { if (res === 'hit') { o.blind = Math.max(o.blind || 0, 1.4); o.blindX = f.x; say(o.x, o.y - 170, 'DIRT IN THE EYES', '#e8d8bc', 22); } },
      render(ctx, p) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 9);
        ctx.fillStyle = DIRT; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = (i % 2 ? 11 : 14); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = DIRT_L; ctx.beginPath(); ctx.arc(-3, -3, 3, 0, TAU); ctx.fill();
        ctx.restore();
      },
      onDie(p) { dirt(p.x, Math.min(-4, p.y), 8, 160, 260); },
    });
  }

  const abilities = [
    {
      id: 'toss', name: 'Dirt Toss', cd: 2.4,
      desc: 'Digs out a spadeful of earth and flings it in a long arc. It stings, and it gets in their eyes: a foe hit by it can\'t guard and loses track of him for a moment.',
      icon: ICON.toss,
      ai: { range: [160, 700], w: 1.0, poke: true },
      start(f) { f.vx *= 0.3; },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.14 ? K.dig1 : K.fling, t < 0.14 ? 30 : 40);
        f.pup.fx.shovelT = t < 0.14 ? 0 : -0.4;
        if (f.at(0.08)) { Au().play('spade', 0.8); dirt(f.x + f.facing * 50, -6, 5, 80, 200); }
        if (f.at(0.18)) {
          // lob it so it comes down on them
          const tip = bladeTip(f), dx = Math.abs(f.opp.x - tip.x);
          clod(f, m, tip.x, tip.y, f.facing * U.clamp(dx / 0.6, 380, 1100), -520);
          Au().play('throw', 0.6);
        }
        return t >= 0.36;
      },
      cancel(f) { f.pup.fx.shovelT = undefined; },
    },
    {
      id: 'dig', name: 'Dig Down', cd: 6,
      desc: 'Goes straight down into the floor. The mound of earth over him comes along the ground toward the foe, and he bursts up out of it under them with the shovel. Jump the mound, or it\'s coming up under you.',
      icon: ICON.dig,
      ai: { range: [140, 700], w: 0.8, ground: true },
      ground: true,
      start(f) { f.vx = 0; f.d.ph = 0; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (d.ph === 0) {
          f.pose(Math.floor(t / 0.08) % 2 ? K.dig0 : K.dig1, 40);
          if (Math.random() < dt * 40) dirt(f.x + f.facing * 30, -6, 2, 140, 300);
          if (f.at(0.05) || f.at(0.15)) Au().play('spade', 0.8);
          if (t >= 0.26) { d.ph = 1; d.t0 = t; f.kv = { q: 1, hide: true }; f.inv = 1; f.passThrough = true; d.B = m.addEnt(new Burrow(f)); Au().play('crumble', 0.5); }
          return false;
        }
        if (d.ph === 1) {
          f.kv = { q: 1, hide: true };
          const dx = o.x - f.x;
          f.vx = U.sign(dx) * 900; f.facing = U.sign(dx) || f.facing;
          if (Math.abs(dx) < 24 || t - d.t0 > 0.7) {
            d.ph = 2; d.t0 = t; f.vx = 0; f.kv = null; f.inv = 0; f.passThrough = false; d.B.on = false;
            f.pup.snap(K.rise); f.vy = -700; f.onGround = false;
            f.hitbox({ ox: 18, oy: -70, hw: 52, hh: 76, life: 0.14, dmg: 22, kb: [180, -820], launch: true, heavy: true });
            dirt(f.x, -4, 18, 260, 620); Au().play('crumble', 1); Au().play('spade', 1); m.cam.shake(5);
          }
          return false;
        }
        f.pose(K.rise, 24);
        return t - d.t0 >= 0.4;
      },
      cancel(f) { f.kv = null; f.inv = 0; f.passThrough = false; if (f.d.B) f.d.B.on = false; },
    },
    {
      id: 'grave', name: 'Open Grave', cd: 8,
      desc: 'Digs a grave in the floor in front of him in three quick spadefuls, and leaves it open. It stays there for seven seconds, and the first foe to set foot in it is stuck in the earth to the waist.',
      icon: ICON.grave,
      ai: { setup: true, range: [60, 500], w: 0.6, ground: true },
      ground: true,
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.pose(Math.floor(t / 0.1) % 2 ? K.dig0 : K.dig1, 40);
        if (f.at(0.04) || f.at(0.14) || f.at(0.24)) { Au().play('spade', 0.9); dirt(f.x + f.facing * 90, -6, 6, 120, 320); }
        if (f.at(0.3)) {
          const W = m.arena.width, o = f.opp, near = Math.abs(o.x - f.x) < 260;
          m.addEnt(new Grave(f, U.clamp(near ? o.x : f.x + f.facing * 130, 70, W - 70)));
        }
        return t >= 0.42;
      },
    },
    {
      id: 'lamp', name: 'Lantern Swing', cd: 6,
      desc: 'Lets the lantern out on its chain and swings it round in a big burning circle, low in front and then up over his head and down. It sets the foe on fire.',
      icon: ICON.lamp,
      ai: { range: [0, 220], w: 0.8 },
      start(f) { f.vx *= 0.3; },
      update(f, t, dt) {
        const fx = f.pup.fx;
        fx.chain = 62;
        const u = Math.min(1, t / 0.5), a = -Math.PI / 2 - Math.PI * 0.2 + u * TAU * 1.05;
        fx.chainA = f.facing > 0 ? Math.PI - a : a;
        f.pose(u < 0.33 ? K.lamp0 : u < 0.66 ? K.lamp1 : K.lamp2, 30);
        f.vx = U.damp(f.vx, 0, 8, dt);
        if (f.at(0.14)) { f.hitbox({ ox: 70, oy: -40, hw: 54, hh: 40, life: 0.1, dmg: 12, kb: [200, -120], stun: 0.35, burn: 1.2 }); Au().play('whoosh', 0.6); }
        if (f.at(0.36)) { f.hitbox({ ox: 52, oy: -100, hw: 74, hh: 70, life: 0.12, dmg: 18, kb: [320, -560], launch: true, stun: 0.4, burn: 1.6 }); Au().play('fire', 0.6); }
        if (Math.random() < dt * 30) { const J = f.pup.J, L = lampPos(f.pup, J); embers(L.x, L.y, 1, 60); }
        return t >= 0.6;
      },
      cancel(f) { f.pup.fx.chain = 0; },
    },
    {
      id: 'bury', name: 'Bury', cd: 10,
      desc: 'Grabs the foe, puts them on the ground and has them buried to the chest in three spadefuls, then gives the mound a good firm pat with the flat of the shovel. It can\'t be guarded.',
      icon: ICON.bury,
      ai: { range: [0, 150], w: 0.7, ground: true },
      ground: true,
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (!d.got) {
          f.pose(t < 0.1 ? K.idle : K.grab, 30);
          if (f.at(0.1)) f.hitbox({ ox: 50, oy: -60, hw: 44, hh: 56, life: 0.1, dmg: 8, kb: [0, 0], freeze: 1.5, encase: 'grave', unblockable: true, onHit(tg, res) { if (res === 'hit') { d.got = true; d.t0 = t; } } });
          return t >= 0.4;
        }
        const u = t - d.t0;
        if (u < 0.75) {
          f.pose(Math.floor(u / 0.12) % 2 ? K.dig0 : K.fling, 40);
          if (o.state === 'frozen') o.frozen = Math.max(o.frozen, 0.4);
          if (Math.floor(u / 0.24) !== d.sp) { d.sp = Math.floor(u / 0.24); Au().play('spade', 0.9); dirt(o.x, -60, 8, 120, 200); }
          return false;
        }
        if (!d.pat) {
          d.pat = true;
          f.pup.snap(K.pat);
          if (o.state === 'frozen') {
            o.takeHit({ dmg: 22, kb: [260, -620], launch: true, heavy: true, unblockable: true, clash: false, element: 'grave', x: f.x, kbDir: f.facing }, f, o.x, o.y - 40);
            say(o.x, o.y - 180, 'REST EASY', '#e8d8bc', 30);
          }
          Au().play('clang', 0.8); m.cam.shake(6);
        }
        f.pose(K.pat, 20);
        return u >= 1.05;
      },
    },
  ];

  // ---------------- ultimate: LAST RITES ----------------
  class Rites {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.dead = false; this.t = 0; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c) { this.fade = (this.fade || 0) + dt; if (this.fade > 0.7) this.dead = true; } }
    draw(ctx, m) {
      const d = this.c.d, a = this.fade ? Math.max(0, 1 - this.fade / 0.7) : 1;
      if (!d.gx) return;
      ctx.save(); ctx.globalAlpha = a;
      if (d.hole > 0) { ctx.fillStyle = DIRT_D; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(d.gx, 4, 58 * d.hole, 11 * d.hole, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
      if (d.pile > 0) mound(ctx, d.gx + d.dir * 100, 34, 30 * d.pile, m.t);
      if (d.fill > 0) mound(ctx, d.gx, 60, 34 * d.fill, m.t);
      if (d.stoneA > 0) stone(ctx, d.gx - d.dir * 8, -26 * d.fill, 60, ['HERE LIES', this.c.o.def.name], d.stoneA);
      ctx.restore();
    }
  }
  const ultimate = {
    name: 'Last Rites',
    kanji: '弔い',
    desc: 'Digs a grave in three spadefuls, knocks the foe into it with the shovel, fills it in and puts up a headstone with their name on it. Then he gives it a good pat with the flat of the shovel, and they come out of the ground a lot faster than they went in. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.24 * s, 0.4 * s); ctx.lineTo(-0.24 * s, -0.1 * s); ctx.arc(0, -0.1 * s, 0.24 * s, Math.PI, 0); ctx.lineTo(0.24 * s, 0.4 * s); ctx.closePath(); ctx.fill(); },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const gx = U.clamp(o.x, 300, W - 300);
      c.d = { dir, gx, hole: 0, pile: 0, fill: 0, stoneA: 0, n: -1 };
      c.d.R = m.addEnt(new Rites(c));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, fx = f.pup.fx;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const stand = d.gx - dir * 110;
      // (no ambient during an ultimate: the shovel's angle is set here)
      fx.shovelA = U.damp(fx.shovelA || 0, t > 2.7 && t < 4.0 ? 2.25 : 0, 16, dt);
      f.x = U.damp(f.x, stand, 8, dt); f.y = 0; f.facing = dir;
      // ---- three spadefuls, right beside them ----
      if (t < 1.1) {
        o.x = U.damp(o.x, d.gx + dir * 80, 8, dt); o.y = 0; o.onGround = true; o.facing = -dir; o.pup.set(PO.hurt, 10);
        f.pose(Math.floor(t / 0.18) % 2 ? K.dig0 : K.fling, 34);
        const n = Math.floor(t / 0.36);
        if (n !== d.n) { d.n = n; Au().play('spade', 1); dirt(d.gx, -10, 10, 180, 420); m.cam.shake(2); }
        d.hole = Math.min(1, t / 1.0); d.pile = d.hole;
        m.focus = { x: d.gx, y: -110, z: 1.15, k: 5 };
        return false;
      }
      // ---- in you go ----
      if (t < 1.6) {
        f.pose(t < 1.25 ? K.swing0 : K.swing1, 30);
        if (cross(1.25)) { m.ultHit(c, 8, { stop: 0.08, shake: 8, sfx: 'clang', power: 1.2 }); o.vx = -dir * 300; }
        if (t > 1.25) {
          o.x = U.damp(o.x, d.gx, 14, dt); o.pup.set(PO.launched, 20);
          if (t > 1.42 && !d.sunk) { d.sunk = true; o.kv = { q: 1, hide: true }; dirt(d.gx, -10, 16, 200, 460); Au().play('thunk', 1); }
        }
        m.focus = { x: d.gx, y: -110, z: 1.15, k: 6 };
        return false;
      }
      // ---- fill it in ----
      if (t < 2.7) {
        o.x = d.gx; o.y = 0;
        f.pose(Math.floor((t - 1.6) / 0.18) % 2 ? K.dig0 : K.fling, 34);
        const n = 10 + Math.floor((t - 1.6) / 0.36);
        if (n !== d.n) { d.n = n; Au().play('spade', 0.9); dirt(d.gx, -20, 8, 160, 300); m.ultHit(c, 4, { stop: 0.02, shake: 2, sfx: 'thunk', power: 0.4 }); }
        d.fill = Math.min(1, (t - 1.6) / 1.0); d.pile = Math.max(0, 1 - d.fill); d.hole = 1 - d.fill;
        m.focus = { x: d.gx, y: -110, z: 1.2, k: 5 };
        return false;
      }
      // ---- a headstone, and a word ----
      if (t < 4.0) {
        d.stoneA = Math.min(1, (t - 2.7) / 0.25);
        if (cross(2.75)) { Au().play('thunk', 1); m.cam.shake(4); dirt(d.gx, -10, 6, 120, 200); }
        f.pose(t < 3.2 ? K.lean : K.cap, 12);
        fx.noLamp = 0;
        if (cross(3.3)) say(f.x, -220, 'Rest easy.', '#e8d8bc', 30);
        m.focus = { x: (f.x + d.gx) / 2, y: -120, z: 1.25, k: 4 };
        return false;
      }
      // the mound blows apart, and the stone goes over
      if (d.burst !== undefined) { const u = t - d.burst; d.fill = Math.max(0, 1 - u / 0.15); d.stoneA = Math.max(0, 1 - u / 0.5); }
      // ---- and a good firm pat ----
      if (t < 4.5) {
        f.pose(t < 4.2 ? K.slam0 : K.slam1, 30);
        if (cross(4.2)) {
          Au().play('clang', 1); m.flash('255,230,190', 0.4);
          o.kv = null; o.x = d.gx; o.y = -20; o.pup.snap(PO.launched);
          d.burst = t;
          dirt(d.gx, -30, 30, 360, 820);
          m.ultFinish(c, 32, dir * 420, -980);
          d.done = t;
        }
        m.focus = { x: d.gx, y: -150, z: 1.0, k: 5 };
        return false;
      }
      f.pose(K.lean, 10);
      m.focus = { x: d.gx, y: -150, z: 0.95, k: 4 };
      return d.done !== undefined && t - d.done > 0.8;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.28, cancel: 0.14, lunge: 100, trail: 'handF', trailT: [0.05, 0.13],
      keys: [[0, K.poke0], [0.08, K.poke1, U.ease.out], [0.17, K.poke1], [0.28, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 70, oy: -66, hw: 50, hh: 30, dmg: 15, kb: [180, -30], stun: 0.32 }],
    },
    {
      dur: 0.34, cancel: 0.17, lunge: 110, trail: 'handF', trailT: [0.06, 0.16],
      keys: [[0, K.swing0], [0.1, K.swing1, U.ease.out], [0.2, K.swing1], [0.34, K.idle]],
      hits: [{ t: 0.1, life: 0.08, ox: 72, oy: -62, hw: 58, hh: 40, dmg: 17, kb: [240, -60], stun: 0.36 }],
      fx(f) { if (f.at(0.1)) Au().play('whoosh', 0.5); },
    },
    {
      dur: 0.56, cancel: 0.36, lunge: 120, trail: 'handF', trailT: [0.14, 0.26],
      keys: [[0, K.slam0], [0.16, K.slam0], [0.24, K.slam1, U.ease.out], [0.44, K.slam1], [0.56, K.idle]],
      hits: [{ t: 0.24, life: 0.09, ox: 78, oy: -48, hw: 56, hh: 54, dmg: 28, kb: [380, -480], launch: true, heavy: true }],
      fx(f) { if (f.at(0.24)) { Au().play('clang', 0.7); const tip = bladeTip(f); dirt(tip.x, -6, 8, 160, 300); f.m.cam.shake(3); } },
    },
  ];
  const air = {
    dur: 0.44, cancel: 0.32, grav: 0.7, trail: 'handF', trailT: [0.08, 0.24],
    keys: [[0, K.airA], [0.12, K.airA], [0.18, K.airB, U.ease.out], [0.44, PO.fall]],
    hits: [{ t: 0.17, life: 0.1, ox: 50, oy: -30, hw: 52, hh: 50, dmg: 22, kb: [220, 380], stun: 0.4 }],
    fx(f) { if (f.at(0.17)) Au().play('whoosh', 0.5); },
  };

  // ---------------- CPU game plan ----------------
  function graves(f) { return f.m.ents.filter((e) => e instanceof Grave && e.f === f && !e.done); }
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = Math.abs(c.dy || 0);
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // they're stuck in a grave: walk up and bury them properly
    if (o.state === 'frozen' && o.encase === 'grave' && dist < 160 && ai.ok(LAMP) && r < 0.6) { ai.press('ab', LAMP); return true; }
    if (dist < 140 && o.onGround && ai.ok(BURY) && (guarding || r < 0.3)) { ai.press('ab', BURY); return true; }
    // a grave open between them: back off and let them come
    const G = graves(f);
    if (G.length && dist < 500) { const g = G[0]; if ((o.x - g.x) * (f.x - g.x) < 0 && r < 0.5) { ai.mx = 0; return true; } }
    if (!G.length && dist < 420 && f.onGround && ai.ok(GRAVE) && r < 0.35) { ai.press('ab', GRAVE); return true; }
    if (dist < 200 && ai.ok(LAMP) && r < 0.35) { ai.press('ab', LAMP); return true; }
    if (dist > 220 && dist < 700 && f.onGround && o.onGround && ai.ok(DIG) && r < 0.35) { ai.press('ab', DIG); return true; }
    if (dist > 180 && dist < 680 && dy < 160 && ai.ok(TOSS) && r < 0.45) { ai.press('ab', TOSS); return true; }
    return false;
  }

  const introKeys = [[0, K.lean], [0.7, K.lean], [1.0, K.dig1], [1.3, K.fling, U.ease.out], [1.7, K.cap], [2.1, K.idle]];

  const DIGBY = {
    id: 'digby',
    name: 'DIGBY',
    title: 'The Gravekeeper',
    kanji: '墓',
    element: 'grave',
    elementRGB: DIRT_RGB,
    ghostColor: 'rgb(150,120,86)',
    trailRGB: '255,214,150',
    bio: 'Forty years he kept the cemetery at the edge of Marrow\'s kingdom. When Marrow won and the dead started standing back up, everybody else ran. Digby picked up his shovel and his lantern and went to work, because somebody has to put them back.',
    unlock: {
      hint: 'Pledge to Marrow before the bracket and watch him win it all. Somebody has to put them back.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'marrow' && ev.winner === 'marrow',
    },
    style: { color: BROWN, colorBack: BROWN_B, glowRGB: LAMP_RGB, width: 4.8 },
    colors: { main: '#6f5b45', light: '#efe3cf', dark: '#2e2419' },
    stats: { hp: 1340, speed: 470, jump: 1020 },
    dash: { speed: 1350, dur: 0.18, cd: 0.6, air: 1 },
    ai: { range: [60, 250], abilityRate: 1.2, retreat: 0.2, dashRate: 0.8, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { mid, hair, weapon: shovel },
    /** NIGHT SHIFT: below 40% the lantern burns brighter, and so does everything he hits */
    onDealHit(f, o) { if (f.pup.fx.bright > 0.5 && o.hp > 0) o.burn = Math.max(o.burn || 0, 1.0); },
    ambient(f, dt) {
      f.dmgMult = KIT;
      const fx = f.pup.fx;
      if (f.kv && f.kv.q && f.state !== 'ability' && f.state !== 'ult') f.kv = null;
      if (f.state !== 'ability') { fx.chain = 0; fx.shovelT = undefined; }
      // at rest the shovel's blade goes down to the floor; swinging, it's an extension of his arm
      const swinging = f.state === 'attack' || f.state === 'ability' || f.state === 'ult';
      const tgt = swinging ? (fx.shovelT || 0) : 2.25;
      fx.shovelA = U.damp(fx.shovelA === undefined ? tgt : fx.shovelA, tgt, swinging ? 30 : 12, dt);
      const night = f.m && f.hp > 0 && f.hp < f.maxHp * 0.4;
      fx.bright = U.damp(fx.bright || 0, night ? 1 : 0, 3, dt);
      fx.hot = fx.bright > 0.5 ? 1 : 0;
      if (night && !f.nightSaid && f.m.phase === 'fight') { f.nightSaid = true; say(f.x, f.y - 190, 'NIGHT SHIFT', '#ffd08a', 28); embers(f.x, f.y - 60, 10, 160); }
      if (fx.bright > 0.5 && Math.random() < dt * 6) { const L = lampPos(f.pup, f.pup.J); embers(L.x, L.y, 1, 40); }
    },
    dashFx(f) { dirt(f.x, -4, 3, 100, 160); },
    jumpFx(f) { dirt(f.x, -4, 3, 80, 160); },
    intro(f, tmp, t) {
      // leaning on the shovel; then one spadeful over his shoulder, and a tip of the cap
      SL.samplePose(introKeys, t, tmp);
      if (f.at(1.0)) { Au().play('spade', 0.8); dirt(f.x + f.facing * 50, -6, 6, 120, 300); }
      if (f.at(1.7) && !SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 200, 'Evening.', '#efe3cf', 24);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.7 ? K.lean : K.cap);
      if (f.at(0.7)) embers(f.x, f.y - 110, 8, 120);
    },
  };

  SL.Roster.push(DIGBY);
  SL.DigbyKit = { K, lantern, mound, cross, stone, dirt, embers, shovel, BROWN, BROWN_B, CAP, BEARD, BRASS, WOOD, STEEL, DIRT, DIRT_L, DIRT_D, DIRT_RGB, LAMP_RGB };
})();
