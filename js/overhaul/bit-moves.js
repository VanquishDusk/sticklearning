/*
 * OVERHAUL: how BIT stands, walks, jumps and guards.
 * Everybody else glides from one pose to the next. He has a handful of frames and snaps between them, on his own clock.
 */
(() => {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, KB = SL.BitKit;
  if (!KB) return;
  const { BIT, K, TILES, PX, pal, put, S8, shards, isBit, FACES, HEAD, at } = KB;
  const P = (...a) => { const o = new Array(14).fill(0); a.forEach((v, i) => (o[i] = v)); return o; };
  /** the same frame a moved by dy (up is less) */
  const up = (a, dy) => { const o = a.slice(); o[12] = dy; return o; };
  /** the other leg, the other arm */
  const swap = (a) => { const o = a.slice(); [o[2], o[3], o[4], o[5], o[6], o[7], o[8], o[9]] = [a[4], a[5], a[2], a[3], a[8], a[9], a[6], a[7]]; return o; };

  // ---------------- standing ----------------
  const IDLE = [
    P(0.05, 0, 0.8, 1.6, 0.1, 1.75, 0.36, -0.36, -0.34, -0.16),
    P(0.14, 0, 0.6, 1.75, 0.3, 1.6, 0.62, -0.92, -0.18, -0.72),
    P(0.09, 0, 1.0, 1.35, -0.05, 1.8, 0.48, -0.62, -0.28, -0.4),
    P(0.14, 0, 0.6, 1.75, 0.3, 1.6, 0.62, -0.92, -0.18, -0.72)];
  /** nearly out: hands on his knees, getting his breath */
  const TIRED = [P(0.56, -0.1, 0.25, 0.3, 0.05, 0.4, 0.5, -0.75, -0.25, -0.55), P(0.42, -0.3, 0.3, 0.45, 0.1, 0.5, 0.42, -0.55, -0.28, -0.4)];
  const HIPS = [P(-0.02, 0, -0.75, 1.75, -0.95, 1.9, 0.22, -0.08, -0.24, -0.06), P(-0.02, 0, -0.75, 1.75, -0.95, 1.9, 0.5, -0.62, -0.24, -0.06)];
  const FLIP = [P(0.02, 0, 0.75, 1.2, -0.35, 0.8, 0.22, -0.12, -0.24, -0.08), P(-0.04, -0.3, 1.25, 1.2, -0.35, 0.8, 0.22, -0.12, -0.24, -0.08)];
  const SKID = P(-0.42, 0.2, 1.5, 0.3, -1.3, 0.4, 0.95, -0.12, 0.1, -1.0);

  // ---------------- on the move ----------------
  const R3 = [
    P(0.24, -0.05, -0.95, 1.5, 0.95, 1.5, 0.88, -0.22, -0.6, -0.7),
    P(0.3, -0.05, -0.1, 1.6, 0.2, 1.6, 0.3, -0.6, 0.25, -1.8),
    up(P(0.22, -0.05, 0.6, 1.6, -0.5, 1.5, -0.42, -0.2, 1.05, -1.5), -7)];
  const RUN = [...R3, ...R3.map(swap)];
  /** flat out: arms straight behind him */
  const DASH = RUN.map((a, i) => { const o = a.slice(); o[0] = 0.42; o[1] = -0.28; o[2] = -1.35 - (i % 2) * 0.12; o[3] = 0.05; o[4] = -1.6 + (i % 2) * 0.12; o[5] = 0.05; return o; });
  /** backing off: fists up, feet never crossing */
  const BACK = [P(-0.1, 0.08, 1.05, 1.7, 0.7, 1.75, 0.6, -0.4, -0.5, -0.12), P(-0.06, 0.05, 1.0, 1.75, 0.65, 1.8, 0.28, -0.5, -0.16, -0.34), P(-0.1, 0.08, 1.05, 1.7, 0.7, 1.75, 0.5, -0.9, -0.3, -0.1), P(-0.06, 0.05, 1.0, 1.75, 0.65, 1.8, 0.28, -0.5, -0.16, -0.34)];
  const LEAP = P(0.04, -0.15, 2.95, 0.08, -0.7, 1.3, 1.25, -2.0, -0.35, -0.8), TOP = P(0.12, 0, 1.7, 0.9, -1.1, 0.8, 1.15, -1.7, 0.4, -1.5);
  const FALL = [P(0.02, 0.1, 2.3, 0.5, -2.2, -0.5, 0.55, -0.7, -0.35, -0.6), P(0.02, 0.1, 1.75, 0.5, -1.65, -0.5, 0.4, -0.5, -0.2, -0.75)];
  const TUCK = P(0.45, 0.2, 0.9, 1.5, 0.7, 1.5, 1.6, -2.3, 1.35, -2.2), LAND = P(0.42, -0.2, 0.3, 0.8, -0.9, 0.7, 1.15, -1.95, -0.3, -1.6);

  // ---------------- behind the shield ----------------
  const GUARD = [P(0.16, 0.0, 1.35, 0.35, 1.0, 1.0, 0.95, -1.5, -0.35, -1.2), P(0.05, 0.02, 1.4, 0.3, 1.05, 0.9, 0.75, -1.1, -0.42, -0.8)], SHOVED = P(-0.14, 0.3, 1.65, 0.75, 1.4, 1.1, 1.05, -1.35, -0.6, -1.0);
  const SHIELD = [
    '..KKKKKKKKK..',
    '.KWWWWWWWWWK.',
    'KWWRRRRRRRWWK',
    'KWRRRRRRRRRWK',
    'KWRRRRKRRRRWK',
    'KWRRRKGKRRRWK',
    'KWRRKGGGKRRWK',
    'KWRKGGWGGKRWK',
    'KWRKGWWGGKRWK',
    'KWRKGGGGGKRWK',
    'KWRRKGGGKRRWK',
    'KWRRRKGKRRRWK',
    'KWRRRRKRRRRWK',
    'KWRRRRRRRRRWK',
    'KWRRRRRRRRRWK',
    'KWWRRRRRRRWWK',
    '.KWRRRRRRRWK.',
    '.KWWRRRRRWWK.',
    '..KWWRRRWWK..',
    '...KWWWWWK...',
    '....KKKKK....'];
  /** how it comes out: a square, half of it, all of it */
  const SMALL = ['KKKK', 'KGGK', 'KGGK', 'KKKK'], HALF = ['.KKKKKK.', 'KWWWWWWK', 'KWRGGRWK', 'KWGGGGWK', 'KWRGGRWK', 'KWRGGRWK', 'KWWRRWWK', '.KWWWWK.', '..KKKK..'];

  const face = (a, b, c, d) => HEAD.map((r, i) => [r, r, r, r, a, b, c, d][i] || r);
  FACES.look = face('KGWKWWKWWWWK', 'KGWKWWKWWWWK', 'KGWKWWKWWWWK');
  FACES.puff = face('KGWWWWWWWWWK', 'KGWKKWWKKWWK', 'KGWWWWWWWWWK', 'KGWWWWKKWWWK');
  FACES.brace = face('KGWWWWWWWWWK', 'KGWWKKWKKWWK', 'KGWWWWWWWWWK', 'KGWWWKKKWWWK');

  const dust = (f, dir, n) => shards(f.x - dir * 8, f.y - 5, n, [pal(f).rgb[2], pal(f).rgb[3]], 170, { a: dir > 0 ? Math.PI : 0, w: 0.5, up: 70, p: { life: U.rand(0.16, 0.3) } });

  /** the frame he should be on, or nothing if somebody else is deciding. Sets his face and what he holds too */
  function pick(f, dt) {
    const fx = f.pup.fx, s = f.state, m = f.m, sp = Math.abs(f.vx), dir = U.sign(f.vx) || f.facing;
    if (s !== 'run') { if (f.btRunT > 0.25 && s === 'idle' && f.onGround) { f.btSkid = 0.15; f.btSkidD = f.btDir; dust(f, f.btDir, 5); } f.btRunT = 0; }
    if (s !== 'idle') f.btWait = 0;
    if (s !== 'block' && s !== 'blockstun') f.btGuard = 0;
    f.btCoin = null; f.btSeat = false;
    if (s === 'idle') {
      if (f.btSkid > 0) { f.btSkid -= dt; if (f.btSkidD === f.facing) return SKID; }
      const tired = f.hp < f.maxHp * 0.25 && !fx.star, o = f.opp;
      if (tired) {
        fx.face = 'puff'; const n = Math.floor(m.t * 3.2) % 2;
        if (n !== f.btPuff) { f.btPuff = n; if (n) shards(f.x + f.facing * 14, f.y - 92, 1, [pal(f).rgb[3]], 120, { up: 60, p: { life: 0.35 } }); }
        return TIRED[n];
      }
      if (o && o.hp > 0 && Math.abs(o.x - f.x) < 170) f.btWait = 0;
      if (m.phase !== 'fight') f.btWait = 0;
      const w0 = f.btWait || 0, w = (f.btWait = w0 + dt), was = (t) => w0 < t && w >= t;
      // nobody is doing anything: he does what they all do when you put the controller down
      if (w > 3 && w < 4.6) { fx.face = 'look'; return HIPS[Math.floor(w * 7) % 2]; }
      if (w > 4.8 && w < 6.6) {
        const u = ((w - 4.8) % 0.9) / 0.9; if (was(4.95) || was(5.85)) S8.blip(0.4, 6); if (was(5.62) || was(6.52)) S8.coin(0.35);
        if (u > 0.12 && u < 0.92) f.btCoin = { h: Math.sin(((u - 0.12) / 0.8) * Math.PI) * 74, n: Math.floor(w * 16) % 4 }; else f.btCoin = { h: 0, n: 0 };
        if (u > 0.1 && u < 0.85) fx.face = 'glad'; return FLIP[u > 0.1 && u < 0.4 ? 1 : 0];
      }
      if (w > 7.2 && w < 11) { fx.item = 'pad'; f.btSeat = true; fx.face = Math.floor(w * 1.3) % 3 === 2 ? 'mad' : null; return Math.floor(w * 9) % 3 ? K.sit : up(K.sit, -3.5); }
      if (w > 11) f.btWait = 0;
      return IDLE[Math.floor(m.t * (fx.star ? 11 : 7) + (f.side || 0) * 2) % 4];
    }
    if (s === 'run') {
      f.btRunT = (f.btRunT || 0) + dt; f.btDir = dir; const back = dir !== f.facing && sp > 20, p0 = Math.floor(f.btPh || 0);
      // the feet go by how far he has gone, not by how long it took
      f.btPh = (f.btPh || 0) + Math.max(sp, 160) * dt / (back ? 52 : 43); const n = Math.floor(f.btPh);
      if (back) return BACK[n % 4];
      const fast = f.btRunT > 0.7 || fx.star; if (n !== p0 && n % 3 === 0 && f.onGround) dust(f, dir, fast ? 2 : 1);
      return (fast && !pal(f).paint ? DASH : RUN)[n % 6];
    }
    if (s === 'air') {
      if (f.flipT > 0) { const o = TUCK.slice(); o[10] = Math.floor((1 - f.flipT / 0.38) * 8) * Math.PI / 4; return o; }
      return f.vy < -220 ? LEAP : f.vy < 160 ? TOP : FALL[Math.floor(m.t * 12) % 2];
    }
    if (s === 'land') return LAND;
    if (s === 'block' || s === 'blockstun') {
      const g0 = f.btGuard || 0; f.btGuard = g0 + dt; if (!g0) { S8.blip(0.6, 2); f.btKnock = 0; }
      if (s === 'blockstun' && (f.btLast !== s || f.st < f.btSt)) { f.btKnock = 0.18; S8.stomp(0.7, 3); shards(f.x + f.facing * 46, f.y - 48, 6, pal(f).rgb.slice(1), 380, { a: f.facing > 0 ? 0 : Math.PI, w: 1.1, up: 60 }); }
      f.btSt = f.st; if (f.btKnock > 0) { f.btKnock -= dt; fx.face = 'brace'; return SHOVED; }
      // a look over the top every so often
      if (f.btGuard > 1.1 && f.btGuard % 1.5 < 0.45) return GUARD[1];
      fx.face = 'mad'; return GUARD[0];
    }
    return null;
  }

  const amb0 = BIT.ambient, over0 = BIT.overlay;
  BIT.ambient = function (f, dt) {
    amb0.call(this, f, dt);
    const p = f.pup, fx = p.fx; fx.fr = '';
    if (!f.m || fx.lock || f.kv || f.m.kill || fx.chomp) return;
    const a = pick(f, dt); f.btLast = f.state; if (!a) return;
    p.snap(a); p.update(0); fx.fr = a.map((v) => v.toFixed(1)).join();
  };
  BIT.overlay = function (ctx, f) {
    over0.call(this, ctx, f);
    const B = pal(f), s = f.pup.scale, p = PX * s, J = f.pup.J;
    if (f.btGuarding) {
      const g = f.btGuard || 0, k = f.btKnock > 0 ? f.btKnock : 0, S = g < 0.035 ? SMALL : g < 0.08 ? HALF : SHIELD;
      put(ctx, S, B, at(f.x + f.facing * (39 - (k > 0.09 ? 9 : k > 0 ? 4 : 0)) * s, p), at(f.y - 47 * s, p), { p, ay: 0.5, flip: f.facing < 0, swap: k > 0.11 ? '0333' : undefined });
    }
    // something to sit on
    if (f.btSeat && f.state === 'idle') put(ctx, TILES[2], B, at(f.x - f.facing * 3 * s, p), f.y, { p });
    const c = f.btCoin; if (c && f.state === 'idle') { const w = [3, 2, 1, 2][c.n], x = at(J.hF.x, p), y = at(J.hF.y - (12 + c.h) * s, p); ctx.fillStyle = B.c[0]; ctx.fillRect(x - (w / 2 + 1) * p, y - 3 * p, (w + 2) * p, 6 * p); ctx.fillStyle = B.c[2]; ctx.fillRect(x - (w / 2) * p, y - 2 * p, w * p, 4 * p); if (w > 1) { ctx.fillStyle = B.c[3]; ctx.fillRect(x - (w / 2) * p, y - 2 * p, p, 3 * p); } }
  };
  // his shield is the guard: the usual curve of light isn't drawn over it
  const FP = SL.Fighter.prototype, draw0 = FP.draw;
  FP.draw = function (ctx) {
    const s = this.state; if (!isBit(this) || (s !== 'block' && s !== 'blockstun')) return draw0.call(this, ctx);
    this.btGuarding = true; this.state = 'btGuard';
    try { draw0.call(this, ctx); } finally { this.state = s; this.btGuarding = false; }
  };
})();
