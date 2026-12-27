// Screens, saving, rewards and play.
{
  const C = Chess, A = Art, { NM } = Lessons, { PAT, GROUPS, KINDS, START, EYES, BOSS, LAND, EVENTS } = Quest, Q = Quest;
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => ymd(new Date()), plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
  const seed = () => (Math.random() * 4294967296) >>> 0, R0 = () => C.rng(seed());
  const wait = ms => new Promise(r => setTimeout(r, ms)), any = a => a[Math.floor(Math.random() * a.length)];

  // ---------- saving ----------
  const KEY = 'chessfriendsquest1';
  const fresh = () => ({ v: 1, ep: 0, name: '', av: { p: 'n', o: '' }, pts: 0, stk: {}, days: [], gift: '', pat: {}, eye: {}, daily: null, seen: [], quest: null, qn: 0, foes: [], solved: 0, train: 0, tday: '', lv: 0, th: 0, set: { voice: true, sfx: true, all: false, met: false } });
  const fill = s => { const f = fresh(); for (const k in f) if (s[k] === undefined) s[k] = f[k]; s.set = { ...f.set, ...s.set }; return s; };
  let S = fresh(); try { const t = JSON.parse(localStorage.getItem(KEY)); if (t && t.v) S = fill(t); } catch (e) { }
  let cloud = null, timer = 0, writing = false, dirty = false;
  function save() { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } dirty = true; clearTimeout(timer); timer = setTimeout(push, 1200); }
  async function push() { if (!cloud || writing || !dirty) return; writing = true; dirty = false; try { await cloud.set(JSON.parse(JSON.stringify(S))); } catch (e) { dirty = true; clearTimeout(timer); timer = setTimeout(push, 15000); } writing = false; if (dirty) { clearTimeout(timer); timer = setTimeout(push, 1200); } }
  function merge(a, b) {                                        // two devices: keep everything earned on either
    if ((a.ep || 0) !== (b.ep || 0)) return (a.ep || 0) > (b.ep || 0) ? a : b;
    const [n, o] = (a.at || 0) >= (b.at || 0) ? [a, b] : [b, a], m = { ...o, ...n };
    for (const k of ['pts', 'qn', 'solved', 'train', 'lv']) m[k] = Math.max(a[k] || 0, b[k] || 0);
    m.stk = { ...o.stk, ...n.stk }; for (const k of ['eye', 'pat']) { m[k] = { ...o[k] }; for (const x in n[k]) { const p = (o[k] || {})[x], q = n[k][x], lv = k === 'eye' ? 'l' : 'm'; m[k][x] = p && p[lv] > q[lv] ? p : q; } }
    m.days = [...new Set([...a.days, ...b.days])].sort(); m.foes = [...new Set([...a.foes, ...b.foes])]; m.gift = a.gift > b.gift ? a.gift : b.gift; m.seen = [...new Set([...o.seen, ...n.seen])].slice(-700); m.name = n.name || o.name; m.set = { ...n.set, met: n.set.met || o.set.met }; return m;
  }

  // ---------- sound and voice ----------
  let ac; const tone = (f, t, d, v = .12, ty = 'triangle') => { try { ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .015); g.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + .05); } catch (e) { } };
  const sfx = k => { if (!S.set.sfx) return; ({ tap: () => tone(520, 0, .09, .06), move: () => { tone(300, 0, .1, .1); tone(420, .05, .1, .08); }, star: () => { tone(880, 0, .16); tone(1320, .08, .2); }, cap: () => { tone(260, 0, .1, .14); tone(620, .07, .16); }, no: () => { tone(260, 0, .16, .07, 'sine'); tone(220, .1, .2, .07, 'sine'); }, win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .28)), big: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * .12, .35)) })[k](); };
  let tts = null, touched = false; const synth = window.speechSynthesis; let sid = 0;
  addEventListener('pointerdown', () => touched = true, true); addEventListener('keydown', () => touched = true, true);
  const hush = () => { sid++; window.Voice && Voice.stop(); try { tts && tts.stop(); } catch (e) { } try { synth && synth.cancel(); } catch (e) { } };
  const local = t => { try { if (!synth) return; const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .92; u.pitch = 1.1; synth.speak(u); } catch (e) { } };
  function speak(t, force) { if ((!S.set.voice && !force) || !touched || !t) return; hush(); const id = sid; t = t.replace(/\b([a-h])([1-8])\b/g, (_, a, b) => `${a.toUpperCase()} ${b}`); if (window.__said) __said.add(t); const old = () => { if (id !== sid) return; if (tts) Promise.resolve(tts.speak(t, { voice: 'airy', rate: .92, language: 'en' })).catch(e => { if (id === sid && !/stop|replac|abort|interrupt/i.test(String(e && e.code))) local(t); }); else local(t); }; if (window.Voice && Voice.can(t)) Voice.say(t).then(ok => ok || old()); else old(); }

  // ---------- rewards ----------
  const RANKS = [[0, 'p', 'Scout'], [200, 'n', 'Tracker'], [500, 'b', 'Explorer'], [1000, 'r', 'Captain'], [1800, 'q', 'Hero'], [3000, 'k', 'Legend']];
  const rank = p => { let i = 0; while (i < 5 && p >= RANKS[i + 1][0]) i++; return i; };
  const BOARDS = [['Blossom', '#FFF1DE', '#E9849E'], ['Lagoon', '#FFF4D8', '#58B4B9'], ['Honey', '#FFF6D6', '#E7A93C'], ['Moss', '#F4F9DE', '#7FB069'], ['Sky', '#F1F8FF', '#7FB2E5'], ['Lava', '#FFF0E0', '#E0704F']];
  const treat = os => { const l = os.flatMap(o => A.ORDER.map(p => `${o}-${p}`)).filter(x => !S.stk[x]); return l.length ? any(l) : null; };
  const nStk = () => Object.keys(S.stk).length, m = k => (S.pat[k] || {}).m || 0;
  const open = k => { const g = GROUPS.find(g => g[1].includes(k))[1], i = g.indexOf(k); return S.set.all || i === 0 || m(k) > 0 || m(g[i - 1]) > 0; };
  const known = () => [...new Set([...START, ...KINDS.filter(k => m(k) > 0)])], dusty = () => KINDS.filter(k => m(k) > 0 && S.pat[k].due <= today());
  const power = () => 1 + Math.floor(S.lv);                     // shown as puzzle power, never goes down
  const lvl = () => Math.min(2, Math.floor(S.lv / 6));
  function fresh1(k, l) {                                        // a puzzle this child has not seen lately
    for (let j = 0; ; j++) { const id = Q.rid(R0(), k, l); if (!S.seen.includes(id) || j > 60) { S.seen.push(id); S.seen = S.seen.slice(-700); return id; } }
  }
  const build = x => x.t === 'solve' ? Q.solve(x.id, x.nm) : x.t === 'eye' ? EYES[x.g].f(x.l, C.rng(x.s)) : x.t === 'which' ? Q.which(C.rng(x.s), x.g) : Q.room(C.rng(x.s), x.l);
  const elv = g => Math.min(5, ((S.eye[g] || {}).l || 0) + 1), mlv = () => Math.min(5, Math.floor(S.qn / 2) + (S.lv > 4 ? 1 : 0));
  const LABEL = { solve: 'Hidden trick', eye: 'Eye game', room: 'Maze', which: 'Spot the trick' };
  function dayPlan() {
    const d = today(); if (!S.days.includes(d)) { S.days.push(d); save(); } if (S.daily && S.daily.d === d) return S.daily;
    const ks = C.mix(R0(), known()), g = C.mix(R0(), Object.keys(EYES).filter(x => x !== (S.daily || {}).g)), sv = (k, l) => ({ t: 'solve', id: fresh1(k, l) });
    S.daily = { d, g: g[0], bonus: false, it: [sv(ks[0], lvl()), { t: 'eye', g: g[0], l: elv(g[0]), s: seed() }, sv(ks[1], lvl()), { t: 'room', l: mlv(), s: seed() }, sv(ks[2], Math.min(2, lvl() + 1))] }; save(); return S.daily;
  }
  const NODE = { room: ['maze', 'Maze'], gate: ['gate', 'Trick gate'], shrine: ['shrine', 'Eye temple'], camp: ['camp', 'Campfire'], event: ['event', 'Mystery'] };
  function newQuest() {
    const r = R0(), old = S.quest || {}, land = C.one(r, Object.keys(LAND).filter(k => k !== old.land && !(S.lastl || []).includes(k))), boss = C.one(r, BOSS.map((_, i) => i).filter(i => i !== (S.lastb ?? -1)));
    const st = treat(['dragon', 'ninja', 'robot']), pal = st || `${C.one(r, ['dragon', 'ninja', 'robot'])}-${C.one(r, A.ORDER)}`;
    const ls = [['room', 'gate'], C.mix(r, ['shrine', 'event', 'gate']).slice(0, 2), C.mix(r, ['room', 'camp', 'shrine']).slice(0, 2), C.mix(r, ['gate', 'room', 'event']).slice(0, 2)].map(l => C.mix(r, l));
    S.quest = { land, boss, pal, hero: C.one(r, 'RNBQK'.split('')), sp: 5, at: 0, way: [], ls, bits: C.mix(r, LAND[land][1]), s: seed(), ev: C.mix(r, EVENTS.map((_, i) => i)).slice(0, 4) };
    S.lastl = [land, ...(S.lastl || [])].slice(0, 3); S.lastb = boss; save();
  }

  // ---------- shell ----------
  const view = $('#view'), play = $('#play'); let tab = 'quest';
  const TABS = [['quest', 'Quest', 'map'], ['puz', 'Puzzles', 'sun'], ['pat', 'Patterns', 'eye'], ['book', 'Stickers', 'book'], ['me', 'Me', 'me']];
  $('#tabs').innerHTML = TABS.map(([k, t, i]) => `<button type="button" data-go="${k}">${A.icon[i]}<span>${t}</span></button>`).join('');
  const avatar = () => A.piece(S.av.p.toUpperCase(), S.av.o || null);
  function head() {
    const i = rank(S.pts); document.documentElement.style.setProperty('--sl', BOARDS[S.th][1]); document.documentElement.style.setProperty('--sd', BOARDS[S.th][2]);
    $('#me').innerHTML = avatar(); $('#hn').textContent = S.name || 'Hello!'; $('#hr').textContent = RANKS[i][2] + ' rank'; $('#pts').textContent = S.pts; $('#voice').innerHTML = S.set.voice ? A.icon.say : A.icon.mute; $('#voice').setAttribute('aria-pressed', S.set.voice);
    $$('#tabs button').forEach(b => b.toggleAttribute('aria-current', b.dataset.go === tab));
    $('#tabs [data-go=puz]').classList.toggle('new', S.gift !== today() || !S.daily || S.daily.d !== today() || S.daily.it.some(x => !x.ok)); $('#tabs [data-go=pat]').classList.toggle('new', dusty().length > 0);
  }
  const SCR = {}; const show = (k, keep) => { tab = SCR[k] ? k : 'quest'; const y = view.scrollTop; view.innerHTML = SCR[tab](); head(); view.scrollTop = keep ? y : 0; };
  const sparks = n => `<span class="sparks" role="img" aria-label="${n} of 5 sparkles">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? '' : 'off'}">${A.obj.spark}</i>`).join('')}</span>`;
  const bossArt = i => A.piece(BOSS[i][0], BOSS[i][1]), palName = p => A.stickerName(p);

  SCR.quest = () => {
    if (!S.quest) newQuest(); const q = S.quest, [pl] = LAND[q.land], hero = A.piece(S.av.p.toUpperCase(), S.av.o || null), fin = q.at > 3;
    const X = i => 8 + i * 17, Y = (c, j) => c === 0 || c === 5 ? 50 : j ? 76 : 24;
    let ln = ''; for (let c = 0; c < 5; c++) for (const a of c ? [0, 1] : [0]) for (const b of c === 4 ? [0] : [0, 1]) { const hot = c < q.at ? (c === 0 || q.way[c - 1] === a) && q.way[c] === b : c === q.at && (c === 0 || q.way[c - 1] === a); ln += `<path d="M${X(c)} ${Y(c, a)}C${X(c) + 8} ${Y(c, a)} ${X(c + 1) - 8} ${Y(c + 1, b)} ${X(c + 1)} ${Y(c + 1, b)}" class="${hot ? c < q.at ? 'done' : 'can' : ''}"/>`; }
    const dot = (c, j, h, cls, at = '') => `<button type="button" class="node ${cls}" style="left:${X(c)}%;top:${Y(c, j)}%" ${at}>${h}</button>`;
    return `<section class="qscene"><div class="scene">${A.scene(q.land)}<div class="hero2" style="left:7%">${hero}</div><div class="hero2 boss">${bossArt(q.boss)}</div></div></section>
    <div class="band"><div class="qh"><div><h1>Rescue ${palName(q.pal)}!</h1><p>${BOSS[q.boss][2]} is hiding your friend at ${pl}. Pick your path!</p></div>${sparks(q.sp)}</div>
    <section class="trailmap"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ln}</svg><div class="node start" style="left:${X(0)}%;top:50%">${q.at === 0 ? hero : A.flag}</div>
    ${q.ls.map((l, c) => l.map((t, j) => { const done = c < q.at, mine = q.way[c] === j, now = c === q.at; return dot(c + 1, j, (done && mine && c === q.at - 1 ? `<span class="on">${hero}</span>` : '') + A.obj[NODE[t][0]] + `<span>${NODE[t][1]}</span>`, done ? mine ? 'ok' : 'skip' : now ? 'now' : 'wait', now ? `data-node="${j}" aria-label="${NODE[t][1]}"` : `disabled aria-label="${NODE[t][1]}${done && mine ? ', done' : ''}"`); }).join('')).join('')}
    ${dot(5, 0, bossArt(q.boss) + '<span>Boss</span>', 'bossn ' + (fin ? 'now' : 'wait'), fin ? 'data-node="boss" aria-label="Boss"' : 'disabled aria-label="Boss"')}</section>
    <div class="acts">${q.at === 0 ? '<button type="button" class="link" data-newq="1">Find a different quest</button>' : ''}</div>
    <section class="facts"><div><b>${S.qn}</b><span>friends rescued</span></div><div><b>${S.solved}</b><span>puzzles solved</span></div><div><b>${power()}</b><span>puzzle power</span></div></section></div>`;
  };
  SCR.puz = () => {
    const p = dayPlan(), g = S.gift === today(), n = p.it.filter(x => x.ok).length, nx = p.it.findIndex(x => !x.ok);
    return `<div class="band"><h1>Puzzles</h1><section class="card trailc"><h2>${n === 5 ? 'Trail finished! New one tomorrow.' : 'Today\'s trail'}</h2><p>${n === 5 ? 'You solved all five.' : 'Solve all five to win a Detective sticker.'}</p><div class="steps">${p.it.map((x, i) => `<button type="button" data-day="${i}" class="${x.ok ? 'ok' : i === nx ? 'now' : ''}" ${i > nx && nx >= 0 ? 'disabled' : ''} aria-label="Puzzle ${i + 1}, ${LABEL[x.t]}${x.ok ? ', solved' : ''}">${x.ok ? A.star : A.obj[x.t === 'solve' ? 'gate' : x.t === 'eye' ? 'shrine' : 'maze']}<span>${x.t === 'eye' ? EYES[x.g].t : LABEL[x.t]}</span></button>`).join('')}</div></section>
    <section class="card trainc"><div class="tr1">${A.obj.train}${['#FFC21A', '#5DBB57', '#FF8FB8'].map(A.obj.car).join('')}</div><div><h2>Puzzle train</h2><p>Every puzzle adds a carriage. How long can your train get?${S.train ? ` Longest: <b>${S.train}</b>` : ''}</p></div><button type="button" class="big" data-train="1">${A.icon.go}<span>All aboard</span></button></section>
    <section class="card giftc"><div><h2>${g ? 'Gift opened!' : 'Pick a gift box'}</h2><p>${g ? 'A new one comes tomorrow.' : 'One of these is for you.'}</p></div><div class="gifts${g ? ' got' : ''}">${[['#FF6B5E', '#FFE27A'], ['#2FA7DB', '#FFFFFF'], ['#7A5CE0', '#FFC21A']].map((c, i) => `<button type="button" data-gift="${i}" ${g ? 'disabled' : ''} aria-label="Gift box ${i + 1}">${A.gift(...c)}</button>`).join('')}</div></section>
    <h2 class="sub">Extra practice</h2><div class="three">${[['maze', 'New maze', 'room'], ['two', 'Two-step mates', 'gate'], ['mix', 'Surprise trick', 'event']].map(([k, t, i]) => `<button type="button" class="card puz" data-extra="${k}"><span class="oi">${A.obj[NODE[i][0]]}</span><b>${t}</b><span>5 points</span></button>`).join('')}</div></div>`;
  };
  const mini = (o, big) => {                                      // small picture of a board, cut down to where the pieces are
    const p = o.mini || o, b = p.b; let r0 = 0, f0 = 0, n = o.n || 8; if (o.n) r0 = 8 - n; else if (!C.mate({ ...p, t: 'b' })) { const is = b.map((c, i) => c ? i : -1).filter(i => i >= 0), rs = is.map(i => i >> 3), fs = is.map(i => i % 8), a = Math.min(...rs), z = Math.max(...rs), c = Math.min(...fs), d = Math.max(...fs); n = Math.max(5, z - a + 1, d - c + 1); r0 = Math.max(0, Math.min(a, 8 - n)); f0 = Math.max(0, Math.min(c, 8 - n)); }
    let h = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y + r0) * 8 + x + f0; h += `<rect x="${x * 100}" y="${y * 100}" width="101" height="101" fill="${i === o.hl ? '#FFE27A' : (y + r0 + x + f0) % 2 ? 'var(--sd)' : 'var(--sl)'}"/>`; if (b[i]) h += `<g transform="translate(${x * 100 + 3} ${y * 100 + 3}) scale(.94)">${A.inner(b[i])}</g>`; }
    const P = i => [(i % 8 - f0) * 100 + 50, ((i >> 3) - r0) * 100 + 50]; const ar = (o.arr || []).map(([a, z]) => { const [x1, y1] = P(a), [x2, y2] = P(z), d = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / d, v = (y2 - y1) / d; return `<path d="M${x1 + u * 30} ${y1 + v * 30}L${x2 - u * 30} ${y2 - v * 30}M${x2 - u * 60 - v * 26} ${y2 - v * 60 + u * 26}L${x2 - u * 30} ${y2 - v * 30}L${x2 - u * 60 + v * 26} ${y2 - v * 60 - u * 26}" stroke="#E8402F" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; }).join('');
    return `<svg class="mini" viewBox="0 0 ${n * 100} ${n * 100}" aria-hidden="true">${h}${big ? ar : `<g class="ar">${ar}</g>`}</svg>`;
  };
  const cardPic = {}; const pic = k => cardPic[k] = cardPic[k] || (() => { const q = Q.get(`${k}/0/${{ pfork: 3, disc: 2 }[k] || 0}/0`), t = Q.after(q); return { mini: k === 'shield' || k === 'snack' || k === 'mate2' ? q.pos : t, hl: k === 'shield' ? q.pos.b.indexOf('K') : k === 'snack' ? q.sol[0][1] : k === 'mate2' ? q.sol[0][1] : q.sol[0][1], arr: k === 'mate2' || k === 'snack' ? [q.sol[0]] : Q.why(k, q.pos, t, ...q.sol[0]) }; })();
  const MEDAL = ['', 'Bronze', 'Silver', 'Gold'];
  SCR.pat = () => { const d = dusty(); return `<div class="band"><h1>Patterns</h1>${d.length ? `<section class="card row"><div><h2>${d.length === 1 ? 'A card is dusty!' : d.length + ' cards are dusty!'}</h2><p>Solve two puzzles to make it shiny again.</p></div><button type="button" class="btn" data-polish="${d[0]}">${A.obj.spark}<span>Polish</span></button></section>` : ''}${GROUPS.map(([t, ks]) => `<h2 class="sub">${t}</h2><div class="pats">${ks.map(k => { const o = open(k), n = m(k); return `<button type="button" class="pat m${n}${d.includes(k) ? ' dust' : ''}" ${o ? `data-pat="${k}"` : 'data-shut="1"'} aria-label="${PAT[k].t}, ${o ? n ? MEDAL[n] + ' medal' : 'new' : 'locked'}">${mini(pic(k), 1)}<b>${PAT[k].t}</b><span class="md">${o ? [1, 2, 3].map(i => `<i class="${i <= n ? '' : 'off'}">${A.star}</i>`).join('') : A.icon.lock}</span></button>`; }).join('')}</div>`).join('')}
    <h2 class="sub">Eye games</h2><div class="eyes">${Object.keys(EYES).map((g, i) => { const l = (S.eye[g] || {}).l || 0; return `<button type="button" class="card eyec" data-eye="${g}">${A.sticker('bee-' + A.ORDER[i])}<div><h3>${EYES[g].t}</h3><p>${EYES[g].d}</p><span class="pips" aria-label="Level ${Math.min(5, l + 1)} of 5">${[0, 1, 2, 3, 4].map(j => `<i class="${j < l ? 'ok' : ''}"></i>`).join('')}</span></div></button>`; }).join('')}</div></div>`; };
  const FROM = { dragon: 'Rescue friends on quests', ninja: 'Rescue friends on quests', robot: 'Rescue friends on quests', detective: 'Finish the daily trail', bee: 'Reach level 3 in an eye game', rock: 'Gift boxes and long trains' };
  SCR.book = () => `<div class="band"><h1>Sticker book</h1><div class="meter" role="img" aria-label="${nStk()} of 36 stickers"><i style="width:${nStk() / .36}%"></i><b>${nStk()} of 36</b></div>${A.SETS.map(([o, t, c]) => `<section class="page" style="--c:${c}"><h2>${t} friends</h2><p>${FROM[o]}</p><div class="stks">${A.ORDER.map(p => { const id = `${o}-${p}`, h = S.stk[id]; return `<button type="button" data-stk="${id}" class="${h ? '' : 'no'}" aria-label="${h ? A.stickerName(id) : 'Sticker to find'}">${A.sticker(id)}</button>`; }).join('')}</div></section>`).join('')}</div>`;
  SCR.me = () => {
    const i = rank(S.pts), nx = RANKS[i + 1], outs = A.SETS.map(s => s[0]).filter(o => S.stk[`${o}-${S.av.p}`]), wk = [6, 5, 4, 3, 2, 1, 0].map(n => { const d = new Date(); d.setDate(d.getDate() - n); return [ymd(d), 'SMTWTFS'[d.getDay()]]; });
    return `<div class="band"><h1>Me</h1><section class="card prof"><div class="pic">${avatar()}</div><div class="pf"><label for="name">My name</label><input id="name" maxlength="14" autocomplete="off" placeholder="Type your name" value="${esc(S.name)}"><h2>${RANKS[i][2]} rank</h2><div class="meter" role="img" aria-label="Progress to next rank"><i style="width:${nx ? (S.pts - RANKS[i][0]) / (nx[0] - RANKS[i][0]) * 100 : 100}%"></i><b>${nx ? `${nx[0] - S.pts} points to ${nx[2]}` : 'Top rank!'}</b></div></div></section>
    <div class="nums">${[[S.solved, 'puzzles solved'], [power(), 'puzzle power'], [KINDS.reduce((a, k) => a + m(k), 0), 'pattern stars'], [S.qn, 'friends rescued'], [S.train, 'longest train'], [S.days.length, 'days played']].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>
    <section class="card"><h2>My week</h2><div class="week">${wk.map(([d, l]) => `<div class="${S.days.includes(d) ? 'ok' : ''}">${A.star}<span>${l}</span></div>`).join('')}</div></section>
    <section class="card"><h2>Bosses I beat</h2><div class="chips">${BOSS.map((b, j) => `<div class="bs${S.foes.includes(j) ? '' : ' no'}">${A.piece(b[0], b[1])}<span>${S.foes.includes(j) ? b[2] : '?'}</span></div>`).join('')}</div></section>
    <section class="card"><h2>Who am I?</h2><div class="chips">${A.ORDER.map(p => `<button type="button" data-av="${p}" aria-pressed="${S.av.p === p}" aria-label="${A.NAMES[p]}">${A.piece(p.toUpperCase(), S.stk[`${S.av.o}-${p}`] ? S.av.o : null)}</button>`).join('')}</div><h3>Dress up</h3><div class="chips"><button type="button" data-out="" aria-pressed="${!S.av.o}" aria-label="No outfit">${A.piece(S.av.p.toUpperCase())}</button>${outs.map(o => `<button type="button" data-out="${o}" aria-pressed="${S.av.o === o}" aria-label="${o} outfit">${A.piece(S.av.p.toUpperCase(), o)}</button>`).join('')}</div>${outs.length ? '' : `<p>Win ${A.NAMES[S.av.p]} stickers to get outfits.</p>`}</section>
    <section class="card"><h2>My board</h2><div class="chips bds">${BOARDS.map((b, j) => `<button type="button" data-bd="${j}" ${j > i && !S.set.all ? 'disabled' : ''} aria-pressed="${S.th === j}"><i style="--a:${b[1]};--b:${b[2]}"></i><span>${j > i && !S.set.all ? RANKS[j][2] + ' rank' : b[0]}</span></button>`).join('')}</div></section>
    <section class="card row"><div><h2>For grown-ups</h2><p>Progress, backup, sound and reset.</p></div><button type="button" class="btn alt" data-adult="1">${A.icon.lock}<span>Open</span></button></section></div>`;
  };

  // ---------- pop-ups ----------
  const dlg = $('#dlg'); let dlgEnd = null;
  function pop(html, end) { dlg.innerHTML = `<div class="pop">${html}</div>`; dlgEnd = end || null; if (!dlg.open) dlg.showModal(); }
  const shut = () => { if (dlg.open) dlg.close(); }; dlg.addEventListener('close', () => { const f = dlgEnd; dlgEnd = null; f && f(); }); dlg.addEventListener('click', e => { if (e.target === dlg) shut(); });
  const confetti = () => { if (Board.CALM.matches) return; const d = document.createElement('div'); d.className = 'conf'; d.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#FF6B5E', '#FFC21A', '#2FA7DB', '#7A5CE0', '#5DBB57'][i % 5]};animation-delay:${Math.random() * .6}s;--x:${Math.random() * 120 - 60}px"></i>`).join(''); (dlg.open ? dlg : document.body).append(d); setTimeout(() => d.remove(), 3400); };
  function award({ title, pts, st, end, again, extra }) {
    const a = rank(S.pts), isNew = st && !S.stk[st]; S.pts += pts; if (st) S.stk[st] = 1; const b = rank(S.pts); save(); head(); sfx('big');
    pop(`<h2>${title}</h2>${st ? `<div class="reveal">${A.sticker(st)}</div><p>${isNew ? 'New sticker' : 'Your sticker'}: <b>${A.stickerName(st)}</b></p>` : extra || `<div class="reveal">${A.star}</div>`}<p class="plus">${A.star}<b>+${pts}</b> points</p>${b > a ? `<div class="up">${A.piece(RANKS[b][1].toUpperCase())}<p>You are now <b>${RANKS[b][2]} rank</b>! New board: ${BOARDS[b][0]}.</p></div>` : ''}<div class="acts"><button type="button" class="big" data-shut2="1">${A.icon.ok}<span>Yay!</span></button>${again ? `<button type="button" class="btn alt" data-again="1">${A.icon.again}<span>Again</span></button>` : ''}</div>`, end);
    if (again) $('[data-again]', dlg).onclick = () => { dlgEnd = null; shut(); again(); };
    confetti(); speak(`${title} ${isNew ? `You got a new sticker. The ${A.stickerName(st)}!` : ''}`);
  }

  // ---------- activity player ----------
  let run = null; const CHEER = ['Great job!', 'You did it!', 'Super!', 'Well done!', 'Fantastic!', 'Hooray!'];
  function leave() { run && run.stop && run.stop(); run = null; hush(); play.hidden = true; play.innerHTML = ''; $('#app').inert = false; show(tab, true); }
  function start(o) {
    const { tasks } = o; run = { i: 0, missed: 0, hat: null, ...o }; play.hidden = false; $('#app').inert = true;
    play.innerHTML = `<header><button type="button" class="ib" data-x="1" aria-label="Close">${A.icon.x}</button><div class="dots" role="img" aria-label="Progress">${tasks.map(() => '<i></i>').join('')}</div><button type="button" class="ib" data-rep="1" aria-label="Say it again">${A.icon.say}</button></header><main></main>`; step();
  }
  function step() {
    const me = run, t = me.tasks[me.i]; me.stop && me.stop(); me.stop = null;
    $$('.dots i', play).forEach((d, i) => d.className = i < me.i ? 'ok' : i === me.i ? 'now' : '');
    me.paint && me.paint(); me.extra = null; const m = $('main', play), who = t.who && t.who !== '#' ? t.who : null, coach = who ? A.piece(who, C.white(who) ? me.hat : null) : (me.hat ? A.piece('N', me.hat) : avatar());
    m.innerHTML = `<div class="coach"><div class="face">${coach}</div><div class="say"><p id="msg" aria-live="polite">${esc(t.text)}</p></div></div><div class="stage k-${t.k}">${t.big ? `<div class="bigw">${esc(t.big)}</div>` : ''}</div><footer></footer>`; m.scrollTop = 0; speak(t.text); me.said = t.text;
    const st = $('.stage', m), ft = $('footer', m); let miss = 0, over = false;
    const msg = (x, cls) => { $('#msg', m).textContent = x; $('.say', m).className = 'say ' + (cls || ''); me.said = x; };
    const api = {
      hint: null,
      oops(x) { if (over || me.over) return; miss++; me.missed++; sfx('no'); me.bad && me.bad(); msg(x || 'Not quite. Try again!', 'try'); speak(x || 'Try again!'); if (miss >= 2 && api.hint) { ft.querySelector('[data-hint]')?.classList.add('glow'); } if (miss >= 3 && api.hint) api.hint(); },
      win(x, slow) { if (over || me.over) return; over = true; sfx('win'); me.won && me.won(); const c = x || CHEER[Math.floor(Math.random() * CHEER.length)]; msg(c, 'yes'); speak(c); api.next(slow ? 0 : me.quick ? 1900 : 1500); },
      next(ms) { const go = () => { if (run !== me || go.d) return; go.d = 1; me.i++; if (me.i < me.tasks.length) step(); else { me.stop && me.stop(); leave(); me.end(); } }; ft.innerHTML = `<button type="button" class="big nxt">${A.icon.go}<span>${me.i < me.tasks.length - 1 ? 'Next' : 'Finish'}</span></button>`; ft.firstChild.onclick = go; if (ms) setTimeout(go, ms); },
      msg
    };
    KIND[t.k](t, st, api, me);
    if (api.hint && !over) { ft.innerHTML = `<button type="button" class="btn alt" data-hint="1">${A.icon.hint}<span>Help me</span></button>${me.extra ? me.extra[0] : ''}`; ft.firstChild.onclick = () => api.hint(); if (me.extra) me.extra[1](); }
  }
  const KIND = {
    say(t, el, api) { el.insertAdjacentHTML('beforeend', t.html || ''); api.next(); },
    pick(t, el, api) {
      let b = null; if (t.shade) el.insertAdjacentHTML('beforeend', `<div class="solo shade">${A.piece(t.shade)}</div>`);
      if (t.board) { b = Board.make(el, { ...t.board, quiet: 1 }); b.off = 1; for (const c of ['hot', 'glow', 'ring']) if (t.board[c]) b.mark(t.board[c], c); if (t.board.arrow) b.arrow(...t.board.arrow); }
      const pcs = t.opts.some(o => o.pc); if (t.parade) el.insertAdjacentHTML('beforeend', `<div class="parade">${t.parade.map(x => `<span>${A.piece(x.pc, x.hat)}</span>`).join('')}<span class="q">?</span></div>`);
      el.insertAdjacentHTML('beforeend', `<div class="opts${pcs ? ' pcs' : ''}${t.minis ? ' minis' : ''}${t.tight ? ' tight' : ''}">${t.opts.map((o, i) => `<button type="button" data-o="${i}" ${o.pc ? `aria-label="${NM(o.pc)}"` : o.mini ? `aria-label="Board ${i + 1}"` : ''}>${o.mini ? mini(o) : ''}${o.pc ? A.piece(o.pc, o.hat) : ''}${o.sw ? `<i class="sw ${o.sw}"></i>` : ''}${o.l ? `<span>${o.l}</span>` : ''}</button>`).join('')}</div>`);
      let done = false; $$('.opts button', el).forEach((x, i) => x.onclick = () => { if (done) return; const o = t.opts[i]; if (o.ok) { done = true; x.classList.add('ok'); $('.shade', el)?.classList.remove('shade'); if (t.board && t.board.glow && o.pc) { b.pos.b[t.board.glow[0]] = o.pc; b.draw(); } if (t.big && b) { b.el.classList.remove('blank', 'fade'); b.mark([C.idx(t.big)], 'good'); } if (o.pts) $$('.opts button', el).forEach((y, j) => y.insertAdjacentHTML('beforeend', `<span>${t.opts[j].pts}</span>`)); if (t.showWay) b.arrow(...t.showWay, '#1F9E5A'); if (t.parade) $('.parade .q', el).innerHTML = A.piece(o.pc, o.hat); api.win(t.after); } else { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 500); api.oops(o.say || t.why); } });
      api.hint = () => { const i = t.opts.findIndex(o => o.ok); $$('.opts button', el)[i].classList.add('tip'); };
    },
    tap(t, el, api) {
      const got = new Set(); const b = Board.make(el, { n: t.n, pos: t.pos, coords: t.coords, quiet: t.tell && !t.coords, onTap(i) { if (got.has(i)) return; if (t.targets.includes(i)) { got.add(i); b.mark([i], 'good'); sfx('star'); if (t.line) b.arrow(...t.line); if (got.size >= t.need) { b.off = 1; api.win(t.tell ? `Yes, that's ${C.name(i)}!` : null); } } else if (i !== t.from) { b.wobble(i); api.oops(t.tell ? `That is ${C.name(i)}. Try again!` : t.why); } } });
      if (t.from >= 0) b.mark([t.from], 'sel'); api.hint = () => { b.unmark('tip'); b.mark([t.targets.find(i => !got.has(i))], 'tip'); };
    }
  };

  // ---------- new kinds of play ----------
  Object.assign(KIND, {
    solve(t, el, api, me) {
      const q = t.q, P = PAT[q.kind], mateK = P.mate; let pos = q.pos, sol = q.sol, part = 0, lock = false, h = 0, al = {}; const list = () => { al = {}; Q.allMoves(pos, q.kind === 'shield' && !part).forEach(([a, z]) => (al[a] = al[a] || []).push(z)); }; list();
      const b = Board.make(el, { n: 8, pos, coords: 2, movable: i => !!al[i], dests: i => al[i] || [], onBad() { sfx('no'); b.select(-1); }, onMove });
      if (q.kind === 'shield') b.mark([pos.b.indexOf('K')], 'hot'); if (mateK) b.mark([pos.b.indexOf('k')], 'hot2');
      async function onMove(a, z, drag) {
        if (lock) return; lock = true; b.off = 1; const was = pos, n = C.move(pos, a, z), good = sol.some(s => s[0] === a && s[1] === z); b.unmark('tip hot last'); await b.set(n, a, z, drag ? 1 : 260); sfx(was.b[z] ? 'cap' : 'move'); if (run !== me) return;
        if (good && q.kind === 'mate2' && !part) {
          part = 1; api.msg('Great first step! Now where does the King go?', 'yes'); speak('Great first step!'); await wait(1300); if (run !== me) return; const rs = C.all(n), [x, y] = any(rs); pos = C.move(n, x, y); await b.set(pos, x, y, 420); sfx('move'); if (run !== me) return;
          sol = C.all(pos).filter(m => { const u = C.move(pos, ...m); return C.check(u, false) && C.mate(u); }); list(); b.unmark('hot2'); b.mark([x, y], 'last'); b.mark([pos.b.indexOf('k')], 'hot2'); h = 0; lock = false; b.off = 0; api.msg('Now finish it. Checkmate!'); speak('Now finish it. Checkmate!'); return;
        }
        if (good) { b.unmark('hot2'); b.mark([z], 'good'); Q.why(part ? 'back' : q.kind, was, n, a, z).forEach(x => b.arrow(...x, '#1F9E5A')); S.solved++; if (!me.missed) S.lv = Math.min(24, S.lv + .25); api.win(t.named ? `Yes! ${P.t}!` : `${any(CHEER)} That was ${/^The /.test(P.t) ? 'the' + P.t.slice(3) : /'s|Trapped|Run|Two/.test(P.t) ? P.t : 'a ' + P.t[0].toLowerCase() + P.t.slice(1)}!`, !me.quick); return; }
        let no = P.no; const k = n.b.indexOf('k');
        if (q.kind === 'shield') { const K = n.b.indexOf('K'); n.b.forEach((c, i) => { if (c && !C.white(c) && C.reach(n.b, i).includes(K)) b.arrow(i, K); }); }
        else if (C.attacked(n.b, z, false)) { n.b.forEach((c, i) => { if (c && !C.white(c) && C.reach(n.b, i).includes(z) && C.legal(n, i).includes(z)) b.arrow(i, z); }); if (b.over.innerHTML) no = `Careful, your ${NM(n.b[z])} would be taken there!`; }
        else if (mateK && C.check(n, false)) { const w = C.all(n)[0]; if (w) { b.arrow(...w, '#F28A00'); no = w[0] === k ? 'Good check, but the King can run here. Close every door!' : 'Good check, but a friend can help the King!'; } }
        else if (mateK && !part && q.kind !== 'mate2') no = `That is not check yet. ${P.no}`;
        api.oops(t.named || me.missed > 1 ? no : no === P.no ? 'A good try, but there is a bigger trick!' : no); await wait(1700); if (run !== me) return; b.over.innerHTML = ''; await b.set(was, z, a, 260); if (mateK) b.mark([was.b.indexOf('k')], 'hot2'); if (q.kind === 'shield') b.mark([was.b.indexOf('K')], 'hot'); b.off = 0; lock = false;
      }
      api.hint = () => { if (lock) return; const s = sol[0]; b.unmark('tip'); b.select(-1); h++; if (h === 1 && !t.named) { const x = `Look for this: ${P.t}! ${P.go}`; api.msg(x); speak(x); return; } b.mark([s[0]], 'tip'); if (h > (t.named ? 1 : 2)) b.mark([s[1]], 'tip'); };
    },
    rebuild(t, el, api, me) {
      let i = -1, id; const b = Board.make(el, { n: t.n, pos: t.pos, quiet: 1, onTap(z) { if (i < 0) return; const p = t.pos.b[t.at[i]]; if (z === t.at[i]) { b.pos.b[z] = p; b.set(b.pos); b.mark([z], 'good'); sfx('star'); ask(); } else { b.wobble(z); api.oops('Not there. Think back and try again!'); } } }); b.off = 1;
      const ask = () => { i++; if (i >= t.at.length) { b.off = 1; return api.win('You put everyone back!'); } const p = t.pos.b[t.at[i]], x = `Where does the ${C.white(p) ? 'light' : 'dark'} ${NM(p)} go?`; $('.face', play).innerHTML = A.piece(p); api.msg(x); speak(x); };
      id = setTimeout(() => { b.set(C.empty()); b.off = 0; ask(); }, t.ms); me.stop = () => clearTimeout(id);
      api.hint = () => { if (b.off || i < 0) return; b.mark([t.at[i]], 'tip'); setTimeout(() => b.unmark('tip'), 900); };
    },
    room(t, el, api, me) {
      const M = t.m, V = Q.solver(M), s0 = { at: M.start, p: M.p, k: false, f: (1 << M.foes.length) - 1 }; let s = s0, n = 0, gem = false, eye = M.foes.length > 0;
      const pos = () => { const e = C.empty(); e.b = V.board(s); if (e.b[M.door] === '#') e.b[M.door] = null; return e; };
      const items = () => { const o = { [M.door]: s.k ? [A.obj.open, 'open door'] : [A.obj.door, 'locked door'] }; if (!s.k) o[M.key] = [A.obj.key, 'key']; if (!gem) o[M.gem] = [A.obj.gem, 'gem']; for (const h in M.hats) if (M.hats[h] !== s.p) o[h] = [`<span class="cos">${A.piece(M.hats[h])}</span>`, 'change into ' + NM(M.hats[h])]; delete o[s.at]; return o; };
      el.insertAdjacentHTML('beforeend', '<p class="count" aria-live="off"></p>'); const cnt = () => $('.count', el).textContent = `Moves: ${n}   Best: ${M.best}`;
      const b = Board.make(el, { n: M.n, pos: pos(), items: items(), movable: i => i === s.at, dests: () => V.steps(s).map(x => x.z), onBad: () => api.oops(`I am a ${NM(s.p)}. ${Lessons.HOW[s.p]}`), onMove });
      const paint = () => { b.unmark('hot'); if (eye) { const x = V.board(s); x[s.at] = null; b.mark(C.squares(M.n).filter(i => !(x[i] && x[i] !== '#') && x[i] !== '#' && C.attacked(x, i, false)), 'hot'); } b.select(s.at); cnt(); };
      async function onMove(a, z, drag) {
        const x = V.steps(s).find(x => x.z === z); if (x.bad) { b.wobble(z); V.board(s).forEach((c, i) => { if (c && c !== '#' && !C.white(c)) { const w = V.board(s); w[a] = null; if (C.reach(w, i).includes(z)) b.arrow(i, z); } }); setTimeout(() => b.over.innerHTML = '', 1300); api.oops('Too risky! A guard can see that square.'); return b.select(s.at); }
        const o = s; s = x.to; n++; b.off = 1; const g = z === M.gem && !gem; if (g) { gem = true; S.pts += 3; save(); } b.items = items(); await b.set(pos(), a, z, drag ? 1 : 240); if (run !== me) return; b.off = 0; sfx(x.eat ? 'cap' : z === M.key && !o.k || g || s.p !== o.p ? 'star' : 'move');
        if (z === M.door && s.k) { b.off = 1; b.unmark('hot'); cnt(); const e = n <= M.best; if (e) S.pts += 5; return api.win(e ? 'Wow! The shortest path! 5 extra points.' : `You made it out in ${n} moves!`, !me.quick); }
        if (z === M.key && !o.k) { api.msg('You got the key! Now find the door.', 'yes'); speak('You got the key!'); } else if (s.p !== o.p) { $('.face', play).innerHTML = A.piece(s.p); api.msg(`Now you are a ${NM(s.p)}! ${Lessons.HOW[s.p]}`, 'yes'); speak(`Now you are a ${NM(s.p)}!`); } else if (g) api.msg('Shiny! 3 extra points.', 'yes');
        paint(); if (!V.path(s)) { api.msg('No way out from here. Let\'s start this maze again!', 'try'); speak('Let\'s start this maze again!'); await wait(1500); if (run === me) reset(); }
      }
      const reset = () => { s = s0; n = 0; b.off = 0; b.items = items(); b.set(pos()); $('.face', play).innerHTML = A.piece(s.p); paint(); };
      api.hint = () => { const p = V.path(s); if (p) { b.unmark('tip'); b.select(s.at); b.mark([p.first], 'tip'); setTimeout(() => b.unmark('tip'), 2200); } };
      me.extra = [`<button type="button" class="btn alt" id="mr">${A.icon.again}<span>Restart</span></button>${M.foes.length ? `<button type="button" class="btn alt" id="me2" aria-pressed="${eye}">${A.icon.eye}<span>Danger</span></button>` : ''}`, () => { $('#mr', play).onclick = () => { if (!b.off) reset(); }; const e = $('#me2', play); if (e) e.onclick = () => { eye = !eye; e.setAttribute('aria-pressed', eye); paint(); }; }]; paint();
    }
  });
  const oldSay = KIND.say; KIND.say = (t, el, api, me) => {
    if (!t.show) return oldSay(t, el, api, me); const q = t.show, [a, z] = q.sol[0], n = Q.after(q), b = Board.make(el, { n: 8, pos: q.pos }); b.off = 1; let on = 0;
    const flip = () => { on ^= 1; b.over.innerHTML = ''; b.unmark('good sel'); if (on) b.set(n, a, z, 700).then(() => { if (on && run === me) { b.mark([z], 'good'); Q.why(q.kind, q.pos, n, a, z).forEach(x => b.arrow(...x)); } }); else { b.set(q.pos); b.mark([a], 'sel'); } }; b.mark([a], 'sel'); const id = setInterval(flip, 2600), t1 = setTimeout(() => !on && flip(), 900); me.stop = () => { clearInterval(id); clearTimeout(t1); }; api.next();
  };

  // ---------- where the buttons lead ----------
  const back = () => show(tab, true);
  const sv = (k, l, nm) => Q.solve(fresh1(k, l), nm);
  const pattern = k => {
    const r = R0(), n = m(k), spot = () => Q.SPOT.includes(k) ? Q.which(r, k, 3) : Q.point(r, k), st = Math.min(n, 2);
    const tasks = st === 0 ? [Q.demo(r, k), Q.point(r, k), spot(), sv(k, 0, 1), spot(), sv(k, 0, 1), sv(k, 0, 1)] : st === 1 ? [spot(), sv(k, 0, 1), sv(k, 1, 1), sv(k, 1, 1), sv(k, 1, 1)] : [sv(k, 1, 1), sv(k, 2, 1), sv(k, 2, 1), sv(k, 2, 1)];
    start({ tasks, end() { const up = n < 3, now = Math.min(3, n + 1); S.pat[k] = { m: now, n: (S.pat[k]?.n || 0) + 1, due: plus([2, 4, 8, 16][now]) }; save(); show('pat', true); award({ title: up ? `${PAT[k].t}: ${MEDAL[now]} star!` : `${PAT[k].t}: still golden!`, pts: up ? [0, 30, 40, 60][now] : 10, extra: `<div class="reveal card3">${mini(pic(k), 1)}<div class="md">${[1, 2, 3].map(i => `<i class="${i <= now ? '' : 'off'}">${A.star}</i>`).join('')}</div></div>`, end: back, again: now < 3 || !up ? () => pattern(k) : null }); } });
  };
  const polish = k => start({ tasks: [sv(k, Math.min(2, m(k) - 1), 0), sv(k, Math.min(2, m(k) - 1), 0)], end() { const p = S.pat[k]; p.n = (p.n || 1) + 1; p.due = plus(Math.min(30, 2 ** Math.min(5, p.n))); save(); show('pat', true); award({ title: 'Shiny again!', pts: 15, end: back }); } });
  const eye = g => { const l = elv(g), r = R0(); start({ tasks: Array.from({ length: g === 'build' ? 4 : 6 }, () => EYES[g].f(l, r)), end() { const e = S.eye[g] || { l: 0 }, up = this.missed ? this.missed <= 3 : true, was = e.l; if (up && e.l < 5) e.l++; S.eye[g] = e; save(); const st = 'bee-' + A.ORDER[Object.keys(EYES).indexOf(g)]; award({ title: e.l > was ? `${EYES[g].t}: level ${e.l} done!` : up ? `${EYES[g].t}: amazing!` : 'Good looking! Try this level once more.', pts: up ? 15 : 8, st: e.l >= 3 && !S.stk[st] ? st : null, end: back, again: () => eye(g) }); } }); };
  const day = i => { const d = S.daily, x = d.it[i]; start({ tasks: [build(x)], end() { const first = !x.ok; x.ok = 1; const all = d.it.every(y => y.ok) && !d.bonus; if (all) d.bonus = true; save(); show('puz', true); award({ title: all ? 'You finished the whole trail!' : 'Puzzle solved!', pts: (first ? 12 : 2) + (all ? 30 : 0), st: all ? treat(['detective']) : null, end: back }); } }); };
  const extra = k => start({ tasks: [k === 'maze' ? Q.room(R0(), mlv()) : k === 'two' ? sv('mate2', lvl(), 1) : sv(any(known()), lvl(), 0)], end() { save(); award({ title: k === 'maze' ? 'Out of the maze!' : 'Solved it!', pts: 5, end: back, again: () => extra(k) }); } });
  function train() {
    let left = 3, got = 0; const cols = ['#FFC21A', '#5DBB57', '#FF8FB8', '#7A5CE0', '#2FA7DB', '#FF8A3D'];
    const next = () => { const l = Math.min(2, Math.floor(got / 5) + (S.lv > 10 ? 1 : 0)); return got % 4 === 3 ? Q.which(R0(), any(known().filter(k => Q.SPOT.includes(k))), 3) : sv(any(known()), l, 0); };
    const bar = () => { const d = $('.dots', play); if (d) { d.className = 'dots trn'; d.innerHTML = `<span class="tk" role="img" aria-label="${left} tickets left">${[0, 1, 2].map(i => `<i class="${i < left ? '' : 'off'}">${A.obj.spark}</i>`).join('')}</span><span class="rail">${A.obj.train}${Array.from({ length: Math.min(got, 14) }, (_, i) => A.obj.car(cols[i % 6])).join('')}</span><b>${got}</b>`; } };
    const done = () => { const best = got > S.train, st = got >= 5 && S.tday !== today() ? treat(['rock']) : null; if (got >= 5) S.tday = today(); if (best) S.train = got; save(); leave(); award({ title: best && got ? `New record! ${got} carriages!` : `Choo choo! ${got} ${got === 1 ? 'carriage' : 'carriages'}!`, pts: Math.max(3, got * 4), st, extra: `<div class="tr1 fin">${A.obj.train}${Array.from({ length: Math.min(got, 5) }, (_, i) => A.obj.car(cols[i])).join('')}</div>`, end: back, again: train }); };
    start({ tasks: [next()], quick: 1, paint: bar, bad() { left--; bar(); if (left <= 0) { const me = run; me.over = 1; setTimeout(() => run === me && done(), 1900); } }, won() { if (left <= 0) return; got++; bar(); run.tasks.push(next()); }, end() { done(); } });
  }
  function node(j) {
    const q = S.quest, c = q.at, r = C.rng(C.hash(q.s + ':' + c + ':' + j)), bit = q.bits[c], hero = q.hero, tall = `<div class="scene tall">${A.scene(q.land)}<div class="hero2" style="left:${14 + c * 15}%">${A.piece(S.av.p.toUpperCase(), S.av.o || null)}</div></div>`;
    const tell = (t, html) => Q.say(S.av.p.toUpperCase(), t, { html: html || tall }), ok = n => { q.way[c] = j; q.at++; S.pts += n; save(); head(); };
    const bad = () => { q.sp--; if (q.sp <= 0) { q.sp = 5; setTimeout(() => run && $('#msg', play) && speak('You sit down for a tiny rest. All your sparkles come back!'), 1500); } save(); const s = $('.dots .sparks', play); if (s) s.outerHTML = sparks(q.sp); };
    const paint = () => { const d = $('.dots', play); d.className = 'dots trn'; d.innerHTML = sparks(q.sp); };
    if (j === 'boss') return boss(q, r, tell, bad);
    const t = q.ls[c][j]; sfx('tap');
    if (t === 'camp') return pop(`<h2>A cosy campfire</h2><div class="reveal">${A.obj.camp}</div><p>Rest here, or look around?</p><div class="acts"><button type="button" class="big" id="c1"><span>Rest</span></button><button type="button" class="btn alt" id="c2"><span>Look around</span></button></div>`), speak('A cosy campfire. Rest here, or look around?'), $('#c1').onclick = () => { q.sp = 5; ok(5); note('You feel great! All your sparkles are back.', A.obj.spark); }, $('#c2').onclick = () => { ok(20); note('You found 20 points under a rock!', A.star); };
    if (t === 'event') { const [txt, ...o] = EVENTS[q.ev[c]]; pop(`<h2>${txt}</h2><div class="reveal">${A.obj.event}</div><div class="acts">${o.map((x, i) => `<button type="button" class="${i ? 'btn alt' : 'big'}" data-ev="${i}"><span>${x[0]}</span></button>`).join('')}</div>`); speak(`${txt} ${o[0][0]}, or ${o[1][0].toLowerCase()}?`); $$('[data-ev]', dlg).forEach((b, i) => b.onclick = () => { q.sp = Math.min(5, q.sp + o[i][3]); ok(o[i][2] + 5); note(o[i][1], o[i][2] ? A.star : A.obj.spark); }); return; }
    const ks = C.mix(r, known()), g = C.one(r, Object.keys(EYES)), l = lvl(); const tasks = t === 'room' ? [tell(bit), Q.room(r, mlv())] : t === 'gate' ? [tell(bit), sv(ks[0], l, 0), sv(ks[1], l, 0)] : [tell(bit), ...[0, 1, 2].slice(0, g === 'build' ? 2 : 3).map(() => EYES[g].f(elv(g), r))];
    start({ tasks, paint, bad, end() { ok(15); show('quest'); sfx('big'); } });
  }
  const note = (t, i) => { pop(`<div class="reveal">${i}</div><h2>${t}</h2><div class="acts"><button type="button" class="big" data-shut2="1">${A.icon.go}<span>Onward</span></button></div>`, () => show('quest')); speak(t); sfx('star'); };
  function boss(q, r, tell, bad) {
    const [p, o, nm] = BOSS[q.boss], K = known(), l = lvl(), mt = K.filter(k => PAT[k].mate && k !== 'mate2'), tr = C.mix(r, K.filter(k => !PAT[k].mate)); let hp = 4;
    const LINES = ['Ouch! Lucky move!', 'Hey! That tickles!', 'Oh no, my hat is wobbling!', 'You are too clever!'];
    const last = m('mate2') || S.lv > 5 ? 'mate2' : any(mt), tasks = [tell(`There is ${nm}! Beat the puzzles to rescue ${palName(q.pal)}!`, `<div class="scene tall">${A.scene(q.land)}<div class="hero2" style="left:12%">${A.piece(S.av.p.toUpperCase(), S.av.o || null)}</div><div class="hero2 boss">${A.piece(p, o)}</div></div>`), sv(tr[0], l, 0), sv(any(mt), l, 0), sv(tr[1] || tr[0], l, 0), sv(last, last === 'mate2' ? 0 : l, 0)];
    const paint = () => { const d = $('.dots', play); d.className = 'dots trn'; d.innerHTML = `<span class="bf">${A.piece(p, o, hp < 2 ? 'sad' : null)}</span><span class="meter hp" role="img" aria-label="${nm} has ${hp} of 4 strength left"><i style="width:${hp * 25}%"></i><b>${nm}</b></span>${sparks(q.sp)}`; };
    start({ tasks, paint, bad, won() { if (run.i < 1) return; hp--; paint(); const b = $('.bf', play); b.classList.add('hit'); const x = LINES[4 - hp - 1]; if (hp) setTimeout(() => run && $('#msg', play) && speak(x), 1200); }, end() {
      const pal = q.pal; S.qn++; if (!S.foes.includes(q.boss)) S.foes.push(q.boss); S.quest = null; award({ title: `You rescued ${palName(pal)}!`, pts: 60, st: pal, end: () => show('quest') }); newQuest(); show('quest');
    } });
  }
  function gate() { const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4); pop(`<h2>Grown-ups only</h2><form id="gf"><label for="ga">What is ${a} × ${b}?</label><input id="ga" inputmode="numeric" autocomplete="off"><div class="acts"><button class="big"><span>Open</span></button><button type="button" class="btn alt" data-shut2="1"><span>Back</span></button></div></form>`); $('#gf').onsubmit = e => { e.preventDefault(); if (+$('#ga').value === a * b) adult(); else { $('#ga').value = ''; $('#ga').placeholder = 'Not quite, try again'; } }; }
  function adult() {
    pop(`<h2>Grown-ups</h2><h3>Patterns ${S.name ? esc(S.name) : 'your child'} knows</h3><ul class="skill">${KINDS.map(k => `<li><span>${PAT[k].t}</span><div class="meter thin" role="img" aria-label="${m(k)} of 3"><i style="width:${m(k) / 3 * 100}%"></i></div><b>${m(k)}/3</b></li>`).join('')}</ul><p class="note">1 = learned, 2 = practised, 3 = mastered on busy boards. Cards come back for review after a few days.</p><label class="tg"><input type="checkbox" id="s-voice" ${S.set.voice ? 'checked' : ''}><span>Read everything out loud</span></label><label class="tg"><input type="checkbox" id="s-sfx" ${S.set.sfx ? 'checked' : ''}><span>Sound effects</span></label><label class="tg"><input type="checkbox" id="s-all" ${S.set.all ? 'checked' : ''}><span>Unlock every pattern and board</span></label><p class="note">${cloud ? 'Progress is saved to your Claude account.' : 'Progress is saved in this browser only.'}</p>${Backup.html()}<div class="acts"><button type="button" class="big" data-shut2="1"><span>Done</span></button><button type="button" class="btn alt" id="s-reset"><span>Start over</span></button></div>`, () => show(tab, true));
    for (const k of ['voice', 'sfx', 'all']) $('#s-' + k).onchange = e => { S.set[k] = e.target.checked; save(); head(); };
    backup(); $('#s-reset').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { const f = fresh(); f.ep = (S.ep || 0) + 1; f.set = { ...S.set, all: false }; S = f; save(); shut(); show('quest'); } else { b.dataset.sure = 1; b.firstChild.textContent = 'Erase all points and stickers?'; } };
  }
  const backup = () => Backup.wire(dlg, { id: 'chess-quest', get: () => S, fresh, sum: d => `${d.name || 'No name'}, ${d.pts || 0} points, ${Object.keys(d.stk || {}).length} sticker${Object.keys(d.stk || {}).length === 1 ? '' : 's'}`, put(d) { const ep = Math.max(S.ep || 0, d.ep || 0) + 1; S = fill(d); S.ep = ep; S.set.met = true; save(); if (cloud) { shut(); show('quest'); } else location.reload(); } });
  function hello() { pop(`<h2>A new adventure begins!</h2><div class="crew sm">${[['N', 'detective'], ['Q', 'ninja'], ['R', 'dragon'], ['K', 'robot'], ['P', 'bee']].map(x => A.piece(...x)).join('')}</div><p>You know how the pieces move. Now find the secret patterns and rescue your friends!</p><form id="hf"><label for="hname">What is your name?</label><input id="hname" maxlength="14" autocomplete="off" value="${esc(S.name)}"><label class="tg"><input type="checkbox" id="hv" ${S.set.voice ? 'checked' : ''}><span>Read to me out loud</span></label><div class="acts"><button class="big">${A.icon.go}<span>Let's go</span></button><button type="button" class="btn alt" id="hr2"><span>I have a backup</span></button></div></form>`, () => { S.set.met = true; save(); show('quest'); }); $('#hr2').onclick = () => { pop(`<h2>Welcome back!</h2><p>For grown-ups: choose the backup file you saved from this game.</p>${Backup.html(true)}<div class="acts"><button type="button" class="btn alt" id="hb"><span>Back</span></button></div>`); backup(); $('#hb').onclick = hello; }; $('#hf').onsubmit = e => { e.preventDefault(); S.name = $('#hname').value.trim(); S.set.voice = $('#hv').checked; shut(); speak(`Hello ${S.name}! Pick your path to start the quest.`); }; }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.go) { hush(); sfx('tap'); return show(d.go); }
    if (d.shut) { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); sfx('no'); return speak('This card is locked. Learn the one before it first!'); }
    if (d.node) return node(d.node === 'boss' ? 'boss' : +d.node); if (d.newq) { newQuest(); return show('quest'); } if (d.pat) return pattern(d.pat); if (d.polish) return polish(d.polish); if (d.eye) return eye(d.eye); if (d.day) return day(+d.day); if (d.train) return train(); if (d.extra) return extra(d.extra);
    if (d.gift) { if (S.gift === today()) return; S.gift = today(); const st = Math.random() < .5 || S.days.length === 1 ? treat(['rock']) : null, p = any([10, 15, 20, 25, 30]); save(); b.classList.add('pop1'); setTimeout(() => award({ title: 'Surprise!', pts: p, st, end: back }), 450); return; }
    if (d.stk) { const h = S.stk[d.stk]; if (!h) { sfx('no'); return speak(`${FROM[d.stk.split('-')[0]]} to win this one!`); } sfx('star'); const [o, p] = d.stk.split('-'); pop(`<div class="reveal">${A.sticker(d.stk)}</div><h2>${A.stickerName(d.stk)}</h2><div class="acts"><button type="button" class="big" id="wear"><span>Be this one!</span></button><button type="button" class="btn alt" data-shut2="1"><span>Close</span></button></div>`); $('#wear').onclick = () => { S.av = { p, o }; save(); head(); shut(); }; return speak(A.stickerName(d.stk)); }
    if (d.av) { S.av.p = d.av; if (!S.stk[`${S.av.o}-${d.av}`]) S.av.o = ''; save(); return show('me', true); } if ('out' in d) { S.av.o = d.out; save(); return show('me', true); } if (d.bd) { S.th = +d.bd; save(); return show('me', true); }
    if (d.adult) return gate(); if (d.shut2) return shut(); if (d.x) return leave(); if (d.rep) return run && speak(run.said, true);
    if (b.id === 'voice') { S.set.voice = !S.set.voice; if (!S.set.voice) hush(); else speak('I will read to you.'); save(); head(); } if (b.id === 'me') show('me');
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && run && !dlg.open) leave(); });
  view.addEventListener('input', e => { if (e.target.id === 'name') { S.name = e.target.value.trim(); save(); $('#hn').textContent = S.name || 'Hello!'; } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); clearTimeout(timer); push(); } else if (!run && !dlg.open && tab !== 'me') show(tab, true); });

  const boot = d => { show(d && d.tab || 'quest'); if (!S.set.met) hello(); };
  const hot = window.claude && window.claude.hot; hot && hot.snapshot && hot.snapshot(() => ({ tab })); hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
  if (window.claude && claude.use) {
    claude.use('tts').then(t => { tts = t; }).catch(() => { });
    Promise.all([claude.use('db'), claude.use('user')]).then(async ([db, user]) => {
      if (!db || !user) return; const id = await user.id(); if (!id) return; const doc = db.doc(`data/users/${id}/progress`), get = async () => { const s = await doc.get(); if (!s.exists && s.metadata && s.metadata.fromCache) throw Error('cache'); return s; };
      let snap; for (let k = 0; ; k++) { try { snap = await get(); break; } catch (e) { if (k > 4) return; await wait(3000 * (k + 1)); } }
      if (snap.exists) { const far = fill(JSON.parse(JSON.stringify(snap.data()))); const met = S.set.met; S = merge(S, far); if (!met && S.set.met && dlg.open && $('#hf', dlg)) { dlgEnd = null; shut(); } if (!run && !dlg.open) show(tab, true); else head(); }
      cloud = doc; if (S.set.met) save();
    }).catch(() => { });
  }
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__t =    // hook for the browser tests
    { get S() { return S; }, pattern, eye, train, node, extra, day, show, KINDS, get run() { return run; } };
}
