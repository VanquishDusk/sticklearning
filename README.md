# Stick Legends: Tournament of Elements

A 2D stickman tournament **simulation** that runs in the browser. You don't play: you watch. Every fighter in the game is entered into an automatically drawn bracket, the CPU stickmen fight it out with their elemental powers, and the champion gets an animated ending showing what happens to them afterwards.

It's drawn in a minimalist, old-school flash-stickman style: flat-coloured stick figures with round heads, light paper backgrounds with simple line art, and flat comic-style effects.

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

A fighter's **ultimate awakens once they're at 50% HP or lower, and it can only be used once per match.**

## How it works

- **Start Tournament** builds a bracket from every stickman in the game, in random order. The bracket grows to the next power of two, and when the roster doesn't fill it, some fighters get a **BYE** into the next round. With the current two fighters it's a single Grand Final.
- Before each match, choose **WATCH** to see the fight or **SKIP** to have the result decided instantly. You can also pause mid-fight (Esc, P or the ❚❚ button) and skip from there.
- The champion's ending plays after the Grand Final and is saved to the **Endings** gallery.
- **Fighters** shows how the tournament works plus each stickman's bio, abilities and ultimate.

Menus work with the keyboard (arrows + Enter, Esc to go back), the mouse, or touch. M mutes the sound.

## Arenas

- **Sky Colosseum**: an open-air stadium packed with a crowd of tiny stickmen who cheer at big hits. The Grand Final is always fought here.
- **Crimson Caldera**: an erupting volcano, lava streams and a cracked, glowing floor.
- **Glacier Sanctum**: crystal spires and snowy peaks under a soft aurora.

## Adding a new stickman

1. Copy `js/fighters/flaris.js` or `js/fighters/cryonyx.js` to `js/fighters/<name>.js`.
2. Change the definition object: `id`, `name`, `title`, `kanji`, `element`, `style` (the flat body colours `color` / `colorBack`), `colors` (UI colours), `stats`, `combo`, the five `abilities` (each has `name`, `cd`, `desc`, `icon`, `ai`, `start`, `update`), the `ultimate` and the poses.
3. It registers itself with `SL.Roster.push(DEF)`. Add a `<script>` tag for it in `index.html`, under the other fighters.
4. Optional: add an ending in `js/endings/<name>-ending.js`. It's a list of cinematic shots played by `SL.Cutscene` (see the two existing endings).

The tournament bracket, HUD, AI and Fighters page all pick up new fighters automatically.

## Project layout

```
index.html            entry point (loads the scripts in order)
js/core/              engine: math, audio synth, menu input, particles, stickman skeleton, camera, painting helpers
js/arenas.js          the three stages (parallax backgrounds, platforms, ambience)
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
