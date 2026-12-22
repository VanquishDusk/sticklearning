/* =====================================================================
   SIKLE — The Red Afterimage (knives)
   A hit-and-run assassin. Every cut makes the foe BLEED (stacking).
   Thrown knives that miss stick in the floor: he can blink to them,
   or call them all back through the foe. His red afterimage can be
   left behind as a decoy while the real Sikle walks round behind you.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const RED = '224,40,61';
  const DARK = '150,16,34';
  const MAX_KNIVES = 5;

  // ---------------- element ----------------
  SL.Elements.blade = {
    rgb: RED, card: 'ember', sfx: 'slice',
    hit(x, y, p) { FX.cutBurst(x, y, Math.round(6 + 5 * p), 0.8 + p * 0.2); Au().play('slice', 0.7); },
    jump(x, y) { FX.cutBurst(x, y, 5, 0.6); },
    mote(x, y, vx, vy) { FX.add({ type: 'knife', x, y, vx, vy, rot: Math.atan2(vy, vx), life: 0.4, size: 9, add: false }); },
  };

  // ---------------- poses ----------------
  const K = {
    idle: P(0.3, -0.12, 0.85, 1.9, 1.3, 1.6, 0.6, -0.95, -0.5, -0.45),
    cut0: P(0.1, -0.05, 2.4, 0.9, 0.5, 1.7, 0.5, -0.7, -0.4, -0.3),
    cut1: P(0.5, -0.12, 0.9, 0.2, -0.4, 1.0, 0.85, -0.6, -0.6, -0.1),
    back0: P(0.2, -0.05, -0.2, 2.2, 1.5, 0.2, 0.55, -0.7, -0.45, -0.3),
    back1: P(0.45, -0.1, 0.6, 1.8, 2.3, 0.15, 0.8, -0.6, -0.6, -0.1),
    spin0: P(0.3, 0, 1.6, 0.1, -1.6, 0.1, 0.7, -0.9, -0.5, -0.4),
    spin1: P(0.3, 0, 1.6, 0.1, -1.6, 0.1, 0.7, -0.9, -0.5, -0.4, TAU),
    rise: P(-0.3, -0.3, 2.9, 0.2, -0.8, 0.5, 1.4, -1.9, -0.2, -0.3),
    throw0: P(-0.05, 0, -0.6, 1.4, 1.3, 1.2, 0.45, -0.6, -0.45, -0.3),
    throw1: P(0.45, -0.1, 1.45, 0.05, -0.9, 0.6, 0.85, -0.6, -0.65, -0.1),
    crescent0: P(-0.2, 0.05, -1.3, 0.4, -0.6, 1.0, 0.6, -0.8, -0.5, -0.3),
    crescent1: P(0.7, -0.2, 1.9, 0.0, -1.1, 0.5, 1.15, -1.0, -0.8, -0.2),
    recall: P(-0.15, -0.2, 1.55, 0.0, 1.0, 1.3, 0.5, -0.6, -0.45, -0.3),
    catch: P(0.25, -0.05, 2.6, 1.6, 0.8, 1.6, 0.6, -0.8, -0.5, -0.4),
    crouch: P(0.65, 0.05, 1.2, 1.7, 1.6, 1.5, 1.2, -2.0, -0.4, -1.4),
    stab: P(0.6, -0.15, 1.6, 0.0, 1.75, 0.0, 0.95, -0.6, -0.75, -0.1),
    airCut0: P(-0.2, -0.1, 2.6, 0.5, -1.2, 0.5, 1.3, -1.9, 0.3, -1.4),
    airCut1: P(0.6, 0.2, 0.3, 0.2, 1.9, 0.3, 1.1, -1.6, 0.3, -1.1),
    flip: P(0.05, 0.1, 0.5, 2.4, 0.3, 1.8, 0.1, -0.05, -0.2, -0.1),
    victory: P(0.15, 0.25, 0.5, 2.5, -0.3, 0.6, 0.15, -0.1, -0.2, -0.1),
    cutin: P(0.2, -0.1, 1.55, 0.05, 1.3, 1.6, 0.4, -0.4, -0.4, -0.3),
    charge: P(0.4, 0.2, 1.2, 1.9, 1.5, 1.7, 0.9, -1.5, -0.5, -0.8),
    dash: P(1.1, -0.7, -1.3, 0.3, -1.6, 0.3, 1.2, -1.7, -0.95, -0.4),
    portrait: P(0.08, -0.05, 0.4, 2.1, 0.15, 2.3, 0.1, -0.05, -0.1, -0.05),
    turned: P(0.05, 0.2, 0.3, 0.2, 1.55, 0.05, 0.1, -0.05, -0.2, -0.1),
  };

  // ---------------- helpers ----------------
  function slashFx(f, x, y, a0, a1, r, w, dir) {
    FX.slash(x, y, { r: r || 60, a0, a1, dir: dir || f.facing, color: RED, w: w || 14, life: 0.22, core: '255,230,230' });
  }
  /** an afterimage burst: a few red silhouettes left at once */
  function blink(f, x0, y0) {
    FX.add({ type: 'line', x: x0, y: y0 - 60, rot: Math.atan2(f.y - y0, f.x - x0), len: Math.hypot(f.x - x0, f.y - y0), life: 0.16, size: 5, color: RED, add: false });
    f.ghost(0.18);
    Au().play('teleport');
  }
  /** a knife standing in the floor; he can blink to it or call it back */
  class Planted {
    constructor(f, x, y, ang) {
      this.kind = 'knife';
      this.layer = 'back';
      this.f = f;
      this.x = x;
      this.y = y;
      this.ang = ang;
      this.t = 0;
      this.life = 9;
      this.dead = false;
    }
    update(dt, m) {
      this.t += dt;
      if (this.t > this.life || m.phase === 'ko' || m.phase === 'result') this.remove();
    }
    remove() {
      this.dead = true;
      const L = this.f.knives;
      if (L) { const i = L.indexOf(this); if (i >= 0) L.splice(i, 1); }
    }
    draw(ctx) {
      const a = Math.min(1, (this.life - this.t) * 2);
      ctx.globalAlpha = a;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.ang);
      SL.drawKnife(ctx, 16);
      ctx.restore();
      // a faint red glint so you can track them
      if (Math.sin(this.t * 4 + this.x) > 0.92) {
        ctx.globalAlpha = a * 0.8;
        ctx.strokeStyle = 'rgb(' + RED + ')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(this.x - 8, this.y - 22); ctx.lineTo(this.x + 8, this.y - 6); ctx.moveTo(this.x + 8, this.y - 22); ctx.lineTo(this.x - 8, this.y - 6); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  function plant(f, m, x, y, vx, vy) {
    const L = f.knives || (f.knives = []);
    while (L.length >= MAX_KNIVES) L[0].remove();
    const ang = Math.atan2(Math.max(vy, 200), vx); // stuck in at the angle it came in
    const k = m.addEnt(new Planted(f, U.clamp(x, 30, m.arena.width - 30), y - 10, ang));
    L.push(k);
    FX.add({ type: 'spark', x, y: y - 2, vx: -vx * 0.2, vy: -200, ay: 600, life: 0.25, size: 3, color: '255,255,255' });
    Au().play('knife', 0.4);
    return k;
  }
  /** a thrown knife: bleeds on hit; plants itself when it reaches the floor */
  function knife(f, x, y, vx, vy, o) {
    return f.proj(Object.assign({
      x, y, vx, vy, gravity: 700, r: 12, life: 2.2, dmg: 14, kb: [90, -40], stun: 0.22, bleed: 1, element: 'blade', kbDir: U.sign(vx),
      render(ctx, p) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = 'rgb(' + RED + ')';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-14, 0); ctx.stroke();
        ctx.globalAlpha = 1;
        SL.drawKnife(ctx, 15);
        ctx.restore();
      },
      onDie(p, m, why) {
        if (why === 'ground' && m.phase === 'fight') plant(f, m, p.x, 0, p.vx, p.vy);
        else if (why === 'clash') FX.cutBurst(p.x, p.y, 5, 0.6);
      },
    }, o || {}));
  }

  // ---------------- icons ----------------
  function iconKnife(ctx, s, x, y, a, k) {
    ctx.save();
    ctx.translate(x * s, y * s);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(-0.4 * k * s, -0.06 * k * s); ctx.lineTo(-0.1 * k * s, -0.06 * k * s); ctx.lineTo(-0.1 * k * s, -0.12 * k * s);
    ctx.lineTo(0.45 * k * s, 0); ctx.lineTo(-0.1 * k * s, 0.12 * k * s); ctx.lineTo(-0.1 * k * s, 0.06 * k * s); ctx.lineTo(-0.4 * k * s, 0.06 * k * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  const ICONS = {
    fan(ctx, s) { iconKnife(ctx, s, -0.05, -0.22, -0.35, 0.9); iconKnife(ctx, s, 0, 0, 0, 0.9); iconKnife(ctx, s, -0.05, 0.22, 0.35, 0.9); },
    step(ctx, s) {
      iconKnife(ctx, s, 0.15, 0.1, Math.PI / 2, 0.9);
      ctx.lineWidth = 0.06 * s;
      ctx.setLineDash([0.08 * s, 0.07 * s]);
      ctx.beginPath(); ctx.moveTo(-0.45 * s, 0.3 * s); ctx.quadraticCurveTo(-0.3 * s, -0.45 * s, 0.1 * s, -0.3 * s); ctx.stroke();
      ctx.setLineDash([]);
    },
    crescent(ctx, s) {
      ctx.beginPath();
      ctx.arc(-0.1 * s, 0, 0.45 * s, -1.2, 1.2);
      ctx.arc(-0.3 * s, 0, 0.36 * s, 1.05, -1.05, true);
      ctx.closePath();
      ctx.fill();
    },
    recall(ctx, s) {
      iconKnife(ctx, s, 0.15, -0.25, Math.PI + 0.3, 0.7);
      iconKnife(ctx, s, 0.22, 0.05, Math.PI, 0.7);
      iconKnife(ctx, s, 0.15, 0.32, Math.PI - 0.3, 0.7);
      ctx.beginPath(); ctx.arc(-0.35 * s, 0.05 * s, 0.1 * s, 0, TAU); ctx.fill();
    },
    mirage(ctx, s) {
      ctx.beginPath(); ctx.arc(0.18 * s, -0.25 * s, 0.11 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.08 * s;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0.18 * s, -0.12 * s); ctx.lineTo(0.18 * s, 0.15 * s); ctx.lineTo(0.04 * s, 0.42 * s); ctx.moveTo(0.18 * s, 0.15 * s); ctx.lineTo(0.32 * s, 0.42 * s); ctx.stroke();
      ctx.globalAlpha *= 0.4;
      ctx.beginPath(); ctx.arc(-0.22 * s, -0.25 * s, 0.11 * s, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.22 * s, -0.12 * s); ctx.lineTo(-0.22 * s, 0.15 * s); ctx.lineTo(-0.36 * s, 0.42 * s); ctx.moveTo(-0.22 * s, 0.15 * s); ctx.lineTo(-0.08 * s, 0.42 * s); ctx.stroke();
      ctx.globalAlpha /= 0.4;
    },
    requiem(ctx, s) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        iconKnife(ctx, s, Math.cos(a) * 0.32, Math.sin(a) * 0.32, a + Math.PI, 0.45);
      }
      ctx.beginPath(); ctx.arc(0, 0, 0.1 * s, 0, TAU); ctx.fill();
    },
  };

  // ---------------- the red mirage decoy ----------------
  class Mirage {
    constructor(f) {
      this.kind = 'decoy';
      this.layer = 'back';
      this.f = f;
      this.x = f.x;
      this.y = f.y;
      this.J = SL.snapJ(f.pup.J);
      this.t = 0;
      this.dead = false;
      this.popped = false;
    }
    update(dt, m) {
      this.t += dt;
      const f = this.f, o = f.opp;
      if (!this.popped && m.phase === 'fight') {
        // the foe swings at it, or shoots it: it bursts
        for (const h of m.hitboxes) {
          if (h.owner !== o || h.dead) continue;
          if (Math.abs(h.x - this.x) < h.hw + 20 && Math.abs(h.y - (this.y - 56)) < h.hh + 56) { this.pop(m); break; }
        }
        for (const e of m.ents) {
          if (this.popped || e.kind !== 'proj' || e.dead || e.owner !== o) continue;
          if (Math.abs(e.x - this.x) < e.r + 20 && Math.abs(e.y - (this.y - 56)) < e.r + 56) { e.die(m, 'clash'); this.pop(m); }
        }
      }
      if (this.t > 2.4 || f.hp <= 0) this.pop(m, true);
    }
    pop(m, quiet) {
      if (this.dead) return;
      this.dead = true;
      this.popped = true;
      if (this.f.decoy === this) this.f.decoy = null;
      FX.cutBurst(this.x, this.y - 60, quiet ? 6 : 14, 1);
      for (let i = 0; i < 8; i++) FX.add({ type: 'shard', x: this.x + U.rand(-15, 15), y: this.y - U.rand(10, 110), vx: U.rand(-260, 260), vy: U.rand(-320, -60), ay: 900, rot: Math.random() * 6, vr: U.rand(-10, 10), life: 0.6, size: U.rand(5, 9), fill: 'rgba(224,40,61,0.8)', add: false });
      if (!quiet) { FX.text(this.x, this.y - 150, 'MIRAGE!', '#ff8a98', 30); Au().play('shatter', 0.5); }
    }
    draw(ctx) {
      const fl = 0.55 + 0.15 * Math.sin(this.t * 20);
      SL.drawSil(ctx, this.J, INK, 8.6, 0.85, false);
      SL.drawSil(ctx, this.J, 'rgb(' + RED + ')', 6, fl + 0.3, false);
      ctx.globalAlpha = 1;
    }
  }

  // ---------------- abilities ----------------
  const fanKeys = [[0, K.throw0], [0.1, K.throw0], [0.14, K.throw1, U.ease.out], [0.32, K.throw1], [0.4, K.idle]];
  const crescentKeys = [[0, K.crescent0], [0.16, K.crescent0], [0.21, K.crescent1, U.ease.out], [0.44, K.crescent1], [0.55, K.idle]];
  const recallKeys = [[0, K.idle], [0.12, K.recall, U.ease.out], [0.5, K.recall], [0.62, K.catch, U.ease.out]];

  const abilities = [
    {
      id: 'fan', name: 'Knife Fan', cd: 3.4,
      desc: 'Throw three knives in a fan. Each one makes the foe bleed. Knives that miss stick in the floor.',
      icon: ICONS.fan,
      ai: { range: [160, 900], w: 1.2 },
      start(f) {
        f.vx *= 0.3;
        if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.2; f.grav = 0.2; }
      },
      update(f, t, dt, m) {
        f.keys(fanKeys, t);
        if (f.at(0.14)) {
          const J = f.pup.J, air = !f.onGround;
          const base = air ? 0.55 : -0.06;
          for (let i = -1; i <= 1; i++) {
            const a = base + i * 0.13, sp = 1250;
            knife(f, J.hF.x, J.hF.y, Math.cos(a) * sp * f.facing, Math.sin(a) * sp);
          }
          FX.cutBurst(J.hF.x, J.hF.y, 4, 0.5);
          Au().play('throw', 1);
          Au().play('knife', 0.6);
        }
        if (t >= 0.4) { f.grav = 1; return true; }
      },
    },
    {
      id: 'step', name: 'Phantom Step', cd: 4.5,
      desc: 'Blink to the planted knife nearest the foe (or straight behind them), pull it free and slash upward.',
      icon: ICONS.step,
      ai: { range: [0, 1400], w: 1.1, cond: (f, o, d) => d < 420 || nearKnife(f, o, 260) },
      start(f, m) {
        const o = f.opp, W = m.arena.width;
        const k = nearKnife(f, o, 9999);
        const x0 = f.x, y0 = f.y;
        if (k && Math.abs(k.x - o.x) < 420) {
          f.x = k.x;
          f.y = 0;
          k.remove();
          f.d.pulled = true;
        } else {
          const side = -o.facing || -U.sign(f.x - o.x) || 1;
          f.x = U.clamp(o.x + side * 70, 40, W - 40);
          f.y = Math.min(0, o.y);
        }
        f.onGround = f.y >= -1;
        f.vx = f.vy = 0;
        f.grav = f.onGround ? 1 : 0.2;
        f.face();
        f.inv = 0.2;
        blink(f, x0, y0);
        f.pup.snap(K.crouch);
      },
      update(f, t, dt, m) {
        if (t < 0.1) { f.pose(K.crouch, 40); return false; }
        if (f.at(0.1)) {
          f.face();
          f.pup.trailOn = 'handF';
          f.hitbox({ ox: 40, oy: -70, hw: 50, hh: 62, life: 0.1, dmg: 38, kb: [220, -760], launch: true, bleed: 1, spin: 6, clash: false });
          slashFx(f, f.x + f.facing * 30, f.y - 70, 1.9, -1.4, 70, 16);
          if (f.d.pulled) FX.cutBurst(f.x, f.y - 10, 8, 0.7);
          f.vy = f.onGround ? -420 : -200;
          f.onGround = false;
          Au().play('slice', 1);
          Au().play('knife', 0.8);
        }
        f.pose(K.rise, 30);
        if (t >= 0.42) { f.grav = 1; return true; }
        return false;
      },
    },
    {
      id: 'crescent', name: 'Crimson Crescent', cd: 7,
      desc: 'A wide swing sends a giant red crescent tearing along the floor. Cuts through everything in its way.',
      icon: ICONS.crescent,
      ai: { range: [120, 1000], w: 1.0, cond: (f, o, d, dy) => Math.abs(dy) < 170 },
      start(f) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.2; }
        Au().play('charge', 0.25);
      },
      update(f, t, dt, m) {
        f.keys(crescentKeys, t);
        if (t < 0.16) f.ghost(0.05);
        if (f.at(0.21)) {
          const x = f.x + f.facing * 60, y = f.onGround ? -70 : f.y - 60;
          f.proj({
            x, y, vx: f.facing * 980, vy: 0, r: 46, life: 1.3, dmg: 42, kb: [320, -260], stun: 0.4, bleed: 2, pierce: true, groundDie: false, element: 'blade', kbDir: f.facing, heavy: true,
            dir: f.facing,
            onUpdate(p) {
              if (Math.random() < 0.6) FX.add({ type: 'ember', x: p.x - p.dir * 30, y: p.y + U.rand(-60, 60), vx: -p.dir * 200, vy: U.rand(-40, 40), life: 0.35, size: 3, color: RED, add: false });
            },
            render(ctx, p) {
              const k = Math.min(1, p.t * 6), fade = p.t > p.life - 0.2 ? (p.life - p.t) / 0.2 : 1;
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.scale(p.dir, 1);
              ctx.globalAlpha = fade;
              const path = (r0, r1, sh) => {
                ctx.beginPath();
                ctx.arc(-sh, 0, r0 * k, -1.25, 1.25);
                ctx.arc(-sh - 26, 0, r1 * k, 1.1, -1.1, true);
                ctx.closePath();
              };
              path(78, 66, 0);
              ctx.fillStyle = INK; ctx.fill();
              path(72, 62, 2);
              ctx.fillStyle = 'rgb(' + RED + ')'; ctx.fill();
              path(64, 60, 4);
              ctx.fillStyle = '#ffe3e6'; ctx.fill();
              ctx.restore();
            },
            onDie(p, mm, why) { if (why === 'clash') FX.cutBurst(p.x, p.y, 10, 1); },
          });
          slashFx(f, f.x + f.facing * 20, f.y - 70, -1.8, 1.6, 80, 20);
          m.cam.shake(6);
          Au().play('slash');
          Au().play('slice', 1.2);
        }
        if (t >= 0.55) { f.grav = 1; return true; }
      },
    },
    {
      id: 'recall', name: 'Blood Recall', cd: 8,
      desc: 'Every planted knife rips back to his hand through anything in the way. No knives? Two come back like boomerangs.',
      icon: ICONS.recall,
      ai: { range: [0, 1500], w: 1.0, cond: (f) => (f.knives && f.knives.length >= 2) || Math.random() < 0.4 },
      start(f) {
        f.vx = 0;
        if (!f.onGround) { f.vy = 0; f.grav = 0.15; }
      },
      update(f, t, dt, m) {
        f.keys(recallKeys, t);
        if (f.at(0.14)) {
          const L = (f.knives || []).slice();
          if (L.length) {
            L.forEach((k, i) => {
              k.remove();
              const p = knife(f, k.x, k.y - 6, 0, -300, {
                gravity: 0, pierce: true, groundDie: false, life: 2.5, dmg: 16, bleed: 1, delay: i * 0.05,
                onUpdate(p, ddt, mm) {
                  // homes back to his hand, accelerating
                  const J = f.pup.J, dx = J.hF.x - p.x, dy = J.hF.y - p.y, d = Math.hypot(dx, dy) || 1;
                  const sp = Math.min(1700, 500 + p.t * 2600);
                  p.vx = (dx / d) * sp;
                  p.vy = (dy / d) * sp;
                  p.kbDir = U.sign(p.vx);
                  if (d < 34 && p.t > 0.1) { p.dead = true; FX.add({ type: 'spark', x: J.hF.x, y: J.hF.y, vx: 0, vy: -100, life: 0.15, size: 3, color: '255,255,255' }); Au().play('knife', 0.4); }
                },
                onDie() {},
              });
              FX.cutBurst(k.x, k.y, 5, 0.6);
            });
          } else {
            const J = f.pup.J;
            for (let i = 0; i < 2; i++) {
              const vy = i ? -260 : 120;
              knife(f, J.hF.x, J.hF.y, f.facing * 1100, vy, {
                gravity: 0, pierce: true, groundDie: false, life: 1.6, dmg: 16, bleed: 1, home: false,
                onUpdate(p, ddt) {
                  // fly out, slow, turn round and come home
                  if (p.t > 0.32) {
                    const Jh = f.pup.J, dx = Jh.hF.x - p.x, dy = Jh.hF.y - p.y, d = Math.hypot(dx, dy) || 1;
                    const sp = Math.min(1500, 300 + (p.t - 0.32) * 3000);
                    p.vx = U.damp(p.vx, (dx / d) * sp, 10, ddt);
                    p.vy = U.damp(p.vy, (dy / d) * sp, 10, ddt);
                    if (!p.turned) { p.turned = true; p.hit = new Map(); }
                    if (d < 34) p.dead = true;
                  } else { p.vx *= 1 - ddt * 2.5; p.vy *= 1 - ddt * 2.5; }
                  p.kbDir = U.sign(p.vx);
                },
                onDie() {},
              });
            }
            Au().play('throw', 1);
          }
          Au().play('teleport', 0.6);
          Au().play('knife', 1);
        }
        if (t >= 0.75) { f.grav = 1; return true; }
      },
    },
    {
      id: 'mirage', name: 'Red Mirage', cd: 12,
      desc: 'Leave his red afterimage as a decoy and vanish, then reappear behind the foe for an unblockable backstab.',
      icon: ICONS.mirage,
      ai: { gb: true, range: [0, 700], w: 0.9 },
      start(f, m) {
        f.vx = 0;
        const mg = m.addEnt(new Mirage(f));
        f.decoy = mg;
        f.d.mg = mg;
        f.inv = 1.6;
        f.passThrough = true;
        f.pup.alpha = 0.08;
        FX.cutBurst(f.x, f.y - 60, 6, 0.6);
        Au().play('teleport');
      },
      update(f, t, dt, m) {
        const o = f.opp, d = f.d, W = m.arena.width;
        if (d.stabT === undefined) {
          // walk unseen to the foe's back
          const side = -(o.facing || 1);
          const tx = U.clamp(o.x + side * 64, 40, W - 40);
          f.pose(K.crouch, 20);
          f.pup.alpha = 0.08;
          f.vx = U.clamp((tx - f.x) * 8, -1100, 1100);
          if (!f.onGround) f.grav = 0.6;
          const there = Math.abs(f.x - tx) < 18;
          if ((there && t > 0.45) || (d.mg && d.mg.popped && t > 0.25) || t > 1.5) {
            d.stabT = t;
            f.x = tx;
            f.vx = 0;
            f.face();
            f.pup.alpha = 1;
            f.passThrough = false;
            f.inv = 0.15;
            f.pup.snap(K.crouch);
            blink(f, f.x, f.y);
            Au().play('knife', 1);
          }
          return false;
        }
        const k = t - d.stabT;
        if (k < 0.12) { f.pose(K.crouch, 40); return false; }
        if (!d.stabbed) {
          d.stabbed = true;
          f.face();
          f.pup.trailOn = 'handF';
          f.hitbox({ ox: 42, oy: -66, hw: 50, hh: 44, life: 0.1, dmg: 58, kb: [520, -300], stun: 0.5, bleed: 2, unblockable: true, heavy: true, clash: false });
          slashFx(f, f.x + f.facing * 40, f.y - 66, -0.6, 0.6, 60, 18);
          FX.cutBurst(f.x + f.facing * 50, f.y - 66, 12, 1);
          m.speed(0.2, f.x + f.facing * 40, f.y - 66, 'rgb(' + RED + ')');
          m.cam.shake(9);
          Au().play('slice', 1.4);
          Au().play('heavy', 0.6);
        }
        f.pose(K.stab, 40);
        if (k >= 0.4) { if (d.mg) d.mg.pop(m, true); f.grav = 1; return true; }
        return false;
      },
      cancel(f, m) {
        f.pup.alpha = 1;
        f.passThrough = false;
        if (f.d.mg && m) f.d.mg.pop(m, true);
      },
    },
  ];
  function nearKnife(f, o, maxD) {
    let best = null, bd = maxD;
    for (const k of f.knives || []) {
      const d = Math.abs(k.x - o.x);
      if (d < bd) { bd = d; best = k; }
    }
    return best;
  }

  // ---------------- ultimate: Thousand Blade Requiem ----------------
  class KnifeRing {
    constructor(c, n) {
      this.kind = 'fx';
      this.layer = 'front';
      this.c = c;
      this.t = 0;
      this.dead = false;
      this.knives = [];
      for (let i = 0; i < n; i++) this.knives.push({ a: (i / n) * TAU + U.rand(-0.1, 0.1), r: U.rand(150, 220), x: c.f.x, y: c.f.y - 70, fired: false, gone: false, ft: 0 });
      this.spin = 0;
      this.cut = 0;
    }
    update(dt) {
      this.t += dt;
      this.cut = Math.max(0, this.cut - dt * 2);
      const o = this.c.o, cc = o.center();
      this.spin += dt * (this.t < 0.6 ? 6 : 1.5);
      for (const k of this.knives) {
        if (k.gone) continue;
        if (!k.fired) {
          const tx = cc.x + Math.cos(k.a + this.spin) * k.r, ty = cc.y + Math.sin(k.a + this.spin) * k.r * 0.8;
          k.x = U.damp(k.x, tx, 9, dt);
          k.y = U.damp(k.y, ty, 9, dt);
        } else {
          k.ft += dt;
          k.x += k.vx * dt;
          k.y += k.vy * dt;
          if (k.ft > 0.35) k.gone = true;
        }
      }
      if (this.t > 8) this.dead = true;
    }
    fire(i) {
      const k = this.knives[i], cc = this.c.o.center();
      if (!k || k.fired) return;
      k.fired = true;
      const dx = cc.x - k.x, dy = cc.y - k.y, d = Math.hypot(dx, dy) || 1;
      k.vx = (dx / d) * 2600;
      k.vy = (dy / d) * 2600;
    }
    draw(ctx) {
      const cc = this.c.o.center();
      for (const k of this.knives) {
        if (k.gone) continue;
        ctx.save();
        ctx.translate(k.x, k.y);
        const a = k.fired ? Math.atan2(k.vy, k.vx) : Math.atan2(cc.y - k.y, cc.x - k.x);
        ctx.rotate(a);
        if (k.fired) {
          ctx.globalAlpha = 0.5;
          ctx.strokeStyle = 'rgb(' + RED + ')';
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(-16, 0); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        SL.drawKnife(ctx, 17);
        ctx.restore();
      }
    }
  }
  /** the final cut: a screen-wide red X */
  class GiantX {
    constructor(x, y) { this.kind = 'fx'; this.layer = 'front'; this.x = x; this.y = y; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > 0.9) this.dead = true; }
    draw(ctx) {
      const k = U.clamp(this.t / 0.12, 0, 1), fade = this.t > 0.5 ? Math.max(0, 1 - (this.t - 0.5) / 0.4) : 1;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.globalAlpha = fade;
      ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        const L = 900 * k;
        for (const [w, c] of [[34, INK], [24, 'rgb(' + RED + ')'], [7, '#ffffff']]) {
          ctx.strokeStyle = c;
          ctx.lineWidth = w;
          ctx.beginPath(); ctx.moveTo(-L * 0.8, -s * L * 0.5); ctx.lineTo(L * 0.8, s * L * 0.5); ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  const ultimate = {
    name: 'Thousand Blade Requiem',
    kanji: '千刃乱舞',
    desc: 'Ring the foe with knives, fire them through one by one, then end it with one red cut. Once per match.',
    icon: ICONS.requiem,
    start(c, m) {
      const f = c.f;
      c.d = { n: 0, last: 0 };
      f.grav = 0;
      for (const k of (f.knives || []).slice()) k.remove();
      m.grade.tint = '255,120,130';
      Au().play('knife', 1);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const W = m.arena.width, N = 22;
      // ---- knives from nowhere ----
      if (t < 0.5) {
        f.pose(K.cutin, 18);
        f.ghost(0.05);
        m.focus = { x: f.x, y: f.y - 80, z: 1.4, k: 6 };
        m.gradeT.dark = 0.5;
        m.gradeT.sat = 0.9;
        m.gradeT.tintA = 0.5;
        if (Math.random() < dt * 20) { const J = f.pup.J; FX.add({ type: 'knife', x: J.hF.x, y: J.hF.y, vx: U.rand(-200, 200), vy: U.rand(-500, -200), rot: Math.random() * TAU, vr: 20, life: 0.4, size: 9, add: false }); }
        return false;
      }
      if (!d.ring) {
        d.ring = m.addEnt(new KnifeRing(c, N));
        d.oy = o.y;
        o.setState('ultVictim', true);
        o.vx = o.vy = 0;
        f.pup.snap(K.throw1);
        Au().play('throw', 1.2);
        Au().play('whoosh');
      }
      if (t < 1.0) {
        // they whirl into a ring round the foe
        o.y = U.lerp(d.oy, Math.min(d.oy, 0) - 90, U.ease.out(U.clamp((t - 0.5) / 0.4, 0, 1)));
        o.onGround = false;
        o.x = U.clamp(o.x, 160, W - 160);
        o.pup.set(PO.look, 12);
        f.pose(K.victory, 10);
        m.focus = { x: o.x, y: o.y - 70, z: 1.05, k: 5 };
        return false;
      }
      // ---- one by one, through ----
      if (t < 2.4) {
        f.pose(K.victory, 10);
        if (t - d.last >= 0.06 && d.n < N) {
          d.last = t;
          d.ring.fire(d.n);
          d.n++;
          m.ultHit(c, 5, { stop: 0.012, shake: 4, sfx: 'slice' });
          o.addCuts(1);
          const cc = o.center();
          FX.cutBurst(cc.x + U.rand(-14, 14), cc.y + U.rand(-30, 30), 5, 0.7);
          o.pup.set(SL.copyPose(o._tmp2, d.n % 2 ? PO.hurt : PO.hurt2), 50);
        }
        if (t > 2.0) { f.pup.alpha = Math.max(0, 1 - (t - 2.0) / 0.15); }
        m.focus = { x: o.x, y: o.y - 70, z: 1.2, k: 6 };
        m.cam.rot = Math.sin(t * 3) * 0.02;
        return false;
      }
      // ---- the red X ----
      if (!d.x) {
        d.x = true;
        d.xT = t;
        const cc = o.center();
        m.addEnt(new GiantX(cc.x, cc.y));
        m.flash('224,40,61', 0.5);
        m.cam.rot = 0;
        m.cam.shake(16);
        m.hitstop = 0.1;
        Au().play('slash');
        Au().play('slice', 1.6);
        // he's behind them now, back turned
        f.x = U.clamp(o.x - (o.facing || 1) * 150, 40, W - 40);
        f.y = 0;
        f.onGround = true;
        f.facing = U.sign(f.x - o.x) || 1;
        f.pup.alpha = 1;
        f.pup.snap(K.turned);
        f.ghost(0.2);
        m.gradeT.dark = 0.85;
      }
      if (t < d.xT + 0.9) {
        f.pose(t < d.xT + 0.45 ? K.turned : K.flip, 12);
        m.focus = { x: (f.x + o.x) / 2, y: -150, z: 1.15, k: 5 };
        return false;
      }
      if (!d.fin) {
        d.fin = true;
        d.finT = t;
        const dir = U.sign(o.x - f.x) || 1;
        o.addCuts(6);
        m.ultFinish(c, 150, dir * 420, -900);
        m.impact(o.x, o.y - 60, 0.12);
        m.flash('255,255,255', 0.8);
        const cc = o.center();
        FX.cutBurst(cc.x, cc.y, 40, 1.8);
        FX.ring(cc.x, cc.y, { r0: 10, r1: 300, life: 0.45, color: RED, w: 10 });
        for (let i = 0; i < 6; i++) slashFx(f, cc.x, cc.y, U.rand(-3, 3), U.rand(-3, 3) + 2.5, U.rand(60, 130), 14, i % 2 ? 1 : -1);
        m.cam.shake(28);
        m.cam.zoomPunch(0.1);
        m.gradeT.dark = 0;
        m.gradeT.sat = 0;
        m.gradeT.tintA = 0;
        Au().play('boom', 0.9);
        Au().play('heavy');
      }
      f.pose(K.victory, 6);
      m.focus = { x: (f.x + o.x) / 2, y: -220, z: 0.9, k: 4 };
      return t > d.finT + 1.0;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      dur: 0.18, cancel: 0.09, lunge: 230, trail: 'handF', trailT: [0.02, 0.1],
      keys: [[0, K.cut0], [0.05, K.cut1, U.ease.out], [0.11, K.cut1], [0.18, K.idle]],
      hits: [{ t: 0.05, life: 0.06, ox: 44, oy: -70, hw: 34, hh: 26, dmg: 19, kb: [120, -20], stun: 0.3, bleed: 1 }],
      fx(f) { if (f.at(0.05)) { slashFx(f, f.x + f.facing * 26, f.y - 76, -2.2, 0.6, 52, 12); Au().play('slice', 0.6); } },
    },
    {
      dur: 0.2, cancel: 0.1, lunge: 230, trail: 'handB', trailT: [0.02, 0.12],
      keys: [[0, K.back0], [0.06, K.back1, U.ease.out], [0.12, K.back1], [0.2, K.idle]],
      hits: [{ t: 0.06, life: 0.06, ox: 44, oy: -64, hw: 36, hh: 28, dmg: 20, kb: [140, -30], stun: 0.32, bleed: 1 }],
      fx(f) { if (f.at(0.06)) { slashFx(f, f.x + f.facing * 26, f.y - 64, 2.4, -0.4, 52, 12); Au().play('slice', 0.7); } },
    },
    {
      dur: 0.46, cancel: 0.3, lunge: 300,
      keys: [[0, K.spin0], [0.24, K.spin1, U.ease.out], [0.46, K.idle]],
      hits: [
        { t: 0.08, life: 0.06, ox: 30, oy: -66, hw: 60, hh: 34, dmg: 17, kb: [80, -40], stun: 0.34, bleed: 1 },
        { t: 0.2, life: 0.08, ox: 34, oy: -66, hw: 62, hh: 40, dmg: 32, kb: [460, -380], heavy: true, bleed: 1, spin: 6 },
      ],
      fx(f, t) {
        f.ghost(0.04);
        for (const h of [0.08, 0.2]) if (f.at(h)) {
          slashFx(f, f.x, f.y - 66, -3, 3, 70, 12, h > 0.1 ? 1 : -1);
          Au().play('slice', 0.9);
        }
      },
    },
  ];
  const air = {
    dur: 0.4, cancel: 0.28, grav: 0.35,
    keys: [[0, K.airCut0], [0.08, K.airCut1, U.ease.out], [0.4, K.airCut1]],
    hits: [{ t: 0.08, life: 0.16, ox: 40, oy: -30, hw: 52, hh: 50, dmg: 22, kb: [260, 160], stun: 0.32, bleed: 1, multi: 0.08 }],
    fx(f) { if (f.at(0.08)) { slashFx(f, f.x + f.facing * 20, f.y - 40, -2.5, 1.2, 64, 14); Au().play('slice', 0.8); } },
  };

  const introKeys = [[0, K.crouch], [0.5, K.crouch], [0.7, K.flip, U.ease.out], [1.1, K.flip], [1.4, K.idle]];

  /** a knife held in each hand, point down along the forearm (reverse grip) */
  function heldKnife(ctx, e, h, s) {
    const a = Math.atan2(h.y - e.y, h.x - e.x);
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(a + Math.PI - 0.35);
    ctx.translate(9 * s, 0);
    SL.drawKnife(ctx, 11 * s);
    ctx.restore();
  }

  // ---------------- definition ----------------
  // ---------------- CPU game plan: an assassin. Ring them with knives, appear where they aren't looking, cut and vanish ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dir = c.dir;
    const guarding = o.state === 'block' || o.state === 'blockstun';
    const knives = f.knives || [];
    // knives stuck in the floor past them: rip them all back through
    let past = 0;
    for (const k of knives) if (U.sign(k.x - o.x) === dir) past++;
    if (past >= 2 && ai.ok(3) && r < 0.7) { ai.press('ab', 3); return true; }
    // a planted knife right by them: blink to it and cut upward
    if (dist > 150 && ai.ok(1) && nearKnife(f, o, 150) && r < 0.6) { ai.press('ab', 1); return true; }
    // a guard (or a big swing coming): vanish, and come out behind them
    if ((guarding || (c.threat && o.state === 'ability')) && dist < 420 && ai.ok(4) && r < 0.5) { ai.press('ab', 4); return true; }
    // from range: plant knives around them for later
    if (dist > 200 && dist < 800 && knives.length < 3 && ai.ok(0) && r < 0.5) { ai.press('ab', 0); return true; }
    // hit and run: the moment they're guarding the string, he's gone
    if (dist < 110 && o.state === 'blockstun' && f.dashCd <= 0 && r < 0.4) { ai.mx = -dir; ai.moveT = 0.3; ai.press('dash'); return true; }
    return false;
  }

  const SIKLE = {
    id: 'sikle',
    name: 'SIKLE',
    title: 'The Red Afterimage',
    kanji: '刃',
    element: 'blade',
    elementRGB: RED,
    ghostColor: 'rgb(224,40,61)',
    trailRGB: RED,
    bio: 'Raised by an order of assassins and taught that a blade should never be seen. He moves so fast that only his red afterimage is left where he stood.',
    style: { color: '#1c1b1f', colorBack: '#34323a', glowRGB: RED, width: 6.0 },
    colors: { main: '#d6283d', light: '#ffc2c9', dark: '#5c0a16' },
    stats: { hp: 860, speed: 640, jump: 1150 },
    dash: { speed: 1950, dur: 0.15, cd: 0.38, air: 2 },
    dashLoop: true, // played by you, nobody breaks out of his dash loops (see inLoop in fighter.js)
    ai: { range: [70, 340], abilityRate: 1.1, retreat: 0.4, dashRate: 2.0, think },
    bounce: 9,
    weapon: 'knives',
    poses: { lock: P(0.35, -0.1, 1.75, 0.95, 1.45, 1.3, 0.85, -0.8, -0.6, -0.2), idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, dash: K.dash, victory: K.victory, runArms: [-1.2, 0.4, -1.4, 0.3] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; heldKnife(ctx, J.eB, J.hB, J.s); },
      front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; heldKnife(ctx, J.eF, J.hF, J.s); },
    },
    jumpFx(f) { f.ghost(0.15); FX.cutBurst(f.x, f.y - 5, 4, 0.5); },
    ambient(f, dt) {
      // his afterimage: always trailing a little red behind him when he moves
      if (Math.abs(f.vx) > 160 || f.state === 'attack' || f.state === 'air' || f.state === 'ability') f.ghost(0.04);
    },
    dashFx(f) { f.ghost(0.25); Au().play('slice', 0.4); },
    dashTrail(f) { if (Math.random() < 0.4) FX.add({ type: 'line', x: f.x, y: f.y - U.rand(20, 100), rot: f.d.dir > 0 ? Math.PI : 0, len: U.rand(40, 90), life: 0.12, size: 3, color: RED, add: false, layer: 0 }); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      f.ghost(0.04);
      if (f.at(0.6)) {
        // flips a knife into the air and catches it
        const J = f.pup.J;
        FX.add({ type: 'knife', x: J.hF.x, y: J.hF.y, vx: 0, vy: -520, ay: 1500, rot: 0, vr: 22, life: 0.68, size: 11, add: false });
        Au().play('knife', 0.8);
      }
      if (f.at(1.25)) { Au().play('slice', 0.6); slashFx(f, f.x + f.facing * 30, f.y - 70, -2, 1, 60, 12); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, K.victory);
      tmp[1] += Math.sin(t * 2) * 0.03;
      const J = f.pup.J;
      if (Math.floor(t / 1.1) !== Math.floor((t - 1 / 60) / 1.1)) { FX.add({ type: 'knife', x: J.hF.x, y: J.hF.y, vx: 0, vy: -480, ay: 1500, vr: 22, life: 0.62, size: 11, add: false }); Au().play('knife', 0.5); }
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(SIKLE);
  SL.BladeKit = { heldKnife, RED };
})();
