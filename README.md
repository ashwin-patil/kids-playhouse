<p align="center"><a href="https://kids-playhouse.pages.dev"><img src="docs/banner.png" alt="Kids PlayHouse: small learning games for curious kids" width="100%"></a></p>

<p align="center">
<a href="https://kids-playhouse.pages.dev"><img src="https://img.shields.io/badge/play-kids--playhouse.pages.dev-EE5A3A?style=for-the-badge" alt="Play at kids-playhouse.pages.dev"></a>
<img src="https://img.shields.io/badge/ages-4_to_8-FFC93C?style=for-the-badge" alt="Ages 4 to 8">
<img src="https://img.shields.io/badge/works-offline-34B6C6?style=for-the-badge" alt="Works offline">
<img src="https://img.shields.io/badge/ads_and_tracking-none-1F6B4A?style=for-the-badge" alt="No ads or tracking">
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-5A1F55?style=for-the-badge" alt="MIT license"></a>
</p>

Kids PlayHouse is a small house of learning games for young children, with a new room for every game. They teach chess, music and reading through stories, puzzles, stickers and a daily surprise. Each game is its own web app that installs on a tablet or phone and works offline, with no ads, accounts or tracking.

**[Play now at kids-playhouse.pages.dev](https://kids-playhouse.pages.dev)**

## Watch the film

Why a dad builds these games, how they were made, and a look at real play in each one (under 3 minutes, with sound).

https://github.com/user-attachments/assets/556a8456-2e18-4a61-bb70-a107c86b8ac2

## The games

<table>
<tr>
<td width="50%" valign="top"><a href="https://kids-playhouse.pages.dev/chess-friends/"><img src="docs/chess-friends.png" alt="Chess Friends: a map of islands with smiling chess pieces"></a><h3><img src="games/chess-friends/icons/icon-192.png" width="32" alt=""> Chess Friends</h3>Ages 5-6. Meet the pieces, trace how they move and learn to capture, defend and attack, one island at a time.</td>
<td width="50%" valign="top"><a href="https://kids-playhouse.pages.dev/chess-quest/"><img src="docs/chess-quest.png" alt="Chess Friends Quest: a branching trail of puzzles to rescue a friend"></a><h3><img src="games/chess-quest/icons/icon-192.png" width="32" alt=""> Chess Friends Quest</h3>Ages 5-7. For children who know the moves: spot patterns, solve mazes and choose a path to rescue a friend.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://kids-playhouse.pages.dev/bamboo-beats/"><img src="docs/bamboo-beats.png" alt="Bamboo Beats: a round drum with eight numbered notes"></a><h3><img src="games/bamboo-beats/icons/icon-192.png" width="32" alt=""> Bamboo Beats</h3>Ages 4-8. Learn an 8-note tongue drum, from the first tap to rhymes and whole songs. Play on the screen or on a real drum.</td>
<td width="50%" valign="top"><a href="https://kids-playhouse.pages.dev/story-safari/"><img src="docs/story-safari.png" alt="Story Safari: ninja animals at a fork in the path, with two choices"></a><h3><img src="games/story-safari/icons/icon-192.png" width="32" alt=""> Story Safari</h3>Ages 5-8. For children who already read short paragraphs: ten original stories, written clue puzzles, trivia with true facts, new words and books of their own.</td>
</tr>
</table>

### Bigger adventures

<table><tr>
<td width="120"><a href="https://squarelark.pages.dev/"><img src="site/links/squarelark.png" width="96" alt="Squarelark"></a></td>
<td><b><a href="https://squarelark.pages.dev/">Squarelark</a></b><br>A bigger chess journey, with 15 worlds, a winding map and castle rewards. It has its own site and <a href="https://github.com/ashwin-patil/Squarelark">its own repository</a>; the home page links to it.</td>
</tr></table>

## Put it on an iPad

1. Open [kids-playhouse.pages.dev](https://kids-playhouse.pages.dev) in Safari and tap a game.
2. Tap **Share**, then **Add to Home Screen**.
3. Open it once from the new icon while online. After that it works offline.

Each game gets its own icon. Progress stays on that device.

**Before you remove a game or change tablets,** open **Me > For grown-ups** in each game and tap **Save a backup**. After installing again, tap **I have a backup** on the first screen and choose that file. Each game has its own file.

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

1. Edit `game.json` (name, description, ages, colors).
2. Draw `icon.svg`, keeping the art inside the middle 80%, and make the PNGs:
   `npm install --no-save sharp`, then `npm run icons -- word-garden`.
3. Build the game in `index.html` and `app.js`.

The build adds the manifest, icons, offline cache and home page card for you.

To link a bigger game that has its own site, add it to `site/links/links.json` and put its picture in `site/links/`.

## Layout

```
games/<id>/        one game: index.html, its scripts, game.json, icon.svg, icons/
shared/chess/      chess rules, board and characters used by both chess games
shared/fonts/      Fredoka and Andika (open licenses included)
shared/pwa/        the offline cache and its loader
shared/touch/      taps, drags and tracing that survive a resting hand
shared/backup/     save progress to a file and bring it back
shared/voice/      plays the recordings in games/<id>/voice/
site/              home page, 404 page, logo (site/brand/) and security headers
scripts/           build, dev server, new game, icons, README pictures
docs/              pictures for this page
templates/game/    what "npm run new" copies
tests/             run by npm test
tools/             browser playthroughs, the voice recorder, and the maker of the Chess Quest puzzle bank
```

A page uses shared code with a path such as `shared/chess/engine.js`. The build copies that shared folder into the game, so every folder in `dist/` stands alone.

## Deploy to Cloudflare

Kids PlayHouse is live at **https://kids-playhouse.pages.dev** (Cloudflare Pages, project `kids-playhouse`).

```powershell
npx wrangler@4 login     # first time only
npm run deploy           # builds, then updates the live site
```

The project was made by direct upload, so it is not linked to GitHub: pushing code does not deploy it.

Games then live at addresses such as `/chess-friends/` and `/bamboo-beats/`, and each installs separately. Keep a game's folder name once people have installed it: the address is the app's identity.

## Good to know

- **Progress is saved on each device**, in the browser. It does not sync between devices, and clearing site data erases it. Each game can save a backup file and restore it.
- **Changing the domain starts everyone from zero**, so pick the final domain before sharing links.
- **Updates**: a changed game downloads in the background and shows the next time it is opened.
- **Microphone**: only Bamboo Beats uses it, to hear a real drum, and only after a grown-up allows it. Sound is analyzed on the device and never recorded or sent. It needs https (or localhost).
- **Read-aloud** is recorded speech that ships with each game, so it sounds the same everywhere. The first time a game is opened, it downloads its recordings in the background (a few MB; about 10 MB for Story Safari). Text that is made up on the spot, such as a child's own book, uses the device's voice.

## License

The code, stories and artwork are under the [MIT License](LICENSE). The Fredoka and Andika fonts have their own open licenses, kept beside them in `shared/fonts/`. The drum songs are traditional tunes. The recorded voices (Nicole and Bella) were made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), an open model under the Apache 2.0 license.

Story Safari's trivia mentions Ninjago, LEGO, Marvel, DC, Disney and Pixar names only to ask about them. Those names belong to their owners, who have not made or approved this project. None of their artwork is used.
