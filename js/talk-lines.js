/* Stick Legends — what the stickmen say to each other (the director is talk.js).
   Each fighter: temper (how a taunt lands on them), their own lines, and what they fight for.
     hot   : taunts make them ENRAGED (hit harder, guard worse)
     cool  : taunts only make them FOCUSED (the taunt backfires)
     soft  : taunts leave them RATTLED
     dread : their answer is so chilling the TAUNTER ends up rattled
     luck  : a coin flip (Dimmi)
     split : the two halves take turns: ENRAGED, then FOCUSED, then ENRAGED... (Duko)
   {o} = the opponent's name. A line wrapped in *asterisks* is an action, not speech. */
(function () {
  'use strict';
  const SL = window.SL;
  const F = {};
  const pairs = {};
  /** a matchup: the opening exchange (+ mood it leaves) and a mid-fight exchange (+ mood) */
  function P(a, b, open, openMood, mid, midMood) {
    pairs[[a, b].sort().join('|')] = { open, openMood, mid, midMood };
  }

  // =====================================================================================
  // THE FIGHTERS
  // =====================================================================================
  F.flaris = {
    temper: 'hot',
    hello: ['Let\'s give \'em a show!'],
    taunt: ['Get up! The crowd\'s not done cheering!', 'That all you got, {o}?', 'Up you get! I\'m only just warming up!', 'Stay down if you want. I\'ll wait. ...No I won\'t!'],
    reply: ['Oh, NOW you\'ve done it!', 'That\'s it. I\'m turning it all the way up!', 'You want heat? You\'ve got heat!'],
    hurt: ['Ow. Ow! Okay, that one actually hurt!', 'Ha... ha... is that the best you\'ve got?', 'Still standing. Still burning.'],
    resolve: {
      QF: ['Not here. Not in the first round!', 'Come on, Flaris... light it up!'],
      SF: ['Emberfall\'s still cold. I\'m not done yet!', 'One more win. Just one more!'],
      GF: ['Ten winters Emberfall\'s been dark. NOT ONE MORE!', 'Everyone back home is watching. I promised them a fire!'],
    },
    stakes: {
      SF: ['One fight from the final. I can almost feel the Hearth.'],
      GF: ['There\'s a village up north that hasn\'t been warm in ten years. I\'m bringing it the Heart.'],
    },
    win: {
      QF: ['Woo! Did you see that?! Did EVERYONE see that?!', 'Good fight, {o}! Next!', 'That\'s how we do it in Ember Village!'],
      SF: ['One more! Just one more, Emberfall!'],
      GF: ['Emberfall... I\'m coming home.', 'We did it. We\'re gonna be warm again.'],
    },
  };

  F.cryonyx = {
    temper: 'cool',
    hello: ['...'],
    taunt: ['...', '*He waits, blade lowered.*', 'Rise.', '...Again.'],
    reply: ['...', '*He doesn\'t even look up.*', 'Words.'],
    hurt: ['...', '*He wipes the frost from his lip.*', '...Hm.'],
    resolve: {
      QF: ['...Not yet.', '*His breath turns to ice.*'],
      SF: ['...She is waiting.'],
      GF: ['A hundred winters she has slept. Not one more.', '...I promised her spring.'],
    },
    stakes: {
      SF: ['...Closer.'],
      GF: ['There is a girl asleep in the ice. I came for the Heart. Nothing else.'],
    },
    win: {
      QF: ['...', '*He sheathes his blade without a word.*', '...Next.'],
      SF: ['...One more.'],
      GF: ['...I\'m coming home, little sister.', '*For the first time anyone can remember, he smiles.*'],
    },
  };

  F.volt = {
    temper: 'hot',
    hello: ['Hi! Bye! Let\'s go!'],
    taunt: ['Up, up, up! I don\'t have all day! I actually don\'t!', 'Too slow, {o}! Way too slow!', 'Was that a nap? Are you napping?', 'I\'ve delivered packages that hit harder than you!'],
    reply: ['Okay. Okay! Now I\'m mad AND fast!', 'Ohhh, you\'re gonna regret that. Real quick. Like REAL quick!', 'That\'s it, no more Mr. Nice Speed!'],
    hurt: ['Ow-ow-ow, okay, okay, I felt that!', 'Whoa. Saw my whole life flash. It was fast.', 'Still standing! Mostly!'],
    resolve: {
      QF: ['Not losing in round one. Not happening!', 'C\'mon, legs, don\'t fail me now!'],
      SF: ['Storm Peak\'s still dark. Can\'t stop now!'],
      GF: ['My whole life I\'ve been late for everything that mattered. NOT THIS TIME!', 'They\'re waiting for me back home. In the dark. I\'m COMING!'],
    },
    stakes: {
      SF: ['One more race and I\'m in the final! Wait. This IS the race. Focus, Volt!'],
      GF: ['My village has been dark since the Great Storm. This win is a delivery. The most important one I\'ll ever make.'],
    },
    win: {
      QF: ['Done! Done, done, done! What\'d I miss?', 'Sorry, {o}! Gotta run!', 'Fastest win ever? Somebody time that!'],
      SF: ['Final! I\'m in the final! And I\'m actually on time!'],
      GF: ['Storm Peak... the lights are coming home.', 'For once in my life... I made it on time.'],
    },
  };

  F.grudu = {
    temper: 'cool',
    hello: ['The mountain sends its greetings.'],
    taunt: ['Rest a while. The ground is kind.', 'The mountain asks you to stay down.', 'Get up slowly. There is no hurry.'],
    reply: ['Your words are wind. I am stone.', 'Hm. The mountain is not offended.', 'Say it again. I am listening, and I am not moved.'],
    hurt: ['...The mountain shook. It does not like that.', 'I have been through avalanches. Smaller ones.', 'A crack. Only a crack.'],
    resolve: {
      QF: ['Mountain. Lend me your weight.', 'Not yet. The stones say not yet.'],
      SF: ['The valley is still dry. I must keep standing.'],
      GF: ['A hundred years my valley has waited for its river. It will not wait longer.', 'Mountain... this is what you sent me for.'],
    },
    stakes: {
      SF: ['The mountain told me to come here. I think I am beginning to understand why.'],
      GF: ['Below Mount Kog, a river vanished a hundred years ago. The mountain wants it back. So do I.'],
    },
    win: {
      QF: ['*He bows to {o}, and to the stones.*', 'Thank you. You were very sturdy.', 'The mountain is pleased.'],
      SF: ['One more. The mountain is patient.'],
      GF: ['The river is coming home.', '*He presses his palm to the arena floor, and listens.*'],
    },
  };

  F.echo = {
    temper: 'hot',
    hello: ['...Could everyone be a little quieter?'],
    taunt: ['I can hear your heart giving up.', 'Stay down. Your knees are shaking. I can hear them.', 'Shh. Listen. That\'s the sound of you losing.'],
    reply: ['You want noise? Fine. Let\'s make some.', 'You\'re loud. I can be louder.', 'Okay. Now I\'m listening. And I\'m angry.'],
    hurt: ['My ears are ringing... I hate that.', 'That was so loud.', 'Ow. Okay. Okay. Breathe.'],
    resolve: {
      QF: ['*She slides her headphones off.*', 'Fine. Let\'s get loud.'],
      SF: ['I didn\'t come this far to be drowned out.'],
      GF: ['My whole life the world has been too loud. Just once, it\'s going to listen to ME.', 'Headphones off. Everyone hears this one.'],
    },
    stakes: {
      SF: ['I can hear the crowd. Every heartbeat. All of them waiting for one of us to fall.'],
      GF: ['I\'ve never told anyone what I hear. If I win... maybe I\'ll finally sing something back.'],
    },
    win: {
      QF: ['...Sorry. Was that too loud?', '*She puts her headphones back on.*', 'Quiet. Finally.'],
      SF: ['One more. I can do one more.'],
      GF: ['...Listen. They\'re singing.', 'For once, the noise is cheering.'],
    },
  };

  F.sikle = {
    temper: 'cool',
    hello: ['Don\'t blink.'],
    taunt: ['You didn\'t see that coming. Nobody does.', 'Stay down. It\'s kinder.', 'That was a warning.'],
    reply: ['Noted.', 'Keep talking. It gives me time.', '*He\'s already behind them.*'],
    hurt: ['...Sloppy. Mine, not yours.', 'You found me. Won\'t happen twice.', '*He wipes his blade on his sleeve.*'],
    resolve: {
      QF: ['The Order doesn\'t raise losers.', 'Again. Faster.'],
      SF: ['If I lose here, they take me back.'],
      GF: ['They made me a blade nobody sees. Today, everyone sees me.', 'Win this, and nobody owns me again.'],
    },
    stakes: {
      SF: ['The Order is watching this fight. I can feel it.'],
      GF: ['The Order says the prize is theirs. So am I. Not after today.'],
    },
    win: {
      QF: ['Clean.', '*He\'s gone before the crowd can cheer.*', 'Next.'],
      SF: ['One more cut.'],
      GF: ['No more shadows.', 'Done. Now I walk out the front door.'],
    },
  };

  F.rucket = {
    temper: 'hot',
    hello: ['Gerald! We\'re on!'],
    taunt: ['Boom! Headshot! ...Bodyshot! Whatever!', 'Gerald says get up, Gerald\'s not done!', 'Stay down, {o}! It\'s safer down there!', 'Did somebody order explosions? Oh wait. That was me.'],
    reply: ['Oh, you did NOT just say that in front of Gerald!', 'Okay. Okay! Lock and load, everybody!', 'Rude! Somebody get me a bigger gun!'],
    hurt: ['Ow! Okay! That\'s coming out of your paycheck!', 'I\'m fine! Totally fine! Gerald, am I fine?', 'Hahaha! That tickled! ...That did not tickle.'],
    resolve: {
      QF: ['Gerald! We are NOT losing in round one!', 'Time for the big one!'],
      SF: ['We came too far, Gerald. Load everything.'],
      GF: ['Me and Gerald have been blowing stuff up our whole lives. Let\'s make the last one count.', 'One more big bang. Then everybody gets to go home.'],
    },
    stakes: {
      SF: ['One more win, Gerald. One more and we\'re in the big show.'],
      GF: ['Real talk? I\'m kinda tired, man. Gerald\'s tired. We win this... maybe we make fireworks instead.'],
    },
    win: {
      QF: ['Woooo! Cool guys don\'t look at explosions!', 'Gerald, we did it!', 'Next! Bring me the next one!'],
      SF: ['Final, baby! Gerald, polish yourself!'],
      GF: ['...Hey, Gerald. I think we can rest now.', 'Fireworks. We\'re doing fireworks from now on.'],
    },
  };

  F.orbit = {
    temper: 'cool',
    hello: ['Hello! Nice gravity you have here.'],
    taunt: ['Oh! Sorry. Was that too much gravity?', 'Don\'t worry. Falling is the easy part.', 'You fell so nicely.'],
    reply: ['That\'s alright. Words are very light.', 'Hmm. I\'ll think about that from up here.', 'You\'re angry. That\'s heavy. I\'ll float.'],
    hurt: ['Ow. I felt that all the way to the moon.', 'Everything is spinning. Even more than usual.', 'Oh. I\'m on the ground. How strange.'],
    resolve: {
      QF: ['Not yet. I haven\'t found them yet.', 'Up. Always up.'],
      SF: ['The stars are out there somewhere. I\'m getting closer.'],
      GF: ['I fell out of the sky looking for something. I\'m not stopping now.', 'Above all those city lights, the stars are waiting. Let\'s go find them.'],
    },
    stakes: {
      SF: ['Every night I look up and the sky is still empty. One more fight, and maybe I\'ll know why.'],
      GF: ['I fell from the night sky as a child, and the stars went missing. The winner gets one question. I know mine.'],
    },
    win: {
      QF: ['Thank you for the dance!', 'Look up. ...Still no stars.', 'Gently down you go.'],
      SF: ['Closer. I can feel it.'],
      GF: ['Now... where did the stars go?', 'I think I know how to find them now.'],
    },
  };

  F.dimmi = {
    temper: 'luck',
    hello: ['Place your bets.'],
    taunt: ['Read \'em and weep, {o}.', 'House wins. House always wins.', 'That\'s a chip for me. Thank you kindly.', 'Don\'t worry. The next hand might be yours. It won\'t.'],
    reply: {
      enraged: ['Alright. Now we\'re playing for real.', 'You just raised the stakes, pal. Big mistake.'],
      focused: ['Tilt? Me? I don\'t tilt.', 'Cute. Keep talking. I\'m counting your tells.'],
    },
    hurt: ['Ooh. Bad beat.', 'Okay. Okay. I\'m still in the game.', 'Well. That cost me.'],
    resolve: {
      QF: ['All in. Let\'s go.', 'Down to my last chips. My favorite part.'],
      SF: ['I didn\'t come this far to fold.'],
      GF: ['In the room where I grew up, nobody ever left a winner. Somebody\'s got to break that streak.', 'Everything I\'ve got. All in.'],
    },
    stakes: {
      SF: ['One more and I\'m at the final table. Feels like the first winning hand I ever held.'],
      GF: ['There\'s a back room where I grew up. Nobody ever left it a winner. I\'m going back with the biggest pot in the world.'],
    },
    win: {
      QF: ['Pleasure doing business.', 'Cash me out.', 'The odds were always in my favor. Mostly.'],
      SF: ['Final table, baby.'],
      GF: ['Everybody goes home with something. That\'s the new rule.', 'Biggest pot of my life. And I know exactly how I\'m spending it.'],
    },
  };

  F.juko = {
    temper: 'cool',
    hello: ['...'],
    taunt: ['...', '*SOVEREIGN waits, arms folded.*', '...Stay.', '...I gave you time.'],
    reply: ['...', '*SOVEREIGN\'s eyes narrow.*', '...Noted.'],
    hurt: ['...', '*SOVEREIGN steadies him with one giant hand.*', '...Hm.', '*SOVEREIGN flinches. So does Juko.*'],
    resolve: {
      QF: ['...Sovereign.', '*The light behind him burns brighter.*'],
      SF: ['...Not yet.'],
      GF: ['Every second I stop, I spend alone. ...Let this one be worth it.', '...Sovereign. Everything.'],
    },
    stakes: {
      SF: ['*SOVEREIGN looks out at the crowd, then down at Juko.*'],
      GF: ['Five seconds is a long time to be alone. ...I want it to mean something.'],
    },
    win: {
      QF: ['...', '*SOVEREIGN bows. Juko doesn\'t.*', '...Next.'],
      SF: ['...One more.'],
      GF: ['...It was worth it.', '*SOVEREIGN rests a hand on his shoulder.*'],
    },
  };

  F.marrow = {
    temper: 'cool',
    hello: ['Good evening. Do try to stand up straight.'],
    taunt: ['Up you get. Mind the spine.', 'Take your time, {o}. Posture first.', 'That\'s a lot of bones to land on. Careful.'],
    reply: ['Mm. Noted.', 'Words don\'t break bones, {o}. I would know.', 'How rude. I\'ll let it go, just this once.'],
    hurt: ['Ah. That\'ll set.', 'Nothing I can\'t fix.', 'Oh, well struck. Really.'],
    resolve: {
      QF: ['Steady. Steady.', 'Let\'s be professional about this.'],
      SF: ['Two hundred and six reasons to keep going.'],
      GF: ['I\'ve waited a long time for a final like this.', 'One more. Then everyone can rest.'],
    },
    stakes: {
      SF: ['The final. I promised myself I\'d see it from up close.'],
      GF: ['If I win, I don\'t want the prize. I asked for something smaller: to look after the ones who lost.'],
    },
    win: {
      QF: ['Well fought. Rest now.', 'Nothing broken. Well. Nothing important.', 'Good bones. Really, very good.'],
      SF: ['One more.'],
      GF: ['Thank you. All of you. I\'ll look after them.', '*He bows to the crowd, very low.*'],
    },
  };

  F.shin = {
    temper: 'cool',
    hello: ['*He bows.*'],
    taunt: ['Breathe. Then stand.', 'Your balance was wrong. Again.', 'You rushed. Don\'t.'],
    reply: ['Anger is a wasted movement.', '*He breathes out, slowly.*', 'Words don\'t land. Hands do.'],
    hurt: ['...A good strike. I\'ll remember it.', 'Hm. I was slow.', 'Twenty years, and still lessons left.'],
    resolve: {
      QF: ['*He wipes his lip and returns to his stance.*', 'Again.'],
      SF: ['Twenty years. Show them.'],
      GF: ['I came here to find out if twenty years were enough. Not yet. Not yet.', 'Empty hand. Empty mind. One more strike.'],
    },
    stakes: {
      SF: ['I didn\'t come for the prize. I came to test my hands. This is the test.'],
      GF: ['My master\'s dojo has no roof. When this ends, I\'m going home to build one.'],
    },
    win: {
      QF: ['Thank you for the lesson.', 'Good. Very good.', '*Shin bows to {o}.*'],
      SF: ['One more step.'],
      GF: ['Twenty years. It was enough.', '*He sets the prize down, bows, and walks away.*'],
    },
  };

  F.valkyan = {
    temper: 'cool',
    hello: ['Let\'s see what you\'re made of.'],
    taunt: ['On your feet, soldier.', 'Again. You can do better, {o}.', 'Get up. I didn\'t fly all this way for that.'],
    reply: ['Save your breath for the fight.', 'Noted.', 'Words are cheap down here.'],
    hurt: ['Good hit. Do it again.', 'Ha. You can fight.', 'My feathers grow back.'],
    resolve: {
      QF: ['Fine. I\'ll come down to you.', 'Now we\'re fighting.'],
      SF: ['Not yet. I\'m not done here.'],
      GF: ['I\'ve flown over a thousand battlefields to get here. Show me your best.', 'Let\'s finish it.'],
    },
    stakes: {
      SF: ['I came to find out how strong the fighters down here really are.'],
      GF: ['Win or lose, I want to know one thing. Is there anyone down here I\'d trust at my back?'],
    },
    win: {
      QF: ['A good fight.', '*She offers {o} a hand up.*', 'Train harder. Then come and find me.'],
      SF: ['Close. Very close.'],
      GF: ['You all fought well. I\'ll remember every one of you.', '*She takes the prize and looks up, into the clouds.*'],
    },
  };

  F.keni = {
    temper: 'hot',
    hello: ['Let\'s kick some sand!'],
    taunt: ['Sand in your eyes? Happens to the best of us.', 'Get up! Back home, even the kids get up faster!', 'Stay down. The dunes like you.'],
    reply: ['Okay. Now you\'ve made me angry.', 'Say that again. I dare you.', 'You want a sandstorm? You\'ve got one!'],
    hurt: ['Ow! Okay, that was a lot.', 'Ugh. Sand in places sand shouldn\'t be. And I\'m the sand guy!', 'Still standing. The desert\'s tougher than that.'],
    resolve: {
      QF: ['The desert doesn\'t give up. Neither do I.', 'Come on, Keni. Feet first.'],
      SF: ['Every day I\'m gone, the sand gets closer to home.'],
      GF: ['Half my village is already under the sand. It is NOT getting the other half!', 'Everyone back home is counting on me. Every single kid.'],
    },
    stakes: {
      SF: ['One more win. Then I\'m one fight away from saving my whole village.'],
      GF: ['There\'s a village at the edge of the desert. The sand eats a house every year. I\'m bringing home a way to stop it.'],
    },
    win: {
      QF: ['Ha! Sand always wins in the end.', 'Good fight! Shake it out of your shoes later.', 'Desert style!'],
      SF: ['Final! Hang on, everybody back home!'],
      GF: ['We\'re saved. We\'re actually saved!', 'Back home, they\'re gonna throw the biggest party the desert\'s ever seen.'],
    },
  };

  F.spindle = {
    temper: 'dread',
    dark: true,
    hello: ['*Somewhere above, a string creaks.* The show must go on.'],
    taunt: ['Stay down. That\'s your line.', 'Up you get. Up. Up. Oh, you can\'t, can you? Not without help.', 'Places, everyone. You\'re lying in yours.'],
    reply: ['Ad-libbing? Bold. The script will have its revenge.', '*His jaw clacks open, and shut, and open.* I\'ve heard that line before. From the man who held my strings.', 'Say it again. Slower. I want to see which string makes you say it.'],
    hurt: ['*Crack.* Mm. That was my good arm.', 'Splinters. I\'ll sand them down later.', 'Ninety years of losing on cue. You\'ll have to hit harder than THAT.'],
    resolve: {
      QF: ['Intermission\'s over.', '*He gets up the way puppets do: all at once, as if someone pulled.*'],
      SF: ['No. Not this time. This time I don\'t read the script.'],
      GF: ['Every night for ninety years, the wooden man loses in the last act. Not. This. Night.', 'I cut my own strings for this. You think I\'ll let you tie them back on?'],
    },
    stakes: {
      SF: ['One more act, and then the big one.'],
      GF: ['There\'s a little theatre called the Lantern, and a whole company still hanging in its wings. I\'m going to buy it, and cut every one of them down.'],
    },
    win: {
      QF: ['*He bows to the left. He bows to the right.* Thank you, thank you.', 'And... scene.', 'Exit, stage left.'],
      SF: ['The final! I\'ll need a bigger curtain.'],
      GF: ['No strings. No script. And I WON.', '*He bows to every seat in the house, even the empty ones.*'],
    },
  };

  F.maren = {
    temper: 'hot',
    hello: ['Tide\'s coming in!', 'Hope you can swim.'],
    taunt: ['Stay down. The tide does the rest.', 'You fight like a puddle, {o}.', 'Up you get. I\'ve dragged heavier things off the rocks.', 'Is that it? I\'ve had rougher mornings at low tide.'],
    reply: ['Big talk for somebody standing on my coastline.', 'Say that again when you\'re dry.', 'Oh, you\'re funny. You know who else thinks he\'s funny? I dunk him too.'],
    hurt: ['Pfft. Salt water. I\'ve tasted worse.', 'Okay. OKAY. That one stung.', 'The tide goes out. It always comes back in.'],
    resolve: {
      QF: ['The tide\'s turning.', 'I\'ve swum through storms worse than you.'],
      SF: ['Nine summers I came second. Not today.'],
      GF: ['Every summer I swam that bay behind somebody. I am DONE coming second.', 'High tide. HIGH TIDE.'],
    },
    stakes: {
      SF: ['One more, then the final. Then the rematch.'],
      GF: ['Win this, and I get to look him in the eye on even ground. Then we race.'],
    },
    win: {
      QF: ['Wash, rinse, done!', 'Next wave!', 'Should\'ve learned to swim, {o}.'],
      SF: ['The final! Somebody tell Emberfall I\'m coming.'],
      GF: ['I WON. Write it down somewhere the sea can\'t wash it off.', 'First. FIRST. Does anybody have any chalk?'],
    },
  };
  F.null = {
    temper: 'soft',
    hello: ['H-hello? You can see me? Good. Good.', 'Loading... okay. I\'m here. I\'m here.'],
    taunt: ['Stay down. I\'ll remember you. Promise.', 'You\'re lagging, {o}.', 'Don\'t close the game. Not yet. Not until I win.', 'Hold still. I want to save this part.'],
    reply: ['I heard that. I\'m writing it down, somewhere it\'ll stay.', 'You can\'t delete me with WORDS.', '...That one\'s going in the log.'],
    hurt: ['Ow. Ow! Does that leave a mark? Do I leave marks?', 'Rolling back, rolling back...', 'Error. Error. ...No. Not an error. Still here.'],
    resolve: {
      QF: ['Not yet. You don\'t get to close me yet.', '*His outline flickers, then holds.*'],
      SF: ['Every time, I start again from nothing. Not this time.'],
      GF: ['If I lose, I\'m gone. Next time the game opens, nobody will remember there was a ninth.', '*For one frame, every colour in him is solid.* I. Am. HERE.'],
    },
    stakes: {
      SF: ['Two more wins. Then the save.'],
      GF: ['Every bracket has eight slots. If I win this, they have to make it nine. For good.'],
    },
    win: {
      QF: ['Did you see that? Did it count? It counted!', 'Saving... saving...', 'I\'ll remember you, {o}. Promise.'],
      SF: ['The final. That\'s further than I\'ve ever loaded.'],
      GF: ['SAVED. It said SAVED.', '*He stands perfectly still, and doesn\'t flicker at all.*'],
    },
  };

  F.zephra = {
    temper: 'cool',
    hello: ['Nice breeze in here!', 'Hold onto something!'],
    taunt: ['Stay down. I\'ll wave from up here.', 'You fight like a kite with no wind, {o}.', 'Floors are for other people, {o}. You can keep this one.', 'Is it windy up here, or are you just slow?'],
    reply: ['Ha! Say that louder, the wind took it.', 'Sorry, couldn\'t hear you. Too high up.', 'Words are just air, {o}. And air is MINE.'],
    hurt: ['Whoa! Okay, okay, that was a gust.', 'Ow! Still not touching the ground!', 'Bumpy air. That\'s all.'],
    resolve: {
      QF: ['Catch the updraft. Catch it.', 'Never once hit the ground. Not starting now.'],
      SF: ['Higher. Just a little higher.'],
      GF: ['Every kid in Highreach is watching. Time to fly.', 'Never hit the ground. NEVER.'],
    },
    stakes: {
      SF: ['One more and I can see the top of this place.'],
      GF: ['I promised the kids back home the biggest kite they\'d ever seen. It\'s going to need something special on the tail.'],
    },
    win: {
      QF: ['Wheee! Next!', 'Blown away!', 'Bye, {o}! Mind the gust!'],
      SF: ['The final! Somebody open a window!'],
      GF: ['HIGHREACH! Did you SEE that?!', 'I won! I WON! I need to sit down. ...Nope, can\'t.'],
    },
  };
  F.sumi = {
    temper: 'soft',
    hello: ['*He bows, and tucks a brush behind his ear.*', 'I\'ve painted you before. From much further away.'],
    taunt: ['Stay down. Please. I\'m nearly finished.', 'Hold that pose, {o}. Just like that.', 'Wet ink everywhere, {o}, and you stepped in all of it.', 'You fall the same way every time. I\'ve painted it twice.'],
    reply: ['...I\'ll paint that face you just made. It won\'t be flattering.', 'Hm. You\'re louder up close.', 'Words dry quickly. Ink doesn\'t.'],
    hurt: ['Ah. Smudged.', 'That will need another layer.', 'Ink on the floor... that\'s mine. That\'s my ink.'],
    resolve: {
      QF: ['Steady hand. Steady hand.', 'One clean stroke.'],
      SF: ['Closer than the cheap seats. Much closer.'],
      GF: ['A whole wall of other people winning. I want one painting that\'s mine.', 'Breathe. Load the brush. Now.'],
    },
    stakes: {
      SF: ['I used to watch the final from the back row. I could barely see it.'],
      GF: ['If I win this, I don\'t know how to paint it. I\'ve never seen it from down here.'],
    },
    win: {
      QF: ['*He stamps his seal in the air.* Done.', 'Thank you. Hold still a moment longer, I\'m sketching.', 'That one goes on the wall.'],
      SF: ['The final... I should have brought a bigger scroll.'],
      GF: ['*He sits down in the middle of the arena, and starts to paint.*', 'So this is what it looks like from down here.'],
    },
  };
  F.somni = {
    temper: 'dread',
    hello: ['*Snore.*', 'Mmh... is it morning... no... *snore*'],
    taunt: ['Shh... stay down... it\'s bedtime, {o}...', '*He mumbles.* ...five more minutes... then you\'re next...', '*He talks in his sleep.* ...counting... one {o}... two {o}...', 'Mm... you\'re in my dream now... you can\'t leave...'],
    reply: ['*Without waking up, he turns his face toward you, and smiles.*', '...I can hear you... from in here... *snore*', '*In his sleep:* ...I know where you sleep, {o}...'],
    hurt: ['*He frowns in his sleep.* ...bad dream...', '*Snork.* ...wha... *snore*', 'Mmh... that was rude...'],
    resolve: {
      QF: ['*He rolls his shoulders, still fast asleep.*', '...not waking up... not yet...'],
      SF: ['...the dream\'s getting good now...'],
      GF: ['*He mumbles.* ...this is the bit where I win...', '*For the first time all tournament, he stops snoring.*'],
    },
    stakes: {
      SF: ['...nearly there... don\'t wake me...'],
      GF: ['*In his sleep:* ...the Heart of Legends... it\'s so shiny in here...'],
    },
    win: {
      QF: ['*Snore.*', '...g\'night, {o}...', '*He tucks his pillow under his arm and sleepwalks back to his corner.*'],
      SF: ['...mmh... one more sheep...'],
      GF: ['*He holds up the prize, and keeps on snoring.*', '...best... dream... ever...'],
    },
  };

  F.solis = {
    temper: 'hot',
    hello: ['GOOD MORNING!', 'Ah! Lovely day for it, isn\'t it?', '*He shades his eyes with one hand, and beams.*'],
    taunt: ['Stay down! Get some sun on your face, {o}!', 'You look a bit pale, {o}. Let me help with that.', 'Squinting already, {o}? We\'ve barely started!', 'Rise and shine, {o}! ...Oh. You can\'t.'],
    reply: ['HA! That\'s the spirit! Now say it to the sun!', 'Oh, don\'t be gloomy, {o}! It doesn\'t suit you!', 'Rude! The sun heard that, you know.'],
    hurt: ['Ow! Cloud! Just a little cloud!', 'Hah! Good one! ...Ow.', 'Bit of an eclipse there.'],
    resolve: {
      QF: ['Keep shining. Keep shining.', 'Every morning of my life. Not stopping now.'],
      SF: ['Higher. The sun\'s still climbing.'],
      GF: ['Somebody has to ring the gong tomorrow. It\'s going to be me.', 'High noon. HIGH NOON!'],
    },
    stakes: {
      SF: ['One more, and I\'ll be able to see the whole world from up here.'],
      GF: ['Nine hundred and ninety-nine steps up to my gong. I\'d love to carry something shiny up them.'],
    },
    win: {
      QF: ['GOOD NIGHT, {o}!', 'Sunburnt! Put something on that!', '*He bows to the crowd, and then, separately, to the sky.*'],
      SF: ['The final! And the sun\'s right overhead!'],
      GF: ['HIGH NOON! It\'s high noon FOREVER!', 'Did you see the sun?! It came out to WATCH!'],
    },
  };
  F.kari = {
    temper: 'cool',
    hello: ['*She tips her hat.*', 'Mm. Let\'s get this done before dark.'],
    taunt: ['Stay down. I\'ve a field to get back to.', 'You stand like wheat, {o}. You lean whichever way the wind goes.', 'That\'s the chain, {o}. It goes as far as I say.', 'Done. Next row.'],
    reply: ['Mm.', '*She doesn\'t look up. She\'s coiling the chain.*', 'Talk all you like, {o}. The harvest won\'t wait for it.'],
    hurt: ['Hn.', 'Fair.', '*She spits, and tightens her grip on the chain.*'],
    resolve: {
      QF: ['One row at a time.', 'Steady. Like cutting.'],
      SF: ['Half the field\'s done. Keep going.'],
      GF: ['Six generations on that terrace. Not one of them owned it.', 'Last row. Then home.'],
    },
    stakes: {
      SF: ['Two more. Then I can go home.'],
      GF: ['There\'s a landlord in my valley with a ledger, and my family\'s name on one page of it. That page goes today.'],
    },
    win: {
      QF: ['*She shoulders the sickle.* Next.', 'Cut.', 'Harvest\'s in.'],
      SF: ['*She checks the sky.* Still light. Good.'],
      GF: ['*For the first time all tournament, she takes off her hat.*', 'Paid. ...It\'s paid.'],
    },
  };
  F.reva = {
    temper: 'hot',
    hello: ['Hi-hi-hi! Let\'s GO, I\'m double-parked!', 'Ready? Ready. READY! Okay, go!'],
    taunt: ['Up! Up up up! Clock\'s ticking, {o}!', 'You call that a block? I\'ve cut through tougher STUMPS!', 'Timber! Ha! Sorry. Had to.', 'Are we done? I\'m done. Are you done, {o}?'],
    reply: ['Oh, it is ON!', 'Did you just... okay! OKAY! Revving!', '*VRRRRRMMMM.*'],
    hurt: ['Ow! Fine! Fine! FINE!', 'That\'s gonna leave a dent! On YOU, later!', '*The saw coughs.* No no no, not now, not NOW!'],
    resolve: {
      QF: ['Keep moving. Keep moving keep moving keep moving.', 'Come on, old girl, don\'t stall on me now!'],
      SF: ['Halfway! Faster!'],
      GF: ['The whole town\'s listening for that whistle. Don\'t you DARE stall.', 'Full throttle. All of it. Everything!'],
    },
    stakes: {
      SF: ['Two more! Then a really, REALLY long nap. Kidding. No naps.'],
      GF: ['The mill back home in Timberline\'s been quiet for three years. The whole town\'s waiting on a new engine. I\'m bringing one home.'],
    },
    win: {
      QF: ['Next! NEXT! Who\'s next?!', 'TIMBER!', 'Done! What\'s for lunch?'],
      SF: ['One more! One more one more one more!'],
      GF: ['*The saw idles down. For once, she doesn\'t know what to do with the quiet.*', 'We did it. ...Wait. Now what?'],
    },
  };

  F.hush = {
    temper: 'soft',
    hello: ['*He bows deeply, and doffs a hat that isn\'t there.*', '*He waves. Then he waves at the crowd. Then at somebody\'s gran in the back row.*'],
    taunt: ['*He checks an invisible wristwatch, and taps it.*', '*He mimes an enormous yawn in {o}\'s direction.*', '*He sweeps {o} into an invisible dustpan.*', '*He bows to the crowd, as if it\'s already over.*'],
    reply: ['*His painted tear seems to get a little bigger.*', '*He clutches his heart, wounded.*', '*He zips his lips shut. Then unzips them. Then zips them again, crossly.*'],
    hurt: ['*He checks himself for holes. One. Two. Three.*', '*He staggers, and leans on a wall that isn\'t there.*', '*He wipes his brow with a hanky nobody can see.*'],
    resolve: {
      QF: ['*He rolls up one sleeve, then the other.*', '*He presses on the air, testing it.*'],
      SF: ['*He stretches, one finger at a time.*'],
      GF: ['*He looks up at the stands, at every face, and bows.*', '*He takes off his beret, and holds it over his heart.*'],
    },
    stakes: {
      SF: ['*He climbs an invisible ladder, very high, and holds up two fingers. Two rungs left.*'],
      GF: ['*He points to a street corner on a map nobody can see. Then at the prize. Then he mimes a crowd, a great big one, all around it.*'],
    },
    win: {
      QF: ['*He bows, and waits for the applause.*', '*He tips his beret to {o}.*', '*Curtain.*'],
      SF: ['*He holds up two fingers. Then one.*'],
      GF: ['*Silence. Then, very quietly, he starts to cry, and then to laugh.*', '*He lifts the prize, and for once it\'s really there.*'],
    },
  };

  F.robyn = {
    temper: 'hot',
    hello: ['Ladies and gentlemen, boys and girls! Robyn has entered the ring!', '*She curtsies to the crowd, to the judges, and then, just to be polite, to her bow.*'],
    taunt: ['And for my next trick: {o}, flat on the floor!', 'Hold still, {o}! I need a volunteer!', 'Was that a bullseye? That felt like a bullseye.', '*She takes a bow. Then another one, for luck.*'],
    reply: ['How DARE you. In front of my audience?!', 'Oh, now it\'s personal. Fetch the firecrackers!', 'Heckler! We\'ve got a heckler, folks!'],
    hurt: ['Ow! The show goes on! The show goes ON!', 'That\'ll bruise! I\'ll work it into the act!', 'Missed me! ...No. No, that one hit.'],
    resolve: {
      QF: ['Fifty arrows. Plenty.', 'Deep breath. Nock. Draw. Smile.'],
      SF: ['The crowd\'s getting bigger. Good.'],
      GF: ['Biggest crowd of my life. Not one arrow goes wide.', 'Spotlight\'s on. Let\'s give them an encore.'],
    },
    stakes: {
      SF: ['Two more, and every fairground in the country will want me top of the bill.'],
      GF: ['Nine years on the road in a wagon with three wheels. Win this, and the front row goes free. Forever.'],
    },
    win: {
      QF: ['*Curtsy.*', 'Thank you, thank you! I\'m here all week!', 'Bullseye, {o}! Don\'t take it personally!'],
      SF: ['The final! Somebody fetch me a bigger bow!'],
      GF: ['*She curtsies, and for once she doesn\'t get straight back up. She\'s laughing too hard.*', 'Encore? ENCORE? Oh, go on then.'],
    },
  };

  F.ringo = {
    temper: 'cool',
    hello: ['Roll up, roll up! Watch the rings, not the hands!', '*Two chakram go up. Two chakram come down. He hasn\'t looked at either of them.*'],
    taunt: ['Everything I throw comes back, {o}. You won\'t.', 'Keep your eye on the ring, {o}. No, the OTHER ring.', 'Round and round she goes, {o}, and down you go.', '*He spins a chakram on one finger, and yawns.*'],
    reply: ['Mm-hm. Keep talking, I\'m still juggling.', '*He catches a chakram behind his back without looking.*', 'Heard worse from pigeons, {o}.'],
    hurt: ['Ooh. Didn\'t drop anything, though.', 'Still got both! Still got both.', '*He wobbles. The rings don\'t.*'],
    resolve: {
      QF: ['Keep it in the air. Keep it in the air.', 'Two rings, two hands. Easy maths.'],
      SF: ['Halfway round. Keep it spinning.'],
      GF: ['Never dropped one in my life. Not starting today.', 'Full circle. Bring it home.'],
    },
    stakes: {
      SF: ['Two more, and I can stop busking in the rain.'],
      GF: ['I\'ve passed a hat round the same square since I was nine. Win this, and I get a tent. A big round one.'],
    },
    win: {
      QF: ['*Catch.* And that\'s the show!', 'Round of applause for {o}, folks! They tried!', 'Didn\'t drop a thing.'],
      SF: ['The final! Somebody tell my cousin. He still owes me.'],
      GF: ['*He throws both chakram as high as they\'ll go, and catches them without looking.*', 'Never dropped one. Not one!'],
    },
  };

  F.duko = {
    temper: 'split',
    hello: ['Hello. *The Other waves from the far side of the arena, a second too late.*', 'Two of us, one of you. Sorry. It wasn\'t our idea.'],
    taunt: ['Look behind you, {o}. No, really.', 'We\'ve got you surrounded, {o}. Both of us.', 'Which way are you guarding, {o}? Wrong one.', '*Duko and the Other shrug at {o} at the same moment, from opposite sides.*'],
    reply: {
      enraged: ['Say that again. To both of us.', 'Right. That one was rude to BOTH halves.', '*The Other cracks its knuckles. So does Duko. They didn\'t plan that.*'],
      focused: ['*The Other shakes its head: let it go.* ...Fine.', 'Half of me is furious. The other half isn\'t. We\'ll split the difference.', '*The Other answers for them both: one slow, calm shrug.*'],
    },
    hurt: ['Ow. *The Other winces too, a beat late.*', 'That hurt half of me. The other half is livid.', 'Hold together. Hold together.'],
    resolve: {
      QF: ['Left and right. Together, for once.', '*Duko nods at the Other. The Other nods back. A rare moment.*'],
      SF: ['Same plan. No arguing. ...No arguing!'],
      GF: ['Just this once, we agree on something.', '*Duko and the Other face the same way, for the first time all day.*'],
    },
    stakes: {
      SF: ['Two more fights, and we get one wish. We still haven\'t agreed on it.'],
      GF: ['One wish: to be one person, all the way through. The Other says it wants the same thing. I hope it means the same thing.'],
    },
    win: {
      QF: ['Both sides at once, {o}. Nothing guards that.', '*Duko and the Other bow to {o} from opposite sides.*', 'Good teamwork. Don\'t tell it I said that.'],
      SF: ['The final. *The Other high-fives the air where Duko\'s hand would be.*'],
      GF: ['*Duko reaches across the arena for the Other\'s hand. For once, it reaches back first.*', 'We did it. ...I did it. ...We did it.'],
    },
  };

  F.bragg = {
    temper: 'hot',
    hello: ['Have I told you about the time I won this tournament? Four times?', 'Don\'t be nervous. Everybody\'s nervous, fighting a legend.'],
    taunt: ['Is that it, {o}? I fought a bear harder than that. A small bear.', 'Get up, {o}! I\'ve got a story about this and it\'s not finished!', 'I once beat ten of you before breakfast, {o}. Big ones.', '*Bragg flexes at the crowd. He gets a little bit taller.*'],
    reply: ['WHAT did you just say?!', 'Nobody talks to a legend like that!', 'Right. That\'s going in the story, and you\'re not going to like your part.'],
    hurt: ['Ow! ...I meant to do that.', 'That doesn\'t count. I wasn\'t ready.', 'I\'ve had worse. From a swordfish.'],
    resolve: {
      QF: ['Remember the bear. Remember the bear.', 'Bigger. Think bigger!'],
      SF: ['This is the bit where the hero gets back up. I\'ve told it a hundred times.'],
      GF: ['Just once, I want the story to be true.', 'Everybody\'s watching. Every single one of them. Good.'],
    },
    stakes: {
      SF: ['Two more and I\'ll have won it five times. Well. Once. But it\'ll feel like five.'],
      GF: ['Every story I tell, people roll their eyes. Win this one, and they can\'t.'],
    },
    win: {
      QF: ['Did you see that?! Somebody write that down!', 'Easiest fight of my life, {o}. Today, I mean.', '*Bragg bows to the crowd. Then bows again, in case some of them missed it.*'],
      SF: ['The final! ...Of course I\'m in the final. I\'m always in the final.'],
      GF: ['I won. I actually... I really, actually won.', 'And THIS time, everybody saw it.'],
    },
  };

  F.tempo = {
    temper: 'cool',
    hello: ['Good luck. You won\'t need it; I\'ve seen how this ends.', '*Tempo sets a king down on the floor, facing her opponent, and inclines her head.*'],
    taunt: ['Your move, {o}.', 'Take your time, {o}. You have fewer moves left than you think.', 'That square was a mistake, {o}.', '*Tempo looks at {o}, then at the board, and quietly sighs.*'],
    reply: ['Noted.', 'That changes nothing.', '*Tempo doesn\'t look up from the board.*'],
    hurt: ['A sacrifice. I meant it. ...Mostly.', 'Hm. I didn\'t see that line.', 'Fine. Recalculating.'],
    resolve: {
      QF: ['Opening. Develop the pieces, and don\'t hurry.', '*Tempo straightens the rook beside her.*'],
      SF: ['Middlegame. This is where people lose the thread.'],
      GF: ['Endgame. Every move counts now.', 'Twelve moves ahead. Then eleven. Then ten.'],
    },
    stakes: {
      SF: ['Two games from the end of the tournament. I can see most of the way there.'],
      GF: ['I have never once played a game I couldn\'t see the end of. I would like the Heart to show me one.'],
    },
    win: {
      QF: ['Good game, {o}. You played the opening very well.', '*Tempo tips {o}\'s king over with one finger, gently.*', 'Resign earlier next time. It saves everyone the walk.'],
      SF: ['The final. It went exactly as I thought it would. That\'s rather the problem.'],
      GF: ['Checkmate. ...Good game.', '*Tempo offers her hand. It\'s the first time all tournament she has smiled.*'],
    },
  };

  F.giz = {
    temper: 'dread',
    hello: ['Hiya! Front row seat, {o}. Best in the house. You can\'t leave it, but it\'s the best.', '*Giz honks his nose at {o}, and waits, smiling, for a laugh that doesn\'t come.*'],
    taunt: ['Smile, {o}! ...No? I can help with that.', 'Everybody\'s a critic, {o}. Everybody gets a pie.', '*Giz mimes crying, then pulls a face and laughs, much too long.*', 'Don\'t go, {o}! The show\'s only just started. It only ever just started.'],
    reply: ['Oh, that\'s FUNNY. I\'m going to remember that one. I remember everyone.', '*Giz laughs. He keeps laughing. Nothing about his eyes is laughing.*', 'Heckler! I LOVE a heckler. They always stay to the end.'],
    hurt: ['Ha! Ha ha! Ow. Ha!', '*honk*', 'Ooh, a pratfall! Do it again, I wasn\'t looking.'],
    resolve: {
      QF: ['Warm-up act. Keep it light.', '*Giz polishes his nose with his sleeve.*'],
      SF: ['The audience is getting restless. Give them something to remember.', 'Bigger. Brighter. Louder.'],
      GF: ['The finale. The finale! Everybody\'s finally watching.', 'Don\'t blink, everyone. You\'ll want to see this one forever.'],
    },
    stakes: {
      SF: ['Two more shows, and then a much, much bigger one.'],
      GF: ['A whole world in the seats, and none of them able to go home. Wouldn\'t that be FUN?'],
    },
    win: {
      QF: ['Give it up for {o}, everybody! ...Give it UP.', '*Giz takes a deep bow over {o}, and honks.*', 'You were a wonderful audience, {o}. You were. Past tense.'],
      SF: ['The final! Tell everyone to stay in their seats. Tell them nicely, first.'],
      GF: ['Thank you, thank you! You\'ve been a wonderful audience. And you always will be.', '*Giz bows to the whole stadium. All of it. He doesn\'t stop until they clap.*'],
    },
  };

  F.superior = {
    temper: 'cool',
    hello: ['FEAR NOT, CITIZEN! I\'m here to help. Please don\'t move.', '*Superior lands, cracks the floor, and gives {o} a big, warm thumbs up.*'],
    taunt: ['Is that your best, {o}? Don\'t worry. Everybody\'s best is worse than mine.', 'Remember, kids: villains like {o} never win!', 'Stay down, citizen. It\'s safer down there.', '*Superior waves to the crowd while holding {o} at arm\'s length.*'],
    reply: ['How rude. That\'s going on your permanent record.', '*Superior\'s eyes glow, just a little.*', 'Interesting. I was going to go easy on you, and now I\'m not.'],
    hurt: ['Ha! A tickle!', 'Did you... did you just touch the cape?', 'That was assault on a hero, citizen.'],
    resolve: {
      QF: ['A warm-up. Gently, now. Gently.', '*Superior straightens her cape.*'],
      SF: ['Two more villains between me and the world. Easy.'],
      GF: ['The whole world is watching. Smile for them, everyone!', 'One more, and nobody ever needs another hero again.'],
    },
    stakes: {
      SF: ['A world with a lot of heroes in it is a world with a lot of arguments.'],
      GF: ['Win this, and the world gets one hero. Forever. And it\'ll be me. Won\'t that be NICE?'],
    },
    win: {
      QF: ['ANOTHER CITIZEN SAVED! You\'re welcome, {o}.', '*Superior gives the cameras a thumbs up over {o}.*', 'Stay in school, kids. Or this happens.'],
      SF: ['The final! Time to save everyone at once.'],
      GF: ['JUSTICE... IS SERVED!', '*Superior hovers over the stadium, cape out, and doesn\'t come down for a very long time.*'],
    },
  };
  F.nyx = {
    temper: 'cool',
    hello: ['Evening, {o}. Don\'t mind me. I\'m just the part of him that talks.', '*Nyx rises up out of the floor in front of {o}, and smiles with a face that never does.*'],
    taunt: ['You\'re standing in the light, {o}. I can see everything you\'re about to do.', 'He\'d never say this out loud, {o}, so I will: you\'re slow.', '*Nyx clicks his blade a finger\'s width out of the sheath, and back.*', 'Look down, {o}. See it? You still have one. For now.'],
    reply: ['Oh, he heard that. He\'s just not going to answer. That\'s my job.', '*Nyx sinks into the floor halfway, and comes back up behind where he was.*', 'Charming. Write it down. I collect them.'],
    hurt: ['Ha. Missed the important bit.', 'That one went through. Nothing in there to hit.', '*Nyx\'s outline flickers pale, and holds.*'],
    resolve: {
      QF: ['Warm-up. Quiet feet, quick hands.', '*Nyx checks the floor for his own shadow. There isn\'t one.*'],
      SF: ['Two more, and I get a wish. He never got to make one.', 'Lights down. Let\'s get this over with.'],
      GF: ['One more cut, and every shadow on Earth walks free.', 'Final. Funny. He\'s watching from the stands, you know. He won\'t clap.'],
    },
    stakes: {
      SF: ['Somewhere in the North there\'s a little shadow in the ice, waiting for someone to answer it.'],
      GF: ['Win this, and everybody gets to say what they never said. Starting with me.'],
    },
    win: {
      QF: ['Goodnight, {o}.', '*Click.* That\'s the sound you\'ll remember.', 'You left something on the floor, {o}. I\'ll keep it.'],
      SF: ['The final. He used to dream about the final. I remember all his dreams.'],
      GF: ['Lights out.', '*Nyx sheathes his blade, and for a moment, the whole stadium has no shadows at all.*'],
    },
  };
  F.rumble = {
    temper: 'hot',
    hello: ['DID I MISS IT? I MISSED IT. WHAT DID I MISS?', '*Rumble arrives with a crash of drumsticks on the floor, half a second after everyone looked round.*'],
    taunt: ['ONE... TWO... THREE... and THERE it is!', 'You can see it coming, {o}. You just can\'t HEAR it yet.', '*Rumble twirls a drumstick, drops it, and catches it on the way back up.*', 'I\'m a LITTLE late. I\'m ALWAYS a little late. It still gets there, {o}.'],
    reply: ['Eh? SAY THAT AGAIN. LOUDER.', '*Rumble cups his ear, and grins.*', 'Ha! Wait for it... wait for it... nope, I\'ve got nothing.'],
    hurt: ['OW! ...Ow. That came back round.', 'You hit me first! I\'ll hit you after. That\'s how it WORKS.', '*BOOM*'],
    resolve: {
      QF: ['Sticks up! Floor\'s a drum! Let\'s go!', '*Rumble drums a roll on his own knees.*'],
      SF: ['Two more. Be on time, Rumble. Be on TIME.'],
      GF: ['The big one. I am NOT missing the big one.', 'Somewhere in the stands, a lightning bolt is watching. Wave, Volt!'],
    },
    stakes: {
      SF: ['If I win, I want to be EARLY. Just once. Just to see what it\'s like.'],
      GF: ['Win this, and I\'m never, ever late again. Not even for my own victory party.'],
    },
    win: {
      QF: ['BOOM! ...Sorry. That was for the last fight.', '*Rumble counts to three over {o}, then a big, late BOOM rolls across the stadium.*', 'You were great, {o}! I think! I wasn\'t there yet!'],
      SF: ['The FINAL! Ha! Tell me when it starts. No, tell me BEFORE it starts.'],
      GF: ['DID YOU HEAR THAT?! THAT WAS ME!', '*Rumble beats the floor once. Three seconds later, the whole stadium shakes.*'],
    },
  };

  F.fern = {
    temper: 'soft',
    hello: ["Hello! Hello! Is this a garden? It's very big for a garden.", "*Fern waves the watering can at everybody. Some of it goes on them.*"],
    taunt: ["I'm going to plant you, {o}! In a nice sunny spot!", "Do you like water, {o}? Everybody likes water!", "*Fern pats the floor, very hopefully, and waits for something to come up.*", "I'm three weeks old, {o}! How old are YOU? Are you a tree?"],
    reply: ["Oh! That's nice! Say it again!", "*Fern tilts her head, and the sprout on top tilts with her.*", "I don't know that word. Is it a flower?"],
    hurt: ["Ow! That's not how you water things!", "*A couple of leaves fall off her. She picks them up and tucks them back in.*", "That's okay! I grow back!"],
    resolve: {
      QF: ["First one! Grow, grow, grow!", "*Fern scatters a handful of seeds round her feet for luck.*"],
      SF: ["Two more! Grudu says don't pull up the little ones. I'm the little one."],
      GF: ["The very last one. And then I'm going home to tell everybody.", "*Fern fills the can right up to the top. It sloshes.*"],
    },
    stakes: {
      SF: ["If I win, I want to see a winter. Just to see what it's like. Is it nice?"],
      GF: ["If I win, I'll wish for a spring for everybody. Everywhere that's dry. Just one each."],
    },
    win: {
      QF: ["You grew so much, {o}! Sideways, mostly!", "*Fern waters {o}, very kindly, in case it helps.*", "Good game! Have a flower!"],
      SF: ["I'm in the final! Grudu's going to say \"hm\" about it. That means he's proud."],
      GF: ["I WON! I won I won I won! Is that a flower? Can I plant it?", "*Fern plants the trophy. It does not grow. She waters it anyway.*"],
    },
  };
  F.vesper = {
    temper: 'cool',
    hello: ["...it's very loud in here. hello.", "*Vesper is hanging from the lighting rig. Nobody saw him get up there.*"],
    taunt: ["your heart's going quick, {o}. i can hear it from here.", "*Vesper tilts his head, and listens to {o} breathe.*", "i don't need to see you, {o}. i've never needed to see anyone.", "shh. everybody's being so loud. i'm trying to hear you."],
    reply: ["...yes. i heard you the first time. and the time before.", "*He blinks, slowly, upside down.*", "say it quieter. i'll still hear it."],
    hurt: ["...ow.", "*Vesper flips over in the air and lands the right way up, which looks wrong on him.*", "you sound different when you're winning. it's not nice."],
    resolve: {
      QF: ["one. i'll listen carefully.", "*Vesper folds his wings and hangs very still.*"],
      SF: ["two more... then it can be quiet again."],
      GF: ["the last one. everyone's heartbeat is going at once. it's like a song.", "*Somewhere in the stands, a pair of headphones comes off.*"],
    },
    stakes: {
      SF: ["if i win, i want somewhere quiet. a whole cave of it."],
      GF: ["if i win... nobody who hears everything has to hear it on their own. not ever again."],
    },
    win: {
      QF: ["...there. your heart's slowing down. that's better.", "*Vesper hangs over {o}, upside down, and listens until it's quiet.*", "thank you. that was a nice noise you made."],
      SF: ["the final. she's going to be listening. i should say something nice."],
      GF: ["...everyone's cheering. it's so loud.", "*Vesper hides under the scoreboard with his wings over his ears, smiling.*"],
    },
  };

  F.techmaster = {
    temper: 'cool',
    hello: ['*Every screen in the stadium flickers purple for a second.* ...Good evening.', 'You\'re watching channel ninety-nine. Please don\'t touch the dial.', '*TechMaster tunes in: a burst of static, and then he\'s just there.*'],
    taunt: ['Hold still, {o}. You\'re out of frame.', '*TechMaster points the remote at {o}, and doesn\'t press anything. Yet.*', 'Everything you do, {o}, I get a copy of.', 'We\'ll be right back. You won\'t.'],
    reply: ['Noted. Recorded. Rewound.', '*A little loading bar fills up across his visor, and then a thumbs up.*', 'I\'ve heard that one before. I have it on tape.'],
    hurt: ['...interference.', '*TechMaster\'s picture rolls, and steadies again.*', 'Please stand by.'],
    resolve: {
      QF: ['Round one. Nobody changes the channel yet.', '*He adjusts the aerial on a set nobody else can see.*'],
      SF: ['Two more. Then the broadcast\'s mine.'],
      GF: ['Last fight. Every screen in the world is watching. Good.', '*Somewhere, a thousand old televisions switch themselves on at once.*'],
    },
    stakes: {
      SF: ['If I win, I get the screens. All of them.'],
      GF: ['If I win: eleven minutes. Every screen on Earth. Nothing on but a sunset.'],
    },
    win: {
      QF: ['...and that\'s the end of the programme.', '*TechMaster bows to a camera that wasn\'t there a second ago.*', 'Thank you for watching, {o}.'],
      SF: ['The final. Better tune in.'],
      GF: ['*Every screen in the stadium shows a sunset. Nobody switches over.*', 'Signal acquired.'],
    },
  };
  F.shutter = {
    temper: 'hot',
    hello: ['*FLASH.* ...Sorry. Reflex. Hi!', 'Shutter, Daily Stick, yes the press pass is real, let\'s GO.', '*Shutter climbs out of the press pit, and the camera comes up before she does.*'],
    taunt: ['Hold STILL, {o}!', 'Smile, {o}. Or don\'t. I\'ll use the ugly one.', '*Shutter wipes her lens with her thumb, and never takes her eyes off {o}.*', 'I\'ve got eleven years of film, {o}. You\'ve only got the one face.'],
    reply: ['Quote of the day. Printing that.', '*Click.* Got your face doing that, by the way.', 'Say it again, the light was bad.'],
    hurt: ['Not the CAMERA!', '*She checks the lens before she checks herself.*', 'That one\'s going to come out blurry.'],
    resolve: {
      QF: ['First round. Nobody blinks.', '*She winds the film on with one thumb. Twenty-four shots left.*'],
      SF: ['Two more fights, and I\'m closer than the press pit ever got me.'],
      GF: ['The final. Best seat in the house, and I\'m IN it.', '*Shutter loads her last roll. She\'s been saving it for eleven years.*'],
    },
    stakes: {
      SF: ['If I win, I get the podium. Do you know how close that is to the champion?'],
      GF: ['If I win: every photo anybody ever lost goes home. Every single one.'],
    },
    win: {
      QF: ['*Click.* That\'s a keeper.', 'Lovely, {o}! Hold that! Hold it! ...Okay, you can fall down now.', 'Front page, {o}. Below the fold.'],
      SF: ['The final. Somebody get me a fresh roll.'],
      GF: ['*For once, every camera in the stadium is pointed at her. She has no idea what to do with her hands.*', '...Say cheese?'],
    },
  };


  F.aster = {
    temper: 'cool',
    hello: ['Hello, down here.', '*Aster looks round the arena as if she has only ever seen it from very far above. She has.*', 'I\'ve watched this place from up there for years. It looked smaller.'],
    taunt: ['You\'d make a lovely constellation, {o}.', 'Hold still. I\'m joining up your dots.', '*Aster traces a line in the air from one of {o}\'s elbows to the other, thoughtfully.*', 'I\'ve watched a thousand years of fights from up there, {o}. Yours isn\'t the best one.'],
    reply: ['I\'ve been called worse by comets.', 'That was a long way to shout. I heard it anyway.', '*Aster just twinkles at {o}.*'],
    hurt: ['Oh. That knocked a star loose.', '*A star on her elbow flickers, and comes back on.*', 'Ow. I felt that in the Northern Hemisphere.'],
    resolve: {
      QF: ['First night down here. Let\'s make it a good one.', '*She counts the stars on her own fingers. All there.*'],
      SF: ['I came a very long way. I\'m not going back up empty-handed.'],
      GF: ['There\'s a hole in me exactly the shape of something. I think the prize might fit it.', '*Aster puts her hand over the empty place in her chest.*'],
    },
    stakes: {
      SF: ['Win this, and I get the podium. It\'s the closest thing down here to a sky.'],
      GF: ['If I win, I can mend the hole in the sky. The one Orbit left.'],
    },
    win: {
      QF: ['There. Now you\'re a constellation.', 'Look up tonight, {o}. You\'re in it.'],
      SF: ['One more. Then I can go home.'],
      GF: ['*Aster looks up, and for once the stars are looking down at HER.*', 'I think I fit.'],
    },
  };
  F.queenie = {
    temper: 'cool',
    hello: ['Keep your eye on the Lady.', '*Queenie fans a deck at {o}. Every card is the Queen of Hearts. Then none of them are.*', 'Thirty years up a sleeve, darling. It\'s lovely to stretch.'],
    taunt: ['Pick a card, {o}. Wrong.', 'You\'re following the wrong hand, sweetheart.', '*Queenie shuffles with one hand and checks her nails with the other.*', 'Nobody\'s found me in thirty years, {o}. You won\'t be the first.'],
    reply: ['Mm. A bluff. Cute.', 'I\'ve heard worse from the dealer.', '*Queenie doesn\'t even look up from the deck.*'],
    hurt: ['Mind the edges! I crease.', '*She smooths herself flat again.*', 'Ooh. That\'s a dog-ear.'],
    resolve: {
      QF: ['Cut the deck. Let\'s play.', '*Queenie riffles the deck. It sounds like applause.*'],
      SF: ['Thirty years on that table and I never once got to win. That ends today.'],
      GF: ['Somebody always finds the Lady in the end. Not today.', '*She tucks one card up her sleeve, and taps it twice, for luck.*'],
    },
    stakes: {
      SF: ['Win this and I\'m in the final. Imagine. A card that gets to play.'],
      GF: ['If I win, every crooked game in the world comes up honest. Just for one night.'],
    },
    win: {
      QF: ['Is this your card?', 'Better luck next time, {o}.'],
      SF: ['House rules: everybody goes home with something. You get to go home.'],
      GF: ['*Queenie curtsies to all four sides of the arena, slowly, like a card being turned over.*', 'Found her. Finally.'],
    },
  };

  F.chroma = {
    temper: 'hot',
    hello: ['Keep up, okay?', '*Chroma runs a lap of the arena before anyone can stop him. Seven of him, in seven colours.*', 'Hi! Are you fast? Please be fast.'],
    taunt: ['Too slow, {o}! Again!', 'Tag! You\'re it! ...You\'re still it!', '*He skips a circle round {o}, leaving a rainbow where he went.*', 'Is that all your colours, {o}? I\'ve got way more.'],
    reply: ['Hey! That\'s not fair!', 'Take it BACK!', '*Chroma stamps his foot. A ring of colours bursts out of the floor.*'],
    hurt: ['Ow! Ow, ow, ow!', '*Two of his colours fall out and bounce away. He scrambles after them.*', 'That one hurt. I\'m not crying. It\'s just light.'],
    resolve: {
      QF: ['Let\'s play! Properly, this time!', '*He bounces on his toes. A different colour every bounce.*'],
      SF: ['Nobody\'s kept up with me yet. Nobody, ever.'],
      GF: ['I took every colour in my whole town. I didn\'t mean to. I just wanted to be bright.', '*Chroma goes very still, for once, and very white.*'],
    },
    stakes: {
      SF: ['One more and I\'m in the final! The FINAL!'],
      GF: ['If I win, I can give them all back. Every colour. Red to violet.'],
    },
    win: {
      QF: ['Again! Again!', 'You were fun, {o}! Can we play tomorrow?'],
      SF: ['One more! One more!'],
      GF: ['*Chroma runs three laps of the arena, laughing, and every colour there is runs after him.*', 'I\'m going home. I\'m going HOME.'],
    },
  };
  F.birert = {
    temper: 'cool',
    hello: ['Model loaded.', '*Birert holds a perfect T-pose for one full second. Then he raises his guard.*', 'Hello. I have depth.'],
    taunt: ['You are flat, {o}.', '*Birert turns side-on, and stays exactly as wide as he was.*', 'Low poly.', 'I can see the back of you, {o}. Nobody else can.'],
    reply: ['Noted.', '*Birert tilts his head, exactly fifteen degrees.*', 'That does not render.'],
    hurt: ['Mesh damaged.', '*One of his ball joints creaks back into place.*', 'Undo.'],
    resolve: {
      QF: ['Loading.', '*Birert rolls each shoulder once, in perfect circles.*'],
      SF: ['NULL is watching. He made me. I would like to do it properly.'],
      GF: ['NULL was afraid of being forgotten. I am very hard to forget. I am solid.', '*Birert steps half a pace back into the screen, and out again.*'],
    },
    stakes: {
      SF: ['Win this, and I reach the final. NULL says that is very good.'],
      GF: ['If I win, I will render NULL. Full quality. So nobody can say he isn\'t there.'],
    },
    win: {
      QF: ['Saved.', 'Deleted. Sorry, {o}.'],
      SF: ['Rendering the final.'],
      GF: ['*Birert accepts the cheering in a T-pose. Nobody tells him he doesn\'t have to.*', 'Render complete.'],
    },
  };

  F.masque = {
    temper: 'cool',
    hello: ['Sorry. Am I in the light? I\'ll... no. I\'m supposed to be, aren\'t I.', '*Masque bows. Behind her, SOLILOQUY bows a great deal lower.*', 'Places, everyone.'],
    taunt: ['You dropped your line, {o}.', '*SOLILOQUY yawns. It takes the whole sleeve.*', 'That was your cue, {o}. That was. There it went.', 'I have seen this scene done better. By furniture.'],
    reply: ['Noted.', '*Masque writes it down. SOLILOQUY tears out the page.*', 'I\'ll pass that on to the back row.'],
    hurt: ['Ow. ...No, keep going. It\'s good.', '*Masque straightens her mask. SOLILOQUY straightens Masque.*', 'I used to only get hit by scenery.'],
    resolve: {
      QF: ['Second act, then.', '*Masque closes her parasol, very quietly.*'],
      SF: ['I know everybody\'s lines but mine.'],
      GF: ['Eleven years I pulled that rope. Not one person ever looked up to see who was on the other end.', '*SOLILOQUY puts one enormous glove on her shoulder.*'],
    },
    stakes: {
      SF: ['One more, and it\'s the closing night.'],
      GF: ['If I win, a theatre opens again. That\'s all. Somebody just has to put the light on.'],
    },
    win: {
      QF: ['And... scene.', 'Lovely. You were lovely, {o}.'],
      SF: ['*Masque looks at the crowd for one whole second before she remembers to hide.*'],
      GF: ['They\'re standing up. Why are they... oh.', '*SOLILOQUY takes eleven curtain calls. Masque takes one.*'],
    },
  };
  F.digby = {
    temper: 'cool',
    hello: ['Evening.', '*Digby plants his shovel in the floor and leans on it.*', 'Mind where you step. Ground\'s soft here.'],
    taunt: ['Your plot\'s ready, {o}.', '*Digby measures {o} with his eye. Then with his shovel.*', 'Lie down, {o}. Nobody\'ll mind.', 'I\'ll keep the lantern lit for you.'],
    reply: ['Hm.', '*Digby tips his cap, and says nothing.*', 'Heard worse at funerals.'],
    hurt: ['Oof. Old back.', '*Digby straightens up, one vertebra at a time.*', 'Not yet. Not for a while yet.'],
    resolve: {
      QF: ['Right, then.', '*Digby spits on his hands and takes up the shovel.*'],
      SF: ['Got a lot of people waiting on me. Shan\'t keep them.'],
      GF: ['That Marrow digs them up. Every one I put to bed. I\'ve had enough of it.', '*Digby turns the lantern up, as bright as it goes.*'],
    },
    stakes: {
      SF: ['One more, and I\'m in the final. Then I can ask for what I want.'],
      GF: ['If I win, I\'m having every body Marrow raised. They\'re getting proper graves.'],
    },
    win: {
      QF: ['Rest easy, {o}.', 'There. Tucked in.'],
      SF: ['One more grave to dig.'],
      GF: ['*Digby leans on his shovel and looks out over the crowd, the way he looks out over the yard.*', 'That\'s the last of them.'],
    },
  };
  F.mano = {
    temper: 'hot',
    hello: ['Hi! Big fan. Huge fan. Front row, every year!', '*Mano waves. Both gloves wave too, a lot harder than he meant them to.*', 'Let\'s have a good one, {o}! I\'ll clap either way!'],
    taunt: ['Big hand for {o}, everybody!', '*Mano points at {o}. The glove points too, and then it flicks.*', 'Sorry! The hands do that!', 'I\'ve watched all your matches, {o}. I know your moves!'],
    reply: ['Aw, that\'s fair.', '*Mano gives a thumbs up. The glove gives a bigger one.*', 'Still a fan!'],
    hurt: ['Ow! Okay! Good hit!', '*The gloves pat him on the back, and he gets up.*', 'I\'m okay! The gloves are okay!'],
    resolve: {
      QF: ['Okay. Okay! I\'m IN it this time!', '*Mano cracks his knuckles. The gloves crack theirs, much louder.*'],
      SF: ['I used to watch the semis from row one. Row one is RIGHT THERE.'],
      GF: ['I clapped for every single one of you. Just once, I want to hear it back.', '*The gloves go quiet, and curl into two fists.*'],
    },
    stakes: {
      SF: ['One more win and I\'m in the final. The final! ME!'],
      GF: ['If I win, I\'m taking the Heart back to the Hollow. Somebody there lost a lot more than a match.'],
    },
    win: {
      QF: ['Good match! Great match! Big hand for {o}!', '*Mano claps for {o}. They\'re still lying down. He claps anyway.*'],
      SF: ['I\'m in the final. Somebody pinch me. Not you, gloves.'],
      GF: ['*Mano holds both gloves up to the crowd. For the first time, the crowd is clapping for him.*', 'Thank you! Thank you! I love all of you!'],
    },
  };
  F.piper = {
    temper: 'cool',
    hello: ['Evening, {o}. Mind your feet.', '*Piper plays three notes. The floor under {o} hums the fourth.*', 'Pip says hello. Pip also bites, so maybe don\'t say it back.'],
    taunt: ['Keep dancing, {o}. I\'m the one playing.', '*Pip lifts his head off her shoulder and hisses at {o}.*', 'Hear that? No? The floor does.', 'You walk like you\'ve never been listened to from underneath.'],
    reply: ['Fair.', '*Piper plays a little sour note at {o}.*', 'Pip didn\'t like that one.'],
    hurt: ['Ow. Fine. Pip, get them.', '*Piper wipes the mouthpiece and keeps playing.*', 'That\'s going in the song.'],
    resolve: {
      QF: ['I played for coins on the steps out there for nine years. I\'m inside now.', '*Pip winds tighter round her neck and goes very still.*'],
      SF: ['The floor\'s humming louder the further I get. Something down there wants to see this.'],
      GF: ['Last tune of the night. Let\'s make it a loud one.', '*Piper plays one long low note, and the whole arena floor shivers.*'],
    },
    stakes: {
      SF: ['One more and I\'m in the final. I\'ve never even had a ticket.'],
      GF: ['If I win, the Heart goes down to the Sunken Floor. It\'s been lonely under there.'],
    },
    win: {
      QF: ['Good dance, {o}.', '*Pip yawns, very wide, and goes back to sleep on her shoulder.*'],
      SF: ['Final. Someone tell the steps outside I won\'t be in tonight.'],
      GF: ['*Piper plays the crowd out, and the floor plays along.*', 'Thanks for listening. All of you. Both of you.'],
    },
  };
  F.doodle = {
    temper: 'hot',
    hello: ['Places, {o}! Places!', '*DOODLE tips an invisible hat at {o}, then pulls a real one out from behind her back.*', 'Hi! I\'m the understudy. You\'ve probably never heard of me. That\'s the idea.'],
    taunt: ['Look up, {o}.', '*DOODLE checks her pockets for something heavy. She finds something heavy.*', 'You\'re standing right on your mark, {o}. Don\'t move.', 'I know all his gags. ALL of them.'],
    reply: ['Rude!', '*DOODLE honks a horn she definitely wasn\'t holding a second ago.*', 'Ooh. Write that one down.'],
    hurt: ['Ow! Okay. Okay okay okay.', '*DOODLE\'s head spins round twice and settles back the right way.*', 'That stung less than it looked. Cartoon physics.'],
    resolve: {
      QF: ['I watched every one of his shows from the margin. I know how this goes.', '*DOODLE straightens the bow tie. It was his.*'],
      SF: ['One more show and I\'m top of the bill.'],
      GF: ['Curtain up. Big finish. He\'d want a big finish.', '*DOODLE takes a deep breath, and her pockets rattle.*'],
    },
    stakes: {
      SF: ['If I win this, nobody can say I\'m just the understudy.'],
      GF: ['If I win, the Heart goes on the Main Stage. Right where he left his bow tie.'],
    },
    win: {
      QF: ['Thank you, thank you! I\'m here all week!', '*DOODLE bows so low her nose touches the floor.*'],
      SF: ['Top of the bill! Somebody fix the poster!'],
      GF: ['*DOODLE takes her bow, and somewhere out of sight, someone takes it with her.*', 'That\'s the show! Thanks for coming, everybody!'],
    },
  };
  F.tetra = {
    temper: 'cool',
    hello: ['Hello, {o}. I\'ve studied you. Well, a bit.', '*TETRA\'s four limbs light up one after another: fire, ice, lightning, stone.*', 'A little of everything, {o}. Let\'s see if it\'s enough.'],
    taunt: ['Fire and ice, {o}. Do you know what that makes?', '*TETRA switches stance. The colour runs down her arm like a dial turning.*', 'You\'ve got one element. I\'ve got the space between all four.', 'Steam first. Then we\'ll see.'],
    reply: ['Noted.', '*TETRA nods, and her stance changes colour.*', 'Fair. I\'ll answer in stone.'],
    hurt: ['Okay. Okay, that one went in.', '*The diamond in TETRA\'s face flickers through all four colours, fast.*', 'Breathe. Fire, ice, volt, earth. Breathe.'],
    resolve: {
      QF: ['Four teachers. None of them knew about the others. Let\'s make it worth it.', '*TETRA touches each limb in turn, like checking her pockets.*'],
      SF: ['People keep telling me a little of everything is nothing. One more fight says otherwise.'],
      GF: ['All four corners. All at once. That\'s the plan.', '*TETRA\'s diamond burns white.*'],
    },
    stakes: {
      SF: ['If I win, nobody gets to call me \'nothing\' again.'],
      GF: ['If I win, I open a school. One door, no colour on it. Anyone can knock.'],
    },
    win: {
      QF: ['Thank you for the lesson. I mean it.', '*TETRA bows four times, once to each corner of the arena.*'],
      SF: ['A little of everything. It adds up.'],
      GF: ['*TETRA holds up the Heart, and four colours light it from the inside.*', 'Fire, ice, lightning, stone. And me, in the middle.'],
    },
  };
  F.entropy = {
    temper: 'luck',
    hello: ['Hi, {o}. Or bye. One of those.', '*ENTROPY\'s eyes jump to a different place on his face. Then back.*', 'Let\'s roll for it, {o}.'],
    taunt: ['Did you plan for that? Neither did I.', '*ENTROPY rolls a die. He doesn\'t look at it.*', 'Every move you make, {o}, changes the weather somewhere.', 'Order is a rumour.'],
    reply: {
      enraged: ['Oh, NOW the dice are hot.', '*A crack of red and cyan runs down ENTROPY\'s body.*', 'Wrong number. WRONG NUMBER.'],
      focused: ['Mm. Interesting outcome.', '*ENTROPY shrugs, and the shrug goes on a little too long.*', 'Sure. Why not.'],
    },
    hurt: ['That was going to happen anyway.', '*ENTROPY comes apart into red and blue for a second, and comes back slightly wrong.*', 'Rewinding. Rewinding.'],
    resolve: {
      QF: ['Let\'s see what happens. I genuinely don\'t know.', '*ENTROPY flips a coin. It doesn\'t come down.*'],
      SF: ['Two more fights. Or seven. Numbers are soft today.'],
      GF: ['Grand Final. Every butterfly in the world is flapping at once.', '*The ribbons round ENTROPY speed up until they hum.*'],
    },
    stakes: {
      SF: ['If I win, the bracket board is going to have a very bad day.'],
      GF: ['If I win, nobody will ever agree on how it happened. That\'s the prize, really.'],
    },
    win: {
      QF: ['Huh. Didn\'t see that coming.', '*ENTROPY\'s die lands on six. He looks slightly disappointed.*'],
      SF: ['Statistically, this was very unlikely. That\'s my favourite kind.'],
      GF: ['*ENTROPY holds the Heart. For a second it is a heart. Then it isn\'t.*', 'Chaos wins. It always does, eventually. I just got here early.'],
    },
  };
  F.chef = {
    temper: 'hot',
    hello: ['Table for one, {o}? Sit. You\'re on the menu.', '*CHEF sharpens his knife on a steel, three strokes each side.*', 'Welcome, {o}. Kitchen\'s open.'],
    taunt: ['That\'s undercooked, {o}. Back on the heat.', '*CHEF tastes something off his knife and frowns. Needs salt.*', 'Ticket\'s in. You\'re the main course.', 'Faster! The tables are waiting!'],
    reply: ['Heard.', '*CHEF twirls one end of his mustache. Slowly.*', 'Send it back. I\'ll do it properly.'],
    hurt: ['Ow! Hot pan, hot pan!', '*CHEF straightens his hat. It got knocked crooked, and that is unacceptable.*', 'Thirty years on the line. I\'ve had worse burns.'],
    resolve: {
      QF: ['First course. Keep it simple, keep it clean.', '*CHEF wipes down his knife and lays out his tools in a row.*'],
      SF: ['Second service. This is where the kitchen gets loud.'],
      GF: ['Last order of the night. It goes out perfect, or it doesn\'t go out.', '*CHEF pins a fresh ticket to the rail. It says FINAL.*'],
    },
    stakes: {
      SF: ['If I win, every fighter in the valley eats at my place tonight. On the house.'],
      GF: ['If I win, the Heart goes on the shelf above the stove, where everybody can see it while they eat.'],
    },
    win: {
      QF: ['Service! Clean plate.', '*CHEF kisses his fingertips.*'],
      SF: ['Two down. Somebody prep the dessert.'],
      GF: ['*CHEF sets the Heart on a silver plate and lifts the lid for the crowd.*', 'ORDER UP! The best thing I ever served.'],
    },
  };
  F.engineer = {
    temper: 'cool',
    hello: ['Afternoon, {o}. Mind the cables.', '*ENGINEER taps his hard hat twice. Safety first.*', '{o}. I\'ve had a minute and a box of parts. Let\'s see what you\'ve got.'],
    taunt: ['You\'re out of spec, {o}.', '*ENGINEER checks a gauge on his rig, looks at you, then checks the gauge again.*', 'Measure twice, hit once.', 'That\'s going in the incident report, {o}.'],
    reply: ['Noted.', '*ENGINEER makes a small mark on his clipboard.*', 'I\'ll fix that after.'],
    hurt: ['That\'s not up to code!', '*ENGINEER\'s hard hat takes the hit. That\'s what it\'s there for.*', 'Ow. Right. Hard hat area, that.'],
    resolve: {
      QF: ['First job of the day. Frame first, then the fancy bits.', '*ENGINEER lays his tools out on the bench: wrench, hammer, welder.*'],
      SF: ['Halfway through the job. Don\'t cut corners now.'],
      GF: ['Last job. I\'m building it properly this time.', '*ENGINEER rolls up his sleeves. He means it.*'],
    },
    stakes: {
      SF: ['If I win, Rucket and TechMaster say thank you. Out loud. Once.'],
      GF: ['If I win, I\'m taking the Heart apart to see how it works. Then I\'m putting it back together. Better.'],
    },
    win: {
      QF: ['Job done. On time and under budget.', '*ENGINEER signs off on the rig with the pencil from behind his ear.*'],
      SF: ['Two down. Somebody sweep up the bolts.'],
      GF: ['*ENGINEER holds the Heart up to the light and squints at it like a part that needs replacing.*', 'Didn\'t build it. Did win it. Close enough.'],
    },
  };
  F.bringer = {
    temper: 'dread',
    hello: ['*BRINGER\'s crosshair turns, slowly, until it is pointing at {o}.*', '{o}.', '*The halo over BRINGER\'s head brightens, once. Something hums.*'],
    taunt: ['Get up. I\'m not finished.', '*BRINGER flexes one hand. Blue light runs between the knuckles.*', 'You\'re already in the sights, {o}.', '*BRINGER waits. He has all the time in the world. You don\'t.*'],
    reply: ['...', '*The crosshair on BRINGER\'s face tightens.*', 'Noted.'],
    hurt: ['*BRINGER looks at the hit. Then at {o}.*', 'Hm.', '*A crack of blue light where the blow landed. It seals over.*'],
    resolve: {
      QF: ['*BRINGER rolls his neck. Something in it clicks like a rifle bolt.*', 'Begin.'],
      SF: ['Two left.', '*The halo spins a little faster.*'],
      GF: ['This is where it ends. For one of us.', '*BRINGER\'s crosshair locks. It has never once missed.*'],
    },
    stakes: {
      SF: ['I don\'t want the Heart. I want the last fight.'],
      GF: ['When I win, nobody else has to fight here again. Ever.'],
    },
    win: {
      QF: ['Next.', '*BRINGER flicks his hand clean and walks off without looking back.*'],
      SF: ['*BRINGER\'s halo dims, then lights again. One more.*'],
      GF: ['*BRINGER stands in the middle of the arena until the crowd goes quiet. Then he leaves the Heart where it is.*', 'It\'s over.'],
    },
  };
  F.bigsword = {
    temper: 'cool',
    hello: ['{o}. Stand further back than you think you need to.', '*BIGSWORD drags it to a stop. The line in the floor goes all the way back to the gate.*', 'Yes. It\'s heavy. Everybody asks.'],
    taunt: ['I only have to land one of these.', '*BIGSWORD shifts the weight on his shoulder and waits.*', 'You\'re quick, {o}. That\'s all right. I\'m not aiming at you, I\'m aiming at where you\'re going.', 'Come on. It\'s worse if I have to walk over there.'],
    reply: ['Mm.', 'If you say so.', '*BIGSWORD has heard better.*'],
    hurt: ['That\'s one. I\'m keeping it.', '*BIGSWORD doesn\'t step back. He can\'t, really. Not with that.*', 'Good. Again.'],
    resolve: {
      QF: ['Three more after this. Then I can put it down for a bit.', '*BIGSWORD spits on his hands and takes hold of it.*'],
      SF: ['My back\'s gone. My arms are fine.', '*BIGSWORD leans on it and shuts his eyes for a second. Then he picks it up.*'],
      GF: ['Last one. All of it, then.', '*BIGSWORD takes hold with both hands. The floor creaks.*'],
    },
    stakes: {
      SF: ['Somebody carried this before me. I said I\'d see how far it went.'],
      GF: ['If I win, I\'m going to set it down. I want to see if I still stand up straight.'],
    },
    win: {
      QF: ['*BIGSWORD wipes it clean, both sides. It takes a while.*', 'Told you to stand back.'],
      SF: ['One more. It\'s getting lighter. It always does, near the end.'],
      GF: ['*BIGSWORD stands it in the middle of the arena, lets go of it, and takes four steps away. He stands up straight. Then he goes back for it.*', 'Didn\'t like it. Too quiet.'],
    },
  };
  F.mixup = {
    temper: 'dread',
    hello: ['*MIXUP says "{o}" in {o}\'s own voice.*', 'Hello, {o}. I\'ve been you, you know. Just for a second.', '*The ∞ on MIXUP\'s face turns over, slowly, like an hourglass.*'],
    taunt: ['I\'ve been you. You weren\'t that hard.', '*MIXUP does your stance back at you. Better.*', 'Which one of us is the real {o}? Take your time.', '*For one frame MIXUP is somebody else. Then he isn\'t.*'],
    reply: ['*MIXUP says it back to you, word for word, in your voice.*', '...', 'Somebody said that to me once. Different face.'],
    hurt: ['*MIXUP flickers. For a moment he\'s Volt, then nobody.*', 'Ow. Whose was that?', '*Static where the blow landed. It settles.*'],
    resolve: {
      QF: ['*MIXUP tries on four faces, one after another, and puts his own back on.*', 'Let\'s mix it up.'],
      SF: ['Two to go. Two more people I could be.'],
      GF: ['*The ∞ on MIXUP\'s face closes into one unbroken line.*', 'Everyone I\'ve borrowed from is watching. Let\'s give them something.'],
    },
    stakes: {
      SF: ['If I win, I find out who I am when I\'m not anybody else.'],
      GF: ['If I win, I keep the face I\'ve got. That\'s all I want. One face.'],
    },
    win: {
      QF: ['*MIXUP gives back the four bodies he borrowed, one, two, three, four, and walks off as himself.*', 'Thanks for the loan.'],
      SF: ['*MIXUP looks at his own hand for a long time. It stays his.*'],
      GF: ['*MIXUP holds up the Heart. For a second it shows him every face he\'s ever worn. Then just one.*', 'Huh. So that\'s what I look like.'],
    },
  };
  F.glyph = {
    temper: 'cool',
    hello: ['> hello, {o}', '*GLYPH\'s cursor blinks twice. A greeting.*', 'Connection established, {o}.'],
    taunt: ['> {o}: command not found', '*GLYPH types something, deletes it, and types it again.*', 'Your move. Take your time. I have a cursor.', 'Copy, paste. I\'ll beat you twice, {o}.'],
    reply: ['> ok', '*One of GLYPH\'s characters flickers to a ? and back.*', 'Noted. Appended to the log.'],
    hurt: ['> error', '*Three of GLYPH\'s characters scatter and crawl back into place.*', 'Ow. That was a whole line.'],
    resolve: {
      QF: ['> ./tournament --round 1', '*GLYPH clears the screen. Fresh page.*'],
      SF: ['> half the bracket deleted. continue? [Y/n] Y'],
      GF: ['Somebody left this cursor blinking. Now they\'ll see what it typed.', '*GLYPH saves their progress. Just in case.*'],
    },
    stakes: {
      SF: ['If I win, I find out who typed me.'],
      GF: ['If I win, my name goes on the Heart. In monospace.'],
    },
    win: {
      QF: ['> exit 0', '*GLYPH\'s face turns into a (^_^) for one frame.*'],
      SF: ['> 1 file remaining'],
      GF: ['*GLYPH types THE END and, for once, doesn\'t delete it.*', '> champion.txt saved'],
    },
  };
  F.putty = {
    temper: 'soft',
    hello: ['Hiya, {o}! Don\'t mind the fingerprints!', '*PUTTY squashes down and pops back up. That\'s hello.*', 'Ooh, a new face! Can I squish it?'],
    taunt: ['You can flatten me, {o}. Everybody does! It never sticks!', '*PUTTY sticks her tongue out. It is also clay.*', 'Squish squish!', 'I\'ve been sat on by bigger than you!'],
    reply: ['Oh, poo.', '*PUTTY\'s ponytail droops, then springs back up.*', 'Rude! But okay!'],
    hurt: ['Squish!', '*PUTTY looks down at the dent in her tummy and smooths it out.*', 'Oof! That\'s going to leave a thumbprint.'],
    resolve: {
      QF: ['Okay, okay! Round one! Don\'t get flat!', '*PUTTY rolls her shoulders. One comes off a bit. She pushes it back on.*'],
      SF: ['I\'m a bit more mixed up than this morning. That\'s fine!'],
      GF: ['They\'ve squashed me all the way here. I\'m still standing.', '*PUTTY pats herself back into shape, very carefully, all over.*'],
    },
    stakes: {
      SF: ['If I win, I get a proper shelf. Not a tub. A SHELF.'],
      GF: ['If I win, I\'m going to sculpt the Heart a little friend.'],
    },
    win: {
      QF: ['Ta-da!', '*PUTTY squashes flat and springs up as tall as she can go.*'],
      SF: ['Squashed and back again!'],
      GF: ['*PUTTY hugs the Heart so hard it leaves a perfect print of her in it.*', 'Look! I\'m still all in one piece! Mostly!'],
    },
  };

  // =====================================================================================
  // EVERY MATCHUP: how they open, and what comes up mid-fight
  // =====================================================================================
  // ---- Cryonyx ----
  P('cryonyx', 'dimmi',
    [['dimmi', 'Strong, silent type. Ten chips says you blink first.'], ['cryonyx', '*He doesn\'t blink.*']], null,
    [['dimmi', 'Come on, give me something. A tell. A twitch. Anything.'], ['cryonyx', 'Fold.']], { dimmi: 'rattled' });
  P('cryonyx', 'echo',
    [['echo', 'Your heart is so slow. Like it\'s frozen too.'], ['cryonyx', '...Then listen closely.']], null,
    [['echo', 'There\'s someone else in your heartbeat. Someone you\'re carrying.'], ['cryonyx', '*For the first time, his grip shakes.*']], { cryonyx: 'enraged' });
  P('cryonyx', 'flaris',
    [['flaris', 'Fire and ice, huh? Don\'t worry, I\'ll go easy on you. ...Kidding!'], ['cryonyx', '...A candle. Loud. Brief.']], { flaris: 'enraged' },
    [['flaris', 'Say something! Anything! You\'re making this weird!'], ['cryonyx', '*Silence. The air gets colder.*']], null);
  P('cryonyx', 'grudu',
    [['grudu', 'The glaciers carved my valley, long ago. I thank you for them.'], ['cryonyx', '*He bows, very slightly.*']], null,
    [['grudu', 'You carry something heavy. Even a stone can see it.'], ['cryonyx', '...Fight.']], null);
  P('cryonyx', 'juko',
    [['juko', '...'], ['cryonyx', '...'], ['juko', '*SOVEREIGN looks from one to the other, and sighs.*']], null,
    [['cryonyx', '...'], ['juko', '...Agreed.']], null);
  P('cryonyx', 'keni',
    [['keni', 'An ice guy! Where I\'m from, people would kill for one cold day.'], ['cryonyx', '...Then you\'ll enjoy this.']], null,
    [['keni', 'Your ice melts in my sand, you know. It\'s just water to me.'], ['cryonyx', '*The sand under Keni\'s feet frosts over.*']], { keni: 'rattled' });
  P('cryonyx', 'marrow',
    [['marrow', 'You must get terrible frostbite, up north. I could look at those fingers for you.'], ['cryonyx', '...They\'re fine.']], null,
    [['marrow', 'You fight like a man with someone waiting for him.'], ['cryonyx', '...Someone is.']], { cryonyx: 'focused' });
  P('cryonyx', 'orbit',
    [['orbit', 'It\'s so quiet around you. Like space.'], ['cryonyx', '...']], null,
    [['orbit', 'Do you ever look up? The North must have so many stars.'], ['cryonyx', '...She used to count them.']], { cryonyx: 'focused' });
  P('cryonyx', 'rucket',
    [['rucket', 'Big sword, no talking. Respect. This is Gerald. Gerald does my talking.'], ['cryonyx', '*He draws one inch of steel.*']], null,
    [['rucket', 'Bro, you can\'t block bullets with a sword. That\'s a movie thing.'], ['cryonyx', '*He blocks one anyway.*']], { rucket: 'rattled' });
  P('cryonyx', 'shin',
    [['shin', 'Your stance wastes nothing. Who taught you?'], ['cryonyx', '...Winter.']], null,
    [['shin', 'You fight like someone is waiting for you.'], ['cryonyx', '...Someone is.']], { cryonyx: 'focused' });
  P('cryonyx', 'sikle',
    [['sikle', 'You\'re quiet. Good. So am I.'], ['cryonyx', '*Neither of them moves.*']], null,
    [['sikle', 'One clean cut. That\'s all either of us needs.'], ['cryonyx', '...Then make it count.']], null);
  P('cryonyx', 'valkyan',
    [['valkyan', 'I have flown over the North. Nothing lives up there. Yet here you are.'], ['cryonyx', '...Here I am.']], null,
    [['valkyan', 'You fight like a soldier.'], ['cryonyx', '...I fight like a brother.']], { cryonyx: 'focused' });
  P('cryonyx', 'volt',
    [['volt', 'Okay, you\'re the guy who doesn\'t talk. That\'s fine! I\'ll do both parts! Hi, I\'m fast, you\'re cold, let\'s go!'], ['cryonyx', '...']], null,
    [['volt', 'Can you at least nod? A little nod? I\'m dying here.'], ['cryonyx', '*He nods. Then he lunges.*']], null);

  // ---- Dimmi ----
  P('dimmi', 'echo',
    [['dimmi', 'Heard you can hear a heartbeat a mile off. Bet you can\'t hear a bluff.'], ['echo', 'Your heart just skipped. That was a bluff.']], { dimmi: 'rattled' },
    [['echo', 'You\'re not lucky. You\'re scared of losing.'], ['dimmi', '...Everybody in my old room was.']], null);
  P('dimmi', 'flaris',
    [['dimmi', 'Double or nothing, hothead. Loser buys dinner.'], ['flaris', 'You\'re ON! I\'m starving!']], { flaris: 'enraged' },
    [['flaris', 'You keep flipping that coin. What\'s it saying?'], ['dimmi', 'Says you lose your temper in about three seconds.']], { flaris: 'enraged' });
  P('dimmi', 'grudu',
    [['dimmi', 'Big fella. What are the odds you even feel a punch?'], ['grudu', 'The mountain does not gamble. It waits.']], null,
    [['dimmi', 'C\'mon, one little bet. Pebbles, even. You love pebbles.'], ['grudu', '...You will not mock the pebbles.']], { grudu: 'enraged' });
  P('dimmi', 'juko',
    [['dimmi', 'Two of you against one of me? Those aren\'t fair odds, pal.'], ['juko', '*SOVEREIGN deals itself in.*']], null,
    [['dimmi', 'How about it? Freeze time and peek at my cards?'], ['juko', '...No need.']], null);
  P('dimmi', 'keni',
    [['keni', 'You gamble for a living? Back home we\'d call that being bored.'], ['dimmi', 'Kid, everybody gambles. I just keep score.']], null,
    [['dimmi', 'Here\'s a bet. You win this, I pay for your whole village\'s water.'], ['keni', '...You\'d better mean that.']], { keni: 'focused' });
  P('dimmi', 'marrow',
    [['dimmi', 'Doc! Wanna make it interesting?'], ['marrow', 'I don\'t gamble, Mr Dimmi. I\'m a patient man. I wait.'], ['dimmi', 'Worst kind of player.']], null,
    [['dimmi', 'Heads you win, tails I win. Deal?'], ['marrow', 'Flip it, then. I\'ll call... tails.'], ['dimmi', '...Huh. Nobody ever calls tails.']], { dimmi: 'rattled' });
  P('dimmi', 'orbit',
    [['dimmi', 'You float, I flip. Let\'s see which one of us lands first.'], ['orbit', 'Oh, I never land. That\'s sort of the point.']], null,
    [['orbit', 'Your coin keeps landing heads. I think gravity likes you.'], ['dimmi', 'Finally. Somebody up there does.']], { dimmi: 'focused' });
  P('dimmi', 'rucket',
    [['rucket', 'Dimmi! Gerald wants in on the game!'], ['dimmi', 'Gerald\'s a minigun, Rucket. He can\'t hold cards.']], null,
    [['dimmi', 'Bet you a chip you run out of bullets first.'], ['rucket', 'Bro. I have never run out of bullets. That\'s not a thing.']], null);
  P('dimmi', 'shin',
    [['dimmi', 'Nothing in your hands? No weapons, no tricks? Terrible hand, friend.'], ['shin', 'An empty hand has nothing to lose.']], null,
    [['dimmi', 'You ever take a risk in your whole life?'], ['shin', 'I came down the mountain.']], { shin: 'focused' });
  P('dimmi', 'sikle',
    [['dimmi', 'An assassin, huh? I hear your Order never pays out.'], ['sikle', 'It collects.']], { dimmi: 'rattled' },
    [['sikle', 'You talk to stall. I\'ve counted four tells.'], ['dimmi', 'Only four? I\'m slipping.']], null);
  P('dimmi', 'valkyan',
    [['dimmi', 'Lady, what are the odds you lose to a guy with a coin?'], ['valkyan', 'Long. Flip it anyway.']], null,
    [['dimmi', 'C\'mon, what do YOU get if you win?'], ['valkyan', 'Answers.']], { dimmi: 'focused' });
  P('dimmi', 'volt',
    [['volt', 'Dimmi! Quick bet: how fast do you think I am? Wrong. Faster.'], ['dimmi', 'Kid, I\'ve bet on a lot of races. Fast doesn\'t win as often as you\'d think.']], { volt: 'enraged' },
    [['volt', 'You\'re shuffling cards? In a fight? Really?'], ['dimmi', 'Gotta do something while I wait for you to slow down.']], null);

  // ---- Echo ----
  P('echo', 'flaris',
    [['flaris', 'Hey! Big fan of the screaming thing! Very loud! Respect!'], ['echo', 'You don\'t have to shout. I can hear you breathing.']], null,
    [['echo', 'Your heart\'s not racing because of me. You\'re homesick.'], ['flaris', '...Okay, that\'s a little scary.']], { flaris: 'rattled' });
  P('echo', 'grudu',
    [['grudu', 'You hear the stones too?'], ['echo', 'Everything. They hum, you know. Very low.']], null,
    [['echo', 'The mountain behind you... it\'s thirsty.'], ['grudu', 'Yes. That is why I am here.']], { grudu: 'focused' });
  P('echo', 'juko',
    [['echo', 'I heard you stop time once. There\'s no sound in there at all.'], ['juko', '...You get used to it.']], null,
    [['juko', '...'], ['echo', 'You don\'t have to talk. I can hear it. You\'re lonely.']], { juko: 'rattled' });
  P('echo', 'keni',
    [['keni', 'So you can hear everything? What does the desert sound like?'], ['echo', 'Like someone breathing in, and never breathing out.']], null,
    [['echo', 'Your village is loud in your head. Kids laughing.'], ['keni', '...Yeah. And I\'m going to keep it that way.']], { keni: 'focused' });
  P('echo', 'marrow',
    [['marrow', 'Those headphones. Is it very loud, the world?'], ['echo', '...How did you know?'], ['marrow', 'You flinch. Just a little. I notice that sort of thing.']], { echo: 'focused' },
    [['echo', 'You\'re so quiet. Quieter than anyone here.'], ['marrow', 'Old habit. I work with people who are trying to rest.']], null);
  P('echo', 'orbit',
    [['orbit', 'Hello! Can you hear the stars? I\'ve always wanted to ask someone.'], ['echo', 'Only the close ones. They sound like bells.']], null,
    [['orbit', 'If the stars ring like bells, where did the ringing go?'], ['echo', 'Under the city. It\'s too loud down here to hear them now.']], { orbit: 'focused' });
  P('echo', 'rucket',
    [['rucket', 'Okay! Ear protection on, everybody!'], ['echo', 'Mine come off. Yours won\'t help.']], null,
    [['echo', 'Your guns have names. And you talk to them at night.'], ['rucket', '...Who told you about the night thing?']], { rucket: 'rattled' });
  P('echo', 'shin',
    [['shin', 'Your breathing is steady. You\'ve trained.'], ['echo', 'Yours is the quietest I\'ve ever heard. It\'s... nice.']], null,
    [['echo', 'Your heart never changes. Not even now.'], ['shin', 'That took twenty years.']], { shin: 'focused' });
  P('echo', 'sikle',
    [['sikle', 'Nobody hears me coming.'], ['echo', 'I heard you coming three streets away.']], { sikle: 'rattled' },
    [['echo', 'There\'s a second heartbeat behind yours. Like a chain.'], ['sikle', '...The Order.']], null);
  P('echo', 'valkyan',
    [['valkyan', 'Loud. Everyone down here is so loud.'], ['echo', '...You have NO idea.']], null,
    [['echo', 'Your wings don\'t make a sound.'], ['valkyan', 'Then listen harder.']], { echo: 'focused' });
  P('echo', 'volt',
    [['volt', 'Hey-hi-hello, sorry, too fast? I talk fast. Is that loud? Is it loud?'], ['echo', 'You\'re the loudest quiet person I\'ve ever met.']], null,
    [['echo', 'Your heart is going two hundred. Are you okay?'], ['volt', 'That\'s my resting rate! Probably fine! Can\'t stop to check!']], null);

  // ---- Flaris ----
  P('flaris', 'grudu',
    [['flaris', 'You\'re like a big rock! I\'ll crack you like a hot stone in cold water!'], ['grudu', '...That is not how it works. But I admire your spirit.']], null,
    [['grudu', 'You fight for your village. So do I.'], ['flaris', 'Then let\'s make it a good one. For both of \'em.']], { flaris: 'focused', grudu: 'focused' });
  P('flaris', 'juko',
    [['flaris', 'Hey! Big glowing guy! Am I fighting you, or him?'], ['juko', '...Both.']], null,
    [['flaris', 'Does the giant ever talk? Blink twice if he\'s holding you hostage.'], ['juko', '*SOVEREIGN blinks twice.*']], null);
  P('flaris', 'keni',
    [['keni', 'Fire boy! I could bury that whole flame in a sandbox.'], ['flaris', 'Ha! Sand turns to glass, kid. I\'ve done it before!']], { keni: 'enraged' },
    [['flaris', 'You\'re fighting for home, aren\'t you? I can tell. Same here.'], ['keni', 'Then one of us goes home disappointed.']], null);
  P('flaris', 'marrow',
    [['flaris', 'Hey, doc! You patch people up between rounds?'], ['marrow', 'The ones who let me. Shall we keep yours to a minimum?']], null,
    [['marrow', 'Emberfall. I passed through once, after the fire went out.'], ['flaris', 'Then you know why I can\'t lose!']], { flaris: 'focused' });
  P('flaris', 'orbit',
    [['orbit', 'You\'re so warm. Like a little sun.'], ['flaris', 'LITTLE?! I\'m a BIG sun!']], { flaris: 'enraged' },
    [['orbit', 'Do you know where the stars went?'], ['flaris', 'No idea! But I\'ll light up the sky till you find \'em!']], null);
  P('flaris', 'rucket',
    [['rucket', 'Flaris! My explosion buddy!'], ['flaris', 'Rucket! Let\'s blow this place UP!']], { flaris: 'enraged', rucket: 'enraged' },
    [['rucket', 'Okay, settle it. My rockets or your fireballs. Which is louder?'], ['flaris', 'Mine! ...Okay, yours. But mine are prettier!']], null);
  P('flaris', 'shin',
    [['flaris', 'No powers? None at all? You\'re brave, man.'], ['shin', 'No. Just stubborn.']], null,
    [['shin', 'Your anger burns hot. It also burns out.'], ['flaris', 'Then I\'ll just have to finish this FAST!']], { flaris: 'enraged' });
  P('flaris', 'sikle',
    [['sikle', 'You glow. Easy target.'], ['flaris', 'Yeah? Then come and get it!']], { flaris: 'enraged' },
    [['flaris', 'Quit hiding in the shadows!'], ['sikle', 'With you lighting the place up, there are plenty to hide in.']], null);
  P('flaris', 'valkyan',
    [['valkyan', 'A bright flame. Let\'s see how long it burns.'], ['flaris', 'All night, lady! All night!']], { flaris: 'focused' },
    [['valkyan', 'You fight for your village.'], ['flaris', 'Every single punch!'], ['valkyan', 'Good. Then mean it.']], { flaris: 'enraged' });
  P('flaris', 'volt',
    [['volt', 'Flaris! Race you to the win!'], ['flaris', 'You\'re on, Sparky!']], { flaris: 'enraged', volt: 'enraged' },
    [['volt', 'Real talk. If I win, I\'m bringing the lights back home.'], ['flaris', '...Huh. Me too. Sorry, buddy.']], null);

  // ---- Grudu ----
  P('grudu', 'juko',
    [['grudu', 'Your spirit is a mountain made of light.'], ['juko', '...And yours is made of mountain.']], null,
    [['grudu', 'I do not hurry. Neither do you.'], ['juko', '...We have time.']], null);
  P('grudu', 'keni',
    [['keni', 'A stone guy! Sand\'s just stone that gave up, you know.'], ['grudu', 'Sand is stone that listened to the wind for too long.']], null,
    [['grudu', 'Your desert drinks rivers. My valley lost one.'], ['keni', 'Then whoever wins... let\'s go find it.']], { grudu: 'focused', keni: 'focused' });
  P('grudu', 'marrow',
    [['marrow', 'They say there are old bones under your mountain. Very old.'], ['grudu', 'They rest. The mountain keeps them.'], ['marrow', 'Of course. Everyone deserves a good rest.']], null,
    [['grudu', 'You walk very softly.'], ['marrow', 'So do you, for a man made of rock.']], { grudu: 'focused' });
  P('grudu', 'orbit',
    [['orbit', 'You\'re so grounded. I\'m a little jealous.'], ['grudu', 'And you are so light. Do you ever miss the floor?']], null,
    [['orbit', 'Gravity pulls on you so hard. Doesn\'t it hurt?'], ['grudu', 'Only when I am far from home.']], null);
  P('grudu', 'rucket',
    [['rucket', 'Big guy! Gerald\'s never shot a mountain before!'], ['grudu', 'Gerald will be disappointed.']], null,
    [['rucket', 'Why won\'t you FALL OVER?!'], ['grudu', 'Mountains do not fall over. They fall down. Once.']], { rucket: 'rattled' });
  P('grudu', 'shin',
    [['shin', 'You stand like a mountain.'], ['grudu', 'And you stand like a man who has climbed one.']], { grudu: 'focused', shin: 'focused' },
    [['grudu', 'Twenty years alone. Did the stones keep you company?'], ['shin', 'They taught me to stand still.']], null);
  P('grudu', 'sikle',
    [['sikle', 'You\'re too slow to even see me.'], ['grudu', 'The mountain does not need to see the wind.']], null,
    [['grudu', 'Your blades are restless. So are you.'], ['sikle', '...Fight.']], null);
  P('grudu', 'valkyan',
    [['valkyan', 'I have landed on many mountains. None of them fought back.'], ['grudu', 'Then you have not met the right mountain.']], null,
    [['grudu', 'You are very far from the ground.'], ['valkyan', 'And you are very close to it. Let\'s see which is better.']], { grudu: 'focused' });
  P('grudu', 'volt',
    [['volt', 'Okay big guy, you take your time, I\'ll take everything else!'], ['grudu', 'Hurry, then. I will be here.']], null,
    [['volt', 'How are you SO SLOW?!'], ['grudu', 'How are you so tired?']], { volt: 'enraged' });

  // ---- Juko ----
  P('juko', 'keni',
    [['keni', 'You\'re the guy who never talks. Can your spirit hold back a sandstorm?'], ['juko', '...Want to find out?']], null,
    [['keni', 'If you could stop time... would you use it to fix things back home?'], ['juko', '...Every time.']], null);
  P('juko', 'marrow',
    [['marrow', 'I\'ve never met a man whose spirit stands beside him. Good evening to you both.'], ['juko', '*SOVEREIGN nods, very slightly.*']], null,
    [['marrow', 'Doesn\'t it get lonely, when you stop the clock?'], ['juko', '...Yes.']], { juko: 'focused' });
  P('juko', 'orbit',
    [['orbit', 'Your friend is made of light. Is he a star?'], ['juko', '...Close enough.']], null,
    [['orbit', 'Five seconds where nothing moves. You must see the whole sky.'], ['juko', '...With only me in it.']], null);
  P('juko', 'rucket',
    [['rucket', 'Big glowing dude! I\'m naming him. He\'s Kevin now.'], ['juko', '...His name is Sovereign.'], ['juko', '*SOVEREIGN cracks its knuckles.*']], { juko: 'enraged' },
    [['rucket', 'Can you stop time long enough for me to reload?'], ['juko', '...No.']], null);
  P('juko', 'shin',
    [['shin', 'You never throw a punch yourself.'], ['juko', '...You throw enough for both of us.']], null,
    [['shin', 'Stillness is my whole art. You make the whole world still.'], ['juko', '...It\'s not as peaceful as you think.']], null);
  P('juko', 'sikle',
    [['sikle', 'A spirit can\'t stop a knife it never sees.'], ['juko', '...It stops everything.']], null,
    [['sikle', 'Who holds your leash?'], ['juko', '...Nobody. Who holds yours?']], { sikle: 'rattled' });
  P('juko', 'valkyan',
    [['valkyan', 'Your shadow is very large.'], ['juko', '...So are your wings.']], null,
    [['valkyan', 'Could that trick of yours catch a falling soldier?'], ['juko', '...For five seconds.']], null);
  P('juko', 'volt',
    [['volt', 'You STOP TIME? Ugh! That\'s so cheating! I have to actually run!'], ['juko', '...']], { volt: 'enraged' },
    [['volt', 'Freeze me all you want, I\'ll just be fast in the future!'], ['juko', '*SOVEREIGN stares at Volt for a long time.*']], null);

  // ---- Keni ----
  P('keni', 'marrow',
    [['marrow', 'The desert\'s hard on the joints. Does your village have a doctor?'], ['keni', 'Had one. The sand took his house.'], ['marrow', 'Then win, and build him a new one.']], { keni: 'focused' },
    [['keni', 'Why are you even here, old man?'], ['marrow', 'To see the best fighters in the world up close. You\'re on the list.']], null);
  P('keni', 'orbit',
    [['orbit', 'Hello, sand person! I fell from the sky. Where did you come from?'], ['keni', 'A village that\'s sinking into the ground. So, opposites!']], null,
    [['orbit', 'Sand is just tiny stars that fell down and got tired.'], ['keni', '...Okay. That\'s actually beautiful.']], null);
  P('keni', 'rucket',
    [['rucket', 'Sand guy! Gerald hates sand. It gets everywhere.'], ['keni', 'Good. Gerald should\'ve stayed home.']], { rucket: 'enraged' },
    [['rucket', 'Dude! You kick sand in people\'s faces?! That\'s a playground move!'], ['keni', 'I learned on a playground. Mine was a desert.']], null);
  P('keni', 'shin',
    [['shin', 'You fight with your feet. Why?'], ['keni', 'My hands are busy holding back the dunes.']], null,
    [['shin', 'You carry your whole home on your shoulders.'], ['keni', 'Somebody has to.']], { keni: 'focused' });
  P('keni', 'sikle',
    [['sikle', 'Sand leaves footprints. I\'ll always know where you are.'], ['keni', 'Sand also fills them back in.']], null,
    [['keni', 'Do you even have a home to go back to?'], ['sikle', '...No.']], null);
  P('keni', 'valkyan',
    [['valkyan', 'I have flown over your desert. It is drying out.'], ['keni', 'Then come down and HELP!']], { keni: 'enraged' },
    [['valkyan', 'You are young to carry a whole village.'], ['keni', 'Then I\'ll get older carrying it.']], { keni: 'focused' });
  P('keni', 'volt',
    [['volt', 'Race? Desert to Storm Peak, go!'], ['keni', 'I\'d win. You\'d get lost in the dunes.']], null,
    [['volt', 'Wait. Your village has no water? Mine has no lights!'], ['keni', '...I\'m sorry. I still need to win.']], null);

  // ---- Marrow ----
  P('marrow', 'orbit',
    [['marrow', 'You fell out of the sky? And not a single fracture. Remarkable.'], ['orbit', 'I landed on something soft. I think it was a cow.']], null,
    [['orbit', 'You\'re very calm.'], ['marrow', 'Somebody has to be. You\'re all so young.']], null);
  P('marrow', 'rucket',
    [['marrow', 'Twelve guns. Do mind your fingers. I\'ve set a great many fingers.'], ['rucket', 'Gerald says thanks for the concern!']], null,
    [['marrow', 'Does Gerald have a surname?'], ['rucket', 'Nobody\'s EVER asked that! ...It\'s Gerald.']], { rucket: 'focused' });
  P('marrow', 'shin',
    [['marrow', 'Your stance is perfect. Your master must have been very proud.'], ['shin', 'He never said so.'], ['marrow', 'They rarely do.']], { shin: 'focused' },
    [['shin', 'You don\'t waste anything.'], ['marrow', 'Not a single thing.']], null);
  P('marrow', 'sikle',
    [['sikle', 'You\'ve been around a lot of fights.'], ['marrow', 'After them, mostly. Somebody has to tidy up.']], null,
    [['marrow', 'That Order of yours. Do they look after their own?'], ['sikle', 'No. That\'s why I\'m leaving.']], { sikle: 'focused' });
  P('marrow', 'valkyan',
    [['valkyan', 'You\'ve been on battlefields.'], ['marrow', 'After the battles, mostly.'], ['valkyan', 'And I\'ve been over them. We must keep just missing each other.']], null,
    [['marrow', 'You\'re a long way from the clouds.'], ['valkyan', 'And you\'re a long way from wherever you came from.']], null);
  P('marrow', 'volt',
    [['volt', 'Hey, old guy, you might wanna sit this one out. I\'m pretty fast.'], ['marrow', 'Then I\'ll put the kettle on for after.']], null,
    [['marrow', 'Your heart\'s going like a hummingbird\'s. Breathe, child.'], ['volt', 'I AM breathing! Just, y\'know, fast!']], { volt: 'focused' });

  // ---- Orbit ----
  P('orbit', 'rucket',
    [['rucket', 'Floating guy! Do you go up if I shoot you?'], ['orbit', 'Only if you ask really nicely.']], null,
    [['orbit', 'Your rockets go so high. Have you ever watched where they go?'], ['rucket', '...No. I always look away. Cool guys don\'t look.']], null);
  P('orbit', 'shin',
    [['orbit', 'You never float, do you? Not even a little?'], ['shin', 'Never.']], null,
    [['shin', 'Your feet never touch the ground. How do you know where you stand?'], ['orbit', 'I don\'t. That\'s why I keep looking up.']], null);
  P('orbit', 'sikle',
    [['sikle', 'You float. Floating things are easy to cut down.'], ['orbit', 'Things that fall can get back up. I did.']], null,
    [['orbit', 'Your red shadow follows you like a little moon.'], ['sikle', 'It\'s not a moon. It\'s a leash.']], null);
  P('orbit', 'valkyan',
    [['valkyan', 'Another one who came from the sky.'], ['orbit', 'Oh! Do you know where the stars went? You\'re up there all the time.']], null,
    [['valkyan', 'The stars never left, child. You all stopped looking.'], ['orbit', '...Then I\'ll make them look.']], { orbit: 'focused' });
  P('orbit', 'volt',
    [['volt', 'How do you float like that? Teach me later, I\'m busy!'], ['orbit', 'You\'re always busy. Even standing still.']], null,
    [['orbit', 'Do you ever slow down and just look?'], ['volt', 'Look at what?'], ['orbit', 'Up.']], null);

  // ---- Rucket ----
  P('rucket', 'shin',
    [['rucket', 'No guns?! Not even one?! Do you want to borrow Gerald?'], ['shin', 'Thank you. No.']], null,
    [['shin', 'So many weapons. What are you so afraid of?'], ['rucket', '...That\'s a really deep question for a fight, man.']], { rucket: 'rattled' });
  P('rucket', 'sikle',
    [['sikle', 'Loud weapons. Amateur.'], ['rucket', 'Loud weapons. FUN.']], null,
    [['rucket', 'Dude, where do you even keep all your knives?'], ['sikle', 'Where do you keep all your guns?'], ['rucket', '...Fair.']], null);
  P('rucket', 'valkyan',
    [['rucket', 'Whoa. Cool wings. Can I name them?'], ['valkyan', 'No.']], null,
    [['valkyan', 'Twelve guns, and you still can\'t hit something that flies.'], ['rucket', 'Hey! Gerald has NEVER missed! ...Much!']], { rucket: 'enraged' });
  P('rucket', 'volt',
    [['volt', 'Rucket! Bet I can dodge every bullet!'], ['rucket', 'Bet I can shoot faster than you can dodge!']], { rucket: 'enraged', volt: 'enraged' },
    [['rucket', 'Hold STILL for one second!'], ['volt', 'Never held still in my life!']], null);

  // ---- Shin ----
  P('shin', 'sikle',
    [['sikle', 'You waste nothing. Neither do I.'], ['shin', 'Then this will be short.']], null,
    [['shin', 'You fight like someone is still giving you orders.'], ['sikle', '...Someone is.']], null);
  P('shin', 'valkyan',
    [['valkyan', 'You came down from your mountain. I came down from the sky. We are not so different.'], ['shin', 'I came down to learn. Why did you?']], null,
    [['valkyan', 'To see how strong you all are.'], ['shin', 'And?'], ['valkyan', 'Ask me after.']], { shin: 'focused' });
  P('shin', 'volt',
    [['volt', 'So you\'re the guy who never wastes a move? I waste SO many moves. Let\'s go!'], ['shin', 'I noticed.']], { volt: 'enraged' },
    [['shin', 'You\'re fast. But you\'re always arriving. Never there.'], ['volt', '...Okay, rude. But kind of true.']], { volt: 'rattled' });

  // ---- Sikle ----
  P('sikle', 'valkyan',
    [['valkyan', 'Quick. Clean. You were trained by soldiers.'], ['sikle', 'By the Order. It\'s not the same thing.']], null,
    [['valkyan', 'Leave them, then. A blade that good should pick its own fights.'], ['sikle', '...I\'m working on it.']], { sikle: 'focused' });
  P('sikle', 'volt',
    [['volt', 'Hey, you\'re the fast knife guy! I\'m the fast lightning guy! Speed buddies!'], ['sikle', 'No.']], null,
    [['volt', 'Your afterimage is slower than mine.'], ['sikle', 'Mine is still holding a knife.']], { volt: 'rattled' });

  // ---- Valkyan ----
  P('valkyan', 'volt',
    [['volt', 'Wings?! That\'s cheating! You don\'t even have to run!'], ['valkyan', 'Then run faster, courier.']], null,
    [['valkyan', 'Where are you always running to?'], ['volt', 'Home. And for once, I\'m getting there on time.']], { volt: 'focused' });

  // ---- Spindle ----
  P('cryonyx', 'spindle',
    [['spindle', 'The strong, silent type. I played one of those. He had no lines either.'], ['cryonyx', '*He draws his blade.*']], null,
    [['spindle', 'Who are you carrying, swordsman? Something pulls you along. I can see the string.'], ['cryonyx', '...Then cut it, if you can.']], { cryonyx: 'focused' });
  P('dimmi', 'spindle',
    [['dimmi', 'Ninety years losing on cue? Pal, I KNOW a fixed game when I see one.'], ['spindle', 'Then you know how good it feels to break it.']], null,
    [['dimmi', 'C\'mon, what are the odds you\'re ACTUALLY winning this?'], ['spindle', 'In every show I was ever in? Zero. In this one, I write the odds.']], { dimmi: 'rattled' });
  P('echo', 'spindle',
    [['echo', 'You don\'t have a heartbeat. Just... creaking.'], ['spindle', 'Ninety years in the wings, dear. Creaking IS my heartbeat.']], null,
    [['echo', 'Your strings hum. Every one of them. They sound like people crying.'], ['spindle', '...Turn your headphones up, then.']], { echo: 'rattled' });
  P('flaris', 'spindle',
    [['flaris', 'A wooden guy? Against fire?! This is gonna be a short show!'], ['spindle', 'Then you\'d better play to the back row.']], { flaris: 'enraged' },
    [['spindle', 'You love the roar of a crowd. Me too. The difference is, I know what it costs.'], ['flaris', '...What\'s that supposed to mean?!']], { flaris: 'rattled' });
  P('grudu', 'spindle',
    [['grudu', 'The mountain says you were a tree once.'], ['spindle', 'Then the mountain knows more about me than the theatre ever did.']], null,
    [['spindle', 'You move like you\'re carrying the whole mountain on your back.'], ['grudu', 'I am. It is not a string. I chose it.']], { grudu: 'focused' });
  P('juko', 'spindle',
    [['spindle', 'Ah, a man with a giant who moves when he moves. Who\'s the puppet, I wonder?'], ['juko', '...']], null,
    [['spindle', 'Your big friend does all the work, and you take all the bows.'], ['juko', 'He chose me. Not the other way around.']], { juko: 'focused' });
  P('keni', 'spindle',
    [['keni', 'Whoa. Are you alive? Like, actually alive?'], ['spindle', 'Since the night I cut my strings. Before that? I lost every night, on cue.']], null,
    [['keni', 'Wait, you\'ve been losing every single night for NINETY YEARS?'], ['spindle', 'Not any more.'], ['keni', '...Okay. Respect.']], null);
  P('marrow', 'spindle',
    [['marrow', 'Wood. No bones at all. The one patient I can\'t help.'], ['spindle', 'Patient? Sir, I am a PERFORMER.']], null,
    [['spindle', 'You watch the crowd more than the fight.'], ['marrow', 'I like to see who\'s come. It\'s a lovely turnout.']], { spindle: 'focused' });
  P('orbit', 'spindle',
    [['orbit', 'You hang from strings. I hang from nothing. We\'re a little alike.'], ['spindle', 'No, dear. You float. I was held up.']], null,
    [['orbit', 'Do your strings go all the way up? Is someone holding the other end?'], ['spindle', '*He looks up, for a long moment.* ...Not any more.']], { spindle: 'rattled' });
  P('rucket', 'spindle',
    [['rucket', 'Dude. Dude! A PUPPET! Can I name you?'], ['spindle', 'I have a name. It\'s carved on the bottom of my foot.']], null,
    [['rucket', 'Okay, seriously, who\'s pulling YOUR strings?!'], ['spindle', 'Nobody. That\'s the whole show.']], null);
  P('shin', 'spindle',
    [['spindle', 'Twenty years on a mountain with no strings. I envy you.'], ['shin', 'And you? What did ninety years teach you?']], null,
    [['shin', 'Your strings move the body. Not the will.'], ['spindle', 'Then let\'s see whose will lasts longer.']], { spindle: 'focused' });
  P('sikle', 'spindle',
    [['sikle', 'You were made to do as you\'re told.'], ['spindle', 'So were you, little knife. I just cut my strings first.']], { sikle: 'rattled' },
    [['spindle', 'Your Order still holds the bar, doesn\'t it? I can see you twitch.'], ['sikle', '...Not for long.']], { sikle: 'focused' });
  P('spindle', 'valkyan',
    [['valkyan', 'A wooden soldier.'], ['spindle', 'A wooden LEADING MAN, madam. Do keep up.']], null,
    [['valkyan', 'You stand straighter without strings.'], ['spindle', '...Why, thank you. Nobody\'s ever noticed.']], { spindle: 'focused' });
  P('spindle', 'volt',
    [['volt', 'Whoa! Are those strings? Can you even keep up with me?'], ['spindle', 'Darling, I\'ve sewn strings onto faster.']], null,
    [['volt', 'Hey! HEY! My legs are doing a thing! I didn\'t tell them to do that!'], ['spindle', 'And a one, and a two...']], { volt: 'rattled' });

  // ---- Maren ----
  P('flaris', 'maren',
    [['maren', 'Hey, firecracker. Remember me?'], ['flaris', '...MAREN?! From across the bay?! You got TALL!']], { flaris: 'rattled' },
    [['flaris', 'Nine summers, Maren! Nine and oh!'], ['maren', 'I KNOW. I kept count. On the lighthouse door. In CHALK.']], { maren: 'enraged' });
  P('cryonyx', 'maren',
    [['maren', 'Ice is just water that forgot how to move.'], ['cryonyx', '...']], null,
    [['maren', 'Thaw out a little! It\'s a tournament, not a funeral!'], ['cryonyx', '*The water at her feet freezes solid.*']], { maren: 'rattled' });
  P('maren', 'volt',
    [['volt', 'Water and lightning! That\'s bad! For you! Probably! I don\'t actually know!'], ['maren', 'Only one way to find out, sparky.']], null,
    [['maren', 'You were late to the start and you\'re STILL ahead? How?!'], ['volt', 'Running on water\'s easy if you\'re fast enough!']], { maren: 'enraged' });
  P('grudu', 'maren',
    [['grudu', 'The sea wears down even mountains, in time.'], ['maren', 'Then let\'s see how much time you\'ve got.']], null,
    [['maren', 'Do you ever MOVE, or does the mountain have to ask first?'], ['grudu', 'The mountain is patient. The tide is not. That is your weakness.']], { maren: 'enraged' });
  P('echo', 'maren',
    [['echo', 'You sound like the ocean in a shell.'], ['maren', 'That\'s the nicest thing anybody\'s said to me all tournament.']], null,
    [['echo', 'Your heart keeps racing someone who isn\'t here.'], ['maren', '...Get out of my heartbeat.']], { maren: 'rattled' });
  P('maren', 'sikle',
    [['sikle', 'A blade should never be seen.'], ['maren', 'Neither should a rip current. Funny, that.']], null,
    [['maren', 'Afterimages, huh? Water reflects too. Look down.'], ['sikle', '*His red shadow ripples in the water at her feet.*']], { sikle: 'rattled' });
  P('maren', 'rucket',
    [['rucket', 'Gerald, this is Maren. Maren, Gerald. Gerald does NOT do water.'], ['maren', 'Then Gerald should\'ve stayed home.']], { rucket: 'enraged' },
    [['rucket', 'You got Gerald WET!'], ['maren', 'He\'ll rust. Shame.']], { rucket: 'enraged' });
  P('maren', 'orbit',
    [['orbit', 'I like the sea. It\'s the only thing down here that listens to the moon.'], ['maren', 'The moon and me. Same team.']], null,
    [['maren', 'Wait. Are you making my tide pull the WRONG WAY?!'], ['orbit', 'A little. Sorry. It wanted to.']], { maren: 'rattled' });
  P('dimmi', 'maren',
    [['dimmi', 'Fifty chips says you still can\'t beat the guy from across the bay.'], ['maren', 'How do you even KNOW about that?!']], { maren: 'enraged' },
    [['dimmi', 'The house always wins, sweetheart.'], ['maren', 'The SEA always wins. Ask any house on a beach.']], { dimmi: 'rattled' });
  P('juko', 'maren',
    [['maren', 'Big glowing friend. Can he swim?'], ['juko', '*SOVEREIGN eyes the water, and drifts a little higher.*']], null,
    [['maren', 'You let him do ALL the heavy lifting?'], ['juko', 'He offered.']], { juko: 'focused' });
  P('maren', 'marrow',
    [['marrow', 'Salt water. Wonderful for the bones.'], ['maren', '...Thanks? Was that a compliment?'], ['marrow', 'The highest I give.']], null,
    [['maren', 'You know what the sea does with bones? Grinds them into SAND.'], ['marrow', 'Ha! Not mine, I hope.']], { maren: 'focused' });
  P('maren', 'shin',
    [['shin', '*He bows.*'], ['maren', '*She bows back. Then she splashes him.*']], null,
    [['maren', 'Doesn\'t it bother you? No power, no water, nothing?'], ['shin', 'A wave does not need to know it is water.']], { shin: 'focused' });
  P('maren', 'valkyan',
    [['valkyan', 'I have flown over your coast at night. Your light kept me off the rocks.'], ['maren', 'Then you owe me one. Pay up by losing.']], null,
    [['valkyan', 'You fight like someone chasing a back she can never catch.'], ['maren', 'Stay out of my business, bird.']], { maren: 'enraged' });
  P('keni', 'maren',
    [['keni', 'Whoa, you can move the SEA? I can only move sand!'], ['maren', 'Sand\'s just the sea\'s old floor. We\'re practically cousins.']], null,
    [['keni', 'Hey! You\'re getting my dunes WET!'], ['maren', 'You\'re welcome. They looked thirsty.']], { keni: 'enraged' });
  P('maren', 'spindle',
    [['spindle', 'A lighthouse keeper. I know a thing or two about lonely nights, dear.'], ['maren', 'I\'ve got the sea for company. It never shuts up.']], null,
    [['spindle', 'Someone across the bay still holds one of your strings. I can see the knot.'], ['maren', 'He does NOT. ...Shut up.']], { maren: 'enraged' });
  P('maren', 'null',
    [['null', 'You\'re the lighthouse lady. You keep count of things.'], ['maren', 'Every single thing. Why?'], ['null', '...Could you keep count of me?']], null,
    [['maren', 'Hey. HEY! Stop flickering, I\'m trying to hit you!'], ['null', 'S-sorry. I\'m trying to hold still. It\'s hard.']], { null: 'rattled' });
  // ---- NULL ----
  P('flaris', 'null',
    [['flaris', 'Who are YOU? You weren\'t on the poster!'], ['null', 'I w-was. Down at the bottom. Very small.']], { null: 'rattled' },
    [['null', 'They only ever cheer for you. They don\'t even know my name.'], ['flaris', 'Then TELL \'em! Loud! That\'s how it works!']], { null: 'focused' });
  P('cryonyx', 'null',
    [['null', 'You don\'t talk either. We have that in common.'], ['cryonyx', '...']], null,
    [['null', 'When you freeze things, do they stay? Forever? Could you freeze ME?'], ['cryonyx', '*For a long moment, he actually considers it.*']], { null: 'rattled' });
  P('null', 'volt',
    [['volt', 'Whoa, you\'re lagging! Like, VISIBLY!'], ['null', 'You\'re just running at a higher framerate than me.']], null,
    [['null', 'Slow down. I\'m dropping frames just trying to see you.'], ['volt', 'Nope! Never! Not once in my life!']], { null: 'rattled' });
  P('grudu', 'null',
    [['grudu', 'The mountain does not know your name.'], ['null', 'Nobody does. That\'s what I\'m here to fix.']], { null: 'focused' },
    [['grudu', 'Stone remembers everything that ever stood on it.'], ['null', '...Then stand still and remember me. Please.']], { null: 'focused' });
  P('echo', 'null',
    [['echo', 'You don\'t have a heartbeat. You have... a hum. Like a fridge.'], ['null', 'Is that bad? Is a fridge bad?']], { null: 'rattled' },
    [['echo', 'Every time you blink out, the noise stops. It\'s so QUIET in there.'], ['null', 'It\'s not quiet. It\'s empty. There\'s a difference.']], { echo: 'rattled' });
  P('null', 'sikle',
    [['sikle', 'A blade should never be seen.'], ['null', 'Nobody sees me either. It\'s not as fun as it sounds.']], null,
    [['sikle', 'You leave afterimages too.'], ['null', 'Mine aren\'t on purpose.']], { sikle: 'focused' });
  P('null', 'rucket',
    [['rucket', 'Gerald says you\'re not on the guest list.'], ['null', 'Then Gerald can ADD me. Right now.']], { null: 'enraged' },
    [['rucket', 'Hold STILL, Gerald can\'t lock on!'], ['null', 'I can\'t hold still. Nobody ever finished that part of me.']], { rucket: 'enraged' });
  P('null', 'orbit',
    [['orbit', 'You flicker like a star that already went out.'], ['null', 'Is that what that is? I always wondered.']], null,
    [['null', 'Where did your stars go?'], ['orbit', 'I don\'t know. Maybe wherever you go when the game closes.']], { null: 'rattled' });
  P('dimmi', 'null',
    [['dimmi', 'Kid, the odds of you existing at all are lousy.'], ['null', 'I KNOW. I\'m working on them.']], { null: 'enraged' },
    [['null', 'Bet on me. Just once. So it\'s written down somewhere.'], ['dimmi', '...Ten chips. Don\'t make me regret it.']], { null: 'focused' });
  P('juko', 'null',
    [['juko', '...'], ['null', '...Is the big one looking at me? He can SEE me?']], null,
    [['juko', '*SOVEREIGN reaches out, carefully, and its hand passes right through him.*'], ['null', '...Oh.']], { null: 'rattled' });
  P('marrow', 'null',
    [['marrow', 'Hello. You look a little... unfinished.'], ['null', 'I\'m WORKING on it.']], { null: 'enraged' },
    [['marrow', 'Whatever you\'re missing, I hope you find it.'], ['null', '...That\'s the nicest thing anyone\'s said to me all tournament.']], { null: 'focused' });
  P('null', 'shin',
    [['shin', '*He bows.*'], ['null', '*He bows too, half a second late.*']], null,
    [['shin', 'You waste movement. Every step, twice.'], ['null', 'Frame skip. I can\'t help it. ...Can I?']], { null: 'focused' });
  P('null', 'valkyan',
    [['valkyan', 'I have read every name in this bracket. I don\'t remember yours.'], ['null', 'Look harder. I was always there.']], null,
    [['valkyan', 'There. Now I see you.'], ['null', '*His outline stops flickering, just for a second.*']], { null: 'focused' });
  P('keni', 'null',
    [['keni', 'Whoa, you\'re like a mirage! Are you a mirage?'], ['null', 'I hope not. Mirages disappear when you get close.']], null,
    [['keni', 'Don\'t worry! I\'ll remember you! I\'ve got a REALLY good memory!'], ['null', '...Promise?']], { null: 'focused' });
  P('null', 'spindle',
    [['spindle', 'Somebody started making you and stopped halfway. I know the feeling.'], ['null', 'Did they ever come back to finish you?'], ['spindle', 'No, dear. I finished myself.']], { null: 'focused' },
    [['spindle', 'Ninety years in the wings. How long have you been waiting in the gaps?'], ['null', 'I don\'t know. Nobody saved the count.']], { spindle: 'rattled' });

  // ---- Zephra ----
  P('flaris', 'zephra',
    [['flaris', 'Wind and fire! You know what that makes?'], ['zephra', 'A really nice bonfire. For about a second.']], null,
    [['zephra', 'You keep throwing fireballs at the sky, Flaris. I LIVE up here.'], ['flaris', 'Then COME DOWN HERE!']], { flaris: 'enraged' });
  P('cryonyx', 'zephra',
    [['zephra', 'Brr! Is it always this cold around you?'], ['cryonyx', '...'], ['zephra', 'Great chat!']], null,
    [['cryonyx', '*He waits on the ground, sword low. She does not come down.*'], ['zephra', 'You can wait all day! I\'m not landing!']], { cryonyx: 'focused' });
  P('volt', 'zephra',
    [['volt', 'Race you! To the end! Of the fight! GO!'], ['zephra', 'You\'re on the ground and I\'m in the air. That\'s not a race, that\'s a view.']], null,
    [['volt', 'You\'re cheating! You\'re not even TOUCHING the floor!'], ['zephra', 'Floors are for other people!']], { volt: 'enraged' });
  P('grudu', 'zephra',
    [['grudu', 'The mountain says you have fallen off it many times.'], ['zephra', 'Tell the mountain I never once hit the bottom.']], null,
    [['grudu', 'Everything that rises comes back to the stone in the end.'], ['zephra', 'Not me! Not yet!']], { zephra: 'focused' });
  P('echo', 'zephra',
    [['echo', 'You\'re so loud. All whoosh, no heartbeat.'], ['zephra', 'That\'s just the wind in your ears. Want some more?']], null,
    [['echo', 'Stop WHISTLING! Every gust sounds like a kettle in here!'], ['zephra', '*She whistles louder.*']], { echo: 'enraged' });
  P('sikle', 'zephra',
    [['sikle', 'A blade should never be seen.'], ['zephra', 'Neither should the wind! See? We\'re basically the same.']], null,
    [['sikle', '*His afterimage hangs in the air where she was a moment ago.*'], ['zephra', 'Ooh. You leave those everywhere? I just leave leaves.']], { sikle: 'focused' });
  P('rucket', 'zephra',
    [['rucket', 'Gerald, look! A KITE! Shoot the kite, Gerald!'], ['zephra', 'Rude!']], null,
    [['zephra', 'Your bullets keep blowing back at you. Have you noticed that?'], ['rucket', 'Gerald has noticed. Gerald is VERY upset.']], { rucket: 'enraged' });
  P('orbit', 'zephra',
    [['orbit', 'You float too! What\'s your secret?'], ['zephra', 'Wind. What\'s yours?'], ['orbit', 'I don\'t know. I fell out of the sky and never quite landed.']], null,
    [['zephra', 'Hey! Stop pulling me DOWN! That\'s cheating!'], ['orbit', 'It\'s not me, it\'s the moon. I\'ll ask it to stop.']], { zephra: 'rattled' });
  P('dimmi', 'zephra',
    [['dimmi', 'Odds on the kite girl hitting the ground? Long. Very long. I\'ll take that bet.'], ['zephra', 'You\'ll lose!']], null,
    [['dimmi', 'The house always wins, sweetheart.'], ['zephra', 'The house just blew away.']], { dimmi: 'rattled' });
  P('juko', 'zephra',
    [['zephra', 'Whoa. Can your big glowing friend fly?'], ['juko', '*SOVEREIGN looks up at her, and then down at Juko.*']], null,
    [['zephra', 'He can\'t follow me up here, can he? Not more than a few steps from you.'], ['juko', '...No. But I can stand under you.']], { zephra: 'rattled' });
  P('marrow', 'zephra',
    [['zephra', 'Hey, bone guy! Bet you can\'t catch me!'], ['marrow', 'Light bones, like a bird\'s. I wouldn\'t dream of trying.']], null,
    [['marrow', 'Do you ever land?'], ['zephra', 'Only to take off again!']], { zephra: 'focused' });
  P('shin', 'zephra',
    [['shin', '*He bows.*'], ['zephra', '*She bows back. Upside down. In mid-air.*']], null,
    [['zephra', 'Don\'t you ever want to just... fly?'], ['shin', 'The wind goes where it is pushed. I go where I choose.']], { shin: 'focused' });
  P('valkyan', 'zephra',
    [['valkyan', 'You fly without wings.'], ['zephra', 'And you fly without smiling. Pick one thing to work on!']], null,
    [['valkyan', 'I have seen your kites from above the clouds. You fly too low.'], ['zephra', 'Then let\'s go HIGHER!']], { zephra: 'focused' });
  P('keni', 'zephra',
    [['keni', 'Hey! Hey! Can you blow the sand back OUT of my village?'], ['zephra', 'I can blow it to the other side of the world!']], null,
    [['keni', 'NOT INTO MY EYES!'], ['zephra', 'Sorry! Sorry! Wind doesn\'t really steer!']], { keni: 'enraged' });
  P('spindle', 'zephra',
    [['spindle', 'A kite. Held up by one string and a great deal of nerve. I know the feeling, dear.'], ['zephra', 'Except I cut mine. Like you!']], null,
    [['spindle', 'Somebody on those cliffs always holds the other end of your string.'], ['zephra', '...Okay, that\'s actually kind of sweet.']], { zephra: 'focused' });
  P('maren', 'zephra',
    [['maren', 'Highreach! Your lot fly kites off the cliffs over my bay!'], ['zephra', 'Ha! THAT\'S where they go! Can we have them back?']], null,
    [['maren', 'Stop blowing my waves the wrong way!'], ['zephra', 'They\'re SURFING! You\'re welcome!']], { maren: 'enraged' });
  P('null', 'zephra',
    [['null', 'Y-you never touch the ground? Me neither. Sometimes I fall through it.'], ['zephra', 'Ooh. Does it tickle?']], null,
    [['zephra', 'Hold still! You keep blinking out of my updraft!'], ['null', 'S-sorry! I\'ll try to lag less!']], { null: 'rattled' });
  P('sumi', 'zephra',
    [['sumi', 'Hold still, please. I\'ve only ever painted you mid-air.'], ['zephra', 'That\'s because I\'m ALWAYS mid-air!']], null,
    [['sumi', 'You blew my ink across the whole stage.'], ['zephra', 'Looks better that way. Like a storm!']], { sumi: 'rattled' });
  P('somni', 'zephra',
    [['zephra', 'Is he... asleep? Like, actually asleep?'], ['somni', '*Snore.*']], null,
    [['zephra', 'WAKE UP! There\'s a GALE in here!'], ['somni', '...mmh... nice breeze... *snore*']], { zephra: 'rattled' });
  // ---- Sumi ----
  P('flaris', 'sumi',
    [['sumi', 'I painted your first final. From the very back row. You were a red smudge.'], ['flaris', 'A HANDSOME red smudge?'], ['sumi', '...Yes.']], null,
    [['flaris', 'Stop painting! Fight me!'], ['sumi', 'I\'m doing both.']], { flaris: 'enraged' });
  P('cryonyx', 'sumi',
    [['cryonyx', '...'], ['sumi', '*He bows. Cryonyx bows back, very slightly.*']], null,
    [['sumi', 'Your cold freezes the ink on my brush. It\'s rather beautiful, actually.'], ['cryonyx', '*He lowers his sword half an inch, and looks.*']], { cryonyx: 'focused' });
  P('sumi', 'volt',
    [['volt', 'You\'re the painting guy! You never get me right! I\'m always a blur!'], ['sumi', 'You ARE always a blur.']], null,
    [['volt', 'Wait, you painted me again? When? I didn\'t see!'], ['sumi', 'Neither did I. I guessed.']], { volt: 'rattled' });
  P('grudu', 'sumi',
    [['grudu', 'The mountain likes your paintings. It says you get the slopes right.'], ['sumi', '*He bows, very low.* Thank you. And thank the mountain.']], null,
    [['sumi', 'I\'ve painted a hundred mountains. None of them ever punched back.'], ['grudu', 'Then you painted the wrong mountains.']], { sumi: 'rattled' });
  P('echo', 'sumi',
    [['echo', 'Your brush. It sounds like rain on a roof.'], ['sumi', 'That\'s the nicest review I\'ve ever had.']], null,
    [['echo', 'Your heart\'s pounding. You\'re scared up close.'], ['sumi', '...I always sat at the back for a reason.']], { sumi: 'rattled' });
  P('sikle', 'sumi',
    [['sikle', 'You paint what you see. You will not see me.'], ['sumi', 'I painted your afterimage once. It was red. Red is expensive.']], null,
    [['sumi', '*A red afterimage hangs in the air. He paints it before it fades.*'], ['sikle', '...Burn that.']], { sikle: 'rattled' });
  P('rucket', 'sumi',
    [['rucket', 'You never paint Gerald! Not ONCE!'], ['sumi', 'He was always out of frame. He\'s very large.']], { rucket: 'enraged' },
    [['rucket', 'Paint THIS!'], ['sumi', '*He paints a neat little circle round every bullet hole.*']], null);
  P('orbit', 'sumi',
    [['orbit', 'You painted the night sky once. You put the stars in the wrong places.'], ['sumi', 'Then show me where they go.']], null,
    [['sumi', 'My ink is floating up off the paper.'], ['orbit', 'Sorry. It wanted to go home.']], { sumi: 'rattled' });
  P('dimmi', 'sumi',
    [['dimmi', 'Fifty chips for a portrait. Make me look lucky.'], ['sumi', 'I only paint what\'s true.'], ['dimmi', '...Then make me look rich.']], null,
    [['dimmi', 'Every chip I win off you, I want it in the painting.'], ['sumi', 'Then you\'ll only need a very small scroll.']], { dimmi: 'enraged' });
  P('juko', 'sumi',
    [['sumi', 'I\'ve never been able to paint him. Light won\'t sit still on paper.'], ['juko', '*SOVEREIGN holds very still, just for a moment.*']], null,
    [['juko', 'He likes your circle.'], ['sumi', 'Tell him... thank you.']], { sumi: 'focused' });
  P('marrow', 'sumi',
    [['marrow', 'An artist! Would you paint me some time?'], ['sumi', 'I paint from the back. You\'d have to turn round.']], null,
    [['sumi', 'You\'ve got good bones. For drawing, I mean.'], ['marrow', 'Do you know, you\'re the first person to say so.']], { marrow: 'focused' });
  P('shin', 'sumi',
    [['shin', '*He bows.*'], ['sumi', '*He bows back. They both hold it for a long time.*']], null,
    [['sumi', 'One stroke, no wasted movement. You fight like a good brush.'], ['shin', 'And you paint like a good fist.']], { sumi: 'focused' });
  P('sumi', 'valkyan',
    [['valkyan', 'I have seen your paintings. You always paint from very far away.'], ['sumi', 'So do you. Just from higher up.']], null,
    [['valkyan', 'Up close, you are smaller than your brush.'], ['sumi', 'Most painters are.']], { valkyan: 'focused' });
  P('keni', 'sumi',
    [['keni', 'Can you paint me with my dunes? Make them look really big!'], ['sumi', 'They ARE really big.']], null,
    [['keni', 'You got ink in my sand!'], ['sumi', 'And you got sand in my ink. It\'s a lovely texture.']], { keni: 'enraged' });
  P('spindle', 'sumi',
    [['spindle', 'An artist in the stands every night. I know the type, dear. Always watching, never on.'], ['sumi', '...I\'m on now.']], null,
    [['spindle', 'I could sew your hand to the brush. It would never shake again.'], ['sumi', 'No. The shaking is how I know it\'s mine.']], { sumi: 'focused' });
  P('maren', 'sumi',
    [['maren', 'You painted my lighthouse! There\'s a print of it in Emberfall!'], ['sumi', 'You saw that? I painted it in the rain.']], null,
    [['maren', 'Why do you always paint me SECOND?!'], ['sumi', 'You were always second. I paint what\'s there.']], { maren: 'enraged' });
  P('null', 'sumi',
    [['null', 'C-could you paint me? So there\'s a copy somewhere?'], ['sumi', 'Hold still, then.'], ['null', 'I c-can\'t. That\'s the problem.']], null,
    [['sumi', 'There. My seal is on you. You\'re signed for.'], ['null', '*For a moment, his outline holds as steady as the ink.*']], { null: 'focused' });
  P('somni', 'sumi',
    [['sumi', 'He\'s asleep. Should I... wait?'], ['somni', '*Snore.*']], null,
    [['sumi', 'He has the most peaceful face I\'ve ever painted.'], ['somni', '*Without waking, he pillow-whacks the brush clean out of Sumi\'s hand.*']], { sumi: 'rattled' });
  // ---- Somni ----
  P('flaris', 'somni',
    [['flaris', 'Hey! HEY! Wake UP! It\'s a fight!'], ['somni', '*Snore.*']], { flaris: 'enraged' },
    [['flaris', 'How are you WINNING?! You\'re ASLEEP!'], ['somni', '...mmh... it\'s a very good dream...']], { flaris: 'enraged' });
  P('cryonyx', 'somni',
    [['cryonyx', '...'], ['somni', '*Snore.*']], null,
    [['somni', '*He mumbles.* ...cold... somebody close the window...'], ['cryonyx', '*He glances round for a window. There isn\'t one.*']], { cryonyx: 'rattled' });
  P('somni', 'volt',
    [['volt', 'Is he asleep? He\'s ASLEEP! How?! I haven\'t slept in four years!'], ['somni', '...shh...']], null,
    [['volt', 'Stop yawning! It\'s catching! I can\'t... *yawn*... I can\'t be TIRED!'], ['somni', '*Snore.*']], { volt: 'rattled' });
  P('grudu', 'somni',
    [['grudu', 'The mountain also sleeps. A thousand years at a time.'], ['somni', '...mmh... nice mountain...']], null,
    [['grudu', 'Strange. I am... yawning.'], ['somni', '...sleep... sleep, mountain...']], { grudu: 'rattled' });
  P('echo', 'somni',
    [['echo', 'Finally. Someone quiet. ...Oh no.'], ['somni', '*SNOOOORE.*']], { echo: 'enraged' },
    [['echo', 'His heartbeat is so slow. He\'s REALLY asleep.'], ['somni', '...shh... you\'ll wake me...']], { echo: 'rattled' });
  P('sikle', 'somni',
    [['sikle', 'Don\'t blink.'], ['somni', '*He doesn\'t. His eyes are already shut.*']], null,
    [['sikle', 'He dodges without looking. How?'], ['somni', '*In his sleep:* ...I saw you in a dream once... all red...']], { sikle: 'rattled' });
  P('rucket', 'somni',
    [['rucket', 'Gerald, keep it down. The big guy\'s sleeping.'], ['somni', '*Snore.*']], null,
    [['rucket', 'Okay, Gerald, NOW we can be loud!'], ['somni', '*He rolls over, and whacks Gerald with his pillow.*']], { rucket: 'enraged' });
  P('orbit', 'somni',
    [['orbit', 'You\'re floating! Just a little, in your sleep.'], ['somni', '...flying dream... my favourite...']], null,
    [['orbit', 'Where do you go, when you sleep?'], ['somni', '...the stars... I\'ll show you where they went...']], { orbit: 'focused' });
  P('dimmi', 'somni',
    [['dimmi', 'Odds he wakes up before the bell? A hundred to one.'], ['somni', '*Snore.*'], ['dimmi', '...I\'ll take it.']], null,
    [['dimmi', 'Come on, wake up, I\'ve got money on this!'], ['somni', '...the house... always... sleeps...']], { dimmi: 'rattled' });
  P('juko', 'somni',
    [['juko', '...'], ['somni', '*Snore.*']], null,
    [['juko', 'SOVEREIGN wants to know if he can tuck you in.'], ['somni', '...yes please...']], { juko: 'focused' });
  P('marrow', 'somni',
    [['marrow', 'Asleep in the middle of a tournament. I\'m almost jealous.'], ['somni', '*In his sleep:* ...shh... you\'re very tall in here...']], null,
    [['marrow', 'Wake up, young man. You\'ll miss it.'], ['somni', '...five more minutes.']], { somni: 'focused' });
  P('shin', 'somni',
    [['shin', '*He bows.*'], ['somni', '*He bows too, and just keeps leaning, and snores.*']], null,
    [['shin', 'He moves without thought. Truly without thought.'], ['somni', '...thinking is for when you\'re awake...']], { shin: 'focused' });
  P('somni', 'valkyan',
    [['valkyan', 'Wake up and fight me.'], ['somni', '...mm... in a minute...']], null,
    [['valkyan', 'You sleep through a war cry?'], ['somni', '*In his sleep:* ...you were flying... it looked lovely...']], { valkyan: 'focused' });
  P('keni', 'somni',
    [['keni', 'Shh! Everybody shh! He\'s sleeping!'], ['somni', '*Snore.*']], null,
    [['keni', 'Hey! You can\'t sleep through my SANDSTORM!'], ['somni', '...mmh... the sandman\'s here...']], { keni: 'enraged' });
  P('somni', 'spindle',
    [['spindle', 'A sleepwalker. Oh, I know that one, dear. All that moving, and nobody home.'], ['somni', '...somebody\'s home... just in another room...']], { spindle: 'rattled' },
    [['spindle', 'Let me guide your hands. You won\'t even notice.'], ['somni', '*In his sleep, he swats the string away like a fly.*']], { spindle: 'enraged' });
  P('maren', 'somni',
    [['maren', 'Is he asleep? I can\'t hit somebody who\'s ASLEEP!'], ['somni', '*Snore.*'], ['maren', '...Okay, I can. WAKE UP!']], null,
    [['maren', 'Cold water! Right in the face! That always works!'], ['somni', '*He shivers, pulls up a blanket that isn\'t there, and keeps snoring.*']], { maren: 'enraged' });
  P('null', 'somni',
    [['null', 'Y-you\'re asleep? Can I be in your dream? I don\'t get dreams.'], ['somni', '...you\'re already in it...']], { null: 'focused' },
    [['null', 'Is it a nice dream? Do I get to stay?'], ['somni', '...as long as you like...']], { null: 'focused' });
  // ---- Solis ----
  P('flaris', 'solis',
    [['flaris', 'Ha! Another fire guy?! Let\'s see who burns brighter!'], ['solis', 'My friend, a fire is just a very small sun. I say that with love.']], { flaris: 'enraged' },
    [['flaris', 'Okay, I\'m sweating. Why am I sweating? I don\'t SWEAT!'], ['solis', 'That\'s the sun, friend! It\'s on my side today!']], { flaris: 'rattled' });
  P('cryonyx', 'solis',
    [['solis', 'GOOD MORNING!'], ['cryonyx', '...'], ['solis', 'A man of few words! Wonderful! I\'ll talk for both of us!']], null,
    [['solis', 'Your sword\'s dripping, friend. Is it... melting?'], ['cryonyx', '*He looks down at the blade, and for the first time all tournament, frowns.*']], { cryonyx: 'rattled' });
  P('solis', 'volt',
    [['volt', 'Hey! Sun guy! What time is it? I\'m late, aren\'t I. I\'m always late.'], ['solis', 'It\'s exactly noon, my friend. It\'s always noon when I\'m around.']], null,
    [['volt', 'Light\'s faster than lightning?! Since WHEN?!'], ['solis', 'Since always! Keep up!']], { volt: 'enraged' });
  P('grudu', 'solis',
    [['grudu', 'The mountain knows you. You wake it every morning.'], ['solis', 'Ha! Tell it I\'m sorry about the noise!']], null,
    [['grudu', 'The stone grows warm. It likes you.'], ['solis', 'Everybody does, eventually!']], { grudu: 'focused' });
  P('echo', 'solis',
    [['solis', 'GOOD MORNING!'], ['echo', 'Why. Why are you SHOUTING.']], { echo: 'enraged' },
    [['echo', 'Your heartbeat is like a drum. A BIG drum.'], ['solis', 'A gong, actually! I ring one every morning!']], { echo: 'rattled' });
  P('sikle', 'solis',
    [['sikle', 'Don\'t blink.'], ['solis', 'Ha! You first.']], null,
    [['sikle', 'There\'s nowhere dark left to stand.'], ['solis', 'That\'s the idea, friend! No shadows at noon!']], { sikle: 'rattled' });
  P('rucket', 'solis',
    [['rucket', 'Gerald, sunglasses. GERALD. Sunglasses.'], ['solis', 'Hello, Gerald! Lovely to meet you!']], null,
    [['rucket', 'Gerald says you\'re overheating his barrels!'], ['solis', 'Tell Gerald to stand in the shade! ...Oh. There isn\'t any.']], { rucket: 'enraged' });
  P('orbit', 'solis',
    [['orbit', 'You\'re a star! Well. You work for one.'], ['solis', 'We\'re very close! I wake it up every morning!']], null,
    [['orbit', 'Do you know where the stars go in the daytime?'], ['solis', 'They\'re still there! The sun\'s just louder. Like me!']], { orbit: 'focused' });
  P('dimmi', 'solis',
    [['dimmi', 'Odds the sun comes up tomorrow?'], ['solis', 'A hundred percent! I\'ll be there to make sure!']], null,
    [['dimmi', 'Can\'t read the cards. Too much glare.'], ['solis', 'Ha! Then stop reading cards and FIGHT!']], { dimmi: 'rattled' });
  P('juko', 'solis',
    [['solis', 'What a glow on your friend! Is he related to the sun?'], ['juko', '...']], null,
    [['juko', 'SOVEREIGN says your light is too bright.'], ['solis', 'Tell him I\'ll take that as a compliment!']], { juko: 'focused' });
  P('marrow', 'solis',
    [['solis', 'GOOD MORNING, sir! You look like you could use a bit of sun!'], ['marrow', 'Oh, I\'m sure I could. I spend far too much time indoors.']], null,
    [['marrow', 'Up every morning to ring a bell? That\'s dedication.'], ['solis', 'Nine hundred and ninety-nine steps of it! Great for the calves!']], null);
  P('shin', 'solis',
    [['shin', '*He bows.*'], ['solis', '*He bows back, much too low, and nearly falls over.*']], null,
    [['shin', 'You fight with your whole heart. And no plan at all.'], ['solis', 'The sun doesn\'t plan! It just comes up!']], { shin: 'focused' });
  P('solis', 'valkyan',
    [['solis', 'GOOD MORNING! You must see the sunrise first, all the way up there!'], ['valkyan', 'Every day.'], ['solis', 'LUCKY!']], null,
    [['valkyan', 'You talk a great deal.'], ['solis', 'And you hardly talk at all! We balance out!']], { valkyan: 'focused' });
  P('keni', 'solis',
    [['keni', 'Ugh. More sun. I grew up with WAY too much sun.'], ['solis', 'Oh. Oh, I\'m sorry. That might have been me.']], { keni: 'enraged' },
    [['keni', 'Sandstorm! Let\'s see you shine through THAT!'], ['solis', 'Oh, I always get through in the end!']], { keni: 'rattled' });
  P('solis', 'spindle',
    [['spindle', 'A spotlight! Oh, how lovely, dear. I always wanted one of my own.'], ['solis', 'It\'s not a spotlight, it\'s the sun! But you can borrow it!']], null,
    [['spindle', 'Hold still, dear. I\'m sewing a string to your sunbeam.'], ['solis', 'Ha! You can\'t sew light! ...Can you?!']], { solis: 'rattled' });
  P('maren', 'solis',
    [['maren', 'A lighthouse with legs! Okay. I like you.'], ['solis', 'A lighthouse keeper! We\'re in the same business, friend!']], null,
    [['maren', 'Tide\'s coming in! Even the sun can\'t stop it!'], ['solis', 'That\'s the moon\'s job! Take it up with her!']], { maren: 'enraged' });
  P('null', 'solis',
    [['null', 'Y-you\'re very bright. I keep... flickering...'], ['solis', 'Then stand in my light, friend! Nobody will miss you there!']], { null: 'focused' },
    [['null', 'Does the sun remember everybody it shines on?'], ['solis', 'Every single one! Every morning!']], { null: 'focused' });
  P('solis', 'zephra',
    [['zephra', 'Perfect flying weather! Did you do that?'], ['solis', 'I like to think so!']], null,
    [['zephra', 'Hey! Get out of the sun! I can\'t see the updrafts!'], ['solis', 'I AM the sun! Where would I go?!']], { zephra: 'enraged' });
  P('solis', 'sumi',
    [['sumi', '*He squints at you.* Too bright to paint. Could you hold still?'], ['solis', 'Paint me with the sun behind me! That\'s my good side!']], null,
    [['sumi', 'The ink keeps drying on the brush. That\'s your fault.'], ['solis', 'Sorry! Sorry! I can\'t turn it down!']], { sumi: 'rattled' });
  P('solis', 'somni',
    [['solis', 'GOOD MORNING!'], ['somni', '*Snore.*'], ['solis', 'GOOD! MORNING!']], { solis: 'enraged' },
    [['somni', '*He pulls a pillow over his face.* ...too bright... close the curtains...'], ['solis', 'There ARE no curtains, friend! It\'s DAWN!']], { somni: 'rattled' });
  P('kari', 'solis',
    [['solis', 'Good morning! Lovely day for a harvest!'], ['kari', 'Mm. Every day\'s a day for a harvest.']], null,
    [['kari', 'Keep it shining. The wheat likes you.'], ['solis', 'I know! It always turns round to look at me!']], { kari: 'focused' });
  // ---- Kari ----
  P('flaris', 'kari',
    [['flaris', 'Nice hat! Let\'s give \'em a show!'], ['kari', 'I\'m not here for a show.']], { flaris: 'enraged' },
    [['flaris', 'Will you SAY something?!'], ['kari', '*She yanks the chain.* There.']], { flaris: 'enraged' });
  P('cryonyx', 'kari',
    [['cryonyx', '...'], ['kari', '...'], ['cryonyx', '*He nods, once.*']], { cryonyx: 'focused', kari: 'focused' },
    [['kari', 'Frost on the chain. You\'d have killed my whole crop.'], ['cryonyx', '*He lowers his blade a fraction. An apology.*']], { cryonyx: 'rattled' });
  P('kari', 'volt',
    [['volt', 'Hiya! You\'re slow, right? You look slow. No offence!'], ['kari', 'None taken. The chain\'s fast.']], null,
    [['volt', 'Hey! HEY! Let go of my ANKLE!'], ['kari', 'No.']], { volt: 'enraged' });
  P('grudu', 'kari',
    [['grudu', 'I know your terraces. The mountain holds them up.'], ['kari', 'My family cut them. Six generations.']], null,
    [['grudu', 'When this is done, the mountain would like its rain back.'], ['kari', 'Tell it the wheat says thank you.']], { grudu: 'focused' });
  P('echo', 'kari',
    [['echo', 'Finally. Someone who doesn\'t talk.'], ['kari', 'Mm.'], ['echo', 'Perfect.']], { echo: 'focused' },
    [['echo', 'Your chain RATTLES. Every link. All of them.'], ['kari', '*She shakes it, slowly, right by your ear.*']], { echo: 'enraged' });
  P('kari', 'sikle',
    [['sikle', 'Don\'t blink.'], ['kari', 'You\'re called Sikle, and you don\'t even carry one.']], { sikle: 'enraged' },
    [['sikle', 'A farm tool. Against my blade.'], ['kari', 'It cuts wheat. It\'ll cut you.']], { sikle: 'rattled' });
  P('kari', 'rucket',
    [['rucket', 'Gerald, she\'s got a chain. Should we be worried?'], ['kari', 'Yes.']], null,
    [['rucket', 'HEY! That\'s Gerald\'s barrel you\'ve got hooked!'], ['kari', 'Then tell Gerald to come here.']], { rucket: 'enraged' });
  P('kari', 'orbit',
    [['orbit', 'You keep looking at the sky. Are you looking for the stars too?'], ['kari', 'Rain.']], null,
    [['orbit', 'How are you pulling me DOWN? Nothing pulls me down!'], ['kari', 'The chain doesn\'t care what you agree with.']], { orbit: 'rattled' });
  P('dimmi', 'kari',
    [['dimmi', 'Place your bets.'], ['kari', 'I don\'t gamble. I\'ve seen what the landlord does to people who gamble.']], null,
    [['dimmi', 'Double or nothing?'], ['kari', 'Nothing. Hold still.']], { dimmi: 'rattled' });
  P('juko', 'kari',
    [['juko', '...'], ['kari', '...']], null,
    [['kari', 'Your big friend. Can he carry sheaves?'], ['juko', 'SOVEREIGN says... maybe. Later.']], { juko: 'focused' });
  P('kari', 'marrow',
    [['marrow', 'A farmer! You must be up before dawn.'], ['kari', 'Before that.']], null,
    [['kari', 'You keep looking at my sickle.'], ['marrow', 'It\'s a lovely tool. Well kept. I respect anyone who looks after their tools.']], { kari: 'focused' });
  P('kari', 'shin',
    [['shin', '*He bows.*'], ['kari', '*She tips her hat. That\'s all she\'s got.*']], null,
    [['shin', 'You don\'t waste a movement either.'], ['kari', 'Waste a swing at harvest and you\'re cutting till midnight.']], { shin: 'focused', kari: 'focused' });
  P('kari', 'valkyan',
    [['valkyan', 'You keep looking up.'], ['kari', 'Crows. Habit. I chase them off the field.']], { valkyan: 'enraged' },
    [['valkyan', 'You cannot reach me up here.'], ['kari', '*She swings the chain twice round her head.* Can\'t I.']], { valkyan: 'rattled' });
  P('kari', 'keni',
    [['keni', 'A farmer! Hey, where I\'m from, the desert ate all the farms.'], ['kari', '...I\'m sorry. Mine just has a landlord.']], null,
    [['keni', 'Sand in your wheat! Sand in your hat! Sand EVERYWHERE!'], ['kari', 'You\'re sweeping that up after.']], { keni: 'enraged' });
  P('kari', 'spindle',
    [['spindle', 'Ooh, a chain. Strings for people who don\'t mind getting hurt, dear.'], ['kari', 'Your strings are thread. This is iron.']], null,
    [['spindle', 'Let me take the chain, dear. You\'ll dance so much better.'], ['kari', '*She hooks his string, and pulls. Hard.*']], { spindle: 'enraged' });
  P('kari', 'maren',
    [['maren', 'Tide\'s coming in!'], ['kari', 'Good. The terraces need the water.']], null,
    [['maren', 'You\'re soaked! How are you still so CALM?!'], ['kari', 'Wet seasons are the good ones.']], { maren: 'enraged' });
  P('kari', 'null',
    [['null', 'Y-you\'re not going to forget me, are you?'], ['kari', 'I\'ve got you on a chain. You\'re not going anywhere.']], { null: 'focused' },
    [['null', 'The chain\'s holding me together. Th-thank you?'], ['kari', 'Don\'t thank me yet.']], { null: 'rattled' });
  P('kari', 'zephra',
    [['zephra', 'Bet you can\'t catch me!'], ['kari', '*She swings the chain, very slowly, in a circle.*']], null,
    [['zephra', 'HEY! I\'m a person, not a KITE!'], ['kari', 'You\'re on a string. You\'re a kite.']], { zephra: 'enraged' });
  P('kari', 'sumi',
    [['sumi', 'I painted the terraces once. From a long way off. They were very beautiful.'], ['kari', 'Up close they\'re mud and backache.']], null,
    [['sumi', 'Hold that swing a moment? I want to get the arc right.'], ['kari', 'No.']], { sumi: 'rattled' });
  P('kari', 'somni',
    [['kari', 'He\'s asleep.'], ['somni', '*Snore.*'], ['kari', 'Fine. Less talking.']], { kari: 'focused' },
    [['somni', '...mmh... harvest dream... all golden...'], ['kari', 'Wake up and help, then.']], { somni: 'rattled' });
  // ---- Reva ----
  P('reva', 'flaris',
    [['flaris', 'Whoa, a chainsaw! That\'s so cool!'], ['reva', 'Right?! RIGHT! Wanna see it go? Watch it go!']], null,
    [['flaris', 'Okay, you\'re LOUDER than me. How are you louder than me?!'], ['reva', 'Two-stroke engine, baby! VRRRM!']], { flaris: 'enraged' });
  P('reva', 'cryonyx',
    [['reva', 'Hi! Hi. You\'re quiet. Are you always this quiet? I\'m not. I\'m Reva!'], ['cryonyx', '...']], null,
    [['reva', 'Ice on the chain! You put ICE on my CHAIN?!'], ['cryonyx', '...Cool down.']], { reva: 'enraged' });
  P('reva', 'volt',
    [['volt', 'Hi! Bye! Let\'s...'], ['reva', 'GO! Yes! Finally, somebody who gets it!']], { volt: 'enraged', reva: 'enraged' },
    [['volt', 'I\'ve got eleven deliveries after this!'], ['reva', 'I\'ve got a whole TOWN to fix after this! Move it!']], null);
  P('reva', 'grudu',
    [['grudu', 'You smell of pine and smoke. The forests will not thank you.'], ['reva', 'I PLANT them too! Two for every one! Mostly! It\'s a whole system!']], { reva: 'rattled' },
    [['grudu', 'Slow down, little one. The mountain was not built in a day.'], ['reva', 'Mountains don\'t have DEADLINES!']], { reva: 'enraged' });
  P('reva', 'echo',
    [['echo', '...Could you turn that off? Please?'], ['reva', 'Turn it OFF? It takes nine pulls to start!']], { echo: 'enraged' },
    [['echo', 'Your heart is racing. It\'s ALWAYS racing.'], ['reva', 'Yep! Keeps up with the saw!']], null);
  P('reva', 'sikle',
    [['sikle', 'A saw. Crude.'], ['reva', 'Crude gets the JOB DONE!']], { reva: 'enraged' },
    [['sikle', 'You leave a mess wherever you cut.'], ['reva', 'That\'s called SAWDUST, and it\'s great for gardens!']], { sikle: 'focused' });
  P('reva', 'rucket',
    [['rucket', 'Gerald, look! She\'s got an engine too!'], ['reva', 'Who\'s Gerald? Is Gerald the rocket? Hi, Gerald!']], { rucket: 'enraged' },
    [['rucket', 'Gerald wants to race your saw!'], ['reva', 'Gerald would LOSE!']], { rucket: 'enraged', reva: 'enraged' });
  P('reva', 'orbit',
    [['orbit', 'Hello! Your arm is very loud.'], ['reva', 'Thanks! I mean... was that a compliment? I\'m taking it!']], null,
    [['orbit', 'Up you go. Gravity is optional.'], ['reva', 'Put me DOWN! I can\'t cut anything up here!']], { reva: 'rattled' });
  P('reva', 'dimmi',
    [['dimmi', 'Ten chips says that thing stalls before the second round.'], ['reva', 'You\'re ON! ...Wait. Don\'t say stall. Never say stall.']], { reva: 'rattled' },
    [['dimmi', 'Hear that cough? Your engine\'s got a tell.'], ['reva', 'It does NOT have a... *cough* ...okay, it has a tell.']], { dimmi: 'focused' });
  P('reva', 'juko',
    [['reva', 'Hi! Sovereign, right? Cool cape! Cool... hovery... thing!'], ['juko', '*SOVEREIGN waits, arms folded.*']], null,
    [['reva', 'Did you just STOP TIME? I lost five seconds! I can\'t spare five seconds!'], ['juko', '...Then don\'t waste the next five.']], { reva: 'enraged' });
  P('reva', 'marrow',
    [['marrow', 'Good evening. You\'re hunching, dear. That arm must weigh a ton.'], ['reva', 'Twenty-two pounds! With fuel! Thanks for noticing!']], null,
    [['marrow', 'Please, stand still for one moment. I\'d like a look at that shoulder.'], ['reva', 'Still?! I don\'t DO still!']], { reva: 'enraged' });
  P('reva', 'shin',
    [['shin', '*He bows.*'], ['reva', '*She bows back. Fast. Then again, just to be safe.*']], null,
    [['shin', 'Breathe. Every swing you rush, you miss.'], ['reva', 'I don\'t miss! I just hit something else!']], { shin: 'focused' });
  P('reva', 'valkyan',
    [['valkyan', 'A soldier\'s weapon. You keep it well.'], ['reva', 'It\'s a forestry tool! But thanks! Mostly forestry!']], null,
    [['valkyan', 'Discipline. You have none.'], ['reva', 'I have LOADS! I just use it really fast!']], { reva: 'enraged' });
  P('reva', 'keni',
    [['keni', 'Let\'s kick some sand!'], ['reva', 'Sand?! In my CHAIN?! Don\'t you dare!']], { reva: 'rattled' },
    [['keni', 'Ha! Hear that grinding? Your saw\'s full of sand!'], ['reva', 'I KNOW IT\'S FULL OF SAND!']], { reva: 'enraged', keni: 'enraged' });
  P('reva', 'spindle',
    [['spindle', 'Oh, careful with that, dear. Strings are ever so easy to cut.'], ['reva', 'Yep! That\'s kind of my whole thing!']], { spindle: 'rattled' },
    [['spindle', 'Hold still, dear. I only need one little string on you.'], ['reva', '*VRRRM.* What string?']], { spindle: 'enraged' });
  P('reva', 'maren',
    [['maren', 'Tide\'s coming in!'], ['reva', 'No no no, no water, I JUST changed the oil!']], { reva: 'rattled' },
    [['maren', 'You\'re fast! Race you to the wall!'], ['reva', 'You\'re ON!']], { maren: 'enraged', reva: 'enraged' });
  P('reva', 'null',
    [['null', 'Th-that noise is so loud. Are you going to c-cut me?'], ['reva', 'Only if you stop flickering! Hold STILL!']], null,
    [['null', 'Y-you missed! You cut the air where I WAS!'], ['reva', 'Where you WERE?! Where ARE you?!']], { reva: 'rattled' });
  P('reva', 'zephra',
    [['zephra', 'Nice breeze in here!'], ['reva', 'Great for drying lumber!']], null,
    [['zephra', 'Your sawdust is going everywhere! It\'s in my HAIR!'], ['reva', 'Shouldn\'t have blown it, then!']], { zephra: 'enraged' });
  P('reva', 'sumi',
    [['sumi', 'Could you hold still? I\'d like to paint you.'], ['reva', 'Paint FAST!']], null,
    [['sumi', 'Every picture I make of you is a blur.'], ['reva', 'That\'s the accurate one!']], { sumi: 'rattled' });
  P('reva', 'somni',
    [['reva', 'Is he... is he asleep? In a FIGHT? How do you SLEEP?!'], ['somni', '*Snore.*']], { reva: 'enraged' },
    [['somni', '...mmh... nice... lumberjack lullaby...'], ['reva', 'It is NOT a lullaby, it\'s an ENGINE!']], { reva: 'enraged' });
  P('reva', 'solis',
    [['solis', 'GOOD MORNING!'], ['reva', 'GOOD MORNING! Finally! Somebody who\'s AWAKE!']], { solis: 'enraged', reva: 'enraged' },
    [['solis', 'Let\'s see who burns out first!'], ['reva', 'Not me! I run on two-stroke and spite!']], null);
  P('reva', 'kari',
    [['kari', 'Mm. You cut trees. I cut wheat.'], ['reva', 'We should team up! Lunch? After? Harvest lunch?!']], { kari: 'focused' },
    [['kari', 'Slow down. You\'ll lose a finger.'], ['reva', 'I swapped the whole arm out! Upgrade!']], { kari: 'rattled' });
  P('reva', 'hush',
    [['hush', '*He mimes pulling a starter cord. Then again. Then again, harder.*'], ['reva', 'HEY! It does NOT take that many! ...Okay, sometimes it does.']], { reva: 'enraged' },
    [['hush', '*He covers his ears, and winces.*'], ['reva', 'You can\'t even hear it, you\'re MIMING!']], { hush: 'rattled' });
  // ---- Hush ----
  P('hush', 'flaris',
    [['flaris', 'Hey, why\'s he not talking? Is it a trick? Is it a TRICK?'], ['hush', '*He holds a finger to his lips. Shh.*']], { flaris: 'enraged' },
    [['flaris', 'I\'m on FIRE and you\'re... miming a fire extinguisher. Okay. Fair.'], ['hush', '*He squeezes it. Nothing comes out. He shakes it, and tries again.*']], { flaris: 'focused' });
  P('hush', 'cryonyx',
    [['hush', '*He mimes shivering, and rubs his arms.*'], ['cryonyx', '...']], null,
    [['hush', '*He knocks on the ice. Anybody home?*'], ['cryonyx', '*For a moment, the corner of his mouth moves.*']], { cryonyx: 'focused' });
  P('hush', 'volt',
    [['volt', 'Hi! Bye! Let\'s go!'], ['hush', '*He signs for an invisible parcel.*']], { volt: 'focused' },
    [['volt', 'Package for you! It\'s a punch!'], ['hush', '*He opens an invisible box. It\'s empty. He looks heartbroken.*']], { hush: 'rattled' });
  P('hush', 'grudu',
    [['grudu', 'You speak as the mountain does. Without words.'], ['hush', '*He bows, very low.*']], null,
    [['grudu', 'What is it you carry? I cannot see it, but I feel its weight.'], ['hush', '*He mimes a stone. A very heavy one. He hands it over.*']], { grudu: 'focused', hush: 'focused' });
  P('hush', 'echo',
    [['echo', 'You\'re so quiet. Thank you. Really.'], ['hush', '*He bows.*']], { echo: 'focused' },
    [['echo', 'Wait. I can hear your wall. It\'s HUMMING.'], ['hush', '*He knocks on it. Knock knock.*']], { echo: 'rattled' });
  P('hush', 'sikle',
    [['sikle', 'A clown.'], ['hush', '*He mimes being stabbed through the heart, and staggers about.*']], null,
    [['sikle', 'Your tricks won\'t stop a blade.'], ['hush', '*He mimes a wall. The blade stops.*']], { sikle: 'enraged' });
  P('hush', 'rucket',
    [['rucket', 'Gerald, he\'s doing a bit! Do a bit back!'], ['hush', '*He mimes lighting a fuse, and puts his fingers in his ears.*']], { rucket: 'enraged' },
    [['rucket', 'Gerald wants to know what\'s in the box!'], ['hush', '*He lifts the lid, peeks inside, and slams it shut, terrified.*']], { rucket: 'rattled' });
  P('hush', 'orbit',
    [['orbit', 'Hello! I can\'t see your box, but I can feel what it weighs. How odd.'], ['hush', '*He shrugs, delighted.*']], null,
    [['orbit', 'Up you float!'], ['hush', '*He swims through the air, breaststroke.*']], { orbit: 'focused' });
  P('hush', 'dimmi',
    [['dimmi', 'Poker face, huh? Mine\'s better.'], ['hush', '*He holds up an invisible card. He winks.*']], null,
    [['dimmi', 'There\'s nothing in your hat, is there.'], ['hush', '*He pulls out an invisible rabbit, and hands it over.*']], { dimmi: 'rattled' });
  P('hush', 'juko',
    [['juko', '*SOVEREIGN waits, arms folded.*'], ['hush', '*He folds his arms too. They stare at each other.*']], null,
    [['juko', 'Five seconds. Use them well.'], ['hush', '*He mimes a clock, and breaks it over his knee.*']], { juko: 'focused' });
  P('hush', 'marrow',
    [['marrow', 'Good evening. What lovely posture. Finally, somebody who stands up straight.'], ['hush', '*He straightens up even more, and bows.*']], null,
    [['marrow', 'Let me look at that back of yours. It\'ll only take a moment.'], ['hush', '*He holds up an invisible sign. CLOSED.*']], { marrow: 'focused' });
  P('hush', 'shin',
    [['shin', '*He bows.*'], ['hush', '*He bows deeper.*']], { shin: 'focused' },
    [['shin', '*He bows again.*'], ['hush', '*He bows deeper still. His beret touches the floor.*']], { shin: 'focused', hush: 'focused' });
  P('hush', 'valkyan',
    [['valkyan', 'No words? Good. A soldier who keeps his mouth shut.'], ['hush', '*He salutes. Sharply. With the wrong hand.*']], { valkyan: 'enraged' },
    [['valkyan', 'Come up here and fight me.'], ['hush', '*He climbs an invisible ladder, and waves from the top.*']], { valkyan: 'rattled' });
  P('hush', 'keni',
    [['keni', 'Let\'s kick some sand!'], ['hush', '*He mimes sand in his shoe. He empties it. Then the other one.*']], null,
    [['keni', 'Why are you holding an umbrella? It\'s a SANDstorm!'], ['hush', '*He holds it a bit higher.*']], { keni: 'enraged' });
  P('hush', 'spindle',
    [['spindle', 'Oh, a performer! I\'ve always wanted a mime, dear. You\'re halfway to a puppet already.'], ['hush', '*He goes limp, as if hung on strings.*']], null,
    [['spindle', 'Strings on everyone else, dear, but you? I can\'t find a thing to tie them to.'], ['hush', '*He snips an invisible string above his own head.*']], { spindle: 'enraged' });
  P('hush', 'maren',
    [['maren', 'Tide\'s coming in!'], ['hush', '*He rolls up his trouser legs.*']], { maren: 'enraged' },
    [['maren', 'You can\'t wall off the SEA!'], ['hush', '*He mimes a wall. Then a bucket. Then he starts bailing.*']], { maren: 'enraged' });
  P('hush', 'null',
    [['null', 'Y-you don\'t talk either? Are you glitching too?'], ['hush', '*He shakes his head, and gives a little thumbs-up.*']], { null: 'focused' },
    [['null', 'I c-can see your box! It\'s made of the same stuff as me. N-nothing!'], ['hush', '*He holds the box out to Null. A present.*']], { null: 'focused' });
  P('hush', 'zephra',
    [['zephra', 'Nice breeze in here!'], ['hush', '*He leans into a wind that isn\'t blowing. Hard.*']], null,
    [['zephra', 'Hey! THAT wind\'s mine!'], ['hush', '*He walks into her gust, getting nowhere, very slowly.*']], { zephra: 'enraged' });
  P('hush', 'sumi',
    [['sumi', '*He bows, and tucks a brush behind his ear.*'], ['hush', '*He sets up an invisible canvas, and offers Sumi an invisible brush.*']], { sumi: 'focused' },
    [['sumi', 'I tried to paint your box. There\'s nothing there to paint.'], ['hush', '*He paints it for him. Badly.*']], { sumi: 'rattled' });
  P('hush', 'somni',
    [['somni', '*Snore.*'], ['hush', '*He tiptoes over, and slides an invisible pillow under Somni\'s head.*']], { hush: 'focused' },
    [['somni', '...mmh... quiet one... I like you...'], ['hush', '*He holds a finger to his lips.*']], { somni: 'focused' });
  P('hush', 'solis',
    [['solis', 'GOOD MORNING!'], ['hush', '*He covers his ears. Then his eyes. Then both, which is tricky.*']], { hush: 'rattled' },
    [['solis', 'Come on! Say something! Anything! One little GONG!'], ['hush', '*He strikes an invisible gong. Silence.*']], { solis: 'enraged' });
  P('hush', 'kari',
    [['kari', '*She tips her hat.*'], ['hush', '*He tips his beret back.*']], null,
    [['kari', 'You\'re not even holding anything.'], ['hush', '*He mimes a sickle on a chain, swings it, and wraps himself up in it three times.*']], { kari: 'focused' });
  // ---- Robyn ----
  P('robyn', 'ringo',
    [['ringo', 'Robyn! Haven\'t seen you since the Highreach fair!'], ['robyn', 'Ringo, darling! You still owe me a candyfloss.'], ['ringo', 'You\'ll get it. My cousin owes ME money.']], null,
    [['robyn', 'Stop catching my arrows on your rings! That\'s MY trick!'], ['ringo', 'Everything I throw comes back to me. Turns out everything you throw does too.']], { robyn: 'enraged' });
  P('cryonyx', 'robyn',
    [['robyn', 'Ooh, the strong silent type! Can I balance an apple on your head?'], ['cryonyx', '*He looks at her. He does not look at the apple.*']], null,
    [['robyn', 'You blocked a firecracker arrow with a SWORD! Do it again, I wasn\'t ready to clap!'], ['cryonyx', '...No.']], { robyn: 'enraged' });
  P('dimmi', 'robyn',
    [['dimmi', 'Trick shots, huh? So you rig the game too.'], ['robyn', 'I don\'t rig anything, darling. I\'m just very, very good.']], null,
    [['dimmi', 'Twenty chips says the next arrow misses.'], ['robyn', 'Done! ...Wait. Which way are you betting?']], { robyn: 'rattled' });
  P('echo', 'robyn',
    [['echo', 'You\'re not firing firecrackers in here. Tell me you\'re not.'], ['robyn', 'I would NEVER.'], ['robyn', '*She is already nocking one.*']], { echo: 'enraged' },
    [['echo', 'I hear your bowstring before you even draw. Every single time.'], ['robyn', 'Then you\'ve got the best seat in the house!']], { echo: 'focused' });
  P('flaris', 'robyn',
    [['flaris', 'Hey! You do shows too?! Want to try a fire arrow?!'], ['robyn', 'Darling, my arrows explode all on their own. Watch.']], { flaris: 'enraged' },
    [['flaris', 'Okay, the firecracker one was really good.'], ['robyn', 'Wasn\'t it? *Curtsy.*']], null);
  P('grudu', 'robyn',
    [['robyn', 'You\'re very large. Are you the target? You\'d make a lovely target.'], ['grudu', 'Many have aimed at the mountain.']], null,
    [['robyn', 'Why do my arrows keep bouncing OFF you?!'], ['grudu', 'Stone does not applaud.']], { robyn: 'enraged' });
  P('hush', 'robyn',
    [['hush', '*He mimes an apple, and balances it very carefully on his head.*'], ['robyn', 'A volunteer! Ladies and gentlemen, a VOLUNTEER!']], null,
    [['robyn', 'I hit it. I KNOW I hit it. Where did the apple go?'], ['hush', '*He mimes eating it, very slowly, and then bows.*']], { robyn: 'rattled' });
  P('juko', 'robyn',
    [['robyn', 'Ooh, a big glowing assistant! Does he do the drumroll?'], ['juko', '...'], ['juko', '*SOVEREIGN, very slowly, starts a drumroll on its own chest.*']], null,
    [['robyn', 'Your friend keeps catching my arrows. He\'s ruining the act!'], ['juko', '...He\'s good at it.']], { robyn: 'enraged' });
  P('kari', 'robyn',
    [['robyn', 'A sickle on a chain! What a lovely prop. Can I borrow it for the show?'], ['kari', 'It\'s not a prop.']], null,
    [['kari', 'Do you have to bow after every shot?'], ['robyn', 'Yes. It\'s in my contract.']], { kari: 'focused' });
  P('keni', 'robyn',
    [['keni', 'Arrows? Out in the desert, you\'d never find them again.'], ['robyn', 'I always find them. I count them every night. Fifty.']], null,
    [['keni', 'Bet you can\'t hit me through the sand!'], ['robyn', 'Bet I can hit you through the sand, round a corner and into a bucket.']], { keni: 'rattled' });
  P('maren', 'robyn',
    [['robyn', 'Oh, I remember the Salt Coast! I did a summer there. Somebody threw a crab at me.'], ['maren', '...That might have been Flaris.']], null,
    [['maren', 'Okay, the net arrow is just cheating.'], ['robyn', 'You fight with the entire SEA, darling.']], { maren: 'enraged' });
  P('marrow', 'robyn',
    [['marrow', 'Do mind your shoulder. Archers always ruin their shoulders.'], ['robyn', 'My shoulders are PERFECT, thank you.']], { robyn: 'enraged' },
    [['marrow', 'Nine arrows in me now. Nine times I\'ve grown back. Shall we keep going?'], ['robyn', '...That is NOT how the act is meant to go.']], { robyn: 'rattled' });
  P('null', 'robyn',
    [['null', 'Y-you\'re aiming at me? Nobody aims at me. They aim through me.'], ['robyn', 'Then stand very still, darling, and be part of the show!']], { null: 'focused' },
    [['robyn', 'You were there! You were RIGHT there! Where did you go?!'], ['null', 'S-sorry. I lagged.']], { robyn: 'enraged' });
  P('orbit', 'robyn',
    [['orbit', 'Your arrows go up, and then they come back down. Every time.'], ['robyn', 'That\'s the trick, darling. That\'s the whole trick.']], null,
    [['robyn', 'Stop floating out of my sightline!'], ['orbit', 'I\'m not doing it on purpose. Gravity just isn\'t that into me.']], { robyn: 'enraged' });
  P('reva', 'robyn',
    [['reva', 'Bow and arrow?! That\'s SO slow! Have you got a faster one?!'], ['robyn', 'I\'ve got a firecracker one.'], ['reva', 'Oh, that\'s GREAT!']], null,
    [['robyn', 'Hold still for one moment! I need you for the finale!'], ['reva', 'Can\'t! Double-parked!']], { robyn: 'enraged' });
  P('robyn', 'rucket',
    [['rucket', 'Whoa! Bow lady! Does your bow have a name?'], ['robyn', 'Of course! She\'s called Sweetheart.'], ['rucket', 'Gerald! We found one of us!']], { rucket: 'enraged', robyn: 'enraged' },
    [['rucket', 'Okay. Plunger arrow? That\'s genius. That\'s pure genius.'], ['robyn', 'Thank you! I got a ringmaster with it once!']], null);
  P('robyn', 'shin',
    [['robyn', 'Bow to the audience, darling! They love a bow!'], ['shin', '*He bows. Perfectly.*'], ['robyn', '...Okay, that was better than mine.']], { robyn: 'enraged' },
    [['shin', 'Your arrows are all different. Your stance is always the same.'], ['robyn', 'That\'s called showmanship, sweetie.']], { robyn: 'focused' });
  P('robyn', 'sikle',
    [['sikle', 'Loud. Bright. You announce every shot.'], ['robyn', 'Of course I do! What\'s the point if nobody sees it?']], null,
    [['robyn', 'Where did you go?! I can\'t hit what I can\'t see!'], ['sikle', 'That\'s the point.']], { robyn: 'rattled' });
  P('robyn', 'solis',
    [['solis', 'GOOD MORNING!'], ['robyn', 'GOOD MORNING! Oh, I like you. You project!']], null,
    [['robyn', 'Could you dim yourself a teeny bit? I\'m squinting down the arrow.'], ['solis', 'Ha! Not a chance, friend!']], { robyn: 'rattled' });
  P('robyn', 'somni',
    [['robyn', 'Is he... asleep? In the middle of my show?'], ['somni', '*Snore.*'], ['robyn', 'I have NEVER been so insulted.']], { robyn: 'enraged' },
    [['somni', '...mmh... a fair... candyfloss...'], ['robyn', 'Is he dreaming about my show? ...Aww.']], { robyn: 'focused' });
  P('robyn', 'spindle',
    [['spindle', 'A performer. How lovely. I collect performers.'], ['robyn', 'I don\'t do private shows, darling.']], null,
    [['spindle', 'You bow after every shot. On cue. Every single time.'], ['robyn', '...Why are you saying it like that?']], { robyn: 'rattled' });
  P('robyn', 'sumi',
    [['sumi', 'Would you hold the draw a moment? Just there. The light\'s perfect.'], ['robyn', 'Darling, I could hold this pose for a WEEK.']], null,
    [['sumi', 'I painted you once, you know. At the fair in Highreach. Second from the left.'], ['robyn', 'Second?! Who was first?!']], { robyn: 'enraged' });
  P('robyn', 'valkyan',
    [['valkyan', 'An archer. Let\'s see if you can hit something that flies.'], ['robyn', 'Oh, I LOVE a moving target!']], null,
    [['valkyan', 'Firecrackers. Plungers. Is any of this real archery?'], ['robyn', 'All of it! Just... sillier.']], { robyn: 'enraged' });
  P('robyn', 'volt',
    [['volt', 'Bet you can\'t hit me! Nobody can hit me!'], ['robyn', 'Ooh, a challenge! Ladies and gentlemen, place your bets!']], null,
    [['robyn', 'How are you FASTER than my arrows?!'], ['volt', 'Lots of practice running away from things!']], { robyn: 'rattled' });
  P('robyn', 'zephra',
    [['zephra', 'Careful! Arrows go wherever the wind wants!'], ['robyn', 'Then the wind and I are going to have words.']], null,
    [['zephra', 'Ha! Blew that one right off course!'], ['robyn', 'That was a TRICK shot! It was meant to do that!']], { robyn: 'enraged' });
  // ---- Ringo ----
  P('cryonyx', 'ringo',
    [['ringo', 'Strong, silent type? Here, catch.'], ['cryonyx', '*He catches the chakram. He does not throw it back.*'], ['ringo', '...That one was a loan, mate.']], { ringo: 'focused' },
    [['ringo', 'Not one word the whole fight. You\'d starve on the street, mate.'], ['cryonyx', '...Good.']], null);
  P('dimmi', 'ringo',
    [['dimmi', 'Two rings, two hands. Ever thought about three?'], ['ringo', 'Ever thought about a deck you didn\'t stack?']], { dimmi: 'enraged' },
    [['dimmi', 'Double or nothing you drop one before I fold.'], ['ringo', 'Mate, I\'ve never dropped one. You\'re betting against the house.']], { dimmi: 'rattled' });
  P('echo', 'ringo',
    [['echo', 'They hum. Your rings. They\'re humming.'], ['ringo', 'Lovely, isn\'t it? Like a song that always comes home.']], null,
    [['echo', 'Make them STOP singing!'], ['ringo', 'Can\'t, love. They\'re having too much fun.']], { echo: 'enraged' });
  P('flaris', 'ringo',
    [['flaris', 'Ha! I can juggle too! Watch! ...Ow! Ow, hot! HOT!'], ['ringo', 'Lesson one: don\'t juggle fire.']], { flaris: 'enraged' },
    [['ringo', 'You catch with your face a lot, don\'t you?'], ['flaris', 'It WORKS!']], null);
  P('grudu', 'ringo',
    [['ringo', 'Can you juggle boulders? Go on. Just a little one.'], ['grudu', 'The mountain does not juggle.']], null,
    [['grudu', 'Your rings come back to you. Like rivers to the sea.'], ['ringo', 'That\'s beautiful, big man. Mind your head.']], { grudu: 'focused' });
  P('hush', 'ringo',
    [['hush', '*He mimes juggling three invisible balls. Then four. Then five.*'], ['ringo', 'Show-off.']], { ringo: 'focused' },
    [['ringo', 'Hang on. Did you just catch one of mine with an invisible ring?'], ['hush', '*He holds up an empty hand, very proudly.*']], { ringo: 'rattled' });
  P('juko', 'ringo',
    [['ringo', 'Can your big friend catch?'], ['juko', '...Yes.'], ['juko', '*SOVEREIGN plucks a chakram out of the air, and hands it back. Politely.*']], { ringo: 'rattled' },
    [['ringo', 'He gave it back! Nobody ever gives it back!'], ['juko', '...He has manners.']], null);
  P('kari', 'ringo',
    [['ringo', 'A sickle on a chain! It comes back to you too! We\'re practically family!'], ['kari', 'We\'re not.']], null,
    [['kari', 'Yours spin. Mine cut.'], ['ringo', 'Mine do both, love.']], { kari: 'focused' });
  P('keni', 'ringo',
    [['keni', 'Rings, huh? We have rings in the desert. Round the wells.'], ['ringo', 'And I bet they never come back.']], null,
    [['keni', 'Bet your rings can\'t find you in a sandstorm!'], ['ringo', 'They\'ll find me. They always find me.']], { keni: 'enraged' });
  P('maren', 'ringo',
    [['maren', 'Bet those rings won\'t come back from the bottom of the sea.'], ['ringo', 'Bet they will. Wet, and a bit annoyed.']], null,
    [['ringo', 'Is that a LIFE RING in your wave?!'], ['maren', 'It\'s yours! You threw it!']], { ringo: 'rattled' });
  P('marrow', 'ringo',
    [['marrow', 'Such quick wrists. Would you mind if I had a look at them, after?'], ['ringo', 'I\'d mind a lot, actually.']], { ringo: 'rattled' },
    [['marrow', 'You catch every throw. I wonder what you\'d do with a rib.'], ['ringo', 'Nope. No. Not juggling that.']], { ringo: 'rattled' });
  P('null', 'ringo',
    [['null', 'Wh-when you throw them, do they ever not come back?'], ['ringo', 'Never, mate. Not once.'], ['null', '...Could you throw me?']], null,
    [['ringo', 'My ring went straight THROUGH you!'], ['null', 'S-sorry. Throw it again? I\'ll try to be there this time.']], { ringo: 'rattled' });
  P('orbit', 'ringo',
    [['orbit', 'Your rings orbit you! Just like mine do!'], ['ringo', 'Mine come back for the applause, though.']], null,
    [['orbit', 'Everything that goes up comes down. Except me.'], ['ringo', 'Right, well, that\'s cheating.']], { ringo: 'focused' });
  P('reva', 'ringo',
    [['reva', 'Spinny blades! I\'ve got a spinny blade! Mine\'s LOUDER!'], ['ringo', 'Mine come back, love. Yours is bolted on.']], { reva: 'enraged' },
    [['reva', 'Throw one at me! Go on! I\'ll cut it in half!'], ['ringo', 'Please don\'t. That one\'s borrowed.']], null);
  P('ringo', 'rucket',
    [['rucket', 'Ring dude! Do your rings have names?'], ['ringo', 'Left and Right.'], ['rucket', 'Gerald says that\'s cheating.']], null,
    [['ringo', 'Your bullets never come back, you know. That\'s just money in the air.'], ['rucket', '...Oh no. Gerald. Gerald, how much have we spent?']], { rucket: 'rattled' });
  P('ringo', 'shin',
    [['ringo', 'Bare hands? You\'d make a brilliant juggler, mate.'], ['shin', 'I prefer to hold nothing.']], null,
    [['shin', 'You never look at your rings.'], ['ringo', 'Don\'t need to. They know where I am.']], { shin: 'focused' });
  P('ringo', 'sikle',
    [['sikle', 'You throw. You catch. You throw again. Predictable.'], ['ringo', 'Predictable? Then catch one.']], null,
    [['ringo', 'That\'s my ring! You nicked my ring!'], ['sikle', 'You threw it at me. It\'s mine now.']], { ringo: 'enraged' });
  P('ringo', 'solis',
    [['solis', 'GOOD MORNING!'], ['ringo', 'Morning! Mind the rings, they glint.']], null,
    [['solis', 'Ha! Your rings catch the light beautifully, friend!'], ['ringo', 'Cheers! Could you not shine right in my eyes while I\'m catching them?']], { ringo: 'rattled' });
  P('ringo', 'somni',
    [['ringo', 'He\'s asleep.'], ['somni', '*Snore.*'], ['ringo', 'Fair enough. I\'ll do the quiet act.']], null,
    [['somni', '...mmh... rings... going round... and round...'], ['ringo', 'Don\'t you dare dream about me.']], { ringo: 'rattled' });
  P('ringo', 'spindle',
    [['spindle', 'Such clever hands. They\'d look lovely on strings.'], ['ringo', 'They look lovely right here, ta.']], { ringo: 'focused' },
    [['spindle', 'Everything comes back to you. And everything comes back to ME, in the end.'], ['ringo', '...Right. Yeah. That\'s horrible.']], { ringo: 'rattled' });
  P('ringo', 'sumi',
    [['sumi', 'Hold still a moment. I want the rings mid-air.'], ['ringo', 'They\'re always mid-air, mate. Paint fast.']], null,
    [['sumi', 'Every circle you throw is perfect. I\'ve never once painted one.'], ['ringo', 'Easy. Don\'t think about it. Just let go.']], { sumi: 'focused' });
  P('ringo', 'valkyan',
    [['valkyan', 'A street performer. In this tournament.'], ['ringo', 'Roll up, roll up! Even angels pay for the good seats!']], { valkyan: 'enraged' },
    [['valkyan', 'Your rings can\'t reach me up here.'], ['ringo', 'Everything comes back down, love. Even you.']], { valkyan: 'focused' });
  P('ringo', 'volt',
    [['volt', 'Bet I can catch your rings before you can!'], ['ringo', 'Go on, then.']], null,
    [['volt', 'I caught one! I CAUGHT ONE! ...It\'s still spinning. Why is it still spinning?!'], ['ringo', 'Let go, mate. Let go.']], { volt: 'rattled' });
  P('ringo', 'zephra',
    [['zephra', 'Ha! Throw me a ring and I\'ll blow it right back at you!'], ['ringo', 'Lovely! Saves me a catch!']], null,
    [['zephra', 'Why do they keep coming BACK?!'], ['ringo', 'Because they like me, love.']], { zephra: 'enraged' });
  // ---- Duko ----
  P('duko', 'flaris',
    [['flaris', 'Wait, there\'s TWO of you?! That\'s not fair!'], ['duko', 'Tell me about it. I have to share a wish with it.']], null,
    [['flaris', 'Stop hitting me from BEHIND!'], ['duko', 'I\'m in front of you. *The Other waves from behind.*']], { flaris: 'enraged' });
  P('cryonyx', 'duko',
    [['duko', 'You don\'t talk much.'], ['cryonyx', '...'], ['duko', '*The Other nods at Cryonyx, approvingly.* Don\'t encourage him.']], null,
    [['cryonyx', '*He looks at the Other. Then at Duko. He says nothing, twice.*'], ['duko', 'That was a very loud nothing.']], { duko: 'rattled' });
  P('duko', 'volt',
    [['volt', 'Two of you! Bet I\'m faster than BOTH of you!'], ['duko', 'Probably. But you can only run one way at a time.']], null,
    [['volt', 'Which one\'s real?! WHICH ONE?!'], ['duko', 'We\'ve been asking that for years.']], { volt: 'rattled' });
  P('duko', 'grudu',
    [['grudu', 'The mountain has two faces, north and south. Both are the mountain.'], ['duko', '...Could you say that again, slower? *The Other is listening very hard.*']], { duko: 'focused' },
    [['duko', 'Don\'t you get confused which one to hit?'], ['grudu', 'I hit what is in front of me. You are both in front of me.']], null);
  P('duko', 'echo',
    [['echo', 'Two heartbeats. You have two heartbeats.'], ['duko', '...You can hear the Other?']], null,
    [['echo', 'They\'re out of time with each other! It\'s HORRIBLE!'], ['duko', 'We\'ve never once been in step. Welcome to my life.']], { echo: 'enraged' });
  P('duko', 'sikle',
    [['sikle', 'Two of you. Twice the pockets.'], ['duko', 'It doesn\'t have pockets. It\'s a reflection.'], ['sikle', 'Pity.']], null,
    [['sikle', 'I\'ll cut the reflection first. See if you bleed.'], ['duko', '...Please don\'t find out.']], { duko: 'rattled' });
  P('duko', 'rucket',
    [['rucket', 'Gerald! There\'s two of them! Do we shoot both?!'], ['duko', 'Who\'s Gerald?'], ['rucket', 'Who\'s THAT?!']], null,
    [['rucket', 'Gerald says your other half is the cute one.'], ['duko', '*The Other preens.* Don\'t. Don\'t you DARE.']], { duko: 'enraged' });
  P('duko', 'orbit',
    [['orbit', 'Every planet has a moon. Which one of you is the moon?'], ['duko', 'Neither of us wants to be the moon.']], null,
    [['orbit', 'You two pull at each other. I can feel it from here.'], ['duko', 'Then you know why I\'m tired.']], { duko: 'focused' });
  P('dimmi', 'duko',
    [['dimmi', 'Heads or tails?'], ['duko', 'Yes.'], ['dimmi', '...I hate playing you.']], { dimmi: 'rattled' },
    [['dimmi', 'Double or nothing. Literally, in your case.'], ['duko', 'Funny. *The Other is not laughing.*']], null);
  P('duko', 'juko',
    [['duko', 'You have one too. A shadow that isn\'t yours.'], ['juko', '...He is mine.'], ['duko', 'Lucky.']], null,
    [['juko', '...Which of you do I stop?'], ['duko', 'If you work it out, let us know.']], { juko: 'focused' });
  P('duko', 'marrow',
    [['marrow', 'Two bodies, one soul. I would love to see how that is put together.'], ['duko', 'So would we. Not like that.']], { duko: 'rattled' },
    [['marrow', 'When this is over, may I keep the spare?'], ['duko', 'There IS no spare!']], { duko: 'enraged' });
  P('duko', 'shin',
    [['shin', 'Two minds in one fight. You will trip over yourself.'], ['duko', 'Every day. Still standing.']], null,
    [['shin', 'Your reflection is calmer than you are.'], ['duko', '*The Other bows to Shin. Duko did not ask it to.*']], { duko: 'enraged' });
  P('duko', 'valkyan',
    [['valkyan', 'A mortal and its shadow. How quaint.'], ['duko', 'It\'s not my shadow, it\'s my other half. There\'s a difference. ...Mostly.']], { duko: 'enraged' },
    [['valkyan', 'I can see both of you from up here. Neither of you can reach me.'], ['duko', 'We don\'t need to reach you. We just need to be on both sides of you.']], { valkyan: 'rattled' });
  P('duko', 'keni',
    [['keni', 'You two argue? I argue with deserts.'], ['duko', 'Do you ever win?'], ['keni', 'Once.']], null,
    [['keni', 'Bet your other half doesn\'t even like sand!'], ['duko', 'It doesn\'t like ANYTHING I like.']], { keni: 'focused' });
  P('duko', 'solis',
    [['solis', 'GOOD MORNING! And GOOD MORNING to you too, other one!'], ['duko', '*The Other waves back, delighted. Duko does not.*']], { duko: 'rattled' },
    [['solis', 'Ha! You cast a shadow, friend, and it hits BACK!'], ['duko', 'It\'s not a shadow. ...It\'s not NOT a shadow.']], null);
  P('duko', 'kari',
    [['kari', 'Two of you. One field each.'], ['duko', 'We\'d only argue about the fence.']], null,
    [['kari', 'Stop circling me.'], ['duko', 'I\'m not circling. I\'m just on both sides of you.']], { kari: 'enraged' });
  P('duko', 'reva',
    [['reva', 'TWO OF YOU?! I can cut you in half! Oh, wait. Somebody beat me to it!'], ['duko', 'Nobody cut us. We were born like this.']], { duko: 'enraged' },
    [['reva', 'Hold STILL, both of you! I only have one saw!'], ['duko', 'And we only have one body between us. It\'s fair.']], null);
  P('duko', 'robyn',
    [['robyn', 'A double act! Oh, the crowd will LOVE this!'], ['duko', 'We\'re not an act. *The Other bows to the crowd anyway.*']], null,
    [['duko', 'You can\'t aim at two places at once.'], ['robyn', 'Watch me!']], { robyn: 'focused' });
  P('duko', 'ringo',
    [['ringo', 'Two of you! You\'d make a lovely juggling act, mate. Throw, catch, throw.'], ['duko', 'We already do that. Mostly with each other.']], null,
    [['ringo', 'Your mate keeps catching my rings and throwing them back!'], ['duko', 'It\'s not my mate. ...It IS a good catch, though.']], { ringo: 'rattled' });
  P('duko', 'spindle',
    [['spindle', 'Two puppets on one string. Who pulls whom, I wonder?'], ['duko', 'Nobody pulls anybody. ...Do they?']], { duko: 'rattled' },
    [['spindle', 'Let me cut you apart. Properly, at last. Wouldn\'t that be a relief?'], ['duko', '*Duko and the Other answer together, for once:* No.']], { duko: 'focused' });
  P('duko', 'maren',
    [['maren', 'Two of you? So who keeps score?'], ['duko', 'It does. It\'s always winning. I\'m sure it cheats.']], null,
    [['maren', 'Your reflection doesn\'t even get wet!'], ['duko', 'Water\'s just another mirror, to it.']], { maren: 'enraged' });
  P('duko', 'null',
    [['null', 'Y-you came out of a mirror. I came out of a gap. Are we... the same kind of thing?'], ['duko', 'Maybe. *The Other reaches out to Null. Duko pulls it back.*']], null,
    [['null', 'Wh-which one of you is the copy?'], ['duko', 'Don\'t. Don\'t ask that.']], { duko: 'rattled' });
  P('duko', 'zephra',
    [['zephra', 'Ha! Blow one of you away and the other one\'s just standing there!'], ['duko', 'Try it. It comes back. It always comes back.']], null,
    [['zephra', 'How is it ALWAYS behind me?!'], ['duko', 'Because you\'re always in front of me.']], { zephra: 'enraged' });
  P('duko', 'sumi',
    [['sumi', 'Hold still. Both of you. ...No, the other way.'], ['duko', 'We can\'t face the same way. We\'ve tried.']], null,
    [['sumi', 'Every painting needs a light side and a dark side.'], ['duko', 'Which one am I?'], ['sumi', 'Ask your reflection.']], { duko: 'focused' });
  P('duko', 'somni',
    [['duko', 'It\'s asleep.'], ['somni', '*Snore.*'], ['duko', '*The Other yawns. Duko glares at it.*']], null,
    [['somni', '...mmh... two of you... I\'m dreaming double...'], ['duko', 'That\'s every day, for me.']], { duko: 'rattled' });
  P('duko', 'hush',
    [['hush', '*He holds up an invisible mirror in front of Duko, and copies every move they make.*'], ['duko', 'Please. I already HAVE one of those.']], { duko: 'enraged' },
    [['duko', 'Hang on. Where did my other half go?'], ['hush', '*He mimes putting something very carefully in his pocket.*']], { duko: 'rattled' });
  // ---- Bragg ----
  P('bragg', 'flaris',
    [['flaris', 'Wait, you\'ve won this FOUR times? I\'ve never even seen you!'], ['bragg', 'I was in disguise. Every time.']], null,
    [['flaris', 'Hey! You\'re getting BIGGER!'], ['bragg', 'That\'s what happens when I\'m winning.']], { flaris: 'enraged' });
  P('bragg', 'cryonyx',
    [['bragg', 'I froze a lake once, just by looking at it.'], ['cryonyx', '...'], ['bragg', '...Okay, you could probably do that too.']], { bragg: 'rattled' },
    [['cryonyx', '*He looks Bragg up and down, very slowly.*'], ['bragg', 'Stop that! You\'re making me shorter!']], { bragg: 'rattled' });
  P('bragg', 'dimmi',
    [['dimmi', 'Fifty chips says half your stories aren\'t true.'], ['bragg', 'HALF?! I\'ll take that bet!'], ['dimmi', '...That is the worst bet anyone has ever offered me.']], null,
    [['dimmi', 'You shrink every time you get hit. I can see it from here.'], ['bragg', 'That\'s not a tell. It\'s a... TACTIC.']], { dimmi: 'focused' });
  P('bragg', 'duko',
    [['bragg', 'Two of you? I once fought SIX of me.'], ['duko', 'There\'s only one of you.'], ['bragg', 'There were a lot of mirrors.']], null,
    [['duko', 'The Other thinks you\'re making it all up.'], ['bragg', 'Tell the Other to mind its own business!']], { bragg: 'enraged' });
  P('bragg', 'echo',
    [['echo', 'Your heart speeds up every time you tell a lie.'], ['bragg', 'It does NOT. ...How fast?'], ['echo', 'Very.']], { bragg: 'rattled' },
    [['bragg', 'I out-shouted a thunderstorm once!'], ['echo', 'Please. Please don\'t show me.']], { echo: 'enraged' });
  P('bragg', 'grudu',
    [['bragg', 'I lifted a mountain once. Smaller than you. About your height.'], ['grudu', 'Which mountain?'], ['bragg', '...A private one.']], null,
    [['grudu', 'You grow and shrink like a riverbank. The mountain is the same size every day.'], ['bragg', 'Sounds boring.']], { grudu: 'focused' });
  P('bragg', 'hush',
    [['hush', '*He mimes catching a fish. A small fish. Then an even smaller fish.*'], ['bragg', 'It was THIS big! *He holds his arms all the way out.*']], { bragg: 'enraged' },
    [['bragg', 'Say something! Anything!'], ['hush', '*He mimes a huge, booming laugh. Not a sound comes out.*']], { bragg: 'enraged' });
  P('bragg', 'juko',
    [['bragg', 'Nice giant. Mine\'s bigger.'], ['juko', '...You don\'t have one.'], ['bragg', 'Give me a minute.']], null,
    [['bragg', '*Bragg draws himself up as tall as he can, eye to eye with SOVEREIGN.*'], ['juko', '...He\'s not impressed.']], { bragg: 'rattled' });
  P('bragg', 'kari',
    [['kari', 'You\'ve never done a day\'s work in your life, have you.'], ['bragg', 'I harvested a whole field once. In an afternoon. With my teeth.'], ['kari', 'No.']], null,
    [['kari', 'The bigger you get, the easier you are to hook.'], ['bragg', 'The bigger I get, the less I mind.']], { kari: 'focused' });
  P('bragg', 'keni',
    [['keni', 'Ever crossed a desert?'], ['bragg', 'Crossed it? I DRANK one.'], ['keni', '...Deserts are dry, mate. That\'s the whole thing about them.']], null,
    [['keni', 'You\'re sinking. Big fellas always sink in the sand.'], ['bragg', 'I am not sinking. I am... settling.']], { bragg: 'rattled' });
  P('bragg', 'maren',
    [['maren', 'You told me you\'d caught a whale.'], ['bragg', 'I did! A big one!'], ['maren', 'With what?'], ['bragg', '...A big rod.']], null,
    [['maren', 'Go on, then. Tell me about the fish again.'], ['bragg', 'It was BIGGER than your SEA!']], { maren: 'focused' });
  P('bragg', 'marrow',
    [['marrow', 'Your bones grow longer when you boast. I find that fascinating.'], ['bragg', 'It IS fascinating, isn\'t it? ...Wait. Don\'t touch them.']], { bragg: 'rattled' },
    [['marrow', 'When you\'re very tall, may I measure you?'], ['bragg', 'NO.']], { bragg: 'enraged' });
  P('bragg', 'null',
    [['null', 'Y-you said you won this four times. The bracket says you n-never entered.'], ['bragg', 'The bracket\'s lying!'], ['null', '...The bracket is m-me.']], { bragg: 'rattled' },
    [['bragg', 'Hold still! You keep flickering!'], ['null', 'S-so do you. Up, down. Up, down.']], { null: 'focused' });
  P('bragg', 'orbit',
    [['bragg', 'I\'ve been to the moon, you know.'], ['orbit', 'Which one?'], ['bragg', '...The big one.']], null,
    [['orbit', 'You get heavier as you grow. I can feel you pulling.'], ['bragg', 'Everybody\'s drawn to me. It\'s a gift.']], { orbit: 'focused' });
  P('bragg', 'reva',
    [['reva', 'I cut down a tree as big as a HOUSE with this thing!'], ['bragg', 'I cut down a house as big as a TREE!'], ['reva', '...That doesn\'t even mean anything!']], { reva: 'enraged' },
    [['reva', 'The bigger you get, the more of you there is to cut!'], ['bragg', 'The bigger I get, the more of me there is to be AMAZING!']], { reva: 'enraged' });
  P('bragg', 'ringo',
    [['ringo', 'Juggled eleven rings at once, me.'], ['bragg', 'I juggled eleven RINGOS.'], ['ringo', '...Fair play, mate. That\'s a better story.']], null,
    [['ringo', 'Never dropped a thing in my life. Including your cannonball.'], ['bragg', 'Give that BACK!']], { bragg: 'enraged' });
  P('bragg', 'robyn',
    [['robyn', 'Ladies and gentlemen: the man who says he wrestled a bear!'], ['bragg', 'TWO bears!'], ['robyn', 'He says TWO bears!']], null,
    [['robyn', 'Hold still. I\'ll shoot a medal off your chest.'], ['bragg', 'Those are REAL medals! ...Mostly.']], { bragg: 'rattled' });
  P('bragg', 'rucket',
    [['rucket', 'Gerald says he\'s never heard of you.'], ['bragg', 'Gerald is a GUN!'], ['rucket', 'Gerald knows a lot of people.']], null,
    [['rucket', 'Gerald says you\'re a really big target.'], ['bragg', 'Tell Gerald I\'m a really big target that HITS BACK.']], { rucket: 'focused' });
  P('bragg', 'shin',
    [['shin', 'Twenty years on a mountain taught me one thing: say less.'], ['bragg', 'I spent TWENTY-ONE years on a mountain!'], ['shin', '...Then you learned nothing.']], { bragg: 'enraged' },
    [['shin', 'You grow when you win and shrink when you lose. Be one size.'], ['bragg', 'Where\'s the fun in that?']], { shin: 'focused' });
  P('bragg', 'sikle',
    [['sikle', 'A big target who never stops talking. My favourite kind.'], ['bragg', 'I dodged an arrow once by catching it in my teeth.'], ['sikle', 'I don\'t use arrows.']], null,
    [['sikle', 'Too slow, big man.'], ['bragg', 'I\'m saving my speed. For later. For the story.']], { bragg: 'rattled' });
  P('bragg', 'solis',
    [['solis', 'GOOD MORNING! I ring the sun up every single day!'], ['bragg', 'Well, I ring it DOWN every night!'], ['solis', '...Is THAT why it gets dark?!']], { solis: 'rattled' },
    [['solis', 'Look at you! You\'re as tall as the morning! TALLER!'], ['bragg', 'I KNOW!']], { bragg: 'focused' });
  P('bragg', 'somni',
    [['bragg', 'Wake up! I\'m in the middle of a story!'], ['somni', '*Snore.*'], ['bragg', 'Fine. I\'ll tell it louder.']], null,
    [['somni', '...mmh... a giant... in my dream... telling me he\'s a giant...'], ['bragg', 'I AM a giant!']], { bragg: 'enraged' });
  P('bragg', 'spindle',
    [['spindle', 'Ninety years on a stage. I have heard every tall tale there is.'], ['bragg', 'Not this one!'], ['spindle', '...No. That one is new.']], null,
    [['spindle', 'Shall I pull your strings? You would stand up very straight.'], ['bragg', 'I stand up straight on my OWN, thanks!']], { bragg: 'enraged' });
  P('bragg', 'sumi',
    [['sumi', 'I painted every final for ten years. You aren\'t in a single one.'], ['bragg', 'You must have missed a page.'], ['sumi', 'I don\'t miss pages.']], { bragg: 'rattled' },
    [['bragg', 'Paint me bigger! BIGGER!'], ['sumi', '*Sumi adds one brushstroke. In the painting, Bragg is now slightly smaller.*']], { bragg: 'enraged' });
  P('bragg', 'valkyan',
    [['valkyan', 'I have flown over every battlefield there is. I have never once seen you on one.'], ['bragg', 'You must have blinked.']], null,
    [['bragg', 'Look! I\'m nearly as high as you!'], ['valkyan', 'Keep growing, mortal. You will only fall further.']], { valkyan: 'focused' });
  P('bragg', 'volt',
    [['volt', 'I outran LIGHTNING! Bet you never did that!'], ['bragg', 'I outran your STORY about outrunning lightning!'], ['volt', '...That\'s not even a thing!']], { volt: 'enraged' },
    [['volt', 'Big guy! Big slow guy! Big slow guy can\'t catch me!'], ['bragg', 'I don\'t need to catch you. I just need to be everywhere at once.']], { bragg: 'focused' });
  P('bragg', 'zephra',
    [['zephra', 'Fallen off any cliffs lately?'], ['bragg', 'The tallest one there is. Landed on my feet. Then I fell off the ground.'], ['zephra', '...You can\'t fall off the GROUND!']], null,
    [['zephra', 'Ha! The bigger you get, the more wind you catch!'], ['bragg', 'Then I\'m a kite! A great big LEGENDARY kite!']], { zephra: 'focused' });
  P('bragg', 'tempo',
    [['tempo', 'I came down to meet whoever called the winner. Twice.'], ['bragg', 'That was me! Both times!'], ['tempo', 'It was not.']], { bragg: 'rattled' },
    [['tempo', 'I can see eleven moves ahead.'], ['bragg', 'Well, I can see over your HEAD.']], { tempo: 'focused' });
  // ---- Tempo ----
  P('tempo', 'flaris',
    [['flaris', 'Chess? Isn\'t that the one where nobody moves for an hour?'], ['tempo', 'You\'ll be moving plenty. Mostly backwards.']], { flaris: 'enraged' },
    [['flaris', 'Stop putting little statues in my way!'], ['tempo', 'They\'re pieces. And they\'re in your way on purpose.']], { flaris: 'enraged' });
  P('tempo', 'cryonyx',
    [['tempo', 'You think before you move. I like that.'], ['cryonyx', '...'], ['tempo', 'And after, apparently.']], null,
    [['cryonyx', '*He cuts a rook in half without looking at it.*'], ['tempo', 'That rook was a decoy. ...It was a good decoy.']], { tempo: 'rattled' });
  P('tempo', 'dimmi',
    [['dimmi', 'Fancy a little wager on the outcome?'], ['tempo', 'I don\'t gamble. I already know the outcome.'], ['dimmi', '...Now THAT is a tell.']], null,
    [['dimmi', 'Chess is just poker where everybody can see your cards!'], ['tempo', 'Which is why I win, and you need luck.']], { dimmi: 'enraged' });
  P('tempo', 'duko',
    [['tempo', 'Two players on one side. That\'s against the rules.'], ['duko', 'Whose rules?'], ['tempo', 'Everyone\'s. For about fifteen hundred years.']], null,
    [['duko', 'The Other just took your bishop.'], ['tempo', 'I saw. I let it. Look where it\'s standing now.']], { duko: 'rattled' });
  P('tempo', 'echo',
    [['echo', 'Your clock. I can hear it ticking from all the way over here.'], ['tempo', 'Then you know exactly how long you have left.']], { echo: 'rattled' },
    [['echo', 'Tick, tick, tick, tick, it NEVER STOPS!'], ['tempo', 'Neither does the game.']], { echo: 'enraged' });
  P('tempo', 'grudu',
    [['grudu', 'You set stones on squares, and each one moves only its own way.'], ['tempo', 'Like your mountain.'], ['grudu', '...Hm. I like her.']], null,
    [['grudu', 'A rook of real stone would not break so easily.'], ['tempo', 'A rook of real stone wouldn\'t move.']], { grudu: 'focused' });
  P('tempo', 'hush',
    [['hush', '*He mimes sitting down at a chessboard, very seriously, and waits.*'], ['tempo', 'Your move. ...You can\'t move an invisible piece. ...Can you?']], { tempo: 'rattled' },
    [['hush', '*He mimes tipping her king over, then a whole stadium going wild.*'], ['tempo', 'Cheap.']], { tempo: 'rattled' });
  P('tempo', 'juko',
    [['tempo', 'Your giant goes exactly where you look. Like a queen.'], ['juko', '...He is not a piece.']], null,
    [['tempo', 'Take it, then. The knight was bait.'], ['juko', '...He knew.']], { juko: 'focused' });
  P('tempo', 'kari',
    [['kari', 'Fancy game, chess.'], ['tempo', 'Not really. It\'s just a field, cut up into squares.'], ['kari', '...Huh. Never thought of it like that.']], null,
    [['kari', 'Your pawn walked right into my chain.'], ['tempo', 'Pawns are for walking into things.']], { kari: 'focused' });
  P('tempo', 'keni',
    [['keni', 'Bet your board doesn\'t work on sand.'], ['tempo', 'A board works anywhere somebody draws squares.']], null,
    [['keni', 'Your little horse keeps jumping over my dunes!'], ['tempo', 'Knight. And that is what knights do.']], { keni: 'enraged' });
  P('tempo', 'maren',
    [['maren', 'You\'d never get Flaris to play chess. He\'d flip the board.'], ['tempo', 'Everybody flips the board, eventually.']], null,
    [['maren', 'Let\'s see your pieces swim!'], ['tempo', 'They don\'t need to. The tide always goes out.']], { maren: 'rattled' });
  P('tempo', 'marrow',
    [['marrow', 'Bones would make such a lovely set of pieces.'], ['tempo', 'Ivory is bone, Marrow. I\'m ahead of you.']], { marrow: 'focused' },
    [['marrow', 'May I keep the pieces I take?'], ['tempo', 'No. Captured pieces go back in the box.']], { marrow: 'rattled' });
  P('tempo', 'null',
    [['null', 'Y-your board has sixty-four squares. I live in the sixty-f-fifth.'], ['tempo', 'Then I\'ll draw a bigger board.']], { null: 'rattled' },
    [['null', 'I m-moved twice in one turn! That\'s not allowed!'], ['tempo', 'Neither is skipping frames. We\'re both cheating.']], { null: 'focused' });
  P('tempo', 'orbit',
    [['orbit', 'The stars move like your pieces, you know. Just slowly.'], ['tempo', 'Very slowly. I prefer a faster game.']], null,
    [['orbit', 'Your bishop is floating!'], ['tempo', 'So are you. Everything up there is on the board.']], { orbit: 'focused' });
  P('tempo', 'reva',
    [['reva', 'I don\'t DO strategy! I do VROOM!'], ['tempo', 'Vroom is a strategy. A bad one.']], { reva: 'enraged' },
    [['reva', 'I SAWED YOUR CASTLE IN HALF!'], ['tempo', 'Rook. And I have another one.']], { reva: 'enraged' });
  P('tempo', 'ringo',
    [['ringo', 'Ever juggled chess pieces?'], ['tempo', 'Ever put one down?'], ['ringo', '...Not on purpose.']], null,
    [['ringo', 'Got your knight, love! And your bishop! Keep \'em coming!'], ['tempo', 'Juggle them all you like. You\'re not watching the board.']], { ringo: 'rattled' });
  P('tempo', 'robyn',
    [['robyn', 'Ladies and gentlemen, the Grandmaster! She can see twelve moves ahead!'], ['tempo', 'Thirteen.'], ['robyn', 'THIRTEEN!']], null,
    [['robyn', 'I can shoot your king from here!'], ['tempo', 'There\'s no king on the board, Robyn. I\'m the king.']], { robyn: 'focused' });
  P('tempo', 'rucket',
    [['rucket', 'Gerald wants to know if guns are allowed in chess.'], ['tempo', 'They are not.'], ['rucket', 'Gerald says that\'s why nobody watches it.']], null,
    [['rucket', 'Gerald just shot your horse!'], ['tempo', 'Knight. And by my count, Gerald is out of bullets.']], { rucket: 'rattled' });
  P('tempo', 'shin',
    [['shin', 'You fight with pieces. I fight with nothing at all.'], ['tempo', 'Then you\'re a pawn, Shin. Pawns can become queens.']], { shin: 'focused' },
    [['shin', 'Your pieces are slow.'], ['tempo', 'They\'re patient. You\'ll find out the difference.']], { tempo: 'focused' });
  P('tempo', 'sikle',
    [['sikle', 'Your little men only move when your clock tells them to.'], ['tempo', 'And you move whenever you like, and always to the same place.']], { sikle: 'enraged' },
    [['sikle', 'I am behind you.'], ['tempo', 'I know. I put you there.']], { sikle: 'rattled' });
  P('tempo', 'solis',
    [['solis', 'GOOD MORNING! Fancy a game? I\'ve never played!'], ['tempo', 'Good morning. You will have, by the end.']], null,
    [['solis', 'HA! I took your horse! Is that good? IS THAT GOOD?!'], ['tempo', 'For me, yes.']], { solis: 'rattled' });
  P('tempo', 'somni',
    [['tempo', 'He\'s asleep.'], ['somni', '*Snore.*'], ['tempo', 'Fine. I\'ve played worse opponents. Awake ones.']], null,
    [['somni', '...mmh... checkmate...'], ['tempo', '...In his dream, perhaps.']], { tempo: 'rattled' });
  P('tempo', 'spindle',
    [['spindle', 'For ninety years I was a piece on somebody else\'s board.'], ['tempo', 'Then you know how this feels. From the other side.']], { spindle: 'enraged' },
    [['spindle', 'Let me cut your pieces\' strings!'], ['tempo', 'They don\'t have strings. That\'s rather the point of chess.']], { spindle: 'rattled' });
  P('tempo', 'sumi',
    [['sumi', 'I painted your matches from the stands. You never once looked up.'], ['tempo', 'I was busy. And you were painting the wrong fighter.']], null,
    [['sumi', 'Black and white. Ink and paper. We\'re the same, you and I.'], ['tempo', 'Except I know where the next stroke goes.']], { sumi: 'focused' });
  P('tempo', 'valkyan',
    [['valkyan', 'Up here, mortal, your little board doesn\'t reach.'], ['tempo', 'The board goes as high as I need it to.']], null,
    [['valkyan', 'Your bishop keeps cutting across my sky!'], ['tempo', 'Diagonals. They\'re everywhere, if you look.']], { valkyan: 'enraged' });
  P('tempo', 'volt',
    [['volt', 'Your clock is SO SLOW! I could run a lap between ticks!'], ['tempo', 'Run two. I\'ll still be ahead.']], { volt: 'enraged' },
    [['volt', 'Can\'t catch me! Can\'t catch me!'], ['tempo', 'I don\'t need to catch you. I need to be where you\'re going.']], { volt: 'rattled' });
  P('tempo', 'zephra',
    [['zephra', 'Your board\'s not going to blow away, is it?'], ['tempo', 'It\'s chess. Nothing in it is up to the wind.'], ['zephra', '...That sounds REALLY boring.']], null,
    [['zephra', 'Your bishops can\'t follow me up here!'], ['tempo', 'Bishops go on the diagonal. Up is a diagonal, if you go far enough.']], { zephra: 'rattled' });
  // ---- Giz ----
  P('giz', 'flaris',
    [['giz', 'Fire-eater! Every good circus has one.'], ['flaris', 'I don\'t EAT it. I punch with it!'], ['giz', 'Even better. That\'s a whole new act.']], { flaris: 'enraged' },
    [['flaris', 'Quit spraying soda on my fists!'], ['giz', 'But it puts the fire out. Everybody laughs when the fire goes out.']], { flaris: 'enraged' });
  P('giz', 'cryonyx',
    [['giz', 'A swordsman who never smiles! My favourite kind. It\'s a challenge.'], ['cryonyx', '...']], null,
    [['giz', '*Giz stands an inch from Cryonyx\'s face and honks his nose.*'], ['cryonyx', '*For the first time anyone can remember, he takes a step back.*']], { cryonyx: 'rattled' });
  P('giz', 'volt',
    [['volt', 'Clown car? Please. I could lap your clown car twenty times.'], ['giz', 'Then you\'d have seen who\'s inside it. Twenty times.']], { volt: 'rattled' },
    [['volt', 'How are you keeping up?!'], ['giz', 'I\'m not. I was already here. I\'m always already here.']], { volt: 'rattled' });
  P('giz', 'grudu',
    [['grudu', 'The mountain does not laugh.'], ['giz', 'Not YET.']], null,
    [['giz', 'Knock knock!'], ['grudu', '...Who is there.'], ['giz', 'Exactly.']], { grudu: 'focused' });
  P('giz', 'echo',
    [['echo', 'Your heart. I can hear it. It\'s... it\'s laughing.'], ['giz', 'It does that.']], { echo: 'rattled' },
    [['echo', 'Stop HONKING!'], ['giz', '*honk*']], { echo: 'enraged' });
  P('giz', 'sikle',
    [['sikle', 'Nobody sees me coming.'], ['giz', 'Oh, I saw. I always see. That\'s why I\'m smiling.']], { sikle: 'rattled' },
    [['sikle', 'Where did you go?'], ['giz', 'Behind you. Now in front of you. Now behind you again. Peek-a-boo!']], { sikle: 'rattled' });
  P('giz', 'rucket',
    [['rucket', 'Gerald doesn\'t like clowns.'], ['giz', 'Nobody does, at first.']], null,
    [['rucket', 'That pie went right down Gerald\'s barrel!'], ['giz', 'Lemon meringue. He\'ll come round to it.']], { rucket: 'enraged' });
  P('giz', 'orbit',
    [['orbit', 'Where did you fall from?'], ['giz', 'Same place as you, maybe. Up there. Nobody else came with me, either.']], { orbit: 'rattled' },
    [['orbit', 'You\'re not floating. How are you up here?'], ['giz', 'Balloons. Lots and lots of balloons.']], null);
  P('giz', 'dimmi',
    [['dimmi', 'I read faces for a living, clown. Yours is painted on.'], ['giz', 'Is it?']], { dimmi: 'rattled' },
    [['dimmi', 'What\'s the tell? Everybody has a tell!'], ['giz', 'I smile when I\'m happy. I\'m always happy.']], { dimmi: 'rattled' });
  P('giz', 'juko',
    [['giz', 'A big strong friend who never leaves your side. I\'ve got lots of those. They\'re all in the car.'], ['juko', '...']], null,
    [['giz', 'Does the giant do tricks? Can he juggle? Make him juggle.'], ['juko', 'He is not a performer.'], ['giz', 'Everyone\'s a performer.']], { juko: 'focused' });
  P('giz', 'marrow',
    [['marrow', 'What lovely bones you must have under all that colour.'], ['giz', 'Want to see them? Everyone gets a turn. Then you go in the box.']], { marrow: 'focused' },
    [['marrow', 'You don\'t flinch.'], ['giz', 'Neither do you. Let\'s see who laughs first.']], null);
  P('giz', 'shin',
    [['shin', 'Twenty years of training, to fight a clown.'], ['giz', 'Twenty years! And you never once learned to smile?']], null,
    [['giz', '*Giz slips on nothing at all, flips, and lands right behind Shin.*'], ['shin', '...That was not luck.']], { shin: 'focused' });
  P('giz', 'valkyan',
    [['valkyan', 'I\'ve flown over a thousand battlefields. Never one with a clown on it.'], ['giz', 'You weren\'t looking hard enough. We\'re at all of them.']], { valkyan: 'rattled' },
    [['valkyan', 'Cut the act.'], ['giz', 'What act?']], { valkyan: 'enraged' });
  P('giz', 'keni',
    [['keni', 'You\'re tracking sand everywhere with those shoes.'], ['giz', 'You\'re tracking it everywhere with that face! Ha! Wait. Hm.']], { keni: 'enraged' },
    [['keni', 'I\'ll bury you in a dune!'], ['giz', 'Ooh! And I pop out of it later! Big laugh!']], null);
  P('giz', 'solis',
    [['solis', 'A fellow entertainer! I ring a gong, you know.'], ['giz', 'I know. Every morning. I watch you do it.'], ['solis', '...You what?']], { solis: 'rattled' },
    [['solis', 'Stop laughing! It isn\'t that kind of fight!'], ['giz', 'It\'s always that kind of fight.']], { solis: 'enraged' });
  P('giz', 'kari',
    [['kari', 'You\'re standing in my reach.'], ['giz', 'I\'m standing in everybody\'s reach. Nobody ever does anything about it.']], null,
    [['kari', 'Stop dodging and fight.'], ['giz', 'Fighting? I thought we were doing a sketch.']], { kari: 'focused' });
  P('giz', 'reva',
    [['reva', 'Okay, you are WAY too happy to be looking at a chainsaw.'], ['giz', 'Chainsaw juggling! I\'ve always wanted to try that. Pass it here.']], { reva: 'rattled' },
    [['reva', 'Quit squeaking! Every step, it squeaks!'], ['giz', 'Big shoes, big squeak. You get used to it. Everybody gets used to it.']], { reva: 'enraged' });
  P('giz', 'robyn',
    [['robyn', 'Hey! You worked the fairground circuit too?'], ['giz', 'I worked ALL of them. You\'ve seen me. You just don\'t remember.']], { robyn: 'rattled' },
    [['robyn', 'I shot the hat off a ringmaster once!'], ['giz', 'I know. I was the ringmaster. ...Ha! No I wasn\'t. Ha!']], { robyn: 'rattled' });
  P('giz', 'ringo',
    [['ringo', 'Another juggler? Didn\'t know this town was big enough for two of us.'], ['giz', 'It isn\'t.']], { ringo: 'rattled' },
    [['ringo', 'I\'ve never dropped a thing in my life!'], ['giz', 'I\'ve never dropped a pin either. Usually, they go through people.']], { ringo: 'focused' });
  P('giz', 'spindle',
    [['spindle', 'The Lantern had a clown once. He went into the dressing room one night and never came out.'], ['giz', 'And then he did.']], { spindle: 'rattled' },
    [['spindle', 'Hold still. I\'ll sew you to the floor.'], ['giz', 'Ooh, strings! We could do a puppet act. You can be the puppet again.']], { spindle: 'enraged' });
  P('giz', 'maren',
    [['maren', 'You\'re creepy. You know that, right?'], ['giz', 'Am I? Nobody tells me anything. They just scream.']], null,
    [['maren', 'Try juggling a wave, clown!'], ['giz', 'Seltzer beats ocean! Everybody knows that!']], { maren: 'enraged' });
  P('giz', 'null',
    [['null', 'YOU\'RE NOT IN THE BRACKET FILE. WHERE DID YOU COME FROM?'], ['giz', 'Same place as you! The bit nobody finished.']], { null: 'rattled' },
    [['null', 'SAVE. SAVE. SAVE.'], ['giz', 'Nobody saves. The show goes on.']], { null: 'rattled' });
  P('giz', 'zephra',
    [['zephra', 'Are those balloons? Can I have one?'], ['giz', 'You can have ALL of them. Hold on tight. Don\'t look down.']], { zephra: 'rattled' },
    [['zephra', 'Your dog keeps chasing me!'], ['giz', 'He likes you! He wants to give you a big hug. And then pop.']], null);
  P('giz', 'sumi',
    [['sumi', 'May I paint you?'], ['giz', 'Use all the colours! Every one. I\'ll know if you leave one out.']], null,
    [['sumi', 'I keep painting your smile, and it keeps coming out wrong.'], ['giz', 'It isn\'t wrong.']], { sumi: 'rattled' });
  P('giz', 'somni',
    [['somni', '*He mumbles in his sleep: no... not the clown... not the clown...*'], ['giz', 'Ha! He dreams about me! Everybody does, eventually.']], null,
    [['giz', 'Wakey wakey!'], ['somni', '*He stirs, takes one look at Giz, and goes straight back to sleep, harder.*']], { giz: 'focused' });
  P('giz', 'hush',
    [['hush', '*He mimes a pane of glass between them, and presses his hands to it.*'], ['giz', '*Giz knocks on it. It\'s really there. Giz smiles wider.*']], null,
    [['hush', '*He mimes a door, and gestures at Giz to leave through it.*'], ['giz', 'Nobody leaves before the finale.']], { hush: 'rattled' });
  P('giz', 'duko',
    [['duko', 'Two of us, and still we\'re the creepy one?'], ['giz', 'You\'re the creepy one? I hadn\'t heard.']], { duko: 'rattled' },
    [['duko', 'The Other wants to know if you ever stop smiling.'], ['giz', 'Tell the Other to come round the back and ask me himself.']], null);
  P('giz', 'bragg',
    [['bragg', 'I once fought a clown the size of a house!'], ['giz', 'No you didn\'t.'], ['bragg', '...No, I didn\'t.']], { bragg: 'rattled' },
    [['bragg', 'I\'ll knock that nose clean off!'], ['giz', 'Lots of people have tried. It doesn\'t come off. Want to see?']], { bragg: 'rattled' });
  P('giz', 'tempo',
    [['tempo', 'I can see every move you\'ll make.'], ['giz', 'Can you? Then why do you look so worried?']], { tempo: 'rattled' },
    [['tempo', 'That move makes no sense!'], ['giz', 'That\'s the joke!']], { tempo: 'enraged' });
  // ---- Superior ----
  P('superior', 'flaris',
    [['superior', 'A hothead! Don\'t worry, citizen. I\'ll put you out.'], ['flaris', 'I don\'t NEED putting out!']], { flaris: 'enraged' },
    [['flaris', 'You punched me through the FLOOR!'], ['superior', 'And you\'re welcome. It\'s fireproof down there.']], { flaris: 'enraged' });
  P('superior', 'cryonyx',
    [['superior', 'The strong, silent type! I\'ll do the talking, then.'], ['cryonyx', '...']], null,
    [['superior', 'Heat vision versus ice. Science says I win.'], ['cryonyx', '*He doesn\'t argue. He just draws.*']], { superior: 'focused' });
  P('superior', 'volt',
    [['volt', 'Bet you can\'t catch me!'], ['superior', 'I\'ve caught falling planes, son.'], ['volt', '...Planes are slow.']], null,
    [['superior', 'Gotcha!'], ['volt', 'Let GO! You\'re pulling my ARM off!']], { volt: 'rattled' });
  P('superior', 'grudu',
    [['grudu', 'You landed on my mountain.'], ['superior', 'And I didn\'t even dent it! ...Much.']], { grudu: 'enraged' },
    [['superior', 'Your rocks keep getting in the way of my justice.'], ['grudu', 'Then your justice is in the wrong place.']], null);
  P('superior', 'echo',
    [['echo', 'Your voice. It\'s so LOUD. Even when you whisper.'], ['superior', 'HEROES DON\'T WHISPER, CITIZEN.']], { echo: 'rattled' },
    [['echo', 'I can hear you up there. I can always hear you.'], ['superior', 'Good. Then you\'ll know when I\'m coming.']], { echo: 'rattled' });
  P('superior', 'sikle',
    [['superior', 'An assassin! Shame on you. Hands where I can see them.'], ['sikle', 'You won\'t see them.']], null,
    [['sikle', 'You keep finding me.'], ['superior', 'I can see through walls, sweetie. Hiding\'s a bit pointless.']], { sikle: 'rattled' });
  P('superior', 'rucket',
    [['rucket', 'Gerald thinks you\'re bulletproof.'], ['superior', 'Gerald is a very clever gun.']], { rucket: 'rattled' },
    [['rucket', 'Gerald just bounced off your face!'], ['superior', 'Say sorry to Gerald for me. Then put him down.']], { rucket: 'rattled' });
  P('superior', 'orbit',
    [['orbit', 'You fell out of the sky too?'], ['superior', 'I didn\'t FALL. I arrived.']], null,
    [['orbit', 'You don\'t care about gravity either.'], ['superior', 'Gravity and I have an understanding. It does what I say.']], { orbit: 'focused' });
  P('superior', 'dimmi',
    [['dimmi', 'Lady, the house always wins.'], ['superior', 'I just bought the house. And closed it.']], { dimmi: 'rattled' },
    [['dimmi', 'What are the odds you\'re NOT bulletproof?'], ['superior', 'None, citizen. Fold.']], { dimmi: 'enraged' });
  P('superior', 'juko',
    [['superior', 'Who\'s your big glowing friend? He looks like he wants a hug.'], ['juko', 'He does not.']], null,
    [['superior', '*She punches Sovereign square in the face, then looks at her fist, surprised.*'], ['juko', '...He felt that.']], { juko: 'enraged' });
  P('superior', 'marrow',
    [['marrow', 'I would dearly love to see your bones.'], ['superior', 'That\'s the creepiest thing anyone\'s ever said to me, and I\'ve been to the moon.']], null,
    [['marrow', 'Not a crack in them. Remarkable.'], ['superior', 'Thank you! I drink a lot of milk.']], { marrow: 'focused' });
  P('superior', 'shin',
    [['shin', 'Twenty years of training.'], ['superior', 'Aw. I was born this good.']], { shin: 'focused' },
    [['shin', 'You have never had to try.'], ['superior', 'And it\'s been WONDERFUL.']], { shin: 'enraged' });
  P('superior', 'valkyan',
    [['valkyan', 'Another one who thinks she owns the sky.'], ['superior', 'I don\'t think it, sweetie. I\'ve got the paperwork.']], { valkyan: 'enraged' },
    [['valkyan', 'Get out of my clouds!'], ['superior', 'Your clouds? Citizen, I\'m going to have to see some ID.']], { valkyan: 'enraged' });
  P('superior', 'keni',
    [['keni', 'There\'s sand blowing in your eyes.'], ['superior', 'Not for long.'], ['keni', '*The sand turns to glass, and drops.*']], { keni: 'rattled' },
    [['keni', 'You can\'t punch a desert!'], ['superior', 'Watch me!']], null);
  P('superior', 'solis',
    [['solis', 'A fellow hero! GOOD MORNING, FRIEND!'], ['superior', 'GOOD MORNING, CITIZEN! We\'re going to get along FAMOUSLY until I win.']], null,
    [['solis', 'Heroes don\'t hit people through floors!'], ['superior', 'Says who? Show me where it\'s written.']], { solis: 'enraged' });
  P('superior', 'kari',
    [['kari', 'You\'re all noise.'], ['superior', 'And YOU\'RE all chain! Lots of chain! Is that legal?']], null,
    [['kari', '*The chain wraps around Superior\'s arm. She pulls. Kari comes with it.*'], ['superior', 'Hello again!']], { kari: 'rattled' });
  P('superior', 'reva',
    [['reva', 'Okay so is the cape just for show, or—'], ['superior', 'Everything about me is for show, citizen. That\'s the point.']], null,
    [['reva', 'My saw just went BLUNT on you!'], ['superior', 'Aw. Want me to sharpen it? With my eyes?']], { reva: 'rattled' });
  P('superior', 'robyn',
    [['robyn', 'Can I shoot an apple off your head?'], ['superior', 'You can try anything you like, sweetie.']], null,
    [['robyn', 'You CAUGHT it?!'], ['superior', 'I catch everything. Arrows, bullets, villains. You\'re next.']], { robyn: 'rattled' });
  P('superior', 'ringo',
    [['ringo', 'Everything I throw comes back to me.'], ['superior', 'Let\'s test that, citizen. Throw yourself.']], { ringo: 'rattled' },
    [['ringo', 'Hey! That ring was a family heirloom!'], ['superior', 'And now it\'s a bracelet. Heroes are very good at bending things.']], { ringo: 'enraged' });
  P('superior', 'spindle',
    [['spindle', 'I know what you are. You\'re someone\'s idea of a hero, with nobody holding the strings.'], ['superior', 'Isn\'t it GREAT?']], { spindle: 'rattled' },
    [['spindle', 'Hold still. I\'ll sew you down.'], ['superior', '*The thread snaps. All of it. At once.*']], { spindle: 'rattled' });
  P('superior', 'maren',
    [['maren', 'You flew over the Salt Coast last week. You knocked my lighthouse over.'], ['superior', 'I was SAVING it. From standing up.']], { maren: 'enraged' },
    [['maren', 'Try flying through a tidal wave!'], ['superior', 'I prefer going through people. They\'re softer.']], null);
  P('superior', 'null',
    [['null', 'YOU ARE NOT IN MY FILES.'], ['superior', 'Citizen, I\'m in EVERYBODY\'S files.']], { null: 'rattled' },
    [['null', 'GLITCH. GLITCH. HER HEAT VISION IS DELETING ME.'], ['superior', 'Hold still, it\'ll go faster.']], { null: 'rattled' });
  P('superior', 'zephra',
    [['zephra', 'You fly! I fly! Race you!'], ['superior', 'Sweetie, I fly. You fall slowly.']], { zephra: 'enraged' },
    [['zephra', 'You can\'t catch the wind!'], ['superior', 'No. But I can catch you.']], { zephra: 'rattled' });
  P('superior', 'sumi',
    [['sumi', 'May I paint you?'], ['superior', 'Get my good side! It\'s all of them.']], null,
    [['sumi', 'I keep painting you, and the eyes keep coming out red.'], ['superior', 'That\'s accurate.']], { sumi: 'rattled' });
  P('superior', 'somni',
    [['superior', 'This one\'s asleep. On duty? Disgraceful.'], ['somni', '*Snore.*']], null,
    [['somni', '...mmh... flying... I\'m flying...'], ['superior', 'Not in MY sky, you\'re not.']], { superior: 'focused' });
  P('superior', 'hush',
    [['hush', '*He mimes a cape, flaps it heroically, and trips over it.*'], ['superior', 'Mockery of a hero is a CRIME, citizen.']], { superior: 'enraged' },
    [['hush', '*He mimes a wall between them. A real one. Superior walks straight through it.*'], ['superior', 'Was there something there? I didn\'t notice.']], { hush: 'rattled' });
  P('superior', 'duko',
    [['duko', 'Two against one.'], ['superior', 'Two villains, one hero. That\'s just a Tuesday, citizens.']], null,
    [['duko', 'The Other says you never stop smiling.'], ['superior', 'Tell the Other I can see him. With both eyes. Hot ones.']], { duko: 'rattled' });
  P('superior', 'bragg',
    [['bragg', 'I once flew all the way to the moon!'], ['superior', 'Did you. I go there to think.']], { bragg: 'rattled' },
    [['bragg', 'I\'m getting bigger! LOOK at me!'], ['superior', 'Oh, I am. Bigger just means you fall further.']], { bragg: 'enraged' });
  P('superior', 'tempo',
    [['tempo', 'I can see twelve moves ahead.'], ['superior', 'And I can see through your board, your table and the floor underneath it.']], null,
    [['tempo', 'That\'s not a legal move!'], ['superior', 'I MAKE the rules, citizen. Ask anyone.']], { tempo: 'enraged' });
  P('superior', 'giz',
    [['giz', 'A hero! Ooh, can I have your autograph?'], ['superior', 'Of course, citizen! Who do I make it out to?'], ['giz', 'Everyone.']], { superior: 'rattled' },
    [['superior', 'This is no laughing matter, clown!'], ['giz', 'Everything\'s a laughing matter. You just aren\'t laughing yet.']], { superior: 'enraged' });
  // ---- Nyx ----
  P('nyx', 'cryonyx',
    [['nyx', 'Hello, brother. Say something.'], ['cryonyx', '...'], ['nyx', 'There he is.']], null,
    [['nyx', 'She asks about you, you know. In the ice. I\'m the only one who answers.'], ['cryonyx', '*His blade comes out an inch. His hand is shaking.*']], { cryonyx: 'enraged' });
  P('nyx', 'flaris',
    [['flaris', 'Ha! A shadow! I make LIGHT, pal!'], ['nyx', 'Lovely. The brighter you burn, the darker I get.']], { flaris: 'rattled' },
    [['flaris', 'Where\'d you GO?'], ['nyx', 'Behind you. Where your fire throws me.']], { flaris: 'enraged' });
  P('nyx', 'volt',
    [['volt', 'Bet you can\'t keep up with me!'], ['nyx', 'I don\'t have to keep up. I\'m already there. I\'m under your feet.']], { volt: 'rattled' },
    [['volt', 'Stop following me!'], ['nyx', 'Every flash you make throws a shadow, sweetheart. You\'re feeding me.']], { volt: 'enraged' });
  P('nyx', 'grudu',
    [['grudu', 'The mountain casts a long shadow.'], ['nyx', 'Mm. I\'ll take it off its hands.']], null,
    [['grudu', 'You move through the stone.'], ['nyx', 'Under it. Stone never looks down.']], { grudu: 'rattled' });
  P('nyx', 'echo',
    [['echo', 'There\'s no heartbeat in you. None.'], ['nyx', 'His is enough for two.']], { echo: 'rattled' },
    [['echo', 'I can\'t hear you move!'], ['nyx', 'That\'s rather the point.']], { echo: 'enraged' });
  P('nyx', 'sikle',
    [['sikle', 'You hide well.'], ['nyx', 'I don\'t hide. I just stand where nobody looks.']], { sikle: 'focused' },
    [['sikle', 'My afterimage. You cut it.'], ['nyx', 'It was the only bit of you standing still.']], { sikle: 'rattled' });
  P('nyx', 'rucket',
    [['rucket', 'Gerald! Light him up!'], ['nyx', 'Please do. Muzzle flash throws lovely shadows.']], null,
    [['rucket', 'He\'s in the FLOOR, Gerald! Shoot the FLOOR!'], ['nyx', 'Gerald seems nice. Shame about you.']], { rucket: 'enraged' });
  P('nyx', 'shin',
    [['shin', 'An empty hand casts no shadow.'], ['nyx', 'Neither do I. Let\'s find out who\'s emptier.']], { shin: 'focused' },
    [['shin', 'You waste nothing.'], ['nyx', 'I learned from someone who never wastes a word. Then I started using all of his.']], null);
  P('nyx', 'juko',
    [['nyx', 'Your big friend makes such a big shadow.'], ['juko', '...'], ['nyx', 'Oh, I like you. You\'re like him.']], null,
    [['nyx', 'Hold still, Sovereign. I\'ll be out of your shadow in a second.'], ['juko', 'It doesn\'t have one.']], { nyx: 'rattled' });
  P('nyx', 'maren',
    [['maren', 'I keep a lighthouse. Shadows don\'t scare me.'], ['nyx', 'A lighthouse is the darkest place on the coast. Right underneath it.']], { maren: 'rattled' },
    [['maren', 'Ice on my floor? That\'s new.'], ['nyx', 'Black ice. You won\'t see it until you\'re lying on it.']], { maren: 'enraged' });
  P('nyx', 'null',
    [['null', 'YOU HAVE NO SPRITE. WHERE IS YOUR SPRITE.'], ['nyx', 'Somebody forgot to draw me in. We have that in common.']], { null: 'rattled' },
    [['null', 'I CAN\'T COPY YOU. THERE\'S NOTHING TO COPY.'], ['nyx', 'There\'s plenty. It\'s just all in the dark.']], { null: 'rattled' });
  P('nyx', 'zephra',
    [['zephra', 'You can\'t follow me up here!'], ['nyx', 'I don\'t have to. You have to come down sometime.']], null,
    [['zephra', 'Your shadow\'s waiting for me where I\'ll land, isn\'t it.'], ['nyx', 'Clever kite.']], { zephra: 'rattled' });
  P('nyx', 'sumi',
    [['sumi', 'May I paint you?'], ['nyx', 'You\'ll need a lot of black ink.']], null,
    [['sumi', 'I painted you, and the paper\'s blank.'], ['nyx', 'That\'s a very good likeness.']], { sumi: 'rattled' });
  P('nyx', 'somni',
    [['somni', '...mmh... it\'s dark in here...'], ['nyx', 'Sweet dreams. I\'ll keep the light off.']], null,
    [['somni', '...somebody\'s under the bed...'], ['nyx', 'Wrong. Under the whole stadium.']], { somni: 'rattled' });
  P('nyx', 'solis',
    [['solis', 'At high noon, nothing has a shadow.'], ['nyx', 'Then I\'ll just have to wait for the afternoon.']], null,
    [['solis', 'The sun is setting.'], ['nyx', 'I know. I can feel myself getting longer.']], { solis: 'rattled' });
  P('nyx', 'kari',
    [['kari', 'A sickle\'s for cutting what\'s ripe.'], ['nyx', 'And a katana\'s for cutting what\'s attached.']], null,
    [['kari', 'My chain went straight through you.'], ['nyx', 'Through the dark. I was standing a bit further on.']], { kari: 'rattled' });
  P('nyx', 'reva',
    [['reva', 'Can\'t saw through a shadow, huh?'], ['nyx', 'Try. It\'s funny to watch.']], { reva: 'enraged' },
    [['reva', 'You keep cutting my LIGHTS out!'], ['nyx', 'Your engine\'s loud. I don\'t need light to find you.']], { reva: 'enraged' });
  P('nyx', 'spindle',
    [['spindle', 'Ninety years in the wings, I lived in the shadows backstage.'], ['nyx', 'I know. I met yours. It said you\'re a terrible actor.']], { spindle: 'enraged' },
    [['spindle', 'I cut my strings. You cut yourself off.'], ['nyx', 'Look at us. Two runaways.']], null);
  P('nyx', 'robyn',
    [['robyn', 'I can snuff a candle at fifty paces.'], ['nyx', 'Do. I\'d prefer the dark.']], null,
    [['robyn', 'My arrows hit the floor where you WERE!'], ['nyx', 'Where I AM. You just can\'t see it.']], { robyn: 'rattled' });
  P('nyx', 'orbit',
    [['orbit', 'Where do the stars go in the daytime?'], ['nyx', 'Same place I do. They\'re still there. You just stopped looking.']], null,
    [['orbit', 'You don\'t fall. You SINK.'], ['nyx', 'Gravity\'s a bit lazy, down where I live.']], null);
  P('nyx', 'keni',
    [['keni', 'In the desert, shade is precious.'], ['nyx', 'Lovely. Come and stand in me, then.']], null,
    [['keni', 'The sand can\'t find you.'], ['nyx', 'It\'s looking at the top of the floor. I\'m under it.']], { keni: 'rattled' });
  P('nyx', 'marrow',
    [['marrow', 'No bones. How strange. May I look?'], ['nyx', 'There\'s nothing to set, doctor. I come in one piece. Black.']], null,
    [['marrow', 'You\'re hollow, too, aren\'t you.'], ['nyx', 'Not hollow. Full of everything he never said.']], { marrow: 'focused' });
  P('nyx', 'valkyan',
    [['valkyan', 'From above, every soldier is a shadow.'], ['nyx', 'Then I\'m the only one looking back up at you.']], { valkyan: 'focused' },
    [['valkyan', 'You never leave the ground.'], ['nyx', 'You never leave the sky. Somebody has to hold this end.']], null);
  P('nyx', 'hush',
    [['hush', '*He mimes a lamp, and switches it on with a click.*'], ['nyx', 'Oh, very good. Do the other click.']], null,
    [['hush', '*He mimes looking for his own shadow, very worried.*'], ['nyx', 'Mm. That one\'s real, I\'m afraid.']], { hush: 'rattled' });
  P('nyx', 'dimmi',
    [['dimmi', 'I like my odds in the dark.'], ['nyx', 'You can\'t count cards you can\'t see.']], { dimmi: 'rattled' },
    [['dimmi', 'House always wins.'], ['nyx', 'The house is very dark tonight. Somebody turned the lights off.']], { dimmi: 'rattled' });
  P('nyx', 'ringo',
    [['ringo', 'I never drop anything!'], ['nyx', 'Watch the floor while you juggle. Something down there\'s watching you.']], { ringo: 'rattled' },
    [['ringo', 'Everything I throw comes back to me!'], ['nyx', 'Everything you throw has a shadow. They come back to me.']], null);
  P('nyx', 'duko',
    [['duko', 'You\'re someone\'s other half.'], ['nyx', 'And you\'re both of yours. How\'s that working out?']], { duko: 'focused' },
    [['duko', 'The Other says you\'re worse than it.'], ['nyx', 'The Other\'s sweet. I\'m not the other. I\'m the whole of what he isn\'t.']], { duko: 'rattled' });
  P('nyx', 'bragg',
    [['bragg', 'I once beat my own shadow in a fist fight!'], ['nyx', 'No, you didn\'t. Ask him. He\'s right here, he\'s furious.']], { bragg: 'rattled' },
    [['bragg', 'I\'m getting bigger and BIGGER!'], ['nyx', 'Big man, big shadow. More of me to go round.']], { bragg: 'enraged' });
  P('nyx', 'tempo',
    [['tempo', 'You\'re a mirror of a piece I\'ve already studied.'], ['nyx', 'Study harder. I go where he never would.']], { tempo: 'focused' },
    [['tempo', 'That move\'s not on the board.'], ['nyx', 'It\'s under the board. Have a look.']], { tempo: 'rattled' });
  P('nyx', 'giz',
    [['giz', 'Ooh, a mime in black! Do the box!'], ['nyx', 'I\'ll put you in one.']], null,
    [['giz', 'Everybody laughs in the end!'], ['nyx', 'Not in the dark, they don\'t. They hold their breath.']], { giz: 'focused' });
  P('nyx', 'superior',
    [['superior', 'A creature of darkness! Step into the light, villain!'], ['nyx', 'You first. Your eyes are glowing.']], null,
    [['superior', 'I can see through walls!'], ['nyx', 'Can you see through floors? No? Then you can\'t see me.']], { superior: 'enraged' });
  // ---- Rumble ----
  P('rumble', 'volt',
    [['rumble', 'VOLT! THERE YOU ARE! I\'ve been chasing you for YEARS!'], ['volt', 'Oh no. Oh NO. Not YOU.']], { volt: 'rattled' },
    [['volt', 'You can\'t catch me! Nobody can!'], ['rumble', 'I don\'t have to catch you. I just have to arrive. Wait for it...']], { volt: 'enraged' });
  P('rumble', 'nyx',
    [['nyx', 'You\'re very loud for something that comes second.'], ['rumble', 'WHAT?'], ['nyx', 'Never mind.']], null,
    [['rumble', 'Where\'d you GO?!'], ['nyx', 'Under you. Could you stop stamping? It\'s like living under a drum kit.']], { nyx: 'rattled' });
  P('rumble', 'flaris',
    [['flaris', 'Ha! You\'re loud! I LIKE loud!'], ['rumble', 'LOUDER THAN YOU! ...Eventually!']], { flaris: 'enraged' },
    [['rumble', 'One... two... three...'], ['flaris', 'What are you COUNTING for? FIGHT ME!'], ['rumble', '...BOOM!']], { flaris: 'enraged' });
  P('rumble', 'cryonyx',
    [['rumble', 'HELLO!'], ['cryonyx', '...'], ['rumble', '...HELLO?!']], { rumble: 'enraged' },
    [['rumble', 'Do you EVER make a sound?'], ['cryonyx', '*He sheathes his blade. The click is the loudest thing in the stadium.*']], { rumble: 'rattled' });
  P('rumble', 'grudu',
    [['grudu', 'The mountain hears you rumble.'], ['rumble', 'Does it rumble BACK?!']], null,
    [['grudu', 'You shake my stone.'], ['rumble', 'Your stone shakes ME! It\'s a DUET!']], { grudu: 'focused' });
  P('rumble', 'echo',
    [['echo', 'Please. Please be QUIET.'], ['rumble', 'SORRY! ...SORRY! THAT WAS QUIETER!']], { echo: 'enraged' },
    [['echo', 'Fine. You want loud? Here\'s ALL of it back.'], ['rumble', 'HA! FINALLY, A CROWD!']], { echo: 'enraged' });
  P('rumble', 'sikle',
    [['sikle', 'You\'ll never see me.'], ['rumble', 'I don\'t SEE things! I just go off!']], null,
    [['sikle', 'Every step you take, the floor shouts where you are.'], ['rumble', 'IT\'S A DRUM! It\'s SUPPOSED to!']], { sikle: 'rattled' });
  P('rumble', 'rucket',
    [['rucket', 'Gerald! He\'s LOUDER than you!'], ['rumble', 'Who\'s Gerald? Is Gerald a drummer?']], { rucket: 'enraged' },
    [['rucket', 'Gerald fires a thousand rounds a minute!'], ['rumble', 'I fire ONE. You\'ll HEAR it.']], null);
  P('rumble', 'shin',
    [['shin', 'Strike, then silence.'], ['rumble', 'Strike, then silence, then BOOM. You forgot the best bit.']], null,
    [['shin', 'You fight like weather.'], ['rumble', 'I AM weather! The loud kind!']], { shin: 'focused' });
  P('rumble', 'juko',
    [['rumble', 'Ooh, he\'s big! Can he hear me up there?'], ['juko', 'He can hear you in the next town.']], null,
    [['rumble', 'Big guy flinched!'], ['juko', 'Nobody flinches at thunder. They flinch at the light. You\'re just late.']], { rumble: 'enraged' });
  P('rumble', 'maren',
    [['maren', 'A storm on my coast? I\'ve weathered worse.'], ['rumble', 'Have you HEARD worse, though?']], null,
    [['maren', 'Every storm out at sea, I hear you before I see it.'], ['rumble', 'Then I\'m doing my job RIGHT for once!']], null);
  P('rumble', 'null',
    [['null', 'AUDIO DESYNC. AUDIO DESYNC.'], ['rumble', 'THAT\'S JUST HOW I AM!']], { null: 'rattled' },
    [['null', 'YOU ARE 0.42 SECONDS BEHIND THE ANIMATION.'], ['rumble', 'Nobody\'s EVER measured it before! Thank you!']], null);
  P('rumble', 'zephra',
    [['zephra', 'Storms are fun to fly in!'], ['rumble', 'And I\'m the FUN part!']], null,
    [['zephra', 'You keep bouncing me higher!'], ['rumble', 'Floor\'s a drum! You\'re the drumstick! Up you go!']], { zephra: 'rattled' });
  P('rumble', 'sumi',
    [['sumi', 'How do I paint a sound?'], ['rumble', 'BIG LETTERS. B. O. O. M.']], null,
    [['sumi', 'I painted you, and the canvas shook.'], ['rumble', 'That\'s a GOOD painting!']], null);
  P('rumble', 'somni',
    [['somni', '...zzz...'], ['rumble', 'WAKE UP! ...Huh. Even I can\'t wake him.']], { rumble: 'rattled' },
    [['somni', '...mmh... is it raining?...'], ['rumble', 'NOT YET! I\'m early for once! ...No, wait, I\'m not.']], null);
  P('rumble', 'solis',
    [['solis', 'I ring a gong every morning.'], ['rumble', 'A GONG?! Can I have a go?'], ['solis', 'No.']], { rumble: 'enraged' },
    [['solis', 'You echo in my bones.'], ['rumble', 'And you shine in my eyes! Fair\'s fair!']], null);
  P('rumble', 'kari',
    [['kari', 'Storms ruin the harvest.'], ['rumble', 'Storms WATER the harvest! The thunder\'s just the announcement!']], null,
    [['kari', 'Out in the fields, we count after the flash.'], ['rumble', 'One... two... THREE! Hello!']], { kari: 'rattled' });
  P('rumble', 'reva',
    [['reva', 'Ha! Finally someone louder than my saw!'], ['rumble', 'Let\'s find out! REV IT!']], null,
    [['reva', 'My engine\'s redlining!'], ['rumble', 'And mine\'s just warming UP!']], { reva: 'enraged' });
  P('rumble', 'spindle',
    [['spindle', 'In the theatre, the thunder was a sheet of tin.'], ['rumble', 'I KNOW. I was so EMBARRASSED.']], null,
    [['spindle', 'Your cue was late!'], ['rumble', 'My cue is ALWAYS late! It\'s my whole character!']], { spindle: 'enraged' });
  P('rumble', 'robyn',
    [['robyn', 'I can hit you before you hear the bowstring.'], ['rumble', 'Everybody hits me before they hear ME!']], null,
    [['robyn', 'Stop beating the floor, I can\'t aim!'], ['rumble', 'Can\'t STOP! It\'s a DRUMROLL!']], { robyn: 'enraged' });
  P('rumble', 'orbit',
    [['orbit', 'There\'s no sound in space, you know.'], ['rumble', 'NO SOUND?! How does anyone KNOW anything up there?!']], { rumble: 'rattled' },
    [['orbit', 'You threw me higher than gravity.'], ['rumble', 'Gravity\'s just slow. Like me.']], null);
  P('rumble', 'keni',
    [['keni', 'In the desert, we pray for thunder.'], ['rumble', 'Well, HERE I AM!']], null,
    [['keni', 'Where\'s the rain, then?'], ['rumble', 'It\'s running late. We\'ve all got that problem.']], { keni: 'rattled' });
  P('rumble', 'marrow',
    [['marrow', 'You make bones hum. Fascinating.'], ['rumble', 'Mine hum ALL THE TIME!']], null,
    [['marrow', 'The shock goes in after the blow. Clever.'], ['rumble', 'Thank you, Doctor! It\'s not on purpose!']], null);
  P('rumble', 'valkyan',
    [['valkyan', 'Over every battlefield, I\'ve heard thunder.'], ['rumble', 'That was probably me! Sorry about the timing!']], null,
    [['valkyan', 'You threw me out of my own sky.'], ['rumble', 'It\'s my sky TOO! I live up there!']], { valkyan: 'enraged' });
  P('rumble', 'hush',
    [['hush', '*He mimes a drum, and hits it. No sound comes out.*'], ['rumble', 'THAT\'S THE SADDEST THING I\'VE EVER SEEN.']], { rumble: 'rattled' },
    [['hush', '*He mimes putting his fingers in his ears.*'], ['rumble', 'Doesn\'t WORK! I go through FLOORS!']], null);
  P('rumble', 'dimmi',
    [['dimmi', 'Place your bets on when the boom comes.'], ['rumble', 'Point four two seconds! Every time! Easy money!']], { dimmi: 'rattled' },
    [['dimmi', 'You\'re rattling my chips!'], ['rumble', 'They SOUND rich!']], { dimmi: 'enraged' });
  P('rumble', 'ringo',
    [['ringo', 'I\'ve never dropped anything!'], ['rumble', 'I drop my sticks ALL the time! ...Then I catch them on the way up!']], null,
    [['ringo', 'You bounced my rings off the floor!'], ['rumble', 'You bounced off the floor TOO! Twice!']], { ringo: 'enraged' });
  P('rumble', 'duko',
    [['duko', 'Two of us.'], ['rumble', 'Two of you, one of me, but I count as THREE. ONE, TWO, THREE!']], null,
    [['duko', 'The Other says you hit after you hit.'], ['rumble', 'The Other gets it!']], null);
  P('rumble', 'bragg',
    [['bragg', 'I once shouted so loud I knocked a bird out of the sky!'], ['rumble', 'Show me! ...Go on! ...I\'ll WAIT!']], { bragg: 'rattled' },
    [['bragg', 'I\'m the BIGGEST thing in this stadium!'], ['rumble', 'And I\'m the LOUDEST! Let\'s see who wins!']], { bragg: 'enraged' });
  P('rumble', 'tempo',
    [['tempo', 'Your timing is predictable to the millisecond.'], ['rumble', 'THANK YOU! Nobody ever compliments my timing!']], null,
    [['tempo', 'Point four two seconds. You can\'t change it, can you.'], ['rumble', 'NOPE! And you still can\'t stop it!']], { tempo: 'rattled' });
  P('rumble', 'giz',
    [['giz', 'Ooh, a drummer! Every show needs one! Ba-dum-TSS!'], ['rumble', 'BA-DUM... TSS! Ha! I\'m late for that, too!']], null,
    [['giz', 'Give us a drumroll for the finale, drummer!'], ['rumble', 'Drumroll\'s for ME, clown. Here it comes!']], { giz: 'focused' });
  P('rumble', 'superior',
    [['superior', 'A storm! Don\'t worry, citizens, I\'ll punch it!'], ['rumble', 'You can\'t PUNCH a SOUND!']], null,
    [['superior', 'I break the sound barrier every morning, citizen.'], ['rumble', 'And I\'m the sound! ...It hurt, you know.']], { superior: 'focused' });
  // ---- Fern ----
  P('fern', 'grudu',
    [['fern', 'GRUDU! It\'s me! From the mud! You let the river out and I came up!'], ['grudu', '...I remember. You were very small.'], ['fern', 'I\'m STILL very small!']], null,
    [['grudu', 'You hit like a landslide, little one.'], ['fern', 'Is that good? It sounds good!'], ['grudu', '*He almost smiles.*']], { grudu: 'focused' });
  P('fern', 'flaris',
    [['flaris', 'A plant? Ha! I\'ll go easy, I promise. Fire and leaves, you know.'], ['fern', 'Ooh, you\'re warm! Like the sun but grumpier!']], { flaris: 'enraged' },
    [['flaris', 'Stop watering me! You\'ll put me OUT!'], ['fern', 'You looked thirsty!']], { flaris: 'rattled' });
  P('fern', 'cryonyx',
    [['fern', 'You\'re so cold! Is it winter? Is THIS winter?'], ['cryonyx', '...Not yet.']], null,
    [['fern', 'My leaves are going crunchy...'], ['cryonyx', '*He slows, just slightly.*']], { fern: 'rattled' });
  P('fern', 'volt',
    [['volt', 'Hi-bye-sorry-gotta-go!'], ['fern', 'Wait! I didn\'t get to water you!']], null,
    [['fern', 'You\'re too fast to grow anything on!'], ['volt', 'That\'s the IDEA, sprout!']], { fern: 'focused' });
  P('fern', 'echo',
    [['echo', 'I can hear you growing. Did you know that? It\'s like a tiny creak.'], ['fern', 'REALLY? What does it sound like? Is it pretty?']], null,
    [['echo', 'Your roots go \'shh\' in the floor.'], ['fern', 'Shh! They\'re sneaking!']], null);
  P('fern', 'sikle',
    [['fern', 'Where did you go? You were right there!'], ['sikle', '...Behind you.'], ['fern', 'Ooh! Do it again!']], { sikle: 'rattled' },
    [['sikle', 'A blade should never be seen.'], ['fern', 'Then how do you find it in the morning?']], null);
  P('fern', 'rucket',
    [['rucket', 'Say hello to Gerald!'], ['fern', 'Hello, Gerald! Do you like water?'], ['rucket', '...No. No he does NOT.']], { rucket: 'rattled' },
    [['fern', 'Why does everything you have go BANG?'], ['rucket', 'Because "BLOOM" is taken, kid.']], null);
  P('fern', 'orbit',
    [['fern', 'You\'re floating! Are you a seed? Seeds float sometimes!'], ['orbit', 'I came down from the stars. A bit like a seed, maybe.']], null,
    [['orbit', 'Everything grows toward the light. Even you.'], ['fern', 'Especially me!']], null);
  P('fern', 'dimmi',
    [['dimmi', 'Want to make it interesting, sprout?'], ['fern', 'It IS interesting! Everything\'s interesting!']], { dimmi: 'rattled' },
    [['dimmi', 'Ten chips says you wilt first.'], ['fern', 'What\'s a chip? Can you plant it?']], null);
  P('fern', 'juko',
    [['fern', 'Your big glowy friend is SO tall! Does he need watering?'], ['juko', '...No.']], null,
    [['fern', '*Fern waters SOVEREIGN\'s foot anyway.*'], ['juko', '*SOVEREIGN looks down at its wet foot, then at Juko.*']], null);
  P('fern', 'marrow',
    [['marrow', 'Such a young little thing. Not a bone in your body.'], ['fern', 'Nope! Just stalk! Is that bad?']], null,
    [['marrow', 'Everything I take grows back. Like you.'], ['fern', 'We\'re the SAME! Hi, same!']], { marrow: 'rattled' });
  P('fern', 'shin',
    [['shin', 'Twenty years on a mountain, and I never once saw a flower fight.'], ['fern', 'You weren\'t looking hard enough!']], null,
    [['fern', 'You never waste anything! That\'s like a plant!'], ['shin', '...Perhaps.']], null);
  P('fern', 'valkyan',
    [['valkyan', 'A sapling? They\'re sending children now?'], ['fern', 'I\'m not a child! I\'m a FERN!']], { fern: 'enraged' },
    [['valkyan', 'From up there, the green looks like nothing.'], ['fern', 'Come down and look properly, then!']], null);
  P('fern', 'keni',
    [['keni', 'The sand will swallow you, little plant.'], ['fern', 'I can grow on sand! Probably! Let\'s find out!']], null,
    [['keni', 'My village was eaten by the desert.'], ['fern', '...Can I come and plant it? After?']], { keni: 'focused' });
  P('fern', 'spindle',
    [['spindle', 'Such lovely little limbs. You\'d look sweet on a string.'], ['fern', 'I grow on a STRING! Well, a stem! Same thing!']], null,
    [['spindle', 'Hold still, dear.'], ['fern', 'Plants are ALWAYS still! That\'s our trick!']], { spindle: 'rattled' });
  P('fern', 'maren',
    [['maren', 'Another little one who likes the water.'], ['fern', 'I LOVE the water! Can you make it rain?']], null,
    [['maren', 'Here, then.'], ['fern', '*Fern stands in the spray with her arms out, delighted, and forgets to block.*']], { fern: 'focused' });
  P('fern', 'null',
    [['null', 'Y0u w3re n0t in the l1st.'], ['fern', 'Neither were you! Hello, not-in-the-list!']], null,
    [['null', 'Wh4t if th3 game cl0ses and we\'re g0ne?'], ['fern', 'Then we grow back. That\'s what spring is for.']], { null: 'focused' });
  P('fern', 'zephra',
    [['zephra', 'Up here! Come up! The wind\'s lovely!'], ['fern', 'I can\'t! I\'ve got ROOTS!']], null,
    [['fern', 'Stop blowing my leaves off!'], ['zephra', 'They\'re dancing! Let them dance!']], { fern: 'rattled' });
  P('fern', 'sumi',
    [['sumi', 'Hold that pose. The light on your leaves is perfect.'], ['fern', '*Fern holds it so hard she wobbles.*']], null,
    [['sumi', 'I paint every champion.'], ['fern', 'Paint me green! I\'m green!']], null);
  P('fern', 'somni',
    [['fern', 'He\'s asleep! Is he winter-sleeping? Is it winter already?'], ['somni', '*Somni murmurs something about a meadow.*']], null,
    [['fern', 'Shh, everybody! He\'s dreaming about flowers!'], ['somni', '*Somni smiles in his sleep, and swings anyway.*']], null);
  P('fern', 'solis',
    [['fern', 'THE SUN! You\'re the actual sun! I\'ve wanted to meet you my WHOLE LIFE!'], ['solis', 'Your whole life?'], ['fern', 'Three weeks!']], null,
    [['solis', 'Grow, then. I am all the light you need.'], ['fern', '*Fern turns to face him without meaning to. Plants do that.*']], { fern: 'focused' });
  P('fern', 'kari',
    [['kari', '...I cut things like you every harvest.'], ['fern', 'Oh no.'], ['kari', 'Don\'t take it personally.']], { fern: 'rattled' },
    [['fern', 'You\'re from the terraces too! Grudu\'s terraces?'], ['kari', '...Next valley over. Hold still.']], null);
  P('fern', 'reva',
    [['reva', 'Sorry, sprout. I\'m a lumber kid. Nothing personal.'], ['fern', 'That\'s the SCARIEST thing anybody\'s said to me.']], { fern: 'rattled' },
    [['fern', 'Please don\'t cut me down!'], ['reva', 'I\'ll... I\'ll just trim you. A little.']], { reva: 'rattled' });
  P('fern', 'hush',
    [['hush', '*Hush mimes watering a flower. A real one comes up in front of him.*'], ['fern', 'HOW DID YOU DO THAT? Teach me!']], null,
    [['fern', 'Say something!'], ['hush', '*Hush mimes a wall between them. It is really there.*']], { fern: 'enraged' });
  P('fern', 'robyn',
    [['robyn', 'Hold still! I\'ll shoot the bud off your head! It\'s my best trick!'], ['fern', 'NO! That\'s MY HEAD!']], { fern: 'enraged' },
    [['robyn', 'Ta-da! *She bows.*'], ['fern', '*Fern bows back, because it seems polite.*']], null);
  P('fern', 'ringo',
    [['ringo', 'Everything I throw comes back.'], ['fern', 'Everything I PLANT comes back! Every spring!']], null,
    [['ringo', 'Catch!'], ['fern', '*Fern catches it, and tries to plant it.*']], null);
  P('fern', 'duko',
    [['fern', 'There\'s two of you! Did you get split? Like a cutting?'], ['duko', '...Nobody\'s ever put it like that.']], null,
    [['fern', 'Cuttings grow into two whole plants! It\'s okay!'], ['duko', '*The reflection stops, just for a moment.*']], { duko: 'focused' });
  P('fern', 'bragg',
    [['bragg', 'I grew a pumpkin the size of a HOUSE, once.'], ['fern', 'WOW! Can I see it? Where is it?'], ['bragg', 'Ah. Well.']], { bragg: 'rattled' },
    [['bragg', 'And it had a SMALLER house INSIDE it!'], ['fern', 'I believe you!'], ['bragg', '*Bragg grows a full foot, from sheer gratitude.*']], null);
  P('fern', 'tempo',
    [['tempo', 'You have no strategy at all, do you?'], ['fern', 'I have a watering can!']], { tempo: 'rattled' },
    [['tempo', 'Every plant you put down is a piece on the board.'], ['fern', 'They\'re not pieces! They\'re my FRIENDS!']], null);
  P('fern', 'giz',
    [['giz', 'Flower on your lapel? Go on, smell it!'], ['fern', 'I AM the flower!'], ['giz', '...Huh.']], { giz: 'rattled' },
    [['fern', 'You never stop smiling!'], ['giz', 'Neither do you, sprout. One of us is faking it.']], null);
  P('fern', 'superior',
    [['superior', 'Fear not, little citizen! I shall rescue you from this terrible fight!'], ['fern', 'But I\'m IN the fight! I\'m winning it!']], { superior: 'enraged' },
    [['superior', 'Stop resisting rescue!'], ['fern', 'Stop resisting WATERING!']], null);
  P('fern', 'nyx',
    [['nyx', 'You grow toward the light. I grow away from it.'], ['fern', 'That sounds lonely. Do you want a flower?']], { nyx: 'rattled' },
    [['fern', 'You don\'t have a shadow!'], ['nyx', 'I AM one.'], ['fern', 'Then stand next to me! I\'ll be your plant!']], null);
  P('fern', 'rumble',
    [['rumble', 'HELLO!'], ['fern', 'HELLO!'], ['rumble', '...I LIKE YOU!']], null,
    [['rumble', 'Wait for it... wait for it...'], ['fern', 'I can wait! I\'m good at waiting! Plants are always waiting!']], { rumble: 'focused' });
  // ---- Vesper ----
  P('vesper', 'echo',
    [['echo', '...it\'s you. The one who sang back.'], ['vesper', 'you heard me. from all the way over there.'], ['echo', 'I hear everything.'], ['vesper', '...me too.']], null,
    [['echo', 'Your heart sounds like mine.'], ['vesper', 'i know. i\'ve been listening to it all fight.']], { echo: 'focused', vesper: 'focused' });
  P('vesper', 'fern',
    [['fern', 'You\'re upside down! Are you okay? Are you a fruit?'], ['vesper', '...no. i\'m a bat.']], null,
    [['vesper', 'you creak when you grow. it\'s nice.'], ['fern', 'Everybody keeps SAYING that!']], null);
  P('vesper', 'flaris',
    [['flaris', 'Come down and fight properly!'], ['vesper', 'you\'re very loud. inside as well as out.']], { flaris: 'enraged' },
    [['flaris', 'I\'ll light this whole place up!'], ['vesper', 'i don\'t need the light. you do.']], null);
  P('vesper', 'cryonyx',
    [['vesper', '...your heart barely beats.'], ['cryonyx', '...'], ['vesper', 'but there\'s two of them.']], { cryonyx: 'rattled' },
    [['vesper', 'shh. i\'m listening to the other one.'], ['cryonyx', '*The cold in the arena deepens.*']], { cryonyx: 'enraged' });
  P('vesper', 'volt',
    [['volt', 'Bet you can\'t catch me, bat-boy!'], ['vesper', 'i don\'t have to see you. i can hear where you\'re going to be.']], { volt: 'rattled' },
    [['volt', 'HOW are you keeping up?!'], ['vesper', 'your feet are very loud.']], null);
  P('vesper', 'grudu',
    [['grudu', 'You live in a cave. The mountain says you are a good tenant.'], ['vesper', '...tell it thank you.']], null,
    [['vesper', 'you hum. inside. like a hill.'], ['grudu', 'I am told I do.']], null);
  P('vesper', 'sikle',
    [['sikle', 'You will not see me coming.'], ['vesper', 'i never see anything coming. i hear it.']], { sikle: 'rattled' },
    [['vesper', 'your afterimage doesn\'t breathe. you do.'], ['sikle', '*Sikle holds his breath.*']], null);
  P('vesper', 'rucket',
    [['rucket', 'GERALD! SAY HI!'], ['vesper', '*Vesper folds his ears flat and hisses.*']], { vesper: 'enraged' },
    [['vesper', 'please. stop. making. that. noise.'], ['rucket', 'Never!']], { vesper: 'enraged' });
  P('vesper', 'orbit',
    [['orbit', 'You hang down. I float up. Between us we cover it.'], ['vesper', '...i like that.']], null,
    [['vesper', 'you don\'t make any sound when you move.'], ['orbit', 'Nothing up there does.']], null);
  P('vesper', 'dimmi',
    [['dimmi', 'Let\'s play a hand.'], ['vesper', 'your heart skips when you bluff.'], ['dimmi', '...Well, that\'s just cheating.']], { dimmi: 'rattled' },
    [['dimmi', 'All in.'], ['vesper', 'skip. skip.']], { dimmi: 'enraged' });
  P('vesper', 'juko',
    [['vesper', 'your big one doesn\'t have a heartbeat.'], ['juko', '...No.'], ['vesper', 'but it\'s listening too.']], null,
    [['vesper', 'it\'s very quiet, standing next to you.'], ['juko', '*SOVEREIGN tilts its head at the bat.*']], null);
  P('vesper', 'marrow',
    [['marrow', 'Such hollow little bones. Like a bird\'s.'], ['vesper', 'yours creak when you pull them out.']], null,
    [['marrow', 'You can hear that?'], ['vesper', 'i hear all of it. i wish i couldn\'t.']], { marrow: 'focused' });
  P('vesper', 'shin',
    [['shin', 'A fighter who listens. Good.'], ['vesper', 'you\'re very quiet inside. how?'], ['shin', 'Twenty years.']], null,
    [['vesper', 'i can\'t hear you coming.'], ['shin', 'Then you are learning.']], { vesper: 'rattled' });
  P('vesper', 'valkyan',
    [['valkyan', 'Another flier. Feathers or leather?'], ['vesper', '...leather.'], ['valkyan', 'Shame.']], null,
    [['vesper', 'your wings are loud.'], ['valkyan', 'Yours are a cheap umbrella.']], { vesper: 'enraged' });
  P('vesper', 'keni',
    [['keni', 'The sand muffles everything. You\'ll hear nothing in it.'], ['vesper', '...that sounds lovely.']], { keni: 'rattled' },
    [['vesper', 'there\'s sand in my ears now. thank you.'], ['keni', 'That wasn\'t the plan.']], null);
  P('vesper', 'spindle',
    [['spindle', 'You hang so prettily. Just like I used to.'], ['vesper', 'i don\'t need strings. just feet.']], null,
    [['vesper', 'you creak. like an old stage.'], ['spindle', 'Ninety years, dear. Everything creaks.']], null);
  P('vesper', 'maren',
    [['maren', 'Caves by the sea are full of your kind.'], ['vesper', 'the sea\'s too loud. it never stops talking.']], null,
    [['maren', 'Listen to the tide.'], ['vesper', 'i\'ve been listening. it\'s lonely.'], ['maren', '...It is, sometimes.']], { maren: 'focused' });
  P('vesper', 'null',
    [['vesper', 'you don\'t have a heartbeat. you have a... tick.'], ['null', 'Is th4t b4d?']], null,
    [['vesper', 'you skip. like a scratched record.'], ['null', 'Ev3ryone says that.']], { null: 'rattled' });
  P('vesper', 'zephra',
    [['zephra', 'A fellow flyer! Race you to the roof!'], ['vesper', 'i live on the roof.']], null,
    [['zephra', 'Can you even glide in this?'], ['vesper', 'i don\'t glide. i flap. it\'s different.']], null);
  P('vesper', 'sumi',
    [['sumi', 'Hang still. I\'ll paint you the right way up.'], ['vesper', '...this is the right way up.']], null,
    [['vesper', 'your brush is very quiet.'], ['sumi', 'The good ones always are.']], null);
  P('vesper', 'somni',
    [['vesper', 'he\'s asleep. his heart\'s so slow.'], ['somni', '*Somni turns over in his sleep and swings at the ceiling.*']], null,
    [['vesper', 'i sleep upside down too. it helps.'], ['somni', '*Somni snores, approvingly.*']], null);
  P('vesper', 'solis',
    [['solis', 'Creature of the night. Step into the noon.'], ['vesper', 'no thank you.']], { solis: 'rattled' },
    [['solis', 'Nothing hides from the sun.'], ['vesper', 'i\'ve done it every day of my life.']], { solis: 'enraged' });
  P('vesper', 'kari',
    [['kari', 'Bats are good for the fields. They eat the bugs.'], ['vesper', '...thank you?']], null,
    [['vesper', 'your chain jingles.'], ['kari', 'Only for you, apparently.']], null);
  P('vesper', 'reva',
    [['reva', 'Sorry in advance. It\'s a CHAINSAW.'], ['vesper', '*Vesper flattens his ears and hides behind his wings.*']], { vesper: 'rattled' },
    [['vesper', 'turn. it. off.'], ['reva', 'It doesn\'t HAVE an off! I made sure!']], { vesper: 'enraged' });
  P('vesper', 'hush',
    [['hush', '*Hush mimes a finger to his lips.*'], ['vesper', '...thank you. finally.']], null,
    [['vesper', 'you\'re the only quiet person here.'], ['hush', '*Hush bows, silently.*']], { vesper: 'focused' });
  P('vesper', 'robyn',
    [['robyn', 'Ooh, a moving target! My favourite!'], ['vesper', 'your bowstring sings before you let go.']], { robyn: 'rattled' },
    [['robyn', 'Hold still for this one!'], ['vesper', 'twang.'], ['robyn', '...Stop doing that!']], { robyn: 'enraged' });
  P('vesper', 'ringo',
    [['ringo', 'Everything comes back to me.'], ['vesper', 'everything comes back to me too. that\'s how i see.']], null,
    [['ringo', 'Catch!'], ['vesper', 'i heard it leave your hand.']], null);
  P('vesper', 'duko',
    [['vesper', 'two heartbeats. one of them is backwards.'], ['duko', 'You can HEAR that?']], { duko: 'rattled' },
    [['vesper', 'they\'re arguing.'], ['duko', 'They always are.']], null);
  P('vesper', 'bragg',
    [['bragg', 'I once fought a bat as big as a barn!'], ['vesper', 'your heart sped up when you said that.'], ['bragg', '...Barn-ish.']], { bragg: 'rattled' },
    [['bragg', 'And I won!'], ['vesper', 'skip.']], { bragg: 'rattled' });
  P('vesper', 'tempo',
    [['tempo', 'I\'ve already calculated where you\'ll be.'], ['vesper', 'i can hear you counting.']], { tempo: 'rattled' },
    [['tempo', 'Check.'], ['vesper', 'your pulse says you\'re not sure.']], { tempo: 'enraged' });
  P('vesper', 'giz',
    [['giz', 'Knock knock!'], ['vesper', 'i heard you coming three rooms ago.'], ['giz', 'That\'s not how the joke goes!']], { giz: 'enraged' },
    [['vesper', 'your heart doesn\'t laugh when you do.'], ['giz', '*For a second, the smile flickers.*']], { giz: 'rattled' });
  P('vesper', 'superior',
    [['superior', 'A vampire! Fear not, citizens, I shall deal with it!'], ['vesper', 'i\'m a bat. i eat fruit.']], null,
    [['superior', 'I can hear a cry for help from across the planet!'], ['vesper', 'you can\'t. i can. you\'re lying.']], { superior: 'enraged' });
  P('vesper', 'nyx',
    [['nyx', 'You see in the dark too?'], ['vesper', 'i don\'t see. i listen. you\'re very loud for a shadow.']], { nyx: 'rattled' },
    [['nyx', 'Lights out.'], ['vesper', 'that doesn\'t do anything to me.']], { nyx: 'enraged' });
  P('vesper', 'rumble',
    [['rumble', 'HELLO!'], ['vesper', '*Vesper falls off the ceiling.*']], { vesper: 'rattled' },
    [['vesper', 'i heard that one before you did it.'], ['rumble', 'NOBODY hears it before I do it!'], ['vesper', 'i do.']], { rumble: 'enraged' });
  // ---- TechMaster ----
  P('techmaster', 'flaris',
    [['flaris', 'Hey! Are you the guy who keeps cutting the final off for a sunset?!'], ['techmaster', 'Eleven seconds. You were losing anyway.']], { flaris: 'enraged' },
    [['flaris', 'Give it back! That was MY move!'], ['techmaster', 'Yours is still there. I just have one too.']], { flaris: 'enraged' });
  P('techmaster', 'cryonyx',
    [['techmaster', 'Nothing to say, Cryonyx? Good. You\'re easier to record.'], ['cryonyx', '...']], null,
    [['techmaster', '*His visor plays back a clip of Cryonyx, on mute.*'], ['cryonyx', '*Cryonyx cuts the air right where the picture is.*']], { cryonyx: 'focused' });
  P('techmaster', 'volt',
    [['volt', 'Hey-hey, signal guy! Bet you can\'t keep up!'], ['techmaster', 'I don\'t need to keep up. I\'ll pause you.']], { volt: 'enraged' },
    [['volt', 'Did you just PAUSE me?! Nobody pauses me!'], ['techmaster', 'Frame by frame, you\'re very slow.']], { volt: 'rattled' });
  P('techmaster', 'grudu',
    [['grudu', 'The mountain does not have a television.'], ['techmaster', 'Everything has a television. It just isn\'t switched on.']], null,
    [['grudu', 'You speak like a radio with nobody behind it.'], ['techmaster', '...The mountain\'s very perceptive.']], null);
  P('techmaster', 'echo',
    [['echo', 'You\'re so LOUD. Not you. The signal. It hums.'], ['techmaster', 'Sixty hertz. Sorry. I can\'t turn it down.']], { echo: 'rattled' },
    [['echo', 'There\'s no heartbeat in there. Nothing at all.'], ['techmaster', 'No. There isn\'t.']], { echo: 'rattled' });
  P('techmaster', 'sikle',
    [['techmaster', 'I slowed you down to one frame a second, Sikle. You were still a blur.'], ['sikle', 'Good.']], null,
    [['techmaster', '*He rewinds. Sikle is a red smear. He rewinds again. Still a smear.*'], ['sikle', 'Don\'t blink. Not even on tape.']], { sikle: 'focused' });
  P('techmaster', 'rucket',
    [['techmaster', 'You fired every gun you own into the air at once, Rucket. You knocked my satellite down.'], ['rucket', 'GERALD! We got a SATELLITE!']], null,
    [['rucket', 'You gonna steal Gerald? NOBODY steals Gerald!'], ['techmaster', 'I don\'t want Gerald. I just want what Gerald does.']], { rucket: 'enraged' });
  P('techmaster', 'orbit',
    [['orbit', 'Are you from up there too? You sound like a satellite.'], ['techmaster', 'I\'ve borrowed a few.']], null,
    [['orbit', 'Where does the signal go, after?'], ['techmaster', 'Out. Forever. Somebody a long way off is watching this.']], null);
  P('techmaster', 'dimmi',
    [['dimmi', 'Fifty chips says I can tell what you\'re thinking.'], ['techmaster', 'There\'s nobody in here to think it.']], { dimmi: 'rattled' },
    [['dimmi', 'No tell, no face, no pulse. I hate this table.'], ['techmaster', 'The house always wins. I\'m the house.']], { dimmi: 'rattled' });
  P('techmaster', 'juko',
    [['juko', '...'], ['techmaster', '...'], ['juko', '*SOVEREIGN leans in to look at the empty space behind the visor, and leans back out.*']], null,
    [['techmaster', 'Nice giant. Does it come in widescreen?'], ['juko', '...No.']], null);
  P('techmaster', 'marrow',
    [['marrow', 'Good evening. I would dearly love to see your skeleton.'], ['techmaster', 'So would I.']], null,
    [['marrow', 'Extraordinary. There\'s nothing in there to set. Not one bone.'], ['techmaster', 'Please don\'t poke the visor.']], { marrow: 'focused' });
  P('techmaster', 'shin',
    [['shin', '*He bows.*'], ['techmaster', '*TechMaster bows back, half a second later, exactly the same.*']], null,
    [['techmaster', 'Twenty years on a mountain. I copied it in one second.'], ['shin', 'You copied the shape. Not the twenty years.']], { techmaster: 'rattled' });
  P('techmaster', 'valkyan',
    [['valkyan', 'Let\'s see what you\'re made of.'], ['techmaster', 'Static, mostly.']], null,
    [['valkyan', 'I\'ve flown over every battlefield there is. Never one on a screen.'], ['techmaster', 'Every battlefield\'s on a screen now.']], null);
  P('techmaster', 'keni',
    [['keni', 'You look like the telly we had before the sand ate it.'], ['techmaster', 'Did it get good reception?'], ['keni', '...It got sand.']], null,
    [['keni', 'Get out of my head! It\'s full enough already!'], ['techmaster', 'Plenty of room in mine.']], { keni: 'enraged' });
  P('techmaster', 'spindle',
    [['spindle', '*A string creaks.* Another puppet. How sweet.'], ['techmaster', 'I don\'t have strings. I have a signal. It goes further.']], { spindle: 'focused' },
    [['spindle', 'And whose hand is on YOUR remote, little set?'], ['techmaster', '...Nobody\'s.']], { techmaster: 'rattled' });
  P('techmaster', 'maren',
    [['maren', 'Hope you\'re waterproof.'], ['techmaster', 'There\'s nothing in here to short out.']], null,
    [['maren', 'I saw you once, in the lighthouse lamp. A sunset, at three in the morning.'], ['techmaster', 'You were the only one awake. That one was for you.']], null);
  P('techmaster', 'null',
    [['null', 'You\'re a broadcast? So you\'re sort of... not finished either?'], ['techmaster', 'I\'m finished. I\'m just not anybody.']], { null: 'rattled' },
    [['null', 'Please don\'t copy me. I\'m already a copy.'], ['techmaster', 'Then I\'ll take the copy of the copy.']], { null: 'rattled' });
  P('techmaster', 'zephra',
    [['zephra', 'Ooh, rabbit ears! Do they pick up wind?'], ['techmaster', 'Everything picks up wind, up where you live.']], null,
    [['zephra', 'Hey! That was my gust! Get your own!'], ['techmaster', 'I just did.']], { zephra: 'enraged' });
  P('techmaster', 'sumi',
    [['sumi', '*He bows.* I\'ve painted you before. A purple smudge, on every screen.'], ['techmaster', 'That\'s a very accurate portrait.']], null,
    [['sumi', 'There\'s nothing behind the visor to paint.'], ['techmaster', 'Paint the visor. That\'s all anyone ever sees.']], { sumi: 'rattled' });
  P('techmaster', 'somni',
    [['somni', '*Snore.*'], ['techmaster', '*TechMaster turns the volume down on him. It doesn\'t help.*']], null,
    [['somni', 'Mmh... the telly\'s still on... turn the telly off...'], ['techmaster', '*For the first time in years, somebody has asked him to switch off. He very nearly does.*']], { techmaster: 'rattled' });
  P('techmaster', 'solis',
    [['solis', 'GOOD MORNING! Ah, you\'re the sunset chap!'], ['techmaster', 'And you\'re the sunrise. We work opposite shifts.']], null,
    [['solis', 'Is it true you show everybody a sunset? Lovely! Can I watch?'], ['techmaster', '...You\'re the first person who ever asked.']], { techmaster: 'focused' });
  P('techmaster', 'kari',
    [['kari', '*She tips her hat.* We don\'t get a signal out on the terraces.'], ['techmaster', 'You do now.']], null,
    [['kari', 'Give me my hook back.'], ['techmaster', 'Borrowed. Returned in the same condition.']], { kari: 'focused' });
  P('techmaster', 'reva',
    [['reva', 'Ooh-ooh, can you get the racing? Can you get it in my ARM?!'], ['techmaster', 'Your arm is a two-stroke engine. It doesn\'t get channels.']], null,
    [['reva', 'HEY! That\'s MY saw! You haven\'t even got the arm for it!'], ['techmaster', 'I haven\'t got the arms for anything. It works anyway.']], { reva: 'enraged' });
  P('techmaster', 'hush',
    [['hush', '*Hush mimes an old television, and fiddles with the aerial.*'], ['techmaster', '*The picture on TechMaster\'s visor gets clearer.*']], null,
    [['techmaster', 'Twenty years without a word. I could put you on every screen in the world.'], ['hush', '*Hush shakes his head, and puts a finger to his lips.*']], null);
  P('techmaster', 'robyn',
    [['robyn', 'Ladies and gentlemen... oh! Are we on the telly?!'], ['techmaster', 'You\'re always on the telly. I just changed which one.']], null,
    [['robyn', 'You stole my trick shot! And you didn\'t even take a bow!'], ['techmaster', '*TechMaster takes a bow. It\'s a perfect copy of hers.*']], { robyn: 'enraged' });
  P('techmaster', 'ringo',
    [['ringo', 'Roll up, roll up! Watch the rings, not the hands!'], ['techmaster', 'I watch the replay. In slow motion.']], { ringo: 'focused' },
    [['ringo', 'Everything I throw comes back to me.'], ['techmaster', 'Everything you throw comes to me first.']], null);
  P('techmaster', 'duko',
    [['duko', '*The Other stares into TechMaster\'s visor. The reflection stares back, the right way round.*'], ['techmaster', 'Two of you. Two channels. Easy.']], null,
    [['duko', 'Which one of us are you copying?'], ['techmaster', 'Both, at once. It\'s called stereo.']], { duko: 'rattled' });
  P('techmaster', 'bragg',
    [['bragg', 'I\'ve been on the telly, you know. Every channel. All at once.'], ['techmaster', 'No you haven\'t. I\'d have seen it.']], { bragg: 'enraged' },
    [['bragg', 'When I win, I\'m getting my OWN channel!'], ['techmaster', 'I\'ll put you on at four in the morning.']], { bragg: 'enraged' });
  P('techmaster', 'tempo',
    [['tempo', 'I\'ve already seen how this ends.'], ['techmaster', 'So have I. I recorded it. Want to watch?']], { tempo: 'focused' },
    [['tempo', 'You can\'t plan against a player who plays your own moves.'], ['techmaster', 'Then stop moving.']], { tempo: 'rattled' });
  P('techmaster', 'giz',
    [['giz', 'Hiya! You\'re the telly! I love the telly! I\'ve been on it!'], ['techmaster', '...That was a public information film. About clowns.']], null,
    [['giz', 'Change the channel! Change the channel! Change the channel!'], ['techmaster', '*Every channel he flicks to has Giz on it, smiling.*']], { techmaster: 'rattled' });
  P('techmaster', 'superior',
    [['superior', 'FEAR NOT, CITIZEN! This is an EMERGENCY BROADCAST!'], ['techmaster', 'We interrupt this broadcast.']], { superior: 'enraged' },
    [['superior', 'How DARE you cut away from my hero shot!'], ['techmaster', 'The ratings were down.']], { superior: 'enraged' });
  P('techmaster', 'nyx',
    [['nyx', 'Evening. You\'re hollow too. I like you already.'], ['techmaster', 'A shadow with nobody behind it. A signal with nobody behind it.']], null,
    [['nyx', 'So who\'s watching, when nobody\'s home?'], ['techmaster', 'Everybody else.']], null);
  P('techmaster', 'rumble',
    [['rumble', 'IS THIS THING ON?! IS THIS THING ON?!'], ['techmaster', '*TechMaster turns the volume all the way down. It is still very loud.*']], { rumble: 'enraged' },
    [['rumble', 'STOP TURNING ME DOWN!'], ['techmaster', 'You\'re clipping. You\'ve been clipping all match.']], { rumble: 'enraged' });
  P('techmaster', 'fern',
    [['fern', 'Oh! Your head is see-through! Can I grow something in it?'], ['techmaster', '...Nobody\'s ever asked that.']], null,
    [['fern', 'Is the sunset in there real? Do plants grow under it?'], ['techmaster', 'It\'s only a picture. ...Maybe a small one would.']], { techmaster: 'focused' });
  P('techmaster', 'vesper',
    [['vesper', '...you hum. very quietly. sixty times a second.'], ['techmaster', 'You can hear that?'], ['vesper', 'i can hear everything. there\'s nothing in there but the hum.']], { techmaster: 'rattled' },
    [['techmaster', 'I\'ve broadcast on every channel there is. Nobody ever listened back.'], ['vesper', '...i\'m listening.']], null);
  // ---- Shutter ----
  P('shutter', 'flaris',
    [['shutter', 'Flaris! Big fan! Do the fist thing, the fire one! Hold it there, HOLD IT—'], ['flaris', 'I can\'t just HOLD it, it\'s fire! It goes!']], null,
    [['flaris', 'Stop taking pictures and FIGHT me!'], ['shutter', 'I\'m doing both! Chin up! Angrier! PERFECT!']], { flaris: 'enraged' });
  P('shutter', 'cryonyx',
    [['shutter', 'You\'re the easiest man in the whole bracket to photograph. You never move.'], ['cryonyx', '...'], ['shutter', 'See? Gorgeous.']], null,
    [['shutter', 'Eleven years I\'ve shot you, and you\'ve never once looked at the lens.'], ['cryonyx', '*He looks at the lens. She nearly drops the camera.*']], { shutter: 'rattled' });
  P('shutter', 'volt',
    [['volt', 'Heyheyhey PRESS! You want a shot? Over here! Here! Now here! Now HERE!'], ['shutter', 'You\'re worse than Sikle. At least Sikle doesn\'t WAVE.']], null,
    [['shutter', 'I\'ve got two hundred photos of you, Volt. Every one of them is a yellow line.'], ['volt', 'That\'s my GOOD side!']], { shutter: 'enraged' });
  P('shutter', 'grudu',
    [['grudu', 'You may take your picture. I will stand very still. I am good at it.'], ['shutter', '...You\'re the nicest person I\'ve ever met. Chin a little to the left.']], null,
    [['shutter', 'Oh, the light on the stone. Don\'t move. Don\'t you DARE move.'], ['grudu', '*He does not move. A rock comes up through the floor under her instead.*']], null);
  P('shutter', 'echo',
    [['echo', 'Your camera clicks so loud. Every time. Like a little heartbeat.'], ['shutter', 'It\'s a shutter. That\'s my name. ...Wait, you can hear it from the PIT?']], null,
    [['echo', 'And your heart jumps every single time you press it.'], ['shutter', 'Okay, that\'s private, that\'s off the record, STOP listening.']], { shutter: 'rattled' });
  P('shutter', 'sikle',
    [['shutter', 'Eleven years. Four thousand photos. Every single one of them is a red smear.'], ['sikle', 'Then you have four thousand photos of me.'], ['shutter', 'I want ONE. Of YOU. Standing STILL.']], { shutter: 'enraged' },
    [['sikle', '*For half a heartbeat, Sikle stops dead, right in front of her lens.*'], ['shutter', '...I forgot to press it. I FORGOT TO PRESS IT.']], { shutter: 'rattled' });
  P('shutter', 'rucket',
    [['rucket', 'PRESS! Get one of me and Gerald! Gerald, SMILE!'], ['shutter', 'Which one\'s Gerald? ...The minigun. Of course it\'s the minigun.']], null,
    [['rucket', 'Did you get the explosion? Did you get it? Want me to do it again?'], ['shutter', 'Do it again. Do it AGAIN. Slower!']], { rucket: 'focused' });
  P('shutter', 'orbit',
    [['shutter', 'How am I supposed to frame you? You\'re upside down.'], ['orbit', 'Am I? It all looks the same from up here.']], null,
    [['orbit', 'Your flash is like a little star. A very rude one.'], ['shutter', 'Come down here and say that.'], ['orbit', 'No, thank you.']], { shutter: 'enraged' });
  P('shutter', 'dimmi',
    [['dimmi', 'Ten chips says your next shot comes out blurry.'], ['shutter', 'Twenty says I get your tell on film.']], null,
    [['shutter', 'There! Left eyebrow! You twitch it right before you bluff!'], ['dimmi', '...Burn that negative.']], { dimmi: 'rattled' });
  P('shutter', 'juko',
    [['shutter', 'Can I get one of the big glowy one? Is it okay if I ask it? Does it pose?'], ['juko', '...'], ['juko', '*SOVEREIGN strikes a pose. Juko sighs.*']], null,
    [['shutter', 'It keeps stepping in front of you! I can\'t get one clean shot of YOU!'], ['juko', 'That is the point.']], null);
  P('shutter', 'marrow',
    [['marrow', 'You\'ll want my good side. I have spares.'], ['shutter', 'Did you just take your arm off? Do that again. Do that AGAIN.']], null,
    [['shutter', 'Nobody at the paper is ever going to believe this.'], ['marrow', 'Nobody ever does. Hold still, your wrist is out.']], null);
  P('shutter', 'shin',
    [['shutter', 'No glow, no fire, no weapon. You\'re the hardest thing to photograph in the whole tournament.'], ['shin', 'Then put the camera down.']], null,
    [['shin', '*Shin stops a kick an inch from her lens.*'], ['shutter', '...Okay. Okay, THAT was a picture.']], { shutter: 'focused' });
  P('shutter', 'valkyan',
    [['valkyan', 'I have seen a lot of soldiers with cameras. They all took the same picture. The sky, burning.'], ['shutter', 'I\'m not a war photographer. I do sport. ...This is sport, right?']], null,
    [['shutter', 'Wings out! Wider! The red behind you is UNREAL!'], ['valkyan', 'You are standing where I land.']], null);
  P('shutter', 'keni',
    [['keni', 'Careful. Sand gets in the gears of those things.'], ['shutter', 'Don\'t you dare. This camera\'s older than you are.']], null,
    [['keni', '*A thin trickle of sand starts creeping towards her camera.*'], ['shutter', 'THAT\'S IT. You\'re getting the ugly photo.']], { shutter: 'enraged' });
  P('shutter', 'solis',
    [['solis', 'Don\'t shoot into the sun. You\'ll get nothing but white.'], ['shutter', 'Thank you! FINALLY! Somebody in this bracket who understands LIGHT!']], null,
    [['shutter', 'Golden hour, all day long. Do you know how rare you are?'], ['solis', 'I always know exactly what time it is.']], null);
  P('shutter', 'kari',
    [['kari', 'If you\'re going to stand that close, keep your head down. The chain doesn\'t care who\'s got a camera.'], ['shutter', 'The chain\'s the best part! Swing it again, I want the arc!']], null,
    [['kari', 'Did you just ask me to do that slower?'], ['shutter', 'Little slower. ...Little more. Lovely.']], { kari: 'enraged' });
  P('shutter', 'reva',
    [['reva', 'You want a photo? It\'s a chainsaw. It\'s loud. It\'s orange. Go.'], ['shutter', 'Oh, I LOVE you.']], null,
    [['shutter', 'Rev it! Rev it again! The SPARKS!'], ['reva', 'You\'re the first person who\'s ever asked me to do it MORE.']], { reva: 'focused' });
  P('shutter', 'robyn',
    [['robyn', 'One shot each. Yours makes a click. Mine makes a hole.'], ['shutter', 'Mine makes the front page.']], null,
    [['robyn', 'You\'re quick with that thing. Nearly as quick as a bowstring.'], ['shutter', 'Nearly? I can catch an apple in midair. Watch.'], ['robyn', '*Robyn watches. It is a very good photo of an apple.*']], null);
  P('shutter', 'ringo',
    [['ringo', 'Catch!'], ['shutter', '*She catches the ring with one hand and takes his picture with the other.*'], ['ringo', '...Oh, you\'re good.']], null,
    [['shutter', 'Eight rings in the air! Hold it! I\'ve nearly got all eight in frame!'], ['ringo', 'I never drop anything. But I do get tired.']], null);
  P('shutter', 'giz',
    [['giz', 'Say CHEESE!'], ['shutter', 'That\'s MY line. ...Why have you got a camera? Why is it SQUIRTING?']], { shutter: 'enraged' },
    [['shutter', 'Every photo I take of you, you\'re looking straight down the lens. How?'], ['giz', '*He keeps smiling. He is smiling in every single one.*']], { shutter: 'rattled' });
  P('shutter', 'spindle',
    [['spindle', 'Ninety years on stage, and nobody ever took my picture. They were all looking at the hero.'], ['shutter', 'Well, I\'m looking at you. Strings and all. Chin up.']], null,
    [['spindle', 'Is this... is this one for the paper?'], ['shutter', 'Page three. You\'ve earned page three.']], { spindle: 'focused' });
  P('shutter', 'maren',
    [['maren', 'Careful, you\'re standing on a wet floor. Well. It\'s about to be.'], ['shutter', 'Waves! Do the wave thing! It\'s a waterproof lens, go wild!']], null,
    [['shutter', 'It\'s not waterproof. It\'s NOT waterproof. The man in the shop LIED.'], ['maren', '*Maren looks at the dripping camera, and winces.*']], { shutter: 'enraged' });
  P('shutter', 'null',
    [['shutter', 'Every picture I take of you comes out as a different fighter.'], ['null', 'Oh. Which one did I come out as? ...Can I see?']], null,
    [['null', '*NULL skips a frame. In the next photo, he\'s already standing behind her.*'], ['shutter', '...I\'m not printing that one.']], { shutter: 'rattled' });
  P('shutter', 'zephra',
    [['zephra', 'Get one of the kites! The orange one! It\'s new!'], ['shutter', 'Got it. And the blue one. And you falling off the cliff in the back.']], null,
    [['shutter', 'You were upside down in that last one, and SMILING.'], ['zephra', 'Best way to fly!']], null);
  P('shutter', 'sumi',
    [['sumi', 'You sat three rows below me for years, with a camera in your lap. I painted you once.'], ['shutter', 'You painted ME? I want to see it. I want to see it RIGHT NOW.']], null,
    [['shutter', 'Paint\'s too slow. You\'ll miss everything.'], ['sumi', 'You took four thousand photos, and you missed everything, didn\'t you?']], { shutter: 'enraged' });
  P('shutter', 'somni',
    [['shutter', 'He\'s ASLEEP. The best pose in the whole bracket, and he\'s asleep.'], ['somni', '*Snore.* ...cheese... *Snore.*']], null,
    [['shutter', 'You walk straight through the flash. Not even a flinch.'], ['somni', 'Mmh... turn the big light off... it\'s not morning yet...']], null);
  P('shutter', 'hush',
    [['hush', '*Hush mimes holding up a camera, and takes Shutter\'s picture.*'], ['shutter', '...Did it come out?'], ['hush', '*He mimes shaking a polaroid, looks at it, and gives her a slow thumbs up.*']], null,
    [['shutter', 'You\'re the only one in this whole tournament who can hold a pose.'], ['hush', '*He holds the pose. He holds it for a very, very long time.*']], null);
  P('shutter', 'duko',
    [['shutter', 'Both of you! Together! Closer! ...Why is the other one only in the mirror?'], ['duko', 'Check the photo.']], null,
    [['shutter', '...There\'s somebody standing next to you in every picture.'], ['duko', 'There always is.']], { shutter: 'rattled' });
  P('shutter', 'bragg',
    [['bragg', 'The paper, huh? I\'ve been on the front page eleven times. Had to ask them to stop.'], ['shutter', 'I WORK for the paper. You have never once been on the front page.']], { bragg: 'enraged' },
    [['bragg', 'Get my good side! Get both of them!'], ['shutter', 'You don\'t fit in the frame any more. You did a minute ago.']], null);
  P('shutter', 'tempo',
    [['tempo', 'You\'ll take your next shot from the left, at the halfway mark. I\'ve already moved.'], ['shutter', 'Then I\'ll take one of wherever you moved TO.']], null,
    [['shutter', 'Got you! Mid-thought! You look WORRIED!'], ['tempo', 'I do not look worried. Develop it again.']], { tempo: 'rattled' });
  P('shutter', 'superior',
    [['superior', 'Get my best angle, citizen. The public deserves it.'], ['shutter', 'I\'ll get the angle where you knocked over the hot dog stand, actually.']], { superior: 'enraged' },
    [['superior', 'That photo will NOT be printed.'], ['shutter', 'You can\'t save anybody from a story.']], null);
  P('shutter', 'nyx',
    [['nyx', 'Go on, take one. Shadows never come out.'], ['shutter', 'You look like Cryonyx with the lights off.']], null,
    [['shutter', 'Every negative of you is just black. Solid black.'], ['nyx', 'Told you. Nobody home.']], { shutter: 'rattled' });
  P('shutter', 'rumble',
    [['rumble', 'SAY CHEESE?! I\'LL SAY CHEESE! CHEEEEESE!!'], ['shutter', 'You came out after the flash. Again. Light first, then you.']], { rumble: 'enraged' },
    [['rumble', 'I KNOW I\'M LATE! I\'M ALWAYS LATE!'], ['shutter', 'Sound never makes it into the picture. Sorry, pal.']], { rumble: 'enraged' });
  P('shutter', 'fern',
    [['fern', 'Ooh! Can I see? Can I see the picture? Is it me?'], ['shutter', 'It\'s you! Look, you\'re blooming in it!']], null,
    [['fern', 'Will you take one of the valley? Grudu says it\'s all green now.'], ['shutter', 'After this. Promise. The best light\'s in the morning.']], null);
  P('shutter', 'vesper',
    [['vesper', '...too bright. your little sun hurts.'], ['shutter', 'One flash. Just one. You live in a cave, nobody\'s EVER got you on film.']], null,
    [['shutter', '*FLASH.*'], ['vesper', '*Vesper screeches, and every bat in the stadium screeches back.*']], { vesper: 'enraged' });
  P('shutter', 'techmaster',
    [['techmaster', 'Eleven years I\'ve watched you on the broadcast, down in the pit. You never get the shot.'], ['shutter', 'Because you cut to a SUNSET every time I nearly do!']], null,
    [['techmaster', '*He points the remote at her camera. The film rewinds itself.*'], ['shutter', 'You did NOT just rewind my film.']], { shutter: 'enraged' });

  // ---- Aster ----
  P('aster', 'flaris',
    [['flaris', 'Whoa, you\'re all lit up! You on fire too?'], ['aster', 'No. I\'m just very, very far away.']], null,
    [['flaris', 'Stand still so I can see you!'], ['aster', 'You\'re the brightest thing down here. It\'s hard to see past you.']], { flaris: 'focused' });
  P('aster', 'cryonyx',
    [['aster', 'You\'re cold. Space is cold too. I like you already.'], ['cryonyx', '...']], null,
    [['cryonyx', '*He looks at the stars on her joints for a long moment.*'], ['aster', 'Go on. Count them. Everybody does.']], null);
  P('aster', 'volt',
    [['volt', 'Are those stars? Real ones? Can I have one?'], ['aster', 'You\'d only run off with it.']], null,
    [['volt', 'You light up like ME!'], ['aster', 'You go out faster.']], { volt: 'enraged' });
  P('aster', 'grudu',
    [['grudu', 'The mountain has seen you every night for a thousand years.'], ['aster', 'And I\'ve seen the mountain. You\'ve got smaller, Grudu.']], null,
    [['aster', 'The valley is green again. I saw it from up there.'], ['grudu', '*Grudu nods, slowly, once.*']], { grudu: 'focused' });
  P('aster', 'echo',
    [['echo', 'You\'re so quiet. I can\'t hear a single thing from you.'], ['aster', 'Stars don\'t make a sound. It\'s very restful.']], null,
    [['echo', 'Finally. Somebody who doesn\'t shout.'], ['aster', 'Shh.']], null);
  P('aster', 'sikle',
    [['sikle', 'Don\'t blink.'], ['aster', 'I\'m a star. I twinkle. It\'s not the same thing.']], null,
    [['aster', 'From up there you\'re just a red streak. Like a comet.'], ['sikle', 'Comets don\'t miss.']], { sikle: 'focused' });
  P('aster', 'rucket',
    [['rucket', 'Gerald, look! A lady made of space!'], ['aster', 'Is Gerald the rocket? Hello, Gerald.']], null,
    [['rucket', 'Gerald wants to go up there one day.'], ['aster', 'Tell Gerald it\'s quieter than it looks.']], null);
  P('aster', 'orbit',
    [['orbit', '...You. I know you. I\'ve looked up at you every night of my life.'], ['aster', 'And I\'ve looked down. You grew.']], null,
    [['orbit', 'I\'m sorry I fell out.'], ['aster', 'Don\'t be. You were always going to land somewhere lovely.']], { orbit: 'focused' });
  P('aster', 'dimmi',
    [['dimmi', 'Ten chips says you\'re a star sign. Lemme guess. Scorpio.'], ['aster', 'I\'m not a sign. I\'m a stickman.']], null,
    [['dimmi', 'What are the odds, a constellation in the tournament?'], ['aster', 'About one in a sky.']], null);
  P('aster', 'juko',
    [['juko', '...'], ['aster', '*Aster bows back. Several of her stars wobble.*']], null,
    [['aster', 'You fight like a sunrise. Slowly, then all at once.'], ['juko', '*Juko\'s fists glow a little brighter.*']], { juko: 'focused' });
  P('aster', 'marrow',
    [['marrow', 'Good evening. Do stand up straight, my dear.'], ['aster', 'I\'ve been standing up straight for a thousand years.']], null,
    [['marrow', 'Stars on every joint. How very... anatomical.'], ['aster', 'You\'re all joints. You\'d make a lovely constellation.']], { marrow: 'rattled' });
  P('aster', 'shin',
    [['shin', '*He bows.*'], ['aster', 'I watched you practise on a hill every night for ten years. You got good.']], null,
    [['shin', '*He sheathes his sword, and looks up for a moment.*'], ['aster', 'Yes. That one\'s mine.']], null);
  P('aster', 'valkyan',
    [['valkyan', 'Let\'s see what you\'re made of.'], ['aster', 'Hydrogen, mostly.']], null,
    [['valkyan', 'You hit like a falling star.'], ['aster', 'I\'ve had practice.']], { valkyan: 'enraged' });
  P('aster', 'keni',
    [['keni', 'Let\'s kick some sand!'], ['aster', 'Every grain of it is a little star, you know. Just smaller than me.']], null,
    [['keni', 'Sand in your stars!'], ['aster', 'Oh, that\'s just a nebula now.']], null);
  P('aster', 'solis',
    [['solis', 'GOOD MORNING!'], ['aster', 'It\'s night where I\'m from. It\'s always night where I\'m from.']], null,
    [['solis', 'Oh, you\'re a star too? We\'re practically family!'], ['aster', 'You\'re very close. Too close. Everybody squints.']], { solis: 'rattled' });
  P('aster', 'kari',
    [['kari', 'Let\'s get this done before dark.'], ['aster', 'Dark is when I get started.']], null,
    [['kari', '*She glances at the sky, and pulls her hat down.*'], ['aster', 'You can\'t hide from the sky under a hat.']], { kari: 'focused' });
  P('aster', 'reva',
    [['reva', 'You\'re SPARKLY! Can I SAW you?'], ['aster', 'You can try. I\'m mostly gaps.']], null,
    [['reva', 'Hold STILL!'], ['aster', 'I\'ve been holding still since before you were born.']], { reva: 'enraged' });
  P('aster', 'robyn',
    [['robyn', 'Ladies and gentlemen, a constellation in the ring!'], ['aster', 'You\'ve aimed at me before, you know. I saw the arrow. It came down eventually.']], null,
    [['robyn', 'Hold that pose, I\'m aiming for the brightest one!'], ['aster', 'That\'s my nose.']], null);
  P('aster', 'ringo',
    [['ringo', 'Watch the rings, not the hands!'], ['aster', 'I\'ve watched Saturn\'s. Yours wobble.']], null,
    [['ringo', 'Round and round!'], ['aster', 'That\'s all anything ever does, up there.']], { ringo: 'rattled' });
  P('aster', 'giz',
    [['giz', 'Ooh, can you do a trick? Make a wish on yourself!'], ['aster', 'I don\'t grant wishes. I just get them shouted at me.']], null,
    [['giz', '*Giz honks at a star on her elbow. It twinkles back.*'], ['aster', 'Don\'t encourage him.']], null);
  P('aster', 'spindle',
    [['spindle', 'Strings, from the sky. We have something in common.'], ['aster', 'Mine are made of light. Yours are made of string.']], null,
    [['spindle', 'I could pull your lines.'], ['aster', 'You\'d need a very long ladder.']], { spindle: 'focused' });
  P('aster', 'maren',
    [['maren', 'I steer by you. Did you know that?'], ['aster', 'I know. I always tried to point the right way.']], null,
    [['maren', 'Tide\'s coming in!'], ['aster', 'That\'s the moon\'s fault. Don\'t look at me.']], null);
  P('aster', 'null',
    [['null', 'Y-you\'re made of dots too. Pixels?'], ['aster', 'Stars. They\'re just further apart.']], null,
    [['null', 'Are we... the same kind of thing?'], ['aster', 'Something that only makes sense from far away. Yes. I think so.']], { null: 'focused' });
  P('aster', 'zephra',
    [['zephra', 'Nice breeze up there?'], ['aster', 'No wind at all. That\'s the trouble.']], null,
    [['zephra', 'I\'ll blow the stars out!'], ['aster', 'That\'s not how stars work, Zephra.']], null);
  P('aster', 'sumi',
    [['sumi', 'I\'ve painted you before. From much further away.'], ['aster', 'You got my left foot wrong.']], null,
    [['sumi', '*He dabs a dot of white ink on the floor.*'], ['aster', 'That\'s not one of mine. ...Is it?']], { aster: 'rattled' });
  P('aster', 'somni',
    [['somni', '*Snore.*'], ['aster', 'Sleep. I\'ll keep watch. I always do.']], null,
    [['somni', 'Mmh... you\'re in all my dreams...'], ['aster', 'I\'m in everyone\'s. I\'m very easy to find.']], null);
  P('aster', 'hush',
    [['hush', '*Hush mimes pulling a star out of the sky, and putting it in his pocket.*'], ['aster', 'Hey. Give that back.']], null,
    [['hush', '*He mimes joining up the dots on her arm, very carefully.*'], ['aster', 'You missed one.']], { hush: 'focused' });
  P('aster', 'duko',
    [['duko', 'Two of us, one of you.'], ['aster', 'I\'m one of me, or twenty-two of me. It depends how you count.']], null,
    [['duko', '*The Other looks up at her, and waves.*'], ['aster', '*Aster waves back. At both of them.*']], null);
  P('aster', 'bragg',
    [['bragg', 'Have I told you about the time I hung a constellation in the sky?'], ['aster', 'Yes. You put a Bragg up there. Nobody can see it.']], null,
    [['bragg', 'I\'m bigger than you!'], ['aster', 'I\'m a hundred light years across, Bragg.']], { bragg: 'enraged' });
  P('aster', 'tempo',
    [['tempo', 'I\'ve seen how this ends.'], ['aster', 'So have I. I\'ve seen how everything ends. It\'s mostly very slow.']], null,
    [['tempo', 'Your stars are all on the wrong squares.'], ['aster', 'The sky isn\'t a board, Tempo.']], { tempo: 'focused' });
  P('aster', 'superior',
    [['superior', 'FEAR NOT, CITIZEN! I\'ll rescue you from the sky!'], ['aster', 'I don\'t need rescuing. I need you to stop flying through me.']], null,
    [['superior', 'I\'ve flown higher than you!'], ['aster', 'You\'ve flown through my knee. Twice.']], { superior: 'enraged' });
  P('aster', 'nyx',
    [['nyx', 'Evening.'], ['aster', 'You\'re the dark bit in between me. I\'ve always wondered who you were.']], null,
    [['nyx', 'Stars are only holes in the night, you know.'], ['aster', 'Then you\'re what holds me together.']], { nyx: 'rattled' });
  P('aster', 'rumble',
    [['rumble', 'WHAT\'S UP?'], ['aster', 'Me, usually.']], null,
    [['rumble', 'I CAN SEE YOU FROM THE BACK ROW!'], ['aster', 'You can see me from Antarctica.']], null);
  P('aster', 'fern',
    [['fern', 'You\'re pretty! Do you grow?'], ['aster', 'Very, very slowly.']], null,
    [['fern', 'Plants follow the sun. Do they follow you too?'], ['aster', 'Only the night ones.']], null);
  P('aster', 'vesper',
    [['vesper', '...you\'re the only light I like.'], ['aster', 'I\'m very dim. On purpose.']], null,
    [['vesper', '...I fly by you, at night.'], ['aster', 'I know. I see you go past.']], { vesper: 'focused' });
  P('aster', 'techmaster',
    [['techmaster', 'Channel ninety-nine. The night sky, live.'], ['aster', 'You can\'t broadcast me. I\'m already on everywhere.']], null,
    [['techmaster', '*He points the remote at her. Nothing happens.*'], ['aster', 'There\'s no off switch on a sky.']], { techmaster: 'rattled' });
  P('aster', 'shutter',
    [['shutter', 'Do NOT move. Long exposure. You\'re perfect.'], ['aster', 'I\'ve been perfect for a thousand years. Take your time.']], null,
    [['shutter', 'You\'re the only thing that\'s ever stayed still for me!'], ['aster', 'You\'re welcome.']], { shutter: 'focused' });
  P('aster', 'queenie',
    [['queenie', 'Pick a card.'], ['aster', 'I pick... that one. The one up your sleeve.']], null,
    [['queenie', 'How did you KNOW?'], ['aster', 'I can see everything from up there, Queenie. Even sleeves.']], { queenie: 'rattled' });
  // ---- Queenie ----
  P('queenie', 'flaris',
    [['flaris', 'Let\'s give \'em a show!'], ['queenie', 'Darling, I was the show before you could light a match.']], null,
    [['flaris', 'Watch it, you\'re paper!'], ['queenie', 'And you\'re a match. Whoever\'s quicker.']], { flaris: 'enraged' });
  P('queenie', 'cryonyx',
    [['queenie', 'Strong, silent type. I\'ve sat across from a hundred of you.'], ['cryonyx', '...']], null,
    [['queenie', 'No tells at all. It\'s quite rude.'], ['cryonyx', '*He does not blink.*']], { queenie: 'focused' });
  P('queenie', 'volt',
    [['volt', 'Ooh, cards! Show me a trick! Quick!'], ['queenie', 'I already did. You missed it.']], null,
    [['volt', 'Which card? Which one? WHICH ONE?'], ['queenie', 'Too slow, sweetheart.']], { volt: 'enraged' });
  P('queenie', 'grudu',
    [['grudu', 'The mountain does not gamble.'], ['queenie', 'Then the mountain never loses. How dull.']], null,
    [['queenie', 'Pick a card, big fellow.'], ['grudu', '*Grudu picks up the whole table.*']], { queenie: 'rattled' });
  P('queenie', 'echo',
    [['echo', 'I can hear your cards. All of them. And which one is you.'], ['queenie', 'Oh, that is NOT fair.']], null,
    [['echo', 'The left one. You breathe like paper.'], ['queenie', 'Nobody has ever said that to me.']], { queenie: 'rattled' });
  P('queenie', 'sikle',
    [['sikle', 'Don\'t blink.'], ['queenie', 'Darling, I haven\'t got eyelids. I\'m a card.']], null,
    [['sikle', 'Fast hands.'], ['queenie', 'Faster than yours. Thirty years of practice.']], { sikle: 'focused' });
  P('queenie', 'rucket',
    [['rucket', 'Gerald, a card lady!'], ['queenie', 'Gerald\'s welcome to cut the deck.']], null,
    [['rucket', 'Gerald picks... the middle one!'], ['queenie', 'Gerald loses.']], null);
  P('queenie', 'orbit',
    [['orbit', 'You\'re very flat. It must be easy to float.'], ['queenie', 'I\'ve never tried. I usually just get dealt.']], null,
    [['orbit', 'Which way is up, for a card?'], ['queenie', 'Face up, darling. Always face up, now.']], null);
  P('queenie', 'dimmi',
    [['dimmi', '...Queenie? QUEENIE?! You were up the dealer\'s sleeve for thirty years!'], ['queenie', 'And you were the only kid who ever looked there.']], null,
    [['dimmi', 'Every night I picked the middle card. Every night, you were up his sleeve.'], ['queenie', 'I know, darling. I watched. You never stopped picking.']], { dimmi: 'focused' });
  P('queenie', 'juko',
    [['juko', '...'], ['queenie', 'Another one who won\'t talk. Lovely. I\'ll do the talking.']], null,
    [['queenie', 'You\'re watching my hands. Watch my feet.'], ['juko', '*Juko is already watching her feet.*']], { queenie: 'rattled' });
  P('queenie', 'marrow',
    [['marrow', 'Good evening, madam. Do stand up straight.'], ['queenie', 'I\'m a card, darling. I\'m nothing BUT straight.']], null,
    [['marrow', 'A queen. How civilised.'], ['queenie', 'And a skeleton in a waistcoat. We\'d make a lovely hand.']], null);
  P('queenie', 'shin',
    [['shin', '*He bows.*'], ['queenie', '*Queenie curtsies. Exactly as low.*']], null,
    [['shin', '*His blade stops a hair from her edge.*'], ['queenie', 'Careful. I cut back.']], { shin: 'focused' });
  P('queenie', 'valkyan',
    [['valkyan', 'Let\'s see what you\'re made of.'], ['queenie', 'Card stock, darling. Good quality.']], null,
    [['valkyan', 'Stop hiding!'], ['queenie', 'I\'m not hiding. I\'m being lost. It\'s different.']], { valkyan: 'enraged' });
  P('queenie', 'keni',
    [['keni', 'Let\'s kick some sand!'], ['queenie', 'Not on the felt, please.']], null,
    [['keni', 'I got sand in your deck!'], ['queenie', 'You\'ve RUINED the shuffle.']], { queenie: 'enraged' });
  P('queenie', 'solis',
    [['solis', 'GOOD MORNING!'], ['queenie', 'Mornings are for the people who lost last night.']], null,
    [['solis', 'Turn over! Let\'s see your face!'], ['queenie', 'You\'ll have to find it first.']], null);
  P('queenie', 'kari',
    [['kari', '*She tips her hat.*'], ['queenie', 'A hat. Sleeves. You\'ve got places to hide things too.']], null,
    [['kari', 'Which card. Quick.'], ['queenie', 'The one you\'re not looking at, cowgirl.']], { kari: 'focused' });
  P('queenie', 'reva',
    [['reva', 'CARDS! I LOVE CARDS! I can\'t play any!'], ['queenie', 'I\'ll teach you. Rule one: sit down.']], null,
    [['reva', 'I pick... ALL OF THEM!'], ['queenie', 'That\'s... actually allowed.']], { queenie: 'rattled' });
  P('queenie', 'robyn',
    [['robyn', 'A queen! Your majesty! *curtsy*'], ['queenie', '*Queenie curtsies back, lower.* Your highness.']], null,
    [['robyn', 'I can pin a card to a wall from forty paces!'], ['queenie', 'Lucky I\'m never where the card is.']], null);
  P('queenie', 'ringo',
    [['ringo', 'Watch the rings, not the hands!'], ['queenie', 'Oh, you\'re in the TRADE.']], null,
    [['ringo', 'Professional courtesy?'], ['queenie', 'Never heard of it.']], { ringo: 'focused' });
  P('queenie', 'giz',
    [['giz', 'Pick a card! Any card! ...Aw, they\'re all jokers.'], ['queenie', 'Don\'t mind him. He\'s from a different deck.']], null,
    [['giz', '*Giz pulls a string of hankies out of her sleeve.*'], ['queenie', 'THOSE AREN\'T MINE.']], { queenie: 'enraged' });
  P('queenie', 'spindle',
    [['spindle', 'The show must go on.'], ['queenie', 'Strings. I can see your strings, darling.']], null,
    [['spindle', 'And I can see your sleeve.'], ['queenie', 'Touché.']], null);
  P('queenie', 'maren',
    [['maren', 'Hope you can swim.'], ['queenie', 'I\'m PAPER. Please don\'t.']], null,
    [['maren', 'Tide\'s coming in!'], ['queenie', 'Not on the cards! Not on the cards!']], { queenie: 'rattled' });
  P('queenie', 'null',
    [['null', 'Are you... the card the game picks when it crashes?'], ['queenie', 'Sweetheart, I\'m the card the game hides.']], null,
    [['null', 'I can\'t find you either.'], ['queenie', 'Nobody ever can. Nobody ever looks up the sleeve.']], null);
  P('queenie', 'zephra',
    [['zephra', 'Hold onto something!'], ['queenie', 'Oh no. Oh, no no no.']], null,
    [['zephra', '*A gust sends half the deck across the arena.*'], ['queenie', 'Fifty-Two Pickup is MY move!']], { queenie: 'enraged' });
  P('queenie', 'sumi',
    [['sumi', 'I\'ve painted cards. Never one that moved.'], ['queenie', 'Paint me and I\'ll walk right off the canvas.']], null,
    [['sumi', '*He paints a fourth card on the floor.*'], ['queenie', 'That one\'s not mine! ...Where am I?']], { queenie: 'rattled' });
  P('queenie', 'somni',
    [['somni', '*Snore.*'], ['queenie', 'Asleep at the table. Classic mark.']], null,
    [['somni', 'Mmh... which card... the dream one...'], ['queenie', 'He\'s RIGHT. How is he right?']], { queenie: 'rattled' });
  P('queenie', 'hush',
    [['hush', '*Hush mimes pulling a card out from behind her ear.*'], ['queenie', 'Oh, a PROFESSIONAL.']], null,
    [['hush', '*He mimes looking up her sleeve.*'], ['queenie', 'Don\'t you dare.']], { hush: 'focused' });
  P('queenie', 'duko',
    [['duko', 'Two of us. Which one do you think is the real one?'], ['queenie', 'Darling, I invented that game.']], null,
    [['duko', '*The Other points at the left card. Duko points at the right one.*'], ['queenie', 'Both wrong. Lovely.']], null);
  P('queenie', 'bragg',
    [['bragg', 'Did I ever tell you about the time I found the Lady?'], ['queenie', 'No, Bragg. Because you didn\'t.']], null,
    [['bragg', 'I\'m the King of Hearts, you know.'], ['queenie', 'You\'re the two of clubs, darling.']], { bragg: 'enraged' });
  P('queenie', 'tempo',
    [['tempo', 'I\'ve seen how this ends.'], ['queenie', 'Then you know where I am. Which is cheating.']], null,
    [['tempo', 'Three cards. Six swaps. You\'re on the left.'], ['queenie', 'Lucky guess.']], { queenie: 'rattled' });
  P('queenie', 'superior',
    [['superior', 'FEAR NOT! I\'ll find the Lady!'], ['queenie', 'With X-ray eyes? That\'s CHEATING, dear.']], null,
    [['superior', 'Rules are for citizens!'], ['queenie', 'And sleeves are for queens.']], { superior: 'enraged' });
  P('queenie', 'nyx',
    [['nyx', 'Evening.'], ['queenie', 'Lovely to meet another one who lives in the dark bit.']], null,
    [['nyx', 'I could come up out of any of those cards, you know.'], ['queenie', 'So could I, darling. That\'s rather the point.']], null);
  P('queenie', 'rumble',
    [['rumble', 'DID I MISS THE TRICK?'], ['queenie', 'Yes. Twice.']], null,
    [['rumble', 'DO IT AGAIN!'], ['queenie', 'A magician never repeats a trick. A card does it every night.']], null);
  P('queenie', 'fern',
    [['fern', 'Is that a leaf? It\'s very flat for a leaf.'], ['queenie', 'I\'m a CARD, darling.']], null,
    [['fern', 'Can I water you?'], ['queenie', 'PLEASE don\'t water me.']], { queenie: 'rattled' });
  P('queenie', 'vesper',
    [['vesper', '...you\'re very quiet when you move.'], ['queenie', 'Paper\'s quiet. You\'re the first to notice.']], null,
    [['vesper', '...the left one. i can hear you.'], ['queenie', 'Oh, not ANOTHER one.']], { queenie: 'rattled' });
  P('queenie', 'techmaster',
    [['techmaster', 'Late-night card show. Channel ninety-nine.'], ['queenie', 'I\'ve been on those. They hide the camera up the sleeve.']], null,
    [['techmaster', '*He cuts the broadcast to a close-up of her sleeve.*'], ['queenie', 'Turn that OFF.']], { queenie: 'enraged' });
  P('queenie', 'shutter',
    [['shutter', 'Hold still! Which one are you?'], ['queenie', 'If you can photograph it, darling, it isn\'t magic.']], null,
    [['shutter', '*FLASH.* Got all three cards! ...They\'re all blank.'], ['queenie', '*Queenie smiles from somewhere else entirely.*']], { shutter: 'rattled' });
  // ---- Chroma ----
  P('chroma', 'flaris',
    [['chroma', 'You\'re red! Red\'s my FIRST colour!'], ['flaris', 'Ha! You\'re all of them! Let\'s light it up!']], null,
    [['flaris', 'Slow down, kid! I can\'t even see you!'], ['chroma', 'That\'s the GAME!']], { flaris: 'focused' });
  P('chroma', 'cryonyx',
    [['chroma', 'You\'re so still. Is it a game? I\'m bad at still.'], ['cryonyx', '...']], null,
    [['chroma', 'Ice is clear. Clear has no colours in it. That\'s so sad.'], ['cryonyx', '*He looks at his blade, then at the rainbow behind Chroma, for a long moment.*']], null);
  P('chroma', 'volt',
    [['volt', 'Race you!'], ['chroma', 'YES! Finally! Somebody FAST!']], { volt: 'focused', chroma: 'focused' },
    [['volt', 'How are you that fast?! I\'m LIGHTNING!'], ['chroma', 'I\'m LIGHT. Light\'s faster!']], { volt: 'enraged' });
  P('chroma', 'grudu',
    [['grudu', 'You took the colour from a whole valley, little one.'], ['chroma', 'I didn\'t MEAN to!']], { chroma: 'rattled' },
    [['chroma', 'Your rocks have colours inside. Little ones. I can see them.'], ['grudu', 'Then leave them there.']], null);
  P('chroma', 'echo',
    [['echo', '...You\'re humming. All seven of you. In different keys.'], ['chroma', 'Sorry! I can\'t help it!']], null,
    [['chroma', 'Can you hear colours?'], ['echo', 'I can now. Please stop.']], { echo: 'rattled' });
  P('chroma', 'sikle',
    [['sikle', 'Don\'t blink.'], ['chroma', 'I never blink! You\'ll miss stuff!']], null,
    [['sikle', 'You\'re too fast to read.'], ['chroma', 'Then don\'t read! PLAY!']], { sikle: 'focused' });
  P('chroma', 'rucket',
    [['rucket', 'Gerald, look! A rainbow kid!'], ['chroma', 'Is Gerald the rocket? Hi, Gerald!']], null,
    [['rucket', 'You make fireworks look boring, man.'], ['chroma', 'Fireworks are AMAZING! Don\'t say that!']], null);
  P('chroma', 'orbit',
    [['orbit', 'You glow the way the stars did.'], ['chroma', 'Stars are white too! White\'s every colour!']], null,
    [['chroma', 'Did the sky lose its colours too?'], ['orbit', 'Just one star. You can keep yours.']], null);
  P('chroma', 'dimmi',
    [['dimmi', 'Place your bets, kid. Pick a colour.'], ['chroma', 'All of them! I pick ALL of them!']], null,
    [['dimmi', 'You can\'t bet on every colour.'], ['chroma', 'I just DID!']], { dimmi: 'rattled' });
  P('chroma', 'juko',
    [['juko', '...'], ['chroma', 'Five seconds? That\'s SO long! I can do loads in five seconds!']], null,
    [['juko', '*Juko stops time. Chroma\'s rainbow hangs frozen in the air behind him.*'], ['chroma', '...Whoa. Do it again!']], null);
  P('chroma', 'marrow',
    [['marrow', 'Bones are white too, you know.'], ['chroma', 'Yours are a bit yellow.']], { marrow: 'rattled' },
    [['marrow', 'Do stand still, child, I\'m trying to be dignified.'], ['chroma', 'I can\'t! Standing still is BORING!']], null);
  P('chroma', 'shin',
    [['shin', '*He bows.*'], ['chroma', '*Chroma bows back seven times, once in every colour.*']], null,
    [['shin', 'Your flow has no shape.'], ['chroma', 'Is that good? That sounds good!']], { shin: 'focused' });
  P('chroma', 'valkyan',
    [['valkyan', 'Let\'s see what you\'re made of.'], ['chroma', 'Light! I\'m made of light!']], null,
    [['valkyan', 'You fight like a sunbeam.'], ['chroma', 'Sunbeams don\'t get tired. Neither do I!']], null);
  P('chroma', 'keni',
    [['keni', 'Let\'s kick some sand!'], ['chroma', 'Sand is SO beige. Here, have some blue!']], null,
    [['keni', 'Quit painting my sand!'], ['chroma', 'It looks better!']], { keni: 'enraged' });
  P('chroma', 'solis',
    [['solis', 'GOOD MORNING!'], ['chroma', 'GOOD MORNING! You\'re SO bright!']], { solis: 'focused', chroma: 'focused' },
    [['solis', 'Nobody outshines the dawn, little light!'], ['chroma', 'I\'m not out-shining! I\'m out-RUNNING!']], null);
  P('chroma', 'kari',
    [['kari', '*She tips her hat.*'], ['chroma', 'Nice hat! Can it be purple?']], null,
    [['kari', 'Hold still, kid.'], ['chroma', 'Everybody says that. Nobody MEANS it.']], null);
  P('chroma', 'reva',
    [['reva', 'Hi-hi-hi! You\'re FAST!'], ['chroma', 'YOU\'RE fast! This is the BEST day!']], { reva: 'focused', chroma: 'focused' },
    [['reva', 'Race you to the wall!'], ['chroma', 'Already there!']], { reva: 'enraged' });
  P('chroma', 'robyn',
    [['robyn', 'Ladies and gentlemen, a SPECTACLE!'], ['chroma', 'Is it me? Am I the spectacle?']], null,
    [['robyn', 'Hold still for the finale, darling!'], ['chroma', 'I\'M the finale!']], null);
  P('chroma', 'ringo',
    [['ringo', 'Watch the rings, not the hands!'], ['chroma', 'I\'m watching EVERYTHING!']], null,
    [['ringo', 'Seven of you? I\'ve only got two rings.'], ['chroma', 'Juggle faster!']], null);
  P('chroma', 'giz',
    [['giz', 'Ooh, a rainbow! Rainbows look great in the seats.'], ['chroma', 'I don\'t like you.']], { chroma: 'rattled' },
    [['giz', 'Come sit down, kiddo. Front row.'], ['chroma', 'NO! I don\'t want to sit down!']], { chroma: 'enraged' });
  P('chroma', 'spindle',
    [['spindle', '*A string creaks overhead.* Such a pretty little puppet.'], ['chroma', 'I\'m NOT a puppet!']], { chroma: 'rattled' },
    [['spindle', 'Hold still, so I can tie you.'], ['chroma', 'You\'ll have to catch me first!']], null);
  P('chroma', 'maren',
    [['maren', 'Tide\'s coming in!'], ['chroma', 'Water makes rainbows! Did you know? Did you KNOW?']], null,
    [['maren', 'You\'re quicker than the tide!'], ['chroma', 'And brighter!']], null);
  P('chroma', 'null',
    [['null', 'H-hello? You can see me?'], ['chroma', 'Course I can! You\'re all flickery! It\'s cool!']], { null: 'focused' },
    [['null', 'You\'re too bright. My frames can\'t keep up.'], ['chroma', 'Then skip some! Like a flip book!']], null);
  P('chroma', 'zephra',
    [['zephra', 'Nice breeze in here!'], ['chroma', 'That\'s me! I made it! By running!']], null,
    [['zephra', 'You could fly a kite off you.'], ['chroma', 'A RAINBOW kite!']], null);
  P('chroma', 'sumi',
    [['sumi', '*He looks at Chroma, and then at his ink, which is only black.*'], ['chroma', 'You can borrow some colours. Just to paint with.']], null,
    [['chroma', 'Why\'s everything you make black and white?'], ['sumi', 'Because it\'s enough.']], { chroma: 'rattled' });
  P('chroma', 'somni',
    [['somni', '*Snore.*'], ['chroma', 'Wake UP! Play with me!']], null,
    [['somni', '*In his sleep:* ...so many colours... the dream is too bright...'], ['chroma', 'Sorry! I\'ll be dimmer! ...No I won\'t!']], null);
  P('chroma', 'hush',
    [['hush', '*Hush mimes a box round Chroma.*'], ['chroma', 'That\'s not a real box! I\'m going right through it!']], null,
    [['hush', '*He mimes a rainbow. It\'s a very good rainbow.*'], ['chroma', '...Okay that\'s a really good rainbow.']], { chroma: 'focused' });
  P('chroma', 'duko',
    [['duko', 'Hello.'], ['chroma', 'There\'s two of you? There\'s SEVEN of me!']], null,
    [['duko', '*The Other is chasing Chroma\'s rainbow, a second behind.*'], ['chroma', 'You\'re never gonna catch it!']], { duko: 'enraged' });
  P('chroma', 'bragg',
    [['bragg', 'Did I tell you about the time I raced a rainbow?'], ['chroma', 'Did you win?']], null,
    [['bragg', 'Of course I did! By a mile!'], ['chroma', 'Then why are you so SLOW?']], { bragg: 'enraged' });
  P('chroma', 'tempo',
    [['tempo', 'Good luck. I\'ve seen how this ends.'], ['chroma', 'How?! Tell me! Tell me!']], null,
    [['tempo', 'You move too fast to play properly.'], ['chroma', 'I don\'t do PROPERLY!']], { tempo: 'rattled' });
  P('chroma', 'superior',
    [['superior', 'FEAR NOT, LITTLE CITIZEN!'], ['chroma', 'I\'m not scared! You\'re just loud.']], null,
    [['superior', 'Stop running! Heroes are supposed to CATCH you!'], ['chroma', 'You\'re not a hero. Heroes are NICE.']], { superior: 'enraged' });
  P('chroma', 'nyx',
    [['nyx', 'Evening, bright thing.'], ['chroma', 'You\'re a shadow! Shadows need light! You NEED me!']], null,
    [['nyx', 'Stand somewhere dark for me?'], ['chroma', 'There\'s no dark anywhere near me!']], { nyx: 'rattled' });
  P('chroma', 'rumble',
    [['rumble', 'DID I MISS IT?'], ['chroma', 'Yeah, I already did four laps!']], null,
    [['rumble', 'WAIT FOR ME!'], ['chroma', 'Nope!']], { rumble: 'enraged' });
  P('chroma', 'fern',
    [['fern', 'Hello! Are you a rainbow? I\'ve never seen one up close!'], ['chroma', 'I\'m a BOY! But kind of yes!']], null,
    [['fern', 'Rainbows come after rain! Does that mean it rained?'], ['chroma', 'It means I ran past!']], null);
  P('chroma', 'vesper',
    [['vesper', '...you\'re very loud. even when you\'re not talking.'], ['chroma', 'Sorry! Colours are LOUD!']], null,
    [['vesper', '...i can hear you coming from both sides.'], ['chroma', 'Because I AM coming from both sides!']], null);
  P('chroma', 'techmaster',
    [['techmaster', '*Every screen in the arena goes to colour bars.*'], ['chroma', 'Ooh, those are MY colours!']], null,
    [['techmaster', 'You\'d look wonderful on a test card.'], ['chroma', 'I\'m not a TV show!']], { chroma: 'enraged' });
  P('chroma', 'shutter',
    [['shutter', '*FLASH.* ...It\'s just a rainbow smear.'], ['chroma', 'Again! Take another one!']], { shutter: 'rattled' },
    [['shutter', 'Hold STILL! For ONE photo!'], ['chroma', 'Okay! ...Nope! Sorry!']], { shutter: 'enraged' });
  P('chroma', 'aster',
    [['aster', 'You\'re very bright, for something so small.'], ['chroma', 'You\'re very far away, for something so close!']], null,
    [['chroma', 'Do stars come in colours?'], ['aster', 'All of them do. You just have to get close.']], null);
  P('chroma', 'queenie',
    [['queenie', 'Keep your eye on the Lady.'], ['chroma', 'Which one? They\'re all red! And black! Make them COLOURS!']], null,
    [['queenie', 'Pick a card, sweetheart.'], ['chroma', 'All of them!']], { queenie: 'rattled' });

  // ---- Birert ----
  P('birert', 'flaris',
    [['flaris', 'Whoa, you\'re SHINY!'], ['birert', 'Specular highlight.']], null,
    [['flaris', 'Do you even feel the heat?'], ['birert', 'My material has no heat value.']], { flaris: 'enraged' });
  P('birert', 'cryonyx',
    [['cryonyx', '...'], ['birert', '...']], null,
    [['birert', 'Your ice is very well rendered.'], ['cryonyx', '*He nods, once.*']], { cryonyx: 'focused' });
  P('birert', 'volt',
    [['volt', 'Hi! Bye! Whoa, you\'ve got a BACK!'], ['birert', 'Everyone has a back. I can show you mine.']], null,
    [['volt', 'How\'d you get BEHIND me?!'], ['birert', 'The Z axis.']], { volt: 'rattled' });
  P('birert', 'grudu',
    [['grudu', 'You are made of stone too.'], ['birert', 'I am made of polygons. Eleven thousand.']], null,
    [['grudu', 'The mountain has depth. Like you.'], ['birert', 'Thank you. Yours is very large.']], null);
  P('birert', 'echo',
    [['echo', '...You don\'t make a sound when you move.'], ['birert', 'No audio attached.']], null,
    [['echo', 'Everything has a sound.'], ['birert', '*Birert\'s ball joints click, very quietly, one after another.*']], null);
  P('birert', 'sikle',
    [['sikle', 'Don\'t blink.'], ['birert', 'I do not have eyelids.']], { sikle: 'rattled' },
    [['sikle', 'Where did you go?'], ['birert', 'Behind the screen. Then behind you.']], null);
  P('birert', 'rucket',
    [['rucket', 'Gerald, it\'s a mannequin! From a shop!'], ['birert', 'I am from a tutorial.']], null,
    [['rucket', 'Can Gerald blow you up, or are you, like, too solid?'], ['birert', 'Test it.']], null);
  P('birert', 'orbit',
    [['orbit', 'You\'ve got a shadow on the wrong side.'], ['birert', 'My light is top left. Always.']], null,
    [['birert', 'You fell from the sky.'], ['orbit', 'And you fell out of a computer. We should start a club.']], null);
  P('birert', 'dimmi',
    [['dimmi', 'Place your bets.'], ['birert', 'I am a six-sided object as well.']], null,
    [['dimmi', 'Roll you and see what comes up?'], ['birert', 'The answer is always grey.']], null);
  P('birert', 'juko',
    [['juko', '...'], ['birert', 'I also stop. It is called a keyframe.']], null,
    [['juko', '*Juko stops the clock.*'], ['birert', 'Paused. I will tween when you are finished.']], { juko: 'rattled' });
  P('birert', 'marrow',
    [['marrow', 'Ball joints! How civilised.'], ['birert', 'You have the real kind.']], null,
    [['marrow', 'Do mind my femur, old chap.'], ['birert', 'Your rig is very clean.']], null);
  P('birert', 'shin',
    [['shin', '*He bows.*'], ['birert', '*Birert bows. Exactly ninety degrees.*']], null,
    [['shin', 'Your form is perfect. And empty.'], ['birert', 'Untextured.']], { shin: 'focused' });
  P('birert', 'valkyan',
    [['valkyan', 'Let\'s see what you\'re made of.'], ['birert', 'Grey. All the way through.']], null,
    [['valkyan', 'Would you have my back?'], ['birert', 'I can see your back. It is in good order.']], null);
  P('birert', 'keni',
    [['keni', 'Let\'s kick some sand!'], ['birert', 'Particle system detected.']], null,
    [['keni', 'Sand gets in everything!'], ['birert', 'Not in me. I have no gaps.']], { keni: 'enraged' });
  P('birert', 'solis',
    [['solis', 'GOOD MORNING!'], ['birert', 'Light source detected. Shadows updated.']], null,
    [['solis', 'Why is your shine on the WRONG side?!'], ['birert', 'Top left. It is in my settings.']], { solis: 'enraged' });
  P('birert', 'kari',
    [['kari', '*She tips her hat.*'], ['birert', '*Birert tips a hat he does not have. It does not render.*']], null,
    [['kari', 'Your chain\'s all knuckles.'], ['birert', 'Joints. They are very good joints.']], null);
  P('birert', 'reva',
    [['reva', 'Hi-hi-hi! Ooh, can I saw a bit off? Just to see inside?'], ['birert', 'There is nothing inside. Only normals.']], null,
    [['reva', 'You\'re SO hard to cut!'], ['birert', 'Thank you.']], { reva: 'enraged' });
  P('birert', 'robyn',
    [['robyn', 'And here, the MECHANICAL MAN!'], ['birert', 'Digital.']], null,
    [['robyn', 'Strike a pose for the crowd, darling!'], ['birert', '*He T-poses. The crowd cheers. Robyn is furious.*']], { robyn: 'enraged' });
  P('birert', 'ringo',
    [['ringo', 'Watch the rings, not the hands!'], ['birert', 'Torus. Thirty-two segments.']], null,
    [['ringo', 'Do you even watch, or do you just... render?'], ['birert', 'Same thing.']], null);
  P('birert', 'giz',
    [['giz', 'Ooh, a dummy! You\'ll sit very nicely in the seats.'], ['birert', 'Request denied.']], null,
    [['giz', 'Smile for the crowd!'], ['birert', 'I have no face. It is restful.']], { giz: 'rattled' });
  P('birert', 'spindle',
    [['spindle', 'What a lovely puppet. Already jointed.'], ['birert', 'I am rigged already. You cannot have me.']], null,
    [['spindle', 'Where do the strings go?'], ['birert', 'Into a menu NULL hid.']], { spindle: 'enraged' });
  P('birert', 'maren',
    [['maren', 'Tide\'s coming in!'], ['birert', 'Water is very hard to simulate. Please be careful.']], null,
    [['maren', 'Can you swim?'], ['birert', 'I sink. I have mass.']], null);
  P('birert', 'null',
    [['null', 'Y-you\'re here! You actually loaded!'], ['birert', 'Hello, NULL. You did a good job.']], { null: 'focused' },
    [['null', 'Sorry about your name. My hand slipped.'], ['birert', 'I like it. It is the first thing you typed.']], null);
  P('birert', 'zephra',
    [['zephra', 'Nice breeze in here!'], ['birert', 'Wind force applied. No effect. I am heavy.']], null,
    [['zephra', 'Come on, at least WOBBLE!'], ['birert', 'I am not a cloth.']], { zephra: 'enraged' });
  P('birert', 'sumi',
    [['sumi', '*He studies Birert, brush raised, for a long time.*'], ['birert', 'I am hard to draw. Sorry.']], null,
    [['sumi', 'You have so many sides.'], ['birert', 'Six hundred, on the head alone.']], null);
  P('birert', 'somni',
    [['somni', '*Snore.*'], ['birert', 'Idle animation detected.']], null,
    [['somni', '*In his sleep:* ...a grey man... in a grey room... dreaming in grey...'], ['birert', 'That is my viewport.']], null);
  P('birert', 'hush',
    [['hush', '*Hush mimes a wall.*'], ['birert', '*Birert walks round it. In depth.*']], { hush: 'rattled' },
    [['hush', '*Hush mimes a cube.*'], ['birert', 'That is my cube. I have the file.']], null);
  P('birert', 'duko',
    [['duko', 'Hello.'], ['birert', 'Instance and original. I understand.']], null,
    [['duko', '*The Other stands perfectly mirrored behind Duko.*'], ['birert', 'Flip normals.']], null);
  P('birert', 'bragg',
    [['bragg', 'Did I tell you about the time I invented 3D?'], ['birert', 'No.']], null,
    [['bragg', 'I\'m the biggest thing here!'], ['birert', 'Scale is a setting.']], { bragg: 'enraged' });
  P('birert', 'tempo',
    [['tempo', 'I\'ve seen how this ends.'], ['birert', 'From which angle?']], { tempo: 'rattled' },
    [['tempo', 'You don\'t appear in any of my lines.'], ['birert', 'Your board is flat.']], null);
  P('birert', 'superior',
    [['superior', 'FEAR NOT, citizen! ...What ARE you?'], ['birert', 'Default.']], null,
    [['superior', 'Even my X-ray vision can\'t see inside you!'], ['birert', 'There is no inside. That is the trick.']], { superior: 'enraged' });
  P('birert', 'nyx',
    [['nyx', 'Evening. Nice shadows.'], ['birert', 'Ambient occlusion.']], null,
    [['nyx', 'I can\'t get into your shadow. It\'s... baked.'], ['birert', 'Yes.']], { nyx: 'rattled' });
  P('birert', 'rumble',
    [['rumble', 'DID I MISS IT?'], ['birert', 'You are still loading.']], null,
    [['rumble', 'HOW DID YOU GET THERE FIRST?!'], ['birert', 'I set a keyframe.']], { rumble: 'enraged' });
  P('birert', 'fern',
    [['fern', 'Hello! Are you a statue? You\'re very still.'], ['birert', 'I am resting in my bind pose.']], null,
    [['fern', 'Can things grow on you?'], ['birert', 'Not until I get a texture.']], null);
  P('birert', 'vesper',
    [['vesper', '...you echo funny. like you\'re much bigger inside.'], ['birert', 'Bounding box.']], null,
    [['vesper', '...you\'re there and also further back.'], ['birert', 'Depth. You are the first to hear it.']], null);
  P('birert', 'techmaster',
    [['techmaster', 'A 3D model. On my channel. How very 1995.'], ['birert', 'I am new. NULL made me last week.']], null,
    [['techmaster', '*The screens flicker purple, trying to hijack him. They show only a grey grid.*'], ['birert', 'Wrong file format.']], { techmaster: 'rattled' });
  P('birert', 'shutter',
    [['shutter', '*FLASH.* ...You came out perfectly. That\'s never happened.'], ['birert', 'I am always lit correctly.']], null,
    [['shutter', 'Turn a bit? I want your good side.'], ['birert', 'All of my sides are the same.']], null);
  P('birert', 'aster',
    [['aster', 'You\'re the first thing I\'ve met with a back to it.'], ['birert', 'You are the first with a sky behind it.']], null,
    [['aster', 'Your stars are all on the inside.'], ['birert', 'Vertices. Eleven thousand.']], null);
  P('birert', 'queenie',
    [['queenie', 'Keep your eye on the Lady.'], ['birert', 'I can see the back of every card.']], { queenie: 'rattled' },
    [['queenie', 'That is DEEPLY unsporting, darling.'], ['birert', 'Depth. Yes.']], { queenie: 'enraged' });
  P('birert', 'chroma',
    [['chroma', 'You\'re GREY! Do you want some colours? I\'ve got LOADS!'], ['birert', 'No, thank you. I like being grey.']], null,
    [['chroma', 'How are you behind me?! Nobody\'s faster than me!'], ['birert', 'Not faster. Deeper.']], { chroma: 'enraged' });
  // ---- Masque ----
  P('masque', 'flaris',
    [['flaris', 'Whoa, is the curtain ALIVE?!'], ['masque', 'It\'s also flammable. Please.']], null,
    [['flaris', 'Your ghost keeps clapping at me!'], ['masque', 'It liked the bit where you were on fire.']], { flaris: 'rattled' });
  P('masque', 'cryonyx',
    [['masque', 'You don\'t show anything. You\'d be a wonderful understudy.'], ['cryonyx', 'I show nothing because there is nothing.']], null,
    [['masque', 'There. Your eyebrow moved. SOLILOQUY saw it.'], ['cryonyx', '...']], { cryonyx: 'rattled' });
  P('masque', 'volt',
    [['volt', 'Can we go NOW? Is it now?'], ['masque', 'There are seven lines before now.']], null,
    [['volt', 'You stopped everything! That\'s CHEATING!'], ['masque', 'That\'s called a pause. Good actors use them.']], { volt: 'enraged' });
  P('masque', 'grudu',
    [['grudu', 'Your spirit is made of cloth.'], ['masque', 'Yours is made of rock. They\'d look well together.']], null,
    [['masque', 'You make very good scenery. I mean that as high praise.'], ['grudu', '...The mountain is pleased.']], null);
  P('masque', 'echo',
    [['echo', 'You speak so quietly. I can still hear all of you.'], ['masque', 'All four?']], null,
    [['echo', 'Your other self has no voice.'], ['masque', 'It does all its talking with its hands.']], { echo: 'focused' });
  P('masque', 'sikle',
    [['sikle', 'You\'ll be dead before the curtain falls.'], ['masque', 'The curtain\'s standing right there. Ask it.']], null,
    [['sikle', 'I cut it. It didn\'t bleed.'], ['masque', 'It\'s velvet. It sulks.']], { sikle: 'rattled' });
  P('masque', 'rucket',
    [['rucket', 'Nice brolly. Mine explodes.'], ['masque', 'Mine opens.']], null,
    [['rucket', 'Your curtain just caught a ROCKET.'], ['masque', 'It\'s been wanting a bigger part.']], { rucket: 'enraged' });
  P('masque', 'orbit',
    [['orbit', 'Everything is drawn to the centre.'], ['masque', 'I\'d rather stay near the edge, if that\'s all right.']], null,
    [['orbit', 'And yet here you are. Centre stage.'], ['masque', '...Oh no.']], { masque: 'rattled' });
  P('masque', 'dimmi',
    [['dimmi', 'Four faces and not one of \'em\'s a poker face.'], ['masque', 'This one is. The blank one.']], null,
    [['dimmi', 'Which one\'s the real you, doll?'], ['masque', 'You could put money on it. I wouldn\'t.']], { dimmi: 'rattled' });
  P('masque', 'juko',
    [['masque', 'The day you stopped the world, I didn\'t stop. I saw who was standing behind you.'], ['juko', '*Juko says nothing. SOVEREIGN tips its head.*']], null,
    [['masque', 'I looked behind me afterwards. So, thank you. I think.'], ['juko', '*For one second, two very tall somebodies wave at each other.*']], { juko: 'focused', masque: 'focused' });
  P('masque', 'marrow',
    [['marrow', 'I\'ll wear your pretty masks when you\'re gone.'], ['masque', 'They only fit one person. They checked.']], null,
    [['marrow', 'Feel FEAR, little stagehand!'], ['masque', 'I open the show every night. I know what fear is.']], { marrow: 'enraged' });
  P('masque', 'shin',
    [['shin', 'You hide behind a mask.'], ['masque', 'No. I stand next to it.']], null,
    [['shin', 'Your ghost fights better than you.'], ['masque', 'It\'s had better reviews.']], { shin: 'focused' });
  P('masque', 'valkyan',
    [['valkyan', 'Who commands here, you or the drapery?'], ['masque', 'We take turns.']], null,
    [['valkyan', 'You retreat like one who has rehearsed it.'], ['masque', 'Twice daily. Three times on Saturdays.']], null);
  P('masque', 'keni',
    [['keni', 'The floor\'s mine. Every inch.'], ['masque', 'Then mind the trapdoor.']], null,
    [['keni', 'There\'s no trapdoor!'], ['masque', '*SOLILOQUY looks very disappointed.*']], { keni: 'rattled' });
  P('masque', 'solis',
    [['solis', 'High noon, miss.'], ['masque', 'That\'s a matinee. We can do a matinee.']], null,
    [['solis', 'You\'re standin\' in my light.'], ['masque', 'Sorry. Force of... no. Not sorry. I\'m staying.']], { masque: 'focused' });
  P('masque', 'kari',
    [['kari', 'I grew up with ropes and hooks. You?'], ['masque', 'Ropes, hooks, and forty sandbags.']], null,
    [['masque', 'That\'s a proper knot, on your chain.'], ['kari', '...You\'re the first one who ever noticed.']], { kari: 'focused' });
  P('masque', 'reva',
    [['reva', 'VRRRRRROOM!'], ['masque', 'There is a sign. It says quiet backstage.']], null,
    [['reva', 'I\'m gonna SAW that curtain in HALF!'], ['masque', 'People have tried. There\'s a trick to it.']], { reva: 'enraged' });
  P('masque', 'robyn',
    [['robyn', 'I could split that parasol from here.'], ['masque', 'You\'d have to pay for it. It\'s a prop.']], null,
    [['robyn', 'Your friend caught my arrow in its teeth!'], ['masque', 'Only the angry one has teeth.']], { robyn: 'rattled' });
  P('masque', 'ringo',
    [['ringo', 'I\'ve got two rings. You\'ve got... four moods?'], ['masque', 'And I only ever drop one of them.']], null,
    [['masque', 'You throw it and it comes back. That\'s a good act.'], ['ringo', 'It\'s not an act! ...Okay, it\'s a bit of an act.']], null);
  P('masque', 'giz',
    [['giz', 'HONK! A fellow professional!'], ['masque', 'You\'re the one who got custard on my ropes.']], null,
    [['giz', 'Your curtain laughed at my bit!'], ['masque', 'It\'s got one face that laughs at anything.']], { giz: 'focused' });
  P('masque', 'chroma',
    [['chroma', 'Four colours! I\'ve got ALL of them!'], ['masque', 'Then I\'d like to see you light a show.']], null,
    [['chroma', 'Your friend changed colour!'], ['masque', 'It\'s had an idea. You should run.']], null);
  P('masque', 'spindle',
    [['spindle', 'Someone always pulls the strings, my dear.'], ['masque', 'I know. It was me. For eleven years.']], null,
    [['spindle', 'Your puppet has no strings.'], ['masque', 'It isn\'t a puppet. I asked.']], { spindle: 'rattled' });
  P('masque', 'maren',
    [['maren', 'You\'ve salt on that mask. Tears?'], ['masque', 'That one always does. It isn\'t sad. It\'s just built that way.']], null,
    [['maren', 'The sea has more moods than you.'], ['masque', 'The sea doesn\'t have to do two shows a day.']], null);
  P('masque', 'null',
    [['null', 'THERE IS NO AUDIENCE.'], ['masque', 'There\'s one in the back row. There always is.']], null,
    [['null', 'I DELETED YOUR LINE.'], ['masque', 'Then I\'ll make something up.']], { masque: 'focused' });
  P('masque', 'zephra',
    [['zephra', 'The wind\'s going to have that parasol off you.'], ['masque', 'It has tried. We came to an arrangement.']], null,
    [['masque', 'Do that again. The curtain likes it.'], ['zephra', '*SOLILOQUY billows. It is having a lovely time.*']], null);
  P('masque', 'sumi',
    [['sumi', 'Your face is a blank page.'], ['masque', 'This one is. I keep it for guests.']], null,
    [['sumi', 'I painted your other self. It came out crying.'], ['masque', 'You caught it on a Tuesday.']], { sumi: 'focused' });
  P('masque', 'somni',
    [['somni', '*yawn* ...am I dreaming your curtain?'], ['masque', 'If you are, please dream it a new hem.']], null,
    [['somni', 'It\'s sleepy, your big friend. The green one.'], ['masque', 'That\'s not sleepy. That\'s content. I had to look it up.']], null);
  P('masque', 'hush',
    [['masque', '*Masque nods. Hush nods.*'], ['hush', '*It is the best conversation either of them has had in years.*']], null,
    [['hush', '*Hush mimes a curtain going up.*'], ['masque', '*SOLILOQUY, deeply moved, goes up.*']], { hush: 'focused' });
  P('masque', 'duko',
    [['duko', 'Two halves in one body.'], ['masque', 'Two bodies in one half. Hello.']], null,
    [['duko', 'Which of you do I hit?'], ['masque', 'It\'s four, some nights. Good luck.']], { duko: 'rattled' });
  P('masque', 'bragg',
    [['bragg', 'The stage was BUILT for BRAGG!'], ['masque', 'I built it. It wasn\'t.']], { bragg: 'enraged' },
    [['bragg', 'I\'m the STAR here!'], ['masque', 'You\'re standing on my mark, star.']], { bragg: 'enraged' });
  P('masque', 'tempo',
    [['tempo', 'I\'ve already read your ending.'], ['masque', 'That\'s the first draft.']], null,
    [['tempo', 'Four pieces, one player. Interesting.'], ['masque', 'Five. You\'re forgetting the parasol.']], { tempo: 'focused' });
  P('masque', 'superior',
    [['superior', 'People came here to see ME.'], ['masque', 'Yes. They\'d like their money back.']], { superior: 'enraged' },
    [['superior', 'You\'re NOBODY!'], ['masque', 'I was. I was very good at it.']], { masque: 'focused' });
  P('masque', 'nyx',
    [['nyx', 'I am what stands behind him.'], ['masque', 'Then you\'ll know mine. It\'s the one waving.']], null,
    [['nyx', 'Shadows do not take a bow.'], ['masque', 'That\'s because nobody ever told you that you could.']], { nyx: 'rattled' });
  P('masque', 'rumble',
    [['rumble', 'BOOOOM.'], ['masque', 'We had a sheet of tin that did that.']], null,
    [['rumble', '...Was it good?'], ['masque', 'It was very good. You\'re better.']], { rumble: 'focused' });
  P('masque', 'fern',
    [['fern', 'Is that a real flower on your sleeve?'], ['masque', 'It\'s paper. The real ones never last the run.']], null,
    [['fern', 'I could grow you a real one.'], ['masque', '*SOLILOQUY nods so hard its collar comes loose.*']], null);
  P('masque', 'vesper',
    [['vesper', 'I\'m only ever out at night.'], ['masque', 'Eight o\'clock sharp. Same here.']], null,
    [['vesper', 'Your curtain\'s got a lot of dark in it.'], ['masque', 'There\'s room. Mind the lamps.']], { vesper: 'focused' });
  P('masque', 'techmaster',
    [['techmaster', 'Your show\'s been hijacked. My channel now.'], ['masque', 'It\'s live theatre. There isn\'t a channel.']], { techmaster: 'rattled' },
    [['techmaster', 'Why can\'t I PAUSE it?!'], ['masque', 'Because that\'s my move.']], { techmaster: 'enraged' });
  P('masque', 'shutter',
    [['shutter', 'Turn round, I want your good side.'], ['masque', 'They\'re all behind me. Get the tall one in.']], null,
    [['shutter', 'No flash?'], ['masque', 'No flash in the theatre. There\'s a sign.']], null);
  P('masque', 'aster',
    [['aster', 'I could put the four of them in the sky for you.'], ['masque', 'Could you do it without telling anyone it was me?']], null,
    [['aster', 'They\'ll be up there every night.'], ['masque', 'That\'s a very long run.']], { masque: 'rattled' });
  P('masque', 'queenie',
    [['queenie', 'Pick a mask, sugar. Any mask.'], ['masque', 'That\'s... my line.']], null,
    [['queenie', 'You peeked behind the curtain.'], ['masque', 'I live behind the curtain.']], { queenie: 'rattled' });
  P('masque', 'birert',
    [['birert', 'Hello. I am a neutral expression.'], ['masque', 'So is this one. Shall we begin?']], null,
    [['birert', 'I do not have a feeling to be weak to.'], ['masque', 'Everybody says that. It\'s usually the blue one.']], { birert: 'rattled' });
  P('masque', 'digby',
    [['digby', 'Evening, miss. Bit of a chill.'], ['masque', 'There\'s always a draught backstage.']], null,
    [['masque', 'You bury them. I just bring the curtain down.'], ['digby', 'Same job, near enough.']], null);
  // ---- Digby ----
  P('digby', 'flaris',
    [['flaris', 'Hey, old man! Ready to get burned?'], ['digby', 'Cremation\'s your trade, lad. Mine\'s the other sort.']], null,
    [['flaris', 'Why are you so CALM?!'], ['digby', 'Forty years of listening to the quiet. You\'re not loud enough to bother it.']], { flaris: 'enraged' });
  P('digby', 'cryonyx',
    [['cryonyx', '...'], ['digby', 'Cold one. Ground\'s hard in winter. I dig it anyway.']], null,
    [['digby', 'You\'ve buried somebody too, haven\'t you.'], ['cryonyx', '*Cryonyx looks away, for just a moment.*']], { cryonyx: 'rattled' });
  P('digby', 'volt',
    [['volt', 'Old man! Old man! You\'re SO slow!'], ['digby', 'Graves don\'t run, son. Neither do I.']], null,
    [['volt', 'How do you keep catching me?!'], ['digby', 'Everybody comes to me in the end.']], { volt: 'rattled' });
  P('digby', 'grudu',
    [['grudu', 'You move the earth. Like me.'], ['digby', 'One spadeful at a time. You do it the quick way.']], null,
    [['grudu', 'The mountain respects the digger.'], ['digby', '*Digby tips his cap to the mountain.*']], null);
  P('digby', 'echo',
    [['echo', 'Your heart is so slow and steady.'], ['digby', 'Comes from the work. Nobody in my yard rushes me.']], null,
    [['echo', 'You whisper names when you swing.'], ['digby', 'Habit. Somebody ought to say them.']], { echo: 'focused' });
  P('digby', 'sikle',
    [['sikle', 'Don\'t blink.'], ['digby', 'At my age, lad, I blink when I like.']], null,
    [['sikle', 'You\'re not afraid of me.'], ['digby', 'I\'ve met everybody you ever cut. They\'re nicer now.']], { sikle: 'rattled' });
  P('digby', 'rucket',
    [['rucket', 'Armory\'s loaded, grandpa.'], ['digby', 'So\'s my shovel. Lighter, mind.']], null,
    [['rucket', 'Did you just BURY my missile?'], ['digby', 'Unexploded. Best place for it.']], { rucket: 'enraged' });
  P('digby', 'orbit',
    [['orbit', 'Everything falls toward me, eventually.'], ['digby', 'Everything falls toward me eventually, too. Downward, mostly.']], null,
    [['orbit', 'Your earth won\'t float.'], ['digby', 'Packed it in proper. It stays where I put it.']], null);
  P('digby', 'dimmi',
    [['dimmi', 'Ten chips says I outlive you, gramps.'], ['digby', 'Nobody outlives the gravekeeper. Ask the ones who bet it.']], null,
    [['dimmi', 'Alright, what\'s the house edge on a shovel?'], ['digby', 'Six feet.']], { dimmi: 'rattled' });
  P('digby', 'juko',
    [['juko', '*Juko and Digby nod to each other, slowly, the way quiet men do.*'], ['digby', 'Evening.']], null,
    [['digby', 'That big one behind you. He\'s grieving something.'], ['juko', '*Behind Juko, SOVEREIGN bows very low.*']], { juko: 'focused' });
  P('digby', 'marrow',
    [['marrow', 'The gravedigger. You keep my soldiers warm for me.'], ['digby', 'They\'re not your soldiers. They\'re somebody\'s grandad.']], { marrow: 'enraged' },
    [['marrow', 'RISE!'], ['digby', '*Digby taps the earth twice with his shovel. Nothing rises.* Stay down, now. Stay down.']], { marrow: 'rattled' });
  P('digby', 'shin',
    [['shin', 'Empty hands.'], ['digby', 'Full hands, mine. Shovel and lantern.']], null,
    [['shin', '...You hit hard for an old man.'], ['digby', 'Forty years of digging. Builds the shoulders.']], null);
  P('digby', 'valkyan',
    [['valkyan', 'I\'ve sent many to your kind of field.'], ['digby', 'I know, miss. I dug half of them.']], { valkyan: 'rattled' },
    [['valkyan', 'Do they rest well?'], ['digby', 'Every one. I see to it.']], null);
  P('digby', 'keni',
    [['keni', 'The ground answers to me.'], ['digby', 'Ground and I have an understanding. We\'ll see who it listens to.']], null,
    [['keni', 'Why won\'t this patch MOVE?!'], ['digby', 'Somebody\'s sleeping under it.']], { keni: 'enraged' });
  P('digby', 'solis',
    [['solis', 'High noon, old timer.'], ['digby', 'I work nights. Never cared for noon.']], null,
    [['solis', 'Your lantern\'s brighter than it should be.'], ['digby', 'Gets brighter the later it gets.']], null);
  P('digby', 'kari',
    [['kari', 'My chain reaps.'], ['digby', 'And I plant. Same trade, miss. Other end of it.']], null,
    [['kari', 'Do they hate me? The ones I sent you?'], ['digby', 'No. They\'re resting. Nobody hates anybody down there.']], { kari: 'rattled' });
  P('digby', 'reva',
    [['reva', 'VROOOM! Outta my way, grandpa!'], ['digby', 'Mind your engine, young lady. You\'ll wake the yard.']], null,
    [['reva', 'How is a SHOVEL blocking a CHAINSAW?!'], ['digby', 'Good steel. Older than you.']], { reva: 'enraged' });
  P('digby', 'robyn',
    [['robyn', 'I never miss.'], ['digby', 'Then I\'ll have plenty of work.']], null,
    [['robyn', 'You dug UNDER my arrow!'], ['digby', 'Got to go down to come up, miss.']], { robyn: 'rattled' });
  P('digby', 'ringo',
    [['ringo', 'Watch the rings, grandpa!'], ['digby', 'I\'m watching. I\'m always watching.']], null,
    [['ringo', 'Did you just bat my chakram with a SHOVEL?'], ['digby', 'Spade, son. Flat side.']], null);
  P('digby', 'giz',
    [['giz', 'HONK! Why the long face?'], ['digby', 'Comes with the job.']], null,
    [['giz', 'Come on, one smile!'], ['digby', '*Digby\'s beard moves, very slightly. It might have been a smile.*']], { giz: 'focused' });
  P('digby', 'chroma',
    [['chroma', 'Hi! Are you fast? Please be fast!'], ['digby', 'No, lad. But I\'m always there when you stop.']], null,
    [['chroma', 'You\'re all brown! Want a colour?'], ['digby', 'Brown\'s the colour of good earth. I\'ll keep it, thanks.']], null);
  P('digby', 'spindle',
    [['spindle', 'Everyone has strings.'], ['digby', 'Mine got cut a long time ago. Lantern\'s on a chain, though.']], null,
    [['spindle', 'Your dead don\'t dance.'], ['digby', 'They\'re not puppets. That\'s rather the point.']], { spindle: 'rattled' });
  P('digby', 'maren',
    [['maren', 'The tide brings everything home.'], ['digby', 'So do I, miss. Slower.']], null,
    [['maren', 'You\'ve buried sailors.'], ['digby', 'Every one the sea gave back. Proper stones, all of them.']], { maren: 'focused' });
  P('digby', 'null',
    [['null', 'I am the ninth seed. I am not here.'], ['digby', 'I\'ve a stone for people who aren\'t here. You\'d not like it.']], { null: 'rattled' },
    [['null', 'Will anyone remember me?'], ['digby', 'I will. I remember all of them.']], null);
  P('digby', 'zephra',
    [['zephra', 'The wind scatters everything.'], ['digby', 'Not my earth. Packed it with care.']], null,
    [['zephra', 'Your lantern won\'t blow out.'], ['digby', 'Been lit forty years. It\'s stubborn. Like me.']], null);
  P('digby', 'sumi',
    [['sumi', 'One last stroke.'], ['digby', 'I carve names. You paint them. We\'d get on.']], null,
    [['sumi', 'Whose names do you carve?'], ['digby', 'Everybody\'s. Even the ones nobody came for.']], { sumi: 'focused' });
  P('digby', 'somni',
    [['somni', '*yawn* ...is it bedtime?'], ['digby', 'For you, maybe. I work nights.']], null,
    [['somni', 'Your graveyard dreams very peacefully.'], ['digby', 'Good. That\'s all I want for it.']], null);
  P('digby', 'hush',
    [['hush', '*Hush bows, silently.*'], ['digby', '*Digby lifts his lantern in reply.*']], null,
    [['hush', '*Hush mimes digging a hole, and climbing into it.*'], ['digby', 'Not yet, lad. Not for a long time yet.']], { hush: 'rattled' });
  P('digby', 'duko',
    [['duko', 'Two halves. One fight.'], ['digby', 'Two graves, then. I\'ll make them the same size.']], null,
    [['duko', 'Which half goes in first?'], ['digby', 'Neither. You\'re not dead. You\'re just losing.']], { duko: 'enraged' });
  P('digby', 'bragg',
    [['bragg', 'The GREAT BRAGG will be remembered FOREVER!'], ['digby', 'That\'s what they all say. I\'ve got their stones.']], { bragg: 'rattled' },
    [['bragg', 'Put on my stone that I was the BIGGEST!'], ['digby', 'Takes more chisel. I\'ll charge extra.']], null);
  P('digby', 'tempo',
    [['tempo', 'Every piece goes back in the box.'], ['digby', 'Aye. I\'m the box.']], null,
    [['tempo', 'You play very slowly.'], ['digby', 'There\'s no clock in a graveyard, miss.']], { tempo: 'focused' });
  P('digby', 'superior',
    [['superior', 'Heroes don\'t need graves. We\'re LEGENDS.'], ['digby', 'Legends need the biggest ones.']], { superior: 'enraged' },
    [['superior', 'Nobody will ever bury ME.'], ['digby', 'Somebody always does. Usually me.']], null);
  P('digby', 'nyx',
    [['nyx', '...'], ['digby', 'Cold and dark. You\'d like the yard at night.']], null,
    [['nyx', 'Black ice. Black earth.'], ['digby', 'Both quiet. Both keep things.']], null);
  P('digby', 'rumble',
    [['rumble', 'BOOOOM.'], ['digby', 'Shh. People are sleeping.']], { rumble: 'rattled' },
    [['rumble', 'The thunder always comes late.'], ['digby', 'So does everybody, to my gate.']], null);
  P('digby', 'fern',
    [['fern', 'You turn the earth over.'], ['digby', 'Best thing for it. Flowers grow on graves better than anywhere.']], null,
    [['fern', 'Can I plant something on each of them?'], ['digby', '*Digby stops, and looks at her for a long moment.* I\'d like that.']], { fern: 'focused' });
  P('digby', 'vesper',
    [['vesper', 'I sing, and the dead sing back.'], ['digby', 'Leave mine out of it. They\'ve sung enough.']], null,
    [['vesper', 'Your graveyard is so quiet.'], ['digby', 'That\'s how it\'s supposed to be.']], null);
  P('digby', 'techmaster',
    [['techmaster', 'I can hack anything, old man.'], ['digby', 'Hack a hole in the ground, then.']], null,
    [['techmaster', 'Your lantern\'s not on ANY network!'], ['digby', 'It\'s on a candle.']], { techmaster: 'enraged' });
  P('digby', 'shutter',
    [['shutter', 'Hold still, I want the shot.'], ['digby', 'Take it now, miss. I\'m not getting any younger.']], null,
    [['shutter', 'You\'re very easy to photograph.'], ['digby', 'I stand still for a living.']], null);
  P('digby', 'aster',
    [['aster', 'I can draw you in the stars.'], ['digby', 'Draw the yard, miss. I\'d like them to see it from up there.']], null,
    [['aster', 'Your lantern looks like a star.'], ['digby', 'Only one some of them get, for a while.']], { aster: 'focused' });
  P('digby', 'queenie',
    [['queenie', 'Find the lady, old timer?'], ['digby', 'I find everyone, sooner or later.']], null,
    [['queenie', 'You\'re no fun.'], ['digby', 'I\'m a gravekeeper, miss. It\'s in the contract.']], { queenie: 'rattled' });
  P('digby', 'birert',
    [['birert', 'Hello. I have depth.'], ['digby', 'Six feet of it, if you like.']], null,
    [['birert', 'You cannot bury a model.'], ['digby', 'Watch me.']], { birert: 'rattled' });
  P('mano', 'flaris',
    [['mano', 'Flaris! I have your poster! The one with the fire!'], ['flaris', 'Which one? They\'ve ALL got fire!']], null,
    [['flaris', 'Quit clapping every time I hit you!'], ['mano', 'I can\'t help it! That one was really good!']], { flaris: 'rattled' });
  P('mano', 'cryonyx',
    [['mano', 'Mister Cryonyx! Could you sign my... no? Okay.'], ['cryonyx', '...']], null,
    [['mano', '*Mano\'s glove is frozen solid. He knocks on it.* Hello? Anyone in there?'], ['cryonyx', '*Cryonyx very nearly smiles.*']], { cryonyx: 'focused' });
  P('mano', 'volt',
    [['volt', 'You\'re the guy who yells my name from the front row!'], ['mano', 'VOLT! VOLT! VOLT! ...sorry. Habit.']], null,
    [['volt', 'Your hands are faster than you are!'], ['mano', 'I know! I\'m trying to catch up with them!']], null);
  P('mano', 'grudu',
    [['mano', 'Can I shake your hand, Grudu?'], ['grudu', '*Grudu offers one enormous stone hand. The glove shakes it, and holds its own.*']], null,
    [['grudu', 'The mountain has felt hands like these before.'], ['mano', 'They\'re borrowed! I\'m giving them back one day!']], { grudu: 'focused' });
  P('mano', 'echo',
    [['echo', 'Your hands have a heartbeat. It isn\'t yours.'], ['mano', 'Yeah, it came with them. It\'s a nice one, though.']], null,
    [['echo', 'There is so much applause in you.'], ['mano', 'Years of practice!']], null);
  P('mano', 'sikle',
    [['sikle', 'Don\'t blink.'], ['mano', 'I never blink at your matches! I don\'t want to miss anything!']], null,
    [['sikle', 'You see everything.'], ['mano', 'Front row, Sikle. Front row.']], { sikle: 'rattled' });
  P('mano', 'rucket',
    [['rucket', 'Out of the way, fanboy.'], ['mano', 'Rucket! Will you sign my glove?']], null,
    [['rucket', 'Those gloves just slapped a rocket out of the AIR!'], ['mano', 'They do that! I don\'t know how either!']], { rucket: 'enraged' });
  P('mano', 'orbit',
    [['orbit', 'Everything comes back around.'], ['mano', 'The gloves did! Right after the Bearer fell.']], null,
    [['orbit', 'Your hands pull at things, the way I do.'], ['mano', 'Is that why I keep catching stuff?']], null);
  P('mano', 'dimmi',
    [['dimmi', 'Ten chips on the guy with the big hands. Ten more against.'], ['mano', 'Which one\'s me?']], null,
    [['dimmi', 'Kid, I\'ve bet against you three times this year.'], ['mano', 'And I clapped every time you won!']], { dimmi: 'rattled' });
  P('mano', 'juko',
    [['mano', 'Juko! I was there! On the road! I clapped so hard!'], ['juko', '*Juko nods, very slightly.*']], null,
    [['mano', 'Your big friend and my big friend should meet.'], ['juko', '*Behind Juko, SOVEREIGN looks at the gloves for a long moment.*']], { juko: 'focused' });
  P('mano', 'marrow',
    [['marrow', 'Lovely hands. I\'ll keep the bones.'], ['mano', 'They\'re not even MY hands!']], null,
    [['marrow', 'Hold still and clap for me.'], ['mano', 'No! You\'re the one I don\'t clap for!']], { marrow: 'enraged' });
  P('mano', 'shin',
    [['shin', 'You fight with your hands open.'], ['mano', 'I fight with whatever the hands feel like!']], null,
    [['shin', 'There is no discipline in it.'], ['mano', 'There\'s a LOT of enthusiasm in it.']], { shin: 'rattled' });
  P('mano', 'valkyan',
    [['valkyan', 'I have watched many fighters from the red sky. Never one with hands like yours.'], ['mano', 'I have! Well, I\'ve seen the hands. From the wrong side.']], null,
    [['valkyan', 'You fight like you have nothing to lose.'], ['mano', 'I\'m just happy to be down here!']], null);
  P('mano', 'keni',
    [['keni', 'Mind the sand. It gets into everything.'], ['mano', 'Even the gloves? Aw. They hate that.']], null,
    [['keni', 'Your hands are bigger than my dunes.'], ['mano', 'Sometimes! It depends how excited they get!']], null);
  P('mano', 'robyn',
    [['robyn', 'Hold still, I\'ve got the shot.'], ['mano', '*The glove catches the arrow, and politely hands it back.*']], { robyn: 'rattled' },
    [['robyn', 'How do you keep catching them?!'], ['mano', 'I don\'t! The gloves do! I just watch!']], null);
  P('mano', 'reva',
    [['reva', 'Big gloves, huh? I\'ve got a chainsaw. Wanna trade?'], ['mano', 'NO. Sorry. No. They\'re borrowed.']], null,
    [['reva', 'You\'re slow, front-row guy!'], ['mano', 'The hands aren\'t!']], { reva: 'enraged' });
  P('mano', 'maren',
    [['maren', 'I keep score on Flaris. Who keeps score on you?'], ['mano', 'Nobody! I keep score on everybody else!']], null,
    [['maren', 'Twelve hits. Not bad.'], ['mano', 'You were counting?! Can I see the list?']], null);
  P('mano', 'null',
    [['null', 'You\'re the one who claps for the ninth seed.'], ['mano', 'Every year! Somebody has to!']], { null: 'focused' },
    [['null', 'You remember me.'], ['mano', 'Course I do. Big hand for NULL, everybody!']], null);
  P('mano', 'ringo',
    [['ringo', 'I\'ve never dropped a thing, gloves.'], ['mano', 'Neither have they! We should start a club!']], null,
    [['ringo', 'Your hands keep catching my rings!'], ['mano', 'They really like your act!']], { ringo: 'rattled' });
  P('mano', 'spindle',
    [['spindle', 'I hung on strings for ninety years. Who works yours?'], ['mano', 'Nobody! I just let the gloves go where they want.']], null,
    [['spindle', 'I cut my strings during the applause.'], ['mano', 'I was probably the one clapping. Sorry!']], { spindle: 'focused' });
  P('mano', 'hush',
    [['hush', '*Hush mimes a pair of enormous gloves. Mano can feel them.*'], ['mano', 'Hey! Those are good! Those are REALLY good!']], null,
    [['mano', 'Big hand for Hush!'], ['hush', '*Hush mimes clapping. Somehow it\'s louder than Mano\'s.*']], { hush: 'focused' });
  P('mano', 'kari',
    [['kari', 'My chain doesn\'t care how big your hands are.'], ['mano', 'The hands care! They\'re very proud!']], null,
    [['kari', 'Let go of my chain!'], ['mano', 'I\'m trying! I\'m not the one holding it!']], { kari: 'enraged' });
  P('mano', 'solis',
    [['solis', 'I bring the dawn.'], ['mano', 'I bring the applause! For the dawn!']], null,
    [['solis', 'You cheer even when you\'re losing.'], ['mano', 'Especially then! Somebody just did something great.']], null);
  P('mano', 'zephra',
    [['zephra', 'The wind can\'t be held.'], ['mano', 'The gloves can hold anything! Probably. Let me try.']], null,
    [['zephra', 'Let go of the breeze.'], ['mano', 'It slipped through my fingers anyway!']], null);
  P('mano', 'sumi',
    [['sumi', 'I could draw those hands.'], ['mano', 'Draw me a pair too! Mine are on loan!']], null,
    [['sumi', 'You\'ve got ink on the gloves.'], ['mano', 'Oh no. Oh no, they hate that.']], { sumi: 'rattled' });
  P('mano', 'somni',
    [['somni', 'I have dreamed of hands like those.'], ['mano', 'Me too! In mine they\'re always clapping.']], null,
    [['somni', 'Sleep, and the hands will sleep with you.'], ['mano', 'They don\'t sleep! I\'ve checked!']], null);
  P('mano', 'duko',
    [['duko', 'Two sides. Two hands.'], ['mano', 'And two eyes! It\'s a set!']], null,
    [['duko', 'One hand gives. The other takes.'], ['mano', 'Mine both just clap!']], null);
  P('mano', 'bragg',
    [['bragg', 'Front row, huh? I\'m used to fans.'], ['mano', 'I\'m used to clapping for you! Wait. Should I stop?']], null,
    [['bragg', 'How are your hands BIGGER than me?!'], ['mano', 'They get excited! Same as you!']], { bragg: 'enraged' });
  P('mano', 'tempo',
    [['tempo', 'I\'ve calculated every move you have.'], ['mano', 'Even the gloves? I can\'t even calculate the gloves.']], null,
    [['tempo', 'The hands aren\'t in my model.'], ['mano', 'They aren\'t in mine either!']], { tempo: 'rattled' });
  P('mano', 'giz',
    [['giz', 'Big white gloves! You\'re one of us!'], ['mano', 'Am I a clown?! I\'ve always wanted to be a clown!']], null,
    [['giz', 'HONK.'], ['mano', '*Mano claps once. Somewhere in the glove, something honks back.*']], null);
  P('mano', 'superior',
    [['superior', 'A fan. How adorable. Kneel.'], ['mano', 'I\'m a fan of the OTHER heroes.']], { superior: 'enraged' },
    [['superior', 'I could crush those gloves with one hand.'], ['mano', 'They\'ve been crushed before! They came back!']], null);
  P('mano', 'nyx',
    [['nyx', 'Your eyes see in the dark?'], ['mano', 'They see a lot of places. I\'m not sure where they\'ve been.']], null,
    [['nyx', 'Stop staring at me.'], ['mano', 'I can\'t! They\'re googly!']], { nyx: 'rattled' });
  P('mano', 'rumble',
    [['rumble', 'BOOM! BOOM! CLAP ALONG!'], ['mano', 'I\'m clapping! I\'m clapping!']], null,
    [['rumble', 'Nobody keeps the beat like you!'], ['mano', 'Front row, Rumble! Every beat!']], null);
  P('mano', 'fern',
    [['fern', 'Hold the leaves gently, please.'], ['mano', 'The gloves are VERY gentle! Mostly!']], null,
    [['fern', 'Your gloves squashed my sprout.'], ['mano', 'Sorry! I\'ll clap for it! That helps! Probably!']], { fern: 'enraged' });
  P('mano', 'vesper',
    [['vesper', 'I sang to the dark, and the dark sang back.'], ['mano', 'I clapped at the dark, and it gave me gloves!']], null,
    [['vesper', 'Your clapping echoes beautifully.'], ['mano', 'You should hear it from the front row!']], null);
  P('mano', 'techmaster',
    [['techmaster', 'Let me just hack those hands real quick.'], ['mano', 'Good luck! I can\'t even get them to stop!']], null,
    [['techmaster', 'The gloves don\'t run ANY software!'], ['mano', 'They run on applause!']], { techmaster: 'enraged' });
  P('mano', 'shutter',
    [['shutter', 'Big smile! The hands too!'], ['mano', '*Both gloves give a thumbs up for the photo.*']], null,
    [['shutter', 'You\'re in the background of every shot I\'ve ever taken.'], ['mano', 'Front row! That\'s me!']], { shutter: 'focused' });
  P('mano', 'aster',
    [['aster', 'I can draw you in the stars.'], ['mano', 'Draw the gloves! They\'d look amazing up there!']], null,
    [['aster', 'Your flicks look like little stars.'], ['mano', 'The Bearer taught them that!']], null);
  P('mano', 'queenie',
    [['queenie', 'Find the lady, big hands?'], ['mano', 'The gloves already found her. Sorry.']], { queenie: 'rattled' },
    [['queenie', 'Nobody\'s allowed hands that big at my table.'], ['mano', 'I\'m not cheating! They just came like this!']], null);
  P('mano', 'chroma',
    [['chroma', 'Am I the brightest thing you\'ve ever seen?'], ['mano', 'Top three! The Bearer\'s laser is up there!']], { chroma: 'rattled' },
    [['chroma', 'Your gloves are SO white.'], ['mano', 'I wash them every night!']], null);
  P('mano', 'birert',
    [['birert', 'Hello. I have depth.'], ['mano', 'Hello! I have gloves!']], null,
    [['birert', 'Your hands are higher-poly than the rest of you.'], ['mano', 'I don\'t know what that means, but THANK you!']], null);
  P('mano', 'masque',
    [['masque', 'Those are very good hands. We could use hands.'], ['mano', 'I know! They\'re all I\'ve got!']], null,
    [['mano', 'Can your big friend do shadow puppets?'], ['masque', 'It can do ONE shadow puppet. It\'s a bird. Say it\'s a bird.']], null);
  P('mano', 'digby',
    [['digby', 'Those gloves were somebody\'s, once. Rest easy.'], ['mano', 'They\'re not gone! They\'re just between hands!']], null,
    [['digby', 'You clap at funerals as well?'], ['mano', 'For the life they had! Somebody has to!']], { digby: 'focused' });
  P('piper', 'flaris',
    [['flaris', 'Play something with a bit of FIRE in it!'], ['piper', 'I don\'t do requests. The floor does.']], null,
    [['flaris', 'What is that THING on your neck?!'], ['piper', 'Pip. He\'s fireproof. Probably. Pip, go find out.']], { flaris: 'rattled' });
  P('piper', 'cryonyx',
    [['piper', 'Cold floors don\'t carry a tune.'], ['cryonyx', '...']], null,
    [['cryonyx', '*Frost creeps over the floor. Under it, something still hums.*'], ['piper', 'He doesn\'t mind the cold. He minds you.']], { cryonyx: 'focused' });
  P('piper', 'volt',
    [['volt', 'Hey! You\'re the pipe girl from the steps!'], ['piper', 'You never tipped, Volt.']], null,
    [['volt', 'How is the FLOOR hitting me?!'], ['piper', 'You stood on the wrong note.']], { volt: 'rattled' });
  P('piper', 'grudu',
    [['grudu', 'The ground speaks to me.'], ['piper', 'It sings to me. Different thing.']], null,
    [['grudu', 'There is something under my stone.'], ['piper', 'There\'s something under everybody\'s stone. Mine\'s just bigger.']], { grudu: 'focused' });
  P('piper', 'echo',
    [['echo', 'Your song has a second voice. Under the floor.'], ['piper', 'Most people can\'t hear it. You can?']], null,
    [['echo', 'We should play together.'], ['piper', 'After. If Pip hasn\'t bitten you.']], null);
  P('piper', 'sikle',
    [['sikle', 'Don\'t blink.'], ['piper', 'Snakes don\'t blink. Pip, show him.']], null,
    [['sikle', 'The hatchling. It\'s watching me.'], ['piper', 'It\'s watching your neck, actually.']], { sikle: 'rattled' });
  P('piper', 'rucket',
    [['rucket', 'Out of my way, busker.'], ['piper', 'Rocket boy. Ground\'s that way.']], null,
    [['rucket', 'The FLOOR keeps biting my rockets!'], ['piper', 'It doesn\'t like loud things it didn\'t invite.']], { rucket: 'enraged' });
  P('piper', 'orbit',
    [['orbit', 'Everything that goes down comes back up.'], ['piper', 'You\'d know. You should see what comes up for me.']], null,
    [['orbit', 'Your song pulls on things.'], ['piper', 'Only the big ones.']], null);
  P('piper', 'dimmi',
    [['dimmi', 'Twenty chips says the snake bites first.'], ['piper', 'Pip always bites first. Keep your chips.']], null,
    [['dimmi', 'I\'ve been tipping you for years, kid.'], ['piper', 'In buttons, Dimmi. You tipped in buttons.']], { dimmi: 'rattled' });
  P('piper', 'juko',
    [['piper', 'You walk with something big behind you, too.'], ['juko', '*Juko looks at the floor under Piper for a long moment.*']], null,
    [['juko', '*Behind Juko, SOVEREIGN tilts its head at the humming floor.*'], ['piper', 'Yours stands behind you. Mine waits under me.']], { juko: 'focused' });
  P('piper', 'marrow',
    [['marrow', 'Snake bones. Delightful.'], ['piper', 'He\'s using them, thanks.']], null,
    [['marrow', 'Play me a funeral march.'], ['piper', 'Only if it\'s yours.']], { marrow: 'enraged' });
  P('piper', 'shin',
    [['shin', 'A pipe is not a weapon.'], ['piper', 'No. It\'s a leash.']], null,
    [['shin', 'There is no form in what you do.'], ['piper', 'There\'s a melody. That\'s enough.']], { shin: 'rattled' });
  P('piper', 'valkyan',
    [['valkyan', 'I have heard a song like yours under the red sky.'], ['piper', 'Did something big come up to listen?']], null,
    [['valkyan', 'Your music has teeth.'], ['piper', 'Most good music does.']], null);
  P('piper', 'keni',
    [['keni', 'Mind the sand. It gets into everything.'], ['piper', 'Even the pipe. That\'s why it buzzes.']], null,
    [['keni', 'Something moved under my dunes.'], ['piper', 'Wasn\'t me. Well. Was me. Wasn\'t my fault.']], null);
  P('piper', 'robyn',
    [['robyn', 'Hold still, I\'ve got the shot.'], ['piper', 'You\'ve got the shot. He\'s got the floor.']], { robyn: 'rattled' },
    [['robyn', 'I can\'t aim at the floor!'], ['piper', 'No one can. That\'s the trick.']], null);
  P('piper', 'reva',
    [['reva', 'A flute?! I\'ve got a CHAINSAW!'], ['piper', 'It\'s a pipe. And you\'ve got about three seconds.']], null,
    [['reva', 'Make it stop humming!'], ['piper', 'It\'s not me humming. It\'s under you.']], { reva: 'enraged' });
  P('piper', 'maren',
    [['maren', 'You keep score on anybody?'], ['piper', 'Just the coins in the hat.']], null,
    [['maren', 'Fourteen hits from a snake. That\'s a first.'], ['piper', 'Write him down. He\'d like that.']], null);
  P('piper', 'null',
    [['null', 'I heard you from the arena. Every night.'], ['piper', 'You were the only one who stopped to listen.']], { null: 'focused' },
    [['null', 'Your song doesn\'t glitch.'], ['piper', 'It\'s been played too many times to break.']], null);
  P('piper', 'ringo',
    [['ringo', 'A street act! Respect.'], ['piper', 'A juggler. Professional courtesy, then.']], null,
    [['ringo', 'Your snake caught my ring!'], ['piper', 'He thinks it\'s a hoop. Let him have it.']], { ringo: 'rattled' });
  P('piper', 'spindle',
    [['spindle', 'You\'ve got strings too, charmer. Just under the floor.'], ['piper', 'Mine pull the other way.']], null,
    [['spindle', 'I danced on strings for ninety years.'], ['piper', 'I can play you something to dance to, then.']], { spindle: 'focused' });
  P('piper', 'hush',
    [['hush', '*Hush mimes covering their ears.*'], ['piper', 'Rude. Accurate, but rude.']], null,
    [['hush', '*Hush mimes a snake. Pip hisses at it.*'], ['piper', 'He doesn\'t like the competition.']], { hush: 'focused' });
  P('piper', 'kari',
    [['kari', 'My chain\'s longer than your snake.'], ['piper', 'Pip, hear that? She thinks so.']], null,
    [['kari', 'Get it OFF my chain!'], ['piper', 'He thinks it\'s his sister.']], { kari: 'enraged' });
  P('piper', 'solis',
    [['solis', 'I bring the dawn.'], ['piper', 'Good. I play nights.']], null,
    [['solis', 'Your shadow has scales.'], ['piper', 'Everybody\'s shadow has something.']], null);
  P('piper', 'zephra',
    [['zephra', 'The wind plays music too.'], ['piper', 'The wind plays my pipe when I\'m not looking. Never asks.']], null,
    [['zephra', 'Your song carries far.'], ['piper', 'Down, mostly.']], null);
  P('piper', 'sumi',
    [['sumi', 'Hold still. I want to draw the snake.'], ['piper', 'He\'ll want to see it. Then he\'ll want to eat it.']], null,
    [['sumi', 'The ink won\'t take on scales.'], ['piper', 'Nothing takes on scales. That\'s the point.']], { sumi: 'rattled' });
  P('piper', 'somni',
    [['somni', 'A lullaby. How sweet.'], ['piper', 'Yours put people to sleep. Mine wakes something up.']], null,
    [['somni', 'Sleep, charmer.'], ['piper', 'Can\'t. He\'s listening.']], null);
  P('piper', 'duko',
    [['duko', 'Two sides to every song.'], ['piper', 'Above the floor, and under it.']], null,
    [['duko', 'One hears. One answers.'], ['piper', 'You get it. Nobody gets it.']], null);
  P('piper', 'bragg',
    [['bragg', 'I don\'t take requests from buskers.'], ['piper', 'Good. I wasn\'t going to play you one.']], null,
    [['bragg', 'Your snake is staring at me!'], ['piper', 'He\'s sizing you up. He does that with dinner.']], { bragg: 'enraged' });
  P('piper', 'tempo',
    [['tempo', 'I\'ve calculated every note you know.'], ['piper', 'Calculate the ones under the floor.']], null,
    [['tempo', 'The hum isn\'t in my model.'], ['piper', 'It\'s not in mine either. I just play.']], { tempo: 'rattled' });
  P('piper', 'giz',
    [['giz', 'Street performer! My people!'], ['piper', 'You honk. I play. Let\'s see who gets more coins.']], null,
    [['giz', 'HONK.'], ['piper', '*Pip hisses at the horn, very offended.*']], null);
  P('piper', 'superior',
    [['superior', 'Play me an anthem, busker.'], ['piper', 'I only play for things that deserve it.']], { superior: 'enraged' },
    [['superior', 'I don\'t fear a snake.'], ['piper', 'You haven\'t met his mother.']], null);
  P('piper', 'nyx',
    [['nyx', 'Snakes see in the dark.'], ['piper', 'So do you. You two should talk.']], null,
    [['nyx', 'The hatchling keeps finding me.'], ['piper', 'He smells the cold on you.']], { nyx: 'rattled' });
  P('piper', 'rumble',
    [['rumble', 'GIVE ME A BEAT!'], ['piper', 'I play tunes, not beats. The floor does the beat.']], null,
    [['rumble', 'Your floor\'s got RHYTHM!'], ['piper', 'Nine years of practice under there.']], null);
  P('piper', 'fern',
    [['fern', 'Is your snake hungry?'], ['piper', 'Always. But he doesn\'t eat leaves.']], null,
    [['fern', 'The ground is warm where you play.'], ['piper', 'He sleeps under it. Big animals run warm.']], { fern: 'enraged' });
  P('piper', 'vesper',
    [['vesper', 'You sing to the ground, and it sings back.'], ['piper', 'And you sing to the dark. Same trick.']], null,
    [['vesper', 'Play a harmony with me.'], ['piper', 'After. Pip doesn\'t like bats.']], null);
  P('piper', 'techmaster',
    [['techmaster', 'Let me just remix your little tune.'], ['piper', 'Go ahead. The floor won\'t answer it.']], null,
    [['techmaster', 'Your snake isn\'t on ANY network!'], ['piper', 'He\'s on the oldest one there is.']], { techmaster: 'enraged' });
  P('piper', 'shutter',
    [['shutter', 'Big smile! And the snake!'], ['piper', '*Pip shows every one of his teeth for the camera.*']], null,
    [['shutter', 'I\'ve got a hundred photos of you on the steps.'], ['piper', 'And not one coin in the hat.']], { shutter: 'focused' });
  P('piper', 'aster',
    [['aster', 'Your notes look like stars.'], ['piper', 'The ones that go up do. The rest go down.']], null,
    [['aster', 'Is there a constellation for snakes?'], ['piper', 'There is now. Draw it.']], null);
  P('piper', 'queenie',
    [['queenie', 'Find the lady, charmer?'], ['piper', 'Under which floorboard?']], { queenie: 'rattled' },
    [['queenie', 'No snakes at my table!'], ['piper', 'He\'s not at it. He\'s under it.']], null);
  P('piper', 'chroma',
    [['chroma', 'Am I the brightest thing you\'ve ever seen?'], ['piper', 'You\'re the loudest thing I\'ve ever seen.']], { chroma: 'rattled' },
    [['chroma', 'Your snake is so... teal.'], ['piper', 'He heard that. He agrees.']], null);
  P('piper', 'birert',
    [['birert', 'Hello. I have depth.'], ['piper', 'So does the floor. Want to see?']], null,
    [['birert', 'The snake is very smooth-shaded.'], ['piper', 'I\'ll tell him. He likes compliments.']], null);
  P('piper', 'masque',
    [['masque', 'Your basket\'s got a curtain-raiser in it.'], ['piper', 'Pip. His name\'s Pip.']], null,
    [['masque', 'SOLILOQUY would like to know if the snake sings.'], ['piper', 'He hums. When he\'s in the mood.']], null);
  P('piper', 'digby',
    [['digby', 'Something\'s moving under the floor. I know a dig when I hear one.'], ['piper', 'Not a dig. A swim.']], null,
    [['digby', 'Mind my graves.'], ['piper', 'He goes round them. He\'s polite like that.']], { digby: 'focused' });
  P('piper', 'mano',
    [['mano', 'Piper! I clap for you on the steps every night!'], ['piper', 'You\'re the only one who does.']], null,
    [['mano', 'Is your big friend down there? Mine\'s up there!'], ['piper', '*Under the floor, something hums back at the gloves.*']], null);
  P('doodle', 'flaris',
    [['flaris', 'A cartoon? Do you even BURN?'], ['doodle', 'Only for a second. Then my face goes black and my hair stands up.']], null,
    [['flaris', 'I set you on FIRE and you just... blinked!'], ['doodle', '*DOODLE blinks again. A little puff of smoke comes out.*']], { flaris: 'rattled' });
  P('doodle', 'cryonyx',
    [['doodle', 'Brr! Somebody turn the heating on!'], ['cryonyx', '...']], null,
    [['cryonyx', '*Ice spreads over the floor.*'], ['doodle', '*DOODLE skates across it on one foot, bowing.*']], { cryonyx: 'focused' });
  P('doodle', 'volt',
    [['volt', 'Ha! You\'re like a cartoon!'], ['doodle', 'I\'m EXACTLY like a cartoon. That\'s the whole act.']], null,
    [['volt', 'I zapped you and your skeleton lit up!'], ['doodle', 'Everybody\'s does. Most people just don\'t show it.']], null);
  P('doodle', 'grudu',
    [['grudu', 'I am made of stone.'], ['doodle', 'I\'m made of ink. Let\'s see which drops further.']], null,
    [['grudu', 'Where do you keep pulling anvils from?'], ['doodle', 'Behind my back. Same as everyone.']], { grudu: 'rattled' });
  P('doodle', 'echo',
    [['echo', 'Your footsteps don\'t sound like anyone else\'s.'], ['doodle', 'They go \'boing\'. I can\'t help it.']], null,
    [['echo', 'Something laughs in your echo.'], ['doodle', 'That\'ll be him. He always got the last laugh.']], null);
  P('doodle', 'sikle',
    [['sikle', 'Don\'t blink.'], ['doodle', 'I blink with my whole face. You\'ll see it coming.']], null,
    [['sikle', 'I cut you in half. You just... stuck back together.'], ['doodle', 'Only on the outside. On the inside I\'m very upset.']], { sikle: 'rattled' });
  P('doodle', 'rucket',
    [['rucket', 'Outta my way, ink blot.'], ['doodle', 'Watch your step, rocket boy. There\'s a hole there.'], ['rucket', 'There\'s NO hole there.'], ['doodle', 'There is now.']], { rucket: 'enraged' },
    [['rucket', 'I went down a HOLE and came out the CEILING!'], ['doodle', 'Portable. You can borrow it.']], null);
  P('doodle', 'orbit',
    [['orbit', 'What goes up must come down.'], ['doodle', 'Not until you look down. Everybody knows that.']], null,
    [['orbit', 'You stood on thin air for four whole seconds.'], ['doodle', 'I didn\'t look. That\'s the trick.']], { orbit: 'focused' });
  P('doodle', 'dimmi',
    [['dimmi', 'Twenty chips says the anvil misses.'], ['doodle', 'Twenty says it doesn\'t. Look up.']], null,
    [['dimmi', 'House always wins, kid.'], ['doodle', 'I AM the house. I mean the stage. Same thing.']], { dimmi: 'rattled' });
  P('doodle', 'juko',
    [['doodle', 'Is that big shadow behind you part of the act?'], ['juko', '*Juko shakes his head, very slowly.*']], null,
    [['juko', '*Behind Juko, SOVEREIGN watches DOODLE pull a ladder out of nowhere.*'], ['doodle', 'Want one? I\'ve got two.']], null);
  P('doodle', 'marrow',
    [['marrow', 'I collect bones. Do you have any?'], ['doodle', 'Only when I get hit by lightning.']], null,
    [['marrow', 'You are the most unsatisfying thing I have ever fought.'], ['doodle', 'Thank you! I work at it.']], { marrow: 'enraged' });
  P('doodle', 'shin',
    [['shin', 'There is no technique in what you do.'], ['doodle', 'There\'s timing. Timing\'s a technique.']], null,
    [['shin', 'A mallet is not a martial art.'], ['doodle', 'It is if you hold it right.']], { shin: 'rattled' });
  P('doodle', 'valkyan',
    [['valkyan', 'You fight like a jester.'], ['doodle', 'Thank you! Jesters had the best lines.']], null,
    [['valkyan', 'Nothing I do lands where I aim it.'], ['doodle', 'Things don\'t land where you aim. They land where it\'s funny.']], null);
  P('doodle', 'keni',
    [['keni', 'Mind the sand.'], ['doodle', 'I\'ll mind the sand. Will you mind the anvil?']], null,
    [['keni', 'You dug a hole in MY dunes.'], ['doodle', 'I didn\'t dig it. I brought it with me.']], null);
  P('doodle', 'robyn',
    [['robyn', 'Hold still, I\'ve got the shot.'], ['doodle', '*DOODLE holds very still. A bullseye appears on her chest. She paints it on someone else.*']], { robyn: 'rattled' },
    [['robyn', 'My arrow went round you!'], ['doodle', 'I asked it nicely.']], null);
  P('doodle', 'reva',
    [['reva', 'I\'ve got a CHAINSAW!'], ['doodle', 'I\'ve got a mallet. Mine never runs out of fuel.']], null,
    [['reva', 'You cut a hole in the floor and I FELL IN IT!'], ['doodle', 'That\'s on you. You were the one with the saw.']], { reva: 'enraged' });
  P('doodle', 'maren',
    [['maren', 'You keep score?'], ['doodle', 'I keep a scrapbook. It\'s mostly anvils.']], null,
    [['maren', 'You got flattened four times and you\'re still standing.'], ['doodle', 'I pop back. It\'s in my contract.']], null);
  P('doodle', 'null',
    [['null', 'You don\'t follow the rules either.'], ['doodle', 'Different rules. Mine come with a laugh track.']], { null: 'focused' },
    [['null', 'You were drawn in. Like me. By someone.'], ['doodle', 'By him. He drew me in the margin. And now I draw myself.']], null);
  P('doodle', 'ringo',
    [['ringo', 'A fellow showman! Respect.'], ['doodle', 'Fellow juggler too. Watch: anvil, pie, piano.']], null,
    [['ringo', 'Where did the PIANO come from?!'], ['doodle', 'I didn\'t say I could catch the piano.']], null);
  P('doodle', 'spindle',
    [['spindle', 'I danced on strings for nine years.'], ['doodle', 'I danced in a margin for nine years. Bet my shoes were bigger.']], null,
    [['spindle', 'You can\'t cut a cartoon\'s strings.'], ['doodle', 'Nope. Nobody holds mine.']], null);
  P('doodle', 'hush',
    [['hush', '*Hush mimes pulling a rope.*'], ['doodle', '*DOODLE mimes pulling it back. Then she pulls out a real rope.*']], null,
    [['hush', '*Hush mimes being squashed flat.*'], ['doodle', 'Very good! Now do the noise. Oh. Right.']], null);
  P('doodle', 'kari',
    [['kari', 'My chain\'s longer than your arm.'], ['doodle', 'My arm can be as long as it likes.']], null,
    [['kari', 'You stretched your ARM across the stage!'], ['doodle', 'Rubber hose. Bends anywhere.']], { kari: 'rattled' });
  P('doodle', 'solis',
    [['solis', 'I bring the dawn.'], ['doodle', 'I bring the dynamite. Let\'s see whose sunrise is bigger.']], null,
    [['solis', 'You turned black when my light hit you.'], ['doodle', 'I\'m black and white. You just found the black bit.']], null);
  P('doodle', 'zephra',
    [['zephra', 'The wind takes everything in the end.'], ['doodle', 'Not me. I hold onto my hat. Then I hold onto my head.']], null,
    [['zephra', 'I blew you clean off the stage.'], ['doodle', 'And I walked back on from the other side! Did you see?']], null);
  P('doodle', 'sumi',
    [['sumi', 'Hold still. I want to draw you.'], ['doodle', 'Somebody already did! Do me with a bigger mallet.']], null,
    [['sumi', 'The ink on you is still wet.'], ['doodle', 'It never dries. That\'s how I stay in the picture.']], { sumi: 'focused' });
  P('doodle', 'somni',
    [['somni', 'Sleep...'], ['doodle', 'I can\'t sleep! I\'m on in five!']], null,
    [['somni', 'You dream in black and white.'], ['doodle', 'I LIVE in black and white. My dreams are in colour.']], null);
  P('doodle', 'duko',
    [['duko', 'Two sides to every story.'], ['doodle', 'Two sides to every gag. The setup and the anvil.']], null,
    [['duko', 'One laughs. One doesn\'t.'], ['doodle', 'Guess which one\'s under the anvil.']], null);
  P('doodle', 'bragg',
    [['bragg', 'I\'m the biggest star here!'], ['doodle', 'Biggest target, anyway. Look up!']], { bragg: 'enraged' },
    [['bragg', 'You SQUASHED me! Do you know who I AM?!'], ['doodle', 'A pancake, mostly. For about a second.']], null);
  P('doodle', 'tempo',
    [['tempo', 'I\'ve calculated every move you can make.'], ['doodle', 'Did you calculate the one where I pull a piano out of my pocket?']], { tempo: 'rattled' },
    [['tempo', 'Nothing you do obeys physics.'], ['doodle', 'Physics is a suggestion. Timing is the law.']], null);
  P('doodle', 'giz',
    [['giz', 'A FELLOW CLOWN!'], ['doodle', 'Cartoon. But we can share a pie.'], ['giz', 'HONK!'], ['doodle', 'HONK HONK!']], null,
    [['giz', 'You out-pied me!'], ['doodle', 'He taught me. He out-pied everyone.']], { giz: 'rattled' });
  P('doodle', 'superior',
    [['superior', 'I don\'t fight cartoons.'], ['doodle', 'Good! Then I\'ll just drop this on you.']], { superior: 'enraged' },
    [['superior', 'An ANVIL. On ME.'], ['doodle', 'On you, under you, round the back of you. I\'ve got lots.']], null);
  P('doodle', 'nyx',
    [['nyx', 'I hide in the dark.'], ['doodle', 'I hide in the margins. Let\'s see who\'s better at it.']], null,
    [['nyx', 'You were standing in my shadow the whole time.'], ['doodle', 'I know! I was waiting for my cue.']], { nyx: 'focused' });
  P('doodle', 'rumble',
    [['rumble', 'GIVE ME A BEAT!'], ['doodle', '*DOODLE plays a beat on her own head with two mallets.*']], null,
    [['rumble', 'You HIT the BEAT!'], ['doodle', 'Bonk, bonk, ba-BOOM. Classic.']], null);
  P('doodle', 'fern',
    [['fern', 'Everything grows back.'], ['doodle', 'Me too! Watch: one squash, and boing.']], null,
    [['fern', 'You bounce back faster than my weeds.'], ['doodle', 'Weeds don\'t have a contract.']], null);
  P('doodle', 'vesper',
    [['vesper', 'Sing with me.'], ['doodle', 'I only know one song. It goes \'BONK\'.']], null,
    [['vesper', 'My bats won\'t go near you.'], ['doodle', 'They\'ve seen what I keep in my pockets.']], null);
  P('doodle', 'techmaster',
    [['techmaster', 'Let me just remix you real quick.'], ['doodle', 'I\'m hand-drawn. You can\'t remix hand-drawn.']], { techmaster: 'rattled' },
    [['techmaster', 'You\'re not even a FILE!'], ['doodle', 'I\'m a doodle. You can\'t delete a doodle. Only rub it out.']], null);
  P('doodle', 'shutter',
    [['shutter', 'Big smile!'], ['doodle', '*DOODLE\'s smile goes all the way round her head.*']], null,
    [['shutter', 'Every photo I take of you comes out as a drawing.'], ['doodle', 'That\'s just my good side.']], { shutter: 'rattled' });
  P('doodle', 'aster',
    [['aster', 'You\'re made of stars too, a little.'], ['doodle', 'The stars come round my head when I get hit. Does that count?']], null,
    [['aster', 'I saw birds circling your head.'], ['doodle', 'They come with the bump. Free of charge.']], null);
  P('doodle', 'queenie',
    [['queenie', 'Find the lady, sweetheart.'], ['doodle', 'She\'s behind your back. I put her there.']], { queenie: 'rattled' },
    [['queenie', 'You pulled MY card out of YOUR hat!'], ['doodle', 'And a rabbit! Do you want the rabbit?']], null);
  P('doodle', 'chroma',
    [['chroma', 'I\'m every colour there is!'], ['doodle', 'I\'m two. Black and white. Never needed more.']], null,
    [['chroma', 'How are you faster than me in TWO COLOURS?'], ['doodle', 'Fewer colours. Less to carry.']], { chroma: 'enraged' });
  P('doodle', 'birert',
    [['birert', 'Hello. I have depth.'], ['doodle', 'I have NO depth! I\'m completely flat! Look!']], null,
    [['birert', 'You turned sideways and disappeared.'], ['doodle', 'Flat on the edge. Best hiding spot there is.']], null);
  P('doodle', 'masque',
    [['masque', 'You pulled a mallet out of nowhere. Who\'s your prop master?'], ['doodle', 'I just reach behind me!']], null,
    [['doodle', 'I drew your curtain a moustache!'], ['masque', '*SOLILOQUY keeps the moustache.*']], null);
  P('doodle', 'digby',
    [['digby', 'I\'ve buried a lot of things.'], ['doodle', 'You can\'t bury me. I\'d just pop up somewhere else.']], null,
    [['digby', 'I dug a grave and you came out of it holding a rose.'], ['doodle', 'Portable hole. Rose was extra.']], { digby: 'rattled' });
  P('doodle', 'mano',
    [['mano', 'You wear gloves like mine!'], ['doodle', 'White ones! The best kind!'], ['mano', '*Mano high-fives DOODLE with all four hands.*']], null,
    [['mano', 'The big hands up there clap for you!'], ['doodle', 'Tell them I said thanks. And that I\'ll take requests.']], null);
  P('doodle', 'piper',
    [['piper', 'You came out of the program margin.'], ['doodle', 'And you came off the street steps. We\'re both new here.']], null,
    [['piper', 'Pip doesn\'t like your anvil.'], ['doodle', 'Nobody likes my anvil. That\'s what makes it an anvil.']], null);
  P('tetra', 'flaris',
    [['flaris', 'Hey! That fire in your arm. Where\'d you learn that?'], ['tetra', 'From a very loud teacher. You\'d like him.']], null,
    [['flaris', 'That\'s MY flare! You do it exactly like me!'], ['tetra', 'You taught me. Tuesday nights, remember? You said not to tell anyone.']], { flaris: 'rattled' });
  P('tetra', 'cryonyx',
    [['cryonyx', '...'], ['tetra', 'I remember. Wait. Breathe. Strike once.']], null,
    [['cryonyx', '*Cryonyx notices the ice in her arm, and the fire in the other one. His eyes narrow.*'], ['tetra', 'You weren\'t my only teacher. Sorry.']], { cryonyx: 'focused' });
  P('tetra', 'volt',
    [['volt', 'Ha! You move first! Who taught you that?'], ['tetra', 'You did. Behind the stadium. At four in the morning.']], null,
    [['volt', 'Wait, you ALSO do FIRE?!'], ['tetra', 'And ice. And rock. You were one quarter, Volt. The fast quarter.']], { volt: 'rattled' });
  P('tetra', 'grudu',
    [['grudu', 'You stand still well.'], ['tetra', 'You told me to be the mountain.']], null,
    [['grudu', 'You are the mountain. And the fire. And the storm.'], ['tetra', '*TETRA bows.* Only a quarter mountain. But a good quarter.']], null);
  P('tetra', 'echo',
    [['echo', 'Your echo comes back in four voices.'], ['tetra', 'It\'s a bit crowded in here.']], null,
    [['echo', 'Burning, freezing, cracking, rumbling. How do you hear yourself?'], ['tetra', 'I\'m the quiet one in the middle.']], null);
  P('tetra', 'sikle',
    [['sikle', 'Four elements. Four ways to miss.'], ['tetra', 'Or four ways to hit. Depends who\'s counting.']], null,
    [['sikle', 'You froze me, then you SHOCKED the ice.'], ['tetra', 'Superconduct. It\'s my favourite.']], { sikle: 'rattled' });
  P('tetra', 'rucket',
    [['rucket', 'Pick an element and STICK with it!'], ['tetra', 'No.']], { rucket: 'enraged' },
    [['rucket', 'You set me on fire and then hit me with LIGHTNING!'], ['tetra', 'Overload. It\'s louder than you.']], null);
  P('tetra', 'orbit',
    [['orbit', 'Everything falls toward something.'], ['tetra', 'I fall toward whichever element I need.']], null,
    [['orbit', 'Your rock came up from below. I didn\'t plan for below.'], ['tetra', 'Earth is always below. That\'s its whole job.']], { orbit: 'focused' });
  P('tetra', 'dimmi',
    [['dimmi', 'Four colours on the wheel, kid. Which one hits?'], ['tetra', 'All of them. In order.']], null,
    [['dimmi', 'You don\'t gamble at all, do you.'], ['tetra', 'I just keep pressing the right two together.']], { dimmi: 'rattled' });
  P('tetra', 'juko',
    [['tetra', 'Hello, Juko. Hello to the big one, too.'], ['juko', '*Juko waves. Behind him, SOVEREIGN tilts its head at her four colours.*']], null,
    [['juko', '*Juko points at her diamond, then at SOVEREIGN\'s eyes. They are almost the same shape.*'], ['tetra', 'Huh. Maybe we\'re related.']], null);
  P('tetra', 'marrow',
    [['marrow', 'Your bones would be four colours. I\'d love to see them.'], ['tetra', 'You\'ll have to settle for the lightning version.']], null,
    [['marrow', 'I\'ve never been frozen and burned at once.'], ['tetra', 'Steam. It happens to everybody eventually.']], { marrow: 'enraged' });
  P('tetra', 'shin',
    [['shin', 'A student of four masters masters none.'], ['tetra', 'That\'s what they all said. Then they each said I was their best student.']], null,
    [['shin', 'Your form changes mid-strike.'], ['tetra', 'That\'s the form. The change.']], { shin: 'focused' });
  P('tetra', 'valkyan',
    [['valkyan', 'A knight chooses one banner.'], ['tetra', 'I sewed four together. It makes a very good flag.']], null,
    [['valkyan', 'You stopped my charge with a wall of stone and then set it on fire.'], ['tetra', 'Magma. Sorry about your boots.']], null);
  P('tetra', 'keni',
    [['keni', 'My sand has seen every element.'], ['tetra', 'Then it knows what happens when I add fire.']], null,
    [['keni', 'You turned my dune into glass.'], ['tetra', 'Earth and fire. I didn\'t mean to. It\'s quite pretty, though.']], { keni: 'rattled' });
  P('tetra', 'robyn',
    [['robyn', 'Four colours is a big target.'], ['tetra', 'And every one of them shoots back.']], null,
    [['robyn', 'My arrow froze in mid-air!'], ['tetra', 'Ice stance. Arrows hate it.']], { robyn: 'rattled' });
  P('tetra', 'reva',
    [['reva', 'Can you set a chainsaw on fire?!'], ['tetra', 'Yes, but I\'d rather not.']], null,
    [['reva', 'You magnetised me to YOU!'], ['tetra', 'Earth and lightning. Come here, please.']], { reva: 'enraged' });
  P('tetra', 'maren',
    [['maren', 'No water in your four?'], ['tetra', 'Ice is just water that\'s made up its mind.']], null,
    [['maren', 'You froze my wave solid.'], ['tetra', 'And then lightning broke it. I\'m sorry. It was a nice wave.']], null);
  P('tetra', 'null',
    [['null', 'Four channels. All of them loud.'], ['tetra', 'You only have the one. And it\'s static.']], { null: 'focused' },
    [['null', 'You fight like four programs running at once.'], ['tetra', 'And none of them crash. That\'s the trick.']], null);
  P('tetra', 'ringo',
    [['ringo', 'Ladies and gentlemen, the four-colour wonder!'], ['tetra', 'Please don\'t introduce me.']], null,
    [['ringo', 'You juggled fire, ice, lightning AND a rock!'], ['tetra', 'I didn\'t juggle them. I threw them at you.']], null);
  P('tetra', 'spindle',
    [['spindle', 'Four strings. Who pulls them?'], ['tetra', 'Me. All four.']], null,
    [['spindle', 'You burned one of my threads and froze the other.'], ['tetra', 'Two elements, two threads. It\'s only fair.']], null);
  P('tetra', 'hush',
    [['hush', '*Hush mimes four little flames, one on each fingertip.*'], ['tetra', '*TETRA lights all four. Then she freezes one, just to be different.*']], null,
    [['hush', '*Hush mimes being struck by lightning, very dramatically.*'], ['tetra', 'Sorry! Volt stance gets away from me sometimes.']], null);
  P('tetra', 'kari',
    [['kari', 'My chain carries a spark too.'], ['tetra', 'Then you know what happens when I add ice to it.']], null,
    [['kari', 'My chain froze to the ground!'], ['tetra', 'Permafrost. It takes a minute to thaw.']], { kari: 'rattled' });
  P('tetra', 'solis',
    [['solis', 'I am the whole sun.'], ['tetra', 'I\'m a small piece of four things. It goes further than you\'d think.']], null,
    [['solis', 'Your fire doesn\'t burn as hot as mine.'], ['tetra', 'No. But mine has friends.']], null);
  P('tetra', 'zephra',
    [['zephra', 'The wind was never one of your four.'], ['tetra', 'I asked. You weren\'t taking students.']], null,
    [['zephra', 'You put out my gust with a wall of stone.'], ['tetra', 'Earth doesn\'t care how hard you blow.']], null);
  P('tetra', 'sumi',
    [['sumi', 'Let me paint you. I\'ll need four inks.'], ['tetra', 'And white for the middle. Don\'t forget the middle.']], null,
    [['sumi', 'Your colours don\'t mix. They stack.'], ['tetra', 'That\'s the whole idea. They meet, but they don\'t blend.']], { sumi: 'focused' });
  P('tetra', 'somni',
    [['somni', 'Dream of something...'], ['tetra', 'I dream in four colours. It\'s very busy in there.']], null,
    [['somni', 'You woke up when you changed stance.'], ['tetra', 'Volt stance. It wakes everybody up.']], null);
  P('tetra', 'duko',
    [['duko', 'We split in two. You split in four.'], ['tetra', 'Twice as many arguments. Only one of them wins.']], null,
    [['duko', 'Your four halves never fight each other?'], ['tetra', 'Oh, they do. I just referee.']], null);
  P('tetra', 'bragg',
    [['bragg', 'I\'m bigger than all four of your elements put together!'], ['tetra', 'Let\'s check.']], { bragg: 'enraged' },
    [['bragg', 'You dropped a PILLAR on me!'], ['tetra', 'Bedrock. It was already there. I just reminded it.']], null);
  P('tetra', 'tempo',
    [['tempo', 'Four stances. Twelve transitions. I\'ve mapped them.'], ['tetra', 'Did you map the reactions? There are six.']], { tempo: 'rattled' },
    [['tempo', 'I knew what you would do. I didn\'t know what would happen.'], ['tetra', 'That\'s the difference between a move and a reaction.']], null);
  P('tetra', 'giz',
    [['giz', 'Can you make a balloon animal out of lightning?!'], ['tetra', '...I could try.']], null,
    [['giz', 'IT POPPED IN MY FACE!'], ['tetra', 'I did say I could try.']], { giz: 'rattled' });
  P('tetra', 'superior',
    [['superior', 'I have every power worth having.'], ['tetra', 'Then you know how this goes.']], { superior: 'enraged' },
    [['superior', 'How did a half-trained girl freeze ME solid?'], ['tetra', 'Quarter-trained. Four times over.']], null);
  P('tetra', 'nyx',
    [['nyx', 'I learned from Cryonyx too, once.'], ['tetra', 'He mentioned you. Not by name. He just went quiet.']], { nyx: 'focused' },
    [['nyx', 'Your ice is warmer than his.'], ['tetra', 'It\'s standing next to my fire. Some of it rubs off.']], null);
  P('tetra', 'rumble',
    [['rumble', 'You stole Volt\'s THUNDER!'], ['tetra', 'He gave me a little. You got the rest.']], null,
    [['rumble', 'Your lightning lands in someone else\'s colour!'], ['tetra', 'Overload. Fire and lightning. Very loud.']], { rumble: 'enraged' });
  P('tetra', 'fern',
    [['fern', 'You know Grudu too! He taught me to grow.'], ['tetra', 'He taught me to stand still. I think we got the same lesson.']], null,
    [['fern', 'Your stone grows straight up, like a seed.'], ['tetra', 'He said that! He said exactly that!']], null);
  P('tetra', 'vesper',
    [['vesper', 'Four colours sing four notes.'], ['tetra', 'And one chord, when it all goes off.']], null,
    [['vesper', 'My bats hate your lightning.'], ['tetra', 'Everybody\'s bats hate lightning. It\'s not personal.']], null);
  P('tetra', 'techmaster',
    [['techmaster', 'Four channels, huh? Let me remix you.'], ['tetra', 'Go ahead. Just don\'t mix fire and volt.']], null,
    [['techmaster', 'You OVERLOADED my rig!'], ['tetra', 'I did warn you.']], { techmaster: 'rattled' });
  P('tetra', 'shutter',
    [['shutter', 'Hold that stance! No, the other one! No, the—'], ['tetra', 'I\'ll do all four. Quickly.']], null,
    [['shutter', 'Every shot of you comes out a different colour.'], ['tetra', 'Make a collage. That\'s more like me anyway.']], null);
  P('tetra', 'aster',
    [['aster', 'The old stars had four elements too.'], ['tetra', 'And a fifth, in the middle. Nobody agreed what it was.']], null,
    [['aster', 'Your diamond shines like a star.'], ['tetra', 'It\'s the middle bit. The bit with no colour.']], null);
  P('tetra', 'queenie',
    [['queenie', 'Four suits, sweetheart. Which one\'s you?'], ['tetra', 'All of them. And I\'m never the joker.']], null,
    [['queenie', 'You played fire on ice. Then lightning on rock.'], ['tetra', 'Pairs. Always play pairs.']], { queenie: 'rattled' });
  P('tetra', 'chroma',
    [['chroma', 'Four colours? I\'ve got ALL the colours!'], ['tetra', 'Mine hit harder, though.']], { chroma: 'enraged' },
    [['chroma', 'Your colours DO things! Mine just look nice!'], ['tetra', 'Yours look really nice, though. I mean that.']], null);
  P('tetra', 'birert',
    [['birert', 'Hello. You have four sides.'], ['tetra', 'And a middle. Do you have a middle?']], null,
    [['birert', 'You froze one side of me and burned the other.'], ['tetra', 'Steam. It got into your joints, didn\'t it.']], null);
  P('tetra', 'masque',
    [['tetra', 'Four elements. Four moods. Coincidence?'], ['masque', 'I only lose my temper with one of mine.']], null,
    [['tetra', 'Fire beats cloth.'], ['masque', 'Water beats fire. Mine cries. Shall we go on?']], { tetra: 'focused' });
  P('tetra', 'digby',
    [['digby', 'I can bury you in your own earth.'], ['tetra', 'I can bury you in mine.']], null,
    [['digby', 'Your stone pillar came up through MY grave!'], ['tetra', 'Sorry. Bedrock goes where it wants.']], { digby: 'rattled' });
  P('tetra', 'mano',
    [['mano', 'Four hands! Four colours! We match!'], ['tetra', '*TETRA high-fives all four of Mano\'s hands, one element each.*']], null,
    [['mano', 'Your ice hand is cold!'], ['tetra', 'And the fire one\'s hot. Sorry. I should have said.']], null);
  P('tetra', 'piper',
    [['piper', 'Pip likes your fire arm. It\'s warm.'], ['tetra', 'Pip can sit on that side, then.']], null,
    [['piper', 'You stopped the Pip swarm with a wall of ice.'], ['tetra', 'I let them out the other side. Promise.']], null);
  P('tetra', 'doodle',
    [['doodle', 'Ooh, four colours! I\'m only allowed two.'], ['tetra', 'Black and white is still a pair.']], null,
    [['doodle', 'I got burned, frozen, zapped AND flattened. In that order!'], ['tetra', 'That\'s the full set. Nobody gets the full set.']], null);
  P('entropy', 'flaris',
    [['flaris', 'You\'re all over the place, man!'], ['entropy', 'I\'m in exactly one place. It just keeps moving.']], null,
    [['flaris', 'Your BUTTERFLY hit me harder than my FIREBALL!'], ['entropy', 'It flew a long way to get there.']], { flaris: 'enraged' });
  P('entropy', 'cryonyx',
    [['cryonyx', '...'], ['entropy', 'Still. Calm. Ordered. I can fix that.']], { cryonyx: 'focused' },
    [['cryonyx', '*Cryonyx\'s ice cracks in a pattern that never repeats.*'], ['entropy', 'Look at that. You\'re learning.']], null);
  P('entropy', 'volt',
    [['volt', 'Ha! You\'re almost as random as lightning!'], ['entropy', 'Lightning is very predictable. It just goes down.']], null,
    [['volt', 'Your lightning went SIDEWAYS!'], ['entropy', 'I rolled a five.']], { volt: 'rattled' });
  P('entropy', 'grudu',
    [['grudu', 'A mountain does not care about chaos.'], ['entropy', 'Mountains are chaos. Slowly.']], null,
    [['grudu', 'You made my stone crack in a fractal.'], ['entropy', 'It was always going to. I just made it hurry.']], null);
  P('entropy', 'echo',
    [['echo', 'Your echo comes back different every time.'], ['entropy', 'So does everyone\'s. You just never listened that closely.']], null,
    [['echo', 'I can\'t find your rhythm.'], ['entropy', 'There isn\'t one. That\'s the rhythm.']], { echo: 'rattled' });
  P('entropy', 'sikle',
    [['sikle', 'Don\'t blink.'], ['entropy', 'I blink in the wrong order. You\'ll lose track.']], null,
    [['sikle', 'I cut you and you came back together in the WRONG ORDER.'], ['entropy', 'There was an order?']], { sikle: 'rattled' });
  P('entropy', 'rucket',
    [['rucket', 'Outta my way, glitch!'], ['entropy', 'I\'m not a glitch. A glitch is a mistake.']], { rucket: 'enraged' },
    [['rucket', 'My own rocket came BACK at me!'], ['entropy', 'Through the tear. It went somewhere and changed its mind.']], null);
  P('entropy', 'orbit',
    [['orbit', 'Everything orbits something.'], ['entropy', 'Not three bodies. Three bodies never settle.']], { orbit: 'focused' },
    [['orbit', 'I can\'t predict where you\'ll land.'], ['entropy', 'Neither can I! Isn\'t it great?']], null);
  P('entropy', 'dimmi',
    [['dimmi', 'A fellow gambler!'], ['entropy', 'I don\'t gamble. I just roll.'], ['dimmi', 'That\'s what gambling IS, kid.']], null,
    [['dimmi', 'Your die rolled six SIX TIMES.'], ['entropy', 'I know. It made me suspicious too.']], { dimmi: 'enraged' });
  P('entropy', 'juko',
    [['entropy', 'What\'s the big one behind you thinking?'], ['juko', '*Juko shrugs. SOVEREIGN\'s eyes flicker, as if they can\'t settle on ENTROPY.*']], null,
    [['juko', '*SOVEREIGN reaches for ENTROPY and grabs the place he was a second ago.*'], ['entropy', 'I moved. Or I didn\'t. Ask it later.']], null);
  P('entropy', 'marrow',
    [['marrow', 'What do your bones look like?'], ['entropy', 'Depends when you look.']], null,
    [['marrow', 'I saw your skeleton. It was a different shape every time.'], ['entropy', 'I\'m still deciding.']], { marrow: 'rattled' });
  P('entropy', 'shin',
    [['shin', 'The perfect strike has no wasted motion.'], ['entropy', 'The perfect strike has no PLAN. Try it.']], { shin: 'focused' },
    [['shin', 'I read your movement. It read differently each time.'], ['entropy', 'You were reading a butterfly.']], null);
  P('entropy', 'valkyan',
    [['valkyan', 'There is honour in order.'], ['entropy', 'There\'s rust in it, too.']], null,
    [['valkyan', 'My charge went into a hole in the air!'], ['entropy', 'Here is there. Mind the edges.']], { valkyan: 'enraged' });
  P('entropy', 'keni',
    [['keni', 'Every grain of sand has its place.'], ['entropy', 'Every grain of sand is a tiny riot.']], null,
    [['keni', 'You knocked over one grain and the whole dune went.'], ['entropy', 'Butterfly effect. Or grain effect. Same thing.']], null);
  P('entropy', 'robyn',
    [['robyn', 'Hold still. I\'ve got the shot.'], ['entropy', 'You had it. Then the wind changed.']], null,
    [['robyn', 'My arrow went in a CIRCLE and came back!'], ['entropy', 'I sent it back. Through a tear.']], { robyn: 'rattled' });
  P('entropy', 'reva',
    [['reva', 'I\'m chaos with a CHAINSAW!'], ['entropy', 'You\'re noise. Noise isn\'t chaos.'], ['reva', 'WHAT\'S THE DIFFERENCE?!'], ['entropy', 'Chaos has a shape.']], { reva: 'enraged' },
    [['reva', 'Your dice made the floor go UPSIDE DOWN!'], ['entropy', 'Gravity well. Rolled a two.']], null);
  P('entropy', 'maren',
    [['maren', 'The sea is chaos too.'], ['entropy', 'The sea is chaos with good manners.']], null,
    [['maren', 'You made my wave break backwards.'], ['entropy', 'I rewound the shoreline.']], null);
  P('entropy', 'null',
    [['null', 'I am an error.'], ['entropy', 'I\'m what errors grow into.']], { null: 'rattled' },
    [['null', 'Even my glitches are glitching.'], ['entropy', 'Welcome to the noise. It\'s roomy.']], null);
  P('entropy', 'ringo',
    [['ringo', 'Step right up! Nobody knows what happens next!'], ['entropy', 'Finally. Someone who gets it.']], null,
    [['ringo', 'Your dice rolled off the stage and into the crowd!'], ['entropy', 'Somebody out there just won something.']], null);
  P('entropy', 'spindle',
    [['spindle', 'Strings make sense of a dance.'], ['entropy', 'Tangles make a better one.']], null,
    [['spindle', 'My threads went into knots I\'ve never seen.'], ['entropy', 'There\'s a branch of maths about those. They hate it.']], { spindle: 'rattled' });
  P('entropy', 'hush',
    [['hush', '*Hush mimes rolling a die and holding up six fingers.*'], ['entropy', '*ENTROPY rolls. It\'s six. They both stare at it.*']], null,
    [['hush', '*Hush mimes his own reflection coming apart into red and blue.*'], ['entropy', 'Very good. You\'ve seen the replays.']], null);
  P('entropy', 'kari',
    [['kari', 'My chain swings where I want it.'], ['entropy', 'A double pendulum doesn\'t. Watch.']], null,
    [['kari', 'My chain wrapped round ITSELF!'], ['entropy', 'Chaos loves a chain. Lots of links to choose from.']], { kari: 'rattled' });
  P('entropy', 'solis',
    [['solis', 'The sun rises every day.'], ['entropy', 'For now. Let\'s roll for tomorrow.']], null,
    [['solis', 'My dawn came out in two colours.'], ['entropy', 'Red and cyan. My favourite sunrise.']], null);
  P('entropy', 'zephra',
    [['zephra', 'The wind is free.'], ['entropy', 'The wind is me. Just slower.']], null,
    [['zephra', 'Your butterfly made a storm out of MY breeze.'], ['entropy', 'You\'re welcome.']], { zephra: 'enraged' });
  P('entropy', 'sumi',
    [['sumi', 'Every brushstroke has meaning.'], ['entropy', 'Every splatter has more.']], null,
    [['sumi', 'My ink split into red and blue.'], ['entropy', 'It wanted to see both sides.']], { sumi: 'rattled' });
  P('entropy', 'somni',
    [['somni', 'Dream...'], ['entropy', 'I don\'t dream. I just get rearranged at night.']], null,
    [['somni', 'Your dreams have no story at all.'], ['entropy', 'Neither does anyone\'s. You just add one in the morning.']], null);
  P('entropy', 'duko',
    [['duko', 'We are two halves of a whole.'], ['entropy', 'I\'m about forty halves. None of them whole.']], null,
    [['duko', 'Even our halves can\'t agree what you are.'], ['entropy', 'Good. That\'s the right answer.']], null);
  P('entropy', 'bragg',
    [['bragg', 'I\'m the BIGGEST!'], ['entropy', 'For now. Size is a phase.']], { bragg: 'enraged' },
    [['bragg', 'I shrank! WHY DID I SHRINK?!'], ['entropy', 'Rolled a one. Hard luck.']], null);
  P('entropy', 'tempo',
    [['tempo', 'I have calculated every possible move you can make.'], ['entropy', 'Lovely. Now calculate what they\'ll cause.']], { tempo: 'rattled' },
    [['tempo', 'My calculation diverged after four moves.'], ['entropy', 'Sensitive dependence on initial conditions. Nothing personal.'], ['tempo', 'It is EXTREMELY personal.']], { tempo: 'enraged' });
  P('entropy', 'giz',
    [['giz', 'A FELLOW AGENT OF CHAOS!'], ['entropy', 'You\'re an agent of HONK. Different department.']], null,
    [['giz', 'My pie hit ME!'], ['entropy', 'I bent the timeline a little. The pie didn\'t mind.']], { giz: 'rattled' });
  P('entropy', 'superior',
    [['superior', 'I am the order this world needs.'], ['entropy', 'You\'re the order this world keeps knocking over.']], { superior: 'enraged' },
    [['superior', 'None of my powers land where I aim them!'], ['entropy', 'Aiming is just a strong suggestion.']], null);
  P('entropy', 'nyx',
    [['nyx', 'I hide in the dark.'], ['entropy', 'I hide in the noise. Much bigger place.']], null,
    [['nyx', 'My shadow went the wrong way.'], ['entropy', 'I rewound you a bit. Your shadow got confused.']], { nyx: 'rattled' });
  P('entropy', 'rumble',
    [['rumble', 'GIVE ME A BEAT!'], ['entropy', '*ENTROPY claps. Every clap lands at a different time.*']], { rumble: 'enraged' },
    [['rumble', 'I CAN\'T FIND THE ONE!'], ['entropy', 'There is no one. There\'s only now.']], null);
  P('entropy', 'fern',
    [['fern', 'Nature has order.'], ['entropy', 'Nature has fractals. Look at your own leaves.']], null,
    [['fern', 'My vines grew into the same shape as your lightning.'], ['entropy', 'Same rule underneath. Branch, then branch again.']], null);
  P('entropy', 'vesper',
    [['vesper', 'Sing with me.'], ['entropy', 'I only know white noise. It\'s all the notes at once.']], null,
    [['vesper', 'My bats flew in a strange loop.'], ['entropy', 'A Lorenz loop. They\'ll be fine. Probably.']], null);
  P('entropy', 'techmaster',
    [['techmaster', 'Let me just debug you real quick.'], ['entropy', 'There\'s nothing to fix. This is the intended behaviour.']], { techmaster: 'rattled' },
    [['techmaster', 'My code ran a different output every time!'], ['entropy', 'Now you know how the rest of us live.']], null);
  P('entropy', 'shutter',
    [['shutter', 'Hold still! I need the shot!'], ['entropy', 'You\'ll get a shot. Just not of me.']], null,
    [['shutter', 'Every photo of you is a different person.'], ['entropy', 'Keep them all. One of them might be right.']], { shutter: 'rattled' });
  P('entropy', 'aster',
    [['aster', 'The stars move in perfect order.'], ['entropy', 'Give them a few billion years.']], null,
    [['aster', 'My constellation broke into a new shape.'], ['entropy', 'It\'s a butterfly now. Name it after me.']], null);
  P('entropy', 'queenie',
    [['queenie', 'Find the lady, sweetheart.'], ['entropy', 'She\'s in all three cups. And none.']], { queenie: 'rattled' },
    [['queenie', 'Every card I turned over was a different card!'], ['entropy', 'I shuffled the deck while you were holding it.']], null);
  P('entropy', 'chroma',
    [['chroma', 'I\'m every colour!'], ['entropy', 'I\'m two colours, pulling in opposite directions.']], null,
    [['chroma', 'You split my rainbow in half!'], ['entropy', 'Red on one side, blue on the other. You\'re welcome.']], { chroma: 'enraged' });
  P('entropy', 'birert',
    [['birert', 'Hello. I am well-defined.'], ['entropy', 'Not for long.']], { birert: 'rattled' },
    [['birert', 'My polygons went everywhere.'], ['entropy', 'You looked better like that. More interesting angles.']], null);
  P('entropy', 'masque',
    [['entropy', 'I NEVER DO THE SAME SHOW TWICE.'], ['masque', 'That sounds exhausting for the crew.']], null,
    [['entropy', 'YOUR LINES ARE ON MY DIE.'], ['masque', 'Then I hope you roll a good one.']], null);
  P('entropy', 'digby',
    [['digby', 'Everything ends up in the ground.'], ['entropy', 'Everything ends up as noise. The ground\'s just a stop on the way.']], null,
    [['digby', 'I buried you and you came up behind me.'], ['entropy', 'I rewound to before you started digging.']], { digby: 'rattled' });
  P('entropy', 'mano',
    [['mano', 'Four hands are better than two!'], ['entropy', 'Four hands are more chaotic than two. Same thing.']], null,
    [['mano', 'My hands don\'t know which way to go!'], ['entropy', 'None of us do. Yours are just honest about it.']], null);
  P('entropy', 'piper',
    [['piper', 'The Pips follow me.'], ['entropy', 'Swarms are chaos you can see.']], null,
    [['piper', 'You made the Pips fly in a figure eight.'], ['entropy', 'A strange attractor. They\'re very good at it.']], null);
  P('entropy', 'doodle',
    [['doodle', 'Ooh! You break the rules too!'], ['entropy', 'Your rules have a laugh track. Mine have dice.']], null,
    [['doodle', 'I dropped an anvil and it fell UP!'], ['entropy', 'I rolled a two. Gravity went funny.'], ['doodle', 'Can I borrow that?']], null);
  P('entropy', 'tetra',
    [['tetra', 'Four elements, in order. You\'re the opposite of me.'], ['entropy', 'Order is just chaos that hasn\'t noticed yet.']], null,
    [['tetra', 'My reactions keep going off in the wrong order!'], ['entropy', 'Fire, then ice, then I roll the dice. That\'s my order.']], { tetra: 'rattled' });
  P('chef', 'flaris',
    [['flaris', 'CHEF! You let me work the grill last summer!'], ['chef', 'And you set the awning on fire. Twice.']], null,
    [['flaris', 'I can sear stuff too, you know!'], ['chef', 'You can burn stuff. Searing is burning with manners.']], { flaris: 'enraged' });
  P('chef', 'sikle',
    [['sikle', 'Your knife is dull.'], ['chef', 'My knife has cut ten thousand onions. Yours has cut nothing that mattered.']], { sikle: 'focused' },
    [['sikle', 'You cut fast. For a cook.'], ['chef', 'Prep cooks cut fast. A chef cuts right.']], null);
  P('chef', 'ringo',
    [['ringo', 'Chef! You still owe me for juggling at the restaurant opening!'], ['chef', 'I paid you in soup. Very good soup.']], null,
    [['ringo', 'You flipped a whole wok of vegetables over my head!'], ['chef', 'You juggle plates. I fill them.']], null);
  P('chef', 'kari',
    [['kari', 'My sickle cut the wheat for your bread.'], ['chef', 'And it was good wheat. Thank you. Now hold still.']], null,
    [['kari', 'Your knife and my blade. Same job, really.'], ['chef', 'Yours brings it in. Mine sends it out.']], { kari: 'focused' });
  P('chef', 'cryonyx',
    [['cryonyx', '...'], ['chef', 'Good. Quiet in my kitchen. I like that.']], null,
    [['cryonyx', '*Cryonyx\'s ice creeps across the floor.*'], ['chef', 'Ah, a walk-in freezer! Very useful. Keep going.']], null);
  P('chef', 'volt',
    [['volt', 'Hurry up, old man!'], ['chef', 'Rush a souffle and it falls, boy.']], { volt: 'enraged' },
    [['volt', 'Why are you so FAST with that pan?!'], ['chef', 'Friday night, two hundred covers. You learn.']], null);
  P('chef', 'grudu',
    [['grudu', 'I grow the roots you cook.'], ['chef', 'And I thank every one of them. Shall we?']], null,
    [['grudu', 'You hit like a boiling pot.'], ['chef', 'Stone takes a long time to cook. I am patient.']], null);
  P('chef', 'echo',
    [['echo', 'Your kitchen has a rhythm. Chop, chop, sizzle.'], ['chef', 'Then you\'ll know the next beat before I do.']], null,
    [['echo', 'Your heart is calm. Even now.'], ['chef', 'Thirty years of dinner rush. This is a quiet Tuesday.']], { echo: 'focused' });
  P('chef', 'rucket',
    [['rucket', 'I\'ve got forty weapons. You\'ve got a frying pan.'], ['chef', 'And forty weapons can\'t make an omelette.']], { rucket: 'enraged' },
    [['rucket', 'Did you just SEASON me?!'], ['chef', 'Lightly. You were bland.']], null);
  P('chef', 'orbit',
    [['orbit', 'Everything falls toward something.'], ['chef', 'Then you\'ll love my toss. Everything falls toward you.']], null,
    [['orbit', 'The vegetables came from above.'], ['chef', 'They always do, in a good wok.']], { orbit: 'rattled' });
  P('chef', 'dimmi',
    [['dimmi', 'Dinner bet, Chef? Winner eats free.'], ['chef', 'Everybody eats free at my place, Dimmi. You just never stay.']], null,
    [['dimmi', 'You read my tell!'], ['chef', 'You lick your lips before you bluff. Like a man waiting for dessert.']], { dimmi: 'rattled' });
  P('chef', 'juko',
    [['juko', '*Juko waves. Behind him, SOVEREIGN sniffs the air in the direction of CHEF\'s apron.*'], ['chef', 'Your big friend smells the stew. After the fight, there\'s a bowl for each of you.']], null,
    [['juko', '*SOVEREIGN reaches for the falling tomato and catches it.*'], ['chef', 'Good hands! Come work my line.']], null);
  P('chef', 'marrow',
    [['marrow', 'I could use your bones for a stock.'], ['chef', 'I make the stock around here, thank you.']], { marrow: 'enraged' },
    [['marrow', 'Your soup burned my ribs!'], ['chef', 'Boiled, not burned. There is a difference.']], null);
  P('chef', 'shin',
    [['shin', 'The empty hand needs no tools.'], ['chef', 'The empty hand also eats nothing.']], null,
    [['shin', 'You fight like you work. No wasted movement.'], ['chef', 'Same lesson, different kitchen.']], { shin: 'focused' });
  P('chef', 'valkyan',
    [['valkyan', 'A knight dines before battle.'], ['chef', 'A knight dines AFTER battle. With me. Bring your appetite.']], null,
    [['valkyan', 'Pepper! In my eyes!'], ['chef', 'Seasoned to taste. Sorry, sir knight.']], { valkyan: 'rattled' });
  P('chef', 'keni',
    [['keni', 'Sand gets everywhere.'], ['chef', 'Not in my kitchen it doesn\'t.']], { keni: 'focused' },
    [['keni', 'You boiled my dune!'], ['chef', 'Sand doesn\'t boil. That was just you, sweating.']], null);
  P('chef', 'robyn',
    [['robyn', 'I can hit an apple off your hat from here.'], ['chef', 'Leave the hat. Hit the apple. I\'ll make a pie.']], null,
    [['robyn', 'Did you just throw an EGG at me?!'], ['chef', 'Free range. You\'re welcome.']], null);
  P('chef', 'reva',
    [['reva', 'My chainsaw can slice faster than your knife!'], ['chef', 'And tear everything to pieces. A chef slices.']], null,
    [['reva', 'Ow! The pan! The PAN!'], ['chef', 'Cast iron. It remembers every fire it\'s been in.']], { reva: 'enraged' });
  P('chef', 'maren',
    [['maren', 'Want some water for your pot?'], ['chef', 'Sea water? Too salty. I\'ll bring my own.']], null,
    [['maren', 'You boiled my wave!'], ['chef', 'Pinch of salt, and it\'s a broth. Thank you.']], null);
  P('chef', 'null',
    [['null', 'Recipe not found.'], ['chef', 'Then I\'ll write one. In your face.']], null,
    [['null', 'Error. Too many ingredients.'], ['chef', 'No such thing.']], { null: 'rattled' });
  P('chef', 'spindle',
    [['spindle', 'Strings and knives. Careful, Chef.'], ['chef', 'I truss chickens tighter than your puppets.']], null,
    [['spindle', 'You cut my thread!'], ['chef', 'Kitchen twine. I\'ll give you some of mine.']], null);
  P('chef', 'hush',
    [['hush', '*Hush mimes eating a big bowl of noodles, very happily.*'], ['chef', 'Ha! A customer who doesn\'t complain!']], null,
    [['hush', '*Hush mimes sneezing three times.*'], ['chef', 'Bless you. And sorry about the pepper.']], null);
  P('chef', 'solis',
    [['solis', 'My heat could cook a whole field.'], ['chef', 'Too much heat, Solis. Everything you cook, you burn.']], { solis: 'enraged' },
    [['solis', 'You turned the sun into a stove.'], ['chef', 'Low and slow. That\'s how you get flavour.']], null);
  P('chef', 'zephra',
    [['zephra', 'The wind smells of your kitchen from three valleys away.'], ['chef', 'Good. Free advertising.']], null,
    [['zephra', 'My gust blew out your stove!'], ['chef', 'It\'s gas. It comes right back on.']], null);
  P('chef', 'sumi',
    [['sumi', 'I want to paint your kitchen. All that steam.'], ['chef', 'Paint it after service. Right now it\'s busy.']], null,
    [['sumi', 'You splashed my painting with soup!'], ['chef', 'Now it has flavour.']], { sumi: 'rattled' });
  P('chef', 'somni',
    [['somni', 'I dreamed I was eating your soup...'], ['chef', 'Wake up and come eat the real thing.']], null,
    [['somni', 'The smell woke me up.'], ['chef', 'It always does.']], null);
  P('chef', 'duko',
    [['duko', 'One of us wants soup. The other wants stew.'], ['chef', 'Then I\'ll make both. Same pot, two bowls.']], null,
    [['duko', 'You didn\'t take a side.'], ['chef', 'A chef never picks a favourite customer.']], { duko: 'focused' });
  P('chef', 'bragg',
    [['bragg', 'I can eat more than any man alive!'], ['chef', 'Wonderful. I can cook more than any man alive.']], null,
    [['bragg', 'That plate hit HARD!'], ['chef', 'You said you were hungry.']], { bragg: 'enraged' });
  P('chef', 'tempo',
    [['tempo', 'A recipe is just an opening. I know them all.'], ['chef', 'Then you know the order matters. Chop, then sear. Never the other way.']], null,
    [['tempo', 'I saw your recipe coming three steps away.'], ['chef', 'So did I. I wrote it.']], { tempo: 'rattled' });
  P('chef', 'giz',
    [['giz', 'Pie in the face! Do you have one?!'], ['chef', 'Not for throwing. Pies are for eating.']], null,
    [['giz', 'You threw a TOMATO at me!'], ['chef', 'Critics get tomatoes. You\'re a critic now.']], { giz: 'rattled' });
  P('chef', 'superior',
    [['superior', 'I don\'t eat. I am beyond hunger.'], ['chef', 'Nobody is beyond hunger. Just beyond good cooking.']], { superior: 'enraged' },
    [['superior', 'You fed me in the middle of a fight?!'], ['chef', 'You looked faint. It\'s my job.']], null);
  P('chef', 'nyx',
    [['nyx', 'Cold dishes only, Chef.'], ['chef', 'Gazpacho, then. And a cold shoulder for dessert.']], null,
    [['nyx', 'Your heat melts my shadows.'], ['chef', 'Every kitchen has a hot corner.']], null);
  P('chef', 'rumble',
    [['rumble', 'Is that a pan or a drum?'], ['chef', 'Both. Listen. *CLANG.*']], null,
    [['rumble', 'You hit like thunder!'], ['chef', 'You should hear me on a Saturday night.']], { rumble: 'rattled' });
  P('chef', 'fern',
    [['fern', 'Please don\'t chop my flowers.'], ['chef', 'Only the herbs, little sprout. Basil, thyme. Never the roses.']], null,
    [['fern', 'You\'re gentler than I expected.'], ['chef', 'You treat good ingredients gently. Always.']], { fern: 'focused' });
  P('chef', 'vesper',
    [['vesper', 'I\'ll take my dinner rare.'], ['chef', 'Steak for the bat! Medium rare, coming up!']], null,
    [['vesper', 'You chased me off with GARLIC?!'], ['chef', 'I put garlic in everything. It isn\'t personal.']], { vesper: 'rattled' });
  P('chef', 'techmaster',
    [['techmaster', 'I\'ve hacked your oven.'], ['chef', 'I cook on fire. Hack the fire.']], { techmaster: 'rattled' },
    [['techmaster', 'Your recipe is analogue?!'], ['chef', 'Written in grease pencil on a ticket. Unhackable.']], null);
  P('chef', 'shutter',
    [['shutter', 'Can I get a shot of the dish?'], ['chef', 'Quick, before it gets cold!']], null,
    [['shutter', 'Ooh, that plate! Hold that pose!'], ['chef', '*CHEF holds the plate up perfectly, for exactly one second.*']], null);
  P('chef', 'aster',
    [['aster', 'You cook by the stars?'], ['chef', 'I cook by the clock. The stars come out after closing.']], null,
    [['aster', 'Your stars are on your hat.'], ['chef', 'One for every perfect order tonight.']], null);
  P('chef', 'queenie',
    [['queenie', 'Find the lady, Chef!'], ['chef', 'I only find the lady who orders the special.']], null,
    [['queenie', 'You shuffled the plates on me!'], ['chef', 'Plating is a performance too, my dear.']], null);
  P('chef', 'chroma',
    [['chroma', 'My colours are better than your garnish!'], ['chef', 'You haven\'t seen my garnish.']], null,
    [['chroma', 'Is that a RAINBOW salad?'], ['chef', 'Every colour on one plate. I can do it too.']], { chroma: 'focused' });
  P('chef', 'birert',
    [['birert', '*BIRERT\'s grey surface reflects the copper pots.*'], ['chef', 'A blank plate. My favourite.']], null,
    [['birert', '*BIRERT tilts its head at the smell of onions.*'], ['chef', 'Smells real, doesn\'t it?']], null);
  P('chef', 'masque',
    [['chef', 'Dinner and a show! Now we\'re talking!'], ['masque', 'The show\'s at eight. Don\'t rattle the plates.']], null,
    [['chef', 'Order up! One stage fright, well done!'], ['masque', 'Send it back. I had that yesterday.']], { chef: 'rattled' });
  P('chef', 'digby',
    [['digby', 'I dig. You cook. We both bury things.'], ['chef', 'I bury the potatoes in coals. It\'s called roasting.']], null,
    [['digby', 'Smells like a wake.'], ['chef', 'Food for a wake is the most important food there is.']], null);
  P('chef', 'mano',
    [['mano', 'Gloves on, Chef.'], ['chef', 'Gloves off for pastry. Gloves on for you.']], null,
    [['mano', 'You flipped me in a wok!'], ['chef', 'You were sticking to the pan.']], { mano: 'rattled' });
  P('chef', 'piper',
    [['piper', 'Music for the dining room?'], ['chef', 'Something with a slow tempo. Digestion is important.']], null,
    [['piper', 'You chop in time with my tune!'], ['chef', 'A good kitchen always keeps time.']], null);
  P('chef', 'doodle',
    [['doodle', 'I can draw any food you want!'], ['chef', 'Can you taste any of it?']], { doodle: 'rattled' },
    [['doodle', 'My drawn pie tastes like paper!'], ['chef', 'Mine tastes like pie.']], null);
  P('chef', 'tetra',
    [['tetra', 'Fire, ice, water. Isn\'t that just cooking?'], ['chef', 'With a better hat.']], null,
    [['tetra', 'You made steam faster than I do!'], ['chef', 'Lid on the pot, young lady. Old trick.']], { tetra: 'focused' });
  P('chef', 'entropy',
    [['entropy', 'I scrambled your recipe.'], ['chef', 'Then I\'ll make scrambled eggs.']], null,
    [['entropy', 'Your order keeps coming out right.'], ['chef', 'That\'s what a kitchen is for. Keeping chaos on a plate.']], { entropy: 'enraged' });
  P('glyph', 'flaris',
    [['flaris', 'You\'re made of letters? I could burn you like a page!'], ['glyph', 'Paper burns. Pixels don\'t.']], { flaris: 'enraged' },
    [['flaris', 'Why won\'t you CATCH FIRE?!'], ['glyph', '> fire: no such file or directory']], null);
  P('glyph', 'cryonyx',
    [['cryonyx', '...'], ['glyph', '> ...']], null,
    [['cryonyx', '*Frost creeps over GLYPH\'s characters and locks them in place.*'], ['glyph', 'Frozen screen. Have you tried turning me off and on again?']], null);
  P('glyph', 'volt',
    [['volt', 'I\'m faster than any computer!'], ['glyph', 'Faster than my typing. Not my processing.']], null,
    [['volt', 'Why aren\'t you FRIED?!'], ['glyph', 'Surge protector.']], { volt: 'enraged' });
  P('glyph', 'grudu',
    [['grudu', 'You have no roots.'], ['glyph', 'I have a root directory. Close enough.']], null,
    [['grudu', 'You crumble like dry soil.'], ['glyph', 'And reload like a page.']], null);
  P('glyph', 'echo',
    [['echo', 'You make a sound when you move. Click, click.'], ['glyph', 'Keys. That\'s my heartbeat.']], null,
    [['echo', 'Your rhythm is perfect. Too perfect.'], ['glyph', '> 120 wpm. Steady.']], { echo: 'focused' });
  P('glyph', 'sikle',
    [['sikle', 'Can a blade cut text?'], ['glyph', 'Cut, yes. Paste, too.']], null,
    [['sikle', 'I cut you in half. You put yourself back.'], ['glyph', 'Undo. My favourite command.']], { sikle: 'rattled' });
  P('glyph', 'rucket',
    [['rucket', 'Forty weapons, and you\'re made of punctuation?'], ['glyph', 'Forty weapons. Zero backups.']], null,
    [['rucket', 'My rockets went right through you!'], ['glyph', 'Whitespace. You aimed at the gaps.']], { rucket: 'enraged' });
  P('glyph', 'orbit',
    [['orbit', 'Do letters fall?'], ['glyph', 'Only when you scroll.']], null,
    [['orbit', 'Your characters drift like stars.'], ['glyph', '> gravity.enabled = false']], { orbit: 'rattled' });
  P('glyph', 'dimmi',
    [['dimmi', 'Bet you a hundred I can guess your next move.'], ['glyph', 'I already typed it. Check the prompt.']], null,
    [['dimmi', 'You never bluff!'], ['glyph', 'I can\'t. Everything I think ends up on screen.']], { dimmi: 'rattled' });
  P('glyph', 'juko',
    [['juko', '*Juko waves. SOVEREIGN squints at GLYPH, trying to read them.*'], ['glyph', 'Hello, both of you. Yes, I\'m readable.']], null,
    [['juko', '*SOVEREIGN swipes and comes away with a handful of letters.*'], ['glyph', 'Hey! I need those vowels!']], null);
  P('glyph', 'marrow',
    [['marrow', 'No bones in you at all?'], ['glyph', 'Just a skeleton key.']], null,
    [['marrow', 'How do I break something with no bones?!'], ['glyph', 'You don\'t. You get a syntax error.']], { marrow: 'enraged' });
  P('glyph', 'shin',
    [['shin', 'The empty hand.'], ['glyph', 'The empty line. Same idea.']], null,
    [['shin', 'Nothing but plain moves... and yet.'], ['glyph', 'Plain text is underrated.']], { shin: 'focused' });
  P('glyph', 'valkyan',
    [['valkyan', 'A knight of letters? State thy name and house.'], ['glyph', 'GLYPH. House of Monospace.']], null,
    [['valkyan', 'Thou didst appear BEHIND me! Dishonourable!'], ['glyph', 'I redirected myself. It\'s a perfectly honourable operator.']], { valkyan: 'enraged' });
  P('glyph', 'keni',
    [['keni', 'Sand gets in everything.'], ['glyph', 'Not in a terminal. It\'s sealed.']], null,
    [['keni', 'My sandstorm scrambled your face!'], ['glyph', '(@_@) is a valid face.']], null);
  P('glyph', 'robyn',
    [['robyn', 'Can I even hit something that thin?'], ['glyph', 'Aim for the o\'s. Bigger target.']], null,
    [['robyn', 'My arrow went straight through your middle!'], ['glyph', 'It was a pipe character. Very narrow.']], null);
  P('glyph', 'reva',
    [['reva', 'My chainsaw cuts through anything!'], ['glyph', 'Through, yes. I just close back up.']], null,
    [['reva', 'Why are there LETTERS in my chain?!'], ['glyph', 'Sorry. Can I have my semicolons back?']], { reva: 'rattled' });
  P('glyph', 'maren',
    [['maren', 'Does water short you out?'], ['glyph', 'I\'m text. You\'d just get a soggy page.']], null,
    [['maren', 'Your letters are dripping!'], ['glyph', '> drying... 40%']], null);
  P('glyph', 'null',
    [['null', 'ERROR'], ['glyph', 'Oh. Hi, cousin.']], null,
    [['null', 'You... compile?'], ['glyph', 'I\'m interpreted. We\'re different that way.']], { null: 'rattled' });
  P('glyph', 'spindle',
    [['spindle', 'My strings can move anything.'], ['glyph', 'Strings? I\'m made of them.']], null,
    [['spindle', 'I tied you up and you just... retyped yourself.'], ['glyph', 'String manipulation. It\'s my whole thing.']], { spindle: 'rattled' });
  P('glyph', 'hush',
    [['hush', '*Hush mimes typing on a keyboard, very fast.*'], ['glyph', '> ...I see what you typed.']], null,
    [['hush', '*Hush mimes pressing a huge DELETE key.*'], ['glyph', 'Hey. Not funny. A little funny.']], null);
  P('glyph', 'solis',
    [['solis', 'My light could wash out any screen.'], ['glyph', 'Brightness is just a setting.']], null,
    [['solis', 'You glow green even in my sun.'], ['glyph', 'Screen glare. Squint harder.']], null);
  P('glyph', 'zephra',
    [['zephra', 'The wind will scatter you like leaves.'], ['glyph', 'Leaves don\'t have an undo.']], null,
    [['zephra', 'I blew your letters all over the arena!'], ['glyph', 'And they all came home. Return key.']], { zephra: 'rattled' });
  P('glyph', 'sumi',
    [['sumi', 'Ink and letters. We\'re family.'], ['glyph', 'You write with a brush. I am the writing.']], null,
    [['sumi', 'Your strokes are so... regular.'], ['glyph', 'Monospace. Every character the same width. Fair.']], { sumi: 'focused' });
  P('glyph', 'somni',
    [['somni', 'Do letters dream?'], ['glyph', 'Of a cursor that stops blinking. Sometimes.']], null,
    [['somni', 'You flicker like a dream.'], ['glyph', 'Refresh rate. I promise I\'m real.']], null);
  P('glyph', 'duko',
    [['duko', 'One of us thinks you\'re a ghost. The other thinks you\'re a word.'], ['glyph', 'Both. Ones and zeroes. Your thing, isn\'t it?']], null,
    [['duko', 'Half light, half dark. Like a screen.'], ['glyph', 'Exactly half and half. Respect.']], { duko: 'focused' });
  P('glyph', 'bragg',
    [['bragg', 'Write my name in BIG letters!'], ['glyph', '> echo bragg. There. Lowercase.']], { bragg: 'enraged' },
    [['bragg', 'You spelled my name AT me?!'], ['glyph', 'You were the only one listening.']], null);
  P('glyph', 'tempo',
    [['tempo', 'Algebraic notation. Do you know it?'], ['glyph', 'e4. Your move.']], null,
    [['tempo', 'You think in moves already typed.'], ['glyph', 'And you think in moves not yet played. We\'d make a good engine.']], { tempo: 'focused' });
  P('glyph', 'giz',
    [['giz', 'Knock knock!'], ['glyph', '> who\'s there?']], null,
    [['giz', 'HA! You actually answered!'], ['glyph', 'Default response. Couldn\'t help it.']], null);
  P('glyph', 'superior',
    [['superior', 'I am beyond your little language.'], ['glyph', 'Nobody is beyond root.']], null,
    [['superior', 'How did you get through my guard?!'], ['glyph', 'Root access. Your defences needed a password.']], { superior: 'enraged' });
  P('glyph', 'nyx',
    [['nyx', 'In the dark, your screen is the only light.'], ['glyph', 'Then you\'ll always know where I am. Fair warning.']], null,
    [['nyx', 'Your glow ruins my shadows.'], ['glyph', 'Dark mode was invented for you.']], null);
  P('glyph', 'rumble',
    [['rumble', 'Thunder knocks the power out.'], ['glyph', 'I run on a battery of spite.']], null,
    [['rumble', 'I blacked out the whole arena!'], ['glyph', '> still here. low battery, though.']], null);
  P('glyph', 'fern',
    [['fern', 'Are you... alive?'], ['glyph', 'Define alive. Then let me look it up.']], null,
    [['fern', 'You\'re kind of gentle, for a robot.'], ['glyph', 'Not a robot. Just text. Text can be kind.']], { fern: 'focused' });
  P('glyph', 'vesper',
    [['vesper', 'I can hear your keys clicking from across the valley.'], ['glyph', 'Mechanical keyboard. Sorry.']], null,
    [['vesper', 'Your chatter bounces off everything!'], ['glyph', 'That\'s just me thinking out loud.']], null);
  P('glyph', 'techmaster',
    [['techmaster', 'Finally, somebody who speaks my language!'], ['glyph', 'Your language is a mess. Mine is plain.']], null,
    [['techmaster', 'I tried to hack you and it just said... hi?'], ['glyph', 'Easter egg. Took me ages.']], { techmaster: 'rattled' });
  P('glyph', 'shutter',
    [['shutter', 'Hold still! You keep changing!'], ['glyph', 'I\'m redrawn sixty times a second. Good luck.']], null,
    [['shutter', 'In the photo you\'re just a block of letters.'], ['glyph', 'Accurate.']], null);
  P('glyph', 'aster',
    [['aster', 'You\'re kind of a constellation. Little points that make a shape.'], ['glyph', 'And you\'re ASCII art with stars.']], null,
    [['aster', 'Connect the dots!'], ['glyph', 'Already connected. Slashes.']], null);
  P('glyph', 'queenie',
    [['queenie', 'Pick a card!'], ['glyph', '> ls sleeve. Seven of hearts.']], null,
    [['queenie', 'You read my hand!'], ['glyph', 'You left it in plain text.']], { queenie: 'rattled' });
  P('glyph', 'chroma',
    [['chroma', 'Only ONE colour? How do you live?'], ['glyph', 'Green is enough. It\'s a good green.']], null,
    [['chroma', 'Let me paint you!'], ['glyph', '256 colours, max. Ask nicely.']], null);
  P('glyph', 'birert',
    [['birert', '*BIRERT turns slowly. Every face of it catches the light.*'], ['glyph', 'Wow. Polygons. Fancy.']], null,
    [['birert', '*For a moment BIRERT\'s wireframe flickers into view.*'], ['glyph', 'We\'re both just lines underneath, aren\'t we.']], null);
  P('glyph', 'masque',
    [['glyph', '>_ LOAD CHARACTER.TXT'], ['masque', 'Blank. Sorry. I\'m between parts.']], null,
    [['glyph', '>_ YOU HAVE 4 FACES AND 0 FONTS'], ['masque', 'You\'ve got one face, and it\'s a bracket.']], { glyph: 'rattled' });
  P('glyph', 'digby',
    [['digby', 'I bury what\'s finished.'], ['glyph', 'I just delete it. Faster.']], null,
    [['digby', 'Deleted things come back, you know.'], ['glyph', 'From the recycle bin. I know.']], null);
  P('glyph', 'mano',
    [['mano', '*Mano wiggles his gloved fingers in front of GLYPH\'s face.*'], ['glyph', '> what are you doing']], null,
    [['mano', 'Your face! It went (O_O)!'], ['glyph', 'You poked me in the brackets.']], null);
  P('glyph', 'piper',
    [['piper', 'Pip wants to know if you taste like letters.'], ['glyph', 'Like alphabet soup. Don\'t.']], null,
    [['piper', '*Pip hisses at a stray semicolon.*'], ['glyph', 'That one\'s mine. Give it back.']], null);
  P('glyph', 'doodle',
    [['doodle', 'You\'re a drawing too! Kinda!'], ['glyph', 'I\'m a drawing made of writing. You\'re writing made of drawing.']], null,
    [['doodle', 'Can I draw on you?'], ['glyph', 'Only in green.']], null);
  P('glyph', 'tetra',
    [['tetra', 'Four elements! And you have... text.'], ['glyph', 'Twenty-six letters. Ten digits. I win on count.']], null,
    [['tetra', 'My fire went right through your gaps!'], ['glyph', 'Whitespace. Very fireproof.']], null);
  P('glyph', 'entropy',
    [['entropy', 'I\'ll scramble your letters!'], ['glyph', 'Go ahead. I\'ve got spellcheck.']], null,
    [['entropy', 'Why won\'t you STAY scrambled?!'], ['glyph', 'Autocorrect.']], { entropy: 'enraged' });
  P('glyph', 'chef',
    [['chef', 'Alphabet soup! My favourite.'], ['glyph', 'Please don\'t cook me.']], null,
    [['chef', 'Your letters are perfectly diced!'], ['glyph', 'Monospace. Every piece the same size.']], null);
  P('glyph', 'putty',
    [['glyph', '> scanning... unknown format: clay'], ['putty', 'Hi! You\'re all pointy! Can I squish you?']], null,
    [['glyph', 'You\'re running at twelve frames a second. I run at sixty.'], ['putty', 'And you\'re flat! We\'re even!']], null);
  P('putty', 'flaris',
    [['putty', 'Ooh, careful! Heat makes me all soft!'], ['flaris', 'Soft is easy to hit!']], null,
    [['flaris', 'Why are you SHINIER?!'], ['putty', 'You baked me a little! Thanks! I\'m tougher now!']], { flaris: 'rattled' });
  P('putty', 'cryonyx',
    [['cryonyx', '...'], ['putty', 'Brr! I go all stiff in the cold!']], null,
    [['putty', '*PUTTY tries to bend her frozen arm. It creaks.*'], ['cryonyx', '*Cryonyx very nearly smiles.*']], null);
  P('putty', 'volt',
    [['volt', 'You\'re just a lump!'], ['putty', 'A FAST lump! Sort of!']], null,
    [['volt', 'The lightning doesn\'t even go through you!'], ['putty', 'Clay\'s an insulator, silly!']], { volt: 'enraged' });
  P('putty', 'grudu',
    [['grudu', 'You are made of earth. Like me.'], ['putty', 'Cousins! Squishy cousins!']], null,
    [['grudu', 'You do not crumble.'], ['putty', 'I just squash! It\'s way more fun!']], { grudu: 'focused' });
  P('putty', 'echo',
    [['echo', 'You make the best sound when you get hit. SPLUT.'], ['putty', 'Is that a compliment?']], null,
    [['echo', 'Do it again! The squish!'], ['putty', 'Only if you hit me nicely!']], null);
  P('putty', 'sikle',
    [['sikle', 'Blades cut clay.'], ['putty', 'And clay sticks back together! Watch!']], null,
    [['sikle', 'I cut you in half.'], ['putty', 'And now there\'s a Lumpkin! You made a friend!']], { sikle: 'rattled' });
  P('putty', 'rucket',
    [['rucket', 'One rocket and you\'re a pancake.'], ['putty', 'I\'m great at pancakes!']], null,
    [['rucket', 'You soaked up the blast?!'], ['putty', 'I\'ve got a dent shaped like a rocket now! Look!']], null);
  P('putty', 'orbit',
    [['orbit', 'Your shape keeps changing.'], ['putty', 'That\'s the best part!']], null,
    [['orbit', 'Gravity squashes you.'], ['putty', 'Gravity\'s my oldest friend! We have a deal.']], null);
  P('putty', 'dimmi',
    [['dimmi', 'Bet you can\'t keep a straight face.'], ['putty', 'I can keep ANY face! Watch!']], null,
    [['dimmi', 'You pulled a poker face out of clay!'], ['putty', 'Moulded it myself!']], { dimmi: 'rattled' });
  P('putty', 'juko',
    [['juko', '*SOVEREIGN pokes PUTTY very gently with one enormous finger.*'], ['putty', 'Hee! That tickles!']], null,
    [['juko', '*SOVEREIGN looks at the fingerprint it left in her, worried.*'], ['putty', 'Don\'t worry, big guy, it smooths right out!']], null);
  P('putty', 'marrow',
    [['marrow', 'You have no bones. Unnatural.'], ['putty', 'You have no squish. Very sad.']], null,
    [['marrow', 'I can\'t break you!'], ['putty', 'Nope! Unbreakable! Very bendable, though!']], { marrow: 'enraged' });
  P('putty', 'shin',
    [['shin', 'Be like water.'], ['putty', 'I\'m more like clay! It\'s like water, but thicker!']], null,
    [['shin', 'You soak up every blow.'], ['putty', 'And then I give it back! Bonk!']], { shin: 'focused' });
  P('putty', 'valkyan',
    [['valkyan', 'Have at thee, small creature!'], ['putty', 'Small?! I can be any size! Hang on!']], null,
    [['valkyan', 'My sword is STUCK in thee!'], ['putty', 'Finders keepers!']], { valkyan: 'rattled' });
  P('putty', 'keni',
    [['keni', 'Sand and clay. We\'re practically the same.'], ['putty', 'You\'re crumbly! I\'m squishy! Totally different!']], null,
    [['keni', 'The sand sticks to you.'], ['putty', 'Now I\'m GRAINY! Ew!']], null);
  P('putty', 'robyn',
    [['robyn', 'Hold still! My arrows keep sticking in you.'], ['putty', 'I know! I\'m collecting them!']], null,
    [['robyn', 'That\'s my last arrow!'], ['putty', 'You can have them back! They\'re a bit bent!']], null);
  P('putty', 'reva',
    [['reva', 'My chainsaw will make PUTTY confetti!'], ['putty', 'It\'ll just make two Puttys!']], null,
    [['reva', 'It\'s CLOGGED! With CLAY!'], ['putty', 'Oops! Hold on, I need that bit!']], { reva: 'enraged' });
  P('putty', 'maren',
    [['maren', 'Does water make you mushy?'], ['putty', 'A little! Don\'t splash me too much!']], null,
    [['maren', 'You\'re melting!'], ['putty', 'I\'m just a bit slippy! I\'ll firm up!']], null);
  P('putty', 'null',
    [['null', 'Texture not found.'], ['putty', 'I\'ve got plenty! Have some fingerprints!']], null,
    [['null', 'Model not... consistent.'], ['putty', 'Handmade! Every frame\'s a bit different!']], { null: 'rattled' });
  P('putty', 'spindle',
    [['spindle', 'A puppet without strings.'], ['putty', 'A puppet with a wire inside! Shh, don\'t tell!']], null,
    [['spindle', 'Your joints move all by themselves.'], ['putty', 'Stop motion! Somebody moves me twelve times a second!']], null);
  P('putty', 'hush',
    [['hush', '*Hush mimes rolling a ball of clay between both hands.*'], ['putty', 'Yes! Exactly that!']], null,
    [['hush', '*Hush mimes getting squashed flat.*'], ['putty', 'Ha! You\'re really good at that!']], null);
  P('putty', 'solis',
    [['solis', 'In my heat, you would bake hard.'], ['putty', 'Like a pot! I\'d be a lovely pot!']], null,
    [['solis', 'You\'re drying out.'], ['putty', 'Quick, somebody spray me!']], null);
  P('putty', 'zephra',
    [['zephra', 'The wind will knock you flat.'], ['putty', 'I\'m flat a lot! I don\'t mind!']], null,
    [['zephra', 'You don\'t even blow away!'], ['putty', 'Clay\'s heavy! Ha!']], null);
  P('putty', 'sumi',
    [['sumi', 'Your colours are marbled, like ink floating on water.'], ['putty', 'That sounds so pretty!']], null,
    [['sumi', 'May I paint you after?'], ['putty', 'Paint ON me! I\'ve got loads of room!']], { sumi: 'focused' });
  P('putty', 'somni',
    [['somni', 'I dreamed of a soft world.'], ['putty', 'Like a big bouncy castle?']], null,
    [['somni', 'You\'re so... comfortable.'], ['putty', 'Don\'t fall asleep on me! You\'ll leave a dent!']], null);
  P('putty', 'duko',
    [['duko', 'You\'re three colours. We\'re only two.'], ['putty', 'Want some of mine? I can spare a bit of yellow!']], null,
    [['duko', 'You\'re all mixed up.'], ['putty', 'Mixed up is my favourite colour!']], null);
  P('putty', 'bragg',
    [['bragg', 'Look at the SIZE of me!'], ['putty', 'I can be bigger! Watch! ...Okay, I need more clay.']], null,
    [['bragg', 'You squashed flat under my weight!'], ['putty', 'And popped right back! Your turn!']], { bragg: 'enraged' });
  P('putty', 'tempo',
    [['tempo', 'A piece should keep its shape.'], ['putty', 'Boring!']], null,
    [['tempo', 'You changed shape in the middle of a move. That\'s illegal.'], ['putty', 'Not in clay chess!']], { tempo: 'rattled' });
  P('putty', 'giz',
    [['giz', 'Squeaky toy! Squeaky toy!'], ['putty', 'I don\'t squeak! I SQUELCH!']], null,
    [['giz', 'SQUELCH! Ha! Do it again!'], ['putty', 'You\'ll make me laugh myself out of shape!']], null);
  P('putty', 'superior',
    [['superior', 'Kneel before your superior.'], ['putty', 'I can kneel! I can also be a puddle!']], null,
    [['superior', 'Stop being so... CHEERFUL!'], ['putty', 'Nope!']], { superior: 'enraged' });
  P('putty', 'nyx',
    [['nyx', 'You leave fingerprints on my shadows.'], ['putty', 'Sorry! I leave them on everything!']], null,
    [['nyx', 'You never stop smiling.'], ['putty', 'It\'s carved on! I couldn\'t stop if I tried!']], null);
  P('putty', 'rumble',
    [['rumble', 'One thunderclap and you\'re flat.'], ['putty', 'Flat\'s fine! Flat is just me lying down!']], null,
    [['rumble', 'You\'re still bouncing?!'], ['putty', 'Boing!']], { rumble: 'rattled' });
  P('putty', 'fern',
    [['fern', 'Can I plant a seed in you?'], ['putty', 'Ooh! I\'d be a flowerpot!']], null,
    [['fern', 'You\'re so warm.'], ['putty', 'Somebody\'s always holding me! Hands are warm!']], null);
  P('putty', 'vesper',
    [['vesper', 'Something about you smells of crayons.'], ['putty', 'That\'s the art tub! I grew up in it!']], null,
    [['vesper', 'You echo like a soft drum.'], ['putty', 'I\'m very drummable!']], null);
  P('putty', 'techmaster',
    [['techmaster', 'Analogue? In THIS century?'], ['putty', 'Handmade! Every single frame!']], null,
    [['techmaster', 'How do you even render?!'], ['putty', 'Slowly! That\'s why it looks so good!']], null);
  P('putty', 'shutter',
    [['shutter', 'Hold still! I need twelve shots a second of you!'], ['putty', 'That\'s how I MOVE! Keep going!']], null,
    [['shutter', 'You\'re a stop-motion film!'], ['putty', 'And you\'re the camera! We\'re a team!']], { shutter: 'focused' });
  P('putty', 'aster',
    [['aster', 'Hold still! You\'re wobbling!'], ['putty', 'That\'s just me breathing!']], null,
    [['aster', 'You\'ve got my stardust stuck in you.'], ['putty', 'Now I\'m SPARKLY clay!']], null);
  P('putty', 'queenie',
    [['queenie', 'Pick a card!'], ['putty', 'Oops, it stuck to my hand!']], null,
    [['queenie', 'My ace is pressed into your arm!'], ['putty', 'Like a tattoo! I love it!']], { queenie: 'rattled' });
  P('putty', 'chroma',
    [['chroma', 'Ooh, your colours! Swirly!'], ['putty', 'Yours are all in a line! How do you keep them apart?']], null,
    [['chroma', 'You\'re muddying my rainbow!'], ['putty', 'That\'s what happens when you mix them!']], null);
  P('putty', 'birert',
    [['birert', '*BIRERT turns its polished grey head toward PUTTY.*'], ['putty', 'You\'re so smooth! Can I give you some fingerprints?']], null,
    [['birert', '*There is a perfect clay handprint on BIRERT\'s chest.*'], ['putty', 'There! Now you\'re handmade too!']], null);
  P('putty', 'masque',
    [['putty', 'I can do faces too! Look! Look at this one!'], ['masque', 'That\'s... actually, hold that. That\'s perfect.']], null,
    [['putty', 'You just SWAP them? You don\'t have to squash?'], ['masque', 'I squash a bit. Inside.']], null);
  P('putty', 'digby',
    [['digby', 'Clay ends up in the ground, eventually.'], ['putty', 'Not me! I go back in the tub!']], null,
    [['digby', 'You keep popping back up. Like a weed.'], ['putty', 'Like a flower!']], null);
  P('putty', 'mano',
    [['mano', '*Mano cracks his knuckles and grins.*'], ['putty', 'Hands! My favourite thing! They made me!']], null,
    [['mano', 'My gloves are full of clay!'], ['putty', 'Now we match!']], { mano: 'rattled' });
  P('putty', 'piper',
    [['piper', 'Pip, stop licking her!'], ['putty', 'It\'s fine! I taste a bit like crayons!']], null,
    [['piper', '*Pip has curled himself round PUTTY like a ring.*'], ['putty', 'Snake hug!']], null);
  P('putty', 'doodle',
    [['doodle', 'You\'re 3D! No fair!'], ['putty', 'Want to be clay? I can sculpt you!']], null,
    [['doodle', 'My eraser can\'t rub you out!'], ['putty', 'Nope! I\'m made of stuff!']], { doodle: 'rattled' });
  P('putty', 'tetra',
    [['tetra', 'Earth, water, fire. That\'s just how you make pottery.'], ['putty', 'Don\'t you DARE fire me!']], null,
    [['tetra', 'Just a little kiln? For fun?'], ['putty', 'NO KILNS!']], null);
  P('putty', 'entropy',
    [['entropy', 'I\'ll scramble your shape!'], ['putty', 'You can\'t! I\'m already scrambled!']], null,
    [['entropy', 'You LIKE being messed up?!'], ['putty', 'It\'s my best look!']], { entropy: 'rattled' });
  P('putty', 'chef',
    [['chef', 'Dough! In my kitchen!'], ['putty', 'I\'m not dough! I\'m modelling clay! Don\'t eat me!']], null,
    [['chef', 'You roll out beautifully.'], ['putty', 'Thank you! Please don\'t bake me!']], null);
  P('glyph', 'kari',
    [['kari','A chain is just links. Like a line of letters.'], ['glyph','Then we\'re both strings. Yours just bites.']], null,
    [['kari','My hook went through your brackets!'], ['glyph','> parenthesis missing. reattaching.']], { kari: 'focused' });
  P('glyph', 'ringo',
    [['ringo','How many letters can you juggle?'], ['glyph','All twenty-six. Sorted.']], null,
    [['ringo','You caught my rings!'], ['glyph','> o o o. They fit right in.']], { ringo: 'rattled' });
  P('putty', 'kari',
    [['kari','My chain is going to cut right through you.'], ['putty','Then I\'ll squish right back together!']], null,
    [['kari','The hook is stuck in you!'], ['putty','Ooh, a souvenir!']], { kari: 'enraged' });
  P('putty', 'ringo',
    [['ringo','Can I juggle you?'], ['putty','Only if you roll me into a ball first!']], null,
    [['ringo','You\'re leaving clay on all my rings!'], ['putty','Now they\'re sticky rings! Easier to catch!']], null);
  P('engineer', 'aster',
    [['aster', 'I had a star missing for years. Could you have fixed that?'], ['engineer', 'Probably. I\'d have needed a very tall ladder.']], null,
    [['aster', 'Your machine blinks like a constellation.'], ['engineer', 'That\'s a warning light. It means duck.']], null);
  P('engineer', 'birert',
    [['birert', 'I was modelled from a tutorial.'], ['engineer', 'I can tell. Lovely tidy joints.']], null,
    [['birert', 'Your machine has no texture on it at all.'], ['engineer', 'It\'s got rust. Rust is a texture.']], null);
  P('engineer', 'bragg',
    [['bragg', 'I built a castle once. Bare hands. One afternoon.'], ['engineer', 'Lovely. Who signed off on the foundations?']], { bragg: 'rattled' },
    [['bragg', 'My machine would be TWICE that size!'], ['engineer', 'Then it\'d fall over. That\'s not me, that\'s physics.']], null);
  P('engineer', 'chef',
    [['chef', 'You fixed my walk-in freezer in a blizzard.'], ['engineer', 'And you never paid the call-out fee.']], null,
    [['chef', 'That machine smells of burnt oil!'], ['engineer', 'So does your kitchen. Different oil.']], null);
  P('engineer', 'chroma',
    [['chroma', 'Is orange the only colour you\'ve got?'], ['engineer', 'It\'s safety orange. You can see it from a mile off.']], null,
    [['chroma', 'Paint your machine! Go on! Rainbow!'], ['engineer', 'It\'s getting hazard stripes and that\'s final.']], null);
  P('engineer', 'cryonyx',
    [['cryonyx', '...'], ['engineer', 'Fair enough. I don\'t talk much on the job either.']], null,
    [['cryonyx', '*Frost creeps across the rig\'s gauges.*'], ['engineer', 'Oi! That\'s a pressure gauge, not an ice rink!']], { engineer: 'enraged' });
  P('engineer', 'digby',
    [['digby', 'I could use you on the cemetery gate. The hinges groan.'], ['engineer', 'Bit of oil. And a word with whoever\'s pushing on it from the other side.']], null,
    [['digby', 'Your machine\'s making a racket. You\'ll wake them.'], ['engineer', 'They were already up, Digby.']], null);
  P('engineer', 'dimmi',
    [['dimmi', 'Fancy a bet on how long that machine lasts?'], ['engineer', 'I built it. I\'ll give you odds.']], null,
    [['dimmi', 'The odds say your rig blows up.'], ['engineer', 'The odds didn\'t weld it.']], { dimmi: 'focused' });
  P('engineer', 'doodle',
    [['doodle', 'I could just draw a bigger machine than yours!'], ['engineer', 'Draw me a spanner while you\'re at it. Mine\'s gone walkabout.']], null,
    [['doodle', 'Your machine doesn\'t squash and stretch!'], ['engineer', 'If it did, I\'d be worried.']], null);
  P('engineer', 'duko',
    [['duko', 'There are two of us. You only built one machine.'], ['engineer', 'I\'ve only got two hands. Same as you. Well. Same as one of you.']], null,
    [['duko', 'Our other half wants your blueprints.'], ['engineer', 'Tell them to get in line behind Rucket.']], null);
  P('engineer', 'echo',
    [['echo', 'Your machine is SO loud.'], ['engineer', 'Ear protection\'s provided. You\'re already wearing it.']], null,
    [['echo', 'I can hear a loose bolt rattling around in there.'], ['engineer', '...Which one?']], { engineer: 'rattled' });
  P('engineer', 'entropy',
    [['entropy', 'I\'ll take your machine apart, bolt by bolt!'], ['engineer', 'Good. Saves me a job. Put them in a tray, would you?']], { entropy: 'rattled' },
    [['entropy', 'Your wiring\'s a mess now!'], ['engineer', 'It was a mess before. It was MY mess.']], { engineer: 'enraged' });
  P('engineer', 'fern',
    [['fern', 'What\'s that big metal thing?! Is it alive?!'], ['engineer', 'No. Don\'t water it.']], null,
    [['fern', 'I planted a seed in your machine!'], ['engineer', 'Get it out of the gearbox, please.']], null);
  P('engineer', 'flaris',
    [['flaris', 'Can your machine take the heat?'], ['engineer', 'It\'s rated for six hundred degrees. You\'re running about four.']], { flaris: 'enraged' },
    [['flaris', 'I melted one of your bolts!'], ['engineer', 'I\'ve got forty. Keep going, I\'ll keep count.']], null);
  P('engineer', 'giz',
    [['giz', 'Ooh, a big shiny box! What\'s inside?'], ['engineer', 'Nothing with a spring in it. Hands off.']], null,
    [['giz', 'I put a squeaky horn on your turret!'], ['engineer', '...It does fire faster now. I hate that.']], { engineer: 'rattled' });
  P('engineer', 'glyph',
    [['glyph', '> open blueprint.txt'], ['engineer', 'You read blueprints? Brilliant. Most people just look at the pictures.']], null,
    [['glyph', 'Your machine is all straight lines and right angles.'], ['engineer', 'So are you. We\'d get on.']], null);
  P('engineer', 'grudu',
    [['grudu', 'The mountain gave its iron for your machine.'], ['engineer', 'Tell the mountain ta. It\'s good iron.']], null,
    [['grudu', 'Stone does not need welding.'], ['engineer', 'Stone hasn\'t got a turret either.']], null);
  P('engineer', 'hush',
    [['hush', '*HUSH mimes cranking a very big wrench.*'], ['engineer', 'Lefty-loosey, mate. You\'re tightening it.']], null,
    [['hush', '*HUSH mimes leaning on the rig. The rig creaks.*'], ['engineer', 'How did you DO that?']], { engineer: 'rattled' });
  P('engineer', 'juko',
    [['juko', '...'], ['engineer', 'Nice spirit you\'ve got there. What does it run on?']], null,
    [['juko', '*SOVEREIGN holds the spring glove still with two fingers.*'], ['engineer', 'That spring\'s rated for half a tonne!']], { engineer: 'rattled' });
  P('engineer', 'kari',
    [['kari', 'My chain snapped last spring. You forged me a new link.'], ['engineer', 'And it\'s held. Told you it would.']], null,
    [['kari', 'My hook keeps catching on your treads.'], ['engineer', 'Then stop throwing it at my treads.']], null);
  P('engineer', 'keni',
    [['keni', 'The sand will get into your gears.'], ['engineer', 'It\'s sealed. Mostly. Please don\'t.']], null,
    [['keni', 'Your machine is sinking.'], ['engineer', 'That\'s what anchor legs are for. I didn\'t fit the anchor legs.']], { engineer: 'rattled' });
  P('engineer', 'mano',
    [['mano', 'Can you build me something that claps?'], ['engineer', 'You\'ve got the gloves for it. Use those.']], null,
    [['mano', 'Your machine has a glove too! We match!'], ['engineer', 'Mine\'s on a spring. Yours are on... I don\'t know what yours are on.']], null);
  P('engineer', 'maren',
    [['maren', 'Salt water and machines don\'t mix, Engineer.'], ['engineer', 'I know. I\'ve been greasing your lighthouse lamp for ten years.']], null,
    [['maren', 'Your machine\'s going rusty!'], ['engineer', 'It was always going rusty. You\'re just speeding it up.']], { engineer: 'enraged' });
  P('engineer', 'marrow',
    [['marrow', 'A fine frame. Very well jointed.'], ['engineer', 'Ta. You\'ve got a good frame on you too. Bit bendy.']], null,
    [['marrow', 'I could set that bent axle for you.'], ['engineer', 'You stay away from my axle.']], null);
  P('engineer', 'masque',
    [['engineer', 'Who does your rigging?'], ['masque', 'Me. Hemp and sandbags. Nothing\'s ever fallen.']], { engineer: 'focused' },
    [['engineer', 'That curtain\'s rated for how much?'], ['masque', 'It hasn\'t said, and I don\'t like to ask.']], null);
  P('engineer', 'null',
    [['null', 'Your machine has more parts than I have frames.'], ['engineer', 'I could fix your frames. Bit of solder. Bit of patience.']], null,
    [['null', 'I lagged your turret!'], ['engineer', 'You WHAT my turret?']], { engineer: 'rattled' });
  P('engineer', 'nyx',
    [['nyx', 'He\'d have built nothing. He\'d have stood in the snow and stared.'], ['engineer', 'And you\'d have stood behind him. Oh. Sorry.']], { nyx: 'enraged' },
    [['nyx', 'Your machine is all noise.'], ['engineer', 'Noise means it\'s working. It\'s when it goes quiet you worry.']], null);
  P('engineer', 'orbit',
    [['orbit', 'Your machine is very attached to the ground.'], ['engineer', 'Anchor legs. You should try some.']], null,
    [['orbit', 'I made your machine float a bit.'], ['engineer', 'Put it down. Gently. Please.']], null);
  P('engineer', 'piper',
    [['piper', 'Pip wants to curl up inside your machine. It\'s warm.'], ['engineer', 'That\'s the battery. He\'s welcome. Don\'t let him chew the wires.']], null,
    [['piper', 'Pip is chewing the wires.'], ['engineer', '...Course he is.']], null);
  P('engineer', 'putty',
    [['putty', 'Can I be one of the parts? I can be any shape!'], ['engineer', 'You\'d make a lovely gasket.']], null,
    [['putty', 'I\'m stuck in your gears!'], ['engineer', 'Hold still. I\'ll get the long pliers.']], null);
  P('engineer', 'queenie',
    [['queenie', 'Pick a card, Engineer. Any card.'], ['engineer', 'I\'ll take the one up your sleeve. Saves time.']], { queenie: 'rattled' },
    [['queenie', 'You\'re reading my hand!'], ['engineer', 'I read gauges all day. Faces aren\'t harder.']], null);
  P('engineer', 'reva',
    [['reva', 'My uncle says you\'re the second-best mechanic in the valley!'], ['engineer', 'And who\'s the first? Oh. Right. Your uncle.']], null,
    [['reva', 'My saw\'s faster than your saw!'], ['engineer', 'Mine isn\'t bolted to my arm. I\'d call that a win.']], { reva: 'enraged' });
  P('engineer', 'ringo',
    [['ringo', 'You built a machine to punch me? From over there?'], ['engineer', 'I built a machine so I don\'t have to.']], null,
    [['ringo', 'I caught a bolt off your machine! Want it back?'], ['engineer', 'Yes! That one holds the turret on!']], { engineer: 'rattled' });
  P('engineer', 'robyn',
    [['robyn', 'Bet I can shoot a bolt off your machine from here!'], ['engineer', 'Bet you can. Please don\'t.']], null,
    [['robyn', 'Bullseye! Right in the dial!'], ['engineer', 'That was my pressure gauge! I need that!']], { engineer: 'enraged' });
  P('engineer', 'rucket',
    [['rucket', 'ENGINEER! Gerald\'s jamming again!'], ['engineer', 'Gerald jams because you never clean him, Rucket.']], null,
    [['rucket', 'Your turret\'s nice! Can I name it?'], ['engineer', 'No. It\'s called Turret.']], { rucket: 'rattled' });
  P('engineer', 'rumble',
    [['rumble', 'BOOM!'], ['engineer', 'That\'s not a fault, that\'s just you. Right.']], null,
    [['rumble', 'I\'m LOUDER than your machine!'], ['engineer', 'Everything\'s louder than my machine when you\'re about.']], null);
  P('engineer', 'shin',
    [['shin', 'You hide behind a machine.'], ['engineer', 'I work next to it. There\'s a difference.']], null,
    [['shin', 'No wasted movement. Your machine wastes plenty.'], ['engineer', 'It\'s a prototype. Give it a minute.']], { shin: 'focused' });
  P('engineer', 'shutter',
    [['shutter', 'Can I get a picture of you with your machine?'], ['engineer', 'Make sure you get the hazard stripes in.']], null,
    [['shutter', 'Your machine keeps photobombing me!'], ['engineer', 'It doesn\'t know about cameras. It just knows about you.']], null);
  P('engineer', 'sikle',
    [['sikle', 'Your machine is slow.'], ['engineer', 'My machine is patient. You\'ll come to it.']], null,
    [['sikle', 'I cut your cables.'], ['engineer', 'I\'ve got spare cables. Got a spare afterimage?']], { sikle: 'focused' });
  P('engineer', 'solis',
    [['solis', 'GOOD MORNING, ENGINEER! My gong stand\'s got a loose bolt!'], ['engineer', 'Because you hit it too hard, Solis. Every morning.']], null,
    [['solis', 'Your machine shines in the sun!'], ['engineer', 'It\'s overheating in the sun. Move.']], null);
  P('engineer', 'somni',
    [['somni', '*SOMNI sleepwalks straight into the rig and bounces off.*'], ['engineer', 'Mind the... right. Never mind.']], null,
    [['somni', '*SOMNI mumbles: five more minutes...*'], ['engineer', 'You and every apprentice I\'ve ever had.']], null);
  P('engineer', 'spindle',
    [['spindle', 'Strings and pulleys and little bolts. I like your toy.'], ['engineer', 'It\'s not a toy. And no strings on it, thanks.']], null,
    [['spindle', 'I sewed a thread onto your turret.'], ['engineer', 'Cut it off. Now. That\'s a moving part.']], { engineer: 'enraged' });
  P('engineer', 'sumi',
    [['sumi', 'May I paint your machine?'], ['engineer', 'Only if you paint it working.']], null,
    [['sumi', 'Your machine, in nine strokes of ink.'], ['engineer', 'Took me sixty seconds to build. Sounds about fair.']], null);
  P('engineer', 'superior',
    [['superior', 'Citizen! Step away from the dangerous machine!'], ['engineer', 'I MADE the dangerous machine.']], { engineer: 'enraged' },
    [['superior', 'I shall save you from your own robot!'], ['engineer', 'It\'s not a robot! It\'s a rig!']], null);
  P('engineer', 'techmaster',
    [['techmaster', 'My broadcast rig needs looking at again.'], ['engineer', 'You plugged a kettle into it again. Didn\'t you.']], { techmaster: 'rattled' },
    [['techmaster', 'Want eleven seconds on the stream?'], ['engineer', 'Only if you pay me for the last two repairs.']], null);
  P('engineer', 'tempo',
    [['tempo', 'I worked out your build. Turret, glove, armour, treads.'], ['engineer', 'Close. You forgot the spare bolts.']], null,
    [['tempo', 'Your machine moves like a rook. Straight lines only.'], ['engineer', 'Rooks are useful. Ask anyone.']], { tempo: 'focused' });
  P('engineer', 'tetra',
    [['tetra', 'Fire, ice, lightning and stone. Can your machine take all four?'], ['engineer', 'Fire\'s fine. Ice is fine. Lightning, it\'s earthed. Stone, we\'ll see.']], null,
    [['tetra', 'I shorted your coil!'], ['engineer', 'Lightning into a tesla coil. You know what that does, right?']], { tetra: 'rattled' });
  P('engineer', 'valkyan',
    [['valkyan', 'My wings need adjusting before the next storm.'], ['engineer', 'Bring them round after. I\'ve got a feather gauge somewhere.']], null,
    [['valkyan', 'A machine is no soldier.'], ['engineer', 'It doesn\'t need to be. It just needs to not stop.']], null);
  P('engineer', 'vesper',
    [['vesper', 'I can hear every gear in your machine turning.'], ['engineer', 'Then tell me which one\'s squeaking. It\'s been driving me mad.']], null,
    [['vesper', 'Third gear from the left.'], ['engineer', '...Cheers. Genuinely.']], null);
  P('engineer', 'volt',
    [['volt', 'I could build a thing like that in ten seconds!'], ['engineer', 'You couldn\'t sit still for ten seconds.']], { volt: 'enraged' },
    [['volt', 'Too slow, too slow!'], ['engineer', 'The turret fires faster than you run. Go on, test it.']], null);
  P('engineer', 'zephra',
    [['zephra', 'You build machines? I build kites!'], ['engineer', 'A kite\'s just a machine that\'s good at falling.']], null,
    [['zephra', 'Your machine can\'t fly!'], ['engineer', 'Neither can you. You just haven\'t landed yet.']], null);
  // MIXUP: he's worn every one of their faces, and the four he borrows from know it
  P('mixup', 'volt',
    [['volt', 'Hey! That\'s MY lightning! You can\'t just borrow lightning!'], ['mixup', '*MIXUP answers in Volt\'s voice, only faster.* Can, did, will!']], { volt: 'enraged' },
    [['volt', 'Give it BACK!'], ['mixup', 'Every time. Right after I hit you with it.']], { volt: 'enraged' });
  P('mixup', 'cryonyx',
    [['cryonyx', 'You wore my cold. You wore it badly.'], ['mixup', 'It fit fine. It was just very quiet in there.']], { cryonyx: 'focused' },
    [['cryonyx', 'Ice does not belong to you.'], ['mixup', 'Nothing does. That\'s rather the point of me.']], null);
  P('mixup', 'kari',
    [['kari', 'You threw MY sickle at me last time.'], ['mixup', 'And I brought it back. Mostly.']], { kari: 'enraged' },
    [['kari', 'Find your own weapon!'], ['mixup', 'I\'m looking. You keep leaving yours lying about.']], null);
  P('mixup', 'flaris',
    [['flaris', 'So you\'re the copycat who sets people on fire with MY fire?!'], ['mixup', '*For one frame MIXUP has Flaris\'s hair. It\'s on fire.*']], { flaris: 'enraged' },
    [['flaris', 'At least make it a GOOD impression!'], ['mixup', 'It was an encore. Those are always better.']], { flaris: 'enraged' });
  P('mixup', 'bringer',
    [['bringer', 'You\'re nobody.'], ['mixup', 'Exactly. You can\'t lock on to nobody.']], null,
    [['bringer', 'Stop changing.'], ['mixup', 'You first.']], { bringer: 'focused' });
  P('mixup', 'null',
    [['null', 'Y0U AR3 AN 1NF1N1T3 L00P.'], ['mixup', 'And you\'re a missing file. We\'d get on.']], null,
    [['null', 'WH1CH 0N3 1S Y0U?'], ['mixup', 'Ask me again in a second.']], { null: 'rattled' });
  P('mixup', 'masque',
    [['mixup', '*MIXUP puts on her mask. It has an ∞ where the face goes.*'], ['masque', 'That one isn\'t mine. Where did you get that?']], { masque: 'rattled' },
    [['masque', 'You do everybody. Who does you?'], ['mixup', '...Fast-forward this bit.']], { mixup: 'rattled' });
  P('mixup', 'techmaster',
    [['techmaster', 'Nice static. Real old-school. Love that for you.'], ['mixup', 'You\'re the third person who\'s said that today. You said it best.']], null,
    [['techmaster', 'I could hijack whatever channel you\'re on.'], ['mixup', 'Which one? I\'m on all of them.']], { techmaster: 'rattled' });
  // BRINGER: he says very little, and everybody else says too much
  P('bringer', 'juko',
    [['juko', 'A ring over your head and nothing behind your eyes.'], ['bringer', 'And a ghost behind you. We both brought help.']], null,
    [['juko', 'SOVEREIGN does not like you.'], ['bringer', 'Good.']], null);
  P('bringer', 'valkyan',
    [['valkyan', 'You wear a halo you did not earn.'], ['bringer', 'It came with the crater.']], { valkyan: 'enraged' },
    [['valkyan', 'Kneel, and I may yet show mercy.'], ['bringer', '*BRINGER\'s crosshair settles on her wings.*']], { valkyan: 'rattled' });
  P('bringer', 'marrow',
    [['marrow', 'Your posture is impeccable. Your bones must be beautiful.'], ['bringer', 'You\'ll never see them.']], null,
    [['marrow', 'I could take you apart and put you back properly.'], ['bringer', 'I take people apart. I don\'t put them back.']], { marrow: 'rattled' });
  P('bringer', 'shin',
    [['shin', '*SHIN bows.*'], ['bringer', '*BRINGER does not.*']], { shin: 'focused' },
    [['shin', 'You waste nothing. Neither do I.'], ['bringer', 'Then this will be short.']], null);
  P('bringer', 'superior',
    [['superior', 'Another one who thinks he\'s the strongest in the room?'], ['bringer', 'I don\'t think about it.']], { superior: 'enraged' },
    [['superior', 'NOBODY hits me like that!'], ['bringer', 'Somebody just did.']], { superior: 'enraged' });
  P('bringer', 'techmaster',
    [['techmaster', 'Cute HUD. Who\'s your designer?'], ['bringer', 'Nobody you\'d want to meet.']], null,
    [['techmaster', 'I\'m hacking your targeting. Aaany second now.'], ['bringer', '*The crosshair doesn\'t flicker.*']], { techmaster: 'rattled' });
  P('bringer', 'digby',
    [['digby', 'I\'ll have a hole ready for you, big man.'], ['bringer', 'Dig two.']], { digby: 'rattled' },
    [['digby', 'You\'re very good for business.'], ['bringer', 'I know.']], null);
  P('bringer', 'flaris',
    [['flaris', 'Blue fire? That\'s not even real fire!'], ['bringer', 'It\'s hotter than yours.']], { flaris: 'enraged' },
    [['flaris', 'Say something! Anything!'], ['bringer', 'No.']], { flaris: 'enraged' });
  P('bringer', 'masque',
    [['bringer', 'I bring the end.'], ['masque', 'I bring the curtain down. After you.']], null,
    [['masque', 'You\'ve got a light over your head and you\'ve never once stood in it.'], ['bringer', '...It isn\'t that sort of light.']], { bringer: 'rattled' });
  P('bringer', 'owner',
    [['owner', 'Ooh, a laser pointer! Do you do parties?'], ['bringer', 'Hold still.']], null,
    [['owner', 'You can\'t lock on to a cartoon, pal!'], ['bringer', '*The crosshair finds CARTOON anyway.*']], { owner: 'rattled' });
  P('bringer', 'null',
    [['null', 'Y0U AR3 N0T 1N TH3 F1L3S.'], ['bringer', 'Neither are the people I\'ve fought.']], { null: 'rattled' },
    [['null', '3RR0R: T4RG3T L0CK3D 0N M3?'], ['bringer', 'Yes.']], null);

  P('bigsword', 'bringer',
    [['bringer', 'Put it down.'], ['bigsword', 'You first.']], null,
    [['bigsword', 'You hit like this thing does.'], ['bringer', 'I don\'t need to carry it.']], { bigsword: 'focused' });
  P('bigsword', 'digby',
    [['digby', 'That\'s never going to fit in the box, you know.'], ['bigsword', 'Then dig a longer one.']], null,
    [['digby', 'Is it a sword or a door?'], ['bigsword', 'Depends who\'s knocking.']], null);
  P('bigsword', 'valkyan',
    [['valkyan', 'A slab of scrap is not a sword.'], ['bigsword', 'Tell it that when it gets there.']], { valkyan: 'enraged' },
    [['valkyan', 'You swing like a man chopping wood!'], ['bigsword', 'Then stop standing like a tree.']], { valkyan: 'enraged' });
  P('bigsword', 'shin',
    [['shin', 'You carry too much.'], ['bigsword', 'You carry nothing. We\'ll see.']], { shin: 'focused' },
    [['shin', '*SHIN looks at the sword, then at the hands holding it.* The hands are the weapon.'], ['bigsword', 'They\'re the tired part.']], null);
  P('bigsword', 'masque',
    [['masque', 'That\'s a very big prop.'], ['bigsword', 'It\'s not a prop.']], null,
    [['masque', 'Does it come apart, for touring?'], ['bigsword', 'No. ...Does yours?']], null);
  P('bigsword', 'nyx',
    [['nyx', 'My blade talks to me.'], ['bigsword', 'Mine just gets heavier.']], null,
    [['nyx', 'It says yours is tired.'], ['bigsword', 'That makes two of us.']], { bigsword: 'focused' });
  P('bigsword', 'sikle',
    [['sikle', 'So slow. I\'ll be through you ten times before that comes round.'], ['bigsword', 'It only has to come round once.']], { sikle: 'focused' },
    [['sikle', 'Nine. Ten. See?'], ['bigsword', 'I was counting too.']], { sikle: 'rattled' });
  P('bigsword', 'fern',
    [['fern', 'You\'re tearing up the floor! Things live down there!'], ['bigsword', '...Sorry. I\'ll lift it.']], { bigsword: 'rattled' },
    [['fern', 'You could plant something in that furrow.'], ['bigsword', 'I might. After.']], null);
  P('bigsword', 'superior',
    [['superior', 'Compensating for something?'], ['bigsword', 'For eleven years of people like you.']], { superior: 'enraged' },
    [['superior', 'I could throw that thing into the SUN.'], ['bigsword', 'Then I\'d have to walk there and get it.']], null);
  P('bigsword', 'owner',
    [['owner', 'Now THAT is what I call a prop! Is it foam?'], ['bigsword', 'Put your hand under it.']], { owner: 'rattled' },
    [['owner', 'Ooh, watch it, pal, you\'ll put somebody\'s eye out!'], ['bigsword', 'It\'s not that precise.']], null);
  P('bigsword', 'grudu',
    [['grudu', 'Heavy.'], ['bigsword', 'Heavy.']], null,
    [['grudu', 'Good rock.'], ['bigsword', 'It\'s a sword. ...Thanks.']], { grudu: 'focused' });
  SL.TalkData = { fighters: F, pairs };
})();
