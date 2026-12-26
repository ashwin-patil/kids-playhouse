// Patterns, eye games, mazes and stories.
(function (G) {
  const C = G.Chess, A = G.Art, { ri, one, mix, name, idx } = C, W = C.white, NM = c => A.NAMES[c.toLowerCase()];
  const HOW = { R: 'I go straight.', B: 'I go on the slant.', Q: 'I go straight and on the slant.', K: 'I take one step, any way.', N: 'I jump in an L.', P: 'I walk forward and capture on the slant.' };
  const far = (i, k) => Math.max(Math.abs((i >> 3) - (k >> 3)), Math.abs(i % 8 - k % 8)) > 1;
  const ray = (b, z, f) => { const dy = Math.sign((f >> 3) - (z >> 3)), dx = Math.sign(f % 8 - z % 8); let y = (f >> 3) + dy, x = f % 8 + dx; while (y >= 0 && x >= 0 && y < 8 && x < 8) { if (b[y * 8 + x]) return y * 8 + x; y += dy; x += dx; } return -1; };
  const foe = c => c && c !== '#' && !W(c), big = c => foe(c) && c !== 'p', slid = c => c && 'RBQ'.includes(c);
  const near = k => [-9, -8, -7, -1, 1, 7, 8, 9].map(d => k + d).filter(j => j >= 0 && j < 64 && Math.abs(j % 8 - k % 8) < 2);

  // t = title, look = what the picture is, go = the job, no = when it is not there yet
  const PAT = {
    snack: { t: 'Lonely snack', look: 'A lonely snack is a piece that nobody guards. You can take it, and nobody takes you back!', go: 'One dark piece has no helper. Take the lonely snack!', no: 'Look for a dark piece with no friends guarding it.' },
    kfork: { t: 'Knight fork', look: 'A knight fork pokes two big pieces in one jump. They can\'t both run away!', go: 'Jump the Knight so it attacks two big pieces!', no: 'Find an L jump that touches two big pieces.' },
    pfork: { t: 'Pawn fork', look: 'A tiny pawn can poke two big pieces, one with each hand!', go: 'Push a pawn so it attacks two big pieces!', no: 'A pawn attacks on the slant, one on each side.' },
    qfork: { t: 'Queen fork', look: 'The Queen sees so many ways. She can poke two pieces from far away!', go: 'Move the Queen so she attacks two pieces at once!', no: 'Find a safe square where the Queen sees two pieces.' },
    pin: { t: 'The pin', look: 'A pin makes a piece freeze. Its King is hiding right behind it, so it can\'t move away!', go: 'Freeze a dark piece! Line up with it and the King behind.', no: 'Make a line: you, a dark piece, then the King.' },
    skewer: { t: 'The skewer', look: 'A skewer pokes right through. The King runs away, and you take the piece behind!', go: 'Poke the big piece in front, and win the one behind!', no: 'Make a line: you, the big one, then another piece behind.' },
    disc: { t: 'Surprise door', look: 'One piece steps away like a door opening, and a friend behind it attacks! Surprise!', go: 'Open the surprise door! Move one piece so the friend behind it attacks.', no: 'Which piece is standing in its friend\'s way? Move that one.' },
    guard: { t: 'Tickle the guard', look: 'A dark piece is guarding a friend. Take the guard first, and then the friend is all alone!', go: 'Take the guard, so its friend has no helper!', no: 'Who is doing the guarding? Take that one.' },
    back: { t: 'Trapped at home', mate: 1, look: 'The King is stuck behind his own pawns. A Rook or Queen slides to the last row. Checkmate!', go: 'The King is stuck behind his pawns. Checkmate him on the last row!', no: 'Slide to the very last row, where the King can\'t climb out.' },
    ladder: { t: 'The ladder', mate: 1, look: 'Two strong pieces climb together, like feet on a ladder. One guards a row, the other gives check. Checkmate!', go: 'One piece guards the row. Use the other for checkmate!', no: 'Keep one piece as a wall, and check with the other.' },
    kiss: { t: 'Queen\'s kiss', mate: 1, look: 'The Queen steps right next to the dark King, and her own King keeps her safe. Mwah! Checkmate!', go: 'Give the King a kiss! Put the Queen right next to him, with your King helping.', no: 'The Queen must stand next to the dark King, and next to your King.' },
    helper: { t: 'Helper far away', mate: 1, look: 'The Queen steps right next to the King, and a friend far away keeps her safe. Checkmate!', go: 'Put the Queen next to the King, where a friend guards her. Checkmate!', no: 'Find a square next to the King that one of your pieces is guarding.' },
    smother: { t: 'The big squeeze', mate: 1, look: 'The King is squeezed in by all his own friends. The Knight hops over. Checkmate!', go: 'The King is all squeezed in! Hop the Knight for checkmate!', no: 'Which Knight jump touches the King?' },
    corner: { t: 'Corner trap', mate: 1, look: 'The King is in the corner. The Rook stands next to him, and the Knight guards the Rook. Checkmate!', go: 'Trap the King in the corner. The Knight will guard your Rook!', no: 'Put the Rook next to the King, on a square the Knight guards.' },
    shield: { t: 'Run, block, take', look: 'When you are in check there are three ways to be safe. Run away, block with a friend, or take the bully!', go: 'You are in check! Run, block or take.', no: 'Your King is still in check. Run, block, or take the bully!' },
    mate2: { t: 'Two-step mate', mate: 1, look: 'Sometimes checkmate takes two steps. First chase the King with a check, then finish him off!', go: 'Checkmate in two moves! Start with a check that leaves the King only bad squares.', no: 'Try a different check. Where will the King have to go?' }
  };
  const GROUPS = [['Grabbing tricks', ['snack', 'kfork', 'pfork', 'qfork']], ['Line tricks', ['pin', 'skewer', 'disc', 'guard']], ['Checkmate pictures', ['back', 'ladder', 'kiss', 'helper']], ['Clever tricks', ['smother', 'corner', 'shield', 'mate2']]];
  const KINDS = GROUPS.flatMap(g => g[1]), START = ['snack', 'kfork', 'pin', 'back'];

  const ROWS = {}; const rows = (k, l) => ROWS[k + l] || (ROWS[k + l] = G.BANK[k][l].split('\n'));
  function get(id) {                                              // "kfork/1/23/1" -> puzzle (last digit: mirror image)
    const [k, l, n, m] = id.split('/'), R = rows(k, l), [f, s] = R[+n % R.length].split(' '), pos = C.fromFen(f + ' w'); let sol = s.split(',').map(x => [idx(x.slice(0, 2)), idx(x.slice(2))]);
    if (+m) { const fl = i => (i & 56) + 7 - i % 8; pos.b = pos.b.map((_, i, b) => b[fl(i)]); sol = sol.map(x => x.map(fl)); }
    return { kind: k, lv: +l, pos, sol };
  }
  const allMoves = (s, loose) => { const o = []; for (let i = 0; i < 64; i++) if (s.b[i] && W(s.b[i])) for (const z of loose ? C.pseudo(s, i) : C.legal(s, i)) o.push([i, z]); return o; };
  // arrows that show why a move works
  function why(k, s, t, a, z) {
    const b = t.b, king = b.indexOf('k'), R = C.reach(b, z), sup = () => { const i = b.findIndex((c, j) => c && W(c) && j !== z && C.reach(b, j).includes(z)); return i < 0 ? [] : [[i, z]]; };
    if (k === 'kfork' || k === 'pfork' || k === 'qfork') return R.filter(j => big(b[j])).map(j => [z, j]);
    if (k === 'pin' || k === 'skewer') { const f = R.find(j => big(b[j]) && ray(b, z, j) >= 0 && big(b[ray(b, z, j)])); return f === undefined ? [] : [[z, ray(b, z, f)]]; }
    if (k === 'disc') { const o = []; b.forEach((c, i) => { if (i !== z && slid(c)) { const was = C.reach(s.b, i); C.reach(b, i).forEach(j => { if ((b[j] === 'k' || b[j] === 'q') && !was.includes(j)) o.push([i, j]); }); } }); return o; }
    if (k === 'guard') { const o = []; C.reach(s.b, z).forEach(j => { if (big(b[j]) && b[j] !== 'k' && !C.attacked(b, j, false)) b.forEach((c, i) => { if (c && W(c) && C.reach(b, i).includes(j)) o.push([i, j]); }); }); return o.slice(0, 1); }
    if (k === 'ladder') { const o = b.findIndex((c, i) => (c === 'R' || c === 'Q') && i !== z); if (o < 0) return [[z, king]]; const row = Math.abs((o >> 3) - (king >> 3)) === 1 && king >> 3 === z >> 3, end = row ? (o & 56) + (king % 8 > o % 8 ? 7 : 0) : o % 8 + (king >> 3 > o >> 3 ? 56 : 0); return [[z, king], ...(end !== o ? [[o, end]] : [])]; }
    if (['kiss', 'helper', 'corner'].includes(k)) return [...sup(), [z, king]];
    if (k === 'shield' || k === 'snack') return []; return R.includes(king) ? [[z, king]] : [];
  }
  // is this picture already on the board (light side)?
  function has(k, pos) {
    const b = pos.b, king = b.indexOf('k'), any = f => b.some((c, i) => c && W(c) && f(c, i));
    const two = p => any((c, i) => c === p && C.reach(b, i).filter(j => big(b[j])).length > 1);
    const line = f => any((c, i) => slid(c) && C.reach(b, i).some(j => { const q = ray(b, i, j); return q >= 0 && f(b[j], b[q]); }));
    if (k === 'kfork') return two('N'); if (k === 'pfork') return two('P'); if (k === 'qfork') return two('Q');
    if (k === 'pin') return line((x, y) => foe(x) && x !== 'k' && y === 'k'); if (k === 'skewer') return line((x, y) => (x === 'k' || x === 'q') && big(y));
    if (!C.mate({ ...pos, t: 'b' })) return false;
    const ch = b.findIndex((c, i) => c && W(c) && C.reach(b, i).includes(king)), c = b[ch], K = b.indexOf('K');
    return { back: 'RQ'.includes(c) && king < 8 && ch < 8 && near(king).filter(j => j > 7 && foe(b[j])).length > 1, ladder: b.filter(x => x === 'R' || x === 'Q').length > 1 && far(ch, king) && 'RQ'.includes(c), kiss: c === 'Q' && !far(ch, king) && !far(ch, K), helper: c === 'Q' && !far(ch, king) && far(ch, K), smother: c === 'N', corner: c === 'R' && !far(ch, king) }[k];
  }
  const after = q => C.move(q.pos, ...q.sol[0]);

  // ---------- tasks ----------
  const say = (who, text, x) => ({ k: 'say', who, text, ...x });
  const pick = (who, text, opts, x) => ({ k: 'pick', who, text, opts, ...x });
  const rid = (r, k, l) => `${k}/${l}/${ri(r, rows(k, l).length)}/${ri(r, 2)}`;
  const SPOT = ['kfork', 'pfork', 'qfork', 'pin', 'skewer', 'back', 'ladder', 'kiss', 'helper', 'smother', 'corner'];
  function which(r, k, n = 3, l = 0) {
    const fam = SPOT.filter(x => x !== k && !!PAT[x].mate === !!PAT[k].mate), good = get(rid(r, k, l)), o = [{ mini: after(good), ok: 1, hl: good.sol[0][1], arr: why(k, good.pos, after(good), ...good.sol[0]) }];
    for (let j = 0; o.length < n && j < 200; j++) { const q = get(rid(r, one(r, fam), l)), p = r() < .35 ? q.pos : after(q); if (!has(k, p) && !(PAT[k].mate && !C.mate({ ...p, t: 'b' }) && r() < .5)) o.push({ mini: p, hl: p === q.pos ? -1 : q.sol[0][1], say: `No ${PAT[k].t.toLowerCase()} there. Look at another board.` }); }
    return pick(null, `Which board shows ${/^The |'s/.test(PAT[k].t) ? PAT[k].t[0].toLowerCase() + PAT[k].t.slice(1) : 'a ' + PAT[k].t.toLowerCase()}?`, mix(r, o), { minis: 1, after: 'Sharp eyes! That is the one.' });
  }
  function point(r, k, l = 0) {                                   // tap the important piece
    const q = get(rid(r, k, l)), [a, z] = q.sol[0], t = after(q), T = (text, targets, pos, no) => ({ k: 'tap', text, pos, n: 8, targets, need: targets.length, why: no });
    if (/fork/.test(k)) { const g = C.reach(t.b, z).filter(j => big(t.b[j])); return { ...T(`This ${NM(t.b[z])} is making a fork! Tap ${g.length === 2 ? 'both' : 'all'} the pieces it is poking.`, g, t, PAT[k].no), from: z }; }
    if (k === 'snack') return T('Tap the dark piece that nobody guards!', [...new Set(q.sol.map(x => x[1]))], q.pos, 'That one has a helper, or you can\'t reach it.');
    if (k === 'guard') return T('Which dark piece is the guard? Tap it!', [...new Set(q.sol.map(x => x[1]))], q.pos, PAT.guard.no);
    if (k === 'disc') return T('Which light piece is the door? Tap the one that should step away!', [...new Set(q.sol.map(x => x[0]))], q.pos, PAT.disc.no);
    if (k === 'shield') { const K = q.pos.b.indexOf('K'), g = []; q.pos.b.forEach((c, i) => { if (foe(c) && C.reach(q.pos.b, i).includes(K)) g.push(i); }); return T('Who is giving check to your King? Tap the bully!', g, q.pos, 'Not that one. Who can reach your King?'); }
    return T('Tap the dark King that is trapped!', [t.b.indexOf('k')], t, 'Look for the dark crown with a cross.');
  }
  const solve = (id, name) => { const q = get(id); return { k: 'solve', id, q, named: name, who: q.kind === 'shield' ? 'K' : null, text: name ? PAT[q.kind].go : q.kind === 'shield' ? PAT.shield.go : q.kind === 'mate2' ? 'Checkmate in two moves! Can you see it?' : PAT[q.kind].mate ? 'The dark King is in trouble. Find checkmate!' : 'There is a trick hiding here. Can you spot it?' }; };
  const demo = (r, k) => { const id = `${k}/0/${ri(r, 12)}/${ri(r, 2)}`, q = get(id); return say(null, PAT[k].look, { show: q }); };

  // ---------- six eye games, levels 1 to 5 ----------
  const HATS = A.SETS.map(s => s[0]);
  const spread = (r, n, k) => { const s = C.empty(); mix(r, C.squares(n)).slice(0, k).forEach(i => s.b[i] = one(r, 'RNBQKrnbqk'.split(''))); return s; };
  const EYES = {
    twin: { t: 'Twin boards', d: 'Find the board that is just the same', f(l, r) {
      const n = l < 3 ? 4 : 5, s = spread(r, n, 2 + l), o = [{ mini: s, n, ok: 1 }];
      for (let j = 0; o.length < (l < 2 ? 3 : 4) && j < 300; j++) { const c = C.copy(s), i = one(r, C.squares(n).filter(x => c.b[x])), v = ri(r, 3); if (v === 0) { const z = one(r, near(i).filter(x => C.inn(x, n) && !c.b[x])); if (z === undefined) continue; c.b[z] = c.b[i]; c.b[i] = null; } else if (v === 1) c.b[i] = W(c.b[i]) ? c.b[i].toLowerCase() : c.b[i].toUpperCase(); else { const x = one(r, 'RNBQK'.split('').filter(y => y !== c.b[i].toUpperCase())); c.b[i] = W(c.b[i]) ? x : x.toLowerCase(); } if (o.every(x => x.mini.b.join() !== c.b.join())) o.push({ mini: c, n, say: 'Nearly! One piece is different. Look again.' }); }
      return pick(null, 'Which small board is the twin of the top board?', mix(r, o), { board: { pos: s, n, small: 1 }, minis: 1, tight: 1, after: 'Exactly the same!' });
    } },
    next: { t: 'What comes next?', d: 'Finish the parade of friends', f(l, r) {
      const unit = one(r, [['AB', 'AAB'], ['AAB', 'ABB', 'ABC'], ['ABC', 'AABB', 'ABCB'], ['ABCB', 'ABAC', 'AABC'], ['ABCD', 'ABCBA', 'AABCC']][l - 1]), ids = mix(r, 'PRNBQK'.split('')).slice(0, 4).map(c => ({ pc: r() < .5 ? c : c.toLowerCase(), hat: null }));
      if (l > 2) { const c = one(r, 'PRNBQK'.split('')), h = mix(r, HATS); ids.forEach((x, i) => { x.pc = c; x.hat = h[i]; }); }
      const len = Math.max(5, unit.length * 2 + ri(r, unit.length)), seq = Array.from({ length: len + 1 }, (_, i) => ids['ABCD'.indexOf(unit[i % unit.length])]), ans = seq[len];
      return pick(null, 'Who comes next in the parade?', mix(r, [ans, ...mix(r, ids.filter(x => x !== ans)).slice(0, 2)]).map(x => ({ ...x, ok: x === ans, say: 'Say the pattern out loud from the start. Then try again!' })), { parade: seq.slice(0, len), after: 'You cracked the pattern!' });
    } },
    which: { t: 'Spot the trick', d: 'Which board has the pattern?', f: (l, r) => which(r, one(r, l < 2 ? ['kfork', 'pin', 'pfork'] : l < 3 ? ['kfork', 'pfork', 'qfork', 'pin', 'skewer'] : SPOT), l < 3 ? 2 : 3, l < 4 ? 0 : 1) },
    mate: { t: 'Check or checkmate?', d: 'Can the King get away?', f(l, r) {
      const k = one(r, ['back', 'ladder', 'kiss', 'helper', 'corner', 'smother'].slice(0, 2 + l)), lv = Math.min(2, l >> 1); let p, yes = r() < .5, way = null;
      for (let j = 0; j < 80; j++) { const q = get(rid(r, k, lv)); if (yes) { p = after(q); break; } const m = allMoves(q.pos).map(x => C.move(q.pos, ...x)).filter(t => C.check(t, false) && C.all(t).length); if (m.length) { p = one(r, m); way = C.all(p)[0]; break; } }
      if (!p) { p = after(get(rid(r, 'back', 0))); yes = true; way = null; }
      const K = p.b.indexOf('k'); return pick(null, 'Is it just check, or is it checkmate?', [{ l: 'Just check', ok: !yes }, { l: 'Checkmate!', ok: yes }], { board: { pos: p, n: 8, hot: [K] }, showWay: way, after: yes ? 'Checkmate! There is no way out.' : 'Only check. There is a way out!', why: yes ? 'Try every square around the King. Is any of them safe?' : 'Look closely. There is a way out!' });
    } },
    build: { t: 'Remember the board', d: 'Look, then put them all back', f(l, r) { const n = l < 3 ? 4 : 5, s = C.empty(), at = mix(r, C.squares(n)), ps = mix(r, 'PRNBQK'.split('')).slice(0, 1 + l); ps.forEach((p, i) => s.b[at[i]] = r() < .5 ? p : p.toLowerCase()); return { k: 'rebuild', text: 'Look carefully! You will put them all back.', pos: s, n, at: at.slice(0, ps.length), ms: 2500 + ps.length * 900 }; } },
    xray: { t: 'X-ray eyes', d: 'See everything a piece can do', f(l, r) {
      for (; ;) {
        const n = l < 3 ? 6 : 8, s = C.empty(), p = one(r, l < 2 ? ['R', 'B'] : ['R', 'B', 'N', 'Q']), from = one(r, C.squares(n)); s.b[from] = p; mix(r, C.squares(n).filter(i => i !== from)).slice(0, 4 + l * 2).forEach(i => s.b[i] = one(r, l < 2 ? ['n', 'b', 'r'] : ['n', 'b', 'r', 'q', 'P', 'N'].filter(c => c !== 'P' || (i > 7 && i < 56))));
        const t = C.pseudo(s, from).filter(i => C.inn(i, n) && foe(s.b[i])); if (t.length >= Math.min(2 + (l > 3), p === 'B' ? 2 : 3) && t.length < 6) return { k: 'tap', who: p, text: `Tap every dark piece my ${NM(p)} eyes can see. There ${t.length === 1 ? 'is 1' : 'are ' + t.length}!`, pos: s, n, from, targets: t, need: t.length, why: `Something is in the way, or I don't move like that. ${HOW[p]}` };
      }
    } }
  };

  // ---------- mazes ----------
  function solver(m) {                                            // shortest way from a state; used to build mazes and to give hints
    const base = i => m.walls.includes(i) ? '#' : null;
    const board = s => { const b = Array.from({ length: 64 }, (_, i) => base(i)); m.foes.forEach(([i, c], j) => { if (s.f >> j & 1) b[i] = c; }); if (!s.k) b[m.door] = '#'; b[s.at] = s.p; return b; };
    const steps = s => { const b = board(s), o = []; for (const z of C.within({ b, c: '', e: -1 }, s.at, m.n)) { const c = b.slice(); c[s.at] = null; c[z] = s.p; const j = m.foes.findIndex(([i], x) => i === z && s.f >> x & 1); o.push({ z, bad: C.attacked(c, z, false), to: { at: z, p: m.hats[z] || s.p, k: s.k || z === m.key, f: j >= 0 ? s.f & ~(1 << j) : s.f }, eat: j >= 0 }); } return o; };
    const id = s => s.at + s.p + (s.k ? 1 : 0) + s.f;
    const path = s0 => { const seen = new Set([id(s0)]); let q = [[s0, null, 0]]; for (let h = 0; h < q.length && h < 9000; h++) { const [s, first, d] = q[h]; for (const x of steps(s)) { if (x.bad) continue; if (x.z === m.door && s.k) return { first: first === null ? x.z : first, d: d + 1 }; const i = id(x.to); if (!seen.has(i)) { seen.add(i); q.push([x.to, first === null ? x.z : first, d + 1]); } } } return null; };
    return { board, steps, path };
  }
  function maze(r, l) {
    for (let tries = 0; tries < 4000; tries++) {
      const n = l < 2 ? 5 : l < 4 ? 6 : 7, sq = mix(r, C.squares(n)), p = one(r, l < 2 ? ['R', 'B', 'K'] : ['R', 'B', 'N', 'K']), m = { n, walls: sq.splice(0, n + ri(r, n)), foes: [], hats: {}, start: sq.pop(), key: sq.pop(), door: sq.pop(), gem: sq.pop(), p };
      const f = l < 1 ? 0 : l < 3 ? 1 : 2; for (let i = 0; i < f; i++) m.foes.push([sq.pop(), one(r, ['r', 'b', 'n'])]);
      if (l > 1 && r() < .65) m.hats[sq.pop()] = one(r, ['R', 'B', 'N', 'K'].filter(x => x !== p));
      const S = solver(m), s0 = { at: m.start, p, k: false, f: (1 << m.foes.length) - 1 }; if (C.attacked(S.board(s0), m.start, false)) continue;
      const q = S.path(s0); if (!q || q.d < 3 + Math.min(l, 3) || q.d > 6 + l) continue;
      if (Object.keys(m.hats).length) { const w = solver({ ...m, hats: {} }).path(s0); if (w && w.d <= q.d) continue; }
      m.best = q.d; return m;
    }
    return maze(r, Math.max(0, l - 1));
  }
  const room = (r, l) => { const m = maze(r, l); return { k: 'room', who: m.p, m, text: Object.keys(m.hats).length ? 'Get the key, then the door! Step on a friend to change into them.' : 'Get the key, then go to the door!' }; };

  // ---------- quests ----------
  const BOSS = [['r', 'dragon', 'Captain Grumble'], ['b', 'robot', 'Doctor Beep'], ['n', 'ninja', 'Shadow Pony'], ['q', 'rock', 'Queen Loud'], ['k', 'bee', 'King Buzz'], ['p', 'detective', 'Mister Sneaky'], ['q', 'dragon', 'Madam Smoke'], ['k', 'robot', 'King Clank']];
  const LAND = {
    pirate: ['Pirate Bay', ['The tide is going out. Hop across the rocks!', 'A parrot squawks. Pattern! Pattern!', 'The bridge is made of old oars.', 'A crab waves you through the gate.', 'Something is humming under the sand.', 'The lighthouse blinks two times.']],
    space: ['the Purple Moon', ['Your boots float off the ground.', 'A robot door says, solve me please.', 'Moon mice are asleep in the crater.', 'A comet left a trail of glitter.', 'The stars are lined up in a row.', 'The rocket needs a clever pilot.']],
    candy: ['Candy Hills', ['The road is sticky with caramel.', 'A gumdrop gate is stuck shut.', 'The lollipops point in funny ways.', 'Marshmallow clouds roll past.', 'A biscuit bridge goes crunch.', 'The chocolate river bubbles.']],
    snow: ['Snowy Mountain', ['The wind blows. Whoosh!', 'An icy door has a puzzle on it.', 'Penguins stand in a pattern.', 'Your lantern glows on the snow.', 'The cave sparkles like stars.', 'A snow owl watches you.']],
    jungle: ['the Giggle Jungle', ['The vines make a maze.', 'A monkey guards the stone door.', 'Butterflies fly in pairs.', 'Drums go boom, boom, tap.', 'The old temple wakes up.', 'A frog knows the way.']],
    castle: ['Wobbly Castle', ['The hallway turns and turns.', 'A shield on the wall has a riddle.', 'The candles light up one by one.', 'A painting winks at you.', 'The stairs move by themselves!', 'A tiny ghost giggles.']],
    magic: ['the Whispering Woods', ['The trees moved. Which way now?', 'A magic door asks a question.', 'Fireflies blink a pattern.', 'A mushroom ring starts to glow.', 'The wizard left his notebook.', 'An owl nods slowly.']],
    desert: ['the Singing Sands', ['The pyramid is full of corners.', 'A stone cat blocks the door.', 'Footprints go left, right, left.', 'The wind hums a tune.', 'A secret stair goes down.', 'The lamp is getting warm.']]
  };
  const EVENTS = [
    ['A sleepy tortoise is on the path.', ['Tickle it', 'It laughs and gives you a present!', 12, 0], ['Sing softly', 'It wakes up happy. You feel brave!', 0, 2]],
    ['You find two bottles.', ['Drink the pink one', 'Fizzy! You feel full of sparkle.', 0, 3], ['Drink the green one', 'Hiccup! A star pops out.', 15, 0]],
    ['A bird has lost its nest.', ['Help it look', 'You found it! The bird gives you shiny things.', 20, 0], ['Share your snack', 'Yum! Now you are both full of sparkle.', 0, 2]],
    ['There is a tiny door in a tree.', ['Knock', 'A mouse says hello and gives you a star.', 12, 0], ['Peek inside', 'So many fireflies! They fly along with you.', 0, 2]],
    ['A wishing well! Plink, plonk.', ['Make a wish', 'Your wish came true!', 18, 0], ['Say thank you', 'The well sends up a warm glow.', 0, 3]],
    ['A cloud wants to play.', ['Jump on it', 'Bouncy, bouncy! Stars fall out.', 16, 0], ['Give it a hug', 'So soft. You feel rested.', 0, 3]]
  ];
  G.Lessons = { NM, HOW };
  G.Quest = { PAT, GROUPS, KINDS, START, SPOT, get, why, has, after, allMoves, rows, rid, say, pick, which, point, solve, demo, EYES, solver, maze, room, BOSS, LAND, EVENTS };
})(window);
