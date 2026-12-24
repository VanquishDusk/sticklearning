/* =====================================================================
   Stick Legends — kill animations
   When a fighter lands the final blow, they finish the foe in their own
   style (a quick one every match). In the Grand Final it becomes a
   longer, fatal and dramatic cinematic.
   Each: { update(k, dt, m) -> done }. k = { f: winner, o: loser, t, d, epic }.
   The loser is drawn through o.kv (see drawKilled in fighter.js):
   hide, alpha, sil/silA (tint), cuts/sep/prot/drop (pieces), sx/sy/rot (squash), slices.
   ===================================================================== */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const INK = SL.INK, TAU = Math.PI * 2;
  const TMP = new Array(14).fill(0);
  const KNEEL = P(0.4, 0.4, 1.2, 0.6, 0.3, 0.4, 1.4, -1.5, 0.05, -1.65);
  const SLUMP = P(0.7, 0.6, 0.2, 0.3, -0.1, 0.4, 1.4, -1.5, 0.05, -1.65);
  const WRITHE = P(-0.3, -0.5, 2.6, 0.6, 2.3, 0.8, 0.5, -0.6, -0.4, -0.3);
  const ARMS_UP = P(-0.2, -0.5, 2.9, 0.3, 2.7, 0.3, 0.3, -0.3, -0.3, -0.2);

  // ---------------- shared helpers ----------------
  const at = (k, t) => k.pt < t && k.t >= t;
  const span = (k, a, b) => U.clamp((k.t - a) / (b - a), 0, 1);
  /** simple gravity for a fighter the kill is holding */
  function fall(f, dt, m) {
    if (f.y < 0 || f.vy < 0) {
      f.vy += 2600 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vx = U.damp(f.vx, 0, 1.5, dt);
      if (f.y >= 0) { f.y = 0; f.vy = 0; FX.dust(f.x, 0, 5); }
    } else { f.vx = U.damp(f.vx, 0, 8, dt); f.x += f.vx * dt; }
    f.x = U.clamp(f.x, 60, m.arena.width - 60);
    f.onGround = f.y >= 0;
  }
  /** the loser: tumbling while airborne, then the given pose on the floor */
  function victim(k, dt, m, pose, kk) {
    const o = k.o;
    fall(o, dt, m);
    if (!o.onGround) {
      SL.copyPose(TMP, PO.launched);
      k.spin += dt * 5 * k.sd;
      TMP[10] = k.spin;
      o.pup.set(TMP, 20);
    } else { k.spin = 0; o.pup.set(pose || PO.hurt, kk || 12); }
  }
  /** the winner: lands, faces the victim, takes a pose */
  function winner(k, dt, m, pose, kk) {
    const f = k.f;
    fall(f, dt, m);
    if (pose) f.pup.set(pose, kk || 14);
  }
  function faceVictim(k) { k.f.facing = U.sign(k.o.x - k.f.x) || k.f.facing; k.o.facing = -k.f.facing; }
  /** random points along the body's limbs */
  function bodyPts(o, n) {
    const J = o.pup.J, S = [[J.neck, J.hip], [J.sh, J.eF], [J.eF, J.hF], [J.sh, J.eB], [J.eB, J.hB], [J.hip, J.kF], [J.kF, J.fF], [J.hip, J.kB], [J.kB, J.fB], null];
    const out = [];
    for (let i = 0; i < n; i++) {
      const s = S[(Math.random() * S.length) | 0];
      if (!s) { const a = Math.random() * TAU, r = Math.random() * 14 * J.s; out.push({ x: J.head.x + Math.cos(a) * r, y: J.head.y + Math.sin(a) * r }); continue; }
      const u = Math.random();
      out.push({ x: U.lerp(s[0].x, s[1].x, u), y: U.lerp(s[0].y, s[1].y, u) });
    }
    return out;
  }
  function focus(m, x, y, z, kk) { m.focus = { x, y, z, k: kk || 5 }; }
  function epicStart(k, m, dark, tint, tintA) {
    m.gradeT.dark = dark;
    if (tint) { m.grade.tint = tint; m.gradeT.tintA = tintA || 0.25; }
  }
  /** a generic world entity for one-off kill visuals */
  class Prop {
    constructor(draw, update, layer) { this.kind = 'fx'; this.layer = layer || 'front'; this.t = 0; this.dead = false; this.drawFn = draw; this.updateFn = update; }
    update(dt, m) { this.t += dt; if (this.updateFn) this.updateFn(this, dt, m); }
    draw(ctx, m) { this.drawFn(ctx, this, m); }
  }
  function ash(pts, wind, dark) {
    for (const p of pts) {
      FX.add({ type: 'smoke', x: p.x, y: p.y, vx: (wind || 0) * U.rand(0.5, 1.2) + U.rand(-40, 40), vy: U.rand(-80, 20), drag: 1.2, life: U.rand(0.8, 1.6), size: U.rand(3, 6), size1: U.rand(8, 14), color: dark || '60,56,58', add: false, alpha: 0.75, layer: 1 });
    }
  }

  const KILLS = (SL.Kills = SL.Kills || {});

  // =====================================================================
  // FLARIS — burn
  // =====================================================================
  KILLS.flaris = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        faceVictim(k);
        victim(k, dt, m, Math.floor(k.t * 7) % 2 ? WRITHE : PO.hurt2);
        winner(k, dt, m, k.t < 0.25 ? K.ember0 : k.t < 1.3 ? K.ember1 : K.victory);
        if (at(k, 0.25)) { FX.fireBurst(o.x, o.y - 60, 16, 500, 1); Au().play('fire', 1.2); m.cam.shake(8); }
        if (k.t > 0.25 && k.t < 1.25) {
          for (const p of bodyPts(o, 3)) FX.flame(p.x, p.y, 0.8, U.rand(-30, 30), U.rand(-160, -60));
          o.kv.sil = INK; o.kv.silA = span(k, 0.3, 1.1) * 0.92;
          o.kv.shake = 0.6;
        }
        if (at(k, 1.25)) {
          ash(bodyPts(o, 60), 60);
          FX.embers(o.x, o.y - 60, 20, 60);
          FX.decal(o.x, 0, 70, 'scorch', 8);
          o.kv.hide = true;
          Au().play('crumble', 1);
        }
        focus(m, (f.x + o.x) / 2, -100, 1.5);
        return k.t >= 2.0;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        faceVictim(k);
        if (at(k, 0.01)) epicStart(k, m, 0.55);
        victim(k, dt, m, KNEEL);
        // gather the fire
        if (k.t < 1.2) {
          winner(k, dt, m, k.t < 0.5 ? K.idle : K.ember0, 10);
          if (k.t > 0.5) for (let i = 0; i < 3; i++) { const a = Math.random() * TAU, r = U.rand(60, 140), J = f.pup.J; FX.add({ type: 'fire', x: J.hF.x + Math.cos(a) * r, y: J.hF.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, life: 0.3, size: 12, size1: 3 }); }
          if (at(k, 0.5)) Au().play('charge', 0.8);
          focus(m, f.x, f.y - 90, 1.5, 4);
          return false;
        }
        // the pyre: a column of fire swallows them
        if (k.t < 2.6) {
          winner(k, dt, m, K.pillar1 || K.ember1, 18);
          if (at(k, 1.2)) { m.flash('255,170,60', 0.7); m.cam.shake(24); Au().play('boom', 1.2); Au().play('fire', 1.4); m.grade.tint = '255,150,60'; m.gradeT.tintA = 0.3; }
          for (let i = 0; i < 7; i++) FX.flame(o.x + U.rand(-70, 70), U.rand(-20, -40), U.rand(1.4, 2.4), U.rand(-40, 40), U.rand(-900, -500));
          if (Math.random() < 0.3) FX.fireBurst(o.x, U.rand(-300, -60), 6, 400, 1);
          o.kv.sil = INK; o.kv.silA = span(k, 1.3, 2.3);
          o.kv.shake = 0.8;
          if (Math.random() < 0.3) Au().play('fire', 0.6);
          m.cam.shake(5);
          focus(m, o.x, -200, 0.95, 4);
          return false;
        }
        // a charred statue... then gone in the wind
        o.kv.shake = 0;
        o.kv.silA = 1;
        m.gradeT.tintA = 0;
        if (k.t < 3.3) {
          winner(k, dt, m, K.idle, 6);
          if (Math.random() < 0.4) FX.add({ type: 'smoke', x: o.x + U.rand(-20, 20), y: o.y - U.rand(20, 110), vy: -60, life: 1.2, size: 6, size1: 20, color: '90,86,84', add: false, alpha: 0.5 });
          focus(m, o.x, -80, 1.6, 3);
          return false;
        }
        if (at(k, 3.3)) { f.facing = -f.facing; Au().play('clang', 0.4); }
        winner(k, dt, m, K.victory, 6);
        if (at(k, 3.45)) { ash(bodyPts(o, 120), -k.sd * -260); FX.embers(o.x, o.y - 70, 30, 80); FX.decal(o.x, 0, 90, 'scorch', 10); o.kv.hide = true; Au().play('crumble', 1.2); Au().play('whoosh', 0.8); }
        focus(m, (f.x + o.x) / 2, -110, 1.2, 3);
        return k.t >= 4.6;
      },
    },
  };

  // =====================================================================
  // CRYONYX — freeze and shatter
  // =====================================================================
  function iceCuts(o) {
    return new Prop((ctx, p) => {
      const c = o.center(), n = Math.min(9, Math.floor(p.t / 0.045) + 1);
      ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const a = (i * 2.399) % Math.PI, L = 90;
        const x0 = c.x + Math.cos(a) * L, y0 = c.y + Math.sin(a) * L * 1.3, x1 = c.x - Math.cos(a) * L, y1 = c.y - Math.sin(a) * L * 1.3;
        for (const [w, col] of [[5, INK], [2.4, '#ffffff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
      }
    }, (p) => { if (p.t > 0.5) p.dead = true; });
  }
  KILLS.cryonyx = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        faceVictim(k);
        if (at(k, 0.01)) { o.iced = true; FX.iceBurst(o.x, o.y - 60, 14, 300); FX.frostMist(o.x, o.y - 60, 10, 50); Au().play('freeze'); }
        // hangs in the ice for a beat, then the block drops
        if (k.t > 0.25) fall(o, dt, m);
        if (at(k, 0.3)) o.vy = Math.max(0, o.vy);
        winner(k, dt, m, k.t < 0.5 ? K.s1b : k.t < 1.15 ? K.sheath : K.victory, 8);
        if (at(k, 1.15)) {
          o.iced = false;
          o.kv.hide = true;
          FX.iceBurst(o.x, o.y - 60, 40, 700, 1.4);
          FX.frostMist(o.x, o.y - 50, 16, 70);
          m.flash('220,240,255', 0.5);
          m.cam.shake(14);
          Au().play('shatter', 1.3);
          Au().play('block', 0.5);
        }
        focus(m, (f.x + o.x) / 2, -100, 1.5);
        return k.t >= 1.9;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        if (at(k, 0.01)) { epicStart(k, m, 0.35, '170,215,255', 0.35); }
        if (k.t < 1.0) faceVictim(k);
        victim(k, dt, m, KNEEL);
        if (at(k, 0.4)) { o.iced = true; FX.iceBurst(o.x, o.y - 60, 24, 400); FX.frostMist(o.x, o.y - 60, 20, 80); Au().play('freeze', 1.2); }
        if (k.t < 0.9) { winner(k, dt, m, K.iaiA, 10); focus(m, o.x, -90, 1.5, 4); return false; }
        // one draw: he is suddenly behind them
        if (at(k, 0.9)) {
          f.ghost(0.3);
          const x0 = f.x;
          f.x = U.clamp(o.x + k.sd * 150, 80, m.arena.width - 80);
          f.y = 0;
          f.facing = -k.sd;
          FX.add({ type: 'line', x: x0, y: -70, rot: x0 < f.x ? 0 : Math.PI, len: Math.abs(f.x - x0), life: 0.5, size: 7, color: '255,255,255', add: false });
          FX.slash(o.x, -70, { r: 110, a0: -0.4, a1: 0.4, dir: k.sd, color: '200,235,255', w: 12, life: 0.4 });
          m.flash('255,255,255', 0.6);
          Au().play('slash', 1.3);
          Au().play('teleport');
        }
        // the world holds its breath
        if (Math.random() < dt * 30) FX.add({ type: 'flake', x: o.x + U.rand(-500, 500), y: U.rand(-520, -300), vx: U.rand(-15, 15), vy: U.rand(30, 60), life: 4, size: U.rand(1.5, 3), color: '255,255,255', add: false });
        if (k.t < 2.5) { winner(k, dt, m, K.iaiB, 6); focus(m, (f.x + o.x) / 2, -90, 1.2, 2); return false; }
        winner(k, dt, m, K.sheath, 3);
        if (at(k, 2.95)) { Au().play('block', 0.7); m.addEnt(iceCuts(o)); }
        if (at(k, 3.45)) {
          o.iced = false;
          o.kv.hide = true;
          for (let i = 0; i < 3; i++) FX.iceBurst(o.x, o.y - 30 - i * 40, 40, 900, 1.6);
          FX.frostMist(o.x, o.y - 60, 30, 120);
          m.flash('255,255,255', 1);
          m.cam.shake(30);
          m.impact(o.x, o.y - 60, 0.1);
          Au().play('shatter', 1.6);
          Au().play('ice', 1.2);
        }
        focus(m, (f.x + o.x) / 2, -100, k.t < 3.45 ? 1.4 : 1.1, 3);
        return k.t >= 4.6;
      },
    },
  };

  // =====================================================================
  // VOLT — struck down
  // =====================================================================
  function xray(o, k) {
    o.kv.sil = Math.floor(k.t * 22) % 2 ? '#ffffff' : INK;
    o.kv.silA = 0.85;
    o.kv.shake = 1.2;
  }
  KILLS.volt = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        faceVictim(k);
        const zapped = k.t > 0.3 && k.t < 0.9;
        victim(k, dt, m, k.t < 0.9 ? (zapped ? WRITHE : PO.hurt) : PO.down, k.t < 0.9 ? 20 : 8);
        winner(k, dt, m, k.t < 0.3 ? K.idle : k.t < 1.0 ? K.point : K.victory, 12);
        if (at(k, 0.3)) {
          FX.arc(o.x + U.rand(-40, 40), -900, o.x, o.y - 70, { life: 0.35, w: 12, color: '255,226,60', branch: 4 });
          FX.arc(o.x, -900, o.x, o.y - 70, { life: 0.3, w: 6, color: '255,255,255', branch: 2 });
          FX.boltBurst(o.x, o.y - 60, 18, 500, 1.2);
          m.flash('255,240,150', 0.8);
          m.cam.shake(18);
          Au().play('thunder', 1.2);
        }
        if (zapped) { xray(o, k); if (Math.random() < 0.5) FX.arc(o.x + U.rand(-30, 30), o.y - U.rand(20, 120), o.x + U.rand(-60, 60), o.y - U.rand(0, 120), { life: 0.08, w: 3, color: '255,226,60' }); if (Math.random() < 0.15) Au().play('crackle', 0.6); }
        if (at(k, 0.9)) { o.kv.sil = INK; o.kv.silA = 0.8; o.kv.shake = 0; FX.decal(o.x, 0, 80, 'scorch', 10); }
        if (k.t > 0.9 && Math.random() < 0.4) FX.add({ type: 'smoke', x: o.x + U.rand(-40, 40), y: o.y - U.rand(5, 25), vy: -70, life: 1.1, size: 5, size1: 16, color: '120,116,112', add: false, alpha: 0.5 });
        focus(m, (f.x + o.x) / 2, -100, 1.5);
        return k.t >= 1.9;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        faceVictim(k);
        if (at(k, 0.01)) epicStart(k, m, 0.85);
        winner(k, dt, m, k.t < 0.6 ? K.idle : k.t < 2.4 ? (K.ultSky || K.point) : K.victory, 10);
        // lifted by the storm
        if (k.t < 1.9) {
          if (k.t > 0.4) {
            o.vy = 0; o.vx = 0;
            o.y = U.damp(o.y, -150, 2, dt);
            o.onGround = false;
            o.pup.set(Math.floor(k.t * 9) % 2 ? WRITHE : PO.hurt2, 24);
            o.kv.shake = 0.8;
            if (Math.random() < 0.5) FX.arc(o.x + U.rand(-200, 200), 0, o.x, o.y - 60, { life: 0.1, w: 3, color: '255,226,60' });
          } else victim(k, dt, m, PO.hurt);
          for (const tt of [0.9, 1.2, 1.5]) if (at(k, tt)) { FX.arc(o.x + U.rand(-30, 30), -900, o.x, o.y - 60, { life: 0.2, w: 5, color: '255,226,60', branch: 2 }); m.flash('255,240,150', 0.3); xray(o, k); Au().play('zap', 1); }
          if (k.t > 0.9) xray(o, k);
          focus(m, (f.x + o.x) / 2, -170, 1.0, 3);
          return false;
        }
        // the colossal bolt
        if (at(k, 1.9)) {
          const x = o.x;
          m.addEnt(new Prop((ctx, p) => {
            const a = 1 - p.t / 0.8, w = 140 * (1 - p.t / 1.1);
            if (a <= 0) return;
            ctx.globalAlpha = a;
            ctx.fillStyle = INK; ctx.fillRect(x - w / 2 - 8, -1200, w + 16, 1200);
            ctx.fillStyle = '#ffe23c'; ctx.fillRect(x - w / 2, -1200, w, 1200);
            ctx.fillStyle = '#ffffff'; ctx.fillRect(x - w / 4, -1200, w / 2, 1200);
            ctx.globalAlpha = 1;
          }, (p) => { if (p.t > 0.8) p.dead = true; if (Math.random() < 0.7) FX.arc(x + U.rand(-90, 90), U.rand(-600, -100), x + U.rand(-250, 250), U.rand(-400, 0), { life: 0.1, w: 4, color: '255,226,60' }); }));
          o.kv.hide = true;
          m.flash('255,255,255', 1);
          m.impact(x, -120, 0.12);
          m.cam.shake(34);
          m.cam.zoomPunch(0.12);
          FX.boltBurst(x, -20, 40, 900, 2);
          FX.ring(x, -4, { r0: 20, r1: 420, life: 0.5, color: '255,226,60', w: 10, flat: 0.25 });
          FX.decal(x, 0, 160, 'scorch', 14);
          FX.decal(x, 0, 120, 'crack', 14);
          Au().play('thunder', 1.6);
          Au().play('boom', 1.2);
        }
        if (k.t > 2.2 && k.t < 3.6 && Math.random() < 0.7) ash([{ x: o.x + U.rand(-30, 30), y: U.rand(-160, -10) }], 0, '90,86,84');
        focus(m, (f.x + o.x) / 2, -150, 0.95, 3);
        return k.t >= 4.2;
      },
    },
  };

  // =====================================================================
  // GRUDU — turned to stone
  // =====================================================================
  const STONE = '#8d8478';
  KILLS.grudu = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        faceVictim(k);
        victim(k, dt, m, k.t < 0.3 ? PO.hurt : KNEEL, 10);
        winner(k, dt, m, k.t < 0.3 ? K.stomp0 : k.t < 1.2 ? K.stomp1 : k.t < 1.4 ? K.hook0 : K.hook1, 16);
        if (at(k, 0.3)) { FX.decal(f.x, 0, 90, 'crack', 6); FX.dust(f.x, 0, 12); m.cam.shake(12); Au().play('quake', 0.8); }
        if (k.t > 0.35 && k.t < 1.0) {
          o.kv.sil = STONE; o.kv.silA = span(k, 0.35, 0.95);
          if (Math.random() < 0.5) FX.debris(o.x + U.rand(-20, 20), o.y - U.rand(0, 100), 1, '141,132,120');
          if (at(k, 0.4)) Au().play('rock', 1);
        }
        if (at(k, 1.4)) {
          o.kv.hide = true;
          for (const p of bodyPts(o, 4)) FX.rockBurst(p.x, p.y, 6, 500, 0.8);
          FX.dust(o.x, 0, 16);
          m.cam.shake(16);
          Au().play('crumble', 1.3);
          Au().play('heavy', 1);
        }
        focus(m, (f.x + o.x) / 2, -100, 1.5);
        return k.t >= 2.1;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, EK = SL.EarthKit;
        faceVictim(k);
        if (at(k, 0.01)) epicStart(k, m, 0.5);
        victim(k, dt, m, KNEEL, 8);
        const d = k.d;
        if (at(k, 0.3)) { FX.decal(o.x, 0, 140, 'crack', 12); m.cam.shake(10); Au().play('quake', 1); }
        // two slabs of the mountain rise either side, then clap shut
        if (at(k, 0.7)) {
          d.x = o.x; d.rise = 0; d.gap = 150; d.sink = 0; d.grave = 0;
          d.ent = m.addEnt(new Prop((ctx, p) => {
            const h = 340 * d.rise, sinkY = d.sink * 380;
            if (h > 2 && d.sink < 1) {
              ctx.save();
              ctx.beginPath(); ctx.rect(d.x - 600, -1200, 1200, 1200); ctx.clip();
              for (const s of [-1, 1]) EK.drawSlab(ctx, d.x + s * (d.gap + 36), -h / 2 + sinkY, 78, h, s * 0.03);
              ctx.restore();
            }
            if (d.grave > 0) {
              const gh = 130 * d.grave, gx = d.x, gy = 0;
              ctx.save();
              ctx.beginPath(); ctx.rect(gx - 200, -400, 400, 400); ctx.clip();
              ctx.fillStyle = STONE; ctx.strokeStyle = INK; ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(gx - 46, gy + 130 - gh);
              ctx.lineTo(gx - 46, gy - gh + 40);
              ctx.arc(gx, gy - gh + 40, 46, Math.PI, 0);
              ctx.lineTo(gx + 46, gy + 130 - gh);
              ctx.closePath(); ctx.fill(); ctx.stroke();
              ctx.lineWidth = 3;
              ctx.beginPath(); ctx.moveTo(gx, gy - gh + 30); ctx.lineTo(gx, gy - gh + 80); ctx.moveTo(gx - 16, gy - gh + 46); ctx.lineTo(gx + 16, gy - gh + 46); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(gx + 20, gy - gh + 10); ctx.lineTo(gx + 10, gy - gh + 30); ctx.lineTo(gx + 22, gy - gh + 44); ctx.stroke();
              ctx.restore();
            }
          }, null, 'front'));
          Au().play('rock', 1.2);
        }
        if (k.t < 0.7) { winner(k, dt, m, K.lift || K.palmUp, 12); focus(m, o.x, -120, 1.3, 4); return false; }
        if (k.t < 1.4) {
          winner(k, dt, m, K.lift || K.palmUp, 12);
          d.rise = U.ease.out ? U.ease.out(span(k, 0.7, 1.15)) : span(k, 0.7, 1.15);
          if (Math.random() < 0.6) FX.debris(o.x + U.rand(-200, 200), -10, 1, '141,132,120');
          m.cam.shake(5);
          focus(m, o.x, -170, 1.0, 4);
          return false;
        }
        if (k.t < 1.55) { d.gap = U.lerp(150, 4, span(k, 1.4, 1.55)); winner(k, dt, m, K.smash || K.hammer1, 30); return false; }
        if (at(k, 1.55)) {
          d.gap = 4;
          o.kv.hide = true;
          m.hitstop = 0.16;
          m.flash('255,255,255', 0.8);
          m.cam.shake(34);
          m.impact(o.x, -150, 0.1);
          FX.debris(o.x, -170, 24, '141,132,120');
          FX.rockBurst(o.x, -200, 14, 700, 1.2);
          FX.dust(o.x, 0, 24);
          Au().play('heavy', 1.6);
          Au().play('crumble', 1.2);
        }
        // the earth swallows them
        if (k.t < 2.9) {
          d.sink = span(k, 1.9, 2.8);
          if (k.t > 1.9) { m.cam.shake(6); if (Math.random() < 0.5) FX.dust(o.x + U.rand(-120, 120), 0, 2); if (at(k, 1.95)) Au().play('quake', 1.2); }
          winner(k, dt, m, K.idle, 6);
          focus(m, o.x, -150, 1.05, 3);
          return false;
        }
        d.grave = span(k, 3.0, 3.5);
        if (at(k, 3.0)) { Au().play('rock', 0.8); FX.dust(o.x, 0, 10); }
        if (at(k, 3.7)) f.facing = -f.facing;
        winner(k, dt, m, k.t < 3.7 ? K.idle : K.victory, 6);
        focus(m, (f.x + o.x) / 2, -110, 1.25, 3);
        return k.t >= 4.6;
      },
    },
  };

  // =====================================================================
  // ECHO — shattered by sound
  // =====================================================================
  const PINK = '255,95,176';
  KILLS.echo = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        faceVictim(k);
        victim(k, dt, m, PO.hurt2, 12);
        winner(k, dt, m, k.t < 0.2 ? K.inhale : k.t < 1.1 ? K.scream : K.victory, 14);
        if (at(k, 0.2)) { Au().play('scream', 1); m.cam.shake(10); }
        if (k.t > 0.2 && k.t < 1.05) {
          const J = f.pup.J;
          if (Math.random() < 0.5) FX.add({ type: 'arcwave', x: J.head.x + f.facing * 20, y: J.head.y, vx: f.facing * 700, rot: f.facing > 0 ? 0 : Math.PI, len: 1.4, life: 0.4, size: 20, size1: 90, color: PINK, add: false });
          o.kv.sil = '#ff5fb0'; o.kv.silA = 0.25 + 0.45 * span(k, 0.2, 1.0) + 0.15 * Math.sin(k.t * 40);
          o.kv.slices = 2 + 10 * span(k, 0.4, 1.05);
          m.cam.shake(3);
        }
        if (at(k, 1.05)) {
          o.kv.hide = true;
          FX.soundBurst(o.x, o.y - 60, 24, PINK, 1.6);
          if (SL.EchoKit) SL.EchoKit.notes(o.x, o.y - 70, 8, 260);
          for (const p of bodyPts(o, 30)) FX.add({ type: 'line', x: p.x, y: p.y, rot: Math.random() < 0.5 ? 0 : Math.PI, len: 18, vx: U.rand(-500, 500), life: 0.5, size: 3, color: Math.random() < 0.5 ? PINK : '28,27,31', add: false });
          m.flash('255,190,220', 0.5);
          Au().play('shatter', 0.8);
          Au().play('bass', 0.8);
        }
        focus(m, (f.x + o.x) / 2, -100, 1.5);
        return k.t >= 1.8;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        faceVictim(k);
        if (at(k, 0.01)) epicStart(k, m, 0.75);
        victim(k, dt, m, KNEEL, 8);
        // silence, three heartbeats
        if (k.t < 2.3) {
          winner(k, dt, m, K.phones, 8);
          for (const tt of [0.7, 1.3, 1.9]) if (at(k, tt)) { Au().play('beat', 1.2); FX.ring(o.x, o.y - 60, { r0: 10, r1: 140, life: 0.5, color: PINK, w: 5 }); m.cam.zoomPunch(0.03); }
          focus(m, (f.x + o.x) / 2, -100, 1.35, 3);
          return false;
        }
        // the loudest scream ever heard
        winner(k, dt, m, k.t < 2.8 ? K.inhale : k.t < 4.0 ? K.scream : K.idle, 12);
        if (at(k, 2.3)) Au().play('whoosh', 0.8);
        if (at(k, 2.8)) { Au().play('scream', 1.6); Au().play('bass', 1.2); m.flash('255,190,220', 0.6); m.gradeT.dark = 0.35; }
        if (k.t > 2.8 && k.t < 3.9) {
          const J = f.pup.J;
          for (let i = 0; i < 2; i++) FX.add({ type: 'arcwave', x: J.head.x + f.facing * 20, y: J.head.y, vx: f.facing * 900, rot: f.facing > 0 ? 0 : Math.PI, len: 1.6, life: 0.5, size: 30, size1: 220, color: Math.random() < 0.5 ? PINK : '255,255,255', add: false });
          if (SL.Arenas.wave && Math.random() < 0.2) SL.Arenas.wave(m.as, o.x, 60, { len: 200, speed: 30, decay: 1.2 });
          o.kv.sil = '#ff5fb0'; o.kv.silA = 0.4 + 0.5 * span(k, 2.8, 3.7);
          o.kv.slices = 4 + 40 * span(k, 3.0, 3.9);
          o.kv.alpha = 1 - span(k, 3.5, 3.9);
          m.cam.shake(9);
        }
        if (at(k, 3.9)) {
          o.kv.hide = true;
          FX.soundBurst(o.x, o.y - 60, 40, PINK, 2.4);
          FX.ring(o.x, o.y - 60, { r0: 20, r1: 600, life: 0.6, color: PINK, w: 10 });
          m.gradeT.dark = 0.75;
          Au().play('shatter', 1);
        }
        // and then, one note
        if (at(k, 4.4) && SL.EchoKit) FX.add({ type: 'note', x: o.x, y: o.y - 200, vy: 40, life: 1.2, size: 12, color: PINK, add: false });
        focus(m, (f.x + o.x) / 2, -110, 1.1, 3);
        return k.t >= 5.0;
      },
    },
  };

  // =====================================================================
  // SIKLE — one red line
  // =====================================================================
  const RED = '224,40,61';
  function redPool(x) { FX.decal(x, 0, 70, 'scorch', 12); for (let i = 0; i < 14; i++) FX.add({ type: 'glow', x: x + U.rand(-30, 30), y: U.rand(-100, -20), vx: U.rand(-120, 120), vy: U.rand(-200, 0), ay: 900, life: 0.7, size: 4, size1: 2, color: RED, add: false, floor: -2 }); }
  KILLS.sikle = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        victim(k, dt, m, PO.hurt, 8);
        if (at(k, 0.12)) { FX.cutBurst(f.x, f.y - 60, 8, 1); f.pup.alpha = 0; Au().play('teleport'); }
        if (at(k, 0.32)) {
          const side = k.sd;
          f.x = U.clamp(o.x + side * 130, 80, m.arena.width - 80);
          f.y = 0;
          f.facing = side; // his back to them
          f.pup.alpha = 1;
          f.ghost(0.25);
          FX.slash(o.x, o.y - 62, { r: 90, a0: -2.4, a1: 0.7, dir: -side, color: RED, w: 14, life: 0.35 });
          Au().play('slice', 1.3);
          m.flash('255,200,200', 0.35);
        }
        if (k.t > 0.32) winner(k, dt, m, K.turned || K.victory, 18);
        else winner(k, dt, m, null);
        if (at(k, 0.85)) { o.kv.cuts = [-0.65]; o.kv.sep = 0; FX.add({ type: 'line', x: o.x - 110 * 0.6, y: o.y - 58 - 110 * 0.8, rot: Math.atan2(0.8, 0.6), len: 220, life: 0.3, size: 4, color: RED, add: false }); FX.cutBurst(o.x, o.y - 60, 14, 1.3); redPool(o.x); Au().play('slice', 0.8); }
        if (k.t > 0.85) { o.kv.sep = 40 * span(k, 0.85, 1.25); o.kv.drop = 90 * span(k, 1.0, 1.4); o.kv.prot = 0.7 * span(k, 0.9, 1.4); o.kv.alpha = 1 - span(k, 1.45, 1.95); }
        focus(m, (f.x + o.x) / 2, -100, 1.5);
        if (k.t >= 1.95) { o.kv.hide = true; return true; }
        return false;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        if (at(k, 0.01)) { epicStart(k, m, 0.92, RED, 0.25); Au().stopMusic(0.1); }
        victim(k, dt, m, PO.hurt, 6);
        if (k.t < 0.5) { winner(k, dt, m, K.idle); faceVictim(k); focus(m, (f.x + o.x) / 2, -100, 1.3, 3); return false; }
        // a hundred cuts, from everywhere
        if (k.t < 2.1) {
          const n = Math.floor((k.t - 0.5) / 0.11);
          if (n !== k.d.n) {
            k.d.n = n;
            const side = n % 2 ? 1 : -1;
            f.x = U.clamp(o.x + side * U.rand(90, 170), 80, m.arena.width - 80);
            f.y = -U.rand(0, 90);
            f.vy = 0;
            f.facing = -side;
            f.ghost(0.2);
            f.pup.snap(n % 2 ? K.cut1 : K.back1);
            const a = U.rand(-1.4, 1.4);
            FX.add({ type: 'line', x: o.x - Math.cos(a) * 140, y: o.y - 60 - Math.sin(a) * 140, rot: a, len: 280, life: 0.25, size: 5, color: Math.random() < 0.7 ? RED : '255,255,255', add: false });
            o.hitShake = 0.08;
            FX.cutBurst(o.x, o.y - 60, 2, 0.6);
            Au().play('slice', 0.7);
          }
          focus(m, o.x, -90, 1.4, 6);
          return false;
        }
        // he lands, his back to them, and flicks the blade clean
        if (at(k, 2.1)) { f.x = U.clamp(o.x - k.sd * 170, 80, m.arena.width - 80); f.y = 0; f.facing = -k.sd; f.pup.alpha = 1; }
        winner(k, dt, m, k.t < 2.7 ? K.cut1 : K.turned || K.victory, 8);
        if (at(k, 2.6)) { const J = f.pup.J; for (let i = 0; i < 8; i++) FX.add({ type: 'glow', x: J.hF.x, y: J.hF.y, vx: f.facing * U.rand(100, 400), vy: U.rand(-200, 50), ay: 900, life: 0.6, size: 3, size1: 1, color: RED, add: false, floor: -2 }); Au().play('swing', 0.5); }
        if (at(k, 3.1)) Au().play('knife', 0.9);
        // ...and everything falls apart
        if (at(k, 3.3)) { o.kv.cuts = [0.5, -0.7, 1.45]; o.kv.sep = 0; FX.cutBurst(o.x, o.y - 60, 30, 1.8); redPool(o.x); FX.decal(o.x, 0, 120, 'scorch', 14); m.flash('255,60,80', 0.4); m.cam.shake(14); Au().play('slice', 1.4); Au().play('heavy', 0.6); }
        if (k.t > 3.3) { o.kv.sep = 30 * span(k, 3.3, 3.9); o.kv.drop = 70 * span(k, 3.4, 3.9); o.kv.prot = 0.5 * span(k, 3.35, 3.9); o.kv.alpha = 1 - span(k, 3.9, 4.5); }
        focus(m, (f.x + o.x) / 2, -100, 1.25, 3);
        if (k.t >= 4.6) { o.kv.hide = true; return true; }
        return false;
      },
    },
  };

  // =====================================================================
  // RUCKET — lights out
  // =====================================================================
  function tracer(f, o, hand) {
    const J = f.pup.J, h = hand === 'B' ? J.hB : J.hF, c = o.center();
    const ty = c.y + U.rand(-40, 30), a = Math.atan2(ty - h.y, c.x - h.x);
    FX.add({ type: 'line', x: h.x, y: h.y, rot: a, len: Math.hypot(c.x - h.x, ty - h.y), life: 0.05, size: 3, color: '255,214,80', add: false });
    if (SL.GunKit) { SL.GunKit.flash(h.x, h.y, a, false); SL.GunKit.casing(h.x, h.y, -f.facing * 120); }
    FX.sparks(c.x, ty, 3, '255,214,80');
    o.hitShake = 0.06;
    Au().play('gun', 0.7);
  }
  function kaboom(m, x, y, r) {
    FX.fireBurst(x, y, Math.round(r / 5), r * 4, r / 60);
    FX.ring(x, y, { r0: 10, r1: r * 2, life: 0.35, color: '255,214,80', w: 8 });
    FX.ring(x, y, { r0: 10, r1: r * 1.4, life: 0.3, color: '255,255,255', w: 5 });
    FX.debris(x, Math.min(0, y + 40), 8, '120,110,100');
    if (y > -60) FX.decal(x, 0, r, 'scorch', 10);
    m.cam.shake(8 + r * 0.08);
    Au().play('boom', 0.6 + r / 200);
  }
  KILLS.rucket = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        faceVictim(k);
        victim(k, dt, m, Math.floor(k.t * 14) % 2 ? PO.hurt : PO.hurt2, 30);
        if (k.t < 0.7) {
          winner(k, dt, m, K.shoot, 30);
          f.pup.fx.gun = f.pup.fx.gun2 = 'pistol';
          if (Math.floor(k.t / 0.06) !== k.d.n) { k.d.n = Math.floor(k.t / 0.06); tracer(f, o, k.d.n % 2 ? 'B' : 'F'); }
        } else if (k.t < 1.1) {
          winner(k, dt, m, K.shotgun, 24);
          f.pup.fx.gun = 'rocket'; f.pup.fx.gun2 = null;
          if (at(k, 0.75)) Au().play('clang', 0.6);
          if (at(k, 0.92)) { const J = f.pup.J; FX.add({ type: 'line', x: J.hF.x, y: J.hF.y, rot: Math.atan2(o.y - 50 - J.hF.y, o.x - J.hF.x), len: Math.hypot(o.x - J.hF.x, o.y - 50 - J.hF.y), life: 0.14, size: 8, color: '255,140,60', add: false }); if (SL.GunKit) SL.GunKit.smoke(J.hF.x, J.hF.y, 5, 10); Au().play('rocket', 1); }
        } else {
          winner(k, dt, m, K.recoil, 14);
        }
        if (at(k, 1.05)) {
          kaboom(m, o.x, o.y - 50, 120);
          for (let i = 0; i < 50; i++) { const a = Math.random() * TAU, sp = U.rand(200, 800); FX.add({ type: 'petal', x: o.x, y: o.y - 60, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, drag: 2, ay: 300, rot: a, vr: U.rand(-10, 10), life: U.rand(1, 1.8), size: U.rand(4, 7), color: U.pick(['255,111,177', '255,210,58', '74,227,255', '142,224,74']), add: false }); }
          o.kv.hide = true;
          f.vx = -f.facing * 300;
          m.flash('255,240,200', 0.6);
          Au().play('rocket', 0.8);
        }
        if (k.t > 1.3) { f.pup.fx.gun = 'pistol'; f.pup.set(K.victory, 8); }
        focus(m, (f.x + o.x) / 2, -100, 1.45);
        return k.t >= 2.0;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d;
        if (at(k, 0.01)) {
          epicStart(k, m, 0.4);
          d.tx = o.x;
          m.addEnt(new Prop((ctx, p) => {
            if (d.big) return;
            const c = o.center(), r = 70 + Math.sin(p.t * 6) * 8;
            ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(p.t * 1.5);
            for (const [w, col] of [[7, INK], [3.5, '#ff3b2f']]) {
              ctx.strokeStyle = col; ctx.lineWidth = w;
              ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
              ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.moveTo(Math.cos(a) * (r - 20), Math.sin(a) * (r - 20)); ctx.lineTo(Math.cos(a) * (r + 20), Math.sin(a) * (r + 20)); } ctx.stroke();
            }
            ctx.restore();
          }, (p) => { if (d.big) p.dead = true; }));
        }
        victim(k, dt, m, k.t < 1.0 ? PO.hurt : KNEEL, 10);
        // he calls it in
        if (k.t < 1.0) { faceVictim(k); winner(k, dt, m, K.victory, 10); if (at(k, 0.4)) Au().play('chime'); focus(m, (f.x + o.x) / 2, -120, 1.1, 3); return false; }
        // four bombs to soften them up
        for (let i = 0; i < 4; i++) {
          if (at(k, 1.0 + i * 0.3)) Au().play('whoosh', 0.6);
          if (at(k, 1.25 + i * 0.3)) { kaboom(m, o.x + (i % 2 ? k.sd * U.rand(60, 170) : -k.sd * U.rand(20, 70)), -20, 70); o.hitShake = 0.15; }
        }
        if (k.t < 2.5) { winner(k, dt, m, K.cross, 8); focus(m, o.x, -140, 0.95, 3); return false; }
        // he turns his back. cool guys don't look at explosions
        if (at(k, 2.5)) { f.facing = -U.sign(o.x - f.x) || -f.facing; Au().play('boing', 0.4); }
        winner(k, dt, m, K.cross, 6);
        if (at(k, 2.6)) Au().play('whoosh', 1.2);
        if (k.t > 2.6 && k.t < 3.1) { const y = U.lerp(-900, o.y - 60, span(k, 2.6, 3.1)); FX.add({ type: 'line', x: o.x, y: y - 80, rot: Math.PI / 2, len: 80, life: 0.06, size: 6, color: '28,27,31', add: false }); }
        if (at(k, 3.1)) {
          d.big = true;
          o.kv.hide = true;
          kaboom(m, o.x, -60, 260);
          kaboom(m, o.x - 120, -30, 140);
          kaboom(m, o.x + 120, -30, 140);
          // the mushroom cloud
          for (let i = 0; i < 40; i++) FX.add({ type: 'smoke', x: o.x + U.rand(-30, 30), y: U.rand(-60, -20), vx: U.rand(-20, 20), vy: U.rand(-600, -300), drag: 1.6, life: U.rand(1.8, 2.6), size: U.rand(18, 30), size1: U.rand(50, 80), color: '120,110,104', add: false, alpha: 0.7, layer: 0 });
          for (let i = 0; i < 30; i++) { const a = U.rand(-Math.PI, 0); FX.add({ type: 'smoke', x: o.x, y: -330, vx: Math.cos(a) * U.rand(200, 420), vy: Math.sin(a) * U.rand(60, 160), drag: 1.4, life: U.rand(1.8, 2.6), size: 30, size1: 90, color: '90,84,80', add: false, alpha: 0.75, layer: 0 }); }
          m.flash('255,255,255', 1);
          m.impact(o.x, -150, 0.12);
          m.cam.shake(36);
          m.cam.zoomPunch(0.12);
          m.gradeT.dark = 0;
          Au().play('boom', 1.6);
          Au().play('shotgun', 1.3);
        }
        focus(m, (f.x + o.x) / 2, -170, 0.85, 3);
        return k.t >= 5.0;
      },
    },
  };

  // =====================================================================
  // ORBIT — crushed to a point
  // =====================================================================
  const VIO = '123,82,224';
  function suck(x, y, n, R) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, r = U.rand(R * 0.6, R);
      FX.add({ type: 'line', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, rot: a + Math.PI, len: 18, vx: -Math.cos(a) * r * 2.6, vy: -Math.sin(a) * r * 2.6, life: 0.32, size: 2.5, color: Math.random() < 0.5 ? VIO : '28,27,31', add: false });
    }
  }
  KILLS.orbit = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K;
        faceVictim(k);
        winner(k, dt, m, k.t < 1.3 ? K.cast : K.victory, 14);
        f.pup.fx.glow = k.t < 1.3 ? 1 : 0;
        o.vx = 0; o.vy = 0; o.onGround = false;
        o.y = U.damp(o.y, -130, 4, dt);
        o.pup.set(PO.hurt2, 16);
        const c = { x: o.x, y: o.y - 58 };
        o.kv.noShadow = true;
        if (k.t < 1.25) {
          suck(c.x, c.y, 2, 160);
          const s = 1 - span(k, 0.35, 1.2);
          o.kv.cx = c.x; o.kv.cy = c.y;
          o.kv.sx = s; o.kv.sy = s;
          o.kv.rot = k.t * 8;
          o.kv.sil = '#7b52e0'; o.kv.silA = span(k, 0.3, 1.0);
          if (at(k, 0.3)) Au().play('charge', 0.7);
        }
        if (at(k, 1.25)) {
          o.kv.hide = true;
          FX.ring(c.x, c.y, { r0: 120, r1: 2, life: 0.2, color: VIO, w: 6 });
          FX.ring(c.x, c.y, { r0: 4, r1: 200, life: 0.4, color: '196,176,255', w: 4 });
          FX.sparks(c.x, c.y, 16, '196,176,255', undefined, 0, 600);
          m.flash('230,220,255', 0.4);
          m.cam.shake(10);
          Au().play('bass', 1);
          Au().play('boom', 0.5);
        }
        focus(m, (f.x + o.x) / 2, -130, 1.45);
        return k.t >= 1.9;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d;
        faceVictim(k);
        if (at(k, 0.01)) {
          epicStart(k, m, 0.9);
          d.hx = o.x; d.hy = -380; d.r = 0; d.tr = 80; d.star = 0;
          m.addEnt(new Prop((ctx, p) => {
            if (d.r > 0.5) {
              ctx.save(); ctx.translate(d.hx, d.hy);
              for (let i = 0; i < 4; i++) {
                ctx.strokeStyle = i % 2 ? 'rgba(' + VIO + ',0.7)' : 'rgba(255,255,255,0.35)';
                ctx.lineWidth = 6 - i;
                ctx.beginPath(); ctx.ellipse(0, 0, d.r * (2.3 + i * 0.5), d.r * (0.55 + i * 0.12), p.t * (i % 2 ? -0.5 : 0.4) - 0.2, 0, TAU); ctx.stroke();
              }
              ctx.fillStyle = 'rgb(' + VIO + ')'; ctx.beginPath(); ctx.arc(0, 0, d.r + 8, 0, TAU); ctx.fill();
              ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, d.r, 0, TAU); ctx.fill();
              ctx.restore();
            }
            if (d.star > 0) {
              // a new star, where they used to be
              const s = d.star * (1 + 0.15 * Math.sin(p.t * 6)), x = d.hx, y = d.hy;
              ctx.save(); ctx.translate(x, y); ctx.rotate(p.t * 0.5);
              ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(196,176,255,0.9)'; ctx.lineWidth = 3;
              ctx.beginPath();
              for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = i % 2 ? 6 * s : 26 * s; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
              ctx.closePath(); ctx.stroke(); ctx.fill();
              ctx.restore();
            }
          }, (p, dt2) => { d.r = U.damp(d.r, d.tr, 4, dt2); }, 'back'));
          Au().play('bass', 1);
        }
        winner(k, dt, m, k.t < 2.9 ? K.castUp : K.victory, 8);
        f.pup.fx.glow = k.t < 2.9 ? 1 : 0;
        // pulled up into the dark, stretching thinner and thinner
        if (k.t < 2.6) {
          suck(d.hx, d.hy, 3, 320);
          const u = span(k, 0.5, 2.6);
          if (k.t > 0.5) {
            o.vx = o.vy = 0; o.onGround = false;
            o.x = U.lerp(o.x, d.hx, dt * 1.5);
            o.y = U.lerp(0, d.hy + 60, u * u);
            o.pup.set(ARMS_UP, 10);
            o.kv.cx = o.x; o.kv.cy = o.y - 58;
            o.kv.sx = 1 - 0.75 * u; o.kv.sy = 1 + 1.6 * u;
            o.kv.rot = Math.atan2(d.hy - (o.y - 58), d.hx - o.x) + Math.PI / 2;
            o.kv.sil = '#7b52e0'; o.kv.silA = u;
            o.kv.alpha = 1 - span(k, 2.3, 2.6);
            o.kv.noShadow = true;
            m.cam.shake(3 + u * 5);
          } else victim(k, dt, m, PO.hurt);
          if (Math.random() < dt * 25) FX.add({ type: 'rock', x: d.hx + U.rand(-500, 500), y: U.rand(-500, 0), vx: 0, vy: 0, life: 0.6, size: U.rand(3, 7), color: '28,27,31', fill: '#5b4a7a', add: false });
          focus(m, d.hx, -230, 0.85, 3);
          return false;
        }
        if (at(k, 2.6)) { o.kv.hide = true; d.tr = 110; m.cam.shake(16); Au().play('heavy', 1); }
        if (at(k, 3.0)) { d.tr = 0; Au().play('charge', 1); }
        if (at(k, 3.4)) {
          d.r = 0;
          d.star = 1;
          m.gradeT.dark = 0.6;
          m.flash('255,255,255', 0.9);
          FX.ring(d.hx, d.hy, { r0: 4, r1: 420, life: 0.5, color: '196,176,255', w: 8 });
          FX.sparks(d.hx, d.hy, 24, '255,255,255', undefined, 0, 700);
          Au().play('chime');
          Au().play('boom', 0.7);
        }
        focus(m, (f.x + d.hx) / 2, -220, 0.95, 3);
        return k.t >= 4.9;
      },
    },
  };

  // =====================================================================
  // DIMMI — folded into a playing card
  // =====================================================================
  /** a coin avalanche: discs that fall and pile up into a mound */
  function coinPile(x, w) {
    const pile = { x, w, h: 0, coins: [] };
    pile.prop = new Prop((ctx, p) => {
      const DK = SL.DiceKit;
      // the mound
      if (pile.h > 1) {
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.ellipse(pile.x, 0, pile.w / 2 + 3, pile.h + 3, 0, Math.PI, TAU); ctx.fill();
        ctx.fillStyle = '#ffd254';
        ctx.beginPath(); ctx.ellipse(pile.x, 0, pile.w / 2, pile.h, 0, Math.PI, TAU); ctx.fill();
        ctx.strokeStyle = '#e0a52a'; ctx.lineWidth = 2;
        for (let i = 0; i < 14; i++) { const a = Math.PI + ((i + 0.5) / 14) * Math.PI, r = 0.55 + ((i * 37) % 10) / 30; ctx.beginPath(); ctx.ellipse(pile.x + Math.cos(a) * pile.w / 2 * r, Math.sin(a) * pile.h * r, 7, 3, 0, 0, TAU); ctx.stroke(); }
      }
      for (const c of pile.coins) DK.drawCoin(ctx, c.x, c.y, 9, c.s);
    }, (p, dt) => {
      for (let i = pile.coins.length - 1; i >= 0; i--) {
        const c = pile.coins[i];
        c.vy += 2200 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.s += dt * 14;
        const top = -pile.h * Math.sqrt(Math.max(0, 1 - Math.pow((c.x - pile.x) / (pile.w / 2), 2)));
        if (c.y >= top) pile.coins.splice(i, 1);
      }
    });
    pile.rain = (n, h) => { for (let i = 0; i < n; i++) pile.coins.push({ x: pile.x + U.rand(-pile.w * 0.45, pile.w * 0.45), y: U.rand(-760, -560) - (h || 0), vx: U.rand(-40, 40), vy: U.rand(0, 300), s: Math.random() * 6 }); };
    return pile;
  }
  KILLS.dimmi = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, DK = SL.DiceKit;
        faceVictim(k);
        if (k.t < 0.5) { victim(k, dt, m, PO.hurt); winner(k, dt, m, K.snap, 12); }
        // one last card, flicked edge-first... and they fold flat into it
        if (at(k, 0.5)) {
          d.cx = o.x; d.cy = o.y - 58;
          Au().play('card', 1.3);
          FX.add({ type: 'line', x: f.x + f.facing * 40, y: f.y - 80, rot: f.facing > 0 ? 0 : Math.PI, len: Math.abs(o.x - f.x), life: 0.12, size: 3, color: '255,255,255', add: false });
          m.hitstop = 0.08;
        }
        if (k.t >= 0.5) {
          winner(k, dt, m, K.flick, 20);
          const u = span(k, 0.5, 0.85);
          o.vx = o.vy = 0;
          o.pup.set(PO.stand || PO.hurt, 20);
          o.kv.cx = d.cx; o.kv.cy = d.cy;
          o.kv.sx = 1 - 0.97 * u; o.kv.sy = 1 - 0.3 * u;
          o.kv.sil = '#fbf8f0'; o.kv.silA = u;
          o.kv.noShadow = true;
          if (at(k, 0.85)) {
            o.kv.hide = true;
            Au().play('card', 1);
            FX.add({ type: 'star', x: d.cx, y: d.cy, size: 30, life: 0.15, color: '255,255,255', rot: 0, add: false });
            d.card = { x: d.cx, y: d.cy, rot: 0, flip: 0 };
            m.addEnt(new Prop((ctx) => { const c = d.card; DK.drawCard(ctx, c.x, c.y, c.rot, 2.6, Math.cos(c.flip) > 0 ? 'S' : null, Math.cos(c.flip)); }, (p, dt2) => {
              const c = d.card;
              if (c.y < -22) { c.y = Math.min(-22, c.y + 120 * dt2); c.x += Math.sin(p.t * 4) * 90 * dt2; c.rot = Math.sin(p.t * 4) * 0.5; c.flip += dt2 * 7; }
              else { c.rot = U.damp(c.rot, Math.PI / 2, 10, dt2); c.flip = U.damp(c.flip, Math.round(c.flip / TAU) * TAU, 8, dt2); }
            }));
          }
        }
        if (k.t > 1.4) winner(k, dt, m, K.victory, 6);
        focus(m, (f.x + o.x) / 2, -100, 1.5);
        return k.t >= 2.4;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, DK = SL.DiceKit;
        faceVictim(k);
        if (at(k, 0.01)) {
          epicStart(k, m, 0.5, '255,206,84', 0.12);
          d.sx = U.clamp(o.x + (U.sign(o.x - f.x) || 1) * 150, 220, m.arena.width - 220);
          d.sy = -900; d.lever = 0; d.reels = [0, 1, 2].map(() => ({ pos: Math.random() * 5, v: 24, stopped: false, sym: '7', win: false }));
          m.addEnt(new Prop((ctx) => DK.drawSlot(ctx, d.sx, d.sy, 1.05, d.reels, d.lever, m.t), null, 'back'));
        }
        victim(k, dt, m, k.t < 1 ? PO.hurt : KNEEL);
        // THE HOUSE ALWAYS WINS
        if (k.t < 0.6) { d.sy = U.lerp(-900, 0, U.ease.in(span(k, 0, 0.55))); winner(k, dt, m, K.snap, 10); }
        else d.sy = 0;
        if (at(k, 0.55)) { m.cam.shake(22); FX.dust(d.sx, 0, 20); FX.debris(d.sx, 0, 12, '216,50,60'); Au().play('heavy', 1.3); }
        if (k.t > 0.6 && k.t < 1.0) { winner(k, dt, m, K.windup, 12); d.lever = span(k, 0.6, 0.8); if (at(k, 0.7)) Au().play('reel', 1.2); }
        if (k.t >= 1.0) { d.lever = Math.max(0, 1 - (k.t - 1.0) * 3); winner(k, dt, m, K.lean, 8); }
        for (const r of d.reels) if (!r.stopped) r.pos += r.v * dt;
        [1.6, 2.2, 3.0].forEach((ts, i) => {
          if (at(k, ts)) {
            d.reels[i].stopped = true; d.reels[i].win = true;
            Au().play('thunk', 1.2);
            m.cam.shake(8 + i * 4);
            FX.text(d.sx - 88 + i * 88, -360, '7', '#ff5a64', 44);
            if (i === 2) {
              m.flash('255,206,84', 0.6);
              Au().play('jackpot', 1.5);
              FX.text(d.sx, -460, '★ JACKPOT ★', '#ffd254', 64);
              d.pile = coinPile(o.x, 260);
              m.addEnt(d.pile.prop);
            }
          }
        });
        if (d.pile) {
          const pt = k.t - 3.0;
          if (pt < 1.6) { d.pile.rain(Math.round(dt * 160)); if (Math.random() < dt * 14) Au().play('coin', 0.6); }
          d.pile.h = Math.min(150, Math.max(0, pt - 0.35) * 120);
          o.kv.noShadow = true;
          // buried
          if (d.pile.h > 110 && !o.kv.hide) { o.kv.hide = true; m.cam.shake(10); Au().play('crumble', 0.8); }
          m.cam.shake(3);
        }
        if (k.t > 4.4) {
          winner(k, dt, m, K.toss, 6);
          if (at(k, 4.5)) Au().play('coin', 1.2);
          // one last coin, flipped onto the pile
          if (!d.last && k.t > 4.5) { d.last = true; d.pile.coins.push({ x: d.pile.x, y: f.y - 130, vx: (d.pile.x - f.x) * 1.0, vy: -900, s: 0 }); }
        }
        focus(m, (f.x + d.sx) / 2, -200, k.t < 3 ? 1.0 : 0.95, 3);
        return k.t >= 5.8;
      },
    },
  };

  // =====================================================================
  // JUKO — the spirit's rush, and a star in the sky
  // =====================================================================
  KILLS.juko = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.StandKit;
        faceVictim(k);
        if (at(k, 0.02)) SL.JukoArt.shift(m, { c: 'rose', f, x: () => o.x, y: () => o.y - 70, dur: 1.2, force: true });
        if (k.t < 0.3) { victim(k, dt, m, PO.hurt); winner(k, dt, m, K.vB, 14); focus(m, (f.x + o.x) / 2, -100, 1.4); return false; }
        // the rush, holding them up off the floor
        if (k.t < 1.3) {
          winner(k, dt, m, K.vB, 14);
          o.vx = o.vy = 0;
          o.y = U.damp(o.y, -30, 6, dt);
          o.x = U.damp(o.x, f.x + f.facing * 150, 4, dt);
          o.pup.set(Math.floor(k.t * 14) % 2 ? PO.hurt : PO.hurt2, 40);
          const s = SK.out(f, o.x - f.facing * 85, o.y - 20, null);
          s.front = true;
          SK.rushFrame(f, m, o.x - f.facing * 20, o.y - 70, 40);
          if (Math.floor(k.t * 22) !== d.tk) { d.tk = Math.floor(k.t * 22); Au().play('punch', 0.7); o.kv.shake = 0.5; FX.add({ type: 'star', x: o.x + U.rand(-20, 20), y: o.y - U.rand(30, 110), size: 18, life: 0.1, color: '255,255,255', rot: Math.random() * 6, add: false }); m.cam.shake(3); }
          if (at(k, 0.4)) SK.menace(f, f.x, f.y - 160, 3);
          focus(m, (f.x + o.x) / 2, -110, 1.45, 4);
          return false;
        }
        // the last one
        if (at(k, 1.3)) {
          SK.out(f, o.x - f.facing * 80, o.y - 20, SK.S.upper, 60).front = true;
          m.hitstop = 0.14;
          if (f._cry && !f._cry.dead) f._cry.say('REGA!!', o.x, o.y - 190, 74, true);
          SL.JukoArt.shift(m, { c: 'gold', f, x: o.x, y: o.y - 70, dur: 0.7, force: true });
          m.cam.shake(18);
          FX.add({ type: 'star', x: o.x, y: o.y - 70, size: 70, life: 0.18, color: '255,255,255', rot: 0, add: false });
          Au().play('heavy', 1.3);
          o.vx = f.facing * 520; o.vy = -1150;
          d.sc = 1;
        }
        // ...off into the sky, smaller and smaller, until there's only a twinkle
        if (!d.gone) {
          o.vy += 350 * dt;
          o.x += o.vx * dt; o.y += o.vy * dt;
          d.sc = Math.max(0.05, d.sc - dt * 0.85);
          k.spin += dt * 12 * k.sd;
          SL.copyPose(TMP, PO.launched); TMP[10] = k.spin; o.pup.set(TMP, 30);
          o.kv.cx = o.x; o.kv.cy = o.y - 58; o.kv.sx = o.kv.sy = d.sc; o.kv.noShadow = true;
          if (d.sc <= 0.1) {
            d.gone = true; o.kv.hide = true; d.tx = o.x; d.ty = o.y - 58;
            Au().play('chime', 1);
            m.addEnt(new Prop((ctx, p) => {
              const a = p.t < 0.15 ? p.t / 0.15 : Math.max(0, 1 - (p.t - 0.15) / 0.9), r = 34 * a;
              ctx.save(); ctx.translate(d.tx, d.ty); ctx.rotate(p.t * 3); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
              ctx.beginPath(); for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU, rr = i % 2 ? r * 0.3 : r; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
              ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
            }));
          }
        }
        winner(k, dt, m, k.t < 1.8 ? K.vC : K.vA, 9);
        if (k.t > 1.8) SK.out(f, f.x - f.facing * 58, f.y - 30, SK.S.vA, 10, false);
        if (k.t > 1.3) { const tx = d.gone ? d.tx : o.x, ty = d.gone ? d.ty : o.y - 58; focus(m, (f.x + tx) / 2, Math.max(-420, (ty - 100) / 2), 0.8, 3); }
        return k.t >= 2.9;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.StandKit;
        const dir = U.sign(o.x - f.x) || f.facing;
        // "...time has stopped."
        if (at(k, 0.01)) {
          epicStart(k, m, 0.2);
          m.timeStop = { f, t: 0, dur: 99 };
          m.gradeT.sat = 1;
          m.addEnt(new SL.TimeSphere(f, true));
          SK.skyStop(f, m, () => k.t < 5.8 && m.kill === k, () => k.t / 5.8);
          m.flash('255,255,255', 0.4);
          Au().play('timestop', 1.3);
          o.tsQ = [];
        }
        if (k.t < 2.4) {
          // the foe hangs wherever they were, mid-stagger
          if (k.t < 0.05) { o.vx = o.vy = 0; }
          o.pup.set(PO.hurt, 30);
          if (k.t < 0.7) { faceVictim(k); winner(k, dt, m, K.vC, 8); }
          else if (Math.abs(o.x - f.x) > 130) {
            // the long, slow walk
            faceVictim(k);
            f.x += dir * Math.min(190 * dt, Math.abs(o.x - f.x) - 130);
            f.pup.set(Math.floor(k.t * 3) % 2 ? K.walkA : K.walkB, 8);
            if (Math.floor(k.t * 1.2) !== d.tk) { d.tk = Math.floor(k.t * 1.2); Au().play('tick', 1.3); }
          } else winner(k, dt, m, K.pose1, 8);
          if (Math.random() < dt * 4) SK.menace(f, (f.x + o.x) / 2, -170, 1);
          focus(m, (f.x + o.x) / 2, -110, 1.2, 3);
          return false;
        }
        // from every side at once
        if (k.t < 4.4) {
          winner(k, dt, m, K.vB, 8);
          const side = Math.floor(k.t * 4) % 4;
          const offs = [[-dir * 90, -20], [dir * 90, -20], [0, -150], [-dir * 60, -110]][side];
          const s = SK.out(f, o.x + offs[0], o.y + offs[1], null);
          s.front = true;
          SK.rushFrame(f, m, o.x - (offs[0] ? U.sign(offs[0]) * 20 : 0), o.y - 70, 50);
          if (k.t - (d.last || 0) >= 0.04) {
            d.last = k.t;
            const c = o.center();
            o.tsQ.push({ dmg: 0, x: c.x + U.rand(-30, 30), y: c.y + U.rand(-55, 55), kx: 0 });
            Au().play('punch', 0.6);
            m.cam.shake(2);
          }
          if (Math.random() < dt * 5) SK.menace(f, o.x, -180, 1);
          focus(m, o.x, -110, 1.35, 4);
          return false;
        }
        // he turns his back and walks away. Three steps. Then...
        if (k.t < 5.8) {
          f.facing = -dir;
          if (k.t < 5.0) { f.x -= dir * 120 * dt; f.pup.set(Math.floor(k.t * 3) % 2 ? K.walkA : K.walkB, 8); }
          else f.pup.set(K.vA, 9);
          SK.out(f, f.x + dir * 52, f.y - 26, k.t < 5.0 ? SK.S.guard : SK.S.vA, 9).front = false;
          focus(m, (f.x + o.x) / 2, -120, 1.15, 3);
          return false;
        }
        if (at(k, 5.8)) {
          m.timeStop = null;
          m.gradeT.sat = 0;
          m.addEnt(new SL.TimeSphere(f, false));
          Au().play('timeresume', 1.4);
          const n = o.tsQ.length, c = o.center();
          o.tsQ = [];
          for (let i = 0; i < 30; i++) FX.add({ type: 'star', x: c.x + U.rand(-70, 70), y: c.y + U.rand(-80, 80), size: U.rand(30, 50), life: 0.25, color: '255,255,255', rot: Math.random() * 6, add: false });
          FX.text(o.x, -330, n + ' HITS AT ONCE', '#ffffff', 46);
          SK.toll(f, o, 12, m);
          SL.JukoArt.shift(m, { c: 'gold', f, x: c.x, y: c.y, dur: 1.0, force: true });
          m.impact(c.x, c.y, 0.16);
          m.cam.shake(30);
          Au().play('boom', 1.2);
          Au().play('heavy', 1.4);
          o.vx = dir * 1300; o.vy = -900;
          o.kv.shake = 0;
        }
        victim(k, dt, m, SLUMP);
        f.pup.set(K.vD, 8);
        SK.out(f, f.x + dir * 58, f.y - 28, SK.S.vD, 10, false);
        if (at(k, 7.15)) { m.addEnt(new SL.JukoArt.Page(f, 'THE HOUR IS UP')); Au().play('clack', 1.2); }
        focus(m, (f.x + o.x) / 2, -140, 0.9, 3);
        return k.t >= 8.7;
      },
    },
  };

  // =====================================================================
  // MARROW — hollowed out
  // =====================================================================
  /** a little heap of bones with a skull on top */
  function bonePile(x, n) {
    const BK = SL.BoneKit, bones = [];
    for (let i = 0; i < n; i++) bones.push({ x: x + U.rand(-40, 40), y: U.rand(-200, -80), vy: 0, a: U.rand(0, Math.PI), L: U.rand(14, 26), rest: -U.rand(3, 14), vr: U.rand(-8, 8) });
    const skull = { x: x + U.rand(-10, 10), y: -150, vy: 0, rot: 0, rest: -16 };
    return new Prop((ctx) => {
      for (const b of bones) BK.drawBone(ctx, b.x - Math.cos(b.a) * b.L, b.y - Math.sin(b.a) * b.L, b.x + Math.cos(b.a) * b.L, b.y + Math.sin(b.a) * b.L, 5);
      BK.drawSkull(ctx, skull.x, skull.y, 13, skull.rot);
    }, (p, dt) => {
      for (const b of bones.concat([skull])) {
        if (b.y < b.rest || b.vy < 0) { b.vy += 2200 * dt; b.y += b.vy * dt; if (b.a !== undefined) b.a += b.vr * dt; else b.rot += dt * 4; if (b.y >= b.rest) { b.y = b.rest; b.vy = Math.abs(b.vy) > 300 ? -b.vy * 0.3 : 0; if (b.vr) b.vr *= 0.4; } }
      }
    }, 'back');
  }
  KILLS.marrow = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, BK = SL.BoneKit;
        faceVictim(k);
        if (k.t < 0.4) { victim(k, dt, m, PO.hurt); winner(k, dt, m, K.hunch, 10); focus(m, (f.x + o.x) / 2, -100, 1.4); return false; }
        // he closes his hand, and pulls
        winner(k, dt, m, k.t < 1.6 ? K.raise : K.idle, 10);
        if (k.t < 1.4) {
          o.vx = o.vy = 0;
          o.y = U.damp(o.y, -24, 4, dt);
          o.pup.set(ARMS_UP, 14);
          o.kv.shake = 0.8;
          o.kv.sil = BK.BONE; o.kv.silA = span(k, 0.5, 1.3);
          if (Math.random() < dt * 16) Au().play('crunch', 0.5);
          if (Math.random() < dt * 10) BK.shards(o.x + U.rand(-20, 20), o.y - U.rand(20, 110), 1, 200);
          focus(m, o.x, -110, 1.5, 4);
          return false;
        }
        // ...and they fall apart
        if (at(k, 1.4)) {
          o.kv.hide = true;
          m.addEnt(bonePile(o.x, 9));
          BK.shards(o.x, o.y - 60, 14, 300);
          Au().play('crunch', 1.3);
          Au().play('rock', 0.8);
          m.cam.shake(6);
        }
        focus(m, (f.x + o.x) / 2, -100, 1.3, 3);
        return k.t >= 2.6;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, BK = SL.BoneKit;
        faceVictim(k);
        if (at(k, 0.01)) {
          epicStart(k, m, 0.6, '124,127,90', 0.2);
          d.hands = [];
          for (let i = 0; i < 6; i++) d.hands.push({ x: o.x + (i - 2.5) * 34 + U.rand(-8, 8), t0: 0.6 + i * 0.12 + Math.random() * 0.1, s: U.rand(0.45, 0.6), wy: 40 });
          d.throne = 0;
          m.addEnt(new Prop((ctx) => {
            // the throne grows behind him
            if (d.throne > 0.01) {
              const x = d.tx, h = 150 * d.throne;
              for (let i = -3; i <= 3; i++) BK.drawSpike(ctx, x + i * 22, h * (1 - Math.abs(i) * 0.12) + (i === 0 ? 50 * d.throne : 0), 22, i * 0.03);
              for (let i = -2; i <= 2; i++) BK.drawSkull(ctx, x + i * 26, -h * 0.4, 12, 0);
            }
            for (const hd of d.hands) if (hd.wy < 30) BK.drawHand(ctx, hd.x, hd.wy, hd.s, hd.curl || 0, 'back');
          }, null, 'back'));
          m.addEnt(new Prop((ctx) => { for (const hd of d.hands) if (hd.wy < 30) BK.drawHand(ctx, hd.x, hd.wy, hd.s, hd.curl || 0, 'front'); }));
        }
        if (k.t <= 3.6) winner(k, dt, m, k.t < 0.6 ? K.plunge : K.raise, 8);
        // the dead reach up out of the floor for them
        for (const hd of d.hands) {
          if (k.t > hd.t0) {
            hd.wy = U.damp(hd.wy, k.t < 2.4 ? -60 + Math.sin(hd.t0 * 9) * 20 : 80, k.t < 2.4 ? 10 : 2.5, dt);
            hd.curl = U.clamp((k.t - hd.t0 - 0.25) * 3, 0, 0.9);
            if (at(k, hd.t0)) { FX.dust(hd.x, 0, 6); Au().play('crunch', 0.8); }
          }
        }
        if (k.t < 1.4) victim(k, dt, m, PO.hurt);
        else {
          // dragged down into the floor
          o.vx = o.vy = 0; o.y = 0;
          o.pup.set(Math.floor(k.t * 6) % 2 ? ARMS_UP : WRITHE, 20);
          const u = span(k, 1.5, 2.6);
          o.kv.cx = o.x; o.kv.cy = 0; o.kv.sy = 1 - u; o.kv.sx = 1; o.kv.noShadow = u > 0.5;
          o.kv.shake = 0.6;
          if (u >= 1) o.kv.hide = true;
          if (Math.random() < dt * 8) FX.dust(o.x + U.rand(-30, 30), 0, 2);
        }
        if (at(k, 2.6)) { m.cam.shake(10); Au().play('rock', 1); FX.decal(o.x, 0, 90, 'crack', 9); }
        focus(m, (f.x + o.x) / 2, -120, k.t < 2.8 ? 1.2 : 1.0, 3);
        // and a throne of bones for the king
        if (k.t > 2.9) {
          if (d.tx === undefined) { d.tx = f.x - f.facing * 10; Au().play('crunch', 1.3); Au().play('rock', 1); m.cam.shake(12); }
          d.throne = U.damp(d.throne, 1, 3, dt);
          if (k.t > 3.6) {
            f.y = U.damp(f.y, -150 * d.throne + 30, 6, dt); f.vy = 0;
            f.pup.set(K.throne, 6);
          }
          focus(m, d.tx, -170, 1.05, 3);
        }
        return k.t >= 5.6;
      },
    },
  };

  // =====================================================================
  // SHIN — already over
  // =====================================================================
  KILLS.shin = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.ShinKit;
        faceVictim(k);
        if (k.t < 0.35) { victim(k, dt, m, PO.hurt); winner(k, dt, m, K.stance, 12); focus(m, (f.x + o.x) / 2, -100, 1.4); return false; }
        // three strikes too fast to see, and he walks on past
        if (at(k, 0.35)) { d.ox = o.x; d.dir = U.sign(o.x - f.x) || 1; }
        if (k.t < 0.75) {
          o.vx = o.vy = 0;
          o.y = U.damp(o.y, 0, 12, dt);
          o.pup.set(PO.hurt2, 20);
          for (const tt of [0.4, 0.5, 0.6]) if (at(k, tt)) {
            const c = o.center();
            f.x = d.ox - d.dir * (tt === 0.5 ? -70 : 70); f.facing = U.sign(d.ox - f.x) || 1;
            f.pup.snap(tt === 0.5 ? K.round : K.jab);
            f.ghost(0.2);
            FX.add({ type: 'star', x: c.x + U.rand(-10, 10), y: c.y + U.rand(-30, 30), size: 24, life: 0.12, color: '255,255,255', rot: 0, add: false });
            SK.ink(c.x, c.y, f.facing, 5);
            Au().play('palm', 0.8);
          }
          return false;
        }
        if (at(k, 0.75)) { f.x = d.ox + d.dir * 150; f.facing = d.dir; f.y = 0; f.pup.snap(K.stance); }
        // his back to them, a bow... and only then do they fall
        winner(k, dt, m, k.t < 1.2 ? K.stance : K.bow, 6);
        o.pup.set(k.t < 1.7 ? PO.hurt2 : k.t < 2.2 ? PO.kneel : PO.down, k.t < 1.7 ? 10 : 6);
        if (at(k, 1.7)) { Au().play('thunk', 0.8); FX.dust(o.x, 0, 4); }
        if (at(k, 2.2)) { Au().play('thunk', 1); FX.dust(o.x, 0, 8); m.cam.shake(3); }
        if (at(k, 1.2)) Au().play('bell', 0.8);
        focus(m, (f.x + o.x) / 2, -90, 1.35, 3);
        return k.t >= 3.0;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.ShinKit;
        faceVictim(k);
        if (at(k, 0.01)) {
          epicStart(k, m, 0.15);
          m.gradeT.sat = 1;
          d.pts = [];
          d.enso = 0;
          m.addEnt(new Prop((ctx) => {
            // the ensō: one brush stroke, one circle
            if (d.enso > 0.01) {
              ctx.save();
              ctx.strokeStyle = INK; ctx.lineCap = 'round';
              const cx = d.ex, cy = -200, R = 170;
              for (let i = 0; i < 3; i++) {
                ctx.globalAlpha = 0.85 - i * 0.25;
                ctx.lineWidth = 26 - i * 8;
                ctx.beginPath(); ctx.arc(cx + i * 2, cy + i, R - i * 3, -2.0, -2.0 + d.enso * 5.8); ctx.stroke();
              }
              ctx.restore();
            }
            // the seven points
            for (const p of d.pts) {
              const c = o.center(), x = c.x + p.x, y = c.y + p.y, a = Math.min(1, p.t * 6);
              ctx.globalAlpha = a;
              ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill();
              ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 5 + Math.sin(p.t * 12) * 1, 0, TAU); ctx.fill();
            }
            ctx.globalAlpha = 1;
          }, (p, dt2) => { for (const q of d.pts) q.t += dt2; }));
        }
        // stillness first
        if (k.t < 0.9) {
          victim(k, dt, m, PO.hurt);
          winner(k, dt, m, K.stance, 8);
          focus(m, (f.x + o.x) / 2, -100, 1.3, 3);
          if (at(k, 0.3)) Au().play('bell', 1);
          return false;
        }
        // seven points, one at a time
        if (k.t < 3.1) {
          o.vx = o.vy = 0; o.y = U.damp(o.y, 0, 10, dt);
          o.pup.set(PO.hurt2, 10);
          const n = Math.floor((k.t - 0.9) / 0.3);
          if (n < 7 && n >= d.pts.length) {
            const P2 = [[0, -55], [0, -20], [-10, 15], [12, 35], [-18, -35], [16, -5], [0, 50]];
            const c = o.center();
            d.pts.push({ x: P2[n][0], y: P2[n][1], t: 0 });
            f.x = o.x - (U.sign(o.x - f.x) || 1) * 70;
            f.pup.snap(n % 2 ? K.point2 : K.point);
            f.ghost(0.1);
            SK.ink(c.x + P2[n][0], c.y + P2[n][1], f.facing, 4);
            Au().play('punch', 0.6);
            if (n === 6) Au().play('bell', 1.2);
            m.cam.zoomPunch(0.02);
          }
          focus(m, o.x, -90, 1.6, 4);
          return false;
        }
        // one inch
        if (k.t < 4.0) { f.pup.set(K.inch, 20); focus(m, (f.x + o.x) / 2, -90, 1.8, 4); if (at(k, 3.3)) Au().play('beat', 1.2); return false; }
        if (at(k, 4.0)) {
          const c = o.center(), dir = U.sign(o.x - f.x) || 1;
          for (let i = 0; i < 5; i++) FX.ring(c.x, c.y, { r0: 10, r1: 200 + i * 110, life: 0.35 + i * 0.1, color: '28,27,31', w: 12 - i * 2, add: false });
          SK.ink(c.x, c.y, dir, 30);
          m.flash('255,255,255', 0.9);
          m.impact(c.x, c.y, 0.18);
          m.cam.shake(24);
          Au().play('palm', 1.8);
          Au().play('boom', 1);
          d.pts.length = 0;
          o.vx = dir * 1500; o.vy = -500;
          d.ex = f.x;
        }
        victim(k, dt, m, PO.down);
        winner(k, dt, m, k.t < 4.9 ? K.inch : K.bow, 5);
        if (k.t > 4.9) d.enso = Math.min(1, d.enso + dt * 0.9);
        if (at(k, 4.9)) Au().play('bell', 1);
        for (let i = 0; i < dt * 14; i++) if (k.t > 4.4) FX.add({ type: 'petal', x: U.rand(f.x - 600, f.x + 600), y: -560, vx: U.rand(-60, 60), vy: U.rand(60, 140), life: 3, size: 6, color: '240,240,240' });
        focus(m, k.t < 4.8 ? (f.x + o.x) / 2 : f.x, -150, 0.95, 2.5);
        return k.t >= 6.6;
      },
    },
  };
  // =====================================================================
  // VALKYAN — taken up, and scattered into feathers
  // =====================================================================
  /** feathers peeling off a body, drifting toward (tx, ty) if given */
  function featherAway(o, n, tx, ty) {
    const VK = SL.ValkKit;
    for (const p of bodyPts(o, n)) {
      const vx = tx === undefined ? U.rand(-220, 220) : (tx - p.x) * U.rand(0.6, 1.2), vy = ty === undefined ? U.rand(-260, 40) : (ty - p.y) * U.rand(0.6, 1.2);
      FX.add({ type: 'feather', x: p.x, y: p.y, vx, vy, ay: tx === undefined ? 120 : -20, drag: 1.2, life: U.rand(1.2, 2.2), size: U.rand(6, 10), rot: Math.random() * TAU, vr: U.rand(-3, 3), color: VK.CR, fill: Math.random() < 0.75 ? INK : VK.CR_HEX, add: false });
    }
  }
  KILLS.valkyan = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, VK = SL.ValkKit;
        faceVictim(k);
        f.onGround = false;
        if (k.t < 0.3) {
          victim(k, dt, m, PO.hurt);
          f.y = U.damp(f.y, -60, 6, dt);
          f.pup.set(K.wind, 12);
          focus(m, (f.x + o.x) / 2, -100, 1.35);
          return false;
        }
        // one thrust through them... and up she goes
        if (at(k, 0.3)) {
          d.dir = U.sign(o.x - f.x) || 1;
          f.x = o.x - d.dir * 96; f.y = -40; f.facing = d.dir;
          f.pup.snap(K.thrust);
          f.ghost(0.2);
          const c = o.center();
          VK.crimsonBurst(c.x, c.y, 1.3);
          Au().play('slash', 1.2); Au().play('flap', 1);
          m.cam.shake(10);
        }
        if (k.t < 1.3) {
          f.pup.set(K.thrust, 20);
          f.y = U.damp(f.y, -280, 2.4, dt);
          f.pup.fx.wrate = 16;
          const J = f.pup.J;
          // they hang off the end of the spear while the dark eats them
          o.x = J.tip.x - d.dir * 10; o.y = J.tip.y + 66;
          o.vx = o.vy = 0; o.onGround = false;
          o.pup.set(Math.floor(k.t * 6) % 2 ? WRITHE : PO.hurt2, 20);
          o.kv.sil = INK; o.kv.silA = span(k, 0.5, 1.2) * 0.95; o.kv.shake = 0.5;
          for (const p of bodyPts(o, 2)) FX.add({ type: 'shade', x: p.x, y: p.y, vy: -120, life: 0.4, size: 10, size1: 2, color: VK.CR, fill: INK, add: false });
          focus(m, (f.x + o.x) / 2, f.y - 70, 1.25, 4);
          return false;
        }
        if (at(k, 1.3)) {
          featherAway(o, 50);
          VK.darkFlames(o.x, o.y - 60, 14, 30, 300);
          FX.ring(o.x, o.y - 60, { r0: 10, r1: 130, life: 0.35, color: VK.CR, w: 6, add: false });
          o.kv.hide = true;
          Au().play('flap', 1.3); Au().play('whoosh', 1);
        }
        // a flick of the spear, and she drifts back down through the feathers
        f.pup.set(k.t < 1.8 ? K.sweepB : K.raise, 8);
        f.y = U.damp(f.y, k.t < 1.9 ? -260 : 0, 2.8, dt);
        focus(m, f.x, f.y - 90, 1.15, 3);
        return k.t >= 2.8;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, VK = SL.ValkKit;
        f.onGround = false;
        if (at(k, 0.01)) {
          epicStart(k, m, 0.72, VK.CR, 0.24);
          d.moon = 0; d.mx = o.x; d.dir = U.sign(o.x - f.x) || 1; d.jav = 0;
          m.addEnt(new Prop((ctx) => VK.drawMoon(ctx, d.mx, -470, 175, d.moon, m.t), null, 'back'));
          m.addEnt(new Prop((ctx) => {
            // the great javelin: conjured over her, then hurled, then standing in the floor
            if (d.jav === 1) { const J = f.pup.J; VK.drawJavelin(ctx, J.hB.x + d.dir * 10, J.hB.y + 40, 0.15 * d.dir, 0.99, 170, 10); }
            if (d.jav === 2) { const u = Math.min(1, (k.t - d.jt) / 0.18), x = U.lerp(d.jx0, o.x, u), y = U.lerp(d.jy0, -10, u), L = Math.hypot(o.x - d.jx0, -10 - d.jy0) || 1; VK.drawJavelin(ctx, x, y, (o.x - d.jx0) / L, (-10 - d.jy0) / L, 170, 10); }
            if (d.jav === 3) VK.drawJavelin(ctx, o.x + d.dir * 8, 30, d.jux, d.juy, 170, 10, k.t > 4.6 ? Math.max(0, 1 - (k.t - 4.6) * 2) : 1);
          }, null, 'front'));
        }
        // seized
        if (k.t < 0.4) { faceVictim(k); victim(k, dt, m, KNEEL); f.pup.set(K.wind, 10); f.y = U.damp(f.y, -60, 6, dt); focus(m, (f.x + o.x) / 2, -100, 1.3, 3); return false; }
        if (at(k, 0.4)) { f.x = o.x - d.dir * 46; f.facing = d.dir; f.ghost(0.2); Au().play('flap', 1.3); Au().play('screech', 0.4); }
        // carried up into the dark, in front of a red moon
        if (k.t < 1.65) {
          f.pup.fx.wrate = 18;
          f.pup.set(K.flyUp, 10);
          f.y = U.damp(f.y, -430, 2.2, dt);
          d.moon = U.damp(d.moon, k.t > 0.7 ? 1 : 0, 2.5, dt);
          const J = f.pup.J;
          o.x = J.hB.x + d.dir * 6; o.y = J.hB.y + 120; o.vx = o.vy = 0; o.onGround = false;
          o.pup.set(Math.floor(k.t * 5) % 2 ? WRITHE : PO.hurt, 16);
          f.ultSil = span(k, 0.9, 1.4) * 0.9;
          o.kv.sil = INK; o.kv.silA = span(k, 0.9, 1.4) * 0.9;
          if (Math.random() < dt * 14) VK.feathers(f.x, f.y - 60, 1, 120);
          focus(m, f.x, f.y - 10, 0.82, 3);
          return false;
        }
        // and thrown back down
        if (at(k, 1.65)) { o.vx = d.dir * 120; o.vy = 1700; f.pup.snap(K.slamB); Au().play('whoosh', 1.3); d.down = false; }
        d.moon = U.damp(d.moon, k.t < 4.4 ? 1 : 0, 2, dt);
        f.ultSil = k.t < 2.6 ? 0.9 : Math.max(0, f.ultSil - dt * 2);
        o.kv.silA = k.t < 2.7 ? Math.max(0, (o.kv.silA || 0) - dt * 2) : o.kv.silA;
        if (!d.pin) victim(k, dt, m, PO.down);
        if (o.onGround && !d.down) { d.down = true; m.cam.shake(18); FX.decal(o.x, 0, 110, 'crack', 7); FX.dust(o.x, 0, 14); Au().play('heavy', 1.2); }
        // the great javelin
        if (k.t < 2.5) {
          f.pup.set(k.t < 1.9 ? K.slamB : K.conjure, 10);
          if (at(k, 1.95)) { d.jav = 1; Au().play('charge', 1); }
          if (d.jav === 1) { f.pup.fx.sglow = 1; const J = f.pup.J; for (let i = 0; i < 2; i++) { const a = Math.random() * TAU, r = U.rand(90, 170); FX.add({ type: 'line', x: J.hB.x + Math.cos(a) * r, y: J.hB.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, rot: a, len: 30, size: 3, life: 0.2, color: VK.CR, add: false }); } }
          focus(m, (f.x + o.x) / 2, (f.y + o.y) / 2 - 60, 0.72, 3);
          return false;
        }
        if (at(k, 2.5)) { const J = f.pup.J; d.jav = 2; d.jt = k.t; d.jx0 = J.hB.x; d.jy0 = J.hB.y; f.pup.snap(K.throwP); f.pup.fx.sglow = 0; Au().play('throw', 1.3); Au().play('screech', 0.6); }
        if (k.t < 2.68) { focus(m, (f.x + o.x) / 2, (f.y + o.y) / 2 - 60, 0.72, 3); return false; }
        if (at(k, 2.68)) {
          const L = Math.hypot(o.x - d.jx0, -10 - d.jy0) || 1;
          d.jav = 3; d.jux = (o.x - d.jx0) / L; d.juy = (-10 - d.jy0) / L; d.pin = true;
          m.addEnt(new VK.CrossBlast(o.x, -40, 1.3));
          m.flash(VK.CR, 0.8);
          m.impact(o.x, -40, 0.16);
          m.cam.shake(28);
          FX.ring(o.x, -4, { r0: 10, r1: 360, life: 0.5, color: VK.CR, w: 10, flat: 0.25, add: false });
          VK.crimsonBurst(o.x, -40, 2.2);
          Au().play('boom', 1.3); Au().play('heavy', 1.2);
          o.kv.sil = INK; o.kv.silA = 0;
        }
        // they come apart into black feathers, drifting up to her
        o.kv.silA = Math.min(1, (o.kv.silA || 0) + dt * 2);
        o.kv.shake = k.t < 3.4 ? 0.6 : 0;
        if (k.t > 3.0 && k.t < 4.2 && Math.random() < dt * 20) featherAway(o, 2, f.x, f.y - 60);
        if (k.t > 3.0) o.kv.alpha = 1 - span(k, 3.0, 4.2);
        if (at(k, 4.2)) { o.kv.hide = true; featherAway(o, 30, f.x, f.y - 80); Au().play('flap', 1.2); }
        f.pup.set(k.t < 3.6 ? K.throwP : K.raise, 5);
        f.pup.fx.wsp = 1;
        f.y = U.damp(f.y, k.t < 4.6 ? -180 : 0, 1.6, dt);
        if (Math.random() < dt * 10) VK.feathers(f.x + U.rand(-300, 300), f.y - 300, 1, 40);
        focus(m, (f.x + o.x) / 2, -190, 0.85, 2.5);
        return k.t >= 5.6;
      },
    },
  };

  // =====================================================================
  // KENI — back to sand
  // =====================================================================
  KILLS.keni = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.SandKit;
        faceVictim(k);
        if (k.t < 1.15) victim(k, dt, m, k.t < 0.4 ? PO.hurt : PO.hurt2);
        winner(k, dt, m, k.t < 0.3 ? K.stompA : k.t < 1.1 ? K.stompB : k.t < 1.45 ? K.snap : K.victory, k.t < 1.1 ? 14 : 30);
        if (at(k, 0.3)) { m.cam.shake(8); Au().play('sand', 1.2); SK.sandBurst(f.x + f.facing * 20, -4, 10, 300); }
        // the sand climbs up them until they're a statue
        if (k.t > 0.3 && k.t < 1.2) {
          o.kv.sil = SK.SAND_HEX; o.kv.silA = span(k, 0.35, 1.0); o.kv.shake = k.t < 1.0 ? 0.4 : 0;
          d.h = U.damp(d.h || 0, 40, 4, dt);
          for (const p of bodyPts(o, 2)) FX.add({ type: 'rock', x: p.x + U.rand(-20, 20), y: p.y + 30, vx: U.rand(-30, 30), vy: -U.rand(120, 260), life: 0.3, size: 2.2, color: '122,90,44', fill: SK.SAND_HEX, add: false });
          if (Math.random() < dt * 4) Au().play('sand', 0.5);
          if (!d.mp) { d.mp = true; d.x = o.x; m.addEnt(new Prop((ctx) => { if (d.h > 0.5) SK.mound(ctx, d.x - 70 + (d.drift || 0), d.x + 70 + (d.drift || 0) * 1.4, d.h, 5, d.a === undefined ? 1 : d.a); }, null, 'front')); }
        }
        // one kick, and it all falls apart
        if (at(k, 1.15)) { const dir = U.sign(o.x - f.x) || 1; f.x = o.x - dir * 76; f.facing = dir; f.pup.snap(K.chamber); f.ghost(0.15); }
        if (at(k, 1.22)) {
          o.kv.hide = true;
          d.h = 70;
          for (let i = 0; i < 4; i++) SK.sandBurst(o.x + U.rand(-20, 20), o.y - U.rand(10, 110), 14, 420, f.facing);
          Au().play('crumble', 1); Au().play('sand', 1.2);
          m.cam.shake(6);
        }
        // the wind takes the pile
        if (k.t > 1.6) {
          d.drift = (d.drift || 0) + dt * 60 * f.facing;
          d.h = Math.max(0, d.h - dt * 40);
          if (Math.random() < dt * 30) FX.add({ type: 'smoke', x: d.x + (d.drift || 0) + U.rand(-50, 50), y: -U.rand(4, 30), vx: f.facing * U.rand(180, 320), vy: U.rand(-40, 0), drag: 1, life: 0.9, size: 8, size1: 24, color: SK.SAND, add: false, alpha: 0.5 });
        }
        focus(m, (f.x + o.x) / 2, -100, 1.35, 3);
        return k.t >= 2.7;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.SandKit;
        if (at(k, 0.01)) {
          epicStart(k, m, 0.5, SK.SAND, 0.18);
          d.x = o.x; d.dir = U.sign(o.x - f.x) || 1; d.sink = 0; d.pyr = 0; d.pit = 0; d.wph = 0;
          m.addEnt(new Prop((ctx) => {
            if (d.pit > 0.01) {
              ctx.save(); ctx.translate(d.x, 2); ctx.scale(1, 0.18);
              ctx.fillStyle = SK.SAND_D; ctx.beginPath(); ctx.arc(0, 0, 110 * d.pit, 0, TAU); ctx.fill();
              ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
              ctx.strokeStyle = SK.SAND_DD; ctx.lineWidth = 5;
              for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, (30 + i * 26) * d.pit, m.t * (5 - i) + i, m.t * (5 - i) + i + 3.6); ctx.stroke(); }
              ctx.restore();
            }
            if (d.sink > 0.01) SK.mound(ctx, d.x - 64, d.x + 64, 60 * d.sink, 9, 1);
            SK.drawPyramid(ctx, d.x, 220 * d.pyr, 260 * Math.min(1, d.pyr * 1.3), 0);
          }, null, 'front'));
        }
        // the floor opens under them
        if (k.t < 0.5) { faceVictim(k); victim(k, dt, m, KNEEL); winner(k, dt, m, k.t < 0.3 ? K.idle : K.palms, 10); focus(m, (f.x + o.x) / 2, -100, 1.3, 3); return false; }
        if (at(k, 0.5)) { Au().play('sand', 1.4); Au().play('quake', 0.6); m.cam.shake(10); }
        if (k.t < 2.7) {
          d.pit = U.damp(d.pit, 1, 5, dt);
          o.x = U.damp(o.x, d.x, 4, dt); o.y = 0; o.vx = o.vy = 0; o.onGround = true;
          o.pup.set(k.t < 1.6 ? (Math.floor(k.t * 5) % 2 ? WRITHE : PO.hurt) : ARMS_UP, 12);
          const u = span(k, 0.6, 2.5);
          d.sink = U.damp(d.sink, 0.4 + u * 0.6, 3, dt);
          o.kv.cx = o.x; o.kv.cy = 0; o.kv.sx = 1; o.kv.sy = 1 - u * 0.9; o.kv.noShadow = u > 0.4; o.kv.shake = 0.5;
          if (Math.random() < dt * 4) Au().play('sand', 0.5);
          if (Math.random() < dt * 20) FX.add({ type: 'rock', x: d.x + U.rand(-90, 90), y: -2, vx: U.rand(-60, 60), vy: U.rand(-80, -20), ay: 600, floor: 0, life: 0.4, size: 2.2, color: '122,90,44', fill: SK.SAND_D, add: false });
          winner(k, dt, m, k.t < 1.4 ? K.palms : K.victory, 6);
          focus(m, (f.x + o.x) / 2, -90, 1.4, 3);
          return false;
        }
        if (at(k, 2.7)) { o.kv.hide = true; SK.sandBurst(d.x, -20, 10, 260); Au().play('sand', 1); }
        // a pyramid rises over the place they went under
        if (k.t < 3.6) {
          d.pit = U.damp(d.pit, 0, 4, dt);
          d.sink = U.damp(d.sink, 0, 4, dt);
          d.pyr = U.damp(d.pyr, k.t > 2.85 ? 1 : 0, 4, dt);
          if (at(k, 2.85)) { Au().play('quake', 1); m.cam.shake(14); }
          if (Math.random() < dt * 30) SK.sandBurst(d.x + U.rand(-120, 120), -U.rand(0, 180) * d.pyr, 1, 200);
          winner(k, dt, m, K.raise, 8);
          focus(m, (f.x + d.x) / 2, -150, 1.0, 3);
          return false;
        }
        // a sandstorm blows through...
        const storm = k.t < 4.9 ? span(k, 3.6, 4.1) : 1 - span(k, 4.9, 5.5);
        m.gradeT.tintA = 0.18 + storm * 0.5;
        if (at(k, 3.6)) { Au().play('sand', 1.6); Au().play('whoosh', 1.4); }
        if (k.t < 5.0 && Math.random() < dt * 4) Au().play('sand', 0.8);
        const V = m.cam.view();
        for (let i = 0; i < storm * 8; i++) {
          FX.add({ type: 'line', x: V.x0 - 100 + Math.random() * (V.x1 - V.x0), y: V.y0 + Math.random() * (V.y1 - V.y0), vx: 1600, vy: U.rand(-40, 40), rot: 0, len: U.rand(40, 110), size: U.rand(1.5, 3.5), life: 0.35, color: '168,130,63', add: false });
          if (Math.random() < 0.3) FX.add({ type: 'smoke', x: V.x0 + Math.random() * (V.x1 - V.x0), y: U.rand(V.y0, 0), vx: 900, vy: 0, life: 0.8, size: 30, size1: 70, color: SK.SAND, add: false, alpha: 0.45 });
        }
        // ...and when it clears, he's walking away
        if (k.t > 4.3) {
          d.wph += dt * 7;
          SL.walkPose(TMP, d.wph);
          f.pup.set(TMP, 999);
          f.facing = -d.dir;
          f.x += -d.dir * 105 * dt;
        } else winner(k, dt, m, K.victory, 6);
        focus(m, (f.x + d.x) / 2, -150, 0.95, 2);
        return k.t >= 6.0;
      },
    },
  };

  // =====================================================================
  // SPINDLE — strings attached
  // =====================================================================
  /** a stand-in wooden body, wearing the colours of the fighter it was made from */
  function woodCopy(def) {
    const SK = SL.SpindleKit, c = (def.colors && def.colors.main) || (def.style && def.style.color) || SK.PINE;
    const main = SK.mix(c, SK.PINE, 0.55), back = SK.mix(main, '#000000', 0.18);
    return new SL.Puppet(SK.woodDef(main, back), 1);
  }
  /** ball joints over a body the wood is creeping into */
  function woodJoints(ctx, o, a) {
    if (a <= 0.02) return;
    const SK = SL.SpindleKit, J = o.pup.J;
    ctx.globalAlpha = Math.min(1, a);
    for (const n of ['eB', 'kB', 'sh', 'hip', 'eF', 'kF']) SK.ball(ctx, J[n], J.s, '#e4c393');
    ctx.globalAlpha = 1;
    if (a > 0.6) SK.jaw(ctx, o.pup, J, Math.min(1, (a - 0.6) * 2.5));
  }
  KILLS.spindle = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.SpindleKit, FOE = SK.FOE;
        faceVictim(k);
        if (at(k, 0.01)) {
          if (f.strings) f.strings.clear();
          d.drop = [0, 0, 0, 0]; d.held = true; d.wood = 0;
          // four strings from his bar to their limbs
          m.addEnt(new Prop((ctx) => {
            if (!d.held) return;
            const G = SK.barGeom(f.pup);
            SK.LIMBS.forEach((L, i) => {
              const u = d.drop[i];
              if (u <= 0.01) return;
              const A = G[L], T = o.pup.J[L];
              const P2 = SK.threadAt(A.x, A.y, T.x, T.y, 0, u);
              SK.thread(ctx, A.x, A.y, P2.x, P2.y, (1 - u) * 30 + 6 * Math.sin(m.t * 9 + i), 1, 1.8);
              if (u >= 1) SK.knot(ctx, T.x, T.y, 3.2, 1);
            });
            woodJoints(ctx, o, d.wood);
          }));
        }
        // he takes up the bar...
        if (k.t < 0.4) { victim(k, dt, m, PO.hurt); winner(k, dt, m, K.work, 10); focus(m, (f.x + o.x) / 2, -110, 1.35, 3); return false; }
        // ...and the strings go out, one to each limb
        for (let i = 0; i < 4; i++) {
          const t0 = 0.4 + i * 0.1;
          if (k.t > t0) d.drop[i] = Math.min(1, d.drop[i] + dt * 7);
          if (at(k, t0 + 0.15)) { const T = o.pup.J[SK.LIMBS[i]]; FX.add({ type: 'flare', x: T.x, y: T.y, rot: Math.random(), life: 0.24, size: 18, color: SK.GOLD, add: false }); Au().play('pluck', 0.8 + i * 0.15); }
        }
        if (k.t < 2.05) {
          // hoisted up off the floor and made to dance, while the wood takes them
          f.vx = 0;
          const jig = k.t > 1.35;
          f.pup.set(k.t < 0.9 ? K.work : jig ? (Math.floor(k.t * 7) % 2 ? K.workL : K.workR) : K.yankB, jig ? 30 : 12);
          f.pup.fx.barA = jig ? Math.sin(k.t * 22) * 0.35 : U.damp(f.pup.fx.barA || 0, -0.3, 6, dt);
          o.vx = o.vy = 0; o.onGround = false;
          o.y = U.damp(o.y, k.t < 0.9 ? -6 : -52 + (jig ? Math.abs(Math.sin(k.t * 11)) * -22 : 0), 7, dt);
          o.pup.set(k.t < 0.9 ? PO.hurt : jig ? FOE.JIG[Math.floor(k.t * 7) % 4] : FOE.DANGLE, jig ? 26 : 10);
          o.kv.sil = SK.PINE; o.kv.silA = span(k, 0.9, 1.8);
          d.wood = span(k, 1.0, 1.8);
          if (at(k, 0.95)) { Au().play('creak', 1); m.cam.shake(3); }
          if (jig && Math.random() < dt * 9) Au().play('clack', 0.4);
          if (Math.random() < dt * 14 && k.t > 1.0) { const p = bodyPts(o, 1)[0]; FX.add({ type: 'rock', x: p.x, y: p.y, vx: U.rand(-40, 40), vy: U.rand(-60, 20), ay: 900, floor: 0, life: 0.5, size: 1.6, color: '28,27,31', fill: SK.PINE, add: false }); }
          focus(m, (f.x + o.x) / 2, -120, 1.4, 3);
          return false;
        }
        // one flick of the wrist, and the strings come away
        if (at(k, 2.05)) {
          const G = SK.barGeom(f.pup);
          for (const L of SK.LIMBS) SK.snapBits(G[L].x, G[L].y, o.pup.J[L].x, o.pup.J[L].y, 5);
          d.held = false;
          o.kv.hide = true;
          m.addEnt(new SK.Planks(o.pup.J, U.sign(o.x - f.x) || 1, SK.PINE, SK.PINE_B, 0.55, 4));
          SK.splinters(o.x, o.y - 60, 12, 300);
          Au().play('snap', 1.2); Au().play('clack', 1);
          m.cam.shake(5);
          f.pup.snap(K.flickB);
        }
        f.pup.fx.barA = U.damp(f.pup.fx.barA || 0, 0, 6, dt);
        winner(k, dt, m, k.t < 2.3 ? K.flickB : K.bow, k.t < 2.3 ? 20 : 6);
        if (at(k, 2.4)) Au().play('creak', 0.7);
        focus(m, (f.x + o.x) / 2, -90, 1.3, 3);
        return k.t >= 3.1;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.SpindleKit, FOE = SK.FOE;
        faceVictim(k);
        if (at(k, 0.01)) {
          if (f.strings) f.strings.clear();
          epicStart(k, m, 0.72, '154,29,51', 0.12);
          d.x = o.x; d.frame = 0; d.shut = 0; d.spot = 0; d.spotW = 0.8; d.hold = 0; d.wood = 0; d.lift = 0;
          // the rest of the company: every other fighter, carved in wood
          const others = SL.Roster.filter((x) => x.id !== f.def.id && x.id !== o.def.id && x.K);
          for (let i = others.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [others[i], others[j]] = [others[j], others[i]]; }
          const pick = others.slice(0, 4);
          const gap = 84, xs = [-2, -1, 1, 2];
          d.troupe = pick.map((def, i) => ({ p: woodCopy(def), dx: xs[i] * gap, y: -620 - Math.random() * 60, t0: 2.45 + Math.abs(xs[i]) * 0.14 + (xs[i] > 0 ? 0.07 : 0), ph: Math.random() * 6, bow: 0 }));
          d.me = { p: woodCopy(o.def), dx: 0, y: -620, t0: 2.3, ph: 0, bow: 0 };
          d.cx = U.clamp((f.x + o.x) / 2, 360, m.arena.width - 360); d.face = f.facing;
          d.all = d.troupe.concat([d.me]);
          for (const q of d.all) q.p.snap(FOE.DANGLE);
          // the spotlight (on the back layer, so it stays lit against the dark)
          m.addEnt(new Prop((ctx, p, mm) => { SK.drawSpot(ctx, mm.cam.view(), d.sx === undefined ? d.x : d.sx, d.spot, d.spotW); }, null, 'back'));
          // strings from the rafters, the puppets, and the curtains
          m.addEnt(new Prop((ctx, p, mm) => {
            const V = mm.cam.view(), top = V.y0 - 10;
            if (d.hold > 0.01 && !o.kv.hide) {
              for (const L of SK.LIMBS) {
                const T = o.pup.J[L], y1 = U.lerp(top, T.y, d.hold);
                SK.thread(ctx, T.x, top, T.x, y1, 0, 1, 1.6);
                if (d.hold >= 1) SK.knot(ctx, T.x, T.y, 3, 1);
              }
              woodJoints(ctx, o, d.wood);
            }
            for (const q of d.all) {
              if (k.t < q.t0) continue;
              const J = q.p.J;
              for (const L of SK.LIMBS.concat(['head'])) { const T = J[L]; SK.thread(ctx, T.x, top, T.x, T.y, 0, 0.95, 1.4); }
              q.p.draw(ctx);
            }
            SK.drawCurtains(ctx, V, d.frame, d.shut, mm.t);
          }));
        }
        // the house lights go down and the curtains frame the stage
        d.frame = U.damp(d.frame, 1, 3, dt);
        d.spot = U.damp(d.spot, k.t > 0.2 ? 1 : 0, 5, dt);
        if (at(k, 0.25)) { Au().play('boom', 0.5); Au().play('creak', 0.8); }
        if (k.t < 0.6) { victim(k, dt, m, KNEEL); winner(k, dt, m, K.idle, 8); focus(m, (f.x + o.x) / 2, -120, 1.2, 3); return false; }
        // strings come down from the dark and take hold
        if (k.t < 2.3) {
          d.hold = Math.min(1, d.hold + dt * 3.2);
          if (at(k, 0.75)) Au().play('pluck', 1.2);
          if (at(k, 0.85)) Au().play('pluck', 1.4);
          o.vx = o.vy = 0; o.onGround = false;
          winner(k, dt, m, k.t < 1.1 ? K.idle : K.portrait, 6);
          if (k.t < 1.1) { o.pup.set(KNEEL, 10); o.y = 0; }
          else {
            // hoisted up past the light, the wood creeping over them on the way
            d.lift += dt * U.lerp(40, 600, span(k, 1.1, 2.2));
            o.y = -d.lift;
            o.pup.set(FOE.HOIST, 8);
            o.kv.sil = SK.PINE; o.kv.silA = span(k, 1.1, 1.9); o.kv.shake = 0.4;
            d.wood = span(k, 1.2, 1.9);
            if (at(k, 1.15)) { Au().play('creak', 1.2); m.cam.shake(4); }
          }
          if (at(k, 2.2)) o.kv.hide = true;
          focus(m, d.x, -150, 1.15, 2.5);
          return false;
        }
        // ...and the company comes down: the old cast, and the newest member, in the middle
        d.spotW = U.damp(d.spotW, 1.9, 3, dt);
        d.sx = U.damp(d.sx === undefined ? d.x : d.sx, d.cx, 2.5, dt);
        for (const q of d.all) {
          if (k.t < q.t0) continue;
          if (!q.in) { q.in = true; Au().play('creak', 0.5); }
          const rest = -168 + Math.sin(q.ph) * 8 + (q === d.me ? 14 : 0);
          q.y = U.damp(q.y, rest, q.y < rest - 40 ? 4.5 : 9, dt);
          if (q.y > rest - 5 && !q.thud) { q.thud = true; Au().play('clack', 0.6); }
          const sway = Math.sin(m.t * 2.2 + q.ph);
          if (k.t > 4.1 && !q.bowed) { q.bowed = true; q.p.set(FOE.BOW, 12); }
          else if (!q.bowed) { SL.copyPose(TMP, FOE.DANGLE); TMP[0] += sway * 0.06; TMP[2] += sway * 0.1; TMP[4] -= sway * 0.1; TMP[10] = sway * 0.05; q.p.set(TMP, 8); }
          q.p.place(d.cx + q.dx, q.y, d.face, false);
          q.p.update(dt);
        }
        if (at(k, 2.3)) Au().play('pluck', 1.0);
        // he walks out under them, to the middle of the light, and they all take a bow together
        f.pup.fx.barA = U.damp(f.pup.fx.barA || 0, 0, 4, dt);
        if (Math.abs(f.x - d.cx) > 6 && k.t < 3.9) {
          d.wph = (d.wph || 0) + dt * 7;
          SL.walkPose(TMP, d.wph);
          f.pup.set(TMP, 999);
          f.facing = U.sign(d.cx - f.x);
          f.x += f.facing * Math.min(150 * dt, Math.abs(d.cx - f.x));
        } else {
          f.facing = d.face;
          winner(k, dt, m, k.t < 4.0 ? K.portrait : K.bow, k.t < 4.0 ? 8 : 5);
        }
        if (at(k, 4.05)) { Au().play('applause', 1); Au().play('creak', 1); }
        if (k.t > 4.05 && k.t < 5.4 && Math.random() < dt * 18) {
          const V = m.cam.view();
          FX.add({ type: 'petal', x: U.rand(V.x0, V.x1), y: V.y0 - 10, vx: U.rand(-40, 40), vy: U.rand(80, 160), life: 2.2, size: 5, rot: Math.random() * 6, vr: U.rand(-4, 4), color: Math.random() < 0.5 ? '232,184,72' : '194,58,79', add: false, floor: 0 });
        }
        // and the curtain comes down on them
        if (k.t > 4.9) d.shut = U.damp(d.shut, 1, 2.6, dt);
        if (at(k, 4.95)) Au().play('whoosh', 0.8);
        focus(m, d.cx, -150, 1.3, 2.2);
        return k.t >= 6.4;
      },
    },
  };
  // =====================================================================
  // MAREN — swallowed by the sea
  // =====================================================================
  /** a column of water standing up off the floor, the victim held inside it */
  function waterColumn(ctx, x, h, w, t, a) {
    if (h < 3 || a <= 0.01) return;
    const MK = SL.MarenKit;
    ctx.globalAlpha = 0.5 * a;
    ctx.beginPath();
    ctx.moveTo(x - w * 1.25, 3);
    for (let i = 0; i <= 10; i++) { const u = i / 10; ctx.lineTo(x - w * (1.25 - u * 0.3) + Math.sin(t * 9 + i * 1.3) * 5, -h * u); }
    for (let i = 10; i >= 0; i--) { const u = i / 10; ctx.lineTo(x + w * (1.25 - u * 0.3) + Math.sin(t * 8 + i * 1.9) * 5, -h * u); }
    ctx.closePath();
    ctx.fillStyle = MK.WATER_HEX; ctx.fill();
    ctx.globalAlpha = a;
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    // streaks of foam running up it
    ctx.strokeStyle = MK.FOAM; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const xx = x + (i - 1) * w * 0.7, y0 = -((t * 260 + i * 90) % h);
      ctx.beginPath(); ctx.moveTo(xx, y0); ctx.lineTo(xx + Math.sin(t * 6 + i) * 4, Math.max(-h, y0 - 40)); ctx.stroke();
    }
    // the boiling crown
    ctx.fillStyle = MK.FOAM; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) { const u = i / 5, r = 10 + (i % 2) * 6; ctx.beginPath(); ctx.arc(x - w + u * w * 2, -h - Math.sin(u * Math.PI) * 10 + Math.sin(t * 20 + i) * 3, r, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  /** the floodwater over the whole view, surface at L */
  function flood(ctx, V, L, t, bub) {
    const MK = SL.MarenKit;
    if (L > -2) return;
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = MK.WATER_HEX;
    ctx.beginPath();
    ctx.moveTo(V.x0 - 20, V.y1 + 20);
    for (let x = V.x0 - 20; x <= V.x1 + 40; x += 40) ctx.lineTo(x, L + Math.sin(x * 0.02 + t * 3) * 9);
    ctx.lineTo(V.x1 + 40, V.y1 + 20);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.14; ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      const x = V.x0 + ((i * 337 + t * 30) % (V.x1 - V.x0 + 200)) - 100;
      ctx.beginPath(); ctx.moveTo(x, L); ctx.lineTo(x + 60, L); ctx.lineTo(x - 80, 0); ctx.lineTo(x - 160, 0); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let x = V.x0 - 20; x <= V.x1 + 40; x += 40) { const y = L + Math.sin(x * 0.02 + t * 3) * 9; x === V.x0 - 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.strokeStyle = MK.FOAM; ctx.lineWidth = 2; ctx.stroke();
    if (bub) { ctx.strokeStyle = MK.FOAM; ctx.lineWidth = 1.6; for (const b of bub) if (b.y > L) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke(); } }
  }
  /** a whirlpool, seen from the side: rings closing in on a point */
  function whirl(ctx, x, y, r, t, a) {
    if (a <= 0.01) return;
    const MK = SL.MarenKit;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const k = ((t * 0.9 + i / 4) % 1), rr = r * (1 - k);
      ctx.globalAlpha = a * (0.25 + 0.75 * k);
      ctx.strokeStyle = i % 2 ? MK.FOAM : MK.DEEP; ctx.lineWidth = 3 + 3 * k;
      ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.32, 0, t * 4 + i, t * 4 + i + 4.4); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  /** a lighthouse beam swinging out of the dark from somewhere off the left of the view */
  function beam(ctx, V, ang, a) {
    if (a <= 0.01) return;
    const ox = V.x0 - (V.x1 - V.x0) * 0.08, oy = V.y0 + (V.y1 - V.y0) * 0.18, L = (V.x1 - V.x0) * 1.6, w = 0.075;
    const g = ctx.createLinearGradient(ox, oy, ox + Math.cos(ang) * L, oy + Math.sin(ang) * L);
    g.addColorStop(0, 'rgba(255,246,206,' + 0.75 * a + ')');
    g.addColorStop(1, 'rgba(255,246,206,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(ox, oy);
    ctx.lineTo(ox + Math.cos(ang - w) * L, oy + Math.sin(ang - w) * L);
    ctx.lineTo(ox + Math.cos(ang + w) * L, oy + Math.sin(ang + w) * L);
    ctx.closePath(); ctx.fill();
  }
  KILLS.maren = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, MK = SL.MarenKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.dir = U.sign(o.x - f.x) || 1; d.col = 0; d.colA = 1; d.wH = 0; d.wx = o.x; d.x = o.x;
          m.addEnt(new Prop((ctx, p) => {
            waterColumn(ctx, d.x, d.col, 46, p.t, d.colA);
            if (d.wH > 3) MK.drawWave(ctx, d.wx, d.dir, d.wH, d.wH * 1.5, p.t, 1);
          }, (p) => { if (k.done && d.wH < 4) p.dead = true; }));
        }
        // the floor darkens under them, and she lifts her hand
        if (k.t < 0.4) {
          victim(k, dt, m, PO.hurt);
          winner(k, dt, m, K.palmUp, 10);
          if (Math.random() < dt * 30) MK.bubbles(o.x, -4, 1, 30);
          focus(m, (f.x + o.x) / 2, -110, 1.35, 3);
          return false;
        }
        // a column of sea stands up and takes them
        if (at(k, 0.4)) { MK.splash(o.x, -6, 18, 560); Au().play('boom', 0.5); Au().play('whoosh', 1); m.cam.shake(8); }
        if (k.t < 1.65) {
          d.col = U.damp(d.col, 270, 14, dt);
          o.vx = o.vy = 0; o.onGround = false;
          o.x = U.damp(o.x, d.x, 6, dt);
          o.y = U.damp(o.y, -120 + Math.sin(k.t * 3) * 6, 5, dt);
          o.pup.set(Math.floor(k.t * 4) % 2 ? MK.FLAIL : MK.CURL, 6);
          o.kv.sil = MK.DEEP; o.kv.silA = span(k, 0.5, 1.5) * 0.65;
          if (Math.random() < dt * 14) { const J = o.pup.J; MK.bubbles(J.head.x, J.head.y, 1, 6); }
          if (Math.random() < dt * 20) FX.add({ type: 'hot', x: d.x + U.rand(-40, 40), y: -d.col, vx: U.rand(-200, 200), vy: -U.rand(100, 280), ay: 1500, floor: 0, life: 0.6, size: U.rand(4, 7), size1: 2, color: Math.random() < 0.5 ? MK.FOAM_RGB : MK.WATER, add: false });
          winner(k, dt, m, k.t < 1.2 ? K.raise : K.whipA, 10);
          focus(m, (f.x + o.x) / 2, -150, 1.25, 3);
          return false;
        }
        // one sweep of her arm: the column falls over into a wave, and the wave takes them away
        if (at(k, 1.65)) { f.pup.snap(K.whipB); Au().play('whoosh', 1.2); Au().play('crumble', 0.5); m.cam.shake(6); d.wx = d.x; }
        d.col = U.damp(d.col, 0, 9, dt); d.colA = U.damp(d.colA, 0, 6, dt);
        const go = span(k, 1.65, 2.6);
        d.wH = k.t < 2.5 ? U.damp(d.wH, 190, 10, dt) : U.damp(d.wH, 0, 5, dt);
        d.wx += d.dir * U.lerp(200, 900, go) * dt;
        if (Math.random() < dt * 30) MK.spray(d.wx, -d.dir, 2);
        if (!o.kv.hide) {
          o.x = d.wx - d.dir * 30; o.y = U.damp(o.y, -90, 6, dt);
          SL.copyPose(TMP, MK.CURL); TMP[10] = (k.t - 1.65) * 9 * d.dir; o.pup.set(TMP, 30);
          o.kv.alpha = 1 - span(k, 1.9, 2.4);
          if (k.t > 2.4) o.kv.hide = true;
        }
        if (at(k, 2.0)) FX.decal(d.x, 0, 120, 'wet', 10);
        winner(k, dt, m, k.t < 2.3 ? K.whipB : K.victory, k.t < 2.3 ? 20 : 6);
        focus(m, U.lerp((f.x + o.x) / 2, (f.x + d.wx) / 2, go * 0.5), -120, 1.2, 3);
        return k.t >= 3.0;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, MK = SL.MarenKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          epicStart(k, m, 0.62, '40,110,200', 0.14);
          d.L = 0; d.bub = []; d.wa = 0; d.beam = 0; d.ang = -0.25; d.dir = U.sign(o.x - f.x) || 1;
          d.wx = o.x; d.wy = -150; d.sink = 0; d.out = 0;
          // the lighthouse beam (on the back layer, so it stays lit), and the sea (in front)
          m.addEnt(new Prop((ctx, p, mm) => beam(ctx, mm.cam.view(), d.ang, d.beam), null, 'back'));
          m.addEnt(new Prop((ctx, p, mm) => {
            const V = mm.cam.view();
            whirl(ctx, d.wx, d.wy, 90, p.t, d.wa);
            flood(ctx, V, d.L, p.t, d.bub);
            // the sea leaving: a wave rushing off each side
            if (d.out > 0.01 && d.out < 1) {
              const H = 260 * (1 - d.out), cx = (V.x0 + V.x1) / 2, W = (V.x1 - V.x0) * 0.6 * d.out;
              MK.drawWave(ctx, cx - W, -1, H, H * 1.3, p.t, 1);
              MK.drawWave(ctx, cx + W, 1, H, H * 1.3, p.t, 1);
            }
          }, (p, dt2, mm) => {
            const V = mm.cam.view();
            if (d.L < -20 && Math.random() < dt2 * 40) d.bub.push({ x: U.rand(V.x0, V.x1), y: 0, r: U.rand(3, 8), v: U.rand(80, 220) });
            for (const b of d.bub) b.y -= b.v * dt2;
            d.bub = d.bub.filter((b) => b.y > d.L);
          }));
        }
        // the ground shakes; water wells up out of the floor
        if (k.t < 0.9) {
          victim(k, dt, m, KNEEL);
          winner(k, dt, m, k.t < 0.3 ? K.idle : K.raise, 8);
          d.L = U.damp(d.L, -12, 3, dt);
          if (Math.random() < dt * 30) MK.bubbles(U.rand(o.x - 300, o.x + 300), -4, 1, 10);
          if (at(k, 0.3)) { Au().play('quake', 0.6); m.cam.shake(6); }
          focus(m, (f.x + o.x) / 2, -130, 1.2, 3);
          return false;
        }
        // HIGH TIDE: the sea comes in over everything. She rides the surface up
        if (k.t < 2.7) {
          if (at(k, 0.9)) { Au().play('boom', 0.8); Au().play('whoosh', 1.2); m.flash('86,178,236', 0.25); FX.text(f.x, -240, 'HIGH TIDE', MK.WATER_HEX, 40); }
          d.L = U.damp(d.L, -340, 2.6, dt);
          f.vx = f.vy = 0; f.onGround = false;
          f.y = d.L + 2; f.pup.set(K.surf, 8);
          o.vx = o.vy = 0; o.onGround = false;
          o.y = U.damp(o.y, -100, 2.5, dt);
          o.pup.set(Math.floor(k.t * 3) % 2 ? MK.FLAIL : MK.CURL, 5);
          o.kv.sil = MK.DEEP; o.kv.silA = span(k, 1.2, 2.6) * 0.4;
          if (Math.random() < dt * 10) { const J = o.pup.J; MK.bubbles(J.head.x, J.head.y, 1, 6); }
          if (Math.random() < dt * 6) Au().play('whoosh', 0.3);
          focus(m, (f.x + o.x) / 2, -250, 0.85, 2.5);
          return false;
        }
        // a whirlpool opens under them and drags them down into the deep
        if (k.t < 4.1) {
          f.y = d.L + 2; f.pup.set(k.t < 3.1 ? K.portrait : K.palmUp, 8);
          d.wa = Math.min(1, d.wa + dt * 3);
          d.wx = o.x; d.wy = U.damp(d.wy, -40, 2, dt);
          if (at(k, 2.75)) { Au().play('whoosh', 1); Au().play('bass', 0.6); }
          d.sink = span(k, 2.9, 3.9);
          d.spin = (d.spin || 0) + dt * U.lerp(3, 16, d.sink);
          SL.copyPose(TMP, MK.CURL); TMP[10] = d.spin; o.pup.set(TMP, 30);
          o.y = U.lerp(-100, -30, d.sink);
          o.kv.sx = o.kv.sy = 1 - d.sink * 0.8; o.kv.cy = o.y - 58;
          o.kv.alpha = 1 - span(k, 3.4, 3.95);
          if (at(k, 3.95)) { o.kv.hide = true; MK.bubbles(o.x, -40, 12, 30); }
          focus(m, (f.x + o.x) / 2, -230, 0.9, 2.5);
          return false;
        }
        // ...then the tide goes out, all at once, and she comes down with it
        d.wa = U.damp(d.wa, 0, 6, dt);
        if (k.t < 5.0) {
          if (at(k, 4.1)) { Au().play('whoosh', 1.3); Au().play('crumble', 0.6); m.cam.shake(10); }
          d.L = U.damp(d.L, 0, 5, dt); if (d.L > -6) d.L = 0;
          d.out = Math.min(1, d.out + dt * 1.3);
          f.y = Math.min(0, d.L + 2); f.onGround = f.y >= -1;
          f.pup.set(f.onGround ? K.land : K.surf, 10);
          if (at(k, 4.6)) { FX.decal(o.x, 0, 160, 'wet', 12); FX.decal(f.x, 0, 120, 'wet', 12); }
          focus(m, (f.x + o.x) / 2, -120, 1.1, 2.5);
          return false;
        }
        // the dark, and one light, coming round: the lighthouse finds her
        d.out = 1; f.y = 0; f.onGround = true;
        d.beam = Math.min(1, d.beam + dt * 1.5);
        const V = m.cam.view(), ox = V.x0 - (V.x1 - V.x0) * 0.08, oy = V.y0 + (V.y1 - V.y0) * 0.18;
        const want = Math.atan2(f.y - 80 - oy, f.x - ox);
        d.ang = k.t < 5.9 ? U.lerp(-0.35, want, span(k, 5.0, 5.9)) : want;
        if (at(k, 5.2)) Au().play('bell', 0.8);
        f.facing = -1;
        winner(k, dt, m, k.t < 5.9 ? K.idle : K.victory, 6);
        focus(m, f.x, -110, 1.3, 2.5);
        return k.t >= 6.8;
      },
    },
  };
  // =====================================================================
  // NULL — deleted
  // =====================================================================
  /** the victim's body, coming apart into blocks: n of them, scattered over their joints */
  function blocks(ctx, o, n, seed, spread) {
    const NK = SL.NullKit, J = o.pup.J, pts = [J.head, J.neck, J.hip, J.eF, J.eB, J.hF, J.hB, J.kF, J.kB, J.fF, J.fB];
    const col = (o.def.colors && o.def.colors.main) || '#888888';
    for (let i = 0; i < n; i++) {
      const q = pts[(i * 7 + seed) % pts.length];
      const h = ((i * 73 + seed * 31) % 97) / 97, s = 6 + h * 9;
      const x = q.x + (h - 0.5) * 30 * (spread || 1), y = q.y + (((i * 37) % 11) - 5) * 3 * (spread || 1);
      ctx.fillStyle = h < 0.3 ? NK.CYAN_HEX : h < 0.55 ? NK.MAG_HEX : col;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(x - s / 2, y - s / 2, s, s);
    }
  }
  /** screen space: (x, y) in 1280x720 terms, mapped into the camera's view */
  function scr(ctx, V, fn) {
    const k = (V.x1 - V.x0) / 1280;
    ctx.save(); ctx.translate(V.x0, V.y0); ctx.scale(k, k); fn(); ctx.restore();
  }
  KILLS.null = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, NK = SL.NullKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.split = 0; d.blk = 0; d.box = 0; d.win = 0; d.ok = 0; d.x = o.x;
          m.addEnt(new Prop((ctx, p) => {
            if (!o.kv.hide) {
              if (d.split > 0.01) NK.fringe(ctx, o.pup.J, (o.def.style && o.def.style.width) || 6, 0.6 * Math.min(1, d.split), 3 + d.split * 9 + Math.random() * 3);
              if (d.blk > 0) blocks(ctx, o, Math.round(d.blk * 40), Math.floor(p.t * 14), 1 + d.blk);
            }
            if (d.box > 0.01) NK.marquee(ctx, d.x - 50, o.y - 160, d.x + 50, o.y + 6, p.t, d.box);
            if (d.win > 0.01) NK.drawWindow(ctx, d.x, -150, 150, 70, 0, 1.7 * Math.min(1, d.win * 1.2) * (1 - d.ok * 0.9), 1 - d.ok, o.def.name.toLowerCase() + '.chr', 'file not found');
          }, (p) => { if (k.done && p.t > 4) p.dead = true; }));
          Au().play('crackle', 0.7);
        }
        // the picture freezes on them, and the signal starts to split
        if (k.t < 1.25) {
          victim(k, dt, m, PO.hurt);
          if (k.t > 0.15) { o.vx = 0; o.pup.set(PO.hurt2, 2); }
          d.box = k.t < 0.6 ? Math.min(1, k.t * 5) : Math.max(0, d.box - dt * 6);
          d.split = span(k, 0.35, 1.2);
          o.kv.shake = 0.3 + d.split;
          if (Math.random() < dt * 20) NK.tears(o.x, o.y - 60, 2, 50);
          if (Math.random() < dt * 10) Au().play('tick', U.rand(0.8, 1.5));
          winner(k, dt, m, k.t < 0.6 ? K.point : K.type, 10);
          focus(m, (f.x + o.x) / 2, -110, 1.4, 3);
          return false;
        }
        // ...then it breaks up into blocks, and the blocks fall
        if (k.t < 1.9) {
          d.blk = span(k, 1.25, 1.75);
          o.kv.alpha = 1 - d.blk;
          if (at(k, 1.3)) { Au().play('crunch', 1); m.cam.shake(5); }
          if (at(k, 1.75)) {
            o.kv.hide = true;
            for (const pt of bodyPts(o, 46)) FX.add({ type: 'pixel', x: pt.x, y: pt.y, vx: U.rand(-90, 90), vy: U.rand(-160, 20), ay: 1500, floor: 0, life: U.rand(0.9, 1.4), size: U.rand(5, 10), color: U.pick([NK.CYAN, NK.MAG, NK.hexRGB((o.def.colors && o.def.colors.main) || '#888')]), add: false });
            Au().play('crumble', 0.8);
          }
          winner(k, dt, m, K.type, 10);
          focus(m, (f.x + o.x) / 2, -100, 1.4, 3);
          return false;
        }
        // where they stood: an error. He clicks OK
        d.win = Math.min(1, d.win + dt * 6);
        if (at(k, 1.95)) Au().play('clang', 0.4);
        if (k.t > 2.55) d.ok = Math.min(1, d.ok + dt * 8);
        if (at(k, 2.55)) Au().play('tick', 1.6);
        winner(k, dt, m, k.t < 2.45 ? K.idle : k.t < 2.75 ? K.point : K.idle, 10);
        focus(m, (f.x + o.x) / 2, -110, 1.35, 3);
        return k.t >= 3.1;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, NK = SL.NullKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          epicStart(k, m, 0.8);
          d.x = o.x; d.box = 0; d.ui = 0; d.yes = 0; d.no = 1; d.bar = 0; d.pct = 0; d.black = 0; d.txt = 0; d.tear = 0; d.split = 0; d.blk = 0;
          m.addEnt(new Prop((ctx, p, mm) => {
            const V = mm.cam.view();
            if (!o.kv.hide) {
              if (d.split > 0.01) NK.fringe(ctx, o.pup.J, (o.def.style && o.def.style.width) || 6, 0.6 * Math.min(1, d.split), 3 + d.split * 8 + Math.random() * 3);
              if (d.blk > 0) blocks(ctx, o, Math.round(d.blk * 46), Math.floor(p.t * 14), 1);
            }
            if (d.box > 0.01) NK.marquee(ctx, d.x - 54, o.y - 166, d.x + 54, o.y + 8, p.t, d.box);
            // tearing bands
            if (d.tear > 0.01) {
              for (let i = 0; i < 6; i++) {
                const y = V.y0 + ((i * 151 + Math.floor(p.t * 18) * 61) % 720) * (V.x1 - V.x0) / 1280;
                ctx.globalAlpha = 0.3 * d.tear; ctx.fillStyle = i % 2 ? 'rgb(' + NK.CYAN + ')' : 'rgb(' + NK.MAG + ')';
                ctx.fillRect(V.x0, y, V.x1 - V.x0, 8 + (i * 5) % 14);
              }
              ctx.globalAlpha = 1;
            }
            scr(ctx, V, () => {
              if (d.ui > 0.01) {
                ctx.save(); ctx.translate(640, 200); ctx.scale(d.ui * 1.15, d.ui * 1.15);
                if (d.bar <= 0) NK.dialog(ctx, 'NULL.EXE', ['DELETE ' + o.def.name + '?', 'This cannot be undone.'], d.yes, d.no, p.t);
                else NK.progress(ctx, 0, 0, 460, d.pct, d.pct >= 1 ? o.def.name + ' DELETED' : 'DELETING ' + o.def.name + '... ' + Math.floor(d.pct * 100) + '%');
                ctx.restore();
              }
              // the whole thing goes black, and comes back up
              if (d.black > 0.01) {
                ctx.globalAlpha = d.black; ctx.fillStyle = '#0b0b0f'; ctx.fillRect(-10, -10, 1300, 740);
                ctx.globalAlpha = Math.min(1, d.black * 1.5);
                ctx.fillStyle = '#e9e7f2'; ctx.font = 'bold 30px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
                ctx.fillText('SYSTEM RESTART' + (Math.floor(p.t * 3) % 2 ? '_' : ''), 90, 600);
                ctx.globalAlpha = 1;
              }
              if (d.txt > 0.01) {
                ctx.globalAlpha = d.txt;
                ctx.font = 'bold 36px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.strokeText('1 FILE DELETED', 640, 150);
                ctx.fillStyle = INK; ctx.fillText('1 FILE DELETED', 640, 150);
                ctx.globalAlpha = 1;
              }
            });
          }));
          Au().play('crackle', 1);
        }
        // the picture tears; he selects them
        if (k.t < 0.8) {
          victim(k, dt, m, KNEEL);
          winner(k, dt, m, k.t < 0.3 ? K.glitch : K.point, 10);
          d.tear = Math.min(1, k.t * 3);
          d.box = span(k, 0.3, 0.45);
          if (at(k, 0.3)) Au().play('tick', 1.2);
          focus(m, (f.x + o.x) / 2, -120, 1.2, 3);
          return false;
        }
        // a box asks the question. NO won't hold still
        if (k.t < 2.0) {
          victim(k, dt, m, KNEEL);
          d.tear = U.damp(d.tear, 0.2, 4, dt);
          d.ui = U.damp(d.ui, 1, 10, dt);
          if (at(k, 0.82)) Au().play('clang', 0.4);
          if (k.t > 1.1) d.no = Math.max(0, d.no - dt * 2.2);
          if (k.t > 1.1 && Math.random() < dt * 10) Au().play('tick', 1.8);
          if (at(k, 1.65)) { d.yes = 1; Au().play('tick', 1.6); Au().play('clang', 0.5); }
          o.pup.set(k.t > 1.65 ? PO.hurt : PO.look, 8);
          winner(k, dt, m, K.point, 10);
          focus(m, (f.x + o.x) / 2, -130, 1.2, 3);
          return false;
        }
        // DELETING: they come apart into blocks, floating up and away
        if (k.t < 3.6) {
          if (at(k, 2.0)) { d.bar = 1; d.box = 0; Au().play('crackle', 0.8); }
          d.pct = span(k, 2.05, 3.3);
          d.split = Math.min(1, d.split + dt * 3);
          d.blk = d.pct;
          o.vx = o.vy = 0; o.onGround = false;
          o.y = U.damp(o.y, -40 * d.pct, 3, dt);
          o.pup.set(Math.floor(k.t * 8) % 2 ? PO.hurt : WRITHE, 30);
          o.kv.alpha = 1 - d.pct * 0.95; o.kv.shake = 0.6;
          if (Math.random() < dt * 40) { const pt = bodyPts(o, 1)[0]; FX.add({ type: 'pixel', x: pt.x, y: pt.y, vx: U.rand(-30, 30), vy: -U.rand(120, 320), drag: 0.6, life: U.rand(0.8, 1.4), size: U.rand(5, 10), color: U.pick([NK.CYAN, NK.MAG, NK.hexRGB((o.def.colors && o.def.colors.main) || '#888')]), add: false }); }
          if (Math.random() < dt * 12) Au().play('tick', 1 + d.pct);
          if (at(k, 3.3)) { o.kv.hide = true; NK.pixels(o.x, o.y - 60, 30, 380); Au().play('crunch', 1.2); }
          winner(k, dt, m, K.type, 10);
          focus(m, (f.x + o.x) / 2, -130, 1.2, 3);
          return false;
        }
        // SYSTEM RESTART
        if (k.t < 4.8) {
          d.ui = U.damp(d.ui, 0, 12, dt);
          d.black = k.t < 3.75 ? span(k, 3.6, 3.75) : 1;
          if (at(k, 3.62)) { Au().play('bass', 0.8); FX.P.length = 0; FX.texts.length = 0; }
          if (at(k, 4.4)) Au().play('tick', 1);
          // behind the black, the stage quietly goes back to normal
          m.gradeT.dark = 0.15; d.tear = 0;
          winner(k, dt, m, K.idle, 20);
          focus(m, f.x, -120, 1.25, 8);
          return false;
        }
        // ...and back up. Just him, now
        d.black = Math.max(0, d.black - dt * 2.2);
        d.txt = k.t < 6.2 ? Math.min(1, d.txt + dt * 3) : Math.max(0, d.txt - dt * 3);
        if (at(k, 4.85)) Au().play('bell', 0.6);
        f.facing = U.sign(d.x - f.x) || f.facing;
        winner(k, dt, m, k.t < 5.6 ? K.hunch : K.victory, 5);
        focus(m, f.x, -120, 1.3, 3);
        return k.t >= 6.6;
      },
    },
  };
  // =====================================================================
  // ZEPHRA — blown away
  // =====================================================================
  /** a sky above the clouds, over the whole view (the finale climbs up into it) */
  function cloudSky(ctx, V, a, t) {
    if (a <= 0.01) return;
    ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, V.y0, 0, V.y1);
    g.addColorStop(0, '#5fa8e8'); g.addColorStop(0.65, '#bfe2f7'); g.addColorStop(1, '#eaf6ff');
    ctx.fillStyle = g; ctx.fillRect(V.x0 - 20, V.y0 - 20, V.x1 - V.x0 + 40, V.y1 - V.y0 + 40);
    // the sun, and the cloud sea below
    ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(V.x1 - (V.x1 - V.x0) * 0.2, V.y0 + (V.y1 - V.y0) * 0.22, 60, 0, TAU); ctx.fill();
    const cy = V.y0 + (V.y1 - V.y0) * 0.82;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const x = V.x0 - 60 + ((i * 131 + t * 20) % (V.x1 - V.x0 + 160)), r = 50 + (i * 37) % 40;
      ctx.beginPath(); ctx.arc(x, cy + (i % 3) * 14, r, Math.PI, 0); ctx.fill(); ctx.stroke();
    }
    ctx.fillRect(V.x0 - 20, cy + 10, V.x1 - V.x0 + 40, V.y1 - cy + 20);
    ctx.globalAlpha = 1;
  }
  KILLS.zephra = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, ZK = SL.ZephraKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.x = o.x; d.h = 0; d.a = 0; d.dir = U.sign(o.x - f.x) || 1;
          m.addEnt(new Prop((ctx, p) => ZK.drawFunnel(ctx, d.x, 4, d.h, 30, 90, p.t * 1.4, d.a), (p) => { if (k.done && d.a < 0.02) p.dead = true; }, 'back'));
        }
        // she spins the fans open; the leaves start to circle
        if (k.t < 0.45) {
          victim(k, dt, m, PO.hurt);
          winner(k, dt, m, K.spread, 10);
          if (Math.random() < dt * 30) { const a = Math.random() * TAU; ZK.gust(o.x + Math.cos(a) * 140, o.y - 70 + Math.sin(a) * 70, 1, a + Math.PI / 2, 0.1, 400); }
          focus(m, (f.x + o.x) / 2, -120, 1.3, 3);
          return false;
        }
        // a whirlwind wraps them and lifts them off their feet
        if (at(k, 0.45)) { Au().play('whoosh', 1); ZK.leaves(o.x, -20, 10); }
        if (k.t < 1.6) {
          d.h = U.damp(d.h, 340, 6, dt); d.a = U.damp(d.a, 1, 6, dt);
          o.vx = o.vy = 0; o.onGround = false;
          o.y = U.damp(o.y, -170, 2.5, dt); o.x = U.damp(o.x, d.x + Math.sin(k.t * 8) * 16, 6, dt);
          SL.copyPose(TMP, PO.launched); TMP[10] = (k.t - 0.45) * 10; o.pup.set(TMP, 30);
          if (Math.random() < dt * 20) ZK.leaves(d.x, -U.rand(20, 300), 1, U.rand(-200, 200));
          winner(k, dt, m, Math.floor(k.t * 6) % 2 ? K.fanA : K.fanB, 14);
          focus(m, (f.x + o.x) / 2, -170, 1.15, 3);
          return false;
        }
        // she snaps both fans shut: the wind takes them, up and away
        if (at(k, 1.6)) { f.pup.snap(K.dualB); f.pup.fx.fan = 0.1; Au().play('whoosh', 1.4); Au().play('swing', 0.6); m.cam.shake(6); ZK.gust(o.x, o.y - 60, 14, -Math.PI / 2 + d.dir * 0.5, 0.3, 1200); }
        if (!o.kv.hide) {
          const u = span(k, 1.6, 2.5);
          o.y = U.lerp(-170, -1100, u * u); o.x += d.dir * 380 * dt;
          SL.copyPose(TMP, PO.launched); TMP[10] = k.t * 14; o.pup.set(TMP, 30);
          o.kv.alpha = 1 - span(k, 2.1, 2.5);
          if (k.t > 2.5) o.kv.hide = true;
        }
        d.h = U.damp(d.h, 0, 4, dt); d.a = U.damp(d.a, 0, 4, dt);
        // and one leaf comes back down for her to catch
        if (at(k, 2.3)) ZK.leaves(f.x + d.dir * 30, f.y - 260, 1, 0);
        winner(k, dt, m, k.t < 2.6 ? K.dualB : K.victory, k.t < 2.6 ? 20 : 6);
        focus(m, f.x + d.dir * 60, -170, 1.15, 2);
        return k.t >= 3.1;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, ZK = SL.ZephraKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          epicStart(k, m, 0.5, '70,130,120', 0.16);
          d.x = o.x; d.h = 0; d.a = 0; d.sky = 0; d.dir = U.sign(o.x - f.x) || 1;
          m.addEnt(new Prop((ctx, p, mm) => { cloudSky(ctx, mm.cam.view(), d.sky, p.t); ZK.drawFunnel(ctx, d.x, 4, d.h, 70, 420, p.t * 1.6, d.a); }, (p) => { if (k.done && d.a < 0.02 && d.sky < 0.02) p.dead = true; }, 'back'));
        }
        // the wind gathers from everywhere at once
        if (k.t < 0.9) {
          victim(k, dt, m, KNEEL);
          winner(k, dt, m, K.spread, 8);
          const V = m.cam.view();
          if (Math.random() < dt * 60) { const y = U.rand(V.y0, -20), s = Math.random() < 0.5 ? -1 : 1; ZK.gust(s < 0 ? V.x0 : V.x1, y, 1, s < 0 ? 0 : Math.PI, 0.05, 1200); }
          d.a = U.damp(d.a, 0.3, 3, dt); d.h = U.damp(d.h, 300, 3, dt);
          focus(m, (f.x + o.x) / 2, -150, 1.1, 3);
          return false;
        }
        // a typhoon stands up out of the stage and takes them, and her with them
        if (at(k, 0.9)) { Au().play('quake', 1); Au().play('whoosh', 1.4); m.cam.shake(12); m.flash('255,255,255', 0.3); }
        if (k.t < 2.6) {
          d.h = U.damp(d.h, 1400, 3, dt); d.a = U.damp(d.a, 1, 4, dt);
          o.vx = o.vy = 0; o.onGround = false;
          o.x = U.damp(o.x, d.x + Math.sin(k.t * 6) * 40, 4, dt); o.y = U.damp(o.y, -300, 1.6, dt);
          SL.copyPose(TMP, PO.launched); TMP[10] = k.t * 11; o.pup.set(TMP, 30);
          f.onGround = false; f.vy = 0; f.x = U.damp(f.x, d.x - d.dir * 240, 3, dt); f.y = U.damp(f.y, -220, 2, dt); f.pup.set(K.glide, 8);
          if (Math.random() < dt * 30) ZK.leaves(d.x + U.rand(-200, 200), -U.rand(0, 400), 1, U.rand(-300, 300));
          focus(m, d.x, -280, 0.78, 2);
          return false;
        }
        // above the clouds: everything still, and very high up
        if (k.t < 3.7) {
          d.sky = U.damp(d.sky, 1, 6, dt); d.a = U.damp(d.a, 0, 5, dt);
          if (at(k, 2.62)) { Au().play('chime', 0.8); m.flash('255,255,255', 0.5); }
          o.x = U.damp(o.x, d.x, 2, dt); o.y = U.damp(o.y, -320 + Math.sin(k.t * 2) * 10, 2, dt);
          SL.copyPose(TMP, PO.launched); TMP[10] = 1.2 + Math.sin(k.t) * 0.2; o.pup.set(TMP, 4);
          f.x = U.damp(f.x, d.x - d.dir * 60, 3, dt); f.y = U.damp(f.y, -520, 3, dt); f.facing = d.dir; f.pup.set(K.spread, 5);
          focus(m, d.x, -360, 0.95, 2);
          return false;
        }
        // she dives and takes them all the way back down through the clouds
        if (k.t < 4.5) {
          const u = span(k, 3.7, 4.5);
          if (at(k, 3.72)) Au().play('whoosh', 1.5);
          d.sky = 1 - span(k, 3.9, 4.4);
          f.y = U.lerp(-520, -40, u * u); o.y = Math.min(0, f.y + 60);
          f.x = U.damp(f.x, o.x, 10, dt);
          f.pup.set(K.dive, 30); f.ghost(0.1); o.pup.set(PO.launched, 20);
          if (Math.random() < dt * 80) { const V = m.cam.view(); FX.add({ type: 'line', x: U.rand(V.x0, V.x1), y: V.y1, vx: 0, vy: -1800, rot: -Math.PI / 2, len: U.rand(40, 100), size: 2, life: 0.4, color: '255,255,255', add: false }); }
          focus(m, o.x, U.lerp(-360, -140, u), 1.0, 8);
          return false;
        }
        if (at(k, 4.5)) {
          f.y = 0; o.y = 0; f.onGround = o.onGround = true;
          FX.ring(o.x, -4, { r0: 10, r1: 320, life: 0.5, color: ZK.WIND, w: 8, add: false });
          for (const s of [-1, 1]) ZK.gust(o.x, -14, 18, s > 0 ? 0 : Math.PI, 0.1, 1400);
          FX.dust(o.x, 0, 20); ZK.leaves(o.x, -10, 24);
          m.flash('255,255,255', 0.6); m.cam.shake(22); Au().play('boom', 1.2); Au().play('heavy', 1);
          FX.decal(o.x, 0, 160, 'crack', 12);
        }
        // the wind dies; leaves come down all over the stage
        victim(k, dt, m, PO.down, 20);
        const V = m.cam.view();
        if (k.t < 6 && Math.random() < dt * 14) ZK.leaves(U.rand(V.x0, V.x1), V.y0 + 40, 1, 40);
        if (k.t > 4.7) { f.x = U.damp(f.x, o.x - d.dir * 110, 3, dt); f.facing = d.dir; }
        winner(k, dt, m, k.t < 5.2 ? K.land : K.victory, 6);
        focus(m, (f.x + o.x) / 2, -120, 1.2, 3);
        return k.t >= 6.6;
      },
    },
  };

  // =====================================================================
  // SUMI — painted out
  // =====================================================================
  KILLS.sumi = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.SumiKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.e = 0; d.pud = 0; d.x = o.x; d.a0 = U.rand(-2.6, -1.8);
          m.addEnt(new Prop((ctx) => {
            if (d.pud > 0.01) { ctx.globalAlpha = 0.95; ctx.fillStyle = SK.SUMI_HEX; ctx.beginPath(); ctx.ellipse(d.x, 1, 70 * d.pud, 9 * d.pud, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
          }, (p) => { if (k.done && k.after > 1) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx) => { if (d.e > 0) SK.enso(ctx, d.x, -90, 120, 16, d.e, 1 - span(k, 2.2, 2.7), d.a0); }, (p) => { if (k.done) p.dead = true; }));
        }
        // the brush goes up
        if (k.t < 0.35) { victim(k, dt, m, PO.hurt); winner(k, dt, m, K.raise, 10); focus(m, (f.x + o.x) / 2, -120, 1.3, 3); return false; }
        // one circle round them, and they stop
        if (k.t < 1.05) {
          d.e = span(k, 0.35, 0.95);
          if (at(k, 0.36)) Au().play('swing', 0.8);
          o.vx = o.vy = 0; o.pup.set(PO.hurt, 4);
          winner(k, dt, m, K.paint, 14);
          focus(m, o.x, -110, 1.4, 3);
          return false;
        }
        // the ink soaks into them: they turn into a painting of themselves
        if (k.t < 1.7) {
          o.kv.sil = SK.SUMI_HEX; o.kv.silA = span(k, 1.05, 1.5);
          if (Math.random() < dt * 20) { const J = o.pup.J; SK.drops(J.hip.x + U.rand(-14, 14), J.hip.y, 1, 60, Math.PI / 2, 0.3); }
          winner(k, dt, m, K.stampUp, 10);
          focus(m, o.x, -110, 1.45, 3);
          return false;
        }
        // the seal, and they run down into the floor
        if (at(k, 1.7)) { m.addEnt(new SK.Stamp(o.x, o.y - 80, 26)); f.pup.snap(K.stamp); Au().play('thunk', 1); m.cam.shake(5); }
        if (!o.kv.hide) {
          const u = span(k, 1.9, 2.6);
          o.kv.cy = 0; o.kv.sy = 1 - u; o.kv.sx = 1 + u * 0.6;
          d.pud = u;
          if (Math.random() < dt * 30) SK.drops(o.x + U.rand(-30, 30), -10, 1, 80);
          if (k.t > 2.6) o.kv.hide = true;
        }
        winner(k, dt, m, k.t < 2.2 ? K.stamp : k.t < 2.7 ? K.idle : K.bow, k.t < 2.2 ? 30 : 6);
        focus(m, (f.x + o.x) / 2, -100, 1.3, 2);
        return k.t >= 3.3;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.SumiKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          epicStart(k, m, 0.1);
          d.x = o.x; d.paper = 0; d.open = 0; d.roll = 0; d.strokes = []; d.si = -1; d.e = 0; d.seal = 0;
          // the scroll: paper over the world, the painting on it, rolling up at the end
          m.addEnt(new Prop((ctx, p, mm) => {
            const V = mm.cam.view(), cx = (V.x0 + V.x1) / 2, full = V.x1 - V.x0 + 40;
            const W = full * Math.min(1, d.open) * (1 - d.roll);
            if (d.paper < 0.01 || W < 2) return;
            ctx.save();
            ctx.beginPath(); ctx.rect(cx - W / 2, V.y0 - 20, W, V.y1 - V.y0 + 40); ctx.clip();
            ctx.globalAlpha = d.paper; ctx.fillStyle = SK.PAPER; ctx.fillRect(cx - W / 2, V.y0 - 20, W, V.y1 - V.y0 + 40);
            ctx.globalAlpha = 1;
            for (const s of d.strokes) s.draw(ctx, Math.min(1, (k.t - s.born) / 0.18), d.paper);
            ctx.restore();
            for (const s of [-1, 1]) { ctx.fillStyle = '#7a5a3a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(cx + s * W / 2 - 10, V.y0 - 20, 20, V.y1 - V.y0 + 40); ctx.strokeRect(cx + s * W / 2 - 10, V.y0 - 20, 20, V.y1 - V.y0 + 40); }
          }, (p) => { if (k.done) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx) => {
            if (d.e > 0 && !o.kv.hide) SK.enso(ctx, d.x, -80, 140, 20, d.e, 1);
            if (d.seal > 0 && !o.kv.hide) SK.seal(ctx, d.x + 120, -40, 22, d.seal, 0.08);
          }, (p) => { if (k.done) p.dead = true; }));
        }
        // the scroll unrolls across the world
        if (k.t < 0.8) {
          d.paper = U.damp(d.paper, 1, 6, dt); d.open = U.ease.out(span(k, 0, 0.8));
          if (at(k, 0.02)) Au().play('creak', 0.8);
          victim(k, dt, m, KNEEL); winner(k, dt, m, K.raise, 8);
          focus(m, (f.x + o.x) / 2, -180, 0.9, 3);
          return false;
        }
        // he paints them a landscape to stand in
        if (k.t < 3.0) {
          const i = Math.floor((k.t - 0.8) / 0.24);
          if (i !== d.si && i < 9) {
            d.si = i;
            const s = [() => SK.mountain(d.x - 160, 340, 260), () => SK.mountain(d.x + 240, 280, 200), () => SK.bamboo(d.x - 260, 420, 0.4),
              () => SK.bamboo(d.x + 230, 460, -0.5), () => SK.bamboo(d.x - 340, 320, 0.2), () => SK.birds(d.x + 40, -470),
              () => SK.bamboo(d.x + 330, 360, -0.2), () => SK.birds(d.x - 320, -520), () => SK.mountain(d.x, 460, 330)][i]();
            s.born = k.t; d.strokes.push(s);
            Au().play(i % 2 ? 'swing' : 'slash', 0.6);
          }
          o.vx = o.vy = 0; o.pup.set(KNEEL, 6);
          o.kv.sil = SK.SUMI_HEX; o.kv.silA = span(k, 1.2, 2.6);
          const side = d.si % 2 ? 1 : -1;
          f.onGround = false; f.vy = 0;
          f.x = U.damp(f.x, d.x + side * 200, 8, dt); f.y = U.damp(f.y, -60 - Math.abs(Math.sin(k.t * 4)) * 120, 6, dt);
          f.facing = U.sign(d.x - f.x) || 1; f.ghost(0.1);
          f.pup.set(((k.t - 0.8) % 0.24) < 0.1 ? K.raise : K.sweep, 30);
          focus(m, d.x, -230, 0.78, 3);
          return false;
        }
        // one circle round the figure in the middle of it, and the seal
        if (k.t < 4.1) {
          f.y = U.damp(f.y, 0, 8, dt); f.onGround = f.y > -2;
          f.x = U.damp(f.x, d.x - 160, 6, dt); f.facing = 1;
          d.e = span(k, 3.0, 3.6);
          if (at(k, 3.02)) Au().play('swing', 1);
          f.pup.set(k.t < 3.65 ? K.paint : K.stampUp, 12);
          if (at(k, 3.85)) { d.seal = 1; f.pup.snap(K.stamp); Au().play('thunk', 1.2); m.cam.shake(6); m.flash(SK.SEAL_RGB, 0.25); }
          focus(m, d.x, -160, 1.0, 3);
          return false;
        }
        // and the scroll rolls up, with them in it
        if (k.t < 5.3) {
          d.roll = U.ease.inOut(span(k, 4.1, 5.1));
          if (at(k, 4.12)) Au().play('creak', 1);
          const V = m.cam.view(), half = ((V.x1 - V.x0 + 40) * (1 - d.roll)) / 2;
          if (!o.kv.hide && Math.abs(o.x - (V.x0 + V.x1) / 2) > half - 30) o.kv.hide = true;
          if (!o.kv.hide && d.roll > 0.85) o.kv.hide = true;
          f.pup.set(K.idle, 6);
          focus(m, d.x, -160, 1.0, 3);
          return false;
        }
        // the world comes back. He tucks the scroll away, and bows
        o.kv.hide = true;
        d.paper = U.damp(d.paper, 0, 4, dt);
        if (at(k, 5.3)) { m.gradeT.dark = 0; Au().play('bell', 0.5); }
        winner(k, dt, m, k.t < 5.9 ? K.idle : K.bow, 5);
        focus(m, f.x, -110, 1.3, 3);
        return k.t >= 6.8;
      },
    },
  };

  // =====================================================================
  // SOMNI — put to bed
  // =====================================================================
  /** a quilt over a body lying at (x, y), w long */
  function quilt(ctx, x, y, w, a, dir) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.beginPath(); ctx.moveTo(-w * 0.45, 2); ctx.quadraticCurveTo(-w * 0.5, -30, -w * 0.3, -34); ctx.quadraticCurveTo(0, -44, w * 0.4, -30); ctx.quadraticCurveTo(w * 0.55, -16, w * 0.5, 2); ctx.closePath();
    ctx.fillStyle = '#c9b4e6'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = '#9a78b8'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * w * 0.16, -36); ctx.lineTo(i * w * 0.16, 0); ctx.stroke(); }
    ctx.fillStyle = '#fbf8ff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(-w * 0.58, -10, 26, 12, -0.1, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** a starry night over the view, with a moon */
  function dreamNight(ctx, V, a, moonY, t) {
    if (a <= 0.01) return;
    ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, V.y0, 0, V.y1);
    g.addColorStop(0, '#120c28'); g.addColorStop(1, '#3a2a62');
    ctx.fillStyle = g; ctx.fillRect(V.x0 - 20, V.y0 - 20, V.x1 - V.x0 + 40, V.y1 - V.y0 + 40);
    ctx.fillStyle = '#fff6d0';
    for (let i = 0; i < 60; i++) { const x = V.x0 + ((i * 197) % (V.x1 - V.x0)), y = V.y0 + ((i * 113) % ((V.y1 - V.y0) * 0.8)), r = 1 + (i % 3) * 0.8 + Math.sin(t * 3 + i) * 0.6; ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, TAU); ctx.fill(); }
    // a crescent moon
    const mx = (V.x0 + V.x1) / 2 + 220, R = 90;
    ctx.globalAlpha = a * a;
    ctx.fillStyle = '#fff2b8'; ctx.beginPath(); ctx.arc(mx, moonY, R, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1e1540'; ctx.beginPath(); ctx.arc(mx + 40, moonY - 24, R * 0.86, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    return mx;
  }
  KILLS.somni = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, DK = SL.SomniKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.q = 0; d.dir = U.sign(o.x - f.x) || 1;
          m.addEnt(new Prop((ctx) => quilt(ctx, o.x - d.dir * 6, -2, 130, d.q, -d.dir), (p) => { if (k.done && k.after > 1) p.dead = true; }));
        }
        // he yawns at them, and they catch it
        if (k.t < 0.9) {
          victim(k, dt, m, k.t < 0.4 ? PO.hurt : K.yawn, 6);
          winner(k, dt, m, K.yawn, 8);
          if (at(k, 0.3)) { m.addEnt(new DK.Zz(f.x, f.y - 150)); Au().play('bass', 0.4); }
          if (at(k, 0.6)) m.addEnt(new DK.Zz(o.x, o.y - 150, '255,255,255', 1.2));
          focus(m, (f.x + o.x) / 2, -120, 1.3, 3);
          return false;
        }
        // they sit down, and lie down, right there on the stage
        if (k.t < 1.6) { victim(k, dt, m, KNEEL, 6); winner(k, dt, m, K.idle, 6); focus(m, o.x, -90, 1.4, 3); return false; }
        if (k.t < 2.0) { victim(k, dt, m, PO.down, 5); winner(k, dt, m, K.idle, 6); return false; }
        // he sleepwalks over and tucks them in
        victim(k, dt, m, PO.down, 8);
        f.x = U.damp(f.x, o.x - d.dir * 90, 3, dt); f.facing = d.dir;
        d.q = span(k, 2.1, 2.5);
        if (at(k, 2.1)) Au().play('whoosh', 0.4);
        if (at(k, 2.6)) { m.addEnt(new DK.Zz(o.x + d.dir * 30, o.y - 60, '255,255,255', 1.6)); DK.sparkles(o.x, o.y - 40, 6, 40); Au().play('chime', 0.5); }
        winner(k, dt, m, k.t < 2.5 ? K.flopA : K.victory, 8);
        focus(m, (f.x + o.x) / 2, -90, 1.35, 3);
        return k.t >= 3.4;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, DK = SL.SomniKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          epicStart(k, m, 0.2);
          d.night = 0; d.moonY = -250; d.bub = 0; d.n = 0; d.black = 0; d.mx = o.x + 220; d.dir = U.sign(o.x - f.x) || 1; d.bx = o.x; d.by = -100;
          m.addEnt(new Prop((ctx, p, mm) => { const mx = dreamNight(ctx, mm.cam.view(), d.night, d.moonY, p.t); if (mx) d.mx = mx; }, (p) => { if (k.done) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx, p, mm) => {
            // the dream bubble round them
            if (d.bub > 0.01 && !o.kv.hide) {
              ctx.globalAlpha = d.bub; ctx.fillStyle = 'rgba(210,190,255,0.22)'; ctx.beginPath(); ctx.arc(d.bx, d.by, 92, 0, TAU); ctx.fill();
              ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(d.bx, d.by, 70, -2.5, -1.7); ctx.stroke();
              ctx.globalAlpha = 1;
            }
            // sheep jumping over them, one after another
            for (const s of d.sheep || []) { const u = (k.t - s.t0) / 0.7; if (u < 0 || u > 1) continue; DK.drawSheep(ctx, U.lerp(d.bx - 260, d.bx + 260, u), d.by - 40 - Math.sin(u * Math.PI) * 190, 1.4, 1, p.t, false, 1); }
            // lights out
            if (d.black > 0.01) { const V = mm.cam.view(); ctx.globalAlpha = d.black; ctx.fillStyle = '#05030a'; ctx.fillRect(V.x0 - 20, V.y0 - 20, V.x1 - V.x0 + 40, V.y1 - V.y0 + 40); ctx.globalAlpha = 1; }
          }, (p) => { if (k.done) p.dead = true; }));
        }
        // night falls on the stage, and the moon comes up
        if (k.t < 1.0) {
          d.night = U.damp(d.night, 1, 4, dt); d.moonY = U.damp(d.moonY, -420, 3, dt);
          if (at(k, 0.05)) Au().play('chime', 0.6);
          victim(k, dt, m, KNEEL); winner(k, dt, m, K.idle, 6);
          focus(m, (f.x + o.x) / 2, -200, 0.85, 3);
          return false;
        }
        d.moonY = U.damp(d.moonY, -420, 3, dt);
        // they float up, asleep, in a dream bubble
        if (k.t < 2.0) {
          d.bub = U.damp(d.bub, 1, 6, dt);
          d.by = U.damp(d.by, -260, 2.5, dt);
          o.onGround = false; o.vx = o.vy = 0; o.x = d.bx; o.y = d.by + 60;
          o.pup.set(K.curl, 6);
          winner(k, dt, m, K.stretch, 6);
          focus(m, d.bx, -260, 0.85, 3);
          return false;
        }
        // five sheep go over them, and each one sends them deeper
        if (k.t < 4.2) {
          if (!d.sheep) d.sheep = [];
          const i = Math.floor((k.t - 2.0) / 0.42);
          if (i < 5 && i >= d.sheep.length) {
            d.sheep.push({ t0: k.t });
            Au().play('boing', 0.8 + i * 0.12);
            if (!SL.Settings.get('hideCallouts')) FX.text(d.bx, d.by - 160, String(i + 1), DK.STAR_HEX, 34);
            DK.sparkles(d.bx, d.by - 60, 3, 40);
          }
          o.x = d.bx; o.y = d.by + 60 + Math.sin(k.t * 2) * 6; o.pup.set(K.curl, 6);
          winner(k, dt, m, K.idle, 6);
          focus(m, d.bx, -280, 0.85, 3);
          return false;
        }
        // the bubble drifts off to the moon and settles there
        if (k.t < 5.2) {
          const u = U.ease.inOut(span(k, 4.2, 5.1));
          o.x = U.damp(o.x, d.mx - 30, 2.5, dt); d.bx = o.x;
          d.by = U.lerp(-260, -470, u); o.y = d.by + 60;
          o.kv.alpha = 1 - span(k, 4.7, 5.1); d.bub = o.kv.alpha;
          if (k.t > 5.1) o.kv.hide = true;
          winner(k, dt, m, K.victory, 5);
          focus(m, (f.x + o.x) / 2, -300, 0.8, 2);
          return false;
        }
        // lights out
        o.kv.hide = true;
        if (k.t < 6.0) {
          d.black = U.damp(d.black, 1, 10, dt);
          if (at(k, 5.25)) { Au().play('tick', 0.8); m.addEnt(new DK.Zz(f.x, f.y - 150, '255,255,255', 1.6)); }
          winner(k, dt, m, K.slump, 6);
          return false;
        }
        // morning: just him, standing asleep
        d.black = U.damp(d.black, 0, 4, dt); d.night = U.damp(d.night, 0, 4.5, dt);
        if (at(k, 6.0)) { m.gradeT.dark = 0; Au().play('chime', 0.8); }
        winner(k, dt, m, k.t < 6.4 ? K.stretch : K.victory, 5);
        focus(m, f.x, -110, 1.3, 3);
        return k.t >= 7.0;
      },
    },
  };
  // =====================================================================
  // SOLIS — lunch
  // =====================================================================
  /** whoever it is, down to the bones. dark: how charred */
  function drawBones(ctx, pup, alpha, dark) {
    const J = pup.J, BK = SL.BoneKit, s = J.s; ctx.save(); ctx.globalAlpha = alpha;
    for (const [a, b, w] of [[J.hip, J.kB, 4.6], [J.kB, J.fB, 4], [J.sh, J.eB, 4], [J.eB, J.hB, 3.6], [J.neck, J.hip, 4.4], [J.hip, J.kF, 4.6], [J.kF, J.fF, 4], [J.sh, J.eF, 4], [J.eF, J.hF, 3.6]]) BK.drawBone(ctx, a.x, a.y, b.x, b.y, w * s, alpha);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const x = U.lerp(J.neck.x, J.hip.x, 0.2 + i * 0.17), y = U.lerp(J.neck.y, J.hip.y, 0.2 + i * 0.17), w = (10 - i * 1.6) * s; for (const [c, l] of [[SL.INK, 5], ['#f4ecd8', 2.6]]) { ctx.strokeStyle = c; ctx.lineWidth = l * s; ctx.beginPath(); ctx.moveTo(x - J.fw.x * w, y - J.fw.y * w); ctx.quadraticCurveTo(x, y - 4 * s, x + J.fw.x * w, y + J.fw.y * w + 2 * s); ctx.stroke(); } }
    ctx.globalAlpha = alpha; BK.drawSkull(ctx, J.head.x, J.head.y, 12.5 * s, 0);
    ctx.restore();
    if (dark > 0) for (const q of [J.head, J.hF, J.fB]) if (Math.random() < 0.05 * dark) FX.add({ type: 'smoke', x: q.x, y: q.y, vx: U.rand(-14, 14), vy: -U.rand(30, 80), life: 0.8, size: 4, size1: 13, color: '70,60,56', add: false, alpha: 0.6 });
  }
  KILLS.solis = {
    // the sun has them for lunch
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.SolisKit;
        if (at(k, 0.01)) {
          faceVictim(k); const C = Object.assign({}, SK.HOURS[1]);
          Object.assign(d, { S: { x: U.clamp(o.x + k.sd * 30, 200, m.arena.width - 200), y: -345 }, a: 0, r: 44, C, spin: 0, beat: 0, rope: { tx: o.x }, bones: 0, burp: 0 });
          m.addEnt(new Prop((ctx) => {
            if (d.a < 0.01) return; const r = d.r * (1 + d.beat * 0.16), S = d.S;
            ctx.save(); ctx.globalAlpha = d.a * 0.22; ctx.fillStyle = '#ffcf5a'; ctx.beginPath(); ctx.arc(S.x, S.y, r * 2.2, 0, TAU); ctx.fill(); ctx.restore();
            SK.drawSun(ctx, S.x, S.y, r, d.spin, d.a, 14, C);
          }, (p, q) => { d.spin += q * (d.full ? 4 : 0.7); d.beat = U.damp(d.beat, 0, 7, q); if (k.done) { d.a = U.damp(d.a, 0, 8, q); if (d.a < 0.02) p.dead = true; } }, 'back'));
          // whoever's in there shows through; and then what comes out
          m.addEnt(new Prop((ctx) => {
            if (d.full) { const r = d.r * (1 + d.beat * 0.16), S = d.S; ctx.save(); ctx.globalAlpha = 0.62; ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(S.x, S.y, r, 0, TAU); ctx.fill(); ctx.restore(); }
            if (d.bones > 0) drawBones(ctx, o.pup, d.bones, 1);
          }, (p) => { if (k.done) p.dead = true; }, 'front'));
          Au().play('bell', 0.8);
        }
        // he calls it up
        if (k.t < 0.6) { d.a = U.damp(d.a, 1, 9, dt); d.S.y = U.lerp(-240, -345, U.ease.out(span(k, 0, 0.5))); victim(k, dt, m, PO.hurt); winner(k, dt, m, K.call, 12); focus(m, (f.x + o.x) / 2, -170, 1.05, 3); return false; }
        // it ropes them
        if (at(k, 0.6)) { d.rope.tx = o.x; d.loop = m.addEnt(new SK.Loop(f, d.S, d.rope, d.C)); d.rope.struck = true; Au().play('whoosh', 1); Au().play('fire', 0.7); }
        if (at(k, 0.78)) { d.rope.grab = o; m.cam.shake(8); Au().play('zap', 0.7); SK.burst(o.x, o.y - 60, 90, 8); d.y0 = o.y; d.x0 = o.x; }
        if (k.t < 1.15) { o.vx = o.vy = 0; if (d.rope.grab) { o.kv.shake = 0.7; o.y = U.damp(o.y, -26, 8, dt); o.onGround = false; } o.pup.set(k.t > 0.9 ? ARMS_UP : PO.hurt, 14); winner(k, dt, m, k.t < 0.8 ? K.call : K.haulA, 14); focus(m, (f.x + o.x) / 2, -170, 1.1, 3); return false; }
        // up they go, and in
        if (k.t < 1.65) { const u = U.ease.in(span(k, 1.15, 1.6)); o.x = U.lerp(d.x0, d.S.x, u); o.y = U.lerp(-26, d.S.y + 58, u); o.pup.set(k.t % 0.2 < 0.1 ? ARMS_UP : WRITHE, 20); winner(k, dt, m, K.haulB, 20); focus(m, (f.x + o.x) / 2, -220, 1.0, 4); return false; }
        if (at(k, 1.65)) { d.full = true; d.rope.loopOff = true; d.beat = 1; m.cam.shake(12); m.flash('255,230,160', 0.25); Au().play('boom', 0.7); SK.burst(d.S.x, d.S.y, 170, 14); }
        // three gulps, and each one there's less of them
        if (k.t < 3.0) {
          o.x = d.S.x + Math.sin(k.t * 50) * 3; o.y = d.S.y + 58; o.kv.shake = 0; o.pup.set(k.t % 0.24 < 0.12 ? WRITHE : ARMS_UP, 22); o.kv.sil = SL.INK; o.kv.silA = span(k, 1.65, 2.0);
          for (const q of [1.95, 2.3, 2.65]) if (at(k, q)) { d.beat = 1; d.r += 10; m.cam.shake(7); Au().play('fire', 0.9); Au().play('bell', 0.5); FX.fireBurst(d.S.x, d.S.y, 9, 460, 1.2); }
          if (k.t > 2.3) { o.kv.alpha = 1 - span(k, 2.3, 2.6); d.bones = span(k, 2.3, 2.6); }
          if (Math.random() < dt * 40) { const a = Math.random() * TAU; FX.add({ type: 'fire', x: d.S.x + Math.cos(a) * d.r, y: d.S.y + Math.sin(a) * d.r, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160 - 60, life: 0.4, size: 16, size1: 3 }); }
          winner(k, dt, m, k.t < 2.5 ? K.heave : K.flare, 8); focus(m, U.lerp(f.x, d.S.x, 0.6), -250, 1.05, 3); return false;
        }
        o.kv.alpha = 0; d.r = U.damp(d.r, 44, 6, dt);
        // pah
        if (at(k, 3.0)) { d.full = false; d.beat = -1.2; o.x = d.S.x; o.y = d.S.y + 70; o.vy = 200; o.vx = 0; o.onGround = false; Au().play('pop', 1); Au().play('whoosh', 0.6); for (let i = 0; i < 9; i++) FX.add({ type: 'smoke', x: d.S.x + U.rand(-20, 20), y: d.S.y + 40, vx: U.rand(-90, 90), vy: U.rand(40, 200), drag: 2, life: 0.9, size: 9, size1: 26, color: '90,74,66', add: false, alpha: 0.7 }); }
        if (!d.pile && k.t < 4.05) { fall(o, dt, m); if (o.y >= 0 && !d.land) { d.land = true; Au().play('crunch', 0.6); FX.dust(o.x, 0, 8); m.cam.shake(6); } o.pup.set(d.land ? KNEEL : ARMS_UP, d.land ? 16 : 10); if (d.land && k.t > 3.65) { o.pup.set(PO.hurt, 5); o.x += Math.sin(k.t * 70) * 0.7; } winner(k, dt, m, K.stance, 8); focus(m, (f.x + o.x) / 2, -130, 1.3, 4); return false; }
        if (!d.pile) { d.pile = true; d.bones = 0; o.kv.hide = true; m.addEnt(bonePile(o.x, 11)); ash([{ x: o.x, y: -60 }, { x: o.x, y: -30 }, { x: o.x, y: -90 }], 0, '90,74,66'); Au().play('crumble', 0.8); Au().play('crunch', 0.5); }
        if (at(k, 4.6)) { d.beat = 1; Au().play('chime', 0.5); }
        winner(k, dt, m, k.t < 4.5 ? K.stance : K.bow, 8); focus(m, (f.x + o.x) / 2, -120, 1.3, 3);
        return k.t >= 5.4;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, SK = SL.SolisKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          epicStart(k, m, 0.2);
          Object.assign(d, { night: 0, sun: 0, sx: o.x + k.sd * 140, sy: 260, sr: 150, x: o.x });
          m.addEnt(new Prop((ctx, p, mm) => {
            const V = mm.cam.view();
            if (d.night > 0.01) {
              ctx.globalAlpha = d.night;
              const g = ctx.createLinearGradient(0, V.y0, 0, 0);
              g.addColorStop(0, '#120e22'); g.addColorStop(1, '#3a2a4a');
              ctx.fillStyle = g; ctx.fillRect(V.x0 - 20, V.y0 - 20, V.x1 - V.x0 + 40, -V.y0 + 20);
              ctx.globalAlpha = d.night * d.sun * 0.8;
              const g2 = ctx.createLinearGradient(0, -460, 0, 0);
              g2.addColorStop(0, 'rgba(255,160,60,0)'); g2.addColorStop(1, 'rgba(255,160,60,0.9)');
              ctx.fillStyle = g2; ctx.fillRect(V.x0 - 20, -460, V.x1 - V.x0 + 40, 460);
              ctx.globalAlpha = 1;
            }
            if (d.sun > 0.01) {
              // only above the horizon
              ctx.save();
              ctx.beginPath(); ctx.rect(V.x0 - 20, V.y0 - 20, V.x1 - V.x0 + 40, -V.y0 + 20); ctx.clip();
              ctx.globalAlpha = d.sun * 0.25; ctx.fillStyle = '#ffe9a0';
              ctx.beginPath(); ctx.arc(d.sx, d.sy, d.sr * 2.1, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
              SK.drawSun(ctx, d.sx, d.sy, d.sr, p.t * 0.3, d.sun, 16);
              ctx.restore();
            }
          }, (p) => { if (k.done && d.night < 0.02 && d.sun < 0.02) p.dead = true; }, 'back'));
          Au().stopMusic(0.3);
          Au().play('bell', 1);
        }
        // night falls on the arena
        if (k.t < 0.9) {
          d.night = U.damp(d.night, 1, 4, dt);
          victim(k, dt, m, KNEEL, 8);
          winner(k, dt, m, K.bow, 8);
          focus(m, (f.x + o.x) / 2, -130, 1.1, 3);
          return false;
        }
        // the sun comes up behind them; they're only a shadow against it
        if (k.t < 2.4) {
          if (at(k, 0.95)) Au().play('charge', 1.1);
          d.sun = U.damp(d.sun, 1, 3, dt);
          d.sy = U.lerp(260, -150, U.ease.out(span(k, 0.9, 2.2)));
          o.kv.sil = SL.INK; o.kv.silA = span(k, 1.2, 1.9);
          victim(k, dt, m, ARMS_UP, 5);
          winner(k, dt, m, K.cutin, 6);
          focus(m, (f.x + o.x) / 2, -170, 0.95, 2);
          return false;
        }
        // he points: they rise toward it, and turn to light
        if (k.t < 4.4) {
          if (at(k, 2.4)) { Au().play('chime', 0.9); m.flash('255,250,220', 0.3); }
          const u = span(k, 2.4, 4.2);
          o.vx = o.vy = 0; o.onGround = false;
          o.x = U.damp(o.x, U.lerp(d.x, d.sx, 0.5), 1.2, dt); o.y = U.lerp(0, -200, U.ease.inOut(u));
          o.pup.set(ARMS_UP, 4);
          o.kv.sil = u < 0.35 ? SL.INK : '#fff6d0'; o.kv.silA = u < 0.35 ? 1 - u / 0.35 * 0.6 : Math.min(1, (u - 0.35) * 3);
          o.kv.alpha = 1 - span(k, 3.5, 4.3);
          if (k.t > 3.0 && Math.random() < dt * 60) { const q = bodyPts(o, 1)[0]; const ang = Math.atan2(d.sy - q.y, d.sx - q.x); FX.add({ type: 'mote', x: q.x, y: q.y, vx: Math.cos(ang) * 220, vy: Math.sin(ang) * 220, life: 1.1, size: 3.5, rot: Math.random() * 6, vr: 8, color: '255,236,160', add: false }); }
          winner(k, dt, m, K.point, 6);
          focus(m, U.lerp(f.x, d.sx, 0.4), -220, 0.95, 2);
          return false;
        }
        o.kv.hide = true;
        // and the sun goes down, taking them with it
        if (k.t < 5.6) {
          if (at(k, 4.45)) Au().play('bell', 0.8);
          d.sy = U.lerp(-150, 320, U.ease.in(span(k, 4.4, 5.5)));
          d.night = U.damp(d.night, 0.6, 2, dt);
          winner(k, dt, m, K.bow, 5);
          focus(m, U.lerp(f.x, d.sx, 0.3), -160, 1.0, 2);
          return false;
        }
        d.sun = U.damp(d.sun, 0, 6, dt); d.night = U.damp(d.night, 0, 2.5, dt);
        if (at(k, 5.6)) m.gradeT.dark = 0;
        winner(k, dt, m, k.t < 6.0 ? K.bow : K.stance, 5);
        focus(m, f.x, -110, 1.3, 2);
        return k.t >= 6.6;
      },
    },
  };

  // =====================================================================
  // KARI — reaped
  // =====================================================================
  KILLS.kari = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, KK = SL.KariKit;
        if (at(k, 0.01)) { faceVictim(k); f.pup.fx.hookTo = o; Au().play('throw', 0.9); Au().play('clang', 0.6); }
        // the chain round their ankle...
        if (k.t < 0.3) {
          victim(k, dt, m, PO.hurt);
          winner(k, dt, m, K.throwB, 20);
          focus(m, (f.x + o.x) / 2, -110, 1.35, 3);
          return false;
        }
        // ...and their feet go out from under them
        if (at(k, 0.3)) { Au().play('whoosh', 1); d.x0 = o.x; KK.chaff(o.x, -10, 6); }
        if (k.t < 0.9) {
          const u = span(k, 0.3, 0.9);
          o.vx = o.vy = 0; o.onGround = false;
          o.x = U.lerp(d.x0, U.lerp(d.x0, f.x, 0.4), u); o.y = -Math.sin(u * Math.PI) * 190;
          SL.copyPose(TMP, PO.launched); TMP[10] = -k.sd * u * 4.2; o.pup.set(TMP, 40);
          winner(k, dt, m, K.whirl, 20);
          focus(m, (f.x + o.x) / 2, -150, 1.2, 3);
          return false;
        }
        if (at(k, 0.9)) { o.y = 0; o.onGround = true; f.pup.fx.hookTo = null; FX.dust(o.x, 0, 14); FX.decal(o.x, 0, 80, 'crack', 8); m.cam.shake(14); Au().play('heavy', 1); KK.chaff(o.x, -10, 10); KK.sparks(o.x, -20, 8); }
        victim(k, dt, m, PO.down, 30);
        // she shoulders the sickle
        winner(k, dt, m, k.t < 1.5 ? K.slam : K.shoulder, 8);
        if (at(k, 1.6)) Au().play('clack', 0.6);
        focus(m, (f.x + o.x) / 2, -100, 1.3, 3);
        return k.t >= 2.6;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, KK = SL.KariKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          epicStart(k, m, 0.15);
          Object.assign(d, { field: 0, moon: 0, sky: 0, split: 0, mx: (f.x + o.x) / 2 + k.sd * 60, my: -330, mr: 115 });
          m.addEnt(new KK.Field(k, d));
          Au().stopMusic(0.3);
        }
        // dusk; the wheat comes up out of the stage, and the moon with it
        if (k.t < 1.2) {
          d.sky = U.damp(d.sky, 1, 3, dt); d.field = U.damp(d.field, 1, 2.5, dt); d.moon = U.damp(d.moon, 1, 2, dt);
          victim(k, dt, m, KNEEL, 6);
          winner(k, dt, m, K.idle, 6);
          focus(m, (f.x + o.x) / 2, -150, 1.0, 2);
          return false;
        }
        // she walks to them through the field, sickle low
        if (k.t < 2.6) {
          if (at(k, 1.25)) Au().play('sand', 0.4);
          const tx = o.x - k.sd * 70;
          f.x = U.damp(f.x, tx, 1.6, dt);
          SL.copyPose(TMP, K.idle); TMP[6] += Math.sin(k.t * 7) * 0.35; TMP[8] -= Math.sin(k.t * 7) * 0.35; f.pup.set(TMP, 10);
          victim(k, dt, m, KNEEL, 6);
          focus(m, (f.x + o.x) / 2, -140, 1.15, 2);
          return false;
        }
        // stillness. Then one cut
        if (k.t < 3.2) { winner(k, dt, m, K.reapA, 8); victim(k, dt, m, KNEEL, 6); focus(m, o.x, -120, 1.35, 3); return false; }
        if (at(k, 3.2)) {
          f.pup.snap(K.reapB); f.pup.trailOn = 'handF';
          KK.crescent(o.x, o.y - 70, k.sd > 0 ? -1.0 : Math.PI + 1.0, 200, 0.45);
          m.flash('255,255,255', 0.8); m.cam.shake(12);
          Au().play('slash', 1.5); Au().play('heavy', 0.6);
          d.split = 0.01;
        }
        if (k.t < 4.4) {
          d.split = Math.min(1, d.split + dt * 2);
          if (at(k, 3.5)) f.pup.trailOn = null;
          // a beat... then the field around them falls, and so do they
          if (at(k, 3.7)) { d.cutX = o.x; d.cutR = 150; KK.chaff(o.x, -40, 30); o.kv.cuts = [0.4]; o.kv.sep = 0; FX.cutBurst(o.x, o.y - 60, 16, 1.4); Au().play('slice', 1.1); }
          if (k.t > 3.7) { o.kv.sep = 22 * span(k, 3.7, 4.1); o.kv.drop = 60 * span(k, 3.8, 4.2); o.kv.prot = 0.45 * span(k, 3.75, 4.2); }
          winner(k, dt, m, K.reapB, 10);
          victim(k, dt, m, KNEEL, 6);
          focus(m, o.x, -120, 1.3, 2);
          return false;
        }
        // the wheat closes over them; she shoulders the sickle and walks off
        o.kv.alpha = 1 - span(k, 4.4, 5.2);
        if (k.t > 5.2) o.kv.hide = true;
        d.cutR = U.damp(d.cutR, 0, 0.8, dt);
        if (k.t > 4.8) { f.facing = -k.sd; f.x += -k.sd * 70 * dt; SL.copyPose(TMP, K.shoulder); TMP[6] += Math.sin(k.t * 6) * 0.3; TMP[8] -= Math.sin(k.t * 6) * 0.3; f.pup.set(TMP, 8); }
        else winner(k, dt, m, K.shoulder, 6);
        if (at(k, 5.0)) Au().play('clack', 0.5);
        focus(m, (f.x + o.x) / 2, -150, 1.05, 2);
        if (k.t > 6.0) { d.sky = U.damp(d.sky, 0, 2, dt); d.field = U.damp(d.field, 0, 2, dt); d.moon = U.damp(d.moon, 0, 2, dt); if (at(k, 6.0)) m.gradeT.dark = 0; }
        return k.t >= 6.8;
      },
    },
  };

  // =====================================================================
  // REVA — sawn through / timber
  // =====================================================================
  /** a tall pine, drawn from its base; fall = how far it has toppled (radians), cut = the notch at the base */
  function pine(ctx, x, h, fall, cut, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, 0); ctx.rotate(fall);
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#7a5232'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.rect(-9, -h * 0.3, 18, h * 0.3); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const y0 = -h * (0.22 + i * 0.24), w = 62 - i * 14, hh = h * 0.36;
      ctx.fillStyle = i % 2 ? '#2f6b45' : '#285c3c';
      ctx.beginPath(); ctx.moveTo(-w, y0); ctx.lineTo(0, y0 - hh); ctx.lineTo(w, y0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (cut > 0) { ctx.fillStyle = '#f0d6a2'; ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(-9 + 18 * cut, -10); ctx.lineTo(-9, -14); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  /** a neat stack of cut logs */
  function logPile(ctx, x, n, a) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 3; ctx.strokeStyle = INK;
    let row = 0, i = 0;
    while (i < n) {
      const per = 5 - row;
      for (let j = 0; j < per && i < n; j++, i++) {
        const lx = x + (j - (per - 1) / 2) * 30, ly = -15 - row * 26;
        ctx.fillStyle = '#7a5232'; ctx.beginPath(); ctx.arc(lx, ly, 14, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e7c992'; ctx.beginPath(); ctx.arc(lx, ly, 9, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(122,82,50,0.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(lx, ly, 4.5, 0, TAU); ctx.stroke();
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
      }
      row++;
    }
    ctx.restore();
  }
  KILLS.reva = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, RK = SL.RevaKit;
        if (at(k, 0.01)) { faceVictim(k); Au().play('rev', 1); f.pup.fx.run = 1; f.pup.fx.hot = 1; }
        // revving, then straight in
        if (k.t < 0.25) { victim(k, dt, m, PO.hurt); winner(k, dt, m, K.revA, 20); focus(m, (f.x + o.x) / 2, -100, 1.35, 3); return false; }
        if (k.t < 1.0) {
          if (at(k, 0.25)) { d.x0 = f.x; Au().play('saw', 1); }
          f.x = U.damp(f.x, o.x - k.sd * 64, 12, dt);
          winner(k, dt, m, K.grind, 30);
          o.vx = 0; o.pup.set(Math.floor(k.t * 14) % 2 ? PO.hurt : PO.hurt2, 40); o.kv.shake = 0.8;
          if (Math.random() < dt * 50) { const c = o.center(); RK.grind(c.x - k.sd * 8, c.y + U.rand(-8, 8), k.sd); }
          if (Math.floor(k.t * 6) !== Math.floor(k.pt * 6)) Au().play('saw', 0.8);
          focus(m, (f.x + o.x) / 2, -100, 1.5, 4);
          return false;
        }
        // ...out the other side
        if (at(k, 1.0)) {
          f.x = o.x + k.sd * 80; f.facing = -k.sd; f.pup.snap(K.thrustB);
          o.kv.shake = 0;
          FX.add({ type: 'line', x: o.x, y: o.y - 60, rot: 0, len: 120, life: 0.3, size: 4, color: '255,236,200', add: false });
          RK.sparks(o.x, o.y - 60, 16); RK.dust(o.x, o.y - 60, 10);
          Au().play('slash', 1);
        }
        if (k.t < 1.4) { winner(k, dt, m, K.thrustB, 10); o.pup.set(PO.hurt, 10); focus(m, o.x, -100, 1.4, 3); return false; }
        // a beat... and the top half slides off
        if (at(k, 1.4)) { o.kv.cuts = [Math.PI / 2 + 0.12 * k.sd]; o.kv.sep = 0; Au().play('slice', 1); }
        o.kv.sep = 6 * span(k, 1.4, 1.6); o.kv.drop = 52 * span(k, 1.55, 1.95); o.kv.prot = 1.2 * U.ease.in(span(k, 1.5, 1.95)) * -k.sd;
        if (at(k, 1.95)) { FX.dust(o.x, 0, 10); m.cam.shake(6); Au().play('thunk', 1); }
        o.pup.set(PO.hurt, 10);
        // she throws the saw up in the air (the engine coughs)
        winner(k, dt, m, k.t < 2.1 ? K.idle : K.victory, 12);
        if (at(k, 2.3)) { f.pup.fx.hot = 0; Au().play('sputter', 0.9); const J = f.pup.J; RK.puff(J.eF.x, J.eF.y, 8, true); }
        focus(m, (f.x + o.x) / 2, -100, 1.3, 3);
        return k.t >= 2.8;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, RK = SL.RevaKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          epicStart(k, m, 0.3);
          Au().stopMusic(0.3);
          // a stand of pines comes up round them
          d.trees = [];
          for (let i = 0; i < 5; i++) {
            const side = i % 2 ? 1 : -1, x = o.x + (i === 0 ? 0 : side * (60 + Math.ceil(i / 2) * 110)) - k.sd * 40;
            d.trees.push({ x: U.clamp(x, 80, m.arena.width - 80), h: U.rand(320, 400), up: 0, cut: 0, fall: 0, fv: 0, dir: U.sign(o.x - x) || k.sd, done: false });
          }
          d.pile = 0;
          m.addEnt(new Prop((ctx) => {
            for (const t of d.trees) pine(ctx, t.x, t.h * t.up, t.fall, t.cut, 1 - (t.fade || 0));
            logPile(ctx, o.x, Math.round(d.pile * 12), Math.min(1, d.pile * 3));
          }, (p) => { if (k.done && k.after > 4) p.dead = true; }, 'back'));
        }
        const trees = d.trees;
        // the pines come up out of the stage
        if (k.t < 1.0) {
          for (const t of trees) t.up = U.damp(t.up, 1, 3.5, dt);
          victim(k, dt, m, KNEEL, 6);
          winner(k, dt, m, K.idle, 8);
          if (at(k, 0.1)) Au().play('rock', 0.8);
          focus(m, o.x, -190, 0.85, 2);
          return false;
        }
        // cough... cough... ROAR
        if (k.t < 1.6) {
          victim(k, dt, m, KNEEL, 6);
          winner(k, dt, m, Math.floor(k.t * 5) % 2 ? K.cord : K.cordA, 30);
          if (at(k, 1.1) || at(k, 1.3)) { Au().play('sputter', 0.8); const J = f.pup.J; RK.puff(J.eF.x, J.eF.y, 4, true); }
          if (at(k, 1.5)) { Au().play('rev', 1.3); f.pup.fx.run = 1; f.pup.fx.hot = 1; m.cam.shake(8); }
          focus(m, (f.x + o.x) / 2, -150, 1.0, 3);
          return false;
        }
        // a hectic blur from trunk to trunk, cutting every one
        if (k.t < 3.1) {
          const u = span(k, 1.6, 3.0), idx = Math.min(trees.length - 1, Math.floor(u * trees.length));
          const order = trees.slice().sort((a, b) => a.x - b.x);
          const t = order[idx];
          f.x = U.damp(f.x, t.x - 30 * (idx % 2 ? 1 : -1), 18, dt); f.y = 0;
          f.facing = U.sign(t.x - f.x) || f.facing;
          winner(k, dt, m, K.grind, 40); f.ghost(0.05);
          t.cut = Math.min(1, t.cut + dt * 6);
          if (Math.random() < dt * 40) { RK.sparks(t.x, -12, 2); RK.dust(t.x, -12, 2); }
          if (Math.floor(k.t * 8) !== Math.floor(k.pt * 8)) Au().play('saw', 0.8);
          victim(k, dt, m, KNEEL, 6);
          focus(m, o.x, -170, 0.9, 3);
          return false;
        }
        // TIMBER!
        if (at(k, 3.1)) {
          f.x = U.clamp(o.x - k.sd * 300, 80, m.arena.width - 80); f.facing = k.sd;
          FX.text(o.x, -460, 'TIMBER!', '#ffd08a', 60);
          Au().play('creak', 1.2);
        }
        if (k.t < 4.6) {
          trees.forEach((t, i) => {
            if (k.t > 3.15 + i * 0.12) { t.fv += dt * 2.4; t.fall += t.dir * t.fv * dt * (0.6 + Math.abs(t.fall)); }
            if (t.done) t.fade = Math.min(1, (t.fade || 0) + dt * 1.6);
            if (!t.done && Math.abs(t.fall) > 1.3) { t.done = true; FX.dust(t.x + t.dir * t.h * 0.6, 0, 14); m.cam.shake(10); Au().play('heavy', 0.9); RK.dust(t.x + t.dir * t.h * 0.5, -20, 10); }
            if (Math.abs(t.fall) > 1.57) t.fall = t.dir * 1.57;
          });
          if (k.t > 3.6) { o.kv.alpha = 1 - span(k, 3.6, 3.9); }
          if (at(k, 3.9)) o.kv.hide = true;
          d.pile = span(k, 3.9, 4.5);
          winner(k, dt, m, K.revA, 10);
          victim(k, dt, m, KNEEL, 6);
          focus(m, o.x, -170, 0.9, 2);
          return false;
        }
        for (const t of trees) if (t.done) t.fade = Math.min(1, (t.fade || 0) + dt * 1.6);
        // she hops up onto the pile and sits there, the engine putt-putting
        if (k.t < 5.2) {
          const u = span(k, 4.6, 5.0);
          f.x = U.lerp(f.x, o.x, u * 0.2); f.y = -Math.sin(u * Math.PI) * 160 - u * 92;
          winner(k, dt, m, K.cutin, 10);
          f.y = Math.min(f.y, -u * 92);
        } else {
          f.x = U.damp(f.x, o.x, 6, dt); f.y = -92; f.vy = 0; f.onGround = false;
          f.pup.set(K.sit, 10);
          if (Math.random() < dt * 3) { const J = f.pup.J; RK.puff(J.eF.x, J.eF.y, 1, false); }
          if (at(k, 5.4)) { f.pup.fx.hot = 0; f.pup.fx.run = 0.2; Au().play('sputter', 0.5); }
        }
        focus(m, o.x, -170, 1.0, 2);
        return k.t >= 6.6;
      },
    },
  };

  // =====================================================================
  // HUSH — boxed and posted / the balloon
  // =====================================================================
  KILLS.hush = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, HK = SL.HushKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.box = 1;
          m.addEnt(new Prop((ctx) => { if (d.box > 0.02 && !o.kv.hide) HK.outline(ctx, 'box', o.x, o.y, d.box, 0, 0.6, { t: k.t }); }, (p) => { if (k.done || o.kv.hide) p.dead = true; }));
          Au().play('thunk', 0.8);
        }
        // a box round them...
        if (k.t < 0.5) {
          victim(k, dt, m, PO.hurt);
          winner(k, dt, m, k.t < 0.2 ? K.boxA : K.boxC, 20);
          focus(m, (f.x + o.x) / 2, -100, 1.35, 3);
          return false;
        }
        // ...squeezed smaller and smaller
        if (k.t < 1.6) {
          const u = span(k, 0.5, 1.5);
          d.box = 1 - u * 0.8;
          o.kv.cx = o.x; o.kv.cy = o.y; o.kv.sx = o.kv.sy = d.box;
          const ph = Math.floor(k.t * 6) % 3; o.pup.set(ph === 0 ? HK.PAT_A : ph === 1 ? HK.PAT_B : HK.PAT_C, 24);
          f.x = U.damp(f.x, o.x - k.sd * (40 + 50 * d.box), 6, dt);
          winner(k, dt, m, K.palms, 20);
          if (Math.floor(k.t * 4) !== Math.floor(k.pt * 4)) Au().play('creak', 0.4);
          focus(m, (f.x + o.x) / 2, -80, 1.5, 3);
          return false;
        }
        // he crouches, picks it up between finger and thumb, and tucks it in his pocket
        if (k.t < 2.45) {
          const J = f.pup.J;
          winner(k, dt, m, k.t < 1.9 ? K.heaveA : k.t < 2.2 ? K.palms : K.idle, 18);
          const hold = k.t > 1.8, tx = k.t < 2.2 ? J.hF.x : J.hip.x + f.facing * 6, ty = k.t < 2.2 ? J.hF.y + 4 : J.hip.y + 6;
          if (hold) { o.x = U.damp(o.x, tx, 16, dt); o.y = U.damp(o.y, ty, 16, dt); o.onGround = false; o.vy = 0; o.vx = 0; }
          d.box = U.damp(d.box, 0.24, 6, dt);
          o.kv.cx = o.x; o.kv.cy = o.y; o.kv.sx = o.kv.sy = d.box;
          if (k.t > 2.2) o.kv.alpha = 1 - span(k, 2.2, 2.4);
          focus(m, f.x, -80, 1.6, 3);
          return false;
        }
        if (at(k, 2.45)) { o.kv.hide = true; d.box = 0; Au().play('thunk', 0.6); const J = f.pup.J; HK.stars(J.hip.x, J.hip.y, 2); }
        winner(k, dt, m, k.t < 2.75 ? K.idle : K.bow, 10);
        if (at(k, 2.8)) Au().play('applause', 0.4);
        focus(m, f.x, -90, 1.4, 3);
        return k.t >= 3.3;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, HK = SL.HushKit;
        if (at(k, 0.01)) {
          faceVictim(k);
          Au().stopMusic(0.3);
          m.gradeT.sat = 1;
          d.card = null; d.cardA = 0;
          // the film normally lives as long as the ultimate (m.cine); here it lives as long as the finale
          const film = m.addEnt(new HK.Film(k, d));
          film.update = function (dt2) { this.t += dt2; if (k.done) this.dead = true; };
          m.addEnt(new Prop((ctx) => {
            if (!d.string) return;
            const J = f.pup.J, OJ = o.pup.J;
            ctx.save(); ctx.setLineDash([7, 6]); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.6 * (o.kv.alpha === undefined ? 1 : o.kv.alpha);
            const hx = d.held ? J.hF.x : d.sx, hy = d.held ? J.hF.y : d.sy;
            ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + OJ.hB.x) / 2 + 20, (hy + OJ.hB.y) / 2, OJ.hB.x, OJ.hB.y); ctx.stroke();
            ctx.restore();
          }, (p) => { if (k.done) p.dead = true; }));
        }
        const card = (txt, a, b) => { if (k.t >= a && k.t < b) { d.card = txt; d.cardA = Math.min(1, (k.t - a) * 8, (b - k.t) * 8); return true; } d.card = null; return false; };
        m.gradeT.sat = 1;
        // the picture flickers into black-and-white; he walks over
        if (k.t < 1.0) {
          victim(k, dt, m, KNEEL, 6);
          f.x = U.damp(f.x, o.x - k.sd * 70, 2.5, dt);
          SL.copyPose(TMP, K.idle); TMP[6] += Math.sin(k.t * 8) * 0.3; TMP[8] -= Math.sin(k.t * 8) * 0.3; f.pup.set(TMP, 10);
          focus(m, (f.x + o.x) / 2, -120, 1.15, 2);
          return false;
        }
        // a string, tied round their wrist
        if (k.t < 1.8) {
          victim(k, dt, m, KNEEL, 6);
          winner(k, dt, m, Math.floor(k.t * 6) % 2 ? K.boxB : K.boxC, 20);
          if (at(k, 1.5)) { d.string = true; d.held = true; Au().play('thunk', 0.5); }
          focus(m, (f.x + o.x) / 2, -110, 1.3, 2);
          return false;
        }
        // ...and up they float, like a balloon
        if (k.t < 3.4) {
          const u = span(k, 1.8, 3.4);
          o.onGround = false; o.vy = 0; o.vx = 0;
          o.y = -U.ease.inOut(u) * 210; o.x = U.damp(o.x, f.x + k.sd * 40, 1.2, dt);
          SL.copyPose(TMP, PO.idle); TMP[2] = 2.6; TMP[4] = 2.8; TMP[6] = 0.1; TMP[7] = -0.3; TMP[8] = -0.1; TMP[9] = -0.4; TMP[10] = Math.sin(k.t * 2) * 0.15; o.pup.set(TMP, 8);
          winner(k, dt, m, K.snip, 10);
          focus(m, (f.x + o.x) / 2, -190, 1.0, 2);
          return false;
        }
        if (card('GOODBYE.', 3.4, 4.1)) return false;
        // he lets go
        if (at(k, 4.1)) { const J = f.pup.J; d.held = false; d.sx = J.hF.x; d.sy = J.hF.y; }
        if (k.t < 5.9) {
          const u = span(k, 4.1, 5.9);
          d.sx = o.pup.J.hB.x - 10; d.sy = o.pup.J.hB.y + 60;
          o.y = -210 - U.ease.in(u) * 640; o.x += k.sd * 30 * dt;
          o.kv.cx = o.x; o.kv.cy = o.y - 58; o.kv.sx = o.kv.sy = 1 - u * 0.6;
          SL.copyPose(TMP, PO.idle); TMP[2] = 2.6; TMP[4] = 2.8; TMP[10] = Math.sin(k.t * 2) * 0.2; o.pup.set(TMP, 8);
          o.kv.alpha = 1 - span(k, 5.2, 5.9);
          // he waves, then dabs his eye
          if (k.t < 5.0) { SL.copyPose(TMP, K.flourish); TMP[2] += Math.sin(k.t * 12) * 0.4; f.pup.set(TMP, 20); }
          else winner(k, dt, m, K.sob, 10);
          focus(m, f.x, -260 - u * 120, 0.9, 2);
          return false;
        }
        if (at(k, 5.9)) { o.kv.hide = true; d.string = false; }
        winner(k, dt, m, K.bow, 8);
        card('FIN', 6.2, 7.0);
        focus(m, f.x, -140, 1.1, 2);
        if (at(k, 7.0)) { m.gradeT.sat = 0; }
        return k.t >= 7.0;
      },
    },
  };
  // =====================================================================
  // ROBYN — pinned to the wall / the trick shot to end all trick shots
  // =====================================================================
  const PINNED = P(0.05, 0.55, 2.2, 0.3, 2.0, 0.4, 0.35, 0.0, -0.35, 0.0);
  const SPREAD = P(0.0, 0.1, 2.3, 0.1, 2.1, 0.2, 0.45, 0.0, -0.45, 0.0);
  /** an arrow standing out of a body (or a board), shaft only, pointing back the way it came */
  function shaftAt(ctx, RK, x, y, dir, a, sc) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(dir > 0 ? Math.PI + a : a);
    if (dir > 0) ctx.scale(1, -1);
    ctx.scale(-1, 1);
    ctx.translate(-60 * sc, 0);
    RK.arrowShape(ctx, 'shaft', sc, 0);
    ctx.restore();
  }
  KILLS.robyn = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, RK = SL.RobynKit, W = m.arena.width, fx = f.pup.fx;
        const SEG = [['neck', 'hip'], ['neck', 'hip'], ['sh', 'eB'], ['hip', 'kF'], ['hip', 'kB'], ['neck', 'head']];
        if (at(k, 0.01)) {
          faceVictim(k);
          d.pins = [];
          // the wall if it's near; otherwise they're carried back and pinned to the floor
          const wall = k.sd > 0 ? W - 64 : 64;
          d.wall = Math.abs(wall - o.x) < 520 ? wall : null;
          d.stop = d.wall !== null ? d.wall : o.x + k.sd * 420;
          m.addEnt(new Prop((ctx) => {
            const J = o.pup.J;
            for (const p of d.pins) {
              const a = J[p.a], b = J[p.b], x = U.lerp(a.x, b.x, p.u), y = U.lerp(a.y, b.y, p.u);
              if (d.floor) RK.drawArrow(ctx, x, y + 4, Math.PI / 2 + k.sd * (0.35 + p.ang), p.sc, 'shaft', true);
              else shaftAt(ctx, RK, x, y, -k.sd, p.ang, p.sc);
            }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }));
        }
        // five quick ones, every one finds its mark
        if (k.t < 0.9) {
          const ph = (k.t % 0.17) / 0.17;
          fx.draw = ph > 0.35 ? Math.min(1, (ph - 0.35) / 0.4) : 0;
          fx.nock = fx.draw > 0.2 ? 'plain' : null;
          winner(k, dt, m, RK.bowPose(f, K.drawn, fx.draw), 40);
          if (Math.floor(k.t / 0.17) !== Math.floor(k.pt / 0.17) && k.t > 0.1) {
            const sg = SEG[d.pins.length % SEG.length];
            d.pins.push({ a: sg[0], b: sg[1], u: U.rand(0.25, 0.75), ang: U.rand(-0.3, 0.3), sc: 0.8 });
            const c = o.center();
            Au().play('twang', 0.6); Au().play('thunk', 0.8);
            RK.feathers(c.x, c.y, 1);
            o.x += k.sd * 14; o.hitShake = 0.12;
          }
          o.pup.set(Math.floor(k.t * 9) % 2 ? PO.hurt : PO.hurt2, 30);
          focus(m, (f.x + o.x) / 2, -100, 1.35, 3);
          return false;
        }
        // the big one
        if (k.t < 1.3) {
          fx.nock = 'big'; fx.draw = span(k, 0.9, 1.2);
          winner(k, dt, m, RK.bowPose(f, K.deep, fx.draw), 30);
          if (at(k, 0.95)) Au().play('creak', 0.8);
          o.pup.set(KNEEL, 8);
          focus(m, (f.x + o.x) / 2, -100, 1.45, 3);
          return false;
        }
        if (at(k, 1.3)) {
          fx.nock = null; fx.draw = 0;
          d.pins.push({ a: 'neck', b: 'hip', u: 0.35, ang: 0, sc: 1.4 });
          Au().play('twang', 1.2); Au().play('whoosh', 1);
          m.cam.shake(8);
          d.fly = true;
        }
        // ...and it carries them off their feet, into the wall or down onto the boards
        if (d.fly) {
          o.x += k.sd * 2200 * dt;
          o.y = U.damp(o.y, -46, 10, dt);
          o.pup.set(SPREAD, 20);
          if ((k.sd > 0 && o.x >= d.stop) || (k.sd < 0 && o.x <= d.stop)) {
            o.x = d.stop; d.fly = false;
            if (d.wall !== null) d.pinned = true;
            else { d.floor = true; o.y = 0; o.pup.snap(PO.down); }
            FX.dust(o.x, d.floor ? 0 : o.y - 60, 14); RK.splinters(o.x, d.floor ? -4 : o.y - 60, 12);
            m.cam.shake(16); m.flash('255,250,230', 0.3);
            Au().play('thunk', 1.4); Au().play('heavy', 1);
          }
        }
        if (d.pinned) o.pup.set(PINNED, 6);
        if (d.floor) o.pup.set(PO.down, 20);
        winner(k, dt, m, k.t < 1.7 ? K.loose : K.curtsy, 10);
        if (at(k, 1.9)) Au().play('applause', 0.4);
        focus(m, (f.x + o.x) / 2, -110, Math.min(1.3, 1100 / (Math.abs(o.x - f.x) + 500)), 5);
        return k.t >= 2.7;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, RK = SL.RobynKit, W = m.arena.width, fx = f.pup.fx;
        if (at(k, 0.01)) {
          faceVictim(k);
          epicStart(k, m, 0.45);
          Au().stopMusic(0.3);
          d.bx = U.clamp(o.x + k.sd * 30, 180, W - 180);
          d.fx = U.clamp(d.bx - k.sd * 520, 80, W - 80);
          d.up = 0; d.stuck = []; d.fly = 0; d.flyV = 0;
          // the spotlight and the board, behind them
          m.addEnt(new Prop((ctx) => {
            const x = d.bx + d.fly, R = RK.BOARD_R * 1.15, cy = RK.BOARD_Y * 1.1 + (1 - d.up) * 320;
            ctx.save();
            ctx.globalAlpha = 0.16 * d.up;
            ctx.fillStyle = '#fff4d6';
            ctx.beginPath(); ctx.moveTo(x - 40, -1200); ctx.lineTo(x + 40, -1200); ctx.lineTo(x + 230, 0); ctx.lineTo(x - 230, 0); ctx.closePath(); ctx.fill();
            ctx.globalAlpha = 1;
            ctx.beginPath(); ctx.rect(x - 400, -1400, 800, 1400); ctx.clip();
            ctx.lineCap = 'round';
            for (const [w, c] of [[11, INK], [7, RK.WOOD]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - 72, 0); ctx.lineTo(x - 18, cy - 60); ctx.moveTo(x + 72, 0); ctx.lineTo(x + 18, cy - 60); ctx.stroke(); }
            ctx.strokeStyle = INK; ctx.lineWidth = 3;
            for (let i = 0; i < 5; i++) { ctx.fillStyle = RK.RINGS[i]; ctx.beginPath(); ctx.arc(x, cy, R * (1 - i * 0.19), 0, TAU); ctx.fill(); ctx.stroke(); }
            ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, cy, R, 0, TAU); ctx.stroke();
            for (const s of d.stuck) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + s.x, s.y, 3, 0, TAU); ctx.fill(); shaftAt(ctx, RK, x + s.x, s.y, -k.sd, s.a, 0.7); }
            ctx.restore();
          }, (p) => { if (k.done && k.after > 4) p.dead = true; }, 'back'));
          // the last arrow, in flight and then standing out of them
          m.addEnt(new Prop((ctx) => {
            if (d.arrowX !== undefined) RK.drawArrow(ctx, d.arrowX, d.arrowY, k.sd < 0 ? 0 : Math.PI, 2, 'big', true);
            if (d.hitIn) shaftAt(ctx, RK, o.x, o.y - 64, -k.sd, 0, 1.6);
          }, (p) => { if (k.done && k.after > 4) p.dead = true; }));
        }
        // ---- the board comes up, they're stood against it; she backflips to a proper distance ----
        if (k.t < 0.9) {
          d.up = U.damp(d.up, 1, 4, dt);
          o.x = U.damp(o.x, d.bx, 6, dt); o.y = U.damp(o.y, -52, 6, dt); o.onGround = false; o.vx = o.vy = 0;
          o.pup.set(SPREAD, 8);
          f.x = U.damp(f.x, d.fx, 5, dt); f.y = -Math.sin(span(k, 0, 0.8) * Math.PI) * 150;
          f.pup.set(k.t < 0.6 ? K.flip : PO.land, 20);
          f.facing = k.sd;
          if (at(k, 0.1)) { Au().play('rock', 0.6); Au().play('whoosh', 0.8); }
          if (at(k, 0.8)) { f.y = 0; FX.dust(f.x, 0, 6); Au().play('clack', 0.8); }
          focus(m, (f.x + o.x) / 2, -170, 0.8, 2);
          return false;
        }
        f.y = 0;
        o.pup.set(SPREAD, 8);
        // ---- she outlines them in arrows ----
        if (k.t < 2.3) {
          const ph = ((k.t - 0.9) % 0.14) / 0.14;
          fx.draw = ph > 0.3 ? Math.min(1, (ph - 0.3) / 0.4) : 0;
          fx.nock = fx.draw > 0.2 ? 'plain' : null;
          winner(k, dt, m, RK.bowPose(f, K.drawn, fx.draw), 40);
          if (Math.floor((k.t - 0.9) / 0.14) !== Math.floor((k.pt - 0.9) / 0.14) && k.t > 1.0) {
            const n = d.stuck.length, th = -Math.PI / 2 + (n % 2 ? 1 : -1) * (0.3 + Math.floor(n / 2) * 0.55);
            const sx = Math.cos(th) * 46, sy = o.y - 64 + Math.sin(th) * 82;
            d.stuck.push({ x: sx + (o.x - d.bx), y: sy, a: U.rand(-0.2, 0.2) });
            const mz = RK.muzzle(f, 12);
            FX.add({ type: 'line', x: mz.x, y: mz.y, rot: Math.atan2(sy - mz.y, o.x + sx - mz.x), len: Math.hypot(o.x + sx - mz.x, sy - mz.y), life: 0.05, size: 2.5, color: RK.GOLD, add: false });
            Au().play('twang', 0.6); Au().play('thunk', 0.7);
            o.hitShake = 0.08;
          }
          focus(m, (f.x + o.x) / 2, -170, 0.8, 2);
          return false;
        }
        // ---- the blindfold goes on, she turns her back, drum roll ----
        if (k.t < 3.5) {
          fx.nock = null; fx.draw = 0;
          if (at(k, 2.35)) { fx.blind = true; FX.text(f.x, -230, 'BLINDFOLDED!', '#f6c8d8', 30); Au().play('chime'); }
          if (at(k, 2.75)) { f.facing = -k.sd; Au().play('whoosh', 0.6); }
          if (k.t > 2.8 && Math.floor(k.t * 22) !== Math.floor(k.pt * 22)) Au().play('tick', 0.5 + span(k, 2.8, 3.5) * 0.5);
          if (k.t < 2.75) winner(k, dt, m, K.nock, 12);
          else {
            fx.nock = 'big'; fx.draw = span(k, 2.9, 3.4);
            winner(k, dt, m, RK.bowPose(f, K.deep, fx.draw, -1.45), 24);
          }
          if (k.t < 2.75) focus(m, f.x, -120, 1.3, 3); else focus(m, (f.x + d.bx) / 2, -170, 0.85, 3);
          return false;
        }
        // ---- over the shoulder, without looking ----
        if (at(k, 3.5)) {
          fx.nock = null; fx.draw = 0;
          const mz = RK.muzzle(f, 20);
          d.arrowX = mz.x; d.arrowY = o.y - 64;
          Au().play('twang', 1.4); Au().play('whoosh', 1.1);
        }
        if (d.arrowX !== undefined && !d.hitIn) {
          d.arrowX += k.sd * 3600 * dt;
          if ((k.sd > 0 && d.arrowX >= o.x) || (k.sd < 0 && d.arrowX <= o.x)) {
            d.hitIn = true; d.arrowX = undefined;
            const c = o.center();
            FX.text(c.x, c.y - 170, 'BULLSEYE!', '#ffd23a', 64);
            for (let i = 0; i < 5; i++) FX.ring(d.bx, RK.BOARD_Y * 1.1, { r0: 20 + i * 18, r1: 160 + i * 50, life: 0.35 + i * 0.06, color: i === 4 ? RK.GOLD : '255,255,255', w: 6 });
            RK.feathers(c.x, c.y, 12);
            for (let i = 0; i < 60; i++) { const a = Math.random() * TAU, sp = U.rand(200, 800); FX.add({ type: 'petal', x: c.x, y: c.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, drag: 2, ay: 300, rot: a, vr: U.rand(-10, 10), life: U.rand(1, 1.8), size: U.rand(4, 7), color: U.pick(['255,111,177', '255,210,58', '74,227,255', '142,224,74']), add: false }); }
            m.flash('255,250,220', 0.9);
            m.impact(c.x, c.y, 0.12);
            m.cam.shake(28);
            m.cam.zoomPunch(0.1);
            Au().play('thunk', 1.5); Au().play('heavy', 1);
            d.flyV = k.sd * 300;
          }
        }
        // ...and it carries the lot, board and all, clean out of the arena
        if (d.hitIn) {
          d.flyV += k.sd * 5200 * dt;
          d.fly += d.flyV * dt;
          o.x += d.flyV * dt;
          if (!d.gone && (o.x < -200 || o.x > W + 200)) { d.gone = true; o.kv.hide = true; Au().play('crunch', 0.6); }
          if (at(k, 4.4)) Au().play('bell', 0.8);
        }
        // ---- the blindfold comes off: a deep bow, roses on the stage ----
        if (k.t > 4.3 && fx.blind) { fx.blind = false; f.facing = k.sd; Au().play('applause', 1); }
        winner(k, dt, m, k.t < 4.3 ? K.loose : K.curtsy, 8);
        if (k.t > 4.5 && Math.random() < dt * 14) FX.add({ type: 'petal', x: f.x + U.rand(-260, 260), y: -620, vx: U.rand(-40, 40), vy: U.rand(80, 200), ay: 260, drag: 0.6, rot: Math.random() * 6, vr: U.rand(-6, 6), life: 3, size: U.rand(6, 9), color: Math.random() < 0.7 ? '214,40,70' : '255,236,240', add: false, floor: -2 });
        if (k.t < 4.3) focus(m, (f.x + d.bx) / 2, -170, 0.85, 3); else focus(m, f.x + k.sd * 60, -150, 1.2, 2);
        return k.t >= 6.4;
      },
    },
  };

  // =====================================================================
  // RINGO — cut to ribbons / the ring toss
  // =====================================================================
  /** a ring seen from a little above: an ellipse round something; half: 'back' or 'front' or both */
  function hoopRing(ctx, x, y, rx, ry, spin, half) {
    const a0 = half === 'back' ? Math.PI : 0, a1 = half === 'front' ? Math.PI : TAU;
    ctx.lineCap = 'round';
    for (const [w, c] of [[8, INK], [5, '#d29a3a']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, a0, half === 'back' ? TAU : a1); ctx.stroke(); }
    ctx.strokeStyle = '#f1ead8'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(x, y - 1.5, rx - 1, ry - 1, 0, a0, half === 'back' ? TAU : a1); ctx.stroke();
    // the leather wrap, going round as it spins
    const w = ((spin % TAU) + TAU) % TAU;
    if (w >= a0 && w <= (half === 'back' ? TAU : a1)) {
      ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, w, Math.min(w + 0.5, half === 'back' ? TAU : a1)); ctx.stroke();
    }
  }
  KILLS.ringo = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, RG = SL.RingoKit, fx = f.pup.fx;
        if (at(k, 0.01)) {
          faceVictim(k);
          fx.rings = false;
          d.r = [{ x: 0, y: 0, rot: 0 }, { x: 0, y: 0, rot: 0 }];
          m.addEnt(new Prop((ctx) => { if (!d.out) return; for (const r of d.r) RG.drawRing(ctx, r.x, r.y, 15, r.rot, 'chakram', { a: r.tilt || 0, k: 0.5 }); }, (p) => { if (k.done) p.dead = true; }));
          d.out = true;
          Au().play('whirr', 1);
        }
        const c = o.center(), J = f.pup.J;
        // two rings, round and round them in an X
        if (d.out) {
          d.r.forEach((r, i) => {
            const th = k.t * 15 * (i ? -1 : 1) + i * Math.PI, tilt = i ? -0.75 : 0.75;
            const lx = Math.cos(th) * 74, ly = Math.sin(th) * 22;
            let tx = c.x + lx * Math.cos(tilt) - ly * Math.sin(tilt), ty = c.y + lx * Math.sin(tilt) + ly * Math.cos(tilt);
            const h = i ? J.hB : J.hF;
            const go = span(k, 0.0, 0.22), back = span(k, 1.0, 1.2);
            tx = U.lerp(U.lerp(h.x, tx, go), h.x, back); ty = U.lerp(U.lerp(h.y, ty, go), h.y, back);
            r.x = tx; r.y = ty; r.rot += dt * 30; r.tilt = tilt;
          });
        }
        if (k.t < 1.0) {
          victim(k, dt, m, Math.floor(k.t * 14) % 2 ? PO.hurt : PO.hurt2, 30);
          winner(k, dt, m, Math.floor(k.t * 6) % 2 ? K.throwF : K.throwB, 20);
          if (Math.floor(k.t * 10) !== Math.floor(k.pt * 10) && k.t > 0.2) { Au().play('slice', 0.7); RG.sparks(c.x + U.rand(-30, 30), c.y + U.rand(-40, 40), 4); o.hitShake = 0.1; }
          focus(m, (f.x + o.x) / 2, -100, 1.4, 3);
          return false;
        }
        if (k.t < 1.45) {
          victim(k, dt, m, PO.hurt, 10);
          winner(k, dt, m, Math.floor(k.t * 10) % 2 ? K.jugF : K.jugB, 24);
          if (at(k, 1.2)) { d.out = false; fx.rings = true; Au().play('ching', 0.8); Au().play('ching', 0.6); RG.glint(J.hF.x, J.hF.y, 20); RG.glint(J.hB.x, J.hB.y, 20); }
          focus(m, (f.x + o.x) / 2, -100, 1.4, 3);
          return false;
        }
        // a beat... and they come apart along the X
        if (at(k, 1.45)) { o.kv.cuts = [0.75, -0.75]; o.kv.sep = 0; FX.cutBurst(o.x, o.y - 60, 16, 1.3); Au().play('slice', 1.1); }
        o.kv.sep = 26 * span(k, 1.45, 1.9); o.kv.drop = 70 * span(k, 1.55, 2.0); o.kv.prot = 0.5 * span(k, 1.5, 2.0); o.kv.alpha = 1 - span(k, 1.95, 2.35);
        o.pup.set(PO.hurt, 10);
        if (at(k, 2.0)) { FX.dust(o.x, 0, 10); m.cam.shake(6); Au().play('thunk', 0.8); }
        winner(k, dt, m, k.t < 1.9 ? K.cross : K.victory, 12);
        focus(m, (f.x + o.x) / 2, -100, 1.3, 3);
        return k.t >= 2.5;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, RG = SL.RingoKit, fx = f.pup.fx, N = 11;
        if (at(k, 0.01)) {
          faceVictim(k);
          epicStart(k, m, 0.4);
          Au().stopMusic(0.3);
          fx.rings = false;
          d.jug = 2; d.toss = []; d.stack = 0; d.spin = 0; d.lift = 0; d.rain = [];
          d.ox = U.clamp(o.x, 160, m.arena.width - 160);
          // the stack round them: the back halves behind, the front halves in front
          const stackDraw = (half) => (ctx) => {
            for (let j = 0; j < d.stack; j++) hoopRing(ctx, d.ox, -14 - j * 13.5 - d.lift * (1 + j * 0.25), 36, 10, d.spin * (j % 2 ? 1 : -1) + j, half);
          };
          m.addEnt(new Prop(stackDraw('back'), (p) => { if (k.done && k.after > 3) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx) => {
            stackDraw('front')(ctx);
            for (const r of d.toss) if (!r.landed) RG.drawRing(ctx, r.x, r.y, 15, r.rot, 'chakram', { a: 0, k: 0.45 });
            for (const r of d.rain) if (!r.caught) RG.drawRing(ctx, r.x, r.y, 14, r.rot, 'chakram');
            if (d.juggling) for (let i = 0; i < d.jug; i++) { const th = k.t * 6 + (i / d.jug) * TAU; RG.drawRing(ctx, f.x + Math.cos(th) * 70, f.y - 170 - Math.max(0, Math.sin(th)) * 160, 14, k.t * 20 + i, 'chakram'); }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }));
          d.juggling = true;
        }
        // ---- he juggles, and there are more and more of them ----
        if (k.t < 1.7) {
          const want = Math.min(N, 2 + Math.floor(k.t * 6.5));
          if (want > d.jug) { d.jug = want; RG.glint(f.x + U.rand(-80, 80), f.y - U.rand(180, 320), 16); Au().play('ching', 0.4); }
          victim(k, dt, m, KNEEL, 6);
          winner(k, dt, m, Math.floor(k.t * 10) % 2 ? K.jugF : K.jugB, 30);
          focus(m, (f.x + o.x) / 2, -180, 0.85, 2);
          return false;
        }
        // ---- ring toss! one after another, over their head and down ----
        if (at(k, 1.7)) { o.x = d.ox; Au().play('whoosh', 0.6); }
        if (k.t < 4.0) {
          const i = Math.floor((k.t - 1.75) / 0.19);
          if (i >= 0 && i < N && d.toss.length <= i) {
            const J = f.pup.J;
            d.toss.push({ x: J.hF.x, y: J.hF.y, x0: J.hF.x, y0: J.hF.y, t: 0, rot: 0, landed: false });
            d.jug = Math.max(0, N - d.toss.length);
            Au().play('whirr', 0.4);
          }
          for (const r of d.toss) {
            if (r.landed) continue;
            r.t += dt; r.rot += dt * 18;
            const u = Math.min(1, r.t / 0.32);
            if (u < 1) { r.x = U.lerp(r.x0, d.ox, u); r.y = U.lerp(r.y0, o.y - 190, u) - Math.sin(u * Math.PI) * 140; }
            else {
              // over the head, and it drops down onto the stack
              const slot = -14 - d.stack * 13.5;
              r.x = d.ox; r.y = Math.min(slot, r.y + 1800 * dt);
              if (r.y >= slot) { r.landed = true; d.stack++; Au().play('clang', 0.35); Au().play('ching', 0.25); }
            }
          }
          o.x = d.ox; o.y = 0; o.vx = 0;
          o.pup.set(SL.POSES.stand, 8);
          winner(k, dt, m, Math.floor(k.t * 5.3) % 2 ? K.throwF : K.windF, 24);
          focus(m, (f.x + o.x) / 2, -150, 0.95, 2);
          return false;
        }
        d.juggling = false;
        d.stack = N;
        o.pup.set(SL.POSES.stand, 8);
        // ---- a snap of the fingers, and the whole stack spins ----
        if (k.t < 4.9) {
          if (at(k, 4.05)) { const J = f.pup.J; RG.glint(J.hF.x, J.hF.y - 10, 24); Au().play('snap', 1); }
          const s = span(k, 4.1, 4.9);
          d.spin += dt * (4 + s * 40);
          if (k.t > 4.15 && Math.random() < dt * 40 * s) RG.sparks(d.ox + U.rand(-36, 36), -U.rand(10, 150), 2);
          if (Math.floor(k.t * (6 + s * 14)) !== Math.floor(k.pt * (6 + s * 14))) Au().play('whirr', 0.3 + s * 0.5);
          m.cam.shake(s * 4);
          winner(k, dt, m, K.cutin, 12);
          focus(m, d.ox, -110, 1.25, 2);
          return false;
        }
        // ---- up they all go... and there's nobody there. ta-da! ----
        if (at(k, 4.9)) {
          o.kv.hide = true;
          puff(d.ox, -70);
          FX.text(d.ox, -260, 'TA-DA!', '#ffd23a', 60);
          m.flash('255,250,220', 0.5);
          Au().play('boom', 0.5); Au().play('chime'); Au().play('applause', 1);
          for (let j = 0; j < N; j++) d.rain.push({ x: d.ox, y: -14 - j * 13.5, vx: U.rand(-300, 300) + (f.x - d.ox) * 0.6, vy: -U.rand(900, 1300), rot: 0, caught: false });
        }
        d.stack = k.t < 4.9 ? N : 0;
        for (const r of d.rain) {
          if (r.caught) continue;
          r.vy += 2000 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.rot += dt * 16;
          const J = f.pup.J;
          if (r.vy > 0 && r.y > J.hF.y - 30 && Math.abs(r.x - f.x) < 140) { r.caught = true; Au().play('ching', 0.3); }
          else if (r.vy > 0 && r.y > J.hF.y - 30) { r.vx = (f.x - r.x) * 3; r.vy = -600; }
        }
        if (d.rain.every((r) => r.caught) && !d.allIn) { d.allIn = true; fx.rings = true; RG.glint(f.pup.J.hF.x, f.pup.J.hF.y, 26); }
        winner(k, dt, m, d.allIn ? (k.t > 5.8 ? K.victory : K.cross) : (Math.floor(k.t * 10) % 2 ? K.jugF : K.jugB), 14);
        focus(m, (f.x + d.ox) / 2, -160, 0.95, 2);
        return k.t >= 6.8;
      },
    },
  };
  // =====================================================================
  // DUKO — torn in two / the world split down the middle
  // =====================================================================
  const T_POSE = P(0.0, -0.25, 1.6, 0.05, -1.6, 0.05, 0.3, -0.15, -0.3, -0.15);
  /** one half of a fighter (side +1: right of the cut at cx), moved by dx/dy, turned, shrunk and tinted */
  function halfOf(ctx, o, cx, cy, side, q) {
    if (q.a <= 0.01) return;
    ctx.save();
    ctx.translate(q.dx || 0, q.dy || 0);
    ctx.translate(cx, cy);
    if (q.rot) ctx.rotate(q.rot);
    if (q.sc !== undefined) ctx.scale(q.sc, q.sc);
    ctx.translate(-cx, -cy);
    ctx.beginPath(); ctx.rect(side > 0 ? cx : cx - 3000, cy - 3000, 3000, 6000); ctx.clip();
    o.pup.draw(ctx, { alpha: q.a });
    if (q.tA > 0) o.pup.draw(ctx, { sil: q.tint, alpha: q.a * Math.min(1, q.tA) });
    ctx.restore();
  }
  /** a seam of light straight down through the foe */
  function dukoSeam(ctx, x, y0, y1, a, PURPLE) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a * 0.6; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
    ctx.globalAlpha = a; ctx.lineWidth = 2.5; ctx.setLineDash([10, 7]); ctx.strokeStyle = PURPLE;
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
    ctx.restore();
  }
  /** the Other, ready for a kill: back in one piece, under the kill's control */
  function dukoOther(f, o, x, m) {
    const DK = SL.DukoKit, s = DK.other(f);
    s.manual = true;
    if (!s.up || s.a < 0.15) {
      s.up = true; s.downT = 0; s.a = 0; s.x = x; s.y = 0;
      FX.ring(x, -70, { r0: 80, r1: 8, life: 0.3, color: DK.PURPLE_RGB, w: 4 });
      Au().play('chime', 0.6);
    }
    s.face = U.sign(o.x - s.x) || -1;
    return s;
  }
  KILLS.duko = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, DK = SL.DukoKit, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.cx = U.clamp(o.x, 230, W - 230);
          d.seam = 0; d.split = false;
          dukoOther(f, o, U.clamp(d.cx + k.sd * 200, 40, W - 40), m);
          m.addEnt(new Prop((ctx) => {
            if (!d.split) { dukoSeam(ctx, d.sx || d.cx, 6, -230, d.seam, DK.PURPLE); return; }
            const cy = d.cy, side = -k.sd;
            halfOf(ctx, o, d.sx, cy, side, d.hg);
            halfOf(ctx, o, d.sx, cy, -side, d.hp);
          }, (p) => { if (k.done) p.dead = true; }));
        }
        const s = DK.other(f);
        s.a = U.damp(s.a, 0.95, 8, dt); s.y = 0;
        // both halves of Duko close in, one on each side
        if (k.t < 0.55) {
          o.x = U.damp(o.x, d.cx, 6, dt);
          victim(k, dt, m, PO.hurt, 8);
          f.x = U.damp(f.x, d.cx - k.sd * 92, 7, dt);
          s.x = U.damp(s.x, d.cx + k.sd * 92, 7, dt); s.face = -k.sd;
          winner(k, dt, m, K.ready, 16); s.pup.set(K.ready, 16);
          focus(m, d.cx, -110, 1.35, 4);
          return false;
        }
        // palms on: a seam opens down the middle of them
        if (k.t < 0.95) {
          if (at(k, 0.56)) {
            const J = f.pup.J, SJ = s.pup.J;
            DK.glint(J.hF.x, J.hF.y, 26, 'g'); DK.glint(SJ.hF.x, SJ.hF.y, 26, 'p');
            Au().play('palm', 0.9); Au().play('chime', 0.6);
          }
          victim(k, dt, m, PO.hurt2, 10);
          o.x = d.cx;
          d.seam = span(k, 0.55, 0.85);
          { const OJ = o.pup.J; d.sx = (OJ.neck.x + OJ.hip.x) / 2; }
          o.kv.sil = '#ffffff'; o.kv.silA = d.seam * 0.35;
          winner(k, dt, m, K.push, 22); s.pup.set(K.push, 22);
          focus(m, d.cx, -110, 1.45, 4);
          return false;
        }
        // ...and they come apart: a green half to Duko, a purple half to the Other
        if (at(k, 0.95)) {
          d.split = true; o.kv.hide = true; d.cy = o.y - 58;
          d.hg = { a: 1, tA: 0, tint: DK.GREEN, dx: 0, dy: 0, sc: 1, rot: 0 };
          d.hp = { a: 1, tA: 0, tint: DK.PURPLE, dx: 0, dy: 0, sc: 1, rot: 0 };
          m.flash('255,255,255', 0.45);
          m.cam.shake(10);
          DK.sparks(d.sx, d.cy, 18, null, 1.3);
          Au().play('slice', 1); Au().play('bell', 0.8);
        }
        if (k.t < 2.0) {
          const u = span(k, 0.95, 1.85), e = U.ease.in(u);
          const J = f.pup.J, SJ = s.pup.J, cy = d.cy;
          for (const [q, hx, hy, sg, h] of [[d.hg, J.hF.x, J.hF.y, -k.sd, 'g'], [d.hp, SJ.hF.x, SJ.hF.y, k.sd, 'p']]) {
            q.tA = span(k, 0.95, 1.3);
            q.dx = (hx - d.sx) * e + sg * 26 * Math.sin(u * Math.PI);
            q.dy = (hy - cy) * e - 30 * Math.sin(u * Math.PI);
            q.sc = 1 - 0.88 * e;
            q.rot = sg * 0.5 * u;
            q.a = 1 - span(k, 1.65, 1.9);
            if (Math.random() < 0.7 && q.a > 0.1) FX.add({ type: 'glow', x: d.sx + q.dx, y: cy + q.dy, life: 0.3, size: 9, size1: 1, color: h === 'g' ? DK.GREEN_RGB : DK.PURPLE_RGB });
          }
          if (at(k, 1.8)) {
            for (const [hh, h] of [[J.hF, 'g'], [SJ.hF, 'p']]) { DK.glint(hh.x, hh.y, 34, h); DK.sparks(hh.x, hh.y, 10, h); FX.ring(hh.x, hh.y, { r0: 8, r1: 70, life: 0.3, color: h === 'g' ? DK.GREEN_RGB : DK.PURPLE_RGB, w: 5 }); }
            Au().play('chime', 1); Au().play('bell', 0.6);
          }
          winner(k, dt, m, u < 0.7 ? K.push : K.catch, 14); s.pup.set(u < 0.7 ? K.push : K.catch, 14);
          focus(m, d.cx, -110, 1.3, 3);
          return false;
        }
        // a yin-yang where they stood; the Other bows
        if (at(k, 2.0)) {
          const y0 = -110;
          m.addEnt(new Prop((ctx, p) => DK.yinyang(ctx, d.cx, y0, 36 * Math.min(1, p.t * 6), p.t * 5, Math.max(0, 1 - Math.max(0, p.t - 0.5) / 0.3)), (p) => { if (p.t > 0.8) p.dead = true; }));
          Au().play('bell', 0.5);
        }
        winner(k, dt, m, K.victory, 10);
        s.pup.set(k.t < 2.25 ? K.idle : K.bow, 10);
        focus(m, d.cx, -110, 1.2, 3);
        if (k.t >= 3.1) { s.manual = false; return true; }
        return false;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, DK = SL.DukoKit, W = m.arena.width;
        const R = 170;
        if (at(k, 0.01)) {
          faceVictim(k);
          Au().stopMusic(0.3);
          d.cx = U.clamp(o.x, 330, W - 330);
          d.wa = 0; d.seam = 0; d.split = false; d.yy = { a: 0, R, rot: 0, wedge: 0, y: -200 }; d.threads = 0;
          dukoOther(f, o, U.clamp(d.cx + k.sd * 300, 40, W - 40), m);
          // the world, split in two: green day on Duko's side, purple night on the Other's
          m.addEnt(new Prop((ctx) => {
            const a = d.wa;
            if (a > 0.01) {
              ctx.save();
              const gl = -k.sd < 0;
              ctx.globalAlpha = a * 0.24; ctx.fillStyle = DK.GREEN; ctx.fillRect(gl ? d.cx - 5000 : d.cx, -4000, 5000, 5000);
              ctx.globalAlpha = a * 0.4; ctx.fillStyle = DK.PURPLE_D; ctx.fillRect(gl ? d.cx : d.cx - 5000, -4000, 5000, 5000);
              ctx.restore();
            }
            const Y = d.yy;
            if (Y.a > 0.01 && Y.R > 1) {
              ctx.save();
              if (Y.wedge < 1) { ctx.beginPath(); ctx.moveTo(d.cx, Y.y); ctx.arc(d.cx, Y.y, Y.R + 6, -Math.PI / 2, -Math.PI / 2 + Y.wedge * TAU); ctx.closePath(); ctx.clip(); }
              DK.yinyang(ctx, d.cx, Y.y, Y.R, Y.rot, Y.a, 0);
              ctx.restore();
            }
            dukoSeam(ctx, d.cx, 6, -2000, a * 0.8, DK.PURPLE);
          }, (p) => { if (k.done) p.dead = true; }, 'back'));
          // the threads and, once they come apart, the two halves
          m.addEnt(new Prop((ctx) => {
            const s = DK.other(f);
            if (d.threads > 0.01 && !d.split) {
              const J = f.pup.J, SJ = s.pup.J, OJ = o.pup.J;
              ctx.save(); ctx.lineWidth = 2.5; ctx.globalAlpha = d.threads;
              for (const [A, B, c] of [[J.hF, OJ.hF, DK.GREEN], [SJ.hF, OJ.hB, DK.PURPLE]]) {
                ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo((A.x + B.x) / 2, Math.max(A.y, B.y) + 30 * (1 - d.taut), B.x, B.y); ctx.stroke();
              }
              ctx.restore();
            }
            if (d.split) { halfOf(ctx, o, d.sx, d.cy, -k.sd, d.hg); halfOf(ctx, o, d.sx, d.cy, k.sd, d.hp); }
          }, (p) => { if (k.done) p.dead = true; }));
        }
        const s = DK.other(f), Y = d.yy;
        s.y = 0;
        // ---- the world splits; both halves of Duko take their places ----
        if (k.t < 1.0) {
          victim(k, dt, m, KNEEL, 6);
          o.x = U.damp(o.x, d.cx, 4, dt);
          f.x = U.damp(f.x, d.cx - k.sd * 230, 4, dt);
          s.x = U.damp(s.x, d.cx + k.sd * 230, 4, dt); s.face = -k.sd;
          s.a = U.damp(s.a, 0.95, 6, dt);
          winner(k, dt, m, K.idle, 10); s.pup.set(K.idle, 10);
          d.wa = span(k, 0.25, 0.9);
          if (at(k, 0.3)) { m.flash('255,255,255', 0.25); Au().play('chime', 1); Au().play('bell', 0.6); }
          epicStart(k, m, 0.3);
          focus(m, d.cx, -150, 1.0, 2);
          return false;
        }
        // ---- a thread from each palm; up they go, arms out; a yin-yang draws itself behind ----
        if (k.t < 2.3) {
          const u = span(k, 1.0, 2.1);
          d.threads = span(k, 1.0, 1.2); d.taut = U.ease.out(u);
          if (at(k, 1.05)) { Au().play('pluck', 0.8); Au().play('snap', 0.4); }
          o.onGround = false; o.vx = o.vy = 0;
          o.x = d.cx; o.y = -U.ease.inOut(u) * 150;
          SL.copyPose(TMP, T_POSE); TMP[1] += Math.sin(k.t * 3) * 0.1; o.pup.set(TMP, 8);
          Y.wedge = U.ease.inOut(span(k, 1.2, 2.2)); Y.a = 0.9; Y.rot += dt * 0.4;
          if (Math.floor(Y.wedge * 8) !== Math.floor((Y.wedge - dt) * 8) && Y.wedge < 1) Au().play('chime', 0.25);
          winner(k, dt, m, K.push, 12); s.pup.set(K.push, 12);
          m.gradeT.dark = 0.45;
          focus(m, d.cx, -190, 0.95, 2);
          return false;
        }
        // ---- both clap ----
        if (k.t < 2.7) {
          o.x = d.cx; o.y = -150;
          SL.copyPose(TMP, T_POSE); o.pup.set(TMP, 8);
          Y.rot += dt * 0.6;
          winner(k, dt, m, K.raise, 18); s.pup.set(K.raise, 18);
          d.seam = span(k, 2.3, 2.65);
          o.kv.sil = '#ffffff'; o.kv.silA = d.seam * 0.4;
          focus(m, d.cx, -190, 1.0, 3);
          return false;
        }
        if (at(k, 2.7)) {
          d.split = true; o.kv.hide = true; d.threads = 0; d.cy = o.y - 58;
          { const OJ = o.pup.J; d.sx = (OJ.neck.x + OJ.hip.x) / 2; }
          d.hg = { a: 1, tA: 0, tint: DK.GREEN, dx: 0, dy: 0, sc: 1, rot: 0 };
          d.hp = { a: 1, tA: 0, tint: DK.PURPLE, dx: 0, dy: 0, sc: 1, rot: 0 };
          m.flash('255,255,255', 0.7);
          m.cam.shake(18);
          m.hitstop = 0.08;
          DK.sparks(d.cx, d.cy, 30, null, 1.8);
          for (const [hh, h] of [[f.pup.J.hF, 'g'], [s.pup.J.hF, 'p']]) DK.glint(hh.x, hh.y, 36, h);
          Au().play('palm', 1.2); Au().play('slice', 1); Au().play('bell', 1);
        }
        // ---- the halves are drawn into the yin-yang, each into its own side ----
        if (k.t < 4.1) {
          const u = span(k, 2.7, 3.8), e = U.ease.inOut(u);
          Y.rot += dt * (0.6 + 5 * u);
          const ca = Math.cos(Y.rot), sa = Math.sin(Y.rot);
          // each half goes into the dot of its own colour, which sits in the other colour's bulb:
          // the green dot is in the purple bulb at (0, -R/2) turned by rot, the purple dot opposite
          const gx = d.cx + sa * R / 2, gy = Y.y - ca * R / 2, px = d.cx - sa * R / 2, py = Y.y + ca * R / 2;
          for (const [q, tx, ty, sg, h] of [[d.hg, gx, gy, -k.sd, 'g'], [d.hp, px, py, k.sd, 'p']]) {
            q.tA = span(k, 2.7, 3.1);
            q.dx = (tx - d.sx) * e + sg * 40 * Math.sin(u * Math.PI);
            q.dy = (ty - d.cy) * e;
            q.sc = 1 - 0.8 * e;
            q.rot = sg * u * 2.4;
            q.a = 1 - span(k, 3.6, 4.0);
            if (Math.random() < 0.6 && q.a > 0.1) FX.add({ type: 'glow', x: d.sx + q.dx, y: d.cy + q.dy, life: 0.35, size: 10, size1: 1, color: h === 'g' ? DK.GREEN_RGB : DK.PURPLE_RGB });
          }
          d.seam = 1 - span(k, 2.7, 3.2);
          winner(k, dt, m, K.both, 12); s.pup.set(K.both, 12);
          m.gradeT.dark = 0.5;
          focus(m, d.cx, -190, 0.95, 2);
          return false;
        }
        // ---- it spins down to nothing ----
        if (k.t < 4.9) {
          const u = span(k, 4.1, 4.7);
          Y.rot += dt * (6 + 18 * u);
          Y.R = R * (1 - U.ease.in(u));
          if (Math.random() < 0.8) { const a = Math.random() * TAU, r = U.rand(40, 200); FX.add({ type: 'spark', x: d.cx + Math.cos(a) * r, y: Y.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, drag: 0, life: 0.22, size: 2.6, color: Math.random() < 0.5 ? DK.GREEN_RGB : DK.PURPLE_RGB, len: 1.4 }); }
          if (at(k, 4.7)) {
            Y.a = 0;
            m.flash('255,255,255', 0.9);
            m.cam.shake(24);
            for (let i = 0; i < 3; i++) FX.ring(d.cx, Y.y, { r0: 10, r1: 220 + i * 80, life: 0.4 + i * 0.08, color: i === 1 ? '255,255,255' : i ? DK.PURPLE_RGB : DK.GREEN_RGB, w: 12 - i * 3 });
            DK.sparks(d.cx, Y.y, 40, null, 2.2);
            Au().play('boom', 1); Au().play('bell', 1);
            if (!SL.Settings.get('hideCallouts')) FX.text(d.cx, Y.y - 40, 'WHOLE.', '#ffffff', 60);
          }
          winner(k, dt, m, K.both, 12); s.pup.set(K.both, 12);
          focus(m, d.cx, -190, 1.0, 2);
          return false;
        }
        // ---- the world comes back together; the Other steps into Duko... ----
        d.wa = 1 - span(k, 4.9, 5.5);
        m.gradeT.dark = 0.3 * (1 - span(k, 4.9, 5.5));
        if (k.t < 6.0) {
          s.x = U.damp(s.x, f.x, k.t < 5.2 ? 1.2 : 4, dt); s.face = U.sign(f.x - s.x) || s.face;
          if (Math.abs(s.x - f.x) > 40) { SL.walkPose(TMP, k.t * 9); s.pup.set(TMP, 999); } else s.pup.set(K.still, 10);
          if (Math.abs(s.x - f.x) < 40 && !d.inside) {
            d.inside = true;
            FX.ring(f.x, -70, { r0: 10, r1: 90, life: 0.3, color: DK.GREEN_RGB, w: 5 });
            FX.ring(f.x, -70, { r0: 20, r1: 110, life: 0.36, color: DK.PURPLE_RGB, w: 4 });
            Au().play('chime', 1);
          }
          if (d.inside) s.a = U.damp(s.a, 0, 10, dt);
          winner(k, dt, m, K.still, 6);
          focus(m, f.x, -120, 1.25, 2);
          return false;
        }
        // ---- ...Duko stands there, one person, for a moment. Then it steps back out. ----
        if (k.t > 6.6) {
          if (!d.out) { d.out = true; s.x = f.x; s.face = -f.facing; Au().play('chime', 0.6); }
          s.a = U.damp(s.a, 0.95, 5, dt);
          s.x = U.damp(s.x, f.x - f.facing * 90, 3, dt);
          s.pup.set(k.t < 7.1 ? K.idle : K.bow, 10);
        }
        winner(k, dt, m, k.t < 7.1 ? K.still : K.bow, 8);
        focus(m, f.x - f.facing * 40, -120, 1.25, 2);
        if (k.t >= 7.8) { s.manual = false; return true; }
        return false;
      },
    },
  };
  // =====================================================================
  // BRAGG — a tall tale: he grows, picks them up, and that's the last anyone saw of them
  // =====================================================================
  const say = (x, y, str, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, str, col, size); };
  /** a little star that pings into being and twinkles out */
  function twinkle(m, x, y, R, rgb, life) {
    m.addEnt(new Prop((ctx, p) => {
      const u = p.t / life, a = u < 0.15 ? u / 0.15 : 1 - U.clamp((u - 0.6) / 0.4, 0, 1);
      if (a <= 0.01) return;
      const r = R * (u < 0.15 ? 1.6 - u * 4 : 1) * (0.85 + 0.15 * Math.sin(p.t * 30));
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(' + rgb + ',0.9)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4 + p.t * 0.8, rr = i % 2 ? r * 0.28 : r; ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }, (p) => { if (p.t > life) p.dead = true; }));
  }
  // a stick figure picked out in stars (head, neck, hip, then elbow and hand for each arm, knee and foot for each leg)
  const CONST_PTS = [[0, -1.0], [0.02, -0.72], [0.08, -0.18], [-0.32, -0.86], [-0.6, -1.08], [0.38, -0.8], [0.66, -0.98], [-0.22, 0.16], [-0.38, 0.52], [0.36, 0.14], [0.58, 0.44]];
  const CONST_LINES = [[0, 1], [1, 2], [1, 3], [3, 4], [1, 5], [5, 6], [2, 7], [7, 8], [2, 9], [9, 10]];
  const ARM_UP = (K) => { const p = K.show.slice(); p[2] = 2.95; p[3] = 0.1; p[0] = -0.1; return p; };
  KILLS.bragg = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, BK = SL.BraggKit, K = BK.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) { faceVictim(k); d.e0 = f.ego || 1; d.spin = 0; }
        const J = f.pup.J, sz = f.size || 1;
        // ---- he swells up over them ----
        if (k.t < 1.0) {
          victim(k, dt, m, PO.hurt, 10);
          f.ego = U.lerp(d.e0, 2.5, U.ease.inOut(span(k, 0.15, 0.9)));
          f.x = U.damp(f.x, o.x - sd * 80 * sz, 3, dt);
          winner(k, dt, m, K.flex, 10);
          if (at(k, 0.2)) { Au().play('boing', 0.8); BK.stars(f.x, f.y - 140, 8); say(f.x, -260, 'HOLD ON.', '#ffffff', 34); }
          if (Math.random() < dt * 14) FX.dust(f.x + U.rand(-60, 60) * sz, 0, 2);
          focus(m, (f.x + o.x) / 2, -170, U.lerp(1.3, 0.95, span(k, 0.1, 0.9)), 4);
          return false;
        }
        f.drawBehind = true;
        // ---- reaches down and picks them up between finger and thumb ----
        if (k.t < 1.6) {
          winner(k, dt, m, K.reach, 9);
          if (k.t > 1.3) {
            if (at(k, 1.31)) { Au().play('thunk', 1); FX.dust(o.x, 0, 6); }
            o.x = U.damp(o.x, J.hF.x, 16, dt); o.y = U.damp(o.y, Math.min(0, J.hF.y + 118), 16, dt); o.onGround = false;
            o.pup.set(BK.DANGLE, 16);
          } else victim(k, dt, m, PO.hurt, 10);
          focus(m, f.x + sd * 80, -210, 0.95, 4);
          return false;
        }
        // ---- a good long look at them ----
        if (k.t < 2.45) {
          winner(k, dt, m, K.show, 6);
          o.x = J.hF.x; o.y = J.hF.y + 118; o.onGround = false;
          SL.copyPose(TMP, BK.DANGLE); TMP[2] += Math.sin(k.t * 30) * 0.4; TMP[6] += Math.sin(k.t * 34) * 0.3; o.pup.set(TMP, 30);
          if (at(k, 1.75)) say(o.x, o.y - 220, 'HUH. TINY.', '#ffffff', 44);
          focus(m, f.x + sd * 110, -230, 0.92, 4);
          return false;
        }
        // ---- flick: off they go, into the distance ----
        if (at(k, 2.45)) {
          d.vx = sd * 620; d.vy = -560;
          Au().play('whoosh', 1); Au().play('boing', 0.9); m.cam.shake(8);
          BK.stars(o.x, o.y - 60, 8);
          say(J.hF.x, J.hF.y - 60, 'FLICK!', BK.GOLD, 40);
        }
        if (!o.kv.hide) {
          const u = span(k, 2.45, 3.15);
          o.x += d.vx * dt; o.y += d.vy * dt; d.vy *= Math.pow(0.4, dt);
          o.x = U.clamp(o.x, 60, W - 60);
          d.spin += dt * 16 * sd; SL.copyPose(TMP, PO.launched); TMP[10] = d.spin; o.pup.set(TMP, 40);
          o.pup.scale = Math.max(0.06, 1 - U.ease.out(u) * 0.94);
          if (u >= 1) { o.kv.hide = true; o.pup.scale = 1; twinkle(m, o.x, o.y - 8, 16, BK.GOLD_RGB, 0.9); Au().play('chime', 1); }
        }
        winner(k, dt, m, k.t < 2.75 ? K.throwB : K.flex, 12);
        if (k.t > 3.0) f.ego = U.damp(f.ego, d.e0 + 0.25, 3, dt);
        focus(m, U.lerp(f.x + sd * 110, (f.x + o.x) / 2, span(k, 2.45, 3.0)), U.lerp(-230, -300, span(k, 2.45, 3.0)), 0.88, 3);
        if (k.t >= 3.7) { f.drawBehind = false; return true; }
        return false;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, BK = SL.BraggKit, K = BK.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k);
          Au().stopMusic(0.3);
          d.e0 = f.ego || 1; d.cn = 0; d.ca = 0;
          d.home = U.clamp(f.x, 400, W - 400);
          // the constellation they become
          m.addEnt(new Prop((ctx) => {
            if (!d.sky || d.ca <= 0.01) return;
            const R = 210, pts = CONST_PTS.map(([x, y]) => [d.sky.x + x * R * sd, d.sky.y + y * R]);
            ctx.save();
            ctx.globalAlpha = d.ca * 0.85; ctx.strokeStyle = 'rgba(' + BK.GOLD_RGB + ',0.9)'; ctx.lineWidth = 4; ctx.setLineDash([3, 9]); ctx.lineCap = 'round';
            CONST_LINES.forEach(([a, b], i) => {
              const u = U.clamp(d.cn * CONST_LINES.length - i, 0, 1);
              if (u <= 0) return;
              const A = pts[a], B = pts[b];
              ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(U.lerp(A[0], B[0], u), U.lerp(A[1], B[1], u)); ctx.stroke();
            });
            ctx.setLineDash([]);
            ctx.globalAlpha = d.ca * 0.6; ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], 36, 0, TAU); ctx.stroke();
            pts.forEach(([x, y], i) => {
              const tw = 0.75 + 0.25 * Math.sin(k.t * 6 + i * 1.7), r = (i === 0 ? 10 : 6.5) * tw;
              ctx.globalAlpha = d.ca * U.clamp(d.cn * CONST_LINES.length - i + 1, 0, 1);
              ctx.fillStyle = 'rgba(' + BK.GOLD_RGB + ',0.35)'; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, TAU); ctx.fill();
              ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
            });
            ctx.restore();
          }, (p) => { if (k.done) p.dead = true; }, 'back'));
        }
        const J = f.pup.J, sz = f.size || 1;
        // ---- "did I ever tell you about the Grand Final?" ----
        if (k.t < 0.9) {
          victim(k, dt, m, KNEEL, 6);
          winner(k, dt, m, K.point, 10);
          f.x = U.damp(f.x, d.home, 2, dt);
          if (at(k, 0.2)) say(f.x, -250, 'DID I EVER TELL YOU...', '#ffffff', 40);
          epicStart(k, m, 0.3);
          focus(m, (f.x + o.x) / 2, -150, 1.2, 3);
          return false;
        }
        // ---- he grows. And grows ----
        if (k.t < 2.4) {
          victim(k, dt, m, KNEEL, 6);
          o.x = U.damp(o.x, f.x + sd * 150, 2, dt);
          f.ego = U.lerp(d.e0, 4.6, U.ease.inOut(span(k, 0.9, 2.2)));
          winner(k, dt, m, K.flex, 8);
          if (at(k, 1.0)) { Au().play('quake', 1); Au().play('boing', 0.8); }
          if (at(k, 1.6)) say(f.x, -620, '...ABOUT THE TIME I GOT REALLY BIG?', BK.GOLD, 46);
          if (Math.random() < dt * 25) FX.dust(f.x + U.rand(-90, 90) * sz, 0, 2);
          m.cam.shake(2 + sz);
          const g = U.clamp((sz - 1) / 3.6, 0, 1);
          focus(m, f.x + sd * U.lerp(60, 150, g), U.lerp(-150, -360, g), U.lerp(1.15, 0.7, g), 4);
          return false;
        }
        f.drawBehind = true;
        // ---- picks them up ----
        if (k.t < 3.1) {
          winner(k, dt, m, K.reach, 9);
          if (k.t > 2.75) {
            if (at(k, 2.76)) { Au().play('thunk', 1); FX.dust(o.x, 0, 8); }
            o.x = U.damp(o.x, J.hF.x, 16, dt); o.y = U.damp(o.y, Math.min(0, J.hF.y + 118), 16, dt); o.onGround = false;
            o.pup.set(BK.DANGLE, 16);
          } else victim(k, dt, m, KNEEL, 6);
          focus(m, f.x + sd * 150, -360, 0.7, 4);
          return false;
        }
        // ---- winds up... ----
        if (k.t < 3.9) {
          const up = k.t > 3.45;
          winner(k, dt, m, up ? ARM_UP(K) : K.show, up ? 7 : 6);
          o.x = J.hF.x; o.y = J.hF.y + 118; o.onGround = false;
          SL.copyPose(TMP, BK.DANGLE); TMP[2] += Math.sin(k.t * 30) * 0.4; TMP[6] += Math.sin(k.t * 34) * 0.3; o.pup.set(TMP, 30);
          if (at(k, 3.15)) say(o.x, o.y - 220, 'SO I THREW THEM...', '#ffffff', 44);
          focus(m, f.x + sd * 150, U.lerp(-360, -440, span(k, 3.1, 3.9)), U.lerp(0.7, 0.64, span(k, 3.1, 3.9)), 4);
          return false;
        }
        // ---- ...straight up. Higher than anyone's ever thrown anything ----
        if (at(k, 3.9)) {
          d.x0 = o.x; d.y0 = o.y; d.spin = 0;
          d.tx = U.clamp(f.x + sd * 280, 300, W - 300); d.ty = -1000;
          Au().play('whoosh', 1.2); Au().play('boing', 1); m.cam.shake(14); m.flash('255,255,255', 0.3);
          BK.stars(o.x, o.y - 60, 12);
        }
        m.gradeT.dark = U.lerp(0.3, 0.72, span(k, 3.9, 4.8));
        if (!o.kv.hide) {
          const u = span(k, 3.9, 4.75), e = U.ease.out(u);
          o.x = U.lerp(d.x0, d.tx, e); o.y = U.lerp(d.y0, d.ty, e);
          d.spin += dt * 18 * sd; SL.copyPose(TMP, PO.launched); TMP[10] = d.spin; o.pup.set(TMP, 40);
          o.pup.scale = Math.max(0.05, 1 - e * 0.95);
          if (Math.random() < 0.6) FX.add({ type: 'glow', x: o.x, y: o.y - 20, life: 0.4, size: 8, size1: 1, color: BK.GOLD_RGB });
          if (u >= 1) {
            o.kv.hide = true; o.pup.scale = 1;
            d.sky = { x: d.tx, y: d.ty + 40 };
            twinkle(m, d.tx, d.ty, 22, BK.GOLD_RGB, 1.2);
            Au().play('chime', 1.2);
          }
        }
        winner(k, dt, m, k.t < 4.3 ? ARM_UP(K) : K.point, 8);
        if (!d.sky) { focus(m, U.lerp(f.x + sd * 150, (f.x + d.tx) / 2, span(k, 3.9, 4.75)), U.lerp(-420, -800, U.ease.inOut(span(k, 3.9, 4.75))), 0.62, 4); return false; }
        // ---- and now they're up there. Stars join up into a stick figure ----
        d.ca = U.clamp(d.ca + dt * 2, 0, 1);
        d.cn = span(k, 4.9, 6.3);
        if (Math.floor(d.cn * CONST_LINES.length) !== Math.floor(U.clamp((k.pt - 4.9) / 1.4, 0, 1) * CONST_LINES.length) && d.cn < 1) Au().play('chime', 0.35);
        if (at(k, 6.4)) say(d.sky.x, d.sky.y + 230, 'SEE THAT ONE?', '#ffffff', 48);
        if (k.t < 6.9) { focus(m, (f.x + d.tx) / 2, -800, 0.62, 3); return false; }
        // ---- he comes back down to size, very pleased with himself ----
        f.ego = U.damp(f.ego, d.e0 + 0.3, 2.2, dt);
        winner(k, dt, m, k.t < 7.6 ? K.point : K.self, 8);
        if (at(k, 7.3)) say(f.x, -300, 'TRUE STORY.', BK.CYAN_L, 52);
        const g = U.clamp(((f.size || 1) - 1) / 3.6, 0, 1);
        focus(m, U.lerp(f.x, d.sky.x, 0.35 * g), U.lerp(-200, -700, g), U.lerp(1.0, 0.64, g), 2);
        if (k.t >= 8.8) { f.drawBehind = false; return true; }
        return false;
      },
    },
  };
  // =====================================================================
  // TEMPO — tipped over like a king that's lost, and left lying on the board as one
  // =====================================================================
  /** a stretch of board standing on edge behind them: squares fade in outward from the centre */
  function tempoBoard(ctx, TK, cx, sq, files, ranks, a, rev) {
    if (a <= 0.01) return;
    ctx.save();
    for (let i = -files; i < files; i++) {
      for (let r = 0; r < ranks; r++) {
        const dist = Math.abs(i + 0.5) / files + r / ranks * 0.5, show = U.clamp(rev * 1.6 - dist, 0, 1);
        if (show <= 0) continue;
        const dark = ((i + r) % 2 + 2) % 2 === 0;
        ctx.globalAlpha = a * show * (dark ? 0.34 : 0.16) * (1 - r / (ranks + 1));
        ctx.fillStyle = dark ? TK.WALNUT : TK.IVORY_D;
        ctx.fillRect(cx + i * sq, -(r + 1) * sq, sq, sq);
      }
    }
    ctx.globalAlpha = a * U.clamp(rev * 2, 0, 1) * 0.5; ctx.strokeStyle = TK.WALNUT; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - files * sq, 0); ctx.lineTo(cx + files * sq, 0); ctx.stroke();
    ctx.restore();
  }
  /** the foe's own king, lying on its side where they fell */
  function fallenKing(ctx, TK, o, x, H, sd, tilt, a) {
    if (a <= 0.01) return;
    const s = H / 70, lift = 20 * s * Math.abs(Math.sin(tilt));
    TK.drawPiece(ctx, 'k', x, -lift, H, sd, a, o.def.colors.main, tilt);
  }
  /** stiff as a board: the foe tips over without bending */
  function topple(o, u, sd) {
    const ang = U.ease.in(U.clamp(u, 0, 1)) * (Math.PI / 2) * sd;
    SL.copyPose(TMP, PO.stand); TMP[10] = ang * o.facing;
    o.pup.set(TMP, 60);
  }
  KILLS.tempo = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, TK = SL.TempoKit, K = TK.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.cx = U.clamp(o.x, 300, W - 300); d.rev = 0; d.ka = 0; d.kt = 0;
          m.addEnt(new Prop((ctx) => tempoBoard(ctx, TK, d.cx, 84, 5, 3, 1 - span(k, 2.6, 3.4), d.rev), (p) => { if (k.done) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx) => fallenKing(ctx, TK, o, d.kx, 96, sd, d.kt, d.ka), (p) => { if (k.done && k.after > 2.5) p.dead = true; }));
          Au().play('bell', 0.6);
        }
        d.rev = span(k, 0, 0.8);
        // ---- she walks up to them, the board laid out under their feet ----
        if (k.t < 1.0) {
          o.x = U.damp(o.x, d.cx, 5, dt);
          victim(k, dt, m, PO.stand, 8);
          const tx = d.cx - sd * 66;
          if (Math.abs(f.x - tx) > 6) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 420 * dt); SL.walkPose(TMP, k.t * 9); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, K.think, 10);
          focus(m, d.cx - sd * 30, -100, 1.45, 4);
          return false;
        }
        // ---- one finger. Tap ----
        if (k.t < 1.25) { winner(k, dt, m, K.tapA, 14); topple(o, 0, sd); focus(m, d.cx - sd * 30, -100, 1.5, 4); return false; }
        if (at(k, 1.25)) { Au().play('tick', 1); TK.chips(o.x - sd * 14, o.y - 80, 4); }
        winner(k, dt, m, k.t < 2.3 ? K.tap : K.bow, 14);
        // ---- over they go, stiff as a board... ----
        if (k.t < 2.05) {
          o.x = d.cx;
          topple(o, (k.t - 1.25) / 0.8, sd);
          focus(m, d.cx, -90, 1.5, 4);
          return false;
        }
        // ---- ...and what lands is a king, on its side ----
        if (at(k, 2.05)) {
          o.kv.hide = true;
          d.kx = d.cx + sd * 6; d.ka = 1; d.kt = (Math.PI / 2) * sd * 1.08; d.kv = 0;
          TK.chips(d.cx + sd * 50, -10, 16);
          FX.ring(d.cx + sd * 50, -4, { r0: 10, r1: 120, life: 0.3, color: TK.IVORY_RGB, w: 5, flat: 0.3 });
          m.cam.shake(10); m.flash('255,255,255', 0.25);
          Au().play('clack', 1); Au().play('thunk', 0.8);
        }
        // a little rock on its side, then still
        d.kv += (-(d.kt - (Math.PI / 2) * sd) * 90 - d.kv * 9) * dt; d.kt += d.kv * dt;
        if (at(k, 2.35)) say(d.cx + sd * 40, -190, 'RESIGNS.', '#ffffff', 40);
        focus(m, d.cx, -90, 1.4, 3);
        return k.t >= 3.4;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, TK = SL.TempoKit, K = TK.K, d = k.d, sd = k.sd, W = m.arena.width;
        const SQ2 = 120, PH = 150;
        if (at(k, 0.01)) {
          faceVictim(k);
          Au().stopMusic(0.3);
          d.cx = U.clamp(o.x, 640, W - 640); d.rev = 0; d.ka = 0; d.kt = 0; d.lines = 0; d.pa = 1;
          // the set, every piece attacking the foe's square (file 0, rank 0); the board's squares sit either side of a file line through the foe
          d.set = [['r', -4, 0], ['r', 4, 0], ['b', -3, 3], ['b', 3, 3], ['n', -2, 1], ['n', 2, 1], ['q', 0, 4]].map(([t, fl, r], i) => ({ t, fl, r, at: 1.1 + i * 0.22, pop: 0 }));
          const px = (p) => d.cx + p.fl * SQ2, py = (p) => -p.r * SQ2;
          m.addEnt(new Prop((ctx) => {
            tempoBoard(ctx, TK, d.cx + SQ2 / 2, SQ2, 6, 5, 1 - span(k, 7.0, 7.8), d.rev);
            // lines of attack, all converging on the foe's square
            if (d.lines > 0.01) {
              ctx.save(); ctx.strokeStyle = TK.RED; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -k.t * 60;
              for (const p of d.set) {
                if (k.t < p.at) continue;
                const x0 = px(p), y0 = py(p) - PH * 0.45, x1 = d.cx, y1 = -70;
                ctx.globalAlpha = d.lines * 0.75;
                ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(U.lerp(x0, x1, d.lines), U.lerp(y0, y1, d.lines)); ctx.stroke();
              }
              ctx.setLineDash([]);
              ctx.globalAlpha = d.lines * (0.5 + 0.3 * Math.sin(k.t * 12)); ctx.fillStyle = TK.RED; ctx.fillRect(d.cx - SQ2 / 2, -SQ2, SQ2, SQ2);
              ctx.restore();
            }
            for (const p of d.set) {
              if (k.t < p.at) continue;
              const u = U.clamp((k.t - p.at) / 0.25, 0, 1), sc = U.ease.out(u) * (1 + 0.25 * Math.sin(u * Math.PI));
              TK.drawPiece(ctx, p.t, px(p), py(p), PH * sc, p.fl < 0 ? 1 : p.fl > 0 ? -1 : sd, d.pa, d.lines > 0.5 ? '#ffe3e3' : TK.IVORY);
            }
          }, (p) => { if (k.done) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx) => fallenKing(ctx, TK, o, d.kx, d.kH || 150, sd, d.kt, d.ka), (p) => { if (k.done && k.after > 2.5) p.dead = true; }));
          Au().play('bell', 1);
        }
        d.rev = span(k, 0.2, 1.2);
        // ---- the whole stage becomes her board; the pieces go down round the foe one by one ----
        if (k.t < 3.0) {
          o.x = U.damp(o.x, d.cx, 4, dt);
          victim(k, dt, m, k.t < 1.6 ? KNEEL : PO.stand, 6);
          // the foe looks round: there's a piece everywhere they look
          if (k.t > 1.6) o.facing = Math.floor(k.t * 2.2) % 2 ? 1 : -1;
          const tx = d.cx - sd * 5 * SQ2;
          f.x = U.damp(f.x, tx, 2.5, dt);
          winner(k, dt, m, k.t < 1.0 ? K.idle : K.think, 10);
          for (const p of d.set) if (at(k, p.at)) { Au().play('clack', 0.9); TK.chips(d.cx + p.fl * SQ2, -p.r * SQ2 - 20, 8); if (p.r === 0) FX.dust(d.cx + p.fl * SQ2, 0, 6); }
          epicStart(k, m, U.lerp(0, 0.45, span(k, 0, 1.2)));
          focus(m, d.cx - sd * 60, -300, 0.75, 3);
          return false;
        }
        // ---- every piece is looking at the same square: CHECK ----
        d.lines = span(k, 3.0, 3.5) * (1 - span(k, 5.3, 5.8));
        if (at(k, 3.0)) Au().play('charge', 0.6);
        if (at(k, 3.5)) { say(d.cx, -420, 'CHECK', TK.RED, 80); Au().play('bell', 1); m.flash(TK.RED_RGB, 0.25); m.cam.shake(10); }
        if (k.t < 5.0) {
          o.x = d.cx; o.onGround = true; o.y = 0;
          // nowhere to go: a step one way, a step the other
          const w = k.t - 3.6;
          if (w > 0 && w < 1.2) {
            const side = w < 0.6 ? -1 : 1, u = (w % 0.6) / 0.6;
            o.facing = side; o.x = d.cx + side * Math.sin(u * Math.PI) * 26;
            if (Math.abs(u - 0.5) < dt / 0.6) { say(d.cx + side * SQ2, -150, 'X', TK.RED, 60); Au().play('tick', 0.7); }
            SL.walkPose(TMP, k.t * 10); o.pup.set(TMP, 16);
          } else o.pup.set(PO.stand, 8);
          const tx = d.cx - sd * 66;
          if (k.t > 4.2 && Math.abs(f.x - tx) > 6) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 520 * dt); SL.walkPose(TMP, k.t * 9); f.pup.set(TMP, 16); }
          else winner(k, dt, m, K.think, 8);
          focus(m, U.lerp(d.cx - sd * 60, d.cx - sd * 30, span(k, 4.2, 5.0)), U.lerp(-300, -140, span(k, 4.2, 5.0)), U.lerp(0.75, 1.2, span(k, 4.2, 5.0)), 3);
          return false;
        }
        // ---- she walks up, and tips them over with one finger ----
        if (k.t < 5.3) {
          f.x = U.damp(f.x, d.cx - sd * 66, 10, dt);
          o.facing = -sd; o.x = d.cx;
          winner(k, dt, m, K.tapA, 12); topple(o, 0, sd);
          focus(m, d.cx - sd * 30, -120, 1.3, 4);
          return false;
        }
        if (at(k, 5.3)) { Au().play('tick', 1.2); TK.chips(o.x - sd * 14, o.y - 80, 6); m.hitstop = 0.06; }
        if (k.t < 6.2) {
          winner(k, dt, m, K.tap, 14);
          topple(o, (k.t - 5.3) / 0.9, sd);
          focus(m, d.cx, -120, 1.3, 3);
          return false;
        }
        // ---- a giant king lands on its side across the board ----
        if (at(k, 6.2)) {
          o.kv.hide = true;
          d.kx = d.cx + sd * 6; d.ka = 1; d.kt = (Math.PI / 2) * sd * 1.1; d.kv = 0; d.kH = 150;
          TK.chips(d.cx + sd * 80, -10, 30);
          for (let i = 0; i < 2; i++) FX.ring(d.cx + sd * 80, -4, { r0: 10, r1: 240 + i * 120, life: 0.35 + i * 0.1, color: i ? TK.RED_RGB : TK.IVORY_RGB, w: 10 - i * 3, flat: 0.3 });
          m.cam.shake(22); m.flash('255,255,255', 0.6); m.impact(d.cx + sd * 60, -40, 0.1);
          Au().play('clack', 1.2); Au().play('heavy', 1); Au().play('bell', 1);
          say(d.cx, -230, 'CHECKMATE', '#ffffff', 80);
        }
        d.kv += (-(d.kt - (Math.PI / 2) * sd) * 90 - d.kv * 9) * dt; d.kt += d.kv * dt;
        d.pa = 1 - span(k, 6.8, 7.6);
        m.gradeT.dark = 0.45 * (1 - span(k, 7.0, 8.0));
        winner(k, dt, m, k.t < 7.4 ? K.tap : K.bow, 8);
        if (at(k, 7.6)) say(f.x, -230, 'GOOD GAME.', TK.IVORY, 44);
        focus(m, U.lerp(d.cx, (d.cx + f.x) / 2, span(k, 6.6, 7.6)), -140, U.lerp(1.15, 1.3, span(k, 6.6, 7.6)), 2);
        return k.t >= 8.8;
      },
    },
  };
  // ---------------- GIZ: a jack-in-the-box; and a big top that gives back a balloon ----------------
  const GIZ_TUNE = [0, 2, 4, 5, 4, 2, 0, 4];
  KILLS.giz = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, GK = SL.GizKit, K = GK.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.ox = U.clamp(o.x, 320, W - 320); d.bx = d.ox - sd * 74; d.lid = 0; d.crank = 0; d.box = 0; d.glove = 0; d.gx = 0; d.gy = 0; d.rattle = 0;
          m.addEnt(new Prop((ctx) => {
            if (d.box <= 0.01) return;
            const r = d.rattle > 0 ? Math.sin(k.t * 60) * 4 * d.rattle : 0;
            ctx.save(); ctx.translate(d.bx + r, 0); ctx.scale(d.box, d.box);
            if (d.glove > 0.01) GK.drawGlove(ctx, 0, -64, d.gx, d.gy, 1.25);
            GK.drawBox(ctx, 0, 0, 64, d.lid, d.crank, -sd);
            ctx.restore();
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }));
        }
        // ---- out comes a box; he walks up to it ----
        if (k.t < 0.9) {
          o.x = U.damp(o.x, d.ox, 5, dt);
          victim(k, dt, m, PO.stand, 8);
          if (at(k, 0.3)) { d.box = 0.01; puff(d.bx, -40); Au().play('pop', 0.8); }
          if (d.box > 0) d.box = Math.min(1, d.box + dt * 6);
          const tx = d.bx - sd * 64;
          if (Math.abs(f.x - tx) > 6) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 460 * dt); SL.walkPose(TMP, k.t * 9); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, K.point, 10);
          focus(m, d.bx, -110, 1.4, 4);
          return false;
        }
        // ---- he turns the crank and a little tune plays; they lean in to look ----
        if (k.t < 2.3) {
          d.box = 1;
          const u = (k.t - 0.9) / 1.4;
          d.crank = u * TAU * 3;
          winner(k, dt, m, Math.floor(k.t * 6) % 2 ? K.crankA : K.crankB, 18);
          for (let i = 0; i < GIZ_TUNE.length; i++) if (at(k, 0.95 + i * 0.16)) Au().play('tinkle', 0.9, GIZ_TUNE[i]);
          o.x = d.ox; o.facing = -sd;
          SL.copyPose(TMP, PO.look); TMP[0] = 0.25 + 0.25 * u; TMP[1] = 0.3 + 0.2 * u; o.pup.set(TMP, 6);
          focus(m, (d.bx + d.ox) / 2, -100, U.lerp(1.4, 1.65, u), 3);
          return false;
        }
        // ---- POP ----
        if (at(k, 2.3)) {
          d.lid = 1; d.glove = 1;
          o.vx = sd * 60; o.vy = -2900; o.y = -4; o.onGround = false; k.spin = 0;
          m.hitstop = 0.1; m.cam.shake(16); m.flash('255,255,255', 0.4); m.impact(o.x, -100, 0.08);
          Au().play('boing', 1.3); Au().play('punch', 1); Au().play('heavy', 0.8);
          say(d.bx, -240, 'POP!', '#ffe27a', 64);
          GK.confetti(d.bx, -80, 30, 420);
        }
        // the glove springs up after them, then sags back down
        const gu = span(k, 2.3, 2.42), gb = span(k, 2.9, 3.4);
        d.gx = sd * U.lerp(10, 70, gu) * (1 - gb); d.gy = U.lerp(-64, -230, gu) * (1 - gb) - 64 * gb;
        d.glove = 1 - span(k, 3.3, 3.45);
        if (k.t < 3.7) {
          // straight up and off the top of the screen
          o.vy += 900 * dt; o.y += o.vy * dt; o.x += o.vx * dt;
          SL.copyPose(TMP, PO.launched); k.spin += dt * 9 * sd; TMP[10] = k.spin; o.pup.set(TMP, 20);
          winner(k, dt, m, k.t < 2.7 ? K.tada : K.lookUp, 10);
          if (at(k, 3.0)) say(f.x, -220, '...', '#ffffff', 40);
          focus(m, d.bx, -150, 1.2, 3);
          return false;
        }
        // ---- ...and back down, right into the box. The lid snaps shut ----
        if (at(k, 3.7)) { o.x = d.bx; o.y = -1400; o.vy = 1200; o.vx = 0; Au().play('whirr', 0.8); }
        if (!d.boxed) {
          o.vy += 2600 * dt; o.y += o.vy * dt; o.x = d.bx;
          SL.copyPose(TMP, PO.launched); k.spin += dt * 12 * sd; TMP[10] = k.spin; o.pup.set(TMP, 20);
          d.lid = U.damp(d.lid, 1, 8, dt);
          winner(k, dt, m, K.lookUp, 10);
          if (o.y >= -60) {
            d.boxed = true; d.bt = k.t;
            o.kv.hide = true; o.y = 0; o.vy = 0; o.onGround = true;
            d.lid = 0; d.rattle = 1;
            m.cam.shake(10); Au().play('thunk', 1); Au().play('clack', 0.8);
            for (let i = 0; i < 8; i++) FX.add({ type: 'star', x: d.bx + U.rand(-40, 40), y: -70 + U.rand(-30, 20), size: U.rand(12, 20), life: 0.3, color: '255,236,120', rot: Math.random() * 6, add: false });
          }
          focus(m, d.bx, -150, 1.2, 3);
          return k.t > 5.5;
        }
        // the box rattles, then goes still; he pats it, and honks
        const u = k.t - d.bt;
        d.rattle = u < 0.9 ? 1 - u / 0.9 : 0;
        if (u > 0.2 && u < 0.9 && Math.random() < dt * 10) Au().play('thunk', 0.35);
        winner(k, dt, m, u < 0.9 ? K.shush : u < 1.4 ? K.honk : K.tada, 12);
        if (Math.abs(u - 1.0) < dt / 2 + 1e-6 || (d.pu < 1.0 && u >= 1.0)) { Au().play('honk', 1); f.pup.fx.honk = 0.4; say(d.bx, -170, 'NO REFUNDS.', '#ffffff', 36); }
        d.pu = u;
        focus(m, (d.bx + f.x) / 2, -120, 1.35, 3);
        return u >= 2.0;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, GK = SL.GizKit, K = GK.K, d = k.d, sd = k.sd, W = m.arena.width;
        const TW = 300, TH = 360;
        if (at(k, 0.01)) {
          faceVictim(k);
          Au().stopMusic(0.3);
          d.cx = U.clamp(o.x, 520, W - 520); d.ty = -1400; d.tv = 0; d.ta = 1; d.wob = 0; d.bal = null; d.ba = 0; d.lift = 0;
          m.addEnt(new Prop((ctx) => {
            if (d.bal && d.ba > 0.01) GK.drawBalloonMan(ctx, d.bal, d.bcol, k.t, d.ba, d.bal.s);
            if (d.ty > -1390 && d.ta > 0.01) GK.drawTent(ctx, d.cx, d.ty, TW, TH, d.wob, d.ta);
          }, (p) => { if (k.done) p.dead = true; }));
        }
        // ---- the lights go down; he bows to an audience nobody else can see ----
        if (k.t < 1.4) {
          o.x = U.damp(o.x, d.cx, 4, dt);
          victim(k, dt, m, k.t < 0.7 ? KNEEL : PO.stand, 6);
          const tx = d.cx - sd * 300;
          f.x = U.damp(f.x, tx, 3, dt);
          winner(k, dt, m, k.t < 0.5 ? K.idle : K.bow, 8);
          if (at(k, 0.5)) say(d.cx - sd * 200, -320, 'LADIES AND GENTLEMEN...', '#ffffff', 40);
          epicStart(k, m, U.lerp(0, 0.5, span(k, 0, 1.0)));
          focus(m, d.cx - sd * 150, -170, 1.0, 3);
          return false;
        }
        // ---- down comes the big top, right on top of them ----
        if (k.t < 2.2) {
          winner(k, dt, m, K.tada, 10);
          o.x = d.cx; victim(k, dt, m, PO.look, 8); o.pup.set(PO.look, 8);
          if (at(k, 1.4)) Au().play('whirr', 0.8);
          d.tv += 5200 * dt; d.ty = Math.min(0, d.ty + d.tv * dt);
          if ((d.ty >= 0 || k.t > 2.15) && !d.landed) {
            d.ty = 0;
            d.landed = true; o.kv.hide = true;
            m.cam.shake(14); FX.dust(d.cx - TW / 2, 0, 10); FX.dust(d.cx + TW / 2, 0, 10);
            Au().play('thunk', 1); Au().play('heavy', 0.7);
          }
          focus(m, d.cx - sd * 120, -200, 0.95, 3);
          return false;
        }
        // ---- a drum roll; the tent jumps and bulges; things squeak in there ----
        if (k.t < 4.6) {
          d.ty = 0; o.kv.hide = true;
          d.wob += dt * (6 + 10 * span(k, 2.2, 4.6));
          winner(k, dt, m, Math.floor(k.t * 3) % 2 ? K.tada : K.laugh, 10);
          if (Math.floor(k.t * 22) !== Math.floor(k.pt * 22)) Au().play('taiko', 0.25 + 0.35 * span(k, 2.2, 4.6));
          for (const t0 of [2.6, 3.0, 3.3, 3.7, 3.9, 4.1, 4.3]) if (at(k, t0)) { Au().play(t0 % 0.6 < 0.3 ? 'creak' : 'boing', 0.8); m.cam.shake(4); FX.add({ type: 'star', x: d.cx + U.rand(-110, 110), y: -U.rand(80, 260), size: 16, life: 0.25, color: '255,236,120', rot: 0, add: false }); }
          if (at(k, 3.2)) say(d.cx, -440, '*SQUEAK*', '#ffffff', 34);
          focus(m, d.cx - sd * 90, -200, U.lerp(0.95, 1.1, span(k, 2.2, 4.6)), 3);
          return false;
        }
        // ---- cymbal! Up goes the tent, and there they are: a balloon animal, in their own colours ----
        if (at(k, 4.6)) {
          SL.copyPose(TMP, PO.stand); TMP[2] = 2.6; TMP[4] = -2.6; o.pup.snap(TMP); o.pup.place(d.cx, 0, -sd, true); o.pup.update(0);
          d.bal = GK.snapJ(o.pup.J); d.bcol = o.def.style.color; d.ba = 1;
          Au().play('clang', 1); Au().play('applause', 0.8);
          say(d.cx, -420, 'TA-DA!', '#ffe27a', 70);
          GK.confetti(d.cx, -200, 50, 500);
          m.flash('255,240,200', 0.3);
        }
        if (k.t < 6.2) {
          d.lift += dt * 2.4; d.ty -= d.lift * 900 * dt; d.ta = 1 - span(k, 5.0, 5.6);
          // he walks up with a pin and holds it up for everyone to see
          const tx = d.cx - sd * 80;
          if (k.t > 5.0 && Math.abs(f.x - tx) > 6) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 420 * dt); SL.walkPose(TMP, k.t * 9); f.pup.set(TMP, 16); }
          else winner(k, dt, m, k.t < 5.0 ? K.tada : K.shush, 10);
          if (at(k, 5.6)) Au().play('creak', 0.7);
          focus(m, U.lerp(d.cx - sd * 90, d.cx - sd * 40, span(k, 5.0, 6.2)), -170, U.lerp(1.1, 1.35, span(k, 5.0, 6.2)), 3);
          return false;
        }
        if (k.t < 6.5) { winner(k, dt, m, K.pinPoke, 16); focus(m, d.cx - sd * 40, -170, 1.4, 4); return false; }
        // ---- pop ----
        if (at(k, 6.5)) {
          d.ba = 0;
          Au().play('pop', 1.4); Au().play('boom', 0.6);
          GK.confetti(d.cx, -110, 120, 700);
          for (let i = 0; i < 3; i++) FX.ring(d.cx, -110, { r0: 10, r1: 180 + i * 110, life: 0.3 + i * 0.1, color: GK.CONF[i], w: 8 - i * 2 });
          m.flash('255,255,255', 0.6); m.cam.shake(18); m.hitstop = 0.08;
        }
        if (at(k, 7.1)) say(d.cx, -250, 'THE END', '#ffffff', 80);
        winner(k, dt, m, k.t < 7.3 ? K.pinPoke : K.bow, 8);
        m.gradeT.dark = 0.5 * (1 - span(k, 7.4, 8.4));
        if (at(k, 7.4)) { Au().play('applause', 1); Au().play('honk', 0.8); }
        focus(m, U.lerp(d.cx, (d.cx + f.x) / 2, span(k, 6.6, 7.6)), -150, U.lerp(1.3, 1.15, span(k, 6.6, 7.6)), 2);
        return k.t >= 8.8;
      },
    },
  };
  // ---------------- SUPERIOR: the floor, both sides, until it gives; and a trench across the whole stage ----------------
  /** swing a held foe round a pivot (her hand) by the ankle: th = 0 straight overhead, ±2.48 face-down on the floor either side.
      An airborne puppet turns about its torso centre, 70 above its origin, and its feet hang 68 below that */
  function ankleSwing(o, px, py, th) {
    o.facing = 1; o.onGround = false;
    o.x = px + 68 * Math.sin(th); o.y = Math.min(py - 68 * Math.cos(th) + 70, 60);
    SL.copyPose(TMP, PO.launched); TMP[10] = th; TMP[6] = 0.05; TMP[7] = 0; TMP[8] = -0.05; TMP[9] = 0;
    o.pup.set(TMP, 60);
  }
  KILLS.superior = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, SK = SL.SuperiorKit, K = SK.K, d = k.d, sd = k.sd;
        if (at(k, 0.01)) { faceVictim(k); d.th = 0; d.n = 0; }
        // ---- she walks over and takes them by the ankle ----
        if (k.t < 0.7) {
          victim(k, dt, m, PO.down, 10);
          const tx = o.x - sd * 40;
          if (Math.abs(f.x - tx) > 6) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 520 * dt); SL.walkPose(TMP, k.t * 9); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, K.grab, 12);
          if (at(k, 0.45)) say(f.x, -230, 'UP YOU GET, CITIZEN!', '#ffffff', 30);
          focus(m, (f.x + o.x) / 2, -110, 1.3, 4);
          return false;
        }
        // ---- and swings them over her head into the floor: one side, the other, faster each time ----
        const SL0 = [0.7, 1.25, 1.7, 2.05, 2.35];
        if (k.t < 2.35) {
          let i = 0; while (i < SL0.length - 2 && k.t >= SL0[i + 1]) i++;
          const u = U.clamp((k.t - SL0[i]) / (SL0[i + 1] - SL0[i]), 0, 1);
          const from = i === 0 ? sd * 2.48 : (i % 2 ? -1 : 1) * sd * 2.48, to = -from;
          d.th = U.lerp(from, to, U.ease.in2(u));
          if (i === 0) d.th = U.lerp(sd * 2.48, -sd * 2.48, U.ease.in2(u));
          const J = f.pup.J, px = J.hF.x, py = Math.min(J.hF.y, -40);
          f.y = 0; f.onGround = true;
          f.pup.set(Math.abs(d.th) < 1.4 ? K.hold : K.hammerB, 30);
          f.facing = d.th * sd < 0 ? -sd : sd;
          ankleSwing(o, px, py, d.th);
          for (let j = 1; j < SL0.length; j++) if (at(k, SL0[j])) {
            const x = o.x;
            SK.crater(m, x, j >= 3);
            m.hitstop = 0.05 + j * 0.01; m.impact(x, -40, 0.07);
            FX.debris(x, 0, 10, '140,130,120');
            if (j === 2) say(f.x, -260, 'BAD!', '#ffffff', 40);
            if (j === 3) say(f.x, -260, 'VERY BAD!', '#ffffff', 44);
          }
          focus(m, f.x, -150, 1.15, 5);
          return false;
        }
        // ---- the last one stays down. She dusts off her hands, and gives the camera a thumbs up ----
        if (at(k, 2.35)) {
          SK.crater(m, o.x, true); m.flash('255,255,255', 0.3); m.hitstop = 0.1;
          FX.debris(o.x, 0, 16, '140,130,120');
        }
        o.y = 0; o.onGround = true; o.vx = 0; o.pup.set(PO.down, 20);
        winner(k, dt, m, k.t < 2.9 ? K.idle : K.thumb, 10);
        if (k.t > 2.9) f.facing = sd;
        if (at(k, 3.0)) { say(f.x, -250, 'ANOTHER CITIZEN... SAVED!', '#ffffff', 36); Au().play('chime', 0.9); }
        focus(m, (f.x + o.x) / 2, -110, 1.35, 3);
        return k.t >= 4.2;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, SK = SL.SuperiorKit, K = SK.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k);
          Au().stopMusic(0.3);
          d.cx = U.clamp(o.x, 300, W - 300);
          // she drags them towards whichever end of the stage is further away
          d.dir = d.cx < W / 2 ? 1 : -1; d.x0 = d.cx; d.x1 = d.dir > 0 ? W - 260 : 260; d.tr = d.cx;
          d.beam = 0; d.bx = d.x1;
          m.addEnt(new Prop((ctx) => {
            // the trench
            const a = Math.min(d.x0, d.tr), b = Math.max(d.x0, d.tr);
            if (b - a > 4) {
              ctx.fillStyle = '#3a332e';
              ctx.beginPath(); ctx.moveTo(a, 2);
              for (let x = a; x <= b; x += 24) ctx.lineTo(x, 2 + 10 + Math.sin(x * 0.13) * 4);
              ctx.lineTo(b, 2); ctx.closePath(); ctx.fill();
              ctx.fillStyle = '#6a5f55';
              for (let x = a; x <= b; x += 31) ctx.fillRect(x, -4 - Math.abs(Math.sin(x)) * 8, 10, 6);
            }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx) => {
            if (d.beam <= 0.01) return;
            ctx.save(); ctx.lineCap = 'round';
            const y1 = 0;
            for (const [w, col] of [[64, 'rgba(' + SK.EYE_RGB + ',0.3)'], [30, '#ff3a2e'], [11, '#fff4ee']]) {
              ctx.globalAlpha = d.beam; ctx.strokeStyle = col; ctx.lineWidth = w * (0.9 + 0.1 * Math.sin(k.t * 50));
              ctx.beginPath(); ctx.moveTo(d.bx, -2400); ctx.lineTo(d.bx, y1); ctx.stroke();
            }
            ctx.restore();
          }, (p) => { if (k.done) p.dead = true; }));
        }
        // ---- she drifts down to them ----
        if (k.t < 0.9) {
          o.x = U.damp(o.x, d.cx, 4, dt);
          victim(k, dt, m, KNEEL, 8);
          f.x = U.damp(f.x, d.cx - d.dir * 70, 5, dt); f.y = U.damp(f.y, 0, 6, dt); f.onGround = f.y > -2;
          f.facing = d.dir; o.facing = -d.dir;
          f.pup.set(K.float, 8);
          epicStart(k, m, U.lerp(0, 0.35, span(k, 0, 0.9)), '120,10,20', 0.2);
          if (at(k, 0.4)) say(f.x, -260, 'CITIZEN! YOU\'RE UNDER ARREST!', '#ffffff', 32);
          focus(m, d.cx, -140, 1.2, 4);
          return false;
        }
        // ---- by the head, face-first into the floor, and away across the whole stage ----
        if (k.t < 2.7) {
          f.y = 0; f.onGround = true;
          const u = span(k, 0.9, 2.5);
          f.x = U.lerp(d.cx - d.dir * 70, d.x1 - d.dir * 70, U.ease.inOut ? U.ease.inOut(u) : u);
          o.x = f.x + d.dir * 70; o.y = 0; o.onGround = true; o.facing = d.dir;
          d.tr = o.x;
          SL.copyPose(TMP, PO.launched); TMP[10] = d.dir * 1.9; o.pup.set(TMP, 30);
          f.pup.set(K.drag, 20);
          if (at(k, 0.9)) { SK.crater(m, o.x, false); Au().play('thunk', 1); }
          if (u > 0 && u < 1) {
            if (Math.random() < dt * 50) { FX.debris(o.x, 0, 2, '140,130,120'); FX.dust(o.x - d.dir * 30, 0, 2); }
            if (Math.floor(k.t * 8) !== Math.floor(k.pt * 8)) { Au().play('crumble', 0.8); m.cam.shake(6); }
          }
          if (at(k, 1.5)) say(f.x, -240, 'MAKE WAY!', '#ffffff', 36);
          focus(m, f.x, -120, 1.0, 5);
          return false;
        }
        // ---- up into the sky they go, and up she goes after them ----
        if (k.t < 3.6) {
          if (at(k, 2.7)) { o.vy = -3400; o.vx = 0; Au().play('heavy', 1); Au().play('whoosh', 1); SK.crater(m, o.x, false); }
          o.vy += 600 * dt; o.y += o.vy * dt; o.onGround = false;
          SL.copyPose(TMP, PO.launched); TMP[10] = k.t * 12; o.pup.set(TMP, 30);
          if (k.t < 2.95) f.pup.set(K.hero, 20);
          else {
            if (at(k, 2.95)) { SK.sonicRing(f.x, -40, 1, true); Au().play('sonic', 1); FX.dust(f.x, 0, 14); }
            f.y -= 2800 * dt; f.onGround = false; f.pup.set(K.flyUp, 24);
          }
          focus(m, d.x1, -220, 0.85, 3);
          return false;
        }
        // ---- a long, quiet moment. Then a red light, straight down out of the sky, and them in it ----
        if (k.t < 3.9) { o.y = -2600; f.y = -2600; focus(m, d.x1, -260, 0.8, 3); return false; }
        if (k.t < 4.6) {
          if (at(k, 3.9)) { Au().play('laser', 1); Au().play('charge', 0.8); }
          d.beam = Math.min(1, d.beam + dt * 8);
          const u = span(k, 3.95, 4.55);
          o.x = d.bx; o.y = U.lerp(-1500, 0, Math.pow(u, 1.6)); d.by = o.y;
          if (Math.random() < dt * 30) { FX.sparks(d.bx, -4, 3, SK.EYE_RGB); FX.decal(d.bx, 0, 30, 'scorch', 3); }
          SL.copyPose(TMP, PO.launched); TMP[10] = Math.PI; o.pup.set(TMP, 30);
          if (Math.floor(k.t * 10) !== Math.floor(k.pt * 10)) Au().play('laser', 0.7);
          for (let i = 0; i < 2; i++) FX.add({ type: 'fire', x: o.x + U.rand(-16, 16), y: o.y - U.rand(0, 60), vx: U.rand(-60, 60), vy: -400, life: 0.25, size: U.rand(14, 22), size1: 4 });
          m.cam.shake(4);
          focus(m, d.bx, -260, 0.8, 3);
          return false;
        }
        if (at(k, 4.6) || !d.hit) {
          d.hit = true; d.by = 0;
          o.y = 0; o.onGround = true;
          SK.crater(m, d.bx, true); SK.crater(m, d.bx, true);
          FX.fireBurst(d.bx, -20, 40, 520, 1.3);
          FX.decal(d.bx, 0, 200, 'scorch', 14);
          m.flash('255,255,255', 0.7); m.hitstop = 0.12; m.impact(d.bx, -40, 0.12);
          Au().play('boom', 1.2);
        }
        d.beam = Math.max(0, d.beam - dt * 3);
        o.y = 0; o.pup.set(PO.down, 20);
        // ---- she comes down slowly, cape and all, and lands on the rim ----
        if (k.t < 6.2) {
          const u = span(k, 4.9, 6.0);
          f.x = d.bx - d.dir * 120; f.y = U.lerp(-1100, 0, U.ease.out(u)); f.onGround = u >= 1; f.facing = d.dir;
          f.pup.set(u < 1 ? K.float : K.heroLand, 10);
          if (at(k, 6.0)) { FX.dust(f.x, 0, 12); m.cam.shake(10); Au().play('land', 1); }
          focus(m, U.lerp(d.bx, d.bx - d.dir * 60, u), -180, U.lerp(0.9, 1.15, u), 3);
          return false;
        }
        f.y = 0; f.onGround = true;
        if (k.t > 6.6) f.facing = -d.dir;
        f.pup.set(k.t < 6.6 ? K.heroLand : k.t < 7.0 ? K.idle : K.thumb, 10);
        if (at(k, 7.0)) { say(f.x, -260, 'TRUTH! JUSTICE! AND... UH... ME!', '#ffffff', 38); Au().play('chime', 1); }
        m.gradeT.dark = 0.35 * (1 - span(k, 7.4, 8.4));
        m.grade.tint && (m.gradeT.tintA = 0.2 * (1 - span(k, 7.4, 8.4)));
        focus(m, (f.x + d.bx) / 2, -150, 1.25, 2);
        return k.t >= 8.8;
      },
    },
  };
  // =====================================================================
  // NYX — he cuts their shadow off at the feet, and keeps it
  // =====================================================================
  /** the foe's own shadow, as a stickman of its own: black, with Nyx's pale line round it */
  function shadowOf(o) {
    const sp = new SL.Puppet(o.def, 1);
    sp.snap(PO.stand || PO.idle);
    return sp;
  }
  function drawShadowMan(ctx, sp, x, k, a, NK) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.translate(x, 0); ctx.scale(1, Math.max(0.04, k)); ctx.translate(-x, 0);
    const w = (sp.style && sp.style.width) || 6;
    SL.drawSil(ctx, sp.J, NK.PALE, w + 3.4, a, false);
    SL.drawSil(ctx, sp.J, NK.BLACK, w, a, false);
    ctx.restore();
  }
  function flatShadow(ctx, x, w, a, NK) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = NK.BLACK; ctx.strokeStyle = NK.PALE; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(x, 1, w, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** cuts hanging in a foe for a kill (the fight's own ones stop when the foe is down) */
  function killCuts(f, m) {
    const C = new SL.NyxKit.Cuts(f);
    m.addEnt(new Prop((ctx) => C.draw(ctx), (p, dt) => {
      for (const c of C.list) c.t += dt;
      for (let i = C.open.length - 1; i >= 0; i--) { C.open[i].t += dt; if (C.open[i].t > 0.4) C.open.splice(i, 1); }
      if (p.t > 12) p.dead = true;
    }));
    return C;
  }
  KILLS.nyx = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, NK = SL.NyxKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.sx = o.x; d.sk = 0; d.sa = 0; d.flat = 0; d.sp = shadowOf(o);
          m.addEnt(new Prop((ctx) => {
            if (d.flat > 0) flatShadow(ctx, d.sx, 46, d.flat, NK);
            if (d.sa > 0) drawShadowMan(ctx, d.sp, d.sx, d.sk, d.sa, NK);
          }, (p, dt2) => {
            d.sp.place(d.sx, 0, d.sf || 1, true); d.sp.update(dt2);
            if (k.done && k.after > 3) p.dead = true;
          }, 'back'));
        }
        victim(k, dt, m, KNEEL, 10);
        // ---- one draw, and he's behind them; the cut runs along the floor, through their shadow ----
        if (k.t < 0.5) { winner(k, dt, m, K.iaiA, 10); focus(m, (f.x + o.x) / 2, -100, 1.35, 4); return false; }
        if (at(k, 0.5)) {
          f.ghost && f.ghost(0.3);
          const x0 = f.x;
          f.x = U.clamp(o.x + sd * 160, 80, W - 80); f.y = 0; f.facing = -sd;
          FX.add({ type: 'line', x: x0, y: -3, rot: x0 < f.x ? 0 : Math.PI, len: Math.abs(f.x - x0), life: 0.5, size: 5, color: NK.PALE_RGB, add: false });
          FX.slash(o.x, -14, { r: 90, a0: -0.25, a1: 0.25, dir: sd, color: NK.PALE_RGB, w: 10, life: 0.35 });
          m.flash('255,255,255', 0.35);
          Au().play('slash', 1.2); Au().play('whoosh', 0.8);
          d.flat = 1; d.sx = o.x;
        }
        // ---- their shadow comes loose and slides across the floor to him ----
        const tx = U.clamp(f.x + sd * 80, 60, W - 60);
        if (k.t < 1.3) {
          winner(k, dt, m, K.iaiB, 8);
          if (k.t > 0.75) d.sx = U.lerp(o.x, tx, U.ease.inOut(span(k, 0.75, 1.25)));
          focus(m, (f.x + o.x) / 2, -90, 1.3, 3);
          return false;
        }
        // ---- and stands up beside him ----
        d.sx = tx; d.sf = -sd;
        if (k.t < 2.0) {
          const u = span(k, 1.3, 1.85);
          d.flat = 1 - u; d.sa = Math.min(1, u * 3); d.sk = U.ease.out(u);
          winner(k, dt, m, K.iaiB, 6);
          // without it, they go pale as frost
          o.kv.sil = '#e4eef6'; o.kv.silA = span(k, 1.3, 1.95);
          focus(m, (o.x + tx) / 2, -100, 1.25, 3);
          return false;
        }
        d.flat = 0; d.sa = 1; d.sk = 1;
        winner(k, dt, m, K.sheath, 5);
        if (at(k, 2.1)) Au().play('click', 1.2);
        if (at(k, 2.2)) {
          o.kv.hide = true;
          FX.iceBurst(o.x, o.y - 50, 26, 420, 1.1);
          NK.glints(o.x, o.y - 60, 10);
          m.flash('235,245,255', 0.4);
          m.cam.shake(10);
          Au().play('shatter', 1.1);
        }
        if (at(k, 2.5)) say(f.x, -230, 'You won\'t be needing it.', NK.PALE, 26);
        if (k.t > 2.5) d.sp.set(PO.stand, 6);
        focus(m, (f.x + tx) / 2, -110, 1.3, 3);
        return k.t >= 3.5;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, NK = SL.NyxKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k);
          epicStart(k, m, 0.3);
          d.cx = U.clamp(o.x, 320, W - 320); d.spot = 0; d.C = killCuts(f, m); d.two = 0;
          // a single spotlight on them, in the dark
          m.addEnt(new Prop((ctx) => {
            if (d.spot <= 0.01) return;
            const x = d.cx, w0 = 40 * d.spot, w1 = 150 * d.spot;
            ctx.save();
            const g = ctx.createLinearGradient(0, -900, 0, 0);
            g.addColorStop(0, 'rgba(230,240,255,0)'); g.addColorStop(1, 'rgba(230,240,255,' + 0.22 * d.spot + ')');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(x - w0, -900); ctx.lineTo(x + w0, -900); ctx.lineTo(x + w1, 0); ctx.lineTo(x - w1, 0); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(230,240,255,' + 0.25 * d.spot + ')';
            ctx.beginPath(); ctx.ellipse(x, 0, w1, 12, 0, 0, TAU); ctx.fill();
            ctx.restore();
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'back'));
          // and, at the very end, a second shadow under him
          m.addEnt(new Prop((ctx) => { if (d.two > 0.01) flatShadow(ctx, f.x + d.tw, 40, d.two * 0.9, NK); }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'back'));
        }
        o.x = U.damp(o.x, d.cx, 6, dt);
        // ---- they're on their knees. Click: the lights go out ----
        if (k.t < 0.7) {
          victim(k, dt, m, KNEEL, 10); winner(k, dt, m, k.t < 0.4 ? K.iaiB : K.sheath, 8);
          if (at(k, 0.6)) { Au().play('click', 1.3); Au().play('bass', 0.6); m.grade.dark = m.gradeT.dark = 0.97; d.spot = 1; }
          focus(m, (f.x + o.x) / 2, -110, 1.2, 4);
          return false;
        }
        if (!d.lit) m.gradeT.dark = 0.97;
        // ---- in the dark: a pale outline, here, there, behind, above; another cut every time ----
        const N = 14, T0 = 0.9, STEP = 0.15;
        if (k.t < T0 + N * STEP + 0.05) {
          o.y = 0; SL.copyPose(TMP, KNEEL); TMP[1] += Math.sin(k.t * 9) * 0.15; o.pup.set(TMP, 10);
          const i = Math.floor((k.t - T0) / STEP);
          if (i >= 0 && i < N) {
            const ang = i * 2.39996 + 0.7, side = Math.cos(ang) >= 0 ? 1 : -1;
            f.x = d.cx + side * (80 + Math.abs(Math.cos(ang)) * 80);
            f.y = Math.min(0, -Math.abs(Math.sin(ang)) * 150 + 30); f.onGround = f.y >= 0;
            f.facing = -side;
            f.pup.set([K.s1b, K.s2b, K.flurryA, K.flurryB, K.airB][i % 5], 60);
            if (at(k, T0 + i * STEP + 0.02)) {
              d.C.add(1);
              const c = o.center();
              FX.slash(c.x, c.y + U.rand(-30, 30), { r: 90, a0: U.rand(-3, 3), a1: U.rand(-3, 3), dir: -side, color: NK.PALE_RGB, w: 9, life: 0.2 });
              f.ghost && f.ghost(0.05);
            }
          }
          focus(m, d.cx, -100, 1.15, 6);
          return false;
        }
        // ---- stillness. He's behind them, back turned, putting it away ----
        const T1 = T0 + N * STEP + 0.05;
        if (k.t < T1 + 0.9) {
          f.x = d.cx + sd * 150; f.y = 0; f.onGround = true; f.facing = sd;
          f.pup.set(k.t < T1 + 0.35 ? K.iaiB : K.sheath, 4);
          d.spot = 1 - 0.5 * span(k, T1, T1 + 0.9);
          focus(m, d.cx + sd * 75, -110, 1.35, 2);
          return false;
        }
        // ---- click. The lights come on, and every cut opens ----
        if (at(k, T1 + 0.9) || (k.t >= T1 + 0.9 && !d.lit)) {
          d.lit = true;
          Au().play('click', 1.5);
          m.grade.dark = 0.2; m.gradeT.dark = 0.3; d.spot = 0;
          m.flash('255,255,255', 0.8);
          d.C.burst();
          o.kv.sil = NK.BLACK; o.kv.silA = 1;
          m.hitstop = 0.15; m.cam.shake(16);
          Au().play('shatter', 0.8); Au().play('slice', 1);
        }
        f.pup.set(K.back, 6);
        if (at(k, T1 + 1.4)) {
          o.kv.hide = true;
          NK.blackBits(o.x, o.y - 50, 40, 600); NK.glints(o.x, o.y - 60, 14);
          FX.iceBurst(o.x, o.y - 50, 20, 500, 1.2);
          m.impact(o.x, o.y - 60, 0.1);
          m.cam.shake(24);
          Au().play('shatter', 1.5);
        }
        // ---- the lights stay on. He's standing on two shadows ----
        if (k.t > T1 + 1.9) { d.two = Math.min(1, d.two + dt * 1.5); d.tw = sd * U.lerp(10, 46, d.two); }
        if (at(k, T1 + 2.6)) say(f.x, -230, 'Goodnight.', NK.PALE, 30);
        focus(m, d.cx + sd * 100, -110, k.t < T1 + 1.9 ? 1.3 : 1.45, 2);
        return k.t >= T1 + 3.6;
      },
    },
  };

  // =====================================================================
  // RUMBLE — the thunder is always late
  // =====================================================================
  KILLS.rumble = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, RK = SL.RumbleKit, K = f.def.K, d = k.d, sd = k.sd;
        if (at(k, 0.01)) faceVictim(k);
        // ---- they sink to their knees; he walks up and taps them on the head ----
        if (k.t < 0.8) {
          victim(k, dt, m, KNEEL, 10);
          const tx = o.x - sd * 70;
          if (Math.abs(f.x - tx) > 6) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 420 * dt); SL.walkPose(TMP, k.t * 8); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, K.strikeR, 12);
          if (at(k, 0.7)) { Au().play('rim', 0.5); FX.add({ type: 'star', x: o.pup.J.head.x, y: o.pup.J.head.y - 14, size: 14, life: 0.25, color: '255,255,255', rot: 0, add: false }); }
          focus(m, (f.x + o.x) / 2, -110, 1.35, 4);
          return false;
        }
        // ---- nothing happens. He counts on his fingers. They look round ----
        if (k.t < 2.0) {
          o.y = 0; SL.copyPose(TMP, KNEEL); TMP[1] += Math.sin(k.t * 4) * 0.3; o.pup.set(TMP, 8);
          winner(k, dt, m, k.t < 1.0 ? K.idle : K.count, 10);
          if (at(k, 1.05)) say(f.x - sd * 70, -200, 'ONE...', '#ffffff', 28);
          if (at(k, 1.45)) say(f.x, -250, 'TWO...', '#ffffff', 30);
          if (at(k, 1.85)) say(f.x + sd * 70, -300, 'THREE.', '#ffffff', 34);
          focus(m, (f.x + o.x) / 2, -110, 1.4, 3);
          return false;
        }
        // ---- and the thunder arrives: flat into the floor ----
        if (at(k, 2.0)) {
          for (let i = 0; i < 4; i++) FX.ring(o.x, o.y - 60, { r0: 10, r1: 160 + i * 90, life: 0.3 + i * 0.06, color: i % 2 ? RK.STORM_RGB : '255,255,255', w: 9 - i * 2 });
          RK.floorRing(o.x, true);
          FX.decal(o.x, 0, 130, 'crack', 12);
          m.flash('255,255,255', 0.6);
          m.impact(o.x, o.y - 40, 0.1);
          m.cam.shake(26);
          Au().play('thunder', 1.2); Au().play('boom', 1); Au().play('bass', 0.8);
          say(o.x, -200, 'BOOM!', '#ffffff', 52);
        }
        o.y = 0; o.pup.set(PO.down, 30);
        o.kv.cx = o.x; o.kv.cy = 0; o.kv.sy = U.lerp(o.kv.sy === undefined ? 1 : o.kv.sy, 0.35, 0.4); o.kv.sx = 1.15;
        o.kv.sil = '#3a3d46'; o.kv.silA = Math.min(1, (o.kv.silA || 0) + dt * 6);
        if (Math.random() < dt * 14) FX.add({ type: 'smoke', x: o.x + U.rand(-50, 50), y: -6, vx: U.rand(-10, 10), vy: -U.rand(40, 90), drag: 0.6, life: 1.4, size: 6, size1: 22, color: '80,80,90', add: false, alpha: 0.5 });
        winner(k, dt, m, k.t < 2.5 ? K.count : K.listen, 8);
        if (at(k, 2.6)) say(f.x, -230, 'DID YOU HEAR THAT?', '#ffffff', 30);
        focus(m, (f.x + o.x) / 2, -100, 1.3, 3);
        return k.t >= 3.6;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, RK = SL.RumbleKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) { faceVictim(k); epicStart(k, m, 0.55, '120,140,180', 0.3); d.cx = U.clamp(o.x, 320, W - 320); d.y = 0; }
        o.x = U.damp(o.x, d.cx, 6, dt);
        // ---- he beats the floor, and it throws them up, higher every beat ----
        const BEATS = [0.5, 0.95, 1.4, 1.85];
        if (k.t < 2.3) {
          f.x = U.damp(f.x, d.cx - sd * 140, 6, dt); f.y = 0; f.facing = sd;
          let i = -1; for (let j = 0; j < BEATS.length; j++) if (k.t >= BEATS[j]) i = j;
          if (i < 0) { victim(k, dt, m, KNEEL, 10); winner(k, dt, m, K.raise, 12); focus(m, (f.x + o.x) / 2, -120, 1.2, 4); return false; }
          const u = U.clamp((k.t - BEATS[i]) / 0.45, 0, 1), h = 90 + i * 70;
          f.pup.set(u < 0.25 ? K.beat : K.raise, 30);
          o.y = -h * 4 * u * (1 - u); o.onGround = o.y >= 0;
          SL.copyPose(TMP, PO.launched); TMP[10] = Math.sin(k.t * 7) * 0.8; o.pup.set(TMP, 20);
          for (let j = 0; j < BEATS.length; j++) if (at(k, BEATS[j])) {
            RK.floorRing(f.x + sd * 40, true); RK.floorRing(o.x, j > 1);
            FX.arc(o.x + U.rand(-200, 200), -900, o.x + U.rand(-120, 120), -30, { life: 0.2, w: 6, color: '255,238,150', branch: 2 });
            m.flash('255,238,150', 0.15); m.cam.shake(6 + j * 2);
            Au().play('drum', 1, -j * 2); Au().play('thunder', 0.25);
          }
          focus(m, (f.x + o.x) / 2, -170, 1.0, 4);
          return false;
        }
        // ---- the last one sends them clean out of sight ----
        if (k.t < 3.6) {
          if (at(k, 2.3)) { RK.floorRing(f.x + sd * 40, true); Au().play('drum', 1.2, -7); Au().play('boom', 0.8); m.cam.shake(14); }
          o.y = Math.max(-1600, -(k.t - 2.3) * 2200); o.onGround = false;
          SL.copyPose(TMP, PO.launched); TMP[10] = k.t * 8; o.pup.set(TMP, 20);
          f.pup.set(k.t < 2.6 ? K.raise : k.t < 2.9 ? K.listen : K.count, 10);
          if (at(k, 2.95)) say(f.x - sd * 70, -220, 'ONE...', '#ffffff', 28);
          if (at(k, 3.25)) say(f.x, -270, 'TWO...', '#ffffff', 30);
          focus(m, f.x + sd * 60, -180, 1.15, 3);
          return false;
        }
        // ---- THREE: the flash. They come down out of the sky in it ----
        if (at(k, 3.6)) {
          say(f.x + sd * 70, -320, 'THREE...', '#ffffff', 32);
          FX.arc(d.cx, -1300, d.cx, -20, { life: 0.45, w: 16, color: '255,238,150', branch: 5 });
          FX.arc(d.cx, -1300, d.cx, -20, { life: 0.4, w: 7, color: '255,255,255', branch: 3 });
          m.flash('255,255,255', 0.9);
          Au().play('zap', 1); Au().play('crackle', 1);
          o.kv.sil = '#25262c'; o.kv.silA = 1;
        }
        if (k.t < 3.85) {
          const u = span(k, 3.6, 3.85);
          o.x = d.cx; o.y = U.lerp(-1400, 0, u * u); o.onGround = false;
          SL.copyPose(TMP, PO.launched); TMP[10] = Math.PI; o.pup.set(TMP, 30);
          focus(m, d.cx - sd * 40, -160, 1.0, 5);
          return false;
        }
        if (at(k, 3.85)) { FX.decal(d.cx, 0, 150, 'crack', 14); FX.dust(d.cx, 0, 16); m.cam.shake(12); Au().play('heavy', 1); }
        o.x = d.cx; o.y = 0; o.onGround = true; o.pup.set(PO.down, 30);
        if (Math.random() < dt * 16) FX.add({ type: 'smoke', x: o.x + U.rand(-50, 50), y: -6, vx: 0, vy: -U.rand(40, 90), drag: 0.6, life: 1.4, size: 6, size1: 22, color: '70,70,80', add: false, alpha: 0.5 });
        // ---- ...silence. A long silence ----
        if (k.t < 5.4) {
          f.pup.set(k.t < 4.3 ? K.count : K.listen, 8);
          if (at(k, 4.5)) say(f.x, -240, '...', '#ffffff', 40);
          focus(m, (f.x + d.cx) / 2, -120, 1.3, 2);
          return false;
        }
        // ---- then the thunder catches up ----
        if (at(k, 5.4)) {
          for (let i = 0; i < 6; i++) FX.ring(d.cx, -60, { r0: 20, r1: 260 + i * 160, life: 0.4 + i * 0.08, color: i % 2 ? RK.STORM_RGB : '255,255,255', w: 14 - i * 2 });
          RK.floorRing(d.cx, true);
          FX.decal(d.cx, 0, 260, 'crack', 14);
          m.flash('255,255,255', 1);
          m.impact(d.cx, -60, 0.18);
          m.cam.shake(40);
          Au().play('thunder', 1.5); Au().play('bass', 1.2); Au().play('boom', 1.2); Au().play('rumble', 1);
          say(d.cx, -300, 'BOOM.', '#ffffff', 80);
          o.kv.hide = true;
          FX.debris(d.cx, 0, 24, '60,60,70');
          for (let i = 0; i < 30; i++) FX.add({ type: 'smoke', x: d.cx + U.rand(-80, 80), y: -U.rand(0, 120), vx: U.rand(-300, 300), vy: -U.rand(60, 260), drag: 1.2, life: U.rand(1, 2), size: 14, size1: 50, color: '60,60,70', add: false, alpha: 0.6, layer: 1 });
        }
        f.pup.set(k.t < 6.0 ? K.listen : K.victory, 8);
        if (at(k, 6.1)) say(f.x, -250, 'THERE IT IS.', '#ffffff', 34);
        m.gradeT.dark = 0.55 * (1 - span(k, 6.3, 7.1)); m.gradeT.tintA = 0.3 * (1 - span(k, 6.3, 7.1));
        focus(m, (f.x + d.cx) / 2, -140, 1.15, 2);
        return k.t >= 7.4;
      },
    },
  };

  // =====================================================================
  // FERN — the foe turns into a shrub; the finale is a whole garden and one tree
  // =====================================================================
  function fernVines(ctx, x, h, t, FK) {
    if (h <= 2) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const ph of [0, Math.PI]) {
      for (const [col, w] of [[INK, 7], [FK.LEAF_D, 4]]) {
        ctx.strokeStyle = col; ctx.lineWidth = w;
        ctx.beginPath();
        for (let y = 0; y <= h; y += 6) { const xx = x + Math.sin(y * 0.07 + ph + t * 0.5) * (22 + y * 0.05); y ? ctx.lineTo(xx, -y) : ctx.moveTo(xx, -y); }
        ctx.stroke();
      }
      for (let y = 18; y < h; y += 26) {
        const xx = x + Math.sin(y * 0.07 + ph + t * 0.5) * (22 + y * 0.05);
        FK.leaf(ctx, xx, -y, (ph ? Math.PI : 0) + Math.sin(y) * 0.5, 12, 5, FK.LEAF);
      }
    }
    ctx.restore();
  }
  function fernBush(ctx, x, s, t, FK) {
    if (s <= 0) return;
    ctx.save(); ctx.lineJoin = 'round';
    const r = U.rng(11);
    for (let i = 0; i < 9; i++) {
      const cx = x + (r() - 0.5) * 90 * s, cy = -22 - r() * 70 * s, R = (24 + r() * 14) * s;
      ctx.fillStyle = i % 2 ? FK.LEAF : '#6fbf45'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, Math.min(cy, -R * 0.6), R, 0, TAU); ctx.fill(); ctx.stroke();
    }
    // one flower on top
    const fx = x + 6, fy = -110 * s - 8, R = 12 * s;
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + t * 0.4;
      ctx.fillStyle = FK.PINK; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * R, fy + Math.sin(a) * R, 10 * s, 7 * s, a, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ffd94a'; ctx.beginPath(); ctx.arc(fx, fy, 7 * s, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function canMouth(f) { const h = f.pup.J.hF; return { x: h.x + f.facing * 26, y: h.y + 4 }; }

  KILLS.fern = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, FK = SL.FernKit, K = f.def.K, d = k.d, sd = k.sd;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.vx = o.x; d.vh = 0; d.bush = 0; d.seed = false;
          m.addEnt(new Prop((ctx, p, mm) => {
            if (d.seed && d.vh <= 2 && !d.bush) { ctx.fillStyle = '#b48a55'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(d.vx + sd * 22, -4, 4, 3, 0.3, 0, TAU); ctx.fill(); ctx.stroke(); }
            if (!d.bush) fernVines(ctx, d.vx, d.vh, mm.t, FK);
            fernBush(ctx, d.vx, d.bush, mm.t, FK);
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        victim(k, dt, m, KNEEL, 10);
        // ---- she trots up and pokes a seed into the floor next to them ----
        if (k.t < 0.8) {
          const tx = o.x - sd * 80;
          if (Math.abs(f.x - tx) > 6 && k.t < 0.55) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 420 * dt); SL.walkPose(TMP, k.t * 9); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, k.t < 0.65 ? K.toss0 : K.toss1, 14);
          if (at(k, 0.65)) { d.seed = true; Au().play('pop', 0.6); }
          focus(m, (f.x + o.x) / 2, -100, 1.4, 4);
          return false;
        }
        // ---- and waters it ----
        if (k.t < 1.5) {
          winner(k, dt, m, K.pour, 12);
          if (Math.random() < dt * 30) { const c = canMouth(f); FK.drops(c.x, c.y, 1, sd); }
          if (at(k, 0.9)) Au().play('splat', 0.4);
          focus(m, (f.x + o.x) / 2, -100, 1.4, 3);
          return false;
        }
        // ---- it comes up round them, all the way up ----
        if (k.t < 2.4) {
          if (at(k, 1.5)) { Au().play('crumble', 0.6); FX.dust(o.x, 0, 8); }
          const u = span(k, 1.5, 2.3);
          d.vh = 150 * U.ease.out(u);
          o.kv.sil = FK.LEAF_D; o.kv.silA = u * 0.85;
          if (Math.random() < dt * 20) FK.leaves(o.x + U.rand(-30, 30), -d.vh, 1, 60, false);
          if (Math.random() < dt * 6) Au().play('pluck', 0.3, U.rand(-2, 4));
          // she steps back to watch it go
          f.x = U.damp(f.x, o.x - sd * 160, 3, dt);
          winner(k, dt, m, K.victory, 8);
          focus(m, (f.x + o.x) / 2, -110, 1.35, 3);
          return false;
        }
        // ---- pop: there is a bush where they were, and it has a flower on ----
        if (at(k, 2.4)) {
          o.kv.hide = true;
          FK.leaves(o.x, -70, 26, 260, true);
          Au().play('pop', 1); Au().play('chime', 0.8);
          m.cam.shake(5);
        }
        d.bush = Math.min(1, d.bush + dt * 7);
        f.x = U.damp(f.x, o.x - sd * 160, 3, dt);
        winner(k, dt, m, k.t < 2.9 ? K.raise : K.victory, 8);
        if (at(k, 2.75)) say(f.x, -230, 'Oh! You\'re a bush now!', '#ffffff', 26);
        if (at(k, 3.35)) say(f.x, -270, '...a pretty one.', '#ffffff', 22);
        focus(m, (f.x + o.x) / 2, -100, 1.3, 3);
        return k.t >= 4.0;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, FK = SL.FernKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.3, '120,200,80', 0.15);
          d.cx = U.clamp(o.x, 340, W - 340); d.H = 0; d.bloom = 0;
          // a garden all along the floor, coming up in a wave from her can
          d.plants = [];
          for (let x = 40; x < W - 40; x += U.rand(48, 80)) if (Math.abs(x - d.cx) > 60) d.plants.push({ x, stage: 0, pop: 0, t: 0, due: 0 });
          m.addEnt(new Prop((ctx, p, mm) => {
            for (const q of d.plants) if (q.due > 0) FK.drawPlant(ctx, q, mm.t);
          }, (p, dt2) => {
            for (const q of d.plants) { q.pop += dt2; if (q.due > 0 && q.stage < 3 && k.t > q.due + q.stage * 0.35) { q.stage++; q.pop = 0; } }
            if (k.done && k.after > 3) p.dead = true;
          }, 'back'));
          m.addEnt(new Prop((ctx, p, mm) => {
            FK.drawTree(ctx, d.cx, d.H, d.bloom, mm.t);
            if (d.H > 60 && !o.kv.hide) o.draw(ctx);
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        // ---- the foe kneels in the middle; she kneels, and tips the can ----
        if (k.t < 1.6) {
          o.x = U.damp(o.x, d.cx, 6, dt);
          victim(k, dt, m, KNEEL, 10);
          f.x = U.damp(f.x, d.cx - sd * 150, 6, dt); f.y = 0; f.facing = sd;
          winner(k, dt, m, k.t < 0.6 ? K.kneel : K.pour, 12);
          if (at(k, 0.25)) say(f.x, -200, 'Stay right there!', '#ffffff', 24);
          if (k.t > 0.6 && Math.random() < dt * 34) { const c = canMouth(f); FK.drops(c.x, c.y, 1, sd); }
          if (at(k, 0.7)) {
            Au().play('splat', 0.5);
            for (const q of d.plants) q.due = 0.8 + Math.abs(q.x - f.x) / 1400;
          }
          for (const q of d.plants) if (at(k, q.due)) Au().play('pluck', 0.12, U.rand(-3, 5));
          focus(m, (f.x + o.x) / 2, -110, 1.15, 3);
          return false;
        }
        // ---- a tree comes up under them and carries them into its branches ----
        if (k.t < 3.0) {
          if (at(k, 1.6)) { Au().play('quake', 0.7); Au().play('crumble', 0.8); m.cam.shake(10); FX.debris(d.cx, 0, 14, '122,90,60'); }
          d.H = 430 * U.ease.out(span(k, 1.6, 2.7));
          o.x = d.cx; o.y = -d.H + 20; o.onGround = false;
          SL.copyPose(TMP, PO.hurt); TMP[0] += Math.sin(k.t * 6) * 0.2; o.pup.set(TMP, 10);
          if (Math.random() < dt * 24) FK.leaves(d.cx + U.rand(-120, 120), -d.H + U.rand(-40, 60), 1, 120, false);
          winner(k, dt, m, K.raise, 8);
          focus(m, d.cx - sd * 40, -d.H * 0.55 - 40, 0.95, 3);
          return false;
        }
        // ---- the whole tree flowers ----
        o.x = d.cx; o.y = -d.H + 20; o.onGround = false;
        if (k.t < 4.3) {
          d.bloom = span(k, 3.0, 3.9);
          if (Math.random() < dt * 20) FK.leaves(d.cx + U.rand(-150, 150), -d.H + U.rand(-70, 70), 1, 60, true);
          if (at(k, 3.0)) Au().play('chime', 0.7);
          if (at(k, 3.5)) say(f.x, -220, 'Ooooh...', '#ffffff', 26);
          SL.copyPose(TMP, PO.hurt); TMP[0] += Math.sin(k.t * 6) * 0.2; o.pup.set(TMP, 10);
          f.x = U.damp(f.x, d.cx - sd * 46, 4, dt);
          winner(k, dt, m, k.t < 3.9 ? K.victory : K.swing0, 10);
          focus(m, d.cx, -d.H + 80, 0.95, 2);
          return false;
        }
        // ---- she taps the trunk. Every flower goes off at once ----
        if (at(k, 4.3)) {
          for (let i = 0; i < 4; i++) FX.ring(d.cx, -d.H, { r0: 20, r1: 220 + i * 120, life: 0.35 + i * 0.08, color: i % 2 ? FK.PINK_RGB : '255,255,255', w: 10 - i * 2 });
          for (let i = 0; i < 90; i++) FX.add({ type: 'petal', x: d.cx + U.rand(-160, 160), y: -d.H + U.rand(-80, 80), vx: U.rand(-700, 700), vy: U.rand(-700, 200), ay: 260, drag: 1.6, life: U.rand(1.4, 2.6), size: U.rand(4, 8), rot: Math.random() * 6, vr: U.rand(-10, 10), color: Math.random() < 0.75 ? FK.PINK_RGB : FK.GREEN_RGB, add: false, alpha: 1 });
          m.flash('255,220,235', 0.7); m.impact(d.cx, -d.H, 0.12); m.cam.shake(18);
          Au().play('pop', 1); Au().play('chime', 1); Au().play('boom', 0.6); Au().play('applause', 0.5);
          say(d.cx, -d.H - 140, 'FULL BLOOM!', '#ffffff', 54);
          o.kv.hide = true;
          for (const q of d.plants) { q.stage = 3; FK.leaves(q.x, -60, 3, 160, true); }
        }
        if (Math.random() < dt * 40) FX.add({ type: 'petal', x: m.cam.x + U.rand(-900, 900), y: -900, vx: U.rand(-60, 60), vy: U.rand(60, 160), ay: 30, drag: 0.2, life: 4, size: U.rand(4, 7), rot: Math.random() * 6, vr: U.rand(-4, 4), color: FK.PINK_RGB, add: false, alpha: 1 });
        winner(k, dt, m, k.t < 4.6 ? K.swing1 : K.victory, 8);
        if (at(k, 5.3)) say(f.x, -240, 'Happy spring!', '#ffffff', 34);
        m.gradeT.dark = 0.3 * (1 - span(k, 5.6, 6.6)); m.gradeT.tintA = 0.15 * (1 - span(k, 5.6, 6.6));
        focus(m, (f.x + d.cx) / 2, -220, 0.9, 2);
        return k.t >= 7.2;
      },
    },
  };

  // =====================================================================
  // VESPER — the colony takes them; the finale is lights out and everybody singing
  // =====================================================================
  KILLS.vesper = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, VK = SL.VesperKit, K = f.def.K, d = k.d, sd = k.sd;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.bats = []; d.lift = 0;
          m.addEnt(new Prop((ctx) => { for (const b of d.bats) VK.miniBat(ctx, b.x, b.y, 1.2, b.ph, b.a); },
            (p, dt2) => {
              for (const b of d.bats) {
                b.ph += dt2 * 26;
                if (b.mode === 'in') { b.ang += dt2 * b.w; const tx = o.x + Math.cos(b.ang) * b.r, ty = o.y - 60 - d.lift + Math.sin(b.ang) * b.r * 0.7; b.x = U.damp(b.x, tx, 6, dt2); b.y = U.damp(b.y, ty, 6, dt2); }
                else { b.x += b.vx * dt2; b.y += b.vy * dt2; b.vy -= 300 * dt2; }
              }
              if (k.done && k.after > 3) p.dead = true;
            }, 'front'));
        }
        victim(k, dt, m, KNEEL, 10);
        // ---- he walks up and listens to them ----
        if (k.t < 1.3) {
          const tx = o.x - sd * 90;
          if (Math.abs(f.x - tx) > 6 && k.t < 0.5) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 420 * dt); SL.walkPose(TMP, k.t * 8); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, K.listen, 10);
          const oc = o.center();
          if (at(k, 0.6)) { VK.ping(oc.x, oc.y, false); say(oc.x, oc.y - 80, 'thump', '#d9c9ff', 18); Au().play('drum', 0.3, -6); }
          if (at(k, 1.0)) { VK.ping(oc.x, oc.y, false); say(oc.x + 20, oc.y - 100, 'thump', '#d9c9ff', 18); Au().play('drum', 0.3, -6); }
          focus(m, (f.x + o.x) / 2, -100, 1.4, 4);
          return false;
        }
        // ---- wings open, and the colony comes ----
        if (at(k, 1.3)) {
          Au().play('screech', 0.5); Au().play('flap', 1);
          for (let i = 0; i < 46; i++) {
            const s = i % 2 ? 1 : -1;
            d.bats.push({ x: o.x + s * U.rand(700, 1000), y: U.rand(-500, -100), ph: Math.random() * 6, a: 1, ang: Math.random() * TAU, r: U.rand(20, 70), w: U.rand(5, 9) * s, mode: 'in' });
          }
        }
        if (k.t < 2.6) {
          winner(k, dt, m, K.spread, 10);
          o.kv.sil = VK.WING; o.kv.silA = span(k, 1.6, 2.4) * 0.9;
          if (Math.random() < dt * 8) Au().play('flap', 0.3, U.rand(-2, 3));
          focus(m, (f.x + o.x) / 2, -110, 1.3, 3);
          return false;
        }
        // ---- he screams, and they go: all of them, up and away, and the foe with them ----
        if (at(k, 2.6)) {
          for (let i = 0; i < 5; i++) FX.ring(f.x + sd * 30, -130, { r0: 10, r1: 140 + i * 90, life: 0.3 + i * 0.07, color: i % 2 ? VK.SONAR_RGB : '255,255,255', w: 7 - i });
          Au().play('sonic', 1); Au().play('screech', 1);
          say(f.x, -240, 'EEEEEEEE!', '#ffffff', 36);
          m.cam.shake(10);
          for (const b of d.bats) { b.mode = 'out'; b.vx = U.rand(-160, 160); b.vy = -U.rand(300, 700); }
        }
        winner(k, dt, m, k.t < 3.0 ? K.scream : K.listen, 10);
        if (k.t < 3.4) {
          const u = span(k, 2.6, 3.4);
          d.lift = u * u * 900;
          o.y = -d.lift; o.onGround = false;
          SL.copyPose(TMP, PO.launched); TMP[10] = Math.sin(k.t * 9) * 0.5; o.pup.set(TMP, 20);
          o.kv.sil = VK.WING; o.kv.silA = 0.9;
        } else o.kv.hide = true;
        if (at(k, 3.5)) say(f.x, -220, '...gone quiet.', '#ffffff', 24);
        focus(m, (f.x + o.x) / 2, -120, 1.25, 3);
        return k.t >= 4.2;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, VK = SL.VesperKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.6, '70,55,110', 0.3);
          d.cx = U.clamp(o.x, 340, W - 340); d.bats = []; d.eyes = []; d.lift = 0; d.sonar = 0; d.lit = false;
          for (let i = 0; i < 70; i++) d.eyes.push({ x: d.cx + U.rand(-900, 900), y: U.rand(-700, -60), on: U.rand(0.9, 2.3), b: Math.random() * 6 });
          // the eyes in the dark, and later the swarm
          m.addEnt(new Prop((ctx, p, mm) => {
            for (const e of d.eyes) {
              if (k.t < e.on || d.lit) continue;
              const bl = Math.sin(mm.t * 2 + e.b) > 0.96 ? 0.2 : 1;
              ctx.fillStyle = 'rgba(255,190,220,' + (0.9 * bl) + ')';
              ctx.beginPath(); ctx.arc(e.x - 3, e.y, 1.8, 0, TAU); ctx.arc(e.x + 3, e.y, 1.8, 0, TAU); ctx.fill();
            }
            if (d.hang) VK.ledge(ctx, f.x, VK.CEIL);
            // the sonar sweep: the foe shows up pale in it
            if (d.sonar > 0 && !o.kv.hide) { ctx.save(); ctx.globalAlpha = d.sonar; o.pup.draw(ctx, { sil: '#d9c9ff', alpha: 1 }); ctx.restore(); }
            // bats, big enough to read in the dark, each with a pair of eyes
            for (const b of d.bats) {
              VK.miniBat(ctx, b.x, b.y, 2, b.ph, 1);
              if (!d.lit) { ctx.fillStyle = 'rgba(255,190,220,0.9)'; ctx.fillRect(b.x - 3, b.y - 2, 2, 2); ctx.fillRect(b.x + 1, b.y - 2, 2, 2); }
            }
          }, (p, dt2) => {
            d.sonar = Math.max(0, d.sonar - dt2 * 1.6);
            for (const b of d.bats) {
              b.ph += dt2 * 26;
              if (b.mode === 'in') { b.ang += dt2 * b.w; const r = b.r * (1 - 0.6 * span(k, 3.6, 4.6)); const tx = o.x + Math.cos(b.ang) * r, ty = o.y - 60 + Math.sin(b.ang) * r * 0.75; b.x = U.damp(b.x, tx, 4, dt2); b.y = U.damp(b.y, ty, 4, dt2); }
              else { b.x += b.vx * dt2; b.y += b.vy * dt2; b.vy -= 500 * dt2; }
            }
            if (k.done && k.after > 3) p.dead = true;
          }, 'front'));
        }
        if (!d.lit) m.gradeT.dark = Math.max(m.gradeT.dark, 0.6 + 0.32 * span(k, 0.6, 1.4));
        // ---- he goes up into the roof and hangs there; the lights go ----
        if (k.t < 2.4) {
          o.x = U.damp(o.x, d.cx, 6, dt);
          victim(k, dt, m, KNEEL, 10);
          const u = span(k, 0.1, 0.8);
          f.x = U.damp(f.x, d.cx - sd * 20, 3, dt); f.y = U.lerp(0, VK.HANG_Y, U.ease.out(u)); f.onGround = false;
          d.hang = u >= 1;
          f.pup.set(u < 1 ? (Math.sin(k.t * 22) > 0 ? K.flapUp : K.flapDown) : K.hang, 18);
          if (u < 1 && Math.random() < dt * 8) Au().play('flap', 0.5);
          // three pings: each one finds them in the dark
          for (const tp of [1.0, 1.5, 2.0]) if (at(k, tp)) {
            VK.ping(f.x, f.y + 40, true);
            FX.ring(f.x, f.y + 40, { r0: 20, r1: 1100, life: 0.7, color: VK.SONAR_RGB, w: 3 });
            d.sonar = 1; Au().play('tinkle', 0.6, tp * 2);
          }
          if (at(k, 1.2)) say(f.x, f.y - 60, 'there you are.', '#d9c9ff', 22);
          focus(m, d.cx, -200, 0.95, 3);
          return false;
        }
        // ---- "everyone, sing": the eyes all come at once ----
        if (at(k, 2.4)) {
          say(f.x, f.y - 70, 'Everyone. Sing.', '#ffffff', 30);
          Au().play('screech', 0.8); Au().play('flap', 1); Au().play('rumble', 0.5);
          for (const e of d.eyes) d.bats.push({ x: e.x, y: e.y, ph: Math.random() * 6, ang: Math.random() * TAU, r: U.rand(40, 140), w: U.rand(4, 8) * (Math.random() < 0.5 ? -1 : 1), mode: 'in' });
          d.eyes.length = 0;
        }
        if (k.t < 4.6) {
          f.pup.set(K.hang, 10);
          d.sonar = Math.max(d.sonar, 0.6);
          const u = span(k, 2.8, 4.4);
          o.x = d.cx; o.y = -280 * U.ease.inOut(u); o.onGround = o.y >= -1;
          SL.copyPose(TMP, PO.launched); TMP[10] = Math.sin(k.t * 5) * 0.6; o.pup.set(TMP, 10);
          o.kv.sil = VK.WING; o.kv.silA = span(k, 2.6, 3.6) * 0.95;
          if (Math.random() < dt * 14) Au().play('flap', 0.25, U.rand(-3, 3));
          if (Math.random() < dt * 4) Au().play('screech', 0.15, U.rand(-2, 6));
          focus(m, d.cx, -240, 0.95, 2);
          return false;
        }
        // ---- he screams once; the colony goes up through the roof, and takes them along ----
        if (at(k, 4.6)) {
          for (let i = 0; i < 6; i++) FX.ring(f.x, f.y + 40, { r0: 20, r1: 260 + i * 160, life: 0.4 + i * 0.08, color: i % 2 ? VK.SONAR_RGB : '255,255,255', w: 12 - i * 2 });
          m.flash('217,201,255', 0.6); m.cam.shake(24);
          Au().play('sonic', 1.2); Au().play('screech', 1.2); Au().play('boom', 0.6);
          say(d.cx, -90, 'EEEEEEEEEEEE!', '#ffffff', 48);
          for (const b of d.bats) { b.mode = 'out'; b.vx = U.rand(-120, 120); b.vy = -U.rand(400, 900); }
          o.kv.hide = true;
          FX.debris(d.cx, -280, 10, '47,40,64');
        }
        // ---- the lights come back; he drops down onto the floor ----
        if (k.t > 5.2 && !d.lit) { d.lit = true; d.hang = false; Au().play('click', 0.8); }
        if (d.lit) {
          const u = span(k, 5.3, 5.7);
          f.y = U.lerp(VK.HANG_Y, 0, u * u); f.onGround = u >= 1;
          if (at(k, 5.7)) { FX.dust(f.x, 0, 6); Au().play('land', 0.6); }
          f.pup.set(u < 1 ? K.fold : K.victory, 10);
          m.gradeT.dark = 0.6 * (1 - span(k, 5.3, 6.6)); m.gradeT.tintA = 0.3 * (1 - span(k, 5.3, 6.6));
        } else f.pup.set(K.hang, 14);
        if (at(k, 6.1)) say(f.x, -230, '...thank you for listening.', '#ffffff', 26);
        focus(m, (f.x + d.cx) / 2, -160, 1.05, 2);
        return k.t >= 7.4;
      },
    },
  };

  // =====================================================================
  // TECHMASTER — paused, then switched off like an old set; the finale drops a set on them
  // =====================================================================
  /** a little "NO SIGNAL" box, the kind that drifts round a screen nobody is watching */
  function noSignal(ctx, x, y, a, s) {
    s = s || 1;
    ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round';
    ctx.fillStyle = '#1a0b33'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x - 78 * s, y - 22 * s, 156 * s, 44 * s, 6 * s); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#b25cff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x - 72 * s, y - 16 * s, 144 * s, 32 * s, 4 * s); ctx.stroke();
    ctx.font = 'bold ' + Math.round(19 * s) + "px 'Courier New', Courier, monospace"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff'; ctx.fillText('NO SIGNAL', x, y + 1);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }
  /** the giant set in the finale, with whatever channel is on */
  function tmBigTV(ctx, d, o, m, TK) {
    const w = 360;
    ctx.save();
    ctx.translate(d.cx, d.tvY);
    TK.drawTV(ctx, 0, 0, w, m.t, {
      label: d.off > 0 || !d.tvIn ? null : 'CH ' + (d.ch + 2),
      inside(c, sx, sy, sw, sh) {
        const ch = d.tvIn ? d.ch : -1;
        if (d.off > 0) {
          // switching off: the picture folds into a line, then a dot
          c.fillStyle = '#07040c'; c.fillRect(sx, sy, sw, sh);
          const u = Math.min(1, d.off / 0.18), v = U.clamp((d.off - 0.18) / 0.2, 0, 1), fade = U.clamp((d.off - 0.4) / 0.6, 0, 1);
          const cx = sx + sw / 2, cy = sy + sh / 2;
          c.fillStyle = '#ffffff';
          if (v < 1) c.fillRect(cx - sw / 2 * (1 - v) - 3, cy - Math.max(2, sh / 2 * (1 - u)), sw * (1 - v) + 6, Math.max(4, sh * (1 - u)));
          else { c.globalAlpha = 1 - fade; c.beginPath(); c.arc(cx, cy, 5, 0, TAU); c.fill(); c.globalAlpha = (1 - fade) * 0.35; c.beginPath(); c.arc(cx, cy, 14, 0, TAU); c.fill(); c.globalAlpha = 1; }
          return;
        }
        if (ch === 1) {
          const cols = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
          for (let i = 0; i < 7; i++) { c.fillStyle = cols[i]; c.fillRect(sx + i * sw / 7, sy, sw / 7 + 1, sh * 0.75); }
          c.fillStyle = '#131313'; c.fillRect(sx, sy + sh * 0.75, sw, sh * 0.25);
        } else if (ch === 2) TK.drawSunset(c, sx, sy, sw, sh, m.t);
        else if (ch === 3) {
          // live: their own face, looking out at them from inside the set
          c.fillStyle = '#2b0f55'; c.fillRect(sx, sy, sw, sh);
          SL.UI.portrait(c, o.def, sx + sw / 2, sy + sh * 0.56, sh * 0.34, m.t, false);
          c.fillStyle = '#ff3b5c'; c.beginPath(); c.arc(sx + sw - 54, sy + 24, 7, 0, TAU); c.fill();
          c.font = "bold 18px 'Courier New', Courier, monospace"; c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.fillText('LIVE', sx + sw - 44, sy + 30);
        }
      },
    });
    ctx.restore();
  }
  KILLS.techmaster = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, TK = SL.TechKit, K = f.def.K, d = k.d, sd = k.sd;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.paused = 0; d.dot = 0; d.box = null;
          m.addEnt(new Prop((ctx, p, mm) => {
            // paused: tracking lines rolling up through them, and the OSD
            if (d.paused) {
              for (let i = 0; i < 3; i++) {
                const H = 170, yy = o.y - ((mm.t * 110 + i * H / 3) % H);
                ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffffff'; ctx.fillRect(o.x - 42 + U.rand(-3, 3), yy, 84, 4);
                ctx.globalAlpha = 0.45; ctx.fillStyle = i % 2 ? TK.PINK : TK.CYAN; ctx.fillRect(o.x - 38, yy + 4, 76, 1.5);
              }
              ctx.globalAlpha = 1;
              TK.osdPause(ctx, o.x - 34, o.y - 176);
            }
            // switched off: a bright dot where they were, fading
            if (d.dot > 0) {
              const cx = o.x, cy = o.y - 58;
              ctx.save(); ctx.globalAlpha = d.dot;
              ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, TAU); ctx.fill();
              ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU); ctx.fill(); ctx.stroke();
              ctx.restore();
            }
            if (d.box) noSignal(ctx, d.box.x, d.box.y, d.box.a);
          }, (p, dt2) => {
            const b = d.box;
            if (b) {
              b.a = Math.min(1, b.a + dt2 * 4);
              b.x += b.vx * dt2; b.y += b.vy * dt2;
              if (b.x < b.x0 - 140 || b.x > b.x0 + 140) { b.vx = -b.vx; b.x = U.clamp(b.x, b.x0 - 140, b.x0 + 140); }
              if (b.y < -250 || b.y > -50) { b.vy = -b.vy; b.y = U.clamp(b.y, -250, -50); }
            }
            if (k.done && k.after > 3) p.dead = true;
          }, 'front'));
        }
        const beam = () => { const J = f.pup.J; m.addEnt(new TK.Beam(J.hF.x + f.facing * 16, J.hF.y, o.x, o.y - 70)); f.pup.fx.lit = 1; };
        if (f.pup.fx.lit > 0) f.pup.fx.lit = Math.max(0, f.pup.fx.lit - dt * 6);
        // ---- they stagger; he levels the remote ----
        if (k.t < 0.55) {
          victim(k, dt, m, KNEEL, 10);
          winner(k, dt, m, k.t < 0.3 ? K.idle : K.point, 14);
          focus(m, (f.x + o.x) / 2, -100, 1.35, 4);
          return false;
        }
        // ---- PAUSE: they stop dead, and he walks up to have a look ----
        if (at(k, 0.55)) {
          beam(); d.paused = 1;
          o.kv.sil = '#c8b6e6'; o.kv.silA = 0.45;
          Au().play('click', 1); Au().play('vhs', 0.8);
        }
        if (k.t < 1.75) {
          fall(o, dt, m);
          const tx = o.x - sd * 74;
          if (k.t > 0.8 && Math.abs(f.x - tx) > 6 && k.t < 1.3) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 300 * dt); SL.walkPose(TMP, k.t * 8); f.pup.set(TMP, 14); fall(f, dt, m); }
          else winner(k, dt, m, k.t < 0.8 ? K.click : K.lean, 8);
          if (at(k, 1.3)) say(f.x, -220, 'Nothing good on.', '#efdcff', 24);
          focus(m, (f.x + o.x) / 2, -100, 1.5, 3);
          return false;
        }
        // ---- POWER: they go off like an old set. A line, a dot, nothing ----
        if (at(k, 1.75)) {
          beam(); d.paused = 0;
          o.kv.sil = '#ffffff'; o.kv.silA = 1; o.kv.cx = o.x; o.kv.cy = o.y - 58;
          Au().play('click', 1); Au().play('tvoff', 1.2);
          m.flash('255,255,255', 0.25);
        }
        const u = span(k, 1.78, 1.98), v = span(k, 1.98, 2.14);
        if (!o.kv.hide) { o.kv.sy = Math.max(0.025, 1 - u); o.kv.sx = Math.max(0.001, 1 + u * 0.5 - v * 1.5); }
        if (v >= 1 && !o.kv.hide) { o.kv.hide = true; d.dot = 1; }
        if (d.dot > 0 && k.t > 2.2) d.dot = Math.max(0, d.dot - dt * 2.4);
        if (at(k, 2.55)) { d.box = { x: o.x, x0: o.x, y: -150, vx: 95 * sd, vy: -70, a: 0 }; Au().play('chip', 0.5); }
        winner(k, dt, m, k.t < 2.3 ? K.click : k.t < 2.9 ? K.idle : K.cross, 8);
        focus(m, (f.x + o.x) / 2, -110, 1.4, 3);
        return k.t >= 4.0;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, TK = SL.TechKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.3, '178,92,255', 0.18);
          d.cx = U.clamp(o.x, 380, W - 380); d.set = 0; d.bars = 0; d.tvY = -1500; d.tvIn = false; d.ch = 0; d.off = 0; d.lost = 0;
          // the whole stage becomes his channel
          m.addEnt(new Prop((ctx, p, mm) => {
            if (d.set > 0.01) { mm.cam.screen(ctx); TK.drawSet(ctx, mm, d.set, mm.t); mm.cam.world(ctx); }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx, p, mm) => { if (d.tvY > -1450) tmBigTV(ctx, d, o, mm, TK); }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
          m.addEnt(new Prop((ctx, p, mm) => {
            mm.cam.screen(ctx);
            if (d.bars > 0.01) {
              ctx.save(); ctx.globalAlpha = d.bars; TK.drawBars0(ctx);
              ctx.fillStyle = '#ffffff'; ctx.font = "bold 40px 'Courier New', Courier, monospace"; ctx.textAlign = 'center';
              ctx.fillText('WE INTERRUPT THIS BROADCAST', 640, 600);
              ctx.restore();
            }
            if (d.set > 0.01) TK.drawBezel(ctx, d.set);
            if (d.lost > 0) {
              ctx.save(); ctx.globalAlpha = Math.min(1, d.lost * 3) * d.set;
              ctx.font = "bold 64px 'Courier New', Courier, monospace"; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
              ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.strokeText('SIGNAL LOST', 640, 170);
              ctx.fillStyle = '#ffffff'; ctx.fillText('SIGNAL LOST', 640, 170);
              ctx.restore();
            }
            mm.cam.world(ctx);
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        if (f.pup.fx.lit > 0) f.pup.fx.lit = Math.max(0, f.pup.fx.lit - dt * 6);
        const click = () => { f.pup.fx.lit = 1; Au().play('click', 1); };
        // ---- WE INTERRUPT THIS BROADCAST ----
        if (k.t < 0.9) {
          d.bars = k.t < 0.08 ? k.t / 0.08 : k.t > 0.72 ? Math.max(0, (0.9 - k.t) / 0.18) : 1;
          if (at(k, 0.04)) Au().play('testtone', 0.8);
        } else d.bars = 0;
        if (k.t > 0.7 && k.t < 6.3) d.set = Math.min(1, d.set + dt * 4);
        // ---- the foe kneels in the middle of his channel ----
        if (!d.tvIn) {
          o.x = U.damp(o.x, d.cx, 6, dt);
          victim(k, dt, m, KNEEL, 10);
        }
        f.x = U.damp(f.x, d.cx - sd * 270, 4, dt); f.y = 0; f.facing = sd;
        if (k.t < 1.6) {
          winner(k, dt, m, k.t < 1.1 ? K.idle : K.victory, 10);
          if (at(k, 1.2)) { click(); say(f.x, -240, 'One more channel.', '#efdcff', 26); }
          focus(m, d.cx - sd * 100, -140, 1.0, 3);
          return false;
        }
        // ---- a set the size of a car comes down on them ----
        if (k.t < 2.15) {
          const u = span(k, 1.6, 2.1);
          d.tvY = -1500 + 1500 * u * u;
          if (at(k, 1.65)) Au().play('whoosh', 1);
          winner(k, dt, m, K.victory, 10);
          focus(m, d.cx - sd * 60, -200, 0.9, 4);
          return false;
        }
        if (at(k, 2.15)) {
          d.tvY = 0; d.tvIn = true; o.kv.hide = true;
          Au().play('boom', 1); Au().play('crunch', 0.8); Au().play('vhs', 0.6);
          m.cam.shake(22); m.impact(d.cx, -100, 0.1);
          FX.dust(d.cx - 170, 0, 10); FX.dust(d.cx + 170, 0, 10); FX.debris(d.cx, 0, 14, '43,34,64');
        }
        // ---- he flicks through the channels. They're on one of them ----
        if (k.t < 4.6) {
          const ch = Math.min(3, Math.floor((k.t - 2.45) / 0.5) + 1);
          if (k.t > 2.45 && ch !== d.ch) { d.ch = ch; click(); FX.text(d.cx, -330, 'CH ' + (ch + 2), '#ffffff', 26); }
          if (at(k, 4.0)) say(f.x, -240, '...that one\'s you.', '#efdcff', 24);
          winner(k, dt, m, f.pup.fx.lit > 0.5 ? K.click : K.point, 12);
          focus(m, d.cx - sd * 90, -170, 0.98, 3);
          return false;
        }
        // ---- POWER ----
        if (at(k, 4.6)) { click(); d.off = 0.001; Au().play('tvoff', 1.4); m.flash('255,255,255', 0.3); }
        if (d.off > 0) d.off += dt;
        if (at(k, 5.2)) { d.lost = 0.001; Au().play('thunk', 0.6); m.cam.shake(6); }
        if (d.lost > 0) d.lost += dt;
        winner(k, dt, m, k.t < 5.0 ? K.click : k.t < 5.9 ? K.cross : K.bow, k.t < 5.9 ? 10 : 6);
        if (at(k, 6.1)) say(f.x, -220, 'Thank you for watching.', '#ffffff', 28);
        if (k.t > 6.3) { d.set = Math.max(0, d.set - dt * 1.6); m.gradeT.dark = 0.3 * d.set; m.gradeT.tintA = 0.18 * d.set; }
        // the set goes back up where it came from, with them still in it
        if (k.t > 6.45) { const u = span(k, 6.45, 7.3); d.tvY = -1520 * u * u; }
        if (at(k, 6.5)) Au().play('whoosh', 0.8);
        focus(m, d.cx - sd * 120, -150, 1.0, 2);
        return k.t >= 7.4;
      },
    },
  };

  // =====================================================================
  // SHUTTER — one flash, and they're a polaroid; the finale is every camera in the stadium going off
  // =====================================================================
  KILLS.shutter = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, SK = SL.ShutterKit, K = f.def.K, d = k.d, sd = k.sd, fx = f.pup.fx;
        if (at(k, 0.01)) { faceVictim(k); d.dev = 0; }
        if (fx.flash > 0) fx.flash = Math.max(0, fx.flash - dt * 3);
        // ---- they stagger; she gets down on one knee and lines it up ----
        if (k.t < 0.7) {
          victim(k, dt, m, KNEEL, 10);
          const tx = o.x - sd * 170;
          if (Math.abs(f.x - tx) > 8 && k.t < 0.45) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 380 * dt); SL.walkPose(TMP, k.t * 9); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, K.shootLow, 12);
          if (at(k, 0.45)) say(f.x, -200, 'Hold still...', '#ffe1d9', 24);
          focus(m, (f.x + o.x) / 2, -100, 1.4, 4);
          return false;
        }
        // ---- FLASH ----
        if (at(k, 0.7)) {
          fx.flash = 1; o.kv.sil = '#ffffff'; o.kv.silA = 1;
          m.flash('255,255,255', 1); m.cam.shake(6);
          Au().play('flashpop', 1); Au().play('shutter', 1.2);
          SK.sparkle(o.x, o.y - 60, 20, 360);
        }
        if (k.t < 1.05) { winner(k, dt, m, K.shootLow, 12); fall(o, dt, m); o.kv.silA = 1; focus(m, (f.x + o.x) / 2, -100, 1.4, 4); return false; }
        // ---- and where they stood there's nothing. The picture comes out of the camera ----
        if (at(k, 1.05)) { o.kv.hide = true; Au().play('whirr', 0.8); SK.sparkle(o.x, o.y - 60, 10, 200); }
        if (k.t > 1.3) { fx.pola = { def: o.def, w: 34, dev: d.dev, rot: Math.sin(k.t * 30) * 0.25 * span(k, 1.5, 2.8) * (1 - span(k, 2.8, 3.0)) }; d.dev = Math.min(1, d.dev + dt * 0.55); fx.camB = true; }
        // she shakes it, the way you're not supposed to
        if (k.t < 3.0) {
          if (k.t < 1.5) winner(k, dt, m, K.shoot, 10);
          else winner(k, dt, m, Math.floor(k.t * 12) % 2 ? K.hold : K.shake, 30);
          if (at(k, 1.6)) Au().play('flap', 0.4);
          focus(m, f.x + sd * 30, -120, 1.6, 3);
          return false;
        }
        fx.pola.rot = 0; fx.pola.dev = 1;
        winner(k, dt, m, K.hold, 8);
        if (at(k, 3.15)) say(f.x, -230, 'Got you.', '#ffffff', 28);
        focus(m, f.x + sd * 30, -120, 1.6, 3);
        if (k.t >= 4.0) { fx.pola = null; fx.camB = false; return true; }
        return false;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, SK = SL.ShutterKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width, fx = f.pup.fx;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.6, '40,30,60', 0.2);
          d.cx = U.clamp(o.x, 340, W - 340); d.pops = []; d.paper = 0; d.storm = false;
          // the stands: every camera in the stadium, going off (screen space)
          m.addEnt(new Prop((ctx, p, mm) => {
            mm.cam.screen(ctx);
            for (const q of d.pops) {
              const a = 1 - q.t / q.life;
              if (a <= 0) continue;
              ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
              const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
              g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,248,225,0.6)'); g.addColorStop(1, 'rgba(255,248,225,0)');
              ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill();
              ctx.restore();
            }
            if (d.paper > 0) {
              const kk = Math.min(1, d.paper / 0.5), e = U.ease.out(kk);
              ctx.save(); ctx.globalAlpha = d.paperA === undefined ? 1 : d.paperA;
              SK.paper(ctx, 640, 320, 600 * e, o.def, mm.t, (1 - e) * TAU * 2 + 0.05, 'CAUGHT!', 'THE FINAL, IN ONE PICTURE');
              ctx.restore();
            }
            mm.cam.world(ctx);
          }, (p, dt2) => {
            for (const q of d.pops) q.t += dt2;
            d.pops = d.pops.filter((q) => q.t < q.life);
            if (k.done && k.after > 3) p.dead = true;
          }, 'front'));
        }
        if (fx.flash > 0) fx.flash = Math.max(0, fx.flash - dt * 4);
        const pop = (n) => { for (let i = 0; i < n; i++) d.pops.push({ x: U.rand(20, 1260), y: Math.random() < 0.5 ? U.rand(60, 240) : U.rand(520, 690), r: U.rand(30, 90), t: 0, life: U.rand(0.12, 0.25) }); };
        // ---- the foe on their knees in the middle; she walks out in front of the press ----
        if (k.t < 1.4) {
          o.x = U.damp(o.x, d.cx, 6, dt);
          victim(k, dt, m, KNEEL, 10);
          f.x = U.damp(f.x, d.cx - sd * 230, 4, dt); f.y = 0; f.facing = sd;
          winner(k, dt, m, k.t < 0.9 ? K.idle : K.flashUp, 10);
          if (at(k, 0.9)) say(f.x, -230, 'Everybody! Get this!', '#ffffff', 28);
          focus(m, (f.x + d.cx) / 2, -110, 1.1, 3);
          return false;
        }
        // ---- and they do: the whole stadium goes off at once ----
        if (k.t < 3.6) {
          if (!d.storm) { d.storm = true; Au().play('applause', 0.6); }
          const rate = 30 + 40 * span(k, 1.4, 2.6);
          if (Math.random() < dt * rate) { pop(1 + (Math.random() < 0.3 ? 1 : 0)); if (Math.random() < 0.5) Au().play('shutter', U.rand(0.2, 0.5)); }
          if (Math.random() < dt * 8) { o.kv.sil = '#ffffff'; o.kv.silA = 1; }
          o.kv.silA = Math.max(0, (o.kv.silA || 0) - dt * 6);
          SL.copyPose(TMP, Math.floor(k.t * 7) % 2 ? PO.hurt : PO.hurt2); TMP[0] += Math.sin(k.t * 20) * 0.1;
          o.pup.set(TMP, 18);
          winner(k, dt, m, Math.floor(k.t * 4) % 2 ? K.shoot : K.flashUp, 12);
          if (Math.random() < dt * 4) fx.flash = 1;
          focus(m, d.cx, -110, 1.0 + 0.2 * span(k, 1.4, 3.6), 2);
          return false;
        }
        // ---- quiet. Hold still... ----
        if (k.t < 4.4) {
          o.kv.silA = 0;
          winner(k, dt, m, K.kneel, 10);
          if (at(k, 3.7)) say(f.x, -200, '...hold still.', '#ffe1d9', 26);
          o.pup.set(KNEEL, 6);
          focus(m, (f.x + d.cx) / 2, -90, 1.5, 3);
          return false;
        }
        // ---- the one that makes the front page ----
        if (at(k, 4.4)) {
          fx.flash = 1; o.kv.sil = '#ffffff'; o.kv.silA = 1;
          m.flash('255,255,255', 1); m.cam.shake(14);
          Au().play('flashpop', 1.2); Au().play('shutter', 1.4); Au().play('boom', 0.5);
          pop(14);
        }
        if (at(k, 4.75)) { o.kv.hide = true; d.paper = 0.001; Au().play('whoosh', 0.8); }
        if (d.paper > 0) { d.paper += dt; if (at(k, 5.25)) { Au().play('thunk', 0.7); Au().play('cheer', 0.6); m.cam.shake(4); } }
        winner(k, dt, m, k.t < 5.6 ? K.kneel : K.tip, 8);
        if (at(k, 6.5)) say(f.x, -210, 'Front page.', '#ffffff', 30);
        m.gradeT.dark = 0.6 * (1 - span(k, 5.0, 6.4)); m.gradeT.tintA = 0.2 * (1 - span(k, 5.0, 6.4));
        if (k.t > 6.0) d.paperA = Math.max(0, 1 - (k.t - 6.0) * 2.5);
        focus(m, (f.x + d.cx) / 2, -110, 1.15, 2);
        return k.t >= 7.6;
      },
    },
  };

  // =====================================================================
  // ASTER — a star with your name on it
  // =====================================================================
  KILLS.aster = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, AK = SL.AsterKit, K = f.def.K, d = k.d, sd = k.sd;
        if (at(k, 0.01)) {
          faceVictim(k); d.star = null; d.label = 0;
          m.addEnt(new Prop((ctx) => {
            if (!d.star) return;
            AK.drawStar(ctx, d.star.x, d.star.y, d.star.r * (0.85 + 0.15 * Math.sin(k.t * 7)), d.star.a === undefined ? 1 : d.star.a, AK.STAR_RGB, k.t * 0.5);
            if (d.trail) AK.starLine(ctx, d.star.x, d.star.y + 4, d.star.x, d.star.y + d.trail, 0.45, 2);
            if (d.label > 0) {
              ctx.save(); ctx.globalAlpha = Math.min(1, d.label) * (d.star.a === undefined ? 1 : d.star.a);
              ctx.font = "italic 15px Georgia, 'Times New Roman', serif"; ctx.textAlign = 'left'; ctx.fillStyle = AK.PALE;
              ctx.fillText(o.def.name.charAt(0) + o.def.name.slice(1).toLowerCase(), d.star.x + 18, d.star.y + 5);
              ctx.restore();
            }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        // ---- they sink to their knees; she comes over and kneels with them ----
        if (k.t < 0.8) {
          victim(k, dt, m, KNEEL, 10);
          const tx = o.x - sd * 74;
          if (Math.abs(f.x - tx) > 8 && k.t < 0.6) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 360 * dt); SL.walkPose(TMP, k.t * 9); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, K.kneel, 10);
          focus(m, (f.x + o.x) / 2, -90, 1.5, 4);
          return false;
        }
        // ---- her hands round their chest; they go pale, and small, and bright (and the stage goes dim) ----
        if (k.t < 1.8) {
          m.gradeT.dark = 0.5 * span(k, 0.8, 1.5);
          winner(k, dt, m, K.cup, 10);
          o.pup.set(KNEEL, 8);
          o.kv.sil = '#dfe6ff'; o.kv.silA = span(k, 0.8, 1.45);
          const sc = 1 - 0.94 * U.ease.in(span(k, 1.1, 1.75));
          o.kv.sx = sc; o.kv.sy = sc; o.kv.cx = o.x; o.kv.cy = o.y - 64;
          if (Math.random() < dt * 18) { const q = bodyPts(o, 1)[0]; AK.sparkle(U.lerp(q.x, o.x, 1 - sc), U.lerp(q.y, o.y - 64, 1 - sc), 1, 60); }
          if (at(k, 0.85)) Au().play('chime', 0.6);
          if (at(k, 1.75)) { o.kv.hide = true; d.star = { x: o.x, y: o.y - 64, r: 10 }; Au().play('twinkle', 1); AK.sparkle(o.x, o.y - 64, 12, 200); }
          focus(m, (f.x + o.x) / 2, -70, 1.8, 4);
          return false;
        }
        // ---- she stands up with it, and lets it go ----
        const J = f.pup.J;
        if (k.t < 2.5) {
          m.gradeT.dark = 0.5;
          winner(k, dt, m, k.t < 2.05 ? K.cup : K.offer, 7);
          const hx = (J.hF.x + J.hB.x) / 2, hy = (J.hF.y + J.hB.y) / 2 - 10;
          d.star.x = U.damp(d.star.x, hx, 10, dt); d.star.y = U.damp(d.star.y, hy, 10, dt);
          focus(m, f.x, -120, 1.5, 3);
          return false;
        }
        if (at(k, 2.5)) { Au().play('whoosh', 0.4); Au().play('twinkle', 0.8); d.y0 = d.star.y; d.x0 = d.star.x; }
        const u = U.ease.inOut(span(k, 2.5, 3.7));
        d.star.y = d.y0 - 260 * u; d.star.x = d.x0 + sd * 30 * u; d.trail = 60 * Math.sin(u * Math.PI);
        if (k.t > 3.3) d.label = Math.min(1, (k.t - 3.3) * 2);
        winner(k, dt, m, k.t < 3.9 ? K.offer : K.idle, 6);
        if (at(k, 3.9)) say(f.x, -150, 'There. Now everyone can find you.', '#dfe6ff', 22);
        m.gradeT.dark = 0.5 * (1 - span(k, 4.4, 5.0));
        focus(m, f.x + sd * 20, U.lerp(-120, -230, u), U.lerp(1.5, 1.15, u), 3);
        return k.t >= 5.0;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, AK = SL.AsterKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.8, '30,40,120', 0.25);
          d.cx = U.clamp(o.x, 360, W - 360); d.sky = 0; d.ring = []; d.big = null; d.lines = 0;
          m.addEnt(new Prop((ctx, p, mm) => {
            if (d.sky > 0.01) { mm.cam.screen(ctx); ctx.save(); ctx.globalAlpha = d.sky; SL.Art.stars(ctx, 77, 220, mm.t, 0, 1280, 0, 620); ctx.restore(); mm.cam.world(ctx); }
            for (const s of d.ring) {
              if (s.trail) AK.starLine(ctx, s.x, s.y, s.x - s.vx * 0.05, s.y - s.vy * 0.05, 0.6, 2);
              AK.drawStar(ctx, s.x, s.y, 8 * (0.85 + 0.15 * Math.sin(mm.t * 8 + s.i)), d.ringA === undefined ? 1 : d.ringA, AK.STAR_RGB, mm.t + s.i);
            }
            if (d.lines > 0 && d.ring.length) for (let i = 0; i < d.ring.length; i++) { const a = d.ring[i], b = d.ring[(i + 1) % d.ring.length]; AK.starLine(ctx, a.x, a.y, b.x, b.y, d.lines * (d.ringA === undefined ? 1 : d.ringA), 2); }
            if (d.big) {
              if (d.big.y0 !== undefined) AK.starLine(ctx, d.big.x, d.big.y, d.big.x, Math.min(d.big.y0, d.big.y + 260), 0.5 * (d.big.trailA === undefined ? 1 : d.big.trailA), 3);
              AK.drawStar(ctx, d.big.x, d.big.y, d.big.r * (0.9 + 0.1 * Math.sin(mm.t * 6)), 1, AK.STAR_RGB, mm.t * 0.4);
              if (d.pulse > 0) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - d.pulse); ctx.strokeStyle = 'rgba(214,226,255,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(d.big.x, d.big.y, 20 + d.pulse * 160, 0, TAU); ctx.stroke(); ctx.restore(); }
            }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        const cy = -70;
        // ---- night; the foe on their knees in the middle; she lifts her arms ----
        if (k.t < 1.2) {
          d.sky = Math.min(1, k.t * 1.4);
          o.x = U.damp(o.x, d.cx, 6, dt);
          victim(k, dt, m, KNEEL, 10);
          f.x = U.damp(f.x, d.cx - sd * 240, 4, dt); f.y = 0; f.facing = sd;
          winner(k, dt, m, k.t < 0.6 ? K.idle : K.offer, 8);
          if (at(k, 0.6)) { Au().play('chime', 0.8); }
          // the sky comes down to meet her: stars fall in around them
          if (k.t > 0.6 && d.ring.length < 12 && Math.random() < dt * 22) {
            const i = d.ring.length, ang = i / 12 * TAU;
            d.ring.push({ i, ang, x: d.cx + U.rand(-600, 600), y: -760, vx: 0, vy: 0, trail: true });
            Au().play('twinkle', 0.4);
          }
          focus(m, d.cx - sd * 80, -170, 0.95, 3);
        } else {
          d.sky = 1;
          while (d.ring.length < 12) { const i = d.ring.length; d.ring.push({ i, ang: i / 12 * TAU, x: d.cx, y: -700, vx: 0, vy: 0, trail: true }); }
        }
        // the ring: an orbit round the foe, tightening
        const R = 160 * (1 - 0.82 * U.ease.in(span(k, 1.6, 3.2))), spin = k.t * (1.6 + 3 * span(k, 1.6, 3.2));
        const lift = 70 * U.ease.inOut(span(k, 1.8, 3.2));
        for (const s of d.ring) {
          const tx = d.cx + Math.cos(s.ang + spin) * R, ty = cy - lift + Math.sin(s.ang + spin) * R * 0.32;
          const px = s.x, py = s.y;
          s.x = U.damp(s.x, tx, k.t < 1.6 ? 5 : 14, dt); s.y = U.damp(s.y, ty, k.t < 1.6 ? 5 : 14, dt);
          s.vx = (s.x - px) / Math.max(dt, 1e-4); s.vy = (s.y - py) / Math.max(dt, 1e-4);
          s.trail = k.t < 1.7;
        }
        if (k.t < 1.2) return false;
        if (k.t < 3.2) {
          d.lines = span(k, 1.6, 2.2);
          if (at(k, 1.6)) Au().play('starline', 0.8);
          o.y = -lift; o.onGround = false; o.vy = 0;
          o.pup.set(K.spread, 6);
          o.kv.sil = '#dfe6ff'; o.kv.silA = span(k, 2.2, 3.1);
          winner(k, dt, m, K.offer, 8);
          if (Math.random() < dt * 5) Au().play('twinkle', 0.3);
          focus(m, d.cx - sd * 60, -140, 1.1, 3);
          return false;
        }
        // ---- the orbit closes to a point, and they're a star ----
        if (at(k, 3.2)) {
          o.kv.hide = true; d.ringA = 0; d.lines = 0;
          d.big = { x: d.cx, y: cy - lift, r: 16 };
          m.flash('220,230,255', 0.8); m.cam.shake(8);
          Au().play('chime', 1.2); Au().play('boom', 0.5);
          AK.sparkle(d.cx, cy - lift, 30, 420);
        }
        // ---- and it goes up ----
        if (k.t < 4.9) {
          winner(k, dt, m, K.reach, 6);
          if (at(k, 3.6)) { d.big.y0 = d.big.y; Au().play('whoosh', 0.8); Au().play('starline', 1); }
          if (k.t > 3.6) { const u = U.ease.inOut(span(k, 3.6, 4.8)); d.big.y = U.lerp(d.big.y0, -820, u); d.big.r = U.lerp(16, 11, u); d.big.trailA = 1 - u; }
          focus(m, d.cx - sd * 60, U.lerp(-150, -560, U.ease.inOut(span(k, 3.6, 4.8))), U.lerp(1.0, 0.8, span(k, 3.6, 4.8)), 3);
          return false;
        }
        // ---- a new star. Look up ----
        d.big.trailA = 0;
        if (at(k, 4.95)) { d.pulse = 0.001; Au().play('chime', 0.8); }
        if (d.pulse > 0) d.pulse = Math.min(1.5, d.pulse + dt * 1.2);
        if (at(k, 5.2)) say(d.big.x, d.big.y + 70, 'Look up.', '#dfe6ff', 30);
        if (k.t < 6.0) { winner(k, dt, m, K.reach, 6); focus(m, d.cx - sd * 60, -560, 0.8, 3); return false; }
        // she sits down on the floor to watch it
        winner(k, dt, m, K.sitLook, 4);
        m.gradeT.dark = 0.8 - 0.3 * span(k, 6.0, 7.4);
        if (at(k, 6.6)) say(f.x, -170, 'Look up sometime.', '#dfe6ff', 24);
        focus(m, (f.x + d.cx) / 2, -300, 0.85, 2);
        return k.t >= 7.8;
      },
    },
  };

  // =====================================================================
  // QUEENIE — pick a card
  // =====================================================================
  KILLS.queenie = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, QK = SL.QueenieKit, K = f.def.K, d = k.d, sd = k.sd, fx = f.pup.fx;
        if (at(k, 0.01)) {
          faceVictim(k); d.c = null; d.fan = 0; d.riff = 0;
          m.addEnt(new Prop((ctx, p, mm) => {
            const J = f.pup.J;
            if (d.c) QK.card(ctx, d.c.x, d.c.y, d.c.w, d.c.rot, o.def, mm.t, d.c.flip);
            // the riffle: cards arcing from one hand to the other
            if (d.riff > 0) for (let i = 0; i < 6; i++) {
              const u = ((k.t * 3 + i / 6) % 1), x = U.lerp(J.hB.x, J.hF.x, u), y = U.lerp(J.hB.y, J.hF.y, u) - Math.sin(u * Math.PI) * 50;
              QK.card(ctx, x, y - 10, 14, u * 3, 'back', mm.t);
            }
            // the fan: every card in it has their face on it
            if (d.fan > 0) {
              const n = 7, hx = J.hF.x, hy = J.hF.y - 6;
              for (let i = 0; i < n; i++) {
                const a = (i / (n - 1) - 0.5) * 1.5 * d.fan;
                ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
                QK.card(ctx, 0, -34, 34, 0, o.def, mm.t);
                ctx.restore();
              }
            }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        // ---- they're on their knees; she comes over, fanning the deck ----
        if (k.t < 0.7) {
          victim(k, dt, m, KNEEL, 10);
          const tx = o.x - sd * 130;
          if (Math.abs(f.x - tx) > 8 && k.t < 0.5) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 380 * dt); SL.walkPose(TMP, k.t * 9); f.pup.set(TMP, 16); fall(f, dt, m); }
          else { winner(k, dt, m, K.fan, 12); fx.bigFan = 1; }
          if (at(k, 0.45)) say(f.x, -210, 'Pick a card.', '#ffe0e4', 26);
          focus(m, (f.x + o.x) / 2, -100, 1.5, 4);
          return false;
        }
        // ---- snap: they're pressed flat, and then they ARE a card ----
        if (k.t < 1.6) {
          fx.bigFan = 0;
          winner(k, dt, m, K.flick, 14);
          if (at(k, 0.72)) { Au().play('snap', 1); Au().play('flip', 1); }
          if (k.t < 1.0) { o.pup.set(PO.stand, 10); o.kv.sx = 1 - 0.95 * U.ease.in(span(k, 0.72, 0.98)); o.kv.cx = o.x; o.kv.cy = o.y - 60; }
          if (at(k, 1.0)) { o.kv.hide = true; d.c = { x: o.x, y: o.y - 60, w: 56, rot: 0, flip: 0.5 }; QK.hearts(o.x, o.y - 60, 8, 160); }
          if (d.c) {
            d.c.flip = Math.max(0, 0.5 - span(k, 1.0, 1.2) * 0.5);
            if (k.t > 1.25) { const J = f.pup.J; d.c.x = U.damp(d.c.x, J.hF.x, 10, dt); d.c.y = U.damp(d.c.y, J.hF.y - 14, 10, dt); d.c.w = U.damp(d.c.w, 16, 8, dt); d.c.rot += dt * 6; }
          }
          focus(m, (f.x + o.x) / 2, -90, 1.6, 4);
          return false;
        }
        // ---- into the deck, and a shuffle ----
        if (k.t < 2.6) {
          d.c = null; d.riff = 1;
          winner(k, dt, m, Math.floor(k.t * 6) % 2 ? K.fan : K.offer, 18);
          if (Math.random() < dt * 6) Au().play('riffle', 0.5);
          focus(m, f.x + sd * 20, -110, 1.6, 4);
          return false;
        }
        // ---- and she fans it out. Every single card has their face on it ----
        d.riff = 0;
        d.fan = U.ease.out(span(k, 2.6, 2.95)) * (1 - span(k, 3.9, 4.1));
        winner(k, dt, m, k.t < 4.0 ? K.offer : K.curtsy, 10);
        if (at(k, 2.62)) Au().play('riffle', 0.9);
        if (at(k, 3.0)) say(f.x, -250, 'Any card.', '#ffffff', 28);
        focus(m, f.x + sd * 30, -130, 1.9, 4);
        return k.t >= 4.6;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, QK = SL.QueenieKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width, fx = f.pup.fx;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.55, '120,20,40', 0.2);
          d.cx = U.clamp(o.x, 380, W - 380);
          d.slots = [d.cx - 220, d.cx, d.cx + 220];
          d.cards = [0, 1, 2].map((i) => ({ slot: i, x: d.slots[i], y: 0, lift: 0, face: 'back', flip: undefined, from: i, to: i, mv: 0 }));
          d.cards[1].y = -520; d.alpha = 1;
          // eight swaps, none the same twice running
          d.swaps = []; let last = -1;
          for (let i = 0; i < 8; i++) { let a, b; do { a = (Math.random() * 3) | 0; b = (a + 1 + ((Math.random() * 2) | 0)) % 3; } while (a * 3 + b === last); last = a * 3 + b; d.swaps.push([a, b]); }
          m.addEnt(new Prop((ctx, p, mm) => {
            ctx.save(); ctx.globalAlpha = d.alpha;
            const order = d.cards.slice().sort((a, b) => a.lift - b.lift);
            for (const c of order) {
              ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(c.x, -3, 70, 10, 0, 0, TAU); ctx.fill();
              QK.card(ctx, c.x, c.y - 84 - Math.max(0, c.lift), 120, 0, c.face, mm.t, c.flip);
            }
            ctx.restore();
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        const cardAt = (s) => d.cards.find((c) => c.slot === s);
        // ---- the three giant cards come up out of the floor; the foe kneels behind the middle one ----
        if (k.t < 1.0) {
          o.x = U.damp(o.x, d.cx, 6, dt);
          victim(k, dt, m, KNEEL, 10);
          f.x = U.damp(f.x, d.cx - sd * 400, 4, dt); f.y = 0; f.facing = sd;
          winner(k, dt, m, K.fan, 8); fx.bigFan = 1;
          const u = U.ease.out(span(k, 0.1, 0.6));
          d.cards[0].y = (1 - u) * 170; d.cards[2].y = (1 - u) * 170;
          if (at(k, 0.15)) { Au().play('riffle', 1); Au().play('rumble', 0.4); }
          if (at(k, 0.6)) say(f.x, -240, 'Keep your eye on the Lady!', '#ffffff', 26);
          focus(m, d.cx - sd * 140, -140, 0.9, 3);
          return false;
        }
        // ---- the middle card comes down on them ----
        if (k.t < 1.6) {
          fx.bigFan = 0;
          winner(k, dt, m, K.flick, 10);
          const c = d.cards[1];
          c.y = U.lerp(-520, 0, U.ease.in(span(k, 1.0, 1.3)));
          if (at(k, 1.3)) { o.kv.hide = true; m.cam.shake(10); FX.dust(d.cx, 0, 14); Au().play('thunk', 1); Au().play('flip', 1); }
          focus(m, d.cx - sd * 140, -140, 0.9, 3);
          return false;
        }
        // ---- shuffle ----
        if (k.t < 3.8) {
          const per = 0.26, i = Math.floor((k.t - 1.6) / per), u = ((k.t - 1.6) % per) / per;
          if (i !== d.si && i < d.swaps.length) {
            for (const c of d.cards) { c.x = d.slots[c.slot]; c.lift = 0; }
            d.si = i;
            const [a, b] = d.swaps[i], ca = cardAt(a), cb = cardAt(b);
            ca.from = a; ca.to = b; cb.from = b; cb.to = a; ca.slot = b; cb.slot = a; ca.mv = 1; cb.mv = -1;
            for (const c of d.cards) if (c !== ca && c !== cb) c.mv = 0;
            Au().play('riffle', 0.6);
          }
          const e = U.ease.inOut(u);
          for (const c of d.cards) if (c.mv) { c.x = U.lerp(d.slots[c.from], d.slots[c.to], e); c.lift = Math.sin(u * Math.PI) * 60 * c.mv; }
          winner(k, dt, m, Math.floor(k.t * 4) % 2 ? K.offer : K.fan, 10);
          if (at(k, 2.2)) Au().play('applause', 0.3);
          focus(m, d.cx, -130, 0.85, 3);
          return false;
        }
        for (const c of d.cards) { c.x = d.slots[c.slot]; c.lift = 0; }
        // ---- find the Lady ----
        if (k.t < 4.6) {
          winner(k, dt, m, K.offer, 8);
          if (at(k, 3.85)) say(f.x, -240, 'Find the Lady.', '#ffe0e4', 28);
          focus(m, d.cx - sd * 100, -130, 0.9, 3);
          return false;
        }
        // ---- she turns them over, one by one. Nobody under any of them ----
        if (k.t < 5.9) {
          winner(k, dt, m, K.flick, 12);
          for (let j = 0; j < 3; j++) {
            const c = cardAt(sd > 0 ? j : 2 - j), t0 = 4.6 + j * 0.38;
            if (k.t >= t0) { const u = span(k, t0, t0 + 0.2); c.flip = u; if (u >= 0.5) c.face = 'blank'; if (at(k, t0)) Au().play('flip', 1); }
          }
          if (at(k, 5.6)) { say(d.cx, -260, '...?', '#ffffff', 30); }
          focus(m, d.cx, -130, 0.9, 3);
          return false;
        }
        // ---- she taps her sleeve, and there they are ----
        if (k.t < 6.9) {
          winner(k, dt, m, k.t < 6.3 ? K.tap : K.victory, 10);
          if (at(k, 6.0)) Au().play('pop', 0.7);
          if (k.t > 6.3) { fx.hold = o.def; fx.holdW = 18; }
          if (at(k, 6.35)) { Au().play('applause', 0.8); Au().play('cheer', 0.5); QK.hearts(f.pup.J.hF.x, f.pup.J.hF.y - 30, 12, 220); }
          focus(m, f.x + sd * 40, -140, 1.5, 4);
          return false;
        }
        // ---- and away it goes, into the deck ----
        if (at(k, 6.9)) { fx.hold = null; Au().play('riffle', 0.8); }
        fx.bigFan = k.t < 7.3 ? 1 : 0;
        winner(k, dt, m, k.t < 7.3 ? K.fan : K.curtsy, 8);
        if (at(k, 7.35)) say(f.x, -220, 'Better luck next time.', '#ffe0e4', 26);
        d.alpha = 1 - span(k, 7.0, 7.6);
        m.gradeT.dark = 0.55 * (1 - span(k, 7.0, 8.0)); m.gradeT.tintA = 0.2 * (1 - span(k, 7.0, 8.0));
        focus(m, (f.x + d.cx) / 2, -120, 1.1, 2);
        return k.t >= 8.4;
      },
    },
  };

  // =====================================================================
  // CHROMA — your colour's really pretty
  // =====================================================================
  KILLS.chroma = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, CK = SL.ChromaKit, K = f.def.K, d = k.d, sd = k.sd, J = f.pup.J;
        if (at(k, 0.01)) {
          faceVictim(k); d.rib = []; d.orb = 0;
          m.addEnt(new Prop((ctx) => {
            ctx.save();
            for (const r of d.rib) {
              ctx.globalAlpha = Math.min(1, r.t * 4) * 0.9;
              ctx.strokeStyle = 'rgb(' + r.col + ')'; ctx.lineWidth = 4; ctx.lineCap = 'round';
              ctx.beginPath(); ctx.moveTo(r.px, r.py); ctx.lineTo(r.x, r.y); ctx.stroke();
            }
            ctx.restore();
            if (d.orb > 0.01) {
              const hx = (J.hF.x + J.hB.x) / 2, hy = (J.hF.y + J.hB.y) / 2 - 8, R = 14 * d.orb;
              ctx.save();
              for (let i = 0; i < 7; i++) { ctx.fillStyle = CK.RAIN_HEX[i]; ctx.beginPath(); ctx.arc(hx, hy, R * (1 - i / 8), 0, TAU); ctx.fill(); }
              ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx - R * 0.25, hy - R * 0.3, R * 0.2, 0, TAU); ctx.fill();
              ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hx, hy, R, 0, TAU); ctx.stroke();
              ctx.restore();
            }
          }, (p, dt2) => {
            const hx = (J.hF.x + J.hB.x) / 2, hy = (J.hF.y + J.hB.y) / 2 - 8;
            for (const r of d.rib) {
              r.t += dt2; r.px = r.x; r.py = r.y;
              r.x = U.damp(r.x, hx, 3 + r.t * 6, dt2) + Math.sin(r.t * 9 + r.ph) * 2; r.y = U.damp(r.y, hy, 3 + r.t * 6, dt2) - Math.cos(r.t * 7 + r.ph) * 2;
              if (Math.hypot(r.x - hx, r.y - hy) < 8) r.dead = true;
            }
            d.rib = d.rib.filter((r) => !r.dead);
            if (k.done && k.after > 3) p.dead = true;
          }, 'front'));
        }
        // ---- they sink down; he skips over and crouches in front of them, head on one side ----
        if (k.t < 0.9) {
          victim(k, dt, m, KNEEL, 10);
          const tx = o.x - sd * 78;
          if (Math.abs(f.x - tx) > 8 && k.t < 0.7) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 420 * dt); SL.walkPose(TMP, k.t * 11); f.pup.set(TMP, 16); fall(f, dt, m); f.ghost(0.05); }
          else winner(k, dt, m, K.hug, 10);
          focus(m, (f.x + o.x) / 2, -90, 1.5, 4);
          return false;
        }
        // ---- their colour comes out of them, every colour, in ribbons, into his hands ----
        if (k.t < 2.7) {
          m.gradeT.dark = 0.35 * span(k, 0.9, 1.6);
          winner(k, dt, m, K.hug, 8);
          o.pup.set(KNEEL, 8);
          o.kv.sil = '#f6f6fa'; o.kv.silA = span(k, 1.0, 2.5);
          if (Math.random() < dt * 40) { const q = bodyPts(o, 1)[0]; d.rib.push({ x: q.x, y: q.y, px: q.x, py: q.y, t: 0, ph: Math.random() * 6, col: CK.RAIN[(Math.random() * 7) | 0] }); }
          d.orb = span(k, 1.1, 2.6);
          if (at(k, 1.0)) Au().play('prismsweep', 0.7);
          if (Math.random() < dt * 6) Au().play('shimmer', 0.3);
          focus(m, (f.x + o.x) / 2, -80, 1.7, 3);
          return false;
        }
        // ---- white all over: they flicker, then come apart into light ----
        if (k.t < 3.1) {
          o.kv.silA = 1; o.kv.alpha = Math.floor(k.t * 20) % 2 ? 1 : 0.6;
          winner(k, dt, m, K.hug, 8);
          return false;
        }
        if (at(k, 3.1)) {
          o.kv.hide = true;
          CK.prism(o.x, o.y - 50, 40, 420); CK.glint(o.x, o.y - 60, 70);
          m.flash('255,255,255', 0.6); Au().play('shimmer', 1); Au().play('chime', 0.7);
        }
        winner(k, dt, m, k.t < 3.6 ? K.hug : K.up, 8);
        if (at(k, 3.8)) say(f.x, -170, 'It\'s so pretty. Can I keep it?', '#ffffff', 22);
        m.gradeT.dark = 0.35 * (1 - span(k, 4.4, 5.0));
        focus(m, f.x, -110, 1.4, 3);
        return k.t >= 5.0;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, CK = SL.ChromaKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.75);
          d.cx = U.clamp(o.x, 380, W - 380); d.n = 0; d.beams = 0; d.white = 0; d.bow = 0; d.lift = 0;
          m.addEnt(new Prop((ctx, p, mm) => {
            const cx = d.cx, cy = -70 - d.lift;
            // the rainbow, after
            if (d.bow > 0.01) {
              ctx.save(); ctx.globalAlpha = d.bow * 0.85; ctx.lineCap = 'butt';
              for (let i = 0; i < 7; i++) { ctx.strokeStyle = CK.RAIN_HEX[i]; ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(cx, 120, 560 - i * 14, Math.PI, Math.PI + Math.PI * Math.min(1, d.bow * 1.3)); ctx.stroke(); }
              ctx.restore();
            }
            // seven stars round the foe, and the beams they fire
            for (let i = 0; i < d.n; i++) {
              const a = mm.t * 0.8 + i / 7 * TAU, sx = cx + Math.cos(a) * 190, sy = cy + Math.sin(a) * 150;
              if (i < d.beams) {
                ctx.save(); ctx.lineCap = 'round';
                ctx.strokeStyle = d.white > 0 ? '#ffffff' : 'rgba(' + CK.RAIN[i] + ',0.85)'; ctx.lineWidth = 10 + d.white * 12;
                ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(cx, cy); ctx.stroke();
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(cx, cy); ctx.stroke();
                ctx.restore();
              }
              CK.star5(ctx, sx, sy, 16 * (0.9 + 0.1 * Math.sin(mm.t * 9 + i)), mm.t * 2 + i, CK.RAIN_HEX[i], INK);
            }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        // ---- he goes up; seven stars come out, one of every colour ----
        if (k.t < 1.2) {
          o.x = U.damp(o.x, d.cx, 6, dt);
          victim(k, dt, m, KNEEL, 10);
          f.x = U.damp(f.x, d.cx - sd * 300, 4, dt); f.y = U.damp(f.y, -150, 3, dt); f.vy = 0; f.onGround = false; f.facing = sd;
          f.pup.set(K.float, 8); f.ghost(0.05);
          const n = Math.min(7, Math.max(0, Math.floor((k.t - 0.3) / 0.11) + 1));
          if (n > d.n) { d.n = n; Au().play('shimmer', 0.5); }
          focus(m, d.cx - sd * 120, -170, 0.95, 3);
          return false;
        }
        d.n = 7;
        // ---- each star fires on them, in order ----
        if (k.t < 2.5) {
          const b = Math.min(7, Math.floor((k.t - 1.2) / 0.16) + 1);
          if (b > d.beams) { d.beams = b; Au().play('laser', 0.5); m.cam.shake(3); }
          d.lift = 90 * U.ease.inOut(span(k, 1.2, 2.4));
          o.y = -d.lift; o.onGround = false; o.vy = 0; o.x = d.cx;
          o.pup.set(K.spread, 6);
          o.kv.sil = '#ffffff'; o.kv.silA = span(k, 1.4, 2.6);
          f.y = -150; f.pup.set(K.point, 10); f.ghost(0.05);
          focus(m, d.cx - sd * 80, -170, 1.0, 3);
          return false;
        }
        // ---- all of them at once, and white ----
        if (k.t < 3.0) {
          d.white = span(k, 2.5, 2.7); o.kv.silA = 1;
          if (at(k, 2.5)) Au().play('prismsweep', 1);
          m.cam.shake(4);
          f.pup.set(K.up, 10);
          return false;
        }
        if (at(k, 3.0)) {
          o.kv.hide = true; d.n = 0; d.beams = 0;
          m.flash('255,255,255', 1); m.cam.shake(12);
          Au().play('boom', 1); Au().play('chime', 1);
          CK.prism(d.cx, -70 - d.lift, 60, 700);
        }
        // ---- a rainbow over everything; he comes down and sits under it ----
        d.bow = span(k, 3.2, 4.6);
        m.gradeT.dark = 0.75 - 0.45 * span(k, 3.0, 4.4);
        if (k.t < 4.2) { f.y = U.damp(f.y, 0, 3, dt); f.pup.set(K.float, 6); if (f.y > -4) f.y = 0; }
        else { f.y = 0; f.onGround = true; f.pup.set(K.sit, 6); }
        if (at(k, 4.9)) say(f.x, -160, 'Again! Again!', '#ffffff', 26);
        focus(m, d.cx - sd * 100, -240, 0.85, 2);
        return k.t >= 6.6;
      },
    },
  };

  // =====================================================================
  // BIRERT — select, wireframe, decimate, delete
  // =====================================================================
  KILLS.birert = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, BK = SL.BirertKit, K = f.def.K, d = k.d, sd = k.sd;
        if (at(k, 0.01)) {
          faceVictim(k); d.sel = 0; d.wire = 0; d.col = 1; d.label = '';
          m.addEnt(new Prop((ctx) => {
            const J = o.pup.J;
            if (d.sel > 0.01) {
              // a selection box with handles, and a little gizmo
              const x0 = o.x - 58, x1 = o.x + 58, y0 = o.y - 150, y1 = o.y + 6;
              ctx.save(); ctx.globalAlpha = d.sel; ctx.strokeStyle = BK.WIRE; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
              ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.setLineDash([]);
              ctx.fillStyle = BK.WIRE; for (const [hx, hy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) ctx.fillRect(hx - 4, hy - 4, 8, 8);
              if (d.label) { ctx.font = '700 14px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeText(d.label, o.x, y0 - 12); ctx.fillText(d.label, o.x, y0 - 12); }
              ctx.restore();
            }
            if (d.wire > 0.01) {
              // their wireframe, collapsing to a point
              const W2 = SL.snapJ(J), c = d.col, hx = J.hip.x, hy = J.hip.y - 20;
              for (const n of ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip']) { W2[n].x = hx + (W2[n].x - hx) * c; W2[n].y = hy + (W2[n].y - hy) * c; }
              W2.s = J.s * Math.max(0.05, c);
              BK.wireJ(ctx, W2, d.wire, BK.WIRE);
            }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        // ---- they go down; he walks over ----
        if (k.t < 0.8) {
          victim(k, dt, m, KNEEL, 10);
          const tx = o.x - sd * 110;
          if (Math.abs(f.x - tx) > 8 && k.t < 0.65) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 300 * dt); SL.walkPose(TMP, k.t * 8); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, K.idle, 10);
          focus(m, (f.x + o.x) / 2, -90, 1.45, 4);
          return false;
        }
        // ---- select ----
        if (k.t < 1.6) {
          if (at(k, 0.85)) { Au().play('click', 1); d.label = 'SELECTED'; }
          d.sel = Math.min(1, d.sel + dt * 8);
          winner(k, dt, m, K.extrude, 12);
          o.pup.set(KNEEL, 8);
          o.kv.sil = BK.WIRE; o.kv.silA = 0.25 + 0.1 * Math.sin(k.t * 12);
          focus(m, (f.x + o.x) / 2, -90, 1.6, 3);
          return false;
        }
        // ---- switch them to wireframe ----
        if (k.t < 2.6) {
          if (at(k, 1.6)) { o.kv.hide = true; d.wire = 1; d.label = 'WIREFRAME'; Au().play('tick', 0.9); Au().play('whirr', 0.5); }
          o.pup.set(KNEEL, 8);
          winner(k, dt, m, K.key, 10);
          focus(m, (f.x + o.x) / 2, -80, 1.7, 3);
          return false;
        }
        // ---- decimate: fewer and fewer polygons, until there's nothing left ----
        if (k.t < 3.5) {
          if (at(k, 2.6)) { d.label = 'DECIMATE'; Au().play('whirr', 1); }
          d.col = 1 - U.ease.in(span(k, 2.7, 3.45));
          if (Math.random() < dt * 20) BK.polys(o.x + U.rand(-30, 30), o.y - U.rand(20, 110) * d.col, 1, 90);
          winner(k, dt, m, K.twist, 10);
          return false;
        }
        if (at(k, 3.5)) { d.wire = 0; d.sel = 0; BK.polys(o.x, o.y - 60, 14, 220); Au().play('click', 1); Au().play('pop', 0.6); }
        winner(k, dt, m, K.idle, 8);
        if (at(k, 3.8)) say(f.x, -165, 'Deleted.', '#e8e9ee', 24);
        focus(m, f.x + sd * 40, -100, 1.35, 3);
        return k.t >= 4.9;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, BK = SL.BirertKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        const S = 260;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.1);
          d.cx = U.clamp(o.x, 380, W - 380); d.vp = 0; d.ang = 0; d.cy = null; d.bar = -1;
          m.addEnt(new Prop((ctx, p, mm) => {
            if (d.vp > 0.01) { mm.cam.screen(ctx); BK.grid(ctx, d.ang, d.vp); mm.cam.world(ctx); }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx) => {
            if (d.prev > 0.01) BK.box3(ctx, d.cx, -S / 2, S, S, S * 0.5, d.prev, true);
            if (d.cy !== null) BK.box3(ctx, d.cx, d.cy - S / 2, S, S, S * 0.5, 1);
            if (d.bar >= 0) {
              const x = d.cx, y = -420, k2 = Math.min(1, d.bar);
              ctx.save(); ctx.fillStyle = 'rgba(20,20,24,0.85)'; ctx.fillRect(x - 140, y, 280, 30);
              ctx.fillStyle = BK.WIRE; ctx.fillRect(x - 135, y + 5, 270 * k2, 20);
              ctx.font = '700 15px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
              ctx.fillText(k2 >= 1 ? 'RENDER COMPLETE' : 'RENDERING... ' + Math.round(k2 * 100) + '%', x, y + 20);
              ctx.restore();
            }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        // ---- into the viewport; the camera starts to orbit ----
        d.ang += dt * (k.t < 2.4 ? 0.25 : k.t < 3.6 ? 0.9 : 0.2);
        if (k.t < 1.0) {
          d.vp = Math.min(1, k.t * 1.6);
          o.x = U.damp(o.x, d.cx, 6, dt);
          victim(k, dt, m, KNEEL, 10);
          o.kv.sil = '#a6a9b1'; o.kv.silA = span(k, 0.2, 0.9) * 0.9;
          f.x = U.damp(f.x, d.cx - sd * 300, 4, dt); f.facing = sd;
          winner(k, dt, m, K.tpose, 8);
          focus(m, d.cx - sd * 100, -150, 0.95, 3);
          return false;
        }
        // ---- a wireframe of a very big cube, right over them ----
        if (k.t < 1.7) {
          if (at(k, 1.0)) { Au().play('click', 1); d.prev = 0.01; }
          d.prev = Math.min(0.9, d.prev + dt * 4);
          o.pup.set(KNEEL, 8);
          winner(k, dt, m, K.summon, 10);
          focus(m, d.cx - sd * 100, -200, 0.85, 3);
          return false;
        }
        // ---- it drops ----
        if (k.t < 2.3) {
          if (at(k, 1.7)) { d.cy = -1100; Au().play('whoosh', 1); }
          d.cy = U.lerp(-1100, 0, U.ease.in(span(k, 1.7, 2.2)));
          o.pup.set(KNEEL, 8);
          winner(k, dt, m, K.summon, 10);
          if (at(k, 2.2)) {
            d.cy = 0; d.prev = 0; o.kv.hide = true;
            m.flash('255,255,255', 0.7); m.cam.shake(14);
            Au().play('boom', 1); Au().play('heavy', 1); Au().play('thunk', 1);
            FX.dust(d.cx - S / 2, 0, 14); FX.dust(d.cx + S / 2, 0, 14);
          }
          focus(m, d.cx - sd * 80, -200, 0.85, 3);
          return false;
        }
        // ---- the camera swings all the way round it; then it renders ----
        if (k.t < 4.0) {
          winner(k, dt, m, K.idle, 8);
          if (k.t > 2.9) { d.bar = span(k, 2.9, 3.9); if (Math.random() < dt * 10) Au().play('tick', 0.4); }
          focus(m, d.cx - sd * 80, -220, 0.85, 2);
          return false;
        }
        if (at(k, 4.0)) {
          d.cy = null;
          BK.polys(d.cx, -S / 2, 50, 600);
          Au().play('shatter', 1); Au().play('click', 1);
          m.flash('255,255,255', 0.5);
        }
        d.vp = Math.max(0, 1 - span(k, 4.6, 5.6));
        if (k.t > 5.0) d.bar = -1;
        winner(k, dt, m, K.tpose, 6);
        if (at(k, 4.5)) say(f.x, -170, 'Saved.', '#e8e9ee', 26);
        focus(m, (f.x + d.cx) / 2, -150, 1.0, 2);
        return k.t >= 6.4;
      },
    },
  };

  // =====================================================================
  // MASQUE — the part of "somebody else" is now taken
  // =====================================================================
  /** SOLILOQUY, for a kill: { x, y, s, dir, a, mood, pose (where it's going), k (how fast) } */
  function curtain(o) { const A = SL.MasqueArt; return Object.assign({ x: 0, y: 0, s: 1, dir: 1, a: 0, ta: 0, t: Math.random() * 5, mood: undefined, p: A.copyPose(A.PO.float), pose: A.PO.float, k: 8, sq: 0 }, o); }
  function curtainMove(q, dt) { q.t += dt; q.a = U.damp(q.a, q.ta, 9, dt); q.sq = U.damp(q.sq, 0, 9, dt); SL.MasqueArt.mixTo(q.p, q.pose, 1 - Math.exp(-q.k * dt)); }
  function curtainDraw(ctx, q, pal) { if (q.a < 0.02) return; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(1 + q.sq * 0.09, 1 - q.sq * 0.07); q.H = SL.MasqueArt.other(ctx, 0, 0, { s: q.s, dir: q.dir, a: Math.min(1, q.a), mood: q.mood, t: q.t, pose: q.p, pal }); ctx.restore(); }
  /** the loser's face, as she'd carve it: blank, in their colours */
  function faceOf(o) { const c = o.def.colors || {}; return { id: 'blank', c: c.main || '#999999', d: c.dark || '#333333', l: c.light || '#ffffff' }; }
  function cutFace(ctx, x, y, r, rot, M, gold) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); for (const d of [-1, 1]) { ctx.strokeStyle = INK; ctx.lineWidth = r * 0.26; ctx.beginPath(); ctx.moveTo(d * r * 0.6, -r * 0.1); ctx.quadraticCurveTo(d * r * 1.2, r * 0.5, d * r * 0.95, r * 1.5); ctx.stroke(); ctx.strokeStyle = gold; ctx.lineWidth = r * 0.13; ctx.stroke(); } SL.MasqueArt.mask(ctx, r, -1, { m: M }); ctx.restore(); }
  KILLS.masque = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, A = SL.MasqueArt, OP = A.PO, K = f.def.K, d = k.d, sd = k.sd, pal = f.def.mqPal || A.PAL;
        if (at(k, 0.01)) {
          faceVictim(k); f.pup.fx.mood = 4; f.pup.fx.open = 1; d.x = U.clamp(o.x, 160, m.arena.width - 160); d.q = curtain({ x: d.x + sd * 26, dir: -sd, s: 1.12 }); d.M = faceOf(o); d.mk = null; d.front = false;
          const mk = (front) => new Prop((ctx) => { if (d.front === front) curtainDraw(ctx, d.q, f.def.mqPal); if (front && d.mk) cutFace(ctx, d.mk.x, d.mk.y, 15, d.mk.r, d.M, pal.gold); }, (p, pdt) => { if (!front) curtainMove(d.q, pdt); if (k.done && k.after > 3) p.dead = true; }, front ? 'front' : 'back'); m.addEnt(mk(false)); m.addEnt(mk(true));
        }
        // ---- it's behind them ----
        if (k.t < 1.25) {
          if (k.t < 0.75) { victim(k, dt, m, KNEEL, 10); o.x = U.damp(o.x, d.x, 6, dt); } else { o.pup.set(PO.look || KNEEL, 9); const q = U.ease.inOut(span(k, 0.75, 1.2)); o.y = -34 * q; o.onGround = false; o.x = U.lerp(o.x, d.x + sd * 24, q); o.kv.sx = o.kv.sy = 1 - 0.3 * q; o.kv.cx = o.x; o.kv.cy = o.y - 58; o.kv.sil = '#0b262c'; o.kv.silA = q * 0.75; }
          f.x = U.damp(f.x, U.clamp(d.x - sd * 165, 60, m.arena.width - 60), 5, dt); winner(k, dt, m, k.t < 0.55 ? K.idle : K.cue, 12);
          if (k.t > 0.2) d.q.ta = 1; if (at(k, 0.6)) { d.q.pose = OP.show; d.q.k = 12; Au().play('whoosh', 0.8); say(f.x, -176, 'You\'re on.', '#ffe6b8', 26); }
          focus(m, d.x - sd * 40, -130, 1.35, 4); return false;
        }
        // ---- and closes ----
        if (k.t < 2.3) {
          if (at(k, 1.25)) { d.front = true; d.q.pose = OP.clapB; d.q.k = 40; } if (at(k, 1.36)) { o.kv.hide = true; m.hitstop = 0.05; m.cam.shake(12); Au().play('clack', 1.3); Au().play('heavy', 0.8); A.paper(d.x, -90, 26, 460, -1, 140); d.q.sq = 1; }
          for (const t of [1.62, 1.82, 2.0]) if (at(k, t)) { d.q.sq = 1; Au().play('thunk', 0.7); m.cam.shake(4); } winner(k, dt, m, K.away, 10); f.facing = sd; focus(m, d.x - sd * 30, -120, 1.45, 4); return false;
        }
        // ---- there was a part going ----
        if (at(k, 2.3)) { d.front = false; d.q.pose = OP.waltz; d.q.k = 9; d.q.mood = 1; Au().play('chime', 0.8); d.mk = { x: d.x, y: -120, r: 0 }; f.pup.fx.mood = 1; }
        const q = U.ease.inOut(span(k, 2.6, 3.05)), J = f.pup.J; if (d.mk) { const H = d.q.H && d.q.H.F ? { x: d.q.x + d.q.H.F.x, y: d.q.y + d.q.H.F.y } : { x: d.x, y: -120 }; d.mk.x = U.lerp(H.x, J.hB.x + sd * 8, q); d.mk.y = U.lerp(H.y + 6, J.hB.y - 6, q) - Math.sin(q * Math.PI) * 60; d.mk.r = q * TAU * -sd + Math.sin(k.t * 5) * 0.06; }
        if (at(k, 3.2)) { say(f.x, -176, 'Thank you. That was lovely.', '#ffe6b8', 24); d.q.pose = OP.bow; d.q.k = 6; Au().play('applause', 0.7); } winner(k, dt, m, k.t < 3.2 ? K.cutin : K.bow, 8); focus(m, (f.x + d.x) / 2, -115, 1.35, 3); return k.t >= 4.5;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, A = SL.MasqueArt, OP = A.PO, MS = A.MOODS, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width, pal = f.def.mqPal || A.PAL;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.62); f.pup.fx.mood = 4; f.pup.fx.open = 1; d.cx = U.clamp(o.x, 460, W - 460); d.M = faceOf(o); d.lamp = 0; d.wh = 0; d.spin = 0; d.mk = null; d.bow = 0;
          d.Q = [0, 1, 2, 3].map((i) => curtain({ x: d.cx + [-330, 330, -165, 165][i], y: 0, s: i < 2 ? 1.25 : 1.05, dir: i % 2 ? -1 : 1, mood: i, ta: 0 })); d.big = curtain({ x: d.cx + 30, y: 30, s: 2.5, dir: -sd, mood: undefined });
          m.addEnt(new Prop((ctx) => {
            if (d.lamp > 0.01) { ctx.save(); ctx.globalAlpha = 0.32 * d.lamp; ctx.fillStyle = '#ffe7ae'; ctx.beginPath(); ctx.moveTo(d.cx - 26, -900); ctx.lineTo(d.cx + 26, -900); ctx.lineTo(d.cx + 128, 0); ctx.lineTo(d.cx - 128, 0); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.75 * d.lamp; ctx.beginPath(); ctx.ellipse(d.cx, 0, 128, 13, 0, 0, TAU); ctx.fill(); ctx.restore(); }
            if (d.wh > 0.01) { ctx.save(); ctx.translate(d.cx, -190); A.wheel(ctx, 470 * d.wh, d.spin, { n: 16, a: pal.cloth, b: pal.clothD, band: pal.gold, hub: pal.gold, lw: 5 }); ctx.restore(); }
            curtainDraw(ctx, d.big, f.def.mqPal); for (const i of [2, 3, 0, 1]) if (!d.shut) curtainDraw(ctx, d.Q[i], f.def.mqPal);
          }, (p, pdt) => { for (const q of d.Q) curtainMove(q, pdt); curtainMove(d.big, pdt); d.spin += pdt * 0.5; if (k.done && k.after > 3) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx) => { if (d.shut) for (const i of [2, 3, 0, 1]) curtainDraw(ctx, d.Q[i], f.def.mqPal); if (d.mk) cutFace(ctx, d.mk.x, d.mk.y, d.mk.s, d.mk.r, d.M, pal.gold); }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        // ---- the lamp finds them ----
        if (k.t < 1.2) {
          victim(k, dt, m, KNEEL, 10); o.x = U.damp(o.x, d.cx, 6, dt); f.x = U.damp(f.x, d.cx - sd * 250, 5, dt); f.facing = sd; winner(k, dt, m, k.t > 0.6 ? K.cue : K.idle, 11); if (at(k, 0.6)) { Au().play('click', 1.2); Au().play('gong', 0.7); } if (k.t > 0.6) d.lamp = Math.min(1, d.lamp + dt * 8); if (at(k, 0.8)) say(f.x, -186, 'From the top.', '#ffe6b8', 28); focus(m, d.cx - sd * 90, -130, 1.2, 4); return false;
        }
        // ---- one at a time, and each of them has something to say ----
        if (k.t < 3.5) {
          winner(k, dt, m, K.away, 9); o.pup.set(Math.floor((k.t - 1.2) / 0.55) % 2 ? PO.hurt : PO.hurt2 || PO.hurt, 9); fall(o, dt, m);
          for (let i = 0; i < 4; i++) { const a = 1.25 + i * 0.55, q = d.Q[i]; if (at(k, a)) { q.ta = 1; q.k = 18; q.pose = [OP.over, OP.wings, OP.pray, OP.waltz][i]; f.pup.fx.mood = i; Au().play('whoosh', 0.6); } if (at(k, a + 0.26)) { q.k = 34; q.pose = [OP.slam, OP.show, OP.weep, OP.upper][i]; FX.ring(d.cx, -70, { r0: 14, r1: 170, life: 0.36, color: MS[i].rgb, w: 9, add: false }); A.paper(d.cx, -70, 18, 520, i, 160); Au().play(['punch', 'zip', 'splash', 'tinkle'][i], 1); m.cam.shake(7); o.pup.snap(i % 2 ? PO.hurt : PO.hurt2 || PO.hurt); } if (at(k, a + 0.5)) { q.k = 8; q.pose = OP.float; } }
          focus(m, d.cx, -150, 0.95, 3); return false;
        }
        // ---- they draw in, like a curtain does ----
        if (k.t < 4.5) {
          if (at(k, 3.5)) { d.shut = true; Au().play('whoosh', 1.1); for (const q of d.Q) { q.pose = OP.waltz; q.k = 10; } f.pup.fx.mood = 4; } const q = U.ease.in(span(k, 3.5, 4.05)); d.Q.forEach((Q, i) => { Q.x = d.cx + [-330, 330, -165, 165][i] * (1 - q * 0.88); }); if (at(k, 4.05)) { o.kv.hide = true; for (const Q of d.Q) { Q.pose = OP.clapB; Q.k = 40; Q.sq = 1; } m.hitstop = 0.06; m.cam.shake(16); Au().play('clack', 1.4); Au().play('heavy', 1.2); Au().play('gong', 1); } winner(k, dt, m, K.charge, 12); focus(m, d.cx, -170, 1.0, 3); return false;
        }
        // ---- there's only one of it, and it's enormous. And there's a new face on the wall ----
        if (at(k, 4.5)) { for (const Q of d.Q) { Q.ta = 0; Q.pose = OP.wings; } d.big.ta = 1; d.big.pose = OP.show; d.big.mood = 1; d.big.k = 7; d.mk = { x: d.cx, y: -90, s: 20, r: 0 }; m.gradeT.dark = 0.3; for (let i = 0; i < 4; i++) A.paper(d.cx + U.rand(-160, 160), -150, 28, 900, i, 300); Au().play('applause', 1.1); Au().play('cheer', 0.7); f.pup.fx.mood = 1; }
        d.wh = Math.min(1, U.ease.outBack(span(k, 4.45, 4.95))); const u = U.ease.out(span(k, 4.5, 5.2)); if (d.mk) { d.mk.y = -90 - 160 * u; d.mk.s = 20 + 34 * u; d.mk.r = Math.sin(k.t * 2.2) * 0.12 * u; } if (Math.random() < 0.6) FX.add({ type: 'petal', x: d.cx + U.rand(-480, 480), y: -620, vx: U.rand(-40, 40), vy: U.rand(90, 200), life: 2.4, size: U.rand(5, 9), rot: Math.random() * 6, vr: U.rand(-6, 6), color: U.pick(MS).rgb, add: false });
        if (at(k, 5.5)) { say(f.x, -186, 'Thank you. Goodnight.', '#ffe6b8', 30); d.big.pose = OP.wings; } winner(k, dt, m, k.t < 5.4 ? K.victory : K.bow, 8); focus(m, U.lerp(f.x, d.cx, 0.7), -265, 0.7, 2.5); return k.t >= 7;
      },
    },
  };

  // =====================================================================
  // DIGBY — rest easy
  // =====================================================================
  KILLS.digby = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, DK = SL.DigbyKit, K = f.def.K, d = k.d, sd = k.sd;
        if (at(k, 0.01)) {
          faceVictim(k); d.hole = 0; d.pile = 0; d.fill = 0; d.st = 0; d.n = -1;
          m.addEnt(new Prop((ctx, p, mm) => {
            if (d.hole > 0.01) { ctx.save(); ctx.fillStyle = DK.DIRT_D; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(d.gx, 4, 56 * d.hole, 10 * d.hole, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
            if (d.pile > 0.01) DK.mound(ctx, d.gx + sd * 100, 30, 26 * d.pile, mm.t);
            if (d.fill > 0.01) DK.mound(ctx, d.gx, 58, 30 * d.fill, mm.t);
            if (d.st > 0.01) DK.stone(ctx, d.gx - sd * 4, -24 * d.fill, 58, ['R.I.P.', o.def.name], d.st);
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'back'));
        }
        // ---- they go down; he comes over, in no hurry ----
        if (k.t < 0.9) {
          victim(k, dt, m, KNEEL, 10);
          d.gx = o.x; f.pup.fx.shovelA = 2.25;
          const tx = o.x - sd * 130;
          if (Math.abs(f.x - tx) > 8 && k.t < 0.8) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 220 * dt); SL.walkPose(TMP, k.t * 7); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, K.lean, 10);
          focus(m, (f.x + o.x) / 2, -80, 1.45, 4);
          return false;
        }
        // ---- three spadefuls, right there ----
        if (k.t < 1.9) {
          o.pup.set(KNEEL, 10);
          const n = Math.floor((k.t - 0.9) / 0.33);
          if (n !== d.n) { d.n = n; Au().play('spade', 1); DK.dirt(d.gx + sd * 40, -10, 10, 160, 380); }
          d.hole = Math.min(1, (k.t - 0.9) / 0.9); d.pile = d.hole;
          winner(k, dt, m, Math.floor(k.t / 0.16) % 2 ? K.dig0 : K.fling, 34);
          f.pup.fx.shovelA = 0;
          focus(m, (f.x + o.x) / 2, -80, 1.5, 4);
          return false;
        }
        // ---- a tap, and in they go ----
        if (k.t < 2.4) {
          winner(k, dt, m, k.t < 2.05 ? K.poke0 : K.poke1, 30);
          f.pup.fx.shovelA = 0;
          if (at(k, 2.05)) { Au().play('clang', 0.6); o.pup.set(PO.launched, 20); }
          if (k.t > 2.05) { o.kv.rot = U.ease.in(span(k, 2.05, 2.3)) * 1.4 * sd; o.kv.cx = o.x; o.kv.cy = o.y; }
          if (at(k, 2.3)) { o.kv.hide = true; DK.dirt(d.gx, -10, 16, 220, 460); Au().play('thunk', 1); m.cam.shake(5); }
          return false;
        }
        // ---- fill it in ----
        if (k.t < 3.4) {
          const n = 10 + Math.floor((k.t - 2.4) / 0.33);
          if (n !== d.n) { d.n = n; Au().play('spade', 0.9); DK.dirt(d.gx, -20, 8, 140, 260); }
          d.fill = Math.min(1, (k.t - 2.4) / 0.9); d.pile = 1 - d.fill; d.hole = 1 - d.fill;
          winner(k, dt, m, Math.floor(k.t / 0.16) % 2 ? K.dig0 : K.fling, 34);
          return false;
        }
        // ---- a stone, and a word ----
        if (at(k, 3.45)) { Au().play('thunk', 1); m.cam.shake(3); }
        d.st = Math.min(1, span(k, 3.45, 3.7));
        winner(k, dt, m, k.t < 3.9 ? K.lean : K.cap, 10);
        f.pup.fx.shovelA = U.damp(f.pup.fx.shovelA || 0, 2.25, 8, dt);
        if (at(k, 3.95)) say(f.x, -170, 'Rest easy.', '#e8d8bc', 26);
        focus(m, (f.x + d.gx) / 2, -90, 1.4, 3);
        return k.t >= 5.0;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, DK = SL.DigbyKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.62, '40,50,90', 0.3); f.pup.fx.shovelA = 2.25;
          d.cx = U.clamp(o.x, 420, W - 420); d.rise = 0; d.st = 0; d.rows = 0;
          const names = SL.Roster.filter((x) => x.id !== f.def.id && x.id !== o.def.id).map((x) => x.name);
          d.names = U.shuffle(names).slice(0, 6);
          m.addEnt(new Prop((ctx, p, mm) => {
            // the row of the others, rising out of the dark behind
            for (let i = 0; i < 6 && d.rows > 0.01; i++) {
              const u = U.clamp(d.rows * 6 - i, 0, 1);
              if (u <= 0) continue;
              const x = d.cx + (i - 2.5) * 130 + (i >= 3 ? 60 : -60);
              DK.stone(ctx, x, 0, 44, ['', d.names[i] || ''], u * 0.55);
            }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx, p, mm) => {
            if (d.rise > 0.01) DK.mound(ctx, o.x, 64, 150 * d.rise, mm.t);
            if (d.st > 0.01) DK.stone(ctx, o.x, -150 * d.rise + 10, 70, ['HERE LIES', o.def.name], d.st);
          }, null, 'front'));
        }
        // ---- night comes down; he lifts the lantern ----
        if (k.t < 1.2) {
          victim(k, dt, m, KNEEL, 10);
          o.x = U.damp(o.x, d.cx, 5, dt);
          f.x = U.damp(f.x, d.cx - sd * 220, 4, dt); f.facing = sd;
          winner(k, dt, m, K.victory, 10);
          if (at(k, 0.4)) { Au().play('bell', 0.7); DK.embers(f.x, -150, 12, 140); }
          focus(m, d.cx - sd * 80, -110, 1.1, 3);
          return false;
        }
        // ---- the earth comes up round them, all by itself ----
        if (k.t < 3.0) {
          o.pup.set(KNEEL, 10);
          d.rise = U.ease.inOut(span(k, 1.2, 2.8));
          if (Math.random() < dt * 20) DK.dirt(o.x + U.rand(-60, 60), -10, 2, 80, 160);
          if (at(k, 1.2)) Au().play('crumble', 0.8);
          if (at(k, 2.4)) Au().play('crumble', 1);
          if (k.t > 2.6) o.kv.hide = true;
          winner(k, dt, m, K.victory, 8);
          focus(m, d.cx - sd * 60, -120, 1.15, 3);
          return false;
        }
        // ---- a stone for them; and one for every other one he's put back ----
        if (k.t < 4.6) {
          if (at(k, 3.0)) { Au().play('thunk', 1); m.cam.shake(5); }
          d.st = Math.min(1, span(k, 3.0, 3.3));
          d.rows = span(k, 3.4, 4.5);
          winner(k, dt, m, K.lean, 8);
          focus(m, d.cx, -150, 0.85, 2);
          return false;
        }
        winner(k, dt, m, K.cap, 8);
        if (at(k, 4.8)) say(f.x, -200, 'That\'s the last of them.', '#e8d8bc', 26);
        if (Math.random() < dt * 4) DK.embers(f.x - sd * 20, -110, 1, 40);
        focus(m, (f.x + d.cx) / 2, -140, 0.95, 2);
        return k.t >= 6.6;
      },
    },
  };

  // =====================================================================
  // MANO — a big hand
  // =====================================================================
  /** the Bearer, lending a hand: its eyes (back layer) and its gloves (front layer) */
  function bearerProps(k, m, d) {
    const A = SL.Bosses && SL.Bosses.art;
    if (!A) return;
    m.addEnt(new Prop((ctx) => {
      if (!(d.ea > 0.01)) return;
      ctx.save(); ctx.globalAlpha = d.ea;
      ctx.translate(d.ex, d.ey); ctx.scale(0.7, 0.7); ctx.translate(-d.ex, -d.ey);
      A.drawEyes(ctx, { t: k.t, phase2: false, gloat: d.gloat || 0, stagT: 0, dying: 0, f: { state: 'idle' }, e: { x: d.ex, y: d.ey, lx: d.lx || 0, ly: d.ly || 0, blink: d.blink === undefined ? 0 : d.blink, flash: 0, glow: d.glow || 0, shake: 0 } });
      ctx.restore();
      if (d.beam > 0.01) {
        ctx.save(); ctx.lineCap = 'round';
        for (const [w, col, al] of [[34, 'rgba(150,120,255,0.35)', 1], [16, '#9678ff', 0.9], [6, '#ffffff', 1]]) {
          ctx.globalAlpha = d.beam * al; ctx.strokeStyle = col; ctx.lineWidth = w * (0.85 + 0.15 * Math.sin(k.t * 40));
          ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(d.ex + s * 52, d.ey); ctx.lineTo(d.bx, d.by); } ctx.stroke();
        }
        ctx.restore();
      }
    }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'back'));
    m.addEnt(new Prop((ctx) => {
      for (const g of d.G) if (g.a > 0.01) A.drawGlove(ctx, { side: g.side, x: g.x, y: g.y, rot: g.rot, pose: g.pose, sc: g.sc || 0.95, alpha: g.a, shake: g.shake || 0, flash: g.flash || 0 }, false);
    }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
  }
  KILLS.mano = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, MK = SL.ManoKit, K = f.def.K, d = k.d, sd = k.sd;
        if (at(k, 0.01)) faceVictim(k);
        // ---- they go down; he walks over, cracking his knuckles ----
        if (k.t < 0.9) {
          victim(k, dt, m, KNEEL, 10);
          const tx = o.x - sd * 84;
          if (Math.abs(f.x - tx) > 8 && k.t < 0.8) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 260 * dt); SL.walkPose(TMP, k.t * 8); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, K.idle, 10);
          MK.glove(f, 'both', 'fist', 1);
          focus(m, (f.x + o.x) / 2, -80, 1.5, 4);
          return false;
        }
        // ---- the glove swells up over them ----
        if (k.t < 1.62) {
          o.pup.set(KNEEL, 30);
          MK.glove(f, 'F', 'fist', 1 + 3.4 * U.ease.out(span(k, 0.9, 1.5)));
          MK.glove(f, 'B', 'open', 1);
          winner(k, dt, m, K.slamUp, 12);
          if (at(k, 0.95)) Au().play('charge', 0.4);
          if (at(k, 1.2)) say(o.x, -170, '...oh no.', '#ffffff', 22);
          focus(m, (f.x + o.x) / 2, -150, 1.15, 4);
          return false;
        }
        // ---- BONK ----
        if (k.t < 2.5) {
          MK.glove(f, 'F', 'fist', k.t < 2.1 ? 4.4 : U.lerp(4.4, 1.3, span(k, 2.1, 2.45)));
          winner(k, dt, m, k.t < 2.1 ? K.slamDn : K.stare, k.t < 1.8 ? 50 : 10);
          if (at(k, 1.7)) {
            o.kv.cx = o.x; o.kv.cy = o.y; o.kv.sx = 1.7; o.kv.sy = 0.22;
            Au().play('boom', 0.8); Au().play('boing', 0.9); m.cam.shake(9); m.flash('255,255,255', 0.3);
            FX.dust(o.x, 0, 14); MK.stars(o.x, -20, 14, 320);
            say(o.x, -150, 'BONK!', '#e9e0ff', 44);
          }
          if (k.t > 1.7) o.pup.set(KNEEL, 30);
          focus(m, (f.x + o.x) / 2, -70, 1.4, 5);
          return false;
        }
        // ---- and he flicks them off the stage ----
        if (k.t < 3.6) {
          if (k.t < 2.75) { MK.glove(f, 'F', 'point', 1.7); winner(k, dt, m, K.point, 20); }
          else { MK.glove(f, 'F', 'open', 1.5); winner(k, dt, m, K.flick, 30); }
          if (at(k, 2.75)) {
            d.vx = sd * 1100; d.vy = -1050; d.fly = true; o.kv.sx = 1; o.kv.sy = 1;
            Au().play('snap', 1); Au().play('boing', 0.7); MK.stars(o.x, o.y - 40, 8, 240);
          }
          if (d.fly && !o.kv.hide) {
            d.vy += 1300 * dt; o.x += d.vx * dt; o.y += d.vy * dt;
            o.kv.rot = (o.kv.rot || 0) + dt * 16 * sd; o.kv.cx = o.x; o.kv.cy = o.y - 50;
            o.pup.set(PO.launched, 20);
            if (k.t > 3.3 || o.y < -900) {
              o.kv.hide = true; Au().play('ching', 0.8);
              FX.add({ type: 'star', x: o.x, y: Math.max(o.y, -520), size: 34, life: 0.6, color: '255,255,255', rot: 0, add: false });
              MK.stars(o.x, Math.max(o.y, -520), 10, 200);
            }
          }
          focus(m, (f.x + o.x) / 2, -180, 1.0, 3);
          return false;
        }
        // ---- a round of applause for them ----
        MK.glove(f, 'both', 'open', 1.25);
        winner(k, dt, m, Math.floor(k.t * 8) % 2 ? K.clapA : K.clapB, 30);
        if (Math.floor(k.t * 8) !== d.cl) { d.cl = Math.floor(k.t * 8); if (d.cl % 2) Au().play('palm', 0.35); }
        if (at(k, 3.7)) say(f.x, -180, 'Big hand for ' + o.def.name + '!', '#e9e0ff', 24);
        focus(m, f.x, -100, 1.3, 3);
        return k.t >= 4.8;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, MK = SL.ManoKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.35);
          d.cx = U.clamp(o.x, 460, W - 460);
          d.ex = d.cx - sd * 40; d.ey = -420; d.ea = 0; d.blink = 1; d.beam = 0;
          d.G = [
            { side: sd, x: d.cx, y: -1000, rot: Math.PI, pose: 'claw', a: 0 },
            { side: -sd, x: d.cx + sd * 700, y: -300, rot: -sd * Math.PI / 2, pose: 'open', a: 0 },
          ];
          bearerProps(k, m, d);
        }
        const G0 = d.G[0], G1 = d.G[1];
        d.lx = U.clamp((o.x - d.ex) / 260, -1, 1); d.ly = U.clamp((o.y - 80 - d.ey) / 260, -1, 1);
        // ---- he asks for a hand; the eyes open over the stage ----
        if (k.t < 1.2) {
          victim(k, dt, m, KNEEL, 10);
          o.x = U.damp(o.x, d.cx, 5, dt);
          f.x = U.damp(f.x, d.cx - sd * 320, 5, dt); f.facing = sd;
          MK.glove(f, 'both', 'open', 1 + k.t);
          winner(k, dt, m, k.t > 0.3 ? K.victory : K.idle, 12);
          if (at(k, 0.3)) { say(f.x, -220, 'A little help?', '#e9e0ff', 30); Au().play('rumble', 0.6); }
          d.ea = span(k, 0.4, 0.9); d.blink = 1 - span(k, 0.8, 1.1);
          focus(m, d.cx - sd * 120, -220, 0.8, 3);
          return false;
        }
        // ---- the claw comes down and takes them up ----
        if (k.t < 2.8) {
          G0.a = Math.min(1, G0.a + dt * 3);
          if (k.t < 1.85) { G0.x = o.x; G0.y = U.lerp(-1000, o.y - 120, U.ease.in(span(k, 1.2, 1.8))); o.pup.set(KNEEL, 30); }
          else {
            if (G0.pose !== 'fist') { G0.pose = 'fist'; Au().play('clack', 1); m.cam.shake(7); MK.stars(o.x, o.y - 60, 10, 260); }
            G0.y = U.lerp(-120, -300, U.ease.inOut(span(k, 1.9, 2.7)));
            o.y = G0.y + 110; o.x = G0.x; o.pup.set(PO.launched, 20);
          }
          winner(k, dt, m, K.point, 14); MK.glove(f, 'F', 'point', 1.5);
          focus(m, d.cx - sd * 60, -230, 0.8, 3);
          return false;
        }
        // ---- the eyes look at them, and light up ----
        if (k.t < 3.9) {
          o.y = G0.y + 110 + Math.sin(k.t * 20) * 2; o.x = G0.x; o.pup.set(PO.launched, 20);
          d.glow = span(k, 2.8, 3.3);
          if (at(k, 3.3)) { Au().play('laser', 1); m.flash('150,120,255', 0.4); }
          d.beam = k.t > 3.3 ? Math.min(1, (k.t - 3.3) * 8) : 0; d.bx = o.x; d.by = o.y - 60;
          if (k.t > 3.3) { o.kv.sil = '#ffffff'; o.kv.silA = Math.min(0.95, (k.t - 3.3) * 2); if (Math.random() < dt * 30) MK.stars(o.x, o.y - 60, 1, 200); m.cam.shake(3); }
          G0.shake = k.t > 3.3 ? 4 : 0;
          winner(k, dt, m, K.stare, 14); MK.glove(f, 'both', 'open', 1.2); f.pup.fx.glow = d.glow;
          focus(m, d.cx, -260, 0.8, 3);
          return false;
        }
        // ---- and both hands: CLAP ----
        if (k.t < 4.6) {
          d.beam = Math.max(0, d.beam - dt * 5); d.glow = Math.max(0, d.glow - dt * 2); f.pup.fx.glow = d.glow;
          G1.a = Math.min(1, G1.a + dt * 5); G0.shake = 0;
          if (k.t < 4.2) {
            G0.pose = 'open'; G0.rot = U.damp(G0.rot, sd * Math.PI / 2, 10, dt);
            G0.x = U.damp(G0.x, o.x - sd * 210, 8, dt); G1.x = U.damp(G1.x, o.x + sd * 210, 8, dt);
            G0.y = U.damp(G0.y, o.y - 60, 8, dt); G1.y = U.damp(G1.y, o.y - 60, 8, dt);
            o.pup.set(PO.launched, 20);
          } else {
            G0.x = U.damp(G0.x, o.x - sd * 60, 40, dt); G1.x = U.damp(G1.x, o.x + sd * 60, 40, dt);
          }
          if (at(k, 4.25)) {
            o.kv.hide = true;
            Au().play('palm', 1); Au().play('boom', 1); m.flash('255,255,255', 0.8); m.cam.shake(14);
            FX.ring(o.x, o.y - 60, { r0: 20, r1: 260, life: 0.4, color: MK.V_RGB, w: 9 });
            MK.stars(o.x, o.y - 60, 40, 560);
            say(o.x, o.y - 240, 'CLAP!', '#ffffff', 56);
          }
          winner(k, dt, m, k.t < 4.2 ? K.clap0 : K.clap1, 24); MK.glove(f, 'both', 'open', 1.4);
          focus(m, d.cx, -240, 0.8, 4);
          return false;
        }
        // ---- the hands wave goodbye; the eyes close ----
        const u = k.t - 4.6;
        G0.rot = U.damp(G0.rot, 0, 4, dt); G1.rot = U.damp(G1.rot, 0, 4, dt);
        G0.x = U.damp(G0.x, d.cx - 240, 3, dt); G1.x = U.damp(G1.x, d.cx + 240, 3, dt);
        G0.y = U.damp(G0.y, -260 + Math.sin(u * 8) * 10, 3, dt); G1.y = U.damp(G1.y, -260 + Math.sin(u * 8 + 1) * 10, 3, dt);
        G0.rot = Math.sin(u * 7) * 0.3; G1.rot = -Math.sin(u * 7) * 0.3;
        d.lx = U.clamp((f.x - d.ex) / 260, -1, 1); d.ly = 0.8;
        if (u > 1.4) { d.blink = Math.min(1, (u - 1.4) * 2.5); d.ea = Math.max(0, 1 - (u - 1.6) * 1.5); for (const g of d.G) { g.a = d.ea; g.y -= 200 * dt; } }
        f.facing = sd;
        if (u < 1.4) { winner(k, dt, m, K.victory, 10); MK.glove(f, 'both', 'open', 1.3); }
        else { winner(k, dt, m, K.bow, 8); MK.glove(f, 'both', 'open', 1.1); }
        if (at(k, 4.8)) say(f.x, -220, 'Thanks, big guy.', '#e9e0ff', 28);
        focus(m, (f.x + d.cx) / 2, -200, 0.85, 2);
        return k.t >= 7.0;
      },
    },
  };

  /** THE COIL, for Piper's kill and finale: d.H is its head, d.tr its trail, d.hole the hole it comes out of */
  function coilProp(k, m, d, layer) {
    const A = SL.Bosses && SL.Bosses.art && SL.Bosses.art.coil;
    if (!A) return;
    const S = [];
    m.addEnt(new Prop((ctx) => {
      if (d.hole > 0.01) { ctx.fillStyle = 'rgba(28,27,31,0.6)'; ctx.beginPath(); ctx.ellipse(d.hx, 2, (d.hr || 90) * d.hole, 12 * d.hole, 0, 0, Math.PI * 2); ctx.fill(); }
      if (d.crack > 0.01) {
        ctx.save(); ctx.strokeStyle = 'rgba(28,27,31,' + (0.3 + 0.5 * d.crack) + ')'; ctx.lineWidth = 3; ctx.beginPath();
        for (let i = -4; i <= 4; i++) { ctx.moveTo(d.hx + i * 12 * d.crack, 0); ctx.lineTo(d.hx + i * 22 * d.crack + Math.sin(i * 7) * 8, -2 + Math.cos(i * 3) * 4); }
        ctx.stroke(); ctx.restore();
      }
      if (!d.tr || d.coilA === 0) return;
      A.drawSerpent(ctx, d.tr.layout(S), { x: d.H.x, y: d.H.y, ang: d.H.ang, jaw: d.H.jaw || 0, tongue: d.H.tongue || 0, eye: d.H.eye || 'open', t: k.t, glow: d.H.glow || 0, flash: 0, s: d.H.s }, { t: k.t });
    }, (p) => { if (k.done && k.after > 3) p.dead = true; }, layer || 'back'));
  }
  /** the whole serpent sinks straight down under the line (its body goes with its head) */
  function sinkCoil(d, dy) {
    d.H.y += dy;
    if (d.tr) for (const p of d.tr.p) p.y += dy;
  }
  KILLS.piper = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, PK = SL.PiperKit, K = f.def.K, d = k.d, sd = k.sd;
        const A = SL.Bosses && SL.Bosses.art && SL.Bosses.art.coil;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.hx = o.x; d.hole = 0; d.crack = 0; d.hr = 70;
          d.H = { x: o.x, y: 320, ang: -Math.PI / 2, jaw: 0 };
          d.tr = A ? new A.Trail(o.x, 320, 0, -1) : null;
          coilProp(k, m, d);
        }
        const push = () => { if (d.tr) d.tr.push(d.H.x, d.H.y); };
        // ---- they go down; she steps back and lifts the pipe ----
        if (k.t < 0.9) {
          victim(k, dt, m, KNEEL, 10);
          const tx = o.x - sd * 260;
          if (Math.abs(f.x - tx) > 8 && k.t < 0.7) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 220 * dt); SL.walkPose(TMP, k.t * 8); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, K.idle, 10);
          focus(m, (f.x + o.x) / 2, -80, 1.4, 4);
          return false;
        }
        // ---- she plays; the floor cracks under them ----
        if (k.t < 1.7) {
          f.pup.fx.play = 1;
          winner(k, dt, m, Math.floor(k.t * 5) % 2 ? K.play : K.sway, 12);
          if (Math.floor(k.t * 6) !== d.nt) { d.nt = Math.floor(k.t * 6); PK.notes(f.x + sd * 40, f.y - 100, 1, 90); m.cam.shake(1 + span(k, 0.9, 1.7) * 3); }
          if (at(k, 0.95)) Au().play('chime', 0.7);
          if (at(k, 1.3)) { say(o.x, -170, '...is the floor humming?', '#ffffff', 22); Au().play('rumble', 0.6); }
          d.crack = span(k, 1.0, 1.6);
          o.pup.set(KNEEL, 30);
          d.H.y = 320; push();
          focus(m, (f.x + o.x) / 2, -120, 1.15, 4);
          return false;
        }
        // ---- up it comes, mouth first, and they're gone ----
        if (k.t < 3.0) {
          f.pup.fx.play = 0;
          if (at(k, 1.7)) { d.crack = 0; Au().play('crumble', 1); Au().play('whoosh', 0.7); FX.dust(d.hx, 0, 16); m.cam.shake(10); }
          d.hole = Math.min(1, (k.t - 1.7) * 6);
          const up = span(k, 1.7, 1.95);
          d.H.ang = -Math.PI / 2 + Math.sin(k.t * 3) * 0.12;
          d.H.jaw = k.t < 1.92 ? 1 : 0;
          if (k.t < 2.45) { d.H.x = d.hx; d.H.y = U.lerp(320, -230, U.ease.out(up)); push(); }
          else sinkCoil(d, 1100 * U.ease.in(span(k, 2.45, 2.95)) * dt * 2);
          if (at(k, 1.92)) {
            o.kv.hide = true;
            Au().play('chomp', 1); m.flash('255,255,255', 0.25);
            say(d.hx, -330, 'GULP.', '#c8f06a', 40);
          }
          winner(k, dt, m, k.t < 2.2 ? K.point : K.idle, 14);
          focus(m, (f.x + o.x) / 2, -170, 1.0, 4);
          return false;
        }
        // ---- the hole closes. A little burp from under the floor ----
        d.hole = Math.max(0, d.hole - dt * 3);
        if (at(k, 3.35)) {
          FX.add({ type: 'glow', x: d.hx, y: -10, vx: 0, vy: -120, life: 0.6, size: 18, size1: 4, color: o.def.style.glowRGB || '200,200,200' });
          Au().play('pop', 0.6); say(d.hx, -90, 'burp', '#c8f06a', 22);
        }
        f.pup.fx.pk = 0.45; f.pup.fx.px = f.x + sd * 50; f.pup.fx.py = f.y - 110; f.pup.fx.pipHold = 0.1; f.pup.fx.pkT = 0.45;
        winner(k, dt, m, k.t < 3.6 ? K.idle : K.bow, 10);
        if (at(k, 3.7)) say(f.x, -190, 'Good boy.', '#d8fff5', 26);
        focus(m, (f.x + d.hx) / 2, -100, 1.2, 3);
        return k.t >= 4.8;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, PK = SL.PiperKit, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width;
        const A = SL.Bosses && SL.Bosses.art && SL.Bosses.art.coil;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.35);
          d.cx = U.clamp(o.x, 520, W - 520);
          d.hx = d.cx + sd * 200; d.hole = 0; d.crack = 0; d.hr = 110;
          d.H = { x: d.hx, y: 420, ang: -Math.PI / 2, jaw: 0 };
          d.tr = A ? new A.Trail(d.hx, 420, 0, -1) : null;
          coilProp(k, m, d);
        }
        const H = d.H, push = () => { if (d.tr) d.tr.push(H.x, H.y); };
        // ---- she plays the tune it always answers ----
        if (k.t < 1.3) {
          victim(k, dt, m, KNEEL, 10);
          o.x = U.damp(o.x, d.cx, 5, dt);
          f.x = U.damp(f.x, d.cx - sd * 330, 5, dt); f.facing = sd;
          f.pup.fx.play = 1;
          winner(k, dt, m, k.t < 0.6 ? K.play : K.playUp, 10);
          if (Math.floor(k.t * 6) !== d.nt) { d.nt = Math.floor(k.t * 6); PK.notes(f.x + sd * 40, f.y - 110, 2, 110); m.cam.shake(1 + k.t * 3); }
          if (at(k, 0.2)) { say(f.x, -230, 'Come up, big one.', '#d8fff5', 30); Au().play('chime', 0.8); Au().play('rumble', 0.6); }
          d.crack = span(k, 0.6, 1.2);
          H.y = 420; push();
          focus(m, d.cx - sd * 80, -200, 0.85, 3);
          return false;
        }
        // ---- THE COIL rises behind them, all the way up, and looks down ----
        if (k.t < 2.7) {
          f.pup.fx.play = 0;
          if (at(k, 1.3)) { d.crack = 0; Au().play('boom', 0.8); Au().play('crumble', 1); FX.dust(d.hx, 0, 20); m.cam.shake(14); m.flash('255,255,255', 0.3); }
          d.hole = Math.min(1, (k.t - 1.3) * 5);
          const u = U.ease.out(span(k, 1.3, 2.1));
          H.x = d.hx + Math.sin(u * 3) * 30 * sd; H.y = U.lerp(420, -560, u);
          H.ang = U.lerp(-Math.PI / 2, sd > 0 ? Math.PI * 0.75 : Math.PI * 0.25, span(k, 1.9, 2.6));
          H.jaw = k.t > 2.3 ? 0.35 : 0; H.tongue = (k.t % 0.7) < 0.2 ? 1 : 0;
          push();
          o.pup.set(KNEEL, 30); o.facing = sd;
          if (at(k, 2.3)) { Au().play('hiss', 1); say(o.x, -170, '...', '#ffffff', 26); }
          winner(k, dt, m, K.victory, 10);
          focus(m, d.cx, -300, 0.62, 3);
          return false;
        }
        // ---- it comes down on them, and takes them up in its jaws ----
        if (k.t < 4.0) {
          const u = U.ease.in(span(k, 2.7, 3.05)), v = U.ease.inOut(span(k, 3.1, 3.9));
          if (k.t < 3.1) { H.x = U.lerp(d.hx, o.x + sd * 30, u); H.y = U.lerp(-470, -90, u); H.jaw = 1; }
          else {
            if (at(k, 3.1)) { Au().play('chomp', 1); m.cam.shake(8); PK.venom(o.x, o.y - 60, 10, 260); say(o.x, -260, 'CHOMP!', '#c8f06a', 40); }
            H.jaw = 0.15; H.x = U.lerp(o.x + sd * 30, d.hx - sd * 120, v); H.y = U.lerp(-90, -600, v);
            o.x = H.x + Math.cos(H.ang) * 70; o.y = H.y + Math.sin(H.ang) * 70 + 60; o.pup.set(PO.launched, 20);
          }
          H.ang = U.damp(H.ang, k.t < 3.1 ? (sd > 0 ? Math.PI * 0.6 : Math.PI * 0.4) : -Math.PI / 2 - sd * 0.3, 6, dt);
          push();
          winner(k, dt, m, K.point, 14);
          focus(m, d.cx, -280, 0.65, 3);
          return false;
        }
        // ---- and dives back under the line with them ----
        if (k.t < 5.0) {
          const u = U.ease.in(span(k, 4.0, 4.5));
          H.ang = U.damp(H.ang, Math.PI / 2 + sd * 0.25, 8, dt);
          H.x = U.lerp(d.hx - sd * 120, d.hx + sd * 160, u); H.y = U.lerp(-600, 380, u);
          push();
          if (H.y < -40) { o.x = H.x + Math.cos(H.ang) * 70; o.y = H.y + Math.sin(H.ang) * 70 + 40; o.pup.set(PO.launched, 20); }
          else if (!o.kv.hide) { o.kv.hide = true; Au().play('boom', 1); Au().play('crumble', 1); FX.dust(H.x, 0, 24); m.cam.shake(16); m.flash('255,255,255', 0.5); }
          if (k.t > 4.5) d.hole = Math.max(0, d.hole - dt * 2);
          winner(k, dt, m, K.idle, 10);
          focus(m, d.cx, -220, 0.7, 3);
          return false;
        }
        // ---- it comes up once more, gently, beside her; she pats it, and it sinks away ----
        const u = k.t - 5.0;
        d.hx = f.x + sd * 150; d.hr = 60;
        d.hole = u < 1.4 ? Math.min(1, u * 4) : Math.max(0, 1 - (u - 1.4) * 3);
        H.ang = -Math.PI / 2 - sd * 0.9; H.jaw = 0; H.tongue = (u % 0.9) < 0.2 ? 1 : 0; H.eye = u > 0.6 && u < 1.2 ? 'shut' : 'open';
        if (u < 1.3) { H.x = d.hx; H.y = U.lerp(260, -120, U.ease.out(Math.min(1, u / 0.5))); push(); }
        else sinkCoil(d, 900 * dt);
        if (at(k, 5.05)) { FX.dust(d.hx, 0, 8); Au().play('crumble', 0.5); }
        if (u < 1.3) { winner(k, dt, m, K.point, 10); if (at(k, 5.6)) say(f.x, -220, 'Thanks, big one.', '#d8fff5', 28); }
        else winner(k, dt, m, K.bow, 8);
        focus(m, f.x + sd * 80, -140, 1.0, 2);
        return k.t >= 7.0;
      },
    },
  };
  // =====================================================================
  // DOODLE — the anvil, and the iris
  // =====================================================================
  /** the screen closes down to a circle (r: its radius on screen) round a point */
  function irisDraw(ctx, m, x, y, r, text) {
    const p = m.cam.toScreen(x, y);
    ctx.save(); m.cam.screen(ctx);
    ctx.fillStyle = '#050407';
    ctx.beginPath(); ctx.rect(-10, -10, 1300, 740); ctx.arc(p.x, p.y, Math.max(0.5, r), 0, TAU, true); ctx.fill('evenodd');
    if (r > 2) { ctx.strokeStyle = 'rgba(244,239,230,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke(); }
    if (text) {
      ctx.font = '900 72px ' + SL.UI.FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f4efe6'; ctx.fillText(text, 640, 360);
    }
    ctx.restore();
  }
  /** CARTOON (for her finale): a puppet of his, made once */
  function toonPup(d) {
    const A = SL.Bosses && SL.Bosses.art && SL.Bosses.art.owner;
    if (!A || !A.def) return null;
    if (!d.pup) { d.pup = new SL.Puppet(A.def, 1); d.pup.snap(A.Q.idle); d.pup.fx.gpF = d.pup.fx.gpB = 'fist'; }
    return d.pup;
  }
  KILLS.doodle = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, sd = k.sd, DK = SL.DoodleKit;
        const A = SL.Bosses && SL.Bosses.art && SL.Bosses.art.owner;
        if (at(k, 0.01)) {
          faceVictim(k);
          d.ax = o.x; d.ay = -1100; d.iris = 1600; d.text = null; d.flag = 0;
          const col = (o.def.style && o.def.style.color) || '#888';
          m.addEnt(new Prop((ctx, p) => {
            if (!A) return;
            if (d.ay > -1000 && !d.gone) {
              const sk = U.clamp((d.ay + 1100) / 1100, 0, 1);
              ctx.fillStyle = 'rgba(28,27,31,' + (0.2 + 0.4 * sk) + ')'; ctx.beginPath(); ctx.ellipse(d.ax, 1, 40 + 40 * sk, 7 + 3 * sk, 0, 0, TAU); ctx.fill();
            }
            if (d.under) {
              // what's left of them, squashed out from under both ends
              ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.ellipse(d.ax, -4, 92, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();
            }
            if (d.flag > 0) {
              ctx.save(); ctx.translate(d.ax + sd * 70, 0); ctx.scale(0.45 * d.flag, 0.45 * d.flag); A.flag(ctx, 0, 0, p.t); ctx.restore();
            }
            if (d.ay > -1000 && !d.gone) A.anvil(ctx, d.ax, d.ay, 0.85);
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
          m.addEnt(new Prop((ctx, p, mm) => { if (d.iris < 1500) irisDraw(ctx, mm, f.x, f.y - 70, d.iris, d.text); }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        // ---- they go down; she steps back and points at the sky ----
        if (k.t < 1.3) {
          victim(k, dt, m, KNEEL, 10);
          d.ax = o.x;
          const tx = o.x - sd * 230;
          if (k.t < 0.6 && Math.abs(f.x - tx) > 8) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 260 * dt); SL.walkPose(TMP, k.t * 8); f.pup.set(TMP, 16); fall(f, dt, m); }
          else { f.pup.fx.gpF = 'point'; winner(k, dt, m, K.point, 12); }
          if (at(k, 0.6)) { Au().play('slide', 1, -1); say(o.x, -180, '...?', '#ffffff', 26); }
          d.ay = k.t < 0.8 ? -1100 : U.lerp(-1100, 0, U.ease.in(span(k, 0.8, 1.3)));
          if (k.t > 0.8) o.pup.set(PO.hurt, 20);
          focus(m, (f.x + o.x) / 2, -120, 1.2, 4);
          return false;
        }
        // ---- CLANG. She walks up and knocks on it ----
        if (k.t < 2.7) {
          if (at(k, 1.3)) {
            d.ay = 0; d.under = true; o.kv.hide = true;
            Au().play('clang', 1); Au().play('land', 1); m.cam.shake(12); FX.dust(d.ax, 0, 16); m.flash('255,255,255', 0.25);
            say(d.ax, -200, 'CLANG!', '#ffffff', 40);
          }
          f.pup.fx.gpF = null;
          const tx = d.ax - sd * 120;
          if (k.t < 1.9 && Math.abs(f.x - tx) > 6) { f.x += Math.sign(tx - f.x) * Math.min(Math.abs(tx - f.x), 220 * dt); SL.walkPose(TMP, k.t * 8); f.pup.set(TMP, 16); fall(f, dt, m); }
          else winner(k, dt, m, (k.t > 2.0 && k.t < 2.1) || (k.t > 2.25 && k.t < 2.35) ? K.knock2 : K.knock, 40);
          if (at(k, 1.8)) say(f.x, -200, 'Anybody home?', '#ffffff', 24);
          if (at(k, 2.05) || at(k, 2.3)) Au().play('clack', 0.8);
          focus(m, (f.x + d.ax) / 2, -90, 1.4, 4);
          return false;
        }
        // ---- a tiny white flag waves from under it ----
        if (k.t < 4.0) {
          d.flag = U.ease.outBack(span(k, 2.75, 3.0));
          if (at(k, 2.75)) Au().play('pop', 0.5);
          winner(k, dt, m, k.t < 3.3 ? K.idle : K.bow, 10);
          if (at(k, 3.3)) say(f.x, -190, 'Thank you, thank you!', '#ffffff', 24);
          focus(m, (f.x + d.ax) / 2, -80, 1.35, 3);
          return false;
        }
        // ---- the picture irises in on her bow: THE END ----
        winner(k, dt, m, K.bow, 8);
        if (k.t < 5.0) d.iris = U.lerp(1500, 0, U.ease.inOut(span(k, 4.0, 4.7)));
        if (at(k, 4.0)) Au().play('slide', 0.8, -1);
        d.text = k.t > 4.7 && k.t < 5.1 ? 'THE END' : null;
        if (k.t >= 5.1) { d.gone = true; d.under = false; d.flag = 0; d.iris = U.lerp(0, 1600, U.ease.in(span(k, 5.1, 5.4))); }
        focus(m, f.x, -100, 1.2, 3);
        return k.t >= 5.4;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width, DK = SL.DoodleKit;
        const A = SL.Bosses && SL.Bosses.art && SL.Bosses.art.owner;
        const pup = toonPup(d), Q = A ? A.Q : {};
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.35);
          d.cx = U.clamp(o.x, 520, W - 520);
          d.hx = d.cx + sd * 200; d.hole = 0; d.iris = 1600; d.text = null;
          d.tx = d.hx; d.ty = 200; d.tf = -sd; d.tmal = 0; d.tnt = null;
          m.addEnt(new Prop((ctx) => {
            if (!A) return;
            A.hole(ctx, d.hx, 70, d.hole);
            if (d.tnt) A.tnt(ctx, d.tnt.x, 0, d.tnt.fuse, k.t);
            if (pup && !d.toonGone) {
              if (d.ty > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-5000, -3000, 10000, 3000); ctx.clip(); pup.draw(ctx, { alpha: 1 }); ctx.restore(); }
              else pup.draw(ctx, { alpha: 1 });
              if (d.tmal > 0.01) {
                const J = pup.J, a = Math.atan2(J.hF.y - J.eF.y, J.hF.x - J.eF.x) + Math.PI / 2;
                A.mallet(ctx, J.hF.x, J.hF.y, a, 0.4 * d.tmal, false);
              }
            }
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'back'));
          m.addEnt(new Prop((ctx, p, mm) => { if (d.iris < 1500) irisDraw(ctx, mm, d.ix || f.x, -90, d.iris, d.text); }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        const toon = (pose, kk) => { if (pup) { pup.set(Q[pose] || Q.idle, kk || 20); pup.place(d.tx, d.ty, d.tf, true); pup.update(dt); } };
        // ---- she snaps her fingers; a hole opens; up he pops ----
        if (k.t < 1.4) {
          victim(k, dt, m, KNEEL, 10);
          o.x = U.damp(o.x, d.cx, 5, dt);
          f.x = U.damp(f.x, d.cx - sd * 300, 5, dt); f.facing = sd;
          winner(k, dt, m, k.t < 0.5 ? K.snap : K.idle, 14);
          if (at(k, 0.3)) { Au().play('clack', 0.9); say(f.x, -230, 'Places, everyone!', '#ffffff', 30); DK.stars(f.pup.J.hF.x, f.pup.J.hF.y, 4, 140); }
          d.hole = U.ease.outBack(span(k, 0.45, 0.7));
          const u = span(k, 0.75, 0.95);
          d.ty = U.lerp(200, 0, U.ease.outBack(u));
          toon(u < 1 ? 'hop' : 'tada', 30);
          if (at(k, 0.75)) { Au().play('pop', 1); DK.poof(d.hx, -40, 8); }
          if (at(k, 0.95)) { say(d.hx, -280, 'TA-DA!', '#ffd45a', 44); Au().play('applause', 0.7); }
          focus(m, d.cx, -150, 0.85, 3);
          return false;
        }
        // ---- two mallets, out of nowhere: BONK, BONK ----
        if (k.t < 2.7) {
          o.pup.set(KNEEL, 30); o.facing = sd;
          const fx = f.pup.fx;
          fx.mal = U.clamp((k.t - 1.45) / 0.1, 0, 1); d.tmal = fx.mal;
          if (at(k, 1.45)) { Au().play('pop', 0.8); Au().play('pop', 0.6, 1); }
          f.x = U.damp(f.x, o.x - sd * 110, 6, dt);
          d.tx = U.damp(d.tx, o.x + sd * 110, 6, dt); d.hole = Math.max(0, d.hole - dt * 2);
          const down = k.t > 2.1;
          winner(k, dt, m, down ? K.malDown : K.malUp, down ? 60 : 20);
          toon(down ? 'slam' : 'up', down ? 60 : 20);
          if (at(k, 2.15)) {
            Au().play('bonk', 1); Au().play('bonk', 0.8); m.cam.shake(14); m.flash('255,255,255', 0.3);
            DK.stars(o.x, o.y - 50, 14, 300); say(o.x, -230, 'BONK! BONK!', '#ffe27a', 44);
            FX.dust(o.x, 0, 12);
          }
          if (k.t > 2.15) { const q = Math.min(1, (k.t - 2.15) / 0.06); o.kv.sx = 1 + 0.8 * q; o.kv.sy = 1 - 0.8 * q; o.kv.cx = o.x; o.kv.cy = o.y; }
          focus(m, o.x, -130, 1.0, 4);
          return false;
        }
        // ---- he leaves something lit beside them; everybody runs ----
        if (k.t < 3.8) {
          const fx = f.pup.fx;
          fx.mal = Math.max(0, 1 - (k.t - 2.7) * 8); d.tmal = fx.mal;
          if (at(k, 2.8)) { d.tnt = { x: o.x + sd * 40, fuse: 1 }; Au().play('fuse', 0.9); say(d.tx, -250, 'Hold this.', '#ffd45a', 28); }
          if (d.tnt) d.tnt.fuse = Math.max(0, 1 - (k.t - 2.8) / 0.9);
          if (k.t > 3.0) {
            f.x = U.damp(f.x, o.x - sd * 420, 5, dt); d.tx = U.damp(d.tx, o.x + sd * 420, 5, dt);
            winner(k, dt, m, K.ears, 20); toon('run', 20); d.tf = sd;
          } else { winner(k, dt, m, K.idle, 14); toon(k.t < 2.9 ? 'toss' : 'hold', 20); }
          focus(m, o.x, -130, 0.85, 3);
          return false;
        }
        // ---- KA-BOOM: they go up, and up, black as soot ----
        if (k.t < 5.0) {
          if (at(k, 3.8)) {
            d.tnt = null;
            Au().play('boom', 1.2); m.cam.shake(22); m.flash('255,240,200', 0.7);
            FX.ring(o.x, o.y - 40, { r0: 20, r1: 320, life: 0.5, color: '255,214,90', w: 12 });
            for (let i = 0; i < 20; i++) FX.add({ type: 'smoke', x: o.x + U.rand(-60, 60), y: U.rand(-140, -10), vx: U.rand(-260, 260), vy: U.rand(-320, -40), drag: 2, life: U.rand(0.8, 1.4), size: U.rand(14, 24), size1: U.rand(34, 54), color: '60,56,58', add: false, alpha: 0.85, layer: 1 });
            say(o.x, -300, 'KA-BOOM!', '#ff9a4a', 54);
            o.kv.sx = 1; o.kv.sy = 1; o.kv.sil = '#1c1b1f'; o.kv.silA = 0.9;
            o.vy = -2400; o.vx = 0; o.y = -20; o.onGround = false;
          }
          if (o.y < -2200) o.kv.hide = true;
          else { o.y += o.vy * dt; o.pup.set(PO.launched, 20); }
          f.facing = U.sign(o.x - f.x) || f.facing; d.tf = U.sign(o.x - d.tx) || d.tf;
          winner(k, dt, m, k.t > 4.0 ? K.point : K.ears, 14); toon(k.t > 4.0 ? 'reachUp' : 'run', 20);
          if (at(k, 4.6)) { Au().play('pop', 0.5); FX.add({ type: 'star', x: o.x, y: -900, size: 30, life: 0.6, color: '255,255,255', rot: 0, add: false }); }
          focus(m, o.x, -200, 0.7, 3);
          return false;
        }
        // ---- they meet in the middle and bow; the picture irises in ----
        const mx = (f.x + d.tx) / 2;
        d.ix = mx;
        f.x = U.damp(f.x, d.cx - sd * 70, 4, dt); d.tx = U.damp(d.tx, d.cx + sd * 70, 4, dt);
        f.facing = sd; d.tf = -sd;
        const near = Math.abs(f.x - (d.cx - sd * 70)) < 20;
        if (!near && k.t < 5.8) { SL.walkPose(TMP, k.t * 8); f.pup.set(TMP, 16); toon('run', 16); }
        else { winner(k, dt, m, k.t < 6.0 ? K.idle : K.bow, 8); toon(k.t < 6.0 ? 'idle' : 'bow', 8); }
        if (at(k, 5.9)) say(d.tx, -260, 'That\'s the show!', '#ffd45a', 30);
        if (k.t < 7.0) d.iris = U.lerp(1500, 0, U.ease.inOut(span(k, 6.2, 6.9)));
        if (at(k, 6.2)) Au().play('slide', 0.8, -1);
        d.text = k.t > 6.9 && k.t < 7.4 ? 'THE END' : null;
        if (k.t >= 7.4) { d.toonGone = true; d.iris = U.lerp(0, 1600, U.ease.in(span(k, 7.4, 7.7))); }
        focus(m, d.cx, -120, 1.0, 3);
        return k.t >= 7.9;
      },
    },
  };
  // =====================================================================
  // TETRA — all four, one after another
  // =====================================================================
  const TET_SEQ = [['fire', 0.3, 'palm1'], ['ice', 0.62, 'cross1'], ['volt', 0.94, 'jab1'], ['earth', 1.26, 'stomp1']];
  KILLS.tetra = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, TK = SL.TetraKit, EL = TK.EL;
        faceVictim(k);
        if (at(k, 0.01)) { d.tint = 0; d.col = null; }
        const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
        let pose = k.t < 0.3 ? K.charge : K.victory;
        for (const [el, t, p] of TET_SEQ) {
          if (k.t >= t - 0.12 && k.t < t + 0.2) pose = K[p];
          if (!at(k, t)) continue;
          TK.burst(el, c0.x, c0.y, 1.6); TK.motes(el, c0.x, c0.y, 10, 240);
          const si = TET_SEQ.findIndex((s) => s[0] === el);
          say(c0.x + (si % 2 ? 80 : -80), c0.y - 110 - si * 22, EL[el].name, EL[el].hex, 30);
          m.cam.shake(6);
          if (el === 'fire') { d.col = EL.fire.hex; d.tint = 0.8; Au().play('fire', 0.9); }
          if (el === 'ice') { o.iced = true; Au().play('freeze', 1); }
          if (el === 'volt') {
            o.iced = false; FX.iceBurst(c0.x, c0.y, 14, 340, 1);
            FX.arc(o.x + U.rand(-30, 30), -800, c0.x, c0.y, { life: 0.25, w: 7, color: EL.volt.rgb, branch: 3 });
            d.col = EL.volt.hex; d.tint = 0.8; Au().play('thunder', 0.9); m.flash('255,240,150', 0.3);
          }
          if (el === 'earth') { d.col = '#8d8478'; d.stone = true; Au().play('quake', 0.9); FX.decal(o.x, 0, 90, 'crack', 8); }
        }
        if (k.t < 1.26) victim(k, dt, m, k.t < 0.94 || k.t > 1.2 ? PO.hurt : WRITHE, 20);
        else fall(o, dt, m);
        if (!d.stone) d.tint = Math.max(0, d.tint - dt * 2.5);
        o.kv.sil = d.col; o.kv.silA = d.stone ? 1 : d.tint;
        winner(k, dt, m, pose, 30);
        // the statue they've become cracks into four colours of dust
        if (at(k, 1.75)) {
          o.kv.hide = true;
          for (const p of bodyPts(o, 6)) FX.rockBurst(p.x, p.y, 5, 420, 0.8);
          for (const el of TK.ORDER) TK.motes(el, o.x, o.y - 70, 8, 300);
          m.flash('255,255,255', 0.3); m.cam.shake(12); Au().play('shatter', 1);
        }
        focus(m, (f.x + o.x) / 2, -100, 1.45, 4);
        return k.t >= 2.6;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width, TK = SL.TetraKit, EL = TK.EL, ORD = TK.ORDER;
        const CORN = { fire: [-1, 0], ice: [1, 0], volt: [-1, -1], earth: [1, -1] };
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.6);
          d.cx = U.clamp(o.x, 460, W - 460);
          d.gh = TK.ghostPups(); d.sq = 0; d.beams = {}; d.white = null; d.tint = 0;
          for (const g of d.gh) { const C = CORN[g.k]; g.x = d.cx + C[0] * 250; g.y = C[1] ? -320 : 0; g.f = -C[0]; }
          m.addEnt(new Prop((ctx, p) => {
            ctx.save();
            if (d.sq > 0) {
              // the square of four
              ctx.globalAlpha = d.sq;
              ctx.strokeStyle = 'rgba(' + TK.W_RGB + ',0.6)'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]);
              ctx.strokeRect(d.cx - 250, -330, 500, 330); ctx.setLineDash([]);
              ctx.globalAlpha = 1;
            }
            for (const g of d.gh) TK.drawGhost(ctx, g);
            // each corner's beam into them
            const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
            for (const g of d.gh) {
              const b = d.beams[g.k];
              if (!b || b <= 0.01) continue;
              const J = g.p.J, hx = J.hF.x, hy = J.hF.y;
              ctx.globalAlpha = Math.min(1, b);
              ctx.lineCap = 'round';
              ctx.strokeStyle = INK; ctx.lineWidth = 18 * b + 6; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(c0.x, c0.y); ctx.stroke();
              ctx.strokeStyle = EL[g.k].hex; ctx.lineWidth = 18 * b; ctx.stroke();
              ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5 * b; ctx.stroke();
            }
            if (d.white) {
              const B = d.white;
              ctx.globalAlpha = B.k;
              ctx.fillStyle = INK; ctx.fillRect(B.x - 6, B.y - 50 * B.k - 6, B.dir * B.len, 100 * B.k + 12);
              ctx.fillStyle = '#ffffff'; ctx.fillRect(B.x, B.y - 50 * B.k, B.dir * B.len, 100 * B.k);
              for (let i = 0; i < 4; i++) {
                ctx.strokeStyle = EL[ORD[i]].hex; ctx.lineWidth = 8;
                ctx.beginPath();
                for (let x = 0; x <= B.len; x += 24) { const y = B.y + Math.sin(x * 0.02 + p.t * 30 + i * 1.57) * 60 * B.k; if (x === 0) ctx.moveTo(B.x, y); else ctx.lineTo(B.x + B.dir * x, y); }
                ctx.stroke();
              }
            }
            ctx.restore();
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        const ghost = (g, pose, x, y, kk) => { g.p.set(pose, kk || 20); g.p.place(x, y, g.f, y >= -2); g.p.update(dt); g.x = x; g.y = y; };
        const idleOf = (g) => (g.p.def.poses && g.p.def.poses.idle) || K.idle;
        const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
        // ---- she steps back; four lights fly to the four corners ----
        if (k.t < 1.2) {
          victim(k, dt, m, KNEEL, 10);
          o.x = U.damp(o.x, d.cx, 5, dt);
          f.x = U.damp(f.x, d.cx - sd * 430, 5, dt); f.facing = sd;
          winner(k, dt, m, k.t < 0.4 ? K.charge : K.spread, 14);
          if (at(k, 0.4)) { Au().play('chime', 1); say(f.x, -240, 'Come on out, all of you.', '#ffffff', 26); }
          d.sq = span(k, 0.5, 0.9);
          for (const g of d.gh) {
            g.a = span(k, 0.6, 1.0) * 0.9;
            ghost(g, idleOf(g), g.x, g.y);
            if (at(k, 0.6)) { const J = f.pup.J; FX.add({ type: 'glow', x: J.head.x, y: J.head.y, vx: (g.x - J.head.x) * 3, vy: (g.y - 100 - J.head.y) * 3, drag: 3, life: 0.4, size: 30, size1: 8, color: EL[g.k].rgb }); }
          }
          focus(m, d.cx - sd * 100, -170, 0.75, 3);
          return false;
        }
        // ---- one by one, each corner fires into them ----
        if (k.t < 3.2) {
          o.vy = 0; o.vx = 0; o.onGround = false;
          o.y = U.damp(o.y, -110, 3, dt);
          o.pup.set(Math.floor(k.t * 7) % 2 ? WRITHE : PO.hurt, 24);
          winner(k, dt, m, K.spread, 12);
          ORD.forEach((el, i) => {
            const g = d.gh.find((q) => q.k === el);
            const t0 = 1.3 + i * 0.4;
            if (at(k, t0)) {
              d.beams[el] = 1.4;
              TK.burst(el, c0.x, c0.y, 1.4);
              say(c0.x, c0.y - 140 - i * 6, EL[el].name + '!', EL[el].hex, 34);
              m.cam.shake(8);
              Au().play(el === 'fire' ? 'fire' : el === 'ice' ? 'freeze' : el === 'volt' ? 'thunder' : 'quake', 1);
              if (el === 'ice') o.iced = true;
              if (el === 'volt') { o.iced = false; FX.iceBurst(c0.x, c0.y, 12, 320, 1); }
              if (el === 'earth') o.stoned = true;
            }
            if (g) ghost(g, k.t >= t0 ? (g.y < -2 ? K.airB : K.palm1) : idleOf(g), g.x, g.y, 30);
            // the beams settle and hold, all four at once
            if (d.beams[el]) d.beams[el] = U.damp(d.beams[el], 0.7, 4, dt);
          });
          if (k.t > 2.6) { d.tint = Math.sin(k.t * 30) * 0.5 + 0.5; o.kv.sil = EL[ORD[Math.floor(k.t * 16) % 4]].hex; o.kv.silA = 0.6 * d.tint; }
          if (Math.random() < dt * 30) { const el = U.pick(ORD); TK.motes(el, c0.x, c0.y, 2, 300); }
          focus(m, d.cx - sd * 60, -180, 0.8, 3);
          return false;
        }
        // ---- the corners come home; she raises both hands ----
        if (k.t < 4.0) {
          const u = span(k, 3.2, 3.7);
          const J = f.pup.J;
          for (const g of d.gh) {
            d.beams[g.k] = Math.max(0, (d.beams[g.k] || 0) - dt * 3);
            const C = CORN[g.k];
            ghost(g, K.float, U.lerp(d.cx + C[0] * 250, J.head.x, U.ease.in(u)), U.lerp(C[1] ? -320 : 0, f.y, U.ease.in(u)), 20);
            g.a = (1 - u) * 0.9;
          }
          d.sq = 1 - u;
          o.y = U.damp(o.y, -20, 4, dt); o.pup.set(PO.hurt2 || PO.hurt, 20);
          o.kv.silA = 0;
          if (at(k, 3.7)) { Au().play('charge', 1.2); m.flash(TK.W_RGB, 0.3); f.pup.flash = 0.1; }
          winner(k, dt, m, k.t < 3.7 ? K.spread : K.prism0, 18);
          focus(m, (f.x + o.x) / 2, -150, 0.85, 3);
          return false;
        }
        // ---- all four as one: white ----
        if (k.t < 4.6) {
          winner(k, dt, m, K.prism1, 60);
          const J = f.pup.J, x = (J.hF.x + J.hB.x) / 2, y = (J.hF.y + J.hB.y) / 2;
          d.white = { x, y, dir: sd, len: 2400, k: Math.min(1, span(k, 4.0, 4.06) * 1.2) };
          if (at(k, 4.0)) {
            Au().play('laser', 1.3); Au().play('boom', 1); m.flash('255,255,255', 0.8); m.cam.shake(26); m.cam.zoomPunch(0.1);
            say(f.x, -280, 'FOUR CORNERS!', '#ffffff', 44);
          }
          if (at(k, 4.15)) {
            o.iced = o.stoned = false; o.kv.hide = true;
            for (const el of ORD) { TK.burst(el, c0.x, c0.y, 2); FX.ring(c0.x, c0.y, { r0: 20, r1: 260 + ORD.indexOf(el) * 60, life: 0.6, color: EL[el].rgb, w: 10 }); }
          }
          focus(m, (f.x + o.x) / 2, -150, 0.85, 4);
          return false;
        }
        // ---- the beam fades; four lights drift up where they stood ----
        if (d.white) { d.white.k = Math.max(0, d.white.k - dt * 2); if (d.white.k <= 0) d.white = null; }
        if (k.t < 5.6 && Math.random() < dt * 14) { const el = U.pick(ORD); FX.add({ type: 'glow', x: c0.x + U.rand(-30, 30), y: U.rand(-140, -20), vx: U.rand(-20, 20), vy: -90, life: 1.0, size: 16, size1: 3, color: EL[el].rgb }); }
        winner(k, dt, m, k.t < 5.0 ? K.prism1 : k.t < 5.7 ? K.idle : K.bow, 10);
        if (at(k, 5.3)) say(f.x, -230, 'Thank you. All of you.', '#ffffff', 26);
        focus(m, f.x, -130, 1.1, 3);
        return k.t >= 6.6;
      },
    },
  };

  // =====================================================================
  // ENTROPY — split, swallowed, rolled
  // =====================================================================
  const ENT_RED = '#ff2a6d', ENT_CYAN = '#22e5ff';
  /** the victim drawn as a red and a cyan copy, sep pixels apart, shrunk toward (tx, ty) by s */
  function rgbCopies(ctx, o, sep, a, s, tx, ty, rot) {
    for (const [col, dx] of [[ENT_RED, sep], [ENT_CYAN, -sep]]) {
      ctx.save();
      if (s !== 1) { ctx.translate(tx, ty); ctx.rotate(rot || 0); ctx.scale(s, s); ctx.translate(-tx, -ty); }
      ctx.translate(dx, 0);
      o.pup.draw(ctx, { sil: col, alpha: a });
      ctx.restore();
    }
  }
  KILLS.entropy = {
    kill: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, sd = k.sd, EK = SL.EntropyKit;
        faceVictim(k);
        if (at(k, 0.01)) {
          d.sep = 0; d.copyA = 0; d.tear = 0; d.suck = 0; d.die = null;
          m.addEnt(new Prop((ctx, p) => {
            const tx = d.tx || o.x, ty = o.y - 80;
            if (d.tear > 0.01) {
              const pts = EK.ripPts(tx, ty, 300, 46 * d.tear, 3, p.t);
              EK.invertClip(ctx, pts, 'invert(1) hue-rotate(' + Math.round(p.t * 240) + 'deg)');
              ctx.save(); ctx.lineJoin = 'round';
              for (const [col, dx] of [[EK.RED, -4], [EK.CYAN, 4], ['255,255,255', 0]]) {
                ctx.strokeStyle = 'rgba(' + col + ',0.9)'; ctx.lineWidth = dx ? 3 : 2;
                ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q[0] + dx, q[1]) : ctx.moveTo(q[0] + dx, q[1]))); ctx.closePath(); ctx.stroke();
              }
              ctx.restore();
            }
            if (d.copyA > 0.01) rgbCopies(ctx, o, d.sep, d.copyA, 1 - d.suck, tx, ty, d.suck * 2.4 * sd);
            if (d.die) EK.drawDie(ctx, d.die.x, d.die.y, 18, d.die.rot, d.die.face, d.die.glow);
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        // ---- a flick of the wrist: they come apart into red and cyan ----
        if (k.t < 0.9) {
          victim(k, dt, m, k.t < 0.3 ? PO.hurt : WRITHE, 20);
          winner(k, dt, m, k.t < 0.25 ? K.flick : K.flick2, 30);
          if (at(k, 0.3)) { Au().play('crackle', 1); Au().play('teleport', 0.7); EK.chroma(o.x, o.y - 70, 18, 340); m.cam.shake(8); }
          d.sep = 70 * U.ease.out(span(k, 0.3, 0.9));
          d.copyA = span(k, 0.3, 0.45) * 0.9;
          o.kv.alpha = 1 - span(k, 0.3, 0.55);
          o.kv.shake = k.t > 0.3 ? 1.2 : 0;
          d.tx = o.x;
          focus(m, (f.x + o.x) / 2, -110, 1.45, 4);
          return false;
        }
        // ---- the noise tears open behind them and drinks them in ----
        if (k.t < 1.9) {
          winner(k, dt, m, k.t < 1.5 ? K.rip1 : K.rip0, 20);
          if (at(k, 0.9)) { Au().play('slice', 1); Au().play('hiss', 0.8); m.flash('255,42,109', 0.2); }
          d.tear = k.t < 1.6 ? U.ease.outBack(span(k, 0.9, 1.05)) : 1 - span(k, 1.6, 1.8);
          d.suck = U.ease.in(span(k, 1.05, 1.6));
          d.sep = 70 * (1 - d.suck);
          d.copyA = 0.9 * (1 - span(k, 1.45, 1.6));
          if (at(k, 1.8)) { o.kv.hide = true; m.flash('255,255,255', 0.5); m.cam.shake(14); EK.chroma(d.tx, o.y - 80, 26, 420); Au().play('shatter', 0.9); }
          focus(m, (f.x + d.tx) / 2, -120, 1.4, 4);
          return false;
        }
        // ---- something falls out of the sky where they were; he reads it ----
        if (at(k, 1.95)) { d.die = { x: d.tx, y: -760, vy: 0, rot: 0, face: 1, glow: 0, b: 0 }; Au().play('dice', 0.8); }
        const D = d.die;
        if (D) {
          if (D.b < 2) {
            D.vy += 3200 * dt; D.y += D.vy * dt; D.rot += dt * 14 * sd; D.face = 1 + (Math.floor(k.t * 18) % 6);
            if (D.y >= -18) { D.y = -18; D.vy = -D.vy * 0.35; D.b++; Au().play('clack', 0.7); FX.dust(D.x, 0, 4); if (D.b >= 2) { D.rot = 0; D.face = 6; D.glow = 1; EK.chroma(D.x, -20, 12, 260); Au().play('jackpot', 0.6); } }
          }
        }
        winner(k, dt, m, k.t < 2.5 ? K.idle : K.shrug, 12);
        if (at(k, 2.6)) say(f.x, -220, 'Six. Of course.', '#ffffff', 24);
        focus(m, (f.x + d.tx) / 2, -100, 1.4, 3);
        return k.t >= 3.3;
      },
    },
    finale: {
      update(k, dt, m) {
        const f = k.f, o = k.o, K = f.def.K, d = k.d, sd = k.sd, W = m.arena.width, EK = SL.EntropyKit;
        if (at(k, 0.01)) {
          faceVictim(k); epicStart(k, m, 0.5);
          d.cx = U.clamp(o.x, 480, W - 480);
          d.crack = 0; d.spread = 0; d.void = 0; d.rs = 0; d.trees = null; d.treeT = 0; d.spin = 0;
          d.rib = EK.newRibbons(4);
          // the screen's pieces: two rings of jagged wedges around the victim (in fractions of the screen's diagonal)
          d.sh = [];
          let r = 7;
          const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
          const N = 9;
          const cuts = []; for (let i = 0; i < N; i++) cuts.push((i + rnd() * 0.6) / N * TAU);
          for (let ring = 0; ring < 2; ring++) {
            for (let i = 0; i < N; i++) {
              const a0 = cuts[i] + ring * 0.3, a1 = cuts[(i + 1) % N] + (i === N - 1 ? TAU : 0) + ring * 0.3;
              const r0 = ring ? 0.17 + rnd() * 0.04 : 0, r1 = ring ? 1.2 : 0.17 + rnd() * 0.04;
              const am = (a0 + a1) / 2;
              const pts = [];
              if (r0 > 0) { pts.push([Math.cos(a0) * r0, Math.sin(a0) * r0]); pts.push([Math.cos(am) * r0 * 1.06, Math.sin(am) * r0 * 1.06]); } else pts.push([0, 0]);
              pts.push([Math.cos(a1) * r0, Math.sin(a1) * r0]);
              pts.push([Math.cos(a1) * r1, Math.sin(a1) * r1]);
              pts.push([Math.cos(am) * r1 * 0.97, Math.sin(am) * r1 * 0.97]);
              pts.push([Math.cos(a0) * r1, Math.sin(a0) * r1]);
              if (r0 > 0) { /* closed by the first point */ } else pts.push([0, 0]);
              const dist = (ring ? 0.05 : 0.12) + rnd() * 0.05;
              d.sh.push({ pts, dx: Math.cos(am) * dist, dy: Math.sin(am) * dist, rot: (rnd() - 0.5) * (ring ? 0.25 : 0.9), inv: (i + ring) % 2 === 0, hue: rnd() * 360 });
            }
          }
          m.addEnt(new Prop((ctx, p) => {
            if (!ctx.getTransform || (d.crack <= 0.01 && d.void <= 0.01)) return;
            const M = ctx.getTransform(), c = M.transformPoint({ x: d.cx, y: -150 });
            const cv = ctx.canvas, R = Math.hypot(cv.width, cv.height);
            const buf = d.spread > 0.001 ? EK.snapshot(ctx) : null;
            // behind the world: nothing at all, and the attractor
            if (d.void > 0.01) {
              ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
              ctx.globalAlpha = d.void; ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, cv.width, cv.height);
              ctx.restore();
              EK.drawRibbons(ctx, d.rib, d.cx, -150, d.rs, d.spin, d.void, 7, true);
            }
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
            for (const s of d.sh) {
              const sp = d.spread;
              ctx.save();
              ctx.translate(c.x + s.dx * R * sp, c.y + s.dy * R * sp);
              ctx.rotate(s.rot * sp + (sp > 0.5 ? Math.sin(p.t * 1.3 + s.hue) * 0.05 * sp : 0));
              ctx.beginPath();
              s.pts.forEach((q, i) => (i ? ctx.lineTo(q[0] * R, q[1] * R) : ctx.moveTo(q[0] * R, q[1] * R)));
              ctx.closePath();
              if (buf) {
                ctx.save(); ctx.clip();
                if (s.inv && sp > 0.05) ctx.filter = 'invert(1) hue-rotate(' + Math.round(s.hue + p.t * 90) + 'deg)';
                ctx.drawImage(buf, -c.x, -c.y);
                ctx.restore();
              }
              ctx.globalAlpha = Math.max(d.crack, sp > 0 ? 1 : 0);
              ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
              ctx.globalAlpha *= 0.6;
              ctx.strokeStyle = ENT_RED; ctx.lineWidth = 2; ctx.translate(-2, 0); ctx.stroke();
              ctx.strokeStyle = ENT_CYAN; ctx.translate(4, 0); ctx.stroke();
              ctx.restore();
            }
            ctx.restore();
            // the two of them, floating over all of it
            if (d.void > 0.01) {
              if (!o.kv.hide) o.draw(ctx);
              if (d.copyA > 0.01) rgbCopies(ctx, o, d.sep, d.copyA, 1, o.x, o.y - 60, 0);
              f.draw(ctx);
            }
            if (d.trees) for (let i = 0; i < d.trees.length; i++) EK.drawTree(ctx, d.trees[i], U.clamp(d.treeT / 0.4, 0, 1), d.treeT < 0.6 ? 1 : Math.max(0, 1 - (d.treeT - 0.6) / 0.7), i * 60 + d.treeT * 200);
          }, (p) => { if (k.done && k.after > 3) p.dead = true; }, 'front'));
        }
        const C = { x: d.cx, y: -150 };
        EK.stepRibbons(d.rib, dt * (k.t > 2 && k.t < 4.3 ? 1.6 : 0.8), 90);
        d.spin += dt * (k.t < 4.3 ? 0.6 : 0.2);
        // ---- he reaches up and the picture cracks ----
        if (k.t < 1.0) {
          victim(k, dt, m, KNEEL, 10);
          o.x = U.damp(o.x, d.cx, 5, dt);
          f.x = U.damp(f.x, d.cx - sd * 320, 5, dt); f.facing = sd;
          winner(k, dt, m, k.t < 0.35 ? K.idle : K.reach, 14);
          if (at(k, 0.35)) { Au().play('crackle', 1); say(f.x, -240, 'Let\'s see what\'s underneath.', '#ffffff', 26); }
          d.crack = U.ease.out(span(k, 0.45, 0.9));
          if (at(k, 0.6)) { Au().play('shard', 0.9); m.cam.shake(6); }
          focus(m, d.cx - sd * 120, -150, 0.95, 3);
          return false;
        }
        // ---- the world falls apart into inside-out pieces; under it is nothing ----
        if (k.t < 2.0) {
          if (at(k, 1.0)) { Au().play('shatter', 1.4); Au().play('boom', 0.6); m.flash('255,255,255', 0.6); m.cam.shake(20); }
          d.spread = U.ease.out(span(k, 1.0, 1.6));
          d.void = span(k, 1.0, 1.3);
          d.rs = U.lerp(0, 13, U.ease.out(span(k, 1.0, 1.8)));
          o.vy = 0; o.vx = 0; o.onGround = false;
          o.x = U.damp(o.x, C.x, 4, dt); o.y = U.damp(o.y, -100, 3, dt);
          o.pup.set(PO.hurt2 || PO.hurt, 20);
          winner(k, dt, m, K.reach, 14);
          focus(m, d.cx - sd * 60, -160, 0.9, 3);
          return false;
        }
        // ---- the attractor whips through them; they lose their colours ----
        if (k.t < 3.7) {
          o.x = U.damp(o.x, C.x, 4, dt); o.y = U.damp(o.y, -100 + Math.sin(k.t * 3) * 12, 3, dt);
          o.pup.set(Math.floor(k.t * 8) % 2 ? WRITHE : PO.hurt, 26);
          winner(k, dt, m, Math.floor(k.t * 2) % 2 ? K.spin1 : K.float, 12);
          for (const t of [2.1, 2.5, 2.9, 3.2, 3.45]) {
            if (!at(k, t)) continue;
            EK.chroma(o.x, o.y - 70, 14, 360); Au().play('crackle', 0.9); m.cam.shake(9);
            d.sep = 40; o.kv.shake = 1.5;
          }
          d.sep = Math.max(0, (d.sep || 0) - dt * 120); d.copyA = d.sep > 1 ? 0.8 : 0;
          o.kv.sil = Math.floor(k.t * 14) % 2 ? ENT_RED : ENT_CYAN; o.kv.silA = 0.25 + 0.5 * span(k, 2.0, 3.6);
          if (at(k, 2.3)) say(C.x, -380, 'Order is a rumour.', '#ffffff', 30);
          focus(m, d.cx - sd * 40, -170, 0.85, 3);
          return false;
        }
        // ---- they collapse to a single point ----
        if (k.t < 4.4) {
          const u = U.ease.in(span(k, 3.7, 4.3));
          o.kv.shake = 0; o.kv.sil = '#ffffff'; o.kv.silA = u;
          o.kv.sx = o.kv.sy = 1 - 0.96 * u; o.kv.rot = u * 6 * sd; o.kv.cx = o.x; o.kv.cy = o.y - 60;
          d.rs = 13 * (1 - 0.7 * u);
          if (at(k, 3.7)) Au().play('charge', 1.2);
          winner(k, dt, m, K.anchor || K.reach, 18);
          focus(m, o.x, -160, 0.9 + 0.5 * u, 4);
          return false;
        }
        // ---- and the point blooms into a fractal ----
        if (at(k, 4.4)) {
          o.kv.hide = true; d.treeT = 0;
          const x = o.x, y = o.y - 60;
          d.trees = []; for (let i = 0; i < 6; i++) d.trees.push(EK.fractalTree(x, y, i * TAU / 6 + 0.2, 420, 6, 0.62, 11 + i * 7));
          m.flash('255,255,255', 1); m.impact(x, y, 0.14); m.cam.shake(30); m.cam.zoomPunch(0.12);
          EK.chroma(x, y, 40, 700);
          FX.ring(x, y, { r0: 10, r1: 520, life: 0.6, color: EK.RED, w: 10 }); FX.ring(x, y, { r0: 10, r1: 470, life: 0.6, color: EK.CYAN, w: 8 });
          Au().play('boom', 1.3); Au().play('jackpot', 0.8);
          say(x, -290, 'CHAOS.', '#ffffff', 64);
        }
        d.treeT += dt;
        // ---- the world snaps back together, minus one ----
        d.spread = 1 - U.ease.inOut(span(k, 5.0, 5.7));
        d.void = 1 - span(k, 5.2, 5.7);
        d.rs = 13 * 0.3 * (1 - span(k, 4.4, 5.2));
        d.crack = 1 - span(k, 5.8, 6.4);
        if (at(k, 5.7)) { Au().play('clack', 1); m.cam.shake(6); }
        winner(k, dt, m, k.t < 5.0 ? K.float : k.t < 6.0 ? K.idle : K.shrug, 10);
        if (at(k, 6.1)) say(f.x, -230, 'Huh. Didn\'t see that coming.', '#ffffff', 24);
        focus(m, (f.x + C.x) / 2, -140, 1.0, 3);
        return k.t >= 7.2;
      },
    },
  };

  function puff(x, y) {
    for (let i = 0; i < 18; i++) FX.add({ type: 'smoke', x: x + U.rand(-30, 30), y: y + U.rand(-60, 60), vx: U.rand(-120, 120), vy: U.rand(-160, 20), drag: 2, life: U.rand(0.7, 1.2), size: 14, size1: 40, color: '236,232,224', add: false, alpha: 0.8, layer: 1 });
    for (let i = 0; i < 12; i++) FX.add({ type: 'star', x: x + U.rand(-50, 50), y: y + U.rand(-70, 70), size: U.rand(12, 22), life: U.rand(0.3, 0.5), color: '255,226,120', rot: Math.random() * 6, add: false });
  }
})();
