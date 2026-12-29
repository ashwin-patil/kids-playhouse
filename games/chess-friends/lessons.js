// What the child learns: 8 islands x 6 stops, 6 eagle-eye games, puzzle pool and adventure stories.
(function (G) {
  const C = G.Chess, A = G.Art, M = C.make, { ri, one, mix, idx, name } = C;
  const NM = c => A.NAMES[c.toLowerCase()];
  const say = (who, text, x) => ({ k: 'say', who, text, ...x });
  const HOW = {
    R: 'I go straight! Forward, back or sideways, as far as I like.',
    B: 'I slide on the slant, corner to corner. I always stay on one colour.',
    Q: 'I go straight and I go on the slant. I am the strongest piece!',
    K: 'I take one little step, any way I like. Everyone keeps me safe.',
    N: 'I jump in an L. Two steps, then turn, one step. I can hop over friends!',
    P: 'I walk forward, one step at a time. On my first move I can take two!'
  };
  const WAY = { R: 'straight', B: 'on the slant', Q: 'straight or on the slant', K: 'one step', N: 'in an L jump', P: 'forward' };
  const DEMO = {
    R: { n: 5, p: 'R', path: ['a1', 'a4', 'd4', 'd1', 'a1'] }, B: { n: 5, p: 'B', path: ['a1', 'd4', 'e3', 'c1', 'a3', 'c1', 'b2', 'a1'] }, Q: { n: 5, p: 'Q', path: ['a1', 'a5', 'd2', 'd5', 'a5', 'e1', 'a1'] },
    K: { n: 5, p: 'K', path: ['c3', 'c4', 'd4', 'd3', 'c2', 'b3', 'c3'] }, N: { n: 5, p: 'N', path: ['a1', 'b3', 'd4', 'e2', 'c1', 'b3', 'a1'] }, P: { n: 5, p: 'P', path: ['c2', 'c4', 'c5'] }
  };
  // ---- task builders ----
  function trace(r, p, n = 5, k = 3) {
    if (p === 'N') k = 1;   // one clear L per trail: two steps, turn, one step
    for (; ;) {
      const s = C.empty(); let cur = p === 'P' ? 48 + ri(r, n) : one(r, C.squares(n)); const start = cur, d = [[cur % 8, cur >> 3]], ends = [cur]; let ok = true;
      for (let j = 0; j < k && ok; j++) {
        s.b.fill(null); s.b[cur] = p; const last = ends[ends.length - 2];
        const o = C.within(s, cur, n).filter(z => !ends.includes(z) && z !== last && (p === 'K' || p === 'N' || p === 'P' || (Math.max(Math.abs((z >> 3) - (cur >> 3)), Math.abs(z % 8 - cur % 8)) > 1 && !(last !== undefined && ((z >> 3) - (cur >> 3)) * (cur % 8 - last % 8) === (z % 8 - cur % 8) * ((cur >> 3) - (last >> 3))))));
        if (!o.length) { ok = p === 'P' && j > 0; break; }
        const z = one(r, o); if (p === 'N') { const dy = (z >> 3) - (cur >> 3), dx = z % 8 - cur % 8; d.push(Math.abs(dy) === 2 ? [cur % 8, z >> 3] : [z % 8, cur >> 3]); }
        d.push([z % 8, z >> 3]); ends.push(z); cur = z;
      }
      if (ok) return { k: 'trace', who: p, text: `Put your finger on the ${NM(p)}. Slide along the path!`, p, n, d, ends };
    }
  }
  const stars = (r, p, n, k, rocks) => ({ k: 'walk', who: p, text: k > 1 ? `Help the ${NM(p)} collect the stars! I move ${WAY[p]}.` : `Move the ${NM(p)} to the star!`, q: M.stars(r, p, n, k, rocks) });
  const eat = (r, p, n, k) => ({ k: 'walk', eat: 1, who: p, text: p === 'P' ? 'Pawns capture on the slant! Take every dark piece.' : `Land on the dark pieces to capture them all!`, q: M.eat(r, p, n, k) });
  const where = (r, p, n, bl) => { const q = M.where(r, p, n, bl); const need = Math.min(5, q.targets.length); return { k: 'tap', who: p, text: `Where can the ${NM(p)} go? Tap ${need} ${need > 1 ? 'squares' : 'square'}.`, pos: q.pos, n, from: q.from, targets: q.targets, need, why: `Remember, I move ${WAY[p]}.` }; };
  const sneak = (r, p) => ({ k: 'walk', who: p, text: `Sneak to the flag! Don't land where a dark piece can get you.`, q: M.sneak(r, p, 6) });
  const mv = (who, text, q, why, after) => ({ k: 'move', who, text, q, why, after });
  const free = (r, p) => mv(p, 'One dark piece has no helper. Capture that one!', M.free(r, p, 6), 'Careful! A friend guards that one. Find the lonely piece.', 'Free snack! Nobody could capture you back.');
  const big = (r, p) => mv(p, 'You can capture two pieces. Take the one worth more!', M.big(r, p, 6), 'Good idea, but the other one is worth more points.', 'Yes! Bigger points are better.');
  const save = r => { const q = M.save(r, 6), p = q.pos.b[q.from]; return mv(p, `Uh oh, the ${NM(p)} is in danger! Move to a safe square.`, q, 'A dark piece can still get you there. Try another square.', 'Phew! Safe and sound.'); };
  const guard = r => { const q = M.guard(r, 6); return mv(q.pos.b[q.from], `Your ${NM(q.pos.b[q.pal])} needs a guard! Move the ${NM(q.pos.b[q.from])} so it looks after its friend.`, q, 'From there you cannot look after your friend.', 'Good guarding! If they capture, you can capture back.'); };
  const attack = (r, p) => { const q = M.attack(r, p, 6), t = q.pos.b[q.hot2[0]]; return mv(p, `Move the ${NM(p)} so it can capture the dark ${NM(t)} next time!`, q, 'You need to point at it, and stay safe too.', 'Now it is scared of you!'); };
  const check = (r, p) => mv(p, `Say check! Move the ${NM(p)} so it attacks the dark King.`, M.check(r, p, 6), 'The King is not in check yet, or it can get you. Try again.', 'Check! The King must run.');
  const escape = r => mv('K', 'I am in check! Step to a safe square.', M.escape(r, 6), 'Still in danger there! Look for a safe step.', 'Phew! That was close.');
  const MATES = ['qk', 'rr', 'qr', 'back', 'qb', 'qn'];
  const mate = (r, k) => mv('K', 'Checkmate in one move! The dark King must have nowhere to run.', M.mate(r, k || one(r, MATES)), 'The King can still get away. Look again!', 'Checkmate! You win!');
  const fork = (r, p) => mv(p, `Make a fork! Move the ${NM(p)} so it attacks two pieces at once.`, M.fork(r, p, 7), 'A fork points at two pieces, from a safe square.', 'A fork! They can only save one.');
  const pin = r => { const q = M.line(r, 'pin'); return mv(q.pos.b[q.from], 'Make a pin! Line up with a dark piece that has the King hiding behind it.', q, 'Look for the line: you, a dark piece, then the King.', 'Pinned! That piece is stuck, guarding its King.'); };
  const skewer = r => { const q = M.line(r, 'skewer'); return mv(q.pos.b[q.from], 'Make a skewer! Check the King, with another piece hiding behind it.', q, 'Look for the line: you, the King, then a piece.', 'Skewer! The King runs and you capture the piece behind.'); };
  const danger = r => { const q = M.danger(r, 6); return { k: 'tap', who: q.pos.b[q.targets[0]], text: 'Which light piece is in danger? Tap it!', pos: q.pos, n: 6, targets: q.targets, need: 1, why: 'That one is safe. Who can the dark piece reach?', line: [q.by, q.targets[0]] }; };
  const isCheck = (r, y = r() < .5) => { const q = M.isCheck(r, 6, y); return { k: 'pick', who: 'K', text: 'Is my King in check?', board: { pos: q.pos, n: 6, hot: [q.k] }, opts: [{ l: 'Yes, check!', ok: y }, { l: 'No, safe', ok: !y }], keep: 1, after: y ? 'Yes! A dark piece points at the King.' : 'Right! Nobody can reach the King.' }; };
  const castle = (r, s) => mv('K', `Castling time! Slide the King two steps towards the glowing Rook.`, M.castle(r, s), 'Two steps towards the glowing Rook.', 'The Rook hops over. Now the King is cosy and safe.');
  const pick = (who, text, opts, x) => ({ k: 'pick', who, text, opts, ...x });
  const others = (r, p, n) => mix(r, 'PRNBQK'.split('').filter(x => x !== p)).slice(0, n);
  const findPiece = r => { const p = one(r, 'PRNBQK'.split('')); return pick(null, `Tap the ${NM(p)}!`, mix(r, [p, ...others(r, p, 3)]).map(c => ({ pc: c, ok: c === p, say: `That is the ${NM(c)}.` }))); };
  const shadow = r => { const p = one(r, 'PRNBQK'.split('')); return pick(null, 'Whose shadow is this?', mix(r, [p, ...others(r, p, 2)]).map(c => ({ pc: c, ok: c === p, say: 'Look at the top of the shadow.' })), { shade: p, after: `It's the ${NM(p)}!` }); };
  const HOME = 'RNBQKBNR';
  const home = (r, f) => { const pos = C.empty(); for (let i = 0; i < 8; i++) { if (i !== f) pos.b[56 + i] = HOME[i]; pos.b[48 + i] = 'P'; } const p = HOME[f]; return pick(null, 'Who lives on the glowing square?', mix(r, [p, ...mix(r, 'RNBQK'.split('').filter(x => x !== p)).slice(0, 2)]).map(c => ({ pc: c, ok: c === p, say: 'Look at the other side of the board for a clue!' })), { board: { pos, n: 8, glow: [56 + f], small: 1 } }); };
  const colour = (r, l) => { const pos = C.empty(); return { k: 'tap', who: null, text: `Tap 5 ${l ? 'light' : 'dark'} squares!`, pos, n: 4, targets: C.squares(4).filter(i => ((i >> 3) + i % 8) % 2 === (l ? 0 : 1)), need: 5, why: l ? 'Light squares are the pale ones.' : 'Dark squares are the strong colour.' }; };
  const PTS = { P: 1, N: 3, B: 3, R: 5, Q: 9 };
  const worth = r => { const [a, b] = one(r, [['P', 'N'], ['R', 'B'], ['Q', 'R'], ['P', 'Q'], ['N', 'R'], ['Q', 'B'], ['P', 'R']]); const w = PTS[a] > PTS[b] ? a : b; return pick(null, 'Who is worth more points?', mix(r, [a, b]).map(c => ({ pc: c, pts: PTS[c], ok: c === w, say: `The ${NM(w)} is worth more.` }))); };
  const isl = (t, skill, steps) => ({ t, skill, steps });
  const S = (t, f, x) => ({ t, f, ...x });
  const intro = p => say(p, `Hello! I am the ${NM(p)}. ${HOW[p]}`, { demo: DEMO[p] });
  const pieceStops = (p, big) => [
    S(`Meet the ${NM(p)}`, r => [intro(p), trace(r, p, 5, p === 'P' ? 2 : 2), trace(r, p, 5, 3), trace(r, p, 5, 3)], { p }),
    S(p === 'P' ? 'Pawn steps' : `Where can it go?`, r => p === 'P' ? [stars(r, p, 5, 1), where(r, p, 5), stars(r, p, 6, 3), where(r, p, 5)] : [stars(r, p, 5, 1), where(r, p, big ? 4 : 5), where(r, p, big ? 4 : 5), where(r, p, 5, 2)], { p }),
    S(p === 'P' ? 'March to a Queen' : `Star hunt`, r => p === 'P' ? [say('P', 'If I reach the very last row, I turn into a Queen! Watch me go.', { demo: { n: 8, p: 'P', path: ['d5', 'd6', 'd7', 'd8'], turn: 'Q' } }), ...[0, 1].map(() => { const f = ri(r, 8), pos = C.empty(); pos.b[24 + f] = 'P'; return { k: 'walk', who: 'P', text: 'March to the last row and become a Queen!', q: { pos, n: 8, from: 24 + f, stars: [f] } }; }), stars(r, 'P', 6, 3)] : [stars(r, p, 5, 2, 1), stars(r, p, 6, 3, 3), stars(r, p, 6, 4, 4), sneak(r, p)], { p })
  ];
  const ISLANDS = [
    isl('Hello Meadow', 'Knows the board and all six pieces', [
      S('Meet the board', r => [say(null, 'This is a chess board. It has light squares and dark squares, like a blanket!', { demo: { n: 8, empty: 1 } }), colour(r, true), colour(r, false)]),
      S('Six new friends', r => [say(null, 'Six kinds of pieces live here. Come and say hello!', { cast: 1 }), say('K', 'I am the King. Look for the cross on my crown. Keep me safe!'), say('Q', 'I am the Queen. My crown has lots of points. I am very strong.'), say('R', 'I am the Rook. I look like a castle tower.'), say('B', 'I am the Bishop. I wear a tall pointy hat with a little cut in it.'), say('N', 'I am the Knight. I am a horse. Neigh!'), say('P', 'I am a Pawn. I am small, but there are lots of us!')]),
      S('Find the friend', r => [0, 1, 2, 3, 4].map(() => findPiece(r))),
      S('Shadow match', r => [0, 1, 2, 3].map(() => shadow(r))),
      S('Memory pairs', r => [{ k: 'pairs', text: 'Turn over two cards. Find the matching friends!', ps: mix(r, 'PRNBQK'.split('')).slice(0, 3) }, { k: 'pairs', text: 'More cards! Can you find them all?', ps: mix(r, 'PRNBQK'.split('')).slice(0, 4) }]),
      S('Everyone home', r => [say(null, 'Every piece has a home. Rooks in the corners, then Knights, then Bishops. The King and Queen are in the middle.', { demo: { n: 8, start: 1 } }), ...mix(r, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4).map(f => home(r, f))])
    ]),
    isl('Straight Sands', 'Moves the Rook and the Bishop', [...pieceStops('R'), ...pieceStops('B')]),
    isl('Royal Garden', 'Moves the Queen and the King', [...pieceStops('Q', 1), ...pieceStops('K')]),
    isl('Pony Fields', 'Moves the Knight and the Pawn', [...pieceStops('N'), ...pieceStops('P')]),
    isl('Capture Cove', 'Captures pieces and knows what they are worth', [
      S('My first capture', r => [say('R', 'To capture, land on a dark piece. Then it leaves the board!', { demo: { n: 5, p: 'R', path: ['a1', 'a4', 'd4'], foes: { a4: 'n', d4: 'b' } } }), eat(r, 'R', 5, 1), eat(r, 'R', 5, 2), eat(r, 'B', 5, 2)]),
      S('Hop and capture', r => [eat(r, 'N', 5, 1), eat(r, 'N', 5, 2), eat(r, 'K', 5, 3), eat(r, 'Q', 6, 4)]),
      S('Pawn captures', r => [say('P', 'I walk straight, but I capture on the slant. Tricky!', { demo: { n: 5, p: 'P', path: ['b2', 'c3', 'd4'], foes: { c3: 'n', d4: 'r' } } }), eat(r, 'P', 6, 1), eat(r, 'P', 6, 2), eat(r, 'P', 6, 3)]),
      S('Piece points', r => [say(null, 'Pawns are worth 1 point. Knights and Bishops 3. Rooks 5. The Queen is worth 9!', { worth: 1 }), worth(r), worth(r), worth(r)]),
      S('Pick the big one', r => [big(r, 'R'), big(r, 'B'), big(r, 'N'), big(r, 'Q')]),
      S('Free snacks', r => [free(r, 'R'), free(r, 'B'), free(r, 'N'), free(r, 'Q')])
    ]),
    isl('Guard Castle', 'Spots danger, attacks and defends', [
      S('Who is in danger?', r => [say('Q', 'Before every move, look around. Can a dark piece get me?', { demo: { n: 5, p: 'r', path: ['e4', 'b4', 'e4'], foes: { a4: 'Q' } } }), danger(r), danger(r), danger(r)]),
      S('Run away!', r => [0, 1, 2, 3].map(() => save(r))),
      S('Guard a friend', r => [say('R', 'Friends look after friends. If they capture you, I capture back!', { demo: { n: 5, p: 'R', path: ['a1', 'a3', 'a1'], foes: { d3: 'N' } } }), guard(r), guard(r), guard(r)]),
      S('Attack!', r => [attack(r, 'R'), attack(r, 'B'), attack(r, 'N'), attack(r, 'Q')]),
      S('Sneaky path', r => [sneak(r, 'R'), sneak(r, 'N'), sneak(r, 'B'), sneak(r, 'K')]),
      S('Castle patrol', r => mix(r, [danger(r), save(r), guard(r), attack(r, one(r, ['R', 'B', 'N'])), free(r, one(r, ['R', 'B', 'N']))]))
    ]),
    isl('King Peak', 'Knows check, castling and checkmate', [
      S('What is check?', r => [say('K', 'When a dark piece points at me, that is called check. I have to get safe!', { demo: { n: 5, p: 'r', path: ['e1', 'e4', 'e1'], foes: { a4: 'K' } } }), isCheck(r, true), isCheck(r, false), isCheck(r), isCheck(r)]),
      S('Give a check', r => [check(r, 'R'), check(r, 'B'), check(r, 'N'), check(r, 'Q')]),
      S('Escape!', r => [0, 1, 2, 3].map(() => escape(r))),
      S('Castling', r => [say('K', 'Once a game I can do something special. I slide two steps, and the Rook hops over me!', { castle: 1 }), castle(r, 'K'), castle(r, 'Q')]),
      S('Checkmate', r => [say('Q', 'Checkmate means the King is in check and has nowhere to go. That wins the game!', { matePic: 1 }), mate(r, 'qk'), mate(r, 'back'), mate(r, 'rr')]),
      S('Checkmate star', r => mix(r, MATES).slice(0, 4).map(k => mate(r, k)))
    ]),
    isl('Trick Tower', 'Uses forks, pins and skewers', [
      S('Knight forks', r => [say('N', 'A fork pokes two pieces at once. They can only save one!', { demo: { n: 5, p: 'N', path: ['a2', 'c3', 'a2'], foes: { b5: 'r', d5: 'q' } } }), fork(r, 'N'), fork(r, 'N'), fork(r, 'N')]),
      S('More forks', r => [fork(r, 'P'), fork(r, 'Q'), fork(r, 'B'), fork(r, 'R')]),
      S('The pin', r => [say('B', 'A pin means a piece is stuck. If it moves, its King is in trouble!', { demo: { n: 5, p: 'B', path: ['c1', 'a3', 'c1'], foes: { c5: 'k', b4: 'n' } } }), pin(r), pin(r), pin(r)]),
      S('The skewer', r => [say('R', 'A skewer goes right through! The King moves away, and I take the piece behind.', { demo: { n: 5, p: 'R', path: ['a1', 'a4', 'a1'], foes: { c4: 'k', e4: 'q' } } }), skewer(r), skewer(r), skewer(r)]),
      S('Trick mix', r => mix(r, [fork(r, 'N'), pin(r), skewer(r), fork(r, one(r, ['Q', 'P'])), mate(r)])),
      S('Tower champion', r => [mate(r), fork(r, 'N'), save(r), free(r, 'Q'), mate(r)])
    ])
  ];
  ISLANDS.forEach((s, i) => s.steps.forEach((x, j) => { x.id = `${i}-${j}`; x.st = `${A.SETS[i][0]}-${A.ORDER[j]}`; }));

  // ---- eagle eye games ----
  const sq = r => ri(r, 64);
  const lightSq = i => ((i >> 3) + i % 8) % 2 === 0;
  const EYES = [
    { id: 'find', t: 'Find the square', d: 'Letters go across, numbers go up', lv: ['With labels', 'More squares', 'No labels'], f: (l, r) => [...(l === 0 ? [say(null, 'Every square has a name! First the letter, then the number. This Rook is on c, 4. That is c4!', { demo: { n: 8, p: 'R', path: ['a1', 'c1', 'c4'], names: 1 } })] : []), ...Array.from({ length: l ? 8 : 5 }, () => { const n = l ? 8 : 5, t = one(r, C.squares(n)); return { k: 'tap', text: `Find ${name(t)}!`, big: name(t), pos: C.empty(), n, coords: l < 2 ? 2 : 0, targets: [t], need: 1, tell: 1 }; })] },
    { id: 'name', t: 'Name that square', d: 'What is the glowing square called?', lv: ['Small board', 'Big board', 'No labels'], f: (l, r) => Array.from({ length: 6 }, () => { const n = l ? 8 : 5, t = one(r, C.squares(n)); const o = mix(r, C.squares(n).filter(x => x !== t && (x % 8 === t % 8 || x >> 3 === t >> 3))).slice(0, 2); return pick(null, 'What is the glowing square called?', mix(r, [t, ...o]).map(x => ({ l: name(x), ok: x === t, say: 'Letter first, then the number.' })), { board: { pos: C.empty(), n, glow: [t], coords: l < 2 ? 2 : 0 }, after: `Yes, ${name(t)}!` }); }) },
    { id: 'colour', t: 'Light or dark?', d: 'Know the colour of a square', lv: ['Look at the board', 'Faded board', 'Eyes closed!'], f: (l, r) => Array.from({ length: 6 }, () => { const t = l ? sq(r) : one(r, C.squares(5)); return pick(null, `Is ${name(t)} light or dark?`, [{ l: 'Light', ok: lightSq(t), sw: 'l' }, { l: 'Dark', ok: !lightSq(t), sw: 'd' }], { big: name(t), board: l === 2 ? { pos: C.empty(), n: 8, blank: 1, coords: 2 } : { pos: C.empty(), n: l ? 8 : 5, coords: 2, ring: l ? [] : [t], fade: l === 1 }, keep: 1, tell: l === 2 ? null : 1 }); }) },
    { id: 'draw', t: 'Trace the names', d: 'Draw a to h and 1 to 8', lv: ['Letters a to d', 'Letters e to h', 'Numbers 1 to 8'], f: (l, r) => (l === 0 ? 'abcd' : l === 1 ? 'efgh' : '12345678').split('').map(g => ({ k: 'trace', glyph: g, text: `Trace ${l < 2 ? 'the letter' : 'the number'} ${g}!` })) },
    { id: 'read', t: 'Read the move', d: 'Chess writing, like Nf3', lv: ['Two pieces', 'All pieces', 'Which is it?'], f: (l, r) => [...(l === 0 ? [say(null, 'Chess has secret writing! R is Rook, B is Bishop, Q is Queen, K is King. The Knight is N, because King took the K! Pawns have no letter.', { letters: 1 })] : []), ...Array.from({ length: 5 }, () => { const q = M.read(r, l === 0 ? ['N', 'R', 'B'] : ['N', 'B', 'R', 'Q', 'K', 'P']); if (l < 2) return { k: 'move', big: q.san, text: `Play this move: ${speakSan(q.san)}.`, q, coords: 2, why: `First find the ${q.san[0] === q.san[0].toLowerCase() ? 'Pawn' : NM(q.san[0])}. Then find ${q.san.slice(-2)}.`, quick: 1 }; const m = q.sol[0]; const bad = [...new Set(q.allow.map(x => C.san(q.pos, x[0], x[1])))].filter(x => x !== q.san); return pick(null, 'The arrow shows a move. How do we write it?', mix(r, [q.san, ...mix(r, bad).slice(0, 2)]).map(x => ({ l: x, ok: x === q.san, say: 'Piece letter first, then the square.' })), { board: { pos: q.pos, n: 8, coords: 2, arrow: m } }); })] },
    { id: 'flash', t: 'Peek and remember', d: 'Look, then find who was hiding', lv: ['2 friends', '3 friends', '5 friends'], f: (l, r) => Array.from({ length: 5 }, () => { const n = [4, 5, 6][l], pos = C.empty(); const ps = mix(r, 'PRNBQK'.split('')).slice(0, [2, 3, 5][l]); const at = mix(r, C.squares(n)); ps.forEach((p, i) => pos.b[at[i]] = p); return { k: 'flash', text: 'Look carefully! They are about to hide.', pos, n, ask: ps[0], at: at[0], ms: [3200, 3800, 5000][l] }; }) }
  ];
  EYES.forEach((e, j) => e.st = `owl-${A.ORDER[j]}`);
  function speakSan(s) { if (s === 'O-O') return 'castle short'; const p = s[0] === s[0].toLowerCase() ? 'Pawn' : NM(s[0]); return `${p} ${s.includes('x') ? 'captures on' : 'to'} ${s.slice(-2)}`; }

  // ---- random pool for daily puzzles and adventures. "need" = stop the child has finished ----
  const POOL = {
    stars: { t: 'Star hunt', f: (r, ps) => stars(r, one(r, ps), 6, 3, 3) }, trace: { t: 'Trace the trail', f: (r, ps) => trace(r, one(r, ps), 5, 3), adv: 1 },
    where: { t: 'Where can it go?', f: (r, ps) => where(r, one(r, ps), 5, 2) }, sneak: { t: 'Sneaky path', f: (r, ps) => sneak(r, one(r, ps.filter(p => p !== 'P'))) },
    find: { t: 'Find the square', f: r => { const t = one(r, C.squares(6)); return { k: 'tap', text: `The treasure is under ${name(t)}. Tap it!`, big: name(t), pos: C.empty(), n: 6, coords: 2, targets: [t], need: 1, tell: 1 }; } },
    shadow: { t: 'Shadow match', f: r => shadow(r), adv: 1 }, flash: { t: 'Peek and remember', f: r => EYES[5].f(1, r)[0] },
    eat: { t: 'Capture them all', need: '4-0', f: r => eat(r, one(r, ['R', 'B', 'N', 'Q']), 6, 3) }, big: { t: 'Pick the big one', need: '4-4', f: r => big(r, one(r, ['R', 'B', 'N', 'Q'])) }, free: { t: 'Free snack', need: '4-5', f: r => free(r, one(r, ['R', 'B', 'N', 'Q'])) },
    danger: { t: 'Who is in danger?', need: '5-0', f: r => danger(r) }, save: { t: 'Run away!', need: '5-1', f: r => save(r) }, guard: { t: 'Guard a friend', need: '5-2', f: r => guard(r) }, attack: { t: 'Attack!', need: '5-3', f: r => attack(r, one(r, ['R', 'B', 'N', 'Q'])) },
    check: { t: 'Give a check', need: '6-1', f: r => check(r, one(r, ['R', 'B', 'N', 'Q'])) }, escape: { t: 'Escape!', need: '6-2', f: r => escape(r) }, mate: { t: 'Checkmate in one', need: '6-4', f: r => mate(r), top: 1 },
    fork: { t: 'Make a fork', need: '7-0', f: r => fork(r, 'N') }, pin: { t: 'Make a pin', need: '7-2', f: r => pin(r) }, skewer: { t: 'Make a skewer', need: '7-3', f: r => skewer(r) }
  };
  const STORY = {
    pirate: { o: 'pirate', place: 'Pirate Bay', things: ['the golden compass', 'the captain\'s hat', 'the singing shell', 'the treasure map', 'the silver bell'], foe: 'a cheeky crab', bits: ['The waves are bouncy today. Hold on!', 'A parrot shouts a clue.', 'Something shiny is under the sand.', 'The crab snaps its claws. Click clack!', 'A secret cave! It is dark inside.', 'The ship\'s wheel spins round and round.'] },
    space: { o: 'space', place: 'the Purple Moon', things: ['the fallen star', 'the rocket key', 'the moon lamp', 'the robot\'s smile', 'the comet\'s tail'], foe: 'a giggling alien', bits: ['Three, two, one, blast off!', 'Mind the moon holes. Boing!', 'A friendly robot beeps hello.', 'A comet zooms past your nose.', 'The alien hides behind a rock.', 'You float upside down. Whee!'] },
    candy: { o: 'chef', place: 'Candy Hills', things: ['the biggest gumdrop', 'the rainbow whisk', 'the birthday cake', 'the jelly crown', 'the honey spoon'], foe: 'a sticky slug', bits: ['The path is made of biscuits. Crunch!', 'A lollipop tree points the way.', 'Oh no, a river of custard!', 'The slug leaves a sugar trail.', 'It is raining sprinkles.', 'A gingerbread door creaks open.'] },
    snow: { o: 'snow', place: 'Snowy Mountain', things: ['the warm mitten', 'the ice crystal', 'the baby penguin', 'the red sled', 'the hot cocoa cup'], foe: 'a sleepy yeti', bits: ['Your boots go squeak, squeak, squeak.', 'A snowball rolls by. Jump!', 'The yeti snores very loudly.', 'The ice bridge looks slippery.', 'A penguin waves its wing.', 'You found big footprints!'] },
    jungle: { o: 'flower', place: 'the Giggle Jungle', things: ['the monkey\'s banana', 'the lost butterfly', 'the drum of rain', 'the jade frog', 'the tiger\'s stripe'], foe: 'a tickly snake', bits: ['The leaves are bigger than you!', 'A monkey copies everything you do.', 'Swing on the vine. Wheee!', 'The snake hisses a riddle.', 'Shh, a tiger is napping.', 'A waterfall hides a door.'] },
    castle: { o: 'knight', place: 'Wobbly Castle', things: ['the king\'s crown', 'the friendly dragon', 'the brave shield', 'the royal trumpet', 'the magic key'], foe: 'a grumpy ghost', bits: ['The drawbridge goes clank, clank.', 'A suit of armour winks at you.', 'The stairs go up, and up, and up.', 'The ghost says boo, very quietly.', 'A dragon sneezes. Achoo!', 'There is a door behind the painting.'] },
    magic: { o: 'wizard', place: 'the Whispering Woods', things: ['the wizard\'s wand', 'the talking book', 'the moon potion', 'the flying broom', 'the glow mushroom'], foe: 'a naughty pixie', bits: ['The trees whisper your name.', 'Your shoes start to sparkle.', 'A toad wears a tiny hat.', 'The pixie swaps the signs around!', 'The potion goes glug, glug, pop.', 'An owl asks a question.'] },
    desert: { o: 'cowboy', place: 'the Singing Sands', things: ['the genie\'s lamp', 'the camel\'s scarf', 'the golden cat', 'the magic carpet', 'the cool blue pearl'], foe: 'a sneaky fox', bits: ['The sand sings under your feet.', 'A camel wants to come along.', 'The pyramid has a tiny door.', 'The fox runs in a circle.', 'You find a pool of cool water.', 'A cactus gives you a flower.'] }
  };
  G.Lessons = { ISLANDS, EYES, POOL, STORY, HOW, NM };
})(window);
