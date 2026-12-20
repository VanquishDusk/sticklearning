/* Stick Legends — boot, canvas scaling, fixed-step loop and scene transitions */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;
  const VW = 1280, VH = 720, STEP = 1 / 60;

  const Game = (SL.Game = {
    canvas: null,
    ctx: null,
    scale: 1,
    ox: 0,
    oy: 0,
    dpr: 1,
    scene: null,
    nextScene: null,
    fade: 0,
    fadeDir: 0,
    started: false,
    acc: 0,
    last: 0,
    frames: 0,
    fps: 60,

    init() {
      this.canvas = document.getElementById('game');
      this.ctx = this.canvas.getContext('2d');
      window.addEventListener('resize', () => this.resize());
      window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200));
      this.resize();
      SL.Input.init(this.canvas);
      if (SL.UI && SL.UI.Full) SL.UI.Full.bind(this.canvas);
      this.scene = new SL.Scenes.Title();
      const loading = document.getElementById('loading');
      if (loading) loading.style.display = 'none';
      this.last = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    },

    resize() {
      const w = window.innerWidth, h = window.innerHeight;
      // cap the backing store so huge / high-dpi screens stay fast
      let dpr = Math.min(window.devicePixelRatio || 1, this.dprCap || 2);
      if (w * dpr > 2560) dpr = 2560 / w;
      this.dpr = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';
      this.scale = Math.min(this.canvas.width / VW, this.canvas.height / VH);
      this.ox = (this.canvas.width - VW * this.scale) / 2;
      this.oy = (this.canvas.height - VH * this.scale) / 2;
    },

    /** set the virtual 1280x720 transform */
    vt(ctx) { ctx.setTransform(this.scale, 0, 0, this.scale, this.ox, this.oy); },

    toVirtual(cx, cy) {
      const r = this.canvas.getBoundingClientRect();
      const x = (cx - r.left) * (this.canvas.width / r.width);
      const y = (cy - r.top) * (this.canvas.height / r.height);
      return { x: (x - this.ox) / this.scale, y: (y - this.oy) / this.scale };
    },

    /** switch scene with a quick fade through black */
    go(scene) {
      this.nextScene = scene;
      this.fadeDir = 1;
    },

    loop(now) {
      let dt = (now - this.last) / 1000;
      this.last = now;
      // adaptive resolution: if the device struggles, render fewer pixels
      if (document.visibilityState === 'visible' && dt < 0.25) {
        this.slowT = (this.slowT || 0) + (dt > 1 / 40 ? dt : -dt * 0.5);
        if (this.slowT < 0) this.slowT = 0;
        if (this.slowT > 2.5 && (window.devicePixelRatio || 1) > 1 && (this.dprCap || 2) > 1) {
          this.dprCap = Math.max(1, (this.dprCap || 2) - 0.5);
          this.slowT = 0;
          this.resize();
        }
      }
      if (dt > 0.25) dt = 0.25;
      this.acc += dt;
      let steps = 0;
      while (this.acc >= STEP && steps < 5) {
        this.update(STEP);
        this.acc -= STEP;
        steps++;
      }
      if (steps === 5) this.acc = 0;
      if (steps > 0) SL.Input.endFrame();
      this.render();
      requestAnimationFrame((t) => this.loop(t));
    },

    update(dt) {
      if (this.fadeDir === 1) {
        this.fade += dt * 5;
        if (this.fade >= 1) {
          this.fade = 1;
          // swap: construct-time side effects already happened in go(); start the new scene now
          this.scene = this.nextScene;
          this.nextScene = null;
          this.fadeDir = -1;
        }
        return;
      }
      if (this.fadeDir === -1) {
        this.fade -= dt * 4;
        if (this.fade <= 0) { this.fade = 0; this.fadeDir = 0; }
      }
      if (this.scene) {
        try {
          this.scene.update(dt);
        } catch (e) {
          this.crash(e);
        }
      }
    },

    render() {
      const ctx = this.ctx, c = this.canvas;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#1c1b1f';
      ctx.fillRect(0, 0, c.width, c.height);
      this.vt(ctx);
      if (this.scene) {
        ctx.save();
        try {
          this.scene.draw(ctx);
        } catch (e) {
          this.crash(e);
        }
        ctx.restore();
      }
      this.vt(ctx);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (this.fade > 0) {
        ctx.fillStyle = 'rgba(28,27,31,' + this.fade + ')';
        ctx.fillRect(-10, -10, VW + 20, VH + 20);
      }
      // letterbox: hide anything drawn outside the 16:9 stage
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#1c1b1f';
      if (this.ox > 0) {
        ctx.fillRect(0, 0, Math.ceil(this.ox), c.height);
        ctx.fillRect(Math.floor(c.width - this.ox), 0, Math.ceil(this.ox) + 1, c.height);
      }
      if (this.oy > 0) {
        ctx.fillRect(0, 0, c.width, Math.ceil(this.oy));
        ctx.fillRect(0, Math.floor(c.height - this.oy), c.width, Math.ceil(this.oy) + 1);
        // phones held upright: suggest landscape
        if (this.oy > 60 * this.dpr && ('ontouchstart' in window)) {
          ctx.fillStyle = 'rgba(255,255,255,0.7)';
          ctx.font = 'bold ' + Math.round(15 * this.dpr) + 'px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('↻  Rotate your phone to landscape for the best experience', c.width / 2, c.height - this.oy / 2);
        }
      }
    },

    crash(e) {
      if (this.crashed) return;
      this.crashed = true;
      console.error(e);
      // keep the game usable: drop back to the title screen
      setTimeout(() => {
        this.crashed = false;
        try { this.scene = new SL.Scenes.Title(); } catch (e2) { /* nothing more to do */ }
      }, 50);
    },
  });

  function boot() {
    const fonts = ['48px Bangers', '700 20px Rajdhani', '600 20px Rajdhani', '900 40px "Noto Sans JP"'];
    const wait = document.fonts && document.fonts.load
      ? Promise.race([Promise.all(fonts.map((f) => document.fonts.load(f).catch(() => null))), new Promise((r) => setTimeout(r, 2500))])
      : Promise.resolve();
    wait.then(() => Game.init(), () => Game.init());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
