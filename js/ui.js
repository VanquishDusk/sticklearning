/* Stick Legends — menu widgets and shared UI drawing */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, Art = SL.Art;

  const UI = (SL.UI = {});

  UI.FONT = 'Bangers, Impact, "Arial Black", sans-serif';
  UI.FONT2 = 'Rajdhani, "Segoe UI", Roboto, Arial, sans-serif';
  UI.JP = '"Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", "MS Gothic", sans-serif';

  UI.inRect = function (x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; };

  /** slanted anime-style panel */
  UI.slant = function (ctx, x, y, w, h, sk, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(x + sk, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - sk, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
  };

  /**
   * flat title text: solid fill, ink outline, white outer edge so it reads on any background.
   * o.color sets the fill; o.grad (legacy) uses its last colour; default is ink.
   */
  UI.title = function (ctx, str, x, y, size, o) {
    o = o || {};
    const INK = SL.INK;
    const fill = o.color || (o.grad ? o.grad[o.grad.length - 1][1] : INK);
    ctx.save();
    ctx.font = 'italic ' + size + 'px ' + UI.FONT;
    ctx.textAlign = o.align || 'center';
    ctx.lineJoin = 'round';
    if (o.outer !== false) {
      ctx.lineWidth = size * (fill === INK ? 0.12 : 0.2);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(str, x, y);
    }
    if (fill !== INK) {
      ctx.lineWidth = size * 0.1;
      ctx.strokeStyle = INK;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = fill;
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  /** keyboard + mouse/touch menu */
  class Menu {
    constructor(items, o) {
      o = o || {};
      this.items = items;
      this.i = o.start || 0;
      this.x = o.x || 640;
      this.y = o.y || 360;
      this.w = o.w || 340;
      this.h = o.h || 50;
      this.gap = o.gap || 12;
      this.align = o.align || 'center';
      this.horizontal = !!o.horizontal;
      this.accent = o.accent || ['#ff7a2a', '#ff3d6e'];
      this.size = o.size || 30;
      this.t = 0;
      this.hoverPulse = 0;
      while (this.items[this.i] && this.items[this.i].disabled) this.i++;
    }
    rect(i) {
      if (this.horizontal) {
        const total = this.items.length * this.w + (this.items.length - 1) * this.gap;
        return { x: this.x - total / 2 + i * (this.w + this.gap), y: this.y, w: this.w, h: this.h };
      }
      const x = this.align === 'center' ? this.x - this.w / 2 : this.x;
      return { x, y: this.y + i * (this.h + this.gap), w: this.w, h: this.h };
    }
    move(d) {
      const n = this.items.length;
      for (let k = 0; k < n; k++) {
        this.i = (this.i + d + n) % n;
        if (!this.items[this.i].disabled) break;
      }
      SL.Audio.play('ui');
      this.hoverPulse = 1;
    }
    /** returns chosen item or null */
    update(dt) {
      const I = SL.Input;
      this.t += dt;
      this.hoverPulse = Math.max(0, this.hoverPulse - dt * 4);
      if (I.hit(this.horizontal ? 'mLeft' : 'mUp')) this.move(-1);
      if (I.hit(this.horizontal ? 'mRight' : 'mDown')) this.move(1);
      if (I.mouse.moved) {
        for (let i = 0; i < this.items.length; i++) {
          if (!this.items[i].disabled && UI.inRect(I.mouse.x, I.mouse.y, this.rect(i)) && this.i !== i) {
            this.i = i;
            SL.Audio.play('ui');
            this.hoverPulse = 1;
          }
        }
      }
      if (I.mouse.clicked) {
        for (let i = 0; i < this.items.length; i++) {
          if (!this.items[i].disabled && UI.inRect(I.mouse.x, I.mouse.y, this.rect(i))) {
            I.mouse.clicked = false;
            this.i = i;
            SL.Audio.play('select');
            return this.items[i];
          }
        }
      }
      if (I.hit('confirm')) {
        SL.Audio.play('select');
        return this.items[this.i];
      }
      return null;
    }
    draw(ctx) {
      const INK = SL.INK;
      for (let i = 0; i < this.items.length; i++) {
        const it = this.items[i], r = this.rect(i), sel = i === this.i;
        const off = sel ? 8 + this.hoverPulse * 6 : 0;
        ctx.save();
        ctx.translate(this.horizontal ? 0 : off, this.horizontal ? -off * 0.4 : 0);
        if (sel) {
          UI.slant(ctx, r.x + 5, r.y + 5, r.w, r.h, 14, this.accent[0]);
          UI.slant(ctx, r.x, r.y, r.w, r.h, 14, INK, INK, 3);
        } else {
          UI.slant(ctx, r.x, r.y, r.w, r.h, 14, it.disabled ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.92)', it.disabled ? '#b9b4ab' : INK, 2.5);
        }
        ctx.font = 'italic ' + this.size + 'px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const ty = r.y + r.h / 2 + 2 - (it.sub ? 7 : 0);
        ctx.fillStyle = it.disabled ? '#b9b4ab' : sel ? '#fff' : INK;
        ctx.fillText(it.label, r.x + r.w / 2, ty);
        if (it.sub) {
          ctx.font = '600 14px ' + UI.FONT2;
          ctx.fillStyle = sel ? 'rgba(255,255,255,0.8)' : '#77726a';
          ctx.fillText(it.sub, r.x + r.w / 2, r.y + r.h - 11);
        }
        ctx.textBaseline = 'alphabetic';
        ctx.restore();
      }
    }
  }
  UI.Menu = Menu;

  /** clickable on-screen hint like "[ESC] Back" — returns true when clicked */
  UI.hint = function (ctx, text, x, y, align) {
    ctx.font = '700 17px ' + UI.FONT2;
    ctx.textAlign = align || 'left';
    const w = ctx.measureText(text).width;
    const rx = align === 'right' ? x - w - 12 : align === 'center' ? x - w / 2 - 12 : x - 12;
    UI.slant(ctx, rx, y - 20, w + 24, 30, 8, 'rgba(255,255,255,0.85)', 'rgba(28,27,31,0.5)', 1.5);
    ctx.fillStyle = SL.INK;
    ctx.fillText(text, x, y);
    return { x: rx, y: y - 20, w: w + 24, h: 30 };
  };

  /** speaker toggle in a corner; returns rect */
  UI.drawMute = function (ctx) {
    const r = { x: 1232, y: 12, w: 36, h: 32 };
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = SL.INK;
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + 12); ctx.lineTo(r.x + 13, r.y + 12); ctx.lineTo(r.x + 19, r.y + 6);
    ctx.lineTo(r.x + 19, r.y + 26); ctx.lineTo(r.x + 13, r.y + 20); ctx.lineTo(r.x + 8, r.y + 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = SL.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (SL.Audio.muted) {
      ctx.moveTo(r.x + 23, r.y + 11); ctx.lineTo(r.x + 31, r.y + 21);
      ctx.moveTo(r.x + 31, r.y + 11); ctx.lineTo(r.x + 23, r.y + 21);
    } else {
      ctx.arc(r.x + 20, r.y + 16, 6, -0.8, 0.8);
      ctx.moveTo(r.x + 26.5, r.y + 8); ctx.arc(r.x + 20, r.y + 16, 10, -0.8, 0.8);
    }
    ctx.stroke();
    return r;
  };
  UI.muteClick = function () {
    const I = SL.Input;
    if (I.hit('mute')) { SL.Audio.toggleMute(); return true; }
    if (I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, { x: 1232, y: 12, w: 36, h: 32 })) {
      I.mouse.clicked = false;
      SL.Audio.toggleMute();
      return true;
    }
    return false;
  };

  /** FULLSCREEN: a button on the title screen, next to the speaker.
      It's toggled straight from the pointer event (browsers only allow fullscreen inside one),
      so the scene just draws it. Hidden where the page can't go fullscreen (iPhone Safari). */
  const FS_R = { x: 1030, y: 12, w: 194, h: 32 };
  const D = document, DE = D.documentElement;
  UI.Full = {
    rect: FS_R,
    ok() { return !!(D.fullscreenEnabled || D.webkitFullscreenEnabled) && !!(DE.requestFullscreen || DE.webkitRequestFullscreen); },
    on() { return !!(D.fullscreenElement || D.webkitFullscreenElement); },
    toggle() {
      try {
        if (UI.Full.on()) {
          const p = D.exitFullscreen ? D.exitFullscreen() : D.webkitExitFullscreen && D.webkitExitFullscreen();
          if (p && p.catch) p.catch(function () {});
        } else {
          const p = DE.requestFullscreen ? DE.requestFullscreen({ navigationUI: 'hide' }) : DE.webkitRequestFullscreen();
          if (p && p.then) p.then(function () { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(function () {}); } catch (e) { /* not on desktops */ } }).catch(function () {});
        }
      } catch (e) { /* the browser said no */ }
      if (SL.Audio) SL.Audio.play('select');
    },
    /** canvas listener: a press on the button (only while a scene shows it) */
    bind(canvas) {
      const self = this;
      const press = function (e) {
        const sc = SL.Game.scene;
        if (!sc || !sc.showFull || !self.ok()) return;
        const p = SL.Game.toVirtual(e.clientX, e.clientY);
        if (!UI.inRect(p.x, p.y, FS_R)) return;
        self.toggle();
        sc.fullT = 0.25;
        // the press is the button's alone: nothing else on the screen hears it
        SL.Input.mouse.clicked = false;
      };
      canvas.addEventListener('pointerup', press);
      D.addEventListener('fullscreenchange', function () { setTimeout(function () { SL.Game.resize(); }, 60); });
      D.addEventListener('webkitfullscreenchange', function () { setTimeout(function () { SL.Game.resize(); }, 60); });
    },
    draw(ctx, t, pressK) {
      if (!this.ok()) return;
      const r = FS_R, on = this.on(), I = SL.Input;
      const hov = !I.touchMode && UI.inRect(I.mouse.x, I.mouse.y, r);
      const s = 1 - (pressK || 0) * 0.35;
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
      ctx.scale(s, s);
      ctx.translate(-r.w / 2, -r.h / 2);
      ctx.fillStyle = hov ? '#fff' : 'rgba(255,255,255,0.8)';
      ctx.fillRect(0, 0, r.w, r.h);
      if (hov) { ctx.strokeStyle = SL.INK; ctx.lineWidth = 2; ctx.strokeRect(1, 1, r.w - 2, r.h - 2); }
      // four corner brackets: out when you can go big, in when you already are
      ctx.strokeStyle = SL.INK;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'square';
      ctx.font = '700 17px ' + UI.FONT2;
      const label = on ? 'EXIT FULLSCREEN' : 'FULLSCREEN', lx = (r.w - ctx.measureText(label).width - 30) / 2;
      const cx = lx + 10, cy = 16, a = 8, b = 4, k = on ? -1 : 1;
      ctx.beginPath();
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const ox = cx + sx * (on ? b : a), oy = cy + sy * (on ? b : a);
        ctx.moveTo(ox - sx * 5 * k, oy); ctx.lineTo(ox, oy); ctx.lineTo(ox, oy - sy * 5 * k);
      }
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = SL.INK;
      ctx.fillText(label, lx + 30, 22);
      ctx.restore();
    },
  };

  /** draw a fighter's head bust (portrait) */
  UI.portrait = function (ctx, def, x, y, r, t, flip) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.clip();
    if (!UI._pp) UI._pp = new Map();
    const key = def.id + (def.skin || '') + (def.skinKey || '') + (flip ? 'L' : 'R');
    let p = UI._pp.get(key);
    if (!p) {
      p = new SL.Puppet(def, 2.6);
      p.snap(def.poses.portrait || SL.POSES.stand);
      UI._pp.set(key, p);
    }
    p.scale = r / 22;
    p.place(x - (flip ? -1 : 1) * r * 0.12, y + r * 4.55, flip ? -1 : 1, true);
    p.t = t;
    p.glow = 0.4;
    p.update(1 / 60);
    // the puppet sets its own alpha when it draws: carry over whatever fade the caller is in
    p.alpha = ctx.globalAlpha;
    p.draw(ctx);
    p.alpha = 1;
    ctx.restore();
    ctx.lineWidth = 3;
    ctx.strokeStyle = SL.INK;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  };
})();
