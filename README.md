# Stick Legends: Tournament of Elements

A 2D stickman tournament **simulation** that runs in the browser. You don't play: you watch. Every fighter in the game is entered into an automatically drawn bracket, the CPU stickmen fight it out with their elemental powers, and the champion gets an animated ending showing what happens to them afterwards.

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
| Style | Hot-blooded rushdown brawler | Silent katana zoner |
| Ability 1 | **Ember Volley**: a fan of three burning fireballs (works in the air) | **Frost Shards**: rapid icicle volley that chills |
| Ability 2 | **Phoenix Rush**: blazing dash that leaves fire on the ground, then a rising knee | **Glacial Rupture**: a wave of ice spikes tears along the ground |
| Ability 3 | **Inferno Pillar**: a telegraphed column of fire erupts beneath the foe | **Cryo Prison**: homing orb that freezes the foe solid (hit the ice to SHATTER it) |
| Ability 4 | **Blazing Cyclone**: armored spinning fire tornado that pulls foes in | **Mirror Step**: exploding ice clone, then teleport behind the foe for a rising iaido slash |
| Ability 5 | **Meteor Crash**: leap, aim and dive down like a meteor | **Hailstorm Requiem**: a storm cloud follows the foe and rains icicles |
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

Element effects: fire **burns**, ice **chills** and **freezes** (a frozen fighter **shatters** for bonus damage when hit), lightning **shocks** (slower movement, longer stuns, small damage ticks), earth **petrifies** (shatters like ice) and **crushes guards** (long blockstun), sound builds **Resonance** (pink rings round the head, passes through guards), and blades make the foe **bleed** (red cuts that tick damage, stacking up to 6).

A fighter's **ultimate awakens once they're at 50% HP or lower, and it can only be used once per match.**

## How it works

- **Start Tournament** builds a bracket from every stickman in the game, in random order. The bracket grows to the next power of two, and when the roster doesn't fill it, some fighters get a **BYE** into the next round. With the current six fighters it's an 8-slot bracket: two fighters get a BYE past the quarterfinals.
- Before each match, choose **WATCH** to see the fight or **SKIP** to have the result decided instantly. You can also pause mid-fight (Esc, P or the ❚❚ button) and skip from there.
- The champion's ending plays after the Grand Final and is saved to the **Endings** gallery.
- **Settings** has three display toggles (saved in the browser): hide the **ability icons and cooldowns** under the health bars, the **move names** that pop up over fighters' heads, and the **CLASH!** text.
- **Fighters** shows how the tournament works plus each stickman's bio, abilities and ultimate.

Menus work with the keyboard (arrows + Enter, Esc to go back), the mouse, or touch. M mutes the sound.

## The arena

Every fight happens on **The Plane**: an empty paper world with one black line for the ground, so the fighters and their powers are all you see. (Big sound attacks make the ground line itself ripple like a waveform.)

## Adding a new stickman

1. Copy one of the existing files in `js/fighters/` (for example `flaris.js`) to `js/fighters/<name>.js`.
2. Change the definition object: `id`, `name`, `title`, `kanji`, `element`, `style` (the flat body colours `color` / `colorBack`), `colors` (UI colours), `stats`, `combo`, the five `abilities` (each has `name`, `cd`, `desc`, `icon`, `ai`, `start`, `update`), the `ultimate` and the poses.
   A new element can register its hit/jump effects in `SL.Elements` (see the top of `volt.js` or `grudu.js`). Optional tuning: `dash` (`speed`, `dur`, `cd`, `air`), `stats.toughness` (damage taken multiplier), `ai.dashRate`, `ai.antiProj` and `ai.counter`. Hits can carry `res` (Resonance), `bleed` (cuts) and `daze`; an ability can intercept incoming hits with `onHitTaken` (see Echo Chamber in `echo.js`).
3. It registers itself with `SL.Roster.push(DEF)`. Add a `<script>` tag for it in `index.html`, under the other fighters.
4. Optional: add an ending in `js/endings/<name>-ending.js`. It's a list of cinematic shots played by `SL.Cutscene` (see the existing endings).

The tournament bracket, HUD, AI and Fighters page all pick up new fighters automatically.

## Project layout

```
index.html            entry point (loads the scripts in order)
js/core/              engine: math, audio synth, settings, menu input, particles, stickman skeleton, camera, painting helpers
js/arenas.js          the stage: a plain plane with a black ground line
js/fighter.js         fighter physics, states, hit reactions, statuses, projectiles
js/ai.js              CPU brain that fights every match
js/match.js           a single fight: hit-stop, impact frames, ultimate cinematics, camera, HUD
js/fighters/          one file per stickman
js/cutscene.js        ending player + cinematic drawing helpers
js/endings/           one ending per stickman
js/tournament.js      auto-built bracket (byes, simulation) and drawing
js/scenes.js          title, bracket, VS splash, endings gallery, fighters page, game flow
js/main.js            boot, scaling, fixed-step loop
```

All visuals are drawn in code and all sound effects and music are synthesized live with the Web Audio API, so there are no asset files to load.
