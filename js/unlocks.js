/* Stick Legends — unlockable fighters.

   A fighter becomes unlockable by giving its definition an `unlock` block:

     unlock: {
       hint: 'Win a tournament with Juko',            // shown on the locked card (secret: true hides it)
       when: SL.Unlocks.when.champion('juko'),        // or any (ev, stats) => true/false
     }

   It stays out of tournaments, the title screen and the endings gallery until it is unlocked.
   Conditions are checked against events from the current tournament:
     { type: 'match',   winner, loser, round, semi, final, perfect, hp, time, clock, timeout, muted, bet, level, you, chaos }
       (ids; hp = winner's health left, 0..1; clock = what the match clock showed at the KO;
        timeout = the clock ran out and the match went to TIME!; muted = the sound was off when it ended;
        combo = the biggest combo either fighter landed; paused = real seconds the match sat on the pause menu;
        bet = the fighter the player backed before the bracket (null if they didn't bet);
        had = the ids already unlocked when the match ended;
        level = the PLAY-mode difficulty, you = the player's fighter (both null when watching),
        chaos = a PLAY-mode CHAOS RUN, where the player is a different random fighter every match,
        last = a PLAY-mode LAST STAND, where the player's health carries over from match to match,
        mine = in PLAY mode, your own match: { ab: abilities used, ult: ultimate used, low: lowest health
        fraction you fell to, ultKO: your ultimate is what knocked them out } (null for the CPU-vs-CPU matches)
     { type: 'tourney', champion, runnerUp, entrants, matches, bet, level, you, chaos }
   and the saved lifetime stats ({ tourneys, titles: {id: n}, wins: {id: n}, beats: {'a>b': n}, bets, betWins }).

   Before the bracket the player can bet on one of the entrants (T.bet, see the Bet screen in scenes.js):
   events carry it as `bet`, so a fighter can be unlocked by backing the right stickman.

   An unlock can also have live: (match) => true/false, checked every frame of a watched match: it is
   handed out the instant it comes true (a banner says so mid-fight).
   An unlock can have owed: () => true/false too, for something the save already shows was done (a badge): it is
   handed out on the title screen.
   Match conditions are handed out as soon as that match ends; tournament and lifetime ones when the
   tournament finishes. Once a match in a tournament has been skipped (from the bracket or the pause
   menu), nothing more can be earned for the rest of that run. */
(function () {
  'use strict';
  const SL = window.SL;

  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  // fighters who have been replaced: whatever was earned with the old one belongs to the new one now (done once, in place)
  const NOW = { mio: 'masque' };
  (function () {
    const is = (id) => Object.prototype.hasOwnProperty.call(NOW, id), nm = (id) => (is(id) ? NOW[id] : id);
    const list = (a) => (Array.isArray(a) ? a.map(nm).filter((id, i, l) => l.indexOf(id) === i) : a);
    /** { id: value }: numbers add up, anything else the new name keeps */
    const keys = (o, name) => { if (!o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const n = name(k); if (n === k) continue; o[n] = typeof o[k] === 'number' ? (o[n] || 0) + o[k] : o[n] === undefined ? o[k] : o[n]; delete o[k]; } };
    const fix = (k, fn) => { let raw = null; try { raw = localStorage.getItem(k); } catch (e) { return; } if (!raw || !Object.keys(NOW).some((id) => raw.indexOf(id) >= 0)) return; let v; try { v = JSON.parse(raw); } catch (e) { return; } if (!v) return; v = fn(v) || v; if (JSON.stringify(v) !== raw) save(k, v); };
    fix('sl_unlocks', list); fix('sl_endings', list);
    fix('sl_stats', (v) => { keys(v.titles, nm); keys(v.wins, nm); keys(v.beats, (k) => k.split('>').map(nm).join('>')); v.last = nm(v.last); });
    fix('sl_play_wins_v1', (v) => { for (const k in v) keys(v[k], nm); });
    for (const q of ['sl_play', 'sl-training']) fix(q, (v) => { for (const k in v) if (typeof v[k] === 'string') v[k] = nm(v[k]); });
  })();

  const blankStats = () => ({ tourneys: 0, titles: {}, wins: {}, beats: {}, bets: 0, betWins: 0, last: null });

  SL.Unlocks = {
    KEY: 'sl_unlocks',
    SKEY: 'sl_stats',

    // ---------------- saved state ----------------
    all() { return load(this.KEY, []); },
    has(id) { return this.all().indexOf(id) >= 0; },
    give(id) { const a = this.all(); if (a.indexOf(id) < 0) { a.push(id); save(this.KEY, a); } },
    stats() { return Object.assign(blankStats(), load(this.SKEY, {})); },
    /** forget every unlock and stat (for testing) */
    reset() { try { localStorage.removeItem(this.KEY); localStorage.removeItem(this.SKEY); } catch (e) { /* */ } },

    // ---------------- the roster as the player sees it ----------------
    isLocked(d) { return !!(d && d.unlock) && !this.has(d.id); },
    /** fighters that can be drawn into a tournament */
    available() { return SL.Roster.filter((d) => !this.isLocked(d)); },
    locked() { return SL.Roster.filter((d) => this.isLocked(d)); },
    /** how to earn a locked fighter: secret ones too, so every locked page says what to do */
    hint(d) {
      const h = d.unlock.hint, p = typeof d.unlock.progress === 'function' ? safe(() => d.unlock.progress()) : '';
      return (h || '? ? ?') + (p ? '  (' + p + ')' : '');
    },

    /** anybody the save has already earned but who was never handed over: unlocks them and returns them */
    owed() {
      const got = this.locked().filter((d) => typeof d.unlock.owed === 'function' && !(SL.Debug && SL.Debug.isOff(d.id)) && safe(() => d.unlock.owed()));
      for (const d of got) this.give(d.id);
      return got;
    },

    // ---------------- one tournament run ----------------
    /** start tracking a tournament */
    begin(T) { T.run = { clean: true, pending: [], matches: [], fresh: [] }; },
    /** a match was skipped: nothing can be earned for the rest of this tournament */
    taint(T) {
      if (!T.run) this.begin(T);
      T.run.clean = false;
      T.run.pending.length = 0;
    },
    clean(T) { return !T.run || T.run.clean; },
    /** a watched match finished. ev: { winner, loser, round, final, hp, time, clock } (defs or ids) */
    match(T, ev) {
      if (!T.run) this.begin(T);
      if (!T.run.clean) return;
      // had: what was already unlocked when the match ended, so a condition can follow on from another unlock
      // without being met by the very match that handed that one out (it's checked again when the tournament ends)
      const e = Object.assign({ type: 'match' }, ev, { winner: id(ev.winner), loser: id(ev.loser), bet: id(T.bet) || null, had: this.all() }, playInfo(T));
      e.perfect = e.hp >= 0.999;
      T.run.matches.push(e);
      this.check(e, this.stats(), T.run.pending);
      this.award(T);
    },
    /** hand out everything earned so far, straight away */
    award(T) {
      const run = T.run;
      for (const d of run.pending) if (!this.has(d.id)) { this.give(d.id); run.fresh.push(d); }
      run.pending.length = 0;
    },
    /** during a watched match: any live condition that just came true is unlocked on the spot. Returns those */
    live(T, m) {
      if (!T.run) this.begin(T);
      if (!T.run.clean) return [];
      if (!m._liveU) m._liveU = this.locked().filter((d) => typeof d.unlock.live === 'function');
      if (!m._liveU.length) return [];
      const got = [];
      for (const d of m._liveU.slice()) {
        let ok = false;
        try { ok = !!d.unlock.live(m); } catch (e) { ok = false; }
        if (!ok) continue;
        m._liveU.splice(m._liveU.indexOf(d), 1);
        if (this.has(d.id)) continue;
        this.give(d.id);
        T.run.fresh.push(d);
        got.push(d);
      }
      return got;
    },
    /** the fighters unlocked since last asked (they get their NEW CHALLENGER! reveal) */
    takeFresh(T) {
      if (!T.run || !T.run.fresh) return [];
      const a = T.run.fresh.slice();
      T.run.fresh.length = 0;
      return a;
    },
    /**
     * the tournament is over: if it was clean, record the stats and hand out everything earned.
     * Returns the fighter definitions unlocked just now (empty if none, or if a match was skipped)
     */
    finish(T) {
      if (!T.run) this.begin(T);
      const run = T.run;
      if (run.done) return [];
      run.done = true;
      if (!run.clean) return [];
      // lifetime stats only count clean tournaments
      const S = this.stats();
      S.tourneys++;
      const champ = id(T.champion);
      S.titles[champ] = (S.titles[champ] || 0) + 1;
      // the reigning champion, for the next tournament (stats.last)
      S.last = champ;
      if (T.bet) { S.bets = (S.bets || 0) + 1; if (id(T.bet) === champ) S.betWins = (S.betWins || 0) + 1; }
      for (const e of run.matches) {
        S.wins[e.winner] = (S.wins[e.winner] || 0) + 1;
        S.beats[e.winner + '>' + e.loser] = (S.beats[e.winner + '>' + e.loser] || 0) + 1;
      }
      save(this.SKEY, S);
      const fin = T.rounds[T.R - 1][0];
      const ev = {
        type: 'tourney', champion: champ, runnerUp: id(fin.w === fin.a ? fin.b : fin.a),
        entrants: T.rounds[0].reduce((a, m) => a.concat([m.a, m.b].filter(Boolean).map(id)), []), matches: run.matches,
        bet: id(T.bet) || null,
      };
      Object.assign(ev, playInfo(T));
      this.check(ev, S, run.pending);
      // stat milestones (win 3 titles...) can be reached by any event, so look once more with the new totals
      for (const e of run.matches) this.check(e, S, run.pending);
      const got = [];
      for (const d of run.pending) if (!this.has(d.id)) { this.give(d.id); got.push(d); }
      return got;
    },
    /** add every locked fighter whose condition this event meets to out */
    check(ev, stats, out) {
      for (const d of this.locked()) {
        if (out.indexOf(d) >= 0 || typeof d.unlock.when !== 'function') continue;
        let ok = false;
        try { ok = !!d.unlock.when(ev, stats); } catch (e) { ok = false; }
        if (ok) out.push(d);
      }
    },

    // ---------------- ready-made conditions ----------------
    when: {
      /** X wins a tournament */
      champion: (x) => (ev) => ev.type === 'tourney' && ev.champion === x,
      /** X beats Y in a watched match. o: { round: 'GRAND FINAL', final: true, perfect: true } narrow it down */
      beat: (x, y, o) => (ev) => ev.type === 'match' && ev.winner === x && (!y || ev.loser === y) &&
        (!o || ((o.round === undefined || ev.round === o.round) && (o.final === undefined || ev.final === o.final) && (!o.perfect || ev.perfect))),
      /** a watched match goes all the way to TIME! (X, if given, is the one who wins it) */
      timeout: (x) => (ev) => ev.type === 'match' && !!ev.timeout && (!x || ev.winner === x),
      /** X wins with at least `hp` (0..1) of their health left */
      dominate: (x, hp) => (ev) => ev.type === 'match' && ev.winner === x && ev.hp >= hp,
      /** X has won `n` tournaments in all (clean ones only) */
      titles: (x, n) => (ev, S) => (S.titles[x] || 0) >= n,
      /** n clean tournaments finished, whoever won */
      tourneys: (n) => (ev, S) => S.tourneys >= n,
      /** X and Y meet in the Grand Final */
      finalists: (x, y) => (ev) => ev.type === 'tourney' && ((ev.champion === x && ev.runnerUp === y) || (ev.champion === y && ev.runnerUp === x)),
      /** the fighter you bet on wins the whole tournament */
      betWins: () => (ev) => ev.type === 'tourney' && !!ev.bet && ev.champion === ev.bet,
      /** the fighter you bet on makes it to the Grand Final (handed out the moment they win their semifinal) */
      betFinal: () => (ev) => ev.type === 'match' && !!ev.bet && ((ev.semi && ev.winner === ev.bet) || (ev.final && (ev.winner === ev.bet || ev.loser === ev.bet))),
      /** the champion of the last (clean) tournament gets knocked out of this one */
      fallen: () => (ev, S) => ev.type === 'match' && !!S.last && ev.loser === S.last,
      /** n winning bets in all (clean tournaments only) */
      betsWon: (n) => (ev, S) => (S.betWins || 0) >= n,
      /** c, but only once X was already unlocked before the match that meets it */
      after: (x, c) => (ev, S) => ev.type === 'match' && !!ev.had && ev.had.indexOf(x) >= 0 && c(ev, S),
      any: (...c) => (ev, S) => c.some((f) => f(ev, S)),
      all: (...c) => (ev, S) => c.every((f) => f(ev, S)),
    },
  };

  function id(d) { return d && typeof d === 'object' ? d.id : d; }
  function safe(f) { try { return f(); } catch (e) { return ''; } }
  /** in PLAY mode: who the player is (you), at what level, and whether it's a CHAOS RUN */
  function playInfo(T) {
    const P = T.play;
    if (!P) return { level: null, you: null, chaos: false, last: false, mix: false, kur: false };
    return { level: P.level || null, you: id(P.you && (P.you.base || P.you)), chaos: !!P.chaos, last: !!P.last, mix: !!P.mix, kur: !!P.kur };
  }
})();
