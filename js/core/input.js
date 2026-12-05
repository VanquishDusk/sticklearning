/* Stick Legends — keyboard, mouse and touch input */
(function () {
  'use strict';
  const SL = window.SL;

  // Action -> keys. Abilities: K L U I O (or 1-5). Ultimate: Space.
  const MAP = {
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
    up: ['KeyW', 'ArrowUp'],
    down: ['KeyS', 'ArrowDown'],
    jump: ['KeyW', 'ArrowUp'],
    attack: ['KeyJ', 'KeyZ'],
    dash: ['ShiftLeft', 'ShiftRight', 'KeyX'],
    ab0: ['KeyK', 'Digit1'],
    ab1: ['KeyL', 'Digit2'],
    ab2: ['KeyU', 'Digit3'],
    ab3: ['KeyI', 'Digit4'],
    ab4: ['KeyO', 'Digit5'],
    ult: ['Space'],
    confirm: ['Enter', 'Space', 'NumpadEnter'],
    back: ['Escape', 'Backspace'],
    pause: ['Escape', 'KeyP'],
    mUp: ['ArrowUp', 'KeyW'],
    mDown: ['ArrowDown', 'KeyS'],
    mLeft: ['ArrowLeft', 'KeyA'],
    mRight: ['ArrowRight', 'KeyD'],
    mute: ['KeyM'],
  };
  const KEY_LABEL = { ab0: 'K', ab1: 'L', ab2: 'U', ab3: 'I', ab4: 'O', ult: 'SPACE', attack: 'J', dash: 'SHIFT' };

  const I = (SL.Input = {
    MAP,
    KEY_LABEL,
    down: Object.create(null),
    pressed: Object.create(null),
    mouse: { x: 0, y: 0, down: false, clicked: false, moved: false },
    touchMode: false,
    vdown: Object.create(null),
    vpressed: Object.create(null),
    touches: new Map(),
    vbuttons: [],
    showTouch: false,
    anyKey: false,

    init(canvas) {
      const self = this;
      const block = { Space: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, Tab: 1 };
      window.addEventListener('keydown', function (e) {
        if (block[e.code]) e.preventDefault();
        if (!self.down[e.code]) self.pressed[e.code] = true;
        self.down[e.code] = true;
        self.anyKey = true;
        self.touchMode = false;
        if (SL.Audio) SL.Audio.init();
      });
      window.addEventListener('keyup', function (e) { self.down[e.code] = false; });
      window.addEventListener('blur', function () { self.down = Object.create(null); self.vdown = Object.create(null); });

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

      const tstart = function (e) {
        e.preventDefault();
        self.touchMode = true;
        self.anyKey = true;
        if (SL.Audio) SL.Audio.init();
        for (const t of e.changedTouches) {
          const p = SL.Game.toVirtual(t.clientX, t.clientY);
          self.touches.set(t.identifier, p);
          // touches also act as clicks for menus
          self.mouse.x = p.x;
          self.mouse.y = p.y;
          self.mouse.clicked = true;
          self.mouse.moved = true;
        }
        self.refreshTouch(true);
      };
      const tmove = function (e) {
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (self.touches.has(t.identifier)) self.touches.set(t.identifier, SL.Game.toVirtual(t.clientX, t.clientY));
        }
        self.refreshTouch(false);
      };
      const tend = function (e) {
        e.preventDefault();
        for (const t of e.changedTouches) self.touches.delete(t.identifier);
        self.refreshTouch(false);
      };
      canvas.addEventListener('touchstart', tstart, { passive: false });
      canvas.addEventListener('touchmove', tmove, { passive: false });
      canvas.addEventListener('touchend', tend, { passive: false });
      canvas.addEventListener('touchcancel', tend, { passive: false });
    },

    refreshTouch(isStart) {
      const prev = this.vdown;
      const now = Object.create(null);
      if (this.showTouch) {
        for (const p of this.touches.values()) {
          for (const b of this.vbuttons) {
            const dx = p.x - b.x, dy = p.y - b.y;
            if (dx * dx + dy * dy <= b.r * b.r * 1.35) {
              now[b.act] = true;
              if (b.act2) now[b.act2] = true;
            }
          }
        }
      }
      for (const k in now) if (!prev[k]) this.vpressed[k] = true;
      this.vdown = now;
    },

    key(code) { return !!this.down[code]; },
    keyPressed(code) {
      if (this.pressed[code]) { delete this.pressed[code]; return true; }
      return false;
    },
    held(act) {
      if (this.vdown[act]) return true;
      const k = MAP[act];
      for (let i = 0; i < k.length; i++) if (this.down[k[i]]) return true;
      return false;
    },
    /** edge-triggered, consumed when read */
    hit(act) {
      let r = false;
      if (this.vpressed[act]) { delete this.vpressed[act]; r = true; }
      const k = MAP[act];
      for (let i = 0; i < k.length; i++) if (this.pressed[k[i]]) { delete this.pressed[k[i]]; r = true; }
      return r;
    },
    peek(act) {
      if (this.vpressed[act]) return true;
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
      this.vpressed = Object.create(null);
      this.mouse.clicked = false;
      this.mouse.moved = false;
      this.anyKey = false;
    },

    /** on-screen gamepad layout (virtual 1280x720 coords) */
    setupTouch(abilityCount) {
      const b = [];
      b.push({ act: 'left', x: 92, y: 610, r: 50, label: '◀' });
      b.push({ act: 'right', x: 222, y: 610, r: 50, label: '▶' });
      b.push({ act: 'jump', x: 157, y: 520, r: 44, label: '▲' });
      b.push({ act: 'down', x: 157, y: 680, r: 34, label: '▼' });
      b.push({ act: 'attack', x: 1180, y: 625, r: 56, label: 'ATK' });
      b.push({ act: 'dash', x: 1060, y: 668, r: 38, label: 'DASH' });
      const pos = [[1060, 568], [1120, 500], [1200, 470], [960, 620], [990, 530]];
      for (let i = 0; i < abilityCount; i++) b.push({ act: 'ab' + i, x: pos[i][0], y: pos[i][1], r: 36, label: String(i + 1), ab: i });
      b.push({ act: 'ult', x: 1215, y: 380, r: 40, label: 'ULT', ult: true });
      this.vbuttons = b;
    },
  });
})();
