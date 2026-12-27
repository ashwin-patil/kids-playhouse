import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const w = {}; vm.runInNewContext(fs.readFileSync(new URL('../shared/backup/backup.js', import.meta.url), 'utf8'), { window: w });
const { make, read } = w.Backup, same = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));
const fresh = () => ({ v: 1, name: '', pts: 0, days: [], daily: null, set: { voice: true } });
const mine = { v: 1, name: 'Max', pts: 40, days: ['2026-12-27'], daily: { a: 1 }, set: { voice: false }, later: 7 };

test('a backup comes back exactly, with fields added later', () => same(read(make('chess-quest', mine), 'chess-quest', fresh).data, mine));
test('a backup from another game is refused by name', () => assert.throws(() => read(make('bamboo-beats', mine), 'chess-quest', fresh), /Bamboo Beats/));
test('other files and damaged backups are refused', () => {
  for (const t of ['', 'hello', '[]', '{}', JSON.stringify({ app: 'kids-playhouse', game: 'chess-quest', format: 1 })]) assert.throws(() => read(t, 'chess-quest', fresh), /not a Kids PlayHouse backup/);
  for (const d of [{ ...mine, days: 'x' }, { ...mine, pts: [] }, { name: 'Max' }]) assert.throws(() => read(make('chess-quest', d), 'chess-quest', fresh), /damaged/);
});
test('an old backup without newer fields is accepted', () => same(read(make('chess-quest', { v: 1, pts: 5 }), 'chess-quest', fresh).data, { v: 1, pts: 5 }));
test('every game offers backup and restore, also on its first start', () => { for (const g of fs.readdirSync(new URL('../games', import.meta.url))) { const s = fs.readFileSync(new URL(`../games/${g}/app.js`, import.meta.url), 'utf8'), h = fs.readFileSync(new URL(`../games/${g}/index.html`, import.meta.url), 'utf8'); assert.ok(h.includes('shared/backup/backup.js'), g); assert.ok(s.includes('Backup.html()') && s.includes('Backup.html(true)') && s.includes(`id: '${g}'`), g); } });
