# Stick Legends: Tournament of Elements

A 2D stickman tournament **simulation** that runs in the browser. Mostly you watch (or, on a computer, pick a stickman and fight in **PLAY** mode yourself, and take the fighters you've won skins with into **BOSS** battles; see below). Eight fighters are drawn at random from the roster into an automatically drawn bracket, the CPU stickmen fight it out with their elemental powers, and the champion gets an animated ending showing what happens to them afterwards.

It's drawn in a minimalist, old-school flash-stickman style: flat-coloured stick figures with round heads and a thin black outline, fighting on an empty paper plane with a single black line for the ground, with flat comic-style effects.

There's no build step, no dependencies and no server code. It's plain HTML5 canvas and JavaScript, so it runs on **GitHub Pages** as-is.

## Play it on GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*. Pick the branch and the **/ (root)** folder, then save.
4. After a minute the game is live at `https://<your-user>.github.io/<repo-name>/`.

To run it locally, open `index.html` in a browser, or run any static server in the folder (for example `python3 -m http.server`).

## Fighters

| | **FLARIS**, The Blazing Fist 炎 | **CRYONYX**, The Frozen Edge 氷 |
|---|---|---|
| Style | Hot-blooded rushdown brawler who runs on **HEAT**: three flame pips over his head fill as he lands hits (and a little when he takes them) and drain when he stops fighting. The hotter he is, the harder and faster he fights; at full Heat he goes **BLAZING** for 7 seconds (his whole body alight, every hit burns) and every special comes out bigger | Silent katana zoner |
| Ability 1 | **Fire Fist**: a quick punch that throws a fireball, fast to recover (works in the air). BLAZING: a huge fireball that explodes | **Frost Shards**: rapid icicle volley that chills |
| Ability 2 | **Rising Phoenix**: an invincible flaming uppercut that goes through anything jumping at him. BLAZING: higher, harder, with a column of fire | **Glacial Rupture**: a wave of ice spikes tears along the ground |
| Ability 3 | **Flame Step**: an untouchable dash straight through the foe that brands them; the brand explodes a moment later. BLAZING: through and back again | **Cryo Prison**: homing orb that freezes the foe solid (hit the ice to SHATTER it) |
| Ability 4 | **Volcano Slam**: a lunging grab that beats a guard; he leaps up with the foe overhead and drives them into the floor, which erupts. BLAZING: harder, with walls of fire | **Mirror Step**: exploding ice clone, then teleport behind the foe for a rising iaido slash |
| Ability 5 | **Meteor Drop Kick**: a hop and an instant flaming drop kick (at once from the air); on a hit he bounces off, ready to go again. BLAZING: a crater and walls of fire | **Hailstorm Requiem**: a storm cloud follows the foe and rains icicles |
| **Ultimate** | **Phoenix Ascension 鳳凰天翔**: rise on phoenix wings, dive, burning flurry, final uppercut | **Absolute Zero 絶対零度**: freeze the arena, stop time, cut the frozen foe eight ways, sheathe, shatter |

| | **VOLT**, The Thunder Flash 雷 | **GRUDU**, The Living Mountain 岩 |
|---|---|---|
| Style | Blindingly fast hit-and-run teleporter (double air dash) | Armoured geomancer with stone gauntlets; slow but takes less damage |
| Ability 1 | **Raijin Lance**: an instant spear of lightning across the arena that shocks | **Boulder Toss**: stomp a boulder out of the ground and punch it at the foe (crushes guards, shatters into shrapnel) |
| Ability 2 | **Thousand Flashes**: blink through the foe again and again, striking from every side, then a launching kick | **Tectonic Spikes**: a racing line of stone spikes; the first one that connects calls up a giant spike under the foe |
| Ability 3 | **Heaven's Judgement**: a thundercloud tracks the foe and calls down a colossal bolt, then two more | **Quake Stomp**: leap and hammer the ground; a shockwave crushes guards and rubble rains down |
| Ability 4 | **Ball Lightning**: a homing orb that zaps the foe when close and bursts on contact | **Stone Bulwark**: a rock wall that swallows projectiles and blocks the foe, then gets punched across the arena |
| Ability 5 | **Overcharge**: a lightning burst, then 5s charged: faster, quicker dashes, every hit shocks | **Earthen Grasp**: a giant stone hand erupts under the foe, PETRIFIES them in its fist, then crushes them |
| **Ultimate** | **Raijin Descent 雷神降臨**: vanish, a storm of strikes from every direction, kick the foe skyward, then ride a sky-splitting bolt down onto them | **Tectonic Cataclysm 天地崩壊**: a rock pillar launches the foe, two mountain slabs clap them midair, then a titan punch drives everything into the ground |

| | **ECHO**, The Living Song 響 | **SIKLE**, The Red Afterimage 刃 |
|---|---|---|
| Style | Mid-range sound controller with black headphones. Her sounds stack **Resonance** on the foe, which she detonates | Black-clad knife assassin with a red afterimage. Every cut makes the foe **bleed**, and knives that miss stay in the floor |
| Ability 1 | **Sonic Pulse**: three rings of sound that pass through the foe, each leaving Resonance | **Knife Fan**: three thrown knives that bleed; misses stick in the floor |
| Ability 2 | **Banshee Wail**: a point-blank scream that goes through guards, hits repeatedly and pushes the foe away | **Phantom Step**: blink to the planted knife nearest the foe (or behind them) and slash upward |
| Ability 3 | **Echo Chamber**: a counter stance. Projectiles are thrown back; any other hit is answered with a sonic boom | **Crimson Crescent**: a giant red crescent slash that tears along the floor |
| Ability 4 | **Reverb Double**: leave an echo of herself for 6s that repeats every attack she makes a beat later | **Blood Recall**: every planted knife rips back to his hand through the foe (or two boomerang knives) |
| Ability 5 | **Crescendo**: detonate all Resonance at once. 3+ stacks DAZE the foe, 4+ launch them | **Red Mirage**: leave his afterimage as a decoy the CPU goes after, vanish, then backstab (unblockable) |
| **Ultimate** | **Final Encore 絶唱**: trap the foe in a sound bubble, hit them on every beat, then the loudest scream ever heard | **Thousand Blade Requiem 千刃乱舞**: a ring of knives fires through the foe one by one, then one red X cuts the screen |

| | **RUCKET**, The Walking Armory 弾 | **ORBIT**, The Pull of Stars 重 |
|---|---|---|
| Style | Bouncy long-range gunslinger: triple jump, springs off hard landings, plinks with dual pistols from afar | Gravity-bending staff fighter: pulls, floats and flattens the foe. The staff counts as a weapon, so it can **blade lock** |
| Ability 1 | **Double Tap**: spring up and empty both pistols, hanging in the air on the recoil | **Graviton Orb**: a slow orb that drags the foe toward it, then implodes and throws them upward |
| Ability 2 | **Boomstick**: a point-blank shotgun blast whose recoil throws him across the arena | **Zero-G**: switch gravity off; the foe **floats** helplessly and Orbit drifts up to spike them down |
| Ability 3 | **Rocket Jump**: blast the floor to fly sky-high, then fire a homing rocket down at the foe | **Crush**: a column of heavy gravity slams the foe flat, breaks guards and leaves them **crushed** (heavy) |
| Ability 4 | **Bullet Hell**: spin up a minigun and hose the foe down | **Little Moons**: three moons orbit Orbit, eating projectiles and slamming into the foe |
| Ability 5 | **Lucky Draw**: pull a random gun from the gun box: railgun, grenade launcher, bouncy ball gun or party cannon | **Event Horizon**: a gravity tether reels the foe in, straight into a staff smash (goes through guards) |
| **Ultimate** | **Full Arsenal 弾幕全開**: a crate of guns drops from the sky, every gun opens fire at once, then out comes the big one | **Gravitational Collapse 重力崩壊**: a black hole drags the foe into orbit, collapses to a point, then goes supernova |

| | **DIMMI**, The House 賭 | **JUKO**, The Unbroken Will 魂 |
|---|---|---|
| Style | Red gambler with cards, dice, a roulette wheel and a coin. Every hit wins him a **chip** (they circle his waist, up to 10). Each chip adds 5% to his damage and tilts every gamble his way | Stoic fighter who never throws a punch himself: **SOVEREIGN**, a giant spirit made of light, does all the fighting. It sometimes snaps out to take a blow for him (**Stand guard**), but it is **tethered** (it can't stray more than a few steps from him, and hits weaker the farther it reaches) and **linked** (while it's out front during a special move it can be struck, and the blow lands on Juko). Every big move has a **tell**, and for one second at a time it can **stop time** |
| Ability 1 | **Deal 'Em**: flick three cards with random suits: ♠ pierces, ♥ heals him, ♦ hits hardest, ♣ dazes | **Spirit Rush**: the spirit draws back (its reach lights up on the floor, and it shields him from one blow), then fills the space in front of him with punches. It doesn't turn and only creeps forward at a walk: block it, back off, or stay out of reach. A launching uppercut only if the last blows land; a whiff leaves it overreached and open |
| Ability 2 | **Loaded Dice**: roll two dice at the foe; they burst for the total. Doubles are a JACKPOT (bigger hit, +3 chips); snake eyes bite him instead | **Long Reach**: the spirit takes aim (a sight line flickers out to its range), then its finger shoots out like a spear, weaker the farther it stretches |
| Ability 3 | **Roulette**: a wheel spins under the foe and follows them. Red hurts, black crushes guards, green (rare) is a huge launching JACKPOT | **Catch**: the spirit stands guard, catches projectiles between two fingers and flicks them back harder, and counter-punches any blow from close range |
| Ability 4 | **Double or Nothing**: flip a coin. Heads: 1.5× damage for 5s. Tails: +3 chips | **Iron Grip**: the spirit opens its hand and lunges to the end of its tether (lit on the floor), grabs the foe, swings them overhead and slams them down (goes through guards). A miss leaves it stranded |
| Ability 5 | **All In**: throw every chip at the foe in a hail of poker chips; with 8+, a giant golden chip follows | **Stopped Time**: a clock face winds up behind him while colour drains from the world: hit him before it reaches twelve (it **breaks**) or get far away. Then time stops for about a second; he can only walk, and every blow lands at once when time resumes (a raised guard holds, but gets crushed). It leaves him **winded** |
| **Ultimate** | **Jackpot 大当たり**: a slot machine crashes down and each reel that stops hits the foe. Three sevens (more likely with chips) bury them in gold | **Sovereign Hour 時間停止**: time stops for five long seconds; he walks right up and the spirit lands a hundred blows, all released at once |

| | **MARROW**, The Hollow King 骨 | **SHIN**, The Empty Hand 拳 |
|---|---|---|
| Style | Gray-olive bone manipulator with hollow eyes and his ribs showing. Every bone he throws is torn out of his own body, so his attacks **cost him health** (never enough to kill him), and the hits marked *steal* heal it back | White-clad martial artist with a black belt and no powers. Fast and close: a 5-hit combo, a passive **parry** (sometimes turns a hit aside while he's standing ready), and **FLOW**: every hit fills a bar, and at 100 he enters the **FLOW STATE** (6s, faster and harder-hitting, ink trails off him) |
| Ability 1 | **Bone Spear**: tears a spear out of his arm and throws it straight through the foe (steals the damage back as health) | **Iron Palm**: one stepping palm strike that breaks guards |
| Ability 2 | **Spine Whip**: rips out his spine as a whip, hooks the foe and yanks them into a knee | **Whirlwind Kick**: a spinning flurry of kicks in the air, ending in a heavy one |
| Ability 3 | **Ribcage**: giant ribs burst out of the floor around the foe, hold them, then snap shut | **Flowing Water**: a counter stance. Projectiles get swatted away; a melee attacker gets thrown over his shoulder into the floor |
| Ability 4 | **Calcify**: bone plates grow over him for 5s: he takes much less damage and anyone who hits him gets spiked | **Rising Dragon**: a rising uppercut combo that ends in a launcher |
| Ability 5 | **Grave Hands**: skeletal hands burst out of the floor under the foe and pin them | **Seven Points**: six jabs to pressure points, then a finger strike that **seals** the foe (no abilities for 4s; marked with dots) |
| **Ultimate** | **Bone Burial 白骨葬**: a colossal skeletal hand rises out of the floor, crushes the foe in its fist, and slams them down onto a field of bone spikes | **One Inch 寸勁**: the world goes black-and-white, he's everywhere at once, then stillness, a heartbeat, and one punch from an inch away |

| | **VALKYAN**, The Red Sky 翼 | **KENI**, The Shifting Ground 砂 |
|---|---|---|
| Style | Crimson stickman with black-and-red wings and a crimson-and-black spear. The first **airborne** fighter: she hovers above the floor instead of standing on it, picks whether to fight from high up or swoop in low, and only comes down when a heavy blow knocks her out of the sky (light hits just stagger her). Her powers are crimson light and darkness | Sand bender who fights with his feet. His attacks leave **dunes** on the floor: a foe standing in one is stuck and slowed, Keni runs faster on them, and several of his abilities get stronger when they're used on a dune |
| Ability 1 | **Blood Javelin**: conjures a javelin of crimson light and hurls it down at the foe (bleeds; sticks in the floor if it misses) | **Dune Wave**: a sweeping kick sends a wave of sand along the floor that trips the foe and piles into a dune |
| Ability 2 | **Raptor Dive**: climbs high, then dives on the foe spear-first; the impact sends a ring of black fire across the floor | **Desert Spire**: a spire of packed sand erupts under the foe; it's tall enough to swat fliers, and bigger raised out of a dune |
| Ability 3 | **Feather Storm**: a fan of razor feathers that curve toward the foe and cut | **Quicksand**: a pit opens under the foe and swallows their feet (holds longer on a dune) |
| Ability 4 | **Shadow Pin**: drives her spear into her shadow, which stretches across the floor, pins the foe's shadow, and grows thorns | **Dust Devil**: kicks a whirlwind across the floor that swallows the foe, spins them up and flings them; it grows as it eats his dunes |
| Ability 5 | **Crimson Sigil**: a rune circle opens under the foe, then a pillar of red light erupts out of it | **Sandstorm**: a wall of sand around him for 4s that shreds projectiles and sandblasts a foe caught inside |
| **Ultimate** | **Crimson Moon 紅月**: the sky goes dark, a crimson moon rises, she rains javelins down on the foe and then dives out of the moon like a falling star | **Desert Tomb 砂塵葬**: the floor becomes a sea of sand, the foe sinks to the waist, wave after wave of sand is kicked into them, then a pyramid rises over them and an axe kick cracks it open |

| | **SOLIS**, The High Noon 陽 | **KARI**, The Reaping Chain 鎌 |
|---|---|---|
| Style | Cream-and-gold stickman with a blazing sun hung behind his head like a halo. Every hit, beam and disc piles **GLARE** on the foe (a gold ring round their head). When it fills they're **BLINDED**: they can't guard, react slowly and swing at where he *was* when the light hit them. Glare fades if he stops shining on them, and a foe who just shook off a blinding picks it up more slowly | Field hand in a straw hat, with a **kusarigama**: a sickle on one end of a long chain and an iron weight on the other. When the thrown sickle bites (even into a guard) the foe is **HOOKED**: the chain stays on them for a few seconds, they can't get further away than the chain is long (they're yanked back), and two of her moves change while they're on it |
| Ability 1 | **Sunbeam**: focuses the light in his palm and fires a beam across the stage that burns through the foe several times (lots of glare). In the air, or at a foe in the air, he angles it at them | **Chain Hook**: throws the sickle out on its chain and yanks the foe in close (hooks them). Hooked: **REEL IN**, one hard pull that hauls them through the air into a rising cut |
| Ability 2 | **Sun Disc**: takes the sun off the back of his head and throws it like a discus; it cuts out across the stage and spins back to him, hitting both ways | **Iron Weight**: whirls the weight overhead and brings it crashing down out in front, crushing guards. Hooked: **HARVEST SWING**, she hauls them overhead in a full circle and slams them down behind her (goes through guards) |
| Ability 3 | **Sunrise**: drops low like the sun on the horizon, then a rising palm launches the foe and carries him up after them; a flash at the top keeps them up there | **Reaping Sweep**: drops low and swings the sickle in a wide, flat arc along the floor that cuts the foe off their feet (anyone in the air is safe) |
| Ability 4 | **Eclipse**: a moon slides across his sun and he goes dark. Shots sink into the shadow; a blow struck at him gets the **DIAMOND RING**, a flash that blinds on the spot and throws them back. If nothing comes, the corona flares anyway | **Chain Wheel**: spins the weighted chain in a great wheel in front of her; shots are batted out of the air, and a foe who walks in gets hit again and again, then flung away |
| Ability 5 | **Prominence**: a spot under the foe starts to glow (a tell), then a great loop of plasma arches out of the stage and comes down on it, burning and launching | **Crescent Leap**: hurls the sickle into the floor beyond the foe and the chain whips her through them and out behind. Hooked: she reels herself straight into them knee-first instead |
| **Ultimate** | **Sunfall 落日**: night falls, then the sun comes up behind the foe, much too fast and much too close. Blinded in the glare they eat blow after blow; at high noon he kicks them into the sky and pulls the sun down on top of them | **Last Harvest 収穫**: the chain winds round the foe from ankle to neck, the stage becomes a field of wheat at dusk under a harvest moon, and she swings them round and round overhead, cutting the field flat. Then she lets go, leaps after them and cuts one crescent across the moon |

| | **REVA**, The Redline 鋸 |
|---|---|
| Style | Dull navy, ponytail, and a chainsaw bolted on where her right arm used to be (gray handle, long bar). Very, very hectic: she can't stand still, and the AI throws itself in. Every hit she lands revs the saw; when the rev meter fills she hits **REDLINE**: the bar glows red-hot, she moves and swings faster and harder, and every basic hit **grinds** on for extra chip ticks. Run it too long and the engine **STALLS**: she's weaker, and nothing comes back off cooldown, until it coughs back into life |
| Ability 1 | **Kickback**: revs, plants the saw and lets the kickback throw her across the floor (only a launcher stops her). Whoever's in the way gets ground along in sparks, then shoved off the end of the bar |
| Ability 2 | **Backfire**: turns her back, points the muffler at the foe and yanks the cord: a ball of burning exhaust bowls across the floor and leaves them coughing in black smoke, **dazed** |
| Ability 3 | **Buzzsaw**: spins with the saw held straight out, carving forward hit after hit, then a rising cut that throws them up. In the air she corkscrews down at them instead |
| Ability 4 | **Timber!**: leaps high and comes down saw-first like a falling tree; a crack runs out across the floor both ways and splits open any guard standing in it |
| Ability 5 | **Grinder**: grabs the foe by the collar with her good hand and runs the saw across them in a fountain of sparks, then kicks them off the bar. Goes straight through a guard |
| **Ultimate** | **Full Throttle 全開**: three pulls on the cord and the saw roars red-hot. She drives the foe the length of the stage grinding all the way, cuts them up into the air, buzzsaws through them four times, chops them back down to the floor... and stalls |

| | **ROBYN**, The Trick Shot 弓 | **RINGO**, The Juggler 輪 |
|---|---|---|
| Style | Wine-red fairground archer with a quiver on her back, a feather in her bun and a recurve bow. Built like Rucket: bouncy (triple jump, springs off hard landings), likes to stand off and shoot, and takes a bow after every trick. Her arrows fly in an arc, and the ones that miss stay stuck in the floor | Olive street juggler in a mustard beanie with two bronze **chakram**. Built like Rucket too: bouncy, triple jump, works from mid-range. Every ring he throws is a boomerang: it cuts on the way out, cuts again on the way back, and he catches it (it bounces off the floor and the walls on the way) |
| Ability 1 | **Triple Nock**: springs into the air and looses three fans of three arrows at the foe, hanging on every shot | **Ricochet**: springs up and skips both rings off the floor, four times, so they bounce up into the foe and come back for more |
| Ability 2 | **Point Blank**: a full-strength shot from arm's length, three arrows at once, and the string snap backflips her clear across the arena | **Spin Cycle**: both rings out at arm's length and he spins like a top: three cuts, the last one launching, and the spin flings him clear |
| Ability 3 | **Skyhook**: fires a grappling arrow into the sky and gets yanked up after it, then sends a homing firework arrow down at the foe | **Ring Rider**: slams a ring into the floor and rides it sky-high, then hurls a giant homing ring down at the foe |
| Ability 4 | **Arrow Storm**: looses a handful of arrows high into the sky, then rapid-fires straight at the foe while they rain down on top of them | **Cascade**: he always has more rings. A juggler's cascade of them, thrown as fast as his hands can go, slowly pushing him back |
| Ability 5 | **Trick Shot**: a random trick arrow from the quiver, called out as she nocks it: a **plunger** that reels the foe in, a **firecracker** that pops six times, a **net** that leaves them **NETTED**, or an arrow that **splits into five** | **Ring Toss**: a random ring out of the prop bag, called out as he throws it: a **hula hoop** that drops over them (**HOOPED**), a **saw blade** that runs along the floor, a **frisbee** that hangs over them and drops, or a bouncing **life ring** |
| **Ultimate** | **Bullseye 百発百中**: a giant target drops behind the foe and her whole quiver hangs in the air, firing on its own and driving them back onto the board, then out comes THE BIG ONE: a giant arrow that pins them to it. BULLSEYE! | **Full Circle 輪舞**: he juggles, and the sky pours rings into the juggle until they spin round the foe like a gyroscope of blades, ROUND AND ROUND. Then they all merge into THE BIG ONE, and it goes out and comes back |

| | **GIZ**, The Last Laugh 笑 |
|---|---|
| Style | The first fighter in more than one colour: a red arm and a blue one, a yellow leg and a green one, a purple body, a white face and a red clown nose (the only thing he wears). Nobody saw him sign up. Every special is an **act**, and he strings them into a **ROUTINE** however he likes: once an act lands he can go straight into any act he hasn't done yet in that routine, and each one hits 15% harder than the last (ACT II, ACT III...). Land all five in one routine and it's a **STANDING OVATION**: every act is ready again. Up close: a slap, two squirts of seltzer and a big-shoe kick that launches |
| Ability 1 | **Pie in the Face**: a cream pie lobbed right at their face. A face full of pie leaves them **blinded** for a moment: no guard, swinging at the wrong spot. Works in the air |
| Ability 2 | **Juggling Pins**: juggles three pins, then lets them go at the foe one after another. Works in the air |
| Ability 3 | **Balloon Animal**: twists up a balloon dog that bounces after the foe and pops when it reaches them (or when it runs out of air beside them) |
| Ability 4 | **Honk Honk**: squeezes his nose. Hit him while it's honking and a boxing glove on a spring comes out of his chest at you, straight through a guard. Shots that hit it are honked away. If nobody bites, the glove comes out anyway |
| Ability 5 | **Human Cannonball**: a cannon rolls up behind him, he climbs in, and BOOM: he's the cannonball. A hit and he bounces off; a miss and he lands in a heap |
| **Ultimate** | **Send in the Clowns 道化総出**: a tiny clown car pulls up. Far too many clowns climb out of it, bury the foe in a brawl and stuff them into the car. The car drives off. It does not get far |

| | **CHROMA**, Every Colour at Once 虹 |
|---|---|
| Style | White all over, with two big dark eyes and an outline that slowly runs through every colour. A kid from a grey little town who wished to be the brightest thing anyone had ever seen, and woke up with every colour in town inside him. White is every colour at once: whenever he moves fast they spill out behind him as **rainbow afterimages**, red to violet. The fastest fighter in the game. **SPECTRUM**: a ring of seven beads circles over his head, and every blow he lands lights the next colour (getting hit knocks two loose). Light all seven and he goes **FULL SPECTRUM** for six seconds: faster, harder, a rainbow behind everything he does. Up close: a jab, a spinning backfist and a flip kick that launches; in the air, a snap kick |
| Ability 1 | **Prism Edge**: pulls a blade of white light out of thin air, dashes straight through the foe with it, and cuts back up to launch them, leaving a rainbow the length of the dash |
| Ability 2 | **Starfall**: throws both hands up and it rains stars round the foe, one of every colour, then one big white one right on top of them. He can move again before the last one lands |
| Ability 3 | **Colour Bolt**: snaps his fingers, and three bolts of coloured lightning come down where the foe is standing (red, then green, then blue), each following them a little; the blue one launches |
| Ability 4 | **Seven Steps**: blinks round the foe seven times in a quarter of a second, a hit from every side, leaving a copy of himself in a different colour at every step; the seventh comes from straight above and launches |
| Ability 5 | **Spectrum Wheel**: seven blades of light spin round him, clipping the foe on the way past, then he throws them one after another and they chase the foe down |
| **Ultimate** | **All My Colours 七色**: he splits into seven of himself, one of every colour, and each goes through the foe in turn. They all come back together into white, and he brings down a blade of white light the height of the sky |

| | **SPINDLE**, The Cut String 糸 *(unlockable)* |
|---|---|
| Unlock | Watch a whole tournament, from the first match to the last, without skipping a single one |
| Style | A wooden marionette with ball joints, a hinged jaw and his old control bar in his back hand. The only fighter who **controls the foe's body**: his hits sew golden **STRINGS** onto the foe's hands and feet (up to 4, shown running from his bar to their limbs; they come loose after a while). Each string on the foe adds 6% to all his damage, and the more strings, the more his bar can make them do |
| Ability 1 | **Needlework**: flicks two threaded needles; each one that hits sews on a string |
| Ability 2 | **Fly System**: a rope drops out of the rafters and he swings across the stage like a pendulum, kicking through the foe at the bottom of the swing (+1 string) |
| Ability 3 | **Dance For Me**: pulls every string at once. The foe jigs, punches themselves in the face, is hoisted up and dropped; more strings, longer dance. Does nothing if no strings are on them |
| Ability 4 | **Understudy**: goes limp on his hook. A blow or shot in that moment breaks a wooden dummy instead, and he heel-drops from the rafters behind the foe (+2 strings) |
| Ability 5 | **Cat's Cradle**: casts a web of string that swallows shots; a foe it catches is wrapped up and held (+2 strings) |
| **Ultimate** | **Final Act 終幕**: the house lights go down, velvet curtains sweep in and strings drop from the dark onto the foe. They dance, hit themselves and are slammed into the stage again and again, then the strings are cut and the curtain falls |

| | **MAREN**, The Turning Tide 潮 *(unlockable)* | **NULL**, The Ninth Seed 欠 *(unlockable)* |
|---|---|---|
| Unlock | Flaris has to win a tournament (one you watch all the way through) | Watch a match won by a hair: the winner left on 3% health or less |
| Style | Lighthouse keeper from the Salt Coast who moves the sea like breathing. Her power rises and falls with the **TIDE**, a slow 14-second swell shown as water round her shins. At **HIGH TIDE** she hits harder and her water moves get bigger; at **LOW TIDE** she's quicker and the undertow pulls harder. Landing hits hurries the tide along | A fighter the tournament started writing and never finished, drawn with the red-and-cyan fringes of a bad signal. **DESYNC**: he's never quite where he's drawn, so now and then a blow passes straight through him (**MISS**) and he blinks aside. He keeps a **buffer** of the last few seconds of himself |
| Ability 1 | **Riptide**: lashes a whip of seawater and drags the foe back to her; at low tide the undertow pulls them off their feet into a rising palm | **Frame Skip**: stutters, then the frames in between just aren't there. He's on the far side of the foe, and they took every hit along the way |
| Ability 2 | **Geyser**: the floor under the foe darkens, then a geyser launches them; at high tide three erupt, one after another | **Lag Spike**: a packet of broken data. Hit, the foe **lags**: stuck in place, stuttering, ping climbing, until the connection catches up all at once (**RESYNC**) |
| Ability 3 | **Breaker**: rides the crest of a rising wave across the stage, through the foe, swallowing shots on the way | **Copy/Paste**: a dashed selection box goes round the foe, then copies of them are pasted down on top of them from a great height |
| Ability 4 | **Bubble Trap**: a big bubble drifts after the foe; caught inside, they float up helplessly until it pops | **Rollback**: plays his buffer backwards to where he stood a moment ago, shaking off burns, chills and cuts and getting back part of the health he lost |
| Ability 5 | **Seawall**: a standing wall of seawater swallows shots and shoves back anyone who walks into it, then falls forward as a wave | **Stack Overflow**: error windows pop open all over the foe, one after another, until the stack overflows and they all slam into them at once |
| **Ultimate** | **Tsunami 津波**: the sea draws back, she rides a towering wave in and it crashes over the stage. Underwater, the foe tumbles while she strikes again and again, then the water drains and a geyser throws them out | **FATAL ERROR 致命**: the picture tears and a box asks DELETE (foe)? The NO button won't hold still. A progress bar fills while the foe comes apart block by block, then they're restored, badly |

| | **ZEPHRA**, The Open Sky 風 *(unlockable)* | **SUMI**, The Last Stroke 墨 *(unlockable)* | **SOMNI**, The Sleepwalker 夢 *(unlockable)* |
|---|---|---|---|
| Unlock | Watch a match where somebody lands a combo of 25 hits or more | Watch three tournaments all the way through | Pause a match you're watching and leave it paused for 10 seconds |
| Style | Kite-maker from the windy cliffs above Highreach who fights with two paper war fans and very rarely touches the floor. **TAILWIND**: in the air she's quicker and hits harder, she can jump three times and air-dash twice, and every hit she lands up there gives her a jump back. Launch the foe, follow them up, keep them up | A painter who sat in the cheap seats for years painting every tournament, now fighting with a calligraphy brush as long as a spear. His big strokes **hang in the air** as wet ink and cut again when they dry, so he fills the stage with them, then stamps his **Seal** to make every one of them cut at once | Fast asleep in a nightcap, sleepwalking through the bracket with a pillow. His eyes never open, and his fighting is all flops, lolls and sleepy elbows. **BAD DREAM**: below 40% health the dream turns. He goes dark, his eyes open red, and he hits harder and moves faster |
| Ability 1 | **Fan Cutter**: throws two crescents of wind, the second a little higher for anyone who jumped the first; in the air she hangs for a moment and throws them down at the foe instead | **Brushstroke**: one huge sweep of the brush that cuts as it passes and leaves the stroke hanging in the air, to dry and cut again a few seconds later | **Counting Sheep**: one, two, three: sheep come bounding out of his dream and charge across the floor at the foe (black, and faster, in a BAD DREAM) |
| Ability 2 | **Updraft**: she skips in and a column of wind throws the foe high into the air, and she rides it up after them to keep the combo going | **Splatter**: four blots of ink that leave puddles where they land; a foe standing in one is stuck and slowed | **Pillow Fight**: a huge swing of the pillow, a faceful of feathers that smothers any guard and leaves the foe seeing stars, then a backhand on the way back |
| Ability 3 | **Gale Step**: turns into a gust and blows straight through the foe, cutting them on the way, then flicks them away. Works in the air too | **Ink Shade**: paints a quick copy of himself in one stroke; it runs at the foe and does a three-hit string of its own, the last blow soaking through a guard, then splashes apart | **Falling Dream**: topples over backwards and falls straight through the floor, then lands out of the sky flat on top of the foe |
| Ability 4 | **Downburst**: springs into the sky (or starts from it) and dives on the foe inside a column of falling wind; the landing blasts out along the floor | **Seal**: stamps his red seal into the foe and dazes them. Every stroke he has left hanging cuts at that moment, all at once and harder | **Yawn**: an enormous yawn, and yawns are catching: a foe in front of him nods off on their feet for a moment, wide open. Can't be blocked |
| Ability 5 | **Crosswind**: a wall of wind blows shots straight back at whoever threw them and shoves the foe across the stage | **Enso**: paints one circle round himself. Shots soak into it, a blow struck while he paints is answered with the brush, and the finished circle pushes everyone out | **Pipe Dream**: a thought bubble swells over the foe's head and something drops out of it: an anvil, a giant teddy bear or a ringing alarm clock |
| **Ultimate** | **Typhoon 台風**: the wind gathers into a typhoon that tears the foe up into the sky; she cuts them from every side inside it, then dives out of the calm eye and drives them back into the stage | **Masterpiece 傑作**: unrolls the world into a blank scroll and paints the foe into it (bamboo, mountains, birds, every stroke a blow), then closes it with one circle and stamps his seal on them | **Nightmare 悪夢**: for once his eyes open. The lights go out and the thing from under the bed rises behind the foe, a huge dark copy of him that shakes them, drops them down an endless fall, and wakes them up under his pillow |

| | **HUSH**, The Silent Act 黙 *(unlockable)* |
|---|---|
| Unlock | Watch a Grand Final the way someone in the stands who never makes a sound would: with the sound off |
| Style | A street mime: white face, striped shirt, black beret and a painted tear. He never says a word (every line he has is an *action*), and everything he mimes is really there, you just can't see it. His walls, boxes, bats and ladders show up as faint dashed outlines when they're used. A foe in his box is **BOXED**: stuck patting the walls, wide open, and the first blow breaks them out of it for half as much again |
| Ability 1 | **Invisible Wall**: presses both palms flat on the air and there's a wall there for a few seconds. Shots stop dead on it and the foe can't walk through (the first time they try, BONK); they have to jump it. He walks through it, of course |
| Ability 2 | **Invisible Box**: traces a box in the air and drops it over the foe in front of him. A guard doesn't help |
| Ability 3 | **The Heavy Thing**: heaves something enormous over his head, knees wobbling, and lobs it. All anyone sees is its shadow on the floor, growing; it lands with a CLANG, crushes guards and leaves the foe heavy-footed |
| Ability 4 | **Invisible Bat**: a batter's stance, a waggle of a bat that isn't there, and a swing for the stands. A huge launcher |
| Ability 5 | **Invisible Ladder**: climbs a ladder that isn't there (nothing can touch him on the way up), then jumps off it and comes down elbow-first on top of the foe |
| **Ultimate** | **Silent Film 無声**: the picture goes black-and-white and starts to flicker. MEANWHILE... he boxes the foe in, hauls an invisible grand piano up over their head on an invisible rope, and snips it. FIN |

| | **DUKO**, The Other Half 双 *(unlockable)* |
|---|---|
| Unlock | **Pledge** to a fighter before the bracket and see them all the way to the Grand Final (win or lose the final, both halves count) |
| Style | Green on one side, purple on the other, split right down the middle. Born as two and woke up as one, and the other half never left: **THE OTHER**, a purple mirror image, always stands on the far side of the foe, the same distance away, doing everything Duko does the other way round. Almost every move is a projectile, and every shot Duko throws, the Other throws back from behind, so a guard can only ever face one of them. A green half and a purple half landing close together make the foe **WHOLE** (a yin-yang bursts on them that no guard covers). The catch: a blow or a shot that lands on the Other **SHATTERS** it, and for a few seconds Duko fights alone, at half strength |
| Ability 1 | **Twin Comets**: Duko flicks a green half at the foe and the Other flicks a purple one from behind them at the same moment. Guard one, eat the other (works in the air) |
| Ability 2 | **Pendulum**: a heavy orb thrown through the foe to the Other, who throws it back through them to Duko, who throws it through once more: three hits from alternating sides, the last one launching |
| Ability 3 | **Crossing**: Duko and the Other run straight through the foe at each other and swap places, each cutting as they pass |
| Ability 4 | **Clap**: their one real hands-on move. Duko lunges in with a palm while the Other lunges in from behind, and they clap the foe between them. Nothing guards both sides at once, and it launches |
| Ability 5 | **Eclipse**: Duko holds up a green sun and the Other a purple moon, and they drift in at the foe from both sides. Where they meet they make a yin-yang that pulls everything in, then goes off |
| **Ultimate** | **Yin and Yang 陰陽**: the world splits down the middle. Duko and the Other bat the foe back and forth between them, faster and faster, toss them up into a giant yin-yang, and strike from both sides at once |

| | **BRAGG**, The Tall Tale 誇 *(secret unlockable)* |
|---|---|
| Unlock | **Pledge** to a fighter (not Dimmi) and watch them win the whole tournament |
| Style | Cyan, with a golden pompadour and three medals he says he won. Says he has won this tournament four times; he has never entered it. **His size is his ego**: every blow he lands puffs him up, every blow he takes lets the air out, and in a quiet moment he drifts back to his usual size. Big Bragg reaches further and hits harder but moves slower, and past a certain size he's **LEGENDARY** (a gold rim, and only a launcher makes him flinch); small Bragg is quick and weak. Everything he swings, throws or stomps grows with him |
| Ability 1 | **The One That Got Away**: "It was THIS big." He measures out a fish between his hands, grabs it by the tail and clubs the foe with it. The bigger he is, the bigger the fish, and a big one launches |
| Ability 2 | **Wrestled a Bear**: throws his arms wide and charges. If he catches the foe, a guard doesn't matter: a bear hug, a squeeze, and a suplex over the back of his head |
| Ability 3 | **Caught a Cannonball**: pulls a cannonball from behind his back and lobs it; it bounces once and rolls on. Big Bragg throws bigger cannonballs, and they crush guards |
| Ability 4 | **Did I Ever Tell You...**: stops to tell everyone how great he is, growing with every word. Light blows won't stop him mid-sentence, but a blow that lands while he's showing off shrinks him twice as far |
| Ability 5 | **Made a Crater**: leaps at the foe and lands feet first; the shockwave runs along the floor both ways, wider the bigger he is |
| **Ultimate** | **The Tallest Tale 大法螺**: "...and then I grew taller than a mountain." He tells it, and it happens: he grows until the foe fits in his hand, holds them up to show everyone how small they are, drops them and puts his foot down. Then he shrinks back to his usual size. Mostly |

| | **TEMPO**, The Grandmaster 棋 *(secret unlockable)* |
|---|---|
| Unlock | Keep a **second** pledge like BRAGG's (not on Dimmi), once BRAGG is already unlocked |
| Style | Walnut and ivory, with a neat dark bob. Plays chess the way other people breathe. She fights on **a board only she can see**: squares stood up on edge behind the fight, and ivory pieces she sets down on them. Her pieces don't move when she does: they move on **her clock**, one move a tick, and the square a piece is about to take lights up a moment before it goes. A piece that attacks the foe's square takes it; two at once is **CHECK!** (harder, and no guard stops it). The foe can knock pieces off the board, but most of them can take a knock first |
| Ability 1 | **Pawns**: two pawns on the floor in front of her. They step toward the foe and strike up and ahead; a pawn that walks five squares is **promoted** to a queen |
| Ability 2 | **Rook**: slides straight along its rank (or up its file) and takes whatever is in the way. It crushes guards |
| Ability 3 | **Bishop**: set up in the air; it only moves on the diagonals and comes down on the foe from above |
| Ability 4 | **Knight**: jumps in an L over anything in the way, and launches what it lands on |
| Ability 5 | **Castle**: she swaps places with one of her pieces in a blink (a rook appears for her if the board is empty), and whatever was swinging at her hits the piece instead |
| **Ultimate** | **Checkmate 詰み**: the whole stage becomes her board. A full set is set down round the foe, every piece attacking the same square: CHECK. They all take it, one after another, and she walks up and tips the foe over with one finger, like a king that's lost |

| | **SUPERIOR**, The Last Hero 超 *(unlockable)* |
|---|---|
| Unlock | Watch the champion of your last tournament get knocked out of the next one |
| Style | Black, with a red cape, a red crown on her chest and eyes that glow red. Came down out of the sky one day to save everybody, and has been saving them ever since, whether they like it or not. She shouts like a hero off a cereal box (*"FEAR NOT, CITIZEN!"*, *"TOUCHDOWN!"*) and fights with no mercy at all: grabs, slams, and dragging people through the floor. Fast, strong and hard to put down: a jab, a hook and a hero punch on the ground, a hammer spike in the air, and a double jump |
| Ability 1 | **Heat Vision**: her eyes go white-hot and she burns a beam across the stage at the foe. The beam is a stream of laser bolts: a guard stops it, and other shots can cut through it. Works in the air |
| Ability 2 | **Street Sweeper**: a lunging grab that beats a guard. She plants their face in the floor and runs, dragging them through it, then flings them away |
| Ability 3 | **Sonic Tackle**: breaks the sound barrier and goes straight through the foe and out the other side. Works in the air |
| Ability 4 | **Re-entry**: a grab that beats a guard and catches foes in the air. She takes them straight up into the sky, turns over, and comes back down head-first. The floor does not survive it |
| Ability 5 | **Thunder Clap**: one clap of her hands, a thunderclap that knocks close foes flat and sends any shot in reach straight back where it came from |
| **Ultimate** | **Justice, Served 正義執行**: she takes the foe by the throat and burns them point-blank, throws them into the sky and goes up after them. They come back down a lot faster than they went up, into a crater, and she floats down and lands on them. JUSTICE... IS SERVED! |

| | **NYX**, The Black Ice 影 *(unlockable)* |
|---|---|
| Unlock | Pledge to Cryonyx before the bracket and watch him win the whole tournament |
| Style | Cryonyx's shadow, black all over with one pale line round the edge. It got up off the floor one night and walked out of the Frozen North on its own, and it took everything he never says with it: same face, same blade, same footwork, but it talks, and it's snide about everything. Only a katana. **Cuts**: every blow he lands leaves a pale cut hanging in the foe for a few seconds, up to nine. **Shadows**: two pips over his head. Once any move of his lands, he can drop into the floor out of it, come up behind the foe and go straight into another move, so he strings his own specials into combos (a pip comes back every few seconds). On the ground he cuts twice and lunges with a thrust; in the air, a spinning cut |
| Ability 1 | **Black Shards**: a flick of the blade throws three shards of black ice. Every one that sticks is a cut. Works in the air |
| Ability 2 | **Shadow Sink**: melts into his own shadow and slides along the floor where nothing can touch him, under the foe, and comes up behind them with a rising cut (or, when he sinks out of a move, with the next move) |
| Ability 3 | **Black Ice**: drives the blade into the floor and black ice runs out across it. Anyone standing on it slips and goes down (a guard doesn't help on ice); he skates on it |
| Ability 4 | **Nobody Home**: stands perfectly still, hand on the hilt. Hit him and all you hit is his shadow: he's already behind you, cutting four times. Shots sink into the shadow and are gone |
| Ability 5 | **Sheathe**: one more draw-cut straight through the foe, and he puts the blade away behind them. *Click.* Every cut he left in them opens at once: three or more throw them, six or more leave them frozen in black ice |
| **Ultimate** | **Lights Out 暗転**: *click*, and the lights go out. In the dark you can only see the pale line round him, everywhere at once, and every time it shows up there's another cut. The lights come back on. He's behind them, putting the blade away. *Click.* Twelve cuts open at once |

| | **RUMBLE**, The Late Thunder 轟 *(unlockable)* |
|---|---|
| Unlock | Pledge to Volt before the bracket and watch him win the whole tournament |
| Style | Storm grey, big and loud, with two drumsticks and nothing else. Volt outran a lightning strike once, and caught it; RUMBLE is the thunder that was supposed to come after it, and he has been chasing his lightning around the world ever since, one beat behind. **Late**: every blow he lands **BOOMs** again a moment later, on its own (it stuns, and pops a foe in the air back up). **The floor is his drum**: after his floor moves it **rings** for a moment, and anyone thrown down onto it bounces back up into his reach, so he can keep a foe in the air for a long time. A special started while it rings is **ON THE BEAT**: harder, and back sooner. On the ground he drums two strikes and brings both sticks down overhead; in the air he spikes |
| Ability 1 | **Floor Tom**: both sticks on the floor. A ripple runs out across it both ways and pops up anyone standing on it, and the floor rings |
| Ability 2 | **Rimshot**: CRACK, one stick off the other, and a sharp ring of sound flies at the foe. Works in the air |
| Ability 3 | **Drumroll**: charges in and drums on the foe with both sticks, faster and faster, eight beats, then brings both down at once and throws them. Works on a foe in the air |
| Ability 4 | **One Mississippi**: points at the foe and counts it out on his fingers, the way you count from the flash to the thunder. A mark on the floor follows them, and on THREE the thunder comes down right on it, through any guard |
| Ability 5 | **Rolling Thunder**: curls up into a ball of storm cloud and rolls straight through the foe, bounces up high and comes down sticks-first. The floor rings |
| **Ultimate** | **Thunder Roll 雷鳴**: the sky goes black and a ring of great drums comes down out of the clouds. He beats them one by one; every beat is a flash, and the floor throws the foe higher. Then he comes down out of the sky onto them. A white flash. Silence. One... two... three... BOOM |

| | **FERN**, The First Bloom 芽 *(unlockable)* |
|---|---|
| Unlock | Pledge to Grudu before the bracket and watch him win the whole tournament |
| Style | Leaf green, small, with a sprout on her head and a tin watering can. For a hundred years nothing grew in the valley below Mount Kog; then Grudu brought the river home, and the first thing to come up out of the mud was her. She is three weeks old and thinks everything is wonderful. **The floor is her garden**: seeds she throws plant themselves (up to five) and grow a stage every couple of seconds, from seed to sprout to bud to flower. A foe who walks over a **sprout** trips on it, a **bud** snaps at them, and a **flower** bursts and throws them into the air. Her moves all feed the garden or drag the foe onto it, so how she strings things together is up to what's growing. On the ground she pokes twice and bonks them with the can; in the air, a spinning kick |
| Ability 1 | **Scatter Seed**: a handful of seeds round the foe. They plant themselves where they land and start growing. Works in the air |
| Ability 2 | **Watering Can**: a splash that pushes the foe back, a fresh sprout where it lands, and everything growing near her comes up a whole stage at once |
| Ability 3 | **Vine Lash**: a vine comes up under the foe, wraps them and drags them along the floor (through any guard) onto whatever of hers is in flower; if nothing is, it drags them to her |
| Ability 4 | **Thornwall**: a thorn hedge out of the floor in front of her. Shots stick in it, and nobody walks through it without getting scratched and shoved back |
| Ability 5 | **Deep Roots**: she puts her roots down (only a launch moves her), everything she has growing comes into full flower at once, and roots burst up under the foe |
| **Ultimate** | **Full Bloom 満開**: she plants one seed at the foe's feet and tips the whole can over it. A tree comes up out of the floor and carries them up into its branches. It flowers all over. She taps the trunk, and every flower goes off at once |

| | **VESPER**, The Reply 蝠 *(unlockable)* |
|---|---|
| Unlock | Pledge to Echo before the bracket and watch her win the whole tournament |
| Style | Dusk purple, with big pink-lined ears and leather wings, and nothing else: no weapon, he bites. When Echo took her headphones off in the park and sang, the whole world sang back; one voice came from a lot further away than the rest, a cave in the hills where somebody else had been hearing everything his whole life and thought he was the only one. Three jumps and two air dashes. **PINGED**: his sonar marks a foe for a few seconds. While they're pinged his dives home in on them and his specials go **straight through their guard**, and every blow he lands keeps the mark fresh. His **bites heal him**. On the ground he claws twice and buffets them with both wings; in the air, a raking claw |
| Ability 1 | **Sonar**: a click too high to hear runs out across the whole stage in a ring and PINGS whatever it finds. Works in the air |
| Ability 2 | **Roost**: flies straight up and hangs upside down from the top of the stage, out of reach, getting his breath back and creeping along until the foe is under him; then he drops on them |
| Ability 3 | **Dive Bite**: folds his wings and drops on the foe like a stone: a big bite and two little ones, all of them healing him. Homes in on (and can't be guarded by) a PINGED foe. Works in the air |
| Ability 4 | **Colony**: a cloud of little bats pours out of his wings, swirls round and goes for the foe, nipping and PINGING them. Against a PINGED foe they come through any guard |
| Ability 5 | **Reply**: cups his ears and listens. Hit him, or throw something at him, and he answers with a scream in their face that goes through any guard, sends every shot near him back where it came from, and PINGS them |
| **Ultimate** | **Dusk Flight 夕闇**: the lights go down, and the whole colony wakes up. Bats pour in from both sides and carry the foe up into the dark; one sonar sweep finds them in it. He drops through the swarm and bites, and then he screams, and every bat goes a different way at once |

| | **TECHMASTER**, The Signal Thief 奪 *(unlockable)* |
|---|---|
| Unlock | Pledge to Rucket before the bracket and watch him win the whole tournament |
| Style | Purple, with a **hollow head** (just a ring where his head should be) and a purple visor across it, scanlines and all, and an old TV remote in his hand. For years he has been hijacking the tournament broadcast for eleven seconds at a time, to show everyone a sunset and play some slow music and sell them nothing. **ACCESS**: his signal moves get him into the foe, a bar at a time (up to three, shown over their head; they fade if he leaves them alone). Every bar makes his PAUSE longer and his HIJACK download faster, and with any ACCESS at all PAUSE goes straight through a guard. On the ground he jabs, backhands and kicks (the kick gets him a bar); in the air, a flying kick |
| Ability 1 | **Ping**: three rings of signal across the stage that knock the foe back and get him a bar of ACCESS. Works in the air |
| Ability 2 | **Pause**: points the remote and presses PAUSE. The foe freezes like a paused tape (lines across them and a ❚❚ over their head), longer for every bar of ACCESS, which it uses up. The next blow un-pauses them and hits harder for it |
| Ability 3 | **Channel Surf**: throws an old TV set at the foe's feet. It swallows them, through any guard, and a second set in front of him spits them out on the next channel, straight into a kick |
| Ability 4 | **Firewall**: a pane of neon grid in front of him for a few seconds. Any shot that crosses it is **HIJACKED**: it changes sides and goes back after whoever threw it. A foe who walks through it gets scanned (a shock and a bar of ACCESS) |
| Ability 5 | **Hijack**: plugs a cable into the foe and downloads the last special they used (the more ACCESS, the faster; with none, a guard keeps the plug out). Their move gets a padlock on it and they can't use it for a good while, and he plays it straight back at them, in purple |
| **Ultimate** | **Broadcast Takeover 電波ジャック**: WE INTERRUPT THIS BROADCAST. The stage turns into his channel (a pink sunset, a grid floor, palm trees) and his remote has the foe: PAUSE and a beating, REWIND and every blow again backwards, FAST FORWARD ×16 and a flurry, then EJECT. THANK YOU FOR WATCHING |

| | **SHUTTER**, The Clear Shot 写 *(unlockable)* |
|---|---|
| Unlock | Pledge to Sikle before the bracket and watch him win the whole tournament |
| Style | Coral, in a cream fedora with a PRESS card in the band, with an old camera on a strap. For eleven years she has worked the press pit at the edge of the arena, trying to get one clear photo of Sikle; she has four thousand of them, and every one is a red blur. **The flash**: she can **BLIND** a foe (they can't guard and lose track of her), and a blinded foe in her viewfinder makes the **front page**. Her pictures can't be blocked: the only way out of a photo is to get out of the frame before it clicks. On the ground she jabs twice and swings the camera round on its strap; in the air, a kick |
| Ability 1 | **Flash**: holds the camera up and lets the flash off in their face. Anyone in front of her is BLINDED for a while. A guard doesn't help against a flash |
| Ability 2 | **Snapshot**: frames the foe in her viewfinder and takes the picture. Get out of the frame before it clicks and it comes out BLURRY; a BLINDED foe makes the FRONT PAGE, and that hurts a lot more |
| Ability 3 | **Zoom Lens**: racks the zoom all the way out, and the lens shoots across half the stage and cracks the foe on the nose. Works in the air |
| Ability 4 | **Tripod Vault**: jams the tripod into the floor, pole-vaults clean over the foe and drops on them from the other side, behind their guard |
| Ability 5 | **Long Exposure**: sets a second camera on a tripod and holds the shutter open for two seconds. Everywhere the foe goes in that time is drawn in light, and when it closes they get hit once for every stretch of it. Standing still is safe. Standing still is also very easy to photograph |
| **Ultimate** | **Front Page 一面**: the lights go out and the flash starts going off, and in every flash she's somewhere else, already hitting them. Then one last picture, and the foe ends up on the front page of THE DAILY STICK: CAUGHT! |

| | **ASTER**, The Shape in the Stars 星 *(unlockable)* |
|---|---|
| Unlock | Pledge to Orbit before the bracket and watch them win the whole tournament |
| Style | Deep navy, with a star on every joint, faint star-chart lines down her limbs, a bright star for a face, and an empty ring in the middle of her chest. She is the constellation Orbit fell out of: for years she hung over the city with a hole where that star used to be, and the night Orbit switched the lights off and everybody looked up, she finally saw where it went. **Stars**: she leaves stars hanging in the air (up to five; the sixth puts the oldest out, and each lasts nine seconds), and **Connect the Dots** runs a line of light through all of them. On the ground she palms, backhands and kicks high (the kick leaves a star where it lands); in the air, a crescent kick |
| Ability 1 | **Star Seed**: flicks a star off her fingertip. It stings anyone it flies through, then stops and hangs there, twinkling |
| Ability 2 | **Shooting Star**: becomes a shooting star for a moment and streaks straight through the foe, leaving a star where she set off and another where she stops |
| Ability 3 | **Connect the Dots**: draws a line of light from her hand through every star she has up, in the order she put them there. Every line the foe is standing in hits them, and the third one launches. It uses the stars up |
| Ability 4 | **Twinkle**: goes out like a star and comes back on inside whichever of her stars is nearest the foe, already kicking (with no stars up, she drops out of the sky right over them) |
| Ability 5 | **The Ladle**: picks out seven stars on the floor in the shape of a ladle with the bowl under the foe. A moment later it scoops, and anyone still in the bowl goes straight up, guard or no guard. It spills two stars on the way |
| **Ultimate** | **Draw Your Constellation 星座**: night falls. A star lands on every joint of the foe, one at a time, then every line between them; she hangs the whole picture up in the sky, and pulls it back down |

| | **QUEENIE**, Find the Lady 札 *(unlockable)* |
|---|---|
| Unlock | Pledge to Dimmi before the bracket and watch him win the whole tournament |
| Style | Card red and cream, with long straight black hair and a blunt fringe, a ruff, a heart pin, and a fan of cards in her back hand. She is the Queen of Hearts from the Find the Lady table in the back room where Dimmi grew up: for thirty years nobody found her, because she was never on the table; she was up the dealer's sleeve. When Dimmi bought the room and changed the rules, she walked out. **Paper-thin**: turned side-on, nothing can touch her. On the ground she palms, does a spinning paper cut and kicks; in the air, a kick |
| Ability 1 | **Deal**: three cards off the top of the deck, flat and fast: low along the floor, at the chest, and high. Each one stings and leaves a paper cut |
| Ability 2 | **Edge On**: turns side-on, as thin as a card, and everything goes straight past her. She slides through the foe and opens them up with a paper cut on the way out |
| Ability 3 | **Find the Lady**: turns into one of three face-down cards on the floor and shuffles them. Hit the card she's in and you've **found her**; hit the **wrong card** and it goes off in your face and she comes out of the right one, cutting; do nothing and she comes out anyway |
| Ability 4 | **House of Cards**: builds a house of cards round the foe in a blink and flicks out the bottom card. It comes down on them and crushes a guard |
| Ability 5 | **Cut the Deck**: she and the foe swap places, just like that; they arrive facing the wrong way and she's already swinging |
| **Ultimate** | **Fifty-Two Pickup 五十二**: the whole deck goes up in the air and comes down on the foe, and when the last card lands there's only a card with their face on it. She picks it up, slips it up her sleeve... and flicks it out again, hard |

| | **BIRERT**, Default Material 型 *(unlockable)* |
|---|---|
| Unlock | Pledge to NULL before the bracket and watch him win the whole tournament (or win it as NULL in Play mode) |
| Style | The only fighter drawn in **3D**: a grey art-shop mannequin with shaded limbs, ball joints at the shoulders, elbows, waist, knees and hands, an egg of a head with a highlight on it, all lit from the top left. Once NULL was saved for good, the ninth slot had room for one more; NULL didn't know how to draw a stickman, so he followed a tutorial and modelled one, and named him after the first thing he typed. Heavy and solid, and he **uses the third dimension**: he can step INTO the screen where nobody can touch him, drop a cube that stays on the floor, turn a foe side-on, and set keyframes to tween back to. Up close: a jab, a hook and a **Y-axis spin kick** (a full turn round his own vertical axis, the leg out the whole way) that launches; in the air, a dive kick |
| Ability 1 | **Z-Step**: steps into the screen, out of everybody's reach (smaller, foggier, further back), walks round behind the foe in the background, and steps back out on the far side with an open palm |
| Ability 2 | **Extrude**: pulls his fist straight out along its own length, a solid grey box as long as two stickmen, and back in. Anything at the end of it is pushed away hard |
| Ability 3 | **Default Cube**: drops a big grey cube out of the sky on the foe (a wireframe shows where it's going to land). It stays on the floor for a few seconds: hit it with anything and it slides across the stage into whoever is in the way |
| Ability 4 | **Rotate 90**: grabs the foe and turns them a quarter turn on the spot (a rotate gizmo and all), so they face into the screen. A stickman seen side-on is just a line, and a line can't do much: they're stuck for a second while he hits them. Goes through guard |
| Ability 5 | **Keyframe**: first press sets a keyframe, a wireframe copy of himself where he stands; press it again within six seconds and he tweens straight back to it, smooth as anything, through anything in the way |
| **Ultimate** | **Full Render 描画**: pulls the foe into his viewport (a grey grid floor in the dark). Every blow comes from a new camera angle as the view orbits round them; then he hits RENDER, the buckets fill in round them one by one, and the last blow lands at full quality |

| | **MIO**, One Second Later 秒 *(unlockable)* |
|---|---|
| Unlock | Pledge to Juko before the bracket and watch him win the whole tournament (or win it as Juko in Play mode) |
| Style | Small and quick, in a coral raincoat, with brown pigtails, a star clip, a plaster on one knee, and a red-and-white ball. She is the kid Juko lifted onto the curb when he stopped the world for five seconds. When time started again, something had come with her: **LATER**, a little spirit of light who does **everything she did, exactly one second later**. Every hitbox she throws, LATER throws again a second after, from where she was a second ago (harder on a foe who is **IT**). The **ball** lives at her feet: her kicks send it flying, it bounces round the stage, curves toward a tagged foe, and hits whoever it's going fast enough to hit; LATER's kicks kick it too. On the ground she pushes, spins and kicks (the third one boots the ball); in the air, a cannonball |
| Ability 1 | **Kick**: boots the ball at the foe, hard (if the ball is too far away, she pops it and a new one appears at her feet). A second later, LATER kicks wherever it went |
| Ability 2 | **Header**: jumps and heads the foe up into the air; a ball under her gets spiked straight down |
| Ability 3 | **Rewind**: snaps back to where LATER is standing, one second ago, and gets back most of the health she lost in that second |
| Ability 4 | **Hopscotch**: three hops, stamping on each square; the last one launches. LATER hops the same squares a second behind |
| Ability 5 | **Tag**: dashes and slaps the foe. **You're IT**: for five seconds a star hangs over their head, the ball curves toward them, and LATER hits them twice as hard |
| **Ultimate** | **Five Seconds 五秒**: she stops time, like Juko did for her. The world goes grey; LATER comes out, and the two of them pass the ball five times through the frozen foe. Then SOVEREIGN fades in behind them and nods at her. *"Hi, mister!"* Time starts again, all at once |

| | **DIGBY**, The Gravekeeper 墓 *(unlockable)* |
|---|---|
| Unlock | Pledge to Marrow before the bracket and watch him win the whole tournament (or win it as Marrow in Play mode) |
| Style | An old gravekeeper in a brown work coat and flat cap, with a grey beard, a long-handled shovel and a lantern on a chain. For forty years he has put people to bed in the cemetery at the edge of the world, and for forty years Marrow has dug them up again. He's slow and heavy and doesn't waste a swing; the shovel rests planted at his side until he needs it. **Night Shift**: below 40% health his lantern burns brighter, and every hit he lands burns. On the ground he pokes, swings and slams the spade down; in the air, a spade swing |
| Ability 1 | **Dirt Toss**: flicks a clod of earth in a lob that lands on the foe and **blinds** them |
| Ability 2 | **Dig Down**: goes into the ground (nobody can touch him), burrows under the foe as a moving mound, and comes up under them with an uppercut that launches |
| Ability 3 | **Open Grave**: digs a hole in the floor under the foe (or just in front of him). It stays open for seven seconds, and whoever walks into it is **buried** up to the waist (stuck, and shatters like ice) |
| Ability 4 | **Lantern Swing**: swings the lantern round on its chain, twice; it **burns** |
| Ability 5 | **Bury**: grabs the foe, stands them in the ground and shovels three spadefuls on top, then pats the mound down hard enough to launch them. *"Rest easy."* |
| **Ultimate** | **Last Rites 弔い**: digs a grave, knocks the foe into it with a CLANG of the shovel, fills it in, and puts up a headstone with their name on it: HERE LIES... *"Rest easy."* Then he pats the mound down, and the earth and the stone blow apart with them in it |

| | **MANO**, The Borrowed Hands 手 *(unlockable)* |
|---|---|
| Unlock | Beat **THE BEARER** in a boss battle. He's the reward for the first boss |
| Style | A violet stickman with two big white cartoon gloves and two big googly eyes. He sat in the front row of every tournament and clapped for everybody; when THE BEARER fell, its gloves drifted down out of the Hollow and fitted themselves onto the only hands still applauding, and its eyes came too. **Big Hands**: the gloves swell up for every move: fists for the slam and the uppercut, a pointing finger for the flick, a claw for the squeeze, open palms for the clap, and they puff up to guard when he blocks. His eyes follow the foe and wobble when he moves. On the ground he jabs, hooks and throws a giant-glove uppercut that launches; in the air, an open-handed swat that knocks the foe down |
| Ability 1 | **Slam**: both gloves swell up over his head and come down on the floor; whoever is in front gets launched, and a shockwave runs off along the floor both ways |
| Ability 2 | **Flick**: points and flicks a violet star all the way across the stage |
| Ability 3 | **Squeeze**: reaches out with a clawed glove that grows to the size of a person and closes round the foe. Three squeezes, then a throw. It can't be blocked |
| Ability 4 | **Clap**: spreads his arms, lets both gloves swell up, and claps them together on the foe. It breaks guards and leaves them **dazed** |
| Ability 5 | **Stare**: his eyes light up and fire a beam down at the floor, sweeping it out across the stage; whoever it finds is thrown into the air |
| **Ultimate** | **The Hands That Hold 掌中**: he holds his gloves up and asks for a little help. THE BEARER's eyes open over the stage and its hands come down at full size: one grabs the foe and squeezes three times, both clap them out of the air, then both fists come down. *"Big hand, everybody!"* |

| | **PIPER**, The Charmer 笛 *(unlockable)* |
|---|---|
| Unlock | Beat **THE COIL** in a boss battle. She's the reward for the second boss |
| Style | A teal stickman with a long braid, a gold headband and a wooden pipe. She played for coins outside the arena, and every time she played the ground hummed back. When THE COIL went down it sank under the line and went quiet, and the only thing that still brings it up is her tune. It left her one of its hatchlings, **Pip**, who rides draped round her neck and strikes out to bite. She plays her moves on the pipe, and the notes float off it |
| Ability 1 | **Rise**: a crack opens under the foe, and a serpent bursts up out of the floor and throws them in the air |
| Ability 2 | **Lullaby**: three notes that weave through the air; whoever they touch is **charmed** (dazed) |
| Ability 3 | **Skim**: a line of spines races along the floor at the foe. Jump it |
| Ability 4 | **Wrap**: Pip lunges, coils round the foe and squeezes three times, then bites. It can't be blocked |
| Ability 5 | **Shed**: a counter. Hit her while it's up and you hit an empty shed skin; she comes up behind you and Pip bites |
| **Ultimate** | **Beneath the Line 線下**: she plays, and THE COIL itself comes up under the foe: three chomps, a dive under the floor with them in its mouth, and it spits them out sky-high. *"Good boy."* |

| | **DOODLE**, The Understudy 戯 *(unlockable)* |
|---|---|
| Unlock | Beat **CARTOON** in a boss battle. She's the reward for the final boss |
| Style | A black-and-white rubber-hose cartoon: a white face with pie eyes, a button nose and a grin, big white gloves, big round shoes, and CARTOON's orange bow tie. CARTOON drew her in the margin of every show program, and she watched every show from the edge of the page. When he went up in smoke, she stepped off the page wearing his bow tie, with his pockets full of his gags. **TOON FORCE**: everything she uses, she pulls out of nowhere, and her heavy gags squash a foe **FLAT** for a moment. Her jab, cross and big-shoe kick end in a launch; in the air she bonks down with a mallet |
| Ability 1 | **Mallet**: reaches behind her back and pulls out a mallet bigger than her head, then brings it down. She can't be knocked out of the wind-up, it breaks guards, and it squashes the foe flat |
| Ability 2 | **Anvil**: points at the sky. A red ring follows the foe round the floor, and a one-ton anvil lands in it. It can't be blocked |
| Ability 3 | **Spring Glove**: crank, crank, and a boxing glove on a spring shoots out along the floor, most of the way across the stage, and throws whoever it finds into the air. Jump it |
| Ability 4 | **Cream Pie**: lobbed at the foe's face. It **blinds** them: no blocking until they wipe it off |
| Ability 5 | **Portable Hole**: one hole at her feet, one under the foe. She dives into hers and comes straight up out of theirs with an uppercut |
| **Ultimate** | **Curtain Call 終幕**: she snaps her fingers and CARTOON pops up out of a hole for one more show. He drops an anvil on the foe, she bonks them with the mallet, he lights the dynamite (*"Hold this."*), and the picture irises in on them: THE END? *"Not yet!"* Her mallet comes through the iris for the finish, and they take a bow before he sinks back into his hole |

| | **TETRA**, The Fourfold 四 *(unlockable)* |
|---|---|
| Unlock | In **PLAY** mode, win a **HARD** tournament as each of the four elements: **Flaris**, **Cryonyx**, **Volt** and **Grudu** (in any order, over as many runs as it takes). Her locked page counts how many you've done |
| Style | A white stickman in four colours: her front arm is fire orange, her back arm ice blue, her front leg lightning yellow and her back leg earth green, and her face is a four-colour diamond with a white core. She had a little of every element and all of none, so she asked each of the four to teach her, one at a time, and never told any of them about the others. **STANCES**: every ability puts her in its element (the limb glows), and her basic attacks carry that element. **PIPS**: each element she lands lights one of the four pips over her head. **REACTIONS**: an element she lands leaves a **mark** on the foe for a few seconds; land a *different* element on a marked foe and the two react: fire + ice = **STEAM** (blinds), fire + lightning = **OVERLOAD** (a big launching blast), fire + earth = **MAGMA** (a pool that keeps burning), ice + lightning = **SUPERCONDUCT** (frozen solid), ice + earth = **PERMAFROST** (crushed and chilled), lightning + earth = **MAGNETIZE** (yanked over to her). Playing her well means chaining elements in pairs |
| Ability 1 | **Flare**: a fast fireball (fire) |
| Ability 2 | **Frost Lance**: a line of ice spikes races along the floor; the last one throws the foe up (ice) |
| Ability 3 | **Arc Step**: she turns into lightning and zips straight through the foe, a long way, on the ground or in the air (lightning) |
| Ability 4 | **Bedrock**: she can't be knocked out of the wind-up; a stone pillar erupts under the foe, breaks guards and launches (earth) |
| Ability 5 | **Prism Burst**: spends every lit pip on one beam. Each pip adds damage and that element's effect; with all four lit it goes through guards and launches |
| **Ultimate** | **Four Corners 四方**: she calls the four who came before her. Flaris, Cryonyx, Volt and Grudu appear as ghosts at the four corners round the foe and strike one by one (burned, frozen in ice, the ice shattered by lightning, turned to stone), then fly back into her, and she fires all four at once as one white beam |

| | **ENTROPY**, The Noise 乱 *(unlockable)* |
|---|---|
| Unlock | In **PLAY** mode, pick the **CHAOS** tile on the fighter select screen and win a **CHAOS RUN** on **HARD**: you're a different random fighter in every match |
| Style | A black stickman who doesn't quite hold together: a red and a cyan copy of him always lag a little behind, coloured ribbons trace a **strange attractor** (the butterfly-shaped Lorenz curve) round his body, his head is a black void with a turning spiral, three cracked white shell plates and eyes that jump about, and now and then a slice of him slips sideways. **ENTROPY** meter: a segmented ring at his feet fills as he fights and gets hit; when it's full he **UNRAVELS** for six seconds: red and cyan copies of him trail every move, his cooldowns run at double speed, he hits harder, and the dice always roll six. **ECHO**: any basic hit can land a second time a moment later (far more often while he's unravelled) |
| Ability 1 | **Butterfly**: a little butterfly that wanders after the foe. The longer it flies, the bigger and harder it hits, and a storm breaks over whoever it finds a moment later (*BUTTERFLY EFFECT!* if it flew a long way) |
| Ability 2 | **Tear**: rips a hole in the picture in front of him; inside, everything is inside out. It dazes whoever's in it, and any shot that flies into it comes back out the other way at its owner |
| Ability 3 | **Roll the Dice**: throws a big die. 1: it bites him (but fills his meter), 2: a gravity well that pulls the foe in and implodes, 3: three homing sparks, 4: he swaps places with the foe and dazes them, 5: a lightning bolt from the sky that can't be blocked, 6: **JACKPOT**, a fractal blast |
| Ability 4 | **Fractal**: a branching tree of light grows across the floor at the foe; the last branch breaks guards and launches |
| Ability 5 | **Rewind**: leaves an anchor (a ghost of him and a clock running backwards). Two and a half seconds later he snaps back to it, out of whatever was being done to him, with half the health he lost since |
| **Ultimate** | **Strange Attractor 混沌**: the screen folds into a six-way kaleidoscope, four attractor ribbons whip round the lifted foe and hit them again and again, they collapse to a single point, and the point blooms into a fractal. *"CHAOS!"* |

| | **CHEF**, The Head Chef 厨 *(unlockable)* |
|---|---|
| Unlock | In **PLAY** mode, win a **HARD** tournament as each of his kitchen brigade: **Flaris** (the stove), **Sikle** (the knives), **Ringo** (the plates) and **Kari** (the harvest), in any order, over as many runs as it takes. His locked page counts how many you've done |
| Style | A stickman in a white chef's jacket, dark trousers, an apron, a red neckerchief, a tall white hat and a proud mustache. He ran the busiest kitchen in the valley for thirty years. **THE TICKET**: an order ticket hangs over his head with a three-step recipe on it, picked from CHOP, SEAR, BOIL, TOSS and SEASON (one ability each). Use the steps **in the order on the ticket** and the dish is done: **ORDER UP!** He serves it at the foe on a spinning plate that homes in and breaks guards, takes a bite himself (heals 5%), and earns a **star** on his hat (up to three; each star makes all of his blows hit 8% harder). Use a step **out of order** and the dish is ruined: the ticket starts over (every step still lands as a real attack). Each recipe makes a different dish (STEW, STEAK, NOODLES, OMELETTE...), and a ticket goes stale after 16 seconds and a new one comes in |
| Ability 1 | **Chop**: three quick knife chops straight ahead; each cut makes the foe **bleed** |
| Ability 2 | **Sear**: a red-hot frying pan comes down on the foe's head: a heavy bonk that **burns** and knocks them up |
| Ability 3 | **Boil**: lobs a pot of boiling water in an arc; it splashes whoever it lands on and leaves a scalding puddle on the floor for a while |
| Ability 4 | **Toss**: flips the wok so hard the ingredients fly off the top of the screen, then a tomato, a carrot, a mushroom, a pepper and finally an egg rain down on the foe (works in the air) |
| Ability 5 | **Season**: salt and pepper in the face. The foe sneezes (*ACHOO!*) and is **blinded** for a moment: no guard, and they lose track of him |
| **Ultimate** | **Full Course 料理**: *"Kitchen's open!"* A giant cutting board slides in under the foe; he chops them six times, sears them with a flaming pan, flips them sky-high out of the wok, and they land on a huge plate. A silver cloche comes down over them, and he lifts it: *"BON APPÉTIT!"* |

Element effects: fire **burns**, ice **chills** and **freezes** (a frozen fighter **shatters** for bonus damage when hit), lightning **shocks** (slower movement, longer stuns, small damage ticks), earth **petrifies** (shatters like ice) and **crushes guards** (long blockstun), sound builds **Resonance** (pink rings round the head, passes through guards), blades make the foe **bleed** (red cuts that tick damage, stacking up to 6), gravity makes the foe **float** (weightless, drifting upward) or **crushes** them (falls fast, moves slowly, can barely jump), luck is whatever Dimmi's chips say it is, bone costs Marrow his own health, crimson makes the foe **bleed**, sand leaves a fighter **stuck** (slower, lower jumps), water traps a fighter in a **bubble** (floating helplessly until it pops), glitch makes a fighter **lag** (frozen in place, stuttering, until the hit lands all at once), a **sealed** fighter (Shin's Seven Points) can't use abilities until the seal wears off, string leaves a fighter **strung**: while Spindle pulls the strings, their body is his (no guarding, no escaping) until the strings snap, wind throws shots back the way they came, ink leaves puddles that stick to the feet (slower, like sand), and dream makes a fighter **nod off** on their feet (dazed, wide open), sun piles up **GLARE** until the foe is **BLINDED** (can't guard, slow to react, swinging at where Solis used to be), Kari's chain leaves a fighter **HOOKED** (they can't get further from her than the chain is long), Reva's saw runs up to **REDLINE** (faster, harder, every hit grinds) and then **STALLS**, Hush's mime leaves a fighter **BOXED** (patting invisible walls, wide open) or stuck behind an **invisible wall** they have to jump, Robyn's net arrow leaves them **NETTED** and Ringo's hula hoop leaves them **HOOPED** (tangled up and wide open until they wriggle free), duality hits from both sides at once: a green half and a purple half together make the foe **WHOLE**, ego makes Bragg bigger or smaller (and his blows harder or softer) as the fight goes his way or not, Fern's garden grows where it lands (a sprout **trips**, a bud **snaps**, a flower **blooms** and throws you in the air), Vesper's sonar leaves a fighter **PINGED** (his dives find them and his specials go through their guard), TechMaster's signal gets him **ACCESS** to a fighter (bars over their head that make his PAUSE longer and his HIJACK faster) and can **PAUSE** them like a tape, Shutter's flash leaves a fighter **BLINDED** (no guard, and they lose track of her), Aster's stars hang in the air until she joins them up, Queenie's paper cuts make the foe **bleed**, Chroma's prism lights his **SPECTRUM** a colour at a time until he goes **FULL SPECTRUM**, Birert's polygons have depth (Z-Step takes him out of the flat world altogether, and Rotate 90 leaves a foe **edge-on**, a helpless line), Mio's ball bounces round the stage and LATER, her spirit, does everything she did one second later (harder on a foe she has tagged **IT**), Digby's dirt **blinds** and his graves **bury** a foe up to the waist (stuck, and they shatter like ice), Mano's gloves **squeeze** a foe they catch (stuck until they're thrown), Piper's notes **charm** (daze) and her snake **wraps** a foe up, DOODLE's heavy gags squash a foe **FLAT** and her pies **blind**, TETRA's four elements **react** with each other when she lands a different one on a marked foe (steam, overload, magma, superconduct, permafrost, magnetize), ENTROPY's tears turn the world inside out and send shots back, and his hits sometimes land twice, CHEF's kitchen **burns** (the pan), **scalds** (the boiling puddle), makes the foe **bleed** (the knife) and **blinds** (the pepper), and chess is played on Tempo's own board: her pieces move on her clock, and two pieces taking the same square is **CHECK!**.

**Stopped time** (Juko): the world turns grey, everything but Juko freezes (the other fighter, their projectiles, the clock) and every blow he lands is marked on the frozen foe with a white star. When time resumes, they all land at once as one big launching hit, unless the foe was guarding (facing him) when time stopped: then the guard holds, but all those blows at once crush it (heavy chip damage and a broken guard). It's short and he has to walk, so a foe who got far enough away during the wind-up is safe.

**Tells**: Juko's big moves all wind up where everyone can see them (a reach marker on the floor, a sight line, a clock face). CPU fighters read these tells and answer them: they guard, hop over, back off, or rush in and hit him first.

**How the CPU fights**: a fighter never swings at a foe they can't hit. While someone is down on the floor or getting up (untouchable for a moment), the CPU lines up for the moment they're back on their feet: standing over them with a jab timed to land the instant they can be hit, holding a guard to bait a wake-up attack, or letting a shot go so it arrives just as they stand, and it uses the time to put up buffs and traps. In the open it punishes whiffed swings, follows launches up into the air, meets jump-ins, backs off counter and reflect stances instead of feeding them, and goes through a turtle's guard with the moves that break it. Each fighter also has its own game plan built around its moves (Volt charges up and lances anything slow from across the arena, Rucket keeps you at gun range, Robyn and Ringo keep you at arm's length and shoot or throw from it, Grudu walks you down, Sikle rings you with knives and appears behind you...).

A fighter's **ultimate awakens once they're at 50% HP or lower, and it can only be used once per match.**

Fights are long: every fighter has **double** their listed health, and the **Grand Final is fought at four times** the health (the match timer slows down to match), so one ultimate doesn't decide the fight on its own.

### Kill animations

Whoever lands the last blow finishes the foe in their own style:

| Fighter | Kill | Grand Final finale |
|---|---|---|
| Flaris | Sets them alight; they char black and crumble to ash | Gathers the fire, a pillar of flame swallows the foe, the charred statue blows away on the wind |
| Cryonyx | Freezes them solid, sheathes, and the ice shatters | Time freezes, one draw and he's behind them; the sheathe clicks, the ice is cut a dozen ways, then shatters |
| Volt | A bolt from the sky; they collapse, charred and smoking | The storm lifts them up, three warning bolts, then a colossal column of lightning erases them |
| Grudu | Stomps; they turn to stone, then one punch crumbles them | Two mountain slabs rise and clap shut on them, sink into the earth, and a gravestone rises |
| Echo | A scream that shakes them apart into sound | Silence and three heartbeats, then the loudest scream ever heard tears them apart |
| Sikle | Appears behind them with his back turned; a red line, and they slide apart | Everything goes dark and red, a hundred cuts from every side, he flicks the blade clean, and they fall to pieces |
| Rucket | Empties both pistols, then a rocket to finish (with confetti) | Calls in an air strike, turns his back, and the big one lands. Cool guys don't look at explosions |
| Orbit | Lifts them up and crushes them down to a single point | A black hole pulls them up, stretching them thin; it collapses, and a new star appears where they were |
| Dimmi | One last card, and they fold flat into it: an ace of spades flutters to the floor | A slot machine crashes down and hits three sevens; a coin avalanche buries them while he flips one last coin onto the pile |
| Juko | The spirit's punch rush holds them in the air, then one blow sends them into the sky until they're a twinkle | Time stops. He walks over, the spirit pummels them from every side, he turns his back and walks away... time resumes, and every blow lands at once |
| Marrow | Bones burst out of them and lift them up; they turn bone-white and collapse into a pile of bones and a skull | Skeletal hands rise out of the floor and drag them under, then a throne of bone and skulls grows behind him and he sits on it |
| Shin | Three strikes too fast to see; he's already past them, back turned, bowing. They kneel, then fall | Stillness. Seven points light up on them one by one, a bell rings, one punch from an inch away, and he bows while an ink circle is drawn |
| Valkyan | Runs them through and lifts them high on her spear; they turn ink-black and burst into a cloud of feathers | A crimson moon rises; she carries them up across it and hurls them down, then throws a giant javelin of red light that pins them in a cross of light. They dissolve into feathers that drift up to her |
| Keni | Stamps; sand climbs up them and turns them to sand, one kick, and the wind blows the pile away | A quicksand pit swallows them, a pyramid rises over the spot, a sandstorm blows through, and he walks away |
| Solis | A column of noon light drops out of the sky onto them; they glow white, scorch to a black silhouette and fold up, and he bows | Night falls and the sun rises right behind them, until they're only a silhouette against it; then they turn to light and drift up into it as motes while the sun sets and he bows |
| Kari | Hooks them by the ankle, flips them over her head on the chain and slams them into the stage, then shoulders the sickle | The stage becomes a field of wheat at dusk; she walks up to them, one crescent cut, and the whole field falls with them. The wheat grows back over the spot and she walks off |
| Reva | Revs up and saws straight through the middle of them in a fountain of sparks, comes out the other side, and the top half slides off; the engine coughs | A stand of pines comes up out of the stage round them. Cough, cough, ROAR: she cuts through every trunk in a blur, TIMBER!, they all come down on the foe, and she sits on top of the log pile while the saw putters |
| Robyn | Five quick arrows thud into them, then a big one carries them off their feet into the wall (or down onto the boards), and she curtsies | A spotlight, and a target board rises; they're stood against it and she outlines them in arrows. BLINDFOLDED!, she turns her back to them, a drumroll, one shot over her shoulder: BULLSEYE! The board flies off with them on it, and she takes her bow to applause |
| Ringo | Throws both rings; they cross round them in an X and come back to his hands, and a moment later they fall apart in four pieces | He juggles until there are eleven rings in the air, then tosses them one by one over the foe like a ring-toss stall, clicks his fingers and the whole stack spins. TA-DA: when the rings drop, nobody's inside, and he catches every one |
| Spindle | Strings go out to their hands and feet; they're hoisted up and made to dance while they turn to wood, then the strings snap and they clatter to the floor in pieces | Curtains and a spotlight; strings from the rafters hoist them up into the dark. The rest of the company (other fighters, carved in wood) is lowered in with them, a new wooden puppet in the middle, and everyone takes a bow as the curtain falls |
| Maren | A column of sea stands up under them and holds them; one sweep of her arm and it falls over into a wave that carries them off | HIGH TIDE: the sea comes in over the whole stage while she rides the surface, a whirlpool drags them down into the deep, the tide goes out all at once, and in the dark a lighthouse beam comes round and finds her |
| NULL | The picture freezes on them and the signal splits red and cyan; they break up into blocks that fall to the floor, and an error box pops up where they stood: *file not found*. He clicks OK | He selects them, and a box asks DELETE (foe)? YES. They come apart into blocks that float away while a progress bar fills, the screen goes black for SYSTEM RESTART, and when it comes back up there's only him: *1 FILE DELETED* |
| Zephra | A whirlwind lifts them off the floor; she snaps both fans shut and they're flung up and away out of sight, and one leaf comes back down | The wind gathers and a typhoon rises; cut to above the clouds as she dives back through them, and drives them into the stage in a burst of leaves |
| Sumi | Paints a circle round them and they turn to ink; he stamps his seal on them, and they melt into a puddle on the floor while he bows | A scroll unrolls over the stage and he paints a whole landscape with the foe in it as an ink figure, closes it with a circle and his seal, then rolls the scroll up with them inside |
| Somni | Yawns at them; they catch it, sit down and lie down right there, and he sleepwalks over and tucks them in under a quilt | Night falls on the stage and they float up asleep in a dream bubble; five sheep jump over them, the bubble drifts off to the moon, the lights go out, and in the morning there's only him |
| Hush | Drops a box over them and squeezes it smaller and smaller, picks it up between finger and thumb, tucks it in his pocket and bows | The picture goes black-and-white. He ties a string round their wrist and they float up like a balloon; GOODBYE. He lets go, waves, dabs his painted tear, bows. FIN |
| Duko | Duko and the Other close in from both sides and press their palms to the foe, who splits down the middle along a seam of light: the green half goes to Duko's hand and the purple half to the Other's, and a small yin-yang turns where they stood | The world splits in two colours. Threads lift the foe into a yin-yang that draws itself round them; one clap and their halves fly into its two dots, it spins down to nothing (WHOLE.), and the world closes up. The Other steps into Duko, then back out, and both bow |
| Bragg | Swells up over them, picks them up between finger and thumb (HUH. TINY.), and flicks them off into the distance, where they twinkle out | DID I EVER TELL YOU... He grows taller than the arena, picks them up, and throws them so high they become a constellation: a stick figure in stars. SEE THAT ONE? He shrinks back down. TRUE STORY. |
| Tempo | Sets a board down under them, walks up and taps them with one finger; they topple over stiff, and what lands is their king, on its side. RESIGNS. | The whole stage becomes her board. Giant pieces go down round them, every line of attack meets on their square (CHECK); they try a step each way, and every square is covered. One finger, they topple, and a giant king lands on its side: CHECKMATE. GOOD GAME. |
| Giz | Cranks a jack-in-the-box to a tinkly little tune. POP: the glove throws them high into the air, they come down into the box, the lid snaps shut, and the box rattles... and rattles... and stops. NO REFUNDS. | LADIES AND GENTLEMEN... A big top drops over them. Drum roll. The tent lifts, and where they stood there's a balloon animal of them; he pops it with a pin. Confetti. THE END |
| Superior | Takes them by the ankle and slams them into the floor, one side then the other (BAD! VERY BAD!), drops them, and gives a big thumbs up: ANOTHER CITIZEN... SAVED! | CITIZEN! YOU'RE UNDER ARREST! She drags them the length of the stage through the floor, throws them into the sky and flies up after them. Heat vision comes down out of the sky with them in it, into a crater, and she floats down after: TRUTH! JUSTICE! AND... UH... ME! |
| Nyx | One draw, and he's behind them; the cut runs along the floor through their shadow, which comes loose, slides over to him and stands up beside him. Without it they go white as frost and shatter. *"You won't be needing it."* | Click: the lights go out, and there's only a spotlight on the foe. A pale outline shows up all round them, fourteen times, and every time there's another cut. He's behind them, putting the blade away. Click: the lights come back on, every cut opens and they turn to black ice and shatter. He's standing on two shadows now. *"Goodnight."* |
| Rumble | Taps them on the head with a stick. Nothing happens. ONE... TWO... THREE... and the thunder arrives and flattens them into the floor. *"DID YOU HEAR THAT?"* | Beats the floor, and it throws them up, higher every beat, until the last beat sends them clean out of sight. He counts. On THREE the lightning brings them back down into a crater. Silence. A long silence. Then the BOOM catches up. *"THERE IT IS."* |
| Fern | Pokes a seed into the floor next to them and waters it. A vine comes up and winds round them, all the way up, and *pop*: there's a bush where they were, with one pink flower on top. *"Oh! You're a bush now!"* | Kneels and tips the can: a whole garden comes up along the floor in a wave, and a tree comes up under the foe and carries them into its branches. It flowers. She taps the trunk, and every flower goes off at once. FULL BLOOM! Petals come down on everything. *"Happy spring!"* |
| Vesper | Walks up and listens to their heart (*thump... thump*). His wings open, the colony pours in from both sides and covers them, and he screams: the bats go up and away all at once, and take the foe with them. *"...gone quiet."* | Goes up into the roof and hangs there, and the lights go out. Three pings find the foe in the dark; little pink eyes open all over the stage. *"Everyone. Sing."* The whole colony pours in and lifts them up, he screams, and they all go up through the roof together. The lights come back. *"...thank you for listening."* |
| TechMaster | Presses PAUSE on them. *"Nothing good on."* Then the power button: they squash into a bright line like an old TV switching off, then a dot, then nothing, and a NO SIGNAL box bounces round where they stood | WE INTERRUPT THIS BROADCAST: colour bars, then the stage turns into his sunset. A giant old TV drops over the foe and he flicks through the channels with them inside (bars, the sunset, LIVE), then switches it off. SIGNAL LOST. He bows. *"Thank you for watching."* |
| Shutter | Kneels in front of them. *"Hold still..."* FLASH: they go white, and they're gone. A polaroid slides out of the camera; she shakes it, and there they are, developing. *"Got you."* | The foe goes down on one knee mid-stage. *"Everybody! Get this!"* Flashes go off from every direction, one last flash, and they're gone; a newspaper spins in on top of everything: THE DAILY STICK, **CAUGHT!**, with their picture on it. *"Front page."* |
| Aster | Kneels with them and cups her hands round their chest. They go pale, and small, and bright, until there's only a star in her hands; she stands up and lets it go, and it floats up into the sky with their name next to it. *"There. Now everyone can find you."* | Night falls over the stage and the stars come down out of the sky to circle the foe, an orbit of their own, tightening until it closes to a single point of light. It shoots up into the sky and stays there. *"Look up."* She sits down on the floor to watch it |
| Queenie | Fans the deck at them. *"Pick a card."* A snap, and they're pressed flat, and then they *are* a card; she shuffles it into the deck and fans it out again: every single card has their face on it. *"Any card."* | Three giant cards come up out of the floor and the middle one comes down on the foe. She shuffles them in front of the whole stadium: *"Find the Lady."* She turns them over: nobody under any of them. Then she taps her sleeve, and there they are, a little card with their face on it. *"Better luck next time."* |
| Chroma | Skips over and crouches in front of them, head on one side. Their colour comes out of them in ribbons, every colour, into his hands, until they're white all over; they flicker, and come apart into light, and he's left holding a little rainbow ball. *"It's so pretty. Can I keep it?"* | He floats up and seven stars come out round the foe, one of every colour. Each one fires on them in turn, then all of them at once, white, and they're gone in a burst of light. A rainbow comes out over the whole stage, and he comes down and sits under it. *"Again! Again!"* |
| Birert | Walks over and points. SELECTED: an orange selection box with handles round them. Then WIREFRAME: they turn into a skeleton of orange lines. Then DECIMATE: fewer and fewer polygons, until the whole wireframe folds down to a point and there's nothing left but a few grey voxels. *"Deleted."* | The stage turns into his viewport, a grey grid in the dark, and the camera starts to orbit. A wireframe of a very big cube appears over the foe; then the cube itself drops out of the sky. The camera swings all the way round it, RENDERING... RENDER COMPLETE, and it shatters into voxels with nothing underneath. He T-poses. *"Saved."* |
| Mio | Stops time. The world goes grey, and the foe with it. LATER comes out of the air beside her and taps them on the shoulder: *"Tag."* They topple over like a statue and shatter on the floor. *"You're out!"* | Stops time. Five LATERs come out of the light, one after another, and kick five balls into the frozen foe; then SOVEREIGN appears behind her. *"This one's for you, mister."* Everything goes at once. *"Best. Day. Ever!"* |
| Digby | Digs a grave beside them, taps them in with the flat of the shovel, and fills it in. Then he puts up a little stone: R.I.P. *"Rest easy."* | Night falls. The earth rises over the foe until there's only a mound, and he puts up a stone: HERE LIES. Behind it, a whole row of other stones with other fighters' names on them. *"That's the last of them."* |
| Tetra | All four, one after another: a palm of fire, a cross that freezes them in ice, lightning down from the sky that shatters the ice, and a stomp that turns them to stone. The statue cracks into four colours of dust | She steps back and calls them out: Flaris, Cryonyx, Volt and Grudu appear as ghosts on the four corners of a square round the foe. Each corner fires a beam of its element into them, one at a time, until all four hold them in the air; the ghosts fly back into her and she fires one huge white beam with all four colours braided through it. *"Thank you. All of you."* |
| Entropy | A flick of the wrist, and they come apart into a red copy and a cyan copy drifting away from each other. A tear opens behind them and drinks both copies in, then closes. A die falls out of the sky where they were, bounces twice and lands on six. *"Six. Of course."* | He reaches up and the picture cracks. The whole world falls apart into inside-out shards, and underneath it there's nothing but black and a huge strange attractor. The ribbons whip through the foe until they lose their colours, they collapse to a single point, and the point blooms into a fractal: *CHAOS.* Then the world snaps back together, minus one. *"Huh. Didn't see that coming."* |

The Grand Final finale is shown in letterbox and ends on a big **終 FINAL BLOW**.

## How it works

- **Start Tournament** always has **8 fighters**: it draws 8 at random from the whole roster (there are 49 stickmen right now, twenty-eight of them unlockable) and seeds them into a random bracket, so each tournament has a different line-up. The limit is `SL.TOURNEY_SIZE` in `js/tournament.js`.
- **Make a pledge.** Straight after you press Start Tournament, the eight fighters line up as cards: click the one you're standing behind (or arrow keys + Enter, or NO PLEDGE to pass). It takes a second. Your pick wears a red **★** chip on the bracket, a pill in the corner tracks how they're doing (STILL IN IT / OUT IN THE SEMIFINALS / YOUR PLEDGE WINS!), the VS screen tags them as YOUR PICK, and you hear about it the moment they go out. Pledges are how some fighters get unlocked, and the pledge screen keeps count of how many you've kept.
- Before each match, choose **WATCH** to see the fight or **SKIP** to have the result decided instantly. You can also pause mid-fight (Esc, P or the ❚❚ button) and skip from there.
- **Fight speed**: the **1×** button beside the pause button switches a fight to **2×** or **4×** speed and back. It sticks for the following fights until you switch it back.
- The champion's ending plays after the Grand Final and is saved to the **Endings** gallery. Not every champion is a good one, and nobody's pre-fight chatter will warn you which.
- **Settings** has five toggles (saved in the browser): hide the **ability icons and cooldowns** under the health bars, the **move names** that pop up over fighters' heads, the **CLASH!** text, turn **fight dialogue** off, and turn **stage terrain** off (see below).
- **Fighters** shows how the tournament works plus each stickman's bio, abilities and ultimate.

### Play mode (computer only)

**PLAY** on the title screen lets you fight as a stickman yourself, on the keyboard. It's switched off on phones and tablets.

1. Pick any fighter you've unlocked (or **RANDOM**, or **CHAOS**) and how good the CPUs are: **EASY**, **NORMAL** or **HARD** (Tab cycles it). The pick is remembered. **CHAOS** (乱, after RANDOM) is a **CHAOS RUN**: you're the **YOU?!** in the bracket, and before each of your matches you're rolled into a different random fighter (never the one you just were, never a mirror; a TRY AGAIN keeps the roll). Win the whole thing and the result card lists who you were. A CHAOS RUN can unlock fighters like any other, but it earns no skin, star or ending.
2. You're dropped into a normal 8-fighter tournament as one of the eight. The bracket tags you with a red **YOU** chip and the corner pill tracks how you're doing.
3. In your own matches you're always on the left. Everyone else's matches can be watched, skipped, or skipped in one go with **TO MY FIGHT** (or **TO THE END** once you're out).
4. Lose and you can **TRY AGAIN** (once per fight), carry on as a spectator, or quit. Esc pauses, and the pause menu has the full list of keys for your fighter, and a **MOVE LIST** that shows what each of their abilities does (the same cards as their fighter page; training has it too).

Nobody gets new moves: you press the same buttons the CPU brain presses, so every fighter has exactly the kit they have when you watch them.

| Key | What it does |
|---|---|
| A / D or ← / → | move (you always face the foe) |
| W, ↑ or Space | jump (again in the air for a double jump). Valkyan flies: hold W to climb higher |
| S or ↓ (hold) | guard. S + jump drops through a platform |
| J or Z | basic attack (keep pressing for the full combo) |
| K, X or Shift | dash |
| Y U I O P or 1 to 5 | the fighter's five abilities, in the order the Fighters page lists them |
| L or C | ultimate (once you're at 50% health or lower) |
| Esc | pause |

Move chains that the CPU uses work by hand too: for example press Giz's or Nyx's next ability key while the current one lands.

**Training.** On the fighter select screen, **TRAINING** (or **R**) puts the fighter you're on in front of a grey **training dummy**: it stands still, never fights back and never blocks or parries, its health tops back up when you back off, nobody can be knocked out, the clock never runs down, and your ultimate is ready at any health and comes back after every use. The combo counter shows how many hits you strung together. Esc opens the menu (RESET puts you both back at the start). Training doesn't count towards anything.

**Rewards (Normal or Hard only).** A play-mode tournament against **Normal** or **Hard** CPUs counts just like a watched one: fighters unlock the same way (skipping the CPUs' own matches with SKIP or TO MY FIGHT is fine; only skipping one of *your* fights forfeits them), and **you count as your own pledge**, so the pledge unlocks can be won by playing: win the tournament as Cryonyx for NYX, Volt for RUMBLE, Grudu for FERN, Echo for VESPER, Rucket for TECHMASTER, Sikle for SHUTTER, Orbit for ASTER, Dimmi for QUEENIE, NULL for BIRERT, Juko for MIO or Marrow for DIGBY (and BRAGG, TEMPO and DUKO count you as the pledge too), and if you win the whole thing, that stickman's ending plays and goes into the gallery. Winning also earns that stickman their **CHAMPION skin**. Every fighter has a hand-made skin with a new look: Flaris **MOLTEN** (black basalt with lava in the cracks and fire for hair), Cryonyx **GLACIER** (an ice knight with a visored helm, a pauldron and a frozen cape), Volt **LIVE WIRE** (black insulation, hazard tape, welding goggles and static hair), Grudu **GEODE** (grey stone with amethyst growing out of his back, head and gauntlets) Echo **AFTERHOURS** (midnight purple with glowing cat-ear headphones, a visor and an equaliser on her chest), Sikle **KITSUNE** (a white fox mask, two long red scarf tails and bandaged forearms), Rucket **STARHOPPER** (a space suit, a bubble helmet with an antenna and a jetpack that fires in the air), Orbit **SATURN** (a ringed planet for a head, gold trim and a little moon in orbit), Dimmi **HIGH ROLLER** (a white suit with gold trim, a bow tie, shades and a top hat) Juko **NIGHTWATCH** (a long coat with streaming tails, a high collar and one lit eye), Marrow **X-RAY** (his skeleton showing through a dark body, and a skull for a face), Shin **TIGER STYLE** (tiger stripes and a red headband with long tails), Valkyan **SERAPH** (white and gold armour, great white wings and a winged helm), Keni **NOMAD** (a hood, face wrap, dust goggles and a long cloak) Solis **DAWN GONG** (saffron robes, a sash, prayer beads, and the gong and its mallet on his back), Kari **SCARECROW** (burlap and denim overalls, straw out of every cuff, a stitched face and a floppy straw hat), Reva **FLANNEL** (red-and-black buffalo check, jeans, boots and a bobble beanie), Robyn **GREENWOOD** (a green tunic, leather bracers and a feathered cap), Ringo **MIME** (stripes, white gloves, face paint and a beret) Giz **JESTER** (red and gold motley, a ruff, and a three-pointed cap with bells), Spindle **NUTCRACKER** (a toy soldier's red coat, epaulettes, white trousers, boots and a plumed shako), Maren **DEEP DIVER** (a canvas diving suit, lead boots, a brass helmet with a round window, and an air tank and hose), Null **MISSING TEXTURE** (magenta and black squares all over and an ERROR tag over his head), Zephra **SKYKITE** (kite red and yellow, a flying cap, and a diamond kite with a tail of bows on her back) and Sumi **SCHOLAR** (an ink-spattered white robe, a sash and a tall winged scholar's hat). The skin changes their attacks too: projectiles, sparks, trails and hit effects take the skin's colours (MOLTEN burns deep red, GLACIER's ice goes pale cyan, LIVE WIRE throws blue welding-arc lightning, GEODE's effects turn amethyst, AFTERHOURS pulses neon cyan, KITSUNE leaves blue foxfire, STARHOPPER fires rocket-gold, SATURN's gravity is gold, HIGH ROLLER's chips and wheel go emerald, NIGHTWATCH's SOVEREIGN glows violet), and so do the next ten (X-RAY glows blue, TIGER STYLE burns orange, SERAPH shines gold, NOMAD kicks up rust, DAWN GONG blazes sunrise red, SCARECROW turns harvest gold, FLANNEL sprays red, GREENWOOD goes leaf green, MIME is all black and white, JESTER is red and gold). And the rest: Somni **TEDDY** (a bear onesie), Hush **NOIR** (a black-and-white detective in a trench coat and fedora), Duko **SUN AND MOON** (half gold, half night blue), Bragg **SOLID GOLD** (a golden statue of himself with a red sash, a laurel wreath, a giant medal and sparkles circling him), Tempo **MARBLE** (white marble with a checked cape), Superior **PLATINUM** (silver with a platinum crown, a royal purple cape lined in gold, and gold stars circling him), Nyx **AURORA** (polar night, a fur-trimmed hood, ribbons of northern lights rising off his back and stars circling him), Rumble **RAINCOAT** (a yellow slicker and rain hat), Fern **AUTUMN** (orange, an acorn cap, a maple leaf on her chest and leaves falling all round her), Vesper **OPERA CAPE** (black tails, a shirt front and bow, crimson wings), TechMaster **GREEN SCREEN** (chroma-key green with tracking markers), Shutter **DARKROOM** (lit by the red safelight, a safelight lamp on her forehead, a film strip across the chest and fresh prints circling her), Aster **SUPERNOVA** (burning pink and orange, a blazing corona round her head and embers in orbit) Queenie **QUEEN OF SPADES** (black and silver, a silver crown and ruff, and spade cards dealing themselves round her), Chroma **DAPPER** (spiky swept-up yellow hair, a big closed-eye grin, a white shirt with an orange waistcoat and a green tie, brown trousers and black shoes) Birert **ART MANNEQUIN** (the wooden kind from an art shop, honey-coloured, with the grain down every limb), Mio **SNOW DAY** (a puffy blue snow jacket, a bobble hat and a long red scarf, and her ball goes frosty) Digby **UNDERTAKER** (a black mourning coat, a tall top hat and a lantern that burns ghost-green) Piper **MOONLIGHT** (midnight blue with a crescent moon in her hair, a silver pipe and a golden Pip) Mano **VIP** (red velvet, gold gloves, a backstage pass on a lanyard and star-shaped shades over the googly eyes) Doodle **SEPIA** (an old print of her, gone brown at the edges, with a straw boater, a cane and film scratches flickering over her), Tetra **GEMSTONE** (silver, with ruby, sapphire, topaz and emerald limbs, a crystal tiara, glints running down the facets and four cut stones circling her) Entropy **NEGATIVE** (him as a photographic negative: a white body, inverted colours, greyscale effects, and a strip of negatives spinning round him) and Chef **PASTRY CHEF** (a pink jacket, chocolate trousers, a cherry on top of his hat and rainbow sprinkles floating round him). Every skin recolours that fighter's attacks to match. A fighter added later with no design yet gets a new colourway and a gold **mark of completion** (a rosette with a tick) on the fighter select grid, their Fighters page and the result card. The skin goes on straight away; press **K** (or click the skin button) on the fighter select screen to switch between the skin and CLASSIC. Win a tournament as someone on **Hard** and they also get the **hard-clear star** (a red star with a gold rim) next to their mark, and a **gold frame** round their portrait in the fight HUD. **Easy** CPUs earn nothing: no unlocks, endings or skins. All of it is saved in the browser.

### Boss battles (computer only)

**BOSSES** on the title screen. Every **5 champion skins** you hold wakes a new boss: THE BEARER at 5, THE COIL at 10, and **CARTOON**, the final boss, at 15. You take a boss on as **any fighter you've won a champion skin with**. The pick screen only shows those fighters, and they fight in their skin if it's switched on.

- A boss fight is one-on-one on its own stage: no clock, no CPU level to pick, and no kill animation. The boss's health bar is the big one on the right, with a line at the halfway mark.
- Your **ultimate** wakes up when either of you is at half health, and ultimates hit a boss more than twice as hard.
- Lose, and **TRY AGAIN** is there as many times as you like. **CONTINUE** goes back to the boss list. Beat a boss and its card gets a **BEATEN** stamp, with a row of every fighter who has beaten it.

**THE BEARER** (5 skins), *The Hands That Hold*. It is two giant eyes floating over a pale violet void, and a pair of huge white gloves.
- **The reward: MANO.** The first time you beat it, its gloves and eyes come down onto a new playable fighter, **MANO, The Borrowed Hands**, who joins the roster for good (tournaments, PLAY mode, everything). The boss card shows the reward until you've claimed it.
- **The eyes are its weak spot**: hits there do 1.5× damage. The gloves can be hit too.
- **Its moves.** Every one has a tell: a red ring on the floor, or a red arrow at the edge of the screen.
  - **Slam**: a fist tracks you, then drops. Jump the shockwave it sends along the floor.
  - **Sweep**: an open hand skims along the floor. Jump it.
  - **Flick**: a pointing finger flicks violet stars at you.
  - **Grab**: a clawed hand lunges low. If it catches you, it squeezes you three times and throws you. The grab can't be blocked, so jump or dash away.
  - **Punch**: a fist from off-screen, after the arrow. It breaks guards.
  - **Clap**: both hands slam together on you. It can't be blocked; jump it.
  - **Laser**: the eyes drop low and sweep a beam along the floor.
- **Angry at half health.** The eyes turn red and the brows knit. It moves 1.3× faster, adds a **double slam** that bounces between both fists, and **rains red stars** onto marked spots on the floor.
- **Stagger.** Take 7% of its health off within four seconds and it **drops to the floor dazed** for three seconds: spiral eyes and limp gloves, so it's free to hit, and hits do a little extra.
- **When it goes down**, the eyes crack and burst, and the gloves fade away. **When it wins**, it laughs and claps.

**THE COIL** (10 skins), *Beneath the Line*. A serpent dozens of segments long that swims *under the floor*. You see the dirt bulge where it's moving, and it bursts up through the ground line wherever it wants. The stage is the Sunken Floor, a sage-green hollow full of stone spires.
- **The reward: PIPER.** The first time you beat it, **PIPER, The Charmer** joins the roster for good: the busker whose pipe is the one tune it still comes up for, with its hatchling Pip round her neck.
- **The head is its weak spot**: hits there do 1.5× damage. Any coil sticking up out of the ground can be hit too, but only for half.
- **Its moves.** Every one has a tell.
  - **Lunge**: it rears back and strikes. If it misses, its head is stuck in the floor for a second; punish it.
  - **Breach**: it dives and hunts you from under the floor. A red ring and cracks follow you, then lock in place, and it erupts straight up. It can't be blocked; move off the ring.
  - **Skim**: it dives, a red arrow shows at the edge, and it races across the stage just under the surface with its spines out. Jump it.
  - **Spit**: three globs of venom that leave puddles on the floor for a few seconds.
  - **Spikes**: it slams its head down and a line of stone spikes marches along the floor at you.
- **Furious at half health.** Its back spots glow orange and it moves 1.3× faster. Breach comes twice in a row, spit throws five globs, more spikes come, and a **roar** brings rocks down onto marked spots.
- **Stagger.** Take 7% of its health off within four seconds and its head **flops onto the floor**, dizzy, for three seconds.
- **When it goes down**, it thrashes up into the air and sinks back under the floor for good.

**CARTOON** (15 skins), *The Owner*. **The final boss, and the hardest.** A yellow cartoon stickman the same size as you: a hollow ring for a head with two googly eyes rattling round inside it, an antenna with a red bobble, a bow tie, two buttons and white gloves. He owns the tournament. His stage is **The Main Stage** at night: a starry purple sky with a huge soft moon, purple mountains, three rows of stick-figure fans in the stands (they jump and cheer when things get loud), and a glowing grid floor. He fights with **TOON FORCE**: everything he uses comes out of nowhere.
- **His head is the weak spot** (1.5× damage). He has three acts, and he gets faster in each one.
- **He parries with a frying pan.** Swing at him up close while he's between moves and now and then a pan is just *there*: CLANG, your hit is wasted and he bonks you back (it **dazes**). It can happen more often in the later acts.
- **Act one.**
  - **Mallet**: a giant wooden mallet out of thin air. A red ring marks where it lands. From the second act on, it comes down twice.
  - **Anvil**: he points up and whistles. A shadow follows you round the floor, stops, and a one-ton anvil lands on it. It can't be blocked, and later there are two or three. Squashed fighters go **FLAT** for a second.
  - **Spring**: crank, crank, crank, and a boxing glove on a spring shoots right across the stage along the floor. Jump it. If you're in the air when it fires, it aims up at you.
  - **Pies**: three cream pies, lobbed. One in the face **blinds** you and plasters the screen with cream.
  - **Zip**: his legs turn into a wheel, and then he's on the other side of the stage. Anything in the way gets run over. Jump it.
- **Act two at 60%** (*INTERMISSION'S OVER*: he pulls a lever and the lights go red).
  - **Portable hole**: he flings a hole under your feet. Stand on it and you fall out of the bottom of the picture and drop back in from the top of the screen. Then he dives into a hole of his own and pops up out of yours with an uppercut.
  - **Dynamite**: *"CATCH!"*: three or four bundles of lit TNT across the floor, with rings showing the blast. Find the gap. It can't be blocked, and it leaves you covered in soot.
  - **Eraser**: he rubs out a whole stretch of the floor under you with a giant pencil. Fall in and you drop back in from the top. He draws it back in a few seconds later.
- **The final act at 25%.** The picture goes **black and white**, like an old cartoon: grain, scratches and all.
  - **The fourth wall**: *"MIND IF I...?"*: he reaches right out of the picture and grabs **your health bar** in the corner of the screen. Hit him hard enough while he's holding on and he lets go (*"OW! OW!"*). Otherwise he tears off **12% of your max health**.
  - **THE END?**: he holds up a sign and the picture closes in to a circle round him. Out in the dark, you lose health every moment (**OFF-SCREEN!**), so get close. Then he swings the mallet.
- **Cartoons don't stay down.** The first time you knock him out he falls flat with X eyes, the crowd goes wild and a **YOU WIN!** banner comes up... and he sits up, tears the banner in half (*"NOT SO FAST!"*), and gets back up for an **ENCORE** with 30% of his health, faster than ever.
- **Stagger.** Take 7% of his health off within four seconds and he sits down **dizzy**, with birds going round his head.
- **When he really goes down**, he spins like a top, falls flat, waves a little white flag, and goes up in a puff of smoke. All that's left is the bow tie. **When he wins**, he laughs and honks.
- **The reward: DOODLE.** The first time you beat him, **DOODLE, The Understudy** joins the roster for good: the little cartoon from the margin of his programs, wearing the bow tie he left behind.

### Unlockable fighters

Some fighters start **locked**. They aren't drawn into tournaments, and on the Fighters page they appear as an ink silhouette (a **? ? ?** tab) with a hint for how to earn them: things like *X wins a tournament*, *X beats Y*, or *X and Y meet in the Grand Final*. Fighters unlock **as soon as you earn them**: the ones earned by something that happens mid-fight (Somni, Zephra) unlock the instant it happens, with a **NEW CHALLENGER!** banner on screen; the ones earned by how a match ends unlock when that match ends; and the ones earned over whole tournaments unlock when the tournament ends. Each one gets a full **NEW CHALLENGER!** reveal straight after the match (or after the champion's ending). From then on they enter tournaments like everyone else (the unlock is saved in the browser).

There are twenty-eight so far (two of them secrets: they keep quiet in the menus, but their locked pages still say how to earn them):

- **SPINDLE**, a marionette who only comes down from the rafters for an audience that stays for the whole show: watch one whole tournament without skipping a match.
- **MAREN**, the lighthouse keeper from across the bay, who has been keeping score on Flaris since they were kids: watch Flaris win a tournament.
- **NULL**, the ninth seed, who lives in the gaps of the scoreboard: watch a match that's won by a hair, with the winner left on 3% health or less.
- **ZEPHRA**, the kite-maker from Highreach, who only drops in when something fast blows through the stands: watch a match where somebody lands a combo of **25 hits or more**.
- **SUMI**, the painter from the cheap seats, who has painted every tournament you've watched: watch three tournaments all the way through.
- **SOMNI**, the sleepwalker, who dozes off whenever things go quiet: **pause** a match you're watching and leave it paused for **10 seconds**.
- **HUSH**, the street mime, who has been sitting in the stands all along without making a sound: watch a Grand Final with the sound off (M mutes).
- **DUKO**, the one who was born as two, who only shows up for somebody who picks a side: **pledge** to a fighter before the bracket and watch them make it to the **Grand Final**. They unlock the moment your fighter wins their semifinal, and it counts either way in the final.
- **BRAGG** *(secret)*, the loudest man in the stands, who will tell anyone who listens that he called it: **pledge** to a fighter and watch them **win the whole tournament**. A pledge to Dimmi doesn't count.
- **TEMPO** *(secret)*, the grandmaster who watches from the expensive seats and works out every result before it happens: keep a **second** pledge like that, once BRAGG is already unlocked (again, not on Dimmi). Once is luck. Twice is a read.
- **SUPERIOR**, the hero who has been hovering over the stadium all along, waiting for someone to need saving: watch the **champion of your last tournament** (the last one you watched all the way through) get **knocked out** of the next one. Somebody up there has been waiting for a hero to fall.
- **NYX**, Cryonyx's shadow, which got up off the floor behind him one night: **pledge** to **Cryonyx** before the bracket and watch him **win the whole tournament**. Something stands up behind him while you're cheering.
- **RUMBLE**, the thunder from the lightning strike Volt outran: **pledge** to **Volt** before the bracket and watch him **win the whole tournament**. Stand him still on the podium long enough, and something that has been chasing him for years finally catches up.
- **FERN**, the first thing that grew in Grudu's valley when the river came home: **pledge** to **Grudu** before the bracket and watch him **win the whole tournament**. If the river ever comes home, something down there is going to wake up.
- **VESPER**, the voice that sang back to Echo from furthest away: **pledge** to **Echo** before the bracket and watch her **win the whole tournament**. If she ever sings for the whole world, somebody a long way off is going to sing back.
- **TECHMASTER**, the signal thief who has been hijacking the broadcast for years: **pledge** to **Rucket** before the bracket and watch him **win the whole tournament**. If he ever celebrates by firing everything he owns into the air at once, every screen in the stadium is going down, and something else is going to come back on.
- **SHUTTER**, the press photographer who has spent eleven years trying to get one clear photo of Sikle: **pledge** to **Sikle** before the bracket and watch him **win the whole tournament**. If he ever stands still on that podium, she'll get it.
- **ASTER**, the constellation Orbit fell out of: **pledge** to **Orbit** before the bracket and watch them **win the whole tournament**. If Orbit ever switches off the city lights and gets everybody to look up, something up there is going to look back down.
- **QUEENIE**, the Lady from the Find the Lady table in the back room where Dimmi grew up: **pledge** to **Dimmi** before the bracket and watch him **win the whole tournament**. If he ever buys that room and changes the rules, the Lady is going to walk out of the dealer's sleeve.
- **BIRERT**, the 3D model NULL built for the ninth slot: **pledge** to **NULL** before the bracket and watch him **win the whole tournament**. Once NULL is saved for good, there's room in the ninth slot for one more, and he's been following a tutorial.
- **MIO**, the kid Juko lifted onto the curb when he stopped the world for five seconds: **pledge** to **Juko** before the bracket and watch him **win the whole tournament**. If he ever gets his five seconds back, she wants to give him the next one, and the one after that.
- **DIGBY**, the gravekeeper whose graves Marrow keeps emptying: **pledge** to **Marrow** before the bracket and watch him **win the whole tournament**. Once Marrow has the whole world's army behind him, somebody has to come and put them back to bed.
- **MANO**, the fan from the front row who ended up wearing THE BEARER's gloves: **beat THE BEARER** in a boss battle (BOSSES on the title screen). His NEW CHALLENGER! reveal plays straight after the boss goes down.
- **PIPER**, the busker whose tune THE COIL still answers: **beat THE COIL** in a boss battle. 
- **DOODLE**, the cartoon from the margin of CARTOON's show programs: **beat CARTOON**, the final boss, in a boss battle. Mano, Piper and Doodle are the only three you earn outside a tournament.
- **TETRA**, the girl with a little of every element, who took lessons from all four of the elemental fighters without telling any of them: in **PLAY** mode, win a **HARD** tournament as **Flaris**, as **Cryonyx**, as **Volt** and as **Grudu** (four separate wins, any order; each one's hard-clear star counts). Her locked page shows how many of the four you've done.
- **ENTROPY**, the noise in the replays that nobody can explain: in **PLAY** mode, win a **CHAOS RUN** on **HARD** (the 乱 tile on the fighter select screen: a different random fighter every match). While he's locked, the CHAOS tile hints that something is listening.
- **CHEF**, who ran the busiest kitchen in the valley and has closed it for the tournament: in **PLAY** mode, win a **HARD** tournament as each of his kitchen brigade, **Flaris**, **Sikle**, **Ringo** and **Kari** (four separate wins, any order; each one's hard-clear star counts). His locked page shows how many of the four you've done.

**Skipping forfeits unlocks.** Skipping any match in a tournament, from the bracket or from the pause menu, stamps that match with a small red cancel mark on the bracket. Nothing more can be unlocked for the rest of that tournament (anything already unlocked stays unlocked), and its results don't count towards lifetime stats (titles won, wins, and so on). The SKIP button warns you before the first skip. Quitting a tournament also throws away anything it would have unlocked.

**Basic attacks** all share one look: each swing leaves a smooth smear (ink rim, the fighter's colour and a hot white core) that tapers to a point. While the limb or blade moves fast it sheds a bit of its element: flames, frost glints, crackling arcs, pebbles, sound rings, gold motes, sand, ink flecks, crimson petals, wind streaks, drops of wet ink or little dream stars. A blow that lands bursts out along the direction it sends the foe, with a shock crescent and speed streaks. The last hit of a string glints as it winds up and lands with a bigger wave and a ring of ink speed lines. A blow caught on a guard flashes a shield arc in the defender's colour.

Menus work with the keyboard (arrows + Enter, Esc to go back), the mouse, or touch. M mutes the sound.

### Fight dialogue

The stickmen talk to each other, in speech bubbles over their heads. They don't talk all the time: a few lines per match, at moments that matter.

- **Before the fight**, after the entrances, the two fighters trade words. Every one of the 903 possible matchups has its own exchange (Flaris and Cryonyx are fire and ice, Rucket keeps trying to rename Juko's spirit, Marrow fusses over everybody's posture, Maren has been keeping score on Flaris since they were kids, Sumi has painted everyone from the back row, Reva never stops talking, Hush never starts, Robyn and Ringo used to work the same fairgrounds (he still owes her a candyfloss), and nobody can get Somni to wake up...), and a second exchange comes up **mid-fight** in a lull.
- When someone gets **knocked down**, the one standing gets a word in, and the reply depends on who they said it to.
- Surviving an **ultimate** gets a reaction. The **winner** gets the last word.
- In the **semifinal** and the **Grand Final** they know what's at stake: each says what they're fighting for (a cold village, a sister asleep in the ice, a dry valley, freedom from an Order, a rematch across a bay, a ninth slot in the bracket...), and at low health they make a **last stand** on it.

Words change the fight. A line can leave a fighter in a **mood** for a few seconds (shown under their health bar):

| Mood | Effect |
|---|---|
| **ENRAGED** | hits 15% harder, but takes 10% more damage and blocks far less |
| **FOCUSED** | takes 12% less damage, reacts faster and blocks more |
| **RATTLED** | hits 12% softer, takes 10% more damage, reacts slower |
| **RESOLVE** | the last stand at 30% health: hits harder, takes 20% less damage. Sometimes in early rounds, likely in the semifinal, always in the Grand Final |

How a taunt lands depends on who hears it: hot-heads (Flaris, Volt, Rucket, Keni, Echo, Maren, Solis, Reva, Robyn, Bragg, Rumble, Shutter, Chroma, Mio) get **enraged**, calm fighters (Cryonyx, Shin, Juko, Grudu, Orbit, Sikle, Zephra, Kari, Marrow, Valkyan, Ringo, Tempo, Superior, Nyx, Vesper, TechMaster, Aster, Queenie, Birert, Digby) shrug it off and get **focused**, Dimmi flips a coin, NULL, Sumi, Hush and Fern just get **rattled**, Duko takes taunts in turns (one half gets **enraged**, the next one only **focused**), and taunting Spindle, Somni or Giz backfires: their answer leaves *you* **rattled**. Some matchup exchanges set a mood before the first punch. Pressing Enter during the pre-fight talk skips it (the moods still apply).

## The arena

Every fight happens on **The Plane**: a paper world with one black line for the ground, so the fighters and their powers are what you see. Pale monoliths, slabs and posts sit on three parallax layers behind the fight, and the floor has faint perspective lines, so the stage has depth without getting busy. (Big sound attacks make the ground line itself ripple like a waveform.)

### Stage terrain

**STAGE TERRAIN** (on by default; switch it off in **Settings** for the classic flat stage) turns the Plane into a bigger, rougher place to fight:

- **It never ends.** There are no walls: the plane runs on forever both ways and new terrain is laid out ahead of the fight as it moves. The camera keeps both fighters in shot, so a fighter running away is held at the edge of the screen like they would be at a wall.
- **Platforms.** Floating stone slabs, stepping stones up to higher ledges, and stone gates you can stand on top of, drawn in the same pale stone as the monoliths in the background, with the black ground line along every top you can stand on. Fighters jump up through them from below and drop back down through them. The fighters use them: they climb after a foe who went up, drop down after one below, and don't swing at someone on another level they can't reach.
- **Props that break.** Wooden crates (some stacked), stone blocks and tall pillars stand around the floor. You can stand on any of them, and blows, projectiles and fighters break them: send someone flying into one and they **CRASH!** through it (it hurts a little, and counts as the other fighter's damage), slam them down onto one and they go straight through. A broken pillar topples over and leaves a jagged stump.
- **Kills still happen on the floor.** When a finishing blow lands, whatever the fighters are standing on gives way, so every kill animation and Grand Final finale plays out on the ground as usual.

When two **weapon** fighters (Cryonyx's katana, Sikle's knives, Orbit's staff) swing into each other at the same moment, they go into a **BLADE LOCK**: the camera closes in while they push and trade blows, then one breaks through (the healthier fighter is more likely to win it).

## Adding a new stickman

1. Copy one of the existing files in `js/fighters/` (for example `flaris.js`) to `js/fighters/<name>.js`.
2. Change the definition object: `id`, `name`, `title`, `kanji`, `element`, `style` (the flat body colours `color` / `colorBack`), `colors` (UI colours), `stats`, `combo`, the five `abilities` (each has `name`, `cd`, `desc`, `icon`, `ai`, `start`, `update`), the `ultimate` and the poses.
   A new element can register its hit/jump effects in `SL.Elements` (see the top of `volt.js` or `grudu.js`). Optional tuning: `dash` (`speed`, `dur`, `cd`, `air`), `stats.toughness` (damage taken multiplier), `ai.dashRate`, `ai.antiProj`, `ai.counter` and `ai.aa` (an anti-air ability). An ability's `ai` can tag it `setup: true` (a buff, trap or summon: fine to use while the foe is down), `stance: true` (a counter or reflect stance: CPU foes back off instead of hitting into it) or `gb: true` (gets through a guard: used on a turtling foe). Hits can carry `res` (Resonance), `bleed` (cuts), `daze`, `float` and `crush` (seconds). Set `weapon` (plus a `poses.lock` pose) for blade locks, `stats.jumps` for extra air jumps, `bouncy: true` to spring off hard landings, and `ai.poke: [min, max]` for ranged fighters who shoot with their basic attack; an ability can intercept incoming hits with `onHitTaken` (see Echo Chamber in `echo.js`). `def.onDealHit(f, foe, hit, dmg, m)` runs whenever the fighter lands a hit, and `f.dmgMult` scales all their damage (Dimmi's chips use both). `m.startTimeStop(f, seconds)` / `m.endTimeStop()` stop time for everyone but `f` (see Juko). An ability with `warn: { t, range, block, jump, interrupt }` has a **tell**: until it has run for `t` seconds, a CPU opponent within `range` sees it coming and answers it (`block`: may guard it, `jump`: may hop it, `interrupt`: may rush in and hit first; otherwise they back off). `def.altHurt(f)` can return a second hurtbox `{ x, y, hw, hh }` (Juko's spirit): blows that land there hit the fighter, with `f.hitAlt` set while `onHurt` runs. `def.onHurt(f, src, hit, dmg, m)` runs when the fighter is hit and `def.parry(f, hit, src, m, x, y)` can turn a hit aside (return `'block'`) before it lands (see Shin). `f.takeMult` scales damage taken (Marrow's Calcify), `f.spdMult` scales speed (Shin's Flow), `f.sealed` (seconds) blocks abilities, and `f.blind` (seconds) **blinds** a fighter: they can't guard, and their AI reacts slowly and aims at `f.blindX` instead of the foe (see Solis). `def.fly = { y }` makes a fighter **airborne** (they hover at `f.hoverY`, which their AI can move; abilities with `hover: true` keep them up; see `valkyan.js`), `f.mire` (seconds) leaves a fighter stuck in sand, an ability can take full control of the foe's body by putting them in the `'strung'` state and setting their position and pose itself (see Dance For Me in `spindle.js`), and `ai.think(ai, f, foe, info)` lets a fighter's AI make its own decisions first each turn (return `true` to take the turn; see Valkyan and Keni). Combo hits get their smear from `trail` (`handF`, `handB`, `hands`, `footF`, `footB`, `feet` or `blade`) during `trailT: [from, to]`, drawn in `trailRGB`. Their impacts, element shedding and finisher glint come from `js/attackfx.js` (`SL.AtkFX`); a new element can add its swing flavour to `SL.AtkFX.SHED`.
3. It registers itself with `SL.Roster.push(DEF)`. Add a `<script>` tag for it in `index.html`, under the other fighters.
4. Optional: add a kill animation and Grand Final finale to `js/kills.js` (`SL.Kills.<id> = { kill, finale }`, each an `update(k, dt, m)` that returns true when done).
5. Optional: add an ending in `js/endings/<name>-ending.js`. It's a list of cinematic shots played by `SL.Cutscene` (see the existing endings).
6. Optional: give them a voice in `js/talk-lines.js`: a `temper` (`hot`, `cool`, `soft`, `dread`, `luck` or `split`), their taunts, replies, last stands, stakes and win lines (by round: `QF`, `SF`, `GF`), and a `P(...)` exchange against each other fighter. Without lines they still say a generic word or two.

7. Optional: make them **unlockable** by adding an `unlock` block to the definition:
   ```js
   unlock: {
     hint: 'Have Juko beat Valkyan in the Grand Final',   // shown on the locked page (secret: true marks a hidden fighter, but the hint still shows)
     when: SL.Unlocks.when.beat('juko', 'valkyan', { final: true }),
   },
   ```
   Ready-made conditions in `SL.Unlocks.when`:
   - `champion(x)`
   - `beat(x, y?, { round, final, perfect })`
   - `dominate(x, hp)`: win with at least `hp` (0 to 1) of health left
   - `finalists(x, y)`
   - `titles(x, n)`: x has won n tournaments in total
   - `tourneys(n)`
   - `betWins()`: the fighter you bet on wins the tournament; `betFinal()`: your bet makes the Grand Final; `betsWon(n)`: n bets won in total; `after(x, cond)`: `cond`, but only once fighter `x` was unlocked before the match that meets it
   - `any(...)` and `all(...)` to combine them

   `when` can also be any `(ev, stats) => boolean`. `ev` is a watched match (`{ type: 'match', winner, loser, round, semi, final, perfect, hp, time, clock, bet, had }`, where `clock` is what the match clock showed at the KO and `bet` is the id of the fighter the player bet on, or `null`, and `had` lists the fighters already unlocked when the match ended) or the finished tournament (`{ type: 'tourney', champion, runnerUp, entrants, matches, bet }`). `stats` holds the saved totals from clean tournaments. For testing, `SL.Unlocks.reset()` forgets every unlock, and `SL.Unlocks.give(id)` grants one.

The tournament draw, HUD, AI, Fighters page and Endings gallery all pick up new fighters automatically.

## Project layout

```
index.html            entry point (loads the scripts in order)
js/core/              engine: math, audio synth, settings, menu input, particles, stickman skeleton, camera, painting helpers
js/arenas.js          the stage: a plain plane with a black ground line
js/terrain.js         stage terrain (a Settings toggle): platforms, breakable props, the endless stage
js/fighter.js         fighter physics, states, hit reactions, statuses, projectiles
js/attackfx.js        basic-attack effects: element shedding off swings, impacts, finisher glint, guard sparks
js/ai.js              CPU brain that fights every match
js/player.js          play mode: keyboard controls for the fighter you play, and the controls card
js/match.js           a single fight: hit-stop, impact frames, ultimate cinematics, kill animations, camera, HUD
js/kills.js           every fighter's kill animation and Grand Final finale
js/talk.js            fight dialogue: speech bubbles, when the fighters talk, and moods
js/talk-lines.js      what every stickman says, and every matchup's exchanges
js/fighters/          one file per stickman
js/cutscene.js        ending player + cinematic drawing helpers
js/endings/           one ending per stickman
js/tournament.js      auto-built bracket (byes, simulation) and drawing
js/skins.js           play-mode rewards: champion skins and marks of completion
js/skin-designs.js    the hand-made champion skins
js/unlocks.js         unlockable fighters: conditions, per-tournament tracking (skips forfeit), bets, saved unlocks and stats
js/scenes.js          title, pledge screen, play-mode fighter select, boss select, bracket, VS splash, endings gallery, fighters page, game flow
js/bosses.js          boss battles: the boss list (one per 5 skins), saved wins, shared boss plumbing, and THE BEARER with its stage
js/bosses-coil.js     THE COIL, the serpent under the floor, and its stage
js/bosses-owner.js    CARTOON (The Owner), the final boss, a cartoon with toon force, and his stage (the Main Stage)
js/main.js            boot, scaling, fixed-step loop
```

All visuals are drawn in code and all sound effects are synthesized live with the Web Audio API (there is no music), so there are no asset files to load.
