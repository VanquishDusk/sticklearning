/* Stick Legends — what the stickmen say to each other (the director is talk.js).
   Each fighter: temper (how a taunt lands on them), their own lines, and what they fight for.
     hot   : taunts make them ENRAGED (hit harder, guard worse)
     cool  : taunts only make them FOCUSED (the taunt backfires)
     soft  : taunts leave them RATTLED
     dread : their answer is so chilling the TAUNTER ends up rattled
     luck  : a coin flip (Dimmi)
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
    temper: 'dread',
    dark: true,
    hello: ['Such lovely bones.'],
    taunt: ['Stay down. You\'ll be more useful that way.', 'Don\'t get up on my account. I like you better lying still.', 'Such good bones. Such a weak grip.'],
    reply: ['Keep talking. Your jaw will look lovely on my throne.', 'Mm. Brave words. I\'ll remember them when you\'re mine.', 'Laugh. Your ribs are lovely when you laugh.'],
    hurt: ['Ah... a fracture. Delicious.', 'You broke something. I\'ll grow it back. Will you?', 'Pain is just bones, learning.'],
    resolve: {
      QF: ['Oh, now you\'ve made me hungry.', 'Let\'s see what\'s inside you.'],
      SF: ['Two hundred and six reasons to keep going.'],
      GF: ['Every champion who ever lost here is going to stand up for me. Starting with you.', 'I don\'t need to win. I just need you to fall.'],
    },
    stakes: {
      SF: ['The final. So many fine bones, all in one place.'],
      GF: ['Do you know what I asked for, if I win? Not the prize. Everyone who lost to me.'],
    },
    win: {
      QF: ['Mine.', 'I\'ll take good care of you. Forever.', 'Another for the collection.'],
      SF: ['One more, and they\'re all mine.'],
      GF: ['Now... bring me the bodies.', 'Stand up, champion. You work for me now.'],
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
    temper: 'dread',
    dark: true,
    hello: ['I am watching.'],
    taunt: ['Lie still. I\'m deciding.', 'Is this how you fall? I expected more.', 'Rise, if you can. I\'m watching.'],
    reply: ['Brave words. The brave always taste of iron.', 'I have heard the last words of kings. Yours are not interesting.', 'Speak while you can.'],
    hurt: ['...You drew blood. How rare.', 'Interesting. You may be worth watching.', 'My feathers grow back. Do your bones?'],
    resolve: {
      QF: ['Very well. I\'ll come down to you.', 'Now I\'m interested.'],
      SF: ['I haven\'t found what I\'m looking for. Not yet.'],
      GF: ['I have circled a thousand battlefields for someone worth choosing. Show me it\'s you... or fall.', 'The red sky is falling. Brace.'],
    },
    stakes: {
      SF: ['Every fighter here thinks they fight for something. I decide if it was worth it.'],
      GF: ['Somewhere, a last war is coming. I came here to choose who fights it.'],
    },
    win: {
      QF: ['Not worth choosing.', '*She looks down at {o} for a long moment, and turns away.*', 'Fall, then.'],
      SF: ['Close. Not yet.'],
      GF: ['...Perhaps. Perhaps you\'ll do.', '*She takes the prize and looks up, into the clouds.*'],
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
    [['marrow', 'Frozen bodies keep so well. I\'ll keep yours forever.'], ['cryonyx', '...Try.']], null,
    [['marrow', 'Who\'s the girl in the ice? I could wake her up for you. My way.'], ['cryonyx', '*The air cracks with frost.*']], { cryonyx: 'enraged' });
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
    [['valkyan', 'I have watched the North. Nobody survives up there. Yet here you stand.'], ['cryonyx', '...Here I stand.']], null,
    [['valkyan', 'You would make a fine choice. Cold. Patient. Already half a ghost.'], ['cryonyx', '...Not yet.']], { cryonyx: 'focused' });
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
    [['marrow', 'What will you wager, little dealer?'], ['dimmi', 'Name it.'], ['marrow', 'Your hands. I\'ll want them after.']], { dimmi: 'rattled' },
    [['dimmi', 'Funny thing about the house. The house always wins.'], ['marrow', 'I AM the house now. Built out of people like you.']], null);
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
    [['valkyan', 'I choose who falls. You merely bet on it.'], ['dimmi', 'Lady, that\'s the same job with better wings.']], null,
    [['dimmi', 'Okay, I\'ll bite. What do you get for choosing someone?'], ['valkyan', 'Company.']], { dimmi: 'rattled' });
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
    [['marrow', 'Such delicate little ear bones. Three on each side. I\'ll take all six.'], ['echo', '...Your heart doesn\'t beat. At all.']], { echo: 'rattled' },
    [['echo', 'There are voices in your bones. They\'re screaming.'], ['marrow', 'Oh, they always do. You get used to it.']], null);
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
    [['valkyan', 'You hear the dying, don\'t you? So do I. From very high up.'], ['echo', '...I wish I didn\'t.']], null,
    [['echo', 'Your wings don\'t make a sound.'], ['valkyan', 'Nobody ever hears me land.']], { echo: 'rattled' });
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
    [['marrow', 'Burning would be such a waste. I need the bones intact.'], ['flaris', 'Wow. Okay. You\'re the creepiest guy here, you know that?']], null,
    [['marrow', 'Your village. Emberfall, was it? Cold. Empty. I could fill it.'], ['flaris', 'You stay AWAY from my home!']], { flaris: 'enraged' });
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
    [['valkyan', 'Such a bright flame. They always burn out first.'], ['flaris', 'Not this one, lady. Not while my village is cold.']], { flaris: 'focused' },
    [['valkyan', 'When you fall, I will carry you somewhere quiet.'], ['flaris', 'I don\'t DO quiet!']], { flaris: 'enraged' });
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
    [['marrow', 'So many bones under your mountain. Thousands of years of them.'], ['grudu', 'They rest. You will leave them be.']], null,
    [['marrow', 'When you fall, I\'ll make your mountain a tomb.'], ['grudu', 'The mountain does not want you.']], { grudu: 'enraged' });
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
    [['valkyan', 'Stone does not choose. It only waits to be chosen.'], ['grudu', 'Stone chooses where the river goes. Slowly.']], { grudu: 'focused' });
  P('grudu', 'volt',
    [['volt', 'Okay big guy, you take your time, I\'ll take everything else!'], ['grudu', 'Hurry, then. I will be here.']], null,
    [['volt', 'How are you SO SLOW?!'], ['grudu', 'How are you so tired?']], { volt: 'enraged' });

  // ---- Juko ----
  P('juko', 'keni',
    [['keni', 'You\'re the guy who never talks. Can your spirit hold back a sandstorm?'], ['juko', '...Want to find out?']], null,
    [['keni', 'If you could stop time... would you use it to fix things back home?'], ['juko', '...Every time.']], null);
  P('juko', 'marrow',
    [['marrow', 'A soul outside the body. Exquisite. I wonder what\'s left inside you.'], ['juko', '*SOVEREIGN steps between them.*']], null,
    [['marrow', 'When you stop time... are you alone in there with me?'], ['juko', '...Never with you.']], { juko: 'focused' });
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
    [['valkyan', 'When time stops, does death stop too?'], ['juko', '...For five seconds.']], null);
  P('juko', 'volt',
    [['volt', 'You STOP TIME? Ugh! That\'s so cheating! I have to actually run!'], ['juko', '...']], { volt: 'enraged' },
    [['volt', 'Freeze me all you want, I\'ll just be fast in the future!'], ['juko', '*SOVEREIGN stares at Volt for a long time.*']], null);

  // ---- Keni ----
  P('keni', 'marrow',
    [['marrow', 'The desert keeps bones beautifully. I\'ve visited your village\'s graves.'], ['keni', '...You stay away from my village.']], { keni: 'enraged' },
    [['marrow', 'When the sand finally takes it, I\'ll dig them all back up.'], ['keni', 'It won\'t take it. Not while I\'m standing.']], { keni: 'focused' });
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
    [['valkyan', 'I have circled your desert. The dying there are very quiet.'], ['keni', 'Then stop circling and HELP!']], { keni: 'enraged' },
    [['valkyan', 'You are too young to carry a whole village.'], ['keni', 'Then I\'ll get older carrying it.']], { keni: 'focused' });
  P('keni', 'volt',
    [['volt', 'Race? Desert to Storm Peak, go!'], ['keni', 'I\'d win. You\'d get lost in the dunes.']], null,
    [['volt', 'Wait. Your village has no water? Mine has no lights!'], ['keni', '...I\'m sorry. I still need to win.']], null);

  // ---- Marrow ----
  P('marrow', 'orbit',
    [['marrow', 'You fell from the sky. I wonder what your bones are made of.'], ['orbit', 'Stardust, mostly. Same as yours. Just less sad.']], null,
    [['orbit', 'You\'re so empty inside. Like a black hole.'], ['marrow', 'Then come closer. Black holes are very welcoming.']], null);
  P('marrow', 'rucket',
    [['marrow', 'Twelve guns? I count two hundred and six bones. I win.'], ['rucket', 'Dude. Never count my guns. It\'s bad luck.']], null,
    [['marrow', 'I\'ll keep your guns in your ribcage and wear you to parties.'], ['rucket', 'Okay. OKAY. Gerald, he\'s being weird again!']], { rucket: 'rattled' });
  P('marrow', 'shin',
    [['marrow', 'Twenty years of training, and it\'s all held together by bone.'], ['shin', 'Then I\'ll hold it together a little longer.']], null,
    [['marrow', 'Your master\'s bones. Did you bury them deep?'], ['shin', 'Deep enough.']], { shin: 'focused' });
  P('marrow', 'sikle',
    [['sikle', 'I\'ve cut a lot of people. You don\'t bleed right.'], ['marrow', 'Nothing about me is right, little knife.']], null,
    [['marrow', 'Your Order sends its bodies to me, you know. We\'re old friends.'], ['sikle', '...Then you\'re next on my list.']], { sikle: 'enraged' });
  P('marrow', 'valkyan',
    [['valkyan', 'You take the fallen too.'], ['marrow', 'I do. But I don\'t ask their permission.']], null,
    [['marrow', 'Whoever wins gets both collections, then.'], ['valkyan', 'I don\'t collect. I choose.']], null);
  P('marrow', 'volt',
    [['volt', 'Ew, ew, you\'re all bones, I\'m not touching that.'], ['marrow', 'You will. Briefly.']], null,
    [['marrow', 'Your heart beats so fast. It\'ll stop just as fast.'], ['volt', 'Okay, that\'s not motivational. At ALL.']], { volt: 'rattled' });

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
    [['valkyan', 'When this is over, I will carry you away.'], ['rucket', 'Can Gerald come?']], null);
  P('rucket', 'volt',
    [['volt', 'Rucket! Bet I can dodge every bullet!'], ['rucket', 'Bet I can shoot faster than you can dodge!']], { rucket: 'enraged', volt: 'enraged' },
    [['rucket', 'Hold STILL for one second!'], ['volt', 'Never held still in my life!']], null);

  // ---- Shin ----
  P('shin', 'sikle',
    [['sikle', 'You waste nothing. Neither do I.'], ['shin', 'Then this will be short.']], null,
    [['shin', 'You fight like someone is still giving you orders.'], ['sikle', '...Someone is.']], null);
  P('shin', 'valkyan',
    [['valkyan', 'You came down from your mountain. I come down from the sky. We are not so different.'], ['shin', 'I came down to learn. Why do you?']], null,
    [['valkyan', 'You would make a worthy choice.'], ['shin', 'I choose for myself.']], { shin: 'focused' });
  P('shin', 'volt',
    [['volt', 'So you\'re the guy who never wastes a move? I waste SO many moves. Let\'s go!'], ['shin', 'I noticed.']], { volt: 'enraged' },
    [['shin', 'You\'re fast. But you\'re always arriving. Never there.'], ['volt', '...Okay, rude. But kind of true.']], { volt: 'rattled' });

  // ---- Sikle ----
  P('sikle', 'valkyan',
    [['valkyan', 'I have seen your work on every battlefield. Quick. Clean. Unseen.'], ['sikle', 'And I\'ve seen you circling over it. Waiting.']], null,
    [['valkyan', 'Your Order would hand you to me in a heartbeat.'], ['sikle', 'Then I\'m done belonging to anyone.']], { sikle: 'focused' });
  P('sikle', 'volt',
    [['volt', 'Hey, you\'re the fast knife guy! I\'m the fast lightning guy! Speed buddies!'], ['sikle', 'No.']], null,
    [['volt', 'Your afterimage is slower than mine.'], ['sikle', 'Mine is still holding a knife.']], { volt: 'rattled' });

  // ---- Valkyan ----
  P('valkyan', 'volt',
    [['volt', 'Wings?! That\'s cheating! You don\'t even have to run!'], ['valkyan', 'Running is for the hunted.']], null,
    [['valkyan', 'Where are you always running to, little courier?'], ['volt', 'Home. And for once, I\'m getting there on time.']], { volt: 'focused' });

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
    [['marrow', 'No bones at all. How disappointing.'], ['spindle', 'And yet you\'re still looking at me like a buyer.']], null,
    [['marrow', 'When you break, I\'ll make you a nice little shelf.'], ['spindle', 'I\'ve been owned before, bone man. Never again.']], { marrow: 'enraged', spindle: 'focused' });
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
    [['valkyan', 'I have circled your little theatre. You are not what I am looking for.'], ['spindle', 'Then you\'re in the wrong house, madam. Everyone here came to watch ME.']], null,
    [['valkyan', 'You would make a strange choice.'], ['spindle', 'I\'ve been chosen before. They gave me a script and a hook.']], { valkyan: 'focused' });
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
    [['marrow', 'Such lovely bones. All that salt keeps them so clean.'], ['maren', 'Okay, that\'s the creepiest thing anyone\'s ever said to me.']], { maren: 'rattled' },
    [['maren', 'You know what the sea does with bones? Grinds them into SAND.'], ['marrow', '...Oh, I like you.']], null);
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
    [['marrow', 'No bones at all. What a terrible waste.'], ['null', 'I\'m not a waste. I\'m UNFINISHED.']], { null: 'enraged' },
    [['marrow', 'I keep everything I take, you know. Forever.'], ['null', '...That\'s the nicest threat anyone\'s ever made me.']], { marrow: 'rattled' });
  P('null', 'shin',
    [['shin', '*He bows.*'], ['null', '*He bows too, half a second late.*']], null,
    [['shin', 'You waste movement. Every step, twice.'], ['null', 'Frame skip. I can\'t help it. ...Can I?']], { null: 'focused' });
  P('null', 'valkyan',
    [['valkyan', 'I circle every battlefield. I have never once seen you.'], ['null', 'Look harder. I was always there.']], null,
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
    [['marrow', 'Such light little bones. Hollow, like a bird\'s.'], ['zephra', 'Ew! EW! Get out of my bones!']], { zephra: 'rattled' },
    [['zephra', 'Hey, bone guy! Bet you can\'t grab me from down there!'], ['marrow', 'Everybody comes down eventually, little bird.']], { zephra: 'rattled' });
  P('shin', 'zephra',
    [['shin', '*He bows.*'], ['zephra', '*She bows back. Upside down. In mid-air.*']], null,
    [['zephra', 'Don\'t you ever want to just... fly?'], ['shin', 'The wind goes where it is pushed. I go where I choose.']], { shin: 'focused' });
  P('valkyan', 'zephra',
    [['valkyan', 'You fly without wings.'], ['zephra', 'And you fly without smiling. Pick one thing to work on!']], null,
    [['valkyan', 'I have watched your kites from above the clouds. You fly too low.'], ['zephra', 'Then let\'s go HIGHER!']], { zephra: 'focused' });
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
    [['marrow', 'An artist! Paint my collection. All of it. Every bone.'], ['sumi', 'I don\'t have that much black.']], null,
    [['marrow', 'Ink in your veins... I wonder what colour your bones are.'], ['sumi', '*His brush hand shakes, just slightly.*']], { sumi: 'rattled' });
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
    [['marrow', 'So still. So peaceful. You\'d make such a lovely skeleton.'], ['somni', '*In his sleep:* ...you\'re in the bad dream... I remember you...']], { marrow: 'rattled' },
    [['marrow', 'Wake up. I want you to watch.'], ['somni', '...no.']], { marrow: 'enraged' });
  P('shin', 'somni',
    [['shin', '*He bows.*'], ['somni', '*He bows too, and just keeps leaning, and snores.*']], null,
    [['shin', 'He moves without thought. Truly without thought.'], ['somni', '...thinking is for when you\'re awake...']], { shin: 'focused' });
  P('somni', 'valkyan',
    [['valkyan', 'I am watching.'], ['somni', '...me too... from in here...']], null,
    [['valkyan', 'Your eyes are closed. Yet you see me.'], ['somni', '*In his sleep:* ...you circle... and circle... and circle...']], { valkyan: 'rattled' });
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
    [['marrow', 'Such a warm one. I wonder how long you\'d last in the dark.'], ['solis', 'Ha! I\'ve never been in it long enough to find out!']], null,
    [['marrow', 'Every sun sets, little gong-ringer.'], ['solis', 'And comes up again in the morning! Every time! That\'s the trick!']], { marrow: 'enraged' });
  P('shin', 'solis',
    [['shin', '*He bows.*'], ['solis', '*He bows back, much too low, and nearly falls over.*']], null,
    [['shin', 'You fight with your whole heart. And no plan at all.'], ['solis', 'The sun doesn\'t plan! It just comes up!']], { shin: 'focused' });
  P('solis', 'valkyan',
    [['valkyan', 'I am watching.'], ['solis', 'So am I! From the very top of the sky! Hello up there!']], null,
    [['valkyan', 'You will not hide from me.'], ['solis', 'Hide?! I\'ve never hidden in my life! Look how bright I am!']], { valkyan: 'rattled' });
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
    [['marrow', 'A reaper! Oh, we\'re practically colleagues.'], ['kari', 'I cut wheat. You\'re something else.']], null,
    [['marrow', 'Lovely tool. Imagine what it could do to a ribcage.'], ['kari', 'I don\'t imagine. I work.']], { marrow: 'rattled' });
  P('kari', 'shin',
    [['shin', '*He bows.*'], ['kari', '*She tips her hat. That\'s all she\'s got.*']], null,
    [['shin', 'You don\'t waste a movement either.'], ['kari', 'Waste a swing at harvest and you\'re cutting till midnight.']], { shin: 'focused', kari: 'focused' });
  P('kari', 'valkyan',
    [['valkyan', 'I am watching.'], ['kari', 'Crows watch too. I chase them off the field.']], { valkyan: 'enraged' },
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
  SL.TalkData = { fighters: F, pairs };
})();
