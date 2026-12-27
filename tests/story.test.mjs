import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs';
globalThis.window = globalThis; const dir = new URL('../games/story-safari/', import.meta.url);
for (const f of ['stories.js', 'art.js', 'clues.js']) (0, eval)(fs.readFileSync(new URL(f, dir), 'utf8'));
const sentences = (0, eval)('(' + fs.readFileSync(new URL('app.js', dir), 'utf8').match(/const sentences = (.*);\n/)[1] + ')');
const hits = (p, s) => sentences(p).filter(t => t.includes(s)).length;

test('stories: every page can be reached and every path ends', () => {
  for (const s of STORIES) {
    const at = id => { const i = s.pages.findIndex(p => p[3]?.id === id); assert.ok(i >= 0, `${s.id}: no page ${id}`); return i; }, seen = new Set();
    const walk = (i, n) => { assert.ok(n < 20, `${s.id} loops`); seen.add(i); const o = s.pages[i][3] || {}; if (o.pick) o.pick.forEach(p => walk(at(p[1]), n + 1)); else if (o.go) walk(at(o.go), n + 1); else if (i < s.pages.length - 1) walk(i + 1, n + 1); };
    walk(0, 0); assert.equal(seen.size, s.pages.length, s.id);
  }
});
test('stories: treasure words are in the text, and questions have one right answer', () => {
  for (const s of STORIES) {
    const all = s.pages.map(p => p[2]).join(' '); for (const w in s.words) assert.match(all, new RegExp(`\\b${w}\\b`, 'i'), `${s.id}: ${w}`);
    for (const p of s.pages) assert.equal(sentences(p[2]).join(' '), p[2]);
    for (const q of s.ask) { if (q.find) assert.equal(hits(s.pages[q.p][2], q.s), 1, `${s.id}: ${q.s}`); else assert.equal(new Set(q.o || q.order).size, 3); if (q.p !== undefined) assert.ok(s.pages[q.p]); }
  }
});
test('clues: exactly one friend fits, and every clue is needed', () => {
  for (let l = 1; l <= 5; l++) for (let n = 0; n < 60; n++) {
    const c = Clues.make(l), fit = skip => c.S.filter((_, i) => c.clues.every((q, j) => j === skip || q.ok[i])).length;
    assert.equal(fit(-1), 1); assert.ok(c.clues.every(q => q.ok[c.i])); c.clues.forEach((_, j) => assert.ok(fit(j) > 1));
  }
});
test('trivia: one right answer, two different wrong ones and a fact', () => {
  (0, eval)(fs.readFileSync(new URL('trivia.js', dir), 'utf8')); const seen = new Set();
  for (const t of TRIVIA) for (const q of t.q) { assert.equal(q.length, 5); assert.equal(new Set(q.slice(1, 4)).size, 3, q[0]); assert.ok(q[4].endsWith('.') || q[4].endsWith('!') || q[4].endsWith('?')); assert.ok(!seen.has(q[0]), q[0]); seen.add(q[0]); }
  assert.ok(seen.size >= 60);
});
