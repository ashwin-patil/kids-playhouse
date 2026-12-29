import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
globalThis.window = globalThis;
const load = f => (0, eval)(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
for (const f of ['shared/chess/engine.js', 'shared/chess/art.js', 'games/chess-friends/config.js', 'games/chess-friends/lessons.js']) load(f);
const C = globalThis.Chess, friends = globalThis.Lessons;
load('games/chess-quest/config.js'); load('shared/chess/art.js'); load('games/chess-quest/bank.js'); load('games/chess-quest/content.js'); const Q = globalThis.Quest;

const perft = (s, d) => { if (!d) return 1; let n = 0; for (const [a, z] of C.all(s)) for (const p of s.b[a].toLowerCase() === 'p' && (z < 8 || z > 55) ? 'qrbn' : 'q') n += perft(C.move(s, a, z, p), d - 1); return n; };
test('move rules match the published counts', () => {
  for (const [f, d, n] of [['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -', 3, 8902], ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -', 3, 97862], ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -', 4, 43238], ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -', 3, 9467]]) assert.equal(perft(C.fromFen(f), d), n, f);
});
test('Chess Friends: every lesson builds', () => { for (let s = 0; s < 15; s++) { for (const i of friends.ISLANDS) for (const x of i.steps) for (const t of x.f(C.rng(s * 31 + 7))) if (t.q && t.q.sol) assert.ok(t.q.sol.length, x.t); for (const e of friends.EYES) for (let l = 0; l < 3; l++) assert.ok(e.f(l, C.rng(s)).length); } });
test('Chess Friends: every knight trail is one clear L, two steps then one', () => {
  const isl = friends.ISLANDS.findIndex(i => i.steps[0].t === 'Meet the Knight'); let seen = 0;
  for (let s = 0; s < 60; s++) for (const t of friends.ISLANDS[isl].steps[0].f(C.rng(s * 17 + 3))) if (t.k === 'trace') { const d = t.d.map((q, i) => i ? Math.abs(q[0] - t.d[i - 1][0]) + Math.abs(q[1] - t.d[i - 1][1]) : 0).slice(1); assert.deepEqual(d, [2, 1]); assert.equal(t.ends.length, 2); seen++; }
  assert.ok(seen > 100);
});
test('Chess Quest: every bank answer is legal and shows its pattern', () => {
  for (const k of Q.KINDS) for (let l = 0; l < 3; l++) Q.rows(k, l).forEach((_, i) => { for (const m of [0, 1]) { const q = Q.get(`${k}/${l}/${i}/${m}`); for (const [a, z] of q.sol) { assert.ok(C.legal(q.pos, a).includes(z)); const t = C.move(q.pos, a, z); if (Q.PAT[k].mate && k !== 'mate2') assert.ok(C.mate(t)); if (Q.SPOT.includes(k)) assert.ok(Q.has(k, t)); } } });
});
test('Chess Quest: every maze can be solved', () => { for (let l = 0; l < 6; l++) for (let i = 0; i < 40; i++) { const m = Q.maze(C.rng(i * 99 + l), l); assert.equal(Q.solver(m).path({ at: m.start, p: m.p, k: false, f: (1 << m.foes.length) - 1 }).d, m.best); } });
