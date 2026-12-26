// Chess rules + puzzle makers. Squares are 0..63: 0 = a8, 63 = h1.
// Upper-case letters are the light team, lower-case the dark team, '#' is a rock.
(function (G) {
  const FILES = 'abcdefgh';
  const name = i => FILES[i % 8] + (8 - (i >> 3));
  const idx = s => (8 - +s[1]) * 8 + FILES.indexOf(s[0]);
  const white = c => c === c.toUpperCase();
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100, '#': 0 };
  const val = c => VAL[c.toLowerCase()];
  const DIR = {
    r: [[0, 1], [0, -1], [1, 0], [-1, 0]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
    n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
  };
  DIR.q = DIR.k = DIR.r.concat(DIR.b);
  const inn = (i, n) => i % 8 < n && (i >> 3) >= 8 - n;          // n x n corner board
  const empty = () => ({ b: Array(64).fill(null), t: 'w', c: '', e: -1 });
  const copy = s => ({ b: s.b.slice(), t: s.t, c: s.c, e: s.e });
  function put(map) { const s = empty(); for (const k in map) s.b[idx(k)] = map[k]; return s; }
  function fromFen(f) {
    const [b, t, c, e] = f.split(' '), s = empty(); let i = 0;
    for (const ch of b) { if (ch === '/') continue; if (+ch) i += +ch; else s.b[i++] = ch; }
    s.t = t || 'w'; s.c = c && c !== '-' ? c : ''; s.e = e && e !== '-' ? idx(e) : -1; return s;
  }
  function attacked(b, sq, byWhite) {
    const r = sq >> 3, f = sq % 8;
    const at = (y, x) => y < 0 || x < 0 || y > 7 || x > 7 ? undefined : b[y * 8 + x];
    const is = (c, t) => c && c.toLowerCase() === t && c !== '#' && white(c) === byWhite;
    const pr = byWhite ? r + 1 : r - 1;
    if (is(at(pr, f - 1), 'p') || is(at(pr, f + 1), 'p')) return true;
    for (const [y, x] of DIR.n) if (is(at(r + y, f + x), 'n')) return true;
    for (const [y, x] of DIR.k) {
      let d = 1, c; while ((c = at(r + y * d, f + x * d)) === null) d++;
      if (!c || c === '#' || white(c) !== byWhite) continue;
      const t = c.toLowerCase();
      if (t === 'q' || (t === 'k' && d === 1) || (t === 'r' && !(y && x)) || (t === 'b' && y && x)) return true;
    }
    return false;
  }
  function reach(b, i) {                                          // squares a piece looks at
    const c = b[i], t = c.toLowerCase(), r = i >> 3, f = i % 8, o = [];
    if (t === 'p') { const y = r + (white(c) ? -1 : 1); for (const x of [f - 1, f + 1]) if (y >= 0 && y < 8 && x >= 0 && x < 8) o.push(y * 8 + x); return o; }
    for (const [dy, dx] of DIR[t] || []) {
      let y = r + dy, x = f + dx;
      while (y >= 0 && y < 8 && x >= 0 && x < 8) { o.push(y * 8 + x); if (b[y * 8 + x] || t === 'n' || t === 'k') break; y += dy; x += dx; }
    }
    return o;
  }
  function pseudo(s, i) {
    const b = s.b, c = b[i], out = []; if (!c || c === '#') return out;
    const w = white(c), t = c.toLowerCase();
    if (t === 'p') {
      const d = w ? -8 : 8, r = i >> 3;
      if (b[i + d] === null) { out.push(i + d); if (r === (w ? 6 : 1) && b[i + 2 * d] === null) out.push(i + 2 * d); }
      for (const j of reach(b, i)) if ((b[j] && b[j] !== '#' && white(b[j]) !== w) || (j === s.e && !b[j] && (j >> 3) === (w ? 2 : 5))) out.push(j);
      return out;
    }
    for (const j of reach(b, i)) if (!b[j] || (b[j] !== '#' && white(b[j]) !== w)) out.push(j);
    if (t === 'k' && i === (w ? 60 : 4) && s.c) {
      const K = w ? 'K' : 'k', Q = w ? 'Q' : 'q', R = w ? 'R' : 'r', safe = j => !attacked(b, j, !w);
      if (s.c.includes(K) && b[i + 3] === R && !b[i + 1] && !b[i + 2] && safe(i) && safe(i + 1)) out.push(i + 2);
      if (s.c.includes(Q) && b[i - 4] === R && !b[i - 1] && !b[i - 2] && !b[i - 3] && safe(i) && safe(i - 1)) out.push(i - 2);
    }
    return out;
  }
  function move(s, a, z, promo) {
    const n = copy(s), c = n.b[a], w = white(c), t = c.toLowerCase();
    n.b[a] = null; n.b[z] = c; n.e = -1;
    if (t === 'p') {
      if (z === s.e && a % 8 !== z % 8 && !s.b[z]) n.b[z + (w ? 8 : -8)] = null;
      if (Math.abs(a - z) === 16) n.e = (a + z) / 2;
      if (z >> 3 === (w ? 0 : 7)) n.b[z] = w ? (promo || 'q').toUpperCase() : (promo || 'q');
    }
    if (t === 'k' && Math.abs(a - z) === 2) { const k = z > a; n.b[k ? z + 1 : z - 2] = null; n.b[k ? z - 1 : z + 1] = w ? 'R' : 'r'; }
    if (n.c) {
      const lose = { 60: 'KQ', 4: 'kq', 63: 'K', 56: 'Q', 7: 'k', 0: 'q' };
      for (const q of [a, z]) if (lose[q]) for (const x of lose[q]) n.c = n.c.replace(x, '');
    }
    n.t = s.t === 'w' ? 'b' : 'w'; return n;
  }
  const king = (b, w) => b.indexOf(w ? 'K' : 'k');
  const check = (s, w) => { const k = king(s.b, w); return k >= 0 && attacked(s.b, k, !w); };
  function legal(s, i) { const w = white(s.b[i]); return pseudo(s, i).filter(z => !check(move(s, i, z), w)); }
  function all(s) {
    const o = []; for (let i = 0; i < 64; i++) { const c = s.b[i]; if (c && c !== '#' && white(c) === (s.t === 'w')) for (const z of legal(s, i)) o.push([i, z]); }
    return o;
  }
  const mate = s => check(s, s.t === 'w') && !all(s).length;
  function san(s, a, z) {
    const c = s.b[a].toLowerCase(), cap = s.b[z] ? 'x' : '';
    if (c === 'k' && Math.abs(a - z) === 2) return z > a ? 'O-O' : 'O-O-O';
    return (c === 'p' ? (cap ? name(a)[0] : '') : c.toUpperCase()) + cap + name(z);
  }

  // ---------- a gentle computer friend ----------
  const PST = i => { const r = i >> 3, f = i % 8; return 0.05 * (3.5 - Math.max(Math.abs(3.5 - r), Math.abs(3.5 - f))); };
  function score(b) { let t = 0; for (let i = 0; i < 64; i++) { const c = b[i]; if (!c || c === '#') continue; const l = c.toLowerCase(); let v = l === 'k' ? 0 : VAL[l] + PST(i); if (l === 'p') v += 0.06 * (white(c) ? 6 - (i >> 3) : (i >> 3) - 1); t += white(c) ? v : -v; } return t; }
  function search(s, d, al, be) {
    const ms = all(s); if (!ms.length) return check(s, s.t === 'w') ? -99 - d : 0;
    if (!d) return score(s.b) * (s.t === 'w' ? 1 : -1);
    ms.sort((x, y) => (s.b[y[1]] ? val(s.b[y[1]]) : 0) - (s.b[x[1]] ? val(s.b[x[1]]) : 0));
    for (const [a, z] of ms) { const v = -search(move(s, a, z), d - 1, -be, -al); if (v > al) al = v; if (al >= be) break; }
    return al;
  }
  function best(s, lvl, rnd = Math.random) {
    const ms = all(s); if (!ms.length) return null;
    if (lvl === 0 && rnd() < 0.7) return ms[Math.floor(rnd() * ms.length)];
    const depth = lvl === 2 ? 2 : lvl === 3 ? 2 : 1, noise = [2.5, 1.2, 0.35, 0.02][lvl];
    let bm = null, bv = -1e9;
    for (const [a, z] of ms) { const v = -search(move(s, a, z), depth - (lvl < 2 ? 1 : 0), -1e9, 1e9) + rnd() * noise; if (v > bv) { bv = v; bm = [a, z]; } }
    return bm;
  }

  // ---------- randomness ----------
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
  const ri = (r, n) => Math.floor(r() * n), one = (r, a) => a[ri(r, a.length)];
  const mix = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(r, i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const squares = n => { const o = []; for (let i = 0; i < 64; i++) if (inn(i, n)) o.push(i); return o; };
  function drop(r, s, n, c, ok) {
    const l = c.toLowerCase();
    const free = squares(n).filter(i => !s.b[i] && (l !== 'p' || (i >> 3 > 0 && i >> 3 < 7)) && (!ok || ok(i)));
    if (!free.length) return -1; const i = one(r, free); s.b[i] = c; return i;
  }
  const until = (f, max = 6000) => { for (let i = 0; i < max; i++) { const x = f(); if (x) return x; } throw Error('no puzzle found'); };
  const within = (s, i, n) => pseudo(s, i).filter(j => inn(j, n));
  const defended = (b, i) => attacked(b, i, white(b[i]));
  const hit = (b, i) => attacked(b, i, !white(b[i]));

  // ---------- puzzle makers. Each returns {pos,n,...,sol:[[from,to]]} checked by the rules above ----------
  function solve(p, goal) {                                       // p.allow lists [from,to]
    p.sol = p.allow.filter(([a, z]) => goal(move(p.pos, a, z), a, z)); return p;
  }
  const allowFor = (s, i, n) => legal(s, i).filter(j => inn(j, n)).map(z => [i, z]);
  const G_ = {
    stars(r, p, n, k, rocks = 0) {
      return until(() => {
        const s = empty(), L = p.toUpperCase(); let from;
        if (L === 'P') {
          const f = ri(r, n); from = 48 + f; s.b[from] = 'P';
          const st = [from - 16]; for (let j = 1; j < k && (from - 16 - 8 * j) >> 3 >= 8 - n; j++) st.push(from - 16 - 8 * j);
          return { pos: s, n, from, stars: st };
        }
        for (let j = 0; j < rocks; j++) drop(r, s, n, '#');
        from = drop(r, s, n, L); if (from < 0) return;
        const st = []; let cur = from; const t = copy(s);
        for (let j = 0; j < k; j++) {
          const o = within(t, cur, n).filter(x => x !== from && !st.includes(x)); if (!o.length) return;
          const z = one(r, o); st.push(z); t.b[cur] = null; t.b[z] = L; cur = z;
        }
        return { pos: s, n, from, stars: st };
      });
    },
    where(r, p, n, block = 0) {
      return until(() => {
        const s = empty(), from = drop(r, s, n, p.toUpperCase(), i => p.toLowerCase() !== 'p' || i >> 3 > 8 - n);
        for (let j = 0; j < block; j++) drop(r, s, n, '#');
        const t = within(s, from, n); return t.length >= (p.toLowerCase() === 'p' ? 1 : 2) && { pos: s, n, from, targets: t };
      });
    },
    eat(r, p, n, k) {
      return until(() => {
        const s = empty(), L = p.toUpperCase(); let from = drop(r, s, n, L, i => L !== 'P' || i >> 3 >= 5); if (from < 0) return;
        const e = []; let cur = from;
        for (let j = 0; j < k; j++) {
          const o = (L === 'P' ? reach(s.b, cur) : within({ b: s.b.map((c, i) => i === cur ? L : null), c: '', e: -1 }, cur, n)).filter(x => inn(x, n) && x !== from && !e.includes(x) && (L !== 'P' || x >> 3 > 0));
          if (!o.length) return; const z = one(r, o); e.push(z); if (L === 'P') { s.b[cur] = null; s.b[z] = 'P'; } cur = z;
        }
        if (L === 'P') { s.b[cur] = null; s.b[from] = 'P'; }
        e.forEach(x => s.b[x] = one(r, ['p', 'n', 'b', 'r'].filter(c => c !== 'p' || x >> 3 < 7)));
        return { pos: s, n, from, only: L === 'P' };
      });
    },
    sneak(r, p, n) {                                              // reach the flag, never landing in a danger zone
      return until(() => {
        const s = empty(), from = drop(r, s, n, p.toUpperCase());
        drop(r, s, n, one(r, ['r', 'b', 'n'])); if (r() < 0.6) drop(r, s, n, one(r, ['b', 'n', 'p']));
        const bad = i => attacked(s.b, i, false);
        if (bad(from)) return;
        const free = squares(n).filter(i => !s.b[i] && !bad(i)), goal = one(r, free);
        const dist = { [from]: 0 }, q = [from];
        while (q.length) {
          const c = q.shift(); const t = copy(s); t.b[from] = null; t.b[c] = p.toUpperCase();
          for (const z of within(t, c, n)) if (!s.b[z] && !(z in dist) && !attacked(t.b.map((x, i) => i === c ? null : i === z ? p.toUpperCase() : x), z, false)) { dist[z] = dist[c] + 1; q.push(z); }
        }
        return dist[goal] >= 2 && dist[goal] <= 4 && { pos: s, n, from, stars: [goal], sneak: true };
      });
    },
    free(r, p, n) {                                               // eat the snack nobody guards
      return until(() => {
        const s = empty(), from = drop(r, s, n, p.toUpperCase()); for (let j = 0; j < 3; j++) drop(r, s, n, one(r, ['p', 'n', 'b', 'r']));
        if (attacked(s.b, from, false)) return;
        const q = solve({ pos: s, n, from, allow: allowFor(s, from, n) }, (t, a, z) => s.b[z] && !attacked(t.b, z, false));
        const traps = q.allow.filter(([, z]) => s.b[z]).length - q.sol.length;
        return q.sol.length === 1 && traps >= 1 && q;
      });
    },
    big(r, p, n) {
      return until(() => {
        const s = empty(), from = drop(r, s, n, p.toUpperCase()); const a = drop(r, s, n, one(r, ['q', 'r'])), z = drop(r, s, n, one(r, ['p', 'n', 'b']));
        const m = legal(s, from); if (!m.includes(a) || !m.includes(z)) return;
        const q = solve({ pos: s, n, from, allow: allowFor(s, from, n) }, (t, _, y) => y === a); return q.sol.length && !attacked(move(s, from, a).b, a, false) && q;
      });
    },
    danger(r, n) {
      return until(() => {
        const s = empty(), mine = mix(r, ['Q', 'R', 'B', 'N']).slice(0, 3).map(c => drop(r, s, n, c)), e = drop(r, s, n, one(r, ['r', 'b', 'n', 'q']));
        const t = mine.filter(i => attacked(s.b, i, false)); return t.length === 1 && { pos: s, n, targets: t, by: e };
      });
    },
    save(r, n) {
      return until(() => {
        const s = empty(), p = one(r, ['Q', 'R', 'B', 'N']), from = drop(r, s, n, p); drop(r, s, n, one(r, ['r', 'b', 'n'])); drop(r, s, n, one(r, ['p', 'n']));
        if (!attacked(s.b, from, false)) return;
        const q = solve({ pos: s, n, from, allow: allowFor(s, from, n), hot: [from] }, (t, a, z) => !attacked(t.b, z, false));
        return q.sol.length >= 1 && q.allow.length - q.sol.length >= 1 && q;
      });
    },
    guard(r, n) {
      return until(() => {
        const s = empty(), pal = drop(r, s, n, one(r, ['N', 'B', 'P'])), from = drop(r, s, n, one(r, ['R', 'B', 'Q', 'K'])); drop(r, s, n, one(r, ['r', 'b', 'n']));
        if (!attacked(s.b, pal, false) || attacked(s.b, pal, true) || attacked(s.b, from, false)) return;
        const q = solve({ pos: s, n, from, allow: allowFor(s, from, n).filter(([, z]) => !s.b[z]), hot: [pal], pal }, (t, a, z) => attacked(t.b, pal, true) && attacked(t.b, pal, false) && !attacked(t.b, z, false));
        return q.sol.length >= 1 && q;
      });
    },
    attack(r, p, n) {
      return until(() => {
        const s = empty(), from = drop(r, s, n, p.toUpperCase()), tg = drop(r, s, n, one(r, ['q', 'r', 'b', 'n'].filter(c => c !== p.toLowerCase())));
        if (attacked(s.b, tg, true) || attacked(s.b, from, false)) return;
        const q = solve({ pos: s, n, from, allow: allowFor(s, from, n), hot2: [tg] }, (t, a, z) => t.b[tg] && white(t.b[tg]) === false && attacked(t.b, tg, true) && !attacked(t.b, z, false));
        return q.sol.length >= 1 && q;
      });
    },
    isCheck(r, n, yes) {
      return until(() => {
        const s = empty(), k = drop(r, s, n, 'K'); drop(r, s, n, one(r, ['r', 'b', 'n', 'q'])); if (r() < 0.6) drop(r, s, n, one(r, ['P', 'N', 'B']));
        return check(s, true) === yes && { pos: s, n, yes, k };
      });
    },
    check(r, p, n) {
      return until(() => {
        const s = empty(), from = drop(r, s, n, p.toUpperCase()); const k = drop(r, s, n, 'k'); if (check(s, false) || attacked(s.b, from, false)) return;
        const q = solve({ pos: s, n, from, allow: allowFor(s, from, n), hot2: [k] }, (t, a, z) => check(t, false) && !attacked(t.b, z, false));
        return q.sol.length >= 1 && q.sol.length < q.allow.length && q;
      });
    },
    escape(r, n) {
      return until(() => {
        const s = empty(), from = drop(r, s, n, 'K'); drop(r, s, n, one(r, ['r', 'b', 'q', 'n'])); if (!check(s, true)) return;
        const q = { pos: s, n, from, allow: within(s, from, n).map(z => [from, z]), hot: [from] }; q.sol = legal(s, from).filter(z => inn(z, n)).map(z => [from, z]);
        return q.sol.length >= 1 && q.sol.length < q.allow.length && q;
      });
    },
    mate(r, kind) {
      const army = { qk: ['Q', 'K'], rr: ['R', 'R', 'K'], qr: ['Q', 'R', 'K'], back: ['R', 'K'], qb: ['Q', 'B', 'K'], qn: ['Q', 'N', 'K'], rk: ['R', 'K'] }[kind];
      return until(() => {
        const s = empty();
        if (kind === 'back') { const f = 1 + ri(r, 6); s.b[f + ri(r, 2) * (r() < 0.5 ? 0 : 1)] = 'k'; const k = king(s.b, false); for (const x of [-1, 0, 1]) { const j = k + 8 + x; if (k % 8 + x >= 0 && k % 8 + x < 8) s.b[j] = 'p'; } }
        else drop(r, s, 8, 'k', i => i % 8 === 0 || i % 8 === 7 || i < 8 || i > 55);
        const k = king(s.b, false); army.forEach(c => drop(r, s, 8, c, i => c !== 'K' || Math.max(Math.abs((i >> 3) - (k >> 3)), Math.abs(i % 8 - k % 8)) > 1));
        if (check(s, false) || check(s, true)) return;
        const q = { pos: s, n: 8, allow: all(s), hot2: [k] }; q.sol = q.allow.filter(([a, z]) => { const t = move(s, a, z); return check(t, false) && mate(t); });
        return q.sol.length >= 1 && q.sol.length <= 3 && q;
      }, 60000);
    },
    fork(r, p, n) {
      return until(() => {
        const s = empty(), from = drop(r, s, n, p.toUpperCase()), pool = { n: ['r', 'q', 'b', 'k'], q: ['r', 'b', 'n'], b: ['r', 'n', 'k'], r: ['b', 'n', 'p'], p: ['r', 'n', 'r'] }[p.toLowerCase()];
        let e;
        if (p.toLowerCase() === 'p') { if (from >> 3 < 4 || from % 8 < 1 || from % 8 > n - 2) return; e = mix(r, pool).slice(0, 2).map((c, j) => (s.b[from - 17 + 2 * j] = c, from - 17 + 2 * j)); drop(r, s, n, 'p'); }
        else e = mix(r, pool).slice(0, 2).map(c => drop(r, s, n, c));
        if (check(s, false) || (p.toLowerCase() !== 'p' && attacked(s.b, from, false)) || e.some(i => attacked(s.b, i, true))) return;
        const q = solve({ pos: s, n, from, allow: allowFor(s, from, n) }, (t, a, z) => !s.b[z] && t.b[z] === s.b[a] && !attacked(t.b, z, false) && reach(t.b, z).filter(j => e.includes(j)).length === 2);
        q.shine = e; return q.sol.length >= 1 && (q.sol.length < q.allow.length || p.toLowerCase() === 'p') && q;
      }, 40000);
    },
    line(r, kind) {                                               // pin or skewer
      return until(() => {
        const s = empty(), n = 7, L = one(r, ['R', 'B', 'Q']), from = drop(r, s, n, L), k = drop(r, s, n, 'k'), o = drop(r, s, n, one(r, kind === 'pin' ? ['n', 'b', 'r', 'q'] : ['r', 'q', 'n', 'b']));
        if (check(s, false) || attacked(s.b, from, false)) return;
        const [first, last] = kind === 'pin' ? [o, k] : [k, o];
        const q = solve({ pos: s, n, from, allow: allowFor(s, from, n) }, (t, a, z) => {
          if (s.b[z] || attacked(t.b, z, false) || !reach(t.b, z).includes(first)) return false;
          const dy = Math.sign((first >> 3) - (z >> 3)), dx = Math.sign(first % 8 - z % 8); let y = (first >> 3) + dy, x = first % 8 + dx;
          while (y >= 0 && x >= 0 && y < 8 && x < 8) { if (t.b[y * 8 + x]) return y * 8 + x === last; y += dy; x += dx; } return false;
        });
        q.shine = [first, last]; return q.sol.length >= 1 && q.sol.length < q.allow.length && q;
      }, 40000);
    },
    castle(r, side) {
      const s = put({ e1: 'K', a1: 'R', h1: 'R', a2: 'P', f2: 'P', g2: 'P', h2: 'P', e4: 'P', e8: 'k', d8: 'q', a7: 'p', f7: 'p', g7: 'p' }); s.c = 'KQ';
      if (side === 'K') s.b[idx('b1')] = 'N'; else s.b[idx('g1')] = 'N';
      s.b[idx('d8')] = null; s.b[idx('a8')] = 'r';
      if (r() < .5) s.b[idx('c3')] = 'P';
      const q = { pos: s, n: 8, from: 60, allow: allowFor(s, 60, 8), hot: [60, side === 'K' ? 63 : 56] }; q.sol = q.allow.filter(([, z]) => z === (side === 'K' ? 62 : 58)); return q;
    },
    read(r, set) {                                                // "Nf3": do the written move
      return until(() => {
        const s = empty(), ps = mix(r, set).slice(0, 3); ps.forEach(c => drop(r, s, 8, c, i => c !== 'P' || i >> 3 === 6)); const eat = r() < .4 && drop(r, s, 8, 'p');
        const ms = all(s), caps = ms.filter(m => s.b[m[1]]), m = one(r, caps.length ? caps : ms); if (!m) return;
        const t = san(s, m[0], m[1]); if (ms.filter(x => san(s, x[0], x[1]) === t).length > 1) return;
        return { pos: s, n: 8, allow: ms, sol: [m], san: t };
      });
    }
  };
  const sig = p => hash(p.pos.b.map(c => c || '.').join('') + (p.stars || '') + (p.san || ''));
  G.Chess = { name, idx, white, val, inn, empty, copy, put, fromFen, attacked, reach, pseudo, move, king, check, legal, all, mate, san, best, rng, hash, ri, one, mix, squares, make: G_, sig, within };
})(typeof window === 'undefined' ? globalThis : window);
