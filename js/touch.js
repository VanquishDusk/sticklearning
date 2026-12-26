/* Stick Legends — touch controls for playing a fighter on a phone or tablet.
   A floating thumbstick on the left (push to move, pull down to guard, flick up to jump) and buttons on
   the right: ATTACK, JUMP, DASH, the fighter's abilities (with their cooldowns) and the ultimate.
   They press the same buttons the keyboard does (f.in), so every fighter keeps exactly the same kit. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;

  const STICK = { r: 62, dead: 20, guard: 34, flick: 42 };
  // the right-thumb buttons, round ATTACK (virtual 1280x720)
  const AX = 1160, AY = 610;
  const at = (deg, r) => ({ x: AX + Math.cos((deg * Math.PI) / 180) * r, y: AY + Math.sin((deg * Math.PI) / 180) * r });
  function buttons(f) {
    const B = [
      Object.assign({ id: 'attack', r: 58, label: 'J', sub: 'HIT' }, at(0, 0)),
      Object.assign({ id: 'jump', r: 40, label: 'W', sub: 'JUMP' }, at(180, 122)),
      Object.assign({ id: 'dash', r: 35, label: 'K', sub: 'DASH' }, at(236, 118)),
    ];
    const n = f ? f.cds.length : 5;
    for (let i = 0; i < n; i++) {
      const a = n > 1 ? 200 + (88 * i) / (n - 1) : 245;
      B.push(Object.assign({ id: 'ab', i, r: 31, label: SL.Play.LABEL.ab[i] }, at(a, 186)));
    }
    B.push({ id: 'ult', r: 34, x: 1222, y: 338, label: SL.Play.LABEL.ult, sub: 'ULT' });
    return B;
  }

  const SHOP_J = { id: 'attack', r: 60, x: 1172, y: 530, label: 'J', sub: 'USE' };

  const T = (SL.Touch = {
    stick: null, // { id, x0, y0, x, y, flicked }
    held: Object.create(null), // touch id -> button
    anim: Object.create(null), // button key -> { down, up } times
    q: [],
    mx: 0, down: false, up: false,

    /** the match a touch would control right now (null: touches are ordinary taps) */
    match() {
      const s = SL.Game && SL.Game.scene, m = s && s.match;
      if (!m || !m.player || m.paused || (m.room && m.room.open) || !SL.Input.touchMode) return null;
      if (m.phase !== 'fight' && m.phase !== 'ult' && m.phase !== 'intro') return null;
      return m;
    },
    on() { return !!this.match(); },
    /** THE ENGINEER's workshop, while it's you building in it: the stick walks (and cranks), J picks up and works */
    shop() {
      const s = SL.Game && SL.Game.scene, m = s && s.match, S = m && m.phase === 'build' && m.shop;
      return S && !S.cpu && !S.over && !m.paused && SL.Input.touchMode ? S : null;
    },
    hit(p, f) {
      for (const b of buttons(f)) if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 10) return b;
      return null;
    },
    /** a finger came down: true if the controls take it (so it isn't also a tap on the screen) */
    start(id, p) {
      const S = this.shop();
      // CHEF's kitchen: the whole screen's the button (his menu, and SKIP, stay ordinary taps)
      if (S && S.tapAll) { if (S.stage === 'menu' || (p.x > 1070 && p.y > 655)) return false; this.held[id] = { id: 'attack', x0: p.x }; this.press('attack'); return true; }
      if (S) {
        // the tools and DONE along the bottom stay ordinary taps
        if (p.y < 170 || (p.y > 626 && p.x > 460)) return false;
        if (Math.hypot(p.x - SHOP_J.x, p.y - SHOP_J.y) < SHOP_J.r + 24) {
          this.held[id] = SHOP_J; this.anim.attack0 = { down: performance.now(), up: 0 }; this.press('attack');
        } else if (p.x < 700 && !this.stick) { this.stick = { id, x0: p.x, y0: p.y, x: p.x, y: p.y, flicked: false }; this.read(); }
        return true;
      }
      const m = this.match();
      if (!m) return false;
      // the pause and speed buttons stay ordinary taps
      if (p.y < 170 && Math.abs(p.x - 665) < 70) return false;
      if (m.room && p.y < 200 && Math.abs(p.x - 640) < 170) return false;
      // a screen of their own is up: whatever you touch is a tap on that
      const scr = m.player.def.screen;
      if (scr && scr.on(m.player) && scr.tap(m.player, p)) return true;
      const b = this.hit(p, m.player);
      if (b) {
        this.held[id] = b;
        this.anim[b.id + (b.i || 0)] = { down: performance.now(), up: 0 };
        this.press(b.id, b.i);
        return true;
      }
      if (p.x < 640 && p.y > 200 && !this.stick) {
        this.stick = { id, x0: p.x, y0: p.y, x: p.x, y: p.y, flicked: false };
        this.read();
        return true;
      }
      return p.y > 200; // a stray touch in the play area does nothing
    },
    move(id, p) {
      const h = this.held[id]; if (h && h.x0 !== undefined) { if (Math.abs(p.x - h.x0) > 46) { this.swipe = Math.sign(p.x - h.x0); h.x0 = p.x; } return; }
      const s = this.stick;
      if (s && s.id === id) {
        s.x = p.x; s.y = p.y;
        // the base follows a thumb that drags too far, so the stick never runs out of room
        const dx = s.x - s.x0, dy = s.y - s.y0, d = Math.hypot(dx, dy), R = STICK.r * 1.25;
        if (d > R) { s.x0 = s.x - (dx / d) * R; s.y0 = s.y - (dy / d) * R; }
        this.read();
      }
    },
    end(id) {
      if (this.stick && this.stick.id === id) { this.stick = null; this.read(); }
      const b = this.held[id];
      if (b) { const a = this.anim[b.id + (b.i || 0)]; if (a) a.up = performance.now(); }
      delete this.held[id];
    },
    reset() { this.stick = null; this.held = Object.create(null); this.q.length = 0; this.read(); },
    read() {
      const s = this.stick;
      if (!s) { this.mx = 0; this.down = false; this.up = false; return; }
      const dx = s.x - s.x0, dy = s.y - s.y0;
      this.mx = Math.abs(dx) > STICK.dead ? Math.sign(dx) : 0;
      this.down = dy > STICK.guard && dy > Math.abs(dx) * 0.7;
      this.up = dy < -STICK.flick && -dy > Math.abs(dx) * 0.7;
      // a flick up is a jump (once per flick: bring the stick back down to jump again)
      if (this.up && !s.flicked) { s.flicked = true; this.press('jump'); }
      if (dy > -STICK.flick * 0.5) s.flicked = false;
    },
    press(a, i) {
      this.q.push({ a, i, t: performance.now() });
      if (this.q.length > 12) this.q.shift();
    },

    /** the controls over the workshop */
    drawShop(ctx, S) { if (!S.tapAll) this.paint(ctx, { player: S.f }, [SHOP_J], 'WALK · ▲ ▼ PICK A JOB'); },
    draw(ctx, m) { this.paint(ctx, m); },
    paint(ctx, m, only, tip) {
      const f = m.player;
      ctx.save();
      ctx.lineWidth = 3;
      // the stick: where the thumb is, or a ghost of one where it usually goes
      const s = this.stick, bx = s ? s.x0 : 190, by = s ? s.y0 : 560;
      ctx.globalAlpha = s ? 0.6 : 0.3;
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.strokeStyle = SL.INK;
      ctx.beginPath(); ctx.arc(bx, by, STICK.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = s ? 0.35 : 0.2;
      ctx.beginPath(); ctx.moveTo(bx - STICK.r, by + STICK.guard); ctx.lineTo(bx + STICK.r, by + STICK.guard); ctx.stroke();
      let kx = bx, ky = by;
      if (s) { const dx = s.x - s.x0, dy = s.y - s.y0, d = Math.hypot(dx, dy) || 1, k = Math.min(d, STICK.r) / d; kx = bx + dx * k; ky = by + dy * k; }
      ctx.globalAlpha = s ? 0.85 : 0.35;
      ctx.fillStyle = this.down ? '#77726a' : f.def.colors.main;
      ctx.beginPath(); ctx.arc(kx, ky, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (!s) {
        ctx.globalAlpha = 0.5; ctx.fillStyle = SL.INK; ctx.textAlign = 'center';
        ctx.font = '700 12px ' + SL.UI.FONT2;
        ctx.fillText(tip || 'MOVE · ▼ GUARD · ▲ JUMP', bx, by + STICK.r + 20);
      }
      // the buttons
      const now = performance.now();
      for (const b of only || buttons(f)) {
        const pushed = Object.values(this.held).some((h) => h.id === b.id && h.i === b.i) || false;
        let ready = true, cd = 0, ab = null, col = '#fff', used = false;
        if (b.id === 'ab') { ab = f.def.abilities[b.i]; cd = f.cds[b.i]; ready = cd <= 0 && !(f.abLock && f.abLock[b.i]); }
        if (b.id === 'ult') { ab = f.def.ultimate; used = f.ultUsed; ready = f.ultUnlocked() && !used && f.phaseOk !== false; }
        if (b.id === 'attack') col = f.def.colors.main;
        if (b.id === 'ult' && ready) col = f.def.colors.main;
        ctx.save();
        ctx.translate(b.x, b.y);
        const an = this.anim[b.id + (b.i || 0)];
        let k = 1, ring = -1;
        if (an) {
          const sd = (now - an.down) / 1000, su = an.up ? (now - an.up) / 1000 : -1;
          if (pushed) k = 1 - 0.14 * Math.min(1, sd / 0.05);
          else if (su >= 0 && su < 0.3) k = 1 + 0.1 * Math.sin((su / 0.3) * Math.PI) * (1 - su / 0.3) - 0.14 * Math.max(0, 1 - su / 0.05);
          if (sd < 0.28) ring = sd / 0.28;
        }
        if (ring >= 0) {
          ctx.save();
          ctx.globalAlpha = 0.6 * (1 - ring);
          ctx.strokeStyle = f.def.colors.main; ctx.lineWidth = 4 * (1 - ring) + 1;
          ctx.beginPath(); ctx.arc(0, 0, b.r * (1 + 0.45 * U.ease.out(ring)), 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        ctx.scale(k, k);
        ctx.globalAlpha = ready ? (pushed ? 0.95 : 0.7) : 0.42;
        ctx.fillStyle = col; ctx.strokeStyle = SL.INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (b.label) {
          // the keyboard key it stands for, big, with what it does underneath
          const lit = b.id === 'attack' || (b.id === 'ult' && ready);
          ctx.fillStyle = lit ? '#fff' : ready ? SL.INK : '#8e897f';
          ctx.font = 'italic ' + Math.round(b.r * (b.sub ? 0.85 : 1.05)) + 'px ' + SL.UI.FONT;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(b.label, 0, b.sub ? -4 : 2);
          if (b.sub) { ctx.font = '700 ' + Math.max(10, Math.round(b.r * 0.28)) + 'px ' + SL.UI.FONT2; ctx.fillText(b.sub, 0, b.r * 0.52); }
          ctx.textBaseline = 'alphabetic';
        }
        if (b.id === 'ab' && cd > 0) {
          const ab0 = f.def.abilities[b.i];
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = 'rgba(28,27,31,0.35)';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, b.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (cd / ab0.cd)); ctx.closePath(); ctx.fill();
          SL.Art.text(ctx, cd.toFixed(cd < 1 ? 1 : 0), 0, 8, { size: 18, color: SL.INK, stroke: '#fff', sw: 4 });
        }
        if (b.id === 'ult' && used) {
          ctx.globalAlpha = 0.8; ctx.strokeStyle = '#d9362b'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(14, 14); ctx.moveTo(14, -14); ctx.lineTo(-14, 14); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    },
  });

  /** the controls card on the pause screen, for touch */
  T.drawCard = function (ctx, cx, top, def) {
    const UI = SL.UI, INK = SL.INK, w = 900, h = 246, x = cx - w / 2;
    SL.Doodle.panel(ctx, x, top, w, h, 14, 'rgba(255,255,255,0.96)', INK, 2.5);
    SL.Doodle.title(ctx, 'TOUCH CONTROLS', x + 34, top + 38, 30, { align: 'left', outer: false });
    const rows = [
      ['LEFT THUMB', 'put it down anywhere on the left half: that\'s your stick'],
      ['  push ◀ ▶', 'move'],
      ['  pull ▼', 'guard (hold)  ·  ▼ + JUMP drops off a platform'],
      ['  flick ▲', 'jump (flick again in the air for a double jump)'],
      ['J  (HIT)', 'attack (keep tapping for the combo)'],
      ['W · K', 'jump and dash, the round buttons beside J'],
      ['Y U I O P', (def ? def.name + '\'s abilities' : 'abilities') + ', with their cooldowns (the arc)'],
      ['L  (ULT)', (def ? def.ultimate.name : 'ultimate') + ' (the top button, at 50% health or lower)'],
    ];
    ctx.textBaseline = 'alphabetic';
    rows.forEach((r, i) => {
      const y = top + 70 + i * 22;
      ctx.font = 'italic 17px ' + UI.FONT; ctx.textAlign = 'left'; ctx.fillStyle = INK;
      ctx.fillText(r[0], x + 40, y);
      ctx.font = '600 15px ' + UI.FONT2; ctx.fillStyle = '#4a4640';
      ctx.fillText(r[1], x + 230, y);
    });
  };
  void U;
})();
