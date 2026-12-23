/* Stick Legends — the ones you can't knock about. KURTORA in her own court and BRINGER at his last stand take the damage and nothing else:
   no flinch, no launch, no knockdown, no guard to be stuck behind, nothing that freezes, dazes, floats, seals or ties them up, and nobody
   gets to pick them up and carry them. The only thing that ever moves them is an ultimate, and they land on their feet.
   SL.Steady.on(f) makes a fighter like that (f.noStag). fighter.js asks about it in takeHit; a few grabs ask as well (SL.Steady.shrug). */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, F = SL.Fighter.prototype;
  const STAG = { hurt: 1, launched: 1, down: 1, getup: 1, frozen: 1, blockstun: 1, strung: 1 };
  /** somebody's ultimate has them */
  const held = (f) => !!(f.m.cine && f.m.cine.o === f);
  const own = {
    setState(s, force) {
      if (STAG[s] && this.hp > 0) {
        if (!held(this)) return;
        // thrown by the end of an ultimate: they come down on their feet
        if (s === 'down' || s === 'getup') { this.spin = this.spinV = 0; this.vx *= 0.3; this.bounced = false; s = 'land'; force = true; FX.ring(this.x, this.y - 6, { r0: 10, r1: 120, life: 0.3, color: this.def.elementRGB, w: 6, flat: 0.3, add: false }); }
      }
      F.setState.call(this, s, force);
    },
    /** yes: it's meant (an ultimate, or they've decided to themselves). Otherwise nobody gets to stop them */
    interrupt(yes) { if (yes || this.hp <= 0 || this.m.phase !== 'fight') F.interrupt.call(this); },
    launch(vx, vy, spin) { if (this.hp <= 0 || held(this)) F.launch.call(this, vx, vy, spin); if (this.hp > 0) this.bounced = true; },
    breakFree() {},
    readInput() { this.in.down = false; F.readInput.call(this); },
    update0(dt) {
      this.frozen = this.daze = this.floatT = this.crushT = this.sealed = this.blind = this.mire = 0;
      if (this.m.phase === 'fight' && this.hp > 0 && !this.m.cine && STAG[this.state] && (this.onGround || this.st > 0.24)) {
        // back on their feet, and not in a hurry about it
        this.spin = this.spinV = 0; this.vx *= 0.3; this.grav = 1; this.bounced = false; this.toFree(); if (!this.onGround) this.flipT = 0.38; this.inv = Math.max(this.inv, 0.3);
        FX.ring(this.x, this.y - 6, { r0: 10, r1: 120, life: 0.3, color: this.def.elementRGB, w: 6, flat: 0.3, add: false });
      }
      F.update0.call(this, dt);
    },
  };
  SL.Steady = {
    on(f) { if (f.noStag) return f; f.noStag = true; Object.assign(f, own); return f; },
    off(f) { if (!f.noStag) return; f.noStag = false; for (const k in own) delete f[k]; },
    /** a grab closes on somebody like that: it lands as a blow, and they stay where they are. True if it did */
    shrug(f, o, m, dmg, dx, dy) {
      if (!o || !o.noStag || f.d.shrug || m.phase !== 'fight' || o.hp <= 0 || Math.abs(o.x - f.x) > dx || Math.abs(o.y - f.y) > (dy || 130)) return false;
      f.d.shrug = true; const c = o.center(); o.takeHit({ dmg, unblockable: true, heavy: true, clash: false, element: f.def.element, x: f.x }, f, c.x - U.sign(o.x - f.x) * 14, c.y); return true;
    },
  };
})();
