/* =====================================================================
   Stick Legends — stage terrain (a Settings toggle, on by default)
   Platforms to fight on and under, props that break, and a stage with no
   walls: the plane runs on forever in both directions, and new terrain is
   laid out ahead of the camera as the fight moves.
   Everything is drawn in the plane's own style: paper and pale stone, with
   a black ink line wherever you can stand.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX;
  const Au = () => SL.Audio;
  const INK = SL.INK || '#1c1b1f', TAU = Math.PI * 2;
  /** "endless": far enough that nobody ever reaches the edge */
  const WIDE = 1000000;
  /** one chunk of laid-out terrain */
  const CH = 1400;
  /** how far apart the two fighters can get (they both stay on screen) */
  const LEASH = 1850;
  const STONE = '#e1dbd0', STONE_D = '#cfc8bc', STONE_L = '#ece7de', LINE = '#b9b2a6', FLOOR = '#efeae2';

  // ---------------- the props ----------------
  // w, h: size; hp: how much punishment it takes; top: you can stand on it
  const KINDS = {
    crate: { w: 62, h: 58, hp: 45, mat: 'wood', top: true },
    bigcrate: { w: 88, h: 80, hp: 75, mat: 'wood', top: true },
    block: { w: 74, h: 50, hp: 85, mat: 'stone', top: true },
    pillar: { w: 44, h: 210, hp: 130, mat: 'stone', top: true, cap: 64 },
    barrel: { w: 44, h: 58, hp: 22, mat: 'barrel', top: false },
  };
  const MAT = {
    wood: { fill: ['#e3d3b2', '#cdb78c'], snd: 'crunch' },
    stone: { fill: [STONE, STONE_D], snd: 'crumble' },
    barrel: { fill: ['#c8473a', '#8f2f27'], snd: 'boom' },
  };

  /** every bit of terrain shares one id counter (hit memory is kept per id) */
  let nid = 1;

  class Terrain {
    /** is terrain on for this match? (a test or a special match can ask for a flat stage with o.flat) */
    static enabled(o) { return !(o && o.flat) && !SL.Settings.get('noTerrain'); }
    /** this match's copy of the arena: endless, with its own platform list */
    static arena(base) {
      const a = Object.create(base);
      a.width = WIDE;
      a.platforms = [];
      a.endless = true;
      return a;
    }

    constructor(m) {
      this.m = m;
      this.A = m.arena;
      this.cx = this.A.width / 2;
      this.seed = (Math.random() * 1e6) | 0;
      this.chunks = new Set();
      this.props = [];
      this.slabs = [];   // platforms that aren't props: floating slabs and gate lintels
      this.posts = [];   // gate posts (scenery)
      this.falls = [];   // pillar tops toppling over
      this.drops = [];   // fighters falling after a kill broke the platform under them
      this.boomQ = [];   // explosions waiting to go off (chain reactions)
      this.stubs = [];   // what's left of a broken pillar
      this.stats = { broken: 0, crashes: 0, booms: 0, landings: 0 };
      this.ensure(this.cx - 2800, this.cx + 2800);
    }

    // ---------------- layout ----------------
    ensure(x0, x1) {
      const c0 = Math.floor((x0 - this.cx) / CH + 0.5), c1 = Math.floor((x1 - this.cx) / CH + 0.5);
      for (let c = c0; c <= c1; c++) if (!this.chunks.has(c)) this.gen(c);
    }
    slab(x, y, w, type) {
      const p = { id: nid++, x, y, w, type: type || 'slab', gone: false };
      this.slabs.push(p);
      this.A.platforms.push(p);
      if (p.type === 'gate') { this.posts.push({ x: x + 14, y, plat: p }); this.posts.push({ x: x + w - 14, y, plat: p }); }
      return p;
    }
    prop(kind, x, on) {
      const K = KINDS[kind];
      const y = on ? on.y - on.h : 0;
      const p = { id: nid++, kind, K, x, y, w: K.w, h: K.h, hp: K.hp, max: K.hp, shake: 0, kick: 0, on: on || null, above: null, gone: false, vy: 0, falling: false, hitBy: new WeakSet(), crashT: new Map(), seed: Math.random() * 100 };
      if (on) on.above = p;
      if (K.top) {
        const tw = K.cap || K.w;
        p.plat = { id: nid++, x: x - tw / 2, y: y - K.h, w: tw, prop: p, gone: false };
        this.A.platforms.push(p.plat);
      }
      this.props.push(p);
      return p;
    }
    /** lay out one chunk: each is a little arrangement of platforms and props */
    gen(c) {
      this.chunks.add(c);
      const r = U.rng(this.seed + c * 7919 + 101), X0 = this.cx + (c - 0.5) * CH, R = (a, b) => a + r() * (b - a);
      if (c === 0) {
        // the starting ground: both fighters start on open floor, with a slab over the gap between them
        const cx = this.cx;
        this.slab(cx - 130, -168, 260);
        const b = this.prop('bigcrate', cx - 640);
        this.prop('crate', cx - 640 + R(-8, 8), b);
        this.prop('pillar', cx + 610);
        this.prop('barrel', cx + 690);
        return;
      }
      // props go down left to right with a gap between them
      let px = X0 + R(80, 200);
      const ground = (kinds, n) => {
        for (let i = 0; i < n && px < X0 + CH - 100; i++) {
          const kind = kinds[Math.floor(r() * kinds.length)];
          const K = KINDS[kind];
          const x = px + K.w / 2;
          const p = this.prop(kind, x);
          // now and then a second one on top
          if (K.top && kind !== 'pillar' && r() < 0.35) this.prop(r() < 0.6 ? 'crate' : 'block', x + R(-6, 6), p);
          px = x + K.w / 2 + R(140, 360);
        }
      };
      const lay = r();
      if (lay < 0.22) {
        // stepping stones: a low slab, then a higher one
        const w1 = R(190, 250), x1 = X0 + R(160, 380), y1 = R(-180, -158);
        this.slab(x1, y1, w1);
        const w2 = R(170, 220), x2 = x1 + w1 + R(90, 170), y2 = y1 - R(130, 150);
        if (x2 + w2 < X0 + CH - 40) this.slab(x2, y2, w2);
        ground(['crate', 'block', 'barrel', 'bigcrate'], 2);
      } else if (lay < 0.42) {
        // a stone gate you can stand on top of
        const w = R(250, 320), x = X0 + R(360, 760);
        this.slab(x, R(-182, -165), w, 'gate');
        px = X0 + R(60, 140);
        ground(['barrel', 'crate'], 1);
        px = x + w + R(90, 180);
        ground(['crate', 'bigcrate', 'block'], 1);
      } else if (lay < 0.6) {
        // a pillar to perch on, a slab beside it
        px = X0 + R(200, 420);
        ground(['pillar'], 1);
        this.slab(px - R(40, 90), R(-180, -160), R(200, 240));
        px += R(260, 340);
        ground(['block', 'barrel', 'crate'], 1);
      } else if (lay < 0.82) {
        // a yard full of things to break, with one slab overhead
        ground(['crate', 'bigcrate', 'barrel', 'block', 'crate'], 3);
        this.slab(X0 + R(380, 720), R(-185, -160), R(220, 270));
      } else {
        // a high ledge over a low one
        const x1 = X0 + R(200, 400), w1 = R(240, 300);
        this.slab(x1, R(-176, -160), w1);
        this.slab(x1 + R(40, 140), R(-330, -300), R(170, 210));
        ground(['crate', 'barrel'], 2);
      }
    }

    // ---------------- breaking things ----------------
    /** a prop takes a hit: wobble, chips, and maybe it goes */
    damage(p, dmg, src, fromX) {
      if (p.gone) return;
      p.hp -= dmg;
      p.shake = 0.2;
      p.kick = U.sign(p.x - fromX) || 1;
      const top = p.y - p.h, col = MAT[p.K.mat].fill;
      for (let i = 0; i < 3; i++) FX.add({ type: 'rock', x: p.x + U.rand(-p.w / 2, p.w / 2), y: top + U.rand(0, p.h), vx: p.kick * U.rand(60, 260), vy: U.rand(-420, -160), ay: 2000, life: U.rand(0.4, 0.7), size: U.rand(3, 5), rot: Math.random() * 6, vr: U.rand(-10, 10), add: false, floor: 0, fill: col[i % 2], color: '28,27,31', layer: 1 });
      if (p.hp <= 0) this.breakProp(p, src, p.kick);
      else Au().play(p.K.mat === 'wood' ? 'thunk' : p.K.mat === 'barrel' ? 'clang' : 'clack', 0.35);
    }
    breakProp(p, src, dir) {
      if (p.gone) return;
      p.gone = true;
      this.stats.broken++;
      const m = this.m, top = p.y - p.h, M = MAT[p.K.mat];
      if (p.plat) this.dropPlat(p.plat);
      if (p.above) { p.above.on = null; p.above.falling = true; p.above.vy = 0; }
      if (p.on) p.on.above = null;
      dir = dir || 1;
      if (p.K.mat === 'barrel') {
        this.boomQ.push({ x: p.x, y: p.y - p.h / 2, t: 0.04, src });
      } else {
        const n = p.kind === 'pillar' ? 18 : p.kind === 'bigcrate' ? 16 : 11;
        for (let i = 0; i < n; i++) {
          const wood = p.K.mat === 'wood';
          FX.add({ type: 'rock', x: p.x + U.rand(-p.w / 2, p.w / 2), y: top + U.rand(0, p.h), vx: dir * U.rand(40, 420) + U.rand(-160, 160), vy: U.rand(-760, -200), ay: 2100, life: U.rand(0.8, 1.4), size: wood ? U.rand(4, 9) : U.rand(5, 11), rot: Math.random() * 6, vr: U.rand(-14, 14), add: false, floor: 0, fill: M.fill[i % 2], color: '28,27,31', layer: 1 });
        }
        if (p.K.mat === 'wood') for (let i = 0; i < 4; i++) FX.add({ type: 'line', x: p.x, y: top + p.h / 2, vx: dir * U.rand(200, 520), vy: U.rand(-500, -200), ay: 1800, life: 0.6, size: 4, len: U.rand(16, 28), rot: Math.random() * 6, vr: U.rand(-12, 12), color: '184,159,116', add: false, layer: 1 });
        for (let i = 0; i < 6; i++) FX.add({ type: 'smoke', x: p.x + U.rand(-p.w / 2, p.w / 2), y: p.y - U.rand(0, p.h * 0.7), vx: U.rand(-120, 120), vy: U.rand(-90, -10), drag: 2.5, life: U.rand(0.5, 0.9), size: 12, size1: 34, color: '214,206,192', add: false, alpha: 0.6, layer: 0 });
        Au().play(M.snd, 0.75);
        if (p.kind === 'pillar') {
          // the top half topples over, then hits the floor and goes to pieces
          this.falls.push({ x: p.x, y: p.y - p.h * 0.45, w: p.w, h: p.h * 0.55, cap: p.K.cap, ang: 0, va: dir * 1.5, dir, t: 0 });
          this.stubs.push({ x: p.x, w: p.w, h: p.h * 0.45, seed: p.seed });
          Au().play('creak', 0.5);
        }
        m.cam.shake(p.kind === 'pillar' ? 8 : 5);
      }
      const i = this.props.indexOf(p);
      if (i >= 0) this.props.splice(i, 1);
    }
    /** a platform goes: anyone stood on it falls (fighter physics sees .gone) */
    dropPlat(pl) {
      if (pl.gone) return;
      pl.gone = true;
      const i = this.A.platforms.indexOf(pl);
      if (i >= 0) this.A.platforms.splice(i, 1);
    }
    /** a slab or gate lintel crumbles away */
    breakSlab(pl) {
      if (pl.gone) return;
      this.dropPlat(pl);
      const n = Math.round(pl.w / 14);
      for (let i = 0; i < n; i++) FX.add({ type: 'rock', x: pl.x + Math.random() * pl.w, y: pl.y + U.rand(2, 14), vx: U.rand(-200, 200), vy: U.rand(-380, -60), ay: 2100, life: U.rand(0.8, 1.3), size: U.rand(5, 11), rot: Math.random() * 6, vr: U.rand(-12, 12), add: false, floor: 0, fill: i % 2 ? STONE : STONE_D, color: '28,27,31', layer: 1 });
      for (let i = 0; i < 6; i++) FX.add({ type: 'smoke', x: pl.x + Math.random() * pl.w, y: pl.y + 8, vx: U.rand(-90, 90), vy: U.rand(-60, 20), drag: 2.2, life: U.rand(0.6, 1), size: 14, size1: 40, color: '214,206,192', add: false, alpha: 0.6, layer: 0 });
      Au().play('crumble', 0.8);
      const k = this.slabs.indexOf(pl);
      if (k >= 0) this.slabs.splice(k, 1);
    }
    boom(b) {
      const m = this.m, x = b.x, y = b.y;
      this.stats.booms++;
      FX.fireBurst(x, y, 28, 640, 1.5);
      FX.ring(x, y, { r0: 20, r1: 210, life: 0.4, color: '255,214,140', w: 10 });
      FX.ring(x, 0, { r0: 10, r1: 170, life: 0.35, color: '255,255,255', w: 6, flat: 0.3 });
      for (let i = 0; i < 12; i++) FX.add({ type: 'smoke', x: x + U.rand(-40, 40), y: y + U.rand(-30, 30), vx: U.rand(-200, 200), vy: U.rand(-260, -40), drag: 1.6, life: U.rand(0.9, 1.6), size: 18, size1: 60, color: '70,62,60', add: false, alpha: 0.6, layer: 0 });
      for (let i = 0; i < 10; i++) FX.add({ type: 'rock', x, y, vx: U.rand(-520, 520), vy: U.rand(-900, -300), ay: 2100, life: U.rand(0.8, 1.3), size: U.rand(4, 8), rot: Math.random() * 6, vr: U.rand(-14, 14), add: false, floor: 0, fill: i % 2 ? '#c8473a' : '#8f2f27', color: '28,27,31', layer: 1 });
      FX.decal(x, 0, 90, 'scorch', 10);
      m.cam.shake(18);
      m.flash('255,214,160', 0.35);
      m.hitstop = Math.max(m.hitstop, 0.06);
      Au().play('boom', 1.1);
      this.say(x, y - 130, 'KABOOM!', '#ffd07a', 36, 2);
      // whoever's caught in it gets blown away (the blast counts as their opponent's hit)
      if (m.phase === 'fight') {
        for (const f of m.fighters) {
          const c = f.center(), d = Math.hypot(c.x - x, c.y - y);
          if (d > 190 || f.hp <= 0 || f.state === 'ko') continue;
          f.takeHit({ dmg: 46, kb: [560, -700], launch: true, stun: 0.6, kbDir: U.sign(f.x - x) || 1, element: 'fire', burn: 1.2, x, y, unblockable: d < 90, guardBreak: true, clash: false }, m.opp(f), c.x, c.y);
        }
      }
      // and it sets off whatever's next to it
      for (const p of this.props.slice()) {
        const d = Math.abs(p.x - x);
        if (d < 170 + p.w / 2 && p.y - p.h < y + 60) this.damage(p, 70, b.src, x);
      }
      for (const pl of this.slabs.slice()) if (x > pl.x - 60 && x < pl.x + pl.w + 60 && Math.abs(pl.y - y) < 90) this.breakSlab(pl);
    }

    // ---------------- the fight touching the terrain ----------------
    update(dt) {
      const m = this.m, A = this.A;
      // lay terrain out ahead of the camera (and of the fighters: an ult can carry them a long way)
      const v = m.cam.view();
      let x0 = v.x0, x1 = v.x1;
      for (const f of m.fighters) { x0 = Math.min(x0, f.x); x1 = Math.max(x1, f.x); }
      this.ensure(x0 - 1600, x1 + 1600);
      // explosions
      for (let i = this.boomQ.length - 1; i >= 0; i--) {
        const b = this.boomQ[i];
        b.t -= dt;
        if (b.t <= 0) { this.boomQ.splice(i, 1); this.boom(b); }
      }
      // props: wobble, and anything whose support went falls
      for (const p of this.props) {
        p.shake = Math.max(0, p.shake - dt);
        if (p.falling) {
          p.vy += 2600 * dt;
          p.y += p.vy * dt;
          const floor = p.on ? p.on.y - p.on.h : 0;
          if (p.y >= floor) {
            const hard = p.vy;
            p.y = floor;
            p.vy = 0;
            p.falling = false;
            FX.dust(p.x, p.y, 5);
            Au().play('thunk', 0.6);
            if (hard > 600) { p.shake = 0.2; p.hp -= 20; }
          }
          if (p.plat) {
            p.plat.y = p.y - p.h;
            for (const f of m.fighters) if (f.plat === p.plat && f.onGround) f.y = p.plat.y;
          }
        }
      }
      for (const p of this.props.slice()) if (p.hp <= 0 && !p.gone) this.breakProp(p, null, p.kick);
      // pillar tops toppling
      for (let i = this.falls.length - 1; i >= 0; i--) {
        const q = this.falls[i];
        q.t += dt;
        q.va += q.dir * 7 * dt;
        q.ang += q.va * dt;
        if (Math.abs(q.ang) >= 1.4) {
          this.falls.splice(i, 1);
          const L = q.h, ex = q.x + q.dir * L * 0.6;
          for (let j = 0; j < 14; j++) FX.add({ type: 'rock', x: q.x + q.dir * Math.random() * L, y: -U.rand(4, 30), vx: U.rand(-260, 260), vy: U.rand(-520, -140), ay: 2100, life: U.rand(0.7, 1.2), size: U.rand(5, 11), rot: Math.random() * 6, vr: U.rand(-12, 12), add: false, floor: 0, fill: j % 2 ? STONE : STONE_D, color: '28,27,31', layer: 1 });
          FX.dust(ex, 0, 10);
          m.cam.shake(10);
          Au().play('crumble', 0.9);
          Au().play('heavy', 0.6);
        }
      }
      if (m.phase !== 'fight') return;
      this.leash();
      // blows and shots that pass over a prop knock pieces off it
      for (const h of m.hitboxes) {
        if (h.dead || !h.owner) continue;
        for (const p of this.props) {
          if (p.gone || p.hitBy.has(h)) continue;
          if (Math.abs(h.x - p.x) < h.hw + p.w / 2 && Math.abs(h.y - (p.y - p.h / 2)) < h.hh + p.h / 2) {
            p.hitBy.add(h);
            this.damage(p, (h.dmg || 8) * 1.2, h.owner, h.owner.x);
          }
        }
      }
      for (const e of m.ents) {
        if (e.kind !== 'proj' || e.dead || e.harmless) continue;
        for (const p of this.props) {
          if (p.gone || p.hitBy.has(e)) continue;
          const cx = U.clamp(e.x, p.x - p.w / 2, p.x + p.w / 2), cy = U.clamp(e.y, p.y - p.h, p.y);
          const r = e.r || 10;
          if ((e.x - cx) * (e.x - cx) + (e.y - cy) * (e.y - cy) <= r * r) {
            p.hitBy.add(e);
            this.damage(p, (e.dmg || 6) * 1.2, e.owner, e.x - (e.vx || 0) * 0.05);
          }
        }
      }
      // a fighter sent flying through a prop smashes it (and it hurts)
      for (const f of m.fighters) {
        if ((f.state !== 'launched' && f.state !== 'ko') || Math.abs(f.vx) < 480) continue;
        for (const p of this.props.slice()) {
          if (p.gone || Math.abs(f.x - p.x) > p.w / 2 + 18 || f.y - 100 > p.y || f.y < p.y - p.h - 6) continue;
          const last = p.crashT.get(f);
          if (last !== undefined && m.t - last < 0.5) continue;
          p.crashT.set(f, m.t);
          this.crash(f, p);
        }
      }
    }
    /** a big comic word over the action (one at a time: a chain of blasts reads as one KABOOM) */
    say(x, y, word, col, size, prio) {
      const m = this.m;
      prio = prio || 1;
      if (SL.Settings.get('hideClash') || (m.t - (this.sayT || -9) < 0.35 && prio <= this.sayP)) return;
      this.sayT = m.t;
      this.sayP = prio;
      FX.text(x, y, word, col, size);
    }
    /** no walls, but the camera can only take in so much: past LEASH apart, whoever's getting away is held, like the edge of the screen */
    leash() {
      const [a, b] = this.m.fighters, d = Math.abs(a.x - b.x), over = d - LEASH;
      if (over <= 0) return;
      const s = U.sign(b.x - a.x) || 1;
      const awayA = -a.vx * s > 0, awayB = b.vx * s > 0;
      const ka = awayA === awayB ? 0.5 : awayA ? 1 : 0;
      a.x += s * over * ka;
      b.x -= s * over * (1 - ka);
      if (awayA) a.vx = 0;
      if (awayB) b.vx = 0;
    }
    crash(f, p) {
      const m = this.m;
      this.stats.crashes++;
      const dir = U.sign(f.vx) || 1;
      if (p.K.mat === 'barrel') this.breakProp(p, m.opp(f), dir);
      else { p.hp -= p.kind === 'pillar' ? 90 : 999; p.kick = dir; p.shake = 0.25; if (p.hp <= 0) this.breakProp(p, m.opp(f), dir); }
      f.vx *= 0.6;
      f.vy = Math.min(f.vy, -240);
      if (f.hp > 0 && f.state !== 'ko') f.takeHit({ dmg: Math.max(6, Math.round(f.maxHp * 0.012)), chip: true }, m.opp(f), f.x, f.y - 60);
      this.say(p.x, p.y - p.h - 40, 'CRASH!', '#ffffff', 32);
      FX.ring(p.x, p.y - p.h / 2, { r0: 10, r1: 90, life: 0.3, color: '255,255,255', w: 6 });
      m.cam.shake(12);
      m.hitstop = Math.max(m.hitstop, 0.05);
      Au().play('heavy', 0.8);
    }
    /** a fighter landing on a prop's top: slammed down hard enough, they go straight through it.
        Returns true when they did (the landing doesn't happen) */
    landed(f, vy) {
      this.stats.landings++;
      const p = f.plat && f.plat.prop;
      if (!p || p.gone || vy < 900 || (f.state !== 'launched' && f.state !== 'ko')) return false;
      p.hp = 0;
      this.breakProp(p, this.m.opp(f), U.sign(f.vx) || 1);
      if (f.hp > 0 && f.state !== 'ko') f.takeHit({ dmg: Math.max(6, Math.round(f.maxHp * 0.01)), chip: true }, this.m.opp(f), f.x, f.y - 40);
      this.say(f.x, f.y - 120, 'CRASH!', '#ffffff', 32);
      this.m.cam.shake(12);
      f.onGround = false;
      f.plat = null;
      f.vy = vy * 0.4;
      return true;
    }
    /** a finishing blow: whatever they were stood on (or are over) gives way, so the kill plays out on the floor */
    onKill(w, o) {
      for (const f of [o, w]) {
        for (const pl of this.A.platforms.slice()) {
          if (pl.gone || f.x < pl.x - 16 || f.x > pl.x + pl.w + 16 || pl.y < f.y - 6) continue;
          if (pl.prop) this.breakProp(pl.prop, null, U.sign(f.x - w.x) || 1);
          else this.breakSlab(pl);
        }
        if (f.y < -1 && f.onGround) { f.onGround = false; f.plat = null; this.drops.push({ f, vy: 0 }); }
      }
      // and the props right where the victim is going to fall are knocked flying
      for (const p of this.props.slice()) if (Math.abs(p.x - o.x) < p.w / 2 + 50) this.breakProp(p, null, U.sign(p.x - w.x) || 1);
    }
    /** during a kill: the fall after the floor went (run before the kill's own update, so it can still place them) */
    killDrops(dt) {
      for (let i = this.drops.length - 1; i >= 0; i--) {
        const d = this.drops[i], f = d.f;
        d.vy += 2600 * dt;
        f.y += d.vy * dt;
        if (f.y >= 0) { f.y = 0; f.onGround = true; FX.dust(f.x, 0, 6); this.drops.splice(i, 1); }
      }
    }

    // ---------------- drawing ----------------
    draw(ctx) {
      const v = this.m.cam.view(), x0 = v.x0 - 200, x1 = v.x1 + 200, t = this.m.t;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      // floating slabs throw a faint shadow on the floor
      ctx.fillStyle = 'rgba(28,27,31,0.07)';
      for (const pl of this.slabs) {
        if (pl.type !== 'slab' || pl.x > x1 || pl.x + pl.w < x0) continue;
        const k = U.clamp(1 + pl.y / 600, 0.35, 1);
        ctx.beginPath(); ctx.ellipse(pl.x + pl.w / 2, 4, pl.w * 0.5 * k, 7 * k, 0, 0, TAU); ctx.fill();
      }
      // gate posts (they stay standing even if the lintel goes)
      for (const q of this.posts) {
        if (q.x < x0 || q.x > x1) continue;
        const top = q.y + 10;
        ctx.fillStyle = STONE; ctx.strokeStyle = LINE; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.rect(q.x - 9, top, 18, -top); ctx.fill(); ctx.stroke();
        ctx.fillStyle = STONE_D; ctx.fillRect(q.x - 12, -8, 24, 8);
        ctx.strokeRect(q.x - 12, -8, 24, 8);
      }
      for (const q of this.stubs) if (q.x > x0 && q.x < x1) this.drawStub(ctx, q);
      for (const p of this.props) if (p.x + p.w > x0 && p.x - p.w < x1) this.drawProp(ctx, p, t);
      for (const q of this.falls) this.drawFall(ctx, q);
      for (const pl of this.slabs) if (pl.x < x1 && pl.x + pl.w > x0) this.drawSlab(ctx, pl);
    }
    drawSlab(ctx, pl) {
      const th = pl.type === 'gate' ? 20 : 15;
      ctx.fillStyle = FLOOR;
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.rect(pl.x, pl.y, pl.w, th); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(28,27,31,0.07)';
      ctx.fillRect(pl.x, pl.y + th - 5, pl.w, 5);
      if (pl.type === 'gate') {
        // the lintel overhangs its posts a little, with carved ends
        ctx.fillStyle = STONE_D;
        ctx.fillRect(pl.x - 4, pl.y + th - 6, 10, 6);
        ctx.fillRect(pl.x + pl.w - 6, pl.y + th - 6, 10, 6);
      }
      // the ink line you stand on, just like the ground
      ctx.fillStyle = INK;
      ctx.fillRect(pl.x - 2, pl.y - 2, pl.w + 4, 4);
    }
    drawProp(ctx, p, t) {
      const sh = p.shake > 0 ? Math.sin(t * 90) * p.shake * 14 * p.kick : 0;
      const L = p.x - p.w / 2 + sh, T = p.y - p.h, W = p.w, H = p.h, dmg = 1 - p.hp / p.max;
      ctx.save();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      switch (p.kind) {
        case 'crate': case 'bigcrate': {
          ctx.fillStyle = '#e3d3b2';
          ctx.fillRect(L, T, W, H);
          ctx.strokeStyle = '#b89f74'; ctx.lineWidth = 2.2;
          const b = p.kind === 'bigcrate' ? 9 : 7;
          ctx.strokeRect(L + b, T + b, W - b * 2, H - b * 2);
          ctx.beginPath(); ctx.moveTo(L + b, T + H - b); ctx.lineTo(L + W - b, T + b); ctx.stroke();
          for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(L + b, T + (H * i) / 3); ctx.lineTo(L + W - b, T + (H * i) / 3); ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1; }
          ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.strokeRect(L, T, W, H);
          break;
        }
        case 'block': {
          ctx.fillStyle = '#dcd5c8';
          ctx.fillRect(L, T, W, H);
          ctx.fillStyle = STONE_L;
          ctx.fillRect(L + 3, T + 3, W - 6, 7);
          ctx.strokeRect(L, T, W, H);
          ctx.lineWidth = 1.6; ctx.strokeStyle = LINE;
          ctx.beginPath(); ctx.moveTo(L + W * 0.62, T + 12); ctx.lineTo(L + W * 0.62, T + H - 4); ctx.stroke();
          break;
        }
        case 'pillar': {
          const cap = p.K.cap;
          ctx.fillStyle = STONE;
          ctx.fillRect(L, T + 16, W, H - 16);
          ctx.strokeRect(L, T + 16, W, H - 16);
          ctx.strokeStyle = LINE; ctx.lineWidth = 1.6;
          for (const k of [0.3, 0.55, 0.8]) { ctx.beginPath(); ctx.moveTo(L + W * k, T + 22); ctx.lineTo(L + W * k, p.y - 6); ctx.stroke(); }
          ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.fillStyle = STONE_D;
          ctx.fillRect(p.x + sh - cap / 2, T, cap, 16);
          ctx.strokeRect(p.x + sh - cap / 2, T, cap, 16);
          ctx.fillRect(L - 6, p.y - 10, W + 12, 10);
          ctx.strokeRect(L - 6, p.y - 10, W + 12, 10);
          break;
        }
        case 'barrel': {
          ctx.fillStyle = '#c8473a';
          ctx.beginPath();
          ctx.moveTo(L + 4, T); ctx.lineTo(L + W - 4, T);
          ctx.quadraticCurveTo(L + W + 4, T + H / 2, L + W - 4, T + H);
          ctx.lineTo(L + 4, T + H);
          ctx.quadraticCurveTo(L - 4, T + H / 2, L + 4, T);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          ctx.fillRect(L + 8, T + 4, 6, H - 8);
          ctx.stroke();
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(L + 1, T + H * 0.22); ctx.lineTo(L + W - 1, T + H * 0.22); ctx.moveTo(L + 1, T + H * 0.78); ctx.lineTo(L + W - 1, T + H * 0.78); ctx.stroke();
          // a warning diamond
          const cx = p.x + sh, cy = T + H / 2;
          ctx.fillStyle = '#f7f5f0'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx + 9, cy); ctx.lineTo(cx, cy + 9); ctx.lineTo(cx - 9, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.fillRect(cx - 1.2, cy - 5, 2.4, 6); ctx.fillRect(cx - 1.2, cy + 2.5, 2.4, 2.4);
          break;
        }
      }
      // cracks as it takes a beating
      if (dmg > 0.3 && p.kind !== 'barrel') {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        const r = U.rng((p.seed * 1000) | 0);
        const n = dmg > 0.65 ? 3 : 1;
        for (let i = 0; i < n; i++) {
          let x = L + W * (0.2 + r() * 0.6), y = T + (p.kind === 'pillar' ? 20 : 0) + r() * H * 0.3;
          ctx.beginPath(); ctx.moveTo(x, y);
          for (let j = 0; j < 3; j++) { x += (r() - 0.5) * W * 0.4; y += H * (0.12 + r() * 0.12); ctx.lineTo(x, y); }
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawStub(ctx, q) {
      const L = q.x - q.w / 2, r = U.rng((q.seed * 977) | 0);
      ctx.fillStyle = STONE; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(L, 0); ctx.lineTo(L, -q.h * (0.8 + r() * 0.2));
      for (let i = 1; i <= 4; i++) ctx.lineTo(L + (q.w * i) / 4, -q.h * (0.7 + r() * 0.3));
      ctx.lineTo(L + q.w, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = STONE_D;
      ctx.fillRect(L - 6, -10, q.w + 12, 10); ctx.strokeRect(L - 6, -10, q.w + 12, 10);
    }
    drawFall(ctx, q) {
      ctx.save();
      const px = q.x + q.dir * q.w / 2;
      ctx.translate(px, q.y);
      ctx.rotate(q.ang);
      ctx.translate(-px, -q.y);
      const L = q.x - q.w / 2, T = q.y - q.h;
      ctx.fillStyle = STONE; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.fillRect(L, T + 16, q.w, q.h - 16); ctx.strokeRect(L, T + 16, q.w, q.h - 16);
      ctx.fillStyle = STONE_D;
      ctx.fillRect(q.x - q.cap / 2, T, q.cap, 16); ctx.strokeRect(q.x - q.cap / 2, T, q.cap, 16);
      ctx.restore();
    }
  }
  SL.Terrain = Terrain;
})();
