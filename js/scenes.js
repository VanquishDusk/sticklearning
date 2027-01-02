/* Stick Legends — screens and game flow. Mostly a spectator simulation: the tournament draws eight
   fighters from SL.Roster and the CPUs fight it out. PLAY puts you in the bracket as one of them. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, UI = SL.UI, Dd = SL.Doodle;
  const INK = Dd.INK;
  const Au = () => SL.Audio;
  const In = () => SL.Input;
  const go = (s) => SL.Game.go(s);

  const Scenes = (SL.Scenes = {});

  // ---------------- shared bits ----------------
  /** the page behind everything (js/doodle.js draws it): o.c0 is the page's colour */
  Scenes.bg = function (ctx, t, o) { Dd.page(ctx, t, o); };
  function header(ctx, title, sub, o) { Dd.header(ctx, title, sub, o); }
  const REEL = { Bet: 'PLEDGE', Bracket: 'BRACKET', Gallery: 'ENDINGS', Settings: 'SETTINGS', Fighters: 'MODEL SHEETS', PlaySelect: 'CASTING', Pick: 'CASTING', Arcade: 'ARCADE', BossSelect: 'BOSSES', Missions: 'MISSIONS', PlayResult: 'THE END', NewChallenger: 'NEW CHALLENGER', SkinWon: 'NEW SKIN', ChampionCard: 'THE END' };
  /** the timeline along the bottom, and the speaker */
  const chrome = (Scenes.chrome = function (ctx, sc) { Dd.timeline(ctx, sc.t || 0, 'SCENE: ' + (REEL[sc.constructor.name] || 'STICK LEGENDS')); UI.drawMute(ctx); });
  function backHint(ctx) {
    return UI.hint(ctx, SL.Input.touchMode ? '◀ BACK' : '[ESC] BACK', 30, 688);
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
    Dd.panel(ctx, -s / 2, -s / 2, s, s, 5, ult ? inkCol(def) : '#fff', INK, 2.5);
    ctx.fillStyle = ctx.strokeStyle = ult ? '#fff' : inkCol(def);
    if (ab.icon) ab.icon(ctx, s * 0.62);
    ctx.restore();
  }
  /** a little red 'YOUR PICK' tab (the fighter you bet on) */
  function betTag(ctx, x, y, t, text) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.06 + Math.sin(t * 5) * 0.02);
    Dd.panel(ctx, -66, -18, 132, 32, 8, '#e3131c', INK, 2.5);
    Dd.title(ctx, text || 'YOUR PICK', 0, 8, 22, { color: '#fff', outer: false });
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
      const T = this.t, act = pose || !this.live ? null : this.perform(dt);
      if (act) pose = act;
      SL.copyPose(this.tmp, pose || (this.def.poses && this.def.poses.idle) || SL.POSES.idle);
      const b = Math.sin(T * 3.2);
      this.tmp[0] += b * 0.03;
      this.tmp[1] -= b * 0.02;
      this.tmp[3] += b * 0.06;
      this.tmp[5] += b * 0.06;
      this.tmp[7] -= (b + 1) * 0.05;
      this.tmp[9] -= (b + 1) * 0.05;
      this.p.set(this.tmp, act ? 60 : 10);
      this.p.place(x + (act ? facing * this.push : 0), y, facing, true);
      this.p.glow = 0.3;
      this.p.update(dt);
      if (this.def.ambient && !this.quiet) {
        try { this.def.ambient(this, dt); } catch (e) { /* cosmetic */ }
      }
    }
    /** every few seconds they run through their own string (this.live) */
    perform(dt) {
      const C = this.def.combo, G = this.skins || (this.skins = []);
      for (const g of G) g.t += dt; while (G.length && G[0].t > 0.55) G.shift();
      if (!C || !C.length) return null;
      this.at2 = (this.at2 === undefined ? 1.1 : this.at2) - dt;
      if (this.at2 > 0) { this.push = 0; return null; }
      let t = -this.at2, i = 0; const D2 = (c) => Math.min(0.6, c.cancel ? c.cancel + 0.1 : c.dur || 0.4) * 1.5;
      while (i < C.length && t > D2(C[i])) { t -= D2(C[i]); i++; }
      if (i >= C.length) { this.at2 = 2.6; this.push = 0; return null; }
      const k = C[i].keys; if (!k || !k.length || !k.every((q) => q[1] && q[1].length)) return null;
      this.push = Math.min(40, (i + Math.min(1, t * 3)) * 13);
      this.gt = (this.gt || 0) - dt; if (this.gt <= 0) { this.gt = 0.075; if (G.length < 9) G.push({ J: SL.snapJ(this.p.J), t: 0 }); }
      return SL.samplePose(k, t / 1.5, this.tmp2 || (this.tmp2 = new Array(SL.NP)));
    }
    draw(ctx) {
      if (this.skins && !(this.def.style && (this.def.style.sil || this.def.style.bodyless))) for (const g of this.skins) SL.drawSil(ctx, g.J, this.def.colors.main, 6, 0.2 * (1 - g.t / 0.55), false);
      this.p.draw(ctx);
    }
  }
  Scenes.Showcase = Showcase;

  // =====================================================================
  // TITLE
  // =====================================================================
  class Title {
    constructor() {
      this.t = 0;
      this.ready = !!SL.Game.started;
      this.showFull = true; // the FULLSCREEN button (js/ui.js) answers presses on this screen
      this.fullT = 0;
      this.owed = SL.Unlocks.owed(); // earned already, never handed over: they get their reveal now
      const r = SL.Unlocks.available(), nLock = SL.Unlocks.locked().length;
      // one of them against everybody, and a new one every few seconds
      this.pool = U.shuffle(r.slice());
      this.pi = 0;
      this.cyc = 0;
      this.star = this.pool[0];
      this.brawl = new Dd.Brawl({ x0: 545, x1: 1250, y: GROUND, s: 0.86, hs: 1.22, n: 7, cols: [INK, INK], arms: 0.4, hero: SL.Skins.forPlay(this.star), left: 0.4, onLand: () => { this.shake = 9; } });
      // the I in STICK is a stickman
      this.eye = new SL.Puppet({ style: { color: INK, colorBack: INK, glowRGB: '0,0,0', width: 9.4 }, poses: {} }, 1);
      const n = SL.Endings.all().length, total = r.filter((d) => d.ending).length;
      const keys = SL.Play.hasKeyboard();
      this.menu = new UI.Menu([
        { label: 'START TOURNAMENT', sub: Math.min(r.length, SL.TOURNEY_SIZE || 8) + ' of ' + r.length + ' fighters · drawn at random', id: 'tour' },
        { label: 'PLAY', sub: SL.Play.isTouch() ? 'Pick a stickman and fight · touch controls' : 'Pick a stickman and fight on the keyboard', id: 'play', disabled: !keys },
        { label: 'MISSIONS', sub: keys ? 'Bosses · Chaos Run · Last Stand · The Mixup' : 'Needs a keyboard · computer only', id: 'missions', disabled: !keys },
        ...(SL.Story && SL.Story.tag ? [{ label: 'STORY', sub: keys ? SL.Story.tag() : 'Needs a keyboard · computer only', id: 'story', disabled: !keys }] : []),
        { label: 'TRAINING', sub: 'Learn a fighter · nothing counts', id: 'training', disabled: !keys },
        { label: 'FIGHTERS', sub: 'Bios, abilities & ultimates' + (nLock ? ' · ' + nLock + ' locked' : ''), id: 'fighters' },
        { label: 'ENDINGS', sub: n + ' / ' + total + ' unlocked', id: 'gallery' },
        { label: 'SETTINGS', sub: 'Show or hide HUD icons & battle text', id: 'settings' },
      ], { x: 40, y: 266, w: 452, h: 42, gap: 3, size: 31, align: 'left' });
      // (eight fit at full size, and ARCADE adds itself later)
      const rows = this.menu.items.length + (SL.OV && SL.OV.Arcade ? 1 : 0); if (rows > 8) { this.menu.h = Math.floor(360 / rows) - 3; this.menu.size = 28; }
      this.menu.bare = true;
      FX.reset();
      if (this.ready) Au().playMusic('menu');
    }
    update(dt) {
      this.t += dt;
      const I = In();
      if (this.ready && SL.Debug && SL.Debug.title()) return;
      UI.muteClick();
      this.fullT = Math.max(0, this.fullT - dt);
      this.shake = Math.max(0, (this.shake || 0) - dt * 40);
      this.cyc += dt;
      if (this.cyc > 11) { this.cyc = 0; this.star = this.pool[++this.pi % this.pool.length]; this.brawl.star(SL.Skins.forPlay(this.star)); }
      this.brawl.update(dt);
      const a = this.t % 6, k = this.eye; k.set(a > 4.9 ? (Math.floor(a * 5) % 2 ? WAVE : WAVE2) : IPOSE, 18); k.place(0, 0, 1, true); k.update(dt);
      FX.update(dt);
      if (!this.ready) {
        if (I.anyKey || I.mouse.clicked) {
          this.ready = true;
          SL.Game.started = true;
          I.mouse.clicked = false;
          for (const q in I.pressed) delete I.pressed[q];
          Au().init();
          Au().play('select');
          Au().playMusic('menu');
        }
        return;
      }
      if (this.owed.length) { const L = this.owed; this.owed = []; Flow.reveal(L, () => go(new Title())); return; }
      if (SL.DitherBox && SL.DitherBox.title(this, dt)) return; // there's a box. There's somebody in it
      // (you can poke the ones in the fight)
      if (I.mouse.clicked && I.mouse.x > 520 && this.brawl.poke(I.mouse.x, I.mouse.y)) { I.mouse.clicked = false; Au().play('punch'); }
      const it = this.menu.update(dt);
      if (!it) return;
      if (it.id === 'tour') Flow.tournament();
      else if (it.id === 'play') go(new PlaySelect());
      else if (it.id === 'missions') go(new Missions());
      else if (it.id === 'story') go(new Scenes.Story());
      else if (it.id === 'training') go(new PlaySelect({ train: true }));
      else if (it.id === 'fighters') go(new Fighters());
      else if (it.id === 'gallery') go(new Gallery());
      else if (it.id === 'settings') go(new Settings());
    }
    logo(ctx) {
      const t = this.t, k = U.ease.outBack(Math.min(1, t / 0.45)), sz = 156, x = 48, y = 146;
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.025); ctx.translate(-x, -y);
      Dd.slab(ctx, x - 8, y + 9, 470, 13, Dd.RED, t / 0.4);
      // S T (him) C K
      const wd = 1.34; let cx = x; const put = (c) => { Dd.title(ctx, c, cx, y, sz, { align: 'left', wide: wd, outer: false }); cx += Dd.width(c, sz, wd) + 1.95 * 0.085 * sz * wd; };
      put('S'); put('T'); const e = this.eye; e.scale = 1.02; e.place(cx + 12, y + 3, 1, true); e.solve(0); SL.drawSil(ctx, e.J, INK, 13.5, 1, false); cx += 50; put('C'); put('K');
      Dd.title(ctx, 'LEGENDS', x + 2, y + 92, 82, { align: 'left', wide: 1.5, outer: false });
      ctx.restore();
    }
    draw(ctx) {
      const t = this.t, d = this.star, sh = this.shake ? (Math.random() - 0.5) * this.shake : 0, in2 = U.ease.out(U.clamp((this.cyc - 0.25) / 0.35, 0, 1)) * (1 - U.clamp((this.cyc - 10.6) / 0.3, 0, 1));
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 1280, 720);
      ctx.save(); ctx.translate(0, sh);
      // whoever's taking them all on: their colour, their character, their name
      ctx.save(); ctx.translate((1 - in2) * 90, 0); ctx.globalAlpha = in2;
      ctx.save(); ctx.globalAlpha = in2 * 0.13; ctx.font = '900 430px ' + UI.JP; ctx.textAlign = 'center'; ctx.fillStyle = d.colors.main; ctx.fillText(String(d.kanji || '').slice(0, 1), 930, 560); ctx.restore();
      Dd.slab(ctx, 700, 142, 500, 12, d.colors.main, in2);
      let ns = 84; while (ns > 40 && Dd.width(d.name, ns) > 560) ns -= 4;
      Dd.title(ctx, d.name, 1240, 135, ns, { align: 'right', color: d.colors.main });
      ctx.font = '700 17px ' + UI.FONT2; ctx.textAlign = 'right'; ctx.fillStyle = INK; ctx.fillText(String(d.title).toUpperCase() + '  VS  EVERYBODY', 1238, 180);
      ctx.restore();
      this.brawl.draw(ctx);
      ctx.restore();
      // the floor is the timeline
      ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(0, 730); ctx.lineTo(0, GROUND + 3); for (let i = 1; i <= 32; i++) ctx.lineTo(i * 40, GROUND + 2 + Dd.rnd(i, 5) * 1.6 + Dd.rnd(i, Dd.boil()) * 0.8); ctx.lineTo(1280, 730); ctx.closePath(); ctx.fill();
      if (SL.DitherBox && this.ready) SL.DitherBox.drawTitle(ctx, t);
      this.layers(ctx, t);
      this.logo(ctx);
      if (!this.ready) {
        const p = 1 + 0.03 * Math.sin(t * 5);
        ctx.save(); ctx.translate(262, 420); ctx.scale(p, p); Dd.slab(ctx, -196, -46, 400, 100, INK); Dd.slab(ctx, -204, -54, 400, 100, Dd.RED);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-158, -30); ctx.lineTo(-158, 24); ctx.lineTo(-108, -3); ctx.closePath(); ctx.fill();
        Dd.title(ctx, 'PLAY', 30, 26, 80, { color: '#ffffff', outer: false, wide: 1.15 }); ctx.restore();
        ctx.font = '700 18px ' + UI.FONT2; ctx.textAlign = 'left'; ctx.fillStyle = '#6d6d74'; ctx.fillText((SL.Input.touchMode ? 'TAP ANYWHERE' : 'CLICK OR PRESS ANY KEY') + '  ·  best with sound on ♪', 62, 512);
      } else this.menu.draw(ctx);
      UI.Full.draw(ctx, t, Math.sin(Math.min(1, this.fullT / 0.25) * Math.PI));
      UI.drawMute(ctx);
    }
    /** the layers under the floor: the fighters, the ink, the blood */
    layers(ctx, t) {
      const y0 = GROUND + 12, fw = 12, x0 = 132, n = 96, f = Math.floor(t * 12) % n, R = SL.Unlocks.available(), nl = SL.Unlocks.locked().length, rows = ['FIGHTERS', 'INK', 'BLOOD'];
      ctx.save(); ctx.font = '10px ' + UI.PIXEL; ctx.textBaseline = 'middle';
      rows.forEach((nm, r) => {
        const y = y0 + r * 19; ctx.textAlign = 'left'; ctx.fillStyle = r === 2 ? Dd.RED : '#ffffff'; ctx.fillText(nm, 40, y + 8); ctx.fillStyle = r === 2 ? Dd.RED : '#8a8a93'; ctx.fillRect(22, y + 4, 8, 8);
        for (let i = 0; i < n; i++) {
          ctx.fillStyle = r === 0 ? R[Math.floor((i / n) * R.length)].colors.main : i % 5 === 4 ? '#34343b' : '#26262c'; ctx.fillRect(x0 + i * fw, y, fw - 1.5, 16);
          if (r && Dd.rnd(i, r * 31 + 7) > (r === 1 ? 0.35 : 0.72)) { ctx.fillStyle = r === 2 ? Dd.RED : '#ffffff'; ctx.beginPath(); ctx.arc(x0 + i * fw + 5, y + 9, 3, 0, Math.PI * 2); ctx.fill(); }
        }
      });
      ctx.fillStyle = Dd.RED; ctx.fillRect(x0 + f * fw + 4, y0 - 6, 2.5, 66); ctx.fillRect(x0 + f * fw - 1, y0 - 9, 12, 8);
      ctx.fillStyle = '#9b9ba4'; ctx.fillText(R.length + ' FIGHTERS' + (nl ? ' · ' + nl + ' STILL TO UNLOCK' : ''), 40, y0 + 65); ctx.textAlign = 'right'; ctx.fillText('KOS ' + String(this.brawl.kos).padStart(3, '0') + '   F' + String(f + 1).padStart(3, '0') + '   12 FPS', 1262, y0 + 65);
      ctx.restore();
    }
  }
  const GROUND = 636, IPOSE = SL.P(0, 0, 0.5, 0.25, -0.5, -0.25, 0.26, -0.05, -0.26, 0.05), WAVE = SL.P(0, 0.05, 2.6, 0.5, -0.5, -0.25, 0.26, -0.05, -0.26, 0.05), WAVE2 = SL.P(0, 0.05, 2.6, -0.2, -0.5, -0.25, 0.26, -0.05, -0.26, 0.05);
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
        const st = s.def.style || {};
        // a fat white cut-out behind each of them, and a hard ink shadow off to the side
        if (!st.sil && !st.bodyless) { ctx.save(); ctx.translate(s === this.sa ? -16 : 16, 10); SL.drawSil(ctx, s.p.J, INK, 19, 1, false); ctx.restore(); SL.drawSil(ctx, s.p.J, '#ffffff', 19, 1, false); }
        else for (let i = 0; i < 8; i++) { ctx.save(); ctx.translate(Math.cos(i * Math.PI / 4) * 12, Math.sin(i * Math.PI / 4) * 12); s.p.draw(ctx, { sil: '#ffffff' }); ctx.restore(); }
        s.draw(ctx);
      }
      FX.draw(ctx, 1);
      // the page is torn down the middle
      ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(768, -40);
      for (let i = 1; i <= 16; i++) ctx.lineTo(768 - i * 15 + Dd.rnd(i, 3) * 11, -40 + i * 50);
      for (let i = 16; i >= 0; i--) ctx.lineTo(750 - i * 15 + Dd.rnd(i, 8) * 11, -40 + i * 50);
      ctx.closePath(); ctx.fill();
      const kn = U.ease.outBack(U.clamp((t - 0.25) / 0.4, 0, 1));
      ctx.save();
      ctx.translate(-300 * (1 - kn), 0);
      Dd.slab(ctx, -20, 556, 590, 112, '#ffffff'); Dd.slab(ctx, -30, 544, 580, 112, INK);
      let na = 68; while (na > 30 && Dd.width(a.name, na) > 470) na -= 2;
      Dd.title(ctx, a.name, 40, 616, na, { align: 'left', color: a.colors.main });
      ctx.font = '700 17px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(a.title.toUpperCase(), 44, 643);
      if (this.bet === a) betTag(ctx, 430, 540, t);
      if (this.you === a) betTag(ctx, 430, 540, t, this.chaos ? 'YOU?!' : 'YOU');
      ctx.restore();
      ctx.save();
      ctx.translate(300 * (1 - kn), 0);
      ctx.save(); ctx.translate(1280, 0); ctx.scale(-1, 1); Dd.slab(ctx, -20, 556, 590, 112, '#ffffff'); Dd.slab(ctx, -30, 544, 580, 112, INK); ctx.restore();
      let nb = 68; while (nb > 30 && Dd.width(b.name, nb) > 470) nb -= 2;
      Dd.title(ctx, b.name, 1240, 616, nb, { align: 'right', color: b.colors.main });
      ctx.font = '700 17px ' + UI.FONT2;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(b.title.toUpperCase(), 1236, 643);
      if (this.bet === b) betTag(ctx, 850, 540, t);
      ctx.restore();
      if (t > 0.5) {
        const k = 1 + 2.5 * Math.max(0, 1 - (t - 0.5) / 0.15);
        ctx.save();
        ctx.translate(640, 380);
        ctx.scale(k, k);
        ctx.rotate(-0.08);
        Dd.title(ctx, 'VS', 0, 60, 200, { color: Dd.RED });
        ctx.restore();
      }
      Dd.panel(ctx, 440, 30, 400, 52, 14, '#fff', INK, 3);
      Dd.title(ctx, this.label, 640, 70, 38, { outer: false });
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
      // (the training room can run slower than life)
      m.update(m.room && !m.paused && !m.room.open ? dt * m.room.o.speed : dt);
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
        Dd.panel(ctx, r.x, r.y + lift, r.w, r.h, 12, '#fff', on || picked ? inkCol(d) : INK, on || picked ? 4 : 2);
        ctx.fillStyle = d.colors.main;
        ctx.fillRect(r.x + 22, r.y + lift + 10, r.w - 44, 5);
        floorShadow(ctx, x, r.y + lift + 170, 50);
        this.shows[i].draw(ctx);
        ctx.font = '' + (d.name.length > 9 ? 24 : 30) + 'px ' + UI.HAND;
        ctx.textAlign = 'center';
        ctx.fillStyle = inkCol(d);
        ctx.fillText(d.name, x, r.y + lift + 199);
        ctx.font = '700 13px ' + UI.FONT2;
        ctx.fillStyle = '#83838b';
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
        Dd.panel(ctx, -100, -26, 200, 52, 10, '#e3131c', INK, 3);
        Dd.title(ctx, 'YOUR PICK', 0, 15, 36, { color: '#fff' });
        ctx.restore();
      }
      // or no bet at all
      const nr = this.noRect, non = this.sel === n;
      Dd.panel(ctx, nr.x, nr.y, nr.w, nr.h, 10, non ? INK : '#fff', INK, 2.5);
      ctx.font = '26px ' + UI.HAND;
      ctx.textAlign = 'center';
      ctx.fillStyle = non ? '#fff' : INK;
      ctx.fillText('NO PLEDGE', nr.x + nr.w / 2, nr.y + 32);
      const S = SL.Unlocks.stats();
      ctx.font = '700 15px ' + UI.FONT2;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#6d6d74';
      ctx.fillText('PLEDGES KEPT  ' + (S.betWins || 0) + ' / ' + (S.bets || 0) + (SL.Unlocks.locked().length ? '   ·   a good pledge can unlock a fighter' : ''), 1250, 646);
      this.backRect = backHint(ctx);
      chrome(ctx, this);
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
      if (P && m && (m.a === P.you || m.b === P.you)) return m.w === P.you ? { text: 'You win! On to the next round.', t: 0, col: '#2a9d4b' } : { text: 'You\'re out of the tournament!', t: 0, col: '#e3131c' };
      const b = this.T.bet;
      if (!b || !m || m.w === b || (m.a !== b && m.b !== b)) return null;
      return { text: b.name + ' is out! Your pledge falls.', t: 0, col: '#e3131c' };
    }
    /** how the bet went: still alive, out in some round, or the champion */
    betLine() {
      const T = this.T;
      if (T.play) {
        const y = T.play.you;
        if (T.champion === y) return { text: 'CHAMPION!', col: '#2a9d4b', d: y, who: 'YOU' };
        for (const round of T.rounds) for (const m of round) if (m.w && m.w !== y && (m.a === y || m.b === y)) return { text: 'OUT IN THE ' + T.roundName(m.r), col: '#e3131c', d: y, lost: true, who: 'YOU' };
        return { text: 'STILL IN IT', col: INK, d: y, who: 'YOU' };
      }
      const b = T.bet;
      if (!b) return null;
      if (T.champion === b) return { text: 'YOUR PLEDGE WINS!', col: '#2a9d4b', d: b };
      for (const round of T.rounds) for (const m of round) if (m.w && m.w !== b && (m.a === b || m.b === b)) return { text: 'OUT IN THE ' + T.roundName(m.r), col: '#e3131c', d: b, lost: true };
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
        ctx.fillStyle = '#83838b';
        ctx.fillText('PLAY MODE · ' + T.play.level.toUpperCase() + ' CPUs' + (T.play.chaos ? ' · CHAOS RUN' : '') + (T.play.last ? ' · LAST STAND (' + Math.round(T.play.hp * 100) + '% HEALTH)' : '') + (T.play.mix ? ' · THE MIXUP' : '') + (T.play.kur ? ' · THE RIFT' : ''), 1250, 77);
      } else if (!SL.Unlocks.clean(T)) {
        // a match was skipped: the run can't earn unlocks any more
        SL.drawCancel(ctx, 1240, 72, 13);
        ctx.font = '700 14px ' + UI.FONT2;
        ctx.textAlign = 'right';
        ctx.fillStyle = '#e3131c';
        ctx.fillText('MATCH SKIPPED · NO UNLOCKS THIS TOURNAMENT', 1218, 77);
      }
      // your pick, top right
      const bl = this.betLine();
      if (bl) {
        const x = 960, y = 92;
        Dd.panel(ctx, x, y, 286, 44, 10, '#fff', bl.lost ? '#a0a0a8' : INK, 2.5);
        ctx.globalAlpha = bl.lost ? 0.5 : 1;
        UI.portrait(ctx, bl.d, x + 28, y + 22, 15, t, false);
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
        ctx.font = '700 12px ' + UI.FONT2;
        ctx.fillStyle = '#83838b';
        ctx.fillText((bl.who ? bl.who + ': ' : 'YOUR PLEDGE: ') + bl.d.name, x + 52, y + 18);
        ctx.font = '19px ' + UI.HAND;
        ctx.fillStyle = bl.col;
        ctx.fillText(bl.text, x + 52, y + 37);
      }
      if (T.champion) {
        const k = U.ease.outBack(Math.min(1, t / 0.6));
        ctx.save();
        ctx.translate(640, 560);
        ctx.scale(k, k);
        Dd.title(ctx, T.champion.name + ' IS CHAMPION!', 0, 0, 46, { color: T.champion.colors.main });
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
        Dd.panel(ctx, 440, 116, 400, 40, 12, '#fff', INK, 2.5);
        ctx.font = '24px ' + UI.HAND;
        ctx.textAlign = 'center';
        ctx.fillStyle = this.toast.col;
        ctx.fillText(this.toast.text, 640, 144);
        ctx.globalAlpha = 1;
      }
      this.menu.draw(ctx);
      chrome(ctx, this);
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
      Dd.title(ctx, 'CHAMPION', 80, 220, 90, { align: 'left' });
      Dd.title(ctx, d.name, 84, 300, 54, { align: 'left', color: d.colors.main });
      ctx.font = '600 20px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      wrap(ctx, d.name + ' has no ending yet. Their story will be written soon...', 84, 360, 560, 28);
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4);
      ctx.font = '700 20px ' + UI.FONT2;
      ctx.fillText(SL.Input.touchMode ? 'TAP TO CONTINUE' : 'PRESS ENTER', 84, 520);
      ctx.globalAlpha = 1;
      chrome(ctx, this);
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
      if (on) this.sc.draw(ctx); else if (d.unlock && d.unlock.orb && SL.Kurtora) SL.Kurtora.orb(ctx, 860, 470, 96, t); else if (d.unlock && d.unlock.mark) d.unlock.mark(ctx, 860, 470, 96, t); else this.sc.p.draw(ctx, { sil: INK });
      FX.draw(ctx, 1);
      // the flash as they step out of the dark
      if (t > REV && t < REV + 0.35) { ctx.globalAlpha = 1 - (t - REV) / 0.35; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1280, 720); ctx.globalAlpha = 1; }
      const k = U.ease.outBack(Math.min(1, t / 0.5));
      ctx.save();
      ctx.translate(80, 200);
      ctx.scale(k, k);
      Dd.title(ctx, 'NEW CHALLENGER!', 0, 0, 74, { align: 'left', color: '#e3131c' });
      ctx.restore();
      if (on) {
        const k2 = U.ease.outBack(Math.min(1, (t - REV) / 0.45));
        ctx.save();
        ctx.translate(84, 290);
        ctx.scale(k2, k2);
        Dd.title(ctx, d.name, 0, 0, 64, { align: 'left', color: d.colors.main });
        ctx.restore();
        ctx.font = '700 19px ' + UI.FONT2;
        ctx.textAlign = 'left';
        ctx.fillStyle = INK;
        ctx.fillText((d.title || '').toUpperCase() + (d.element ? '   ·   ' + String(d.element).toUpperCase() : ''), 88, 326);
        ctx.font = '600 18px ' + UI.FONT2;
        ctx.fillStyle = '#3a3a40';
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
      chrome(ctx, this);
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
      this.cur = Math.max(0, this.list.findIndex((d) => SL.Endings.has(d.ending.id)));
      Au().playMusic('menu');
    }
    /** a contact sheet on the left; the player is on the right */
    rect(i) {
      const n = this.list.length, cols = n > 45 ? 9 : n > 24 ? 8 : 6, g = 6, rows = Math.ceil(n / cols), w = Math.floor(816 / cols) - g, h = Math.min(104, Math.floor(540 / rows) - g);
      return { x: 40 + (i % cols) * (w + g), y: 122 + Math.floor(i / cols) * (h + g), w, h, cols };
    }
    get playRect() { return { x: 886, y: 470, w: 356, h: 58 }; }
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
      const cols = this.rect(0).cols;
      if (I.hit('mUp') && this.cur - cols >= 0) { this.cur -= cols; Au().play('ui'); }
      if (I.hit('mDown') && this.cur + cols < n) { this.cur += cols; Au().play('ui'); }
      for (let i = 0; i < n; i++) {
        const r = this.rect(i);
        if (I.mouse.moved && UI.inRect(I.mouse.x, I.mouse.y, r) && this.cur !== i) { this.cur = i; Au().play('ui'); }
        // a finger picks first and plays second
        if (I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, r)) { I.mouse.clicked = false; if (I.touchMode && this.cur !== i) { this.cur = i; Au().play('ui'); } else { this.cur = i; this.open(i); } return; }
      }
      if (I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, this.playRect)) { I.mouse.clicked = false; this.open(this.cur); return; }
      if (I.hit('confirm')) this.open(this.cur);
    }
    draw(ctx) {
      const t = this.t;
      Scenes.bg(ctx, t);
      const c = this.list[this.cur], ok = c && SL.Endings.has(c.ending.id), n = this.list.length;
      header(ctx, 'ENDINGS', SL.Endings.all().length + ' / ' + n + ' unlocked  ·  win a tournament as (or with) a fighter to see theirs');
      this.list.forEach((d, i) => {
        const r = this.rect(i), sel = i === this.cur, un = SL.Endings.has(d.ending.id), y = r.y + (sel ? -3 : 0);
        Dd.panel(ctx, r.x, y, r.w, r.h, 0, sel ? INK : un ? '#ffffff' : '#ececef', sel ? INK : un ? INK : '#c4c4ca', sel ? 3 : 2);
        // sprocket holes
        ctx.fillStyle = sel ? '#ffffff' : un ? INK : '#c4c4ca'; for (let q = 0; q < 6; q++) ctx.fillRect(r.x + 7 + q * ((r.w - 19) / 5), y + 4, 5, 4);
        ctx.globalAlpha = un ? 1 : 0.28; Dd.face(ctx, d, r.x + r.w / 2, y + r.h * 0.46, r.h * 0.28); ctx.globalAlpha = 1;
        let fs = 16; ctx.font = fs + 'px ' + UI.HAND; while (fs > 9 && ctx.measureText(d.name).width > r.w - 8) { fs--; ctx.font = fs + 'px ' + UI.HAND; }
        ctx.textAlign = 'center'; ctx.fillStyle = sel ? '#ffffff' : un ? INK : '#92929a'; ctx.fillText(d.name, r.x + r.w / 2, y + r.h - 7);
      });
      if (c) {
        // the player: a screen, a scrub bar, a button
        const x = 886, y = 130, w = 356, h = 226;
        Dd.panel(ctx, x + 7, y + 7, w, h + 54, 0, ok ? c.colors.main : '#c4c4ca'); Dd.panel(ctx, x, y, w, h + 54, 0, INK, INK, 4);
        ctx.save(); ctx.beginPath(); ctx.rect(x + 10, y + 10, w - 20, h - 8); ctx.clip();
        if (ok) {
          ctx.fillStyle = c.colors.light || '#ffffff'; ctx.fillRect(x, y, w, h + 10); ctx.globalAlpha = 0.22; ctx.font = '900 210px ' + UI.JP; ctx.textAlign = 'center'; ctx.fillStyle = c.colors.main; ctx.fillText(String(c.kanji || '').slice(0, 1), x + w / 2, y + 190); ctx.globalAlpha = 1;
          UI.portrait(ctx, c, x + w / 2, y + 118, 70, t, false);
        } else {
          // nothing on this channel yet
          const f = Math.floor(t * 12); for (let a = 0; a < 21; a++) for (let b = 0; b < 14; b++) { const v = Math.floor((Dd.rnd(a + f * 3, b + f) + 1) * 55 + 60); ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 5) + ')'; ctx.fillRect(x + 10 + a * 16, y + 10 + b * 16, 16, 16); }
          Dd.title(ctx, 'NO SIGNAL', x + w / 2, y + 140, 54, { color: '#ffffff' });
        }
        ctx.restore();
        const u = ok ? (t * 0.12) % 1 : 0, by = y + h + 28; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x + 18, by - 10); ctx.lineTo(x + 18, by + 10); ctx.lineTo(x + 35, by); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#4a4a52'; ctx.fillRect(x + 50, by - 3, w - 74, 6); ctx.fillStyle = Dd.RED; ctx.fillRect(x + 50, by - 3, (w - 74) * u, 6); ctx.beginPath(); ctx.arc(x + 50 + (w - 74) * u, by, 7, 0, Math.PI * 2); ctx.fill();
        let ts = 34; const title = ok ? '"' + c.ending.title + '"' : '? ? ?'; while (ts > 18 && Dd.width(title, ts) > w) ts -= 2; Dd.title(ctx, title, x + w / 2, y + h + 104, ts, { outer: false });
        const pr = this.playRect; Dd.slab(ctx, pr.x + 5, pr.y + 5, pr.w - 12, pr.h, ok ? INK : '#c4c4ca'); Dd.slab(ctx, pr.x, pr.y, pr.w - 12, pr.h, ok ? Dd.RED : '#92929a'); Dd.title(ctx, ok ? 'WATCH IT' : 'LOCKED', pr.x + pr.w / 2 - 6, pr.y + 43, 42, { color: '#ffffff', outer: false });
        ctx.font = '600 16px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = this.msg ? Dd.RED : '#6d6d74'; wrapText(ctx, ok ? c.name + ', ' + c.title : c.name + ' must win a tournament to unlock this ending', x + w / 2, pr.y + 88, w - 20, 20);
      }
      this.backRect = backHint(ctx);
      chrome(ctx, this);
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
        { key: 'noGore', label: 'BLOOD', sub: 'Blood on hits, and people coming apart', words: ['ON', 'OFF'] },
        { key: 'noEpic', label: 'EPIC FIGHTS', sub: 'Big hits send people through the scenery, and into other places', words: ['ON', 'OFF'] },
      ];
    }
    rect(i) { return { x: 290, y: 116 + i * 84, w: 700, h: 75 }; }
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
        if (sel) Dd.panel(ctx, r.x + 6, r.y + 6, r.w, r.h, 16, Dd.RED);
        Dd.panel(ctx, r.x, r.y, r.w, r.h, 16, '#fff', INK, sel ? 4 : 2.5);
        ctx.textAlign = 'left';
        ctx.fillStyle = INK;
        ctx.font = '30px ' + UI.HAND;
        ctx.fillText(o.label, r.x + 34, r.y + r.h * 0.46);
        ctx.font = '700 15px ' + UI.FONT2;
        ctx.fillStyle = '#606068';
        ctx.fillText(o.sub, r.x + 34, r.y + r.h * 0.78);
        const wd = o.words || ['SHOW', 'HIDE'], fy = r.y + r.h - 12, m = (this.men = this.men || [])[i] || (this.men[i] = new SL.Puppet({ style: { color: INK, colorBack: INK, glowRGB: '0,0,0', width: 7.4 }, poses: {} }, 0.5));
        m.set(on ? (sel && Math.floor(this.t * 5) % 2 ? SL.POSES.idle : SL.POSES.stand) : SL.POSES.down, 16); m.place(r.x + r.w - 62, fy, -1, true); m.update(1 / 60);
        ctx.strokeStyle = on ? INK : '#c4c4ca'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r.x + r.w - 104, fy + 2); ctx.lineTo(r.x + r.w - 22, fy + 2); ctx.stroke();
        SL.drawSil(ctx, m.J, on ? INK : '#92929a', 7.4, 1, false);
        Dd.title(ctx, on ? wd[0] : wd[1], r.x + r.w - 118, r.y + r.h / 2 + 12, 36, { align: 'right', color: on ? INK : '#b8b8be', outer: false });
        if (sel) Dd.cursor(ctx, r.x - 34, r.y + r.h, { f: 1, s: 0.52 });
      }
      this.backRect = backHint(ctx);
      chrome(ctx, this);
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
      this.shows = SL.Roster.map((d) => { const s = new Showcase(d, 2.6); s.quiet = SL.Unlocks.isLocked(d); s.live = !s.quiet; return s; });
      FX.reset();
    }
    /** the strip of faces: the one you're on sits in the middle */
    tabRect(i) {
      const n = this.tabs.length; let d = i - (this.scr === undefined ? this.tab : this.scr); d = ((d + n / 2) % n + n) % n - n / 2;
      return { x: 640 + d * 50 - 24, y: 118, w: 48, h: 50, d };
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
      { const n2 = this.tabs.length, s0 = this.scr === undefined ? this.tab : this.scr; let d = this.tab - s0; d = ((d + n2 / 2) % n2 + n2) % n2 - n2 / 2; this.scr = Math.abs(d) < 0.01 ? this.tab : (s0 + d * Math.min(1, dt * 14) + n2) % n2; }
      if (this.tab > 0) this.shows[this.tab - 1].update(dt, 1120, 600, -1);
      FX.update(dt);
    }
    draw(ctx) {
      const t = this.t;
      const d = this.tab > 0 ? SL.Roster[this.tab - 1] : null;
      Scenes.bg(ctx, t, d ? { c0: d.colors.main, c1: d.colors.main } : {});
      header(ctx, 'FIGHTERS', '◀ ▶ to flip through them');
      Dd.panel(ctx, -10, 122, 1300, 44, 0, INK);
      for (let i = 0; i < this.tabs.length; i++) {
        const r = this.tabRect(i), sel = i === this.tab, x = r.x + 24, D2 = SL.Roster[i - 1];
        if (x < -40 || x > 1320) continue;
        const lk = D2 && SL.Unlocks.isLocked(D2), R = sel ? 27 : 18;
        if (sel) { ctx.fillStyle = Dd.RED; ctx.beginPath(); ctx.arc(x, 144, R + 5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 9, 174); ctx.lineTo(x + 9, 174); ctx.lineTo(x, 186); ctx.closePath(); ctx.fill(); }
        if (D2 && !lk) Dd.face(ctx, D2, x, 144, R);
        else { ctx.fillStyle = lk ? '#3a3a42' : '#ffffff'; ctx.beginPath(); ctx.arc(x, 144, R, 0, Math.PI * 2); ctx.fill(); Dd.title(ctx, lk ? '?' : 'i', x, 144 + R * 0.42, R * 1.35, { color: lk ? '#92929a' : INK, outer: false }); }
      }
      if (!d) this.drawRules(ctx);
      else if (SL.Unlocks.isLocked(d)) this.drawLocked(ctx, d, this.shows[this.tab - 1]);
      else this.drawFighter(ctx, d, this.shows[this.tab - 1]);
      this.backRect = backHint(ctx);
      chrome(ctx, this);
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
        const x = 70 + col * 590, y = 236 + row * 114;
        Dd.panel(ctx, x - 16, y - 34, 560, 104, 14, '#fff', INK, 2.5);
        ctx.font = '26px ' + UI.HAND;
        ctx.fillStyle = Dd.RED;
        ctx.fillText(tp[0], x, y - 4);
        ctx.font = '600 16px ' + UI.FONT2;
        ctx.fillStyle = INK;
        wrap(ctx, tp[1], x, y + 20, 520, 19);
      });
    }
    /** a fighter not unlocked yet: an ink silhouette and how to earn them */
    drawLocked(ctx, d, show) {
      floorShadow(ctx, 1120, 602, 80);
      if (d.unlock.orb && SL.Kurtora) SL.Kurtora.orb(ctx, 1120, 470, 84, this.t); else if (d.unlock.mark) d.unlock.mark(ctx, 1120, 470, 84, this.t); else show.p.draw(ctx, { sil: INK });
      Dd.title(ctx, 'LOCKED', 60, 250, 64, { align: 'left' });
      ctx.font = '700 18px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#6d6d74';
      ctx.fillText('A NEW CHALLENGER IS WAITING', 64, 286);
      Dd.panel(ctx, 50, 330, 760, 110, 16, '#fff', INK, 2.5);
      ctx.font = '26px ' + UI.HAND;
      ctx.fillStyle = '#e3131c';
      ctx.fillText('HOW TO UNLOCK', 76, 368);
      ctx.font = '600 19px ' + UI.FONT2;
      ctx.fillStyle = INK;
      wrap(ctx, SL.Unlocks.hint(d), 76, 400, 700, 23);
      ctx.font = '600 15px ' + UI.FONT2;
      ctx.fillStyle = '#6d6d74';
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
      Dd.title(ctx, d.name, 168, 240, 56, { align: 'left', color: d.colors.main });
      ctx.font = '700 18px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.fillText(d.title.toUpperCase() + '   ·   ' + String(d.element).toUpperCase(), 172, 270);
      ctx.fillStyle = '#3a3a40';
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
      Dd.panel(ctx, x - 14, y - 22, 456, 100, 12, '#fff', r.ult ? inkCol(d) : INK, r.ult ? 3.5 : 2);
      abilityIcon(ctx, d, r.a, x + 24, y + 20, 42, r.ult);
      ctx.textAlign = 'left';
      ctx.font = '23px ' + UI.HAND;
      ctx.fillStyle = r.ult ? inkCol(d) : INK;
      ctx.fillText(r.a.name + (r.ult ? '  ' + r.a.kanji : ''), x + 56, y + 6);
      ctx.font = '700 12px ' + UI.FONT2;
      ctx.fillStyle = '#83838b';
      ctx.fillText(r.ult ? 'ULTIMATE · ONCE PER MATCH' : 'ABILITY ' + r.n + ' · COOLDOWN ' + r.a.cd + 's', x + 56, y + 22);
      ctx.fillStyle = '#3a3a40';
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
      this.riftMode = !this.boss && !this.chaos && !this.lastMode && !this.mixMode && !!(o && o.rift);
      /** from TRAINING on the title menu: whoever you pick goes to the training room */
      this.trainMode = !!(o && o.train);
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
      return { x: 40 + c * (w + g), y: 121 + r * (h + g), w, h };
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
      if (this.show) this.show.live = true;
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
      if (this.trainMode) { this.train(); return; }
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
      Flow.play(d, this.level, { last: this.last, mix: this.mixMode, rift: this.riftMode });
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
      savePlayPrefs(Object.assign(playPrefs(), { id: this.sel < this.list.length ? d.id : null }));
      Flow.training(d, this.trainMode);
    }
    update(dt) {
      this.t += dt;
      const I = In();
      UI.muteClick();
      this.layout();
      if (this.show) this.show.update(dt, 1080, 470, -1, null);
      FX.update(dt);
      if (backPressed(this.backRect)) { Au().play('back'); go(this.boss ? new BossSelect() : this.chaos ? new Missions('chaos') : this.lastMode ? new Missions('last') : this.mixMode ? new Missions('mix') : this.riftMode ? new Missions('rift') : new Title()); return; }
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
      if (I.keyPressed('Tab') && !this.boss && !this.trainMode) { const L = SL.Play.LEVELS; this.level = L[(L.indexOf(this.level) + 1) % L.length]; Au().play('ui'); }
      if (I.mouse.moved) {
        for (let i = 0; i < this.n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.rect(i)) && i !== this.sel) { this.sel = i; this.pick(); Au().play('ui', 0.5); }
      }
      if (I.mouse.clicked) {
        for (let i = 0; i < this.n; i++) if (UI.inRect(I.mouse.x, I.mouse.y, this.rect(i))) { I.mouse.clicked = false; if (i !== this.sel) { this.sel = i; this.pick(); Au().play('ui'); } else if (!this.touch) this.start(); return; }
        if (!this.boss && !this.trainMode) SL.Play.LEVELS.forEach((lv, k) => { if (UI.inRect(I.mouse.x, I.mouse.y, this.levelRect(k))) { I.mouse.clicked = false; this.level = lv; Au().play('ui'); } });
        if (UI.inRect(I.mouse.x, I.mouse.y, this.fightRect)) { I.mouse.clicked = false; this.start(); return; }
        if (!this.boss && !this.chaos && !this.trainMode && UI.inRect(I.mouse.x, I.mouse.y, this.trainRect)) { I.mouse.clicked = false; this.train(); return; }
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
      else if (this.riftMode) header(ctx, 'THE RIFT', 'win the tournament · something about it isn\'t right');
      else if (this.trainMode) header(ctx, 'TRAINING', 'pick who you want to learn · nothing in here counts');
      else header(ctx, 'PICK YOUR FIGHTER', 'win a tournament on Normal or Hard: unlocks, their ending, and a shot at their champion skin');
      if (this.chaos) this.drawChaosPanel(ctx, t);
      // the grid
      for (let i = 0; i < this.n; i++) {
        const r = this.rect(i), on = i === this.sel, f = this.list[i];
        const lift = on ? -4 : 0, k = r.h / 92, ny = r.y + lift + r.h - 8;
        Dd.panel(ctx, r.x, r.y + lift, r.w, r.h, 8, on ? INK : '#fff', on ? INK : '#a0a0a8', on ? 3 : 2);
        ctx.textAlign = 'center';
        if (f) {
          ctx.fillStyle = f.colors.main;
          ctx.fillRect(r.x + 10, r.y + lift + 6, r.w - 20, 4);
          Dd.face(ctx, SL.Skins.forPlay(f), r.x + r.w / 2, r.y + lift + 40 * k, 25 * k);
          if (SL.Skins.has(f.id)) SL.Skins.mark(ctx, r.x + r.w - 14, r.y + lift + 18, 10 * k);
          if (SL.Skins.hard(f.id)) SL.Skins.hardMark(ctx, r.x + 14, r.y + lift + 18, 9 * k);
          ctx.font = '' + Math.round((f.name.length > 7 ? 14 : 17) * Math.min(1, k + 0.08)) + 'px ' + UI.HAND;
          ctx.textAlign = 'center';
          ctx.fillStyle = on ? '#fff' : INK;
          ctx.fillText(f.name, r.x + r.w / 2, ny);
        } else {
          Dd.title(ctx, '?', r.x + r.w / 2, r.y + lift + 58 * k, 48 * k, { color: on ? '#fff' : INK, outer: false });
          ctx.font = '' + Math.round(15 * Math.min(1, k + 0.08)) + 'px ' + UI.HAND;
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
        Dd.title(ctx, d.name, px, 162, 56, { color: inkCol(d) });
        ctx.font = '700 16px ' + UI.FONT2;
        ctx.textAlign = 'center';
        const line = String(d.title).toUpperCase() + '  ·  ' + String(d.element).toUpperCase();
        // edged in paper, so it reads over a tall hat (or a pair of film reels)
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeText(line, px, 188);
        ctx.fillStyle = INK;
        ctx.fillText(line, px, 188);
        // the champion skin: win a play-mode tournament as them (Normal or Hard), then beat the champion wearing it
        const tc = this.touch, sr = this.skinRect = tc ? { x: px - 145, y: 494, w: 290, h: 52 } : { x: px - 120, y: 500, w: 240, h: 34 }, mid = sr.y + sr.h / 2, has = SL.Skins.has(d.id), on = SL.Skins.on(d.id), dare = SL.Skins.challenge(d.id);
        if (dare) {
          // the champion, waiting: a red button with their face on the end of it
          const p = 2 + 1.5 * Math.sin(t * 5);
          Dd.panel(ctx, sr.x - p, sr.y - p, sr.w + p * 2, sr.h + p * 2, 8, '#e3131c', INK, 3);
          ctx.font = '21px ' + UI.HAND; ctx.fillStyle = '#fff';
          ctx.fillText(tc ? 'FIGHT CHAMPION' : '[F] FIGHT CHAMPION', px + 10, mid + 8);
          UI.portrait(ctx, SL.Skins.skinned(d), sr.x - 8, sr.y + sr.h / 2, 27, t, false);
        } else Dd.panel(ctx, sr.x, sr.y, sr.w, sr.h, 8, on ? SL.Skins.GOLD : '#fff', has ? INK : '#b8b8be', 2);
        ctx.font = '700 15px ' + UI.FONT2; ctx.fillStyle = has ? INK : '#92929a';
        if (dare) { ctx.font = '700 13px ' + UI.FONT2; ctx.fillText('always HARD · beat them to wear ' + SL.Skins.nameOf(d, 'champ'), px, sr.y + sr.h + 19); }
        else ctx.fillText(has ? (tc ? '⇄ ' : '[K] ') + 'SKIN: ' + (on ? SL.Skins.nameOf(d) : 'CLASSIC') : 'WIN ON NORMAL+ FOR A SKIN', px, mid + 6);
        // a second skin waiting for a Hard win
        const hs = SL.Skins.hardSkin(d.id);
        if (hs && !SL.Skins.hard(d.id)) { ctx.font = '700 12px ' + UI.FONT2; ctx.fillStyle = '#92929a'; ctx.fillText('WIN ON HARD FOR ' + hs.name, px, sr.y + sr.h + (dare ? 36 : 16)); }
        if (has) SL.Skins.mark(ctx, px + 150, 216, 16);
        if (SL.Skins.hard(d.id)) SL.Skins.hardMark(ctx, px + 186, 216, 15);
      } else if (this.isChaos()) {
        this.skinRect = null;
        ctx.font = '900 220px ' + UI.JP;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(28,27,31,0.07)';
        ctx.fillText('乱', px, 380);
        const j = Math.sin(t * 17) > 0.7 ? U.rand(-4, 4) : 0;
        Dd.title(ctx, 'CHAOS RUN', px + j, 290, 64, { color: '#e8384f' });
        ctx.font = '700 16px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = INK;
        ctx.fillText('a different random fighter every match', px, 330);
        ctx.fillText('you find out who you are at the VS screen', px, 354);
        ctx.font = '600 14px ' + UI.FONT2;
        ctx.fillStyle = '#6d6d74';
        ctx.fillText('no endings or skins: you are nobody in particular', px, 392);
        const E = SL.Roster.find((x) => x.id === 'entropy');
        if (E && SL.Unlocks.isLocked(E)) { ctx.fillStyle = '#e3131c'; ctx.fillText('something is listening to the noise on HARD...', px, 416); }
      } else {
        this.skinRect = null;
        Dd.title(ctx, '? ? ?', px, 330, 90);
        ctx.font = '700 16px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = INK;
        ctx.fillText('a random fighter', px, 372);
      }
      FX.draw(ctx, 0);
      FX.draw(ctx, 1);
      if (this.boss) this.drawBossBits(ctx, t);
      else if (!this.trainMode) this.drawPlayBits(ctx, t);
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
      Dd.panel(ctx, -fr.w / 2 + 5, -fr.h / 2 + 5, fr.w, fr.h, 14, d ? d.colors.main : '#e3131c');
      Dd.panel(ctx, -fr.w / 2, -fr.h / 2, fr.w, fr.h, 14, this.keys ? INK : '#b8b8be', INK, 3);
      Dd.title(ctx, this.keys ? (this.trainMode ? 'TRAIN' : 'FIGHT!') : 'NO KEYBOARD', 0, 12, this.keys ? 40 : 28, { color: '#fff', outer: false });
      ctx.restore();
      if (!this.keys) {
        ctx.font = '700 14px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e3131c';
        ctx.fillText('play mode is for computers: it needs a keyboard', fr.x + fr.w / 2, fr.y - 12);
      }
      this.backRect = backHint(ctx);
      chrome(ctx, this);
    }
    /** a CHAOS RUN has no grid: the dice, rolling through the whole roster */
    drawChaosPanel(ctx, t) {
      const x = 40, y = 120, w = 880, h = 392, R = this.list;
      Dd.panel(ctx, x, y, w, h, 14, '#fff', INK, 2.5);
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
          Dd.face(ctx, SL.Skins.forPlay(d), x + 60 + c * 110 + off, y + 72 + row * 124, 34);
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
        ctx.font = '26px ' + UI.HAND; ctx.fillStyle = '#fff';
        ctx.lineWidth = 6; ctx.strokeStyle = INK;
        ctx.strokeText('YOU ARE... ' + d.name + '?', cx, y + h - 24); ctx.fillText('YOU ARE... ' + d.name + '?', cx, y + h - 24);
      }
      ctx.restore();
    }
    /** boss mode: who you're about to face, where the CPU levels usually go */
    drawBossBits(ctx, t) {
      const b = this.boss;
      ctx.save();
      Dd.panel(ctx, 40, 528, 680, 62, 10, '#fff', INK, 2);
      b.preview(ctx, 100, 552, 0.17, t, false);
      ctx.font = '28px ' + UI.HAND;
      ctx.textAlign = 'left';
      ctx.fillStyle = INK;
      ctx.fillText('VS ' + b.name, 170, 558);
      ctx.font = '600 14px ' + UI.FONT2;
      ctx.fillStyle = '#6d6d74';
      ctx.fillText('one life · no clock · your ultimate wakes once either of you is at half health', 170, 580);
      ctx.restore();
    }
    drawPlayBits(ctx, t) {
      // how hard the CPUs fight
      ctx.font = '700 15px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#6d6d74';
      if (!this.touch) { ctx.fillText('CPU', 40, 552); ctx.fillText('[TAB]', 40, 572); }
      SL.Play.LEVELS.forEach((lv, k) => {
        const r = this.levelRect(k), on = lv === this.level;
        Dd.panel(ctx, r.x, r.y, r.w, r.h, 9, on ? INK : '#fff', INK, on ? 3 : 2);
        ctx.font = '24px ' + UI.HAND;
        ctx.textAlign = 'center';
        ctx.fillStyle = on ? '#fff' : INK;
        ctx.fillText(LEVEL_NAMES[lv], r.x + r.w / 2, r.y + r.h / 2 + 9);
      });
      ctx.font = '600 14px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#6d6d74';
      ctx.fillText(LEVEL_SUB[this.level], this.touch ? 504 : 556, this.touch ? 565 : 563);
      // LAST STAND: always on in its own mission, a switch in a CHAOS RUN, not here otherwise
      const lr = this.lastRect, on = this.last;
      if (this.chaos || this.lastMode) {
        Dd.panel(ctx, lr.x, lr.y, lr.w, lr.h, 10, on ? '#c4161e' : '#fff', INK, on ? 3 : 2);
        ctx.font = '20px ' + UI.HAND; ctx.textAlign = 'center'; ctx.fillStyle = on ? '#fff' : INK;
        ctx.fillText(this.chaos ? (this.touch ? '' : '[L] ') + 'LAST STAND: ' + (on ? 'ON' : 'OFF') : 'LAST STAND', lr.x + lr.w / 2, lr.y + lr.h / 2 + 7);
      }
      if (on) {
        ctx.font = '600 12px ' + UI.FONT2; ctx.fillStyle = '#c4161e';
        const BR = SL.Roster.find((x) => x.id === 'bringer');
        ctx.fillText(BR && SL.Unlocks.isLocked(BR) ? 'no healing between fights · something blue waits at the end' : 'your health carries over · a little comes back after each win', lr.x + lr.w / 2, lr.y - 6);
      }
      // THE MIXUP: a black banner with the sign on it
      if (this.mixMode) {
        Dd.panel(ctx, lr.x, lr.y, lr.w, lr.h, 10, '#1c1b1f', INK, 3);
        ctx.font = '20px ' + UI.HAND; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
        ctx.fillText('THE MIXUP', lr.x + lr.w / 2 + 14, lr.y + 26);
        if (SL.Mixup) SL.Mixup.inf(ctx, lr.x + 40, lr.y + lr.h / 2, 13, 3, 0, '#ffffff', false);
        ctx.font = '600 12px ' + UI.FONT2; ctx.fillStyle = '#4a4a55';
        ctx.fillText(SL.Mixup && SL.Mixup.beaten() ? 'foes change at half health · MIXUP waits at the end' : 'foes change at half health · something waits at the end', lr.x + lr.w / 2, lr.y - 6);
      }
      // THE RIFT: a purple orb, and nothing else said about it
      if (this.riftMode) {
        Dd.panel(ctx, lr.x, lr.y, lr.w, lr.h, 10, '#1a0a3c', INK, 3);
        ctx.font = '20px ' + UI.HAND; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
        ctx.fillText('THE RIFT', lr.x + lr.w / 2 + 14, lr.y + 26);
        SL.Kurtora.orb(ctx, lr.x + 34, lr.y + lr.h / 2, 11, t);
        if (SL.Kurtora.beaten()) SL.Kurtora.badge(ctx, lr.x + lr.w - 26, lr.y + lr.h / 2, 13);
      }
      // training
      if (this.chaos) return;
      const tr = this.trainRect;
      Dd.panel(ctx, tr.x, tr.y, tr.w, tr.h, 12, '#fff', this.keys ? INK : '#b8b8be', 2.5);
      Dd.title(ctx, this.touch ? 'TRAINING' : '[R] TRAINING', tr.x + tr.w / 2, tr.y + tr.h / 2 + 9, this.touch ? 28 : 24, { outer: false });
    }
  }
  Scenes.PlaySelect = PlaySelect;

  /** the title menu's line under BOSSES */
  function bossSub() {
    const B = SL.Bosses;
    if (!B) return '';
    const n = B.skins(), open = B.list.filter((b) => B.open(b)), beat = B.list.filter((b) => B.beaten(b.id)).length;
    if (!open.length) return 'Win tournaments with ' + B.STEP + ' fighters to wake one (' + n + '/' + B.STEP + ')';
    return open.length + ' awake · ' + beat + ' beaten';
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
        Dd.panel(ctx, r.x + 6, y + 6, r.w, r.h, 14, on ? (c.b ? '#7a5cff' : '#92929a') : 'rgba(28,27,31,0.15)');
        Dd.panel(ctx, r.x, y, r.w, r.h, 14, lit ? '#fff' : '#e6e6ea', INK, on ? 4 : 2.5);
        // the boss itself (a silhouette until it's awake)
        ctx.save();
        ctx.beginPath(); ctx.rect(r.x + 14, y + 12, r.w - 28, 230); ctx.clip();
        if (c.b) c.b.preview(ctx, r.x + r.w / 2, y + 96, 0.52, t + i, !lit);
        else {
          ctx.font = '900 150px ' + UI.JP; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(28,27,31,0.12)';
          ctx.fillText('?', r.x + r.w / 2, y + 190);
        }
        ctx.restore();
        Dd.title(ctx, c.b && lit ? c.b.name : '? ? ?', r.x + r.w / 2, y + 286, 38, { color: lit ? INK : '#83838b', outer: false });
        ctx.font = '700 15px ' + UI.FONT2;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#6d6d74';
        ctx.fillText(c.b && lit ? c.b.title.toUpperCase() : 'STILL ASLEEP', r.x + r.w / 2, y + 310);
        // the need, and where you are
        const tag = st === 'beaten' ? 'DEFEATED' : st === 'open' ? 'AWAKE · ENTER TO FIGHT' : st === 'nofighters' ? 'NO WINNER UNLOCKED' : st === 'soon' ? 'COMING SOON' : c.need + ' WINNERS · ' + Math.max(0, c.need - n) + ' TO GO';
        Dd.panel(ctx, r.x + 40, y + 326, r.w - 80, 36, 8, st === 'beaten' ? SL.Skins.GOLD : st === 'open' ? INK : '#fff', INK, 2);
        ctx.font = '700 15px ' + UI.FONT2;
        ctx.fillStyle = st === 'open' ? '#fff' : INK;
        ctx.fillText(tag, r.x + r.w / 2, y + 350);
        // what beating it gets you
        if (c.b && c.b.reward) {
          const got = SL.Unlocks.has(c.b.reward), rd = SL.Roster.find((d) => d.id === c.b.reward);
          ctx.save(); ctx.translate(r.x + 22, y + 22); ctx.rotate(-0.06);
          Dd.panel(ctx, 0, 0, got ? 168 : 150, 30, 7, SL.Skins.GOLD, INK, 2);
          ctx.font = '800 14px ' + UI.FONT2; ctx.textAlign = 'left'; ctx.fillStyle = INK;
          ctx.fillText(got && rd ? '★ ' + rd.name + ' JOINED YOU' : '★ REWARD: A FIGHTER', 12, 20);
          ctx.restore();
        }
        if (c.b && c.b.final && lit) {
          ctx.save(); ctx.translate(r.x + r.w / 2 - 66, y + 214); ctx.rotate(-0.03);
          Dd.panel(ctx, 0, 0, 132, 30, 7, '#e23b3b', INK, 2);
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
          ctx.strokeStyle = '#e3131c'; ctx.lineWidth = 4; ctx.globalAlpha = 0.85;
          ctx.strokeRect(-62, -20, 124, 40);
          ctx.font = '26px ' + UI.HAND; ctx.fillStyle = '#e3131c'; ctx.textAlign = 'center';
          ctx.fillText('BEATEN', 0, 9);
          ctx.restore();
          const by = B.beatenBy(c.b.id).map((id) => SL.Roster.find((d) => d.id === id)).filter(Boolean);
          by.slice(0, 8).forEach((d, k) => Dd.face(ctx, SL.Skins.forPlay(d), r.x + r.w / 2 + (k - (Math.min(8, by.length) - 1) / 2) * 34, y + r.h + 30, 15));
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
        Dd.title(ctx, 'BOSS DEFEATED!', 0, 0, 48, { color: '#7a5cff' });
        ctx.restore();
      }
      FX.draw(ctx, 0);
      FX.draw(ctx, 1);
      this.backRect = backHint(ctx);
      chrome(ctx, this);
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

  /** MISSIONS: the special ways to play: the bosses, a CHAOS RUN, a LAST STAND, THE MIXUP and THE RIFT */
  class Missions {
    constructor(sel) {
      this.t = 0;
      this.keys = SL.Play.hasKeyboard();
      this.cards = [
        { id: 'bosses', name: 'BOSSES', kanji: '鬼', col: '#7a5cff', title: 'ONE LIFE · NO CLOCK', blurb: 'One wakes for every ' + ((SL.Bosses && SL.Bosses.STEP) || 5) + ' fighters you\'ve won a tournament with. Take one of them in and put it back to sleep.' },
        { id: 'chaos', name: 'CHAOS RUN', kanji: '乱', col: '#e8384f', title: 'WHO ARE YOU THIS TIME?', blurb: 'A whole tournament, and you\'re a different random fighter in every match. You find out who you are at the VS screen. And all that noise is coming from somewhere: he\'s at the end of it.' },
        { id: 'last', name: 'LAST STAND', kanji: '背', col: '#2f7bff', title: 'NO HEALING', blurb: 'Pick a fighter and win the whole bracket on whatever health you have left. A little comes back after each win, and the bracket shows what you\'re carrying.' },
        { id: 'mix', name: 'THE MIXUP', kanji: '混', col: '#3a3a44', title: 'NOBODY STAYS WHO THEY ARE', blurb: 'Pick a fighter and win the bracket, but nobody stays who they are: at half health every foe breaks into static and comes back as someone else. And at the very end, someone is waiting who could be anyone.' },
      ];
      if (SL.Kurtora) this.cards.push({ id: 'rift', name: 'THE RIFT', kanji: '裂', col: '#5a16b8', title: 'WHAT\'S BEHIND IT?', blurb: 'Pick a fighter and win the bracket. Something\'s wrong with the sky.' });
      this.sel = Math.max(0, this.cards.findIndex((c) => c.id === sel));
      this.roll = SL.Unlocks.available();
      FX.reset();
      Au().playMusic('menu');
    }
    rect(i) { const n = this.cards.length, w = n > 4 ? 234 : 286, g = n > 4 ? 13 : 18, x0 = 640 - (n * w + (n - 1) * g) / 2; return { x: x0 + i * (w + g), y: 128, w, h: 380 }; }
    /** the line under each card: how far along you are, or a hint of what's waiting */
    tag(c) {
      const find = (id) => SL.Roster.find((x) => x.id === id);
      if (c.id === 'bosses') return { text: bossSub(), hot: false };
      if (c.id === 'mix') {
        const MP = SL.Mixup && SL.Mixup.play;
        if (MP && !SL.Unlocks.isLocked(MP)) return { text: 'MIXUP came with you', hot: false };
        return SL.Mixup && SL.Mixup.beaten() ? { text: 'MIXUP: BEATEN. for now', hot: false } : { text: 'beat what waits at the end: it joins you', hot: true };
      }
      if (c.id === 'rift') { const KP = SL.Kurtora.play; return KP && !SL.Unlocks.isLocked(KP) ? { text: 'BEATEN. She came with you', hot: false } : SL.Kurtora.beaten() ? { text: 'BEATEN', hot: false } : { text: 'something waits at the end', hot: true }; }
      if (c.id === 'chaos') { const E = find('entropy'); return E && SL.Unlocks.isLocked(E) ? { text: 'beat what waits at the end on HARD...', hot: true } : { text: 'ENTROPY still wants a rematch', hot: false }; }
      const BR = find('bringer');
      return BR && SL.Unlocks.isLocked(BR) ? { text: 'something blue waits at the end', hot: true } : { text: 'BRINGER is still standing at the end', hot: false };
    }
    go() {
      const c = this.cards[this.sel];
      if (!this.keys) { Au().play('back'); return; }
      Au().play('select');
      if (c.id === 'bosses') go(new BossSelect());
      else if (c.id === 'chaos') go(new PlaySelect({ chaos: true }));
      else if (c.id === 'mix') go(new PlaySelect({ mix: true }));
      else if (c.id === 'rift') go(new PlaySelect({ rift: true }));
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
          Dd.face(ctx, SL.Skins.forPlay(d), cx + j * 80, cy + 10 + Math.abs(j) * 14, j ? 28 : 44);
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
      } else if (c.id === 'rift') {
        ctx.font = '900 170px ' + UI.JP; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(90,22,184,0.1)'; ctx.fillText('裂', cx, cy + 66);
        SL.Kurtora.orb(ctx, cx, cy + 4, on ? 62 : 56, t);
      } else {
        // a heart monitor running out
        const w = this.cards.length > 4 ? 184 : 210, x0 = cx - w / 2, y0 = cy + 30, life = 1 - ((t * 0.18) % 1) * 0.85;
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
      header(ctx, 'MISSIONS', 'the bosses, a CHAOS RUN, a LAST STAND, THE MIXUP, THE RIFT · each one hides something');
      this.cards.forEach((c, i) => {
        const r = this.rect(i), on = i === this.sel, lift = on ? -6 : 0, y = r.y + lift;
        Dd.panel(ctx, r.x + 6, y + 6, r.w, r.h, 14, on ? c.col : 'rgba(28,27,31,0.15)');
        Dd.panel(ctx, r.x, y, r.w, r.h, 14, '#fff', INK, on ? 4 : 2.5);
        ctx.fillStyle = c.col; ctx.fillRect(r.x + 24, y + 12, r.w - 48, 5);
        ctx.save();
        ctx.beginPath(); ctx.rect(r.x + 14, y + 20, r.w - 28, 222); ctx.clip();
        this.art(ctx, c, r.x + r.w / 2, y + 120, t + i, on);
        ctx.restore();
        if (c.id === 'rift' && SL.Kurtora.beaten()) SL.Kurtora.badge(ctx, r.x + r.w - 38, y + 50, 22);
        let ns = 36; while (ns > 22 && Dd.width(c.name, ns) > r.w - 30) ns--;
        Dd.title(ctx, c.name, r.x + r.w / 2, y + 286, ns, { color: on ? c.col : INK });
        let ts = 15; ctx.font = '700 15px ' + UI.FONT2; while (ts > 10 && ctx.measureText(c.title).width > r.w - 24) { ts -= 0.5; ctx.font = '700 ' + ts + 'px ' + UI.FONT2; }
        ctx.textAlign = 'center'; ctx.fillStyle = '#6d6d74';
        ctx.fillText(c.title, r.x + r.w / 2, y + 310);
        const g = this.tag(c);
        Dd.panel(ctx, r.x + 24, y + 326, r.w - 48, 36, 8, on ? INK : '#fff', INK, 2);
        let fs = 14;
        ctx.font = '700 ' + fs + 'px ' + UI.FONT2;
        while (fs > 11 && ctx.measureText(g.text).width > r.w - 64) { fs--; ctx.font = '700 ' + fs + 'px ' + UI.FONT2; }
        ctx.fillStyle = on ? (g.hot ? '#ff6b6b' : '#fff') : g.hot ? '#c4161e' : INK;
        // (too long even small: two lines, broken near the middle)
        if (ctx.measureText(g.text).width > r.w - 64) { const w = g.text.split(' '); let k = 1; while (k < w.length - 1 && w.slice(0, k).join(' ').length < g.text.length / 2 - 2) k++; ctx.fillText(w.slice(0, k).join(' '), r.x + r.w / 2, y + 342); ctx.fillText(w.slice(k).join(' '), r.x + r.w / 2, y + 355); }
        else ctx.fillText(g.text, r.x + r.w / 2, y + 349);
      });
      ctx.font = '600 16px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = INK;
      wrapText(ctx, cur.blurb, 640, 598, 1000, 22);
      { const q = this.rect(this.sel); Dd.hold(ctx, q.x + q.w / 2, q.y + q.h - 6, 0.5); }
      ctx.font = '700 14px ' + UI.FONT2; ctx.fillStyle = '#6d6d74';
      ctx.fillText(SL.Input.touchMode ? 'TAP A CARD TO OPEN IT' : '← →  PICK   ·   ENTER  START', 640, 660);
      FX.draw(ctx, 0);
      FX.draw(ctx, 1);
      this.backRect = backHint(ctx);
      chrome(ctx, this);
    }
  }
  Scenes.Missions = Missions;

  /** a play-mode tournament is over: who won it (no ending, nothing unlocked) */
  class PlayResult {
    constructor(T, then) {
      this.T = T; this.t = 0; this.then = then;
      this.you = T.play.you;
      this.won = T.champion === this.you;
      // (whoever was waiting at the end of a mission takes it home, not the one whose place they took)
      this.who = (!this.won && T.play.keeper) || T.champion;
      this.sc = new Showcase(this.who, 3.2);
      FX.reset();
      Au().playMusic(this.won ? 'victory' : 'menu');
      if (this.won) { Au().play('cheer'); SL.Cine && SL.Cine.confetti && SL.Cine.confetti(100, 1180, -20, 80); }
    }
    update(dt) {
      this.t += dt;
      UI.muteClick();
      const d = this.who;
      this.sc.update(dt, 900, 620, -1, (d.K && d.K.victory) || SL.POSES.castUp);
      FX.update(dt);
      const I = In();
      if (this.t > 1 && !this.gone && (I.hit('confirm') || I.click() || I.hit('back'))) { this.gone = true; Au().play('select'); if (this.then) this.then(); else go(new Title()); }
    }
    draw(ctx) {
      const t = this.t, d = this.who;
      Scenes.bg(ctx, t, { c0: d.colors.main, c1: d.colors.main });
      floorShadow(ctx, 900, 622, 110);
      this.sc.draw(ctx);
      FX.draw(ctx, 0);
      FX.draw(ctx, 1);
      const k = U.ease.outBack(Math.min(1, t / 0.6));
      ctx.save();
      ctx.translate(380, 250);
      ctx.scale(k, k);
      Dd.title(ctx, this.won ? 'CHAMPION!' : d.name + ' WINS IT', 0, 0, this.won ? 96 : 64, { color: this.won ? d.colors.main : INK });
      ctx.restore();
      ctx.font = '700 20px ' + UI.FONT2;
      ctx.textAlign = 'center';
      ctx.fillStyle = INK;
      const P = this.T.play, base = this.you.base || this.you;
      if (P.kur && this.won && P.level !== 'easy') { const q = U.ease.outBack(U.clamp((t - 0.6) / 0.4, 0, 1)); if (q > 0) { SL.Kurtora.badge(ctx, 380, 562, 44 * q); ctx.fillText('THE RIFT: BEATEN', 380, 660); } }
      if (P.chaos) {
        ctx.fillText(this.won ? 'You won a CHAOS RUN: ' + (P.rolls || []).length + ' fighters, one trophy.' : 'Your CHAOS RUN is over.', 380, 320);
        ctx.font = '600 16px ' + UI.FONT2;
        ctx.fillStyle = '#6d6d74';
        ctx.fillText(P.level === 'easy' ? 'Easy CPUs don\'t count. Try Normal or Hard.' : 'You were ' + (P.rolls || []).map((x) => x.name).join(', ') + '.', 380, 352);
        if (t > 1) {
          ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4);
          Dd.title(ctx, SL.Input.touchMode ? 'TAP TO CONTINUE' : 'PRESS ENTER', 380, 470, 40);
          ctx.globalAlpha = 1;
        }
        chrome(ctx, this);
        return;
      }
      ctx.fillText(this.won ? 'You won the whole tournament as ' + d.name + '.' : 'You played as ' + this.you.name + '.', 380, 320);
      ctx.font = '600 16px ' + UI.FONT2;
      ctx.fillStyle = '#6d6d74';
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
        Dd.title(ctx, SL.Input.touchMode ? 'TAP TO CONTINUE' : 'PRESS ENTER', 380, 470, 40);
        ctx.globalAlpha = 1;
      }
      chrome(ctx, this);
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
      pop(80, 200, U.ease.outBack(Math.min(1, t / 0.5)), () => Dd.title(ctx, 'CHAMPION BEATEN!', 0, 0, 74, { align: 'left', color: SL.Skins.GOLD }));
      if (on) {
        let s = 64; ctx.font = '' + s + 'px ' + UI.HAND;
        while (s > 34 && ctx.measureText(name).width > 520) { s -= 2; ctx.font = '' + s + 'px ' + UI.HAND; }
        pop(84, 290, U.ease.outBack(Math.min(1, (t - REV) / 0.45)), () => Dd.title(ctx, name, 0, 0, s, { align: 'left', color: d.colors.main }));
        ctx.font = '700 19px ' + UI.FONT2; ctx.textAlign = 'left'; ctx.fillStyle = INK;
        ctx.fillText(this.base.name + '\'S CHAMPION SKIN IS YOURS', 88, 326);
        ctx.font = '600 18px ' + UI.FONT2; ctx.fillStyle = '#3a3a40';
        wrap(ctx, 'It\'s on already. Press K on the fighter select screen to change looks.', 88, 372, 520, 23);
        if (t > REV + 0.8) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4); ctx.font = '700 20px ' + UI.FONT2; ctx.fillStyle = INK; ctx.fillText(SL.Input.touchMode ? 'TAP TO CONTINUE' : 'PRESS ENTER', 88, 560); ctx.globalAlpha = 1; }
      }
      chrome(ctx, this);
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
      const chaos = !!(o && o.chaos), last = !!(o && o.last), mix = !chaos && !!(o && o.mix), kur = !chaos && !mix && !!(o && o.rift && SL.Kurtora);
      // CHAOS RUN: you're a stand-in in the bracket, and a different random fighter in every match
      def = chaos ? chaosYou() : SL.Skins.forPlay(def);
      const T = new SL.Tournament({ you: def });
      T.play = { you: def, level: level || 'normal', chaos, rolls: [], last, hp: 1, mix, kur, kurActs: kur ? SL.Kurtora.deal() : null };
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
    training(def, menu) {
      const TR = SL.Training, foe = TR && TR.foe();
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
        a: SL.Skins.forPlay(def), b: foe || dummy, arena: 'studio', flat: true, label: 'TRAINING', mode: 'tournament', training: true, player: 0, levels: ['normal', 'normal'],
        onEnd(r) { if (r.action === 'retry') Flow.training(def, menu); else go(new PlaySelect(menu ? { train: true } : undefined)); },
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
      const label = T.roundName(m.r), lvl = T.play.level;
      let arena = T.arenaFor(m);
      // CHAOS RUN: roll who you are for this match (a retry keeps the roll; nobody twice in a row, never a mirror)
      let me = you;
      if (T.play.chaos) {
        if (!m.chaosDef) {
          const last = T.play.rolls[T.play.rolls.length - 1];
          const pool = SL.Unlocks.available().filter((d) => d !== foe && d !== last && d.id !== (foe.base || foe).id && !(m.r === T.R - 1 && d.id === 'entropy'));
          const pick = U.pick(pool.length ? pool : SL.Unlocks.available().filter((d) => d !== foe));
          T.play.rolls.push(pick);
          m.chaosDef = SL.Skins.forPlay(pick);
        }
        me = m.chaosDef;
      }
      // LAST STAND: BRINGER is the one waiting in the Grand Final
      let them = foe;
      const last = m.r === T.R - 1, isMe = (d) => (me.base || me).id === d.id;
      const BR = SL.BringerBoss ? SL.BringerBoss.def : SL.Roster.find((d) => d.id === 'bringer'), EB = SL.EntropyBoss && SL.EntropyBoss.def, MX = SL.Mixup && SL.Mixup.def;
      if (last && T.play.last && BR && !isMe(BR)) them = BR;
      // THE MIXUP: whoever the bracket says, it's MIXUP waiting in the Grand Final
      if (last && T.play.mix && MX) them = MX;
      // CHAOS RUN: all that noise had to be coming from somewhere
      if (last && T.play.chaos && EB) them = EB;
      const chaosBoss = !!EB && them === EB;
      // THE RIFT: she's been in every fight so far. This one's hers
      const KU = T.play.kur && SL.Kurtora && (SL.Kurtora.boss || SL.Kurtora.def);
      if (last && KU) them = KU;
      // each of them has a place of their own, and only here
      const lair = { bringer: 'laststand', mixup: 'deadair', entropy: 'spareroom', kurtora: 'unsealed' }[them.id];
      const stand = !!T.play.last && last && them === BR, boss = last && lair && (chaosBoss || (MX && them === MX) || (KU && them === KU) || stand);
      if (boss) arena = lair;
      const mix = T.play.mix && MX ? (them === MX ? 'boss' : 'twist') : null, kur = KU ? (them === KU ? 'boss' : 'twist') : null;
      // the match is played by `me` against `them`, but the bracket (and the unlocks) only know `you` and `foe`
      const swap = (x) => (x === me ? you : x === them ? foe : x);
      const back = (r) => (me === you && them === foe ? r : Object.assign({}, r, { winner: swap(r.winner), loser: swap(r.loser) }));
      const vs = new Versus(me, them, label, arena, () => go(new Battle({
        a: me, b: them, arena, label, mode: 'tournament', tour: T, player: 0,
        levels: [lvl, lvl],
        hpK: T.play.last ? [T.play.hp, 1] : null,
        mix, chaosBoss, stand, kur, kurActs: kur === 'twist' ? T.play.kurActs.slice(m.r) : null, flat: !!boss,
        canRetry: !m.retried,
        onEnd(r0) {
          const r = back(r0);
          if (r.action === 'menu') go(new Title());
          else if (r.action === 'retry' && !m.retried) { m.retried = true; Flow.playMatch(T, m); }
          else if (r.action === 'skip') { T.simulate(m); go(new Bracket(T, m)); }
          else {
            T.record(m, r.winner, { hp: r.match ? Math.round(r.match.winner.hp) : 0 });
            if (mix === 'boss' && r0.winner === me) SL.Mixup.markBeaten();
            if (kur === 'boss' && r0.winner === me && T.play.level !== 'easy') SL.Kurtora.markBeaten();   // (Easy CPUs don't count)
            // (STORY opens once every mission's been won: js/story/story.js)
            if (SL.Story && last && r0.winner === me && T.play.level !== 'easy') SL.Story.mark(T.play.chaos ? 'chaos' : T.play.last ? 'last' : mix ? 'mix' : kur ? 'rift' : null);
            if (boss && r0.winner && r0.winner !== me) T.play.keeper = them;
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
