// Builds dist/: one self-contained, installable folder per game, plus the home page.
// No dependencies. Run: npm run build
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = (...a) => path.join(ROOT, ...a);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ICONS = ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

const walk = (dir, base = dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? walk(path.join(dir, e.name), base) : [path.relative(base, path.join(dir, e.name)).split(path.sep).join('/')]).sort();

export function games() {
  return fs.readdirSync(p('games'), { withFileTypes: true }).filter(e => e.isDirectory() && fs.existsSync(p('games', e.name, 'game.json')))
    .map(e => ({ id: e.name, ...JSON.parse(fs.readFileSync(p('games', e.name, 'game.json'), 'utf8')) }))
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name));
}

function buildGame(g, dist) {
  const src = p('games', g.id), out = path.join(dist, g.id);
  if (!/^[a-z0-9-]+$/.test(g.id)) throw Error(`${g.id}: use only a-z, 0-9 and - in a game folder name`);
  for (const k of ['name', 'shortName', 'description', 'themeColor', 'backgroundColor']) if (!g[k]) throw Error(`${g.id}/game.json: "${k}" is missing`);
  for (const i of ICONS) if (!fs.existsSync(path.join(src, 'icons', i))) throw Error(`${g.id}: icons/${i} is missing. Run: npm run icons -- ${g.id}`);
  fs.cpSync(src, out, { recursive: true, filter: f => !['game.json', 'icon.svg'].includes(path.basename(f)) });

  // copy in the shared folders that this page mentions, e.g. shared/chess/engine.js -> shared/chess/
  let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
  for (const [, dir] of html.matchAll(/(?:src|href)="shared\/([\w-]+)\//g)) if (!fs.existsSync(path.join(out, 'shared', dir))) fs.cpSync(p('shared', dir), path.join(out, 'shared', dir), { recursive: true });
  fs.copyFileSync(p('shared/pwa/pwa.js'), path.join(out, 'pwa.js'));

  const at = html.indexOf('</title>'); if (at < 0) throw Error(`${g.id}/index.html needs a <title>`);
  html = html.slice(0, at + 8) + `
<meta name="description" content="${esc(g.description)}">
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="${esc(g.themeColor)}">
<link rel="icon" type="image/png" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="${esc(g.shortName)}">
<meta property="og:site_name" content="Kids PlayHouse">
<meta property="og:title" content="${esc(g.name)}">
<meta property="og:description" content="${esc(g.description)}">
<script src="pwa.js" defer></script>` + html.slice(at + 8);
  fs.writeFileSync(path.join(out, 'index.html'), html);

  fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
    id: `/${g.id}/`, start_url: './', scope: './', name: g.name, short_name: g.shortName, description: g.description, lang: g.lang || 'en',
    display: 'standalone', orientation: g.orientation || 'any', theme_color: g.themeColor, background_color: g.backgroundColor, categories: ['education', 'kids', 'games'],
    icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
  }, null, 2));

  // recordings (voice/*.mp3) are left out: shared/voice/voice.js fetches and keeps them itself, so a code change never downloads them again
  // every other file goes in the offline cache; the version changes whenever any byte does
  const files = walk(out).filter(f => f !== 'sw.js' && !/LICENSE/.test(f) && !/^voice\/.*\.mp3$/.test(f)), sw = fs.readFileSync(p('shared/pwa/sw.js'), 'utf8'), h = createHash('sha256').update(sw);
  for (const f of files) h.update(f).update(fs.readFileSync(path.join(out, f)));
  const version = h.digest('hex').slice(0, 12), list = files.map(f => f === 'index.html' ? './' : f);   // hosts redirect index.html to ./
  fs.writeFileSync(path.join(out, 'sw.js'), sw.replace('__GAME__', g.id).replace('__VERSION__', version).replace('/*__FILES__*/[]', JSON.stringify(list)));
  return { ...g, version, files: files.length, kb: Math.round(files.reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0) / 1024) };
}

// bigger games that live on their own sites; the home page links to them (site/links/links.json)
export const links = () => JSON.parse(fs.readFileSync(p('site/links/links.json'), 'utf8'));

export function build(dist = p('dist')) {
  fs.rmSync(dist, { recursive: true, force: true }); fs.mkdirSync(dist, { recursive: true });
  const all = games().map(g => buildGame(g, dist));
  fs.cpSync(p('site'), dist, { recursive: true }); fs.cpSync(p('shared/fonts'), path.join(dist, 'fonts'), { recursive: true });
  const cards = all.map(g => `<a class="game" href="${g.id}/" style="--c:${esc(g.themeColor)}"><img src="${g.id}/icons/icon-512.png" width="512" height="512" alt=""><span><b>${esc(g.name)}</b><i>${esc(g.description)}</i>${g.ages ? `<small>Ages ${esc(g.ages)}</small>` : ''}</span></a>`).join('\n');
  const big = links().map(g => `<a class="game big" href="${esc(g.url)}" style="--c:${esc(g.color)}"><img src="links/${esc(g.icon)}" width="512" height="512" alt=""><span><b>${esc(g.name)}</b><i>${esc(g.description)}</i>${g.ages ? `<small>Ages ${esc(g.ages)}</small>` : ''}</span></a>`).join('\n');
  const home = path.join(dist, 'index.html'); fs.writeFileSync(home, fs.readFileSync(home, 'utf8').replace('<!-- GAMES -->', () => cards).replace('<!-- LINKS -->', () => big));
  fs.rmSync(path.join(dist, 'links/links.json'));
  return all;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const g of build()) console.log(`${g.id.padEnd(22)} ${g.version}  ${String(g.files).padStart(3)} files  ${g.kb} KB`);
