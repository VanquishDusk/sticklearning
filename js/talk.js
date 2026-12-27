/* Stick Legends — fight dialogue: the stickmen talk to each other before and during a match,
   and what they say can change the fight (moods). The lines themselves live in talk-lines.js. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX;
  const Au = () => SL.Audio;
  const INK = SL.INK;

  // ---------------- moods: what a line can do to a fighter ----------------
  // dmg: damage dealt, take: damage taken, react/block/aggr: how the CPU fights while it lasts
  const MOODS = (SL.MOODS = {
    enraged: { label: 'ENRAGED', color: '#e2412b', rgb: '226,65,43', dur: 9, dmg: 1.15, take: 1.1, react: 0.8, block: 0.45, aggr: 0.15 },
    focused: { label: 'FOCUSED', color: '#2e8be0', rgb: '46,139,224', dur: 9, dmg: 1, take: 0.88, react: 0.7, block: 1.5, aggr: 0 },
    rattled: { label: 'RATTLED', color: '#8a64c8', rgb: '138,100,200', dur: 7, dmg: 0.88, take: 1.1, react: 1.4, block: 0.6, aggr: -0.12 },
    resolve: { label: 'RESOLVE', color: '#e3a114', rgb: '240,180,40', dur: 12, dmg: 1.18, take: 0.8, react: 0.75, block: 1.3, aggr: 0.1 },
  });
  /** what multiplies k ('dmg' dealt, 'take' damage taken, ...) for a fighter right now: their mood, times a champion's
      stage (champ), a boss's stage (chaosK) and a rule somebody has put on the fight (chaosZ). 1 when there's nothing on them */
  SL.moodK = function (f, k) {
    if (!f) return 1; let r = 1; for (const q of [f.mood && MOODS[f.mood.id], f.champ, f.chaosK, f.chaosZ]) if (q && q[k] !== undefined) r *= q[k];
    return r;
  };

  const DATA = () => SL.TalkData || { fighters: {}, pairs: {} };
  const GENERIC = {
    temper: 'cool',
    hello: ['Let\'s do this.'],
    taunt: ['Stay down.'],
    reply: ['Is that all?'],
    hurt: ['...That hurt.'],
    resolve: { QF: ['Not yet.'], SF: ['Not yet.'], GF: ['Not yet.'] },
    stakes: { SF: ['One more.'], GF: ['This is everything.'] },
    win: { QF: ['Good fight.'], SF: ['One more.'], GF: ['It\'s over.'] },
  };
  const linesOf = (d) => DATA().fighters[d.id] || GENERIC;
  const nameOf = (d) => d.name.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  // lines used recently anywhere (avoid hearing the same one twice in a tournament)
  const recent = [];
  function pick(arr) {
    if (!arr || !arr.length) return null;
    const fresh = arr.filter(function (s) { return recent.indexOf(s) < 0; });
    const s = U.pick(fresh.length ? fresh : arr);
    recent.push(s);
    if (recent.length > 60) recent.shift();
    return s;
  }
  const byStage = (o, st) => (o && (o[st] || o.QF || o.SF)) || null;

  /** reading time for a line */
  const lifeOf = (s) => U.clamp(1.15 + s.length * 0.05, 2.0, 6.0);

  class Talk {
    constructor(m) {
      this.m = m;
      this.on = !SL.Settings.get('hideTalk');
      this.stage = m.final ? 'GF' : m.o.label === 'SEMIFINAL' ? 'SF' : 'QF';
      this.pair = this.pairOf();
      this.q = [];
      this.cur = null;
      this.wait = 0;
      this.go = false;
      this.gap = 0;
      this.ft = 0;
      this.taunts = 0;
      this.midDone = false;
      this.stakesDone = this.stage === 'QF';
      this.pending = [];
      this.pops = [];
      for (const f of m.fighters) { f.mood = null; f.tk = { st: f.state, resolved: false, hurt: 0 }; }
    }
    /** the scripted exchange for whoever is fighting right now */
    pairOf() {
      const [a, b] = this.m.fighters;
      const ids = [a.def.id, b.def.id].sort();
      return DATA().pairs[ids[0] + '|' + ids[1]] || null;
    }
    /** someone turned into someone else mid-fight (THE MIXUP): the old pair's script no longer has anyone to say it */
    recast() {
      this.q.length = 0;
      this.pair = this.pairOf();
      if (this.pair) this.midDone = false;
    }
    fighterById(id) { return this.m.fighters.find(function (f) { return f.def.id === id; }) || null; }
    /** queue an exchange: items are { f, text, mood: [[fighter, id], ...] } */
    say(items) { for (const it of items) if (it && it.f && it.text) this.q.push(it); }
    line(f, text, moods) { return text && f ? { f, text: this.fill(text, f), mood: moods || null } : null; }
    fill(s, f) {
      const o = this.m.opp(f);
      if (!o) return s;
      return s.replace(/\{o\}/g, nameOf(o.def)).replace(/\{me\}/g, nameOf(f.def));
    }
    busy() { return !!this.cur || this.q.length > 0; }
    /** drop whatever is being said (an ultimate or a KO took over) */
    interrupt() {
      this.q.length = 0;
      if (this.cur) this.cur.life = Math.min(this.cur.life, this.cur.t + 0.22);
    }

    // ---------------- the pre-fight exchange ----------------
    /** builds the opening exchange and returns how long it runs (the intro waits for it) */
    prepIntro() {
      if (!this.on) return 0;
      const m = this.m, [a, b] = m.fighters, P = this.pair;
      if (P && P.open) {
        const self = this;
        P.open.forEach(function (l, i) {
          const f = self.fighterById(l[0]);
          const last = i === P.open.length - 1;
          const moods = last && P.openMood ? Object.keys(P.openMood).map(function (id) { return [self.fighterById(id), P.openMood[id]]; }) : null;
          self.say([self.line(f, l[1], moods)]);
        });
      } else {
        this.say([this.line(a, pick(linesOf(a.def).hello)), this.line(b, pick(linesOf(b.def).hello))]);
      }
      let T = 0;
      for (const it of this.q) T += lifeOf(it.text) + 0.14;
      return T + 0.2;
    }
    /** skipping the intro still applies what was said */
    skipAll() {
      for (const it of this.q) if (it.mood) this.applyMoods(it.mood, true);
      this.q.length = 0;
      if (this.cur) this.cur.life = Math.min(this.cur.life, this.cur.t + 0.15);
    }

    // ---------------- moods ----------------
    applyMoods(list, quiet) {
      for (const [f, id] of list) {
        if (!f || !MOODS[id] || f.hp <= 0) continue;
        const md = MOODS[id];
        const dur = md.dur * (id === 'resolve' && this.stage === 'GF' ? 1.25 : 1);
        f.mood = { id, t: dur, dur };
        this.pops.push({ f, id, t: 0, life: 1.7 });
        if (!quiet || this.m.phase === 'fight') {
          const c = f.center();
          FX.ring(c.x, c.y, { r0: 20, r1: 120, life: 0.4, color: md.rgb, w: 6, add: false });
        }
        Au().play(id === 'resolve' ? 'charge' : id === 'focused' ? 'chime' : id === 'rattled' ? 'tick' : 'taiko', id === 'enraged' ? 0.45 : 0.7);
        if (id === 'resolve') { this.m.flash(md.rgb, 0.25); this.m.cam.shake(6); }
      }
    }

    // ---------------- hooks from the match ----------------
    onUltEnd(c) {
      if (!this.on || c.o.hp <= 0) return;
      this.pending.push({ type: 'hurt', f: c.o, by: c.f, t: 0 });
    }
    /** the winner's last word; returns how long it needs (0 if nothing to say) */
    prepWin(w) {
      for (const f of this.m.fighters) f.mood = null; // the fight is over: so are the moods
      this.pending.length = 0;
      if (!this.on || w.hp <= 0) return 0;
      const pool = byStage(linesOf(w.def).win, this.stage);
      const s = pick(pool);
      if (!s) return 0;
      this.winQ = this.line(w, s);
      return lifeOf(this.winQ.text);
    }
    sayWin() { if (this.winQ) { this.q.length = 0; this.say([this.winQ]); this.winQ = null; this.go = true; } }

    // ---------------- the director: who talks, and when ----------------
    update(dt) {
      if (!this.on) return;
      const m = this.m;
      if (this.cur) {
        this.cur.t += dt;
        if (this.cur.t >= this.cur.life) { this.cur = null; this.wait = 0.14; }
      }
      if (!this.cur && this.q.length && this.go) {
        this.wait -= dt;
        if (this.wait <= 0) this.next();
      }
      if (!this.busy()) this.gap += dt;
      for (let i = this.pops.length - 1; i >= 0; i--) { this.pops[i].t += dt; if (this.pops[i].t > this.pops[i].life) this.pops.splice(i, 1); }
      if (m.phase !== 'fight') return;
      this.ft += dt;
      // moods wear off; while they last the fighter shows them
      for (const f of m.fighters) {
        if (!f.mood) continue;
        f.mood.t -= dt;
        if (f.mood.t <= 0 || f.hp <= 0) { f.mood = null; continue; }
        if (Math.random() < dt * 14) this.aura(f, MOODS[f.mood.id], f.mood.id);
      }
      if (m.timeStop || m.lock || (m.mixer && m.mixer.scene)) return;
      this.direct(dt);
    }
    next() {
      const it = this.q.shift();
      this.cur = { f: it.f, text: it.text, t: 0, life: it.life || lifeOf(it.text), act: /^\*.*\*$/.test(it.text) };
      if (this.cur.act) this.cur.text = this.cur.text.slice(1, -1);
      if (it.mood) this.applyMoods(it.mood);
      Au().play('tick', 0.35);
      this.gap = 0;
    }
    aura(f, md, id) {
      const c = f.center();
      const x = c.x + U.rand(-22, 22), y = c.y + U.rand(-40, 50);
      if (id === 'enraged') FX.add({ type: 'ember', x, y, vx: U.rand(-30, 30), vy: U.rand(-160, -80), life: 0.5, size: U.rand(3, 5), color: md.rgb });
      else if (id === 'resolve') FX.add({ type: 'ember', x, y: y + 20, vx: U.rand(-20, 20), vy: U.rand(-220, -120), life: 0.7, size: U.rand(3, 6), color: md.rgb });
      else if (id === 'focused') { if (Math.random() < 0.3) FX.ring(c.x, c.y, { r0: 70, r1: 34, life: 0.35, color: md.rgb, w: 2, add: false }); }
      else if (id === 'rattled') FX.add({ type: 'line', x: c.x + U.rand(-30, 30), y: c.y - 70, vx: U.rand(-40, 40), vy: U.rand(-20, 40), life: 0.3, size: 3, len: 10, rot: Math.random() * 6.3, color: md.rgb });
    }
    direct(dt) {
      const m = this.m, st = this.stage;
      const [a, b] = m.fighters;
      // watch for knockdowns
      const downs = [];
      for (const f of m.fighters) {
        if (f.state !== f.tk.st && f.state === 'down') downs.push(f);
        f.tk.st = f.state;
      }
      if (this.busy()) return;
      // 1. the last stand: low health, they remember what they're fighting for
      for (const f of m.fighters) {
        if (f.tk.resolved || f.hp <= 0 || f.hp / f.maxHp > 0.3 || !f.isFree()) continue;
        f.tk.resolved = true;
        const ch = st === 'GF' ? 1 : st === 'SF' ? 0.8 : 0.55;
        if (this.gap > 1.2 && Math.random() < ch) {
          this.say([this.line(f, pick(byStage(linesOf(f.def).resolve, st)), [[f, 'resolve']])]);
          return;
        }
      }
      // 2. surviving an ultimate
      for (let i = this.pending.length - 1; i >= 0; i--) {
        const p = this.pending[i];
        p.t += dt;
        if (p.t > 4 || p.f.hp <= 0) { this.pending.splice(i, 1); continue; }
        if (!p.f.isFree() || this.gap < 1) continue;
        this.pending.splice(i, 1);
        if (Math.random() < 0.8) {
          const hot = linesOf(p.f.def).temper === 'hot';
          this.say([this.line(p.f, pick(linesOf(p.f.def).hurt), hot ? [[p.f, 'enraged']] : null)]);
          return;
        }
      }
      // 3. semifinal / Grand Final: what they're fighting for
      if (!this.stakesDone && this.gap > 6 && (st === 'GF' ? this.ft > 9 : (Math.min(a.hp / a.maxHp, b.hp / b.maxHp) < 0.7 || this.ft > 35))) {
        if (a.isFree() && b.isFree()) {
          this.stakesDone = true;
          const lo = a.hp / a.maxHp <= b.hp / b.maxHp ? a : b, hi = m.opp(lo);
          this.say([this.line(lo, pick(linesOf(lo.def).stakes && linesOf(lo.def).stakes[st])), this.line(hi, pick(linesOf(hi.def).stakes && linesOf(hi.def).stakes[st]))]);
          return;
        }
      }
      // 4. their own history: the matchup's mid-fight exchange, in a lull
      const P = this.pair;
      if (!this.midDone && P && P.mid && this.ft > 12 && this.gap > 7 && a.isFree() && b.isFree() && Math.abs(a.x - b.x) > 120 && Math.random() < dt * 0.8) {
        this.midDone = true;
        const self = this;
        P.mid.forEach(function (l, i) {
          const f = self.fighterById(l[0]);
          const last = i === P.mid.length - 1;
          const moods = last && P.midMood ? Object.keys(P.midMood).map(function (id) { return [self.fighterById(id), P.midMood[id]]; }) : null;
          self.say([self.line(f, l[1], moods)]);
        });
        this.go = true;
        return;
      }
      // 5. a knockdown: the one standing gets a word in, and the reply decides who it lands on
      if (downs.length && this.taunts < 2 && this.gap > 8 && this.ft > 6 && (this.midDone || !P)) {
        const tg = downs[0], by = m.opp(tg);
        if (by.hp > 0 && by.state !== 'down' && Math.random() < 0.4) {
          this.taunts++;
          this.taunt(by, tg);
        }
      }
    }
    taunt(by, tg) {
      const L = linesOf(tg.def);
      let mood, who = tg, pool = L.reply;
      switch (L.temper) {
        case 'hot': mood = 'enraged'; break;
        case 'soft': mood = 'rattled'; break;
        case 'dread': mood = 'rattled'; who = by; break; // a chilling answer: the taunt backfires
        case 'luck': mood = Math.random() < 0.5 ? 'enraged' : 'focused'; pool = L.reply[mood]; break;
        // two halves take it in turns: one flies off the handle, the next one shrugs it off (Duko)
        case 'split': tg.splitTalk = !tg.splitTalk; mood = tg.splitTalk ? 'enraged' : 'focused'; pool = L.reply[mood]; break;
        default: mood = 'focused'; // shrugged off: it only sharpens them
      }
      this.say([this.line(by, pick(linesOf(by.def).taunt)), this.line(tg, pick(pool), [[who, mood]])]);
    }

    // ---------------- drawing ----------------
    draw(ctx) {
      if (!this.on) return;
      if (this.cur) this.drawBubble(ctx, this.cur);
      for (const p of this.pops) this.drawPop(ctx, p);
    }
    layout(ctx, b) {
      if (b.lines) return;
      const UI = SL.UI;
      ctx.font = (b.act ? 'italic ' : '') + '700 23px ' + UI.FONT2;
      const words = b.text.split(' '), lines = [];
      let cur = '';
      for (const w of words) {
        const t = cur ? cur + ' ' + w : w;
        if (ctx.measureText(t).width > 360 && cur) { lines.push(cur); cur = w; } else cur = t;
      }
      if (cur) lines.push(cur);
      b.lines = lines;
      b.w = Math.max(120, Math.max.apply(null, lines.map(function (l) { return ctx.measureText(l).width; })) + 40);
      b.h = lines.length * 26 + 28;
      ctx.font = 'italic 19px ' + UI.FONT;
      b.nw = ctx.measureText(b.f.def.name).width + 26;
    }
    drawBubble(ctx, b) {
      const UI = SL.UI, Art = SL.Art, m = this.m, f = b.f;
      this.layout(ctx, b);
      const dark = !!linesOf(f.def).dark;
      const J = f.pup.J;
      const P = m.cam.toScreen(J.head.x, J.head.y - 24 * J.s);
      const bx = U.clamp(P.x - b.w / 2 + (f === m.fighters[0] ? -30 : 30), 16, 1264 - b.w);
      const lift = m.callouts.some(function (c) { return c.f === f; }) ? 44 : 0;
      // stay under the HUD (and clear of the pause button in the middle)
      const top = bx < 680 && bx + b.w > 600 ? 168 : 128;
      const by = U.clamp(P.y - 40 - lift - b.h, top, 560 - b.h);
      const inK = U.ease.outBack(U.clamp(b.t / 0.16, 0, 1));
      const a = U.clamp((b.life - b.t) / 0.22, 0, 1);
      const tx = U.clamp(P.x, bx + 26, bx + b.w - 26);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(tx, by + b.h);
      ctx.scale(0.75 + 0.25 * inK, 0.75 + 0.25 * inK);
      ctx.translate(-tx, -(by + b.h));
      const fill = dark ? INK : '#ffffff', edge = dark ? f.def.colors.main : INK;
      // the tail points at the speaker
      ctx.lineJoin = 'round';
      if (P.y > by + b.h + 6) {
        const tipY = Math.min(P.y, by + b.h + 34);
        const tipX = U.lerp(tx, P.x, 0.5);
        ctx.beginPath();
        ctx.moveTo(tx - 13, by + b.h - 2);
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(tx + 13, by + b.h - 2);
        ctx.fillStyle = fill; ctx.strokeStyle = edge; ctx.lineWidth = 3;
        ctx.fill(); ctx.stroke();
      }
      ctx.beginPath();
      ctx.roundRect(bx, by, b.w, b.h, 14);
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = edge; ctx.lineWidth = 3; ctx.stroke();
      // cover the tail's seam
      if (P.y > by + b.h + 6) { ctx.fillStyle = fill; ctx.fillRect(tx - 10, by + b.h - 4, 20, 3); }
      // name tag in the speaker's colour
      UI.slant(ctx, bx + 12, by - 15, b.nw, 24, 7, f.def.colors.main, INK, 2.5);
      Art.text(ctx, f.def.name, bx + 12 + b.nw / 2, by + 3, { size: 19, italic: true, color: '#fff' });
      // typewriter reveal
      let left = Math.floor(b.t * 62);
      ctx.font = (b.act ? 'italic ' : '') + '700 23px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = b.act ? (dark ? '#b9b4ab' : '#6b665e') : dark ? '#ffffff' : INK;
      for (let i = 0; i < b.lines.length && left > 0; i++) {
        const s = b.lines[i].slice(0, left);
        left -= b.lines[i].length + 1;
        ctx.fillText(s, bx + 20, by + 34 + i * 26);
      }
      ctx.restore();
    }
    drawPop(ctx, p) {
      const UI = SL.UI, Art = SL.Art, md = MOODS[p.id], f = p.f;
      const P = this.m.cam.toScreen(f.x, f.y);
      const k = p.t / p.life;
      const inK = U.ease.outBack(U.clamp(p.t / 0.18, 0, 1));
      const a = k > 0.75 ? (1 - k) / 0.25 : 1;
      const txt = md.label + '!';
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(U.clamp(P.x, 120, 1160), Math.min(P.y + 34, 640));
      ctx.scale(inK, inK);
      ctx.font = 'italic 30px ' + UI.FONT;
      const w = ctx.measureText(txt).width + 34;
      UI.slant(ctx, -w / 2, -24, w, 34, 10, md.color, INK, 3);
      Art.text(ctx, txt, 0, 4, { size: 30, italic: true, color: '#fff' });
      ctx.restore();
    }
    /** the mood chip under a fighter's health bar */
    drawChip(ctx, f, x, y, L) {
      if (!f.mood) return;
      const UI = SL.UI, Art = SL.Art, md = MOODS[f.mood.id];
      ctx.font = 'italic 18px ' + UI.FONT;
      const w = ctx.measureText(md.label).width + 28;
      const x0 = L ? x : x - w;
      const blink = f.mood.t < 1.5 && Math.sin(this.m.t * 18) < 0;
      ctx.save();
      if (blink) ctx.globalAlpha = 0.45;
      UI.slant(ctx, x0, y, w, 24, 8, md.color, INK, 2.5);
      Art.text(ctx, md.label, x0 + w / 2, y + 19, { size: 18, italic: true, color: '#fff' });
      ctx.fillStyle = md.color;
      const fr = U.clamp(f.mood.t / f.mood.dur, 0, 1);
      ctx.fillRect(x0 + 6, y + 28, (w - 12) * fr, 3);
      ctx.restore();
    }
  }
  SL.Talk = Talk;
})();
