/* =====================================================================
   SHUTTER — The Clear Shot (flash)
   A press photographer who has spent years in the pit at the edge of the
   arena trying to get one clear photo of Sikle. She has four thousand of
   them. Every one is a red blur. Coral, in a cream press hat with a PRESS
   card in the band, and a big old camera with a flash on top.
   Gimmicks:
   - FLASH blinds: a blinded foe can't guard and loses track of her, and a
     SNAPSHOT of a blinded foe makes the front page (a much harder hit).
   - You can't block a photograph. SNAPSHOT and LONG EXPOSURE go through a
     guard: the only way out of a photo is out of the frame.
   - LONG EXPOSURE punishes moving: the further the foe goes while the
     shutter is open, the more of them ends up in the picture.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 2.64;
  const CORAL = '#e45f4c', CORAL_B = '#bf4636', CREAM = '#efe2c4', CREAM_D = '#cdbb94', BAND = '#3a2a22', HAIR = '#3b2420';
  const CAM = '#232127', CAM_L = '#5a5660', CHROME = '#c9c6cf';
  const CORAL_RGB = '228,95,76', FLASH_RGB = '255,248,228', GOLD_RGB = '255,214,120';
  const FLASH = 0, SNAP = 1, ZOOM = 2, TRIPOD = 3, EXPO = 4;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.05, -0.05, 0.5, 1.9, 0.4, 1.9, 0.32, -0.35, -0.3, -0.2),
    shoot: P(0.08, 0.05, 1.35, 2.15, 1.2, 2.2, 0.35, -0.3, -0.35, -0.15),
    shootLow: P(0.3, 0.1, 1.35, 2.15, 1.2, 2.2, 1.35, -1.7, -0.25, -1.3),
    flashUp: P(-0.05, -0.15, 2.5, 0.35, 1.2, 2.2, 0.35, -0.3, -0.35, -0.15),
    jab0: P(-0.05, 0, 0.6, 2.0, 0.4, 1.9, 0.35, -0.4, -0.35, -0.2),
    jab1: P(0.3, 0, 1.6, 0.05, 0.4, 1.9, 0.55, -0.5, -0.45, -0.15),
    back0: P(0.0, 0, 2.4, 1.5, 0.8, 1.0, 0.3, -0.35, -0.3, -0.2),
    back1: P(0.35, 0.05, 1.35, 0.1, 0.0, 0.7, 0.6, -0.5, -0.5, -0.15),
    sling0: P(-0.25, 0, -1.3, 0.2, 0.6, 1.4, 0.35, -0.3, -0.45, -0.2),
    sling1: P(0.35, 0.1, 2.3, 0.05, -0.3, 0.6, 0.65, -0.55, -0.5, -0.15),
    plant: P(0.35, 0.1, 1.15, 0.25, 1.05, 0.35, 0.6, -0.6, -0.4, -0.2),
    vault: P(-0.5, 0.2, 3.0, 0.15, 2.85, 0.25, 0.9, 0.7, 0.4, 1.0),
    dive: P(0.25, 0.25, 2.5, 0.4, 2.3, 0.5, 0.35, -0.05, 1.5, -1.6),
    airKick: P(0.3, 0.1, 2.0, 0.5, 1.0, 0.8, 1.6, -0.1, 0.3, -1.4),
    hold: P(0.0, 0.12, 1.75, 0.55, 0.4, 1.4, 0.3, -0.2, -0.3, -0.1),
    shake: P(0.0, 0.1, 1.55, 0.95, 0.4, 1.4, 0.3, -0.2, -0.3, -0.1),
    tip: P(0.05, 0.12, 2.2, 2.3, 0.4, 1.9, 0.3, -0.2, -0.3, -0.1),
    kneel: P(0.35, 0.15, 1.35, 2.15, 1.2, 2.2, 1.4, -1.5, 0.05, -1.65),
    victory: P(-0.1, -0.3, 2.8, 0.35, 0.5, 1.9, 0.2, -0.1, -0.25, -0.05),
    cutin: P(0.08, 0.05, 1.35, 2.15, 1.2, 2.2, 0.3, -0.2, -0.3, -0.1),
    charge: P(0.2, 0.1, 1.35, 2.15, 1.2, 2.2, 0.6, -0.8, -0.5, -0.4),
    portrait: P(0.05, 0, 0.5, 1.9, 0.4, 1.9, 0.1, -0.05, -0.1, -0.05),
  };

  // ---------------- the element: flash (white light, stars, a little gold) ----------------
  function sparkle(x, y, n, sp, layer) {
    for (let i = 0; i < n; i++) FX.add({ type: 'star', x: x + U.rand(-12, 12), y: y + U.rand(-12, 12), vx: U.rand(-sp, sp), vy: U.rand(-sp, sp * 0.5), drag: 4, life: U.rand(0.18, 0.4), size: U.rand(8, 18), color: Math.random() < 0.7 ? FLASH_RGB : GOLD_RGB, rot: Math.random() * 6, add: true, layer: layer === undefined ? 1 : layer });
  }
  SL.Elements.flash = {
    rgb: FLASH_RGB, card: 'star', sfx: 'shutter',
    hit(x, y, p) { sparkle(x, y, Math.round(2 + 5 * p), 120 + 200 * p); if (p > 0.6) FX.ring(x, y, { r0: 10, r1: 70, life: 0.2, color: FLASH_RGB, w: 5 }); },
    jump(x, y) { sparkle(x, y - 4, 2, 70); },
    mote(x, y, vx, vy) { FX.add({ type: 'star', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 2, life: 0.35, size: 8, color: FLASH_RGB, rot: Math.random() * 6, add: true }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.flash = function (x, y, vx, vy) {
    if (Math.random() < 0.2) FX.add({ type: 'star', x, y, vx: vx * 0.1, vy: vy * 0.1, drag: 3, life: 0.25, size: U.rand(5, 9), color: FLASH_RGB, rot: Math.random() * 6, add: true });
  };
  // her sounds: a mechanical shutter, and an old flash whining up and going off
  const A = SL.Audio;
  if (A && A.SFX) {
    A.SFX.shutter = function (t, v) {
      v = v || 1;
      A.noise(t, 0.03, { type: 'highpass', f0: 2500, gain: 0.3 * v });
      A.noise(t + 0.06, 0.04, { type: 'bandpass', f0: 1800, q: 2, gain: 0.25 * v });
      A.tone(t, 0.05, { type: 'square', f0: 900, f1: 400, gain: 0.04 * v, lp: 3000 });
    };
    A.SFX.flashpop = function (t, v) {
      v = v || 1;
      A.tone(t, 0.22, { type: 'sine', f0: 1800, f1: 7000, gain: 0.025 * v });
      A.noise(t + 0.2, 0.12, { type: 'highpass', f0: 1200, gain: 0.35 * v });
      A.tone(t + 0.2, 0.1, { type: 'triangle', f0: 300, f1: 90, gain: 0.12 * v });
    };
  }

  // ---------------- look: a press hat, a bob, and the camera ----------------
  /** the cream fedora with a PRESS card in the band (head space: +x forward, +y up) */
  function hat(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
    ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * s;
    // crown, with a pinch in the top
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.moveTo(-10 * s, 6 * s);
    ctx.lineTo(-9 * s, 16 * s);
    ctx.quadraticCurveTo(-3 * s, 19 * s, 0, 16.5 * s);
    ctx.quadraticCurveTo(4 * s, 19.5 * s, 9.5 * s, 16 * s);
    ctx.lineTo(10.5 * s, 6 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // band
    ctx.fillStyle = BAND; ctx.fillRect(-10 * s, 6.5 * s, 20.5 * s, 3.4 * s);
    // brim, turned down a touch at the front
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.moveTo(-17 * s, 6.5 * s);
    ctx.quadraticCurveTo(0, 8.8 * s, 18 * s, 5.2 * s);
    ctx.quadraticCurveTo(20 * s, 3.5 * s, 17 * s, 3.2 * s);
    ctx.quadraticCurveTo(0, 5 * s, -16 * s, 4 * s);
    ctx.quadraticCurveTo(-19 * s, 4.8 * s, -17 * s, 6.5 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the PRESS card, tucked in the band
    ctx.save();
    ctx.translate(4.5 * s, 9 * s); ctx.rotate(-0.25);
    ctx.fillStyle = '#ffffff'; ctx.lineWidth = 1.4 * s;
    ctx.fillRect(-0.5 * s, 0, 8 * s, 6 * s); ctx.strokeRect(-0.5 * s, 0, 8 * s, 6 * s);
    ctx.fillStyle = INK; ctx.fillRect(0.6 * s, 3.4 * s, 5.8 * s, 1.2 * s);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(0.6 * s, 1.2 * s, 5.8 * s, 1.2 * s);
    ctx.restore();
    ctx.restore();
  }
  /** a short dark bob, behind the head */
  function bob(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
    ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-2 * s, 9 * s);
    ctx.quadraticCurveTo(-14 * s, 9 * s, -13.5 * s, -3 * s);
    ctx.quadraticCurveTo(-13 * s, -9 * s, -6 * s, -8.5 * s);
    ctx.lineTo(-3 * s, -2 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** the camera body at (x, y), lens to the front; zoom = how far the lens barrel is out */
  function camera(ctx, x, y, s, facing, fx) {
    fx = fx || {};
    ctx.save();
    ctx.translate(x, y); ctx.scale(facing, 1);
    ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
    // the lens barrel (telescopes out for Zoom Lens)
    const z = (fx.zoom || 0) / Math.max(0.5, s);
    if (z > 0.5) {
      const segs = 3;
      for (let i = segs - 1; i >= 0; i--) {
        const x0 = 10 * s + (z * i / segs) * s, len = (z / segs + 6) * s, r = (5.5 - i * 0.6) * s;
        ctx.fillStyle = i % 2 ? CAM : CAM_L; ctx.fillRect(x0, -r - 1 * s, len, 2 * r); ctx.strokeRect(x0, -r - 1 * s, len, 2 * r);
      }
      // the hood and the glass, out at the end
      const tx = 10 * s + z * s + 6 * s;
      ctx.fillStyle = CAM; ctx.beginPath(); ctx.moveTo(tx, -7 * s); ctx.lineTo(tx + 5 * s, -9.5 * s); ctx.lineTo(tx + 5 * s, 7.5 * s); ctx.lineTo(tx, 5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7fb6d9'; ctx.beginPath(); ctx.ellipse(tx + 5 * s, -1 * s, 2 * s, 7 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    }
    // body
    ctx.fillStyle = CAM;
    ctx.beginPath(); ctx.roundRect(-11 * s, -8 * s, 22 * s, 14 * s, 2.5 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = CHROME; ctx.fillRect(-11 * s, -8 * s, 22 * s, 3.2 * s); ctx.strokeRect(-11 * s, -8 * s, 22 * s, 3.2 * s);
    // flash unit on top
    ctx.fillStyle = CAM_L; ctx.fillRect(-7 * s, -15 * s, 11 * s, 7 * s); ctx.strokeRect(-7 * s, -15 * s, 11 * s, 7 * s);
    ctx.fillStyle = fx.flash > 0 ? '#ffffff' : '#f3ecd6'; ctx.fillRect(-5.5 * s, -13.6 * s, 8 * s, 4 * s);
    // lens (when it isn't out)
    if (z <= 0.5) { ctx.fillStyle = CAM_L; ctx.beginPath(); ctx.arc(10 * s, -1 * s, 5.5 * s, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7fb6d9'; ctx.beginPath(); ctx.arc(11.5 * s, -1 * s, 2.6 * s, 0, TAU); ctx.fill(); }
    // the red record light
    ctx.fillStyle = fx.rec > 0 ? '#ff3b3b' : '#6a2020'; ctx.beginPath(); ctx.arc(-7.5 * s, -1.5 * s, 1.5 * s, 0, TAU); ctx.fill();
    // flash going off
    if (fx.flash > 0) {
      const k = fx.flash;
      ctx.globalAlpha *= Math.min(1, k * 3);
      const g = ctx.createRadialGradient(-1.5 * s, -11.5 * s, 0, -1.5 * s, -11.5 * s, 40 * s * (0.6 + k));
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,250,230,0.7)'); g.addColorStop(1, 'rgba(255,250,230,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(-1.5 * s, -11.5 * s, 40 * s * (0.6 + k), 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  /** a polaroid: white card, picture developing from dark to the person in it */
  function polaroid(ctx, x, y, w, def, dev, t, rot) {
    const h = w * 1.2;
    ctx.save();
    ctx.translate(x, y); if (rot) ctx.rotate(rot);
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#fbfaf5'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, w * 0.04);
    ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeRect(-w / 2, -h / 2, w, h);
    const px = -w / 2 + w * 0.08, py = -h / 2 + w * 0.08, pw = w * 0.84, ph = w * 0.84;
    ctx.save();
    ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
    ctx.fillStyle = '#d9e4ea'; ctx.fillRect(px, py, pw, ph);
    if (def && dev > 0.05) SL.UI.portrait(ctx, def, px + pw / 2, py + ph * 0.6, pw * 0.36, t || 0, false);
    ctx.fillStyle = 'rgba(40,34,48,' + U.clamp(1 - dev, 0, 1).toFixed(3) + ')'; ctx.fillRect(px, py, pw, ph);
    ctx.restore();
    ctx.lineWidth = Math.max(1, w * 0.025); ctx.strokeRect(px, py, pw, ph);
    ctx.restore();
  }
  /** a newspaper front page with their photo on it */
  function paper(ctx, x, y, w, def, t, rot, head, sub) {
    const h = w * 0.66;
    ctx.save();
    ctx.translate(x, y); if (rot) ctx.rotate(rot);
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#f4efe2'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, w * 0.008);
    ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeRect(-w / 2, -h / 2, w, h);
    const k = w / 520;
    ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.font = 'bold ' + Math.round(26 * k) + "px Georgia, 'Times New Roman', serif";
    ctx.fillText('THE DAILY STICK', 0, -h / 2 + 34 * k);
    ctx.fillRect(-w / 2 + 14 * k, -h / 2 + 44 * k, w - 28 * k, 3 * k);
    ctx.font = "bold " + Math.round(58 * k) + "px 'Bangers', Impact, sans-serif";
    ctx.fillText(head || 'CAUGHT!', 0, -h / 2 + 104 * k);
    // the photo
    const px = -w / 2 + 24 * k, py = -h / 2 + 122 * k, pw = 200 * k, ph = 196 * k;
    ctx.fillStyle = '#d9e4ea'; ctx.fillRect(px, py, pw, ph);
    if (def) { ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip(); SL.UI.portrait(ctx, def, px + pw / 2, py + ph * 0.58, pw * 0.34, t || 0, false); ctx.restore(); }
    ctx.lineWidth = 2 * k; ctx.strokeRect(px, py, pw, ph);
    // columns of text nobody will read
    ctx.fillStyle = '#9a9384';
    for (let i = 0; i < 11; i++) { const ww = (i % 4 === 3 ? 150 : 250) * k; ctx.fillRect(px + pw + 20 * k, py + 8 * k + i * 17 * k, ww, 6 * k); }
    if (sub) { ctx.fillStyle = INK; ctx.font = 'bold ' + Math.round(15 * k) + "px Georgia, serif"; ctx.textAlign = 'left'; ctx.fillText(sub, px + pw + 20 * k, py - 6 * k, w / 2 - 40 * k); }
    ctx.restore();
  }
  /** a strap from her neck to the camera, and the camera in whichever hand has it */
  function gear(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx;
    ctx.save();
    ctx.globalAlpha = alpha;
    let cx, cy;
    if (fx.sling) {
      // swung out on its strap
      const ex = J.eF.x, ey = J.eF.y, hx = J.hF.x, hy = J.hF.y, L = Math.hypot(hx - ex, hy - ey) || 1;
      cx = hx + (hx - ex) / L * 34 * s; cy = hy + (hy - ey) / L * 34 * s;
      ctx.strokeStyle = BAND; ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(cx, cy); ctx.stroke();
    } else if (fx.camB) { cx = J.hB.x; cy = J.hB.y; } else { cx = J.hF.x; cy = J.hF.y; }
    if (!fx.sling) {
      ctx.strokeStyle = BAND; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(J.neck.x, J.neck.y + 2 * s); ctx.quadraticCurveTo((J.neck.x + cx) / 2 - J.fw.x * 4 * s, Math.max(J.neck.y, cy) + 8 * s, cx, cy); ctx.stroke();
    }
    camera(ctx, cx, cy - 2 * s, s * 0.95, J.facing || (J.fw.x >= 0 ? 1 : -1), fx);
    if (fx.pola) { const pw = (fx.pola.w || 24) * s; polaroid(ctx, J.hF.x + J.fw.x * 6 * s, J.hF.y - pw * 0.55, pw, fx.pola.def, fx.pola.dev, pup.t, fx.pola.rot || 0); }
    ctx.restore();
  }

  // ---------------- entities ----------------
  /** the flash: a white cone out of the camera */
  class Cone {
    constructor(x, y, dir, len) { this.kind = 'fx'; this.layer = 'front'; this.x = x; this.y = y; this.dir = dir; this.len = len; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 0.28) this.dead = true; }
    draw(ctx) {
      const a = 1 - this.t / 0.28, L = this.len * (0.7 + 0.3 * Math.min(1, this.t * 12));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(this.x, 0, this.x + this.dir * L, 0);
      g.addColorStop(0, 'rgba(255,255,255,' + (0.9 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,245,220,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.lineTo(this.x + this.dir * L, this.y - L * 0.55); ctx.lineTo(this.x + this.dir * L, this.y + L * 0.45); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  /** the viewfinder: four corner brackets that follow the foe, then lock */
  class Finder {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = o; const c = o.center(); this.x = c.x; this.y = c.y; this.t = 0; this.dead = false; this.locked = false; this.shot = 0; }
    update(dt) {
      this.t += dt;
      if (!this.locked) { const c = this.o.center(); this.x = U.damp(this.x, c.x, 9, dt); this.y = U.damp(this.y, c.y, 9, dt); }
      if (this.shot > 0) { this.shot += dt; if (this.shot > 0.35) this.dead = true; }
      if (this.t > 1.6) this.dead = true;
    }
    draw(ctx, m) {
      const w = 64, h = 86, x = this.x, y = this.y, k = Math.min(1, this.t * 6), a = this.shot > 0 ? 1 - this.shot / 0.35 : 1;
      const W = w * (1.5 - 0.5 * k), H = h * (1.5 - 0.5 * k), c = 16;
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'square';
      for (const [col, lw] of [[INK, 6], [this.locked ? '#ff5a4a' : '#ffffff', 3]]) {
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath();
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const px = x + sx * W, py = y + sy * H;
          ctx.moveTo(px - sx * c, py); ctx.lineTo(px, py); ctx.lineTo(px, py - sy * c);
        }
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke();
      }
      if (this.locked && this.shot <= 0 && Math.floor(m.t * 8) % 2) { ctx.fillStyle = '#ff3b3b'; ctx.beginPath(); ctx.arc(x - W + 12, y - H - 14, 6, 0, TAU); ctx.fill(); }
      if (this.shot > 0) { ctx.globalAlpha = a * 0.7; ctx.fillStyle = '#ffffff'; ctx.fillRect(x - W, y - H, W * 2, H * 2); }
      ctx.restore();
    }
  }
  /** a polaroid that pops out of the camera and flutters to the floor */
  class Print {
    constructor(x, y, dir, def) { this.kind = 'fx'; this.layer = 'front'; this.x = x; this.y = y; this.vx = dir * U.rand(60, 140); this.vy = -U.rand(260, 360); this.rot = 0; this.vr = dir * U.rand(2, 5); this.def = def; this.t = 0; this.dead = false; }
    update(dt) {
      this.t += dt;
      this.vy += 900 * dt; this.vy = Math.min(this.vy, 120 + Math.sin(this.t * 7) * 40);
      this.vx = U.damp(this.vx, Math.sin(this.t * 5) * 60, 2, dt);
      this.x += this.vx * dt; this.y += this.vy * dt; this.rot += this.vr * dt; this.vr = U.damp(this.vr, Math.sin(this.t * 4) * 2, 2, dt);
      if (this.y > -6) { this.y = -6; this.vy = 0; this.vx = 0; this.vr = 0; }
      if (this.t > 1.8) this.dead = true;
    }
    draw(ctx, m) {
      ctx.save(); ctx.globalAlpha = Math.min(1, (1.8 - this.t) * 3);
      polaroid(ctx, this.x, this.y, 26, this.def, Math.min(1, this.t * 1.2), m ? m.t : 0, this.rot);
      ctx.restore();
    }
  }
  /** a camera on a little tripod with the shutter held open: it draws the foe's path in light */
  class Exposure {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.o = f.opp; this.x = x; this.t = 0; this.dead = false; this.pts = []; this.len = 0; this.open = 2.2; this.n = -1; this.i = 0; this.ht = 0; this.fade = 0; }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = this.o;
      if (m.phase !== 'fight' && this.n < 0) { this.dead = true; return; }
      if (this.t < this.open) {
        if (o.hp > 0 && o.state !== 'ultVictim') {
          const c = o.center(), last = this.pts[this.pts.length - 1];
          if (!last || Math.hypot(c.x - last.x, c.y - last.y) > 4) { if (last) this.len += Math.hypot(c.x - last.x, c.y - last.y); this.pts.push({ x: c.x, y: c.y }); }
        }
        return;
      }
      if (this.n < 0) {
        // the shutter closes: everywhere they went is in the picture
        this.n = Math.min(8, Math.floor(this.len / 110));
        Au().play('shutter', 1);
        FX.ring(this.x, -70, { r0: 10, r1: 90, life: 0.25, color: FLASH_RGB, w: 6 });
        if (this.n === 0) say(this.x, -170, 'UNDEREXPOSED', '#d7d0c4', 22);
        else say(o.x, o.y - 190, this.n >= 6 ? 'MOTION BLUR!' : 'EXPOSED x' + this.n, '#fff3d6', this.n >= 6 ? 32 : 24);
      }
      if (this.i < this.n) {
        this.ht -= dt;
        if (this.ht <= 0 && o.hp > 0 && m.phase === 'fight' && !m.cine && o.state !== 'ultVictim') {
          this.ht = 0.07;
          const last = this.i === this.n - 1, p = this.pts[Math.floor((this.i + 0.5) / this.n * (this.pts.length - 1))] || o.center();
          sparkle(p.x, p.y, 4, 120);
          const c = o.center();
          o.takeHit({ dmg: 7, kb: last ? [260, -240] : [0, 0], stun: last ? 0.45 : 0.18, launch: last && this.n >= 5, unblockable: true, clash: false, element: 'flash', x: f.x, kbDir: U.sign(o.x - f.x) || f.facing }, f, c.x, c.y);
          this.i++;
        } else if (o.hp <= 0 || m.phase !== 'fight') this.i = this.n;
        return;
      }
      this.fade += dt;
      if (this.fade > 0.5) this.dead = true;
    }
    draw(ctx, m) {
      const a = this.n >= 0 ? Math.max(0, 1 - this.fade / 0.5) : 1;
      // the light trail
      if (this.pts.length > 1) {
        ctx.save(); ctx.globalAlpha = a * 0.75; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.globalCompositeOperation = 'lighter';
        for (const [col, w] of [['rgba(228,95,76,0.5)', 22], ['rgba(255,240,215,0.85)', 7]]) {
          ctx.strokeStyle = col; ctx.lineWidth = w;
          ctx.beginPath(); this.pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
        }
        ctx.restore();
      }
      // the tripod and the camera on it
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
      const x = this.x;
      ctx.beginPath(); ctx.moveTo(x, -46); ctx.lineTo(x - 16, 0); ctx.moveTo(x, -46); ctx.lineTo(x + 16, 0); ctx.moveTo(x, -46); ctx.lineTo(x + 3, 0); ctx.stroke();
      camera(ctx, x, -54, 1, U.sign(this.o.x - x) || 1, { rec: this.n < 0 && Math.floor(this.t * 4) % 2 ? 1 : 0 });
      if (this.n < 0) {
        ctx.font = "bold 13px 'Courier New', monospace"; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 3; ctx.strokeStyle = INK;
        const s = (this.open - this.t).toFixed(1) + 's';
        ctx.strokeText(s, x, -82); ctx.fillText(s, x, -82);
      }
      ctx.restore();
    }
  }
  /** the tripod she vaults on: planted, then folding back down */
  class Pole {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.x = x; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 1.0) this.dead = true; }
    draw(ctx) {
      const f = this.f, J = f.pup.J, a = Math.min(1, (1.0 - this.t) * 4);
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
      if (this.t < 0.32) {
        // vaulting: the tripod is one long pole from her hands to the floor
        for (const [c, w] of [[INK, 6], [CHROME, 3]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo((J.hF.x + J.hB.x) / 2, (J.hF.y + J.hB.y) / 2); ctx.lineTo(this.x, 0); ctx.stroke(); }
      } else {
        const k = Math.min(1, (this.t - 0.32) * 5), h = 70 * (1 - 0.3 * k);
        for (const [c, w] of [[INK, 5], [CHROME, 2.5]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(this.x, -h); ctx.lineTo(this.x - 18 * k, 0); ctx.moveTo(this.x, -h); ctx.lineTo(this.x + 18 * k, 0); ctx.moveTo(this.x, -h); ctx.lineTo(this.x + 2, 0); ctx.stroke(); }
      }
      ctx.restore();
    }
  }

  const ICON = {
    flash: (ctx, s) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 0.16 : 0.42; ctx.lineTo(Math.cos(a) * r * s, Math.sin(a) * r * s); } ctx.closePath(); ctx.fill(); },
    snap: (ctx, s) => { ctx.lineWidth = 0.08 * s; const c = 0.14; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(x * 0.36 * s - x * c * s, y * 0.36 * s); ctx.lineTo(x * 0.36 * s, y * 0.36 * s); ctx.lineTo(x * 0.36 * s, y * 0.36 * s - y * c * s); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 0, 0.1 * s, 0, TAU); ctx.fill(); },
    zoom: (ctx, s) => { ctx.fillRect(-0.42 * s, -0.16 * s, 0.26 * s, 0.32 * s); ctx.fillRect(-0.14 * s, -0.12 * s, 0.3 * s, 0.24 * s); ctx.fillRect(0.18 * s, -0.2 * s, 0.22 * s, 0.4 * s); },
    tripod: (ctx, s) => { ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(0, -0.2 * s); ctx.lineTo(-0.3 * s, 0.4 * s); ctx.moveTo(0, -0.2 * s); ctx.lineTo(0.3 * s, 0.4 * s); ctx.moveTo(0, -0.2 * s); ctx.lineTo(0, 0.4 * s); ctx.stroke(); ctx.fillRect(-0.2 * s, -0.42 * s, 0.4 * s, 0.24 * s); },
    expo: (ctx, s) => { ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(-0.4 * s, 0.3 * s); ctx.bezierCurveTo(-0.2 * s, -0.5 * s, 0.1 * s, 0.5 * s, 0.4 * s, -0.3 * s); ctx.stroke(); ctx.beginPath(); ctx.arc(0.4 * s, -0.3 * s, 0.08 * s, 0, TAU); ctx.fill(); },
  };

  const abilities = [
    {
      id: 'flash', name: 'Flash', cd: 5.5,
      desc: 'Holds the camera up and lets the flash off in their face. Anyone in front of her is BLINDED for a while: they can\'t guard, and they lose track of where she is. A guard doesn\'t help against a flash.',
      icon: ICON.flash,
      ai: { range: [0, 300], w: 0.9, cond: (f, o) => !(o.blind > 0) },
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.3; } },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.12 ? K.shoot : K.flashUp, t < 0.12 ? 28 : 36);
        if (f.at(0.02)) Au().play('flashpop', 0.9);
        if (f.at(0.14)) {
          const J = f.pup.J, o = f.opp, x0 = J.hF.x, y0 = J.hF.y - 12;
          f.pup.fx.flash = 1;
          m.addEnt(new Cone(x0, y0, f.facing, 330));
          sparkle(x0, y0, 6, 160);
          const dx = (o.x - f.x) * f.facing;
          if (dx > -20 && dx < 320 && Math.abs(o.y - f.y) < 170 && o.hp > 0) {
            const res = o.takeHit({ dmg: 6, kb: [80, -20], stun: 0.35, unblockable: true, clash: false, element: 'flash', x: f.x, kbDir: f.facing }, f, o.x, o.y - 100);
            if (res) { o.blind = Math.max(o.blind || 0, 1.8); o.blindX = f.x; }
            if (res === 'hit') say(o.x, o.y - 180, 'BLINDED!', '#fff6d8', 28);
          }
        }
        if (f.pup.fx.flash > 0) f.pup.fx.flash = Math.max(0, f.pup.fx.flash - dt * 4);
        if (t >= 0.42) { f.grav = 1; f.pup.fx.flash = 0; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.fx.flash = 0; },
    },
    {
      id: 'snap', name: 'Snapshot', cd: 6,
      desc: 'Frames the foe in her viewfinder, and takes the picture. You can\'t block a photograph: the only way out is to get out of the frame before it clicks. A BLINDED foe makes the front page, and that hurts a lot more.',
      icon: ICON.snap,
      ai: { range: [140, 720], w: 1.0, cond: (f, o, d, dy) => Math.abs(dy) < 220 },
      start(f, m) { f.vx = 0; f.d.fd = m.addEnt(new Finder(f, f.opp)); Au().play('click', 0.5); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, fd = d.fd;
        f.vx = U.damp(f.vx, 0, 12, dt);
        f.face();
        f.pose(f.onGround ? (t < 0.3 ? K.shoot : K.shootLow) : K.shoot, 18);
        if (t >= 0.45 && !fd.locked) { fd.locked = true; Au().play('tick', 0.7); }
        if (f.at(0.66)) {
          fd.shot = 0.001;
          f.pup.fx.flash = 0.6;
          Au().play('shutter', 1);
          const c = o.center(), inFrame = Math.abs(c.x - fd.x) < 66 && Math.abs(c.y - fd.y) < 90;
          if (inFrame && o.hp > 0 && o.state !== 'ultVictim') {
            const blind = o.blind > 0, J = f.pup.J;
            const res = o.takeHit({ dmg: blind ? 30 : 18, kb: blind ? [360, -360] : [200, -120], stun: blind ? 0.7 : 0.5, launch: blind, heavy: blind, unblockable: true, clash: false, element: 'flash', x: f.x, kbDir: f.facing }, f, c.x, c.y);
            if (res === 'hit') {
              sparkle(c.x, c.y, 10, 260);
              m.addEnt(new Print(J.hF.x, J.hF.y - 20, -f.facing, o.def));
              Au().play('whirr', 0.4);
              if (blind) { say(o.x, o.y - 200, 'FRONT PAGE!', '#fff3d6', 36); m.flash(FLASH_RGB, 0.35); }
              else say(o.x, o.y - 190, 'GOT IT!', '#ffffff', 26);
            }
          } else say(fd.x, fd.y - 110, 'BLURRY', '#d7d0c4', 22);
        }
        if (f.pup.fx.flash > 0) f.pup.fx.flash = Math.max(0, f.pup.fx.flash - dt * 4);
        return t >= 0.86;
      },
      cancel(f) { if (f.d.fd) f.d.fd.dead = true; f.pup.fx.flash = 0; },
    },
    {
      id: 'zoom', name: 'Zoom Lens', cd: 3.5,
      desc: 'Racks the zoom lens all the way out: it shoots out of the camera across half the stage and cracks the foe on the nose. Works in the air.',
      icon: ICON.zoom,
      ai: { range: [110, 300], w: 0.9, poke: true },
      start(f) { f.vx *= 0.3; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.4; } },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(K.shoot, 30);
        const out = t < 0.08 ? 0 : t < 0.18 ? (t - 0.08) / 0.1 : t < 0.26 ? 1 : Math.max(0, 1 - (t - 0.26) / 0.12);
        f.pup.fx.zoom = 200 * U.ease.out(out);
        if (f.at(0.08)) Au().play('whirr', 0.7);
        if (f.at(0.17)) {
          f.hitbox({ ox: 40 + 190, oy: -84, hw: 46, hh: 34, life: 0.08, dmg: 16, kb: [300, -80], stun: 0.38, element: 'flash' });
          Au().play('thunk', 0.6);
        }
        if (t >= 0.4) { f.grav = 1; f.pup.fx.zoom = 0; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; f.pup.fx.zoom = 0; },
    },
    {
      id: 'tripod', name: 'Tripod Vault', cd: 6.5,
      desc: 'Jams the tripod into the floor, pole-vaults clean over the foe and drops on them from the other side. It comes down behind a guard.',
      icon: ICON.tripod,
      ai: { range: [120, 520], w: 0.8, ground: true, gb: true },
      ground: true,
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, W = m.arena.width;
        if (t < 0.14) {
          f.pose(K.plant, 30);
          if (f.at(0.08)) { m.addEnt(new Pole(f, f.x + f.facing * 46)); Au().play('clang', 0.5); }
          return false;
        }
        if (!d.up) {
          d.up = true; d.side = U.sign(o.x - f.x) || f.facing;
          const tx = U.clamp(o.x + d.side * 70, 40, W - 40);
          f.vy = -1150; f.onGround = false;
          f.vx = U.clamp((tx - f.x) / 0.42, -1400, 1400);
          Au().play('whoosh', 0.8);
        }
        if (!d.dive) {
          f.pose(K.vault, 22);
          const crossed = U.sign(o.x - f.x) !== d.side;
          if ((crossed && t > 0.32) || t > 0.62 || (f.vy > 0 && t > 0.3)) {
            d.dive = true; d.dt0 = t;
            f.facing = U.sign(o.x - f.x) || -d.side;
            f.vx = f.facing * 160; f.vy = 1300;
            f.hitbox({ ox: 16, oy: -24, hw: 52, hh: 56, life: 0.45, dmg: 22, kb: [380, -440], launch: true, heavy: true, element: 'flash' });
          }
          return false;
        }
        f.pose(f.onGround ? K.shootLow : K.dive, 30);
        if (f.onGround && !d.land) { d.land = t; FX.dust(f.x, 0, 8); m.cam.shake(5); Au().play('land', 0.8); f.vx = 0; }
        return (d.land !== undefined && t - d.land > 0.16) || t > 1.4;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'expo', name: 'Long Exposure', cd: 10,
      desc: 'Sets a second camera on a tripod and holds the shutter open for two seconds. Everywhere the foe goes in that time is drawn in light, and when it closes, they get hit once for every stretch of it. Standing still is safe. Standing still is also very easy to photograph.',
      icon: ICON.expo,
      ai: { setup: true, range: [160, 1200], w: 0.5, ground: true, cond: (f) => !(f.expo && !f.expo.dead) },
      ground: true,
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.pose(t < 0.14 ? K.plant : K.tip, 24);
        if (f.at(0.14)) {
          const W = m.arena.width;
          if (f.expo && !f.expo.dead) f.expo.dead = true;
          f.expo = m.addEnt(new Exposure(f, U.clamp(f.x + f.facing * 40, 30, W - 30)));
          Au().play('click', 0.8); Au().play('tick', 0.6);
        }
        return t >= 0.36;
      },
    },
  ];

  // ---------------- ultimate: FRONT PAGE ----------------
  /** screen-space: the newspaper spinning in at the end */
  class Headline {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.dead = false; }
    update(dt, m) { if (m.cine !== this.c || this.c.d.over > 0.5) this.dead = true; }
    draw(ctx, m) {
      const d = this.c.d;
      if (!(d.paper > 0)) return;
      const k = Math.min(1, d.paper / 0.45), a = d.over > 0 ? Math.max(0, 1 - d.over / 0.5) : 1;
      m.cam.screen(ctx);
      ctx.save(); ctx.globalAlpha = a;
      paper(ctx, 640, 330, 560 * U.ease.out(k), this.c.o.def, m.t, (1 - U.ease.out(k)) * TAU * 2 - 0.06, 'CAUGHT!', 'EXCLUSIVE PHOTOS INSIDE');
      ctx.restore();
      m.cam.world(ctx);
    }
  }
  const ultimate = {
    name: 'Front Page',
    kanji: '一面',
    desc: 'The lights go out and the flash starts going off: and in every flash she\'s somewhere else, already hitting them. Then one last picture, for the front page. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.fillRect(-0.4 * s, -0.3 * s, 0.8 * s, 0.6 * s); ctx.clearRect(-0.32 * s, -0.12 * s, 0.26 * s, 0.34 * s); },
    start(c, m) {
      const f = c.f, o = c.o, W = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, cx: U.clamp((f.x + o.x) / 2, 300, W - 300), paper: 0, over: 0, n: 0 };
      m.addEnt(new Headline(c));
      Au().play('flashpop', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const ox = d.cx + dir * 90;
      if (f.pup.fx.flash > 0) f.pup.fx.flash = Math.max(0, f.pup.fx.flash - dt * 5);
      // ---- the lights go down; she lifts the camera ----
      if (t < 0.5) {
        m.gradeT.dark = Math.min(0.75, t * 2);
        o.x = U.damp(o.x, ox, 8, dt); o.y = U.damp(o.y, 0, 10, dt); o.onGround = true; o.pup.set(PO.idle, 8); o.facing = -dir;
        f.x = U.damp(f.x, d.cx - dir * 160, 8, dt); f.y = 0; f.facing = dir;
        f.pose(K.shoot, 16);
        m.focus = { x: d.cx, y: -100, z: 1.1, k: 6 };
        return false;
      }
      // ---- strobe: every flash, she's somewhere new, mid-blow ----
      const SPOTS = [[-1, 0, K.jab1], [1, 0, K.back1], [-1, -150, K.airKick], [1, -60, K.sling1], [-1, 0, K.jab1], [1, -190, K.dive]];
      if (t < 3.0) {
        m.gradeT.dark = 0.75;
        const i = Math.floor((t - 0.5) / 0.4);
        if (i !== d.n && i < SPOTS.length) {
          d.n = i;
          const [side, y, pose] = SPOTS[i];
          f.x = o.x + side * dir * -70; f.y = y; f.facing = U.sign(o.x - f.x) || dir; f.onGround = y >= 0;
          f.pup.snap(pose); f.pup.fx.flash = 1;
          m.flash('255,255,255', 0.85);
          Au().play('flashpop', 0.6); Au().play('shutter', 0.9);
          m.ultHit(c, 6, { stop: 0.05, shake: 6, sfx: 'punch', power: 0.7 });
          sparkle(o.x, o.y - 70, 8, 260);
          SL.copyPose(o._tmp2, i % 2 ? PO.hurt : PO.hurt2); o._tmp2[10] = (i % 2 ? 1 : -1) * 0.25; o.pup.snap(o._tmp2);
        }
        f.vx = 0; f.vy = 0;
        o.x = U.damp(o.x, ox, 6, dt);
        m.focus = { x: o.x, y: -110, z: 1.25, k: 8 };
        return false;
      }
      // ---- and one last picture, for the front page ----
      if (cross(3.0)) { f.x = o.x - dir * 190; f.y = 0; f.onGround = true; f.facing = dir; f.pup.snap(K.shoot); m.gradeT.dark = 0.4; Au().play('flashpop', 1); }
      f.pose(t < 3.5 ? K.shoot : K.victory, 14);
      if (cross(3.25)) {
        f.pup.fx.flash = 1;
        m.flash('255,255,255', 1);
        Au().play('shutter', 1.2); Au().play('boom', 0.6);
        m.ultFinish(c, 30, dir * 820, -720);
        sparkle(o.x, o.y - 70, 30, 520);
        d.paper = 0.001;
      }
      if (d.paper > 0) { d.paper += dt; if (cross(3.5)) Au().play('whoosh', 0.8); }
      if (t > 3.3) m.gradeT.dark = Math.max(0, 0.4 - (t - 3.3));
      if (t > 4.6) d.over = t - 4.6;
      m.focus = { x: d.cx, y: -110, z: 1.0, k: 4 };
      if (t >= 5.1) { d.over = 1; return true; }
      return false;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 120, trail: 'handF', trailT: [0.04, 0.12],
      keys: [[0, K.jab0], [0.07, K.jab1, U.ease.out], [0.16, K.jab1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 60, oy: -70, hw: 44, hh: 34, dmg: 18, kb: [150, -30], stun: 0.32 }],
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 130, trail: 'handF', trailT: [0.05, 0.14],
      keys: [[0, K.back0], [0.08, K.back1, U.ease.out], [0.19, K.back1], [0.3, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 58, oy: -70, hw: 44, hh: 36, dmg: 20, kb: [210, -50], stun: 0.34 }],
    },
    {
      dur: 0.52, cancel: 0.34, lunge: 170, trail: 'handF', trailT: [0.12, 0.28],
      keys: [[0, K.sling0], [0.14, K.sling0], [0.21, K.sling1, U.ease.out], [0.4, K.sling1], [0.52, K.idle]],
      hits: [{ t: 0.21, life: 0.09, ox: 84, oy: -80, hw: 56, hh: 48, dmg: 32, kb: [440, -520], launch: true, heavy: true }],
      fx(f, t) {
        f.pup.fx.sling = t > 0.06 && t < 0.46 ? 1 : 0;
        if (f.at(0.21)) { Au().play('whoosh', 0.6); const J = f.pup.J; sparkle(J.hF.x + f.facing * 30, J.hF.y, 3, 120); }
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.5, trail: 'footF', trailT: [0.06, 0.24],
    keys: [[0, K.sling0], [0.1, K.sling0], [0.16, K.airKick, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.15, life: 0.1, ox: 44, oy: -36, hw: 54, hh: 44, dmg: 26, kb: [320, -180], stun: 0.4 }],
    fx(f) { if (f.at(0.15)) Au().play('whoosh', 0.5); },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = Math.abs(c.dy || 0);
    const guarding = o.state === 'block' || o.state === 'blockstun';
    // a blinded foe: get the front page
    if (o.blind > 0 && dist > 130 && dist < 700 && dy < 200 && ai.ok(SNAP) && r < 0.8) { ai.press('ab', SNAP); return true; }
    // close enough to see the whites of their eyes: flash them
    if (dist < 280 && !(o.blind > 0) && ai.ok(FLASH) && r < 0.5) { ai.press('ab', FLASH); return true; }
    // a guard: go over it
    if (guarding && f.onGround && dist > 120 && dist < 500 && ai.ok(TRIPOD) && r < 0.55) { ai.press('ab', TRIPOD); return true; }
    // open the shutter from range, and make them choose between moving and being photographed
    if (dist > 220 && f.onGround && ai.ok(EXPO) && !(f.expo && !f.expo.dead) && r < 0.35) { ai.press('ab', EXPO); return true; }
    // a still foe at range is a photo
    if (dist > 300 && dist < 700 && dy < 200 && ai.ok(SNAP) && r < 0.3) { ai.press('ab', SNAP); return true; }
    if (dist > 110 && dist < 300 && ai.ok(ZOOM) && r < 0.4) { ai.press('ab', ZOOM); return true; }
    if (dist > 220 && dist < 480 && f.onGround && ai.ok(TRIPOD) && r < 0.15) { ai.press('ab', TRIPOD); return true; }
    return false;
  }

  const introKeys = [[0, K.shootLow], [0.55, K.shootLow], [0.8, K.shoot, U.ease.out], [1.3, K.tip], [1.7, K.idle]];

  const SHUTTER = {
    id: 'shutter',
    name: 'SHUTTER',
    title: 'The Clear Shot',
    kanji: '写',
    element: 'flash',
    elementRGB: CORAL_RGB,
    ghostColor: 'rgb(228,95,76)',
    trailRGB: '255,214,190',
    bio: 'For eleven years she has worked the press pit at the edge of the arena, trying to get one clear photo of Sikle. She has four thousand of them. Every single one is a red blur. She came out of the pit to see if he looks any different from in here.',
    unlock: {
      hint: 'Pledge to Sikle before the bracket and watch him win the whole tournament. Somebody in the press pit has spent eleven years trying to get one clear photo of him.',
      when: (ev) => ev.type === 'match' && !!ev.final && ev.bet === 'sikle' && ev.winner === 'sikle',
    },
    style: { color: CORAL, colorBack: CORAL_B, glowRGB: CORAL_RGB, width: 5.4 },
    colors: { main: '#e05a47', light: '#ffe1d9', dark: '#6b2017' },
    stats: { hp: 1260, speed: 520, jump: 1100 },
    dash: { speed: 1400, dur: 0.18, cd: 0.55, air: 1 },
    ai: { range: [60, 260], abilityRate: 1.25, retreat: 0.25, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back: bob, hair: hat, front: gear },
    ambient(f, dt) {
      f.dmgMult = KIT;
      const fx = f.pup.fx;
      if (f.state !== 'attack') fx.sling = 0;
      if (f.state !== 'ability' && f.state !== 'ult') { fx.zoom = 0; if (fx.flash > 0) fx.flash = Math.max(0, fx.flash - dt * 4); }
    },
    dashFx(f) { sparkle(f.x, f.y - 60, 3, 100); Au().play('click', 0.25); },
    jumpFx(f) { sparkle(f.x, f.y - 4, 2, 70); },
    intro(f, tmp, t) {
      // she's crouched at the edge of the ring taking pictures of everyone, and then she remembers she's in it
      SL.samplePose(introKeys, t, tmp);
      const fx = f.pup.fx;
      if (fx.flash > 0) fx.flash = Math.max(0, fx.flash - 1 / 60 * 5);
      for (const at of [0.15, 0.35, 0.55]) if (f.at(at)) { fx.flash = 1; Au().play('shutter', 0.6); }
      if (f.at(1.3)) { Au().play('pop', 0.4); if (!SL.Settings.get('hideCallouts')) FX.text(f.x, f.y - 200, 'Oh! Right. Me.', '#ffe1d9', 24); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.8 ? K.shoot : K.victory);
      if (f.at(0.35)) { f.pup.fx.flash = 1; Au().play('shutter', 0.8); sparkle(f.x + f.facing * 30, f.y - 110, 6, 140); }
      if (f.pup.fx.flash > 0) f.pup.fx.flash = Math.max(0, f.pup.fx.flash - 1 / 60 * 4);
    },
  };

  SL.Roster.push(SHUTTER);
  SL.ShutterKit = { K, hat, bob, camera, gear, polaroid, paper, sparkle, Cone, CORAL, CORAL_B, CREAM, CREAM_D, BAND, CAM, CORAL_RGB, FLASH_RGB, GOLD_RGB };
})();
