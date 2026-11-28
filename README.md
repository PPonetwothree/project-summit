# Project Summit: The Climb Within

A small pixel-art adventure in one HTML file. No build step, no dependencies. Saves go to the player's browser (`localStorage`).

## Layout

- `public/index.html` is the whole game.
- `public/404.html` and `public/favicon.svg` are for hosting.
- `netlify.toml` tells Netlify to publish `public/` as-is, plus security and cache headers.

## Run locally

Open `public/index.html` in a browser, or serve the folder:

```
npx serve public
```

## Deploy to Netlify

Pick one:

1. **Drag and drop:** go to app.netlify.com/drop and drop the `public` folder.
2. **CLI:** `npx netlify-cli deploy --prod` from this folder (it reads `netlify.toml`).
3. **Git:** push this folder to GitHub/GitLab, then "Add new site → Import from Git" in Netlify. Leave the build command empty; the publish directory comes from `netlify.toml`.

## Controls

- Keyboard: WASD / arrows to move, Shift to run, E or Space to interact, J journal, I pack, Esc pause.
- Touch (phones/tablets): on-screen arrow pad, A interact, B back/pause, RUN toggle, JRNL journal.
