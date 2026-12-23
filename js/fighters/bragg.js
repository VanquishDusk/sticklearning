/* =====================================================================
   BRAGG — The Tall Tale (ego)
   Says he has won this tournament four times. He has never entered it.
   Says he wrestled a bear, caught a cannonball, landed a fish the size
   of a rowing boat. Nobody believes a word of it, which would be fine,
   except that the better his story is going, the bigger he gets.

   EGO: every blow he lands makes him bigger, every blow he takes cuts
   him down to size. Big Bragg hits harder, reaches further and shrugs
   off light hits (at LEGENDARY size nothing short of a launcher makes
   him flinch), but he's slow and very easy to hit. Small Bragg is quick
   and hard to hit, and hits like a small man. It drifts back to normal
   when nothing is happening.
   His moves are his stories: the fish that got away (THIS big), the bear
   he wrestled, the cannonball he caught, the crater he jumped into, and
   the one where he grew taller than a mountain.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does (tuned against the whole roster) */
  const KIT = 2.62;
  const CYAN = '#19a9c8', CYAN_B = '#12849e', CYAN_L = '#c9f0f8', CYAN_D = '#0b4f60', CYAN_RGB = '25,169,200';
  const GOLD = '#f2c14e', GOLD_D = '#a8791c', GOLD_RGB = '242,193,78';
  const HAIR = '#e8b13c', HAIR_D = '#b5841f';
  /** how big his head gets: smallest, largest, and where it settles when nothing is going on */
  const MIN = 0.72, MAX = 1.6, HOME = 1.0;
  /** at this size he shrugs off anything short of a launcher */
  const ARMOR_K = 1.45;
  const hide = () => SL.Settings.get('hideCallouts');

  // ---------------- element ----------------
  SL.Elements.ego = {
    rgb: CYAN_RGB, card: 'star', sfx: 'punch',
    hit(x, y, p) { stars(x, y, Math.round(2 + 3 * p)); },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 50, life: 0.25, color: GOLD_RGB, w: 4, flat: 0.35 }); },
    mote(x, y, vx, vy) { FX.add({ type: 'star', x, y, vx: vx * 0.5, vy: vy * 0.5, size: 9, life: 0.4, color: GOLD_RGB, rot: Math.random() * 6, add: false }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.ego = function (x, y, vx, vy) {
      if (Math.random() < 0.35) FX.add({ type: 'star', x, y, vx: vx * 0.15, vy: vy * 0.15 - 30, drag: 3, life: 0.3, size: 7, color: GOLD_RGB, rot: Math.random() * 6, add: false, layer: 1 });
    };
  }

  // ---------------- FX helpers ----------------
  function stars(x, y, n, rgb) {
    for (let i = 0; i < n; i++) FX.add({ type: 'star', x: x + U.rand(-16, 16), y: y + U.rand(-16, 16), vx: U.rand(-260, 260), vy: U.rand(-320, -60), ay: 600, drag: 1.5, size: U.rand(9, 15), life: U.rand(0.35, 0.6), color: rgb || GOLD_RGB, rot: Math.random() * 6, add: false });
  }
  function puff(x, y, n, sz) {
    for (let i = 0; i < n; i++) FX.add({ type: 'smoke', x: x + U.rand(-20, 20), y: y + U.rand(-10, 10), vx: U.rand(-220, 220), vy: U.rand(-120, 10), drag: 3, life: U.rand(0.4, 0.7), size: (sz || 1) * U.rand(8, 12), size1: (sz || 1) * U.rand(20, 30), color: '236,232,226', add: false, alpha: 0.85 });
  }
  function word(x, y, s, col, size) { if (!hide()) FX.text(x, y, s, col || '#ffffff', size || 30); }

  // ---------------- EGO: his size ----------------
  const egoOf = (f) => (f.ego === undefined ? (f.ego = HOME) : f.ego);
  /** change how big he thinks he is (and so how big he is) */
  function swell(f, dv) {
    const old = egoOf(f), nv = U.clamp(old + dv, MIN, MAX);
    f.ego = nv;
    const m = f.m;
    if (!m || m.phase !== 'fight') return;
    const k = f.size || 1, y = f.y - 190 * k;
    if (old < 1.3 && nv >= 1.3) { word(f.x, y, 'BIGGER!', GOLD, 30); Au().play('boing', 0.5); }
    if (old < 1.55 && nv >= 1.55) { word(f.x, y - 30, 'LEGENDARY!', GOLD, 38); Au().play('cheer', 0.4); stars(f.x, f.y - 120 * k, 10); }
    if (old > 0.86 && nv <= 0.86) { word(f.x, f.y - 150 * k, '...smaller', CYAN_L, 22); Au().play('sputter', 0.5); }
  }

  // ---------------- drawing ----------------
  /** a pompadour: a big golden quiff swept up off the front of his head */
  function hair(ctx, pup, J, alpha) {
    const s = J.s, R = SL.SK.head * s, hx = J.head.x, hy = J.head.y;
    const ux = J.up.x, uy = J.up.y, fx = J.fw.x, fy = J.fw.y;
    const pt = (a, b) => [hx + ux * a * R + fx * b * R, hy + uy * a * R + fy * b * R];
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    let p = pt(0.15, -1.02); ctx.moveTo(p[0], p[1]);
    p = pt(0.95, -0.85); let c = pt(0.75, -1.1); ctx.quadraticCurveTo(c[0], c[1], p[0], p[1]);
    c = pt(1.55, -0.3); p = pt(1.45, 0.55); ctx.quadraticCurveTo(c[0], c[1], p[0], p[1]);
    c = pt(1.6, 1.25); p = pt(0.95, 1.45); ctx.quadraticCurveTo(c[0], c[1], p[0], p[1]);
    c = pt(0.95, 0.95); p = pt(0.55, 0.85); ctx.quadraticCurveTo(c[0], c[1], p[0], p[1]);
    c = pt(0.4, 0.0); p = pt(0.15, -1.02); ctx.quadraticCurveTo(c[0], c[1], p[0], p[1]);
    ctx.closePath();
    ctx.fillStyle = HAIR; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.stroke();
    // a comb line or two
    ctx.strokeStyle = HAIR_D; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); p = pt(0.6, -0.6); ctx.moveTo(p[0], p[1]); c = pt(1.2, -0.2); p = pt(1.2, 0.7); ctx.quadraticCurveTo(c[0], c[1], p[0], p[1]); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  /** a row of medals pinned to his chest. He awarded all of them to himself */
  function medals(ctx, pup, J, alpha) {
    const s = J.s, fx = J.fw.x, fy = J.fw.y, w = pup.style.width * s;
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 3; i++) {
      const k = 0.18 + i * 0.11;
      const bx = U.lerp(J.neck.x, J.hip.x, k) + fx * w * 0.55, by = U.lerp(J.neck.y, J.hip.y, k) + fy * w * 0.55;
      // ribbon
      ctx.fillStyle = i === 1 ? '#d8323c' : '#2b5fb4';
      ctx.strokeStyle = INK; ctx.lineWidth = 1 * s;
      ctx.beginPath(); ctx.rect(bx - 2 * s, by - 4 * s, 4 * s, 4.5 * s); ctx.fill(); ctx.stroke();
      // disc
      ctx.fillStyle = GOLD;
      ctx.beginPath(); ctx.arc(bx + fx * 1.5 * s, by + 3.2 * s, 3.3 * s, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(bx + fx * 1.5 * s - 1 * s, by + 2.2 * s, 1 * s, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  /** at legendary size a gold rim lights up round him */
  function aura(ctx, pup, J, alpha) {
    const f = pup.owner;
    const a = f ? U.clamp(((f.size || 1) - (ARMOR_K - 0.08)) / 0.12, 0, 1) : 0;
    if (a <= 0.02) return;
    SL.drawSil(ctx, J, GOLD, pup.style.width + 9, alpha * a * (0.32 + 0.1 * Math.sin(pup.t * 8)), false);
  }

  /** the fish that got away: a big silver one (length L, centre x, y, angle ang) */
  function drawFish(ctx, x, y, L, ang, flop, a) {
    if (a <= 0.01 || L < 4) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.rotate(ang);
    // belly down, whichever way it points
    if (Math.cos(ang) < 0) ctx.scale(1, -1);
    const H = L * 0.3;
    ctx.lineJoin = 'round';
    // tail (at -x)
    ctx.fillStyle = '#8fb3c6'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, L * 0.025);
    ctx.beginPath();
    ctx.moveTo(-L * 0.38, 0);
    ctx.lineTo(-L * 0.56, -H * 0.7 + flop * H * 0.3);
    ctx.quadraticCurveTo(-L * 0.5, 0, -L * 0.56, H * 0.7 + flop * H * 0.3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // body
    ctx.fillStyle = '#b9d2de';
    ctx.beginPath(); ctx.ellipse(0, 0, L * 0.42, H * 0.55, 0, 0, TAU); ctx.fill(); ctx.stroke();
    // belly and back fin
    ctx.fillStyle = '#e9f3f7';
    ctx.beginPath(); ctx.ellipse(L * 0.02, H * 0.2, L * 0.3, H * 0.22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8fb3c6';
    ctx.beginPath(); ctx.moveTo(-L * 0.12, -H * 0.5); ctx.quadraticCurveTo(0, -H * 1.05, L * 0.12, -H * 0.52); ctx.closePath(); ctx.fill(); ctx.stroke();
    // gill, eye
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, L * 0.018);
    ctx.beginPath(); ctx.arc(L * 0.2, 0, H * 0.4, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(L * 0.3, -H * 0.12, H * 0.16, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(L * 0.32, -H * 0.12, H * 0.07, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** a cannonball: black iron, a white shine */
  function drawBall(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r + 2.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3c3a44'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.rotate(rot || 0);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = Math.max(2, r * 0.18); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, -2.5, -1.5); ctx.stroke();
    ctx.restore();
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(-0.08, -0.14, -0.5, 1.6, -0.6, 1.7, 0.32, -0.35, -0.3, -0.2),
    ready: P(0.15, 0.05, 1.0, 2.2, 0.7, 2.3, 0.45, -0.55, -0.4, -0.3),
    jab: P(0.3, 0.0, 1.62, 0.05, 0.7, 2.2, 0.55, -0.55, -0.45, -0.25),
    hookA: P(0.0, 0.0, 0.9, 2.2, -0.4, 1.6, 0.45, -0.5, -0.45, -0.25),
    hook: P(0.38, 0.05, 0.6, 2.0, 1.65, 0.25, 0.6, -0.6, -0.5, -0.25),
    upA: P(0.55, 0.2, -0.3, 1.2, 0.6, 2.0, 1.05, -1.4, -0.5, -0.45),
    up: P(-0.15, -0.32, 2.75, 0.35, 0.4, 1.6, 0.4, -0.3, -0.5, -0.2),
    spread: P(0.04, -0.12, 1.5, 0.1, -1.35, -0.1, 0.3, -0.35, -0.3, -0.2),
    over: P(-0.35, -0.25, 3.3, 0.25, 3.15, 0.35, 0.5, -0.5, -0.3, -0.25),
    slam: P(0.72, 0.3, 1.25, 0.1, 1.15, 0.15, 0.95, -1.05, -0.5, -0.3),
    wide: P(0.35, -0.1, 1.95, 0.45, 1.15, 0.6, 0.75, -0.85, -0.6, -0.3),
    hug: P(0.12, 0.15, 1.25, 1.5, 1.1, 1.6, 0.35, -0.4, -0.3, -0.25),
    bridge: P(-1.45, -0.7, 3.4, 0.4, 3.3, 0.5, 0.95, -1.7, 0.45, -1.4),
    stumble: P(0.6, 0.35, 1.4, 0.3, 0.9, 0.4, 0.9, -1.0, -0.6, -0.3),
    throwA: P(-0.25, -0.12, -2.3, -0.7, 1.0, 0.8, 0.5, -0.4, -0.5, -0.2),
    throwB: P(0.5, 0.1, 1.95, 0.1, -0.45, 0.8, 0.9, -1.0, -0.6, -0.3),
    self: P(-0.12, -0.25, 0.5, 2.6, -0.5, 1.7, 0.3, -0.3, -0.3, -0.2),
    flex: P(-0.1, -0.2, 1.7, 1.3, -1.6, -1.4, 0.35, -0.3, -0.35, -0.2),
    point: P(-0.05, -0.22, 2.65, 0.55, -0.5, 1.7, 0.3, -0.3, -0.3, -0.2),
    crouch: P(0.45, 0.1, 0.6, 1.6, 0.3, 1.8, 1.35, -2.2, -0.3, -1.7),
    tuck: P(0.3, 0.2, 2.6, 0.6, 2.4, 0.7, 1.6, -2.2, 1.2, -2.0),
    dive: P(0.0, 0.3, 2.9, 0.3, 2.7, 0.4, 0.15, -0.1, -0.2, -0.2),
    stomp: P(0.5, 0.3, 1.0, 0.8, -0.5, 1.0, 1.3, -1.9, -0.4, -1.0),
    elbowA: P(0.1, 0.0, 2.4, 1.8, 1.0, 1.5, 1.0, -1.5, 0.2, -1.0),
    elbow: P(0.65, 0.25, 0.55, 2.6, 0.2, 1.5, 0.9, -1.2, 0.3, -1.3),
    dash: P(0.6, -0.2, -0.9, 0.5, 1.2, 1.2, 1.0, -1.4, -0.7, -0.5),
    wave: P(-0.1, -0.25, 2.8, 0.6, -0.5, 1.7, 0.3, -0.3, -0.3, -0.2),
    reach: P(1.15, 0.5, 1.1, 0.2, 0.4, 1.0, 0.6, -0.4, -0.5, -0.2),
    show: P(0.05, -0.1, 1.85, 0.55, -0.5, 1.7, 0.3, -0.3, -0.3, -0.2),
    footUp: P(-0.12, 0.25, 1.0, 1.2, -0.8, 1.4, 1.55, -1.6, -0.2, -0.1),
    footDown: P(0.2, 0.35, 1.2, 1.0, -0.8, 1.2, 0.7, -0.1, -0.3, -0.1),
    cutin: P(-0.12, -0.25, 0.5, 2.6, 2.6, 0.5, 0.3, -0.3, -0.3, -0.2),
    portrait: P(0.0, -0.15, -0.5, 1.6, -0.6, 1.7, 0.12, -0.05, -0.12, -0.05),
  };
  /** a foe held up by the scruff: limp */
  const DANGLE = P(0.05, 0.4, 0.25, 0.2, -0.25, 0.2, 0.2, -0.25, -0.15, -0.2);
  const SQUEEZED = P(-0.2, -0.5, 0.4, 0.3, -0.3, 0.3, 0.3, -0.2, -0.3, -0.2);

  // ---------------- the fish: an effect that follows his hands ----------------
  class Fish {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.t = 0; this.dead = false; this.L = 0; this.a = 1; this.free = null; }
    update(dt) {
      this.t += dt;
      const f = this.f;
      if (this.free) {
        // the one that got away: flops off and is gone
        const q = this.free;
        q.vy += 1800 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.ang += q.va * dt;
        if (q.y > -10 && q.vy > 0) { q.vy = -q.vy * 0.5; q.vx *= 0.7; q.va *= -0.8; Au().play('thunk', 0.25); }
        this.a -= dt * 0.9;
        if (this.a <= 0) this.dead = true;
        return;
      }
      if (f.state !== 'ability' || !f.ab || f.ab.id !== 'fish') { this.letGo(); return; }
      this.L = U.damp(this.L, f.d.fishL || 0, 9, dt);
    }
    letGo() {
      if (this.free) return;
      const s = this.place();
      this.free = { x: s.x, y: s.y, ang: s.ang, vx: -this.f.facing * U.rand(120, 260), vy: -420, va: U.rand(-6, 6) };
    }
    place() {
      const f = this.f, J = f.pup.J, d = f.d;
      if (d.club) {
        // held by the tail like a club: it sticks out past his fists along the forearms
        const hx = (J.hF.x + J.hB.x) / 2, hy = (J.hF.y + J.hB.y) / 2, ex = (J.eF.x + J.eB.x) / 2, ey = (J.eF.y + J.eB.y) / 2;
        const ang = Math.atan2(hy - ey, hx - ex);
        return { x: hx + Math.cos(ang) * this.L * 0.48, y: hy + Math.sin(ang) * this.L * 0.48, ang };
      }
      // measured out between his hands: THIS big
      return { x: (J.hF.x + J.hB.x) / 2, y: (J.hF.y + J.hB.y) / 2 - 4, ang: Math.atan2(J.hF.y - J.hB.y, J.hF.x - J.hB.x) };
    }
    draw(ctx) {
      const s = this.free || this.place();
      drawFish(ctx, s.x, s.y, Math.max(this.L, 10), s.ang, Math.sin(this.t * 18) * (this.free ? 1 : 0.4), U.clamp(this.a, 0, 1));
    }
  }

  // ---------------- the cannonball ----------------
  function cannonball(f) {
    const o = f.opp, J = f.pup.J, k = f.size || 1;
    const dx = o.x - J.hF.x, dir = U.sign(dx) || f.facing;
    const T = 0.62;
    const vx = dir * U.clamp(Math.abs(dx) / T, 380, 1150);
    const r = 15 * k;
    return f.proj({
      x: J.hF.x, y: J.hF.y, vx, vy: -560, gravity: 1500, r, life: 2.4, dmg: 22, kb: [320, -320], stun: 0.42, heavy: true,
      guardBreak: k >= 1.2, groundDie: false, clashable: false, bounces: 0, rot: 0,
      onUpdate(p, dt, m) {
        p.rot += (p.vx / Math.max(8, p.r)) * dt;
        if (p.y >= -p.r) {
          p.y = -p.r;
          if (p.bounces < 1 && p.vy > 200) {
            p.bounces++;
            p.vy = -p.vy * 0.4;
            p.vx *= 0.85;
            FX.dust(p.x, 0, 6);
            m.cam.shake(3 + p.r * 0.15);
            Au().play('thunk', 0.6);
          } else {
            p.vy = 0;
            p.vx *= Math.pow(0.4, dt);
            if (Math.abs(p.vx) < 60) p.die(m, 'stop');
            if (Math.random() < dt * 20) FX.dust(p.x - U.sign(p.vx) * p.r, 0, 1, -U.sign(p.vx));
          }
        }
      },
      render(ctx, p) { drawBall(ctx, p.x, p.y, p.r, p.rot); },
      onDie(p, m, why) {
        if (why === 'hit') { stars(p.x, p.y, 5); Au().play('clang', 0.6); }
        FX.dust(p.x, 0, 4);
      },
    });
  }

  // ---------------- icons ----------------
  const ICONS = {
    fish(ctx, s) {
      ctx.save(); ctx.lineWidth = 0.05 * s;
      ctx.beginPath(); ctx.ellipse(0.02 * s, 0, 0.3 * s, 0.14 * s, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.24 * s, 0); ctx.lineTo(-0.42 * s, -0.14 * s); ctx.lineTo(-0.42 * s, 0.14 * s); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.44 * s, -0.34 * s); ctx.lineTo(-0.44 * s, -0.24 * s); ctx.moveTo(0.44 * s, -0.34 * s); ctx.lineTo(0.44 * s, -0.24 * s); ctx.moveTo(-0.44 * s, -0.29 * s); ctx.lineTo(0.44 * s, -0.29 * s); ctx.stroke();
      ctx.restore();
    },
    bear(ctx, s) {
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0.04 * s, 0.26 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(-0.2 * s, -0.2 * s, 0.1 * s, 0, TAU); ctx.arc(0.2 * s, -0.2 * s, 0.1 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.arc(0, 0.04 * s, 0.4 * s, 0.4, Math.PI - 0.4); ctx.stroke();
      ctx.restore();
    },
    cannon(ctx, s) {
      ctx.beginPath(); ctx.arc(0.08 * s, 0.06 * s, 0.26 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.05 * s;
      for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(-0.24 * s - k * 0.06 * s, (-0.22 + k * 0.14) * s); ctx.lineTo(-0.44 * s, (-0.22 + k * 0.14) * s); ctx.stroke(); }
    },
    boast(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.moveTo(-0.3 * s, 0.4 * s); ctx.lineTo(-0.3 * s, -0.05 * s); ctx.lineTo(0.3 * s, -0.05 * s); ctx.lineTo(0.3 * s, 0.4 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -0.42 * s); ctx.lineTo(0, -0.12 * s); ctx.moveTo(-0.13 * s, -0.28 * s); ctx.lineTo(0, -0.42 * s); ctx.lineTo(0.13 * s, -0.28 * s); ctx.stroke();
    },
    stomp(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.moveTo(-0.08 * s, -0.42 * s); ctx.lineTo(-0.08 * s, 0.1 * s); ctx.lineTo(0.18 * s, 0.1 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.45 * s, 0.32 * s); ctx.lineTo(-0.2 * s, 0.32 * s); ctx.lineTo(-0.1 * s, 0.2 * s); ctx.lineTo(0.1 * s, 0.2 * s); ctx.lineTo(0.2 * s, 0.32 * s); ctx.lineTo(0.45 * s, 0.32 * s); ctx.stroke();
    },
    ult(ctx, s) {
      ctx.lineWidth = 0.05 * s;
      ctx.beginPath(); ctx.arc(0.1 * s, -0.25 * s, 0.11 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0.1 * s, -0.14 * s); ctx.lineTo(0.1 * s, 0.2 * s); ctx.moveTo(0.1 * s, 0.2 * s); ctx.lineTo(-0.05 * s, 0.44 * s); ctx.moveTo(0.1 * s, 0.2 * s); ctx.lineTo(0.25 * s, 0.44 * s); ctx.stroke();
      ctx.beginPath(); ctx.arc(-0.3 * s, 0.36 * s, 0.035 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.3 * s, 0.4 * s); ctx.lineTo(-0.3 * s, 0.44 * s); ctx.stroke();
    },
  };

  // ---------------- abilities ----------------
  /** the foe can be caught right now */
  function grabbable(o, m) {
    return !o.noStag && m.phase === 'fight' && o.hp > 0 && o.inv <= 0 && o.state !== 'ko' && o.state !== 'ultVictim' && o.state !== 'strung' && o.state !== 'frozen' && o.state !== 'down';
  }
  function letGo(o) {
    if (!o) return;
    o.grav = 1;
    if (o.state === 'strung') { o.toFree(); o.inv = Math.max(o.inv, 0.15); }
  }
  /** a blow on a foe he's holding: lands through anything, and he keeps hold */
  function heldHit(f, o, dmg, opt) {
    const c = o.center();
    const res = o.takeHit(Object.assign({ dmg, kb: [0, 0], stun: 0.6, unblockable: true, force: true, element: 'ego', clash: false, x: o.x }, opt || {}), f, c.x, c.y);
    if (res === 'hit' && (!opt || !opt.release) && o.hp > 0) { o.setState('strung', true); o.vx = o.vy = 0; }
    return res;
  }

  const abilities = [
    {
      id: 'fish', name: 'The One That Got Away', cd: 4.4,
      desc: '"It was THIS big." He measures it out between his hands, and there it is: a fish as big as his ego. He grabs it by the tail and brings it down on the foe like a club. The bigger he is, the bigger the fish.',
      icon: ICONS.fish,
      ai: { range: [0, 330], w: 1.3, ground: true, cond: (f, o, d) => d < 140 + 110 * (f.size || 1) },
      ground: true,
      start(f, m) { f.vx = 0; f.d.fish = m.addEnt(new Fish(f)); f.d.fishL = 0; Au().play('charge', 0.25); },
      update(f, t, dt, m) {
        const k = f.size || 1, d = f.d;
        f.face();
        if (t < 0.32) {
          // "it was THIS big"
          f.pose(K.spread, 14);
          d.fishL = 70 + 70 * k;
          if (f.at(0.08)) word(f.x, f.y - 175 * k, 'THIS BIG!', CYAN_L, 26);
          return false;
        }
        d.club = true;
        d.fishL = 80 + 90 * k;
        if (t < 0.46) { f.pose(K.over, 22); return false; }
        if (f.at(0.46)) {
          f.vx = f.facing * 160;
          f.hitbox({ ox: 92, oy: -62, hw: 80, hh: 74, life: 0.08, dmg: 30, kb: k >= 1.25 ? [300, -760] : [360, -420], launch: k >= 1.25, heavy: true, stun: 0.48, guardBreak: k >= 1.3 });
          const x = f.x + f.facing * 120 * k;
          FX.add({ type: 'crescent', x, y: f.y - 60 * k, rot: f.facing > 0 ? 0.6 : Math.PI - 0.6, size: 30, size1: 110 * k, len: 12, vr: 0.6, life: 0.18, color: '185,210,222', add: false });
          for (let i = 0; i < 10; i++) FX.add({ type: 'hot', x: x + U.rand(-30, 30), y: f.y - U.rand(20, 80), vx: U.rand(-260, 260), vy: -U.rand(200, 500), ay: 1400, floor: 0, life: 0.5, size: 4, size1: 2, color: '170,214,240', add: false });
          word(x, f.y - 170 * k, 'SLAP!', '#ffffff', 34);
          m.cam.shake(5 + 5 * k);
          Au().play('thunk', 1); Au().play('punch', 0.7);
        }
        f.pose(K.slam, 26);
        if (t >= 0.78) { if (d.fish) d.fish.letGo(); return true; }
        return false;
      },
      cancel(f) { if (f.d.fish) f.d.fish.letGo(); },
    },
    {
      id: 'bear', name: 'Wrestled a Bear', cd: 7.5,
      desc: '"I wrestled a bear once. The bear lost." Throws his arms wide and charges; if he catches the foe, a guard doesn\'t matter: a bear hug, a squeeze, and a suplex over the back of his head.',
      icon: ICONS.bear,
      ai: { range: [0, 220], w: 1.0, ground: true, gb: true },
      ground: true,
      start(f) { f.vx = 0; f.d.held = false; Au().play('charge', 0.35); },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d, k = f.size || 1;
        if (!d.held) {
          if (t < 0.14) { f.face(); f.pose(K.crouch, 26); return false; }
          if (t < 0.42) {
            f.pose(K.wide, 30);
            f.vx = f.facing * 860;
            if (Math.random() < 0.6) FX.dust(f.x - f.facing * 10, f.y, 1, -f.facing);
            SL.Steady.shrug(f, o, m, 44, 52 * k + 26, 90 * k);
            if (grabbable(o, m) && Math.abs(o.x - f.x) < 52 * k + 26 && Math.abs(o.y - f.y) < 90 * k) {
              d.held = true; d.ht = t;
              o.interrupt();
              o.setState('strung', true);
              o.vx = o.vy = 0;
              o.grav = 0;
              o.facing = -f.facing;
              f.vx = 0;
              word(o.x, o.y - 170, 'GOTCHA!', '#ffffff', 30);
              Au().play('thunk', 0.9);
            }
            return false;
          }
          // missed: he stumbles on past
          f.pose(K.stumble, 16);
          f.vx = U.damp(f.vx, 0, 6, dt);
          return t >= 0.8;
        }
        const h = t - d.ht;
        if (o.state !== 'strung' && h < 0.9) { d.held = false; return true; }
        f.vx = 0;
        o.vx = o.vy = 0;
        if (h < 0.55) {
          // the hug: lifted off the floor and squeezed
          f.pose(K.hug, 20);
          o.x = U.damp(o.x, f.x + f.facing * 36 * k, 18, dt);
          o.y = U.damp(o.y, -18 * k, 12, dt);
          o.onGround = false;
          o.pup.set(SQUEEZED, 20);
          for (const at of [0.15, 0.35]) if (h - dt < at && h >= at) {
            heldHit(f, o, 9, { stun: 0.6 });
            stars(o.x, o.y - 80, 3);
            word(o.x, o.y - 160, 'SQUEEZE!', CYAN_L, 22);
            m.cam.shake(4);
            Au().play('crunch', 0.6);
          }
          return false;
        }
        if (h < 0.9) {
          // over the back of his head
          const u = U.ease.inOut((h - 0.55) / 0.35);
          f.pose(K.bridge, 12);
          const a = u * Math.PI;
          const r = 70 * k;
          o.x = f.x + f.facing * Math.cos(a) * r;
          o.y = -20 * k - Math.sin(a) * r * 1.1;
          o.onGround = false;
          SL.copyPose(o._tmp2, PO.launched); o._tmp2[10] = -f.facing * o.facing * a * 1.2; o.pup.set(o._tmp2, 30);
          return false;
        }
        if (!d.slam) {
          d.slam = true;
          o.y = -10;
          heldHit(f, o, 32, { kb: [260, -620], kbDir: -f.facing, launch: true, heavy: true, release: true, stun: 0.6 });
          letGo(o);
          FX.rockBurst(o.x, -6, 10, 320, 1, 0);
          FX.ring(o.x, -4, { r0: 10, r1: 140, life: 0.3, color: '255,255,255', w: 6, flat: 0.3 });
          word(o.x, -190, 'SUPLEX!', '#ffffff', 40);
          m.cam.shake(14);
          m.hitstop = Math.max(m.hitstop, 0.06);
          Au().play('heavy', 1); Au().play('quake', 0.5);
        }
        f.pose(K.crouch, 10);
        return h >= 1.25;
      },
      cancel(f) { if (f.d.held) letGo(f.opp); },
    },
    {
      id: 'cannon', name: 'Caught a Cannonball', cd: 4.6,
      desc: '"Caught a cannonball in my teeth once, and threw it back." Pulls one out from behind his back and lobs it. It bounces once and rolls on. Big Bragg throws bigger cannonballs, and they crush guards.',
      icon: ICONS.cannon,
      ai: { range: [240, 1000], w: 1.2 , ground: true },
      ground: true,
      start(f) { f.vx = 0; Au().play('charge', 0.3); },
      update(f, t) {
        f.face();
        if (t < 0.26) { f.pose(K.throwA, 16); f.d.ball = true; return false; }
        if (f.at(0.26)) { f.d.ball = false; cannonball(f); Au().play('throw', 0.9); Au().play('whoosh', 0.6); }
        f.pose(K.throwB, 26);
        return t >= 0.52;
      },
      cancel(f) { f.d.ball = false; },
    },
    {
      id: 'boast', name: 'Did I Ever Tell You...', cd: 10,
      desc: 'Stops to tell everyone how great he is, and gets bigger with every word. Light blows won\'t stop him mid-sentence, but a blow that lands while he\'s showing off takes him down twice as far. Finishes by puffing his chest out hard enough to shove anyone close away.',
      icon: ICONS.boast,
      ai: { range: [260, 1400], w: 0.9, ground: true, setup: true, cond: (f) => egoOf(f) < 1.42 },
      ground: true,
      start(f) { f.vx = 0; f.armor = 1; f.d.boasting = true; Au().play('charge', 0.4); },
      update(f, t, dt, m) {
        const k = f.size || 1;
        f.armor = 1;
        const ph = t < 0.35 ? K.self : t < 0.7 ? K.point : K.flex;
        f.pose(ph, 16);
        for (const [at, line] of [[0.12, 'Did I ever tell you'], [0.45, 'about the time'], [0.8, 'I was AMAZING?']]) {
          if (f.at(at)) {
            swell(f, 0.08);
            word(f.x, f.y - 190 * k - 10, line, CYAN_L, 22);
            stars(f.x, f.y - 120 * k, 4);
            Au().play('boing', 0.35 + at * 0.3);
          }
        }
        if (f.at(1.0)) {
          f.armor = 0;
          f.hitbox({ attach: null, flip: false, x: f.x, y: f.y - 60 * k, hw: 90 * k, hh: 70 * k, life: 0.08, dmg: 12, kb: [460, -200], kbDir: 'away', stun: 0.35, noSize: true });
          FX.ring(f.x, f.y - 70 * k, { r0: 20, r1: 150 * k, life: 0.3, color: GOLD_RGB, w: 6 });
          puff(f.x, f.y - 10, 6, k);
          m.cam.shake(5);
          Au().play('boom', 0.4);
        }
        if (t >= 1.15) { f.d.boasting = false; f.armor = 0; return true; }
        return false;
      },
      cancel(f) { f.d.boasting = false; f.armor = 0; },
    },
    {
      id: 'stomp', name: 'Made a Crater', cd: 6.5,
      desc: '"Jumped so high I made a crater when I came down." Leaps at the foe and lands feet first; the shockwave runs along the floor both ways. The bigger he is, the wider it goes, and big enough it crushes guards.',
      icon: ICONS.stomp,
      ai: { range: [140, 720], w: 1.0, ground: true, cond: (f, o) => o.onGround },
      ground: true,
      start(f) { f.vx = 0; Au().play('charge', 0.35); },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d, k = f.size || 1;
        if (t < 0.16) { f.face(); f.pose(K.crouch, 26); return false; }
        if (f.at(0.16)) {
          f.vy = -1250; f.onGround = false; f.plat = null;
          f.vx = U.clamp((o.x - f.x) / 0.8, -760, 760);
          Au().play('whoosh', 0.8);
          FX.dust(f.x, f.y, 6);
          d.up = true;
        }
        if (d.up && !d.landed) {
          f.pose(f.vy < 0 ? K.tuck : K.dive, 14);
          if (f.vy > 0) f.vy += 900 * dt;
          if (f.onGround && t > 0.3) {
            d.landed = true; d.lt = t;
            f.vx = 0;
            const R = 110 + 120 * k;
            f.hitbox({ attach: null, flip: false, x: f.x, y: f.y - 30, hw: R, hh: 40, life: 0.1, dmg: Math.round(20 + 10 * k), kb: [380, -640], launch: true, heavy: true, kbDir: 'away', guardBreak: k >= 1.2, noSize: true });
            FX.ring(f.x, f.y - 4, { r0: 10, r1: R * 1.3, life: 0.35, color: '255,255,255', w: 8, flat: 0.25 });
            FX.ring(f.x, f.y - 4, { r0: 10, r1: R, life: 0.3, color: GOLD_RGB, w: 5, flat: 0.25 });
            FX.rockBurst(f.x, f.y - 6, Math.round(8 + 8 * k), 420, 1, f.y);
            FX.decal(f.x, f.y, R * 0.8, 'crack', 4);
            word(f.x, f.y - 200 * k, 'CRATER!', '#ffffff', 38);
            m.cam.shake(8 + 8 * k);
            m.hitstop = Math.max(m.hitstop, 0.05);
            Au().play('quake', 0.6 + 0.3 * k); Au().play('heavy', 0.8);
          }
          if (t > 1.8) return true;
          return false;
        }
        if (d.landed) { f.pose(K.stomp, 18); return t - d.lt >= 0.32; }
        return false;
      },
    },
  ];

  // ---------------- ultimate: The Tallest Tale ----------------
  const ultimate = {
    name: 'The Tallest Tale',
    kanji: '大法螺',
    desc: '"...and then I grew taller than a mountain." He tells it, and it happens: he grows until the foe could fit in his hand, picks them up by the scruff to show everyone how small they are, drops them, and puts his foot down. Then he shrinks back to his usual size. Mostly. Once per match.',
    icon: ICONS.ult,
    start(c, m) {
      const f = c.f, o = c.o;
      c.d = { e0: egoOf(f), dir: U.sign(o.x - f.x) || f.facing };
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d.ox = U.clamp(f.x + c.d.dir * 230, 80, m.arena.width - 80);
      Au().play('bell', 0.8);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      f.facing = dir;
      const K2 = f.size || 1;
      // ---- "and then..." ----
      if (t < 0.7) {
        f.pose(K.point, 12);
        o.x = U.damp(o.x, d.ox, 6, dt); o.y = U.damp(o.y, 0, 8, dt); o.pup.set(PO.hurt, 10);
        if (cross(0.1)) word(f.x, f.y - 230, 'AND THEN...', '#ffffff', 44);
        m.focus = { x: f.x + dir * 80, y: -140, z: 1.1, k: 4 };
        return false;
      }
      // ---- he grows ----
      if (t < 1.9) {
        f.ego = 4.3;
        f.pose(K.flex, 8);
        o.x = U.damp(o.x, d.ox, 6, dt); o.y = U.damp(o.y, 0, 8, dt);
        SL.copyPose(o._tmp2, K.self); o._tmp2[1] = -0.6; o.pup.set(o._tmp2, 8);
        if (cross(0.75)) { Au().play('quake', 1); Au().play('boing', 0.8); word(f.x, -420, '...I GREW TALLER THAN A MOUNTAIN!', GOLD, 52); }
        if (Math.random() < dt * 25) FX.dust(f.x + U.rand(-80, 80) * K2, 0, 2);
        m.cam.shake(2 + K2);
        const g = U.clamp((K2 - 1) / 3.3, 0, 1);
        m.focus = { x: f.x + dir * U.lerp(80, 150, g), y: U.lerp(-140, -300, g), z: U.lerp(1.05, 0.7, g), k: 4 };
        return false;
      }
      const J = f.pup.J;
      f.drawBehind = true;
      m.focus = { x: f.x + dir * 150, y: -300, z: 0.7, k: 4 };
      // ---- reaches down and picks them up by the scruff ----
      if (t < 2.7) {
        f.pose(K.reach, 9);
        o.pup.set(PO.hurt, 10);
        if (t > 2.35) {
          o.x = U.damp(o.x, J.hF.x, 16, dt); o.y = U.damp(o.y, Math.min(0, J.hF.y + 118), 16, dt); o.onGround = false;
          o.pup.set(DANGLE, 16);
          if (cross(2.36)) { Au().play('thunk', 1); FX.dust(o.x, 0, 6); }
        }
        return false;
      }
      // ---- holds them up to have a look: THIS small ----
      if (t < 4.0) {
        f.pose(K.show, 6);
        const sh = t > 2.9 && t < 3.7 ? Math.sin(t * 40) * 10 : 0;
        o.x = J.hF.x + sh; o.y = J.hF.y + 118; o.onGround = false;
        SL.copyPose(o._tmp2, DANGLE); o._tmp2[2] += Math.sin(t * 30) * 0.4; o._tmp2[6] += Math.sin(t * 34) * 0.3; o.pup.set(o._tmp2, 30);
        if (cross(2.95)) word(o.x + dir * 40, o.y - 240, 'THIS SMALL!', '#ffffff', 58);
        for (const at of [3.0, 3.25, 3.5]) if (cross(at)) { m.ultHit(c, 9, { stop: 0.02, shake: 6, sfx: 'punch', power: 0.9 }); stars(o.x, o.y - 70, 4); }
        if (cross(3.75)) { o.vy = 0; Au().play('whoosh', 0.7); }
        return false;
      }
      // ---- drops them, and puts his foot down ----
      if (!d.dropped) { d.dropped = true; d.fy = o.y; d.fv = 0; }
      if (o.y < 0) { d.fv += 2600 * dt; o.y = Math.min(0, o.y + d.fv * dt); if (o.y >= 0) { FX.dust(o.x, 0, 10); Au().play('thunk', 1); } }
      o.pup.set(o.y < 0 ? PO.launched : PO.down, 14);
      if (t < 4.75) {
        f.pose(K.footUp, 7);
        return false;
      }
      if (t < 5.0) { f.pose(K.footDown, 30); }
      if (cross(5.0)) {
        o.y = 0;
        m.ultFinish(c, 120, dir * 820, -760);
        m.impact(o.x, -40, 0.16);
        m.flash('255,255,255', 0.8);
        for (let i = 0; i < 3; i++) FX.ring(o.x, -4, { r0: 30, r1: 360 + i * 160, life: 0.4 + i * 0.1, color: i === 1 ? GOLD_RGB : '255,255,255', w: 16 - i * 4, flat: 0.25 });
        FX.rockBurst(o.x, -6, 26, 700, 1.6, 0);
        FX.decal(o.x, 0, 260, 'crack', 6);
        m.cam.shake(36);
        m.cam.zoomPunch(0.1);
        Au().play('boom', 1.2); Au().play('quake', 1); Au().play('heavy', 1);
        word(o.x, -460, 'STOMP!', '#ffffff', 100);
        d.st = t;
      }
      if (t >= 5.0) {
        f.pose(K.footDown, 20);
        // and back down to his usual size. Mostly
        if (t > 5.5) {
          f.ego = U.clamp(d.e0 + 0.2, MIN, MAX);
          f.pose(K.self, 10);
          if (cross(5.5)) { puff(f.x, -60, 14, 2); Au().play('sputter', 0.8); }
          if (cross(6.1)) word(f.x, -250, '...true story.', CYAN_L, 38);
          m.focus = { x: f.x + dir * 120, y: -200, z: 0.8, k: 3 };
        }
        if (t > 6.6 && Math.abs((f.size || 1) - f.ego) < 0.05) { f.drawBehind = false; return true; }
      }
      return false;
    },
  };

  // ---------------- basic combo: a brawler's string ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 70,
      keys: [[0, K.ready], [0.07, K.jab, U.ease.out], [0.26, K.jab]],
      trail: 'handF', trailT: [0.02, 0.12],
      hits: [{ t: 0.07, life: 0.05, ox: 64, oy: -80, hw: 54, hh: 30, dmg: 19, kb: [120, -20], stun: 0.3 }],
    },
    {
      dur: 0.32, cancel: 0.17, lunge: 80,
      keys: [[0, K.hookA], [0.09, K.hook, U.ease.out], [0.32, K.hook]],
      trail: 'handB', trailT: [0.03, 0.15],
      hits: [{ t: 0.09, life: 0.05, ox: 66, oy: -82, hw: 58, hh: 34, dmg: 21, kb: [170, -40], stun: 0.34 }],
    },
    {
      dur: 0.52, cancel: 0.34, lunge: 90,
      keys: [[0, K.upA], [0.16, K.up, U.ease.out], [0.36, K.up], [0.52, K.idle]],
      trail: 'handF', trailT: [0.08, 0.24],
      hits: [{ t: 0.16, life: 0.06, ox: 62, oy: -92, hw: 60, hh: 52, dmg: 32, kb: [260, -780], launch: true, heavy: true }],
      fx(f) { if (f.at(0.16)) { f.m.cam.shake(4 + 3 * (f.size || 1)); Au().play('punch', 0.8); } },
    },
  ];
  const air = {
    dur: 0.46, cancel: 0.3, grav: 0.5,
    keys: [[0, K.elbowA], [0.12, K.elbow, U.ease.out], [0.46, K.elbow]],
    trail: 'handF', trailT: [0.04, 0.18],
    hits: [{ t: 0.12, life: 0.1, ox: 40, oy: -40, hw: 56, hh: 54, dmg: 22, kb: [240, -160], stun: 0.4, heavy: true }],
  };

  const introKeys = [[0, K.wave], [0.4, K.wave], [0.6, K.self, U.ease.out], [1.0, K.flex, U.ease.out], [1.45, K.idle]];

  // ---------------- CPU game plan: get in, get bigger, stay big ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy, dir = c.dir, k = f.size || 1, e = egoOf(f);
    // a guard is no use against a bear hug
    if (o.state === 'block' && dist < 160 + 30 * k && Math.abs(dy) < 80 && ai.ok(1) && r < 0.7) { ai.press('ab', 1); return true; }
    // the foe is down or far away: time to tell everyone about it
    if ((o.state === 'down' || o.state === 'getup' || dist > 650) && e < 1.4 && ai.ok(3) && r < 0.45) { ai.press('ab', 3); return true; }
    // a long way off: a cannonball, or jump right in
    if (dist > 320 && dist < 900 && ai.ok(2) && r < 0.4) { ai.press('ab', 2); return true; }
    if (dist > 180 && dist < 700 && o.onGround && ai.ok(4) && r < 0.3) { ai.press('ab', 4); return true; }
    // big: walk them down, and the fish is longer than their arms
    if (dist < 140 + 110 * k && Math.abs(dy) < 100 && ai.ok(0) && r < 0.4) { ai.press('ab', 0); return true; }
    return false;
  }

  const STYLE = { color: CYAN, colorBack: CYAN_B, glowRGB: CYAN_RGB, width: 6.4 };
  const BRAGG = {
    id: 'bragg',
    name: 'BRAGG',
    title: 'The Tall Tale',
    kanji: '誇',
    element: 'ego',
    elementRGB: CYAN_RGB,
    ghostColor: 'rgb(25,169,200)',
    trailRGB: GOLD_RGB,
    bio: 'Says he has won this tournament four times. He has never entered it. Says he wrestled a bear, caught a cannonball, landed a fish the size of a rowing boat. Nobody believes a word, which would be fine, except that the better his story is going, the bigger he gets.',
    unlock: {
      secret: true,
      hint: 'Pledge to a fighter before the bracket and watch them win the whole tournament (a pledge to Dimmi doesn\'t count: his luck is his own). Somebody in the stands will say he called it.',
      when: (ev) => ev.type === 'match' && !!ev.final && !!ev.bet && ev.bet !== 'dimmi' && ev.winner === ev.bet,
    },
    style: STYLE,
    colors: { main: CYAN, light: CYAN_L, dark: CYAN_D },
    stats: { hp: 1850, speed: 500, jump: 1050 },
    dash: { speed: 1250, dur: 0.2, cd: 0.6, air: 1 },
    ai: { range: [40, 190], abilityRate: 1.6, retreat: 0.2, dashRate: 1.2, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.flex, portrait: K.portrait, dash: K.dash, victory: K.flex, runArms: [1.1, 1.6, 0.6, 1.8] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back: aura, hair, weapon: medals },
    onDealHit(f, o, h, dmg, m) {
      if (m.phase !== 'fight' || h.whole) return;
      swell(f, 0.034 + dmg * 0.0011);
    },
    onHurt(f, src, h, dmg, m) {
      if (m.phase !== 'fight') return;
      let dv = 0.018 + dmg * 0.0008;
      if (f.d && f.d.boasting) { dv *= 2; word(f.x, f.y - 170 * (f.size || 1), 'HEY!', CYAN_L, 24); }
      swell(f, -dv);
      if ((f.size || 1) > 1.15) stars(f.x, f.y - 90 * (f.size || 1), 2, CYAN_RGB);
    },
    ambient(f, dt) {
      const m = f.m;
      // on display (menus, the fighters page) he's just his usual size
      if (!m) return;
      f.pup.owner = f;
      if (m && m.phase === 'fight' && f.state !== 'ult') f.drawBehind = false;
      const e = egoOf(f);
      if (f.state === 'ko' || f.hp <= 0) f.ego = U.damp(e, HOME, 3, dt);
      else if (m && m.phase === 'fight' && f.state !== 'ult') {
        // nothing going on: back to his usual size, slowly
        // (a knock to his pride heals faster than a big head deflates)
        const step = (e < HOME ? 0.06 : 0.022) * dt;
        f.ego = Math.abs(e - HOME) < step ? HOME : e + Math.sign(HOME - e) * step;
      }
      f.size = U.damp(f.size || 1, f.ego, f.state === 'ult' ? 3.2 : 9, dt);
      f.pup.scale = f.size;
      const k = f.size;
      f.dmgMult = KIT * (0.7 + 0.3 * k);
      f.spdMult = 1.3 - 0.3 * k;
      // legendary: nothing short of a launcher makes him flinch
      const big = k >= ARMOR_K && f.hp > 0;
      if (big && (f.state === 'idle' || f.state === 'run' || f.state === 'attack' || f.state === 'land')) { f.armor = Math.max(f.armor, 0.5); f.egoArmor = true; }
      else if (f.egoArmor && !(f.d && f.d.boasting)) { f.egoArmor = false; if (f.state !== 'ability') f.armor = 0; }
      // a cannonball in his hand while he winds up
      if (f.state === 'ability' && f.d && f.d.ball && m) {
        if (!f.ballFx || f.ballFx.dead) f.ballFx = m.addEnt({ kind: 'fx', layer: 'front', dead: false, f, update() { if (!(this.f.state === 'ability' && this.f.d && this.f.d.ball)) this.dead = true; }, draw(ctx) { const J = this.f.pup.J; drawBall(ctx, J.hF.x, J.hF.y, 15 * (this.f.size || 1), 0); } });
      }
    },
    dashFx(f) { stars(f.x, f.y - 60 * (f.size || 1), 2); },
    jumpFx(f) { FX.ring(f.x, f.y - 5, { r0: 6, r1: 46 * (f.size || 1), life: 0.25, color: GOLD_RGB, w: 4, flat: 0.35 }); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.15)) Au().play('cheer', 0.3);
      if (f.at(1.0)) { const J = f.pup.J; stars(J.head.x, J.head.y - 20, 6); Au().play('boing', 0.5); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, Math.floor(t / 0.8) % 2 ? K.self : K.flex);
      if (f.at(0.3)) { const J = f.pup.J; stars(J.head.x, J.head.y - 30, 8); }
    },
  };

  SL.Roster.push(BRAGG);
  SL.BraggKit = { K, drawFish, drawBall, stars, puff, hair, medals, swell, CYAN, CYAN_B, CYAN_L, CYAN_D, CYAN_RGB, GOLD, GOLD_RGB, HAIR, DANGLE, SQUEEZED, MIN, MAX };
})();
