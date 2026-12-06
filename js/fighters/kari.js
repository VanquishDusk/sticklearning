/* =====================================================================
   KARI — The Reaping Chain (sickle on a chain)
   A field hand from the terraced valleys, who learned the sickle before
   she could write her name, and the chain because a sickle on its own
   never reached far enough. Fights with a kusarigama: a sickle on one
   end of a long chain, an iron weight on the other.

   HOOKED: when her thrown sickle bites, the chain stays fixed to the
   foe for a few seconds. They can't get further away than the chain
   is long (they're yanked back), and her Chain Hook and Iron Weight
   turn into REEL IN and HARVEST SWING while they're on it.
   ===================================================================== */
(function () {
  'use strict';
  /** how hard her whole kit hits, against the cast's own build-ups (tide, chips, strings...) */
  const KIT = 1.5;
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const STEEL = '200,212,228', STEEL_HEX = '#c8d4e4', EDGE = '#eef2f6';
  const BODY = '#5d7590', BODY_B = '#465a72';
  const STRAW = '#e6c46a', STRAW_D = '#b8933c', CLOTH = '#c8362e', WOOD = '#8a5a33';
  const WHEAT = '232,196,96', WHEAT_HEX = '#e8c460';
  const CHAIN = 300, HOOK_T = 3.6;

  // ---------------- effects ----------------
  function sparks(x, y, n, dir) {
    for (let i = 0; i < n; i++) {
      const a = (dir === undefined ? Math.random() * TAU : dir + U.rand(-0.7, 0.7)), v = U.rand(200, 520);
      FX.add({ type: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 5, life: 0.2, size: 2.6, color: Math.random() < 0.5 ? '255,255,255' : '255,214,120', len: 1.2 });
    }
  }
  /** chaff and stalks thrown up off the field */
  function chaff(x, y, n, vx) {
    for (let i = 0; i < n; i++) FX.add({ type: 'petal', x: x + U.rand(-20, 20), y: y + U.rand(-10, 10), vx: (vx || 0) + U.rand(-160, 160), vy: -U.rand(80, 300), ay: 500, drag: 1.2, life: U.rand(0.6, 1.1), size: U.rand(3, 5), rot: Math.random() * 6, vr: U.rand(-10, 10), color: Math.random() < 0.6 ? WHEAT : '196,160,72', add: false });
  }
  /** a crescent cut of light */
  function crescent(x, y, rot, r, life) { FX.add({ type: 'crescent', x, y, rot, size: r * 0.3, size1: r, len: 10, vr: 1.2, life: life || 0.22, color: STEEL, add: false }); }

  // ---------------- her look ----------------
  /** the sickle: a wooden handle along ang from (x, y), the hooked blade at its end */
  function drawSickle(ctx, x, y, ang, s, alpha, flip) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y); ctx.rotate(ang); if (flip < 0) ctx.scale(1, -1);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // handle, with a red rag wound round the grip
    ctx.strokeStyle = INK; ctx.lineWidth = 5.4 * s;
    ctx.beginPath(); ctx.moveTo(-3 * s, 0); ctx.lineTo(17 * s, 0); ctx.stroke();
    ctx.strokeStyle = WOOD; ctx.lineWidth = 3.2 * s;
    ctx.beginPath(); ctx.moveTo(-3 * s, 0); ctx.lineTo(17 * s, 0); ctx.stroke();
    ctx.strokeStyle = CLOTH; ctx.lineWidth = 3.6 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5 * s, 0); ctx.stroke();
    // the hooked blade, curling forward round toward the handle
    ctx.beginPath();
    ctx.moveTo(15 * s, -2 * s);
    ctx.quadraticCurveTo(33 * s, 2 * s, 28 * s, 19 * s);
    ctx.quadraticCurveTo(23 * s, 28 * s, 9 * s, 26 * s);
    ctx.quadraticCurveTo(22 * s, 19 * s, 19 * s, 5 * s);
    ctx.closePath();
    ctx.fillStyle = EDGE; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.strokeStyle = '#8da2b8'; ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.moveTo(22 * s, 6 * s); ctx.quadraticCurveTo(26 * s, 16 * s, 16 * s, 23 * s); ctx.stroke();
    ctx.restore();
  }
  /** a chain: a sagging dashed line of links */
  function drawChain(ctx, x0, y0, x1, y1, sag, s, alpha, t) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + (sag || 0);
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.lineCap = 'round';
    ctx.setLineDash([5 * s, 3 * s]);
    ctx.lineDashOffset = -(t || 0) * 40;
    ctx.strokeStyle = INK; ctx.lineWidth = 4.4 * s;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    ctx.strokeStyle = STEEL_HEX; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    ctx.restore();
  }
  function drawWeight(ctx, x, y, s, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#4a505c'; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.arc(x, y, 5.5 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8f98a6'; ctx.beginPath(); ctx.arc(x - 1.6 * s, y - 1.6 * s, 1.8 * s, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
  /** a wide straw hat, tilted with the head */
  function hat(ctx, J, alpha) {
    const s = J.s, h = J.head, ux = J.up.x, uy = J.up.y, px = -uy, py = ux;
    const bx = h.x + ux * 6 * s, by = h.y + uy * 6 * s, ax = h.x + ux * 17 * s, ay = h.y + uy * 17 * s;
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(bx + px * 25 * s, by + py * 25 * s);
    ctx.quadraticCurveTo(ax + px * 4 * s, ay + py * 4 * s, ax, ay);
    ctx.quadraticCurveTo(ax - px * 4 * s, ay - py * 4 * s, bx - px * 25 * s, by - py * 25 * s);
    ctx.quadraticCurveTo(bx - ux * 2 * s, by - uy * 2 * s, bx + px * 25 * s, by + py * 25 * s);
    ctx.closePath();
    ctx.fillStyle = STRAW; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * s; ctx.stroke();
    ctx.strokeStyle = STRAW_D; ctx.lineWidth = 1.1 * s;
    for (const k of [-0.5, 0, 0.5]) {
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx + px * 22 * k * s * 1.6, by + py * 22 * k * s * 1.6); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  /** the sickle in her front hand, the chain looped down to her back hand and the weight hanging from it */
  function gear(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx;
    const ex = J.eF.x, ey = J.eF.y, hx = J.hF.x, hy = J.hF.y;
    const ang = Math.atan2(hy - ey, hx - ex) + (fx.grip || 0) * J.facing;
    // the weight swings from the back hand unless it's off on a swing of its own
    if (fx.wt) {
      drawChain(ctx, J.hB.x, J.hB.y, fx.wt.x, fx.wt.y, 6, s, alpha, pup.t);
      drawWeight(ctx, fx.wt.x, fx.wt.y, s * 1.3, alpha);
    } else {
      const wx = J.hB.x + Math.sin(pup.t * 3) * 3 * s, wy = J.hB.y + 14 * s;
      drawChain(ctx, J.hB.x, J.hB.y, wx, wy, 0, s, alpha, 0);
      drawWeight(ctx, wx, wy, s, alpha);
    }
    if (fx.sk || fx.hookTo) return; // the sickle is out on the chain (drawn by the chain itself)
    drawChain(ctx, hx, hy, J.hB.x, J.hB.y, 22 * s, s, alpha, 0);
    drawSickle(ctx, hx, hy, ang, s, alpha, J.facing);
  }

  // ---------------- HOOKED ----------------
  function hook(f, o, m) {
    f.hookT = HOOK_T;
    f.pup.fx.hookTo = o;
    const c = o.center();
    sparks(c.x, c.y, 10);
    if (!SL.Settings.get('hideCallouts')) FX.text(o.x, o.y - 165, 'HOOKED!', '#dbe6f0', 32);
    Au().play('clang', 0.8);
    if (m) m.cam.shake(5);
  }
  function unhook(f, snap) {
    if (f.hookT > 0 && snap) {
      const o = f.opp;
      if (o) { const c = o.center(); sparks(c.x, c.y, 8); }
      Au().play('clack', 0.6);
    }
    f.hookT = 0;
    f.pup.fx.hookTo = null;
  }
  /** an ability that changes while the foe is on the chain says its other name */
  function rename(m, f, name) {
    const c = m.callouts[m.callouts.length - 1];
    if (c && c.f === f) c.name = name;
  }

  /** the chain out in the world: to the thrown sickle, or to the hooked foe */
  class ChainFx {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; }
    draw(ctx) {
      const f = this.f, J = f.pup.J, fx = f.pup.fx, s = J.s;
      if (f.kv && f.kv.hide) return;
      const a = f.pup.alpha;
      if (fx.sk) {
        const sk = fx.sk, d = Math.hypot(sk.x - J.hF.x, sk.y - J.hF.y);
        drawChain(ctx, J.hF.x, J.hF.y, sk.x, sk.y, Math.max(0, 40 - d * 0.1), s, a, this.t);
        drawSickle(ctx, sk.x, sk.y, sk.ang, s, a, sk.flip || 1);
        return;
      }
      const o = fx.hookTo;
      if (o && o.pup) {
        const OJ = o.pup.J, tx = U.lerp(OJ.neck.x, OJ.hip.x, 0.3), ty = U.lerp(OJ.neck.y, OJ.hip.y, 0.3);
        const d = Math.hypot(tx - J.hF.x, ty - J.hF.y), taut = d > CHAIN - 40;
        drawChain(ctx, J.hF.x, J.hF.y, tx, ty, taut ? 4 : Math.max(10, 70 - d * 0.2), s, a, this.t);
        // the blade bitten into them
        const side = U.sign(J.hF.x - tx) || 1;
        drawSickle(ctx, tx, ty, side > 0 ? -2.3 : -0.84, s, a, side > 0 ? -1 : 1);
      }
    }
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.2, -0.05, 1.0, 1.2, 0.3, 1.5, 0.5, -0.65, -0.42, -0.35),
    portrait: P(0.04, -0.1, 0.6, 1.4, -0.2, 0.6, 0.12, -0.05, -0.12, -0.05),
    cutin: P(-0.05, -0.2, 2.8, 0.6, 1.0, 1.4, 0.5, -0.5, -0.45, -0.3),
    cutA: P(-0.1, 0.0, 2.6, 0.9, 0.4, 1.4, 0.5, -0.6, -0.45, -0.3),
    cutB: P(0.45, 0.05, 1.1, 0.2, -0.3, 1.2, 0.85, -0.75, -0.55, -0.3),
    backA: P(0.3, 0.0, 0.4, 1.8, 0.8, 1.2, 0.7, -0.7, -0.5, -0.3),
    backB: P(0.2, 0.0, 2.2, 0.1, 0.2, 1.4, 0.65, -0.6, -0.5, -0.3),
    swingA: P(-0.1, 0.0, 0.6, 1.4, -1.4, 0.6, 0.5, -0.6, -0.45, -0.3),
    swingB: P(0.35, 0.05, 1.2, 1.0, 1.9, 0.0, 0.85, -0.7, -0.55, -0.3),
    reapA: P(0.6, 0.2, 0.2, 0.5, -0.6, 1.0, 1.2, -1.6, -0.4, -1.0),
    reapB: P(-0.3, -0.3, 2.9, 0.3, -0.8, 0.8, 0.9, -1.2, -0.4, -0.5),
    airA: P(-0.15, 0.0, 2.8, 0.8, -0.8, 0.8, 1.1, -1.6, -0.4, -1.0),
    airB: P(0.45, 0.1, 0.6, 0.2, 1.4, 0.8, 1.2, -0.6, -0.5, -1.2),
    throwA: P(-0.2, -0.05, -0.8, 1.4, 1.2, 1.2, 0.45, -0.6, -0.45, -0.3),
    throwB: P(0.42, 0.0, 1.6, 0.0, -0.6, 0.8, 0.85, -0.6, -0.6, -0.2),
    yank: P(-0.4, -0.1, 0.9, 1.6, 0.6, 1.8, 0.35, -0.3, -0.85, -0.4),
    whirl: P(-0.15, -0.3, 2.9, 0.2, 2.4, 0.4, 0.55, -0.5, -0.5, -0.3),
    slam: P(0.8, 0.3, 0.9, 0.1, 0.6, 0.3, 1.1, -1.5, -0.5, -0.8),
    overhead: P(-0.25, -0.2, 3.0, 0.4, 2.8, 0.5, 0.5, -0.5, -0.45, -0.3),
    sweepA: P(0.7, 0.35, 0.8, 0.4, -0.4, 1.0, 1.5, -2.2, -0.5, -1.4),
    sweepB: P(0.55, 0.3, 1.6, 0.0, -0.8, 0.8, 1.5, -2.2, -1.2, -0.2),
    wheel: P(0.15, -0.05, 2.2, 0.3, 0.6, 1.5, 0.6, -0.6, -0.5, -0.3),
    zip: P(0.75, 0.2, 1.7, 0.0, -1.4, 0.4, 0.6, -1.4, -0.8, -0.6),
    land: P(0.55, 0.25, 1.9, 0.2, -1.2, 0.6, 1.3, -1.9, -0.4, -1.2),
    victory: P(-0.05, -0.15, 2.6, 2.2, 0.3, 0.6, 0.15, -0.05, -0.12, -0.05),
    shoulder: P(0.0, -0.1, 2.4, 2.3, 0.2, 1.4, 0.15, -0.05, -0.12, -0.05),
  };

  // ---------------- the ultimate's field: dusk, a harvest moon, and wheat ----------------
  class Field {
    constructor(c, d) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.d = d; this.t = 0; this.dead = false; this.seeds = []; for (let i = 0; i < 140; i++) this.seeds.push({ u: Math.random(), h: U.rand(0.7, 1.15), ph: Math.random() * 6, cut: 0 }); }
    update(dt, m) {
      this.t += dt;
      const live = m.cine === this.c || (m.kill && m.kill.d === this.d && !m.kill.done);
      if (!live) { this.d.field = U.damp(this.d.field, 0, 4, dt); this.d.moon = U.damp(this.d.moon, 0, 4, dt); this.d.sky = U.damp(this.d.sky, 0, 4, dt); if (this.d.field < 0.02 && this.d.moon < 0.02) this.dead = true; }
    }
    draw(ctx, m) {
      const d = this.d, V = m.cam.view(), W = V.x1 - V.x0;
      if (d.sky > 0.01) {
        ctx.globalAlpha = d.sky;
        const g = ctx.createLinearGradient(0, V.y0, 0, 0);
        g.addColorStop(0, '#2a2140'); g.addColorStop(0.7, '#a2526a'); g.addColorStop(1, '#f0a85a');
        ctx.fillStyle = g; ctx.fillRect(V.x0 - 20, V.y0 - 20, W + 40, -V.y0 + 20);
        ctx.globalAlpha = 1;
      }
      if (d.moon > 0.01) {
        const mx = d.mx === undefined ? (V.x0 + V.x1) / 2 : d.mx, my = d.my === undefined ? -560 : d.my, R = d.mr || 170;
        ctx.globalAlpha = d.moon * 0.25; ctx.fillStyle = '#fff0c0';
        ctx.beginPath(); ctx.arc(mx, my, R * 1.4, 0, TAU); ctx.fill();
        ctx.globalAlpha = d.moon;
        ctx.fillStyle = '#ffe7a6'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(mx, my, R, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(214,178,100,0.55)';
        for (const [a, r, q] of [[0.6, 0.45, 0.16], [2.2, 0.5, 0.12], [4.0, 0.3, 0.2], [5.2, 0.62, 0.09]]) { ctx.beginPath(); ctx.arc(mx + Math.cos(a) * R * r, my + Math.sin(a) * R * r, R * q, 0, TAU); ctx.fill(); }
        // cut in two
        if (d.split > 0) {
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10 * (1 - d.split * 0.6);
          ctx.beginPath(); ctx.arc(mx - R * 0.4, my + R * 0.9, R * 1.6, -1.9, -0.3); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      if (d.field > 0.01) {
        const H = 120 * d.field, t = this.t;
        ctx.save();
        ctx.lineCap = 'round';
        for (const sd of this.seeds) {
          const x = V.x0 - 40 + sd.u * (W + 80), cut = sd.cut > 0 || (d.cutR > 0 && Math.abs(x - d.cutX) < d.cutR), h = H * sd.h * (cut ? 0.3 : 1);
          let lean = Math.sin(t * 1.6 + sd.ph) * 0.12;
          // the whirl flattens a ring round her
          if (d.cx !== undefined) { const dd = x - d.cx; if (Math.abs(dd) < d.flat) lean += U.sign(dd) * 0.9 * (1 - Math.abs(dd) / d.flat); }
          const tx = x + Math.sin(lean) * h, ty = -Math.cos(lean) * h;
          ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
          ctx.beginPath(); ctx.moveTo(x, 2); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.strokeStyle = '#c9a04a'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(x, 2); ctx.lineTo(tx, ty); ctx.stroke();
          if (!cut) {
            ctx.fillStyle = WHEAT_HEX; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(tx, ty - 6, 3.4, 9, lean, 0, TAU); ctx.fill(); ctx.stroke();
          }
        }
        ctx.restore();
      }
    }
  }
  /** chain wound round the foe (the ultimate and the finale) */
  function coils(ctx, o, k, t) {
    if (k <= 0.01) return;
    const J = o.pup.J, n = Math.round(1 + k * 6);
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const u = i / 6, x = U.lerp(J.neck.x, U.lerp(J.kF.x, J.kB.x, 0.5), u), y = U.lerp(J.neck.y + 4, U.lerp(J.kF.y, J.kB.y, 0.5), u);
      const tilt = Math.sin(i * 1.7 + t) * 0.25;
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(x, y, 16, 5, tilt, 0, TAU); ctx.stroke();
      ctx.strokeStyle = STEEL_HEX; ctx.lineWidth = 2.6; ctx.setLineDash([4, 2.5]);
      ctx.beginPath(); ctx.ellipse(x, y, 16, 5, tilt, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // ---------------- element ----------------
  SL.Elements.chain = {
    rgb: STEEL, card: 'mote', sfx: 'slice',
    hit(x, y, p) { sparks(x, y, Math.round(3 + 4 * p)); FX.cutBurst(x, y, Math.round(3 + 3 * p), 0.7 + p * 0.2); Au().play('slice', 0.5); },
    jump(x, y) { chaff(x, y, 4); },
    mote(x, y, vx, vy) { FX.add({ type: 'petal', x, y, vx, vy, life: 0.5, size: 4, rot: Math.random() * 6, vr: 8, color: WHEAT, add: false }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.chain = function (x, y, vx, vy) {
      const sp = Math.hypot(vx, vy) || 1;
      FX.add({ type: 'streak', x, y, vx: (vx / sp) * 340, vy: (vy / sp) * 340, drag: 6, life: 0.15, size: 1.8, len: U.rand(22, 40), color: Math.random() < 0.5 ? '255,255,255' : STEEL, fill: true, add: false });
      if (Math.random() < 0.12) FX.add({ type: 'petal', x, y, vx: vx * 0.2, vy: vy * 0.2 - 60, ay: 400, life: 0.6, size: 3.5, rot: Math.random() * 6, vr: 8, color: WHEAT, add: false });
    };
  }

  // ---------------- icons ----------------
  const ICONS = {
    hook(ctx, s) {
      ctx.lineWidth = 0.1 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.44 * s, 0.32 * s); ctx.lineTo(0.06 * s, -0.12 * s); ctx.stroke();
      ctx.beginPath(); ctx.arc(0.12 * s, 0.02 * s, 0.26 * s, -2.2, 0.9); ctx.stroke();
    },
    weight(ctx, s) {
      ctx.beginPath(); ctx.arc(0.1 * s, 0.16 * s, 0.24 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.08 * s; ctx.setLineDash([0.08 * s, 0.06 * s]);
      ctx.beginPath(); ctx.moveTo(-0.4 * s, -0.42 * s); ctx.quadraticCurveTo(-0.2 * s, 0, 0.06 * s, -0.06 * s); ctx.stroke();
      ctx.setLineDash([]);
    },
    sweep(ctx, s) {
      ctx.lineWidth = 0.1 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(0, 0.26 * s, 0.44 * s, 0.14 * s, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke();
      ctx.fillRect(-0.48 * s, 0.38 * s, 0.96 * s, 0.06 * s);
    },
    wheel(ctx, s) {
      ctx.lineWidth = 0.08 * s; ctx.setLineDash([0.09 * s, 0.06 * s]);
      ctx.beginPath(); ctx.arc(0, 0, 0.36 * s, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(0.36 * s, 0, 0.12 * s, 0, TAU); ctx.fill();
    },
    leap(ctx, s) {
      ctx.lineWidth = 0.09 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0.3 * s, 0.4 * s, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.3 * s, -0.04 * s); ctx.lineTo(0.42 * s, 0.1 * s); ctx.lineTo(0.24 * s, 0.12 * s); ctx.stroke();
      ctx.fillRect(-0.46 * s, 0.38 * s, 0.92 * s, 0.06 * s);
    },
    harvest(ctx, s) {
      ctx.beginPath(); ctx.arc(0, -0.08 * s, 0.34 * s, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(0.14 * s, -0.16 * s, 0.3 * s, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 0.06 * s;
      for (const x of [-0.3, -0.1, 0.1, 0.3]) { ctx.beginPath(); ctx.moveTo(x * s, 0.46 * s); ctx.lineTo(x * s, 0.2 * s); ctx.stroke(); }
    },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'hook', name: 'Chain Hook', cd: 4.2,
      desc: 'Throws the sickle out on its chain. If it bites (even into a guard) the foe is HOOKED and yanked in close. While they\'re on the chain it becomes REEL IN: one hard pull hauls them through the air into a rising cut.',
      icon: ICONS.hook,
      ai: { range: [150, 470], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 200 && o.state !== 'down' && o.state !== 'getup' && !(f.hookT > 0) },
      start(f, m) {
        f.vx = 0; f.face();
        f.d.reel = f.hookT > 0;
        if (f.d.reel) rename(m, f, 'Reel In');
        if (!f.onGround) { f.vy = -100; f.grav = 0.35; }
        Au().play(f.d.reel ? 'clack' : 'whoosh', 0.7);
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (d.reel) {
          // one hard pull: they come flying in, into a rising cut
          if (t < 0.1) { f.pose(K.yank, 40); return false; }
          if (!d.pulled) {
            d.pulled = true; d.from = o.x; d.fromY = o.y;
            if (o.hp > 0 && o.state !== 'ko' && o.state !== 'ultVictim') { o.interrupt(); o.setState('hurt', true); o.stun = 0.6; o.vx = 0; }
            Au().play('clang', 0.7);
          }
          if (t < 0.28) {
            const k = (t - 0.1) / 0.18;
            if (o.state === 'hurt') { o.x = U.lerp(d.from, f.x + f.facing * 70, U.ease.in(k)); o.y = Math.min(0, U.lerp(d.fromY, 0, k) - Math.sin(k * Math.PI) * 70); o.onGround = o.y >= 0; o.vx = o.vy = 0; }
            f.pose(K.yank, 40);
            return false;
          }
          if (!d.cut) {
            d.cut = true;
            unhook(f);
            f.hitbox({ ox: 48, oy: -80, hw: 62, hh: 74, life: 0.1, dmg: 20, kb: [120, -980], launch: true, unblockable: true });
            crescent(f.x + f.facing * 40, f.y - 80, f.facing > 0 ? -1.2 : Math.PI + 1.2, 70);
            Au().play('slash', 1);
          }
          f.pose(K.reapB, 40);
          f.pup.trailOn = t < 0.4 ? 'handF' : null;
          return t >= 0.52;
        }
        f.keys([[0, K.throwA], [0.1, K.throwB, U.ease.out], [0.5, K.throwB], [0.62, K.idle]], t, 40);
        if (t < 0.1) return false;
        if (!d.thrown) {
          d.thrown = true;
          const J = f.pup.J, c = o.center();
          d.anchor = { x: J.hF.x, y: J.hF.y };
          d.ang = U.clamp(Math.atan2(c.y - d.anchor.y, Math.abs(c.x - d.anchor.x)), -0.6, 0.5);
          d.dir = f.facing; d.r = 0; d.spin = 0;
          d.hb = f.hitbox({ attach: d.anchor, flip: false, ox: 0, oy: 0, hw: 32, hh: 36, life: 0.3, dmg: 10, kb: [80, -40], stun: 0.55, kbDir: -f.facing, guardBreak: true, chipK: 0.3, clash: false, onHit(tg, res) { if (res === 'hit' || res === 'block') d.caught = tg; } });
          Au().play('throw', 0.8);
        }
        if (d.caught && !d.yank) {
          d.yank = true; d.yt = t; d.from = o.x; d.hb.dead = true;
          hook(f, d.caught, m);
          f.pup.fx.sk = null;
        }
        if (d.yank) {
          // in they come
          const k = U.clamp((t - d.yt) / 0.2, 0, 1);
          if (o.isHit() && o.state !== 'launched') { o.x = U.lerp(d.from, f.x + f.facing * 86, U.ease.in(k)); o.vx = 0; }
          f.pose(K.yank, 40);
          return t >= d.yt + 0.34;
        }
        // out to the end of the chain, then back
        const out = t < 0.32;
        d.r = out ? Math.min(460, d.r + 2100 * dt) : Math.max(0, d.r - 2600 * dt);
        d.spin += dt * 24;
        const J = f.pup.J;
        d.anchor.x = J.hF.x + d.dir * Math.cos(d.ang) * d.r;
        d.anchor.y = J.hF.y + Math.sin(d.ang) * d.r;
        f.pup.fx.sk = { x: d.anchor.x, y: d.anchor.y, ang: out ? (d.dir > 0 ? d.spin : Math.PI - d.spin) : (d.dir > 0 ? Math.PI + d.ang : -d.ang), flip: d.dir };
        if (!out && d.r <= 0) { f.pup.fx.sk = null; return true; }
        return t > 1;
      },
      cancel(f) { f.pup.fx.sk = null; f.pup.trailOn = null; if (f.d.hb) f.d.hb.dead = true; },
    },
    {
      id: 'weight', name: 'Iron Weight', cd: 5.5,
      desc: 'Whirls the iron weight once overhead and brings it crashing down out in front, crushing guards and bouncing the foe up. While they\'re on the chain it becomes HARVEST SWING: she hauls them up over her head in a full circle and slams them down behind her.',
      icon: ICONS.weight,
      ai: { range: [70, 300], w: 1.1, cond: (f, o) => (f.hookT > 0) || (o.onGround && o.state !== 'down' && o.state !== 'getup') },
      start(f, m) {
        f.vx = 0; f.face();
        const o = f.opp;
        f.d.swing = f.hookT > 0 && o.hp > 0 && o.state !== 'down' && o.state !== 'getup' && o.state !== 'ko';
        if (f.d.swing) rename(m, f, 'Harvest Swing');
        Au().play('whoosh', 0.7);
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (d.swing) {
          if (t < 0.1) { f.pose(K.yank, 30); return false; }
          if (!d.held) {
            d.held = true; d.r = U.clamp(Math.abs(o.x - f.x), 120, 200); d.side = U.sign(o.x - f.x) || f.facing;
            o.interrupt(); o.setState('hurt', true); o.stun = 1.2; o.vx = o.vy = 0;
            Au().play('whoosh', 1.2);
          }
          const k = (t - 0.1) / 0.55;
          if (k < 1 && o.hp > 0 && o.state === 'hurt') {
            const ang = Math.PI * (0.05 + k * 0.95);
            o.x = f.x + d.side * Math.cos(ang) * d.r;
            o.y = Math.min(-10, -Math.sin(ang) * d.r * 1.35);
            o.vx = o.vy = 0; o.onGround = false;
            SL.copyPose(TMP, PO.launched); TMP[10] = -d.side * o.facing * ang * 2; o.pup.set(TMP, 40);
            f.pose(K.whirl, 30);
            if (Math.random() < dt * 30) chaff(o.x, o.y - 40, 1);
            return false;
          }
          if (!d.slam) {
            d.slam = true; d.st = t;
            unhook(f);
            f.facing = -d.side;
            f.hitbox({ attach: null, flip: false, x: o.x, y: o.y - 50, hw: 64, hh: 74, life: 0.06, dmg: 30, kb: [160, 1000], heavy: true, unblockable: true, kbDir: -d.side, clash: false });
            FX.decal(o.x, 0, 90, 'crack', 6); FX.dust(o.x, 0, 14); chaff(o.x, -10, 8);
            m.cam.shake(14);
            Au().play('heavy', 1.2);
          }
          f.pose(K.slam, 30);
          return t >= d.st + 0.3;
        }
        // overhead, then down out in front
        const J = f.pup.J;
        f.keys([[0, K.swingA], [0.22, K.overhead, U.ease.out], [0.3, K.slam, U.ease.in], [0.55, K.slam], [0.66, K.idle]], t, 40);
        const k = U.clamp(t / 0.3, 0, 1), ang = Math.PI * (1.4 - k * 1.25), R = U.lerp(40, 190, k);
        if (t < 0.5) f.pup.fx.wt = { x: J.hB.x + f.facing * Math.cos(ang) * R * (k < 0.7 ? 0.5 : 1), y: Math.min(-8, J.hB.y - Math.sin(ang) * R) };
        else f.pup.fx.wt = null;
        if (f.at(0.3)) {
          f.hitbox({ ox: 200, oy: -60, hw: 76, hh: 92, life: 0.1, dmg: 24, kb: [200, -460], launch: true, guardBreak: true, heavy: true });
          const x = f.x + f.facing * 200;
          FX.dust(x, 0, 12); FX.decal(x, 0, 70, 'crack', 6); sparks(x, -10, 8);
          m.cam.shake(10);
          Au().play('heavy', 0.9); Au().play('clang', 0.5);
        }
        return t >= 0.66;
      },
      cancel(f) { f.pup.fx.wt = null; },
    },
    {
      id: 'sweep', name: 'Reaping Sweep', cd: 5,
      desc: 'Drops low and lets the sickle out on its chain in a wide, flat swing along the floor, like cutting a field. Anyone standing in it is cut off their feet; anyone in the air is safe.',
      icon: ICONS.sweep,
      ground: true,
      ai: { range: [0, 270], w: 1.0, cond: (f, o) => o.onGround && o.state !== 'down' && o.state !== 'getup' },
      start(f) { f.vx = 0; f.face(); Au().play('whoosh', 0.8); },
      update(f, t, dt, m) {
        f.keys([[0, K.sweepA], [0.06, K.sweepA], [0.2, K.sweepB, U.ease.out], [0.42, K.sweepB], [0.54, K.idle]], t, 40);
        if (t >= 0.06 && t < 0.34) {
          // the sickle swings round low, from behind her to out in front
          const k = Math.min(1, (t - 0.06) / 0.14), ang = Math.PI * (1 - k), R = U.lerp(60, 270, Math.sin(k * Math.PI * 0.5));
          const x = f.x + f.facing * Math.cos(ang) * R, y = -14 - Math.sin(ang) * 18;
          f.pup.fx.sk = { x, y, ang: f.facing > 0 ? -ang : Math.PI + ang, flip: f.facing };
          if (Math.random() < dt * 40) { FX.dust(x, 0, 1, f.facing); chaff(x, -6, 1); }
        } else f.pup.fx.sk = null;
        if (f.at(0.16)) {
          f.hitbox({ ox: 140, oy: -26, hw: 150, hh: 30, life: 0.14, dmg: 18, kb: [150, -480], launch: true });
          Au().play('slash', 0.9);
        }
        return t >= 0.54;
      },
      cancel(f) { f.pup.fx.sk = null; },
    },
    {
      id: 'wheel', name: 'Chain Wheel', cd: 7,
      desc: 'Spins the weighted chain in a great wheel in front of her. Shots are batted out of the air, and a foe who walks into it gets hit again and again, then flung away.',
      icon: ICONS.wheel,
      ai: { range: [0, 180], w: 0.7 },
      start(f) { f.vx = 0; f.face(); if (!f.onGround) { f.vy = -120; f.grav = 0.3; } Au().play('whoosh', 0.9); },
      update(f, t, dt, m) {
        const d = f.d;
        f.pose(K.wheel, 30);
        const J = f.pup.J, cx = f.x + f.facing * 84, cy = f.y - 74;
        if (t < 0.7) {
          const a = t * 26;
          f.pup.fx.wt = { x: cx + Math.cos(a) * 74, y: cy + Math.sin(a) * 74 };
          if (Math.random() < dt * 40) FX.add({ type: 'streak', x: f.pup.fx.wt.x, y: f.pup.fx.wt.y, vx: -Math.sin(a) * 500, vy: Math.cos(a) * 500, drag: 6, life: 0.16, size: 1.8, len: 30, color: STEEL, fill: true, add: false });
          // shots are batted out of the air
          for (const e of m.ents) {
            if (e.kind !== 'proj' || e.dead || e.owner === f) continue;
            if (Math.hypot(e.x - cx, e.y - cy) < 120) { e.die(m, 'clash'); sparks(e.x, e.y, 8); Au().play('clang', 0.5); if (!SL.Settings.get('hideCallouts')) FX.text(e.x, e.y - 40, 'BATTED AWAY', '#dbe6f0', 18); }
          }
          for (const k of [0.08, 0.22, 0.36, 0.5]) if (f.at(k)) f.hitbox({ ox: 84, oy: -74, hw: 86, hh: 84, life: 0.08, dmg: 7, kb: [150, -100], stun: 0.36 });
          return false;
        }
        if (!d.fling) {
          d.fling = true;
          f.pup.fx.wt = null;
          f.hitbox({ ox: 90, oy: -74, hw: 96, hh: 88, life: 0.1, dmg: 13, kb: [520, -420], launch: true });
          sparks(cx, cy, 10, f.facing > 0 ? 0 : Math.PI);
          Au().play('clang', 0.8);
        }
        return t >= 0.86;
      },
      cancel(f) { f.pup.fx.wt = null; },
    },
    {
      id: 'leap', name: 'Crescent Leap', cd: 6,
      desc: 'Hurls the sickle into the floor beyond the foe and lets the chain whip her across: she cuts through them on the way past and lands behind them. With the foe on the chain, she reels herself straight into them knee-first instead.',
      icon: ICONS.leap,
      ai: { range: [140, 620], w: 0.9, cond: (f, o, d, dy) => Math.abs(dy) < 160 },
      start(f, m) {
        f.vx = 0; f.face();
        f.d.reel = f.hookT > 0;
        if (f.d.reel) rename(m, f, 'Reel Up');
        Au().play('throw', 0.7);
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (t < 0.12) { f.pose(K.throwA, 40); return false; }
        if (!d.go) {
          d.go = true;
          d.dir = U.sign(o.x - f.x) || f.facing;
          d.tx = d.reel ? o.x - d.dir * 66 : U.clamp(o.x + d.dir * 150, 60, m.arena.width - 60);
          d.x0 = f.x;
          if (!d.reel) f.pup.fx.sk = { x: d.tx + d.dir * 20, y: -8, ang: d.dir > 0 ? -2.4 : -0.74, flip: d.dir };
          Au().play('clang', 0.6);
          sparks(d.tx, -6, 6);
        }
        const k = U.clamp((t - 0.12) / 0.22, 0, 1);
        if (k < 1) {
          f.passThrough = !d.reel;
          f.onGround = false; f.vy = 0; f.grav = 0;
          f.x = U.lerp(d.x0, d.tx, U.ease.in(k));
          f.y = -Math.sin(k * Math.PI) * (d.reel ? 50 : 100);
          f.facing = d.dir;
          f.pose(K.zip, 40); f.ghost(0.1);
          f.pup.trailOn = 'handF';
          if (!d.hit && k > 0.35) {
            d.hit = true;
            if (d.reel) f.hitbox({ ox: 30, oy: -70, hw: 54, hh: 70, life: 0.12, dmg: 18, kb: [140, -80], stun: 0.5 });
            else f.hitbox({ ox: 0, oy: -70, hw: 66, hh: 80, life: 0.14, dmg: 22, kb: [240, -700], launch: true, kbDir: -d.dir });
            Au().play('slash', 0.9);
          }
          return false;
        }
        if (!d.land) {
          d.land = true;
          f.passThrough = false; f.y = 0; f.onGround = true; f.grav = 1; f.vx = 0; f.vy = 0;
          f.pup.fx.sk = null; f.pup.trailOn = null;
          f.face();
          FX.dust(f.x, 0, 6, d.dir);
          if (!d.reel) crescent(f.x - d.dir * 40, -80, d.dir > 0 ? Math.PI * 0.8 : Math.PI * 0.2, 80);
        }
        f.pose(K.land, 30);
        return t >= 0.52;
      },
      cancel(f) { f.passThrough = false; f.pup.fx.sk = null; f.pup.trailOn = null; f.grav = 1; },
    },
  ];

  // ---------------- ultimate: Last Harvest ----------------
  const ultimate = {
    name: 'Last Harvest',
    kanji: '収穫',
    desc: 'Wraps the foe in chain and the stage becomes wheat at dusk. She swings them round and round overhead, cutting the field flat, then leaps after them and cuts one crescent across the harvest moon.',
    icon: ICONS.harvest,
    start(c, m) {
      const d = (c.d = { field: 0, moon: 0, sky: 0, wrap: 0, split: 0, flat: 0, hi: -1 });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.dir = U.sign(c.o.x - c.f.x) || c.f.facing;
      d.cx = U.clamp(c.f.x, 360, m.arena.width - 360);
      d.mx = d.cx + d.dir * 160; d.my = -480; d.mr = 160;
      m.addEnt(new Field(c, d));
      m.addEnt({ kind: 'fx', layer: 'front', t: 0, dead: false, update(dt, mm) { this.t += dt; if (mm.cine !== c) this.dead = true; }, draw(ctx) { coils(ctx, c.o, d.wrap, this.t); } });
      unhook(c.f);
      c.f.pup.fx.hookTo = c.o;
      Au().play('throw', 1); Au().play('clack', 0.8);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      o.vx = o.vy = 0;
      // the chain winds round them, and the field comes up out of the stage
      if (t < 1.1) {
        d.wrap = U.clamp((t - 0.2) / 0.8, 0, 1);
        d.sky = U.damp(d.sky, 1, 3, dt); d.moon = U.damp(d.moon, 1, 2.5, dt); d.field = U.damp(d.field, 1, 3, dt);
        f.x = U.damp(f.x, d.cx, 6, dt); f.facing = dir; f.pose(K.yank, 12);
        if (Math.floor(t * 8) !== Math.floor(pt * 8)) Au().play('clack', 0.4);
        o.pup.set(PO.block, 10);
        m.focus = { x: (f.x + o.x) / 2, y: -200, z: 0.95, k: 3 };
        return false;
      }
      // round and round over her head, the field cut flat beneath
      if (t < 3.3) {
        const k = (t - 1.1) / 2.2, a = -Math.PI / 2 - dir * ((t - 1.1) * (5 + k * 4));
        const R = 230;
        o.onGround = false;
        o.x = f.x + Math.cos(a) * R; o.y = Math.min(-16, -170 + Math.sin(a) * R * 0.8);
        SL.copyPose(TMP, PO.launched); TMP[10] = a * 1.2; o.pup.set(TMP, 40);
        f.pose(K.whirl, 20);
        f.facing = U.sign(o.x - f.x) || dir;
        d.flat = U.damp(d.flat, 300, 3, dt);
        // each pass through the bottom of the swing cuts the field (and them)
        const lap = Math.floor((t - 1.1) * (5 + k * 4) / Math.PI + 0.5);
        if (lap !== d.hi) { d.hi = lap; m.ultHit(c, 11, { stop: 0.03, shake: 6, sfx: 'slash', power: 1 }); chaff(o.x, -20, 14, (o.x - f.x) * 2); }
        if (Math.random() < dt * 20) FX.add({ type: 'streak', x: o.x, y: o.y - 50, vx: -Math.sin(a) * 700, vy: Math.cos(a) * 700, drag: 5, life: 0.2, size: 2, len: 40, color: STEEL, fill: true, add: false });
        m.focus = { x: f.x, y: -240, z: 0.78, k: 3 };
        return false;
      }
      // let go: up toward the moon
      if (t < 3.9) {
        if (cross(3.3)) { d.wrap = 0.4; f.pup.fx.hookTo = null; Au().play('whoosh', 1.2); m.ultHit(c, 8, { stop: 0.04, shake: 8, sfx: 'hit' }); }
        o.x = U.damp(o.x, d.mx - dir * 40, 3, dt); o.y = U.damp(o.y, -500, 3.5, dt);
        SL.copyPose(TMP, PO.launched); TMP[10] = t * 7; o.pup.set(TMP, 30);
        f.pose(K.reapA, 20);
        m.focus = { x: (f.x + o.x) / 2, y: -360, z: 0.72, k: 3 };
        return false;
      }
      // she leaps after them...
      if (t < 4.35) {
        if (cross(3.9)) { Au().play('whoosh', 1); FX.dust(f.x, 0, 10); }
        const u = (t - 3.9) / 0.45;
        f.y = -U.ease.out(u) * 520; f.x = U.damp(f.x, o.x - dir * 90, 5, dt);
        f.facing = dir; f.pose(K.cutA, 30); f.ghost(0.1);
        o.y = U.damp(o.y, -520, 3, dt);
        m.focus = { x: o.x, y: -460, z: 0.85, k: 5 };
        return false;
      }
      // ...and one crescent, clean across the moon
      if (cross(4.35)) {
        d.split = 0.01; d.wrap = 0;
        f.pup.snap(K.cutB); f.pup.trailOn = 'handF';
        crescent(o.x, o.y - 60, dir > 0 ? -0.6 : Math.PI + 0.6, 260, 0.5);
        m.flash('255,255,255', 0.7);
        Au().play('slash', 1.4); Au().play('heavy', 1);
        for (let i = 0; i < 30; i++) chaff(U.lerp(m.cam.view().x0, m.cam.view().x1, Math.random()), -30, 1);
        m.ultFinish(c, 125, dir * 360, -420);
      }
      d.split = Math.min(1, d.split + dt * 2);
      if (f.y < 0) { f.y = U.damp(f.y, 0, 5, dt); if (f.y > -3) f.y = 0; }
      f.pose(f.y < -5 ? K.cutB : K.land, 20);
      if (f.y >= 0 && f.pup.trailOn) { f.pup.trailOn = null; FX.dust(f.x, 0, 8); }
      return t >= 5.4;
    },
  };
  const TMP = new Array(14).fill(0);

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.23, cancel: 0.1, lunge: 55, trail: 'handF', trailT: [0.02, 0.1],
      keys: [[0, K.cutA], [0.07, K.cutB, U.ease.out], [0.23, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 66, oy: -84, hw: 56, hh: 40, dmg: 15, kb: [200, -60], stun: 0.3 }],
    },
    {
      dur: 0.25, cancel: 0.12, lunge: 55, trail: 'handF', trailT: [0.03, 0.12],
      keys: [[0, K.backA], [0.08, K.backB, U.ease.out], [0.25, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 64, oy: -96, hw: 58, hh: 42, dmg: 16, kb: [220, -70], stun: 0.32 }],
    },
    {
      // the weight on a short length of chain: pops them up
      dur: 0.3, cancel: 0.15, lunge: 50, trail: 'handB', trailT: [0.04, 0.16],
      keys: [[0, K.swingA], [0.1, K.swingB, U.ease.out], [0.3, K.idle]],
      hits: [{ t: 0.1, life: 0.08, ox: 80, oy: -80, hw: 70, hh: 50, dmg: 18, kb: [140, -400], stun: 0.4 }],
      fx(f, t) {
        const J = f.pup.J;
        f.pup.fx.wt = t < 0.22 ? { x: J.hB.x + f.facing * U.lerp(10, 60, Math.min(1, t / 0.1)), y: J.hB.y - 6 } : null;
      },
    },
    {
      // the reap: a big rising crescent
      dur: 0.46, cancel: 0.26, lunge: 50, trail: 'handF', trailT: [0.06, 0.2],
      keys: [[0, K.reapA], [0.12, K.reapB, U.ease.out], [0.34, K.reapB], [0.46, K.idle]],
      hits: [{ t: 0.12, life: 0.1, ox: 70, oy: -96, hw: 70, hh: 72, dmg: 27, kb: [360, -820], launch: true, heavy: true }],
      fx(f) {
        if (f.at(0.12)) { crescent(f.x + f.facing * 60, f.y - 90, f.facing > 0 ? -1.1 : Math.PI + 1.1, 80); Au().play('slash', 0.7); }
      },
    },
  ];
  const air = {
    // a downward crescent
    dur: 0.32, cancel: 0.18, grav: 0.4, trail: 'handF', trailT: [0.04, 0.16],
    keys: [[0, K.airA], [0.09, K.airB, U.ease.out], [0.32, PO.fall]],
    hits: [{ t: 0.09, life: 0.08, ox: 56, oy: -56, hw: 60, hh: 60, dmg: 21, kb: [220, -200], stun: 0.38 }],
  };

  // ---------------- the CPU: hook them, then go to work ----------------
  function think(ai, f, o, c) {
    const ok = (i) => f.cds[i] <= 0 && f.abilityOK(i);
    const melee = () => { ai.press('attack'); ai.comboT = 0.9; ai.comboPress = 0.12; ai.mx = 0; };
    const dist = c.dist, dy = c.dy, dir = c.dir;
    // on the chain: they're hers for a few seconds
    if (f.hookT > 0 && o.hp > 0) {
      if (dist <= 105 && Math.abs(dy) < 80) {
        if (ok(1) && o.state !== 'down' && Math.random() < 0.3) { ai.press('ab', 1); return true; }
        melee(); return true;
      }
      if (dist > 130) {
        const r = Math.random();
        if (ok(0) && r < 0.5) { ai.press('ab', 0); return true; }
        if (ok(4) && r < 0.75) { ai.press('ab', 4); return true; }
        if (ok(1) && dist < CHAIN && r < 0.9) { ai.press('ab', 1); return true; }
      }
      ai.mx = dir; ai.moveT = 0.2;
      if (dist > 160 && f.dashCd <= 0 && Math.random() < 0.4) ai.press('dash');
      return true;
    }
    // a foe up in the air: follow them up and cut
    if (!o.onGround && o.isHit() && dist < 240) {
      if (!f.onGround && Math.abs(dy) < 110) { melee(); return true; }
      if (f.jumps > 0 && dy < -70 && Math.random() < 0.6) { ai.press('jump'); ai.mx = dir; ai.moveT = 0.3; return true; }
    }
    // a foe reeling on the floor: string them, or reach in with the chain
    if ((o.state === 'hurt' || o.daze > 0) && o.onGround && dist <= 100 && Math.abs(dy) < 70 && Math.random() < 0.85) { melee(); return true; }
    if ((o.state === 'hurt' || o.daze > 0) && dist > 100 && dist < 460) {
      if (ok(0) && dist > 160 && Math.random() < 0.5) { ai.press('ab', 0); return true; }
      if (f.dashCd <= 0 && Math.random() < 0.6) { ai.mx = dir; ai.moveT = 0.2; ai.press('dash'); return true; }
    }
    // a foe on the floor: stand over them, ready
    if ((o.state === 'down' || o.state === 'getup') && dist > 90) { ai.mx = dir; ai.moveT = 0.2; return true; }
    // a guard up close: crush it with the weight, or hook it aside
    if ((o.state === 'block' || o.state === 'blockstun') && dist < 300 && Math.random() < 0.4) {
      if (ok(1) && dist > 70) { ai.press('ab', 1); return true; }
      if (ok(0) && dist > 150) { ai.press('ab', 0); return true; }
    }
    // at the chain's reach: throw the hook
    if (ok(0) && dist > 170 && dist < 460 && Math.abs(dy) < 160 && o.state !== 'down' && o.state !== 'getup' && Math.random() < 0.45) { ai.press('ab', 0); return true; }
    return false;
  }

  const introKeys = [[0, K.shoulder], [0.6, K.shoulder], [0.9, K.whirl, U.ease.out], [1.4, K.whirl], [1.7, K.idle, U.ease.out]];
  const vicKeys = [[0, K.idle], [0.3, K.shoulder, U.ease.out], [1.6, K.shoulder], [1.9, K.victory, U.ease.out], [2.8, K.victory], [3.1, K.idle]];

  const KARI = {
    id: 'kari',
    name: 'KARI',
    title: 'The Reaping Chain',
    kanji: '鎌',
    element: 'chain',
    elementRGB: STEEL,
    ghostColor: 'rgb(93,117,144)',
    trailRGB: STEEL,
    weapon: 'kusarigama',
    bio: 'A field hand from the terraced valleys. Learned the sickle before she could write her name, and the chain because a sickle on its own never reached far enough. Quiet, patient, and done with the conversation before you are.',
    style: { color: BODY, colorBack: BODY_B, glowRGB: STEEL, width: 6 },
    colors: { main: BODY, light: '#dbe6f0', dark: '#2a3646' },
    scarf: { n: 9, seg: 7, w: 6, c1: CLOTH, c2: '#e2563c', lift: 0.6 },
    stats: { hp: 1470, speed: 510, jump: 1000, toughness: 0.88 },
    dash: { speed: 1400, dur: 0.17, cd: 0.48 },
    ai: { range: [80, 320], abilityRate: 1.0, retreat: 0.2, dashRate: 1.1, antiProj: 3, ender: 2, enderRate: 0.6, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.whirl, portrait: K.portrait, victory: K.victory, runArms: [1.2, 1.0, -0.3, 1.4] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      hair(ctx, pup, J, alpha) { hat(ctx, J, alpha); },
      weapon(ctx, pup, J, alpha) { gear(ctx, pup, J, alpha); },
      back(ctx, pup, J, alpha) { if (pup.scarf) pup.scarf.draw(ctx, J.s, alpha); },
    },
    ambient(f, dt) {
      if (!f.m) return;
      const m = f.m;
      f.dmgMult = KIT;
      if (!f.chainFx || f.chainFx.dead) { f.chainFx = new ChainFx(f); m.addEnt(f.chainFx); }
      if (f.state !== 'attack' && f.state !== 'ability') f.pup.fx.wt = null;
      if (f.state !== 'ability') f.pup.fx.sk = null;
      // HOOKED: they can't get further away than the chain is long
      if (f.hookT > 0) {
        if (m.phase === 'fight') f.hookT -= dt;
        const o = f.opp;
        const lost = !o || o.hp <= 0 || f.hp <= 0 || f.state === 'launched' || f.state === 'down' || f.state === 'ko' || o.state === 'ko' || (m.phase !== 'fight' && m.phase !== 'ult');
        if (lost || f.hookT <= 0) { unhook(f, !lost); return; }
        if (m.phase !== 'fight' || o.state === 'ultVictim') return;
        const dx = o.x - f.x, L = Math.abs(dx);
        // a teleport snaps the chain
        if (L > CHAIN * 1.8) { unhook(f, true); FX.text(o.x, o.y - 160, 'SNAP!', '#dbe6f0', 26); return; }
        if (L > CHAIN) {
          o.x = f.x + U.sign(dx) * CHAIN;
          if (U.sign(o.vx) === U.sign(dx)) o.vx = -U.sign(dx) * 160;
          if (Math.random() < dt * 20) { const c = o.center(); sparks(c.x, c.y, 1); }
        }
      }
    },
    /** a big enough blow knocks the chain out of her hands */
    onHurt(f, src, h) { if (f.hookT > 0 && (h.launch || h.heavy)) unhook(f, true); },
    dashFx(f) { FX.add({ type: 'streak', x: f.x, y: f.y - 60, vx: -f.facing * 400, vy: 0, drag: 4, life: 0.2, size: 2, len: 40, color: STEEL, fill: true, add: false }); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      const J = f.pup.J;
      if (t > 0.9 && t < 1.4) { const a = t * 24; f.pup.fx.wt = { x: J.hB.x + Math.cos(a) * 46, y: J.hB.y - 30 + Math.sin(a) * 46 }; }
      else f.pup.fx.wt = null;
      if (f.at(0.9)) Au().play('whoosh', 0.8);
      if (f.at(1.4)) { Au().play('clack', 0.6); chaff(f.x, -10, 6); }
    },
    victory(f, tmp, t) {
      SL.samplePose(vicKeys, t % 3.4, tmp);
      if (f.at(1.9) || (t % 3.4 > 1.9 && t % 3.4 - 1.9 < 1 / 60)) chaff(f.x, f.y - 60, 6);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(KARI);
  SL.KariKit = { K, STEEL, STEEL_HEX, WHEAT, WHEAT_HEX, CLOTH, STRAW, drawSickle, drawChain, drawWeight, hat, chaff, sparks, crescent, coils, Field, CHAIN };
})();
