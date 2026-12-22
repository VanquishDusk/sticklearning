/* Stick Legends — THE ENGINEER, The Builder.
   An orange stickman in a yellow hard hat with a tool belt, and a wrench in his hand.
   THE WORKSHOP: before the fight starts he gets one minute to build a fighting machine, the RIG.
   He walks between a parts shelf and a bare frame with his tools (wrench, hammer, welder): bolt the frame
   together, carry parts over (one each for the TOP, FRONT, BACK and BASE of the rig), work each one in with
   the right tools in the right order, and upgrade what's built to MK II if there's time. He says when he's
   done; if the clock runs out first, whatever isn't finished falls off.
   THE RIG then fights beside him on its own (shooting, sawing, punching, zapping, healing him), it can be
   broken, and he can repair it with his blowtorch. Overdrive makes every part of it do its big move at once.
   Played by you, the workshop is a real minute of building; a CPU engineer builds in fast-forward.
   Unlock: win a HARD play-mode tournament as Rucket and as TechMaster. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, P = SL.P, PO = SL.POSES;
  const Au = () => SL.Audio;
  const TAU = Math.PI * 2;
  const INK = SL.INK;

  const KIT = 2.0;
  const ORANGE = '#ff8a1f', ORANGE_B = '#d9690e', ORANGE_RGB = '255,138,31';
  const HAT = '#ffd21f', HAT_D = '#d9a80c', HAT_L = '#fff1a0';
  const STEEL = '#9aa4ae', STEEL_D = '#626c77', STEEL_L = '#d3d9de', RUBBER = '#2c2b30', HAZ = '#ffcf1f';
  const GREEN_RGB = '96,220,120';
  const say = (x, y, s, col, size) => { if (!SL.Settings.get('hideCallouts')) FX.text(x, y, s, col || '#ffffff', size || 28); };

  // ---------------- the workshop: tools, parts, the frame ----------------
  const BUILD_T = 60;          // seconds on the clock
  const FF = 10;               // a CPU engineer builds in fast-forward
  const WALK = 540;
  const BIN_W = 60;
  const TOOLS = [
    { id: 'wrench', name: 'WRENCH', how: 'hold J and rock ← → to crank it', col: '#9aa4ae' },
    { id: 'hammer', name: 'HAMMER', how: 'tap J to hammer it in', col: '#c4742a' },
    { id: 'welder', name: 'WELDER', how: 'hold J and keep still to weld it', col: '#4ab8ff' },
  ];
  const TI = { wrench: 0, hammer: 1, welder: 2 };
  const SLOTS = ['top', 'front', 'back', 'base'];
  const SLOT = {
    top: { name: 'TOP', col: '#4a9be0' },
    front: { name: 'FRONT', col: '#e0503a' },
    back: { name: 'BACK', col: '#4fbf6a' },
    base: { name: 'BASE', col: '#e0b22a' },
  };
  const PARTS = {
    turret: { slot: 'top', name: 'TURRET', desc: 'shoots bolts at the foe', steps: ['wrench', 'welder'], up: ['wrench', 'hammer'], upDesc: 'twin barrels, faster' },
    rockets: { slot: 'top', name: 'ROCKET POD', desc: 'homing rockets every few seconds', steps: ['wrench', 'hammer', 'welder'], up: ['welder', 'wrench'], upDesc: 'two rockets at once' },
    tesla: { slot: 'top', name: 'TESLA COIL', desc: 'zaps a foe who comes near', steps: ['hammer', 'welder', 'wrench'], up: ['welder', 'welder'], upDesc: 'longer reach, zaps twice' },
    saw: { slot: 'front', name: 'BUZZSAW', desc: 'chews up anyone in front of it', steps: ['hammer', 'wrench'], up: ['welder', 'hammer'], upDesc: 'longer arm, faster' },
    glove: { slot: 'front', name: 'SPRING GLOVE', desc: 'punches a foe who comes close', steps: ['wrench', 'hammer'], up: ['hammer', 'wrench'], upDesc: 'harder and quicker' },
    armor: { slot: 'back', name: 'ARMOUR PLATE', desc: 'a tougher rig that stops shots', steps: ['hammer', 'welder'], up: ['hammer', 'welder'], upDesc: 'double plating' },
    repair: { slot: 'back', name: 'REPAIR ARM', desc: 'patches you up when you stand by it', steps: ['wrench', 'wrench', 'welder'], up: ['welder', 'wrench'], upDesc: 'heals twice as fast' },
    battery: { slot: 'back', name: 'BATTERY', desc: 'every part works faster', steps: ['wrench', 'welder'], up: ['hammer', 'welder'], upDesc: 'faster still' },
    treads: { slot: 'base', name: 'TREADS', desc: 'the rig drives after you', steps: ['hammer', 'wrench'], up: ['wrench', 'welder'], upDesc: 'faster, and it rams' },
    anchor: { slot: 'base', name: 'ANCHOR LEGS', desc: 'bolted to the floor: much tougher', steps: ['hammer', 'hammer'], up: ['welder'], upDesc: 'tougher still' },
  };
  const SHELF = ['turret', 'rockets', 'tesla', 'saw', 'glove', 'armor', 'repair', 'battery', 'treads', 'anchor'];
  const FRAME_STEPS = ['wrench', 'hammer', 'welder'];
  // how much one action does: a wrench crank, a hammer tap, a second of welding
  const CRANK = 1 / 6, TAP = 1 / 5, WELD_T = 1.3;
  /** a CPU's build: one part per slot */
  const PRESETS = [
    ['turret', 'glove', 'armor', 'anchor'],
    ['turret', 'saw', 'repair', 'treads'],
    ['rockets', 'glove', 'battery', 'treads'],
    ['tesla', 'saw', 'armor', 'anchor'],
    ['tesla', 'glove', 'repair', 'treads'],
    ['rockets', 'saw', 'battery', 'anchor'],
    ['turret', 'saw', 'armor', 'treads'],
  ];

  // ---------------- poses ----------------
  const K = {
    idle: P(0.1, -0.05, 0.75, 1.5, 0.45, 1.4, 0.4, -0.5, -0.35, -0.3),
    jab0: P(0.05, 0, 0.8, 1.9, 0.5, 1.8, 0.4, -0.4, -0.35, -0.2),
    jab1: P(0.3, 0.05, 1.62, 0.05, 0.6, 1.7, 0.55, -0.35, -0.5, -0.1),
    swingA: P(-0.15, -0.05, 2.4, 1.2, 0.5, 1.5, 0.4, -0.4, -0.4, -0.2),
    swingB: P(0.45, 0.15, 0.9, 0.2, 0.7, 1.4, 0.65, -0.6, -0.5, -0.3),
    slamA: P(-0.25, -0.15, 2.9, 0.5, 2.6, 0.6, 0.45, -0.4, -0.4, -0.2),
    slamB: P(0.6, 0.3, 1.0, 0.1, 0.9, 0.2, 0.85, -1.1, -0.5, -0.4),
    lobA: P(-0.15, -0.05, -0.5, 0.4, 0.5, 1.3, 0.5, -0.6, -0.4, -0.3),
    lobB: P(0.15, -0.1, 1.9, 0.05, 0.6, 1.2, 0.5, -0.4, -0.5, -0.2),
    gun: P(0.12, 0, 1.55, 0.0, 1.35, 0.35, 0.45, -0.4, -0.45, -0.2),
    torch: P(0.35, 0.1, 1.45, 0.25, 1.2, 0.6, 0.7, -0.9, -0.45, -0.4),
    jackA: P(0.35, 0.2, 1.0, 0.6, 0.85, 0.7, 0.6, -0.8, -0.4, -0.4),
    jackB: P(0.45, 0.25, 0.85, 0.55, 0.75, 0.65, 0.75, -1.0, -0.45, -0.5),
    command: P(-0.05, -0.15, 2.6, 0.3, 0.4, 1.3, 0.4, -0.4, -0.4, -0.2),
    airA: P(-0.2, -0.3, 2.8, 0.3, 2.2, 0.5, 0.8, -1.4, 0.2, -1.0),
    airB: P(0.5, 0.3, 0.7, 0.0, 0.6, 0.1, 0.9, -1.2, 0.0, -0.8),
    // the workshop
    carry: P(0.02, -0.1, 2.75, 0.55, 2.55, 0.6, 0.4, -0.5, -0.35, -0.3),
    hamA: P(0.15, 0.05, 2.5, 0.7, 1.1, 1.7, 0.5, -0.5, -0.4, -0.3),
    hamB: P(0.45, 0.2, 1.15, 0.15, 1.1, 1.7, 0.65, -0.7, -0.5, -0.35),
    crankA: P(0.28, 0.05, 1.5, 1.25, 1.3, 1.5, 0.55, -0.6, -0.4, -0.3),
    crankB: P(0.28, 0.05, 1.15, 0.35, 1.0, 0.7, 0.55, -0.6, -0.4, -0.3),
    weld: P(0.5, 0.25, 1.35, 0.3, 1.1, 0.9, 1.1, -1.7, -0.3, -1.2),
    think: P(0.05, -0.2, 0.6, 2.6, 0.45, 1.4, 0.4, -0.45, -0.35, -0.3),
    // the rest
    cutin: P(-0.1, -0.2, 2.4, 0.6, 1.2, 1.6, 0.45, -0.35, -0.45, -0.2),
    charge: P(0.2, 0.1, -1.0, 1.2, -0.9, 1.1, 0.6, -0.8, -0.4, -0.5),
    portrait: P(0.05, -0.05, 1.1, 2.4, 0.5, 1.9, 0.1, -0.05, -0.1, -0.05),
    victory: P(-0.1, -0.25, 2.9, 0.1, 0.5, 1.4, 0.3, -0.3, -0.3, -0.2),
    thumbs: P(0.0, -0.15, 1.3, 2.7, 0.45, 1.4, 0.35, -0.3, -0.35, -0.2),
  };

  // ---------------- small art helpers ----------------
  function inHead(ctx, J) { ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y); }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function bolt(ctx, x, y, r) { ctx.fillStyle = STEEL_L; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke(); }
  function scrap(x, y, n, sp) {
    for (let i = 0; i < n; i++) FX.add({ type: 'pixel', x: x + U.rand(-10, 10), y: y + U.rand(-10, 10), vx: U.rand(-1, 1) * (sp || 300), vy: U.rand(-1.3, -0.3) * (sp || 300), ay: 1600, life: U.rand(0.5, 0.9), size: U.rand(4, 9), color: U.pick(['154,164,174', '98,108,119', '211,217,222', '255,207,31']), add: false });
  }
  function weldSparks(x, y, n) {
    FX.sparks(x, y, n, U.pick(['255,240,180', '160,220,255', '255,255,255']), -Math.PI / 2, 1.6, 420);
    FX.add({ type: 'glow', x, y, life: 0.08, size: 26, color: '170,225,255' });
  }

  /** the tool icons (HUD, shelf, steps): drawn round 0,0 at size s */
  function toolIcon(ctx, id, s) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, s * 0.06);
    if (id === 'wrench') {
      ctx.rotate(-0.7);
      ctx.fillStyle = '#b8c1ca';
      ctx.fillRect(-s * 0.08, -s * 0.05, s * 0.62, s * 0.14); ctx.strokeRect(-s * 0.08, -s * 0.05, s * 0.62, s * 0.14);
      ctx.beginPath(); ctx.arc(-s * 0.22, s * 0.02, s * 0.2, 0.75, TAU - 0.75); ctx.lineTo(-s * 0.3, s * 0.02); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (id === 'hammer') {
      ctx.rotate(-0.6);
      ctx.fillStyle = '#9a6233'; ctx.fillRect(-s * 0.05, -s * 0.35, s * 0.1, s * 0.75); ctx.strokeRect(-s * 0.05, -s * 0.35, s * 0.1, s * 0.75);
      ctx.fillStyle = '#7b848e'; ctx.fillRect(-s * 0.28, -s * 0.48, s * 0.5, s * 0.18); ctx.strokeRect(-s * 0.28, -s * 0.48, s * 0.5, s * 0.18);
    } else {
      ctx.fillStyle = '#3c7fc4'; rr(ctx, -s * 0.3, -s * 0.12, s * 0.42, s * 0.24, s * 0.05); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9aa4ae'; ctx.fillRect(s * 0.12, -s * 0.05, s * 0.2, s * 0.1); ctx.strokeRect(s * 0.12, -s * 0.05, s * 0.2, s * 0.1);
      ctx.fillStyle = '#2b2a2f'; ctx.fillRect(-s * 0.22, s * 0.1, s * 0.1, s * 0.2);
      ctx.fillStyle = '#bfe6ff'; ctx.beginPath(); ctx.moveTo(s * 0.34, 0); ctx.lineTo(s * 0.5, -s * 0.07); ctx.lineTo(s * 0.48, s * 0.07); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // ---------------- the rig: drawing ----------------
  // all in the rig's own space: origin on the floor under its middle, x toward the foe (the ctx is mirrored), y up negative
  const BODY = { x0: -44, x1: 44, y0: -96, y1: -28 };
  function drawBody(ctx, A) {
    const b = BODY, w = b.x1 - b.x0, h = b.y1 - b.y0;
    // a frame still going together: its blueprint, and the beams that are in
    if (!A.frameDone) {
      ctx.save();
      ctx.setLineDash([7, 6]); ctx.strokeStyle = 'rgba(60,140,220,0.7)'; ctx.lineWidth = 2;
      ctx.strokeRect(b.x0, b.y0, w, h);
      ctx.restore();
      const k = A.frameK || 0;  // 0..3: one per step
      const beam = (x0, y0, x1, y1) => { ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = STEEL; ctx.lineWidth = 5; ctx.stroke(); };
      // feet: always there
      for (const x of [b.x0 + 6, b.x1 - 6]) { ctx.fillStyle = STEEL_D; ctx.fillRect(x - 5, b.y1, 10, -b.y1); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - 5, b.y1, 10, -b.y1); }
      const k0 = Math.min(1, k);
      if (k0 > 0) { beam(b.x0, b.y1, b.x0 + w * k0, b.y1); beam(b.x0, b.y1, b.x0, b.y1 - h * k0); beam(b.x1, b.y1, b.x1, b.y1 - h * k0); }
      const k1 = U.clamp(k - 1, 0, 1);
      if (k1 > 0) { beam(b.x0, b.y0, b.x0 + w * k1, b.y0); beam(b.x0, b.y1, b.x0 + w * k1, b.y1 - h * k1); }
      const k2 = U.clamp(k - 2, 0, 1);
      if (k2 > 0) { ctx.globalAlpha *= k2; ctx.fillStyle = STEEL; ctx.fillRect(b.x0 + 4, b.y0 + 4, w - 8, h - 8); ctx.globalAlpha /= k2 || 1; }
      return;
    }
    // the steel box
    ctx.fillStyle = A.flash > 0 ? '#ffffff' : STEEL;
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    rr(ctx, b.x0, b.y0, w, h, 6); ctx.fill(); ctx.stroke();
    // top bevel and a shadow side
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(b.x0 + 4, b.y0 + 3, w - 8, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(b.x0 + 3, b.y0 + 10, 10, h - 14);
    // the hazard band
    ctx.save(); rr(ctx, b.x0 + 2, b.y1 - 14, w - 4, 12, 3); ctx.clip();
    ctx.fillStyle = HAZ; ctx.fillRect(b.x0, b.y1 - 14, w, 12);
    ctx.fillStyle = INK; for (let x = b.x0 - 12; x < b.x1; x += 14) { ctx.beginPath(); ctx.moveTo(x, b.y1); ctx.lineTo(x + 7, b.y1); ctx.lineTo(x + 19, b.y1 - 14); ctx.lineTo(x + 12, b.y1 - 14); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(b.x0 + 2, b.y1 - 14, w - 4, 12);
    // rivets, a pressure gauge and the lamp
    for (const [x, y] of [[b.x0 + 7, b.y0 + 15], [b.x1 - 7, b.y0 + 15], [b.x0 + 7, b.y1 - 20], [b.x1 - 7, b.y1 - 20]]) bolt(ctx, x, y, 2.4);
    ctx.fillStyle = '#f7f4ec'; ctx.beginPath(); ctx.arc(8, -66, 11, 0, TAU); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
    const ga = -2.4 + 2.2 * (A.hpK === undefined ? 1 : A.hpK);
    ctx.strokeStyle = '#d8432c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, -66); ctx.lineTo(8 + Math.cos(ga) * 8, -66 + Math.sin(ga) * 8); ctx.stroke();
    const on = A.online, blink = on && Math.sin((A.t || 0) * 6) > -0.3;
    ctx.fillStyle = !on ? '#55595f' : (A.hpK < 0.3 ? (blink ? '#ff4a3a' : '#7a2a24') : (blink ? '#7cff7c' : '#2f8a3a'));
    ctx.beginPath(); ctx.arc(-26, b.y0 + 2, 5, Math.PI, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    if (on && blink) { ctx.globalAlpha *= 0.3; ctx.fillStyle = A.hpK < 0.3 ? '#ff4a3a' : '#7cff7c'; ctx.beginPath(); ctx.arc(-26, b.y0, 11, 0, TAU); ctx.fill(); ctx.globalAlpha /= 0.3; }
    // a broken rig: scorched and dented
    if (A.down) {
      ctx.fillStyle = 'rgba(28,27,31,0.55)';
      ctx.beginPath(); ctx.ellipse(-10, -58, 30, 18, 0.3, 0, TAU); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20, -90); ctx.lineTo(12, -70); ctx.lineTo(24, -60); ctx.lineTo(14, -40); ctx.stroke();
    }
  }
  function drawBase(ctx, id, mk, A) {
    if (id === 'treads') {
      const big = mk >= 2 ? 1.08 : 1;
      ctx.save(); ctx.scale(big, big);
      ctx.fillStyle = RUBBER; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      rr(ctx, -58, -30, 116, 30, 14); ctx.fill(); ctx.stroke();
      // lugs that run round with the treads
      ctx.strokeStyle = '#55545c'; ctx.lineWidth = 3;
      const off = ((A.tread || 0) % 14 + 14) % 14;
      for (let x = -50 + off; x < 50; x += 14) { ctx.beginPath(); ctx.moveTo(x, -30); ctx.lineTo(x, -25); ctx.moveTo(x, 0); ctx.lineTo(x, -5); ctx.stroke(); }
      for (const x of [-38, 0, 38]) {
        ctx.fillStyle = mk >= 2 ? ORANGE : '#7d858f'; ctx.beginPath(); ctx.arc(x, -15, 10, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.save(); ctx.translate(x, -15); ctx.rotate((A.tread || 0) / 10);
        ctx.fillStyle = INK; for (let i = 0; i < 3; i++) { ctx.rotate(TAU / 3); ctx.fillRect(-1.2, -8, 2.4, 6); }
        ctx.restore();
      }
      ctx.restore();
      if (mk >= 2) { // a ram on the front
        ctx.fillStyle = STEEL_D; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(56, -34); ctx.lineTo(72, -24); ctx.lineTo(72, -8); ctx.lineTo(56, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    } else if (id === 'anchor') {
      const th = mk >= 2 ? 9 : 7;
      for (const s of [-1, 1]) {
        for (const k of [0, 1]) {
          const x0 = s * (30 + k * 6), x1 = s * (58 + k * 8);
          ctx.strokeStyle = INK; ctx.lineWidth = th + 3; ctx.beginPath(); ctx.moveTo(x0, -30); ctx.lineTo(x1, -4); ctx.stroke();
          ctx.strokeStyle = k ? STEEL_D : STEEL; ctx.lineWidth = th; ctx.stroke();
          ctx.fillStyle = STEEL_D; ctx.fillRect(x1 - 11, -6, 22, 6); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x1 - 11, -6, 22, 6);
          bolt(ctx, x1 - 6, -3, 1.8); bolt(ctx, x1 + 6, -3, 1.8);
        }
        if (mk >= 2) { ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(s * 20, -30); ctx.lineTo(s * 40, -6); ctx.stroke(); ctx.strokeStyle = '#d8432c'; ctx.lineWidth = 3; ctx.stroke(); }
      }
      ctx.fillStyle = STEEL_D; ctx.fillRect(-40, -32, 80, 6); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-40, -32, 80, 6);
    }
  }
  function drawTop(ctx, id, mk, A) {
    ctx.save(); ctx.translate(0, BODY.y0);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    if (id === 'turret') {
      const aim = A.aim || 0;
      ctx.save(); ctx.translate(0, -10); ctx.rotate(aim);
      const barrels = mk >= 2 ? [-4.5, 4.5] : [0];
      for (const by of barrels) {
        const kick = (A.recoil || 0) * 6;
        ctx.fillStyle = STEEL_D; ctx.fillRect(4 - kick, by - 4, 34, 8); ctx.strokeRect(4 - kick, by - 4, 34, 8);
        ctx.fillStyle = INK; ctx.fillRect(36 - kick, by - 5, 5, 10);
      }
      if (A.muzzle > 0) { ctx.fillStyle = '#ffe878'; ctx.beginPath(); ctx.moveTo(42, -9); ctx.lineTo(62, 0); ctx.lineTo(42, 9); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = STEEL; ctx.beginPath(); ctx.arc(0, 0, 18, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ORANGE; ctx.fillRect(-14, -6, 28, 4);
      bolt(ctx, 0, -10, 3);
    } else if (id === 'rockets') {
      ctx.save(); ctx.translate(-2, -6); ctx.rotate(-0.42);
      ctx.fillStyle = '#5f7f4a'; rr(ctx, -20, -30, 46, 30, 4); ctx.fill(); ctx.stroke();
      const n = mk >= 2 ? 3 : 2, ready = A.loaded === undefined ? 1 : A.loaded;
      for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
        const y = -24 + j * 14 + (n === 3 ? 0 : 3), x = 26;
        ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, y + i * 0, 3, 5.5, 0, 0, TAU); ctx.fill();
        if (ready > (i * 2 + j) / (n * 2)) { ctx.fillStyle = '#d8432c'; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 4); ctx.closePath(); ctx.fill(); }
      }
      if (n === 3) { ctx.fillStyle = HAZ; ctx.fillRect(-16, -27, 6, 24); }
      ctx.fillStyle = '#f7f4ec'; ctx.fillRect(-10, -13, 22, 3); ctx.fillRect(-10, -8, 14, 2);
      ctx.restore();
      ctx.fillStyle = STEEL_D; ctx.fillRect(-12, -6, 24, 6); ctx.strokeRect(-12, -6, 24, 6);
    } else if (id === 'tesla') {
      const H = mk >= 2 ? 62 : 50;
      ctx.fillStyle = STEEL_D; ctx.fillRect(-14, -8, 28, 8); ctx.strokeRect(-14, -8, 28, 8);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -H); ctx.stroke();
      ctx.strokeStyle = STEEL_L; ctx.lineWidth = 3; ctx.stroke();
      const rings = mk >= 2 ? 5 : 3;
      for (let i = 0; i < rings; i++) {
        const y = -14 - i * ((H - 22) / rings), w = 16 - i * 1.5;
        ctx.fillStyle = '#c8743a'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, y, w, 4, 0, 0, TAU); ctx.fill(); ctx.stroke();
      }
      const ch = A.charge === undefined ? 0.5 : A.charge;
      ctx.fillStyle = '#dfe6ec'; ctx.beginPath(); ctx.arc(0, -H - 8, 10, 0, TAU); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
      if (A.online) {
        ctx.globalAlpha *= 0.25 + 0.5 * ch; ctx.fillStyle = '#9be8ff'; ctx.beginPath(); ctx.arc(0, -H - 8, 16 + 6 * ch, 0, TAU); ctx.fill(); ctx.globalAlpha /= 0.25 + 0.5 * ch;
        if (Math.random() < 0.3 + ch * 0.5) {
          ctx.strokeStyle = '#d9f7ff'; ctx.lineWidth = 1.6; ctx.beginPath();
          let x = 0, y = -H - 8; ctx.moveTo(x, y);
          const a = Math.random() * TAU; for (let i = 0; i < 4; i++) { x += Math.cos(a) * 6 + U.rand(-4, 4); y += Math.sin(a) * 6 + U.rand(-4, 4); ctx.lineTo(x, y); }
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  function drawFront(ctx, id, mk, A) {
    ctx.save(); ctx.translate(BODY.x1 - 2, -64);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    if (id === 'saw') {
      const L = (mk >= 2 ? 52 : 34) + (A.sawOut || 0), R = mk >= 2 ? 24 : 20;
      ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); ctx.stroke();
      ctx.strokeStyle = STEEL_D; ctx.lineWidth = 7; ctx.stroke();
      if (!A.sawGone) {
        ctx.save(); ctx.translate(L, 0); ctx.rotate(A.saw || 0);
        ctx.fillStyle = '#dfe6ec'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.lineTo(Math.cos(a + 0.2) * (R + 6), Math.sin(a + 0.2) * (R + 6)); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#b6bec6'; ctx.beginPath(); ctx.arc(0, 0, R * 0.55, 0, TAU); ctx.fill();
        ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
        if ((A.sawSpin || 0) > 0.5) { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(L, 0, R + 9, -0.8, 0.8); ctx.stroke(); }
      }
    } else if (id === 'glove') {
      const E = 16 + (A.glove || 0) * (mk >= 2 ? 170 : 130);
      // the spring
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0);
      const n = 7; for (let i = 1; i <= n; i++) ctx.lineTo((i / n) * E, i % 2 ? -8 : 8);
      ctx.lineTo(E, 0); ctx.stroke();
      ctx.strokeStyle = '#c3cad1'; ctx.lineWidth = 2.5; ctx.stroke();
      // the glove
      const gs = mk >= 2 ? 1.2 : 1;
      ctx.save(); ctx.translate(E + 12 * gs, 0); ctx.scale(gs, gs);
      ctx.fillStyle = '#f7f4ec'; ctx.fillRect(-14, -9, 8, 18); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-14, -9, 8, 18);
      ctx.fillStyle = '#d8432c'; ctx.beginPath(); ctx.ellipse(4, 0, 14, 15, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-2, -13, 6, 5, -0.4, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(6, -5, 6, 4, -0.5, 0, TAU); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function drawBack(ctx, id, mk, A, layer) {
    // armour goes on over the body; the rest hangs off the back of it
    if (id === 'armor') {
      if (layer !== 'over') return;
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
      const plate = (x0, y0, x1, y1, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y1); ctx.lineTo(x0, y1); ctx.closePath(); ctx.fill(); ctx.stroke(); };
      plate(BODY.x0 - 10, BODY.y0 - 4, BODY.x0 + 6, BODY.y1 + 2, '#6f7a85');
      plate(BODY.x0 - 4, BODY.y0 - 8, BODY.x1 - 10, BODY.y0 + 4, '#7f8a95');
      bolt(ctx, BODY.x0 - 2, BODY.y0 + 8, 2); bolt(ctx, BODY.x0 - 2, BODY.y1 - 6, 2);
      if (mk >= 2) {
        plate(BODY.x1 - 4, BODY.y0 + 6, BODY.x1 + 8, BODY.y1 - 2, '#6f7a85');
        ctx.fillStyle = HAZ; ctx.beginPath(); ctx.moveTo(BODY.x1 - 2, -70); ctx.lineTo(BODY.x1 + 6, -62); ctx.lineTo(BODY.x1 - 2, -54); ctx.closePath(); ctx.fill();
        bolt(ctx, BODY.x1 + 2, BODY.y0 + 12, 2); bolt(ctx, BODY.x1 + 2, BODY.y1 - 8, 2);
      }
      return;
    }
    if (layer === 'over') return;
    ctx.save(); ctx.translate(BODY.x0 + 2, -64);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    if (id === 'repair') {
      const a = A.arm === undefined ? -0.5 : A.arm;
      // two segments reaching back (toward whoever it's patching up)
      const j1 = { x: -24 * Math.cos(a), y: -24 * Math.sin(a) - 16 };
      const j2 = { x: j1.x - 26 * Math.cos(a * 0.4 - 0.6), y: j1.y + 26 * Math.sin(a * 0.4 - 0.6) };
      ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(j1.x, j1.y); ctx.lineTo(j2.x, j2.y); ctx.stroke();
      ctx.strokeStyle = '#4fbf6a'; ctx.lineWidth = 4.5; ctx.stroke();
      bolt(ctx, j1.x, j1.y, 3.5);
      ctx.save(); ctx.translate(j2.x, j2.y); ctx.rotate(Math.PI + a * 0.5); toolIcon(ctx, 'wrench', 26); ctx.restore();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-14, 6, 12, 12); ctx.strokeRect(-14, 6, 12, 12);
      ctx.fillStyle = '#3fbf4f'; ctx.fillRect(-10, 8, 4, 8); ctx.fillRect(-12, 10, 8, 4);
      if (mk >= 2) { ctx.fillStyle = '#3fbf4f'; ctx.beginPath(); ctx.arc(-8, -18, 4, 0, TAU); ctx.fill(); ctx.stroke(); }
    } else if (id === 'battery') {
      const n = mk >= 2 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const x = -22 - i * 20;
        ctx.fillStyle = '#2f6fb0'; rr(ctx, x, -26, 20, 52, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = STEEL_L; ctx.fillRect(x + 6, -31, 8, 5); ctx.strokeRect(x + 6, -31, 8, 5);
        const bars = 4, lit = Math.round(bars * (A.online ? 0.5 + 0.5 * Math.sin((A.t || 0) * 3 + i) * 0.5 + 0.5 : 0.25));
        for (let b = 0; b < bars; b++) { ctx.fillStyle = b < lit ? (b < 1 ? '#ffcf1f' : '#7cff7c') : '#1f3f62'; ctx.fillRect(x + 4, 16 - b * 9, 12, 6); }
        ctx.fillStyle = HAZ; ctx.beginPath(); ctx.moveTo(x + 11, -20); ctx.lineTo(x + 6, -12); ctx.lineTo(x + 10, -12); ctx.lineTo(x + 8, -4); ctx.lineTo(x + 14, -14); ctx.lineTo(x + 10, -14); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawPart(ctx, id, mk, A, layer) {
    const sl = PARTS[id].slot;
    if (sl === 'base') { if (layer !== 'over') drawBase(ctx, id, mk, A); }
    else if (sl === 'top') { if (layer !== 'over') drawTop(ctx, id, mk, A); }
    else if (sl === 'front') { if (layer !== 'over') drawFront(ctx, id, mk, A); }
    else drawBack(ctx, id, mk, A, layer);
  }
  /** a whole rig. R: { x, y, dir, parts: { slot: {id, mk, loose, si} }, A: animation state } */
  function drawRig(ctx, R) {
    const A = R.A;
    ctx.save();
    ctx.translate(R.x, R.y || 0); ctx.scale(R.dir, 1);
    if (A.lean) ctx.rotate(A.lean);
    if (A.shake > 0) ctx.translate(U.rand(-3, 3) * A.shake, U.rand(-2, 2) * A.shake);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const draw = (sl, layer) => {
      const p = R.parts[sl];
      if (!p) {
        if (R.blueprint && layer !== 'over') ghostSlot(ctx, sl);
        return;
      }
      if (p.loose) {
        ctx.save();
        const piv = MOUNT[sl]; ctx.translate(piv.x, piv.y); ctx.rotate(p.tilt || 0.12); ctx.translate(-piv.x, -piv.y + 4);
        ctx.globalAlpha *= 0.9;
        drawPart(ctx, p.id, 1, A, layer);
        ctx.restore();
      } else drawPart(ctx, p.id, p.mk, A, layer);
    };
    // behind the body: the back part and the base; then the body; then the rest
    draw('back', 'under');
    draw('base', 'under');
    if (!R.parts.base && !R.blueprint && A.frameDone) { for (const x of [-34, 34]) { ctx.fillStyle = STEEL_D; ctx.fillRect(x - 5, -28, 10, 28); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - 5, -28, 10, 28); } }
    drawBody(ctx, A);
    if (A.frameDone) { draw('top', 'under'); draw('front', 'under'); draw('back', 'over'); }
    ctx.restore();
  }
  const MOUNT = { top: { x: 0, y: BODY.y0 }, front: { x: BODY.x1, y: -64 }, back: { x: BODY.x0, y: -64 }, base: { x: 0, y: -14 } };
  function ghostSlot(ctx, sl) {
    if (sl === 'base' && !ghostSlot.frame) return;
    ctx.save();
    ctx.setLineDash([5, 5]); ctx.strokeStyle = SLOT[sl].col; ctx.globalAlpha *= 0.7; ctx.lineWidth = 2;
    const m = MOUNT[sl];
    if (sl === 'top') ctx.strokeRect(-20, BODY.y0 - 34, 40, 32);
    else if (sl === 'front') ctx.strokeRect(BODY.x1 + 2, -80, 40, 32);
    else if (sl === 'back') ctx.strokeRect(BODY.x0 - 42, -80, 40, 32);
    else ctx.strokeRect(-56, -28, 112, 26);
    ctx.setLineDash([]);
    ctx.fillStyle = SLOT[sl].col; ctx.font = '800 10px ' + SL.UI.FONT2; ctx.textAlign = 'center';
    const lx = sl === 'front' ? BODY.x1 + 22 : sl === 'back' ? BODY.x0 - 22 : 0, ly = sl === 'top' ? BODY.y0 - 14 : sl === 'base' ? -11 : -60;
    ctx.save(); ctx.translate(lx, ly); ctx.scale(ctx.getTransform().a < 0 ? -1 : 1, 1); ctx.fillText(SLOT[sl].name, 0, 3); ctx.restore();
    void m;
    ctx.restore();
  }

  // ---------------- the workshop session ----------------
  function bins(S) { return SHELF.map((id, i) => ({ id, x: S.shelf0 - S.d * i * BIN_W })); }
  /** the job left on a thing (the frame, or a slot): which tool it wants next, or null */
  function job(S, key) {
    if (key === 'frame') return S.frame.done ? null : FRAME_STEPS[S.frame.si];
    const p = S.slots[key];
    if (!p) return null;
    const P0 = PARTS[p.id];
    if (p.mk === 0) return P0.steps[p.si];
    if (p.mk === 1) return P0.up[p.si];
    return null;
  }
  function jobKeys(S) {
    const out = [];
    if (!S.frame.done) out.push('frame');
    for (const k of S.order) if (S.slots[k] && S.slots[k].mk === 0) out.push(k);
    for (const k of S.order) if (S.slots[k] && S.slots[k].mk === 1) out.push(k);
    return out;
  }
  function target(S) {
    if (S.target && job(S, S.target)) return S.target;
    S.target = null;
    return jobKeys(S)[0] || null;
  }
  function msg(S, s, col) { S.msg = { s, t: 2.2, col: col || '#ffffff' }; }

  /** how a CPU builds: a preset, how quick it is with its tools (its level) and how many upgrades it means to do */
  function cpuPlan(f) {
    const L = f.ctrl && f.ctrl.L, k = U.clamp(L ? L.abil : 0.8, 0.4, 1);
    const plan = U.pick(PRESETS).slice();
    const ups = k >= 0.95 ? U.pick([2, 3, 3, 4]) : k >= 0.8 ? U.pick([1, 2, 2, 3]) : k >= 0.7 ? U.pick([0, 1, 1, 2]) : U.pick([0, 0, 1]);
    return { plan, upOrder: plan.slice().sort(() => Math.random() - 0.5), ups, skill: k, tapT: 0, crankT: 0, crank: 1, thinkT: 0.4, sig: null, sigN: 0 };
  }

  /** the workshop's hints, said for a touch screen */
  const TAPS = [['Press 5 (or P)', 'Tap DONE'], ['Press 5', 'Tap DONE'], ['W / S', 'flick ▲ ▼'], ['A / D: walk', 'left thumb: walk'], ['1 2 3: tools  ·  5: done', 'tap a tool to hold it'], [/ \([123]\)/, '']];
  class Shop {
    constructor(f, m) {
      this.f = f; this.m = m;
      this.cpu = m.player !== f;
      this.d = f.facing || (f.side ? -1 : 1);
      this.x0 = f.x;
      this.frameX = f.x + this.d * 20;
      this.shelf0 = f.x - this.d * 210;
      this.bins = bins(this);
      this.lo = Math.min(this.frameX + this.d * 160, this.bins[this.bins.length - 1].x - this.d * 50);
      this.hi = Math.max(this.frameX + this.d * 160, this.bins[this.bins.length - 1].x - this.d * 50);
      this.time = BUILD_T;
      this.frame = { si: 0, prog: 0, done: false };
      this.slots = { top: null, front: null, back: null, base: null };
      this.order = [];
      this.target = null;
      this.carry = null;
      this.tool = 0;
      this.msg = null;
      this.lastCrank = 0; this.swing = 0; this.welding = 0; this.cranking = 0;
      this.confirm = 0;
      this.over = 0;      // the wrap-up after the clock stops
      this.finished = false;
      this.ph = 0;
      this.t = 0;
      this.A = { t: 0, frameDone: false, frameK: 0, online: false, hpK: 1 };
      f.x = this.x0 - this.d * 90; f.y = 0; f.facing = this.d; f.vx = f.vy = 0;
      f.setState('idle', true);
      f.pup.fx.tool = 'wrench';
      if (this.cpu) this.ai = cpuPlan(f);
      this.ent = m.addEnt({ kind: 'fx', layer: 'back', dead: false, shop: this, update() {}, draw: (ctx) => this.drawWorld(ctx) });
      msg(this, this.cpu ? f.def.name + ' IS BUILDING' : 'BUILD YOUR RIG!', HAT);
    }
    get focus() {
      const mid = (this.frameX + this.bins[this.bins.length - 1].x) / 2;
      return { x: U.lerp(mid, this.f.x, 0.25), y: -170, z: 0.92, k: 4 };
    }
    // ---- input: the keyboard (you), or the CPU's plan ----
    input(dt) {
      const In = { mx: 0, act: false, actP: false, up: false, dn: false, tool: -1, done: false };
      if (this.cpu) return this.cpuInput(dt, In);
      const KEYS = SL.Play.KEYS, D = SL.Input.down, q = SL.Input.q, now = performance.now();
      const held = (list) => list.some((c) => D[c]);
      In.mx = (held(KEYS.right) ? 1 : 0) - (held(KEYS.left) ? 1 : 0);
      In.act = held(KEYS.attack);
      while (q.length) {
        const e = q.shift();
        if (now - e.t > 300) continue;
        const c = e.code;
        if (KEYS.attack.includes(c)) In.actP = true;
        else if (c === 'KeyW' || c === 'ArrowUp') In.up = true;
        else if (c === 'KeyS' || c === 'ArrowDown') In.dn = true;
        else if (c === 'Enter' || c === 'NumpadEnter') In.done = true;
        else for (let i = 0; i < KEYS.ab.length; i++) if (KEYS.ab[i].includes(c)) { if (i < 3) In.tool = i; else if (i === 4) In.done = true; }
      }
      // the same from the touch controls: the stick, a flick of it up or down, and J
      const Tc = SL.Touch && SL.Touch.shop() ? SL.Touch : null;
      if (Tc) {
        if (Tc.mx) In.mx = Tc.mx;
        if (Object.values(Tc.held).some((b) => b.id === 'attack')) In.act = true;
        while (Tc.q.length) { const e = Tc.q.shift(); if (e.a === 'attack' && now - e.t < 300) In.actP = true; }
        if (Tc.up && !this.tUp) In.up = true;
        if (Tc.down && !this.tDn) In.dn = true;
        this.tUp = Tc.up; this.tDn = Tc.down;
      }
      const M = SL.Input.mouse;
      if (M.clicked) {
        // the DONE button and the tool slots, bottom of the screen
        if (Math.abs(M.x - 1110) < 80 && Math.abs(M.y - 664) < 26) { In.done = true; M.clicked = false; }
        for (let i = 0; i < 3; i++) if (Math.abs(M.x - (520 + i * 120)) < 50 && Math.abs(M.y - 664) < 30) { In.tool = i; M.clicked = false; }
      }
      return In;
    }
    cpuInput(dt, In) {
      const ai = this.ai, f = this.f, k = ai.skill;
      ai.tapT -= dt; ai.crankT -= dt; ai.thinkT -= dt;
      if (ai.thinkT > 0) return In;
      // what's next: the frame, then each part fetched and built, then as many upgrades as it has in mind
      const plan = ai.plan;
      let goal = null;
      if (!this.frame.done) goal = { k: 'work', key: 'frame' };
      if (!goal) for (const id of plan) { const sl = PARTS[id].slot, p = this.slots[sl]; if (!p || p.id !== id) { goal = { k: 'fetch', id }; break; } if (p.mk === 0) { goal = { k: 'work', key: sl }; break; } }
      if (!goal) {
        let ups = 0;
        for (const id of ai.upOrder) { const p = this.slots[PARTS[id].slot]; if (p.mk === 2) ups++; else if (p.mk === 1 && p.si > 0) { goal = { k: 'work', key: PARTS[id].slot }; break; } }
        if (!goal && ups < ai.ups) for (const id of ai.upOrder) { const sl = PARTS[id].slot; if (this.slots[sl].mk === 1) { goal = { k: 'work', key: sl }; break; } }
      }
      if (!goal) { In.done = true; return In; }
      // it works from the shelf side of the frame, facing it
      const work = this.frameX - this.d * 64;
      const go = (x) => { if (Math.abs(f.x - x) > 10) { In.mx = U.sign(x - f.x); return false; } return true; };
      const pause = () => { ai.thinkT = U.rand(0.2, 0.45) + (1 - k) * 0.9; };
      if (goal.k === 'fetch') {
        if (this.carry !== goal.id) {
          const b = this.bins.find((q) => q.id === goal.id);
          if (go(b.x)) { In.actP = true; pause(); }
        } else if (go(work)) { In.actP = true; pause(); }
        return In;
      }
      if (!go(work)) return In;
      this.target = goal.key;
      const need = job(this, goal.key);
      if (need === null) return In;
      // a step just finished: it stops and looks at the blueprint
      const T = goal.key === 'frame' ? this.frame : this.slots[goal.key], sig = goal.key + (T.mk || 0) + ':' + T.si;
      if (ai.sig !== sig) { ai.sig = sig; if (ai.sigN++) { pause(); return In; } }
      if (this.tool !== TI[need]) { In.tool = TI[need]; ai.thinkT = 0.2 + (1 - k) * 0.4; return In; }
      if (need === 'hammer') { if (ai.tapT <= 0) { In.actP = true; ai.tapT = 0.17 + (1 - k) * 0.16; } }
      else if (need === 'wrench') { In.act = true; if (ai.crankT <= 0) { ai.crank = -ai.crank; ai.crankT = 0.13 + (1 - k) * 0.1; } In.mx = ai.crank; }
      else { In.act = true; In.mx = 0; }
      return In;
    }
    // ---- one step of building ----
    step(dt) {
      const f = this.f;
      this.t += dt;
      this.A.t = this.t;
      if (this.msg) { this.msg.t -= dt; if (this.msg.t <= 0) this.msg = null; }
      this.swing = Math.max(0, this.swing - dt);
      this.confirm = Math.max(0, this.confirm - dt);
      if (this.over > 0) { this.over += dt; this.pose(dt, 0); return; }
      this.time -= dt;
      const In = this.input(dt);
      if (In.tool >= 0 && In.tool !== this.tool) { this.tool = In.tool; Au().play('click', 0.5); }
      const atFrame = Math.abs(f.x - this.frameX) < 90;
      const tg = atFrame && !this.carry ? target(this) : null;
      const need = tg ? job(this, tg) : null;
      const right = need && TI[need] === this.tool;
      // pick what to work on
      if (atFrame && !this.carry && (In.up || In.dn)) {
        const ks = jobKeys(this);
        if (ks.length) { const i = ks.indexOf(tg); this.target = ks[((i < 0 ? 0 : i) + (In.up ? -1 : 1) + ks.length) % ks.length]; Au().play('tick', 0.4); }
      }
      // holding J at the frame keeps you there (so the wrench's ← → cranks instead of walking off)
      const holding = In.act && right && (need === 'wrench' || need === 'welder');
      const planted = In.act && atFrame && !this.carry && !!tg;
      if (!holding) this.lastCrank = 0;
      let mx = holding || planted ? 0 : In.mx;
      if (mx) { f.x = U.clamp(f.x + mx * WALK * dt, this.lo, this.hi); f.facing = mx; this.ph += dt * 11; }
      else if (atFrame && !this.carry) f.facing = U.sign(this.frameX - f.x) || this.d;
      // J: pick up, put down, use the tool
      if (In.actP) this.act(atFrame, tg, need, right);
      this.cranking = Math.max(0, this.cranking - dt);
      this.welding = 0;
      if (holding && need === 'wrench' && In.mx && In.mx !== this.lastCrank) {
        this.lastCrank = In.mx; this.cranking = 0.2;
        this.work(tg, CRANK);
        Au().play('click', 0.35);
      }
      if (holding && need === 'welder' && In.mx === 0) {
        this.welding = 1;
        this.work(tg, dt / WELD_T);
        const J = f.pup.J;
        if (Math.random() < dt * 30) weldSparks(J.hF.x + f.facing * 18, J.hF.y + 2, 3);
        if (Math.random() < dt * 8) Au().play('crackle', 0.25);
      }
      if (In.done) {
        if (this.confirm > 0 || this.cpu) this.finish(false);
        else { this.confirm = 2; msg(this, 'Press 5 (or P) again to start the fight', HAT); Au().play('tick', 0.6); }
      }
      if (this.time <= 0) { this.time = 0; this.finish(true); }
      this.pose(dt, mx);
    }
    act(atFrame, tg, need, right) {
      const f = this.f;
      if (this.carry) {
        const P0 = PARTS[this.carry], sl = P0.slot;
        if (atFrame) {
          if (!this.frame.done) { msg(this, 'Put the frame together first!', '#ff8a6a'); Au().play('clack', 0.6); return; }
          const old = this.slots[sl];
          this.slots[sl] = { id: this.carry, si: 0, prog: 0, mk: 0, tilt: U.rand(-0.18, 0.18) };
          if (!this.order.includes(sl)) this.order.push(sl);
          this.target = sl;
          msg(this, old ? 'Swapped the ' + PARTS[old.id].name + ' for the ' + P0.name : P0.name + ' on the ' + SLOT[sl].name + ': now work it in', '#ffffff');
          this.carry = null;
          Au().play('clang', 0.6); scrap(this.frameX, -70, 4, 160);
          return;
        }
        const b = this.bins.find((q) => Math.abs(q.x - f.x) < BIN_W / 2);
        if (b) { this.carry = b.id === this.carry ? null : b.id; Au().play('thunk', 0.4); if (this.carry) msg(this, PARTS[b.id].name + ': ' + PARTS[b.id].desc); return; }
        msg(this, 'Take it to the frame'); return;
      }
      const b = !atFrame && this.bins.find((q) => Math.abs(q.x - f.x) < BIN_W / 2);
      if (b) { this.carry = b.id; Au().play('thunk', 0.5); msg(this, PARTS[b.id].name + ' (' + SLOT[PARTS[b.id].slot].name + '): ' + PARTS[b.id].desc); return; }
      if (!atFrame) return;
      if (!need) { msg(this, jobKeys(this).length ? 'Pick something to work on (W / S)' : 'Nothing left to do! Press 5 when you\'re ready', '#7cff7c'); return; }
      if (!right) { msg(this, 'That needs the ' + TOOLS[TI[need]].name + ' (' + (TI[need] + 1) + ')', '#ff8a6a'); Au().play('clack', 0.7); this.swing = 0.12; return; }
      if (need === 'hammer') {
        this.swing = 0.16;
        this.work(tg, TAP);
        const J = f.pup.J;
        FX.sparks(J.hF.x + f.facing * 16, J.hF.y, 4, '255,240,200', -Math.PI / 2, 1.2, 300);
        Au().play('clang', 0.45);
      }
    }
    work(key, amt) {
      const isF = key === 'frame', T = isF ? this.frame : this.slots[key];
      T.prog += amt;
      if (T.prog < 1 - 1e-6) return;
      T.prog = 0; T.si++;
      const x = this.frameX, P0 = !isF && PARTS[T.id];
      const list = isF ? FRAME_STEPS : T.mk === 0 ? P0.steps : P0.up;
      Au().play('chime', 0.4);
      if (T.si < list.length) return;
      T.si = 0;
      const yell = (s2, col) => { if (!this.cpu) say(x, -330, s2, col, 26); };
      if (isF) { T.done = true; this.A.frameDone = true; yell('FRAME DONE!', HAT); msg(this, 'Frame done! Now fetch parts from the shelf', '#7cff7c'); }
      else {
        T.mk++;
        yell(P0.name + (T.mk === 2 ? ' MK II!' : ' BUILT!'), T.mk === 2 ? '#ffcf1f' : '#7cff7c');
        if (T.mk === 1) msg(this, P0.name + ' works! Do it again for MK II: ' + P0.upDesc, '#7cff7c');
      }
      scrap(x, -80, 8, 260);
      Au().play('clang', 0.8);
      if (this.target === key && !job(this, key)) this.target = null;
    }
    finish(timeUp) {
      if (this.over > 0) return;
      this.over = 0.001;
      const f = this.f, m = this.m;
      // anything not finished falls off
      for (const k of SLOTS) {
        const p = this.slots[k];
        if (p && p.mk === 0) { this.slots[k] = null; scrap(this.frameX, -60, 6, 240); }
      }
      if (!this.frame.done) { for (const k of SLOTS) this.slots[k] = null; scrap(this.frameX, -50, 10, 300); }
      this.carry = null;
      this.A.online = this.frame.done;
      m.announce(timeUp ? 'TIME!' : this.frame.done ? 'RIG ONLINE!' : 'NO RIG...', { size: 84, life: 1.1, grad: [[0, '#ffffff'], [1, HAT]] });
      Au().play(timeUp ? 'bell' : 'chime', 0.8);
      if (this.frame.done) { FX.ring(this.frameX, -60, { r0: 10, r1: 140, life: 0.4, color: GREEN_RGB, w: 6 }); }
      void f;
    }
    /** the engineer's body while he builds */
    pose(dt, mx) {
      const f = this.f, pup = f.pup, tmp = f._tmp2;
      pup.fx.carry = this.carry;
      pup.fx.tool = this.carry ? 'none' : TOOLS[this.tool].id;
      pup.fx.weld = this.welding;
      if (this.over > 0) { SL.copyPose(tmp, this.frame.done ? K.thumbs : K.think); f.facing = this.d; pup.fx.tool = 'wrench'; }
      else if (this.welding) SL.copyPose(tmp, K.weld);
      else if (this.cranking > 0) SL.copyPose(tmp, this.lastCrank > 0 ? K.crankA : K.crankB);
      else if (this.swing > 0) SL.copyPose(tmp, this.swing > 0.08 ? K.hamA : K.hamB);
      else if (mx) {
        SL.runPose(tmp, this.ph, 0.7);
        if (this.carry) { tmp[2] = K.carry[2]; tmp[3] = K.carry[3]; tmp[4] = K.carry[4]; tmp[5] = K.carry[5]; tmp[0] = 0.05; }
      } else SL.copyPose(tmp, this.carry ? K.carry : K.idle);
      pup.set(tmp, mx ? 22 : 18);
      pup.place(f.x, 0, f.facing, true);
      pup.update(dt);
    }
    /** a frame of the session: true when it's over */
    update(dt) {
      if (this.finished) return true;
      const I = SL.Input;
      // watching a CPU build: ENTER (or a click) skips to the end of it
      if (this.cpu && this.over === 0 && (I.hit('confirm') || I.click())) this.skip();
      const n = this.cpu && this.over === 0 ? FF : 1;
      for (let i = 0; i < n; i++) this.step(dt);
      if (this.over > 1.4) { this.finished = true; return true; }
      return false;
    }
    skip() { let g = 0; while (this.over === 0 && g++ < 6000) this.step(1 / 60); }
    /** done: the rig goes live, the engineer goes back to his mark */
    close() {
      const f = this.f, m = this.m;
      this.ent.dead = true;
      if (SL.Touch) SL.Touch.reset();
      // he goes back to his mark, just behind his rig
      f.x = this.x0 - this.d * 50; f.facing = this.d;
      f.pup.fx.carry = null; f.pup.fx.tool = 'wrench'; f.pup.fx.weld = 0;
      const B = { frame: this.frame.done, parts: {} };
      if (this.frame.done) for (const k of SLOTS) if (this.slots[k]) B.parts[k] = { id: this.slots[k].id, mk: this.slots[k].mk };
      st(f).build = B;
      if (B.frame) st(f).rig = m.addEnt(new Rig(f, B, this.frameX));
    }
    // ---- drawing ----
    drawWorld(ctx) {
      const f = this.f;
      // the shelf
      const b0 = this.bins[0].x, b1 = this.bins[this.bins.length - 1].x, L = Math.min(b0, b1) - BIN_W / 2 - 8, R = Math.max(b0, b1) + BIN_W / 2 + 8;
      ctx.save(); ctx.lineJoin = 'round';
      ctx.fillStyle = '#5d4a3a'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      for (const x of [L, R - 10]) { ctx.fillRect(x, -150, 10, 150); ctx.strokeRect(x, -150, 10, 150); }
      ctx.fillStyle = '#8a6d52'; ctx.fillRect(L - 4, -58, R - L + 8, 10); ctx.strokeRect(L - 4, -58, R - L + 8, 10);
      ctx.fillRect(L - 4, -150, R - L + 8, 8); ctx.strokeRect(L - 4, -150, R - L + 8, 8);
      // the sign on top
      ctx.fillStyle = HAT; ctx.fillRect((L + R) / 2 - 64, -182, 128, 26); ctx.strokeRect((L + R) / 2 - 64, -182, 128, 26);
      ctx.fillStyle = INK; ctx.font = '900 16px ' + SL.UI.FONT2; ctx.textAlign = 'center'; ctx.fillText('PARTS', (L + R) / 2, -163);
      const near = !this.carry && Math.abs(f.x - this.frameX) >= 90 ? this.bins.find((q) => Math.abs(q.x - f.x) < BIN_W / 2) : null;
      for (const b of this.bins) {
        const P0 = PARTS[b.id], col = SLOT[P0.slot].col, hot = near === b || (this.carry && Math.abs(b.x - f.x) < BIN_W / 2);
        // a crate with the part in it
        ctx.fillStyle = hot ? '#fff6c8' : '#e9dfcf'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
        ctx.fillRect(b.x - 26, -48, 52, 48); ctx.strokeRect(b.x - 26, -48, 52, 48);
        ctx.fillStyle = col; ctx.fillRect(b.x - 26, -48, 52, 7); ctx.strokeRect(b.x - 26, -48, 52, 7);
        ctx.save(); ctx.translate(b.x, -78); ctx.scale(0.42 * this.d, 0.42);
        this.partIcon(ctx, b.id);
        ctx.restore();
        ctx.fillStyle = INK; ctx.font = '800 9px ' + SL.UI.FONT2; ctx.textAlign = 'center';
        const words = P0.name.split(' ');
        words.forEach((w, i) => ctx.fillText(w, b.x, -26 + i * 10 - (words.length - 1) * 4));
        if (this.carry === b.id) { ctx.fillStyle = 'rgba(28,27,31,0.35)'; ctx.fillRect(b.x - 26, -48, 52, 48); }
      }
      ctx.restore();
      // the rig as it stands
      const parts = {};
      for (const k of SLOTS) { const p = this.slots[k]; if (p) parts[k] = { id: p.id, mk: p.mk === 0 ? 1 : p.mk, loose: p.mk === 0, tilt: p.tilt }; }
      this.A.frameK = this.frame.done ? 3 : this.frame.si + this.frame.prog;
      ghostSlot.frame = this.frame.done;
      drawRig(ctx, { x: this.frameX, y: 0, dir: this.d, parts, A: this.A, blueprint: this.over === 0 });
      // what he's working on: its steps, over the frame
      if (this.over === 0) {
        const tg = target(this);
        if (tg) {
          const isF = tg === 'frame', T = isF ? this.frame : this.slots[tg], P0 = !isF && PARTS[T.id];
          const list = isF ? FRAME_STEPS : T.mk === 0 ? P0.steps : P0.up;
          const name = isF ? 'FRAME' : P0.name + (T.mk === 1 ? ' → MK II' : '');
          const y = -250, x = this.frameX, w = Math.max(150, list.length * 46 + 30);
          ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
          rr(ctx, x - w / 2, y - 26, w, 70, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = isF ? '#3a7bd5' : SLOT[P0.slot].col; ctx.font = '900 14px ' + SL.UI.FONT2; ctx.textAlign = 'center'; ctx.fillText(name, x, y - 8);
          list.forEach((tid, i) => {
            const cx = x + (i - (list.length - 1) / 2) * 46, cy = y + 20, done = i < T.si, cur = i === T.si;
            ctx.fillStyle = done ? '#c8f0c8' : cur ? '#fff1a0' : '#eeeae2';
            ctx.beginPath(); ctx.arc(cx, cy, 17, 0, TAU); ctx.fill(); ctx.lineWidth = cur ? 3 : 2; ctx.strokeStyle = cur ? '#d9690e' : INK; ctx.stroke();
            if (cur && T.prog > 0) { ctx.strokeStyle = '#3fbf4f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, 17, -Math.PI / 2, -Math.PI / 2 + TAU * T.prog); ctx.stroke(); }
            ctx.save(); ctx.translate(cx, cy); toolIcon(ctx, tid, 24); ctx.restore();
            if (done) { ctx.strokeStyle = '#2f8a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 8, cy); ctx.lineTo(cx - 2, cy + 6); ctx.lineTo(cx + 9, cy - 7); ctx.stroke(); }
          });
        }
      }
    }
    /** a part on its own (the shelf, the HUD) */
    partIcon(ctx, id) {
      const A = { t: this.t, online: true, saw: this.t * 2, aim: -0.2, glove: 0, arm: -0.4, charge: 0.5 };
      const sl = PARTS[id].slot;
      ctx.save();
      if (sl === 'top') ctx.translate(0, -BODY.y0 - 20);
      else if (sl === 'front') ctx.translate(-BODY.x1 - 20, 64);
      else if (sl === 'back') { ctx.translate(-BODY.x0 + 20, 64); if (id === 'armor') ctx.translate(-20, 0); }
      else ctx.translate(0, 18);
      drawPart(ctx, id, 1, A, 'under'); drawPart(ctx, id, 1, A, 'over');
      ctx.restore();
    }
    drawHUD(ctx) {
      const UI = SL.UI, f = this.f, say2 = (s) => (SL.Input.touchMode ? TAPS.reduce((q, [a, b]) => q.replace(a, b), s) : s);
      ctx.save();
      // the clock
      const sec = Math.ceil(this.time), low = this.time < 10 && this.over === 0;
      UI.slant(ctx, 640 - 150, 18, 300, 74, 12, 'rgba(255,255,255,0.95)', INK, 2.5);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8e897f'; ctx.font = '800 13px ' + UI.FONT2; ctx.fillText(f.def.name + '\'S WORKSHOP', 640, 40);
      ctx.fillStyle = low && Math.sin(this.t * 12) > 0 ? '#d8432c' : INK; ctx.font = '900 36px ' + UI.FONT2;
      ctx.fillText(Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'), 640, 80);
      if (this.cpu) {
        ctx.fillStyle = 'rgba(28,27,31,0.75)'; ctx.font = '800 15px ' + UI.FONT2;
        ctx.fillText(this.over > 0 ? '' : '▶▶  building in fast-forward  ·  ENTER to skip', 640, 116);
      }
      // the blueprint: what's on the rig
      const bx = 22, by = 120, bw = 250;
      UI.slant(ctx, bx, by, bw, 196, 10, 'rgba(232,242,255,0.95)', INK, 2.5);
      ctx.textAlign = 'left'; ctx.fillStyle = '#2f5f9a'; ctx.font = '900 16px ' + UI.FONT2; ctx.fillText('BLUEPRINT', bx + 18, by + 26);
      const tg = this.over === 0 && !this.carry ? target(this) : null;
      const row = (y, label, col, text, state, hot) => {
        if (hot) { ctx.fillStyle = 'rgba(255,207,31,0.35)'; ctx.fillRect(bx + 10, y - 15, bw - 20, 24); }
        ctx.fillStyle = col; ctx.font = '900 12px ' + UI.FONT2; ctx.fillText(label, bx + 18, y);
        ctx.fillStyle = INK; ctx.font = '700 13px ' + UI.FONT2; ctx.fillText(text, bx + 78, y);
        ctx.textAlign = 'right'; ctx.font = '900 12px ' + UI.FONT2;
        ctx.fillStyle = state === 'MK II' ? '#c48a00' : state === 'BUILT' || state === 'DONE' ? '#2f8a3a' : '#8e897f';
        ctx.fillText(state, bx + bw - 16, y); ctx.textAlign = 'left';
      };
      row(by + 54, 'FRAME', '#3a7bd5', 'the chassis', this.frame.done ? 'DONE' : (this.frame.si + '/' + FRAME_STEPS.length), tg === 'frame');
      SLOTS.forEach((k, i) => {
        const p = this.slots[k];
        const text = p ? PARTS[p.id].name : '—';
        const state = !p ? '' : p.mk === 2 ? 'MK II' : p.mk === 1 ? 'BUILT' : 'LOOSE ' + p.si + '/' + PARTS[p.id].steps.length;
        row(by + 84 + i * 28, SLOT[k].name, SLOT[k].col, text, state, tg === k);
      });
      // the toolbelt and the DONE button (yours only)
      if (!this.cpu && this.over === 0) {
        for (let i = 0; i < 3; i++) {
          const x = 520 + i * 120, y = 664, on = this.tool === i;
          UI.slant(ctx, x - 50, y - 30, 100, 60, 8, on ? '#fff1a0' : 'rgba(255,255,255,0.92)', on ? '#d9690e' : INK, on ? 3.5 : 2);
          ctx.save(); ctx.translate(x - 16, y - 4); toolIcon(ctx, TOOLS[i].id, 34); ctx.restore();
          ctx.fillStyle = INK; ctx.font = '900 12px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillText(TOOLS[i].name, x + 16, y + 20);
          SL.keyCap(ctx, String(i + 1), x + 26, y - 12);
        }
        const c = this.confirm > 0;
        UI.slant(ctx, 1030, 638, 160, 52, 10, c ? '#7cff7c' : HAT, INK, 3);
        ctx.fillStyle = INK; ctx.font = '900 22px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillText(c ? 'SURE?' : 'DONE', 1110, 671);
        SL.keyCap(ctx, '5', 1048, 652);
        // what J does right now
        const atFrame = Math.abs(f.x - this.frameX) < 90;
        let hint = '';
        if (this.carry) hint = atFrame ? 'J: put the ' + PARTS[this.carry].name + ' on the rig' : 'carry it to the frame  ·  J at the shelf: put it back';
        else if (atFrame) { const need = tg && job(this, tg); hint = need ? (TI[need] === this.tool ? TOOLS[this.tool].how : 'switch to the ' + TOOLS[TI[need]].name + ' (' + (TI[need] + 1) + ')') + '  ·  W / S: work on something else' : jobKeys(this).length ? 'W / S: pick what to work on' : 'all done: press 5 to fight'; }
        else { const b = this.bins.find((q) => Math.abs(q.x - f.x) < BIN_W / 2); hint = b ? 'J: take the ' + PARTS[b.id].name + ' (' + SLOT[PARTS[b.id].slot].name + ')  ·  ' + PARTS[b.id].desc : 'A / D: walk  ·  J: pick up / use  ·  1 2 3: tools  ·  5: done'; }
        hint = say2(hint);
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = '800 16px ' + UI.FONT2; ctx.textAlign = 'center';
        const w = ctx.measureText(hint).width + 30;
        UI.slant(ctx, 640 - w / 2, 588, w, 30, 6, 'rgba(28,27,31,0.82)', null, 0);
        ctx.fillStyle = '#ffffff'; ctx.fillText(hint, 640, 609);
      }
      if (this.msg) {
        ctx.globalAlpha = Math.min(1, this.msg.t * 2);
        ctx.font = '900 20px ' + UI.FONT2; ctx.textAlign = 'center';
        const s = say2(this.msg.s), w = ctx.measureText(s).width + 40;
        UI.slant(ctx, 640 - w / 2, 136, w, 34, 8, 'rgba(28,27,31,0.85)', null, 0);
        ctx.fillStyle = this.msg.col; ctx.fillText(s, 640, 160);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
  }

  // ---------------- his state ----------------
  function st(f) { if (!f.eng) f.eng = { build: null, rig: null }; return f.eng; }
  const rigOf = (f) => { const r = st(f).rig; return r && !r.dead && !r.down ? r : null; };

  // ---------------- the rig in the fight ----------------
  class Rig {
    constructor(f, B, x) {
      this.kind = 'rig'; this.layer = 'back'; this.f = f; this.owner = f; this.dead = false;
      this.B = B; this.x = x; this.y = 0; this.dir = f.facing; this.facing = this.dir;
      const P0 = B.parts, has = (id) => { for (const k in P0) if (P0[k].id === id) return P0[k].mk; return 0; };
      this.has = has;
      const hpk = (f.m.hpMult || 2) / 2;
      let hp = 170;
      if (has('anchor')) hp *= has('anchor') >= 2 ? 1.8 : 1.45;
      if (has('armor')) hp *= has('armor') >= 2 ? 2.1 : 1.6;
      this.maxHp = this.hp = Math.round(hp * hpk);
      this.parts = {}; for (const k in P0) this.parts[k] = { id: P0[k].id, mk: P0[k].mk };
      this.A = { t: 0, frameDone: true, online: true, hpK: 1, aim: 0, saw: 0, glove: 0, arm: -0.5, charge: 0, loaded: 1 };
      this.cd = { turret: 1, rockets: 2.5, tesla: 1, glove: 0, ram: 0 };
      this.seen = new WeakSet();
      this.boost = 0; this.burst = 0; this.burstT = 0; this.salvo = 0; this.salvoT = 0; this.punchT = 0; this.punchBig = false; this.charge = 0; this.flyT = 0;
      this.sawProj = null;
    }
    get rate() { const b = this.has('battery'); return (b >= 2 ? 1.6 : b ? 1.3 : 1) * (this.boost > 0 ? 2 : 1); }
    box() { return { x: this.x, y: -56, hw: 50, hh: 56 }; }
    update(dt, m) {
      const f = this.f, o = f.opp, A = this.A;
      A.t += dt;
      A.flash = Math.max(0, (A.flash || 0) - dt * 6);
      A.shake = Math.max(0, (A.shake || 0) - dt * 4);
      A.muzzle = Math.max(0, (A.muzzle || 0) - dt);
      A.recoil = Math.max(0, (A.recoil || 0) - dt * 6);
      A.hpK = this.hp / this.maxHp;
      if (this.down) {
        if (Math.random() < dt * 6) FX.add({ type: 'smoke', x: this.x + U.rand(-30, 30), y: -60, vx: U.rand(-20, 20), vy: -70, drag: 1, life: 1, size: 10, size1: 34, color: '70,68,72', add: false, alpha: 0.5 });
        return;
      }
      const live = m.phase === 'fight' && f.state !== 'ko' && o && o.state !== 'ko';
      A.online = f.state !== 'ko';
      if (!live) { A.sawSpin = Math.max(0, (A.sawSpin || 0) - dt); A.glove = Math.max(0, A.glove - dt * 3); return; }
      const R = this.rate;
      this.boost = Math.max(0, this.boost - dt);
      if (this.boost > 0 && Math.random() < dt * 20) FX.add({ type: 'smoke', x: this.x + U.rand(-30, 30), y: -100, vx: U.rand(-30, 30), vy: -120, drag: 1.4, life: 0.5, size: 6, size1: 18, color: '240,240,240', add: false, alpha: 0.6 });
      const oc = o.center ? o.center() : { x: o.x, y: o.y - 60 };
      const dx = o.x - this.x, adx = Math.abs(dx);
      // it turns to face the foe (treads drive it round; on legs it just swivels)
      if (adx > 30) this.dir = U.sign(dx);
      this.facing = this.dir;
      // ---- base ----
      const tr = this.has('treads');
      if (this.charge > 0) {
        // OVERDRIVE on treads: it charges
        this.charge -= dt;
        const v = this.dir * 980;
        this.x = U.clamp(this.x + v * dt, 60, m.arena.width - 60);
        A.tread = (A.tread || 0) + v * dt * this.dir;
        if (Math.random() < dt * 30) FX.dust(this.x - this.dir * 50, 0, 1, -this.dir);
      } else if (tr) {
        const want = U.clamp(f.x - f.facing * 110, 60, m.arena.width - 60), gap = want - this.x;
        const v = Math.abs(gap) > 30 ? U.sign(gap) * (tr >= 2 ? 360 : 270) : 0;
        this.x += v * dt;
        A.tread = (A.tread || 0) + v * dt * this.dir;
        this.cd.ram -= dt;
        if (tr >= 2 && this.cd.ram <= 0 && adx < 80 && o.y > -100) {
          this.cd.ram = 1.6;
          f.hitbox({ rig: 'treads', attach: this, flip: true, ox: 50, oy: -30, hw: 40, hh: 34, life: 0.08, dmg: 5, kb: [380, -260], kbDir: this.dir, stun: 0.35, element: 'engineer', clash: false });
          A.shake = 0.6; Au().play('thunk', 0.6);
        }
      }
      // ---- top ----
      const top = this.parts.top;
      if (top) {
        const mk = top.mk, tip = { x: this.x + this.dir * 34, y: BODY.y0 - 14 };
        if (top.id === 'turret') {
          const want = Math.atan2(oc.y - tip.y, Math.max(20, adx));
          A.aim = U.damp(A.aim, U.clamp(want, -0.9, 0.6), 8, dt);
          this.cd.turret -= dt * R;
          if (this.burst > 0) { this.burstT -= dt; if (this.burstT <= 0) { this.burstT = 0.09; this.burst--; this.shoot(m, mk, true); } }
          else if (this.cd.turret <= 0 && adx < 1150) { this.cd.turret = mk >= 2 ? 1.3 : 1.85; this.shoot(m, mk, false); }
        } else if (top.id === 'rockets') {
          this.cd.rockets -= dt * R;
          A.loaded = U.clamp(1 - this.cd.rockets / 4.5, 0, 1);
          if (this.salvo > 0) { this.salvoT -= dt; if (this.salvoT <= 0) { this.salvoT = 0.16; this.salvo--; this.rocket(m); } }
          else if (this.cd.rockets <= 0 && adx < 1300) { this.cd.rockets = 4.5; this.salvo = mk >= 2 ? 2 : 1; this.salvoT = 0; }
        } else if (top.id === 'tesla') {
          const reach = mk >= 2 ? 420 : 300;
          this.cd.tesla -= dt * R;
          A.charge = U.clamp(1 - this.cd.tesla / 2.2, 0, 1);
          if (this.cd.tesla <= 0 && adx < reach && o.y > -320) {
            this.cd.tesla = 2.2;
            this.zap(m, 7, 1.4);
            if (mk >= 2) this.zapAgain = 0.22;
          }
          if (this.zapAgain > 0) { this.zapAgain -= dt; if (this.zapAgain <= 0) this.zap(m, 5, 1); }
        }
      }
      // ---- front ----
      const fr = this.parts.front;
      if (fr && fr.id === 'saw') {
        const L = (fr.mk >= 2 ? 52 : 34), reach = BODY.x1 + L + 30;
        const close = adx < reach + 40 && dx * this.dir > 0 && o.y > -150;
        A.sawSpin = U.damp(A.sawSpin || 0, close ? 1 : 0.15, 6, dt);
        A.saw += dt * 30 * A.sawSpin;
        if (!this.sawProj) {
          this.sawT = (this.sawT || 0) - dt * R;
          if (close && this.sawT <= 0) {
            this.sawT = fr.mk >= 2 ? 0.22 : 0.3;
            f.hitbox({ rig: 'saw', attach: this, flip: true, ox: BODY.x1 + L, oy: -64, hw: 30, hh: 30, life: 0.06, dmg: fr.mk >= 2 ? 3 : 2.5, kb: [60, -40], kbDir: this.dir, stun: 0.3, bleed: 1, element: 'engineer', clash: false, onHit: (tg, res) => { if (res === 'hit') { FX.sparks(this.x + this.dir * (BODY.x1 + L), -64, 5, '255,240,200', -Math.PI / 2, 1.4, 380); Au().play('slice', 0.35); } } });
          }
        }
      } else if (fr && fr.id === 'glove') {
        this.cd.glove -= dt * R;
        if (this.punchT > 0) {
          this.punchT -= dt;
          const k = this.punchT > 0.16 ? 1 - (this.punchT - 0.16) / 0.08 : this.punchT / 0.16;
          A.glove = U.clamp(k, 0, 1) * (this.punchBig ? 2.4 : 1);
        } else {
          A.glove = 0;
          const reach = fr.mk >= 2 ? 230 : 190;
          if (this.cd.glove <= 0 && dx * this.dir > 0 && adx < reach && o.y > -160) this.punch(m, false);
        }
      }
      // ---- back ----
      const bk = this.parts.back;
      if (bk && bk.id === 'repair') {
        const near = Math.abs(f.x - this.x) < 210 && f.hp > 0;
        A.arm = U.damp(A.arm, near ? 0.6 + Math.sin(A.t * 8) * 0.25 : -0.5, 6, dt);
        if (near && f.hp < f.maxHp) {
          const k = bk.mk >= 2 ? 0.0035 : 0.002;
          f.hp = Math.min(f.maxHp, f.hp + f.maxHp * k * dt);
          if (Math.random() < dt * 3 && !SL.Settings.get('hideCallouts')) FX.text(f.x + U.rand(-24, 24), f.y - 140, '+', '#7cff7c', 24);
          if (Math.random() < dt * 4) FX.add({ type: 'glow', x: f.x, y: f.y - 70, life: 0.3, size: 40, color: GREEN_RGB });
        }
        if (this.hp < this.maxHp) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.01 * dt);
      }
      // ---- getting hit ----
      const bx = this.box();
      for (const h of m.hitboxes) {
        if (h.owner !== o || h.dead || this.seen.has(h)) continue;
        if (Math.abs(h.x - bx.x) < h.hw + bx.hw && Math.abs(h.y - bx.y) < h.hh + bx.hh) { this.seen.add(h); this.hurt(m, (h.dmg || 0) * (o.dmgMult || 1), h.x); }
      }
      if (this.has('armor')) {
        // armour plate: shots stop dead against it
        for (const e of m.ents) {
          if (e.kind !== 'proj' || e.dead || e.owner !== o || this.seen.has(e) || e.harmless) continue;
          if (Math.abs(e.x - bx.x) < bx.hw + (e.r || 10) && Math.abs(e.y - bx.y) < bx.hh + (e.r || 10)) {
            this.seen.add(e);
            this.hurt(m, (e.dmg || 0) * (o.dmgMult || 1) * 0.6, e.x);
            FX.sparks(e.x, e.y, 8, '255,240,200', undefined, 0, 420);
            Au().play('clang', 0.5);
            e.die(m, 'hit');
          }
        }
      }
    }
    shoot(m, mk, od) {
      const f = this.f, A = this.A, piv = { x: this.x, y: BODY.y0 - 10 };
      const n = mk >= 2 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const off = n === 2 ? (i ? 4.5 : -4.5) : 0;
        const a = A.aim, ca = Math.cos(a), sa = Math.sin(a);
        const x = piv.x + this.dir * (ca * 42 - sa * off), y = piv.y + sa * 42 + ca * off;
        f.proj({
          rig: 'turret', x, y, vx: this.dir * ca * 1300, vy: sa * 1300, r: 7, life: 1.0, dmg: od ? 2.6 : 3, kb: [90, -30], stun: 0.14, element: 'engineer', clashable: true, dir: this.dir,
          render(ctx, p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx)); ctx.fillStyle = '#ffe878'; ctx.fillRect(-10, -2.5, 16, 5); ctx.fillStyle = '#ffffff'; ctx.fillRect(2, -1.5, 5, 3); ctx.restore(); },
          onDie(p) { FX.sparks(p.x, p.y, 4, '255,230,150', undefined, 0, 260); },
        });
      }
      A.muzzle = 0.06; A.recoil = 1;
      Au().play('click', 0.6);
    }
    rocket(m) {
      const f = this.f, o = f.opp;
      const x = this.x + this.dir * 20, y = BODY.y0 - 30;
      f.proj({
        rig: 'rockets', x, y, vx: this.dir * 300, vy: -620, r: 11, life: 2.6, dmg: 9, kb: [320, -420], launch: true, stun: 0.4, element: 'engineer', homing: 3.2, target: o, clashable: true, groundDie: true,
        onUpdate(p, dt) { const sp = Math.hypot(p.vx, p.vy); if (sp < 900) { p.vx *= 1 + dt * 1.6; p.vy *= 1 + dt * 1.6; } if (Math.random() < 0.7) FX.add({ type: 'smoke', x: p.x, y: p.y, vx: -p.vx * 0.1, vy: -p.vy * 0.1, drag: 2, life: 0.5, size: 5, size1: 16, color: '200,200,200', add: false, alpha: 0.6 }); FX.add({ type: 'fire', x: p.x - p.vx * 0.02, y: p.y - p.vy * 0.02, life: 0.12, size: 9, size1: 2 }); },
        render(ctx, p) {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx));
          ctx.fillStyle = '#e8e4da'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
          rr(ctx, -14, -5, 24, 10, 4); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d8432c'; ctx.beginPath(); ctx.moveTo(10, -5); ctx.lineTo(18, 0); ctx.lineTo(10, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#5f7f4a'; ctx.beginPath(); ctx.moveTo(-14, -5); ctx.lineTo(-20, -10); ctx.lineTo(-10, -5); ctx.moveTo(-14, 5); ctx.lineTo(-20, 10); ctx.lineTo(-10, 5); ctx.fill();
          ctx.restore();
        },
        onDie(p, mm) { FX.fireBurst(p.x, p.y, 16, 300, 0.9); FX.ring(p.x, p.y, { r0: 8, r1: 70, life: 0.25, color: '255,170,60', w: 5 }); mm.cam.shake(5); Au().play('boom', 0.5); },
      });
      Au().play('whoosh', 0.6);
      this.A.loaded = 0;
    }
    zap(m, dmg, shock) {
      const f = this.f, o = f.opp, oc = o.center ? o.center() : { x: o.x, y: o.y - 60 };
      const top = this.parts.top, H = top && top.mk >= 2 ? 62 : 50;
      const sx = this.x, sy = BODY.y0 - H - 8;
      FX.arc(sx, sy, oc.x, oc.y, { life: 0.18, w: 4, color: '160,230,255', jag: 0.3, branch: 2 });
      FX.arc(sx, sy, oc.x, oc.y, { life: 0.12, w: 2, color: '255,255,255', jag: 0.25 });
      m.addHitbox({ rig: 'tesla', owner: f, attach: null, x: oc.x, y: oc.y, hw: 34, hh: 44, life: 0.05, dmg, kb: [80, -80], kbDir: this.dir, stun: 0.4, shock, element: 'lightning', clash: false });
      Au().play('zap', 0.6);
      this.A.charge = 0;
    }
    punch(m, big) {
      const f = this.f, fr = this.parts.front, mk = fr ? fr.mk : 1;
      this.punchT = 0.24; this.punchBig = big;
      this.cd.glove = mk >= 2 ? 1.7 : 2.6;
      const E = 16 + (big ? 2.4 : 1) * (mk >= 2 ? 170 : 130);
      f.hitbox({ rig: 'glove', attach: this, flip: true, ox: BODY.x1 + E + 12, oy: -64, hw: 26 + (big ? 14 : 0), hh: 26 + (big ? 10 : 0), life: 0.1, dmg: big ? 16 : mk >= 2 ? 11 : 8, kb: big ? [620, -700] : [420, -480], kbDir: this.dir, launch: true, heavy: big, stun: 0.45, element: 'engineer', clash: false, onHit: (tg, res) => { if (res === 'hit') say(tg.x, tg.y - 150, big ? 'KA-POW!' : 'POW!', '#d8432c', big ? 34 : 24); } });
      this.A.shake = 0.5;
      Au().play('boing', 0.7); Au().play('punch', 0.6);
    }
    hurt(m, n, hx) {
      if (this.down || n <= 0) return;
      this.hp -= n;
      this.A.flash = 1; this.A.shake = 0.8;
      FX.sparks(hx === undefined ? this.x : hx, -60, 6, '255,230,180', undefined, 0, 380);
      if (this.hp <= 0) this.wreck(m);
    }
    wreck(m) {
      this.hp = 0; this.down = true;
      this.A.online = false; this.A.lean = this.dir * 0.12;
      FX.fireBurst(this.x, -60, 30, 420, 1.1);
      FX.ring(this.x, -60, { r0: 10, r1: 160, life: 0.35, color: '255,170,60', w: 7 });
      FX.debris(this.x, 0, 14, '154,164,174');
      scrap(this.x, -60, 16, 420);
      m.cam.shake(12);
      Au().play('boom', 0.9); Au().play('crunch', 0.8);
      say(this.x, -230, 'RIG DOWN!', '#ff8a6a', 32);
      // the parts that were on it come off
      if (this.sawProj) this.sawProj.dead = true;
    }
    repairBy(n) {
      if (this.down) return false;
      const was = this.hp;
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * n);
      return this.hp > was;
    }
    /** OVERDRIVE: every part does its big move */
    overdrive(m) {
      const f = this.f, o = f.opp;
      this.A.shake = 1; this.A.flash = 0.5;
      FX.ring(this.x, -60, { r0: 10, r1: 150, life: 0.35, color: '255,207,31', w: 7 });
      say(this.x, -240, 'OVERDRIVE!', HAT, 34);
      Au().play('charge', 0.8);
      const bat = this.has('battery');
      if (bat) this.boost = bat >= 2 ? 5 : 3.5;
      for (const k in this.parts) {
        const p = this.parts[k];
        if (p.id === 'turret') { this.burst = p.mk >= 2 ? 10 : 7; this.burstT = 0; }
        else if (p.id === 'rockets') { this.salvo = p.mk >= 2 ? 5 : 3; this.salvoT = 0; this.cd.rockets = 4.5; }
        else if (p.id === 'tesla') {
          const reach = p.mk >= 2 ? 460 : 360, H = p.mk >= 2 ? 62 : 50;
          for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; FX.arc(this.x, BODY.y0 - H - 8, this.x + Math.cos(a) * reach * 0.8, -60 + Math.sin(a) * reach * 0.4, { life: 0.22, w: 3, color: '160,230,255', jag: 0.35 }); }
          if (Math.abs(o.x - this.x) < reach && o.y > -360) m.addHitbox({ rig: 'tesla', owner: f, attach: null, x: o.x, y: o.y - 60, hw: 40, hh: 60, life: 0.06, dmg: 12, kb: [380, -520], kbDir: U.sign(o.x - this.x) || 1, launch: true, stun: 0.5, shock: 2.2, element: 'lightning', clash: false });
          Au().play('thunder', 0.7); m.flash('190,240,255', 0.25);
        } else if (p.id === 'saw') this.flingSaw(m, p.mk);
        else if (p.id === 'glove') this.punch(m, true);
        else if (p.id === 'treads') this.charge = 0.55;
        else if (p.id === 'anchor') {
          f.hitbox({ rig: 'anchor', attach: null, flip: false, x: this.x, y: -24, hw: p.mk >= 2 ? 240 : 190, hh: 30, life: 0.1, dmg: 10, kb: [300, -640], kbDir: U.sign(o.x - this.x) || 1, launch: true, stun: 0.45, element: 'engineer', clash: false });
          FX.ring(this.x, 0, { r0: 20, r1: 240, life: 0.35, color: '255,207,31', w: 6, flat: 0.25 }); FX.dust(this.x, 0, 14); m.cam.shake(10); Au().play('quake', 0.7);
        } else if (p.id === 'repair') {
          f.hp = Math.min(f.maxHp, f.hp + f.maxHp * (p.mk >= 2 ? 0.07 : 0.045));
          say(f.x, f.y - 170, 'PATCHED UP!', '#7cff7c', 26); FX.add({ type: 'glow', x: f.x, y: f.y - 70, life: 0.5, size: 90, color: GREEN_RGB });
        } else if (p.id === 'armor') this.repairBy(p.mk >= 2 ? 0.3 : 0.2);
      }
      if (this.charge > 0) f.hitbox({ rig: 'treads', attach: this, flip: true, ox: 56, oy: -50, hw: 50, hh: 50, life: 0.55, dmg: 13, kb: [620, -560], kbDir: this.dir, launch: true, heavy: true, stun: 0.5, element: 'engineer', clash: false, onHit: () => { this.charge = 0; this.A.shake = 1; m.cam.shake(10); Au().play('crunch', 0.8); } });
    }
    flingSaw(m, mk) {
      const f = this.f, A = this.A, L = mk >= 2 ? 52 : 34, R = mk >= 2 ? 24 : 20;
      const x0 = this.x + this.dir * (BODY.x1 + L), y0 = -64, dir = this.dir, rig = this;
      A.sawGone = true;
      this.sawProj = f.proj({
        rig: 'saw', x: x0, y: y0, vx: dir * 1100, vy: 0, r: R + 4, life: 1.3, dmg: 6, kb: [120, -120], kbDir: dir, stun: 0.3, bleed: 2, pierce: true, element: 'engineer', groundDie: false, clashable: false, rot: 0,
        onUpdate(p, dt) {
          p.rot += dt * 40;
          if (p.t > 0.32 && !p.back) { p.back = true; p.hit = new Map(); }
          if (p.back) { const tx = rig.x + rig.dir * (BODY.x1 + L); p.vx = U.damp(p.vx, U.sign(tx - p.x) * 1200, 6, dt); if (Math.abs(tx - p.x) < 30 && p.t > 0.5) p.die(m, 'home'); }
          if (Math.random() < 0.5) FX.sparks(p.x, p.y + R, 2, '255,230,180', -Math.PI / 2, 0.8, 260);
        },
        render(ctx, p) {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = '#dfe6ec'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath();
          for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.lineTo(Math.cos(a + 0.2) * (R + 6), Math.sin(a + 0.2) * (R + 6)); }
          ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.restore();
          ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, R + 10, 0, TAU); ctx.stroke();
        },
        onDie() { A.sawGone = false; rig.sawProj = null; },
      });
      Au().play('whirr', 0.8);
    }
    draw(ctx, m) {
      ghostSlot.frame = true;
      drawRig(ctx, { x: this.x, y: 0, dir: this.dir, parts: this.parts, A: this.A });
      if (this.down || !m || m.phase === 'result') return;
      // its health, over it
      const k = this.hp / this.maxHp, w = 74, y = -184 - (this.parts.top && this.parts.top.id === 'tesla' ? 24 : 0);
      ctx.fillStyle = 'rgba(28,27,31,0.8)'; ctx.fillRect(this.x - w / 2 - 2, y - 2, w + 4, 10);
      ctx.fillStyle = k > 0.5 ? '#7cdc6a' : k > 0.25 ? '#ffcf1f' : '#ff5a3a'; ctx.fillRect(this.x - w / 2, y, w * k, 6);
      ctx.fillStyle = INK; ctx.font = '900 10px ' + SL.UI.FONT2; ctx.textAlign = 'center'; ctx.fillText('RIG', this.x, y - 5);
    }
  }

  // ---------------- the element ----------------
  SL.Elements.engineer = {
    rgb: ORANGE_RGB, card: 'mote', sfx: 'clang',
    hit(x, y, p) { scrap(x, y, Math.round(2 + 3 * p), 220 + 120 * p); FX.sparks(x, y, Math.round(4 + 5 * p), '255,230,170', undefined, 0, 420); },
    jump(x, y) { FX.dust(x, y, 4); },
    mote(x, y, vx, vy) { FX.add({ type: 'spark', x, y, vx, vy, drag: 2, life: 0.4, size: 4, color: '255,220,120', len: 1.4 }); },
  };

  // ---------------- his look ----------------
  /** the hard hat (a skin can pass its own colours: [main, ridge, shine, sticker]) */
  function hair(ctx, pup, J, alpha, pal) {
    if (pup.flash > 0) return;
    const HC = (pal && pal[0]) || HAT, HD = (pal && pal[1]) || HAT_D, HL = (pal && pal[2]) || HAT_L, ST = (pal && pal[3]) || '#d8432c';
    const s = J.s, R = SL.SK.head * s;
    ctx.save(); ctx.globalAlpha = alpha; inHead(ctx, J);
    ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.lineJoin = 'round';
    // the dome
    ctx.fillStyle = HC;
    ctx.beginPath();
    ctx.moveTo(-R * 1.05, R * 0.28);
    ctx.bezierCurveTo(-R * 1.08, R * 1.55, R * 1.08, R * 1.55, R * 1.05, R * 0.28);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the ridge down the middle, and a shine
    ctx.fillStyle = HD;
    ctx.beginPath(); ctx.moveTo(-R * 0.18, R * 0.3); ctx.bezierCurveTo(-R * 0.2, R * 1.2, R * 0.2, R * 1.2, R * 0.18, R * 0.3); ctx.closePath(); ctx.fill(); ctx.lineWidth = 1.4 * s; ctx.stroke();
    ctx.fillStyle = HL; ctx.globalAlpha = alpha * 0.8;
    ctx.beginPath(); ctx.ellipse(R * 0.5, R * 0.85, R * 0.22, R * 0.1, -0.5, 0, TAU); ctx.fill();
    ctx.globalAlpha = alpha;
    // the brim, longer at the front
    ctx.fillStyle = HC; ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(-R * 1.2, R * 0.36); ctx.lineTo(R * 1.55, R * 0.36); ctx.quadraticCurveTo(R * 1.7, R * 0.22, R * 1.5, R * 0.12); ctx.lineTo(-R * 1.2, R * 0.16); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // a sticker on the side
    ctx.fillStyle = ST; ctx.beginPath(); ctx.arc(-R * 0.55, R * 0.72, R * 0.17, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** a hi-vis stripe across the chest, and the tool belt */
  function belt(ctx, pup, J, alpha) {
    if (pup.flash > 0) return;
    const s = J.s;
    const ux = J.hip.x - J.neck.x, uy = J.hip.y - J.neck.y, L = Math.hypot(ux, uy) || 1, dx = ux / L, dy = uy / L, nx = -dy, ny = dx;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round';
    const at = (k, w) => ({ x: J.neck.x + ux * k + nx * w, y: J.neck.y + uy * k + ny * w });
    // the stripe
    const a0 = at(0.36, -6 * s), a1 = at(0.36, 6 * s);
    ctx.strokeStyle = INK; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y); ctx.stroke();
    ctx.strokeStyle = '#f2f6f8'; ctx.lineWidth = 3.2 * s; ctx.stroke();
    // the belt, a pouch and a hammer hanging off it
    const b0 = at(0.9, -7 * s), b1 = at(0.9, 7 * s);
    ctx.strokeStyle = INK; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y); ctx.stroke();
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 4.5 * s; ctx.stroke();
    const pc = at(0.98, -5 * s);
    ctx.fillStyle = '#8a6440'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
    ctx.fillRect(pc.x - 4 * s, pc.y - 1 * s, 8 * s, 9 * s); ctx.strokeRect(pc.x - 4 * s, pc.y - 1 * s, 8 * s, 9 * s);
    const hb = at(0.95, 5 * s);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.4 * s; ctx.beginPath(); ctx.moveTo(hb.x, hb.y); ctx.lineTo(hb.x + dx * 13 * s, hb.y + dy * 13 * s); ctx.stroke();
    ctx.strokeStyle = '#9a6233'; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.fillStyle = '#7b848e'; ctx.save(); ctx.translate(hb.x, hb.y); ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2); ctx.fillRect(-5 * s, -2 * s, 10 * s, 4 * s); ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s; ctx.strokeRect(-5 * s, -2 * s, 10 * s, 4 * s); ctx.restore();
    ctx.restore();
  }
  /** what's in his hand: a tool, or a part held up over his head */
  function front(ctx, pup, J, alpha) {
    const s = J.s, fx = pup.fx;
    if (fx.carry) {
      const hx = (J.hF.x + J.hB.x) / 2, hy = Math.min(J.hF.y, J.hB.y);
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(hx, hy - 20 * s); ctx.scale(0.58 * s * (pup.facing || 1), 0.58 * s);
      const sl = PARTS[fx.carry].slot;
      const A = { t: pup.t, online: false, saw: 0, aim: -0.3, glove: 0, arm: -0.4, charge: 0 };
      if (sl === 'top') ctx.translate(0, -BODY.y0 + 10); else if (sl === 'front') ctx.translate(-BODY.x1 - 24, 70); else if (sl === 'back') ctx.translate(-BODY.x0 + (fx.carry === 'armor' ? 0 : 24), 70); else ctx.translate(0, 20);
      drawPart(ctx, fx.carry, 1, A, 'under'); drawPart(ctx, fx.carry, 1, A, 'over');
      ctx.restore();
      return;
    }
    const kind = fx.tool || 'wrench';
    if (kind === 'none') return;
    const e = J.eF, h = J.hF, a = Math.atan2(h.y - e.y, h.x - e.x);
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(h.x, h.y); ctx.rotate(a);
    ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.lineJoin = 'round';
    if (kind === 'wrench' || kind === 'bigwrench') {
      const k = kind === 'bigwrench' ? 1.5 : 1;
      ctx.fillStyle = '#b8c1ca';
      ctx.fillRect(-4 * s, -2.6 * s * k, 26 * s * k, 5.2 * s * k); ctx.strokeRect(-4 * s, -2.6 * s * k, 26 * s * k, 5.2 * s * k);
      ctx.beginPath(); ctx.arc(26 * s * k, 0, 7.5 * s * k, -2.3, 2.3); ctx.lineTo(28 * s * k, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (kind === 'hammer') {
      ctx.fillStyle = '#9a6233'; ctx.fillRect(-4 * s, -2.2 * s, 26 * s, 4.4 * s); ctx.strokeRect(-4 * s, -2.2 * s, 26 * s, 4.4 * s);
      ctx.fillStyle = '#7b848e'; ctx.fillRect(18 * s, -9 * s, 9 * s, 18 * s); ctx.strokeRect(18 * s, -9 * s, 9 * s, 18 * s);
    } else if (kind === 'welder') {
      ctx.fillStyle = '#3c7fc4'; ctx.fillRect(-2 * s, -4 * s, 16 * s, 8 * s); ctx.strokeRect(-2 * s, -4 * s, 16 * s, 8 * s);
      ctx.fillStyle = '#9aa4ae'; ctx.fillRect(14 * s, -2 * s, 10 * s, 4 * s); ctx.strokeRect(14 * s, -2 * s, 10 * s, 4 * s);
      if (fx.weld) { ctx.fillStyle = '#bfe6ff'; ctx.beginPath(); ctx.moveTo(24 * s, -4 * s); ctx.lineTo(38 * s, 0); ctx.lineTo(24 * s, 4 * s); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(26 * s, 0, 2.6 * s, 0, TAU); ctx.fill(); }
    } else if (kind === 'nailgun') {
      ctx.fillStyle = '#e0b22a'; ctx.fillRect(-2 * s, -5 * s, 20 * s, 10 * s); ctx.strokeRect(-2 * s, -5 * s, 20 * s, 10 * s);
      ctx.fillStyle = INK; ctx.fillRect(18 * s, -2 * s, 6 * s, 4 * s);
      ctx.fillStyle = '#5d6670'; ctx.fillRect(6 * s, 5 * s, 6 * s, 9 * s); ctx.strokeRect(6 * s, 5 * s, 6 * s, 9 * s);
    } else if (kind === 'jackhammer') {
      ctx.rotate(-a + Math.PI / 2);
      ctx.fillStyle = '#e0b22a'; rr(ctx, -9 * s, -12 * s, 18 * s, 30 * s, 4 * s); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.fillRect(-14 * s, -14 * s, 28 * s, 4 * s);
      ctx.fillStyle = '#9aa4ae'; ctx.fillRect(-2.5 * s, 18 * s, 5 * s, 24 * s); ctx.strokeRect(-2.5 * s, 18 * s, 5 * s, 24 * s);
    }
    ctx.restore();
  }

  // ---------------- the fight kit ----------------
  const ICON = {
    wrench: (ctx, s) => { ctx.save(); ctx.rotate(-0.7); ctx.fillRect(-0.05 * s, -0.07 * s, 0.55 * s, 0.14 * s); ctx.beginPath(); ctx.arc(-0.2 * s, 0, 0.22 * s, 0.8, TAU - 0.8); ctx.lineTo(-0.26 * s, 0); ctx.closePath(); ctx.fill(); ctx.restore(); },
    nail: (ctx, s) => { for (let i = 0; i < 3; i++) { const y = (i - 1) * 0.25 * s; ctx.fillRect(-0.4 * s + i * 0.08 * s, y - 0.035 * s, 0.6 * s, 0.07 * s); ctx.fillRect(-0.45 * s + i * 0.08 * s, y - 0.1 * s, 0.07 * s, 0.2 * s); } },
    gear: (ctx, s) => { ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 0.34 * s : 0.46 * s; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0, 0, 0.14 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; },
    torch: (ctx, s) => { ctx.fillRect(-0.45 * s, -0.1 * s, 0.4 * s, 0.2 * s); ctx.beginPath(); ctx.moveTo(-0.05 * s, -0.08 * s); ctx.lineTo(0.48 * s, 0); ctx.lineTo(-0.05 * s, 0.08 * s); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(0.05 * s, -0.25 * s); ctx.lineTo(0.3 * s, -0.4 * s); ctx.moveTo(0.1 * s, 0.25 * s); ctx.lineTo(0.35 * s, 0.38 * s); ctx.lineWidth = 0.06 * s; ctx.strokeStyle = ctx.fillStyle; ctx.stroke(); },
    jack: (ctx, s) => { ctx.fillRect(-0.18 * s, -0.45 * s, 0.36 * s, 0.5 * s); ctx.fillRect(-0.3 * s, -0.48 * s, 0.6 * s, 0.08 * s); ctx.fillRect(-0.04 * s, 0.05 * s, 0.08 * s, 0.4 * s); ctx.fillRect(-0.4 * s, 0.42 * s, 0.8 * s, 0.06 * s); },
    demo: (ctx, s) => { ctx.beginPath(); ctx.arc(0.1 * s, 0.15 * s, 0.3 * s, 0, TAU); ctx.fill(); ctx.fillRect(0.06 * s, -0.5 * s, 0.08 * s, 0.4 * s); ctx.fillRect(-0.45 * s, -0.5 * s, 0.6 * s, 0.07 * s); },
  };

  function wrenchProj(f, m) {
    const dir = f.facing, J = f.pup.J;
    return f.proj({
      x: J.hF.x + dir * 10, y: f.y - 78, vx: dir * 1050, vy: 0, r: 16, life: 1.4, dmg: 7, kb: [160, -120], kbDir: dir, stun: 0.34, pierce: true, groundDie: false, clashable: true, element: 'engineer', rot: 0, back: false,
      onUpdate(p, dt) {
        p.rot += dt * 22 * dir;
        if (!p.back && p.t > 0.34) { p.back = true; p.hit = new Map(); p.dmg = 5; }
        if (p.back) {
          const tx = f.x, ty = f.y - 70;
          p.vx = U.damp(p.vx, U.sign(tx - p.x) * 1150, 5, dt);
          p.vy = U.damp(p.vy, (ty - p.y) * 4, 5, dt);
          if (Math.abs(tx - p.x) < 34 && Math.abs(ty - p.y) < 60 && p.t > 0.45) { p.die(m, 'caught'); Au().play('click', 0.5); }
        }
      },
      render(ctx, p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = '#b8c1ca'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillRect(-16, -3, 26, 6); ctx.strokeRect(-16, -3, 26, 6); ctx.beginPath(); ctx.arc(14, 0, 8, -2.3, 2.3); ctx.lineTo(16, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, 22, p.rot, p.rot + 1.6); ctx.stroke(); },
    });
  }

  const abilities = [
    {
      id: 'toss', name: 'Wrench Toss', cd: 2.8,
      desc: 'Spins his wrench out like a boomerang. It hits on the way out and again on the way back, and he catches it.',
      icon: ICON.wrench,
      ai: { range: [160, 700], w: 1.1, poke: true },
      start(f) { f.vx *= 0.3; f.face(); if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.3; f.grav = 0.3; } },
      update(f, t, dt, m) {
        f.pose(t < 0.1 ? K.lobA : K.lobB, t < 0.1 ? 26 : 60);
        f.pup.fx.tool = t < 0.12 ? 'wrench' : 'none';
        if (f.at(0.12)) { wrenchProj(f, m); Au().play('whoosh', 0.6); }
        if (t >= 0.32) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'nails', name: 'Nail Gun', cd: 3.4,
      desc: 'Six nails, fired as fast as the trigger goes. Each one is a little hit, and they pin the foe in place for a moment. Works in the air.',
      icon: ICON.nail,
      ai: { range: [100, 760], w: 1.0, poke: true },
      start(f) { f.vx *= 0.2; f.face(); f.d.n = 0; if (!f.onGround) { f.vy = Math.min(f.vy, 0) * 0.2; f.grav = 0.15; } },
      update(f, t, dt, m) {
        f.pup.fx.tool = 'nailgun';
        f.pose(K.gun, 50);
        f.vx = U.damp(f.vx, 0, 10, dt);
        if (t > 0.08 && f.d.n < 6 && t > 0.08 + f.d.n * 0.065) {
          f.d.n++;
          const J = f.pup.J, o = f.opp, dir = f.facing;
          const a = U.clamp(Math.atan2((o.y - 64) - (J.hF.y), Math.max(40, Math.abs(o.x - J.hF.x))), -0.35, 0.35) + U.rand(-0.04, 0.04);
          f.proj({
            x: J.hF.x + dir * 22, y: J.hF.y, vx: dir * Math.cos(a) * 1500, vy: Math.sin(a) * 1500, r: 7, life: 0.8, dmg: 2.3, kb: [40, -10], stun: 0.3, element: 'engineer', clashable: true,
            render(ctx, p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx)); ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(6, 0); ctx.stroke(); ctx.strokeStyle = '#c3cad1'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#c3cad1'; ctx.fillRect(-13, -4, 3, 8); ctx.restore(); },
          });
          FX.sparks(J.hF.x + dir * 24, J.hF.y, 2, '255,240,180', dir > 0 ? 0 : Math.PI, 0.4, 260);
          Au().play('click', 0.7);
        }
        if (t >= 0.56) { f.grav = 1; return true; }
        return false;
      },
      cancel(f) { f.grav = 1; },
    },
    {
      id: 'overdrive', name: 'Overdrive', cd: 11,
      desc: 'Bangs on his rig, and every part on it does its big move at once: the turret empties its belt, the coil lets go, the saw flies, the glove punches across the stage, the treads charge. With no rig left, he throws a scrap bomb instead.',
      icon: ICON.gear,
      ai: { range: [0, 900], w: 0.9 },
      start(f) { f.vx *= 0.2; f.d.rig = rigOf(f); },
      update(f, t, dt, m) {
        const rig = f.d.rig;
        if (rig) {
          if (t < 0.18) { f.pose(K.command, 30); f.pup.fx.tool = 'bigwrench'; return false; }
          if (f.at(0.18)) { rig.overdrive(m); m.cam.shake(6); }
          f.pose(K.thumbs, 20);
          return t >= 0.42;
        }
        // no rig: a scrap bomb
        f.pose(t < 0.14 ? K.lobA : K.lobB, t < 0.14 ? 24 : 50);
        f.pup.fx.tool = 'none';
        if (f.at(0.16)) {
          const o = f.opp, J = f.pup.J, x0 = J.hF.x, y0 = J.hF.y - 6, T0 = 0.6, g = 1500;
          const dx = U.clamp((o ? o.x + o.vx * 0.4 : f.x + f.facing * 400) - x0, -700, 700);
          f.proj({
            x: x0, y: y0, vx: dx / T0, vy: ((o ? Math.min(-40, o.y - 50) : -60) - y0 - 0.5 * g * T0 * T0) / T0, gravity: g, r: 16, life: 2, dmg: 6, kb: [100, -100], stun: 0.3, element: 'engineer', rot: 0,
            onUpdate(p, dt2) { p.rot += dt2 * 8; if (Math.random() < 0.4) FX.add({ type: 'spark', x: p.x, y: p.y - 14, vx: U.rand(-60, 60), vy: -120, life: 0.2, size: 3, color: '255,200,80', len: 1 }); },
            render(ctx, p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = STEEL_D; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillRect(-12, -10, 24, 20); ctx.strokeRect(-12, -10, 24, 20); ctx.fillStyle = HAZ; ctx.fillRect(-12, -3, 24, 6); ctx.fillStyle = STEEL_L; ctx.beginPath(); ctx.arc(6, -12, 5, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); },
            onDie(p, mm) {
              mm.addHitbox({ owner: f, attach: null, x: p.x, y: Math.min(p.y, -40), hw: 90, hh: 70, life: 0.07, dmg: 14, kb: [420, -620], kbDir: U.sign(p.vx) || 1, launch: true, stun: 0.45, burn: 1.2, element: 'engineer', clash: false });
              FX.fireBurst(p.x, Math.min(p.y, -30), 26, 380, 1.1); scrap(p.x, Math.min(p.y, -30), 14, 420); mm.cam.shake(9); Au().play('boom', 0.8);
            },
          });
          Au().play('throw', 0.6);
        }
        return t >= 0.4;
      },
    },
    {
      id: 'torch', name: 'Blowtorch', cd: 4.2,
      desc: 'A short blast from his blowtorch: four quick burning hits on whoever is in front of him. If his rig is in reach of it, he patches the rig up as well.',
      icon: ICON.torch,
      ai: { range: [0, 170], w: 1.0 },
      start(f) { f.vx *= 0.3; f.face(); f.d.fixed = false; },
      update(f, t, dt, m) {
        f.pup.fx.tool = 'welder'; f.pup.fx.weld = t > 0.06 && t < 0.5 ? 1 : 0;
        f.pose(K.torch, 40);
        f.vx = U.damp(f.vx, 0, 10, dt);
        const J = f.pup.J, dir = f.facing, tx = J.hF.x + dir * 30, ty = J.hF.y;
        if (t > 0.06 && t < 0.5) {
          for (let i = 0; i < 2; i++) FX.add({ type: 'glow', x: tx + dir * U.rand(0, 60), y: ty + U.rand(-8, 8), vx: dir * U.rand(200, 500), vy: U.rand(-60, 20), life: 0.14, size: U.rand(14, 22), color: U.pick(['160,220,255', '255,255,255', '255,200,120']) });
          if (Math.random() < dt * 30) weldSparks(tx + dir * 20, ty, 2);
          if (Math.random() < dt * 10) Au().play('crackle', 0.3);
        }
        for (let i = 0; i < 4; i++) if (f.at(0.1 + i * 0.1)) f.hitbox({ ox: 70, oy: -70, hw: 54, hh: 30, life: 0.06, dmg: 4, kb: [70, -30], stun: 0.32, burn: 1.2, element: 'engineer', clash: false });
        // the rig in reach: he patches it up
        const rig = rigOf(f);
        if (rig && !f.d.fixed && t > 0.2 && Math.abs(rig.x - f.x) < 190) {
          f.d.fixed = true;
          if (rig.repairBy(0.22)) { say(rig.x, -220, 'REPAIRED!', '#7cff7c', 26); weldSparks(rig.x, -70, 12); Au().play('chime', 0.6); }
        }
        return t >= 0.56;
      },
    },
    {
      id: 'jack', name: 'Jackhammer', cd: 6.5,
      desc: 'He drives a jackhammer into the floor in front of him and rattles forward: a string of hits that pound through a guard, then the floor bursts up under the foe and throws them.',
      icon: ICON.jack,
      ai: { range: [0, 220], w: 1.0, ground: true, gb: true },
      ground: true,
      start(f) { f.vx = 0; f.face(); Au().play('charge', 0.3); },
      update(f, t, dt, m) {
        f.pup.fx.tool = 'jackhammer';
        if (t < 0.12) { f.pose(K.jackA, 30); return false; }
        f.pose(Math.floor(t * 30) % 2 ? K.jackA : K.jackB, 90);
        f.vx = t < 0.66 ? f.facing * 130 : 0;
        const J = f.pup.J, gx = f.x + f.facing * 46;
        if (t < 0.66) {
          if (Math.random() < dt * 30) FX.add({ type: 'rock', x: gx + U.rand(-10, 10), y: -4, vx: U.rand(-200, 200), vy: U.rand(-420, -160), ay: 2000, life: 0.5, size: U.rand(3, 6), rot: 0, vr: 8, add: false, floor: 0, color: '150,140,130', layer: 1 });
          if (Math.random() < dt * 18) FX.dust(gx, 0, 1);
          m.cam.shake(1.5);
        }
        for (let i = 0; i < 6; i++) if (f.at(0.14 + i * 0.085)) { f.hitbox({ ox: 52, oy: -36, hw: 44, hh: 40, life: 0.05, dmg: 3, kb: [40, -10], stun: 0.32, element: 'engineer', clash: false }); Au().play('clack', 0.5); }
        if (f.at(0.7)) {
          f.hitbox({ ox: 70, oy: -40, hw: 60, hh: 48, life: 0.08, dmg: 14, kb: [300, -900], launch: true, heavy: true, guardBreak: true, stun: 0.5, element: 'engineer', clash: false });
          FX.debris(gx + f.facing * 20, 0, 10, '150,140,130'); FX.dust(gx, 0, 8); FX.decal(gx + f.facing * 20, 0, 60, 'crack', 6);
          m.cam.shake(9); Au().play('crunch', 0.8); Au().play('quake', 0.5);
        }
        void J;
        return t >= 0.92;
      },
    },
  ];

  // ---------------- ultimate: Demolition ----------------
  /** the crane, the wrecking ball and the girder */
  class Site {
    constructor(c) { this.c = c; this.kind = 'fx'; this.layer = 'front'; this.dead = false; this.fade = 0; }
    update(dt, m) { if (m.cine !== this.c) { this.fade += dt * 3; if (this.fade >= 1) this.dead = true; } }
    draw(ctx) {
      const d = this.c.d;
      if (!d || !d.site) return;
      ctx.save(); ctx.globalAlpha = 1 - this.fade; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      // the crane jib, reaching in from the top of the screen
      const px = d.pivX, py = -760, bx = d.ballX, by = d.ballY;
      ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(px - d.dir * 900, py - 60); ctx.lineTo(px, py); ctx.stroke();
      ctx.strokeStyle = HAT; ctx.lineWidth = 11; ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) { const k0 = i / 12, k1 = (i + 1) / 12; const x0 = px - d.dir * 900 * (1 - k0), y0 = py - 60 * (1 - k0), x1 = px - d.dir * 900 * (1 - k1), y1 = py - 60 * (1 - k1); ctx.beginPath(); ctx.moveTo(x0, y0 - 5); ctx.lineTo(x1, y1 + 5); ctx.stroke(); }
      // the cable and the ball
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by - 44); ctx.stroke();
      ctx.fillStyle = '#2c2b30'; ctx.beginPath(); ctx.arc(bx, by, 46, 0, TAU); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(bx - 14, by - 16, 14, 9, -0.6, 0, TAU); ctx.fill();
      ctx.fillStyle = STEEL_D; ctx.fillRect(bx - 8, by - 54, 16, 12); ctx.strokeRect(bx - 8, by - 54, 16, 12);
      // the girder
      if (d.beamY !== undefined) {
        const gx = d.ox, gy = d.beamY, w = 280, h = 30;
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(d.beamA || 0);
        ctx.fillStyle = '#c8502a'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.fillRect(-w / 2, -h / 2, w, 8); ctx.strokeRect(-w / 2, -h / 2, w, 8);
        ctx.fillRect(-w / 2, h / 2 - 8, w, 8); ctx.strokeRect(-w / 2, h / 2 - 8, w, 8);
        ctx.fillStyle = '#a63f20'; ctx.fillRect(-w / 2 + 6, -h / 2 + 8, w - 12, h - 16); ctx.strokeRect(-w / 2 + 6, -h / 2 + 8, w - 12, h - 16);
        for (let i = 0; i < 9; i++) bolt(ctx, -w / 2 + 18 + i * 30, -h / 2 + 4, 2);
        for (let i = 0; i < (d.rivets || 0); i++) { ctx.fillStyle = '#ffe878'; ctx.beginPath(); ctx.arc(-40 + i * 40, 0, 5, 0, TAU); ctx.fill(); ctx.stroke(); }
        ctx.restore();
      }
      ctx.restore();
    }
  }
  const ultimate = {
    name: 'Demolition',
    kanji: '解体',
    desc: 'He calls in the heavy machinery. A crane swings a wrecking ball through the foe three times, drops a steel girder on top of them, and he rivets it down with a sledgehammer before the crane rips it away and flings them. Once per match, at 50% HP or lower.',
    icon: ICON.demo,
    start(c, m) {
      const f = c.f, o = c.o, W2 = m.arena.width;
      const dir = U.sign(o.x - f.x) || f.facing;
      o.setState('ultVictim', true);
      o.vx = o.vy = 0;
      c.d = { dir, ox: U.clamp(o.x, 420, W2 - 420), site: true, pivX: 0, ballX: 0, ballY: 0 };
      c.d.pivX = c.d.ox;
      m.addEnt(new Site(c));
      f.pup.fx.tool = 'wrench';
    },
    update(c, dt, m) {
      const f = c.f, o = c.o, d = c.d, t = c.t, dir = d.dir, boss = o.def && o.def.boss;
      const pt = d.pt || 0; d.pt = t;
      const cross = (x) => pt < x && t >= x;
      m.gradeT.dark = 0.3;
      o.facing = -dir;
      if (!boss) { o.x = U.damp(o.x, d.ox, 6, dt); o.y = U.damp(o.y, 0, 10, dt); }
      // he steps back and waves the crane in
      f.x = U.damp(f.x, d.ox - dir * 260, 6, dt); f.facing = dir; f.y = 0;
      // the ball: a pendulum swinging through the foe
      const L = 720, py = -760;
      let ang;
      if (t < 1.8) {
        const sw = Math.min(1, t / 0.4);
        ang = -dir * 0.55 * Math.cos(t * 5.2) * sw + (1 - sw) * (-dir * 0.9);
        for (let i = 0; i < 3; i++) {
          const ht = (Math.PI / 2 + i * Math.PI) / 5.2;
          if (cross(ht) && ht < 1.8) {
            m.ultHit(c, 9, { stop: 0.07, shake: 12, sfx: 'clang', power: 1.1 });
            const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
            scrap(c0.x, c0.y, 8, 420); FX.debris(c0.x, -10, 8, '150,140,130');
            say(c0.x, c0.y - 140, ['WHAM!', 'BONK!', 'CRASH!'][i], '#ffffff', 34);
            if (!boss) o.x += (i % 2 ? -1 : 1) * 40;
          }
        }
        f.pose(t < 0.3 ? K.command : K.thumbs, 20);
        o.pup.set(Math.floor(t * 6) % 2 ? PO.hurt : (PO.hurt2 || PO.hurt), 30);
        m.focus = { x: d.ox - dir * 120, y: -250, z: 0.78, k: 4 };
      } else {
        ang = U.damp(d.ang || 0, -dir * 1.1, 3, dt);
      }
      d.ang = ang;
      d.ballX = d.pivX + Math.sin(ang) * L; d.ballY = py + Math.cos(ang) * L;
      // the girder comes down on them
      if (t >= 1.8 && t < 2.3) {
        const u = U.clamp((t - 1.8) / 0.3, 0, 1);
        d.beamY = U.lerp(-900, -46, U.ease.in(u)); d.beamA = 0;
        if (cross(2.1)) {
          m.ultHit(c, 12, { stop: 0.1, shake: 16, sfx: 'heavy', power: 1.4 });
          FX.dust(d.ox, 0, 16); FX.debris(d.ox, 0, 12, '200,80,40'); Au().play('clang', 1);
          say(d.ox, -200, 'CLANG!', HAT, 40);
        }
        o.pup.set(t < 2.1 ? PO.hurt : PO.down, 30);
        if (!boss && t >= 2.1) o.y = 0;
        f.pose(K.thumbs, 20);
        m.focus = { x: d.ox - dir * 120, y: -200, z: 0.85, k: 5 };
        return false;
      }
      // he jumps up on it and rivets it down
      if (t >= 2.3 && t < 3.5) {
        d.beamY = -46;
        o.pup.set(PO.down, 20);
        const hx = d.ox - dir * 50;
        f.x = U.damp(f.x, hx, 10, dt);
        f.y = t < 2.5 ? -Math.sin((t - 2.3) / 0.2 * Math.PI / 2) * 110 : U.damp(f.y, -62, 12, dt);
        f.pup.fx.tool = 'hammer';
        f.pose(Math.floor((t - 2.5) * 7) % 2 ? K.hamB : K.hamA, 60);
        for (let i = 0; i < 3; i++) {
          if (!cross(2.65 + i * 0.28)) continue;
          d.rivets = i + 1;
          m.ultHit(c, 6, { stop: 0.05, shake: 8, sfx: 'clang', power: 0.8 });
          FX.sparks(d.ox - 40 + i * 40, -60, 10, '255,240,180', -Math.PI / 2, 1.2, 420);
          say(d.ox - 40 + i * 40, -130, 'TINK!', '#ffe878', 24);
        }
        m.focus = { x: d.ox, y: -150, z: 1.0, k: 5 };
        return false;
      }
      // the crane rips it away and they go flying
      if (t >= 3.5 && d.done === undefined) {
        f.y = U.damp(f.y, 0, 12, dt);
        f.pup.fx.tool = 'wrench';
        f.pose(K.thumbs, 20);
        d.beamY = U.lerp(d.beamY, -1000, Math.min(1, dt * 5)); d.beamA = U.lerp(d.beamA || 0, dir * 0.6, Math.min(1, dt * 5));
        if (t >= 3.54) {
          d.done = t;
          const c0 = o.center ? o.center() : { x: o.x, y: o.y - 60 };
          scrap(c0.x, c0.y, 16, 520);
          m.flash('255,240,200', 0.3);
          say(d.ox, -260, 'DEMOLISHED!', HAT, 44);
          m.ultFinish(c, 100, dir * 760, -860);
        }
        m.focus = { x: d.ox, y: -200, z: 0.85, k: 5 };
        return false;
      }
      if (d.done !== undefined) {
        f.y = U.damp(f.y, 0, 12, dt);
        d.beamY = U.lerp(d.beamY, -1200, Math.min(1, dt * 4));
        f.pose(K.victory, 14);
        return t - d.done > 0.7;
      }
      return false;
    },
  };

  // ---------------- basic combo: wrench, wrench, overhead slam ----------------
  const combo = [
    {
      dur: 0.26, cancel: 0.13, lunge: 110, trail: 'handF', trailT: [0.04, 0.12],
      keys: [[0, K.jab0], [0.07, K.jab1, U.ease.out], [0.16, K.jab1], [0.26, K.idle]],
      hits: [{ t: 0.07, life: 0.07, ox: 66, oy: -72, hw: 50, hh: 34, dmg: 10, kb: [170, -30], stun: 0.32 }],
      fx(f) { if (f.at(0.07)) Au().play('clack', 0.4); },
    },
    {
      dur: 0.3, cancel: 0.15, lunge: 120, trail: 'handF', trailT: [0.05, 0.17],
      keys: [[0, K.swingA], [0.09, K.swingB, U.ease.out], [0.2, K.swingB], [0.3, K.idle]],
      hits: [{ t: 0.09, life: 0.08, ox: 74, oy: -70, hw: 56, hh: 38, dmg: 12, kb: [210, -60], stun: 0.34 }],
    },
    {
      dur: 0.5, cancel: 0.32, lunge: 140, trail: 'handF', trailT: [0.1, 0.24],
      keys: [[0, K.slamA], [0.12, K.slamA], [0.2, K.slamB, U.ease.in2], [0.36, K.slamB], [0.5, K.idle]],
      hits: [{ t: 0.2, life: 0.1, ox: 80, oy: -54, hw: 60, hh: 50, dmg: 20, kb: [320, -760], launch: true, heavy: true }],
      fx(f) { if (f.at(0.2)) { const J = f.pup.J; scrap(J.hF.x + f.facing * 20, J.hF.y, 4, 240); Au().play('clang', 0.7); } },
    },
  ];
  const air = {
    dur: 0.42, cancel: 0.3, grav: 0.8,
    keys: [[0, K.airA], [0.1, K.airA], [0.18, K.airB, U.ease.in2], [0.42, PO.fall]],
    hits: [{ t: 0.16, life: 0.12, ox: 50, oy: -24, hw: 58, hh: 48, dmg: 18, kb: [240, 160], stun: 0.4 }],
  };

  // ---------------- the CPU's game plan: fight by the rig ----------------
  function think(ai, f, o, c) {
    const r = Math.random(), rig = rigOf(f), dist = c.dist;
    if (rig) {
      const rd = Math.abs(rig.x - f.x);
      // the rig's hurt and he's by it: torch it back up
      if (rig.hp < rig.maxHp * 0.55 && rd < 170 && ai.ok(3) && r < 0.5) { f.facing = U.sign(rig.x - f.x) || f.facing; ai.press('ab', 3); return true; }
      // the foe's in the rig's reach: overdrive
      if (Math.abs(o.x - rig.x) < 420 && ai.ok(2) && r < 0.45) { ai.press('ab', 2); return true; }
      // a rig that can't move: fall back to it when things get far
      if (!rig.has('treads') && rd > 380 && dist > 300 && r < 0.3) { ai.mx = U.sign(rig.x - f.x); ai.moveT = 0.35; return true; }
    }
    return false;
  }

  const introKeys = [[0, K.idle], [0.3, K.command], [0.7, K.command], [0.9, K.thumbs], [1.5, K.thumbs], [1.8, K.idle]];

  const ENGINEER = {
    id: 'engineer',
    name: 'ENGINEER',
    title: 'The Builder',
    kanji: '工',
    element: 'engineer',
    elementRGB: ORANGE_RGB,
    ghostColor: 'rgb(255,138,31)',
    trailRGB: '255,207,31',
    bio: 'He keeps Rucket\'s forty guns firing and rewired TechMaster\'s broadcast rig twice, and neither of them has ever thanked him. He doesn\'t fight with his fists if he can help it. Give him a minute and a box of parts, and something with a saw on it will do the fighting for him.',
    unlock: {
      hint: 'Win a HARD play-mode tournament as Rucket and as TechMaster (two separate wins, either order). The two of them keep him in work.',
      tease: 'A workshop sits locked in the valley. Two regulars keep sending him repair jobs...',
      progress: () => PATRONS.filter((id) => SL.Skins.hard(id)).length + '/2 done',
      when: (ev) => ev.type === 'tourney' && ev.level === 'hard' && !ev.chaos && !!ev.you && ev.champion === ev.you &&
        PATRONS.includes(ev.champion) && PATRONS.every((id) => id === ev.champion || SL.Skins.hard(id)),
    },
    style: { color: ORANGE, colorBack: ORANGE_B, glowRGB: ORANGE_RGB, width: 6 },
    colors: { main: ORANGE, light: '#ffe6c8', dark: '#4a2608' },
    stats: { hp: 1060, speed: 560, jump: 1080 },
    dash: { speed: 1450, dur: 0.18, cd: 0.5, air: 1 },
    ai: { range: [60, 260], abilityRate: 1.0, retreat: 0.25, dashRate: 0.9, aa: 1, think },
    poses: { idle: K.idle, cutin: K.cutin, charge: K.charge, portrait: K.portrait, victory: K.victory },
    combo,
    air,
    abilities,
    ultimate,
    K,
    decor: { hair, weapon: belt, front },
    /** THE WORKSHOP: the match runs this before the intro (js/match.js) */
    workshop: {
      open: (f, m) => new Shop(f, m),
      /** no time for a workshop (a boss battle): a CPU build, done at once */
      instant(f, m) { const S = new Shop(f, m); S.cpu = true; S.ai = cpuPlan(f); S.skip(); S.close(); },
    },
    ambient(f, dt) {
      f.dmgMult = KIT;
      // the wrench is home when it isn't flying or swapped for another tool
      if (f.state !== 'ability' && f.state !== 'ult' && f.m && f.m.phase !== 'build') { f.pup.fx.tool = 'wrench'; f.pup.fx.weld = 0; f.pup.fx.carry = null; }
    },
    dashFx(f) { FX.dust(f.x, f.y, 4); },
    intro(f, tmp, t) {
      SL.samplePose(introKeys, t, tmp);
      f.pup.fx.tool = 'wrench';
      if (f.at(0.35)) { const rig = rigOf(f); if (rig) { rig.A.shake = 0.6; say(rig.x, -230, 'RIG ONLINE', '#7cff7c', 24); } Au().play('clang', 0.6); }
    },
    victory(f, tmp, t) {
      SL.copyPose(tmp, t < 0.6 ? K.thumbs : K.victory);
      f.pup.fx.tool = 'wrench';
      if (f.at(0.6)) { const J = f.pup.J; FX.sparks(J.hF.x, J.hF.y, 10, '255,230,170', undefined, 0, 300); Au().play('clang', 0.6); }
    },
  };
  const PATRONS = ['rucket', 'techmaster'];

  SL.Roster.push(ENGINEER);
  SL.EngineerKit = { PARTS, SLOTS, PRESETS, Shop, Rig, drawRig, rigOf, st, cpuPlan, hat: hair };
})();
