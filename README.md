# Stick Legends: Tournament of Elements

An anime-style 2D stickman fighting game that runs in the browser. Elemental fighters battle through a tournament bracket, and the champion gets an animated ending showing what happens to them afterwards.

There's no build step, no dependencies and no server code. It's plain HTML5 canvas and JavaScript, so it runs on **GitHub Pages** as-is.

## Play it on GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*. Pick the branch and the **/ (root)** folder, then save.
4. After a minute the game is live at `https://<your-user>.github.io/<repo-name>/`.

To play locally, open `index.html` in a browser, or run any static server in the folder (for example `python3 -m http.server`).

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

The **ultimate unlocks once you're at 50% HP or lower, and you can only use it once per match.**

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | A / D or ← / → | ◀ ▶ |
| Jump (double jump) | W / ↑ | ▲ |
| Block (ground) / fast-fall (air) | S / ↓ | ▼ |
| Drop through a platform | ↓ + Jump | ▼ + ▲ |
| Attack (3-hit combo, air attack) | J or Z | ATK |
| Dash (brief invincibility) | Shift or X | DASH |
| Abilities 1–5 | K L U I O or 1–5 | 1–5 |
| Ultimate | Space | ULT |
| Pause | Esc or P | ❚❚ button |
| Mute | M | speaker icon |

## Modes

- **Tournament**: pick a fighter and difficulty, then fight through the bracket. Win the Grand Final to see your fighter's ending. Any real fighter who becomes champion gets their ending, which is saved to the **Endings** gallery.
- **Quick Battle**: one fight against the CPU on any arena.
- **Watch AI Battle**: two CPUs in a flashy exhibition match.

While the roster is small, empty bracket slots are filled with **Shadow** mirror versions of the fighters. Once you add more fighters they fill the bracket instead.

## Arenas

- **Sky Colosseum**: floating stadium above the clouds. The crowd reacts to big hits. The Grand Final is always fought here.
- **Crimson Caldera**: an erupting volcano with lava glow and falling ash.
- **Glacier Sanctum**: an ice cathedral under the aurora, with a reflective floor.

## Adding a new stickman

1. Copy `js/fighters/flaris.js` or `js/fighters/cryonyx.js` to `js/fighters/<name>.js`.
2. Change the definition object: `id`, `name`, `title`, `kanji`, `element`, `style` (colours), `stats`, `combo`, the five `abilities` (each has `name`, `cd`, `desc`, `icon`, `ai`, `start`, `update`), the `ultimate` and the poses.
3. It registers itself with `SL.Roster.push(DEF)`. Add a `<script>` tag for it in `index.html`, under the other fighters.
4. Optional: add an ending in `js/endings/<name>-ending.js`. It's a list of cinematic shots played by `SL.Cutscene` (see the two existing endings).

The bracket, character select, HUD, AI and move list all pick up new fighters automatically.

## Project layout

```
index.html            entry point (loads the scripts in order)
js/core/              engine: math, audio synth, input, particles, stickman skeleton, camera, painting helpers
js/arenas.js          the three stages (parallax backgrounds, platforms, ambience)
js/fighter.js         fighter physics, states, hit reactions, statuses, projectiles
js/ai.js              CPU brain (easy / normal / hard / showcase)
js/match.js           a single fight: hit-stop, impact frames, ultimate cinematics, camera, HUD
js/fighters/          one file per stickman
js/cutscene.js        ending player + cinematic drawing helpers
js/endings/           one ending per stickman
js/tournament.js      bracket logic and drawing
js/scenes.js          title, select, bracket, VS splash, gallery, how-to, game flow
js/main.js            boot, scaling, fixed-step loop
```

All visuals are drawn in code and all sound effects and music are synthesized live with the Web Audio API, so there are no asset files to load.
