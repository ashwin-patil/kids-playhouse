// Local server that behaves like Cloudflare: builds, serves dist/, rebuilds when a file changes.
// Run: npm run dev            (port: set PORT)
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ROOT, build } from './build.mjs';

const DIST = path.join(ROOT, 'dist'), PORT = +process.env.PORT || 8080;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
let rules = [];
function make() {
  try {
    const all = build(); rules = []; let cur;
    for (const l of fs.readFileSync(path.join(DIST, '_headers'), 'utf8').split(/\r?\n/)) { if (!l.trim() || l.trim().startsWith('#')) continue; if (!/^\s/.test(l)) rules.push(cur = { re: new RegExp('^' + l.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'), h: [] }); else { const i = l.indexOf(':'); cur.h.push([l.slice(0, i).trim(), l.slice(i + 1).trim()]); } }
    console.log(`${new Date().toLocaleTimeString()}  built ${all.length} games`);
  } catch (e) { console.error('Build failed:', e.message); }
}
make();
http.createServer((q, r) => {
  let u; try { u = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { r.writeHead(400).end(); return; }
  if (u.endsWith('/index.html')) { r.writeHead(307, { location: u.slice(0, -10) }).end(); return; }
  let f = path.join(DIST, u); if (f !== DIST && !f.startsWith(DIST + path.sep)) { r.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!u.endsWith('/')) { r.writeHead(307, { location: u + '/' }).end(); return; } f = path.join(f, 'index.html'); }
  let code = 200; if (!fs.existsSync(f) || u === '/_headers') { code = 404; f = path.join(DIST, '404.html'); }
  r.setHeader('cache-control', 'no-cache'); for (const x of rules) if (x.re.test(u)) for (const [k, v] of x.h) r.setHeader(k, v);
  r.writeHead(code, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}   (Ctrl+C to stop)`));
let t; for (const d of ['games', 'shared', 'site']) fs.watch(path.join(ROOT, d), { recursive: true }, () => { clearTimeout(t); t = setTimeout(make, 200); });
