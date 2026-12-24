/* Stick Legends — STORY MODE: THE RED LINE. Part 1: the save, the lock, and how everybody sounds.

   The story is chapters (chapters-*.js), each a list of parts. A part is a generator that sets a stage, plays its scenes and its fights one
   after another (story-run.js runs it), so a chapter reads from top to bottom like a script. Losing a fight goes back to the start of the part.

     story.js          the save, the lock, the voices (this file)
     story-text.js     lettering: speech bubbles, corrections, narration
     story-match.js    a fight with sides: many foes, friends, a stage that scrolls, holes in the floor
     story-run.js      the script player: say, walk, camera, waves, duels, bosses
     story-fx.js       being crossed out, and other things ink does
     story-art.js      the stages
     story-mobs.js     the marks: what the red pen leaves crawling about
     story-cast.js     the three who are only in this
     boss-*.js         the bosses
     story-menu.js     the ledger (chapter select), the title button, the credits */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U;
  const KEY = 'sl_story', MKEY = 'sl_missions_won';
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };

  const S = (SL.Story = {
    /** { id, n, name, kanji, who, col, parts: [{ id, name, run(S) }] } in order */
    chapters: [],
    add(c) { c.n = S.chapters.length + 1; S.chapters.push(c); return c; },
    chapter(id) { return S.chapters.find((c) => c.id === id); },
    RED: '#d3101c', PAPER: '#fbf8f1',

    // ---------------- the save: { done: {chapter id: 1}, at: { ch, part }, cut: [names], won } ----------------
    data() { const d = load(KEY, {}); d.done = d.done || {}; return d; },
    save(o) { const d = Object.assign(S.data(), o); store(KEY, d); return d; },
    /** there's only the one way to play it */
    level() { return 'hard'; },
    /** how far the book is open: chapters up to and including this index */
    reach() { const D = S.data().done; let i = 0; while (i < S.chapters.length - 1 && D[S.chapters[i].id]) i++; return S.all ? S.chapters.length - 1 : i; },
    finish(ch) {
      const D = S.data(), i = S.chapters.indexOf(ch), last = i === S.chapters.length - 1;
      D.done[ch.id] = 1; if (last) D.won = 1;
      D.at = last ? null : { ch: S.chapters[i + 1].id, part: 0 };
      store(KEY, D);
    },

    // ---------------- the lock: only once every mission has been beaten ----------------
    /** a mission was won (scenes.js says so) */
    mark(id) { if (!id) return; const d = load(MKEY, {}); d[id] = 1; store(MKEY, d); },
    /** every mission: { id, name, done, how } */
    missions() {
      const M = load(MKEY, {}), has = (id) => { const d = SL.Roster.find((x) => x.id === id); return !!d && !SL.Unlocks.isLocked(d); }, out = [], B = SL.Bosses;
      const list = (B && B.list) || [], beat = list.filter((b) => B.beaten(b.id)).length;
      if (list.length) out.push({ id: 'bosses', name: 'BOSSES', done: beat >= list.length, how: beat + ' of ' + list.length + ' put back to sleep' });
      out.push({ id: 'chaos', name: 'CHAOS RUN', done: !!M.chaos || has('entropy'), how: 'win one on Normal or Hard' });
      out.push({ id: 'last', name: 'LAST STAND', done: !!M.last || has('bringer'), how: 'win one on Normal or Hard' });
      if (SL.Mixup) out.push({ id: 'mix', name: 'THE MIXUP', done: !!M.mix || SL.Mixup.beaten() || (!!SL.Mixup.play && !SL.Unlocks.isLocked(SL.Mixup.play)), how: 'beat what waits at the end' });
      if (SL.Kurtora) out.push({ id: 'rift', name: 'THE RIFT', done: !!M.rift || SL.Kurtora.beaten() || (!!SL.Kurtora.play && !SL.Unlocks.isLocked(SL.Kurtora.play)), how: 'beat what waits at the end' });
      return out;
    },
    open() { return !!S.all || S.missions().every((m) => m.done); },
    /** a fighter as they are in the story: never in a skin */
    def(id) {
      if (S.cast && S.cast[id]) return S.cast[id];
      if (id === 'mixup' && SL.Mixup) return SL.Mixup.play || SL.Mixup.def;
      if (id === 'kurtora' && SL.Kurtora) return SL.Kurtora.play || SL.Kurtora.def;
      return SL.Roster.find((d) => d.id === id) || null;
    },
    name(id) { const d = S.def(id); return d ? d.name : String(id).toUpperCase(); },
  });

  // =====================================================================
  // HOW THEY SOUND: a voice is lettering, a bubble, a speed, and the noise it makes
  // =====================================================================
  const F2 = 'Rajdhani, "Segoe UI", Arial, sans-serif', BANG = 'Bangers, Impact, "Arial Black", sans-serif', HAND = '"Caveat Brush", "Comic Sans MS", cursive';
  const FELL = '"IM Fell English", Georgia, "Times New Roman", serif', TYPE = '"Special Elite", "Courier New", Courier, monospace', TERM = 'VT323, "Courier New", monospace', PIX = 'Silkscreen, "Courier New", monospace', NEAT = '"Patrick Hand", "Comic Sans MS", cursive';
  S.FONTS = { F2, BANG, HAND, FELL, TYPE, TERM, PIX, NEAT };
  // (fetched early and in the background, so nobody's first line changes its lettering half way through)
  if (document.fonts && document.fonts.load) for (const f of ['24px ' + FELL, 'italic 24px ' + FELL, '24px ' + TYPE, '24px ' + TERM, '24px ' + NEAT]) { try { document.fonts.load(f).catch(() => null); } catch (e) { /* the browser will get round to it */ } }

  /** blip: [wave, pitch, length, loudness, how much the pitch wanders, slide]
      shape: round | jag (shouting) | box | soft | drip (ink) | paper | term | bare (no bubble at all) */
  const V = (S.voices = {
    // the one it starts with
    kurtora: { size: 25, weight: 700, italic: true, fill: '#1c0b3c', col: '#f3e6ff', edge: '#b07cf2', shape: 'round', cps: 34, blip: ['triangle', 392, 0.07, 0.10, 0.2, 0.8], name: 'KURTORA' },
    // fire, water, thunder and the postman
    flaris: { font: BANG, size: 29, italic: true, fill: '#fff4e6', col: '#b3260f', edge: '#e2431d', shape: 'jag', cps: 46, blip: ['square', 250, 0.05, 0.05, 0.22, 1.25], spacing: 1 },
    maren: { size: 26, weight: 700, fill: '#e9f7fb', col: '#0b4a66', edge: '#1787b0', shape: 'round', cps: 38, blip: ['triangle', 330, 0.06, 0.11, 0.12, 0.92] },
    volt: { font: BANG, size: 27, italic: true, fill: '#fffbe0', col: '#5a4300', edge: '#e0a800', shape: 'jag', cps: 105, blip: ['square', 620, 0.025, 0.045, 0.3, 1.1], spacing: 0.6 },
    rumble: { font: BANG, size: 40, fill: '#2a2f45', col: '#ffe14d', edge: '#ffe14d', shape: 'jag', cps: 24, late: 0.55, upper: true, blip: ['sawtooth', 92, 0.12, 0.12, 0.08, 0.7], thump: 5 },
    // ice, and the one who follows it about
    cryonyx: { size: 24, weight: 600, fill: '#eaf7ff', col: '#2c5a78', edge: '#8fd0ee', shape: 'thin', cps: 13, blip: ['sine', 880, 0.12, 0.05, 0.02, 0.98] },
    nyx: { size: 25, weight: 700, fill: '#12101c', col: '#cfc4ff', edge: '#6a55c9', shape: 'drip', cps: 44, blip: ['triangle', 205, 0.055, 0.10, 0.18, 0.9] },
    // the valley
    grudu: { font: F2, size: 31, weight: 700, fill: '#efe6d3', col: '#4a3c22', edge: '#8a6d3b', shape: 'box', cps: 15, spacing: 2, blip: ['sine', 78, 0.16, 0.2, 0.05, 0.85] },
    fern: { font: NEAT, size: 27, fill: '#f1fbe6', col: '#2f6b2a', edge: '#5cae4a', shape: 'soft', cps: 40, blip: ['sine', 1050, 0.05, 0.07, 0.35, 1.3] },
    // the rooftops
    sikle: { size: 23, weight: 600, fill: '#17171b', col: '#e8e8ee', edge: '#c4161e', shape: 'thin', cps: 60, blip: ['triangle', 160, 0.03, 0.06, 0.05, 0.8] },
    superior: { font: BANG, size: 31, italic: true, fill: '#fff1a8', col: '#1a3f9e', edge: '#d3101c', shape: 'jag', cps: 42, blip: ['square', 294, 0.06, 0.06, 0.12, 1.5], spacing: 1.4 },
    // the machine room
    null: { size: 25, weight: 600, fill: '#0c0c10', col: '#e7f6f6', edge: '#29d3d3', shape: 'glitch', cps: 26, glitch: true, blip: ['square', 480, 0.04, 0.035, 0.6, 0.6] },
    glyph: { font: TERM, size: 28, fill: '#06140a', col: '#39e66a', edge: '#1f9c46', shape: 'term', cps: 30, cursor: true, blip: ['square', 1500, 0.012, 0.05, 0.02, 1] },
    bit: { font: PIX, size: 20, fill: '#101010', col: '#ffffff', edge: '#e0a83a', shape: 'pixel', cps: 32, upper: true, blip: ['square', 660, 0.035, 0.06, 0, 1], steps: [1, 1.26, 1.5, 1.26] },
    birert: { size: 24, weight: 700, fill: '#e3e3e6', col: '#3c3c44', edge: '#8c8c96', shape: 'box', cps: 28, blip: ['sine', 300, 0.05, 0.1, 0, 1] },
    // the refuge
    tempo: { font: FELL, size: 26, fill: '#fbfaf6', col: '#23232a', edge: '#23232a', shape: 'box', cps: 32, blip: ['sine', 520, 0.03, 0.09, 0.04, 0.9] },
    somni: { size: 22, weight: 600, italic: true, fill: '#e9e6fb', col: '#5b51a0', edge: '#a79be6', shape: 'cloud', cps: 12, blip: ['sine', 180, 0.18, 0.07, 0.04, 0.8] },
    juko: { size: 25, weight: 700, italic: true, fill: '#20143a', col: '#ffd873', edge: '#ffd873', shape: 'thin', cps: 20, blip: ['triangle', 147, 0.09, 0.11, 0.03, 0.9] },
    masque: { size: 24, weight: 600, italic: true, fill: '#fffdf8', col: '#5c5560', edge: '#c9a227', shape: 'thin', cps: 30, blip: ['sine', 700, 0.03, 0.04, 0.05, 1] },
    mano: { font: BANG, size: 28, fill: '#fff6fb', col: '#8a1f5c', edge: '#d9539c', shape: 'round', cps: 48, blip: ['square', 440, 0.045, 0.05, 0.3, 1.3], spacing: 0.8 },
    solis: { font: BANG, size: 33, fill: '#fff6cf', col: '#c26a00', edge: '#f0a51e', shape: 'jag', cps: 38, upper: true, blip: ['square', 392, 0.07, 0.06, 0.15, 1.4] },
    // the ones who'd have to be dragged out of it
    shin: { font: FELL, size: 26, fill: '#fbf5ea', col: '#3a2b1c', edge: '#7a5c3a', shape: 'soft', cps: 22, blip: ['sine', 262, 0.08, 0.09, 0.02, 0.95] },
    bringer: { size: 28, weight: 700, fill: '#04060c', col: '#79b4ff', edge: '#2f7bff', shape: 'thin', cps: 14, blip: ['sawtooth', 58, 0.14, 0.13, 0.02, 0.8] },
    entropy: { font: HAND, size: 27, fill: '#100a14', col: '#ffffff', edge: '#e8384f', shape: 'glitch', cps: 40, drift: true, blip: ['triangle', 500, 0.05, 0.08, 1.2, 1] },
    mixup: { size: 26, weight: 700, fill: '#0c0c0e', col: '#ffffff', edge: '#ffffff', shape: 'glitch', cps: 30, mix: true, blip: ['square', 300, 0.04, 0.05, 1.0, 1] },
    bigsword: { size: 27, weight: 700, fill: '#ece7df', col: '#3b352c', edge: '#6b6254', shape: 'box', cps: 24, blip: ['sawtooth', 98, 0.08, 0.08, 0.05, 0.85] },
    // the ones who are only in this
    obelus: { font: FELL, size: 28, fill: '#fffef9', col: '#1c1b1f', edge: '#1c1b1f', shape: 'paper', cps: 25, stop: true, blip: ['sine', 146, 0.07, 0.13, 0.01, 0.94], name: 'OBELUS' },
    unknown: { font: FELL, size: 28, fill: '#ffffff', col: '#1c1b1f', edge: '#d3101c', shape: 'paper', cps: 25, stop: true, blip: ['sine', 146, 0.07, 0.13, 0.01, 0.94], name: '? ? ?' },
    sic: { size: 27, fill: null, col: '#ffffff', edge: '#d3101c', shape: 'quote', cps: 30, blip: ['sawtooth', 110, 0.05, 0.05, 0.4, 0.7], name: '[sic]' },
    rata: { font: NEAT, size: 27, fill: '#f6f0e2', col: '#4c4660', edge: '#8d7fb0', shape: 'paper', cps: 40, blip: ['sine', 587, 0.04, 0.08, 0.14, 1.06], fix: TYPE, name: 'RATA' },
    errata: { font: TYPE, size: 26, fill: '#f6f0e2', col: '#2a2438', edge: '#d3101c', shape: 'paper', cps: 36, blip: ['square', 900, 0.014, 0.06, 0.05, 1], fix: TYPE, name: 'ERRATA' },
    neve: { font: NEAT, size: 26, fill: '#eef8ff', col: '#2f5f86', edge: '#8fd0ee', shape: 'soft', cps: 30, blip: ['sine', 560, 0.05, 0.075, 0.07, 0.96], name: 'NEVE' },
    crowd: { size: 23, weight: 700, fill: '#ffffff', col: '#55525c', edge: '#8d8894', shape: 'round', cps: 60, blip: ['triangle', 420, 0.03, 0.05, 0.5, 1] },
    // the page itself: a line of handwriting along the bottom
    book: { font: NEAT, size: 25, col: '#3c3648', shape: 'strip', cps: 44, blip: ['sine', 587, 0.03, 0.045, 0.1, 1.04], fix: TYPE },
    slot9: { font: TERM, size: 28, col: '#d6ffff', shape: 'strip9', cps: 36, blip: ['square', 480, 0.02, 0.03, 0.5, 0.8] },
  });
  /** what a word somebody leans on looks like. (Red is for whoever's holding the pen, and nobody else) */
  const HOT = { kurtora: '#ff9be8', flaris: '#ff6a00', maren: '#0a93cf', volt: '#d98200', rumble: '#ffffff', cryonyx: '#1a8fd6', nyx: '#ffffff', grudu: '#9a5f12', fern: '#38a828', sikle: '#ff5a62', superior: '#d3101c', null: '#29d3d3', glyph: '#c9ffd8', bit: '#ffd04a', birert: '#111116', tempo: '#8b6a22', somni: '#8a63e8', juko: '#ffffff', masque: '#b8901a', mano: '#ec2f9d', solis: '#ff5a1f', shin: '#b0601c', bringer: '#ffffff', entropy: '#ff6a86', mixup: '#ffffff', bigsword: '#8a5a1c', neve: '#1a8fd6', crowd: '#1c1b1f', slot9: '#ffffff' };
  for (const k in HOT) if (V[k]) V[k].hot = HOT[k];
  /** anybody without a voice written for them speaks in their own colours */
  const spare = {};
  S.voice = function (id) {
    if (V[id]) return V[id];
    if (spare[id]) return spare[id];
    const d = S.def(id) || { colors: { main: '#55525c' } };
    return (spare[id] = { size: 25, weight: 700, fill: '#ffffff', col: '#1c1b1f', edge: d.colors.main, hot: d.colors.main, shape: 'round', cps: 42, blip: ['triangle', 300 + (String(id).length * 37) % 200, 0.05, 0.08, 0.2, 1] });
  };
  let last = 0, stepN = 0;
  /** the little noise a letter makes in somebody's voice */
  S.blip = function (id, k) {
    const A = SL.Audio, b = S.voice(id).blip; if (!b || !A.ready || A.muted) return;
    const t = A.ctx.currentTime; if (t - last < 0.03) return; last = t;
    const st = S.voice(id).steps, f = b[1] * (1 + (Math.random() - 0.5) * b[4]) * (st ? st[stepN++ % st.length] : 1) * (k || 1);
    try { A.tone(t, b[2] + 0.02, { type: b[0], f0: f, f1: f * b[5], gain: b[3], lp: b[0] === 'square' || b[0] === 'sawtooth' ? 2600 : 0 }); } catch (e) { /* never let a voice stop the show */ }
  };
  void U;
})();
