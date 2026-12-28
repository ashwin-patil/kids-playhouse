# Kids PlayHouse: notes for coding agents

Plain HTML, CSS and JavaScript. No framework, bundler or runtime dependency. Keep it that way unless asked.

- Run `npm test` after any change and `npm run dev` to look at it.
- Never edit `dist/`; it is generated.
- A game is one folder in `games/` with `game.json`, `index.html` and `icons/`. Start one with `npm run new`.
- Put code in `shared/` only when two games use it. Changing `shared/chess/` affects both chess games, so test both.
- No inline `<script>` and no files from other sites. The security policy in `site/_headers` blocks both, and other sites fail offline.
- All games share one origin. Start every localStorage key with the game's id. The chess games use `chessfriends1` and `chessfriendsquest1`: do not rename them, or children lose their progress. New fields need defaults for old saves.
- Fingers go through `Press` (`shared/touch/press.js`), never raw `pointerdown`: when a resting thumb slides, Android cancels the pointer events of every finger while buttons still click, so boards look dead. Anything a child waits for must finish even if an animation does not. After touching this, run `python tools/e2e/touch.py`.
- Every game offers backup and restore in its grown-ups page and on its first start (`shared/backup/backup.js`). A new game needs both. The file format is `{ app, format, game, saved, data }`; old files must keep working.
- `window.claude` exists only when a game runs as a Claude artifact. Always check for it.

## For the children (ages 5 to 7)

- Short spoken-style sentences, read aloud. A child who cannot read must be able to play.
- Touch targets of 48px or more. Taps and drags both work.
- Mistakes get a kind explanation and another try. No lives lost for good, no broken streaks, no time pressure.
- No ads, outside links, tracking or requests for personal details. A first name stays on the device.
- Respect `prefers-reduced-motion`.
- Original characters only.

## Bamboo Beats

- The drum has 8 notes: low 5, low 6, 1, 2, 3, 5, 6, high 1. There is no 4 or 7, so every tune must do without them. Songs that swap notes are marked `way: 1`.
- Song text format is explained at the top of `content.js`. Use only traditional tunes that are out of copyright.
- The numbers and their places in `music.js` (`RING`) copy the real drum. Do not reorder them.

## Story Safari

- This one is for children who already read. It is the exception to the read-aloud rule: nothing is spoken unless the child taps a word or the speaker.
- Stories live in `stories.js`; pictures are drawn from sprite text by `art.js` (`name:outfit:mood@x,size`). `npm test` checks that every page can be reached, treasure words are in the text and each question has one right answer.
- Stories and characters are original. Do not add characters from shows, toys or books.
- Keep story ids: finished stories and stickers are saved under them in `games.story-safari`.

## Brand

- The collection is **Kids PlayHouse** (that spelling). Logo: `site/brand/logo.svg`; on yellow: `icon.svg`. The home page is a house and each game is a room.
- "Bigger adventures" on the home page are games on their own sites, listed in `site/links/links.json`. Keep their picture in `site/links/`: the security policy blocks images from other sites.
- After changing the logo, home page or a game's look, remake the pictures with `python scripts/pictures.py`. For a new game, also add it to `GAMES` there and to the README.
- The live address is kids-playhouse.pages.dev. Moving it would erase everyone's progress.

## Voice

- Story Safari's stories, words and meanings are read by Nicole (`af_nicole`, speed 0.9; single words 0.82). Everything else, including trivia, is Bella (`af_bella`, 0.92).
- `Voice.can(text)` looks for the whole text, then each sentence, then recorded pieces. If anything is missing, the game falls back to the device's voice, so **new or changed text needs a new recording**. `npm test` fails if a story page, story word or trivia line has none.
- To record: the lines are in `tools/voice/lines/*.json`. Run `tools/voice/record.py`, then `tools/voice/pack.py` (usage at the top of each).
- Recordings are not in the offline cache list. `shared/voice/voice.js` downloads them once and keeps them until their file name (a hash) changes.

## Trivia

- Facts about real shows and films, in words only. No pictures, logos, songs or quoted lines from them. Every question ends with a true fact about the real world: check it before adding.
