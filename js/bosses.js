/* Stick Legends — BOSS BATTLES.
   A new boss for every 5 champion skins you hold. You take them on as any fighter you've won a skin with.
   THE BEARER (5 skins): two giant eyes floating over the stage and a pair of huge white gloves. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX;
  const Au = () => SL.Audio;
  const INK = SL.INK || '#1c1b1f', TAU = Math.PI * 2;

  // =====================================================================
  // THE REGISTRY: which bosses there are, which are open, which you've beaten
  // =====================================================================
  const Bosses = (SL.Bosses = {
    KEY: 'sl.bosses.v1',
    STEP: 5,
    list: [],
    add(b) { this.list.push(b); return b; },
    get(id) { return this.list.find((b) => b.id === id); },
    data() { try { return JSON.parse(localStorage.getItem(this.KEY)) || { beaten: {} }; } catch (e) { return { beaten: {} }; } },
    save(D) { try { localStorage.setItem(this.KEY, JSON.stringify(D)); } catch (e) { /* private mode */ } },
    beaten(id) { return !!this.data().beaten[id]; },
    beatenBy(id) { const e = this.data().beaten[id]; return e ? e.by || [] : []; },
    win(id, by) {
      const D = this.data();
      const e = D.beaten[id] || (D.beaten[id] = { n: 0, by: [] });
      e.n++;
      if (by && e.by.indexOf(by) < 0) e.by.push(by);
      this.save(D);
    },
    skins() { return SL.Skins.count(); },
    open(b) { return this.skins() >= b.need; },
    /** who you can take in: every fighter you've won a champion skin with */
    fighters() { return SL.Unlocks.available().filter((d) => SL.Skins.has(d.id)); },
    /** the next boss you haven't opened yet (or null) */
    next() { return this.list.find((b) => !this.open(b)) || null; },
    fight(b, def) {
      const me = SL.Skins.forPlay(def);
      SL.Game.speed = 1;
      SL.Game.go(new SL.Scenes.Battle({
        a: me, b: b.def, arena: b.arena, label: b.name, mode: 'boss', player: 0, flat: true,
        levels: ['hard', 'hard'],
        onEnd(r) {
          const won = r.winner && r.winner !== b.def;
          // the first time a boss with a reward goes down, the reward joins the roster
          let fresh = null;
          if (won) {
            Bosses.win(b.id, def.id);
            if (b.reward && !SL.Unlocks.has(b.reward)) { SL.Unlocks.give(b.reward); fresh = SL.Roster.find((d) => d.id === b.reward) || null; }
          }
          const next = () => {
            if (r.action === 'retry') Bosses.fight(b, def);
            else if (r.action === 'menu') SL.Game.go(new SL.Scenes.Title());
            else SL.Game.go(new SL.Scenes.BossSelect(won ? b.id : null));
          };
          if (fresh && SL.Flow) SL.Flow.reveal([fresh], next); else next();
        },
      }));
    },
  });

  // =====================================================================
  // THE BEARER'S STAGE: a pale violet void, with a great ring behind the eyes
  // =====================================================================
  const plane = SL.Arenas.get('plane');
  SL.Arenas.add({
    id: 'bearer',
    name: 'The Hollow',
    sub: 'Where the Bearer waits',
    width: 1640,
    platforms: [],
    theme: ['#c9bfe0', '#1c1b1f'],
    noShow: true,
    init() { return { hype: 0.3 }; },
    ambient(dt, cam, st) { st.hype = Math.max(0.2, (st.hype || 0) - dt * 0.08); },
    drawBg(ctx, cam, t, st) {
      cam.screen(ctx);
      const g = ctx.createLinearGradient(0, 0, 0, 720);
      const red = st && st.angry ? st.angry : 0;
      g.addColorStop(0, red > 0.01 ? mix('#e4dcf0', '#f0d6d6', red) : '#e4dcf0');
      g.addColorStop(0.7, '#f5f2f8');
      ctx.fillStyle = g;
      ctx.fillRect(-10, -10, 1300, 740);
      // the rings: they turn, very slowly, behind where the eyes float
      ctx.save();
      ctx.translate(640, 250);
      ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const r = 120 + i * 95;
        ctx.strokeStyle = 'rgba(150,130,200,' + (0.2 - i * 0.022) + ')';
        ctx.setLineDash([30 + i * 12, 18 + i * 6]);
        ctx.lineDashOffset = t * (i % 2 ? 14 : -14) * (1 + i * 0.2);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      }
      ctx.setLineDash([]);
      // rays
      ctx.globalAlpha = 0.07;
      ctx.fillStyle = '#7a5cff';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + t * 0.03;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 900, a, a + 0.11); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    },
    drawStage(ctx, cam, t, st) { plane.drawStage.call(this, ctx, cam, t, st); },
    drawFront() {},
  });
  function mix(a, b, k) {
    const pa = [1, 3, 5].map((i) => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.substr(i, 2), 16));
    return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',') + ')';
  }

  // its element: violet light
  const V_RGB = '150,120,255';
  SL.Elements.bearer = {
    rgb: V_RGB, card: 'mote', sfx: 'thunk',
    hit(x, y, p) { FX.sparks(x, y, Math.round(4 + 6 * p), V_RGB); },
    jump() {},
    mote(x, y, vx, vy) { FX.add({ type: 'glow', x, y, vx, vy, drag: 3, life: 0.4, size: 8, size1: 1, color: V_RGB }); },
  };

  // =====================================================================
  // DRAWING: the gloves and the eyes
  // =====================================================================
  const GLOVE = '#fbfaf7', CUFF = '#7a5cff', CUFF_R = '#d9362b', STITCH = '#cfc7de';
  const cap = (x1, y1, x2, y2, w) => ({ t: 'c', x1, y1, x2, y2, w });
  const ell = (x, y, rx, ry) => ({ t: 'e', x, y, rx, ry });
  const POSE = {
    open: [[ell(0, 6, 40, 40), cap(-27, -18, -34, -72, 19), cap(-9, -24, -11, -88, 19), cap(9, -24, 11, -86, 19), cap(26, -18, 33, -68, 18), cap(28, 12, 62, -20, 20)]],
    fist: [[ell(0, 4, 44, 40), cap(-28, -30, -28, -30, 24), cap(-9, -34, -9, -34, 24), cap(10, -34, 10, -34, 24), cap(28, -28, 28, -28, 23)], [cap(-24, -6, 18, -14, 19)]],
    point: [[ell(0, 4, 44, 40), cap(-9, -30, -11, -96, 19), cap(10, -34, 10, -34, 24), cap(28, -28, 28, -28, 23), cap(-28, -26, -28, -26, 22)], [cap(-24, -6, 18, -14, 19)]],
    claw: [[ell(0, 6, 40, 40), cap(-27, -18, -38, -52, 18), cap(-38, -52, -28, -70, 17), cap(-9, -24, -14, -64, 18), cap(-14, -64, -2, -82, 17), cap(9, -24, 10, -64, 18), cap(10, -64, 22, -80, 17), cap(26, -18, 34, -52, 17), cap(34, -52, 44, -64, 16), cap(30, 10, 58, -16, 19)]],
  };
  function shapes(ctx, list, pad, col) {
    ctx.fillStyle = ctx.strokeStyle = col;
    ctx.lineCap = 'round';
    for (const s of list) {
      if (s.t === 'c') { ctx.lineWidth = s.w + pad; ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke(); }
      else { ctx.beginPath(); ctx.ellipse(s.x, s.y, s.rx + pad / 2, s.ry + pad / 2, 0, 0, TAU); ctx.fill(); }
    }
  }
  /** a glove: local space has the fingers pointing up and the cuff at the bottom */
  function drawGlove(ctx, g, angry) {
    ctx.save();
    ctx.translate(g.x + (g.shake ? U.rand(-g.shake, g.shake) : 0), g.y + (g.shake ? U.rand(-g.shake, g.shake) : 0));
    ctx.rotate(g.rot);
    ctx.scale(g.side * (g.sc || GS), g.sc || GS);
    if (g.alpha !== undefined) ctx.globalAlpha = g.alpha;
    const L = POSE[g.pose] || POSE.open;
    // the cuff
    ctx.lineJoin = 'round';
    ctx.fillStyle = angry ? CUFF_R : (g.cuff || CUFF); ctx.strokeStyle = INK; ctx.lineWidth = g.lw || 4;
    ctx.beginPath(); ctx.moveTo(-34, 36); ctx.lineTo(34, 36); ctx.lineTo(38, 66); ctx.lineTo(-38, 66); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-36, 54, 72, 5);
    const fill = g.flash > 0 ? '#ffd6d0' : (g.fill || GLOVE);
    for (const layer of L) { shapes(ctx, layer, g.pad || 9, INK); shapes(ctx, layer, 0, fill); }
    // stitching down the back of the hand
    ctx.strokeStyle = STITCH; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    for (const x of [-14, 0, 14]) { ctx.moveTo(x, 6); ctx.lineTo(x, 26); }
    ctx.stroke();
    ctx.restore();
  }
  function drawEyes(ctx, B) {
    const e = B.e, sh = e.shake ? U.rand(-e.shake, e.shake) : 0;
    const angry = B.phase2, dead = B.f.state === 'ko';
    for (const k of [-1, 1]) {
      const cx = e.x + k * 74 + sh, cy = e.y + (sh ? U.rand(-e.shake, e.shake) : 0), rx = 56, ry = 64;
      ctx.save();
      ctx.lineJoin = 'round';
      // the white
      ctx.fillStyle = e.flash > 0 ? '#ffe0dc' : '#fffdf8';
      ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.clip();
      if (B.gloat > 0) {
        // laughing: squeezed shut, curving up
        ctx.fillStyle = '#d9d2e6'; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
        ctx.strokeStyle = INK; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(cx, cy + 22, 34, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      } else if (B.stagT > 0 || dead) {
        // dizzy: a spiral where the iris was
        ctx.strokeStyle = angry ? '#b02a22' : '#5a3fd6'; ctx.lineWidth = 5;
        ctx.beginPath();
        for (let i = 0; i < 60; i++) { const a = i * 0.35 + B.t * 9 * k, r = i * 0.62; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
        ctx.stroke();
      } else {
        const lx = U.clamp(e.lx, -1, 1) * 20, ly = U.clamp(e.ly, -1, 1) * 22;
        const glow = e.glow || 0;
        if (glow > 0) { ctx.fillStyle = 'rgba(' + (angry ? '255,90,90' : V_RGB) + ',' + 0.5 * glow + ')'; ctx.beginPath(); ctx.arc(cx + lx, cy + ly, 30 + glow * 20, 0, TAU); ctx.fill(); }
        ctx.fillStyle = angry ? '#e23b3b' : '#7a5cff';
        ctx.beginPath(); ctx.arc(cx + lx, cy + ly, 28, 0, TAU); ctx.fill();
        ctx.strokeStyle = angry ? '#8e1d17' : '#4a2fb8'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx + lx, cy + ly, angry ? 9 : 13, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx + lx - 9, cy + ly - 10, 6, 0, TAU); ctx.fill();
        // veins, once it's angry
        if (angry) {
          ctx.strokeStyle = 'rgba(214,60,50,0.55)'; ctx.lineWidth = 2;
          ctx.beginPath();
          for (const a of [0.3, 1.2, 2.4, 3.6, 4.7, 5.6]) { ctx.moveTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 64); ctx.lineTo(cx + Math.cos(a + 0.15) * 40, cy + Math.sin(a + 0.15) * 46); ctx.lineTo(cx + Math.cos(a - 0.1) * 34, cy + Math.sin(a - 0.1) * 38); }
          ctx.stroke();
        }
        // the lid
        const b = U.clamp(e.blink, 0, 1);
        if (b > 0.01) {
          const yb = cy - ry + ry * 2 * b;
          ctx.fillStyle = '#d9d2e6'; ctx.fillRect(cx - rx, cy - ry - 2, rx * 2, yb - (cy - ry) + 2);
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - rx, yb); ctx.quadraticCurveTo(cx, yb + 10 * (1 - b), cx + rx, yb); ctx.stroke();
        }
      }
      // cracks as it dies
      if (dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        const n = Math.min(6, Math.floor(B.dying * 5));
        ctx.beginPath();
        for (let i = 0; i < n; i++) { const a = i * 1.1 + k; ctx.moveTo(cx + Math.cos(a) * 64, cy + Math.sin(a) * 70); ctx.lineTo(cx + Math.cos(a + 0.2) * 30, cy + Math.sin(a + 0.2) * 32); ctx.lineTo(cx + Math.cos(a - 0.1) * 14, cy + Math.sin(a - 0.1) * 12); }
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
      // brows: knitted when it's angry
      if (angry && B.gloat <= 0 && !dead) {
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(cx - k * 62, cy - 86); ctx.lineTo(cx + k * 40, cy - 64); ctx.lineTo(cx + k * 38, cy - 50); ctx.lineTo(cx - k * 64, cy - 72);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  // =====================================================================
  // THE BEARER'S MOVES (times are in its own seconds; it runs faster once it's angry)
  // =====================================================================
  const K = 4;          // its blows, scaled to stickman health (they fight with double health)
  const EYE_Y = -420, GLOVE_Y = -215;
  const GS = 1.42;       // how big the gloves are drawn
  const ease = (k) => k * k * (3 - 2 * k);
  const ACT = {};
  /** one slam: track over them, wind up, drop. Returns true when it's back up */
  function slamStep(B, a, g, lt, dt, track, hold) {
    const P = B.P, W = B.W;
    g.pose = 'fist';
    if (lt < track) {
      g.tx = U.clamp(P.x, 70, W - 70);
      B.moveG(g, g.tx, -340, 9, dt);
      g.rot = U.damp(g.rot, Math.PI, 10, dt);
      a.mark = { x: g.x, k: lt / track };
      return false;
    }
    if (lt < track + 0.16) { B.moveG(g, g.x, -380, 12, dt); g.shake = 3; a.mark = { x: g.x, k: 1 }; return false; }
    g.shake = 0;
    if (!a.landed) {
      if (!a.dropHB) {
        a.dropHB = B.hit(g, { hw: 74, hh: 72, oy: 20, life: 0.4, dmg: 18 * K, kb: [0, -700], launch: true, stun: 0.5 });
        Au().play('whoosh', 0.8);
      }
      g.y += 3000 * dt;
      if (g.y >= -66) {
        g.y = -66; a.landed = lt; a.mark = null;
        if (a.dropHB) a.dropHB.dead = true;
        B.hit(g, { hw: 84, hh: 66, oy: 0, life: 0.08, dmg: 18 * K, kb: [0, -760], launch: true, stun: 0.5, heavy: true });
        // the shockwave rolls out along the floor: jump it
        for (const s of [-1, 1]) B.hit({ x: g.x + s * 130, y: -14, facing: 1 }, { hw: 80, hh: 16, life: 0.1, dmg: 6 * K, kb: [420, -330], kbDir: s, stun: 0.3 });
        FX.ring(g.x, -10, { r0: 20, r1: 220, life: 0.35, color: V_RGB, w: 7 });
        FX.debris(g.x, 0, 10, '120,110,150');
        B.m.cam.shake(14);
        Au().play('quake', 0.9); Au().play('boom', 0.7);
      }
      return false;
    }
    if (lt < a.landed + hold) { g.y = -66; return false; }
    B.moveG(g, g.x, -300, 6, dt);
    g.rot = U.damp(g.rot, g.side * 0.12, 6, dt);
    return lt > a.landed + hold + 0.35;
  }
  ACT.slam = {
    w: 3, p2w: 2,
    start(B, a) { a.g = B.closest(); a.g.busy = true; },
    update(B, a, dt) { return slamStep(B, a, a.g, a.t, dt, 0.7, 1.1); },
  };
  ACT.doubleslam = {
    w: 0, p2w: 3,
    start(B, a) { a.n = 0; a.lt = 0; a.g = B.closest(); for (const g of B.g) g.busy = true; },
    update(B, a, dt) {
      a.lt += dt;
      const done = slamStep(B, a, a.g, a.lt, dt, a.n === 0 ? 0.6 : 0.38, 0.32);
      const o = B.other(a.g);
      if (a.n < 3 && a.landed !== undefined && a.lt > a.landed + 0.05) {
        // the other glove is already on its way up while this one rises
      }
      B.home(o, dt);
      if (done || (a.n < 3 && a.landed !== undefined && a.lt > a.landed + 0.32)) {
        a.n++;
        if (a.n >= 4) return true;
        a.g = o; a.lt = 0; a.landed = undefined; a.dropHB = null;
      }
      return false;
    },
  };
  ACT.sweep = {
    w: 2, p2w: 2,
    start(B, a) {
      a.g = B.closest(); a.g.busy = true;
      a.d = B.P.x > a.g.x ? 1 : -1;
      a.x0 = a.d > 0 ? 50 : B.W - 50;
    },
    update(B, a, dt) {
      const g = a.g, W = B.W;
      g.pose = 'open';
      g.rot = U.damp(g.rot, a.d * Math.PI / 2, 8, dt);
      if (a.t < 0.65) { B.moveG(g, a.x0, -66, 7, dt); a.warn = { x: a.x0, d: a.d, k: a.t / 0.65 }; return false; }
      if (a.t < 0.9) { B.moveG(g, a.x0 - a.d * 40, -66, 10, dt); return false; }
      a.warn = null;
      if (!a.hb) { a.hb = B.hit(g, { hw: 92, hh: 52, life: 3, dmg: 16 * K, kb: [500, -700], kbDir: a.d, launch: true, stun: 0.5 }); Au().play('whoosh', 1); }
      g.x += a.d * 1500 * dt; g.y = -66;
      if (Math.random() < dt * 30) FX.debris(g.x - a.d * 40, 0, 1, '170,160,190');
      if ((a.d > 0 && g.x > W - 40) || (a.d < 0 && g.x < 40)) { a.hb.dead = true; return true; }
      return false;
    },
  };
  ACT.flick = {
    w: 2, p2w: 1.5,
    start(B, a) {
      a.g = U.pick(B.g); a.g.busy = true;
      a.x = U.clamp(B.P.x + a.g.side * 380, 120, B.W - 120);
      a.n = B.phase2 ? 5 : 3;
    },
    update(B, a, dt) {
      const g = a.g, P = B.P;
      g.pose = 'point';
      B.moveG(g, a.x, -300, 6, dt);
      const ang = Math.atan2(P.y - 60 - g.y, P.x - g.x);
      g.rot = U.damp(g.rot, ang + Math.PI / 2, 10, dt);
      const step = B.phase2 ? 0.18 : 0.25;
      for (let i = 0; i < a.n; i++) {
        if (B.cross(a, 0.6 + i * step)) {
          const c = Math.cos(g.rot - Math.PI / 2), s = Math.sin(g.rot - Math.PI / 2);
          const x = g.x + c * 100, y = g.y + s * 100;
          B.f.proj({
            x, y, vx: c * 760, vy: s * 760, r: 13, life: 2.4, dmg: 6 * K, kb: [260, -220], stun: 0.25, element: 'bearer',
            render(ctx, p) { star(ctx, p.x, p.y, 16, p.t * 12, B.phase2); },
          });
          g.rot -= 0.25 * g.side;
          Au().play('snap', 0.7);
        }
      }
      return a.t > 0.6 + a.n * step + 0.35;
    },
  };
  ACT.grab = {
    w: 1.5, p2w: 1.8,
    start(B, a) {
      a.g = B.closest(); a.g.busy = true;
      a.s = U.sign(a.g.x - B.P.x) || 1;
      a.x = U.clamp(B.P.x + a.s * 430, 80, B.W - 80);
      if (Math.abs(a.x - B.P.x) < 200) { a.s = -a.s; a.x = U.clamp(B.P.x + a.s * 430, 80, B.W - 80); }
    },
    update(B, a, dt) {
      const g = a.g, P = B.P, m = B.m;
      if (a.held) {
        const ht = a.t - a.ht;
        g.pose = 'fist';
        B.moveG(g, U.clamp(g.x, 160, B.W - 160), -260, 5, dt);
        g.rot = U.damp(g.rot, 0, 8, dt);
        // they're in the fist
        P.x = g.x; P.y = g.y + 30; P.vx = P.vy = 0; P.onGround = false;
        if (P.state !== 'hurt' && P.state !== 'launched') P.setState('hurt', true);
        P.stun = 0.4;
        for (const q of [0.45, 0.85, 1.25]) if (B.cross(a, a.ht + q)) {
          P.takeHit({ dmg: 8 * K, kb: [0, 0], stun: 0.5, unblockable: true, element: 'bearer', x: g.x, y: g.y, force: true }, B.f, g.x, g.y - 10);
          g.shake = 5; Au().play('crunch', 0.8);
          FX.text(g.x, g.y - 120, 'SQUEEZE!', '#ffffff', 30);
        }
        if (ht > 1.5) g.shake = 0;
        if (ht > 1.6) {
          const d = P.x < B.W / 2 ? 1 : -1;
          P.takeHit({ dmg: 12 * K, kb: [950, -820], kbDir: d, launch: true, unblockable: true, element: 'bearer', x: g.x - d * 40, y: g.y, force: true, heavy: true }, B.f, g.x, g.y);
          Au().play('throw', 1);
          a.held = null;
          return true;
        }
        return false;
      }
      g.rot = U.damp(g.rot, -a.s * Math.PI / 2, 10, dt);
      if (a.t < 0.6) { g.pose = 'claw'; B.moveG(g, a.x, -80, 8, dt); g.shake = a.t > 0.35 ? 2 : 0; return false; }
      g.shake = 0;
      if (a.t < 1.08) {
        g.pose = 'claw';
        if (!a.hb) {
          a.hb = B.hit(g, {
            hw: 78, hh: 72, life: 0.5, dmg: 3 * K, kb: [0, 0], stun: 0.4, unblockable: true,
            onHit(tg, res) { if (res === 'hit' && !a.held && tg.hp > 0) { a.held = tg; a.ht = a.t; Au().play('clang', 0.6); } },
          });
          Au().play('whoosh', 0.9);
        }
        g.x += -a.s * 1350 * dt;
        g.x = U.clamp(g.x, 40, B.W - 40);
        return false;
      }
      return a.t > 1.5;
    },
    cancel(B, a) { a.held = null; },
  };
  ACT.punch = {
    w: 1.5, p2w: 2,
    start(B, a) {
      a.g = U.pick(B.g); a.g.busy = true;
      a.s = B.P.x > B.W / 2 ? -1 : 1;          // it comes from the far side: you see it coming
      a.x0 = a.s < 0 ? -160 : B.W + 160;
      a.y = -72;
    },
    update(B, a, dt) {
      const g = a.g;
      g.pose = 'fist';
      g.rot = U.damp(g.rot, a.s * Math.PI / 2, 10, dt);
      const tell = B.phase2 ? 0.6 : 0.8;
      if (a.t < tell) { B.moveG(g, a.x0, a.y, 7, dt); a.warn = { x: a.s < 0 ? 30 : B.W - 30, y: a.y, d: -a.s, k: a.t / tell, punch: true }; return false; }
      a.warn = null;
      if (!a.hb) { a.hb = B.hit(g, { hw: 86, hh: 62, life: 3, dmg: 22 * K, kb: [820, -430], kbDir: -a.s, guardBreak: true, heavy: true, stun: 0.55 }); Au().play('rocket', 0.8); }
      g.y = a.y;
      g.x += -a.s * 1900 * dt;
      if (Math.random() < dt * 40) FX.add({ type: 'glow', x: g.x + a.s * 60, y: g.y + U.rand(-20, 20), vx: a.s * 200, vy: 0, life: 0.3, size: 12, size1: 2, color: V_RGB });
      if ((a.s < 0 && g.x > B.W + 160) || (a.s > 0 && g.x < -160)) { a.hb.dead = true; g.x = a.s < 0 ? B.W + 160 : -160; return true; }
      return false;
    },
  };
  ACT.clap = {
    w: 1.5, p2w: 2,
    start(B, a) { for (const g of B.g) g.busy = true; a.cx = U.clamp(B.P.x, 200, B.W - 200); },
    update(B, a, dt) {
      const [L, R] = B.g, y = -100;
      L.pose = R.pose = 'open';
      if (a.t < 0.55) a.cx = U.damp(a.cx, U.clamp(B.P.x, 200, B.W - 200), 6, dt);
      const tell = B.phase2 ? 0.62 : 0.8;
      if (a.t < tell) {
        B.moveG(L, a.cx - 380, y, 8, dt); B.moveG(R, a.cx + 380, y, 8, dt);
        L.rot = U.damp(L.rot, 0.35, 8, dt); R.rot = U.damp(R.rot, -0.35, 8, dt);
        L.shake = R.shake = a.t > tell - 0.25 ? 3 : 0;
        a.mark = { x: a.cx, k: a.t / tell, wide: true };
        return false;
      }
      L.shake = R.shake = 0;
      const k = U.clamp((a.t - tell) / 0.15, 0, 1), e = k * k;
      L.x = U.lerp(a.cx - 380, a.cx - 70, e); R.x = U.lerp(a.cx + 380, a.cx + 70, e);
      L.y = R.y = y;
      if (k >= 1 && !a.hit) {
        a.hit = true; a.mark = null;
        const d = B.P.x < a.cx ? -1 : 1;
        B.hit({ x: a.cx, y, facing: 1 }, { hw: 120, hh: 90, life: 0.1, dmg: 26 * K, kb: [520, -760], kbDir: d, launch: true, unblockable: true, heavy: true, stun: 0.6 });
        FX.ring(a.cx, y, { r0: 20, r1: 200, life: 0.3, color: '255,255,255', w: 9 });
        FX.text(a.cx, y - 140, 'CLAP!', '#ffffff', 44);
        B.m.flash('255,255,255', 0.35); B.m.cam.shake(16);
        Au().play('boom', 0.9); Au().play('palm', 1);
      }
      return a.t > tell + 0.15 + 0.75;
    },
  };
  ACT.laser = {
    w: 1.2, p2w: 1.5,
    start(B, a) {
      a.eyes = true;
      a.s = B.P.x < B.W / 2 ? 1 : -1;
      a.ex = B.W / 2 + a.s * 280;
      a.x0 = U.clamp(a.ex - a.s * 60, 40, B.W - 40);
      a.x1 = U.clamp(a.ex - a.s * 1250, 40, B.W - 40);
      a.spot = { x: a.x0, y: -60, facing: 1 };
    },
    update(B, a, dt) {
      const e = B.e, P = B.P;
      e.x = U.damp(e.x, a.ex, 5, dt); e.y = U.damp(e.y, -250, 5, dt);
      e.lx = U.damp(e.lx, -a.s * 0.4, 8, dt); e.ly = U.damp(e.ly, 1, 8, dt);
      const charge = B.phase2 ? 0.55 : 0.75, dur = B.phase2 ? 1.3 : 1.6;
      if (a.t < charge) { e.glow = a.t / charge; a.aim = true; return false; }
      a.aim = false;
      if (a.t < charge + dur) {
        const k = (a.t - charge) / dur;
        a.spot.x = U.lerp(a.x0, a.x1, ease(k));
        e.glow = 1;
        e.lx = U.damp(e.lx, U.clamp((a.spot.x - e.x) / 400, -1, 1), 10, dt);
        if (!a.hb) { a.hb = B.hit(a.spot, { hw: 34, hh: 62, life: dur + 0.1, multi: 0.28, dmg: 5 * K, kb: [220, -260], kbDir: -a.s, stun: 0.3, element: 'bearer' }); Au().play('zap', 0.9); }
        a.beam = true;
        if (Math.random() < dt * 40) FX.sparks(a.spot.x, -4, 2, B.phase2 ? '255,110,110' : V_RGB);
        if (Math.random() < dt * 6) Au().play('crackle', 0.35);
        void P;
        return false;
      }
      a.beam = false;
      if (a.hb) { a.hb.dead = true; a.hb = null; }
      e.glow = U.damp(e.glow, 0, 6, dt);
      e.blink = a.t < charge + dur + 0.25 ? 1 : 0;
      return a.t > charge + dur + 0.55;
    },
    draw(ctx, B, a) {
      const e = B.e, col = B.phase2 ? '255,90,90' : V_RGB;
      if (a.aim) {
        ctx.strokeStyle = 'rgba(' + col + ',' + (0.3 + 0.4 * Math.sin(B.t * 30)) + ')'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
        ctx.beginPath(); for (const k of [-1, 1]) { ctx.moveTo(e.x + k * 74, e.y); ctx.lineTo(a.x0, -2); } ctx.stroke(); ctx.setLineDash([]);
      }
      if (a.beam) {
        for (const [w, c] of [[30, 'rgba(' + col + ',0.35)'], [16, 'rgba(' + col + ',0.9)'], [6, '#ffffff']]) {
          ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round';
          ctx.beginPath(); for (const k of [-1, 1]) { ctx.moveTo(e.x + k * 74 + e.lx * 20, e.y + e.ly * 22); ctx.lineTo(a.spot.x, -2); } ctx.stroke();
        }
        ctx.fillStyle = 'rgba(' + col + ',0.5)'; ctx.beginPath(); ctx.ellipse(a.spot.x, 0, 46, 10, 0, 0, TAU); ctx.fill();
      }
    },
  };
  ACT.rain = {
    w: 0, p2w: 1.6,
    start(B, a) {
      for (const g of B.g) g.busy = true;
      a.marks = [];
      const xs = [B.P.x];
      for (let i = 0; i < 7; i++) xs.push(U.rand(60, B.W - 60));
      a.xs = U.shuffle(xs.map((x) => U.clamp(x, 50, B.W - 50)));
    },
    update(B, a, dt) {
      const [L, R] = B.g;
      B.moveG(L, B.W / 2 - 190, -560, 6, dt); B.moveG(R, B.W / 2 + 190, -560, 6, dt);
      L.rot = U.damp(L.rot, 0.2, 6, dt); R.rot = U.damp(R.rot, -0.2, 6, dt);
      L.pose = R.pose = a.t < 0.5 ? 'point' : 'fist';
      if (B.cross(a, 0.5)) { Au().play('snap', 1); Au().play('snap', 0.8); FX.ring(B.W / 2, -560, { r0: 10, r1: 140, life: 0.3, color: '255,110,110', w: 5 }); }
      a.xs.forEach((x, i) => {
        const t0 = 0.55 + i * 0.14;
        if (B.cross(a, t0)) a.marks.push({ x, t: 0 });
        if (B.cross(a, t0 + 0.6)) {
          B.f.proj({
            x, y: -820, vx: 0, vy: 1500, r: 16, life: 1.2, dmg: 9 * K, kb: [0, -420], stun: 0.35, element: 'bearer', groundDie: true,
            render(ctx, p) { star(ctx, p.x, p.y, 20, p.t * 10, true); },
            onDie(p, m) { FX.ring(p.x, -6, { r0: 6, r1: 60, life: 0.2, color: '255,110,110', w: 4 }); },
          });
        }
      });
      for (const mk of a.marks) mk.t += dt;
      a.marks = a.marks.filter((mk) => mk.t < 0.8);
      return a.t > 0.55 + a.xs.length * 0.14 + 1.2;
    },
    draw(ctx, B, a) {
      for (const mk of a.marks) {
        const k = mk.t / 0.6;
        ctx.strokeStyle = 'rgba(217,54,43,' + (0.4 + 0.5 * Math.sin(mk.t * 30)) + ')'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(mk.x, 0, 40 * Math.min(1, k + 0.3), 9, 0, 0, TAU); ctx.stroke();
      }
    },
  };
  /** a little violet (or red) star: its bullets */
  function star(ctx, x, y, r, rot, red) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath();
    ctx.fillStyle = red ? '#ff6b5e' : '#9a80ff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.15, r * 0.18, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // =====================================================================
  // THE BEARER ITSELF: runs in place of a fighter's update, draw and getting hit
  // =====================================================================
  /** a boss takes a blow on one of its parts (B.hurts()): the part's k scales the damage, too much too fast staggers it */
  function hitBoss(B, h, src, px, py) {
      const f = B.f, m = B.m;
      if (f.state === 'ko' || f.hp <= 0 || src === f) return null;
      if (m.phase !== 'fight' && !h.force) return null;
      if (B.inv > 0 && !h.force) return null;
      const TS = m.timeStop;
      if (TS && TS.f !== f && src === TS.f) {
        f.tsQ.push({ dmg: h.dmg || 0, x: px, y: py, kx: 0 });
        FX.add({ type: 'star', x: px + U.rand(-10, 10), y: py + U.rand(-10, 10), size: 18, life: 0.25, color: '255,255,255', rot: Math.random() * 6, add: false });
        return 'hit';
      }
      const part = f.hitAlt || B.mainHurt();
      if (h.chip) {
        f.hp = Math.max(1, f.hp - h.dmg); src.dmgDealt += h.dmg;
        m.onHit(src, f, h, px, py, h.dmg, 'chip', false);
        return 'hit';
      }
      src.combo = (src.comboShow > 0 ? src.combo : 0) + 1;
      if (src.combo > src.maxCombo) src.maxCombo = src.combo;
      src.comboShow = 1.4;
      const scale = Math.max(0.6, 1 - (src.combo - 1) * 0.03);
      const dmg = Math.max(1, Math.round((h.dmg || 0) * scale * (src.dmgMult || 1) * SL.moodK(src, 'dmg') * (part.k || 1) * (B.stagT > 0 ? 1.15 : 1)));
      f.hp -= dmg;
      src.dmgDealt += dmg;
      if (src.def.onDealHit) { try { src.def.onDealHit(src, f, h, dmg, m); } catch (e) { /* a move that only makes sense on a stickman */ } }
      if (part.ref) { part.ref.flash = 0.1; if (part.ref.side) part.ref.x += U.sign(part.ref.x - src.x) * 6; }
      if (part.weak && B.weakT <= 0) { B.weakT = 1.4; FX.text(px, py - 50, 'WEAK SPOT!', '#ffe14d', 30); }
      f.hitShake = 0.1;
      m.onHit(src, f, h, px, py, dmg, 'hit', false);
      B.recent.push({ t: B.t, d: dmg });
      if (f.hp <= 0) { f.hp = 0; B.cancel(); f.setState('ko', true); return 'ko'; }
      // too much too fast: it reels
      B.recent = B.recent.filter((r) => B.t - r.t < 4);
      const sum = B.recent.reduce((s, r) => s + r.d, 0);
      if (sum >= f.maxHp * 0.07 && B.stagCd <= 0 && B.stagT <= 0 && B.trans <= 0) {
        B.cancel();
        B.stagCd = 10; B.recent = [];
        B.stagger();
      }
      return 'hit';
  }
  /** stopped time ends: everything that landed meanwhile, at once */
  function releaseBoss(B, src) {
      const q = B.f.tsQ;
      if (!q.length) return;
      let dmg = 0, x = 0, y = 0;
      for (const e of q) { dmg += e.dmg; x += e.x; y += e.y; }
      B.f.tsQ = [];
      const n = q.length;
      FX.hitSpark(x / n, y / n, 1, '255,255,255', 2.2);
      hitBoss(B, { dmg, force: true, heavy: true, element: src.def.element }, src, x / n, y / n);
      if (n >= 4) { const w = B.weakFx; FX.text(w.x, w.y - 120, n + ' HITS AT ONCE!', '#ffffff', 34); }
  }

  /** a boss runtime B takes over the fighter f: its update, drawing and getting hit */
  function installBoss(f, m, B) {
      f.B = B;
      f.ctrl = null;
      f.passThrough = true;
      f.update = function (dt) { B.update(dt); };
      f.visual = function (dt) { B.visual(dt); };
      f.draw = function (ctx) { B.draw(ctx); };
      f.takeHit = function (h, src, px, py) { return B.takeHit(h, src, px, py); };
      f.hurtbox = function () { const r = B.mainHurt(); return { x: r.x, y: r.y, hw: r.hw, hh: r.hh }; };
      f.hurtList = function () { return B.hurts(); };
      f.center = function () { const r = B.mainHurt(); return { x: r.x, y: r.y }; };
      f.launch = function () {};
      f.koLaunch = function () { B.cancel(); this.setState('ko', true); };
      f.interrupt = function () { B.cancel(); };
      f.releaseTS = function (src) { B.releaseTS(src); };
      f.ultUnlocked = function () { return false; };
      f.canUlt = function () { return false; };
      // your ultimate wakes up when either of you is down to half
      const P = m.opp(f);
      P.ultUnlocked = function () { return !this.ultUsed && (this.hp / this.maxHp <= SL.ULT_HP || f.hp / f.maxHp <= SL.ULT_HP); };
      P.canUlt = function () { return this.ultUnlocked() && this.hp > 0 && this.m.phase === 'fight'; };
    }
  /** the big health bar on the right: o = { color, sub, angry, portrait(ctx, x, y) } */
  function drawBossBar(ctx, f, o) {
      const UI = SL.UI, Art = SL.Art;
      const bw = 460, bh = 22, by = 32, bx = 1164 - bw;
      ctx.save();
      UI.slant(ctx, bx, by, bw, bh, 10);
      ctx.clip();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, by, bw, bh);
      const fr = U.clamp(f.hp / f.maxHp, 0, 1), gr = U.clamp(f.hpGhost / f.maxHp, 0, 1);
      ctx.fillStyle = '#f2a093'; ctx.fillRect(bx + bw * (1 - gr), by, bw * gr, bh);
      ctx.fillStyle = o.color; ctx.fillRect(bx + bw * (1 - fr), by, bw * fr, bh);
      ctx.fillStyle = 'rgba(28,27,31,0.18)';
      for (let k = 1; k < 10; k++) ctx.fillRect(bx + (bw * k) / 10 - 1, by, 2, bh);
      ctx.fillStyle = INK; ctx.fillRect(bx + bw * 0.5 - 1.5, by, 3, bh);
      ctx.restore();
      UI.slant(ctx, bx, by, bw, bh, 10, null, INK, 3);
      ctx.save();
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(1218, 58, 44, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(1218, 58, 44, 0, TAU); ctx.clip();
      o.portrait(ctx, 1218, 58);
      ctx.restore();
      ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(1218, 58, 44, 0, TAU); ctx.stroke(); ctx.restore();
      Art.text(ctx, f.def.name, bx + bw - 4, by + bh + 32, { size: 30, align: 'right', italic: true, color: INK, stroke: '#fff', sw: 5 });
      Art.text(ctx, o.sub, bx + bw - 4, by + bh + 56, { size: 15, font: UI.FONT2, weight: '700', align: 'right', color: o.angry ? '#d9362b' : '#6b665e', stroke: '#fff', sw: 4 });
  }

  class Bearer {
    constructor(f, m) {
      this.f = f; this.m = m; this.W = m.arena.width;
      this.P = m.opp(f);
      this.t = 0;
      this.e = { x: this.W / 2, y: EYE_Y, lx: 0, ly: 0, blink: 1, bt: 2, flash: 0, glow: 0, shake: 0 };
      this.g = [-1, 1].map((side) => ({ side, x: this.W / 2 + side * 900, y: -320, rot: side * 0.12, pose: 'open', flash: 0, busy: false, shake: 0 }));
      this.act = null; this.last = null;
      this.wait = 1.0;
      this.phase2 = false; this.trans = 0; this.inv = 0;
      this.recent = []; this.stagT = 0; this.stagCd = 6;
      this.dying = 0; this.gloat = 0; this.weakT = 0;
      this.sync(0);
    }
    // ---- helpers ----
    moveG(g, x, y, k, dt) { g.x = U.damp(g.x, x, k, dt); g.y = U.damp(g.y, y, k, dt); }
    home(g, dt) {
      const hx = this.e.x + g.side * 330 + Math.sin(this.t * 1.3 + g.side) * 14;
      const hy = GLOVE_Y + Math.sin(this.t * 1.7 + g.side * 2) * 16;
      this.moveG(g, hx, hy, 4, dt);
      g.rot = U.damp(g.rot, g.side * 0.12 + Math.sin(this.t * 1.1 + g.side) * 0.05, 5, dt);
      g.shake = 0;
      if (g.pose !== 'open' && Math.abs(g.x - hx) < 60) g.pose = 'open';
    }
    closest() { const P = this.P; return this.g.slice().sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; }
    other(g) { return this.g[0] === g ? this.g[1] : this.g[0]; }
    cross(a, t) { return a.pt < t && a.t >= t; }
    /** a blow from one of its parts (anything with x, y) */
    hit(at, o) {
      return this.m.addHitbox(Object.assign({ owner: this.f, attach: at, flip: false, ox: 0, oy: 0, element: 'bearer', clash: false }, o));
    }
    /** the parts you can hit, each with a damage multiplier: the eyes are the weak spot */
    hurts() {
      if (this.f.state === 'ko' || (this.f.kv && this.f.kv.hide)) return [];
      const e = this.e, out = [{ x: e.x, y: e.y, hw: 128, hh: 58, k: 1.5, ref: e, weak: true }];
      for (const g of this.g) out.push({ x: g.x, y: g.y - 12, hw: 66, hh: 72, k: 1, ref: g });
      return out;
    }
    mainHurt() {
      const L = this.hurts();
      if (!L.length) return { x: this.e.x, y: this.e.y, hw: 1, hh: 1, k: 1, ref: this.e };
      if (this.stagT > 0) return L[0];
      const P = this.P;
      return L.slice().sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y + 60) - Math.hypot(b.x - P.x, b.y - P.y + 60))[0];
    }
    /** the fighter's position follows the eyes, so moves aimed "at them" go at the eyes */
    sync(dt) {
      const f = this.f;
      f.x = this.e.x; f.y = this.e.y + 58;
      f.facing = this.P.x < f.x ? -1 : 1;
      f.onGround = true; f.vx = f.vy = 0;
      f.pup.place(f.x, f.y, f.facing, true);
      if (dt) f.pup.update(dt);
    }
    cancel() {
      if (this.act && ACT[this.act.id].cancel) ACT[this.act.id].cancel(this, this.act);
      this.act = null;
      for (const h of this.m.hitboxes) if (h.owner === this.f) h.dead = true;
      for (const g of this.g) { g.busy = false; g.shake = 0; }
      this.e.glow = 0;
    }
    // ---- per frame ----
    update(dt) {
      const f = this.f, m = this.m;
      this.P = m.opp(f);
      this.t += dt;
      f.pst = f.st; f.st += dt;
      f.passThrough = true;
      this.inv = Math.max(0, this.inv - dt);
      this.stagCd -= dt;
      this.weakT -= dt;
      this.e.flash = Math.max(0, this.e.flash - dt);
      for (const g of this.g) g.flash = Math.max(0, g.flash - dt);
      if (m.as) m.as.angry = U.damp(m.as.angry || 0, this.phase2 ? 1 : 0, 2, dt);
      if (f.state === 'ko') { this.updateDeath(dt); this.sync(dt); return; }
      if (m.phase === 'intro') { this.updateIntro(dt); this.sync(dt); return; }
      if (m.phase === 'ult') { this.updateHeld(dt); return; }
      if (m.phase !== 'fight') { this.updateGloat(dt); this.sync(dt); return; }
      if (f.state !== 'idle') { f.state = 'idle'; f.stun = 0; f.frozen = 0; }
      f.blind = 0; f.floatT = 0; f.crushT = 0; f.sealed = 0;
      this.updateFight(dt);
      this.sync(dt);
    }
    /** the match calls this during someone's ultimate: the eyes are dragged wherever the ultimate puts "them" */
    visual(dt) {
      if (this.m.phase === 'ult') { this.updateHeld(dt); return; }
      this.f.pup.update(dt);
    }
    updateHeld(dt) {
      const f = this.f, e = this.e;
      this.t += dt;
      if (this.act) this.cancel();
      e.x = U.damp(e.x, U.clamp(f.x, 140, this.W - 140), 8, dt);
      e.y = U.damp(e.y, U.clamp(f.y - 58, -620, -110), 8, dt);
      e.blink = U.damp(e.blink, 0.35, 6, dt); e.lx = U.damp(e.lx, 0, 4, dt); e.ly = U.damp(e.ly, 0.5, 4, dt);
      for (const g of this.g) {
        this.moveG(g, e.x + g.side * 170, e.y + 170, 6, dt);
        g.rot = U.damp(g.rot, g.side * 0.9, 5, dt); g.pose = 'open'; g.shake = 0;
      }
      f.pup.place(f.x, f.y, f.facing, false);
      f.pup.update(dt);
      this.wait = 1.0;
    }
    updateIntro(dt) {
      const m = this.m, e = this.e, pt = m.pt;
      e.blink = pt < 1.55 ? 1 : U.damp(e.blink, 0, 6, dt);
      e.lx = Math.sin(this.t * 2) * 0.5;
      for (const g of this.g) {
        if (pt < 1.7) continue;
        this.home(g, dt * 1.6);
        if (pt > 2.3 && pt < 2.7) { g.pose = 'fist'; g.shake = 2; }
        else if (pt >= 2.7) { g.pose = 'open'; g.shake = 0; }
      }
      if (pt > 2.3 && pt - dt <= 2.3) Au().play('crunch', 1);
    }
    updateFight(dt) {
      const e = this.e, P = this.P, m = this.m;
      // the look: always on you
      e.lx = U.damp(e.lx, U.clamp((P.x - e.x) / 500, -1, 1), 6, dt);
      e.ly = U.damp(e.ly, U.clamp((P.y - 60 - e.y) / 400, -1, 1), 6, dt);
      // blinking
      e.bt -= dt;
      if (e.bt <= 0) { e.blink = 1; e.bt = U.rand(2, 4.5); }
      else e.blink = U.damp(e.blink, 0, 14, dt);
      // rage: halfway down, it loses its temper
      if (!this.phase2 && this.f.hp <= this.f.maxHp * 0.5) {
        this.phase2 = true; this.trans = 1.6; this.inv = 1.6;
        this.cancel();
        m.flash('255,120,110', 0.5); m.cam.shake(18);
        m.announce('IT\'S ANGRY', { size: 90, life: 1.6, grad: [[0, '#ffffff'], [1, '#e23b3b']] });
        Au().play('ultStart', 1); Au().play('quake', 0.8);
      }
      if (this.trans > 0) {
        this.trans -= dt;
        e.shake = 5; e.blink = 0;
        for (const g of this.g) { this.moveG(g, e.x + g.side * 260, -330, 4, dt); g.pose = 'fist'; g.shake = 4; g.rot = U.damp(g.rot, g.side * 0.3, 5, dt); }
        if (this.trans <= 0) { e.shake = 0; this.wait = 0.4; }
        return;
      }
      // staggered: everything drops to the floor for a few seconds
      if (this.stagT > 0) {
        this.stagT -= dt;
        e.x = U.damp(e.x, U.clamp(e.x, 200, this.W - 200), 3, dt);
        e.y = U.damp(e.y, -118, 7, dt);
        for (const g of this.g) {
          this.moveG(g, U.clamp(e.x + g.side * 260, 60, this.W - 60), -40, 8, dt);
          g.rot = U.damp(g.rot, g.side * 1.45, 6, dt); g.pose = 'open';
          g.shake = this.stagT < 0.5 ? 3 : 0;
        }
        if (this.stagT <= 0) { this.wait = 0.5; Au().play('whoosh', 0.7); for (const g of this.g) g.shake = 0; }
        return;
      }
      const sp = this.phase2 ? 1.3 : 1;
      // the eyes drift after you (unless a move is using them)
      if (!this.act || !this.act.eyes) {
        e.x = U.damp(e.x, this.W / 2 + (P.x - this.W / 2) * 0.3, 1.2, dt);
        e.y = U.damp(e.y, EYE_Y + Math.sin(this.t * 1.2) * 14, 3, dt);
        e.glow = U.damp(e.glow, 0, 5, dt);
      }
      if (this.act) {
        const a = this.act;
        a.pt = a.t; a.t += dt * sp;
        let done = false;
        try { done = ACT[a.id].update(this, a, dt * sp); } catch (err) { done = true; this.err = err; }
        if (done) {
          for (const g of this.g) g.busy = false;
          this.act = null;
          this.wait = (this.phase2 ? U.rand(0.45, 0.9) : U.rand(0.85, 1.45));
        }
      } else if (P.hp > 0) {
        this.wait -= dt;
        if (this.wait <= 0) this.pick();
      }
      for (const g of this.g) if (!g.busy) this.home(g, dt);
    }
    /** start a given move now (testing) */
    force(id) { this.cancel(); this.last = id; this.act = { id, t: 0, pt: 0 }; ACT[id].start(this, this.act); }
    pick() {
      const opts = Object.keys(ACT).map((id) => ({ id, w: (this.phase2 ? ACT[id].p2w : ACT[id].w) * (id === this.last ? 0.25 : 1) })).filter((o) => o.w > 0);
      let r = Math.random() * opts.reduce((s, o) => s + o.w, 0), id = opts[0].id;
      for (const o of opts) { r -= o.w; if (r <= 0) { id = o.id; break; } }
      this.last = id;
      const a = (this.act = { id, t: 0, pt: 0 });
      ACT[id].start(this, a);
    }
    updateGloat(dt) {
      const e = this.e, won = this.m.winner === this.f;
      if (!won) return;
      this.gloat = 1;
      e.x = U.damp(e.x, this.W / 2, 2, dt); e.y = U.damp(e.y, EYE_Y + Math.sin(this.t * 6) * 10, 4, dt);
      for (const g of this.g) {
        const c = Math.sin(this.t * 7) > 0.6;
        this.moveG(g, e.x + g.side * (c ? 60 : 200), -260, 10, dt);
        g.rot = U.damp(g.rot, -g.side * 0.4, 8, dt); g.pose = 'open';
      }
      if (Math.sin(this.t * 7) > 0.6 && Math.sin((this.t - dt) * 7) <= 0.6) Au().play('palm', 0.5);
    }
    updateDeath(dt) {
      const e = this.e, prev = this.dying;
      this.dying += dt;
      this.act = null;
      e.shake = Math.min(10, this.dying * 6);
      e.y = U.damp(e.y, -280, 2, dt);
      for (const g of this.g) {
        g.y = Math.min(-44, g.y + 600 * dt * Math.min(1, this.dying));
        g.rot = U.damp(g.rot, g.side * 1.5, 3, dt); g.pose = 'open'; g.shake = 2;
        g.alpha = U.clamp(1 - (this.dying - 1.7) / 1, 0, 1);
      }
      if (Math.floor(this.dying * 6) !== Math.floor(prev * 6) && this.dying < 1.5) {
        FX.ring(e.x + U.rand(-140, 140), e.y + U.rand(-60, 60), { r0: 6, r1: 70, life: 0.25, color: V_RGB, w: 5 });
        Au().play('crackle', 0.5);
      }
      if (prev < 1.5 && this.dying >= 1.5) {
        this.popped = true;
        this.m.flash('255,255,255', 0.9); this.m.cam.shake(24);
        for (const k of [-1, 1]) { FX.ring(e.x + k * 74, e.y, { r0: 20, r1: 260, life: 0.45, color: V_RGB, w: 10 }); FX.sparks(e.x + k * 74, e.y, 24, V_RGB); }
        FX.text(e.x, e.y - 120, 'THE BEARER FALLS', '#ffffff', 46);
        Au().play('boom', 1); Au().play('shatter', 1);
      }
    }
    // ---- getting hit ----
    takeHit(h, src, px, py) { return hitBoss(this, h, src, px, py); }
    releaseTS(src) { releaseBoss(this, src); }
    /** hit too hard, too fast: everything drops to the floor for a few seconds */
    stagger() {
      this.stagT = 3.0;
      FX.text(this.e.x, this.e.y - 110, 'STAGGERED!', '#ffffff', 48);
      this.m.cam.shake(12); Au().play('crumble', 0.8);
    }
    get weakFx() { return { x: this.e.x, y: this.e.y }; }
    // ---- drawing ----
    draw(ctx) {
      const f = this.f;
      if (f.kv && f.kv.hide) return;
      // shadows of the gloves on the floor
      for (const g of this.g) {
        if (g.alpha === 0) continue;
        const k = U.clamp(1 - (-g.y) / 600, 0.2, 1);
        ctx.fillStyle = 'rgba(28,27,31,' + 0.18 * k + ')';
        ctx.beginPath(); ctx.ellipse(g.x, 0, 56 * k, 8 * k, 0, 0, TAU); ctx.fill();
      }
      const a = this.act;
      // tells
      if (a && a.mark) {
        const mk = a.mark, w = mk.wide ? 120 : 70;
        ctx.strokeStyle = 'rgba(217,54,43,' + (0.35 + 0.5 * Math.abs(Math.sin(this.t * 14))) + ')'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(mk.x, 0, w * (0.5 + 0.5 * mk.k), 11, 0, 0, TAU); ctx.stroke();
      }
      if (a && a.warn) {
        const wn = a.warn, y = wn.y !== undefined ? wn.y : -46;
        const al = 0.4 + 0.6 * Math.abs(Math.sin(this.t * 16));
        ctx.save(); ctx.globalAlpha = al;
        ctx.fillStyle = '#d9362b'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.translate(wn.x + (wn.punch ? 0 : wn.d * 120), y);
        ctx.scale(wn.d, 1);
        ctx.beginPath(); ctx.moveTo(-30, -22); ctx.lineTo(10, -22); ctx.lineTo(10, -38); ctx.lineTo(44, 0); ctx.lineTo(10, 38); ctx.lineTo(10, 22); ctx.lineTo(-30, 22); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      if (a && ACT[a.id].draw) ACT[a.id].draw(ctx, this, a);
      // the eyes (gone once they've burst)
      if (!this.popped) drawEyes(ctx, this);
      for (const g of this.g) if (g.alpha !== 0) drawGlove(ctx, g, this.phase2);
      if (this.stagT > 0) {
        for (let i = 0; i < 3; i++) { const a2 = this.t * 4 + (i * TAU) / 3; star(ctx, this.e.x + Math.cos(a2) * 150, this.e.y - 90 + Math.sin(a2) * 24, 12, this.t * 6, false); }
      }
    }
  }

  // =====================================================================
  // THE BEARER as a "fighter" the match can hold
  // =====================================================================
  const tmpl = SL.Roster.find((d) => d.id === 'shin') || SL.Roster[0];
  const BEARER_DEF = Object.assign({}, tmpl, {
    id: 'bearer', name: 'THE BEARER', title: 'The Hands That Hold', kanji: '掌', element: 'bearer', elementRGB: V_RGB,
    colors: { main: '#7a5cff', light: '#e4dcff', dark: '#2a1d66' },
    stats: { hp: 3200, speed: 0, jump: 0 },
    abilities: [], parry: null, ambient: null, onHurt: null, onDealHit: null, altHurt: null, unlock: null,
    intro: null, victory: null, fly: null, decor: {},
    bio: 'Nobody knows what it is. Two eyes, two hands, and a stage it keeps for anyone who has won enough to be worth holding.',
  });
  BEARER_DEF.boss = {
    ultK: 2.2,
    install(f, m) { installBoss(f, m, new Bearer(f, m)); },
    camera(f, m, dt) {
      const W = m.arena.width, z = 0.78;
      m.cam.follow(W / 2, -258, z, 4, dt);
    },
    drawBar(ctx, f, m) {
      const B = f.B;
      drawBossBar(ctx, f, {
        color: B && B.phase2 ? '#e23b3b' : '#7a5cff',
        sub: B && B.phase2 ? 'ENRAGED · HIT THE EYES' : 'BOSS · THE EYES ARE ITS WEAK SPOT', angry: B && B.phase2,
        portrait(ctx, x, y) {
          for (const k of [-1, 1]) {
            ctx.fillStyle = '#fffdf8'; ctx.beginPath(); ctx.ellipse(x + k * 17, y, 14, 17, 0, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = B && B.phase2 ? '#e23b3b' : '#7a5cff'; ctx.beginPath(); ctx.arc(x + k * 17 - 3, y + 2, 7, 0, TAU); ctx.fill();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + k * 17 - 3, y + 2, 3.2, 0, TAU); ctx.fill();
          }
        },
      });
    },
  };

  Bosses.add({
    id: 'bearer', name: 'THE BEARER', title: 'The Hands That Hold', need: 5, arena: 'bearer', def: BEARER_DEF,
    reward: 'mano',
    blurb: 'Two giant eyes and a pair of white gloves. It slams, sweeps, flicks stars, grabs and squeezes, punches from off-screen, claps, and stares lasers along the floor. Halfway down it loses its temper. The eyes are the weak spot; hit it hard enough, fast enough, and it drops to the floor dazed.',
    preview(ctx, x, y, s, t, locked) {
      const fake = { t, phase2: false, gloat: 0, stagT: 0, dying: 0, f: { state: 'idle' }, e: { x: 0, y: 0, lx: Math.sin(t) * 0.6, ly: 0.3, blink: (t % 4) > 3.85 ? 1 : 0, flash: 0, glow: 0, shake: 0 } };
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      if (locked) ctx.filter = 'brightness(0)';
      drawEyes(ctx, fake);
      for (const side of [-1, 1]) drawGlove(ctx, { side, x: side * 250, y: 170 + Math.sin(t * 1.5 + side) * 12, rot: side * 0.15, pose: 'open', flash: 0, sc: 1 }, false);
      ctx.restore();
    },
  });
  // the next ones are coming: shown as locked slots
  SL.Bosses.FUTURE = [15];

  // for the other bosses (bosses-*.js) and anything that borrows the Bearer's look
  Bosses.kit = { installBoss, hitBoss, releaseBoss, drawBossBar, star, mix, tmpl };
  Bosses.art = { drawGlove, drawEyes, star, V_RGB, GS, POSE };
})();
