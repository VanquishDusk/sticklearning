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
        vx += (-facing * 520 + Math.sin(t * 7 + i * 0.7) * 380) * dt2;
        vy += (900 * this.lift + Math.cos(t * 5.3 + i * 0.9) * 500) * dt2;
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
        const w = this.w * s * (1 - (i / P.length) * 0.75) * 0.5;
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
  class Trail {
    constructor(life) { this.pts = []; this.life = life || 0.13; }
    push(ax, ay, bx, by) {
      this.pts.push({ ax, ay, bx, by, t: 0 });
      if (this.pts.length > 24) this.pts.shift();
    }
    update(dt) {
      for (const p of this.pts) p.t += dt;
      while (this.pts.length && this.pts[0].t > this.life) this.pts.shift();
    }
    clear() { this.pts.length = 0; }
    draw(ctx, rgb, core) {
      const P = this.pts;
      if (P.length < 2) return;
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1], b = P[i];
        const k = 1 - b.t / this.life;
        ctx.globalAlpha = Math.max(0, k) * 0.55;
        ctx.fillStyle = 'rgb(' + rgb + ')';
        ctx.beginPath();
        ctx.moveTo(a.ax, a.ay);
        ctx.lineTo(a.bx, a.by);
        ctx.lineTo(b.bx, b.by);
        ctx.lineTo(b.ax, b.ay);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = 'rgb(' + (core || '255,255,255') + ')';
      ctx.lineCap = 'round';
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1], b = P[i];
        const k = 1 - b.t / this.life;
        ctx.globalAlpha = Math.max(0, k) * 0.9;
        ctx.lineWidth = 3 * k + 0.5;
        ctx.beginPath();
        ctx.moveTo(a.bx, a.by);
        ctx.lineTo(b.bx, b.by);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  SL.Trail = Trail;

  const JN = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip'];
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
    ctx.arc(J.head.x, J.head.y, SK.head * s, 0, Math.PI * 2);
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
      this.trailA = new Trail(0.13);
      this.trailB = new Trail(0.13);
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
      if (this.trailOn) {
        const tr = this.trailOn;
        if (tr === 'blade') this.trailA.push(J.hF.x, J.hF.y, J.tip.x, J.tip.y);
        else if (tr === 'handF') this.trailA.push(U.lerp(J.eF.x, J.hF.x, 0.5), U.lerp(J.eF.y, J.hF.y, 0.5), J.hF.x, J.hF.y);
        else if (tr === 'handB') this.trailA.push(U.lerp(J.eB.x, J.hB.x, 0.5), U.lerp(J.eB.y, J.hB.y, 0.5), J.hB.x, J.hB.y);
        else if (tr === 'footF') this.trailA.push(U.lerp(J.kF.x, J.fF.x, 0.45), U.lerp(J.kF.y, J.fF.y, 0.45), J.fF.x, J.fF.y);
        else if (tr === 'footB') this.trailA.push(U.lerp(J.kB.x, J.fB.x, 0.45), U.lerp(J.kB.y, J.fB.y, 0.45), J.fB.x, J.fB.y);
        else if (tr === 'feet') {
          this.trailA.push(U.lerp(J.kF.x, J.fF.x, 0.45), U.lerp(J.kF.y, J.fF.y, 0.45), J.fF.x, J.fF.y);
          this.trailB.push(U.lerp(J.kB.x, J.fB.x, 0.45), U.lerp(J.kB.y, J.fB.y, 0.45), J.fB.x, J.fB.y);
        }
      }
      if (this.flash > 0) this.flash -= dt;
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
    }

    /** draw. o: {sil: color, alpha, noDecor} */
    draw(ctx, o) {
      o = o || {};
      const J = this.J, st = this.style, s = J.s;
      const alpha = (o.alpha === undefined ? 1 : o.alpha) * this.alpha;
      if (alpha <= 0.01) return;
      if (o.sil) {
        SL.drawSil(ctx, J, o.sil, st.width + 1.5, alpha, !!this.def.blade && this.bladeA > 0.1);
        return;
      }
      const decor = this.def.decor || {};
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (decor.back && !o.noDecor) decor.back(ctx, this, J, alpha);
      // aura glow
      if (this.glow > 0.01) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, this.glow) * 0.55 * alpha;
        const cx = (J.hip.x + J.neck.x) / 2, cy = (J.hip.y + J.neck.y) / 2;
        const R = 78 * s * (1 + this.glow * 0.3);
        ctx.drawImage(SL.glow(st.glowRGB, false), cx - R, cy - R * 1.2, R * 2, R * 2.4);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.globalAlpha = alpha;
      const fl = this.flash > 0;
      const body = fl ? '#ffffff' : st.body, rim = fl ? '#ffffff' : st.rim;
      const bodyB = fl ? '#ffffff' : st.bodyBack, rimB = fl ? '#ffe0e0' : st.rimBack;
      const w = st.width * s, rw = w + 3.4 * s;
      const limb = (a, b, c, rc, bc) => {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y);
        ctx.strokeStyle = rc; ctx.lineWidth = rw; ctx.stroke();
        ctx.strokeStyle = bc; ctx.lineWidth = w; ctx.stroke();
      };
      limb(J.sh, J.eB, J.hB, rimB, bodyB);
      limb(J.hip, J.kB, J.fB, rimB, bodyB);
      // torso
      ctx.beginPath();
      ctx.moveTo(J.hip.x, J.hip.y); ctx.lineTo(J.neck.x, J.neck.y);
      ctx.strokeStyle = rim; ctx.lineWidth = rw * 1.08; ctx.stroke();
      ctx.strokeStyle = body; ctx.lineWidth = w * 1.1; ctx.stroke();
      limb(J.hip, J.kF, J.fF, rim, body);
      // head
      if (decor.hair && !o.noDecor) decor.hair(ctx, this, J, alpha);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = rim;
      ctx.beginPath(); ctx.arc(J.head.x, J.head.y, (SK.head + 1.8) * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(J.head.x, J.head.y, SK.head * s, 0, Math.PI * 2); ctx.fill();
      // anime eye
      const ex = J.head.x + J.fw.x * 4.2 * s - J.up.x * 0.6 * s, ey = J.head.y + J.fw.y * 4.2 * s - J.up.y * 0.6 * s;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * Math.min(1, 0.5 * this.eyeGlow);
      const gr = 13 * s * (0.7 + 0.4 * this.eyeGlow);
      ctx.drawImage(SL.glow(st.eyeRGB, true), ex - gr, ey - gr, gr * 2, gr * 2);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = st.eye;
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.moveTo(ex - J.fw.x * 2.8 * s + J.up.x * 1.3 * s, ey - J.fw.y * 2.8 * s + J.up.y * 1.3 * s);
      ctx.lineTo(ex + J.fw.x * 2.6 * s - J.up.x * 0.2 * s, ey + J.fw.y * 2.6 * s - J.up.y * 0.2 * s);
      ctx.stroke();
      // trails behind front arm
      if (this.def.trailRGB) {
        this.trailA.draw(ctx, this.def.trailRGB, this.def.trailCore);
        this.trailB.draw(ctx, this.def.trailRGB, this.def.trailCore);
        ctx.globalAlpha = alpha;
      }
      if (decor.weapon && !o.noDecor) decor.weapon(ctx, this, J, alpha);
      ctx.globalAlpha = alpha;
      limb(J.sh, J.eF, J.hF, rim, body);
      if (decor.front && !o.noDecor) decor.front(ctx, this, J, alpha);
      ctx.globalAlpha = 1;
    }
  }
  SL.Puppet = Puppet;

  // ---------------- shared decor helpers ----------------
  /** flickering flame hair */
  SL.drawFlameHair = function (ctx, pup, J, alpha, intensity) {
    const s = J.s, t = pup.t, f = J.facing;
    const hx = J.head.x, hy = J.head.y;
    const inten = intensity || 1;
    ctx.globalCompositeOperation = 'lighter';
    const tongues = 5;
    for (let i = 0; i < tongues; i++) {
      const fi = i / (tongues - 1);
      // spread from top-front to back
      const ang = -0.25 - fi * 1.35;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      // direction mixing up and backward
      const dx = J.up.x * ca - J.fw.x * sa * -1, dy = J.up.y * ca - J.fw.y * sa * -1;
      const bx = hx + dx * SK.head * 0.75 * s, by = hy + dy * SK.head * 0.75 * s;
      const len = (15 + 10 * Math.sin(fi * 3.1) + 5 * U.noise(t * 7 + i * 3.3)) * s * inten;
      const sway = U.noise(t * 6 + i * 1.7) * 5 * s;
      // tongues lean back (away from facing) and up
      const tx = bx + dx * len * 0.65 - f * len * 0.55 + sway, ty = by + dy * len * 0.65 - len * 0.45;
      const px = -dy, py = dx;
      const bw = 5 * s;
      ctx.globalAlpha = alpha * 0.9;
      const g = ctx.createLinearGradient(bx, by, tx, ty);
      g.addColorStop(0, 'rgba(255,240,170,0.95)');
      g.addColorStop(0.35, 'rgba(255,150,30,0.9)');
      g.addColorStop(1, 'rgba(230,40,10,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx + px * bw, by + py * bw);
      ctx.quadraticCurveTo((bx + tx) / 2 + px * bw * 1.2, (by + ty) / 2 + py * bw * 1.2, tx, ty);
      ctx.quadraticCurveTo((bx + tx) / 2 - px * bw * 0.6, (by + ty) / 2 - py * bw * 0.6, bx - px * bw, by - py * bw);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = alpha * 0.5 * inten;
    const R = 30 * s * inten;
    ctx.drawImage(SL.glow('255,120,30', false), hx - R - f * 6 * s, hy - R - 8 * s, R * 2, R * 2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
  };

  /** sharp crystal hair */
  SL.drawCrystalHair = function (ctx, pup, J, alpha) {
    const s = J.s, f = J.facing;
    const hx = J.head.x, hy = J.head.y;
    const shards = [
      { a: -0.15, len: 15, w: 4.5 },
      { a: -0.75, len: 22, w: 5.5 },
      { a: -1.3, len: 19, w: 5 },
      { a: -1.85, len: 13, w: 4 },
    ];
    ctx.globalAlpha = alpha;
    for (const sh of shards) {
      const ca = Math.cos(sh.a), sa = Math.sin(sh.a);
      const dx = J.up.x * ca + J.fw.x * sa, dy = J.up.y * ca + J.fw.y * sa;
      const bx = hx + dx * SK.head * 0.6 * s, by = hy + dy * SK.head * 0.6 * s;
      const tx = bx + dx * sh.len * s - f * 3 * s, ty = by + dy * sh.len * s - 2 * s;
      const px = -dy * sh.w * s, py = dx * sh.w * s;
      const g = ctx.createLinearGradient(bx, by, tx, ty);
      g.addColorStop(0, '#5fb8ff');
      g.addColorStop(1, '#f4fdff');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx + px, by + py);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx - px, by - py);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(20,60,120,0.35)';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx - px, by - py);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1.1 * s;
      ctx.beginPath();
      ctx.moveTo(bx + px, by + py);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx - px, by - py);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.35;
    const R = 26 * s;
    ctx.drawImage(SL.glow('120,210,255', false), hx - R - f * 6 * s, hy - R - 6 * s, R * 2, R * 2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
  };

  /** crystalline katana from front hand to tip */
  SL.drawIceBlade = function (ctx, pup, J, alpha) {
    const a = pup.bladeA * alpha;
    if (a <= 0.02) return;
    const s = J.s;
    const hx = J.hF.x, hy = J.hF.y, tx = J.tip.x, ty = J.tip.y;
    const dx = tx - hx, dy = ty - hy, L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L, px = -uy, py = ux;
    const bx = hx - ux * 7 * s, by = hy - uy * 7 * s; // hilt end
    // hilt
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#0e2340';
    ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(hx + ux * 3 * s, hy + uy * 3 * s); ctx.stroke();
    // guard
    ctx.strokeStyle = '#bff0ff';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(hx + ux * 3 * s + px * 5 * s, hy + uy * 3 * s + py * 5 * s);
    ctx.lineTo(hx + ux * 3 * s - px * 5 * s, hy + uy * 3 * s - py * 5 * s);
    ctx.stroke();
    // glow
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a * (0.35 + 0.35 * (pup.fx.bladeGlow || 0));
    const mx = (hx + tx) / 2, my = (hy + ty) / 2, R = L * 0.75;
    ctx.drawImage(SL.glow('120,210,255', false), mx - R, my - R, R * 2, R * 2);
    ctx.globalCompositeOperation = 'source-over';
    // blade body
    const b0x = hx + ux * 4 * s, b0y = hy + uy * 4 * s, w = 3.2 * s;
    const g = ctx.createLinearGradient(b0x, b0y, tx, ty);
    g.addColorStop(0, 'rgba(150,220,255,0.95)');
    g.addColorStop(0.7, 'rgba(225,250,255,0.95)');
    g.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.globalAlpha = a;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(b0x + px * w, b0y + py * w);
    ctx.lineTo(tx - ux * 6 * s + px * w * 0.8, ty - uy * 6 * s + py * w * 0.8);
    ctx.lineTo(tx, ty);
    ctx.lineTo(b0x - px * w * 0.4, b0y - py * w * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 1 * s;
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
})();
