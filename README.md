# Project Summit: The Climb Within

A small pixel-art adventure that teaches the ideas in Swami Vivekananda's *Personality Development* by having you live them on a mountain climb. Plain HTML and JavaScript: no build step, no dependencies. Saves go to the player's browser (`localStorage`).

See [docs/ROADMAP.md](docs/ROADMAP.md) for the level plan and phases.

## Layout

- `public/index.html`: the page, styles and touch controls.
- `public/js/core.js`: shared engine pieces: constants, storage and save migration, audio, registries, dialogue, understanding checks.
- `public/js/levels/*.js`: one file per region (valley, forest, pass, lake, terraces, ridge, summit). Each calls `defineLevel()` with its maps, quests, people, scripts, art, Teaching pages (`wisdom`) and questions (`check`).
- `public/js/ui.js`: menus, settings, credits, journal (including the Wisdom tab), travel.
- `public/js/game.js`: update, render, input (keyboard, touch, gamepad), boot.
- `tests/playthrough.js`: headless playthrough of the whole climb.
- `netlify.toml`: publishes `public/` as-is, with security and cache headers.

Scripts load in order (see `index.html`): core, levels in climb order, ui, game. They are classic scripts sharing one global scope.

### Adding a level

1. Create `public/js/levels/<name>.js` and call `defineLevel({...})` (see `forest.js` for a full example: map hooks, tile art, wisps, Teaching pages, questions).
2. Add its `<script>` tag in `index.html` after the previous level.
3. Link it in: an exit from the previous region, its `travel` entry, and `exits.up / down` for the compass. Tile characters are shared by all levels: pick unused ones (a clash is reported at load).
4. Extend `tests/playthrough.js` and run it.

## Run and test locally

Open `public/index.html` in a browser, or serve the folder:

```
npx serve public
```

Run the headless playthrough (Node 18+):

```
node tests/playthrough.js
```

## Deploy to Netlify

1. **Git:** in Netlify, "Add new site → Import from Git", pick this repo. Leave the build command empty; `netlify.toml` sets the publish folder. Every push to `main` redeploys.
2. **Drag and drop:** drop the `public` folder on app.netlify.com/drop.
3. **CLI:** `npx netlify-cli deploy --prod`.

## Controls

- Keyboard: WASD / arrows to move, Shift to run (tighten the reins while driving, brace against the wind on the ridge), E or Space to interact, J journal, I pack, Esc pause.
- Touch: on-screen arrow pad, A interact, B back/pause, RUN toggle (reins while driving), JRNL journal.
- Gamepad: d-pad or left stick to move, A interact, B or Start pause/back, X / RB / RT run (and brace), Y journal.
- At the Ledge of One Point: press the arrow pointing toward a thought to let it go; Esc stands up.
- Settings: music, sound, text speed, text size (Normal / Large / Largest) and motion (Full / Reduced; starts from the system's reduced-motion setting).

After the summit you can begin the climb again (New Game+): the journal, Wisdom pages and summit count are kept.

## Source and credits

Ideas are taught in our own words. Quotes are Swami Vivekananda's own, with references to *The Complete Works of Swami Vivekananda* (CW, volume and page). The source book (Advaita Ashrama) is copyrighted and is not included in this repository.

Colour palette: Sweetie 16 by GrafxKid. All sound is synthesized in the browser. The in-game Credits screen (main menu) carries the same attribution.
