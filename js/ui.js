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

  UI.title = function (ctx, str, x, y, size, o) {
    o = o || {};
    ctx.save();
    ctx.font = 'italic ' + size + 'px ' + UI.FONT;
    ctx.textAlign = o.align || 'center';
    ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(0, y - size, 0, y);
    (o.grad || [[0, '#fff7c2'], [0.5, '#ffc23a'], [1, '#ff5a1a']]).forEach(function (s) { g.addColorStop(s[0], s[1]); });
    ctx.lineWidth = size * 0.2;
    ctx.strokeStyle = o.outer || '#ffffff';
    if (o.outer !== false) ctx.strokeText(str, x, y);
    ctx.lineWidth = size * 0.12;
    ctx.strokeStyle = o.stroke || '#1a0a14';
    ctx.strokeText(str, x, y);
    ctx.fillStyle = g;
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
      for (let i = 0; i < this.items.length; i++) {
        const it = this.items[i], r = this.rect(i), sel = i === this.i;
        const off = sel ? 10 + this.hoverPulse * 6 : 0;
        ctx.save();
        ctx.translate(this.horizontal ? 0 : off, this.horizontal ? -off * 0.4 : 0);
        if (sel) {
          const g = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0);
          g.addColorStop(0, this.accent[0]);
          g.addColorStop(1, this.accent[1]);
          UI.slant(ctx, r.x - 4, r.y - 3, r.w + 8, r.h + 6, 16, 'rgba(255,255,255,0.9)');
          UI.slant(ctx, r.x, r.y, r.w, r.h, 14, g);
          // glint
          const gx = r.x + ((this.t * 420) % (r.w + 200)) - 100;
          ctx.save();
          UI.slant(ctx, r.x, r.y, r.w, r.h, 14);
          ctx.clip();
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.beginPath();
          ctx.moveTo(gx, r.y); ctx.lineTo(gx + 30, r.y); ctx.lineTo(gx + 10, r.y + r.h); ctx.lineTo(gx - 20, r.y + r.h);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          UI.slant(ctx, r.x, r.y, r.w, r.h, 14, it.disabled ? 'rgba(20,14,30,0.5)' : 'rgba(12,8,24,0.72)', 'rgba(255,255,255,0.22)', 1.5);
        }
        ctx.font = 'italic ' + this.size + 'px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        const ty = r.y + r.h / 2 + 2 - (it.sub ? 7 : 0);
        if (sel) {
          ctx.strokeStyle = 'rgba(40,0,20,0.6)';
          ctx.lineWidth = 5;
          ctx.strokeText(it.label, r.x + r.w / 2, ty);
        }
        ctx.fillStyle = it.disabled ? 'rgba(255,255,255,0.3)' : '#fff';
        ctx.fillText(it.label, r.x + r.w / 2, ty);
        if (it.sub) {
          ctx.font = '600 14px ' + UI.FONT2;
          ctx.fillStyle = sel ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.55)';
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
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    UI.slant(ctx, rx, y - 20, w + 24, 30, 8, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(text, x, y);
    return { x: rx, y: y - 20, w: w + 24, h: 30 };
  };

  /** speaker toggle in a corner; returns rect */
  UI.drawMute = function (ctx) {
    const r = { x: 1232, y: 12, w: 36, h: 32 };
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + 12); ctx.lineTo(r.x + 13, r.y + 12); ctx.lineTo(r.x + 19, r.y + 6);
    ctx.lineTo(r.x + 19, r.y + 26); ctx.lineTo(r.x + 13, r.y + 20); ctx.lineTo(r.x + 8, r.y + 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff';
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

  /** draw a fighter's head bust (portrait) */
  UI.portrait = function (ctx, def, x, y, r, t, flip) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, def.colors.light);
    g.addColorStop(1, def.colors.dark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.clip();
    if (!UI._pp) UI._pp = new Map();
    const key = def.id + (flip ? 'L' : 'R');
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
    p.draw(ctx);
    ctx.restore();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  };
})();
