import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs';
const root = new URL('../games/', import.meta.url), games = fs.readdirSync(root).filter(g => fs.existsSync(new URL(`${g}/voice/index.json`, root)));
const norm = t => t.toLowerCase().replace(/[“”"]/g, '').replace(/[‘’]/g, '\'').replace(/\s+/g, ' ').replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
test('voice: every recording is inside its file and starts like an mp3', () => {
  assert.ok(games.length >= 4);
  for (const g of games) {
    const x = JSON.parse(fs.readFileSync(new URL(`${g}/voice/index.json`, root))), packs = x.packs.map(f => fs.readFileSync(new URL(`${g}/voice/${f}`, root)));
    for (const [t, [p, a, n]] of Object.entries(x.i)) { assert.equal(t, norm(t)); assert.ok(n > 200 && a + n <= packs[p].length, `${g}: ${t}`); assert.ok(packs[p][a] === 0xff && (packs[p][a + 1] & 0xe0) === 0xe0, `${g}: ${t}`); }
  }
});
test('voice: every story page, story word, meaning and trivia line is recorded', () => {
  globalThis.window = globalThis; for (const f of ['stories.js', 'trivia.js']) (0, eval)(fs.readFileSync(new URL(`story-safari/${f}`, root), 'utf8'));
  const i = JSON.parse(fs.readFileSync(new URL('story-safari/voice/index.json', root))).i, has = t => assert.ok(i[norm(t)], t);
  for (const s of STORIES) { for (const p of s.pages) { has(p[2]); for (const [w] of p[2].matchAll(/[A-Za-z][\w'-]*/g)) has(w); } for (const w in s.words) has(`${w}. ${s.words[w]}`); }
  for (const t of TRIVIA) for (const q of t.q) q.forEach(has);
});
