/* Stick Legends — cinematic camera with parallax layers, shake and zoom punch */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;

  class Camera {
    constructor() {
      this.x = 1400;
      this.y = -200;
      this.z = 1;
      this.sx = 0;
      this.sy = 0;
      this.shakeA = 0;
      this.punch = 0;
      this.rot = 0;
      this.base = null; // optional custom base transform (thumbnails)
    }
    shake(a) { this.shakeA = Math.max(this.shakeA, a); }
    zoomPunch(v) { this.punch = Math.max(this.punch, v); }
    get Z() { return this.z * (1 + this.punch); }
    setBase(ctx) {
      if (this.base) this.base(ctx);
      else SL.Game.vt(ctx);
    }
    follow(tx, ty, tz, k, dt) {
      this.x = U.damp(this.x, tx, k, dt);
      this.y = U.damp(this.y, ty, k, dt);
      this.z = U.damp(this.z, tz, k * 0.8, dt);
    }
    update(dt) {
      this.shakeA *= Math.exp(-9 * dt);
      if (this.shakeA < 0.2) this.shakeA = 0;
      this.sx = (Math.random() * 2 - 1) * this.shakeA;
      this.sy = (Math.random() * 2 - 1) * this.shakeA;
      this.punch *= Math.exp(-7 * dt);
      this.rot = U.damp(this.rot, 0, 6, dt);
    }
    /** set transform for a parallax layer with depth factor p (1 = world) */
    layer(ctx, p) {
      this.setBase(ctx);
      const z = this.Z;
      const zp = 1 + (z - 1) * p;
      ctx.translate(640 + this.sx * p, 360 + this.sy * p);
      if (this.rot) ctx.rotate(this.rot * p);
      ctx.scale(zp, zp);
      ctx.translate(-this.x * p, -this.y * p);
    }
    world(ctx) { this.layer(ctx, 1); }
    screen(ctx) { this.setBase(ctx); }
    toScreen(x, y) {
      const z = this.Z;
      return { x: 640 + (x - this.x) * z + this.sx, y: 360 + (y - this.y) * z + this.sy };
    }
    view() {
      const z = this.Z;
      return { x0: this.x - 640 / z, x1: this.x + 640 / z, y0: this.y - 360 / z, y1: this.y + 360 / z };
    }
    /** convert a desired default-camera screen Y into local layer Y for depth p */
    static ly(Y, p) { return Y - 360 - 201 * p; }
  }
  SL.Camera = Camera;
})();
