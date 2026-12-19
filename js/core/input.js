/* Stick Legends — keyboard, mouse and touch input for menus */
(function () {
  'use strict';
  const SL = window.SL;

  // Action -> keys for the menus and for watching. A fighter you play has its own keys (js/player.js).
  const MAP = {
    confirm: ['Enter', 'Space', 'NumpadEnter'],
    back: ['Escape', 'Backspace'],
    pause: ['Escape', 'KeyP'],
    mUp: ['ArrowUp', 'KeyW'],
    mDown: ['ArrowDown', 'KeyS'],
    mLeft: ['ArrowLeft', 'KeyA'],
    mRight: ['ArrowRight', 'KeyD'],
    mute: ['KeyM'],
  };

  const I = (SL.Input = {
    MAP,
    down: Object.create(null),
    pressed: Object.create(null),
    /** every key press, in order, with when it happened (see js/player.js) */
    q: [],
    mouse: { x: 0, y: 0, down: false, clicked: false, moved: false },
    touchMode: false,
    anyKey: false,

    init(canvas) {
      const self = this;
      const block = { Space: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, Tab: 1 };
      window.addEventListener('keydown', function (e) {
        if (block[e.code]) e.preventDefault();
        if (!self.down[e.code]) {
          self.pressed[e.code] = true;
          // a played fighter reads its presses from here, so one made during hit-stop isn't lost
          self.q.push({ code: e.code, t: performance.now() });
          if (self.q.length > 24) self.q.shift();
        }
        self.down[e.code] = true;
        self.anyKey = true;
        self.touchMode = false;
        if (SL.Audio) SL.Audio.init();
      });
      window.addEventListener('keyup', function (e) { self.down[e.code] = false; });
      window.addEventListener('blur', function () { self.down = Object.create(null); });

      const pos = function (e) {
        const p = SL.Game.toVirtual(e.clientX, e.clientY);
        self.mouse.x = p.x;
        self.mouse.y = p.y;
      };
      canvas.addEventListener('mousemove', function (e) { pos(e); self.mouse.moved = true; });
      canvas.addEventListener('mousedown', function (e) {
        pos(e);
        self.mouse.down = true;
        self.mouse.clicked = true;
        self.anyKey = true;
        if (SL.Audio) SL.Audio.init();
      });
      window.addEventListener('mouseup', function () { self.mouse.down = false; });

      // a tap acts as a click
      const tstart = function (e) {
        e.preventDefault();
        self.touchMode = true;
        self.anyKey = true;
        if (SL.Audio) SL.Audio.init();
        // every finger is its own touch: the fight controls (js/touch.js) take the ones on them, the rest are taps
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          const p = SL.Game.toVirtual(t.clientX, t.clientY);
          if (SL.Touch && SL.Touch.start(t.identifier, p)) continue;
          self.mouse.x = p.x;
          self.mouse.y = p.y;
          self.mouse.clicked = true;
          self.mouse.moved = true;
        }
      };
      const tmove = function (e) {
        e.preventDefault();
        if (!SL.Touch) return;
        for (let i = 0; i < e.changedTouches.length; i++) { const t = e.changedTouches[i]; SL.Touch.move(t.identifier, SL.Game.toVirtual(t.clientX, t.clientY)); }
      };
      const tend = function (e) {
        e.preventDefault();
        if (!SL.Touch) return;
        for (let i = 0; i < e.changedTouches.length; i++) SL.Touch.end(e.changedTouches[i].identifier);
      };
      canvas.addEventListener('touchstart', tstart, { passive: false });
      canvas.addEventListener('touchmove', tmove, { passive: false });
      canvas.addEventListener('touchend', tend, { passive: false });
      canvas.addEventListener('touchcancel', tend, { passive: false });
    },

    key(code) { return !!this.down[code]; },
    keyPressed(code) {
      if (this.pressed[code]) { delete this.pressed[code]; return true; }
      return false;
    },
    held(act) {
      const k = MAP[act];
      for (let i = 0; i < k.length; i++) if (this.down[k[i]]) return true;
      return false;
    },
    /** edge-triggered, consumed when read */
    hit(act) {
      let r = false;
      const k = MAP[act];
      for (let i = 0; i < k.length; i++) if (this.pressed[k[i]]) { delete this.pressed[k[i]]; r = true; }
      return r;
    },
    peek(act) {
      const k = MAP[act];
      for (let i = 0; i < k.length; i++) if (this.pressed[k[i]]) return true;
      return false;
    },
    click() {
      if (this.mouse.clicked) { this.mouse.clicked = false; return true; }
      return false;
    },
    endFrame() {
      this.pressed = Object.create(null);
      this.mouse.clicked = false;
      this.mouse.moved = false;
      this.anyKey = false;
    },

  });
})();
