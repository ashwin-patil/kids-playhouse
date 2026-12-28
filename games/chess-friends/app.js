// Screens, saving, rewards and the activity player.
{
  const C = Chess, A = Art, { ISLANDS, EYES, POOL, STORY, NM } = Lessons;
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const R0 = () => C.rng((Math.random() * 4294967296) >>> 0);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // ---------- saving ----------
  const KEY = 'chessfriends1';
  const fresh = () => ({ v: 1, ep: 0, name: '', av: { p: 'n', o: '' }, pts: 0, done: {}, stk: {}, days: [], gift: '', daily: null, dp: 0, seen: [], adv: { n: 0, cur: null, last: [] }, eye: {}, wins: 0, games: 0, game: null, th: 0, set: { voice: true, sfx: true, all: false, met: false } });
  const fill = s => { const f = fresh(); for (const k in f) if (s[k] === undefined) s[k] = f[k]; s.set = { ...f.set, ...s.set }; s.adv = { ...f.adv, ...s.adv }; return s; };
  let S = fresh(); try { const t = JSON.parse(localStorage.getItem(KEY)); if (t && t.v) S = fill(t); } catch (e) { }
  let cloud = null, timer = 0, writing = false, dirty = false;
  function save() { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } dirty = true; clearTimeout(timer); timer = setTimeout(push, 1200); }
  async function push() { if (!cloud || writing || !dirty) return; writing = true; dirty = false; try { await cloud.set(JSON.parse(JSON.stringify(S))); } catch (e) { dirty = true; clearTimeout(timer); timer = setTimeout(push, 15000); } writing = false; if (dirty) { clearTimeout(timer); timer = setTimeout(push, 1200); } }
  function merge(a, b) {                                        // two devices: keep everything earned on either
    if ((a.ep || 0) !== (b.ep || 0)) return (a.ep || 0) > (b.ep || 0) ? a : b;
    const [n, o] = (a.at || 0) >= (b.at || 0) ? [a, b] : [b, a], m = { ...o, ...n };
    for (const k of ['pts', 'wins', 'games', 'dp']) m[k] = Math.max(a[k] || 0, b[k] || 0);
    for (const k of ['done', 'stk', 'eye']) { m[k] = { ...o[k] }; for (const x in n[k]) m[k][x] = Math.max(n[k][x], (o[k] || {})[x] || 0); }
    m.days = [...new Set([...a.days, ...b.days])].sort(); m.gift = a.gift > b.gift ? a.gift : b.gift; m.seen = [...new Set([...o.seen, ...n.seen])].slice(-400); m.name = n.name || o.name; m.set = { ...n.set, met: n.set.met || o.set.met }; return m;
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
  const RANKS = [[0, 'p', 'Pawn'], [150, 'n', 'Knight'], [400, 'b', 'Bishop'], [800, 'r', 'Rook'], [1400, 'q', 'Queen'], [2400, 'k', 'King']];
  const rank = p => { let i = 0; while (i < 5 && p >= RANKS[i + 1][0]) i++; return i; };
  const BOARDS = [['Beach', '#FFF4D8', '#58B4B9'], ['Berry', '#FFEFF3', '#E58AA9'], ['Honey', '#FFF6D6', '#E7A93C'], ['Grape', '#F4EEFF', '#9C86DD'], ['Forest', '#F4F9DE', '#7FB069'], ['Royal', '#FFF3E4', '#D9705B']];
  const TREAT = ['space', 'hero', 'chef'].flatMap(o => A.ORDER.map(p => `${o}-${p}`));
  const treat = () => { const l = TREAT.filter(x => !S.stk[x]); return l.length ? l[Math.floor(Math.random() * l.length)] : null; };
  const nStk = () => Object.keys(S.stk).length;
  const own = id => S.done[id] > 0;
  const FLAT = ISLANDS.flatMap(i => i.steps), nextStep = () => FLAT.find(s => !own(s.id));
  const open = id => { const k = FLAT.findIndex(s => s.id === id); return S.set.all || k === 0 || own(FLAT[k].id) || own(FLAT[k - 1].id); };
  const learned = () => { const p = ['R']; [['1-3', 'B'], ['2-0', 'Q'], ['2-3', 'K'], ['3-0', 'N'], ['3-3', 'P']].forEach(([s, c]) => { if (own(s)) p.push(c); }); return p; };
  const pool = adv => Object.keys(POOL).filter(k => (!POOL[k].need || own(POOL[k].need) || S.set.all) && (adv || !POOL[k].adv));
  const seedNew = kind => { for (let j = 0; j < 40; j++) { const seed = (Math.random() * 4294967296) >>> 0, t = build(kind, seed), g = t.q ? C.sig(t.q) : t.pos ? C.sig({ pos: t.pos }) : seed; if (!S.seen.includes(g) || j === 39) { S.seen.push(g); S.seen = S.seen.slice(-400); return seed; } } };
  const build = (kind, seed, ps) => { const t = POOL[kind].f(C.rng(seed), ps || learned()); return t; };
  function dayPlan() {
    const d = today(); if (!S.days.includes(d)) { S.days.push(d); save(); }
    if (S.daily && S.daily.d === d) return S.daily;
    const r = R0(), old = S.daily ? S.daily.it.map(x => x.g) : []; let ks = C.mix(r, pool(false)); const top = ks.filter(k => POOL[k].need); ks = [...new Set([...top.filter(k => !old.includes(k)).slice(0, 2), ...ks.filter(k => !old.includes(k)), ...ks])].slice(0, 3);
    S.daily = { d, ps: learned(), bonus: false, it: ks.map(g => ({ g, s: seedNew(g), ok: 0 })) }; save(); return S.daily;
  }
  function newAdventure() {
    const r = R0(), last = S.adv.last; let th = C.one(r, Object.keys(STORY).filter(k => !last.slice(-3).some(t => t.startsWith(k + '|')))), thing;
    const opts = STORY[th].things.filter(x => !last.includes(th + '|' + x)); thing = C.one(r, opts.length ? opts : STORY[th].things);
    const ks = C.mix(r, pool(true)), fin = own('6-4') ? 'mate' : own('4-0') ? 'eat' : 'sneak', ch = [...new Set([...ks.filter(k => k !== fin && POOL[k].need).slice(0, 3), ...ks.filter(k => k !== fin)])].slice(0, 4);
    S.adv.cur = { th, thing, hero: C.one(r, learned()), ps: learned(), bits: C.mix(r, STORY[th].bits).slice(0, 5), at: 0, ch: [...C.mix(r, ch), fin].map(g => ({ g, s: seedNew(g) })) };
    S.adv.last = [...last, th + '|' + thing].slice(-24); save();
  }

  // ---------- shell ----------
  const view = $('#view'), play = $('#play'); let tab = 'map';
  const TABS = [['map', 'Map', 'map'], ['today', 'Today', 'sun'], ['quest', 'Quests', 'quest'], ['eye', 'Games', 'eye'], ['book', 'Stickers', 'book'], ['me', 'Me', 'me']];
  $('#tabs').innerHTML = TABS.map(([k, t, i]) => `<button type="button" data-go="${k}">${A.icon[i]}<span>${t}</span></button>`).join('');
  const avatar = () => A.piece(S.av.p.toUpperCase(), S.av.o || null);
  function head() {
    const i = rank(S.pts); document.documentElement.style.setProperty('--sl', BOARDS[S.th][1]); document.documentElement.style.setProperty('--sd', BOARDS[S.th][2]);
    $('#me').innerHTML = avatar(); $('#hn').textContent = S.name || 'Hello!'; $('#hr').textContent = RANKS[i][2] + ' rank'; $('#pts').textContent = S.pts; $('#voice').innerHTML = S.set.voice ? A.icon.say : A.icon.mute; $('#voice').setAttribute('aria-pressed', S.set.voice);
    $$('#tabs button').forEach(b => { b.toggleAttribute('aria-current', b.dataset.go === tab); });
    const d = S.gift !== today() || (S.daily && S.daily.d === today() ? S.daily.it.some(x => !x.ok) : true); $('#tabs [data-go=today]').classList.toggle('new', d);
  }
  const SCR = {};
  function show(k, keep) { tab = SCR[k] ? k : 'map'; const y = view.scrollTop; view.innerHTML = SCR[tab](); head(); view.scrollTop = keep ? y : 0; if (!keep && tab === 'map') { const n = $('.stop.next', view), i = n && n.closest('.isl'); if (i && +i.dataset.i > 0) i.scrollIntoView({ block: 'center' }); } }

  const WAVES = '<svg class="waves" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30Q50 8 100 30T200 30T300 30T400 30T500 30T600 30T700 30T800 30T900 30T1000 30T1100 30T1200 30V60H0Z"/></svg>';
  SCR.map = () => {
    const n = nextStep(), ni = n ? +n.id[0] : 7;
    return `<section class="hero"><svg class="sky" viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle class="sun" cx="660" cy="62" r="34"/>${A.D.cloud(120, 60, 1.1)}${A.D.cloud(470, 44, .8)}${A.D.cloud(740, 110, .8)}<path d="M-20 260Q60 150 240 178T560 168T820 200V260Z" fill="#8ED16F"/><path d="M-20 260Q120 196 330 214T820 226V260Z" fill="#6FB555"/>${A.D.tree(66, 202, 1.2)}${A.D.tower(716, 208, 1.1)}${A.D.bloom(150, 236)}${A.D.bloom(640, 240, '#fff')}</svg>
    <div class="band"><h1>${S.name ? `Hi ${esc(S.name)}!` : 'Chess Friends'}</h1><div class="crew">${['R', 'N', 'K', 'Q', 'B', 'P'].map(p => `<button type="button" data-hi="${p}" aria-label="${NM(p)}">${A.piece(p)}</button>`).join('')}</div>
    ${n ? `<button type="button" class="big" data-step="${n.id}">${A.icon.go}<span>${Object.keys(S.done).length ? 'Next' : 'Start'}: ${n.t}</span></button>` : `<button type="button" class="big" data-go="quest">${A.icon.go}<span>Map finished! Go on a quest</span></button>`}</div></section>${WAVES}
    <div class="sea band">${ISLANDS.map((s, i) => { const c = s.steps.filter(x => own(x.id)).length; return `<section class="isl" data-i="${i}"><h2>${s.t}</h2><div class="land">${A.island(i)}${s.steps.map((x, j) => { const o = open(x.id), d = own(x.id), nx = n === x; return `<button type="button" class="stop${d ? ' ok' : ''}${nx ? ' next' : ''}" ${o ? '' : 'data-shut="1"'} data-step="${x.id}" style="left:${A.NODE[j][0]}%;top:${A.NODE[j][1]}%" aria-label="Stop ${j + 1}, ${x.t}${d ? ', done' : o ? '' : ', locked'}">${d ? A.sticker(x.st) : o ? `<b>${j + 1}</b>` : A.icon.lock}</button>`; }).join('')}${i === ni && n ? `<div class="here" style="left:${A.NODE[+n.id[2]][0]}%;top:${A.NODE[+n.id[2]][1]}%">${avatar()}</div>` : ''}</div><p>${c} of 6 stickers</p></section>`; }).join('')}</div>`;
  };
  SCR.today = () => {
    const p = dayPlan(), g = S.gift === today(), all = p.it.every(x => x.ok);
    return `<div class="band"><h1>Today</h1><section class="card giftc"><div><h2>${g ? 'Gift opened!' : 'Pick a gift box'}</h2><p>${g ? 'A new one comes tomorrow.' : 'One of these is for you.'}</p></div><div class="gifts${g ? ' got' : ''}">${[['#FF6B5E', '#FFE27A'], ['#2FA7DB', '#FFFFFF'], ['#7A5CE0', '#FFC21A']].map((c, i) => `<button type="button" data-gift="${i}" ${g ? 'disabled' : ''} aria-label="Gift box ${i + 1}">${A.gift(...c)}</button>`).join('')}</div></section>
    <h2 class="sub">Three puzzles for today</h2><div class="three">${p.it.map((x, i) => `<button type="button" class="card puz${x.ok ? ' ok' : ''}" data-puz="${i}">${A.piece('PNR'[i], ['party', 'cowboy', 'wizard'][i])}<b>${POOL[x.g].t}</b><span>${x.ok ? 'Solved!' : '15 points'}</span></button>`).join('')}</div>
    <section class="card row"><div><h2>${all ? 'All solved!' : 'Surprise puzzle'}</h2><p>${all ? 'Keep going, there is always a new one.' : 'A brand new one every time.'}</p></div><button type="button" class="btn" data-bonus="1">${A.icon.go}<span>Play</span></button></section></div>`;
  };
  SCR.quest = () => {
    if (!S.adv.cur) newAdventure(); const a = S.adv.cur, y = STORY[a.th];
    return `<div class="band"><h1>Quests</h1><section class="card quest"><div class="scene">${A.scene(a.th)}<div class="hero2">${A.piece(a.hero, y.o)}</div></div><div class="qb"><h2>Find ${esc(a.thing)}</h2><p>${NM(a.hero)} is off to ${y.place}. Watch out for ${y.foe}!</p><ol class="trail">${a.ch.map((c, i) => `<li class="${i < a.at ? 'ok' : i === a.at ? 'now' : ''}">${i < a.at ? A.icon.ok : i === 4 ? A.flag : i + 1}</li>`).join('')}</ol><button type="button" class="big" data-quest="1">${A.icon.go}<span>${a.at ? 'Keep going' : 'Start the quest'}</span></button><button type="button" class="link" data-newq="1">Pick a different quest</button></div></section><p class="note">${S.adv.n ? `Quests finished: ${S.adv.n}. ` : ''}Every quest has a new story, new puzzles and a treasure sticker.</p></div>`;
  };
  const BOTS = [['p', 'Pip', 'Just learning'], ['n', 'Nibbles', 'Likes snacks'], ['r', 'Rocky', 'Thinks a bit'], ['q', 'Vera', 'Very clever']];
  const MODES = [['pawns', 'Pawn race', 'Only pawns. First one across wins!'], ['mini', 'Little battle', 'Kings, Rooks and pawns'], ['full', 'Real chess', 'The whole game']];
  let gm = { m: 'pawns', l: 0 };
  SCR.eye = () => `<div class="band"><h1>Games</h1><section class="card botc"><h2>Play a chess friend</h2><div class="pickrow" role="group" aria-label="Game">${MODES.map(m => `<button type="button" data-mode="${m[0]}" aria-pressed="${gm.m === m[0]}"><b>${m[1]}</b><span>${m[2]}</span></button>`).join('')}</div><div class="bots" role="group" aria-label="Who to play">${BOTS.map((b, i) => `<button type="button" data-bot="${i}" aria-pressed="${gm.l === i}">${A.piece(b[0])}<b>${b[1]}</b><span>${b[2]}</span></button>`).join('')}</div><div class="acts"><button type="button" class="big" data-game="new">${A.icon.go}<span>Play</span></button>${S.game ? `<button type="button" class="btn alt" data-game="old">${A.icon.again}<span>Finish my last game</span></button>` : ''}</div></section>
    <h2 class="sub">Eagle eyes</h2><div class="eyes">${EYES.map((e, i) => { const v = S.eye[e.id] || 0; return `<section class="card eyec">${A.sticker(e.st)}<div><h3>${e.t}</h3><p>${e.d}</p><div class="lv">${e.lv.map((t, l) => `<button type="button" data-eye="${i}" data-l="${l}" ${l > v && !S.set.all ? 'disabled' : ''} class="${l < v ? 'ok' : ''}" aria-label="${e.t}, level ${l + 1}, ${t}${l < v ? ', done' : ''}">${l < v ? A.star : ''}<span>${l + 1}</span></button>`).join('')}</div></div></section>`; }).join('')}</div></div>`;
  SCR.book = () => `<div class="band"><h1>Sticker book</h1><div class="meter" role="img" aria-label="${nStk()} of 72 stickers"><i style="width:${nStk() / .72}%"></i><b>${nStk()} of 72</b></div>${A.SETS.map(([o, t, c], i) => { const w = i < 8 ? ISLANDS[i].t : i === 8 ? 'Eagle eye games' : 'Quest and gift treasure'; return `<section class="page" style="--c:${c}"><h2>${t} friends</h2><p>${w}</p><div class="stks">${A.ORDER.map(p => { const id = `${o}-${p}`, h = S.stk[id]; return `<button type="button" data-stk="${id}" class="${h ? '' : 'no'}" aria-label="${h ? A.stickerName(id) : 'Sticker to find'}">${A.sticker(id)}</button>`; }).join('')}</div></section>`; }).join('')}</div>`;
  SCR.me = () => {
    const i = rank(S.pts), nx = RANKS[i + 1], outs = A.SETS.map(s => s[0]).filter(o => S.stk[`${o}-${S.av.p}`]);
    return `<div class="band"><h1>Me</h1><section class="card prof"><div class="pic">${avatar()}</div><div class="pf"><label for="name">My name</label><input id="name" maxlength="14" autocomplete="off" placeholder="Type your name" value="${esc(S.name)}"><h2>${RANKS[i][2]} rank</h2><div class="meter" role="img" aria-label="Progress to next rank"><i style="width:${nx ? (S.pts - RANKS[i][0]) / (nx[0] - RANKS[i][0]) * 100 : 100}%"></i><b>${nx ? `${nx[0] - S.pts} points to ${nx[2]}` : 'Top rank!'}</b></div></div></section>
    <div class="nums">${[[S.pts, 'points'], [nStk(), 'stickers'], [S.dp, 'daily puzzles'], [S.adv.n, 'quests'], [S.wins, 'games won'], [S.days.length, 'days played']].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>
    <section class="card"><h2>Who am I?</h2><div class="chips">${A.ORDER.map(p => `<button type="button" data-av="${p}" aria-pressed="${S.av.p === p}" aria-label="${A.NAMES[p]}">${A.piece(p.toUpperCase(), S.stk[`${S.av.o}-${p}`] ? S.av.o : null)}</button>`).join('')}</div><h3>Dress up</h3><div class="chips"><button type="button" data-out="" aria-pressed="${!S.av.o}" aria-label="No outfit">${A.piece(S.av.p.toUpperCase())}</button>${outs.map(o => `<button type="button" data-out="${o}" aria-pressed="${S.av.o === o}" aria-label="${o} outfit">${A.piece(S.av.p.toUpperCase(), o)}</button>`).join('')}</div>${outs.length ? '' : `<p>Win ${A.NAMES[S.av.p]} stickers to get outfits.</p>`}</section>
    <section class="card"><h2>My board</h2><div class="chips bds">${BOARDS.map((b, j) => `<button type="button" data-bd="${j}" ${j > i && !S.set.all ? 'disabled' : ''} aria-pressed="${S.th === j}"><i style="--a:${b[1]};--b:${b[2]}"></i><span>${j > i && !S.set.all ? RANKS[j][2] + ' rank' : b[0]}</span></button>`).join('')}</div></section>
    <section class="card row"><div><h2>For grown-ups</h2><p>Progress, backup, sound and reset.</p></div><button type="button" class="btn alt" data-adult="1">${A.icon.lock}<span>Open</span></button></section></div>`;
  };

  // ---------- pop-ups ----------
  const dlg = $('#dlg'); let dlgEnd = null;
  function pop(html, end) { dlg.innerHTML = `<div class="pop">${html}</div>`; dlgEnd = end || null; if (!dlg.open) dlg.showModal(); }
  const shut = () => { if (dlg.open) dlg.close(); }; dlg.addEventListener('close', () => { const f = dlgEnd; dlgEnd = null; f && f(); }); dlg.addEventListener('click', e => { if (e.target === dlg) shut(); });
  const confetti = () => { if (Board.CALM.matches) return; const d = document.createElement('div'); d.className = 'conf'; d.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#FF6B5E', '#FFC21A', '#2FA7DB', '#7A5CE0', '#5DBB57'][i % 5]};animation-delay:${Math.random() * .6}s;--x:${Math.random() * 120 - 60}px"></i>`).join(''); (dlg.open ? dlg : document.body).append(d); setTimeout(() => d.remove(), 3400); };
  function award({ title, pts, st, end, again }) {
    const a = rank(S.pts), isNew = st && !S.stk[st]; S.pts += pts; if (st) S.stk[st] = S.stk[st] || 1; const b = rank(S.pts); save(); head(); sfx('big');
    pop(`<h2>${title}</h2>${st ? `<div class="reveal">${A.sticker(st)}</div><p>${isNew ? 'New sticker' : 'Your sticker'}: <b>${A.stickerName(st)}</b></p>` : `<div class="reveal">${A.star}</div>`}<p class="plus">${A.star}<b>+${pts}</b> points</p>${b > a ? `<div class="up">${A.piece(RANKS[b][1].toUpperCase())}<p>You are now <b>${RANKS[b][2]} rank</b>! New board: ${BOARDS[b][0]}.</p></div>` : ''}<div class="acts"><button type="button" class="big" data-shut2="1">${A.icon.ok}<span>Yay!</span></button>${again ? `<button type="button" class="btn alt" data-again="1">${A.icon.again}<span>Again</span></button>` : ''}</div>`, end);
    if (again) $('[data-again]', dlg).onclick = () => { dlgEnd = null; shut(); again(); };
    confetti(); speak(`${title} ${isNew ? `You got a new sticker. The ${A.stickerName(st)}!` : ''}`);
  }

  // ---------- activity player ----------
  let run = null; const CHEER = ['Great job!', 'You did it!', 'Super!', 'Well done!', 'Fantastic!', 'Hooray!'];
  function leave() { run && run.stop && run.stop(); run = null; hush(); play.hidden = true; play.innerHTML = ''; $('#app').inert = false; show(tab, true); }
  function start({ title, tasks, hat, end }) {
    run = { i: 0, tasks, end, hat, title }; play.hidden = false; $('#app').inert = true;
    play.innerHTML = `<header><button type="button" class="ib" data-x="1" aria-label="Close">${A.icon.x}</button><div class="dots" role="img" aria-label="Progress">${tasks.map(() => '<i></i>').join('')}</div><button type="button" class="ib" data-rep="1" aria-label="Say it again">${A.icon.say}</button></header><main></main>`; step();
  }
  function step() {
    const me = run, t = me.tasks[me.i]; me.stop && me.stop(); me.stop = null;
    $$('.dots i', play).forEach((d, i) => d.className = i < me.i ? 'ok' : i === me.i ? 'now' : '');
    const m = $('main', play), who = t.who && t.who !== '#' ? t.who : null, coach = who ? A.piece(who, C.white(who) ? me.hat : null) : (me.hat ? A.piece('N', me.hat) : avatar());
    m.innerHTML = `<div class="coach"><div class="face">${coach}</div><div class="say"><p id="msg" aria-live="polite">${esc(t.text)}</p></div></div><div class="stage k-${t.k}">${t.big ? `<div class="bigw">${esc(t.big)}</div>` : ''}</div><footer></footer>`; m.scrollTop = 0; speak(t.text); me.said = t.text;
    const st = $('.stage', m), ft = $('footer', m); let miss = 0, over = false;
    const msg = (x, cls) => { $('#msg', m).textContent = x; $('.say', m).className = 'say ' + (cls || ''); me.said = x; };
    const api = {
      hint: null,
      oops(x) { if (over) return; miss++; sfx('no'); msg(x || 'Not quite. Try again!', 'try'); speak(x || 'Try again!'); if (miss >= 2 && api.hint) { ft.querySelector('[data-hint]')?.classList.add('glow'); } if (miss >= 3 && api.hint) api.hint(); },
      win(x, slow) { if (over) return; over = true; sfx('win'); const c = x || CHEER[Math.floor(Math.random() * CHEER.length)]; msg(c, 'yes'); speak(c); api.next(slow ? 0 : 1500); },
      next(ms) { const go = () => { if (run !== me || go.d) return; go.d = 1; me.i++; if (me.i < me.tasks.length) step(); else { me.stop && me.stop(); const f = me.end; leave(); f(); } }; ft.innerHTML = `<button type="button" class="big nxt">${A.icon.go}<span>${me.i < me.tasks.length - 1 ? 'Next' : 'Finish'}</span></button>`; ft.firstChild.onclick = go; if (ms) setTimeout(go, ms); },
      msg
    };
    KIND[t.k](t, st, api, me);
    if (api.hint && !over) { ft.innerHTML = `<button type="button" class="btn alt" data-hint="1">${A.icon.hint}<span>Help me</span></button>`; ft.firstChild.onclick = () => api.hint(); }
  }
  const KIND = {
    say(t, el, api, me) {
      if (t.cast) el.insertAdjacentHTML('beforeend', `<div class="cast">${'KQRBNP'.split('').map(p => `<button type="button" data-hi="${p}">${A.piece(p)}<b>${NM(p)}</b></button>`).join('')}</div>`);
      else if (t.worth) el.insertAdjacentHTML('beforeend', `<div class="cast">${[['P', 1], ['N', 3], ['B', 3], ['R', 5], ['Q', 9]].map(([p, n]) => `<div>${A.piece(p)}<b>${n}</b></div>`).join('')}</div>`);
      else if (t.letters) el.insertAdjacentHTML('beforeend', `<div class="cast">${'RNBQK'.split('').map(p => `<div>${A.piece(p)}<b>${p}</b></div>`).join('')}<div>${A.piece('P')}<b>no letter</b></div></div>`);
      else if (t.html) el.insertAdjacentHTML('beforeend', t.html);
      else if (t.matePic) { const b = Board.make(el, { n: 8, pos: C.put({ a8: 'k', b7: 'Q', c6: 'K' }) }); b.off = 1; b.mark([0], 'hot'); b.arrow(C.idx('b7'), 0); }
      else if (t.castle) { const a = C.put({ e1: 'K', h1: 'R', f2: 'P', g2: 'P', h2: 'P' }), z = C.put({ g1: 'K', f1: 'R', f2: 'P', g2: 'P', h2: 'P' }); const b = Board.make(el, { n: 8, pos: a }); b.off = 1; let f = 0; const id = setInterval(() => { f ^= 1; b.set(f ? z : a); if (f) { b.slide(60, 62, 600); b.slide(63, 61, 600); } }, 2000); me.stop = () => clearInterval(id); }
      else if (t.demo) {
        const d = t.demo, base = C.empty(); if (d.foes) for (const k in d.foes) base.b[C.idx(k)] = d.foes[k]; if (d.start) base.b = C.fromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w').b;
        const b = Board.make(el, { n: d.n, pos: base, coords: d.names ? 2 : 0 }); b.off = 1; if (!d.path) { } else {
          const ps = d.path.map(C.idx); let i = 0; const at = i => { const s = C.copy(base); for (let j = 0; j <= i; j++) if (s.b[ps[j]] && C.white(s.b[ps[j]]) !== C.white(d.p)) s.b[ps[j]] = null; s.b[ps[i]] = d.turn && i === ps.length - 1 ? d.turn : d.p; return s; };
          b.set(at(0)); const id = setInterval(() => { i = (i + 1) % ps.length; b.set(at(i), i ? ps[i - 1] : -1, ps[i], 500); if (d.names) { b.unmark('hot'); b.mark([ps[i]], 'hot'); } }, 1300); me.stop = () => clearInterval(id);
        }
      } else el.insertAdjacentHTML('beforeend', `<div class="solo">${A.piece(t.who || 'N', me.hat)}<b>${t.who ? NM(t.who) : ''}</b></div>`);
      api.next();
    },
    pick(t, el, api) {
      let b = null; if (t.shade) el.insertAdjacentHTML('beforeend', `<div class="solo shade">${A.piece(t.shade)}</div>`);
      if (t.board) { b = Board.make(el, { ...t.board, quiet: 1 }); b.off = 1; for (const c of ['hot', 'glow', 'ring']) if (t.board[c]) b.mark(t.board[c], c); if (t.board.arrow) b.arrow(...t.board.arrow); }
      const pcs = t.opts.some(o => o.pc);
      el.insertAdjacentHTML('beforeend', `<div class="opts${pcs ? ' pcs' : ''}">${t.opts.map((o, i) => `<button type="button" data-o="${i}" ${o.pc ? `aria-label="${NM(o.pc)}"` : ''}>${o.pc ? A.piece(o.pc) : ''}${o.sw ? `<i class="sw ${o.sw}"></i>` : ''}${o.l ? `<span>${o.l}</span>` : ''}</button>`).join('')}</div>`);
      let done = false; $$('.opts button', el).forEach((x, i) => x.onclick = () => { if (done) return; const o = t.opts[i]; if (o.ok) { done = true; x.classList.add('ok'); $('.shade', el)?.classList.remove('shade'); if (t.board && t.board.glow && o.pc) { b.pos.b[t.board.glow[0]] = o.pc; b.draw(); } if (t.big && b) { b.el.classList.remove('blank', 'fade'); b.mark([C.idx(t.big)], 'good'); } if (o.pts) $$('.opts button', el).forEach((y, j) => y.insertAdjacentHTML('beforeend', `<span>${t.opts[j].pts}</span>`)); api.win(t.after); } else { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 500); api.oops(o.say || t.why); } });
      api.hint = () => { const i = t.opts.findIndex(o => o.ok); $$('.opts button', el)[i].classList.add('tip'); };
    },
    pairs(t, el, api) {
      const cs = C.mix(R0(), [...t.ps, ...t.ps.map(p => p.toLowerCase())]); let up = [], found = 0, busy = false;
      el.insertAdjacentHTML('beforeend', `<div class="cards n${cs.length}">${cs.map((c, i) => `<button type="button" data-c="${i}" aria-label="Card ${i + 1}"><span>${A.piece(c)}</span></button>`).join('')}</div>`);
      const bs = $$('.cards button', el); bs.forEach((b, i) => b.onclick = async () => { if (busy || b.classList.contains('up')) return; b.classList.add('up'); b.setAttribute('aria-label', NM(cs[i])); sfx('tap'); up.push(i); if (up.length < 2) return; const [x, y] = up; up = []; if (cs[x].toLowerCase() === cs[y].toLowerCase()) { bs[x].classList.add('ok'); bs[y].classList.add('ok'); found++; sfx('star'); if (found === t.ps.length) api.win(); else api.msg(`Two ${NM(cs[x])}s! Keep going.`, 'yes'); } else { busy = true; await wait(1000); [x, y].forEach(k => { bs[k].classList.remove('up'); bs[k].setAttribute('aria-label', `Card ${k + 1}`); }); busy = false; } });
    },
    tap(t, el, api) {
      const got = new Set(); const b = Board.make(el, { n: t.n, pos: t.pos, coords: t.coords, quiet: t.tell && !t.coords, onTap(i) { if (got.has(i)) return; if (t.targets.includes(i)) { got.add(i); b.mark([i], 'good'); sfx('star'); if (t.line) b.arrow(...t.line); if (got.size >= t.need) { b.off = 1; api.win(t.tell ? `Yes, that's ${C.name(i)}!` : null); } } else if (i !== t.from) { b.wobble(i); api.oops(t.tell ? `That is ${C.name(i)}. Try again!` : t.why); } } });
      if (t.from >= 0) b.mark([t.from], 'sel'); api.hint = () => { b.unmark('tip'); b.mark([t.targets.find(i => !got.has(i))], 'tip'); };
    },
    flash(t, el, api, me) {
      const b = Board.make(el, { n: t.n, pos: t.pos, quiet: 1, onTap(i) { if (i === t.at) { b.off = 1; b.set(t.pos); b.mark([i], 'good'); api.win(`Yes! There is the ${NM(t.ask)}.`); } else { b.wobble(i); api.oops('Not there. Think back and try again!'); } } }); b.off = 1;
      const id = setTimeout(() => { b.set(C.empty()); b.off = 0; $('.face', play).innerHTML = A.piece(t.ask); api.msg(`Where was the ${NM(t.ask)}?`); speak(`Where was the ${NM(t.ask)}?`); }, t.ms); me.stop = () => clearTimeout(id); api.hint = () => { if (!b.off) { b.set(t.pos); setTimeout(() => { if (!b.off) b.set(C.empty()); }, 1000); } };
    },
    trace(t, el, api) { let tr = Board.trace(el, t, () => api.win()); api.hint = () => tr.nudge(); },
    walk(t, el, api) {
      const q = t.q; let cur = q.from, pos = C.copy(q.pos); const L = pos.b[cur];
      const left = () => t.eat ? pos.b.some(c => c && c !== '#' && !C.white(c)) : b.stars.size;
      const dests = i => { let o = C.within({ ...pos, t: 'w' }, i, q.n); if (q.only) o = o.filter(z => pos.b[z]); return o; };
      const b = Board.make(el, {
        n: q.n, pos, stars: q.stars, flag: q.sneak || (q.stars && q.n === 8), movable: i => i === cur, dests,
        onBad: () => api.oops(`I move ${{ R: 'in straight lines', B: 'on the slant', Q: 'straight or on the slant', K: 'just one step', N: 'in an L jump', P: 'forward, and capture on the slant' }[L]}. Look for the dots!`),
        async onMove(a, z, drag) {
          if (q.sneak && C.attacked(C.move(pos, a, z).b, z, false)) { b.wobble(z); const w = []; for (let i = 0; i < 64; i++) if (pos.b[i] && !C.white(pos.b[i])) w.push(i); w.forEach(i => { if (C.reach(pos.b.map((c, j) => j === a ? null : c), i).includes(z)) b.arrow(i, z); }); setTimeout(() => b.over.innerHTML = '', 1400); return api.oops('Too risky! A dark piece can reach that square.'); }
          const cap = pos.b[z], n = C.move(pos, a, z); n.t = 'w'; n.e = -1; pos = n; cur = z; const st = b.stars.delete(z); b.off = 1; await b.set(pos, a, z, drag ? 1 : 240); b.off = 0; sfx(cap ? 'cap' : st ? 'star' : 'move');
          if (!left()) { b.off = 1; return api.win(pos.b[z] !== L ? 'Ta-da! The Pawn is a Queen now!' : null); }
          if ((q.only || L === 'P') && !route()) { b.off = 1; api.msg('Oops, no way on from here. Let\'s try once more!', 'try'); speak('Let\'s try once more!'); await wait(1400); pos = C.copy(q.pos); cur = q.from; b.stars = new Set(q.stars || []); await b.set(pos); b.off = 0; return; }
          b.select(cur);
        }
      });
      function route() {                                          // first step towards the nearest goal, or for pawns a full way through
        const goalAt = (p, z) => t.eat ? pos.b[z] && !C.white(pos.b[z]) : b.stars.has(z);
        if (L === 'P') { const dfs = (p, c, n) => { if (!n) return []; for (const z of C.within(p, c, q.n)) { if (q.only && !p.b[z]) continue; const hit = t.eat ? !!p.b[z] : b.stars.has(z); if (!t.eat && [...b.stars].some(s => s % 8 === z % 8 && s > z && s < c)) continue; const m = C.move(p, c, z); m.t = 'w'; m.e = -1; m.b[z] = 'P'; const r = dfs(m, z, n - (hit ? 1 : 0)); if (r) return [z, ...r]; } return null; }; const n = t.eat ? pos.b.filter(c => c && c !== '#' && !C.white(c)).length : b.stars.size, r = dfs(pos, cur, n); return r && r[0]; }
        const from = { [cur]: -1 }, Q = [cur]; while (Q.length) { const c = Q.shift(); if (c !== cur && goalAt(pos, c)) { let x = c; while (from[x] !== cur) x = from[x]; return x; } if (c !== cur && pos.b[c]) continue; const p = C.copy(pos); p.b[cur] = null; p.b[c] = L; for (const z of C.within(p, c, q.n)) if (!(z in from) && !(q.sneak && C.attacked(C.move(p, c, z).b, z, false))) { from[z] = c; Q.push(z); } } return null;
      }
      b.mark([cur], 'pulse'); api.hint = () => { const z = route(); if (z != null) { b.select(cur); b.unmark('tip'); b.mark([z], 'tip'); setTimeout(() => b.unmark('tip'), 2500); } };
    },
    move(t, el, api) {
      const q = t.q; let lock = false; const al = {}; q.allow.forEach(([a, z]) => (al[a] = al[a] || []).push(z));
      const b = Board.make(el, {
        n: q.n, pos: q.pos, coords: t.coords, movable: i => !!al[i], dests: i => al[i] || [], onTap(i) { const c = q.pos.b[i]; if (c && C.white(c)) api.oops(`Let's move the ${NM(t.who || q.pos.b[q.from] || 'K')} this time.`); }, onBad() { sfx('no'); b.select(-1); },
        async onMove(a, z, drag) {
          if (lock) return; lock = true; b.off = 1; const good = q.sol.some(s => s[0] === a && s[1] === z), n = C.move(q.pos, a, z); await b.set(n, a, z, drag ? 1 : 260); sfx(q.pos.b[z] ? 'cap' : 'move');
          if (good) { b.unmark('hot hot2'); b.mark([z], 'good'); const see = q.shine || (q.hot2 ? q.hot2 : q.pal !== undefined ? [q.pal] : []); see.forEach(i => { if (C.reach(n.b, z).includes(i)) b.arrow(z, i, '#1F9E5A'); }); api.win(t.quick ? null : t.after, !t.quick); if (t.quick) api.msg(`Yes! ${q.san}`, 'yes'); }
          else { const e = [];for (let i = 0; i < 64; i++) if (n.b[i] && n.b[i] !== '#' && !C.white(n.b[i])) { const target = t.who === 'K' && q.from >= 0 ? C.king(n.b, true) : z; if (C.reach(n.b, i).includes(target)) e.push([i, target]); } e.forEach(x => b.arrow(...x)); api.oops(t.why); await wait(1300); b.over.innerHTML = ''; await b.set(q.pos, z, a, 260); b.off = 0; lock = false; }
        }
      });
      if (q.hot) b.mark(q.hot, 'hot'); if (q.hot2) b.mark(q.hot2, 'hot2'); if (q.from >= 0) b.mark([q.from], 'pulse');
      let h = 0; api.hint = () => { if (lock) return; const s = q.sol[0]; b.unmark('tip'); b.select(-1); b.mark([s[0]], 'tip'); if (h++) b.mark([s[1]], 'tip'); };
    }
  };

  // ---------- playing a whole game ----------
  const SET = { pawns: ['8/pppppppp/8/8/8/8/PPPPPPPP/8 w - -', 'Race a pawn to the other side!'], mini: ['r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq -', 'Catch the dark King!'], full: ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -', 'Your move! You are the light team.'] };
  function game(old) {
    const g = old && S.game ? S.game : { m: gm.m, l: gm.l, h: [] }; let s = g.now ? { ...g.now } : C.fromFen(SET[g.m][0]); const bot = BOTS[g.l], me = run = { stop: null, end: null }; let over = false, danger = g.l < 2, last = null;
    play.hidden = false; $('#app').inert = true;
    play.innerHTML = `<header><button type="button" class="ib" data-x="1" aria-label="Close">${A.icon.x}</button><h2 class="gt">${MODES.find(m => m[0] === g.m)[1]}</h2><button type="button" class="ib" data-rep="1" aria-label="Say it again">${A.icon.say}</button></header><main class="gamev"><div class="coach"><div class="face">${A.piece(bot[0])}</div><div class="say"><p id="msg" aria-live="polite"></p></div></div><div class="stage"></div><footer><button type="button" class="btn alt" id="gu">${A.icon.undo}<span>Undo</span></button><button type="button" class="btn alt" id="gh">${A.icon.hint}<span>Help me</span></button><button type="button" class="btn alt" id="gd" aria-pressed="${danger}">${A.icon.eye}<span>Danger</span></button></footer></main>`;
    const msg = (x, sp) => { $('#msg', play).textContent = x; me.said = x; if (sp) speak(x); };
    const b = Board.make($('.stage', play), { n: 8, pos: s, coords: 2, movable: i => s.t === 'w' && s.b[i] && s.b[i] !== '#' && C.white(s.b[i]), dests: i => C.legal(s, i), onMove: mine, onBad() { sfx('no'); b.select(-1); } });
    const paint = () => { b.unmark('hot last tip'); if (last) b.mark(last, 'last'); if (danger && s.t === 'w' && !over) { const l = []; s.b.forEach((c, i) => { if (c && C.white(c) && C.attacked(s.b, i, false) && (c === 'K' || !C.attacked(s.b, i, true) || s.b.some((e, j) => e && !C.white(e) && C.val(e) < C.val(c) && C.reach(s.b, j).includes(i)))) l.push(i); }); b.mark(l, 'hot'); } };
    const keep = () => { S.game = over ? null : { m: g.m, l: g.l, now: { b: s.b, t: s.t, c: s.c, e: s.e }, h: g.h.slice(-12) }; save(); };
    function ended() {
      if (g.m === 'pawns') { if (s.b.slice(0, 8).some(c => c)) return 'w'; if (s.b.slice(56).some(c => c)) return 'b'; if (!s.b.some(c => c && C.white(c))) return 'b'; if (!s.b.some(c => c && !C.white(c))) return 'w'; }
      if (C.all(s).length) { const l = s.b.filter(Boolean).map(c => c.toLowerCase()).sort().join(''); return g.m !== 'pawns' && ['kk', 'bkk', 'kkn'].includes(l) || (g.n50 || 0) >= 100 ? 'd' : null; } return C.check(s, s.t === 'w') ? (s.t === 'w' ? 'b' : 'w') : 'd';
    }
    function fin(r) { over = true; b.off = 1; paint(); S.games++; if (r === 'w') S.wins++; keep(); setTimeout(() => { if (run !== me) return; leave(); award({ title: r === 'w' ? `You beat ${bot[1]}!` : r === 'd' ? 'It is a draw! Nobody loses.' : `Good game! ${bot[1]} says thank you.`, pts: r === 'w' ? [20, 30, 40, 60][g.l] : 10, again: () => game() }); }, 1400); }
    const tick = (a, z) => { g.n50 = s.b[z] || s.b[a].toLowerCase() === 'p' ? 0 : (g.n50 || 0) + 1; };
    async function mine(a, z, drag) {
      g.h.push({ b: s.b, t: s.t, c: s.c, e: s.e }); const cap = s.b[z]; tick(a, z); const up = s.b[a] === 'P' && z < 8; s = C.move(s, a, z); last = [a, z]; b.off = 1; await b.set(s, a, z, drag ? 1 : 220); sfx(cap ? 'cap' : up ? 'star' : 'move'); paint(); const r = ended(); if (r) return fin(r); reply(cap);
    }
    async function reply(cap) {
      b.off = 1; msg(cap ? 'Ooh, good capture! Hmm, my turn.' : 'Hmm, let me think.'); await wait(750); if (run !== me) return; const m = C.best(s, g.l); const c2 = s.b[m[1]]; tick(...m); s = C.move(s, m[0], m[1]); last = m; await b.set(s, m[0], m[1], 420); if (run !== me) return; sfx(c2 ? 'cap' : 'move'); paint(); keep(); const r = ended(); if (r) return fin(r); b.off = 0;
      const ck = C.check(s, true); msg(ck ? 'Check! Keep your King safe.' : c2 ? `I took your ${NM(c2)}. Your turn!` : 'Your turn!', ck || !!c2);
    }
    $('#gu', play).onclick = () => { if (b.off || !g.h.length) return; s = { ...g.h.pop() }; last = null; b.set(s); paint(); keep(); msg('Okay, let\'s take that back.'); };
    $('#gh', play).onclick = () => { if (b.off) return; const m = C.best(s, 3); if (m) { b.unmark('tip'); b.select(-1); b.mark(m, 'tip'); msg(`Try the ${NM(s.b[m[0]])}!`, 1); } };
    $('#gd', play).onclick = e => { danger = !danger; e.currentTarget.setAttribute('aria-pressed', danger); paint(); msg(danger ? 'Red squares show who is in danger.' : 'Danger squares are off.'); };
    msg(g.now ? 'Welcome back! Your turn.' : `I am ${bot[1]}. ${SET[g.m][1]}`, 1); paint(); if (s.t === 'b') reply();
  }

  // ---------- what the buttons do ----------
  const lesson = id => { const s = FLAT.find(x => x.id === id); start({ title: s.t, tasks: s.f(R0()), end() { const first = !own(id); S.done[id] = (S.done[id] || 0) + 1; const isl = +id[0], full = first && ISLANDS[isl].steps.every(x => own(x.id)); save(); show('map'); award({ title: full ? `${ISLANDS[isl].t} finished!` : `${s.t}: done!`, pts: first ? (full ? 60 : 30) : 10, st: s.st, end: () => show('map'), again: () => lesson(id) }); } }); };
  const puzzle = i => { const d = S.daily, x = d.it[i]; start({ title: 'Daily puzzle', tasks: [build(x.g, x.s, d.ps)], end() { const first = !x.ok; x.ok = 1; if (first) S.dp++; const all = d.it.every(y => y.ok) && !d.bonus; if (all) d.bonus = true; save(); award({ title: all ? 'All three puzzles solved!' : 'Puzzle solved!', pts: (first ? 15 : 2) + (all ? 20 : 0), st: all ? treat() : null, end: () => show(tab, true) }); } }); };
  const bonus = () => { const k = C.one(R0(), pool(false)); start({ title: 'Surprise puzzle', tasks: [build(k, seedNew(k))], end() { save(); award({ title: 'Puzzle solved!', pts: 5, again: bonus, end: () => show(tab, true) }); } }); };
  const quest = () => {
    const a = S.adv.cur, y = STORY[a.th], i = a.at, last = i === 4, c = a.ch[i]; const t = build(c.g, c.s, a.ps);
    const line = i === 0 ? `Oh no! ${a.thing[0].toUpperCase() + a.thing.slice(1)} is lost in ${y.place}. Will you help? ${a.bits[0]}` : last ? `There it is! But ${y.foe} is in the way. One last puzzle!` : a.bits[i];
    start({ title: 'Quest', hat: y.o, tasks: [{ k: 'say', who: a.hero, text: line, html: `<div class="scene tall">${A.scene(a.th)}<div class="hero2" style="left:${12 + i * 16}%">${A.piece(a.hero, y.o)}</div></div>` }, t], end() { if (S.adv.cur !== a) return show('quest'); a.at++; if (!last) { S.pts += 10; save(); show('quest'); quest(); return; } S.adv.n++; const th = a.thing; S.adv.cur = null; save(); award({ title: `You found ${th}!`, pts: 50, st: treat(), end: () => show('quest') }); } });
  };
  const eye = (i, l) => { const e = EYES[i]; start({ title: e.t, tasks: e.f(l, R0()), end() { const v = S.eye[e.id] || 0, first = l >= v; if (first) S.eye[e.id] = l + 1; save(); award({ title: `${e.t}, level ${l + 1}: done!`, pts: first ? 20 : 8, st: first && !S.stk[e.st] ? e.st : null, end: () => show(tab, true), again: () => eye(i, l) }); } }); };
  function gate() { const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4); pop(`<h2>Grown-ups only</h2><form id="gf"><label for="ga">What is ${a} × ${b}?</label><input id="ga" inputmode="numeric" autocomplete="off"><div class="acts"><button class="big"><span>Open</span></button><button type="button" class="btn alt" data-shut2="1"><span>Back</span></button></div></form>`); $('#gf').onsubmit = e => { e.preventDefault(); if (+$('#ga').value === a * b) adult(); else { $('#ga').value = ''; $('#ga').placeholder = 'Not quite, try again'; } }; }
  function adult() {
    pop(`<h2>Grown-ups</h2><h3>What ${S.name ? esc(S.name) : 'your child'} has learned</h3><ul class="skill">${ISLANDS.map(s => { const c = s.steps.filter(x => own(x.id)).length; return `<li><span>${s.skill}</span><div class="meter thin" role="img" aria-label="${c} of 6"><i style="width:${c / 6 * 100}%"></i></div><b>${c}/6</b></li>`; }).join('')}</ul><label class="tg"><input type="checkbox" id="s-voice" ${S.set.voice ? 'checked' : ''}><span>Read everything out loud</span></label><label class="tg"><input type="checkbox" id="s-sfx" ${S.set.sfx ? 'checked' : ''}><span>Sound effects</span></label><label class="tg"><input type="checkbox" id="s-all" ${S.set.all ? 'checked' : ''}><span>Unlock every stop and game</span></label><p class="note">${cloud ? 'Progress is saved to your Claude account and follows you to other devices.' : 'Progress is saved in this browser only.'}</p>${Backup.html()}<div class="acts"><button type="button" class="big" data-shut2="1"><span>Done</span></button><button type="button" class="btn alt" id="s-reset"><span>Start over</span></button></div>`, () => show(tab, true));
    for (const k of ['voice', 'sfx', 'all']) $('#s-' + k).onchange = e => { S.set[k] = e.target.checked; save(); head(); };
    backup(); $('#s-reset').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { const f = fresh(); f.ep = (S.ep || 0) + 1; f.set = { ...S.set, all: false }; S = f; save(); shut(); show('map'); } else { b.dataset.sure = 1; b.firstChild.textContent = 'Erase all points and stickers?'; } };
  }
  const backup = () => Backup.wire(dlg, { id: 'chess-friends', get: () => S, fresh, sum: d => `${d.name || 'No name'}, ${d.pts || 0} points, ${Object.keys(d.stk || {}).length} sticker${Object.keys(d.stk || {}).length === 1 ? '' : 's'}`, put(d) { const ep = Math.max(S.ep || 0, d.ep || 0) + 1; S = fill(d); S.ep = ep; S.set.met = true; save(); if (cloud) { shut(); show('map'); } else location.reload(); } });
  function hello() { pop(`<h2>Welcome to Chess Friends!</h2><div class="crew sm">${['P', 'N', 'Q', 'K', 'R'].map(p => A.piece(p, p === 'N' ? 'party' : null)).join('')}</div><form id="hf"><label for="hname">What is your name?</label><input id="hname" maxlength="14" autocomplete="off" value="${esc(S.name)}"><label class="tg"><input type="checkbox" id="hv" ${S.set.voice ? 'checked' : ''}><span>Read to me out loud</span></label><div class="acts"><button class="big">${A.icon.go}<span>Let's play</span></button><button type="button" class="btn alt" id="hr2"><span>I have a backup</span></button></div></form>`, () => { S.set.met = true; save(); show('map'); }); $('#hr2').onclick = () => { pop(`<h2>Welcome back!</h2><p>For grown-ups: choose the backup file you saved from this game.</p>${Backup.html(true)}<div class="acts"><button type="button" class="btn alt" id="hb"><span>Back</span></button></div>`); backup(); $('#hb').onclick = hello; }; $('#hf').onsubmit = e => { e.preventDefault(); S.name = $('#hname').value.trim(); S.set.voice = $('#hv').checked; shut(); speak(`Hello ${S.name}! Tap the red button to start.`); }; }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.go) { hush(); sfx('tap'); return show(d.go); }
    if (d.hi) { sfx('tap'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); return speak(`I am the ${NM(d.hi)}. ${Lessons.HOW[d.hi]}`, true); }
    if (d.shut) { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); sfx('no'); return speak('This stop is still locked. Finish the one before it!'); }
    if (d.step) return lesson(d.step); if (d.puz) return puzzle(+d.puz); if (d.bonus) return bonus(); if (d.quest) return quest(); if (d.newq) { newAdventure(); return show('quest', true); }
    if (d.mode) { gm.m = d.mode; return show('eye', true); } if (d.bot) { gm.l = +d.bot; return show('eye', true); } if (d.game) return game(d.game === 'old'); if (d.eye) return eye(+d.eye, +d.l);
    if (d.gift) { if (S.gift === today()) return; S.gift = today(); const st = Math.random() < .45 || S.days.length === 1 ? treat() : null, p = C.one(Math.random, [10, 15, 20, 25, 30]); save(); b.classList.add('pop1'); setTimeout(() => award({ title: 'Surprise!', pts: p, st, end: () => show(tab, true) }), 450); return; }
    if (d.stk) { const h = S.stk[d.stk]; if (!h) { sfx('no'); return; } sfx('star'); const [o, p] = d.stk.split('-'); pop(`<div class="reveal">${A.sticker(d.stk)}</div><h2>${A.stickerName(d.stk)}</h2><div class="acts"><button type="button" class="big" id="wear"><span>Be this one!</span></button><button type="button" class="btn alt" data-shut2="1"><span>Close</span></button></div>`); $('#wear').onclick = () => { S.av = { p, o }; save(); head(); shut(); }; return speak(A.stickerName(d.stk)); }
    if (d.av) { S.av.p = d.av; if (!S.stk[`${S.av.o}-${d.av}`]) S.av.o = ''; save(); return show('me', true); } if ('out' in d) { S.av.o = d.out; save(); return show('me', true); } if (d.bd) { S.th = +d.bd; save(); return show('me', true); }
    if (d.adult) return gate(); if (d.shut2) return shut(); if (d.x) return leave(); if (d.rep) return run && speak(run.said, true);
    if (b.id === 'voice') { S.set.voice = !S.set.voice; if (!S.set.voice) hush(); else speak('I will read to you.'); save(); head(); } if (b.id === 'me') show('me');
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && run && !dlg.open) leave(); });
  view.addEventListener('input', e => { if (e.target.id === 'name') { S.name = e.target.value.trim(); save(); $('#hn').textContent = S.name || 'Hello!'; } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); clearTimeout(timer); push(); } else if (!run && !dlg.open && tab === 'today') show('today', true); });

  const boot = d => { show(d && d.tab || 'map'); if (!S.set.met) hello(); };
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
    { get S() { return S; }, set S(v) { S = v; }, lesson, eye, game, bonus, quest, show, FLAT, get run() { return run; } };
}
