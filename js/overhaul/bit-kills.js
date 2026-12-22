/* BIT's ultimate, his champion skin and the ways he finishes people off (OVERHAUL: goes with bit.js) */
(function () {
  'use strict';
  const SL = window.SL, KIT = SL.BitKit;
  if (!KIT) return;
  const U = SL.U, FX = SL.FX, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2, E = U.ease;
  const { BIT, PX, CELL, N, CX, CY, K, pal, G, put, write, show, frame, demake, S8, shards, pop, Boom, TILES, HOT, CART, SHIP, MISSILE, BALL, BALLH, BOOT, drawShip, at, bang, hard, item, step8 } = KIT;
  const kat = (k, t) => k.pt < t && k.t >= t;
  const span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1);
  const focus = (m, x, y, z, kk) => { m.focus = { x, y, z, k: kk || 5 }; };

  // =====================================================================
  // the champion skin: COIN-OP
  // =====================================================================
  const NEON = { id: 'n', c: ['#170b33', '#c8287f', '#27b9dc', '#fff3d2'], rgb: ['23,11,51', '200,40,127', '39,185,220', '255,243,210'], coins: true };
  const SCREENS = {
    idle: ['...........', '..WW...WW..', '..WW...WW..', '..WW...WW..', '...........', '...........', '...GGGGG...', '...........'],
    blink: ['...........', '...........', '...........', '..WW...WW..', '...........', '...........', '...GGGGG...', '...........'],
    mad: ['.W.......W.', '.WW.....WW.', '..WW...WW..', '...W...W...', '...........', '..RRRRRRR..', '..RWRWRWR..', '..RRRRRRR..'],
    glad: ['...........', '..W.....W..', '.W.W...W.W.', '...........', '..GGGGGGG..', '..GRRRRRG..', '...GGGGG...', '...........'],
    coin: ['...........', '....GGG....', '...GWWGG...', '...GWGGG...', '...GWGGG...', '...GGGGG...', '....GGG....', '...........'],
    play: ['RR.RR.RR.RR', '...........', 'GG.GG..G.GG', '...........', '.....W.....', '...........', '...........', '...WWWWW...'],
  };
  const noise = (t) => { const o = []; for (let y = 0; y < 8; y++) { let s = ''; for (let x = 0; x < 11; x++) { const v = Math.sin(x * 12.9 + y * 78.2 + Math.floor(t * 14) * 37.7) * 43758; s += '.WG.R.'[Math.floor((v - Math.floor(v)) * 6)]; } o.push(s); } return o; };
  /** the whole cabinet: lights, screen, stick, coin doors */
  const SIGN = ['WWR.WWW.WWW', 'W.W..W...W.', 'WWR..W...W.', 'W.W..W...W.', 'WWR.WWW..W.'].map((r) => 'KRRR' + r.replace(/R/g, '.').replace(/\./g, 'R') + 'RRRK');
  const back = (r) => r.split('').reverse().join('');
  function cabinet(t, scr, slot, f) {
    const w = 19, k = Math.floor(t * 6), bulbs = (o) => { let s = 'K'; for (let i = 0; i < w - 2; i++) s += (i + o + k) % 4 < 2 ? 'W' : 'G'; return s + 'K'; };
    return [
      '.KKKKKKKKKKKKKKKKK.', bulbs(0), ...(f < 0 ? SIGN.map(back) : SIGN), 'KKKKKKKKKKKKKKKKKKK', '.KRKKKKKKKKKKKKKRK.',
      ...scr.map((r) => '.KRK' + r.replace(/\./g, 'K') + 'KRK.'),
      '.KRKKKKKKKKKKKKKRK.', 'KKKKKKKKKKKKKKKKKKK', 'KGGKKKGGGGWWGGRRGGK', 'KGGGGGGGGGGGGGGGGGK', 'KKKKKKKKKKKKKKKKKKK',
      '..KRRRRRRRRRRRRRK..', '..KRRKKKKRKKKKRRK..', slot ? '..KRRKWWKRKWWKRRK..' : '..KRRKRRKRKRRKRRK..', '..KRRKKKKRKKKKRRK..', '..KRRRRRRRRRRRRRK..', '..KKKKKKKKKKKKKKK..'];
  }
  /** him inside it, arms and legs sticking out */
  NEON.paint = function (pup, J, q) {
    const f = J.facing, fx = pup.fx, t = pup.t, s = J.s, hip = q(J.hip), a = step8(Math.atan2(J.neck.x - J.hip.x, J.hip.y - J.neck.y)), co = Math.cos(a), si = Math.sin(a);
    /** a point on the cabinet: along the way he's facing, and up from the hip */
    const loc = (v, u) => [Math.round(hip[0] + v * f * co + u * si), Math.round(hip[1] + v * f * si - u * co)];
    const boot = (k) => { const b = q(J[k]); G.stamp(BOOT, b[0], b[1], 1, 2, f, 0); };
    const arm = (e, h, from) => { const g = q(J[h]), el = q(J[e]), sh = q(J.sh), m = [Math.round(el[0] + (from[0] - sh[0]) * 0.55), Math.round(el[1] + (from[1] - sh[1]) * 0.55)]; G.limb([from, m, g], 2, 2); G.box(g[0] - 2, g[1] - 2, 5, 5, 0); G.box(g[0] - 1, g[1] - 1, 3, 3, 3); };
    G.limb([loc(-4, 0), q(J.kB), q(J.fB)], 2, 2); boot('fB'); arm('eB', 'hB', loc(-8, 8)); G.limb([loc(3, 0), q(J.kF), q(J.fF)], 2, 2); boot('fF');
    const c = t % 9, scr = fx.face === 'hurt' ? noise(t) : fx.face === 'mad' ? SCREENS.mad : fx.face === 'glad' ? SCREENS.glad : c > 6 && c < 7.4 ? SCREENS.coin : c >= 7.4 && c < 8.6 ? SCREENS.play : t % 3.1 < 0.12 ? SCREENS.blink : SCREENS.idle;
    const C = cabinet(t, scr, Math.floor(t * 3) % 2, f);
    G.stamp(C, hip[0], hip[1], 9, 23, f, a);
    // the stick, thrown whichever way he's going
    const lx = pup._lx === undefined ? pup.x : pup._lx; pup._lx = pup.x; const lean = U.clamp(Math.round((pup.x - lx) * f * 0.6), -2, 2) || (Math.floor(t * 2.6) % 4 === 1 ? 1 : 0), b0 = loc(-5, 5), b1 = loc(-5 + lean, 9); G.line(b0, b1, 1, 0); G.box(b1[0] - 2, b1[1] - 2, 4, 4, 0); G.box(b1[0] - 1, b1[1] - 1, 2, 2, 1); G.set(b1[0] - 1, b1[1] - 1, 3);
    arm('eF', 'hF', loc(8, 7)); if (fx.item) item(fx.item, q, J, f);
  };
  SL.Skins.designs = SL.Skins.designs || {};
  SL.Skins.designs.bit = () => ({
    skinName: 'COIN-OP', BT: NEON,
    style: { color: '#c8287f', colorBack: '#8c1b59' }, colors: { main: '#c8287f', light: '#d8f6ff', dark: '#170b33' },
    fx: ['60,14,78', '200,40,127', '180,240,255'], fxFilter: null,
  });

  // =====================================================================
  // the ultimate: a whole cartridge
  // =====================================================================
  /** anything that wants the whole screen: over the effects, under the health bars */
  const MP = SL.Match.prototype, ds0 = MP.drawScreenFx;
  MP.drawScreenFx = function (ctx) { ds0.call(this, ctx); for (const e of this.ents) if (e.screen && !e.dead) { this.cam.screen(ctx); ctx.save(); e.screen(ctx, this); ctx.restore(); } };

  const LW = 256, LH = 144;
  let lr = null, g = null;
  const lowres = () => { if (!lr) { lr = document.createElement('canvas'); lr.width = LW; lr.height = LH; g = lr.getContext('2d'); g.imageSmoothingEnabled = false; } return g; };
  const box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const CLOUD = ['....WWWW......', '..WWWWWWWW.WW.', '.WWWWWWWWWWWWW', 'WWWWWWWWWWWWWW', '.WWWWWWWWWWWW.'];
  /** a very big hand, pointing down */
  const GLOVE = (() => {
    const W = 50, H = 82, g = Array.from({ length: H }, () => new Array(W).fill('.'));
    const slab = (x, y, w, h, r, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0), d = Math.hypot(dx, dy); if (d > r) continue; const e = d > r - 1.5 && (dx || dy) ? true : i < 1.5 || j < 1.5 || i > w - 2.5 || j > h - 2.5; if (y + j >= 0 && y + j < H && x + i >= 0 && x + i < W) g[y + j][x + i] = e ? 'K' : c; } };
    slab(8, -8, 36, 24, 3, 'R'); slab(8, 8, 36, 6, 1, 'G'); slab(3, 12, 45, 34, 9, 'W'); slab(4, 26, 15, 54, 7, 'W'); for (const i of [0, 1, 2]) slab(18 + i * 10, 32 + (i === 2 ? -2 : 0), 12, 20 - i, 5, 'W'); slab(0, 20, 26, 13, 6, 'W');
    for (let i = 0; i < 9; i++) { g[70][7 + i] = 'K'; } for (let j = 71; j < 77; j++) for (let i = 0; i < 9; i++) if (g[j][7 + i] === 'W') g[j][7 + i] = 'G';
    return g.map((r) => r.join(''));
  })();

  class Cartridge {
    constructor(f, o) {
      this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.o = o; this.t = 0; this.dead = false; this.cov = 0; this.sc = null; this.st = 0; this.off = 0; this.order = [];
      this.a = new SL.Puppet(f.def, 1); this.b = new SL.Puppet(o.def, 1); this.tmp = new Array(14).fill(0); this.bx = 170; this.pops = [];
      for (let i = 0; i < 144; i++) this.order.push(Math.abs((i % 16) - 7.5) * 0.09 + Math.random() * 0.25); const mx = Math.max(...this.order); this.order = this.order.map((v) => v / mx);
    }
    go(sc) { this.sc = sc; this.st = 0; this.ev = {}; this.pops.length = 0; this.cells = []; this.kills = 0; }
    once(n, t, fn) { if (this.st >= t && !this.ev[n]) { this.ev[n] = true; fn(); } }
    pose(p, set, f, dt, run) { if (run) { this.ph = (this.ph || 0) + dt * 15; SL.runPose(this.tmp, this.ph, 1); p.set(this.tmp, 60); } else p.set(set, 26); p.place(0, 0, f, true); p.update(dt); }
    score(x, y, s) { this.pops.push({ x, y, s, t: 0 }); }
    update(dt) { this.t += dt; this.st += dt; for (const q of this.pops) q.t += dt; }
    screen(ctx, m) {
      const B = pal(this.owner), c = B.c;
      if (this.off > 0) { if (this.off >= 1) return; } else if (this.cov < 1) { ctx.fillStyle = c[0]; for (let i = 0; i < 144; i++) if (this.order[i] < this.cov) ctx.fillRect((i % 16) * 80, ((i / 16) | 0) * 80, 80.5, 80.5); return; }
      lowres(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; box(c[0], 0, 0, LW, LH); if (this.sc) this[this.sc](g, B, c);
      for (const q of this.pops) if (q.t < 0.7) write(g, q.s, q.x, q.y - Math.floor(q.t * 14), 1, c[3], { ink: c[0] });
      const sx = Math.round(m.cam.sx / 5) * 5, sy = Math.round(m.cam.sy / 5) * 5; ctx.imageSmoothingEnabled = false;
      if (this.off > 0) {
        // the tube going off: a line, then a dot
        const u = this.off, h = u < 0.45 ? U.lerp(720, 8, E.in2(u / 0.45)) : 8, w = u < 0.45 ? 1280 : U.lerp(1280, 8, E.in2((u - 0.45) / 0.55)); if (u < 0.45) { ctx.drawImage(lr, 0, 360 - h / 2, w, h); ctx.globalAlpha = u / 0.45; } ctx.fillStyle = c[3]; ctx.fillRect(640 - w / 2, 360 - h / 2, w, h); return;
      }
      ctx.fillStyle = c[0]; ctx.fillRect(0, 0, 1280, 720); ctx.drawImage(lr, sx, sy, 1280, 720);
      // the lines of the tube
      ctx.fillStyle = c[0]; ctx.globalAlpha = 0.1; for (let y = 0; y < 720; y += 5) ctx.fillRect(0, y, 1280, 1.6);
    }
    foe(x, y, p) { const Q = demake(this.b, pal(this.owner), PX); show(g, Q, Math.round(x), Math.round(y), p || 1); }
    me(x, y) { show(g, frame(this.a), Math.round(x), Math.round(y), 1); }
    // ---- the card before it starts ----
    card(g, B, c) {
      write(g, 'STAGE 8-8', 128, 34, 2, c[3]); this.a.fx.face = null;
      this.me(84, 98); write(g, 'x 99', 128, 78, 2, c[2], { align: 'left' }); this.foe(84, 136 + 0); write(g, 'x 1', 128, 116, 2, c[1], { align: 'left' });
      box(c[0], 60, 99, 48, 5);
    }
    // ---- one: a run to the right, with something behind you ----
    run(g, B, c) {
      const t = this.st, s = t * 150; box(c[2], 0, 0, LW, 112);
      for (let i = 0; i < 5; i++) put(g, CLOUD, B, ((i * 71 - s * 0.25) % 330 + 330) % 330 - 30, 22 + ((i * 37) % 30), { p: 1 });
      for (let i = 0; i < 6; i++) { const x = ((i * 63 - s * 0.55) % 360 + 360) % 360 - 50, h = 20 + (i * 13) % 22; g.fillStyle = c[1]; for (let r = 0; r < h; r += 4) g.fillRect(Math.round(x + r), 112 - r - 4, Math.max(4, h * 2 - r * 2), 4); }
      for (let i = 0; i < 34; i++) for (let r = 0; r < 4; r++) put(g, TILES[r ? 0 : 1], B, i * 8 - (Math.floor(s) % 8), 112 + r * 8, { p: 1, ax: 0, ay: 0 });
      const cx = this.chX; for (let i = 0; i < 12; i++) { const x = i * 22 - (Math.floor(s) % 22); if (x > cx + 16 && x < this.bx - 8) box(c[3], x, 100, 3, 3); }
      this.foe(this.bx, 112 - this.by); this.a.fx.chomp = true; this.a.fx.big = 0.75; this.me(cx, 112);
      write(g, 'WORLD 1', 8, 6, 1, c[0], { align: 'left' });
    }
    // ---- two: at the bottom of the well ----
    well(g, B, c) {
      const x0 = 88; for (let y = 0; y < 18; y++) for (const x of [x0 - 8, x0 + 80]) put(g, TILES[2], B, x, y * 8, { p: 1, ax: 0, ay: 0 });
      box(c[1], 0, 0, 80, 144); box(c[1], 176, 0, 80, 144); g.fillStyle = c[0]; for (let y = 0; y < 18; y++) for (let x = 0; x < 10; x++) if ((x + y) % 2) { g.fillRect(x * 8 + 2, y * 8 + 2, 4, 4); g.fillRect(178 + x * 8, y * 8 + 2, 4, 4); }
      box(c[0], 12, 20, 56, 34); write(g, 'LINES', 40, 26, 1, c[3]); write(g, this.lines || '0', 40, 38, 2, c[2]); box(c[0], 188, 20, 56, 44); write(g, 'NEXT', 216, 26, 1, c[3]); for (let i = 0; i < 4; i++) put(g, TILES[2], B, 200 + i * 8, 44, { p: 1, ax: 0, ay: 0 });
      box(c[0], x0, 0, 80, 144); g.save(); if (this.sq) { g.translate(0, 144); g.scale(1, this.sq); g.translate(0, -144); } this.foe(x0 + 40, 144); g.restore();
      for (const q of this.cells) put(g, q.hot && Math.floor(this.st * 16) % 2 ? HOT : TILES[q.col], B, x0 + q.c * 8, 144 - (q.r + 1) * 8 - Math.round(q.y / 4) * 4, { p: 1, ax: 0, ay: 0 });
      this.a.fx.chomp = false; this.a.fx.item = 'pad'; this.me(40, 134);
    }
    // ---- three: there are a lot of them ----
    space(g, B, c) {
      const t = this.st; for (let i = 0; i < 40; i++) { const x = ((i * 53 - t * (30 + (i % 3) * 50)) % 256 + 256) % 256; box(c[i % 5 ? 3 : 2], x, (i * 37) % 144, i % 3 === 2 ? 2 : 1, 1); }
      const Q = demake(this.b, B, PX), b = Q.b; for (const q of this.cells) { if (q.dead) { if (q.dt < 0.24) put(g, KIT.BOOM[Math.min(2, Math.floor(q.dt / 0.08))], B, q.x, q.y, { p: 1, ay: 0.5 }); continue; } if (b) hard(g, () => g.drawImage(Q.cv, b[0], b[1], b[2], b[3], Math.round(q.x - b[2] / 4), Math.round(q.y - b[3] / 4), Math.round(b[2] / 2), Math.round(b[3] / 2))); }
      for (const q of this.shots) { box(c[0], q.x - 4, q.y - 2, 8, 4); box(c[q.big ? 1 : 2], q.x - 3, q.y - 1, q.big ? 8 : 6, q.big ? 3 : 2); }
      this.a.fx.item = null; g.save(); drawShipLow(g, 34, this.sy, B, t); g.restore();
      write(g, 'WAVE 99', 8, 6, 1, c[3], { align: 'left' });
    }
    // ---- four: the last button ----
    reset(g, B, c) {
      const t = this.st, d = this.press || 0; box(c[2], 0, 0, LW, LH); for (let i = 0; i < 16; i++) box(c[1], i * 16, 0, 8, 26); box(c[0], 0, 26, LW, 3);
      box(c[0], 56, 104, 144, 40); box(c[1], 60, 108 + d, 136, 40); box(c[3], 64, 110 + d, 128, 2); write(g, 'RESET', 128, 122 + d, 3, c[3], { ink: c[0] });
      if (!this.flat) this.foe(128, 108); else { box(c[1], 92, 105 + d, 72, 4); box(c[0], 98, 104 + d, 60, 1); }
      const y = this.hand; if (y !== undefined) put(g, GLOVE, B, 128, y, { p: 1.5, ax: 11.5 / 50 }); box('rgba(0,0,0,0.0)', 0, 0, 1, 1);
      if (y !== undefined && !this.flat) { g.globalAlpha = 0.35; box(c[0], 104 - 10 * (1 - t), 106, 48 + 20 * (1 - t), 3); g.globalAlpha = 1; }
    }
    draw() {}
  }
  const drawShipLow = (g, x, y, B, t) => { put(g, KIT.FLAME[Math.floor(t * 16) % 2], B, x - 15, y, { p: 1, ay: 0.5, ax: 1 }); put(g, SHIP, B, x, y, { p: 1, ay: 0.5 }); };
  const T4 = [[[0, 0], [1, 0], [2, 0], [1, 1]], [[3, 0], [3, 1], [3, 2], [2, 1]], [[0, 3], [0, 2], [0, 1], [1, 2]], [[3, 3], [2, 3], [1, 3], [2, 2]]];
  const R4 = [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 1], [1, 1], [0, 2], [1, 2]], [[2, 1], [3, 1], [2, 2], [3, 2]], [[0, 3], [1, 3], [2, 3], [3, 3]]];

  BIT.ultimate = {
    name: 'Insert Cartridge', kanji: '最終面',
    desc: 'Blows the dust off a cartridge and slams it into the floor. The foe is in the game now: chased by the big mouth, walled in by falling bricks, lined up in a formation and shot down. Then a finger comes for the reset button. Once per match, at 50% health or lower.',
    icon(ctx, s) { const p = s * 0.095; const R = ['.#######.', '#########', '##.....##', '##.###.##', '##.###.##', '##.....##', '#########', '#.#.#.#.#', '#.#.#.#.#']; for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (R[r][c] === '#') ctx.fillRect((c - 4.5) * p, (r - 4.5) * p, p * 1.03, p * 1.03); },
    start(c, m) { const f = c.f, o = c.o; o.setState('ultVictim', true); o.vx = o.vy = 0; c.d = { dir: U.sign(o.x - f.x) || f.facing }; c.d.S = m.addEnt(new Cartridge(f, o)); f.pup.fx.item = 'cart'; f.pup.fx.lock = true; m.gradeT.dark = 0.35; },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, S = d.S, t = c.t, D = d.dir, at0 = (q) => t - dt < q && t >= q; f.facing = D; o.facing = -D;
      if (t < 0.95) {
        o.y = U.damp(o.y, 0, 9, dt); o.onGround = o.y > -2; o.pup.set(PO.hurt2, 8); f.y = U.damp(f.y, 0, 9, dt); f.onGround = f.y > -2;
        f.pose(t < 0.34 ? K.blow : t < 0.46 ? K.hold : K.jam, t < 0.46 ? 18 : 44); m.focus = { x: f.x + D * 30, y: -80, z: 1.75, k: 7 };
        if (at0(0.12)) { const h = f.pup.J.head; Au().play('whoosh', 0.8); for (let i = 0; i < 9; i++) FX.add({ type: 'pixel', x: h.x + D * 34, y: h.y + U.rand(-8, 8), vx: D * U.rand(120, 420), vy: U.rand(-120, 60), drag: 2, life: U.rand(0.3, 0.6), size: PX * 2, color: '255,255,255', add: false }); }
        if (at0(0.5)) { f.pup.fx.item = null; d.cx = f.x + D * 46; S8.warp(1.2); Au().play('heavy', 0.8); m.cam.shake(16); FX.rockBurst(d.cx, -4, 14, 460, 1, 0); shards(d.cx, -10, 16, pal(f).rgb.slice(1), 640, { up: 200 }); m.addEnt({ kind: 'fx', layer: 'front', owner: f, t: 0, dead: false, update(q) { this.t += q; if (this.t > 0.7) this.dead = true; }, draw(ctx) { put(ctx, CART, pal(f), d.cx, 10, { p: 5 }); } }); }
        S.cov = U.clamp((t - 0.55) / 0.36, 0, 1); return false;
      }
      S.cov = 1; m.gradeT.dark = 0; o.pup.set(PO.launched, 10); const st = S.st;
      if (!S.sc) { S.go('card'); S8.coin(1); S.pose(S.b, PO.stand, 1, 0.1); S.b.snap(PO.stand); }
      const boo = (n, o2) => m.ultHit(c, n, Object.assign({ stop: 0.02, shake: 6, sfx: 'punch' }, o2));
      if (S.sc === 'card') { S.pose(S.a, K.idle, 1, dt); S.pose(S.b, PO.stand, 1, dt); if (st > 0.62) { S.go('run'); S.chX = -30; S.bx = 150; S.by = 0; } return false; }
      if (S.sc === 'run') {
        S.pose(S.a, K.idle, 1, dt); S.pose(S.b, PO.run, 1, dt, true); S.chX = U.lerp(-34, 118, Math.min(1, st / 1.05)); S.bx = U.lerp(150, 172, Math.min(1, st / 1.3)); S.a.fx.chew = Math.floor(st * 12) % 2 ? 0 : 2;
        [0.62, 0.9, 1.18].forEach((q, i) => S.once('b' + i, q, () => { boo(15, { sfx: 'chomp' }); S8.chomp(1.2, i % 2); S.vy = 120; S.score(S.bx, 60, 100 * (i + 1)); })); S.vy = (S.vy || 0) - 700 * dt; S.by = Math.max(0, S.by + S.vy * dt); if (!S.by) S.vy = 0;
        if (Math.floor(st * 10) !== Math.floor((st - dt) * 10)) S8.chomp(0.35, Math.floor(st * 10) % 2);
        if (st > 1.42) { S.go('well'); S.lines = 0; S.sq = 0; S.pi = 0; } return false;
      }
      if (S.sc === 'well') {
        S.pose(S.a, st % 0.16 < 0.08 ? K.pad : K.padHit, 1, dt); S.pose(S.b, st > 1.05 ? PO.hug : PO.look, Math.floor(st * 6) % 2 ? 1 : -1, dt);
        while (S.pi < 8 && st > 0.06 + S.pi * 0.115) { const i = S.pi++, L = i % 2 === 0, T = (L ? T4 : R4)[i >> 1]; for (const [x, y] of T) S.cells.push({ c: L ? x : 6 + x, r: y, col: [0, 1, 2, 3][(i + (i >> 2)) % 4], y: 110, i }); }
        for (const q of S.cells) if (q.y > 0) { q.y -= 900 * dt; if (q.y <= 0) { q.y = 0; if (!S.ev['l' + q.i]) { S.ev['l' + q.i] = true; S8.thud(0.8); m.cam.shake(5); if (q.i % 2) boo(6, { sfx: 'thunk', stop: 0.01 }); } } }
        S.once('lid', 1.12, () => { S.cells.push({ c: 4, r: 4, col: 2, y: 100, i: 20 }, { c: 5, r: 4, col: 2, y: 100, i: 20 }, { c: 4, r: 5, col: 2, y: 100, i: 20 }, { c: 5, r: 5, col: 2, y: 100, i: 20 }); });
        S.once('hot', 1.32, () => { S.cells.forEach((q) => { if (q.r < 4) q.hot = true; }); S8.clear(1); S.sq = 0.9; });
        S.once('clr', 1.58, () => { S.cells = S.cells.filter((q) => q.r > 3); S.cells.forEach((q) => { q.r -= 4; q.y = 32; }); S.lines = 4; S.sq = 0.22; boo(26, { sfx: 'heavy', shake: 18, stop: 0.05 }); S8.boom(0.8); S.score(128, 90, 8000); });
        if (st > 1.9) { S.go('space'); S.sq = 0; S.shots = []; S.sy = 72; S.next = 0.12; for (let i = 0; i < 16; i++) S.cells.push({ x0: 158 + (i % 4) * 25, y0: 30 + ((i / 4) | 0) * 28, dt: 0, i }); S.left = U.shuffle(S.cells.slice(0, 16)); } return false;
      }
      if (S.sc === 'space') {
        S.pose(S.b, PO.hurt2, -1, dt); const mv = Math.floor(st * 7), ox = -Math.floor(mv / 4) * 5, oy = [0, 5, 10, 5][mv % 4] - 5; for (const q of S.cells) { q.x = q.x0 + ox; q.y = q.y0 + oy; if (q.dead) q.dt += dt; }
        const tg = S.left[S.left.length - 1]; if (tg) S.sy = U.damp(S.sy, tg.y, 26, dt);
        if (tg && st > S.next && S.left.length > 1) { S.next = st + 0.072; S.left.pop(); S.shots.push({ x: 48, y: S.sy, q: tg }); S8.shoot(0.6); }
        S.once('big', 1.34, () => { const q = S.left[0]; S.sy = q.y; S.shots.push({ x: 48, y: q.y, q, big: true }); S8.jump(1); });
        for (const s of S.shots) { s.x += (s.big ? 460 : 1100) * dt; s.y = U.damp(s.y, s.q.y, 20, dt); if (s.x >= s.q.x && !s.q.dead) { s.q.dead = true; s.hit = true; S.kills++; if (s.big) { boo(26, { sfx: 'heavy', shake: 16, stop: 0.05 }); S8.boom(1); S.score(s.q.x - 6, s.q.y, 5000); } else if (S.kills % 3 === 0) boo(6, { stop: 0.004, shake: 3 }); else S8.thud(0); if (!s.big) S8.stomp(0.4, S.kills % 5); } } S.shots = S.shots.filter((s) => !s.hit);
        if (st > 1.95) { S.go('reset'); S.flat = false; S.press = 0; S.hand = undefined; } return false;
      }
      if (S.sc === 'reset') {
        S.pose(S.b, st < 0.35 ? PO.stand : PO.hug, st < 0.2 ? 1 : -1, dt); if (st < 0.62) S.hand = U.lerp(-20, 44, E.out(U.clamp((st - 0.12) / 0.3, 0, 1))); else S.hand = Math.min(112, S.hand + 1500 * dt);
        if (S.flat) S.press = Math.min(5, S.press + 60 * dt); S.once('hand', 0.12, () => S8.warp(0.6));
        S.once('hit', 0.68, () => { S.flat = true; boo(30, { sfx: 'heavy', shake: 26, stop: 0.09 }); S8.boom(1.2); S.score(128, 84, 9999); });
        if (st > 1.12) { S.sc = 'reset'; S.off = Math.min(1, S.off + dt / 0.34 + 0.001); if (!d.offed) { d.offed = true; S8.die(0.8); o.x = U.clamp(f.x + D * 210, 150, m.arena.width - 150); o.y = -900; m.cam.x = f.x + D * 90; } }
        if (S.off < 1) return false; S.dead = true; S.sc = 'done'; d.fall = 0; return false;
      }
      // and back out of the television
      if (!d.boom) {
        o.onGround = false; o.y = Math.min(0, o.y + 2600 * dt); o.pup.set(PO.launched, 20); f.pose(K.hold, 14); m.focus = { x: (f.x + o.x) / 2, y: -190, z: 0.95, k: 6 };
        if (o.y >= 0) { d.boom = t; bang(f, o.x, -30, 190); m.impact(o.x, -50, 0.12); m.cam.shake(26); FX.decal(o.x, 0, 130, 'crack', 6); FX.rockBurst(o.x, -4, 20, 640, 1.2, 0); Au().play('quake', 0.8); m.addEnt(new KIT.Pop(f, o.x, -250, 'GAME OVER', { p: 9, life: 1.1, hot: false })); m.ultFinish(c, 112, D * 520, -860); f.pup.fx.face = 'glad'; S8.over(1); }
        return false;
      }
      const w = t - d.boom; f.pose(Math.floor(w * 5) % 2 ? K.winA : K.winB, 24); m.focus = { x: (f.x + o.x) / 2, y: -140, z: 0.95, k: 4 }; if (w > 1.05) { f.pup.fx.lock = false; return true; } return false;
    },
  };

  // =====================================================================
  // THE KILLS
  // =====================================================================
  function kfall(f, dt, m) {
    if (f.y < 0 || f.vy < 0) { f.vy += 2600 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y >= 0) { f.y = 0; f.vy = 0; FX.dust(f.x, 0, 5); } } else { f.vx = U.damp(f.vx, 0, 8, dt); f.x += f.vx * dt; }
    f.x = U.clamp(f.x, 60, m.arena.width - 60); f.onGround = f.y >= 0;
  }
  const blood = (f, x, y, n, v, a, w) => shards(x, y, n, [pal(f).rgb[1], pal(f).rgb[1], pal(f).rgb[1], pal(f).rgb[0]], v, a === undefined ? { up: 160 } : { a, w, up: 60 });
  /** a puddle that spreads out in squares */
  class Pool { constructor(f, x, w) { this.kind = 'fx'; this.layer = 'back'; this.owner = f; this.x = x; this.w = 0; this.to = w; this.t = 0; this.dead = false; } update(dt) { this.t += dt; this.w = U.damp(this.w, this.to, 2.4, dt); } draw(ctx) { const B = pal(this.owner), p = PX; if (this.w < 4) return; for (let i = 0; i < 3; i++) { const w = at(this.w * (1 - i * 0.22), p * 2); ctx.fillStyle = B.c[0]; ctx.fillRect(at(this.x, p) - w - p, i * p * 2 - p, w * 2 + p * 2, p * 3); } for (let i = 0; i < 3; i++) { const w = at(this.w * (1 - i * 0.22), p * 2); ctx.fillStyle = B.c[1]; ctx.fillRect(at(this.x, p) - w, i * p * 2, w * 2, p * 2); } ctx.fillStyle = B.c[3]; ctx.fillRect(at(this.x - this.w * 0.5, p), p, p * 4, p); } }
  const copy = (Q) => { const cv = document.createElement('canvas'); cv.width = cv.height = N; cv.getContext('2d').drawImage(Q.cv, 0, 0); return cv; };

  /** ten bricks across, with room for one person in the middle */
  class Well {
    constructor(f, o, c0) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.o = o; this.c0 = c0; this.L = []; this.t = 0; this.dead = false; this.cut = 0; this.sprite = false; this.cv = null; this.drop = 0; this.hot = -1; }
    piece(i) { const L = i % 2 === 0, T = (L ? T4 : R4)[i >> 1]; for (const [c, r] of T) this.L.push({ c: this.c0 + (L ? c - 5 : c + 1), r, col: (i + (i >> 2)) % 4, y: 620, i }); }
    lid() { for (const [c, r] of [[-1, 4], [0, 4], [-1, 5], [0, 5]]) this.L.push({ c: this.c0 + c, r, col: 3, y: 560, i: 99 }); }
    update(dt) { this.t += dt; this.landed = 0; for (const q of this.L) if (q.y > 0) { q.y -= 2600 * dt; if (q.y <= 0) { q.y = 0; if (this.last !== q.i || this.drop > 0) { this.last = q.i; this.landed++; } } } if (this.drop > 0) this.drop = Math.max(0, this.drop - 460 * dt); }
    /** the whole of row 0 goes, and what's in it */
    clear() { const f = this.owner; for (const q of this.L) if (q.r === 0) shards((q.c + 0.5) * CELL, -CELL / 2, 4, pal(f).rgb.slice(1), 560, { up: 220 }); this.L = this.L.filter((q) => q.r !== 0); for (const q of this.L) { q.r--; q.y += CELL; } this.cut++; this.drop = CELL; this.hot = -1; this.last = -1; }
    draw(ctx) {
      const B = pal(this.owner), o = this.o, x0 = this.c0 * CELL;
      if (this.sprite) {
        const p = PX; if (this.cv) hard(ctx, () => { for (let r = this.cut; r < 4; r++) { const sy = r === 3 ? 0 : CY - 8 * (r + 1), sh = r === 3 ? CY - 24 : 8, hot = this.hot === 0 && r === this.cut && Math.floor(this.t * 16) % 2; const y = -(r - this.cut) * CELL - this.drop, h = sh * p; if (hot) { ctx.fillStyle = B.c[3]; ctx.fillRect(x0 - CELL, y - CELL, CELL * 2, CELL); } else ctx.drawImage(this.cv, CX - 20, sy, 40, sh, x0 - 20 * p, y - h, 40 * p, h); } });
        else show(ctx, demake(o.pup, B, p), at(o.x, p), at(o.y, p), p);
        // where he's been cut: raw meat, one pixel deep
        if (this.cv && this.cut > 0 && this.cut < 4 && this.hot !== 0) { ctx.fillStyle = B.c[1]; ctx.fillRect(x0 - 14, -this.drop - PX * 2, 28, PX * 2); ctx.fillStyle = B.c[3]; ctx.fillRect(x0 - 4, -this.drop - PX * 2, 7, PX * 2); }
      }
      for (const q of this.L) put(ctx, this.hot === 0 && q.r === 0 && Math.floor(this.t * 16) % 2 ? HOT : TILES[q.col], B, q.c * CELL, -(q.r + 1) * CELL - at(q.y, PX), { ax: 0, ay: 0 });
    }
  }

  /** the quick one: walled in, and cleared a line at a time */
  function killStep(k, dt, m) {
    const f = k.f, o = k.o, d = k.d, fx = f.pup.fx;
    if (kat(k, 0.01)) { d.dir = U.sign(o.x - f.x) || f.facing; const c0 = Math.round(U.clamp(o.x, 260, m.arena.width - 260) / CELL); d.x0 = c0 * CELL; d.W = m.addEnt(new Well(f, o, c0)); d.n = 0; d.cl = 0; fx.lock = true; fx.item = 'pad'; fx.face = 'mad'; }
    const D = d.dir, W = d.W; f.facing = D; kfall(f, dt, m); const tx = d.x0 - D * 262; f.x = U.damp(f.x, tx, 7, dt);
    f.pose(k.t % 0.16 < 0.08 ? K.pad : K.padHit, 40);
    if (k.t < 0.62) {
      kfall(o, dt, m); o.x = U.damp(o.x, d.x0, 10, dt); o.pup.set(o.onGround ? PO.kneel : PO.launched, 12); focus(m, d.x0 - D * 90, -120, 1.2, 4);
      if (kat(k, 0.4)) { W.sprite = true; o.kv.hide = true; o.kv.noShadow = true; S8.warp(1.2); shards(o.x, o.y - 56, 16, pal(f).rgb.slice(1), 460); o.pup.flash = 0; } return false;
    }
    o.x = d.x0; o.y = 0; o.onGround = true;
    while (d.n < 8 && k.t > 0.62 + d.n * 0.17) W.piece(d.n++);
    if (W.landed && k.t < 2.6) { S8.thud(1); m.cam.shake(8); o.facing = -o.facing; FX.dust(d.x0 + U.rand(-90, 90), 0, 2); }
    if (k.t < 2.35) { o.pup.set(k.t < 1.2 ? PO.look : Math.floor(k.t * 7) % 2 ? PO.push : PO.hug, 16); focus(m, d.x0 - D * 60, -118, 1.32, 4); if (kat(k, 2.12)) { W.lid(); } return false; }
    if (kat(k, 2.35)) { o.pup.snap(PO.hug); o.pup.t += 1; }
    if (k.t < 2.62) { o.pup.set(PO.hug, 30); focus(m, d.x0, -100, 1.75, 7); if (kat(k, 2.5)) { W.cv = copy(demake(o.pup, pal(f), PX)); } return false; }
    // one, two, three... and the one with the head in it
    const AT = [2.66, 3.12, 3.58, 4.35];
    if (d.cl < 4) {
      const a = AT[d.cl]; if (kat(k, a)) { W.hot = 0; S8.clear(0.9); }
      if (k.t >= a + 0.2) {
        const i = d.cl++; W.clear(); for (const s of [-1, 1]) blood(f, d.x0 + s * 20, -CELL / 2, 13 + i * 4, 900 + i * 90, s > 0 ? -0.35 : Math.PI + 0.35, 0.45); blood(f, d.x0, -CELL, 8, 520); m.cam.shake(12 + i * 4); m.hitstop = Math.max(m.hitstop, 0.05); Au().play('splat', 1); Au().play('crunch', 0.8); S8.boom(0.7);
        if (!d.pool) d.pool = m.addEnt(new Pool(f, d.x0, 60)); d.pool.to = 70 + i * 45; pop(f, d.x0 + D * 170, -150, [100, 300, 500, 800][i], { p: 5 + i, hot: i === 3, life: 0.8 });
        if (i === 3) { m.impact(d.x0, -20, 0.12); m.cam.shake(26); W.sprite = false; fx.face = 'glad'; }
      }
      focus(m, d.x0, d.cl === 3 ? -40 : -84, d.cl === 3 ? 2.3 : 1.7, 5); return false;
    }
    if (kat(k, 4.78)) { S8.thud(1.2); m.cam.shake(9); m.addEnt(new KIT.Pop(f, d.x0 - D * 90, -262, 'GAME OVER', { p: 9, life: 0.95 })); S8.over(1); fx.item = null; }
    if (k.t > 4.78) f.pose(Math.floor(k.t * 5) % 2 ? K.winA : K.winB, 24);
    focus(m, d.x0 - D * 100, -130, 1.15, 4); if (k.t > 5.7) { fx.lock = false; return true; } return false;
  }

  // ---------------- the Grand Final: they ARE the level ----------------
  class Level {
    constructor(f, o) { this.kind = 'fx'; this.layer = 'front'; this.owner = f; this.o = o; this.t = 0; this.dead = false; this.mode = 0; this.p = PX; this.x = o.x; this.y = 0; this.balls = []; this.cv = null; this.txt = null; }
    /** take their picture, and find the head in it */
    freeze() {
      const Q = demake(this.o.pup, pal(this.owner), PX), J = this.o.pup.J; this.cv = copy(Q); this.g = this.cv.getContext('2d', { willReadFrequently: true }); this.d = Uint8Array.from(Q.d);
      this.h = [Math.round((J.head.x - this.o.pup.x) / PX) + CX, Math.round((J.head.y - this.o.pup.y) / PX) + CY]; this.n0 = this.count(); this.f0 = 1;
    }
    count() { let n = 0; for (let i = 0; i < this.d.length; i++) if (this.d[i]) n++; return n; }
    isHead(x, y) { return Math.hypot(x - this.h[0], y - this.h[1]) < 6.4 || (y < this.h[1] && Math.abs(x - this.h[0]) < 10); }
    /** knock a square out of them. Returns how many pixels went */
    hole(px, py, r, head) {
      let n = 0; const f = this.owner, B = pal(f); for (let y = py - r; y <= py + r; y++) for (let x = px - r; x <= px + r; x++) { if (x < 0 || y < 0 || x >= N || y >= N) continue; const i = y * N + x; if (!this.d[i] || (!head && this.isHead(x, y))) continue; const c = this.d[i] - 1; this.d[i] = 0; this.g.clearRect(x, y, 1, 1); n++; if (Math.random() < 0.3) { const q = this.world(x, y); FX.add({ type: 'pixel', x: q[0], y: q[1], vx: U.rand(-420, 420), vy: U.rand(-480, 120), ay: 1500, floor: 0, life: U.rand(0.6, 1.3), size: this.p * 0.9, color: Math.random() < 0.6 ? B.rgb[1] : B.rgb[c], add: false }); } }
      return n;
    }
    world(x, y) { return [this.x + (x - CX) * this.p, this.y + (y - CY) * this.p]; }
    grid(x, y) { return [Math.round((x - this.x) / this.p + CX), Math.round((y - this.y) / this.p + CY)]; }
    solid(x, y) { return x >= 0 && y >= 0 && x < N && y < N && this.d[y * N + x]; }
    update(dt) { this.t += dt; }
    draw(ctx) {
      const f = this.owner, B = pal(f), o = this.o;
      if (this.mode === 1) { if (Math.floor(this.t * 18) % 2) show(ctx, demake(o.pup, B, PX), at(o.x, PX), at(o.y, PX), PX); return; }
      if (this.cv && this.mode === 2) hard(ctx, () => ctx.drawImage(this.cv, this.x - CX * this.p, this.y - CY * this.p, N * this.p, N * this.p));
      if (this.cv && this.mode === 3 && this.hd) { const q = this.hd, s = 26, r = 13; ctx.save(); ctx.translate(at(q.x, 4), at(q.y, 4)); ctx.rotate(Math.round(q.r / 1.5708) * 1.5708); if (q.flip) ctx.scale(-1, 1); hard(ctx, () => { ctx.beginPath(); if (q.bite) ctx.rect(q.bite > 0 ? -r * this.p : 0, -s * this.p, r * this.p, s * 2 * this.p); else ctx.rect(-s * this.p, -s * this.p, s * 2 * this.p, s * 2 * this.p); ctx.clip(); ctx.drawImage(this.cv, this.h[0] - r, this.h[1] - 18, s, 26, -r * this.p, -18 * this.p, s * this.p, 26 * this.p); }); ctx.restore(); }
      if (this.pad) { const p = PX, w = 26 * p, x = at(this.pad.x, p) - w / 2, y = at(this.pad.y, p); ctx.fillStyle = B.c[0]; ctx.fillRect(x, y, w, p * 6); ctx.fillStyle = B.c[3]; ctx.fillRect(x + p, y + p, w - p * 2, p * 4); ctx.fillStyle = B.c[1]; ctx.fillRect(x + p * 4, y + p, w - p * 8, p * 4); ctx.fillStyle = B.c[2]; ctx.fillRect(x + p * 10, y + p, w - p * 20, p * 4); }
      for (const b of this.balls) { ctx.globalAlpha = 0.4; ctx.fillStyle = B.c[2]; ctx.fillRect(at(b.x - b.vx * 0.02, PX) - 7, at(b.y - b.vy * 0.02, PX) - 7, 14, 14); ctx.globalAlpha = 1; put(ctx, this.balls.length > 3 ? BALLH : BALL, B, b.x, b.y, { ay: 0.5 }); }
      if (this.txt) for (const q of this.txt) write(ctx, q.s, q.x, q.y, q.p, B.c[q.c === undefined ? 3 : q.c], { ink: B.c[0], drop: true });
    }
    /** the table at the very end */
    screen(ctx) {
      const T = this.rank; if (!T) return; const B = pal(this.owner), c = B.c, x = 640, y = 150, h = Math.min(1, T.t * 6) * 330; ctx.fillStyle = c[3]; ctx.fillRect(x - 420, y - 5, 840, h + 10); ctx.fillStyle = c[0]; ctx.fillRect(x - 410, y + 5, 820, Math.max(0, h - 10)); if (h < 320) return;
      write(ctx, 'HIGH SCORES', x, y + 34, 7, c[2]); write(ctx, '1ST', x - 340, y + 122, 7, c[3], { align: 'left' }); write(ctx, 'BIT', x - 160, y + 122, 7, c[3], { align: 'left' }); write(ctx, '999999', x + 350, y + 122, 7, c[3], { align: 'right' });
      write(ctx, '2ND', x - 340, y + 192, 7, c[1], { align: 'left' }); write(ctx, T.name.slice(0, T.left), x - 160, y + 192, 7, c[1], { align: 'left' }); write(ctx, '0', x + 350, y + 192, 7, c[1], { align: 'right' });
      if (T.left === 0 && Math.floor(T.t * 5) % 2) { ctx.fillStyle = c[1]; ctx.fillRect(x - 160, y + 192, 35, 35); } write(ctx, 'THANK YOU FOR PLAYING', x, y + 272, 4, c[3]);
    }
  }

  function finaleStep(k, dt, m) {
    const f = k.f, o = k.o, d = k.d, fx = f.pup.fx, B = pal(f);
    if (kat(k, 0.01)) { d.dir = U.sign(o.x - f.x) || f.facing; d.x0 = U.clamp(o.x, 420, m.arena.width - 420); d.L = m.addEnt(new Level(f, o)); fx.lock = true; fx.item = 'cart'; fx.face = null; m.gradeT.dark = 0.3; }
    const D = d.dir, x0 = d.x0, L = d.L; L.o = o;
    // the dust off it... and in it goes
    if (k.t < 1.2) {
      kfall(o, dt, m); kfall(f, dt, m); o.x = U.damp(o.x, x0, 6, dt); o.facing = D; f.facing = D; f.x = U.damp(f.x, x0 - D * 54, 9, dt); o.pup.set(o.onGround ? PO.kneel : PO.launched, 12);
      f.pose(k.t < 0.35 ? K.hold : k.t < 0.85 ? K.blow : K.hold, 14); focus(m, x0 - D * 24, -92, 1.9, 5);
      if (kat(k, 0.5)) { const h = f.pup.J.head; Au().play('whoosh', 0.9); for (let i = 0; i < 12; i++) FX.add({ type: 'pixel', x: h.x + D * 34, y: h.y + U.rand(-8, 8), vx: D * U.rand(120, 460), vy: U.rand(-140, 60), drag: 2, life: U.rand(0.3, 0.7), size: PX * 2, color: '255,255,255', add: false }); }
      return false;
    }
    if (kat(k, 1.2)) {
      fx.item = null; fx.face = 'mad'; f.pup.snap(K.jam); const h = o.pup.J.head; blood(f, h.x, h.y - 10, 34, 760); Au().play('crunch', 1.3); Au().play('heavy', 1); Au().play('splat', 1); S8.warp(1.3); m.cam.shake(24); m.hitstop = 0.16; m.impact(h.x, h.y, 0.1); d.in = true; m.gradeT.dark = 0;
      m.addEnt({ kind: 'fx', layer: 'front', owner: f, dead: false, update() { if (k.t > 2.0) this.dead = true; }, draw(ctx) { const J = o.pup.J; if (k.t < 1.96) put(ctx, CART, B, J.head.x, J.head.y - 4, { p: PX }); } }); d.pool = m.addEnt(new Pool(f, x0, 50));
    }
    if (k.t < 2.0) {
      f.pose(k.t < 1.4 ? K.jam : K.idle, 14); o.kv.shake = 1.6; o.pup.set(k.t > 1.78 ? K.star : Math.floor(k.t * 16) % 2 ? PO.hurt : PO.castUp, 40); if (k.t > 1.3) f.x = U.damp(f.x, x0 - D * 120, 6, dt);
      if (kat(k, 1.55)) L.mode = 1; if (k.t > 1.55 && Math.floor(k.t * 10) !== Math.floor(k.pt * 10)) S8.warp(0.5); if (Math.random() < dt * 24) blood(f, o.pup.J.head.x, o.pup.J.head.y, 2, 300); focus(m, x0 - D * 20, -96, 1.7, 5); return false;
    }
    if (kat(k, 2.0)) { o.kv.hide = true; o.kv.noShadow = true; o.facing = D; L.freeze(); L.mode = 2; L.x = x0; L.y = 0; S8.power(1); shards(x0, -70, 24, B.rgb.slice(1), 620); d.n = 0; }
    // bigger, and bigger, up to the ceiling
    const TOP = -250;
    if (k.t < 2.6) { const u = Math.floor(span(k, 2.0, 2.5) * 5) / 5; L.p = at(U.lerp(PX, 8, u), 0.5); L.y = U.lerp(0, TOP, u); f.facing = D; f.x = U.damp(f.x, x0, 6, dt); f.pose(K.hold, 14); L.pad = { x: f.x, y: -146 }; focus(m, x0, -285, 0.8, 5); if (Math.floor(k.t * 10) !== Math.floor(k.pt * 10)) S8.jump(0.6); return false; }
    const ball = (x, y, a, v) => L.balls.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, v, c: 0 });
    if (k.t < 6.1) {
      if (kat(k, 2.62)) { ball(x0, -170, -1.9, 1000); S8.ball(1.2, 6); } if (kat(k, 3.7)) { ball(x0 - 60, -180, -1.2, 1150); ball(x0 + 60, -180, -2.0, 1150); S8.power(0.8); pop(f, x0 + D * 330, -120, 'MULTI BALL!', { p: 6, hot: true, life: 1 }); } if (kat(k, 4.7)) { for (let i = 0; i < 6; i++) ball(x0 + (i - 2.5) * 40, -180, -Math.PI / 2 + (i - 2.5) * 0.22, 1300); S8.power(1); pop(f, x0 + D * 330, -120, 'x 9', { p: 10, hot: true, life: 1 }); }
      let low = null;
      for (const b of L.balls) {
        b.c -= dt; const n = 4; for (let i = 0; i < n; i++) {
          b.x += (b.vx * dt) / n; b.y += (b.vy * dt) / n; const q = L.grid(b.x, b.y);
          if (b.c <= 0 && L.solid(q[0], q[1]) && !L.isHead(q[0], q[1])) { const got = L.hole(q[0], q[1], L.balls.length > 3 ? 3 : 2); b.c = 0.03; if (b.vy < 0) b.vy = -b.vy; b.vx += U.rand(-260, 260); d.n++; S8.ball(0.8, d.n % 12); if (got && d.n % 2 === 0) Au().play('splat', 0.5); m.cam.shake(4 + L.balls.length * 0.5); m.hitstop = Math.max(m.hitstop, L.balls.length < 3 ? 0.04 : 0.008); if (d.n % 3 === 0) d.pool.to = Math.min(230, d.pool.to + 9); } else if (L.solid(q[0], q[1]) && L.isHead(q[0], q[1]) && b.c <= 0) { b.vy = Math.abs(b.vy); b.vx = -b.vx; b.c = 0.08; S8.ball(0.6, 11); }
          if (b.x < x0 - 470 && b.vx < 0) b.vx = -b.vx; if (b.x > x0 + 470 && b.vx > 0) b.vx = -b.vx; if (b.y < -640 && b.vy < 0) b.vy = -b.vy;
          if (b.y > -156 && b.vy > 0) { b.y = -156; const a = Math.atan2(TOP - 120 - U.rand(-110, 110) - b.y, x0 + U.rand(-110, 110) - b.x); b.v = Math.min(1700, b.v * 1.07); b.vx = Math.cos(a) * b.v; b.vy = Math.sin(a) * b.v; S8.ball(0.7, 3); f.pup.flash = 0.03; d.px = b.x; }
        }
        if (b.vy > 0 && (!low || b.y > low.y)) low = b;
      }
      if (low) f.x = U.damp(f.x, U.clamp(low.x, x0 - 300, x0 + 300), 16, dt); f.facing = low && low.x < f.x ? -1 : 1; f.y = 0; f.onGround = true; f.pose(K.hold, 20); L.pad = { x: f.x, y: -146 }; focus(m, x0, -285, 0.8, 5);
      // whatever is still hanging on by five
      if (k.t > 5.5 && d.n) { for (let i = 0; i < 5; i++) { const y = Math.floor(U.rand(L.h[1], CY + 2)), x = CX + Math.floor(U.rand(-16, 16)); L.hole(x, y, 3); } }
      return false;
    }
    if (kat(k, 6.1)) { for (let y = 0; y < N; y += 6) for (let x = 0; x < N; x += 6) L.hole(x, y, 3); const q = L.world(L.h[0], L.h[1]); L.mode = 3; L.pad = null; for (const b of L.balls) shards(b.x, b.y, 4, B.rgb.slice(1), 300); L.balls.length = 0; L.hd = { x: q[0], y: q[1], vy: -200, vx: 0, r: 0, n: 0 }; S8.boom(1.2); m.cam.shake(22); blood(f, q[0], q[1] + 40, 40, 900); d.fy = -46; }
    const H = L.hd;
    if (k.t < 7.0) {
      H.vy += 2400 * dt; H.y += H.vy * dt; H.r = Math.max(0, H.r + (H.y < d.fy ? 5 * dt : 0)); if (H.y > d.fy) { H.y = d.fy; if (H.n++ < 2) { H.vy = -480 / H.n; S8.thud(1.2); Au().play('splat', 1); m.cam.shake(14); blood(f, H.x, -10, 20, 620); } else H.vy = 0; } if (H.n > 1) H.r = U.damp(H.r, 0, 12, dt);
      f.pose(K.idle, 12); f.x = U.damp(f.x, x0 - D * 190, 6, dt); f.facing = D; focus(m, x0 - D * 60, -160, 1.1, 4); return false;
    }
    // CONTINUE?
    if (k.t < 9.35) {
      H.r = 0; H.y = d.fy; const n = Math.max(0, 9 - Math.floor((k.t - 7.0) / 0.21)); if (n !== d.cn) { d.cn = n; S8.say(1.3, n); H.flip = !H.flip; if (n < 4) H.y -= 6; }
      L.txt = n > 0 ? [{ s: 'CONTINUE?', x: x0 - D * 60, y: -316, p: 8, c: 3 }, { s: String(n), x: x0 - D * 60, y: -250, p: 14, c: n < 4 ? 1 : 2 }] : [{ s: 'GAME OVER', x: x0 - D * 60, y: -290, p: 12, c: 1 }]; if (n === 0 && !d.over) { d.over = true; S8.over(1.2); }
      // he has a coin. He looks at it, he looks at them, and he puts it back
      const u = k.t; fx.item = u > 7.4 && u < 8.55 ? 'coin' : null; f.x = U.damp(f.x, x0 - D * (u > 7.3 && u < 8.9 ? 118 : 190), 6, dt); if (kat(k, 7.5)) S8.coin(1); fx.face = u > 8.55 && u < 8.9 ? 'glad' : null; f.pose(u < 7.4 ? K.idle : u < 8.2 ? K.jab : u < 8.55 ? K.hold : K.shrug, 12); if (kat(k, 8.55)) { S8.coin(0.8); pop(f, f.x, -170, '+1', { p: 5, hot: true }); } focus(m, x0 - D * 60, -150, 1.2, 4); return false;
    }
    // lunch
    if (kat(k, 9.35)) { L.txt = null; fx.item = null; f.pup.flash = 0.06; fx.chomp = true; fx.big = 1; S8.warp(1); d.fx = f.x; }
    if (k.t < 10.5) {
      fx.chomp = true; const u = span(k, 9.45, 9.72); fx.chew = k.t < 9.45 ? 2 : k.t < 9.74 ? 2 : Math.floor(k.t * 9) % 2 ? 0 : 1; if (k.t > 9.72 && k.t < 9.78) fx.chew = 0; f.x = U.lerp(d.fx, x0 - D * 66, u); f.facing = D;
      if (kat(k, 9.74)) { H.bite = D > 0 ? -1 : 1; if (D > 0) H.bite = -1; S8.chomp(1.4, 0); Au().play('crunch', 1.3); Au().play('splat', 1); blood(f, x0 - D * 10, -50, 40, 880); m.cam.shake(18); m.hitstop = 0.1; d.pool.to += 60; }
      if (kat(k, 10.02)) { L.mode = 4; f.x += D * 24; S8.chomp(1.4, 1); Au().play('crunch', 1.3); blood(f, x0 + D * 20, -50, 34, 760); m.cam.shake(18); m.impact(x0, -50, 0.08); d.pool.to += 40; } if (k.t > 9.8 && k.t < 10.02) fx.chew = 2;
      if (k.t > 10.05 && Math.floor(k.t * 9) !== Math.floor(k.pt * 9)) { S8.chomp(0.8, Math.floor(k.t * 9) % 2); blood(f, x0 - D * 10, -34, 4, 300); } if (k.t > 10.02) f.x = U.damp(f.x, x0 - D * 60, 6, dt); focus(m, x0 - D * 40, -90, 1.55, 6); return false;
    }
    if (kat(k, 10.5)) { fx.chomp = false; f.pup.flash = 0.06; fx.face = 'glad'; pop(f, f.x, -168, 'BURP', { p: 4 }); S8.die(0.5); L.rank = { t: 0, name: String((o.def && o.def.name) || 'P2').replace(/[^A-Za-z0-9 ]/g, '').slice(0, 8), left: 8 }; L.rank.left = L.rank.name.length; d.rn = 11.1; }
    if (L.rank) { L.rank.t += dt; if (k.t > d.rn && L.rank.left > 0) { L.rank.left--; d.rn = k.t + 0.075; S8.tick(1.6); } }
    f.pose(Math.floor(k.t * 5) % 2 ? K.winA : K.winB, 24); focus(m, x0 - D * 40, -40, 1.25, 4);
    if (k.t > 12.9) { L.rank = null; fx.lock = false; return true; } return false;
  }
  const withSkin = (fn) => ({ update(k, dt, m) { const prev = SL.Skins.fxOn(k.f); try { return fn(k, dt, m); } finally { SL.Skins.fxOff(prev); } } });
  SL.Kills = SL.Kills || {};
  SL.Kills.bit = { kill: withSkin(killStep), finale: withSkin(finaleStep) };
})();
