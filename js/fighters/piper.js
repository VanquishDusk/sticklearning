/* =====================================================================
   PIPER — The Charmer (unlocked by beating THE COIL)
   She played a wooden pipe on the street outside the arena for coins,
   and every time she played, the ground under the arena hummed back.
   When THE COIL went down, it didn't die: it sank under the line and
   went quiet, and the only thing that could still bring it up was her
   tune. It left her one of its hatchlings, too. It rides on her
   shoulders and bites people.
   A teal stickwoman with a long dark braid, a wooden pipe, and a little
   serpent (PIP) draped around her neck.
   Gimmick:
   - THE PIPE: she plays it, and serpents come up out of the floor
     wherever she points. Her tune can CHARM a foe on its feet.
   - PIP: the hatchling on her shoulders strikes out of her combo, wraps
     a foe up and bites them.
   - SHED: hit her at the right moment and you hit an empty skin; she
     comes up out of the floor behind you.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 3.1;
  const BODY = '#2f8f7f', BODY_B = '#226c60', HAIR = '#1f2826', GOLD = '#e0b54a', WOOD = '#9a6a3c', WOOD_D = '#6e4a28';
  const T_RGB = '64,168,148', VEN_RGB = '170,214,60', GOLD_RGB = '255,210,90';
  const SN = '#2f6f68', SN_D = '#1f4d48', BELLY = '#efe4c8', SPIKE = '#173a36';
  const RISE = 0, LULL = 1, SKIM = 2, WRAP = 3, SHED = 4;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  const CA = () => (SL.Bosses && SL.Bosses.art && SL.Bosses.art.coil) || null;

  // ---------------- poses ----------------
  const K = {
    idle: P(0.08, -0.05, 0.95, 1.6, 0.5, 1.7, 0.35, -0.45, -0.3, -0.25),
    play: P(0.02, 0.1, 1.05, 2.25, 0.75, 2.3, 0.28, -0.3, -0.28, -0.2),
    playUp: P(-0.2, -0.35, 1.7, 1.9, 1.3, 2.0, 0.3, -0.3, -0.3, -0.2),
    point: P(0.12, 0, 1.6, 0.0, 0.6, 1.8, 0.45, -0.45, -0.4, -0.2),
    stamp: P(0.3, 0.15, 0.9, 0.4, 0.5, 1.6, 1.3, -1.6, -0.3, -0.3),
    jab0: P(0.05, 0, 0.8, 1.9, 0.5, 1.8, 0.4, -0.4, -0.35, -0.2),
    jab1: P(0.3, 0.05, 1.6, 0.05, 0.6, 1.7, 0.55, -0.35, -0.5, -0.1),
    swing0: P(-0.15, -0.1, 2.6, 0.3, 0.4, 1.5, 0.4, -0.4, -0.35, -0.2),
    swing1: P(0.4, 0.15, 0.9, 0.1, 0.8, 1.4, 0.6, -0.4, -0.5, -0.1),
    bite0: P(-0.2, -0.2, 0.6, 1.4, 0.4, 1.4, 0.4, -0.4, -0.35, -0.2),
    bite1: P(0.45, 0.2, 0.5, 1.0, 0.3, 1.2, 0.7, -0.7, -0.55, -0.15),
    airA: P(-0.2, -0.3, 2.8, 0.3, 2.2, 0.5, 0.8, -1.4, 0.2, -1.0),
    airB: P(0.5, 0.3, 0.6, 0.1, 0.4, 0.6, 0.9, -1.2, 0.0, -0.8),
    coil: P(0.55, 0.3, 0.6, 1.9, 0.4, 2.0, 1.25, -2.0, -0.3, -1.5),
    cutin: P(0.02, 0.05, 1.05, 2.25, 0.75, 2.3, 0.3, -0.3, -0.3, -0.2),
    charge: P(-0.1, -0.2, 1.4, 2.0, 1.0, 2.1, 0.5, -0.8, -0.5, -0.5),
    portrait: P(0.05, -0.05, 1.0, 2.2, 0.7, 2.2, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.1, -0.3, 2.9, 0.15, 0.7, 1.7, 0.3, -0.2, -0.3, -0.2),
    bow: P(0.9, 0.4, 0.5, 0.4, -0.6, 0.5, 0.15, -0.1, -0.2, -0.1),
    sway: P(0.0, 0.12, 1.05, 2.25, 0.75, 2.3, 0.2, -0.1, -0.2, -0.1),
  };

  // ---------------- the element: charm (teal and gold, music notes) ----------------
  function notes(x, y, n, sp, layer) {
    for (let i = 0; i < n; i++) FX.add({ type: 'note', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-sp, sp), vy: U.rand(-sp, -sp * 0.2), drag: 2, life: U.rand(0.4, 0.8), size: U.rand(6, 9), color: Math.random() < 0.6 ? T_RGB : GOLD_RGB, add: false, layer: layer === undefined ? 1 : layer });
  }
  function venom(x, y, n, sp) {
    for (let i = 0; i < n; i++) FX.add({ type: 'glow', x: x + U.rand(-6, 6), y: y + U.rand(-6, 6), vx: U.rand(-sp, sp), vy: U.rand(-sp, sp * 0.3), drag: 3, life: U.rand(0.25, 0.45), size: U.rand(5, 9), size1: 1, color: VEN_RGB });
  }
  SL.Elements.charm = {
    rgb: T_RGB, card: 'mote', sfx: 'crunch',
    hit(x, y, p) { FX.sparks(x, y, Math.round(3 + 5 * p), T_RGB); if (p > 0.5) notes(x, y, 2, 120); },
    jump(x, y) { FX.dust(x, y, 2); },
    mote(x, y, vx, vy) { FX.add({ type: 'note', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 2, life: 0.4, size: 6, color: T_RGB, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.charm = function (x, y, vx, vy) {
    if (Math.random() < 0.1) FX.add({ type: 'note', x, y, vx: vx * 0.1, vy: vy * 0.1 - 30, drag: 3, life: 0.35, size: 6, color: T_RGB, add: false });
  };

  // ---------------- drawing ----------------
  const W = (J, x, y) => ({ x: J.head.x + J.fw.x * x * J.s + J.up.x * y * J.s, y: J.head.y + J.fw.y * x * J.s + J.up.y * y * J.s });
  const off = (p, J, x, y) => ({ x: p.x + J.fw.x * x * J.s + J.up.x * y * J.s, y: p.y + J.fw.y * x * J.s + J.up.y * y * J.s });
  /** points along a quadratic curve */
  function quad(a, c, b, n) {
    const out = [];
    for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push({ x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }); }
    return out;
  }
  /** a snake's body through these points (tail first): ink, scales, belly, a spot every so often */
  function tube(ctx, pts, r0, r1, flash) {
    const n = pts.length;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < n; i++) {
        const r = U.lerp(r0, r1, i / (n - 1));
        ctx.strokeStyle = pass ? (flash ? '#9fd3c6' : SN) : INK;
        ctx.lineWidth = 2 * r + (pass ? 0 : 4);
        ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
      }
    }
    for (let i = 1; i < n; i++) {
      const a = pts[i - 1], b = pts[i], r = U.lerp(r0, r1, i / (n - 1));
      let tx = b.x - a.x, ty = b.y - a.y; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
      let nx = -ty, ny = tx; if (ny < 0) { nx = -nx; ny = -ny; }
      ctx.strokeStyle = BELLY; ctx.lineWidth = r * 0.7;
      ctx.beginPath(); ctx.moveTo(a.x + nx * r * 0.45, a.y + ny * r * 0.45); ctx.lineTo(b.x + nx * r * 0.45, b.y + ny * r * 0.45); ctx.stroke();
      if (i % 3 === 0) { ctx.fillStyle = SN_D; ctx.beginPath(); ctx.ellipse(a.x - nx * r * 0.3, a.y - ny * r * 0.3, r * 0.34, r * 0.22, Math.atan2(ty, tx), 0, TAU); ctx.fill(); }
    }
    ctx.restore();
  }
  /** Pip's head (or any small serpent's): the Coil's own head, small */
  function snakeHead(ctx, x, y, ang, s, o) {
    const A = CA();
    if (A) { A.drawHead(ctx, x, y, ang, Object.assign({ s }, o || {})); return; }
    ctx.fillStyle = SN; ctx.beginPath(); ctx.arc(x, y, 60 * s, 0, TAU); ctx.fill();
  }

  /** the braid, hanging down her back */
  function back(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx;
    ctx.save(); ctx.globalAlpha = alpha;
    const sw = U.clamp(fx.bsw || 0, -1, 1);
    const base = W(J, -6, 6);
    let p = base, ang = Math.atan2(-J.up.y, -J.up.x) + (J.facing || 1) * (0.35 + 0.25 * sw);
    const pts = [p];
    for (let i = 0; i < 6; i++) {
      ang += (J.facing || 1) * (0.06 + 0.05 * sw) + Math.sin((pup.t || 0) * 3 + i) * 0.03;
      p = { x: p.x + Math.cos(ang) * 6.2 * s, y: p.y + Math.sin(ang) * 6.2 * s };
      pts.push(p);
    }
    ctx.lineJoin = 'round';
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i], r = (4.4 - i * 0.35) * s;
      ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s;
      ctx.beginPath(); ctx.ellipse(q.x, q.y, r * 1.05, r * 0.8, ang + (i % 2 ? 0.5 : -0.5), 0, TAU); ctx.fill(); ctx.stroke();
    }
    const e = pts[pts.length - 1];
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(e.x, e.y, 2.6 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = HAIR; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(ang - 0.4) * 7 * s, e.y + Math.sin(ang - 0.4) * 7 * s); ctx.lineTo(e.x + Math.cos(ang + 0.4) * 7 * s, e.y + Math.sin(ang + 0.4) * 7 * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /** her hair over the head, and a gold band */
  function hair(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
    ctx.fillStyle = HAIR; ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-11 * s, -1 * s);
    ctx.bezierCurveTo(-13 * s, 9 * s, -2 * s, 15 * s, 7 * s, 11 * s);
    ctx.bezierCurveTo(11 * s, 9 * s, 12 * s, 5 * s, 10.5 * s, 3 * s);
    ctx.quadraticCurveTo(2 * s, 8 * s, -4 * s, 4 * s);
    ctx.quadraticCurveTo(-7 * s, 1 * s, -11 * s, -1 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.arc(0, 0, 10.6 * s, 0.35, 1.25); ctx.stroke();
    ctx.restore();
  }
  /** where the pipe's mouthpiece and far end are */
  function pipeEnds(J, fx) {
    const s = J.s, h = J.hF;
    if ((fx.play || 0) > 0.5) {
      const m = W(J, 8, -3);
      const ux = h.x - m.x, uy = h.y - m.y, L = Math.hypot(ux, uy) || 1;
      return { a: m, b: { x: m.x + (ux / L) * 44 * s, y: m.y + (uy / L) * 44 * s } };
    }
    const e = J.eF, ux = h.x - e.x, uy = h.y - e.y, L = Math.hypot(ux, uy) || 1;
    return { a: { x: h.x - (ux / L) * 10 * s, y: h.y - (uy / L) * 10 * s }, b: { x: h.x + (ux / L) * 34 * s, y: h.y + (uy / L) * 34 * s } };
  }
  function weapon(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx, E = pipeEnds(J, fx), a = E.a, b = E.b;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 6.4 * s; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = WOOD; ctx.lineWidth = 3.8 * s; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / L, uy = (b.y - a.y) / L;
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3.9 * s;
    for (const k of [0.12, 0.88]) { const x = a.x + ux * L * k, y = a.y + uy * L * k; ctx.beginPath(); ctx.moveTo(x - ux * 1.2 * s, y - uy * 1.2 * s); ctx.lineTo(x + ux * 1.2 * s, y + uy * 1.2 * s); ctx.stroke(); }
    ctx.fillStyle = WOOD_D;
    for (const k of [0.35, 0.47, 0.59, 0.71]) { ctx.beginPath(); ctx.arc(a.x + ux * L * k, a.y + uy * L * k, 0.9 * s, 0, TAU); ctx.fill(); }
    // the bell at the end
    ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s;
    const nx = -uy, ny = ux;
    ctx.beginPath(); ctx.moveTo(b.x - nx * 2 * s, b.y - ny * 2 * s); ctx.lineTo(b.x + ux * 5 * s - nx * 4.5 * s, b.y + uy * 5 * s - ny * 4.5 * s); ctx.lineTo(b.x + ux * 5 * s + nx * 4.5 * s, b.y + uy * 5 * s + ny * 4.5 * s); ctx.lineTo(b.x + nx * 2 * s, b.y + ny * 2 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** PIP, around her neck; or out at full stretch when it strikes */
  function front(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx, f = (J.facing || 1);
    if (fx.pipGone) return;
    ctx.save(); ctx.globalAlpha = alpha;
    const tail = off(J.sh, J, -9, -13), nb = off(J.neck, J, -5, 3.5), nf = off(J.neck, J, 6, 2.5), sh = off(J.sh, J, 8, 0);
    const k = U.clamp(fx.pk || 0, 0, 1);
    const flash = pup.flash > 0;
    let pts, hx, hy, ang;
    if (k > 0.02) {
      const tx = U.lerp(sh.x + f * 6 * s, fx.px, k), ty = U.lerp(sh.y, fx.py, k);
      const c = { x: (nf.x + tx) / 2, y: Math.min(nf.y, ty) - 18 * s * k };
      pts = quad(tail, nb, nf, 4).concat(quad(nf, c, { x: tx, y: ty }, 8).slice(1));
      hx = tx; hy = ty; const q = pts[pts.length - 2]; ang = Math.atan2(ty - q.y, tx - q.x);
    } else {
      pts = quad(tail, nb, nf, 4).concat(quad(nf, { x: (nf.x + sh.x) / 2 + f * 2 * s, y: Math.min(nf.y, sh.y) - 3 * s }, sh, 4).slice(1));
      hx = sh.x + f * 3 * s; hy = sh.y - 1 * s + Math.sin((pup.t || 0) * 2.4) * 0.8 * s;
      ang = f > 0 ? -0.15 + (fx.pipLook || 0) : Math.PI + 0.15 - (fx.pipLook || 0);
    }
    tube(ctx, pts, 1.2 * s, 2.9 * s * (1 + k * 0.6), flash);
    snakeHead(ctx, hx, hy, ang, 0.075 * s * (1 + k * 0.7), { jaw: fx.pipJaw || 0, tongue: fx.pipTongue || 0, eye: fx.pipEye || 'open', t: pup.t, flash: flash ? 1 : 0, angry: (fx.pipJaw || 0) > 0.5 });
    ctx.restore();
  }

  // ---------------- PIP wraps someone up ----------------
  SL.Encase.wrap = {
    draw(ctx, o) {
      const f = o.opp;
      if (!f) return;
      const k = o.size || 1, P2 = f.piper || {}, sq = P2.sq || 0, t = f.pup.t || 0;
      const cx = o.x, top = o.y - 112 * k, bot = o.y - 18 * k;
      // the body, from her shoulder out to the foe, then around and around them
      const J = f.pup.J, sh = off(J.sh, J, 8, 0);
      const coils = [];
      const n = 3;
      for (let i = 0; i <= n * 14; i++) {
        const u = i / 14, a = u * TAU + t * 0.6;
        const y = U.lerp(bot, top, i / (n * 14));
        coils.push({ x: cx + Math.cos(a) * (30 + sq * -4) * k, y: y + Math.sin(a) * 9 * k, z: Math.sin(a) });
      }
      // the stretch from her to the bottom coil
      if (f.state === 'ability') tube(ctx, quad(sh, { x: (sh.x + cx) / 2, y: Math.max(sh.y, bot) + 10 }, coils[0], 8), 3, 7, false);
      // back halves first, then the front halves
      for (const fr of [false, true]) {
        let run = [];
        const flush = () => { if (run.length > 1) tube(ctx, run, 7 * k, 7 * k, sq > 0.7); run = []; };
        for (const p of coils) { if ((p.z > 0) === fr) run.push(p); else flush(); }
        flush();
      }
      const hd = coils[coils.length - 1];
      snakeHead(ctx, hd.x + 8, hd.y - 14 * k, -0.6 * (U.sign(cx - f.x) || 1) + (U.sign(cx - f.x) < 0 ? Math.PI : 0), 0.2 * k, { jaw: 0.3 + sq * 0.6, tongue: (t % 1.2) < 0.25 ? 1 : 0, angry: sq > 0.5, t });
    },
    on() {},
    out(o) { notes(o.x, o.y - 70, 4, 140); Au().play('whoosh', 0.4); },
    shatter(o) { venom(o.x, o.y - 70, 10, 220); Au().play('crunch', 0.6); },
  };

  // ---------------- entities ----------------
  /** a serpent that comes up out of the floor at x: a crack first, then up it comes */
  class Riser {
    constructor(f, x, tell, h) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.x = x; this.t = 0; this.tell = tell; this.h = 0; this.H = h || 190; this.dead = false; this.hit = false; this.dir = U.sign(f.opp ? f.opp.x - f.x : f.facing) || f.facing; }
    update(dt, m) {
      this.t += dt;
      const t = this.t, T = this.tell;
      if (t < T) { if (Math.random() < dt * 24) FX.dust(this.x + U.rand(-26, 26), 0, 1); if (Math.floor(t * 12) !== Math.floor((t - dt) * 12)) m.cam.shake(1); return; }
      if (t - dt < T) { Au().play('crumble', 0.6); Au().play('whoosh', 0.5); FX.dust(this.x, 0, 10); }
      const u = t - T;
      if (u >= 0.05 && !this.hit) {
        this.hit = true;
        this.f.hitbox({ attach: null, flip: false, x: this.x, y: -90, hw: 44, hh: 96, life: 0.12, dmg: 14, kb: [120, -940], launch: true, heavy: true, kbDir: this.dir, noEcho: true, element: 'charm' });
      }
      this.h = u < 0.12 ? this.H * U.ease.out(u / 0.12) : u < 0.42 ? this.H : this.H * Math.max(0, 1 - (u - 0.42) / 0.2);
      if (u > 0.65) this.dead = true;
    }
    draw(ctx) {
      const t = this.t, T = this.tell, x = this.x;
      if (t < T) {
        // the floor cracks where it's coming up
        const k = t / T;
        ctx.save(); ctx.strokeStyle = 'rgba(28,27,31,' + (0.3 + 0.5 * k) + ')'; ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = -3; i <= 3; i++) { ctx.moveTo(x + i * 10 * k, 0); ctx.lineTo(x + i * 16 * k + Math.sin(i * 7) * 6, -2 + Math.cos(i * 3) * 4); }
        ctx.stroke();
        ctx.fillStyle = 'rgba(' + T_RGB + ',' + 0.35 * k + ')'; ctx.beginPath(); ctx.ellipse(x, 0, 50 * k, 7, 0, 0, TAU); ctx.fill();
        ctx.restore();
        return;
      }
      const h = this.h;
      ctx.fillStyle = 'rgba(28,27,31,0.55)'; ctx.beginPath(); ctx.ellipse(x, 1, 40, 8, 0, 0, TAU); ctx.fill();
      if (h < 4) return;
      const wob = Math.sin(t * 18) * 6 * this.dir;
      ctx.save(); ctx.beginPath(); ctx.rect(x - 300, -1000, 600, 1000); ctx.clip();
      tube(ctx, quad({ x, y: 30 }, { x: x - this.dir * 18 + wob, y: -h * 0.5 }, { x: x + wob * 0.5, y: -h + 20 }, 8), 15, 13, false);
      snakeHead(ctx, x + wob * 0.5 + this.dir * 4, -h + 14, -Math.PI / 2 + this.dir * 0.35, 0.36, { jaw: 0.75, tongue: 0, eye: 'open', angry: true });
      ctx.restore();
      ctx.fillStyle = '#c9bfa9'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * 16, 2); ctx.lineTo(x + sd * 32, -9); ctx.lineTo(x + sd * 46, 3); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    }
  }
  /** the skin she leaves behind when she sheds: a pale, papery copy that crumples */
  class Skin {
    constructor(f) {
      this.kind = 'fx'; this.layer = 'back'; this.t = 0; this.dead = false;
      const J = f.pup.J;
      this.s = J.s; this.J = {};
      for (const k of ['head', 'neck', 'hip', 'sh', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) this.J[k] = { x: J[k].x, y: J[k].y };
    }
    update(dt) { this.t += dt; if (this.t > 1.3) this.dead = true; }
    draw(ctx) {
      const J = this.J, a = Math.max(0, 1 - this.t / 1.3), sink = Math.max(0, this.t - 0.3) * 30;
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const sq = (p) => ({ x: p.x, y: p.y + sink * (1 + p.y / -120) * 0.6 });
      const seg = (path) => { ctx.beginPath(); path.forEach((k, i) => { const p = sq(J[k]); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.stroke(); };
      for (const [w, col] of [[7 * this.s, 'rgba(28,27,31,0.5)'], [4.6 * this.s, '#efe4c8']]) {
        ctx.strokeStyle = col; ctx.lineWidth = w;
        seg(['sh', 'eB', 'hB']); seg(['hip', 'kB', 'fB']); seg(['neck', 'hip', 'kF', 'fF']); seg(['sh', 'eF', 'hF']);
        const h = sq(J.head);
        ctx.beginPath(); ctx.arc(h.x, h.y, 10.5 * this.s, 0, TAU); ctx.stroke();
      }
      // scales printed on it
      ctx.strokeStyle = 'rgba(160,140,100,0.7)'; ctx.lineWidth = 1.2;
      const n0 = sq(J.neck), h0 = sq(J.hip);
      for (let i = 1; i < 6; i++) { const x = U.lerp(n0.x, h0.x, i / 6), y = U.lerp(n0.y, h0.y, i / 6); ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI); ctx.stroke(); }
      ctx.restore();
    }
  }
  /** a music note that floats along in a slow wave */
  function noteShot(f, x, y, dir, ph) {
    return f.proj({
      x, y, vx: dir * 520, vy: 0, r: 18, life: 1.5, dmg: 7, kb: [120, -120], stun: 0.5, daze: 1.1, clashable: false, groundDie: false, y0: y, ph, element: 'charm',
      onUpdate(p, dt) { p.y = p.y0 + Math.sin(p.t * 7 + p.ph) * 34; if (Math.random() < dt * 20) FX.add({ type: 'glow', x: p.x, y: p.y, vx: -dir * 40, vy: 0, life: 0.25, size: 6, size1: 1, color: GOLD_RGB }); },
      onHit(p, o, res) { if (res === 'hit') say(o.x, o.y - 170, 'CHARMED', '#d8fff5', 26); },
      render(ctx, p) {
        const s = 15, wob = Math.sin(p.t * 9) * 0.25;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(wob);
        ctx.fillStyle = 'rgba(' + GOLD_RGB + ',0.35)'; ctx.beginPath(); ctx.arc(0, -8, 24, 0, TAU); ctx.fill();
        ctx.fillStyle = BODY; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(-4, 4, s * 0.62, s * 0.45, -0.4, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(14, 0, s * 0.62, s * 0.45, -0.4, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(4, 2); ctx.lineTo(4, -24); ctx.lineTo(22, -28); ctx.lineTo(22, -2); ctx.stroke();
        ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(4, -22); ctx.lineTo(22, -26); ctx.stroke();
        ctx.restore();
      },
      onDie(p, m, why) { if (why !== 'expire') notes(p.x, p.y, 4, 140); },
    });
  }
  /** a serpent swimming just under the floor at them: only its spines show */
  function skimShot(f, x, dir) {
    return f.proj({
      x, y: -18, vx: dir * 900, r: 26, life: 1.1, dmg: 16, kb: [260, -760], launch: true, heavy: true, stun: 0.4, groundDie: false, clashable: false, dir, element: 'charm',
      onUpdate(p, dt) { if (Math.random() < dt * 36) FX.dust(p.x - dir * 20, 0, 1, -dir); },
      render(ctx, p) {
        const a = Math.min(1, (p.life - p.t) / 0.15);
        ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.rect(p.x - 400, -400, 800, 400); ctx.clip();
        ctx.fillStyle = 'rgba(28,27,31,0.35)'; ctx.beginPath(); ctx.ellipse(p.x - dir * 50, 0, 90, 6, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = SPIKE; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
        for (let i = 0; i < 5; i++) {
          const bx = p.x - dir * i * 30, h = (34 - i * 5) * (0.8 + 0.2 * Math.sin(p.t * 20 + i));
          ctx.beginPath(); ctx.moveTo(bx - dir * 12, 2); ctx.lineTo(bx + dir * 8, -h); ctx.lineTo(bx + dir * 14, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      },
      onDie(p, m, why) { if (why === 'hit') { FX.dust(p.x, 0, 8); Au().play('crumble', 0.5); } },
    });
  }

  const ICON = {
    rise: (ctx, s) => { ctx.fillRect(-0.44 * s, 0.3 * s, 0.88 * s, 0.08 * s); ctx.lineWidth = 0.12 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0.3 * s); ctx.quadraticCurveTo(-0.16 * s, 0, 0, -0.25 * s); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0.04 * s, -0.32 * s, 0.13 * s, 0.09 * s, -0.5, 0, TAU); ctx.fill(); },
    lull: (ctx, s) => { ctx.beginPath(); ctx.ellipse(-0.14 * s, 0.22 * s, 0.13 * s, 0.09 * s, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0.22 * s, 0.14 * s, 0.13 * s, 0.09 * s, -0.4, 0, TAU); ctx.fill(); ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.moveTo(-0.03 * s, 0.2 * s); ctx.lineTo(-0.03 * s, -0.34 * s); ctx.lineTo(0.33 * s, -0.42 * s); ctx.lineTo(0.33 * s, 0.12 * s); ctx.stroke(); },
    skim: (ctx, s) => { ctx.fillRect(-0.46 * s, 0.24 * s, 0.92 * s, 0.07 * s); for (let i = 0; i < 4; i++) { const x = (-0.32 + i * 0.2) * s; ctx.beginPath(); ctx.moveTo(x - 0.08 * s, 0.24 * s); ctx.lineTo(x + 0.04 * s, (-0.2 + i * 0.08) * s); ctx.lineTo(x + 0.08 * s, 0.24 * s); ctx.fill(); } },
    wrap: (ctx, s) => { ctx.lineWidth = 0.09 * s; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, (0.24 - i * 0.22) * s, 0.28 * s, 0.08 * s, 0, 0, TAU); ctx.stroke(); } ctx.beginPath(); ctx.arc(0.2 * s, -0.36 * s, 0.08 * s, 0, TAU); ctx.fill(); },
    shed: (ctx, s) => { ctx.lineWidth = 0.06 * s; ctx.setLineDash([0.06 * s, 0.05 * s]); ctx.beginPath(); ctx.arc(-0.14 * s, -0.28 * s, 0.1 * s, 0, TAU); ctx.moveTo(-0.14 * s, -0.18 * s); ctx.lineTo(-0.14 * s, 0.1 * s); ctx.lineTo(-0.26 * s, 0.38 * s); ctx.moveTo(-0.14 * s, 0.1 * s); ctx.lineTo(-0.02 * s, 0.38 * s); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(0.22 * s, -0.22 * s, 0.1 * s, 0, TAU); ctx.fill(); ctx.fillRect(0.19 * s, -0.12 * s, 0.06 * s, 0.32 * s); },
  };

  function pp(f) { if (!f.piper) f.piper = { sq: 0 }; return f.piper; }
  /** Pip strikes out toward a point (k: how far it's got) */
  function strike(f, x, y, k, jaw) { const fx = f.pup.fx; fx.px = x; fx.py = y; fx.pkT = k; fx.pipJaw = jaw === undefined ? 0.8 : jaw; fx.pipHold = 0.1; }

  const abilities = [
    {
      id: 'rise', name: 'Rise', cd: 3.4,
      desc: 'Points the pipe and plays one sharp note. The floor cracks under the foe, and a serpent comes straight up out of it and throws them into the air. Keep moving: it comes up where they were standing when she played.',
      icon: ICON.rise,
      ai: { range: [120, 900], w: 1.0, poke: true },
      start(f, m) { f.vx *= 0.2; f.face(); const o = f.opp; f.d.x = U.clamp(o.x + (o.vx || 0) * 0.22, 60, m.arena.width - 60); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pup.fx.play = 1;
        f.pose(t < 0.16 ? K.play : K.point, 30);
        if (f.at(0.1)) { notes(f.x + f.facing * 40, f.y - 100, 3, 120); Au().play('chime', 0.7); }
        if (f.at(0.16)) m.addEnt(new Riser(f, f.d.x, 0.36, 190));
        return t >= 0.42;
      },
      cancel(f) { f.pup.fx.play = 0; },
    },
    {
      id: 'lullaby', name: 'Lullaby', cd: 7,
      desc: 'Plays a little tune. Three notes float out across the stage in a slow wave, and whoever one finds is charmed: dizzy, swaying, and open for a few moments.',
      icon: ICON.lull,
      ai: { range: [140, 720], w: 0.8 },
      start(f) { f.vx *= 0.2; f.face(); },
      update(f, t, dt) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pup.fx.play = 1;
        f.pose(Math.floor(t * 5) % 2 ? K.play : K.sway, 12);
        for (const [k, ph] of [[0.12, 0], [0.32, 2.1], [0.52, 4.2]]) if (f.at(k)) {
          const E = pipeEnds(f.pup.J, f.pup.fx);
          noteShot(f, E.b.x + f.facing * 14, Math.min(-70, E.b.y), f.facing, ph);
          Au().play('chime', 0.4 + k * 0.4);
        }
        return t >= 0.7;
      },
      cancel(f) { f.pup.fx.play = 0; },
    },
    {
      id: 'skim', name: 'Skim', cd: 5,
      desc: 'Stamps on the floor, and a serpent goes racing along just under it toward the foe: only its spines show. Whoever it runs into goes up in the air. Jump over it.',
      icon: ICON.skim,
      ai: { range: [160, 900], w: 0.9, ground: true },
      ground: true,
      start(f) { f.vx *= 0.2; f.face(); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.16 ? K.charge : K.stamp, t < 0.16 ? 16 : 40);
        if (f.at(0.16)) { skimShot(f, f.x + f.facing * 40, f.facing); FX.dust(f.x + f.facing * 20, 0, 8); Au().play('rock', 0.5); Au().play('rumble', 0.4); m.cam.shake(4); }
        return t >= 0.44;
      },
    },
    {
      id: 'wrap', name: 'Wrap', cd: 9,
      desc: 'Pip shoots off her shoulders, grows as long as a person, and wraps itself around the foe. It squeezes three times and then bites, and the bite throws them. It can\'t be blocked: jump it or get out of reach.',
      icon: ICON.wrap,
      ai: { range: [0, 190], w: 0.8, ground: true },
      ground: true,
      start(f) { f.face(); f.vx = 0; pp(f).sq = 0; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, M = pp(f), fx = f.pup.fx;
        if (!d.got) {
          f.armor = t < 0.26 ? 1 : 0;
          f.pose(t < 0.12 ? K.bite0 : K.bite1, 28);
          const k = U.clamp((t - 0.06) / 0.12, 0, 1);
          strike(f, f.x + f.facing * 150, f.y - 72, k, 1);
          f.vx = t < 0.2 ? f.facing * 360 : U.damp(f.vx, 0, 14, dt);
          if (f.at(0.14)) {
            Au().play('whoosh', 0.6); Au().play('hiss', 0.6);
            f.hitbox({
              ox: 120, oy: -66, hw: 56, hh: 60, life: 0.16, dmg: 6, kb: [0, 0], freeze: 1.0, encase: 'wrap', unblockable: true, noEcho: true,
              onHit(tg, res) { if (res === 'hit') { d.got = true; d.t0 = t; d.n = 0; Au().play('crunch', 0.6); } },
            });
          }
          return t >= 0.55;
        }
        // got them: Pip is wrapped around them, still stretched back to her shoulders
        const u = t - d.t0;
        f.vx = U.damp(f.vx, 0, 14, dt);
        fx.pipGone = 1;
        f.pose(K.point, 20);
        if (o.state === 'frozen' && o.encase === 'wrap') {
          o.x = U.damp(o.x, f.x + f.facing * 130 * (o.size || 1), 10, dt);
          o.frozen = Math.max(o.frozen, 0.3);
        } else if (d.n < 3) { fx.pipGone = 0; return u > 0.3; }
        if (d.n < 3 && u >= 0.28 + d.n * 0.28) {
          d.n++;
          M.sq = 1;
          o.takeHit({ dmg: 6, kb: [0, 0], freeze: 0.6, encase: 'wrap', unblockable: true, clash: false, element: 'charm', x: f.x, kbDir: f.facing }, f, o.x, o.y - 60);
          say(o.x, o.y - 190 - d.n * 10, ['SQUEEZE', 'SQUEEZE!', 'SQUEEZE!!'][d.n - 1], '#d8fff5', 24 + d.n * 4);
          Au().play('crunch', 0.5); m.cam.shake(3);
        }
        if (d.n >= 3 && !d.bit && u >= 1.2) {
          d.bit = true;
          if (o.state === 'frozen') o.takeHit({ dmg: 16, kb: [460, -760], launch: true, heavy: true, unblockable: true, clash: false, element: 'charm', x: f.x, kbDir: f.facing }, f, o.x, o.y - 60);
          venom(o.x, o.y - 100, 14, 260); say(o.x, o.y - 210, 'BITE!', '#c8f06a', 34);
          Au().play('chomp', 0.8); Au().play('hiss', 0.5);
        }
        if (d.bit) { fx.pipGone = 0; strike(f, o.x, o.y - 60, Math.max(0, 1 - (u - 1.2) * 4), 1); }
        return d.bit && u >= 1.45;
      },
      cancel(f) { pp(f).sq = 0; f.pup.fx.pipGone = 0; },
    },
    {
      id: 'shed', name: 'Shed', cd: 7,
      desc: 'Coils up low for a moment. If anything hits her while she does, it hits an empty skin: she slips out of it, under the floor, and comes up behind them with Pip biting. Nothing happens if nothing hits her.',
      icon: ICON.shed,
      ai: { range: [0, 260], w: 0.6, counter: true },
      start(f) { f.vx *= 0.2; f.d.win = true; Au().play('hiss', 0.5); },
      onHitTaken(f, h, src, m) {
        const d = f.d;
        if (!d.win || d.out || h.chip || !src || src === f) return undefined;
        d.out = true; d.win = false; d.t0 = f.st;
        m.addEnt(new Skin(f));
        if (h.kind === 'proj') h.dead = true;
        f.inv = Math.max(f.inv, 0.9);
        f.kv = { q: 1, hide: true };
        d.bx = U.clamp(src.x - (U.sign(src.x - f.x) || f.facing) * -70, 60, m.arena.width - 60);
        FX.dust(f.x, 0, 8); Au().play('whoosh', 0.7); Au().play('crumble', 0.4);
        say(f.x, f.y - 160, 'SHED', '#efe4c8', 26);
        m.hitstop = Math.max(m.hitstop, 0.05);
        return null;
      },
      update(f, t, dt, m) {
        const d = f.d;
        f.vx = U.damp(f.vx, 0, 12, dt);
        if (!d.out) {
          f.pose(K.coil, 20);
          strike(f, f.x + f.facing * 30, f.y - 60, 0.25, 0.5);
          if (t > 0.55) d.win = false;
          return t >= 0.7;
        }
        const u = f.st - d.t0;
        if (u < 0.32) { f.x = U.damp(f.x, d.bx, 12, dt); if (Math.random() < dt * 40) FX.dust(f.x, 0, 1); return false; }
        if (!d.up) {
          d.up = true; f.kv = null; f.x = d.bx; f.face(); f.pup.snap(K.bite1);
          FX.dust(f.x, 0, 10); Au().play('crumble', 0.6);
          f.hitbox({ ox: 70, oy: -70, hw: 70, hh: 60, life: 0.12, dmg: 18, kb: [380, -760], launch: true, heavy: true, unblockable: true });
          Au().play('chomp', 0.8);
        }
        f.pose(K.bite1, 30);
        const o = f.opp;
        strike(f, o.x, o.y - 70, Math.max(0, 1 - (u - 0.32) * 3.5), 1);
        return u >= 0.7;
      },
      cancel(f) { f.kv = null; },
    },
  ];

  // ---------------- ultimate: BENEATH THE LINE ----------------
  /** THE COIL itself, come up for her tune */
  class Answer {
    constructor(c) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.dead = false; this.t = 0; this.fade = 0; this.S = []; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c) { this.fade += dt; if (this.fade > 0.4) this.dead = true; } }
    draw(ctx) {
      const A = CA(), d = this.c.d;
      if (!A || !d || !d.tr) return;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - this.fade / 0.4);
      // the hole it comes out of
      if (d.hole > 0.01) { ctx.fillStyle = 'rgba(28,27,31,0.6)'; ctx.beginPath(); ctx.ellipse(d.hx, 2, 90 * d.hole, 12 * d.hole, 0, 0, TAU); ctx.fill(); }
      const S = d.tr.layout(this.S);
      A.drawSerpent(ctx, S, { x: d.H.x, y: d.H.y, ang: d.H.ang, jaw: d.H.jaw, tongue: 0, eye: 'open', t: this.t, glow: d.H.glow || 0, flash: 0 }, { t: this.t });
      ctx.restore();
    }
  }
  const ultimate = {
    name: 'Beneath the Line',
    kanji: '線下',
    desc: 'She plays the one tune it always answers. The floor opens under the foe and THE COIL comes up out of it with them in its jaws, bites down three times at the top of its arc, dives back under the line with them, and spits them out of the floor. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.fillRect(-0.46 * s, 0.3 * s, 0.92 * s, 0.07 * s); ctx.lineWidth = 0.14 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-0.3 * s, 0.3 * s); ctx.bezierCurveTo(-0.3 * s, -0.5 * s, 0.3 * s, -0.5 * s, 0.28 * s, 0.3 * s); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-0.3 * s, 0.05 * s, 0.14 * s, 0.1 * s, -1.2, 0, TAU); ctx.fill(); },
    start(c, m) {
      const f = c.f, o = c.o, W2 = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const hx = U.clamp(o.x, 380, W2 - 380);
      const A = CA();
      c.d = { dir, hx, cx: U.clamp((f.x + hx) / 2, 380, W2 - 380), hole: 0, H: { x: hx, y: 420, ang: -Math.PI / 2, jaw: 0 }, tr: A ? new A.Trail(hx, 420, 0, -1) : null };
      m.addEnt(new Answer(c));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, H = d.H;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const fx = f.pup.fx;
      f.y = 0; f.facing = dir;
      f.x = U.damp(f.x, d.hx - dir * 300, 6, dt);
      m.gradeT.dark = 0.3;
      const hold = (dy) => { o.x = H.x + Math.cos(H.ang) * 70; o.y = H.y + Math.sin(H.ang) * 70 + (dy || 60); o.vy = 0; o.pup.set(PO.launched, 20); };
      const push = () => { if (d.tr) d.tr.push(H.x, H.y); };
      // ---- she plays; the floor shakes and opens under them ----
      if (t < 0.9) {
        fx.play = 1; f.pose(t < 0.45 ? K.play : K.playUp, 10);
        if (Math.floor(t * 8) !== Math.floor(pt * 8)) { notes(f.x + dir * 40, f.y - 110, 2, 120); m.cam.shake(2 + t * 4); }
        if (cross(0.05)) { say(f.x, -220, 'Come up, big one.', '#d8fff5', 28); Au().play('chime', 0.8); Au().play('rumble', 0.7); }
        d.hole = U.ease.out(U.clamp((t - 0.3) / 0.5, 0, 1));
        o.x = U.damp(o.x, d.hx, 8, dt); o.y = U.damp(o.y, 0, 10, dt); o.facing = -dir; o.pup.set(PO.hurt, 20);
        if (Math.random() < dt * 30) FX.dust(d.hx + U.rand(-80, 80), 0, 1);
        H.x = d.hx; H.y = 300; push();
        m.focus = { x: d.cx, y: -200, z: 0.8, k: 4 };
        return false;
      }
      // ---- up it comes, with them in its jaws ----
      if (t < 1.5) {
        if (cross(0.9)) { Au().play('boom', 0.7); Au().play('crumble', 0.8); FX.dust(d.hx, 0, 16); m.cam.shake(12); m.flash('255,255,255', 0.3); }
        const u = U.ease.out(U.clamp((t - 0.9) / 0.45, 0, 1));
        H.x = d.hx + Math.sin(u * 3) * 20 * dir; H.y = U.lerp(300, -560, u); H.ang = -Math.PI / 2 + dir * 0.25 * u; H.jaw = 0.8;
        push();
        if (H.y < 0) hold(50);
        fx.play = 0; f.pose(K.victory, 12);
        m.focus = { x: d.cx + dir * 60, y: -300, z: 0.62, k: 4 };
        return false;
      }
      // ---- at the top of the arc it bites down, three times ----
      if (t < 2.4) {
        const u = U.ease.inOut(U.clamp((t - 1.5) / 0.9, 0, 1));
        const a0 = -Math.PI / 2 + dir * 0.25, a1 = Math.PI / 2 - dir * 0.6;
        H.ang = U.lerp(a0, dir > 0 ? a1 : -Math.PI * 1.5 - (a1 - Math.PI / 2) * -1, u);
        H.x = d.hx + dir * (20 + 360 * u); H.y = -560 + Math.sin(u * Math.PI) * -60 + u * 180;
        push();
        H.jaw = 0.25;
        for (const s of [1.7, 1.95, 2.2]) if (t >= s && t < s + 0.08) H.jaw = 0;
        for (const s of [1.7, 1.95, 2.2]) if (cross(s)) {
          m.ultHit(c, 16, { stop: 0.03, shake: 5, sfx: 'chomp', power: 0.5 });
          venom(o.x, o.y - 40, 6, 200);
          say(o.x + dir * 60, o.y - 150, 'CHOMP!', '#c8f06a', 30);
        }
        hold(40);
        f.pose(K.point, 14);
        m.focus = { x: d.hx + dir * 200, y: -330, z: 0.62, k: 3 };
        return false;
      }
      // ---- and dives back under the line with them ----
      if (t < 3.3) {
        const u = U.ease.in(U.clamp((t - 2.4) / 0.4, 0, 1));
        H.ang = U.damp(H.ang, dir > 0 ? Math.PI / 2 - dir * 0.3 : -Math.PI * 1.5 + 0.3, 8, dt);
        if (t < 2.8) { H.x = d.hx + dir * (380 + 120 * u); H.y = U.lerp(-380, 260, u); }
        else { H.x = U.lerp(d.hx + dir * 500, d.hx, U.clamp((t - 2.8) / 0.5, 0, 1)); H.y = 220; }
        push();
        if (H.y < 0) hold(40);
        else { o.kv = { hide: true }; o.x = H.x; o.y = 0; }
        if (cross(2.62)) {
          m.ultHit(c, 30, { stop: 0.05, shake: 10, sfx: 'boom', power: 0.8 });
          FX.dust(H.x, 0, 18); Au().play('crumble', 1); m.flash('255,255,255', 0.3);
        }
        if (t > 2.8 && Math.random() < dt * 40) FX.dust(H.x + U.rand(-30, 30), 0, 1);
        if (t > 2.8) m.cam.shake(3);
        f.pose(K.idle, 14);
        m.focus = { x: d.cx, y: -200, z: 0.75, k: 3 };
        return false;
      }
      // ---- it spits them out of the floor ----
      if (d.done === undefined) {
        const u = U.ease.out(U.clamp((t - 3.3) / 0.22, 0, 1));
        H.x = d.hx; H.y = U.lerp(220, -320, u); H.ang = -Math.PI / 2; H.jaw = 0.9;
        push();
        if (cross(3.3)) { FX.dust(d.hx, 0, 20); Au().play('boom', 0.8); m.cam.shake(10); }
        if (t >= 3.5) {
          d.done = t;
          o.kv = null; o.x = H.x; o.y = H.y - 40;
          m.flash('255,255,255', 0.5); venom(o.x, o.y - 40, 20, 420);
          m.ultFinish(c, 110, dir * 420, -980);
          Au().play('hiss', 0.8);
        } else { o.kv = { hide: true }; }
        f.pose(K.point, 14);
        m.focus = { x: d.cx, y: -230, z: 0.7, k: 4 };
        return false;
      }
      // ---- it sinks back under; she bows ----
      const u = t - d.done;
      const dy = 1200 * U.clamp(u / 0.3, 0.2, 1) * dt;
      H.y += dy; if (d.tr) for (const q of d.tr.p) q.y += dy;
      H.jaw = U.damp(H.jaw, 0, 4, dt);
      d.hole = Math.max(0, 1 - u * 1.4);
      if (u > 0.15 && !d.bye) { d.bye = true; say(f.x, -200, 'Good. Back you go.', '#d8fff5', 26); }
      f.pose(u < 0.3 ? K.idle : K.bow, 10);
      m.focus = { x: d.cx, y: -140, z: 0.9, k: 4 };
      return u > 0.9;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 110, trail: 'handF', trailT: [0.04, 0.12],
      keys: [[0, K.jab0], [0.07, K.jab1, U.ease.out], [0.16, K.jab1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 66, oy: -70, hw: 48, hh: 32, dmg: 11, kb: [170, -30], stun: 0.32 }],
    },
    {
      dur: 0.32, cancel: 0.16, lunge: 120, trail: 'handF', trailT: [0.04, 0.18],
      keys: [[0, K.swing0], [0.1, K.swing1, U.ease.out], [0.2, K.swing1], [0.32, K.idle]],
      hits: [{ t: 0.09, life: 0.09, ox: 64, oy: -60, hw: 54, hh: 46, dmg: 13, kb: [200, -80], stun: 0.34 }],
      fx(f) { if (f.at(0.09)) Au().play('clack', 0.4); },
    },
    {
      dur: 0.46, cancel: 0.3, lunge: 140,
      keys: [[0, K.bite0], [0.12, K.bite0], [0.18, K.bite1, U.ease.out], [0.36, K.bite1], [0.46, K.idle]],
      hits: [{ t: 0.18, life: 0.1, ox: 100, oy: -76, hw: 58, hh: 48, dmg: 22, kb: [300, -780], launch: true, heavy: true }],
      fx(f, t) {
        const k = t < 0.12 ? 0 : t < 0.2 ? (t - 0.12) / 0.08 : Math.max(0, 1 - (t - 0.3) / 0.14);
        strike(f, f.x + f.facing * 130, f.y - 78, k, t < 0.18 ? 1 : 0.2);
        if (f.at(0.18)) { Au().play('chomp', 0.6); Au().play('hiss', 0.3); venom(f.x + f.facing * 120, f.y - 78, 5, 150); }
      },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.8, trail: 'handF', trailT: [0.06, 0.26],
    keys: [[0, K.airA], [0.12, K.airA], [0.18, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.16, life: 0.12, ox: 40, oy: -30, hw: 56, hh: 46, dmg: 19, kb: [240, 160], stun: 0.4 }],
    fx(f, t) { if (f.at(0.16)) Au().play('clack', 0.5); const k = t < 0.14 ? 0 : Math.max(0, 1 - (t - 0.2) / 0.15); strike(f, f.x + f.facing * 80, f.y - 10, k, 1); },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy || 0;
    const grounded = o.onGround !== false && dy > -60;
    const swinging = o.state === 'attack' || o.state === 'ability';
    if (swinging && dist < 220 && ai.ok(SHED) && r < 0.45) { ai.press('ab', SHED); return true; }
    if (o.state === 'block' && dist < 180 && grounded && ai.ok(WRAP) && r < 0.8) { ai.press('ab', WRAP); return true; }
    if (dist < 170 && grounded && ai.ok(WRAP) && r < 0.3) { ai.press('ab', WRAP); return true; }
    if (dist > 160 && grounded && ai.ok(SKIM) && r < 0.3) { ai.press('ab', SKIM); return true; }
    if (dist > 140 && dist < 720 && ai.ok(LULL) && r < 0.25) { ai.press('ab', LULL); return true; }
    if (dist > 120 && ai.ok(RISE) && r < 0.35) { ai.press('ab', RISE); return true; }
    return false;
  }

  const introKeys = [[0, K.play], [0.4, K.sway], [0.8, K.play], [1.2, K.sway], [1.5, K.cutin], [1.8, K.idle]];

  const PIPER = {
    id: 'piper',
    name: 'PIPER',
    title: 'The Charmer',
    kanji: '笛',
    element: 'charm',
    elementRGB: T_RGB,
    ghostColor: 'rgb(64,168,148)',
    trailRGB: '190,236,222',
    bio: 'She played a wooden pipe outside the arena for coins, and every time she played, the ground under it hummed back. When THE COIL went down it didn\'t die: it sank under the line and went quiet, and the only thing that still brings it up is her tune. It left her one of its hatchlings, too. His name is Pip. He bites.',
    unlock: {
      hint: 'Beat THE COIL in a boss battle. Somebody down there still listens for a tune.',
      tease: 'Something under the floor is humming along to a pipe...',
      boss: 'coil',
      when: () => false,
    },
    style: { color: BODY, colorBack: BODY_B, glowRGB: T_RGB, width: 4.4 },
    colors: { main: '#2f8f7f', light: '#d8efe6', dark: '#173a36' },
    stats: { hp: 1200, speed: 590, jump: 1150 },
    dash: { speed: 1500, dur: 0.17, cd: 0.5, air: 1 },
    ai: { range: [60, 200], abilityRate: 0.85, retreat: 0.2, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back, hair, weapon, front },
    ambient(f, dt) {
      f.dmgMult = KIT;
      const fx = f.pup.fx, M = pp(f);
      M.sq = Math.max(0, M.sq - dt * 4);
      if (f.state !== 'ability' && f.state !== 'ult' && f.state !== 'intro' && f.state !== 'victory') fx.play = 0;
      // Pip: back around her neck unless a move has him out
      if (fx.pipHold > 0) { fx.pipHold -= dt; fx.pk = U.damp(fx.pk || 0, fx.pkT || 0, 30, dt); }
      else { fx.pk = U.damp(fx.pk || 0, 0, 12, dt); fx.pipJaw = U.damp(fx.pipJaw || 0, 0, 8, dt); }
      if (f.state !== 'ability') fx.pipGone = 0;
      fx.pipTongue = ((f.pup.t || 0) % 2.6) < 0.22 ? 1 : 0;
      fx.pipLook = Math.sin((f.pup.t || 0) * 0.9) * 0.15;
      const st = f.state;
      fx.pipEye = st === 'down' || st === 'ko' || st === 'launched' ? 'dizzy' : st === 'victory' ? 'shut' : 'open';
      // the braid swings with her
      const vx = f.vx * f.facing;
      fx.bsw = U.damp(fx.bsw || 0, U.clamp(vx / 600, -1, 1) + (f.onGround ? 0 : -0.6), 6, dt);
    },
    dashFx(f) { FX.dust(f.x, 0, 2); },
    jumpFx(f) { notes(f.x, f.y - 10, 1, 60); },
    intro(f, tmp, t) {
      f.pup.fx.play = t < 1.5 ? 1 : 0;
      SL.samplePose(introKeys, t, tmp);
      if (t < 1.4 && Math.floor(t * 5) !== f._nt) { f._nt = Math.floor(t * 5); notes(f.x + f.facing * 40, f.y - 100, 1, 80); }
      if (f.at(0.1)) Au().play('chime', 0.5);
      if (f.at(1.5)) { strike(f, f.x + f.facing * 60, f.y - 110, 0.5, 1); Au().play('hiss', 0.5); }
    },
    victory(f, tmp, t) {
      const play = t < 1.6;
      f.pup.fx.play = play ? 1 : 0;
      SL.copyPose(tmp, play ? (Math.floor(t * 4) % 2 ? K.play : K.sway) : K.bow);
      if (play && Math.floor(t * 4) !== f._nt) { f._nt = Math.floor(t * 4); notes(f.x + f.facing * 40, f.y - 100, 1, 80); }
    },
  };

  SL.Roster.push(PIPER);
  SL.PiperKit = { K, notes, venom, tube, quad, snakeHead, strike, Riser, T_RGB, VEN_RGB, GOLD_RGB, BODY, BODY_B, SN, BELLY };
})();
