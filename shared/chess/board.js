// The board you tap, drag and trace on.
(function (G) {
  const C = G.Chess, A = G.Art;
  const CALM = matchMedia('(prefers-reduced-motion:reduce)');
  function make(host, o) {
    const n = o.n || 8, el = document.createElement('div'); el.className = 'bd' + (o.coords === 2 ? ' lab' : '') + (o.blank ? ' blank' : '') + (o.fade ? ' fade' : '') + (o.small ? ' small' : ''); el.style.setProperty('--n', n);
    const order = []; for (let r = 8 - n; r < 8; r++) for (let f = 0; f < n; f++) order.push(r * 8 + f);
    const lab = o.coords === 2 ? `<div class="ys" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i>${n - i}</i>`).join('')}</div><div class="xs" aria-hidden="true">${'abcdefgh'.slice(0, n).split('').map(c => `<i>${c}</i>`).join('')}</div>` : '';
    el.innerHTML = lab + `<div class="sqs">${order.map(i => `<button type="button" data-i="${i}" class="${((i >> 3) + i % 8) % 2 ? 'd' : 'l'}"></button>`).join('')}<svg class="over" viewBox="0 0 ${n * 100} ${n * 100}" aria-hidden="true"></svg></div>`;
    host.append(el);
    const box = el.querySelector('.sqs'), over = el.querySelector('.over'), B = {}; box.querySelectorAll('button').forEach(b => B[b.dataset.i] = b);
    const api = { el, over, n, pos: o.pos, sel: -1, stars: new Set(o.stars || []), items: o.items || null, sq: i => B[i], xy: i => [(i % 8) * 100 + 50, ((i >> 3) - 8 + n) * 100 + 50] };
    api.draw = () => {
      for (const i of order) {
        const c = api.pos.b[i], st = api.stars.has(i);
        B[i].innerHTML = (c ? A.piece(c, o.hat && c === c.toUpperCase() && c !== '#' ? o.hat : null) : '') + (st ? (o.flag ? A.flag : A.star) : '') + (api.items && api.items[i] ? `<span class="it">${api.items[i][0]}</span>` : '');
        const nm = c === '#' ? 'rock' : c ? (C.white(c) ? 'light ' : 'dark ') + A.NAMES[c.toLowerCase()] : 'empty';
        B[i].setAttribute('aria-label', (o.quiet ? 'square' : C.name(i) + ', ' + nm) + (st ? (o.flag ? ', flag' : ', star') : '') + (api.items && api.items[i] ? ', ' + api.items[i][1] : ''));
      }
    };
    api.mark = (list, cls) => { for (const i of list) B[i] && B[i].classList.add(cls); };
    api.unmark = cls => { for (const i in B) B[i].classList.remove(...cls.split(' ')); };
    api.select = i => {
      api.unmark('sel dot cap'); api.sel = i; if (i < 0) return;
      B[i].classList.add('sel'); for (const z of o.dests(i)) if (B[z]) B[z].classList.add(api.pos.b[z] ? 'cap' : 'dot');
    };
    api.arrow = (a, z, col = '#D9402F') => { const [x1, y1] = api.xy(a), [x2, y2] = api.xy(z), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, ex = x2 - ux * 34, ey = y2 - uy * 34; over.innerHTML += `<path d="M${x1 + ux * 30} ${y1 + uy * 30}L${ex} ${ey}" stroke="${col}" stroke-width="15" stroke-linecap="round" opacity=".85"/><path d="M${x2 - ux * 8} ${y2 - uy * 8}L${ex - uy * 24} ${ey + ux * 24}L${ex + uy * 24} ${ey - ux * 24}Z" fill="${col}" opacity=".95"/>`; };
    api.slide = (a, z, ms = 260) => { const p = B[z] && B[z].querySelector('.pc'); if (!p || CALM.matches) return Promise.resolve(); const w = B[z].offsetWidth, dx = (a % 8 - z % 8) * w, dy = ((a >> 3) - (z >> 3)) * w; B[z].classList.add('fly'); const an = p.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.3,.7,.3,1)' }); return Promise.race([an.finished.catch(() => { }), new Promise(r => setTimeout(r, ms + 400))]).then(() => B[z].classList.remove('fly')); };
    api.set = (pos, a, z, ms) => { api.pos = pos; api.select(-1); api.draw(); return a >= 0 && a !== z ? api.slide(a, z, ms) : Promise.resolve(); };
    api.wobble = i => { const b = B[i]; if (!b) return; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); };
    // --- input: tap-tap or drag. Keyboard: Tab + Enter, or arrow keys.
    const can = i => !api.off && o.movable && o.movable(i);
    const tap = i => {
      if (api.off) return;
      if (api.sel >= 0 && api.sel !== i && o.dests(api.sel).includes(i)) { const a = api.sel; api.select(-1); return o.onMove(a, i, false); }
      if (can(i)) return api.select(api.sel === i ? -1 : i);
      if (api.sel >= 0) { api.wobble(i); o.onBad && o.onBad(i); return; }
      o.onTap && o.onTap(i);
    };
    let g = null;
    const at = p => { const r = box.getBoundingClientRect(), w = r.width / n, f = Math.floor((p.x - r.left) / w), y = Math.floor((p.y - r.top) / w); return f < 0 || y < 0 || f >= n || y >= n ? -1 : (y + 8 - n) * 8 + f; };
    const drop = q => { const p = B[q.i].querySelector('.pc'); if (p) p.style.transform = ''; B[q.i].classList.remove('fly'); };
    G.Press(box, {
      down(p) {
        if (g && g.drag) drop(g); g = null; if (api.off || !box.isConnected) return false; const i = at(p); if (i < 0) return false;
        const target = api.sel >= 0 && o.dests(api.sel).includes(i); g = { i, x: p.x, y: p.y, was: api.sel === i, own: can(i) && !target }; if (g.own && !g.was) api.select(i);
      },
      move(p) {
        if (!g || !g.own || api.off) return; const dx = p.x - g.x, dy = p.y - g.y;
        if (!g.drag && Math.hypot(dx, dy) < 10) return; const c = B[g.i].querySelector('.pc'); if (!c) return;
        if (!g.drag) { g.drag = true; if (api.sel !== g.i) api.select(g.i); B[g.i].classList.add('fly'); } c.style.transform = `translate(${dx}px,${dy}px) scale(1.15)`;
      },
      up(p, off) {
        if (!g) return; const q = g; g = null; if (q.drag) drop(q); if (off || api.off || !box.isConnected) return; const z = at(p);
        if (q.drag) { if (z >= 0 && z !== q.i) { if (o.dests(q.i).includes(z)) { api.select(-1); return o.onMove(q.i, z, true); } api.wobble(q.i); o.onBad && o.onBad(z); } return; }
        if (q.own) { if (q.was) api.select(-1); return; }
        const w = box.getBoundingClientRect().width / n; if (z === q.i || Math.hypot(p.x - q.x, p.y - q.y) < w * .45) tap(q.i);   // little fingers slide a bit: the square they started on counts
      }
    });
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b && e.detail === 0) tap(+b.dataset.i); });
    box.addEventListener('keydown', e => { const d = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[e.key], b = e.target.closest('button'); if (!d || !b) return; const t = B[+b.dataset.i + d]; if (t && !(Math.abs(d) === 1 && +b.dataset.i >> 3 !== (+b.dataset.i + d) >> 3)) { t.focus(); e.preventDefault(); } });
    api.draw(); return api;
  }

  // ---------- finger tracing ----------
  const GLYPH = {
    a: ['M68 42C60 28 30 30 30 56S60 84 68 66', 'M68 32V82'], b: ['M32 12V82', 'M32 52C44 30 72 38 72 58S44 90 32 68'], c: ['M70 42C58 26 30 32 30 57S58 90 70 72'], d: ['M68 52C58 30 30 36 30 58S58 90 68 68', 'M68 12V82'],
    e: ['M32 57H70C70 26 30 26 30 57S58 90 70 74'], f: ['M66 20C52 8 44 18 44 34V82', 'M28 42H62'], g: ['M68 42C58 22 30 28 30 48S58 74 68 56', 'M68 30V74C68 98 38 98 32 84'], h: ['M32 12V82', 'M32 54C40 34 68 32 68 56V82'],
    1: ['M36 28L54 14V84'], 2: ['M30 32C32 8 70 10 68 34C66 52 40 64 30 82H72'], 3: ['M32 20C48 6 72 18 64 36C60 46 50 46 46 46C66 44 78 62 64 76C50 88 32 80 28 70'], 4: ['M56 14L26 60H74', 'M58 40V86'],
    5: ['M38 14L34 44C52 34 72 44 70 62C68 84 40 88 28 72', 'M38 14H68'], 6: ['M62 14C40 26 28 46 30 62C32 88 68 88 70 64C70 46 42 42 31 60'], 7: ['M28 16H70L44 86'], 8: ['M62 28C58 10 34 14 36 32C38 48 66 48 66 66C66 90 32 90 32 66C32 50 62 46 62 28']
  };
  function trace(host, t, done) {
    let S, strokes, mover, bd = null;
    if (t.glyph) { host.insertAdjacentHTML('beforeend', `<div class="pad"><svg class="over live" viewBox="0 0 100 100"></svg></div>`); S = host.querySelector('.pad .over'); strokes = GLYPH[t.glyph]; }
    else { bd = make(host, { n: t.n, pos: C.empty() }); bd.off = true; bd.el.classList.add('tr'); S = bd.over; S.classList.add('live'); const off = 8 - t.n; strokes = ['M' + t.d.map(([x, y]) => `${x * 100 + 50} ${(y - off) * 100 + 50}`).join('L')]; }
    const U = t.glyph ? 1 : t.n, near = t.glyph ? 13 : 62, wd = t.glyph ? 13 : 34;
    S.innerHTML = strokes.map(d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round" class="way"/><path d="${d}" fill="none" stroke="#17707C" stroke-width="${wd * .12}" stroke-dasharray="${wd * .1} ${wd * .5}" stroke-linecap="round"/>`).join('') + strokes.map(d => `<path class="ink" d="${d}" fill="none" stroke="#FF6B5E" stroke-width="${wd * .8}" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + (t.ends ? t.ends.slice(1).map(i => { const [x, y] = bd.xy(i); return `<circle cx="${x}" cy="${y}" r="13" fill="#FFC21A" stroke="#A85B00" stroke-width="4"/>`; }).join('') : '') + `<g class="mv">${t.glyph ? '<circle r="9" fill="#FFC21A" stroke="#A85B00" stroke-width="2"/><path d="M-3.500 0H3.500M0.500 -3.500L4 0L0.500 3.500" stroke="#7A3F00" stroke-width="1.800" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : `<g transform="translate(-46 -50) scale(.92)">${A.inner(t.p)}</g>`}</g>`;
    S.setAttribute('tabindex', '0'); S.setAttribute('role', 'application'); S.removeAttribute('aria-hidden'); S.setAttribute('aria-label', 'Tracing path. Drag along it, or press the right arrow key.');
    mover = S.querySelector('.mv'); const inks = [...S.querySelectorAll('.ink')], len = inks.map(p => p.getTotalLength()); inks.forEach((p, i) => { p.style.strokeDasharray = len[i] + ' ' + len[i] * 2; p.style.strokeDashoffset = len[i]; p.style.visibility = 'hidden'; });
    let s = 0, cur = 0, down = false, fin = false; const step = t.glyph ? 1.5 : 8;
    const place = () => { const p = inks[s].getPointAtLength(cur), q = inks[s].getPointAtLength(Math.min(len[s], cur + step)); inks[s].style.visibility = cur > 0 ? 'visible' : 'hidden'; inks[s].style.strokeDashoffset = len[s] - cur; const a = t.glyph && cur < len[s] - step ? Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI : 0; mover.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${a})`); };
    const adv = () => { place(); if (cur >= len[s] - step * 1.2) { cur = len[s]; place(); if (s < strokes.length - 1) { s++; cur = 0; down = false; place(); } else if (!fin) { fin = true; mover.classList.add('hop'); done(); } } };
    const pt = p => { const r = S.getBoundingClientRect(), k = (t.glyph ? 100 : t.n * 100) / r.width; return [(p.x - r.left) * k, (p.y - r.top) * k]; };
    let was = null;
    const go = (x, y) => {
      if (!down || fin) return; let best = -1, bd2 = near; const lim = Math.min(len[s], cur + (t.glyph ? 22 : 130));
      for (let l = cur; l <= lim; l += step) { const p = inks[s].getPointAtLength(l), d = Math.hypot(p.x - x, p.y - y); if (d <= bd2) { bd2 = d; best = l; } }
      if (best > cur) { cur = best; adv(); }
    };
    G.Press(S, {
      trace: 1,
      down(p) { down = true; was = pt(p); go(...was); },
      move(p) { const q = pt(p), k = was ? Math.min(12, Math.ceil(Math.hypot(q[0] - was[0], q[1] - was[1]) / (near / 2))) : 1; for (let i = 1; i <= k; i++) go(was ? was[0] + (q[0] - was[0]) * i / k : q[0], was ? was[1] + (q[1] - was[1]) * i / k : q[1]); was = q; },   // fill in the gaps of a fast finger
      up() { down = false; was = null; }, tap() { nudge(); }
    });
    const nudge = () => { if (!fin) { cur = Math.min(len[s], cur + len[s] / 5); adv(); } };
    S.addEventListener('keydown', e => { if (['ArrowRight', 'Enter', ' '].includes(e.key)) { nudge(); e.preventDefault(); } });
    place(); return { nudge };
  }
  G.Board = { make, trace, CALM };
})(window);
