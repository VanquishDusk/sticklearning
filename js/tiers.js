/* Stick Legends — the tier list: how every stickman has done in completed tournaments (saved in the browser) */
(function () {
  'use strict';
  const SL = window.SL;
  const KEY = 'sl_tiers_v1';
  // points for how far a fighter got: out in round 1, round 2, the final, or champion (bigger brackets carry on)
  const PTS = [1, 3, 6, 10, 15, 21];
  // average points per tournament needed for each tier (an average entrant in an 8-fighter bracket scores 3.25)
  const TIERS = [
    { id: 'A', min: 6, color: '#ff6b6b' },
    { id: 'B', min: 4.2, color: '#ffa94d' },
    { id: 'C', min: 2.8, color: '#ffd43b' },
    { id: 'D', min: 1.9, color: '#8ce99a' },
    { id: 'E', min: 1.3, color: '#74c0fc' },
    { id: 'F', min: -1, color: '#b197fc' },
  ];
  const id = (d) => (d && (d.id || d)) || null;

  const Tiers = (SL.Tiers = {
    KEY,
    TIERS,
    data() {
      try { return JSON.parse(localStorage.getItem(KEY)) || { tourneys: 0, f: {} }; } catch (e) { return { tourneys: 0, f: {} }; }
    },
    save(D) { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* private mode */ } },
    /** a tournament has been played to the end: tally everyone in it */
    record(T) {
      if (!T || !T.rounds || !T.champion || T.tierDone) return;
      T.tierDone = true;
      const D = this.data(), reach = {};
      T.rounds.forEach((round, r) => round.forEach((m) => {
        for (const d of [m.a, m.b]) { const k = id(d); if (k) reach[k] = Math.max(reach[k] || 0, r); }
      }));
      const champ = id(T.champion);
      reach[champ] = T.R;
      for (const k in reach) {
        const e = D.f[k] || (D.f[k] = { n: 0, pts: 0, titles: 0, finals: 0, wins: 0 });
        e.n++;
        e.pts += PTS[Math.min(reach[k], PTS.length - 1)];
        if (k === champ) e.titles++;
        if (reach[k] >= T.R - 1) e.finals++;
      }
      T.rounds.forEach((round) => round.forEach((m) => { const w = id(m.w); if (w && m.a && m.b && D.f[w]) D.f[w].wins++; }));
      D.tourneys = (D.tourneys || 0) + 1;
      this.save(D);
    },
    /** every fighter with at least one completed tournament, best first, with its tier */
    list() {
      const D = this.data(), out = [];
      for (const k in D.f) {
        const def = SL.Roster.find((d) => d.id === k), e = D.f[k];
        if (!def || !e.n) continue;
        const avg = e.pts / e.n;
        out.push(Object.assign({ def, avg, tier: TIERS.find((t) => avg >= t.min).id }, e));
      }
      return out.sort((a, b) => b.avg - a.avg || b.titles - a.titles || b.n - a.n);
    },
    reset() { try { localStorage.removeItem(KEY); } catch (e) { /* */ } },
  });
})();
