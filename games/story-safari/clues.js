// Clue trails: a line of friends and written clues that point to exactly one of them. Made fresh each time.
(function (G) {
  const rnd = n => Math.floor(Math.random() * n), one = a => a[rnd(a.length)], mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const KIND = ['fox', 'rabbit', 'bear', 'mouse', 'cat', 'otter', 'owl'], HAT = { cap: 'a blue cap', top: 'a tall hat', sun: 'a straw sun hat', crown: 'a crown' }, HOLD = { kite: 'a kite', lantern: 'a lantern', book: 'a book', umbrella: 'an umbrella', fish: 'a fish', balloon: 'a balloon' }, SC = ['red', 'blue', 'green', 'yellow'];
  const a = k => (/^[aeiou]/.test(k) ? 'an ' : 'a ') + k;
  const CASES = [
    ['Who ate the last cookie?', 'Somebody left crumbs all over the kitchen floor.'], ['Who rang the bell at midnight?', 'It woke up the whole town, even the baker.'], ['Who has the secret map?', 'It shows the way to the hidden cave.'], ['Who left the kind note?', 'It said, "You are a very good friend."'], ['Who painted a smile on the moon poster?', 'The paint is still wet.'],
    ['Who is the new hero?', 'A mystery hero saved a kitten this morning.'], ['Who hid the golden brick?', 'Tock cannot finish his tower without it.'], ['Who fixed the broken kite?', 'Poppy wants to say thank you.'], ['Who let the ducks out?', 'There are ducks in the library. Lots of ducks.'], ['Who took the wrong backpack?', 'It has a ninja suit inside.'], ['Who sent the invisible letter?', 'Dot held it near a warm lamp, and words appeared.'], ['Who is the best hider?', 'Everyone has been looking since lunch.']
  ];
  const LV = [{ n: 4, c: 2 }, { n: 5, c: 3 }, { n: 6, c: 3 }, { n: 6, c: 4 }, { n: 8, c: 4 }];
  function clues(t, S, i, lv) {                                   // every true sentence about friend t, simple ones first
    const o = [], add = (l, x, f) => { if (l <= lv && f(t, i)) o.push({ l, x, f }); }, L = S.length;
    add(1, t.hat ? `The one we want is wearing ${HAT[t.hat]}.` : 'The one we want is not wearing a hat.', x => x.hat === t.hat); add(1, `Look for a ${t.scarf} scarf.`, x => x.scarf === t.scarf); add(1, t.hold ? `Our friend is carrying ${HOLD[t.hold]}.` : 'Our friend has empty paws.', x => x.hold === t.hold);
    const no = SC.filter(c => c !== t.scarf), nk = KIND.filter(k => k !== t.kind && S.some(x => x.kind === k)); const c1 = one(no), k1 = one(nk);
    add(2, `The scarf is not ${c1}.`, x => x.scarf !== c1); if (k1) add(2, `It was not ${a(k1)}. We already asked.`, x => x.kind !== k1); if (t.hat) add(2, 'Somebody saw a hat, but it was too dark to see which one.', x => !!x.hat); if (t.hold) add(2, 'Whoever it was had something in one paw.', x => !!x.hold);
    if (i > 0) { const p = S[i - 1]; add(3, `${p.kind === t.kind ? 'Another' : 'The'} ${p.kind} is standing just to the left of our friend.`, (x, j) => j > 0 && S[j - 1].kind === p.kind); } if (i < L - 1) { const p = S[i + 1]; add(3, `Our friend is next to somebody with a ${p.scarf} scarf.`, (x, j) => (S[j - 1] && S[j - 1].scarf === p.scarf) || (S[j + 1] && S[j + 1].scarf === p.scarf)); }
    add(3, i === 0 || i === L - 1 ? 'You will find our friend at one end of the line.' : 'Our friend is not at either end of the line.', (x, j) => (j === 0 || j === L - 1) === (i === 0 || i === L - 1));
    const c2 = one(no); add(4, `The scarf is either ${mix([t.scarf, c2]).join(' or ')}.`, x => x.scarf === t.scarf || x.scarf === c2); const h2 = one(Object.keys(HOLD).filter(h => h !== t.hold)); if (t.hold) add(4, `Our friend is carrying either ${mix([HOLD[t.hold], HOLD[h2]]).join(' or ')}.`, x => x.hold === t.hold || x.hold === h2);
    if (!t.hat && !t.hold) add(4, 'Our friend has neither a hat nor anything to carry.', x => !x.hat && !x.hold); if (t.hat && t.hold) add(4, 'Our friend has both a hat and something to carry.', x => !!(x.hat && x.hold)); add(5, `Everyone in a ${c1} scarf was at home, asleep.`, x => x.scarf !== c1); if (k1) add(5, `The ${k1} says, "It wasn't me," and the ${k1} always tells the truth.`, x => x.kind !== k1);
    return o;
  }
  function make(lv) {
    const { n, c } = LV[lv - 1];
    for (let tries = 0; tries < 3000; tries++) {
      const S = Array.from({ length: n }, () => ({ kind: one(KIND), hat: Math.random() < .3 ? null : one(Object.keys(HAT)), scarf: one(SC), hold: Math.random() < .25 ? null : one(Object.keys(HOLD)) })); if (new Set(S.map(x => JSON.stringify(x))).size < n) continue;
      const i = rnd(n), all = mix(clues(S[i], S, i, lv)), hard = all.filter(x => x.l >= Math.max(1, lv - 1)); let use = [], left = S.map((_, j) => j);
      for (const q of [...hard, ...all]) { if (use.includes(q)) continue; const l = left.filter(j => q.f(S[j], j)); if (l.length === left.length) continue; use.push(q); left = l; if (left.length === 1 || use.length === c) break; }
      if (left.length !== 1 || use.length !== c) continue; if (use.some(q => S.filter((_, j) => use.every(r => r === q || r.f(S[j], j))).length === 1)) continue;     // every clue must matter
      const [t, d] = one(CASES); return { t, d, S, i, clues: use.map(q => ({ x: q.x, ok: S.map((x, j) => !!q.f(x, j)) })) };
    }
    return make(Math.max(1, lv - 1));
  }
  G.Clues = { make, LV };
})(window);
