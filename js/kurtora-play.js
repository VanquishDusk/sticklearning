/* Stick Legends — KURTORA, once you've seen THE RIFT through to the end (on Normal or Hard): the same temper, on your side.
   Her look, her magic and the spells she has here are in kurtora.js. The boss has moves of her own (kurtora-spells.js) and rules of her own (kurtora-boss.js).
   Like the boss, she gets more dangerous as she loses: at three fifths of her health an eye comes to look over her shoulder and her spells
   start to come in twos, and near the end there are two of them, and it's threes. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, KZ = SL.Kurtora, Au = () => SL.Audio; if (!KZ) return;
  const { def: KU, C, kit: Q } = KZ, AT = [0.6, 0.28];

  /** how much of it she's letting through */
  function wider(f) {
    const m = f.m, r = f.hp / f.maxHp, n = r <= AT[1] ? 3 : r <= AT[0] ? 2 : 1; if (n <= f.kStage) return; f.kStage = n; const x = f.x, y = f.y - 60, X = f.pup.fx; X.rage = 1; X.flare = 1;
    [C.rgb, C.prgb, '255,255,255'].forEach((c, i) => FX.ring(x, y, { r0: 12 + i * 8, r1: 190 - i * 34, life: 0.4 - i * 0.04, color: c, w: 9 - i * 2, add: false })); Q.pop(x, y, 22, 560); Q.say(x, f.y - 172, n > 2 ? 'THREE OF THEM' : 'TWO OF THEM', C.l, 28); if (m) m.cam.shake(6); Au().play('shatter', 0.45); Au().play('chime', 0.7);
  }
  const ambient = KU.ambient;
  const KP = Object.assign({}, KU, {
    noRoster: false, kurtora: false,
    bio: 'She sewed the sky shut with the only thread she had, and the thread was her. It turns out you can\'t use up all of somebody. What was left over walked out of the last stitch with a crown, a temper and, for the first time since they put the sky up, nothing to guard. She\'s only here to keep an eye on things. She\'s brought several.',
    unlock: {
      hint: 'See THE RIFT through to the end (MISSIONS on the title menu), on Normal or Hard.',
      tease: 'The sky is shut. Somebody is still standing under it...',
      note: 'Easy CPUs don\'t count, and skipping any match forfeits that tournament\'s unlocks.', orb: true,
      owed: () => KZ.beaten(),   // anybody with the badge has her
      when: (ev) => ev.type === 'match' && ((!!ev.kur && !!ev.final && !!ev.you && ev.winner === ev.you) || KZ.beaten()),
    },
    spell: 1.25, stats: { hp: 1260, speed: 530, jump: 1080 },
    ai: Object.assign({}, KU.ai, { abilityRate: 1.25 }),
    ambient: KZ.worn((a) => a[0].def.KC, function (f, dt) {
      if (f.m && f.maxHp) { Q.drift(f.pup, f); f.kStage = f.kStage || 1; if (f.m.phase === 'fight' && f.hp > 0) wider(f); }
      ambient(f, dt);
    }),
  });
  SL.Roster.push(KP); KZ.play = KP;

  // =====================================================================
  // WHAT SHE HAS TO SAY ABOUT IT
  // =====================================================================
  const TD = SL.TalkData; if (!TD) return;
  TD.fighters.kurtora = {
    temper: 'hot', dark: true,
    hello: ['Do you have ANY idea what I was in the middle of?', 'You. {o}. Stand there. No, THERE.', '*An eye opens over KURTORA\'s shoulder, looks {o} up and down, and shuts again.*', 'I held the sky up for longer than you\'ve had a name. Let\'s make this short.'],
    taunt: ['I\'ve seen what\'s behind the sky, {o}. You\'re not in the top hundred.', 'Look UP. That\'s where it\'s coming from.', 'It blinked at you. It never blinks at anyone.', 'Kneel, or don\'t. The circle closes either way.', '*Three eyes open behind KURTORA. All of them are bored.*'],
    reply: ['Don\'t shout. It can HEAR you.', 'I\'ve been screamed at by a hole. Try harder.', '*KURTORA waves it away. Something up there laughs.*'],
    hurt: ['That was my GOOD cloak!', 'You- do you know what happens if I drop this?!', '*A stitch comes loose somewhere. KURTORA catches it without looking.*'],
    resolve: {
      QF: ['I\'ll be quick. I left the sky on its own.', '*KURTORA straightens her crown. It isn\'t touching her head. She straightens it anyway.*'],
      SF: ['It\'s awake now. It wants to see how this ends. So do I.'],
      GF: ['One seam. One crown. One of me. That\'s all that\'s ever been in the way.', '*Every eye KURTORA has opens at once.*'],
    },
    stakes: {
      SF: ['If I win, I sit down. That\'s all. I haven\'t sat down in nine hundred years.'],
      GF: ['If I win, somebody else can hold up the sky for a day. ONE day.'],
    },
    win: {
      QF: ['Next. And wipe your feet.', '*KURTORA snaps her fingers, and the eyes go out one at a time.*'],
      SF: ['Better. You nearly made me stand up straight.'],
      GF: ['*KURTORA looks at the Heart, then up at the seam. It\'s holding. She sits down.*', 'Finished. ME. Would you look at that.'],
    },
  };
  const P = (a, b, open, openMood, mid, midMood) => { TD.pairs[[a, b].sort().join('|')] = { open, openMood, mid, midMood }; };
  P('kurtora', 'entropy',
    [['kurtora', 'You\'re ALIVE?! I sewed the SKY shut over you!'], ['entropy', 'I rolled for it. It was close.']], { kurtora: 'enraged' },
    [['kurtora', 'Keep making noise. Louder. It\'s listening.'], ['entropy', 'Huh. Nobody\'s ever asked me for MORE before.']], { entropy: 'focused' });
  P('kurtora', 'bringer',
    [['bringer', 'Something is standing behind you.'], ['kurtora', 'Yes. It says you\'re brave.']], { kurtora: 'rattled' },
    [['kurtora', 'Why won\'t you STAY DOWN?!'], ['bringer', 'Why won\'t you?']], { kurtora: 'enraged' });
  P('kurtora', 'mixup',
    [['kurtora', 'Your face. Where is it. Who has it.'], ['mixup', '*For one frame MIXUP has a crown. It suits him.*']], { kurtora: 'rattled' },
    [['mixup', 'I tried being what\'s in your sky.'], ['kurtora', 'You did WHAT?']], { kurtora: 'rattled' });
  P('kurtora', 'null',
    [['null', 'TH3R3 1S A H0L3 1N Y0UR SKY.'], ['kurtora', 'There WAS. I\'m not opening it so you can have a look.']], null,
    [['null', '1T KN0WS MY NAM3.'], ['kurtora', 'It knows everyone\'s name. Don\'t answer it.']], { null: 'rattled' });
  P('kurtora', 'orbit',
    [['orbit', 'There\'s a piece of sky missing over you.'], ['kurtora', 'It isn\'t missing. It\'s mended. Mind the thread.']], null,
    [['orbit', 'The stars go round that seam. They won\'t cross it.'], ['kurtora', 'Good. Somebody up there has sense.']], { orbit: 'focused' });
  P('kurtora', 'aster',
    [['aster', 'I remember you. From above.'], ['kurtora', 'You were the third one from the left. You used to HUM.']], null,
    [['aster', 'You kept the dark off us.'], ['kurtora', '...Somebody had to. Don\'t make it a thing.']], { kurtora: 'rattled' });
  P('kurtora', 'flaris',
    [['flaris', 'Nice cloak! Is it flammable?'], ['kurtora', 'It\'s lined with outer space, you walking candle.']], { kurtora: 'enraged' },
    [['flaris', 'More eyes! Bigger crowd!'], ['kurtora', 'They\'re not CLAPPING.']], { flaris: 'focused' });
  P('kurtora', 'volt',
    [['volt', 'How many eyes is that? Can they all see me? Can they see me NOW?'], ['kurtora', 'Five. Yes. Unfortunately.']], null,
    [['volt', 'Too slow! Too slow!'], ['kurtora', 'I don\'t chase. I wait where you\'re going.']], { volt: 'rattled' });
  P('kurtora', 'nyx',
    [['nyx', 'My blade says it knows your dark.'], ['kurtora', 'Tell it to keep its voice down. So does mine.']], null,
    [['nyx', 'It wants to go home. Up there.'], ['kurtora', 'It would NOT like what\'s changed.']], { nyx: 'rattled' });
  P('kurtora', 'masque',
    [['masque', 'You talk to everyone through the ceiling. I know the feeling.'], ['kurtora', 'I am the last lock on the- ...What feeling?']], { kurtora: 'rattled' },
    [['kurtora', 'Your shade insists on waving at my eye.'], ['masque', 'It thinks it\'s a spotlight. Please wave back.']], { kurtora: 'rattled' });
  P('kurtora', 'giz',
    [['giz', 'Knock knock!'], ['kurtora', 'DON\'T. You do not say that to someone with my job.']], { kurtora: 'enraged' },
    [['giz', 'It knocked back! Ha! ...It knocked back?'], ['kurtora', 'I TOLD you.']], { giz: 'rattled' });
  P('kurtora', 'superior',
    [['superior', 'The sky is MINE. I patrol it.'], ['kurtora', 'You\'ve been flying round in circles under my stitching.']], { superior: 'enraged' },
    [['superior', 'Nothing up there can hurt me!'], ['kurtora', 'Would you like me to open it and check?']], { superior: 'rattled' });
  P('kurtora', 'sikle',
    [['sikle', 'I cut anything.'], ['kurtora', 'Cut ONE thread of mine and I will end you before it does.']], { kurtora: 'enraged' },
    [['sikle', 'You step through doors. I step through people.'], ['kurtora', 'Then mind which side you come out on.']], { sikle: 'focused' });
  P('kurtora', 'tempo',
    [['tempo', 'You are eleven moves from losing.'], ['kurtora', 'I was nine hundred years from finished. I\'ve got time.']], null,
    [['tempo', 'The queen overreaches.'], ['kurtora', 'The queen has more eyes than you have pieces.']], { tempo: 'rattled' });
})();
