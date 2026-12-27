/* Stick Legends — the debug menu: switch unlocks on and off by hand.

   Two ways in, both on the title screen, and neither says anything until it's right: typing a word, or tapping
   the logo in the right order (CODE and TAPS below).

   Whatever gets changed in here is written down first (KEY), so UNDO can put back exactly what was there before. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, UI = SL.UI, Dd = SL.Doodle, INK = Dd.INK, RED = Dd.RED;
  const Au = () => SL.Audio;
  const CODE = 'nomoresoup', TAPS = ['L', 'E', 'G', 'S', 'man', 'man', 'man'], KEY = 'sl_debug';
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const store = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) { /* private mode */ } };
  const def = (id) => SL.Roster.find((d) => d.id === id), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // these two aren't named anywhere until you have them
  const hush = (d) => (d.id === 'kurtora' || d.id === 'obelus') && SL.Unlocks.isLocked(d);

  // =====================================================================
  // WHAT CAN BE CHANGED: read() is everything the save says about it, write() puts that back
  // =====================================================================
  const inList = (key, id) => ({
    read: () => load(key, []).indexOf(id) >= 0,
    write(v) { const a = load(key, []).filter((x) => x !== id); if (v) a.push(id); store(key, a); },
  });
  const PARTS = ['won', 'crown', 'hard', 'on', 'pick'];
  const skin = (id) => ({
    read() { const D = SL.Skins.data(), o = {}; for (const p of PARTS) if (D[p] && D[p][id] !== undefined) o[p] = D[p][id]; return o; },
    write(v) { const D = SL.Skins.data(); for (const p of PARTS) { D[p] = D[p] || {}; if (v[p] === undefined) delete D[p][id]; else D[p][id] = v[p]; } SL.Skins.save(D); },
  });
  const boss = (id) => ({
    read: () => SL.Bosses.data().beaten[id] || null,
    write(v) { const D = SL.Bosses.data(); if (v) D.beaten[id] = v; else delete D.beaten[id]; SL.Bosses.save(D); },
  });
  const MWON = 'sl_missions_won', BADGE = { mix: 'sl_mixup_beaten', rift: 'sl_kurtora' };
  const mission = (id) => ({
    read: () => [load(MWON, {})[id] ? 1 : 0, BADGE[id] && String(load(BADGE[id], 0)) === '1' ? 1 : 0],
    write(v) { const M = load(MWON, {}); if (v[0]) M[id] = 1; else delete M[id]; store(MWON, Object.keys(M).length ? M : null); if (BADGE[id]) store(BADGE[id], v[1] ? '1' : null); },
  });
  const story = { read: () => load('sl_story', null), write: (v) => store('sl_story', v) };
  const thing = (k) => { const c = k.indexOf(':'), id = k.slice(c + 1); return { f: () => inList(SL.Unlocks.KEY, id), e: () => inList(SL.Endings.KEY, id), s: () => skin(id), b: () => boss(id), m: () => mission(id), y: () => story }[k.slice(0, c)](); };

  /** what the save already shows was done, but hasn't been handed over yet (the title screen does that) */
  const owed = (d) => { try { return SL.Unlocks.isLocked(d) && !!d.unlock.owed && !!d.unlock.owed(); } catch (e) { return false; } };
  const Log = {
    all: () => load(KEY, {}),
    set(list) {
      const L = Log.all();
      for (const [k, v] of list) { const t = thing(k); if (L[k] === undefined) L[k] = { was: t.read() }; t.write(v); if (k[0] === 'f') L[k].off = !v; else if (k[0] === 'm' || k[0] === 'y') for (const q in L) delete L[q].off; }
      // anybody who's about to turn up because of it goes on the list too, so UNDO can send them home
      for (const d of SL.Roster) if (owed(d) && L['f:' + d.id] === undefined) L['f:' + d.id] = { was: false };
      for (const k in L) if (same(thing(k).read(), L[k].was) && !(k[0] === 'f' && owed(def(k.slice(2)) || {}))) delete L[k];
      store(KEY, Object.keys(L).length ? L : null);
    },
    count: () => Object.keys(Log.all()).length,
    undo() { const L = Log.all(); for (const k in L) thing(k).write(L[k].was); store(KEY, null); },
  };

  // =====================================================================
  // GETTING IN
  // =====================================================================
  let typed = '', at = 0, tap = 0, tapAt = 0; const eat = [], taps = [];
  /** how many letters of the word have been typed so far */
  const along = () => { for (let n = Math.min(CODE.length, typed.length); n > 0; n--) if (typed.slice(-n) === CODE.slice(0, n)) return n; return 0; };
  const onTitle = () => { const G = SL.Game, sc = G && G.scene; return !!sc && sc instanceof SL.Scenes.Title && sc.ready && !G.nextScene; };
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!onTitle() || !/^[a-z]$/i.test(e.key || '')) { typed = ''; return; }
    const now = performance.now(); if (now - at > 3000) typed = ''; at = now;
    typed = (typed + e.key.toLowerCase()).slice(-CODE.length);
    if (along() >= 2) eat.push(e.code); // from the second letter on, the menu and the mute key don't hear it
  });
  // (each tap once, however slowly the game's running: a click in SL.Input lasts for every step of a slow frame)
  const poke = (e) => { if (!onTitle()) { tap = 0; return; } for (const q of e.changedTouches || [e]) { const v = SL.Game.toVirtual(q.clientX, q.clientY); taps.push({ x: v.x, y: v.y, t: performance.now() }); } };
  window.addEventListener('touchstart', poke, { passive: true, capture: true }); window.addEventListener('mousedown', poke, true);
  /** where the letters of the logo are (it's drawn in Title.logo) */
  let spots = null;
  const logo = () => {
    if (spots) return spots; const out = [], step = (c, sz, wd) => Dd.width(c, sz, wd) + 1.95 * 0.085 * sz * wd;
    const x = 48 + step('S', 156, 1.34) + step('T', 156, 1.34); out.push({ c: 'man', x: x - 14, y: 34, w: 54, h: 122 });
    const W = 'LEGENDS', ws = W.split('').map((c) => step(c, 82, 1.5)), k = Dd.width(W, 82, 1.5) / ws.reduce((a, b) => a + b, 0); let lx = 50;
    W.split('').forEach((c, i) => { out.push({ c, x: lx, y: 164, w: ws[i] * k, h: 84 }); lx += ws[i] * k; });
    if (document.fonts && document.fonts.status === 'loaded') spots = out; return out;
  };
  SL.Debug = {
    /** they were switched off in here: the title screen doesn't hand them straight back */
    isOff(id) { const e = Log.all()['f:' + id]; return !!(e && e.off); },
    /** the title screen, once a frame: true if we're leaving it */
    title() {
      const I = SL.Input; let go = false;
      for (const c of eat) delete I.pressed[c]; eat.length = 0;
      if (along() === CODE.length) go = true;
      for (const q of taps) {
        const s = logo().find((r) => UI.inRect(q.x, q.y, r)); if (q.t - tapAt > 2500) tap = 0; tapAt = q.t;
        tap = s && s.c === TAPS[tap] ? tap + 1 : s && s.c === TAPS[0] ? 1 : 0; if (tap === TAPS.length) { go = true; break; }
      }
      taps.length = 0;
      if (!go) return false;
      typed = ''; tap = 0; I.mouse.clicked = false; Au().play('ching', 0.9); SL.Game.go(new Menu()); return true;
    },
    logo, Log,
  };

  // =====================================================================
  // THE MENU
  // =====================================================================
  const LEVEL = ['none', 'champion waiting', 'has the skin', 'skin + hard star'];
  const skinLevel = (id) => { const S = SL.Skins; return !S.has(id) ? 0 : !S.crowned(id) ? 1 : S.hard(id) ? 3 : 2; };
  const skinAt = (n) => Object.assign({}, n > 0 && { won: 1 }, n > 1 && { crown: 1, on: true }, n > 2 && { hard: 1 });
  const TABS = ['FIGHTERS', 'SKINS', 'ENDINGS', 'MISSIONS'], COLS = 10;

  class Menu {
    constructor() { this.t = 0; this.tab = 0; this.cur = 0; this.sure = 0; this.fill(); SL.FX.reset(); }
    /** the cards on this page: { name, sub, on, d: whose face, key, next: what pressing it makes it, all: [on, off] } */
    fill() {
      const R = SL.Roster, U2 = SL.Unlocks, S = SL.Story;
      if (this.tab === 0) this.cards = R.filter((d) => d.unlock).map((d) => { const on = U2.has(d.id); return { d, on, name: hush(d) ? '? ? ?' : d.name, hush: hush(d), key: 'f:' + d.id, next: !on, all: [true, false] }; });
      else if (this.tab === 1) this.cards = R.map((d) => { const n = skinLevel(d.id); return { d, on: n > 1, half: n === 1, star: n === 3, name: hush(d) ? '? ? ?' : d.name, hush: hush(d), skin: n > 1, key: 's:' + d.id, next: skinAt((n + 1) % 4), all: [skinAt(3), {}] }; });
      else if (this.tab === 2) this.cards = R.filter((d) => d.ending).map((d) => { const on = SL.Endings.has(d.id); return { d, on, name: hush(d) ? '? ? ?' : d.name, hush: hush(d), key: 'e:' + d.id, next: !on, all: [true, false] }; });
      else {
        const B = SL.Bosses, C = (this.cards = B.list.map((b) => { const on = B.beaten(b.id); return { on, name: b.name, sub: 'boss beaten (it wakes up at ' + b.need + ' skins, you have ' + B.skins() + ')', key: 'b:' + b.id, next: on ? null : { n: 1, by: [] }, all: [{ n: 1, by: [] }, null] }; }));
        if (S) {
          for (const m of S.missions().filter((x) => x.id !== 'bosses')) { const v = thing('m:' + m.id).read(), on = !!(v[0] || v[1]), yes = [1, BADGE[m.id] ? 1 : 0]; C.push({ on, name: m.name, sub: !on && m.done ? 'counts as won while its fighter is unlocked' : 'mission won', key: 'm:' + m.id, next: on ? [0, 0] : yes, all: [yes, [0, 0]] }); }
          const N = S.chapters.length, done = S.data().done; let n = 0; while (n < N && done[S.chapters[n].id]) n++;
          const upto = (k) => { if (!k) return null; const o = { done: {} }; for (let i = 0; i < k; i++) o.done[S.chapters[i].id] = 1; if (k === N) o.won = 1; else o.at = { ch: S.chapters[k].id, part: 0 }; return o; };
          C.push({ on: n > 0, half: n > 0 && n < N, name: 'STORY', big: n + ' / ' + N, sub: S.open() ? 'chapters finished · press for one more' : 'chapters finished · locked until every mission is won', key: 'y:', next: upto((n + 1) % (N + 1)), all: [upto(N), null] });
        }
      }
      this.cur = U.clamp(this.cur, 0, this.cards.length - 1);
    }
    cols() { return this.tab === 3 ? 2 : this.cards.length > COLS * 6 ? 12 : COLS; }
    rect(i) { const n = this.cols(), c = i % n, r = Math.floor(i / n); return this.tab === 3 ? { x: 40 + c * 608, y: 172 + r * 114, w: 592, h: 100 } : { x: 25 + c * (1240 / n), y: 170 + r * 80, w: 1240 / n - 10, h: 72 }; }
    tabRect(i) { return { x: 40 + i * 178, y: 116, w: 166, h: 40 }; }
    btn(i) { return { x: 500 + i * 150 + (i === 2 ? 14 : 0), y: 655, w: i === 2 ? 446 : 138, h: 40 }; }
    set(list) { Log.set(list); this.fill(); Au().play('select'); }
    press(i) { const c = this.cards[i]; if (!c) return; this.cur = i; this.sure = 0; this.set([[c.key, c.next]]); }
    all(on) { this.sure = 0; this.set(this.cards.map((c) => [c.key, c.all[on ? 0 : 1]])); }
    undo() { if (!Log.count()) { Au().play('back'); return; } if (!this.sure) { this.sure = 4; Au().play('ui'); return; } this.sure = 0; Log.undo(); this.fill(); Au().play('ching', 0.8); }
    go(i) { const n = TABS.length; this.tab = (i + n) % n; this.cur = 0; this.sure = 0; this.fill(); Au().play('ui'); }
    update(dt) {
      this.t += dt; this.sure = Math.max(0, this.sure - dt); const I = SL.Input, M = I.mouse, n = this.cards.length, k = this.cols(), hit = (r) => M.clicked && UI.inRect(M.x, M.y, r); UI.muteClick();
      if (I.hit('back') || (this.backRect && hit(this.backRect))) { M.clicked = false; Au().play('back'); SL.Game.go(new SL.Scenes.Title()); return; }
      if (I.keyPressed('KeyE') || I.keyPressed('Tab')) return this.go(this.tab + 1); if (I.keyPressed('KeyQ')) return this.go(this.tab - 1);
      for (let i = 0; i < TABS.length; i++) if (hit(this.tabRect(i))) { M.clicked = false; return this.go(i); }
      for (let i = 0; i < 3; i++) if (hit(this.btn(i))) { M.clicked = false; return i === 2 ? this.undo() : this.all(i === 0); }
      const was = this.cur; if (I.hit('mLeft')) this.cur = (this.cur - 1 + n) % n; if (I.hit('mRight')) this.cur = (this.cur + 1) % n; if (I.hit('mUp') && this.cur >= k) this.cur -= k; if (I.hit('mDown') && this.cur + k < n) this.cur += k;
      for (let i = 0; i < n; i++) if (UI.inRect(M.x, M.y, this.rect(i))) { if (M.clicked) { M.clicked = false; return this.press(i); } if (M.moved) this.cur = i; }
      if (this.cur !== was) Au().play('ui', 0.5); if (I.hit('confirm')) this.press(this.cur);
    }
    tick(ctx, x, y, s, col) { ctx.strokeStyle = col; ctx.lineWidth = s * 0.34; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - s * 0.6, y); ctx.lineTo(x - s * 0.1, y + s * 0.5); ctx.lineTo(x + s * 0.7, y - s * 0.6); ctx.stroke(); }
    button(ctx, r, label, hot, off) { const I = SL.Input, h = !I.touchMode && !off && UI.inRect(I.mouse.x, I.mouse.y, r); Dd.panel(ctx, r.x, r.y, r.w, r.h, 8, hot ? RED : h ? INK : '#ffffff', off ? '#c4c4ca' : INK, 2.5); ctx.font = '700 18px ' + UI.FONT2; ctx.textAlign = 'center'; ctx.fillStyle = off ? '#b0b0b6' : hot || h ? '#ffffff' : INK; ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 6); }
    draw(ctx) {
      const t = this.t, cs = this.cards, got = cs.filter((c) => c.on).length; SL.Scenes.bg(ctx, t); Dd.header(ctx, 'DEBUG', this.tab === 1 ? 'press a card again for the next step: ' + LEVEL.join(' · ') : 'press a card to switch it on or off');
      TABS.forEach((s, i) => { const r = this.tabRect(i), on = i === this.tab; Dd.panel(ctx, r.x, r.y, r.w, r.h, 8, on ? INK : '#ffffff', INK, 2.5); Dd.title(ctx, s, r.x + r.w / 2, r.y + 29, 25, { color: on ? '#ffffff' : INK, outer: false }); });
      ctx.textAlign = 'right'; ctx.font = '700 20px ' + UI.FONT2; ctx.fillStyle = INK; ctx.fillText(got + ' / ' + cs.length + ' ON', 1240, 143);
      cs.forEach((c, i) => {
        const r = this.rect(i), sel = i === this.cur, x = r.x + r.w / 2; if (sel) Dd.panel(ctx, r.x + 4, r.y + 5, r.w, r.h, 8, RED);
        Dd.panel(ctx, r.x, r.y, r.w, r.h, 8, c.on || c.half ? '#ffffff' : '#e9e9ed', c.on || c.half ? INK : '#b4b4bc', sel ? 3.5 : 2);
        if (this.tab === 3) {
          Dd.title(ctx, c.name, r.x + 26, r.y + 50, 36, { align: 'left', color: c.on ? INK : '#92929a', outer: false }); ctx.textAlign = 'left'; ctx.font = '700 15px ' + UI.FONT2; ctx.fillStyle = '#606068'; ctx.fillText(c.sub, r.x + 26, r.y + 78);
          if (c.big) Dd.title(ctx, c.big, r.x + r.w - 26, r.y + 52, 38, { align: 'right', color: c.on ? RED : '#92929a', outer: false }); else if (c.on) this.tick(ctx, r.x + r.w - 52, r.y + 46, 26, RED); return;
        }
        ctx.save(); ctx.globalAlpha = c.on ? 1 : c.half ? 0.75 : 0.3; if (c.hush) Dd.title(ctx, '?', x, r.y + 42, 36, { color: INK, outer: false }); else Dd.face(ctx, c.skin ? SL.Skins.skinned(c.d) : c.d, x, r.y + 28, 19); ctx.restore();
        let z = 15; ctx.textAlign = 'center'; do ctx.font = '700 ' + z-- + 'px ' + UI.FONT2; while (z > 9 && ctx.measureText(c.name).width > r.w - 10); ctx.fillStyle = c.on || c.half ? INK : '#85858d'; ctx.fillText(c.name, x, r.y + r.h - 8);
        if (c.star) { ctx.font = '22px ' + UI.FONT2; ctx.fillStyle = RED; ctx.fillText('★', r.x + r.w - 15, r.y + 22); } else if (c.on) this.tick(ctx, r.x + r.w - 17, r.y + 16, 11, RED); else if (c.half) { ctx.font = '700 11px ' + UI.FONT2; ctx.fillStyle = RED; ctx.textAlign = 'right'; ctx.fillText('WON', r.x + r.w - 6, r.y + 15); }
      });
      const n = Log.count(); this.button(ctx, this.btn(0), 'ALL ON'); this.button(ctx, this.btn(1), 'ALL OFF'); this.button(ctx, this.btn(2), !n ? 'NOTHING CHANGED IN HERE YET' : this.sure ? 'SURE? PRESS AGAIN TO UNDO' : 'PUT BACK MY REAL SAVE (' + n + ' CHANGED)', this.sure > 0, !n);
      this.backRect = UI.hint(ctx, SL.Input.touchMode ? '◀ BACK' : '[ESC] BACK', 30, 688); if (!SL.Input.touchMode) UI.hint(ctx, '[Q] [E] TABS', 160, 688); SL.Scenes.chrome(ctx, this);
    }
  }
  SL.Scenes.Debug = Menu;
})();
