/* Stick Legends — menus and game flow: title, select, bracket, versus, battle, endings, gallery, how-to */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, UI = SL.UI;
  const Au = () => SL.Audio;
  const In = () => SL.Input;
  const go = (s) => SL.Game.go(s);

  const Scenes = (SL.Scenes = {});

  // ---------------- shared bits ----------------
  const motes = [];
  for (let i = 0; i < 70; i++) motes.push({ x: Math.random() * 1280, y: Math.random() * 720, z: 0.4 + Math.random(), ph: Math.random() * 6, fire: i % 2 === 0 });
  /** animated split fire / ice backdrop used by the menus */
  Scenes.bg = function (ctx, t, o) {
    o = o || {};
    const g = ctx.createLinearGradient(0, 0, 1280, 720);
    g.addColorStop(0, o.c0 || '#2a0a12');
    g.addColorStop(0.5, '#0b0716');
    g.addColorStop(1, o.c1 || '#06142c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.35;
    ctx.drawImage(SL.glow(o.g0 || '255,90,30', false), -300, 200, 900, 700);
    ctx.drawImage(SL.glow(o.g1 || '60,140,255', false), 700, -200, 900, 700);
    ctx.globalAlpha = 1;
    // diagonal speed stripes
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    for (let i = 0; i < 14; i++) {
      const x = ((i * 173 + t * 90) % 1900) - 300;
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 40 + (i % 3) * 30, 0); ctx.lineTo(x - 260 + (i % 3) * 30, 720); ctx.lineTo(x - 300, 720);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    // drifting embers + snow
    for (const m of motes) {
      const y = (m.y + (m.fire ? -1 : 1) * t * 30 * m.z) % 760;
      const yy = y < -20 ? y + 760 : y;
      const x = m.x + Math.sin(t + m.ph) * 20;
      if (m.fire) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.6 * m.z * (0.6 + 0.4 * Math.sin(t * 6 + m.ph));
        ctx.drawImage(SL.glow('255,150,60', true), x - 4 * m.z, yy - 4 * m.z, 8 * m.z, 8 * m.z);
        ctx.globalCompositeOperation = 'source-over';
      } else {
        ctx.globalAlpha = 0.55 * m.z;
        ctx.fillStyle = '#dff4ff';
        ctx.beginPath();
        ctx.arc(x, yy, 1.6 * m.z, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };
  function header(ctx, title, sub) {
    UI.slant(ctx, -20, 26, 620, 64, 22, 'rgba(0,0,0,0.55)');
    UI.title(ctx, title, 40, 76, 50, { align: 'left', outer: false });
    if (sub) {
      ctx.font = '700 17px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillText(sub, 44, 112);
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
  function arenaName(id) { const a = SL.Arenas.get(id); return a ? a.name : ''; }
  function abilityIcon(ctx, def, ab, x, y, s, lit) {
    ctx.save();
    ctx.translate(x, y);
    const g = ctx.createLinearGradient(0, -s / 2, 0, s / 2);
    g.addColorStop(0, def.colors.main);
    g.addColorStop(1, def.colors.dark);
    UI.slant(ctx, -s / 2, -s / 2, s, s, 5, g, lit ? '#fff' : 'rgba(255,255,255,0.5)', lit ? 2 : 1);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';
    if (ab.icon) ab.icon(ctx, s * 0.62);
    ctx.restore();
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
      this.p.glow = 0.55 + 0.1 * Math.sin(T * 2);
      this.p.update(dt);
      if (this.def.ambient) {
        try { this.def.ambient(this, dt); } catch (e) { /* cosmetic */ }
      }
    }
    draw(ctx) { this.p.draw(ctx); }
  }
  Scenes.Showcase = Showcase;

  // ---------------- controls legend (also used by the pause menu) ----------------
  Scenes.drawControls = function (ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const rows = SL.Input.touchMode
      ? [[['◀ ▶', 'MOVE'], ['▲', 'JUMP'], ['▼', 'BLOCK'], ['ATK', 'ATTACK'], ['DASH', 'DODGE']], [['1-5', 'ABILITIES'], ['ULT', 'ULTIMATE (≤50% HP, ONCE)']]]
      : [[['A D', 'MOVE'], ['W', 'JUMP ×2'], ['S', 'BLOCK / DROP'], ['J', 'ATTACK'], ['SHIFT', 'DASH']], [['K L U I O', 'ABILITIES 1-5'], ['SPACE', 'ULTIMATE (≤50% HP, ONCE)'], ['ESC', 'PAUSE']]];
    ctx.font = '700 17px ' + UI.FONT2;
    rows.forEach(function (row, ri) {
      // measure
      const items = row.map(function (it) {
        const kw = ctx.measureText(it[0]).width + 18, lw = ctx.measureText(it[1]).width;
        return { k: it[0], l: it[1], kw, w: kw + 8 + lw };
      });
      const total = items.reduce(function (a, b) { return a + b.w; }, 0) + (items.length - 1) * 26;
      let cx = -total / 2;
      const cy = ri * 46;
      for (const it of items) {
        UI.slant(ctx, cx, cy, it.kw, 30, 5, 'rgba(255,255,255,0.92)');
        ctx.fillStyle = '#140a1a';
        ctx.textAlign = 'center';
        ctx.fillText(it.k, cx + it.kw / 2, cy + 21);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.fillText(it.l, cx + it.kw + 8, cy + 21);
        cx += it.w + 26;
      }
    });
    ctx.restore();
  };

  // =====================================================================
  // TITLE
  // =====================================================================
  class Title {
    constructor() {
      this.t = 0;
      this.ready = !!SL.Game.started;
      this.arena = SL.Arenas.get('colosseum');
      this.as = this.arena.init ? this.arena.init({}) : {};
      this.as.hype = 0.4;
      this.cam = new SL.Camera();
      this.cam.z = 0.72;
      this.cam.y = -300;
      const r = SL.Roster;
      const pair = r.length > 2 ? U.shuffle(r.slice()).slice(0, 2) : r.slice(0, 2);
      this.left = new Showcase(pair[0], 2.5);
      this.right = new Showcase(pair[1] || pair[0], 2.5);
      const n = SL.Endings.all().length, total = SL.Roster.filter((d) => d.ending).length;
      this.menu = new UI.Menu([
        { label: 'TOURNAMENT', sub: 'Climb the bracket — win your ending', id: 'tour' },
        { label: 'QUICK BATTLE', sub: 'One fight against the CPU', id: 'quick' },
        { label: 'WATCH AI BATTLE', sub: 'Sit back and enjoy the show', id: 'watch' },
        { label: 'HOW TO PLAY', sub: 'Controls & move lists', id: 'howto' },
        { label: 'ENDINGS', sub: n + ' / ' + total + ' unlocked', id: 'gallery' },
      ], { x: 640, y: 318, w: 380, h: 56, gap: 9, size: 30 });
      FX.reset();
      if (this.ready) Au().playMusic('menu');
    }
    update(dt) {
      this.t += dt;
      const I = In();
      UI.muteClick();
      this.cam.x = 1400 + Math.sin(this.t * 0.08) * 500;
      this.cam.update(dt);
      if (this.arena.ambient) this.arena.ambient(dt, this.cam, this.as);
      this.left.update(dt, 250, 650, 1);
      this.right.update(dt, 1030, 650, -1);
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
      if (it.id === 'tour') go(new Select('tour'));
      else if (it.id === 'quick') go(new Select('quick'));
      else if (it.id === 'watch') go(new Select('watch'));
      else if (it.id === 'howto') go(new HowTo());
      else if (it.id === 'gallery') go(new Gallery());
    }
    draw(ctx) {
      const t = this.t;
      this.arena.drawBg(ctx, this.cam, t, this.as);
      this.arena.drawStage(ctx, this.cam, t, this.as);
      SL.Game.vt(ctx);
      // darken for legibility
      const g = ctx.createLinearGradient(0, 0, 0, 720);
      g.addColorStop(0, 'rgba(8,4,20,0.55)');
      g.addColorStop(0.5, 'rgba(8,4,20,0.35)');
      g.addColorStop(1, 'rgba(8,4,20,0.8)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1280, 720);
      // element glows behind the fighters
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.45;
      ctx.drawImage(SL.glow(this.left.def.style.glowRGB, false), -80, 220, 660, 560);
      ctx.drawImage(SL.glow(this.right.def.style.glowRGB, false), 700, 220, 660, 560);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      FX.draw(ctx, 0);
      this.left.draw(ctx);
      this.right.draw(ctx);
      FX.draw(ctx, 1);
      // logo
      const k = U.ease.outBack(Math.min(1, t / 0.8));
      ctx.save();
      ctx.translate(640, 150);
      ctx.scale(k, k);
      ctx.rotate(-0.03);
      ctx.globalAlpha = 0.18;
      ctx.font = '900 150px ' + UI.JP;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.fillText('伝説', 0, 50);
      ctx.globalAlpha = 1;
      UI.title(ctx, 'STICK LEGENDS', 0, 20, 112, { grad: [[0, '#fff7c2'], [0.45, '#ffb02e'], [0.55, '#9ee2ff'], [1, '#3f8dff']] });
      ctx.restore();
      UI.slant(ctx, 440, 182, 400, 34, 12, 'rgba(0,0,0,0.6)');
      ctx.font = '700 20px ' + UI.FONT2;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe2b0';
      ctx.fillText('TOURNAMENT  OF  ELEMENTS', 640, 206);
      if (!this.ready) {
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4);
        UI.title(ctx, SL.Input.touchMode ? 'TAP TO BEGIN' : 'PRESS ANY KEY', 640, 470, 52, { grad: [[0, '#ffffff'], [1, '#ffd36a']] });
        ctx.globalAlpha = 1;
        ctx.font = '600 16px ' + UI.FONT2;
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillText('best with sound on  ♪', 640, 510);
      } else this.menu.draw(ctx);
      ctx.font = '600 14px ' + UI.FONT2;
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillText(SL.Roster.length + ' fighters · more coming soon', 1262, 706);
      UI.drawMute(ctx);
    }
  }
  Scenes.Title = Title;

  // =====================================================================
  // SELECT (fighter / arena / difficulty wizard)
  // =====================================================================
  const MODE_STEPS = {
    tour: [['fighter', 'p1', 'CHOOSE YOUR FIGHTER'], ['level', 'level', 'CHOOSE DIFFICULTY']],
    quick: [['fighter', 'p1', 'CHOOSE YOUR FIGHTER'], ['fighter', 'p2', 'CHOOSE YOUR OPPONENT'], ['arena', 'arena', 'CHOOSE THE ARENA'], ['level', 'level', 'CHOOSE DIFFICULTY']],
    watch: [['fighter', 'p1', 'CHOOSE FIGHTER 1'], ['fighter', 'p2', 'CHOOSE FIGHTER 2'], ['arena', 'arena', 'CHOOSE THE ARENA']],
  };
  const MODE_NAME = { tour: 'TOURNAMENT', quick: 'QUICK BATTLE', watch: 'WATCH AI BATTLE' };
  const LEVELS = [
    { label: 'EASY', sub: 'A gentle warm-up', id: 'easy' },
    { label: 'NORMAL', sub: 'A real fight', id: 'normal' },
    { label: 'HARD', sub: 'Merciless, reads your every move', id: 'hard' },
  ];

  class Select {
    constructor(mode, picks) {
      this.mode = mode;
      this.steps = MODE_STEPS[mode];
      this.si = 0;
      this.picks = picks || {};
      this.t = 0;
      this.st = 0;
      this.cur = 0;
      this.shows = new Map();
      FX.reset();
      this.enterStep();
      Au().playMusic('menu');
    }
    get step() { return this.steps[this.si]; }
    cards() {
      const c = SL.Roster.map((d) => ({ def: d }));
      c.push({ random: true });
      const locked = Math.max(1, 5 - c.length);
      for (let i = 0; i < locked; i++) c.push({ locked: true });
      return c;
    }
    enterStep() {
      this.st = 0;
      const s = this.step;
      if (s[0] === 'fighter') {
        this.list = this.cards();
        const prev = this.picks[s[1]];
        this.cur = prev ? Math.max(0, SL.Roster.indexOf(prev)) : (s[1] === 'p2' ? Math.min(1, SL.Roster.length - 1) : 0);
      } else if (s[0] === 'arena') {
        this.list = SL.Arenas.list.map((a) => ({ arena: a })).concat([{ random: true }]);
        this.cur = 0;
      } else {
        this.menu = new UI.Menu(LEVELS, { x: 640, y: 300, w: 420, h: 62, gap: 14, size: 34, start: 1 });
      }
    }
    show(def) {
      let s = this.shows.get(def);
      if (!s) { s = new Showcase(def, 3.1); this.shows.set(def, s); }
      return s;
    }
    cardRect(i) {
      const n = this.list.length;
      if (this.step[0] === 'arena') {
        const w = 270, h = 200, gap = 22, total = n * w + (n - 1) * gap;
        return { x: 640 - total / 2 + i * (w + gap), y: 250, w, h };
      }
      const w = 118, h = 136, gap = 14, total = n * w + (n - 1) * gap;
      return { x: 900 - total / 2 + i * (w + gap), y: 528, w, h };
    }
    move(d) {
      const n = this.list.length;
      for (let k = 0; k < n; k++) {
        this.cur = (this.cur + d + n) % n;
        if (!this.list[this.cur].locked) break;
      }
      Au().play('ui');
    }
    pick(item) {
      const s = this.step;
      if (s[0] === 'fighter') {
        let d = item.def;
        if (item.random) d = U.pick(SL.Roster);
        this.picks[s[1]] = d;
        Au().play('select');
        Au().play(d.element === 'fire' ? 'fire' : 'ice', 0.6);
      } else if (s[0] === 'arena') {
        this.picks.arena = item.random ? U.pick(SL.Arenas.list).id : item.arena.id;
      } else this.picks.level = item.id;
      this.si++;
      if (this.si >= this.steps.length) this.finish();
      else this.enterStep();
    }
    finish() {
      const p = this.picks;
      if (this.mode === 'tour') Flow.tournament(p.p1, p.level);
      else if (this.mode === 'quick') Flow.quick(p.p1, p.p2, p.arena, p.level);
      else Flow.watch(p.p1, p.p2, p.arena);
    }
    update(dt) {
      this.t += dt;
      this.st += dt;
      const I = In();
      UI.muteClick();
      FX.update(dt);
      const s = this.step;
      if (backPressed(this.backRect)) {
        Au().play('back');
        if (this.si === 0) go(new Title());
        else { this.si--; this.enterStep(); }
        return;
      }
      if (s[0] === 'level') {
        const it = this.menu.update(dt);
        if (it) this.pick(it);
        return;
      }
      const horiz = true;
      if (I.hit(horiz ? 'mLeft' : 'mUp')) this.move(-1);
      if (I.hit(horiz ? 'mRight' : 'mDown')) this.move(1);
      for (let i = 0; i < this.list.length; i++) {
        if (this.list[i].locked) continue;
        const r = this.cardRect(i);
        if (I.mouse.moved && UI.inRect(I.mouse.x, I.mouse.y, r) && this.cur !== i) { this.cur = i; Au().play('ui'); }
        if (I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, r)) {
          I.mouse.clicked = false;
          this.cur = i;
          this.pick(this.list[i]);
          return;
        }
      }
      if (I.hit('confirm') || I.hit('attack')) this.pick(this.list[this.cur]);
      // preview fighter animation
      if (s[0] === 'fighter') {
        const it = this.list[this.cur];
        const d = it.def || (it.random ? SL.Roster[Math.floor(this.t * 3) % SL.Roster.length] : null);
        if (d) this.show(d).update(dt, 270, 600, s[1] === 'p2' ? -1 : 1);
      }
    }
    draw(ctx) {
      const s = this.step, t = this.t;
      let hov = null;
      if (s[0] === 'fighter') {
        const it = this.list[this.cur];
        hov = it.def || (it.random ? SL.Roster[Math.floor(t * 3) % SL.Roster.length] : null);
      }
      Scenes.bg(ctx, t, hov ? { c0: hov.colors.dark, g0: hov.style.glowRGB } : {});
      header(ctx, s[2], MODE_NAME[this.mode] + '  ·  STEP ' + (this.si + 1) + ' / ' + this.steps.length);
      if (s[0] === 'fighter') this.drawFighterStep(ctx, hov);
      else if (s[0] === 'arena') this.drawArenaStep(ctx);
      else this.drawLevelStep(ctx);
      this.backRect = backHint(ctx);
      UI.drawMute(ctx);
    }
    drawFighterStep(ctx, d) {
      const t = this.t, s = this.step;
      if (d) {
        // hero panel
        ctx.globalAlpha = 0.12;
        ctx.font = '900 380px ' + UI.JP;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.fillText(d.kanji, 280, 520);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.5;
        ctx.drawImage(SL.glow(d.style.glowRGB, false), 20, 180, 520, 500);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        // floor disc
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(270, 604, 170, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        FX.draw(ctx, 0);
        this.show(d).draw(ctx);
        FX.draw(ctx, 1);
        // info
        const x = 540;
        UI.title(ctx, d.name, x, 205, 72, { align: 'left', grad: [[0, '#ffffff'], [0.5, d.colors.light], [1, d.colors.main]] });
        ctx.font = '700 20px ' + UI.FONT2;
        ctx.textAlign = 'left';
        ctx.fillStyle = d.colors.light;
        ctx.fillText(d.title.toUpperCase() + '   ·   ' + (d.element === 'fire' ? 'FIRE' : d.element === 'ice' ? 'ICE' : String(d.element).toUpperCase()), x + 4, 236);
        ctx.font = '500 17px ' + UI.FONT2;
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        wrap(ctx, d.bio || '', x + 4, 266, 680, 21);
        // abilities
        const abs = d.abilities;
        for (let i = 0; i < abs.length; i++) {
          const col = i % 3, row = Math.floor(i / 3);
          const ax = x + col * 236, ay = 338 + row * 56;
          abilityIcon(ctx, d, abs[i], ax + 22, ay + 18, 38, true);
          ctx.font = 'italic 20px ' + UI.FONT;
          ctx.textAlign = 'left';
          ctx.fillStyle = '#fff';
          ctx.fillText(abs[i].name, ax + 50, ay + 16);
          ctx.font = '700 12px ' + UI.FONT2;
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.fillText('ABILITY ' + (i + 1) + ' · ' + abs[i].cd + 's', ax + 50, ay + 32);
        }
        // ultimate
        const u = d.ultimate, ux = x + 2 * 236, uy = 338 + 56;
        abilityIcon(ctx, d, u, ux + 22, uy + 18, 38, true);
        ctx.font = 'italic 20px ' + UI.FONT;
        ctx.fillStyle = '#ffd36a';
        ctx.textAlign = 'left';
        ctx.fillText(u.name, ux + 50, uy + 16);
        ctx.font = '700 12px ' + UI.FONT2;
        ctx.fillStyle = 'rgba(255,220,140,0.8)';
        ctx.fillText('ULTIMATE · ' + u.kanji, ux + 50, uy + 32);
      }
      // cards
      for (let i = 0; i < this.list.length; i++) {
        const it = this.list[i], r = this.cardRect(i), sel = i === this.cur;
        const lift = sel ? -8 - Math.sin(t * 6) * 2 : 0;
        ctx.save();
        ctx.translate(0, lift);
        if (it.locked) {
          UI.slant(ctx, r.x, r.y, r.w, r.h, 12, 'rgba(10,6,18,0.6)', 'rgba(255,255,255,0.15)', 1.5);
          ctx.font = 'italic 40px ' + UI.FONT;
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.fillText('?', r.x + r.w / 2, r.y + 78);
          ctx.font = '700 12px ' + UI.FONT2;
          ctx.fillText('COMING SOON', r.x + r.w / 2, r.y + r.h - 14);
          ctx.restore();
          continue;
        }
        const d2 = it.def;
        const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
        g.addColorStop(0, d2 ? d2.colors.main : '#555');
        g.addColorStop(1, d2 ? d2.colors.dark : '#111');
        if (sel) UI.slant(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14, '#fff');
        UI.slant(ctx, r.x, r.y, r.w, r.h, 12, g, sel ? null : 'rgba(255,255,255,0.35)', 1.5);
        if (d2) {
          UI.portrait(ctx, d2, r.x + r.w / 2 + 3, r.y + 54, 38, t, false);
          ctx.font = 'italic ' + (d2.name.length > 8 ? 19 : 23) + 'px ' + UI.FONT;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fff';
          ctx.fillText(d2.name, r.x + r.w / 2, r.y + r.h - 16);
        } else {
          ctx.font = 'italic 54px ' + UI.FONT;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fff';
          ctx.fillText('?', r.x + r.w / 2, r.y + 76);
          ctx.font = 'italic 21px ' + UI.FONT;
          ctx.fillText('RANDOM', r.x + r.w / 2, r.y + r.h - 16);
        }
        ctx.restore();
      }
      // picks so far
      if (this.picks.p1 && s[1] === 'p2') {
        ctx.font = '700 15px ' + UI.FONT2;
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillText((this.mode === 'watch' ? 'FIGHTER 1: ' : 'YOU: ') + this.picks.p1.name, 1250, 60);
      }
      ctx.font = '600 15px ' + UI.FONT2;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillText(SL.Input.touchMode ? 'tap a card to choose' : '◀ ▶ to browse · ENTER to choose', 900, 700);
    }
    drawArenaStep(ctx) {
      const t = this.t;
      for (let i = 0; i < this.list.length; i++) {
        const it = this.list[i], r = this.cardRect(i), sel = i === this.cur;
        const lift = sel ? -10 : 0;
        ctx.save();
        ctx.translate(0, lift);
        if (sel) UI.slant(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 18, '#fff');
        ctx.save();
        UI.slant(ctx, r.x, r.y, r.w, r.h, 16);
        ctx.clip();
        if (it.arena) ctx.drawImage(SL.Arenas.thumb(it.arena.id, 360, 270), r.x - 20, r.y - 10, r.w + 40, r.h + 30);
        else {
          ctx.fillStyle = '#1a1028';
          ctx.fillRect(r.x, r.y, r.w, r.h);
          ctx.font = 'italic 90px ' + UI.FONT;
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(255,255,255,0.8)';
          ctx.fillText('?', r.x + r.w / 2, r.y + 130);
        }
        if (!sel) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(r.x, r.y, r.w, r.h); }
        ctx.restore();
        ctx.font = 'italic 28px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.fillStyle = sel ? '#fff' : 'rgba(255,255,255,0.7)';
        ctx.fillText(it.arena ? it.arena.name : 'RANDOM', r.x + r.w / 2, r.y + r.h + 40);
        ctx.font = '600 15px ' + UI.FONT2;
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillText(it.arena ? it.arena.sub : 'Let fate decide', r.x + r.w / 2, r.y + r.h + 62);
        ctx.restore();
      }
      this.drawMatchup(ctx, 560, t);
    }
    drawMatchup(ctx, y, t) {
      const p = this.picks;
      if (!p.p1 || !p.p2) return;
      UI.portrait(ctx, p.p1, 560, y, 40, t, false);
      UI.portrait(ctx, p.p2, 720, y, 40, t, true);
      UI.title(ctx, 'VS', 640, y + 14, 40);
    }
    drawLevelStep(ctx) {
      const t = this.t, p = this.picks;
      this.menu.draw(ctx);
      if (p.p1) {
        if (this.mode === 'tour') {
          UI.portrait(ctx, p.p1, 640, 590, 46, t, false);
          ctx.font = '700 17px ' + UI.FONT2;
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(255,255,255,0.7)';
          ctx.fillText('Win the bracket as ' + p.p1.name + ' to unlock their ending.', 640, 670);
        } else this.drawMatchup(ctx, 590, t);
      }
    }
  }
  Scenes.Select = Select;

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
      if (!this.done && (t > 3.0 || (t > 0.7 && (I.hit('confirm') || I.click() || I.hit('attack'))))) {
        this.done = true;
        this.then();
      }
    }
    draw(ctx) {
      const t = this.t, a = this.a, b = this.b;
      const sh = this.shake ? (Math.random() - 0.5) * this.shake : 0;
      ctx.save();
      ctx.translate(sh, sh * 0.6);
      // diagonal split
      const ga = ctx.createLinearGradient(0, 0, 700, 720);
      ga.addColorStop(0, a.colors.main);
      ga.addColorStop(1, a.colors.dark);
      ctx.fillStyle = ga;
      ctx.beginPath();
      ctx.moveTo(-40, -40); ctx.lineTo(760, -40); ctx.lineTo(520, 760); ctx.lineTo(-40, 760);
      ctx.closePath();
      ctx.fill();
      const gb = ctx.createLinearGradient(1280, 0, 580, 720);
      gb.addColorStop(0, b.colors.main);
      gb.addColorStop(1, b.colors.dark);
      ctx.fillStyle = gb;
      ctx.beginPath();
      ctx.moveTo(760, -40); ctx.lineTo(1320, -40); ctx.lineTo(1320, 760); ctx.lineTo(520, 760);
      ctx.closePath();
      ctx.fill();
      // speed lines on each half
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      Art.speedLines(ctx, 330, 420, 40, 0.35, '#000', 120);
      Art.speedLines(ctx, 950, 420, 40, 0.35, '#000', 120);
      ctx.restore();
      // kanji watermarks
      ctx.font = '900 300px ' + UI.JP;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      ctx.fillText(a.kanji, 300, 420);
      ctx.fillText(b.kanji, 980, 420);
      FX.draw(ctx, 0);
      this.sa.draw(ctx);
      this.sb.draw(ctx);
      FX.draw(ctx, 1);
      // split line
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(760, -40); ctx.lineTo(520, 760);
      ctx.stroke();
      // names
      const kn = U.ease.outBack(U.clamp((t - 0.25) / 0.4, 0, 1));
      ctx.save();
      ctx.translate(-300 * (1 - kn), 0);
      UI.slant(ctx, -20, 548, 560, 70, 20, 'rgba(0,0,0,0.6)');
      UI.title(ctx, a.name, 40, 600, 58, { align: 'left', grad: [[0, '#fff'], [1, a.colors.light]] });
      ctx.font = '700 17px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff';
      ctx.fillText(a.title.toUpperCase(), 44, 640);
      ctx.restore();
      ctx.save();
      ctx.translate(300 * (1 - kn), 0);
      UI.slant(ctx, 740, 548, 560, 70, 20, 'rgba(0,0,0,0.6)');
      UI.title(ctx, b.name, 1240, 600, 58, { align: 'right', grad: [[0, '#fff'], [1, b.colors.light]] });
      ctx.font = '700 17px ' + UI.FONT2;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff';
      ctx.fillText(b.title.toUpperCase(), 1236, 640);
      ctx.restore();
      // VS
      if (t > 0.5) {
        const k = 1 + 2.5 * Math.max(0, 1 - (t - 0.5) / 0.15);
        ctx.save();
        ctx.translate(640, 380);
        ctx.scale(k, k);
        ctx.rotate(-0.08);
        UI.title(ctx, 'VS', 0, 50, 170, { grad: [[0, '#ffffff'], [0.5, '#ffe27a'], [1, '#ff4a2a']] });
        ctx.restore();
      }
      // round + arena
      UI.slant(ctx, 440, 30, 400, 52, 14, 'rgba(0,0,0,0.65)', 'rgba(255,255,255,0.5)', 1.5);
      UI.title(ctx, this.label, 640, 70, 38, { outer: false, grad: [[0, '#ffffff'], [1, '#ffd36a']] });
      ctx.font = '700 18px ' + UI.FONT2;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText('STAGE: ' + arenaName(this.arena).toUpperCase(), 640, 108);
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
    update(dt) { this.match.update(dt); }
    draw(ctx) { this.match.render(ctx); }
  }
  Scenes.Battle = Battle;

  // =====================================================================
  // BRACKET
  // =====================================================================
  class Bracket {
    constructor(T, last) {
      this.T = T;
      this.t = 0;
      this.last = last || null;
      this.toast = null;
      if (last) this.toast = { text: last.w.name + ' advances!', t: 0, col: last.w.colors.light };
      FX.reset();
      Au().playMusic('menu');
      this.build();
    }
    build() {
      const T = this.T, m = T.current();
      this.m = m;
      let items;
      if (!m) {
        items = [{ label: 'CONTINUE', sub: T.champion.ending ? 'to the champion\'s ending' : '', id: 'champ' }];
      } else if (T.involvesPlayer(m)) {
        items = [{ label: 'FIGHT!', sub: T.roundName(m.r), id: 'fight' }, { label: 'QUIT', sub: 'abandon the tournament', id: 'quit' }];
      } else {
        items = [{ label: 'WATCH', sub: 'spectate this match', id: 'watch' }, { label: 'SKIP', sub: 'simulate the result', id: 'sim' }, { label: 'QUIT', sub: 'back to title', id: 'quit' }];
      }
      this.menu = new UI.Menu(items, { x: 640, y: 612, w: 250, h: 58, gap: 18, horizontal: true, size: 30 });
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
      else if (it.id === 'fight' || it.id === 'watch') Flow.tourMatch(T, this.m);
      else if (it.id === 'sim') {
        const m = this.m;
        T.simulate(m);
        Au().play('clash');
        this.toast = { text: m.w.name + ' defeats ' + (m.w === m.a ? m.b : m.a).name + '!', t: 0, col: m.w.colors.light };
        this.last = m;
        this.build();
        if (T.done()) Au().play('cheer');
      } else if (it.id === 'champ') Flow.champion(T);
    }
    draw(ctx) {
      const T = this.T, t = this.t;
      Scenes.bg(ctx, t, { c0: '#1e0a26', c1: '#0a1630', g0: '255,180,80', g1: '140,120,255' });
      header(ctx, 'TOURNAMENT OF LEGENDS', T.player ? (T.eliminated ? 'You were eliminated — the tournament goes on' : 'Fighting as ' + T.player.name) : 'Spectating');
      T.draw(ctx, t, this.m);
      if (T.champion) {
        const k = U.ease.outBack(Math.min(1, t / 0.6));
        ctx.save();
        ctx.translate(640, 520);
        ctx.scale(k, k);
        UI.title(ctx, T.champion.name + ' IS CHAMPION!', 0, 0, 46, { grad: [[0, '#ffffff'], [0.5, T.champion.colors.light], [1, T.champion.colors.main]] });
        ctx.restore();
      } else if (this.m) {
        ctx.font = '700 18px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillText('NEXT: ' + this.m.a.name + '  vs  ' + this.m.b.name + '   ·   ' + T.roundName(this.m.r) + '   ·   ' + arenaName(T.arenaFor(this.m)), 640, 575);
      }
      if (this.toast) {
        const a = Math.min(1, this.toast.t * 4) * Math.min(1, (3 - this.toast.t) * 2);
        ctx.globalAlpha = a;
        UI.slant(ctx, 440, 120, 400, 40, 12, 'rgba(0,0,0,0.7)');
        ctx.font = 'italic 24px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.fillStyle = this.toast.col;
        ctx.fillText(this.toast.text, 640, 148);
        ctx.globalAlpha = 1;
      }
      this.menu.draw(ctx);
      UI.drawMute(ctx);
    }
  }
  Scenes.Bracket = Bracket;

  // =====================================================================
  // ENDING (cutscene wrapper) and champion card for endless shadows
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
      Scenes.bg(ctx, t, { c0: d.colors.dark, g0: d.style.glowRGB, g1: d.style.glowRGB });
      FX.draw(ctx, 0);
      this.sc.draw(ctx);
      FX.draw(ctx, 1);
      UI.title(ctx, 'CHAMPION', 80, 220, 90, { align: 'left', grad: [[0, '#fff'], [1, d.colors.main]] });
      UI.title(ctx, d.name, 84, 300, 54, { align: 'left', outer: false, grad: [[0, '#fff'], [1, d.colors.light]] });
      ctx.font = '600 20px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      wrap(ctx, d.shadow ? 'The echo has claimed the crown... The true champion\'s story stays untold. Win the tournament yourself to see what happens next!' : d.name + ' has no ending yet. Their story will be written soon...', 84, 360, 560, 28);
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4);
      ctx.font = '700 20px ' + UI.FONT2;
      ctx.fillStyle = '#fff';
      ctx.fillText(SL.Input.touchMode ? 'TAP TO CONTINUE' : 'PRESS ENTER', 84, 520);
      ctx.globalAlpha = 1;
      UI.drawMute(ctx);
    }
  }
  Scenes.ChampionCard = ChampionCard;

  // =====================================================================
  // GALLERY
  // =====================================================================
  class Gallery {
    constructor() {
      this.t = 0;
      this.cur = 0;
      this.list = SL.Roster.filter((d) => d.ending);
      this.msg = null;
      Au().playMusic('menu');
    }
    rect(i) {
      const n = this.list.length, w = 330, h = 360, gap = 40, total = n * w + (n - 1) * gap;
      return { x: 640 - total / 2 + i * (w + gap), y: 170, w, h };
    }
    open(i) {
      const d = this.list[i];
      if (!SL.Endings.has(d.ending.id)) {
        Au().play('back');
        this.msg = { text: 'Crown ' + d.name + ' tournament champion to unlock this ending', t: 0 };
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
      header(ctx, 'ENDINGS GALLERY', SL.Endings.all().length + ' / ' + this.list.length + ' unlocked');
      for (let i = 0; i < this.list.length; i++) {
        const d = this.list[i], r = this.rect(i), sel = i === this.cur, un = SL.Endings.has(d.ending.id);
        ctx.save();
        ctx.translate(0, sel ? -8 : 0);
        if (sel) UI.slant(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 22, '#fff');
        const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
        g.addColorStop(0, un ? d.colors.main : '#2a2a34');
        g.addColorStop(1, un ? d.colors.dark : '#0c0c12');
        UI.slant(ctx, r.x, r.y, r.w, r.h, 20, g);
        ctx.globalAlpha = un ? 1 : 0.35;
        UI.portrait(ctx, d, r.x + r.w / 2, r.y + 120, 78, t, false);
        ctx.globalAlpha = 1;
        ctx.font = 'italic 34px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.fillText(d.name, r.x + r.w / 2, r.y + 248);
        ctx.font = '700 18px ' + UI.FONT2;
        ctx.fillStyle = un ? d.colors.light : 'rgba(255,255,255,0.45)';
        ctx.fillText(un ? '“' + d.ending.title + '”' : '?  ?  ?', r.x + r.w / 2, r.y + 282);
        ctx.font = '700 15px ' + UI.FONT2;
        ctx.fillStyle = un ? '#ffe9a8' : 'rgba(255,255,255,0.4)';
        ctx.fillText(un ? '▶ WATCH ENDING' : '🔒 LOCKED', r.x + r.w / 2, r.y + 330);
        ctx.restore();
      }
      if (this.msg) {
        ctx.globalAlpha = Math.min(1, (2.5 - this.msg.t) * 2);
        UI.slant(ctx, 300, 580, 680, 44, 12, 'rgba(0,0,0,0.75)');
        ctx.font = '700 19px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd36a';
        ctx.fillText(this.msg.text, 640, 609);
        ctx.globalAlpha = 1;
      }
      this.backRect = backHint(ctx);
      UI.drawMute(ctx);
    }
  }
  Scenes.Gallery = Gallery;

  // =====================================================================
  // HOW TO PLAY
  // =====================================================================
  class HowTo {
    constructor() {
      this.t = 0;
      this.tab = 0; // 0 = basics, 1.. = fighters
      this.tabs = ['BASICS'].concat(SL.Roster.map((d) => d.name));
    }
    tabRect(i) { return { x: 40 + i * 200, y: 128, w: 186, h: 42 }; }
    update(dt) {
      this.t += dt;
      const I = In();
      UI.muteClick();
      if (backPressed(this.backRect)) { Au().play('back'); go(new Title()); return; }
      const n = this.tabs.length;
      if (I.hit('mLeft')) { this.tab = (this.tab - 1 + n) % n; Au().play('ui'); }
      if (I.hit('mRight') || I.hit('confirm')) { this.tab = (this.tab + 1) % n; Au().play('ui'); }
      if (I.mouse.clicked) {
        for (let i = 0; i < n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.tabRect(i))) { I.mouse.clicked = false; this.tab = i; Au().play('ui'); }
      }
    }
    draw(ctx) {
      const t = this.t;
      const d = this.tab > 0 ? SL.Roster[this.tab - 1] : null;
      Scenes.bg(ctx, t, d ? { c0: d.colors.dark, g0: d.style.glowRGB } : {});
      header(ctx, 'HOW TO PLAY', '◀ ▶ to switch pages');
      for (let i = 0; i < this.tabs.length; i++) {
        const r = this.tabRect(i), sel = i === this.tab;
        UI.slant(ctx, r.x, r.y, r.w, r.h, 10, sel ? '#fff' : 'rgba(0,0,0,0.5)', 'rgba(255,255,255,0.4)', 1.2);
        ctx.font = 'italic 24px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.fillStyle = sel ? '#1a0a20' : '#fff';
        ctx.fillText(this.tabs[i], r.x + r.w / 2, r.y + 30);
      }
      if (!d) this.drawBasics(ctx);
      else this.drawFighter(ctx, d);
      this.backRect = backHint(ctx);
      UI.drawMute(ctx);
    }
    drawBasics(ctx) {
      Scenes.drawControls(ctx, 640, 200, 1);
      const tips = [
        ['COMBOS', 'Tap ATTACK up to three times for a combo. The 3rd hit launches. Cancel attacks into abilities, dashes or jumps.'],
        ['DEFENSE', 'Hold DOWN on the ground to block (you take a little chip damage). DASH has brief invincibility — dodge straight through attacks.'],
        ['ABILITIES', 'Every fighter has five unique abilities on separate cooldowns. Some work in the air, some only on the ground.'],
        ['ULTIMATE', 'Once your health drops to 50% or less the ULT icon lights up. Unleash a cinematic ultimate — but only ONCE per match!'],
        ['ELEMENTS', 'Fire BURNS over time. Ice CHILLS (slows) and can FREEZE — hit a frozen foe to SHATTER the ice for bonus damage.'],
        ['ARENAS', 'Arenas are huge, with floating platforms. Press DOWN + JUMP to drop through. Smash foes into walls for a WALL SPLAT.'],
      ];
      ctx.textAlign = 'left';
      tips.forEach(function (tp, i) {
        const col = i % 2, row = Math.floor(i / 2);
        const x = 70 + col * 590, y = 330 + row * 112;
        UI.slant(ctx, x - 16, y - 34, 560, 100, 14, 'rgba(0,0,0,0.45)', 'rgba(255,255,255,0.15)', 1);
        ctx.font = 'italic 26px ' + UI.FONT;
        ctx.fillStyle = '#ffd36a';
        ctx.fillText(tp[0], x, y - 4);
        ctx.font = '600 16px ' + UI.FONT2;
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        wrap(ctx, tp[1], x, y + 20, 520, 19);
      });
    }
    drawFighter(ctx, d) {
      const t = this.t;
      UI.portrait(ctx, d, 120, 250, 60, t, false);
      UI.title(ctx, d.name, 200, 250, 56, { align: 'left', grad: [[0, '#fff'], [1, d.colors.light]] });
      ctx.font = '700 18px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = d.colors.light;
      ctx.fillText(d.title.toUpperCase(), 204, 280);
      const keys = ['K / 1', 'L / 2', 'U / 3', 'I / 4', 'O / 5'];
      const rows = d.abilities.map((a, i) => ({ a, key: keys[i] })).concat([{ a: d.ultimate, key: 'SPACE', ult: true }]);
      rows.forEach(function (r, i) {
        const col = i % 2, row = Math.floor(i / 2);
        const x = 60 + col * 600, y = 340 + row * 112;
        UI.slant(ctx, x - 14, y - 22, 580, 100, 14, r.ult ? 'rgba(80,50,0,0.5)' : 'rgba(0,0,0,0.45)', r.ult ? 'rgba(255,210,100,0.6)' : 'rgba(255,255,255,0.15)', 1.2);
        abilityIcon(ctx, d, r.a, x + 26, y + 26, 46, true);
        ctx.textAlign = 'left';
        ctx.font = 'italic 25px ' + UI.FONT;
        ctx.fillStyle = r.ult ? '#ffd36a' : '#fff';
        ctx.fillText(r.a.name + (r.ult ? '  ' + r.a.kanji : ''), x + 62, y + 10);
        ctx.font = '700 13px ' + UI.FONT2;
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillText('[' + r.key + ']' + (r.ult ? '  ULTIMATE · ONCE PER MATCH' : '  COOLDOWN ' + r.a.cd + 's'), x + 62, y + 28);
        ctx.font = '500 15px ' + UI.FONT2;
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        wrap(ctx, r.a.desc || '', x + 62, y + 48, 490, 17);
      });
    }
  }
  Scenes.HowTo = HowTo;

  // =====================================================================
  // FLOW: how the scenes chain together
  // =====================================================================
  const Flow = (SL.Flow = {
    quick(p1, p2, arena, level) {
      const start = () => go(new Versus(p1, p2, 'QUICK BATTLE', arena, () => go(new Battle({
        a: p1, b: p2, arena, humans: [true, false], levels: ['normal', level], mode: 'quick', label: 'ROUND 1',
        onEnd(r) {
          if (r.action === 'rematch' || r.action === 'restart') start();
          else if (r.action === 'select') go(new Select('quick'));
          else go(new Title());
        },
      }))));
      start();
    },
    watch(a, b, arena) {
      const start = () => go(new Versus(a, b, 'EXHIBITION', arena, () => go(new Battle({
        a, b, arena, humans: [false, false], levels: ['showcase', 'showcase'], mode: 'watch', label: 'EXHIBITION',
        onEnd(r) {
          if (r.action === 'rematch' || r.action === 'restart') start();
          else if (r.action === 'select') go(new Select('watch'));
          else go(new Title());
        },
      }))));
      start();
    },
    tournament(p1, level) {
      const T = new SL.Tournament({ player: p1, level });
      go(new Bracket(T));
    },
    tourMatch(T, m) {
      const human = T.involvesPlayer(m);
      let a = m.a, b = m.b;
      if (human && T.isPlayer(b)) { a = m.b; b = m.a; }
      const label = T.roundName(m.r), arena = T.arenaFor(m);
      const start = () => go(new Versus(a, b, label, arena, () => go(new Battle({
        a, b, arena, label, mode: 'tournament',
        humans: [human, false],
        levels: human ? ['normal', T.level] : ['showcase', 'showcase'],
        onEnd(r) {
          if (r.action === 'retry' || r.action === 'restart') start();
          else if (r.action === 'menu') go(new Title());
          else if (r.action === 'skip') { T.simulate(m); go(new Bracket(T, m)); }
          else { T.record(m, r.winner, { hp: r.match ? Math.round(r.match.winner.hp) : 0 }); go(new Bracket(T, m)); }
        },
      }))));
      start();
    },
    champion(T) {
      const c = T.champion;
      if (c.ending) go(new Ending(c.ending, () => go(new Title())));
      else go(new ChampionCard(c, () => go(new Title())));
    },
  });
})();
