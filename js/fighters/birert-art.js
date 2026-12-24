/* =====================================================================
   BIRERT — how he looks (how he fights: birert.js)
   He's the only one here with a third dimension, so he gets a small 3D
   renderer: solid meshes you can turn, a body that can be turned on the
   spot (every joint has a depth), gizmos, and the lens of the camera.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, INK = SL.INK, SK = SL.SK, E = U.ease;
  const { min, max, abs, sin, cos, PI, hypot } = Math, TAU = PI * 2;
  const G_HI = '#f1f2f5', G_LT = '#d3d5db', G_MID = '#a0a3ab', G_DK = '#666870', G_DEEP = '#45474e', POLY_RGB = '170,174,184', WIRE = '#ffa63d', WIRE_RGB = '255,166,61';
  /** the colours everything he makes comes in (a skin can bring its own: def.BR) */
  const PAL = { ramp: [G_DEEP, G_DK, G_MID, G_LT, G_HI], wire: WIRE, wrgb: WIRE_RGB, shard: POLY_RGB, joint: ['#ffe2b0', '#ffa63d', '#a85a10'] };
  const pal = (f) => { const d = f && (f.def || f); return (d && d.BR) || PAL; };
  const AX = { x: '#ff4b55', y: '#7fd13b', z: '#3f8cff' };
  const rnd = (i, s) => { const v = sin(i * 127.1 + (s || 0) * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };

  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.06, -0.05, 0.35, 1.7, -0.3, 1.6, 0.4, -0.5, -0.35, -0.35), guard: P(0.12, 0.05, 0.6, 2.2, 0.2, 2.3, 0.5, -0.6, -0.45, -0.4),
    jab0: P(0.02, 0, -0.5, 2.1, 0.2, 1.8, 0.5, -0.6, -0.4, -0.3), jab1: P(0.36, 0.05, 1.62, 0.02, -0.7, 1.7, 0.8, -0.7, -0.7, -0.15),
    hook0: P(0.2, 0.05, 0.4, 1.8, -0.9, 1.6, 0.5, -0.6, -0.5, -0.3), hook1: P(0.4, 0.1, -0.6, 1.5, 1.7, 0.15, 0.8, -0.7, -0.6, -0.15),
    spin0: P(0.1, 0, 1.0, 1.2, -1.0, 1.2, 0.9, -1.6, -0.3, -0.4), spin1: P(-0.35, -0.15, 1.3, 0.4, -1.6, 0.4, 1.75, -0.05, -0.25, -0.2),
    up0: P(0.45, 0.2, -0.7, 0.9, 0.7, 1.7, 1.1, -1.5, -0.2, -1.1), up1: P(-0.25, -0.35, 2.95, 0.05, -0.5, 1.2, 0.35, -0.2, -0.5, -0.1),
    airA: P(0.15, 0, 1.4, 1.2, -1.2, 1.0, 1.3, -2.0, -0.4, -1.1), airB: P(0.4, 0.2, 1.9, 0.4, -1.5, 0.4, 0.9, -0.05, -0.2, -1.5, 0.3),
    air1: P(0.35, 0.1, 1.6, 0.05, -1.0, 1.2, 0.8, -1.4, -0.5, -1.0), air2: P(-0.3, 0, 1.5, 0.2, -1.6, 0.2, 1.65, -0.05, 0.4, -1.7), air3W: P(-0.35, -0.3, 2.9, 0.5, 2.7, 0.6, 0.9, -1.7, 0.2, -1.4), air3: P(0.75, 0.3, 0.9, 0.1, 0.8, 0.2, 0.5, -1.4, -0.3, -1.3),
    push: P(0.35, 0.05, 1.55, 0.05, 1.4, 0.05, 0.8, -0.6, -0.6, -0.2), extrude: P(0.25, 0, 1.57, 0, -0.6, 1.4, 0.7, -0.5, -0.55, -0.2), extUp: P(-0.1, -0.35, 2.3, 0.1, -0.5, 1.3, 0.6, -0.4, -0.5, -0.2), extBack: P(-0.2, -0.1, 1.2, 1.6, -0.4, 1.4, 0.5, -0.4, -0.45, -0.3),
    summon: P(-0.1, -0.35, 2.8, 0.2, 2.6, 0.3, 0.35, -0.3, -0.3, -0.2), grab: P(0.3, 0.1, 1.5, 0.3, 1.2, 0.5, 0.6, -0.6, -0.5, -0.3), haul: P(-0.3, -0.1, 0.9, 1.9, 0.5, 1.9, 0.7, -0.9, -0.5, -0.2), shove: P(0.45, 0.1, 1.62, 0.0, 1.45, 0.1, 0.9, -0.7, -0.75, -0.1),
    twist: P(0.1, 0, 1.0, 1.5, 0.6, 1.7, 0.5, -0.6, -0.4, -0.3), pinch0: P(0.05, -0.1, 2.3, 0.4, 0.5, 0.4, 0.6, -0.6, -0.5, -0.3), pinch1: P(0.3, 0.1, 1.5, 0.35, 1.35, 0.35, 0.7, -0.8, -0.5, -0.4),
    key: P(-0.05, -0.1, 2.3, 0.6, -0.8, 1.2, 0.3, -0.4, -0.3, -0.25), tpose: P(0, 0, 1.57, 0, -1.57, 0, 0.12, 0, -0.12, 0), step: P(0.05, 0, 0.6, 1.4, -0.6, 1.4, 0.7, -0.9, -0.5, -0.5), palm: P(0.4, 0.05, 1.6, 0.0, -0.8, 1.0, 0.9, -0.6, -0.8, -0.1), punt: P(-0.4, -0.05, -0.9, 0.6, 1.1, 0.5, 1.85, 0.0, -0.2, -0.15), dash: P(0.55, 0.1, -0.9, 0.7, 0.7, 1.3, 0.9, -1.0, -0.9, -0.5),
    kneel: P(0.3, 0.2, 0.9, 1.5, 0.8, 1.6, 1.4, -1.5, 0.05, -1.65), sit: P(0.15, -0.2, 0.7, 1.4, 0.5, 1.4, 1.5, -1.4, 1.3, -1.2), wave: P(-0.05, -0.3, 2.9, 0.9, -0.3, 1.4, 0.35, -0.4, -0.3, -0.2),
    victory: P(-0.05, -0.2, 1.57, 0, -1.57, 0, 0.12, 0, -0.12, 0), cutin: P(0.25, 0, 1.57, 0, -0.6, 1.4, 0.7, -0.5, -0.55, -0.2), charge: P(0.15, 0.1, 1.2, 1.4, 1.0, 1.6, 0.6, -0.8, -0.5, -0.4), portrait: P(0.02, -0.05, 0.35, 1.7, -0.3, 1.6, 0.1, -0.05, -0.1, -0.05),
    splat: P(0, -0.1, 2.35, 0.55, -2.5, -0.5, 1.0, -1.3, -0.75, 0.9),
  };

  // =====================================================================
  // MESHES. x right, y down, z out of the screen
  // =====================================================================
  const quad = (a, b, c, d, o) => ({ i: [a, b, c, d], o });
  const cubeG = { V: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], F: [quad(0, 1, 2, 3, [0, 0, -1]), quad(4, 5, 6, 7, [0, 0, 1]), quad(0, 1, 5, 4, [0, -1, 0]), quad(3, 2, 6, 7, [0, 1, 0]), quad(0, 3, 7, 4, [-1, 0, 0]), quad(1, 2, 6, 5, [1, 0, 0])] };
  const ballG = (() => { const V = [], F = [], n = 12, m = 7; for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = (j / m) * PI; V.push([cos(a) * sin(b), -cos(b), sin(a) * sin(b)]); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU, b = ((j + 0.5) / m) * PI; F.push(quad(j * n + i, j * n + ((i + 1) % n), (j + 1) * n + ((i + 1) % n), (j + 1) * n + i, [cos(a) * sin(b), -cos(b), sin(a) * sin(b)])); } return { V, F }; })();
  const coneG = (() => { const V = [[0, -1, 0]], F = [], n = 12, base = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; V.push([cos(a), 1, sin(a)]); base.push(i + 1); } for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU; F.push({ i: [0, i + 1, ((i + 1) % n) + 1], o: [cos(a), -0.5, sin(a)] }); } F.push({ i: base, o: [0, 1, 0] }); return { V, F }; })();
  const ringG = (() => { const V = [], F = [], n = 16, m = 7, r = 0.27; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = (i / n) * TAU, b = (j / m) * TAU, q = 1 + r * cos(b); V.push([cos(a) * q, r * sin(b), sin(a) * q]); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = ((i + 0.5) / n) * TAU, b = ((j + 0.5) / m) * TAU, i2 = (i + 1) % n, j2 = (j + 1) % m; F.push(quad(i * m + j, i2 * m + j, i2 * m + j2, i * m + j2, [cos(a) * cos(b), sin(b), sin(a) * cos(b)])); } return { V, F, sort: true }; })();
  const G = { cube: cubeG, ball: ballG, cone: coneG, ring: ringG };
  /** a rotation: turned (yaw), then tipped towards us (pitch), then rolled */
  function rot(yaw, pitch, roll) {
    const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch || 0), sp = sin(pitch || 0), cr = cos(roll || 0), sr = sin(roll || 0);
    // roll about z in the mesh's own space, then yaw about y, then the camera's pitch about x
    return (v) => { const x0 = v[0] * cr - v[1] * sr, y0 = v[0] * sr + v[1] * cr, z0 = v[2], x1 = x0 * cy + z0 * sy, z1 = -x0 * sy + z0 * cy; return [x1, y0 * cp + z1 * sp, -y0 * sp + z1 * cp]; };
  }
  const RGB = new Map(), rgb = (h) => { let c = RGB.get(h); if (!c) { c = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; RGB.set(h, c); } return c; };
  const shade = (ramp, k) => { const q = U.clamp(k, 0, 0.999) * (ramp.length - 1), i = Math.floor(q), u = q - i, a = rgb(ramp[i]), b = rgb(ramp[i + 1]); return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * u) + ',' + Math.round(a[1] + (b[1] - a[1]) * u) + ',' + Math.round(a[2] + (b[2] - a[2]) * u) + ')'; };
  const LT = [-0.5, -0.76, 0.42];
  /** draw a mesh. S: size, or [x, y, z]; R: rot(); o: { wire: only its edges, edges: those as well, sel: an outline, lw } */
  function mesh(ctx, g, x, y, S, R, B, o) {
    B = B || PAL; o = o || {}; const s = Array.isArray(S) ? S : [S, S, S], lw = o.lw || 2.6, pts = g.V.map((v) => { const p = R([v[0] * s[0], v[1] * s[1], v[2] * s[2]]), k = 760 / (760 - p[2]); return [x + p[0] * k, y + p[1] * k, p[2]]; }), L = [];
    for (const f of g.F) {
      const n0 = R([f.o[0] / s[0], f.o[1] / s[1], f.o[2] / s[2]]), l = hypot(n0[0], n0[1], n0[2]) || 1; if (n0[2] / l < 0.001 && !o.wire) continue; let z = 0; for (const i of f.i) z += pts[i][2]; L.push({ i: f.i, z: z / f.i.length, l: (n0[0] * LT[0] + n0[1] * LT[1] + n0[2] * LT[2]) / l });
    }
    const path = (i) => { ctx.moveTo(pts[i[0]][0], pts[i[0]][1]); for (let k = 1; k < i.length; k++) ctx.lineTo(pts[i[k]][0], pts[i[k]][1]); ctx.closePath(); };
    ctx.save(); ctx.lineJoin = 'round'; if (o.a !== undefined) ctx.globalAlpha *= o.a;
    if (o.wire) { ctx.beginPath(); for (const f of L) path(f.i); ctx.strokeStyle = INK; ctx.globalAlpha *= 0.5; ctx.lineWidth = lw + 1.6; ctx.stroke(); ctx.globalAlpha *= 2; ctx.strokeStyle = B.wire; ctx.lineWidth = lw * 0.62; ctx.stroke(); ctx.restore(); return; }
    ctx.beginPath(); for (const f of L) path(f.i); if (o.sel) { ctx.strokeStyle = B.wire; ctx.lineWidth = lw * 2 + 5; ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = lw * 2; ctx.stroke();
    if (g.sort) L.sort((a, b) => a.z - b.z); ctx.lineWidth = 0.9;
    for (const f of L) { const c = o.flash ? '#ffffff' : shade(B.ramp, 0.46 + 0.56 * f.l); ctx.fillStyle = ctx.strokeStyle = c; ctx.beginPath(); path(f.i); ctx.fill(); ctx.stroke(); }
    if (o.edges) { ctx.beginPath(); for (const f of L) path(f.i); ctx.strokeStyle = B.wire; ctx.lineWidth = 1.2; ctx.globalAlpha *= o.edges; ctx.stroke(); } else if (g === cubeG) { ctx.beginPath(); for (const f of L) path(f.i); ctx.strokeStyle = INK; ctx.lineWidth = lw * 0.62; ctx.stroke(); }
    ctx.restore();
  }
  const TILT = 0.3;
  /** a box from the front: w x h, with its top and its right side showing (the old drawing, still used by the finishers and the extrusion) */
  function box3(ctx, cx, cy, w, h, d, a, wire, B) {
    B = B || PAL; const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, dx = d * 0.7, dy = -d * 0.6, R = B.ramp;
    ctx.save(); ctx.globalAlpha *= a === undefined ? 1 : a; ctx.lineJoin = 'round';
    const top = () => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1 + dx, y0 + dy); ctx.lineTo(x0 + dx, y0 + dy); ctx.closePath(); }, side = () => { ctx.beginPath(); ctx.moveTo(x1, y0); ctx.lineTo(x1 + dx, y0 + dy); ctx.lineTo(x1 + dx, y1 + dy); ctx.lineTo(x1, y1); ctx.closePath(); }, front = () => { ctx.beginPath(); ctx.rect(x0, y0, w, h); };
    if (wire) { ctx.strokeStyle = B.wire; ctx.lineWidth = 2; top(); ctx.stroke(); side(); ctx.stroke(); front(); ctx.stroke(); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x0 + dx, y0 + dy); ctx.lineTo(x0 + dx, y1 + dy); ctx.lineTo(x1 + dx, y1 + dy); ctx.moveTo(x0 + dx, y1 + dy); ctx.lineTo(x0, y1); ctx.stroke(); } else {
      ctx.fillStyle = R[4]; top(); ctx.fill(); ctx.fillStyle = R[1]; side(); ctx.fill(); const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, R[3]); g.addColorStop(1, R[2]); ctx.fillStyle = g; front(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; top(); ctx.stroke(); side(); ctx.stroke(); front(); ctx.stroke();
    }
    ctx.restore();
  }

  // =====================================================================
  // HIS BODY
  // =====================================================================
  const LX = -0.6, LY = -0.8; // the light: top left, always. It's in his settings
  // polished: a bright sky, a hard dark horizon, and warm ground under it
  const CHROME = [[0, '#ffffff'], [0.2, '#cfe6ff'], [0.42, '#6f93c8'], [0.5, '#1d2438'], [0.58, '#8b6a48'], [0.82, '#ffe3b6'], [1, '#9c8062']];
  const stops = (g, B, ch) => { if (ch) for (const c of CHROME) g.addColorStop(c[0], c[1]); else { const R = B.ramp; g.addColorStop(0, R[3]); g.addColorStop(0.22, R[4]); g.addColorStop(0.5, R[2]); g.addColorStop(0.85, R[1]); g.addColorStop(1, R[0]); } return g; };
  /** a shaded cylinder from a to b, wa wide at one end and wb at the other */
  function cyl(ctx, ax, ay, bx, by, wa, s, white, B, ch, wb) {
    B = B || PAL; wb = wb || wa; const dx = bx - ax, dy = by - ay, L = hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; let px = nx, py = ny; if (px * LX + py * LY < 0) { px = -px; py = -py; }
    const shape = (g) => { const a = wa / 2 + g, b = wb / 2 + g, t = Math.atan2(ny, nx); ctx.beginPath(); ctx.arc(ax, ay, a, t, t + PI); ctx.arc(bx, by, b, t + PI, t + TAU); ctx.closePath(); };
    ctx.fillStyle = INK; shape(1.3 * s); ctx.fill(); const mx = (ax + bx) / 2, my = (ay + by) / 2, h = max(wa, wb) / 2; ctx.fillStyle = white ? '#ffffff' : stops(ctx.createLinearGradient(mx + px * h, my + py * h, mx - px * h, my - py * h), B, ch); shape(0); ctx.fill();
  }
  function ball(ctx, x, y, rx, s, white, ry, rt, B, ch) {
    B = B || PAL; ry = ry || rx; ctx.save(); ctx.translate(x, y); if (rt) ctx.rotate(rt); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, rx + 1.3 * s, ry + 1.3 * s, 0, 0, TAU); ctx.fill();
    if (white) ctx.fillStyle = '#ffffff'; else {
      const c = cos(-(rt || 0)), n = sin(-(rt || 0)), lx = LX * c - LY * n, ly = LX * n + LY * c, r = max(rx, ry);
      if (ch) ctx.fillStyle = stops(ctx.createLinearGradient(lx * 0.3 * r, -r, -lx * 0.3 * r, r), B, true); else { const g = ctx.createRadialGradient(lx * rx * 0.45, ly * ry * 0.45, 0, 0, 0, r * 1.05), R = B.ramp; g.addColorStop(0, R[4]); g.addColorStop(0.35, R[3]); g.addColorStop(0.75, R[2]); g.addColorStop(1, R[1]); ctx.fillStyle = g; }
    }
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  /** how far each part of him is from the middle, towards us */
  const DEEP = { shF: 9, eF: 10, hF: 8, shB: -9, eB: -10, hB: -8, hiF: 5, kF: 6, fF: 6, hiB: -5, kB: -6, fB: -6, neck: 0, head: 0, hip: 0 };
  const YAW = 0.5;
  /** his joints, with him turned: 0 is side on, half a turn's a half turn, and more than nothing shows us his face */
  function turn(J, yaw, flat) {
    const w0 = 1 - (flat || 0), s = J.s, f = J.facing || 1, c = cos(yaw), n = sin(yaw), ox = J.hip.x, T = { s, facing: f, up: J.up, fw: J.fw, yaw }, put = (k, p) => { const dx = p.x - ox, w = DEEP[k] * w0 * s, z = w * c + dx * f * n; T[k] = { x: ox + dx * c - f * w * n, y: p.y - z * 0.05, z, k: 1 + U.clamp(z / (150 * s), -0.3, 0.7) }; };
    for (const k of ['neck', 'head', 'hip', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) put(k, J[k]); put('shF', J.sh); put('shB', J.sh); put('hiF', J.hip); put('hiB', J.hip); return T;
  }
  const yawOf = (pup) => { const X = pup.fx || {}; return X.yaw === undefined ? YAW : YAW * (X.yk === undefined ? 1 : X.yk) + X.yaw; };
  /** how much of a T-pose this is. In one of those his arms go out to his sides, so it's the front of him we're looking at */
  const tee = (J) => { const a = (J.hF.x - J.sh.x) / J.s, b = (J.hB.x - J.sh.x) / J.s; return a * b < 0 && abs(J.hF.y - J.hB.y) < 22 * J.s ? U.clamp((min(abs(a), abs(b)) - 29) / 8, 0, 1) : 0; };
  /** him, solid, from whatever side you like */
  function body(ctx, pup, J0, alpha) {
    const X = pup.fx || {}, B = pal(pup.def || pup), fl = tee(J0), J = turn(J0, X.yaw === undefined ? YAW * (1 - fl) : yawOf(pup) - YAW * fl * (X.yk === undefined ? 1 : X.yk), fl), s = J.s, wh = pup.flash > 0, f = J.facing, n = X.keys || 0, ch = X.chrome > 0.5, look = J.yaw + (fl * PI) / 2, f0 = sin(look), fc = cos(look), wf = X.wire || 0, jt = { ramp: [B.joint[2], B.joint[2], B.joint[1], B.joint[1], B.joint[0]] };
    ctx.save(); ctx.globalAlpha = alpha * (1 - 0.85 * max(0, wf - 0.15) / 0.85); ctx.lineCap = 'round';
    const limb = (a, b, c, wa, wb, hot) => { cyl(ctx, a.x, a.y, b.x, b.y, wa * s * a.k, s, wh, B, ch, wb * 1.05 * s * b.k); cyl(ctx, b.x, b.y, c.x, c.y, wb * s * b.k, s, wh, B, ch, wb * 0.8 * s * c.k); ball(ctx, b.x, b.y, wb * 0.52 * s * b.k, s, wh, 0, 0, hot ? jt : B, ch && !hot); };
    const hand = (h, e, big) => { if (big > 1.15) { const a = Math.atan2(h.y - e.y, h.x - e.x); mesh(ctx, G.cube, h.x + cos(a) * 3 * big * s, h.y + sin(a) * 3 * big * s, 4.6 * big * s * h.k, rot(0.6 * f + (X.fr || 0), TILT, a), ch ? { ramp: ['#1d2438', '#6f93c8', '#cfe6ff', '#ffe3b6', '#ffffff'], wire: B.wire } : B, { lw: 1.5 * s, flash: wh }); return; } ball(ctx, h.x, h.y, 4.8 * s * h.k, s, wh, 4.2 * s * h.k, 0, B, ch); const a = Math.atan2(h.y - e.y, h.x - e.x) - 0.9 * f; ball(ctx, h.x + cos(a) * 4 * s, h.y + sin(a) * 4 * s, 1.9 * s * h.k, s * 0.8, wh, 0, 0, B, ch); };
    const foot = (k, q) => { const a = Math.atan2(q.y - k.y, q.x - k.x) - (f * PI) / 2, w = max(0.35, abs(fc)), dn = f0 * 2.6 * s; ctx.save(); ctx.translate(q.x, q.y + dn * 0.4); ctx.rotate(a * w); ball(ctx, f * fc * 4.4 * s, 0, (4.4 + 4 * w) * s * q.k, s, wh, (3.7 + 1.3 * (1 - w)) * s * q.k, 0, B, ch); ctx.restore(); };
    const torso = () => {
      const N = J.neck, H = J.hip, at = (u) => ({ x: U.lerp(N.x, H.x, u), y: U.lerp(N.y, H.y, u) }), wide = abs(f0), W = at(0.66), C = at(0.14), D = at(0.4);
      ball(ctx, W.x, W.y, 5.4 * s, s, wh, 0, 0, n > 0 ? jt : B, ch && !n); cyl(ctx, C.x, C.y, D.x, D.y, (14 + 8 * wide) * s, s, wh, B, ch, (11.5 + 4 * wide) * s); const Q = at(0.92); cyl(ctx, Q.x, Q.y, H.x, H.y, (11.5 + 5 * wide) * s, s, wh, B, ch, (10 + 4 * wide) * s);
      if (!wh && f0 > 0.1) { ctx.strokeStyle = 'rgba(40,42,50,0.4)'; ctx.lineWidth = 1 * s; const px = f * fc * 6 * s; ctx.beginPath(); ctx.moveTo(C.x + px, C.y); ctx.quadraticCurveTo(D.x + px * 1.2, D.y - 4 * s, D.x + px * 0.9, D.y + 4 * s); ctx.stroke(); }
      // the origin of the object. Everything has one; you can see his
      if (!wh) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(H.x + f * fc * 2 * s, H.y - 1 * s, 2.7 * s, 0, TAU); ctx.fill(); ctx.fillStyle = B.wire; ctx.beginPath(); ctx.arc(H.x + f * fc * 2 * s, H.y - 1 * s, 1.7 * s, 0, TAU); ctx.fill(); }
    };
    const head = () => {
      const h = J.head, r = SK.head * 0.94 * s, ry = SK.head * 1.14 * s, a = Math.atan2(J.up.y, J.up.x) + PI / 2; cyl(ctx, J.neck.x, J.neck.y, U.lerp(J.neck.x, h.x, 0.6), U.lerp(J.neck.y, h.y, 0.6), 5.4 * s, s, wh, B, ch); ball(ctx, h.x, h.y, r, s, wh, ry, a, B, ch); if (wh) return;
      // the two lines everybody draws on a head before they draw the face. Nobody got any further
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(a); ctx.lineWidth = 1.15 * s; ctx.strokeStyle = ch ? 'rgba(20,24,40,0.6)' : 'rgba(50,52,60,0.62)'; const c = fc * f; if (f0 > -0.05) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const t = (i / 10) * PI; ctx.lineTo(c * sin(t) * r, -cos(t) * ry); } ctx.stroke(); }
      ctx.beginPath(); let on = false; for (let i = 0; i <= 20; i++) { const p = (i / 20) * TAU - PI, x = fc * f * cos(p) - f * f0 * sin(p), z = f0 * cos(p) + fc * sin(p); if (z < 0 || abs(p) > 1.7) { on = false; continue; } const X1 = x * r, Y1 = (-0.05 + 0.16 * z) * ry; if (on) ctx.lineTo(X1, Y1); else ctx.moveTo(X1, Y1); on = true; } ctx.stroke(); ctx.rotate(-a);
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(LX * 5.4 * s, LY * 6 * s, 2.5 * s, 1.5 * s, -0.6, 0, TAU); ctx.fill(); ctx.restore();
    };
    const L = [
      [(J.kB.z + J.fB.z) / 2, () => { limb(J.hiB, J.kB, J.fB, 9.8, 8.8, n > 1); foot(J.kB, J.fB); }], [(J.kF.z + J.fF.z) / 2, () => { limb(J.hiF, J.kF, J.fF, 9.8, 8.8, n > 1); foot(J.kF, J.fF); }],
      [(J.eB.z + J.hB.z) / 2, () => { ball(ctx, J.shB.x, J.shB.y, 5.2 * s, s, wh, 0, 0, B, ch); limb(J.shB, J.eB, J.hB, 7.6, 7.2, n > 0); hand(J.hB, J.eB, X.fistB || 1); }], [0, torso], [J.head.z * 0.3 + 0.5, head],
      [(J.eF.z + J.hF.z) / 2 + 0.2, () => { ball(ctx, J.shF.x, J.shF.y, 5.4 * s, s, wh, 0, 0, B, ch); limb(J.shF, J.eF, J.hF, 7.8, 7.4, n > 0); hand(J.hF, J.eF, X.fist || 1); }],
    ];
    L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1](); ctx.globalAlpha = alpha; if (wf > 0.01) cage(ctx, J, wf, B.wire); ctx.restore();
  }
  /** him in wireframe: rings round every limb, not just the bones */
  function cage(ctx, J, a, col) {
    const s = J.s; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col || WIRE; ctx.lineWidth = 1.1 * s; ctx.beginPath();
    const tube = (p, q, w, n) => { const dx = q.x - p.x, dy = q.y - p.y, L = hypot(dx, dy) || 1, nx = (-dy / L) * w * 0.5 * s, ny = (dx / L) * w * 0.5 * s; ctx.moveTo(p.x + nx, p.y + ny); ctx.lineTo(q.x + nx, q.y + ny); ctx.moveTo(p.x - nx, p.y - ny); ctx.lineTo(q.x - nx, q.y - ny); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); for (let i = 0; i <= n; i++) { const u = i / n, x = p.x + dx * u, y = p.y + dy * u; ctx.moveTo(x + nx, y + ny); ctx.quadraticCurveTo(x + (dx / L) * w * 0.4 * s, y + (dy / L) * w * 0.4 * s, x - nx, y - ny); } };
    tube(J.neck, J.hip, 17, 6); for (const k of ['F', 'B']) { tube(J['sh' + k], J['e' + k], 8, 3); tube(J['e' + k], J['h' + k], 7, 3); tube(J['hi' + k], J['k' + k], 10, 3); tube(J['k' + k], J['f' + k], 9, 3); }
    const h = J.head, r = SK.head * s; for (let i = -2; i <= 2; i++) { const c = cos((i / 3) * (PI / 2)), y = sin((i / 3) * (PI / 2)); ctx.moveTo(h.x + r * c, h.y + r * 1.1 * y); ctx.ellipse(h.x, h.y + r * 1.1 * y, r * c, r * c * 0.25, 0, 0, TAU); ctx.moveTo(h.x + r * abs(y) , h.y); ctx.ellipse(h.x, h.y, max(0.5, r * abs(y)), r * 1.1, 0, 0, TAU); } ctx.stroke();
    ctx.fillStyle = col || WIRE; for (const k of ['hip', 'neck', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) ctx.fillRect(J[k].x - 1.7 * s, J[k].y - 1.7 * s, 3.4 * s, 3.4 * s); ctx.restore();
  }
  /** any stickman in wireframe: thin bones and a square on every vertex */
  function wireJ(ctx, J, a, col) {
    const s = J.s; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col || WIRE; ctx.lineWidth = 1.4 * s; ctx.lineCap = 'round'; ctx.beginPath();
    for (const [p, q] of [['neck', 'hip'], ['sh', 'eF'], ['eF', 'hF'], ['sh', 'eB'], ['eB', 'hB'], ['hip', 'kF'], ['kF', 'fF'], ['hip', 'kB'], ['kB', 'fB'], ['neck', 'head']]) { ctx.moveTo(J[p].x, J[p].y); ctx.lineTo(J[q].x, J[q].y); } ctx.stroke();
    ctx.beginPath(); for (let i = 0; i <= 8; i++) { const g = (i / 8) * TAU; ctx.lineTo(J.head.x + cos(g) * SK.head * s, J.head.y + sin(g) * SK.head * s); } ctx.stroke(); ctx.fillStyle = col || WIRE; for (const k of ['hip', 'neck', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) ctx.fillRect(J[k].x - 1.8 * s, J[k].y - 1.8 * s, 3.6 * s, 3.6 * s); ctx.restore();
  }

  // =====================================================================
  // THE SOFTWARE
  // =====================================================================
  class Bit {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.raw = true; this.dead = false; this.t = 0; this.f = f; this.life = 1; Object.assign(this, o); this.paint = o.draw || (() => {}); delete this.draw; }
    update(dt, m) { this.t += dt; if (this.step) this.step(dt, m || this.f.m); if (this.t >= this.life) this.dead = true; }
    draw(ctx, m) { ctx.save(); this.paint(ctx, this.t, this.t / this.life, m); ctx.restore(); }
  }
  function polys(x, y, n, sp, layer, B) { const R = (B || PAL).ramp, c = (B || PAL).shard; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = U.rand(0.3, 1) * sp; FX.add({ type: 'pixel', x: x + U.rand(-6, 6), y: y + U.rand(-6, 6), vx: cos(a) * v, vy: sin(a) * v - 60, ay: 900, floor: 0, drag: 1.2, life: U.rand(0.35, 0.7), size: U.rand(4, 9), color: c, fill: [R[4], R[3], R[2], R[1]][i % 4], add: false, layer }); } }
  const wireRing = (x, y, r, B) => FX.ring(x, y, { r0: 6, r1: r || 60, life: 0.22, color: (B || PAL).wrgb, w: 2 });
  function diamond(ctx, x, y, r, fill) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); ctx.fillStyle = fill || '#ffd23d'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke(); }
  const MONO = (n) => '700 ' + n + 'px monospace';
  /** what it says in the corner while you're dragging something about */
  function readout(ctx, txt, x, y, col) { ctx.save(); ctx.font = MONO(15); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(txt).width + 18; ctx.fillStyle = 'rgba(38,39,44,0.94)'; ctx.fillRect(x - w / 2, y - 12, w, 24); ctx.fillStyle = col; ctx.fillRect(x - w / 2, y - 12, 4, 24); ctx.fillStyle = '#ffffff'; ctx.fillText(txt, x + 2, y + 1); ctx.restore(); }
  /** a line right across the stage: you're only allowed to move along this */
  function axis(ctx, ax, x, y, a) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); if (ax === 'x') { ctx.moveTo(x - 1700, y); ctx.lineTo(x + 1700, y); } else { ctx.moveTo(x, y - 1300); ctx.lineTo(x, y + 1300); } ctx.stroke(); ctx.strokeStyle = AX[ax]; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore(); }
  /** G, R or S: the handles round whatever's selected. hot: the axis being used */
  function gizmo(ctx, x, y, r, mode, k, hot, ang) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const ln = (c, w, fn) => { ctx.strokeStyle = INK; ctx.lineWidth = w + 3.4; ctx.beginPath(); fn(); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); fn(); ctx.stroke(); };
    if (mode === 'R') { ln(AX.x, hot === 'x' ? 6 : 3, () => ctx.ellipse(0, 0, r * 0.24, r, 0.12, 0, TAU)); ln(AX.y, hot === 'y' ? 7 : 3, () => ctx.ellipse(0, 0, r, r * 0.24, 0, 0, TAU)); ln(AX.z, hot === 'z' ? 6 : 3, () => ctx.arc(0, 0, r * 0.97, 0, TAU)); if (ang !== undefined && hot === 'y') { const px = cos(ang) * r, py = sin(ang) * r * 0.24; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(px, py, 9, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 6, 0, TAU); ctx.fill(); } } else {
      for (const [a, dx, dy] of [['z', -0.55, 0.42], ['y', 0, -1], ['x', 1, 0]]) { const w = hot === a ? 7 : 4, both = hot === a ? -1 : 0, X = dx * r, Y = dy * r; ln(AX[a], w, () => { ctx.moveTo(X * both, Y * both); ctx.lineTo(X, Y); }); for (const q of both ? [1, -1] : [1]) { ctx.save(); ctx.translate(X * q, Y * q); ctx.rotate(Math.atan2(dy * q, dx * q)); ctx.fillStyle = AX[a]; ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.beginPath(); const z = hot === a ? 1.35 : 1; if (mode === 'S') ctx.rect(-8 * z, -8 * z, 16 * z, 16 * z); else { ctx.moveTo(19 * z, 0); ctx.lineTo(-5 * z, -10 * z); ctx.lineTo(-5 * z, 10 * z); ctx.closePath(); } ctx.fill(); ctx.stroke(); ctx.restore(); } }
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  /** his, drawn round a stroke: a hard-edged swoosh with facets */
  function sweep(f, pts, o) {
    const B = pal(f), q = Object.assign({ w: 24, life: 0.2, layer: 'front' }, o), n = 9, at = pts.length === 4 ? (u) => [U.lerp(pts[0], pts[2], u), U.lerp(pts[1], pts[3], u)] : (u) => { const v = 1 - u; return [v * v * pts[0] + 2 * u * v * pts[2] + u * u * pts[4], v * v * pts[1] + 2 * u * v * pts[3] + u * u * pts[5]]; }, C = []; for (let i = 0; i <= n; i++) { const a = at(i / n), b = at(min(1, i / n + 0.02)), c = at(max(0, i / n - 0.02)), dx = b[0] - c[0], dy = b[1] - c[1], l = hypot(dx, dy) || 1; C.push([a[0], a[1], -dy / l, dx / l]); }
    f.m.addEnt(new Bit(f, { layer: q.layer, life: q.life, draw(ctx, t, k) {
      const g = E.out(min(1, k / 0.28)), z = U.clamp((k - 0.4) / 0.6, 0, 1); ctx.lineJoin = 'round'; for (const pass of [0, 1]) for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n; if (u1 > g + 0.01 || u1 < z) continue; const w0 = q.w * Math.pow(sin(PI * (0.04 + 0.76 * u0)), 0.8) * (1 - z * 0.7), w1 = q.w * Math.pow(max(0, sin(PI * (0.04 + 0.76 * u1))), 0.8) * (1 - z * 0.7), a = C[i], b = C[i + 1]; for (const h of pass ? [-1, 1] : [0]) { ctx.beginPath(); if (h) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0] + b[2] * w1 * 0.5 * h, b[1] + b[3] * w1 * 0.5 * h); ctx.lineTo(a[0] + a[2] * w0 * 0.5 * h, a[1] + a[3] * w0 * 0.5 * h); ctx.closePath(); const l = a[2] * h * LX + a[3] * h * LY; ctx.fillStyle = ctx.strokeStyle = shade(B.ramp, 0.55 + 0.42 * l + (i % 2) * 0.08); ctx.lineWidth = 0.8; ctx.fill(); ctx.stroke(); } else { ctx.moveTo(a[0] + a[2] * w0 * 0.5, a[1] + a[3] * w0 * 0.5); ctx.lineTo(b[0] + b[2] * w1 * 0.5, b[1] + b[3] * w1 * 0.5); ctx.lineTo(b[0] - b[2] * w1 * 0.5, b[1] - b[3] * w1 * 0.5); ctx.lineTo(a[0] - a[2] * w0 * 0.5, a[1] - a[3] * w0 * 0.5); ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); } } }
    } }));
  }
  /** the crack somebody leaves in the front of the camera */
  const CRACK = (() => { const L = []; for (let i = 0; i < 13; i++) { let a = (i / 13) * TAU + rnd(i, 1) * 0.3, x = cos(a) * 9, y = sin(a) * 9; const p = [[x, y]], n = 3 + (i % 3); for (let j = 0; j < n; j++) { a += rnd(i * 7 + j, 2) * 0.42; const l = 22 + 62 * abs(rnd(i * 5 + j, 3)); x += cos(a) * l; y += sin(a) * l; p.push([x, y]); } L.push(p); } return L; })();
  function crack(ctx, x, y, s, k, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.lineJoin = 'round'; const go = () => { ctx.beginPath(); for (const p of CRACK) { const n = p.length - 1, q = k * n; ctx.moveTo(p[0][0], p[0][1]); for (let i = 0; i < n && i < q; i++) { const u = min(1, q - i); ctx.lineTo(U.lerp(p[i][0], p[i + 1][0], u), U.lerp(p[i][1], p[i + 1][1], u)); } } for (const r of [1, 2]) for (let i = 0; i < 13; i++) { const p = CRACK[i], q = CRACK[(i + 1) % 13]; if (p[r] && q[r] && k > r * 0.3 && abs(rnd(i, r + 8)) > (r === 1 ? 0.35 : 0.72)) { ctx.moveTo(p[r][0], p[r][1]); ctx.lineTo(q[r][0], q[r][1]); } } };
    ctx.strokeStyle = 'rgba(28,27,31,0.55)'; ctx.lineWidth = 5.5; go(); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore();
  }
  /** somebody, drawn wherever and at whatever size (sx: how side-on to us they are; they've got no depth of their own) */
  function card(ctx, o, x, y, k, sx, rt, opt) { ctx.save(); ctx.translate(x, y); if (rt) ctx.rotate(rt); ctx.scale(k * (sx === undefined ? 1 : sx), k); ctx.translate(-o.pup.x, -(o.pup.y - 58)); o.pup.draw(ctx, opt); ctx.restore(); }

  /** a dark grid that goes off for ever, seen from angle ang (screen space) */
  function grid(ctx, ang, a, W, H) {
    W = W || 1280; H = H || 720; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#3a3b40'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W / 2, H * 0.42, 50, W / 2, H * 0.42, W * 0.6); g.addColorStop(0, 'rgba(90,92,100,0.8)'); g.addColorStop(1, 'rgba(30,31,35,0.9)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); const hy = H / 2, cx = W / 2; ctx.lineWidth = 1;
    for (let i = -12; i <= 12; i++) for (const q of [0, 1]) { const a0 = ang + (q * PI) / 2, ux = cos(a0), uy = sin(a0), pts = []; for (let j = -12; j <= 12; j++) { const X = i * ux - j * uy, Z = i * uy + j * ux + 14; if (Z >= 0.5) pts.push({ x: cx + (X / Z) * 520, y: hy + 512 / Z }); } if (pts.length < 2) continue; ctx.strokeStyle = i === 0 ? (q ? 'rgba(110,170,80,0.8)' : 'rgba(200,80,80,0.8)') : 'rgba(120,122,130,0.5)'; ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); }
    ctx.restore();
  }

  const icoCube = (ctx, s) => { ctx.lineWidth = 0.06 * s; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, -0.4 * s); ctx.lineTo(0.36 * s, -0.2 * s); ctx.lineTo(0.36 * s, 0.22 * s); ctx.lineTo(0, 0.42 * s); ctx.lineTo(-0.36 * s, 0.22 * s); ctx.lineTo(-0.36 * s, -0.2 * s); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-0.36 * s, -0.2 * s); ctx.lineTo(0, 0); ctx.lineTo(0.36 * s, -0.2 * s); ctx.moveTo(0, 0); ctx.lineTo(0, 0.42 * s); ctx.stroke(); };
  const arrow = (ctx, s, x, y) => { const l = hypot(x, y), a = Math.atan2(y, x); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x * s, y * s); ctx.stroke(); ctx.save(); ctx.translate(x * s, y * s); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0.14 * s, 0); ctx.lineTo(-0.04 * s, -0.11 * s); ctx.lineTo(-0.04 * s, 0.11 * s); ctx.closePath(); ctx.fill(); ctx.restore(); void l; };
  const ICON = {
    grab: (ctx, s) => { ctx.lineWidth = 0.075 * s; for (const [x, y] of [[0.28, 0], [-0.28, 0], [0, 0.28], [0, -0.28]]) arrow(ctx, s, x, y); },
    rotate: (ctx, s) => { ctx.lineWidth = 0.075 * s; ctx.beginPath(); ctx.ellipse(0, 0, 0.14 * s, 0.4 * s, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 0.4 * s, 0.13 * s, 0, 0, TAU); ctx.stroke(); },
    scale: (ctx, s) => { ctx.lineWidth = 0.07 * s; ctx.strokeRect(-0.38 * s, 0.02 * s, 0.36 * s, 0.36 * s); ctx.strokeRect(-0.38 * s, -0.38 * s, 0.76 * s, 0.76 * s); ctx.beginPath(); ctx.moveTo(-0.02 * s, 0.02 * s); ctx.lineTo(0.2 * s, -0.2 * s); ctx.stroke(); ctx.fillRect(0.12 * s, -0.28 * s, 0.16 * s, 0.16 * s); },
    extrude: (ctx, s) => { ctx.lineJoin = 'round'; ctx.lineWidth = 0.2 * s; ctx.beginPath(); ctx.moveTo(-0.38 * s, 0.26 * s); ctx.lineTo(0.24 * s, 0.26 * s); ctx.lineTo(0.24 * s, -0.24 * s); ctx.lineTo(-0.1 * s, -0.24 * s); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-0.36 * s, -0.24 * s); ctx.lineTo(-0.08 * s, -0.42 * s); ctx.lineTo(-0.08 * s, -0.06 * s); ctx.closePath(); ctx.fill(); },
    mesh: icoCube, cube: icoCube,
    ball: (ctx, s) => { ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.arc(0, 0, 0.38 * s, 0, TAU); ctx.moveTo(0.38 * s, 0); ctx.ellipse(0, 0, 0.38 * s, 0.13 * s, 0, 0, TAU); ctx.moveTo(0.15 * s, 0); ctx.ellipse(0, 0, 0.15 * s, 0.38 * s, 0, 0, TAU); ctx.stroke(); },
    cone: (ctx, s) => { ctx.lineWidth = 0.06 * s; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.ellipse(0, 0.26 * s, 0.36 * s, 0.13 * s, 0, 0, PI); ctx.lineTo(0, -0.42 * s); ctx.closePath(); ctx.moveTo(0, -0.42 * s); ctx.lineTo(0.06 * s, 0.38 * s); ctx.stroke(); },
    ring: (ctx, s) => { ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.ellipse(0, 0, 0.42 * s, 0.25 * s, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -0.03 * s, 0.17 * s, 0.075 * s, 0, 0, TAU); ctx.stroke(); },
    render: (ctx, s) => { ctx.lineWidth = 0.06 * s; for (let i = 0; i < 4; i++) ctx.strokeRect((-0.4 + (i % 2) * 0.42) * s, (-0.4 + Math.floor(i / 2) * 0.42) * s, 0.38 * s, 0.38 * s); ctx.fillRect(-0.4 * s, -0.4 * s, 0.38 * s, 0.38 * s); },
  };

  SL.BirertArt = { K, PAL, pal, AX, G, mesh, rot, shade, box3, cyl, ball, turn, tee, yawOf, YAW, body, cage, wireJ, Bit, polys, wireRing, diamond, readout, axis, gizmo, sweep, crack, card, grid, ICON, MONO, rnd, TILT, G_HI, G_LT, G_MID, G_DK, G_DEEP, WIRE, WIRE_RGB, POLY_RGB, DECOR: { front: body } };
})();
