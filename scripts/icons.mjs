// Turns games/<id>/icon.svg (square, art inside the middle 80%) into the PNG icons.
// Needs sharp once: npm install --no-save sharp      Run: npm run icons -- <id>   (no id = every game)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, games } from './build.mjs';
let sharp; try { sharp = (await import('sharp')).default; } catch { console.error('Run this once first: npm install --no-save sharp'); process.exit(1); }
const ids = process.argv[2] ? [process.argv[2]] : games().map(g => g.id);
for (const id of ids) {
  const dir = path.join(ROOT, 'games', id), svg = fs.readFileSync(path.join(dir, 'icon.svg')); fs.mkdirSync(path.join(dir, 'icons'), { recursive: true });
  const at = (n, round) => { let i = sharp(svg, { density: 384 }).resize(n, n); if (round) i = i.composite([{ input: Buffer.from(`<svg width="${n}" height="${n}"><rect width="${n}" height="${n}" rx="${n * .22}"/></svg>`), blend: 'dest-in' }]); return i.png(); };
  await at(192, 1).toFile(path.join(dir, 'icons/icon-192.png')); await at(512, 1).toFile(path.join(dir, 'icons/icon-512.png'));
  await at(512).toFile(path.join(dir, 'icons/icon-maskable-512.png')); await at(180).toFile(path.join(dir, 'icons/apple-touch-icon.png')); console.log(`${id}: icons made`);
}
