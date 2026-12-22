/* Stick Legends — screens and game flow. Mostly a spectator simulation: the tournament draws eight
   fighters from SL.Roster and the CPUs fight it out. PLAY puts you in the bracket as one of them. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, UI = SL.UI;
  const INK = SL.INK;
  const Au = () => SL.Audio;
  const In = () => SL.Input;
  const go = (s) => SL.Game.go(s);

  const Scenes = (SL.Scenes = {});

  // ---------------- shared bits ----------------
  const specks = [];
  for (let i = 0; i < 40; i++) specks.push({ x: Math.random() * 1280, y: Math.random() * 720, z: 0.5 + Math.random(), ph: Math.random() * 6 });

  /** plain paper backdrop with two big flat accent shapes and a few drifting specks */
  Scenes.bg = function (ctx, t, o) {
    o = o || {};
    ctx.fillStyle = '#f6f2ea';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = o.c0 || '#f26a1b';
    ctx.beginPath();
    ctx.moveTo(0, 720); ctx.lineTo(0, 420); ctx.lineTo(520, 720);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = o.c1 || '#2d8ee6';
    ctx.beginPath();
    ctx.moveTo(1280, 0); ctx.lineTo(1280, 300); ctx.lineTo(760, 0);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    // faint ruled lines, like a sketchbook page
    ctx.strokeStyle = 'rgba(28,27,31,0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = 40; y < 720; y += 40) { ctx.moveTo(0, y); ctx.lineTo(1280, y); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(28,27,31,0.18)';
    for (const m of specks) {
      const y = (m.y - t * 14 * m.z) % 740;
      const yy = y < -10 ? y + 740 : y;
      ctx.beginPath();
      ctx.arc(m.x + Math.sin(t + m.ph) * 14, yy, 1.4 * m.z, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  function header(ctx, title, sub) {
    UI.title(ctx, title, 40, 80, 52, { align: 'left' });
    ctx.fillStyle = INK;
    ctx.fillRect(40, 92, 120, 5);
    if (sub) {
      ctx.font = '700 17px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#77726a';
      ctx.fillText(sub, 176, 98);
    }
  }
  function backHint(ctx) {
    return UI.hint(ctx, SL.Input.touchMode ? '◀ BACK' : '[ESC] BACK', 30, 690);
  }
  function backPressed(rect) {
    const I = In();
    if (I.hit('back')) return true;
    if (rect && I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, rect)) { I.mouse.clicked = false; return true; }
    return false;
  }
  function wrap(ctx, text, x, y, w, lh) {
    const words = text.split(' ');
    let line = '', yy = y;
    for (const wd of words) {
      const test = line ? line + ' ' + wd : wd;
      if (ctx.measureText(test).width > w && line) { ctx.fillText(line, x, yy); line = wd; yy += lh; } else line = test;
    }
    if (line) ctx.fillText(line, x, yy);
    return yy + lh;
  }
  /** wrap text into a card: the biggest of a few sizes that keeps it inside the card's lines */
  function fitWrap(ctx, text, x, y, w, font) {
    const sizes = [[14, 15, 3], [13, 14, 3], [12, 13, 3], [11.5, 12.5, 3], [11.5, 12, 4], [11, 11.5, 4]];
    for (let k = 0; k < sizes.length; k++) {
      const [px, lh, max] = sizes[k];
      ctx.font = '500 ' + px + 'px ' + font;
      let n = 1, line = '';
      for (const wd of text.split(' ')) { const test = line ? line + ' ' + wd : wd; if (ctx.measureText(test).width > w && line) { n++; line = wd; } else line = test; }
      // a fourth line only fits if the block starts a little higher
      if (n <= max || k === sizes.length - 1) return wrap(ctx, text, x, y - (n > 3 ? 3 : 0), w, lh);
    }
  }
  /** a fighter's colour for text and icons on a white card: a very pale main colour falls back to its dark one */
  function inkCol(def) {
    const h = String(def.colors.main).replace('#', '');
    if (h.length !== 6) return def.colors.main;
    const v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    return 0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2] > 0.72 ? def.colors.dark : def.colors.main;
  }
  function arenaName(id) { const a = SL.Arenas.get(id); return a ? a.name : ''; }
  function abilityIcon(ctx, def, ab, x, y, s, ult) {
    ctx.save();
    ctx.translate(x, y);
    UI.slant(ctx, -s / 2, -s / 2, s, s, 5, ult ? inkCol(def) : '#fff', INK, 2.5);
    ctx.fillStyle = ctx.strokeStyle = ult ? '#fff' : inkCol(def);
    if (ab.icon) ab.icon(ctx, s * 0.62);
    ctx.restore();
  }
  /** a little red 'YOUR PICK' tab (the fighter you bet on) */
  function betTag(ctx, x, y, t, text) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.06 + Math.sin(t * 5) * 0.02);
    UI.slant(ctx, -66, -18, 132, 32, 8, '#d9362b', INK, 2.5);
    UI.title(ctx, text || 'YOUR PICK', 0, 8, 22, { color: '#fff', outer: false });
    ctx.restore();
  }
  function floorShadow(ctx, x, y, w) {
    ctx.fillStyle = 'rgba(28,27,31,0.12)';
    ctx.beginPath();
    ctx.ellipse(x, y, w, w * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /** a fighter on display: idle animation + ambient particles */
  class Showcase {
    constructor(def, scale) {
      this.def = def;
      this.p = new SL.Puppet(def, scale);
      this.p.snap((def.poses && def.poses.idle) || SL.POSES.idle);
      this.tmp = new Array(SL.NP).fill(0);
      this.t = Math.random() * 5;
      this.state = 'idle';
      this.facing = 1;
      this.x = 0; this.y = 0;
      this.pup = this.p;
      this.st = 0;
    }
    at() { return false; }
    update(dt, x, y, facing, pose) {
      this.t += dt;
      this.x = x; this.y = y; this.facing = facing;
      const T = this.t;
      SL.copyPose(this.tmp, pose || (this.def.poses && this.def.poses.idle) || SL.POSES.idle);
      const b = Math.sin(T * 3.2);
      this.tmp[0] += b * 0.03;
      this.tmp[1] -= b * 0.02;
      this.tmp[3] += b * 0.06;
      this.tmp[5] += b * 0.06;
      this.tmp[7] -= (b + 1) * 0.05;
      this.tmp[9] -= (b + 1) * 0.05;
      this.p.set(this.tmp, 10);
      this.p.place(x, y, facing, true);
      this.p.glow = 0.3;
      this.p.update(dt);
      if (this.def.ambient && !this.quiet) {
        try { this.def.ambient(this, dt); } catch (e) { /* cosmetic */ }
      }
    }
    draw(ctx) { this.p.draw(ctx); }
  }
  Scenes.Showcase = Showcase;

  // =====================================================================
  // TITLE
  // =====================================================================
  function hexA(hex, a) {
    const h = String(hex).replace('#', '');
    if (h.length !== 6) return 'rgba(28,27,31,' + a * 0.4 + ')';
    return 'rgba(' + [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',') + ',' + a + ')';
  }
  class Title {
    constructor() {
      this.t = 0;
      this.ready = !!SL.Game.started;
      this.showFull = true; // the FULLSCREEN button (js/ui.js) answers presses on this screen
      this.fullT = 0;
      this.arena = SL.Arenas.get('plane');
      this.as = this.arena.init ? this.arena.init({}) : {};
      this.as.hype = 0.4;
      this.cam = new SL.Camera();
      this.cam.z = 0.72;
      this.cam.y = -300;
      const r = SL.Unlocks.available(), nLock = SL.Unlocks.locked().length;
      // the two on display take turns: a new pair slides in every few seconds
      this.pool = U.shuffle(r.slice());
      this.pi = 0;
      this.cyc = 0;
      this.slide = 1; // 1 = off-screen, 0 = in place
      this.nextPair();
      const n = SL.Endings.all().length, total = r.filter((d) => d.ending).length;
      const keys = SL.Play.hasKeyboard();
      this.menu = new UI.Menu([
        { label: 'START TOURNAMENT', sub: Math.min(r.length, SL.TOURNEY_SIZE || 8) + ' of ' + r.length + ' fighters · drawn at random', id: 'tour' },
        { label: 'PLAY', sub: SL.Play.isTouch() ? 'Pick a stickman and fight · touch controls' : 'Pick a stickman and fight on the keyboard', id: 'play', disabled: !keys },
        { label: 'MISSIONS', sub: keys ? 'Bosses · Chaos Run · Last Stand · The Mixup' : 'Needs a keyboard · computer only', id: 'missions', disabled: !keys },
        { label: 'FIGHTERS', sub: 'Bios, abilities & ultimates' + (nLock ? ' · ' + nLock + ' locked' : ''), id: 'fighters' },
        { label: 'ENDINGS', sub: n + ' / ' + total + ' unlocked', id: 'gallery' },
        { label: 'SETTINGS', sub: 'Show or hide HUD icons & battle text', id: 'settings' },
      ], { x: 640, y: 286, w: 400, h: 46, gap: 7, size: 28 });
      FX.reset();
      if (this.ready) Au().playMusic('menu');
    }
    nextPair() {
      const P = this.pool, a = P[this.pi % P.length], b = P[(this.pi + 1) % P.length] || a;
      this.pi += 2;
      this.left = new Showcase(a, 2.4);
      this.right = new Showcase(b, 2.4);
      this.cyc = 0;
    }
    update(dt) {
      this.t += dt;
      const I = In();
      UI.muteClick();
      this.fullT = Math.max(0, this.fullT - dt);
      this.cam.x = 1400 + Math.sin(this.t * 0.08) * 500;
      this.cam.update(dt);
      if (this.arena.ambient) this.arena.ambient(dt, this.cam, this.as);
      // the rotation: slide in, hold, slide out, swap
      this.cyc += dt;
      if (this.cyc < 0.45) this.slide = 1 - U.ease.outBack(this.cyc / 0.45);
      else if (this.cyc < 6.5) this.slide = 0;
      else if (this.cyc < 6.85) this.slide = U.ease.inOut((this.cyc - 6.5) / 0.35);
      else { this.nextPair(); this.slide = 1; FX.reset(); }
      const off = this.slide * 520;
      this.left.update(dt, 230 - off, 640, 1);
      this.right.update(dt, 1050 + off, 640, -1);
      FX.update(dt);
      if (!this.ready) {
        if (I.anyKey || I.mouse.clicked) {
          this.ready = true;
          SL.Game.started = true;
          I.mouse.clicked = false;
          for (const k in I.pressed) delete I.pressed[k];
          Au().init();
          Au().play('select');
          Au().playMusic('menu');
        }
        return;
      }
      const it = this.menu.update(dt);
      if (!it) return;
      if (it.id === 'tour') Flow.tournament();
      else if (it.id === 'play') go(new PlaySelect());
      else if (it.id === 'missions') go(new Missions());
      else if (it.id === 'fighters') go(new Fighters());
      else if (it.id === 'gallery') go(new Gallery());
      else if (it.id === 'settings') go(new Settings());
    }
    /** a fighter's corner: a huge faded kanji behind them and a slanted name plate */
    side(ctx, sc, x, dir) {
      const d = sc.def, t = this.t, off = this.slide * 520 * dir;
      ctx.save();
      ctx.translate(x + off, 0);
      // the kanji
      ctx.globalAlpha = 0.16;
      ctx.font = '900 230px ' + UI.JP;
      ctx.textAlign = 'center';
      ctx.fillStyle = d.colors.main;
      const kj = String(d.kanji || '').slice(0, 1);
      ctx.fillText(kj, dir * 10, 560 + Math.sin(t * 1.3 + dir) * 6);
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 2.5; ctx.strokeStyle = INK;
      ctx.strokeText(kj, dir * 10, 560 + Math.sin(t * 1.3 + dir) * 6);
      ctx.globalAlpha = 1;
      // the plate
      const w = 236;
      ctx.translate(-dir * 10, 676);
      ctx.rotate(-0.04 * dir);
      UI.slant(ctx, -w / 2 + 5, -20 + 5, w, 40, 10, d.colors.main);
      UI.slant(ctx, -w / 2, -20, w, 40, 10, '#fff', INK, 2.5);
      UI.title(ctx, d.name, 0, 10, 28, { color: INK, outer: false });
      ctx.restore();
    }
    draw(ctx) {
      const t = this.t;
      this.arena.drawBg(ctx, this.cam, t, this.as);
      this.arena.drawStage(ctx, this.cam, t, this.as);
      SL.Game.vt(ctx);
      ctx.fillStyle = 'rgba(246,242,234,0.6)';
      ctx.fillRect(0, 0, 1280, 720);
      // a slow sunburst behind the logo
      ctx.save();
      ctx.translate(640, 150);
      ctx.rotate(t * 0.05);
      ctx.fillStyle = 'rgba(28,27,31,0.045)';
      for (let i = 0; i < 18; i++) {
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.arc(0, 0, 1100, (i / 18) * Math.PI * 2, (i / 18 + 1 / 36) * Math.PI * 2);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      // the pair on display, each in their own colour wash
      for (const [sc, x, dir] of [[this.left, 230, -1], [this.right, 1050, 1]]) {
        ctx.save();
        const g = ctx.createLinearGradient(dir < 0 ? 0 : 1280, 0, 640, 0);
        g.addColorStop(0, hexA(sc.def.colors.main, 0.24));
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        if (dir < 0) { ctx.moveTo(0, 0); ctx.lineTo(520, 0); ctx.lineTo(380, 720); ctx.lineTo(0, 720); }
        else { ctx.moveTo(1280, 0); ctx.lineTo(760, 0); ctx.lineTo(900, 720); ctx.lineTo(1280, 720); }
        ctx.fill();
        ctx.restore();
        this.side(ctx, sc, x, dir);
        floorShadow(ctx, sc.x, 642, 86);
      }
      FX.draw(ctx, 0);
      this.left.draw(ctx);
      this.right.draw(ctx);
      FX.draw(ctx, 1);
      // logo: an ink slash with the name punched over it
      const k = U.ease.outBack(Math.min(1, t / 0.8));
      ctx.save();
      ctx.translate(640, 150);
      ctx.scale(k, k);
      ctx.rotate(-0.04);
      const sw = Math.min(1, t / 0.5);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(-430 * sw, -46); ctx.lineTo(450 * sw, -62); ctx.lineTo(430 * sw, 34); ctx.lineTo(-450 * sw, 48);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d9362b';
      ctx.fillRect(-420 * sw, 40, 840 * sw, 8);
      ctx.globalAlpha = 0.14;
      ctx.font = '900 170px ' + UI.JP;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.fillText('伝説', 0, 58);
      ctx.globalAlpha = 1;
      UI.title(ctx, 'STICK LEGENDS', 0, 32, 116);
      ctx.restore();
      ctx.font = '700 20px ' + UI.FONT2;
      ctx.textAlign = 'center';
      ctx.fillStyle = INK;
      ctx.fillText('TOURNAMENT  OF  ELEMENTS', 640, 236);
      // one colour stripe per fighter in the roster
      const R = SL.Unlocks.available(), sw2 = 360 / R.length;
      R.forEach(function (d, i) { ctx.fillStyle = d.colors.main; ctx.fillRect(460 + i * sw2, 248, Math.ceil(sw2), 6); });
      if (!this.ready) {
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4);
        UI.title(ctx, SL.Input.touchMode ? 'TAP TO BEGIN' : 'PRESS ANY KEY', 640, 470, 52);
        ctx.globalAlpha = 1;
        ctx.font = '600 16px ' + UI.FONT2;
        ctx.fillStyle = '#77726a';
        ctx.fillText('best with sound on  ♪', 640, 510);
      } else this.menu.draw(ctx);
      ctx.font = '600 14px ' + UI.FONT2;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#77726a';
      const nl = SL.Unlocks.locked().length;
      ctx.fillText(R.length + ' fighters · ' + (nl ? nl + ' still to unlock' : 'more coming soon'), 640, 708);
      UI.Full.draw(ctx, t, Math.sin(Math.min(1, this.fullT / 0.25) * Math.PI));
      UI.drawMute(ctx);
    }
  }
  Scenes.Title = Title;

  // =====================================================================
  // VERSUS splash
  // =====================================================================
  class Versus {
    constructor(a, b, label, arena, then) {
      this.a = a; this.b = b; this.label = label; this.arena = arena; this.then = then;
      this.t = 0;
      this.sa = new Showcase(a, 3.3);
      this.sb = new Showcase(b, 3.3);
      this.done = false;
      FX.reset();
      Au().stopMusic(0.4);
      Au().play('whoosh');
    }
    update(dt) {
      this.t += dt;
      const t = this.t;
      const I = In();
      UI.muteClick();
      const ka = U.ease.out(Math.min(1, t / 0.45));
      this.sa.update(dt, U.lerp(-200, 330, ka), 640, 1, this.a.poses.cutin);
      this.sb.update(dt, U.lerp(1480, 950, ka), 640, -1, this.b.poses.cutin);
      FX.update(dt);
      if (t > 0.5 && !this.slam) {
        this.slam = true;
        Au().play('taiko');
        Au().play('clash');
        this.shake = 14;
      }
      if (this.shake) this.shake *= Math.exp(-8 * dt);
      if (!this.done && (t > 3.0 || (t > 0.7 && (I.hit('confirm') || I.click())))) {
        this.done = true;
        this.then();
      }
    }
    draw(ctx) {
      const t = this.t, a = this.a, b = this.b;
      const sh = this.shake ? (Math.random() - 0.5) * this.shake : 0;
      ctx.save();
      ctx.translate(sh, sh * 0.6);
      ctx.fillStyle = a.colors.main;
      ctx.beginPath();
      ctx.moveTo(-40, -40); ctx.lineTo(760, -40); ctx.lineTo(520, 760); ctx.lineTo(-40, 760);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = b.colors.main;
      ctx.beginPath();
      ctx.moveTo(760, -40); ctx.lineTo(1320, -40); ctx.lineTo(1320, 760); ctx.lineTo(520, 760);
      ctx.closePath();
      ctx.fill();
      Art.speedLines(ctx, 330, 420, 40, 0.25, '#fff', 140);
      Art.speedLines(ctx, 950, 420, 40, 0.25, '#fff', 140);
      ctx.font = '900 300px ' + UI.JP;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillText(a.kanji, 300, 420);
      ctx.fillText(b.kanji, 980, 420);
      // white silhouettes behind the fighters so they read on the coloured halves
      FX.draw(ctx, 0);
      for (const s of [this.sa, this.sb]) {
        ctx.save();
        ctx.translate(4, 0);
        s.p.draw(ctx, { sil: '#fff' });
        ctx.translate(-8, 0);
        s.p.draw(ctx, { sil: '#fff' });
        ctx.restore();
        s.draw(ctx);
      }
      FX.draw(ctx, 1);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(760, -40); ctx.lineTo(520, 760);
      ctx.stroke();
      const kn = U.ease.outBack(U.clamp((t - 0.25) / 0.4, 0, 1));
      ctx.save();
      ctx.translate(-300 * (1 - kn), 0);
      UI.slant(ctx, -20, 548, 560, 104, 20, '#fff', INK, 4);
      UI.title(ctx, a.name, 40, 606, 58, { align: 'left', color: a.colors.main });
      ctx.font = '700 17px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.fillText(a.title.toUpperCase(), 44, 636);
      if (this.bet === a) betTag(ctx, 400, 548, t);
      if (this.you === a) betTag(ctx, 400, 548, t, this.chaos ? 'YOU?!' : 'YOU');
      ctx.restore();
      ctx.save();
      ctx.translate(300 * (1 - kn), 0);
      UI.slant(ctx, 740, 548, 560, 104, 20, '#fff', INK, 4);
      UI.title(ctx, b.name, 1240, 606, 58, { align: 'right', color: b.colors.main });
      ctx.font = '700 17px ' + UI.FONT2;
      ctx.textAlign = 'right';
      ctx.fillStyle = INK;
      ctx.fillText(b.title.toUpperCase(), 1236, 636);
      if (this.bet === b) betTag(ctx, 880, 548, t);
      ctx.restore();
      if (t > 0.5) {
        const k = 1 + 2.5 * Math.max(0, 1 - (t - 0.5) / 0.15);
        ctx.save();
        ctx.translate(640, 380);
        ctx.scale(k, k);
        ctx.rotate(-0.08);
        UI.title(ctx, 'VS', 0, 50, 170, { color: '#fff' });
        ctx.restore();
      }
      UI.slant(ctx, 440, 30, 400, 52, 14, '#fff', INK, 3);
      UI.title(ctx, this.label, 640, 70, 38, { outer: false });
      ctx.font = '700 18px ' + UI.FONT2;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.restore();
      if (t < 0.12) {
        ctx.fillStyle = 'rgba(255,255,255,' + (1 - t / 0.12) + ')';
        ctx.fillRect(0, 0, 1280, 720);
      }
    }
  }
  Scenes.Versus = Versus;

  // =====================================================================
  // BATTLE wrapper
  // =====================================================================
  class Battle {
    constructor(o) { this.match = new SL.Match(o); }
    update(dt) {
      const m = this.match;
      m.update(dt);
      // 2x / 4x: run the fight extra steps per frame (not the intro, the pause menu or the result card)
      const sp = SL.Game.speed || 1;
      for (let i = 1; i < sp && !m.paused && (m.phase === 'fight' || m.phase === 'ult' || m.phase === 'ko'); i++) m.update(dt);
    }
    draw(ctx) { this.match.render(ctx); }
  }
  Scenes.Battle = Battle;

  // =====================================================================
  // BET: before the bracket, back one of the eight to win it all (one click)
  // =====================================================================
  class Bet {
    constructor(T, then) {
      this.T = T; this.then = then; this.t = 0;
      this.pick = null; this.pt = 0; this.sel = -1;
      this.list = T.rounds[0].reduce((a, m) => a.concat([m.a, m.b].filter(Boolean)), []);
      this.shows = this.list.map((d) => new Showcase(d, 1.12));
      this.noRect = { x: 520, y: 616, w: 240, h: 46 };
      FX.reset();
    }
    get cols() { return Math.min(4, this.list.length); }
    rect(i) {
      const cols = this.cols, w = 262, h = 226, gx = 26, gy = 16;
      const c = i % cols, r = Math.floor(i / cols), x0 = 640 - (cols * w + (cols - 1) * gx) / 2;
      return { x: x0 + c * (w + gx), y: 128 + r * (h + gy), w, h };
    }
    choose(i) {
      if (this.pick !== null) return;
      this.pick = i;
      this.pt = 0;
      this.T.bet = i >= 0 ? this.list[i] : null;
      if (i >= 0) {
        const r = this.rect(i), d = this.list[i];
        Au().play('coin', 1);
        Au().play('select');
        FX.ring(r.x + r.w / 2, r.y + 100, { r0: 20, r1: 190, life: 0.4, color: d.elementRGB || '255,255,255', w: 8 });
      } else Au().play('ui');
    }
    update(dt) {
      this.t += dt;
      const I = In(), n = this.list.length;
      UI.muteClick();
      this.list.forEach((d, i) => {
        const r = this.rect(i), c = i % this.cols, on = i === this.sel || i === this.pick;
        const lift = on ? -6 : 0;
        this.shows[i].update(dt, r.x + r.w / 2, r.y + lift + 168, c < this.cols / 2 ? 1 : -1, on ? (d.K && d.K.victory) || SL.POSES.castUp : null);
      });
      FX.update(dt);
      if (this.pick !== null) {
        this.pt += dt;
        if (this.pt > (this.pick >= 0 ? 0.85 : 0.2) && !this.gone) { this.gone = true; this.then(); }
        return;
      }
      if (backPressed(this.backRect)) { Au().play('back'); go(new Title()); return; }
      // the mouse picks out whatever it's over; the keys walk the cards (the last stop is NO BET)
      if (I.mouse.moved) {
        let h = -1;
        for (let i = 0; i < n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.rect(i))) h = i;
        if (UI.inRect(I.mouse.x, I.mouse.y, this.noRect)) h = n;
        if (h !== this.sel && h >= 0) Au().play('ui', 0.5);
        this.sel = h;
      }
      const cols = this.cols, prev = this.sel;
      if (I.hit('mRight')) this.sel = this.sel < 0 ? 0 : (this.sel + 1) % (n + 1);
      if (I.hit('mLeft')) this.sel = this.sel < 0 ? 0 : (this.sel + n) % (n + 1);
      if (I.hit('mDown')) this.sel = this.sel < 0 ? 0 : this.sel >= n ? n : this.sel + cols < n ? this.sel + cols : n;
      if (I.hit('mUp')) this.sel = this.sel < 0 ? 0 : this.sel >= n ? n - cols + Math.min(cols - 1, Math.floor(cols / 2)) : Math.max(0, this.sel - cols);
      if (this.sel !== prev) Au().play('ui', 0.5);
      if (I.hit('confirm') && this.sel >= 0) { this.choose(this.sel >= n ? -1 : this.sel); return; }
      if (I.mouse.clicked) {
        for (let i = 0; i < n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.rect(i))) { I.mouse.clicked = false; this.choose(i); return; }
        if (UI.inRect(I.mouse.x, I.mouse.y, this.noRect)) { I.mouse.clicked = false; this.choose(-1); }
      }
    }
    draw(ctx) {
      const t = this.t, n = this.list.length;
      Scenes.bg(ctx, t);
      header(ctx, 'MAKE YOUR PLEDGE', 'who wins it all? pick a fighter to stand behind');
      this.list.forEach((d, i) => {
        const r = this.rect(i), on = i === this.sel, picked = i === this.pick, dim = this.pick !== null && !picked;
        const lift = on || picked ? -6 : 0, x = r.x + r.w / 2, k = U.ease.outBack(U.clamp((t - i * 0.03) / 0.3, 0, 1));
        ctx.save();
        ctx.globalAlpha = dim ? 0.3 : 1;
        ctx.translate(x, r.y + r.h / 2); ctx.scale(k, k); ctx.translate(-x, -(r.y + r.h / 2));
        UI.slant(ctx, r.x, r.y + lift, r.w, r.h, 12, '#fff', on || picked ? inkCol(d) : INK, on || picked ? 4 : 2);
        ctx.fillStyle = d.colors.main;
        ctx.fillRect(r.x + 22, r.y + lift + 10, r.w - 44, 5);
        floorShadow(ctx, x, r.y + lift + 170, 50);
        this.shows[i].draw(ctx);
        ctx.font = 'italic ' + (d.name.length > 9 ? 24 : 30) + 'px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.fillStyle = inkCol(d);
        ctx.fillText(d.name, x, r.y + lift + 199);
        ctx.font = '700 13px ' + UI.FONT2;
        ctx.fillStyle = '#8e897f';
        ctx.fillText(String(d.title || '').toUpperCase(), x, r.y + lift + 216);
        ctx.restore();
      });
      FX.draw(ctx, 0);
      FX.draw(ctx, 1);
      // the stamp on the one you backed
      if (this.pick !== null && this.pick >= 0) {
        const r = this.rect(this.pick), k = 1 + 1.6 * Math.max(0, 1 - this.pt / 0.14);
        ctx.save();
        ctx.translate(r.x + r.w / 2, r.y + 92);
        ctx.rotate(-0.16);
        ctx.scale(k, k);
        ctx.globalAlpha = Math.min(1, this.pt / 0.08);
        UI.slant(ctx, -100, -26, 200, 52, 10, '#d9362b', INK, 3);
        UI.title(ctx, 'YOUR PICK', 0, 15, 36, { color: '#fff' });
        ctx.restore();
      }
      // or no bet at all
      const nr = this.noRect, non = this.sel === n;
      UI.slant(ctx, nr.x, nr.y, nr.w, nr.h, 10, non ? INK : '#fff', INK, 2.5);
      ctx.font = 'italic 26px ' + UI.FONT;
      ctx.textAlign = 'center';
      ctx.fillStyle = non ? '#fff' : INK;
      ctx.fillText('NO PLEDGE', nr.x + nr.w / 2, nr.y + 32);
      const S = SL.Unlocks.stats();
      ctx.font = '700 15px ' + UI.FONT2;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#77726a';
      ctx.fillText('PLEDGES KEPT  ' + (S.betWins || 0) + ' / ' + (S.bets || 0) + (SL.Unlocks.locked().length ? '   ·   a good pledge can unlock a fighter' : ''), 1250, 646);
      this.backRect = backHint(ctx);
      UI.drawMute(ctx);
    }
  }
  Scenes.Bet = Bet;

  // =====================================================================
  // BRACKET
  // =====================================================================
  class Bracket {
    constructor(T, last) {
      this.T = T;
      this.t = 0;
      this.last = last || null;
      this.toast = null;
      if (last) this.toast = this.betToast(last) || { text: last.w.name + ' advances!', t: 0, col: last.w.colors.main };
      FX.reset();
      Au().playMusic('menu');
      this.build();
    }
    /** your pick just went out: say so instead of who went through (play mode: how your own fight went) */
    betToast(m) {
      const P = this.T.play;
      if (P && m && (m.a === P.you || m.b === P.you)) return m.w === P.you ? { text: 'You win! On to the next round.', t: 0, col: '#2a9d4b' } : { text: 'You\'re out of the tournament!', t: 0, col: '#d9362b' };
      const b = this.T.bet;
      if (!b || !m || m.w === b || (m.a !== b && m.b !== b)) return null;
      return { text: b.name + ' is out! Your pledge falls.', t: 0, col: '#d9362b' };
    }
    /** how the bet went: still alive, out in some round, or the champion */
    betLine() {
      const T = this.T;
      if (T.play) {
        const y = T.play.you;
        if (T.champion === y) return { text: 'CHAMPION!', col: '#2a9d4b', d: y, who: 'YOU' };
        for (const round of T.rounds) for (const m of round) if (m.w && m.w !== y && (m.a === y || m.b === y)) return { text: 'OUT IN THE ' + T.roundName(m.r), col: '#d9362b', d: y, lost: true, who: 'YOU' };
        return { text: 'STILL IN IT', col: INK, d: y, who: 'YOU' };
      }
      const b = T.bet;
      if (!b) return null;
      if (T.champion === b) return { text: 'YOUR PLEDGE WINS!', col: '#2a9d4b', d: b };
      for (const round of T.rounds) for (const m of round) if (m.w && m.w !== b && (m.a === b || m.b === b)) return { text: 'OUT IN THE ' + T.roundName(m.r), col: '#d9362b', d: b, lost: true };
      return { text: 'STILL IN IT', col: INK, d: b };
    }
    build() {
      const T = this.T, m = T.current();
      this.m = m;
      let items;
      const P = T.play;
      if (P) {
        const yours = m && (m.a === P.you || m.b === P.you);
        const alive = !T.champion && !this.isOut();
        if (!m) items = [{ label: 'CONTINUE', sub: '', id: 'champ' }];
        else if (yours) items = [{ label: 'FIGHT!', sub: 'your match · ' + P.level, id: 'watch' }, { label: 'QUIT', sub: 'back to title', id: 'quit' }];
        else items = [{ label: 'WATCH', sub: 'watch this match', id: 'watch' }, { label: 'SKIP', sub: 'simulate the result', id: 'sim' }, { label: alive ? 'TO MY FIGHT' : 'TO THE END', sub: alive ? 'skip to your next match' : 'skip the rest', id: 'skipall' }, { label: 'QUIT', sub: 'back to title', id: 'quit' }];
        this.menu = new UI.Menu(items, { x: 640, y: 618, w: 250, h: 58, gap: 18, horizontal: true, size: 30 });
        return;
      }
      if (!m) items = [{ label: 'CONTINUE', sub: T.champion.ending ? 'to the champion\'s ending' : '', id: 'champ' }];
      else items = [{ label: 'WATCH', sub: 'watch this match', id: 'watch' }, { label: 'SKIP', sub: SL.Unlocks.clean(T) ? 'simulate · forfeits unlocks' : 'simulate the result', id: 'sim' }, { label: 'QUIT', sub: 'back to title', id: 'quit' }];
      this.menu = new UI.Menu(items, { x: 640, y: 618, w: 250, h: 58, gap: 18, horizontal: true, size: 30 });
    }
    /** play mode: you've been knocked out */
    isOut() {
      const T = this.T, y = T.play && T.play.you;
      if (!y) return false;
      for (const round of T.rounds) for (const m of round) if (m.w && m.w !== y && (m.a === y || m.b === y)) return true;
      return false;
    }
    /** play mode: simulate everyone else's matches up to your next one (or to the end, once you're out) */
    skipAll() {
      const T = this.T, y = T.play.you;
      let m;
      while ((m = T.current()) && m.a !== y && m.b !== y) { T.simulate(m); this.last = m; }
      this.toast = { text: T.current() ? 'Up next: your match!' : T.champion.name + ' wins the tournament!', t: 0, col: T.current() ? INK : T.champion.colors.main };
      Au().play('clash');
      this.build();
      if (T.done()) Au().play('cheer');
    }
    update(dt) {
      this.t += dt;
      const T = this.T;
      UI.muteClick();
      if (this.toast) { this.toast.t += dt; if (this.toast.t > 3) this.toast = null; }
      if (backPressed(null) && this.m) { Au().play('back'); go(new Title()); return; }
      if (this.t < 0.3) return;
      const it = this.menu.update(dt);
      if (!it) return;
      if (it.id === 'quit') go(new Title());
      else if (it.id === 'watch') Flow.tourMatch(T, this.m);
      else if (it.id === 'skipall') this.skipAll();
      else if (it.id === 'sim') {
        const m = this.m;
        T.simulate(m);
        Au().play('clash');
        this.toast = this.betToast(m) || { text: m.w.name + ' defeats ' + (m.w === m.a ? m.b : m.a).name + '!', t: 0, col: m.w.colors.main };
        this.last = m;
        this.build();
        if (T.done()) Au().play('cheer');
      } else if (it.id === 'champ') Flow.champion(T);
    }
    draw(ctx) {
      const T = this.T, t = this.t;
      Scenes.bg(ctx, t);
      header(ctx, 'TOURNAMENT OF LEGENDS', T.entrants + ' fighters entered');
      T.draw(ctx, t, this.m);
      // play mode: nothing to earn (yet)
      if (T.play) {
        ctx.font = '700 14px ' + UI.FONT2;
        ctx.textAlign = 'right';
        ctx.fillStyle = '#8e897f';
        ctx.fillText('PLAY MODE · ' + T.play.level.toUpperCase() + ' CPUs' + (T.play.chaos ? ' · CHAOS RUN' : '') + (T.play.last ? ' · LAST STAND (' + Math.round(T.play.hp * 100) + '% HEALTH)' : '') + (T.play.mix ? ' · THE MIXUP' : ''), 1250, 77);
      } else if (!SL.Unlocks.clean(T)) {
        // a match was skipped: the run can't earn unlocks any more
        SL.drawCancel(ctx, 1240, 72, 13);
        ctx.font = '700 14px ' + UI.FONT2;
        ctx.textAlign = 'right';
        ctx.fillStyle = '#d9362b';
        ctx.fillText('MATCH SKIPPED · NO UNLOCKS THIS TOURNAMENT', 1218, 77);
      }
      // your pick, top right
      const bl = this.betLine();
      if (bl) {
        const x = 960, y = 92;
        UI.slant(ctx, x, y, 286, 44, 10, '#fff', bl.lost ? '#a9a39a' : INK, 2.5);
        ctx.globalAlpha = bl.lost ? 0.5 : 1;
        UI.portrait(ctx, bl.d, x + 28, y + 22, 15, t, false);
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
        ctx.font = '700 12px ' + UI.FONT2;
        ctx.fillStyle = '#8e897f';
        ctx.fillText((bl.who ? bl.who + ': ' : 'YOUR PLEDGE: ') + bl.d.name, x + 52, y + 18);
        ctx.font = 'italic 19px ' + UI.FONT;
        ctx.fillStyle = bl.col;
        ctx.fillText(bl.text, x + 52, y + 37);
      }
      if (T.champion) {
        const k = U.ease.outBack(Math.min(1, t / 0.6));
        ctx.save();
        ctx.translate(640, 560);
        ctx.scale(k, k);
        UI.title(ctx, T.champion.name + ' IS CHAMPION!', 0, 0, 46, { color: T.champion.colors.main });
        ctx.restore();
      } else if (this.m) {
        ctx.font = '700 18px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = INK;
        ctx.fillText('NEXT: ' + this.m.a.name + '  vs  ' + this.m.b.name + '   ·   ' + T.roundName(this.m.r), 640, 590);
      }
      if (this.toast) {
        const a = Math.min(1, this.toast.t * 4) * Math.min(1, (3 - this.toast.t) * 2);
        ctx.globalAlpha = a;
        UI.slant(ctx, 440, 116, 400, 40, 12, '#fff', INK, 2.5);
        ctx.font = 'italic 24px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.fillStyle = this.toast.col;
        ctx.fillText(this.toast.text, 640, 144);
        ctx.globalAlpha = 1;
      }
      this.menu.draw(ctx);
      UI.drawMute(ctx);
    }
  }
  Scenes.Bracket = Bracket;

  // =====================================================================
  // ENDING (cutscene wrapper) and a champion card for fighters without one
  // =====================================================================
  class Ending {
    constructor(story, then) {
      this.cs = new SL.Cutscene(story, { onDone: then });
    }
    update(dt) { this.cs.update(dt); }
    draw(ctx) { this.cs.draw(ctx); }
  }
  Scenes.Ending = Ending;

  class ChampionCard {
    constructor(def, then) {
      this.def = def; this.then = then; this.t = 0;
      this.sc = new Showcase(def, 3.2);
      FX.reset();
      Au().playMusic('victory');
    }
    update(dt) {
      this.t += dt;
      UI.muteClick();
      this.sc.update(dt, 860, 620, -1, (this.def.K && this.def.K.victory) || SL.POSES.castUp);
      FX.update(dt);
      const I = In();
      if (this.t > 1 && (I.hit('confirm') || I.click() || I.hit('back'))) { Au().play('select'); this.then(); }
    }
    draw(ctx) {
      const d = this.def, t = this.t;
      Scenes.bg(ctx, t, { c0: d.colors.main, c1: d.colors.main });
      floorShadow(ctx, 860, 622, 110);
      FX.draw(ctx, 0);
      this.sc.draw(ctx);
      FX.draw(ctx, 1);
      UI.title(ctx, 'CHAMPION', 80, 220, 90, { align: 'left' });
      UI.title(ctx, d.name, 84, 300, 54, { align: 'left', color: d.colors.main });
      ctx.font = '600 20px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      wrap(ctx, d.name + ' has no ending yet. Their story will be written soon...', 84, 360, 560, 28);
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4);
      ctx.font = '700 20px ' + UI.FONT2;
      ctx.fillText(SL.Input.touchMode ? 'TAP TO CONTINUE' : 'PRESS ENTER', 84, 520);
      ctx.globalAlpha = 1;
      UI.drawMute(ctx);
    }
  }
  Scenes.ChampionCard = ChampionCard;

  // =====================================================================
  // NEW CHALLENGER: a fighter has just been unlocked
  // =====================================================================
  class NewChallenger {
    constructor(def, then) {
      this.def = def; this.then = then; this.t = 0; this.shown = false;
      this.sc = new Showcase(def, 3.2);
      this.sc.quiet = true;
      FX.reset();
      Au().playMusic('menu');
      Au().play('ultStart');
    }
    update(dt) {
      this.t += dt;
      UI.muteClick();
      const REV = 1.6;
      if (!this.shown && this.t >= REV) {
        this.shown = true;
        this.sc.quiet = false;
        Au().play('heavy');
        Au().play('cheer');
        FX.ring(860, 480, { r0: 30, r1: 420, life: 0.6, color: '255,255,255', w: 14 });
        FX.sparks(860, 480, 40, this.def.elementRGB || '255,255,255', undefined, 0, 1100);
      }
      this.sc.update(dt, 860, 620, -1, this.shown ? (this.def.K && this.def.K.victory) || SL.POSES.castUp : null);
      FX.update(dt);
      const I = In();
      if (this.t > REV + 0.8 && (I.hit('confirm') || I.click() || I.hit('back'))) { Au().play('select'); this.then(); }
    }
    draw(ctx) {
      const d = this.def, t = this.t, REV = 1.6, on = t >= REV;
      Scenes.bg(ctx, t, on ? { c0: d.colors.main, c1: d.colors.main } : { c0: '#1c1b1f', c1: '#1c1b1f' });
      floorShadow(ctx, 860, 622, 110);
      FX.draw(ctx, 0);
      if (on) this.sc.draw(ctx); else this.sc.p.draw(ctx, { sil: INK });
      FX.draw(ctx, 1);
      // the flash as they step out of the dark
      if (t > REV && t < REV + 0.35) { ctx.globalAlpha = 1 - (t - REV) / 0.35; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1280, 720); ctx.globalAlpha = 1; }
      const k = U.ease.outBack(Math.min(1, t / 0.5));
      ctx.save();
      ctx.translate(80, 200);
      ctx.scale(k, k);
      UI.title(ctx, 'NEW CHALLENGER!', 0, 0, 74, { align: 'left', color: '#d9362b' });
      ctx.restore();
      if (on) {
        const k2 = U.ease.outBack(Math.min(1, (t - REV) / 0.45));
        ctx.save();
        ctx.translate(84, 290);
        ctx.scale(k2, k2);
        UI.title(ctx, d.name, 0, 0, 64, { align: 'left', color: d.colors.main });
        ctx.restore();
        ctx.font = '700 19px ' + UI.FONT2;
        ctx.textAlign = 'left';
        ctx.fillStyle = INK;
        ctx.fillText((d.title || '').toUpperCase() + (d.element ? '   ·   ' + String(d.element).toUpperCase() : ''), 88, 326);
        ctx.font = '600 18px ' + UI.FONT2;
        ctx.fillStyle = '#4d4943';
        const y = wrap(ctx, 'Unlocked: ' + (d.unlock.hint || 'a secret condition'), 88, 372, 560, 23);
        wrap(ctx, d.name + ' now enters tournaments, and has a page under FIGHTERS.', 88, y + 6, 560, 23);
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4);
        ctx.font = '700 20px ' + UI.FONT2;
        ctx.fillStyle = INK;
        if (t > REV + 0.8) ctx.fillText(SL.Input.touchMode ? 'TAP TO CONTINUE' : 'PRESS ENTER', 88, 560);
        ctx.globalAlpha = 1;
      } else {
        ctx.font = '700 22px ' + UI.FONT2;
        ctx.textAlign = 'left';
        ctx.fillStyle = INK;
        ctx.fillText(d.unlock && d.unlock.tease || 'Someone has been watching the tournament...', 88, 290);
      }
      UI.drawMute(ctx);
    }
  }
  Scenes.NewChallenger = NewChallenger;

  // =====================================================================
  // GALLERY
  // =====================================================================
  class Gallery {
    constructor() {
      this.t = 0;
      this.cur = 0;
      this.list = SL.Unlocks.available().filter((d) => d.ending);
      this.msg = null;
      Au().playMusic('menu');
    }
    rect(i) {
      // one row of cards; past six, two rows; past sixteen, three
      const n = this.list.length, rows = n > 16 ? 3 : n > 6 ? 2 : 1, cols = Math.ceil(n / rows);
      const row = Math.floor(i / cols), inRow = row < rows - 1 ? cols : n - cols * (rows - 1), col = i - row * cols;
      const gap = cols > 3 ? 24 : 40, w = Math.min(330, Math.floor((1200 - (cols - 1) * gap) / cols)), h = rows > 2 ? 168 : rows > 1 ? 250 : 360, total = inRow * w + (inRow - 1) * gap;
      return { x: 640 - total / 2 + col * (w + gap), y: rows > 2 ? 118 + row * 184 : rows > 1 ? 140 + row * 278 : 170, w, h };
    }
    open(i) {
      const d = this.list[i];
      if (!SL.Endings.has(d.ending.id)) {
        Au().play('back');
        this.msg = { text: d.name + ' must win a tournament to unlock this ending', t: 0 };
        return;
      }
      Au().play('select');
      go(new Ending(d.ending, () => go(new Gallery())));
    }
    update(dt) {
      this.t += dt;
      const I = In();
      UI.muteClick();
      if (this.msg) { this.msg.t += dt; if (this.msg.t > 2.5) this.msg = null; }
      if (backPressed(this.backRect)) { Au().play('back'); go(new Title()); return; }
      const n = this.list.length;
      if (I.hit('mLeft')) { this.cur = (this.cur - 1 + n) % n; Au().play('ui'); }
      if (I.hit('mRight')) { this.cur = (this.cur + 1) % n; Au().play('ui'); }
      for (let i = 0; i < n; i++) {
        const r = this.rect(i);
        if (I.mouse.moved && UI.inRect(I.mouse.x, I.mouse.y, r) && this.cur !== i) { this.cur = i; Au().play('ui'); }
        if (I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, r)) { I.mouse.clicked = false; this.cur = i; this.open(i); return; }
      }
      if (I.hit('confirm')) this.open(this.cur);
    }
    draw(ctx) {
      const t = this.t;
      Scenes.bg(ctx, t);
      header(ctx, 'ENDINGS', SL.Endings.all().length + ' / ' + this.list.length + ' unlocked');
      for (let i = 0; i < this.list.length; i++) {
        const d = this.list[i], r = this.rect(i), sel = i === this.cur, un = SL.Endings.has(d.ending.id);
        ctx.save();
        ctx.translate(0, sel ? -8 : 0);
        if (sel) UI.slant(ctx, r.x + 8, r.y + 8, r.w, r.h, 20, un ? d.colors.main : '#b9b4ab');
        UI.slant(ctx, r.x, r.y, r.w, r.h, 20, '#fff', INK, sel ? 4 : 2.5);
        ctx.globalAlpha = un ? 1 : 0.3;
        const sm = r.h < 300, tiny = r.h < 200;
        UI.portrait(ctx, d, r.x + r.w / 2, r.y + (tiny ? 54 : sm ? 78 : 120), tiny ? 40 : sm ? 58 : 78, t, false);
        ctx.globalAlpha = 1;
        ctx.font = 'italic ' + (tiny ? 24 : sm ? 28 : 34) + 'px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.fillStyle = un ? d.colors.main : '#9a958c';
        ctx.fillText(d.name, r.x + r.w / 2, r.y + (tiny ? 116 : sm ? 170 : 248));
        const title = un ? '“' + d.ending.title + '”' : '?  ?  ?';
        let fs = tiny ? 15 : 18;
        ctx.font = '700 ' + fs + 'px ' + UI.FONT2;
        while (fs > 11 && ctx.measureText(title).width > r.w - 20) { fs--; ctx.font = '700 ' + fs + 'px ' + UI.FONT2; }
        ctx.fillStyle = un ? INK : '#9a958c';
        ctx.fillText(title, r.x + r.w / 2, r.y + (tiny ? 138 : sm ? 200 : 282));
        ctx.font = '700 ' + (tiny ? 13 : 15) + 'px ' + UI.FONT2;
        ctx.fillStyle = un ? d.colors.main : '#9a958c';
        ctx.fillText(un ? '▶ WATCH ENDING' : 'LOCKED', r.x + r.w / 2, r.y + (tiny ? 158 : sm ? 232 : 330));
        ctx.restore();
      }
      if (this.msg) {
        ctx.globalAlpha = Math.min(1, (2.5 - this.msg.t) * 2);
        UI.slant(ctx, 300, 580, 680, 44, 12, '#fff', INK, 2.5);
        ctx.font = '700 19px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = INK;
        ctx.fillText(this.msg.text, 640, 609);
        ctx.globalAlpha = 1;
      }
      this.backRect = backHint(ctx);
      UI.drawMute(ctx);
    }
  }
  Scenes.Gallery = Gallery;

  // =====================================================================
  // SETTINGS: display toggles
  // =====================================================================
  class Settings {
    constructor() {
      this.t = 0;
      this.cur = 0;
      this.opts = [
        { key: 'hideIcons', label: 'ABILITY ICONS', sub: 'Ability icons and cooldowns under the health bars' },
        { key: 'hideCallouts', label: 'MOVE NAMES', sub: 'Ability names shown over a fighter\'s head' },
        { key: 'hideClash', label: 'CLASH TEXT', sub: '"CLASH!" when two attacks collide' },
        { key: 'hideTalk', label: 'FIGHT DIALOGUE', sub: 'Fighters talk before and during matches (what they say changes the fight)' },
        { key: 'noTerrain', label: 'STAGE TERRAIN', sub: 'Platforms, props that break, and an endless stage with no walls', words: ['ON', 'OFF'] },
      ];
    }
    rect(i) { return { x: 290, y: 158 + i * 94, w: 700, h: 82 }; }
    flip(i) { SL.Settings.toggle(this.opts[i].key); Au().play('select'); }
    update(dt) {
      this.t += dt;
      const I = In();
      UI.muteClick();
      if (backPressed(this.backRect)) { Au().play('back'); go(new Title()); return; }
      const n = this.opts.length;
      if (I.hit('mUp')) { this.cur = (this.cur - 1 + n) % n; Au().play('ui'); }
      if (I.hit('mDown')) { this.cur = (this.cur + 1) % n; Au().play('ui'); }
      for (let i = 0; i < n; i++) {
        const r = this.rect(i);
        if (I.mouse.moved && UI.inRect(I.mouse.x, I.mouse.y, r) && this.cur !== i) { this.cur = i; Au().play('ui'); }
        if (I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, r)) { I.mouse.clicked = false; this.cur = i; this.flip(i); return; }
      }
      if (I.hit('confirm') || I.hit('mLeft') || I.hit('mRight')) this.flip(this.cur);
    }
    draw(ctx) {
      Scenes.bg(ctx, this.t);
      header(ctx, 'SETTINGS', 'Click or press Enter to toggle');
      for (let i = 0; i < this.opts.length; i++) {
        const o = this.opts[i], r = this.rect(i), sel = i === this.cur, on = !SL.Settings.get(o.key);
        if (sel) UI.slant(ctx, r.x + 6, r.y + 6, r.w, r.h, 16, '#f2b134');
        UI.slant(ctx, r.x, r.y, r.w, r.h, 16, '#fff', INK, sel ? 4 : 2.5);
        ctx.textAlign = 'left';
        ctx.fillStyle = INK;
        ctx.font = 'italic 30px ' + UI.FONT;
        ctx.fillText(o.label, r.x + 34, r.y + 38);
        ctx.font = '700 15px ' + UI.FONT2;
        ctx.fillStyle = '#6b665e';
        ctx.fillText(o.sub, r.x + 34, r.y + 63);
        UI.slant(ctx, r.x + r.w - 150, r.y + 20, 110, 42, 10, on ? '#3fae5a' : '#c9c3b8', INK, 2.5);
        ctx.textAlign = 'center';
        ctx.font = 'italic 24px ' + UI.FONT;
        ctx.fillStyle = on ? '#fff' : '#5a554d';
        const wd = o.words || ['SHOW', 'HIDE'];
        ctx.fillText(on ? wd[0] : wd[1], r.x + r.w - 95, r.y + 50);
      }
      this.backRect = backHint(ctx);
      UI.drawMute(ctx);
    }
  }
  Scenes.Settings = Settings;

  // =====================================================================
  // FIGHTERS: how the simulation works + a page per fighter
  // =====================================================================
  class Fighters {
    constructor() {
      this.t = 0;
      this.tab = 0; // 0 = rules, 1.. = fighters
      this.tabs = ['THE RULES'].concat(SL.Roster.map((d) => (SL.Unlocks.isLocked(d) ? '? ? ?' : d.name)));
      this.shows = SL.Roster.map((d) => { const s = new Showcase(d, 2.6); s.quiet = SL.Unlocks.isLocked(d); return s; });
      FX.reset();
    }
    tabRect(i) {
      // tabs shrink to fit however many fighters there are (two rows once there are a lot)
      const n = this.tabs.length, rows = n > 12 ? 2 : 1, per = Math.ceil(n / rows), gap = rows > 1 ? 8 : 12;
      const w = Math.min(186, Math.floor((1200 - (per - 1) * gap) / per)), row = Math.floor(i / per), col = i % per;
      return rows > 1 ? { x: 40 + col * (w + gap), y: 112 + row * 36, w, h: 30, small: true } : { x: 40 + i * (w + gap), y: 128, w, h: 42 };
    }
    update(dt) {
      this.t += dt;
      const I = In();
      UI.muteClick();
      if (backPressed(this.backRect)) { Au().play('back'); go(new Title()); return; }
      const n = this.tabs.length;
      const prev = this.tab;
      if (I.hit('mLeft')) this.tab = (this.tab - 1 + n) % n;
      if (I.hit('mRight') || I.hit('confirm')) this.tab = (this.tab + 1) % n;
      if (I.mouse.clicked) {
        for (let i = 0; i < n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.tabRect(i))) { I.mouse.clicked = false; this.tab = i; }
      }
      if (prev !== this.tab) { Au().play('ui'); FX.reset(); }
      if (this.tab > 0) this.shows[this.tab - 1].update(dt, 1120, 600, -1);
      FX.update(dt);
    }
    draw(ctx) {
      const t = this.t;
      const d = this.tab > 0 ? SL.Roster[this.tab - 1] : null;
      Scenes.bg(ctx, t, d ? { c0: d.colors.main, c1: d.colors.main } : {});
      header(ctx, 'FIGHTERS', '◀ ▶ to switch pages');
      for (let i = 0; i < this.tabs.length; i++) {
        const r = this.tabRect(i), sel = i === this.tab;
        UI.slant(ctx, r.x, r.y, r.w, r.h, 10, sel ? INK : '#fff', INK, 2.5);
        let fs = r.small ? 19 : 24;
        ctx.font = 'italic ' + fs + 'px ' + UI.FONT;
        while (fs > 12 && ctx.measureText(this.tabs[i]).width > r.w - 22) { fs--; ctx.font = 'italic ' + fs + 'px ' + UI.FONT; }
        ctx.textAlign = 'center';
        ctx.fillStyle = sel ? '#fff' : INK;
        ctx.fillText(this.tabs[i], r.x + r.w / 2, r.y + (r.small ? 22 : 30));
      }
      if (!d) this.drawRules(ctx);
      else if (SL.Unlocks.isLocked(d)) this.drawLocked(ctx, d, this.shows[this.tab - 1]);
      else this.drawFighter(ctx, d, this.shows[this.tab - 1]);
      this.backRect = backHint(ctx);
      UI.drawMute(ctx);
    }
    drawRules(ctx) {
      const tips = [
        ['THE TOURNAMENT', 'Eight stickmen are drawn at random from the whole roster and seeded into a random bracket, so every tournament has a different line-up. You just sit back and watch.'],
        ['PLEDGE, WATCH OR SKIP', 'Before the bracket, pledge to one fighter to win it all (or don\'t): a good pledge can unlock a new challenger. Then before each match choose WATCH, or SKIP to have it decided instantly.'],
        ['ABILITIES', 'Every fighter has five unique abilities on separate cooldowns. The icons along the bottom of the screen show what is ready.'],
        ['ULTIMATE', 'When a fighter drops to 50% health or less their ultimate awakens: a cinematic finisher they can use only ONCE per match.'],
        ['ELEMENTS', 'Fire BURNS. Ice CHILLS and FREEZES, and a frozen foe SHATTERS when hit. Lightning SHOCKS (slower, longer stuns). Earth PETRIFIES and CRUSHES GUARDS.'],
        ['THE GRAND FINAL', 'Fought at four times the health, and the winner ends it with a fatal finishing blow. The champion gets an animated ending.'],
        ['TRASH TALK', 'The fighters talk before and during each match: every pair of stickmen has their own history, and in the semifinals and the Grand Final they know exactly what they are fighting for.'],
        ['MOODS', 'Words land. ENRAGED hits harder but guards worse, FOCUSED reacts and blocks better, RATTLED slows down. RESOLVE: a last stand at low health, certain in the Grand Final.'],
      ];
      ctx.textAlign = 'left';
      tips.forEach(function (tp, i) {
        const col = i % 2, row = Math.floor(i / 2);
        const x = 70 + col * 590, y = 226 + row * 116;
        UI.slant(ctx, x - 16, y - 34, 560, 104, 14, '#fff', INK, 2.5);
        ctx.font = 'italic 26px ' + UI.FONT;
        ctx.fillStyle = i % 2 ? '#2d8ee6' : '#f26a1b';
        ctx.fillText(tp[0], x, y - 4);
        ctx.font = '600 16px ' + UI.FONT2;
        ctx.fillStyle = INK;
        wrap(ctx, tp[1], x, y + 20, 520, 19);
      });
    }
    /** a fighter not unlocked yet: an ink silhouette and how to earn them */
    drawLocked(ctx, d, show) {
      floorShadow(ctx, 1120, 602, 80);
      show.p.draw(ctx, { sil: INK });
      UI.title(ctx, 'LOCKED', 60, 250, 64, { align: 'left' });
      ctx.font = '700 18px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#77726a';
      ctx.fillText('A NEW CHALLENGER IS WAITING', 64, 286);
      UI.slant(ctx, 50, 330, 760, 110, 16, '#fff', INK, 2.5);
      ctx.font = 'italic 26px ' + UI.FONT;
      ctx.fillStyle = '#d9362b';
      ctx.fillText('HOW TO UNLOCK', 76, 368);
      ctx.font = '600 19px ' + UI.FONT2;
      ctx.fillStyle = INK;
      wrap(ctx, SL.Unlocks.hint(d), 76, 400, 700, 23);
      ctx.font = '600 15px ' + UI.FONT2;
      ctx.fillStyle = '#77726a';
      wrap(ctx, d.unlock && d.unlock.note ? d.unlock.note : d.unlock && d.unlock.boss ? 'This one is earned in a boss battle: MISSIONS → BOSSES on the title screen, with any fighter you\'ve won a tournament with.' : 'It has to happen in a tournament where you watch every match: skipping any match forfeits that tournament\'s unlocks.', 60, 480, 760, 19);
    }
    drawFighter(ctx, d, show) {
      const t = this.t;
      floorShadow(ctx, 1120, 602, 80);
      FX.draw(ctx, 0);
      show.draw(ctx);
      FX.draw(ctx, 1);
      UI.portrait(ctx, d, 100, 236, 48, t, false);
      if (SL.Skins.has(d.id)) SL.Skins.mark(ctx, 140, 200, 15);
      if (SL.Skins.hard(d.id)) SL.Skins.hardMark(ctx, 140, 236, 13);
      UI.title(ctx, d.name, 168, 240, 56, { align: 'left', color: d.colors.main });
      ctx.font = '700 18px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.fillText(d.title.toUpperCase() + '   ·   ' + String(d.element).toUpperCase(), 172, 270);
      ctx.fillStyle = '#4d4943';
      ctx.font = '500 16px ' + UI.FONT2;
      // a long bio drops a size so its third line stays clear of the cards
      if (ctx.measureText(d.bio || '').width > 860 * 1.9) { ctx.font = '500 14px ' + UI.FONT2; wrap(ctx, d.bio || '', 60, 306, 860, 16); }
      else wrap(ctx, d.bio || '', 60, 312, 860, 19);
      abilityCards(ctx, d, 60, 370);
    }
  }
  /** a fighter's five abilities and ultimate as the fighter page shows them: two columns of cards, the first at (x0, y0) */
  function abilityCards(ctx, d, x0, y0) {
    const rows = d.abilities.map((a, i) => ({ a, n: i + 1 })).concat([{ a: d.ultimate, ult: true }]);
    rows.forEach(function (r, i) {
      const col = i % 2, row = Math.floor(i / 2);
      const x = x0 + col * 470, y = y0 + row * 106;
      UI.slant(ctx, x - 14, y - 22, 456, 100, 12, '#fff', r.ult ? inkCol(d) : INK, r.ult ? 3.5 : 2);
      abilityIcon(ctx, d, r.a, x + 24, y + 20, 42, r.ult);
      ctx.textAlign = 'left';
      ctx.font = 'italic 23px ' + UI.FONT;
      ctx.fillStyle = r.ult ? inkCol(d) : INK;
      ctx.fillText(r.a.name + (r.ult ? '  ' + r.a.kanji : ''), x + 56, y + 6);
      ctx.font = '700 12px ' + UI.FONT2;
      ctx.fillStyle = '#8e897f';
      ctx.fillText(r.ult ? 'ULTIMATE · ONCE PER MATCH' : 'ABILITY ' + r.n + ' · COOLDOWN ' + r.a.cd + 's', x + 56, y + 22);
      ctx.fillStyle = '#4d4943';
      fitWrap(ctx, r.a.desc || '', x + 56, y + 40, 370, UI.FONT2);
    });
  }
  UI.abilityCards = abilityCards;
  Scenes.Fighters = Fighters;

  // =====================================================================
  // PLAY: pick a stickman (and how hard the CPUs are), then fight your way through a bracket
  // =====================================================================
  const PKEY = 'sl_play';
  function playPrefs() { try { return JSON.parse(localStorage.getItem(PKEY)) || {}; } catch (e) { return {}; } }
  function savePlayPrefs(o) { try { localStorage.setItem(PKEY, JSON.stringify(o)); } catch (e) { /* private mode */ } }
  const LEVEL_NAMES = { easy: 'EASY', normal: 'NORMAL', hard: 'HARD' };
  const LEVEL_SUB = { easy: 'slow to react, rarely guards', normal: 'a fair fight', hard: 'reads you and punishes' };

  class PlaySelect {
    /** o.boss: picking who takes on a boss (only fighters you've won a champion skin with)
        o.chaos: a CHAOS RUN (no fighter to pick, just the CPU level); o.last: a LAST STAND (from MISSIONS) */
    constructor(o) {
      this.t = 0;
      this.o = o;
      this.boss = (o && o.boss) || null;
      this.chaos = !this.boss && !!(o && o.chaos);
      this.lastMode = !this.boss && !this.chaos && !!(o && o.last);
      this.mixMode = !this.boss && !this.chaos && !this.lastMode && !!(o && o.mix);
      this.list = this.boss ? SL.Bosses.fighters() : SL.Unlocks.available();
      const P = playPrefs();
      const last = this.list.findIndex((d) => d.id === P.id);
      // index into list; list.length = the RANDOM tile
      this.sel = last >= 0 ? last : 0;
      this.level = SL.Play.LEVELS.indexOf(P.level) >= 0 ? P.level : 'normal';
      this.keys = SL.Play.hasKeyboard();
      this.cols = this.n > 45 ? 10 : 9;
      this.touch = null;
      this.layout();
      // LAST STAND: health carries over from fight to fight
      // forced on in a LAST STAND; a CHAOS RUN can take it on too ([L])
      this.last = this.lastMode || (this.chaos && !!P.chaosLast);
      this.show = null;
      this.pick();
      FX.reset();
      Au().playMusic('menu');
    }
    get n() { return this.chaos ? 0 : this.list.length + 1; }
    /** a CHAOS RUN: a different random fighter every match */
    isChaos() { return this.chaos; }
    rect(i) {
      // the tiles shrink to fit once the roster outgrows five rows
      const cols = this.cols, rows = Math.ceil(this.n / cols), g = 6;
      const w = Math.min(88, Math.floor(880 / cols) - g), h = Math.min(92, Math.floor(412 / rows) - g);
      const c = i % cols, r = Math.floor(i / cols);
      return { x: 40 + c * (w + g), y: 116 + r * (h + g), w, h };
    }
    /** where the buttons go: bigger ones for fingers, since on a phone a tap on a fighter only picks them */
    layout() {
      const tc = !!SL.Input.touchMode;
      if (this.touch === tc) return;
      this.touch = tc;
      this.fightRect = tc ? { x: 975, y: 606, w: 270, h: 80 } : { x: 1000, y: 628, w: 240, h: 58 };
      this.trainRect = tc ? { x: 700, y: 632, w: 250, h: 56 } : { x: 760, y: 634, w: 210, h: 46 };
      this.lastRect = tc && this.chaos ? { x: 700, y: 604, w: 250, h: 60 } : { x: 760, y: 588, w: 210, h: 38 };
    }
    levelRect(k) { return this.touch ? { x: 40 + k * 150, y: 530, w: 140, h: 60 } : { x: 160 + k * 128, y: 536, w: 120, h: 44 }; }
    def() { return !this.chaos && this.sel < this.list.length ? this.list[this.sel] : null; }
    pick() {
      const d = this.def();
      this.show = d ? new Showcase(SL.Skins.forPlay(d), 2.2) : null;
    }
    move(d) {
      const n = this.n, c = this.cols;
      if (!n) return;
      let i = this.sel;
      if (d === 'l') i = (i + n - 1) % n;
      else if (d === 'r') i = (i + 1) % n;
      else if (d === 'u') i = i - c >= 0 ? i - c : i;
      else if (d === 'd') i = i + c < n ? i + c : Math.min(n - 1, i);
      if (i !== this.sel) { this.sel = i; this.pick(); Au().play('ui', 0.5); }
    }
    start() {
      if (!this.keys || !this.list.length) { Au().play('back'); return; }
      let d = this.def();
      if (!d) d = U.pick(this.list);
      if (this.boss) { Au().play('select'); Au().play('clash'); SL.Bosses.fight(this.boss, d); return; }
      if (this.isChaos()) {
        savePlayPrefs(Object.assign(playPrefs(), { level: this.level, chaosLast: this.last }));
        Au().play('select'); Au().play('clash');
        Flow.play(null, this.level, { chaos: true, last: this.last });
        return;
      }
      savePlayPrefs(Object.assign(playPrefs(), { id: this.sel < this.list.length ? d.id : null, level: this.level }));
      Au().play('select');
      Au().play('clash');
      Flow.play(d, this.level, { last: this.last, mix: this.mixMode });
    }
    /** how to get back to this same screen */
    reopen() { const o = this.o; return () => new PlaySelect(o); }
    /** FIGHT THE CHAMPION: the skin you've won, worn by a Hard CPU. Beat them and you can wear it */
    champion() {
      const d = this.def();
      if (!this.keys || !d || !SL.Skins.challenge(d.id)) { Au().play('back'); return; }
      savePlayPrefs(Object.assign(playPrefs(), { id: d.id }));
      Au().play('select'); Au().play('clash');
      Flow.champMatch(d, this.reopen());
    }
    /** training: the fighter you're on against a dummy, no timer, no KO */
    train() {
      if (!this.keys || this.boss || this.chaos) { Au().play('back'); return; }
      const d = this.def() || U.pick(this.list);
      Au().play('select');
      Flow.training(d);
    }
    update(dt) {
      this.t += dt;
      const I = In();
      UI.muteClick();
      this.layout();
      if (this.show) this.show.update(dt, 1080, 470, -1, null);
      FX.update(dt);
      if (backPressed(this.backRect)) { Au().play('back'); go(this.boss ? new BossSelect() : this.chaos ? new Missions('chaos') : this.lastMode ? new Missions('last') : this.mixMode ? new Missions('mix') : new Title()); return; }
      if (I.hit('mLeft')) this.move('l');
      if (I.hit('mRight')) this.move('r');
      if (I.hit('mUp')) this.move('u');
      if (I.hit('mDown')) this.move('d');
      const kKey = I.keyPressed('KeyK');
      if (kKey || (I.mouse.clicked && this.skinRect && UI.inRect(I.mouse.x, I.mouse.y, this.skinRect))) {
        I.mouse.clicked = false;
        const d = this.def();
        if (d && SL.Skins.challenge(d.id) && !kKey) { this.champion(); return; }
        if (d && SL.Skins.crowned(d.id)) { SL.Skins.toggle(d.id); this.pick(); Au().play('select'); } else Au().play('back');
      }
      if (I.keyPressed('KeyF') && !this.chaos) { this.champion(); return; }
      if (I.keyPressed('KeyR') && !this.boss) { this.train(); return; }
      if (I.keyPressed('KeyL') && this.chaos) { this.last = !this.last; Au().play(this.last ? 'clang' : 'ui'); }
      if (I.keyPressed('Tab') && !this.boss) { const L = SL.Play.LEVELS; this.level = L[(L.indexOf(this.level) + 1) % L.length]; Au().play('ui'); }
      if (I.mouse.moved) {
        for (let i = 0; i < this.n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.rect(i)) && i !== this.sel) { this.sel = i; this.pick(); Au().play('ui', 0.5); }
      }
      if (I.mouse.clicked) {
        for (let i = 0; i < this.n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.rect(i))) { I.mouse.clicked = false; if (i !== this.sel) { this.sel = i; this.pick(); Au().play('ui'); } else if (!this.touch) this.start(); return; }
        if (!this.boss) SL.Play.LEVELS.forEach((lv, k) => { if (UI.inRect(I.mouse.x, I.mouse.y, this.levelRect(k))) { I.mouse.clicked = false; this.level = lv; Au().play('ui'); } });
        if (UI.inRect(I.mouse.x, I.mouse.y, this.fightRect)) { I.mouse.clicked = false; this.start(); return; }
        if (!this.boss && !this.chaos && UI.inRect(I.mouse.x, I.mouse.y, this.trainRect)) { I.mouse.clicked = false; this.train(); return; }
        if (this.chaos && UI.inRect(I.mouse.x, I.mouse.y, this.lastRect)) { I.mouse.clicked = false; this.last = !this.last; Au().play(this.last ? 'clang' : 'ui'); }
      }
      if (this.t > 0.2 && I.hit('confirm')) this.start();
    }
    draw(ctx) {
      const t = this.t, d = this.def();
      Scenes.bg(ctx, t, d ? { c0: d.colors.main, c1: d.colors.main } : {});
      if (this.boss) header(ctx, 'PICK YOUR CHALLENGER', 'only fighters you\'ve won a tournament with can face ' + this.boss.name);
      else if (this.chaos) header(ctx, 'CHAOS RUN', 'no fighter to pick: the dice pick for you, every match · just choose how good the CPUs are');
      else if (this.lastMode) header(ctx, 'LAST STAND', 'no healing between fights · win it all on whatever you have left');
      else if (this.mixMode) header(ctx, 'THE MIXUP', 'nobody stays who they are · at half health every foe becomes someone else');
      else header(ctx, 'PICK YOUR FIGHTER', 'win a tournament on Normal or Hard: unlocks, their ending, and a shot at their champion skin');
      if (this.chaos) this.drawChaosPanel(ctx, t);
      // the grid
      for (let i = 0; i < this.n; i++) {
        const r = this.rect(i), on = i === this.sel, f = this.list[i];
        const lift = on ? -4 : 0, k = r.h / 92, ny = r.y + lift + r.h - 8;
        UI.slant(ctx, r.x, r.y + lift, r.w, r.h, 8, on ? INK : '#fff', on ? INK : '#a9a39a', on ? 3 : 2);
        ctx.textAlign = 'center';
        if (f) {
          ctx.fillStyle = f.colors.main;
          ctx.fillRect(r.x + 10, r.y + lift + 6, r.w - 20, 4);
          UI.portrait(ctx, SL.Skins.forPlay(f), r.x + r.w / 2, r.y + lift + 40 * k, 25 * k, t, false);
          if (SL.Skins.has(f.id)) SL.Skins.mark(ctx, r.x + r.w - 14, r.y + lift + 18, 10 * k);
          if (SL.Skins.hard(f.id)) SL.Skins.hardMark(ctx, r.x + 14, r.y + lift + 18, 9 * k);
          ctx.font = 'italic ' + Math.round((f.name.length > 7 ? 14 : 17) * Math.min(1, k + 0.08)) + 'px ' + UI.FONT;
          ctx.textAlign = 'center';
          ctx.fillStyle = on ? '#fff' : INK;
          ctx.fillText(f.name, r.x + r.w / 2, ny);
        } else {
          UI.title(ctx, '?', r.x + r.w / 2, r.y + lift + 58 * k, 48 * k, { color: on ? '#fff' : INK, outer: false });
          ctx.font = 'italic ' + Math.round(15 * Math.min(1, k + 0.08)) + 'px ' + UI.FONT;
          ctx.textAlign = 'center';
          ctx.fillStyle = on ? '#fff' : INK;
          ctx.fillText('RANDOM', r.x + r.w / 2, ny);
        }
      }
      // the one you're on
      const px = 1080;
      if (d) {
        ctx.font = '900 220px ' + UI.JP;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(28,27,31,0.07)';
        ctx.fillText(d.kanji, px, 380);
        floorShadow(ctx, px, 472, 70);
        this.show.draw(ctx);
        UI.title(ctx, d.name, px, 162, 56, { color: inkCol(d) });
        ctx.font = '700 16px ' + UI.FONT2;
        ctx.textAlign = 'center';
        const line = String(d.title).toUpperCase() + '  ·  ' + String(d.element).toUpperCase();
        // edged in paper, so it reads over a tall hat (or a pair of film reels)
        ctx.strokeStyle = '#f6f2e9'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeText(line, px, 188);
        ctx.fillStyle = INK;
        ctx.fillText(line, px, 188);
        // the champion skin: win a play-mode tournament as them (Normal or Hard), then beat the champion wearing it
        const tc = this.touch, sr = this.skinRect = tc ? { x: px - 145, y: 494, w: 290, h: 52 } : { x: px - 120, y: 500, w: 240, h: 34 }, mid = sr.y + sr.h / 2, has = SL.Skins.has(d.id), on = SL.Skins.on(d.id), dare = SL.Skins.challenge(d.id);
        if (dare) {
          // the champion, waiting: a red button with their face on the end of it
          const p = 2 + 1.5 * Math.sin(t * 5);
          UI.slant(ctx, sr.x - p, sr.y - p, sr.w + p * 2, sr.h + p * 2, 8, '#d9362b', INK, 3);
          ctx.font = 'italic 21px ' + UI.FONT; ctx.fillStyle = '#fff';
          ctx.fillText(tc ? 'FIGHT CHAMPION' : '[F] FIGHT CHAMPION', px + 10, mid + 8);
          UI.portrait(ctx, SL.Skins.skinned(d), sr.x - 8, sr.y + sr.h / 2, 27, t, false);
        } else UI.slant(ctx, sr.x, sr.y, sr.w, sr.h, 8, on ? SL.Skins.GOLD : '#fff', has ? INK : '#b9b4ab', 2);
        ctx.font = '700 15px ' + UI.FONT2; ctx.fillStyle = has ? INK : '#9a958c';
        if (dare) { ctx.font = '700 13px ' + UI.FONT2; ctx.fillText('always HARD · beat them to wear ' + SL.Skins.nameOf(d, 'champ'), px, sr.y + sr.h + 19); }
        else ctx.fillText(has ? (tc ? '⇄ ' : '[K] ') + 'SKIN: ' + (on ? SL.Skins.nameOf(d) : 'CLASSIC') : 'WIN ON NORMAL+ FOR A SKIN', px, mid + 6);
        // a second skin waiting for a Hard win
        const hs = SL.Skins.hardSkin(d.id);
        if (hs && !SL.Skins.hard(d.id)) { ctx.font = '700 12px ' + UI.FONT2; ctx.fillStyle = '#9a958c'; ctx.fillText('WIN ON HARD FOR ' + hs.name, px, sr.y + sr.h + (dare ? 36 : 16)); }
        if (has) SL.Skins.mark(ctx, px + 150, 216, 16);
        if (SL.Skins.hard(d.id)) SL.Skins.hardMark(ctx, px + 186, 216, 15);
      } else if (this.isChaos()) {
        this.skinRect = null;
        ctx.font = '900 220px ' + UI.JP;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(28,27,31,0.07)';
        ctx.fillText('乱', px, 380);
        const j = Math.sin(t * 17) > 0.7 ? U.rand(-4, 4) : 0;
        UI.title(ctx, 'CHAOS RUN', px + j, 290, 64, { color: '#e8384f' });
        ctx.font = '700 16px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = INK;
        ctx.fillText('a different random fighter every match', px, 330);
        ctx.fillText('you find out who you are at the VS screen', px, 354);
        ctx.font = '600 14px ' + UI.FONT2;
        ctx.fillStyle = '#77726a';
        ctx.fillText('no endings or skins: you are nobody in particular', px, 392);
        const E = SL.Roster.find((x) => x.id === 'entropy');
        if (E && SL.Unlocks.isLocked(E)) { ctx.fillStyle = '#d9362b'; ctx.fillText('something is listening to the noise on HARD...', px, 416); }
      } else {
        this.skinRect = null;
        UI.title(ctx, '? ? ?', px, 330, 90);
        ctx.font = '700 16px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = INK;
        ctx.fillText('a random fighter', px, 372);
      }
      FX.draw(ctx, 0);
      FX.draw(ctx, 1);
      if (this.boss) this.drawBossBits(ctx, t);
      else this.drawPlayBits(ctx, t);
      // the keys, in short (the full card is on the pause screen)
      const L = SL.Play.LABEL;
      const lines = this.touch ? (this.chaos ? [] : ['TAP A FIGHTER TO CHOOSE THEM.', 'NOTHING STARTS UNTIL YOU TAP A BUTTON.']) : [
        'A D / ← →  move   ·   W / ↑ / SPACE  jump   ·   S / ↓  guard   ·   ' + L.attack + ' / Z  attack   ·   ' + L.dash + ' / X / SHIFT  dash',
        L.ab.join(' ') + '  or  1–5  abilities   ·   ' + L.ult + ' / C  ultimate   ·   ESC  pause (with the full list of keys)',
      ];
      ctx.font = '700 15px ' + UI.FONT2;
      ctx.fillStyle = INK;
      ctx.textAlign = 'left';
      lines.forEach((ln, i) => ctx.fillText(ln, 40, 620 + i * 24));
      // go
      const fr = this.fightRect, pulse = 1 + 0.04 * Math.sin(t * 6);
      ctx.save();
      ctx.translate(fr.x + fr.w / 2, fr.y + fr.h / 2);
      ctx.scale(pulse, pulse);
      UI.slant(ctx, -fr.w / 2 + 5, -fr.h / 2 + 5, fr.w, fr.h, 14, d ? d.colors.main : '#d9362b');
      UI.slant(ctx, -fr.w / 2, -fr.h / 2, fr.w, fr.h, 14, this.keys ? INK : '#b9b4ab', INK, 3);
      UI.title(ctx, this.keys ? 'FIGHT!' : 'NO KEYBOARD', 0, 12, this.keys ? 40 : 28, { color: '#fff', outer: false });
      ctx.restore();
      if (!this.keys) {
        ctx.font = '700 14px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#d9362b';
        ctx.fillText('play mode is for computers: it needs a keyboard', fr.x + fr.w / 2, fr.y - 12);
      }
      this.backRect = backHint(ctx);
      UI.drawMute(ctx);
    }
    /** a CHAOS RUN has no grid: the dice, rolling through the whole roster */
    drawChaosPanel(ctx, t) {
      const x = 40, y = 120, w = 880, h = 392, R = this.list;
      UI.slant(ctx, x, y, w, h, 14, '#fff', INK, 2.5);
      ctx.save();
      ctx.beginPath(); ctx.rect(x + 8, y + 8, w - 16, h - 16); ctx.clip();
      const k = Math.floor(t * 8);
      // three reels of fighters, each spinning at its own pace
      for (let row = 0; row < 3; row++) {
        const sp = [70, -95, 120][row], off = ((t * sp) % 110 + 110) % 110;
        for (let c = -1; c < 9; c++) {
          const d = R.length ? R[((c + row * 5 + Math.floor(t * sp / 110) * (sp > 0 ? -1 : 1)) % R.length + R.length * 9) % R.length] : null;
          if (!d) continue;
          ctx.globalAlpha = 0.28;
          UI.portrait(ctx, SL.Skins.forPlay(d), x + 60 + c * 110 + off, y + 72 + row * 124, 34, t, false);
        }
      }
      ctx.globalAlpha = 1;
      const j = Math.sin(t * 23) > 0.6 ? 6 : 0, cx = x + w / 2, cy = y + h / 2 + 80;
      ctx.font = '900 300px ' + UI.JP; ctx.textAlign = 'center';
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = '#e8384f'; ctx.fillText('乱', cx - 7 - j, cy);
      ctx.fillStyle = '#2bc7d9'; ctx.fillText('乱', cx + 7 + j, cy + 3);
      ctx.globalAlpha = 1;
      ctx.fillStyle = INK; ctx.fillText('乱', cx, cy + 1);
      // who you'd be, if it rolled right now
      if (R.length) {
        const d = R[k % R.length];
        ctx.font = 'italic 26px ' + UI.FONT; ctx.fillStyle = '#fff';
        ctx.lineWidth = 6; ctx.strokeStyle = INK;
        ctx.strokeText('YOU ARE... ' + d.name + '?', cx, y + h - 24); ctx.fillText('YOU ARE... ' + d.name + '?', cx, y + h - 24);
      }
      ctx.restore();
    }
    /** boss mode: who you're about to face, where the CPU levels usually go */
    drawBossBits(ctx, t) {
      const b = this.boss;
      ctx.save();
      UI.slant(ctx, 40, 528, 680, 62, 10, '#fff', INK, 2);
      b.preview(ctx, 100, 552, 0.17, t, false);
      ctx.font = 'italic 28px ' + UI.FONT;
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.fillText('VS ' + b.name, 170, 558);
      ctx.font = '600 14px ' + UI.FONT2;
      ctx.fillStyle = '#77726a';
      ctx.fillText('one life · no clock · your ultimate wakes once either of you is at half health', 170, 580);
      ctx.restore();
    }
    drawPlayBits(ctx, t) {
      // how hard the CPUs fight
      ctx.font = '700 15px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#77726a';
      if (!this.touch) { ctx.fillText('CPU', 40, 552); ctx.fillText('[TAB]', 40, 572); }
      SL.Play.LEVELS.forEach((lv, k) => {
        const r = this.levelRect(k), on = lv === this.level;
        UI.slant(ctx, r.x, r.y, r.w, r.h, 9, on ? INK : '#fff', INK, on ? 3 : 2);
        ctx.font = 'italic 24px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.fillStyle = on ? '#fff' : INK;
        ctx.fillText(LEVEL_NAMES[lv], r.x + r.w / 2, r.y + r.h / 2 + 9);
      });
      ctx.font = '600 14px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#77726a';
      ctx.fillText(LEVEL_SUB[this.level], this.touch ? 504 : 556, this.touch ? 565 : 563);
      // LAST STAND: always on in its own mission, a switch in a CHAOS RUN, not here otherwise
      const lr = this.lastRect, on = this.last;
      if (this.chaos || this.lastMode) {
        UI.slant(ctx, lr.x, lr.y, lr.w, lr.h, 10, on ? '#c4161e' : '#fff', INK, on ? 3 : 2);
        ctx.font = 'italic 20px ' + UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = on ? '#fff' : INK;
        ctx.fillText(this.chaos ? (this.touch ? '' : '[L] ') + 'LAST STAND: ' + (on ? 'ON' : 'OFF') : 'LAST STAND', lr.x + lr.w / 2, lr.y + lr.h / 2 + 7);
      }
      if (on) {
        ctx.font = '600 12px ' + UI.FONT2; ctx.fillStyle = '#c4161e';
        const BR = SL.Roster.find((x) => x.id === 'bringer');
        ctx.fillText(BR && SL.Unlocks.isLocked(BR) ? 'no healing between fights · something blue waits at the end' : 'your health carries over · a little comes back after each win', lr.x + lr.w / 2, lr.y - 6);
      }
      // THE MIXUP: a black banner with the sign on it
      if (this.mixMode) {
        UI.slant(ctx, lr.x, lr.y, lr.w, lr.h, 10, '#1c1b1f', INK, 3);
        ctx.font = 'italic 20px ' + UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
        ctx.fillText('THE MIXUP', lr.x + lr.w / 2 + 14, lr.y + 26);
        if (SL.Mixup) SL.Mixup.inf(ctx, lr.x + 40, lr.y + lr.h / 2, 13, 3, 0, '#ffffff', false);
        ctx.font = '600 12px ' + UI.FONT2; ctx.fillStyle = '#4a4a55';
        ctx.fillText(SL.Mixup && SL.Mixup.beaten() ? 'foes change at half health · MIXUP waits at the end' : 'foes change at half health · something waits at the end', lr.x + lr.w / 2, lr.y - 6);
      }
      // training
      if (this.chaos) return;
      const tr = this.trainRect;
      UI.slant(ctx, tr.x, tr.y, tr.w, tr.h, 12, '#fff', this.keys ? INK : '#b9b4ab', 2.5);
      UI.title(ctx, this.touch ? 'TRAINING' : '[R] TRAINING', tr.x + tr.w / 2, tr.y + tr.h / 2 + 9, this.touch ? 28 : 24, { outer: false });
    }
  }
  Scenes.PlaySelect = PlaySelect;

  /** the title menu's line under BOSSES */
  function bossSub() {
    const B = SL.Bosses;
    if (!B) return '';
    const n = B.skins(), open = B.list.filter((b) => B.open(b)), beat = B.list.filter((b) => B.beaten(b.id)).length;
    if (!open.length) return 'Win tournaments with ' + B.STEP + ' fighters to wake the first one (' + n + ' / ' + B.STEP + ')';
    return open.length + ' awake · ' + beat + ' beaten · a new one every ' + B.STEP + ' fighters you win with';
  }

  /** BOSSES: one for every 5 champion skins. Pick one, then pick who you take in */
  class BossSelect {
    constructor(beat) {
      this.t = 0;
      this.beat = beat || null;
      const B = SL.Bosses;
      // the real ones, then locked slots for the ones still to come
      this.cards = B.list.map((b) => ({ b, need: b.need })).concat((B.FUTURE || []).map((need) => ({ b: null, need })));
      this.cards.sort((x, y) => x.need - y.need);
      const first = this.cards.findIndex((c) => c.b && B.open(c.b) && !B.beaten(c.b.id));
      this.sel = beat ? Math.max(0, this.cards.findIndex((c) => c.b && c.b.id === beat)) : Math.max(0, first);
      this.keys = SL.Play.hasKeyboard();
      FX.reset();
      Au().playMusic('menu');
      if (beat) { Au().play('cheer'); Au().play('applause', 0.8); }
    }
    rect(i) { const w = 360, g = 30, n = this.cards.length, x0 = 640 - (n * w + (n - 1) * g) / 2; return { x: x0 + i * (w + g), y: 128, w, h: 380 }; }
    state(c) {
      const B = SL.Bosses;
      if (!c.b) return B.skins() >= c.need ? 'soon' : 'locked';
      if (!B.open(c.b)) return 'locked';
      if (!B.fighters().length) return 'nofighters';
      return B.beaten(c.b.id) ? 'beaten' : 'open';
    }
    go() {
      const c = this.cards[this.sel], st = this.state(c);
      if (!this.keys || (st !== 'open' && st !== 'beaten')) { Au().play('back'); return; }
      Au().play('select');
      go(new PlaySelect({ boss: c.b }));
    }
    update(dt) {
      this.t += dt;
      const I = In();
      UI.muteClick();
      FX.update(dt);
      if (backPressed(this.backRect)) { Au().play('back'); go(new Missions('bosses')); return; }
      const n = this.cards.length;
      if (I.hit('mLeft')) { this.sel = (this.sel + n - 1) % n; Au().play('ui', 0.5); }
      if (I.hit('mRight')) { this.sel = (this.sel + 1) % n; Au().play('ui', 0.5); }
      if (I.mouse.moved) for (let i = 0; i < n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.rect(i)) && i !== this.sel) { this.sel = i; Au().play('ui', 0.5); }
      if (I.mouse.clicked) for (let i = 0; i < n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.rect(i))) { I.mouse.clicked = false; if (i === this.sel) this.go(); else { this.sel = i; Au().play('ui'); } return; }
      if (this.t > 0.2 && I.hit('confirm')) this.go();
    }
    draw(ctx) {
      const t = this.t, B = SL.Bosses, n = B.skins();
      Scenes.bg(ctx, t, { c0: '#7a5cff', c1: '#7a5cff' });
      header(ctx, 'BOSSES', 'a new one wakes for every ' + B.STEP + ' fighters you win a tournament with · you have ' + n);
      this.cards.forEach((c, i) => {
        const r = this.rect(i), on = i === this.sel, st = this.state(c), lift = on ? -6 : 0, y = r.y + lift;
        const lit = st === 'open' || st === 'beaten' || st === 'nofighters';
        UI.slant(ctx, r.x + 6, y + 6, r.w, r.h, 14, on ? (c.b ? '#7a5cff' : '#9a958c') : 'rgba(28,27,31,0.15)');
        UI.slant(ctx, r.x, y, r.w, r.h, 14, lit ? '#fff' : '#e9e5de', INK, on ? 4 : 2.5);
        // the boss itself (a silhouette until it's awake)
        ctx.save();
        ctx.beginPath(); ctx.rect(r.x + 14, y + 12, r.w - 28, 230); ctx.clip();
        if (c.b) c.b.preview(ctx, r.x + r.w / 2, y + 96, 0.52, t + i, !lit);
        else {
          ctx.font = '900 150px ' + UI.JP; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(28,27,31,0.12)';
          ctx.fillText('?', r.x + r.w / 2, y + 190);
        }
        ctx.restore();
        UI.title(ctx, c.b && lit ? c.b.name : '? ? ?', r.x + r.w / 2, y + 286, 38, { color: lit ? INK : '#8d887f', outer: false });
        ctx.font = '700 15px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#77726a';
        ctx.fillText(c.b && lit ? c.b.title.toUpperCase() : 'STILL ASLEEP', r.x + r.w / 2, y + 310);
        // the need, and where you are
        const tag = st === 'beaten' ? 'DEFEATED' : st === 'open' ? 'AWAKE · ENTER TO FIGHT' : st === 'nofighters' ? 'NO WINNER UNLOCKED' : st === 'soon' ? 'COMING SOON' : c.need + ' WINNERS · ' + Math.max(0, c.need - n) + ' TO GO';
        UI.slant(ctx, r.x + 40, y + 326, r.w - 80, 36, 8, st === 'beaten' ? SL.Skins.GOLD : st === 'open' ? INK : '#fff', INK, 2);
        ctx.font = '700 15px ' + UI.FONT2;
        ctx.fillStyle = st === 'open' ? '#fff' : INK;
        ctx.fillText(tag, r.x + r.w / 2, y + 350);
        // what beating it gets you
        if (c.b && c.b.reward) {
          const got = SL.Unlocks.has(c.b.reward), rd = SL.Roster.find((d) => d.id === c.b.reward);
          ctx.save(); ctx.translate(r.x + 22, y + 22); ctx.rotate(-0.06);
          UI.slant(ctx, 0, 0, got ? 168 : 150, 30, 7, SL.Skins.GOLD, INK, 2);
          ctx.font = '800 14px ' + UI.FONT2; ctx.textAlign = 'left'; ctx.fillStyle = INK;
          ctx.fillText(got && rd ? '★ ' + rd.name + ' JOINED YOU' : '★ REWARD: A FIGHTER', 12, 20);
          ctx.restore();
        }
        if (c.b && c.b.final && lit) {
          ctx.save(); ctx.translate(r.x + r.w / 2 - 66, y + 214); ctx.rotate(-0.03);
          UI.slant(ctx, 0, 0, 132, 30, 7, '#e23b3b', INK, 2);
          ctx.font = '800 14px ' + UI.FONT2; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
          ctx.fillText('★ FINAL BOSS', 12, 20);
          ctx.restore();
        }
        if (st === 'locked') {
          // a padlock
          ctx.save(); ctx.translate(r.x + r.w / 2, y + 150);
          ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(0, -18, 24, Math.PI, 0); ctx.stroke();
          ctx.lineWidth = 4; ctx.fillRect(-36, -18, 72, 56); ctx.strokeRect(-36, -18, 72, 56);
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 6, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-3, 6, 6, 16);
          ctx.restore();
        }
        if (st === 'beaten') {
          // a stamp, and who has beaten it
          ctx.save(); ctx.translate(r.x + r.w - 70, y + 60); ctx.rotate(-0.2);
          ctx.strokeStyle = '#d9362b'; ctx.lineWidth = 4; ctx.globalAlpha = 0.85;
          ctx.strokeRect(-62, -20, 124, 40);
          ctx.font = 'italic 26px ' + UI.FONT; ctx.fillStyle = '#d9362b'; ctx.textAlign = 'center';
          ctx.fillText('BEATEN', 0, 9);
          ctx.restore();
          const by = B.beatenBy(c.b.id).map((id) => SL.Roster.find((d) => d.id === id)).filter(Boolean);
          by.slice(0, 8).forEach((d, k) => UI.portrait(ctx, SL.Skins.forPlay(d), r.x + r.w / 2 + (k - (Math.min(8, by.length) - 1) / 2) * 34, y + r.h + 30, 15, t, false));
        }
      });
      // what the one you're on does
      const c = this.cards[this.sel];
      ctx.font = '600 16px ' + UI.FONT2;
      ctx.textAlign = 'center';
      ctx.fillStyle = INK;
      const blurb = c.b && this.state(c) !== 'locked' ? c.b.blurb : c.b ? 'Win play-mode tournaments with ' + c.need + ' different fighters, on Normal or Hard, to wake it.' : 'Another boss wakes at ' + c.need + ' winners. It isn\'t here yet.';
      wrapText(ctx, blurb, 640, 586, 1000, 22);
      if (c.b && c.b.reward) {
        const rd = SL.Roster.find((d) => d.id === c.b.reward), got = SL.Unlocks.has(c.b.reward);
        if (rd) {
          ctx.font = '800 16px ' + UI.FONT2; ctx.fillStyle = '#7a5cff';
          const line = got ? 'REWARD CLAIMED: ' + rd.name + ', ' + rd.title + ', is in the roster.' : 'REWARD: beat it to unlock a new fighter, ' + rd.name + ', ' + rd.title + '.';
          const w = ctx.measureText(line).width;
          ctx.fillText(line, 640 + 20, 660);
          UI.portrait(ctx, rd, 640 - w / 2 - 6, 654, 15, t, false);
        }
      }
      if (this.beat) {
        const k = Math.min(1, t / 0.5);
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, 3.5 - t));
        ctx.translate(980, 72); ctx.rotate(-0.04); ctx.scale(U.ease.outBack(k), U.ease.outBack(k));
        UI.title(ctx, 'BOSS DEFEATED!', 0, 0, 48, { color: '#7a5cff' });
        ctx.restore();
      }
      FX.draw(ctx, 0);
      FX.draw(ctx, 1);
      this.backRect = backHint(ctx);
      UI.drawMute(ctx);
    }
  }
  function wrapText(ctx, str, x, y, w, lh) {
    const words = String(str).split(' ');
    let line = '', yy = y;
    for (const wd of words) {
      const tst = line ? line + ' ' + wd : wd;
      if (ctx.measureText(tst).width > w && line) { ctx.fillText(line, x, yy); line = wd; yy += lh; } else line = tst;
    }
    if (line) ctx.fillText(line, x, yy);
  }
  Scenes.BossSelect = BossSelect;

  /** MISSIONS: the special ways to play: the bosses, a CHAOS RUN and a LAST STAND */
  class Missions {
    constructor(sel) {
      this.t = 0;
      this.keys = SL.Play.hasKeyboard();
      this.cards = [
        { id: 'bosses', name: 'BOSSES', kanji: '鬼', col: '#7a5cff', title: 'ONE LIFE · NO CLOCK', blurb: 'One wakes for every ' + ((SL.Bosses && SL.Bosses.STEP) || 5) + ' fighters you\'ve won a tournament with. Take one of them in and put it back to sleep.' },
        { id: 'chaos', name: 'CHAOS RUN', kanji: '乱', col: '#e8384f', title: 'WHO ARE YOU THIS TIME?', blurb: 'A whole tournament, and you\'re a different random fighter in every match. You find out who you are at the VS screen. No endings, no skins.' },
        { id: 'last', name: 'LAST STAND', kanji: '背', col: '#2f7bff', title: 'NO HEALING', blurb: 'Pick a fighter and win the whole bracket on whatever health you have left. A little comes back after each win, and the bracket shows what you\'re carrying.' },
        { id: 'mix', name: 'THE MIXUP', kanji: '混', col: '#3a3a44', title: 'NOBODY STAYS WHO THEY ARE', blurb: 'Pick a fighter and win the bracket, but nobody stays who they are: at half health every foe breaks into static and comes back as someone else. And at the very end, someone is waiting who could be anyone.' },
      ];
      this.sel = Math.max(0, this.cards.findIndex((c) => c.id === sel));
      this.roll = SL.Unlocks.available();
      FX.reset();
      Au().playMusic('menu');
    }
    rect(i) { const w = 286, g = 18, n = this.cards.length, x0 = 640 - (n * w + (n - 1) * g) / 2; return { x: x0 + i * (w + g), y: 128, w, h: 380 }; }
    /** the line under each card: how far along you are, or a hint of what's waiting */
    tag(c) {
      const find = (id) => SL.Roster.find((x) => x.id === id);
      if (c.id === 'bosses') return { text: bossSub(), hot: false };
      if (c.id === 'mix') {
        const MP = SL.Mixup && SL.Mixup.play;
        if (MP && !SL.Unlocks.isLocked(MP)) return { text: 'MIXUP came with you', hot: false };
        return SL.Mixup && SL.Mixup.beaten() ? { text: 'MIXUP: BEATEN. for now', hot: false } : { text: 'beat what waits at the end: it joins you', hot: true };
      }
      if (c.id === 'chaos') { const E = find('entropy'); return E && SL.Unlocks.isLocked(E) ? { text: 'something is listening to the noise on HARD...', hot: true } : { text: 'ENTROPY heard you', hot: false }; }
      const BR = find('bringer');
      return BR && SL.Unlocks.isLocked(BR) ? { text: 'something blue waits at the end', hot: true } : { text: 'BRINGER answered the call', hot: false };
    }
    go() {
      const c = this.cards[this.sel];
      if (!this.keys) { Au().play('back'); return; }
      Au().play('select');
      if (c.id === 'bosses') go(new BossSelect());
      else if (c.id === 'chaos') go(new PlaySelect({ chaos: true }));
      else if (c.id === 'mix') go(new PlaySelect({ mix: true }));
      else go(new PlaySelect({ last: true }));
    }
    update(dt) {
      this.t += dt;
      const I = In();
      UI.muteClick();
      FX.update(dt);
      if (backPressed(this.backRect)) { Au().play('back'); go(new Title()); return; }
      const n = this.cards.length;
      if (I.hit('mLeft')) { this.sel = (this.sel + n - 1) % n; Au().play('ui', 0.5); }
      if (I.hit('mRight')) { this.sel = (this.sel + 1) % n; Au().play('ui', 0.5); }
      if (I.mouse.moved) for (let i = 0; i < n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.rect(i)) && i !== this.sel) { this.sel = i; Au().play('ui', 0.5); }
      if (I.mouse.clicked) for (let i = 0; i < n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.rect(i))) { I.mouse.clicked = false; if (i === this.sel) this.go(); else { this.sel = i; Au().play('ui'); } return; }
      if (this.t > 0.2 && I.hit('confirm')) this.go();
    }
    /** each card's picture */
    art(ctx, c, cx, cy, t, on) {
      if (c.id === 'bosses') {
        const B = SL.Bosses, b = B && (B.list.filter((x) => B.open(x)).pop() || B.list[0]);
        if (b) b.preview(ctx, cx, cy - 24, 0.4, t, !B.open(b));
      } else if (c.id === 'chaos') {
        // a slot machine of fighters behind a glyph that won't hold still
        const R = this.roll, k = Math.floor(t * (on ? 9 : 3));
        const jj = Math.sin(t * 23) > 0.6 ? 5 : 0;
        ctx.font = '900 170px ' + UI.JP; ctx.textAlign = 'center';
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = '#e8384f'; ctx.fillText('乱', cx - 6 - jj, cy + 66);
        ctx.fillStyle = '#2bc7d9'; ctx.fillText('乱', cx + 6 + jj, cy + 68);
        ctx.globalAlpha = 1;
        if (R.length) for (const j of [-1, 1, 0]) {
          const d = R[(k + j * 7 + R.length * 3) % R.length];
          ctx.globalAlpha = j ? 0.4 : 1;
          UI.portrait(ctx, SL.Skins.forPlay(d), cx + j * 80, cy + 10 + Math.abs(j) * 14, j ? 28 : 44, t, false);
        }
        ctx.globalAlpha = 1;
      } else if (c.id === 'mix') {
        // him, mostly: now and then someone else, and the static round the edges
        const MX = SL.Mixup && SL.Mixup.def, R = this.roll, k = Math.floor(t * 9);
        const other = R.length && (k * 7919) % 5 === 0 ? R[(k * 31) % R.length] : null;
        if (SL.Mixup) SL.Mixup.inf(ctx, cx, cy + 4, 110, 10, 0, 'rgba(28,27,31,0.08)', false);
        if (MX) UI.portrait(ctx, other || MX, cx, cy + 6, 62, t, false);
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy + 6, 64, 0, Math.PI * 2); ctx.clip();
        if (SL.Mixup) SL.Mixup.drawNoise(ctx, cx - 64, cy - 58, 128, 128, other ? 0.55 : on ? 0.12 : 0.06);
        ctx.restore();
        if (SL.Mixup) SL.Mixup.inf(ctx, cx, cy - 86, 18, 4, 0, '#ffffff', true, 0.9);
      } else {
        // a heart monitor running out
        const w = 210, x0 = cx - w / 2, y0 = cy + 30, life = 1 - ((t * 0.18) % 1) * 0.85;
        ctx.save();
        ctx.font = '900 150px ' + UI.JP; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(28,27,31,0.08)';
        ctx.fillText('背', cx, cy + 70);
        ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.fillStyle = '#fff';
        ctx.fillRect(x0, y0, w, 22); ctx.strokeRect(x0, y0, w, 22);
        ctx.fillStyle = life > 0.35 ? '#2f7bff' : '#c4161e';
        ctx.fillRect(x0 + 4, y0 + 4, (w - 8) * life, 14);
        ctx.beginPath();
        const ph = (t * 1.2) % 1;
        for (let s = 0; s <= 60; s++) {
          const u = s / 60, px = x0 + u * w, du = u - ph;
          const beat = Math.abs(du) < 0.05 ? Math.sin(du / 0.05 * Math.PI * 2) * 40 * life : 0;
          s ? ctx.lineTo(px, y0 - 40 - beat) : ctx.moveTo(px, y0 - 40 - beat);
        }
        ctx.strokeStyle = '#2f7bff'; ctx.lineWidth = 3; ctx.stroke();
        ctx.font = '800 14px ' + UI.FONT2; ctx.fillStyle = INK;
        ctx.fillText(Math.round(life * 100) + '% CARRIED', cx, y0 + 46);
        ctx.restore();
      }
    }
    draw(ctx) {
      const t = this.t, cur = this.cards[this.sel];
      Scenes.bg(ctx, t, { c0: cur.col, c1: cur.col });
      header(ctx, 'MISSIONS', 'the bosses, a CHAOS RUN, a LAST STAND, THE MIXUP · each one hides something');
      this.cards.forEach((c, i) => {
        const r = this.rect(i), on = i === this.sel, lift = on ? -6 : 0, y = r.y + lift;
        UI.slant(ctx, r.x + 6, y + 6, r.w, r.h, 14, on ? c.col : 'rgba(28,27,31,0.15)');
        UI.slant(ctx, r.x, y, r.w, r.h, 14, '#fff', INK, on ? 4 : 2.5);
        ctx.fillStyle = c.col; ctx.fillRect(r.x + 24, y + 12, r.w - 48, 5);
        ctx.save();
        ctx.beginPath(); ctx.rect(r.x + 14, y + 20, r.w - 28, 222); ctx.clip();
        this.art(ctx, c, r.x + r.w / 2, y + 120, t + i, on);
        ctx.restore();
        UI.title(ctx, c.name, r.x + r.w / 2, y + 286, 36, { color: on ? c.col : INK });
        ctx.font = '700 15px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = '#77726a';
        ctx.fillText(c.title, r.x + r.w / 2, y + 310);
        const g = this.tag(c);
        UI.slant(ctx, r.x + 24, y + 326, r.w - 48, 36, 8, on ? INK : '#fff', INK, 2);
        let fs = 14;
        ctx.font = '700 ' + fs + 'px ' + UI.FONT2;
        while (fs > 9 && ctx.measureText(g.text).width > r.w - 64) { fs--; ctx.font = '700 ' + fs + 'px ' + UI.FONT2; }
        ctx.fillStyle = on ? (g.hot ? '#ff6b6b' : '#fff') : g.hot ? '#c4161e' : INK;
        ctx.fillText(g.text, r.x + r.w / 2, y + 349);
      });
      ctx.font = '600 16px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = INK;
      wrapText(ctx, cur.blurb, 640, 586, 1000, 22);
      ctx.font = '700 14px ' + UI.FONT2; ctx.fillStyle = '#77726a';
      ctx.fillText(SL.Input.touchMode ? 'TAP A CARD TO OPEN IT' : '← →  PICK   ·   ENTER  START', 640, 660);
      FX.draw(ctx, 0);
      FX.draw(ctx, 1);
      this.backRect = backHint(ctx);
      UI.drawMute(ctx);
    }
  }
  Scenes.Missions = Missions;

  /** a play-mode tournament is over: who won it (no ending, nothing unlocked) */
  class PlayResult {
    constructor(T, then) {
      this.T = T; this.t = 0; this.then = then;
      this.you = T.play.you;
      this.won = T.champion === this.you;
      this.sc = new Showcase(T.champion, 3.2);
      FX.reset();
      Au().playMusic(this.won ? 'victory' : 'menu');
      if (this.won) { Au().play('cheer'); SL.Cine && SL.Cine.confetti && SL.Cine.confetti(100, 1180, -20, 80); }
    }
    update(dt) {
      this.t += dt;
      UI.muteClick();
      const d = this.T.champion;
      this.sc.update(dt, 900, 620, -1, (d.K && d.K.victory) || SL.POSES.castUp);
      FX.update(dt);
      const I = In();
      if (this.t > 1 && !this.gone && (I.hit('confirm') || I.click() || I.hit('back'))) { this.gone = true; Au().play('select'); if (this.then) this.then(); else go(new Title()); }
    }
    draw(ctx) {
      const t = this.t, d = this.T.champion;
      Scenes.bg(ctx, t, { c0: d.colors.main, c1: d.colors.main });
      floorShadow(ctx, 900, 622, 110);
      this.sc.draw(ctx);
      FX.draw(ctx, 0);
      FX.draw(ctx, 1);
      const k = U.ease.outBack(Math.min(1, t / 0.6));
      ctx.save();
      ctx.translate(380, 250);
      ctx.scale(k, k);
      UI.title(ctx, this.won ? 'CHAMPION!' : d.name + ' WINS IT', 0, 0, this.won ? 96 : 64, { color: this.won ? d.colors.main : INK });
      ctx.restore();
      ctx.font = '700 20px ' + UI.FONT2;
      ctx.textAlign = 'center';
      ctx.fillStyle = INK;
      const P = this.T.play, base = this.you.base || this.you;
      if (P.chaos) {
        ctx.fillText(this.won ? 'You won a CHAOS RUN: ' + (P.rolls || []).length + ' fighters, one trophy.' : 'Your CHAOS RUN is over.', 380, 320);
        ctx.font = '600 16px ' + UI.FONT2;
        ctx.fillStyle = '#77726a';
        ctx.fillText(P.level === 'easy' ? 'Easy CPUs don\'t count. Try Normal or Hard.' : 'You were ' + (P.rolls || []).map((x) => x.name).join(', ') + '.', 380, 352);
        if (t > 1) {
          ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4);
          UI.title(ctx, SL.Input.touchMode ? 'TAP TO CONTINUE' : 'PRESS ENTER', 380, 470, 40);
          ctx.globalAlpha = 1;
        }
        UI.drawMute(ctx);
        return;
      }
      ctx.fillText(this.won ? 'You won the whole tournament as ' + d.name + '.' : 'You played as ' + this.you.name + '.', 380, 320);
      ctx.font = '600 16px ' + UI.FONT2;
      ctx.fillStyle = '#77726a';
      ctx.fillText(P.level === 'easy' ? 'Easy CPUs don\'t count: no unlocks, endings or skins. Try Normal or Hard.'
        : this.won ? (P.firstWin ? base.name + ' has the mark of completion, and a CHAMPION to fight for their skin: it\'s on the PLAY screen.' : SL.Skins.crowned(base.id) ? base.name + ' already has the champion skin and the mark. Nice repeat.' : 'The champion is still waiting for ' + base.name + ' on the PLAY screen.')
          : 'Fighters you unlocked along the way are yours to keep.', 380, 352);
      const pop = U.ease.outBack(U.clamp((t - 0.5) / 0.4, 0, 1));
      if (this.won && P.level === 'hard') {
        ctx.fillStyle = '#d8342c'; ctx.font = '800 17px ' + UI.FONT2;
        const hs = SL.Skins.hardSkin(base.id);
        ctx.fillText(P.firstHard ? (hs ? 'HARD CLEAR! The red star, a gold frame and the ' + hs.name + ' skin' + (SL.Skins.crowned(base.id) ? '.' : ' (once the champion is beaten).') : 'HARD CLEAR! ' + base.name + ' gets the red star and a gold frame.') : base.name + ' already has the hard-clear star.', 380, 376);
        SL.Skins.mark(ctx, 350, 418, 26 * pop + 0.01); SL.Skins.hardMark(ctx, 412, 418, 24 * U.ease.outBack(U.clamp((t - 0.8) / 0.4, 0, 1)) + 0.01);
      } else if (this.won && P.level !== 'easy') SL.Skins.mark(ctx, 380, 410, 26 * pop + 0.01);
      if (t > 1) {
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4);
        UI.title(ctx, SL.Input.touchMode ? 'TAP TO CONTINUE' : 'PRESS ENTER', 380, 470, 40);
        ctx.globalAlpha = 1;
      }
      UI.drawMute(ctx);
    }
  }
  Scenes.PlayResult = PlayResult;

  /** the champion is beaten: the skin steps out of the dark, and it's yours */
  class SkinWon extends NewChallenger {
    constructor(def, then) { super(SL.Skins.skinned(def), then); this.base = def; }
    draw(ctx) {
      const d = this.def, t = this.t, REV = 1.6, on = t >= REV, name = SL.Skins.nameOf(this.base, 'champ');
      Scenes.bg(ctx, t, on ? { c0: d.colors.main, c1: SL.Skins.GOLD } : { c0: INK, c1: INK });
      floorShadow(ctx, 860, 622, 110);
      FX.draw(ctx, 0);
      if (on) this.sc.draw(ctx); else this.sc.p.draw(ctx, { sil: INK });
      FX.draw(ctx, 1);
      if (on && t < REV + 0.35) { ctx.globalAlpha = 0.8 * (1 - (t - REV) / 0.35); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1280, 720); ctx.globalAlpha = 1; }
      const pop = (x, y, k, f) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); f(); ctx.restore(); };
      pop(80, 200, U.ease.outBack(Math.min(1, t / 0.5)), () => UI.title(ctx, 'CHAMPION BEATEN!', 0, 0, 74, { align: 'left', color: SL.Skins.GOLD }));
      if (on) {
        let s = 64; ctx.font = 'italic ' + s + 'px ' + UI.FONT;
        while (s > 34 && ctx.measureText(name).width > 520) { s -= 2; ctx.font = 'italic ' + s + 'px ' + UI.FONT; }
        pop(84, 290, U.ease.outBack(Math.min(1, (t - REV) / 0.45)), () => UI.title(ctx, name, 0, 0, s, { align: 'left', color: d.colors.main }));
        ctx.font = '700 19px ' + UI.FONT2; ctx.textAlign = 'left'; ctx.fillStyle = INK;
        ctx.fillText(this.base.name + '\'S CHAMPION SKIN IS YOURS', 88, 326);
        ctx.font = '600 18px ' + UI.FONT2; ctx.fillStyle = '#4d4943';
        wrap(ctx, 'It\'s on already. Press K on the fighter select screen to change looks.', 88, 372, 520, 23);
        if (t > REV + 0.8) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4); ctx.font = '700 20px ' + UI.FONT2; ctx.fillStyle = INK; ctx.fillText(SL.Input.touchMode ? 'TAP TO CONTINUE' : 'PRESS ENTER', 88, 560); ctx.globalAlpha = 1; }
      }
      UI.drawMute(ctx);
    }
  }
  Scenes.SkinWon = SkinWon;

  /** CHAOS RUN: who stands in your spot on the bracket (an ink stickman with a question mark for a face) */
  let CHAOS_YOU = null;
  function chaosYou() {
    if (CHAOS_YOU) return CHAOS_YOU;
    const b = SL.Roster.find((d) => d.id === 'shin') || SL.Roster[0];
    const qmark = (ctx, pup, J, alpha) => {
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.font = '900 ' + Math.round(15 * J.s) + 'px ' + UI.FONT2;
      ctx.textAlign = 'center'; ctx.fillStyle = '#f4efe6';
      ctx.fillText('?', J.head.x, J.head.y + 5.5 * J.s);
      ctx.restore();
    };
    CHAOS_YOU = Object.assign({}, b, {
      id: 'chaosrun', name: '???', title: 'Chaos Run', kanji: '乱', element: 'chaos', unlock: null, ending: null,
      style: { color: '#2a2830', colorBack: '#46424e', glowRGB: '232,56,79', width: 6 },
      colors: { main: '#3a3740', light: '#ece7de', dark: '#141317' },
      decor: { hair: qmark }, overlay: null,
    });
    return CHAOS_YOU;
  }

  // =====================================================================
  // FLOW: how the scenes chain together
  // =====================================================================
  const Flow = (SL.Flow = {
    tournament() {
      // the eight are drawn, then you back one of them (or don't), then the bracket
      const T = new SL.Tournament();
      go(new Bet(T, () => go(new Bracket(T))));
    },
    /** PLAY: you're one of the eight. Unlocks and endings are earned just like in a watched tournament */
    play(def, level, o) {
      const chaos = !!(o && o.chaos), last = !!(o && o.last), mix = !chaos && !!(o && o.mix);
      // CHAOS RUN: you're a stand-in in the bracket, and a different random fighter in every match
      def = chaos ? chaosYou() : SL.Skins.forPlay(def);
      const T = new SL.Tournament({ you: def });
      T.play = { you: def, level: level || 'normal', chaos, rolls: [], last, hp: 1, mix };
      // you count as your own pledge, so the pledge unlocks (win it as Cryonyx for NYX...) can be earned by playing
      T.bet = chaos ? null : def;
      // Easy CPUs don't count: no unlocks, endings or skins
      if (T.play.level === 'easy') SL.Unlocks.taint(T);
      go(new Bracket(T));
    },
    /** FIGHT THE CHAMPION: you as you were against you in the skin. A Hard CPU, the usual health, any number of tries */
    champMatch(def, back, again) {
      const me = def, foe = SL.Skins.champion(def), label = 'CHAMPION FIGHT · HARD', arena = 'champion';
      const fight = () => go(new Battle({
        a: me, b: foe, arena, label, mode: 'tournament', champ: true, flat: true, player: 0, levels: ['hard', 'hard'],
        onEnd(r) {
          const won = r.match && r.match.winner && r.match.winner === r.match.fighters[0];
          if (won && SL.Skins.crown(def.id)) go(new SkinWon(def, () => go(r.action === 'menu' ? new Title() : back())));
          else if (r.action === 'retry') Flow.champMatch(def, back, true);
          else if (r.action === 'menu' && r.match && r.match.phase === 'result') go(new Title());
          else go(back());
        },
      }));
      if (again) { fight(); return; }
      const vs = new Versus(me, foe, label, arena, fight);
      vs.you = me;
      go(vs);
    },
    /** TRAINING: you against a dummy that just stands there. No timer, nobody stays down, the ultimate comes back */
    training(def) {
      const b = SL.Roster.find((d) => d.id === 'shin') || SL.Roster[0];
      const dummy = Object.assign({}, b, {
        id: 'dummy', name: 'DUMMY', title: 'Training Dummy', kanji: '練', unlock: null, ending: null,
        style: { color: '#c9c2b4', colorBack: '#aaa397', glowRGB: '200,194,180', width: 6 },
        colors: { main: '#a39c8e', light: '#eee8dc', dark: '#5e584e' }, decor: {}, overlay: null, ambient: null,
        // no passive parry, and none of the abilities' own defences either: it just takes the hit
        parry: null, onHurt: null, abilities: b.abilities.map((a) => Object.assign({}, a, { onHitTaken: null })),
        stats: Object.assign({}, b.stats, { hp: 2000 }),
      });
      go(new Battle({
        a: SL.Skins.forPlay(def), b: dummy, arena: 'plane', label: 'TRAINING', mode: 'tournament', training: true, player: 0, levels: ['normal', 'normal'],
        onEnd(r) { if (r.action === 'retry') Flow.training(def); else go(new PlaySelect()); },
      }));
    },
    /** a match was played to the end: tell the unlocks about it */
    matchDone(T, m, r) {
      const wf = r.match && r.match.winner;
      // your own match in play mode: how you played it (you're always fighters[0]): abilities and ultimate used, lowest health
      const P0 = T.play && r.match && (m.a === T.play.you || m.b === T.play.you) ? r.match.fighters[0] : null;
      const mine = P0 ? { ab: P0.abilitiesUsed || 0, ult: !!P0.ultUsed, low: P0.lowHp === undefined ? 1 : P0.lowHp, ultKO: r.match.ultKO === P0 && r.match.winner === P0 } : null;
      if (r.winner && r.loser) SL.Unlocks.match(T, { mine, winner: r.winner, loser: r.loser, round: T.roundName(m.r), semi: m.r === T.R - 2, final: m.r === T.R - 1, hp: wf ? wf.hp / wf.maxHp : 0, time: r.match ? r.match.t : 0, clock: r.match ? Math.ceil(r.match.timer) : 0, timeout: !!(r.match && r.match.timeOut), muted: !!(SL.Audio && SL.Audio.muted), combo: r.match ? Math.max(...r.match.fighters.map((f) => f.maxCombo || 0)) : 0, paused: r.match ? r.match.pausedT : 0 });
    },
    /** your own match in a play-mode tournament: you're always on the left */
    playMatch(T, m) {
      const you = T.play.you, foe = m.a === you ? m.b : m.a;
      const label = T.roundName(m.r), arena = T.arenaFor(m), lvl = T.play.level;
      // CHAOS RUN: roll who you are for this match (a retry keeps the roll; nobody twice in a row, never a mirror)
      let me = you;
      if (T.play.chaos) {
        if (!m.chaosDef) {
          const last = T.play.rolls[T.play.rolls.length - 1];
          const pool = SL.Unlocks.available().filter((d) => d !== foe && d !== last && d.id !== (foe.base || foe).id);
          const pick = U.pick(pool.length ? pool : SL.Unlocks.available().filter((d) => d !== foe));
          T.play.rolls.push(pick);
          m.chaosDef = SL.Skins.forPlay(pick);
        }
        me = m.chaosDef;
      }
      // LAST STAND: while BRINGER is still locked away, he is the one waiting in the Grand Final
      let them = foe;
      if (T.play.last && m.r === T.R - 1) {
        const BR = SL.Roster.find((d) => d.id === 'bringer');
        if (BR && SL.Unlocks.isLocked(BR) && foe !== BR && (me.base || me) !== BR) them = BR;
      }
      // THE MIXUP: whoever the bracket says, it's MIXUP waiting in the Grand Final
      const MX = SL.Mixup && SL.Mixup.def;
      if (T.play.mix && MX && m.r === T.R - 1) them = MX;
      const mix = T.play.mix && MX ? (them === MX ? 'boss' : 'twist') : null;
      // the match is played by `me` against `them`, but the bracket (and the unlocks) only know `you` and `foe`
      const swap = (x) => (x === me ? you : x === them ? foe : x);
      const back = (r) => (me === you && them === foe ? r : Object.assign({}, r, { winner: swap(r.winner), loser: swap(r.loser) }));
      const vs = new Versus(me, them, label, arena, () => go(new Battle({
        a: me, b: them, arena, label, mode: 'tournament', tour: T, player: 0,
        levels: [lvl, lvl],
        hpK: T.play.last ? [T.play.hp, 1] : null,
        mix,
        canRetry: !m.retried,
        onEnd(r0) {
          const r = back(r0);
          if (r.action === 'menu') go(new Title());
          else if (r.action === 'retry' && !m.retried) { m.retried = true; Flow.playMatch(T, m); }
          else if (r.action === 'skip') { T.simulate(m); go(new Bracket(T, m)); }
          else {
            T.record(m, r.winner, { hp: r.match ? Math.round(r.match.winner.hp) : 0 });
            if (mix === 'boss' && r0.winner === me) SL.Mixup.markBeaten();
            // LAST STAND: what you finish on is what you start the next one with (plus a little back)
            if (T.play.last && r.winner === you && r0.match) { const w = r0.match.fighters[0]; T.play.hp = Math.min(1, w.hp / w.maxHp + 0.25); }
            Flow.matchDone(T, m, r);
            Flow.reveal(SL.Unlocks.takeFresh(T), () => go(new Bracket(T, m)));
          }
        },
      })));
      vs.you = me;
      vs.chaos = !!T.play.chaos;
      go(vs);
    },
    tourMatch(T, m) {
      if (T.play && (m.a === T.play.you || m.b === T.play.you)) { Flow.playMatch(T, m); return; }
      const label = T.roundName(m.r), arena = T.arenaFor(m);
      const vs = new Versus(m.a, m.b, label, arena, () => go(new Battle({
        a: m.a, b: m.b, arena, label, mode: 'tournament', tour: T,
        levels: ['showcase', 'showcase'],
        onEnd(r) {
          // anyone unlocked during the match gets their NEW CHALLENGER! reveal before the bracket
          const back = () => Flow.reveal(SL.Unlocks.takeFresh(T), () => go(new Bracket(T, m)));
          if (r.action === 'menu') go(new Title());
          else if (r.action === 'skip') { T.simulate(m); back(); }
          else {
            T.record(m, r.winner, { hp: r.match ? Math.round(r.match.winner.hp) : 0 });
            Flow.matchDone(T, m, r);
            back();
          }
        },
      })));
      vs.bet = T.bet;
      go(vs);
    },
    champion(T) {
      if (T.play) {
        // play mode: unlocks count, and if you won it's your ending
        const counts = T.play.level !== 'easy', won = T.champion === T.play.you, chaos = !!T.play.chaos;
        const got = SL.Unlocks.finish(T);
        const base = T.play.you.base || T.play.you;
        // a CHAOS RUN's stand-in has no skin, star or ending of its own
        T.play.firstWin = won && counts && !chaos ? SL.Skins.award(base.id) : false;
        T.play.firstHard = won && !chaos && T.play.level === 'hard' ? SL.Skins.awardHard(base.id) : false;
        const next = () => Flow.reveal(got, () => go(new Title()));
        const ending = won && counts && !chaos && base.ending;
        go(new PlayResult(T, ending ? () => go(new Ending(base.ending, next)) : next));
        return;
      }
      const c = T.champion;
      // whatever this tournament unlocked is revealed after the champion's ending
      const got = SL.Unlocks.finish(T);
      const next = () => Flow.reveal(got, () => go(new Title()));
      if (c.ending) go(new Ending(c.ending, next));
      else go(new ChampionCard(c, next));
    },
    /** show each newly unlocked fighter in turn, then carry on */
    reveal(list, then) {
      if (!list.length) { then(); return; }
      go(new NewChallenger(list[0], () => Flow.reveal(list.slice(1), then)));
    },
  });
})();
