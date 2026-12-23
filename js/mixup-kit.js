/* =====================================================================
   MIXUP's body, moves and scenes (js/mixup.js holds the mission, the boss and the fighter you unlock).

   A black stickman, a white infinity sign for a face, eleven drawings a second.
   - ONION SKINS: every new drawing of him leaves the last few behind as outlines.
   - THE CUT: when a special lands, any other special cuts straight in: the frames in between are
     missing, and he's already beside the foe, on the ground or in the air, starting the next one.
   - THE MIX: five different moves in one chain close the ∞ over his head. INFINITE: every special is
     ready again, and for a few seconds everybody he has ever been hits along with him.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2, PI = Math.PI;
  const INK = SL.INK || '#1c1b1f';
  const SKH = (SL.SK && SL.SK.head) || 10.5;
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };

  // ---------------- his colours (a skin can change them: def.MXC) ----------------
  const MXC0 = { face: '#ffffff', glow: '#ffffff', glowRGB: '255,255,255', haze: INK, fill: '#ffffff', ink: INK, bar: '#0e0e12', paper: '#e9e7e2', pix: ['#ffffff', '#111114'], noise: null };
  const pal = (x) => (x && x.def && x.def.MXC) || MXC0;

  // ---------------- static ----------------
  const NOISE = {};
  /** tint: [dark rgb, light rgb], or nothing for plain black and white */
  function noiseFrames(tint) {
    const key = tint ? tint.join('|') : 'bw';
    if (NOISE[key]) return NOISE[key];
    const L = (NOISE[key] = []), lo = tint ? tint[0].split(',').map(Number) : [0, 0, 0], hi = tint ? tint[1].split(',').map(Number) : [255, 255, 255];
    for (let k = 0; k < 5; k++) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 144;
      const g = c.getContext('2d'), im = g.createImageData(256, 144), D = im.data;
      for (let i = 0; i < D.length; i += 4) {
        const v = (Math.random() < 0.5 ? Math.random() * 80 : 150 + Math.random() * 105) / 255;
        for (let j = 0; j < 3; j++) D[i + j] = lo[j] + (hi[j] - lo[j]) * v;
        D[i + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      L.push(c);
    }
    return L;
  }
  /** a rectangle of TV static, with rolling bars and a tear or two */
  function drawNoise(ctx, x, y, w, h, a, tint) {
    if (a <= 0.01) return;
    const N = noiseFrames(tint), fr = N[(Math.random() * N.length) | 0];
    ctx.save();
    ctx.globalAlpha = Math.min(1, a);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(fr, Math.random() * 40, Math.random() * 24, 216, 120, x, y, w, h);
    ctx.globalAlpha = Math.min(1, a) * 0.5;
    ctx.fillStyle = '#000';
    const roll = (performance.now() / 6) % h;
    ctx.fillRect(x, y + roll, w, h * 0.08);
    ctx.fillRect(x, y + ((roll + h * 0.45) % h), w, h * 0.03);
    for (let i = 0; i < 3; i++) {
      if (Math.random() < 0.5) continue;
      ctx.fillStyle = Math.random() < 0.5 ? '#ffffff' : '#111';
      ctx.fillRect(x, y + Math.random() * h, w, 2 + Math.random() * 6);
    }
    ctx.restore();
  }
  /** static over the stage, under the fighters. level(): an optional live level (below 0: gone) */
  class Static {
    // timed off the match clock, so it fades even while ents aren't being updated (the intro)
    constructor(m, dur, peak, level, tint) { this.kind = 'fx'; this.layer = 'back'; this.mx = true; this.m = m; this.t0 = m.t; this.dur = dur; this.peak = peak; this.level = level || null; this.tint = tint || null; this.dead = false; }
    get t() { return this.m.t - this.t0; }
    update() { if (this.t >= this.dur || (this.level && this.level() < 0)) this.dead = true; }
    draw(ctx, m) {
      if (this.t >= this.dur) return;
      const k = this.t / this.dur;
      const a = this.level ? this.level() : this.peak * (k < 0.12 ? 1 : Math.max(0, 1 - (k - 0.12) / 0.88));
      if (a <= 0.01) return;
      ctx.save(); m.cam.screen(ctx); drawNoise(ctx, 0, 0, 1280, 720, a, this.tint); ctx.restore();
    }
  }
  const fuzz = (m, dur, peak, tint) => m.addEnt(new Static(m, dur, peak, null, tint));

  // ---------------- sounds ----------------
  const A = SL.Audio;
  if (A && A.SFX) {
    /** a burst of dead-channel hiss */
    A.SFX.mxstatic = function (t, v) {
      v = v || 1;
      A.noise(t, 0.5, { type: 'highpass', f0: 1400, gain: 0.3 * v, attack: 0.01 });
      A.noise(t, 0.32, { type: 'bandpass', f0: 3200, q: 0.6, gain: 0.22 * v });
      A.tone(t, 0.42, { type: 'square', f0: 58, gain: 0.05 * v, lp: 380 });
      for (let i = 0; i < 5; i++) A.noise(t + Math.random() * 0.3, 0.025, { type: 'highpass', f0: 5200, gain: 0.18 * v });
    };
    /** one frame of a changing channel (n: how far along, for the pitch) */
    A.SFX.mxblip = function (t, v, n) {
      v = v || 1;
      const f = 220 + (n || 0) * 26;
      A.tone(t, 0.05, { type: 'square', f0: f, f1: f * 1.3, gain: 0.04 * v, lp: 3200 });
      A.noise(t, 0.04, { type: 'highpass', f0: 3600, gain: 0.1 * v });
    };
    /** the cut: tape through a splicer */
    A.SFX.mxcut = function (t, v, n) {
      v = v || 1;
      A.noise(t, 0.03, { type: 'highpass', f0: 4200, gain: 0.3 * v });
      A.noise(t + 0.035, 0.05, { type: 'bandpass', f0: 1800, q: 1.2, gain: 0.26 * v });
      A.tone(t, 0.12, { type: 'triangle', f0: 520 + (n || 0) * 90, f1: 180 + (n || 0) * 40, gain: 0.13 * v });
    };
  }

  // ---------------- the infinity sign ----------------
  const LX = (a, w) => (w * Math.cos(a)) / (1 + Math.sin(a) * Math.sin(a));
  const LY = (a, w) => (w * Math.sin(a) * Math.cos(a)) / (1 + Math.sin(a) * Math.sin(a));
  function infPath(ctx, w, a0, a1, vs) {
    a0 = a0 || 0; a1 = a1 === undefined ? TAU : a1; vs = vs || 1;
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / TAU * 60));
    ctx.beginPath();
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; if (i) ctx.lineTo(LX(a, w), LY(a, w) * vs); else ctx.moveTo(LX(a, w), LY(a, w) * vs); }
  }
  /** an ∞ at (x, y), w wide each way, line lw. ink: an ink outline first */
  function inf(ctx, x, y, w, lw, rot, col, ink, alpha) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.globalAlpha *= alpha === undefined ? 1 : alpha;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (ink) { ctx.strokeStyle = INK; ctx.lineWidth = lw + 3.5; infPath(ctx, w); ctx.stroke(); }
    ctx.strokeStyle = col || '#ffffff'; ctx.lineWidth = lw; infPath(ctx, w); ctx.stroke();
    ctx.restore();
  }

  // ---------------- his drawings ----------------
  //          tor    hd     af0   af1   ab0    ab1   lf0   lf1    lb0    lb1    rot bx by
  const K = {
    // slouched back on one leg, head right over on one side, one hand up by it as if he's listening
    idle: P(-0.12, 0.3, 0.3, 2.2, -0.2, 0.12, 0.46, -0.16, -0.14, -0.2),
    crouch: P(0.62, 0.3, -0.7, 0.5, -1.1, 0.4, 1.35, -2.2, -0.2, -1.75),
    // the string
    w1: P(0.05, 0.25, -1.0, 2.3, 0.6, 1.7, 0.5, -0.7, -0.4, -0.35),
    a1: P(0.42, 0.1, 1.62, 0.0, -1.5, 0.35, 0.95, -0.75, -0.75, -0.08),
    a2: P(-0.85, 0.75, -0.75, 0.35, -1.95, 0.25, 1.72, 0.0, -0.22, -0.32),
    w3: P(-0.35, -0.3, 2.7, 0.9, 2.3, 1.1, 0.2, -0.5, -0.3, -0.6),
    a3: P(0.78, 0.25, 1.15, 0.05, 1.0, 0.1, 1.15, -1.3, -0.75, -0.15),
    w4: P(0.7, 0.1, -0.5, 0.7, -0.9, 0.8, 1.5, -2.3, 0.2, -1.9),
    a4: P(-1.35, 0.3, -0.45, 0.1, -0.1, -0.05, 2.62, 0.02, 0.5, -0.75),
    // the air: a somersault, heel last
    b0: P(0.7, 0.5, 1.4, 1.6, 1.1, 1.8, 1.9, -2.3, 1.5, -2.2, 1.6),
    b1: P(-0.35, 0.3, -0.9, 0.4, -1.5, 0.3, 2.75, 0.0, 0.1, -0.7, 5.6),
    b2: P(0.3, 0.2, -1.4, 0.3, -1.9, 0.2, 0.95, 0.0, -0.5, -0.9, TAU),
    // moving
    rise: P(0.45, -0.2, -1.0, 0.25, -1.45, 0.3, 1.5, -2.15, 0.25, -1.1),
    fall: P(0.06, 0.55, 2.7, 0.35, 2.25, 0.5, 0.65, -1.0, -0.25, -0.7),
    fly: P(1.38, -0.6, 1.72, 0.0, 1.48, 0.05, -1.35, -0.25, -1.62, -0.3),
    // the specials
    hookW: P(0.35, 0.3, 0.7, 1.8, 0.3, 2.0, -0.9, -1.2, 0.35, -0.5),
    hook: P(-0.62, 0.55, -0.5, 0.6, -1.8, 0.2, 1.98, 0.0, -0.18, -0.25),
    axeW: P(0.1, 0.4, 2.8, 0.2, -2.7, 0.2, 2.6, -0.3, 0.6, -1.7),
    axe: P(0.45, 0.35, -1.6, 0.2, -2.0, 0.2, 0.75, 0.0, 0.2, -2.0),
    openW: P(-0.1, -0.1, 3.0, 0.05, 0.12, 0.05, 0.55, -0.5, -0.5, -0.3),
    shut: P(0.28, 0.2, 1.75, 0.0, 1.38, 0.0, 0.7, -0.7, -0.6, -0.25),
    grab: P(0.4, -0.1, 1.65, 0.0, 1.45, 0.05, 0.95, -0.8, -0.8, -0.05),
    rip: P(-0.5, 0.2, 0.6, 2.2, -1.6, 0.6, 0.75, -1.15, -0.35, -0.9),
    snap: P(-0.15, 0.4, 2.55, 0.25, -0.35, 0.25, 0.3, -0.2, -0.25, -0.15),
    conduct: P(-0.2, -0.45, 2.75, 0.2, 2.2, 0.5, 0.25, -0.15, -0.3, -0.1),
    lounge: P(-1.12, 0.55, -2.4, 1.6, -0.25, 1.35, 1.2, -0.12, 1.95, -1.55),
    shrug: P(-0.08, 0.35, 0.75, 1.5, -0.75, -1.4, 0.15, -0.05, -0.15, -0.05),
    // the still ones
    reach: P(0.1, 0.2, 1.62, 0.0, -0.3, 0.5, 0.5, -0.4, -0.4, -0.25),
    spread: P(0.0, -0.25, 1.75, 0.15, -1.7, 0.15, 0.3, -0.2, -0.3, -0.15),
    hang: P(0.35, 0.8, 0.15, 0.1, -0.05, 0.1, 0.12, -0.1, -0.1, -0.08),
    cutin: P(-0.08, 0.24, 1.5, 1.75, -0.4, 0.3, 0.45, -0.3, -0.3, -0.2),
    portrait: P(-0.06, 0.24, 0.4, 2.1, -0.18, 0.15, 0.2, -0.05, -0.12, -0.05),
    victory: P(-0.05, 0.25, 2.9, 0.25, -0.2, 0.2, 0.15, -0.05, -0.15, -0.05),
  };

  /** a puff of static: little squares of him */
  function puff(x, y, n, spd, cols) {
    for (let i = 0; i < (n || 10); i++) {
      const a = Math.random() * TAU, sp = U.rand(60, spd || 380), C = cols || MXC0.pix;
      FX.add({ type: 'pixel', x: x + U.rand(-10, 10), y: y + U.rand(-10, 10), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 3, life: U.rand(0.25, 0.55), size: U.rand(4, 9), fill: C[(Math.random() * C.length) | 0], add: false });
    }
  }
  const mpuff = (f, x, y, n, spd) => puff(x, y, n, spd, pal(f).pix);
  SL.Elements.mix = {
    rgb: '255,255,255', card: 'spark', sfx: 'hit',
    hit(x, y, p) { puff(x, y, Math.round(5 + 6 * p), 420); FX.ring(x, y, { r0: 6, r1: 40 + 30 * p, life: 0.16, color: '255,255,255', w: 4 }); },
    jump(x, y) { puff(x, y, 5, 160); },
    mote(x, y, vx, vy) { FX.add({ type: 'pixel', x, y, vx, vy, life: 0.35, size: 6, fill: '#ffffff', add: false }); },
  };

  /** a full copy of a skeleton (with the head frame, which decor needs) */
  function snapAll(J) {
    const o = SL.snapJ(J);
    o.up = { x: J.up.x, y: J.up.y }; o.fw = { x: J.fw.x, y: J.fw.y }; o.rot = J.rot || 0;
    return o;
  }
  const far = (a, b) => Math.abs(a.hF.x - b.hF.x) + Math.abs(a.hF.y - b.hF.y) + Math.abs(a.fF.x - b.fF.x) + Math.abs(a.fF.y - b.fF.y) + Math.abs(a.head.x - b.head.x) + Math.abs(a.head.y - b.head.y);
  /** one old drawing of him: a light outline round a dark body */
  function skin1(ctx, J, w, P, a) {
    SL.drawSil(ctx, J, P.glow, w + 5, a, false);
    SL.drawSil(ctx, J, P.ink, w + 0.5, a, false);
  }

  // ---------------- his frame rate ----------------
  const IK = 25;
  /** thigh and knee angles that put a foot dx ahead of and dy below the hip */
  function leg(tmp, i, dx, dy) {
    const d = Math.min(49.5, Math.hypot(dx, dy)), a = Math.atan2(dx, dy), k = Math.acos(d / (2 * IK));
    tmp[i] = a + k; tmp[i + 1] = -2 * k;
  }
  const BUSY = { attack: 1 / 22, ability: 1 / 24, dash: 1 / 30, hurt: 1 / 16, launched: 1 / 14, ko: 1 / 14, ult: 1 / 18 };
  /** the puppet only takes a new drawing every so often. As himself (def.mxBody) he also has his own way of moving,
      and the last few drawings stay behind him (p.skins, drawn by his decor) */
  function stepped(p, f) {
    p.skins = [];
    p.update = function (dt) {
      const base = SL.Puppet.prototype.update;
      if (!dt) { base.call(this, 0); return; }
      const st = f && f.state, mine = !!this.def.mxBody;
      this.mxAcc = (this.mxAcc || 0) + dt;
      for (let i = this.skins.length - 1; i >= 0; i--) { this.skins[i].t += dt; if (this.skins[i].t > 0.3) this.skins.splice(i, 1); }
      if (this.mxAcc < ((mine && BUSY[st]) || 1 / 11) && !this.redraw) return;
      const d = this.mxAcc;
      this.mxAcc = 0; this.redraw = false;
      if (!mine) { base.call(this, d); return; }
      if (f && f.m) move(this, f, d);
      const was = snapAll(this.J);
      base.call(this, d);
      if (this.alpha > 0.5 && far(was, this.J) > 46) { this.skins.unshift({ J: was, t: 0 }); if (this.skins.length > 4) this.skins.pop(); }
    };
    return p;
  }
  /** running, jumping, dashing and standing about, his way */
  function move(p, f, d) {
    const tg = p.tgt, st = f.state, sp = f.def.stats.speed;
    p.runA = 0;
    if (st === 'run') {
      // leaning right into it with his arms left behind, his feet going round and round an ∞
      const v = U.clamp(f.vx * f.facing / sp, -1, 1);
      p.ph = (p.ph || 0) + d * 13 * v;
      const a = p.ph, w = 27;
      tg[0] = 0.62 * v + 0.04; tg[1] = -0.35 * v + 0.12;
      tg[2] = -1.25 * v + 0.14 * Math.sin(a * 2); tg[3] = 0.15; tg[4] = -1.6 * v + 0.14 * Math.cos(a * 2); tg[5] = 0.1;
      leg(tg, 6, Math.cos(a) * w, 40 - Math.sin(a) * Math.cos(a) * 24);
      leg(tg, 8, Math.cos(a + PI) * w, 40 - Math.sin(a + PI) * Math.cos(a + PI) * 24);
      tg[10] = tg[11] = tg[12] = 0; p.k = 999; p.runA = Math.abs(v);
    } else if (st === 'air' && !(f.flipT > 0)) { SL.copyPose(tg, f.vy < -120 ? K.rise : K.fall); p.k = 22; } else if (st === 'dash') { SL.copyPose(tg, f.d.back ? K.rip : K.fly); if (!f.d.back) tg[12] = -6; p.k = 999; } else if (st === 'idle') {
      // every so often he's standing like somebody else, for a drawing or two
      p.glT = (p.glT === undefined ? 1.4 : p.glT) - d;
      if (p.glT < 0) {
        if (!p.glP) { const L = lookPool(); p.glP = L.length ? U.pick(L) : null; p.glT = -0.001; p.glN = 2; if (!p.glP) p.glT = 9; }
        if (p.glP) { const q = p.glP.poses && p.glP.poses.idle; if (q) { SL.copyPose(tg, q); p.k = 999; } if (--p.glN <= 0) { p.glP = null; p.glT = U.rand(1.5, 3.4); } }
      } else p.k = 30;
    } else if (st === 'attack' || st === 'ability') p.k = 999;
  }

  /** a clean cut: the next drawing is somewhere else entirely, so nothing trails across the gap */
  function clean(p) { p.skins && (p.skins.length = 0); p.redraw = true; p.trailA.clear(); p.trailB.clear(); p.hist.length = 0; p.resetRoot = true; }

  // ---------------- him, drawn ----------------
  const decor = {
    back(ctx, pup, J, alpha) {
      const S = pup.skins, C = pal(pup), w = pup.style.width;
      if (S && !pup.noSkins) for (let i = S.length - 1; i >= 0; i--) skin1(ctx, S[i].J, w, C, alpha * 0.5 * Math.pow(1 - S[i].t / 0.3, 1.2) * (1 - i * 0.16));
      // the ∞ his feet are running round
      if (pup.runA > 0.3) {
        ctx.save();
        ctx.globalAlpha = alpha * 0.55 * pup.runA; ctx.translate(J.hip.x, J.hip.y + 40 * J.s);
        ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 6 * J.s; infPath(ctx, 29 * J.s, 0, TAU, 1.1); ctx.stroke();
        ctx.strokeStyle = C.glow; ctx.lineWidth = 2.6 * J.s; ctx.setLineDash([16 * J.s, 9 * J.s]); ctx.lineDashOffset = (pup.ph || 0) * 26; ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
    hair(ctx, pup, J, alpha) {
      if (pup.flash > 0) return;
      const C = pal(pup), s = J.s, t = pup.t || 0;
      ctx.save();
      ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
      ctx.beginPath(); ctx.arc(0, 0, SKH * s * 0.98, 0, TAU); ctx.clip();
      ctx.lineCap = ctx.lineJoin = 'round';
      const w = 8.4 * s * (1 + 0.04 * Math.sin(t * 5));
      ctx.translate(1 * s, 0.3 * s);
      ctx.strokeStyle = C.face; ctx.globalAlpha = alpha * 0.32; ctx.lineWidth = 4.8 * s; infPath(ctx, w, 0, TAU, 1.15); ctx.stroke();
      ctx.globalAlpha = alpha; ctx.lineWidth = 2 * s; ctx.stroke();
      // a bright spot going round it for ever
      const a = -t * 3.4; ctx.fillStyle = C.face; ctx.beginPath(); ctx.arc(LX(a, w), LY(a, w) * 1.15, 1.9 * s, 0, TAU); ctx.fill();
      ctx.restore();
    },
  };

  // ---------------- everybody else ----------------
  const LOOK = new Map();
  function lookPup(def) { let p = LOOK.get(def); if (!p) { p = new SL.Puppet(def, 1); LOOK.set(def, p); } return p; }
  /** who he can look like: everyone you've met (so he never spoils a secret) */
  function lookPool() {
    const L = (SL.Unlocks && SL.Unlocks.available()) || SL.Roster;
    return L.filter((d) => !d.boss && !d.noMix && d.id !== 'mixup');
  }
  /** the five he always comes back to */
  const CAST = ['volt', 'kari', 'cryonyx', 'grudu', 'flaris'];
  const who = (id) => SL.Roster.find((d) => d.id === id) || null;
  const castL = () => CAST.map(who).filter(Boolean);
  const STRIKE = new Map();
  /** def's own blow: { wind, hit } poses from move i of their string (negative: from the end) */
  function strikeOf(def, i) {
    const key = def.id + i;
    if (STRIKE.has(key)) return STRIKE.get(key);
    let r = { wind: K.w1, hit: K.a1 };
    const C = def.combo || [], A = C[i < 0 ? Math.max(0, C.length + i) : Math.min(i, C.length - 1)];
    if (A && A.keys && A.hits && A.hits.length) r = { wind: SL.samplePose(A.keys, A.hits[0].t * 0.35).slice(), hit: SL.samplePose(A.keys, A.hits[0].t + 0.015).slice() };
    STRIKE.set(key, r);
    return r;
  }
  /** somebody else, for a moment: a body of their own, in the middle of a blow. o: { life, vx, vy, spin, sil, layer, rise } */
  class Cast {
    constructor(def, pose, x, y, facing, o) {
      this.kind = 'fx'; this.mx = true; this.dead = false; this.t = 0; o = o || {};
      this.layer = o.layer || 'front'; this.def = def; this.x = x; this.y = y; this.o = o; this.life = o.life || 0.34; this.vx = o.vx || 0; this.vy = o.vy || 0; this.C = o.pal || MXC0;
      const p = (this.p = new SL.Puppet(def, 1));
      p.snap(o.from || pose); p.place(x, y, facing, y >= -1); p.resetRoot = true;
      SL.Puppet.prototype.update.call(p, 0);
      p.set(pose, o.from ? 60 : 999); p.glow = 0.3;
    }
    update(dt) {
      this.t += dt; if (this.t > this.life) { this.dead = true; return; }
      this.x += this.vx * dt; this.y += this.vy * dt; this.vx *= Math.max(0, 1 - 4 * dt);
      this.p.place(this.x, this.y, this.p.facing, this.y >= -1 && !this.o.air); this.p.update(dt);
    }
    draw(ctx) {
      const k = this.t / this.life, a = k < 0.45 ? 1 : 1 - (k - 0.45) / 0.55, w = this.def.style.width || 6;
      if (a <= 0.02) return;
      ctx.save();
      SL.drawSil(ctx, this.p.J, this.C.ink, w + 12, a * 0.85, false);
      SL.drawSil(ctx, this.p.J, this.C.glow, w + 8, a, false);
      this.p.alpha = a; this.p.draw(ctx); this.p.alpha = 1;
      // the channel giving out on them
      if (k > 0.45) for (let i = 0; i < 2; i++) drawNoise(ctx, this.x - 34 + U.rand(-6, 6), this.y - U.rand(8, 128), 68, U.rand(4, 11), 0.8 * a, this.C.noise);
      ctx.restore();
    }
  }
  /** an old drawing of himself, left where he was */
  class Still {
    constructor(f, life, J) { this.kind = 'fx'; this.layer = 'back'; this.mx = true; this.dead = false; this.t = 0; this.life = life || 0.4; this.J = snapAll(J || f.pup.J); this.w = f.pup.style.width; this.C = pal(f); }
    update(dt) { this.t += dt; if (this.t > this.life) this.dead = true; }
    draw(ctx) {
      const k = this.t / this.life, a = Math.min(1, (1 - k) * 1.8), J = this.J;
      ctx.save(); skin1(ctx, J, this.w, this.C, a * 0.8);
      if (k > 0.3) for (let i = 0; i < 2; i++) drawNoise(ctx, J.hip.x - 30, U.lerp(J.head.y - 12, Math.max(J.fF.y, J.fB.y), Math.random()), 60, U.rand(4, 10), a, this.C.noise);
      ctx.restore();
    }
  }
  /** a one-off drawing: draw(ctx, e, m), update(e, dt, m) */
  class Prop {
    constructor(draw, update, layer) { this.kind = 'fx'; this.layer = layer || 'front'; this.mx = true; this.t = 0; this.dead = false; this.drawFn = draw; this.updateFn = update; }
    update(dt, m) { this.t += dt; if (this.updateFn) this.updateFn(this, dt, m); }
    draw(ctx, m) { this.drawFn(ctx, this, m); }
  }

  // =====================================================================
  // THE MIX and THE CUT
  // =====================================================================
  const MIXN = 5, CHAIN_T = 2.3, INF_T = 5;
  const mixOf = (f) => f.mxMix || (f.mxMix = { keys: [], t: 0, inf: 0, pop: 0, lost: 0, eT: 0, eN: 0, cuts: 0 });
  const inChain = (f, k) => !!f.mxMix && f.mxMix.keys.indexOf(k) >= 0;
  function addMix(f, k, m) {
    const M = mixOf(f);
    M.t = CHAIN_T;
    if (M.inf > 0 || !k || M.keys.indexOf(k) >= 0) return;
    M.keys.push(k); M.pop = 1;
    const J = f.pup.J;
    mpuff(f, J.head.x, J.head.y - 36 * J.s, 5, 200);
    Au().play('mxblip', 0.9, M.keys.length * 5);
    if (M.keys.length >= MIXN) infinite(f, m);
  }
  function infinite(f, m) {
    const M = mixOf(f), C = pal(f), c = f.center();
    M.inf = INF_T; M.keys.length = 0; M.t = 0; M.pop = 1.4; M.eT = 0.1;
    for (let i = 0; i < f.cds.length; i++) f.cds[i] = 0;
    FX.ring(c.x, c.y, { r0: 20, r1: 260, life: 0.4, color: C.glowRGB, w: 13 });
    mpuff(f, c.x, c.y, 30, 820);
    // the ∞ over his head swells up and bursts, and everyone steps out of him for a moment
    m.addEnt(new Prop((ctx, e) => { const k = e.t / 0.45, J = f.pup.J; inf(ctx, J.head.x, J.head.y - 30, 20 + 130 * U.ease.out(k), 13 * (1 - k), 0, C.glow, true, 1 - k); }, (e) => { if (e.t > 0.45) e.dead = true; }));
    castL().forEach((d, i) => m.addEnt(new Cast(d, strikeOf(d, 0).hit, f.x, f.y, i % 2 ? 1 : -1, { life: 0.42, vx: (i - 2) * 420, layer: 'back', pal: C })));
    fuzz(m, 0.35, 0.22, C.noise); m.flash(C.glowRGB, 0.22); m.cam.shake(8);
    Au().play('mxstatic', 0.9); Au().play('chime', 0.8);
    say(f.x, f.y - 236, '∞ INFINITE', C.glow, 44);
  }
  /** INFINITE: every blow of his is followed by one from somebody else, from the other side */
  function chorus(f, o, m) {
    const M = mixOf(f); if (M.inf <= 0 || M.eT > 0 || o.hp <= 0) return;
    M.eT = 0.24;
    const L = castL(); if (!L.length) return;
    const d = L[M.eN++ % L.length], side = U.sign(o.x - f.x) || f.facing, S = strikeOf(d, M.eN % 3), x = U.clamp(o.x + side * 74, 40, m.arena.width - 40), y = o.y;
    m.addEnt(new Cast(d, S.hit, x, y, -side, { from: S.wind, life: 0.36, air: y < -4, pal: pal(f) }));
    m.addEnt({ kind: 'fx', t: 0, dead: false, mx: true, owner: f, draw() {}, update(dt) {
      this.t += dt; if (this.t < 0.07) return; this.dead = true; if (o.hp <= 0 || m.phase !== 'fight') return;
      m.addHitbox({ owner: f, x: o.x, y: o.y - 60, hw: 40, hh: 50, life: 0.04, dmg: 4, kb: [30, o.onGround ? -20 : -190], kbDir: 'facing', stun: 0.34, noCombo: true, clash: false, element: d.element, mxEcho: true });
    } });
  }

  /** a special that has landed lets another one cut in, or a string, a jump, a dash. 1: cut; 2: over, go on with what was pressed */
  function cut(f, minT) {
    const d = f.d, m = f.m;
    if (!d.landed || f.st < minT) return 0;
    if (!f.buf && f.ctrl && f.ctrl.L && f !== m.player && !d.asked) {
      d.asked = true;
      if (Math.random() < f.ctrl.L.abil * (f.def.mxPlay ? 0.24 : 0.28)) {
        let L = []; for (let i = 0; i < f.def.abilities.length; i++) if (i !== f.abI && f.cds[i] <= 0 && f.def.abilities[i].cutIn && f.abilityOK(i)) L.push(i);
        const N = L.filter((i) => !inChain(f, f.def.abilities[i].id)); if (N.length) L = N;
        if (L.length) f.buf = { a: 'ab', i: U.pick(L), t: 0.2 };
      }
    }
    const b = f.buf; if (!b) return 0;
    if (b.a === 'ab' && b.i !== f.abI && f.cds[b.i] <= 0 && f.abilityOK(b.i)) {
      f.buf = null;
      const M = mixOf(f), c = f.center();
      if (f.ab.cancel) f.ab.cancel(f, m);
      f.grav = 1; f.armor = 0; f.pup.trailOn = null; m.clearHitboxes(f);
      m.addEnt(new Still(f, 0.34)); mpuff(f, c.x, c.y, 6, 260);
      M.cuts++; f.mxCut = true; f.startAbility(b.i); f.mxCut = false;
      Au().play('mxcut', 1, M.keys.length);
      return 1;
    }
    return b.a === 'atk' || (b.a === 'jump' && f.jumps > 0) || (b.a === 'dash' && f.dashCd <= 0) ? 2 : 0;
  }
  /** cutting in: he's already there, dist in front of (or behind) the foe, at their height */
  function arrive(f, dist, up) {
    const o = f.opp, m = f.m, D = U.sign(o.x - f.x) || f.facing;
    if (Math.abs(o.x - f.x) > 900) return;
    let x = o.x - D * dist; if (x < 40 || x > m.arena.width - 40) x = o.x + D * dist;
    f.x = U.clamp(x, 40, m.arena.width - 40);
    if (o.y < -46) { f.y = o.y + (up || 0); f.onGround = false; f.plat = null; f.vy = 0; f.grav = 0.12; } else { f.y = o.plat && o.onGround ? o.y : 0; f.plat = o.onGround ? o.plat : null; f.onGround = true; f.vy = 0; f.grav = 1; }
    f.vx = 0; f.face(); clean(f.pup); f.pup.flash = 0.04; f.mxSwap = 0.1;
    m.addEnt(new Prop((ctx, e) => { const k = e.t / 0.16, C = pal(f), h = 170 * (1 - k * 0.4); ctx.save(); ctx.translate(f.x, f.y - 62); ctx.rotate(0.28 * D); ctx.fillStyle = C.ink; ctx.fillRect(-9 * (1 - k), -h, 18 * (1 - k), h * 2); ctx.fillStyle = C.glow; ctx.fillRect(-5 * (1 - k), -h, 10 * (1 - k), h * 2); ctx.restore(); }, (e) => { if (e.t > 0.16) e.dead = true; }, 'back'));
  }
  const H = (k, h) => Object.assign({ element: 'mix', clash: false, mxKey: k }, h);

  // ---------------- icons ----------------
  const ICONS = {
    cut(ctx, s) {
      ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 0.075 * s; ctx.setLineDash([0.09 * s, 0.12 * s]);
      const man = (x) => { ctx.beginPath(); ctx.arc(x * s, -0.26 * s, 0.1 * s, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x * s, -0.14 * s); ctx.lineTo(x * s, 0.12 * s); ctx.lineTo((x - 0.12) * s, 0.4 * s); ctx.moveTo(x * s, 0.12 * s); ctx.lineTo((x + 0.12) * s, 0.4 * s); ctx.stroke(); };
      man(-0.27); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(0.27 * s, -0.26 * s, 0.11 * s, 0, TAU); ctx.fill(); ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(0.27 * s, -0.14 * s); ctx.lineTo(0.27 * s, 0.12 * s); ctx.lineTo(0.15 * s, 0.4 * s); ctx.moveTo(0.27 * s, 0.12 * s); ctx.lineTo(0.39 * s, 0.4 * s); ctx.stroke();
      ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.moveTo(0.05 * s, -0.42 * s); ctx.lineTo(-0.05 * s, 0.42 * s); ctx.stroke();
    },
    mirror(ctx, s) {
      ctx.lineWidth = 0.06 * s; ctx.beginPath(); ctx.moveTo(0, -0.4 * s); ctx.lineTo(0, 0.4 * s); ctx.stroke();
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.arc(d * 0.2 * s, -0.2 * s, 0.09 * s, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(d * 0.2 * s, -0.1 * s); ctx.lineTo(d * 0.2 * s, 0.15 * s); ctx.lineTo(d * 0.1 * s, 0.35 * s); ctx.moveTo(d * 0.2 * s, 0.15 * s); ctx.lineTo(d * 0.3 * s, 0.35 * s); ctx.stroke();
      }
    },
    faces(ctx, s) {
      ctx.lineWidth = 0.055 * s;
      for (let i = 0; i < 4; i++) { const x = (-0.3 + i * 0.2) * s, r = (0.1 + i * 0.035) * s; ctx.globalAlpha = 0.4 + i * 0.2; ctx.beginPath(); ctx.arc(x, 0, r, 0, TAU); if (i === 3) ctx.fill(); else ctx.stroke(); }
      ctx.globalAlpha = 1;
    },
    bars(ctx, s) {
      ctx.fillRect(-0.42 * s, -0.44 * s, 0.84 * s, 0.3 * s); ctx.fillRect(-0.42 * s, 0.14 * s, 0.84 * s, 0.3 * s);
      ctx.beginPath(); ctx.moveTo(-0.14 * s, -0.1 * s); ctx.lineTo(0.14 * s, -0.1 * s); ctx.lineTo(0, 0.0 * s); ctx.closePath(); ctx.moveTo(-0.14 * s, 0.1 * s); ctx.lineTo(0.14 * s, 0.1 * s); ctx.lineTo(0, 0.0 * s); ctx.closePath(); ctx.fill();
    },
    splice(ctx, s) {
      ctx.fillRect(-0.46 * s, -0.22 * s, 0.24 * s, 0.44 * s); ctx.fillRect(0.22 * s, -0.22 * s, 0.24 * s, 0.44 * s);
      ctx.lineWidth = 0.055 * s; ctx.setLineDash([0.06 * s, 0.07 * s]); ctx.strokeRect(-0.14 * s, -0.22 * s, 0.28 * s, 0.44 * s); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(-0.13 * s, 0.38 * s); ctx.lineTo(0.13 * s, 0.38 * s); ctx.moveTo(-0.05 * s, 0.3 * s); ctx.lineTo(-0.14 * s, 0.38 * s); ctx.lineTo(-0.05 * s, 0.46 * s); ctx.stroke();
    },
    inf(ctx, s) { ctx.lineWidth = 0.1 * s; ctx.lineCap = 'round'; infPath(ctx, 0.42 * s, 0, TAU, 1.15); ctx.stroke(); },
  };

  // =====================================================================
  // the specials
  // =====================================================================
  const fresh = (id) => (f) => !inChain(f, id) || Math.random() < 0.3;
  const AB = {};
  // ---------------- JUMP CUT ----------------
  AB.jumpcut = {
    id: 'jumpcut', name: 'Jump Cut', cd: 5.5, cutIn: true,
    desc: 'The frames in the middle are missing. He leaves a drawing of himself behind and he\'s already at your back, a heel coming round that pops you up. Hold ↓ and he\'s above you instead, dropping heel first: that one breaks a guard. Works wherever you are, in the air too.',
    icon: ICONS.cut,
    ai: { range: [130, 700], w: 1.0, gb: true, cond: fresh('jumpcut') },
    start(f, m) {
      const d = f.d, cpu = f !== m.player && f.ctrl && f.ctrl.L, o = f.opp;
      d.above = cpu ? Math.random() < (o.state === 'block' ? 0.8 : 0.35) : !!f.in.down;
      f.vx = 0; Au().play('mxstatic', 0.4); if (f.mxCut) f.st = 0.07;
    },
    update(f, t, dt, m) {
      const d = f.d, o = f.opp;
      if (t < 0.08) { f.pose(K.crouch, 999); f.vy = Math.min(f.vy, 0) * 0.5; return false; }
      if (!d.gone) {
        d.gone = true; m.addEnt(new Still(f, 0.5)); mpuff(f, f.x, f.y - 60, 14, 420);
        f.mxHide = true; f.passThrough = true; f.inv = Math.max(f.inv, 0.2); f.grav = 0; f.vx = f.vy = 0; f.onGround = false; f.plat = null;
      }
      if (t < 0.2) { f.vx = 0; f.vy = 0; return false; }
      if (!d.back) {
        d.back = true; f.mxHide = false; f.passThrough = false;
        if (d.above) {
          f.x = U.clamp(o.x - (o.facing || 1) * 14, 40, m.arena.width - 40); f.y = Math.min(o.y - 210, -230); f.onGround = false; f.vy = 0; f.grav = 0; f.face();
        } else {
          const side = o.facing || 1; let x = o.x - side * 78; if (x < 40 || x > m.arena.width - 40) x = o.x + side * 78;
          f.x = x; if (o.y < -40) { f.y = o.y; f.vy = 0; f.grav = 0.12; f.onGround = false; } else { f.y = o.plat && o.onGround ? o.y : 0; f.plat = o.onGround ? o.plat : null; f.onGround = true; f.grav = 1; }
          f.face();
        }
        clean(f.pup); f.pup.flash = 0.05; f.mxSwap = 0.1; mpuff(f, f.x, f.y - 60, 12, 380); Au().play('teleport', 0.8);
      }
      if (d.above) {
        if (t < 0.29) { f.pose(K.axeW, 999); f.vy = 0; return false; }
        if (!d.drop) {
          d.drop = true; f.vy = 1500; f.pup.trailOn = 'footF'; f.ghost(0.2);
          d.hb = f.hitbox(H('jumpcut', { ox: 16, oy: -14, hw: 44, hh: 56, life: 0.5, dmg: 26, kb: [130, 420], stun: 0.6, heavy: true, guardBreak: true, onHit() { d.hit = true; } }));
        }
        f.pose(K.axe, 999);
        if ((f.onGround || d.hit) && !d.end) {
          d.end = t; f.pup.trailOn = null; if (d.hb) d.hb.dead = true; f.vy = d.hit && !f.onGround ? -260 : 0; f.grav = 1; m.cam.shake(8); Au().play('land', 1);
          FX.ring(f.x, f.y - 6, { r0: 10, r1: 120, life: 0.25, color: pal(f).glowRGB, w: 8, flat: 0.35 }); FX.dust(f.x, f.y, 8);
        }
        if (d.end) { const g = cut(f, d.end + 0.08); if (g) return g === 2; return t > d.end + 0.26; }
        return t > 0.85;
      }
      if (f.at(0.27)) { f.pup.trailOn = 'footF'; f.hitbox(H('jumpcut', { ox: 48, oy: -78, hw: 60, hh: 56, dmg: 23, kb: [240, -470], stun: 0.55, heavy: true, life: 0.08 })); Au().play('whoosh', 0.8); }
      f.pose(t < 0.26 ? K.hookW : K.hook, 999);
      if (t > 0.38) { f.pup.trailOn = null; }
      const g = cut(f, 0.36); if (g) return g === 2;
      return t > 0.54;
    },
    cancel(f) { f.mxHide = false; f.passThrough = false; f.grav = 1; f.pup.trailOn = null; },
  };
  // ---------------- QUICK CHANGE ----------------
  const BEAT = [0, 0.095, 0.19, 0.285, 0.42];
  AB.quick = {
    id: 'quick', name: 'Quick Change', cd: 8, cutIn: true,
    desc: 'He runs at you, and it\'s five other people who get there: VOLT\'s fist, KARI\'s sickle, CRYONYX\'s blade, GRUDU\'s knuckles, one after another without a gap, and FLARIS going up in flames at the end to send you flying.',
    icon: ICONS.faces,
    ai: { range: [30, 330], w: 1.2, cond: fresh('quick') },
    start(f, m) { f.d.list = castL(); Au().play('mxblip', 1, 2); if (f.mxCut) { arrive(f, 84); f.st = 0.06; f.d.close = true; } else f.vx = 0; },
    update(f, t, dt, m) {
      const d = f.d, o = f.opp, C = pal(f);
      if (t < 0.08) { f.pose(K.w4, 999); return false; }
      if (d.t0 === undefined) {
        // the run in: off his mark like a shot, until there's somebody to hit
        const gap = (o.x - f.x) * f.facing;
        if (!d.close && t < 0.3 && (gap > 92 || gap < -20)) { f.vx = f.facing * 1450; f.vy = 0; f.grav = 0; f.pose(K.fly, 999); f.ghost(0.05); return false; }
        d.t0 = t; d.n = 0; f.mxHide = true;
      }
      const u = t - d.t0; f.grav = f.onGround ? 1 : 0.1; if (!f.onGround) f.vy = Math.min(f.vy, 0) * 0.8;
      if (d.n < BEAT.length && u >= BEAT[d.n]) {
        const n = d.n++, df = d.list[n % d.list.length], last = n === 4, S = strikeOf(df, last ? -1 : n % 3);
        f.face(); f.vx = f.facing * (last ? 120 : n ? 330 : 120);
        d.cur = m.addEnt(new Cast(df, S.hit, f.x, f.y, f.facing, { from: S.wind, life: last ? 0.42 : 0.36, vx: f.facing * 120, vy: last ? -620 : 0, air: !f.onGround || last, pal: C }));
        f.hitbox(Object.assign(H('quick', { ox: 52, oy: -70, hw: 62, hh: 58, life: 0.05, element: df.element }), last ? { dmg: 15, kb: [150, -880], launch: true, heavy: true, burn: 1.6, stun: 0.5 } : { dmg: 7, kb: [250, f.onGround ? -30 : -200], stun: 0.42, noCombo: n > 0 }));
        FX.ring(f.x + f.facing * 40, f.y - 70, { r0: 6, r1: 56, life: 0.16, color: df.elementRGB || C.glowRGB, w: 5 });
        Au().play('mxblip', 0.8, n * 4); Au().play(last ? 'fire' : 'swing', last ? 0.8 : 1);
        if (last) for (let i = 0; i < 9; i++) FX.flame(f.x + f.facing * U.rand(0, 40), f.y - U.rand(10, 110), 0.9, 0, 60);
      }
      if (u > 0.5) { if (f.mxHide) { f.mxHide = false; f.pup.snap(K.a4); clean(f.pup); f.mxSwap = 0.1; } f.pose(K.a4, 999); f.vx = U.damp(f.vx, 0, 10, dt); f.grav = 1; }
      const g = u > 0.46 ? cut(f, d.t0 + 0.47) : 0; if (g) return g === 2;
      return u > 0.66;
    },
    cancel(f) { f.mxHide = false; f.grav = 1; f.passThrough = false; },
  };
  // ---------------- SMASH CUT ----------------
  /** two bars of black, one from the sky, one from the floor, shutting on (x, y): e.k 0 open .. 1 shut */
  function drawBars(ctx, e) {
    const C = e.C, W = e.w, x = e.x - W / 2, seam = e.y, k = e.k, gap = (1 - k) * 330, a = e.a;
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a;
    // the mark on the floor before they come
    if (!e.shut) {
      const g = ctx.createLinearGradient(0, seam - gap, 0, seam + gap); g.addColorStop(0, 'rgba(14,14,18,0.5)'); g.addColorStop(0.5, 'rgba(14,14,18,0.05)'); g.addColorStop(1, 'rgba(14,14,18,0.4)'); ctx.fillStyle = g; ctx.fillRect(x, seam - gap, W, gap * 2);
      // crop marks, closing in on whoever's in the picture
      const q = 1 - U.clamp(e.t / 0.3, 0, 1), hw = W / 2 - 8 + 26 * q, hh = 74 + 30 * q;
      for (const [c, lw] of [[INK, 9], [C.glow, 4.5]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'square'; ctx.beginPath(); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.moveTo(e.x + sx * (hw - 26), seam + sy * hh); ctx.lineTo(e.x + sx * hw, seam + sy * hh); ctx.lineTo(e.x + sx * hw, seam + sy * (hh - 26)); } ctx.stroke(); }
    }
    const bar = (y0, y1, up) => {
      ctx.fillStyle = INK; ctx.fillRect(x - 5, y0, W + 10, y1 - y0); ctx.fillStyle = C.glow; ctx.fillRect(x - 2.5, y0, W + 5, y1 - y0);
      ctx.fillStyle = C.bar; ctx.fillRect(x + 1, y0 + (up ? 0 : 4), W - 2, y1 - y0 - 4);
      if (C.curtain) { ctx.fillStyle = C.curtain; for (let i = 0; i < 9; i++) ctx.fillRect(x + 6 + i * (W / 9), y0 + (up ? 0 : 6), W / 26, y1 - y0 - 8); }
      // half the ∞ on each: shut, they make the whole of it
      ctx.save(); ctx.beginPath(); ctx.rect(x, y0, W, y1 - y0); ctx.clip(); ctx.translate(e.x, up ? y1 : y0); ctx.strokeStyle = C.glow; ctx.lineWidth = 11; ctx.lineJoin = 'round'; infPath(ctx, W * 0.36, 0, TAU, 1.25); ctx.stroke(); ctx.restore();
    };
    bar(seam - gap - 900, seam - gap, true); bar(seam + gap, Math.max(seam + gap + 4, 70), false);
    ctx.restore();
  }
  AB.smash = {
    id: 'smash', name: 'Smash Cut', cd: 9, cutIn: true,
    desc: 'He brings his hands together, and two black bars slam shut on you, one from the sky and one from the floor, wherever you\'re standing. It crushes a guard and leaves you dazed. The shadow of them shows a moment before they come: move.',
    icon: ICONS.bars,
    ai: { range: [110, 600], w: 0.95, gb: true, cond: fresh('smash') },
    start(f, m) {
      const d = f.d, o = f.opp, fast = !!f.mxCut;
      if (fast && Math.abs(o.x - f.x) > 260) arrive(f, 170);
      f.vx *= 0.2; d.T = fast ? 0.2 : 0.42; d.lock = fast ? 0.16 : 0.3;
      const e = (d.e = m.addEnt(new Prop(drawBars, (e, dt) => {
        if (f.d !== d && !e.shut) { e.a -= dt * 8; if (e.a <= 0) e.dead = true; return; }
        if (e.shut) { e.sh = (e.sh || 0) + dt; if (e.sh > 0.16) { e.k = 1 - U.ease.out(U.clamp((e.sh - 0.16) / 0.3, 0, 1)); e.a = U.clamp(1 - (e.sh - 0.3) / 0.16, 0, 1); if (e.sh > 0.46) e.dead = true; } }
      })));
      e.C = pal(f); e.w = 210; e.k = 0; e.a = 0; e.x = U.clamp(o.x, f.x - 640, f.x + 640); e.y = Math.min(-46, o.y - 58);
      Au().play('charge', 0.5);
    },
    update(f, t, dt, m) {
      const d = f.d, o = f.opp, e = d.e;
      if (!f.onGround) { f.vy = Math.min(f.vy, 40); f.grav = 0.15; }
      f.vx = U.damp(f.vx, 0, 10, dt);
      if (t < d.T) {
        e.a = Math.min(1, t / 0.08);
        if (t < d.lock) { const vis = !(o.inv > 0.3); if (vis) { e.x = U.clamp(o.x + o.vx * 0.04, f.x - 640, f.x + 640); e.y = Math.min(-46, o.y - 58); } }
        e.k = Math.pow(U.clamp((t - d.T + 0.09) / 0.09, 0, 1), 2);
        f.pose(t < d.T - 0.05 ? K.openW : K.shut, 999);
        return false;
      }
      if (!d.done) {
        d.done = true; e.k = 1; e.shut = true;
        m.addHitbox(H('smash', { owner: f, x: e.x, y: e.y, hw: 92, hh: 104, life: 0.06, dmg: 24, kb: [40, o.y < -30 ? -430 : 0], stun: 0.5, daze: o.y < -30 ? 0 : 0.95, heavy: true, guardBreak: true, kbDir: f.facing }));
        m.cam.shake(15); m.hitstop = Math.max(m.hitstop, 0.05); mpuff(f, e.x, e.y, 26, 760);
        for (const s of [-1, 1]) for (let i = 0; i < 6; i++) FX.add({ type: 'line', x: e.x + s * 110, y: e.y + U.rand(-14, 14), vx: s * U.rand(300, 800), vy: U.rand(-120, 120), rot: 0, len: U.rand(20, 60), life: 0.22, size: 4, color: pal(f).glowRGB, add: false });
        FX.dust(e.x, 0, 12); Au().play('thunk', 1); Au().play('boom', 0.7); Au().play('clap', 0.8);
      }
      f.pose(K.shut, 999);
      const g = cut(f, d.T + 0.12); if (g) return g === 2;
      return t > d.T + 0.3;
    },
    cancel(f) { f.grav = 1; },
  };
  // ---------------- SPLICE ----------------
  AB.splice = {
    id: 'splice', name: 'Splice', cd: 8, cutIn: true,
    desc: 'He takes hold of the piece of world between you and cuts it out. The two ends meet, and you\'re standing right in front of him, still reeling. Reaches across half the stage and up into the air. A guard holds its end down.',
    icon: ICONS.splice,
    ai: { range: [170, 560], w: 1.15, cond: (f, o) => o.state !== 'down' && o.state !== 'getup' && fresh('splice')(f) },
    start(f, m) {
      f.vx *= 0.2; Au().play('mxblip', 1, 6); const d = f.d, C = pal(f);
      if (f.mxCut) { f.face(); f.st = 0.08; }
      m.addEnt(new Prop((ctx, e) => {
        if (!d.w || e.t > 0.9) return;
        // the piece being taken out: static, between two clean white edges, folding up
        const x0 = f.x + f.facing * 26, x1 = x0 + f.facing * d.w, top = Math.min(-250, d.top || 0), a = d.a === undefined ? 1 : d.a;
        const L = Math.min(x0, x1), w = Math.abs(x1 - x0);
        ctx.save(); ctx.globalAlpha = a;
        drawNoise(ctx, L, top, w, 24 - top, 0.85 * a, C.noise);
        ctx.fillStyle = C.bar; ctx.globalAlpha = a * 0.25; ctx.fillRect(L, top, w, 24 - top); ctx.globalAlpha = a;
        for (const x of [x0, x1]) { ctx.fillStyle = INK; ctx.fillRect(x - 6, top - 14, 12, 52 - top); ctx.fillStyle = C.glow; ctx.fillRect(x - 3, top - 14, 6, 52 - top); }
        ctx.restore();
      }, (e, dt) => { if (d.fold && !d.caught) { d.a = (d.a === undefined ? 1 : d.a) - dt * 6; if (d.a <= 0) e.dead = true; } if (f.d !== d || e.t > 0.9) e.dead = true; }));
    },
    update(f, t, dt, m) {
      const d = f.d, o = f.opp, R = 600;
      if (!f.onGround) { f.vy = Math.min(f.vy, 40); f.grav = 0.12; }
      f.vx = U.damp(f.vx, 0, 12, dt);
      if (t < 0.15) { f.pose(K.w1, 999); return false; }
      if (!d.hb) {
        // the box leans up towards wherever they are
        const dx = U.clamp((o.x - f.x) * f.facing, 60, R), up = U.clamp(o.y - f.y, -260, 60);
        d.w = R * 0.9; d.top = o.y - 130;
        d.hb = m.addHitbox(H('splice', { owner: f, x: f.x + f.facing * (R / 2 + 10), y: f.y - 66 + up, hw: R / 2, hh: 62, life: 0.05, dmg: 15, kb: [0, 0], kbDir: f.facing, stun: 0.75, once: true, onHit: (tg, res) => { if (res === 'hit' && tg.hp > 0) { d.caught = tg; d.x0 = tg.x; d.y0 = tg.y; d.w = Math.max(20, Math.abs(tg.x - f.x) - 40); d.at = f.st; } } }));
        d.reach = dx; Au().play('slice', 1); Au().play('mxcut', 0.9, 2);
      }
      if (t > 0.21 && !d.caught && !d.fold) { d.fold = t; }
      if (d.caught) {
        const tg = d.caught, k = U.clamp((t - d.at - 0.05) / 0.13, 0, 1), e = k * k * (3 - 2 * k), tx = U.clamp(f.x + f.facing * 74, 30, m.arena.width - 30);
        if (tg.hp <= 0) return true;
        if (!d.got) {
          if (tg.noStag) f.x = U.lerp(f.x, U.clamp(tg.x - f.facing * 74, 30, m.arena.width - 30), e);   // (they won't come, so he does)
          else { tg.x = U.lerp(d.x0, tx, e); tg.vx = 0; tg.y = U.lerp(d.y0, Math.min(d.y0, f.onGround ? 0 : f.y), e); if (!tg.onGround || tg.y < -2) { tg.vy = 0; } }
          if (tg.state === 'hurt') tg.st = 0; tg.pup.redraw = true;
          d.w = Math.max(4, Math.abs(tg.x - f.x) - 50);
          if (k >= 1) { d.got = t; d.w = 0; if (!tg.onGround && !tg.noStag) tg.vy = -330; m.cam.shake(9); mpuff(f, tx, tg.y - 60, 16, 480); FX.ring((f.x + tx) / 2, f.y - 64, { r0: 8, r1: 110, life: 0.22, color: pal(f).glowRGB, w: 8 }); Au().play('clap', 1); Au().play('thunk', 0.7); }
        }
        f.pose(d.got ? K.rip : K.grab, 999);
        if (d.got) { const g = cut(f, d.got + 0.05); if (g) return g === 2; return t > d.got + 0.16; }
        return false;
      }
      f.pose(K.grab, 999);
      return t > 0.42;
    },
    cancel(f) { f.grav = 1; if (f.d) { f.d.caught = null; f.d.w = 0; } },
  };
  // ---------------- FIGURE EIGHT ----------------
  AB.eight = {
    id: 'eight', name: 'Figure Eight', cd: 9, cutIn: true,
    desc: 'He takes off and flies his own sign, with you in the middle of it: through you, round, through you again, round, and once more on the way out, which knocks you up into the air. Picks a falling foe out of the sky.',
    icon: ICONS.inf,
    ai: { range: [40, 290], w: 1.05, cond: fresh('eight') },
    start(f, m) { f.vx = 0; Au().play('charge', 0.4); if (f.mxCut) { arrive(f, 130); f.st = 0.08; } },
    update(f, t, dt, m) {
      const d = f.d, o = f.opp, W = 150, V = 1.2, C = pal(f), DUR = 0.56;
      if (t < 0.1) { f.pose(K.crouch, 999); f.vy = Math.min(f.vy, 0); return false; }
      if (!d.go) {
        d.go = true; const D = (d.D = f.facing), reach = U.clamp((o.x - f.x) * D, 90, 300);
        d.cx = U.clamp(f.x + D * reach, W + 30, m.arena.width - W - 30); d.cy = U.clamp(o.y - 62, -520, -92); d.x0 = f.x; d.y0 = f.y - 58; d.n = 0;
        f.onGround = false; f.plat = null; f.passThrough = true; f.grav = 0; f.pup.trailOn = null;
        d.e = m.addEnt(new Prop((ctx, e) => {
          const a1 = PI + 3 * PI * (d.u || 0), a0 = Math.max(PI, a1 - 5.2), fade = e.out ? 1 - e.out / 0.25 : 1; if (a1 - a0 < 0.05 || fade <= 0) return;
          ctx.save(); ctx.translate(d.cx, d.cy); ctx.scale(D, 1); ctx.lineCap = ctx.lineJoin = 'round'; ctx.globalAlpha = fade;
          const N = 54, seg = (c, wd) => { ctx.strokeStyle = c; for (let i = 0; i < N; i++) { const b0 = a0 + (a1 - a0) * i / N, b1 = a0 + (a1 - a0) * (i + 1.15) / N; ctx.lineWidth = wd * (0.15 + 0.85 * (i + 1) / N); ctx.beginPath(); ctx.moveTo(LX(b0, W), LY(b0, W) * V); ctx.lineTo(LX(b1, W), LY(b1, W) * V); ctx.stroke(); } };
          seg(INK, 24); seg(C.glow, 17);
          ctx.restore();
        }, (e, dt) => { if (f.d !== d || d.over) { e.out = (e.out || 0) + dt; if (e.out > 0.25) e.dead = true; } }, 'back'));
        Au().play('whoosh', 1); Au().play('dash', 0.8);
      }
      const u = (d.u = U.clamp((t - 0.17) / DUR, 0, 1)), a = PI + 3 * PI * u, lx = d.cx + d.D * LX(a, W), ly = d.cy + LY(a, W) * V, ox = f.x, oy = f.y;
      if (t < 0.17) { const k = U.ease.out((t - 0.1) / 0.07); f.x = U.lerp(d.x0, lx, k); f.y = Math.min(0, U.lerp(d.y0, ly, k) + 58); } else { f.x = lx; f.y = Math.min(0, ly + 58); }
      f.vx = f.vy = 0;
      const mx = f.x - ox, my = f.y - oy;
      if (Math.abs(mx) > 0.5) f.facing = U.sign(mx);
      if (u < 1) {
        const q = f._tmp2; SL.copyPose(q, K.fly); q[10] = 0.8 * U.clamp(Math.atan2(my, Math.abs(mx) + 0.01), -1.3, 1.3); f.pose(q, 999); f.pup.redraw = true;
        // three times through the middle
        if (d.n < 3 && u >= [1, 3, 5][d.n] / 6) {
          const last = ++d.n === 3;
          f.hitbox(Object.assign(H('eight', { ox: 0, oy: -60, hw: 62, hh: 62, life: 0.05, kbDir: d.D }), last ? { dmg: 19, kb: [60, -800], launch: true, heavy: true, stun: 0.5 } : { dmg: 9, kb: [0, -170], launch: false, stun: 0.5, noCombo: d.n > 1, onHit: (tg, r) => { if (r === 'hit') d.caught = tg; } }));
          Au().play('slash', 0.8); FX.ring(d.cx, d.cy, { r0: 8, r1: 80, life: 0.18, color: C.glowRGB, w: 6 });
        }
        // whoever he's caught is held where the lines cross
        const c = d.caught; if (c && d.n < 3 && c.hp > 0 && (c.state === 'hurt' || c.state === 'launched')) { c.x = U.damp(c.x, d.cx, 14, dt); c.vx = 0; if (c.state === 'launched') { c.vy = 0; c.y = U.damp(c.y, d.cy + 62, 12, dt); } else c.st = Math.min(c.st, 0.1); }
        return false;
      }
      if (!d.over) { d.over = t; f.passThrough = false; f.face(); f.vy = -200; f.vx = 0; f.grav = 0.55; f.jumps = Math.max(1, f.jumps); }
      f.pose(K.spread, 999);
      const g = cut(f, d.over + 0.03); if (g) return g === 2;
      return t > d.over + 0.14;
    },
    cancel(f) { f.passThrough = false; f.grav = 1; if (f.d) f.d.over = f.d.over || 1; },
  };
  // ---------------- MIRROR (the boss only) ----------------
  AB.mirror = {
    id: 'mirror', name: 'Mirror', cd: 18,
    desc: 'He looks at you for a moment too long, a ring of static knocks you back, and he becomes you: your fighter, your moves.',
    icon: ICONS.mirror,
    ai: { range: [0, 900], w: 0.3 },
    start(f) { f.vx = 0; Au().play('charge', 0.6); },
    update(f, t, dt, m) {
      f.pose(t < 0.4 ? K.snap : K.spread, 14);
      if (t < 0.4) {
        // your own outline, tried on over his
        if (Math.random() < dt * 40) { const a = Math.random() * TAU, r = U.rand(70, 130); FX.add({ type: 'pixel', x: f.x + Math.cos(a) * r, y: f.y - 60 + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, life: 0.3, size: 6, fill: U.pick(MXC0.pix), add: false }); }
        if (t > 0.2) f.mxLook = Math.floor(t * 22) % 2 ? f.opp.def : null;
        return false;
      }
      if (!f.d.done) {
        f.d.done = true; f.mxLook = null;
        m.addHitbox({ owner: f, x: f.x, y: f.y - 60, hw: 130, hh: 100, life: 0.08, dmg: 12, kb: [460, -220], stun: 0.4, clash: false, element: 'mix' });
        FX.ring(f.x, f.y - 60, { r0: 20, r1: 180, life: 0.3, color: '255,255,255', w: 10 });
        f.mxForce = f.opp.def;
      }
      return t > 0.5;
    },
    cancel(f) { f.mxLook = null; },
  };

  // =====================================================================
  // ultimate: a montage
  // =====================================================================
  // six panels round the one with the foe in it: [x0, x1 along the top, x0, x1 along the bottom, y0, y1]
  const PANELS = [
    [-20, 405, -20, 345, -10, 250], [421, 835, 361, 895, -10, 250], [851, 1300, 911, 1300, -10, 250],
    [-20, 345, -20, 405, 470, 730], [361, 895, 421, 835, 470, 730], [911, 1300, 851, 1300, 470, 730],
  ];
  const ORDER = [0, 5, 2, 3, 1, 4];
  const poly = (ctx, q) => { ctx.beginPath(); ctx.moveTo(q[0], q[4]); ctx.lineTo(q[1], q[4]); ctx.lineTo(q[3], q[5]); ctx.lineTo(q[2], q[5]); ctx.closePath(); };
  const HITS = [0.55, 0.77, 0.97, 1.15, 1.31, 1.45], ALLHIM = 1.72, OPEN = 2.12, RUN = 2.42;
  /** a colour let down with white, so a body in that colour stands out against it */
  function pale(c) { const m = /^#([0-9a-f]{6})$/i.exec(c); if (!m) return '#d8d4cc'; return 'rgb(' + [0, 2, 4].map((i) => { const v = parseInt(m[1].slice(i, i + 2), 16); return Math.round(v + (236 - v) * 0.56); }).join(',') + ')'; }
  /** one panel of the montage: a big body striking out of a flat colour */
  function panel(ctx, q, G, t, C) {
    const u = G.u, e = U.ease.outBack ? U.ease.outBack(U.clamp(u / 0.14, 0, 1)) : 1, cx = (q[0] + q[1] + q[2] + q[3]) / 4, cy = (q[4] + q[5]) / 2, up = cy < 360 ? -1 : 1;
    ctx.save();
    ctx.translate(0, up * (1 - e) * 320 + (G.out || 0) * up * 420);
    ctx.save(); poly(ctx, q); ctx.clip();
    ctx.fillStyle = G.bg; ctx.fillRect(q[0] - 80, q[4] - 40, 700, 380);
    // speed lines, all running to where the foe is
    ctx.strokeStyle = G.line; ctx.lineCap = 'round';
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + 0.2, r0 = 120 + ((i * 53 + t * 900) % 190), x = Math.cos(a), y = Math.sin(a) * 0.6; ctx.globalAlpha = 0.5; ctx.lineWidth = 3 + i % 4 * 2; ctx.beginPath(); ctx.moveTo(cx + x * r0, cy + y * r0); ctx.lineTo(cx + x * (r0 + 130), cy + y * (r0 + 130)); ctx.stroke(); }
    ctx.globalAlpha = 1;
    const p = G.p, lean = (1 - Math.exp(-u * 9)) * 46 * p.facing;
    p.place(cx - p.facing * 70 + lean, cy + (up < 0 ? 196 : 158), p.facing, true); p.solve(0);
    SL.drawSil(ctx, p.J, INK, (p.def.style.width || 6) + 9, 1, false); SL.drawSil(ctx, p.J, '#ffffff', (p.def.style.width || 6) + 6, 1, false);
    p.draw(ctx);
    if (u < 0.09) { ctx.globalAlpha = 0.7 * (1 - u / 0.09); ctx.fillStyle = '#fff'; ctx.fillRect(q[0] - 80, q[4] - 40, 700, 380); ctx.globalAlpha = 1; }
    if (G.fuzz > 0) drawNoise(ctx, q[0] - 60, q[4], 600, 270, G.fuzz, C.noise);
    ctx.restore();
    ctx.lineJoin = 'miter'; poly(ctx, q); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = C.glow; ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
  }
  function drawMontage(ctx, c, m) {
    const d = c.d, C = pal(c.f), t = c.t; if (!d.on) return;
    ctx.save(); m.cam.screen(ctx);
    const k = d.out || 0;
    ctx.globalAlpha = 1 - k; ctx.fillStyle = C.bar; ctx.fillRect(0, 0, 1280, 720); drawNoise(ctx, 0, 0, 1280, 720, 0.16 * (1 - k), C.noise); ctx.globalAlpha = 1;
    // the foe, in the middle of all of it
    const V = d.vic, e = U.ease.out(U.clamp((t - 0.4) / 0.12, 0, 1)), h = 98 * e * (1 - k);
    if (h > 2) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(-20, 360 - h - 8); ctx.lineTo(1300, 360 - h + 8); ctx.lineTo(1300, 360 + h - 8); ctx.lineTo(-20, 360 + h + 8); ctx.closePath(); ctx.save(); ctx.clip();
      ctx.fillStyle = C.paper; ctx.fillRect(0, 230, 1280, 260); drawNoise(ctx, 0, 230, 1280, 260, 0.12, C.noise);
      ctx.strokeStyle = 'rgba(28,27,31,0.3)'; for (let i = 0; i < 16; i++) { const y = 262 + i * 13, x = ((i * 397 + t * 2600) % 1700) - 260; ctx.lineWidth = 2 + i % 3 * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 240, y); ctx.stroke(); }
      const sh = V.sh || 0; V.p.place(640 + U.rand(-14, 14) * sh, 478 + U.rand(-8, 8) * sh, V.p.facing, true); V.p.solve(0); V.p.draw(ctx);
      ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = C.glow; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
    }
    for (const G of d.G) if (G.u >= 0) { G.out = k; panel(ctx, PANELS[G.i], G, t, C); }
    ctx.restore();
  }
  const ultimate = {
    name: 'All of Us',
    kanji: '皆',
    desc: 'He snaps his fingers and the picture cuts to a montage: six panels, six fighters, each one\'s best blow, all of them landing on you. Then every face in every panel is his. The screen opens, his sign is drawn round you as big as the sky, and he goes through the middle of it.',
    icon: ICONS.inf,
    start(c, m) {
      const f = c.f, o = c.o, D = U.sign(o.x - f.x) || f.facing, C = pal(f);
      o.setState('ultVictim', true); o.vx = o.vy = 0;
      const L = U.shuffle(lookPool().filter((x) => x !== f.def && x.combo && x.combo.length && !(x.style && x.style.bodyless))).slice(0, 6);
      while (L.length && L.length < 6) L.push(L[L.length % 5]);
      const d = (c.d = { D, lvl: 0, n: 0, big: 0, G: [] });
      L.forEach((def, i) => { const at = ORDER[i], fc = at % 3 === 2 ? -1 : at % 3 === 0 ? 1 : i % 2 ? 1 : -1, S = strikeOf(def, i % 2 ? -1 : 1), p = new SL.Puppet(def, 1.9); p.snap(S.wind); p.place(0, 0, fc, true); SL.Puppet.prototype.update.call(p, 0); d.G.push({ i: at, p, S, def, u: -1, bg: pale(def.colors.main), line: '#ffffff', fuzz: 0 }); });
      const vp = new SL.Puppet(o.def, 1.75); vp.snap(PO.hurt); vp.place(640, 470, o.facing, true); SL.Puppet.prototype.update.call(vp, 0); d.vic = { p: vp, sh: 0 };
      m.addEnt(new Static(m, 99, 0, () => (m.cine === c ? d.lvl : -1), C.noise));
      m.addEnt(new Prop((ctx) => {
        if (d.big <= 0.01) return; const cc = { x: o.x, y: -190 }, a = d.bigA === undefined ? 1 : d.bigA;
        ctx.save(); ctx.translate(cc.x, cc.y); ctx.scale(D, 1); ctx.globalAlpha = a; ctx.lineCap = ctx.lineJoin = 'round';
        const w = 300, a1 = PI + TAU * d.big; for (const [col, lw] of [[INK, 42], [C.glow, 32], [C.bar, 12]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; infPath(ctx, w, PI, a1, 1.2); ctx.stroke(); }
        ctx.restore();
      }, (p) => { if (m.cine !== c) p.dead = true; }, 'back'));
      m.addEnt(new Prop((ctx) => drawMontage(ctx, c, m), (p) => { if (m.cine !== c) p.dead = true; }));
      m.gradeT.dark = 0.45; Au().play('mxstatic', 0.8);
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, D = d.D, C = pal(f), at = (x) => t - dt < x && t >= x;
      if (t < 0.4) {
        d.lvl = t * 0.5; f.pose(t < 0.22 ? K.w1 : K.snap, 999); o.pup.set(PO.hurt, 10);
        if (at(0.24)) { Au().play('snap', 1.2); FX.ring(f.pup.J.hF.x, f.pup.J.hF.y, { r0: 4, r1: 70, life: 0.2, color: C.glowRGB, w: 6 }); }
        m.focus = { x: (f.x + o.x) / 2, y: -110, z: 1.25, k: 6 }; return false;
      }
      if (!d.on) { d.on = true; Au().play('mxcut', 1.2, 1); }
      const V = d.vic; V.sh = Math.max(0, V.sh - dt * 5); V.p.update(dt);
      for (const G of d.G) if (G.u >= 0) { G.u += dt; G.p.update(dt); G.fuzz = Math.max(0, G.fuzz - dt * 5); }
      if (t < OPEN) {
        if (d.n < 6 && t >= HITS[d.n]) {
          const G = d.G[d.n], n = d.n++;
          if (G) { G.u = 0; G.p.set(G.S.hit, 40); }
          V.sh = 1; V.p.facing = n % 2 ? -1 : 1; V.p.set(n % 2 ? PO.hurt : PO.hurt2, 60); V.p.flash = 0.05;
          m.ultHit(c, 15, { stop: 0.03, shake: 7, sfx: n % 2 ? 'punch' : 'heavy' }); Au().play('thunk', 0.8); Au().play('mxblip', 0.9, n * 4);
        }
        // and then it was him all along
        if (at(ALLHIM)) {
          Au().play('mxstatic', 1.1); Au().play('charge', 1);
          for (const G of d.G) { const p = new SL.Puppet(f.def, 1.9); p.snap(G.i % 2 ? K.a1 : K.hook); p.place(0, 0, G.p.facing, true); SL.Puppet.prototype.update.call(p, 0); G.p = p; G.bg = C.paper; G.line = C.bar; G.fuzz = 1; G.u = 0.14; }
          V.p.set(PO.launched, 20);
        }
        f.x = U.clamp(o.x - D * 330, 60, m.arena.width - 60); f.y = 0; f.facing = D; f.pose(K.crouch, 20); o.y = U.damp(o.y, -130, 9, dt); o.pup.set(PO.launched, 14);
        m.focus = { x: o.x, y: -190, z: 0.92, k: 12 }; d.lvl = 0.12; m.gradeT.dark = 0.5; return false;
      }
      // the screen opens, and the sign is drawn round them
      d.out = U.ease.inOut(U.clamp((t - OPEN) / 0.22, 0, 1)); if (d.out >= 1) d.on = false;
      m.focus = { x: o.x, y: -190, z: 0.92, k: 5 };
      if (t < RUN) { if (at(OPEN)) Au().play('whoosh', 1); d.big = U.ease.inOut(U.clamp((t - OPEN) / 0.28, 0, 1)); o.y = U.damp(o.y, -130, 9, dt); o.pup.set(PO.launched, 14); f.pose(K.crouch, 999); return false; }
      if (!d.go) {
        d.go = t; const cc = o.center(), x0 = f.x, x1 = U.clamp(o.x + D * 300, 60, m.arena.width - 60);
        for (let i = 1; i < 5; i++) { const e = new Still(f, 0.3 + i * 0.05); const dx = (x1 - x0) * i / 5, dy = -Math.sin(i / 5 * PI) * 140; for (const n of SL.JN) { e.J[n].x += dx; e.J[n].y += dy; } m.addEnt(e); }
        f.x = x1; f.y = 0; f.pup.snap(K.shut); clean(f.pup);
        mpuff(f, cc.x, cc.y, 46, 1100); FX.ring(cc.x, cc.y, { r0: 20, r1: 360, life: 0.5, color: C.glowRGB, w: 18 });
        m.flash(C.glowRGB, 0.7); m.impact(cc.x, cc.y, 0.12); m.gradeT.dark = 0; d.lvl = 0;
        Au().play('boom', 1.2); Au().play('slash', 1.2); m.ultFinish(c, 120, D * 900, -760);
      }
      d.bigA = U.clamp(1 - (t - d.go) / 0.5, 0, 1);
      f.pose(t - d.go < 0.45 ? K.a3 : K.idle, 20);
      return t > d.go + 0.9;
    },
  };

  // =====================================================================
  // the string, and the air
  // =====================================================================
  const shed = (f, j) => { const J = f.pup.J; mpuff(f, J[j].x, J[j].y, 4, 200); };
  const E = U.ease.out;
  const combo = [
    // a backhand that goes off like a whip
    { dur: 0.25, cancel: 0.11, lunge: 170, keys: [[0, K.w1], [0.035, K.w1], [0.06, K.a1, E], [0.17, K.a1], [0.25, K.idle]], hits: [{ t: 0.055, life: 0.05, ox: 58, oy: -80, hw: 46, hh: 32, dmg: 12, kb: [130, -20], stun: 0.33, mxKey: 'combo' }], trail: 'handF', trailT: [0.03, 0.11], fx(f) { if (f.at(0.06)) shed(f, 'hF'); } },
    // laid right back, a boot straight out
    { dur: 0.29, cancel: 0.13, lunge: 190, keys: [[0, K.a1], [0.07, K.a2, E], [0.2, K.a2], [0.29, K.idle]], hits: [{ t: 0.065, life: 0.05, ox: 62, oy: -72, hw: 50, hh: 34, dmg: 15, kb: [150, -30], stun: 0.36, mxKey: 'combo' }], trail: 'footF', trailT: [0.03, 0.13], fx(f) { if (f.at(0.07)) shed(f, 'fF'); } },
    // the missing frame: he's on the other side of them, both hands coming down
    {
      dur: 0.36, cancel: 0.18, lunge: 60, keys: [[0, K.w3], [0.09, K.w3], [0.12, K.a3, E], [0.26, K.a3], [0.36, K.idle]], hits: [{ t: 0.115, life: 0.06, ox: 52, oy: -62, hw: 54, hh: 52, dmg: 18, kb: [150, -50], stun: 0.44, mxKey: 'combo' }], trail: 'hands', trailT: [0.08, 0.17],
      fx(f) {
        const o = f.opp, m = f.m;
        if (f.at(0.05) && Math.abs(o.x - f.x) < 150 && Math.abs(o.y - f.y) < 60 && !(o.inv > 0) && o.hp > 0 && !m.boss) {
          const D = U.sign(o.x - f.x) || f.facing, x = o.x + D * 62;
          if (x > 40 && x < m.arena.width - 40 && (!f.plat || (x > f.plat.x && x < f.plat.x + f.plat.w))) { m.addEnt(new Still(f, 0.3)); f.x = x; f.facing = -D; f.vx = 0; clean(f.pup); f.mxSwap = 0.08; Au().play('mxcut', 0.6, 3); }
        }
        if (f.at(0.12)) { shed(f, 'hF'); shed(f, 'hB'); }
      },
    },
    // over on to his hands, and a heel straight up through their chin
    {
      dur: 0.56, cancel: 0.34, lunge: 90, keys: [[0, K.w4], [0.1, K.w4], [0.13, K.a4, E], [0.36, K.a4], [0.56, K.idle]], hits: [{ t: 0.13, life: 0.08, ox: 46, oy: -98, hw: 54, hh: 66, dmg: 22, kb: [230, -880], launch: true, heavy: true, mxKey: 'combo' }], trail: 'footF', trailT: [0.09, 0.24],
      fx(f) { if (f.at(0.13)) { shed(f, 'fF'); f.m.cam.shake(6); Au().play('mxstatic', 0.35); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.26, grav: 0.5,
    keys: [[0, K.b0], [0.06, K.b0], [0.12, K.b1, U.ease.linear || ((x) => x)], [0.17, K.b2, E], [0.42, K.b2]],
    hits: [{ t: 0.11, life: 0.12, ox: 38, oy: -46, hw: 58, hh: 60, dmg: 17, kb: [170, 560], stun: 0.42, heavy: true, mxKey: 'air' }],
    fx(f, t) { f.pup.trailOn = t > 0.08 && t < 0.24 ? 'footF' : null; if (f.at(0.13)) shed(f, 'fF'); },
  };

  // =====================================================================
  // kill and finale: off the reel
  // =====================================================================
  const kat = (k, t) => k.pt < t && k.t >= t;
  const span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1);
  function kfall(f, dt, m) {
    if (f.y < 0 || f.vy < 0) {
      f.vy += 2600 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx = U.damp(f.vx, 0, 1.5, dt);
      if (f.y >= 0) { f.y = 0; f.vy = 0; FX.dust(f.x, 0, 5); }
    } else { f.vx = U.damp(f.vx, 0, 8, dt); f.x += f.vx * dt; }
    f.x = U.clamp(f.x, 60, m.arena.width - 60);
    f.onGround = f.y >= 0;
  }
  const FW = 78, FH = 92;
  /** the foe's own run and tumble as six drawings, to put on film */
  function flipbook(def, run) {
    const p = new SL.Puppet(def, 1), L = [], q = new Array(SL.NP).fill(0);
    for (let i = 0; i < 6; i++) {
      if (run) SL.runPose(q, i / 6 * TAU, 1); else SL.copyPose(q, [PO.hurt, PO.hurt2, PO.launched, PO.hurt2, PO.fall, PO.hurt][i]);
      p.snap(q); p.place(0, 0, 1, true); p.resetRoot = true; SL.Puppet.prototype.update.call(p, 0); L.push(snapAll(p.J));
    }
    return { p, L };
  }
  /** one frame of film, centred on (0, 0), the foe in it. cut: 0 whole, -1 / 1 only the left / right half */
  function frame(ctx, B, i, C, cutAt) {
    const w = FW, h = FH;
    ctx.save();
    if (cutAt) { ctx.beginPath(); ctx.moveTo(0, -h); for (let j = 0; j <= 8; j++) ctx.lineTo((j % 2 ? 6 : -6) * 1, -h / 2 - 14 + (h + 28) * j / 8); ctx.lineTo(cutAt * w, h); ctx.lineTo(cutAt * w, -h); ctx.closePath(); ctx.clip(); }
    ctx.fillStyle = C.bar; ctx.fillRect(-w / 2 - 0.5, -h / 2 - 13, w + 1, h + 26);
    ctx.fillStyle = C.glow; for (let j = 0; j < 4; j++) for (const s of [-1, 1]) ctx.fillRect(-w / 2 + 6 + j * w / 4, s * (h / 2 + 6.5) - 3.5, 9, 7);
    ctx.fillStyle = C.paper; ctx.fillRect(-w / 2 + 3, -h / 2, w - 6, h);
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 3, -h / 2, w - 6, h); ctx.clip(); ctx.translate(0, h / 2 - 5); ctx.scale(0.64, 0.64);
    ctx.fillStyle = 'rgba(28,27,31,0.18)'; ctx.fillRect(-70, 0, 140, 4);
    B.p.J = B.L[((i % 6) + 6) % 6]; B.p.draw(ctx); ctx.restore();
    ctx.restore();
  }
  // how far round the ∞ each angle is, so the frames sit edge to edge all the way
  const RV = 1.3, ARC = [0];
  for (let i = 1; i <= 240; i++) { const a = i / 240 * TAU, b = (i - 1) / 240 * TAU; ARC.push(ARC[i - 1] + Math.hypot(LX(a, 1) - LX(b, 1), (LY(a, 1) - LY(b, 1)) * RV)); }
  function along(u) { const L = u * ARC[240]; let lo = 0, hi = 240; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ARC[m] < L) lo = m; else hi = m; } return (lo + (L - ARC[lo]) / (ARC[hi] - ARC[lo] || 1)) / 240 * TAU; }
  function drawReel(ctx, k) {
    const d = k.d, C = pal(k.f), B = d.B, t = k.t; if (!B) return;
    ctx.save();
    if (!d.epic) {
      // the strip between his hands, running; then torn down the middle
      const N = 5, open = U.ease.outBack ? U.ease.outBack(d.open) : d.open;
      if (!d.torn) { ctx.translate(d.x, d.y); ctx.scale(open, 1); const run = (t * 5) % 1; ctx.beginPath(); ctx.rect(-N * FW / 2, -90, N * FW, 180); ctx.clip(); for (let i = -1; i <= N; i++) { ctx.save(); ctx.translate((i - N / 2 + 0.5 - run) * FW, Math.sin(t * 9 + i) * 3); frame(ctx, B, i + Math.floor(t * 5), C); ctx.restore(); } } else for (const s of d.bits) { ctx.save(); ctx.globalAlpha = U.clamp(s.life * 2, 0, 1); ctx.translate(s.x, s.y); ctx.rotate(s.r); frame(ctx, B, s.i, C, s.cut); ctx.restore(); }
    } else if (d.w > 2) {
      // the whole reel bent round into his sign, with them running in it for ever
      const N = 30, sc = 0.66 * d.w / 300; ctx.translate(d.x, d.y); ctx.rotate(d.rot || 0); ctx.globalAlpha = d.a;
      const F = []; for (let i = 0; i < N; i++) F.push([along((i / N + d.run) % 1), i]);
      F.sort((p, q) => Math.sin(p[0]) - Math.sin(q[0]));
      for (const [a, i] of F) { const x = LX(a, d.w), y = LY(a, d.w) * RV, x2 = LX(a + 0.02, d.w), y2 = LY(a + 0.02, d.w) * RV; ctx.save(); ctx.translate(x, y); let r = Math.atan2(y2 - y, x2 - x); if (Math.cos(r) < 0) r += PI; ctx.rotate(r); ctx.scale(sc, sc); frame(ctx, B, i + Math.floor(t * 11), C); ctx.restore(); }
    }
    ctx.restore();
  }
  /** torn pieces of film coming down */
  function fall(L, t, dt) {
    for (const s of L) { s.vy += 620 * dt; s.vx *= 1 - 1.4 * dt; s.x += s.vx * dt + (s.down ? 0 : Math.sin(t * 6 + s.i) * 1.1); s.y += Math.min(s.vy, 190) * dt; s.r += s.vr * dt; if (s.y > -22) { s.y = -22; s.down = true; s.r = U.damp(s.r, Math.round(s.r / PI) * PI + PI / 2, 9, dt); s.vr = 0; s.vx *= 0.8; } }
  }
  const kill = {
    update(k, dt, m) {
      const f = k.f, o = k.o, d = k.d, t = k.t, C = pal(f), D = U.sign(o.x - f.x) || f.facing;
      if (kat(k, 0.01)) { f.mxHide = false; d.lvl = 0; m.addEnt(new Static(m, 99, 0, () => (m.kill === k ? d.lvl : -1), C.noise)); m.addEnt(new Prop((ctx) => drawReel(ctx, k), (e, dt2) => { if (m.kill !== k) e.dead = true; else if (d.bits) fall(d.bits, e.t, dt2); })); m.gradeT.dark = 0.3; }
      if (!d.torn) { f.facing = D; o.facing = -D; } kfall(f, dt, m);
      if (t < 0.5) {
        // he holds a hand out, and the picture of them starts to slip
        f.pose(K.reach, 999); kfall(o, dt, m); o.pup.set(Math.floor(t * 14) % 2 ? PO.hurt : PO.hurt2, 30); d.lvl = t * 0.6; o.kv.slices = 2 + t * 26; o.kv.shake = 1; o.kv.sil = C.glow; o.kv.silA = t * 0.7;
        m.focus = { x: (f.x + o.x) / 2, y: -105, z: 1.35, k: 6 }; return false;
      }
      if (kat(k, 0.5)) { d.B = flipbook(o.pup.def); o.kv.hide = true; const c = o.center(); d.x = U.clamp(c.x, 260, m.arena.width - 260); d.y = -150; d.open = 0; mpuff(f, c.x, c.y, 26, 700); Au().play('mxstatic', 1); Au().play('mxcut', 1, 2); m.flash(C.glowRGB, 0.4); f.x = d.x; f.vx = 0; }
      if (t < 1.75) {
        // off the stage and on to a strip of film, stretched between his hands
        d.open = span(k, 0.5, 0.68); d.lvl = 0.14; f.x = U.damp(f.x, d.x, 20, dt); f.pose(t < 1.45 ? K.conduct : K.spread, 999); d.y = U.damp(d.y, t < 1.45 ? -205 : -150, 8, dt);
        if (Math.floor(t * 10) !== Math.floor((t - dt) * 10)) Au().play('tick', 0.5);
        m.focus = { x: d.x, y: -140, z: 1.3 + 0.12 * span(k, 1.3, 1.75), k: 5 }; return false;
      }
      if (kat(k, 1.75)) {
        d.torn = true; d.bits = [];
        for (let i = 0; i < 5; i++) { const x = d.x + (i - 2) * FW, s = i < 2 ? -1 : i > 2 ? 1 : 0; for (const c of i === 2 ? [-1, 1] : [0]) d.bits.push({ x, y: d.y, i, cut: c, vx: (s || c) * U.rand(160, 460), vy: U.rand(-420, -160), r: 0, vr: (s || c) * U.rand(1, 5), life: 2 }); }
        m.cam.shake(20); m.impact(d.x, d.y, 0.1); mpuff(f, d.x, d.y, 34, 800); Au().play('crunch', 1); Au().play('shatter', 1); Au().play('mxstatic', 0.9); m.gradeT.dark = 0;
      }
      d.lvl = Math.max(0, d.lvl - dt); f.pose(t < 2.3 ? K.rip : K.victory, 999);
      m.focus = { x: d.x, y: -125, z: 1.12, k: 3 };
      return t >= 3.3;
    },
  };
  const finale = {
    update(k, dt, m) {
      const f = k.f, o = k.o, d = k.d, t = k.t, C = pal(f), D = U.sign(o.x - f.x) || f.facing;
      if (kat(k, 0.01)) { f.mxHide = false; d.epic = true; d.lvl = 0; d.w = 0; d.a = 1; d.run = 0; m.addEnt(new Static(m, 99, 0, () => (m.kill === k ? d.lvl : -1), C.noise)); m.addEnt(new Prop((ctx) => drawReel(ctx, k), (e) => { if (m.kill !== k) e.dead = true; })); m.gradeT.dark = 0.5; }
      kfall(f, dt, m);
      if (t < 0.9) {
        // he takes hold of them by the picture, and pulls: everyone he's been takes a turn at it
        f.facing = D; f.pose(t < 0.5 ? K.reach : K.grab, 999); if (t > 0.45) { const s = (t - 0.45) / 0.45; o.vx = 0; o.y = -60 * s; o.onGround = false; o.pup.set(PO.launched, 16); o.kv.slices = 4 + s * 24; o.kv.sil = C.glow; o.kv.silA = s * 0.8; o.kv.shake = 1; } else { kfall(o, dt, m); o.pup.set(PO.hurt, 14); }
        d.lvl = t * 0.35; m.focus = { x: (f.x + o.x) / 2, y: -115, z: 1.4, k: 5 }; return false;
      }
      if (kat(k, 0.9)) { const c = o.center(); d.B = flipbook(o.pup.def, true); o.kv.hide = true; d.x = U.clamp(c.x, 380, m.arena.width - 380); d.y = -150; mpuff(f, c.x, c.y, 34, 900); m.flash(C.glowRGB, 0.4); m.cam.shake(12); Au().play('mxstatic', 1.2); Au().play('mxcut', 1.2, 1); }
      const tx = d.x - 0, hy = -290;
      if (t < 4.0) {
        // the film runs out of his hands, up over his head, and closes on itself: ∞. He conducts it, faster and faster
        const g = U.ease.out(span(k, 0.9, 1.7)), go = span(k, 1.4, 3.7); d.w = 300 * g; d.y = U.lerp(-150, hy, g); d.run += dt * (0.1 + 0.75 * go * go); d.rot = Math.sin(t * 1.6) * 0.05; d.lvl = 0.12 + 0.12 * go;
        f.x = U.damp(f.x, tx, 9, dt); f.facing = Math.floor(t * 1.4) % 2 ? 1 : -1; f.pose(Math.floor(t * (3 + 5 * go)) % 2 ? K.conduct : K.spread, 999);
        if (Math.floor(d.run * 16) !== Math.floor((d.run - dt * 0.5) * 16)) Au().play('tick', 0.4 + 0.4 * go);
        m.focus = { x: d.x, y: -225, z: 0.94, k: 3 }; return false;
      }
      if (t < 4.55) {
        // and then he takes it back: it folds down into the sign on his own face
        const s = span(k, 4.0, 4.5), e = s * s * s, J = f.pup.J; if (kat(k, 4.0)) Au().play('charge', 1); d.w = U.lerp(300, 9, e); d.y = U.lerp(hy, J.head.y, e); d.x = U.lerp(d.x, J.head.x, e); d.run += dt * 1.5; d.rot = e * TAU; f.pose(K.look || PO.look, 999);
        m.focus = { x: f.x, y: -130, z: 1.0 + 0.6 * e, k: 7 }; return false;
      }
      if (kat(k, 4.55)) { d.w = 0; const J = f.pup.J; FX.ring(J.head.x, J.head.y, { r0: 8, r1: 220, life: 0.4, color: C.glowRGB, w: 12 }); mpuff(f, J.head.x, J.head.y, 30, 700); m.flash(C.glowRGB, 0.5); m.cam.shake(14); Au().play('boom', 1); Au().play('chime', 0.8); m.gradeT.dark = 0; }
      d.lvl = Math.max(0, d.lvl - dt * 0.8);
      // for a moment he's them. Then he isn't
      f.mxLook = t > 4.95 && t < 5.35 ? o.def : null; if (kat(k, 4.95) || kat(k, 5.35)) { f.mxSwap = 0.12; Au().play('mxblip', 1, 8); }
      f.pose(t < 4.95 ? K.hang : t < 5.35 ? K.shrug : K.portrait, 999);
      m.focus = { x: f.x, y: -100, z: 1.6, k: 4 };
      return t >= 5.8;
    },
  };

  // =====================================================================
  // everything drawn round him
  // =====================================================================
  const PROTO_DRAW = SL.Fighter.prototype.draw;
  /** draw f with def's body on f's skeleton */
  function drawAs(ctx, f, def) {
    const real = f.pup, lp = lookPup(def);
    lp.J = real.J; lp.t = real.t; lp.alpha = real.alpha; lp.flash = real.flash; lp.glow = real.glow; lp.eyeGlow = real.eyeGlow;
    lp.x = real.x; lp.y = real.y; lp.facing = real.facing; lp.trailOn = null;
    f.pup = lp;
    try { PROTO_DRAW.call(f, ctx); } finally { f.pup = real; }
  }
  /** the light round him: an ink haze, then a flickering rim */
  function aura(ctx, f, t) {
    const J = f.pup.J, C = pal(f), w = (f.def.style && f.def.style.width) || 6, M = f.mxMix, n = M ? M.keys.length : 0;
    const flick = 0.7 + 0.3 * Math.sin(t * 23) * Math.sin(t * 7.3);
    SL.drawSil(ctx, J, C.haze, w + 18, 0.1, false);
    if (M && M.inf > 0) {
      const col = INFCOL[Math.floor(t * 9) % INFCOL.length];
      SL.drawSil(ctx, J, col, w + 26, 0.25 * flick, false); SL.drawSil(ctx, J, C.glow, w + 12, 0.75 * flick, false);
      return;
    }
    SL.drawSil(ctx, J, C.glow, w + 20, (0.12 + 0.02 * n) * flick, false);
    SL.drawSil(ctx, J, C.glow, w + 9, (0.5 + 0.05 * n) * flick, false);
  }
  const INFCOL = ['#ffe25a', '#b8c4d4', '#8fd0ff', '#d9a066', '#ff8a3a'];
  /** the ∞ over his head is the chain: it fills with every new move */
  function meter(ctx, f, t) {
    const M = mixOf(f), J = f.pup.J, s = J.s, C = pal(f), inf2 = M.inf > 0;
    const w = 13 * s * (1 + 0.25 * M.pop) * (inf2 ? 1.2 + 0.08 * Math.sin(t * 14) : 1);
    ctx.save();
    ctx.translate(J.head.x + (M.lost > 0 ? U.rand(-3, 3) : 0), J.head.y - (C.lift || 36) * s + Math.sin(t * 3) * 2);
    ctx.lineJoin = ctx.lineCap = 'round';
    if (inf2) { ctx.globalAlpha = 0.3 + 0.15 * Math.sin(t * 9); ctx.fillStyle = C.glow; ctx.beginPath(); ctx.ellipse(0, 0, w * 1.9, w * 0.95, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6.4 * s; infPath(ctx, w); ctx.stroke();
    ctx.strokeStyle = 'rgba(128,128,136,0.75)'; ctx.lineWidth = 2.6 * s; ctx.stroke();
    // five pieces, with a nick between them, so you can count what's left
    const n = inf2 ? Math.ceil(M.inf / INF_T * MIXN) : M.keys.length;
    ctx.strokeStyle = inf2 ? INFCOL[Math.floor(t * 9) % INFCOL.length] : C.fill; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'butt';
    for (let i = 0; i < n; i++) { infPath(ctx, w, PI + i / MIXN * TAU + 0.07, PI + (i + 1) / MIXN * TAU - 0.07); ctx.stroke(); }
    ctx.restore();
  }
  /** a few torn strips of static across him */
  function tear(ctx, f, a) {
    const J = f.pup.J, C = pal(f), x0 = Math.min(J.hF.x, J.hB.x, J.fF.x, J.fB.x, f.x - 20) - 14, x1 = Math.max(J.hF.x, J.hB.x, J.fF.x, J.fB.x, f.x + 20) + 14, top = J.head.y - 14, bot = f.y + 2;
    for (let i = 0; i < 4; i++) drawNoise(ctx, x0 + U.rand(-10, 10), U.lerp(top, bot, Math.random()), x1 - x0, U.rand(5, 14), 0.75 * a, C.noise);
  }
  /** the countdown on the front of an old film, with him behind it. u: 0 .. 1 */
  function leader(ctx, x, y, u, C) {
    const n = Math.min(2, Math.floor(u * 3)), v = u * 3 - n, w = 172, h = 190;
    ctx.save(); ctx.translate(x, y - h / 2 - 6); const j = Math.random() < 0.25 ? U.rand(-2, 2) : 0; ctx.translate(0, j);
    ctx.fillStyle = INK; ctx.fillRect(-w / 2 - 22, -h / 2 - 6, w + 44, h + 12); ctx.fillStyle = C.glow; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) ctx.fillRect(s * (w / 2 + 11) - 5, -h / 2 + 8 + i * 31, 10, 16);
    ctx.fillStyle = C.paper; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
    ctx.fillStyle = 'rgba(28,27,31,0.28)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 190, -PI / 2, -PI / 2 + v * TAU); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(w, 0); ctx.moveTo(0, -h); ctx.lineTo(0, h); ctx.stroke(); for (const r of [62, 74]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = "bold 96px 'Bangers', Impact, sans-serif"; ctx.fillText(String(3 - n), 0, 5);
    drawNoise(ctx, -w / 2, -h / 2, w, h, 0.1, C.noise); ctx.restore(); ctx.restore();
  }
  /** all of him, as himself or as whoever he looks like. chain: he has a ∞ to fill */
  function drawHim(ctx, f, chain) {
    const t = f.m.t, kv = f.kv, C = pal(f);
    if (kv && kv.hide) return;
    if (f.state === 'intro' && f.mxI !== undefined && f.mxI < 1) { leader(ctx, f.x, f.y, U.clamp(f.mxI, 0, 0.999), C); return; }
    if (f.mxHide && (f.state === 'ability' || f.state === 'ult')) return;
    const look = !kv && f.mxLook, lift = f.state === 'victory' ? U.ease.out(U.clamp((f.st - 1.15) / 0.35, 0, 1)) : 0;
    ctx.save();
    if (lift > 0) {
      // the sign, big enough to lie down on
      const y = -46 * lift + Math.sin(t * 2) * 5, w = 104 * lift; ctx.translate(f.x, f.y - 26 + y); ctx.rotate(Math.sin(t * 1.3) * 0.04); ctx.lineCap = ctx.lineJoin = 'round'; for (const [c, lw] of [[INK, 21], [C.glow, 14.5]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; infPath(ctx, w, 0, TAU, 0.95); ctx.stroke(); } ctx.translate(-f.x, -(f.y - 26)); ctx.translate(0, -14 * lift);
    }
    if (f.hp > 0 && !kv && !lift) aura(ctx, f, t);
    // a dash is mostly missing: a few strips of static where he must be
    const kd = f.state === 'dash' ? f.st / ((f.def.dash && f.def.dash.dur) || 0.2) : -1;
    if (kd > 0.12 && kd < 0.8 && !look) tear(ctx, f, 1); else if (look) drawAs(ctx, f, look); else PROTO_DRAW.call(f, ctx);
    if (!kv && f.mxSwap > 0) tear(ctx, f, Math.min(1, f.mxSwap / 0.08));
    ctx.restore();
    if (chain && !kv && f.hp > 0 && f.m.phase !== 'intro' && f.state !== 'victory' && f.state !== 'ult') meter(ctx, f, t);
  }
  const LOOKOK = { ability: 1, ult: 1, intro: 1, victory: 1 };

  // ---------------- entrances and exits ----------------
  function intro(f, tmp, t) {
    SL.copyPose(tmp, t < 1.05 ? K.hang : K.cutin);
    const m = f.m; if (!m) return;
    f.mxI = m.phase === 'intro' ? (m.pt - (f.side ? 1.45 : 0.05)) / 0.95 : 2;
    const n = Math.floor(f.mxI * 3); if (n !== f.mxIn && f.mxI > 0 && n < 3) { f.mxIn = n; Au().play('tick', 1); Au().play('mxblip', 0.6, 4); }
    // he steps out through the front of it
    if (f.mxI >= 1 && !f.mxOut) { f.mxOut = true; const C = pal(f); for (let i = 0; i < 26; i++) FX.add({ type: 'pixel', x: f.x + U.rand(-90, 90), y: f.y - U.rand(4, 190), vx: U.rand(-420, 420), vy: U.rand(-420, 120), ay: 900, life: U.rand(0.4, 0.8), size: U.rand(7, 16), fill: U.pick([C.paper, C.bar, C.glow]), add: false }); FX.ring(f.x, f.y - 70, { r0: 20, r1: 190, life: 0.35, color: C.glowRGB, w: 9 }); fuzz(m, 0.5, 0.35, C.noise); Au().play('mxstatic', 0.8); Au().play('shatter', 0.8); f.pup.snap(K.a1); }
    if (f.mxI >= 1 && f.mxI < 1.18) SL.copyPose(tmp, K.a3);
  }
  function victory(f, tmp, t) {
    const o = f.opp, m = f.m;
    // he takes a bow as whoever he beat, thinks better of it, and has a lie down
    if (t < 0.95) { SL.copyPose(tmp, t < 0.5 ? K.shrug : K.hang); if (o && t > 0.12) f.mxLook = o.def; if (o && !f.mxV) { f.mxV = 1; f.mxSwap = 0.14; Au().play('mxblip', 1, 6); } } else {
      if (f.mxV !== 2) { f.mxV = 2; f.mxLook = null; f.mxSwap = 0.16; if (m) { mpuff(f, f.x, f.y - 60, 16, 380); Au().play('mxstatic', 0.6); } }
      SL.copyPose(tmp, t < 1.2 ? K.crouch : K.lounge); if (t >= 1.2) { tmp[8] += Math.sin(t * 2.6) * 0.16; tmp[9] += Math.sin(t * 2.6) * 0.2; tmp[1] += Math.sin(t * 1.3) * 0.1; }
    }
  }
  const dashFx = (f) => { f.m.addEnt(new Still(f, 0.34)); mpuff(f, f.x, f.y - 60, 8, 260); f.pup.redraw = true; };
  function dashTrail(f, dt) { const d = f.d; d.sT = (d.sT || 0) + dt; if (d.sT > 0.055) { d.sT = 0; f.m.addEnt(new Still(f, 0.26)); } }

  SL.MixKit = { MXC0, pal, drawNoise, Static, fuzz, infPath, inf, LX, LY, K, puff, mpuff, snapAll, stepped, decor, lookPup, lookPool, castL, who, Cast, Still, Prop, mixOf, inChain, addMix, chorus, INF_T, AB, ultimate, combo, air, kill, finale, kat, span, kfall, drawAs, drawHim, aura, LOOKOK, INFCOL, intro, victory, dashFx, dashTrail, say, skin1 };
})();
