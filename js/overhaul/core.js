/* Stick Legends — OVERHAUL (an optional add-on), part 1: the on/off switch, shared state and the hooks into a fight.

   TO REMOVE THE WHOLE OVERHAUL: delete the folder js/overhaul, then delete the block marked OVERHAUL in index.html.
   Nothing outside this folder knows it exists, so nothing else has to change.
   TO SWITCH IT OFF WITHOUT DELETING IT: SETTINGS -> OVERHAUL. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;
  const KEY = 'sl_overhaul';

  const STATE = new WeakMap();
  function fresh() {
    return {
      // the RUSH meter: three bars of 100. od: seconds of OVERDRIVE left
      meter: 100, od: 0, rushQ: 0, burstCd: 0,
      // the air string: which blow is next, and whether the last one landed
      air: 0, hold: 0, floatT: 0, floatV: 0, got: null,
      // as the one being juggled: how often they've been sent back up, picked up off the floor, and a spike on its way down
      sent: 0, otg: {}, spiked: false,
      // guard timing, the dodge, and the free hit both of them earn
      down: false, gap: 9, parryT: 0, dodged: false, witch: 0, counter: 0, counterK: 1,
      // style
      pts: 0, rank: 0, tags: [], peak: 0, sum: 0, time: 0, shown: 0, pop: 0, log: [],
      dealt: 0, dealtT: 0, parries: 0, dodges: 0,
      // a CPU playing out a launcher string
      auto: 0, cpuT: 0, bursts: 0,
    };
  }

  const OV = (SL.OV = {
    on() { return !SL.Settings.get('noOverhaul'); },
    /** what the overhaul remembers about a fighter. Kept off the fighter itself: MIXUP wipes a fighter's own fields when he changes */
    st(f) { let s = STATE.get(f); if (!s) { s = fresh(); STATE.set(f, s); } return s; },
    /** the fighter you're playing, with the overhaul switched on */
    human(f) { return !!f && f.m && f.m.player === f && OV.on(); },
    /** a fight with somebody playing in it: watched matches are left exactly as they were */
    live(m) { return !!m && !!m.player && OV.on(); },
    rgb(f) { return f.def.trailRGB || f.def.elementRGB || '255,255,255'; },
    /** is this button being held right now (keyboard, or the touch buttons)? k: 'down' | 'attack' */
    held(k) {
      const d = SL.Input.down;
      for (const c of SL.Play.KEYS[k]) if (d[c]) return true;
      const T = SL.Touch && SL.Touch.on() ? SL.Touch : null;
      if (!T) return false;
      return k === 'down' ? !!T.down : Object.values(T.held).some((b) => b.id === k);
    },
    /** which level a CPU fighter is playing at */
    level(f) { const L = f.m.o.levels; return (L && L[f.side]) || 'normal'; },

    /** saved between visits: best floors, best scores */
    data() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    save(o) { const d = Object.assign(OV.data(), o); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode */ } },

    // ---- hooks: the other parts of the overhaul add themselves here ----
    /** (target, h, src, px, py, m): return something other than undefined and the blow stops there */
    defend: [],
    /** (src, target, h, m): a multiplier on the damage about to be dealt */
    power: [],
    /** (src, target, h, result, before, m): a blow landed ('hit' | 'block' | 'ko') */
    landed: [],
    /** (f, S, dt): every frame, before a fighter updates */
    before: [],
    /** (m, dt): every running frame of a match */
    tick: [],
    /** (what, f, data): something worth a word happened ('parry' | 'dodge' | 'launch' | 'spike' | 'dive' ...) */
    news: [],
    tell(what, f, data) { for (const fn of OV.news) fn(what, f, data || {}); },
    /** (ctx, m): drawn over the world, under the HUD, and with the HUD */
    drawOver: [], drawHud: [],
  });

  // ---------------- a fighter takes a blow ----------------
  function hooked(orig) {
    return function (h, src, px, py) {
      const m = this.m;
      if (!OV.live(m) || !h || !src) return orig.call(this, h, src, px, py);
      for (const fn of OV.defend) { const r = fn(this, h, src, px, py, m); if (r !== undefined) return r; }
      let k = 1;
      if (!h.chip) for (const fn of OV.power) k *= fn(src, this, h, m) || 1;
      const was = src.dmgMult, mul = (was || 1) * k;
      const before = { hp: this.hp, state: this.state, air: !this.onGround, px, py };
      if (k !== 1) src.dmgMult = mul;
      let r;
      try { r = orig.call(this, h, src, px, py); } finally { if (k !== 1 && src.dmgMult === mul) src.dmgMult = was; }
      before.dmg = Math.max(0, before.hp - this.hp);
      if (r) for (const fn of OV.landed) fn(src, this, h, r, before, m);
      return r;
    };
  }
  const F = SL.Fighter.prototype;
  F.takeHit = hooked(F.takeHit);

  // ---------------- a fighter's frame ----------------
  const up0 = F.update;
  F.update = function (dt) {
    if (!OV.live(this.m)) { up0.call(this, dt); return; }
    const S = OV.st(this);
    for (const fn of OV.before) fn(this, S, dt);
    up0.call(this, dt * OV.pace(this));
  };
  /** how fast time runs for this fighter: a perfect dodge slows everybody but you */
  OV.pace = function (f) {
    const P = f.m.player;
    return f !== P && f.m.phase === 'fight' && OV.st(P).witch > 0 ? 0.28 : 1;
  };
  const pr0 = SL.Projectile.prototype.update;
  SL.Projectile.prototype.update = function (dt, m) {
    pr0.call(this, OV.live(m) && this.owner && this.owner.m ? dt * OV.pace(this.owner) : dt, m);
  };

  // ---------------- a match's frame ----------------
  const M = SL.Match.prototype;
  const mu0 = M.update;
  M.update = function (dt) {
    if (OV.live(this) && !this.paused && this.phase !== 'result') {
      // a boss answers for its own blows (bosses.js): put the same hook on it, once
      const B = this.boss;
      if (B && !B.ovHooked && Object.prototype.hasOwnProperty.call(B, 'takeHit')) { B.ovHooked = true; B.takeHit = hooked(B.takeHit); }
      for (const fn of OV.tick) fn(this, dt);
    }
    mu0.call(this, dt);
  };
  const fx0 = M.drawScreenFx;
  M.drawScreenFx = function (ctx) {
    fx0.call(this, ctx);
    if (OV.live(this)) for (const fn of OV.drawOver) { this.cam.screen(ctx); ctx.save(); fn(ctx, this); ctx.restore(); }
  };
  const hud0 = M.drawHUD;
  M.drawHUD = function (ctx) {
    hud0.call(this, ctx);
    if (OV.live(this) && this.phase !== 'result') for (const fn of OV.drawHud) { this.cam.screen(ctx); ctx.save(); fn(ctx, this); ctx.restore(); }
  };

  // ---------------- SETTINGS: the row that turns it all off ----------------
  const SP = SL.Scenes.Settings.prototype;
  function addRow(s) {
    if (s.ovRow) return;
    s.ovRow = true;
    s.opts.push({ key: 'noOverhaul', label: 'OVERHAUL', sub: 'The new moves, the RUSH meter, style ranks and the ARCADE modes', words: ['ON', 'OFF'] });
    // one more row than the page was laid out for: close them up a little
    const n = s.opts.length, step = Math.min(94, Math.floor(540 / n));
    s.rect = (i) => ({ x: 290, y: 124 + i * step, w: 700, h: Math.min(82, step - 10) });
  }
  for (const k of ['update', 'draw']) {
    const f0 = SP[k];
    SP[k] = function (a) { addRow(this); return f0.call(this, a); };
  }
  void U;
})();
