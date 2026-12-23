/* Stick Legends — playing a fighter yourself, on the keyboard (computer only).
   The player presses the same buttons the CPU brain presses (f.in: move, guard, jump, attack, dash,
   abilities, ultimate), so every fighter plays with exactly the moves they already have. */
(function () {
  'use strict';
  const SL = window.SL;

  // physical keys (e.code), so the layout sits in the same place on any keyboard
  const KEYS = {
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
    up: ['KeyW', 'ArrowUp', 'Space'],
    down: ['KeyS', 'ArrowDown'],
    jump: ['KeyW', 'ArrowUp', 'Space'],
    attack: ['KeyJ', 'KeyZ'],
    dash: ['KeyK', 'KeyX', 'ShiftLeft', 'ShiftRight'],
    ult: ['KeyL', 'KeyC'],
    ab: [['KeyY', 'Digit1'], ['KeyU', 'Digit2'], ['KeyI', 'Digit3'], ['KeyO', 'Digit4'], ['KeyP', 'Digit5']],
  };
  /** what the screens print for each key */
  const LABEL = { ab: ['Y', 'U', 'I', 'O', 'P'], abAlt: ['1', '2', '3', '4', '5'], attack: 'J', dash: 'K', ult: 'L' };
  /** the controls, as rows of [keys, what they do] (the select screen and the pause screen show these) */
  const ROWS = [
    ['A D  /  ← →', 'move'],
    ['W  /  ↑  /  SPACE', 'jump (twice in the air)'],
    ['S  /  ↓  (hold)', 'guard  ·  with jump: drop off a platform'],
    ['J  /  Z', 'attack (keep pressing for the combo)'],
    ['K  /  X  /  SHIFT', 'dash'],
    ['Y U I O P  /  1–5', 'abilities 1 to 5'],
    ['L  /  C', 'ultimate (at 50% health or lower)'],
    ['ESC', 'pause'],
  ];
  // a press older than this (made during a pause, hit-stop or a cut-scene) is dropped rather than acted on late
  const FRESH = 260;

  function held(list) {
    const d = SL.Input.down;
    for (let i = 0; i < list.length; i++) if (d[list[i]]) return true;
    return false;
  }

  class PlayerController {
    constructor(f) {
      this.f = f;
      this.human = true;
      SL.Input.q.length = 0;
      if (SL.Touch) SL.Touch.reset();
    }
    /** is this ability's button still down? (for swings that get heavier the longer they're held) */
    holding(i) {
      if (KEYS.ab[i] && held(KEYS.ab[i])) return true;
      if (SL.Touch && SL.Touch.on()) for (const b of Object.values(SL.Touch.held)) if (b.id === 'ab' && b.i === i) return true;
      return false;
    }
    update() {
      const f = this.f, In = f.in, q = SL.Input.q, now = performance.now();
      const Tc = SL.Touch && SL.Touch.on() ? SL.Touch : null;
      In.mx = (held(KEYS.right) ? 1 : 0) - (held(KEYS.left) ? 1 : 0) || (Tc ? Tc.mx : 0);
      In.down = held(KEYS.down) || !!(Tc && Tc.down);
      // fliers: hold up to climb high and stay there; let go to come back down to fighting height
      if (f.def.fly) f.hoverY = held(KEYS.up) || (Tc && Tc.up) ? -220 : f.def.fly.y;
      // the touch buttons: one press per frame, oldest first, like the keys
      if (Tc) {
        const tq = Tc.q;
        while (tq.length) {
          const e = tq.shift();
          if (now - e.t > FRESH) continue;
          if (e.a === 'ab') { if (e.i < f.cds.length) { In.ab = e.i; return; } continue; }
          In[e.a] = true;
          return;
        }
      } else if (SL.Touch) SL.Touch.q.length = 0;
      // one press per frame, oldest first: two keys hit together both go through, a frame apart
      while (q.length) {
        const e = q.shift();
        if (now - e.t > FRESH) continue;
        const c = e.code;
        if (KEYS.jump.indexOf(c) >= 0) { In.jump = true; break; }
        if (KEYS.attack.indexOf(c) >= 0) { In.attack = true; break; }
        if (KEYS.dash.indexOf(c) >= 0) { In.dash = true; break; }
        if (KEYS.ult.indexOf(c) >= 0) { In.ult = true; break; }
        let ab = -1;
        for (let i = 0; i < KEYS.ab.length; i++) if (KEYS.ab[i].indexOf(c) >= 0) ab = i;
        if (ab >= 0 && ab < f.cds.length) { In.ab = ab; break; }
      }
    }
  }

  /** play mode works everywhere now: a keyboard, or the touch controls (js/touch.js) on a phone or tablet */
  function hasKeyboard() { return true; }
  /** a phone or tablet (no keyboard to speak of) */
  function isTouch() {
    if (SL.Input.touchMode) return true;
    try { return !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches); } catch (e) { return false; }
  }

  /** the controls card: the keys on the left, and (given a fighter) what each of their move keys does */
  function drawControls(ctx, cx, top, def) {
    if (SL.Input.touchMode && SL.Touch) { SL.Touch.drawCard(ctx, cx, top, def); return; }
    const UI = SL.UI, INK = SL.INK, w = 900, h = 246, x = cx - w / 2;
    SL.Doodle.panel(ctx, x, top, w, h, 14, 'rgba(255,255,255,0.96)', INK, 2.5);
    SL.Doodle.title(ctx, 'CONTROLS', x + 34, top + 38, 30, { align: 'left', outer: false });
    ctx.textBaseline = 'alphabetic';
    const row = (kx, y, keys, what, col) => {
      SL.keyCap(ctx, keys, kx, y - 4);
      ctx.font = '600 15px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = col || INK;
      ctx.fillText(what, kx + 70, y);
    };
    const rows = ROWS.filter((r) => r[1].indexOf('abilities') < 0 && r[1].indexOf('ultimate') < 0);
    rows.forEach((r, i) => row(x + 106, top + 72 + i * 27, r[0], r[1]));
    const rx = x + 520;
    ctx.font = '700 13px ' + UI.FONT2;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8e897f';
    ctx.fillText(def ? def.name + '\'S MOVES' : 'MOVES', rx - 50, top + 34);
    for (let i = 0; i < 5; i++) {
      const ab = def && def.abilities[i];
      row(rx, top + 72 + i * 27, LABEL.ab[i] + '  /  ' + LABEL.abAlt[i], ab ? ab.name : 'ability ' + (i + 1));
    }
    row(rx, top + 72 + 5 * 27, LABEL.ult + '  /  C', (def ? def.ultimate.name : 'ultimate') + '  ·  at 50% health or lower', def ? def.colors.main : null);
  }

  SL.PlayerController = PlayerController;
  SL.Play = { KEYS, LABEL, ROWS, hasKeyboard, isTouch, drawControls, LEVELS: ['easy', 'normal', 'hard'] };
})();
