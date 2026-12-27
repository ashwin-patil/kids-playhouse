import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { build, links } from '../scripts/build.mjs';

const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'games-')), all = build(dist);
test.after(() => fs.rmSync(dist, { recursive: true, force: true }));

for (const g of all) test(`${g.id} is installable and works offline`, () => {
  const at = f => path.join(dist, g.id, f), html = fs.readFileSync(at('index.html'), 'utf8'), m = JSON.parse(fs.readFileSync(at('manifest.webmanifest'), 'utf8')), sw = fs.readFileSync(at('sw.js'), 'utf8');
  assert.equal(m.scope, './'); for (const i of m.icons) { const b = fs.readFileSync(at(i.src)); assert.equal(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, i.sizes, i.src); }
  const files = JSON.parse(sw.match(/FILES = (\[.*?\]);/)[1]); assert.ok(files.includes('./')); for (const f of files) assert.ok(fs.existsSync(at(f)), f);
  assert.ok(!sw.includes('__'), 'service worker placeholders are filled');
  for (const [, u] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) { assert.ok(!/^(https?:)?\/\//.test(u), `${u} is on another site, so it would fail offline`); assert.ok(files.includes(u) || u === 'manifest.webmanifest', `${u} is missing`); }
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), 'inline scripts are blocked by the security policy: move them to a file');
});
test('the home page lists every game', () => { const h = fs.readFileSync(path.join(dist, 'index.html'), 'utf8'); for (const g of all) assert.ok(h.includes(`href="${g.id}/"`)); });
test('the home page links to the bigger games, with their pictures', () => { const h = fs.readFileSync(path.join(dist, 'index.html'), 'utf8'); for (const g of links()) { assert.match(g.url, /^https:\/\//); assert.ok(h.includes(`href="${g.url}"`)); assert.ok(fs.existsSync(path.join(dist, 'links', g.icon))); } assert.ok(!h.includes('<!-- ')); });
