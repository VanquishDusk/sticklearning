/* =====================================================================
   DOODLE — The Understudy (unlocked by beating CARTOON)
   CARTOON drew her in the margin of every show program: a little
   cartoon who watched every show from the edge of the page. When he
   went up in smoke at the end of the last one, she stepped off the
   page wearing his bow tie, with his pockets full of his gags.
   A black-and-white rubber-hose stickwoman: a white face with pie
   eyes, big white gloves, big round shoes, and CARTOON's orange bow tie.
   Gimmick:
   - TOON FORCE: everything she does, she pulls out of nowhere. A mallet,
     an anvil, a glove on a spring, a cream pie, a portable hole.
   - FLAT: her heavy gags squash a foe flat as a pancake for a moment.
   - CURTAIN CALL: for her ultimate, CARTOON comes back for one more show.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does */
  const KIT = 3.2;
  const BODY = '#34303a', BODY_B = '#4b4654', PAPER = '#f4efe6', BOW = '#ef6a45', SHOE = '#26232b';
  const T_RGB = '246,240,226', STAR_RGB = '255,226,120';
  const MALLET = 0, ANVIL = 1, SPRING = 2, PIE = 3, HOLE = 4;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };
  /** CARTOON's own props and puppet (loaded with the boss file) */
  const OA = () => (SL.Bosses && SL.Bosses.art && SL.Bosses.art.owner) || null;
  const ART = () => (SL.Bosses && SL.Bosses.art) || null;

  // ---------------- poses ----------------
  const K = {
    idle: P(0.06, -0.05, 0.7, 1.45, 0.4, 1.35, 0.35, -0.5, -0.3, -0.3),
    idle2: P(0.14, 0.05, 0.85, 1.6, 0.5, 1.5, 0.5, -0.8, -0.42, -0.5),
    pull: P(0.2, 0.1, -1.4, 0.8, -1.2, 0.7, 0.4, -0.5, -0.3, -0.3),
    malUp: P(-0.3, -0.3, 3.0, 0.15, 2.85, 0.2, 0.5, -0.6, -0.35, -0.4),
    malDown: P(0.9, 0.35, 0.75, 0.0, 0.65, 0.1, 1.15, -1.7, -0.5, -0.9),
    point: P(-0.1, -0.45, 2.95, 0.05, 0.5, 1.3, 0.3, -0.3, -0.3, -0.2),
    crank: P(0.4, 0.15, 1.3, 1.9, 0.7, 1.7, 1.1, -1.5, -0.35, -1.1),
    crank2: P(0.4, 0.15, 0.9, 2.3, 0.7, 1.7, 1.1, -1.5, -0.35, -1.1),
    punch: P(0.35, 0.05, 1.62, 0.0, 0.4, 1.4, 0.7, -0.5, -0.55, -0.1),
    wind: P(-0.25, -0.15, -2.2, 0.6, 0.8, 1.2, 0.3, -0.3, -0.4, -0.2),
    toss: P(0.35, 0.1, 1.9, 0.2, 0.3, 1.3, 0.5, -0.4, -0.5, -0.1),
    dive: P(1.45, 0.4, 2.6, 0.1, 2.5, 0.2, 0.2, -0.1, -0.3, -0.1),
    pop: P(-0.2, -0.4, 3.0, 0.1, 0.4, 1.5, 0.9, -1.4, -0.2, -0.4),
    jab0: P(0.05, 0, 0.8, 1.9, 0.5, 1.8, 0.4, -0.4, -0.35, -0.2),
    jab1: P(0.3, 0.05, 1.62, 0.05, 0.6, 1.7, 0.55, -0.35, -0.5, -0.1),
    cross0: P(-0.1, -0.05, 0.6, 1.6, -0.6, 1.4, 0.4, -0.4, -0.4, -0.2),
    cross1: P(0.4, 0.1, 0.3, 1.4, 1.6, 0.05, 0.6, -0.4, -0.55, -0.1),
    kick0: P(-0.3, -0.15, 1.4, 1.2, 0.6, 1.3, 1.7, -2.2, -0.2, -0.2),
    kick1: P(-0.45, -0.2, 1.8, 0.6, 1.0, 0.6, 1.62, -0.05, -0.15, -0.15),
    airA: P(-0.2, -0.3, 2.8, 0.3, 2.2, 0.5, 0.8, -1.4, 0.2, -1.0),
    airB: P(0.5, 0.3, 0.7, 0.0, 0.6, 0.1, 0.9, -1.2, 0.0, -0.8),
    cutin: P(-0.1, -0.25, 2.3, 0.4, 2.1, 0.5, 0.45, -0.35, -0.45, -0.2),
    charge: P(0.2, 0.1, -1.4, 0.8, -1.2, 0.7, 0.6, -0.8, -0.4, -0.5),
    portrait: P(0.05, -0.05, 0.7, 1.9, 0.5, 1.9, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.1, -0.25, 2.3, 0.4, 2.1, 0.5, 0.45, -0.35, -0.45, -0.2),
    bow: P(0.95, 0.45, 0.4, 0.3, -0.5, 0.4, 0.15, -0.1, -0.2, -0.1),
    snap: P(0.0, -0.2, 2.2, 1.4, 0.5, 1.4, 0.3, -0.3, -0.3, -0.2),
    knock: P(0.2, 0.05, 1.5, 1.5, 0.5, 1.5, 0.4, -0.4, -0.35, -0.2),
    knock2: P(0.25, 0.05, 1.3, 1.9, 0.5, 1.5, 0.4, -0.4, -0.35, -0.2),
    run: P(0.85, -0.5, -1.1, 0.4, -1.4, 0.5, 1.0, -1.5, -0.8, -0.4),
    ears: P(0.3, 0.3, 2.6, 2.8, 2.6, 2.8, 0.9, -1.4, -0.4, -0.8),
  };

  // ---------------- the element: toon (paper white, stars) ----------------
  function stars(x, y, n, sp, col) {
    for (let i = 0; i < n; i++) FX.add({ type: 'star', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8), vx: U.rand(-sp, sp), vy: U.rand(-sp, sp * 0.3), drag: 2.5, life: U.rand(0.35, 0.7), size: U.rand(6, 11), color: col || (Math.random() < 0.6 ? STAR_RGB : T_RGB), rot: Math.random() * 6, add: false });
  }
  function poof(x, y, n) {
    for (let i = 0; i < n; i++) FX.add({ type: 'smoke', x: x + U.rand(-20, 20), y: y + U.rand(-20, 20), vx: U.rand(-160, 160), vy: U.rand(-160, 40), drag: 3, life: U.rand(0.3, 0.6), size: U.rand(10, 18), size1: U.rand(20, 30), color: '240,236,228', add: false, alpha: 0.9 });
  }
  SL.Elements.toon = {
    rgb: T_RGB, card: 'mote', sfx: 'bonk',
    hit(x, y, p) { FX.sparks(x, y, Math.round(3 + 5 * p), T_RGB); if (p > 0.45) stars(x, y, 2, 140); },
    jump(x, y) { FX.dust(x, y, 2); },
    mote(x, y, vx, vy) { FX.add({ type: 'star', x, y, vx: vx * 0.2, vy: vy * 0.2, drag: 3, life: 0.3, size: 6, color: T_RGB, rot: Math.random() * 6, add: false }); },
  };
  if (SL.AtkFX) SL.AtkFX.SHED.toon = function (x, y, vx, vy) {
    if (Math.random() < 0.1) FX.add({ type: 'star', x, y, vx: vx * 0.1, vy: vy * 0.1 - 30, drag: 3, life: 0.3, size: 6, color: STAR_RGB, rot: Math.random() * 6, add: false });
  };

  // ---------------- drawing ----------------
  function inHead(ctx, J) { ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y); }
  /** a faint paper-white rim round her, so a black cartoon reads on a dark stage */
  function back(ctx, pup, J, alpha) {
    SL.drawSil(ctx, J, PAPER, 10, alpha * 0.13, false);
  }
  /** a big round cartoon shoe on a foot */
  function shoe(ctx, J, k, f, s, front) {
    const fc = J.facing || 1;
    const a = Math.atan2(f.y - k.y, f.x - k.x) - fc * Math.PI / 2;
    const cx = f.x + Math.cos(a) * 4.5 * s, cy = f.y + Math.sin(a) * 4.5 * s;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.fillStyle = front ? SHOE : '#1d1a21'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.ellipse(0, -0.5 * s, 9 * s, 5.4 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PAPER; ctx.fillRect(-8.6 * s, 3.2 * s, 17.2 * s, 1.5 * s);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(2.5 * s * fc * fc, -3 * s, 3 * s, 1.3 * s, -0.3, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** a white glove on a hand, fingers out along the forearm */
  function glove(ctx, pup, J, alpha, front) {
    const A = ART();
    if (!A || !A.drawGlove) return;
    const fx = pup.fx, s = J.s, e = front ? J.eF : J.eB, h = front ? J.hF : J.hB;
    const a = Math.atan2(h.y - e.y, h.x - e.x), sc = 0.115 * s;
    A.drawGlove(ctx, {
      side: -(J.facing || 1), x: h.x + Math.cos(a) * 34 * sc, y: h.y + Math.sin(a) * 34 * sc, rot: a + Math.PI / 2,
      pose: (front ? fx.gpF : fx.gpB) || 'fist', sc, alpha, pad: Math.max(9, 2.6 / sc), lw: Math.max(4, 1.6 / sc), flash: pup.flash > 0 ? 1 : 0,
      cuff: '#e4ddd0',
    }, false);
  }
  function mid(ctx, pup, J, alpha) {
    ctx.save(); ctx.globalAlpha = alpha;
    shoe(ctx, J, J.kB, J.fB, J.s, false);
    ctx.restore();
    glove(ctx, pup, J, alpha, false);
  }
  /** her face: white mask, pie eyes, a button nose, a grin, and one curl on top */
  function hair(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx, t = pup.t || 0;
    ctx.save(); ctx.globalAlpha = alpha; inHead(ctx, J);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // the head is black; the face is white
    ctx.fillStyle = BODY; ctx.beginPath(); ctx.arc(0, 0, 10.3 * s, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 10.3 * s, 0, TAU); ctx.clip();
    ctx.fillStyle = PAPER;
    ctx.beginPath(); ctx.ellipse(4 * s, -1 * s, 7.6 * s, 8.4 * s, 0, 0, TAU); ctx.fill();
    ctx.restore();
    // the curl
    ctx.strokeStyle = INK; ctx.lineWidth = 1.3 * s;
    ctx.beginPath(); ctx.moveTo(2 * s, 10 * s); ctx.bezierCurveTo(1 * s, 14 * s, 6.5 * s, 16 * s, 6.5 * s, 13 * s); ctx.bezierCurveTo(6.5 * s, 11 * s, 3.8 * s, 11.2 * s, 4.2 * s, 12.8 * s); ctx.stroke();
    // the eyes
    const mode = fx.eye || '';
    const blink = mode === '' && (t % 3.4) < 0.1;
    for (const [x, y] of [[2.2, 2.6], [6.6, 2.8]]) {
      ctx.strokeStyle = INK; ctx.fillStyle = INK;
      if (mode === 'x') {
        ctx.lineWidth = 1.2 * s; ctx.beginPath();
        ctx.moveTo((x - 1.6) * s, (y - 1.6) * s); ctx.lineTo((x + 1.6) * s, (y + 1.6) * s); ctx.moveTo((x - 1.6) * s, (y + 1.6) * s); ctx.lineTo((x + 1.6) * s, (y - 1.6) * s); ctx.stroke();
        continue;
      }
      if (mode === 'shut' || blink) { ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.arc(x * s, (y - 0.4) * s, 1.7 * s, 0.25, Math.PI - 0.25); ctx.stroke(); continue; }
      const big = mode === 'wide' ? 1.25 : 1;
      ctx.beginPath(); ctx.ellipse(x * s, y * s, 1.55 * s * big, 2.9 * s * big, 0, 0, TAU); ctx.fill();
      // the slice out of the pie
      ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo((x + 0.15) * s, (y + 0.6) * s); ctx.lineTo((x + 1.6) * s, (y + 2.2) * s); ctx.lineTo((x + 1.6) * s, (y + 0.4) * s); ctx.closePath(); ctx.fill();
    }
    // lashes on the far eye
    ctx.strokeStyle = INK; ctx.lineWidth = 0.8 * s;
    ctx.beginPath(); ctx.moveTo(7.6 * s, 5.4 * s); ctx.lineTo(8.6 * s, 6.6 * s); ctx.moveTo(8.2 * s, 4.6 * s); ctx.lineTo(9.5 * s, 5.4 * s); ctx.stroke();
    // the nose
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(10.2 * s, -0.4 * s, 2.4 * s, 1.8 * s, 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(10.6 * s, 0.4 * s, 0.6 * s, 0, TAU); ctx.fill();
    // the mouth
    ctx.strokeStyle = INK; ctx.lineWidth = 1.1 * s;
    if (fx.mouth === 'o') { ctx.fillStyle = '#7a2a2a'; ctx.beginPath(); ctx.ellipse(6.4 * s, -5.2 * s, 1.6 * s, 2 * s, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    else if (mode === 'x') { ctx.beginPath(); ctx.moveTo(3.5 * s, -5.5 * s); ctx.lineTo(8.5 * s, -5 * s); ctx.stroke(); }
    else {
      ctx.fillStyle = '#7a2a2a';
      ctx.beginPath(); ctx.moveTo(2.6 * s, -3.6 * s); ctx.quadraticCurveTo(6 * s, -8.2 * s, 9.4 * s, -3.4 * s); ctx.quadraticCurveTo(6 * s, -4.8 * s, 2.6 * s, -3.6 * s); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  /** her mallet, out of nowhere */
  function weapon(ctx, pup, J, alpha) {
    const fx = pup.fx, A = OA();
    if (!A || !(fx.mal > 0.01)) return;
    const s = J.s, e = J.eF, h = J.hF;
    const ang = Math.atan2(h.y - e.y, h.x - e.x) + Math.PI / 2;
    ctx.save(); ctx.globalAlpha = alpha;
    A.mallet(ctx, h.x, h.y, ang, 0.4 * s * fx.mal, pup.flash > 0);
    ctx.restore();
  }
  /** the bow tie (his), the front shoe, the front glove */
  function front(ctx, pup, J, alpha) {
    const s = J.s;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    shoe(ctx, J, J.kF, J.fF, s, true);
    const bx = J.neck.x - J.up.x * 1.2 * s + J.fw.x * 1.2 * s, by = J.neck.y - J.up.y * 1.2 * s + J.fw.y * 1.2 * s;
    const ux = J.fw.x, uy = J.fw.y, vx = J.up.x, vy = J.up.y;
    const pt = (a, b) => [bx + ux * a * s + vx * b * s, by + uy * a * s + vy * b * s];
    const wob = Math.sin((pup.t || 0) * 5) * 0.4;
    ctx.fillStyle = BOW; ctx.strokeStyle = INK; ctx.lineWidth = 1 * s;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(...pt(0, 0)); ctx.lineTo(...pt(side * 6.2, 3.2 + wob)); ctx.lineTo(...pt(side * 6.2, -3.2 + wob)); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(bx, by, 1.5 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
    glove(ctx, pup, J, alpha, true);
  }

  // ---------------- flat as a pancake ----------------
  function dd(f) { if (!f.doodle) f.doodle = { flat: 0, flatO: null }; return f.doodle; }
  /** squash a foe flat for a moment (bosses are too big to squash) */
  function flatten(f, o, dur) {
    if (!o || (o.def && o.def.boss) || o.hp <= 0) return;
    const D = dd(f);
    D.flat = Math.max(D.flat, dur); D.flatO = o;
    say(o.x, o.y - 150, 'FLAT!', '#ffffff', 30);
    Au().play('boing', 0.7);
  }
  function tickFlat(f, dt) {
    const D = dd(f), o = D.flatO;
    if (!o) return;
    const m = f.m, ok = m && m.phase === 'fight' && o.state !== 'ko' && o.state !== 'ultVictim' && o.hp > 0;
    if (D.flat > 0 && ok) {
      D.flat -= dt;
      const k = D.flat > 0.3 ? 1 : Math.max(0, D.flat / 0.3);
      if (!o.kv || o.kv.own === 'doodle') o.kv = { own: 'doodle', sx: 1 + 0.7 * k, sy: 1 - 0.75 * k, cx: o.x, cy: o.y };
      if (D.flat > 0) return;
    }
    D.flat = 0;
    if (o.kv && o.kv.own === 'doodle') o.kv = null;
    D.flatO = null;
  }

  // ---------------- entities ----------------
  /** an anvil, whistling down out of the sky onto wherever the foe is */
  class Anvil {
    constructor(f, x) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.x = x; this.t = 0; this.y = -1100; this.dead = false; this.landed = false; }
    update(dt, m) {
      this.t += dt;
      const t = this.t, o = this.f.opp;
      if (t < 0.42) { if (o) this.x = U.damp(this.x, U.clamp(o.x + (o.vx || 0) * 0.12, 60, m.arena.width - 60), 9, dt); this.y = -1100; return; }
      if (t < 0.58) { this.y = U.lerp(-1100, 0, U.ease.in((t - 0.42) / 0.16)); return; }
      if (!this.landed) {
        this.landed = true; this.y = 0;
        const f = this.f;
        f.hitbox({ attach: null, flip: false, x: this.x, y: -50, hw: 72, hh: 60, life: 0.08, dmg: 21, kb: [80, -200], kbDir: U.sign((o ? o.x : this.x) - this.x) || f.facing, unblockable: true, stun: 0.6, heavy: true, noEcho: true,
          onHit(tg, res) { if (res === 'hit') flatten(f, tg, 1.0); } });
        Au().play('clang', 0.9); Au().play('land', 0.8); m.cam.shake(8); FX.dust(this.x, 0, 12);
      }
      if (t > 1.1) this.dead = true;
    }
    draw(ctx) {
      const A = OA(), t = this.t;
      if (t < 0.58) {
        // the shadow, and a ring that tightens on it
        const k = U.clamp(t / 0.58, 0, 1);
        ctx.fillStyle = 'rgba(28,27,31,' + (0.15 + 0.35 * k) + ')'; ctx.beginPath(); ctx.ellipse(this.x, 1, 30 + 30 * k, 6 + 3 * k, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(232,73,47,' + (0.4 + 0.4 * Math.sin(t * 30)) + ')'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(this.x, 1, 80 - 30 * k, 10 - 2 * k, 0, 0, TAU); ctx.stroke();
      }
      if (!A || this.y < -1000) return;
      const a = t > 0.8 ? Math.max(0, 1 - (t - 0.8) / 0.3) : 1;
      ctx.save(); ctx.globalAlpha = a;
      A.anvil(ctx, this.x, this.y, 0.75);
      ctx.restore();
    }
  }
  /** the glove on the spring (drawn from what the ability tells it) */
  class Spring {
    constructor(f, d) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.d = d; this.dead = false; }
    update() { if (this.d.over || this.f.state !== 'ability' || this.f.d !== this.d) this.dead = true; }
    draw(ctx) {
      const A = OA(), d = this.d;
      if (!A || !d.sp) return;
      const S = d.sp, dir = S.dir;
      if (S.ext > 4) A.spring(ctx, S.x0, S.y, S.x0 + dir * S.ext, S.y, Math.max(3, Math.round(S.ext / 30)));
      A.boxGlove(ctx, S.x0 + dir * (S.ext + 26), S.y, dir > 0 ? 0 : Math.PI, 0.55);
    }
  }
  /** cream pie on someone's face */
  class Cream {
    constructor(o, life) { this.kind = 'fx'; this.layer = 'front'; this.o = o; this.t = 0; this.life = life; this.dead = false; this.seed = Math.random() * 10; }
    update(dt) { this.t += dt; if (this.t > this.life || !this.o || this.o.state === 'ko' || (this.o.kv && this.o.kv.hide)) this.dead = true; }
    draw(ctx) {
      const J = this.o.pup && this.o.pup.J;
      if (!J) return;
      const a = this.t < this.life - 0.4 ? 1 : (this.life - this.t) / 0.4, s = J.s, r = 12 * s;
      ctx.save(); ctx.globalAlpha = a;
      ctx.translate(J.head.x + J.fw.x * 3 * s, J.head.y + J.fw.y * 3 * s);
      ctx.fillStyle = '#fbf6ec'; ctx.strokeStyle = 'rgba(28,27,31,0.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) { const ang = (i / 12) * TAU, rr = r * (0.8 + 0.3 * Math.sin(i * 2.7 + this.seed)); ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse((i - 1) * r * 0.5, r * 0.8 + this.t * 6 * (1 + i * 0.4), 2.2, 4 + this.t * 5, 0, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#e8492f'; ctx.beginPath(); ctx.arc(r * 0.15, -r * 0.3, 2.2, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
  /** a portable hole on the floor */
  class Hole {
    constructor(x, w, life) { this.kind = 'fx'; this.layer = 'back'; this.x = x; this.w = w; this.t = 0; this.life = life; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const A = OA(), t = this.t;
      const k = t < 0.12 ? U.ease.outBack(t / 0.12) : t > this.life - 0.15 ? Math.max(0, (this.life - t) / 0.15) : 1;
      if (A) A.hole(ctx, this.x, this.w, k);
    }
  }

  const ICON = {
    mallet: (ctx, s) => { ctx.save(); ctx.rotate(-0.6); ctx.fillRect(-0.05 * s, -0.1 * s, 0.1 * s, 0.55 * s); ctx.fillRect(-0.3 * s, -0.42 * s, 0.6 * s, 0.32 * s); ctx.restore(); },
    anvil: (ctx, s) => { ctx.beginPath(); ctx.moveTo(-0.4 * s, -0.2 * s); ctx.lineTo(0.42 * s, -0.2 * s); ctx.lineTo(0.3 * s, -0.04 * s); ctx.lineTo(0.12 * s, 0.02 * s); ctx.lineTo(0.16 * s, 0.24 * s); ctx.lineTo(0.3 * s, 0.32 * s); ctx.lineTo(-0.22 * s, 0.32 * s); ctx.lineTo(-0.1 * s, 0.24 * s); ctx.lineTo(-0.06 * s, 0.02 * s); ctx.quadraticCurveTo(-0.3 * s, -0.02 * s, -0.4 * s, -0.2 * s); ctx.fill(); },
    spring: (ctx, s) => { ctx.lineWidth = 0.07 * s; ctx.beginPath(); ctx.moveTo(-0.45 * s, 0); for (let i = 1; i < 6; i++) ctx.lineTo((-0.45 + i * 0.1) * s, (i % 2 ? -0.1 : 0.1) * s); ctx.stroke(); ctx.beginPath(); ctx.arc(0.22 * s, 0, 0.2 * s, 0, TAU); ctx.fill(); },
    pie: (ctx, s) => { ctx.fillRect(-0.4 * s, 0.05 * s, 0.8 * s, 0.12 * s); ctx.beginPath(); ctx.ellipse(0, 0.04 * s, 0.38 * s, 0.24 * s, 0, Math.PI, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -0.26 * s, 0.07 * s, 0, TAU); ctx.fill(); },
    hole: (ctx, s) => { ctx.beginPath(); ctx.ellipse(0, 0.2 * s, 0.42 * s, 0.13 * s, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(0, 0.05 * s); ctx.lineTo(0, -0.4 * s); ctx.moveTo(-0.15 * s, -0.25 * s); ctx.lineTo(0, -0.4 * s); ctx.lineTo(0.15 * s, -0.25 * s); ctx.stroke(); },
  };

  const abilities = [
    {
      id: 'mallet', name: 'Mallet', cd: 4.2,
      desc: 'Reaches behind her back and pulls out a mallet bigger than her head, then brings it straight down. It breaks a guard, and whoever it lands on is squashed flat for a moment.',
      icon: ICON.mallet,
      ai: { range: [0, 190], w: 1.0, ground: true },
      start(f) { f.vx *= 0.3; f.face(); f.pup.fx.mal = 0; },
      update(f, t, dt, m) {
        const fx = f.pup.fx;
        f.vx = U.damp(f.vx, t < 0.3 ? f.facing * 160 : 0, 10, dt);
        f.armor = t < 0.3 ? 1 : 0;
        fx.mal = t < 0.1 ? 0 : t < 0.5 ? U.ease.outBack(Math.min(1, (t - 0.1) / 0.1)) : Math.max(0, 1 - (t - 0.5) / 0.1);
        f.pose(t < 0.1 ? K.pull : t < 0.3 ? K.malUp : K.malDown, t < 0.3 ? 26 : 60);
        if (f.at(0.1)) { Au().play('pop', 0.6); poof(f.pup.J.hF.x, f.pup.J.hF.y, 4); }
        if (f.at(0.32)) {
          f.hitbox({ ox: 92, oy: -40, hw: 62, hh: 52, life: 0.08, dmg: 17, kb: [240, -260], guardBreak: true, stun: 0.6, heavy: true,
            onHit(tg, res) { if (res === 'hit') { flatten(f, tg, 0.9); say(tg.x, tg.y - 190, 'BONK!', '#ffe27a', 34); } } });
          Au().play('bonk', 0.9); m.cam.shake(6); FX.dust(f.x + f.facing * 100, 0, 8); stars(f.x + f.facing * 100, -30, 4, 200);
        }
        return t >= 0.62;
      },
      cancel(f) { f.pup.fx.mal = 0; f.armor = 0; },
    },
    {
      id: 'anvil', name: 'Anvil', cd: 8,
      desc: 'Points at the sky. A red ring follows the foe around the floor for half a second, and then a one-ton anvil lands in it. It can\'t be blocked, and it squashes whoever is under it. Get out of the ring.',
      icon: ICON.anvil,
      ai: { range: [200, 1000], w: 0.9 },
      start(f) { f.vx *= 0.2; f.face(); },
      update(f, t, dt, m) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pup.fx.gpF = 'point';
        f.pose(K.point, 30);
        if (f.at(0.08)) { const o = f.opp; m.addEnt(new Anvil(f, o ? o.x : f.x + f.facing * 300)); Au().play('slide', 0.8, -1); say(f.x, f.y - 190, 'LOOK UP!', '#ffffff', 24); }
        return t >= 0.38;
      },
      cancel(f) { f.pup.fx.gpF = null; },
    },
    {
      id: 'spring', name: 'Spring Glove', cd: 5.5,
      desc: 'Cranks a box on her hip, and a boxing glove on a spring shoots out along the floor, most of the way across the stage. Whoever it finds goes up in the air. Jump it.',
      icon: ICON.spring,
      ai: { range: [150, 560], w: 0.9, ground: true },
      ground: true,
      start(f, m) { f.vx *= 0.2; f.face(); f.d.sp = { x0: f.x + f.facing * 40, y: -46, dir: f.facing, ext: 0 }; m.addEnt(new Spring(f, f.d)); },
      update(f, t, dt) {
        const d = f.d, S = d.sp;
        f.vx = U.damp(f.vx, 0, 12, dt);
        S.x0 = f.x + S.dir * 40;
        if (t < 0.3) {
          f.pose(Math.floor(t * 14) % 2 ? K.crank : K.crank2, 30);
          if (Math.floor(t * 14) !== Math.floor((t - dt) * 14)) Au().play('tick', 0.4);
          return false;
        }
        f.pose(K.punch, 30);
        const prev = S.ext;
        S.ext = t < 0.46 ? 540 * U.ease.out((t - 0.3) / 0.16) : t < 0.52 ? 540 : 540 * Math.max(0, 1 - (t - 0.52) / 0.2);
        if (f.at(0.3)) {
          Au().play('boing', 0.9); Au().play('whoosh', 0.5);
          d.box = { x: S.x0 + S.dir * 26, y: S.y };
          d.hb = f.hitbox({ attach: d.box, flip: false, ox: 0, oy: 0, hw: 44, hh: 40, life: 0.22, dmg: 15, kb: [420, -520], kbDir: S.dir, launch: true, heavy: true });
        }
        if (d.box && t < 0.52) {
          // a swept box: it covers everything the glove went past this frame
          const a = S.x0 + S.dir * (prev + 26), b = S.x0 + S.dir * (S.ext + 26);
          d.box.x = (a + b) / 2;
          if (d.hb) d.hb.hw = 44 + Math.abs(b - a) / 2;
        }
        if (t >= 0.72) { d.over = true; return true; }
        return false;
      },
      cancel(f) { const d = f.d; if (d) { d.over = true; if (d.hb) d.hb.dead = true; } },
    },
    {
      id: 'pie', name: 'Cream Pie', cd: 6,
      desc: 'Lobs a cream pie in a high arc at the foe\'s face. It doesn\'t hurt much, but they can\'t see through cream: no blocking, and a CPU loses track of her, until they wipe it off.',
      icon: ICON.pie,
      ai: { range: [180, 800], w: 0.8, poke: true },
      start(f) { f.vx *= 0.2; f.face(); },
      update(f, t, dt) {
        f.vx = U.damp(f.vx, 0, 10, dt);
        f.pose(t < 0.14 ? K.wind : K.toss, t < 0.14 ? 24 : 40);
        if (f.at(0.14)) {
          const o = f.opp, x0 = f.x + f.facing * 30, y0 = f.y - 120;
          const tx = o ? o.x + (o.vx || 0) * 0.2 : x0 + f.facing * 400, ty = o ? o.y - 85 : -85;
          const T = 0.4, g = 1800;
          let vx = (tx - x0) / T; if (Math.abs(vx) < 300) vx = f.facing * 300; vx = U.clamp(vx, -1900, 1900);
          const vy = (ty - y0 - 0.5 * g * T * T) / T;
          f.proj({
            x: x0, y: y0, vx, vy, gravity: g, r: 28, life: 1.4, dmg: 8, kb: [140, -80], stun: 0.4, clashable: true, groundDie: true, rot: 0,
            onUpdate(p, dt2) { p.rot += dt2 * 8 * Math.sign(p.vx || 1); },
            onHit(p, o2, res, m) {
              if (res !== 'hit') return;
              o2.blind = Math.max(o2.blind || 0, 1.8); o2.blindX = o2.x + U.rand(-260, 260);
              m.addEnt(new Cream(o2, 1.8));
              say(o2.x, o2.y - 190, 'SPLAT!', '#fbf6ec', 32); Au().play('splat', 0.9);
            },
            render(ctx, p) { const A = OA(); if (A) A.pie(ctx, p.x, p.y, p.rot, 0.8); },
            onDie(p, m, why) { if (why === 'ground') { poof(p.x, -10, 4); Au().play('splat', 0.5); } },
          });
          Au().play('throw', 0.6);
        }
        return t >= 0.4;
      },
    },
    {
      id: 'hole', name: 'Portable Hole', cd: 8,
      desc: 'Drops one hole at her feet and throws another under the foe, then dives into hers. She comes straight up out of the other one with an uppercut that sends them sky-high. Keep moving and she comes up where you were.',
      icon: ICON.hole,
      ai: { range: [120, 800], w: 0.8, ground: true },
      ground: true,
      start(f, m) {
        f.vx = 0; f.face();
        const o = f.opp;
        f.d.hx = U.clamp(o ? o.x : f.x + f.facing * 300, 70, m.arena.width - 70);
        f.d.mx = f.x;
      },
      update(f, t, dt, m) {
        const d = f.d;
        f.vx = 0;
        if (f.at(0.06)) { m.addEnt(new Hole(d.mx, 46, 0.6)); m.addEnt(new Hole(d.hx, 46, 0.85)); Au().play('throw', 0.5); Au().play('pop', 0.5); }
        if (t < 0.18) { f.pose(K.toss, 30); return false; }
        if (t < 0.3) { f.pose(K.dive, 40); f.kv = { own: 'doodleSelf', sy: Math.max(0.05, 1 - (t - 0.18) / 0.12), sx: 1, cx: f.x, cy: f.y }; if (f.at(0.18)) Au().play('slide', 0.6, -1); return false; }
        if (t < 0.55) {
          f.kv = { own: 'doodleSelf', hide: true }; f.inv = Math.max(f.inv, 0.1);
          f.x = U.damp(f.x, d.hx, 18, dt);
          return false;
        }
        if (!d.up) {
          d.up = true; f.kv = null; f.x = d.hx; f.face(); f.pup.snap(K.pop);
          poof(f.x, -30, 6); Au().play('pop', 0.8); Au().play('whoosh', 0.6);
          f.hitbox({ ox: 20, oy: -110, hw: 60, hh: 110, life: 0.1, dmg: 17, kb: [160, -1050], launch: true, heavy: true,
            onHit(tg, res) { if (res === 'hit') say(tg.x, tg.y - 200, 'SURPRISE!', '#ffe27a', 30); } });
        }
        f.pose(K.pop, 30);
        return t >= 0.8;
      },
      cancel(f) { if (f.kv && f.kv.own === 'doodleSelf') f.kv = null; },
    },
  ];

  // ---------------- ultimate: CURTAIN CALL ----------------
  /** CARTOON, back for one more show: his hole, him, his props, and the iris */
  class Show {
    constructor(c) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.dead = false; this.fade = 0; }
    update(dt, m) { if (m.cine !== this.c) { this.fade += dt; if (this.fade > 0.3) this.dead = true; } }
    draw(ctx) {
      const A = OA(), d = this.c.d;
      if (!A || !d) return;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - this.fade / 0.3);
      A.hole(ctx, d.cx, 70, d.hole);
      if (d.tnt) A.tnt(ctx, d.tnt.x, 0, d.tnt.fuse, this.c.t);
      if (d.pup && !d.irisOn) drawCartoon(ctx, d);
      if (d.anv) A.anvil(ctx, d.anv.x, d.anv.y, 0.85);
      ctx.restore();
    }
  }
  /** over everything: the iris closing in on the foe (and CARTOON in front of it, with his sign) */
  class Iris {
    constructor(c) { this.kind = 'fx'; this.layer = 'front'; this.c = c; this.dead = false; }
    update(dt, m) { if (m.cine !== this.c) this.dead = true; }
    draw(ctx, m) {
      const d = this.c.d;
      if (!d || !d.irisOn) return;
      const o = this.c.o, p = m.cam.toScreen(o.x, o.y - 70);
      ctx.save(); m.cam.screen(ctx);
      ctx.fillStyle = '#050407';
      ctx.beginPath(); ctx.rect(-10, -10, 1300, 740); ctx.arc(p.x, p.y, Math.max(1, d.iris), 0, TAU, true); ctx.fill('evenodd');
      ctx.strokeStyle = 'rgba(244,239,230,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1, d.iris), 0, TAU); ctx.stroke();
      ctx.restore();
      if (d.pup) drawCartoon(ctx, d);
    }
  }
  function drawCartoon(ctx, d) {
    const A = OA(), p = d.pup;
    if (!A || !p) return;
    p.draw(ctx, { alpha: 1 });
    if (d.sign) {
      const J = p.J;
      A.sign(ctx, J.hF.x, J.hF.y - 30, d.sign, 0.55);
    }
  }
  const ultimate = {
    name: 'Curtain Call',
    kanji: '終幕',
    desc: 'She snaps her fingers, and CARTOON pops up out of a hole for one more show. He drops an anvil on the foe, she bonks them with her mallet, he lights the dynamite, and the picture irises in... until her mallet comes through it. Once per match, at 50% HP or lower.',
    icon: (ctx, s) => { ctx.beginPath(); ctx.arc(0, 0, 0.44 * s, 0, TAU); ctx.arc(0.06 * s, -0.02 * s, 0.2 * s, 0, TAU, true); ctx.fill('evenodd'); },
    start(c, m) {
      const f = c.f, o = c.o, W2 = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      const ox = U.clamp(o.x, 380, W2 - 380);
      c.d = { dir, ox, cx: ox + dir * 170, hole: 0, iris: 1600, irisOn: false, pup: null, sign: null, anv: null, tnt: null, sq: 0 };
      const A = OA();
      if (A && A.def) { c.d.pup = new SL.Puppet(A.def, 1); c.d.pup.snap(A.Q.idle); c.d.pup.fx.gpF = c.d.pup.fx.gpB = 'open'; }
      m.addEnt(new Show(c));
      m.addEnt(new Iris(c));
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, A = OA(), Q = A ? A.Q : null;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const fx = f.pup.fx;
      m.gradeT.dark = 0.3;
      f.y = 0; o.y = U.damp(o.y, 0, 12, dt); o.facing = -dir;
      o.x = U.damp(o.x, d.ox, 6, dt);
      // CARTOON
      const P2 = d.pup;
      const toon = (pose, x, y, k) => {
        if (!P2 || !Q) return;
        P2.set(Q[pose] || Q.idle, k || 20);
        P2.place(x, y, -dir, true); P2.update(dt);
      };
      // the foe: squashed, or sooty, or both
      const squash = () => {
        if (o.def && o.def.boss) return;
        d.sq = Math.max(0, d.sq - dt * 0.6);
        const k = Math.min(1, d.sq * 2);
        o.kv = { own: 'dult', sx: 1 + 0.7 * k, sy: 1 - 0.75 * k, cx: o.x, cy: o.y };
        if (d.soot) { o.kv.sil = '#1c1b1f'; o.kv.silA = 0.85; }
      };
      // ---- she snaps; a hole opens behind them; up he pops ----
      if (t < 0.9) {
        f.x = U.damp(f.x, d.ox - dir * 260, 6, dt); f.facing = dir;
        f.pose(t < 0.3 ? K.snap : K.idle, 20);
        o.pup.set(PO.hurt, 20);
        if (cross(0.12)) { Au().play('clack', 0.8); say(f.x, -210, 'Places, everyone!', '#ffffff', 26); stars(f.pup.J.hF.x, f.pup.J.hF.y, 3, 120); }
        d.hole = U.ease.outBack(U.clamp((t - 0.25) / 0.2, 0, 1));
        const u = U.clamp((t - 0.45) / 0.2, 0, 1);
        toon(u < 1 ? 'hop' : 'tada', d.cx, U.lerp(200, 0, U.ease.outBack(u)), 30);
        if (cross(0.45)) { Au().play('pop', 1); poof(d.cx, -40, 8); }
        if (cross(0.6)) { say(d.cx, -250, 'TA-DA!', '#ffd45a', 40); Au().play('applause', 0.6); }
        m.focus = { x: (f.x + d.cx) / 2, y: -150, z: 0.85, k: 4 };
        return false;
      }
      // ---- he points up: an anvil ----
      if (t < 2.1) {
        f.pose(K.idle, 14);
        toon(t < 1.5 ? 'reachUp' : 'laughA', d.cx, 0, 20);
        if (cross(0.95)) Au().play('slide', 1, -1);
        if (t < 1.5) {
          d.anv = { x: o.x, y: U.lerp(-1100, o.y, U.ease.in(U.clamp((t - 1.1) / 0.4, 0, 1))) };
          o.pup.set(PO.hurt, 20);
        } else {
          if (cross(1.5)) {
            m.ultHit(c, 30, { stop: 0.06, shake: 10, sfx: 'clang', power: 0.7 });
            d.sq = 1.2; FX.dust(o.x, 0, 14); say(o.x, -200, 'FLAT!', '#ffffff', 36);
          }
          if (d.anv) d.anv.y = o.y;
          if (cross(1.85)) { d.anv = null; poof(o.x, -40, 8); Au().play('pop', 0.7); }
          squash();
          // she zips in with the mallet
          if (t > 1.7) { f.x = U.damp(f.x, o.x - dir * 110, 14, dt); if (cross(1.7)) Au().play('zip', 0.8); }
          fx.mal = U.clamp((t - 1.75) / 0.1, 0, 1);
          f.pose(t < 1.95 ? K.malUp : K.malDown, t < 1.95 ? 30 : 60);
        }
        m.focus = { x: (f.x + o.x) / 2 + dir * 40, y: -180, z: 0.8, k: 4 };
        return false;
      }
      // ---- BONK; then he lights the dynamite and they both run ----
      if (t < 3.2) {
        if (cross(2.1)) {
          m.ultHit(c, 26, { stop: 0.06, shake: 8, sfx: 'bonk', power: 0.6 });
          stars(o.x, o.y - 60, 8, 260); say(o.x, -220, 'BONK!', '#ffe27a', 40); d.sq = 1.1;
        }
        squash();
        fx.mal = t < 2.45 ? 1 : Math.max(0, 1 - (t - 2.45) / 0.1);
        if (t < 2.45) f.pose(K.malDown, 30);
        else { f.x = U.damp(f.x, o.x - dir * 420, 8, dt); f.pose(K.ears, 20); }
        if (cross(2.3)) { d.tnt = { x: o.x + dir * 40, fuse: 1 }; Au().play('fuse', 0.8); say(d.cx, -250, 'Hold this.', '#ffd45a', 26); }
        if (d.tnt) d.tnt.fuse = Math.max(0, 1 - (t - 2.3) / 0.8);
        toon(t < 2.3 ? 'hold' : t < 2.5 ? 'toss' : 'reach', d.cx + (t > 2.5 ? dir * 40 : 0), 0, 20);
        if (cross(3.1)) {
          d.tnt = null; d.soot = true;
          m.ultHit(c, 36, { stop: 0.08, shake: 16, sfx: 'boom', power: 0.9 });
          m.flash('255,240,200', 0.6); FX.ring(o.x, o.y - 50, { r0: 20, r1: 240, life: 0.4, color: '255,214,90', w: 10 });
          for (let i = 0; i < 16; i++) FX.add({ type: 'smoke', x: o.x + U.rand(-50, 50), y: o.y - U.rand(10, 120), vx: U.rand(-200, 200), vy: U.rand(-260, -40), drag: 2, life: U.rand(0.6, 1.1), size: U.rand(14, 22), size1: U.rand(30, 46), color: '60,56,58', add: false, alpha: 0.85 });
          say(o.x, -260, 'KA-BOOM!', '#ff9a4a', 44);
          d.sq = 0;
        }
        m.focus = { x: (f.x + o.x) / 2, y: -170, z: 0.82, k: 4 };
        return false;
      }
      // ---- the picture irises in on them: THE END? ----
      if (t < 4.3) {
        squash();
        o.pup.set(PO.hurt, 20);
        f.x = U.damp(f.x, o.x - dir * 420, 6, dt); f.pose(K.idle, 14);
        d.irisOn = true;
        d.iris = U.lerp(1500, 80, U.ease.inOut(U.clamp((t - 3.2) / 0.7, 0, 1)));
        if (cross(3.2)) Au().play('slide', 0.9, -1);
        d.sign = t > 3.5 ? 'THE END?' : null;
        toon(t > 3.5 ? 'sign' : 'idle', o.x + dir * 150, 0, 20);
        if (cross(3.55)) Au().play('honk', 0.6);
        m.focus = { x: o.x + dir * 60, y: -110, z: 1.0, k: 4 };
        return false;
      }
      // ---- not yet: her mallet comes through the iris ----
      if (d.done === undefined) {
        d.sign = null;
        f.x = o.x - dir * 110; f.facing = dir;
        fx.mal = 1;
        d.iris = U.lerp(80, 1600, U.ease.out(U.clamp((t - 4.3) / 0.15, 0, 1)));
        f.pose(t < 4.38 ? K.malUp : K.malDown, t < 4.38 ? 40 : 70);
        toon('laughB', o.x + dir * 150, 0, 20);
        if (cross(4.3)) { Au().play('pop', 1); say(f.x, -230, 'Not yet!', '#ffffff', 30); }
        squash();
        if (t >= 4.42) {
          d.done = t; d.irisOn = false; d.soot = false;
          if (!(o.def && o.def.boss)) o.kv = null;
          stars(o.x, o.y - 60, 16, 420); m.flash('255,255,255', 0.5);
          say(o.x, -260, 'BONK!!', '#ffe27a', 48);
          m.ultFinish(c, 90, dir * 780, -820);
        }
        m.focus = { x: o.x, y: -140, z: 0.9, k: 6 };
        return false;
      }
      // ---- they bow; he sinks back into his hole ----
      const u = t - d.done;
      fx.mal = Math.max(0, 1 - u * 6);
      f.pose(u < 0.25 ? K.malDown : K.bow, 10);
      const sink = U.clamp((u - 0.45) / 0.35, 0, 1);
      if (P2 && Q) {
        P2.set(u < 0.45 ? Q.bow : Q.plunge || Q.bow, 12);
        P2.place(d.cx, 200 * U.ease.in(sink), -dir, true); P2.update(dt);
      }
      d.hole = sink < 1 ? 1 : Math.max(0, 1 - (u - 0.8) * 5);
      if (u > 0.95) d.pup = null;
      m.focus = { x: (f.x + d.cx) / 2, y: -140, z: 0.85, k: 3 };
      return u > 1.05;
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
      dur: 0.3, cancel: 0.15, lunge: 120, trail: 'handB', trailT: [0.04, 0.16],
      keys: [[0, K.cross0], [0.09, K.cross1, U.ease.out], [0.2, K.cross1], [0.3, K.idle]],
      hits: [{ t: 0.09, life: 0.08, ox: 68, oy: -72, hw: 52, hh: 36, dmg: 13, kb: [200, -60], stun: 0.34 }],
      fx(f) { if (f.at(0.09)) Au().play('clack', 0.4); },
    },
    {
      dur: 0.46, cancel: 0.3, lunge: 150, trail: 'footF', trailT: [0.14, 0.26],
      keys: [[0, K.kick0], [0.14, K.kick0], [0.2, K.kick1, U.ease.out], [0.36, K.kick1], [0.46, K.idle]],
      hits: [{ t: 0.19, life: 0.1, ox: 86, oy: -60, hw: 60, hh: 44, dmg: 22, kb: [320, -760], launch: true, heavy: true }],
      fx(f) { if (f.at(0.19)) { Au().play('boing', 0.6); stars(f.x + f.facing * 90, f.y - 60, 3, 160); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.8, trail: 'handF', trailT: [0.06, 0.26],
    keys: [[0, K.airA], [0.12, K.airA], [0.18, K.airB, U.ease.out], [0.42, PO.fall]],
    hits: [{ t: 0.16, life: 0.12, ox: 50, oy: -20, hw: 58, hh: 48, dmg: 19, kb: [240, 160], stun: 0.4 }],
    fx(f, t) {
      const fx = f.pup.fx;
      fx.mal = t < 0.1 ? 0 : t < 0.32 ? Math.min(1, (t - 0.1) / 0.06) : Math.max(0, 1 - (t - 0.32) / 0.08);
      if (f.at(0.1)) Au().play('pop', 0.4);
      if (f.at(0.16)) Au().play('bonk', 0.6);
    },
  };

  // ---------------- CPU game plan ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dy = c.dy || 0;
    const grounded = o.onGround !== false && dy > -60;
    if (o.state === 'block' && dist < 180 && ai.ok(MALLET) && r < 0.8) { ai.press('ab', MALLET); return true; }
    if (dist < 170 && grounded && ai.ok(MALLET) && r < 0.35) { ai.press('ab', MALLET); return true; }
    if (dist > 160 && dist < 560 && grounded && ai.ok(SPRING) && r < 0.3) { ai.press('ab', SPRING); return true; }
    if (dist > 260 && ai.ok(ANVIL) && r < 0.3) { ai.press('ab', ANVIL); return true; }
    if (dist > 180 && dist < 800 && ai.ok(PIE) && r < 0.25) { ai.press('ab', PIE); return true; }
    if (dist > 160 && grounded && ai.ok(HOLE) && r < 0.2) { ai.press('ab', HOLE); return true; }
    return false;
  }

  const introKeys = [[0, K.pull], [0.35, K.malUp], [0.7, K.malDown], [1.0, K.idle], [1.3, K.cutin], [1.8, K.idle]];

  const DOODLE = {
    id: 'doodle',
    name: 'DOODLE',
    title: 'The Understudy',
    kanji: '戯',
    element: 'toon',
    elementRGB: T_RGB,
    ghostColor: 'rgb(246,240,226)',
    trailRGB: '246,240,226',
    bio: 'CARTOON drew her in the margin of every show program, and she watched every show from the edge of the page. When he went up in smoke at the end of the last one, she stepped off the page wearing his bow tie, with his pockets full of his gags. The show must go on, and she knows all his lines.',
    unlock: {
      hint: 'Beat CARTOON in a boss battle. Somebody has been waiting in the wings.',
      tease: 'Somebody in the margin of the program is waiting for her cue...',
      boss: 'owner',
      when: () => false,
    },
    style: { color: BODY, colorBack: BODY_B, glowRGB: T_RGB, width: 4.6 },
    colors: { main: '#34303a', light: '#f4efe6', dark: '#1c1b1f' },
    stats: { hp: 1200, speed: 600, jump: 1150 },
    dash: { speed: 1550, dur: 0.17, cd: 0.5, air: 1 },
    ai: { range: [60, 200], abilityRate: 0.85, retreat: 0.2, dashRate: 1.0, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { back, mid, hair, weapon, front },
    ambient(f, dt) {
      f.dmgMult = KIT;
      const fx = f.pup.fx, st = f.state;
      if (st !== 'ability' && st !== 'ult' && st !== 'attack' && st !== 'intro' && st !== 'victory' && st !== 'kill') fx.mal = Math.max(0, (fx.mal || 0) - dt * 8);
      if (st !== 'ability') fx.gpF = null;
      fx.eye = st === 'down' || st === 'ko' ? 'x' : st === 'launched' || st === 'hurt' ? 'wide' : st === 'victory' ? 'shut' : '';
      fx.mouth = st === 'launched' || st === 'hurt' ? 'o' : '';
      tickFlat(f, dt);
    },
    dashFx(f) { FX.dust(f.x, 0, 2); },
    jumpFx(f) { stars(f.x, f.y - 10, 1, 60); },
    intro(f, tmp, t) {
      const fx = f.pup.fx;
      SL.samplePose(introKeys, t, tmp);
      fx.mal = t < 0.3 ? 0 : t < 1.2 ? Math.min(1, (t - 0.3) / 0.1) : Math.max(0, 1 - (t - 1.2) / 0.15);
      if (f.at(0.3)) { Au().play('pop', 0.5); poof(f.pup.J.hF.x, f.pup.J.hF.y, 4); }
      if (f.at(0.75)) { Au().play('bonk', 0.6); stars(f.x + f.facing * 90, -20, 4, 160); FX.dust(f.x + f.facing * 90, 0, 6); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 1.2 ? (Math.floor(t * 3) % 2 ? K.victory : K.idle2) : K.bow);
      if (f.at(0.1)) Au().play('honk', 0.5);
    },
  };

  SL.Roster.push(DOODLE);
  SL.DoodleKit = { K, stars, poof, Cream, Hole, BODY, PAPER, BOW, T_RGB, STAR_RGB, OA };
})();
