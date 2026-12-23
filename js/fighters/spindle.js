/* =====================================================================
   SPINDLE — The Cut String (string)
   A wooden marionette who hung in the wings of a little theatre for
   ninety years, made to lose the same duel every night, until he cut
   his own strings. Now he carries the control bar himself, and sews his
   golden strings onto whoever he fights.

   STRINGS: his thread attacks sew strings onto the foe's hands and feet
   (up to four, gold lines from his control bar). A foe on two or more
   can't stray far from him, and with strings on them he can take over
   their body: Dance For Me jerks them through a jig, makes them punch
   themselves and drops them. While he holds them the foe is 'strung':
   their own controls do nothing.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  const GOLD = '232,184,72', GOLD_HEX = '#e8b848', GOLD_D = '#a87c22';
  const WOOD = '#8b5a33', WOOD_B = '#6d4426', JOINT = '#b98455', BAR = '#c9935c';
  const PINE = '#d8ae78', PINE_B = '#b48a52';
  const VELVET = '#9a1d33', VELVET_D = '#5e0f1c', VELVET_L = '#c23a4f';
  const ROPE = '#cfa96b', ROPE_D = '#9c7a44';
  const LIMBS = ['hF', 'fB', 'hB', 'fF'];
  const STR_LIFE = 10; // seconds a string stays sewn on
  const LEASH = 430; // a foe on 2+ strings can't get further away than this

  // ---------------- small helpers ----------------
  function mix(a, b, k) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
  }
  /** a golden thread from (x0,y0) to (x1,y1), sagging by `sag` in the middle */
  function thread(ctx, x0, y0, x1, y1, sag, a, w) {
    if (a <= 0.01) return;
    w = w || 1.7;
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + (sag || 0);
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = w + 2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    ctx.strokeStyle = GOLD_HEX; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  /** a point along that same thread */
  function threadAt(x0, y0, x1, y1, sag, u) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + (sag || 0), v = 1 - u;
    return { x: v * v * x0 + 2 * v * u * mx + u * u * x1, y: v * v * y0 + 2 * v * u * my + u * u * y1 };
  }
  /** a knot where a string is sewn on */
  function knot(ctx, x, y, r, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = GOLD_HEX; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  /** gold specks and thread ends flung off a snapping string */
  function snapBits(x0, y0, x1, y1, n) {
    for (let i = 0; i < n; i++) {
      const u = Math.random(), x = U.lerp(x0, x1, u), y = U.lerp(y0, y1, u);
      FX.add({ type: 'line', x, y, vx: U.rand(-160, 160), vy: U.rand(-220, 60), ay: 600, drag: 2, rot: Math.random() * TAU, vr: U.rand(-10, 10), len: U.rand(8, 18), size: 1.6, life: U.rand(0.3, 0.5), color: GOLD, add: false });
    }
    FX.add({ type: 'flare', x: x1, y: y1, rot: Math.random(), life: 0.22, size: 16, color: GOLD, add: false });
  }
  /** sawdust and splinters */
  function splinters(x, y, n, spd, dir) {
    for (let i = 0; i < n; i++) {
      const a = dir === undefined ? -Math.PI / 2 + U.rand(-1.6, 1.6) : (dir > 0 ? 0 : Math.PI) + U.rand(-0.7, 0.5) * dir;
      const v = U.rand(0.35, 1) * (spd || 380);
      FX.add({ type: 'rock', x: x + U.rand(-6, 6), y: y + U.rand(-6, 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: 1600, floor: 0, life: U.rand(0.4, 0.8), size: U.rand(1.4, 3), rot: Math.random() * 6, vr: U.rand(-14, 14), color: '28,27,31', fill: Math.random() < 0.5 ? BAR : PINE, add: false });
    }
  }

  // ---------------- the wooden body ----------------
  /** ball joints: a round wooden hinge at each joint */
  function ball(ctx, p, s, col) {
    ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.3 * s, 0, TAU); ctx.fill(); ctx.stroke();
  }
  const jointCol = (pup) => pup.def.jointC || JOINT;
  function backJoints(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; ball(ctx, J.eB, J.s, jointCol(pup)); ball(ctx, J.kB, J.s, jointCol(pup)); ctx.globalAlpha = 1; }
  function frontJoints(ctx, pup, J, alpha) {
    ctx.globalAlpha = alpha;
    ball(ctx, J.hip, J.s, jointCol(pup)); ball(ctx, J.kF, J.s, jointCol(pup)); ball(ctx, J.eF, J.s, jointCol(pup));
    ctx.globalAlpha = 1;
  }
  /** the marionette's hinged jaw: two slots running down to the chin */
  function jaw(ctx, pup, J, alpha) {
    const s = J.s, h = J.head, fw = J.fw, up = J.up;
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = INK; ctx.lineWidth = 1.3 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    for (const k of [3.4, 7.2]) {
      const x = h.x + fw.x * k * s, y = h.y + fw.y * k * s, d = k > 5 ? 5.6 : 8.6;
      ctx.moveTo(x - up.x * 0.8 * s, y - up.y * 0.8 * s);
      ctx.lineTo(x - up.x * d * s, y - up.y * d * s);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  /** a wooden puppet's definition, for understudies and the puppets in his theatre */
  function woodDef(color, colorB) {
    return {
      id: 'puppet', style: { color: color || PINE, colorBack: colorB || PINE_B, glowRGB: GOLD, width: 5.6, outline: 2.4 },
      colors: { main: color || PINE, light: '#ffffff', dark: INK }, poses: {}, scarf: null,
      jointC: mix(color || PINE, '#ffffff', 0.25),
      decor: { mid: backJoints, front: frontJoints, hair: jaw },
    };
  }

  // ---------------- the control bar ----------------
  /**
   * the cross he carries in his back hand: an upright, a crossbar for the hands and a short one for the feet.
   * Each string runs from its own end of the cross. pup.fx.barA rocks it while he works the strings
   */
  function barGeom(pup) {
    const J = pup.J, s = J.s, f = pup.facing || 1, r = (pup.fx.barA || 0) * f;
    const c = Math.cos(r), sn = Math.sin(r), hx = J.hB.x, hy = J.hB.y;
    const at = (lx, ly) => { lx *= f; return { x: hx + lx * c - ly * sn, y: hy + lx * sn + ly * c }; };
    return { top: at(0, -12 * s), bot: at(0, 25 * s), hF: at(19 * s, 0), hB: at(-19 * s, 0), fF: at(10 * s, 25 * s), fB: at(-10 * s, 25 * s) };
  }
  function drawBar(ctx, pup, J, alpha) {
    const G = barGeom(pup), s = J.s;
    const bars = [[G.top, G.bot, 4.2], [G.hB, G.hF, 3.8], [G.fB, G.fF, 3.2]];
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    for (const b of bars) { ctx.lineWidth = (b[2] + 2.4) * s; ctx.beginPath(); ctx.moveTo(b[0].x, b[0].y); ctx.lineTo(b[1].x, b[1].y); ctx.stroke(); }
    ctx.strokeStyle = BAR;
    for (const b of bars) { ctx.lineWidth = b[2] * s; ctx.beginPath(); ctx.moveTo(b[0].x, b[0].y); ctx.lineTo(b[1].x, b[1].y); ctx.stroke(); }
    // the cut ends of his old strings still hang from every end that holds nobody
    const held = pup.fx.held || 0;
    LIMBS.forEach(function (k, i) {
      const A = G[k];
      if (held & (1 << i)) return;
      const sw = Math.sin(pup.t * 2.2 + i * 1.7) * 3 * s, L = (11 + (i % 2) * 5) * s;
      thread(ctx, A.x, A.y, A.x + sw, A.y + L, 2 * s, alpha, 1.1 * s);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = GOLD_HEX; ctx.lineWidth = 1 * s;
      ctx.beginPath(); ctx.moveTo(A.x + sw, A.y + L); ctx.lineTo(A.x + sw - 2 * s, A.y + L + 3 * s); ctx.moveTo(A.x + sw, A.y + L); ctx.lineTo(A.x + sw + 2 * s, A.y + L + 3 * s); ctx.stroke();
    });
    // brass screw-eyes
    ctx.globalAlpha = alpha;
    for (const k of LIMBS) { const A = G[k]; ctx.fillStyle = GOLD_HEX; ctx.beginPath(); ctx.arc(A.x, A.y, 1.7 * s, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  // ---------------- drawing ----------------
  /** a cat's cradle: threads strung between eight pegs on a circle, crossing in a star */
  function drawWeb(ctx, x, y, r, rot, a, sq) {
    if (a <= 0.01 || r < 2) return;
    const N = 8, pts = [];
    for (let i = 0; i < N; i++) { const g = rot + (i * TAU) / N; pts.push([x + Math.cos(g) * r, y + Math.sin(g) * r * (sq || 1)]); }
    ctx.globalAlpha = a;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass ? GOLD_HEX : INK; ctx.lineWidth = pass ? 1.7 : 3.6;
      ctx.beginPath();
      for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 3) % N]; ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
      for (let i = 0; i <= N; i++) { const p = pts[i % N]; if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
      ctx.stroke();
    }
    ctx.fillStyle = GOLD_HEX; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    for (const p of pts) { ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  /** a threaded sewing needle pointing along ang */
  function drawNeedle(ctx, x, y, ang, s) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(15 * s, 0); ctx.lineTo(-12 * s, 2 * s); ctx.lineTo(-13 * s, 0); ctx.lineTo(-12 * s, -2 * s); ctx.closePath();
    ctx.fillStyle = '#e9e6e1'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.lineWidth = 1.1 * s;
    ctx.beginPath(); ctx.ellipse(-8.5 * s, 0, 2.4 * s, 0.9 * s, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  /** a theatre rope, twisted */
  function drawRope(ctx, x0, y0, x1, y1, a) {
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 6.4;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = ROPE; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = ROPE_D; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }
  /**
   * velvet stage curtains around the view V {x0,x1,y0,y1}: frame (0..1) slides the side drapes and the valance in,
   * shut (0..1) draws them closed across the whole stage
   */
  function drawCurtains(ctx, V, frame, shut, t) {
    if (frame <= 0.01 && shut <= 0.01) return;
    const W = V.x1 - V.x0, H = V.y1 - V.y0;
    const reach = W * (0.13 * frame + 0.39 * shut) + 2;
    const tie = 1 - shut;
    ctx.lineJoin = 'round';
    for (const s of [-1, 1]) {
      const xe = s < 0 ? V.x0 - 20 : V.x1 + 20, xi = s < 0 ? V.x0 + reach : V.x1 - reach;
      const bow = -s * reach * 0.42 * tie, ym = V.y0 + H * 0.6;
      const edge = (k) => { ctx.moveTo(U.lerp(xe, xi, k), V.y0 - 20); ctx.quadraticCurveTo(U.lerp(xe, xi + bow, k), ym, U.lerp(xe, xi, k), V.y1 + 20); };
      ctx.beginPath();
      ctx.moveTo(xe, V.y0 - 20); ctx.lineTo(xi, V.y0 - 20);
      ctx.quadraticCurveTo(xi + bow, ym, xi, V.y1 + 20);
      ctx.lineTo(xe, V.y1 + 20); ctx.closePath();
      ctx.fillStyle = VELVET; ctx.fill();
      // folds
      ctx.lineCap = 'round';
      for (let i = 1; i < 7; i++) {
        const k = i / 7;
        ctx.strokeStyle = i % 2 ? VELVET_D : VELVET_L; ctx.lineWidth = i % 2 ? Math.max(3, reach * 0.06) : Math.max(1.5, reach * 0.02);
        ctx.beginPath(); edge(k); ctx.stroke();
      }
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(xi, V.y0 - 20); ctx.quadraticCurveTo(xi + bow, ym, xi, V.y1 + 20); ctx.stroke();
      // a gold tie-back while they're open
      if (tie > 0.6 && frame > 0.3) {
        const tx = U.lerp(xe, xi + bow * 0.5, 0.86), ty = ym - 6;
        ctx.globalAlpha = Math.min(1, (tie - 0.6) / 0.3);
        ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(xe, ty); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.strokeStyle = GOLD_HEX; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(xe, ty); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.fillStyle = GOLD_HEX; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(tx - 6, ty); ctx.lineTo(tx + 6, ty); ctx.lineTo(tx + 9, ty + 26); ctx.lineTo(tx - 9, ty + 26); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    // the valance across the top, with a gold fringe
    const vh = H * 0.1 * Math.max(frame, shut), n = 9, sw = (W + 40) / n;
    if (vh > 1) {
      ctx.beginPath();
      ctx.moveTo(V.x0 - 20, V.y0 - 20); ctx.lineTo(V.x1 + 20, V.y0 - 20); ctx.lineTo(V.x1 + 20, V.y0 + vh * 0.7);
      for (let i = n - 1; i >= 0; i--) { const x0 = V.x0 - 20 + i * sw; ctx.quadraticCurveTo(x0 + sw / 2, V.y0 + vh * 1.35, x0, V.y0 + vh * 0.7); }
      ctx.closePath();
      ctx.fillStyle = VELVET; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = GOLD_HEX; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < n; i++) { const x0 = V.x0 - 20 + i * sw; ctx.moveTo(x0 + 6, V.y0 + vh * 0.62); ctx.quadraticCurveTo(x0 + sw / 2, V.y0 + vh * 1.2, x0 + sw - 6, V.y0 + vh * 0.62); }
      ctx.stroke();
    }
  }
  /** a stage spotlight falling from the top of the view onto x */
  function drawSpot(ctx, V, x, a, w) {
    if (a <= 0.01) return;
    w = w || 1;
    const top = V.y0 - 20, sx = x + (V.x1 - V.x0) * 0.08;
    ctx.fillStyle = 'rgba(255,243,214,' + 0.17 * a + ')';
    ctx.beginPath(); ctx.moveTo(sx - 26, top); ctx.lineTo(sx + 26, top); ctx.lineTo(x + 150 * w, 4); ctx.lineTo(x - 150 * w, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,243,214,' + 0.32 * a + ')';
    ctx.beginPath(); ctx.ellipse(x, 2, 155 * w, 20, 0, 0, TAU); ctx.fill();
  }

  // ---------------- the strings ----------------
  /** the strings he has sewn onto the foe: drawn from his control bar to their limbs */
  class Strings {
    constructor(f) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.owner = f; this.list = []; this.dead = false; this.taut = 0; this.hold = 0; this.jerk = 0; this.tw = 0; this.t = 0; }
    get n() { return this.list.length; }
    /** sew k more strings on (and freshen the ones already there). Returns how many went on */
    add(k, quiet) {
      const f = this.f, o = f.opp;
      if (!o || o.hp <= 0 || o.state === 'ko') return 0;
      for (const s of this.list) s.t = 0;
      let added = 0;
      for (const limb of LIMBS) {
        if (added >= k) break;
        if (this.list.some((s) => s.limb === limb)) continue;
        this.list.push({ limb, t: 0, a: 0 });
        added++;
        const J = o.pup.J[limb];
        FX.add({ type: 'flare', x: J.x, y: J.y, rot: Math.random(), life: 0.26, size: 18, color: GOLD, add: false });
      }
      if (added && !quiet) {
        const n = this.list.length;
        FX.text(o.x, o.y - 150, n >= 4 ? 'FULLY STRUNG!' : 'STRUNG ×' + n, GOLD_HEX, n >= 4 ? 34 : 28);
        Au().play('pluck', 0.8 + n * 0.12);
      }
      return added;
    }
    /** every string tears at once */
    snap(loud) {
      const f = this.f, o = f.opp;
      if (!this.list.length) return;
      if (loud !== false && o) {
        const G = barGeom(f.pup);
        for (const s of this.list) { const T = o.pup.J[s.limb], A = G[s.limb]; snapBits(A.x, A.y, T.x, T.y, 5); }
        Au().play('snap', 1);
      }
      this.list.length = 0;
      this.taut = 0;
    }
    clear() { this.list.length = 0; this.taut = 0; }
    update(dt, m) {
      const f = this.f, o = f.opp;
      this.t += dt;
      // knocked flying (or the fight's over): his grip goes and the strings tear
      if (this.list.length) {
        const lost = f.state === 'launched' || f.state === 'down' || f.state === 'ko' || f.state === 'ultVictim' || f.hp <= 0;
        if (lost) this.snap();
        else if (!o || o.hp <= 0 || o.state === 'ko' || m.phase !== 'fight' || f.state === 'ult') this.clear();
      }
      this.hold -= dt;
      this.taut = U.damp(this.taut, this.hold > 0 ? 1 : 0, 12, dt);
      this.jerk = Math.max(0, this.jerk - dt * 4);
      let mask = 0;
      for (let i = this.list.length - 1; i >= 0; i--) {
        const s = this.list[i];
        s.t += dt;
        s.a = Math.min(1, s.a + dt * 9);
        if (s.t > STR_LIFE && this.hold <= 0) { this.list.splice(i, 1); continue; }
        mask |= 1 << LIMBS.indexOf(s.limb);
      }
      f.pup.fx.held = mask;
      // the leash: on two or more strings they can't get away from him
      if (this.list.length >= 2 && o && o.isFree() && m.phase === 'fight') {
        const dx = o.x - f.x;
        if (Math.abs(dx) > LEASH && U.sign(o.vx) === U.sign(dx)) {
          o.vx *= Math.max(0, 1 - dt * 10);
          o.x -= U.sign(dx) * 90 * dt;
          this.tw -= dt;
          if (this.tw <= 0) { this.tw = 0.6; this.jerk = 1; Au().play('pluck', 0.5); }
        }
      }
    }
    draw(ctx) {
      const f = this.f, o = f.opp;
      if (!o || !this.list.length || f.state === 'ult') return;
      const G = barGeom(f.pup);
      const tight = Math.max(this.taut, this.jerk);
      for (const s of this.list) {
        const A = G[s.limb], T = o.pup.J[s.limb];
        const fade = s.t > STR_LIFE - 0.8 && this.hold <= 0 ? Math.max(0, (STR_LIFE - s.t) / 0.8) : 1;
        const d = Math.hypot(T.x - A.x, T.y - A.y), sag = (1 - tight) * Math.min(70, d * 0.14);
        // when it's first sewn on, the thread flies out to the limb
        const E = threadAt(A.x, A.y, T.x, T.y, sag, s.a);
        thread(ctx, A.x, A.y, E.x, E.y, sag * s.a, fade, 1.7);
        if (s.a >= 1) knot(ctx, T.x, T.y, 3.2, fade);
        // glints racing down a taut string
        if (tight > 0.5) {
          for (let i = 0; i < 2; i++) {
            const u = (this.t * 1.6 + i * 0.5 + LIMBS.indexOf(s.limb) * 0.21) % 1, p = threadAt(A.x, A.y, T.x, T.y, sag, u);
            ctx.globalAlpha = fade * tight; ctx.fillStyle = '#fffbe8';
            ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, TAU); ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }
    }
  }
  const stringsOf = (f) => (f.strings && !f.strings.dead ? f.strings : (f.strings = f.m.addEnt(new Strings(f))));
  const nStr = (f) => (f.strings && !f.strings.dead ? f.strings.n : 0);

  // ---------------- taking hold of the foe ----------------
  function grab(o, dir) {
    o.interrupt();
    o.setState('strung', true);
    o.vx = o.vy = 0;
    o.onGround = false;
    o.facing = -dir;
  }
  function letGo(f, o) {
    const S = f.strings;
    if (S && !S.dead) S.hold = 0;
    if (o && o.state === 'strung') { o.grav = 1; o.toFree(); o.inv = Math.max(o.inv, 0.2); }
  }
  /** a blow the strings make the foe's own body land on themselves (goes through anything; keeps them strung) */
  function pupHit(f, o, dmg, opt) {
    opt = opt || {};
    const c = o.center();
    const h = { dmg, kb: opt.kb || [0, 0], stun: opt.stun || 0.6, unblockable: true, force: true, heavy: !!opt.heavy, element: opt.element || 'string', clash: false, x: o.x };
    const res = o.takeHit(h, f, opt.px === undefined ? c.x : opt.px, opt.py === undefined ? c.y : opt.py);
    if (res === 'hit' && opt.keep !== false && o.hp > 0) { o.setState('strung', true); o.vx = o.vy = 0; }
    return res;
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.14, 0.14, 1.25, 1.1, 1.35, 1.5, 0.4, -0.5, -0.3, -0.3),
    portrait: P(0.05, 0.12, 0.9, 1.5, 1.45, 1.4, 0.12, -0.05, -0.12, -0.05),
    cutin: P(-0.08, -0.2, 2.0, 0.6, 2.75, 0.3, 0.3, -0.2, -0.25, -0.1),
    work: P(0.0, -0.2, 1.9, 0.9, 2.7, 0.3, 0.3, -0.3, -0.25, -0.2),
    workL: P(0.08, -0.05, 1.3, 1.4, 2.45, 0.6, 0.35, -0.4, -0.3, -0.2),
    workR: P(-0.06, -0.3, 2.35, 0.5, 2.95, 0.1, 0.25, -0.25, -0.25, -0.2),
    flickA: P(-0.12, 0.0, 2.3, 1.7, 1.3, 1.5, 0.4, -0.45, -0.35, -0.25),
    flickB: P(0.35, -0.08, 1.55, 0.05, 1.2, 1.4, 0.65, -0.6, -0.45, -0.3),
    clubA: P(-0.22, 0.0, 1.0, 1.3, 2.95, 0.4, 0.4, -0.4, -0.35, -0.2),
    clubB: P(0.5, 0.15, 0.6, 1.2, 1.15, 0.2, 0.75, -0.7, -0.5, -0.3),
    jerkA: P(0.1, 0.3, 1.1, 1.0, 1.4, 1.4, 1.75, -2.3, -0.25, -0.2),
    jerkB: P(-0.35, 0.35, 1.4, 0.6, 1.5, 1.2, 2.6, -0.05, -0.2, -0.15),
    yankA: P(0.35, 0.2, 1.2, 1.4, 1.1, 1.5, 0.65, -0.9, -0.45, -0.45),
    yankB: P(-0.25, -0.35, 2.85, 0.2, 2.7, 0.3, 0.3, -0.2, -0.35, -0.15),
    dropA: P(0.3, 0.3, 2.3, 0.6, 2.0, 0.6, 1.8, -2.4, 1.2, -2.2),
    dropB: P(0.45, 0.35, 2.6, 0.3, 2.4, 0.3, 0.9, -1.9, 0.6, -1.9),
    throwA: P(-0.15, -0.05, 2.75, 1.2, 1.3, 1.5, 0.45, -0.5, -0.35, -0.25),
    throwB: P(0.4, 0.05, 1.5, 0.05, 1.2, 1.4, 0.7, -0.7, -0.5, -0.3),
    weave: P(0.1, 0.3, 1.45, 1.15, 1.3, 1.3, 0.4, -0.5, -0.35, -0.25),
    cast: P(0.45, -0.05, 1.62, 0.05, 1.5, 0.1, 0.7, -0.75, -0.5, -0.3),
    hang: P(0.0, -0.1, 2.95, 0.05, 2.85, 0.1, 0.9, -0.5, 0.45, -0.8),
    swingKick: P(-0.3, -0.1, 2.95, 0.05, 2.85, 0.1, 1.8, -0.05, 1.35, -0.3),
    shelf: P(0.02, 0.8, 0.35, 0.15, 0.25, 0.15, 0.06, -0.08, -0.06, -0.08, 0, 0, -10),
    heel: P(-0.15, -0.2, 2.5, 0.4, 2.2, 0.5, 2.6, -0.05, -0.2, -0.4),
    heelB: P(0.45, 0.2, 1.0, 0.8, 0.7, 0.9, 1.0, -0.1, 0.2, -1.4),
    bow: P(1.1, 0.45, 0.55, 1.7, -1.1, 0.25, 0.12, -0.05, -0.15, -0.05),
    limp: P(0.05, 0.85, 0.2, 0.1, 0.12, 0.1, 0.12, -0.3, -0.06, -0.25, 0, 0, -14),
    land: P(0.5, 0.2, 1.0, 1.0, 1.3, 1.3, 1.25, -1.9, -0.35, -1.4),
  };
  K.victory = K.bow;
  /** what the strings make the foe's body do */
  const FOE = {
    JIG: [
      P(-0.1, 0.5, 2.8, 0.2, -0.4, 0.2, 0.2, -0.3, -1.0, -1.5),
      P(0.15, -0.3, 0.1, 0.3, 2.7, 0.2, 1.7, -1.9, -0.1, -0.1),
      P(0.0, 0.6, 2.6, 0.6, 2.5, 0.6, 0.7, -0.2, -0.7, -0.2),
      P(0.35, 0.75, 0.3, 0.1, 0.1, 0.1, 1.0, -1.7, 0.5, -1.5),
    ],
    SELFA: P(-0.3, -0.1, -0.7, 1.5, 0.3, 0.6, 0.25, -0.25, -0.2, -0.2),
    SELFB: P(-0.45, -0.7, 2.3, 2.6, 0.3, 0.4, 0.3, -0.35, -0.2, -0.3),
    DANGLE: P(0.05, 0.75, 0.3, 0.2, 0.2, 0.2, 0.12, -0.25, 0.02, -0.35),
    HOIST: P(0.0, 0.6, 2.9, 0.15, 2.8, 0.15, 0.15, -0.3, -0.05, -0.4),
    BOW: P(1.2, 0.6, 0.2, 0.2, 0.1, 0.2, 0.1, -0.1, -0.1, -0.1),
  };

  // ---------------- effects & entities ----------------
  /** a thread flicked out of his fingers like a whip: it unrolls, cracks at the tip, and is gone */
  class Lash {
    constructor(f, len, ang, life, hand) { this.kind = 'fx'; this.layer = 'front'; this.f = f; this.len = len; this.ang = ang; this.life = life || 0.2; this.hand = hand || 'hF'; this.t = 0; this.dead = false; }
    tip() {
      const f = this.f, h = f.pup.J[this.hand], u = U.ease.out(Math.min(1, this.t / (this.life * 0.45)));
      const a = f.facing > 0 ? this.ang : Math.PI - this.ang;
      return { h, u, a, x: h.x + Math.cos(a) * this.len * u, y: h.y + Math.sin(a) * this.len * u };
    }
    update(dt) {
      this.t += dt;
      if (!this.cracked && this.t >= this.life * 0.45) {
        this.cracked = true;
        const T = this.tip();
        FX.add({ type: 'flare', x: T.x, y: T.y, rot: Math.random(), life: 0.18, size: 16, color: GOLD, add: false });
        FX.add({ type: 'crescent', x: T.x, y: T.y, rot: T.a, size: 6, size1: 26, len: 7, vr: 0.9, life: 0.16, color: GOLD, add: false });
      }
      if (this.t > this.life) this.dead = true;
    }
    draw(ctx) {
      const T = this.tip(), h = T.h, k = this.t / this.life;
      const dx = Math.cos(T.a), dy = Math.sin(T.a), nx = -dy, ny = dx, L = this.len * T.u, w = (1 - T.u) * 20 * this.f.facing;
      const a = 1 - Math.max(0, k - 0.55) / 0.45;
      ctx.globalAlpha = a;
      ctx.lineCap = 'round';
      for (const pass of [0, 1]) {
        ctx.strokeStyle = pass ? GOLD_HEX : INK; ctx.lineWidth = pass ? 2 : 4.2;
        ctx.beginPath();
        ctx.moveTo(h.x, h.y);
        ctx.bezierCurveTo(h.x + dx * L * 0.35 + nx * w, h.y + dy * L * 0.35 + ny * w, h.x + dx * L * 0.7 - nx * w, h.y + dy * L * 0.7 - ny * w, T.x, T.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  /**
   * a wooden body coming apart: every limb a plank with a ball joint at each end, tumbling and clattering
   * to the floor. J: the joints of the body to break (a puppet's J), col/colB: wood colours
   */
  class Planks {
    constructor(J, dir, col, colB, power, life) {
      this.kind = 'fx'; this.layer = 'front'; this.t = 0; this.dead = false; this.life = life || 1.6;
      this.col = col || PINE; this.joint = mix(this.col, '#ffffff', 0.25); this.s = J.s; this.clacks = 0;
      const p = power || 1, segs = [['neck', 'hip', col], ['sh', 'eF', col], ['eF', 'hF', col], ['sh', 'eB', colB], ['eB', 'hB', colB], ['hip', 'kF', col], ['kF', 'fF', col], ['hip', 'kB', colB], ['kB', 'fB', colB]];
      this.parts = segs.map(([a, b, c]) => {
        const A = J[a], B = J[b];
        return { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, L: Math.hypot(B.x - A.x, B.y - A.y), r: Math.atan2(B.y - A.y, B.x - A.x), vx: (dir * U.rand(40, 260) + U.rand(-140, 140)) * p, vy: -U.rand(150, 520) * p, vr: U.rand(-12, 12), c: c || PINE };
      });
      this.parts.push({ head: true, x: J.head.x, y: J.head.y, R: 10.5 * J.s, r: 0, vx: (dir * U.rand(60, 220) + U.rand(-80, 80)) * p, vy: -U.rand(300, 600) * p, vr: U.rand(-8, 8), c: col || PINE });
    }
    update(dt) {
      this.t += dt;
      for (const p of this.parts) {
        p.vy += 2300 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        const low = p.head ? p.R : (Math.abs(Math.sin(p.r)) * p.L) / 2 + 3 * this.s;
        if (p.y > -low) {
          p.y = -low;
          if (p.vy > 220) {
            p.vy *= -0.3; p.vx *= 0.6; p.vr *= 0.5;
            if (this.clacks < 6 && Math.random() < 0.6) { this.clacks++; Au().play('clack', 0.5); }
          } else { p.vy = 0; p.vx = U.damp(p.vx, 0, 6, dt); p.vr = U.damp(p.vr, 0, 6, dt); }
        }
      }
      if (this.t > this.life) this.dead = true;
    }
    draw(ctx) {
      const a = this.t > this.life - 0.5 ? Math.max(0, (this.life - this.t) / 0.5) : 1, s = this.s;
      if (a <= 0) return;
      ctx.globalAlpha = a;
      ctx.lineCap = 'round';
      for (const p of this.parts) {
        if (p.head) {
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p.x, p.y, p.R + 1.3 * s, 0, TAU); ctx.fill();
          ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.R, 0, TAU); ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s;
          ctx.beginPath(); ctx.moveTo(p.x + Math.cos(p.r) * 4 * s, p.y + Math.sin(p.r) * 4 * s); ctx.lineTo(p.x + Math.cos(p.r + 0.5) * 9 * s, p.y + Math.sin(p.r + 0.5) * 9 * s); ctx.stroke();
          continue;
        }
        const ux = Math.cos(p.r) * p.L / 2, uy = Math.sin(p.r) * p.L / 2;
        ctx.strokeStyle = INK; ctx.lineWidth = 8.2 * s;
        ctx.beginPath(); ctx.moveTo(p.x - ux, p.y - uy); ctx.lineTo(p.x + ux, p.y + uy); ctx.stroke();
        ctx.strokeStyle = p.c; ctx.lineWidth = 5.6 * s;
        ctx.beginPath(); ctx.moveTo(p.x - ux, p.y - uy); ctx.lineTo(p.x + ux, p.y + uy); ctx.stroke();
        ball(ctx, { x: p.x - ux, y: p.y - uy }, s, this.joint);
        ball(ctx, { x: p.x + ux, y: p.y + uy }, s, this.joint);
      }
      ctx.globalAlpha = 1;
    }
  }
  /** the rope he swings on: it drops out of the rafters, he rides it, and it swings away empty */
  class Rope {
    constructor(f, ax, ay, L) { this.kind = 'fx'; this.layer = 'back'; this.f = f; this.ax = ax; this.ay = ay; this.L = L; this.t = 0; this.dead = false; this.held = true; this.a = 1; this.th = 0; this.w = 0; }
    update(dt) {
      this.t += dt;
      if (!this.held) {
        if (this.relT === undefined) { this.relT = this.t; const J = this.f.pup.J; this.th = Math.atan2(J.hF.x - this.ax, J.hF.y - this.ay); this.w = 0; }
        this.w += -this.th * 18 * dt; this.w *= 1 - dt * 1.5; this.th += this.w * dt;
        this.L = Math.max(80, this.L - dt * 700);
        this.a -= dt * 1.6;
        if (this.a <= 0) this.dead = true;
      }
    }
    draw(ctx) {
      let ex, ey;
      if (this.held) {
        const J = this.f.pup.J, drop = Math.min(1, this.t / 0.2);
        ex = U.lerp(this.ax, J.hF.x, drop > 0.99 ? 1 : 0); ey = drop > 0.99 ? J.hF.y : U.lerp(this.ay - 300, this.ay + this.L * 0.82, drop);
        if (drop < 0.99) ex = this.ax;
      } else { ex = this.ax + Math.sin(this.th) * this.L; ey = this.ay + Math.cos(this.th) * this.L; }
      drawRope(ctx, this.ax, this.ay - 1600, this.ax, this.ay, this.a);
      drawRope(ctx, this.ax, this.ay, ex, ey, this.a);
    }
  }
  /** the net of a cat's cradle wrapped round a snared foe */
  class Snare {
    constructor(o, dur) { this.kind = 'fx'; this.layer = 'front'; this.o = o; this.dur = dur; this.t = 0; this.dead = false; }
    update(dt) { this.t += dt; if (this.t > this.dur + 0.2 || this.o.state === 'ko') this.dead = true; }
    draw(ctx) {
      const o = this.o, k = this.t / this.dur, a = k > 1 ? Math.max(0, 1 - (this.t - this.dur) / 0.2) : 1;
      drawWeb(ctx, o.x, o.y - 62, 54 * (1 - 0.15 * Math.min(1, this.t * 6)), this.t * 0.6, a, 1.25);
    }
  }
  /** the ultimate's stage: velvet curtains closing in round the view, strings hanging out of the dark */
  class Stage {
    constructor(m, c, d) { this.kind = 'fx'; this.layer = 'front'; this.m = m; this.c = c; this.d = d; this.t = 0; this.dead = false; }
    update(dt, m) {
      this.t += dt;
      const d = this.d;
      if (m.cine !== this.c) {
        // the ult is over: the curtains open again and draw back
        d.shut = U.damp(d.shut, 0, 5, dt);
        if (d.shut < 0.3) d.frame = U.damp(d.frame, 0, 4, dt);
        if (d.frame < 0.02 && d.shut < 0.02) this.dead = true;
      }
    }
    draw(ctx, m) {
      const d = this.d, c = this.c, o = c.o, V = m.cam.view();
      if (m.cine === c && o.pup) {
        const J = o.pup.J;
        d.str.forEach(function (s, i) {
          if (s.a <= 0) return;
          const T = s.limb === 'head' ? { x: J.head.x, y: J.head.y - 10 * J.s } : J[s.limb];
          const top = V.y0 - 40, x0 = T.x + (i - 2) * 22, y = U.lerp(top, T.y, s.a);
          thread(ctx, x0, top, U.lerp(x0, T.x, s.a), y, 0, s.cut ? Math.max(0, 1 - s.cut) : 1, 1.8);
          if (s.a >= 1 && !s.cut) knot(ctx, T.x, T.y, 3.2, 1);
        });
      }
      drawCurtains(ctx, V, d.frame, d.shut, this.t);
    }
  }
  /** the ultimate's spotlight (drawn behind the fighters, over the darkened stage) */
  class Spot {
    constructor(m, c, d) { this.kind = 'fx'; this.layer = 'back'; this.c = c; this.d = d; this.dead = false; }
    update(dt, m) { if (m.cine !== this.c) { this.d.light = U.damp(this.d.light, 0, 6, dt); if (this.d.light < 0.02) this.dead = true; } }
    draw(ctx, m) { drawSpot(ctx, m.cam.view(), this.d.sx === undefined ? this.c.o.x : this.d.sx, this.d.light, 1); }
  }

  // ---------------- element ----------------
  SL.Elements.string = {
    rgb: GOLD, card: 'mote', sfx: 'hit',
    hit(x, y, p) {
      for (let i = 0; i < 3 + p * 2; i++) FX.add({ type: 'line', x, y, vx: U.rand(-200, 200), vy: U.rand(-240, 80), ay: 500, drag: 2, rot: Math.random() * TAU, vr: U.rand(-10, 10), len: U.rand(10, 20), size: 1.6, life: U.rand(0.25, 0.45), color: GOLD, add: false });
      if (Math.random() < 0.6) splinters(x, y, 2 + Math.round(p * 2), 300);
    },
    jump(x, y) { splinters(x, y, 4, 200); },
    mote(x, y, vx, vy) { FX.add({ type: 'mote', x, y, vx, vy, life: 0.45, size: 3.5, rot: Math.random() * 6, vr: 8, color: GOLD, add: false }); },
  };
  // what a swing throws off: loose gold fibres, a glint, the odd splinter
  if (SL.AtkFX) {
    SL.AtkFX.SHED.string = function (x, y, vx, vy) {
      if (Math.random() < 0.55) FX.add({ type: 'line', x, y, vx: vx * 0.1, vy: vy * 0.1, drag: 3, rot: Math.atan2(vy, vx) + Math.PI + U.rand(-0.6, 0.6), vr: U.rand(-6, 6), len: U.rand(10, 22), size: 1.5, life: 0.2, color: GOLD, add: false });
      if (Math.random() < 0.2) FX.add({ type: 'rock', x, y, vx: vx * 0.2 + U.rand(-60, 60), vy: vy * 0.2 - U.rand(40, 140), ay: 1500, floor: 0, life: 0.45, size: U.rand(1.4, 2.4), rot: Math.random() * 6, vr: U.rand(-14, 14), color: '28,27,31', fill: BAR, add: false });
      if (Math.random() < 0.14) FX.add({ type: 'flare', x, y, rot: Math.random(), life: 0.2, size: 11, color: GOLD, add: false });
    };
  }

  // ---------------- icons ----------------
  const ICONS = {
    needle(ctx, s) {
      ctx.save(); ctx.rotate(-0.75);
      ctx.beginPath(); ctx.moveTo(0.46 * s, 0); ctx.lineTo(-0.36 * s, 0.07 * s); ctx.lineTo(-0.36 * s, -0.07 * s); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.lineWidth = 0.05 * s;
      ctx.beginPath(); ctx.moveTo(-0.24 * s, 0.24 * s); ctx.bezierCurveTo(-0.05 * s, 0.5 * s, 0.25 * s, 0.05 * s, 0.4 * s, 0.4 * s); ctx.stroke();
    },
    rope(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      ctx.beginPath(); ctx.moveTo(-0.15 * s, -0.46 * s); ctx.lineTo(0.16 * s, 0.14 * s); ctx.stroke();
      ctx.beginPath(); ctx.arc(0.2 * s, 0.24 * s, 0.12 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.05 * s;
      ctx.beginPath(); ctx.arc(-0.15 * s, -0.46 * s, 0.84 * s, 0.75, 2.05); ctx.stroke();
    },
    dance(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.moveTo(-0.36 * s, -0.42 * s); ctx.lineTo(0.36 * s, -0.42 * s); ctx.stroke();
      ctx.lineWidth = 0.035 * s;
      ctx.beginPath(); ctx.moveTo(-0.3 * s, -0.42 * s); ctx.lineTo(-0.26 * s, -0.02 * s); ctx.moveTo(0.3 * s, -0.42 * s); ctx.lineTo(0.28 * s, -0.12 * s); ctx.moveTo(0, -0.42 * s); ctx.lineTo(0, -0.22 * s); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -0.14 * s, 0.08 * s, 0, TAU); ctx.fill();
      ctx.lineWidth = 0.07 * s;
      ctx.beginPath(); ctx.moveTo(0, -0.06 * s); ctx.lineTo(0, 0.18 * s); ctx.moveTo(-0.26 * s, -0.02 * s); ctx.lineTo(0, 0.02 * s); ctx.lineTo(0.28 * s, -0.12 * s); ctx.moveTo(-0.2 * s, 0.42 * s); ctx.lineTo(0, 0.18 * s); ctx.lineTo(0.14 * s, 0.32 * s); ctx.lineTo(0.3 * s, 0.26 * s); ctx.stroke();
    },
    understudy(ctx, s) {
      ctx.lineWidth = 0.08 * s;
      for (const k of [-1, 1]) {
        const o = k * 0.06 * s;
        ctx.beginPath(); ctx.arc(o, -0.28 * s, 0.13 * s, k < 0 ? Math.PI / 2 : -Math.PI / 2, k < 0 ? Math.PI * 1.5 : Math.PI / 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(o, -0.12 * s); ctx.lineTo(o, 0.14 * s); ctx.lineTo(o + k * 0.18 * s, 0.42 * s); ctx.moveTo(o, -0.04 * s); ctx.lineTo(o + k * 0.28 * s, 0.1 * s); ctx.stroke();
      }
    },
    cradle(ctx, s) {
      ctx.lineWidth = 0.05 * s;
      const N = 8, r = 0.38 * s, pts = [];
      for (let i = 0; i < N; i++) { const g = (i * TAU) / N; pts.push([Math.cos(g) * r, Math.sin(g) * r]); }
      ctx.beginPath();
      for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 3) % N]; ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
      ctx.stroke();
    },
    curtain(ctx, s) {
      ctx.beginPath(); ctx.moveTo(-0.46 * s, -0.42 * s); ctx.lineTo(-0.04 * s, -0.42 * s); ctx.quadraticCurveTo(-0.3 * s, 0, -0.06 * s, 0.42 * s); ctx.lineTo(-0.46 * s, 0.42 * s); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0.46 * s, -0.42 * s); ctx.lineTo(0.04 * s, -0.42 * s); ctx.quadraticCurveTo(0.3 * s, 0, 0.06 * s, 0.42 * s); ctx.lineTo(0.46 * s, 0.42 * s); ctx.closePath(); ctx.fill();
    },
  };

  // ---------------- abilities ----------------
  const FLY_L = 700, FLY_TH = 0.42, HANG = 126; // rope length, swing angle, and how far his feet hang below his hands
  const abilities = [
    {
      id: 'needle', name: 'Needlework', cd: 2.6,
      desc: 'Flicks two threaded needles at the foe, one after the other. Each one that hits sews a STRING onto them.',
      icon: ICONS.needle,
      ai: { range: [140, 820], w: 1.2, cond: (f, o, d, dy) => Math.abs(dy) < 160 },
      start(f) { f.vx = 0; },
      update(f, t, dt, m) {
        f.face();
        f.keys([[0, K.throwA], [0.1, K.throwB, U.ease.out], [0.2, K.throwA], [0.28, K.throwB, U.ease.out], [0.46, K.idle]], t, 40);
        if (f.at(0.1) || f.at(0.28)) {
          const J = f.pup.J, o = f.opp, dir = f.facing;
          const tx = o.x, ty = o.y - 64 + (f.at(0.1) ? -12 : 14);
          const a = Math.atan2(U.clamp(ty - J.hF.y, -260, 260), Math.abs(tx - J.hF.x)) ;
          const vx = Math.cos(a) * 1250 * dir, vy = Math.sin(a) * 1250;
          f.proj({
            x: J.hF.x, y: J.hF.y, vx, vy, r: 17, life: 1.0, dmg: 12, kb: [150, -60], stun: 0.32, element: 'string', groundDie: true,
            onHit(p, tg, res) { if (res === 'hit') stringsOf(f).add(1); },
            // the thread steers it a little, toward the foe's chest
            onUpdate(p, pdt) {
              const tg = f.opp; if (!tg || p.t > 0.6) return;
              const want = Math.atan2(tg.y - 64 - p.y, tg.x - p.x), cur = Math.atan2(p.vy, p.vx), sp = Math.hypot(p.vx, p.vy);
              const na = cur + U.clamp(U.wrapAngle(want - cur), -3.2 * pdt, 3.2 * pdt);
              p.vx = Math.cos(na) * sp; p.vy = Math.sin(na) * sp;
            },
            onDie(p, mm, why) { if (why !== 'hit') splinters(p.x, p.y, 2, 160); },
            render(ctx, p) {
              const H = f.pup.J.hF, k = Math.min(1, p.t / p.life);
              // the thread paying out behind it, back to his fingers
              thread(ctx, H.x, H.y, p.x - Math.cos(a) * 12 * dir, p.y - Math.sin(a) * 12, 18 * (1 - k), 1 - k * 0.4, 1.4);
              drawNeedle(ctx, p.x, p.y, Math.atan2(p.vy, p.vx), 1.15);
            },
          });
          Au().play('knife', 0.7); Au().play('pluck', 0.4);
        }
        return t >= 0.46;
      },
    },
    {
      id: 'fly', name: 'Fly System', cd: 6.5,
      desc: 'Swings down from the rafters on a rope like a pendulum and kicks through the foe at the bottom of the swing, sewing on a STRING.',
      icon: ICONS.rope,
      ai: { range: [110, 470], w: 1.1, cond: (f, o) => o.y > -170 },
      start(f, m) {
        const d = f.d, dir = f.facing, sx = FLY_L * Math.sin(FLY_TH);
        d.dir = dir;
        d.ax = U.clamp(f.x + dir * sx, 70 + sx, m.arena.width - 70 - sx);
        d.ay = -(14 + HANG) - FLY_L;
        d.rope = m.addEnt(new Rope(f, d.ax, d.ay, FLY_L));
        f.vx = 0;
        Au().play('whoosh', 0.7); Au().play('creak', 0.8);
      },
      update(f, t, dt, m) {
        const d = f.d, T0 = 0.2, T1 = 0.32, T2 = T1 + 0.62;
        const hand = (a) => ({ x: d.ax + FLY_L * Math.sin(a), y: d.ay + FLY_L * Math.cos(a) });
        const a0 = -d.dir * FLY_TH;
        if (t < T0) { f.pose(K.yankA, 20); return false; }
        f.grav = 0; f.onGround = false; f.vx = f.vy = 0; f.passThrough = true;
        if (t < T1) {
          // hop up and catch it
          if (!d.hop) { d.hop = true; d.x0 = f.x; d.y0 = f.y; Au().play('jump', 0.8); FX.dust(f.x, f.y, 4); }
          const u = (t - T0) / (T1 - T0), H = hand(a0);
          f.x = U.lerp(d.x0, H.x, u); f.y = U.lerp(d.y0, H.y + HANG, u) - Math.sin(u * Math.PI) * 30;
          f.pose(K.hang, 30);
          return false;
        }
        if (t < T2) {
          const u = (t - T1) / (T2 - T1), a = a0 * Math.cos(Math.PI * u), H = hand(a);
          f.x = H.x; f.y = H.y + HANG;
          f.facing = d.dir;
          const low = u > 0.28 && u < 0.72;
          f.pose(low ? K.swingKick : K.hang, 26);
          f.pup.trailOn = low ? 'feet' : null;
          if (!d.hb && u >= 0.34) {
            d.hb = true;
            f.hitbox({ ox: 34, oy: -40, hw: 58, hh: 50, life: 0.2, dmg: 24, kb: [520, -640], launch: true, heavy: true, stun: 0.5, clash: false, onHit(tg, res) { if (res === 'hit') stringsOf(f).add(1); } });
            Au().play('whoosh', 1.2);
          }
          if (low && Math.random() < dt * 30) FX.add({ type: 'streak', x: f.x - d.dir * U.rand(20, 60), y: f.y - U.rand(20, 110), vx: -d.dir * 600, vy: 0, drag: 5, life: 0.16, size: 1.6, len: U.rand(30, 60), color: '255,255,255', add: false });
          return false;
        }
        // let go on the far side
        if (!d.off) {
          d.off = true;
          d.rope.held = false;
          f.vx = d.dir * 380; f.vy = -420; f.grav = 1; f.passThrough = false; f.pup.trailOn = null;
          Au().play('creak', 0.6);
        }
        f.pose(PO.jump, 12);
        return true;
      },
      cancel(f) { f.grav = 1; if (f.d.rope) f.d.rope.held = false; },
    },
    {
      id: 'dance', name: 'Dance For Me', cd: 9,
      desc: 'Pulls every string at once: the foe jigs, punches themselves, then is hoisted and dropped. More strings, longer dance. Needs strings on the foe.',
      icon: ICONS.dance,
      ai: { range: [0, 820], w: 2.2, cond: (f) => nStr(f) >= 2 },
      start(f) {
        const d = f.d, S = stringsOf(f);
        f.vx = 0;
        d.n = S.n;
        if (!d.n) { d.fizzle = true; f.cds[f.abI] = 1.5; return; }
        if (f.opp.noStag) { d.tug = true; return; }   // (somebody who can't be danced: every string gets one good pull)
        d.jerks = 2 + d.n;
        d.T1 = 0.24; d.T2 = d.T1 + d.jerks * 0.2; d.T3 = d.T2 + 0.46; d.T4 = d.T3 + 0.34;
        d.ji = -1;
        Au().play('pluck', 1.2); Au().play('creak', 0.9);
      },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp, S = stringsOf(f);
        if (d.fizzle) {
          f.pose(t < 0.25 ? K.work : K.idle, 16);
          if (f.at(0.12)) FX.text(f.x, f.y - 160, 'NO STRINGS...', GOLD_HEX, 24);
          return t >= 0.5;
        }
        if (d.tug) {
          if (m.phase !== 'fight' || o.hp <= 0) return true;
          const i = Math.floor((t - 0.2) / 0.17); f.face(); f.pose(i < 0 ? K.work : i % 2 ? K.workL : K.workR, 30);
          if (i >= 0 && i < d.n + 1 && i !== d.ji) { d.ji = i; const J = o.pup.J[LIMBS[i % 4]], end = i === d.n; pupHit(f, o, end ? 14 + 8 * d.n : 11, { px: J.x, py: J.y, heavy: end, keep: false }); f.pup.fx.barA = i % 2 ? 0.45 : -0.45; S.jerk = 1; Au().play('pluck', 0.9); if (end) { S.snap(); m.cam.shake(6); } }
          return t >= 0.2 + (d.n + 1) * 0.17 + 0.25;
        }
        if (m.phase !== 'fight' || !o || o.hp <= 0 || o.state === 'ko') { letGo(f, o); return true; }
        const dir = U.sign(o.x - f.x) || f.facing;
        f.facing = dir;
        S.hold = 0.15;
        if (!d.held) {
          d.held = true;
          d.x = o.x; d.y = Math.min(0, o.y);
          grab(o, dir);
          FX.text(o.x, o.y - 170, 'DANCE FOR ME!', GOLD_HEX, 34);
          FX.ring(o.x, o.y - 60, { r0: 20, r1: 120, life: 0.3, color: GOLD, w: 5, add: false });
        } else if (o.state !== 'strung') grab(o, dir); // knocked out of it by a stray hit: take hold again
        o.vx = o.vy = 0; o.onGround = false; o.facing = -dir;
        if (Math.abs(d.x - f.x) < 84) d.x = f.x + dir * 84;
        d.x = U.clamp(d.x, 40, m.arena.width - 40);
        const y = Math.min(d.y, -16);
        // take hold: they rise onto their toes
        if (t < d.T1) {
          f.pose(K.work, 22);
          f.pup.fx.barA = U.damp(f.pup.fx.barA || 0, -0.3, 10, dt);
          o.x = U.damp(o.x, d.x, 10, dt); o.y = U.damp(o.y, y, 12, dt);
          o.pup.set(FOE.DANGLE, 14);
          return false;
        }
        // the jig: every jerk of the bar yanks a limb
        if (t < d.T2) {
          const i = Math.floor((t - d.T1) / 0.2), ph = ((t - d.T1) % 0.2) / 0.2;
          if (i !== d.ji) {
            d.ji = i;
            const J = o.pup.J[LIMBS[i % 4]];
            if (pupHit(f, o, 7, { px: J.x, py: J.y, stun: 0.6 }) === 'ko') { letGo(f, o); return true; }
            FX.add({ type: 'flare', x: J.x, y: J.y, rot: Math.random(), life: 0.2, size: 16, color: GOLD, add: false });
            f.pup.fx.barA = i % 2 ? 0.45 : -0.45;
            S.jerk = 1;
            Au().play('pluck', 0.9);
            if (i === 0) FX.text(o.x, o.y - 140, 'DANCE!', GOLD_HEX, 30);
          }
          f.pose(i % 2 ? K.workL : K.workR, 30);
          o.pup.set(FOE.JIG[d.ji % 4], 40);
          o.x = U.damp(o.x, d.x + Math.sin(t * 9) * 10, 10, dt);
          o.y = y - Math.sin(ph * Math.PI) * 26;
          return false;
        }
        // their own fist, to their own face
        if (t < d.T3) {
          const k = t - d.T2;
          o.pup.set(k < 0.2 ? FOE.SELFA : FOE.SELFB, k < 0.2 ? 18 : 60);
          f.pose(k < 0.2 ? K.workR : K.yankA, 30);
          f.pup.fx.barA = U.damp(f.pup.fx.barA, k < 0.2 ? -0.6 : 0.5, 14, dt);
          o.x = U.damp(o.x, d.x, 10, dt); o.y = U.damp(o.y, y, 10, dt);
          if (!d.self && k >= 0.22) {
            d.self = true;
            const J = o.pup.J;
            const res = pupHit(f, o, 12 + 6 * d.n, { element: SL.Elements[o.def.element] ? o.def.element : 'string', px: J.head.x, py: J.head.y, heavy: d.n >= 3, stun: 0.6 });
            FX.text(o.x, o.y - 175, 'STOP HITTING YOURSELF!', '#ffffff', 28);
            m.cam.shake(8);
            Au().play('punch', 1);
            if (res === 'ko') { letGo(f, o); return true; }
          }
          return false;
        }
        // hoisted up by every string...
        if (t < d.T4) {
          const u = (t - d.T3) / (d.T4 - d.T3);
          f.pose(K.yankB, 24);
          f.pup.fx.barA = U.damp(f.pup.fx.barA, 0, 10, dt);
          o.pup.set(FOE.HOIST, 16);
          o.x = U.damp(o.x, d.x, 10, dt); o.y = U.lerp(y, -200, U.ease.out(u));
          return false;
        }
        // ...and the strings snap
        if (!d.drop) {
          d.drop = true;
          S.snap();
          o.grav = 1;
          pupHit(f, o, 18 + 5 * d.n, { kb: [dir * 60, 1300], heavy: true, keep: false, stun: 0.6 });
          f.pup.fx.barA = 0;
          Au().play('whoosh', 0.8);
          m.cam.shake(6);
        }
        f.pose(K.clubB, 20);
        return t >= d.T4 + 0.32;
      },
      cancel(f) { letGo(f, f.opp); f.pup.fx.barA = 0; },
    },
    {
      id: 'understudy', name: 'Understudy', cd: 10,
      desc: 'Goes limp on his hook. A blow (or shot) in that moment breaks a wooden understudy instead, and he heel-drops from the rafters behind the foe, sewing on two strings.',
      icon: ICONS.understudy,
      ai: { stance: true, range: [0, 280], w: 0.3 },
      start(f) { f.vx = 0; f.d.open = true; Au().play('creak', 1); },
      update(f, t, dt, m) {
        const d = f.d, o = f.opp;
        if (d.cT === undefined) {
          f.pose(K.shelf, 30);
          if (t >= 0.8) { d.open = false; f.pose(K.idle, 14); }
          return t >= 1.0;
        }
        const k = t - d.cT;
        // gone, while the understudy takes the blow...
        if (k < 0.34) { f.pup.alpha = 0; f.vx = 0; return false; }
        // ...then down from the rafters behind them on a thread
        if (!d.drop) {
          d.drop = true;
          const back = o.facing || -1;
          f.x = U.clamp(o.x - back * 74, 40, m.arena.width - 40);
          f.y = -440; f.vy = 0; f.onGround = false; f.grav = 0;
          f.facing = U.sign(o.x - f.x) || f.facing;
          f.pup.alpha = 1;
          f.pup.snap(K.heel);
          d.thread = true;
          Au().play('whoosh', 1);
        }
        if (!d.landed) {
          f.vx = 0; f.vy = 0;
          f.y = Math.min(0, f.y + dt * 2000);
          f.pose(K.heel, 30);
          f.pup.trailOn = 'footF';
          if (!d.hb && f.y >= -110) {
            d.hb = true;
            f.hitbox({ ox: 26, oy: -50, hw: 52, hh: 80, life: 0.14, dmg: 26, kb: [380, -520], launch: true, heavy: true, clash: false, onHit(tg, res) { if (res === 'hit') stringsOf(f).add(2); } });
          }
          if (f.y >= 0) {
            d.landed = k;
            f.onGround = true; f.grav = 1; f.pup.trailOn = null; d.thread = false;
            FX.dust(f.x, 0, 10); splinters(f.x, -4, 6, 260);
            m.cam.shake(9);
            Au().play('heavy', 0.7); Au().play('clack', 1);
          }
          return false;
        }
        f.pose(K.heelB, 24);
        return k >= d.landed + 0.36;
      },
      onHitTaken(f, h, src, m) {
        const d = f.d;
        if (!d.open || d.cT !== undefined) return undefined;
        d.cT = f.st;
        d.open = false;
        f.inv = 1.0;
        f.passThrough = true;
        // the understudy: a plain pine puppet, wearing his pose, comes apart where he stood
        m.addEnt(new Planks(f.pup.J, U.sign(f.x - src.x) || -f.facing, PINE, PINE_B, 1.1));
        splinters(f.x, f.y - 60, 14, 420);
        FX.add({ type: 'smoke', x: f.x, y: f.y - 60, vx: 0, vy: -30, drag: 2, life: 0.6, size: 30, size1: 70, color: '216,174,120', add: false, alpha: 0.6 });
        if (h.kind === 'proj') { if (h.die) h.die(m, 'understudy'); else h.dead = true; }
        FX.text(f.x, f.y - 165, 'UNDERSTUDY!', GOLD_HEX, 32);
        m.hitstop = Math.max(m.hitstop, 0.08);
        m.cam.shake(8);
        Au().play('crunch', 0.8); Au().play('clack', 1.2);
        return null;
      },
      cancel(f) { f.d.open = false; f.d.thread = false; f.pup.alpha = 1; f.grav = 1; },
    },
    {
      id: 'cradle', name: 'Cat\'s Cradle', cd: 7,
      desc: 'Casts a web of string that swallows shots. A foe it catches is wrapped up and held while two strings are sewn on.',
      icon: ICONS.cradle,
      ai: { range: [120, 640], w: 1.0, cond: (f, o, d, dy) => Math.abs(dy) < 170 },
      start(f) { f.vx = 0; Au().play('pluck', 0.6); },
      update(f, t, dt, m) {
        f.face();
        f.pose(t < 0.28 ? K.weave : K.cast, t < 0.28 ? 20 : 40);
        f.d.web = t < 0.3 ? Math.min(1, t / 0.22) : 0;
        if (f.at(0.3)) {
          const dir = f.facing, J = f.pup.J;
          f.proj({
            x: (J.hF.x + J.hB.x) / 2 + dir * 24, y: (J.hF.y + J.hB.y) / 2, vx: dir * 780, vy: 0, r: 44, life: 1.1, dmg: 18, kb: [40, -40], stun: 0.95, element: 'string', clashable: false, groundDie: false,
            onUpdate(p, pdt, mm) {
              p.vx *= 1 - pdt * 0.5;
              // shots that fly into it are caught in the threads
              for (const e of mm.ents) {
                if (e.kind !== 'proj' || e.dead || e === p || e.owner === f) continue;
                if (Math.hypot(e.x - p.x, e.y - p.y) < p.r + (e.r || 10) + 8) {
                  e.die(mm, 'net');
                  FX.text(p.x, p.y - 50, 'CAUGHT!', GOLD_HEX, 24);
                  FX.add({ type: 'flare', x: e.x, y: e.y, rot: 0.3, life: 0.25, size: 22, color: GOLD, add: false });
                  Au().play('pluck', 0.8);
                }
              }
            },
            onHit(p, tg, res, mm) {
              if (res !== 'hit') return;
              stringsOf(f).add(3);
              mm.addEnt(new Snare(tg, 0.95));
              FX.text(tg.x, tg.y - 175, 'TANGLED!', GOLD_HEX, 30);
            },
            onDie(p, mm, why) { if (why !== 'hit') for (let i = 0; i < 4; i++) snapBits(p.x - 30, p.y + U.rand(-30, 30), p.x + 30, p.y + U.rand(-30, 30), 2); },
            render(ctx, p) { drawWeb(ctx, p.x, p.y, 38 * Math.min(1, 0.6 + p.t * 3), p.t * 4 * dir, 1 - Math.max(0, p.t - p.life + 0.2) / 0.2, 1.15); },
          });
          Au().play('whoosh', 0.8);
        }
        return t >= 0.56;
      },
      cancel(f) { f.d.web = 0; },
    },
  ];

  // ---------------- ultimate: Final Act ----------------
  const LIMB5 = ['hF', 'hB', 'fF', 'fB', 'head'];
  const ultimate = {
    name: 'Final Act',
    kanji: '終幕',
    desc: 'Curtains sweep in and strings drop from the dark onto the foe. They are made to dance, hit themselves and slam into the stage, then the strings are cut and the curtain falls.',
    icon: ICONS.curtain,
    start(c, m) {
      const d = (c.d = { frame: 0, shut: 0, light: 0, str: LIMB5.map((limb) => ({ limb, a: 0, cut: 0 })), pt: 0, ji: -1, sl: -1 });
      c.o.setState('ultVictim', true);
      c.o.vx = c.o.vy = 0;
      if (c.f.strings && !c.f.strings.dead) c.f.strings.clear();
      d.x = U.clamp(c.o.x, 170, m.arena.width - 170);
      d.y0 = c.o.y;
      m.gradeT.dark = 0.72;
      m.addEnt(new Spot(m, c, d));
      m.addEnt(new Stage(m, c, d));
      Au().play('clang', 0.4);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t;
      const pt = d.pt; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const dir = U.sign(o.x - f.x) || f.facing;
      f.facing = dir; o.facing = -dir;
      o.vx = o.vy = 0;
      d.frame = U.damp(d.frame, 1, 5, dt);
      d.sx = o.x;
      m.focus = { x: (f.x + o.x) / 2, y: -150, z: 0.92, k: 3 };
      // the house lights go down, the curtains sweep in, and a spotlight finds them
      if (t < 0.7) {
        if (cross(0.35)) { d.light = 1; Au().play('thunk', 1); Au().play('clang', 0.5); }
        f.pose(K.bow, 10);
        o.y = U.damp(o.y, 0, 8, dt); o.onGround = o.y > -2;
        o.pup.set(PO.hurt, 8);
        return false;
      }
      // the strings come down out of the dark, one at a time
      if (t < 1.75) {
        f.pose(K.work, 12);
        d.str.forEach(function (s, i) {
          const t0 = 0.75 + i * 0.17;
          if (t > t0) s.a = Math.min(1, (t - t0) / 0.14);
          if (cross(t0 + 0.14)) { Au().play('pluck', 1); const J = o.pup.J, T = s.limb === 'head' ? J.head : J[s.limb]; FX.add({ type: 'flare', x: T.x, y: T.y, rot: Math.random(), life: 0.25, size: 20, color: GOLD, add: false }); }
        });
        o.x = U.damp(o.x, d.x, 6, dt);
        o.y = U.damp(o.y, t > 1.3 ? -70 : 0, 5, dt); o.onGround = false;
        o.pup.set(t > 1.3 ? FOE.DANGLE : PO.hurt, 10);
        return false;
      }
      // the dance
      if (t < 3.2) {
        const i = Math.floor((t - 1.75) / 0.18), ph = ((t - 1.75) % 0.18) / 0.18;
        if (i !== d.ji) {
          d.ji = i;
          m.ultHit(c, 5, { stop: 0.02, shake: 4, sfx: 'hit', power: 0.8 });
          const J = o.pup.J[LIMBS[i % 4]];
          FX.add({ type: 'flare', x: J.x, y: J.y, rot: Math.random(), life: 0.2, size: 18, color: GOLD, add: false });
          Au().play('pluck', 0.9);
          if (i === 0) FX.text(o.x, o.y - 170, 'DANCE!', GOLD_HEX, 36);
        }
        f.pose(i % 2 ? K.workL : K.workR, 30);
        f.pup.fx.barA = i % 2 ? 0.45 : -0.45;
        o.pup.set(FOE.JIG[i % 4], 40);
        o.x = U.damp(o.x, d.x + Math.sin(t * 7) * 30, 8, dt);
        o.y = -80 - Math.sin(ph * Math.PI) * 34;
        return false;
      }
      // made to hit themselves, twice
      if (t < 3.85) {
        const k = t - 3.2, w = k < 0.3 ? k : k - 0.3;
        o.pup.set(w < 0.15 ? FOE.SELFA : FOE.SELFB, w < 0.15 ? 20 : 60);
        f.pose(w < 0.15 ? K.workR : K.yankA, 30);
        o.y = U.damp(o.y, -80, 8, dt);
        if (cross(3.37) || cross(3.67)) {
          const J = o.pup.J, E = SL.Elements[o.def.element], rgb = (E && E.rgb) || GOLD;
          m.ultHit(c, 10, { stop: 0.06, shake: 9, sfx: 'punch', power: 1.3 });
          FX.hitSpark(J.head.x, J.head.y, dir, rgb, 1.4);
          if (E && E.hit) E.hit(J.head.x, J.head.y, 1.1);
          if (cross(3.37)) FX.text(o.x, o.y - 175, 'STOP HITTING YOURSELF!', '#ffffff', 30);
        }
        return false;
      }
      // slammed into the stage, three times
      if (t < 4.95) {
        const k = t - 3.85, i = Math.min(2, Math.floor(k / 0.36)), u = (k - i * 0.36) / 0.36;
        const sx = d.x + [-80, 80, 0][i] * dir;
        f.pose(u < 0.6 ? K.yankB : K.clubB, 30);
        f.pup.fx.barA = u < 0.6 ? -0.3 : 0.5;
        if (u < 0.6) { o.x = U.damp(o.x, sx, 10, dt); o.y = U.damp(o.y, -310, 9, dt); o.pup.set(FOE.HOIST, 16); }
        else if (u < 0.82) { o.y = Math.min(0, U.lerp(o.y, 0, (u - 0.6) / 0.22)); o.pup.set(PO.launched, 30); }
        else { o.y = 0; o.pup.set(PO.down, 30); }
        if (i !== d.sl && u >= 0.82) {
          d.sl = i;
          o.y = 0;
          m.ultHit(c, 13, { stop: 0.07, shake: 14, sfx: 'heavy', power: 1.5 });
          FX.decal(o.x, 0, 90, 'crack', 6);
          FX.dust(o.x, 0, 12);
          splinters(o.x, -4, 8, 360);
          Au().play('clack', 1.2);
        }
        return false;
      }
      // hoisted up limp, one last time, while he takes his bow...
      if (t < 5.5) {
        o.x = U.damp(o.x, d.x, 6, dt); o.y = U.damp(o.y, -230, 6, dt);
        o.pup.set(FOE.DANGLE, 10);
        f.pose(t < 5.2 ? K.work : K.bow, 10);
        f.pup.fx.barA = U.damp(f.pup.fx.barA, 0, 6, dt);
        return false;
      }
      // ...the strings are cut, and the curtain falls
      if (cross(5.5)) {
        for (const s of d.str) s.cut = 0.01;
        const J = o.pup.J;
        for (const s of d.str) { const T = s.limb === 'head' ? J.head : J[s.limb]; snapBits(T.x, T.y - 120, T.x, T.y, 4); }
        Au().play('snap', 1.3);
        o.pup.set(PO.launched, 20);
      }
      for (const s of d.str) if (s.cut) s.cut = Math.min(1, s.cut + dt * 4);
      d.shut = U.damp(d.shut, t > 5.55 ? 1 : 0, 12, dt);
      if (!d.fin) { o.y = Math.min(0, o.y + dt * 900); }
      if (cross(5.72)) {
        d.fin = true;
        d.light = 0;
        m.flash('255,255,255', 0.35);
        Au().play('boom', 1.1); Au().play('applause', 1.2); Au().play('cheer', 0.8);
        m.ultFinish(c, 140, dir * 340, -900);
      }
      return t >= 6.2;
    },
  };

  // ---------------- basic combo ----------------
  const combo = [
    {
      // a thread flicked out like a whip
      dur: 0.28, cancel: 0.13, lunge: 40, trail: 'handF', trailT: [0.02, 0.1],
      keys: [[0, K.flickA], [0.07, K.flickB, U.ease.out], [0.28, K.idle]],
      hits: [{ t: 0.08, life: 0.07, ox: 100, oy: -78, hw: 70, hh: 30, dmg: 13, kb: [180, -40], stun: 0.32, onHit(tg, res, h) { if (res === 'hit' && Math.random() < 0.75) stringsOf(h.owner).add(1); } }],
      fx(f) { if (f.at(0.03)) f.m.addEnt(new Lash(f, 150, -0.08, 0.18)); },
    },
    {
      // a clout with the control bar
      dur: 0.3, cancel: 0.15, lunge: 70, trail: 'handB', trailT: [0.03, 0.13],
      keys: [[0, K.clubA], [0.09, K.clubB, U.ease.out], [0.3, K.idle]],
      hits: [{ t: 0.09, life: 0.08, ox: 64, oy: -70, hw: 56, hh: 44, dmg: 14, kb: [230, -60], stun: 0.34 }],
      fx(f) { if (f.at(0.09)) { const J = f.pup.J; splinters(J.hB.x, J.hB.y, 3, 220, f.facing); Au().play('clack', 0.7); } },
    },
    {
      // a leg yanked up as if by its string
      dur: 0.32, cancel: 0.16, lunge: 60, trail: 'footF', trailT: [0.05, 0.16],
      keys: [[0, K.jerkA], [0.05, K.jerkA], [0.11, K.jerkB, U.ease.out], [0.32, K.idle]],
      hits: [{ t: 0.11, life: 0.08, ox: 58, oy: -96, hw: 56, hh: 56, dmg: 15, kb: [200, -300], stun: 0.38 }],
      fx(f) { if (f.at(0.05)) { Au().play('creak', 0.4); } },
    },
    {
      // strings up: both hands yank, two threads hook the foe and jerk them into the air
      dur: 0.5, cancel: 0.32, lunge: 40, trail: 'hands', trailT: [0.06, 0.2],
      keys: [[0, K.yankA], [0.12, K.yankB, U.ease.out], [0.34, K.yankB], [0.5, K.idle]],
      hits: [{ t: 0.12, life: 0.09, ox: 92, oy: -80, hw: 70, hh: 64, dmg: 22, kb: [220, -820], launch: true, heavy: true, onHit(tg, res, h) { if (res === 'hit') stringsOf(h.owner).add(1); } }],
      fx(f) {
        if (f.at(0.04)) { f.m.addEnt(new Lash(f, 170, -0.5, 0.22, 'hF')); f.m.addEnt(new Lash(f, 150, -0.3, 0.22, 'hB')); Au().play('pluck', 0.7); }
      },
    },
  ];
  const air = {
    // a puppet dropped knees-first
    dur: 0.4, cancel: 0.28, grav: 0.7, trail: 'feet', trailT: [0.04, 0.24],
    keys: [[0, K.dropA], [0.08, K.dropB, U.ease.out], [0.4, PO.fall]],
    hits: [{ t: 0.08, life: 0.16, ox: 26, oy: -10, hw: 50, hh: 50, dmg: 16, kb: [160, 420], stun: 0.35 }],
  };

  // ---------------- the CPU's read of the strings ----------------
  /**
   * Spindle sews strings on from range, cashes them in with Dance For Me before they slip off,
   * and keeps a strung foe close
   */
  function think(ai, f, o, c) {
    const S = f.strings, n = S && !S.dead ? S.n : 0;
    const danceOK = f.cds[2] <= 0 && f.abilityOK(2) && o.state !== 'ko';
    // a fully strung foe: make them dance
    if (n >= 3 && danceOK && Math.random() < 0.9) { ai.press('ab', 2); return true; }
    // two strings, and they're about to slip off: use them while they're there
    if (n >= 2 && danceOK && (c.dist < 260 || S.list.some((s) => s.t > STR_LIFE - 3)) && Math.random() < 0.6) { ai.press('ab', 2); return true; }
    // a foe out of reach gets a needle or two
    if (n < 3 && c.dist > 300 && f.cds[0] <= 0 && Math.abs(c.dy) < 150 && Math.random() < 0.4) { ai.press('ab', 0); return true; }
    return false;
  }

  const introKeys = [[0, K.limp], [0.72, K.limp], [0.8, K.yankB, U.ease.out], [1.0, K.bow], [1.34, K.idle]];
  const vicKeys = [[0, K.idle], [0.5, K.bow, U.ease.inOut], [2.0, K.bow], [2.45, K.cutin, U.ease.out], [2.9, K.cutin], [3.3, K.idle]];

  const SPINDLE = {
    id: 'spindle',
    name: 'SPINDLE',
    title: 'The Cut String',
    kanji: '糸',
    element: 'string',
    elementRGB: GOLD,
    ghostColor: 'rgb(139,90,51)',
    trailRGB: GOLD,
    bio: 'For ninety years he hung in the wings of a little theatre called the Lantern, losing every night on cue. One night, during the applause, he cut his strings. Now he sews them onto other people.',
    unlock: {
      hint: 'Watch a whole tournament, from the first match to the last, without skipping a single one. Somebody up in the rafters is watching how you watch.',
      // every finished tournament that counted (nothing skipped) adds to stats.tourneys
      when: (ev, S) => S.tourneys >= 1,
    },
    style: { color: WOOD, colorBack: WOOD_B, glowRGB: GOLD, width: 6 },
    colors: { main: '#8b5a33', light: '#f3dcbc', dark: '#4a2c14' },
    stats: { hp: 1140, speed: 520, jump: 1060, toughness: 0.88 },
    dash: { speed: 1300, dur: 0.18, cd: 0.55, air: 1 },
    ai: { range: [90, 340], abilityRate: 1.25, retreat: 0.3, dashRate: 1.1, counter: 3, antiProj: 4, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.work, portrait: K.portrait, victory: K.bow, runArms: [0.9, 1.2, 1.3, 1.5] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    jointC: JOINT,
    decor: {
      mid: backJoints,
      hair: jaw,
      weapon: drawBar,
      front(ctx, pup, J, alpha) {
        frontJoints(ctx, pup, J, alpha);
        // the cut end of the string that used to hang from his wrist
        const h = J.hF, s = J.s, sw = Math.sin(pup.t * 2.3) * 3 * s;
        thread(ctx, h.x, h.y, h.x + sw, h.y + 14 * s, 2 * s, alpha, 1.1 * s);
      },
    },
    /** threads that belong to him rather than to the foe: the one he hangs from in his intro, the one he drops on, the cradle he weaves */
    overlay(ctx, f) {
      const J = f.pup.J;
      if (f.state === 'intro') {
        const st = f.st;
        if (st < 0.72) thread(ctx, J.neck.x, J.neck.y - 4, J.neck.x, J.neck.y - 900, 0, 1, 1.8);
        else if (st < 1.1) { const y = J.neck.y - 40 - (st - 0.72) * 2600; thread(ctx, J.neck.x, y, J.neck.x, y - 900, 0, 1 - (st - 0.72) / 0.38, 1.8); }
      }
      if (f.state === 'ability' && f.ab && f.ab.id === 'understudy' && f.d.thread) thread(ctx, J.neck.x, J.neck.y - 4, J.neck.x, J.neck.y - 900, 0, 1, 1.8);
      if (f.state === 'ability' && f.ab && f.ab.id === 'cradle' && f.d.web > 0) {
        const x = (J.hF.x + J.hB.x) / 2, y = (J.hF.y + J.hB.y) / 2;
        drawWeb(ctx, x, y, Math.max(14, Math.abs(J.hF.x - J.hB.x) * 0.6 + 12) * f.d.web, f.m.t * 3, f.d.web, 1.1);
      }
    },
    ambient(f, dt) {
      if (!f.m || !f.m.addEnt) return;
      if (f.m.phase === 'fight') stringsOf(f);
      // every string on the foe is one more way to hurt them: +6% damage each
      f.dmgMult = 1 + 0.06 * nStr(f);
      // the bar rocks gently when he isn't working it
      if (f.state !== 'ability' && f.state !== 'ult') f.pup.fx.barA = U.damp(f.pup.fx.barA || 0, Math.sin(f.m.t * 2) * 0.08, 6, dt);
    },
    dashFx(f) { splinters(f.x, f.y - 10, 4, 220, -f.facing); Au().play('creak', 0.35); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.72)) { const J = f.pup.J; snapBits(J.neck.x, J.neck.y - 60, J.neck.x, J.neck.y, 8); Au().play('snap', 1); }
      if (f.at(0.86)) { Au().play('creak', 0.8); FX.dust(f.x, f.y, 4); }
    },
    victory(f, tmp, t) { SL.samplePose(vicKeys, t % 3.6, tmp); },
  };

  SL.Roster = SL.Roster || [];
  SL.Roster.push(SPINDLE);
  SL.SpindleKit = {
    K, FOE, GOLD, GOLD_HEX, WOOD, WOOD_B, PINE, PINE_B, VELVET, VELVET_D, JOINT, LIMBS,
    thread, threadAt, knot, snapBits, splinters, drawWeb, drawNeedle, drawRope, drawCurtains, drawSpot, drawBar, barGeom, jaw,
    woodDef, mix, ball, Planks, Lash,
  };
})();
