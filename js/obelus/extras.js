/* Stick Legends — the rest of OBELUS: what he holds up when he's hit, what he wears once he's beaten the champion of himself, and what he has to say. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, OB = SL.Obelus, S = SL.Story, INK = SL.INK, P = SL.P, { min, max, sin } = Math, Au = () => SL.Audio;
  if (!OB || !OB.def) return;
  const { pal } = OB, { line, poly } = S, rnd = SL.Doodle.rnd;

  // =====================================================================
  // BLOCKING: a page out of his coat, and every blow it stops gets marked
  // =====================================================================
  if (SL.Guards) SL.Guards.set.obelus = {
    p: P(0.06, 0.12, 1.35, 0.5, 1.1, 0.7, 0.42, -0.42, -0.42, -0.2, 0, -4, 2, 1.45), snd: ['thunk', 0.4, 1.7], cx: 54, firm: 0.7,
    up(g) { Au().play('whoosh', 0.25, 1.5); void g; },
    front(c, g, f) {
      const B = pal(f), k = g.k, u = max(0, min(1, g.u)); if (u < 0.03) return; c.save(); c.translate(48 - 9 * k, -62 + 1.4 * sin(g.t * 3)); c.rotate(0.05 * sin(g.t * 2) - 0.14 * k); c.scale(0.55 + 0.45 * u, u);
      const w = 27, h = 58, V = []; for (let i = 0; i <= 5; i++) V.push(U.lerp(-w, w, i / 5) + 3 * k * sin(i * 2 + g.t * 50), -h + rnd(i, 3) * 2); for (let i = 0; i <= 5; i++) V.push(w + rnd(i, 5) * 2 - 6 * k * sin((i / 5) * 3.1), U.lerp(-h, h, i / 5)); for (let i = 5; i >= 0; i--) V.push(U.lerp(-w, w, i / 5), h + (i % 2 ? 4 : 0)); for (let i = 5; i >= 0; i--) V.push(-w - 6 * k * sin((i / 5) * 3.1), U.lerp(-h, h, i / 5)); poly(c, V, B.page, 3.4, B.pencil ? '#0c0e14' : INK);
      // the writing on it. What's been stopped is struck out, from the top
      const n = 9, hit = min(n, g.n); for (let i = 0; i < n; i++) { const y = -44 + i * 11, l = 34 + rnd(i + g.seed, 4) * 8; line(c, [-19, y, -19 + l, y + 0.6], 1.8, B.wr); if (i < hit) { const z = i === hit - 1 ? 1 - k : 1; line(c, [-22, y + 1, -22 + (l + 6) * z, y - 1.4], i === hit - 1 ? 3.4 + 4 * k : 3, B.red); } } if (g.cr > 0) line(c, [-w, h, w, -h], 7 * g.cr, B.red); c.restore();
    },
    hit(Q, g, f) { OB.ink(f, Q.x, Q.y, 3, Q.dir, 0.7); SL.Guards.thr(Q, 'shard', 3, ['255,253,244', '211,16,28'], { s: 6 }); void FX; },
  };

  // =====================================================================
  // THE CHAMPION: a carbon copy, and a blue pencil
  // =====================================================================
  const BLUE = {
    page: '#262a36', shade: '#171a23', edge: '#0c0e14', wr: 'rgba(206,222,255,0.62)', mask: '#ffffff', fold: 'rgba(28,27,31,0.28)', strip: '#f1f6ff', rule: 'rgba(90,140,205,0.45)', letters: '#1c2a4e',
    red: '#2a78f0', rgb: '42,120,240', hot: '#6fb0ff', hrgb: '111,176,255', pale: '#d6e7ff', prgb: '214,231,255', dark: '#0d2a66', shaft: '#f5b92e', band: '#d9dce4', knob: '#ff9fb0', dot: '#4fd67c', tag: '#ffd95a', pencil: true,
  };
  SL.Skins.designs = SL.Skins.designs || {};
  SL.Skins.designs.obelus = () => ({
    skinName: 'BLUE PENCIL', OB: BLUE, style: { color: '#14161d', colorBack: '#0f1117', glowRGB: '42,120,240', parts: { armF: '#262a36', armB: '#1b1e28', legF: '#14161d', legB: '#0f1117', torso: '#14161d', head: '#14161d' } },
    colors: { main: '#2a78f0', light: '#d6e7ff', dark: '#0d2a66' }, fx: ['13,42,102', '42,120,240', '214,231,255'], fxFilter: null,
  });

  // =====================================================================
  // WHAT HE HAS TO SAY. (He's very polite. That's the worst of it)
  // =====================================================================
  const TD = SL.TalkData; if (!TD) return;
  TD.fighters.obelus = {
    temper: 'dread', dark: true,
    hello: ['Good morning. {o}, is it. How are you spelling that.', 'I shan\'t keep you, {o}. I only need the one line.', '*OBELUS turns to a clean page and writes {o} at the top of it.*', 'Don\'t mind me. I\'m only the notes.'],
    taunt: ['You\'re repeating yourself, {o}.', 'I\'d take that bit out.', 'Was there going to be any more of that.', '*OBELUS crosses something out without looking at it.*', 'It reads better without you.'],
    reply: ['Quite.', 'I\'ll make a note of it.', '*OBELUS writes that down, and then puts a line through it.*'],
    hurt: ['...That\'ll have to be initialled.', 'You\'ve creased the page.', '*Six green dots at the hem of the coat hold.*'],
    resolve: {
      QF: ['I used to do whole chapters before breakfast. This is one name.', '*OBELUS wipes the nib and starts again.*'],
      SF: ['There are two of us left on this line. It only wants one.'],
      GF: ['The last line of anything is the hard one. I\'ll take my time.', '*OBELUS looks at the pen for quite a while.*'],
    },
    stakes: {
      SF: ['If I win I should like to put something in. I\'ve been practising.'],
      GF: ['If I win, nobody gets taken out. I\'ve thought about it. I\'ll only write it down.'],
    },
    win: {
      QF: ['There. That was only a comma.', '*OBELUS puts a small mark after the name, and turns the page.*'],
      SF: ['Thank you. You were very legible.'],
      GF: ['*OBELUS holds the pen over the last line. And puts it down.*', 'I think that I\'ll leave it as it stands.'],
    },
  };
  const P2 = (a, b, open, openMood, mid, midMood) => { TD.pairs[[a, b].sort().join('|')] = { open, openMood, mid, midMood }; };
  P2('obelus', 'kurtora',
    [['kurtora', 'Did you wipe your FEET?'], ['obelus', 'Twice.']], null,
    [['kurtora', 'If you cross out ONE star I will put you back under the page.'], ['obelus', 'I wouldn\'t dream of it. I counted them. They\'re all needed.']], { kurtora: 'rattled' });
  P2('obelus', 'bringer',
    [['obelus', 'I had you down for one line. You took four.'], ['bringer', 'You wrote me a letter.']], null,
    [['bringer', 'I sent it back.'], ['obelus', 'You sent back the man who carried it. Some of him.']], { obelus: 'focused' });
  P2('obelus', 'null',
    [['null', '1 L1V3 1N TH3 G4PS.'], ['obelus', 'I know. I made most of them. ...I\'m sorry about that.']], { null: 'rattled' },
    [['obelus', 'I can\'t seem to find where you start.'], ['null', 'G00D.']], { obelus: 'rattled' });
  P2('obelus', 'nyx',
    [['nyx', 'My brother isn\'t in any of the books now.'], ['obelus', 'He\'s in the margin of all of them. I put him there myself.']], { nyx: 'rattled' },
    [['nyx', 'You don\'t get to be sorry AND good at this.'], ['obelus', 'No. I don\'t suppose I do.']], { nyx: 'enraged' });
  P2('obelus', 'cryonyx',
    [['obelus', 'You ought not to be here. You\'ve been taken out.'], ['cryonyx', 'I melt slowly.']], { obelus: 'rattled' },
    [['cryonyx', 'You had your chance to leave me in.'], ['obelus', 'I\'m looking at it.']], null);
  P2('obelus', 'rumble',
    [['rumble', 'SAY IT!'], ['obelus', '...Good.']], { rumble: 'focused' },
    [['rumble', 'YOU\'VE STILL GOT HIS COLLAR ON!'], ['obelus', 'He was my brother. We were on the same line.']], null);
  P2('obelus', 'mixup',
    [['mixup', '*MIXUP tries on a white paper mask. It has a face underneath.*'], ['obelus', 'That one\'s mine. I\'d like it back in the order I had it.']], { obelus: 'rattled' },
    [['obelus', 'You\'re all in the wrong order.'], ['mixup', 'Thank you! Nobody ever reads me through.']], null);
  P2('obelus', 'sumi',
    [['sumi', 'A line should breathe.'], ['obelus', 'Mine were never for that.']], null,
    [['sumi', 'Press less. You\'re not signing anything.'], ['obelus', '...Oh. Oh, that\'s much nicer.']], { obelus: 'focused' });
  P2('obelus', 'doodle',
    [['doodle', 'Who drew YOU? You\'re all pointy!'], ['obelus', 'Somebody who was trying out a pen.']], null,
    [['doodle', 'You missed a bit! Colour me in!'], ['obelus', 'I only have the one colour.']], { obelus: 'rattled' });
  P2('obelus', 'glyph',
    [['obelus', 'You\'re the only one here who is entirely made of my work.'], ['glyph', 'if (you.edit(me)) { undo(); }']], { obelus: 'focused' },
    [['glyph', '// TODO: hit him harder'], ['obelus', 'You\'ve left a note in. I do that.']], null);
  P2('obelus', 'sikle',
    [['sikle', 'I cut anything.'], ['obelus', 'You cut it. I make it so that it never was. There\'s a difference in the paperwork.']], { sikle: 'focused' },
    [['obelus', 'You leave such untidy ends.'], ['sikle', 'You talk a lot for a full stop.']], null);
  P2('obelus', 'shin',
    [['shin', 'You took a friend of mine out.'], ['obelus', 'I did. You\'ll want to be first, then.']], { shin: 'focused' },
    [['obelus', 'You keep getting up. I\'ve crossed that out twice.'], ['shin', 'Write it bigger.']], { shin: 'focused' });
  P2('obelus', 'solis',
    [['solis', 'You turned my sun off.'], ['obelus', 'I crossed out one word. I hadn\'t realised how much was hanging on it.']], { solis: 'enraged' },
    [['solis', 'Can you read this? It\'s in FIRE.'], ['obelus', 'Perfectly. There\'s only the one L in it.']], null);
  P2('obelus', 'fern',
    [['fern', 'I grew back. Everything does.'], ['obelus', 'So I\'ve been told. I\'ve started leaving room.']], null,
    [['fern', 'Your coat\'s made of trees, you know.'], ['obelus', '...I\'ll have to sit down.']], { obelus: 'rattled' });
  P2('obelus', 'masque',
    [['masque', 'A mask with no eyes in it. Darling, who are you NOT looking at?'], ['obelus', 'Everybody, until quite recently.']], null,
    [['masque', 'And underneath? Come on. The house is dark.'], ['obelus', 'Two dots and a line. It was meant to be a smile.']], { masque: 'rattled' });
  P2('obelus', 'superior',
    [['superior', 'I am the greatest hero in any book!'], ['obelus', 'You\'re in four of them. I checked. You wrote three.']], { superior: 'enraged' },
    [['superior', 'You cannot cross ME out!'], ['obelus', 'It took one stroke. You were mostly adjectives.']], { superior: 'enraged' });
  P2('obelus', 'chef',
    [['obelus', 'There\'s a hair in this sentence.'], ['chef', 'OUT. Out of my kitchen.']], { chef: 'enraged' },
    [['chef', 'Order\'s up!'], ['obelus', 'I\'d take out the garnish.']], null);
})();
