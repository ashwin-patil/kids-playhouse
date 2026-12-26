import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
globalThis.window = globalThis;
for (const f of ['music', 'art', 'content']) (0, eval)(fs.readFileSync(new URL(`../games/bamboo-beats/${f}.js`, import.meta.url), 'utf8'));
const { SONGS, PATH, GAMES, daily, song } = globalThis.Content, { ORDER, hz } = globalThis.Music;
test('Bamboo Beats: songs use only notes the drum has', () => { for (const s of SONGS) for (const n of s.lines.flat()) { assert.ok(ORDER.includes(n.n), s.id); assert.ok(n.b > 0); } });
test('Bamboo Beats: notes go up in order', () => ORDER.reduce((a, n) => { assert.ok(hz(n) > a); return hz(n); }, 0));
test('Bamboo Beats: every stop and game can be made', () => { for (let i = 0; i < 40; i++) { for (const g of PATH) for (const s of g.stops) { assert.ok(s.f().length); if (s.song) assert.ok(song(s.song)); } for (const k in GAMES) for (let l = 1; l < 6; l++) assert.ok(GAMES[k].f(l).length); assert.equal(daily().length, 3); } });
