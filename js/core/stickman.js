/* Stick Legends — procedural stickman skeleton, poses, rendering, scarf physics, trails */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;

  // bone lengths (world units at scale 1)
  const SK = (SL.SK = { head: 10.5, neck: 5, torso: 36, ua: 21, fa: 20, th: 25, sh: 25 });

  // Pose = flat array:
  //  0 tor  torso lean (+ forward)        1 hd   head tilt (+ nod forward)
  //  2 af0  front upper-arm angle         3 af1  front elbow bend (relative)
  //  4 ab0  back upper-arm angle          5 ab1  back elbow bend
  //  6 lf0  front thigh angle             7 lf1  front knee bend (negative = natural)
  //  8 lb0  back thigh angle              9 lb1  back knee bend
  // 10 rot  whole-body spin (+ = front flip)  11 bx / 12 by  hip offset
  // 13 bl   extra wrist twist for a held weapon (added to the fighter's base blade angle)
  // Limb angles are measured from straight DOWN, positive rotating toward the facing direction.
  const NP = 14;
  const INK = (SL.INK = '#1c1b1f');
  const P = (SL.P = function (tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by, bl) {
    return [tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot || 0, bx || 0, by || 0, bl || 0];
  });
  SL.NP = NP;

  const POSES = (SL.POSES = {
    stand: P(0.04, 0, 0.12, 0.12, -0.12, 0.12, 0.08, -0.05, -0.08, -0.05),
    idle: P(0.12, -0.05, 0.95, 1.55, 0.45, 1.85, 0.38, -0.5, -0.32, -0.25),
    dash: P(0.8, -0.6, -1.1, 0.3, -1.4, 0.45, 1.05, -1.6, -0.8, -0.45),
    backdash: P(-0.35, 0.25, 0.9, 1.2, -0.6, 0.6, 0.6, -0.4, -0.9, -0.6),
    jump: P(0.02, -0.12, 2.3, 0.5, -0.7, 0.6, 1.0, -1.75, 0.25, -1.15),
    fall: P(0.08, 0.05, 1.9, 0.6, 1.25, 0.7, 0.45, -0.75, -0.15, -0.35),
    land: P(0.45, -0.25, 0.7, 1.2, 0.3, 1.4, 1.25, -2.05, -0.35, -1.55),
    crouch: P(0.35, -0.2, 0.9, 1.5, 0.4, 1.8, 1.25, -2.1, -0.3, -1.6),
    block: P(-0.05, 0.25, 1.2, 2.15, 1.0, 2.3, 0.45, -0.55, -0.4, -0.3),
    hurt: P(-0.42, -0.45, -0.5, -0.4, -1.0, 0.3, 0.38, -0.3, -0.25, -0.25),
    hurt2: P(0.6, 0.55, 0.3, 0.6, -0.45, 0.45, 0.3, -0.6, -0.45, -0.2),
    launched: P(-0.65, -0.5, -1.75, 0.4, -2.45, 0.3, 0.9, -0.35, 0.35, -0.7),
    down: P(-1.5, -0.12, -1.4, 0.2, -1.85, 0.4, 1.52, 0.04, 1.36, -0.3),
    getup: P(0.45, -0.1, 0.5, 0.6, -0.3, 0.8, 1.35, -1.55, 0.05, -1.7),
    push: P(0.25, -0.05, 1.6, 0.0, 1.45, 0.15, 0.6, -0.35, -0.55, -0.1),
    castUp: P(-0.1, -0.45, 3.0, 0.05, 2.75, 0.1, 0.25, -0.2, -0.25, -0.1),
    slam: P(1.0, 0.3, 0.35, 0.05, -0.6, 0.6, 1.2, -1.8, -0.5, -0.9),
    kneel: P(0.15, 0.25, 0.4, 0.3, -0.2, 0.3, 1.4, -1.5, 0.05, -1.65),
    sit: P(-0.05, 0.1, 0.4, 0.4, -0.3, 0.3, 1.45, -1.3, 1.35, -1.1),
    hug: P(0.25, 0.3, 1.3, 1.4, 1.1, 1.6, 0.35, -0.3, -0.25, -0.15),
    look: P(-0.15, -0.35, 0.1, 0.2, -0.2, 0.2, 0.15, -0.1, -0.12, -0.05),
  });

  function copy(out, a) { for (let i = 0; i < NP; i++) out[i] = a[i]; return out; }
  function lerpPose(out, a, b, t) { for (let i = 0; i < NP; i++) out[i] = a[i] + (b[i] - a[i]) * t; return out; }
  SL.copyPose = copy;
  SL.lerpPose = lerpPose;

  /** sample keyframes [[time, pose, easeFn?], ...] */
  SL.samplePose = function (keys, t, out) {
    out = out || new Array(NP);
    if (t <= keys[0][0]) return copy(out, keys[0][1]);
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const a = keys[i - 1], b = keys[i];
        const f = (t - a[0]) / (b[0] - a[0] || 1);
        const e = (b[2] || U.ease.inOut)(U.clamp(f, 0, 1));
        return lerpPose(out, a[1], b[1], e);
      }
    }
    return copy(out, keys[keys.length - 1][1]);
  };

  /** procedural run cycle */
  SL.runPose = function (out, ph, amp) {
    amp = amp === undefined ? 1 : amp;
    const s = Math.sin(ph), c = Math.cos(ph);
    out[0] = 0.36 * amp + 0.04;
    out[1] = -0.3 * amp;
    out[6] = 0.2 + 0.85 * s * amp;
    out[7] = -0.25 - 1.35 * Math.max(0, c) * amp;
    out[8] = 0.2 - 0.85 * s * amp;
    out[9] = -0.25 - 1.35 * Math.max(0, -c) * amp;
    out[2] = 0.3 - 0.95 * s * amp;
    out[3] = 1.5;
    out[4] = 0.3 + 0.95 * s * amp;
    out[5] = 1.5;
    out[10] = 0; out[11] = 0; out[12] = 0; out[13] = 0;
    return out;
  };
  /** procedural walk cycle */
  SL.walkPose = function (out, ph) {
    const s = Math.sin(ph), c = Math.cos(ph);
    out[0] = 0.06; out[1] = 0.02;
    out[6] = 0.05 + 0.45 * s; out[7] = -0.12 - 0.55 * Math.max(0, c);
    out[8] = 0.05 - 0.45 * s; out[9] = -0.12 - 0.55 * Math.max(0, -c);
    out[2] = 0.05 - 0.4 * s; out[3] = 0.25;
    out[4] = 0.05 + 0.4 * s; out[5] = 0.25;
    out[10] = 0; out[11] = 0; out[12] = 0; out[13] = 0;
    return out;
  };

  // ---------------- scarf (verlet ribbon) ----------------
  class Scarf {
    constructor(o) {
      this.n = o.n || 10;
      this.seg = o.seg || 8;
      this.w = o.w || 6;
      this.c1 = o.c1 || '#ff3b1f';
      this.c2 = o.c2 || '#ffb02e';
      this.rim = o.rim || 'rgba(0,0,0,0.6)';
      this.lift = o.lift === undefined ? 1 : o.lift;
      // a cape widens toward its hem instead of tapering, and flaps less
      this.cape = !!o.cape;
      this.pts = [];
      this.init = false;
    }
    reset(x, y, facing) {
      this.pts.length = 0;
      for (let i = 0; i < this.n; i++) this.pts.push({ x: x - facing * i * this.seg, y: y + i * 2, px: x - facing * i * this.seg, py: y + i * 2 });
      this.init = true;
    }
    update(ax, ay, dt, facing, t, s) {
      if (!this.init) this.reset(ax, ay, facing);
      const P = this.pts, seg = this.seg * s;
      P[0].x = ax; P[0].y = ay; P[0].px = ax; P[0].py = ay;
      const dt2 = dt * dt;
      for (let i = 1; i < P.length; i++) {
        const p = P[i];
        let vx = (p.x - p.px) * 0.92, vy = (p.y - p.py) * 0.92;
        p.px = p.x; p.py = p.y;
        const wv = this.cape ? 0.45 : 1;
        vx += (-facing * 520 + Math.sin(t * 7 + i * 0.7) * 380 * wv) * dt2;
        vy += (900 * this.lift + Math.cos(t * 5.3 + i * 0.9) * 500 * wv) * dt2;
        p.x += vx; p.y += vy;
      }
      for (let it = 0; it < 4; it++) {
        for (let i = 1; i < P.length; i++) {
          const a = P[i - 1], b = P[i];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.sqrt(dx * dx + dy * dy) || 0.001;
          const diff = (d - seg) / d;
          if (i === 1) { b.x -= dx * diff; b.y -= dy * diff; }
          else { a.x += dx * diff * 0.5; a.y += dy * diff * 0.5; b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5; }
        }
      }
      // keep scarf from dragging absurdly far after teleports
      const last = P[P.length - 1];
      if (Math.abs(last.x - ax) > seg * this.n * 2 || Math.abs(last.y - ay) > seg * this.n * 2) this.reset(ax, ay, facing);
    }
    draw(ctx, s, alpha) {
      const P = this.pts;
      if (P.length < 2) return;
      const L = [], R = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
        let nx = -(b.y - a.y), ny = b.x - a.x;
        const d = Math.hypot(nx, ny) || 1;
        nx /= d; ny /= d;
        const w = this.w * s * (this.cape ? 0.4 + 0.6 * (i / (P.length - 1)) : 1 - (i / P.length) * 0.75) * 0.5;
        L.push([P[i].x + nx * w, P[i].y + ny * w]);
        R.push([P[i].x - nx * w, P[i].y - ny * w]);
      }
      ctx.beginPath();
      ctx.moveTo(L[0][0], L[0][1]);
      for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
      for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
      ctx.closePath();
      const g = ctx.createLinearGradient(P[0].x, P[0].y, P[P.length - 1].x, P[P.length - 1].y);
      g.addColorStop(0, this.c1);
      g.addColorStop(1, this.c2);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 1.6 * s;
      ctx.strokeStyle = this.rim;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  SL.Scarf = Scarf;

  // ---------------- motion trail (ribbon between two moving points) ----------------
  /** a colour pushed most of the way to white: the hot core of a smear */
  const coreCache = new Map();
  function coreOf(rgb) {
    let c = coreCache.get(rgb);
    if (!c) {
      const v = rgb.split(',').map(Number);
      c = 'rgb(' + v.map((x) => Math.round(x + (255 - x) * 0.78)).join(',') + ')';
      coreCache.set(rgb, c);
    }
    return c;
  }
  SL.coreOf = coreOf;

  /** catmull-rom between b and c (a, d the neighbours) */
  function cr(a, b, c, d, u) {
    const u2 = u * u, u3 = u2 * u;
    return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (3 * b - a - 3 * c + d) * u3);
  }

  /**
   * motion smear: the swept shape between two moving points (the limb, a blade). Drawn as one smooth,
   * solid flash-style swoosh: an ink rim, a colour body that tapers to nothing at the tail, a hot core
   * along the leading edge
   */
  class Trail {
    constructor(life) { this.pts = []; this.life = life || 0.16; this.S = []; }
    /** (ax, ay) inner point, (bx, by) the leading tip; mw = least width across the path (a thrust still smears) */
    push(ax, ay, bx, by, mw) {
      this.pts.push({ ax, ay, bx, by, t: 0 });
      if (mw !== undefined) this.mw = mw;
      if (this.pts.length > 28) this.pts.shift();
    }
    update(dt) {
      for (const p of this.pts) p.t += dt;
      while (this.pts.length && this.pts[0].t > this.life) this.pts.shift();
    }
    clear() { this.pts.length = 0; }
    /** smoothed samples, oldest first: { ax, ay, bx, by, k } (k = age 0 new .. 1 gone) */
    samples() {
      const P = this.pts, S = this.S, n = P.length, SUB = 3;
      S.length = 0;
      for (let i = 0; i < n - 1; i++) {
        const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
        // big jumps get more in-between points so a fast swing stays round
        const jump = Math.abs(p2.bx - p1.bx) + Math.abs(p2.by - p1.by);
        const sub = jump > 40 ? SUB + 2 : SUB;
        for (let s = 0; s < sub; s++) {
          const u = s / sub;
          S.push({
            ax: cr(p0.ax, p1.ax, p2.ax, p3.ax, u), ay: cr(p0.ay, p1.ay, p2.ay, p3.ay, u),
            bx: cr(p0.bx, p1.bx, p2.bx, p3.bx, u), by: cr(p0.by, p1.by, p2.by, p3.by, u),
            k: Math.min(1, (p1.t + (p2.t - p1.t) * u) / this.life),
          });
        }
      }
      const L = P[n - 1];
      S.push({ ax: L.ax, ay: L.ay, bx: L.bx, by: L.by, k: Math.min(1, L.t / this.life) });
      // across the path: keep the swept width, but never thinner than mw. A straight jab sweeps along
      // its own forearm (no width at all), so it becomes a streak centred on the fist instead
      const m = S.length, mw = this.mw || 12;
      let side = 0;
      for (let i = 0; i < m; i++) {
        const p0 = S[Math.max(0, i - 1)], p1 = S[Math.min(m - 1, i + 1)];
        let tx = p1.bx - p0.bx, ty = p1.by - p0.by;
        const tl = Math.hypot(tx, ty);
        if (tl < 0.01) { tx = 1; ty = 0; } else { tx /= tl; ty /= tl; }
        const s = S[i];
        s.nx = -ty; s.ny = tx;
        s.pj = (s.ax - s.bx) * s.nx + (s.ay - s.by) * s.ny;
        side += s.pj;
      }
      const sg = side < 0 ? -1 : 1;
      for (let i = 0; i < m; i++) {
        const s = S[i], pj = s.pj * sg, c = Math.max(0, mw - Math.abs(pj)) / 2, ex = Math.max(0, mw - pj) - c;
        // outer edge (the leading tip) and inner edge (toward the limb)
        s.ox = s.bx - s.nx * sg * c; s.oy = s.by - s.ny * sg * c;
        s.ix = s.ax + s.nx * sg * ex; s.iy = s.ay + s.ny * sg * ex;
      }
      return S;
    }
    draw(ctx, rgb) {
      if (this.pts.length < 2) return;
      const S = this.samples(), n = S.length;
      // the whole smear fades once the limb stops feeding it
      const fade = 1 - S[n - 1].k;
      if (fade <= 0.02) return;
      // body: from the outer edge in toward the limb, narrowing to a point at the tail. Built as one path of
      // small quads all wound the same way, so a swing that crosses itself still fills as a clean union
      const edge = (frac, kmax) => {
        ctx.beginPath();
        let any = false, px = 0, py = 0, qx = 0, qy = 0, have = false;
        for (let i = 0; i < n; i++) {
          const s = S[i];
          if (s.k > kmax) { have = false; continue; }
          // comet profile: a rounded head just behind the tip, widest a moment later, a point at the tail
          const kk = s.k / kmax, w = Math.pow(1 - kk, 0.85) * Math.min(1, 0.6 + kk * 3) * frac;
          const ix = s.ox + (s.ix - s.ox) * w, iy = s.oy + (s.iy - s.oy) * w;
          if (have) {
            // quad: prev outer, this outer, this inner, prev inner, wound counter-clockwise
            const area = (s.ox - px) * (iy - py) - (ix - px) * (s.oy - py) + (ix - px) * (qy - py) - (qx - px) * (iy - py);
            if (area >= 0) { ctx.moveTo(px, py); ctx.lineTo(s.ox, s.oy); ctx.lineTo(ix, iy); ctx.lineTo(qx, qy); }
            else { ctx.moveTo(px, py); ctx.lineTo(qx, qy); ctx.lineTo(ix, iy); ctx.lineTo(s.ox, s.oy); }
            ctx.closePath();
            any = true;
          }
          px = s.ox; py = s.oy; qx = ix; qy = iy; have = true;
        }
        return any;
      };
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.globalAlpha = Math.min(1, fade * 1.6);
      if (edge(1, 1)) {
        // the ink stroke runs round every quad; the colour fill then covers all but the rim of the union
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = 'rgb(' + rgb + ')';
        ctx.fill();
      }
      // the hot core rides the leading edge and burns out faster
      if (edge(0.42, 0.62)) {
        ctx.fillStyle = coreOf(rgb);
        ctx.fill();
      }
      // a crisp white line right on the edge, newest part only
      ctx.beginPath();
      let on = false;
      for (let i = 0; i < n; i++) {
        if (S[i].k > 0.35) continue;
        if (!on) { ctx.moveTo(S[i].ox, S[i].oy); on = true; } else ctx.lineTo(S[i].ox, S[i].oy);
      }
      if (on) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineCap = 'round';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  SL.Trail = Trail;

  const JN = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip'];
  const TJ = ['eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip'];
  function makeJ() {
    const J = { s: 1, facing: 1, up: { x: 0, y: -1 }, fw: { x: 1, y: 0 } };
    for (const n of JN) J[n] = { x: 0, y: 0 };
    return J;
  }
  SL.makeJ = makeJ;
  SL.JN = JN;

  /** snapshot joints for afterimages */
  SL.snapJ = function (J) {
    const o = { s: J.s, facing: J.facing };
    for (const n of JN) o[n] = { x: J[n].x, y: J[n].y };
    return o;
  };

  /** draw a flat single-colour stick body from joints (afterimages, impact frames) */
  SL.drawSil = function (ctx, J, color, width, alpha, blade) {
    const s = J.s;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = width * s;
    ctx.beginPath();
    ctx.moveTo(J.sh.x, J.sh.y); ctx.lineTo(J.eB.x, J.eB.y); ctx.lineTo(J.hB.x, J.hB.y);
    ctx.moveTo(J.hip.x, J.hip.y); ctx.lineTo(J.kB.x, J.kB.y); ctx.lineTo(J.fB.x, J.fB.y);
    ctx.moveTo(J.hip.x, J.hip.y); ctx.lineTo(J.neck.x, J.neck.y);
    ctx.moveTo(J.hip.x, J.hip.y); ctx.lineTo(J.kF.x, J.kF.y); ctx.lineTo(J.fF.x, J.fF.y);
    ctx.moveTo(J.sh.x, J.sh.y); ctx.lineTo(J.eF.x, J.eF.y); ctx.lineTo(J.hF.x, J.hF.y);
    if (blade) { ctx.moveTo(J.hF.x, J.hF.y); ctx.lineTo(J.tip.x, J.tip.y); }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(J.head.x, J.head.y, (SK.head + Math.max(0, width - 6) * 0.5) * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  // ---------------- Puppet: a posable, renderable stickman ----------------
  class Puppet {
    constructor(def, scale) {
      this.def = def;
      this.style = def.style;
      this.scale = scale || 1;
      const idle = (def.poses && def.poses.idle) || POSES.idle;
      this.pose = idle.slice();
      this.tgt = idle.slice();
      this.k = 16;
      this.x = 0; this.y = 0; this.facing = 1; this.grounded = true;
      this.root = -50;
      this.resetRoot = true;
      this.J = makeJ();
      this.scarf = def.scarf ? new Scarf(def.scarf) : null;
      this.t = Math.random() * 10;
      this.bladeLen = def.blade ? def.blade.len : 0;
      this.bladeAng = def.blade ? def.blade.ang : 0;
      this.bladeA = def.blade ? 1 : 0;
      this.trailOn = null;
      this.trailA = new Trail(0.16);
      this.trailB = new Trail(0.16);
      this.hist = [];
      this.trWas = null;
      this.glow = 0.35;
      this.flash = 0;
      this.alpha = 1;
      this.eyeGlow = 1;
      this.fx = {};
      this.lastX = null;
    }
    set(pose, k) { copy(this.tgt, pose); if (k) this.k = k; }
    snap(pose) { copy(this.tgt, pose); copy(this.pose, pose); }
    place(x, y, facing, grounded) {
      this.x = x; this.y = y; this.facing = facing; this.grounded = grounded;
    }
    update(dt) {
      this.t += dt;
      const p = this.pose, tg = this.tgt;
      p[10] = tg[10] + U.wrapAngle(p[10] - tg[10]);
      const a = this.k >= 999 ? 1 : 1 - Math.exp(-this.k * dt);
      for (let i = 0; i < NP; i++) p[i] += (tg[i] - p[i]) * a;
      this.solve(dt);
      const J = this.J;
      if (this.scarf) {
        this.scarf.update(J.neck.x - J.fw.x * 2 * J.s, J.neck.y + 2 * J.s - J.fw.y * 2, dt, this.facing, this.t, J.s);
      }
      // trails
      this.trailA.update(dt);
      this.trailB.update(dt);
      const tr = this.trailOn;
      if (tr) {
        // a trail that just switched on starts from where the limb was a couple of frames ago, so the snap
        // of a jab (which is over almost before the smear starts) still leaves a streak
        if (tr !== this.trWas && this.hist.length) {
          for (let i = this.hist.length - 1; i >= 0; i--) {
            const H = this.hist[i];
            this.trailFeed(tr, H, (i + 1) / 60);
          }
        }
        this.trailFeed(tr, J, 0);
      }
      this.trWas = tr;
      // the last two frames of the limbs a trail can follow
      const keep = this.hist.length >= 2 ? this.hist.pop() : {};
      for (const n of TJ) { const q = keep[n] || (keep[n] = { x: 0, y: 0 }); q.x = J[n].x; q.y = J[n].y; }
      this.hist.unshift(keep);
      if (this.flash > 0) this.flash -= dt;
    }

    /** add a smear point for trail type tr from joints J (age in seconds) */
    trailFeed(tr, J, age) {
      const A = this.trailA, B = this.trailB;
      const push = (T, a, b, k, mw) => { T.push(U.lerp(a.x, b.x, k), U.lerp(a.y, b.y, k), b.x, b.y, mw); T.pts[T.pts.length - 1].t = age; };
      if (tr === 'blade') push(A, J.hF, J.tip, 0.4, 10);
      else if (tr === 'handF') push(A, J.eF, J.hF, 0.5, 20);
      else if (tr === 'handB') push(A, J.eB, J.hB, 0.5, 20);
      else if (tr === 'footF') push(A, J.kF, J.fF, 0.45, 22);
      else if (tr === 'footB') push(A, J.kB, J.fB, 0.45, 22);
      else if (tr === 'hands') { push(A, J.eF, J.hF, 0.5, 20); push(B, J.eB, J.hB, 0.5, 20); }
      else if (tr === 'feet') { push(A, J.kF, J.fF, 0.45, 22); push(B, J.kB, J.fB, 0.45, 22); }
    }

    solve(dt) {
      const p = this.pose, s = this.scale, J = this.J;
      const L = Puppet._L || (Puppet._L = new Float64Array(26));
      const hx = p[11], hy = p[12], tor = p[0];
      const tdx = Math.sin(tor), tdy = -Math.cos(tor);
      const nx = hx + tdx * SK.torso, ny = hy + tdy * SK.torso;
      const shx = hx + tdx * (SK.torso - 3), shy = hy + tdy * (SK.torso - 3);
      const ha = tor + p[1];
      const hdx = nx + Math.sin(ha) * (SK.neck + SK.head), hdy = ny - Math.cos(ha) * (SK.neck + SK.head);
      let a = p[2];
      const efx = shx + Math.sin(a) * SK.ua, efy = shy + Math.cos(a) * SK.ua;
      a += p[3];
      const hfx = efx + Math.sin(a) * SK.fa, hfy = efy + Math.cos(a) * SK.fa;
      const ba = a + this.bladeAng + (p[13] || 0);
      const tipx = hfx + Math.sin(ba) * this.bladeLen, tipy = hfy + Math.cos(ba) * this.bladeLen;
      a = p[4];
      const ebx = shx + Math.sin(a) * SK.ua, eby = shy + Math.cos(a) * SK.ua;
      a += p[5];
      const hbx = ebx + Math.sin(a) * SK.fa, hby = eby + Math.cos(a) * SK.fa;
      a = p[6];
      const kfx = hx + Math.sin(a) * SK.th, kfy = hy + Math.cos(a) * SK.th;
      a += p[7];
      const ffx = kfx + Math.sin(a) * SK.sh, ffy = kfy + Math.cos(a) * SK.sh;
      a = p[8];
      const kbx = hx + Math.sin(a) * SK.th, kby = hy + Math.cos(a) * SK.th;
      a += p[9];
      const fbx = kbx + Math.sin(a) * SK.sh, fby = kby + Math.cos(a) * SK.sh;
      L[0] = hx; L[1] = hy; L[2] = nx; L[3] = ny; L[4] = shx; L[5] = shy; L[6] = hdx; L[7] = hdy;
      L[8] = efx; L[9] = efy; L[10] = hfx; L[11] = hfy; L[12] = ebx; L[13] = eby; L[14] = hbx; L[15] = hby;
      L[16] = kfx; L[17] = kfy; L[18] = ffx; L[19] = ffy; L[20] = kbx; L[21] = kby; L[22] = fbx; L[23] = fby;
      L[24] = tipx; L[25] = tipy;
      // whole body spin around torso centre
      const rot = p[10];
      if (rot) {
        const px = (hx + nx) / 2, py = (hy + ny) / 2;
        const c = Math.cos(rot), sn = Math.sin(rot);
        for (let i = 0; i < 26; i += 2) {
          const dx = L[i] - px, dy = L[i + 1] - py;
          L[i] = px + dx * c - dy * sn;
          L[i + 1] = py + dx * sn + dy * c;
        }
      }
      // root placement: lowest point on the ground when grounded
      let off;
      if (this.grounded) {
        let m = Math.max(L[1], L[7] + SK.head, L[17], L[19], L[21], L[23]);
        off = -m - 2.5;
      } else off = -52;
      if (this.resetRoot || !dt) { this.root = off; this.resetRoot = false; }
      else this.root = U.damp(this.root, off, this.grounded ? 30 : 12, dt);
      const f = this.facing, X = this.x, Y = this.y, r = this.root;
      for (let i = 0; i < 13; i++) {
        const j = J[JN[i]];
        j.x = X + f * L[i * 2] * s;
        j.y = Y + (L[i * 2 + 1] + r) * s;
      }
      J.s = s;
      J.facing = f;
      // head frame vectors (world)
      let ux = J.head.x - J.neck.x, uy = J.head.y - J.neck.y;
      const ul = Math.hypot(ux, uy) || 1;
      ux /= ul; uy /= ul;
      J.up.x = ux; J.up.y = uy;
      J.fw.x = -f * uy; J.fw.y = f * ux;
      J.rot = rot;
      // style.rig(pup): a body that's drawn by hand puts its joints where the drawing has them
      if (this.style && this.style.rig) this.style.rig(this);
    }

    /** draw in flat old-school stickman style. o: {sil: color, alpha, noDecor} */
    draw(ctx, o) {
      o = o || {};
      const J = this.J, st = this.style, s = J.s;
      const alpha = (o.alpha === undefined ? 1 : o.alpha) * this.alpha;
      if (alpha <= 0.01) return;
      const blade = !!this.def.blade && this.bladeA > 0.1;
      if (o.sil) {
        // style.sil(ctx, pup, J, color, alpha): a body that isn't lines draws its own flat silhouette
        if (st.sil) st.sil(ctx, this, J, o.sil, alpha);
        else SL.drawSil(ctx, J, o.sil, st.width, alpha, blade);
        return;
      }
      const decor = this.def.decor || {};
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // style.bodyless: the decor draws the whole body itself (a real 3D model, say), so no lines at all
      if (st.bodyless && !o.noDecor) {
        this.noHead = !!o.noHead;
        for (const k of ['back', 'mid', 'hair', 'weapon', 'front']) if (decor[k]) { ctx.globalAlpha = alpha; decor[k](ctx, this, J, alpha); }
        ctx.globalAlpha = 1;
        return;
      }
      if (decor.back && !o.noDecor) decor.back(ctx, this, J, alpha);
      // powered-up: a soft flat halo of the fighter's own colour
      if (this.glow > 0.7) {
        SL.drawSil(ctx, J, st.color, st.width + 7 * Math.min(1, this.glow - 0.6), alpha * 0.18, false);
      }
      const fl = this.flash > 0;
      const col = fl ? '#ffffff' : st.color, colB = fl ? '#ffffff' : st.colorBack || st.color;
      const w = st.width * s, ow = w + (st.outline === undefined ? 2.6 : st.outline) * s;
      // each part is stroked in ink first, slightly wider, then in colour: a thin outline that also
      // separates the front limbs from the body
      // (style.rim: a coloured line just inside the ink outline, rimW wide)
      const rw = st.rim ? (st.rimW || 2.4) * s : 0;
      const part = (path, c) => {
        if (rw) { ctx.strokeStyle = INK; ctx.lineWidth = ow + rw; path(); ctx.stroke(); }
        ctx.strokeStyle = st.rim || INK; ctx.lineWidth = ow; path(); ctx.stroke();
        ctx.strokeStyle = c; ctx.lineWidth = w; path(); ctx.stroke();
      };
      ctx.globalAlpha = alpha;
      // a stickman can have a different colour on every limb (style.parts: armF, armB, legF, legB, torso, head)
      const PT = !fl && st.parts;
      const armB = () => { ctx.beginPath(); ctx.moveTo(J.sh.x, J.sh.y); ctx.lineTo(J.eB.x, J.eB.y); ctx.lineTo(J.hB.x, J.hB.y); };
      const legB = () => { ctx.beginPath(); ctx.moveTo(J.hip.x, J.hip.y); ctx.lineTo(J.kB.x, J.kB.y); ctx.lineTo(J.fB.x, J.fB.y); };
      // back limbs
      if (PT) { part(armB, PT.armB); part(legB, PT.legB); }
      else part(() => {
        ctx.beginPath();
        ctx.moveTo(J.sh.x, J.sh.y); ctx.lineTo(J.eB.x, J.eB.y); ctx.lineTo(J.hB.x, J.hB.y);
        ctx.moveTo(J.hip.x, J.hip.y); ctx.lineTo(J.kB.x, J.kB.y); ctx.lineTo(J.fB.x, J.fB.y);
      }, colB);
      // things held in / worn on the back hand (gauntlets...) sit between back arm and body
      if (decor.mid && !o.noDecor) decor.mid(ctx, this, J, alpha);
      ctx.globalAlpha = alpha;
      // torso + front leg
      if (PT) {
        part(() => { ctx.beginPath(); ctx.moveTo(J.hip.x, J.hip.y); ctx.lineTo(J.kF.x, J.kF.y); ctx.lineTo(J.fF.x, J.fF.y); }, PT.legF);
        part(() => { ctx.beginPath(); ctx.moveTo(J.neck.x, J.neck.y); ctx.lineTo(J.hip.x, J.hip.y); }, PT.torso);
      } else part(() => {
        ctx.beginPath();
        ctx.moveTo(J.neck.x, J.neck.y); ctx.lineTo(J.hip.x, J.hip.y);
        ctx.lineTo(J.kF.x, J.kF.y); ctx.lineTo(J.fF.x, J.fF.y);
      }, col);
      // head (noHead: torn off, see BRINGER's kill)
      if (o.noHead) { /* nothing above the neck */ }
      else if (st.hollow) {
        // a hollow head (style.hollow = ring thickness): just the rim, and you can see straight through it
        const hw = st.hollow * s, e = (ow - w) / 2, rr = SK.head * s - hw / 2;
        ctx.strokeStyle = INK; ctx.lineWidth = hw + 2 * e;
        ctx.beginPath(); ctx.arc(J.head.x, J.head.y, rr, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = PT ? PT.head : col; ctx.lineWidth = hw;
        ctx.beginPath(); ctx.arc(J.head.x, J.head.y, rr, 0, Math.PI * 2); ctx.stroke();
      } else {
        if (rw) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(J.head.x, J.head.y, SK.head * s + (ow + rw - w) / 2, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = st.rim || INK;
        ctx.beginPath();
        ctx.arc(J.head.x, J.head.y, SK.head * s + (ow - w) / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PT ? PT.head : col;
        ctx.beginPath();
        ctx.arc(J.head.x, J.head.y, SK.head * s, 0, Math.PI * 2);
        ctx.fill();
      }
      if (decor.hair && !o.noDecor && !o.noHead) decor.hair(ctx, this, J, alpha);
      if (this.def.trailRGB) {
        this.trailA.draw(ctx, this.def.trailRGB);
        this.trailB.draw(ctx, this.def.trailRGB);
      }
      ctx.globalAlpha = alpha;
      if (decor.weapon && !o.noDecor) decor.weapon(ctx, this, J, alpha);
      // front arm (fx.arm.armF.hide: a move is drawing it instead)
      ctx.globalAlpha = alpha;
      if (!(this.fx.arm && this.fx.arm.armF && this.fx.arm.armF.hide)) part(() => {
        ctx.beginPath();
        ctx.moveTo(J.sh.x, J.sh.y); ctx.lineTo(J.eF.x, J.eF.y); ctx.lineTo(J.hF.x, J.hF.y);
      }, PT ? PT.armF : col);
      if (decor.front && !o.noDecor) decor.front(ctx, this, J, alpha);
      ctx.globalAlpha = 1;
    }
  }
  SL.Puppet = Puppet;

  // ---------------- shared decor helpers ----------------
  /** a flat throwing knife pointing along +x, s ~ length/2 (ink handle, steel blade with a red edge) */
  SL.drawKnife = function (ctx, s) {
    ctx.lineJoin = 'round';
    ctx.fillStyle = INK;
    ctx.fillRect(-s * 1.05, -s * 0.13, s * 0.75, s * 0.26);
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, -s * 0.24); ctx.lineTo(s * 1.05, 0); ctx.lineTo(-s * 0.32, s * 0.24);
    ctx.closePath();
    ctx.fillStyle = '#e9e6e1';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.2, s * 0.12);
    ctx.stroke();
    ctx.strokeStyle = '#e0283d';
    ctx.lineWidth = Math.max(1, s * 0.08);
    ctx.beginPath(); ctx.moveTo(-s * 0.2, s * 0.12); ctx.lineTo(s * 0.85, s * 0.02); ctx.stroke();
  };

  /** classic stick sword: thin ink line with a light edge, guard and hilt */
  SL.drawIceBlade = function (ctx, pup, J, alpha) {
    const a = pup.bladeA * alpha;
    if (a <= 0.02) return;
    const s = J.s;
    const hx = J.hF.x, hy = J.hF.y, tx = J.tip.x, ty = J.tip.y;
    const dx = tx - hx, dy = ty - hy, L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L, px = -uy, py = ux;
    ctx.globalAlpha = a;
    ctx.lineCap = 'round';
    if (pup.fx.bladeGlow) {
      ctx.globalAlpha = a * 0.3;
      ctx.strokeStyle = pup.style.color;
      ctx.lineWidth = 9 * s;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.globalAlpha = a;
    }
    // hilt
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4 * s;
    ctx.beginPath(); ctx.moveTo(hx - ux * 8 * s, hy - uy * 8 * s); ctx.lineTo(hx + ux * 3 * s, hy + uy * 3 * s); ctx.stroke();
    // guard
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.moveTo(hx + ux * 3 * s + px * 5 * s, hy + uy * 3 * s + py * 5 * s);
    ctx.lineTo(hx + ux * 3 * s - px * 5 * s, hy + uy * 3 * s - py * 5 * s);
    ctx.stroke();
    // blade
    ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(hx + ux * 4 * s, hy + uy * 4 * s); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = '#dff1fb';
    ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.moveTo(hx + ux * 6 * s, hy + uy * 6 * s); ctx.lineTo(tx - ux * 3 * s, ty - uy * 3 * s); ctx.stroke();
    ctx.globalAlpha = 1;
  };
})();
