// Display toggles, saved in localStorage.
(function () {
  const SL = (window.SL = window.SL || {});
  const KEY = 'sl_settings';
  const S = { hideIcons: false, hideCallouts: false, hideClash: false, hideTalk: false, noTerrain: false, noGore: false, noEpic: false };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* ignore */ }
  SL.Settings = {
    get(k) { return !!S[k]; },
    toggle(k) {
      S[k] = !S[k];
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ }
      return S[k];
    },
  };
})();
