/* =====================================================================
   TEMPO — The Grandmaster (chess)
   Plays chess the way other people breathe. Has never once believed in
   luck, and came down from the expensive seats to say so.

   THE BOARD: the moment she sets a piece down, a chessboard appears
   behind the fight, standing up on its edge: files run along the floor,
   ranks go up into the air. Her pieces stand on its squares.
   HER CLOCK: her pieces don't move whenever they like. Her chess clock
   ticks, and on every tick ONE piece makes ONE move, by its own rules:
   pawns step forward and strike up and ahead, rooks slide along a rank
   or a file, bishops along the diagonals, knights jump in an L over
   anything in the way. The square a piece is about to move to lights
   up a tick before it goes, so a sharp foe can step out of it.
   CHECK: when two of her pieces have the foe's square at once, both
   take it together, and no guard covers that.
   A piece the foe hits is captured. A pawn that walks far enough is
   promoted to a queen.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;
  /** balance: a flat damage multiplier on everything the kit does (tuned against the whole roster) */
  const KIT = 0.82;
  const WALNUT = '#7a4a2a', WALNUT_B = '#5e381f', IVORY = '#f3ead6', IVORY_D = '#d9c9a6', EBONY = '#2e1c10';
  const WALNUT_RGB = '122,74,42', IVORY_RGB = '243,234,214', RED_RGB = '216,50,60', RED = '#d8323c';
  /** one square of the board, in world units */
  const SQ = 84;
  /** her clock: one move every TICK seconds */
  const TICK = 0.38;
  /** against a person: a slower clock, a longer look at the square that's about to be taken, and fewer pieces */
  const SLOW = { tick: 0.46, warn: 0.38, max: 4 };
  /** most pieces she keeps on the board at once */
  const MAXP = 5;
  const RANKS = 5;
  const hide = () => SL.Settings.get('hideCallouts');
  const word = (x, y, s, c, sz) => { if (!hide()) FX.text(x, y, s, c || '#ffffff', sz || 30); };

  // ---------------- element ----------------
  SL.Elements.chess = {
    rgb: WALNUT_RGB, card: 'mote', sfx: 'clack',
    hit(x, y, p) { chips(x, y, Math.round(3 + 4 * p)); },
    jump(x, y) { FX.ring(x, y, { r0: 6, r1: 44, life: 0.25, color: IVORY_RGB, w: 4, flat: 0.35 }); },
    mote(x, y, vx, vy) { FX.add({ type: 'spark', x, y, vx: vx * 0.4, vy: vy * 0.4, drag: 2, life: 0.5, size: 2.6, color: Math.random() < 0.5 ? IVORY_RGB : WALNUT_RGB, len: 1 }); },
  };
  if (SL.AtkFX) {
    SL.AtkFX.SHED.chess = function (x, y, vx, vy) {
      if (Math.random() < 0.3) FX.add({ type: 'line', x, y, vx: vx * 0.1, vy: vy * 0.1, life: 0.25, size: 2, len: 8, rot: Math.random() < 0.5 ? 0 : Math.PI / 2, vr: 0, color: IVORY_RGB, add: false, layer: 1 });
    };
  }
  /** little square chips of ivory and walnut */
  function chips(x, y, n) {
    for (let i = 0; i < n; i++) FX.add({ type: 'line', x: x + U.rand(-10, 10), y: y + U.rand(-10, 10), vx: U.rand(-300, 300), vy: U.rand(-420, -80), ay: 1500, life: U.rand(0.4, 0.7), size: 5, len: 6, rot: Math.random() * 6, vr: U.rand(-10, 10), color: i % 2 ? IVORY_RGB : WALNUT_RGB, add: false, layer: 1 });
  }

  // ---------------- the pieces, drawn ----------------
  /** a chess piece standing on (x, y): type p/r/b/n/q/k, height H, facing dir (knights look that way) */
  function drawPiece(ctx, type, x, y, H, dir, a, fill, tilt) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    if (tilt) ctx.rotate(tilt);
    const s = H / 70;
    ctx.scale(s * (dir < 0 ? -1 : 1), s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillStyle = fill || IVORY;
    const path = () => {
      ctx.beginPath();
      // the base, the same for all of them
      ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(18, -7); ctx.lineTo(12, -10);
      if (type === 'p') {
        ctx.lineTo(8, -14); ctx.lineTo(5, -30); ctx.lineTo(10, -33); ctx.lineTo(5, -36);
        ctx.arc(0, -44, 10, 0.5, Math.PI - 0.5, true);
        ctx.lineTo(-10, -33); ctx.lineTo(-5, -30); ctx.lineTo(-8, -14);
      } else if (type === 'r') {
        ctx.lineTo(11, -14); ctx.lineTo(9, -46); ctx.lineTo(14, -50); ctx.lineTo(14, -62); ctx.lineTo(8, -62); ctx.lineTo(8, -56);
        ctx.lineTo(3, -56); ctx.lineTo(3, -62); ctx.lineTo(-3, -62); ctx.lineTo(-3, -56); ctx.lineTo(-8, -56); ctx.lineTo(-8, -62); ctx.lineTo(-14, -62);
        ctx.lineTo(-14, -50); ctx.lineTo(-9, -46); ctx.lineTo(-11, -14);
      } else if (type === 'b') {
        ctx.lineTo(7, -14); ctx.lineTo(5, -36); ctx.lineTo(10, -39); ctx.lineTo(6, -42);
        ctx.quadraticCurveTo(13, -52, 0, -64); ctx.quadraticCurveTo(-13, -52, -6, -42);
        ctx.lineTo(-10, -39); ctx.lineTo(-5, -36); ctx.lineTo(-7, -14);
      } else if (type === 'n') {
        ctx.lineTo(10, -16); ctx.lineTo(13, -30); ctx.quadraticCurveTo(14, -52, 0, -62); ctx.lineTo(-2, -66); ctx.lineTo(-6, -60);
        ctx.quadraticCurveTo(-14, -56, -18, -44); ctx.lineTo(-15, -40); ctx.lineTo(-6, -44); ctx.quadraticCurveTo(-2, -34, -10, -22); ctx.lineTo(-12, -10);
      } else if (type === 'q') {
        ctx.lineTo(8, -16); ctx.lineTo(6, -44); ctx.lineTo(12, -48); ctx.lineTo(16, -64); ctx.lineTo(8, -56); ctx.lineTo(4, -68); ctx.lineTo(0, -58);
        ctx.lineTo(-4, -68); ctx.lineTo(-8, -56); ctx.lineTo(-16, -64); ctx.lineTo(-12, -48); ctx.lineTo(-6, -44); ctx.lineTo(-8, -16);
      } else {
        ctx.lineTo(8, -16); ctx.lineTo(6, -48); ctx.lineTo(12, -52); ctx.lineTo(9, -62); ctx.lineTo(3, -62); ctx.lineTo(3, -66); ctx.lineTo(7, -66); ctx.lineTo(7, -70);
        ctx.lineTo(3, -70); ctx.lineTo(3, -75); ctx.lineTo(-3, -75); ctx.lineTo(-3, -70); ctx.lineTo(-7, -70); ctx.lineTo(-7, -66); ctx.lineTo(-3, -66); ctx.lineTo(-3, -62);
        ctx.lineTo(-9, -62); ctx.lineTo(-12, -52); ctx.lineTo(-6, -48); ctx.lineTo(-8, -16);
      }
      ctx.lineTo(-12, -10); ctx.lineTo(-18, -7); ctx.closePath();
    };
    path(); ctx.fill(); ctx.stroke();
    // a walnut band round the base, and a shine
    ctx.fillStyle = WALNUT_B; ctx.beginPath(); ctx.rect(-18, -6, 36, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-4, -18); ctx.lineTo(-3, -30); ctx.stroke();
    if (type === 'n') { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-5, -54, 2, 0, TAU); ctx.fill(); }
    if (type === 'b') { ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-2, -56); ctx.lineTo(4, -48); ctx.stroke(); }
    ctx.restore();
  }

  // ---------------- the board ----------------
  const fileOf = (x) => Math.floor(x / SQ);
  const cx = (file) => (file + 0.5) * SQ;
  const baseY = (rank) => -rank * SQ;
  /** the squares a fighter's body is in: one file, a run of ranks */
  function cellsOf(o) {
    const h = Math.max(0, -o.y), k = o.size || 1;
    return { f: fileOf(o.x), lo: Math.floor(h / SQ), hi: Math.floor((h + 100 * k) / SQ) };
  }
  const NAMES = { p: 'PAWN', r: 'ROOK', b: 'BISHOP', n: 'KNIGHT', q: 'QUEEN', k: 'KING' };
  /** what each piece does when it takes */
  const HIT = {
    p: { dmg: 10, kb: [260, -260], stun: 0.4 },
    r: { dmg: 15, kb: [420, -300], stun: 0.45, guardBreak: true },
    b: { dmg: 14, kb: [300, -420], stun: 0.45 },
    n: { dmg: 15, kb: [220, -820], launch: true },
    q: { dmg: 22, kb: [420, -720], launch: true, heavy: true },
  };
  /** does a piece at (pf, pr) attack square (f, r)? (other pieces don't block: this is her board) */
  function attacks(pc, f, r) {
    const df = f - pc.f, dr = r - pc.r, adf = Math.abs(df), adr = Math.abs(dr);
    if (r < 0 || r >= RANKS) return false;
    switch (pc.type) {
      case 'p': return df === pc.dir && (dr === 0 || dr === 1);
      case 'r': return (dr === 0 && adf > 0 && adf <= 7) || (df === 0 && adr > 0);
      case 'b': return adf === adr && adf > 0 && adf <= 6;
      case 'n': return (adf === 1 && adr === 2) || (adf === 2 && adr === 1);
      case 'q': return (dr === 0 && adf > 0 && adf <= 7) || (df === 0 && adr > 0) || (adf === adr && adf > 0 && adf <= 6);
    }
    return false;
  }
  /** the square in the foe's body this piece would take, or null */
  function target(pc, C) {
    for (let r = C.lo; r <= Math.min(C.hi, RANKS - 1); r++) if (attacks(pc, C.f, r)) return { f: pc.type === 'p' ? pc.f + pc.dir : C.f, r: pc.type === 'p' ? pc.r : r };
    return null;
  }
  /** the squares a piece could move to (quietly), nearest first */
  function moves(pc) {
    const out = [];
    const add = (f, r) => { if (r >= 0 && r < RANKS) out.push({ f, r }); };
    if (pc.type === 'p') { add(pc.f + pc.dir, pc.r); return out; }
    if (pc.type === 'n') { for (const [a, b] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) add(pc.f + a, pc.r + b); return out; }
    const dirs = pc.type === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : pc.type === 'b' ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
    for (const [a, b] of dirs) for (let n = 1; n <= 5; n++) add(pc.f + a * n, pc.r + b * n);
    return out;
  }

  class Piece {
    constructor(type, f, r, dir) {
      this.type = type; this.f = f; this.r = r; this.dir = dir;
      this.x = cx(f); this.y = baseY(r);
      this.mv = null; this.a = 0; this.dead = false; this.gone = 0; this.steps = 0;
      // takes before it leaves the board (quiet moves are free), how many knocks it can stand, and how long it can stand about
      this.left = type === 'p' ? 2 : 3; this.hp = type === 'p' ? 1 : 2; this.inv = 0; this.life = 11;
      this.tilt = 0; this.pop = 0.25;
    }
  }

  /** her board: the pieces, her clock, and the squares about to be taken */
  class Board {
    constructor(f) {
      this.kind = 'fx'; this.layer = 'back'; this.f = f; this.dead = false;
      this.pieces = []; this.clock = 0; this.plan = null; this.a = 0; this.t = 0; this.pulse = 0; this.turn = 0;
      this.x0 = f.x; this.x1 = f.x; this.ult = null;
    }
    live() { return this.pieces.filter((p) => !p.gone); }
    occupied(f, r, except) { return this.pieces.some((p) => p !== except && !p.gone && p.f === f && p.r === r); }
    /** set a piece down on the nearest free square to (f, r) */
    place(type, f, r, dir, nolimit) {
      for (let k = 0; k < 8; k++) {
        const ff = f + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * dir;
        if (!this.occupied(ff, r)) { f = ff; break; }
      }
      const live = this.live();
      if (!nolimit && live.length >= (SL.vsHuman(this.f) ? SLOW.max : MAXP)) this.retire(live.filter((p) => p.type !== 'k')[0] || live[0]);
      const pc = new Piece(type, f, r, dir);
      this.pieces.push(pc);
      Au().play('clack', 0.9);
      FX.ring(pc.x, pc.y - 4, { r0: 6, r1: 50, life: 0.25, color: IVORY_RGB, w: 4, flat: 0.3 });
      chips(pc.x, pc.y - 10, 4);
      return pc;
    }
    retire(pc) { if (!pc.gone) { pc.gone = 0.001; } }
    /** knocked off the board by the foe */
    capture(pc) {
      if (pc.gone || pc.inv > 0) return;
      // a sturdy piece rocks on its base the first time
      if (--pc.hp > 0) { pc.inv = 0.45; pc.pop = 0.2; pc.wob = 1; chips(pc.x, pc.y - 30, 4); Au().play('clack', 0.7); return; }
      pc.gone = 0.001; pc.taken = true;
      pc.vx = U.rand(160, 320) * (U.sign(pc.x - this.f.opp.x) || 1); pc.vy = -520; pc.vr = U.rand(-9, 9);
      chips(pc.x, pc.y - 30, 10);
      word(pc.x, pc.y - 90, 'TAKEN', IVORY, 22);
      Au().play('clack', 1); Au().play('crunch', 0.4);
    }
    /** choose what moves on the next tick: a capture if there is one (all of them, if it's CHECK), otherwise one quiet move */
    choose(m) {
      const o = this.f.opp, C = cellsOf(o), live = this.live().filter((p) => !p.mv && p.type !== 'k');
      if (!live.length) { this.plan = null; return; }
      const takers = this.takers(C);
      if (takers.length) { if (SL.vsHuman(this.f)) takers.length = Math.min(2, takers.length); this.plan = { check: takers.length >= 2, list: takers }; return; }
      // a quiet move: the next piece in turn goes to the square that threatens the foe next, or failing that, the nearest one to them
      const pc = live[this.turn++ % live.length];
      let best = null, bd = 1e9;
      for (const mvv of moves(pc)) {
        if (this.occupied(mvv.f, mvv.r, pc)) continue;
        const probe = { type: pc.type, f: mvv.f, r: mvv.r, dir: pc.dir };
        const thr = target(probe, C) ? 0 : 1;
        const d = thr * 100 + Math.abs(mvv.f - C.f) + Math.abs(mvv.r - C.lo) * 0.8 + (mvv.r > 3 ? 1 : 0);
        if (d < bd) { bd = d; best = mvv; }
      }
      this.plan = best ? { check: false, quiet: true, list: [{ pc, tg: best }] } : null;
    }
    /** every piece that attacks one of the foe's squares right now */
    takers(C) {
      const out = [];
      for (const pc of this.live()) { if (pc.mv || pc.type === 'k') continue; const tg = target(pc, C); if (tg) out.push({ pc, tg }); }
      return out;
    }
    /** the clock ticks: the planned moves happen (but a capture is worked out again from where the foe is now) */
    go(m) {
      const o = this.f.opp;
      // (against a person she's committed: step off the square and the piece takes nothing)
      const slow = SL.vsHuman(this.f);
      if (o && m.phase === 'fight' && !slow) { const tk = this.takers(cellsOf(o)); if (tk.length) this.plan = { check: tk.length >= 2, list: tk }; }
      const P = this.plan;
      this.plan = null;
      if (!P) return;
      if (P.check) { word(o.x, o.y - 175, 'CHECK!', RED, 34); Au().play('bell', 0.7); }
      for (const { pc, tg } of P.list) {
        if (pc.gone) continue;
        const dur = pc.type === 'n' ? 0.26 : 0.1 + 0.03 * Math.max(Math.abs(tg.f - pc.f), Math.abs(tg.r - pc.r));
        pc.mv = { x0: pc.x, y0: pc.y, f: tg.f, r: tg.r, t: 0, dur, take: !P.quiet, check: P.check };
        if (pc.type === 'p') pc.steps++;
        if (!P.quiet) pc.left--;
        // a capture: the piece is a blow along the whole way it goes
        if (!P.quiet && m.phase === 'fight') {
          const H = HIT[pc.type];
          const dir = U.sign(cx(tg.f) - pc.x) || pc.dir;
          pc.hb = m.addHitbox(Object.assign({ owner: this.f, attach: pc, flip: false, ox: 0, oy: -SQ * 0.5, hw: SQ * 0.42, hh: SQ * 0.5, life: dur + 0.06, element: 'chess', kbDir: dir, clash: false, noSize: true, piece: true },
            H, { dmg: Math.round(H.dmg * (P.check && !slow ? 1.3 : 1)), unblockable: !!P.check && !slow }));
        }
      }
      if (P.check) { const o = this.f.opp; FX.ring(o.x, o.y - 60, { r0: 10, r1: 110, life: 0.3, color: RED_RGB, w: 6 }); this.f.m.cam.shake(6); }
      Au().play('clack', 0.8);
    }
    update(dt, m) {
      const f = this.f, o = f.opp;
      this.t += dt;
      this.pulse = Math.max(0, this.pulse - dt * 3);
      const live = this.live();
      const on = live.length > 0 || !!this.ult;
      this.a = U.damp(this.a, on ? 1 : 0, on ? 6 : 2, dt);
      // the stretch of board worth drawing: round the pieces and the foe
      let lo = o ? o.x : f.x, hi = lo;
      for (const p of live) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x); }
      this.x0 = U.damp(this.x0, lo, 4, dt); this.x1 = U.damp(this.x1, hi, 4, dt);
      const dead = f.hp <= 0 || f.state === 'ko';
      if (dead) for (const p of live) this.retire(p);
      // her clock only runs while the fight does
      if (m.phase === 'fight' && !dead && !this.ult) {
        // against a person it stops while she's being hit, and while they're on the floor
        const slow = SL.vsHuman(f), tick = slow ? SLOW.tick : TICK;
        if (!slow || !(f.isHit() || o.state === 'down')) this.clock += dt * (f.spdMult || 1);
        // the next move shows on the board a moment before it's made
        if (this.clock >= tick - (slow ? SLOW.warn : 0.22) && !this.plan) this.choose(m);
        if (this.clock >= tick) {
          this.clock -= tick;
          this.pulse = 1;
          this.go(m);
          if (live.length) Au().play('tick', 0.35);
        }
      }
      for (const pc of this.pieces) {
        pc.pop = Math.max(0, pc.pop - dt);
        pc.inv = Math.max(0, pc.inv - dt);
        if (pc.wob && !pc.gone) { pc.wob = Math.max(0, pc.wob - dt * 2.5); pc.tilt = Math.sin(pc.wob * 22) * 0.25 * pc.wob; }
        if (!pc.gone && !pc.mv && pc.type !== 'k' && !this.ult && m.phase === 'fight') { pc.life -= dt; if (pc.life <= 0) this.retire(pc); }
        if (pc.gone) {
          pc.gone += dt;
          if (pc.taken) { pc.vy += 1800 * dt; pc.x += pc.vx * dt; pc.y = Math.min(0, pc.y + pc.vy * dt); pc.tilt += pc.vr * dt; if (pc.y >= 0) { pc.vx *= 0.6; pc.vr *= 0.6; } }
          pc.a = Math.max(0, 1 - pc.gone / (pc.taken ? 0.9 : 0.45));
          if (pc.a <= 0) pc.dead = true;
          continue;
        }
        pc.a = Math.min(1, pc.a + dt * 6);
        const M = pc.mv;
        if (M) {
          M.t += dt;
          const u = U.clamp(M.t / M.dur, 0, 1), e = pc.type === 'n' ? u : U.ease.inOut(u);
          const x1 = cx(M.f), y1 = baseY(M.r);
          pc.x = U.lerp(M.x0, x1, e);
          pc.y = U.lerp(M.y0, y1, e) - (pc.type === 'n' ? Math.sin(u * Math.PI) * 110 : 0);
          if (pc.type !== 'n' && Math.random() < 0.7) FX.add({ type: 'streak', x: pc.x, y: pc.y - 34, vx: -(x1 - M.x0) * 2, vy: -(y1 - M.y0) * 2, len: 26, life: 0.12, size: 3, color: M.check ? RED_RGB : IVORY_RGB });
          if (u >= 1) {
            pc.f = M.f; pc.r = M.r; pc.x = x1; pc.y = y1; pc.mv = null; pc.hb = null;
            if (M.take) { chips(pc.x, pc.y - 40, 5); FX.ring(pc.x, pc.y - 40, { r0: 8, r1: 60, life: 0.2, color: M.check ? RED_RGB : IVORY_RGB, w: 4 }); }
            Au().play('clack', 0.5);
            // a pawn that's gone far enough is promoted
            if (pc.type === 'p' && pc.steps >= 5) {
              pc.type = 'q'; pc.left = 2; pc.pop = 0.3;
              word(pc.x, pc.y - 110, 'PROMOTED!', IVORY, 26);
              FX.ring(pc.x, pc.y - 40, { r0: 10, r1: 90, life: 0.35, color: IVORY_RGB, w: 6 });
              Au().play('chime', 0.8);
            } else if (pc.left <= 0) this.retire(pc);
          }
        }
        // the foe knocks pieces off the board
        if (m.phase === 'fight' && o && !pc.mv) {
          const bx = pc.x, by = pc.y - 34, bw = 18, bh = 34;
          for (const h of m.hitboxes) {
            if (h.dead || h.owner !== o) continue;
            if (Math.abs(h.x - bx) < h.hw + bw && Math.abs(h.y - by) < h.hh + bh) { this.capture(pc); break; }
          }
          if (!pc.gone) for (const e of m.ents) {
            if (e.kind !== 'proj' || e.dead || e.owner !== o || e.harmless) continue;
            const qx = U.clamp(e.x, bx - bw, bx + bw), qy = U.clamp(e.y, by - bh, by + bh), r = e.r || 10;
            if ((e.x - qx) * (e.x - qx) + (e.y - qy) * (e.y - qy) <= r * r) { this.capture(pc); if (!e.pierce) e.die(m, 'hit'); break; }
          }
        }
      }
      this.pieces = this.pieces.filter((p) => !p.dead);
    }
    /** the board itself: squares stood up on edge behind the fight, and the squares about to be taken */
    draw(ctx) {
      const a = this.a;
      if (a < 0.02) return;
      const f0 = fileOf(this.x0) - 3, f1 = fileOf(this.x1) + 3, R = this.ult ? 7 : RANKS;
      const fade = (fi) => Math.min(1, Math.min(fi - f0, f1 - fi) / 2.5);
      ctx.save();
      for (let fi = f0; fi <= f1; fi++) {
        const fa = this.ult ? 1 : Math.max(0, fade(fi));
        for (let r = 0; r < R; r++) {
          const dark = (fi + r) % 2 !== 0;
          const ra = this.ult ? 1 : Math.max(0, 1 - r / R);
          ctx.globalAlpha = a * fa * ra * (dark ? 0.16 : 0.07) * (1 + this.pulse * 0.3);
          ctx.fillStyle = dark ? WALNUT : IVORY_D;
          ctx.fillRect(fi * SQ, -(r + 1) * SQ, SQ, SQ);
        }
      }
      // the squares her next move will take
      const P = this.plan;
      if (P) {
        for (const { tg } of P.list) {
          ctx.globalAlpha = a * (P.quiet ? 0.18 : 0.38 + 0.2 * Math.sin(this.t * 20));
          ctx.fillStyle = P.check ? RED : P.quiet ? IVORY : '#ffffff';
          ctx.fillRect(tg.f * SQ + 4, -(tg.r + 1) * SQ + 4, SQ - 8, SQ - 8);
          ctx.globalAlpha = a * (P.quiet ? 0.3 : 0.9);
          ctx.strokeStyle = P.check ? RED : INK; ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
          ctx.strokeRect(tg.f * SQ + 4, -(tg.r + 1) * SQ + 4, SQ - 8, SQ - 8);
          ctx.setLineDash([]);
        }
      }
      ctx.restore();
    }
    drawPieces(ctx) {
      for (const pc of this.pieces) {
        const k = 1 + pc.pop * 0.8;
        // the piece's shadow on its square
        if (pc.a > 0.05 && !pc.taken) { ctx.globalAlpha = pc.a * 0.18; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(pc.x, pc.y - 2, 27, 5, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
        drawPiece(ctx, pc.type, pc.x, pc.y, 82 * k, pc.dir, pc.a, pc.mv && pc.mv.check ? '#ffd9d9' : IVORY, pc.tilt);
      }
    }
  }
  class PiecesView {
    constructor(b) { this.kind = 'fx'; this.layer = 'front'; this.b = b; this.dead = false; }
    update() { if (this.b.dead) this.dead = true; }
    draw(ctx) { this.b.drawPieces(ctx); }
  }
  function boardOf(f) {
    const m = f.m;
    if (!f.board || f.board.dead || f.board.m !== m) {
      f.board = m.addEnt(new Board(f)); f.board.m = m;
      m.addEnt(new PiecesView(f.board));
    }
    return f.board;
  }
  /** she sets a piece down on the board, in front of her */
  function setDown(f, type, rank) {
    const B = boardOf(f), dir = U.sign(f.opp.x - f.x) || f.facing;
    const pc = B.place(type, fileOf(f.x) + dir, rank || 0, dir);
    if (!B.plan) B.choose(f.m);
    return pc;
  }

  // ---------------- poses ----------------
  // P(tor, hd, af0, af1, ab0, ab1, lf0, lf1, lb0, lb1, rot, bx, by)
  const K = {
    idle: P(0.04, 0.05, 0.3, 2.3, -0.3, 1.6, 0.2, -0.2, -0.2, -0.15),
    think: P(0.0, 0.15, 0.6, 2.75, 0.25, 1.9, 0.18, -0.15, -0.18, -0.1),
    place: P(0.35, 0.25, 1.5, 0.45, -0.4, 1.5, 0.45, -0.4, -0.35, -0.2),
    placeHi: P(-0.1, -0.3, 2.6, 0.2, -0.4, 1.5, 0.3, -0.3, -0.3, -0.2),
    tap: P(0.25, 0.1, 1.6, 0.05, -0.4, 1.4, 0.4, -0.4, -0.35, -0.2),
    tapA: P(0.05, 0.05, 0.9, 1.6, -0.3, 1.6, 0.25, -0.25, -0.25, -0.2),
    sweep: P(0.3, 0.05, 1.45, 0.2, -0.6, 1.2, 0.55, -0.6, -0.45, -0.25),
    sweepA: P(-0.15, 0.0, -0.5, 1.2, 0.6, 1.4, 0.3, -0.3, -0.35, -0.2),
    airA: P(0.1, 0, 2.2, 1.4, -0.3, 1.5, 0.9, -1.4, 0.2, -1.0),
    air: P(0.4, 0.2, 0.9, 0.2, -0.3, 1.5, 0.9, -1.2, 0.3, -1.3),
    dash: P(0.55, -0.2, -0.8, 0.5, -1.0, 0.6, 1.0, -1.4, -0.7, -0.5),
    bow: P(0.7, 0.4, 0.3, 0.5, -0.3, 0.6, 0.3, -0.3, -0.35, -0.2),
    point: P(0.05, -0.1, 1.7, 0.0, -0.3, 1.6, 0.25, -0.25, -0.25, -0.2),
    still: P(0.0, 0.1, 0.12, 0.1, -0.12, 0.1, 0.06, -0.04, -0.06, -0.04),
    cutin: P(0.0, -0.1, 1.7, 0.0, 0.3, 2.6, 0.25, -0.25, -0.25, -0.2),
    charge: P(0.0, 0.1, 0.6, 2.75, 0.25, 1.9, 0.18, -0.15, -0.18, -0.1),
    victory: P(0.0, -0.15, 0.6, 2.75, 0.25, 1.9, 0.12, -0.05, -0.12, -0.05),
    portrait: P(0.0, 0.0, 0.6, 2.75, 0.25, 1.9, 0.12, -0.05, -0.12, -0.05),
  };

  /** a neat dark bob with a straight fringe */
  function hair(ctx, pup, J, alpha) {
    const s = J.s, R = SL.SK.head * s, hx = J.head.x, hy = J.head.y;
    const ux = J.up.x, uy = J.up.y, fx = J.fw.x, fy = J.fw.y;
    const pt = (a, b) => [hx + ux * a * R + fx * b * R, hy + uy * a * R + fy * b * R];
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    let p = pt(0.15, 1.08); ctx.moveTo(p[0], p[1]);
    let c = pt(1.4, 1.1); p = pt(1.18, -0.2); ctx.quadraticCurveTo(c[0], c[1], p[0], p[1]);
    c = pt(1.25, -1.2); p = pt(0.0, -1.22); ctx.quadraticCurveTo(c[0], c[1], p[0], p[1]);
    p = pt(-0.55, -1.15); ctx.lineTo(p[0], p[1]);
    p = pt(-0.5, -0.75); ctx.lineTo(p[0], p[1]);
    c = pt(0.25, -0.8); p = pt(0.35, 0.1); ctx.quadraticCurveTo(c[0], c[1], p[0], p[1]);
    p = pt(0.35, 0.95); ctx.lineTo(p[0], p[1]);
    ctx.closePath();
    ctx.fillStyle = EBONY; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s; ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // ---------------- icons ----------------
  const icon = (type) => (ctx, s) => {
    ctx.save(); ctx.fillStyle = ctx.strokeStyle;
    drawPiece(ctx, type, 0, 0.42 * s, 0.82 * s, 1, 1, ctx.fillStyle);
    ctx.restore();
  };
  const ICONS = {
    pawns: icon('p'), rook: icon('r'), bishop: icon('b'), knight: icon('n'),
    castle(ctx, s) {
      ctx.lineWidth = 0.06 * s;
      ctx.beginPath(); ctx.moveTo(-0.38 * s, -0.12 * s); ctx.lineTo(0.38 * s, -0.12 * s); ctx.lineTo(0.26 * s, -0.24 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.38 * s, 0.14 * s); ctx.lineTo(-0.38 * s, 0.14 * s); ctx.lineTo(-0.26 * s, 0.26 * s); ctx.stroke();
    },
    ult: icon('k'),
  };

  // ---------------- abilities ----------------
  /** she reaches out and sets a piece down: pose, then the piece goes down on the board */
  function placing(type, rank, hi) {
    return {
      start(f) { f.vx = 0; Au().play('charge', 0.2); },
      update(f, t) {
        f.face();
        f.pose(hi ? K.placeHi : K.place, 22);
        if (f.at(0.16)) {
          const n = type === 'p' ? 2 : 1;
          for (let i = 0; i < n; i++) setDown(f, type, rank);
          const J = f.pup.J;
          FX.add({ type: 'flare', x: J.hF.x, y: J.hF.y, size: 20, life: 0.16, color: IVORY_RGB, rot: 0, add: false });
        }
        return t >= 0.36;
      },
    };
  }
  const abilities = [
    Object.assign({
      id: 'pawns', name: 'Pawns', cd: 5,
      desc: 'Two pawns, set down on the floor in front of her. On their moves they step toward the foe and strike up and ahead. A pawn that walks five squares is promoted to a queen.',
      icon: ICONS.pawns,
      ai: { range: [0, 1400], w: 1.0, setup: true },
    }, placing('p', 0)),
    Object.assign({
      id: 'rook', name: 'Rook', cd: 6,
      desc: 'A rook on the floor beside her. On its move it slides straight along its rank (or straight up its file) and takes whatever is in the way. It crushes guards.',
      icon: ICONS.rook,
      ai: { range: [0, 1400], w: 1.1, setup: true },
    }, placing('r', 0)),
    Object.assign({
      id: 'bishop', name: 'Bishop', cd: 6,
      desc: 'A bishop set up in the air, two squares off the floor. It only ever moves on the diagonals, and comes down on the foe from above.',
      icon: ICONS.bishop,
      ai: { range: [0, 1400], w: 1.0, setup: true },
    }, placing('b', 2, true)),
    Object.assign({
      id: 'knight', name: 'Knight', cd: 6.5,
      desc: 'A knight. On its move it jumps in an L, over anything in the way, and a knight that lands on the foe launches them.',
      icon: ICONS.knight,
      ai: { range: [0, 1400], w: 1.0, setup: true },
    }, placing('n', 0)),
    {
      id: 'castle', name: 'Castle', cd: 7,
      desc: 'She swaps places with one of her pieces (a rook, if she has one) in a blink. With nothing on the board, a rook appears behind her for her to swap with. Whatever was swinging at her hits the piece instead.',
      icon: ICONS.castle,
      ai: { range: [0, 220], w: 0.8, stance: true },
      start(f, m) {
        f.vx = 0;
        const B = boardOf(f), o = f.opp;
        let pc = null, bd = -1;
        for (const p of B.live()) { if (p.mv) continue; const d = Math.abs(p.x - o.x) + (p.type === 'r' ? 400 : 0) - p.r * 200; if (d > bd) { bd = d; pc = p; } }
        if (!pc || Math.abs(pc.x - o.x) < 160) {
          const away = -(U.sign(o.x - f.x) || f.facing);
          pc = B.place('r', fileOf(f.x) + away * 4, 0, -away);
          pc.a = 1;
        }
        f.d.pc = pc;
      },
      update(f, t, dt, m) {
        const pc = f.d.pc;
        if (t < 0.08) { f.pose(K.point, 30); return false; }
        if (f.at(0.08) && pc && !pc.gone) {
          const fx0 = f.x, fy0 = f.y;
          // the swap: she's where the piece was, and the piece is on her square
          FX.ring(f.x, f.y - 60, { r0: 60, r1: 6, life: 0.2, color: IVORY_RGB, w: 4 });
          f.x = pc.x; f.y = Math.min(0, pc.y); f.vx = 0; f.vy = 0;
          f.onGround = f.y >= 0;
          if (!f.onGround) { f.grav = 0.3; }
          pc.f = fileOf(fx0); pc.r = 0; pc.x = cx(pc.f); pc.y = 0; pc.pop = 0.25;
          f.inv = Math.max(f.inv, 0.3);
          m.clearHitboxes(f);
          FX.ring(f.x, f.y - 60, { r0: 6, r1: 70, life: 0.25, color: IVORY_RGB, w: 5 });
          chips(fx0, fy0 - 40, 6);
          word(f.x, f.y - 170, 'CASTLED', IVORY, 24);
          Au().play('teleport', 0.7); Au().play('clack', 0.8);
          f.face();
        }
        f.pose(K.think, 20);
        if (t >= 0.32) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
  ];

  // ---------------- ultimate: Checkmate ----------------
  const ultimate = {
    name: 'Checkmate',
    kanji: '詰み',
    desc: 'The stage becomes her board. A full set of pieces surrounds the foe and takes their square one after another, then she tips the foe over with one finger, like a lost king. Once per match.',
    icon: ICONS.ult,
    start(c, m) {
      const f = c.f, o = c.o, B = boardOf(f);
      for (const p of B.live()) B.retire(p);
      B.plan = null;
      B.ult = c;
      c.d = { dir: U.sign(o.x - f.x) || f.facing };
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d.ff = fileOf(U.clamp(o.x, f.x + c.d.dir * 260, f.x + c.d.dir * 400));
      // the set, every piece attacking the foe's square, and the order they take it in
      const F = c.d.ff;
      c.d.set = [['r', F - 4, 0], ['r', F + 4, 0], ['b', F - 3, 3], ['b', F + 3, 3], ['n', F - 2, 1], ['n', F + 2, 1], ['q', F, 4]];
      c.d.pcs = [];
      Au().play('bell', 0.9);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, B = boardOf(f), dir = d.dir, F = d.ff;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      const X = cx(F);
      m.focus = { x: X - dir * 60, y: -200, z: 0.82, k: 4 };
      m.gradeT.dark = 0.25;
      // the foe is set on their square
      if (!d.tip) {
        o.x = U.damp(o.x, X, 8, dt); o.y = U.damp(o.y, 0, 10, dt); o.onGround = o.y >= -1;
        if (!d.hitT || t - d.hitT > 0.2) o.pup.set(t < 0.4 ? PO.hurt : PO.stand, 8);
      }
      // ---- the pieces go down, one by one ----
      if (t < 1.75) {
        f.pose(t < 0.4 ? K.point : K.think, 12);
        f.x = U.damp(f.x, X - dir * 4 * SQ, 3, dt); f.facing = dir;
        d.set.forEach((s, i) => {
          if (cross(0.25 + i * 0.2)) {
            const pc = B.place(s[0], s[1], s[2], s[1] < F ? 1 : s[1] > F ? -1 : dir, true);
            pc.left = 99;
            d.pcs.push(pc);
          }
        });
        if (cross(1.7)) { word(X, -300, 'CHECK', RED, 50); Au().play('bell', 1); m.flash(RED_RGB, 0.2); }
        return false;
      }
      // ---- and every one of them takes, in turn ----
      const T0 = 1.85, GAP = 0.36;
      for (let i = 0; i < d.pcs.length; i++) {
        const pc = d.pcs[i], at = T0 + i * GAP;
        if (cross(at) && !pc.gone) {
          const dur = pc.type === 'n' ? 0.24 : 0.16;
          pc.mv = { x0: pc.x, y0: pc.y, f: F, r: pc.type === 'q' ? 1 : 0, t: 0, dur, take: true, check: true };
          Au().play('whoosh', 0.5);
        }
        if (cross(at + (pc.type === 'n' ? 0.24 : 0.16))) {
          m.ultHit(c, pc.type === 'q' ? 16 : 10, { stop: 0.03, shake: 7, sfx: 'clack', power: 1.1 });
          d.hitT = t;
          SL.copyPose(o._tmp2, i % 2 ? PO.hurt : PO.hurt2); o.pup.set(o._tmp2, 40);
          o.facing = U.sign(pc.mv ? pc.mv.x0 - X : -dir) || -dir;
          chips(o.x, o.y - 70, 8);
          word(X, -220 - i * 8, NAMES[pc.type] + ' TAKES', IVORY, 26);
        }
        if (cross(at + 0.3)) B.retire(pc);
      }
      // ---- the king walks up ----
      const T1 = T0 + d.pcs.length * GAP + 0.2;
      if (t < T1 + 0.9) {
        if (t > T1) {
          const tx = X - dir * 64;
          if (Math.abs(f.x - tx) > 6) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 380 * dt); f.pose(K.idle, 10); SL.runPose(f._tmp2, t * 9, 0.4); f.pup.set(f._tmp2, 16); }
          else f.pose(K.think, 10);
        } else f.pose(K.think, 10);
        return false;
      }
      // ---- one finger, and over they go ----
      if (!d.tip) { d.tip = t; o.facing = -dir; Au().play('tick', 1); }
      const u = t - d.tip;
      f.pose(u < 0.25 ? K.tapA : K.tap, 20);
      if (u < 0.9) {
        // the foe topples over stiff, like a king laid down
        const ang = U.ease.in(U.clamp((u - 0.15) / 0.7, 0, 1)) * (Math.PI / 2) * dir;
        SL.copyPose(o._tmp2, PO.stand); o._tmp2[10] = ang * o.facing;
        o.pup.set(o._tmp2, 40);
        if (u > 0.15 && u - dt <= 0.15) word(X, -260, 'CHECKMATE', '#ffffff', 64);
        return false;
      }
      if (!d.fin) {
        d.fin = true;
        m.ultFinish(c, 110, dir * 460, -420);
        m.impact(o.x, o.y - 30, 0.12);
        m.flash('255,255,255', 0.7);
        chips(o.x, -20, 20);
        FX.ring(o.x, -6, { r0: 20, r1: 260, life: 0.4, color: IVORY_RGB, w: 10, flat: 0.3 });
        m.cam.shake(22);
        Au().play('heavy', 1); Au().play('clack', 1); Au().play('bell', 1);
      }
      f.pose(K.bow, 8);
      if (u > 2.0) { B.ult = null; return true; }
      return false;
    },
  };

  // ---------------- basic combo: a tap and a sweep of the arm ----------------
  const combo = [
    {
      dur: 0.28, cancel: 0.15, lunge: 60,
      keys: [[0, K.tapA], [0.08, K.tap, U.ease.out], [0.28, K.tap]],
      trail: 'handF', trailT: [0.03, 0.12],
      hits: [{ t: 0.08, life: 0.05, ox: 50, oy: -86, hw: 40, hh: 20, dmg: 13, kb: [140, -30], stun: 0.3 }],
    },
    {
      dur: 0.46, cancel: 0.3, lunge: 50,
      keys: [[0, K.sweepA], [0.14, K.sweep, U.ease.out], [0.46, K.sweep]],
      trail: 'handF', trailT: [0.06, 0.2],
      hits: [{ t: 0.14, life: 0.06, ox: 56, oy: -76, hw: 54, hh: 34, dmg: 18, kb: [560, -260], stun: 0.42, heavy: true }],
      fx(f) { if (f.at(0.14)) { Au().play('palm', 0.6); f.m.cam.shake(3); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.45,
    keys: [[0, K.airA], [0.1, K.air, U.ease.out], [0.42, K.air]],
    trail: 'handF', trailT: [0.03, 0.15],
    hits: [{ t: 0.1, life: 0.08, ox: 40, oy: -50, hw: 44, hh: 44, dmg: 12, kb: [260, -180], stun: 0.36 }],
  };

  const introKeys = [[0, K.still], [0.5, K.still], [0.8, K.place, U.ease.out], [1.15, K.think, U.ease.out], [1.45, K.idle]];

  // ---------------- CPU game plan: keep her distance, keep pieces on the board ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), dist = c.dist, dir = c.dir;
    const B = f.board && !f.board.dead ? f.board : null, n = B ? B.live().length : 0;
    const W = f.m.arena.width, cornered = f.x < 200 || f.x > W - 200;
    // rushed: castle out of it
    if (dist < 150 && !o.isHit() && ai.ok(4) && r < (SL.vsHuman(f) ? 0.4 : 0.6)) { ai.press('ab', 4); return true; }
    // a foe flying about gets a bishop, a foe on the floor a rook or a knight
    if (n < 3) {
      if (!o.onGround && ai.ok(2) && r < 0.5) { ai.press('ab', 2); return true; }
      if (dist > 300 && ai.ok(1) && r < 0.5) { ai.press('ab', 1); return true; }
      if (dist < 420 && ai.ok(3) && r < 0.45) { ai.press('ab', 3); return true; }
      if (ai.ok(0) && r < 0.35) { ai.press('ab', 0); return true; }
    }
    // close: a sweep to make room, or step back
    if (dist < 120 && Math.abs(c.dy) < 80 && r < 0.35) { ai.press('attack'); return true; }
    if (dist < 170 && !cornered && r < 0.18) { ai.mx = -dir; ai.moveT = 0.3; if (f.dashCd <= 0 && r < 0.12) ai.press('dash'); return true; }
    return false;
  }

  const STYLE = { color: WALNUT, colorBack: WALNUT_B, glowRGB: IVORY_RGB, width: 5.8 };
  const TEMPO = {
    id: 'tempo',
    name: 'TEMPO',
    title: 'The Grandmaster',
    kanji: '棋',
    element: 'chess',
    elementRGB: WALNUT_RGB,
    ghostColor: 'rgb(122,74,42)',
    trailRGB: IVORY_RGB,
    bio: 'Plays chess the way other people breathe, and has never once believed in luck. Watched the whole tournament from the expensive seats, working out who would win every match before it started. When somebody else turned out to be right twice, she came down to see who.',
    unlock: {
      secret: true,
      hint: 'Keep a second pledge: back a fighter before the bracket and see them win the whole tournament, once you\'ve already done it before (pledges to Dimmi don\'t count). Once is luck. Twice is a read.',
      // the same as Bragg's, but only once Bragg was already unlocked before this final (not by it)
      when: (ev) => ev.type === 'match' && !!ev.final && !!ev.bet && ev.bet !== 'dimmi' && ev.winner === ev.bet && !!ev.had && ev.had.indexOf('bragg') >= 0,
    },
    style: STYLE,
    colors: { main: WALNUT, light: IVORY, dark: EBONY },
    stats: { hp: 1150, speed: 470, jump: 1000 },
    dash: { speed: 1300, dur: 0.2, cd: 0.6, air: 1 },
    ai: { range: [200, 520], abilityRate: 2.6, retreat: 0.3, dashRate: 1.0, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, dash: K.dash, victory: K.victory, runArms: [0.6, 1.8, 0.4, 1.9] },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { hair },
    ambient(f, dt) {
      f.dmgMult = SL.vsHuman(f) ? 1.5 : KIT;   // against a person she lands far less, so what lands counts
      if (!f.m) return;
      const B = boardOf(f);
      // the king she sets down to say hello leaves the board when the fight starts
      if (f.m.phase !== 'intro') for (const p of B.live()) if (p.type === 'k' && !B.ult) B.retire(p);
    },
    dashFx(f) { FX.ring(f.x, f.y - 60, { r0: 50, r1: 6, life: 0.2, color: IVORY_RGB, w: 3 }); },
    jumpFx(f) { FX.ring(f.x, f.y - 5, { r0: 6, r1: 44, life: 0.25, color: IVORY_RGB, w: 4, flat: 0.35 }); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      if (f.at(0.85) && f.m) setDown(f, 'k', 0);
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 1.0 ? K.think : K.bow);
      if (f.at(0.2)) Au().play('clack', 0.6);
    },
  };

  SL.Roster.push(TEMPO);
  SL.TempoKit = { K, drawPiece, chips, hair, SQ, fileOf, cx, baseY, WALNUT, WALNUT_B, IVORY, IVORY_D, EBONY, WALNUT_RGB, IVORY_RGB, RED, RED_RGB };
})();
