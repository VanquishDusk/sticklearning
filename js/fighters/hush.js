/* =====================================================================
   HUSH — The Silent Act (mime)
   A street mime from the old theatre quarter, who has performed on the
   same corner, in front of the same hat, for twenty years. Nobody has
   ever heard him say a word. Everything he mimes is really there: you
   just can't see it.

   INVISIBLE PROPS: his walls, boxes, bats and ladders can't be seen,
   only their dashed outlines when something touches them. His WALL
   stays up on the stage (shots stop dead on it and the foe can't walk
   through it, though he can), and a foe he catches in his BOX is
   BOXED: stuck patting the walls until it wears off or he hits them
   out of it.
   ===================================================================== */
(function () {
  'use strict';
  /** how hard his whole kit hits, against the cast's own build-ups (tide, chips, strings...) */
  const KIT = 2.68;
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const WHITE = '#f3f0e8', WHITE_B = '#d4cec2', MIME = '236,236,244';
  const WALL_H = 240, WALL_T = 4.5, BOX_T = 1.7;

  // ---------------- effects ----------------
  /** chalky white puffs */
  function chalk(x, y, n, spd) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = U.rand(60, 240) * (spd || 1);
      FX.add({ type: 'smoke', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, drag: 3, life: U.rand(0.3, 0.6), size: U.rand(3, 6), size1: U.rand(10, 18), color: '250,250,255', add: false, alpha: 0.85, layer: 1 });
    }
  }
  /** a few little white stars: the impact of something you can't see */
  function stars(x, y, n) {
    for (let i = 0; i < n; i++) FX.add({ type: 'star', x: x + U.rand(-20, 20), y: y + U.rand(-20, 20), size: U.rand(12, 20), life: 0.3, color: '255,255,255', rot: Math.random() * 6, add: false });
  }

  /** a dashed outline of something invisible */
  function outline(ctx, kind, x, y, s, rot, a, extra) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
    ctx.globalAlpha = a;
    ctx.setLineDash([9, 7]);
    ctx.lineDashOffset = -(extra && extra.t ? extra.t * 30 : 0);
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    switch (kind) {
      case 'wall': ctx.rect(-14, -WALL_H, 28, WALL_H); break;
      case 'box': ctx.rect(-40, -140, 80, 140); ctx.moveTo(-40, -140); ctx.lineTo(-26, -152); ctx.lineTo(54, -152); ctx.lineTo(40, -140); ctx.moveTo(54, -152); ctx.lineTo(54, -12); ctx.lineTo(40, 0); break;
      case 'anvil':
        ctx.moveTo(-46, -30); ctx.lineTo(46, -30); ctx.lineTo(30, -14); ctx.lineTo(16, -14); ctx.lineTo(20, 10); ctx.lineTo(32, 18); ctx.lineTo(-32, 18); ctx.lineTo(-20, 10); ctx.lineTo(-16, -14); ctx.lineTo(-46, -22); ctx.closePath();
        break;
      case 'bat': ctx.moveTo(0, -4); ctx.lineTo(96, -11); ctx.arc(96, 0, 11, -Math.PI / 2, Math.PI / 2); ctx.lineTo(0, 4); ctx.closePath(); break;
      case 'ladder':
        for (const sx of [-18, 18]) { ctx.moveTo(sx, 0); ctx.lineTo(sx, -300); }
        for (let i = 1; i < 6; i++) { ctx.moveTo(-18, -i * 52); ctx.lineTo(18, -i * 52); }
        break;
      case 'door': ctx.rect(0, -170, 70, 170); ctx.moveTo(56, -86); ctx.arc(54, -86, 3, 0, TAU); break;
      case 'piano':
        ctx.moveTo(-110, 0); ctx.lineTo(-110, -60); ctx.quadraticCurveTo(-110, -90, -60, -90); ctx.lineTo(40, -90); ctx.quadraticCurveTo(110, -90, 110, -40); ctx.lineTo(110, 0); ctx.closePath();
        ctx.moveTo(-100, 0); ctx.lineTo(-100, 40); ctx.moveTo(100, 0); ctx.lineTo(100, 40); ctx.moveTo(-20, 0); ctx.lineTo(-20, 40);
        break;
      default: ctx.rect(-20, -20, 40, 40);
    }
    ctx.stroke();
    ctx.restore();
  }
  /** an outline that flashes up and fades */
  class Flash {
    constructor(kind, x, y, s, rot, life) { this.kind = 'fx'; this.layer = 'front'; this.k = kind; this.x = x; this.y = y; this.s = s || 1; this.rot = rot || 0; this.life = life || 0.45; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t >= this.life) this.dead = true; }
    draw(ctx) { outline(ctx, this.k, this.x, this.y, this.s, this.rot, 0.9 * (1 - this.t / this.life)); }
  }
  function flash(m, kind, x, y, s, rot, life) { if (m) m.addEnt(new Flash(kind, x, y, s, rot, life)); }

  // ---------------- his look ----------------
  /** a striped shirt, a beret, and a painted tear */
  function look(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.globalAlpha = alpha;
    // stripes down the torso
    ctx.save();
    ctx.setLineDash([3.6 * s, 4.2 * s]);
    ctx.lineDashOffset = 1 * s;
    ctx.strokeStyle = INK; ctx.lineWidth = 6 * s; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(U.lerp(J.neck.x, J.hip.x, 0.12), U.lerp(J.neck.y, J.hip.y, 0.12)); ctx.lineTo(U.lerp(J.neck.x, J.hip.x, 0.92), U.lerp(J.neck.y, J.hip.y, 0.92)); ctx.stroke();
    ctx.restore();
    // the tear, under the eye
    const fx = J.head.x + J.fw.x * 4.5 * s - J.up.x * 3 * s, fy = J.head.y + J.fw.y * 4.5 * s - J.up.y * 3 * s;
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.ellipse(fx, fy, 1.3 * s, 2.4 * s, Math.atan2(J.up.y, J.up.x) + Math.PI / 2, 0, TAU); ctx.fill();
    // the beret, tipped back
    const bx = J.head.x + J.up.x * 9 * s - J.fw.x * 2 * s, by = J.head.y + J.up.y * 9 * s - J.fw.y * 2 * s;
    const ang = Math.atan2(J.up.y, J.up.x) + Math.PI / 2 - 0.25 * J.facing;
    ctx.save();
    ctx.translate(bx, by); ctx.rotate(ang);
    ctx.fillStyle = '#26262c'; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.ellipse(0, 0, 13 * s, 5.2 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -5 * s); ctx.lineTo(1.5 * s, -8.5 * s); ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // ---------------- the WALL ----------------
  class Wall {
    constructor(f, x, m) {
      this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.x = x; this.t = 0; this.dead = false; this.fl = 0.6; this.bonked = false;
      const o = m.opp(f);
      this.side = (o && U.sign(o.x - x)) || f.facing;
    }
    update(dt, m) {
      this.t += dt;
      this.fl = Math.max(0, this.fl - dt);
      if (this.t > WALL_T || (m.phase !== 'fight' && m.phase !== 'ult') || this.f.hp <= 0) { if (!this.gone) { this.gone = true; chalk(this.x, -WALL_H / 2, 6); } this.dead = true; return; }
      const o = m.opp(this.f);
      if (!o || m.phase !== 'fight') return;
      // over the top: they're on the other side now
      if (o.y < -WALL_H) { this.side = U.sign(o.x - this.x) || this.side; }
      else if (o.state !== 'ultVictim' && o.state !== 'strung' && o.hp > 0) {
        const lim = this.x + this.side * 24;
        if ((this.side > 0 && o.x < lim) || (this.side < 0 && o.x > lim)) {
          const v = Math.abs(o.vx);
          o.x = lim;
          if (U.sign(o.vx) === -this.side) o.vx = this.side * Math.min(v * 0.3, 200);
          this.fl = 0.35;
          // the first time they walk into it at speed: BONK
          if (!this.bonked && !o.noStag && o.isFree() && o.onGround && v > 200) {
            this.bonked = true;
            o.interrupt(); o.setState('hurt', true); o.stun = 0.45; o.vx = this.side * 160;
            stars(o.x - this.side * 10, o.y - 110, 3);
            if (!SL.Settings.get('hideCallouts')) FX.text(o.x, o.y - 160, 'BONK!', '#ffffff', 30);
            Au().play('thunk', 0.8);
          }
        }
      }
      // shots from their side stop dead against it
      for (const e of m.ents) {
        if (e.kind !== 'proj' || e.dead || e.owner === this.f || e.y < -WALL_H || e.y > 0) continue;
        if (U.sign(e.x - this.x) === this.side && Math.abs(e.x - this.x) < 34 && U.sign(e.vx) === -this.side) {
          e.die(m, 'clash');
          this.fl = 0.5;
          chalk(e.x, e.y, 5); stars(e.x, e.y, 2);
          if (!SL.Settings.get('hideCallouts')) FX.text(e.x, e.y - 40, 'STOPPED', '#ffffff', 18);
          Au().play('thunk', 0.6);
        }
      }
    }
    draw(ctx) {
      const fade = Math.min(1, this.t * 5) * Math.min(1, (WALL_T - this.t) * 3);
      outline(ctx, 'wall', this.x, 0, 1, 0, (0.16 + this.fl * 1.4) * fade, { t: this.t });
    }
  }

  // ---------------- the BOX ----------------
  const PAT_A = P(0.05, 0.0, 1.75, 0.35, 1.35, 0.6, 0.2, -0.2, -0.2, -0.2);
  const PAT_B = P(0.05, -0.1, 2.5, 0.35, 2.05, 0.5, 0.2, -0.2, -0.2, -0.2);
  const PAT_C = P(0.1, 0.1, 1.2, 0.3, 2.6, 0.3, 0.22, -0.25, -0.18, -0.2);
  function boxFoe(f, o, m, T) {
    if (!o || o.hp <= 0 || o.state === 'ko' || o.noStag) return;
    o.interrupt();
    o.setState('strung', true);
    o.vx = o.vy = 0;
    o.boxT = T; o.boxBy = f;
    if (!f.boxFx || f.boxFx.dead) f.boxFx = m.addEnt(new BoxFx(f));
    if (!SL.Settings.get('hideCallouts')) FX.text(o.x, o.y - 175, 'BOXED!', '#ffffff', 34);
    chalk(o.x, o.y - 140, 6);
    Au().play('thunk', 0.9);
  }
  function unbox(o, broke) {
    if (!o || !o.boxBy) return;
    o.boxT = 0; o.boxBy = null;
    chalk(o.x, o.y - 70, broke ? 10 : 6);
    if (broke) stars(o.x, o.y - 80, 3);
    if (o.state === 'strung') { o.grav = 1; o.toFree(); o.inv = Math.max(o.inv, 0.15); }
  }
  /** the box round a BOXED foe, and the foe patting its walls */
  class BoxFx {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.t = 0; this.dead = false; this.fl = 0; }
    update(dt, m) {
      this.t += dt;
      this.fl = Math.max(0, this.fl - dt);
      const o = m.opp(this.f);
      if (!o || !(o.boxT > 0)) { this.dead = true; return; }
      // hit out of it (or knocked out): the box breaks
      if (o.state !== 'strung' || o.hp <= 0) { unbox(o, true); this.dead = true; return; }
      if (m.phase === 'fight') o.boxT -= dt;
      o.vx = 0;
      if (o.onGround) o.y = 0;
      const ph = Math.floor(this.t * 4.5) % 3;
      o.pup.set(ph === 0 ? PAT_A : ph === 1 ? PAT_B : PAT_C, 24);
      if (Math.floor(this.t * 4.5) !== Math.floor((this.t - dt) * 4.5)) { this.fl = 0.25; Au().play('thunk', 0.25); }
      if (o.boxT <= 0) { unbox(o, false); this.dead = true; }
    }
    draw(ctx, m) {
      const o = m.opp(this.f);
      if (!o) return;
      outline(ctx, 'box', o.x, o.y, 1, 0, 0.3 + this.fl * 2, { t: this.t });
    }
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.08, 0.0, 1.0, 1.5, 0.7, 1.7, 0.35, -0.45, -0.3, -0.3),
    portrait: P(0.0, -0.12, 0.4, 2.6, -0.2, 0.6, 0.12, -0.05, -0.12, -0.05),
    cutin: P(-0.1, -0.2, 1.6, 0.1, 1.2, 0.3, 0.4, -0.4, -0.4, -0.3),
    palms: P(0.12, 0.0, 1.55, 0.1, 1.35, 0.25, 0.45, -0.5, -0.4, -0.3),
    pushA: P(0.0, 0.0, 0.8, 1.6, 0.6, 1.7, 0.4, -0.5, -0.4, -0.3),
    pushB: P(0.35, 0.05, 1.55, 0.05, 0.4, 1.6, 0.8, -0.7, -0.5, -0.3),
    slapA: P(-0.1, 0.0, 0.6, 1.4, -0.6, 1.8, 0.4, -0.5, -0.4, -0.3),
    slapB: P(0.3, 0.1, 0.4, 1.6, 1.75, 0.25, 0.7, -0.7, -0.5, -0.3),
    kickA: P(-0.1, -0.05, 1.0, 1.4, 0.5, 1.6, 0.6, -1.4, -0.3, -0.3),
    kickB: P(-0.35, -0.1, 0.9, 1.4, 0.2, 1.7, 2.2, -0.1, -0.2, -0.2),
    doorA: P(-0.15, 0.0, 1.0, 0.5, 0.3, 1.5, 0.3, -0.4, -0.6, -0.3),
    doorB: P(0.5, 0.1, 1.6, 0.0, 1.5, 0.1, 0.9, -0.8, -0.6, -0.3),
    airA: P(-0.1, 0.0, 2.2, 0.4, 1.8, 0.4, 0.9, -1.6, -0.3, -1.0),
    airB: P(0.3, 0.1, 1.2, 0.6, -0.6, 1.0, 1.6, -0.2, -0.4, -1.2),
    heaveA: P(0.6, 0.3, 0.6, 0.2, 0.5, 0.2, 1.2, -1.6, -0.4, -1.0),
    heaveB: P(-0.2, -0.2, 2.8, 0.3, 2.7, 0.35, 0.5, -0.8, -0.5, -0.6),
    throwB: P(0.5, 0.1, 1.8, 0.1, 1.7, 0.1, 0.8, -0.7, -0.5, -0.3),
    batUp: P(-0.15, 0.0, -0.9, 4.0, -0.7, 3.8, 0.5, -0.4, -0.4, -0.3),
    batSwing: P(0.35, 0.05, 1.5, 0.0, 1.4, 0.05, 0.8, -0.7, -0.5, -0.3),
    batFollow: P(0.2, 0.1, 2.6, -0.5, 2.5, -0.4, 0.6, -0.5, -0.6, -0.3),
    climbA: P(0.0, -0.2, 2.9, 0.2, 2.3, 0.6, 1.2, -1.6, -0.2, -0.3),
    climbB: P(0.0, -0.2, 2.3, 0.6, 2.9, 0.2, -0.2, -0.3, 1.2, -1.6),
    drop: P(0.7, 0.25, 0.9, 2.4, -0.3, 1.2, 0.6, -1.2, -0.4, -1.0),
    boxA: P(0.0, -0.15, 2.6, 0.2, 2.5, 0.3, 0.3, -0.3, -0.3, -0.3),
    boxB: P(0.05, -0.05, 1.7, 0.1, 1.5, 0.2, 0.4, -0.4, -0.35, -0.3),
    boxC: P(0.3, 0.1, 1.0, 0.2, 0.9, 0.2, 0.7, -1.0, -0.5, -0.6),
    ropeA: P(-0.15, -0.25, 2.95, 0.1, 1.7, 1.3, 0.5, -0.5, -0.5, -0.3),
    ropeB: P(-0.15, -0.25, 1.7, 1.3, 2.95, 0.1, 0.5, -0.5, -0.5, -0.3),
    snip: P(-0.1, -0.2, 2.7, 0.3, 0.4, 1.6, 0.4, -0.4, -0.4, -0.3),
    bow: P(1.15, 0.45, 0.4, 0.2, -0.7, 0.3, 0.15, -0.05, -0.12, -0.05),
    flourish: P(-0.1, -0.2, 2.4, 0.2, 2.3, 0.2, 0.3, -0.2, -0.3, -0.2),
    sob: P(0.35, 0.4, 0.4, 2.7, 0.3, 2.6, 0.3, -0.4, -0.3, -0.3),
  };

  // ---------------- element ----------------
  SL.Elements.mime = {
    rgb: MIME, card: 'star', sfx: 'thunk',
    hit(x, y, p) { chalk(x, y, Math.round(2 + 4 * p)); stars(x, y, Math.round(1 + 2 * p)); },
    jump(x, y) { chalk(x, y, 2, 0.5); },
    mote(x, y, vx, vy) { FX.add({ type: 'star', x, y, vx, vy, size: 10, life: 0.25, color: '255,255,255', rot: Math.random() * 6, add: false }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.mime = function (x, y, vx, vy) {
      if (Math.random() < 0.5) FX.add({ type: 'smoke', x, y, vx: vx * 0.1, vy: vy * 0.1 - 20, drag: 3, life: 0.3, size: 3, size1: 8, color: '250,250,255', add: false, alpha: 0.7, layer: 1 });
    };
  }

  // ---------------- icons ----------------
  const ICONS = {
    wall(ctx, s) {
      ctx.lineWidth = 0.08 * s; ctx.setLineDash([0.12 * s, 0.08 * s]);
      ctx.strokeRect(-0.14 * s, -0.46 * s, 0.28 * s, 0.92 * s);
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(-0.34 * s, 0, 0.12 * s, 0, TAU); ctx.fill();
    },
    box(ctx, s) {
      ctx.lineWidth = 0.08 * s; ctx.setLineDash([0.12 * s, 0.08 * s]);
      ctx.strokeRect(-0.34 * s, -0.34 * s, 0.68 * s, 0.72 * s);
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(0, -0.08 * s, 0.1 * s, 0, TAU); ctx.fill();
      ctx.fillRect(-0.04 * s, 0.02 * s, 0.08 * s, 0.28 * s);
    },
    anvil(ctx, s) {
      ctx.lineWidth = 0.08 * s; ctx.setLineDash([0.12 * s, 0.08 * s]);
      ctx.beginPath(); ctx.moveTo(-0.44 * s, -0.2 * s); ctx.lineTo(0.44 * s, -0.2 * s); ctx.lineTo(0.2 * s, 0.02 * s); ctx.lineTo(0.24 * s, 0.24 * s); ctx.lineTo(-0.24 * s, 0.24 * s); ctx.lineTo(-0.2 * s, 0.02 * s); ctx.closePath(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.ellipse(0, 0.42 * s, 0.34 * s, 0.07 * s, 0, 0, TAU); ctx.fill();
    },
    bat(ctx, s) {
      ctx.lineWidth = 0.08 * s; ctx.setLineDash([0.12 * s, 0.08 * s]);
      ctx.save(); ctx.rotate(-0.7);
      ctx.beginPath(); ctx.moveTo(-0.44 * s, -0.04 * s); ctx.lineTo(0.3 * s, -0.1 * s); ctx.arc(0.3 * s, 0, 0.1 * s, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-0.44 * s, 0.04 * s); ctx.stroke();
      ctx.restore();
    },
    ladder(ctx, s) {
      ctx.lineWidth = 0.07 * s; ctx.setLineDash([0.1 * s, 0.07 * s]);
      ctx.beginPath();
      for (const x of [-0.2, 0.2]) { ctx.moveTo(x * s, 0.46 * s); ctx.lineTo(x * s, -0.46 * s); }
      for (const y of [-0.3, 0, 0.3]) { ctx.moveTo(-0.2 * s, y * s); ctx.lineTo(0.2 * s, y * s); }
      ctx.stroke();
    },
    film(ctx, s) {
      ctx.fillRect(-0.44 * s, -0.3 * s, 0.88 * s, 0.6 * s);
      ctx.globalCompositeOperation = 'destination-out';
      for (const x of [-0.3, -0.1, 0.1, 0.3]) { ctx.fillRect((x - 0.05) * s, -0.26 * s, 0.1 * s, 0.08 * s); ctx.fillRect((x - 0.05) * s, 0.18 * s, 0.08 * s, 0.08 * s); }
      ctx.fillRect(-0.3 * s, -0.12 * s, 0.6 * s, 0.24 * s);
      ctx.globalCompositeOperation = 'source-over';
    },
  };

  // ---------------- abilities ----------------
  const abilities = [
    {
      id: 'wall', name: 'Invisible Wall', cd: 7,
      desc: 'Presses both palms flat against the air, and there\'s a wall there. It stays up for a few seconds: shots stop dead on it, and the foe can\'t walk through it (the first time they try, BONK). He can, of course.',
      icon: ICONS.wall,
      ai: { setup: true, range: [260, 9999], w: 0.15, cond: (f, o) => !(f.wall && !f.wall.dead) && !!(o.def.ai && o.def.ai.poke) },
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        f.keys([[0, K.idle], [0.12, K.palms, U.ease.out], [0.4, K.palms], [0.5, K.idle]], t, 40);
        if (f.at(0.14)) {
          if (f.wall && !f.wall.dead) f.wall.dead = true;
          const x = U.clamp(f.x + f.facing * 90, 60, m.arena.width - 60);
          f.wall = m.addEnt(new Wall(f, x, m));
          chalk(x, -80, 4); Au().play('thunk', 0.9);
        }
        // little pats along it, checking it's there
        if (f.at(0.26) || f.at(0.36)) { const J = f.pup.J; stars(J.hF.x + f.facing * 6, J.hF.y, 1); Au().play('thunk', 0.3); }
        return t >= 0.5;
      },
    },
    {
      id: 'box', name: 'Invisible Box', cd: 7,
      desc: 'Traces a box in the air and drops it over the foe in front of him. They\'re BOXED: stuck patting the walls and wide open. The first blow knocks them out of it, half as hard again. A guard doesn\'t help.',
      icon: ICONS.box,
      warn: { t: 0.2, range: 240, jump: true },
      ai: { gb: true, range: [0, 230], w: 1.0, cond: (f, o, d, dy) => Math.abs(dy) < 110 && o.state !== 'down' && o.state !== 'getup' && !(o.boxT > 0) },
      start(f) { f.vx = 0; f.face(); Au().play('whoosh', 0.4); },
      update(f, t, dt, m) {
        const d = f.d;
        f.keys([[0, K.boxA], [0.1, K.boxB, U.ease.out], [0.22, K.boxC, U.ease.out], [0.42, K.boxC], [0.54, K.idle]], t, 40);
        if (t < 0.24 && Math.random() < dt * 20) { const J = f.pup.J; chalk(J.hF.x, J.hF.y, 1, 0.3); }
        if (f.at(0.24)) {
          f.hitbox({ ox: 130, oy: -70, hw: 100, hh: 80, life: 0.06, dmg: 6, kb: [0, 0], stun: 0.4, unblockable: true, clash: false, onHit(tg, res) { if (res === 'hit') d.got = tg; } });
          flash(m, 'box', f.x + f.facing * 130, 0, 1, 0, 0.3);
        }
        if (d.got && !d.boxed) { d.boxed = true; boxFoe(f, d.got, m, BOX_T); }
        return t >= (d.got ? 0.4 : 0.54);
      },
    },
    {
      id: 'heavy', name: 'The Heavy Thing', cd: 5.5,
      desc: 'Heaves something enormous up over his head, knees wobbling, and lobs it at the foe. All anyone sees is its shadow on the floor, growing. It lands with a CLANG, crushes guards and leaves them heavy-footed.',
      icon: ICONS.anvil,
      ai: { gb: true, range: [250, 680], w: 1.1, cond: (f, o, d, dy) => Math.abs(dy) < 200 },
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        f.keys([[0, K.heaveA], [0.1, K.heaveA], [0.28, K.heaveB, U.ease.out], [0.36, K.heaveB], [0.44, K.throwB, U.ease.out], [0.62, K.throwB], [0.7, K.idle]], t, 40);
        if (f.at(0.12)) Au().play('creak', 0.5);
        if (f.at(0.44)) {
          const J = f.pup.J, x0 = (J.hF.x + J.hB.x) / 2, y0 = Math.min(-120, (J.hF.y + J.hB.y) / 2);
          const G = 2400, vy0 = -560;
          const T = (-vy0 + Math.sqrt(vy0 * vy0 - 2 * G * y0)) / G;
          const tx = U.clamp(o.x + (o.isFree() ? o.vx * 0.35 : 0), 60, m.arena.width - 60);
          const vx = U.clamp((tx - x0) / T, -900, 900);
          Au().play('whoosh', 0.8);
          f.proj({
            x: x0, y: y0, vx, vy: vy0, gravity: G, r: 44, life: 2.4,
            onUpdate(p, pdt, mm) { const oo = mm.opp(f); if (oo && p.vy > 0) { const left = Math.max(0.08, -p.y / Math.max(200, p.vy)); p.vx = U.damp(p.vx, U.clamp((oo.x - p.x) / left, -800, 800), 3.2, pdt); } }, dmg: 22, kb: [160, -260], stun: 0.5, crush: 1.2, guardBreak: true, chipK: 0.3, clashable: false, groundDie: true,
            onHit(p, oo) { flash(m, 'anvil', oo.x, oo.y - 90, 1.2, 0, 0.6); stars(oo.x, oo.y - 120, 4); Au().play('clang', 1); },
            onDie(p, mm, why) {
              if (why !== 'ground') return;
              flash(mm, 'anvil', p.x, -18, 1.2, 0, 0.7);
              FX.dust(p.x, 0, 14); FX.decal(p.x, 0, 70, 'crack', 6); chalk(p.x, -20, 6);
              mm.cam.shake(9);
              Au().play('clang', 1); Au().play('heavy', 0.8);
              if (!SL.Settings.get('hideCallouts')) FX.text(p.x, -110, 'CLANG!', '#ffffff', 28);
              const oo = mm.opp(f);
              if (oo && oo.y > -170 && Math.abs(oo.x - p.x) < 140 && !p.hit.has(oo)) oo.takeHit({ dmg: 16, kb: [200, -300], stun: 0.45, crush: 0.8, element: 'mime', clash: false, x: p.x, guardBreak: true, chipK: 0.3 }, f, oo.x, -40);
            },
            render(ctx, p) {
              // only its shadow, growing as it comes down (and the faintest outline)
              const k = U.clamp(1 + p.y / 600, 0.2, 1);
              ctx.save();
              ctx.globalAlpha = 0.18 + 0.4 * k;
              ctx.fillStyle = '#2a2830';
              ctx.beginPath(); ctx.ellipse(p.x, -1, 46 * k, 9 * k, 0, 0, TAU); ctx.fill();
              ctx.restore();
              outline(ctx, 'anvil', p.x, p.y, 1.1, Math.sin(p.t * 8) * 0.2, 0.14, { t: p.t });
            },
          });
        }
        return t >= 0.7;
      },
    },
    {
      id: 'bat', name: 'Invisible Bat', cd: 5,
      desc: 'Steps into a batter\'s stance, waggles a bat that isn\'t there, and swings for the stands. A huge launcher: anyone it catches goes flying.',
      icon: ICONS.bat,
      warn: { t: 0.2, range: 170, block: true },
      ai: { range: [0, 150], w: 1.1, cond: (f, o, d, dy) => Math.abs(dy) < 100 },
      start(f) { f.vx = 0; f.face(); },
      update(f, t, dt, m) {
        f.keys([[0, K.idle], [0.08, K.batUp, U.ease.out], [0.2, K.batUp], [0.26, K.batSwing, U.ease.in], [0.35, K.batFollow, U.ease.out], [0.55, K.batFollow], [0.66, K.idle]], t, 40);
        if (f.at(0.22)) Au().play('whoosh', 1);
        if (f.at(0.26)) {
          f.hitbox({ ox: 74, oy: -82, hw: 84, hh: 60, life: 0.08, dmg: 24, kb: [760, -640], launch: true, heavy: true, onHit(tg, res) { if (res === 'hit') { Au().play('clack', 1.2); if (!SL.Settings.get('hideCallouts')) FX.text(tg.x, tg.y - 170, 'CRACK!', '#ffffff', 34); } } });
          const J = f.pup.J;
          flash(m, 'bat', (J.hF.x + J.hB.x) / 2, (J.hF.y + J.hB.y) / 2, 1, f.facing > 0 ? -0.05 : Math.PI + 0.05, 0.35);
        }
        return t >= 0.66;
      },
    },
    {
      id: 'ladder', name: 'Invisible Ladder', cd: 6.5,
      desc: 'Climbs a ladder that isn\'t there, hand over hand, high above the stage (nothing can touch him on the way up), then jumps off it and comes down elbow-first on top of the foe.',
      icon: ICONS.ladder,
      ground: true,
      ai: { range: [90, 520], w: 0.8, cond: (f, o) => o.onGround },
      start(f) { f.vx = 0; f.face(); f.d.x0 = f.x; },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (t < 0.56) {
          // up, one rung at a time
          const rung = Math.floor(t / 0.11);
          f.grav = 0; f.vx = 0; f.vy = 0; f.onGround = false; f.inv = Math.max(f.inv, 0.05);
          f.y = U.damp(f.y, -Math.min(5, rung + 1) * 50, 22, dt);
          f.pose(rung % 2 ? K.climbB : K.climbA, 40);
          if (rung !== d.rung) { d.rung = rung; const J = f.pup.J; stars(J.hF.x, J.hF.y, 1); Au().play('thunk', 0.3); if (rung === 0) flash(m, 'ladder', f.x + f.facing * 14, 0, 1, 0, 0.7); }
          return false;
        }
        if (!d.jump) {
          d.jump = true;
          f.face();
          f.grav = 1.3; f.vy = -260;
          f.vx = U.clamp((o.x + (o.isFree() ? o.vx * 0.3 : 0) - f.x) / 0.48, -1000, 1000);
          Au().play('whoosh', 0.9);
        }
        if (!f.onGround && t < 1.6) {
          f.pose(K.drop, 30); f.ghost(0.04);
          if (!d.hb && f.vy > -100) d.hb = f.hitbox({ ox: 24, oy: -40, hw: 74, hh: 70, life: 1.0, dmg: 21, kb: [200, -520], launch: true });
          return false;
        }
        if (!d.land) {
          d.land = true; d.lt = t;
          f.grav = 1; f.vx = 0;
          if (d.hb) d.hb.dead = true;
          FX.dust(f.x, 0, 10); chalk(f.x, -10, 4);
          Au().play('land');
        }
        f.pose(K.heaveA, 30);
        return t >= d.lt + 0.22;
      },
      cancel(f) { f.grav = 1; if (f.d.hb) f.d.hb.dead = true; },
    },
  ];

  // ---------------- ultimate: Silent Film ----------------
  /** the film itself: grain, scratches, flicker, and the title cards */
  class Film {
    constructor(c, d) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.d = d; this.t = 0; this.dead = false; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c) this.dead = true; }
    draw(ctx, m) {
      const V = m.cam.view(), W = V.x1 - V.x0, H = V.y1 - V.y0, d = this.d;
      ctx.save();
      // everything goes black-and-white, the fighters too
      ctx.globalCompositeOperation = 'saturation';
      ctx.fillStyle = '#808080'; ctx.fillRect(V.x0 - 4, V.y0 - 4, W + 8, H + 8);
      ctx.globalCompositeOperation = 'source-over';
      // flicker
      ctx.globalAlpha = 0.05 + 0.05 * Math.random();
      ctx.fillStyle = '#000'; ctx.fillRect(V.x0, V.y0, W, H);
      // scratches and dust on the print
      ctx.globalAlpha = 0.35; ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) { const x = V.x0 + Math.random() * W; ctx.beginPath(); ctx.moveTo(x, V.y0); ctx.lineTo(x + U.rand(-6, 6), V.y1); ctx.stroke(); }
      ctx.fillStyle = '#111';
      for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(V.x0 + Math.random() * W, V.y0 + Math.random() * H, Math.random() * 2.2, 0, TAU); ctx.fill(); }
      // vignette
      ctx.globalAlpha = 1;
      const cx = V.x0 + W / 2, cy = V.y0 + H / 2, g = ctx.createRadialGradient(cx, cy, H * 0.35, cx, cy, W * 0.75);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = g; ctx.fillRect(V.x0, V.y0, W, H);
      // a title card
      if (d.card) {
        const a = d.cardA || 0;
        ctx.globalAlpha = a;
        ctx.fillStyle = '#0e0e10'; ctx.fillRect(V.x0 - 4, V.y0 - 4, W + 8, H + 8);
        const bx = cx - W * 0.3, by = cy - H * 0.22, bw = W * 0.6, bh = H * 0.44;
        ctx.strokeStyle = '#e9e6dc'; ctx.lineWidth = 3 * W / 1280;
        ctx.strokeRect(bx, by, bw, bh);
        ctx.lineWidth = 1.2 * W / 1280; ctx.strokeRect(bx + 10 * W / 1280, by + 10 * W / 1280, bw - 20 * W / 1280, bh - 20 * W / 1280);
        ctx.fillStyle = '#e9e6dc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = 'italic 700 ' + Math.round(64 * W / 1280) + 'px ' + SL.UI.FONT2;
        ctx.fillText(d.card, cx, cy);
      }
      ctx.restore();
    }
  }
  /** the piano on its rope */
  class Piano {
    constructor(c, d) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.d = d; this.t = 0; this.dead = false; }
    update(dt, m) { this.t += dt; if (m.cine !== this.c) this.dead = true; }
    draw(ctx) {
      const d = this.d, f = this.c.f;
      if (d.box && !(d.pianoA > 0)) outline(ctx, 'box', this.c.o.x, this.c.o.y, 1, 0, 0.45, { t: this.t });
      if (!(d.pianoA > 0)) return;
      const J = f.pup.J;
      // the rope: from his hands, up to a pulley, down to the piano
      if (d.rope) {
        ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.moveTo(J.hF.x, J.hF.y); ctx.lineTo(d.px, -640); ctx.lineTo(d.px, d.py - 100); ctx.stroke();
        ctx.restore();
      }
      outline(ctx, 'piano', d.px, d.py, 1.1, Math.sin(this.t * 2) * 0.03, d.pianoA, { t: this.t });
      if (d.box) outline(ctx, 'box', this.c.o.x, this.c.o.y, 1, 0, 0.45, { t: this.t });
    }
  }
  const ultimate = {
    name: 'Silent Film',
    kanji: '無声',
    desc: 'The picture goes black-and-white and starts to flicker. MEANWHILE... he boxes the foe in, hauls an invisible grand piano up over their head on an invisible rope, and snips it.',
    icon: ICONS.film,
    start(c, m) {
      const d = (c.d = { card: null, cardA: 0, pianoA: 0, rope: false });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      d.dir = U.sign(c.o.x - c.f.x) || c.f.facing;
      m.addEnt(new Film(c, d));
      m.addEnt(new Piano(c, d));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      o.vx = o.vy = 0;
      m.gradeT.sat = 1;
      const card = (txt, a, b) => { if (t >= a && t < b) { d.card = txt; d.cardA = Math.min(1, (t - a) * 8, (b - t) * 8); return true; } return false; };
      f.facing = dir;
      if (t < 0.6) { f.pose(K.bow, 10); o.pup.set(PO.idle, 10); m.focus = { x: (f.x + o.x) / 2, y: -100, z: 1.1, k: 3 }; return false; }
      if (card('MEANWHILE...', 0.6, 1.5)) return false;
      d.card = null;
      // into the box with them
      if (t < 2.2) {
        f.keys([[1.5, K.boxA], [1.7, K.boxB], [1.9, K.boxC], [2.2, K.boxC]], t, 30);
        if (cross(1.9)) { d.box = true; m.ultHit(c, 12, { stop: 0.04, shake: 5, sfx: 'thunk', power: 1 }); flash(m, 'box', o.x, o.y, 1, 0, 0.5); }
        if (t > 1.9) { const ph = Math.floor(t * 4.5) % 3; o.pup.set(ph === 0 ? PAT_A : ph === 1 ? PAT_B : PAT_C, 24); }
        m.focus = { x: (f.x + o.x) / 2, y: -110, z: 1.15, k: 3 };
        return false;
      }
      // haul the piano up over them, hand over hand
      if (t < 3.5) {
        d.rope = true; d.px = o.x; d.pianoA = U.damp(d.pianoA, 0.6, 4, dt);
        d.py = U.lerp(-170, -520, U.ease.inOut((t - 2.2) / 1.3));
        f.pose(Math.floor(t * 5) % 2 ? K.ropeA : K.ropeB, 30);
        if (Math.floor(t * 5) !== Math.floor(pt * 5)) Au().play('creak', 0.4);
        const ph = Math.floor(t * 4.5) % 3; o.pup.set(ph === 0 ? PAT_A : ph === 1 ? PAT_B : PAT_C, 24);
        m.focus = { x: (f.x + o.x) / 2, y: -280, z: 0.85, k: 3 };
        return false;
      }
      if (card('AND THEN...', 3.5, 4.2)) return false;
      d.card = null;
      // snip
      if (t < 4.5) {
        f.pose(K.snip, 30);
        o.pup.set(PO.idle, 10);
        if (cross(4.35)) { Au().play('snap', 1); d.rope = false; }
        m.focus = { x: (f.x + o.x) / 2, y: -280, z: 0.85, k: 4 };
        return false;
      }
      // ...it falls
      if (t < 4.75) {
        d.py = U.lerp(-520, o.y - 40, U.ease.in((t - 4.5) / 0.25));
        o.pup.set(PAT_B, 30);
        f.pose(K.snip, 30);
        m.focus = { x: o.x, y: -200, z: 0.9, k: 5 };
        return false;
      }
      if (cross(4.75)) {
        d.pianoA = 1; d.py = o.y + 30; d.box = false;
        m.ultHit(c, 20, { stop: 0.1, shake: 22, sfx: 'heavy', power: 2 });
        Au().play('boom', 1.2); Au().play('crumble', 1);
        m.flash('255,255,255', 0.6);
        FX.dust(o.x, 0, 24); FX.decal(o.x, 0, 150, 'crack', 10);
        for (let i = 0; i < 26; i++) FX.add({ type: 'rock', x: o.x + U.rand(-90, 90), y: -30, vx: U.rand(-500, 500), vy: -U.rand(300, 800), ay: 1800, floor: 0, life: U.rand(0.8, 1.4), size: U.rand(4, 9), color: '20,20,22', fill: Math.random() < 0.5 ? '#f4f1ea' : '#1c1c20', add: false });
        if (!SL.Settings.get('hideCallouts')) FX.text(o.x, -260, 'CRASH!', '#ffffff', 52);
      }
      // the keys come down after it
      if (t < 5.35) {
        d.pianoA = U.damp(d.pianoA, 0.2, 3, dt);
        o.pup.set(PO.down, 20);
        if (Math.floor(t * 12) !== Math.floor(pt * 12) && t > 4.85) m.ultHit(c, 6, { stop: 0.015, shake: 4, sfx: 'tick', power: 0.6 });
        f.pose(K.idle, 10);
        m.focus = { x: (f.x + o.x) / 2, y: -120, z: 1.0, k: 3 };
        return false;
      }
      if (cross(5.35)) { d.pianoA = 0; flash(m, 'piano', o.x, o.y + 30, 1.1, 0, 0.5); m.ultFinish(c, 118, dir * 320, -460); }
      // a bow for the audience
      f.pose(t < 5.6 ? K.idle : K.bow, 10);
      if (cross(5.9)) Au().play('applause', 0.6);
      card('FIN', 6.0, 6.6);
      return t >= 6.6;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      // a flat palm, as if pushing a wall
      dur: 0.22, cancel: 0.1, lunge: 55, trail: 'handF', trailT: [0.02, 0.09],
      keys: [[0, K.pushA], [0.07, K.pushB, U.ease.out], [0.22, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 56, oy: -86, hw: 50, hh: 38, dmg: 14, kb: [200, -50], stun: 0.3 }],
    },
    {
      // a backhand slap
      dur: 0.24, cancel: 0.11, lunge: 55, trail: 'handB', trailT: [0.03, 0.1],
      keys: [[0, K.slapA], [0.08, K.slapB, U.ease.out], [0.24, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 54, oy: -96, hw: 50, hh: 40, dmg: 14, kb: [220, -60], stun: 0.32 }],
    },
    {
      // a high kick, can-can style
      dur: 0.28, cancel: 0.14, lunge: 50, trail: 'footF', trailT: [0.04, 0.14],
      keys: [[0, K.kickA], [0.1, K.kickB, U.ease.out], [0.28, K.idle]],
      hits: [{ t: 0.1, life: 0.08, ox: 62, oy: -100, hw: 54, hh: 52, dmg: 17, kb: [180, -220], stun: 0.38 }],
    },
    {
      // opens a door that isn't there, and slams it on them
      dur: 0.48, cancel: 0.28, lunge: 40, trail: 'hands', trailT: [0.18, 0.28],
      keys: [[0, K.doorA], [0.16, K.doorA], [0.24, K.doorB, U.ease.in], [0.38, K.doorB], [0.48, K.idle]],
      hits: [{ t: 0.24, life: 0.08, ox: 70, oy: -86, hw: 64, hh: 80, dmg: 25, kb: [520, -560], launch: true, heavy: true }],
      fx(f, t) {
        if (f.at(0.08)) Au().play('creak', 0.5);
        if (f.at(0.24)) { flash(f.m, 'door', f.x + f.facing * 30, 0, 1, 0, 0.35); Au().play('thunk', 1); }
      },
    },
  ];
  const air = {
    // a twirling kick
    dur: 0.32, cancel: 0.17, grav: 0.4, trail: 'footF', trailT: [0.04, 0.16],
    keys: [[0, K.airA], [0.09, K.airB, U.ease.out], [0.32, PO.fall]],
    hits: [{ t: 0.09, life: 0.08, ox: 56, oy: -50, hw: 58, hh: 58, dmg: 20, kb: [220, -200], stun: 0.38 }],
  };

  // ---------------- the CPU: set the stage, then perform ----------------
  function think(ai, f, o, c) {
    const ok = (i) => f.cds[i] <= 0 && f.abilityOK(i);
    const melee = () => { ai.press('attack'); ai.comboT = 0.9; ai.comboPress = 0.12; ai.mx = 0; };
    const dist = c.dist, dy = c.dy, dir = c.dir, r = Math.random();
    // BOXED: they can't go anywhere. Make it count
    if (o.boxT > 0) {
      if (dist < 140) { if (ok(3) && r < 0.55) { ai.press('ab', 3); return true; } melee(); return true; }
      if (ok(2) && dist < 680 && r < 0.5) { ai.press('ab', 2); return true; }
      ai.mx = dir; ai.moveT = 0.2;
      if (f.dashCd <= 0) ai.press('dash');
      return true;
    }
    // a foe up in the air: follow them up
    if (!o.onGround && o.isHit() && dist < 240) {
      if (!f.onGround && Math.abs(dy) < 110) { melee(); return true; }
      if (f.jumps > 0 && dy < -70 && r < 0.6) { ai.press('jump'); ai.mx = dir; ai.moveT = 0.3; return true; }
    }
    // a foe reeling close by: string them, or box them for the big one
    if ((o.state === 'hurt' || o.daze > 0) && o.onGround && dist <= 100 && Math.abs(dy) < 70) {
      if (ok(1) && r < 0.25) { ai.press('ab', 1); return true; }
      melee(); return true;
    }
    // a guard up: the box goes straight round it, and the heavy thing crushes it
    if ((o.state === 'block' || o.state === 'blockstun') && dist < 680) {
      if (ok(1) && dist < 220 && r < 0.55) { ai.press('ab', 1); return true; }
      if (ok(2) && dist > 180 && r < 0.5) { ai.press('ab', 2); return true; }
    }
    // behind his wall: lob things over it
    const wall = f.wall && !f.wall.dead;
    if (wall && ok(2) && dist > 180 && r < 0.6) { ai.press('ab', 2); return true; }
    // a foe on the floor: stand ready over them (or put a wall up)
    if ((o.state === 'down' || o.state === 'getup')) {
      if (dist > 200 && ok(0) && !wall && r < 0.3) { ai.press('ab', 0); return true; }
      if (dist > 90) { ai.mx = dir; ai.moveT = 0.2; return true; }
    }
    // a fighter who likes to shoot: wall them out
    if (!wall && ok(0) && dist > 260 && o.def.ai && o.def.ai.poke && r < 0.3) { ai.press('ab', 0); return true; }
    return false;
  }

  const introKeys = [[0, K.bow], [0.6, K.bow], [0.9, K.idle, U.ease.out], [1.0, K.palms, U.ease.out], [1.5, K.palms], [1.8, K.idle, U.ease.out]];
  const vicKeys = [[0, K.idle], [0.3, K.bow, U.ease.out], [1.3, K.bow], [1.6, K.flourish, U.ease.out], [2.6, K.flourish], [2.9, K.idle]];

  const HUSH = {
    id: 'hush',
    name: 'HUSH',
    title: 'The Silent Act',
    kanji: '黙',
    element: 'mime',
    elementRGB: MIME,
    ghostColor: 'rgb(236,236,244)',
    trailRGB: MIME,
    unlock: {
      hint: 'Somebody in the stands has never once made a sound. Watch a Grand Final the way they would.',
      when: (ev) => ev.type === 'match' && ev.final && !!ev.muted,
    },
    bio: 'A street mime from the old theatre quarter. Twenty years on the same corner, in front of the same hat, and nobody has ever heard him say a word. Everything he mimes is really there. You just can\'t see it.',
    style: { color: WHITE, colorBack: WHITE_B, glowRGB: MIME, width: 6 },
    colors: { main: '#3a3a44', light: '#f3f0e8', dark: '#1a1a20' },
    stats: { hp: 1960, speed: 540, jump: 1040, toughness: 1.0 },
    dash: { speed: 1350, dur: 0.17, cd: 0.5, air: 1 },
    ai: { range: [70, 260], abilityRate: 1.1, retreat: 0.18, dashRate: 1.0, antiProj: 0, ender: 2, enderRate: 0.55, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.heaveB, portrait: K.portrait, victory: K.flourish, runArms: [1.0, 1.4, -0.4, 1.6] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: {
      hair(ctx, pup, J, alpha) { look(ctx, pup, J, alpha); },
    },
    ambient(f, dt) {
      if (!f.m) return;
      f.dmgMult = KIT;
      const o = f.opp;
      // a box with nobody minding it
      if (o && o.boxT > 0 && (!f.boxFx || f.boxFx.dead)) f.boxFx = f.m.addEnt(new BoxFx(f));
    },
    /** hitting someone out of his box: the first blow lands half as hard again */
    onDealHit(f, o, h, dmg, m) {
      if (!(o.boxT > 0) || h.chip || !(dmg > 0) || o.hp <= 0) return;
      const extra = Math.round(dmg * 0.5);
      o.hp = Math.max(1, o.hp - extra); f.dmgDealt += extra;
      o.boxT = 0.001;
      const c = o.center(); chalk(c.x, c.y, 10, 1.4); stars(c.x, c.y, 4);
      if (!SL.Settings.get('hideCallouts')) FX.text(o.x, o.y - 190, 'OUT OF THE BOX!', '#ffffff', 28);
    },
    dashFx(f) { chalk(f.x, f.y - 20, 2, 0.5); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(1.0)) { Au().play('thunk', 0.6); flash(f.m, 'wall', f.x + f.facing * 70, 0, 1, 0, 0.6); }
    },
    victory(f, tmp, t) {
      SL.samplePose(vicKeys, t % 3.2, tmp);
      if (f.at(0.3)) Au().play('applause', 0.4);
    },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(HUSH);
  SL.HushKit = { K, WHITE, MIME, PAT_A, PAT_B, PAT_C, outline, Flash, flash, chalk, stars, look, boxFoe, unbox, Film };
})();
