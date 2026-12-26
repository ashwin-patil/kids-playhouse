# Kids learning games

Small educational games for young children. Each game is its own installable web app that works offline, with no ads, accounts or tracking.

| Game | Ages | Folder |
|---|---|---|
| Chess Friends | 5-6 | `games/chess-friends` |
| Chess Friends Quest | 5-7 | `games/chess-quest` |
| Bamboo Beats (8-note tongue drum) | 4-8 | `games/bamboo-beats` |
| Story Safari (reading for children who already read short paragraphs) | 5-8 | `games/story-safari` |

## Run it

You need Node 20 or newer. There is nothing to install.

```powershell
npm run dev      # http://localhost:8080, rebuilds when you save
npm test         # chess rules, puzzle bank, mazes, offline files
npm run build    # writes dist/
```

## Add a game

```powershell
npm run new -- word-garden "Word Garden"
```

This makes a small working game in `games/word-garden`. Then:

1. Edit `game.json` (name, description, ages, colours).
2. Draw `icon.svg`, keeping the art inside the middle 80%, and make the PNGs:
   `npm install --no-save sharp`, then `npm run icons -- word-garden`.
3. Build the game in `index.html` and `app.js`.

The build adds the manifest, icons, offline cache and home page card for you.

## Layout

```
games/<id>/        one game: index.html, its scripts, game.json, icon.svg, icons/
shared/chess/      chess rules, board and characters used by both chess games
shared/fonts/      Fredoka and Andika (open licences included)
shared/pwa/        the offline cache and its loader
site/              home page, 404 page and security headers
scripts/           build, dev server, new game, icons
templates/game/    what "npm run new" copies
tests/             run by npm test
tools/             browser playthroughs, and the maker of the Chess Quest puzzle bank
```

A page uses shared code with a path such as `shared/chess/engine.js`. The build copies that shared folder into the game, so every folder in `dist/` stands alone.

## Deploy to Cloudflare

The games are live at **https://kidplay.pages.dev** (Cloudflare Pages, project `kidplay`).

```powershell
npx wrangler@4 login     # first time only
npm run deploy           # builds, then updates the live site
```

The project was made by direct upload, so it is not linked to GitHub: pushing code does not deploy it.

Games then live at addresses such as `/chess-friends/` and `/bamboo-beats/`, and each installs separately. Keep a game's folder name once people have installed it: the address is the app's identity.

## Good to know

- **Progress is saved on each device**, in the browser. It does not sync between devices, and clearing site data erases it.
- **Changing the domain starts everyone from zero**, so pick the final domain before sharing links.
- **Updates**: a changed game downloads in the background and shows the next time it is opened.
- **Microphone**: only Bamboo Beats uses it, to hear a real drum, and only after a grown-up allows it. Sound is analysed on the device and never recorded or sent. It needs https (or localhost).
- **Read-aloud** uses the voices built into the device, so it sounds different on each one.
