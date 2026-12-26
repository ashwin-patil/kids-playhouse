// Starts a new game from templates/game. Run: npm run new -- word-garden "Word Garden"
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './build.mjs';
const [id, name = (id || '').split('-').map(w => w[0]?.toUpperCase() + w.slice(1)).join(' ')] = process.argv.slice(2);
if (!/^[a-z][a-z0-9-]*$/.test(id || '')) { console.error('Usage: npm run new -- my-game "My Game"   (folder name: a-z, 0-9 and -)'); process.exit(1); }
const out = path.join(ROOT, 'games', id); if (fs.existsSync(out)) { console.error(`games/${id} already exists`); process.exit(1); }
fs.cpSync(path.join(ROOT, 'templates/game'), out, { recursive: true });
const html = name.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), json = JSON.stringify(name).slice(1, -1);
for (const [f, n] of [['index.html', html], ['game.json', json], ['app.js', json]]) { const x = path.join(out, f); fs.writeFileSync(x, fs.readFileSync(x, 'utf8').replaceAll('__ID__', id).replaceAll('__NAME__', () => n)); }
console.log(`Created games/${id}. Next: edit game.json, draw icon.svg, then "npm run icons -- ${id}" and "npm run dev".`);
